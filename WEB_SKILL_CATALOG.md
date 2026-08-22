# 3D_DEVSkills — 3D Web Skill Catalog

This is the web-delivery view of the 3D_DEVSkills pipeline. Asset ownership and
stage state are recorded by `skills/asset-manager/SKILL.md`.

## Current status

- **M0** (Blender department foundation): ✅ complete
- **M1** (department contract): ✅ locked — layer split defined
- **M2** (web catalog): 🔄 in progress — delivery gates exercised; Blender handoff and Lighthouse remain open

## The split

```
Blender layer:
  brief → references → modeling → surface → lookdev → source BLEND → canonical GLB

Web layer:
  canonical GLB → optimize → validate → runtime load → accessibility → performance QA

Registry layer:
  asset-brief.md → tags/status → stage evidence → readiness decision
```

## How to use

1. Register the provided or generated asset in `fixtures/<slug>/asset-brief.md`
   with Asset Manager, including its `origin`.
2. Author or update the asset with the appropriate Blender specialist.
3. Run `web-asset-delivery` to optimize and validate the GLB.
4. Run `web-product-viewer` to prove it loads in a browser.
5. Update the brief and `qa-report.md` only from observed evidence.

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

## Registered fixtures

| Asset | Status | Evidence |
|---|---|---|
| `flower` | modeled | `fixtures/flower/asset-brief.md` |
| `static-prop` | qa-passed | `fixtures/static-prop/asset-brief.md` |
| `web-hero` | qa-passed | `fixtures/web-hero/asset-brief.md` |

These fixtures exercise the delivery pipeline, but `static-prop` and `web-hero`
are script-generated rather than Blender-authored. That limitation remains a
milestone blocker.

## Milestones

See [`MILESTONES.md`](MILESTONES.md) for the full roadmap.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- glTF web profile: `references/gltf-web-profile.md`
- Runtime matrix: `references/runtime-matrix.md`
- Browser support: `references/browser-support.md`
