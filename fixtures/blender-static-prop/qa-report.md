# QA Report — Blender Static Prop Handoff

**Asset:** blender-static-prop
**Profile:** product
**Runtime:** Three.js/WebGL2
**Status:** pass

## Artifact lineage

- Source BLEND: `source.blend`
- Deterministic source: `source.py`
- Canonical export: `canonical.glb`
- Optimized export: `web.glb`
- Primary preview: `beauty.png`
- Supporting previews: `clay.png`, `wireframe.png`

## Metrics

| Metric | Measured | Limit | Result |
|---|---:|---:|---|
| Canonical GLB | 55.9 KB | — | pass |
| Optimized GLB | 10.1 KB | 3 MB | pass |
| Runtime triangles | 756 | 75,000 | pass |
| Runtime draw calls | 7 | 12 | pass |
| Materials | 1 | 4 | pass |
| Max texture | none | 2048² | pass |
| Animations | 0 | 0 | pass |
| Validator errors | 0 | 0 | pass |
| Browser console errors | 0 | 0 | pass |
| Lighthouse | LCP 903 ms; CLS 0; TBT 0 ms; performance 100%; accessibility 100%; best practices 96% | configured threshold | pass |

## Browser smoke

- Viewer: `examples/vanilla-three-viewer`
- Load success: yes
- Failed requests: none
- Missing resources: none
- Runtime metrics: `metrics.json`

## Visual review

- Beauty preview: generated and inspected as the primary presentation artifact.
- Clay preview: generated for form review.
- Wireframe preview: generated for topology review.
- Clean-scene GLB import: pass — Blender 5.2 imported 7 mesh objects.

## Compression

- Geometry: Meshopt.
- Textures: none on this asset.
- KTX2 encoder: verified separately on `fixtures/static-prop` with `ktx v4.4.2`.

## Reproduction and identity

- Generate: `/Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/generate-blender-hard-surface-props.py -- --preset static --out fixtures/blender-static-prop`
- Full gate: `npm run ci`
- Lighthouse evidence: `.lighthouseci/manifest.json`
- SHA-256 `source.blend`: `27550ffb210d3664c14427aee92b61a5ff252a1fe01962a834e3740c9a9a0f71`
- SHA-256 `canonical.glb`: `e0fd0d38260171115de88d5d58184df542ecc2f0bede2cf9ca8dec8837daaac2`
- SHA-256 `web.glb`: `68d82795a1c19988d322d68c9194ae815749f98e4c96a4c2162a636da7bb66c5`

## Known limitations

- No animation, LOD, collision, or runtime configurator; none is required by this profile.
- Lighthouse passed in the latest CI run: LCP 903 ms, CLS 0, TBT 0 ms.
