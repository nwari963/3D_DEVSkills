# 3D Web Skill Catalog Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Turn 3D_DEVSkills from a Blender-only department into a two-layer catalog (authoring + web delivery) without swallowing Blender into a mega-skill.

**Architecture:** Keep root `SKILL.md` as the Blender compatibility entry point. Add a focused web catalog (`skills/web-asset-delivery`, then `skills/web-product-viewer`) plus scripts that fail CI on real budgets. Same repo because the handoff is `canonical GLB → optimized web GLB → browser smoke`. Split repos only if web runtime/examples later outweigh authoring.

**Tech Stack:** glTF 2.0 / GLB, `@gltf-transform/cli`, glTF-Validator, Meshopt, KTX2/Basis, Three.js + WebGL2 (default custom scenes), `<model-viewer>` (simple viewer/AR only), Lighthouse CI. R3F later, only if the host app is already React.

**Source of production requirements:** ori-ai brief in @session:ori-ai/20260820_201513_ee81ba (2026-08-20). Locked M1 contract in `MILESTONES.md` stays: first operators = maintainer + Hermes; department-ready = human approvals + technical QA + reuse on two asset types.

---

## Current context

Repo root today:

```text
3D_DEVSkills/
├── PROJECT.md
├── README.md
├── SKILL.md          # 3d-asset-creation v1.3.0 — Blender only
├── MILESTONES.md     # M0 done, M1 locked, M2 catalog not started
├── CONTRIBUTING.md
└── LICENSE
```

Contract split (do not merge):

```text
Blender layer:
brief → references → modeling → surface → lookdev → source BLEND → canonical GLB

Web layer:
canonical GLB → optimize → validate → runtime load → accessibility → performance QA
```

Default v1 runtimes: **Three.js + WebGL2** (custom/hero/configurator) and **`<model-viewer>`** (simple portfolio/AR). Not in v1: Babylon, PlayCanvas, raw WebGL, WebGPU-only, R3F (until React host exists).

---

## Hard gates (copy into `profiles/web-defaults.yaml`)

| Profile | Optimized GLB | Visible tris | Draw calls | Material slots | Max texture |
|---|---:|---:|---:|---:|---:|
| Mobile/background | 1 MB | 25k | 4 | 2 | 1024² |
| Product/portfolio | 3 MB | 75k | 12 | 4 | 2048² |
| Desktop hero | 6 MB initial | 150k | 24 | 6 | 2048² |

Also: glTF Validator errors = fail; `extensionsRequired` must be supported by the chosen runtime; no 4K web textures; no unused clips/hidden high-poly; Meshopt geometry + KTX2 textures (ETC1S color, UASTC data maps); do not stack Draco + Meshopt on the same default asset.

Scene gates: poster before load, progress/error, WebGL2 failure message, keyboard-operable surrounding UI, reduced-motion path, no CLS from canvas, LCP must not wait on GLB.

Lighthouse CI: LCP ≤ 2.5s, CLS ≤ 0.10, INP ≤ 200ms, a11y ≥ 95, perf ≥ 90.

---

## v1 refuse list

No runtime abstraction over Three/Babylon/PlayCanvas/R3F. No custom renderer, Blender MCP/add-on, marketplace scraping, design system, physics, multiplayer, terrain, Gaussian splats, shader-node authoring, auto-LOD without visual review, giant JSON scene spec, full XR framework, per-framework component library, monorepo build before two workflows prove the need.

---

## Target tree after this plan

```text
3D_DEVSkills/
├── PROJECT.md
├── README.md
├── SKILL.md
├── MILESTONES.md
├── CONTRIBUTING.md
├── LICENSE
├── package.json
├── profiles/web-defaults.yaml
├── skills/
│   ├── web-asset-delivery/SKILL.md
│   └── web-product-viewer/SKILL.md
├── scripts/
│   ├── validate-gltf.mjs
│   ├── optimize-gltf.mjs
│   ├── check-budgets.mjs
│   └── smoke-viewer.mjs
├── templates/
│   ├── web-asset-brief.md
│   ├── qa-report.md
│   └── lighthouse-budget.json
├── examples/
│   ├── vanilla-three-viewer/
│   └── model-viewer-product/
├── fixtures/
│   ├── static-prop/          # koi or equivalent canonical GLB
│   └── web-hero/             # second asset type
└── references/
    ├── runtime-matrix.md
    ├── gltf-web-profile.md
    └── browser-support.md
```

Do **not** move root `SKILL.md` in this migration.

---

### Task 1: Lock the department split in docs

**Objective:** Make the two-layer contract official so later skills cannot collapse into a mega-skill.

**Files:**
- Modify: `PROJECT.md`
- Modify: `README.md`
- Modify: `MILESTONES.md`
- Modify: `CONTRIBUTING.md`

**Step 1:** In `PROJECT.md` §Current department contract, add a Web layer block after the Blender required-output line:

```md
- **Layer split:** Blender authors source BLEND + canonical uncompressed GLB. Web delivery optimizes, validates, loads, and QA-gates that GLB. Web does not replace Blender.
- **v1 web runtimes:** Three.js + WebGL2 (custom scenes); `<model-viewer>` (simple viewer/AR).
- **Next workflows:** `web-asset-delivery`, then `web-product-viewer`.
```

**Step 2:** In `README.md` Core workflow, append `→ web optimize → browser smoke`. List the new folders under Repository contents. Point web/hero work at `skills/web-asset-delivery/SKILL.md` once that file exists (link in Task 4).

**Step 3:** In `MILESTONES.md`, mark M2 as in progress with ordered catalog:

1. `web-asset-delivery` (this plan)
2. `web-product-viewer` (this plan)
3. static props (Blender family, reuse existing skill)
4. later: `web-three-scene`, `web-performance-qa`, characters, XR

Add M2 definition of done: both fixtures pass validate/optimize/budget/smoke/lighthouse.

**Step 4:** In `CONTRIBUTING.md` review checklist, add:

```md
- [ ] Web assets fail CI on validator errors and budget overruns, not only docs.
- [ ] New web skills declare status, version, last exercised date, runtimes, outputs, limitations.
- [ ] No new runtime (Babylon/PlayCanvas/R3F/WebGPU-only) without a recorded host-app reason.
```

**Step 5:** Commit

```bash
git add PROJECT.md README.md MILESTONES.md CONTRIBUTING.md
git commit -m "docs: lock Blender/web layer split and M2 catalog order"
```

---

### Task 2: Add budget profile and npm toolchain

**Objective:** Thresholds live in one YAML file; scripts enforce them.

**Files:**
- Create: `profiles/web-defaults.yaml`
- Create: `package.json`
- Create: `.gitignore` (if missing: `node_modules/`, `dist/`, `.lighthouseci/`)

**Step 1:** Write `profiles/web-defaults.yaml` with the table above plus:

```yaml
compression:
  geometry: meshopt
  textures: ktx2
  color: etc1s
  data_maps: uastc
  draco: compatibility-only
lighthouse:
  lcp_ms: 2500
  cls: 0.10
  inp_ms: 200
  accessibility: 95
  performance: 90
fail_on:
  - validator_error
  - missing_resource
  - unsupported_required_extension
  - budget
  - missing_default_scene
  - browser_load_failure
  - console_error
  - lighthouse_budget
```

**Step 2:** `package.json` scripts only (no workspace/monorepo):

```json
{
  "name": "3d-devskills",
  "private": true,
  "type": "module",
  "scripts": {
    "validate:assets": "node scripts/validate-gltf.mjs",
    "optimize:assets": "node scripts/optimize-gltf.mjs",
    "check:asset-budgets": "node scripts/check-budgets.mjs",
    "smoke:viewer": "node scripts/smoke-viewer.mjs",
    "lighthouse:ci": "lhci autorun --config=templates/lighthouse-budget.json"
  },
  "devDependencies": {
    "@gltf-transform/cli": "^4.2.0",
    "@gltf-transform/functions": "^4.2.0",
    "@gltf-transform/extensions": "^4.2.0",
    "gltf-validator": "^2.0.0-dev.3.10"
  }
}
```

Pin versions at install time to whatever resolves; do not add Three.js to root until Task 6 (keep it inside `examples/vanilla-three-viewer`).

**Step 3:** `npm install` in repo root. Expected: lockfile created, no app framework.

**Step 4:** Commit `package.json`, lockfile, profile, gitignore.

---

### Task 3: Scripts that fail closed

**Objective:** Validation, optimize, budget, smoke are commands — not prose.

**Files:**
- Create: `scripts/validate-gltf.mjs`
- Create: `scripts/optimize-gltf.mjs`
- Create: `scripts/check-budgets.mjs`
- Create: `scripts/smoke-viewer.mjs` (stub until Task 6; exit 1 if no example URL)

**Step 1:** `validate-gltf.mjs` — walk `fixtures/**/*.glb` plus any `--input`. Run `gltf-validator`. Exit 1 on errors. Print warnings; fail if `extensionsRequired` is non-empty unless listed in `profiles/web-defaults.yaml` as supported for that runtime.

**Step 2:** `optimize-gltf.mjs` — canonical in, web out:

```text
input:  fixtures/<name>/canonical.glb
output: fixtures/<name>/web.glb
```

Use glTF-Transform: weld → dedup → prune unused → meshopt compress → KTX2 (ETC1S color, UASTC normal/ORM) → keep names and default scene. Do not Draco-encode the default profile.

**Step 3:** `check-budgets.mjs` — read `web.glb` + optional metrics JSON from smoke. Compare file size, triangle count, material count against the selected profile (`--profile product|mobile|hero`). Fail with a one-line overrun per metric.

**Step 4:** Write a failing unit-style fixture test: a 10 MB dummy GLB (or a recorded oversize metric file) must make `check:asset-budgets` exit 1.

**Step 5:** Commit scripts.

---

### Task 4: Skill `web-asset-delivery`

**Objective:** Agent-facing workflow that turns a validated Blender GLB into a web-ready GLB.

**Files:**
- Create: `skills/web-asset-delivery/SKILL.md`
- Create: `templates/web-asset-brief.md`
- Create: `templates/qa-report.md`
- Create: `references/gltf-web-profile.md`

**Frontmatter (hardline description ≤ 60 chars):**

```yaml
---
name: web-asset-delivery
description: Optimize and validate a GLB for web delivery.
version: 0.1.0
author: NWARI + Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [gltf, glb, meshopt, ktx2, web]
    category: creative
    related_skills: [3d-asset-creation]
status: draft
last_exercised: null
supported_runtimes: [three, model-viewer]
required_outputs: [web.glb, preview, metrics, qa-report]
known_limitations: [no auto-LOD, no Draco+Meshopt stack]
---
```

**Body must include:** When to Use, intake (profile + runtime + whether material variants are consumed), procedure calling `npm run validate:assets|optimize:assets|check:asset-budgets`, Gate F-equivalent visual inspection of preview, completion report matching Blender skill tone.

**Do not** re-teach Blender modeling. Input is `canonical.glb` from the Blender layer.

**Step:** Link from root `README.md` and `SKILL.md` v1 boundary: “Web delivery is `skills/web-asset-delivery`, not this file.”

**Commit:** `feat: add web-asset-delivery skill and templates`

---

### Task 5: Two CI fixtures

**Objective:** Department-ready requires two asset types. Start with the existing koi (static prop) plus one web/hero stand-in.

**Files:**
- Create: `fixtures/static-prop/README.md`
- Create: `fixtures/web-hero/README.md`

**Step 1:** Place the already-validated koi GLB as `fixtures/static-prop/canonical.glb` (copy from wherever the M0 test lives; if missing, re-export from the koi BLEND using the existing skill — do not invent a new mesh).

**Step 2:** For `web-hero`, either a second real asset or a documented stand-in cube/hero card with PBR maps that exercises KTX2. Label stand-ins as `status: fixture-only` in the README until a real hero exists.

**Step 3:** Run:

```bash
npm run optimize:assets
npm run validate:assets
npm run check:asset-budgets -- --profile product
```

Expected: static-prop passes product or mobile profile; oversize hero fails until optimized.

**Step 4:** Commit binaries only if they are small enough for git; otherwise git-lfs or a release asset — record the choice in fixture README. Prefer keeping optimized `web.glb` under 3 MB so git stays viable.

---

### Task 6: Skill `web-product-viewer` + vanilla Three.js example

**Objective:** Prove the optimized GLB loads in a browser, not just on disk.

**Files:**
- Create: `skills/web-product-viewer/SKILL.md`
- Create: `examples/vanilla-three-viewer/index.html`
- Create: `examples/vanilla-three-viewer/main.js`
- Create: `examples/vanilla-three-viewer/package.json`
- Create: `templates/lighthouse-budget.json`
- Create: `references/runtime-matrix.md`
- Create: `references/browser-support.md`

**Viewer must include, nothing more:**

- GLB load (`GLTFLoader` + Meshopt decoder + `KTX2Loader`)
- poster before load
- progress + error + no-WebGL message
- orbit/zoom + reset camera
- accessible surrounding HTML controls (not canvas-only)
- `prefers-reduced-motion` disables auto-orbit
- runtime metrics (`renderer.info.render.calls`, triangles, frame time) written to `metrics.json`
- static image fallback
- IntersectionObserver pause when off-screen

**Do not** build a configurator, scroll-hijack, or XR in this example.

**`model-viewer`:** add `examples/model-viewer-product/index.html` as the simple/AR path only. Not a second first-class scene framework.

**Skill description ≤ 60 chars:** `Ship a web product viewer for an optimized GLB.`

**Smoke script:** serve the example, load the fixture `web.glb`, fail on console errors or missing default scene. Record runtime draw calls for `check-budgets`.

**Lighthouse:** `templates/lighthouse-budget.json` with the numbers in the hard-gates section. First run may fail — fix poster/LCP (don’t wait on GLB for first paint) before raising budgets.

**Commit:** `feat: add web-product-viewer and vanilla Three.js smoke example`

---

### Task 7: Exercise both fixtures end-to-end

**Objective:** M2/M4 proof: two asset types, real outputs, known failure modes.

**Step 1:** Run full chain on `static-prop` and `web-hero`.

**Step 2:** Fill `templates/qa-report.md` for each. Record `Opened for review: web.glb → vanilla-three-viewer`.

**Step 3:** Set `last_exercised` on both new skills to the run date. Status: `tested` if both pass; stay `draft` if either fails.

**Step 4:** Update `MILESTONES.md` M2 with pass/fail evidence paths. Do not mark department-ready until a human approves look and both types reuse the same scripts.

**Step 5:** Commit reports (markdown + metrics JSON), not screenshots dumps unless they are small previews.

---

### Task 8: Long-run hygiene (do now, so the catalog does not rot)

**Objective:** Evolution rules live in CONTRIBUTING, not tribal memory.

Add to `CONTRIBUTING.md`:

```md
## Catalog evolution

1. New workflow = new `skills/<name>/SKILL.md`. Do not grow root SKILL.md past Blender authoring.
2. A skill that only routes to siblings is forbidden.
3. Promote draft → tested after one real fixture; → department-ready after two asset types + human gate + CI green.
4. If a script and a skill disagree, the script wins; patch the skill the same PR.
5. Split the web tree into its own repo only when examples + runtime + release cadence outweigh authoring.
```

Add `references/runtime-matrix.md` rows: Three.js, model-viewer, R3F (later), Babylon (out), PlayCanvas (out), raw WebGL (out), WebGPU (later enhancement).

Commit: `docs: catalog evolution and runtime matrix`

---

## Files likely to change

| Path | Why |
|---|---|
| `PROJECT.md`, `README.md`, `MILESTONES.md`, `CONTRIBUTING.md` | Contract + catalog |
| `SKILL.md` | One-line pointer to web skills; do not relocate |
| `profiles/web-defaults.yaml` | Hard gates |
| `package.json` | Tooling |
| `skills/web-asset-delivery/SKILL.md` | Workflow 1 |
| `skills/web-product-viewer/SKILL.md` | Workflow 2 |
| `scripts/*.mjs` | Failing checks |
| `examples/vanilla-three-viewer/` | Smoke target |
| `examples/model-viewer-product/` | Simple/AR path |
| `fixtures/*` | Two-type reuse |
| `templates/*`, `references/*` | Briefs, budgets, matrix |

---

## Tests / validation

```bash
npm run optimize:assets
npm run validate:assets
npm run check:asset-budgets -- --profile product
npm run smoke:viewer
npm run lighthouse:ci
```

All five must be green on `fixtures/static-prop` before calling Workflow 1 done. Workflow 2 done when smoke + Lighthouse pass on the vanilla viewer with that same GLB.

---

## Risks and open questions

- **KTX2 encoder on macOS:** `@gltf-transform/cli` may need a `toktx` binary from KTX-Software. If install is heavy, ship Meshopt-only first and document KTX2 as the next compression gate — do not fake GPU-memory wins with WebP.
- **Koi GLB location:** M0 claimed a 25,792-byte GLB; it is not in this repo yet. Find it or re-export; do not commit an unrelated mesh as “the koi.”
- **Git vs binary size:** hero fixtures can blow the repo. Cap committed `web.glb` at the product 3 MB gate; keep canonical BLEND outside git if needed.
- **Lighthouse in CI without a URL:** use a local static server in `smoke-viewer.mjs`; don’t require a public deploy for v1.
- **R3F:** deferred. Revisit only when a real React host (studio site, Nowhere Labs, etc.) needs it.
- **XR:** capability layer later; never the only path.

---

## Out of scope (this plan)

Configurator URL-state, scroll-driven heroes, WebXR sessions, LOD generation, R3F examples, Babylon/PlayCanvas, Blender MCP, moving root `SKILL.md`.
