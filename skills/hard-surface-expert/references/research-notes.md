# Hard-Surface Expert — Research Notes

Research date: 2026-08-21  
Scope: efficient, revision-safe Blender hard-surface construction.  
Evidence policy: official Blender Manual sources first; all rules remain conditional on target needs.

## Boolean construction

Blender’s Boolean modifier combines mesh volumes. The manual guarantees correct results
only for manifold inputs; non-manifold meshes can create glitches, and the Manifold
solver cannot operate on them. Blender documents a simple performant solver, Exact for
overlap support at a performance cost, and the Manifold solver as generally fastest
when its manifold constraint is satisfied. The expensive non-manifold tolerance setting
belongs only where Exact demonstrably needs it.

Source: [Boolean Modifier — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/booleans.html)  
Accessed: 2026-08-21

## Bevels and normal control

The Bevel modifier is a non-destructive alternative to edit-mode beveling. It can limit
where bevels occur by angle, edge weight, or vertex group. It can also set face strength
for use by Weighted Normal. Weighted Normal changes custom normals and can make broad
faces appear flatter, but is a targeted shading control rather than a general cleanup
step. Smooth By Angle sets sharpness from the angle between neighboring faces and is
available through Blender’s bundled Essentials asset library.

Sources:
- [Bevel Modifier — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/bevel.html)
- [Weighted Normal Modifier — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html)
- [Smooth By Angle Modifier — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/smooth_by_angle.html)
Accessed: 2026-08-21

## Symmetry and repeated components

Mirror works across an object origin or explicitly selected Mirror Object and can clip
and merge vertices at its plane. Linked duplicates share mesh data but preserve each
object’s own transforms, so a correction in Edit Mode propagates to every identical
hardware part while its placement stays independent.

Sources:
- [Mirror Modifier — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/mirror.html)
- [Duplicate Linked — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/scene_layout/object/editing/duplicate_linked.html)
Accessed: 2026-08-21

## Promotion boundary

Research findings enter `research/3d-workflows/inbox.md` as `hold`. A human must
re-open the cited source before deciding whether to promote, hold, or reject a rule.
Only promotion changes `skills/hard-surface-expert/SKILL.md`.
