// The war as a whole 天下大勢, as any lord on the Warlords map can see it: who is strong, who is running away with the
// realm, who is fighting whom. Rules only, no screen, and nothing a person at the table could not see as well (no orders
// under seal, no plans of another lord).
//
// The council of war (js/strategy.js) looks at one border town at a time: the men, the walls, the chance. That is the
// local view. This is the other half, and the envoys (js/envoys.js) read it too, so that what a lord does with his army
// and what he does with his envoys come from one judgment. The rules, each a number below:
//
//   one war at a time     he finishes the war he is in before he begins another (WAR.second, WAR.third)
//   strike the busy       a lord who is fighting somebody else is weak at his back (WAR.busy)
//   stop the leader       when one lord runs away with the realm, the others turn on him, and not on each other (WAR.lead)
//   pay back              who marched on him lately is the first he marches on (WAR.payback)
//   with an ally          he goes for the lord his ally is fighting (WAR.together)
//   no crowding           a lord set upon by two others already is left to them (WAR.crowd): the spoils are gone
//   guard what matters    a neighbour who has marched on him counts in full; one who is busy elsewhere for less (fear)
//   the strong may dare   a lord with nobody near his size asks for a smaller chance before he marches; one who already
//                         has a war on his hands asks for a better one (nerve)
//   whole armies are for  a lord who has marched on nobody for weeks, with his armies whole, asks for a little less each
//   using                 week: they only cost him food where they stand (WAR.rest, nerve)
import { ADJ } from './game.js';
import { clamp } from './util.js';

export const WAR = {
  fresh: 2,        // weeks a march on a lord counts as a war with him
  memory: 3,       // weeks it is remembered as a wrong
  same: 1.25, second: 0.7, third: 0.45,
  busy: 1.25, crowd: 0.75, lead: 1.35, payback: 1.15, together: 1.2,
  runaway: 1.7, clear: 1.25, holds: 0.3, // the leader: this many times the average lord, this much more than the second, and more than this share of the towns
  fearBusy: 0.4, fearCalm: 0.6,
  rest: 0.04, full: 0.85, // for each week beyond the first with his armies whole and idle, he asks for this much less
};
const sum = (l, fn) => l.reduce((n, x) => n + fn(x), 0);

/** A march of side `f` on a town of side `o` (Game.march says it): remembered by the week, for everybody to see. (An
 *  order given in council is under seal, and is no war until the week plays out: js/lords.js.) */
export function noteMarch(g, f, o) {
  if (!f || !o || f === o || !g.s.lords || g.s.lt?.phase === 'plan') return;
  (g.s.wars ||= {})[`${f}|${o}`] = g.s.week;
}
/** Weeks since side `a` last marched on side `b` (Infinity: never). */
export const since = (g, a, b) => { const w = g.s.wars?.[`${a}|${b}`]; return w === undefined ? Infinity : g.s.week - w; };
/** Are the two at war now: has either marched on the other in these weeks, with no alliance made since? */
export const atWar = (g, a, b, weeks = WAR.fresh) => g.hostile(a, b) && Math.min(since(g, a, b), since(g, b, a)) <= weeks;

/**
 * The realm at a glance: { all, L: { side: { towns, might, w } }, top, second, lead }. `w`: a lord's weight, half his men
 * and half his towns, 1 for the average lord. `lead`: the one who is running away with the realm, or null.
 */
export function realmView(g) {
  const s = g.s, all = Object.keys(s.facs).filter((f) => s.facs[f].alive), L = {};
  for (const f of all) L[f] = { towns: g.citiesOf(f).length, might: sum(g.gensOf(f), (id) => g.power(id)) };
  const on = all.filter((f) => L[f].towns), n = Math.max(1, on.length);
  const T = Math.max(1, sum(on, (f) => L[f].towns) / n), M = Math.max(1, sum(on, (f) => L[f].might) / n);
  for (const f of on) L[f].w = 0.5 * (L[f].towns / T) + 0.5 * (L[f].might / M);
  const rank = on.sort((a, b) => L[b].w - L[a].w), [top, second] = rank;
  const lead = rank.length > 2 && L[top].w >= WAR.runaway && L[top].w >= L[second].w * WAR.clear && L[top].towns > Object.keys(s.cities).length * WAR.holds ? top : null;
  return { all: rank, L, top, second, lead };
}
/** The lords with a town beside a town of side `f`. */
export const beside = (g, f) => [...new Set(g.citiesOf(f).flatMap((c) => ADJ[c].map((n) => g.s.cities[n].owner)))].filter((o) => o && o !== f);
/** The lords side `f` is at war with now (not `but`). */
export const foesOf = (g, f, W, but = null) => W.all.filter((o) => o !== f && o !== but && atWar(g, f, o));

/** How far side `f` must fear side `o` as a neighbour, 0 to 1: how bold he is, whether he comes for f, whether he is busy. */
export function fear(g, f, o, W, bold) {
  const base = g.isHuman(o) ? 1 : clamp(0.45 + bold * 0.6, 0.45, 1);
  if (since(g, o, f) <= WAR.memory) return Math.max(base, 0.9);
  return base * (foesOf(g, o, W, f).length ? WAR.fearBusy : WAR.fearCalm);
}

/** What the state of the realm makes of a march of side `f` on side `o`: { k, why }, k the factor on its worth, why the weightiest reason. */
export function appetite(g, f, o, W, ally = null) {
  if (!o) return { k: 1, why: null };
  const r = [], add = (k, v) => r.push([k, v]);
  const others = foesOf(g, f, W, o), at = atWar(g, f, o);
  if (at) add('same', WAR.same); else if (others.length) add('many', others.length > 1 ? WAR.third : WAR.second);
  if (since(g, o, f) <= WAR.memory) add('payback', WAR.payback);
  const on = W.all.filter((x) => x !== f && x !== o && since(g, x, o) <= WAR.fresh && g.hostile(x, o)).length;
  const busy = on || W.all.some((x) => x !== f && x !== o && since(g, o, x) <= WAR.fresh && g.hostile(x, o));
  if (o === W.lead) add('lead', WAR.lead); else if (on >= 2) add('crowd', WAR.crowd); else if (busy) add('busy', WAR.busy);
  if (ally && ally !== o && atWar(g, ally, o)) add('together', WAR.together);
  const best = r.filter((x) => x[1] > 1 && x[0] !== 'same').sort((a, b) => b[1] - a[1])[0];
  return { k: r.reduce((n, x) => n * x[1], 1), why: best?.[0] || null };
}
/** The weeks, up to four, that side `f` has stood idle with its armies whole. */
export function idleWeeks(g, f) {
  const last = Math.max(1, ...Object.keys(g.s.wars || {}).filter((k) => k.startsWith(`${f}|`)).map((k) => g.s.wars[k])), n = clamp(g.s.week - last - 1, 0, 4);
  if (!n) return 0;
  const l = g.gensOf(f), have = sum(l, (id) => g.s.gens[id].troops), may = sum(l, (id) => g.maxTroops(id));
  return have >= may * WAR.full ? n : 0;
}
/** How much more (or less) than usual side `f` asks of its chances before it marches on side `o`. */
export function nerve(g, f, o, W) {
  if (!o || !W.L[f]?.w) return 0;
  const near = beside(g, f).filter((x) => g.hostile(f, x) && x !== o), big = Math.max(0, ...near.map((x) => W.L[x]?.w || 0));
  let d = 0;
  if (o === W.lead) d -= 0.06;                                                  // he will only get stronger
  if (big < W.L[f].w * 0.8) d -= 0.05;                                          // nobody near could make him pay for a defeat
  else if (big > W.L[f].w * 1.3) d += 0.04;
  if (!atWar(g, f, o) && foesOf(g, f, W, o).length) d += 0.06;                  // a second war
  d -= WAR.rest * idleWeeks(g, f);
  return d;
}
