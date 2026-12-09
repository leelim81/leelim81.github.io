// City roles and the two resources, gold and food. Pure rules: nothing here changes game state.
//
// Every city has a role that sets what it is good for. Farms (0-5) grow food, markets (0-5) earn gold, and the
// role's recruit rate says how fast officers resting there get their men back. A scenario city may set `role`,
// `farm` and `market`; otherwise they follow from its kind and size.
export const ROLES = {
  metro: { zh: '都', name: 'Great city', farm: 3, market: 3, recruit: 0.5, desc: 'Rich and populous: good at everything.' },
  city: { zh: '城', name: 'City', farm: 2, market: 2, recruit: 0.4, desc: 'A walled county seat.' },
  market: { zh: '市', name: 'Market town', farm: 1, market: 4, recruit: 0.35, desc: 'Trade roads meet here: your best source of gold, and searches turn up more treasure.' },
  granary: { zh: '倉', name: 'Granary', farm: 5, market: 0, recruit: 0.25, desc: 'Great grain stores that feed whole armies.' },
  farm: { zh: '農', name: 'Farmland', farm: 4, market: 1, recruit: 0.35, desc: 'River fields with a steady harvest.' },
  barracks: { zh: '兵', name: 'Garrison town', farm: 2, market: 1, recruit: 0.6, desc: 'Armies rested here are back at strength soonest, and drill teaches more.' },
  gate: { zh: '關', name: 'Fortress pass', farm: 0, market: 0, recruit: 0.25, desc: 'Strong walls, but nothing grows here and few live here.' },
  ford: { zh: '津', name: 'River ford', farm: 1, market: 2, recruit: 0.2, desc: 'Ferry tolls, and the only crossing for miles.' },
  camp: { zh: '營', name: 'War camp', farm: 2, market: 0, recruit: 0.3, desc: 'An army camp in the field.' },
  village: { zh: '村', name: 'Village', farm: 2, market: 1, recruit: 0.25, desc: 'A small town.' },
  port: { zh: '港', name: 'Fleet harbour', farm: 1, market: 1, recruit: 0.4, desc: 'Moorings for a war fleet on the river. Battles nearby are fought by the ships.' },
};
export const roleId = (c) => (ROLES[c.role] ? c.role : c.kind === 'gate' ? 'gate' : c.kind === 'camp' ? 'camp' : c.size === 3 ? 'metro' : c.size === 2 ? 'city' : 'village');
export const roleOf = (c) => ROLES[roleId(c)];
// starting levels for a city's state
export const cityStart = (c) => ({ farm: c.farm ?? roleOf(c).farm, market: c.market ?? roleOf(c).market });
// how far a city can be developed: two levels past what its role starts with
export const devCap = (c, k) => Math.min(5, roleOf(c)[k] + 2);

export const FOOD_BASE = 4, FOOD_PER_FARM = 7;
export const GOLD_BASE = 2, GOLD_PER_MARKET = 6, CAPITAL_GOLD = 8, CAPITAL_RECRUIT = 0.1;
export const foodOf = (cs) => FOOD_BASE + FOOD_PER_FARM * (cs.farm || 0);
export const goldOf = (cs, capital) => GOLD_BASE + GOLD_PER_MARKET * (cs.market || 0) + (capital ? CAPITAL_GOLD : 0);
export const recruitOf = (c, capital) => roleOf(c).recruit + (capital ? CAPITAL_RECRUIT : 0);

// Soldiers eat: this much food each per week in a city, twice as much on the march.
export const UPKEEP = 0.15, FIELD_UPKEEP = 2;
// With the granaries empty no replacements come and this share of every army walks away each week.
export const HUNGER_DESERT = 0.08;
// A city with no road home through friendly ground: no replacements, no yield, and its garrison dwindles.
export const CUT_DESERT = 0.1;

export const buildCost = (kind, lv) => (kind === 'fort' ? 20 : 30) + 15 * lv;
export const CONSCRIPT_GOLD = 2; // gold per soldier raised at once
export const LEVY_SHARE = 0.5; // one levy fills this share of each officer's missing men
export const REWARD_GOLD = 40, BANQUET_GOLD = 50;
export const TRADE = { buy: { gold: -30, food: 40 }, sell: { gold: 15, food: -40 } };
export const START_RES = { gold: 100, food: 200 };
// What the victor carries off from a captured city.
export const plunder = (c, cs) => ({ gold: 10 + 10 * (cs.market || 0), food: (roleId(c) === 'granary' ? 30 : 10) * (cs.farm || 0) });
// An army that is starving, or holding a city that is cut off, fights with less heart.
export const HUNGER_MORALE = 0.12, HUNGER_POWER = 0.9;
