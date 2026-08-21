---
name: web-asset-delivery
description: Optimize and validate a GLB for web delivery.
version: 0.1.0
author: NWARI + Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [gltf, glb, meshopt, ktx2, web, optimization]
    category: creative
    related_skills: [3d-asset-creation]
status: draft
last_exercised: null
supported_runtimes: [three, model-viewer]
required_outputs: [web.glb, preview, metrics, qa-report]
known_limitations: [no auto-LOD, no KTX2 in v1, no Draco+Meshopt stack]
---

# Web Asset Delivery

## When to Use

Use when a canonical GLB from the Blender asset-creation workflow needs to ship on the web.

Do not use for Blender authoring — that is `3d-asset-creation`. This skill starts where the Blender layer ends: at the canonical GLB.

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

Run `npm run validate:assets` on `fixtures/<name>/canonical.glb`.

Fail on: validator errors, unsupported `extensionsRequired`, missing default scene.

Record warnings in the brief.

### 3. Optimize

Run `npm run optimize:assets` on the canonical GLB.

Output: `fixtures/<name>/web.glb`.

Pipeline: weld → dedup → prune → Meshopt compress → quantize.

KTX2 is deferred to M3. If `toktx` is on PATH, document the attempt; otherwise ship Meshopt-only and note it in the QA report.

### 4. Check budgets

Run `npm run check:asset-budgets -- --input fixtures/<name>/web.glb --profile <chosen>`.

Fail on any budget overrun. Record the delta.

### 5. Smoke test

Run `npm run smoke:viewer -- --fixture fixtures/<name>/web.glb`.

Open the served page. Verify:
- GLB loads without console errors
- Poster is visible before load
- Orbit/zoom work
- Reset camera works
- No layout shift from canvas insertion

### 6. Write the QA report

Fill `templates/qa-report.md` for the asset. Record all metrics, pass/fail per gate, and any deliberate simplifications.

### 7. Update the brief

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
Validator: [pass/fail]
Budget: [pass/fail]
Smoke: [pass/fail]
Known simplifications: [list or "none"]
```

## Pitfalls

- **KTX2 is not in v1.** If the optimizer cannot find `toktx`, the output is Meshopt-only. Document this — it is a known limitation, not a failure.
- **Do not stack Draco and Meshopt.** Pick one. Meshopt is the default; Draco is a compatibility fallback.
- **Triangle count is approximate.** The budget script sums index buffer elements / 3. Runtime draw calls may differ due to batching. Use the smoke test for runtime metrics.
- **The canonical GLB must exist.** This skill has no Blender integration. If there is no `canonical.glb`, run `3d-asset-creation` first.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- Extension support: `references/gltf-web-profile.md`
- Browser support: `references/browser-support.md`
