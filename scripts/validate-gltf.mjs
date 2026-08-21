#!/usr/bin/env node
/**
 * validate-gltf.mjs
 *
 * Validate all .glb files under fixtures/ using glTF-Validator.
 * Fails on validator errors. Prints warnings.
 * Fails if extensionsRequired is non-empty but not listed as supported for the chosen runtime.
 */

import { Validator } from 'gltf-validator';
import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const fixturesDir = join(import.meta.dirname, '..', 'fixtures');
const profileFile = join(import.meta.dirname, '..', 'profiles', 'web-defaults.yaml');

// ── Minimal YAML parser (no external dep) ───────────────────────────────────
function parseYaml(path) {
  const text = readFileSync(path, 'utf-8');
  // Only parse the extensions_required section we need
  const lines = text.split('\n');
  const result = { extensions: {} };
  let inExt = false;
  for (const line of lines) {
    if (line.trim().startsWith('extensions_required:')) {
      inExt = true;
      continue;
    }
    if (inExt) {
      const m = line.match(/^\s+(\S.+?):\s+\[([^\]]+)\]/);
      if (m) {
        result.extensions[m[1]] = m[2].split(',').map(s => s.trim());
      } else if (!line.startsWith(' ') && line.trim() !== '') {
        inExt = false;
      }
    }
  }
  return result;
}

const supported = parseYaml(profileFile).extensions;

function isSupported(extName) {
  const supportedList = supported[extName];
  return supportedList && supportedList.length > 0;
}

// ── Collect GLB paths ───────────────────────────────────────────────────────
function findGlbs(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { recursive: true })) {
    const fullPath = join(dir, entry);
    const st = statSync(fullPath);
    if (st.isFile() && entry.endsWith('.glb')) {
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

// ── Validate each ───────────────────────────────────────────────────────────
let exitCode = 0;
const errors = [];
const warnings = [];

for (const glbPath of glbFiles) {
  const relPath = relative(process.cwd(), glbPath);
  console.log(`\nValidating: ${relPath}`);

  const options = {
    uriConverter: (uri) => uri,  // accept relative URIs in GLB
    ignoreWarnings: false,
    ignoreErrors: false,
  };

  const doc = new Validator.Document();
  doc.validate(glbPath, options).then((validationResult) => {
    const errs = validationResult.errors || [];
    const warns = validationResult.warnings || [];

    // Check extensionsRequired
    const extensionsRequired = validationResult.document?.extensionsRequired || [];
    for (const ext of extensionsRequired) {
      if (!isSupported(ext)) {
        errs.push({ message: `Extension ${ext} is in extensionsRequired but not listed as supported for any runtime in web-defaults.yaml` });
      }
    }

    if (errs.length > 0) {
      errors.push({ path: relPath, errors: errs });
      for (const e of errs) console.error(`  ERROR: ${e.message}`);
      exitCode = 1;
    }

    if (warns.length > 0) {
      warnings.push({ path: relPath, warnings: warns });
      for (const w of warns) console.log(`  WARN: ${w.message}`);
    }

    if (errs.length === 0 && warns.length === 0) {
      console.log(`  OK — no errors, no warnings`);
    }

    // Finalize after all files processed (simplified: single file at a time)
  }).catch(err => {
    console.error(`  FAILED to validate ${relPath}: ${err.message}`);
    exitCode = 1;
  });
}

// glTF-Validator is async; we need to wait for all promises
const promises = glbFiles.map(glbPath => {
  const relPath = relative(process.cwd(), glbPath);
  console.log(`\nValidating: ${relPath}`);
  return Validator.validate(glbPath).then(validationResult => {
    const errs = validationResult.errors || [];
    const warns = validationResult.warnings || [];
    const extensionsRequired = validationResult.document?.extensionsRequired || [];

    for (const ext of extensionsRequired) {
      if (!isSupported(ext)) {
        errs.push({ message: `Extension ${ext} is in extensionsRequired but not listed as supported for any runtime in web-defaults.yaml` });
      }
    }

    if (errs.length > 0) {
      errors.push({ path: relPath, errors: errs });
      for (const e of errs) console.error(`  ERROR: ${e.message}`);
      exitCode = 1;
    }

    if (warns.length > 0) {
      warnings.push({ path: relPath, warnings: warns });
      for (const w of warns) console.log(`  WARN: ${w.message}`);
    }

    if (errs.length === 0 && warns.length === 0) {
      console.log(`  OK — no errors, no warnings`);
    }
  }).catch(err => {
    console.error(`  FAILED to validate ${relPath}: ${err.message}`);
    exitCode = 1;
  });
});

Promise.all(promises).then(() => {
  console.log(`\nValidation complete. ${glbFiles.length} file(s). ${errors.length} with errors.`);
  process.exit(exitCode);
});
