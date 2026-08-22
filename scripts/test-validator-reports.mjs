#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const fixtures = [
  'hard-surface-static-prop',
  'hard-surface-web-hero',
];

for (const fixture of fixtures) {
  rmSync(join(root, 'fixtures', fixture, 'validator-report.json'), { force: true });
}

let validation;
try {
  validation = execFileSync(process.execPath, ['scripts/validate-gltf.mjs'], {
  cwd: root,
  stdio: 'inherit',
  });
} catch (error) {
  validation = error.status || 1;
}

if (validation.status !== 0) {
  console.log(`Validator exited with ${validation.status}; continuing with report assertions.`);
}

for (const fixture of fixtures) {
  const reportPath = join(root, 'fixtures', fixture, 'validator-report.json');
  assert.ok(existsSync(reportPath), `${fixture}: validator report missing`);
  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  for (const name of ['canonical.glb', 'web.glb']) {
    assert.equal(report[name].issues.numErrors, 0, `${fixture}/${name}: validator errors`);
    assert.equal(report[name].info.hasDefaultScene, true, `${fixture}/${name}: default scene missing`);
  }
}

console.log('Validator report regression test passed.');
