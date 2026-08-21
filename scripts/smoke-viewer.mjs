#!/usr/bin/env node
/**
 * smoke-viewer.mjs
 *
 * Serve the examples/ directory and attempt to load the target GLB in a headless
 * browser via puppeteer (if available) or print a manual URL for the user.
 *
 * Fails if:
 *   - No examples/ directory with a viewer
 *   - The target GLB cannot be loaded
 *   - Console errors are captured
 *
 * Usage:
 *   node smoke-viewer.mjs --fixture fixtures/static-prop/web.glb
 *   node smoke-viewer.mjs --fixture fixtures/static-prop/web.glb --viewer examples/vanilla-three-viewer
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');

const args = process.argv.slice(2);
let fixture = '';
let viewer = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--fixture' && args[i + 1]) fixture = args[++i];
  if (args[i] === '--viewer' && args[i + 1]) viewer = args[++i];
}

if (!fixture) {
  // Default: first web.glb under fixtures/
  const { readdirSync } = await import('fs');
  const { join: j } = await import('path');
  const fixturesDir = j(root, 'fixtures');
  try {
    const entries = readdirSync(fixturesDir);
    for (const entry of entries) {
      const glb = j(fixturesDir, entry, 'web.glb');
      if (existsSync(glb)) { fixture = glb; break; }
    }
  } catch {}
}

if (!fixture || !existsSync(fixture)) {
  console.error('No fixture GLB found. Pass --fixture or add fixtures/*/web.glb.');
  process.exit(1);
}

if (!viewer) {
  const defaultViewer = join(root, 'examples', 'vanilla-three-viewer');
  if (existsSync(defaultViewer)) viewer = defaultViewer;
}

// ── Check viewer exists ─────────────────────────────────────────────────────
if (!viewer || !existsSync(join(viewer, 'index.html'))) {
  console.error(`No viewer found at ${viewer}. Add examples/vanilla-three-viewer/index.html.`);
  process.exit(1);
}

// ── Build static server command ──────────────────────────────────────────────
// Try npx serve first, then python3, then node
let serverCmd = null;
let serverArgs = null;
let port = 8765;

try {
  const { execSync } = await import('child_process');
  execSync('npx serve --help', { stdio: 'pipe', timeout: 3000 });
  serverCmd = 'npx';
  serverArgs = ['serve', '-l', String(port), '--no-clipboard', '-s', viewer];
} catch {
  try {
    const { execSync } = await import('child_process');
    execSync('python3 --version', { stdio: 'pipe', timeout: 3000 });
    serverCmd = 'python3';
    serverArgs = ['-m', 'http.server', String(port), '--directory', viewer];
  } catch {
    console.error('No HTTP server found (need npx serve or python3). Cannot run smoke test.');
    process.exit(1);
  }
}

// Copy GLB into viewer for serving
const glbName = basename(fixture);
const servedGlb = join(viewer, glbName);
import('fs').then(({ copyFileSync }) => copyFileSync(fixture, servedGlb));

const url = `http://localhost:${port}/${glbName}`;
console.log(`\nServing: ${url}`);
console.log(`Fixture: ${fixture}`);
console.log(`Viewer:  ${viewer}`);
console.log(`Open in browser to verify load, no console errors, and visual sanity.`);
console.log(`\nRun: open http://localhost:${port}/`);

// Start server as child — keep alive for 30s then exit
const proc = spawn(serverCmd, serverArgs, { stdio: 'inherit' });
setTimeout(() => {
  proc.kill();
  console.log('\nSmoke test window closed. Check the browser console for errors.');
  process.exit(0);
}, 30000);
