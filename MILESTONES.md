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

**Status:** in progress — Asset Manager and delivery fixtures are exercised; Blender handoff remains open

Ordered catalog (M1 contract locked):

1. `asset-manager` — authoritative fixture registry, tagging, and stage gates — **registered**
2. `web-asset-delivery` — optimize and validate canonical GLB for web — **tested** (2026-08-21)
3. `web-product-viewer` — minimal Three.js viewer prove-out — **tested** (2026-08-21)
4. Static props (Blender family, reuse existing skill) — **not yet exercised through Blender**
5. Later: `web-three-scene`, `web-performance-qa`, characters, XR

Asset Manager is the registry authority for `Assets/assets/*/asset-brief.md`,
with `assets.lock.json` pinning the production dependency. The catalog includes
web asset delivery and web runtime specialists. Every specialist
remains `researched-not-exercised` until it passes its stated fixture and QA gates;
authoring a skill is not department readiness.

Definition of done for M2: Asset Manager registers the fixtures; a Blender-authored
static prop and web/hero asset pass validate, optimize, budget, browser smoke, and
Lighthouse CI; and each asset has source, outputs, previews, and a QA report.

**Evidence so far:**

- Pinned Assets packages pass sync → validate → smoke → budget:
  - `fixtures/static-prop/` — textured crate, 3 × 512² maps, 1 draw call.
    Report: `fixtures/static-prop/qa-report.md`
  - `fixtures/web-hero/` — factor-only plinth, 4752 tris, 12 draw calls.
    Report: `fixtures/web-hero/qa-report.md`
- Chain runs as `npm run ci` (sync → validate → smoke → budgets, fails closed).
  Both budget and smoke stages iterate every fixture, not just the first.
- Budgets are demonstrably enforceable, not decorative: under the stricter
  `mobile` profile the hero correctly FAILS on materials (3 > 2) and draw
  calls (12 > 4).

- Assets packages now register `flower`, `static-prop`, and `web-hero` with
  owner, origin, status, tags, source, outputs, and a pinned production commit.

**Still open before M2 can close:**

- **Neither fixture is Blender-authored.** Both are script-generated, so the
  Blender → canonical GLB → web handoff that this layer exists to serve has
  never actually been run. The two-asset-type gate is met mechanically only.
- **KTX2 is still unexercised.** It requires the external `ktx` binary
  (Khronos KTX-Software, no Homebrew formula). The Assets-side publishing step
  must record any WebP fallback; WebP cuts transfer size but not GPU memory, so
  the profile's texture-memory intent is unmet.
- **Lighthouse CI is written but not wired** into `npm run ci`; LCP/CLS/INP
  remain unmeasured on every asset.
- The M0 koi asset referenced above is **not in this repo** and was not found
  on this machine — it was documented but never committed.

Do not build every branch at once. Asset Manager is deliberately file-backed;
add a database or separate manifest only when fixture discovery becomes a measured
problem.

### M3 — Build reusable department assets

**Status:** not started

- Brief templates and Asset Manager registry conventions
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
