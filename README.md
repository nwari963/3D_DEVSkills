# 3D DEVSkills

Reusable Blender asset-creation workflow for Hermes and other SKILL.md-compatible agents.

## Canonical skill

- [`SKILL.md`](SKILL.md) — intake, visual references, topology, UVs, materials, rendering, render passes, automatic artifact opening, interactive refinement, and export QA.

## Workflow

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

The skill asks what the render is for before choosing an engine or output package. It offers explicit aspect-ratio and resolution options, then automatically opens primary artifacts for review:

- HTML/SVG concepts in the Hermes preview pane
- PNG/JPG/WebP renders in the Hermes preview pane
- `.blend` scenes in the Blender GUI with Rendered shading
- GLB/FBX/OBJ/USD/STL assets through a clean Blender import

## Render defaults

- Workbench for clay and topology review
- Eevee for interactive and fast material previews
- Cycles for high-fidelity final work
- PNG/JPEG for lightweight previews
- OpenEXR for multi-layer passes and compositing

## Scope boundary

The v1 workflow intentionally does not require Blender MCP, custom add-ons, marketplace scraping, a large JSON spec, or automatic rigging libraries. Add those only when repeated projects prove the baseline insufficient.

## Test run

The workflow was exercised on a floating koi asset with:

- 256 triangles under a 2,000-triangle budget
- Eevee clay, wireframe, and beauty renders
- 25,792-byte GLB export
- clean-scene GLB round-trip import
- validated BLEND, GLB, source script, previews, and JSON report

Skill version: **1.3.5**
