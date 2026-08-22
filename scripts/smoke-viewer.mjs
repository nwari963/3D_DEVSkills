#!/usr/bin/env node
/**
 * smoke-viewer.mjs
 *
 * Browser smoke gate: serves the viewer example, loads the optimized GLB in a
 * headless browser, and FAILS on anything that would ship broken.
 *
 * Fails on:
 *   - missing viewer or fixture
 *   - GLB load error
 *   - any console error or page error
 *   - any failed network request
 *   - model never reaching loaded state (timeout)
 *   - draw calls over the profile budget
 *
 * Writes runtime metrics to .cache/asset-metrics/<name>/metrics.json for check-budgets.
 *
 * Usage:
 *   node smoke-viewer.mjs
 *   node smoke-viewer.mjs --fixture fixtures/web-hero/web.glb --profile product
 *   node smoke-viewer.mjs --headed          # watch it run
 */

import { existsSync, readdirSync, readFileSync, writeFileSync, copyFileSync, unlinkSync, mkdirSync, rmSync } from 'fs';
import { join, basename, dirname } from 'path';
import { createServer } from 'http';
import { extname } from 'path';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');

// ── Args ─────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
let fixture = '';
let viewer = '';
let profileName = 'product';
let headed = false;
let metricsDir = join(root, '.cache', 'asset-metrics');

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--fixture' && args[i + 1]) fixture = args[++i];
  else if (args[i] === '--viewer' && args[i + 1]) viewer = args[++i];
  else if (args[i] === '--profile' && args[i + 1]) profileName = args[++i];
  else if (args[i] === '--headed') headed = true;
  else if (args[i] === '--metrics-dir' && args[i + 1]) metricsDir = args[++i];
}

// ── Resolve fixtures ─────────────────────────────────────────────────────────
// With no --fixture, smoke EVERY fixtures/<name>/web.glb. Testing only the
// first one lets a broken second asset ship green.
let fixtures = [];
if (fixture) {
  fixtures = [fixture];
} else {
  const fixturesDir = join(root, 'fixtures');
  for (const entry of readdirSync(fixturesDir).sort()) {
    const glb = join(fixturesDir, entry, 'web.glb');
    if (existsSync(glb)) fixtures.push(glb);
  }
}
if (fixtures.length === 0) {
  console.error('FAIL: no fixture GLB found. Run assets:sync or pass --fixture.');
  process.exit(1);
}
for (const f of fixtures) {
  if (!existsSync(f)) {
    console.error(`FAIL: no such fixture: ${f}`);
    process.exit(1);
  }
}

// ── Resolve viewer ───────────────────────────────────────────────────────────
if (!viewer) viewer = join(root, 'examples', 'vanilla-three-viewer');
if (!existsSync(join(viewer, 'index.html'))) {
  console.error(`FAIL: no viewer at ${viewer}`);
  process.exit(1);
}

// ── Budget: draw calls ───────────────────────────────────────────────────────
function readDrawCallBudget(profile) {
  const yaml = readFileSync(join(root, 'profiles', 'web-defaults.yaml'), 'utf-8');
  const lines = yaml.split('\n');
  let inProfiles = false, current = null;
  for (const line of lines) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    const indent = line.length - line.trimStart().length;
    if (indent === 0) inProfiles = s.startsWith('profiles:');
    else if (inProfiles && indent === 2 && s.endsWith(':')) current = s.slice(0, -1);
    else if (inProfiles && current === profile && indent === 4) {
      const m = s.match(/^draw_calls:\s*(\d+)/);
      if (m) return parseInt(m[1], 10);
    }
  }
  return null;
}
const drawCallBudget = readDrawCallBudget(profileName);
rmSync(metricsDir, { recursive: true, force: true });

// ── Static server (no external dep) ──────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ktx2': 'image/ktx2',
  '.wasm': 'application/wasm',
};

// Track GLB copies made into the viewer dir so they can be removed on exit.
const servedCopies = [];

// Any path the server could not resolve — surfaced in the report.
let missing = [];

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  // Browsers request /favicon.ico unprompted; answer it so it is not
  // mistaken for a genuine missing asset.
  if (urlPath === '/favicon.ico') {
    res.writeHead(204); res.end(); return;
  }

  // /vendor/three/* is served from node_modules so the smoke test runs offline.
  let filePath;
  if (urlPath.startsWith('/vendor/three/')) {
    filePath = join(root, 'node_modules', 'three', urlPath.slice('/vendor/three/'.length));
  } else {
    filePath = join(viewer, urlPath === '/' ? 'index.html' : urlPath);
  }

  if (!existsSync(filePath)) {
    missing.push(urlPath);
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});

function cleanup() {
  try { server.close(); } catch {}
  for (const p of servedCopies) { try { unlinkSync(p); } catch {} }
}

const port = await new Promise((resolve) => {
  server.listen(0, '127.0.0.1', () => resolve(server.address().port));
});

console.log(`Viewer:  ${viewer.replace(root + '/', '')}`);
console.log(`Profile: ${profileName}${drawCallBudget ? ` (draw-call limit ${drawCallBudget})` : ''}`);
console.log(`Fixtures: ${fixtures.length}\n`);

// ── Drive a real browser ─────────────────────────────────────────────────────
let puppeteer;
try {
  puppeteer = (await import('puppeteer')).default;
} catch {
  cleanup();
  console.error('FAIL: puppeteer is not installed. Run: npm install --save-dev puppeteer');
  process.exit(1);
}

const browser = await puppeteer.launch({
  headless: !headed,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});

let exitCode = 0;

try {
  for (const fx of fixtures) {
    const rel = fx.replace(root + '/', '');
    console.log(`── ${rel}`);

    // Serve this GLB from the viewer dir. Always overwrite: a stale copy from
    // an earlier run would silently make the test pass against another asset.
    const glbName = basename(fx);
    const servedGlb = join(viewer, glbName);
    if (!existsSync(servedGlb)) servedCopies.push(servedGlb);
    copyFileSync(fx, servedGlb);

    // Per-fixture collectors.
    missing = [];
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    const url = `http://127.0.0.1:${port}/?glb=${encodeURIComponent(glbName)}`;
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.url()} — ${req.failure()?.errorText || 'failed'}`);
    });

    const checks = [];
    const add = (ok, label, detail = '') => {
      checks.push({ ok, label, detail });
      if (!ok) exitCode = 1;
    };

    let state = null;
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });

      // Wait for the viewer to report loaded or error.
      await page.waitForFunction(
        () => window.__viewerState && (window.__viewerState.loaded || window.__viewerState.error),
        { timeout: 30000 }
      ).catch(() => {});

      // Let a few frames render so renderer.info is populated.
      await new Promise((r) => setTimeout(r, 1200));
      state = await page.evaluate(() => window.__viewerState || null);
    } catch (err) {
      add(false, 'page loaded', err.message);
    }

    add(!!state, 'viewer initialized', state ? '' : 'window.__viewerState missing');
    add(!!state?.loaded, 'GLB loaded',
        state?.error ? `error: ${state.error}` : (state?.loaded ? '' : 'never reached loaded state'));
    add(consoleErrors.length === 0, 'no console errors', consoleErrors.slice(0, 3).join(' | '));
    add(pageErrors.length === 0, 'no uncaught page errors', pageErrors.slice(0, 3).join(' | '));
    add(failedRequests.length === 0, 'no failed requests', failedRequests.slice(0, 3).join(' | '));
    add(missing.length === 0, 'no missing resources', missing.slice(0, 5).join(' | '));

    const m = state?.metrics;
    if (m) {
      add(m.drawCalls > 0, 'renderer produced draw calls', `${m.drawCalls}`);
      if (drawCallBudget != null) {
        add(m.drawCalls <= drawCallBudget, `draw calls within ${profileName} budget`,
            `${m.drawCalls} / ${drawCallBudget}`);
      }
    } else {
      add(false, 'runtime metrics captured', 'no metrics reported');
    }

    for (const c of checks) {
      console.log(`  ${c.ok ? 'PASS' : 'FAIL'}  ${c.label}${c.detail ? `  (${c.detail})` : ''}`);
    }

    if (m) {
      console.log(`  metrics: ${m.drawCalls} draw calls, ${m.triangles} tris, ` +
                  `${m.textures} textures, ${m.geometries} geometries, ${m.frameMs}ms`);

      const metricsPath = join(metricsDir, basename(dirname(fx)), 'metrics.json');
      mkdirSync(dirname(metricsPath), { recursive: true });
      writeFileSync(metricsPath, JSON.stringify({
        fixture: basename(fx),
        profile: profileName,
        capturedAt: new Date().toISOString(),
        ...m,
      }, null, 2) + '\n');
      console.log(`  wrote ${metricsPath.replace(root + '/', '')}`);
    }

    console.log('');
    await page.close();
  }
} catch (err) {
  console.error(`\nFAIL: ${err.message}`);
  exitCode = 1;
} finally {
  await browser.close();
  cleanup();
}

console.log(exitCode === 0
  ? `Smoke test PASSED — ${fixtures.length} fixture(s).`
  : 'Smoke test FAILED.');
process.exit(exitCode);
