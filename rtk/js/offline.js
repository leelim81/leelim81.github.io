// Playing without a connection, the page's side of it (sw.js is the other). The web build registers the service
// worker once the title is up; from then on everything the game loads is kept as it is played. The player can ask
// for all of it at once: a button on the title and a row in Settings, about 60 MB, one file at a time and four side
// by side, so a download that stops goes on where it was. Once it has been asked for, or when the game was started
// from its icon on the Home Screen, a new build's changed files are fetched quietly at the next start.
//
// There is nothing to do where the page names no file list (the artifact, whose host has no service workers), and
// in the PC app, which has its files with it.
import { DESKTOP } from './edition.js';

const WANT = 'rtk.offline';
const NAP = 3000; // ms after the title before a quiet download starts
let reg = null, last = null, run = null;
const seen = new Set(); // called with the state at every change

// what the screens show: state 'none' (some of it is missing), 'busy', 'ready', 'net' or 'space' (a download that stopped)
export const offline = { on: false, state: 'none', left: 0, bytes: 0, got: 0, of: 0 };
const say = (o) => { Object.assign(offline, o); for (const f of [...seen]) f(offline); };
export const watchOffline = (f) => { seen.add(f); return () => seen.delete(f); };

const nav = globalThis.navigator;
const wanted = (v) => { try { if (v === undefined) return localStorage.getItem(WANT) === '1'; if (v) localStorage.setItem(WANT, '1'); else localStorage.removeItem(WANT); } catch (e) { /* no storage */ } return false; };
// started from its icon rather than in a browser tab
export const installed = () => !!nav?.standalone || ['fullscreen', 'standalone'].some((m) => !globalThis.document?.fullscreenElement && globalThis.matchMedia?.(`(display-mode: ${m})`).matches);
const here = () => {
  if (DESKTOP || !nav?.serviceWorker || !globalThis.isSecureContext || !globalThis.document?.querySelector('meta[name=offline]')) return false;
  // (on a developer's own machine only when asked for: a worker there would sit between the editor and the page)
  return !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]sw\b/.test(location.search);
};

function ask(what, more = {}, ms = 300000) {
  return new Promise((yes, no) => {
    const w = reg?.active;
    if (!w) { no(new Error('net')); return; }
    const c = new MessageChannel(), t = setTimeout(() => no(new Error('net')), ms);
    c.port1.onmessage = ({ data }) => { clearTimeout(t); if (data.error) { console.warn('offline', data.text); no(new Error(data.error)); } else yes(data.value); };
    w.postMessage({ ask: what, ...more }, [c.port2]);
  });
}
const size = (files) => files.reduce((n, [, , b]) => n + b, 0);
async function look() {
  last = await ask('status');
  if (!last) throw new Error('net');
  const left = size(last.missing);
  if (!left && !last.ready) await ask('finish');
  say({ on: true, bytes: last.bytes, left, state: left ? 'none' : 'ready' });
}

// Called when the title is first shown. `note` shows a line to the player.
export async function startOffline(note) {
  if (!here()) return;
  try {
    reg = await nav.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    await nav.serviceWorker.ready;
    await look();
  } catch (e) { console.warn('offline', e); return; } // (refused by the browser: the game plays from the network as before)
  if (!nav.onLine) {
    note?.(offline.state === 'ready' || last?.older ? 'You are offline. The whole game is on this device.' : 'You are offline. Only what you have already played is on this device.');
    return;
  }
  const mine = wanted(), icon = installed();
  if (offline.state !== 'none' || !(mine || icon) || nav.connection?.saveData) return;
  await new Promise((r) => { setTimeout(r, NAP); });
  if (run) return;
  await download();
  if (icon && !mine && offline.state === 'ready') note?.('The whole game is on this device. You can play it offline.');
}

// Everything that is missing. Resolves when it is all here, or has stopped.
export function download() {
  run ||= fetchAll(ticket = { off: false }).finally(() => { run = null; });
  return run;
}
let ticket = null;
async function fetchAll(mine) {
  const tell = (o) => { if (!mine.off) say(o); };
  tell({ state: 'busy', got: 0, of: offline.left });
  wanted(true);
  nav.storage?.persist?.().catch(() => {}); // (asks the browser not to clear it when space runs short)
  try {
    last = await ask('status');
    const todo = last.missing.slice().sort((a, b) => a[2] - b[2]), of = size(todo);
    let got = 0, bad = null;
    tell({ got, of, left: of });
    const line = async () => {
      while (todo.length && !mine.off && !bad) {
        const [path, hash, bytes] = todo.shift();
        try { await ask('keep', { path, hash }); got += bytes; tell({ got, left: of - got }); } catch (e) { bad = e; }
      }
    };
    await Promise.all([line(), line(), line(), line()]);
    if (bad) throw bad;
    if (!mine.off) tell({ state: await ask('finish') ? 'ready' : 'net' });
  } catch (e) { tell({ state: e.message === 'space' ? 'space' : 'net' }); }
}
// Stop: what has arrived stays. Remove: it all goes, and is not fetched again by itself.
export async function stopDownload() {
  if (ticket) ticket.off = true;
  if (run) say({ state: 'stopping' }); // (the files already on the way finish first)
  wanted(false);
  await run;
  await look().catch(() => say({ state: 'none' }));
}
export async function removeOffline() {
  wanted(false);
  await ask('remove').catch(() => {});
  await look().catch(() => say({ state: 'none' }));
}
