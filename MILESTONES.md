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

**Status:** in progress — focused specialists authored; fixture exercises pending

Catalog workflow families:

- Static props
- Characters and deformation
- Modular environments
- Product and hero rendering
- Web/AR assets
- 3D printing
- Animation and motion tests
- Export and engine QA

The catalog now also includes web asset delivery and web runtime specialists. Every
specialist remains `researched-not-exercised` until it passes its stated fixture and
QA gates; authoring a skill is not department readiness.

The interview will determine order. Do not build every branch at once.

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
