// The computer side's council of war 軍議 (Game.aiMilitary calls it, twice a week, for every side nobody plays).
//
// A side used to look at one border town at a time: the strongest neighbour, a guess at the odds, and a throw of
// the dice between the plans. In Warlords a computer lord took two towns in twelve weeks and left three in four of
// its weak neighbours standing. Now it draws up the whole map first, and every order comes from that one view:
//
//   danger    what each neighbour could send against each of its towns, and who is already on the road there
//             (a lord who only ever defends is no danger, however strong)
//   weakness  for every town it could march on: its chance to take the whole garrison, one defender after another
//             (siegeChance plays the siege out), with the men it can spare from the danger above
//   worth     what the town is good for: its size and trade, a capital, the last town of a lord, a road that cuts
//             the enemy's towns off or joins its own, a border made shorter, and whether it could be held after
//
// Then, in this order: men to a town about to be attacked; the best attacks, most worth first; and whoever is
// left over goes where the next attack is being gathered (`s.aiAim`), or to the border that needs him most.
//
// In Warlords it plays to win. In a campaign the story comes first: `bounds` keeps a side to its chapter. A side the
// story holds still stays still, the officers it names stay home, its boldness, its grace weeks and the number of its
// attacks are the chapter's own, and a war between two sides neither of which is the player goes as slowly as before.
import { C } from './content.js';
import { ADJ, CITY, GEN } from './game.js';
import { mult } from './troops.js';
import { clamp, rand, chance } from './util.js';
import { allyOf, boldness } from './envoys.js';
import { realmView, fear, appetite, nerve, atWar } from './warview.js';

const WEAK = 2;  // a chapter's side calls a town weak when one column outweighs all that holds it by this much
const ROLLS = 8; // how many times siegeChance plays a siege out
/**
 * The council's judgment, fitted by playing it against itself (tools/ai-arena.mjs --a key=value). For a lord with
 * boldness `a` (0 to 0.95) and no story to keep to:
 */
export const MIND = {
  men: 0.45, hp: 0.5,        // an officer under these shares of his men and health stays home to mend
  sure: 0.9,                 // the chance at which a column is big enough: nobody more is sent
  ask: 0.74, askBold: 0.32,  // the chance it wants before it marches on a held town: ask - askBold * a
  guard: 0.72, guardBold: 0.4, // the share of a neighbour's strength it keeps at home against him
  plans: 2, plansBold: 3,    // attacks in one council
  send: 6,                   // officers in one attack
  weigh: 1.5,                // how much the chance counts against the worth of a town
  hold: 0.55,                // the worth left in a town it could not hold
  minor: 0.25,               // how far a lord who mostly defends is feared, before his boldness is added
  far: 6,                    // the towns on a march against the Enemy of All through the land of friends, both ends counted
  aimWeeks: 3,               // how long it keeps gathering for one town before it thinks again
};
/** For the tools: `watch.why(f, town, reason, chance)` hears why a town was left alone. */
export const watch = { why: null };

const sum = (l, fn) => l.reduce((n, x) => n + fn(x), 0);

/** What a side may do. `free`: no story to keep to (Warlords, or the whole map without a chapter). */
function bounds(g, f, F, aggr) {
  const free = !C.scenario;
  return {
    free,
    ask: free ? clamp(MIND.ask - aggr * MIND.askBold, 0.25, 0.9) : F.major ? clamp(0.5 - aggr * 0.3, 0.25, 0.9) : clamp(0.78 - aggr * 0.3, 0.45, 0.78),
    guard: free ? clamp(MIND.guard - aggr * MIND.guardBold, 0.1, 1.5) : F.major ? 0.4 : 0.7,
    plans: F.maxPlans ?? (free ? MIND.plans + Math.round(aggr * MIND.plansBold) : 1 + Math.round(aggr * 2)),
    send: F.maxAttackers ?? (free ? MIND.send : 3),
    // (the story's pace: one officer a town at a time moves up behind the border; without a story, everyone who is idle)
    moves: free ? 9 : 1,
    // may this side gather its men for an attack it cannot make yet?
    gather: free,
  };
}

const fit = (g, id) => { const st = g.s.gens[id]; return st.troops > g.maxTroops(id) * MIND.men && st.hp > g.stats(id).maxhp * MIND.hp; };

/** How far side `f` must fear side `o` as a neighbour. In a chapter: a lord bent on conquest all of it, one who only
 *  defends a third. In Warlords (`W`, the realm at a glance) it turns on whom he is fighting: js/warview.js. */
function menace(g, f, o, W) {
  if (W) return fear(g, f, o, W, boldness(g, o));
  if (g.isHuman(o)) return 1;
  const F = { ...C.FACTIONS[o], ...g.s.aiMods?.[o] };
  if (F.ai === 'passive' || F.ai === 'scripted') return 0.15;
  return F.major ? 1 : clamp(MIND.minor + (F.aggression ?? 0.4), 0.1, 0.8);
}

/**
 * The chance that these officers take town `t`, and what is left of them when they do. The siege is played out ROLLS
 * times as the engine would settle it: the leader of the column and two in support against the best defender and two
 * in support, the winner fighting on with what he has, until one side has nobody left.
 */
export function siegeChance(g, send, t, rolls = ROLLS) {
  const s = g.s, inside = g.gensIn(t);
  if (!inside.length) return { take: 1, left: sum(send, (id) => g.power(id)) };
  const kept = [...send, ...inside].map((id) => { const st = s.gens[id]; return [st, st.troops, st.hp, st.drilled]; });
  const second = (l, lead) => l.filter((x) => x !== lead && s.gens[x].troops >= 5).sort((a, b) => s.gens[b].troops - s.gens[a].troops).slice(0, 2);
  let won = 0, left = 0;
  for (let k = 0; k < rolls; k++) {
    let A = [...send], D = [...inside];
    while (A.length && D.length) {
      const att = A[0], at = s.gens[att].type;
      const worth = (id) => g.power(id) * Math.pow(mult(s.gens[id].type, at) / mult(at, s.gens[id].type), 0.6);
      const def = D.reduce((b, id) => (worth(id) > worth(b) ? id : b), D[0]);
      const r = g.autoResolve({ kind: 'siege', att, def, city: t, sup: { [att]: second(A, att), [def]: second(D, def) } });
      [att, def].forEach((id, i) => {
        s.gens[id].troops = r.sides[i].troops; s.gens[id].hp = Math.max(1, r.sides[i].hp);
        for (const c of r.sides[i].corps) s.gens[c.gen].troops = c.troops;
      });
      if (r.winner === 0) D = D.filter((id) => id !== def); else A = A.filter((id) => id !== att);
    }
    if (A.length) { won++; left += sum(A, (id) => g.power(id)); }
    for (const [st, men, hp, dr] of kept) { st.troops = men; st.hp = hp; if (dr !== undefined) st.drilled = dr; }
  }
  return { take: won / rolls, left: won ? left / won : 0 };
}

/** The whole map as side `f` sees it: its towns, the danger to each, and what it could march on. */
function survey(g, f, B, W) {
  const s = g.s, own = g.citiesOf(f);
  const open = (a, b, who) => g.roadOpen(a, b, who);
  const reach = {}; // town of an enemy -> what could leave it in one column
  const strikes = (n) => (reach[n] ??= sum(g.gensIn(n).filter((id) => s.gens[id].troops > g.maxTroops(id) * 0.25).map((id) => g.power(id)).sort((a, b) => b - a).slice(0, 4), (x) => x));
  const danger = {}, coming = {}, near = {}, m = {}, scare = (o) => (m[o] ??= menace(g, f, o, W));
  for (const c of own) {
    near[c] = ADJ[c].filter((n) => s.cities[n].owner && g.hostile(s.cities[n].owner, f) && open(n, c, s.cities[n].owner));
    coming[c] = sum(s.armies.filter((a) => a.dest === c && !a.away && g.hostile(a.fac, f)), (a) => g.power(a.gen));
  }
  // (each enemy lord by himself: two of them do not march together. `not`: a town being attacked this week sends nobody)
  danger.of = (c, not = null) => {
    const by = {};
    for (const n of near[c]) if (n !== not) { const o = s.cities[n].owner; by[o] = (by[o] || 0) + strikes(n) * scare(o); }
    return Math.max(0, ...Object.values(by));
  };
  const need = (c, not) => {
    const d = danger.of(c, not) * B.guard * (g.isCapital(c) ? 1.2 : 1);
    return Math.max(d, coming[c] * 1.1);
  };
  return { own, near, coming, danger, need, strikes, scare };
}

/**
 * Who can leave town `c`, and still leave it guarded? (`not`: as in danger.of.) `best`: the best of them stay, and the
 * others go (the caution of a side in a chapter); otherwise the least who can hold the town stay, and its best march.
 */
function spare(g, f, F, V, c, not = null, best = false) {
  const s = g.s, here = V.garrison[c];
  const walls = 1 + s.cities[c].fort * 0.08;
  let need = best ? Math.max(0, ...V.near[c].filter((n) => n !== not).map((n) => g.cityPower(n))) * 0.4 + V.coming[c] * 0.4 : V.need(c, not) / walls;
  const at = (id) => GEN[id].hold || F.holds?.includes(id) || V.home === id || !fit(g, id);
  // those who stay anyway stand guard first; then the least of the rest, until the town is safe
  const stay = here.filter(at), can = here.filter((id) => !at(id)).sort((a, b) => (best ? g.power(b) - g.power(a) : g.power(a) - g.power(b)));
  if (!best) need -= sum(stay, (id) => g.power(id));
  let guards = best ? 0 : stay.length;
  const face = V.near[c].some((n) => n !== not) || V.coming[c] > 0;
  while (can.length && face && (guards === 0 || need > 0)) {
    // (one man strong enough by himself rather than three who are not)
    const i = best ? 0 : can.findIndex((id) => g.power(id) >= need), id = can.splice(i < 0 ? can.length - 1 : i, 1)[0];
    need -= g.power(id); guards++;
  }
  // (his only enemy is the one he is marching on: still one man at the gate, if there is another to send)
  if (!face && V.near[c].length && !guards && can.length > 1) can.shift();
  return can;
}

/** What is town `t` worth to side `f`? About 1 for a small town with nothing to say for itself. */
function worth(g, f, V, t) {
  const s = g.s, cs = s.cities[t], o = cs.owner;
  let v = 1 + 0.3 * ((CITY[t].size || 1) - 1) + 0.05 * ((cs.farm || 0) + (cs.market || 0));
  if (o) {
    const theirs = g.citiesOf(o);
    if (theirs.length === 1) v += 1;          // and that lord is gone
    else if (theirs.length === 2) v += 0.35;
    if (g.isCapital(t)) v += 0.5;
    // the enemy's towns that lose their road home when this one falls
    if (theirs.length > 2) v += 0.3 * Math.min(3, severed(g, o, t));
  }
  // its own towns cut off now that it would join again
  if (Object.keys(s.cut || {}).some((c) => s.cities[c].owner === f && ADJ[t].includes(c))) v += 0.6;
  // the border: a town of its own that would have no enemy left beside it, against the new neighbours it would get
  const shut = V.own.filter((c) => V.near[c].length && V.near[c].every((n) => n === t)).length;
  const fresh = ADJ[t].filter((n) => s.cities[n].owner && s.cities[n].owner !== o && g.hostile(s.cities[n].owner, f) && !V.own.some((c) => ADJ[c].includes(n)));
  v += 0.25 * shut - 0.12 * sum(fresh, (n) => V.scare(s.cities[n].owner));
  return Math.max(0.4, v);
}

/** How many towns of `o` would be cut off from its capital without town `t`? */
function severed(g, o, t) {
  const own = g.citiesOf(o), cap = own.includes(C.FACTIONS[o]?.capital) ? C.FACTIONS[o].capital : null;
  if (!cap || cap === t) return 0;
  const seen = new Set([cap]), go = [cap];
  while (go.length) for (const n of ADJ[go.shift()]) if (n !== t && !seen.has(n) && g.friendly(g.s.cities[n].owner, o)) { seen.add(n); go.push(n); }
  return own.filter((c) => c !== t && !seen.has(c) && !g.s.cut?.[c]).length;
}

/** The column to send from `ids` (one town's officers) against `t`: the best leader, then no more men than it takes. */
function column(g, ids, t, max, ask) {
  const s = g.s, inside = g.gensIn(t);
  if (!ids.length) return null;
  if (!inside.length) { const id = ids.reduce((a, b) => (g.power(b) < g.power(a) ? b : a)); return { send: [id], take: 1, left: g.power(id) }; }
  const strong = [...ids].sort((a, b) => g.power(b) - g.power(a));
  const dt = s.gens[g.bestDefender(t, strong[0])].type;
  const lead = strong.slice(0, 3).sort((a, b) => g.power(b) * mult(s.gens[b].type, dt) - g.power(a) * mult(s.gens[a].type, dt))[0];
  const order = [lead, ...strong.filter((x) => x !== lead)].slice(0, max);
  let best = null;
  for (let n = Math.min(order.length, inside.length > 1 ? 2 : 1); n <= order.length; n++) {
    const send = order.slice(0, n), r = siegeChance(g, send, t);
    if (!best || r.take > best.take + 0.01) best = { send, ...r };
    if (r.take >= MIND.sure) break;
  }
  void ask;
  return best;
}

/** One side's orders for this half of the week. */
export function councilOfWar(g, f, F, aggr) {
  const s = g.s, B = bounds(g, f, F, aggr), used = new Set();
  const W = B.free && s.lords ? realmView(g) : null, mate = W ? allyOf(g, f) : null;
  const V = survey(g, f, B, W);
  V.garrison = Object.fromEntries(V.own.map((c) => [c, g.gensIn(c, f)]));
  // the ruler prefers to stay home unless he is a man for the field or the side is small
  V.home = !F.rulerRides && V.own.length > 2 && chance(0.6) ? F.ruler : null;
  const go = (ids, to, why) => {
    const out = g.marchTogether(ids.filter((id) => !used.has(id)), to);
    for (const a of out) { a.plan = why; used.add(a.gen); for (const c of V.own) V.garrison[c] = V.garrison[c].filter((id) => id !== a.gen); }
    return out;
  };
  const free = (c, not) => spare(g, f, F, V, c, not);
  // In a chapter a side is careful of a town that is held in strength, or that the story hangs on (its fall ends the
  // chapter): its best officers stay at home, and all it has in reach must outweigh all that holds the town. A town
  // that has been left weak is another matter: for that one it comes with its best.
  const bold = !B.free && s.week >= 4 && chance(0.15 + aggr * 0.35);
  const vital = B.free ? [] : [...g.fatalTowns(), ...(C.scenario.objectives?.lose || []).map((o) => o.city)];
  // a march that stays on its own side's ground the whole way (a man sent to guard a town does not fight his way there)
  const road = (a, b) => { const p = g.path(a, b, f); return p && p.every((n) => g.friendly(s.cities[n].owner, f)) ? p : null; };
  const onWay = {}; // power already marching to each town of its own
  for (const a of s.armies) if (a.fac === f) onWay[a.dest] = (onWay[a.dest] || 0) + g.power(a.gen);
  const lacks = (c) => V.need(c) - (sum(V.garrison[c], (id) => g.power(id)) + (onWay[c] || 0)) * (1 + s.cities[c].fort * 0.08);

  // 1. a town with the enemy already on the road to it calls for help from the towns beside it
  const help = (c, hops) => {
    let short = lacks(c);
    const from = V.own.filter((x) => x !== c).map((x) => [x, road(x, c)]).filter(([, p]) => p && p.length - 1 <= hops).sort((a, b) => a[1].length - b[1].length);
    for (const [x] of from) {
      if (short <= 0) break;
      for (const id of free(x).filter((i) => i !== F.ruler).sort((a, b) => g.power(b) - g.power(a)).slice(0, B.moves)) {
        if (short <= 0) break;
        if (go([id], c, 'help').length) short -= g.power(id);
      }
    }
  };
  if (aggr > 0) for (const c of V.own.filter((x) => V.coming[x] > 0).sort((a, b) => lacks(b) - lacks(a))) if (lacks(c) > 0) help(c, 2);

  // 2. every town it could march on, with the men it can spare
  const mine = sum(g.gensOf(f), (id) => g.power(id));
  const aim = s.aiAim?.[f];
  const plans = [];
  // (with such a lord about, his towns too that lie beyond the land of friends: js/envoys.js `league`)
  const far = {};
  if (W?.kings.length) for (const t of W.kings.filter((o) => g.mayStrike(f, o)).flatMap((o) => g.citiesOf(o))) for (const c of V.own) {
    if (ADJ[t].includes(c)) continue;
    const p = g.path(c, t, f); if (p && p.length <= MIND.far && p.slice(0, -1).every((n) => g.friendly(s.cities[n].owner, f))) (far[t] ||= []).push(c);
  }
  const targets = [...new Set(Object.keys(far).concat(V.own.flatMap((c) => ADJ[c].filter((n) => g.mayStrike(f, s.cities[n].owner) && g.roadOpen(c, n, f)))))];
  const might = {}; // the whole strength of a lord, for how the war with him would go
  for (const t of targets) {
    if (s.armies.some((a) => a.fac === f && a.dest === t)) continue;
    const wary = (s.aiWary?.[`${f}|${t}`] ?? 0) > s.week; // it turned back from that gate a week ago: only if the town is weak now
    if (wary && !B.free) continue;
    const o = s.cities[t].owner, human = g.isHuman(o);
    // (Warlords: the players have two weeks to look about them before a computer lord comes)
    if (B.free && human && s.week < 3) continue;
    const from = ADJ[t].filter((c) => s.cities[c].owner === f && g.roadOpen(c, t, f)).concat(far[t] || []);
    const inside = g.gensIn(t);
    // (all in only when it cannot well fail: the town marched on is then no danger to the one left behind)
    const dp = g.cityPower(t), poolOf = (best) => from.map((c) => [c, spare(g, f, F, V, c, null, best)]).filter(([, l]) => l.length);
    const weight = (P) => sum(P, ([, l]) => sum(l, (id) => g.power(id)));
    let pools = poolOf(false);
    const weak = !inside.length || Math.max(0, ...pools.map(([, l]) => sum(l.slice(-B.send), (id) => g.power(id)))) >= dp * WEAK;
    if (!B.free && !(bold && weak && human && !vital.includes(t))) {
      pools = poolOf(true);
      if (inside.length && weight(pools) <= dp * (1.12 - aggr * 0.4) * (human && (s.week < 5 || vital.includes(t)) ? 1.4 : 1)) { plans.push({ t, o, best: null, score: 0, v: worth(g, f, V, t), from }); continue; }
    }
    const have = weight(pools);
    let best = null;
    if (inside.length) {
      if (have > dp * 0.55) for (const [, l] of pools) { const col = column(g, l, t, B.send, B.ask); if (col && (!best || col.take > best.take)) best = col; }
      if (B.free && (!best || best.take < MIND.sure)) for (const c of from) {
        const all = free(c, t);
        if (all.length <= (pools.find(([x]) => x === c)?.[1].length || 0)) continue;
        const col = column(g, all, t, B.send, B.ask);
        if (col && col.take >= 0.75 && col.take > (best?.take ?? 0) + 0.1) best = col;
      }
      // a second column from another town, where one is not enough
      if (best && best.take < B.ask && pools.length > 1 && best.send.length < B.send) {
        const more = pools.flatMap(([, l]) => l).filter((id) => !best.send.includes(id)).sort((a, b) => g.power(b) - g.power(a)).slice(0, B.send - best.send.length);
        const r = siegeChance(g, [...best.send, ...more], t);
        if (r.take > best.take) best = { send: [...best.send, ...more], ...r };
      }
    } else if (pools.length) best = column(g, pools.flatMap(([, l]) => l), t, 1, 0);
    // (nobody near can be spared: the town is still wanted, and step 3 may bring somebody up who can take it)
    if (!best) { watch.why?.(f, t, pools.length ? 'too-few' : 'nobody'); plans.push({ t, o, best: null, score: 0, v: worth(g, f, V, t), from }); continue; }
    // a chapter's opening weeks: the player's towns are left a little longer (as before)
    const plain = wary ? Math.max(B.ask, 0.8) : B.ask * (!B.free && human && s.week < 5 ? 1.25 : 1);
    // (and the sooner on a lord who is dreaded: js/repute.js. In Warlords `nerve` has that already)
    const N = g.repute(o), ask = clamp(plain * (W ? 1 : 1 - N.draw * 0.25) + (W && !wary ? nerve(g, f, o, W) : 0), 0.25, 0.95);
    // (a few rehearsals find the column, and four times as many say whether to trust it: a lucky few sent men up to a
    // gate that they turned back from)
    if (inside.length && best.take >= ask && best.take < 1) best = { send: best.send, ...siegeChance(g, best.send, t, ROLLS * 4) };
    if (inside.length && best.take < ask) { watch.why?.(f, t, wary ? 'turned-back' : 'poor-chance', best.take); plans.push({ t, o, best, score: 0, v: worth(g, f, V, t), from }); continue; }
    const sent = sum(best.send, (id) => g.power(id));
    // could it be held against the other neighbours of that town, with what is left?
    const others = {}; for (const n of ADJ[t]) { const x = s.cities[n].owner; if (x && n !== t && g.hostile(x, f)) others[x] = (others[x] || 0) + V.strikes(n) * V.scare(x); }
    const hold = clamp(MIND.hold + (1 - MIND.hold) * best.left / Math.max(1, Math.max(0, ...Object.values(others)) * B.guard), MIND.hold, 1);
    const upper = o ? clamp(0.75 + 0.25 * mine / Math.max(1, (might[o] ??= sum(g.gensOf(o), (id) => g.power(id)))), 0.8, 1.3) : 1;
    // (what the whole realm makes of a war with this lord: one war at a time, the busy, the leader, an ally's enemy)
    const war = W ? appetite(g, f, o, W, mate, t) : null;
    const focus = (aim?.t === t ? 1.25 : !W && aim?.o && aim.o === o ? 1.1 : 1) * (war?.k ?? 1 + N.draw);
    const cost = 1 - 0.3 * (1 - best.left / Math.max(1, sent));
    const v = worth(g, f, V, t);
    plans.push({ t, o, best, v, from, why: war?.why === 'king' ? 'king' : !inside.length ? 'empty' : war?.why || (weak || dp < sent * 0.6 || sum(inside, (id) => s.gens[id].troops) < 0.4 * sum(inside, (id) => g.maxTroops(id)) ? 'weak' : null), score: v * Math.pow(best.take, MIND.weigh) * hold * upper * focus * cost * rand(0.95, 1.05) });
  }
  plans.sort((a, b) => b.score - a.score);
  let launched = 0, begun = null; // (the lord a new war has begun with, in this council)
  for (const p of plans) {
    if (!p.score) break;
    if (launched >= B.plans) { watch.why?.(f, p.t, 'enough'); continue; }
    if (p.best.send.some((id) => used.has(id) || s.gens[id].army)) { watch.why?.(f, p.t, 'men-used'); continue; }
    const fresh = W && p.o && !atWar(g, f, p.o);
    if (fresh && begun && begun !== p.o && p.why !== 'king') { watch.why?.(f, p.t, 'one-war'); continue; }
    if (go(p.best.send, p.t, g.gensIn(p.t).length ? 'attack' : 'take').length) {
      launched++;
      if (fresh) { begun = p.o; g.emit('war', { by: f, to: p.o, city: p.t, why: p.why }); }
    }
  }

  // 3. what stands idle goes where it is needed: the town the next attack is gathering in, or the border most in danger
  const idle = (c) => free(c).filter((id) => id !== F.ruler);
  let to = null;
  if (B.gather) {
    if (aim && (s.week - aim.wk > MIND.aimWeeks || s.cities[aim.c]?.owner !== f || !g.mayStrike(f, s.cities[aim.t]?.owner))) delete s.aiAim[f];
    if (!s.aiAim?.[f]) {
      let best = null;
      for (const p of plans.filter((x) => !x.score && x.o && !vital.includes(x.t))) {
        for (const c of p.from) {
          // everyone who could stand in that town within two marches
          const men = V.own.flatMap((x) => { const r = x === c ? [c] : road(x, c); return r && r.length <= 3 ? free(x, x === c ? p.t : null) : []; });
          const send = [...new Set(men)].sort((a, b) => g.power(b) - g.power(a)).slice(0, B.send);
          if (!send.length || (g.gensIn(p.t).length && send.length < 2) || sum(send, (id) => g.power(id)) < g.cityPower(p.t) * 0.7) continue;
          const r = siegeChance(g, send, p.t, 6), score = r.take >= B.ask + (W ? nerve(g, f, p.o, W) : 0) ? p.v * r.take * (W ? appetite(g, f, p.o, W, mate, p.t).k : 1) : 0;
          if (score && (!best || score > best.score)) best = { t: p.t, o: p.o, c, score };
        }
      }
      if (best) (s.aiAim ||= {})[f] = { t: best.t, o: best.o, c: best.c, wk: s.week };
    }
    to = s.aiAim?.[f]?.c || null;
  }
  const front = V.own.filter((c) => V.near[c].length).sort((a, b) => lacks(b) / (V.need(b) + 1) - lacks(a) / (V.need(a) + 1));
  if (B.free) for (const c of front) if (lacks(c) > 0 && c !== to) help(c, 3);
  for (const c of V.own) {
    if (c === to) continue;
    const quiet = !V.near[c].length && !V.coming[c];
    if (!quiet && !to) continue;
    const men = idle(c).filter((id) => !s.gens[id].army).slice(0, B.moves);
    if (!men.length || (!B.free && !chance(0.6))) continue;
    if (to && road(c, to)) go(men, to, 'gather');
    else if (quiet && front.length) { const d = front.find((x) => road(c, x)); if (d) go(men, d, 'shift'); }
  }
}
