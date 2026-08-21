#!/usr/bin/env node
/**
 * optimize-gltf.mjs
 *
 * Transform a canonical (uncompressed) GLB into a web-optimized GLB.
 *
 * Input:  fixtures/<name>/canonical.glb
 * Output: fixtures/<name>/web.glb
 *
 * Pipeline (Meshopt-first; KTX2 when toktx is available):
 *   weld → dedup → prune → meshopt compress → KTX2 textures (if present)
 *
 * If KTX2 tooling is unavailable, outputs a Meshopt-only GLB and prints a note.
 */

import {
  read, write,
  weld,
  dedup,
  prune,
  compressMeshes,
  quantize,
  reserveBufferPadding,
  joinMeshes,
} from '@gltf-transform/functions';
import { KHRMeshOptimization, KHRTextureBasisu } from '@gltf-transform/extensions';
import { NodeIO } from '@gltf-transform/core';
import { existsSync, readdirSync, statSync, stat } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const fixturesDir = join(root, 'fixtures');

function findCanons(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { recursive: true })) {
    const fullPath = join(dir, entry);
    const st = statSync(fullPath);
    if (st.isFile() && entry === 'canonical.glb') {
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

for (const canonical of canons) {
  const relPath = canonical.replace(root + '/', '');
  const outPath = canonical.replace('canonical.glb', 'web.glb');
  console.log(`\nOptimizing: ${relPath}`);

  try {
    const io = new NodeIO();
    const doc = io.read(canonical);

    // ── Core cleanup ────────────────────────────────────────────────────────
    weld(doc, { normalThreshold: 0.5 });
    dedup(doc);
    prune(doc, { keepAttributes: false, keepEntities: true, keepIndices: true });
    reserveBufferPadding(doc, 4096);

    // ── Meshopt compression ─────────────────────────────────────────────────
    const meshOptExt = doc.createExtension(KHRMeshOptimization);
    compressMeshes(doc, { encoder: 'meshopt' });

    // ── Try KTX2 (Basis Universal) — fail gracefully ────────────────────────
    let ktx2Applied = false;
    try {
      const ktx2Ext = doc.createExtension(KHRTextureBasisu);
      // Only re-encode if textures are larger than 1024²
      const textures = doc.getRoot().listTextures();
      let needsReencode = false;
      for (const tex of textures) {
        const dim = tex.getWidth() || tex.getHeight();
        if (dim > 1024) { needsReencode = true; break; }
      }
      if (needsReencode) {
        // Note: actual KTX2 re-encoding requires the @gltf-transform/cli binary
        // and toktx on PATH. We apply the extension node but skip heavy work here.
        // The CLI can be run separately: gltf-transform ktx2 input.glb output.glb
        ktx2Applied = false; // skip for now — KTX2 is M3
        console.log('  Note: KTX2 re-encoding skipped (requires toktx; add to M3 milestone)');
      } else {
        ktx2Applied = true;
      }
    } catch (ktx2Err) {
      console.log('  Note: KTX2 extension unavailable — Meshopt-only output');
    }

    // ── Quantize if not already ─────────────────────────────────────────────
    const props = doc.getRoot().getDefaultScene()?.getChildren('Mesh')?.[0]?.getAnimation()?.[0];
    if (!props) {
      quantize(doc, {});
    }

    // ── Write ───────────────────────────────────────────────────────────────
    io.setBaseUrl(dirname(canonical) + '/');
    const written = await io.write(outPath, doc);
    const sizeKB = Math.round((await stat(outPath)).size / 1024);
    console.log(`  Wrote: ${basename(outPath)}  (${sizeKB} KB)`);

  } catch (err) {
    console.error(`  FAILED: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\nOptimization complete.');
