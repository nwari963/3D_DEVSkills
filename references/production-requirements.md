# Production Requirements — 3D Web Delivery

**Source:** ori-ai (2026-08-20)  
**Status:** awaiting detailed briefing  
**Last updated:** 2026-08-21

---

## Overview

*To be filled by ori-ai: target platforms, runtime requirements, budget priorities.*

---

## Runtimes

| Runtime | Minimum version | Notes |
|---|---|---|
| Three.js | | WebGL2 baseline, Meshopt decoder, KTX2/Basis loader |
| `<model-viewer>` | | Fallback/simple viewer path |
| React Three Fiber (R3F) | _not in v1_ | Defer until host app needs it |

---

## Texture compression strategy

**Primary: KTX2 (Basis Universal)**  
- ETC1S for color textures  
- UASTC for normal/ORM maps  

**Fallback: WebP**  
- Used only when `ktx` binary is unavailable  
- Does NOT reduce GPU memory — only transfer size  

When KTX2 is available: `optimize-gltf.mjs` → `--texture-compress ktx2`  
When unavailable: `--texture-compress webp` (with warning)

---

## Performance budgets

| Profile | GLB | Tris | Materials | Draw calls | Max tex² |
|---|---|---|---|---|---|
| Mobile/background | 1 MB | 25k | 2 | 4 | 1024² |
| Product/portfolio | 3 MB | 75k | 4 | 12 | 2048² |
| Desktop hero | 6 MB | 150k | 6 | 24 | 2048² |

---

## CI gates (fail-closed)

1. **Validator:** No glTF errors or warnings (`gltf-validator` exits 0)
2. **Budget:** Passes profile limits (size, triangles, materials, draw calls, texture size)
3. **Smoke test:** Headless Chromium loads asset, renders, no console errors, expected draw calls
4. **Lighthouse:** (not yet wired) — needs thresholds

---

## Release workflow

1. Canonical GLB created via Blender → `3d-asset-creation` skill
2. Canonical validated (`validate:assets`)
3. Optimized (`optimize:assets`) + budget checked (`check:asset-budgets`)
4. Browser smoke test (`smoke:viewer`)
5. QA report written
6. Asset committed to `fixtures/<name>/`

---

## Known constraints

- KTX2 requires external `ktx` binary (Khronos KTX-Software releases). No Homebrew formula.
- The two-asset-type gate requires one textured asset (like static-prop) and one factor-only asset (like web-hero).
- The Blender → web handoff has never been exercised; only script-generated fixtures exist.

---

## TODO (ori-ai completions)

- [ ] Confirm runtime minimum versions for Three.js WebGL2 features
- [ ] Define Lighthouse budget thresholds (LCP/CLS/INP)
- [ ] Clarify whether the koi asset from M0 should be created or archived
- [ ] Specify whether KTX2 is mandatory or WebP fallback is acceptable for budget compliance

---

*This file is referenced by `skills/web-asset-delivery/SKILL.md` and must be filled in before M2 can close.