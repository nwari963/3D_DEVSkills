#!/usr/bin/env node

import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer';

const chromePath = await puppeteer.executablePath();
const child = spawn(
  process.execPath,
  ['node_modules/@lhci/cli/src/cli.js', 'autorun', '--config=templates/lighthouse-budget.json', `--chromePath=${chromePath}`, `--collect.chromePath=${chromePath}`],
  { stdio: 'inherit', env: { ...process.env, CHROME_PATH: chromePath } },
);
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
