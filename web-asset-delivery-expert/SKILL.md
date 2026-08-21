---
name: web-asset-delivery-expert
description: Ship validated GLB assets for browsers and AR.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, glTF 2.0, WebGL2]
required_outputs: [source-blend, canonical-glb, web-glb, validator-json, browser-smoke, qa-report]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, gltf, glb, validation, meshopt, ktx2, web]
---

# Web Asset Delivery Expert

Use after an asset is approved in Blender and must survive browser or AR delivery.
Own the handoff, not the model’s art direction: `source.blend → canonical GLB →
optimized web GLB → validator → browser smoke test → QA report`.

## When to Use

Use for GLB/glTF web, AR, product, portfolio, or desktop-hero delivery. Do not use
for source modeling, lookdev, or a beauty-only render; hand those back to
`3d-asset-creation`, `modeling-expert`, or `product-lookdev-expert`.

## Contract

Choose one target before export:

| Profile | Budget |
|---|---|
| Mobile/background | 1 MB, 25k triangles |
| Product/portfolio | 3 MB, 75k triangles |
| Desktop hero | 6 MB, 150k triangles |

Record units, +Y-up export, origin, active variant, material/draw-call/texture limits,
required extensions, and the target loader. Keep the source `.blend` and canonical
uncompressed GLB; never optimize the only copy.

## Delivery procedure

1. Export a canonical GLB from the approved source. Blender triangulates quads/n-gons
   on export, so report exported—not viewport—triangle count.
2. Run the official Khronos Validator and retain its JSON report. Errors fail delivery;
   warnings require target-runtime triage.
3. Re-import the canonical GLB into a clean Blender scene. Inspect transforms, axes,
   materials, UVs, cameras, and requested animations.
4. Optimize a derived web GLB only when the target needs it. Default to Meshopt for
   geometry; use Draco only for an explicitly selected Draco profile, never both by
   default. Use KTX2/Basis only when the target loader supports it.
5. Load the web GLB in the actual browser/runtime and record network, load, and console
   results. Visually inspect the newest loaded asset.

## Material and instance gates

- Treat Blender’s recognized Principled/image wiring as the glTF export contract.
- For GPU instancing, instances must be mesh objects, have no children, share a parent
  and mesh data, and cannot need per-instance material variation. Otherwise export a
  compatible ordinary layout.
- Reject hidden high-poly meshes, unused animations, unique materials per mesh,
  alpha-blended materials, and 4K textures unless the target contract explicitly allows
  them.

## QA checklist

```text
- canonical and optimized paths name one active variant
- validator JSON exists and has zero errors
- exported triangle/file/material/draw-call/texture budgets are reported
- single-file profile has no unresolved external resources
- clean Blender import and browser smoke test both pass
- browser console has no load/runtime errors
- preview or browser view was visibly inspected
```

## Research and promotion

Use `research/3d-workflows/agent-prompt.md`. New advice enters the shared inbox as
`hold`; only a human-reviewed, cited promotion edits this skill.

## Completion report

```text
Variant: [id]
Profile: [budget]
Files: [source, canonical GLB, web GLB]
Validation: [validator report + result]
Browser: [runtime, smoke result, visual inspection]
Budgets: [actual values]
Known deviations: [none or exact reason]
```

## Known limitations

The validator proves glTF conformance, not art direction or every runtime’s rendering.
Compression and texture formats require compatible loaders. This skill does not build a
viewer or alter source geometry.

## Evidence

See `references/research-notes.md`.
