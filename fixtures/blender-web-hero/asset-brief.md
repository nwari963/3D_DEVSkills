# Asset Brief — Blender Web Hero

## Purpose and target
A compact hard-surface hero plinth proving a Blender-authored web/hero handoff. Target: product profile, Three.js/WebGL2.

## Visual authority
Procedural design intent from `scripts/generate-blender-hard-surface-props.py`; no external geometry reference.

## Dimensions and transforms
- Approximate footprint: 3.4 × 2.6 × 1.1 Blender units
- Units: meters-scale glTF convention
- Origin: centered at the base
- Axis: Blender default export axes

## Geometry and materials
- Static, non-deforming hard-surface assembly
- Beveled plinth, inset, top, and cylindrical detail components
- One material per component family; no animations, LODs, or collision
- Product profile budget: 75k triangles, 12 draw calls, 4 material slots, 2048² textures

## Delivery and validation
- `source.blend` and deterministic `source.py`
- `canonical.glb` and optimized `web.glb`
- Beauty, clay, and wireframe previews
- Browser smoke, budget, Lighthouse, clean-scene import, and QA report
