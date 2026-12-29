// The player's profile: what outlasts a single game (docs/STORY_ENGINE.md §4.1).
// Stored under localStorage 'rtk.profile', next to 'rtk.progress':
//   { v: 1, memory: { flag: { path, chapter, at } }, deeds: { officer: [text] },
//     annals: { path: [{ t: text, c: chapter id, n: chapter number }] }, talks: { talkId: 'seen' | 'missed' }, lines: { talkId: [[who, text], ...] },
//     met: { officer: 1 }, awake: { officer: 1 },   (the Hall of Heroes, js/hall.js, and the Versus roster)
//     seals: { chapter: { win, swift, whole, hard: when, best: weeks } }, vets: { path: { officer: { chapter: 1 } } },
//     relics: { path: { item: chapter number } }, fame: { path: { chapter: { virtue, dread } } } (the name it ended with),
//     badges: { id: when }, tally: { what: how many }, losses: { chapter: n },
//     bag: [ids last taken], settled: 1 }           (the career: js/career.js)
// Works without localStorage (node tools, private browsing): it then lives in memory only.
import { newNames } from './repute.js';

const KEY = 'rtk.profile';
let cache = null;
const store = () => { try { return globalThis.localStorage || null; } catch (e) { return null; } };

function blank() {
  return { v: 1, memory: {}, deeds: {}, annals: {}, talks: {}, lines: {}, from: {}, met: {}, awake: {}, seals: {}, vets: {}, relics: {}, fame: {}, badges: {}, tally: {}, losses: {}, bag: [] };
}

export function profile() {
  if (cache) return cache;
  let p = null;
  try { p = JSON.parse(newNames(store()?.getItem(KEY) || 'null')); } catch (e) { p = null; }
  cache = { ...blank(), ...(p && typeof p === 'object' ? p : {}) };
  for (const k of Object.keys(blank()).filter((x) => x !== 'v')) if (!cache[k] || typeof cache[k] !== 'object') cache[k] = {};
  return cache;
}
export function saveProfile() {
  try { store()?.setItem(KEY, JSON.stringify(profile())); } catch (e) { /* storage full or blocked: keep it in memory */ }
}
// For tests: forget the cached copy (and optionally start blank).
export function resetProfile(blankIt = false) {
  cache = blankIt ? blank() : null;
  if (blankIt) saveProfile();
}

export function remember(flag, path, chapter) {
  profile().memory[flag] = { path: path || null, chapter: chapter || null, at: Date.now() };
  saveProfile();
}
export const recalls = (flag) => profile().memory[flag] || null;
// A replay of a chapter overwrites its own memory flags: the latest run is the one later chapters remember.
export function forgetChapter(chapter) {
  const p = profile();
  let n = 0;
  for (const [k, m] of Object.entries(p.memory)) if (m.chapter === chapter) { delete p.memory[k]; n++; }
  let lines = 0; // (its Annals too: the book tells how a chapter went once, not once for every try)
  for (const [k, l] of Object.entries(p.annals)) { p.annals[k] = l.filter((x) => x.c !== chapter); lines += l.length - p.annals[k].length; }
  if (n || lines) saveProfile();
  return n;
}

// `from` remembers which path earned a deed or a talk, so "Forget this path" can take it back.
export function addDeed(officer, text, path) {
  const p = profile();
  const d = (p.deeds[officer] ||= []);
  if (d.includes(text)) return false;
  d.push(text);
  p.from[`deed|${officer}|${text}`] = path || null;
  saveProfile();
  return true;
}
export const deedsOf = (officer) => [...(profile().deeds[officer] || [])].reverse(); // newest first

// An annal is one sentence dated by year (STORY_BIBLE §6.10): "194. Cao Cao trusted the Tian letter."
// In a chapter the game writes its own lines down as well (`s.annals`), and the book holds what this run of the chapter
// says: weeks taken back (js/rewind.js), or left for an older save, are gone from it with the next line.
export function addAnnal(path, text, year, sc = null, s = null) {
  if (year && !/^\d/.test(text)) text = `${year}. ${text}`;
  const a = (profile().annals[path || 'free'] ||= []);
  if (sc?.id && s) {
    const own = (s.annals ||= a.filter((x) => x.c === sc.id).map((x) => x.t)); // (a game saved before it kept them)
    if (own[own.length - 1] === text) return;
    own.push(text);
    syncAnnals(sc, s);
    return;
  }
  if (a.length && lineOf(a[a.length - 1]) === text) return; // the same sentence twice in a row is a replay, not history
  a.push({ t: text });
  saveProfile();
}
/** The book says of this chapter what this run of it says. */
export function syncAnnals(sc, s) {
  if (!sc?.id || !s?.annals) return;
  const all = profile().annals;
  all[sc.path] = [...(all[sc.path] || []).filter((x) => x.c !== sc.id), ...s.annals.map((t) => ({ t, c: sc.id, n: sc.chapter }))];
  saveProfile();
}
const lineOf = (x) => (typeof x === 'string' ? x : x.t);
/** The lines of a path in the order of its chapters, whenever each was played (a line of no known chapter stays by the one before it). */
export function annalsOf(path) {
  let n = 0;
  return (profile().annals[path] || []).map((x, i) => ({ t: lineOf(x), n: (n = x.n ?? n), i })).sort((a, b) => a.n - b.n || a.i - b.i).map((x) => x.t);
}

// Night Talks: a seen talk keeps its lines so the gallery can replay it; a missed one keeps only its first line.
export function markTalk(id, state, lines, pair, path) {
  const p = profile();
  p.from[`talk|${id}`] = path || null;
  if (p.talks[id] === 'seen' && state === 'missed') return; // seen once, seen for good
  p.talks[id] = state;
  if (lines) p.lines[id] = { pair: pair || [], lines: state === 'seen' ? lines : lines.slice(0, 2) };
  saveProfile();
}

// "Forget this path": clears a path's memory flags, annals, and the deeds and talks earned on it, and what its
// veterans and treasures would bring into a later chapter. Seals, badges, and rank stay.
export function forgetPath(path) {
  const p = profile();
  for (const [k, m] of Object.entries(p.memory)) if (m.path === path) delete p.memory[k];
  delete p.annals[path];
  delete p.vets[path];
  delete p.relics[path];
  if (p.fame) delete p.fame[path];
  for (const [k, v] of Object.entries(p.from)) {
    if (v !== path) continue;
    const [kind, a, ...rest] = k.split('|');
    if (kind === 'deed') { p.deeds[a] = (p.deeds[a] || []).filter((t) => t !== rest.join('|')); if (!p.deeds[a].length) delete p.deeds[a]; }
    else if (kind === 'talk') { delete p.talks[a]; delete p.lines[a]; }
    delete p.from[k];
  }
  saveProfile();
}

// The Hall of Heroes: officers the player has met (the cast of every chapter begun) and the awakened forms seen
// (his own officers' awakenings, and any awakened officer on a field he fought on). Not tied to a path: forgetting
// a path does not empty the hall.
export function meet(ids) {
  const m = profile().met;
  let n = 0;
  for (const id of ids || []) if (id && !m[id]) { m[id] = 1; n++; }
  if (n) saveProfile();
  return n;
}
export function sawAwake(id) {
  const p = profile();
  if (!id || p.awake[id]) return false;
  p.awake[id] = 1;
  p.met[id] = 1;
  saveProfile();
  return true;
}
export const hasMet = (id) => !!profile().met[id];
export const hasSeenAwake = (id) => !!profile().awake[id];
