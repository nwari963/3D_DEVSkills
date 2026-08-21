#!/usr/bin/env python3
"""
generate-flower-glb.py
Generates a simple low-poly flower asset.

Output: fixtures/flower/canonical.glb
"""

import bpy
import math
import os
import subprocess

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fixtures', 'flower')
os.makedirs(OUT_DIR, exist_ok=True)
OUT_PATH = os.path.join(OUT_DIR, 'canonical.glb')

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    
    # Create center (simple UV sphere, then decimate)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05)
    center = bpy.context.active_object
    
    # Create 6 simple petals - each is an icosphere that we shape
    for i in range(6):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=0.15, subsurface=0, iterations=2)
        petal = bpy.context.active_object
        
        # Deselect everything else, select this petal
        bpy.ops.object.select_all(action='DESELECT')
        petal.select_set(True)
        bpy.context.view_layer.objects.active = petal
        
        # Enter edit mode and scale to petal shape
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        
        # Scale Y to make it flat, scale Z lower to make it wide
        import bmesh
        bm = bmesh.from_edit_mesh(petal.data)
        for v in bm.verts:
            # Flatten into petal shape
            x, y, z = v.co.x, v.co.y, v.co.z
            # Project to petal orientation
            v.co = (
                x * 0.6 + y * 0.3,  # X
                z * 0.3,            # Y (flattened)
                abs(y) * 0.5 + z * 0.2  # Z (height)
            )
        bmesh.update_edit_mesh(petal.data)
        bpy.ops.object.mode_set(mode='OBJECT')
        
        # Position and rotate petal around center
        petal.location = (0.25, 0, 0.1)
        petal.rotation_euler = (0, 0, i * 60)
    
    # Create stem
    bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.7)
    stem = bpy.context.active_object
    stem.location.z = -0.35
    
    # Join all objects
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.context.scene.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = bpy.context.scene.objects[0]
    bpy.ops.object.join()
    
    # Add simple material
    mat = bpy.data.materials.new(name="Flower")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (0.4, 0.7, 0.2, 1)
    
    obj = bpy.context.active_object
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    
    # Export
    bpy.ops.export_scene.gltf(filepath=OUT_PATH, export_format='GLB')
    
    result = subprocess.run(['wc', '-c', OUT_PATH], capture_output=True, text=True)
    print(f"\nGenerated: {OUT_PATH}")
    print(f"Size: {int(result.stdout.split()[0]) / 1024:.1f} KB")

if __name__ == "__main__":
    main()