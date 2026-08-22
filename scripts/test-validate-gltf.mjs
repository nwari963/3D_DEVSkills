#!/usr/bin/env node

import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function glb(json) {
  const body = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([body, Buffer.alloc((4 - body.length % 4) % 4, 0x20)]);
  const out = Buffer.alloc(20 + padded.length);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(padded.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  padded.copy(out, 20);
  return out;
}

const root = join(import.meta.dirname, '..');
const workspace = mkdtempSync(join(tmpdir(), 'validate-gltf-'));
const fixtures = join(workspace, 'fixtures');
mkdirSync(fixtures);

try {
  writeFileSync(join(fixtures, 'missing-scene.glb'), glb({ asset: { version: '2.0' }, scenes: [{}] }));
  let result = spawnSync(process.execPath, [join(root, 'scripts', 'validate-gltf.mjs'), '--fixtures', fixtures], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0, 'missing default scene must fail');
  assert.match(result.stdout + result.stderr, /missing default scene/i);

  writeFileSync(join(fixtures, 'missing-scene.glb'), glb({ asset: { version: '2.0' }, scene: 0, scenes: [{}] }));
  result = spawnSync(process.execPath, [join(root, 'scripts', 'validate-gltf.mjs'), '--fixtures', fixtures], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  console.log('PASS: default-scene validation');
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
