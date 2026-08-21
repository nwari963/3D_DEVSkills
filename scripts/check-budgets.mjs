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
import { join, basename, dirname } from 'path';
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

// ── Resolve targets ─────────────────────────────────────────────────────────
// With no --input, check EVERY fixtures/<name>/web.glb so CI cannot silently
// pass by only inspecting the first asset it happens to find.
let targets = [];
if (inputFile) {
  targets = [inputFile];
} else {
  const fixturesDir = join(root, 'fixtures');
  for (const entry of readdirSync(fixturesDir, { recursive: true })) {
    const rel = String(entry);
    if (basename(rel) !== 'web.glb') continue;
    const fullPath = join(fixturesDir, rel);
    if (statSync(fullPath).isFile()) targets.push(fullPath);
  }
}

if (targets.length === 0) {
  console.error('No GLB to check. Pass --input or add fixtures/*/web.glb.');
  process.exit(1);
}
for (const t of targets) {
  if (!existsSync(t)) {
    console.error(`No such GLB: ${t}`);
    process.exit(1);
  }
}

// ── Load profile ────────────────────────────────────────────────────────────
const profileDef = parseYaml(join(root, 'profiles', 'web-defaults.yaml'));
const p = profileDef.profiles?.[profileName];
if (!p) {
  console.error(`Unknown profile "${profileName}". Available: ${Object.keys(profileDef.profiles || {}).join(', ')}`);
  process.exit(1);
}

// ── Check each target ───────────────────────────────────────────────────────
const maxGLB  = parseFloat(p.optimized_glb_mb);
const maxTris = parseInt(p.visible_triangles);
const maxMats = parseInt(p.material_slots);
const maxTex  = parseInt(p.max_texture_dim);

console.log(`\nProfile: ${profileName}`);

let anyFailed = false;

for (const target of targets) {
  const glbBuffer = readFileSync(target);

  // GLB layout: 12-byte header, then chunks each with an 8-byte prefix
  // (uint32 length, uint32 type). First chunk: length [12..16], type [16..20],
  // data [20..20+length].
  const view = new DataView(glbBuffer.buffer, glbBuffer.byteOffset, glbBuffer.byteLength);
  const chunkLen = view.getUint32(12, true);   // little-endian
  const chunkType = view.getUint32(16, true);
  if (chunkType !== 0x4E4F534A) {
    console.error(`  ${basename(target)}: first chunk is not JSON (got 0x${chunkType.toString(16)}). Not a valid GLB.`);
    anyFailed = true;
    continue;
  }

  const jsonStr = glbBuffer.slice(20, 20 + chunkLen).toString('utf-8').replace(/\0+$/, '');
  let gltf;
  try {
    gltf = JSON.parse(jsonStr);
  } catch (err) {
    console.error(`  ${basename(target)}: JSON chunk is not parseable — ${err.message}`);
    anyFailed = true;
    continue;
  }

  // ── Measure ───────────────────────────────────────────────────────────────
  const fileMB = glbBuffer.length / (1024 * 1024);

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
    const m = (img.uri || '').match(/width=(\d+)/);
    if (m) maxTextureDim = Math.max(maxTextureDim, parseInt(m[1]));
  }

  // Runtime draw calls, when the smoke test has recorded them.
  let drawCalls = null;
  const metricsPath = join(dirname(target), 'metrics.json');
  if (existsSync(metricsPath)) {
    try { drawCalls = JSON.parse(readFileSync(metricsPath, 'utf-8')).drawCalls ?? null; } catch {}
  }
  const maxDrawCalls = p.draw_calls ? parseInt(p.draw_calls) : null;

  // ── Compare ───────────────────────────────────────────────────────────────
  const failures = [];
  if (fileMB > maxGLB) failures.push(`GLB size ${fileMB.toFixed(2)} MB > ${maxGLB} MB`);
  if (triangleCount > maxTris) failures.push(`Triangles ${Math.round(triangleCount)} > ${maxTris}`);
  if (materialCount > maxMats) failures.push(`Materials ${materialCount} > ${maxMats}`);
  if (maxTextureDim > maxTex) failures.push(`Max texture ${maxTextureDim} > ${maxTex}²`);
  if (drawCalls != null && maxDrawCalls != null && drawCalls > maxDrawCalls) {
    failures.push(`Draw calls ${drawCalls} > ${maxDrawCalls}`);
  }

  console.log(`\n  ${target.replace(root + '/', '')}`);
  console.log(`    GLB size:   ${fileMB.toFixed(3)} MB  (limit: ${maxGLB} MB)`);
  console.log(`    Triangles:  ${Math.round(triangleCount)}  (limit: ${maxTris})`);
  console.log(`    Materials:  ${materialCount}  (limit: ${maxMats})`);
  console.log(`    Max tex:    ${maxTextureDim}  (limit: ${maxTex}²)`);
  console.log(`    Animations: ${animationCount}`);
  console.log(`    Draw calls: ${drawCalls != null ? `${drawCalls}  (limit: ${maxDrawCalls ?? 'n/a'})` : 'not measured — run smoke:viewer'}`);

  if (failures.length > 0) {
    anyFailed = true;
    console.error(`    FAIL (${failures.length} budget overrun${failures.length > 1 ? 's' : ''}):`);
    for (const f of failures) console.error(`      - ${f}`);
  } else {
    console.log(`    PASS`);
  }
}

if (anyFailed) {
  console.error(`\nBudget check FAILED.`);
  process.exit(1);
}
console.log(`\nBudget check PASSED — ${targets.length} asset(s) within ${profileName} limits.`);
