# Production Requirements — 3D Web Delivery

**Source:** ori-ai
**Status:** M2 decision contract
**Last updated:** 2026-08-21

## Scope

This is the web delivery contract downstream of `3d-asset-creation`.
Blender owns authoring and the canonical GLB. This layer owns optimization,
runtime loading, browser fallback, accessibility, and performance QA.

## Runtime contract

| Runtime | M2 status | Minimum contract |
|---|---|---|
| Three.js | **Required** | r164 (`three@0.164.0` fixture baseline), WebGL2, `GLTFLoader`, Meshopt decoder, `KTX2Loader` |
| `<model-viewer>` | Optional v1 path | Simple viewer/AR only; not an M2 CI gate until a runnable example is committed and its version is pinned |
| React Three Fiber | Deferred | Host React application required; not a v1/M2 runtime |
| Babylon.js, PlayCanvas, raw WebGL, WebGPU-only | Out of scope | Add only with a recorded host-application requirement |

The Three.js version is a tested floor, not permission to silently upgrade. A
runtime dependency update requires the fixture smoke test to pass again.

## Web-ready GLB

The release sequence is:

```text
source.blend + source bpy
→ canonical.glb
→ validated canonical.glb
→ optimized web.glb
→ browser smoke test
→ QA report
```

A web-ready asset must have:

- glTF 2.0 / GLB format;
- one default scene;
- no missing buffers, images, materials, or animations;
- no external URI dependencies in the single-file profile;
- stable names, transforms, meters-scale units, useful origin, and documented axes;
- supported `extensionsRequired` for the selected runtime;
- zero glTF Validator errors;
- all warnings either fixed or recorded with a reason;
- successful browser load and visible review preview;
- passing size, triangle, material, texture, and runtime draw-call budgets.

## Asset budgets

| Profile | Optimized GLB | Visible triangles | Draw calls | Material slots | Max texture |
|---|---:|---:|---:|---:|---:|
| Mobile/background | 1 MB | 25k | 4 | 2 | 1024² |
| Product/portfolio | 3 MB | 75k | 12 | 4 | 2048² |
| Desktop hero | 6 MB initial | 150k | 24 | 6 | 2048² |

Overrides require a named reason and measured evidence in the QA report.

## Compression

- Geometry default: Meshopt.
- Texture default: KTX2/Basis Universal.
- Color/base-color maps: ETC1S when transfer size dominates.
- Normal/roughness/metallic maps: UASTC when quality matters.
- Draco: compatibility profile only; never stack Draco and Meshopt in the default asset.
- WebP: local/development fallback for transfer size only. It does **not** satisfy GPU-memory goals.

KTX2 is a production requirement for textured release fixtures. Install the
Khronos `ktx` binary in the development/CI environment; do not silently call a
WebP build production-complete when KTX2 was required.

If the KTX2 encoder is unavailable, optimization may fall back to WebP only for
local iteration and must mark the QA result `conditional`. CI release checks
must fail or explicitly select a non-memory-constrained fallback profile.

At runtime, `KTX2Loader` is the supported path. If KTX2 initialization or
transcoding fails, show the poster/static image and an accessible error. Do not
add a second dynamic GLB fallback in M2.

## Browser and accessibility gates

Every viewer must provide:

- poster before model load;
- visible loading and error states;
- static image/text fallback when WebGL2 or asset loading fails;
- real HTML controls outside the canvas;
- keyboard-operable controls and focus order;
- descriptive alternative text or adjacent equivalent copy;
- reduced-motion behavior via `prefers-reduced-motion`;
- rendering paused while off-screen;
- no console errors or failed asset requests.

Lighthouse targets:

```text
LCP ≤ 2500 ms
CLS ≤ 0.10
INP target ≤ 200 ms
Accessibility ≥ 95
Performance ≥ 90
Best practices ≥ 90
```

These are CI regression gates. Lighthouse is not a substitute for field Web
Vitals, but it is required before an M2 workflow is called green.

## CI contract

The consumer-side `npm run ci` must fail closed in this order:

```text
assets:sync
→ validate:assets
→ smoke:viewer
→ check:asset-budgets
→ lighthouse:ci
```

Web optimization and publishing happen in the authoritative Assets repository
before its commit is pinned. The production repository validates the pinned
`exports/web.glb`; it does not rewrite `fixtures/<slug>/web.glb`.

Fail on:

- validator error;
- missing resource or default scene;
- unsupported required extension;
- size, triangle, material, texture, or draw-call budget failure;
- browser load failure;
- console error;
- Lighthouse budget failure.

Accessibility, performance, and best-practice Lighthouse assertions must be
errors, not warnings.

## Blender handoff gate for M2

Yes: the Blender → canonical GLB → web pipeline must be exercised before M2
closes. Script-generated GLBs prove the web scripts only; they do not prove the
department handoff.

Minimum evidence:

- one Blender-authored static-prop fixture;
- one Blender-authored web/hero fixture;
- source `.blend` and deterministic `bpy` source for each;
- canonical GLB for each;
- optimized web GLB, metrics, preview, and QA report for each;
- clean-scene/import or browser round-trip evidence.

Do not recreate the missing koi solely to satisfy history. Treat it as
unavailable historical evidence and use the current fixtures as the canonical
M2 proof, updating the milestone note accordingly.

## M2 closure decision

M2 is **not closed** by script-generated fixtures alone. Close it after:

1. the two Blender-authored handoffs pass;
2. KTX2 is exercised on the textured fixture or the result is explicitly marked
   conditional and M2 remains open for the texture-memory gate;
3. `npm run ci` includes the Lighthouse stage and fails on the thresholds above;
4. the QA reports link every BLEND, GLB, preview, metrics file, and test result
   to the same fixture version.

No configurator, scroll-driven hero, R3F scene, XR implementation, custom
renderer, physics, or automatic LOD system is required for M2.
