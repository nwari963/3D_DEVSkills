# QA Report — Blender Web Hero Handoff

**Asset:** blender-web-hero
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
| Canonical GLB | 81.9 KB | — | pass |
| Optimized GLB | 13.8 KB | 3 MB | pass |
| Runtime triangles | 1,192 | 75,000 | pass |
| Runtime draw calls | 6 | 12 | pass |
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
- Clean-scene GLB import: pass — Blender 5.2 imported 6 mesh objects.

## Compression

- Geometry: Meshopt.
- Textures: none on this asset.
- KTX2 encoder: available as `ktx v4.4.2`; textured fixture optimization passed with KTX2.

## Reproduction and identity

- Generate: `/Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/generate-blender-hard-surface-props.py -- --preset hero --out fixtures/blender-web-hero`
- Full gate: `npm run ci`
- Lighthouse evidence: `.lighthouseci/manifest.json`
- SHA-256 `source.blend`: `a46ebfa7ee755b2c45164bfde99d31372b1fe1c2743035af5481edcc5bf22bf9`
- SHA-256 `canonical.glb`: `0c54b5a17b7b6f075e41076f6474d949e429126464ee42da8d520f4fce41329f`
- SHA-256 `web.glb`: `1eb29040b203ad4584af4bb6d676cb02eeb3f7ce179a7731e4136300c3ec6b13`

## Known limitations

- No animation, LOD, collision, or runtime configurator; none is required by this profile.
- Lighthouse passed in the latest CI run: LCP 903 ms, CLS 0, TBT 0 ms.
