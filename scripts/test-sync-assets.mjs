#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');
const syncScript = join(root, 'scripts', 'sync-assets.mjs');

const temp = mkdtempSync(join(tmpdir(), 'asset-sync-'));
const assets = join(temp, 'Assets');
const fixtures = join(temp, 'fixtures');
const lock = join(temp, 'assets.lock.json');

function write(path, content) {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, content);
}

function sync(...args) {
  return spawnSync(process.execPath, [syncScript, '--asset-root', assets, '--lock', lock, '--fixtures-root', fixtures, ...args], {
    encoding: 'utf8',
  });
}

try {
  const commit = 'a'.repeat(40);
  write(join(assets, '.git', 'HEAD'), 'ref: refs/heads/main\n');
  write(join(assets, '.git', 'refs', 'heads', 'main'), `${commit}\n`);

  write(join(assets, 'assets', 'crate', 'exports', 'canonical.glb'), 'canonical');
  write(join(assets, 'assets', 'crate', 'exports', 'web.glb'), 'web');
  write(join(assets, 'assets', 'crate', 'qa-report.md'), '# QA\n');
  write(lock, JSON.stringify({
    version: 1,
    assetsCommit: commit,
    assets: [{
      slug: 'crate',
      assetVersion: '0.1.0',
      package: 'assets/crate',
      outputs: ['exports/canonical.glb', 'exports/web.glb', 'qa-report.md'],
    }],
  }, null, 2));

  let result = sync();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(fixtures, 'crate', 'canonical.glb'), 'utf8'), 'canonical');
  assert.equal(readFileSync(join(fixtures, 'crate', 'web.glb'), 'utf8'), 'web');
  assert.equal(readFileSync(join(fixtures, 'crate', 'qa-report.md'), 'utf8'), '# QA\n');

  result = sync('--check');
  assert.equal(result.status, 0, result.stderr);

  write(join(fixtures, 'crate', 'stale.txt'), 'stale');
  result = sync('--check');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unexpected fixture entry/i);
  rmSync(join(fixtures, 'crate', 'stale.txt'));

  rmSync(join(assets, 'assets', 'crate', 'exports', 'canonical.glb'));
  write(join(temp, 'outside.glb'), 'outside');
  symlinkSync(join(temp, 'outside.glb'), join(assets, 'assets', 'crate', 'exports', 'canonical.glb'));
  result = sync('--check');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /symlink/i);
  rmSync(join(assets, 'assets', 'crate', 'exports', 'canonical.glb'));
  write(join(assets, 'assets', 'crate', 'exports', 'canonical.glb'), 'canonical');

  write(lock, JSON.stringify({
    version: 1,
    assetsCommit: '0'.repeat(40),
    assets: [],
  }));
  result = sync('--check');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /commit mismatch/i);

  write(lock, JSON.stringify({
    version: 1,
    assetsCommit: commit,
    assets: [{
      slug: 'crate',
      assetVersion: '0.1.0',
      package: 'assets/crate',
      outputs: ['../outside.glb'],
    }],
  }));
  result = sync();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unsafe output path/i);

  console.log('asset sync tests passed');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
