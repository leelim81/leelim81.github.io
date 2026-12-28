// 勝 The fall of a house (docs/GDD.md 10.6): a player has taken the last town of another lord. Everybody hears of it, what
// lay in that lord's treasury is the player's, and the player chooses one prize: the storehouses, a treasure, or mercy.
//
//   fallen(g, f, by, c)    house `f` is gone, and side `by` took its last town `c`: what there is to choose from
//   prizesOf(g)            what the lord seated has still to choose
//   claim(g, house, how)   the choice: 'stores', 'treasure', or 'mercy'
// On the lord's own ledger: `prizes`: [{ f, c, gold, food, item, gen, loot: [treasures], held: the fallen lord is a captive }].
import { C } from './content.js';
import { GEN, CITY, ITEM } from './game.js';
import { lordOf, needed } from './envoys.js';
import { hoards, holders, give, strew, isRare } from './finds.js';
import { maxTroops } from './troops.js';
import { did } from './repute.js';
import { bloodOf } from './grudge.js';
import { the } from './itemname.js';

/** The storehouses of a small house and of a great one; the name that mercy brings. */
export const STORES = { gold: [80, 180], food: [120, 260] }, MERCY = { virtue: 8 };
/** One of the great houses of the realm, or a small one. */
export const greatHouse = (f) => !!C.FACTIONS[f]?.major || C.CITIES.filter((c) => c.owner === f).length > 3;
const gift = (x) => Math.max(GEN[x].war, GEN[x].lead, GEN[x].int);

// The treasure that turns up in the fallen house: one that lay hidden in its towns, or, failing that, anywhere.
function treasureOf(g, f) {
  const l = hoards(g), big = greatHouse(f), its = new Set(C.CITIES.filter((c) => c.owner === f).map((c) => c.id));
  const rank = ([c, i]) => (isRare(i) === big ? 2 : 0) + (its.has(c) ? 1 : 0);
  return l.sort((a, b) => rank(b) - rank(a))[0]?.[1] || null;
}
// The best officer of that house who has nobody to serve now: in hiding, or in the winner's own prison.
function officerOf(g, f, by) {
  const s = g.s;
  return Object.keys(s.gens).filter((id) => {
    const st = s.gens[id];
    if (id === lordOf(f) || bloodOf(st, by) || GEN[id].steadfast || GEN[id].find === 'story' || (C.scenario && (needed(g, id) || g.storyOfficer(id)))) return false;
    return (st.status === 'hidden' && st.exile === f) || (st.status === 'captive' && st.captor === by && st.faction === f);
  }).sort((a, b) => gift(b) - gift(a))[0] || null;
}

/** House `f` has fallen. What was in its treasury goes to the winner, or is lost; a player has a prize to choose. */
export function fallen(g, f, by, c) {
  const s = g.s, old = g.ledgerOf(f), loot = old && old !== g.ledgerOf(by) ? (old.treasury || []).filter((i) => ITEM[i]) : [];
  if (loot.length) { old.treasury = []; for (const i of loot) if (by) give(g, by, i); else strew(g, i, c); }
  const L = by && g.isHuman(by) ? g.ledgerOf(by) : null;
  if (!L) return null;
  const k = greatHouse(f) ? 1 : 0, lord = lordOf(f), st = s.gens[lord];
  const P = { f, c, gold: STORES.gold[k], food: STORES.food[k], item: treasureOf(g, f), gen: officerOf(g, f, by), loot, held: st?.status === 'captive' && st.captor === by, wk: s.week };
  L.prizes = [...(L.prizes || []).filter((x) => x.f !== f), P];
  return P;
}
export const prizesOf = (g) => (g.s.prizes || []).filter((P) => C.FACTIONS[P.f]);
/** What each choice would bring today (somebody else may have found the treasure, or taken the officer in): { gold, food, item, gen }. */
export function offer(g, P) {
  const s = g.s, has = holders(g), st = P.gen && s.gens[P.gen], ok = st && ((st.status === 'hidden' && st.exile === P.f) || (st.status === 'captive' && st.captor === s.player && st.faction === P.f));
  return { gold: P.gold, food: P.food, item: P.item && !has.has(P.item) ? P.item : treasureOf(g, P.f), gen: ok ? P.gen : officerOf(g, P.f, s.player) };
}
/** The lord seated chooses. Returns { ok, how, f, gold, food, item, gen, name, msg }. */
export function claim(g, house, how) {
  const s = g.s, P = prizesOf(g).find((x) => x.f === house);
  if (!P) return { ok: false, msg: 'That prize has been chosen already.' };
  const O = offer(g, P), r = { ok: true, how, f: house };
  if (how === 'treasure' && !O.item) return { ok: false, msg: 'No treasure was found in that house.' };
  s.prizes = s.prizes.filter((x) => x.f !== house);
  if (how === 'treasure') {
    give(g, s.player, O.item);
    return { ...r, item: O.item, msg: `Your treasury holds ${the(ITEM[O.item].name)}.` };
  }
  if (how === 'stores') {
    s.gold += O.gold; s.food += O.food;
    return { ...r, gold: O.gold, food: O.food, msg: `+${O.gold} gold and +${O.food} food from the storehouses.` };
  }
  const rep = g.addRep(MERCY), name = rep.virtue ? [did('virtue', `+${rep.virtue}`)] : [];
  if (!O.gen) return { ...r, name, msg: 'The house is spared.' };
  const id = O.gen, st = s.gens[id], own = g.citiesOf(s.player);
  Object.assign(st, { status: 'active', faction: s.player, captor: null, army: null, prevFaction: house, joined: 'house', loyalty: Math.max(70, st.loyalty || 0), hp: g.stats(id).maxhp,
    city: own.includes(P.c) ? P.c : own.includes(C.FACTIONS[s.player]?.capital) ? C.FACTIONS[s.player].capital : own[0] });
  st.troops = Math.round(maxTroops(GEN[id], st) * 0.35);
  for (const k of ['exile', 'cell', 'vouched', 'feign', 'owes']) delete st[k];
  g.emit('roster');
  return { ...r, gen: id, name, msg: `${GEN[id].name} serves you now, in ${CITY[st.city].name}.` };
}
