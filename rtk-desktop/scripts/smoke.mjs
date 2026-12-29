#!/usr/bin/env node
// Headless-ish smoke: pack, launch Electron with RTK_SMOKE=1, require a clean exit.

import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

function run(edition) {
  const pack = spawnSync(process.execPath, [path.join(__dirname, 'pack-game.mjs'), '--edition', edition], {
    cwd: ROOT, stdio: 'inherit',
  });
  if (pack.status !== 0) process.exit(pack.status || 1);

  const out = path.join(ROOT, `smoke-${edition}.json`);
  try { fs.unlinkSync(out); } catch (e) { /* none */ }

  const electron = path.join(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'electron.cmd' : 'electron');
  const env = {
    ...process.env,
    RTK_DEV: '1',
    RTK_SMOKE: '1',
    RTK_EDITION: edition,
    RTK_SMOKE_OUT: out,
    RTK_USER_DATA: path.join(ROOT, 'dist', 'smoke-userdata'),
  };
  const args = edition === 'demo' ? ['.', '--dev', '--demo'] : ['.', '--dev'];
  const r = spawnSync(electron, args, { cwd: ROOT, env, stdio: 'inherit', timeout: 60000 });
  if (r.status !== 0) {
    console.error(`Smoke ${edition} failed with status ${r.status}`);
    process.exit(r.status || 1);
  }
  const result = JSON.parse(fs.readFileSync(out, 'utf8'));
  if (!result.ok) {
    console.error(result);
    process.exit(2);
  }
  console.log(`Smoke ${edition} ok`, result.info);
}

const which = process.argv.includes('--demo') ? 'demo' : process.argv.includes('--all') ? 'all' : 'full';
if (which === 'all') { run('full'); run('demo'); }
else run(which);
