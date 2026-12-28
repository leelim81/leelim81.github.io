// Online play: a battle between two lords, each on a device of their own (js/online.js meet).
//
// Both devices run the whole battle (js/battle.js), so both see every blow at full speed whatever the line is like.
// One of them leads: what it decides is what happens. The other follows, and its own battle is bent to the leader's:
//
//   numbers   five times a second the leader says how many men each army has, their heart and their order, the
//             officers' health and Musou, and where they all stand. On the follower nobody dies who still lives on the
//             leader (killUnit, killGeneral), men lost there fall here, and armies are eased to where they should be.
//   events    an order, a Musou, a challenge and its answer, a rout, the end: said once, in order, and acted when the
//             follower's battle can (a Musou waits for the one before it to end).
//   duels     what an exchange does is settled when it starts, by dice. The leader says which dice (a seed), so the
//             same exchange plays out blow for blow on both.
//
// The follower's presses go to the leader and come back as events. Its own orders go out on its own field at once.
// Nothing here stops the clock: a player who has gone is led by the computer until they are back.
import { Audio } from './audio.js';
import { Engine } from './engine.js';
import { esc } from './util.js';
import { ORDERS } from './battle.js';
import { vsDuelPads } from './versus.js';
import { fight, lordsBattleConfig } from './lords.js';
import { unhurt } from './flawless.js';
import { read } from './netstate.js';

const SNAP = 200, HOLD = 25000, GONE = 12000, LATE = 2500;
const r2 = (x) => Math.round(x * 100) / 100;
const orderAt = (o) => Math.max(0, ORDERS.findIndex((x) => x.id === o));
/** Run `fn` with the dice loaded: the same seed throws the same numbers on every device. */
export function seeded(seed, fn) {
  const real = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = real; }
}

export class NetBattle {
  constructor(net, B) {
    this.net = net; this.B = B; this.room = net.room;
    this.me = B.seats.indexOf(net.seat); this.foe = 1 - this.me;
    this.leads = B.lead === net.seat;
    this.foeUid = net.seats[B.seats[this.foe]]?.u;
    this.foeTab = this.room.who?.[this.foeUid]?.tab;
    this.config = { ...lordsBattleConfig(net.app, B.e, B.order, B.field), solo: this.me };
    this.bs = null; this.off = null; this.keys = []; this.snaps = []; this.q = []; this.names = [];
    this.want = null; this.nudge = []; this.pressAt = 0; this.heardAt = performance.now(); this.sentAt = 0;
    this.on = false; this.loaded = false; this.foeLoaded = false; this.ending = false; this.fell = false; this.dead = false;
  }
  async run() {
    this.off = this.room.c.feed(this.room.path('bt'), (v) => this.hear(v));
    try { return await fight(this.net.app, this.B.e, this.B.order, this); } finally { this.stop(); }
  }
  stop() {
    if (this.dead) return;
    this.dead = true;
    this.off?.();
    for (const n of this.names) delete this.bs[n];
    if (this.bs?.vs) this.bs.vs.wait = false;
    this.wake?.();
    this.net.ui.strip(null);
    if (this.net.fight === this) this.net.fight = null;
  }

  // ---- the line between the two ----
  say(k, d = {}, last = false) {
    if (this.dead) return;
    const key = this.room.key(), list = last ? this.snaps : this.keys, up = { [`bt/${key}`]: { u: this.room.me, k, d: JSON.stringify({ b: this.B.id, ...d }) } };
    list.push(key);
    while (list.length > (last ? 3 : 60)) up[`bt/${list.shift()}`] = null; // (only the newest numbers are worth keeping)
    this.room.up(up).catch(() => {});
  }
  hear(v) {
    if (this.dead || v?.u !== this.foeUid) return;
    const d = read(v.d);
    if (!d || d.b !== this.B.id) return;
    this.heardAt = performance.now();
    if (v.k === 'ready') { this.foeLoaded = true; this.maybeGo(); return; }
    if (this.leads) { if (this.bs && this.on) this.asked(v.k, d); return; }
    if (v.k === 'go') { this.go(); return; }
    if (v.k === 's') { this.want = d; this.fresh = true; if (this.loaded && !this.on) this.go(); return; }
    this.q.push({ k: v.k, d, at: performance.now() });
  }

  // ---- the start: both have loaded, or one has been waited for long enough ----
  begin(bs) {
    this.bs = bs;
    bs.vs.wait = true;
    if (this.leads) this.lead(); else this.follow();
  }
  ready() {
    this.loaded = true;
    this.say('ready');
    if (this.dead) return Promise.resolve();
    const p = new Promise((res) => { this.wake = res; });
    this.maybeGo();
    this.net.ui.strip(`Waiting for <b>${esc(this.net.name(this.B.seats[this.foe]))}</b>.`);
    setTimeout(() => this.go(), HOLD); // (no word: the battle starts all the same)
    return p;
  }
  maybeGo() { if (this.leads && this.loaded && this.foeLoaded) this.go(); }
  go() {
    if (this.on || this.dead || !this.bs || !this.loaded) return;
    this.on = true;
    if (this.leads) this.say('go');
    if (this.bs.vs) this.bs.vs.wait = false;
    this.net.ui.strip(null);
    this.wake?.();
  }
  // (over the battle: who is not answering)
  strip() {
    if (!this.on || this.dead) return;
    const name = esc(this.net.name(this.B.seats[this.foe])), quiet = performance.now() - this.heardAt;
    if (!this.room.linked) this.net.ui.strip('The connection was lost. Trying to get it back.', [], true);
    else if (this.leads && this.bs?.armies?.[this.foe]?.ai) this.net.ui.strip(`<b>${name}</b> has gone. The computer leads that army.`);
    else if (!this.leads && quiet > 4000 && !this.ending) this.net.ui.strip(`Waiting for <b>${name}</b>.`);
    else this.net.ui.strip(null);
  }

  // each method of the battle this module stands in front of, on this one battle only
  wrap(o) { const P = Object.getPrototypeOf(this.bs); this.P = P; for (const [n, f] of Object.entries(o)) { this.bs[n] = (...a) => f((...b) => P[n].apply(this.bs, b), ...a); this.names.push(n); } }
  call(n, ...a) { return this.P[n].apply(this.bs, a); }

  // ---- the leader --------------------------------------------------------------------------------------------------
  lead() {
    const bs = this.bs;
    this.wrap({
      update: (go, dt, raw) => { go(dt, raw); this.lead1(); },
      giveOrder: (go, o, list, side = 0) => { go(o, list, side); this.say('order', { s: side, o, c: (list || bs.armies[side].corps).map((c) => c.i) }); },
      vsOrder: (go, side, o) => { if (side === this.me) go(side, o); },
      commandOfficer: (go, side, id, quiet) => { if (side !== this.me && !quiet) return; go(side, id, quiet); this.told(side); },
      pressMusou: (go, side = 0) => { if (side === this.me || this.remote || bs.wantsMusou(side)) go(side); },
      requestDuel: (go, side) => { if (side === this.me || bs.armies[side].ai) go(side); },
      duelChoose: (go, m, side = 0) => { if (side === this.me) go(m, side); },
      triggerMusou: (go, side) => { const G = bs.armies?.[side]?.G; go(side); if (bs.mode === 'musou' && bs.musouActive === bs.armies[side]) this.say('mu', { s: side, x: r2(G.x), z: r2(G.z) }); },
      showDare: (go, a) => { go(a); this.say('dare', { s: a.side }); },
      answerDare: (go, a, yes) => { this.say('ans', { s: a.side, y: !!yes }); go(a, yes); },
      startDuel: (go) => { if (bs.mode !== 'fight' || bs.armies.some((a) => a.G.dead)) return; for (const a of bs.armies) a.G.hp = r2(a.G.hp); this.say('duel', { hp: bs.armies.map((a) => a.G.hp) }); go(); },
      duelResolve: (go, pc) => {
        const D = bs.duel, seed = (Math.random() * 4294967296) >>> 0;
        for (const a of bs.armies) a.G.hp = r2(a.G.hp);
        D.foeMove ||= 'guard';
        this.say('x', { seed, p: [pc, D.foeMove], hp: bs.armies.map((a) => a.G.hp), sp: bs.armies.map((a) => a.spirit || 0), st: D.streak, ins: D.insight, w: D.ward, sd: D.side, r: D.round, mx: r2(D.mx) });
        D.mx = r2(D.mx);
        seeded(seed, () => go(pc));
      },
      leaveDuel: (go) => { if (bs.mode === 'duel') this.say('dend'); go(); },
      startRout: (go, c) => { go(c); this.say('rout', { s: c.army.side, i: c.i }); },
      endRout: (go, c) => { go(c); this.say('rally', { s: c.army.side, i: c.i }); },
      finish: (go, w, info = {}) => { if (!bs.result) { this.ending = true; info = { ...info, whole: w >= 0 && unhurt(bs.armies[w]) }; this.say('end', { w, i: info, hp: bs.armies.map((a) => r2(a.G.hp)) }); } go(w, info); },
    });
  }
  lead1() {
    const bs = this.bs, now = performance.now();
    if (!this.on || !bs?.armies || this.ending) return;
    // a player who has gone: the computer leads that army until they are back
    const E = bs.armies[this.foe], away = this.room.goneFor(this.foeUid) > GONE || this.room.who?.[this.foeUid]?.tab !== this.foeTab; // (a page loaded again does not know of this battle)
    if (E.ai !== away) { E.ai = away; if (away && E.cmd) { this.call('commandOfficer', this.foe, 'auto', true); this.told(this.foe); } vsDuelPads(bs, bs.duel?.phase === 'choose'); }
    if (now - this.sentAt < (bs.mode === 'duel' ? 1000 : SNAP)) return;
    this.sentAt = now;
    this.say('s', {
      l: r2(bs.timeLeft),
      a: bs.armies.map((a) => [r2(a.G.hp), Math.round(a.musou), r2(a.G.x), r2(a.G.z)]),
      c: bs.armies.map((a) => a.corps.map((c) => [c.alive, r2(c.cx ?? 0), r2(c.cz ?? 0), r2(c.morale), r2(Math.max(0, c.rout || 0)), orderAt(c.order)])),
    }, true);
  }
  // an officer's own order (js/command.js), as it stands on the leader's field
  told(s) { const a = this.bs.armies?.[s]; if (a) this.say('cmd', { s, c: a.cmd || 'auto', x: r2(a.G.x), z: r2(a.G.z) }); }
  // what the other player has pressed
  asked(k, d) {
    const bs = this.bs, s = this.foe;
    if (!bs.armies || bs.result) return;
    if (k === 'order') this.call('vsOrder', s, String(d.o));
    else if (k === 'cmd') { this.call('commandOfficer', s, String(d.c)); this.told(s); }
    else if (k === 'musou') { this.remote = true; try { this.call('pressMusou', s); } finally { this.remote = false; } if (bs.armies[s].musou >= 100 && !bs.wantsMusou(s)) this.say('no'); }
    else if (k === 'duel') this.call('requestDuel', s);
    else if (k === 'ans') { if (bs.dare && bs.dare.side === this.me) bs.answerDare(bs.armies[this.me], !!d.y); }
    else if (k === 'pick') { if (bs.mode === 'duel' && bs.duel.round === d.r && bs.duel.phase !== 'show') { if (bs.duel.phase === 'walk') this.call('duelBeginChoose'); this.call('duelChoose', String(d.m), s); } }
  }

  // ---- the follower -------------------------------------------------------------------------------------------------
  follow() {
    const bs = this.bs, no = () => {}, mine = (s) => s === this.me && bs.mode === 'fight' && !bs.result;
    this.wrap({
      update: (go, dt, raw) => { if (this.on) this.follow1(raw); if (bs.armies) go(dt, raw); if (this.on && bs.armies) this.ease(raw); },
      vsOrder: (go, side, o) => { if (!mine(side) || bs.dare) return; go(side, o); this.pressAt = performance.now(); this.say('order', { o }); },
      commandOfficer: (go, side, id, quiet) => { if (!quiet && (!mine(side) || bs.dare)) return; go(side, id, quiet); if (!quiet) this.say('cmd', { c: id }); },
      pressMusou: (go, side = 0) => { const a = bs.armies?.[side]; if (!mine(side) || bs.dare || a.musou < 100 || a.G.dead || performance.now() - (this.musAt || 0) < 700) return; this.musAt = performance.now(); Audio.sfx('select'); this.say('musou'); },
      requestDuel: (go, side) => { if (mine(side) && bs.duelReady(side)) { Audio.sfx('select'); this.say('duel'); } },
      answerDare: (go, a, yes) => { if (bs.dare && a.side === this.foe && performance.now() < bs.dare.until - 40) this.say('ans', { y: !!yes }); },
      duelChoose: (go, m, side = 0) => { if (side !== this.me || !bs.duel) return; go(m, side); if (bs.duel.vsPick?.[side] === m) this.say('pick', { r: bs.duel.round, m }); },
      triggerMusou: no, showDare: no, startDuel: no, duelResolve: no, leaveDuel: no, startRout: no, endRout: no, onTimeout: no,
      finish: (go, w, info) => { if (this.ending) go(this.end.w, this.end.i); else if (info?.defeated) this.fell = true; },
      // nobody falls here who stands on the leader's field
      killUnit: (go, u, army, killer, src, ang) => { const n = this.want?.c[army.side]?.[u.c.i]?.[0]; if (n === undefined || u.c.alive > n) go(u, army, killer, src, ang); else u.hp = Math.max(u.hp, u.maxhp * 0.3); },
      killGeneral: (go, army, killer) => { if (bs.mode === 'duel' || this.ending) go(army, killer); else army.G.hp = Math.max(1, army.G.hp); },
      dealDamage: (go, src, a, t, base, o) => { if (!t.isGen) { go(src, a, t, base, o); return; } const hp = t.hp; t.hp = Math.max(hp, t.maxhp); go(src, a, t, base, o); if (!t.dead) t.hp = hp; },
    });
  }
  // before each frame: the leader's numbers, then its events, one after the other
  follow1() {
    const bs = this.bs, now = performance.now();
    if (!bs.armies) return;
    // (a page that loaded long after the leader's does not sit through the opening)
    if (bs.mode === 'intro' && this.want && this.want.l < bs.timeLeft - 4) bs.introT = Math.max(bs.introT, 99);
    if (this.fresh && bs.mode !== 'duel') { this.fresh = false; this.take(this.want); }
    while (this.q.length && !this.dead && bs.armies) {
      const E = this.q[0];
      if (!this.can(E, now - E.at > LATE, now - E.at)) break;
      this.q.shift();
      try { this.do(E.k, E.d); } catch (e) { console.error(e); }
    }
  }
  take(w) {
    const bs = this.bs;
    bs.timeLeft = w.l;
    this.nudge = [];
    bs.armies.forEach((a, s) => {
      const [hp, mu, x, z] = w.a[s], G = a.G;
      if (!G.dead) {
        G.hp = hp;
        if (bs.musouActive !== a) { a.musou = mu; if (!G.lock && !G.air && !(G.special > 0)) this.push(G, null, x - G.x, z - G.z); }
      }
      let changed = false;
      a.corps.forEach((c, i) => {
        const q = w.c[s][i];
        if (!q || c.cx === undefined) return;
        c.morale = q[3];
        if (c.alive > 0) this.push(null, c, q[1] - c.cx, q[2] - c.cz);
        const o = ORDERS[q[5]]?.id;
        if (q[4] > 0 && !(c.rout > 0) && c.alive > 0) this.call('startRout', c); else if (q[4] > 0) c.rout = q[4];
        else if (o && c.order !== o && !(c.rout > 0) && (s !== this.me || performance.now() - this.pressAt > 1200)) { this.call('orderCorps', c, o, true); changed = true; }
      });
      if (changed) bs.refreshOrders();
    });
  }
  push(G, c, dx, dz) { const d = Math.hypot(dx, dz); if (d > 0.4) this.nudge.push({ G, c, dx, dz, left: 1, far: d > 18 }); }
  // after each frame: armies are eased to where the leader has them, and the men lost there fall
  ease(raw) {
    const bs = this.bs, w = this.want;
    if (bs.mode !== 'fight') return;
    for (const n of this.nudge) {
      const k = n.far ? n.left : Math.min(n.left, raw / 0.45), dx = n.dx * k, dz = n.dz * k;
      n.left -= k;
      if (k <= 0) continue;
      if (n.G) { n.G.x += dx; n.G.z += dz; } else { for (const u of n.c.units) if (!u.dead) { u.x += dx; u.z += dz; } if (n.c.anchorX !== undefined) { n.c.anchorX += dx; n.c.anchorZ += dz; } }
    }
    if (!w || bs.musouActive) return;
    bs.armies.forEach((a, s) => a.corps.forEach((c, i) => {
      const n = w.c[s][i]?.[0], over = c.alive - n;
      if (!(over > 0)) { c._over = 0; return; }
      c._over = (c._over || 0) + raw * Math.max(5, over * 3);
      while (c._over >= 1 && c.alive > n) {
        c._over -= 1;
        // the man nearest the enemy
        let best = null, bd = Infinity;
        for (const u of c.units) if (!u.dead && !u.air) { const d = u.target && !u.target.dead ? (u.target.x - u.x) ** 2 + (u.target.z - u.z) ** 2 : 1e4 + (a.enemy.cx - u.x) ** 2; if (d < bd) { bd = d; best = u; } }
        if (!best) break;
        this.call('killUnit', best, a, a.enemy, null);
      }
    }));
  }
  // may this event be acted now? `late`: it has waited long enough, and what is in its way gives way
  can(E, late, ms) {
    const bs = this.bs, D = bs.duel;
    if (bs.result) return true;
    switch (E.k) {
      case 'mu': case 'duel': case 'dare':
        if (bs.mode === 'fight' && !bs.musouActive) return true;
        if (late && bs.mode !== 'duel' && bs.mode !== 'intro') { this.clear(); return true; }
        if (late && bs.mode === 'duel') { this.revive(); this.call('leaveDuel'); return true; }
        return ms > 9000;
      case 'x': return !D || D.phase === 'choose' || (D.phase === 'walk' && D.t > 0.3) || late;
      case 'dend': return !D || D.phase !== 'show' || D.t > D.plan.end - 0.1 || late;
      case 'end': return !(bs.mode === 'duel' && E.d.i?.defeated && !this.fell) || ms > 6000;
      default: return true;
    }
  }
  clear() { const bs = this.bs; bs._move?.end?.(true); if (bs.mode === 'musou') bs.mode = 'fight'; Engine.timeScale = 1; Engine.grade.uniforms.uLetterbox.value = 0; }
  // (a champion who fell here and not on the leader's field gets up again)
  revive() { this.fell = false; for (const a of this.bs.armies) if (a.G.dead) { a.G.dead = false; a.G.deadT = 0; a.G.hp = Math.max(1, a.G.hp); } }
  do(k, d) {
    const bs = this.bs, a = bs.armies?.[d.s];
    if (bs.result && k !== 'end') return;
    switch (k) {
      case 'order': {
        const list = (d.c || []).map((i) => a.corps[i]).filter((c) => c?.alive > 0);
        if (!list.length || list.every((c) => c.order === d.o)) return; // (our own, already going)
        for (const c of list) { c.orderCd = 0; if (d.o === 'retreat') c.retreatCd = 0; }
        if (list.length === a.corps.filter((c) => c.alive > 0).length) this.call('vsOrder', d.s, d.o); else this.call('giveOrder', d.o, list, d.s);
        return;
      }
      case 'cmd': {
        const own = d.s === this.me;
        if ((a.cmd || 'auto') !== d.c) this.call('commandOfficer', d.s, String(d.c), own); // (our own is in force here since the press)
        if (a.cmd) a.cmdAt = { x: d.x, z: d.z };
        return;
      }
      case 'no': Audio.sfx('cancel'); bs.msg('No enemy is near enough for that Musou.', 'bad'); return;
      case 'mu': a.musou = 100; if (Math.hypot(d.x - a.G.x, d.z - a.G.z) > 1.5) { a.G.x = d.x; a.G.z = d.z; } this.call('triggerMusou', d.s); return;
      case 'dare': a.dareAt = bs.time; this.call('showDare', a); return;
      case 'ans': this.call('answerDare', a, d.y); return;
      case 'duel': this.fell = false; bs.armies.forEach((x, i) => { x.G.hp = d.hp[i]; }); this.call('startDuel'); return;
      case 'x': {
        if (bs.mode !== 'duel') return;
        this.revive();
        const D = bs.duel;
        D.side = d.sd; D.mx = d.mx; D.round = d.r; D.plan = null;
        bs.armies.forEach((x, i) => { x.G.hp = d.hp[i]; x.spirit = d.sp[i]; });
        if (D.phase !== 'choose') this.call('duelBeginChoose');
        D.streak = d.st; D.insight = d.ins; D.ward = d.w; D.foeMove = d.p[1]; D.vsPick = [...d.p];
        vsDuelPads(bs, false);
        seeded(d.seed, () => this.call('duelResolve', d.p[0]));
        return;
      }
      case 'dend': this.revive(); if (bs.mode === 'duel') this.call('leaveDuel'); return;
      case 'rout': if (a.corps[d.i] && !(a.corps[d.i].rout > 0)) this.call('startRout', a.corps[d.i]); return;
      case 'rally': if (a.corps[d.i]) this.call('endRout', a.corps[d.i]); return;
      case 'end': {
        if (bs.result) return;
        this.end = d; this.ending = true;
        if (bs.mode === 'musou') this.clear();
        const L = bs.armies[1 - d.w], W = bs.armies[d.w];
        if (d.i?.timeout) bs.stamp('時間切', 'TIME UP');
        if (d.i?.defeated && L && !L.G.dead) this.call('killGeneral', L, W); else this.call('finish', d.w, d.i);
        if (!bs.result) this.call('finish', d.w, d.i);
        return;
      }
      default:
    }
  }
}
