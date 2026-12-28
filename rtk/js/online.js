// Online Warlords: the game of js/lords.js with every lord on a device of their own, in a room (js/room.js).
//
// One player's device, the host's, runs the game. What the others see is its state, sent whole after every change that
// matters and a few times a second while the armies march (about 4 KB each time): whatever is missed on the way is put
// right by the next one, and a player who comes back needs no more than the last. What only happens once (a town falls,
// a battle is called) goes beside it as a numbered word to everyone.
//
//   the councils   every lord's at the same time, each on their own copy of the week. Ending the turn sends what was
//                  changed in it (js/netstate.js diff) and the marches under seal; when all are in, the host lays them
//                  over the week they all began from, and the armies march.
//   the week       the host's clock. A battle against a computer lord is fought on the device of the lord it concerns,
//                  with the state in its keeping until it is over; the others wait, and may talk.
//   lord against   both plan at once, and both fight on their own screens (js/netbattle.js).
//   lord
//   absence        a player who has gone when a council opens is minded by the computer until they are back. When it is
//                  the host who has gone, the next player's device takes the game over from the last state sent.
//
// js/lords.js calls on this object (`LD.net`) where the game on one device would pass the device round.
import { Audio } from './audio.js';
import { Engine } from './engine.js';
import { RUN } from './persona.js';
import { game, GEN, CITY, gearBonus } from './game.js';
import { esc, listed } from './util.js';
import { see } from './career.js';
import { C } from './content.js';
import { lordsSession as LD, openCouncil, play, dress, planCard, resultCard, askSiege, siegeBack, standKey, overrunNext, cornered, tellPlan, lordsOrder, lordsResult, asItStood, sealOrders, goOn, mayGoOn, onMap } from './lords.js';
import { LEDGER, plain, plainState, diff, mergeCouncils, pack, unpack, read, tame } from './netstate.js';
import { NetBattle } from './netbattle.js';

const SEND_EVERY = 400; // ms between states while the armies march
const GONE = 20000; // a player gone this long is not waited for
const PLAN_SECS = 60, SIEGE_SECS = 25, CARD_SECS = 12, FIGHT_SECS = 420, IDLE_SECS = 60;
const GRACE = 20; // seconds past a council's timer before the week goes on without its orders
// what happens in the game that the others are told of (js/game.js emits them); `HOLD`: decided by the host alone
const SHARE = new Set(['city', 'fall', 'log', 'lordfall', 'rivalfall', 'over']), HOLD = new Set(['lordfall', 'rivalfall', 'over']);
const placeOf = (e) => (e.kind === 'siege' ? CITY[e.city]?.name : CITY[e.road?.[0]]?.name) || 'the road';

export class Online {
  /** `ui`: js/onlineui.js, which draws the line of news at the foot of the screen, the talk, and the lobby. */
  constructor(app, room, ui) {
    this.app = app; this.room = room; this.ui = ui;
    this.seats = room.meta.seats || [];
    this.seat = this.seats.findIndex((s) => s.u === room.me);
    this.n = 0; this.n0 = null; // the last state sent or taken; the one this device came in on
    this.out = []; // what goes to everyone with the next state (host)
    this.keys = []; // the words still in the room (host)
    this.line = Promise.resolve(); // states are packed and sent, or unpacked and taken, one after the other
    this.waiting = new Map(); // what the host has asked of a player: id → { seat, res, until, since }
    this.orders = {}; // the councils in so far: seat → { w, ops, sealed, deeds }
    this.told = []; // words heard whose state has not come yet
    this.glide = new Map(); // where each army on the road is walking to, on a device that follows
    this.base = null; this.baseWeek = 0; this.sentWeek = 0;
    this.own = null; // the battle this device is fighting for the host: { id, ev }
    this.busy = null; // who is being waited for in a battle: { seats, at, since }
    this.offs = []; this.hostOffs = [];
    this.lastSend = 0; this.lastState = ''; this.stripT = 0;
    this.opening = false; this.over = false; this.dead = false;
  }
  get iHost() { return this.room.iHost; }
  name(i) { const s = this.seats[i]; return s ? this.room.who[s.u]?.name || s.name || `Player ${i + 1}` : ''; }
  here(i) { return this.room.here(this.seats[i]?.u); }
  gone(i) { return this.room.goneFor(this.seats[i]?.u) > GONE; }

  // ---- in and out -----------------------------------------------------------------------------------------------
  /** Take up the room's game on this device: the host's new one (`begin`), or the one going on. */
  start(begin = null) {
    LD.net = this;
    if (window.__rtk) window.__rtk.net = this; // (for the checks)
    this.hook();
    const r = this.room, touch = () => { this.touched = this.pressed = performance.now(); this.warned = false; };
    for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, touch, true);
    this.idle = IDLE_SECS; this.touched = this.pressed = performance.now();
    if (begin) this.n0 = 0;
    this.round = r.meta?.game | 0;
    // (a told scene covers the map and no frame is drawn, but the table's time runs on)
    const beat = setInterval(() => { if (Engine.covered) this.frame(); }, 250);
    this.offs.push(
      () => { clearInterval(beat); for (const ev of ['pointerdown', 'keydown']) window.removeEventListener(ev, touch, true); },
      r.on('host', (mine, was) => this.newHost(mine, was)),
      r.on('closed', (why) => this.closed(why)),
      r.on('link', (on) => { if (!on) this.app.toast('The connection was lost. Trying to get it back.', 4000); this.strip(); }),
      r.on('who', (now, was) => { this.strip(); if (this.iHost) { this.reloaded(now, was); this.collect(); } }),
      // (still reading the last card when the host begins the next game: on to it)
      r.on('meta', (m) => { if (m.phase === 'play' && (m.game | 0) !== this.round && !this.iHost) { this.app.toast('The next game begins.'); this.after('again'); } }),
      r.c.watch(r.path('snap'), (v) => { this.lastSnap = v; this.onSnap(v); }),
      r.c.feed(r.path('pub'), (v) => this.onWord(v)),
    );
    if (this.iHost) this.hostOn();
    if (begin) {
      this.first = true;
      this.app.startLords(begin.facs, begin.weeks, begin.clock, begin.rivals, true, begin.size); // (which ends in resume)
    }
  }
  // A card this device alone can answer while the week plays, and nobody touches it: the others wait for it. After a
  // word of warning it takes its first answer (the officer the game would send, the battle, the way out of a pause).
  mind(now) {
    const s = game.s, all = s.lt?.phase === 'play' && !s.over && !this.fight && (this.iHost || this.own) ? document.querySelectorAll('.modal:not(.lplan)') : [];
    const card = all[all.length - 1] || null;
    if (card !== this.card) { this.card = card; this.touched = this.cardAt = now; this.warned = false; }
    if (!card) return;
    // (the menu, the settings: nobody else can stop the week, so the host's do not stop it for long)
    const wrap = card.parentNode;
    if (this.iHost && !this.own && wrap?.dataset?.dismiss === '1') { if (now - this.cardAt > 20000) { wrap.click(); this.app.toast('The others are waiting: the week goes on.', 4000); } return; }
    const idle = (now - this.touched) / 1000;
    if (idle > this.idle) {
      this.touched = now; this.warned = false;
      (card.querySelector('.btn.primary:not([disabled])') || card.querySelector('.row .btn') || card.querySelector('.btn'))?.click();
    } else if (idle > this.idle - 15 && !this.warned) { this.warned = true; this.app.toast('The others are waiting. The game goes on without your answer in 15 seconds.', 6000); }
  }
  /** What only the host listens to. */
  hostOn() {
    const r = this.room;
    if (this.hostOffs.length) return;
    this.hostOffs.push(
      r.c.feed(r.path('in'), (v, k) => { if (!this.iHost) return; r.up({ [`in/${k}`]: null }).catch(() => {}); this.onAnswer(v); }),
      r.c.watch(r.path('ord'), (v) => this.onOrders(v || {})),
    );
  }
  /** Leave the game on this device. */
  stop() {
    if (this.dead) return;
    this.dead = true;
    for (const f of [...this.offs.splice(0), ...this.hostOffs.splice(0)]) f();
    this.fight?.stop();
    delete game.emit; // (the engine's own again)
    LD.net = null; LD.council = false; LD.echo = false;
    this.app.hold = false;
    this.ui.strip(null);
  }
  async leaving() {
    const yes = await this.app.ask('Leave the room?', this.over ? '<p>The game is over. The room stays open for the others.</p>'
      : `<p>${this.room.people().filter((p) => p.on && !p.left && p.u !== this.room.me).length ? 'The computer minds your lord while you are away. You can come back with the same code while the game goes on.' : 'Nobody else is here, so the room closes and the game is lost.'}</p>`,
    [{ label: 'Leave', v: true, cls: 'ghost' }, { label: 'Stay', v: false, cls: 'primary' }]);
    if (yes) this.quit();
  }
  async quit() {
    const { room, app } = this;
    this.stop();
    app.abandon();
    app.map.clearTokens(); app.map.select(null);
    this.ui.end();
    app.title();
    await room.leave();
  }
  closed(why) {
    const { app } = this;
    this.stop();
    app.abandon();
    app.map.clearTokens(); app.map.select(null);
    this.ui.end();
    app.title();
    this.ui.told(why);
  }
  /** The game is over: the host tells the others. (Called by the card at the end too: no frame runs under it.) */
  ended() {
    if (this.over || this.dead) return;
    this.over = true;
    if (this.iHost) this.telling = this.send().then(() => this.over && this.room.up({ 'meta/phase': 'over' })).catch(() => {});
  }
  /** From the card at the end: the game goes on. The host takes it up for everyone still here; a guest asks the host. */
  async playOn(button) {
    if (this.dead || this.reopening || !game.s?.over) return;
    if (!this.iHost && !this.room.here(this.room.host)) { this.app.toast('The host has gone. Go back to the room to play another game.', 5000); return; }
    if (!this.iHost) {
      if (button) { button.disabled = true; setTimeout(() => { button.disabled = false; }, 8000); } // (the host may be gone, or back in the room)
      this.app.toast('You asked to play on. The host takes the game up again.', 4000);
      this.answer('on', 1);
      return;
    }
    if (!mayGoOn()) return;
    this.reopening = true;
    try {
      await this.telling; // (the end has been told to everyone first)
      await this.room.up({ 'meta/phase': 'play' });
      if (this.dead || !goOn()) return;
      this.over = false;
      this.first = game.s.lt.phase === 'plan'; // (the week has turned: the councils open for everyone, in week())
      this.send({ k: 'on' });
      this.app.hold = false;
      onMap(this.app);
      this.app.toast('The game goes on.');
      if (!this.first && game.s.lt.phase === 'play') play(this.app, true);
    } catch (e) { console.warn('online: not taken up again', e.message); } finally { this.reopening = false; }
  }
  /** From the card at the end: back to the room for another game, or away. */
  after(a) {
    if (a === 'title') { this.quit(); return; }
    this.stop();
    this.app.map.clearTokens();
    this.ui.lobby(this.room);
  }

  // ---- the state, sent and taken ---------------------------------------------------------------------------------
  // Everything the engine says goes through here: what the others should see is passed on.
  hook() {
    const emit = Object.getPrototypeOf(game).emit;
    this.emit0 = (ev, ...a) => emit.call(game, ev, ...a);
    game.emit = (ev, ...a) => {
      if (!LD.echo && game.s?.lords) {
        if (this.own) {
          if (SHARE.has(ev)) { this.own.ev.push([ev, a]); if (HOLD.has(ev)) return undefined; }
        } else if (this.iHost) {
          // (an officer awakens on the screen of the player he serves)
          if (ev === 'awaken') { const i = game.seatOf(game.st(a[0])?.faction); if (i >= 0 && i !== this.seat) { this.out.push({ k: 'ev', name: ev, a, only: i }); return undefined; } }
          if (SHARE.has(ev) && game.s.lt?.phase === 'play') this.out.push({ k: 'ev', name: ev, a });
        }
      }
      return this.emit0(ev, ...a);
    };
  }
  /** The host tells everyone how the game stands, and `words` with it. */
  send(...words) {
    if (this.dead) return Promise.resolve();
    const ev = [...this.out.splice(0), ...words], n = ++this.n, o = plainState(game), r = this.room;
    this.lastState = JSON.stringify(o); this.lastSend = performance.now(); this.sending = (this.sending || 0) + 1;
    this.line = this.line.then(async () => {
      const up = { snap: { n, z: await pack(o) } };
      for (const e of ev) { const k = r.key(); up[`pub/${k}`] = { k: e.k, d: JSON.stringify({ ...e, n }) }; this.keys.push(k); }
      while (this.keys.length > 60) up[`pub/${this.keys.shift()}`] = null;
      await r.up(up);
    }).catch((e) => console.warn('online: not sent', e.message)).then(() => { this.sending--; this.lastSend = performance.now(); });
    return this.line;
  }
  onSnap(v) {
    // (the host too takes the first one: they have loaded the page again, and their game is where they left it)
    const mine = () => this.iHost && this.n0 !== null;
    if (mine() || this.dead || typeof v?.z !== 'string' || !(v.n > this.n)) return;
    this.line = this.line.then(async () => {
      // (a slow device takes the newest and leaves out what came between)
      if (mine() || this.dead || !(v.n > this.n) || (!this.iHost && this.lastSnap?.n > v.n)) return;
      const o = await unpack(v.z);
      if (!Array.isArray(o?.lords) || !o.cities || !o.gens) return;
      this.n = v.n;
      if (this.n0 === null) { // the first: the map is built for it
        const plan = o.lt?.phase === 'plan' && !o.over, r = this.room;
        const ord = plan ? await r.c.get(r.path('ord')).catch(() => null) : null;
        if (this.dead) return;
        this.n0 = v.n;
        this.since = performance.now();
        if (this.iHost && plan) this.hostBase = structuredClone(o);
        // (this council has been held: its orders are in, and stand)
        const held = plan && ord?.[r.me]?.w === o.week;
        if (held) this.sentWeek = o.week;
        for (const k of LEDGER) if (k in o) o.lords[0][k] = o[k];
        if (this.seat > 0 && o.lords[this.seat]) { for (const k of LEDGER) if (k in o.lords[this.seat]) o[k] = o.lords[this.seat][k]; o.seat = this.seat; o.player = o.lords[this.seat].fac; }
        this.app.loadGame(JSON.stringify(o));
        if (held && !o.lords[this.seat]?.fell) this.app.toast('Your orders for this week are in.', 5000);
        if (this.iHost && plan) this.onOrders(ord || {});
        else if (this.iHost && !o.over) this.send({ k: 'host' }); // (whatever this device was waiting for is asked again)
      } else this.take(o);
      this.hear();
    }).catch((e) => console.warn('online: not read', e.message));
  }
  /** Follow the host: its state is this device's, except while a council or a battle of our own is open. */
  take(o) {
    if (this.own) return;
    if (o.lt?.phase === 'plan' && o.week === this.baseWeek && game.s?.lt?.phase === 'plan') return; // (our orders are being given, or are in)
    this.adopt(o, true);
  }
  adopt(o, glide = false) {
    const s0 = game.s, app = this.app;
    const old = new Map((s0?.armies || []).map((a) => [a.id, a]));
    const owners = s0 && Object.keys(o.cities).some((c) => o.cities[c].owner !== s0.cities[c]?.owner);
    this.glide.clear();
    for (const a of glide ? o.armies : []) {
      const w = old.get(a.id);
      if (!w) { this.glide.set(a.id, { a, from: 0, to: a.t, at: performance.now() }); a.t = 0; } else if (w.i !== a.i || w.path.length !== a.path.length || w.dest !== a.dest) { if (w.dest === a.dest && a.i > w.i) { this.glide.set(a.id, { a, from: 0, to: a.t, at: performance.now() }); a.t = 0; } } else { this.glide.set(a.id, { a, from: w.t, to: a.t, at: performance.now() }); a.t = w.t; }
    }
    o.bonds ||= {};
    game.s = o;
    RUN.bonds = o.bonds;
    game.pending = null;
    this.sitHome();
    if (app.mode !== 'map' && app.mode !== 'battle') return;
    if (owners) app.map.refreshOwners();
    if (o.armies.length !== old.size || o.armies.some((a) => old.get(a.id)?.dest !== a.dest)) app.map.updateRoutes();
    if (app.hud) app.updateHud();
  }
  settle() { for (const g of this.glide.values()) g.a.t = g.to; this.glide.clear(); }
  sitHome() { if (game.s?.lords && this.seat >= 0) { game.sit(this.seat); if (this.app.hud) this.app.reseat(); } }
  // a state another device has worked on: the same table, the same week, the same realm
  sound(o) {
    const s = game.s, same = (a, b) => { const x = Object.keys(a || {}), y = Object.keys(b || {}); return x.length === y.length && x.every((k) => k in b); };
    return !!o && o.week === s.week && Array.isArray(o.armies) && Array.isArray(o.lords) && o.lords.length === s.lords.length && o.lords.every((L, i) => L.fac === s.lords[i].fac) && same(o.cities, s.cities) && same(o.gens, s.gens);
  }

  // ---- what is said to everyone, and heard -------------------------------------------------------------------------
  onWord(v) {
    const d = v && read(v.d);
    if (!d || this.dead || this.iHost) return;
    if (this.n0 !== null && d.n <= this.n0) return; // (from before this device came in)
    this.told.push(d);
    this.hear();
  }
  hear() {
    if (this.n0 === null) return;
    while (this.told.length && this.told[0].n <= this.n) { const d = this.told.shift(); if (d.n > this.n0) try { this.act(d); } catch (e) { console.error(e); } }
  }
  act(d) {
    const app = this.app, mine = d.seat === this.seat;
    switch (d.k) {
      case 'council': this.busy = null; this.since = performance.now(); this.fight?.stop(); app.queue(() => this.council()); break;
      case 'march':
        this.busy = null;
        if (LD.council || this.opening || (app.running && this.sentWeek !== d.week && !game.s.lords[this.seat]?.fell)) { app.abandon(); app.toast('The week began without your orders.'); }
        LD.council = false; LD.ending = false; this.opening = false; // (the card that ends the turn may have been swept away unanswered)
        app.closeSheet(); dress(app); app.map.updateRoutes(); app.updateHud(true);
        Audio.sfx('march');
        app.toast(`<b>Week ${game.s.week}</b>: the armies march.`);
        break;
      case 'ev':
        if (d.not === this.seat || (d.only !== undefined && d.only !== this.seat)) break;
        this.echo(d.name, d.a);
        break;
      case 'fight': if (mine) this.fightFor(d); else this.wait([d.seat], placeOf(d.e)); break;
      case 'busy': this.wait(d.seats, d.at); this.busy.lost = d.back === this.seat; break;
      case 'on': this.over = false; app.toastQ = []; onMap(app, false); app.toast('The game goes on.'); break; // (the game goes on after its end: the councils are called next, or the week runs on)
      case 'free': this.busy = null; break;
      case 'settled':
        if (this.own?.id === d.id) { this.own = null; app.abandon(); app.toast('Your battle was settled on the field without you.'); this.resync(); } else if (mine) app.toast('Your battle was settled on the field without you.');
        this.busy = null;
        break;
      case 'after': if (mine && Array.isArray(d.a?.toll) && Array.isArray(d.a.towns)) { app.after = d.a; app.queue(() => app.tellAfter()); } break;
      case 'host': if (game.s.lt?.phase !== 'plan') { this.own = null; this.fight?.stop(); app.abandon(); this.busy = null; this.resync(); } break;
      case 'ask': if (mine) app.queue(async () => { this.sitHome(); this.answer(d.id, await this.asked[d.kind](d.d, d.secs)); }); break;
      case 'back': app.toast(`<b>${esc(this.name(game.seatOf(d.f)))}</b> steps back: ${esc(GEN[d.id]?.name || '')} falls back on a town of their own.`); break;
      case 'auto': tellPlan(d.f); break;
      case 'battle': this.join(d); break;
      case 'result': this.busy = null; if (this.fight && !this.fight.ending) { this.fight.stop(); app.abandon(); } this.result(d.res); break; // (settled without this device)
      default:
    }
    this.strip();
  }
  echo(name, a) { if (!SHARE.has(name) && name !== 'awaken') return; LD.echo = true; try { this.emit0(name, ...(a || [])); } finally { LD.echo = false; } }
  /** The last state sent, taken from the start (after something of ours was called off). */
  resync() {
    const v = this.lastSnap;
    if (this.iHost || !v) return;
    this.line = this.line.then(async () => { const o = await unpack(v.z); if (this.own || this.iHost || this.dead) return; this.n = Math.max(this.n, v.n); this.adopt(o); dress(this.app); if (o.lt?.phase === 'plan') this.app.queue(() => this.council()); else this.strip(); }).catch((e) => console.warn('online: not read', e.message));
  }
  wait(seats, at) { this.busy = { seats, at, since: performance.now() }; }

  // ---- a player is asked something, and answers -------------------------------------------------------------------
  id() { return Math.random().toString(36).slice(2, 10); }
  // the answer of the player in `seat` to `id`, or null when none comes in `secs` or they have gone
  reply(id, seat, secs) { return new Promise((res) => { const now = performance.now(); this.waiting.set(id, { seat, res, since: now, until: now + secs * 1000 }); }); }
  async ask(seat, kind, d, secs) {
    if (seat === this.seat) return this.asked[kind](d, secs);
    const id = this.id(), R = this.reply(id, seat, secs + 8);
    this.send({ k: 'ask', id, seat, kind, d, secs });
    return R;
  }
  answer(id, v) { return this.room.up({ [`in/${this.room.key()}`]: { u: this.room.me, k: 'ans', d: JSON.stringify({ id, v }) } }).catch((e) => console.warn('online: not answered', e.message)); }
  onAnswer(v) {
    const d = v?.k === 'ans' && read(v.d);
    if (d?.id === 'on') { if (this.seats.some((x) => x.u === v.u)) this.playOn(); return; }
    if (d?.id === 'nudge') { this.nudged(this.seats.findIndex((x) => x.u === v.u)); return; }
    const W = d && this.waiting.get(d.id);
    if (!W || this.seats[W.seat]?.u !== v.u) return;
    this.waiting.delete(d.id);
    W.res(d.v ?? null);
  }
  giveUp(id) { const W = this.waiting.get(id); if (W) { this.waiting.delete(id); W.res(null); } }
  /** A player who has loaded the page again knows nothing of what they were asked, or of a battle they were in. */
  reloaded(now, was) {
    this.seats.forEach((x, i) => {
      const t = now?.[x.u]?.tab, t0 = was?.[x.u]?.tab;
      if (i === this.seat || !t || !t0 || t === t0) return;
      const B = this.busy;
      for (const [id, W] of [...this.waiting]) if (W.seat === i) this.giveUp(id);
      if (this.fight && B?.seats.includes(i)) this.send({ k: 'busy', seats: B.seats, at: B.at, back: i }); // (it goes on without them: js/netbattle.js)
    });
  }
  /** Another player waits for the host's own orders. A device nobody has touched for a while ends its turn as it stands. */
  nudge() {
    if (this.askedAt && performance.now() - this.askedAt < 10000) return;
    this.askedAt = performance.now();
    this.answer('nudge', 1);
    this.app.toast(`<b>${esc(this.name(this.seats.findIndex((x) => x.u === this.room.host)))}</b> has been reminded. If nobody is at that device, the week goes on.`, 5000);
  }
  nudged(i) {
    const s = game.s, left = this.missing();
    if (i < 0 || !this.iHost || s?.lt?.phase !== 'plan' || !left.includes(this.seat) || performance.now() - (this.nudgeAt || -1e9) < 5000) return;
    this.nudgeAt = performance.now();
    if (performance.now() - this.pressed < IDLE_SECS * 1000 || performance.now() - (this.since || 0) < IDLE_SECS * 1000) { this.app.toast(`<b>${esc(this.name(i))}</b> is waiting for your orders.`, 5000); Audio.sfx('drum'); return; }
    this.cutShort('The week began without you: nobody had touched this device for a while.');
  }
  /** The council open on this device ends with what has been ordered in it. */
  cutShort(why) {
    const { app } = this;
    app.abandon(); this.opening = false; LD.council = false; LD.ending = false;
    sealOrders(this.seat);
    app.toast(why, 5000);
    dress(app);
    this.sealed(this.seat);
  }
  asked = {
    plan: (d, secs) => planCard(this.app, structuredClone(d.e), d.k, secs),
    siege: (d, secs) => askSiege(this.app, d.e, d.W, d.next, secs),
  };

  // ---- the councils ------------------------------------------------------------------------------------------------
  /** The week has turned (host), or a game is taken up on the map: js/lords.js. */
  week() {
    this.app.queue(async () => {
      const s = game.s;
      s.lords.forEach((L, i) => { if (!L.fell && i !== this.seat && this.gone(i)) L.away = true; else delete L.away; });
      this.sitHome();
      this.openWeek();
      this.send({ k: 'council' });
      await this.council();
    });
  }
  openWeek() {
    this.orders = {}; this.since = performance.now(); this.busy = null;
    this.hostBase = plainState(game);
    this.room.up({ ord: null }).catch(() => {});
  }
  resume() {
    if (this.first) { this.first = false; this.week(); return; }
    if (game.s.over) { this.echo('over', ['lords']); return; }
    if (game.s.lt?.phase === 'plan') this.app.queue(() => this.council()); else { LD.council = false; dress(this.app); }
    this.strip();
  }
  async council() {
    const s = game.s, L = s.lords[this.seat];
    if (s.over || s.lt?.phase !== 'plan' || !L) return;
    this.settle();
    dress(this.app);
    if (L.fell || this.sentWeek === s.week) { this.strip(); return; }
    if (this.baseWeek !== s.week) { this.base = plainState(game); this.baseWeek = s.week; this.room.up({ [`who/${this.room.me}/ready`]: false }).catch(() => {}); }
    this.opening = true;
    this.strip();
    try { await openCouncil(this.app, this.seat, s.lordsCfg?.clock || null); } finally { this.opening = false; }
  }
  endWords() { return 'When every lord has given their orders, the week plays out.'; }
  /** This device's lord has given the week's orders (js/lords.js). */
  async sealed(seat) {
    const s = game.s;
    const mine = { w: s.week, ops: diff(this.base, plainState(game)), sealed: (s.lt.sealed?.[seat] || []).map((x) => [...x]), deeds: plain(s.lt.deeds?.[seat] || []) };
    this.sentWeek = s.week;
    this.orders[seat] = mine;
    this.room.up({ [`who/${this.room.me}/ready`]: true }).catch(() => {});
    this.strip();
    const z = await pack(mine);
    // (the host's too: whoever takes over from it has everyone's)
    await this.room.up({ [`ord/${this.room.me}`]: { w: mine.w, z } }).catch((e) => console.warn('online: orders not sent', e.message));
    if (this.iHost) this.collect();
  }
  async onOrders(all) {
    if (!this.iHost) return;
    for (const [u, v] of Object.entries(all)) {
      const i = this.seats.findIndex((s) => s.u === u);
      if (i < 0 || v?.w !== game.s?.week || this.orders[i]?.w === v.w) continue;
      try { const o = await unpack(v.z); if (o?.w === v.w && Array.isArray(o.ops)) this.orders[i] = o; } catch (e) { console.warn('online: orders not read', e.message); }
    }
    this.collect();
  }
  /** Whose orders the week still waits for. */
  missing() {
    const s = game.s;
    if (!s?.lords || s.lt?.phase !== 'plan') return [];
    return s.lords.map((L, i) => i).filter((i) => !s.lords[i].fell && !s.lords[i].away && (this.iHost ? this.orders[i]?.w !== s.week : i === this.seat ? this.sentWeek !== s.week : !this.room.who[this.seats[i].u]?.ready));
  }
  collect(force = false) {
    const s = game.s;
    if (!this.iHost || this.dead || !this.hostBase || !s?.lords || s.over || s.lt?.phase !== 'plan' || this.hostBase.week !== s.week || this.merging) return;
    const left = this.missing();
    if (left.length && !(force && !left.includes(this.seat))) { this.strip(); return; }
    this.merging = true;
    this.app.queue(() => {
      this.merging = false;
      if (this.dead || !this.iHost || game.s.lt?.phase !== 'plan') return;
      const o = mergeCouncils(this.hostBase, Object.entries(this.orders).filter(([, v]) => v.w === s.week).map(([i, v]) => ({ seat: +i, ops: v.ops, sealed: v.sealed, deeds: v.deeds })),
        (L, id, f) => { (L.news ||= []).push(`${GEN[id]?.name || id} has taken service with ${C.FACTIONS[f]?.name || f} after all.`); while (L.news.length > 6) L.news.shift(); });
      o.lords.forEach((L, i) => { if (this.orders[i]?.w === s.week) delete L.away; else if (this.gone(i) && !L.fell) L.away = true; });
      for (const g of Object.values(o.gens)) if (g.bonus === null) g.bonus = gearBonus(g); // (a treasure that two devices claimed: the one who lost it)
      this.adopt(o);
      this.hostBase = null;
      play(this.app);
      this.send({ k: 'march', week: game.s.week });
      this.strip();
    });
  }

  // ---- battles -----------------------------------------------------------------------------------------------------
  /** An army of a lord's has met an enemy, on the host's clock (js/lords.js lordsEncounter). */
  async encounter(e) {
    const app = this.app, s = game.s;
    if (this.own) { this.sitHome(); return app.handleEncounter(e); } // (the next defender of a siege this device is fighting)
    const seatH = (f) => { const i = game.seatOf(f); return i >= 0 && !s.lords[i].away ? i : -1; };
    const a = seatH(e.attFac), d = seatH(e.defFac), seat = a >= 0 ? a : d;
    if (a >= 0 && d >= 0) { this.tellSettled(); return this.meet(e, a, d); }
    if (seat < 0) { this.onField(e); return undefined; }
    if (seat !== this.seat) this.tellSettled(); // (the first of a siege were settled on the field, and this one is not)
    if (seat === this.seat) {
      this.sitHome();
      this.send({ k: 'busy', seats: [seat], at: placeOf(e) });
      await app.handleEncounter(e);
      if (!game.pending && !game.s.over) this.send({ k: 'free' });
      return undefined;
    }
    const id = this.id(), R = this.reply(id, seat, FIGHT_SECS);
    this.send({ k: 'fight', id, seat, e });
    this.wait([seat], placeOf(e)); this.busy.id = id;
    this.strip();
    const v = await R;
    this.busy = null; this.strip();
    if (this.dead || !this.iHost) return undefined;
    let o = null;
    if (v?.z) try { o = await unpack(v.z); } catch (err) { console.warn('online: battle not read', err.message); }
    if (this.sound(o)) {
      this.adopt(o);
      app.map.refreshOwners();
      for (const [name, args] of tame(v.ev || [])) {
        if (HOLD.has(name)) game.emit(name, ...args); // (this device decides, and tells the others)
        else if (SHARE.has(name)) { this.echo(name, args); this.out.push({ k: 'ev', name, a: args, not: seat }); }
      }
      this.send({ k: 'free' });
      return undefined;
    }
    this.send({ k: 'settled', id, seat });
    app.toast(`${esc(this.name(seat))} did not answer: the battle was settled on the field.`);
    this.onField(e);
    return undefined;
  }
  // settled by the officers, for the lord it concerns
  onField(e) {
    const r = game.autoResolve(e), side = r.winner === 0 ? e.attFac : e.defFac;
    game.pending = null;
    if (game.seatOf(side) >= 0) game.sit(game.seatOf(side));
    const res = game.applyResult(e, r);
    this.sitHome();
    this.app.map.refreshOwners();
    this.app.keepAfter(res, game.seatOf(e.defFac) >= 0 ? e.defFac : e.attFac);
    if (res.nextDefender && !game.s.over && game.s.cities[e.city]?.owner === e.defFac) game.continueSiege(res);
    if (game.pending) this.send(); else this.tellSettled(true);
    this.app.updateHud(true);
  }
  // what came of it, told to the lord it concerns once the siege is over (js/aftermath.js)
  tellSettled(send = false) {
    const a = this.app.after, seat = a ? game.seatOf(a.me) : -1;
    this.app.after = null;
    if (seat >= 0 && !game.s.over) this.send({ k: 'after', seat, a }); else if (send) this.send();
  }
  /** The host hands this device a battle of its lord's: fight it here, and hand the game back as it then stands. */
  fightFor(d) {
    const app = this.app;
    this.settle();
    this.sitHome();
    this.own = { id: d.id, ev: [] };
    this.busy = null;
    game.pending = d.e;
    const over = () => {
      if (this.own?.id !== d.id) return;
      if (game.pending || app.tasks.length) { app.queue(over); return; } // (the next defender, an officer who has awakened)
      const own = this.own, o = plainState(game);
      this.own = null;
      LD.council = false; dress(app);
      if (this.iHost) { for (const [name, args] of own.ev) if (HOLD.has(name)) game.emit(name, ...args); this.send({ k: 'free' }); return; } // (the host left meanwhile, and this device has the game)
      pack(o).then((z) => this.answer(d.id, { z, ev: own.ev }));
    };
    app.queue(() => app.handleEncounter(d.e));
    app.queue(over);
  }

  // Lord against lord (host): both plan at once, then both fight.
  async meet(e, a, d) {
    const app = this.app, s = game.s;
    app.closeSheet();
    if (e.kind === 'siege') app.map.flyToCity(e.city, 40, 0.9); else if (CITY[e.road?.[0]]) app.map.flyToCity(e.road[0], 40, 0.9);
    Audio.sfx('horn');
    this.send({ k: 'busy', seats: [a, d], at: placeOf(e) });
    this.wait([a, d], placeOf(e)); this.strip();
    const own = (id, f) => (id && game.st(id)?.faction === f ? id : null);
    // (a defender with a handful left and nowhere to go may leave it to an automatic battle: a button on their own plan.
    // The attacker is told at once, and still plans, or steps back. The rest of that siege then goes the same way)
    const here = standKey(e), able = !!cornered(e);
    let quick = able && this.stand === here;
    const [pa, pd] = quick ? [null, null] : await Promise.all([this.ask(a, 'plan', { e, k: 0 }, PLAN_SECS), this.ask(d, 'plan', { e, k: 1 }, PLAN_SECS).then((v) => {
      if (v?.auto && able && !this.dead && this.iHost && game.s === s) { quick = true; this.stand = here; const w = { k: 'auto', f: e.defFac }; this.send(w); this.act(w); }
      return v;
    })]);
    if (this.dead || !this.iHost || game.s !== s) return;
    this.sitHome();
    const A = own(pa?.lead, e.attFac), D = own(pd?.lead, e.defFac);
    if (A) { e.att = A; e.armyA = game.armyOf(A)?.id; }
    if (D) { e.def = D; e.armyB = game.armyOf(D)?.id ?? null; } else if (A && e.kind === 'siege') e.def = game.bestDefender(e.city, e.att);
    for (const [p, f, id] of [[pa, e.attFac, e.att], [pd, e.defFac, e.def]]) if (p?.retreat && game.canWithdraw(e, f)) {
      const back = game.withdraw(e, f);
      game.pending = null;
      this.busy = null;
      app.map.updateRoutes();
      const w = { k: 'back', f, id: back[0] || id };
      this.send(w, { k: 'free' }); this.act(w);
      app.updateHud(true);
      return;
    }
    const form = (p, id) => p?.form || game.formOf(id);
    e.formA = form(pa, e.att); e.formD = form(pd, e.def);
    for (const [id, f] of [[e.att, e.formA], [e.def, e.formD]]) { game.recordForm(id, f); if (game.st(id)) game.st(id).form = f; }
    const order = lordsOrder(e), seats = order[0] === 0 ? [a, d] : [d, a];
    let r = null;
    if (!quick) {
      // whose device settles the blows: the host's when it is in the battle, or the left side's
      const lead = seats.includes(this.seat) ? this.seat : seats[0];
      const B = { k: 'battle', id: this.id(), e, order, seats, lead, field: app.fieldOf(e) };
      const R = lead === this.seat ? null : this.reply(B.id, lead, FIGHT_SECS);
      this.wait(seats, placeOf(e));
      if (!seats.includes(this.seat)) this.busy.id = B.id; // (which the host may have settled, when it goes on for too long)
      this.room.up({ bt: null }).catch(() => {});
      this.send(B);
      r = seats.includes(this.seat) ? await this.battle(B, R) : await R;
    }
    if (this.dead || !this.iHost || game.s !== s) return;
    this.busy = null;
    const stood = asItStood(r, order), result = this.checked(lordsResult(r, order), e) || game.autoFrom(e, stood && this.checked({ sides: stood }, e)?.sides);
    game.pending = null;
    game.sit(game.seatOf(result.winner === 0 ? e.attFac : e.defFac)); // (the winner is seated while the result is written)
    const res = game.applyResult(e, result);
    this.sitHome();
    app.map.refreshOwners();
    const said = { ...(quick && { leftBy: e.defFac }), e: { kind: e.kind, city: e.city, att: e.att, def: e.def, attFac: e.attFac, defFac: e.defFac }, W: res.W, L: res.L, fate: res.fate || null, lines: res.lines.map((l) => ({ t: l.t, c: l.c || '', ...(l.name && { name: l.name }), ...(l.told && { told: true }) })), toll: res.toll, cityTaken: res.cityTaken, r: { timeout: !!result.timeout, defeated: !!result.defeated, off: !!result.off, auto: !!result.auto, sides: result.sides.map((x) => ({ troops: x?.troops ?? 0, kos: x?.kos || 0, ...(x?.whole && { whole: true }), corps: (x?.corps || []).map((c) => ({ gen: c.gen || null, troops: c.troops || 0 })) })) } };
    this.send({ k: 'result', res: said });
    await this.result(said, true);
    if (res.nextDefender && !s.over && game.s === s && s.cities[e.city]?.owner === e.defFac) {
      const go = (quick && !!overrunNext(e, res)) || await this.ask(a, 'siege', { e: said.e, W: res.W, next: res.nextDefender }, SIEGE_SECS);
      if (this.dead || !this.iHost || game.s !== s) return;
      this.sitHome();
      if (go !== false) game.continueSiege(res); else { game.withdraw(siegeBack(e, res.W), e.attFac); app.map.updateRoutes(); }
    }
    if (!game.pending) this.send({ k: 'free' });
    app.updateHud(true);
  }
  // a battle's report from another device: no more men or health than went in
  checked(r, e) {
    if (!r?.sides?.[0] || !r.sides[1]) return null;
    const pair = game.battleSides(e);
    for (const i of [0, 1]) {
      const x = r.sides[i], fair = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
      x.troops = fair(x.troops, pair[i].troops); x.hp = fair(x.hp, Math.ceil(pair[i].hp)); if (x.whole && x.hp < Math.ceil(pair[i].hp)) delete x.whole;
      const corps = game.battleCorps(i ? e.def : e.att, e);
      x.corps = (Array.isArray(x.corps) ? x.corps : []).filter((c) => corps.some((k) => String(k.key) === String(c.key))).map((c) => { const k = corps.find((q) => String(q.key) === String(c.key)); return { ...c, key: k.key, gen: k.gen?.id ?? c.gen ?? null, troops: fair(c.troops, k.troops) }; });
    }
    return r;
  }
  /** The battle on this device: `B` as the host drew it up. Resolves with its report. */
  async battle(B, R = null) {
    this.fight = new NetBattle(this, B);
    try { return await this.fight.run(R); } finally { this.fight = null; }
  }
  join(d) {
    if (!d.seats.includes(this.seat)) { this.wait(d.seats, placeOf(d.e)); return; }
    this.busy = null;
    this.app.queue(async () => {
      this.settle();
      this.sitHome();
      const r = await this.battle(d);
      if (d.lead === this.seat && r && !this.dead) this.answer(d.id, { winner: r.winner, draw: !!r.draw, timeout: !!r.timeout, defeated: !!r.defeated, ended: !!r.ended, sides: (r.sides || []).map((x) => ({ troops: x.troops, hp: x.hp, dead: !!x.dead, musou: x.musou || 0, kos: x.kos || 0, whole: !!x.whole, corps: x.corps })) });
    });
  }
  // who won, said to the two who fought; the others read a line
  result(res, wait = false) {
    see([res.e.att, res.e.def, ...res.r.sides.flatMap((x) => x.corps.map((c) => c.gen)).filter(Boolean)], game.s);
    const a = game.seatOf(res.e.attFac), d = game.seatOf(res.e.defFac), w = res.W === res.e.att ? a : d;
    if (a === this.seat || d === this.seat) { const card = () => resultCard(this.app, res, CARD_SECS); return wait ? card() : this.app.queue(card); }
    const won = esc(this.name(w)), lost = esc(this.name(w === a ? d : a)), at = esc(placeOf(res.e));
    this.app.toast(res.e.kind === 'siege' ? `<b>${won}</b> beats <b>${lost}</b> at ${at}.` : `<b>${won}</b> beats <b>${lost}</b> near ${at}.`, 5000);
    return wait ? new Promise((r) => { setTimeout(r, 2500); }) : undefined;
  }

  // ---- the host changes ---------------------------------------------------------------------------------------------
  async newHost(mine, was) {
    if (this.dead) return;
    const app = this.app, before = this.seats.findIndex((s) => s.u === was);
    if (!mine) {
      // this device had the game and was away: what has happened since is taken from whoever has it now
      if (was !== this.room.me) { app.toast(`<b>${esc(this.name(this.seats.findIndex((s) => s.u === this.room.host)))}</b> is the host now.`); this.strip(); return; }
      for (const f of this.hostOffs.splice(0)) f();
      for (const id of [...this.waiting.keys()]) this.waiting.delete(id);
      this.own = null; this.fight?.stop(); this.told = []; this.busy = null; this.merging = false;
      app.abandon();
      LD.council = false; this.opening = false;
      const v = await this.room.c.get(this.room.path('snap')).catch(() => null);
      this.n = v?.n || 0; this.n0 = this.n; this.lastSnap = v;
      this.baseWeek = 0;
      app.toast(`<b>${esc(this.name(this.seats.findIndex((s) => s.u === this.room.host)))}</b> took over as host while you were away.`, 5000);
      this.resync();
      return;
    }
    await this.line;
    const v = await this.room.c.get(this.room.path('snap')).catch(() => null);
    this.n = Math.max(this.n, v?.n || 0) + 1;
    this.settle();
    this.told = []; this.busy = null; this.orders = {};
    if (before >= 0) app.toast(`<b>${esc(this.name(before))}</b> has gone. Your device runs the game now.`, 5000);
    const s = game.s;
    if (!s?.lords) return;
    if (before >= 0 && !s.lords[before].fell) s.lords[before].away = true;
    if (s.lt?.phase === 'plan') {
      this.hostBase = this.baseWeek === s.week ? structuredClone(this.base) : plainState(game);
      if (before >= 0 && !this.hostBase.lords[before].fell) this.hostBase.lords[before].away = true;
      this.since = performance.now();
      this.hostOn();
      this.room.up({ [`pub/${this.room.key()}`]: { k: 'host', d: JSON.stringify({ k: 'host', n: this.n }) } }).catch(() => {});
      if (this.sentWeek === s.week) this.collect();
    } else {
      this.hostOn();
      if (this.fight) { this.fight.stop(); app.abandon(); }
      if (!this.own) this.send({ k: 'host' });
    }
    if (app.hud && app.mode === 'map') dress(app);
    this.strip();
  }

  // ---- every frame --------------------------------------------------------------------------------------------------
  frame() {
    if (this.dead) return;
    const now = performance.now(), app = this.app, s = game.s, r = this.room;
    if (!s?.lords) return;
    const playing = s.lt?.phase === 'play' && !s.over;
    app.hold = !(this.iHost && playing && r.linked);
    for (const [id, g] of this.glide) { const k = Math.min(1, (now - g.at) / (SEND_EVERY * 1.15)); g.a.t = g.from + (g.to - g.from) * k; if (k >= 1) this.glide.delete(id); }
    if (this.iHost && r.linked) {
      for (const [id, W] of this.waiting) if (now > W.until || this.gone(W.seat)) this.giveUp(id);
      if (playing && !this.own && !app.running && !this.sending && now - this.lastSend > SEND_EVERY) { this.lastSend = now; if (this.out.length || JSON.stringify(plainState(game)) !== this.lastState) this.send(); }
      // the councils' time is up, and more: the week goes on with the orders there are
      const clock = s.lordsCfg?.clock;
      if (s.lt?.phase === 'plan' && !this.merging && this.hostBase) {
        const left = this.missing();
        if (left.length && !left.includes(this.seat) && ((clock && now - this.since > (clock + GRACE) * 1000) || left.every((i) => this.gone(i)))) this.collect(true);
      }
    }
    // our own time is up with a panel still open: what has been ordered goes
    if (s.lordsCfg?.clock && (LD.council || this.opening) && s.lt?.left === 0) {
      this.late ||= now;
      if (now - this.late > 6000) { this.late = 0; this.cutShort('<b>Time is up.</b> Your orders have been sent.'); }
    } else this.late = 0;
    if (s.over) this.ended();
    if (now - this.stripT > 500) { this.stripT = now; this.strip(); this.mind(now); }
  }
  // the line at the foot of the screen: who is being waited for, and what the host may do about it
  strip() {
    const s = game.s, app = this.app, r = this.room, now = performance.now();
    if (this.fight && app.mode === 'battle') { this.fight.strip(); return; }
    if (this.dead || !s?.lords || s.over || app.mode !== 'map') { this.ui.strip(null); return; }
    if (!r.linked) { this.ui.strip('The connection was lost. Trying to get it back.', [], true); return; }
    if (!this.iHost && r.goneFor(r.host) > 4000) { this.ui.strip(`<b>${esc(this.name(this.seats.findIndex((x) => x.u === r.host)))}</b>, the host, has gone. Another player's device takes the game over soon.`, [], true); return; }
    const names = (l) => listed(l.map((i) => `<b>${esc(this.name(i))}</b>`));
    if (s.lt?.phase === 'plan') {
      if (LD.council || this.opening) { this.ui.strip(null); return; }
      const left = this.missing().filter((i) => i !== this.seat);
      if (!left.length) { this.ui.strip(null); return; }
      const long = now - (this.since || now) > 60000, can = this.iHost && (this.sentWeek === s.week || s.lords[this.seat]?.fell) && (long || left.some((i) => !this.here(i)));
      // (when it is the host the others wait for, nobody else can go on: they are reminded)
      const host = !this.iHost && long && left.every((i) => this.seats[i].u === r.host);
      this.ui.strip(`Waiting for ${names(left)} to give orders.`, can ? [{ label: 'Go on without them', fn: () => this.collect(true) }] : host ? [{ label: 'Remind them', fn: () => this.nudge() }] : []);
      return;
    }
    const B = this.busy;
    if (B?.lost) this.ui.strip(`Your battle at ${esc(B.at)} is being fought without you.`);
    else if (B && !B.seats.includes(this.seat)) {
      const can = this.iHost && B.id && now - B.since > (B.seats.length > 1 ? 180000 : 90000); // (two players at each other take longer)
      this.ui.strip(B.seats.length > 1 ? `${names(B.seats)} are in battle at ${esc(B.at)}.` : `${names(B.seats)} is in battle at ${esc(B.at)}.`, can ? [{ label: 'Settle it for them', fn: () => this.giveUp(B.id) }] : []);
    } else this.ui.strip(null);
  }
}
