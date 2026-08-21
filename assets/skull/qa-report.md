# QA Report — Realistic Skull

**Asset:** Realistic Human Skull  
**Profile:** hero/product static prop  
**Status:** pass with deterministic sculpt pass and procedural simplifications  

## Metrics

| Metric | Measured | Result |
|---|---:|---|
| GLB size | 1760.6 KB | pass |
| Asset objects | 51 | pass |
| Mesh objects | 44 | pass |
| Mesh vertices | 38703 | reported |
| Mesh polygons | 39624 | reported |
| Approx. triangles | 77230 | reported |
| Max component dimensions | 2.500 × 2.078 × 2.779 m | pass |
| Non-manifold edge uses | 0 | review only; not a print target |
| Animations | 0 | pass |

## Evidence

- Beauty preview: `skull_beauty.png`
- Clay preview: `skull_clay.png`
- Wireframe preview: `skull_wireframe.png`
- Opened for review: beauty preview inspected from the rendered PNG; Blender GUI capture was unavailable in this run.

## Validation

- Source `.blend` saved: yes
- GLB exported from the managed collection: yes
- Clean-scene GLB re-import: performed by the companion verification command
- Applied transforms on generated mesh primitives: yes
- UVs: Blender primitive UVs retained; curve mandible is procedural geometry

## Deliberate simplifications

- No anatomical scan or manual reference sculpt was supplied.
- A deterministic surface-sculpt pass was applied to the bone meshes; close-up medical fidelity still requires a scan/reference sculpt and retopology pass.
