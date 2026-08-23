# QA Report — Hard-Surface Static Prop

**Asset:** hard-surface utility case fixture
**Profile:** static game/web prop — mobile
**Date:** 2026-08-22
**Status:** pass
**Active version:** `fixtures/hard-surface-static-prop/source.blend`

## Geometry and hard-surface QA

| Check | Measured | Result |
|---|---:|---|
| Source mesh objects | 14 | pass |
| Source evaluated triangles | 3,176 | pass |
| Non-manifold edges | 0 on every exported object | pass |
| Boolean solver | Exact | pass |
| Modifier order | Boolean applied before live Bevel | pass |
| Linked fasteners | 4 | pass |
| Linked vents | 4 | pass |
| UV-bearing meshes | 14/14 | pass |
| Material-bearing meshes | 14/14 | pass |
| Dimensions | 2.400 × 1.735 × 0.820 m | pass |

Source evidence: `source-metrics.json`.

## Export and mobile budget

| Metric | Measured | Mobile limit | Result |
|---|---:|---:|---|
| Canonical GLB | 0.178 MB | — | pass |
| Optimized GLB | 0.035 MB | 1 MB | pass |
| Web triangles | 3,176 | 25,000 | pass |
| Materials | 2 | 2 | pass |
| Textures | 0 | 1024² max | pass |
| Draw calls | 2 | 4 | pass |
| Animations | 0 | — | pass |
| Validator errors | 0 canonical / 0 web | 0 | pass |
| Validator warnings | 0 canonical / 0 web | 0 | pass |

`gltf-transform` join optimization reduced runtime draw calls from 14 to 2 without changing source topology.

## Round-trip QA

- Imported mesh count: 14/14
- UVs present: yes
- Materials present: yes
- Dimension delta: 0.0 m on all axes
- Clean-scene artifact: `roundtrip.blend`
- Result: pass

Evidence: `roundtrip.json`.

## Browser smoke

- Viewer: Three.js fixture viewer
- Load success: yes
- Console errors: none
- Uncaught page errors: none
- Failed requests: none
- Missing resources: none
- Draw calls: 2
- Runtime triangles: 3,176
- Frame time sample: 17.6 ms under the full product smoke; targeted mobile smoke also passed at 16.7 ms.

Evidence: `metrics.json`.

## Visual inspection

- `beauty.png`: manufactured utility case is visible, centered, readable, and unclipped; no obvious geometry or shading failure.
- `clay.png`: silhouette, recess, handle, fasteners, rails, and bevel highlights are readable; no missing components.
- `wireframe.png`: wire evidence is visible across the Boolean recess, bevels, linked parts, and handle. A diagonal triangulation edge appears on the Booleaned top n-gon; it produces no visible clay/beauty shading artifact and is accepted for this rigid static target.
- Blender GUI: a separate Blender 5.2 instance loaded `source.blend` successfully (`Read blend` confirmed). Background desktop capture timed out, so no claim of live viewport inspection is made.
- Inspection fallback: headless Blender renders opened and inspected through the image-analysis path.

## Artifacts

- `asset-brief.md`
- `source.blend`
- `canonical.glb`
- `web.glb`
- `beauty.png`
- `clay.png`
- `wireframe.png`
- `source-metrics.json`
- `roundtrip.json`
- `roundtrip.blend`
- `validator-report.json`
- `metrics.json`
- `../../scripts/generate-hard-surface-static-prop.py`
- `../../scripts/validate-hard-surface-static-prop.py`

## Deliberate simplifications

- Original written brief only; no external visual reference.
- Flat Principled materials; no textures or baking.
- No LOD, collision, rigging, animation, Geometry Nodes, add-ons, or custom cleanup tool.
- Technical fixture, not a portfolio asset.

## Known limitations

- This fixture closes the static-prop half of the paired M2 exercise; it remains technical evidence, not a portfolio asset or a substitute for a reference-authority review.
- No textures, baking, LOD, collision, rigging, animation, or CAD tolerance validation were required by this brief.
