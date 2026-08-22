---
name: web-asset-delivery
description: Optimize and validate a GLB for web delivery.
version: 1.0.0
author: NWARI + Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [gltf, glb, meshopt, ktx2, web, optimization]
    category: creative
    related_skills: [3d-asset-creation]
status: tested
last_exercised: 2026-08-21
supported_runtimes: [three, model-viewer]
required_outputs: [web.glb, transient smoke metrics, qa-report]
known_limitations: [no auto-LOD, KTX2 requires external ktx binary, not both Draco+Meshopt]
---

# Web Asset Delivery

## When to Use

Use when a pinned canonical GLB in the Assets repository needs to be validated for web delivery.

Do not use for Blender authoring — that is `3d-asset-creation`. Asset optimization and publishing happen in the authoritative Assets package; this skill validates the pinned consumer outputs.

## Profile routing

The profile controls the hard budget gates. Ask:

1. **Target platform:** mobile, product/portfolio, or desktop hero?
2. **Runtime:** Three.js (custom scene) or `<model-viewer>` (simple viewer/AR)?
3. **Texture overrides:** any textures already ≤ 1024²? (if yes, KTX2 re-encode may not be needed)

| Profile | Max GLB | Max tris | Max mats | Max tex |
|---|---|---|---|---|
| mobile | 1 MB | 25k | 2 | 1024² |
| product | 3 MB | 75k | 4 | 2048² |
| hero | 6 MB | 150k | 6 | 2048² |

Default: **product**.

## Procedure

### 1. Start with compact intake

Ask the first group as one concise batch, maximum three questions:

1. Which profile? (mobile / product / hero)
2. Which runtime? (three / model-viewer / both)
3. Are there texture overrides? (any textures already ≤ 1024²?)

### 2. Validate the canonical GLB

Run `npm run assets:check`, then `npm run validate:assets` on the synchronized `fixtures/<name>/canonical.glb`.

Fail on validator errors, unsupported `extensionsRequired`, or a missing default
scene. Retain the validator result and re-import the canonical GLB into a clean
Blender scene to inspect transforms, axes, materials, UVs, and animations.

Record warnings in the brief.

### 3. Confirm the published web export

The authoritative Assets package must already contain `exports/web.glb`.
The production repository does not rewrite `fixtures/<name>/web.glb`; sync copies
the pinned export for verification.

**Texture compression:**

- **Preferred (profile default):** KTX2 (ETC1S color, UASTC normal/ORM)  
  Requires `ktx` binary from Khronos KTX-Software (no Homebrew formula).  
  Install from https://github.com/KhronosGroup/KTX-Software/releases

- **Fallback when `ktx` absent:** WebP  
  Cuts transfer size but **NOT GPU memory** (~1.4 MB VRAM per 512² texture unchanged).  
  Output includes warning: `NOTE: ktx binary not found — falling back to WebP for textures.`  
  Do not report WebP builds as satisfying texture-memory budgets.

If `ktx` is on PATH, the optimizer will use it automatically.

### 4. Check budgets

Run smoke first, then `npm run check:asset-budgets -- --input fixtures/<name>/web.glb --profile <chosen> --metrics-dir .cache/asset-metrics`.

With no `--input` it checks every `fixtures/*/web.glb`. It also enforces runtime
draw calls from `.cache/asset-metrics/` when the smoke test has produced them, so run the
smoke gate before treating a budget pass as complete.

Fail on any budget overrun. Record the delta.

### 5. Smoke test

Run `npm run smoke:viewer -- --fixture fixtures/<name>/web.glb --profile <chosen> --metrics-dir .cache/asset-metrics`.

This is an automated pass/fail gate in headless Chromium. It fails on load
errors, console errors, failed requests, missing resources, zero draw calls, or
draw calls over budget, and writes transient metrics to `.cache/asset-metrics/`.

Use `--headed` to watch it and confirm visual sanity yourself.

### 6. Run the whole chain

```bash
npm run ci
```

Runs validator regression → optimize → validate → smoke → budgets → Lighthouse
and stops at the first failure.

### 7. Write the QA report and review page

Fill `templates/qa-report.md` for the asset. Record all metrics, pass/fail per gate,
source/export lineage, visual inspection, and deliberate simplifications.

Then run:

```bash
npm run review:generate
```

Open `fixtures/<name>/review.html` in Hermes preview. The page is generated from
`qa-report.md`, `metrics.json`, previews, and artifact links; those files remain the
source of truth.

### 8. Update the brief

Fill `templates/web-asset-brief.md` with the final decisions and open questions.

## Completion report

```text
Asset: [name]
Profile: [mobile | product | hero]
Runtime: [three | model-viewer]
Status: [pass | fail | conditional]
Optimized GLB: fixtures/<name>/web.glb  ([size] KB)
Triangles: [count]  (limit: [limit])
Materials: [count]  (limit: [limit])
Draw calls: [count]  (limit: [limit])
Validator: [pass/fail]
Budget: [pass/fail]
Smoke: [pass/fail]
Known simplifications: [list or "none"]
```

## Pitfalls

- **KTX2 needs the external `ktx` binary.** Assets-side publishing shells out to
  Khronos KTX-Software; there is no Homebrew formula, so install it from
  https://github.com/KhronosGroup/KTX-Software/releases. Record a WebP fallback
  explicitly when the binary is absent.
- **WebP is not a KTX2 substitute.** It reduces transfer size but leaves GPU
  memory untouched — a 512² texture still costs ~1.4 MB VRAM either way. Do not
  report a WebP build as satisfying the profile's texture budget.
- **Do not stack Draco and Meshopt.** Pick one. Meshopt is the default; Draco is a compatibility fallback.
- **Triangle count is approximate.** The budget script sums index buffer elements / 3. Runtime draw calls may differ due to batching. Use the smoke test for runtime metrics.
- **The canonical GLB must exist.** This skill has no Blender integration. If there is no `canonical.glb`, run `3d-asset-creation` first.
- **Texture dimensions come from image headers, not the URI.** Images embedded
  in the GLB binary chunk have no `uri`, so a URI-based check silently reports
  0 and the texture budget never fires. `check-budgets.mjs` parses PNG/WebP/KTX2
  headers directly and fails closed on any image it cannot measure.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- Extension support: `references/gltf-web-profile.md`
- Browser support: `references/browser-support.md`
- KTX2/TX install guide: `CONTRIBUTING.md#installing-ktx2-support`
- Texture header parsing: `references/glb-embedded-texture-dims.md`
