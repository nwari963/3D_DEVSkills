#!/usr/bin/env node

import { copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer';

const root = join(import.meta.dirname, '..');
const servedGlb = join(root, 'examples', 'vanilla-three-viewer', 'web.glb');
const fixture = join(root, 'fixtures', 'static-prop', 'web.glb');
const chromePath = await puppeteer.executablePath();

copyFileSync(fixture, servedGlb);
try {
  const result = spawnSync(
    join(root, 'node_modules', '.bin', 'lhci'),
    ['autorun', '--config=templates/lighthouse-budget.json'],
    {
      cwd: root,
      env: { ...process.env, CHROME_PATH: chromePath },
      stdio: 'inherit',
    },
  );
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(servedGlb, { force: true });
}
