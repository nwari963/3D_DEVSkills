# 3D DEVSkills

**Reusable, reviewable 3D workflows for building and shipping Blender assets.**

3D DEVSkills is a public 3D Department Deployment repository. It collects practical workflows, standards, and validation habits that help artists and agents move from a brief to a trustworthy 3D handoff.

## Start here

1. Read [`PROJECT.md`](PROJECT.md) for the department mission and operating model.
2. Read [`SKILL.md`](SKILL.md) for the complete Blender asset workflow.
3. Read [`MILESTONES.md`](MILESTONES.md) for current maturity and roadmap decisions.
4. Use [`CONTRIBUTING.md`](CONTRIBUTING.md) before adding a workflow or changing a gate.

## Core workflow

```text
brief
→ visual authority
→ blockout
→ production geometry
→ surface
→ lookdev
|→ export round-trip QA|
|→ pinned web export|
|→ browser smoke|
|→ interactive refinement|
```

Each workflow should make its decisions, artifacts, and quality checks visible. The goal is not to automate away taste; it is to remove avoidable production ambiguity.

## Repository contents

```text
3D_DEVSkills/
├── PROJECT.md       # Mission, scope, department model
├── README.md        # Public entry point
├── SKILL.md         # Canonical 3D asset-creation workflow
├── modeling-expert/ # Focused modeling and topology specialist
├── hard-surface-expert/ # Boolean, bevel, and hard-surface specialist
├── web-asset-delivery-expert/ # Validated Blender-to-browser delivery
├── web-3d-runtime-expert/ # Accessible, performant 3D viewers
├── modular-environment-expert/ # Grid kits, reuse, and instancing
├── product-lookdev-expert/ # Product and hero-render presentation
├── character-deformation-expert/ # Retopology, weights, and pose QA
├── 3d-print-expert/ # Physical-output and STL QA
├── motion-simulation-expert/ # Bakes, caches, and replay proof
├── skills/asset-manager/ # Authoritative asset coordinator and registry
├── skills/web-asset-delivery/ # Web delivery skill (catalog)
├── skills/web-product-viewer/ # Product viewer skill (catalog)
├── MILESTONES.md    # Roadmap and interview decisions
├── CONTRIBUTING.md  # Contribution and quality rules
├── LICENSE          # MIT license
├── profiles/        # Web asset budgets and thresholds
├── scripts/         # Sync, validation, budget, smoke
├── examples/        # Runnable web viewer proofs
├── fixtures/        # Generated CI surface from pinned Assets
└── templates/       # Briefs, QA reports, Lighthouse config
```

## Current workflow

`SKILL.md` covers:

- Asset intake and profile routing
- External or Hermes-generated 2D references
- Topology, UV, PBR, baking, and export questions
- Render purpose, engine, pass, aspect-ratio, and resolution selection
- Blockout and production gates
- Automatic opening and inspection of primary artifacts
- Interactive Blender render refinement
- GLB/FBX/OBJ/USD/STL delivery and round-trip QA

`modeling-expert/SKILL.md` specializes the modeling phase:

- camera-driven blockout and detail budgeting;
- symmetry, repetition, modifiers, and procedural reuse;
- target-specific topology and retopology decisions;
- deterministic Blender execution and modeling QA;
- an evidence-backed research loop that keeps new advice in review before promotion.

`hard-surface-expert/SKILL.md` owns manufactured-form construction:

- revision-safe Mirror, Boolean, Bevel, and normal workflows;
- repeated mechanical components, cutters, pivots, and high/low boundaries;
- target-view highlight QA for planes, edge radii, and Boolean cuts.

`skills/asset-manager/SKILL.md` owns the repo asset registry:

- one `Assets/assets/<slug>/asset-brief.md` per authoritative asset;
- production lock: `assets.lock.json` with slug, version, commit, and outputs;
- stage handoffs and evidence-backed readiness decisions.

## Specialist catalog

All catalog specialists begin **researched-not-exercised**. They become
department-ready only after the stated representative fixture and QA evidence exist.

| Specialist | Owns |
|---|---|
| `web-asset-delivery-expert` | Canonical/optimized GLB, validation, budgets, browser smoke tests |
| `web-3d-runtime-expert` | Viewer runtime choice, accessibility, fallbacks, and performance |
| `modular-environment-expert` | Grid kits, collection reuse, instancing, and delivery boundaries |
| `product-lookdev-expert` | Product/hero camera, lighting, preview/final rendering, and review |
| `character-deformation-expert` | Retopology, armature boundary, test poses, and deformation QA |
| `3d-print-expert` | Print constraints, Mesh Analysis, STL export, and re-import QA |
| `motion-simulation-expert` | Mechanisms, caches/bakes, frame evidence, and replay QA |

## Render defaults

- **Workbench** for clay and topology review
- **Eevee** for interactive and fast material previews
- **Cycles** for high-fidelity final work
- **PNG/JPEG** for lightweight previews
- **OpenEXR** for multi-layer passes and compositing

The workflow asks what the render is for before selecting a render package. It offers 1:1, 4:5, 16:9, 9:16, 2.39:1, and custom aspect ratios, plus draft, preview, standard, 4K, and custom resolution tiers.

## Test baseline

The workflow has been exercised on a floating koi asset:

- 256 triangles under a 2,000-triangle budget
- Eevee clay, wireframe, and beauty renders
- 25,792-byte GLB export
- Clean-scene GLB round-trip import
- Validated BLEND, GLB, source script, previews, and JSON report

Skill version: **1.3.5**

## Current direction

The department is now defined around **repeatable asset production from brief to validated export**. The first operators are the project maintainer and Hermes. Every deployment should leave a source BLEND, requested export, review previews, and QA report.

The next workflow family is **static props and web/hero assets**. A workflow becomes department-ready after human gate approvals, technical QA, and reuse across at least two asset types.

Initial integrations stay deliberately small: Blender CLI/bpy, Hermes preview, and GLB/BLEND QA. Public releases require owner approval and semantic versioning.

Success baseline: first reviewable render under 30 minutes, zero known export failures, and reuse across two asset types.

## Status

The foundation is public and the department contract is locked. Asset Manager is
the registry authority; the next milestone is proving Blender-authored assets
through the existing delivery gates without widening the integration surface.

Web asset delivery, product viewers, and asset coordination are in
[`skills/web-asset-delivery/SKILL.md`](skills/web-asset-delivery/SKILL.md),
[`skills/web-product-viewer/SKILL.md`](skills/web-product-viewer/SKILL.md), and
[`skills/asset-manager/SKILL.md`](skills/asset-manager/SKILL.md).

See [`MILESTONES.md`](MILESTONES.md) for the locked decisions and roadmap.
