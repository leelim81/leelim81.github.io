'use strict';

const fs = require('fs');
const path = require('path');

const FILE = 'saves.json';
const BACKUP = 'saves.bak.json';

function readJson(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const data = JSON.parse(raw);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch (e) {
    return null;
  }
}

function writeAtomic(file, data) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
  fs.renameSync(tmp, file);
}

function createSaveStore(userDataDir) {
  const primary = path.join(userDataDir, FILE);
  const backup = path.join(userDataDir, BACKUP);

  function load() {
    return readJson(primary) || readJson(backup) || {};
  }

  function save(map) {
    if (!map || typeof map !== 'object') return false;
    const clean = {};
    for (const [k, v] of Object.entries(map)) {
      if (typeof k === 'string' && typeof v === 'string') clean[k] = v;
    }
    try {
      if (fs.existsSync(primary)) {
        try { fs.copyFileSync(primary, backup); } catch (e) { /* keep going */ }
      }
      writeAtomic(primary, clean);
      return true;
    } catch (e) {
      console.error('saves: write failed', e);
      return false;
    }
  }

  return { load, save, primary, backup };
}

module.exports = { createSaveStore };
