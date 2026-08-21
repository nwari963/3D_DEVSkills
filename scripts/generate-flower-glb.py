#!/usr/bin/env python3
"""Author a stylized flower in Blender and export the web handoff artifacts.

Outputs:
  fixtures/flower/source.blend
  fixtures/flower/preview.png
  fixtures/flower/canonical.glb

Run with:
  /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/generate-flower-glb.py
"""

from pathlib import Path
import math
import bpy

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures" / "flower"
OUT.mkdir(parents=True, exist_ok=True)


def material(name, color, roughness=0.55, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def assign(obj, mat):
    obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True


def add_ico(name, location, scale, mat, subdivisions=2):
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=subdivisions,
        radius=1.0,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign(obj, mat)
    return obj


def point_camera(camera, target):
    direction = target - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "Flower_Scene"
    # Blender 5.2 reports the Eevee engine enum as BLENDER_EEVEE.
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.world = bpy.data.worlds.new("Flower_Preview_World")
    scene.world.color = (0.025, 0.03, 0.045)

    pink = material("Petal_Pink", (0.92, 0.18, 0.38, 1.0), 0.48)
    green = material("Stem_Leaf_Green", (0.08, 0.42, 0.12, 1.0), 0.68)

    authored = []

    # Stem is vertical in Blender Z; glTF exporter converts to Y-up.
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=10,
        radius=0.055,
        depth=1.65,
        location=(0.0, 0.0, 0.0),
    )
    stem = bpy.context.object
    stem.name = "Stem"
    assign(stem, green)
    authored.append(stem)

    # Flower head centered around z=0.9, facing slightly toward the camera.
    head_z = 0.88
    petal_count = 10
    for i in range(petal_count):
        angle = i * math.tau / petal_count
        radius = 0.34
        x = radius * math.cos(angle)
        y = radius * math.sin(angle)
        petal = add_ico(
            f"Petal_{i + 1:02d}",
            (x, y, head_z + 0.02),
            (0.30, 0.12, 0.075),
            pink,
            subdivisions=2,
        )
        petal.rotation_euler[2] = angle
        # Cup the ring subtly rather than leaving it mechanically flat.
        petal.rotation_euler[0] = 0.10 * math.sin(angle)
        petal.rotation_euler[1] = -0.10 * math.cos(angle)
        authored.append(petal)

    # Reuse the green material to keep the mobile fixture within the
    # two-material/four-draw-call profile; the flower still reads by form.
    center = add_ico("Pollen_Center", (0.0, 0.0, head_z + 0.10), (0.25, 0.25, 0.13), green, 2)
    authored.append(center)

    # Two opposing leaves, sharing the stem material.
    for name, loc, angle in [
        ("Leaf_Left", (-0.20, 0.0, -0.16), math.radians(24)),
        ("Leaf_Right", (0.18, 0.03, 0.10), math.radians(-28)),
    ]:
        leaf = add_ico(name, loc, (0.34, 0.09, 0.075), green, 2)
        leaf.rotation_euler[1] = angle
        authored.append(leaf)

    # Ground is preview-only and excluded from export.
    bpy.ops.mesh.primitive_plane_add(size=7.0, location=(0.0, 0.0, -0.84))
    ground = bpy.context.object
    ground.name = "Preview_Ground"
    ground.hide_render = False
    ground["exclude_from_glb"] = True
    ground_mat = material("Preview_Ground_Material", (0.025, 0.035, 0.055, 1.0), 0.8)
    assign(ground, ground_mat)

    # Camera and three-light studio setup.
    bpy.ops.object.camera_add(location=(2.5, -3.4, 1.75))
    camera = bpy.context.object
    camera.name = "Preview_Camera"
    camera.data.lens = 58
    point_camera(camera, center.location)
    scene.camera = camera

    for name, loc, energy, size, color in [
        ("Key", (2.8, -2.6, 3.6), 900, 3.0, (1.0, 0.72, 0.62)),
        ("Fill", (-2.5, -1.5, 2.2), 550, 3.5, (0.55, 0.70, 1.0)),
        ("Rim", (0.5, 2.2, 3.0), 800, 2.0, (1.0, 0.35, 0.55)),
    ]:
        bpy.ops.object.light_add(type="AREA", location=loc)
        light = bpy.context.object
        light.name = name
        light.data.energy = energy
        light.data.shape = "DISK"
        light.data.size = size
        light.data.color = color
        point_camera(light, center.location)

    # Save the authored source before rendering/export.
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "source.blend"))

    scene.render.filepath = str(OUT / "preview.png")
    bpy.ops.render.render(write_still=True)

    # Canonical export contains authored asset objects only: no preview stage.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in authored:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = stem

    bpy.ops.export_scene.gltf(
        filepath=str(OUT / "canonical.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_animations=False,
        export_skins=False,
        export_morph=False,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
    )

    triangles = sum(len(obj.data.loop_triangles) for obj in authored if obj.type == "MESH")
    print(f"Generated: {OUT / 'source.blend'}")
    print(f"Generated: {OUT / 'preview.png'}")
    print(f"Generated: {OUT / 'canonical.glb'}")
    print(f"Objects: {len(authored)}")
    print(f"Materials: 2")
    print(f"Triangles: {triangles}")


if __name__ == "__main__":
    main()
