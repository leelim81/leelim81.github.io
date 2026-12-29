#!/usr/bin/env node
// Produce an unpacked Windows x64 folder for SteamPipe.

import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));

function editionArg() {
  const i = process.argv.indexOf('--edition');
  const v = i >= 0 ? process.argv[i + 1] : 'full';
  if (v !== 'full' && v !== 'demo') throw new Error('edition must be full or demo');
  return v;
}

function run(cmd, args, extra = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32', ...extra });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed (${r.status})`);
}

function copySteamRuntime(unpacked, edition) {
  const sw = path.join(ROOT, 'node_modules', 'steamworks.js');
  const distWin = path.join(sw, 'dist', 'win64');
  const sdkDll = path.join(sw, 'sdk', 'redistributable_bin', 'win64', 'steam_api64.dll');
  const names = fs.existsSync(distWin) ? fs.readdirSync(distWin) : [];
  for (const name of names) {
    fs.copyFileSync(path.join(distWin, name), path.join(unpacked, name));
  }
  if (fs.existsSync(sdkDll)) fs.copyFileSync(sdkDll, path.join(unpacked, 'steam_api64.dll'));
  const appidSrc = path.join(ROOT, edition === 'demo' ? 'steam_appid.demo.txt' : 'steam_appid.txt');
  fs.copyFileSync(appidSrc, path.join(unpacked, 'steam_appid.txt'));

  // Native addon must be the Windows build inside the packaged app.
  const unpackedNative = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name);
      const st = fs.statSync(p);
      if (st.isDirectory()) walk(p);
      else if (/\.node$|steam_api64\.dll$/i.test(name)) unpackedNative.push(p);
    }
  };
  walk(unpacked);
  const winNode = names.find((n) => n.endsWith('.node'));
  if (winNode) {
    for (const p of unpackedNative) {
      if (p.endsWith('.node') && !p.includes('win32-x64') && !p.endsWith(winNode)) {
        // leave other arch files; SteamPipe only ships this folder
      }
    }
    const destDir = path.join(unpacked, 'resources', 'app.asar.unpacked', 'node_modules', 'steamworks.js', 'dist', 'win64');
    fs.mkdirSync(destDir, { recursive: true });
    for (const name of names) fs.copyFileSync(path.join(distWin, name), path.join(destDir, name));
  }
}

const edition = editionArg();
run(process.execPath, [path.join(__dirname, 'pack-game.mjs'), '--edition', edition]);

const product = edition === 'demo' ? CONFIG.demoProductName : CONFIG.productName;
const outDir = path.join(ROOT, 'dist', edition);
fs.rmSync(outDir, { recursive: true, force: true });

const builderConfig = {
  appId: edition === 'demo' ? 'com.pebbleblack.threekingdomsforce.demo' : 'com.pebbleblack.threekingdomsforce',
  productName: product,
  copyright: CONFIG.copyright,
  executableName: 'ThreeKingdomsForce',
  asar: true,
  asarUnpack: ['node_modules/steamworks.js/**/*', '**/*.node', '**/*.dll'],
  directories: { output: outDir, buildResources: 'build' },
  files: [
    'desktop/**/*',
    'config.json',
    'package.json',
    'steam_appid.txt',
    'node_modules/steamworks.js/**/*',
  ],
  extraMetadata: {
    main: 'desktop/main.cjs',
    name: edition === 'demo' ? 'three-kingdoms-force-demo' : 'three-kingdoms-force',
  },
  extraResources: [{ from: 'game', to: 'game' }],
  win: {
    target: [{ target: 'dir', arch: 'x64' }],
    icon: 'build/icon.png',
    artifactName: 'ThreeKingdomsForce.${ext}',
    signAndEditExecutable: true,
  },
  electronVersion: '33.3.1',
};

const cfgPath = path.join(ROOT, 'dist', `builder-${edition}.json`);
fs.mkdirSync(path.dirname(cfgPath), { recursive: true });
fs.writeFileSync(cfgPath, JSON.stringify(builderConfig, null, 2));

run(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
  'electron-builder', '--win', '--x64', '--dir', '--config', cfgPath,
]);

const unpacked = path.join(outDir, 'win-unpacked');
if (!fs.existsSync(path.join(unpacked, 'ThreeKingdomsForce.exe'))) {
  throw new Error('ThreeKingdomsForce.exe missing in ' + unpacked);
}
copySteamRuntime(unpacked, edition);

if (edition === 'demo') {
  run(process.execPath, [path.join(__dirname, 'verify-demo.mjs'), path.join(unpacked, 'resources', 'game')]);
}

console.log(`Built ${edition} -> ${unpacked}`);
