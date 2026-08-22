#!/usr/bin/env python3
"""Generate the two Blender-authored M2 hard-surface fixtures.

Run through Blender:
  blender -b --python scripts/generate-blender-hard-surface-props.py -- \
    --preset static --out fixtures/blender-static-prop
  blender -b --python scripts/generate-blender-hard-surface-props.py -- \
    --preset hero --out fixtures/blender-web-hero
"""

import argparse
import math
import os
import shutil
import sys

import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    parser = argparse.ArgumentParser()
    parser.add_argument("--preset", choices=("static", "hero"), required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--scale", type=float, default=1.0)
    parser.add_argument("--bevel-factor", type=float, default=1.0)
    return parser.parse_args(argv)


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)


def material(name, color, metallic=0.0, roughness=0.5):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def add_box(name, location, dimensions, mat, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new("Controlled_Bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
    obj.data.materials.append(mat)
    return obj


def add_cylinder(name, location, radius, depth, mat, vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    bevel = obj.modifiers.new("Edge_Bevel", "BEVEL")
    bevel.width = min(radius * 0.12, 0.04)
    bevel.segments = 2
    return obj


def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def organize_asset(scale, bevel_factor):
    asset = bpy.data.collections.get("Asset") or bpy.data.collections.new("Asset")
    if asset.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(asset)
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or obj.name == "Review_Floor":
            continue
        for collection in list(obj.users_collection):
            collection.objects.unlink(obj)
        asset.objects.link(obj)
        obj.scale *= scale
        for modifier in obj.modifiers:
            if modifier.type == "BEVEL":
                modifier.width *= bevel_factor


def material_snapshot():
    result = {}
    for mat in bpy.data.materials:
        bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.use_nodes else None
        if bsdf:
            result[mat.name] = (
                tuple(bsdf.inputs["Base Color"].default_value),
                bsdf.inputs["Metallic"].default_value,
                bsdf.inputs["Roughness"].default_value,
            )
    return result


def restore_materials(snapshot):
    for name, (color, metallic, roughness) in snapshot.items():
        mat = bpy.data.materials.get(name)
        bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat and mat.use_nodes else None
        if bsdf:
            bsdf.inputs["Base Color"].default_value = color
            bsdf.inputs["Metallic"].default_value = metallic
            bsdf.inputs["Roughness"].default_value = roughness


def setup_scene(preset):
    wood = material("Mat_WarmPaint", (0.28, 0.08, 0.025), metallic=0.0, roughness=0.48)
    dark = material("Mat_DarkMetal", (0.025, 0.035, 0.05), metallic=0.85, roughness=0.22)
    accent = material("Mat_Accent", (0.06, 0.30, 0.38), metallic=0.35, roughness=0.3)
    floor_mat = material("Mat_Floor", (0.055, 0.065, 0.08), metallic=0.0, roughness=0.72)

    if preset == "static":
        add_box("Prop_Base", (0, 0, 0.35), (2.4, 1.7, 0.7), wood, 0.08)
        add_box("Prop_Lid", (0, 0, 0.83), (2.5, 1.8, 0.16), dark, 0.04)
        for x in (-0.92, 0.92):
            add_box(f"Prop_Band_{x}", (x, 0, 0.58), (0.12, 1.78, 0.9), dark, 0.025)
        for y in (-0.72, 0.72):
            add_box(f"Prop_Rail_{y}", (0, y, 0.42), (2.25, 0.10, 0.48), accent, 0.02)
        target = (0, 0, 0.45)
        camera_location = (4.2, -5.2, 3.1)
        floor_z = -0.04
    else:
        add_box("Hero_Base", (0, 0, 0.35), (3.4, 2.6, 0.7), dark, 0.10)
        add_box("Hero_Inset", (0, 0, 0.78), (2.85, 2.05, 0.18), wood, 0.05)
        add_box("Hero_Top", (0, 0, 1.02), (2.2, 1.45, 0.16), accent, 0.05)
        for x in (-1.35, 1.35):
            add_cylinder(f"Hero_Detail_{x}", (x, 0, 0.96), 0.14, 0.24, dark)
        target = (0, 0, 0.55)
        camera_location = (5.1, -6.2, 4.0)
        floor_z = -0.04

    add_box("Review_Floor", (0, 0, floor_z - 0.08), (12, 12, 0.12), floor_mat, 0.01)

    bpy.ops.object.camera_add(location=camera_location)
    camera = bpy.context.object
    camera.name = "Review_Camera"
    camera.data.lens = 52 if preset == "static" else 58
    look_at(camera, target)
    bpy.context.scene.camera = camera

    bpy.ops.object.light_add(type="AREA", location=(2.8, -3.5, 6.0))
    key = bpy.context.object
    key.name = "Key_Light"
    key.data.energy = 850
    key.data.shape = "DISK"
    key.data.size = 4.0
    look_at(key, target)

    bpy.ops.object.light_add(type="AREA", location=(-3.5, -1.0, 2.5))
    fill = bpy.context.object
    fill.name = "Fill_Light"
    fill.data.energy = 450
    fill.data.size = 3.0
    look_at(fill, target)

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 640
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.world.color = (0.012, 0.016, 0.025)
    return scene


def set_clay_materials():
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (0.48, 0.50, 0.54, 1.0)
            bsdf.inputs["Metallic"].default_value = 0.0
            bsdf.inputs["Roughness"].default_value = 0.8


def render_previews(scene, out_dir):
    scene.render.filepath = os.path.join(out_dir, "beauty.png")
    bpy.ops.render.render(write_still=True)

    snapshot = material_snapshot()
    set_clay_materials()
    scene.render.filepath = os.path.join(out_dir, "clay.png")
    bpy.ops.render.render(write_still=True)

    previous_types = {obj.name: obj.display_type for obj in bpy.context.scene.objects}
    scene.render.engine = "BLENDER_WORKBENCH"
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and obj.name != "Review_Floor":
            obj.display_type = "WIRE"
    scene.render.filepath = os.path.join(out_dir, "wireframe.png")
    bpy.ops.render.render(write_still=True)
    for obj in bpy.context.scene.objects:
        if obj.name in previous_types:
            obj.display_type = previous_types[obj.name]

    restore_materials(snapshot)
    scene.render.engine = "BLENDER_EEVEE"


def export_glb(out_dir):
    canonical = os.path.join(out_dir, "canonical.glb")
    bpy.ops.export_scene.gltf(
        filepath=canonical,
        export_format="GLB",
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        use_selection=False,
    )
    return canonical


def main():
    args = parse_args()
    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)
    clear_scene()
    scene = setup_scene(args.preset)
    organize_asset(args.scale, args.bevel_factor)
    render_previews(scene, out_dir)
    blend = os.path.join(out_dir, "source.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    canonical = export_glb(out_dir)
    shutil.copy2(os.path.abspath(__file__), os.path.join(out_dir, "source.py"))
    print(f"Generated {args.preset}: {blend}")
    print(f"Canonical GLB: {canonical}")


if __name__ == "__main__":
    main()
