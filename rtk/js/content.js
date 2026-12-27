// Active content registry. Every module reads factions/cities/roads/officers through C so a
// scenario (Chronicle chapter) or the full Conquest map can be swapped in at runtime.
import * as FULL from './data.js';
import { LESSER, FAMED } from '../content/treasures.js';
import { CAST } from '../content/cast.js';
import { WANDER } from '../content/wanderers.js';
import { langChapter } from './lang.js';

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
  region: null, // a game of Warlords on part of the map: { lon: [w, e], lat: [s, n] } (js/warmap.js lordsMap)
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
  langChapter(null);
  replace(C.FACTIONS, FULL.FACTIONS);
  replace(C.CITIES, FULL.CITIES);
  replace(C.ROADS, FULL.ROADS);
  replace(C.GENERALS, FULL.GENERALS.concat(Object.entries(WANDER).map(([id, [city, lv]]) => ({ ...CAST[id], faction: null, city, lv }))));
  replace(C.ITEMS, [...FULL.ITEMS, ...FAMED, ...LESSER]);
  replace(C.STORY, FULL.STORY);
  replace(C.relations, {});
  C.START_YEAR = FULL.START_YEAR;
  C.scenario = null;
  C.region = null;
}

/**
 * Warlords on part of the Conquest map (js/warmap.js lordsMap): `m` is { cities, region, lords }. Only those towns,
 * the roads between them, and the officers stationed in them are in play. A ruler not at the table keeps the towns
 * of his that are on the map and plays for them as boldly as he is (js/strategy.js), though he cannot win the game; if
 * his seat is off the map he moves into the first of his towns that is on it.
 */
export function useWarlordsMap(m) {
  useConquest();
  const keep = new Set(m.cities);
  replace(C.CITIES, FULL.CITIES.filter((c) => keep.has(c.id)));
  replace(C.ROADS, FULL.ROADS.filter(([a, b]) => keep.has(a) && keep.has(b)));
  const owners = new Set(C.CITIES.map((c) => c.owner).filter(Boolean));
  const facs = {};
  for (const [id, F] of Object.entries(FULL.FACTIONS)) {
    if (!owners.has(id)) continue;
    facs[id] = m.lords.includes(id) || !F.major ? F : { ...F, major: false };
  }
  replace(C.FACTIONS, facs);
  const home = (f) => C.CITIES.find((c) => c.owner === f)?.id;
  replace(C.GENERALS, C.GENERALS.flatMap((g) => {
    if (keep.has(g.city)) return [g];
    const F = facs[g.faction];
    return F && F.ruler === g.id && home(g.faction) ? [{ ...g, city: home(g.faction) }] : [];
  }));
  C.region = m.region;
}

// Officers in a scenario may reference a base record from data.js by id (or `base`) and
// override any field; `look` is merged field by field.
export function resolveOfficer(o) {
  const b = BASE_GEN[o.base || o.id] || {};
  return { ...b, ...o, id: o.id, look: { ...(b.look || {}), ...(o.look || {}) }, special: o.special || b.special, troops: o.troops || b.troops };
}

export function useScenario(sc) {
  langChapter(sc.id);
  replace(C.FACTIONS, sc.factions);
  replace(C.CITIES, sc.cities);
  replace(C.ROADS, sc.roads);
  replace(C.GENERALS, sc.officers.map(resolveOfficer));
  replace(C.ITEMS, [...(sc.items || []).map((i) => (typeof i === 'string' ? BASE_ITEM[i] : i)).filter(Boolean), ...LESSER]);
  replace(C.STORY, sc.story || {});
  const rel = {};
  for (const [a, b, r] of sc.relations || []) {
    (rel[a] ||= {})[b] = r;
    (rel[b] ||= {})[a] = r;
  }
  replace(C.relations, rel);
  C.START_YEAR = sc.year;
  C.scenario = sc;
  C.region = null;
}

useConquest();
