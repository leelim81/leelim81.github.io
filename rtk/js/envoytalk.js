// What is said on an errand to another house (js/envoys.js), told on the painted stage of js/dialogue.js: the envoy and
// the officer he has come to win over, by night, or the envoy and the lord in his hall, by day. Who speaks when is here;
// the words are in content/voices (docs/VOICES.md, "On an errand to another house"), and they know what lies between the
// two: `m` on the result, written down as it was settled (`between` in js/envoys.js), before anybody changed sides.
import { C } from './content.js';
import { game, CITY, ITEM } from './game.js';
import { voice, exchange, hasOwn } from './voices.js';
import { speakerOf } from './storyui.js';
import { asked, lordOf, REASONS } from './envoys.js';
import { adviserOf, reads } from './adviser.js';
import { clamp } from './util.js';

const nameOf = (id) => speakerOf(id)?.name || '';
const lordName = (f) => nameOf(lordOf(f)) || C.FACTIONS[f]?.name || asked(f)?.off?.name || '';
const active = (id, f) => { const st = game.s.gens[id]; return !!st && (st.status === 'active' || st.status === 'envoy') && st.faction === f; };

/**
 * The moment as officer `id` of side `f` sees it, speaking to `vs` of side `other`. `is`: which of the facts of `r.m`
 * hold for these words (all of them, if not said).
 */
function moment(r, id, f, vs, other, { is = r.m?.is || [], who = nameOf(vs) } = {}) {
  const m = r.m || {}, lord = lordOf(f);
  return {
    lord: lord || null, ruler: lord === id, vs, vslord: lordOf(other) || null, fear: m.fear || null, year: game.s.year,
    is: new Set([...is, game.date().season.toLowerCase()]),
    with: (x) => x !== id && active(x, f), there: (x) => x !== vs && active(x, other),
    holes: { who, lord: lordName(f), their: lordName(other), city: CITY[r.city]?.name, item: r.item && ITEM[r.item]?.name, friend: m.fr && nameOf(m.fr), foe: m.fear && nameOf(m.fear) },
  };
}
const say = (id, key, x) => { const g = speakerOf(id), t = g && voice(g, key, x); return t ? [id, t] : null; };
// two with a history: the lines of js/voices.js `exchange` as lines of a scene
const meet = (a, b, key, xa, xb, directed = true) => exchange(speakerOf(a), speakerOf(b), key, xa, xb, { directed })?.map((l) => [l.by ? b : a, l.text]) || null;
// do the two share a past: a history the game knows of, or words of their own for each other? (an achievement counts them)
const PAST = ['friend', 'bad', 'old', 'debt'];
const past = (m, a, ka, xa, b, kb, xb) => PAST.some((k) => m?.is?.includes(k)) || hasOwn(speakerOf(a), ka, xa, 4) || hasOwn(speakerOf(b), kb, xb, 4);
// (only the reason that was given weighs in the answer: he does not speak of a debt nobody has mentioned)
const only = (m, ...more) => [...new Set([...(m?.is || []).filter((k) => !REASONS.has(k)), m?.why, ...more])].filter(Boolean);
const stage = (lines, left) => lines.filter(Boolean).map(([id, t]) => [id, t, { side: left.includes(id) ? 'left' : 'right' }]);

/** As the envoy of errand `d` leaves: a word to his lord, for the card. */
export function goWords(d, m) {
  const to = d.k === 'spy' ? d.to : lordOf(d.to), other = d.k === 'spy' ? game.s.gens[d.to].faction : d.to;
  return say(d.gen, d.k === 'spy' ? 'spyGo' : 'allyGo', moment({ ...d, m, city: d.k === 'spy' ? game.s.gens[d.to].city : null }, d.gen, d.by, to, other));
}

/** By night, in the enemy's town: { lines, met }, `met` when the two share a past. */
export function nightTalk(r) {
  const E = r.gen, T = r.to, a = r.by, b = r.from, m = r.m, guard = r.guard || T, gifts = [r.gold && 'gold', r.item && 'treasure'];
  const old = meet(E, T, 'spy', moment(r, E, a, T, b), moment(r, T, b, E, a)), met = !!old || past(m, E, 'spyAsk', moment(r, E, a, T, b), T, 'spyHear', moment(r, T, b, E, a));
  const lines = old || [say(E, 'spyAsk', moment(r, E, a, T, b, { is: only(m, ...gifts) })), say(T, 'spyHear', moment(r, T, b, E, a, { is: only(m) }))];
  if (r.end === 'caught') {
    const xg = moment(r, guard, b, E, a), xe = moment(r, E, a, guard, b);
    lines.push(...(meet(guard, E, 'trap', xg, xe) || [say(guard, 'spyTrap', xg), say(E, 'spyCaught', xe)]));
  } else {
    lines.push(say(E, 'spyPitch', moment(r, E, a, T, b, { is: [m?.why || 'plain'] })));
    lines.push(r.end === 'join' ? say(T, 'spyJoin', moment(r, T, b, E, a, { is: only(m, ...gifts) })) : say(T, 'spyNo', moment(r, T, b, E, a)));
  }
  return { lines: stage(lines, [E]), met };
}
/** A spy caught in the town of the lord who is listening: { lines }. */
export function trapTalk(r) {
  const g = r.guard || r.to, xg = moment(r, g, r.from, r.gen, r.by), xe = moment(r, r.gen, r.by, g, r.from);
  const lines = meet(g, r.gen, 'trap', xg, xe) || [say(g, 'spyTrap', xg), say(r.gen, 'spyCaught', xe)];
  return { lines: stage(lines, [g]) };
}
/** What the officer who went over left behind, and what his old lord says of it: for the card. */
export const letterWords = (r) => {
  const L = lordOf(r.from), x = moment(r, r.to, r.from, lordOf(r.by), r.by, { is: only(r.m) });
  return [say(r.to, 'spyLetter', x), L && say(L, 'spyLost', moment(r, L, r.from, r.to, r.by, { is: [] }))].filter(Boolean);
};

// Who speaks for or against an offer in the hall of side `f`: the best head among its officers, if it is good enough
const speaker = (f) => { const A = adviserOf(f); return A && A.int >= 60 && !game.isRuler(A.id) ? A.id : null; };
/** By day, in the hall of the lord who was asked: up to his answer (`r.yes`), or only up to the offer (`r.k` 'offer'). */
export function hallTalk(r) {
  const E = r.gen, a = r.by, b = r.to, L = lordOf(b), m = r.m, open = r.k === 'offer';
  const xe = moment(r, E, a, L, b, { is: only(m, r.gold && 'gold', r.item && 'treasure') }), xl = moment(r, L, b, E, a);
  const old = meet(E, L, 'ally', xe, xl), mine = old ? null : told(b, E), met = !!old || past(m, E, 'allyAsk', xe, L, 'allyHear', xl);
  const lines = old || mine || [say(E, 'allyAsk', xe), say(L, 'allyHear', xl)];
  lines.push(say(E, 'allyPitch', moment(r, E, a, L, b, { is: [m?.why || 'plain'] })));
  if (!open) {
    // (his cleverest officer mostly sees it as he does, and now and then has to be overruled)
    const V = speaker(b), xv = V && moment(r, V, b, lordOf(a), a);
    if (V && V !== L) lines.push(say(V, (Math.random() < 0.78) === !!r.yes ? 'allyFor' : 'allyAgainst', xv));
    lines.push(say(L, r.yes ? 'allyYes' : 'allyNo', moment(r, L, b, E, a, { who: lordName(a) })));
  }
  return { lines: stage(lines, r.k === 'offer' || r.to === game.s.player ? [L] : [E]), met };
}
// A chapter's own opening for the hall of side `f` (`talk` in its `envoys.ally`): [['envoy' | officer, words], ...]
function told(f, E) {
  const T = (asked(f)?.talk || []).filter((t) => !t.some(([, x]) => x.includes(nameOf(E)))); // (not the one that speaks of him)
  return T.length ? T[Math.floor(Math.random() * T.length)].map(([id, t]) => [id === 'envoy' ? E : id, t]) : null;
}
/** The two lords as they swear, if they have a past to speak of: { lines } or null. */
export function oathTalk(r, f) {
  const o = r.by === f ? r.to : r.by, me = lordOf(f), L = lordOf(o);
  const lines = meet(me, L, 'oath', moment(r, me, f, L, o), moment(r, L, o, me, f), false);
  return lines && { lines: stage(lines, [me]) };
}
/** One breaks the alliance, the other hears of it: two lines for the card. */
export function breakWords(r) {
  const a = lordOf(r.by), b = lordOf(r.to), xa = moment(r, a, r.by, b, r.to), xb = moment(r, b, r.to, a, r.by);
  return meet(a, b, 'break', xa, xb) || [say(a, 'allyEnd', xa), say(b, 'allyHurt', xb)].filter(Boolean);
}
/** The lord who was asked gives his yes to the envoy (`r.to`, a player who accepted an offer): for the card. */
export const swornWords = (r) => { const L = lordOf(r.to), E = r.gen || lordOf(r.by); return [say(L, 'allyYes', moment(r, L, r.to, E, r.by, { who: lordName(r.by) }))].filter(Boolean); };
/**
 * What the listening lord's own adviser makes of an offer, by what the map says of it: { A: the adviser, yes, text }, or
 * null. A dull one may well read it the wrong way round (js/adviser.js).
 */
export function counsel(r) {
  const f = r.to, A = adviserOf(f), is = new Set(r.m?.is);
  if (!A || game.isRuler(A.id)) return null;
  const good = (is.has('foe') ? 2 : 0) + (is.has('near') ? 1 : 0) + (is.has('strong') ? 1 : 0) + (r.item || r.gold ? 0.5 : 0) - (is.has('lead') ? 2 : 0) - (is.has('broke') ? 2 : 0) - (is.has('bad') ? 0.5 : 0);
  const yes = reads(A, clamp(0.5 + (good - 0.9) * 0.12, 0.05, 0.95), `offer|${r.by}`) >= 0.5;
  return { A, yes, text: say(A.id, yes ? 'allyFor' : 'allyAgainst', moment(r, A.id, f, lordOf(r.by), r.by))?.[1] || '' };
}
