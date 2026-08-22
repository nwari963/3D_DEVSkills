# Asset Brief — Hard-Surface Web Hero Fixture

## Purpose and target
Exercise `hard-surface-expert` against a second, close-camera web/hero profile and prove the Blender → GLB → browser path at product presentation distance.

- Profile: product/portfolio web hero
- Asset: compact desktop control deck
- Read: machined control surface with recessed display and primary dial
- Camera: close three-quarter hero view
- Motion: static

## Visual authority
Written brief only. Original technical fixture; not a recreation of a branded product.

## Dimensions and transforms
- Units: meters
- Approximate bounds: 1.55 m × 0.95 m × 0.48 m
- Origin: floor-centered
- Forward: Blender -Y; GLB uses Y-up
- Applied object transforms required

## Geometry/topology
- Native Blender primitives and modifiers only
- Demonstrate: Boolean display recess, controlled Bevel edge language, repeated linked buttons, close-camera highlight QA
- Manifold Boolean input; Exact solver
- Product budget: ≤75,000 triangles; ≤12 draw calls; ≤4 materials
- No high/low bake pair, LOD, collision, Geometry Nodes, or add-ons

## UVs and materials
- One generated UV map per exported mesh
- Three simple Principled materials: anodized teal shell, black display, copper controls
- No image textures or baking

## Rendering
- Eevee beauty, clay, and wireframe evidence
- 1200×900 PNG
- Tight studio composition with oblique key/rim lighting

## Deliverables and validation
- deterministic `bpy` source
- source `.blend`
- canonical `.glb`
- optimized `web.glb`
- beauty, clay, and wireframe PNGs
- source metrics JSON
- clean-scene round-trip JSON
- glTF Validator: zero errors
- product budget check: pass
- browser smoke: no load/console errors
- actual preview pixels inspected

## Defaults and open decisions
The user authorized continuation without a separate art-direction review. This is technical hero-profile evidence, not a public product asset.
