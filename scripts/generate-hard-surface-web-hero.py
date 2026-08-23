#!/usr/bin/env python3
"""Build the Blender-authored hard-surface web-hero fixture."""

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures" / "hard-surface-web-hero"
ASSET_COLLECTION = "HardSurfaceWebHero"
CUTTER_COLLECTION = "HardSurfaceWebHeroCutters"
BEVEL = 0.04


def reset_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def add_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def move_to(obj, col):
    for current in list(obj.users_collection):
        current.objects.unlink(obj)
    col.objects.link(obj)


def make_material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def box(name, dimensions, location, material, col, bevel=BEVEL):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    move_to(obj, col)
    obj.data.materials.append(material)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = "ANGLE"
        mod.harden_normals = True
    return obj


def cylinder(name, radius, depth, location, material, col, vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    move_to(obj, col)
    obj.data.materials.append(material)
    bevel = obj.modifiers.new("Bevel", "BEVEL")
    bevel.width = min(radius * 0.18, 0.016)
    bevel.segments = 2
    return obj


def linked_copy(source, name, location, col):
    obj = source.copy()
    obj.data = source.data
    obj.name = name
    obj.location = location
    col.objects.link(obj)
    return obj


def add_uv(obj):
    if obj.data.uv_layers:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def set_engine(scene):
    engines = {item.identifier for item in scene.render.bl_rna.properties["engine"].enum_items}
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"


def point_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def setup_review(scene, floor_material):
    floor = box("ReviewFloor", (6, 6, 0.06), (0, 0, -0.05), floor_material, bpy.context.scene.collection, bevel=0)
    floor["fixture_support"] = True
    bpy.ops.object.camera_add(location=(2.28, -2.65, 1.55))
    camera = bpy.context.object
    camera.name = "HeroCamera"
    camera.data.lens = 68
    point_at(camera, (0, 0, 0.26))
    scene.camera = camera
    target = (0, 0, 0.26)
    for name, location, energy, size, color in (
        ("Key", (2.0, -2.3, 3.0), 950, 2.3, (0.86, 0.95, 1.0)),
        ("Fill", (-2.4, -0.8, 1.7), 380, 1.8, (0.34, 0.62, 0.72)),
        ("Rim", (0.7, 2.1, 2.4), 1100, 1.3, (1.0, 0.38, 0.13)),
    ):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.shape = "DISK"
        data.size = size
        data.color = color
        light = bpy.data.objects.new(name, data)
        bpy.context.scene.collection.objects.link(light)
        light.location = location
        point_at(light, target)


def render(scene, path):
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    assert path.is_file() and path.stat().st_size > 1000, path


def stats(objects):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    triangles = 0
    non_manifold = {}
    points = []
    for obj in objects:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        triangles += len(mesh.loop_triangles)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        non_manifold[obj.name] = sum(1 for edge in bm.edges if not edge.is_manifold)
        bm.free()
        points.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
        evaluated.to_mesh_clear()
    minimum = [min(point[i] for point in points) for i in range(3)]
    maximum = [max(point[i] for point in points) for i in range(3)]
    return triangles, non_manifold, minimum, maximum


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    reset_scene()
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    set_engine(scene)
    scene.world.color = (0.012, 0.02, 0.028)

    assets = add_collection(ASSET_COLLECTION)
    cutters = add_collection(CUTTER_COLLECTION)
    shell = make_material("Anodized_Teal", (0.025, 0.16, 0.19), 0.68, 0.25)
    glass = make_material("Display_Black", (0.004, 0.008, 0.012), 0.35, 0.12)
    copper = make_material("Control_Copper", (0.72, 0.17, 0.035), 0.65, 0.24)
    clay = make_material("Evidence_Clay", (0.48, 0.51, 0.54), 0.0, 0.62)
    wire = make_material("Evidence_Wire", (0.006, 0.008, 0.009), 0.0, 0.85)
    floor = make_material("Floor", (0.035, 0.048, 0.065), 0.0, 0.72)

    body = box("ControlDeck_Body", (1.55, 0.95, 0.28), (0, 0, 0.14), shell, assets, bevel=0)
    cutter = box("Display_Recess_Cutter", (0.66, 0.35, 0.095), (-0.12, -0.04, 0.27), shell, cutters, bevel=0.018)
    cutter.hide_render = True
    cutter.hide_set(True)
    boolean = body.modifiers.new("Display_Recess", "BOOLEAN")
    boolean.operation = "DIFFERENCE"
    boolean.solver = "EXACT"
    boolean.object = cutter
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier=boolean.name)
    bevel = body.modifiers.new("Bevel", "BEVEL")
    bevel.width = BEVEL
    bevel.segments = 3
    bevel.limit_method = "ANGLE"
    bevel.harden_normals = True

    box("Display_Glass", (0.58, 0.29, 0.02), (-0.12, -0.04, 0.247), glass, assets, bevel=0.018)
    dial_base = cylinder("Dial_Base", 0.17, 0.05, (0.50, -0.02, 0.305), shell, assets, vertices=32)
    dial = cylinder("Dial_Copper", 0.125, 0.085, (0.50, -0.02, 0.37), copper, assets, vertices=32)
    marker = box("Dial_Marker", (0.025, 0.09, 0.028), (0.50, -0.08, 0.425), glass, assets, bevel=0.006)
    marker.rotation_euler[2] = math.radians(-22)

    button = cylinder("Button_01", 0.06, 0.042, (-0.57, 0.27, 0.30), copper, assets)
    for index, x in enumerate((-0.39, -0.21, -0.03), 2):
        linked_copy(button, f"Button_{index:02d}", (x, 0.27, 0.30), assets)

    rail = box("Control_Rail", (1.18, 0.07, 0.09), (0, -0.42, 0.27), copper, assets, bevel=0.018)
    for x in (-0.60, 0.60):
        cylinder(f"Fastener_{'L' if x < 0 else 'R'}", 0.035, 0.028, (x, -0.40, 0.32), copper, assets, vertices=16)

    asset_objects = [obj for obj in assets.objects if obj.type == "MESH"]
    for obj in asset_objects:
        add_uv(obj)
        obj["exportable_fixture"] = True

    setup_review(scene, floor)
    original_materials = {obj.name: [slot.material for slot in obj.material_slots] for obj in asset_objects}
    for obj in asset_objects:
        for slot in obj.material_slots:
            slot.material = clay
    render(scene, OUT / "clay.png")

    wires = []
    for obj in asset_objects:
        duplicate = obj.copy()
        duplicate.data = obj.data.copy()
        duplicate.name = f"Wire_{obj.name}"
        scene.collection.objects.link(duplicate)
        duplicate.data.materials.clear()
        duplicate.data.materials.append(wire)
        modifier = duplicate.modifiers.new("Wireframe_Evidence", "WIREFRAME")
        modifier.thickness = 0.0045
        modifier.use_replace = True
        wires.append(duplicate)
    render(scene, OUT / "wireframe.png")
    for duplicate in wires:
        bpy.data.objects.remove(duplicate, do_unlink=True)

    for obj in asset_objects:
        for slot, material in zip(obj.material_slots, original_materials[obj.name]):
            slot.material = material
    render(scene, OUT / "beauty.png")

    triangles, non_manifold, minimum, maximum = stats(asset_objects)
    assert triangles <= 75_000, triangles
    assert all(count == 0 for count in non_manifold.values()), non_manifold
    assert all(obj.data.uv_layers and obj.material_slots for obj in asset_objects)

    source = OUT / "source.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(source))
    bpy.ops.object.select_all(action="DESELECT")
    for obj in asset_objects:
        obj.hide_set(False)
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "canonical.glb"), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)

    report = {
        "asset": "hard-surface-web-hero",
        "profile": "product",
        "source_blend": str(source.relative_to(ROOT)),
        "object_count": len(asset_objects),
        "triangles": triangles,
        "materials": len({slot.material.name for obj in asset_objects for slot in obj.material_slots}),
        "uv_meshes": sum(bool(obj.data.uv_layers) for obj in asset_objects),
        "non_manifold_edges": non_manifold,
        "bounds_min": minimum,
        "bounds_max": maximum,
        "dimensions": [maximum[i] - minimum[i] for i in range(3)],
        "boolean_solver": "EXACT",
        "linked_data_groups": {"buttons": 4},
    }
    (OUT / "source-metrics.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
