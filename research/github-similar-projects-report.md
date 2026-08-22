# Similar GitHub Projects

Searched public GitHub for projects similar to this repo’s core: Blender-authored hard-surface assets with a reproducible web delivery pipeline.

## Closest matches

- KhronosGroup/glTF-Sample-Models
  - Why it’s similar: canonical glTF/GLB sample set with validator-facing coverage.
  - What this repo does differently: authored Blender source, KTX2/meshopt delivery, smoke/Lighthouse CI, and fixture-specific QA reports.

- pmndrs/react-postprocessing
  - Why it’s similar: web-first 3D presentation path for assets/scenes.
  - What this repo does differently: owns asset authoring and optimization, not runtime post effects.

- pmndrs/react-xr
  - Why it’s similar: lightweight runtime for 3D content in web/app shells.
  - What this repo does differently: focuses on offline asset QA and delivery size/draw-call budgets, not runtime XR APIs.

- pmndrs/drei
  - Why it’s similar: viewer/loaders helpers for Three.js-based web 3D.
  - What this repo does differently: delivers pinned optimized GLB fixtures plus budget/performance evidence.

- google/model-viewer
  - Why it’s similar: consumer-facing web 3D viewer with PBR material support.
  - What this repo does differently: uses a custom Three viewer with CI budgets/Lighthouse instead of the `<model-viewer>` element.

- puxisto/3d-commerce-demo
  - Why it’s similar: product-style web 3D presentation with viewer integration.
  - What this repo does differently: hard-surface fixture provenance, round-trip validation, and KTX2 optimization.

- pmndrs/marketplace
  - Why it’s similar: distributes web 3D assets/components.
  - What this repo does differently: internal studio pipeline with deterministic Blender scripts and CI artifacts.

- pmndrs/gltfjsx
  - Why it’s similar: turns glTF into production-ready web representations.
  - What this repo does differently: upstream of that step; produces the validated, optimized GLB first.

- CesiumGS/gltf
  - Why it’s similar: cares about glTF correctness and downstream compatibility.
  - What this repo does differently: product/mobile profile budgets and local browser smoke tests.

- pmndrs/racing-game
  - Why it’s similar: ships web-ready authored 3D content.
  - What this repo does differently: static-prop/profile-specific budgets and hard-surface review evidence.

## Takeaways

- Most similar repos consume GLBs; few own Blender authoring + optimization + validation in one pipeline.
- The main overlap is Khronos glTF sample coverage and model-viewer runtime paths.
- This repo’s differentiator is reviewable authored evidence, not asset count.
