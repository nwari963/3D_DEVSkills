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

Canonical → optimized: 35.1 KB → 13.2 KB (Meshopt geometry + WebP textures).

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

- **WebP instead of KTX2.** The profile specifies KTX2/Basis. The `ktx` binary
  from Khronos KTX-Software is not installed and has no Homebrew formula, so
  `optimize-gltf.mjs` detects its absence and falls back to WebP with a printed
  warning. This was verified, not assumed: `gltf-transform etc1s` fails with
  `command -v ktx` returning non-zero.
- **Procedural textures.** Generated with a stdlib `zlib` PNG writer rather
  than authored in a paint tool, to avoid a Pillow dependency.

## Known limitations

- **WebP does not reduce GPU memory.** `gltf-transform inspect` reports ~1.4 MB
  VRAM per 512² texture (~4.2 MB total) and the WebP fallback does not change
  that — only KTX2 does. Any claim that this asset satisfies the profile's
  texture-memory intent would be false.
- **Not Blender-authored.** This closes the two-asset-type gate mechanically,
  but both fixtures are now script-generated. Neither came through the
  `3d-asset-creation` workflow the web layer is supposed to consume, so the
  Blender→web handoff itself is still unexercised.
