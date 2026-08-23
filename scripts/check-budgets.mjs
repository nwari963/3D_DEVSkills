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
let metricsDir = join(root, '.cache', 'asset-metrics');

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--input' && args[i + 1]) { inputFile = args[++i]; }
  else if (args[i] === '--profile' && args[i + 1]) { profileName = args[++i]; }
  else if (args[i] === '--metrics-dir' && args[i + 1]) { metricsDir = args[++i]; }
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

  // Texture dimensions. Images are usually embedded in the GLB binary chunk
  // rather than carrying a URI, so read the real dimensions out of each image
  // header. A regex over `uri` reports 0 for every embedded texture, which
  // would make the texture budget silently unenforceable.
  const binChunkStart = 20 + chunkLen + ((4 - (chunkLen % 4)) % 4);
  let binOffset = null;
  if (binChunkStart + 8 <= glbBuffer.length) {
    const binType = view.getUint32(binChunkStart + 4, true);
    if (binType === 0x004E4942) binOffset = binChunkStart + 8; // 'BIN'
  }

  function imageDims(buf) {
    // PNG: 8-byte signature, then IHDR with width/height as big-endian uint32.
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) {
      return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
    }
    // WebP (VP8L / VP8 / VP8X) — RIFF container.
    if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF'
        && buf.toString('ascii', 8, 12) === 'WEBP') {
      const fourcc = buf.toString('ascii', 12, 16);
      if (fourcc === 'VP8X') {
        return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
      }
      if (fourcc === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return [1 + (b & 0x3FFF), 1 + ((b >> 14) & 0x3FFF)];
      }
      if (fourcc === 'VP8 ') {
        return [buf.readUInt16LE(26) & 0x3FFF, buf.readUInt16LE(28) & 0x3FFF];
      }
    }
    // KTX2: 12-byte identifier, then vkFormat, typeSize, pixelWidth/Height.
    if (buf.length >= 28 && buf[0] === 0xAB && buf.toString('ascii', 1, 4) === 'KTX') {
      return [buf.readUInt32LE(20), buf.readUInt32LE(24)];
    }
    return null;
  }

  let maxTextureDim = 0;
  let undetectedTextures = 0;
  for (const img of gltf.images || []) {
    let dims = null;

    if (img.bufferView != null && binOffset != null) {
      const bv = gltf.bufferViews?.[img.bufferView];
      if (bv) {
        const start = binOffset + (bv.byteOffset || 0);
        dims = imageDims(glbBuffer.subarray(start, start + bv.byteLength));
      }
    } else if (img.uri) {
      const m = img.uri.match(/width=(\d+)/);
      if (m) dims = [parseInt(m[1]), parseInt(m[1])];
    }

    if (dims) maxTextureDim = Math.max(maxTextureDim, dims[0], dims[1]);
    else undetectedTextures++;
  }

  // Runtime draw calls, when the smoke test has recorded them.
  let drawCalls = null;
  const metricsPath = join(metricsDir, basename(dirname(target)), 'metrics.json');
  if (existsSync(metricsPath)) {
    try { drawCalls = JSON.parse(readFileSync(metricsPath, 'utf-8')).drawCalls ?? null; } catch {}
  }
  const maxDrawCalls = p.draw_calls ? parseInt(p.draw_calls) : null;

  const textureTotal = gltf.images?.length || 0;

  // ── Compare ───────────────────────────────────────────────────────────────
  const failures = [];
  if (fileMB > maxGLB) failures.push(`GLB size ${fileMB.toFixed(2)} MB > ${maxGLB} MB`);
  if (triangleCount > maxTris) failures.push(`Triangles ${Math.round(triangleCount)} > ${maxTris}`);
  if (materialCount > maxMats) failures.push(`Materials ${materialCount} > ${maxMats}`);
  if (maxTextureDim > maxTex) failures.push(`Max texture ${maxTextureDim} > ${maxTex}²`);
  if (undetectedTextures > 0) {
    failures.push(`${undetectedTextures} texture(s) with unreadable dimensions — cannot verify budget`);
  }
  if (drawCalls != null && maxDrawCalls != null && drawCalls > maxDrawCalls) {
    failures.push(`Draw calls ${drawCalls} > ${maxDrawCalls}`);
  }

  console.log(`\n  ${target.replace(root + '/', '')}`);
  console.log(`    GLB size:   ${fileMB.toFixed(3)} MB  (limit: ${maxGLB} MB)`);
  console.log(`    Triangles:  ${Math.round(triangleCount)}  (limit: ${maxTris})`);
  console.log(`    Materials:  ${materialCount}  (limit: ${maxMats})`);
  console.log(`    Max tex:    ${textureTotal === 0 ? 'none' : `${maxTextureDim}`}  (limit: ${maxTex}²)${undetectedTextures ? `  [${undetectedTextures} undetected]` : ''}`);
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
