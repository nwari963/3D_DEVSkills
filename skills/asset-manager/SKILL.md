---
name: asset-manager
description: Coordinate versioned 3D asset packages across the Assets and production repositories.
version: 0.2.0
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
status: tested
last_exercised: 2026-08-21
supported_runtimes: [Hermes Agent, filesystem-backed repository, Node.js]
required_outputs: [asset-brief.md, assets.lock.json, evidence-linked qa-report.md]
known_limitations: [no remote CI checkout configuration, no content hashes, no asset deletion or dispatch]
metadata:
  hermes:
    tags: [3d, glb, assets, tagging, registry, pipeline, coordinator, git]
    category: creative
    related_skills: [3d-asset-creation, modeling-expert, hard-surface-expert, web-asset-delivery, web-product-viewer]
---

# Asset Manager

Asset Manager is the authoritative coordination layer for versioned 3D asset
packages. The separate `Assets` Git repository owns asset content and evidence;
the production repository consumes a pinned commit through `assets.lock.json`.
Agents operate the metadata and checks. Humans approve visual gates and release.

## Authority and scope

- Assets owns briefs, source files, canonical exports, web exports, previews,
  approved metrics snapshots, QA reports, and approval history.
- The production repository owns pipeline scripts, `assets.lock.json`, and the
  generated `fixtures/` CI surface.
- Default local asset root: `../Assets`; override with `ASSET_ROOT`.
- `fixtures/` is disposable generated output, never a source of truth.
- Asset Manager does not move, delete, deduplicate, generate, optimize, or
  dispatch asset work. It registers, checks metadata, blocks advancement, and
  prepares safe metadata diffs.

## Package contract

Each authoritative package lives at `Assets/assets/<slug>/`:

```text
assets/<slug>/
  asset-brief.md
  source/                 # source.blend or deterministic generator
  exports/canonical.glb   # required for web-targeted packages
  exports/web.glb        # required for web delivery
  previews/               # required when visually reviewed
  qa-report.md            # required release audit trail
  metrics.json            # approved snapshot only; CI metrics are transient
```

Required brief frontmatter:

```yaml
---
name: static-prop
version: 0.1.0
owner: NWARI
origin: generated
status: qa-passed
tags: [static-prop, game, product, meshopt, webp]
source: source/generate-static-prop-glb.py
outputs:
  - exports/canonical.glb
  - exports/web.glb
  - qa-report.md
---
```

`name`, `origin`, `source`, and `version` are immutable after registration.
Origins are `provided`, `generated`, or `blender-authored`. Tags are lowercase
kebab-case. Asset identity is a stable lowercase slug plus semantic version.

## Production lock

`assets.lock.json` is the only production-side dependency record:

```json
{
  "version": 1,
  "assetsCommit": "<40-character-assets-git-sha>",
  "assets": [
    {
      "slug": "static-prop",
      "assetVersion": "0.1.0",
      "package": "assets/static-prop",
      "outputs": ["exports/canonical.glb", "exports/web.glb", "qa-report.md"]
    }
  ]
}
```

CI checks out `assetsCommit`, then `npm run assets:sync` replaces the generated
fixture tree. `npm run assets:check` verifies the checkout, lock, package paths,
outputs, and fixture parity without writing. Registered assets hard-fail when
missing or mismatched. Unregistered Assets candidates are warnings only.

## Lifecycle and gates

Use exactly:

```text
briefed → modeled → textured → rendered → optimized → smoke-passed → qa-passed
```

`blocked` may interrupt any state; recovery returns to the prior valid state.
Never advance from file existence alone. Each transition requires:

- exact artifact path;
- inspection tool;
- observed result;
- owning specialist evidence;
- version-linked QA evidence.

Human approval is mandatory for visual authority, reference selection, blockout,
lookdev, and final release. CI cannot replace aesthetic approval.

Final release requires every applicable source, canonical export, web export,
preview inspection, runtime proof, budget result, QA report, and approval. Mark
items not applicable explicitly; missing applicable artifacts block release.

## Safe metadata corrections

Asset Manager may automatically:

- normalize tag spelling and case;
- add `origin` when the source proves it;
- update status when required evidence exists;
- repair an output path when the target already exists.

It must never alter geometry, exports, owner, version, source, approvals, or QA
conclusions. It never commits automatically.

## Blocked-state audit

Keep `status: blocked` in `asset-brief.md`. Record the audit trail in the
package `qa-report.md`:

| Date | Prior valid state | Reason | Evidence | Recovery action |
|---|---|---|---|---|
| | | | | |

Approval records use the same report:

| Gate | Approver | Date | Version | Artifact evidence | Decision |
|---|---|---|---|---|---|
| Visual authority | | | | | pending |
| Blockout | | | | | pending |
| Lookdev | | | | | pending |
| Final release | | | | | pending |

## Adding and discovering assets

1. Discover files under `ASSET_ROOT/assets/` and report unregistered directories
   as candidates.
2. Explicitly register a candidate by creating its package brief and evidence.
3. Run the owning specialist workflow; keep source and exports in the package.
4. Commit the reviewed Assets package, then update `assets.lock.json` to that
   exact commit and semantic version.
5. Run `npm run ci` from the production repository.

Do not auto-register candidates and do not copy authoritative briefs into the
production repository.

## Verification

From the production repository:

```bash
npm run test:assets-sync
npm run assets:sync
npm run assets:check
npm run ci
```

Inspect the resulting `fixtures/<slug>/` files and `.cache/asset-metrics/` as
outputs of the run. CI metrics are transient; approved release metrics belong in
Assets and require a reviewed metadata change.

## Known limits

- Hosted CI checkout remains a deployment concern until a provider and remote
  access method are configured.
- v1 pins one Assets commit for the whole lock file.
- v1 uses Git commit plus exact paths, not content hashes.
- Web optimization/publishing belongs to the Assets-side production workflow;
  this repository validates the pinned web exports and runs the viewer harness.
