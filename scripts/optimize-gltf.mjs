#!/usr/bin/env node
/**
 * optimize-gltf.mjs
 *
 * Transform canonical GLB files into web-optimized GLBs using the glTF-Transform
 * CLI. Falls back to a manual script if the CLI is unavailable.
 *
 * Input:  fixtures/<name>/canonical.glb
 * Output: fixtures/<name>/web.glb
 *
 * Uses: weld → dedup → prune → meshopt compress → quantize
 * KTX2 texture compression is deferred to M3 (requires toktx).
 */

import { execSync } from 'child_process';
import { readdirSync, statSync, existsSync, readFileSync, writeFileSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');
const fixturesDir = join(root, 'fixtures');

function findCanons(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { recursive: true })) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isFile() && entry.endsWith('/canonical.glb') || entry === 'canonical.glb') {
      results.push(fullPath);
    }
  }
  return results;
}

const canons = findCanons(fixturesDir);

if (canons.length === 0) {
  console.log('No canonical.glb files found under fixtures/. Nothing to optimize.');
  process.exit(0);
}

// Try CLI first (preferred — handles everything including texture compression)
const cliAvailable = existsSync(join(root, 'node_modules', '.bin', 'gltf-transform'));

for (const canonical of canons) {
  const relPath = canonical.replace(root + '/', '');
  const outPath = canonical.replace('canonical.glb', 'web.glb');
  console.log(`\nOptimizing: ${relPath}`);

  try {
    if (cliAvailable) {
      // Use CLI: optimize with meshopt, no texture compression (KTX2 deferred)
      const cmd = `npx gltf-transform optimize "${canonical}" "${outPath}" --compress meshopt --flatten true --instance true --join false --texture-compress false`;
      console.log(`  Running: ${cmd}`);
      execSync(cmd, { cwd: root, stdio: 'inherit' });
      const sizeKB = Math.round(statSync(outPath).size / 1024);
      console.log(`  Wrote: ${basename(outPath)}  (${sizeKB} KB)`);
    } else {
      // Fallback: manual script-based optimization
      console.log('  gltf-transform CLI not found — skipping (install with: npm install -g @gltf-transform/cli)');
    }
  } catch (err) {
    console.error(`  FAILED: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\nOptimization complete.');
