// What is said on an errand to another house (js/envoys.js), told on the painted stage of js/dialogue.js: the envoy and
// the officer he has come to win over, by night, or the envoy and the lord in his hall, by day. Who speaks when is here;
// the words are in content/voices (docs/VOICES.md, "On an errand to another house"), and they know what lies between the
// two: `m` on the result, written down as it was settled (`between` in js/envoys.js), before anybody changed sides.
import { C } from './content.js';
import { game, CITY, ITEM } from './game.js';
import { voice, exchange, hasOwn } from './voices.js';
import { speakerOf } from './storyui.js';
import { lordOf, gains, REASONS } from './envoys.js';
import { adviserOf, reads } from './adviser.js';
import { clamp } from './util.js';

export const nameOf = (id) => speakerOf(id)?.name || '';
export const lordName = (f) => nameOf(lordOf(f)) || C.FACTIONS[f]?.name || '';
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
export const say = (id, key, x) => { const g = speakerOf(id), t = g && voice(g, key, x); return t ? [id, t] : null; };
// two with a history: the lines of js/voices.js `exchange` as lines of a scene
const meet = (a, b, key, xa, xb, directed = true) => exchange(speakerOf(a), speakerOf(b), key, xa, xb, { directed })?.map((l) => [l.by ? b : a, l.text]) || null;
// do the two share a past: a history the game knows of, or words of their own for each other? (an achievement counts them)
const PAST = ['friend', 'bad', 'old', 'debt'];
const past = (m, a, ka, xa, b, kb, xb) => PAST.some((k) => m?.is?.includes(k)) || hasOwn(speakerOf(a), ka, xa, 4) || hasOwn(speakerOf(b), kb, xb, 4);
// (only the reason that was given weighs in the answer: he does not speak of a debt nobody has mentioned)
const only = (m, ...more) => [...new Set([...(m?.is || []).filter((k) => !REASONS.has(k)), m?.why, ...more])].filter(Boolean);
export const stage = (lines, left) => lines.filter(Boolean).map(([id, t, o]) => [id, t, id === 'narrator' ? o || {} : { side: left.includes(id) ? 'left' : 'right' }]);

// The storyteller opens every scene: where we are, who has sent whom, and what for. What lies between the two is told
// here first, so that whoever has never heard of either can follow all that they say (docs/VOICES.md, "Clear first").
// Both stand on the stage while it is read (`show`, js/dialogue.js).
const pick = (l) => l[Math.floor(Math.random() * l.length)];
// (the same, but none of the last few openings again while there are others)
let lately = [];
const fresh = (l) => { const o = l.map((_, i) => i).filter((i) => !lately.includes(i)), i = pick(o.length ? o : [0]); lately = [...lately, i].slice(1 - l.length); return l[i]; };
export const tell = (text, a, b) => ['narrator', text, a ? { show: [[a, 'left'], ...(b ? [[b, 'right']] : [])] } : {}];
// (`old`: the two have a scene of their own to follow, which tells what lies between them. It may be the first word they
// have ever said to each other, or one friend to another across an old wrong: "once more" and "bad blood" are not for it)
function nightOpening(r, old) {
  const E = nameOf(r.gen), T = nameOf(r.to), a = lordName(r.by), b = lordName(r.from), town = CITY[r.city]?.name, is = new Set(r.m?.is);
  const self = lordOf(r.by) === r.gen, why = (k) => r.m?.why === k || is.has(k);
  if (!old && is.has('again')) return `${T} has turned ${a}'s envoys away before. Tonight ${E} has come to ${town}, to ask once more whether ${T} will leave ${b}.`;
  if (why('debt')) return `${a} once set ${T} free when ${T} was a prisoner. Tonight ${E} has come to ${town} in secret, hoping that ${T} remembers.`;
  if (why('friend')) return `${E} and ${T} are friends, but they serve on different sides. Tonight ${E} has come to ${town} in secret, to ask ${T} to leave ${b}.`;
  if (self) return `It is past midnight at ${town}. ${E} has come in person, in a plain cloak, to win over ${T}, an officer of ${b}.`;
  if (!old && is.has('bad')) return `There is bad blood between ${E} and ${T}. All the same, ${a} has sent ${E} to ${town} tonight, to win ${T} over from ${b}.`;
  if (why('fall')) return `${b} has only one town left, and ${T} is still there. Tonight ${a} has sent ${E} to ${town}, to offer ${T} a way out.`;
  if (why('unhappy')) return `${a} has heard that ${T} is not happy in the service of ${b}. Tonight ${E} has come to ${town} in secret, to make an offer.`;
  return pick([
    `It is past midnight at ${town}. ${a} has sent ${E} in secret, to win over ${T}, an officer of ${b}.`,
    `The watch has changed at ${town}, and nobody saw ${E} come in. ${a} wants ${T} to leave ${b}, and tonight ${E} has come to ask.`,
    `${T} serves ${b}, and ${a} hopes to change that. Late tonight ${E}, the envoy of ${a}, comes to see ${T} alone at ${town}.`,
  ]);
}
function hallOpening(r, L, old) {
  const E = nameOf(r.gen), a = lordName(r.by), b = nameOf(L) || lordName(r.to), is = new Set(r.m?.is), foe = r.m?.fear && nameOf(r.m.fear);
  if (lordOf(r.by) === r.gen) return `${E} has come in person, and stands before ${b} to ask for an alliance.`;
  if (is.has('broke')) return `${a} has broken an alliance before, and everybody here knows it. Even so, ${E} has come to ask ${b} for a new one.`;
  if (!old && is.has('again')) return `${b} has refused ${a} once already. Today ${E} has come back, to ask for an alliance again.`;
  if (foe) return `${a} and ${b} both have reason to fear ${foe}. Today ${E} stands before ${b}, with an offer of alliance from ${a}.`;
  if (is.has('bad')) return `There is an old quarrel between ${a} and ${b}. Today ${E} has come before ${b}, to offer peace and an alliance.`;
  if (is.has('old')) return `${a} and ${b} have known each other for years. Today ${E} has come to ask ${b} for an alliance between the two houses.`;
  return fresh([
    `An envoy asks to be heard by ${b}. It is ${E}, sent by ${a} with an offer of alliance.`,
    `${a} wants an end to the war with ${b}. Today ${E} has come before ${b}, to ask for an alliance.`,
    `${E} has ridden for days to see ${b}. ${a} proposes that the two houses fight each other no more, and become allies.`,
    `The guards announce a visitor. ${E} has come in the name of ${a}, to offer ${b} an alliance.`,
    `${a} would rather have ${b} as a friend than as an enemy. ${E} has come to say so, and to ask for an alliance.`,
    `The hall falls quiet as ${E} walks in. ${a} has sent ${b} an offer of alliance, and everybody wants to hear it.`,
  ]);
}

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
  lines.unshift(tell(nightOpening(r, old), E, T));
  if (r.end === 'caught') {
    const xg = moment(r, guard, b, E, a), xe = moment(r, E, a, guard, b), G = nameOf(guard), who = nameOf(T);
    lines.push(guard === T ? tell(`${who} has heard enough, and calls the guards. Armed men fill the doorway.`, E, T)
      : tell(`Before ${who} can answer, the door is thrown open. It is ${G}, who keeps watch over ${CITY[r.city]?.name} tonight.`, E, guard));
    // (the one who heard the offer turns him in, or somebody who keeps watch walks in on them: two different things to say)
    lines.push(...(guard === T ? [say(T, 'spyCall', xg), say(E, 'spyCaught', xe)] : meet(guard, E, 'trap', xg, xe) || [say(guard, 'spyTrap', xg), say(E, 'spyCaught', xe)]));
  } else {
    lines.push(say(E, 'spyPitch', moment(r, E, a, T, b, { is: [m?.why || 'plain'] })));
    lines.push(r.end === 'join' ? say(T, 'spyJoin', moment(r, T, b, E, a, { is: only(m, ...gifts) })) : say(T, 'spyNo', moment(r, T, b, E, a)));
  }
  return { lines: stage(lines, [E]), met };
}
/** A spy caught in the town of the lord who is listening: { lines }. */
export function trapTalk(r) {
  const g = r.guard || r.to, xg = moment(r, g, r.from, r.gen, r.by), xe = moment(r, r.gen, r.by, g, r.from);
  const lines = g === r.to ? [say(g, 'spyCall', xg), say(r.gen, 'spyCaught', xe)] : meet(g, r.gen, 'trap', xg, xe) || [say(g, 'spyTrap', xg), say(r.gen, 'spyCaught', xe)];
  const E = nameOf(r.gen), T = nameOf(r.to), G = nameOf(g), a = lordName(r.by), town = CITY[r.city]?.name;
  lines.unshift(tell(g === r.to ? `${a} has sent ${E} to ${town} by night, to win over ${T}. But ${T} listens to the end, and then calls the guards.`
    : `At ${town} there is still a light in the room of ${T}, late at night. ${G} opens the door, and finds ${E}, sent by ${a} to win ${T} over.`, g, r.gen));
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
  const old = meet(E, L, 'ally', xe, xl), met = !!old || past(m, E, 'allyAsk', xe, L, 'allyHear', xl);
  const left = open || r.to === game.s.player ? L : E;
  const lines = old || [say(E, 'allyAsk', xe), say(L, 'allyHear', xl)];
  lines.unshift(tell(hallOpening(r, L, old), left, left === L ? E : L));
  lines.push(say(E, 'allyPitch', moment(r, E, a, L, b, { is: [m?.why || 'plain'] })));
  if (!open) {
    // (his cleverest officer mostly sees it as he does, and now and then has to be overruled)
    const V = speaker(b), xv = V && moment(r, V, b, lordOf(a), a);
    if (V && V !== L) lines.push(tell(`${nameOf(L)} turns to ${nameOf(V)}, the wisest of those present, and asks what to do.`, ...(left === L ? [L, E] : [E, L])), say(V, (Math.random() < 0.78) === !!r.yes ? 'allyFor' : 'allyAgainst', xv));
    lines.push(say(L, r.yes ? 'allyYes' : 'allyNo', moment(r, L, b, E, a, { who: lordName(a) })));
  }
  return { lines: stage(lines, r.k === 'offer' || r.to === game.s.player ? [L] : [E]), met };
}
/** The two lords as they swear, if they have a past to speak of: { lines } or null. */
export function oathTalk(r, f) {
  const o = r.by === f ? r.to : r.by, me = lordOf(f), L = lordOf(o);
  const lines = meet(me, L, 'oath', moment(r, me, f, L, o), moment(r, L, o, me, f), false);
  return lines && { lines: stage([tell(`The wine is poured, and the oath is written. ${nameOf(me)} and ${nameOf(L)} have met to swear an alliance.`, me, L), ...lines], [me]) };
}
/** One breaks the alliance, the other hears of it: two lines for the card. */
export function breakWords(r) {
  const a = lordOf(r.by), b = lordOf(r.to), xa = moment(r, a, r.by, b, r.to), xb = moment(r, b, r.to, a, r.by);
  return meet(a, b, 'break', xa, xb) || [say(a, 'allyEnd', xa), say(b, 'allyHurt', xb)].filter(Boolean);
}
/** The lord who was asked gives his yes to the envoy (`r.to`, a player who accepted an offer): for the card. */
export const swornWords = (r) => { const L = lordOf(r.to), E = r.gen || lordOf(r.by); return [say(L, 'allyYes', moment(r, L, r.to, E, r.by, { who: lordName(r.by) }))].filter(Boolean); };
/** And his no, for the card of a player who watched the rest of the scene on this device. */
export const refusedWords = (r) => { const L = lordOf(r.to), E = r.gen || lordOf(r.by); return [say(L, 'allyNo', moment(r, L, r.to, E, r.by, { who: lordName(r.by) }))].filter(Boolean); };
/**
 * What the listening lord's own adviser makes of an offer, by what the map says of it: { A: the adviser, yes, text }, or
 * null. A dull one may well read it the wrong way round (js/adviser.js).
 */
export function counsel(r) {
  const f = r.to, A = adviserOf(f), is = new Set(r.m?.is);
  if (!A || game.isRuler(A.id)) return null;
  const good = (is.has('foe') ? 2 : 0) + (is.has('near') ? 1 : 0) + (is.has('strong') ? 1 : 0) + (r.item || r.gold ? 0.5 : 0) - (is.has('lead') ? 2 : 0) - (is.has('broke') ? 2 : 0) - (is.has('bad') ? 0.5 : 0);
  // (Warlords: the same judgment a computer's lord would make in this seat, js/envoys.js gains)
  const worth = game.s.lords ? 0.5 + (0.3 + gains(game, f, r.by).reduce((n, x) => n + x.v, 0) - (is.has('broke') ? 0.2 : 0) - 0.33) : 0.5 + (good - 0.9) * 0.12;
  const yes = reads(A, clamp(worth, 0.05, 0.95), `offer|${r.by}`) >= 0.5;
  return { A, yes, text: say(A.id, yes ? 'allyFor' : 'allyAgainst', moment(r, A.id, f, lordOf(r.by), r.by))?.[1] || '' };
}

// 斬使 A messenger who came with an offer is put to death (js/envoys.js `slay`). `w`: the offer { by, to, gen, gold, item, m }.
const dead = (w, id, f, vs, other, who) => { const x = moment(w, id, f, vs, other, { is: only(w.m, w.gold && 'gold', w.item && 'treasure'), who }); x.holes.envoy = nameOf(w.gen); return x; };
/** The adviser's word against it, for the card that asks: { A, text } or null. */
export function slayCounsel(w) {
  const f = w.to, A = adviserOf(f);
  return A && !game.isRuler(A.id) ? { A, text: say(A.id, 'slayWarn', dead(w, A.id, f, w.gen, w.by))?.[1] || '' } : null;
}
/** The order in the hall, and the last words. */
export function slayTalk(w) {
  const E = w.gen, L = lordOf(w.to), e = nameOf(E), a = lordName(w.by), b = nameOf(L);
  return stage([tell(pick([
    // (兩國交兵，不斬來使: the rule that is about to be broken, in the old words)
    `兩國交兵，不斬來使: when two states are at war, the messenger is not killed. ${e} came from ${a} with an offer of peace, and no sword. The hall falls silent.`,
    `兩國交兵，不斬來使: when two states are at war, the messenger is not killed. Everybody in the hall knows the old rule, and ${b} is about to break it.`,
    `兩國交兵，不斬來使, somebody says aloud: when two states are at war, the messenger is not killed. ${e} is still waiting for an answer to take home to ${a}.`,
  ]), L, E), say(L, 'slayOrder', dead(w, L, w.to, E, w.by)), say(E, 'slayWord', dead(w, E, w.by, L, w.to))], [L]);
}
/** The lord who sent him learns of it. */
export function slainTalk(r) {
  const L = lordOf(r.by), K = lordOf(r.to), e = nameOf(r.gen), k = nameOf(K);
  return L ? stage([tell(pick([
    `A horse comes home without its rider. ${e} went to ${k} with an offer of alliance, and ${k} had ${e} put to death.`,
    `There is no answer from ${k}, only news. ${e}, who carried the offer of alliance, has been put to death.`,
    `A merchant from the other side of the border asks to be heard. ${k} has put ${e} to death, he says, before the whole hall.`,
  ]), L, null), say(L, 'slayHear', dead(r, L, r.by, K, r.to))], [L]) : [];
}
