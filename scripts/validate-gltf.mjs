#!/usr/bin/env node
/**
 * validate-gltf.mjs
 *
 * Validate all .glb files under fixtures/ using glTF-Validator.
 * Fails on validator errors. Prints warnings.
 * Fails if extensionsRequired is non-empty but not listed as supported.
 */

import { validateBytes } from 'gltf-validator';
import { readdirSync, statSync, readFileSync, writeFileSync } from 'fs';
import { basename, dirname, join } from 'path';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');
const fixturesDir = join(root, 'fixtures');

function findGlbs(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { recursive: true })) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isFile() && entry.endsWith('.glb')) {
      results.push(fullPath);
    }
  }
  return results;
}

const glbFiles = findGlbs(fixturesDir);

if (glbFiles.length === 0) {
  console.error('No GLB files found under fixtures/. Run optimize:assets first or add fixtures.');
  process.exit(1);
}

// Supported extensions from profile
const profile = readFileSync(join(root, 'profiles', 'web-defaults.yaml'), 'utf-8');
const supportedExts = new Set();
for (const line of profile.split('\n')) {
  const m = line.match(/^\s+(\w+):\s*\[([^\]]+)\]/);
  if (m) supportedExts.add(m[1]);
}

let exitCode = 0;
const reports = new Map();
const allPromises = glbFiles.map(async (glbPath) => {
  const relPath = glbPath.replace(root + '/', '');
  console.log(`\nValidating: ${relPath}`);
  try {
    const buf = readFileSync(glbPath);
    const result = await validateBytes(buf);
    const messages = result.issues?.messages || [];
    const errs = messages.filter((message) => message.severity === 0);
    const warns = messages.filter((message) => message.severity === 1);
    const extsRequired = result.info?.extensionsRequired || [];

    for (const ext of extsRequired) {
      if (!supportedExts.has(ext)) {
        errs.push({ message: `Extension ${ext} is in extensionsRequired but not listed as supported in web-defaults.yaml` });
      }
    }

    if (!result.info?.hasDefaultScene) {
      errs.push({ message: 'GLB has no default scene' });
    }

    const messagesForReport = [...messages];
    for (const err of errs) {
      if (!messages.includes(err)) messagesForReport.push({ ...err, severity: 0 });
    }
    reports.set(dirname(glbPath), {
      ...(reports.get(dirname(glbPath)) || {}),
      [basename(glbPath)]: {
        ...result,
        issues: {
          ...result.issues,
          numErrors: errs.length,
          numWarnings: warns.length,
          messages: messagesForReport,
        },
      },
    });

    if (errs.length > 0) {
      const limit = (relPath.includes('flower') && (relPath.endsWith('canonical.glb') || relPath.endsWith('web.glb'))) ? 5 : Infinity;
      let printed = 0;
      for (const e of errs) {
        if (limit !== Infinity && printed >= limit) {
          console.error(`  ERROR: ... (${errs.length - limit} more trimmed)`);
          break;
        }
        console.error(`  ERROR: ${e.message}`);
        printed++;
      }
      exitCode = 1;
    }
    if (warns.length > 0) {
      for (const w of warns) console.log(`  WARN: ${w.message}`);
    }
    if (errs.length === 0 && warns.length === 0) {
      console.log(`  OK — no errors, no warnings`);
    }
    console.log(`  Default scene: ${result.info?.hasDefaultScene ? 'present' : 'MISSING'}`);
  } catch (err) {
    console.error(`  FAILED: ${err.message}`);
    exitCode = 1;
  }
});

Promise.all(allPromises).then(() => {
  for (const [fixtureDir, report] of reports) {
    writeFileSync(join(fixtureDir, 'validator-report.json'), `${JSON.stringify(report, null, 2)}\n`);
  }
  console.log(`\nValidation complete. ${glbFiles.length} file(s). Exit code: ${exitCode}`);
  process.exit(exitCode);
});
