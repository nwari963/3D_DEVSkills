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

1. `web-asset-delivery` — optimize and validate canonical GLB for web — **tested**
2. `web-product-viewer` — minimal Three.js verification harness — **tested**
3. Blender-authored handoff fixtures — **tested**
4. Generated HTML review pages — **tested**
5. Later: `web-three-scene`, `web-performance-qa`, characters, XR

The catalog remains intentionally narrow. The web viewer is a QA harness, not a
product framework. Specialist research may continue in parallel, but findings
remain draft until the maintainer assigns an exercise.

**Definition of done:** both Blender-authored handoff fixtures pass validate,
optimize, budget, smoke, Lighthouse, clean-scene import, and human visual review.

**Evidence:**

- `fixtures/blender-static-prop/` — Blender 5.2 source BLEND + deterministic
  `source.py`, canonical GLB, Meshopt web GLB, previews, metrics, and QA report.
  Runtime: 756 triangles, 7 draw calls, 1 material.
- `fixtures/blender-web-hero/` — Blender 5.2 source BLEND + deterministic
  `source.py`, canonical GLB, Meshopt web GLB, previews, metrics, and QA report.
  Runtime: 1,192 triangles, 6 draw calls, 1 material.
- `fixtures/static-prop/` — textured KTX2 exercise; `ktx v4.4.2` verified.
- `npm run ci` passes validator regression, optimization, validation, browser
  smoke, budgets, Lighthouse, and review-page generation across five fixtures.
- Latest Lighthouse gate: LCP 903 ms, CLS 0, TBT 0 ms, performance 100%,
  accessibility 100%, best practices 96%.
- Generated review pages: `fixtures/*/review.html`.

The historical M0 koi asset is not in this repository and is not required for
current evidence.

Do not build every branch at once.

### M3 — Build reusable department assets

**Status:** in progress

- ✅ Brief templates (`templates/asset-brief.md`, `templates/qa-report.md`, `templates/lighthouse-budget.json`)
- ✅ Render-pass templates (`templates/render-pass.md`)
- ✅ Blender scene starter (`scripts/generate-preview.py`) — produces clay/beauty/wireframe PNGs + source BLEND
- ✅ Export profiles (`profiles/export-product.md`, `profiles/render-product.md`)
- ✅ Review checklist (`templates/review-checklist.md`)
- ✅ First evidence: `starters/product-static/` (clay.png, beauty.png, wireframe.png, source.blend, asset-brief.md)
- ⏳ Validation scripts (already covered by M2 toolchain: validate, optimize, smoke, budgets)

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
