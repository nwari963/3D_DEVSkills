# 3D DEVSkills

**Reusable, reviewable 3D workflows for building and shipping Blender assets.**

3D DEVSkills is the 3D Department Deployment repository for [OTH=RCOD=](https://github.com/nwari963). It collects practical workflows, standards, and validation habits that help artists and agents move from a brief to a trustworthy 3D handoff.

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
→ export round-trip QA
→ interactive refinement
```

Each workflow should make its decisions, artifacts, and quality checks visible. The goal is not to automate away taste; it is to remove avoidable production ambiguity.

## Repository contents

```text
3D_DEVSkills/
├── PROJECT.md       # Mission, scope, department model
├── README.md        # Public entry point
├── SKILL.md         # Canonical 3D asset-creation workflow
├── MILESTONES.md    # Roadmap and interview decisions
├── CONTRIBUTING.md  # Contribution and quality rules
└── LICENSE          # MIT license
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

## Current direction

The department is now defined around **repeatable asset production from brief to validated export**. The first operators are the OTH=RCOD= owner and Hermes. Every deployment should leave a source BLEND, requested export, review previews, and QA report.

The next workflow family is **static props and web/hero assets**. A workflow becomes department-ready after human gate approvals, technical QA, and reuse across at least two asset types.

Initial integrations stay deliberately small: Blender CLI/bpy, Hermes preview, and GLB/BLEND QA. Public releases require owner approval and semantic versioning.

Success baseline: first reviewable render under 30 minutes, zero known export failures, and reuse across two asset types.

## Status

The foundation is public and the department contract is being formalized. The next milestone is expanding the workflow catalog without widening the integration surface prematurely.

See [`MILESTONES.md`](MILESTONES.md) for the locked decisions and roadmap.
