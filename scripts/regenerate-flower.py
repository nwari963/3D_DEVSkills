#!/usr/bin/env python3
"""Regenerate the flower fixture as a valid GLB."""
import bpy
import math
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "fixtures" / "flower"
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

# Center sphere
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, segments=16, ring_count=8)
center = bpy.context.object
center.name = "Center"

# Petals using icosphere
for i in range(6):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.15, subdivisions=2)
    petal = bpy.context.object
    petal.name = f"Petal_{i:02d}"
    petal.location = (0.22, 0, 0.08)
    petal.rotation_euler = (0, 0, math.radians(i * 60))
    bpy.context.view_layer.objects.active = petal
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.transform.resize(value=(1.0, 0.3, 0.6))
    bpy.ops.object.mode_set(mode="OBJECT")

# Stem
bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.6, location=(0, 0, -0.3))
bpy.context.object.name = "Stem"

# Join
bpy.ops.object.select_all(action="DESELECT")
for obj in bpy.context.scene.objects:
    if obj.type == "MESH":
        obj.select_set(True)
bpy.context.view_layer.objects.active = center
bpy.ops.object.join()

# Material
mat = bpy.data.materials.new(name="Flower")
mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.2, 0.6, 0.15, 1.0)
bsdf.inputs["Roughness"].default_value = 0.6

obj = bpy.context.object
if obj.data.materials:
    obj.data.materials[0] = mat
else:
    obj.data.materials.append(mat)

# UV unwrap
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.unwrap(method="CONFORMAL", angle_limit=math.radians(66), island_margin=0.02)
bpy.ops.object.mode_set(mode="OBJECT")

# Export
out_path = OUT / "canonical.glb"
bpy.ops.export_scene.gltf(filepath=str(out_path), export_format="GLB")
print(f"Generated: {out_path}")
print(f"Size: {out_path.stat().st_size} bytes")
