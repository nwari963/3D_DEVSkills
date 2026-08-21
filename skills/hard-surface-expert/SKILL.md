---
name: hard-surface-expert
description: Build clean Blender hard-surface assets efficiently.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, Blender CLI/bpy]
required_outputs: [source-blend, clay-preview, wireframe-preview, hard-surface-qa]
known_limitations: [no CAD bridge, no automatic topology repair, no custom add-on]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, hard-surface, booleans, bevels, normals, modifiers, topology]
---

# Hard-Surface Expert

Use this specialist for manufactured or mechanical Blender assets whose quality depends
on controlled planes, edge radii, Boolean cuts, highlights, repeated parts, and stable
revision paths. It owns hard-surface construction and QA; `modeling-expert` still owns
general modeling decisions, and `3d-asset-creation` owns the complete asset delivery.

## When to Use

Use for:

- product, vehicle, tool, weapon, machinery, architecture, and mechanical-prop geometry;
- non-destructive Mirror, Boolean, Bevel, Smooth By Angle, and normal workflows;
- cutter management, panel gaps, vents, fasteners, repeated hardware, and pivots;
- diagnosing pinched highlights, Boolean artifacts, uneven bevels, or destructive edits.

Do not use for organic sculpting, character deformation, a simple one-off primitive, or
full material/render/export packaging without a hard-surface modeling problem.

## Production contract

```text
reference + dimensions → blockout → structural shell → cutters/repetition
→ controlled edges + normals → target-view highlight QA → handoff
```

Status: **researched-not-exercised**. Exercise this workflow against one static prop
and one web/hero asset before calling it department-ready.

Required outputs:

```text
source .blend
clay preview from target camera
wireframe preview from target camera
hard-surface QA checklist/report
```

## Minimal intake

Ask only what changes the construction method:

1. What is the target: game/web, hero render, mechanism, film/VFX, or print?
2. What dimensions, scale reference, and camera distance are authoritative?
3. Which parts are symmetric, repeated, moving, inset, or cut through the shell?
4. Does the model need a high/low bake pair, direct production mesh, or close-up subdivision?
5. What triangle, material, texture, or revision-time budget applies?

Defaults: static rigid prop, real-world units, target-camera detail, separate moving
parts, and a non-destructive source until the approval or export boundary.

## Construction choices

| Need | Smallest reliable method |
|---|---|
| Symmetric shell | Mirror modifier with deliberate origin or Mirror Object |
| Repeated bolt, leg, vent, or wheel | Linked duplicate; use Array/instances only when layout is genuinely repeated |
| Rectangular/cylindrical base form | Simple primitive plus direct edits and modifiers |
| Hole, slot, cutout, or intersecting manufactured form | Boolean modifier with named cutter object/collection |
| Edge radius/readability | Bevel modifier limited by angle, weight, or vertex group |
| Faceted or broken hard-surface highlights | Smooth By Angle first; Weighted Normal only when a visible shading problem remains |
| High-frequency engraved/micro detail | Bake/normal/roughness detail unless it changes silhouette or close-up parallax |

Do not create Geometry Nodes for a few fasteners, a custom add-on for Boolean cleanup,
or a subdivision cage for a form that reads cleanly without one.

## 1. Lock structure before detail

- Set units, dimensions, origin, axes, and target camera.
- Block out primary volume and negative spaces using primitives.
- Separate shell, functional moving parts, cutters, and repeated components into named
  collections.
- Keep cutter objects simple and hidden only deliberately; never lose the ability to
  revise a cut.
- Apply object scale before setting dimension-sensitive bevel widths or finalizing
  transform-dependent delivery.

Completion check: a clay preview proves silhouette, proportion, functional separation,
and target-camera readability before seams, screws, panel lines, or surface noise.

## 2. Use Boolean construction deliberately

Keep active Boolean modifiers while cut placement or proportion is still moving. Use
named cutters and preserve them until the model reaches its approved construction
boundary.

- Boolean inputs should be manifold whenever possible. Blender only guarantees proper
  results for manifold meshes; non-manifold inputs can glitch, and the Manifold solver
  cannot operate on them.
- Use the simpler solver only when its output passes inspection. Switch to Exact when
  overlapping geometry requires it; Exact is more robust but slower.
- Enable non-manifold tolerance only when Exact visibly fails on non-manifold input;
  it costs more time and is not a cleanup substitute.
- Inspect cuts in solid and wireframe/X-Ray views. Fix the cutter or base topology
  instead of stacking workaround modifiers.
- Apply a Boolean only after its placement is locked and a later operation, bake, or
  delivery tool requires real geometry.

Completion check: every cut has a named source cutter or an approved applied-boundary
reason, and target-view highlights do not expose unintended artifacts.

## 3. Build controlled edge language

Hard-surface realism comes from intentional edge radii and clean highlight flow, not
from arbitrary support loops.

1. Use a non-destructive Bevel modifier while proportions are changing.
2. Tie width to real scale and the target camera; use the fewest segments that make the
   radius read smoothly at that view.
3. Limit bevels by angle for broad consistent treatment, or by explicit weights/groups
   when art direction demands local control.
4. Prevent overlap where needed, then inspect tight corners and Boolean junctions.
5. Use Bevel face strength plus Weighted Normal only if it fixes a real visible highlight
   issue; otherwise leave the normal setup simple.
6. Smooth By Angle is the baseline for intentional hard edges; tune its angle from the
   asset’s edge language rather than accepting an arbitrary default.

Default modifier order for a symmetric Booleaned shell is:

```text
Mirror → Boolean(s) → Bevel → Smooth By Angle / normals
```

Treat that as a starting point, not a religion. If an asset needs another order, verify
it in the target camera and record why in the QA report.

Completion check: flat planes remain visually flat; edge highlights are continuous;
no bevel is present only to conceal an unresolved Boolean or normal defect.

## 4. Spend geometry where it pays

Prioritize in this order:

```text
silhouette → primary plane breaks → functional joints/panel gaps
→ target-visible edge radii → close-up construction detail → micro detail
```

- Model details that alter outline, occlusion, contact shadow, mechanism movement, or
  target-view parallax.
- Use texture/bake detail for shallow engraving, stamped labels, fine grain, and distant
  micro detail.
- Keep high-poly sources separate from game/web production meshes when baking matters.
- Use linked duplicates for identical hardware. Make one copy single-user only when a
  deliberate variation is approved.
- Keep pivots, hinge axes, and sliding parts separate and named from the first blockout.

Completion check: every non-trivial mesh addition has a silhouette, function, bake, or
camera-distance reason.

## 5. Highlight-based QA

Inspect the actual model, not just the topology view. Use a neutral clay material and
an oblique area light or HDRI that reveals surface flow. Check from the target camera
and at a close inspection angle.

```text
- silhouette and negative spaces read at target distance
- major dimensions, origin, axes, and moving-part pivots are intentional
- Boolean inputs/output are free of visible artifacts
- bevel width and segment count are consistent with the asset’s scale and language
- planar faces shade flat; intentional hard edges remain sharp
- no accidental duplicate faces, z-fighting, non-manifold holes, or hidden cutters in delivery
- repeated parts share data where intended; intentional variants are single-user
- modifier stack/application boundary is recorded
- wireframe and clay previews were opened and visibly inspected
- triangle count is reported against the target budget
```

For print targets, also follow the Mesh Analysis rule in `modeling-expert`.
For a requested export, hand the validated model to `3d-asset-creation` for delivery
and round-trip QA rather than re-creating that workflow here.

## Blender execution standard

Prefer deterministic `bpy` construction for repeated primitives, modifier assignment,
collections, names, dimensions, and preview rendering. Use Blender’s GUI for visual
judgment, target-view inspection, and manual finishing.

A repeatable script must manage only a named collection, save the `.blend`, render clay
and wireframe evidence, and assert the named managed objects exist. Do not script a
custom cleanup algorithm before a standard modifier stack has actually failed.

## Research and promotion

Research one bounded hard-surface topic at a time: Boolean reliability, edge/shading
language, repetition, high/low bake boundaries, mechanical separation, or QA. Use
official Blender documentation first. Record at most three `hold` candidates in
`research/3d-workflows/inbox.md`; each needs problem, target/stage, smallest method,
tradeoff, validation, source, and exact proposed patch. Never auto-edit this skill.

Interactive review must re-open the cited source and decide **promote**, **hold**, or
**reject** one candidate at a time. A promotion increments the patch version and adds
a one-line inbox review record.

## Completion report

```text
Asset: [name]
Target/camera: [profile + view distance]
Construction: [direct / Mirror / Boolean / linked / Array / instances]
Modifiers: [ordered stack and applied boundary]
Geometry: [objects, repeated data, triangle count]
Highlight QA: [passed checks and real failures]
Opened: [clay/wireframe → viewer]
Artifacts: [source, previews, QA report]
Known simplifications: [real omissions and ceiling]
```

## Known limitations

- The workflow does not repair arbitrary scan topology or replace CAD for tolerance-critical engineering.
- Boolean complexity and dense bevels can slow evaluation; keep cutters and segments minimal.
- Weighted normals are a shading tool, not a fix for bad base geometry.
- No automatic topology cleanup, CAD bridge, Blender add-on, or custom plugin is included.

## Evidence

Official-source notes: `references/research-notes.md`.
