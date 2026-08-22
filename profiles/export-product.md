# Export profile — product/static prop

## Use case

Small rigid prop or product asset intended for web delivery.

## Targets

- Triangle budget: product profile limit
- Draw-call budget: product profile limit
- Material slots: stable and limited
- UVs: single 0-1 layout unless atlas is documented
- Scale: real-world meters with stable origin

## Required artifacts

- `source.blend` with applied transforms and stable naming
- `canonical.glb` from Blender export with selected assets
- Optimized `web.glb` with Meshopt geometry
- Preview passes for clay, beauty, and wireframe
- QA report and review page

## Validation sequence

1. View clay pass for form
2. View beauty pass for material intent
3. Run validator on canonical GLB
4. Optimize and inspect metrics
5. Smoke-test in browser
6. Check against product budget
7. Write QA report
8. Generate and open review page

## Known failure modes

- Missing UVs or bad texcoord indices
- Unapplied transforms breaking export
- Hidden layers or stray objects increasing draw calls unexpectedly
- Missing default scene or broken material references
- Overly large texture maps not resized for web
- Export axis/scale mismatches causing weird sizing in viewer

## Upgrade triggers

Move to a more complex profile when:

- The asset needs multiple LODs
- The asset needs animations or rigging
- The asset needs heavy texture sets or PBR baking
- The asset needs collision or engine-specific attributes
- The asset needs UV atlases or UDIMs for texture reuse
