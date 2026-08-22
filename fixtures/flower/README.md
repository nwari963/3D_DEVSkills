# Flower fixture

**Status:** tested Blender-authored product-profile fixture  
**Authoring source:** `source.blend` + `scripts/generate-flower-glb.py`  
**Canonical handoff:** `canonical.glb`  
**Web delivery:** `web.glb`  
**Visual evidence:** `preview.png`

## Purpose

This fixture tests the real authoring handoff rather than generating glTF bytes
directly:

```text
Blender source.blend + deterministic bpy script
→ canonical.glb
→ Meshopt/KTX2 optimization
→ validator
→ headless Chromium load
→ runtime metrics and budget gate
```

It is a stylized flower with ten pink petals, a center, vertical stem, and two
leaves. The preview stage (ground, camera, and lights) is excluded from the GLB.

## Verified measurements

| Metric | Result | Product limit |
|---|---:|---:|
| Canonical GLB | 40,496 bytes | — |
| Optimized web GLB | 9,092 bytes | 3 MB |
| Runtime triangles | 1,076 | 75,000 |
| Materials | 2 | 4 |
| Draw calls | 5 | 12 |
| Textures | 0 | — |
| Browser errors / failed requests | 0 | 0 |

The flower exceeds the mobile draw-call limit (5 > 4), so its valid delivery
profile is **product**, not mobile. This is recorded rather than hidden by
loosening the mobile budget.

## Regenerate and test

```bash
/Applications/Blender.app/Contents/MacOS/Blender \
  -b --python scripts/generate-flower-glb.py
npm run optimize:assets
npm run validate:assets
npm run smoke:viewer -- --fixture fixtures/flower/web.glb --profile product
npm run check:asset-budgets -- --input fixtures/flower/web.glb --profile product
```

## Known limitation

The fixture uses PBR factors only, so it proves Blender authoring, material
slots, geometry compression, browser rendering, and budgets — not textured
KTX2 transcoding. The textured static-prop fixture remains the texture-path
fixture.
