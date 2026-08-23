---
name: modular-environment-expert
description: Build reusable Blender modular environment kits.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, glTF 2.0]
required_outputs: [source-blend, kit-spec, layout-preview, export, qa-report]
known_limitations: [no universal asset library, no forced Geometry Nodes, bounded realization only]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, modular, environment, instancing, grid, trim-sheet]
---

# Modular Environment Expert

Use for reusable environment kits: walls, floors, trim, architecture, repeated props,
and procedural layouts. Own grid, kit boundaries, shared data, and export-safe
realization. Do not use for a single hero prop; use `modeling-expert` instead.

## Contract

Lock grid unit, snap increment, dimensions, origin/pivot, forward/up axes, kit boundary,
material/trim policy, target runtime, and triangle/draw-call budget before geometry.
Keep a kit collection separate from layout collections.

## Method selector

| Need | Method |
|---|---|
| One repeated module | Linked duplicate |
| Many parameterized placements | Geometry Nodes instances |
| Cross-file reuse | Collection asset/link only when reuse is real |
| Individual downstream edits/export boundary | Realize only the necessary instances |

## Procedure

1. Build one grid-aligned module from the approved dimensions; name it and place its
   pivot at the required snap/placement point.
2. Snap-test every intended edge, corner, rotation, and vertical stack before adding
   detail. Fix the source module, not each layout instance.
3. Share mesh/material data for identical pieces. Keep intentional variants explicit.
4. Use Geometry Nodes only for repeated/parameterized placement. Instances are fast
   because they share geometry; realization permits individual edits but can become
   much slower for complex layouts.
5. At a realization/export boundary, report evaluated count, delivered triangles,
   materials, UVs, dimensions, and active collection.
6. Hand requested GLB output to `web-asset-delivery` for final delivery QA.

## QA

```text
- grid, snap, origin, axes, and naming are recorded
- all kit joins pass positional/rotational seam tests
- repeated parts share data or instances intentionally
- realization boundary and evaluated/delivered counts are reported
- material, UV, triangle, and draw-call budgets are met
- layout preview and clean import are visibly inspected
```

## Research and promotion

Use the shared research router. Record new advice as `hold`; never auto-edit this skill.

## Completion report

```text
Kit: [name + grid]
Modules: [shared/variant count]
Layout: [evaluated instances + delivered geometry]
QA: [snap, seams, budgets, import]
Artifacts: [source, preview, export, report]
Known limitations: [exact]
```

## Known limitations

This skill does not create a universal asset library or force Geometry Nodes. Realization
may increase evaluation cost and must be bounded by a delivery need.

## Evidence

See `references/research-notes.md`.
