---
name: character-deformation-expert
description: Build deformation-ready Blender character assets.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, glTF 2.0]
required_outputs: [source-blend, retopo-preview, test-poses, weight-report, qa-report]
known_limitations: [no automatic rigging, no corrective-shape library, no mocap cleanup]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, character, retopology, armature, skinning, deformation]
---

# Character Deformation Expert

Use for characters or organic assets that must deform. Own topology flow, armature
boundary, weight tests, and pose evidence. Do not use for static organic sculpts or
hard-surface mechanisms.

## Contract

Before retopology, record authoritative reference/scale, intended animation target,
required joints, named test poses, facial/shape-key needs, triangle budget, armature
contract, export format, and active asset variant.

## Procedure

1. Approve the sculpt/blockout silhouette before production topology.
2. Retopologize deformation-critical regions manually. Automatic remesh can clean or
   simplify a sculpt but is not a deformation-topology guarantee.
3. Use Retopology overlay, Poly Build, and snapping to conform the production mesh.
4. Define armature and parenting/weights only after the mesh’s edge flow is ready.
5. Test the named poses at shoulder, elbow, wrist, hip, knee, ankle, neck, and every
   project-specific extreme. Fix shared topology/weights, not only the screenshot pose.
6. Hand requested GLB output to `web-asset-delivery` for web export QA; keep FBX
   delivery under the root workflow until a dedicated engine contract exists.

## QA

```text
- source/sculpt and production topology are distinct and named
- edge flow follows required deformation zones
- active UVs, normals, transforms, axes, and triangle budget are reported
- armature, vertex groups, and required test poses exist
- each required pose was visibly inspected on the active variant
- export contract and known limitations are recorded
```

## Research and promotion

Use the shared inbox; keep new findings `hold` until cited human review.

## Completion report

```text
Character: [name + variant]
Topology: [triangle count + deformation notes]
Rig boundary: [armature/weights]
Test poses: [paths + inspection]
Delivery: [requested files]
Known limitations: [exact]
```

## Known limitations

No automatic rigging, corrective-shape library, motion capture cleanup, or topology
magic is included. Remesh is useful for some cleanup, not a replacement for judged flow.

## Evidence

See `references/research-notes.md`.
