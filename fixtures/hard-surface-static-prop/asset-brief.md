# Asset Brief — Hard-Surface Utility Case Fixture

## Purpose and target
Exercise `hard-surface-expert` on one Blender-authored static prop and prove the Blender → canonical GLB → clean-scene QA handoff.

- Profile: static game/web prop, mobile budget
- Read: compact manufactured equipment case
- Camera: mid-distance three-quarter technical review
- Motion: static

## Visual authority
Written brief only. Geometry is an original test fixture, not a recreation of a reference product.

## Dimensions and transforms
- Units: meters
- Approximate bounds: 2.4 m × 1.5 m × 0.9 m
- Origin: floor-centered
- Forward: Blender -Y; GLB export uses Y-up
- Applied object transforms required

## Geometry/topology
- Native Blender primitives and modifiers only
- Demonstrate: Boolean recess, bevel edge language, repeated linked hardware, separate handle
- Boolean input must be manifold; Exact solver used for the recessed lid panel
- Mobile budget: ≤25,000 visible triangles
- No high/low bake pair, LOD, collision, Geometry Nodes, or add-ons

## UVs and materials
- One generated UV map per exported mesh
- Two simple Principled materials: dark shell and orange hardware
- No texture images or baking

## Rendering
- Eevee beauty, clay, and wireframe evidence
- 960×720 PNG
- Neutral studio lighting and floor

## Deliverables and validation
- deterministic `bpy` source
- source `.blend`
- canonical `.glb`
- optimized `web.glb`
- beauty, clay, and wireframe PNGs
- source metrics JSON
- clean-scene round-trip JSON
- glTF Validator: zero errors
- mobile budget check: pass
- actual preview pixels inspected

## Defaults and open decisions
The user authorized continuation without a separate aesthetic brief. This fixture uses the smallest original manufactured form that exercises the required hard-surface operations. It is technical evidence, not a portfolio asset.
