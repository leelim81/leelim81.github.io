// Online play: the connection. A room is a small tree of data that every player in it watches; this module gives the
// rest of the game one way to read and write that tree, whichever service carries it (js/netconfig.js):
//
//   uid                   who this device is, the same on every visit
//   now()                 the service's clock, in milliseconds
//   up({ path: value })   write several places at once, all or none (null takes a place away)
//   get(path)             read a place once
//   watch(path, fn)       fn(value) now and at every change; returns the way to stop
//   feed(path, fn)        fn(value, key) for each entry of a list, oldest first, those already there and those to come
//   gone({ path: value }) what the service writes for this player when the connection is lost
//   link(fn)              fn(true) each time the connection is made, fn(false) when it is lost
//   close()
//
// Entries of a list are kept under keys that sort by time (newKey), so writing one twice does no harm. The service
// decides who may write what: server/firebase/database.rules.json, and the same rules in server/rules.mjs.
import { NET } from './netconfig.js';

/** Stands for the service's own time in a value written with `up` or `gone`. */
export const TIME = { '.sv': 'timestamp' };

const here = () => globalThis.location || { hostname: '', host: '', search: '' };
const local = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(here().hostname);
/**
 * The service in use: { driver, firebase, relay }, or null when there is none. On a developer's own computer the
 * address can name another (?relay=ws://localhost:8787/relay, or ?fbemu=9000,9099 for Firebase's emulator).
 */
export function netConfig() {
  if (local()) {
    const q = new URLSearchParams(here().search), relay = q.get('relay'), emu = q.get('fbemu');
    if (relay) return { driver: 'relay', relay };
    if (emu) { const [db, auth] = emu.split(','); return { driver: 'firebase', firebase: { apiKey: 'emulator', projectId: 'demo-rtk', databaseURL: `http://127.0.0.1:${db}?ns=demo-rtk-default-rtdb` }, emu: { db: +db, auth: +auth } }; }
  }
  if (NET.driver === 'firebase' && NET.firebase?.databaseURL) return NET;
  if (NET.driver === 'relay' && NET.relay) return { ...NET, relay: NET.relay.startsWith('/') ? `${here().protocol === 'https:' ? 'wss' : 'ws'}://${here().host}${NET.relay}` : NET.relay };
  return null;
}

// ---- keys that sort by time -----------------------------------------------------------------------------------
const ABC = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
let lastT = 0, lastR = [];
/** A key for a new entry of a list: later keys sort after earlier ones, and no two devices make the same. */
export function newKey(t) {
  t = Math.max(Math.floor(t), lastT); // (never before the last one made here)
  if (t === lastT && lastR.length) { let i = 11; while (i > 0 && lastR[i] === 63) lastR[i--] = 0; lastR[i]++; }
  else lastR = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x & 31); // (room above it to count up)
  lastT = t;
  let s = '';
  for (let i = 0; i < 8; i++) { s = ABC[t % 64] + s; t = Math.floor(t / 64); }
  return s + lastR.map((x) => ABC[x]).join('');
}

let live = null; // the one connection, shared by everything that plays online
/** Connect (or take the connection already made). Rejects when the service cannot be reached. */
export async function connect() {
  if (live) return live;
  const cfg = netConfig();
  if (!cfg) throw new Error('Online play is not set up.');
  const m = cfg.driver === 'relay' ? await import('./net-relay.js') : await import('./net-firebase.js');
  const c = await m.open(cfg);
  c.add = async (path, v) => { const k = newKey(c.now()); await c.up({ [`${path}/${k}`]: v }); return k; };
  const shut = c.close;
  c.close = () => { if (live === c) live = null; shut(); };
  live = c;
  return c;
}
