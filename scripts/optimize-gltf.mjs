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
 * Textures use KTX2/Basis when the Khronos `ktx` binary is available;
 * WebP is a development-only transfer-size fallback when it is absent.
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

if (!cliAvailable) {
  console.error('gltf-transform CLI not found. Run: npm install');
  process.exit(1);
}

// KTX2 (the profile default for textures) requires the external `ktx` binary
// from Khronos KTX-Software. When it is absent we fall back to WebP, which
// shrinks transfer size but NOT GPU memory — so the fallback is reported
// loudly rather than passing silently as if the profile were satisfied.
let ktxAvailable = false;
try {
  execSync('command -v ktx', { stdio: 'pipe' });
  ktxAvailable = true;
} catch {
  ktxAvailable = false;
}

const textureMode = ktxAvailable ? 'ktx2' : 'webp';
if (!ktxAvailable) {
  console.log('NOTE: `ktx` binary not found — falling back to WebP for textures.');
  console.log('      WebP reduces file size but not GPU memory; KTX2 is the real');
  console.log('      VRAM path. Install KTX-Software to satisfy the profile:');
  console.log('      https://github.com/KhronosGroup/KTX-Software/releases');
}

for (const canonical of canons) {
  const relPath = canonical.replace(root + '/', '');
  const outPath = canonical.replace('canonical.glb', 'web.glb');
  console.log(`\nOptimizing: ${relPath}`);

  try {
    const cmd = `npx gltf-transform optimize "${canonical}" "${outPath}"` +
                ` --compress meshopt --flatten true --instance true --join false` +
                ` --texture-compress ${textureMode}`;
    console.log(`  Running: ${cmd}`);
    execSync(cmd, { cwd: root, stdio: 'inherit' });

    const sizeKB = (statSync(outPath).size / 1024).toFixed(2);
    console.log(`  Wrote: ${basename(outPath)}  (${sizeKB} KB, textures: ${textureMode})`);
  } catch (err) {
    console.error(`  FAILED: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log(`\nOptimization complete. Texture mode: ${textureMode}${ktxAvailable ? '' : ' (fallback)'}`);
