# 3D_DEVSkills — 3D Web Skill Catalog

This is a living plan for the 3D web delivery layer of 3D_DEVSkills.

## Current status

- **M0** (Blender department foundation): ✅ complete
- **M1** (department contract): ✅ locked — layer split defined
- **M2** (web catalog): ✅ complete — Blender handoff, KTX2, browser, budget, Lighthouse, and review gates pass

## The split

```
Blender layer:
  brief → references → modeling → surface → lookdev → source BLEND → canonical GLB

Web layer:
  canonical GLB → optimize → validate → runtime load → accessibility → performance QA
```

## How to use

1. Author an asset with the existing `3d-asset-creation` skill.
2. Run `web-asset-delivery` to optimize and validate the GLB.
3. Run `web-product-viewer` to prove it loads in a browser.
4. Run `npm run ci` — validation, optimization, browser, budget, Lighthouse, and review gates are defined in `package.json`.

## Quick start

```bash
# Install dependencies
npm install

# Validate a canonical GLB
npm run validate:assets

# Optimize to web GLB
npm run optimize:assets

# Check budgets
npm run check:asset-budgets -- --input fixtures/static-prop/web.glb --profile product

# Smoke test in browser
npm run smoke:viewer
```

## Milestones

See [`MILESTONES.md`](MILESTONES.md) for the full roadmap.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- glTF web profile: `references/gltf-web-profile.md`
- Runtime matrix: `references/runtime-matrix.md`
- Browser support: `references/browser-support.md`
