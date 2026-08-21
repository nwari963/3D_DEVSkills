PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY,
  area TEXT NOT NULL,
  lens TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'blocked')),
  ran_at TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('official-manual', 'official-docs', 'primary-case-study')),
  version_scope TEXT NOT NULL DEFAULT '',
  accessed_at TEXT NOT NULL,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS findings (
  id INTEGER PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES runs(id),
  title TEXT NOT NULL UNIQUE,
  target_profiles TEXT NOT NULL,
  pipeline_stage TEXT NOT NULL,
  problem TEXT NOT NULL,
  smallest_method TEXT NOT NULL,
  tradeoffs TEXT NOT NULL,
  validation_method TEXT NOT NULL,
  proposed_skill_change TEXT NOT NULL,
  evidence_level TEXT NOT NULL CHECK (evidence_level IN ('legacy', 'deep')),
  status TEXT NOT NULL CHECK (status IN ('hold', 'promoted', 'rejected')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence (
  finding_id INTEGER NOT NULL REFERENCES findings(id) ON DELETE CASCADE,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  claim TEXT NOT NULL,
  PRIMARY KEY (finding_id, source_id)
);

CREATE TABLE IF NOT EXISTS comparisons (
  id INTEGER PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES runs(id),
  scenario TEXT NOT NULL,
  method_a TEXT NOT NULL,
  method_b TEXT NOT NULL,
  recommendation TEXT NOT NULL,
  validation_method TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY,
  finding_id INTEGER NOT NULL UNIQUE REFERENCES findings(id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('promoted', 'hold', 'rejected')),
  reviewer TEXT NOT NULL,
  reason TEXT NOT NULL,
  reviewed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS findings_status_idx ON findings(status);
CREATE INDEX IF NOT EXISTS findings_stage_idx ON findings(pipeline_stage);
CREATE INDEX IF NOT EXISTS runs_area_idx ON runs(area);
