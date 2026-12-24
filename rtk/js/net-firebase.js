// Online play over Firebase: the Realtime Database carries the room, and Anonymous sign-in tells one device from
// another without an account. The SDK (vendor/firebase, Google's own build) is fetched when a player goes online, never
// before. Everything the rest of the game uses is in js/net.js.
import { initializeApp } from '../vendor/firebase/firebase-app.js';
import { getAuth, signInAnonymously, connectAuthEmulator } from '../vendor/firebase/firebase-auth.js';
import { getDatabase, connectDatabaseEmulator, ref, update, get, onValue, onChildAdded, onDisconnect, query, orderByKey, goOffline, goOnline } from '../vendor/firebase/firebase-database.js';

const soon = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(what)), ms))]);

let app = null, db = null;
export async function open(cfg) {
  if (!app) {
    app = initializeApp(cfg.firebase);
    db = getDatabase(app);
    if (cfg.emu) { connectDatabaseEmulator(db, '127.0.0.1', cfg.emu.db); connectAuthEmulator(getAuth(app), `http://127.0.0.1:${cfg.emu.auth}`, { disableWarnings: true }); }
  }
  goOnline(db);
  const { user } = await soon(signInAnonymously(getAuth(app)), 12000, 'No answer from the online service.');
  let skew = 0, up = false;
  const offs = new Set(), links = new Set();
  const keep = (off) => { offs.add(off); return () => { if (offs.delete(off)) off(); }; };
  keep(onValue(ref(db, '.info/serverTimeOffset'), (s) => { skew = s.val() || 0; }));
  await soon(new Promise((res) => {
    keep(onValue(ref(db, '.info/connected'), (s) => { const on = s.val() === true; if (on !== up) { up = on; for (const f of [...links]) f(on); } if (on) res(); }));
  }), 12000, 'No answer from the online service.');
  let gone = [];
  return {
    driver: 'firebase',
    uid: user.uid,
    now: () => Date.now() + skew,
    up: (v) => update(ref(db), v),
    get: async (p) => (await get(ref(db, p))).val(),
    watch: (p, fn) => keep(onValue(ref(db, p), (s) => fn(s.val()), (e) => { console.warn('online', p, e.message); fn(null); })),
    // (after a break the SDK sends the list again from the start: entries already told are not told twice)
    feed: (p, fn) => { let last = ''; return keep(onChildAdded(query(ref(db, p), orderByKey()), (s) => { if (last && !(s.key > last)) return; last = s.key; fn(s.val(), s.key); }, (e) => console.warn('online', p, e.message))); },
    gone: async (v) => {
      for (const p of gone) await onDisconnect(ref(db, p)).cancel();
      gone = Object.keys(v || {});
      for (const p of gone) await onDisconnect(ref(db, p)).set(v[p]);
    },
    link: (fn) => { links.add(fn); fn(up); return () => links.delete(fn); },
    close: () => { for (const off of [...offs]) off(); offs.clear(); links.clear(); goOffline(db); },
    drop: () => { goOffline(db); setTimeout(() => goOnline(db), 1500); },
  };
}
