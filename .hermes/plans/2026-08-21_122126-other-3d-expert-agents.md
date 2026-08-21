# Other 3D Expert Agents Implementation Plan

> **For Hermes:** Use the workflow-orchestrator skill to implement this plan one expert at a time. Do not batch-build the catalog.

**Goal:** Expand 3D DEVSkills from the current general, modeling, and hard-surface workflows into a small catalog of focused production experts with explicit ownership, research gates, and exercised evidence.

**Architecture:** Keep the root `SKILL.md` as the end-to-end asset workflow. Add one self-contained directory per specialist, each with a `SKILL.md` and official-source research notes. Reuse the existing append-only research inbox and human promotion gate; do not create a database, plugin, MCP server, or one cron job per expert.

**Tech Stack:** Markdown `SKILL.md`, Blender/bpy, existing `research/3d-workflows/inbox.md`, official Blender/Khronos/Three.js documentation, glTF Validator, existing web delivery toolchain.

---

## Current context and constraints

Already present:

- `SKILL.md` — broad asset lifecycle and export QA.
- `modeling-expert/SKILL.md` — modeling/topology specialist.
- `hard-surface-expert/SKILL.md` — Boolean, bevel, normal, and highlight specialist.
- `research/3d-workflows/inbox.md` — append-only human review queue.
- `modeling-expert/research-prompt.md` — shared modeling/hard-surface researcher prompt.

Non-negotiable rules:

- Root `SKILL.md` remains in place.
- Every specialist tracks `version`, `status`, `last_exercised`, `supported_runtimes`, `required_outputs`, and known limitations.
- A candidate needs official-source retrieval before it enters the inbox; promotion requires a human decision and re-opened source.
- Use the smallest native workflow. No add-ons, asset scraping, custom renderers, or automatic skill edits.
- Proof is both machine evidence and visual inspection. Neither substitutes for the other.
- A skill becomes department-ready only after a representative exercise and its defined QA artifacts.

## Catalog and rollout order

| Order | Expert | Owns | Do not overlap with |
|---|---|---|---|
| 1 | `web-asset-delivery-expert` | Canonical/optimized GLB, validator, budgets, browser smoke test, QA handoff | Root asset workflow’s modeling/lookdev stages |
| 2 | `web-3d-runtime-expert` | `<model-viewer>` versus Three.js choice, viewer/configurator behavior, accessibility and runtime performance | Asset optimization/export validation |
| 3 | `modular-environment-expert` | Grid/kit rules, trim/material reuse, instancing, delivery-safe realization | General repetition rules in `modeling-expert` |
| 4 | `product-lookdev-expert` | Product/hero camera, lighting, material read, preview/final render decisions | Export and web runtime |
| 5 | `character-deformation-expert` | Retopology, rigs, weight/deformation tests, character-specific QA | General static modeling |
| 6 | `3d-print-expert` | Manifold/thickness/overhang/support decisions and STL handoff | The print-only Mesh Analysis check already in `modeling-expert` |
| 7 | `motion-simulation-expert` | Mechanisms, caches, bakes, replay checks, animation delivery | Static asset workflow |

Do not create separate experts for UVs/materials, generic QA, or hard surface. Existing skills already own those concerns; introduce a new specialist only after a named recurring bottleneck proves the split.

## Shared specialist contract

### Task 1: Establish the frontmatter and body contract

**Objective:** Make every new expert discoverable and auditable without a global registry.

**Files:**
- Modify: each new `<expert>/SKILL.md`
- Do not create: a manifest, registry, database, or generator

**Step 1:** Start each frontmatter with this shape, changing only values that differ:

```yaml
---
name: <expert-name>
description: <one-sentence trigger, 60 chars or fewer>
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS]
required_outputs: [source-blend, preview, qa-report]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, 3d, <domain>]
---
```

**Step 2:** Include these body sections, in this order: When to Use, counter-triggers, production contract, minimal intake, method selector, production gates, QA, research/promotion, completion report, known limitations, evidence.

**Step 3:** Give each expert an explicit handoff sentence naming the upstream/downstream skill. Do not copy generic asset-creation instructions into specialist skills.

**Verification:** Parse frontmatter with Python/YAML; assert the required fields and description length; confirm each specialist has at least one real counter-trigger.

## Priority experts

### Task 2: Add Web Asset Delivery Expert

**Objective:** Own the Blender-to-browser handoff without reopening modeling decisions.

**Files:**
- Create: `web-asset-delivery-expert/SKILL.md`
- Create: `web-asset-delivery-expert/references/research-notes.md`
- Modify: `README.md`
- Modify: `research/3d-workflows/agent-prompt.md`

**Method:**

1. Define source artifacts: `source.blend`, canonical uncompressed GLB, optimized web GLB, browser smoke result, and QA report tied to one active variant.
2. Add target profiles: mobile/background (1 MB / 25k triangles), product/portfolio (3 MB / 75k), desktop hero (6 MB / 150k).
3. Add hard gates: zero glTF Validator errors, stable transforms, no unresolved external URIs for a single-file profile, declared material/draw-call/texture limits, clean browser load, and visible re-import/browser inspection.
4. Specify Meshopt as the default geometry compression path; use Draco only for a selected Draco profile, never both on a default asset. Use KTX2/Basis only when the target and loader support it.
5. Hand the canonical `.blend` and GLB back to `3d-asset-creation` for source-level remediation when a delivery gate fails.

**Research:** Official Khronos glTF specification/validator, Blender glTF exporter manual, glTF Transform documentation, and target runtime loader documentation.

**Exercise:** Deliver one static prop and one web/hero asset through canonical GLB, optimized GLB, validator, browser smoke test, and QA report.

**Verification:** Validator JSON reports zero errors; browser test has no console/load errors; each report names exact artifact paths, inspection tool, and active variant.

### Task 3: Add Web 3D Runtime Expert

**Objective:** Own browser presentation, accessibility, and performance after a validated web asset exists.

**Files:**
- Create: `web-3d-runtime-expert/SKILL.md`
- Create: `web-3d-runtime-expert/references/research-notes.md`
- Modify: `README.md`
- Modify: `research/3d-workflows/agent-prompt.md`

**Method:**

1. Route simple viewer/AR work to `<model-viewer>`; route custom interactions or shaders to Three.js/WebGL2; retain React Three Fiber only for existing React projects.
2. Require poster/static fallback, user-triggered AR/WebXR entry, keyboard-operable controls, accessible labels, camera reset, and a non-trapping loading state.
3. Enforce DOM-owned scroll, IntersectionObserver render pause, capped rendering rate, and `prefers-reduced-motion` behavior.
4. Track LCP ≤ 2.5s, CLS ≤ 0.10, INP ≤ 200ms, Lighthouse accessibility ≥ 95, and performance ≥ 90 where the hosting test setup permits measurement.
5. Keep configuration state outside the scene graph and make shareable URL state explicit only for configurators.

**Research:** Official `<model-viewer>` docs, Three.js docs, MDN accessibility/performance APIs, WebXR device API, and Lighthouse documentation.

**Exercise:** Build a minimal static-product viewer and one interactive web/hero scene. Verify fallback, keyboard navigation, reduced motion, browser console, and Lighthouse outputs.

**Verification:** Store test commands and result files; visually inspect the newest loaded scene, not only a screenshot or a successful build.

## Asset-domain experts

### Task 4: Add Modular Environment Expert

**Objective:** Make repeating environment work fast, editable, and export-compatible.

**Files:**
- Create: `modular-environment-expert/SKILL.md`
- Create: `modular-environment-expert/references/research-notes.md`
- Modify: `README.md`

**Method:**

1. Require grid unit, snap increment, pivot/axis convention, kit boundaries, and material/trim-sheet policy before production.
2. Use linked data for identical modules; use Geometry Nodes instances only for genuine repeated/parameterized layouts.
3. Realize instances only at a documented operation/export boundary; report evaluated count, delivered triangles, material assignments, and UVs after realization.
4. Validate a multi-module scene for seam alignment, texel consistency, duplicate geometry, draw-call/material limits, and requested export round trip.

**Research:** Blender collections/instances/Geometry Nodes manuals, Blender glTF exporter, and the selected target engine’s static mesh/import documentation.

**Exercise:** Build one small grid kit and one repeated web/hero layout.

**Verification:** Snap test at all module edges; exact instance count; clean-scene import; target budget report.

### Task 5: Add Product Lookdev Expert

**Objective:** Make product and hero renders reviewable without turning every asset into a film pipeline.

**Files:**
- Create: `product-lookdev-expert/SKILL.md`
- Create: `product-lookdev-expert/references/research-notes.md`
- Modify: `README.md`

**Method:**

1. Ask for purpose, target camera, finish reference, preview/final engine, render budget, output format, and required passes.
2. Default to Workbench/Eevee iteration; use Cycles only when physical-fidelity needs justify it.
3. Require neutral material, clay, wireframe, and requested beauty review from the same active asset variant.
4. Keep camera, lighting, and material changes as one declared change set per review iteration.
5. Hand off to `web-asset-delivery-expert` only when the final intended artifact is web runtime—not merely a beauty render.

**Research:** Official Blender Workbench, Eevee, Cycles, Color Management, and View Layer Passes manuals.

**Exercise:** Produce a studio product render and a web-hero presentation from separate assets.

**Verification:** Preview/final resolution are distinct; requested passes are non-empty; the beauty, clay, and wireframe show the same asset version.

## Target-specific experts — build only when work is queued

### Task 6: Add Character Deformation Expert

**Objective:** Own character topology and deformation proof when a real character project is approved.

**Files:**
- Create: `character-deformation-expert/SKILL.md`
- Create: `character-deformation-expert/references/research-notes.md`
- Modify: `README.md`

**Method:** Define reference/scale, deformation zones, named test poses, armature target, weight/rig boundary, and export constraints. Require manual retopology for deformation-critical regions; do not use automatic remesh as a deformation-topology guarantee.

**Exercise and verification:** One character with named poses; inspect shoulder, elbow, hip, knee, and any project-specific extreme deformation; save test-pose evidence and active variant paths.

### Task 7: Add 3D Print Expert

**Objective:** Turn the existing print QA check into a complete physical-output workflow only when a print job exists.

**Files:**
- Create: `3d-print-expert/SKILL.md`
- Create: `3d-print-expert/references/research-notes.md`
- Modify: `README.md`

**Method:** Require printer/material, nozzle or process constraints, scale, wall thickness, support policy, and STL destination. Reuse the existing Mesh Analysis rule; add manifold/normal/scale/export checks without pretending Blender predicts physical strength or slicer behavior.

**Exercise and verification:** One representative print export with thresholds recorded, Mesh Analysis inspection evidence, manifold check, STL re-import, and slicer confirmation where accessible.

### Task 8: Add Motion Simulation Expert

**Objective:** Own mechanical animation, deformation caches, and simulations only when an animated deliverable is approved.

**Files:**
- Create: `motion-simulation-expert/SKILL.md`
- Create: `motion-simulation-expert/references/research-notes.md`
- Modify: `README.md`

**Method:** Require a frame range/FPS, motion purpose, cache location, playblast/preview requirement, delivery format, and replay condition. Separate mechanisms from deforming meshes. Bake/caches must be named, saved, replayed from disk, and visually compared with the approved preview.

**Exercise and verification:** One mechanism or cache-backed shot; verify frame range, replay after Blender restart, output sequence, and requested export/import behavior.

## Shared research and catalog maintenance

### Task 9: Expand the central research router only after the first two priority experts exist

**Objective:** Reuse one review process while keeping every candidate attributable to its target skill.

**Files:**
- Modify: `research/3d-workflows/agent-prompt.md`
- Modify: `research/3d-workflows/inbox.md` only through actual research runs
- Audit: existing `3d-workflow-researcher` cron job workdir and prompt

**Step 1:** Add a target-skill field to each candidate. Limit each run to one method area, two target profiles, and at most three candidates.

**Step 2:** Require exact URL/title/access date, production problem, smallest method, tradeoffs, validation, and proposed patch. Require two independent primary sources for any promotion that adds a broad permanent rule.

**Step 3:** Keep the existing modeling/hard-surface prompt focused. Do not merge cron jobs or add a per-expert schedule until the current schedules are verified to use the intended repository workdir.

**Step 4:** On a failed retrieval preflight, append `RETRIEVAL BLOCKED` and stop. Do not promote search snippets, tutorial claims, or uncited advice.

**Verification:** Trigger one manual run after any prompt/job change; confirm it appends only a `hold` candidate or a retrieval-blocked record, changes no `SKILL.md`, and reports the exact source count.

### Task 10: Update discoverability and release evidence per completed expert

**Objective:** Keep public documentation accurate without a generated catalog.

**Files:**
- Modify: `README.md`
- Modify: `MILESTONES.md`
- Modify: the relevant `<expert>/SKILL.md` status/version/last_exercised fields

**Step 1:** Add each skill to the README only after its `SKILL.md` and research notes exist.

**Step 2:** Mark it `researched-not-exercised` until a representative fixture completes. Then record the exact date, supported runtime, artifacts, and known limitations.

**Step 3:** Promote a workflow to department-ready only after both a static prop and web/hero fixture pass its applicable gates. Character, print, and motion skills can use their target-specific fixtures in addition to—not instead of—the shared asset evidence where relevant.

**Verification:** README paths resolve; every listed expert has required frontmatter; no claim of department readiness lacks linked exercise evidence.

## Definition of done

- The two priority experts exist, have official-source notes, and have been exercised against their stated fixtures.
- Every newly added expert has a narrow trigger, a clear handoff, counter-triggers, status metadata, outputs, limits, and QA gates.
- Research candidates remain `hold` until human promotion; no scheduled worker edits a skill.
- The shared research job has a verified workdir and retrieval-failure record path.
- No duplicate generic QA, UV/material, or hard-surface expert is added.
- `git diff --check` passes; YAML frontmatter parses; every public README path exists.

## Deferred deliberately

- A global expert registry or catalog generator.
- Per-expert cron schedules.
- Blender add-ons, CAD integrations, automatic topology repair, asset scraping, and custom renderers.
- A generic “AI art director” agent with no defined artifact or hard gate.
