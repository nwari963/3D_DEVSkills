# 3D skill redesign execution

## Outcome

Make the repository one coherent production system: a lean root workflow, focused canonical specialists, and CI that enforces the written GLB/browser contract.

## Constraints

- Keep root `SKILL.md` as the end-to-end Blender workflow.
- Preserve specialist knowledge; remove only duplicated copies.
- Keep Blender authoring separate from web optimization/runtime.
- No new framework, database, add-on, MCP server, or renderer.
- Do not claim M2 complete without Blender-authored handoffs, KTX2, and Lighthouse evidence.

## Execution order

1. Fix false-green glTF validation and add one regression check.
2. Repair fixture source defects exposed by real validator output.
3. Make `npm run ci` run test → optimize → validate → smoke → budgets → Lighthouse.
4. Consolidate all specialists under `skills/`; merge researched web rules into the tested web skills and delete duplicate copies.
5. Reduce root `SKILL.md` to lifecycle, gates, handoffs, artifact lineage, and completion evidence.
6. Update catalog/status documentation to match the executable state.
7. Run validator regression, full CI, skill metadata checks, `git diff --check`, and inspect the final diff.

## Hard gates

- Missing default scene or glTF validator error fails CI.
- Every canonical GLB is optimized before budget/browser checks.
- Lighthouse accessibility/performance/best-practices assertions are errors.
- Root and specialist triggers do not overlap ambiguously.
- One canonical path exists for every specialist.
- M2 remains open if Blender handoff or KTX2 evidence remains missing.

## Deliberate deferrals

- No UV/material specialist until two real asset runs show a recurring bottleneck.
- No configurator, XR, React Three Fiber, automatic LOD, or custom renderer.
- No automatic migration into the Hermes profile; repository source remains canonical until user requests projection.
