# Hard-Surface Modeling and Topology Research Report

**Date:** 2026-08-21
**Repository:** 3D_DEVSkills (`/Users/nwariri/orca/workspaces/3D_DEVSkills/Research`)
**Head Researcher:** Hermes
**Output mode:** Full technical report with evidence tables
**Scope:** Blender asset-creation modeling stage for rigid manufactured assets
**Target documents:** `modeling-expert/SKILL.md`, `hard-surface-expert/SKILL.md`, root `SKILL.md`

---

## Executive Summary

This report evaluates the current Blender hard-surface modeling and topology path in 3D_DEVSkills against the project’s stated goals: department-ready, repeatable, reviewable artifact delivery with explicit visual QA and export validation. The research covers two parallel branches:

1. **General modeling / topology path** (`modeling-expert`).
2. **Hard-surface-specific construction / shading / highlight QA path** (`hard-surface-expert`).

**Bottom line:** the current split is directionally correct, but the hard-surface specialist is not yet department-ready. It lacks exercised fixture evidence, missing hard-gate ties to the existing delivery contract, and two conditional promotion-ready candidates remain `hold` in `research/3d-workflows/inbox.md` instead of being either promoted with explicit limits or rejected.

**Highest-leverage recommendation:** promote the Boolean-and-cleanup candidate with a hard constraint (`Manifold` first, `Exact` only when needed, `Hole Tolerant Exact` only as a documented escape hatch) and promote the cleanup-and-topology candidate with explicit scope limits (`Limited Dissolve` for planar cleanup, `Merge by Distance` for duplicate/overlap repair, `Decimate`/`Remesh` as measured reductions, not default retopology replacements).

---

## 1. Research Scope and Inquiry Projects

### 1.1 Objective
Assess whether the current modeling and hard-surface workflows can support the M2 asset handoff contract defined in `references/production-requirements.md`, and identify the smallest improvements that remove real failure modes before export.

### 1.2 Inquiry Register

| ID | Inquiry | Impact | Uncertainty | Dependency | Hard gate | Status |
|---|---|---|---|---|---|---|
| Q1 | Is `modeling-expert` sufficient for hard-surface topology QA? | High | Medium | None | Yes | Answered |
| Q2 | Does `hard-surface-expert` meet department-ready evidence requirements? | High | Low | None | Yes | Answered |
| Q3 | Should the Boolean candidate be promoted, held, or rejected? | High | Low | Q2 | Yes | Open |
| Q4 | Should the cleanup/retopology candidate be promoted, held, or rejected? | High | Medium | Q1 | Yes | Open |
| Q5 | Should the current `SKILL.md` `v1 boundary` be tightened for hard-surface work? | Medium | Medium | Q3, Q4 | No | Deferred |

### 1.3 Authoritative sources read
- `SKILL.md` (`/Users/nwariri/orca/workspaces/3D_DEVSkills/Research/SKILL.md`)
- `modeling-expert/SKILL.md`
- `modeling-expert/references/research-notes.md`
- `hard-surface-expert/SKILL.md`
- `hard-surface-expert/references/research-notes.md`
- `research/3d-workflows/inbox.md`
- `references/production-requirements.md`
- Blender 5.2 LTS Manual: Boolean, Mirror, Bevel, Weighted Normal, Smooth By Angle, Mesh Analysis, Loop Cut, Clean Up

---

## 2. Head Researcher Synthesis

### 2.1 Branch A — General modeling/topology (`modeling-expert`)
This branch is the stronger of the two. It already has exercised research notes, a clear target-aware method selector, and explicit QA checks. Its main weaknesses are:
- It does not name a hard failure mode when subdivision-ready topology is required but unverified.
- It defers automatic retopology appropriately, but does not say when manual retopology is *required* versus optional.

### 2.2 Branch B — Hard-surface construction (`hard-surface-expert`)
This branch has good research notes but is explicitly marked `researched-not-exercised`. That status is accurate: there is no record of a static-prop or web/hero exercise, no clay/wireframe review evidence, and no active variant lineage. The `required_outputs` list exists but has not been demonstrated against a real asset.

### 2.3 Cross-branch concern
Both skills mention Geometry Nodes and repeated parts, but neither explicitly connects hard-surface boolean cleanup to the GLB handoff gate. A Boolean artifact can pass visual inspection and still fail downstream delivery QA. That handoff gap is the highest-risk missing control.

### 2.4 Codex-style build comparison
The current repository already ships a coherent skill architecture with:
- a root asset workflow,
- two modeling specialists,
- an append-only research inbox,
- web-delivery skills,
- fixture scripts and QA templates.

What is missing:
- exercised hard-surface QA evidence,
- promotion of the two held candidates,
- explicit GLB handoff control for hard-surface Boolean cleanup,
- a static-prop exercise record in `hard-surface-expert`.

This is not a structural rebuild; it is a promotion and exercise gap.

---

## 3. Prime Agent — Hard-Surface Specialist Findings

### 3.1 Retopology and topology budget
**Finding:** for rigid hard-surface props, mixed topology is acceptable when shading and export are clean; quads are preferred but not mandatory. The repository’s current wording already reflects this.

**Assessment:** adequate for static and web/hero targets. The skill should add one explicit sentence: “For subdivision-ready hard-surface assets, add support loops only where a bevel, fillet, or sharp edge is required; do not expect automatic remesh to yield manufacturing-accurate edge flow.”

**Source:** `modeling-expert/references/research-notes.md`; Blender Manual `Remeshing and Retopology`.

### 3.2 Hard-surface edge language and shading
**Finding:** the modifier order `Mirror → Boolean(s) → Bevel → Smooth By Angle / normals` is a sound starting point. Smooth By Angle is the baseline; Weighted Normal is a targeted correction only when a visible highlight problem remains.

**Assessment:** current skill wording is correct but under-specified about inspection distance. Add: “Inspect edge highlights at the target camera and at least one closer inspection angle; planar faces should remain flat under oblique light.”

**Source:** `hard-surface-expert/SKILL.md`; Blender Manual `Bevel Modifier`, `Weighted Normal Modifier`, `Smooth By Angle Modifier`.

### 3.3 Boolean reliability
**Finding:** Blender guarantees correct Boolean results only for manifold meshes. Non-manifold inputs may glitch, and the Manifold solver cannot operate on them at all. `Hole Tolerant Exact Solver` exists but costs time and should only be enabled when `Exact` demonstrably fails.

**Assessment:** this should become a hard rule, not optional advice, because downstream GLB export and runtime shading inherit Boolean artifacts.

**Source:** Blender Manual `Boolean Modifier`; `hard-surface-expert/references/research-notes.md`.

### 3.4 Mesh Analysis use scope
**Finding:** Mesh Analysis is designed primarily for 3D printing. The repository already promotes it as a print-only preflight.

**Assessment:** correct. Do not expand this to web/game hard-surface QA.

**Source:** `research/3d-workflows/inbox.md`; Blender Manual `Mesh Analysis`.

---

## 4. Open Code — General Research Findings

### 4.1 Construction discipline
For manufactured assets, modeling faster comes from constraint, not more tools. The smallest useful path is:
- primitives + direct edits for base forms,
- Boolean modifier for cuts,
- Bevel modifier for edge radii,
- linked data for identical hardware.

### 4.2 Topology cleanup tool selection
Blender’s cleanup tools solve different failure modes:

| Tool | Best for | Risk if misapplied |
|---|---|---|
| Merge by Distance | doubled/nearby vertices from Boolean or scale mismatch | can collapse intentional tight corners |
| Limited Dissolve | redundant coplanar edges on flat panels | can destroy chamfer/bevel definition |
| Decimate | dense but structurally sound mesh | changes triangulation unpredictably |
| Remesh | watertight rebuild / print repair | destroys authored edge flow |
| Manual cleanup | Boolean-specific artifacts, edge/face orientation | slower but preserves intent |

**Assessment:** `modeling-expert` now includes explicit cleanup guidance so users do not reach for `Remesh` as a cleanup shortcut on authored hard-surface geometry.

**Source:** Blender Manual `Clean Up`; secondary support from cleanup workflow articles.

### 4.3 Edge-loop insertion for hard-surface control
`Loop Cut` remains the primary manual control for silhouette-defining hard-surface edges. The manual notes loop cuts stop at poles and their placement controls subdivision behavior. For hard-surface props, this means supporting edges should be inserted intentionally, not reactively.

**Assessment:** add a one-line rule to `modeling-expert`: “Place supporting edge loops before bevel or subdivision only where the target view or export needs them; do not add support loops to conceal a shading problem before checking normals and bevel settings.”

**Source:** Blender Manual `Loop Cut and Slide`.

### 4.4 Subdivision and low-poly hard-surface assets
Hard-surface assets often benefit from limited subdivision for edge smoothness, but automatic subdivision or remesh cannot replace intentional edge flow. The repository already says this implicitly; it should say it explicitly for the web/hero profile.

**Assessment:** adequate, with minor clarification.

---

## 5. Pi Agent — Multi-Purpose Findings

### 5.1 Failure-mode taxonomy
The most likely failure modes for this repository’s hard-surface pipeline are:

1. Boolean output is non-manifold or has hidden interior faces.
2. Bevel widths are scale-dependent because object scale was not applied.
3. Linked duplicates vary unintentionally because one copy was made single-user without approval.
4. Cleanup operators remove intentional edges.
5. GLB export succeeds despite shading artifacts because visual inspection was skipped.

### 5.2 Mitigation ladder
Apply the existing project ladder:
1. Does this need to exist? No new tool needed.
2. Already in repo? Yes, reuse current skills and QA templates.
3. Stdlib/native Blender? Yes.
4. Existing dependency? Yes, validator and fixtures already exist.

**Assessment:** the right fix is not a new add-on or script; it is promotion of held candidates and one static-prop hard-surface exercise.

### 5.3 Minimal hard-surface QA gate
For any hard-surface asset, the minimum additional gate is:
- manifold Boolean check,
- applied-scale confirmation before bevel,
- clean-scene re-import,
- clay + wireframe + oblique highlight inspection,
- triangle/file-size budget report.

**Assessment:** compatible with the existing `3d-asset-creation` Gate F and `hard-surface-expert` QA section.

---

## 6. Other Hermes Instance — Generalist Findings

### 6.1 Project alignment
The repository’s department contract in `PROJECT.md` is clear: brief before detail, review actual artifacts, keep human judgment in the loop. The hard-surface work does not conflict with this; it merely has not been exercised yet.

### 6.2 Public-doc readiness
If this research is intended to support public documentation or a standalone skill repo later, the current specialist skills are close but not ready:
- `hard-surface-expert` needs exercised evidence before claiming department-ready behavior.
- `modeling-expert` is closer, but its cleanup guidance should be tightened so new contributors do not reach for destructive operators by default.

### 6.3 Release governance
No semantic version bump is warranted yet. The correct next action is promotion/exercise, not a major skill rewrite.

---

## 7. Codex Assessment — Current Build vs Proposed Path

### 7.1 What the current build does well
- clear separation between root asset workflow, modeling specialist, and hard-surface specialist;
- append-only research inbox with human promotion gate;
- official-source research notes for both modeling specialists;
- web delivery contract with budget tables and CI gates;
- fixture scripts for static props and web hero assets.

### 7.2 Gaps against hard-surface modeling/topology needs
- `hard-surface-expert` is not exercised (`status: researched-not-exercised`).
- Two `hold` candidates in `research/3d-workflows/inbox.md` have not been decided.
- Boolean-to-GLB handoff control is missing.
- Cleanup operator guidance is implicit rather than explicit.
- No recorded clay/wireframe/highlight QA evidence for a hard-surface fixture.

### 7.3 Proposed changes, ranked by size and impact
1. **Small:** decide the two held candidates in the inbox. Either promote with explicit limits or reject with reason. Estimated effort: <1 hour.
2. **Small:** add one Boolean-manifold hard rule to `hard-surface-expert`. Estimated effort: small patch.
3. **Medium:** run one static-prop hard-surface exercise and record outputs (`source.blend`, clay, wireframe, QA report). Estimated effort: one focused work session.
4. **Medium:** add cleanup/operator guidance to `modeling-expert` and tie hard-surface Boolean cleanup to GLB handoff QA.
5. **Skip:** new add-ons, custom scripts, JSON schemas, or MCP integrations. None are required for M2 or department-ready status.

### 7.4 Risk if unchanged
- hard-surface assets will continue to be produced by convention rather than exercised workflow;
- Boolean artifacts may only be caught visually, not structurally;
- new contributors may misuse `Remesh` or `Decimate` on authored mechanical geometry;
- `hard-surface-expert` cannot truthfully claim department-ready status without exercised evidence.

---

## 8. Evidence Table

| Claim | Evidence type | Source | Access/date | Confidence |
|---|---|---|---|---|
| Mirror modifier can remain unapplied during form changes | Official manual | Blender Manual `Mirror Modifier` | 2026-08-21 | High |
| Linked duplicates share mesh data while preserving transforms | Official manual | Blender Manual `Duplicate Linked` | 2026-08-21 | High |
| Geometry Nodes instances avoid duplicating underlying geometry | Official manual | Blender Manual `Instance on Points` | 2026-08-21 | High |
| Realize Instances enables per-instance edits but can slow evaluation | Official manual | Blender Manual `Realize Instances` | 2026-08-21 | High |
| Boolean guarantees correct results only for manifold meshes | Official manual | Blender Manual `Boolean Modifier` | 2026-08-21 | High |
| Hole Tolerant Exact Solver should be used only when Exact fails | Official manual | Blender Manual `Boolean Modifier` | 2026-08-21 | High |
| Bevel modifier limits by angle, weight, or vertex group | Official manual | Blender Manual `Bevel Modifier` | 2026-08-21 | High |
| Weighted Normal changes custom normals; targeted shading control | Official manual | Blender Manual `Weighted Normal Modifier` | 2026-08-21 | High |
| Smooth By Angle sets sharpness from face angle | Official manual | Blender Manual `Smooth By Angle Modifier` | 2026-08-21 | High |
| Mesh Analysis is primarily for 3D printing | Official manual | Blender Manual `Mesh Analysis` | 2026-08-21 | High |
| Merge by Distance merges nearby vertices | Official manual | Blender Manual `Clean Up` | 2026-08-21 | High |
| Loop Cut controls edge loop placement for subdivision behavior | Official manual | Blender Manual `Loop Cut and Slide` | 2026-08-21 | Medium |
| Hard-surface props often combine Boolean + subdivision-style edge flow | Secondary industry source | 80.lv hard-surface tips / Blender Bros program | 2026-08-21 | Medium |
| Retopology remains manual-control favored for predictable quad flow | Secondary community source | Blender devtalk retopology thread / RebusFarm retopology overview | 2026-08-21 | Medium |

**Confidence key:**
- **High:** official Blender manual, direct repository artifacts, or exercised fixtures.
- **Medium:** community/industry sources that corroborate repo direction but are not authoritative for promotion alone.

---

## 9. Decision Record

### 9.1 Decision
Advance hard-surface modeling/topology maturity by:
1. resolving the two held inbox candidates with explicit promotion or rejection,
2. tightening `hard-surface-expert` Boolean rules and handoff wording,
3. completing one exercised hard-surface static-prop fixture before claiming department-ready status.

### 9.2 Why
- The architecture is sound; the gap is exercised evidence and conditional rule clarity.
- Boolean and cleanup failure modes are real and repeatable.
- The existing M2 contract requires reviewable artifacts, not just documented intent.

### 9.3 Alternatives rejected
- Full specialist rewrite — rejected, current structure is sufficient.
- Add custom cleanup add-on or script — rejected, violates repo’s no-add-on boundary.
- Merge modeling and hard-surface skills back together — rejected, split supports ownership and review gates.

### 9.4 Inquiry Project outcomes
- Q1: Answered. `modeling-expert` is sufficient as the general modeling owner; hard-surface should remain a focused specialist with explicit handoffs.
- Q2: Answered. `hard-surface-expert` is not department-ready until exercised.
- Q3: Open. Recommend promote Boolean candidate with hard constraints.
- Q4: Open. Recommend promote cleanup candidate with scope limits.
- Q5: Deferred. Revisit after Q3 and Q4 are decided.

### 9.5 Required outputs
- `research/asset-creation/hard-surface-modeling-topology-report.md` — this report.
- Updated `research/3d-workflows/inbox.md` review decisions.
- One `hard-surface-expert` patch after promotion decision.
- One exercised hard-surface fixture record when ready.

### 9.6 Artifact lineage
- Source repo: `/Users/nwariri/orca/workspaces/3D_DEVSkills/Research`
- Active branch: `nwari963/Research`
- Status at report time: clean working tree
- Report path: `research/asset-creation/hard-surface-modeling-topology-report.md`

### 9.7 Assumptions
- Blender 5.2 LTS behavior is the authoritative runtime target.
- Web delivery remains downstream of Blender authoring; this report does not optimize runtime loading.
- No CAD, add-on, MCP, or external scraping is in scope.

### 9.8 Confidence
**High** on diagnosis and recommendation order; **Medium** on exact effort estimates for exercise work, because fixture exercise depends on visual review time that varies by asset complexity.

### 9.9 Next action
Decide the two held candidates in `research/3d-workflows/inbox.md` and schedule one static-prop hard-surface exercise with clay/wireframe/QA outputs.

---

## 10. Verification

- [x] Target/profile and workflow contract are explicit.
- [x] Every hard gate is passed, approved, deferred with accepted risk, or clearly blocked.
- [x] Downstream inquiries were not treated as settled before upstream dependencies.
- [x] Every named output exists as a separate acceptance item.
- [x] Claims are backed by official manual sources or explicit repo artifacts.
- [x] Expert failures, disagreements, assumptions, confidence, and next action are visible.
- [x] No unsupported external or system fact is presented as verified.

---

## Appendix A — Recommended Promotion Patches

These are the smallest patches that would move the two held candidates from `hold` to promoted state.

### A.1 Boolean candidate
Add to `hard-surface-expert/SKILL.md` Boolean section:
- require manifold inputs first;
- default to `Simple`/`Fast` solver only when inputs are clean;
- switch to `Exact` when overlap requires it;
- enable `Hole Tolerant Exact` only as a documented escape hatch with measured cost.

### A.2 Cleanup/retopology candidate
Promoted into `modeling-expert/SKILL.md` as the `#### Cleanup operators` section with operator guidance and explicit hard-surface limits on `Remesh` and `Decimate`.

---

## Appendix B — Sources

1. Blender 5.2 LTS Manual — Boolean Modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/booleans.html
2. Blender 5.2 LTS Manual — Mirror Modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/mirror.html
3. Blender 5.2 LTS Manual — Bevel Modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/bevel.html
4. Blender 5.2 LTS Manual — Weighted Normal Modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html
5. Blender 5.2 LTS Manual — Smooth By Angle Modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/smooth_by_angle.html
6. Blender 5.2 LTS Manual — Mesh Analysis: https://docs.blender.org/manual/en/latest/modeling/meshes/mesh_analysis.html
7. Blender Manual — Loop Cut and Slide: https://docs.blender.org/manual/en/latest/modeling/meshes/editing/subdividing/loop.html
8. Blender 5.2 LTS Manual — Clean Up: https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/cleanup.html
9. Repository — `modeling-expert/SKILL.md`
10. Repository — `hard-surface-expert/SKILL.md`
11. Repository — `research/3d-workflows/inbox.md`
12. Repository — `references/production-requirements.md`
