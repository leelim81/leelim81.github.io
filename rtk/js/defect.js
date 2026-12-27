// 投 Officers who change sides alone (docs/GDD.md 8.12.1): one walks out on his lord with what he owns, and now and then
// with something he does not, and asks another lord to take him in. That lord takes him, sends him away, or has him put
// to death. A computer lord decides at once; a player hears him in the hall (js/guests.js).
//
//   walkOut(g, id, x)   an officer leaves his side: `why`, what he steals, and whom he goes to
//   leavers(g)          each week: which of the computer's officers have had enough
//   scatter(g, f, ids)  a house has fallen: its best officers ask for a place elsewhere
//   guestsGo(g)         each week: those nobody has answered try the next gate
//   judge(g, f, id)     what a computer lord does with him
//   answerGuest(g, id, how)   the lord seated answers: 'take', 'refuse', or 'execute' (told to the rest as the week turns)
// On the officer: status 'guest', nobody's, and `plea`: { to: the side he asks, from, why, dead, stole: a treasure, of: the
// officer he robbed, tried: [sides], wk: the week of the answer }.
import { C } from './content.js';
import { GEN, CITY, ITEM, ADJ, refit } from './game.js';
import { nature, bond, close, closeTo, isTyrant } from './persona.js';
import { charisma } from './court.js';
import { allyOf, lordOf, needed, house, open, chill } from './envoys.js';
import { give, estate, steal, isRare } from './finds.js';
import { maxTroops } from './troops.js';
import { chance, pick, clamp } from './util.js';
import { did } from './repute.js';
import { the } from './itemname.js';

/** How likely one of each nature is to help himself on the way out. */
export const THIEF = { fickle: 0.6, cunning: 0.55, proud: 0.4, craven: 0.35, fierce: 0.3, steady: 0.1, kind: 0.05, righteous: 0 };
const RESTLESS = { fickle: 3, cunning: 1.6, craven: 1.5, proud: 1.3, fierce: 1, kind: 0.4, steady: 0.3, righteous: 0.15 };
/** Weekly: that one of the computer's officers anywhere walks out (Warlords), or one of a chapter's; and one of a player's who is as unhappy as this. */
export const RATE = { realm: 0.19, chapter: 0.05, unhappy: 0.1, at: 30 };
const TRIES = 3; // gates he knocks at before he goes into hiding

/** May he leave of his own will at all? Never a lord, his kin, his sworn brothers, or one the chapter still needs. */
export function mayLeave(g, id, grief = false) {
  const st = g.s.gens[id], L = lordOf(st.faction);
  if (st.status !== 'active' || !st.city || g.isRuler(id) || st.feign != null) return false;
  if (GEN[id].steadfast || (C.scenario && (needed(g, id) || g.storyOfficer(id)))) return false;
  return !L || !(['kin', 'sworn'].includes(bond(id, L)) || house(id, L) || (!grief && bond(id, L) === 'liege'));
}
const cruel = (g, f) => { const L = g.ledgerOf(f), r = L?.rep; return r ? r.dread >= 40 && r.dread > r.virtue : isTyrant(lordOf(f)); };
/** Why he goes, as far as it lies in the house he leaves: a key of the lines (docs/VOICES.md), or null for a reason of his own. */
function reason(g, id) {
  const st = g.s.gens[id], f = st.faction, L = lordOf(f);
  if (L && bond(id, L) === 'grudge') return 'grudge';
  if (st.loyalty < 45) return cruel(g, f) && chance(0.5) ? 'cruel' : 'unhappy';
  return cruel(g, f) ? 'cruel' : null;
}
const near = (g, a, b) => g.citiesOf(a).some((c) => (ADJ[c] || []).some((n) => g.s.cities[n].owner === b));
/** The lord he asks next, or null: rather a strong one, a neighbour, one he has a friend with, or a player. */
function nextLord(g, id) {
  const s = g.s, st = s.gens[id], P = st.plea, all = Object.keys(s.facs).filter((f) => s.facs[f].alive && lordOf(f) && GEN[lordOf(f)] && g.citiesOf(f).length);
  const l = all.filter((f) => f !== P.from && !P.tried.includes(f) && allyOf(g, P.from) !== f && bond(id, lordOf(f)) !== 'grudge' && !(st.blood && g.isHuman(f))
    && (!C.scenario || g.isHuman(f) || g.hostile(P.from, f)));
  const w = l.map((f) => {
    const L = lordOf(f), towns = g.citiesOf(f).length;
    return (1 + Math.min(6, towns) * 0.25) * (g.isHuman(f) ? 2.4 : 1) * (near(g, P.from, f) || near(g, f, P.from) ? 1.8 : 1) * (close(id, L) || friendAt(g, id, f) ? 3 : 1) * (0.5 + charisma(GEN[L]) / 100) * (st.owes === f ? 3 : 1);
  });
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  return l.find((f, i) => (x -= w[i]) <= 0) || l[0] || null;
}
/** Somebody close to him who serves side `f`. */
export const friendAt = (g, id, f) => closeTo(id).find((x) => x !== lordOf(f) && ['active', 'envoy'].includes(g.s.gens[x]?.status) && g.s.gens[x].faction === f) || null;

/** An officer leaves his side. `x`: { why, dead, fall }. */
export function walkOut(g, id, x = {}) {
  const s = g.s, st = s.gens[id], from = x.from || st.faction, why = x.why || reason(g, id);
  const took = !x.fall && chance(THIEF[nature(GEN[id])] ?? 0.2) ? steal(g, id, from) : null;
  if (!x.fall) g.removeArmy(id);
  Object.assign(st, { status: 'guest', faction: null, captor: null, troops: 10, plea: { to: null, from, why, dead: x.dead || null, stole: took?.item || null, of: took?.of || null, tried: [], wk: s.week } });
  delete st.leaving; delete st.vouched; delete st.joined;
  if (from && g.isHuman(from) && !x.fall) g.emit('drama', { kind: 'left', id, why, dead: x.dead || null, stole: st.plea.stole, of: st.plea.of, faction: from });
  ask(g, id);
  g.emit('roster');
  return st.plea || took;
}
// He stands before the next lord: a player has him wait for the council, a computer lord answers at once.
function ask(g, id) {
  const s = g.s, st = s.gens[id], P = st.plea;
  for (;;) {
    const f = P.tried.length < TRIES ? nextLord(g, id) : null;
    if (!f) { hide(g, id); return; }
    P.to = f;
    P.tried.push(f);
    st.city = s.cities[C.FACTIONS[f]?.capital]?.owner === f ? C.FACTIONS[f].capital : g.citiesOf(f)[0];
    if (g.isHuman(f)) {
      P.wk = s.week + (g.turning ? 0 : 1); // (a house that falls in the middle of the week: heard when the next council opens)
      // (now and then he has been sent: he means to go home, and not with empty hands)
      if (P.tried.length === 1 && s.facs[P.from]?.alive && !g.isHuman(P.from) && g.hostile(P.from, f) && !P.dead && chance(FALSE[nature(GEN[id])] ?? 0.08)) P.false = true;
      g.emit('drama', { kind: 'guest', id, faction: f });
      return;
    }
    const how = judge(g, f, id);
    g.emit('guest', { id, from: P.from, to: f, how, stole: P.stole });
    if (how === 'take') { settle(g, id, f); return; }
    if (how === 'execute') { die(g, id, f); return; }
  }
}
const FALSE = { righteous: 0, kind: 0.03, steady: 0.08, fierce: 0.05, craven: 0.05, proud: 0.08, fickle: 0.16, cunning: 0.22 };
function hide(g, id) {
  const st = g.s.gens[id], from = st.plea?.from;
  delete st.plea;
  Object.assign(st, { status: 'hidden', faction: null, captor: null, city: pick(C.CITIES).id, troops: 10, exile: from || null });
}
// He is taken in: a player's treasury gets what he stole (he brings it as his gift), a computer lord lets him keep it.
function settle(g, id, f) {
  const s = g.s, st = s.gens[id], P = st.plea, L = lordOf(f), mate = friendAt(g, id, f) || (close(id, L) ? L : null);
  if (P.stole && g.ledgerOf(f) && st.items.includes(P.stole)) { refit(id, st, st.items.filter((i) => i !== P.stole)); give(g, f, P.stole); }
  if (P.false) { st.feign = 2 + Math.floor(Math.random() * 3); }
  st.prevFaction = P.from; st.status = 'active'; st.faction = f; st.joined = 'guest'; st.turns = (st.turns || 0) + 1;
  if (s.cities[st.city]?.owner !== f) st.city = g.citiesOf(f)[0];
  st.loyalty = clamp(60 + (mate ? 10 : 0) + (st.owes === f ? 10 : 0) + (P.dead ? 6 : 0) - (st.turns > 1 ? 8 : 0), 30, 90);
  st.hp = g.stats(id).maxhp;
  st.troops = Math.round(maxTroops(GEN[id], st) * 0.35);
  delete st.owes; delete st.plea; delete st.exile;
  if (P.from && s.facs[P.from]?.alive) chill(g, f, P.from); // (his old lord hears where he is, and will see no envoy from there for a while)
}
function die(g, id, f) {
  const st = g.s.gens[id], got = estate(g, id, f);
  Object.assign(st, { status: 'dead', faction: null, captor: null, city: null });
  delete st.plea; delete st.feign;
  return got;
}

/** What a computer lord does with an officer who asks to serve him: 'take', 'refuse', or 'execute'. */
export function judge(g, f, id) {
  const s = g.s, st = s.gens[id], P = st.plea, L = GEN[lordOf(f)], n = nature(L), G = GEN[id];
  if (bond(L.id, id) === 'grudge') return chance(0.7) ? 'execute' : 'refuse';
  const talent = Math.max(G.war, G.lead, G.int), goods = (st.items || []).filter((i) => ITEM[i]);
  let yes = 0.45 + clamp((talent - 72) / 70, -0.1, 0.25) + (goods.length ? 0.1 : 0) + (goods.some(isRare) ? 0.1 : 0);
  yes += g.gensOf(f).length < g.citiesOf(f).length * 1.5 ? 0.15 : 0;        // (he is short of officers)
  yes += close(id, L.id) || friendAt(g, id, f) ? 0.3 : 0;
  yes -= Math.min(0.3, (st.turns || 0) * 0.12) + (P.stole && (n === 'righteous' || n === 'proud') ? 0.15 : 0);
  if (chance(clamp(yes, 0.1, 0.92))) return 'take';
  const axe = { righteous: P.stole ? 0.35 : 0.1, kind: 0, steady: 0.2, craven: 0.2, fickle: 0.35, cunning: 0.4, proud: 0.4, fierce: 0.5 }[n] ?? 0.25;
  return chance(axe + (isTyrant(L.id) ? 0.2 : 0)) ? 'execute' : 'refuse';
}

// ───────── the players' hall ─────────
export const guestsOf = (g, f = g.s.player) => Object.keys(g.s.gens).filter((id) => g.s.gens[id].status === 'guest' && g.s.gens[id].plea?.to === f);
export const REP = { refuse: { virtue: 2 }, execute: { dread: 6, virtue: -4 } };
/** The lord seated answers the officer who waits. Returns { ok, how, got: [treasures that stay], name, msg }. */
export function answerGuest(g, id, how) {
  const s = g.s, st = s.gens[id], f = s.player, P = st?.plea, name = GEN[id]?.name;
  if (st?.status !== 'guest' || P?.to !== f) return { ok: false, msg: 'Nobody is waiting.' };
  if (how === 'take') {
    const got = P.stole && st.items.includes(P.stole) ? [P.stole] : [], from = P.from;
    settle(g, id, f);
    st.news = { from, to: f, how, stole: got[0] || null };
    g.emit('roster');
    return { ok: true, id, how, got, name: [], msg: got.length ? `${name} joins you, and brings ${the(ITEM[got[0]].name)}.` : `${name} joins you.` };
  }
  const rep = g.addRep(REP[how]), tags = [rep.virtue && did('virtue', `${rep.virtue > 0 ? '+' : '−'}${Math.abs(rep.virtue)}`, rep.virtue < 0), rep.dread && did('dread', `+${rep.dread}`)].filter(Boolean);
  if (how === 'refuse') {
    st.news = { from: P.from, to: f, how, stole: P.stole };
    P.to = null; // (he tries another gate as the week turns: guestsGo)
    st.city = null;
    g.emit('roster');
    return { ok: true, id, how, got: [], name: tags, msg: `${name} is sent away.` };
  }
  const from = P.from, got = die(g, id, f);
  st.news = { from, to: f, how, stole: null };
  for (const x of closeTo(id)) if (s.gens[x] && s.gens[x].status !== 'dead') { s.gens[x].blood = id; delete s.gens[x].owes; }
  // (he came unarmed, and asked for mercy: the upright and the gentle do not like it)
  for (const x of g.gensOf(f)) if (!g.isRuler(x) && ['righteous', 'kind'].includes(nature(GEN[x]))) s.gens[x].loyalty = Math.max(0, s.gens[x].loyalty - 5);
  s.rep.executed = (s.rep.executed || 0) + 1;
  g.emit('roster');
  return { ok: true, id, how, got, name: tags, msg: got.length === 1 ? `${name} is put to death. You keep ${the(ITEM[got[0]].name)}.` : got.length ? `${name} is put to death. ${got.length} treasures are yours.` : `${name} is put to death.` };
}

// ───────── as the week turns ─────────
/** Those who were sent away, or whom nobody answered, try the next gate. */
export function guestsGo(g) {
  for (const id of Object.keys(g.s.gens)) {
    const st = g.s.gens[id], P = st.status === 'guest' && st.plea;
    if (st.news) { const n = st.news; delete st.news; if (n.how === 'take' && g.s.facs[n.from]?.alive) chill(g, n.to, n.from); g.emit('guest', { id, ...n }); }
    if (st.status === 'guest' && !P) { hide(g, id); continue; }
    if (P && (!P.to || P.wk < g.s.week || !g.s.facs[P.to]?.alive)) ask(g, id);
  }
}
/** One of the computer's officers has had enough. */
export function leavers(g) {
  const s = g.s, sc = C.scenario;
  if (s.over || s.week < 3) return;
  if (sc ? !open(g).spy || s.flags.walkedOut || !chance(RATE.chapter) : !s.lords || !chance(RATE.realm)) return;
  // (nobody walks out on a friend, a brother, or a wife who stays: somebody close to him in the same service holds him there)
  const l = Object.keys(s.gens).filter((id) => { const f = s.gens[id].faction; return f && !g.isHuman(f) && !s.gens[id].army && (!sc || g.hostile(f, s.player)) && g.gensOf(f).length > 2 && mayLeave(g, id) && !friendAt(g, id, f); });
  if (!l.length) return;
  const w = l.map((id) => {
    const st = s.gens[id], L = lordOf(st.faction);
    return RESTLESS[nature(GEN[id])] * (L && bond(id, L) === 'grudge' ? 3 : 1) * (cruel(g, st.faction) ? 1.6 : 1) * (g.citiesOf(st.faction).length === 1 ? 2 : 1) * ((st.turns || 0) ? 0.4 : 1);
  });
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  const id = l.find((_, i) => (x -= w[i]) <= 0) || l[0];
  if (sc) s.flags.walkedOut = true;
  walkOut(g, id);
}
/** Of a house that has just fallen (`ids`: its officers, gone to ground): the best one or two ask for a place elsewhere. */
export function scatter(g, f, ids) {
  if (!g.s.lords || C.scenario || g.s.over) return;
  const l = ids.filter((id) => lordOf(f) !== id && Math.max(GEN[id].war, GEN[id].lead, GEN[id].int) >= 78).sort((a, b) => Math.max(GEN[b].war, GEN[b].lead, GEN[b].int) - Math.max(GEN[a].war, GEN[a].lead, GEN[a].int));
  for (const id of l.slice(0, 2)) if (chance(0.6)) walkOut(g, id, { why: 'fall', fall: true, from: f });
}
