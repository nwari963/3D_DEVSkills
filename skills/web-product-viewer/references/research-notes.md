# Web 3D Runtime — Research Notes

Research date: 2026-08-21. Sources:

- [<model-viewer>](https://modelviewer.dev/): interactive web/AR 3D and browser-support baseline; WebXR requirements remain feature-specific.
- [Intersection Observer API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API): asynchronously observes viewport intersection without main-thread polling loops.
- [prefers-reduced-motion — MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion): detects a user request to remove, reduce, or replace non-essential motion.

Use browser inspection and real runtime metrics; an asset validator cannot prove viewer accessibility or performance.

## Promoted loading rule

`<model-viewer>` documents `reveal="manual"` as hidden until `dismissPoster()` and
its loading example uses a poster-slot button to invoke it. For optional or below-fold
viewers, defer reveal and lazy loading behind an accessible user action; retain the
poster/error fallback. Source: [Loading — model-viewer](https://modelviewer.dev/docs/#loading), accessed 2026-08-21.

## Promoted resolution rule

WebGL limits and performance vary by client, while Three.js exposes renderer capability
and drawing-buffer controls. For Three.js only, treat pixel ratio as a tested budget cap
rather than automatically mirroring high-DPI device ratio. Sources:
[WebGL best practices — MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [WebGLRenderer — Three.js](https://threejs.org/docs/pages/WebGLRenderer.html), accessed 2026-08-21.

## Promoted animated-GLB rule

Blender’s glTF exporter has animation filtering and optimization controls; Three.js
GLTFLoader exposes exported clips as an `AnimationClip` array. For animated web/AR
assets, export named actions and play the chosen clip with `AnimationMixer`, then inspect
clip names, durations, rest pose, and loop continuity in the browser. Sources:
[glTF 2.0 — Blender Manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) and [GLTFLoader — Three.js](https://threejs.org/docs/pages/GLTFLoader.html), accessed 2026-08-21.
