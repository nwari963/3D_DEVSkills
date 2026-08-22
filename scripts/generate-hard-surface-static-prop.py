#!/usr/bin/env python3
"""Build the Blender-authored hard-surface static-prop fixture."""

import json
import math
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures" / "hard-surface-static-prop"
COLLECTION = "HardSurfaceFixture"
CUTTERS = "HardSurfaceCutters"
WIDTH, DEPTH, HEIGHT = 2.4, 1.5, 0.65
BEVEL = 0.055


def reset_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)


def collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def move_to(obj, col):
    for current in list(obj.users_collection):
        current.objects.unlink(obj)
    col.objects.link(obj)


def material(name, color, metallic=0.0, roughness=0.45):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def box(name, dims, location, mat, col, bevel=BEVEL):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    move_to(obj, col)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = "ANGLE"
        mod.harden_normals = True
    return obj


def cylinder(name, radius, depth, location, mat, col, vertices=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    move_to(obj, col)
    obj.data.materials.append(mat)
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = 0.018
    mod.segments = 2
    return obj


def linked_copy(source, name, location, col):
    obj = source.copy()
    obj.data = source.data
    obj.name = name
    obj.location = location
    col.objects.link(obj)
    return obj


def add_uvs(obj):
    if obj.type != "MESH" or obj.data.uv_layers:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def set_engine(scene):
    values = {item.identifier for item in scene.render.bl_rna.properties["engine"].enum_items}
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in values else "BLENDER_EEVEE"


def setup_camera_and_lights(scene, floor_mat):
    floor = box("ReviewFloor", (8, 8, 0.08), (0, 0, -0.065), floor_mat, bpy.context.scene.collection, bevel=0)
    floor["fixture_support"] = True

    bpy.ops.object.camera_add(location=(4.2, -5.0, 3.25))
    camera = bpy.context.object
    camera.name = "ReviewCamera"
    scene.camera = camera
    target = Vector((0, 0, 0.42))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 58

    for name, loc, energy, size, color in (
        ("Key", (3.5, -3.5, 5.0), 1050, 3.0, (1.0, 0.84, 0.70)),
        ("Fill", (-3.0, -1.0, 2.8), 650, 2.4, (0.72, 0.84, 1.0)),
        ("Rim", (1.5, 3.0, 3.8), 900, 2.0, (1.0, 0.52, 0.28)),
    ):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.shape = "DISK"
        data.size = size
        data.color = color
        light = bpy.data.objects.new(name, data)
        scene.collection.objects.link(light)
        light.location = loc
        light.rotation_euler = (target - light.location).to_track_quat("-Z", "Y").to_euler()


def render(scene, path):
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    assert path.exists() and path.stat().st_size > 1000, path


def mesh_stats(objects):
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
        count = sum(1 for edge in bm.edges if not edge.is_manifold)
        bm.free()
        non_manifold[obj.name] = count
        points.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
        evaluated.to_mesh_clear()
    minimum = [min(p[i] for p in points) for i in range(3)]
    maximum = [max(p[i] for p in points) for i in range(3)]
    return triangles, non_manifold, minimum, maximum


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    reset_scene()
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.resolution_x = 960
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    set_engine(scene)
    scene.world.color = (0.025, 0.03, 0.04)

    asset_col = collection(COLLECTION)
    cutter_col = collection(CUTTERS)
    shell = material("Shell_Dark", (0.045, 0.065, 0.085), metallic=0.55, roughness=0.28)
    hardware = material("Hardware_Orange", (0.82, 0.16, 0.035), metallic=0.35, roughness=0.32)
    clay = material("Evidence_Clay", (0.48, 0.52, 0.56), roughness=0.62)
    wire_mat = material("Evidence_Wire", (0.01, 0.012, 0.015), roughness=0.8)
    floor_mat = material("Floor", (0.055, 0.06, 0.075), roughness=0.72)

    body = box("Case_Body", (WIDTH, DEPTH, HEIGHT), (0, 0, HEIGHT / 2), shell, asset_col, bevel=0)
    cutter = box("Recess_Cutter", (1.62, 0.78, 0.16), (0, -0.08, HEIGHT - 0.035), shell, cutter_col, bevel=0.035)
    cutter.hide_render = True
    cutter.hide_set(True)
    boolean = body.modifiers.new("Lid_Recess", "BOOLEAN")
    boolean.operation = "DIFFERENCE"
    boolean.solver = "EXACT"
    boolean.object = cutter
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier=boolean.name)
    body_bevel = body.modifiers.new("Bevel", "BEVEL")
    body_bevel.width = BEVEL
    body_bevel.segments = 3
    body_bevel.limit_method = "ANGLE"
    body_bevel.harden_normals = True

    panel = box("Lid_Panel", (1.48, 0.66, 0.075), (0, -0.08, HEIGHT + 0.008), hardware, asset_col, bevel=0.035)
    front = box("Front_Rail", (1.72, 0.12, 0.22), (0, -DEPTH / 2 - 0.035, 0.36), hardware, asset_col, bevel=0.025)

    vent = box("Vent_01", (0.22, 0.07, 0.07), (-0.45, -DEPTH / 2 - 0.105, 0.36), shell, asset_col, bevel=0.012)
    for index, x in enumerate((-0.15, 0.15, 0.45), 2):
        linked_copy(vent, f"Vent_{index:02d}", (x, -DEPTH / 2 - 0.105, 0.36), asset_col)

    screw = cylinder("Fastener_01", 0.055, 0.04, (-0.92, -0.52, HEIGHT + 0.055), hardware, asset_col)
    for index, loc in enumerate(((0.92, -0.52, HEIGHT + 0.055), (-0.92, 0.52, HEIGHT + 0.055), (0.92, 0.52, HEIGHT + 0.055)), 2):
        linked_copy(screw, f"Fastener_{index:02d}", loc, asset_col)

    box("Handle_Left", (0.12, 0.12, 0.38), (-0.54, DEPTH / 2 + 0.035, 0.58), hardware, asset_col, bevel=0.025)
    box("Handle_Right", (0.12, 0.12, 0.38), (0.54, DEPTH / 2 + 0.035, 0.58), hardware, asset_col, bevel=0.025)
    box("Handle_Grip", (1.18, 0.12, 0.12), (0, DEPTH / 2 + 0.035, 0.76), hardware, asset_col, bevel=0.03)

    assets = [obj for obj in asset_col.objects if obj.type == "MESH"]
    for obj in assets:
        add_uvs(obj)
        obj["exportable_fixture"] = True

    setup_camera_and_lights(scene, floor_mat)
    original_materials = {obj.name: [slot.material for slot in obj.material_slots] for obj in assets}

    for obj in assets:
        for slot in obj.material_slots:
            slot.material = clay
    render(scene, OUT / "clay.png")

    wires = []
    for obj in assets:
        wire = obj.copy()
        wire.data = obj.data.copy()
        wire.name = f"Wire_{obj.name}"
        scene.collection.objects.link(wire)
        wire.data.materials.clear()
        wire.data.materials.append(wire_mat)
        mod = wire.modifiers.new("Wireframe_Evidence", "WIREFRAME")
        mod.thickness = 0.006
        mod.use_replace = True
        wires.append(wire)
    render(scene, OUT / "wireframe.png")
    for wire in wires:
        bpy.data.objects.remove(wire, do_unlink=True)

    for obj in assets:
        for slot, mat in zip(obj.material_slots, original_materials[obj.name]):
            slot.material = mat
    render(scene, OUT / "beauty.png")

    triangles, non_manifold, minimum, maximum = mesh_stats(assets)
    assert triangles <= 25_000, triangles
    assert all(count == 0 for count in non_manifold.values()), non_manifold
    assert all(obj.data.uv_layers for obj in assets)
    assert all(obj.material_slots for obj in assets)

    source_path = OUT / "source.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(source_path))

    bpy.ops.object.select_all(action="DESELECT")
    for obj in assets:
        obj.hide_set(False)
        obj.hide_render = False
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / "canonical.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )

    metrics = {
        "asset": "hard-surface-static-prop",
        "profile": "mobile",
        "source_blend": str(source_path.relative_to(ROOT)),
        "object_count": len(assets),
        "triangles": triangles,
        "materials": len({slot.material.name for obj in assets for slot in obj.material_slots}),
        "uv_meshes": sum(bool(obj.data.uv_layers) for obj in assets),
        "non_manifold_edges": non_manifold,
        "bounds_min": minimum,
        "bounds_max": maximum,
        "dimensions": [maximum[i] - minimum[i] for i in range(3)],
        "boolean_solver": "EXACT",
        "linked_data_groups": {
            "fasteners": 4,
            "vents": 4,
        },
    }
    (OUT / "source-metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
