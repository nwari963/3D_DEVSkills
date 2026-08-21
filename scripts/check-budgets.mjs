#!/usr/bin/env node
/**
 * check-budgets.mjs
 *
 * Check a web-optimized GLB against the profile thresholds.
 *
 * Measures from GLB JSON:
 *   - File size (MB)
 *   - Triangle count (index buffer elements / 3, for TRIANGLES mode)
 *   - Material count
 *   - Max texture dimension (from image URIs)
 *   - Animation clip count
 *
 * Usage:
 *   node check-budgets.mjs --input fixtures/static-prop/web.glb --profile product
 */

import { readFileSync, statSync, existsSync, readdirSync } from 'fs';
import { join, basename } from 'path';
import { fileURLToPath } from 'url';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');

// ── Minimal YAML parser ─────────────────────────────────────────────────────
function parseYaml(path) {
  const text = readFileSync(path, 'utf-8');
  const lines = text.split('\n');
  const result = { profiles: {} };
  let currentSection = null;
  let currentProfile = null;

  for (const line of lines) {
    const stripped = line.trim();
    if (!stripped || stripped.startsWith('#')) continue;
    const indent = line.length - line.trimStart().length;

    // Top-level section
    if (indent === 0 && stripped.endsWith(':')) {
      currentSection = stripped.slice(0, -1);
      currentProfile = null;
      result[currentSection] = {};
      continue;
    }

    // Profile section
    if (currentSection === 'profiles' && indent === 2 && stripped.endsWith(':')) {
      currentProfile = stripped.slice(0, -1);
      result.profiles[currentProfile] = {};
      continue;
    }

    // Profile property
    if (currentSection === 'profiles' && currentProfile && indent === 4) {
      const m = stripped.match(/^(\w+):\s*(.+)$/);
      if (m) result.profiles[currentProfile][m[1]] = m[2];
    }

    // Top-level property
    if (currentSection && indent === 2) {
      const m = stripped.match(/^(\w+):\s*(.+)$/);
      if (m) result[currentSection][m[1]] = m[2];
    }
  }
  return result;
}

// ── CLI args ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
let inputFile = '';
let profileName = 'product';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--input' && args[i + 1]) { inputFile = args[++i]; }
  else if (args[i] === '--profile' && args[i + 1]) { profileName = args[++i]; }
}

if (!inputFile) {
  // Default: check all web.glb files under fixtures/
  const entries = readdirSync(join(root, 'fixtures'), { recursive: true });
  for (const entry of entries) {
    const fullPath = join(root, 'fixtures', entry);
    if (statSync(fullPath).isFile() && entry === 'web.glb') {
      inputFile = fullPath;
      break;
    }
  }
}

if (!inputFile || !existsSync(inputFile)) {
  console.error('No GLB to check. Pass --input or add fixtures/*/web.glb.');
  process.exit(1);
}

// ── Load profile ────────────────────────────────────────────────────────────
const profileDef = parseYaml(join(root, 'profiles', 'web-defaults.yaml'));
const p = profileDef.profiles?.[profileName];
if (!p) {
  console.error(`Unknown profile "${profileName}". Available: ${Object.keys(profileDef.profiles || {}).join(', ')}`);
  process.exit(1);
}

// ── Parse GLB ───────────────────────────────────────────────────────────────
const glbBuffer = readFileSync(inputFile);
// GLB layout: 12-byte header, then chunks each with 8-byte prefix (uint32 length, uint32 type)
// First chunk starts at offset 12: length at [12..16], type at [16..20], data at [20..20+length]
const view = new DataView(glbBuffer.buffer, glbBuffer.byteOffset, glbBuffer.byteLength);
const chunkLen = view.getUint32(12, true);   // little-endian
const chunkType = view.getUint32(16, true);
if (chunkType !== 0x4E4F534A) {
  console.error(`First chunk is not JSON (got 0x${chunkType.toString(16)}). Is this a valid GLB?`);
  process.exit(1);
}
const jsonStr = glbBuffer.slice(20, 20 + chunkLen).toString('utf-8').replace(/\0+$/, '');
const gltf = JSON.parse(jsonStr);

// ── Compute metrics ─────────────────────────────────────────────────────────
const fileBytes = glbBuffer.length;
const fileMB = fileBytes / (1024 * 1024);

let triangleCount = 0;
for (const mesh of gltf.meshes || []) {
  for (const prim of mesh.primitives || []) {
    const count = gltf.accessors?.[prim.indices]?.count || 0;
    const mode = prim.mode ?? 4; // glTF spec: default is TRIANGLES (4)
    if (mode === 4) triangleCount += count / 3;
  }
}

const materialCount = gltf.materials?.length || 0;
const animationCount = gltf.animations?.length || 0;

let maxTextureDim = 0;
for (const img of gltf.images || []) {
  const uri = img.uri || '';
  const m = uri.match(/width=(\d+)/);
  if (m) maxTextureDim = Math.max(maxTextureDim, parseInt(m[1]));
}

// ── Compare against profile ─────────────────────────────────────────────────
const maxGLB = parseFloat(p.optimized_glb_mb);
const maxTris = parseInt(p.visible_triangles);
const maxMats = parseInt(p.material_slots);
const maxTex = parseInt(p.max_texture_dim);

const failures = [];
if (fileMB > maxGLB) failures.push(`GLB size ${fileMB.toFixed(2)} MB > ${maxGLB} MB`);
if (triangleCount > maxTris) failures.push(`Triangles ${Math.round(triangleCount)} > ${maxTris}`);
if (materialCount > maxMats) failures.push(`Materials ${materialCount} > ${maxMats}`);
if (maxTextureDim > maxTex) failures.push(`Max texture ${maxTextureDim} > ${maxTex}²`);

console.log(`\nProfile: ${profileName}`);
console.log(`  File:     ${basename(inputFile)}`);
console.log(`  GLB size: ${fileMB.toFixed(3)} MB  (limit: ${maxGLB} MB)`);
console.log(`  Triangles: ${Math.round(triangleCount)}  (limit: ${maxTris})`);
console.log(`  Materials: ${materialCount}  (limit: ${maxMats})`);
console.log(`  Max tex:   ${maxTextureDim}  (limit: ${maxTex}²)`);
console.log(`  Animations: ${animationCount}`);

if (failures.length > 0) {
  console.error(`\nFAIL (${failures.length} budget overrun${failures.length > 1 ? 's' : ''}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('\nPASS — all budgets within profile limits.');
