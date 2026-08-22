#!/usr/bin/env node
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';

const root = join(new URL('.', import.meta.url).pathname.replace(/\/[^/]*$/, ''), '..');
const args = process.argv.slice(2);
let assetRoot = process.env.ASSET_ROOT || join(root, '..', 'Assets');
let lockPath = join(root, 'assets.lock.json');
let fixturesRoot = join(root, 'fixtures');
let checkOnly = false;

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--asset-root' && args[index + 1]) assetRoot = args[++index];
  else if (arg === '--lock' && args[index + 1]) lockPath = args[++index];
  else if (arg === '--fixtures-root' && args[index + 1]) fixturesRoot = args[++index];
  else if (arg === '--check') checkOnly = true;
  else throw new Error(`Unknown or incomplete argument: ${arg}`);
}

const SHA = /^[a-f0-9]{40}$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OUTPUTS = new Map([
  ['exports/canonical.glb', 'canonical.glb'],
  ['exports/web.glb', 'web.glb'],
  ['qa-report.md', 'qa-report.md'],
]);

function fail(message) {
  throw new Error(message);
}

function safeRelative(value, label) {
  if (typeof value !== 'string' || !value || isAbsolute(value) || value.split(/[\\/]+/).includes('..')) {
    fail(`Unsafe ${label}: ${value}`);
  }
  return value;
}

function gitDir(repository) {
  const dotGit = join(repository, '.git');
  if (!existsSync(dotGit)) fail(`Assets root is not a Git worktree: ${repository}`);
  if (lstatSync(dotGit).isDirectory()) return dotGit;
  const pointer = readFileSync(dotGit, 'utf8').trim().match(/^gitdir:\s*(.+)$/);
  if (!pointer) fail(`Invalid .git pointer: ${dotGit}`);
  return resolve(repository, pointer[1]);
}

function gitCommit(repository) {
  const directory = gitDir(repository);
  const head = readFileSync(join(directory, 'HEAD'), 'utf8').trim();
  if (SHA.test(head)) return head;
  const ref = head.match(/^ref:\s*(refs\/.+)$/)?.[1];
  if (!ref || ref.split('/').includes('..')) fail(`Unsupported Git HEAD: ${head}`);
  const refPath = join(directory, ref);
  if (existsSync(refPath)) return readFileSync(refPath, 'utf8').trim();
  const packedRefs = join(directory, 'packed-refs');
  if (existsSync(packedRefs)) {
    for (const line of readFileSync(packedRefs, 'utf8').split('\n')) {
      const match = line.match(/^([a-f0-9]{40})\s+(.+)$/);
      if (match?.[2] === ref) return match[1];
    }
  }
  fail(`Cannot resolve Git ref: ${ref}`);
}

function loadLock(path) {
  if (!existsSync(path)) fail(`Missing asset lock: ${path}`);
  let lock;
  try {
    lock = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(`Invalid asset lock JSON: ${error.message}`);
  }
  if (lock?.version !== 1 || !SHA.test(lock.assetsCommit) || !Array.isArray(lock.assets)) {
    fail('Invalid asset lock: expected version 1, assetsCommit SHA, and assets array');
  }
  const slugs = new Set();
  const destinations = new Set();
  for (const asset of lock.assets) {
    if (!SLUG.test(asset?.slug || '')) fail(`Invalid asset slug: ${asset?.slug}`);
    if (!SEMVER.test(asset?.assetVersion || '')) fail(`Invalid asset version for ${asset.slug}: ${asset?.assetVersion}`);
    if (slugs.has(asset.slug)) fail(`Duplicate asset slug: ${asset.slug}`);
    slugs.add(asset.slug);
    if (asset.package !== `assets/${asset.slug}`) fail(`Package path must match slug for ${asset.slug}`);
    safeRelative(asset.package, `package path for ${asset.slug}`);
    if (!Array.isArray(asset.outputs) || asset.outputs.length === 0) fail(`Missing outputs for ${asset.slug}`);
    for (const output of asset.outputs) {
      safeRelative(output, `output path for ${asset.slug}`);
      const name = OUTPUTS.get(output);
      if (!name) fail(`Unsupported output path for ${asset.slug}: ${output}`);
      const destination = `${asset.slug}/${name}`;
      if (destinations.has(destination)) fail(`Duplicate fixture destination: ${destination}`);
      destinations.add(destination);
    }
  }
  return lock;
}

function packagePath(base, asset) {
  return resolve(base, safeRelative(asset.package, `package path for ${asset.slug}`));
}

function assertNoSymlinks(base, target, label) {
  let current = resolve(base);
  for (const part of relative(current, resolve(target)).split('/').filter(Boolean)) {
    current = join(current, part);
    if (existsSync(current) && lstatSync(current).isSymbolicLink()) {
      fail(`Symlink is not allowed in ${label}: ${current}`);
    }
  }
}

function expectedFiles(base, lock) {
  const expected = [];
  for (const asset of lock.assets) {
    const packageRoot = packagePath(base, asset);
    if (!packageRoot.startsWith(`${resolve(base)}/assets/`)) fail(`Asset package must live under assets/: ${asset.package}`);
    assertNoSymlinks(base, packageRoot, `package path for ${asset.slug}`);
    for (const output of asset.outputs) {
      const source = resolve(packageRoot, output);
      assertNoSymlinks(packageRoot, source, `output path for ${asset.slug}`);
      if (!source.startsWith(`${packageRoot}/`) || !existsSync(source) || !statSync(source).isFile()) {
        fail(`Missing registered output for ${asset.slug}: ${output}`);
      }
      expected.push({ source, destination: join(asset.slug, OUTPUTS.get(output)) });
    }
  }
  return expected;
}

function reportCandidates(base, lock) {
  const assetsDir = join(base, 'assets');
  if (!existsSync(assetsDir)) return;
  const registered = new Set(lock.assets.map((asset) => basename(asset.package)));
  for (const entry of readdirSync(assetsDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !registered.has(entry.name)) {
      console.error(`WARN unregistered asset candidate: assets/${entry.name}`);
    }
  }
}

function sameFile(left, right) {
  return existsSync(left) && readFileSync(left).equals(readFileSync(right));
}

function checkFixtures(fixtures, expected) {
  if (!existsSync(fixtures)) fail(`Missing generated fixtures: ${fixtures}`);
  const actual = new Set();
  function collect(directory, prefix = '') {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const relativePath = `${prefix}${entry.name}`;
      if (entry.isDirectory()) collect(join(directory, entry.name), `${relativePath}/`);
      else actual.add(relativePath);
    }
  }
  collect(fixtures);
  const expectedPaths = new Set(['.gitkeep', ...expected.map((entry) => entry.destination)]);
  for (const path of actual) if (!expectedPaths.has(path)) fail(`Unexpected fixture entry: ${path}`);
  for (const path of expectedPaths) if (!actual.has(path)) fail(`Missing fixture entry: ${path}`);
  for (const entry of expected) {
    const target = join(fixtures, entry.destination);
    if (!sameFile(entry.source, target)) fail(`Fixture mismatch: ${entry.destination}`);
  }
}

function syncFixtures(fixtures, expected) {
  const parent = dirname(fixtures);
  mkdirSync(parent, { recursive: true });
  const staging = mkdtempSync(join(parent, '.fixtures-stage-'));
  try {
    writeFileSync(join(staging, '.gitkeep'), '');
    for (const entry of expected) {
      const target = join(staging, entry.destination);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(entry.source, target);
    }
    const backup = `${fixtures}.previous`;
    rmSync(backup, { recursive: true, force: true });
    if (existsSync(fixtures)) renameSync(fixtures, backup);
    renameSync(staging, fixtures);
    rmSync(backup, { recursive: true, force: true });
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

try {
  assetRoot = resolve(assetRoot);
  lockPath = resolve(lockPath);
  fixturesRoot = resolve(fixturesRoot);
  const lock = loadLock(lockPath);
  const commit = gitCommit(assetRoot);
  if (commit !== lock.assetsCommit) fail(`Assets commit mismatch: expected ${lock.assetsCommit}, found ${commit}`);
  const expected = expectedFiles(assetRoot, lock);
  reportCandidates(assetRoot, lock);
  if (checkOnly) checkFixtures(fixturesRoot, expected);
  else syncFixtures(fixturesRoot, expected);
  console.log(`${checkOnly ? 'Checked' : 'Synchronized'} ${expected.length} asset files from ${assetRoot}`);
} catch (error) {
  console.error(`ASSET SYNC FAILED: ${error.message}`);
  process.exitCode = 1;
}
