---
name: web-product-viewer
description: Ship a web product viewer for an optimized GLB.
version: 1.1.0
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
known_limitations: [no configurator, no scroll-driven hero, no WebXR in v1]
---

# Web Product Viewer

## When to Use

Use when an optimized GLB from `web-asset-delivery` needs a runnable browser proof that it loads, renders, and meets accessibility and performance gates.

Do not use for a full product configurator, scroll-driven hero, or WebXR experience — those are later milestones.

Choose the smallest runtime: use `<model-viewer>` for a simple viewer or AR,
Three.js for bespoke scenes or interactions, and React Three Fiber only inside an
existing React host. Optional or below-fold `<model-viewer>` embeds use
`loading="lazy"` and `reveal="manual"` behind a keyboard-operable poster action.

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

For Three.js, cap drawing-buffer resolution with
`renderer.setPixelRatio(Math.min(window.devicePixelRatio, targetPixelRatioCap))`
and record the tested cap. For animated assets, select named exported clips from
`gltf.animations` through one `AnimationMixer`; verify clip names, durations, and
loop boundaries rather than recreating authored motion with transform loops.

### 4. Run Lighthouse

```bash
npm run lighthouse:ci
```

Target: LCP ≤ 2.5s, CLS ≤ 0.10, Lighthouse TBT ≤ 200ms,
accessibility ≥ 95, performance ≥ 90, and best practices ≥ 90. These
assertions fail CI. INP ≤ 200ms remains a field target because Lighthouse
cannot produce INP without real user interaction data.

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
- **The smoke test checks every `fixtures/*/web.glb` by default.** Use
  `--fixture fixtures/<name>/web.glb` only for a focused local run.

## References

- Budget thresholds: `profiles/web-defaults.yaml`
- Runtime matrix: `references/runtime-matrix.md`
- Lighthouse config: `templates/lighthouse-budget.json`
