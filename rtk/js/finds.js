// 寶 What there is to be found, and what becomes of it (docs/GDD.md 9.3).
//
// Every town holds a set number of treasures, dealt as the game begins (`s.finds`), and the free officers who are staying
// there. A search takes one of them, and when all are taken there is nothing left. A treasure can come back: one that is
// lost in a battle turns up in another town.
//
//   deal(g)           put the treasures nobody has into the towns
//   leftIn(g, c)      what a town still holds: { items, officers }
//   give(g, f, item)  a treasure comes to side `f`: a player's treasury, or the computer's best man for it
//   spoils(g, x)      a beaten officer's treasures: to the winner, or lost, or kept
//   lordsSearch(g, f) the computer's lords look round their towns too (Warlords)
//   steal(g, id)      what an officer who walks out takes with him that is not his
import { C } from './content.js';
import { GEN, CITY, ITEM, gearBonus, refit } from './game.js';
import { GREAT, KINDS, LESSER, STAYS } from '../content/treasures.js';
import { the } from './itemname.js';
import { bloodOf } from './grudge.js';
import { chance, pick } from './util.js';

const LESS = Object.fromEntries(LESSER.map((x) => [x.id, x]));
/** What an officer sees when it is put into their hands: 'weapon', 'horse', 'armour', 'book', 'medicine', or 'token'. */
export const kindOf = (id) => LESS[id]?.kind || GREAT[id]?.[0] || KINDS[id] || ({ war: 'weapon', speed: 'horse', hp: 'armour', int: 'book' }[ITEM[id]?.stat] || 'token');
/** One of the twenty great treasures of the realm. */
export const isRare = (id) => !!GREAT[id];
/** How it was found, in a line. */
export const taleOf = (id) => LESS[id]?.tale || GREAT[id]?.[1] || '';

// ───────── where they are ─────────
// (the seated lord's own copy in `lords` is stale: js/game.js sit; a gift on the road is in the errand, sealed or not)
/** Every treasure somebody has, or has sent on the road. */
export const holders = (g) => {
  const s = g.s, errands = [...(s.deeds || []), ...(s.offers || []), ...(s.lt?.deeds || []).flat()];
  return new Set([...(s.treasury || []), ...(s.lords || []).flatMap((L, i) => (i === s.seat ? [] : L.treasury || [])), ...Object.values(s.gens).flatMap((st) => st.items || []), ...errands.map((d) => d?.item).filter(Boolean)]);
};
/** As the week turns: what somebody has by now is struck off the list of what the towns hold. (No council changes that list, so that two devices agree on it.) */
export function tidy(g) { const has = holders(g), F = g.s.finds || {}; for (const c of Object.keys(F)) F[c] = F[c].filter((i) => ITEM[i] && !has.has(i)); }
// Which treasures the story of a chapter keeps for itself: one of its events gives them, or they belong to a man of it.
let tiedFor = null, tied = new Set();
export function storyItem(id) {
  if (!C.scenario) return false;
  if (tiedFor !== C.scenario) {
    tiedFor = C.scenario; tied = new Set();
    const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (x.do === 'item') tied.add(x.item); Object.values(x).forEach(walk); } };
    walk(C.scenario.events);
  }
  return !!ITEM[id]?.story || STAYS.has(id) || tied.has(id);
}
const FULLEST = 2; // treasures to a town as the game begins
// a number from a text, for dice that fall the same way on every device (a room online saved before there was any of this)
const seeded = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let x = Math.imul(h ^ (h >>> 15), h | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
/**
 * Deal the treasures nobody has. On the great map every town has about one, most of them where the books place them; the
 * great ones whose home is not on the map (a smaller game) are found somewhere else. A chapter holds its own, and a few
 * of the lesser ones.
 */
export function deal(g, old = false) {
  const s = g.s, has = holders(g), rnd = old ? seeded(`${s.year}.${s.week}.${Object.values(s.cities).map((c) => c.owner).join()}`) : Math.random;
  const mix = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const towns = C.CITIES.map((c) => c.id), out = {}, room = (c) => (out[c]?.length || 0) < FULLEST;
  const put = (id, at) => {
    const near = mix((LESS[id]?.home || []).filter((c) => CITY[c] && room(c)));
    const c = near.length && rnd() < at ? near[0] : mix(towns.filter((x) => !out[x]?.length))[0] || mix(towns.filter(room))[0];
    if (c) (out[c] ||= []).push(id);
    return !!c;
  };
  const free = C.ITEMS.filter((it) => !has.has(it.id) && !s.lost?.[it.id] && !storyItem(it.id));
  const great = mix(free.filter((it) => !LESS[it.id])), here = (it) => LESS[it.id].home.some((c) => CITY[c]);
  const less = mix(free.filter((it) => LESS[it.id])).sort((a, b) => here(b) - here(a));
  for (const it of great) put(it.id, 0);
  const n = C.scenario ? Math.max(3, Math.min(6, Math.round(towns.length * 0.4))) - Math.min(2, great.length) : less.filter(here).length;
  for (const it of less.slice(0, n)) put(it.id, C.scenario ? 0.8 : 0.72);
  s.finds = out;
}
/** What a search of town `c` can still turn up. ('story': an event brings the officer, and no search does.) */
export function leftIn(g, c, has = null) {
  const s = g.s, own = has || holders(g);
  return {
    items: (s.finds?.[c] || []).filter((i) => ITEM[i] && !own.has(i)),
    officers: Object.keys(s.gens).filter((id) => s.gens[id].status === 'hidden' && s.gens[id].city === c && GEN[id].find !== 'story'),
  };
}
/** Every town that still holds a treasure: [[town, treasure], ...] */
export function hoards(g) { const has = holders(g); return Object.keys(g.s.finds || {}).filter((c) => CITY[c]).flatMap((c) => leftIn(g, c, has).items.map((i) => [c, i])); }
/** A treasure is lost on the field: it turns up in some other town, for whoever searches there. */
export function strew(g, item, from = null) {
  const s = g.s, F = (s.finds ||= {});
  for (const c of Object.keys(F)) F[c] = F[c].filter((i) => i !== item);
  const l = C.CITIES.map((c) => c.id).filter((c) => c !== from), few = Math.min(...l.map((c) => F[c]?.length || 0));
  const c = pick(l.filter((x) => (F[x]?.length || 0) <= few + 1));
  (F[c] ||= []).push(item);
  return c;
}

// ───────── who has them ─────────
const ABLE = { war: 'war', speed: 'war', lead: 'lead', int: 'int', hp: 'war' };
/** The officer of side `f` who would make the most of it, one who has little sooner than one who has much. */
export function best(g, f, item) {
  const it = ITEM[item], k = ABLE[it?.stat] || 'war', s = g.s;
  return g.gensOf(f).sort((a, b) => (GEN[b][k] - 14 * (s.gens[b].items?.length || 0)) - (GEN[a][k] - 14 * (s.gens[a].items?.length || 0)))[0] || null;
}
/** Side `f` has a new treasure: into a player's treasury, or into the hands of the computer's officer it suits (`by` first). */
export function give(g, f, item, by = null) {
  const L = g.ledgerOf(f), s = g.s;
  if (L) { L.treasury = [...(L.treasury || []), item]; return null; }
  const id = (by && s.gens[by]?.status === 'active' && s.gens[by].faction === f && (s.gens[by].items?.length || 0) < 2 && by) || best(g, f, item);
  if (id) refit(id, s.gens[id], [...(s.gens[id].items || []), item]); else strew(g, item);
  return id;
}
const drop = (g, id, item) => { const st = g.s.gens[id]; if (st.status === 'dead') { st.items = st.items.filter((x) => x !== item); st.bonus = gearBonus(st); } else refit(id, st, st.items.filter((x) => x !== item)); };

/** What becomes of each treasure of a beaten officer, by what became of him: to the winner, or lost. The rest he keeps. */
export const SPOILS = { dead: [0.65, 0.35], caught: [0.65, 0.35], hid: [0.25, 0.35], fled: [0.12, 0.13] };
/**
 * `x`: { id, by: the winning side, who: its officer, fate: a key of SPOILS, city }. Returns what changed hands, for the
 * report of the battle: [{ i: treasure, g: whose, k: 'spoil' (the winner's) | 'strewn' (lost), from, by }]. In a chapter nothing the story needs is
 * touched, nor what is an officer of the player's own (`own`).
 */
export function spoils(g, { id, by, who = null, fate, city = null, from = g.s.gens[id].faction, own = null }) {
  const st = g.s.gens[id], out = [], [won, lost] = SPOILS[fate] || [0, 0];
  for (const i of [...(st.items || [])]) {
    if (!ITEM[i] || storyItem(i) || own?.has(i)) continue;
    const x = Math.random(), k = x < won ? 'spoil' : x < won + lost ? 'strewn' : null;
    if (!k) continue;
    drop(g, id, i);
    if (k === 'spoil') give(g, by, i, who); else strew(g, i, city);
    out.push({ i, g: id, k, from, by });
  }
  return out;
}
/** Everything he has goes to side `by` (an officer put to death), but what the story keeps. */
export function estate(g, id, by) {
  const got = (g.s.gens[id].items || []).filter((i) => ITEM[i] && !storyItem(i));
  for (const i of got) { drop(g, id, i); give(g, by, i); }
  return got;
}

/** An officer walks out, and something that is not his goes with him: { item, of: the officer he robbed, or null }. */
export function steal(g, id, from = g.s.gens[id].faction) {
  const s = g.s, st = s.gens[id], L = g.ledgerOf(from);
  const l = (L?.treasury || []).map((item) => ({ item, of: null }));
  for (const x of g.gensOf(from)) if (x !== id && s.gens[x].city && s.gens[x].city === st.city && !s.gens[x].army) for (const item of s.gens[x].items || []) l.push({ item, of: x });
  const can = l.filter((x) => ITEM[x.item] && !storyItem(x.item)).sort((a, b) => isRare(b.item) - isRare(a.item) || !!a.of - !!b.of);
  const x = can.length ? can[Math.floor(Math.random() * Math.min(3, can.length))] : null;
  if (!x) return null;
  if (x.of) drop(g, x.of, x.item); else L.treasury = L.treasury.filter((i) => i !== x.item);
  refit(id, st, [...(st.items || []), x.item]);
  return x;
}

/** How often the computer's lords find something: a week's chance for each town of theirs that holds a treasure, or an officer. */
export const LOOK = { item: 0.06, officer: 0.035, from: 3 };
export function lordsSearch(g, f) {
  const s = g.s;
  if (!s.lords || C.scenario || s.week < LOOK.from) return;
  for (const c of g.citiesOf(f)) {
    if (!chance(LOOK.item + LOOK.officer)) continue;
    const l = leftIn(g, c), what = chance(LOOK.item / (LOOK.item + LOOK.officer)) ? 'item' : 'officer';
    if (what === 'item' && l.items.length) {
      const i = pick(l.items), id = give(g, f, i);
      if (isRare(i)) g.emit('log', id ? `${GEN[id].name} of ${C.FACTIONS[f].name} now has ${the(ITEM[i].name)}, found at ${CITY[c].name}.` : `${C.FACTIONS[f].name} has found ${the(ITEM[i].name)} at ${CITY[c].name}.`, '', f);
    } else if (what === 'officer' && l.officers.length) {
      const id = pick(l.officers), st = s.gens[id];
      if (bloodOf(st, f)) continue;
      st.status = 'active'; st.faction = f; st.city = c; st.loyalty = 70; st.troops = Math.round(g.maxTroops(id) * 0.5); delete st.exile; delete st.feign; delete st.leaving;
      g.emit('log', `${GEN[id].name} has entered the service of ${C.FACTIONS[f].name} at ${CITY[c].name}.`, '', f);
    }
  }
}
