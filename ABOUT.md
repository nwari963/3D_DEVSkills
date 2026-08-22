# About 3D DEVSkills

## Project Overview

**3D DEVSkills** is a production-grade workflow system for creating, validating, and delivering 3D assets from Blender to the web. It establishes reusable, reviewable processes that transform creative briefs into staged Blender work, validated exports, and clean handoffs for web delivery.

The project bridges the gap between professional 3D asset creation and real-world web performance constraints, providing a documented lifecycle from initial visual authority through final deployment.

## What It Does

3D DEVSkills implements a complete pipeline for asset production:

**Blender to Web Handoff:**
```
brief → visual authority → blockout approval → production geometry 
→ surface → lookdev → source BLEND + canonical export → delivery QA
```

**Web Optimization & Validation:**
```
canonical GLB → optimize → validate → browser smoke → budgets → Lighthouse
```

This ensures that Blender-authored assets meet performance targets when loaded in the browser, with automated gates at every stage to catch issues early.

## Key Features

- **Staged Workflows** — Organized skill modules for modeling, hard-surface work, lookdev, environments, character deformation, motion, 3D printing, and web delivery
- **Automated Quality Gates** — Validator regression testing, optimization verification, browser smoke tests, budget checks, and Lighthouse audits
- **Web Performance Profiles** — Three deployment targets (mobile/background, product/portfolio, desktop hero) with strict triangle, draw call, material, and texture budgets
- **Production-Ready Exports** — Canonical GLBs with Meshopt geometry compression and KTX2/Basis textures optimized for GPU memory and browser loading
- **Artifact Lineage Tracking** — Full traceability from Blender source through all intermediate exports to final web deployment
- **Reviewable Artifacts** — Generated QA reports and review pages for every build

## Technology Stack

- **Python** (54.2%) — Blender scripting, asset generation, and production orchestration
- **JavaScript** (26.2%) — Web asset optimization, validation, and browser testing
- **HTML** (19.6%) — Review pages and QA documentation

## Current State

The M2 milestone is complete with full technical gates operational:

✅ **Tested Capabilities:**
- 3D asset creation lifecycle and gates  
- Modeling workflows with topology validation
- Web asset delivery with optimization and validation
- Web product viewer with performance metrics

📋 **Research & Design** (not yet exercised):
- Hard-surface and Boolean workflows
- Product-focused lookdev and rendering
- Modular environment kits
- Character deformation and rigging
- Motion simulation and caching
- 3D print constraints and mesh analysis

**Production Evidence:**
- Multiple Blender-authored fixture assets with canonical and optimized GLBs
- Full optimization pipeline (Meshopt, KTX2, WebP)
- Passing validator regression, browser smoke tests, budget enforcement, and Lighthouse audits
- Latest Lighthouse scores: 100% performance, 100% accessibility, 96% best practices

## Getting Started

1. **Understand the Contract:** Read [`PROJECT.md`](PROJECT.md) for departmental requirements
2. **Follow the Main Workflow:** Use [`SKILL.md`](SKILL.md) for an end-to-end Blender asset example
3. **Load Specialists as Needed:** Pick from [`skills/`](skills/) only when addressing specific bottlenecks
4. **Track Progress:** Check [`MILESTONES.md`](MILESTONES.md) for current blockers and evidence

## Running the Executable Gates

```bash
npm install --include=dev
npm run ci
```

This runs the complete validation suite: regression testing, optimization, validation, browser smoke tests, budget checks, and Lighthouse audits. All gates must pass for a build to succeed.

## Design Philosophy

- **Not a router or configurator** — 3D DEVSkills is an orchestrator that maintains coherent approvals and artifact lineage
- **No magic** — Research remains draft until assigned to a real exercise
- **Gradual Expansion** — Current focus is asset delivery; viewer is a QA harness, not a full product viewer
- **Measurable Constraints** — Every profile has hard limits on triangles, draw calls, materials, and texture sizes

## License

MIT License

## Contributions

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines on how to contribute to this project.

---

**Maintainer:** [@nwari963](https://github.com/nwari963)  
**Repository:** [nwari963/3D_DEVSkills](https://github.com/nwari963/3D_DEVSkills)
