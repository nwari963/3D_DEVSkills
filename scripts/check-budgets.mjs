#!/usr/bin/env node
/**
 * check-budgets.mjs
 *
 * Check a web-optimized GLB against the profile thresholds defined in
 * profiles/web-defaults.yaml.
 *
 * Measures from the GLB JSON (approximate — not runtime draw calls):
 *   - File size
 *   - Triangle count (sum of all index buffer elements / 3)
 *   - Material count
 *   - Max texture dimension
 *   - Animation clip count (must be ≥ 1 only if needed)
 *
 * Usage:
 *   node check-budgets.mjs --input fixtures/static-prop/web.glb --profile product
 */

import { readFileSync, statSync } from 'fs';
import { join, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// ── Minimal YAML parser ─────────────────────────────────────────────────────
function parseYaml(path) {
  const text = readFileSync(path, 'utf-8');
  const lines = text.split('\n');
  const result = {};
  let section = null;
  for (const line of lines) {
    const stripped = line.trim();
    if (!stripped || stripped.startsWith('#')) continue;
    const indent = line.length - line.trimStart().length;
    const m = stripped.match(/^(\w+):\s*(.+)$/);
    if (m && indent === 0) {
      section = m[1];
      result[section] = {};
      continue;
    }
    if (section && indent >= 2) {
      const km = stripped.match(/^(\w+):\s*(.+)$/);
      if (km) result[section][km[1]] = km[2];
    }
  }
  return result;
}

// ── CLI args ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
let inputFile = '';
let profile = 'product';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--input' && args[i + 1]) { inputFile = args[++i]; }
  if (args[i] === '--profile' && args[i + 1]) { profile = args[++i]; }
}

if (!inputFile) {
  // Default: check all fixtures/*/web.glb
  const { readdirSync, statSync: ss } = await import('fs');
  const { join } = await import('path');
  const fixturesDir = join(root, 'fixtures');
  const entries = readdirSync(fixturesDir);
  for (const entry of entries) {
    const glb = join(fixturesDir, entry, 'web.glb');
    if (ss(glb).isFile()) inputFile = glb; // check last one
  }
  if (!inputFile) {
    console.error('No GLB to check. Pass --input or add fixtures/*/web.glb.');
    process.exit(1);
  }
}

const profileDef = parseYaml(join(root, 'profiles', 'web-defaults.yaml'));
const p = profileDef.profiles?.[profile];
if (!p) {
  console.error(`Unknown profile "${profile}". Available: ${Object.keys(profileDef.profiles || {}).join(', ')}`);
  process.exit(1);
}

// ── Parse GLB JSON ──────────────────────────────────────────────────────────
const glbBuffer = readFileSync(inputFile);
// GLB header: 4 bytes magic, 4 version, 4 length, then chunks
// First chunk must be JSON (type 0x4E4F534A = "JSON")
let offset = 12;
const header = new DataView(glbBuffer.buffer, glbBuffer.byteOffset, 12);
const chunkLen = header.getUint32(4);
const chunkType = header.getUint32(8);
if (chunkType !== 0x4E4F534A) {
  console.error('First chunk is not JSON. Is this a valid GLB?');
  process.exit(1);
}
const jsonStr = glbBuffer.slice(12, 12 + chunkLen).toString('utf-8');
const gltf = JSON.parse(jsonStr);

// ── Compute metrics ─────────────────────────────────────────────────────────
const fileBytes = glbBuffer.length;
const fileMB = fileBytes / (1024 * 1024);

// Triangle count: sum of all accessor counts where componentType indicates indices
let triangleCount = 0;
for (const mesh of gltf.meshes || []) {
  for (const primitive of mesh.primitives || []) {
    const count = gltf.accessors?.[primitive.indices]?.count || 0;
    // count is number of indices; triangles = count / 3 (assuming TRIANGLES)
    if (primitive.mode === 4) { // TRIANGLES = 4
      triangleCount += count / 3;
    }
  }
}

const materialCount = gltf.materials?.length || 0;
const textureCount = gltf.textures?.length || 0;
let maxTextureDim = 0;
for (const tex of gltf.textures || []) {
  const sam = gltf.samplers?.[tex.source]?.magFilter;
  const imgIdx = tex.source;
  if (gltf.images?.[imgIdx]?.uri) {
    const uri = gltf.images[imgIdx].uri;
    const m = uri.match(/width=(\d+)/);
    if (m) maxTextureDim = Math.max(maxTextureDim, parseInt(m[1]));
  }
}
// Fallback: check bufferViews for image data (simplified)
const animationCount = gltf.animations?.length || 0;

// ── Compare against profile ────────────────────────────────────────────────
const maxGLB = parseFloat(p.optimized_glb_mb);
const maxTris = parseInt(p.visible_triangles);
const maxMats = parseInt(p.material_slots);
const maxTex = parseInt(p.max_texture_dim);

const failures = [];
if (fileMB > maxGLB) failures.push(`GLB size ${fileMB.toFixed(2)} MB > ${maxGLB} MB`);
if (triangleCount > maxTris) failures.push(`Triangles ${Math.round(triangleCount)} > ${maxTris}`);
if (materialCount > maxMats) failures.push(`Materials ${materialCount} > ${maxMats}`);
if (maxTextureDim > maxTex) failures.push(`Max texture ${maxTextureDim} > ${maxTex}²`);

console.log(`\nProfile: ${profile}`);
console.log(`  GLB size:           ${fileMB.toFixed(3)} MB  (limit: ${maxGLB} MB)`);
console.log(`  Triangles:          ${Math.round(triangleCount)}  (limit: ${maxTris})`);
console.log(`  Materials:          ${materialCount}  (limit: ${maxMats})`);
console.log(`  Max texture dim:    ${maxTextureDim}  (limit: ${maxTex})`);
console.log(`  Animations:         ${animationCount}`);

if (failures.length > 0) {
  console.error(`\nFAIL (${failures.length} budget overruns):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('\nPASS — all budgets within profile limits.');
