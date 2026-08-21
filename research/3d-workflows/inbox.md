# 3D Production Research Inbox

This append-only queue holds evidence-backed candidate improvements for `SKILL.md`. A candidate is only a recommendation until a human verifies its cited source and marks it `promoted` or `rejected`.

## Review Hook

At the next interactive review, handle each `— hold` candidate one at a time: **promote**, **hold**, or **reject**. Only a promoted candidate may change `SKILL.md`; record every decision and one-line reason here.

## Candidates

## Run — Construction — 2026-08-20

### Keep repeated construction instanced until a real-mesh boundary — promoted
- Problem: Repeated modules made as joined or duplicated meshes inflate edit and evaluation cost, making layout revisions slower; converting instances too early also loses shared geometry efficiency.
- Target / stage: Modular environment and game prop / geometry and delivery QA.
- Smallest method: In a Geometry Nodes modifier, source the module object or collection with `As Instance` enabled; keep the repeated layout instanced. Insert `Realize Instances` only at the boundary where an operation needs independently editable geometry, then validate the evaluated output.
- Tradeoffs: Instances share geometry and can improve large repeated layouts; individual per-instance edits require realization, and realizing many complex instances can make performance much worse. This adds a node graph and may require a real-mesh boundary for downstream compatibility.
- Validation: Compare evaluated instance count and scene responsiveness before and after; inspect the realized output for module count, dimensions, materials, UVs, and triangle count; re-import any required export into a clean scene.
- Evidence: [Geometry Input Node](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/geometry/geometry_input.html), [Geometry to Instance Node](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/geometry/geometry_to_instance.html), and [Realize Instances Node](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances/realize_instances.html) — accessed 2026-08-20
- Proposed skill change: For repeated or parameterized assets, use Geometry Nodes object or collection inputs as instances; keep them instanced through layout and realize only where an operation or export needs real mesh data. Validate both evaluated instance count and the realized delivery mesh.
- Review: promoted 2026-08-20 — accepted as a conditional rule for repeated/parameterized assets only.

## Run — Surface — 2026-08-20

### Choose UDIMs only when surface importance needs multiple texture resolutions — promoted
- Problem: A single 0–1 texture gives one resolution to the entire mesh, so large high-importance areas can lack detail while smaller areas waste texture resolution.
- Target / stage: Product/hero render and game prop / surface planning and lookdev.
- Smallest method: Keep the default single 0–1 layout for ordinary assets. Use UDIM tiles only when the mesh has materially different surface-importance or resolution needs; assign the high-detail area a larger tile and lower-importance areas smaller tiles, then record the tile set with the material delivery.
- Tradeoffs: UDIMs improve allocation of texture resolution but add image files, tile management, and downstream compatibility requirements. Blender documents a multi-texture workflow and notes that existing textures cannot be directly added to a tile without file replacement or external editing.
- Validation: Render the hero camera at the intended viewing distance and inspect the highest-detail areas for adequate texel detail; verify tile indices, image files, material assignments, and clean-scene import of the required delivery format.
- Evidence: [UDIMs — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/meshes/uv/workflows/udims.html) — accessed 2026-08-20
- Proposed skill change: Keep one 0–1 UV layout as the default. Choose UDIMs only when one texture cannot give adequate resolution to high-importance areas without wasting resolution elsewhere; record tile indices, texture resolutions, and downstream support in the delivery QA.
- Review: promoted 2026-08-20 — accepted as a conditional rule; keep 0–1 UVs as the default.

### Make the bake target explicit before every Cycles bake — promoted
- Problem: A bake needs a UV map and an active Image Texture node with an image, or a Color Attribute, as its target; an unset or wrong active target can produce a failed or misdirected bake instead of the intended map.
- Target / stage: Game prop / surface and delivery QA.
- Smallest method: Before baking, verify the low-poly mesh has the required UV map, create or select the destination image, make its Image Texture node active in the material, and bake only the requested map. Treat the destination image as an explicit named input, not an implicit scene default.
- Tradeoffs: The checklist adds a small setup gate and named image management, but prevents re-bakes caused by missing UVs or writing to the wrong image. Bake quality and render time still follow Cycles sample and bounce settings.
- Validation: Confirm the UV map and active bake target before execution; after baking, verify the destination image contains non-empty expected pixels and inspect the normal/AO result on the low-poly asset under the intended material and lighting.
- Evidence: [Render Baking — Blender Manual](https://docs.blender.org/manual/en/latest/render/cycles/baking.html) — accessed 2026-08-20
- Proposed skill change: Before any bake, verify the mesh has the required UV map and an explicit active Image Texture node with a destination image (or Color Attribute); after baking, inspect the written map on the low-poly asset and report the target image and bake settings.
- Review: promoted 2026-08-20 — accepted as a conditional bake-setup rule.

## Run — Review/render — 2026-08-20

### Treat Eevee post effects as a Combined-pass or compositor decision — promoted
- Problem: Eevee does not render depth of field or motion blur into passes other than Combined. A compositor built from separate passes can therefore produce a mismatched or flat result; post-process vector blur can also show 2D occlusion artifacts.
- Target / stage: Product/hero render and film/VFX / lookdev and compositing.
- Smallest method: Before rendering, choose either native Eevee effects in the Combined pass, or a post path with Combined plus Depth and Vector passes. For the post path, disable native motion blur when the Vector pass is required, use Defocus for depth of field and Vector Blur for motion blur, and split render layers when foreground/background overlap creates artifacts.
- Tradeoffs: Compositor effects are faster to retune and preserve pass-level control, but require extra passes and node setup; 2D blur lacks unseen 3D information and may produce edge or occlusion artifacts. Layer splitting improves those cases at the cost of additional render setup and output.
- Validation: Render a test frame containing clear foreground/background depth and motion; verify Depth and Vector passes are non-empty, compare the compositor result with the intended Combined render, and inspect moving edges and occlusions. If artifacts remain, test separate foreground/background render layers.
- Evidence: [Passes — Blender Manual](https://docs.blender.org/manual/en/latest/render/layers/passes.html), [Defocus Node — Blender Manual](https://docs.blender.org/manual/en/latest/compositing/types/filter/blur/defocus.html), and [Vector Blur Node — Blender Manual](https://docs.blender.org/manual/en/latest/compositing/types/filter/vector_blur.html) — accessed 2026-08-20
- Proposed skill change: For Eevee compositing packages, decide before rendering whether depth of field and motion blur belong in the Combined pass or in post: Eevee does not include these effects in non-Combined passes; for post use Combined plus Depth/Vector with Defocus/Vector Blur, disable native motion blur when Vector is required, and inspect edge/occlusion artifacts (split render layers when necessary).
- Review: promoted 2026-08-20 — accepted as a conditional Eevee compositing rule.

## Run — Delivery — 2026-08-21

### Validate every glTF/GLB delivery with the Khronos validator — promoted
- Problem: An export can exist and re-import while still containing glTF specification, buffer, image, extension, or reference errors that downstream runtimes handle inconsistently.
- Target / stage: Web/AR and game prop / delivery QA.
- Smallest method: After exporting `.gltf` or `.glb`, run the official Khronos glTF Validator with resource validation enabled, retain its JSON report, and treat any validator error as a delivery failure. Review warnings separately against the target runtime.
- Tradeoffs: Adds a validator dependency and a small post-export step; the report can surface warnings that need intentional triage, but it catches malformed assets before engine or web integration. It validates format correctness, not visual parity, scale, or art direction.
- Validation: Confirm the validator report exists, contains asset statistics and issue counts, and has zero errors; then perform the existing clean-scene import and visual inspection for dimensions, axes, materials, UVs, and previews.
- Evidence: [glTF-Validator — KhronosGroup](https://github.com/KhronosGroup/glTF-Validator) — accessed 2026-08-21
- Proposed skill change: For GLB/glTF delivery, run the official Khronos glTF Validator with referenced-resource validation enabled; retain its JSON report, fail on errors, triage warnings against the target runtime, and still perform clean-scene import and visual QA.
- Review: promoted 2026-08-21 — accepted as a conditional delivery-QA rule.

### Treat glTF materials as an export contract, not a Blender shader snapshot — hold
- Problem: Blender materials can look correct in the source scene but export with altered or missing texture behavior when their node wiring, image formats, color spaces, channel packing, or normal-map convention does not match glTF’s supported material contract.
- Target / stage: Web/AR and game prop / surface and delivery QA.
- Smallest method: Build delivery materials from the supported Principled BSDF paths: use PNG/JPEG images, keep metallic/roughness in the glTF blue/green channels with a Non-Color image, connect tangent-space +Y normal maps through a Normal Map node, and use the documented glTF material output hook for baked AO when needed. Render the re-imported export, not only the source scene.
- Tradeoffs: Constrains shader-node freedom and may require texture repacking or conversion; it improves portability and can increase export time when Blender must convert unsupported image formats. It does not guarantee identical results for unsupported extensions or runtime-specific shader features.
- Validation: Inspect the exported material nodes and image files after clean-scene import; compare base color, metallic/roughness response, AO, normal direction, and emissive appearance under a neutral test light, and record any intentional runtime-specific deviation.
- Evidence: [glTF 2.0 — Blender Manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) — accessed 2026-08-21
- Proposed skill change: For glTF delivery, treat the supported Principled BSDF/image wiring as an export contract: use PNG/JPEG textures, Non-Color metallic-roughness with glTF B=metallic and G=roughness packing, tangent-space +Y normal maps through a Normal Map node, and inspect the clean-scene re-import rather than trusting the source render.
- Review: held 2026-08-21 — keep this detailed material-wiring rule out of the general skill pending a target-specific delivery need.

### Gate GPU instancing on glTF’s structural and material limits — hold
- Problem: Repeated geometry that is instanced in Blender can lose intended behavior on glTF export when instances have children, do not share the required parent structure, or need per-instance material variation that `EXT_mesh_gpu_instancing` does not carry.
- Target / stage: Modular environment and web/AR / delivery QA.
- Smallest method: Enable glTF GPU instancing only when the repeated objects are meshes without children, share the exporter’s required parent structure and mesh data, and use one compatible material assignment. Otherwise keep the construction instanced in Blender but realize or export a compatible ordinary mesh layout at the delivery boundary.
- Tradeoffs: GPU instancing can reduce runtime duplication, but its structural constraints and lack of material variation can force realization or duplicate geometry; ordinary meshes are more broadly compatible but can increase file size and runtime memory.
- Validation: Check the exporter’s instance eligibility before export; after clean-scene import, count repeated objects/instances, verify shared mesh data and material assignments, compare dimensions and triangle/file-size budgets, and test the target runtime when the extension is enabled.
- Evidence: [glTF 2.0 — Blender Manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) — accessed 2026-08-21
- Proposed skill change: At glTF delivery, enable GPU instancing only for mesh instances that meet the exporter’s structural limits and do not require per-instance material variation; otherwise realize or export a compatible ordinary mesh layout, then validate instance count, materials, dimensions, and budgets after clean-scene import.

## Run — Modeling QA — 2026-08-21

### Use Mesh Analysis as a print-specific preflight, not a universal mesh check — promoted
- Problem: A mesh can be visually acceptable in Blender yet fail print-oriented constraints such as excessive overhang, insufficient thickness, self-intersection, distorted faces, or unintended sharp edges; generic triangle-count and non-manifold checks do not expose all of these physical risks.
- Target / stage: Print / modeling QA before slicer handoff or physical output.
- Smallest method: In Edit Mode with Solid Viewport shading, enable Overlays → Mesh Analysis and inspect the applicable Overhang, Thickness, Intersections, Distortion, and Sharp Edges displays. Set thresholds from the printer/material constraints, fix flagged regions, and rerun the analysis before export.
- Tradeoffs: Adds a target-specific inspection pass and threshold setup; Mesh Analysis is primarily intended for 3D printing and can perform poorly on high-poly meshes while editing, so it should not become a default gate for game, web, or hero assets. It reports geometry conditions, not final slicer behavior or physical strength.
- Validation: Record the selected analysis modes and thresholds; confirm no unintentional flagged regions remain, verify wall thickness and overhang values against the print specification, and retain a clean exported mesh plus the final analysis screenshot or checklist.
- Evidence: [Mesh Analysis — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/meshes/mesh_analysis.html) — accessed 2026-08-21
- Proposed skill change: For print targets, add a Mesh Analysis preflight in Edit Mode for the applicable overhang, thickness, intersection, distortion, and sharp-edge limits; record thresholds and recheck flagged regions before export, while keeping this gate out of non-print workflows.
- Review: promoted 2026-08-21 — official source verified; accepted as a print-only QA gate.

## Run — Runtime — 2026-08-21

### Defer optional model reveal until user intent — promoted
- Target skill: `web-3d-runtime-expert/SKILL.md`
- Problem: Optional or below-fold viewers can begin model downloads, decoding, and rendering before the visitor asks for 3D, competing with page loading and device resources; a poster alone does not create a user-intent gate.
- Target / stage: Web/AR / runtime and delivery QA.
- Smallest method: For an optional `<model-viewer>` embed, use a poster with an accessible load button, `loading="lazy"`, and `reveal="manual"`; call `dismissPoster()` only after keyboard- or pointer-activation of that button. Keep `loading="auto"` for a primary in-view viewer when progressive loading is desired.
- Tradeoffs: Defers network, decoder, and GPU work and protects first paint, but adds a click before first 3D interaction and requires a real loading/error state. Manual reveal is specific to `<model-viewer>` and should not be generalized to Three.js without an equivalent gate.
- Validation: Capture the network waterfall before and after activation; confirm no model request or decode work occurs before activation, the poster/button is visible and keyboard-operable, the model becomes visible after activation, and load/error/LCP/CLS results remain acceptable.
- Evidence: [Loading — model-viewer Documentation](https://modelviewer.dev/docs/#loading) and [Lazy Loading — model-viewer](https://modelviewer.dev/examples/loading/) — accessed 2026-08-21
- Proposed skill change: For optional or below-fold `<model-viewer>` embeds, default to `loading="lazy"` and `reveal="manual"` with an accessible poster CTA; invoke `dismissPoster()` only on user activation and retain poster/error fallback. Use `loading="auto"` for primary in-view viewers when immediate progressive loading is desired.
- Review: promoted 2026-08-21 — official loading and manual-reveal behavior verified; accepted for optional/below-fold viewers only.

### Budget render resolution instead of mirroring device pixel ratio — promoted
- Target skill: `web-3d-runtime-expert/SKILL.md`
- Problem: Rendering at the full `devicePixelRatio` multiplies drawing-buffer pixels on high-DPI phones and desktop displays, increasing GPU time and memory and causing dropped frames or context instability even when the scene is otherwise within budget.
- Target / stage: Web/AR / runtime performance QA.
- Smallest method: In a Three.js viewer, set an explicit tested cap such as `renderer.setPixelRatio(Math.min(window.devicePixelRatio, targetPixelRatioCap))`, then resize from the canvas’s logical CSS dimensions. Choose the cap from target-device frame-time and memory tests rather than assuming that native device pixel ratio is required.
- Tradeoffs: A lower cap can soften fine details on high-DPI displays, while a cap that is too high preserves sharpness at the cost of frame time, battery, and memory. The cap is renderer-specific and must be retested for post-processing or unusually large canvases.
- Validation: Record the selected cap and target device; compare `renderer.getDrawingBufferSize()`, frame time, dropped frames, memory/context-loss symptoms, and interaction latency against uncapped rendering, then inspect model edges and textural detail for unacceptable softness.
- Evidence: [WebGL best practices — MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [WebGLRenderer — Three.js Docs](https://threejs.org/docs/pages/WebGLRenderer.html) — accessed 2026-08-21
- Proposed skill change: For Three.js viewers, make drawing-buffer resolution a budgeted setting: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, targetPixelRatioCap))`, resize from logical CSS dimensions, and record the cap plus sharpness/performance results in the performance report instead of blindly mirroring device pixel ratio.
- Review: promoted 2026-08-21 — accepted as a Three.js-only resolution budget with required visual and performance evidence.

### Ship named glTF animation clips as the runtime contract — promoted
- Target skill: `web-3d-runtime-expert/SKILL.md`
- Problem: A character can export with missing or incorrect animation samples, redundant keys, or ambiguous actions; the browser then has no reliable clip-selection contract and teams fall back to bespoke per-frame transforms that can pop at loop boundaries or drift from the authored pose.
- Target / stage: Character and Web/AR / delivery and runtime QA.
- Smallest method: In Blender’s glTF export, explicitly select the intended actions, apply sampling when unsampled animation could export incorrectly, optimize duplicate keys, and set loop clips to start at 0. In Three.js, select a named item from `gltf.animations` and drive it through one `AnimationMixer`; do not recreate the authored clip with an ad hoc transform loop.
- Tradeoffs: Sampling can increase key count and file size; optimization and action filtering add an export contract that must be maintained; `AnimationMixer` still consumes CPU while playing. The method is for authored glTF clips and does not solve runtime retargeting or procedural animation.
- Validation: Export a fixture containing at least two named clips; confirm clip names and durations in the browser, play each requested clip through a loop boundary without a pose pop, verify the intended rest frame, compare optimized and unoptimized animation bytes, and keep the browser console clean.
- Evidence: [glTF 2.0 — Blender Manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) and [GLTFLoader — Three.js Docs](https://threejs.org/docs/pages/GLTFLoader.html) — accessed 2026-08-21
- Proposed skill change: For animated web/AR characters, export named actions as glTF clips: explicitly select/merge actions, use sampling when required, optimize duplicate keys, and set loop clips to start at 0. In Three.js, select a named `gltf.animations` clip and drive it through one `AnimationMixer`; verify clip names, durations, loop continuity, and exported size in browser QA.
- Review: promoted 2026-08-21 — accepted as the animated GLB runtime contract with named-clip browser QA.
