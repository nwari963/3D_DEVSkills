# 3D_DEVSkills — 3D Web Skill Catalog

This is the web-delivery view of the 3D_DEVSkills pipeline. Asset ownership and
stage state are recorded by `skills/asset-manager/SKILL.md`.

## Current status

- **M0** (Blender department foundation): ✅ complete
- **M1** (department contract): ✅ locked — layer split defined
- **M2** (web catalog): ✅ technical gates complete — pending maintainer approval

## The split

```
Blender layer:
  brief → references → modeling → surface → lookdev → source BLEND → canonical GLB

Web layer:
  canonical GLB → Assets-side web export → pin → validate → runtime load → accessibility → performance QA

Registry layer:
  asset-brief.md → tags/status → stage evidence → readiness decision
```

## How to use

1. Register the provided or generated package in `Assets/assets/<slug>/asset-brief.md`.
2. Publish canonical and web exports in the Assets repository.
3. Pin the reviewed Assets commit in `assets.lock.json`.
4. Run `npm run assets:sync` and `web-asset-delivery` to validate the pinned outputs.
5. Run `web-product-viewer` to prove the synchronized web export loads in a browser.
6. Run `npm run ci` — asset sync, validation, browser smoke, and budget gates are
   chained in `package.json`; `test:validator`, `lighthouse:ci`, and
   `review:generate` run as standalone gates.

## Quick start

```bash
# Install dependencies
npm install

# Validate a canonical GLB
npm run validate:assets

# Sync pinned Assets packages into the disposable fixture surface
npm run assets:sync

# Smoke then check budgets
npm run smoke:viewer -- --metrics-dir .cache/asset-metrics
npm run check:asset-budgets -- --input fixtures/static-prop/web.glb --profile product --metrics-dir .cache/asset-metrics

# Smoke test in browser
npm run smoke:viewer
```

## Registered fixtures

| Asset | Status | Evidence |
|---|---|---|
| `flower` | modeled | `Assets/assets/flower/asset-brief.md` |
| `static-prop` | qa-passed | `Assets/assets/static-prop/asset-brief.md` |
| `web-hero` | qa-passed | `Assets/assets/web-hero/asset-brief.md` |

The `fixtures/` copies are generated CI surfaces. Blender-authored handoff
evidence lives in `fixtures/blender-static-prop/` and `fixtures/blender-web-hero/`.

## Milestones

See [`MILESTONES.md`](MILESTONES.md) for the full roadmap.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- glTF web profile: `references/gltf-web-profile.md`
- Runtime matrix: `references/runtime-matrix.md`
- Browser support: `references/browser-support.md`
