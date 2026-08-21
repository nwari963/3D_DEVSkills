# QA Report — Web Asset Delivery

**Asset:** web-hero (architectural plinth, fixture stand-in)
**Profile:** product
**Date:** 2026-08-21
**Status:** pass (fixture-only asset — see limitations)

## Metrics

| Metric | Measured | Limit | Result |
|---|---|---|---|
| GLB size | 0.005 MB (4.77 KB) | 3 MB | pass |
| Triangles | 4752 | 75000 | pass |
| Materials | 3 | 4 | pass |
| Max texture | 0 (none) | 2048² | pass |
| Animations | 0 | — | pass |
| Validator errors | 0 | 0 | pass |
| Validator warnings | 0 | 0 | pass |
| Draw calls (runtime) | 12 | 12 | pass (at limit) |
| LCP | not measured | ≤ 2.5s | Lighthouse not yet wired |
| CLS | not measured | ≤ 0.10 | Lighthouse not yet wired |
| INP | not measured | ≤ 200ms | Lighthouse not yet wired |

Canonical → optimized: 14.63 KB → 4.77 KB via Meshopt (67% reduction).

## Browser smoke

- Viewer: three (`examples/vanilla-three-viewer`, headless Chromium)
- Load success: yes
- Console errors: none
- Failed requests: none
- Missing resources: none
- Visual sanity: pass (verified via `--headed`)

Runtime metrics recorded in `fixtures/web-hero/metrics.json`.

## Deliberate simplifications

- **No textures.** The fixture uses PBR factors only, so the KTX2 path is not
  exercised. Texture budgets report 0 and are not meaningfully tested.
- **KTX2 deferred to M3.** Optimization is Meshopt-only; `--texture-compress` is
  off. Documented in `profiles/web-defaults.yaml`.
- **Lighthouse not yet run.** LCP/CLS/INP columns are unmeasured; the
  `lighthouse:ci` script exists but is not part of `npm run ci`.

## Known limitations

- **Draw calls sit exactly at the product limit (12/12).** Any added material or
  mesh split will breach it. This is a fixture, not a tuned asset — do not read
  the headroom as representative.
- **This is a placeholder, not a real hero asset.** M2 department-ready still
  requires a genuine second asset type authored through the Blender layer.
- **Single asset type checked.** `fixtures/static-prop/` has no GLB yet, so the
  two-asset-type reuse gate from `MILESTONES.md` is not satisfied.
