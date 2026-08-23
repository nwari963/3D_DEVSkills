---
name: product-lookdev-expert
description: Create reviewable product and hero lookdev.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, EEVEE, Cycles]
required_outputs: [source-blend, clay-preview, wireframe-preview, beauty-preview, render-report]
known_limitations: [no full environment, no animation package, no compositor graph by default]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, lookdev, product-render, eevee, cycles, lighting]
---

# Product Lookdev Expert

Use for product stills, portfolio heroes, and close-up presentation where material read,
lighting, camera, and controlled iteration matter. Own reviewable lookdev; do not own
source modeling or web runtime.

## Intake

Ask for purpose, target camera, surface/reference authority, background, preview/final
resolution, engine/render-time limit, color-management intent, and required passes.
Default to a neutral studio setup and preview resolution before final render.

## Engine and pass choice

| Need | Default |
|---|---|
| Form/topology check | Workbench clay/wireframe |
| Fast material/camera iteration | EEVEE |
| Physical final lighting/refraction | Cycles |
| Composite-specific need | Only the named pass(es) |

EEVEE shares shader nodes with Cycles and is the fast preview path; Cycles is the
physically based final path. Do not enable every pass: passes increase render cost and
only exist when downstream work needs them.

## Procedure

1. Start from the approved active asset variant and record camera, engine, resolution,
   lighting intent, and render budget.
2. Produce clay and wireframe evidence before material polish.
3. Tune one coherent change set at a time: camera, lighting, material, or presentation.
   Do not silently alter all four.
4. Render a neutral material preview and requested beauty. Keep preview/final resolution
   separate.
5. Request only Combined by default; add depth, shadow, normal, IDs, or EXR when a named
   composite/diagnostic consumer needs it.
6. Hand web-bound models to `web-asset-delivery`, not directly to a viewer.

## QA

```text
- clay, wireframe, neutral preview, and beauty use one active variant
- camera and lighting make form/material claims inspectable
- preview/final engine, resolution, samples, passes, and output format are reported
- requested passes are non-empty and visually relevant
- newest beauty render was visibly inspected
```

## Research and promotion

Use the shared router and inbox. Human promotion is required before a new rule enters.

## Completion report

```text
Variant: [id]
Purpose/camera: [value]
Engine: [preview/final]
Outputs: [clay, wireframe, beauty, passes]
Inspection: [viewer + result]
Known limitations: [exact]
```

## Known limitations

This skill does not create environments, animation packages, or compositing graphs by
default. A beauty image does not validate export or web rendering.

## Evidence

See `references/research-notes.md`.
