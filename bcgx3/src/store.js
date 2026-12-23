// Progress lives in this browser only. Nothing is sent anywhere. Each site has its own key.
import { CONTENT } from "./content.js";

const KEY = `${CONTENT.site.slug}.v1`;
const LENGTHS = CONTENT.site.lengths.map(([m]) => m);

const blank = () => ({
  cases: {}, // id -> { runs: [{ at, mode, minutes, coverage, seconds, calc, moves, ratings }] }
  current: null, // an unfinished case run
  lessons: {}, // id -> time it was marked as read
  probes: {}, // id -> { box, seen }
  numbers: {}, // id -> { ok, tries }
  bugs: {}, // id -> { best, of }
  sprints: {}, // id -> time it was marked as done
  sheets: {}, // id -> { best, of }: worked exercises
  videos: {}, // id -> time it was marked as watched
  rounds: { probes: 0, numbers: 0 }, // finished drill rounds
  stories: {}, // id -> text
  days: {}, // YYYY-MM-DD -> things finished that day
  settings: { minutes: LENGTHS[0], date: "", speak: false, theme: "system" },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const data = JSON.parse(raw);
    const base = blank();
    return { ...base, ...data, rounds: { ...base.rounds, ...(data.rounds || {}) }, settings: { ...base.settings, ...(data.settings || {}) } };
  } catch {
    return blank();
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full disk: the session still works, it does not persist.
  }
}

export function reset() {
  Object.assign(state, blank());
  save();
}

export function exportData() {
  return JSON.stringify(state, null, 1);
}

export function importData(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || !data.settings) throw new Error("This is not a progress file from this site.");
  const base = blank();
  Object.assign(state, base, data, { rounds: { ...base.rounds, ...(data.rounds || {}) }, settings: { ...base.settings, ...data.settings } });
  save();
}

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Count one finished piece of practice for today.
export function markDay() {
  const k = dayKey();
  state.days[k] = (state.days[k] || 0) + 1;
  save();
}

// Whole days from today to an ISO date. Null when no date is set.
export function daysUntil(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

export function bestRun(id, mode = null) {
  const runs = (state.cases[id]?.runs || []).filter((r) => !mode || r.mode === mode);
  return runs.reduce((best, r) => (!best || r.coverage > best.coverage ? r : best), null);
}

export function probeKnown(id) {
  return (state.probes[id]?.box || 0) >= 2;
}
