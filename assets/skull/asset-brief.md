# Asset Brief — Realistic Human Skull

## Purpose and target
Static hero/product asset for a realistic beauty render and portable GLB handoff.

## Visual authority
Written brief only. Anatomical proportions are an informed procedural approximation, not a scan or medical reference.

## Dimensions and transforms
- Units: metric
- Height: approximately 3.4 Blender units
- Upright Z axis; front faces negative Y
- Origin: scene origin at the floor/base reference

## Geometry/topology
- Procedural Blender-native construction from smooth primary forms and named secondary components
- Applied boolean eye sockets
- Separate cranium, facial bones, mandible, teeth, sutures, and cavity inserts
- Static asset; no rig, LODs, collision, or print-wall validation

## UVs and materials
- Procedural bone material with noise-driven color/roughness/bump
- Dark cavity and tooth materials
- Blender-generated UVs on primitive meshes; no external texture set

## Rendering
- Eevee beauty render, neutral dramatic studio lighting
- 768×768 PNG previews
- Beauty, clay, and wireframe evidence renders

## Deliverables and validation
- Editable `.blend`
- Selection-exported `.glb`
- Beauty, clay, and wireframe PNG previews
- QA report with dimensions, object/triangle counts, and export checks

## Defaults and open decisions
- No supplied turnaround or scan was provided; realism is limited by procedural construction.
- Add a sculpt/scan or target-specific retopology only when close-up anatomical fidelity or deformation is required.
