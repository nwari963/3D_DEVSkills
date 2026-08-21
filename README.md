# 3D DEVSkills

**Reusable, reviewable workflows for Blender asset production and web delivery.**

3D DEVSkills turns a creative or product brief into staged Blender work,
reviewable artifacts, validated exports, and a clean downstream handoff.

## Start here

1. Read [`PROJECT.md`](PROJECT.md) for the department contract.
2. Use [`SKILL.md`](SKILL.md) for an end-to-end Blender asset.
3. Load one specialist from [`skills/`](skills/) only when its bottleneck exists.
4. Read [`MILESTONES.md`](MILESTONES.md) for current evidence and blockers.

## Production path

```text
brief → visual authority → blockout approval → production geometry
→ surface → lookdev → source BLEND + canonical export → delivery QA
```

Web delivery continues without replacing Blender:

```text
canonical GLB → optimize → validate → browser smoke → budgets → Lighthouse
```

## Canonical skills

| Skill | Owns | Status |
|---|---|---|
| [`3d-asset-creation`](SKILL.md) | Lifecycle, gates, artifact lineage, final QA | tested |
| [`modeling-expert`](skills/modeling-expert/SKILL.md) | Form, topology, retopology, modifiers, reuse | tested |
| [`hard-surface-expert`](skills/hard-surface-expert/SKILL.md) | Booleans, bevels, normals, mechanical highlight QA | researched-not-exercised |
| [`product-lookdev-expert`](skills/product-lookdev-expert/SKILL.md) | Product/hero camera, lighting, materials, rendering | researched-not-exercised |
| [`modular-environment-expert`](skills/modular-environment-expert/SKILL.md) | Grid kits, snapping, shared modules, instancing | researched-not-exercised |
| [`character-deformation-expert`](skills/character-deformation-expert/SKILL.md) | Deformation topology, weights, test poses | researched-not-exercised |
| [`motion-simulation-expert`](skills/motion-simulation-expert/SKILL.md) | Motion, caches, bakes, replay evidence | researched-not-exercised |
| [`3d-print-expert`](skills/3d-print-expert/SKILL.md) | Print constraints, Mesh Analysis, STL QA | researched-not-exercised |
| [`web-asset-delivery`](skills/web-asset-delivery/SKILL.md) | Canonical GLB, optimization, validation, budgets | tested |
| [`web-product-viewer`](skills/web-product-viewer/SKILL.md) | Browser loading, fallback, accessibility, performance | tested |

The root workflow orchestrates the lifecycle but is not a router-only skill. A
specialist stops at its named handoff; the root keeps approvals and artifact
lineage coherent.

## Web profiles

| Profile | Optimized GLB | Triangles | Draw calls | Materials | Max texture |
|---|---:|---:|---:|---:|---:|
| Mobile/background | 1 MB | 25k | 4 | 2 | 1024² |
| Product/portfolio | 3 MB | 75k | 12 | 4 | 2048² |
| Desktop hero | 6 MB | 150k | 24 | 6 | 2048² |

Meshopt is the geometry default. KTX2/Basis is the production texture path;
WebP is a local transfer-size fallback and does not satisfy GPU-memory goals.

## Run the executable gates

```bash
npm install --include=dev
npm run ci
```

`npm run ci` runs:

```text
validator regression → optimize → validate → browser smoke
→ budget check → Lighthouse
```

Missing default scenes, validator errors, unsupported required extensions,
budget overruns, browser/runtime errors, and Lighthouse assertion failures are
hard failures.

## Current evidence

The script-generated static-prop and web-hero fixtures exercise the web scripts
and browser runtime. They do **not** yet prove the full Blender-to-web handoff.
M2 remains open until the repository records:

- Blender-authored static-prop and web/hero source `.blend` files plus deterministic
  `bpy` sources;
- canonical and optimized GLBs tied to those source variants;
- exercised KTX2 on the textured fixture;
- passing browser and Lighthouse evidence;
- QA reports linking every source, export, preview, metric, and test result.

See [`references/production-requirements.md`](references/production-requirements.md)
and [`MILESTONES.md`](MILESTONES.md) for the locked contract.

## Scope boundary

No configurator, XR implementation, React Three Fiber scene, custom renderer,
physics system, automatic LOD, Blender MCP, custom add-on, or asset scraping is
required for the current milestone.

Contributions follow [`CONTRIBUTING.md`](CONTRIBUTING.md). The repository is MIT
licensed.
