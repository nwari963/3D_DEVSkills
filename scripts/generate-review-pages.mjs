#!/usr/bin/env node
/** Generate one review page per fixture from existing QA evidence. */

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const fixturesDir = join(root, 'fixtures');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function readJson(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

function statusFromQa(qa) {
  const match = qa?.match(/^\*\*Status:\*\*\s*(\w+)/m);
  return match?.[1] ?? 'conditional';
}

function artifactLinks(dir) {
  const names = [
    'asset-brief.md',
    'source.blend',
    'source.py',
    'canonical.glb',
    'web.glb',
    'beauty.png',
    'clay.png',
    'wireframe.png',
    'metrics.json',
    'qa-report.md',
  ];
  return names
    .filter((name) => existsSync(join(dir, name)))
    .map((name) => `<li><a href="${encodeURI(name)}">${escapeHtml(name)}</a></li>`)
    .join('\n');
}

function pageForFixture(name) {
  const dir = join(fixturesDir, name);
  const metrics = readJson(join(dir, 'metrics.json'));
  const qa = existsSync(join(dir, 'qa-report.md'))
    ? readFileSync(join(dir, 'qa-report.md'), 'utf8').replace(/[ \\t]+$/gm, '')
    : '';
  const status = statusFromQa(qa);
  const preview = existsSync(join(dir, 'beauty.png')) ? 'beauty.png' : null;
  const metricRows = metrics
    ? Object.entries(metrics)
        .map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(JSON.stringify(value))}</td></tr>`)
        .join('\n')
    : '<tr><td colspan="2">No runtime metrics captured yet.</td></tr>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>3D Review — ${escapeHtml(name)}</title>
<style>
:root { color-scheme: dark; font-family: system-ui, sans-serif; }
body { max-width: 1100px; margin: 0 auto; padding: 24px; background: #10141b; color: #edf2f7; }
h1 { margin-bottom: 4px; } h2 { margin-top: 28px; }
.badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: ${status === 'pass' ? '#166534' : '#92400e'}; }
.hero { max-width: 640px; width: 100%; border-radius: 10px; border: 1px solid #334155; }
table { border-collapse: collapse; width: 100%; } th, td { text-align: left; padding: 8px; border-bottom: 1px solid #334155; }
a { color: #7dd3fc; } pre { white-space: pre-wrap; background: #0b0f14; padding: 16px; border-radius: 8px; overflow: auto; }
</style>
</head>
<body>
<h1>${escapeHtml(name)}</h1>
<p><span class="badge">${escapeHtml(status)}</span> Generated from current fixture evidence.</p>
<p><button id="start">Start review</button> <button id="approve" disabled>Approve</button> <button id="reject" disabled>Reject</button> <span id="elapsed">No review timing recorded.</span></p>
${preview ? `<img class="hero" src="${preview}" alt="Primary preview for ${escapeHtml(name)}">` : '<p>No primary preview exists.</p>'}
<h2>Runtime metrics</h2>
<table><tbody>${metricRows}</tbody></table>
<h2>Artifacts</h2>
<ul>${artifactLinks(dir)}</ul>
<h2>QA report</h2>
<pre>${escapeHtml(qa || 'No QA report exists yet.')}</pre>
<script>
const started = document.getElementById('start');
const approve = document.getElementById('approve');
const reject = document.getElementById('reject');
const elapsed = document.getElementById('elapsed');
const storageKey = ${JSON.stringify('review-' + name)};
let startedAt = null;
const prior = JSON.parse(localStorage.getItem(storageKey) || 'null');
if (prior) elapsed.textContent = prior.result + ' recorded in ' + prior.elapsedSeconds + 's.';
started.addEventListener('click', () => {
  startedAt = performance.now();
  approve.disabled = false;
  reject.disabled = false;
  elapsed.textContent = 'Review in progress.';
});
function recordDecision(result) {
  if (startedAt === null) return;
  const seconds = Math.round((performance.now() - startedAt) / 100) / 10;
  localStorage.setItem(storageKey, JSON.stringify({
    fixture: ${JSON.stringify(name)}, result, elapsedSeconds: seconds,
    recordedAt: new Date().toISOString()
  }));
  elapsed.textContent = result + ' recorded in ' + seconds + 's.';
  approve.disabled = true;
  reject.disabled = true;
}
approve.addEventListener('click', () => recordDecision('Approved'));
reject.addEventListener('click', () => recordDecision('Rejected'));
</script>
</body>
</html>
`;
}

const fixtures = readdirSync(fixturesDir)
  .filter((name) => statSync(join(fixturesDir, name)).isDirectory())
  .filter((name) => existsSync(join(fixturesDir, name, 'web.glb')))
  .sort();

if (fixtures.length === 0) {
  console.error('No fixtures with web.glb found.');
  process.exit(1);
}

for (const fixture of fixtures) {
  const output = join(fixturesDir, fixture, 'review.html');
  writeFileSync(output, pageForFixture(fixture));
  console.log(`Wrote ${output}`);
}

console.log(`Generated ${fixtures.length} review page(s).`);
