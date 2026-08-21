---
name: web-3d-runtime-expert
description: Build accessible, performant web 3D viewers.
version: 0.1.3
status: researched-not-exercised
last_exercised: none
supported_runtimes: [WebGL2, model-viewer, Three.js]
required_outputs: [viewer, poster-fallback, browser-smoke, accessibility-check, performance-report]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [webgl, threejs, model-viewer, accessibility, performance, webxr]
---

# Web 3D Runtime Expert

Use after `web-asset-delivery-expert` has produced a validated web asset. Own browser
presentation, interaction, accessibility, and performance—not Blender export or source
modeling.

## When to Use

Use for product viewers, portfolio 3D, configurators, web heroes, and optional AR.
Do not use for a static image, source asset repair, or a GLB that has not passed delivery
QA.

## Choose the smallest runtime

| Need | Default |
|---|---|
| Simple viewer or AR | `<model-viewer>` |
| Bespoke scene, shader, or interaction | Three.js + WebGL2 |
| Existing React application | React Three Fiber only if already installed |

Do not add a custom renderer, Babylon, PlayCanvas, or WebGPU path without a target that
cannot be met by these defaults.

## Runtime contract

Before implementation, record the asset URL, poster/fallback, chosen runtime, target
browsers, camera behavior, interaction controls, load/error state, motion policy, and
performance budget. Configurators also require stable node/material names, HTML controls,
state outside the scene graph, camera reset, and shareable URL state.

For animated web/AR assets, make named glTF clips the contract: explicitly select the
intended Blender actions, sample only when required, optimize duplicate keys, and start
loop clips at frame 0. In Three.js, select the named `gltf.animations` clip through one
`AnimationMixer`; do not recreate authored motion with ad hoc transform loops.

## Required behavior

- A poster or static fallback appears before 3D is usable and on load failure.
- Optional or below-fold `<model-viewer>` embeds use `loading="lazy"` and
  `reveal="manual"` behind an accessible poster CTA; call `dismissPoster()` only on
  keyboard or pointer activation. A primary in-view viewer may use `loading="auto"`.
- Controls are keyboard-operable and labelled; focus order and reset-view control work.
- AR/WebXR is user-triggered and feature-detected; unsupported devices retain a useful
  2D or inline 3D fallback.
- DOM owns scrolling; canvas observes it. Pause or reduce rendering off-screen with
  IntersectionObserver.
- Honor `prefers-reduced-motion`: remove non-essential camera/object motion.
- Load errors and long loads have a visible, escapable state; console errors fail QA.

## Performance gate

Target LCP ≤2.5s, CLS ≤0.10, INP ≤200ms, Lighthouse accessibility ≥95, and performance
≥90 where the deployed test environment permits measurement. Keep 3D off the LCP path
when a poster can carry first paint. Cap continuous render loops and avoid rendering when
not visible. For Three.js, make drawing-buffer resolution an explicit tested budget:
`renderer.setPixelRatio(Math.min(window.devicePixelRatio, targetPixelRatioCap))`, resize
from logical CSS dimensions, and retain the selected cap plus sharpness/frame-time result.

## QA

```text
- validated active GLB loads in target browsers
- poster, loading, error, and reduced-motion states are visible and non-trapping
- keyboard controls and camera reset work
- AR is feature-gated with fallback
- browser console is clean
- Three.js drawing-buffer cap is reported with visual sharpness and performance evidence
- animated assets expose requested clip names/durations and pass loop-boundary playback QA
- browser view is visibly inspected
- performance/accessibility evidence is retained when measurable
```

## Research and promotion

Use the shared router and inbox. Promote only official-source, human-reviewed findings.

## Completion report

```text
Runtime: [model-viewer / Three.js]
Asset variant: [id/path]
Fallback and controls: [result]
Accessibility: [keyboard/reduced-motion result]
Performance: [metrics or measurement limitation]
Browser QA: [console + visual inspection]
Known limitations: [exact]
```

## Known limitations

Browser/device capabilities vary, especially AR. `<model-viewer>` is not a general scene
engine; Three.js is not an excuse to recreate a renderer.

## Evidence

See `references/research-notes.md`.
