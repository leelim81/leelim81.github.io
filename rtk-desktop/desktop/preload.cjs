'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const edition = ipcRenderer.sendSync('desktop:edition') || 'full';
const store = !!ipcRenderer.sendSync('desktop:has-store');
const saved = ipcRenderer.sendSync('saves:load') || {};

function dumpLocalStorage() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) out[k] = localStorage.getItem(k);
    }
  } catch (e) { /* storage blocked */ }
  return out;
}

function restoreLocalStorage(map) {
  if (!map || typeof map !== 'object') return;
  try {
    const empty = localStorage.length === 0;
    for (const [k, v] of Object.entries(map)) {
      if (typeof k !== 'string' || typeof v !== 'string') continue;
      // Chromium already keeps localStorage in userData. The disk copy fills keys
      // that are missing (first run after a Chromium profile reset, or a migration).
      if (empty || localStorage.getItem(k) == null) localStorage.setItem(k, v);
    }
  } catch (e) { /* private / blocked */ }
}

restoreLocalStorage(saved);

const listeners = new Set();
ipcRenderer.on('desktop:window', (_e, state) => {
  for (const fn of [...listeners]) {
    try { fn(state); } catch (err) { console.warn(err); }
  }
});

contextBridge.exposeInMainWorld('desktop', {
  edition,
  store,
  quit() { ipcRenderer.send('desktop:quit'); },
  flush() { ipcRenderer.sendSync('saves:flush', dumpLocalStorage()); },
  achieve(id) { ipcRenderer.send('steam:achieve', String(id || '')); },
  openStore() { ipcRenderer.send('steam:open-store'); },
  isFullscreen() { return !!ipcRenderer.sendSync('desktop:is-fullscreen'); },
  setFullscreen(on) { ipcRenderer.send('desktop:set-fullscreen', !!on); },
  onWindow(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
});
