# Asset Manager / Assets Repository Implementation Plan

> **For Hermes:** Implement task-by-task. Do not commit either repository unless the maintainer explicitly asks.

**Goal:** Move authoritative 3D asset packages into a separate Git-backed `Assets` repository, then make this production repo consume pinned asset versions through a lock file and deterministic fixture sync.

**Architecture:** The Assets repository owns each asset package: its brief, source files, canonical and web exports, previews, QA report, approved metrics snapshots, and approval history. This repository owns the pipeline code plus `assets.lock.json`, which pins one Assets commit and each consumed asset’s stable slug, semantic version, and required immutable outputs. `scripts/sync-assets.mjs` replaces the generated `fixtures/` surface from that lock; each CI run writes transient metrics under `.cache/`, never back into the asset package.

**Tech Stack:** Node.js standard library (`fs`, `path`, `child_process`, `assert`), existing npm scripts, Git, Markdown/YAML frontmatter. No new dependency, database, Git submodule, symlink, automatic commit, or remote asset scraping.

---

## Confirmed product contract

- Agents are Asset Manager’s primary operators; humans approve visual authority, references, blockout, lookdev, and final release.
- An asset is a package, not one file.
- The Assets repository is authoritative. Its local default is `../Assets`; `ASSET_ROOT` overrides it for CI or another checkout location.
- Asset identity is a lowercase kebab-case slug. Every package has a semantic `version`; production records the exact Assets Git commit too.
- `name`, `origin`, `source`, and `version` are immutable after registration.
- The legal progression is `briefed → modeled → textured → rendered → optimized → smoke-passed → qa-passed`; `blocked` can interrupt any state and recovery returns to the prior valid state.
- Every transition requires specialist evidence: exact artifact path, inspection tool, result, and QA evidence. File existence is not proof.
- The QA report holds approvals, blocked-state history, recovery action, and version-linked evidence.
- Asset Manager may correct only safe metadata: tag normalization, a provable origin value, evidence-backed status, and stale output paths that resolve to existing files. It never changes assets, exports, owner, version, source, approvals, or QA conclusions.
- Discovery reports unregistered candidates. Explicit registration is required.
- The production repo records slug, semantic version, Assets commit, and expected outputs in a lock file. CI uses the pinned commit; registered missing assets hard-fail, candidates do not.
- The production repo never follows Assets `HEAD` automatically. Asset Manager prepares diffs but does not commit either repo automatically.

## Preconditions and non-goals

### Required before implementation

1. Create or identify the independent Assets Git repository and its remote/CI checkout credentials.
2. Decide the repository’s initial remote URL and confirm CI has read-only access to it.
3. Confirm whether the current fixture packages (`flower`, `static-prop`, `web-hero`) become the first migrated assets.

### Explicit non-goals

- No asset database, asset marketplace, cloud DAM, content hashing, Git LFS migration, Git submodule, symlink strategy, automatic branching/commits, deletion/archival engine, or auto-dispatch to specialists.
- No changes to Blender authoring, GLB optimization, viewer runtime, or performance budgets beyond making their fixture inputs deterministic.
- No claim that a fixture is Blender-authored merely because it lives in Assets. Provenance remains `generated` until real Blender evidence exists.

## Proposed repository layout

### Assets repository (authoritative)

```text
Assets/
├── assets/
│   └── <slug>/
│       ├── asset-brief.md
│       ├── qa-report.md
│       ├── metrics.json                 # when runtime-tested
│       ├── source/
│       │   ├── source.blend             # when Blender-authored
│       │   └── generate-<slug>.py       # when generated
│       ├── exports/
│       │   ├── canonical.glb
│       │   └── web.glb                  # when web-targeted
│       └── previews/                    # required when visually reviewed
├── templates/
│   ├── asset-brief.md
│   └── qa-report.md
└── README.md
```

`asset-brief.md` is the package’s source of metadata truth. Every path in `outputs` is relative to the package directory. `qa-report.md` names the active version, exact inspected artifacts, approvals, blocks, and recovery records.

### Production repository (consumer)

```text
3D_DEVSkills/
├── assets.lock.json                     # pinned asset package contract
├── scripts/sync-assets.mjs              # source → fixtures materialization
├── scripts/test-sync-assets.mjs         # stdlib regression check
├── fixtures/<slug>/                     # generated CI surface; never authoritative
└── skills/asset-manager/SKILL.md        # cross-repo governance
```

The new lock file should use one simple JSON shape:

```json
{
  "version": 1,
  "assetsCommit": "<40-character-assets-git-sha>",
  "assets": [
    {
      "slug": "static-prop",
      "assetVersion": "0.1.0",
      "package": "assets/static-prop",
      "outputs": [
        "exports/canonical.glb",
        "exports/web.glb",
        "qa-report.md"
      ]
    }
  ]
}
```

Do not add an asset-root path to the lock. Resolve it as `process.env.ASSET_ROOT ?? '../Assets'` so the lock remains portable. CI must clone/check out the pinned Assets commit into the `ASSET_ROOT` directory before sync begins.

## Execution plan

### Task 1: Create the independent Assets repository skeleton

**Objective:** Establish the only authoritative home for asset packages.

**Files:**
- Create in the new repository: `README.md`
- Create: `templates/asset-brief.md`
- Create: `templates/qa-report.md`
- Create: `assets/.gitkeep` only if Git needs an empty directory placeholder

**Steps:**
1. Initialize the separate `Assets` folder as its own Git repository; add the approved remote outside this task if credentials or hosting approval are required.
2. Create the directory layout above.
3. Write `templates/asset-brief.md` with frontmatter fields: `name`, `version`, `owner`, `origin`, `status`, `tags`, `source`, `outputs`.
4. Write `templates/qa-report.md` with sections for active version, artifact evidence, gate approvals, blocked history, recovery actions, metrics, deliberate simplifications, and known limitations.
5. Document the default local path (`../Assets`) and `ASSET_ROOT` override in the Assets README.

**Completion criterion:** A clean clone can identify `assets/`, both templates, the package contract, and the environment override without reading the production repository.

### Task 2: Migrate the three current fixture packages into Assets

**Objective:** Make `flower`, `static-prop`, and `web-hero` the first authoritative packages without rewriting their factual provenance.

**Files:**
- Create in Assets: `assets/flower/**`
- Create in Assets: `assets/static-prop/**`
- Create in Assets: `assets/web-hero/**`
- Move/copy source content from: `fixtures/*/`, `scripts/generate-flower-glb.py`, `scripts/generate-static-prop-glb.py`, `scripts/generate-hero-glb.py`

**Steps:**
1. For each existing fixture, create one package under `Assets/assets/<slug>/`.
2. Move or copy the existing canonical GLB, web GLB (where present), QA report, metrics snapshot, and human-readable notes into the package layout.
3. Move each asset-specific generator script into the matching package’s `source/` directory and add an explicit output argument so it writes to `exports/canonical.glb`. Retarget or remove the production `gen:hero-fixture` command. Keep consumer validation and viewer scripts in this repository.
4. Create an authoritative `asset-brief.md` for each package. Set `origin: generated` for the current three fixtures and do not describe them as Blender-authored.
5. Add `version: 0.1.0` (or the maintainer’s chosen initial semantic version) and list only real package-relative outputs.
6. Update the package QA report to include the version, inspected artifact paths, and the current known limitations.
7. Commit the Assets migration only after human review; record its resulting Git SHA for the consumer lock.

**Completion criterion:** Each package is self-contained in the Assets repository, its brief resolves every listed output relative to the package, and generated provenance remains accurate.

### Task 3: Add the production lock contract

**Objective:** Pin exactly which Assets packages this repository validates and ships.

**Files:**
- Create: `assets.lock.json`


**Steps:**
1. Add `assets.lock.json` using the JSON shape above.
2. Add the single `assetsCommit` created by Task 2, then one entry for each migrated package.
3. Ensure every `outputs` entry is package-relative and includes only CI-materialized artifacts.
4. Reject duplicate slugs, duplicate output destinations, non-semver `assetVersion` values, a malformed top-level commit SHA, and outputs escaping the package directory.
5. Keep `assets.lock.json` as the only production-repo asset metadata copy; do not copy `asset-brief.md` into the lock.

**Completion criterion:** A reviewer can determine the exact Assets commit, package version, and files consumed by production from one JSON file.

### Task 4: Implement deterministic asset synchronization

**Objective:** Materialize pinned Assets packages into `fixtures/` without trusting ambient local state.

**Files:**
- Create: `scripts/sync-assets.mjs`
- Modify: `package.json`
- Modify: `.gitignore` only if generated fixture metadata or materialized files need explicit ignore rules

**Steps:**
1. Implement `scripts/sync-assets.mjs` using Node standard library only.
2. Resolve asset root with `ASSET_ROOT`, defaulting to `../Assets`.
3. Read and validate `assets.lock.json` before touching `fixtures/`.
4. Verify asset root is a Git worktree and its checked-out commit matches the top-level locked Assets commit.
5. For each lock entry, verify the package directory and every listed output exist inside the Assets root.
6. Map only standard immutable outputs: `exports/canonical.glb` → `fixtures/<slug>/canonical.glb`, `exports/web.glb` → `fixtures/<slug>/web.glb`, and `qa-report.md` → `fixtures/<slug>/qa-report.md`. Do not sync previews, source files, or runtime metrics.
7. Use a temporary staging directory inside this repo, validate it, then atomically replace the whole generated `fixtures/` tree. Candidates remain in Assets discovery and never materialize in `fixtures/`.
8. Add `--check` mode that validates root, commit, lock, package paths, and fixture parity without copying.
9. Emit precise failures: missing `ASSET_ROOT`, missing Git worktree, pinned commit mismatch, missing package, missing output, unsafe path, or duplicate destination. Report unregistered Assets candidates as warnings only.
10. Add `assets:sync` and `assets:check` scripts to `package.json`.

**Completion criterion:** Given a pinned local Assets checkout, `npm run assets:sync` produces deterministic fixture packages; `npm run assets:check` detects any mismatch without modifying files.

### Task 5: Add a smallest regression check for the synchronizer

**Objective:** Prevent a later change from reintroducing silent asset drift.

**Files:**
- Create: `scripts/test-sync-assets.mjs`
- Modify: `package.json`

**Steps:**
1. Use Node `assert`, `fs.mkdtempSync`, and a temporary Git repository to create a minimal Assets package and lock file.
2. Test successful synchronization of one package with canonical GLB, web GLB, and QA report.
3. Test that a pinned-commit mismatch exits non-zero before fixture replacement.
4. Test that an output path escaping its package is rejected.
5. Test that a missing registered output exits non-zero.
6. Add `test:assets-sync` to `package.json`.

**Completion criterion:** `npm run test:assets-sync` passes locally and fails if sync stops validating commit or output containment.

### Task 6: Wire the production verification chain

**Objective:** Ensure pipeline checks never run against stale or unpinned fixture state.

**Files:**
- Modify: `package.json`
- Review only: `scripts/validate-gltf.mjs`, `scripts/check-budgets.mjs`, `scripts/smoke-viewer.mjs`

**Steps:**
1. Add a local `ci:assets` command that runs sync, validation, smoke, then budgets against the fresh runtime metrics.
2. Keep `assets:sync` explicit locally. Add provider-specific checkout only after a CI provider and Assets remote are selected; until then do not claim hosted CI pins external Assets.
3. Confirm downstream scripts still consume `fixtures/<slug>/canonical.glb` and `fixtures/<slug>/web.glb`. Change the smoke/budget handoff only enough to keep runtime metrics transient and current-run scoped.
4. If a CI provider cannot clone the private Assets repository, stop at a clear credential/setup blocker rather than adding a fallback to local unstated versions.

**Completion criterion:** CI cannot validate a registered asset unless its Assets repository, commit, and expected outputs match the lock.

### Task 7: Upgrade the Asset Manager skill and templates

**Objective:** Replace fixture-local governance with the agreed cross-repository contract.

**Files:**
- Modify: `skills/asset-manager/SKILL.md`
- Modify: `templates/qa-report.md`


**Steps:**
1. Change the skill’s authority and scope from `fixtures/*/asset-brief.md` to the Assets repository’s `assets/<slug>/asset-brief.md`.
2. Add required `version` and package-relative `outputs` fields to the brief contract.
3. State the immutable metadata rules, legal transition graph, blocked-state recovery policy, candidate discovery policy, safe metadata correction boundary, human approval gates, and no-auto-commit rule.
4. Add the lock contract, `ASSET_ROOT` resolution, pinned commit checks, and fixture synchronization behavior.
5. Add an approval table and blocked/recovery evidence format to the existing verification QA template; keep the authoritative package template in Assets only.
6. Mark the skill `tested` only after Tasks 4–6 pass against a real Assets checkout; update `last_exercised` with the actual date then.

**Completion criterion:** The skill tells an agent exactly how to discover, register, validate, block, and consume an asset package across both repositories without inventing a second source of truth.

### Task 8: Align public documentation and remove obsolete fixture-local claims

**Objective:** Prevent users or agents from treating this repository’s fixture copies as authoritative packages.

**Files:**
- Modify: `README.md`
- Modify: `WEB_SKILL_CATALOG.md`
- Modify: `MILESTONES.md`
- Modify: `CONTRIBUTING.md`
- Remove or stop maintaining: `fixtures/*/asset-brief.md` once sync owns materialization

**Steps:**
1. Document the Assets repository as the authoritative package store and this repository as the pipeline consumer.
2. Document the lock/sync lifecycle and `ASSET_ROOT` configuration without embedding a machine-local absolute path.
3. Change fixture language from “registered assets” to “materialized CI surface.”
4. Replace the old fixture-local registry contract and discovery instructions.
5. Update M2 wording: the separate Assets source and lock/sync proof become part of the delivery contract, but do not claim M2 complete until Blender-authored handoffs and existing explicit gates pass.
6. Keep public documentation neutral; do not add private repository URLs or studio names unless the maintainer explicitly approves publication.

**Completion criterion:** README, catalog, milestones, contribution guide, templates, and the skill all name one authoritative asset record and agree on how CI consumes it.

### Task 9: Run end-to-end verification and review the two-repo diff

**Objective:** Prove the system works with a pinned asset package rather than with local copies.

**Files:**
- Review: all files changed by Tasks 1–8 in both repositories

**Steps:**
1. From a clean production checkout, clone or check out Assets at the lock’s commit into the default `../Assets` location.
2. Run `npm ci --include=dev` if dependencies are not present.
3. Run `npm run test:assets-sync`.
4. Run `npm run assets:sync`.
5. Run `npm run assets:check`.
6. Run the existing validation chain: `npm run ci`.
7. Intentionally change the Assets checkout to a different commit; verify `npm run assets:check` fails clearly and does not accept the newer local version.
8. Remove one registered output in a disposable copy; verify sync/check fails before downstream validation runs.
9. Inspect a synced canonical/web package and its QA report to confirm the lock, version, paths, and evidence agree.
10. Run `git diff --check` in both repositories and verify no generated, temporary, or machine-local files are staged.

**Completion criterion:** The full chain is reproducible from the lock, fails closed on missing/mismatched production inputs, and preserves current GLB validation, budget, and smoke coverage.

## Files likely to change

### Production repository

- `assets.lock.json` — new pinned-consumer contract
- `scripts/sync-assets.mjs` — new source-to-fixture synchronizer
- `scripts/test-sync-assets.mjs` — new stdlib regression check
- `package.json` — sync/check/test scripts and CI prerequisite
- `skills/asset-manager/SKILL.md` — cross-repo authority and governance rules
- `templates/qa-report.md` — approvals/blocks/version evidence
- `README.md`, `WEB_SKILL_CATALOG.md`, `MILESTONES.md`, `CONTRIBUTING.md` — authoritative-source documentation
- `fixtures/**` — removed from Git and ignored after migration; sync is the only fixture writer

### Assets repository

- `README.md`
- `templates/asset-brief.md`
- `templates/qa-report.md`
- `assets/flower/**`
- `assets/static-prop/**`
- `assets/web-hero/**`

## Validation matrix

| Check | Proves |
|---|---|
| `npm run test:assets-sync` | Lock schema, output containment, commit mismatch, missing-output behavior |
| `npm run assets:sync` | Pinned assets replace the generated fixture tree |
| `npm run assets:check` | Source commit and fixture state match the lock without writes |
| `npm run ci:assets` | Validation, smoke, then budget gates operate on synchronized assets and current-run metrics |
| Deliberate commit mismatch | CI cannot silently consume an arbitrary local Assets revision |
| Deliberate missing output | Registered production asset fails before validation/smoke |
| Manual QA inspection | Version-linked artifact paths and human approvals are coherent |
| `git diff --check` in both repos | No malformed patch or whitespace error |

## Risks and deliberate tradeoffs

- **New repository dependency:** CI needs read access to Assets. Fail closed when unavailable; do not fall back to an unpinned local directory.
- **Single-commit v1 constraint:** A lock whose assets span multiple Assets commits should fail until a real multi-version need appears. This avoids a worktree manager or checkout cache prematurely.
- **Fixture copy cost:** Copying package outputs is deliberate. It is more portable than symlinks and less complex than a custom virtual filesystem.
- **No content hashes in v1:** Git commit plus exact output paths and QA evidence provide the first reproducibility boundary. Add hashes only for remote binary integrity, cache corruption, or a demonstrated false match.
- **No automatic commits:** Asset Manager writes only the minimal metadata/sync changes required by an explicit task; humans retain Git history and release authority.
- **Existing generated fixtures:** They remain `origin: generated`; migration does not erase the M2 requirement for real Blender-authored handoffs.

## Open questions that block execution, not planning

1. What is the Assets repository’s remote URL and CI read-access mechanism?
2. Should the Assets repository itself be public, private, or split between public metadata and private binaries?
3. Are `flower`, `static-prop`, and `web-hero` approved as the migration seed set?
4. Which CI provider will perform the pinned Assets checkout?

Implementation is complete only after the verification matrix passes and hosted CI checkout is configured; the local execution currently covers the pinned Assets repository and production checks.
