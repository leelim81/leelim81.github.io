// The player's profile: what outlasts a single game (docs/STORY_ENGINE.md §4.1).
// Stored under localStorage 'rtk.profile', next to 'rtk.progress':
//   { v: 1, memory: { flag: { path, chapter, at } }, deeds: { officer: [text] },
//     annals: { path: [text] }, talks: { talkId: 'seen' | 'missed' }, lines: { talkId: [[who, text], ...] } }
// Works without localStorage (node tools, private browsing): it then lives in memory only.
const KEY = 'rtk.profile';
let cache = null;
const store = () => { try { return globalThis.localStorage || null; } catch (e) { return null; } };

function blank() {
  return { v: 1, memory: {}, deeds: {}, annals: {}, talks: {}, lines: {}, from: {} };
}

export function profile() {
  if (cache) return cache;
  let p = null;
  try { p = JSON.parse(store()?.getItem(KEY) || 'null'); } catch (e) { p = null; }
  cache = { ...blank(), ...(p && typeof p === 'object' ? p : {}) };
  for (const k of ['memory', 'deeds', 'annals', 'talks', 'lines', 'from']) if (!cache[k] || typeof cache[k] !== 'object') cache[k] = {};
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
  if (n) saveProfile();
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
export function addAnnal(path, text, year) {
  if (year && !/^\d/.test(text)) text = `${year}. ${text}`;
  const a = (profile().annals[path || 'free'] ||= []);
  if (a[a.length - 1] === text) return; // the same sentence twice in a row is a replay, not history
  a.push(text);
  saveProfile();
}
export const annalsOf = (path) => profile().annals[path] || [];

// Night Talks: a seen talk keeps its lines so the gallery can replay it; a missed one keeps only its first line.
export function markTalk(id, state, lines, pair, path) {
  const p = profile();
  p.from[`talk|${id}`] = path || null;
  if (p.talks[id] === 'seen' && state === 'missed') return; // seen once, seen for good
  p.talks[id] = state;
  if (lines) p.lines[id] = { pair: pair || [], lines: state === 'seen' ? lines : lines.slice(0, 2) };
  saveProfile();
}

// "Forget this path": clears a path's memory flags, annals, and the deeds and talks earned on it.
export function forgetPath(path) {
  const p = profile();
  for (const [k, m] of Object.entries(p.memory)) if (m.path === path) delete p.memory[k];
  delete p.annals[path];
  for (const [k, v] of Object.entries(p.from)) {
    if (v !== path) continue;
    const [kind, a, ...rest] = k.split('|');
    if (kind === 'deed') { p.deeds[a] = (p.deeds[a] || []).filter((t) => t !== rest.join('|')); if (!p.deeds[a].length) delete p.deeds[a]; }
    else if (kind === 'talk') { delete p.talks[a]; delete p.lines[a]; }
    delete p.from[k];
  }
  saveProfile();
}
