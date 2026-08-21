---
name: motion-simulation-expert
description: Bake and verify Blender motion and simulations.
version: 0.1.0
status: researched-not-exercised
last_exercised: none
supported_runtimes: [Blender 5.2 LTS, Geometry Nodes]
required_outputs: [source-blend, cache-or-bake, preview, replay-check, qa-report]
known_limitations: [Blender-version-sensitive caches, no physics library, no render farm]
author: NWARI + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [blender, animation, simulation, cache, bake, replay]
---

# Motion Simulation Expert

Use for mechanisms, cached deformation, Geometry Nodes simulations, and animation
handoff. Own named caches, bake/replay proof, and frame-range delivery. Do not use for
static props, unapproved animation ideas, or full character topology work.

## Intake

Require motion purpose, static/mechanical/deforming classification, frame range/FPS,
preview/final output, named cache location, desired playback/export target, active variant,
and replay condition. Separate moving rigid parts from deforming mesh work.

## Procedure

1. Establish pivots, axes, transforms, and frame range before animation or simulation.
2. Build and inspect the unbaked preview. Do not polish a simulation whose intended read
   or duration is unapproved.
3. Save the `.blend` before Geometry Nodes bake; Blender does not write baked data to disk
   until the Bake operation runs, and cache compatibility is not guaranteed across versions.
4. Bake to the named path, record Blender version and frame count, then replay from disk.
5. Re-open or restart the scene where practical and confirm the baked result matches the
   approved preview at key frames. Export only the requested delivery form.

## QA

```text
- source variant, frame range, FPS, pivots, and cache path are recorded
- preview and baked replay show the same intended motion at key frames
- baked frame count and Blender version are reported
- cache or bake survives the declared replay check
- output sequence/export and newest preview were visibly inspected
```

## Research and promotion

Use the shared inbox and human promotion gate; no scheduled run edits this skill.

## Completion report

```text
Motion: [purpose + type]
Frames/FPS: [range]
Cache/bake: [path, Blender version, frame count]
Replay: [result]
Outputs: [preview/export]
Known limitations: [exact]
```

## Known limitations

Baked Geometry Nodes data is not an interchange format and can be Blender-version
sensitive. This skill does not add physics libraries, automatic rigging, or render farms.

## Evidence

See `references/research-notes.md`.
