# 3D DEVSkills — Project Definition

## Mission

**3D DEVSkills is a public repository of reusable 3D workflows for designing, building, rendering, validating, and delivering Blender assets.**

It functions as a public 3D Department Deployment layer: the practical operating system that turns a creative or product brief into repeatable production work, reviewable artifacts, and a clean handoff.

This project is not a gallery of isolated models. It is the department’s accumulated way of working.

## What “department deployment” means

A deployed 3D workflow should make it possible to:

1. Understand the brief and surface missing decisions.
2. Select or create authoritative visual references.
3. Build the asset through explicit production gates.
4. Choose appropriate topology, materials, render settings, and outputs.
5. Open and review artifacts as they are produced.
6. Validate exports instead of assuming they work.
7. Reuse the process on the next asset.

## Who it serves

- Public 3D workflow development
- Hermes and other SKILL.md-compatible agents
- Human artists and technical artists
- Product teams that need production-ready 3D handoffs
- Future collaborators contributing focused workflow modules

## Department capability areas

| Area | Responsibility |
|---|---|
| Intake and visual direction | Briefs, references, concept packs, approval gates |
| Modeling and topology | Blockouts, hard-surface, organic forms, retopology, budgets |
| Surface and materials | UVs, PBR, baking, decals, material reuse |
| Rendering and compositing | Workbench, Eevee, Cycles, passes, output formats |
| Animation and characters | Rigging, deformation, skinning, motion tests |
| Optimization and delivery | LODs, collision, pivots, units, GLB/FBX/USD/STL |
| QA and artifact review | Round-trip imports, visual inspection, validation reports |

## Operating principles

- **Brief before detail.** Do not polish an unapproved silhouette.
- **Use the smallest workflow that works.** Add complexity only when the target requires it.
- **Make decisions visible.** Record defaults, open questions, and deliberate simplifications.
- **Prefer repeatable sources.** Use deterministic Blender scripts when automation is useful.
- **Review the actual artifact.** A file existing on disk is not proof that it opens or looks correct.
- **Keep human judgment in the loop.** The agent proposes and executes; the artist approves direction and finish.
- **Friendly by default.** Documentation should help a capable person get moving without hiding technical truth.

## Current foundation

The root `3d-asset-creation` workflow owns lifecycle and gates. Focused
specialists live under `skills/` and own only their named bottlenecks. The root
workflow covers:

```text
intake → references → brief → blockout → production → surface
→ lookdev → export QA → interactive refinement
```

The historical floating-koi run is not committed and is not accepted as current
repository evidence. M2 is now closed with Blender-authored static-prop and web-hero
handoffs, KTX2 exercise evidence, browser smoke, Lighthouse, and generated review
pages.

## Current department contract

|**Layer split:** Blender authors source BLEND + canonical uncompressed GLB. Web delivery optimizes, validates, loads, and QA-gates that GLB. Web does not replace Blender.|
|**v1 web runtimes:** Three.js + WebGL2 (custom scenes); `<model-viewer>` (simple viewer/AR).|
|**Next workflows:** static-prop refinement with two new hard-surface props, then generated HTML review improvements.|
|**Mission priority:** repeatable asset production from brief to validated export.|
- **First operators:** Project maintainer + Hermes.
- **Required deployment output:** source BLEND, requested export, review previews, and QA report.
- **Next workflow family:** static props and web/hero assets.
- **Department-ready:** human approvals, technical QA, and reuse across two asset types.
- **Initial integrations:** Blender CLI/bpy, Hermes preview, and GLB/BLEND QA.
- **Release governance:** owner approval with semantic versioning.
- **Success baseline:** first reviewable render under 30 minutes, zero known export failures, and reuse across two asset types.

## Maturity model

- **Draft:** useful procedure, not yet repeatably exercised.
- **Tested:** run against at least one real asset with recorded output.
- **Department-ready:** includes intake, gates, artifact review, QA, and reusable defaults.
- **Public-ready:** documented, friendly to new contributors, versioned, and free of private assumptions.

## Success measures

The department is working when a new asset can answer:

- What is this for?
- What decisions are locked?
- What happens next?
- Where is the current artifact?
- What was validated?
- What was intentionally skipped?

See [`MILESTONES.md`](MILESTONES.md) for the roadmap and open decisions.
