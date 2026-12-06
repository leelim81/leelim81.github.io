// Active content registry. Every module reads factions/cities/roads/officers through C so a
// scenario (Chronicle chapter) or the full Conquest map can be swapped in at runtime.
import * as FULL from './data.js';

export const C = {
  FACTIONS: {},
  CITIES: [],
  ROADS: [],
  GENERALS: [],
  ITEMS: [],
  STORY: {},
  START_YEAR: 190,
  relations: {},
  scenario: null,
};

const BASE_GEN = Object.fromEntries(FULL.GENERALS.map((g) => [g.id, g]));
const BASE_ITEM = Object.fromEntries(FULL.ITEMS.map((i) => [i.id, i]));

function replace(target, src) {
  if (Array.isArray(target)) {
    target.length = 0;
    target.push(...src);
  } else {
    for (const k of Object.keys(target)) delete target[k];
    Object.assign(target, src);
  }
}

export function useConquest() {
  replace(C.FACTIONS, FULL.FACTIONS);
  replace(C.CITIES, FULL.CITIES);
  replace(C.ROADS, FULL.ROADS);
  replace(C.GENERALS, FULL.GENERALS);
  replace(C.ITEMS, FULL.ITEMS);
  replace(C.STORY, FULL.STORY);
  replace(C.relations, {});
  C.START_YEAR = FULL.START_YEAR;
  C.scenario = null;
}

// Officers in a scenario may reference a base record from data.js by id (or `base`) and
// override any field; `look` is merged field by field.
export function resolveOfficer(o) {
  const b = BASE_GEN[o.base || o.id] || {};
  return { ...b, ...o, id: o.id, look: { ...(b.look || {}), ...(o.look || {}) }, special: o.special || b.special, troops: o.troops || b.troops };
}

export function useScenario(sc) {
  replace(C.FACTIONS, sc.factions);
  replace(C.CITIES, sc.cities);
  replace(C.ROADS, sc.roads);
  replace(C.GENERALS, sc.officers.map(resolveOfficer));
  replace(C.ITEMS, [...(sc.items || []).map((i) => (typeof i === 'string' ? BASE_ITEM[i] : i)).filter(Boolean)]);
  replace(C.STORY, sc.story || {});
  const rel = {};
  for (const [a, b, r] of sc.relations || []) {
    (rel[a] ||= {})[b] = r;
    (rel[b] ||= {})[a] = r;
  }
  replace(C.relations, rel);
  C.START_YEAR = sc.year;
  C.scenario = sc;
}

useConquest();
