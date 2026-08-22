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
pinned asset sync → validate → browser smoke → budgets → Lighthouse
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
| [`asset-manager`](skills/asset-manager/SKILL.md) | Asset registry, production lock, stage handoffs | tested |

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

`skills/asset-manager/SKILL.md` owns the repo asset registry:

- one `Assets/assets/<slug>/asset-brief.md` per authoritative asset;
- production lock: `assets.lock.json` with slug, version, commit, and outputs;
- stage handoffs and evidence-backed readiness decisions.

```bash
npm install --include=dev
npm run ci
```

`npm run ci` runs:

```text
asset sync → validate → browser smoke → budget check
```

Missing default scenes, validator errors, unsupported required extensions,
budget overruns, browser/runtime errors, and Lighthouse assertion failures are
hard failures.

## Current evidence

M2 technical gates are complete; maintainer approval is pending. The repository now records the full Blender-to-web handoff:

- `fixtures/blender-static-prop/` — Blender 5.2 source `.blend` and deterministic
  `source.py`, canonical/optimized GLBs, previews, metrics, and QA report;
- `fixtures/blender-web-hero/` — matching Blender-authored handoff evidence;
- `fixtures/static-prop/` and `fixtures/web-hero/` — web-delivery exercises synced
  from the pinned Assets repository (KTX2 texture path using `ktx v4.4.2`);
- `npm run ci` passes asset sync, validation, browser smoke, and budget checks;
  `test:validator`, `lighthouse:ci`, and `review:generate` run as standalone gates;
- latest Lighthouse: LCP 903 ms, CLS 0, TBT 0 ms, performance 100%, accessibility
  100%, best practices 96%;
- generated review entrypoints: `fixtures/*/review.html`.

Research may continue in parallel, but findings remain draft until NWARI assigns a
real exercise. The web layer remains asset-delivery-only; the viewer is a QA harness.

See [`references/production-requirements.md`](references/production-requirements.md)
and [`MILESTONES.md`](MILESTONES.md) for the locked contract.

## Scope boundary

No configurator, XR implementation, React Three Fiber scene, custom renderer,
physics system, automatic LOD, Blender MCP, custom add-on, or asset scraping is
required for the current milestone.

The department is now defined around **repeatable asset production from brief to validated export**. The first operators are the project maintainer and Hermes. Every deployment should leave a source BLEND, requested export, review previews, and QA report.

The next workflow family is **static props and web/hero assets**. A workflow becomes department-ready after human gate approvals, technical QA, and reuse across at least two asset types.

Initial integrations stay deliberately small: Blender CLI/bpy, Hermes preview, and GLB/BLEND QA. Public releases require owner approval and semantic versioning.

Success baseline: first reviewable render under 30 minutes, zero known export failures, and reuse across two asset types.

## Status

The foundation is public and the department contract is locked. Asset Manager is
the registry authority; the next milestone is proving Blender-authored assets
through the existing delivery gates without widening the integration surface.

Web asset delivery, product viewers, and asset coordination are in
[`skills/web-asset-delivery/SKILL.md`](skills/web-asset-delivery/SKILL.md),
[`skills/web-product-viewer/SKILL.md`](skills/web-product-viewer/SKILL.md), and
[`skills/asset-manager/SKILL.md`](skills/asset-manager/SKILL.md).

See [`MILESTONES.md`](MILESTONES.md) for the locked decisions and roadmap.

Contributions follow [`CONTRIBUTING.md`](CONTRIBUTING.md). The repository is MIT
licensed.
