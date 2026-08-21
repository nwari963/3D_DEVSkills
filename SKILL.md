---
name: 3d-asset-creation
description: Create and refine a validated Blender asset.
version: 2.0.0
status: tested
last_exercised: 2026-08-21
supported_runtimes: [Blender 5.2 LTS, Blender CLI/bpy]
required_outputs: [source-blend, review-previews, requested-export, qa-report]
known_limitations: [no automatic rigging, no custom add-on, no Blender MCP, no asset scraping]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, 3d, asset-creation, bpy, modeling, pbr, rendering]
    category: creative
    related_skills: [modeling-expert, hard-surface-expert, product-lookdev-expert, web-asset-delivery]
---

# 3D Asset Creation

Use this skill for an end-to-end Blender asset: brief through approved source,
requested export, visible review evidence, and QA. It owns lifecycle and gates.
Load a specialist only when that production bottleneck is present.

Do not use for a single Blender shortcut, isolated `bpy` syntax, or conceptual
design with no asset deliverable.

## Production contract

```text
brief → visual authority → blockout → production geometry
→ surface → lookdev → delivery QA → optional refinement
```

- Model only the approved brief.
- Do not UV, bake, texture, rig, optimize, or add tertiary detail before the
  controlling form gate is approved.
- Preserve one active variant across source, export, previews, and QA report.
- Use the smallest native Blender method that satisfies the target.
- Never treat file existence as visual or technical proof.

For deterministic or headless authoring, run the script with Blender's embedded
Python rather than system Python:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --python path/to/author.py
```

Blender operators are version-specific. On Blender 5.2, Eevee is exposed as
`BLENDER_EEVEE` (not `BLENDER_EEVEE_NEXT`), an empty factory scene has no world
until one is created, and `primitive_ico_sphere_add` uses `subdivisions`.
Treat operator errors as workflow failures: fix them and rerun Blender instead
of replacing the authoring proof with manually assembled GLB bytes.

## 1. Compact intake

Ask one batch of at most five questions:

1. What asset are we making, and what must it communicate at a glance?
2. What target/profile: game, web/AR, product/film render, animation, or print?
3. Which references and dimensions are authoritative?
4. Is it static, articulated, or deforming?
5. What exact files, budgets, and review outputs must be delivered?

Default only when the choice is reversible: static rigid prop, real-world
units, one editable `.blend`, one 0–1 UV set, and no optional systems.
Target/profile, scale, authoritative references, and required delivery are hard
gates when they affect construction or export.

## 2. Visual authority and brief

Classify each input as:

- **authoritative geometry:** approved orthographic, blueprint, dimensions;
- **inspirational:** concept, mood, lighting, or material reference;
- **generated design intent:** useful for direction, not measurement;
- **written assumption:** explicit and reversible.

Do not average conflicting references. Ask the owner to select the authority.
For proportion-critical work, require an approved turnaround rather than a
beauty image alone.

Write `asset-brief.md` with:

```text
purpose/profile
visual authority
units, dimensions, axes, origin, pivots
geometry/topology and camera distance
UV/material/bake requirements
render purpose and output
optional motion/optimization
required artifacts, budgets, approvers, and QA
open decisions and defaults
```

Do not begin production geometry before brief approval unless the user asks for
an exploratory prototype.

## 3. Route only real bottlenecks

| Need | Specialist |
|---|---|
| Form, topology, retopology, modifiers, repeated geometry | `modeling-expert` |
| Booleans, bevels, normals, mechanical highlight flow | `hard-surface-expert` |
| Product/hero camera, lighting, materials, final still | `product-lookdev-expert` |
| Grid kits, snapping, shared modules, instancing | `modular-environment-expert` |
| Deformation topology, armature boundary, weights, poses | `character-deformation-expert` |
| Mechanisms, simulation cache, bake/replay | `motion-simulation-expert` |
| Manifoldness, print limits, STL | `3d-print-expert` |
| Canonical GLB to optimized browser asset | `web-asset-delivery` |
| Browser viewer, fallback, accessibility, performance | `web-product-viewer` |

The root workflow remains responsible for sequence, approvals, active-variant
lineage, and final delivery. Specialists stop at their named handoff.

## 4. Production gates

### Gate A — Blockout

Build primitives proving silhouette, proportions, scale, component separation,
and camera-facing read. Deliver a clay preview, dimensions, object list, and
open decisions. Approval is required before detail.

### Gate B — Production geometry

Build primary forms, then secondary forms, then only target-visible tertiary
detail. Keep moving parts separate. Use practical mixed topology for rigid
assets and deformation-tested flow for characters.

Evidence: target-camera clay and wireframe previews, transforms/origin/axes,
object count, and triangle count.

### Gate C — Surface

Create only the required UVs, material slots, textures, decals, and bakes.
Default to one 0–1 layout. Use UDIMs only when distinct surface-importance
needs justify multiple resolutions and the downstream target supports them.

Before a Cycles bake, verify the required UV map and explicit active destination
image or Color Attribute. Afterward, inspect the written map on the production
asset and record the target and bake settings.

Evidence: UV/stretch inspection, named materials/maps, and visible neutral
material preview.

### Gate D — Lookdev

Use Workbench for form/topology evidence, Eevee for fast material iteration,
and Cycles only when final physical fidelity requires it. Keep preview and final
resolution separate. Request only passes with a named downstream consumer.

Evidence: clay, wireframe, neutral material preview, requested beauty, and
recorded engine/resolution/pass settings.

### Gate E — Optional motion or optimization

Run rigging, simulation, LOD, collision, or runtime optimization only when the
brief requires it. Test named poses or baked replay. For web delivery, hand the
approved canonical GLB to `web-asset-delivery`; Blender source remains canonical.

### Gate F — Delivery QA

Before completion verify:

```text
- approved source .blend saved
- requested export exists
- source, export, previews, and QA identify one active variant
- dimensions, units, axes, origin, pivots, and transforms are preserved
- required UVs, materials, textures, clips, and budgets are present
- GLB/glTF has a retained validator result with zero errors
- export re-imports into a clean scene when supported
- newest previews and re-import were visibly inspected
```

A validator proves format conformance, not visual parity. A clean import proves
loadability, not art direction. Use both when required.

## 5. Artifact review

Open every primary review artifact when created:

| Artifact | Review path |
|---|---|
| Brief/report | Hermes preview or `read_file` |
| PNG/JPG/WebP | Hermes preview and pixel inspection |
| `.blend` | Blender GUI, camera view, chosen engine, Rendered shading |
| GLB/FBX/OBJ/USD/STL | Clean Blender import plus requested target runtime |

Open the newest active variant. If the viewer or capture transport fails, state
the fallback and withhold visual-success claims.

## 6. Interactive refinement

```text
preserve approved source
→ inspect current render
→ apply one cohesive requested delta
→ show result
→ keep / revise / revert
→ save numbered variant after keep
→ regenerate affected export and QA
```

Prefer existing `bpy` parameters for repeatable changes. Use direct Blender UI
edits for small reversible presentation changes. Never overwrite the approved
source implicitly.

## 7. Blender execution

Prefer deterministic `bpy` when automation is useful:

- manage only a named collection or scene scope;
- expose dimensions, material values, detail level, and output paths;
- use stable names;
- save checkpoints before destructive boundaries;
- render evidence after each major gate;
- assert required objects and outputs;
- rerun once from a clean state to prove reproducibility.

Use Blender UI for silhouette judgment, topology inspection, sculpting, and
manual finishing—not repetitive construction.

## Completion report

```text
Asset / active variant:
Profile and purpose:
Visual authority and approvals:
Dimensions / axes / origin:
Geometry / topology / triangles:
Surface / maps / materials:
Rendering / outputs:
Artifacts opened:
Delivery paths:
Validation and clean-import result:
Known simplifications and upgrade trigger:
```

## Verification

- Brief and profile are approved.
- Every passed gate has exact artifact and inspection evidence.
- Required outputs exist and share one active lineage.
- Machine validation and visual review are separate and both present when needed.
- Optional systems were skipped unless required.

## v2 boundary

No Blender MCP, custom add-on, asset-marketplace scraping, large JSON schema,
automatic rigging library, custom renderer, or automatic LOD system. Add one
only after a real project proves native Blender plus the existing scripts cannot
meet the contract.
