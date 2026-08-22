---
name: web-product-viewer
description: Ship a web product viewer for an optimized GLB.
version: 1.0.0
author: NWARI + Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [three.js, glb, viewer, web, accessibility]
    category: creative
    related_skills: [web-asset-delivery, 3d-asset-creation]
status: tested
last_exercised: 2026-08-21
supported_runtimes: [three]
required_outputs: [viewer example, smoke test, transient runtime metrics]
known_limitations: [no configurator, no scroll-driven hero, no WebXR in v1, Lighthouse not yet wired]
---

# Web Product Viewer

## When to Use

Use when an optimized GLB from `web-asset-delivery` needs a runnable browser proof that it loads, renders, and meets accessibility and performance gates.

Do not use for a full product configurator, scroll-driven hero, or WebXR experience — those are later milestones.

## Procedure

### 1. Ensure the fixture GLB exists

The viewer expects `fixtures/<name>/web.glb` to be present. If it is not, run `web-asset-delivery` first.

### 2. Serve the viewer

```bash
npm run smoke:viewer -- --fixture fixtures/<name>/web.glb --profile product
```

This is a pass/fail gate, not a manual check. It launches headless Chromium,
serves the viewer and a vendored copy of Three.js from an ephemeral local
server (no CDN, so it works offline), and exits non-zero on any failure.

Add `--headed` to watch it run in a real window.

### 3. Verify the viewer passes the gate

The viewer must include, in order of priority:

1. **Poster image** visible before the GLB loads
2. **Progress indicator** during load
3. **Error state** if the GLB fails to load (console error message)
4. **Orbit + zoom** controls (mouse/touch)
5. **Reset camera** button
6. **Accessible surrounding HTML** — controls are real buttons, not canvas-only
7. **Reduced-motion path** — auto-orbit disabled when `prefers-reduced-motion: reduce`
8. **Runtime metrics** — `renderer.info.render.calls`, triangle count, and frame time logged to `.cache/asset-metrics/<slug>/metrics.json`
9. **Static image fallback** — if WebGL2 is unavailable, show the poster and a text message
10. **IntersectionObserver** — pause rendering when the canvas is off-screen

### 4. Run Lighthouse

```bash
npm run lighthouse:ci
```

Target: LCP ≤ 2.5s, CLS ≤ 0.10, INP ≤ 200ms, a11y ≥ 95, perf ≥ 90.

Lighthouse is a regression gate, not field truth. Fix poster/LCP issues (don't wait on GLB for first paint) before raising budgets.

### 5. Record results

Fill `templates/qa-report.md` with the runtime metrics from the smoke test.

## Pitfalls

- **Do not build a configurator in v1.** URL-state, material switching, and part selection are a later milestone.
- **Do not hijack scroll.** The DOM owns scroll; the canvas observes it.
- **Do not make AR the only experience.** `<model-viewer>` is a side example, not a first-class framework in v1.
- **Do not add R3F until there is a React host.** Three.js is the v1 default.
- **Do not load Three.js from a CDN in the smoke path.** The gate serves a
  vendored copy from `node_modules`; a CDN import makes CI fail on a slow or
  offline network rather than on a real defect.
- **A stale GLB copy in the example dir causes false passes.** The smoke test
  always overwrites and then removes its served copy — do not commit one.
- **The smoke test only checks `--fixture` or the first fixture found.** Without
  an explicit `--fixture`, it will check all `fixtures/*/web.glb` but a broken
  second fixture would still ship. For production releases, explicitly pass
  `--fixture fixtures/<name>/web.glb` for each asset under test.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- Runtime matrix: `references/runtime-matrix.md`
- Lighthouse config: `templates/lighthouse-budget.json`
