#!/usr/bin/env python3
"""Validate the hard-surface fixture by importing its GLB into a clean scene."""

import json
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures" / "hard-surface-static-prop"
SOURCE = json.loads((OUT / "source-metrics.json").read_text())


def bounds(objects):
    points = [obj.matrix_world @ Vector(corner) for obj in objects for corner in obj.bound_box]
    minimum = [min(point[i] for point in points) for i in range(3)]
    maximum = [max(point[i] for point in points) for i in range(3)]
    return minimum, maximum, [maximum[i] - minimum[i] for i in range(3)]


bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(OUT / "canonical.glb"))
meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
minimum, maximum, dimensions = bounds(meshes)

result = {
    "status": "pass",
    "imported_mesh_count": len(meshes),
    "expected_mesh_count": SOURCE["object_count"],
    "all_have_uvs": all(obj.data.uv_layers for obj in meshes),
    "all_have_materials": all(obj.material_slots for obj in meshes),
    "bounds_min": minimum,
    "bounds_max": maximum,
    "dimensions": dimensions,
    "dimension_delta": [abs(dimensions[i] - SOURCE["dimensions"][i]) for i in range(3)],
}

checks = [
    result["imported_mesh_count"] == result["expected_mesh_count"],
    result["all_have_uvs"],
    result["all_have_materials"],
    max(result["dimension_delta"]) < 0.002,
]
if not all(checks):
    result["status"] = "fail"

(OUT / "roundtrip.json").write_text(json.dumps(result, indent=2) + "\n")
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "roundtrip.blend"))
print(json.dumps(result, indent=2))
assert result["status"] == "pass", result
