# Review checklist

## Pre-export

- [ ] Source `.blend` is clean: named objects, applied transforms, no stray hidden layers
- [ ] Geometry fits the intended camera frame
- [ ] Normals are consistent and faces are visible
- [ ] Materials use PBR nodes, not plain vertex color defaults
- [ ] Object hierarchy is stable across edits and re-renders
- [ ] Units are real-world meters and origin is sensible for export

## Preview evidence

- [ ] Clay pass shows form, topology, and silhouette
- [ ] Beauty pass shows material intent and lighting
- [ ] Wireframe pass shows topology and seam placement
- [ ] Preview passes open visibly in Hermes preview, not just on disk
- [ ] Reviewer can see a clear front angle without rotating manually

## Export validation

- [ ] Export uses selected objects only
- [ ] Y-up axis and forward-axis intent are preserved
- [ ] No external asset dependencies are missing
- [ ] Validator passes with zero errors
- [ ] Warnings are reviewed and explained or fixed
- [ ] Exported file is checked in Blender clean scene import

## Delivery gate

- [ ] Canonical GLB exists and matches the source intent
- [ ] Optimized GLB exists and passes size/triangle/DC/material budgets
- [ ] Smoke test passes: GLB loads in the Three.js viewer without console errors
- [ ] QA report is written and opened
- [ ] Review page is generated and opened
- [ ] Deliverable is reviewed by a second person or agent before shipping
