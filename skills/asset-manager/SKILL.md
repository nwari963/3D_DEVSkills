---
name: asset-manager
description: Authoritative asset coordinator and registry for this repo's 3D production pipeline.
version: 0.1.0
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
status: tested
last_exercised: 2026-08-21
supported_runtimes: [Hermes Agent, filesystem-backed repository]
required_outputs: [asset-brief.md, tagged asset state, evidence-linked QA report]
known_limitations: [no separate manifest, no automated registry validator]
metadata:
  hermes:
    tags: [3d, glb, assets, tagging, registry, pipeline, coordinator]
    category: creative
    related_skills: [3d-asset-creation, modeling-expert, hard-surface-expert, web-asset-delivery, web-product-viewer]
---

# Asset Manager

This skill is the **authoritative coordinator** for every 3D asset in this repo.
Use it when the work touches asset identity, ownership, tags, stage, outputs, or
registry state. It does not replace the specialist skills; it governs the asset
lifecycle between them.

## Role

Asset Manager is the official assignee for repo assets. Every asset artifact
passes through this layer: briefs, canonical GLBs, optimized GLBs, QA reports,
metrics, previews, and references. The specialist skills still own their phases,
but Asset Manager owns the **asset record** and decides whether an asset may
advance to the next stage.

## Authority

- An asset is not considered created until it has an `asset-brief.md` registered
  under `fixtures/<slug>/`.
- An asset is not considered optimized until its tags, `qa-report.md`, and
  `metrics.json` reflect that stage.
- An asset is not considered web-ready until `web.glb` exists, `npm run ci`
  passes, smoke metrics are recorded, and status is `qa-passed` or `smoke-passed`.
- If a specialist skill's completion criterion conflicts with Asset Manager's
  registry state, the registry state is wrong and must be corrected before work
  continues.

## Scope

This manager covers provided and generated 3D assets inside this repo, including
Blender source assets and generated web outputs. It does not govern external files
or other repositories.

## Asset contract

Every tracked asset lives in `fixtures/<slug>/` and must carry:

```text
fixtures/<slug>/
  asset-brief.md       # required; identity, owner, stage, tags, source, outputs
  canonical.glb        # required; source of truth, provided or generated
  web.glb              # optional; optimized delivery asset
  qa-report.md         # optional; gate results and known simplifications
  metrics.json         # optional; smoke-test runtime metrics
  README.md            # optional; human-readable summary
```

An asset is **registered** when `asset-brief.md` exists. An asset is
**department-ready** when it has passed all applicable gates and status is
`qa-passed`.

## Registry discovery

`fixtures/*/asset-brief.md` is the source of truth. Discover assets with
filesystem search:

```bash
find fixtures -mindepth 2 -maxdepth 2 -name asset-brief.md | sort
```

Read frontmatter and `## Status` / `## Tags` sections to determine state. Do not
invent a parallel manifest.

## Required brief frontmatter

Every `asset-brief.md` must include:

```md
---
name: static-prop
owner: NWARI
status: modeled
origin: generated
tags: [static-prop, game, product, meshopt, webp]
source: scripts/generate-static-prop-glb.py
outputs:
  - fixtures/static-prop/canonical.glb
  - fixtures/static-prop/web.glb
---
```

Required fields: `name`, `owner`, `status`, `origin`, `tags`, `source`, `outputs`.

Origin values: `provided`, `generated`, `blender-authored`.

## Status vocabulary

Use exactly: `briefed`, `modeled`, `textured`, `rendered`, `optimized`,
`smoke-passed`, `qa-passed`, `blocked`.

Advance status only after the owning specialist confirms completion. Never set a
later status without the evidence files to back it.

## Tag vocabulary

Use lowercase, hyphenated tags. Keep them additive; correct errors in
`qa-report.md`, not by silently rewriting history.

- asset family: `static-prop`, `hero`, `character`, `vehicle`, `environment`,
  `print`, `web`, `ar`
- target: `game`, `product`, `film`, `web`, `print`
- technique: `hard-surface`, `organic`, `modular`, `baked`, `procedural`
- runtime: `three`, `model-viewer`
- compression: `meshopt`, `draco`, `ktx2`, `webp`
- profile: `mobile`, `product`, `hero`

## Stage handoffs

Each stage has one owning specialist and one gate Asset Manager enforces:

| Stage | Owner skill | Gate |
|---|---|---|
| brief | `3d-asset-creation` | `asset-brief.md` exists and is approved |
| model | `modeling-expert` / specialist | `canonical.glb` exists and imports cleanly |
| surface | `3d-asset-creation` | texture maps assigned in canonical GLB |
| optimize | `web-asset-delivery` | `web.glb` exists and passes `npm run ci` |
| smoke | `web-product-viewer` | `metrics.json` shows zero load errors and within-budget draw calls |
| QA | `web-asset-delivery` / `3d-asset-creation` | `qa-report.md` records every gate pass/fail |

Before advancing an asset, Asset Manager reads `asset-brief.md` and
`qa-report.md` and confirms the current stage's evidence is present and current.

## Adding a new asset

1. Create `fixtures/<slug>/asset-brief.md` with required frontmatter.
2. Set `status: briefed` and initial tags.
3. Hand to the appropriate specialist for the next stage.
4. Update `status` and `tags` only after the specialist confirms completion.
5. Record every deliberate simplification in `qa-report.md`.

## Querying assets

Answer asset questions from registry files only. Common queries:

- "Which assets are web-ready?" → status `smoke-passed` or `qa-passed`
- "Which assets need KTX2?" → tag `webp` without `ktx2`
- "What is the triangle count?" → `metrics.json` or `qa-report.md`
- "Who owns this asset?" → `owner` in `asset-brief.md`
- "What stage is this asset at?" → `status` in `asset-brief.md`

Do not maintain a separate index document; the fixture directories are the
registry.

## Pitfalls

- A missing registry entry blocks advancement. If you cannot find an asset via
  `fixtures/*/asset-brief.md`, stop and register it before continuing.
- Tags are metadata, not authority. The actual files and `qa-report.md` are the
  source of truth.
- Do not downgrade a specialist's gate. If `web.glb` passes budgets but smoke is
  missing, keep `status: optimized` and report the blocker.
- Do not create duplicate asset directories for variants. Variants belong under
  the same slug with dated filenames or subdirectories; the registry stays flat.

## Verification

After any registry change, verify discovery:

```bash
find fixtures -mindepth 2 -maxdepth 2 -name asset-brief.md | sort
```

For a specific asset, verify the contract:

```bash
ls -1 fixtures/<slug>/
```

and confirm `asset-brief.md` contains `name`, `owner`, `status`, `origin`,
`tags`, `source`, and `outputs`.
