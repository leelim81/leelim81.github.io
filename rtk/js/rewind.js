// A step back after a defeat. A chapter lost in its fourteenth week used to begin again at week 1; now the defeat
// screen also offers a quiet moment two or more weeks before the end.
//
// The game keeps the first quiet moment of every second week (js/app.js frame(): nothing being told or fought) under
// localStorage 'rtk.back': seven of them, close together near the present and further apart behind it, so that week 39
// can still reach week 10. They belong to one run of one chapter (`run`, written into the game itself, so a saved game
// keeps its own). Lost again in the same weeks, the next offer reaches further back, each time about twice as far: a
// run already lost by week 30 is not saved by going back to 37, and then to 35. The menu lists every moment kept.
// The chapter's memories (js/profile.js) are part of the moment: what the lost weeks wrote is unwritten.
import { profile, saveProfile } from './profile.js';

const KEY = 'rtk.back', TRIED = 'rtk.back.tried', KEEP = 7, STEP = 2, SAME = 4;
let cache = null, tried = null;
const store = () => { try { return globalThis.localStorage || null; } catch (e) { return null; } };
const read = () => { if (!cache) { try { cache = JSON.parse(store()?.getItem(KEY) || '[]'); } catch (e) { cache = []; } if (!Array.isArray(cache)) cache = []; } return cache; };
const write = (list) => {
  cache = list;
  // (a full device: fewer moments, and in the end none; the game itself is saved elsewhere)
  for (let n = list.length; n >= 0; n--) { try { store()?.setItem(KEY, JSON.stringify(list.slice(-n || list.length))); return; } catch (e) { if (!n) return; } }
};
// what was tried in this run: { run, list: [{ from, to }] } (weeks)
const tries = (run) => { if (!tried) { try { tried = JSON.parse(store()?.getItem(TRIED) || 'null'); } catch (e) { tried = null; } } return tried?.run === run ? tried.list : []; };
// Too many moments: the one that is missed least goes, a short gap a long time ago (never the first or the last two).
const thin = (list) => {
  while (list.length > KEEP) {
    const now = list[list.length - 1].week;
    let at = 1, least = Infinity;
    for (let i = 1; i < list.length - 2; i++) { const v = (list[i + 1].week - list[i - 1].week) / (now - list[i].week + 1); if (v < least) { least = v; at = i; } }
    list.splice(at, 1);
  }
  return list;
};
const memories = (chapter) => Object.fromEntries(Object.entries(profile().memory).filter(([, m]) => m.chapter === chapter));

/** Keep this moment, if it is the first of a new second week. `s` is the game, `json` the same game written out. */
export function keepMoment(s, json) {
  if (!s?.scenario || s.lords || s.over || !json) return false;
  const run = (s.run ||= Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36));
  let list = read().filter((m) => m.run === run && m.week <= s.week); // (an older save of the same run was loaded: its later weeks never were)
  const last = list[list.length - 1];
  if (last && s.week - last.week < STEP) return false;
  // (the first moment of a run was written out before it had a name)
  const o = json.includes(run) ? json : JSON.stringify({ ...JSON.parse(json), run });
  write(thin([...list, { run, week: s.week, json: o, mem: memories(s.scenario) }]));
  return true;
}

const open = (s) => (s?.run ? read().filter((m) => m.run === s.run && m.week > 1 && m.week <= s.week - STEP) : []);
/** The week a lost game can go back to, or null: the latest moment at least two weeks old, or further back if these
 *  weeks were tried before. */
export function backWeek(s) {
  const list = open(s);
  if (!list.length) return null;
  const need = tries(s.run).filter((t) => Math.abs(t.from - s.week) <= SAME).reduce((n, t) => Math.max(n, 2 * (t.from - t.to) + 1), STEP);
  return ([...list].reverse().find((m) => m.week <= s.week - need) || list[0]).week;
}
/** Every moment there is, latest first, with what stood then: [{ week, cities, men }] (the game's menu lists them). */
export function moments(s) {
  return open(s).reverse().map((m) => {
    let g; try { g = JSON.parse(m.json); } catch (e) { return null; }
    return { week: m.week, cities: Object.values(g.cities || {}).filter((c) => c.owner === g.player).length, men: Object.values(g.gens || {}).filter((o) => o.faction === g.player && o.status === 'active').reduce((n, o) => n + (o.troops || 0), 0) };
  }).filter(Boolean);
}

/** Take that moment up again: the game as it was written, with the chapter's memories as they were. */
export function takeBack(s, week) {
  const list = read(), m = list.find((x) => x.run === s?.run && x.week === week);
  if (!m) return null;
  tried = { run: s.run, list: [...tries(s.run), { from: s.week, to: week }].slice(-8) };
  try { store()?.setItem(TRIED, JSON.stringify(tried)); } catch (e) { /* no room: this sitting remembers */ }
  write(list.filter((x) => x.run === s.run && x.week <= week));
  const mem = profile().memory;
  for (const [k, v] of Object.entries(mem)) if (v.chapter === s.scenario) delete mem[k];
  Object.assign(mem, m.mem);
  saveProfile();
  return m.json;
}
/** For tests: forget the copy in memory. */
export function resetMoments() { cache = null; tried = null; }
