// 屢攻不下 A town that has thrown a player back three times running. The defeat card then carries one piece of advice from the
// adviser: the plain reason that would help the most, and what to do about it. It is said again after the sixth failure and
// the ninth, with the next reason if there is one. (Played: Shu 7, twenty-five attacks on one gorge with horsemen against
// spears, and nothing in the game said a word.) Never between two players: the card is read by both.
// docs/GDD.md 6.12.1. tools/setback-check.mjs.
import { TROOPS, mult } from './troops.js';

const EVERY = 3, FORGET = 8; // (attacks between two pieces of advice; weeks without an attack after which the count starts again)
const THIN = 0.65; // marched with less than this share of the men the armies can hold

/** What marched, read before the losses are taken off: { men, cap, n }. */
export function marched(game, e, r) {
  const ids = [...new Set([e.att, ...(r.sides[0]?.corps || []).map((c) => c.gen)])].filter((x) => x && game.s.gens[x]);
  return { n: ids.length, men: ids.reduce((n, x) => n + game.s.gens[x].troops, 0), cap: ids.reduce((n, x) => n + game.maxTroops(x), 0) };
}

/** An assault that failed: counts it, and at every third gives { n, city, why, ... } for the defeat card, or null. */
export function setback(game, e, r, m) {
  const s = game.s, f = e.attFac;
  if (!game.isHuman(f) || game.isHuman(e.defFac)) return null;
  const all = (s.balk ||= {}), k = `${f}|${e.city}`, was = all[k];
  const n = was && was.o === e.defFac && s.week - was.w <= FORGET ? was.n + 1 : 1;
  all[k] = { n, w: s.week, o: e.defFac };
  if (n % EVERY) return null;
  const L = game.ledgerOf(f) || s, foe = s.gens[e.def]?.type, own = game.gensOf(f).filter((x) => s.gens[x].status === 'active'), why = [];
  if ((L.hungry || 0) > 0) why.push({ why: 'hungry' });
  if (m && m.cap && m.men < m.cap * THIN) why.push({ why: 'thin' });
  if (foe && mult(s.gens[e.att].type, foe) < 1.3) {
    // the strongest of those whose men beat theirs (never the lord himself: a chapter may be lost with him)
    const who = own.filter((x) => x !== e.att && !game.isRuler(x) && mult(s.gens[x].type, foe) >= 1.3 && mult(foe, s.gens[x].type) <= 1).sort((a, b) => game.power(b) - game.power(a))[0];
    if (who) why.push({ why: 'arms', who, arms: s.gens[who].type, foe });
  }
  if (m && m.n < 3 && own.length >= 3) why.push({ why: 'alone' });
  if (r.auto) why.push({ why: 'auto' });
  if (!why.length) why.push({ why: 'drill' });
  return { n, city: e.city, f, ...why[(n / EVERY - 1) % why.length] };
}

/** The town is theirs at last: the count is gone. */
export function overcome(game, e) { if (game.s.balk) delete game.s.balk[`${e.attFac}|${e.city}`]; }

/** The advice in words. `name(id)` an officer's, `town(id)` a town's. */
export function setbackWords(x, name, town) {
  const head = `${x.n} attacks on ${town(x.city)} have failed.`;
  const arms = x.arms && TROOPS[x.arms].name.toLowerCase(), foe = x.foe && TROOPS[x.foe].name;
  return [head, {
    hungry: 'The men are hungry, and a hungry army only shrinks. Buy food or build farms first.',
    thin: 'We marched with our ranks half empty. Wait a few weeks, until the armies are full.',
    arms: `${foe} hold the gate. Send ${x.who && name(x.who)} and the ${arms} first.`,
    alone: 'Send three officers together, and let their armies fight side by side.',
    auto: 'The officers settled this one. Command the next one yourself, with the formation that beats theirs.',
    drill: 'They know how we fight by now. Train our leader first, or try another road.',
  }[x.why]];
}
