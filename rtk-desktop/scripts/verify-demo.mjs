#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const root = process.argv[2];
if (!root) {
  console.error('usage: node scripts/verify-demo.mjs <game-dir>');
  process.exit(1);
}

const leaks = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else {
      const r = path.relative(root, p).replace(/\\/g, '/');
      if (/content\/scenarios\/(?!wei_01_hulao\.js$|wei_02_puyang\.js$)/.test(r)) leaks.push(r);
      if (/content\/zh\/(?!index\.js$|ui\.js$|wei_01_hulao\.js$|wei_02_puyang\.js$|LICENSE-OpenCC\.txt$)/.test(r)) leaks.push(r);
      if (/campaigns-(b|shu|wu)\.webp$/.test(r)) leaks.push(r);
    }
  }
};
walk(root);

const index = fs.readFileSync(path.join(root, 'content', 'index.js'), 'utf8');
if (/from '\.\/scenarios\/wei_03_/.test(index) || /from '\.\/scenarios\/shu_/.test(index) || /from '\.\/scenarios\/wu_/.test(index)) {
  leaks.push('content/index.js still imports later chapters');
}

if (leaks.length) {
  console.error('Demo package still contains later-chapter content:');
  for (const l of leaks) console.error(' -', l);
  process.exit(2);
}
console.log('Demo package contains only the first two Wei chapters plus shared Quick Battle assets.');
