// Envoys 使: the two affairs that send an officer to another house. Rules only, no screen (js/envoyui.js has those).
//
//   諜 Espionage   an officer goes to an enemy officer in the next town, with a gift or without, to win him over. Three
//                  things can come of it, and all three chances are shown before he leaves: the other comes over with
//                  part of his men; he says no and the envoy comes home; or the envoy is caught and put in prison.
//                  What counts: the other's loyalty and nature, the envoy's INT, the gift, and who knows whom. How
//                  often a failed envoy is caught turns on his INT against the cleverest officer in that town.
//   盟 Alliance    an officer goes to another lord with an offer. While it stands neither side marches on the other,
//                  each may pass through the other's towns, and both send home the officers they hold of the other's.
//                  A lord has one ally at a time. Whoever breaks it may not march on the other until the other has had
//                  a week to strike first (`s.hold`), and is trusted less from then on.
//
// Both cost an order, and the envoy is away until the new week. In a campaign he leaves at once and the answer comes
// with the new week. In Warlords what a lord sends is sealed with the marches (js/lords.js) and settled as the week
// begins; an offer made to a player is answered in that player's next council. Every lord with a town on the map can be
// asked, at the table or not (`realm`). The computer's lords at the table do all of
// this too (lordsCourt). A chapter has neither affair unless it says so (`envoys` in the chapter, see `open`).
//
// The state (all in `s`): `rel` who is allied (Game.setRel), `pacts` { 'a|b': { wk } }, `hold` { 'a|b': day } a may not
// march on b before that day, `broke` { side: times it broke an alliance }, `wary` { 'side|officer': week } and `cold`
// { 'side|side': week } who hears no more envoys until then, `deeds` what has been sent and not settled, `offers` what
// waits for a player's answer. An officer on the road has the status 'envoy' and keeps the town he left as his `city`.
import { C } from './content.js';
import { SCENARIOS } from '../content/index.js';
import { ADJ, CITY, GEN, ITEM, gearBonus } from './game.js';
import { nature, natureOf, bond, close, closeTo } from './persona.js';
import { charisma } from './court.js';
import { bloodOf, mourn } from './grudge.js';
import { moved, isKing, SLAY } from './repute.js';
import { maxTroops } from './troops.js';
import { clamp, chance, pick } from './util.js';
import { realmView, atWar, since, beside, foesOf, WAR } from './warview.js';
import { give as hand, estate } from './finds.js';

/** The gold an envoy may carry. */
export const GIFTS = [0, 50, 100, 200];
export const WARY = 3;   // weeks before an officer who said no hears another envoy of the same house
export const COLD = 3;   // and a lord who turned an alliance down
export const HOLD = 7;   // days the one who broke an alliance waits, from the moment the other has heard of it
const JOIN = [0.02, 0.75], ALLY = [0.03, 0.85], PACT = [0.03, 0.95];

const key = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const sum = (l, fn) => l.reduce((n, x) => n + fn(x), 0);
/** What a chapter says of an alliance with side `f` (`envoys.ally` in the chapter), or undefined. */
export const asked = (f) => C.scenario?.envoys?.ally?.[f];
/** The lord of side `f`. (A house whose towns lie beyond the chapter's map has him in `off`: { name, zh, color, lord }.) */
export const lordOf = (f) => C.FACTIONS[f]?.ruler || asked(f)?.off?.lord;
const lordName = (f) => GEN[lordOf(f)]?.name || C.FACTIONS[f]?.name || asked(f)?.off?.name;

/** Which of the two this game has now: { spy, ally: null | the sides that may be asked (all, when true) }. */
export function open(g) {
  const s = g.s, E = C.scenario?.envoys;
  if (!C.scenario) return { spy: true, ally: true };
  if (!E) return { spy: false, ally: null };
  const now = (x) => (!x.from || !!s.flags[x.from]) && !(x.until && s.flags[x.until]);
  const ally = Object.keys(E.ally || {}).filter((f) => now(E.ally[f]));
  return { spy: !!E.spy && now(E.spy), ally: ally.length ? ally : null };
}

// ---------------------------------------------------------------------------------------------------------------
// alliances as they stand
/** The lord allied to side `f` by an alliance made in this game, or null. */
export function allyOf(g, f) {
  for (const k of Object.keys(g.s.pacts || {})) { const [a, b] = k.split('|'); if (a === f) return b; if (b === f) return a; }
  return null;
}
/** The lords the game is between: those at the table in Warlords (the other rulers on the map only defend). */
export function lords(g) {
  const s = g.s;
  if (s.lords) return [...s.lords, ...(s.rivals || [])].filter((X) => !X.fell).map((X) => X.fac);
  return Object.keys(s.facs).filter((f) => s.facs[f].alive);
}
/** Every lord who still holds a town: those at the table and the other rulers on the map. Any of them may be an ally. */
export const realm = (g) => Object.keys(g.s.facs).filter((f) => g.s.facs[f].alive && lordOf(f) && g.citiesOf(f).length);
/** Has side `f` a place at the table? (Without Warlords: everyone has.) */
export const seated = (g, f) => !g.s.lords || [...g.s.lords, ...(g.s.rivals || [])].some((X) => X.fac === f);
/** How boldly side `f`, whose own boldness is `a`, plays in Warlords: a ruler without a place at the table a little less
 *  than one who has (the game is between those), and anyone with an ally at his back a little more. */
export const boldness = (g, f, a = g.s.aiMods?.[f]?.aggression ?? C.FACTIONS[f]?.aggression ?? 0.4) => clamp(a * (seated(g, f) ? 1 : 0.85) + (allyOf(g, f) ? 0.1 : 0), 0.05, 0.95);

// ---------------------------------------------------------------------------------------------------------------
// who may be sent, and to whom
/** An officer who may be sent: in a town of his side's, no lord, and not one whose capture would lose the chapter.
 *  (One whose oath is a lie may be sent like any other, and is never seen again: see settle(). Left out of the list, he
 *  was the one idle officer missing from it, and the list told the player who was lying.) */
export function mayGo(g, id) {
  const st = g.s.gens[id];
  if (!st || st.status !== 'active' || st.army || !st.city || g.isRuler(id)) return false;
  const w = g.pending; // (a battle is waiting for them)
  if (w && [w.att, w.def, ...Object.values(w.sup || {}).flat()].includes(id)) return false;
  return !(C.scenario?.objectives?.lose || []).some((o) => o.type === 'captured' && o.officer === id);
}
export const envoysOf = (g, f) => g.gensOf(f).filter((id) => mayGo(g, id));

// Does the chapter still need this officer where he is: an event to come in which he speaks, comes in, goes, moves,
// marches, or fights a battle the story starts? Then nobody can win him over (the story would call out a man who has left).
let needFor = null, need = null, later = null;
export function needed(g, id) {
  const sc = C.scenario, s = g.s;
  if (!sc) return false;
  if (GEN[id].steadfast || sc.envoys?.spy?.not?.includes(id) || g.hasPart(id)) return true;
  if (needFor !== sc) {
    needFor = sc; need = new Map(); later = new Set();
    // (and whoever a later chapter of the path meets again on the other side: Lü Meng is needed at Fan Castle)
    for (const x of Object.values(SCENARIOS)) if (x.path === sc.path && x.chapter > sc.chapter) for (const o of x.officers || []) if (o.faction && o.faction !== x.player) later.add(o.id);
    for (const ev of sc.events || []) {
      const who = new Set();
      (function walk(o) {
        if (!o || typeof o !== 'object') return;
        if (o.do === 'dialogue') { for (const l of o.lines || []) who.add(l[0]); return; }
        if (['join', 'move', 'march', 'fight', 'battle', 'status', 'seize'].includes(o.do)) for (const x of [o.officer, o.officers, o.att, o.def, o.duel].flat()) if (typeof x === 'string') who.add(x);
        for (const k in o) walk(o[k]);
      })(ev.actions);
      for (const x of who) { if (!need.has(x)) need.set(x, []); need.get(x).push(ev); }
    }
  }
  return later.has(id) || (need.get(id) || []).some((ev) => {
    const w = ev.when || {};
    return (ev.once === false || !s.fired[ev.id]) && !(w.notFlag && s.flags[w.notFlag]) && !(w.week !== undefined && w.week < s.week);
  });
}

/** May side `f` try to win over officer `id` now? '' for yes, or why not ('kin', 'wary', 'far' ...). */
export function whyNotSpy(g, f, id) {
  const s = g.s, st = s.gens[id], o = st?.faction;
  if (!st || st.status !== 'active' || !o || o === f) return 'gone';
  if (!g.hostile(f, o)) return 'friend';
  if (g.isRuler(id)) return 'lord';
  if (!st.city || st.army) return 'marching';
  if (!ADJ[st.city]?.some((n) => s.cities[n]?.owner === f)) return 'far';
  const L = lordOf(o);
  // (in a chapter nobody turns a man who is devoted to his lord: Zhuge Liang does not leave Liu Bei for a purse)
  if (L && (['kin', 'sworn', ...(C.scenario ? ['liege'] : [])].includes(bond(id, L)) || house(id, L))) return 'kin';
  if (needed(g, id)) return 'story';
  if ((s.wary?.[`${f}|${id}`] ?? 0) > s.week) return 'wary';
  return '';
}
// Of one house: the Cao and the Xiahou, the Sima, the Sun ... (js/persona.js names the bonds the lines speak of; this is wider)
const HOUSES = ['曹|夏侯', '司馬', '孫', '袁', '馬', '諸葛', '公孫'].map((h) => new RegExp(`^(${h})`));
// (others who only share the name, and families the name does not show)
const NAMESAKES = new Set(['caoxing', 'caobao', 'sunqian', 'sunguan', 'maliang', 'masu', 'mazhong']), FAMILIES = [['zhanglu', 'zhangwei'], ['menghuo', 'mengyou', 'zhurong', 'dailai'], ['zhangjiao', 'zhangbao', 'zhangliang']];
export const house = (a, b) => (!NAMESAKES.has(a) && !NAMESAKES.has(b) && HOUSES.some((h) => h.test(GEN[a]?.zh) && h.test(GEN[b]?.zh))) || FAMILIES.some((l) => l.includes(a) && l.includes(b));
export const spyTargets = (g, f) => Object.keys(g.s.gens).filter((id) => !whyNotSpy(g, f, id));

// (a chapter may name a house whose towns lie beyond its map: `off` in the chapter's `envoys.ally`)
const standing = (g, f) => !!g.s.facs[f]?.alive || !!asked(f)?.off;
/** May side `f` ask side `o` for an alliance now? '' for yes, or why not. */
export function whyNotAlly(g, f, o) {
  const s = g.s;
  if (f === o || !standing(g, o)) return 'gone';
  const a = open(g).ally;
  if (!a || (a !== true && !a.includes(o))) return 'story';
  if (g.repute(f).king) return 'king'; // (no lord stands beside the Enemy of All: js/repute.js)
  if (g.repute(o).king) return 'dread';
  if (allyOf(g, f) === o) return 'ours';
  if (allyOf(g, f)) return 'taken';   // one ally at a time
  if (allyOf(g, o)) return 'ally';
  if (s.lords && realm(g).length < 3) return 'two'; // (nobody is left to stand together against)
  if ((s.cold?.[`${f}|${o}`] ?? 0) > s.week) return 'cold';
  return '';
}

// ---------------------------------------------------------------------------------------------------------------
// the chances
// What each nature makes of an offer: how easily he is moved at all, and what gold is worth to him.
const MOVED = { righteous: -0.15, fierce: 0, proud: -0.03, cunning: 0.02, fickle: 0.12, craven: 0.06, steady: -0.04, kind: 0 };
const TASTE = { righteous: 0.3, fierce: 0.9, proud: 0.6, cunning: 1.2, fickle: 1.6, craven: 1.2, steady: 0.8, kind: 0.6 };
const goldPart = (n) => 0.0122 * Math.sqrt(Math.max(0, n)); // 50: 9 points, 100: 12, 200: 17
/** What a treasure moves officer `id` by: a blade for a fighter, a book for a thinker, a horse for either. */
export function itemPart(id, item) {
  const it = ITEM[item], T = GEN[id];
  if (!it) return 0;
  const fits = it.stat === 'speed' || (it.stat === 'war' ? T.war >= 70 : it.stat === 'int' ? T.int >= 70 : true);
  const size = it.stat === 'speed' ? it.bonus * 40 : it.bonus; // (4 to 12)
  return (0.1 + clamp(size, 0, 12) * 0.01) * (fits ? 1 : 0.5) * Math.max(0.6, Math.min(1.2, TASTE[nature(T)]));
}

/**
 * What may come of sending `d` = { by, gen, to, gold, item } to win officer `to` over: { join, refuse, caught } (they
 * add up to 1), `why`, what moved the first of them, the weightiest first: [{ v, text, key }], `guard`, the one who would
 * catch him, and `slips`: an officer the chapter still needs is not held, he fights his way home hurt and without his men.
 */
export function spyOdds(g, d) {
  const s = g.s, T = GEN[d.to], st = s.gens[d.to], E = GEN[d.gen], n = nature(T), o = st.faction, his = lordOf(o), mine = lordOf(d.by);
  const why = [], add = (k, v, text) => { if (Math.abs(v) >= 0.005) why.push({ key: k, v, text }); };
  const loyal = Math.round(st.loyalty ?? 70), int = E.int;
  add('loyalty', clamp((75 - loyal) / 130, -0.2, 0.4), `Loyalty ${loyal}`);
  add('int', (int - 70) / 250, `${E.name}'s INT ${int}`);
  add('nature', MOVED[n], natureOf(T).name);
  if (d.gold) add('gift', goldPart(d.gold) * TASTE[n], `${d.gold} gold`);
  if (d.item) add('gift', itemPart(d.to, d.item), ITEM[d.item].name);
  // who knows whom
  const tie = bond(d.to, d.gen);
  const here = (x) => s.gens[x]?.status === 'active' && s.gens[x].faction === d.by;
  if (close(d.to, d.gen)) add('friend', 0.18, `Close to ${E.name}`);
  else {
    if (tie === 'grudge' || bond(d.gen, d.to) === 'grudge') add('friend', -0.12, `Bad blood with ${E.name}`);
    const f = closeTo(d.to).find((x) => x !== mine && here(x));
    if (f) add('friend', 0.09, `Close to ${GEN[f].name}`);
  }
  if (his && bond(d.to, his) === 'liege') add('lord', -0.2, `Devoted to ${GEN[his].name}`);
  if (his && bond(d.to, his) === 'grudge') add('lord', 0.12, `Holds a grudge against ${GEN[his].name}`);
  if (mine && bond(d.to, mine) === 'grudge') add('lord', -0.25, `Holds a grudge against ${GEN[mine].name}`);
  else if (mine && close(d.to, mine)) add('lord', 0.18, `Close to ${GEN[mine].name}`);
  if (his && mine) add('charisma', clamp((charisma(GEN[mine]) - charisma(GEN[his])) / 350, -0.1, 0.12), charisma(GEN[mine]) >= charisma(GEN[his]) ? `Admires ${GEN[mine].name}` : `Looks up to ${GEN[his].name}`);
  if (st.owes === d.by) add('debt', 0.15, 'Owes you a debt');
  if (o && g.citiesOf(o).length === 1 && g.citiesOf(d.by).length > 1) add('fall', 0.08, 'Their lord has one town left');
  const N = nameParts(g, d.by, n);
  add('virtue', N.virtue, 'Your good name');
  add('dread', N.dread, N.dread < 0 ? 'Your name for cruelty' : 'Is afraid of you');
  let p = clamp(0.05 + sum(why, (x) => x.v), ...JOIN);
  const dead = bloodOf(st, d.by);
  if (dead) { p = 0; why.length = 0; why.push({ key: 'blood', v: -1, text: `The blood of ${GEN[dead]?.name || 'a friend'} is on your hands` }); }
  const guard = watcher(g, d.to);
  const q = clamp(0.5 + ((guard ? GEN[guard].int : 40) - int) / 140 + (n === 'righteous' ? 0.08 : 0), 0.15, 0.8);
  why.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  return { join: p, caught: (1 - p) * q, refuse: (1 - p) * (1 - q), why, guard, slips: !!C.scenario && g.hasPart(d.gen) };
}
/** Who in officer `id`'s town catches spies: the cleverest of the others there, or null. */
export function watcher(g, id) {
  const st = g.s.gens[id];
  return g.gensIn(st.city, st.faction).filter((x) => x !== id).sort((a, b) => GEN[b].int - GEN[a].int)[0] || null;
}

// What a lord's name is worth to somebody of nature `n` (js/repute.js): the upright and the kind come to a good name and
// shrink from a cruel one, and fear moves the faint-hearted and those who follow strength.
function nameParts(g, f, n) {
  const R = g.repute(f), soft = n === 'righteous' || n === 'kind';
  return { virtue: soft ? Math.max(0, R.v - 1) * 0.04 : 0, dread: soft ? -0.05 * R.d : n === 'craven' || n === 'fickle' ? 0.04 * R.d : 0 };
}
const might = (g, f) => sum(g.gensOf(f), (id) => g.power(id));
const share = (g, f) => g.citiesOf(f).length / Math.max(1, Object.keys(g.s.cities).length);
const neighbours = (g, a, b) => g.citiesOf(a).some((c) => ADJ[c].some((n) => g.s.cities[n].owner === b));
/** The lord side `f` has most to fear: the strongest of the others (not `but`), and how it measures up to f's own strength. */
export function threat(g, f, but = null) {
  const own = Math.max(1, might(g, f));
  let best = null;
  for (const x of g.s.lords ? realm(g) : lords(g)) {
    if (x === f || x === but || !g.hostile(f, x)) continue;
    const r = (might(g, x) / own) * (neighbours(g, f, x) ? 1 : 0.7);
    if (!best || r > best.r) best = { f: x, r };
  }
  return best;
}
/**
 * Warlords: what an alliance with side `o` is worth to side `f` as the war stands, [{ key, v, text }] (`text` is said to
 * `o`: "you"). The same view of the realm that sends his armies out (js/warview.js): a lord makes peace where peace helps
 * him, and not with the one he can beat or the one who is beating everybody.
 */
export function gains(g, f, o, W = realmView(g)) {
  const s = g.s, r = [], add = (key, v, text) => { if (Math.abs(v) >= 0.005) r.push({ key, v, text }); };
  const near = beside(g, f), next = near.includes(o), mine = Math.max(1, W.L[f]?.might || 0), his = W.L[o]?.might || 0;
  // (one who has put a messenger to death: who would send him another?)
  const slain = g.ledgerOf(o)?.rep?.slain || 0;
  if (slain) add('slain', -0.25 * Math.min(2, slain), 'You have put a messenger to death');
  const T = threat(g, f, o);
  // who else he has to fear, and whether the other is fighting the same lord
  if (T) add('threat', clamp((T.r - 0.8) * 0.2, 0, 0.2), `Fears ${lordName(T.f)}`); else add('threat', -0.3, 'Has nobody else to fear');
  const both = foesOf(g, f, W, o).find((x) => atWar(g, o, x));
  if (both) add('common', 0.15, `You both fight ${lordName(both)}`);
  else { const at = foesOf(g, f, W, o).sort((a, b) => W.L[b].might - W.L[a].might)[0]; if (at && W.L[at].might > mine * 0.8) add('common', 0.08, `At war with ${lordName(at)}`); }
  // (a lord stands against the world: whoever else is against him is a friend)
  const K = W.kings.find((x) => x !== f && x !== o); if (K) add('king', 0.22, `You both want ${lordName(K)} brought down`);
  // and could he help? A friend who stands at the enemy's back is worth more than one at the far end of the realm
  if (T && !both) { if (beside(g, T.f).includes(o)) { if (T.r > 0.8) add('back', 0.08, `You stand at ${lordName(T.f)}'s back`); } else if (!next) add('far', -0.15, 'You are too far away to help'); }
  // one lord is running away with the realm: with him, or against him?
  const m = W.L[o]?.towns / Math.max(1, Object.keys(s.cities).length);
  if (W.top === o && W.all.length > 2 && m > 0.3) add('lead', -clamp((m - 0.3) * 1.5, 0.03, 0.35), 'You hold the most towns');
  else if (W.lead && W.lead !== f && W.lead !== o) add('lead', 0.15, `Wants ${lordName(W.lead)} stopped`);
  if (next) {
    const hit = since(g, o, f) <= WAR.memory, hits = since(g, f, o) <= WAR.memory;
    if (hits && mine > his * 1.2) add('war', -0.2, 'Is winning the war with you');
    else if ((hit || hits) && his > mine * 1.1) add('war', 0.2, 'Wants an end to the war with you');
    else if (!hit && !hits && his > mine * 0.8) add('border', 0.08, 'Wants a quiet border with you');
    // the other's towns lie open to him: he would sooner have them than a promise
    if (his < mine * 0.6 || preyOf(g, f, o)) add('weak', T && T.r > 1.3 ? -0.08 : -0.18, 'Sees an easy prey in you');
    if (!near.some((x) => x !== o && g.hostile(f, x))) add('only', -0.2, 'Has nowhere else to march');
  }
  return r;
}
/** Does a town of side `o` lie open to side `f`: a neighbouring garrison of his is more than twice what holds it? */
const preyOf = (g, f, o) => g.citiesOf(o).some((t) => { const p = g.cityPower(t) * 2.2; return ADJ[t].some((c) => g.s.cities[c].owner === f && sum(g.gensIn(c, f), (id) => g.power(id)) > p); });
// (what is plainly good for him he takes, and what is plainly bad he does not: near the middle it hangs on the envoy)
const firm = (p) => { const a = Math.max(0.001, p) ** 1.5, b = Math.max(0.001, 1 - p) ** 1.5; return a / (a + b); };
/**
 * The chance that a lord the computer plays says yes to `d` = { by, gen, to, gold, item }: { yes, why }, or null when the
 * other is a player, who answers for themselves.
 */
export function allyOdds(g, d) {
  const s = g.s, why = [], add = (k, v, text) => { if (Math.abs(v) >= 0.005) why.push({ key: k, v, text }); };
  if (g.isHuman(d.to)) return null;
  const E = GEN[d.gen], a = lordOf(d.by), b = lordOf(d.to), S = asked(d.to);
  const dead = !S && b && s.gens[b] && bloodOf(s.gens[b], d.by);
  if (dead) return { yes: 0, why: [{ key: 'blood', v: -1, text: `The blood of ${GEN[dead]?.name || 'a friend'} is on your hands` }] };
  add('int', (E.int - 70) / 250, `${E.name}'s INT ${E.int}`);
  if (d.gold) add('gift', goldPart(d.gold), `${d.gold} gold`);
  if (d.item) add('gift', 0.1 + clamp(ITEM[d.item].stat === 'speed' ? ITEM[d.item].bonus * 40 : ITEM[d.item].bonus, 0, 12) * 0.01, ITEM[d.item].name);
  if (a && b) {
    if (bond(a, b) === 'grudge' || bond(b, a) === 'grudge') add('lord', -0.3, `${lordName(d.to)} and ${lordName(d.by)}: bad blood`);
    else if (close(a, b)) add('lord', 0.18, `${lordName(d.to)} and ${lordName(d.by)}: old ties`);
    if (close(d.gen, b)) add('friend', 0.12, `${E.name} is close to ${lordName(d.to)}`);
    else { const f = closeTo(d.gen).find((x) => s.gens[x]?.status === 'active' && s.gens[x].faction === d.to); if (f) add('friend', 0.08, `${E.name} is close to ${GEN[f].name}`); }
  }
  let base = 0.3;
  if (S) { // (a chapter gives its own reasons: `why` [{ v, text, flag?, notFlag? }], each when its flag allows)
    base = S.base ?? 0.4;
    for (const w of S.why || []) if ((!w.flag || s.flags[w.flag]) && !(w.notFlag && s.flags[w.notFlag])) add('story', w.v, w.text);
  } else {
    // what the war says
    for (const x of gains(g, d.to, d.by)) add(x.key, x.v, x.text);
    // (two at the table: whatever they agree on, one of them has to beat the other)
    if (s.lords && lords(g).length === 2 && seated(g, d.to) && seated(g, d.by)) add('rival', -0.2, 'You are the one to beat');
  }
  // (his word is worth what his name is: js/repute.js)
  if (b) {
    const N = nameParts(g, d.by, nature(GEN[b]));
    add('virtue', g.repute(d.by).ally, 'Trusts your good name');
    add('dread', N.dread, N.dread < 0 ? 'Shrinks from your name' : 'Dares not refuse you');
  }
  const n = s.broke?.[d.by] || 0;
  if (n) add('broke', -0.2 * n, n > 1 ? `You have broken ${n} alliances` : 'You have broken an alliance');
  why.sort((x, y) => Math.abs(y.v) - Math.abs(x.v));
  const p = base + sum(why, (x) => x.v);
  return { yes: S ? clamp(p, ...ALLY) : clamp(firm(clamp(p, 0, 1)), ...PACT), why };
}

// ---------------------------------------------------------------------------------------------------------------
// what lies between the two, for the words of the scene (js/envoytalk.js, docs/VOICES.md)
/** The conditions that are arguments: one of them is given in a scene, the one that weighs. */
export const REASONS = new Set(['gold', 'treasure', 'unhappy', 'friend', 'mate', 'grudge', 'debt', 'fall', 'great', 'virtue', 'foe', 'near', 'old', 'strong', 'plain']);
/** { is: the facts, as words of docs/VOICES.md, why: the argument that weighs most, fr: the friend in the other house, fear: whom both fear }. */
export function between(g, d) {
  const s = g.s, spy = d.k === 'spy', is = new Set(), r = {}, on = (k, x) => { if (x) is.add(k); return !!x; };
  const st = spy ? s.gens[d.to] : null, o = spy ? st.faction : d.to, mine = lordOf(d.by), his = lordOf(o), feud = (a, b) => !!a && !!b && (bond(a, b) === 'grudge' || bond(b, a) === 'grudge');
  on('gold', d.gold); on('treasure', d.item); on('bare', !d.gold && !d.item);
  const v = []; // [reason, weight]
  const at = (x, f) => s.gens[x]?.faction === f && ['active', 'envoy'].includes(s.gens[x].status);
  if (spy) {
    const O = spyOdds(g, d), T = d.to, w = (key) => O.why.find((x) => x.key === key && x.v > 0)?.v || 0, loyal = st.loyalty ?? 70;
    on('again', s.wary?.[`${d.by}|${T}`] !== undefined);
    on('bad', feud(T, d.gen));
    if (on('friend', close(T, d.gen))) v.push(['friend', 0.18]);
    r.fr = closeTo(T).find((x) => x !== d.gen && x !== mine && at(x, d.by)) || (mine && close(T, mine) ? mine : null);
    if (on('mate', r.fr)) v.push(['mate', r.fr === mine ? 0.18 : 0.1]);
    on('devoted', his && bond(T, his) === 'liege');
    if (on('grudge', his && bond(T, his) === 'grudge')) v.push(['grudge', 0.14]);
    on('hates', mine && bond(T, mine) === 'grudge');
    if (on('debt', st.owes === d.by)) v.push(['debt', 0.15]);
    if (on('fall', g.citiesOf(o).length === 1 && g.citiesOf(d.by).length > 1)) v.push(['fall', 0.1]);
    if (on('unhappy', loyal <= 62)) v.push(['unhappy', w('loyalty')]);
    on('loyal', loyal >= 82);
    if (w('gift')) v.push([d.item ? 'treasure' : 'gold', w('gift')]);
    const c = his && mine ? charisma(GEN[mine]) - charisma(GEN[his]) : 0;
    if (on('great', c >= 15)) v.push(['great', w('charisma')]);
    on('small', c <= -15);
  } else {
    on('again', s.cold?.[`${d.by}|${o}`] !== undefined);
    on('bad', feud(mine, his));
    if (on('old', mine && his && close(mine, his))) v.push(['old', 0.18]);
    on('friend', d.gen && his && close(d.gen, his));
    if (d.gold || d.item) v.push([d.item ? 'treasure' : 'gold', d.item ? 0.18 : goldPart(d.gold)]);
    on('broke', s.broke?.[d.by]);
    const S = asked(o);
    if (S) { r.fear = S.fear || null; if (on('foe', r.fear)) v.push(['foe', 0.3]); } else {
      const T = threat(g, o, d.by), a = might(g, d.by), b = Math.max(1, might(g, o)), m = share(g, d.by), all = s.lords ? realm(g) : lords(g);
      if (T && T.r >= 0.8 && lordOf(T.f)) { r.fear = lordOf(T.f); is.add('foe'); v.push(['foe', 0.12 + clamp((T.r - 0.8) * 0.3, 0, 0.3)]); }
      if (on('near', neighbours(g, d.by, o))) v.push(['near', 0.12]);
      if (on('strong', a / b >= 1.6)) v.push(['strong', 0.1]);
      on('weak', a / b <= 0.6);
      on('lead', all.length > 2 && m > 0.3 && all.every((x) => x === d.by || share(g, x) < m));
    }
  }
  const rep = g.ledgerOf(d.by)?.rep;
  on('virtue', rep && rep.virtue >= 40 && rep.virtue > rep.dread + 10); on('dread', rep && rep.dread >= 40 && rep.dread > rep.virtue);
  if (spy && is.has('virtue')) v.push(['virtue', 0.08]);
  // (two that weigh about the same: now the one, now the other)
  const top = Math.max(0, ...v.map((x) => x[1])), near = v.filter((x) => x[1] >= top * 0.6 && x[1] > 0.02);
  return { ...r, is: [...is], why: near.length ? pick(near)[0] : 'plain' };
}

// ---------------------------------------------------------------------------------------------------------------
// sending
/** What side `f` has sent and not yet heard of: [{ k, by, gen, to, gold, item }], `k` 'spy', 'envoy', 'break', or 'answer'. */
export const sent = (g, f, k) => (g.s.deeds || []).filter((d) => d.by === f && (!k || d.k === k));

/** Send the envoy of `d` = { k: 'spy' | 'envoy', gen, to, gold, item } for the lord seated. */
export function send(g, d) {
  const s = g.s, f = s.player, spy = d.k === 'spy', no = (msg) => ({ ok: false, msg });
  if (!g.canAct()) return no('No orders left this week.');
  if (!spy && agreed(g, f)) return no(`You accepted the alliance with ${lordName(agreed(g, f))}. One ally at a time.`);
  if (sent(g, f, d.k).length) return no(spy ? 'One spy a week, and yours is already on the road.' : 'An envoy is already on the road.');
  if (!mayGo(g, d.gen) || s.gens[d.gen].faction !== f) return no('That officer cannot be sent.');
  if (spy ? whyNotSpy(g, f, d.to) : whyNotAlly(g, f, d.to)) return no('There is nobody to send them to.');
  const gold = GIFTS.includes(d.gold) ? d.gold : 0, item = d.item && s.treasury.includes(d.item) ? d.item : null;
  if (!g.pay(gold)) return no(`That takes ${gold} gold.`);
  if (item) s.treasury = s.treasury.filter((x) => x !== item);
  g.spend();
  (s.deeds ||= []).push({ k: d.k, by: f, gen: d.gen, to: d.to, gold, item });
  s.gens[d.gen].status = 'envoy';
  g.emit('roster');
  return { ok: true, msg: spy ? `${GEN[d.gen].name} leaves by night to speak with ${GEN[d.to].name}. The answer comes with the new week.`
    : `${GEN[d.gen].name} sets out for ${lordName(d.to)}. ${g.isHuman(d.to) ? 'The answer comes when that lord has held council.' : 'The answer comes with the new week.'}` };
}
/** Say that the alliance with side `o` ends as the week begins (no order, and it can be taken back). Warlords only: in a chapter the story does it. */
export function breakOff(g, o) {
  const s = g.s, f = s.player;
  if (C.scenario || !s.pacts?.[key(f, o)] || sent(g, f, 'break').length) return { ok: false, msg: 'There is no alliance to break.' };
  (s.deeds ||= []).push({ k: 'break', by: f, to: o });
  return { ok: true, msg: `The alliance with ${C.FACTIONS[o].name} ends as the week begins.` };
}
/** The side whose offer the lord of `f` has said yes to this week, or null: they are allies once the week begins. */
export const agreed = (g, f) => sent(g, f, 'answer').find((d) => d.yes)?.to || null;
/** A player's answer to the offer of side `from`: yes, no, or null for none yet. It can be changed until the week begins. */
export function answer(g, from, yes) {
  const s = g.s, f = s.player, say = (to, y) => {
    const was = sent(g, f, 'answer').find((d) => d.to === to);
    if (was) was.yes = y; else (s.deeds ||= []).push({ k: 'answer', by: f, to, yes: y });
  };
  if (sent(g, f, 'answer').some((d) => d.to === from && d.kill)) return; // (the messenger is dead: there is nothing left to answer)
  if (yes === null) { s.deeds = (s.deeds || []).filter((d) => !(d.k === 'answer' && d.by === f && d.to === from)); return; }
  if (yes && g.repute(f).king) return;
  say(from, yes);
  if (!yes) return;
  // (one ally at a time: saying yes to one is saying no to the rest, and an envoy sent to find one has no more to ask for)
  for (const o of s.offers || []) if (o.to === f && o.by !== from) say(o.by, false);
  for (const d of sent(g, f, 'envoy')) callBack(g, d);
}
/** What it would do to the name of the lord seated to have a messenger put to death: { virtue, dread, king, to }, `to` the scores after it. */
export function slayCost(g) {
  const rep = { ...g.s.rep, slain: (g.s.rep.slain || 0) + 1 }, ch = moved(rep, SLAY), to = { virtue: rep.virtue + ch.virtue, dread: rep.dread + ch.dread };
  return { ...ch, to, king: isKing(to), was: isKing(rep) };
}
/** Those of the lord seated who take it worst. */
export const upsetBy = (g) => g.gensOf(g.s.player).filter((x) => !g.isRuler(x) && ['righteous', 'kind'].includes(nature(GEN[x])));
/**
 * 斬使 The lord seated has the messenger of side `from` put to death, who came to offer an alliance. No custom of war
 * allows it. The name suffers at once, and it cannot be taken back; the rest of the realm hears of it as the week
 * begins (settle), when the officer's own lord learns why nobody came home.
 */
export function slay(g, from) {
  const s = g.s, f = s.player, o = (s.offers || []).find((x) => x.to === f && x.by === from);
  if (!o || sent(g, f, 'answer').some((d) => d.to === from && d.kill)) return { ok: false, msg: 'Nobody is waiting.' };
  answer(g, from, false);
  sent(g, f, 'answer').find((d) => d.to === from).kill = true;
  const was = isKing(s.rep), upset = upsetBy(g);
  s.rep.slain = (s.rep.slain || 0) + 1; s.rep.slew = s.week;
  s.rep.executed = (s.rep.executed || 0) + 1;
  const rep = g.addRep(SLAY), king = !was && isKing(s.rep);
  for (const x of upset) s.gens[x].loyalty = Math.max(0, s.gens[x].loyalty - SLAY.hearts);
  if (king) { // (nobody will have him now: what he said yes to is off, and whoever he sent to ask turns back)
    for (const d of sent(g, f, 'answer')) d.yes = false;
    for (const d of sent(g, f, 'envoy')) callBack(g, d);
  }
  g.emit('roster');
  return { ok: true, gen: o.gen, by: from, gold: o.gold || 0, item: o.item || null, rep, king, upset };
}
/** The story needs officer `id` now (a battle it starts): if he is on an errand he turns back, and what he took comes home. */
export function recallEnvoy(g, id) {
  const st = g.s.gens[id];
  if (st?.status !== 'envoy') return;
  const d = (g.s.deeds || []).find((x) => x.gen === id);
  if (d) callBack(g, d); else st.status = 'active';
}
/** Nothing has happened yet: the envoy turns round at the gate, and what he took comes back. */
export function callBack(g, d) {
  const s = g.s;
  if (!s.deeds?.includes(d)) return false;
  s.deeds = s.deeds.filter((x) => x !== d);
  if (d.gen) {
    if (s.gens[d.gen].status === 'envoy') s.gens[d.gen].status = 'active';
    s.gold += d.gold || 0;
    if (d.item) s.treasury.push(d.item);
    s.orders++;
    g.emit('roster');
  }
  return true;
}
/** Warlords: what the lord seated has sent goes under seal, and the envoys are back in their towns for all the others to see. */
export function sealDeeds(g) {
  const s = g.s, out = s.deeds || [];
  s.deeds = [];
  for (const d of out) if (d.gen && s.gens[d.gen]?.status === 'envoy') s.gens[d.gen].status = 'active';
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// the week begins: everything sent is settled
// (nobody was there to hear the envoy: the gift comes back. The order it took went with its week)
const refund = (g, f, d) => { if (!d.free) give(g, f, d); };
// (a lord who is away still owns what is theirs; the computer keeps no purse, and hands a treasure to an officer)
const give = (g, f, d) => { const L = g.ledgerOf(f); if (L) L.gold += d.gold || 0; if (d.item) hand(g, f, d.item); };

/** Settle everything sent: alliances broken, offers answered, envoys heard, spies at work. Each is told as `envoy`. */
export function settle(g) {
  const s = g.s, tell = (r) => g.emit('envoy', r);
  // an envoy whose oath was a lie has taken the road home, with whatever he was given to carry
  const false_ = (s.deeds || []).filter((d) => d.gen && s.gens[d.gen]?.feign != null && s.gens[d.gen].faction === d.by);
  for (const d of false_) g.eachSeat(() => { if (s.player === d.by) g.betray(d.gen, d); });
  const deeds = (s.deeds || []).filter((d) => !false_.includes(d) && (!d.gen || GEN[d.gen]));
  for (const d of deeds) if (d.item && !ITEM[d.item]) d.item = null;
  s.deeds = [];
  for (const d of deeds) if (d.gen && s.gens[d.gen]?.status === 'active') s.gens[d.gen].status = 'envoy';
  for (const d of deeds) if (d.k === 'envoy' && standing(g, d.to)) d.m = between(g, d); // (what is said depends on how things stood)
  for (const d of deeds) if (d.k === 'break') dissolve(g, d.by, d.to, 7); // (the other hears of it at the next council)
  // last week's offers to players: a yes makes the alliance, anything else sends the gift home
  const old = s.offers || [];
  s.offers = [];
  for (const o of old) {
    // (the player asked has gone since: the computer, which minds that lord, weighs the offer as it would its own)
    const away = !g.isHuman(o.to) && standing(g, o.to) && standing(g, o.by), said = deeds.find((d) => d.k === 'answer' && d.by === o.to && d.to === o.by);
    if (said?.kill && s.gens[o.gen]?.status === 'envoy') { putDown(g, o); continue; }
    const yes = (said?.yes || (away && chance(allyOdds(g, { ...o, k: 'envoy' }).yes))) && !barred(g, o.by, o.to);
    if (yes) { give(g, o.to, o); ally(g, o.by, o.to, o); } else { give(g, o.by, o); chill(g, o.by, o.to); tell({ ...o, k: 'answer', yes: false }); }
  }
  hail(g); league(g);
  const asks = deeds.filter((d) => d.k === 'envoy').sort(() => Math.random() - 0.5);
  for (const d of asks) {
    if (barred(g, d.by, d.to)) { refund(g, d.by, d); if (allyOf(g, d.by) !== d.to) tell({ ...d, k: 'answer', yes: false, late: true, dread: g.repute(d.to).king }); continue; }
    // (two lords who sent to each other in the same week have both said yes)
    const both = asks.some((x) => x.by === d.to && x.to === d.by);
    if (both) { give(g, d.by, d); ally(g, d.by, d.to, d); continue; }
    if (g.isHuman(d.to)) { s.offers.push({ by: d.by, to: d.to, gen: d.gen, gold: d.gold, item: d.item, wk: s.week, m: d.m }); tell({ ...d, k: 'offer' }); continue; }
    if (chance(allyOdds(g, d).yes)) { give(g, d.to, d); ally(g, d.by, d.to, d); }
    else { give(g, d.by, d); chill(g, d.by, d.to); tell({ ...d, k: 'answer', yes: false }); }
  }
  for (const d of deeds.filter((x) => x.k === 'spy').sort(() => Math.random() - 0.5)) tell(spy(g, d));
}
const barred = (g, a, b) => !standing(g, a) || !standing(g, b) || !!allyOf(g, a) || !!allyOf(g, b) || g.repute(a).king || g.repute(b).king;
// The messenger of offer `o` is dead, by order of the lord he was sent to: what he carried and what was his is that lord's,
// and neither his own lord nor anybody close to him will forgive it.
function putDown(g, o) {
  const s = g.s, st = s.gens[o.gen], L = lordOf(o.by), got = estate(g, o.gen, o.to);
  give(g, o.to, o);
  Object.assign(st, { status: 'dead', captor: null, city: null, army: null, troops: 0 });
  delete st.feign; delete st.vouched; delete st.leaving;
  mourn(s.gens, o.gen, o.to);
  if (L && L !== o.gen && s.gens[L]) { (s.gens[L].blood ||= {})[o.to] = o.gen; if (s.gens[L].owes === o.to) delete s.gens[L].owes; }
  chill(g, o.by, o.to); chill(g, o.to, o.by);
  if (s.lords) (s.wars ||= {})[`${o.to}|${o.by}`] = s.week; // (as good as a march on his towns: js/warview.js)
  g.emit('roster');
  g.emit('envoy', { ...o, k: 'slain', got });
}
// 獨夫 A lord has become the Enemy of All since the last week began: everybody hears of it, and his ally is his ally no more.
function hail(g) {
  const s = g.s;
  for (const f of Object.keys(s.facs)) {
    const rep = s.facs[f].alive && g.repute(f).king && g.ledgerOf(f).rep;
    if (!rep) continue;
    const ex = allyOf(g, f);
    if (ex && partWays(g, f, ex)) { g.setRel(f, ex, 'hostile'); g.supply(); }
    // (`fresh`: the messenger died in the week that has just ended. The level can come much later, by some other cruelty)
    if (!rep.hailed) { rep.hailed = s.week; g.emit('envoy', { k: 'king', by: f, to: f, ex: ex || null, fresh: rep.slew >= s.week - 1 }); }
  }
}
/** Is there a lord the computer plays, to join the others against the Enemy of All `f`? (Between players everybody decides for themselves.) */
export const banded = (g, f) => Object.keys(g.s.facs).some((o) => o !== f && g.s.facs[o].alive && !g.isHuman(o));
export const chill = (g, by, to) => { (g.s.cold ||= {})[`${by}|${to}`] = g.s.week + COLD; };

/** One spy's work done, by the chances shown: what came of it, { ...d, k: 'spy', from, city, end: 'join' | 'refuse' | 'caught' | 'gone' }. */
export function spy(g, d) {
  const s = g.s, st = s.gens[d.to], me = s.gens[d.gen], from = st?.faction, r = { ...d, k: 'spy', from, city: st?.city || null };
  // (he has fallen, changed sides, or taken the road since: nobody was there to hear the offer)
  if (!st || st.status !== 'active' || !from || from === d.by || !g.hostile(d.by, from) || g.isRuler(d.to) || me?.status !== 'envoy') { refund(g, d.by, d); return { ...r, end: 'gone' }; }
  const o = spyOdds(g, d), x = Math.random();
  r.m = between(g, d);
  if (x < o.join) {
    const T = GEN[d.to];
    g.removeArmy(d.to);
    st.prevFaction = from;
    st.faction = d.by;
    st.city = s.cities[me.city]?.owner === d.by ? me.city : g.citiesOf(d.by)[0];
    st.loyalty = 62 + (o.why.some((w) => w.key === 'friend' && w.v > 0) ? 8 : 0);
    st.joined = 'spy';
    delete st.owes; delete st.vouched; delete st.feign; delete st.leaving; // (what they swore to the old lord, or held against him, stays with him)
    if (d.item) { st.items = [...(st.items || []), d.item]; st.bonus = gearBonus(st); }
    st.troops = Math.round(Math.min(st.troops, maxTroops(T, st)) * 0.5); // (half his men follow him over the wall)
    g.emit('roster');
    return { ...r, end: 'join', men: st.troops, p: o.join };
  }
  (s.wary ||= {})[`${d.by}|${d.to}`] = s.week + WARY;
  st.loyalty = Math.min(100, st.loyalty + 4); // (his lord has heard how he answered)
  if (x < o.join + o.caught) {
    give(g, from, d); // (what he carried is his captor's)
    if (o.slips) { me.hp = Math.max(1, Math.round(g.stats(d.gen).maxhp * 0.35)); me.troops = Math.round(me.troops * 0.3); } else { g.captureGen(d.gen, from, o.guard || d.to, r.city); me.spy = 1; } // (`spy`: he speaks at court as one, js/court.js)
    g.emit('roster');
    return { ...r, end: 'caught', guard: o.guard, slips: o.slips };
  }
  if (d.item) give(g, d.by, { item: d.item }); // (the gold is spent on the road; a treasure comes home)
  return { ...r, end: 'refuse' };
}

/** The officers of side `a` who sit in the jails of side `b`: an alliance between the two sends them home, and the
 *  offer says beforehand how many there are, on both sides. */
export const jailed = (g, a, b) => (g.citiesOf(a).length ? g.captivesOf(b).filter((id) => g.s.gens[id].faction === a) : []);
/** Sides `a` and `b` are allies from now on. `d`: the envoy's errand that brought it about, for the telling. */
export function ally(g, a, b, d = {}) {
  const s = g.s;
  g.setRel(a, b, 'ally');
  (s.pacts ||= {})[key(a, b)] = { wk: s.week };
  for (const l of [s.hold, s.wars]) if (l) { delete l[`${a}|${b}`]; delete l[`${b}|${a}`]; } // (and the war between them is over)
  // no army of the one goes on against the other's towns
  for (const x of [...s.armies]) {
    const o = s.cities[x.dest]?.owner;
    if ((x.fac === a && o === b) || (x.fac === b && o === a)) g.recall(x.id);
  }
  // and the officers each holds of the other's go home
  const home = [];
  for (const [f, o] of [[a, b], [b, a]]) for (const id of jailed(g, o, f)) {
    const st = s.gens[id], cap = C.FACTIONS[o]?.capital;
    st.status = 'active'; st.captor = null; delete st.vouched;
    st.city = s.cities[cap]?.owner === o ? cap : g.citiesOf(o)[0];
    st.troops = Math.round(maxTroops(GEN[id], st) * 0.3);
    home.push(id);
  }
  g.supply(); // (grain passes through an ally's towns)
  g.emit('roster');
  g.emit('envoy', { ...d, k: 'pact', by: d.by || a, to: d.to || b, yes: true, home });
}
/**
 * 共討 The league against the Enemy of All (js/repute.js): while one stands, the lords the computer plays do not fight each
 * other, and their armies cross each other's land to reach him (`s.league`, which Game.rel reads). It is no alliance by
 * oath: it costs nobody a word, and is over with the week in which the last such lord falls.
 */
export function league(g) {
  const s = g.s; if (!s?.lords || C.scenario) return;
  const up = Object.keys(s.facs).filter((f) => s.facs[f].alive && g.citiesOf(f).length), kings = up.filter((f) => g.repute(f).king), on = up.filter((f) => !g.isHuman(f) && !kings.includes(f));
  const was = s.league || null, now = kings.length && on.length > 1 ? on : null;
  if (now) {
    s.league = now;
    // (an army on its way against another of them goes home, and the war between the two is forgotten)
    for (const a of [...s.armies]) if (now.includes(a.fac) && s.cities[a.dest]?.owner !== a.fac && now.includes(s.cities[a.dest]?.owner)) g.recall(a.id);
    for (const k of Object.keys(s.wars || {})) if (k.split('|').every((f) => now.includes(f))) delete s.wars[k];
  } else if (was) {
    delete s.league;
    for (const a of s.armies) if (was.includes(a.fac) && a.path.slice(a.i).some((c) => s.cities[c]?.owner && s.cities[c].owner !== a.fac && was.includes(s.cities[c].owner))) turnHome(g, a, null);
  }
  if (!!now !== !!was) { g.supply(); if (!now && !kings.length) g.emit('envoy', { k: 'league', by: null, to: null }); }
}
/** Army `a` goes home the way it came, unharmed: through the towns of `through`, or unseen past anybody's. */
function turnHome(g, a, through) {
  const back = g.wayHome(a);
  if (!back) return;
  const from = a.path[a.i], to = a.path[a.i + 1];
  if (back.ahead) a.path = [from, ...back.nodes]; else { a.path = [to, ...back.nodes]; a.t = Math.max(0.05, 1 - a.t); }
  a.i = 0; a.dest = back.nodes[back.nodes.length - 1]; a.away = true; if (through) a.pass = through; if (back.cut || !through) a.slip = true;
  g.emit('army', a, 'recall');
}
/** The story ends the alliance of sides `f` and `o` (event action `relation`): nobody has broken a word, so nobody waits and nobody is blamed. */
export const partWays = (g, f, o) => dissolve(g, f, o, 0, true);
/** Side `f` breaks its alliance with side `o`. `lag`: the days before the other can answer (a player gives no orders until the next council). */
export function dissolve(g, f, o, lag = 0, story = false) {
  const s = g.s, k = key(f, o);
  if (!s.pacts?.[k]) return false;
  // armies of either on the other's ground go home first, unharmed
  for (const a of s.armies) {
    const x = a.fac === f ? o : a.fac === o ? f : null;
    if (!x || !a.path.slice(a.i).some((c) => s.cities[c]?.owner === x)) continue;
    turnHome(g, a, x);
  }
  delete s.pacts[k];
  if (story) return true;
  g.setRel(f, o, 'hostile');
  g.supply();
  // the one who broke it waits: from the moment the other can answer, a full week is the other's
  const until = Math.floor(s.day / 7 + 1e-6) * 7 + lag + HOLD;
  (s.hold ||= {})[`${f}|${o}`] = until;
  (s.broke ||= {})[f] = (s.broke[f] || 0) + 1;
  chill(g, f, o); chill(g, o, f);
  const L = g.isHuman(f) ? g.ledgerOf(f) : null;
  if (L) {
    g.eachSeat(() => { if (s.player === f) g.addRep({ virtue: -10 }); }); // (through addRep, so that the lord hears of a rank lost)
    for (const id of g.gensOf(f)) if (!g.isRuler(id) && ['righteous', 'kind'].includes(nature(GEN[id]))) s.gens[id].loyalty = Math.max(0, s.gens[id].loyalty - 5);
  }
  g.emit('envoy', { k: 'broken', by: f, to: o, week: Math.round(until / 7) + 1 });
  return true;
}

/** The new week: envoys not in a prison are home again (a town of theirs that has fallen meanwhile: the nearest other). */
export function comeHome(g) {
  const s = g.s;
  league(g);
  for (const k of Object.keys(s.pacts || {})) if (!k.split('|').every((f) => standing(g, f))) delete s.pacts[k]; // (a house that has fallen)
  for (const id of Object.keys(s.gens)) {
    const st = s.gens[id];
    if (st.status !== 'envoy') continue;
    const own = g.citiesOf(st.faction);
    if (own.length && s.facs[st.faction]?.alive && (s.offers || []).some((o) => o.gen === id && o.by === st.faction)) continue; // (he waits at the other court for the answer)
    if (!own.length || !s.facs[st.faction]?.alive) { st.status = 'hidden'; st.faction = null; st.city = pick(C.CITIES).id; st.troops = 10; continue; }
    st.status = 'active'; st.army = null;
    if (!own.includes(st.city)) st.city = g.nearestOwnCity(id, st.city) || own[0];
  }
}

// ---------------------------------------------------------------------------------------------------------------
// the computer's lords at the table (Warlords), once a week before their armies move
/** How the computer's lords use all this, fitted with tools/ai-arena.mjs. */
export const TEMPER = {
  from: 3,        // the first week in which they send anyone
  spy: 0.3,       // a week's chance that a lord looks for somebody to win over
  least: 0.2,     // and the least chance of a yes he sends for
  gold: 60,       // what his envoys carry (his purse is not kept: it is counted as this much)
  offer: 0.5,     // a week's chance that a lord whom an ally would help looks for one
  want: 0.48,     // how much it must be worth to him (0.3 and what gains() adds up to)
  age: 4,         // the least weeks he keeps an alliance
  sour: 0.12,     // and what it must have sunk to before he ends it
  plea: 0.3,      // `offer` for a ruler without a place at the table
};
export function lordsCourt(g, f) {
  const s = g.s;
  if (!s.lords || C.scenario || !s.rivals || s.week < TEMPER.from) return;
  const aggr = clamp((C.FACTIONS[f]?.aggression ?? 0.4) * (g.difficulty?.ai ?? 1), 0, 0.95);
  const mate = allyOf(g, f);
  // the other rulers on the map send no spies, and fewer envoys
  if (!s.rivals.some((R) => R.fac === f && !R.fell)) {
    if (seated(g, f)) return; // (a player's house whose player has fallen)
    if (mate) { if (tires(g, f, mate, aggr)) dissolve(g, f, mate); } else if (chance(TEMPER.plea)) seek(g, f);
    return;
  }
  if (mate) { if (tires(g, f, mate, aggr)) dissolve(g, f, mate); } else if (chance(TEMPER.offer)) seek(g, f);
  if (chance(TEMPER.spy + aggr * 0.2)) lure(g, f);
}
// Has lord `f` had enough of his ally? When nobody else is left to fight, when the ally is about to win the game, when a
// bold lord finds the ally weak beside him, or when the alliance has stopped being good for anything.
function tires(g, f, o, aggr) {
  const s = g.s;
  if (s.week - (s.pacts[key(f, o)]?.wk ?? s.week) < TEMPER.age) return false;
  if (realm(g).length < 3) return chance(0.5);
  if (!beside(g, f).some((x) => x !== o)) return chance(0.5);
  if (seated(g, o) && seated(g, f) && !lords(g).some((x) => x !== f && x !== o)) return chance(0.5);
  if (share(g, o) > 0.45 && share(g, o) > share(g, f)) return chance(0.35);
  const W = realmView(g);
  if (0.3 + sum(gains(g, f, o, W), (x) => x.v) < TEMPER.sour) return chance(0.25);
  return beside(g, f).includes(o) && W.L[f].might > W.L[o].might * 2.2 && chance(aggr * 0.2);
}
// Two of the computer's lords do not join hands when that would leave a player with nobody to ask. Against the strongest
// lord on the map they do: he has no need of an ally, and everybody else has need of one.
function strands(g, f, o) {
  if (g.isHuman(f) || g.isHuman(o)) return false;
  const R = realm(g);
  return R.some((h) => g.isHuman(h) && !allyOf(g, h) && R.some((x) => share(g, x) > share(g, h)) && !R.some((x) => x !== f && x !== o && !g.isHuman(x) && !whyNotAlly(g, h, x)));
}
// He looks for the ally who would help him most: worth something to him, and likely to say yes.
function seek(g, f) {
  const s = g.s, W = realmView(g);
  const gen = envoysOf(g, f).sort((a, b) => GEN[b].int - GEN[a].int)[0];
  if (!gen) return;
  let best = null;
  for (const o of realm(g)) {
    if (o === f || whyNotAlly(g, f, o) || bloodOf(s.gens[lordOf(f)], o) || (s.offers || []).some((x) => x.to === o || x.by === f) || strands(g, f, o)) continue;
    // (what it is worth to him, and whether the other would say yes)
    const own = 0.3 + sum(gains(g, f, o, W), (x) => x.v);
    if (own < TEMPER.want) continue;
    const d = { by: f, gen, to: o, gold: TEMPER.gold, item: null }, O = allyOdds(g, d), v = own * (O ? O.yes : 0.6);
    if ((!O || O.yes > 0.3) && (!best || v > best.v)) best = { d, v, O };
  }
  if (!best) return;
  const d = best.d, T = threat(g, f, d.to);
  s.gens[gen].status = 'envoy';
  d.m = between(g, d);
  if (!best.O) { (s.offers ||= []).push({ ...d, wk: s.week, foe: T?.f }); g.emit('envoy', { ...d, k: 'offer', foe: T?.f }); return; }
  if (chance(best.O.yes)) ally(g, f, d.to, d); else chill(g, f, d.to);
}
// He looks for an officer worth the risk: what he would bring against what the envoy is worth.
function lure(g, f) {
  const s = g.s, go = envoysOf(g, f).sort((a, b) => GEN[b].int - GEN[a].int).slice(0, 4);
  let best = null;
  for (const to of spyTargets(g, f)) for (const gen of go) {
    const d = { k: 'spy', by: f, gen, to, gold: TEMPER.gold, item: null, free: true /* (the computer pays nothing for him) */ }, o = spyOdds(g, d);
    if (o.join < TEMPER.least) continue;
    const v = o.join * g.power(to) - o.caught * g.power(gen) * 0.6;
    if (v > 0 && (!best || v > best.v)) best = { d, v };
  }
  if (!best) return;
  s.gens[best.d.gen].status = 'envoy';
  g.emit('envoy', spy(g, best.d));
}
/** Where an officer stands, in words, when he is away: used by his card. */
export const awayNote = (g, id) => ((g.s.offers || []).some((o) => o.gen === id) ? 'Waiting at the court of another lord for an answer.' : g.s.gens[id]?.status === 'envoy' ? `On an errand. Back in ${CITY[g.s.gens[id].city]?.name || 'town'} with the new week.` : '');
