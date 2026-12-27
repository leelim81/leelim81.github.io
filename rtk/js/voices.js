// Who says what, and when (docs/VOICES.md). The words are in content/voices: every officer's own, what each of the eight
// natures says when an officer has nothing of his own for the moment, and what two with a history say to each other.
//   voice(gen, moment, x)          one line, or null: the English (its Chinese goes to js/lang.js with it)
//   exchange(a, b, moment, xa, xb) two or three lines between two officers, or null
// `x` is the moment: { lord, ruler, vs, vslord, with(id), there(id), fear, year, is: Set, alone, local, holes: { foe, lord, … } }.
// A line that fits this very moment comes first, then his own, then his nature's; and nothing is said again until the
// rest has been. What was said is remembered between visits.
import { parseLine, holds, weight, COURT } from './voicecore.js';
import { nature } from './persona.js';
import { spoke } from './lang.js';
import { inWords } from './itemname.js';

let V = null, loading = null;
export const loadVoices = () => (loading ||= import('../content/voices/index.js').then((m) => (V = m)).catch((e) => { loading = null; console.warn('voices', e); }));
export const voicesReady = () => !!V;
/** Before a panel or a scene that wants the words: at once when they are here, else when they come, or after `ms` without them. */
export const voicesSoon = (ms = 3000) => (V ? Promise.resolve() : Promise.race([loadVoices(), new Promise((r) => setTimeout(r, ms))]));
/** For the tests: the words from elsewhere. */
export const useVoices = (m) => { V = m; last.clear(); clock = 0; };

// ───────── what has been said ─────────
const KEY = 'rtk.said', KEEP = 700;
const last = new Map(); // a line's mark → when it was last said
let clock = 0, saving = 0;
const mark = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const marks = new Map();
const markOf = (raw) => { let m = marks.get(raw); if (!m) marks.set(raw, (m = mark(raw))); return m; };
try { for (const m of (localStorage.getItem(KEY) || '').split(' ')) if (m) last.set(m, ++clock); } catch (e) { /* private window */ }
const age = (raw) => { const t = last.get(markOf(raw)); return t === undefined ? Infinity : clock - t; };
function heard(raw) {
  const m = markOf(raw);
  last.delete(m); last.set(m, ++clock);
  if (last.size > KEEP * 1.5) for (const k of [...last.keys()].slice(0, last.size - KEEP)) last.delete(k);
  clearTimeout(saving);
  saving = setTimeout(() => { try { localStorage.setItem(KEY, [...last.keys()].slice(-KEEP).join(' ')); } catch (e) { /* private window */ } }, 1500);
  saving?.unref?.();
}

// ───────── choosing ─────────
// (its own dice: in a battle on two devices Math.random is loaded with the same seed on both, and what is said there
// depends on what each player has heard before)
let seed = (Date.now() * 2654435761) >>> 0;
const dice = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Words said to one's own men: an officer with none left does not say them.
const TO_MEN = /\b(?:men|guards|everyone|together|lads|ranks|line|lines|all of you|cut (?:them|him) down)\b/i;
const TO_LORD = /\b(?:my lord|my liege|our lord)\b/i; // (and a lord has no lord, unless they kneel to a new one)
const ALONE = new Set(['start', 'idle', 'winning', 'losing']);
const FRESH = { own: 45, moment: 30, nature: 90 }; // lines said since, before one may come back ahead of a new one
const filled = (p, x) => (p.en.match(/\{\w+\}/g) || []).every((h) => x.holes?.[h.slice(1, -1)]);
function best(list, x, kind, out, more = 0) {
  for (const raw of list || []) {
    const p = parseLine(raw);
    if (!holds(p.cond, x) || !filled(p, x) || (x.alone && TO_MEN.test(p.en)) || (out.lord && TO_LORD.test(p.en))) continue;
    const w = weight(p.cond) + more, a = age(raw), own = kind === 'own';
    const fresh = a > (own ? (w ? FRESH.moment : FRESH.own) : FRESH.nature);
    const score = !fresh ? Math.min(a, 90) / 3 : own ? (w ? 100 + w * 4 : 80) + dice() * 14 : (w ? 56 : 50) + dice() * 28;
    if (!out.raw || score > out.score) { out.raw = raw; out.score = score; out.p = p; out.own = own; out.w = w; out.fresh = fresh; }
  }
}
function find(g, ctx, x, only) {
  const out = { lord: x.ruler && !COURT.has(ctx) };
  if (!V || !g) return out;
  // (a chapter's own words for its officers, `banter` in content/scenarios: to this foe, then to anyone)
  const L = x.local?.[g.id];
  if (L) { best(L.vs?.[x.vs]?.[ctx], x, 'own', out, 9); best(L[ctx], x, 'own', out, 2); }
  best(V.OWN[g.id]?.[ctx], x, 'own', out);
  if (only !== 'own') best((V.BATTLE[ctx] || V.AFFAIRS[ctx])?.[nature(g)], x, 'nature', out);
  return out;
}
const fill = (s, holes) => (holes?.item ? inWords(s, holes.item) : s).replace(/\{(\w+)\}/g, (_, h) => holes?.[h] ?? '');
function utter(raw, p, x) {
  heard(raw);
  const en = fill(p.en, x.holes);
  spoke(en, p.zh, x.holes);
  return en;
}

/** One line of `g` for the moment, or null. `only: 'own'`: his own words or none, and none he has said of late. */
export function voice(g, ctx, x = {}, { only = null } = {}) {
  if (x.alone) {
    if (/^(?:order_|rout$)/.test(ctx)) return null;
    if (ALONE.has(ctx)) ctx = 'alone';
  }
  const f = find(g, ctx, x, only);
  if (!f.raw || (only === 'own' && !f.fresh)) return null;
  return utter(f.raw, f.p, x);
}
/** Has he words of his own, not said of late, that name this foe, this lord or this place? */
export const hasOwn = (g, ctx, x, least = 1) => { const f = find(g, ctx, x, 'own'); return !!f.raw && f.fresh && f.w >= least; };

/** Two officers speak to each other: [{ by: 0 | 1, text }], 0 being `a`; or null. */
export function exchange(a, b, moment, xa = {}, xb = {}, { natures = false, directed = false } = {}) {
  if (!V || !a || !b) return null; // (directed: only words written for `a` speaking first: the envoy at the other's door)
  const G = [a, b], X = [xa, xb];
  let got = null;
  for (const e of V.PAIRS) {
    if (e[1] !== moment) continue;
    const s = e[0] === `${a.id}>${b.id}` ? 0 : !directed && e[0] === `${b.id}>${a.id}` ? 1 : -1;
    if (s < 0) continue;
    const ls = e.slice(2), p = parseLine(ls[0]), n = age(ls[0]);
    if (n < 60 || !holds(p.cond, X[s]) || !ls.every((l, i) => { const q = X[i % 2 ? 1 - s : s]; return filled(parseLine(l), q) && !(q.ruler && TO_LORD.test(parseLine(l).en)); })) continue;
    const score = weight(p.cond) * 10 + dice() * 10;
    if (!got || score > got.score) got = { s, ls, score };
  }
  if (!got && natures) {
    const s = dice() < 0.5 ? 0 : 1, ls = (V.AFFAIRS.exchange?.[`${nature(G[s])}>${nature(G[1 - s])}`] || []).filter((l) => age(l[0]) > 120);
    if (ls.length) got = { s, ls: ls[Math.floor(dice() * ls.length)] };
  }
  return got && got.ls.map((l, i) => { const by = i % 2 ? 1 - got.s : got.s; return { by, text: utter(l, parseLine(l), X[by]) }; });
}
