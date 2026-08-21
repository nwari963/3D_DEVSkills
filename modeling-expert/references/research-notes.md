# Modeling Expert — Research Notes

Research date: 2026-08-21
Scope: efficient Blender modeling for rigid props, repeated assets, and deforming meshes.
Evidence policy: official Blender Manual sources first; advice is kept conditional on the target.

## Findings used in the skill

### Symmetry: keep the Mirror modifier live while form changes
Blender’s Mirror modifier works across the object origin or a chosen Mirror Object,
can merge vertices at the plane, and can clip vertices from crossing it in Edit Mode.
The manual explicitly describes it as an efficient real-time way to edit symmetrical
objects and says it may be left unapplied for future editing.

Source: [Mirror Modifier — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/mirror.html)
Accessed: 2026-08-21

### Repetition: choose linked data or procedural instances before duplication
Linked duplicates share mesh data while keeping object transforms independent, so an
Edit Mode correction propagates to every copy. The Array modifier handles linear,
circular, and curve-based repetition. Geometry Nodes instances avoid duplicating
underlying geometry; Realize Instances enables per-instance edits but can make
processing much slower for complex geometry.

Sources:
- [Duplicate Linked — Blender Manual](https://docs.blender.org/manual/en/latest/scene_layout/object/editing/duplicate_linked.html)
- [Array Modifier — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/array.html)
- [Instance on Points — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances/instance_on_points.html)
- [Realize Instances — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances/realize_instances.html)
Accessed: 2026-08-21

### Hard surface: use non-destructive bevels and solve shading deliberately
The Bevel modifier is a non-destructive alternative to the Bevel edit operation and
can limit its influence by angle, weight, or vertex group. It can harden normals and
set face strength for a following Weighted Normal modifier. Weighted normals alter
custom normals to make selected faces appear flatter, but they do not replace clean
geometry or correct modifier ordering.

Sources:
- [Bevel Modifier — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/bevel.html)
- [Weighted Normal Modifier — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html)
Accessed: 2026-08-21

### Retopology: automate cleanup only when the target permits it
Blender’s remesh tools can simplify or regularize geometry for sculpting, printing,
physics, or other stated purposes. The manual warns that automatic remesh generally
does not produce deformation-friendly topology. For deformation retopology, Blender
recommends the Retopology overlay, Poly Build, and snapping; Poly Build can create
quads and is useful for fast manual work.

Sources:
- [Remeshing and Retopology — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/meshes/retopology.html)
- [Poly Build — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/meshes/tools/poly_build.html)
Accessed: 2026-08-21

### Print QA: use Mesh Analysis only for physical-output constraints
Blender’s Mesh Analysis is designed primarily for 3D printing. In Edit Mode with
Solid viewport shading, it can display overhang, thickness, intersections,
distortion, and sharp edges. Its thresholds must come from the printer/material
specification; it is not a default QA gate for game, web, or product assets.

Source: [Mesh Analysis — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/meshes/mesh_analysis.html)
Accessed: 2026-08-21

## Promotion boundary

These findings support conditional workflow rules, not universal recipes. Keep the
research queue append-only and mark new candidates `hold` until a human re-opens the
source and explicitly promotes them into the skill.
