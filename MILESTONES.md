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
- Floating koi workflow test completed with validated GLB output

## Proposed milestones

### M1 — Define the department contract

**Status:** in progress — contract locked; catalog expansion is next

- Confirm the department’s primary users
- Define the first 3D production outcomes the department needs
- Set the quality bar for “department-ready”
- Decide how workflows are versioned and released

### M2 — Establish the workflow catalog

**Status:** complete — Blender-authored static-prop and web-hero exercises passed the full delivery chain (2026-08-22)

Ordered catalog (M1 contract locked):

1. `web-asset-delivery` — optimize and validate canonical GLB for web — **tested** (2026-08-21)
2. `web-product-viewer` — minimal Three.js viewer prove-out — **tested** (2026-08-21)
3. Hard-surface static prop + web hero (Blender family) — **tested** (2026-08-22)
4. Later: `web-three-scene`, `web-performance-qa`, characters, XR

The catalog includes web asset delivery, web runtime, and hard-surface production
evidence. This closes M2's technical catalog gate only; later workflow promotion
still requires its own stated authority and reuse evidence.

Definition of done for M2: one Blender-authored static prop and one Blender-authored
web hero pass source generation, clean-scene re-import, optimize, validate, budget,
browser smoke, and Lighthouse CI.

**Verified evidence:**

- `fixtures/hard-surface-static-prop/` — Blender 5.2 source, canonical GLB,
  clean-scene re-import, beauty/clay/wireframe evidence, 3,176 triangles, and
  2 runtime draw calls. Mobile budget and mobile browser smoke both pass.
- `fixtures/hard-surface-web-hero/` — Blender 5.2 source, canonical GLB,
  clean-scene re-import, beauty/clay/wireframe evidence, 3,568 source triangles,
  3 runtime draw calls, and product browser smoke pass.
- `ktx v4.4.2` is installed and `npm run optimize:assets` uses KTX2. The
  textured fixture exercises KTX2 texture conversion; hard-surface fixtures
  intentionally have no texture images.
- `npm run ci` now runs optimize → validate → budget → smoke → Lighthouse and
  passes across all five current fixtures.
- `npm run test:validator` proves each hard-surface fixture receives a fresh
  per-fixture `validator-report.json` after validation.
- Browser and render inspection passed for both hard-surface fixtures; no
  clipping, overlap, missing components, or visible Boolean/bevel failure found.

**Known limitations:**

- The bundled validator emits non-failing warnings for the existing textured
  KTX2 fixture and tangent-space use. The two M2 hard-surface fixtures validate
  with zero errors and zero warnings; KTX2 warnings remain recorded rather than
  being misrepresented as errors.
- The historical M0 koi asset remains absent from this repository; it is not
  evidence for M2.

Do not build every branch at once.

### M3 — Build reusable department assets

**Status:** not started

- Brief templates
- Render-pass templates
- Blender scene and lighting starters
- Validation scripts
- Export profiles
- Artifact review conventions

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
