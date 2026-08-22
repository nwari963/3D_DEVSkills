# 3D DEVSkills Milestones

This roadmap is intentionally short. Milestones describe department capability, not an endless feature list.

## Current state

### M0 — Department foundation

**Status:** complete

- Public repository created
- Project definition established
- Canonical 3D asset-creation workflow documented
- Render-purpose, pass, aspect-ratio, and resolution intake added
- Automatic artifact-opening policy added
- Interactive refinement sequence added
- Historical floating-koi run documented; artifacts are unavailable and are not current evidence

## Proposed milestones

### M1 — Define the department contract

**Status:** in progress — contract locked; catalog expansion is next

- Confirm the department’s primary users
- Define the first 3D production outcomes the department needs
- Set the quality bar for “department-ready”
- Decide how workflows are versioned and released

### M2 — Establish the workflow catalog

**Status:** technical gates complete; maintainer approval pending

Ordered catalog (M1 contract locked):

1. `asset-manager` — authoritative fixture registry, tagging, and stage gates — **registered**
2. `web-asset-delivery` — optimize and validate canonical GLB for web — **tested** (2026-08-21)
3. `web-product-viewer` — minimal Three.js verification harness — **tested** (2026-08-21)
4. Blender-authored handoff fixtures — **tested**
5. Generated HTML review pages — **tested**
6. Later: `web-three-scene`, `web-performance-qa`, characters, XR

Asset Manager is the registry authority for `Assets/assets/*/asset-brief.md`,
with `assets.lock.json` pinning the production dependency. The catalog remains
intentionally narrow; the web viewer is a QA harness, not a product framework.
Specialist research may continue in parallel, but findings remain draft until
the maintainer assigns an exercise; authoring a skill is not department readiness.

Definition of done for M2: Asset Manager registers the fixtures through
`assets.lock.json`; Blender-authored static prop and web/hero assets pass
sync, validate, budget, browser smoke checks plus the standalone Lighthouse
and review-page gates; and each asset has source, outputs, previews, and a QA report.

**Evidence:**

- `fixtures/blender-static-prop/` — Blender 5.2 source BLEND + deterministic
  `source.py`, canonical GLB, Meshopt web GLB, previews, metrics, and QA report.
  Runtime: 756 triangles, 7 draw calls, 1 material.
- `fixtures/blender-web-hero/` — Blender 5.2 source BLEND + deterministic
  `source.py`, canonical GLB, Meshopt web GLB, previews, metrics, and QA report.
  Runtime: 1,192 triangles, 6 draw calls, 1 material.
- Pinned Assets packages pass sync → validate → smoke → budget for `flower`,
  `static-prop`, and `web-hero`, each registered with owner, origin, status,
  tags, source, outputs, and a pinned production commit in `assets.lock.json`.
  Web-delivery exercises use the KTX2 texture path (`ktx v4.4.2` verified).
- Chain runs as `npm run ci` (asset sync → validate → smoke → budgets, fails
  closed); `test:validator`, `lighthouse:ci`, and `review:generate` run as
  standalone gates. Both budget and smoke stages iterate every fixture.
- Budgets are demonstrably enforceable, not decorative: under the stricter
  `mobile` profile the hero correctly FAILS on materials (3 > 2) and draw
  calls (12 > 4).
- Latest Lighthouse gate: LCP 903 ms, CLS 0, TBT 0 ms, performance 100%,
  accessibility 100%, best practices 96%.
- Generated review entrypoints: `fixtures/*/review.html`.

The historical M0 koi asset is not in this repository and is not current evidence.

Do not build every branch at once. Asset Manager is deliberately file-backed;
add a database or separate manifest only when fixture discovery becomes a measured
problem.

### M3 — Build reusable department assets

**Status:** in progress

- ✅ Brief templates (`templates/asset-brief.md`, `templates/qa-report.md`, `templates/lighthouse-budget.json`)
- ✅ Render-pass templates (`templates/render-pass.md`)
- ✅ Blender scene starter (`scripts/generate-preview.py`) — produces clay/beauty/wireframe PNGs + source BLEND
- ✅ Export profiles (`profiles/export-product.md`, `profiles/render-product.md`)
- ✅ Review checklist (`templates/review-checklist.md`)
- ✅ First evidence: `starters/product-static/` (clay.png, beauty.png, wireframe.png, source.blend, asset-brief.md)
- ⏳ Validation scripts (already covered by the M2 toolchain: asset sync check, validate, smoke, budgets)

### M4 — Prove repeatability

**Status:** not started

- Run selected workflows on multiple asset types
- Record failure modes and recovery paths
- Measure time saved and review quality
- Promote tested workflows to department-ready

### M5 — Public contributor experience

**Status:** not started

- Contributor examples
- Issue templates
- Release notes
- Workflow version policy
- Friendly onboarding path

## Locked interview decisions

- **Mission priority:** Make asset production repeatable from brief to validated export.
- **First operators:** Project maintainer + Hermes.
- **Required deployment output:** Source BLEND, requested export, review previews, and QA report.
- **Next workflow family:** Static props and web/hero assets.
- **Department-ready gate:** Human approvals, technical QA, and reuse on at least two asset types.
- **Initial integrations:** Blender CLI/bpy, Hermes preview, and GLB/BLEND QA.
- **Release governance:** Owner approval with semantic versioning for public releases.
- **Success baseline:** First reviewable render under 30 minutes, zero known export failures, and reuse across two asset types.

## Interview decisions

The milestone interview will lock these in sequence:

1. **Mission:** What should this department make easier or possible?
2. **Users:** Who will use the workflows first?
3. **Outcomes:** What should a successful deployment produce?
4. **Priority:** Which workflow family ships next?
5. **Quality:** What must be true before a workflow is department-ready?
6. **Tooling:** Which Blender, Hermes, engine, or format integrations are actually needed?
7. **Governance:** Who approves changes and how are releases named?
8. **Success:** What evidence proves the department is working?

## Definition of done for a milestone

A milestone is complete when its output is:

- documented;
- exercised against a real or representative asset;
- reviewable by another person or agent;
- validated with concrete checks;
- assigned a clear owner or maintenance path;
- released or explicitly deferred with a reason.
