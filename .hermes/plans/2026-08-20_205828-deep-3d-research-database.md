# Deep 3D Research Database Plan

**Goal:** Create a local SQLite ledger for deep, evidence-backed 3D production research, then use it to compare workflows before any rule reaches `SKILL.md`.

**Decisions:** local git-ignored SQLite; retain sources, findings, comparisons, evidence, and review decisions; start with construction/surface/render/delivery; require two independent primary sources plus a target-specific validation method; keep the user interview gate.

## Minimal architecture

```text
research/3d-workflows/
  research.sqlite       # local ledger, git-ignored
  schema.sql            # tracked, reproducible schema
  inbox.md              # tracked human review queue
```

No server, ORM, vector store, scraper, or custom ingestion service.

## Data model

- `runs`: one deep-research pass and its focus.
- `sources`: canonical URL, publisher, source type, version scope, summary, access date.
- `findings`: problem, target profile, pipeline stage, smallest method, tradeoffs, validation, proposed skill patch, status.
- `evidence`: the exact claim a source supports for a finding.
- `comparisons`: target-specific method A/B decisions and their recommendation.
- `reviews`: user promotion/hold/reject decision and reason.

Use SQLite foreign keys and unique source URLs. Keep target profiles as readable JSON text; normalize only if repeated queries prove it necessary.

## Deep-pass sequence

1. **Construction:** direct mesh/hard-surface, modular kits, sculpt-to-retopo, repeated Geometry Nodes assets.
2. **Surface:** 0–1/UDIM, baking, trim sheets, decals, texture-resolution allocation.
3. **Review/render:** Workbench/Eevee/Cycles, technical evidence, passes, color management, render budgets.
4. **Delivery:** GLB/glTF, FBX/game, USD/Alembic, print constraints and round-trip QA.

For each area, compare no more than two target profiles and record a workflow only when it has two independent primary sources and a validation method.

## Implementation

1. Add `schema.sql` and ignore `research.sqlite`.
2. Initialize the local database and seed the existing Construction/Surface findings with their cited sources and current review status. Mark them `legacy` until a deep pass adds the second independent primary source.
3. Run a query check: source URLs are unique; every `deep` finding has two or more evidence rows; promoted findings have a review record.
4. Keep the cron researcher writing the Markdown inbox during the first deep pass. Do not automate SQLite ingestion until the manual research/review loop proves the schema useful.
5. After four deep passes, review whether manual inbox-to-database entry is the actual bottleneck. Only then add a minimal importer.

## Promotion gate

1. Researcher creates a `hold` candidate.
2. Database stores sources, evidence, and comparison context.
3. Interactive review records `promote`, `hold`, or `reject`.
4. Only `promote` patches `SKILL.md` and increments its patch version.

## Verification

```text
- database opens with foreign keys enabled
- expected tables exist
- current findings and sources are present
- every seeded finding retains its existing evidence level
- every `deep` finding has two or more evidence rows
- promoted findings have a review row
- database remains untracked by Git
```

## Deferred

- Automatic cron ingestion
- Full-text/vector search
- Hosted sync
- Additional taxonomy tables
- Automated skill promotion
