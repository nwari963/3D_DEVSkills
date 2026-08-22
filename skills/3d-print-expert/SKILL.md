---
name: 3d-print-expert
description: Prepare Blender assets for validated 3D printing.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, STL]
required_outputs: [source-blend, mesh-analysis-evidence, stl-export, reimport-preview, qa-report]
known_limitations: [no support generation, no physical strength guarantee, slicer validation remains external]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, 3d-print, stl, manifold, thickness, overhang]
---

# 3D Print Expert

Use for physical-output assets. Own printer-specific geometry constraints, Mesh Analysis,
STL handoff, and print QA. Do not use for a visual render, generic GLB delivery, or when
no printer/material/process is known.

## Intake

Require printer/process, material, nozzle/process limits, scale/units, minimum wall
thickness, overhang/support policy, intended orientation, tolerance/fit needs, and STL
destination. Do not invent thresholds—record the printer/material specification.

## Procedure

1. Work from the active source variant in real-world units; apply transforms deliberately.
2. Check manifoldness, normals, unintended internal/duplicate geometry, moving-fit
   clearance, and any wall/opening requirements.
3. In Edit Mode with Solid shading, use Mesh Analysis only for applicable print limits:
   Overhang, Thickness, Intersections, Distortion, and Sharp Edges.
4. Set thresholds from the actual process, fix flagged regions, and re-run the analysis.
5. Export STL, re-import into a clean scene, inspect scale/orientation, and retain the
   analysis evidence. Confirm slicer behavior when a slicer is available.

## QA

```text
- printer/material/process constraints and thresholds are recorded
- Mesh Analysis modes and remaining flags are documented
- mesh is intentionally manifold and free of accidental internal geometry
- scale, orientation, wall thickness, overhang, and clearance meet the stated contract
- STL exists, re-imports, and was visibly inspected
- source, analysis evidence, and STL identify one active variant
```

## Research and promotion

Use the shared router; human review promotes or rejects future rules.

## Completion report

```text
Print target: [printer/material]
Variant/scale/orientation: [values]
Analysis: [modes, thresholds, outcome]
STL: [path + clean import result]
Slicer: [result or unavailable]
Known limitations: [exact]
```

## Known limitations

Mesh Analysis is print-oriented but cannot prove final slicer behavior, material
strength, tolerances, or successful physical output. This skill does not generate supports.

## Evidence

See `references/research-notes.md`.
