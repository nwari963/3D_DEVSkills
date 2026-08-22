# Render-pass template

## Purpose

Define reusable render configurations so previews are repeatable across assets.

## Required passes

| Pass | Purpose | Typical settings |
|---|---|---|
| Clay | Form review | Neutral material, studio lighting |
| Beauty | Material review | Final materials, key/fill/rim |
| Wireframe | Topology review | Viewport shading to still image |

## Defaults

- Engine: Eevee for preview
- Resolution: product profile size unless specified
- Format: PNG with sRGB intent
- Camera: locked front angle unless artistic variation is required
- Background: opaque unless export needs transparency

## Conventions

- One scene per asset family unless there is a documented reason not to
- Preview camera is a separate object from the export camera
- Preview and export lighting use the same energy ratios, different rigs when needed
- Pass output paths are stable and documented in the brief
- Render passes are evidence, not the final deliverable
- Final quality decisions are reviewed visually, not claimed by existence alone

## Override policy

Overrides require a recorded reason in the brief:

- Longer render time for better signal
- Different lighting for artistic intent
- Different resolution for delivery constraints
- Additional passes for technical diagnostics
- Transparent background for compositing or web use
