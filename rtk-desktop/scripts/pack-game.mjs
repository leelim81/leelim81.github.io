#!/usr/bin/env node
// Copy the live rtk/ web game into rtk-desktop/game for the Electron wrapper.
// The GitHub Pages tree is never written. Demo packs physically drop later-chapter
// scenario files, translations, and chapter-select art, then rewrite the registries
// so the remaining modules still load.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.join(__dirname, '..');
const RTK = path.join(DESKTOP, '..', 'rtk');
const OUT = path.join(DESKTOP, 'game');

const DEMO_KEEP = new Set(['wei_01_hulao', 'wei_02_puyang']);
const SKIP_TOP = new Set(['trailer', 'sw.js', 'offline.json']);
const DEMO_DROP_ART = [
  'assets/art/campaigns-b.webp',
  'assets/art/campaigns-shu.webp',
  'assets/art/campaigns-wu.webp',
];

function argEdition() {
  const i = process.argv.indexOf('--edition');
  const v = i >= 0 ? process.argv[i + 1] : 'full';
  if (v !== 'full' && v !== 'demo') throw new Error('edition must be full or demo');
  return v;
}

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

function copyDir(src, dest, skipTop) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    if (skipTop && skipTop.has(name)) continue;
    const from = path.join(src, name);
    const to = path.join(dest, name);
    const st = fs.statSync(from);
    if (st.isDirectory()) copyDir(from, to, null);
    else fs.copyFileSync(from, to);
  }
}

function readMeta(file) {
  const src = fs.readFileSync(file, 'utf8');
  const at = src.search(/\nexport default \{/);
  if (at < 0) throw new Error('no export default in ' + file);
  const block = src.slice(at, at + 1200);
  const pick = (key) => {
    const m = block.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*'((?:\\\\'|[^'])*)'`))
      || block.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*"((?:\\\\"|[^"])*)"`))
      || block.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*(\\d+)`));
    return m ? m[1].replace(/\\'/g, "'").replace(/\\"/g, '"') : null;
  };
  const id = pick('id') || path.basename(file, '.js');
  return {
    id,
    path: pick('path'),
    chapter: Number(pick('chapter') || 0),
    title: pick('title') || id,
    zh: pick('zh') || '',
    year: Number(pick('year') || 0),
    finale: /\n\s*finale:\s*\{/.test(src),
  };
}

function stubModule(meta) {
  const finale = meta.finale ? ',\n  finale: { stub: true }' : '';
  return `// Demo package stub: later-chapter story, map, and officer data are not shipped.
export default {
  id: ${JSON.stringify(meta.id)},
  path: ${JSON.stringify(meta.path)},
  chapter: ${meta.chapter},
  title: ${JSON.stringify(meta.title)},
  zh: ${JSON.stringify(meta.zh)},
  year: ${meta.year},
  officers: [],
  factions: {}${finale}
};
`;
}

function rewriteContentIndex(scenariosDir, keep) {
  const files = fs.readdirSync(scenariosDir).filter((f) => f.endsWith('.js')).sort();
  const kept = [];
  const stubs = [];
  for (const f of files) {
    const id = f.replace(/\.js$/, '');
    if (keep.has(id)) kept.push(id);
    else stubs.push(readMeta(path.join(scenariosDir, f)));
  }
  const imports = kept.map((id, i) => `import demo${i} from './scenarios/${id}.js';`).join('\n');
  const stubLines = stubs.map((m) => `const ${m.id} = ${JSON.stringify({
    id: m.id, path: m.path, chapter: m.chapter, title: m.title, zh: m.zh, year: m.year,
    officers: [], factions: {}, ...(m.finale ? { finale: { stub: true } } : {}),
  })};`).join('\n');
  const entries = [
    ...kept.map((id, i) => `[demo${i}.id]: demo${i}`),
    ...stubs.map((m) => `[${m.id}.id]: ${m.id}`),
  ].join(', ');
  return `// Demo registry: first two Wei chapters are real; later chapters are name-only stubs.
${imports}
${stubLines}
export const SCENARIOS = { ${entries} };
export const DEFAULT_SCENARIO = demo0;
`;
}

function rewriteZhIndex(zhDir, keep) {
  const keepFiles = ['ui', ...keep];
  const imports = keepFiles.map((id) => `import ${id} from './${id}.js';`).join('\n');
  return `// Demo Chinese book: UI strings plus the first two Wei chapters.
${imports}
export const BOOKS = { ${keepFiles.join(', ')} };
export const T2S = ${JSON.stringify(JSON.parse(extractT2S(path.join(zhDir, 'index.js'))))};
`;
}

function extractT2S(indexFile) {
  const src = fs.readFileSync(indexFile, 'utf8');
  const at = src.indexOf('export const T2S = ');
  if (at < 0) throw new Error('T2S missing from zh/index.js');
  const start = src.indexOf('[', at);
  // T2S is a JSON-like array; evaluate via Function after export strip is unsafe.
  // The live file uses single-quoted JS strings. Convert by Function in this packer only.
  const expr = src.slice(start).replace(/;\s*$/, '');
  const value = Function(`"use strict"; return (${expr});`)();
  return JSON.stringify(value);
}

function rewriteImportMap(html, keepScenario, keepZh) {
  return html.replace(/<script type="importmap">([\s\S]*?)<\/script>/, (all, body) => {
    const json = JSON.parse(body);
    const imports = {};
    for (const [k, v] of Object.entries(json.imports || {})) {
      const scen = k.match(/scenarios\/([a-z0-9_]+)\.js/);
      const zh = k.match(/content\/zh\/([a-z0-9_]+)\.js/);
      if (scen && !keepScenario.has(scen[1])) continue;
      if (zh && zh[1] !== 'index' && zh[1] !== 'ui' && !keepZh.has(zh[1])) continue;
      imports[k] = v;
    }
    return `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)}\n</script>`;
  }).replace(/\s*<meta name="offline"[^>]*>\s*/g, '\n');
}

function stripDemo(out) {
  const scenDir = path.join(out, 'content', 'scenarios');
  const zhDir = path.join(out, 'content', 'zh');
  const indexSrc = rewriteContentIndex(scenDir, DEMO_KEEP);
  const zhSrc = rewriteZhIndex(zhDir, DEMO_KEEP);

  for (const f of fs.readdirSync(scenDir)) {
    const id = f.replace(/\.js$/, '');
    if (f.endsWith('.js') && !DEMO_KEEP.has(id)) fs.unlinkSync(path.join(scenDir, f));
  }
  for (const f of fs.readdirSync(zhDir)) {
    const id = f.replace(/\.js$/, '');
    if (f.endsWith('.js') && f !== 'index.js' && f !== 'ui.js' && !DEMO_KEEP.has(id)) {
      fs.unlinkSync(path.join(zhDir, f));
    }
  }
  for (const rel of DEMO_DROP_ART) {
    const p = path.join(out, rel);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }

  fs.writeFileSync(path.join(out, 'content', 'index.js'), indexSrc);
  fs.writeFileSync(path.join(zhDir, 'index.js'), zhSrc);
  const htmlPath = path.join(out, 'index.html');
  fs.writeFileSync(htmlPath, rewriteImportMap(fs.readFileSync(htmlPath, 'utf8'), DEMO_KEEP, DEMO_KEEP));
}

function assertDemo(out) {
  const banned = [];
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name);
      if (fs.statSync(p).isDirectory()) walk(p);
      else banned.push(p);
    }
  };
  walk(out);
  const rels = banned.map((p) => path.relative(out, p).replace(/\\/g, '/'));
  const leaks = rels.filter((r) =>
    /content\/scenarios\/(?!wei_01_hulao|wei_02_puyang)/.test(r)
    || /content\/zh\/(?!index|ui|wei_01_hulao|wei_02_puyang|LICENSE)/.test(r)
    || /campaigns-(b|shu|wu)\.webp$/.test(r)
    || r === 'sw.js'
    || r.startsWith('trailer/'));
  if (leaks.length) {
    throw new Error('demo pack still contains later-chapter files:\n' + leaks.join('\n'));
  }
  for (const id of DEMO_KEEP) {
    if (!fs.existsSync(path.join(out, 'content', 'scenarios', id + '.js'))) {
      throw new Error('demo pack missing ' + id);
    }
  }
}

const edition = argEdition();
if (!fs.existsSync(path.join(RTK, 'index.html'))) {
  throw new Error('rtk/index.html not found at ' + RTK);
}

rmrf(OUT);
copyDir(RTK, OUT, SKIP_TOP);
if (edition === 'demo') {
  stripDemo(OUT);
  assertDemo(OUT);
}

fs.writeFileSync(path.join(OUT, 'edition.json'), JSON.stringify({ edition }, null, 2));
console.log(`Packed ${edition} game into ${OUT}`);
