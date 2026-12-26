// Online play: a room. Everyone in it, what is said in it, and who is its host; no screen and no rules of the game
// (js/online.js plays Warlords in it, js/onlineui.js draws it). What a room holds, and who may write each part of it,
// is set out in server/rules.mjs.
//
// One player is the host: their device runs the game, and the others follow it. When the host has been gone or has put
// the game away for HOST_GRACE, the next player in the order of the seats takes over (their device has the game too).
import { connect, newKey, TIME } from './net.js';
import { newCode, cleanName, cleanChat, nameKey, tame } from './netstate.js';
import { ownNames } from './lang.js';

export const ROOM_MAX = 4;
export const NAME_STORE = 'rtk.online.name', ROOM_STORE = 'rtk.online.room', OWN_STORE = 'rtk.online.own';
const HOST_GRACE = 20000, HOST_STEP = 6000; // how long a host may be gone; how much longer each next in line waits
const LOBBY_GRACE = 120000; // before a game has begun: they may be in another app, sending the link
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } return null; };

/** Which build of the game this is, from the page's list of its files: two players must have the same (but for js/netconfig.js: the relay's own copy of the game names the relay its own way). */
export function buildId() {
  const t = globalThis.document?.querySelector('script[type=importmap]')?.textContent.replace(/"[^"]*netconfig\.js":[^,}]*/, '') || '';
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// ---- names ----------------------------------------------------------------------------------------------------
export const myName = () => cleanName(store(NAME_STORE) || '');
/** Take a user name, so nobody else goes by it. Rejects with words for the player when someone has it. */
export async function claimName(name) {
  const c = await connect(), n = cleanName(name), k = nameKey(n), old = myName();
  try { await c.up({ [`names/${k}`]: { u: c.uid, name: n, at: TIME } }); } catch (e) {
    const has = await c.get(`names/${k}`).catch(() => null);
    if (has && has.u !== c.uid) throw new Error('Someone already goes by that name. Choose another.');
    throw e;
  }
  if (old && nameKey(old) !== k) c.up({ [`names/${nameKey(old)}`]: null }).catch(() => {}); // (the name before is free again)
  store(NAME_STORE, n);
  return n;
}

// ---- making a room, and coming into one -------------------------------------------------------------------------
const mine = (name) => ({ name, at: TIME, on: true, away: false });
export async function createRoom(name, cfg) {
  const c = await connect();
  // rooms this player made before and left standing are taken away
  for (const code of store(OWN_STORE) || []) c.up({ [`rooms/${code}`]: null }).catch(() => {});
  store(OWN_STORE, null);
  for (let i = 0; ; i++) {
    const code = newCode();
    try {
      await c.up({ [`rooms/${code}/meta`]: { host: c.uid, phase: 'lobby', build: buildId(), made: TIME, game: 0, cfg }, [`rooms/${code}/who/${c.uid}`]: mine(name) });
      store(OWN_STORE, [code]);
      return new Room(c, code).open();
    } catch (e) { if (i >= 4 || !/refused|permission/i.test(e.message)) throw e; } // (that code is in use)
  }
}
/** Come into a room by its code. Rejects with words for the player when that cannot be. */
export async function joinRoom(code, name) {
  const c = await connect(), R = `rooms/${code}`;
  const [meta, who] = [await c.get(`${R}/meta`), (await c.get(`${R}/who`)) || {}];
  if (!meta?.host) throw new Error('No room has that code. Check it, or ask for a new link.');
  if (meta.build !== buildId()) throw Object.assign(new Error('Your game and the host\'s are not the same version. Reload the page on both devices, then try again.'), { reload: true });
  if (!who[c.uid]) {
    if (meta.phase !== 'lobby') throw new Error('That game has already begun.');
    if (Object.values(who).filter((w) => !w?.left).length >= ROOM_MAX) throw new Error('That room is full.');
  }
  try { await c.up(who[c.uid] ? { [`${R}/who/${c.uid}/name`]: name, [`${R}/who/${c.uid}/on`]: true, [`${R}/who/${c.uid}/away`]: false, [`${R}/who/${c.uid}/left`]: null } : { [`${R}/who/${c.uid}`]: mine(name) }); } catch (e) {
    throw new Error('The host has closed that room to you.');
  }
  return new Room(c, code).open();
}
/** The room this device was last in, when it is still there and still lets us in: { code, phase, names } or null. */
export async function lastRoom() {
  const code = store(ROOM_STORE);
  if (!code) return null;
  const c = await connect(), meta = await c.get(`rooms/${code}/meta`), who = await c.get(`rooms/${code}/who`);
  if (!meta?.host || !who?.[c.uid] || meta.phase === 'over') { store(ROOM_STORE, null); return null; }
  return { code, phase: meta.phase, names: Object.values(who).map((w) => cleanName(w.name)) };
}

// ---- the room ---------------------------------------------------------------------------------------------------
export class Room {
  constructor(c, code) {
    this.c = c; this.code = code; this.me = c.uid;
    this.meta = null; this.who = {}; this.chat = []; this.shut = false;
    this.tab = Math.random().toString(36).slice(2, 12);
    this.fns = {}; this.offs = []; this.lost = {}; this.linked = true;
  }
  path(p) { return `rooms/${this.code}/${p}`; }
  on(ev, fn) { (this.fns[ev] ||= new Set()).add(fn); return () => this.fns[ev].delete(fn); }
  emit(ev, ...a) { for (const fn of [...(this.fns[ev] || [])]) fn(...a); }
  /** Write places of this room: { 'meta/phase': 'play' }. */
  up(o) { return this.shut ? Promise.resolve() : this.c.up(Object.fromEntries(Object.entries(o).map(([k, v]) => [this.path(k), v]))); }
  key() { return newKey(this.c.now()); }

  async open() {
    store(ROOM_STORE, this.code);
    const c = this.c, me = `who/${this.me}`;
    this.cameAt = c.now(); // (what was said before is not news)
    await this.up({ [`${me}/tab`]: this.tab });
    this.offs.push(c.link((on) => {
      this.linked = on;
      if (on) {
        c.gone({ [this.path(`${me}/on`)]: false }).catch(() => {});
        this.up({ [`${me}/on`]: true, [`${me}/away`]: !!document.hidden }).catch(() => {});
      }
      this.emit('link', on);
    }));
    const seen = () => { if (this.linked) this.up({ [`${me}/away`]: !!document.hidden }).catch(() => {}); };
    document.addEventListener('visibilitychange', seen);
    this.offs.push(() => document.removeEventListener('visibilitychange', seen));
    // everyone in the room, and how it stands; both are known before the room is handed over
    await new Promise((res) => {
      let n = 2;
      const once = () => { if (n > 0 && --n === 0) res(); };
      let a = false, b = false;
      this.offs.push(c.watch(this.path('meta'), (v) => { const was = this.meta; this.meta = tame(v); if (!a) { a = true; once(); } if (!this.meta?.host) this.closed('ended'); else { this.emit('meta', this.meta, was); this.seeHost(); } }));
      this.offs.push(c.watch(this.path('who'), (v) => { const was = this.who; this.setWho(v || {}); if (!b) { b = true; once(); } if (!this.who[this.me]) this.closed('out'); else { if (this.who[this.me].tab && this.who[this.me].tab !== this.tab) { this.closed('tab'); return; }
        // (a line lost and taken up again: the service may notice the loss later than the return, and mark us gone)
        if (this.linked && this.who[this.me].on === false && !this.who[this.me].left) this.up({ [`${me}/on`]: true, [`${me}/away`]: !!document.hidden }).catch(() => {});
        this.emit('who', this.who, was); this.seeHost(); } }));
    });
    this.offs.push(c.feed(this.path('chat'), (v, k) => {
      if (!v || typeof v.t !== 'string') return;
      const m = { key: k, u: String(v.u), n: cleanName(v.n), t: cleanChat(v.t), at: +v.at || 0 };
      this.chat.push(m);
      if (this.chat.length > 80) this.chat.shift();
      this.emit('chat', m);
    }));
    this.beat = setInterval(() => this.watchHost(), 1000);
    return this;
  }
  setWho(v) {
    const o = {};
    for (const [u, w] of Object.entries(v)) if (w && typeof w === 'object') o[u] = { ...tame(w), name: cleanName(w.name) || '?' };
    this.who = o;
    ownNames(Object.values(o).map((w) => w.name));
    const t = performance.now();
    for (const u of Object.keys(o)) if (o[u].on && !o[u].away) delete this.lost[u]; else this.lost[u] ||= t;
    for (const u of Object.keys(this.lost)) if (!o[u]) delete this.lost[u];
  }
  get host() { return this.meta?.host; }
  get iHost() { return this.host === this.me; }
  /** Is this player here now: connected, with the game in front of them? */
  here(u) { const w = this.who[u]; return !!w && !!w.on && !w.away && !w.left; }
  /** How long this player has been gone, in milliseconds (0: they are here). */
  goneFor(u) { const w = this.who[u]; return !w || w.left ? Infinity : this.lost[u] ? performance.now() - this.lost[u] : 0; }
  /** Everyone in the room, in the order they came. */
  people() { return Object.entries(this.who).map(([u, w]) => ({ u, ...w })).sort((a, b) => a.at - b.at || (a.u < b.u ? -1 : 1)); }

  seeHost() { const h = this.host; if (h === this.hadHost) return; const was = this.hadHost; this.hadHost = h; this.emit('host', this.iHost, was); }
  // the host is gone: the first of the others still here takes the game over (each next in line waits a little longer)
  watchHost() {
    if (this.shut || !this.meta || this.iHost || !this.linked || document.hidden) return;
    const { phase } = this.meta;
    if (phase === 'over' && !this.inLobby) return; // (whoever is back in the room may open the next game; nobody else is moved from the last card)
    const order = (this.meta.seats?.length ? this.meta.seats.map((s) => s.u) : this.people().map((p) => p.u)).filter((u) => u !== this.host && this.here(u));
    const k = order.indexOf(this.me);
    // (a host in the lobby may be in another app, sending the link to a friend)
    if (k < 0 || this.goneFor(this.host) < (phase === 'lobby' ? LOBBY_GRACE : HOST_GRACE) + k * HOST_STEP || this.taking) return;
    this.taking = true;
    this.up({ 'meta/host': this.me }).catch(() => {}).finally(() => { this.taking = false; });
  }

  // ---- what is said ----
  async say(text) {
    const t = cleanChat(text), now = performance.now();
    if (!t || (this.saidAt && now - this.saidAt < 500)) return false;
    this.saidAt = now;
    await this.up({ [`chat/${this.key()}`]: { u: this.me, n: this.who[this.me]?.name || myName(), t, at: TIME } });
    return true;
  }
  /** The host shows a player out. */
  kick(u) { return this.up({ [`ban/${u}`]: true, [`who/${u}`]: null }); }

  closed(why) { if (this.shut) return; this.close(); if (why !== 'tab') store(ROOM_STORE, null); this.emit('closed', why); }
  /** Stop listening; the player's place in the room stays as it is. */
  close() {
    if (this.shut) return;
    this.shut = true;
    clearInterval(this.beat);
    for (const off of this.offs.splice(0)) off();
  }
  /** Leave the room: for good from the lobby or a game that is over, or with one's lord left to the computer. */
  async leave() {
    if (this.shut) return;
    const me = `who/${this.me}`, others = this.people().filter((p) => p.u !== this.me && p.on && !p.left), over = this.meta?.phase !== 'play';
    store(ROOM_STORE, null);
    try {
      if (!others.length) { await this.c.up({ [`rooms/${this.code}`]: null }).catch(() => this.up({ [`${me}/on`]: false, [`${me}/left`]: true })); store(OWN_STORE, null); }
      else {
        // (the room goes on without its host: the next in line is let in at once)
        await this.up(over && !this.iHost ? { [me]: null } : { [`${me}/on`]: false, [`${me}/away`]: true, [`${me}/left`]: true });
      }
      await this.c.gone(null);
    } catch (e) { /* the line is down: the service will see that we are gone */ }
    this.close();
  }
}
