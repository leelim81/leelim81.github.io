// What is said when an officer has walked out on his lord (js/defect.js): the letter he leaves behind, and the hall of the
// lord he asks for a place. Who speaks when is here; the words are in content/voices (docs/VOICES.md, "An officer who
// changes sides alone").
import { game, GEN, ITEM } from './game.js';
import { isTyrant } from './persona.js';
import { charisma } from './court.js';
import { lordOf } from './envoys.js';
import { friendAt } from './defect.js';
import { kindOf, isRare } from './finds.js';
import { adviserOf, reads } from './adviser.js';
import { nameOf, lordName, say, stage, tell } from './envoytalk.js';
import { clamp, pick } from './util.js';
import { the } from './itemname.js';

const fame = (f) => { const r = game.ledgerOf(f)?.rep; return r ? (r.dread >= 40 && r.dread > r.virtue ? 'dread' : r.virtue >= 40 && r.virtue > r.dread + 10 ? 'virtue' : null) : isTyrant(lordOf(f)) ? 'dread' : null; };
const goods = (i) => (i && ITEM[i] ? [kindOf(i), `item:${i}`, isRare(i) && 'rare'].filter(Boolean) : []); // (what kind of treasure it is, as the lines ask for it)
const serves = (x, f) => { const st = game.s.gens[x]; return !!st && ['active', 'envoy'].includes(st.status) && st.faction === f; };

/**
 * All that lies between the officer who has left and the lord he asks, written down before that lord answers (an answer
 * changes it): { id, from, to, is, why, item, friend, dead, turns, tried }. `f`: the side he asks.
 */
export function facts(id, f = game.s.gens[id].plea?.to) {
  const st = game.s.gens[id], P = st.plea || {}, G = GEN[id], is = new Set(), fr = f && friendAt(game, id, f);
  const mine = (st.items || []).filter((i) => i !== P.stole && ITEM[i]), item = P.stole || mine[0] || null;
  is.add(P.stole ? 'stole' : mine.length ? 'own' : 'bare');
  for (const k of goods(item)) is.add(k);
  if (fr) is.add('mate');
  if (st.owes === f) is.add('debt');
  if (f && GEN[lordOf(f)] && GEN[lordOf(P.from)] && charisma(GEN[lordOf(f)]) - charisma(GEN[lordOf(P.from)]) >= 6) is.add('great');
  if ((P.tried || []).length > 1) is.add('again');
  if (st.turns) is.add('turncoat');
  if (Math.max(G.war, G.lead, G.int) >= 90) is.add('able');
  if (f && fame(f)) is.add(fame(f));
  // (he gives one reason: mostly the one he left for)
  const other = ['mate', 'debt', 'great'].filter((k) => is.has(k)), why = P.why && (!other.length || Math.random() < 0.7 || ['grief', 'fall'].includes(P.why)) ? P.why : pick(other) || null;
  if (P.why) is.add(P.why);
  if (P.from && !game.s.facs[P.from]?.alive) is.add('fall'); // (known to everybody in the hall, whatever reason he gives)
  return { id, from: P.from, to: f, is: [...is], why, left: P.why, item, stole: P.stole || null, of: P.of || null, friend: fr, dead: P.dead || null, turns: st.turns || 0, tried: P.tried || [], back: st.prevFaction === f };
}
const REASON = ['unhappy', 'grief', 'fall', 'grudge', 'cruel', 'great', 'mate', 'debt'];
const time = () => ({ year: game.s.year });
const season = () => game.date().season.toLowerCase();
// the moment as he sees it: the lord he left behind him, the lord he asks before him
const his = (m, is = m.is) => ({
  ...time(), lord: lordOf(m.from) || null, ruler: false, vs: m.to ? lordOf(m.to) : null, vslord: m.to ? lordOf(m.to) : null, is: new Set([...is, season()]),
  with: (x) => x !== m.id && serves(x, m.from), there: (x) => x !== lordOf(m.to) && serves(x, m.to),
  holes: { who: m.to && nameOf(lordOf(m.to)), lord: lordName(m.from), item: m.item && ITEM[m.item]?.name, dead: m.dead && nameOf(m.dead), friend: m.friend && nameOf(m.friend) },
});
// and as somebody of the side he asks (or of the side he left) sees it
const ours = (m, id, f) => ({
  ...time(), lord: lordOf(f) || null, ruler: lordOf(f) === id, vs: m.id, vslord: lordOf(m.from) || null, is: new Set([...m.is, season()]),
  with: (x) => x !== id && x !== m.id && serves(x, f), there: (x) => x !== m.id && serves(x, m.from),
  holes: { who: nameOf(m.id), lord: lordName(f), their: lordName(m.from), item: m.item && ITEM[m.item]?.name, dead: m.dead && nameOf(m.dead), friend: m.friend && nameOf(m.friend) },
});

/** He is gone, from the side of the player who listens: { lines } for a scene. `d`: the news of js/defect.js. */
export function leaveTalk(d) {
  const T = nameOf(d.id), L = lordOf(d.faction), it = d.stole && ITEM[d.stole]?.name, m = { id: d.id, from: d.faction, to: null, is: [d.stole ? 'stole' : 'bare', d.why, ...goods(d.stole)].filter(Boolean), item: d.stole, dead: d.dead };
  const at = d.of && d.of !== L && serves(d.of, d.faction) ? d.of : null; // (whose treasure it was)
  const lines = [
    tell(d.why === 'grief' && d.dead ? `${T} has left your service, because of the death of ${nameOf(d.dead)}. There is a letter on the table.`
      : it ? `${T} left in the night, and took ${the(it)} as well. There is a letter on the table.`
        : pick([`${T} left your service in the night. There is a letter on the table.`, `The room of ${T} is empty this morning, and the horse is gone. There is a letter on the table.`]), d.id, L),
    say(d.id, 'leave', his(m, m.is)),
    say(at || L, 'robbed', ours(m, at || L, d.faction)),
  ];
  return stage(lines, [L, at]);
}

/** He stands before the lord of side `m.to`, and waits for an answer: the lines of the scene. */
export function pleaTalk(m) {
  const T = nameOf(m.id), a = lordName(m.from), L = lordOf(m.to), l = nameOf(L), last = m.tried.length > 1 ? lordName(m.tried[m.tried.length - 2]) : null;
  const open = m.left === 'fall' ? `The house of ${a} has fallen, and ${T} got away. Today ${T} stands before ${l} and asks for a place.`
    : last ? `${T} has left ${a}, and ${last} would not have ${T}. Today ${T} stands before ${l} and asks for a place.`
      : m.back ? `${T} once left ${l} for another lord. Now ${T} has left ${a} as well, and stands before ${l} again to ask for a place.`
        : m.left === 'grief' && m.dead ? `${a} had ${nameOf(m.dead)} put to death, and ${T} has left ${a}. Today ${T} stands before ${l} and asks for a place.`
          : m.stole ? `${T} has left ${a} by night. Today ${T} stands before ${l} with a long bundle, and asks for a place.`
            : pick([`${T} has left ${a}. Today ${T} stands before ${l} and asks for a place.`, `The guards bring in a rider with no banner. It is ${T}, who has left ${a} and asks ${l} for a place.`]);
  const plain = m.is.filter((k) => k === 'fall' || !REASON.includes(k));
  return stage([
    tell(open, L, m.id),
    say(m.id, 'plea', his(m, [...plain, m.why].filter(Boolean))),
    say(m.id, 'bring', his(m, plain)),
    say(L, 'hostHear', ours(m, L, m.to)),
  ], [L]);
}
/** What came of it: the lord's word, and the officer's. `how`: 'take', 'refuse', or 'execute'. */
export function verdictTalk(m, how) {
  const L = lordOf(m.to), [k1, k2] = { take: ['take', 'taken'], refuse: ['turnAway', 'sentOff'], execute: ['condemn', 'lastWord'] }[how];
  return stage([say(L, k1, ours(m, L, m.to)), say(m.id, k2, his(m))], [L]);
}
/** What the lord's own adviser makes of him: { A, yes, text }, or null. Whoever is dull may see it the wrong way round (js/adviser.js). */
export function guestCounsel(m) {
  const A = adviserOf(m.to), P = game.s.gens[m.id].plea, G = GEN[m.id];
  if (!A || game.isRuler(A.id)) return null;
  const worth = 0.62 + clamp((Math.max(G.war, G.lead, G.int) - 78) / 90, -0.15, 0.2) - (P?.false ? 0.45 : 0) - Math.min(0.2, m.turns * 0.08) + (m.friend ? 0.1 : 0);
  const p = reads(A, clamp(worth, 0.05, 0.95), ['guest', m.id].join('|')), yes = p >= 0.5;
  return { A, p, yes, text: say(A.id, yes ? 'guestFor' : 'guestAgainst', ours(m, A.id, m.to))?.[1] || '' };
}
