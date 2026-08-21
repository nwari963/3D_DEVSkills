# 3D_DEVSkills Direction Advancement Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Close M2 strictly, then refine 3D_DEVSkills into a low-friction internal production system whose web boundary stops at validated asset delivery.

**Architecture:** Blender remains the authoring layer. Web delivery consumes canonical GLBs and owns optimization, validation, browser proof, budgets, and review evidence. Research may run in parallel, but implementation and promotion require a real production request and maintainer approval.

**Tech Stack:** Blender 5.x + deterministic `bpy`, GLB/glTF 2.0, glTF-Transform, glTF Validator, Meshopt, KTX2/Basis, Three.js r164/WebGL2 smoke harness, Puppeteer, Lighthouse CI, generated HTML review pages.

---

## Locked direction

- Primary product: internal NWARI + Hermes production operating system.
- M2 closure: strict; no conditional completion.
- Web boundary: asset delivery only. The viewer is a disposable verification harness.
- Success metrics: first reviewable artifact under 30 minutes; human pass/fail review under 10 minutes.
- M2 closure evidence: Blender-authored static-prop and web-hero handoffs, KTX2, Lighthouse, linked QA evidence.
- Post-M2 milestone: two new hard-surface props plus generated HTML review.
- Research: all existing and new specialist domains may run in parallel; findings remain draft until the maintainer assigns an exercise.
- Promotion: one exercise makes a skill `tested`; two asset types plus full human/executable review makes it `department-ready`; NWARI/project maintainer authorizes promotion.

## Current context and constraints

- Repository: `/Users/nwariri/OTH=RCOD=.DEV/OTH=R-SKILLS/3D_DEVSkills`
- Current branch contains a large uncommitted redesign. Do not reset, stash, or overwrite it.
- Existing executable pipeline is already declared in `package.json`:

```text
npm run test:validator
→ npm run optimize:assets
→ npm run validate:assets
→ npm run smoke:viewer
→ npm run check:asset-budgets
→ npm run lighthouse:ci
```

- Existing source of truth for thresholds: `profiles/web-defaults.yaml`.
- Current M2 blockers are Blender-authored handoffs and KTX2 evidence. Existing script-generated fixtures do not satisfy the handoff gate.
- The missing historical koi asset is not a blocker; do not recreate it solely for historical consistency.

---

## Phase 0 — Freeze the contract before touching assets

### Task 1: Record the direction decisions

**Objective:** Make the agreed direction discoverable without adding another planning system.

**Files:**
- Modify: `PROJECT.md`
- Modify: `README.md`
- Modify: `MILESTONES.md`
- Modify: `references/production-requirements.md`

**Steps:**
1. Confirm the internal-production-OS mission and asset-delivery-only web boundary.
2. Record the two review targets: `<30m` to first reviewable artifact and `<10m` to reviewer decision.
3. Record the promotion lifecycle: draft → tested → department-ready.
4. Record that research does not auto-create or auto-promote skills.
5. Run `git diff --check`.

**Acceptance:** Docs agree on scope, gates, metrics, and promotion authority.

### Task 2: Inventory the dirty tree

**Objective:** Prevent the implementation pass from destroying unrelated redesign work.

**Files:**
- Read-only: all paths returned by `git status --short`

**Steps:**
1. Save the current `git status --short --branch` output in the implementation session notes.
2. Group changed files into docs, scripts, fixtures, skills, and generated evidence.
3. Do not revert or regenerate unrelated files.
4. Identify the exact fixture paths that will be replaced by Blender-authored outputs.

**Acceptance:** Every changed file has an owner or is explicitly left untouched.

---

## Phase 1 — Close M2 with real Blender handoffs

### Task 3: Install and verify KTX-Software

**Objective:** Remove the KTX2 blocker without introducing a package-manager dependency.

**Files:**
- Read-only: `CONTRIBUTING.md`
- Evidence: `references/production-requirements.md`

**Steps:**
1. Download the macOS KTX-Software release from the official Khronos release page.
2. Put the `ktx` executable on PATH or record an explicit local tool path.
3. Run `command -v ktx` and `ktx --version`.
4. Run the optimizer on one textured canonical GLB with KTX2 enabled.
5. Confirm the output contains KTX2/Basis texture data and the QA report records the encoder version.

**Acceptance:** The textured fixture completes KTX2 optimization without WebP fallback.

**Blocker:** If the binary cannot be installed, stop M2 closure. Do not relabel a WebP fallback as production-complete.

### Task 4: Define two minimal hard-surface prop briefs

**Objective:** Choose two distinct props that test reuse instead of designing a mini asset collection.

**Files:**
- Create: `fixtures/hard-surface-prop-a/asset-brief.md`
- Create: `fixtures/hard-surface-prop-b/asset-brief.md`
- Reuse: `templates/web-asset-brief.md`

**Steps:**
1. Select two small, static, hard-surface props with different construction decisions.
2. Lock dimensions, units, axes, pivot, naming, material slots, target profile, and deliverables.
3. Keep both within the product or mobile budget profile.
4. Record visual authority and any deliberate simplifications.
5. Obtain maintainer approval before production geometry.

**Acceptance:** Two approved briefs exist, and neither requires a new framework, add-on, or specialist.

### Task 5: Generate Blender-authored source packages

**Objective:** Prove the authoring-to-delivery handoff with deterministic source files.

**Files:**
- Create: `scripts/generate-hard-surface-prop-a.py`
- Create: `scripts/generate-hard-surface-prop-b.py`
- Create: `fixtures/hard-surface-prop-a/source.blend`
- Create: `fixtures/hard-surface-prop-a/source.py`
- Create: `fixtures/hard-surface-prop-b/source.blend`
- Create: `fixtures/hard-surface-prop-b/source.py`

**Steps:**
1. Use managed collections and idempotent `bpy` scripts.
2. Expose dimensions, material values, detail level, and output paths as parameters.
3. Save the source BLEND before export.
4. Export canonical uncompressed GLB files.
5. Render clay, wireframe, and presentation previews.
6. Re-run each script from a clean Blender process and compare required outputs.

**Acceptance:** Both source packages rerun successfully and preserve artifact lineage.

### Task 6: Route both assets through web delivery

**Objective:** Prove that the web pipeline consumes real Blender outputs.

**Files:**
- Create: `fixtures/hard-surface-prop-a/canonical.glb`
- Create: `fixtures/hard-surface-prop-a/web.glb`
- Create: `fixtures/hard-surface-prop-a/metrics.json`
- Create: `fixtures/hard-surface-prop-a/qa-report.md`
- Create: matching files under `fixtures/hard-surface-prop-b/`
- Reuse: `scripts/optimize-gltf.mjs`
- Reuse: `scripts/validate-gltf.mjs`
- Reuse: `scripts/check-budgets.mjs`
- Reuse: `scripts/smoke-viewer.mjs`

**Steps:**
1. Validate each canonical GLB.
2. Optimize with Meshopt and KTX2.
3. Validate each optimized GLB.
4. Run browser smoke tests and capture runtime metrics.
5. Check profile budgets after smoke metrics exist.
6. Import each export into a clean Blender scene for visual inspection.
7. Link source, exports, previews, metrics, commands, and results in the QA report.

**Acceptance:** Both assets pass every executable gate and can be reviewed from one QA entrypoint.

### Task 7: Re-run the complete M2 gate

**Objective:** Close M2 only with current evidence.

**Files:**
- Modify: `MILESTONES.md`
- Modify: `README.md` if evidence paths changed

**Steps:**
1. Run `npm run test:validator`.
2. Run `npm run ci` from a clean dependency/runtime state.
3. Inspect the latest Lighthouse output, not a stale prior report.
4. Confirm no KTX2 fallback warning occurred.
5. Confirm human review of both primary previews.
6. Confirm the QA reports point to one active version per asset.
7. Update M2 status only if every hard gate passes.

**Acceptance:** M2 is marked complete only after all gates and human review pass.

---

## Phase 2 — Make human review faster

### Task 8: Generate one HTML review page from existing evidence

**Objective:** Reduce reviewer navigation without creating a second source of truth.

**Files:**
- Create: `scripts/generate-review-page.mjs`
- Create: `templates/review-page.html`
- Create: `fixtures/<asset>/review.html`
- Reuse: `metrics.json`, `qa-report.md`, previews, canonical GLB, web GLB

**Steps:**
1. Read the existing QA report and metrics JSON.
2. Render one page with status, gate results, primary preview, supporting previews, metrics, and artifact links.
3. Display failures before passes.
4. Include exact commands and fallback notes.
5. Keep Markdown/JSON as the source of truth; the HTML is generated output.
6. Open the generated page in Hermes preview for visual inspection.

**Acceptance:** A reviewer can reach a pass/fail decision in under 10 minutes without searching the repository manually.

### Task 9: Add a single review command

**Objective:** Make the improved review path repeatable.

**Files:**
- Modify: `package.json`
- Modify: `CONTRIBUTING.md`
- Modify: `skills/web-asset-delivery/SKILL.md`

**Steps:**
1. Add the smallest command that generates review pages for all selected fixtures.
2. Do not add a dashboard server or persistent application.
3. Document the command beside the existing CI commands.
4. Run the command against both new props and one existing fixture.

**Acceptance:** One documented command produces review pages with no manual assembly.

### Task 10: Measure the operator path

**Objective:** Verify the direction with time evidence rather than opinion.

**Files:**
- Modify: `templates/qa-report.md`
- Modify: `MILESTONES.md`

**Steps:**
1. Record start time at brief approval.
2. Record first reviewable artifact time.
3. Record reviewer decision time.
4. Record failed handoffs and recovery steps.
5. Compare both new props against the `<30m` and `<10m` targets.

**Acceptance:** The report contains measured timings and identifies the slowest avoidable step.

---

## Phase 3 — Keep research broad without letting it rot the catalog

### Task 11: Continue read-only specialist research

**Objective:** Allow broad research while preventing speculative implementation.

**Files:**
- Modify only: `research/3d-workflows/inbox.md`
- Read: `research/3d-workflows/agent-prompt.md`

**Steps:**
1. Research existing specialist domains and new domains in parallel.
2. Record only source-grounded draft candidates in the inbox.
3. Do not edit `skills/*/SKILL.md` from research runs.
4. Do not create implementation code from findings without a named production request.
5. Keep each run within the existing limits: at most two target profiles and five candidate findings.

**Acceptance:** Research grows the evidence pool without changing production behavior.

### Task 12: Exercise only request-backed research

**Objective:** Turn research into code only when a real production bottleneck exists.

**Files:**
- Modify the specific specialist only after maintainer assignment.
- Modify: the relevant fixture and QA report.

**Steps:**
1. Maintainer names the production request and affected bottleneck.
2. Select one research candidate and record the decision.
3. Implement the smallest workflow change.
4. Exercise it on one asset.
5. Mark the skill `tested` only after executable QA and human review.
6. Require a second asset type before `department-ready`.

**Acceptance:** No research-only finding is presented as a production capability.

---

## Validation checklist

Run from the repository root:

```bash
git diff --check
command -v ktx
ktx --version
npm run test:validator
npm run ci
```

Then manually verify:

- both Blender source packages open;
- both canonical GLBs import into clean Blender scenes;
- both web GLBs load in the browser harness;
- KTX2 is present where required;
- Lighthouse output is from the current run;
- generated HTML review pages show the current artifact version;
- the reviewer can decide pass/fail in under 10 minutes;
- M2 status matches evidence rather than intent.

## Risks and deliberate deferrals

- **KTX2 tool availability:** hard blocker for strict M2 closure.
- **Dirty working tree:** preserve existing changes; do not use broad regeneration.
- **Two new props:** keep them small and contract-driven; no environment or product scene.
- **HTML review:** generated view only; no dashboard, database, or duplicate report format.
- **Research growth:** broad research is allowed, but implementation waits for a real request.
- **Web runtime expansion:** no configurator, XR, R3F, custom renderer, physics, automatic LOD, MCP, or add-on until a real production request creates the need.

## Definition of done

The direction is advanced when:

1. M2 is strictly closed with current Blender, KTX2, browser, Lighthouse, and human-review evidence.
2. Two new hard-surface props prove workflow reuse.
3. The generated HTML review page reduces reviewer time below ten minutes.
4. Research continues without speculative implementation or automatic promotion.
5. The maintainer can approve or reject a workflow from one evidence package.
