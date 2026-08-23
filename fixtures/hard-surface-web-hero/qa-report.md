# QA Report — Hard-Surface Web Hero

**Asset:** hard-surface control deck fixture
**Profile:** product/portfolio web hero
**Date:** 2026-08-22
**Status:** pass
**Active version:** `fixtures/hard-surface-web-hero/source.blend`

## Geometry and hard-surface QA

| Check | Measured | Result |
|---|---:|---|
| Source mesh objects | 12 | pass |
| Source evaluated triangles | 3,568 | pass |
| Non-manifold edges | 0 on every exported object | pass |
| Boolean solver | Exact | pass |
| Modifier order | Boolean applied before live Bevel | pass |
| Linked buttons | 4 | pass |
| UV-bearing meshes | 12/12 | pass |
| Material-bearing meshes | 12/12 | pass |
| Dimensions | 1.550 × 0.950 × 0.439 m | pass |

Source evidence: `source-metrics.json`.

## Export and product budget

| Metric | Measured | Product limit | Result |
|---|---:|---:|---|
| Canonical GLB | 0.217 MB | — | pass |
| Optimized GLB | 0.039 MB | 3 MB | pass |
| Web triangles | 3,556 | 75,000 | pass |
| Materials | 3 | 4 | pass |
| Textures | 0 | 2048² max | pass |
| Draw calls | 3 | 12 | pass |
| Animations | 0 | — | pass |
| Validator errors | 0 canonical / 0 web | 0 | pass |
| Validator warnings | 0 canonical / 0 web | 0 | pass |

The targeted optimizer joins by material for runtime delivery; source objects remain separate for editing and review.

## Round-trip QA

- Imported mesh count: 12/12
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
- Draw calls: 3
- Runtime triangles: 3,556
- Frame time sample: 17.6 ms under the full product smoke.

Evidence: `metrics.json`.

## Close-camera visual inspection

- `beauty.png`: control deck is centered, readable, and suitable for the chosen close hero view. The recessed display, copper dial, marker, buttons, rail, and shell edge highlights remain clear. No clipping, overlap, or visible shading failure.
- `clay.png`: silhouette, display recess depth, dial/button separation, and continuous bevel highlights pass.
- `wireframe.png`: overlays are visible across the Boolean recess, dial, buttons, rail, and shell. No visible Boolean failure, overlap, or unintended wire geometry.
- Inspection path: headless Blender render output inspected directly through image analysis.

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
- `../../scripts/generate-hard-surface-web-hero.py`
- `../../scripts/validate-hard-surface-web-hero.py`

## Deliberate simplifications

- Original written brief only; no external visual reference.
- Flat Principled materials; no textures or baking.
- No LOD, collision, rigging, animation, Geometry Nodes, add-ons, or custom cleanup tool.
- Technical fixture, not a public product asset.

## Known limitations

- The fixture proves the static product/web-hero profile only. It does not replace CAD tolerance validation, texture/bake QA, or animated mechanical-part testing.
- Together with `hard-surface-static-prop`, this fixture closes M2's paired Blender-authoring and web-delivery exercise; it is technical evidence, not a public product asset.
