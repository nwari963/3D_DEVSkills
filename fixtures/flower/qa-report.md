# QA Report — Flower

**Asset:** stylized flower  
**Profile:** product  
**Date:** 2026-08-21  
**Status:** technical pass; visual preview opened for human review

## Handoff evidence

- Blender source: `fixtures/flower/source.blend`
- Deterministic authoring script: `scripts/generate-flower-glb.py`
- Canonical export: `fixtures/flower/canonical.glb`
- Optimized delivery: `fixtures/flower/web.glb`
- Blender preview: `fixtures/flower/preview.png`
- Runtime metrics: `fixtures/flower/metrics.json`

## Gates

| Gate | Evidence | Result |
|---|---|---|
| Blender authored | Blender 5.2 ran script and saved source.blend | pass |
| Canonical glTF | Blender glTF I/O 5.2.39, default scene 0 | pass |
| Validator | 0 errors, 0 warnings for flower canonical/web GLBs | pass |
| Optimization | 40,496 → 9,092 bytes; Meshopt, KTX2 mode | pass |
| Product budget | 0.009 MB, 276 indexed tris, 2 materials | pass |
| Browser load | Headless Chromium, no console/page/request errors | pass |
| Runtime draw calls | 5 / 12 | pass |
| Runtime triangles | 1,076 / 75,000 | pass |
| Mobile profile | 5 / 4 draw calls | **not eligible** |
| Visual review | `preview.png` opened in Hermes preview pane | awaiting user approval |

## Notes

The static budget parser reports 276 indexed triangles after optimization,
while Three.js runtime reports 1,076 rendered triangles. Runtime evidence is
the authoritative draw/triangle measure for presentation QA; both remain far
inside the product gate.

Vision analysis was attempted twice but the auxiliary vision provider was rate
limited. The actual Blender render was still produced and opened for direct
human inspection rather than claiming a visual pass without pixels.
