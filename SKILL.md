---
name: 3d-asset-creation
description: Use when creating or interactively refining a Blender asset.
version: 1.3.5
author: NWARI + Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [blender, 3d, asset-creation, bpy, modeling, pbr, rendering]
    category: creative
---

# 3D Asset Creation

## When to Use

Use for complete Blender assets: static props, hero/product renders, characters, vehicles, modular environment pieces, 3D prints, and web/AR models. It covers intake, 2D reference decisions, topology, UVs, materials, rendering, optional rigging/optimization, and validated export.

Do not use for a single Blender UI shortcut, isolated scripting syntax, or a purely conceptual 3D design discussion with no asset deliverable.

Use this skill for a complete Blender asset workflow: concept/reference intake through validated delivery. Act as a 3D producer and Blender technical artist, not an image-to-mesh slot machine.

## Core rules

```text
brief → visual authority → blockout → production geometry → surface → lookdev → delivery QA
```

- Model only what the approved brief requires.
- Do not add rigging, UDIMs, LODs, collision, a full environment, add-ons, or an MCP server by default.
- Use staged gates; do not UV, bake, texture, or add tertiary detail until form is approved.
- Treat the approved asset brief, selected visual inputs, Blender Python script, and validation report as source of truth.
- If the user does not know a needed technical decision, state and use a profile default.

## 1. Start with compact intake

Ask the first group as one concise batch, maximum five questions:

1. What asset are we making, and what must it communicate at a glance?
2. What is the target: game, product/film render, web/AR, animation, or 3D print?
3. What is the render for: live art direction, beauty still, web hero, portfolio/product presentation, animation/film, compositing, or technical diagnostics?
4. Do you have 2D references, or should Hermes generate a reference pack?
5. Is it static, articulated, or a deforming character, and what must be delivered?

Do not ask every question at once. Select the profile, then ask only the applicable next group.

### Asset profiles

| Profile | Required focus | Usually skip |
|---|---|---|
| Static game prop | production mesh, UVs/PBR, LOD/collision if required, GLB/FBX | rigging, UDIMs |
| Hero/product render | form detail, material fidelity, camera/light, final render | LOD/collision |
| Character | retopology, deformation loops, armature, weight tests | static-only topology |
| Vehicle/mechanism | separate moving parts, pivots, hard-surface construction | skinning unless deforming |
| Modular environment | grid/snap rules, material reuse, trim sheet/atlas if useful | unique hero texture sets |
| 3D print | manifold mesh, wall thickness, STL | UVs/PBR/LODs |
| Web/AR | GLB, small texture/file budgets, few material slots | heavy geometry/large maps |

Default to **static game prop** only if target remains unknown.

## 2. Establish visual authority

Classify supplied art as:

- **authoritative geometry:** blueprint, orthographic drawing, approved turnaround;
- **inspirational:** concept art, mood board, photos, material references;
- **Hermes-generated 2D:** create and approve the needed reference pack first;
- **written brief only:** record assumptions before model work.

### External 2D intake

Ask only what applies:

- Files, folder paths, URLs, or uploads?
- Which images define geometry versus style only?
- Are front/side/back/top views available?
- What dimensions or scale reference are authoritative?
- May logos, decals, and textures be embedded in the delivered asset?
- Are there close-ups of joins, fasteners, construction, or wear?

Inspect supplied inputs before modeling. Identify conflicts instead of averaging incompatible references.

### Hermes-generated 2D intake

Ask what needs creation:

```text
concept sheet → selected visual direction → normalized turnaround → detail sheet → material board
```

For proportion-critical work, do not model from a beauty image alone. Use an approved turnaround. Clearly label generated concept art as design intent rather than geometry authority.

## 3. Gather profile-specific details

### Geometry and topology

For static assets ask:

- Dimensions and units?
- Camera distance: hero close-up, mid-distance, or background?
- Triangle/poly budget and high-poly bake source required?
- Which pieces move independently?
- Is “low-poly” an art style or a real-time optimization target?
- Origin/pivot location and forward axis?

For deforming assets also ask:

- Which joints/areas must deform and in what test poses?
- Armature, target engine, clips, IK/FK, or facial shapes?

For 3D print also ask:

- Printer/material, scale, minimum wall thickness, and support constraints?

Use practical mixed topology for rigid hard-surface props. Require useful quad flow and deformation tests for characters. Require watertight geometry and thickness validation for prints.

### UVs, textures, and materials

Ask:

- Flat/stylized, PBR-textured, or close-up rendered surface?
- Single 0–1 UV layout or UDIMs?
- Texture resolution and texel-density target?
- Required maps: base color, metallic, roughness, normal, AO, height/displacement, emission?
- Where should seams be hidden?
- Is high-to-low baking required? Which maps?
- Are decals baked, projected, or separate geometry?

Default game prop: one 0–1 UV layout and one 2048² PBR set: base color, metallic, roughness, normal, AO. Keep a single 0–1 layout unless materially different surface-importance needs make multiple texture resolutions worthwhile; then use UDIMs and record tile indices, texture resolutions, and downstream support in delivery QA.

Before any bake, verify the mesh has the required UV map and an explicit active Image Texture node with a destination image (or Color Attribute); after baking, inspect the written map on the low-poly asset and report the target image and bake settings.

### Lookdev and rendering

Ask:

- Is the deliverable a technical preview, portfolio/product render, turntable, animation, or a compositing package?
- Is the priority interactive speed, final physical fidelity, or a fixed render-time budget?
- What camera angle, background, and transparent-alpha needs apply?
- What aspect ratio should the render use?
- What render resolution should the preview and final use?
- Is the lighting neutral studio, dramatic product, environmental/HDRI, or based on a supplied reference?

#### Aspect-ratio options

Offer these choices instead of guessing:

| Use | Aspect ratio |
|---|---|
| Square asset/profile image | **1:1** |
| Social portrait/product card | **4:5** |
| Standard desktop/video | **16:9** |
| Mobile/story/reel | **9:16** |
| Cinematic widescreen | **2.39:1** |
| Custom layout | User-specified ratio |

#### Resolution options

Offer a matching resolution tier:

| Tier | Practical default |
|---|---|
| Draft | 640px long edge |
| Preview | 1280×720 for 16:9 or 1200×1200 for 1:1 |
| Standard final | 1920×1080 for 16:9 or 2048×2048 for 1:1 |
| 4K final | 3840×2160 for 16:9 |
| Custom | User-specified width × height |

Keep preview and final resolution separate. Do not render 4K while the camera, silhouette, or material direction is still changing.

#### Render engine and quality defaults

Choose the smallest engine that satisfies the job:

| Need | Default |
|---|---|
| Modeling/form/topology inspection | **Workbench** clay or wireframe |
| Interactive material preview and fast final-style previews | **Eevee** |
| Physical final still, refraction, complex lighting, or high-fidelity product render | **Cycles** |

Eevee uses the same shader-node material approach as Cycles, which makes it practical for fast previews of materials intended for a Cycles scene. Cycles is the path-traced branch; ask about samples, adaptive sampling, denoising, maximum light bounces, and render-time limits instead of inventing a quality target.

Default: Workbench or Eevee for technical evidence, Eevee for iteration, and Cycles only when final realism justifies the cost.

#### Render-pass interview

Ask this compact group before building the final render package:

1. **Purpose:** Do you need a live viewport, beauty still, animation, compositing package, engine diagnostics, or a combination?
2. **Engine/quality:** Workbench, Eevee, or Cycles? What is the viewport/final sample target, denoise preference, and maximum acceptable render time?
3. **Passes:** Which are required: Combined/beauty, clay, wireframe, depth/Z, normal, mist, shadow, diffuse, glossy, transmission, volume, emission, ambient-occlusion-style mask, Cryptomatte, object/material IDs, or denoising data?
4. **Output:** Resolution, aspect ratio, frame range/FPS if animated, color-management intent, transparent background, and preview/final file format?
5. **Compositing:** Should Hermes build a compositor/File Output setup, or deliver the raw passes only?

Do not enable every pass by default. Use the smallest package that answers the downstream need:

| Deliverable | Minimal pass package |
|---|---|
| Form review | Clay + wireframe + camera preview |
| Web/AR asset | Eevee beauty PNG; no AOVs unless requested |
| Product still | Beauty/Combined + optional depth and shadow |
| Film/compositing | Beauty/Combined + requested lighting/material passes + Cryptomatte/depth as needed |
| Animation | Beauty sequence + frame range/FPS + EXR when downstream compositing needs it |
| Diagnostic review | Normal, depth/Z, mist, object/material IDs only when they answer a specific question |

Use PNG/JPEG for lightweight previews and ordinary beauty images. Use OpenEXR when retaining multi-layer view-layer passes or handing images to a compositing workflow; Blender can save rendered view layers and passes as a multi-layer OpenEXR. Color management controls how the rendered image is transformed when saved, so record the view transform/exposure intent with the render package.

For an Eevee compositing package that needs depth of field or motion blur, choose before rendering: keep native effects in Combined, or use a post path with Combined, Depth, and Vector passes plus Defocus/Vector Blur. Disable native motion blur when the Vector pass is required; inspect moving edge and occlusion artifacts, then split foreground/background render layers only if the test frame needs it.

Technical previews remain required:

```text
clay render, wireframe preview, neutral material preview, dimensions/triangle report
```

Then render the requested presentation. Do not create a full environment, animation sequence, compositor graph, or AOV package unless the brief requires it.

Ask only for real-time targets:

- LOD count and triangle targets?
- Collision requirement/type?
- Material-slot and texture-memory limits?
- Engine import constraints?

Always confirm output files, units, axes, applied transforms, naming, and destination folder.

## 4. Write and approve the asset brief

Create an `asset-brief.md` with:

```md
# Asset Brief — [name]
## Purpose and target
## Visual authority
## Dimensions and transforms
## Geometry/topology
## UVs and materials
## Rendering
## Animation or optimization (if required)
## Deliverables and validation
## Defaults and open decisions
```

Show it to the user. Do not start production geometry before approval unless they explicitly request a fast exploratory prototype.

## 5. Production gates

### Gate A — Blockout

Create primitive-only geometry proving silhouette, proportions, scale, component layout, and camera-facing read.

Deliver a gray clay preview, dimensions, named object list, and open decisions. Ask for approval. Revise blockout rather than adding detail to a wrong form.

### Gate B — Production geometry

```text
primary forms → secondary forms → tertiary detail
```

- Primary: mass and silhouette.
- Secondary: panels, handles, armor, lid, joints.
- Tertiary: seams, screws, grooves, scratches.

Use controlled bevels/sensible normals for hard surface. Keep separate moving objects separate. Retopologize and test deformation before material polish for characters.

For repeated or parameterized modules, keep Geometry Nodes object/collection inputs instanced through layout. Realize instances only when an operation or export needs real mesh data; then validate the evaluated count and the realized mesh’s dimensions, materials, UVs, and triangle count. Do not add this setup for a single hand-tuned hero prop.

### Gate C — Surface

UV unwrap, create material slots, bake only needed maps, and build flat/PBR materials. Inspect stretching, seam placement, texel density, and bake artifacts.

### Gate D — Lookdev

Create technical evidence first:

```text
clay render, wireframe preview, neutral material preview, dimensions/triangle report
```

Then render the requested presentation. Do not create a full environment unless it is a deliverable.

### Gate E — Optional animation/optimization

Run rigging, LOD, and collision only if the brief requires them. Test deformation with required poses. For LODs, remove tiny geometry before silhouette-defining geometry.

### Gate F — Export round-trip QA

Before calling an asset complete, verify:

```text
- source BLEND saved
- requested export exists
- for GLB/glTF: Khronos Validator JSON report retained, referenced resources validated, and zero errors; warnings triaged against the target runtime
- export re-imports into a clean scene when supported
- dimensions, axes, and origin preserved
- transforms applied
- materials/textures assigned
- UVs exist when required
- requested triangle/texture budget reported
- preview renders exist **and are visibly inspected**; a non-empty file alone does not prove a valid preview
```

Report any deliberate simplification and its consequence.

## Artifact opening and review

Automatically open every primary user-facing artifact as soon as it is created, before moving to the next gate. Do not make the user hunt through a folder.

| Artifact | Open it with | Review requirement |
|---|---|---|
| HTML/SVG concept pack | Hermes preview pane | Show the visual options and ask for direction |
| PNG/JPG/WebP render | Hermes preview pane | Inspect the actual pixels; open beauty first, then clay/wireframe when relevant |
| Markdown brief/report | Hermes preview pane or file reader | Confirm the brief/report is readable and current |
| `.blend` | Blender GUI | Load the file, set the chosen engine, switch 3D viewports to Rendered shading, and show the camera view |
| GLB/FBX/OBJ/USD/STL | Blender clean-scene import | Open/import the asset and inspect it; use the saved render as fallback if a native viewer is unavailable |

Rules:

- Open the newest approved artifact, not a stale prior variant.
- For multiple outputs, open the primary review artifact automatically and link the supporting files; do not clutter the workspace with every log.
- Record `Opened for review: [artifact → viewer]` in the completion report.
- A file existing on disk is not an opening or review. If the viewer/capture transport fails, state the fallback and do not claim interactive success.

## Part 2 — Interactive Render Refinement

Use this phase after Gate F when the user wants to tune the render by looking at Blender and giving live feedback. This is a continuation of the same asset, not a new modeling task.

### Start interactive mode

1. Preserve the last approved `.blend`, script, exports, and validation report.
2. Open the current `.blend` in the Blender GUI.
3. Set the scene to the selected render engine and every 3D viewport to live `Rendered` shading.
4. Show a camera view first; allow orbiting and zooming after the user has a useful reference frame.
5. Capture/inspect the viewport before changing anything. A process running without a visible window is not interactive success.

Use background desktop control for Blender when available. If the computer-use transport cannot capture Blender, report that directly and fall back to a fresh Blender GUI launch plus script-generated preview images. Never claim live interaction from a headless process.

### Ask for a focused change set

Accept natural-language feedback such as “make the coral warmer and give the letters more depth.” Translate it into one controlled change set. If the request is ambiguous, ask at most five focused questions:

- **Form:** depth, bevel, spacing, scale, backplate, channels, or silhouette?
- **Material:** base color, metallic, roughness, emission, contrast, or wear?
- **Lighting:** key/fill/rim direction, softness, exposure, shadow strength, or environment?
- **Camera:** framing, focal length, angle, distance, or perspective?
- **Presentation:** background, floor, transparency, resolution, or turntable?

Do not reopen topology/UV questions unless the requested visual change requires geometry or texture work.

### Interactive tuning loop

```text
inspect live render
  → describe current state and proposed delta
  → apply only the requested delta
  → show updated live render / preview
  → user: keep, revise, or revert
  → save a numbered variant only after keep
```

- Make one cohesive change set per iteration; do not silently change camera, palette, geometry, and lighting together.
- Prefer existing parameters in the source `bpy` script. If the change is repeatable, patch the script and regenerate rather than leaving an unexplained GUI-only edit.
- Use direct Blender UI edits for small reversible presentation tweaks when that is faster.
- Save variants instead of overwriting the approved source: `variants/[asset-slug]-v02.blend`, `v03.blend`, and matching previews.
- Keep the current approved version recoverable until the user explicitly says “keep” or “make this the new source.”
- After a keep decision, update the source asset, export, and validation report.

### Tuning vocabulary

Translate vague feedback into concrete knobs:

| User says | Tune |
|---|---|
| “More dimensional” | extrusion depth, bevel width, rim light, shadow separation |
| “Too flat” | roughness contrast, key-light angle, backplate depth, camera angle |
| “More playful” | hue/chroma, offset layers, spacing, bevel softness, asymmetry |
| “More premium” | restrained palette, roughness control, bevel quality, softer lighting |
| “More readable” | silhouette, letter spacing, contrast, camera framing, glyph separation |
| “Too plastic” | increase roughness variation, reduce specular glare, add material breakup |
| “More alive” | color contrast, rim/emission accents, subtle rotation or parallax only if requested |

### Variant verification

Every kept interactive variant must still pass:

```text
- live viewport or preview visibly shows the requested change
- source `.blend` or variant saved
- export regenerated when geometry/material changes affect it
- triangle/file-size budgets preserved
- required previews visually inspected
- validation report identifies the active variant
```

Interactive refinement ends when the user says the render is approved, or when the remaining requests require a new brief rather than a tuning pass.

## 6. Blender/Hermes execution standard

Prefer deterministic Blender Python (`bpy`) scripts when automation is appropriate.

- Clear/rebuild only the managed scene or collection.
- Parameterize dimensions, materials, detail level, and export paths.
- Use stable object, material, and collection names.
- Save `.blend` checkpoints before destructive phases.
- Render evidence after every major gate.
- Use Blender’s UI for inspection and manual finishing, not repetitive construction.
- Never claim completion until Blender has saved, exported, and required outputs were verified.

## 7. Completion report

Return:

```text
Asset: [name]
Profile: [profile]
Status: [phase/result]
Visual authority: [inputs]
Dimensions: [values]
Geometry: [object count, triangle count, topology notes]
Surface: [UV/maps/materials]
Rendering: [purpose, engine, quality target, passes, resolution, format]
Opened for review: [artifact → viewer]
Delivery: [files]
Validation: [passed/failed checks]
Known simplifications: [real omissions only]
```

## Render references

Use these official Blender manuals when a control or engine behavior needs verification:

- EEVEE: https://docs.blender.org/manual/en/latest/render/eevee/index.html
- Cycles: https://docs.blender.org/manual/en/latest/render/cycles/index.html
- Workbench: https://docs.blender.org/manual/en/latest/render/workbench/index.html
- EEVEE render settings: https://docs.blender.org/manual/en/latest/render/eevee/render_settings/index.html
- Cycles sampling: https://docs.blender.org/manual/en/latest/render/cycles/render_settings/sampling.html
- Cycles light paths: https://docs.blender.org/manual/en/latest/render/cycles/render_settings/light_paths.html
- View-layer passes: https://docs.blender.org/manual/en/latest/render/layers/passes.html
- Output properties: https://docs.blender.org/manual/en/latest/render/output/properties/output.html
- Color management: https://docs.blender.org/manual/en/latest/render/color_management/index.html
- Compositing: https://docs.blender.org/manual/en/latest/compositing/index.html

## v1 boundary

Do not introduce a Blender MCP server, custom add-on, asset-marketplace scraping, large JSON spec, or automatic rigging library unless the user explicitly asks or repeated projects demonstrate that this workflow cannot meet the need.
