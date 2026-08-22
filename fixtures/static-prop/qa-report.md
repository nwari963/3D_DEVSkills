# QA Report — Web Asset Delivery

**Asset:** static-prop (textured crate)
**Profile:** mobile (also passes product)
**Date:** 2026-08-21
**Status:** pass

## Metrics

| Metric | Measured | Limit (mobile) | Result |
|---|---|---|---|
| GLB size | 0.013 MB (13.2 KB) | 1 MB | pass |
| Triangles | 12 | 25000 | pass |
| Materials | 1 | 2 | pass |
| Max texture | 512² | 1024² | pass |
| Animations | 0 | — | pass |
| Validator errors | 0 | 0 | pass |
| Validator warnings | 0 | 0 | pass |
| Draw calls (runtime) | 1 | 4 | pass |
| LCP | see latest Lighthouse output | ≤ 2.5s | CI gate |
| CLS | see latest Lighthouse output | ≤ 0.10 | CI gate |
| TBT | see latest Lighthouse output | ≤ 200ms | CI gate |
| INP | not measured | ≤ 200ms | field target |

Canonical → optimized: 35.1 KB → 35.2 KB (Meshopt geometry + KTX2/Basis textures).

## Browser smoke

- Viewer: three (`examples/vanilla-three-viewer`, headless Chromium)
- Load success: yes
- Console errors: none
- Failed requests: none
- Missing resources: none
- **Textures uploaded to GPU: 3** — confirms the texture path works end to end,
  which the factor-only `web-hero` fixture cannot demonstrate.

Runtime metrics in `fixtures/static-prop/metrics.json`.

## Deliberate simplifications

- **KTX2/Basis textures.** `ktx v4.4.2` was available during optimization. The
  generated web GLB contains KTX2 texture payloads and loaded successfully in
  the browser smoke test.
- **Procedural textures.** Generated with a stdlib `zlib` PNG writer rather
  than authored in a paint tool, to avoid a Pillow dependency.

## Known limitations

- **KTX2 size tradeoff.** The KTX2 output is larger on disk for this tiny fixture,
  but it exercises the intended GPU-compressed texture path. The profile values
  measured texture dimensions and browser loading successfully.
- **Not Blender-authored.** This legacy fixture remains script-generated. The
  Blender→web handoff is proved by `fixtures/blender-static-prop/` and
  `fixtures/blender-web-hero/`.
