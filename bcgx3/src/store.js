// Progress lives in this browser only. Nothing is sent anywhere.

const KEY = "forty.v1";

const blank = () => ({
  cases: {}, // id -> { runs: [{ at, mode, minutes, coverage, seconds, calc, ratings }] }
  current: null, // an unfinished case run
  probes: {}, // id -> { box, seen }
  numbers: {}, // id -> { ok, tries }
  bugs: {}, // id -> { best, of }
  stories: {}, // id -> text
  settings: { minutes: 40, date: "", speak: false },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const data = JSON.parse(raw);
    const base = blank();
    return { ...base, ...data, settings: { ...base.settings, ...(data.settings || {}) } };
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
  Object.assign(state, base, data, { settings: { ...base.settings, ...data.settings } });
  save();
}

// Summaries used on several pages.
export function bestRun(id) {
  const runs = state.cases[id]?.runs || [];
  return runs.reduce((best, r) => (!best || r.coverage > best.coverage ? r : best), null);
}

export function probeKnown(id) {
  return (state.probes[id]?.box || 0) >= 2;
}
