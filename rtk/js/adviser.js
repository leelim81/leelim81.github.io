// 謀 The player's adviser: whoever has the best head of the living officers in the player's service. They speak up before
// an errand to another house, a word with a captive, a march on a town, and a battle, with a forecast of how it will go.
// A battle or a siege gets an opinion in words and never a chance to win (docs/GDD.md 6.12).
// The forecast is their own reading, not the truth: the sharper the adviser, the nearer it comes and the more they can
// say. A mark beside the name (INT, and low, medium, or high) tells the player what the reading is worth.
//   reads(p, about)   what they make of a true chance `p`
//   Counsel           the box: face, mark, words, forecast
// docs/GDD.md 6.12. The words are in content/voices (advice.js, natures_advice.js), written as docs/VOICES.md says.
import { C } from './content.js';
import { game, GEN, CITY, fac } from './game.js';
import { clamp, esc } from './util.js';
import { portrait } from './portraits.js';
import { voice } from './voices.js';

/** INT from which an adviser is a medium one, and a high one. */
export const GRADE = { medium: 68, high: 85 };
export const gradeOf = (int) => (int >= GRADE.high ? 'high' : int >= GRADE.medium ? 'medium' : 'low');
const GRADE_NAME = { low: 'Low', medium: 'Medium', high: 'High' };
/** How far off a reading may be at the most, as a share of one: 3 points in a hundred at INT 94 and over, 30 at 62. */
export const slip = (int) => clamp(0.03 + (94 - int) * 0.0085, 0.03, 0.5);

/** The adviser of side `f`: { id, int, grade }. The lord judges for himself only when nobody else is there. */
export function adviserOf(f = game.s?.player, not = null) {
  const id = game.advisorFor(not, f) || (C.FACTIONS[f]?.ruler !== not && game.s?.gens[C.FACTIONS[f]?.ruler]?.status === 'active' ? C.FACTIONS[f].ruler : null);
  if (!id) return null;
  const int = Math.round(game.stats(id).int);
  return { id, int, grade: gradeOf(int) };
}

// a number from 0 to 1 that belongs to a text: the same question in the same week gets the same answer, however often
// the panel is opened, and a richer gift or another formation moves the reading the way it moves the truth
function dieOf(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Work something out by dice that fall the same way every time for the same question (so a forecast stands still). */
export function steady(about, fn) {
  const real = Math.random;
  let n = 0;
  Math.random = () => dieOf(`${game.s.week}|${about}|${n++}`);
  try { return fn(); } finally { Math.random = real; }
}
/** What adviser `A` makes of the true chance `p` of `about` (any text that names the matter). A sure thing is plain to all. */
export function reads(A, p, about) {
  if (!A || p <= 0 || p >= 1) return p;
  const u = dieOf(`${game.s.week}|${A.id}|${about}`) * 2 - 1;
  return clamp(p + Math.sign(u) * Math.abs(u) ** 0.6 * slip(A.int), 0.02, 0.98);
}
/** The moment for the words, by how it looks to them. */
export const outlook = (p) => (p >= 0.6 ? 'Good' : p >= 0.35 ? 'Even' : 'Poor');
export const tone = (p) => (p >= 0.6 ? 'good' : p >= 0.35 ? 'even' : 'bad');
const WORDS = [[0.8, 'Almost certain'], [0.6, 'Likely'], [0.4, 'An even chance'], [0.2, 'Unlikely'], [-1, 'Hardly a chance']];
/** A chance as they can put it: to the nearest five in a hundred, the nearest ten, or only a word. */
export function put(p, grade) {
  if (p >= 1) return 'Certain';
  if (p <= 0) return 'No chance';
  if (grade === 'low') return WORDS.find((w) => p >= w[0])[1];
  const n = grade === 'high' ? 5 : 10;
  return `About ${clamp(Math.round((p * 100) / n) * n, n, 100 - n)}%`;
}
/** The danger to the one who goes, in a word (a dull adviser has nothing nearer to say). */
export const danger = (p) => (p >= 0.4 ? 'High risk' : p >= 0.2 ? 'Some risk' : 'Little risk');
/** How many of the reasons for and against they can name. */
export const sees = (grade) => ({ high: 4, medium: 2, low: 1 }[grade]);

/**
 * The adviser's box in a panel. `about`: 'spy', 'ally', 'court', 'march', or 'fight'. The words are chosen once for each
 * outlook and each matter, so nothing flickers while the panel is worked with.
 */
export class Counsel {
  constructor(about, f = game.s.player) {
    this.about = about;
    this.f = f;
    this.A = adviserOf(f);
    this.said = {};
  }
  get grade() { return this.A?.grade || 'low'; }
  // (nothing is certain on a field of battle, least of all with the player in command of it)
  reads(p, key) { return reads(this.A, this.about === 'fight' || this.about === 'march' ? clamp(p, 0.03, 0.97) : p, `${this.about}|${key}`); }
  put(p) { return put(p, this.grade); }
  /** The words: p as they read it, `x`: { vs, other (side), who, city, is: [more conditions] }. */
  words(p, key, x = {}) {
    if (!this.A) return '';
    const g = GEN[this.A.id], k = `${outlook(p)}|${key}`;
    if (this.said[k]) return this.said[k];
    const s = game.s, lord = C.FACTIONS[this.f]?.ruler, vs = x.vs && GEN[x.vs] ? x.vs : null;
    const is = new Set([this.about, game.date().season.toLowerCase(), ...(x.is || [])]);
    if (this.grade === 'high') is.add('sharp');
    if (this.grade === 'low') is.add('dim');
    this.said[k] = voice(g, `adv${outlook(p)}`, {
      lord: lord || null, ruler: lord === g.id, vs, vslord: C.FACTIONS[x.other]?.ruler || null, year: s.year, is,
      with: (o) => o !== g.id && s.gens[o]?.status === 'active' && s.gens[o].faction === this.f, there: (o) => s.gens[o]?.status === 'active' && s.gens[o].faction === x.other,
      holes: { who: x.who || (vs && GEN[vs].name), lord: GEN[lord]?.name, city: CITY[x.city]?.name },
    }) || '';
    return this.said[k];
  }
  /** `odds`: html of the forecast under the words. */
  html(p, key, x = {}, odds = '') {
    if (!this.A) return '';
    const { id, int, grade } = this.A, g = GEN[id], w = this.words(p, key, x);
    return `<div class="advb g-${grade}"><i class="adv-por" style="background-image:url(${portrait(g, fac(this.f))})"></i><div class="adv-b">
      <p class="adv-h"><span>Adviser</span> <b>${esc(g.name)}</b> ${mark(int, grade)}</p>
      ${w ? `<p class="adv-say">“${esc(w)}”</p>` : ''}${odds ? `<div class="adv-odds">${odds}</div>` : ''}</div></div>`;
  }
}
/** INT and what it is worth: the mark beside an adviser's name. */
export const mark = (int, grade = gradeOf(int)) => `<span class="adv-int ${grade}">INT ${int} <i>${GRADE_NAME[grade]}</i></span>`;
