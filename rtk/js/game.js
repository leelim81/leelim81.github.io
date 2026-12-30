import { C } from './content.js';
import { addAnnal } from './profile.js';
import { bloodOf, caughtBy, sparedBy, oneMore, mourn, nameThem } from './grudge.js';
import { REP0, persuadeOdds, reaction, charisma, begs, keepsDebt, releaseRep, executeRep } from './court.js';
import { nature, bond, bondWord, closeTo, face, isTyrant, RUN } from './persona.js';
import { TROOPS, mult, genStats, maxTroops, power, manWorth, defaultLine, AWAKE_LV } from './troops.js';
import { toX, toZ } from './geo.js';
import { formMult, defaultForm, aiForm, historyDepth, habit } from './formations.js';
import { rand, chance, pick, clamp } from './util.js';
import { councilOfWar } from './strategy.js';
import { deal, tidy, leftIn, hoards, isRare, spoils, estate, lordsSearch, steal } from './finds.js';
import { fallen } from './prize.js';
import { walkOut, mayLeave, leavers, guestsGo, scatter, RATE } from './defect.js';
import { HELD } from '../content/treasures.js';
import { the } from './itemname.js';
import { noteMarch } from './warview.js';
import { marched, setback, overcome } from './setback.js';
import { settle as settleDeeds, comeHome, lordsCourt, boldness, allyOf, unswear } from './envoys.js';
import { powers, NOBODY, rankAt, restAt, swing, did, moved, isKing, TOP, RELIEF, LAW, renamed, newNames } from './repute.js';
import { roleOf, roleId, cityStart, devCap, foodOf, goldOf, recruitOf, plunder, buildCost, UPKEEP, FIELD_UPKEEP, HUNGER_DESERT, CUT_DESERT, CONSCRIPT_GOLD, LEVY_SHARE, REWARD_GOLD, BANQUET_GOLD, TRADE, START_RES, HUNGER_POWER } from './economy.js';

export const DAY_SEC = 2.0;
// Difficulty: enemyTroops scales enemy soldiers in hand-fought battles, enemyPower scales every blow the enemy
// lands in a hand-fought battle and the enemy side in auto-resolve (storyPower: the same for the story's own titled battles, if a chapter sets them apart), ai scales enemy aggression (and shortens its
// opening grace period, and sharpens its battle AI), enemyRecruit scales how fast enemy officers refill their
// ranks each week; lordEscapes (Easy) lets the player's ruler always get away from a lost battle while he has a
// city to run to (a story capture still takes him); rallies and gates are how often the villages send help and how
// many days an empty town the chapter cannot lose keeps its gates shut (see rally and gateHolds). Set via game.difficulty. Tuned with tools/campaign-battles.cjs and tools/sim-chapter.mjs.
export const DIFFICULTY = {
  easy: { enemyTroops: 0.8, enemyPower: 0.85, ai: 0.8, enemyRecruit: 0.8, lordEscapes: true, rallies: 3, gates: 14 },
  normal: { enemyTroops: 1, enemyPower: 1, ai: 1, enemyRecruit: 1, rallies: 2, gates: 10 },
  hard: { enemyTroops: 1.15, enemyPower: 1.2, ai: 1.3, enemyRecruit: 1.3, rallies: 1, gates: 5 },
};
// The setting for one chapter: a scenario can adjust any of these numbers per difficulty
// (scenario.difficulty = { hard: { enemyPower: 1.4 } }), because chapters differ in how much the map itself
// helps the player. Call after useScenario.
// `eased`: the player lost this chapter and took the offer of weaker enemies (Easy and Normal; app.js easeRow).
export const EASED = 0.9;
export function difficultyFor(name, eased = false) {
  const d = { ...(DIFFICULTY[name] || DIFFICULTY.normal), ...(C.scenario?.difficulty?.[name] || {}) };
  if (eased && name !== 'hard') for (const k of ['enemyPower', 'storyPower']) if (d[k]) d[k] *= EASED;
  return d;
}
/** How hard the enemy hits in this battle. A story's set piece (it has a title) keeps the strength its odds were measured
 *  at (`storyPower`), whatever the war on the chapter's map is set to (docs/PROGRESSION.md 2.2). */
export const foePowerOf = (d, e) => (e?.title && d?.storyPower) || (d?.enemyPower ?? 1);
export const WEEK_DAYS = 7;
export const CITY = {};
export const GEN = {};
export const ITEM = {};
export const ADJ = {};
export const ROAD_LEN = {};
// Roads that stay closed until a story flag is set: scenario road entry ['a', 'b', { lock: 'flag' }], or
// ['a', 'b', { lock: 'flag', by: 'faction' }] for a barricade that faction put up and its own armies pass.
// ['a', 'b', { shut: 'flag', by }] is the other way round: open until the flag is set (the fire cuts the river road).
// The rule for the side that holds both ends applies to `lock` only: a road the story shut stays shut.
export const ROAD_LOCK = {};
const rk = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const clear = (o) => { for (const k of Object.keys(o)) delete o[k]; };
// Rebuild lookup tables from the active content (call after useScenario/useConquest).
// officer id -> the look the chapter gave him, before the story changed it (events.js `look`)
const LOOK0 = new Map();
export function indexContent() {
  for (const o of [CITY, GEN, ITEM, ADJ, ROAD_LEN, ROAD_LOCK]) clear(o);
  LOOK0.clear();
  for (const c of C.CITIES) { CITY[c.id] = c; ADJ[c.id] = []; }
  for (const g of C.GENERALS) GEN[g.id] = g;
  for (const i of C.ITEMS) ITEM[i.id] = i;
  for (const [a, b, opt] of C.ROADS) {
    ADJ[a].push(b);
    ADJ[b].push(a);
    if (opt?.lock) ROAD_LOCK[rk(a, b)] = { flag: opt.lock, by: opt.by || null, until: opt.until || null };
    else if (opt?.shut) ROAD_LOCK[rk(a, b)] = { shut: opt.shut, by: opt.by || null };
    const A = CITY[a], B = CITY[b];
    ROAD_LEN[rk(a, b)] = Math.hypot(toX(A.lon) - toX(B.lon), toZ(A.lat) - toZ(B.lat)) * 1.08;
  }
}
indexContent();
export const roadLen = (a, b) => ROAD_LEN[rk(a, b)] || 20;
export const roadKey = rk;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const NEUTRAL_FAC = { id: 'none', name: 'Independent', zh: '野', color: '#7d6b52', color2: '#e0cfa8', major: false };
export const fac = (id) => C.FACTIONS[id] || NEUTRAL_FAC;
// siege defence per wall star, and the troop attack bonus from a week of drilling
export const WALL_DEF = 0.06, DRILL = 1.12;
const SUPPORT_W = 0.6; // in an auto-resolved battle, the weight of a supporting officer's men against the commander's own
// Auto-resolve is fitted to the real-time battle (tools/campaign-battles.cjs --out, December 2026 review): in a
// fight the officer's own prowess counts for about a third of what `power` gives it, the troop-type edge about
// half, and each wall star about 4%. With these weights auto-resolve called 79% of 720 replayed chapter battles
// the way the fight went, against 69% before.
const AUTO_OFFICER = 0.35, AUTO_TYPE = 0.3, AUTO_WALL = 0.04;
// The computer side's judgment (aiMilitary, bestColumn, aiBalks). AI_ASK: the chance a side with no boldness at all
// wants in the first fight before it marches on a held town (each point of aggression takes 0.3 off it).
// AI_BALK: the chance under which an officer it sent turns back from a fight, on Normal (times the difficulty's `ai`).
// AI_FEW: no officer of the computer side offers battle with under this share of the men he faces (his own and
// his supporters' against the enemy's), whoever sent him, if a road home is open. A fifth: 19 men against 100.
const AI_ASK = 0.6, AI_BALK = 0.15, AI_FEW = 0.2, MOP_SHARE = 0.15, MOP_MIN = 20, HANDFUL = 3, OVERRUN = 10;
const CUT_LOSS = 0.25; // an army whose road home is cut slips through the enemy's land: this share of its men does not come with it
export const GRUDGE_POWER = 1.08;
const FLOOD_DESERT = 0.15; // share of its men a garrison loses each week in a flooded city
const RALLY_AT = 0.45, RALLY_TO = 0.7, RALLY_WEEKS = 5; // see rally()
const AI_LOYAL = 70; // where the loyalty of a computer lord's officers settles in Warlords (a player's: 57 at the start, see courtWeek)
// What becomes of a beaten officer (applyResult; docs/GDD.md 10.1.2). DEATH: the chance that he dies of the fight, by his
// nature (never a lord, nor anyone the chapter's story still speaks of). LAST: with no town left to run to, the chance that he
// is taken; else he goes into hiding, in any town, until a search finds him.
const DEATH = 0.07, DARING = { fierce: 1.4, proud: 1.3, righteous: 1.2, steady: 1, kind: 0.9, cunning: 0.7, fickle: 0.6, craven: 0.4 }, LAST = 0.6;
const FIND_ITEM = 0.45, FIND_MARKET = 0.6, FIND_AGAIN = 0.2; // a search of a town with a treasure in it: the chance, at a market, and what each search in vain adds
export const GIFT = { plain: 6, rare: 10 }; // the loyalty a treasure from the treasury brings, the first time it is given out
const WHOLE_XP = 40, WHOLE_GOLD = 30; // for an officer who wins on the field without taking damage, and their lord (js/flawless.js)
const REWARD_LOYALTY = 15; // a medal's own worth, before the lord's name
const NO_ORDERS = () => ({ ok: false, msg: 'No orders left this week.' });
const NO_GOLD = (n) => ({ ok: false, msg: `Not enough gold: that costs ${n}.` });
const SAVE_PREFIX = 'rtk.save.';
// Write a saved game. On a full device the moments kept to step back to (js/rewind.js) go first: the game itself comes
// before them. False when the browser will not keep it at all (js/app.js says so).
const keep = (key, json) => {
  Game.refused = false;
  const flush = () => globalThis.desktop?.flush?.(); // (the PC app writes it to the disk at once: desktop/main.cjs)
  try { localStorage.setItem(key, json); flush(); return true; } catch (e) { /* full, or refused */ }
  try { localStorage.removeItem('rtk.back'); localStorage.setItem(key, json); flush(); return true; } catch (e) { Game.refused = true; return false; }
};

export function gearBonus(st) {
  const b = { war: 0, lead: 0, int: 0, hp: 0, speed: 0 };
  for (const id of st.items || []) {
    const it = ITEM[id];
    if (it) b[it.stat] = (b[it.stat] || 0) + it.bonus;
  }
  return b;
}

// An officer's treasures change: their health and their men keep the same share of the new limits, so that a treasure
// handed on and handed back leaves both officers as they were.
export function refit(id, st, items) {
  const g = GEN[id], hp = genStats(g, st).maxhp, men = maxTroops(g, st);
  st.items = items;
  st.bonus = gearBonus(st);
  st.hp = Math.max(1, Math.round((st.hp * genStats(g, st).maxhp) / hp));
  st.troops = Math.round(((st.troops * maxTroops(g, st)) / men) * 10) / 10;
}
// The treasures that are an officer's own in this chapter: they begin it with them, or the story gives them.
let ownFor = null, ownOf = {};
function ownGear(id) {
  if (ownFor !== C.scenario) {
    ownFor = C.scenario; ownOf = {};
    for (const o of C.scenario.officers || []) for (const i of o.items || []) (ownOf[o.id] ||= new Set()).add(i);
    const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (x.do === 'item' && x.to) (ownOf[x.to] ||= new Set()).add(x.item); Object.values(x).forEach(walk); } };
    walk(C.scenario.events);
  }
  return ownOf[id] || new Set();
}

// Warlords (js/lords.js, one to four players): what of the game belongs to the lord whose turn it is, and waits in
// their seat while the others plan (Game.sit).
// (`gifted`: the treasures they have given out once; `sought`: the towns their agents have searched, js/finds.js)
const SEAT_KEYS = ['gold', 'food', 'orders', 'hungry', 'rep', 'treasury', 'stats', 'domesticWeek', 'odds', 'lantern', 'talkWeek', 'gifted', 'sought', 'prizes'];
/** Where a game of Warlords is kept: its own slot, so it never writes over a campaign's autosave. */
export const LORDS_SLOT = 'lords';
/** The slots a game of Warlords may be saved to by hand (the Council menu's Save Game), apart from LORDS_SLOT. */
export const LORDS_SLOTS = ['lords.1', 'lords.2', 'lords.3'];
// (Warlords writes to LORDS_SLOT unless one of LORDS_SLOTS is asked for; a campaign never writes to either)
const lordsSlot = (slot) => (LORDS_SLOTS.includes(slot) ? slot : LORDS_SLOT);

class Game {
  constructor() {
    this.s = null;
    this.handlers = {};
    this.blocking = false;
    this.hooks = {};
  }
  on(ev, fn) { (this.handlers[ev] ||= []).push(fn); }
  emit(ev, ...a) { for (const fn of this.handlers[ev] || []) fn(...a); }

  // ---------- setup ----------
  newGame(player) {
    const sc = C.scenario;
    this.restoreLooks();
    this.restoreRulers();
    const s = { v: 6, scenario: sc?.id || null, player, gold: sc?.resources?.gold ?? START_RES.gold, food: sc?.resources?.food ?? START_RES.food, cut: {}, day: 0, week: 1, year: C.START_YEAR, cities: {}, gens: {}, armies: [], nextId: 1, treasury: [...(sc?.treasury || [])], over: null, overText: '', orders: 0, domesticWeek: 0, stats: { battles: 0, wins: 0, captured: 0 }, rep: { ...REP0 }, flags: {}, fired: {}, rel: {}, burning: {}, formHist: {}, choices: {}, bonds: {}, odds: {}, lantern: null, talkWeek: -99, gifted: [], sought: {} };
    for (const c of C.CITIES) s.cities[c.id] = { owner: c.owner, fort: c.fort ?? (c.size === 3 ? 2 : 1), ...cityStart(c) };
    for (const g of C.GENERALS) {
      const st = { faction: g.faction, city: g.city, status: g.status || (g.faction ? 'active' : 'hidden'), lv: g.lv, xp: 0, medals: 0, items: [...(g.items || (C.scenario ? [] : HELD[g.id]) || [])].filter((i) => ITEM[i]), type: g.troops[0], troops: 0, hp: 0, captor: null, army: null, loyalty: g.faction ? 75 + Math.floor(Math.random() * 20) : 50 };
      st.bonus = gearBonus(st);
      st.troops = maxTroops(g, st);
      st.hp = genStats(g, st).maxhp;
      s.gens[g.id] = st;
    }
    s.facs = {};
    for (const f of Object.values(C.FACTIONS)) s.facs[f.id] = { alive: true };
    this.s = s;
    RUN.bonds = s.bonds;
    this.blocking = false;
    this.pending = null;
    this.supply(true);
    deal(this); // (what there is to be found, and where: js/finds.js)
    return s;
  }

  load(json) {
    const s = typeof json === 'string' ? JSON.parse(newNames(json)) : json;
    for (const id of Object.keys(s.gens)) if (!GEN[id]) delete s.gens[id];
    for (const g of C.GENERALS) if (!s.gens[g.id]) {
      s.gens[g.id] = { faction: null, city: g.city, status: 'hidden', lv: g.lv, xp: 0, medals: 0, items: [], type: g.troops[0], troops: 10, hp: 300, loyalty: 50 };
    }
    for (const st of Object.values(s.gens)) st.bonus = gearBonus(st);
    s.flags ||= {}; s.fired ||= {}; s.rel ||= {}; s.burning ||= {}; s.formHist ||= {}; s.rep ||= { ...REP0 };
    nameThem(s); // (memories of a lord, from before they were kept lord by lord)
    for (const L of [s, ...(s.lords || [])]) if (L.rep?.dread >= TOP && !L.rep.slain) L.rep.dread = TOP - 1; // (from before the last level had its price)
    for (const L of s.lords || []) if (L.news?.length) L.news = L.news.map(renamed);
    // save version 5: story choices, run bonds, persuasion odds and the Night Talk lantern (docs/STORY_ENGINE.md)
    s.choices ||= {}; s.bonds ||= {}; s.odds ||= {}; s.lantern ??= null; s.talkWeek ??= -99;
    RUN.bonds = s.bonds;
    // what the story did to an officer's look (Xiahou Dun's eye at Xiapi) is worn again
    this.restoreLooks();
    for (const [id, ch] of Object.entries(s.looks || {})) this.wearLook(id, ch);
    // and a house whose lord has died is led by his heir (Sun Ce after Mount Xian)
    this.restoreRulers();
    for (const [f, r] of Object.entries(s.rulers || {})) this.seat(f, r.id, r.name);
    // saves from before cities had roles and the realm had gold and food
    const sc = C.scenario;
    s.gold ??= sc?.resources?.gold ?? START_RES.gold;
    s.food ??= sc?.resources?.food ?? START_RES.food;
    s.cut ||= {};
    for (const c of C.CITIES) {
      const cs = s.cities[c.id] ||= { owner: c.owner, fort: c.fort ?? (c.size === 3 ? 2 : 1) };
      const d = cityStart(c);
      cs.farm ??= d.farm; cs.market ??= d.market;
    }
    for (const id of Object.keys(s.cities)) if (!CITY[id]) delete s.cities[id];
    this.s = s;
    // an army on a road the map no longer has goes home
    for (const a of [...s.armies]) {
      if (CITY[a.path[a.i]] && ADJ[a.path[a.i]].includes(a.path[a.i + 1])) continue;
      const st = s.gens[a.gen];
      s.armies = s.armies.filter((x) => x !== a);
      if (st) { st.army = null; st.city = this.citiesOf(st.faction)[0] || null; }
    }
    for (const st of Object.values(s.gens)) if (st.city && !CITY[st.city]) st.city = this.citiesOf(st.faction)[0] || C.CITIES[0].id;
    // (saves from before December 28: a false oath, or a grief, held against a lord whose service has ended)
    for (const st of Object.values(s.gens)) if (st.status === 'active' && st.faction && !this.isHuman(st.faction)) { delete st.feign; delete st.leaving; delete st.vouched; }
    // (and from before December 29, version 5: two lords whose alliance was broken could not ask each other again for three weeks)
    if ((s.v || 0) < 6) for (const k of Object.keys(s.hold || {})) { const [a, b] = k.split('|'); delete s.cold?.[k]; delete s.cold?.[`${b}|${a}`]; }
    s.v = 6;
    this.blocking = false;
    this.pending = null;
    if (s.scenario) unswear(this);
    this.supply(true);
    for (const L of [s, ...(s.lords || [])]) { L.gifted ||= []; L.sought ||= {}; }
    if (!s.finds) deal(this, true); // (a game saved before the towns had treasures of their own)
    return s;
  }
  save(slot = 'auto') {
    if (!this.s || this.s.lordsCfg?.online) return false; // (an online game lives in its room, js/online.js)
    if (this.s.lords) {
      if (this.s.over) return false; // (a finished game of Warlords leaves nothing to continue)
      slot = lordsSlot(slot); // (Warlords keeps its games in slots of its own)
    }
    this.s.savedAt = new Date().toISOString();
    try { return keep(SAVE_PREFIX + slot, JSON.stringify(this.s)); } catch (e) { return false; }
  }
  // A game written from its JSON (app.js save(): the game as it stood before a story beat or a battle began).
  static writeSave(slot, json) {
    try {
      const o = JSON.parse(json);
      if (o.lordsCfg?.online) return false;
      if (o.lords) slot = lordsSlot(slot);
      o.savedAt = new Date().toISOString();
      return keep(SAVE_PREFIX + slot, JSON.stringify(o));
    } catch (e) { return false; }
  }
  static readSave(slot = 'auto') {
    try { return localStorage.getItem(SAVE_PREFIX + slot); } catch (e) { return null; }
  }
  static hasSave(slot) {
    if (slot) return !!Game.readSave(slot);
    return Game.listSaves().length > 0;
  }
  static deleteSave(slot) {
    try { localStorage.removeItem(SAVE_PREFIX + slot); } catch (e) { /* ignore */ }
  }
  // [{slot, scenario, week, year, savedAt}] newest first
  static listSaves() {
    const out = [];
    for (const slot of ['auto', '1', '2', '3']) {
      const raw = Game.readSave(slot);
      if (!raw) continue;
      try {
        const s = JSON.parse(raw);
        if (!s?.week || !s.gens) continue; // (not a game)
        out.push({ slot, scenario: s.scenario, player: s.player, week: s.week, year: s.year, savedAt: s.savedAt || '', over: s.over, difficulty: s.difficulty || 'normal' });
      } catch (e) { /* corrupt slot */ }
    }
    return out.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
  }

  // The story changes an officer from now on: ch = { look: {..laid over his look}, special: {..}, quote }. Kept in the save.
  setLook(id, ch) {
    if (!GEN[id] || !this.s) return;
    const was = (this.s.looks ||= {})[id] || {};
    this.s.looks[id] = { ...was, ...ch, look: { ...was.look, ...ch.look } };
    this.wearLook(id, ch);
    this.emit('look', id);
  }
  wearLook(id, ch) {
    const g = GEN[id];
    if (!g) return;
    if (!LOOK0.has(id)) LOOK0.set(id, { look: g.look, special: g.special, quote: g.quote });
    if (ch.look) g.look = { ...g.look, ...ch.look };
    if (ch.special) g.special = ch.special;
    if (ch.quote) g.quote = ch.quote;
  }
  // The heir takes the banner: `id` leads side `f` from now on, under a new name for the house if one is given. The
  // chapter's sides are shared between games, so what is changed here is put back when another game begins.
  seat(f, id, name) {
    const F = C.FACTIONS[f];
    if (!F || !GEN[id]) return false;
    F.was ||= { ruler: F.ruler, name: F.name };
    F.ruler = id;
    if (name) F.name = name;
    return true;
  }
  succeed(f, id, name) {
    if (!this.seat(f, id, name)) return false;
    (this.s.rulers ||= {})[f] = { id, ...(name ? { name } : {}) };
    this.emit('ruler', f, id);
    return true;
  }
  restoreRulers() {
    for (const F of Object.values(C.FACTIONS)) if (F.was) { Object.assign(F, F.was); delete F.was; }
  }
  restoreLooks() {
    for (const [id, o] of LOOK0) if (GEN[id]) Object.assign(GEN[id], o);
    LOOK0.clear();
  }

  // ---------- queries ----------
  get player() { return this.s.player; }

  // ---------- Warlords (js/lords.js): one to four people, each a lord, on one map ----------
  // `s.lords` holds a seat for each: [{ fac, ...SEAT_KEYS }]. The ledger of the lord whose turn it is lives in `s`
  // itself (gold, food, orders, reputation ...) and `s.player` is their side, so every rule and screen written
  // for one player serves whoever is seated; the others' ledgers wait in their seats. A campaign has no seats, and
  // none of this changes it. A seat whose house has fallen keeps its ledger and is marked: `fell` (the week) and
  // `out` (the order of falling: 1 for the first to go).
  /** Does a person lead side `f`? */
  // (online, a lord whose player has gone is the computer's to mind until they are back: `away`, js/online.js)
  isHuman(f) { const s = this.s; return !!f && (s.lords ? s.lords.some((L) => L.fac === f && !L.away) : f === s.player); }
  /** The seat of side `f` (0 to 3), or -1. */
  seatOf(f) { return this.s.lords ? this.s.lords.findIndex((L) => L.fac === f) : -1; }
  /** The ledger of side `f` when a person leads it: `s` for the lord seated now, their seat for another. */
  ledgerOf(f) { const s = this.s; return f === s.player ? s : s.lords?.find((L) => L.fac === f) || null; }
  /** What side `f`'s name does for it (js/repute.js): a player's Virtue and Dread; a computer lord has neither. */
  repute(f = this.s.player) { const rep = this.ledgerOf(f)?.rep; return rep ? powers(rep) : NOBODY; }
  /**
   * The name of the lord seated changes by `d` = { virtue, dread }. Everything that moves it comes through here, so the
   * player hears of every new rank (`name`: { side, from, to, was, now }). Returns what changed. (The rules of what may
   * change are `moved`, js/repute.js: Dread stops short of the top until a messenger has died by this lord's order.)
   */
  addRep(d, quiet = false) {
    const s = this.s, rep = (s.rep ||= { ...REP0 }), out = moved(rep, d), rises = !isKing(rep) && (rep.dread || 0) + out.dread >= TOP;
    for (const side of ['virtue', 'dread']) {
      if (!out[side]) continue;
      const was = rep[side] || 0, now = was + out[side];
      rep[side] = now;
      if (rises && side === 'virtue') continue; // (the scene of the Enemy of All says it)
      const from = rankAt(was, side), to = rankAt(now, side), first = to > (rep.seen?.[side] ?? (side === 'virtue' ? 1 : 0));
      if (first) rep.seen = { virtue: 1, dread: 0, ...rep.seen, [side]: to };
      if (!quiet || from !== to) this.emit('name', { side, from, to, was, now, first });
    }
    return out;
  }
  /** Seat lord `i`: their ledger comes into `s`, the one who was seated goes back to their seat. */
  sit(i) {
    const s = this.s;
    if (!s.lords?.[i] || i === s.seat) return false;
    const out = s.lords[s.seat], into = s.lords[i];
    for (const k of SEAT_KEYS) { out[k] = s[k]; s[k] = into[k]; }
    s.seat = i;
    s.player = into.fac;
    this.emit('seat', i);
    return true;
  }
  /** Run `fn(i)` with each lord seated in turn, then seat again whoever was (one player: once, with no seats). */
  eachSeat(fn) {
    const s = this.s;
    if (!s.lords) { fn(-1); return; }
    const home = s.seat;
    for (let i = 0; i < s.lords.length; i++) { this.sit(i); fn(i); }
    this.sit(home);
  }
  /**
   * Has a game of Warlords been decided by a fall? With computer lords at the table (`s.rivals`, maybe none): when
   * one lord is left standing, or every player has fallen. A game saved before there were computer lords at the
   * table: when one player is left, or (a player alone) when that one falls. Played on after that (`lordsCfg.on` is
   * 'realm', js/lords.js goOn): when the last player falls, or one lord holds every town (oneRealm).
   */
  lordsDone() {
    const s = this.s, up = this.seatsAlive().length;
    if (s.lordsCfg?.on === 'realm') return up === 0;
    if (!s.rivals) return up <= (s.lords.length > 1 ? 1 : 0);
    return up === 0 || up + s.rivals.filter((R) => !R.fell).length <= 1;
  }
  /** Is every town on the map one lord's? */
  oneRealm() { const l = Object.values(this.s.cities); return l.every((c) => c.owner === l[0].owner); }
  /** The seats whose houses still stand. */
  seatsAlive() { const s = this.s; return (s.lords || []).map((L, i) => i).filter((i) => !s.lords[i].fell); }
  /** Begin a game of Warlords from a new game of `facs[0]`: every other lord's ledger starts as the first's did. */
  seatLords(facs) {
    const s = this.s;
    const fresh = () => ({ gold: START_RES.gold, food: START_RES.food, orders: 3, hungry: 0, rep: { ...REP0 }, treasury: [], stats: { battles: 0, wins: 0, captured: 0 }, domesticWeek: 0, odds: {}, lantern: null, talkWeek: -99, gifted: [], sought: {}, prizes: [] });
    s.lords = facs.map((fac) => ({ fac, ...fresh() }));
    s.seat = 0;
    s.player = facs[0];
    for (const k of SEAT_KEYS) s[k] = s.lords[0][k];
    return s.lords;
  }
  st(id) { return this.s.gens[id]; }
  citiesOf(f) { return Object.keys(this.s.cities).filter((c) => this.s.cities[c].owner === f); }
  gensIn(cityId, f) {
    const owner = f ?? this.s.cities[cityId].owner;
    return Object.keys(this.s.gens).filter((id) => {
      const st = this.s.gens[id];
      return st.status === 'active' && st.city === cityId && !st.army && st.faction === owner;
    });
  }
  gensOf(f) { return Object.keys(this.s.gens).filter((id) => this.s.gens[id].status === 'active' && this.s.gens[id].faction === f); }
  captivesOf(f) { return Object.keys(this.s.gens).filter((id) => this.s.gens[id].status === 'captive' && this.s.gens[id].captor === f); }
  armyOf(genId) { return this.s.armies.find((a) => a.gen === genId); }
  power(id) { return power(GEN[id], this.s.gens[id]); }
  stats(id) { return genStats(GEN[id], this.s.gens[id]); }
  maxTroops(id) { return maxTroops(GEN[id], this.s.gens[id]); }
  rel(a, b) {
    if (a === b) return 'self';
    if (!a || !b) return 'hostile';
    const k = a < b ? a + '|' + b : b + '|' + a;
    const r = this.s?.rel?.[k] || C.relations[a]?.[b] || 'hostile';
    // (the league of the computer's lords against the Enemy of All: js/envoys.js)
    return r === 'hostile' && this.s?.league?.includes(a) && this.s.league.includes(b) ? 'ally' : r;
  }
  setRel(a, b, r) { this.s.rel[a < b ? a + '|' + b : b + '|' + a] = r; }
  hostile(a, b) { return this.rel(a, b) === 'hostile'; }
  friendly(a, b) { const r = this.rel(a, b); return r === 'self' || r === 'ally'; }
  /** The day until which side `f`, who broke an alliance with side `o`, may not march on them (js/envoys.js), or 0. */
  heldOff(f, o) { const d = this.s?.hold?.[`${f}|${o}`] || 0; return d > this.s.day + 1e-6 ? d : 0; }
  /** May side `f` march on side `o`'s towns now? */
  mayStrike(f, o) { return this.hostile(f, o) && !this.heldOff(f, o); }
  // A chapter may open in another season (scenario `season: 'Autumn'`): its week 1 is the first week of that season.
  // (`s.shift`: the story has skipped ahead since, see setDate)
  seasonShift() { return this.s?.shift ?? Math.max(0, SEASONS.indexOf(C.scenario?.season)) * 12; }
  // The story skips ahead (event action `date`): the calendar reads this year from now on, and the season named begins this week.
  setDate(year, season) {
    const i = SEASONS.indexOf(season);
    if (i >= 0) this.s.shift = ((i * 12 - (this.s.week - 1)) % 48 + 48) % 48;
    if (year) this.s.year = year;
  }
  date() {
    const w = this.s.week - 1 + this.seasonShift();
    return { year: this.s.year, season: SEASONS[Math.floor((w % 48) / 12)], week: (w % 12) + 1, day: Math.floor(this.s.day % WEEK_DAYS) + 1 };
  }
  isRuler(id) { const st = this.s.gens[id]; return st && C.FACTIONS[st.faction]?.ruler === id; }
  // an officer is active and standing in this city, not marching (events `at`, objective `reach`)
  standsIn(id, c) { const st = this.s?.gens[id]; return !!st && st.status === 'active' && st.city === c && !this.armyOf(id); }

  // A locked road is shut to everyone but the side that holds both of its ends, and the side that barred it.
  roadOpen(a, b, f) {
    const L = ROAD_LOCK[rk(a, b)];
    if (L?.shut) return !this.s?.flags?.[L.shut] || (!!f && L.by === f);
    if (!L || this.s?.flags?.[L.flag]) return true;
    // (`until`: the side that barred the road stops using it itself once that flag is set, and while it is set)
    if (f && L.by === f && !(L.until && this.s?.flags?.[L.until])) return true;
    return !!f && this.s.cities[a].owner === f && this.s.cities[b].owner === f;
  }
  isCapital(c) { const o = this.s.cities[c]?.owner; return !!o && C.FACTIONS[o]?.capital === c; }

  path(from, to, f = this.s.cities[from].owner) {
    if (from === to) return [from];
    const prev = { [from]: null };
    const dist = { [from]: 0 };
    const open = [from];
    while (open.length) {
      open.sort((a, b) => dist[a] - dist[b]);
      const c = open.shift();
      if (c === to) break;
      for (const n of ADJ[c]) {
        if (!this.roadOpen(c, n, f)) continue;
        // stepping through hostile cities is costly (army stops there to fight)
        const o = this.s.cities[n].owner;
        const pen = n !== to && !this.friendly(o, f) ? (o && this.heldOff(f, o) ? 400 : 60) : 0;
        const d = dist[c] + roadLen(c, n) + pen;
        if (dist[n] === undefined || d < dist[n]) { dist[n] = d; prev[n] = c; if (!open.includes(n)) open.push(n); }
      }
    }
    if (prev[to] === undefined) return null;
    const p = [];
    for (let c = to; c; c = prev[c]) p.unshift(c);
    return p;
  }

  // ---------- the alarm ----------
  // A town the chapter cannot lose, left without an officer, fell to the first man who walked in: one Guo Huai took
  // three empty towns in two weeks and ended shu_06, and a player who gives his orders once a week never had a turn
  // to answer (measured: 20 of 24 such players lost it there). Now the game says so when an enemy sets out for that
  // town, or for a town of the player's beside it, and names who can get there (`alarm` -> the app's card); and the
  // first enemy at the gate finds it shut: the people hold it GATE_DAYS from that hour (`gates` in the difficulty
  // table), once a chapter for each town.
  /** The player's towns whose loss would end the chapter as the story stands now (at once, or when its weeks run out). */
  fatalTowns() {
    const s = this.s, out = new Set(), all = (x) => (x == null ? [] : [].concat(x));
    for (const o of C.scenario?.objectives?.lose || []) {
      if (!o.city || s.cities[o.city]?.owner !== s.player) continue;
      if (o.type === 'lose_city') { if (!(o.notFlag && s.flags[o.notFlag])) out.add(o.city); }
      else if (o.type === 'flag' && !s.flags[o.flag]) { // (the flag is set by the town's own `capture` event, once its story has begun)
        const ev = (C.scenario.events || []).filter((e) => all(e.actions).some((x) => x.do === 'flag' && all(x.set).includes(o.flag)));
        const w = ev.find((e) => e.trigger === 'capture' && e.when?.city === o.city)?.when;
        if (!w) { if (ev.length) out.add(o.city); } // (the story counts the weeks the town is gone: Guandu)
        else if (all(w.flag).every((f) => s.flags[f]) && !all(w.notFlag).some((f) => s.flags[f]) && Object.keys(w.since || {}).every((f) => s.flagAt?.[f] != null)) out.add(o.city);
      }
    }
    return [...out];
  }
  /** Nobody stands in it, and nobody of his is on the way. */
  unmanned(c) { const s = this.s, f = s.cities[c].owner; return !this.gensIn(c).length && !s.armies.some((a) => a.fac === f && a.dest === c); }
  /** The player's officers who could go and hold town `c`, the soonest first: { id, days }. */
  helpFor(c) {
    const s = this.s, P = s.player, fatal = this.fatalTowns(), out = [];
    for (const id of this.gensOf(P)) {
      const st = s.gens[id];
      if (st.status !== 'active' || st.army || !st.city || st.city === c || st.troops < 20) continue;
      if (fatal.includes(st.city) && this.gensIn(st.city, P).length < 2) continue; // (he is all that holds another such town)
      const p = this.path(st.city, c, P);
      if (!p || p.length < 2) continue;
      let len = 0; for (let i = 1; i < p.length; i++) len += roadLen(p[i - 1], p[i]);
      out.push({ id, days: Math.max(1, Math.ceil(len / this.speedOf({ gen: id }))) });
    }
    return out.sort((a, b) => a.days - b.days || s.gens[b.id].troops - s.gens[a.id].troops);
  }
  /** Looked at once a day, so that the player's own order to march away counts as well as the enemy's to come. */
  // (A garrison too thin for what is coming gets no alarm: the player can see it on the map. Measured over 48 runs a
  // chapter, sending help to those as well won no more of them.)
  alarm() {
    const s = this.s, P = s.player;
    if (!C.scenario || s.lords || s.over || !P) return;
    const foes = s.armies.filter((a) => !a.away && this.hostile(a.fac, P));
    if (!foes.length) return;
    for (const c of this.fatalTowns()) {
      if (s.day - (s.alarms?.[c] ?? -99) < 10 || !this.unmanned(c)) continue;
      const a = foes.find((x) => x.dest === c) || foes.find((x) => s.cities[x.dest]?.owner === P && ADJ[x.dest].includes(c) && this.roadOpen(x.dest, c, x.fac));
      if (!a) continue;
      (s.alarms ||= {})[c] = s.day;
      this.emit('alarm', { city: c, foe: a.gen, to: a.dest, help: this.helpFor(c).slice(0, 3) });
      return;
    }
  }
  /** The gate is shut in his face. False: it has held as long as it could, and the town falls. */
  gateHolds(a, c) {
    const s = this.s, days = this.difficulty?.gates ?? 0;
    if (!C.scenario || s.lords || !days || this.isHuman(a.fac) || s.cities[c].owner !== s.player || !this.fatalTowns().includes(c)) return false;
    const since = (s.gates ||= {})[c];
    if (since != null && s.day - since >= days) return false;
    if (!this.recall(a.id)) return false;
    if (since == null) { s.gates[c] = s.day; (s.alarms ||= {})[c] = s.day; this.emit('alarm', { city: c, foe: a.gen, to: c, gates: days, help: this.unmanned(c) ? this.helpFor(c).slice(0, 3) : [] }); }
    return true;
  }

  // ---------- commands ----------
  march(genId, dest) {
    const st = this.s.gens[genId];
    if (!st || st.status !== 'active' || st.army || !st.city) return null;
    const p = this.path(st.city, dest, st.faction);
    if (!p || p.length < 2 || p.some((c) => this.heldOff(st.faction, this.s.cities[c].owner))) return null;
    const a = { id: this.s.nextId++, gen: genId, fac: st.faction, path: p, i: 0, t: 0, dest };
    // Officers of one side who set out at the same moment by the same road for the same place march as one
    // column, at the pace of the slowest, and so reach the enemy together (the player's order to several
    // officers, the computer side's attack, a story's assault).
    // (Before, each kept his own pace: horse arrived a quarter of a road ahead of foot, more than the distance at
    // which officers support each other, and the first to reach a gate fought its whole garrison alone.)
    const col = this.s.armies.filter((b) => b.fac === a.fac && b.i === 0 && b.t === 0 && b.dest === dest && b.path.join('>') === p.join('>'));
    if (col.length) {
      const pace = Math.min(this.speedOf(a), ...col.map((b) => this.speedOf(b)));
      for (const b of col) { b.pace = pace; b.file ??= 0; }
      a.pace = pace;
      a.file = Math.max(...col.map((b) => b.file)) + 1; // (his place in the column as the map draws it)
    }
    st.army = a.id;
    st.city = null;
    this.s.armies.push(a);
    noteMarch(this, a.fac, this.s.cities[dest].owner); // (who is at war with whom: js/warview.js)
    this.emit('army', a, 'start');
    return a;
  }
  // Several officers on one order: `march` puts those who leave by the same road into one column (see there).
  // Returns the armies that set out.
  marchTogether(ids, dest) {
    return ids.map((id) => this.march(id, dest)).filter(Boolean);
  }
  // Returns whether the army turned.
  recall(armyId) {
    const a = this.s.armies.find((x) => x.id === armyId);
    if (!a) return false;
    const from = a.path[a.i], to = a.path[a.i + 1];
    // An army the barred road has turned back cannot be turned round again while the road stays barred.
    // (`tick` turns an army back once; called back after that, it walked the barred road to its end.)
    if (a.barred && !this.roadOpen(from, to, a.fac)) return false;
    a.path = [to, from];
    a.i = 0;
    a.t = 1 - a.t;
    a.dest = from;
    delete a.away; delete a.pass; delete a.slip; // a new order ends a withdrawal: he can be brought to battle again
    delete a.pace; delete a.file; delete a.plan; // and he leaves his column and its errand
    this.emit('army', a, 'recall');
    return true;
  }

  // ---------- declining a fight ----------
  // The shortest road from town `n` to a town where an army of `f` can stop: one of its own, or one nobody holds
  // (it takes an empty town as it arrives). It passes through allies' towns and enters none that is hostile, unless
  // the road is `cut`: then it goes by enemy towns as well, but not by town `shun`, the one it is leaving.
  homeFrom(n, f, cut = false, shun = null) {
    const s = this.s;
    const dist = { [n]: 0 }, prev = { [n]: null }, open = [n];
    while (open.length) {
      open.sort((a, b) => dist[a] - dist[b]);
      const c = open.shift();
      if (s.cities[c].owner === f || !s.cities[c].owner) { const p = []; for (let x = c; x; x = prev[x]) p.unshift(x); return p; }
      for (const m of ADJ[c]) {
        const o = s.cities[m].owner;
        if ((o && !cut && !this.friendly(o, f)) || m === shun || !this.roadOpen(c, m, f)) continue;
        const d = dist[c] + roadLen(c, m);
        if (dist[m] === undefined || d < dist[m]) { dist[m] = d; prev[m] = c; if (!open.includes(m)) open.push(m); }
      }
    }
    return null;
  }
  // Where an army on a road can fall back to: { ahead, nodes } (the towns it walks to, ending in one of its own),
  // or null when there is no road home. It never turns round into walls it has just left, and it never walks
  // through the enemy `foe` it is avoiding: with him behind, it keeps on for home; with him ahead, it goes back.
  // In Warlords there is always a way (the owner, 27 December 2026: "the attacker always has the option to retreat"):
  // where every road is shut it is `cut`, and the army slips past the enemy's towns to its own. A chapter keeps its
  // traps: the ambushes on the road from Red Cliffs could be walked round.
  wayHome(a, foe = null) {
    const from = a.path[a.i], to = a.path[a.i + 1];
    const safe = (n) => { const o = this.s.cities[n]?.owner; return this.s.cities[n] && (!o || this.friendly(o, a.fac)) ? this.homeFrom(n, a.fac) : null; };
    let behind = false; // is the enemy strictly behind this army?
    if (foe) {
      const pf = this.armyPos(foe);
      if (rk(pf.from, pf.to) === rk(from, to)) behind = (pf.from === from ? pf.t : 1 - pf.t) < a.t - 1e-6;
    }
    const [n, shun] = behind ? [to, from] : [from, to], nodes = safe(n);
    if (nodes || C.scenario) return nodes ? { ahead: behind, nodes } : null;
    const round = this.homeFrom(n, a.fac, true, shun) || this.homeFrom(n, a.fac, true);
    return round ? { ahead: behind, nodes: round, cut: true } : null;
  }
  // The armies that fall back when side `f` declines encounter `e`: its officer's, those marching with it, and
  // the rest of the column (its own armies on the same road going the same way, however far behind: left to walk
  // on, each would meet the same enemy alone and ask the same question again).
  withdrawGroup(e, f = this.s.player) {
    const id = e.attFac === f ? e.att : e.defFac === f ? e.def : null;
    const lead = id && this.armyOf(id);
    if (!lead) return [];
    const from = lead.path[lead.i], to = lead.path[lead.i + 1];
    const near = new Set(this.companions(id));
    // (one already falling back keeps the road it is on)
    return this.s.armies.filter((a) => a === lead || (a.fac === lead.fac && !a.away && (near.has(a.gen) || (a.path[a.i] === from && a.path[a.i + 1] === to))))
      .sort((a, b) => (b === lead) - (a === lead));
  }
  foeArmy(e, f = this.s.player) {
    if (e.kind !== 'field') return null;
    return this.armyOf(e.attFac === f ? e.def : e.att) || null;
  }
  // Can side `f` walk away from this encounter? Not from a battle the story started, not from its own walls,
  // and not, in a chapter, when no end of the road is a way home (then it fights: a battle always ends with one side gone).
  canWithdraw(e, f = this.s.player) {
    if (!e || e.forced) return false;
    if (e.kind === 'siege' && e.attFac !== f) return false;
    const g = this.withdrawGroup(e, f);
    return g.length > 0 && !!this.wayHome(g[0], this.foeArmy(e, f));
  }
  // Would side `f` have to slip through the enemy's land to walk away from this encounter? It costs men (CUT_LOSS).
  cutOff(e, f = this.s.player) {
    return this.canWithdraw(e, f) && !!this.wayHome(this.withdrawGroup(e, f)[0], this.foeArmy(e, f)).cut;
  }
  // Side `f` declines the fight. The whole group falls back on a town of its own and cannot be brought to battle
  // on the road before it gets there (`away`), so the same meeting never comes round again: what follows is the
  // enemy at the gate of that town, where there is no stepping back. Returns the officers who withdrew.
  // (Before: Retreat turned an army round wherever it was heading. One already walking home from a gate was sent
  // back to that gate, met the siege again, stepped back, and was caught by the next sortie, week after week.)
  withdraw(e, f = this.s.player) {
    if (!this.canWithdraw(e, f)) return [];
    const foe = this.foeArmy(e, f);
    const out = [];
    for (const a of this.withdrawGroup(e, f)) {
      const home = this.wayHome(a, foe);
      if (!home) continue; // (the enemy stands between this one and home: it will have its own meeting)
      const from = a.path[a.i], to = a.path[a.i + 1];
      if (home.ahead) a.path = [from, ...home.nodes];
      else { a.path = [to, ...home.nodes]; a.t = Math.max(0.05, 1 - a.t); }
      a.i = 0;
      a.dest = home.nodes[home.nodes.length - 1];
      a.away = true;
      if (home.cut) { a.slip = true; const st = this.s.gens[a.gen]; st.troops -= Math.round(st.troops * CUT_LOSS); }
      out.push(a.gen);
      this.emit('army', a, 'recall');
    }
    if (this.pending === e) this.pending = null;
    return out;
  }
  speedOf(a) {
    const g = GEN[a.gen], st = this.s.gens[a.gen];
    const mounted = g.look?.mount && g.look.mount !== 'none';
    const cav = st.type === 'cavalry';
    const own = 7.5 * (cav ? 1.3 : mounted ? 1.1 : 1) * (1 + (st.bonus?.speed || 0));
    return a.pace ? Math.min(a.pace, own) : own; // in a column he keeps its pace (marchTogether)
  }

  // ---------- simulation ----------
  tick(dtDays) {
    const s = this.s;
    if (!s || s.over || this.pending) return;
    const before = Math.floor(s.day / WEEK_DAYS);
    s.wk ??= before; // last week whose turnover has run (a battle on the boundary tick must not swallow it)
    s.day += dtDays;
    const after = Math.floor(s.day / WEEK_DAYS);
    for (const a of [...s.armies]) {
      if (this.pending) break;
      if (!s.armies.includes(a)) continue;
      // a road barred while an army is on it (a story shuts a gate again) turns that army back, once
      // (not one that is falling back: it leaves by the road it came on. Turned round, it would be at the gate
      // it stepped back from, stepping back again)
      if (!a.barred && !a.away && !this.roadOpen(a.path[a.i], a.path[a.i + 1], a.fac)) {
        this.recall(a.id); a.barred = true;
        if (a.fac === s.player) this.emit('log', `${GEN[a.gen].name} finds the road barred and turns back.`, 'bad', s.player);
      }
      const len = roadLen(a.path[a.i], a.path[a.i + 1]);
      a.t = Math.min(1, a.t + (this.speedOf(a) * dtDays) / len);
    }
    // (everybody takes this step before anybody is at a gate: the first of a column to arrive began the siege while the
    // rest stood a step behind, and where a step is long, on a slow machine, he fought it alone)
    for (const a of [...s.armies]) {
      if (this.pending) break;
      if (a.t >= 1 && s.armies.includes(a)) this.arrive(a);
    }
    if (!this.pending) this.checkFieldEncounters();
    if (Math.floor(s.day) > Math.floor(s.day - dtDays) && !this.pending) this.alarm();
    if (after > s.wk && !this.pending) { s.wk = after; this.newWeek(); }
    else if (!this.pending && Math.floor((s.day + WEEK_DAYS / 2) / WEEK_DAYS) > Math.floor((s.day - dtDays + WEEK_DAYS / 2) / WEEK_DAYS)) {
      for (const f of Object.keys(s.facs)) if (!this.isHuman(f) && s.facs[f].alive && !this.pending) this.aiMilitary(f);
    }
  }

  armyPos(a) {
    return { from: a.path[a.i], to: a.path[a.i + 1], t: a.t };
  }

  checkFieldEncounters() {
    const s = this.s;
    const A = s.armies;
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j];
      // (a battle settled a moment ago in this same sweep may have taken one of them off the road already)
      if (!s.armies.includes(a) || !s.armies.includes(b)) continue;
      if (!this.hostile(a.fac, b.fac)) continue;
      if (a.away || b.away) continue; // an army falling back on its own town is not brought to battle on the road
      const pa = this.armyPos(a), pb = this.armyPos(b);
      if (rk(pa.from, pa.to) !== rk(pb.from, pb.to)) continue;
      const ta = pa.from < pa.to ? pa.t : 1 - pa.t;
      const tb = pb.from < pb.to ? pb.t : 1 - pb.t;
      if (Math.abs(ta - tb) * roadLen(pa.from, pa.to) < 1.2) {
        this.encounter({ kind: 'field', att: a.gen, def: b.gen, armyA: a.id, armyB: b.id, road: [pa.from, pa.to] });
        if (this.pending) return;
      }
    }
  }

  arrive(a) {
    const s = this.s;
    const c = a.path[a.i + 1];
    const cs = s.cities[c];
    const st = s.gens[a.gen];
    if (cs.owner === a.fac) {
      if (c === a.dest || a.i + 2 >= a.path.length) this.garrison(a, c);
      else { a.i++; a.t = 0; }
      return;
    }
    // (an army slipping home goes by the enemy's towns unseen. When the one it was making for has fallen meanwhile, it
    // makes for the next)
    if (a.slip && cs.owner && !this.friendly(cs.owner, a.fac)) {
      if (c !== a.dest && a.i + 2 < a.path.length) { a.i++; a.t = 0; return; }
      const on = this.homeFrom(c, a.fac, true);
      if (on && on.length > 1) { a.path = on; a.i = 0; a.t = 0; a.dest = on[on.length - 1]; return; }
    }
    // (the lord who broke an alliance lets the other strike first: his army turns back at the gate. `pass`: one on its
    // way home when the alliance ended still has the road through that ally's towns)
    const pass = a.pass && a.pass === cs.owner, held = !pass && this.heldOff(a.fac, cs.owner);
    if (this.friendly(cs.owner, a.fac) || pass || held) {
      // allied city: pass through, or turn back if it was the destination
      if (!held && c !== a.dest && a.i + 2 < a.path.length) { a.i++; a.t = 0; }
      else if (!this.recall(a.id)) {
        // (the road behind him is barred: he goes on to the nearest town of his own, or waits in the ally's camp)
        const home = this.homeFrom(c, a.fac);
        if (home && home.length > 1) { a.path = home; a.i = 0; a.t = 0; a.dest = home[home.length - 1]; }
        else this.garrison(a, c);
      }
      return;
    }
    this.emit('arrive', a, c);
    if (this.pending || !s.armies.includes(a)) return;
    const defenders = this.gensIn(c);
    if (!defenders.length) {
      if (this.gateHolds(a, c)) return;
      this.capture(c, a.fac, a.gen, 'empty');
      this.garrison(a, c);
      return;
    }
    void st;
    this.encounter({ kind: 'siege', att: a.gen, city: c, armyA: a.id });
  }

  garrison(a, c) {
    const st = this.s.gens[a.gen];
    st.city = c;
    st.army = null;
    this.s.armies = this.s.armies.filter((x) => x !== a);
    this.emit('army', a, 'end');
    this.emit('stand', a.gen, c); // the march is over and he stands in the city (events: trigger 'stand')
    if (C.scenario?.objectives?.win?.some((o) => o.type === 'reach' && o.officer === a.gen)) this.checkObjectives(); // home at last
  }

  removeArmy(genId) {
    const a = this.armyOf(genId);
    if (a) {
      this.s.armies = this.s.armies.filter((x) => x !== a);
      this.emit('army', a, 'end');
    }
    this.s.gens[genId].army = null;
  }

  // The garrison sends the officer best suited to the attacker: raw power weighed by the troop matchup.
  bestDefender(c, attId) {
    const list = this.gensIn(c);
    const at = attId && this.s.gens[attId]?.type;
    const score = (id) => this.power(id) * (at ? Math.pow(mult(this.s.gens[id].type, at) / mult(at, this.s.gens[id].type), 0.6) : 1);
    list.sort((x, y) => score(y) - score(x));
    return list[0];
  }
  // Officers of the same faction marching together (same road, within a short distance): DF-style army group.
  companions(genId) {
    const a = this.armyOf(genId);
    if (!a) return [genId];
    const pa = this.armyPos(a), len = roadLen(pa.from, pa.to);
    const ta = pa.from < pa.to ? pa.t : 1 - pa.t;
    const out = [genId];
    for (const b of this.s.armies) {
      if (b === a || b.fac !== a.fac) continue;
      const pb = this.armyPos(b);
      if (rk(pa.from, pa.to) !== rk(pb.from, pb.to)) continue;
      const tb = pb.from < pb.to ? pb.t : 1 - pb.t;
      if (Math.abs(ta - tb) * len < 3) out.push(b.gen);
    }
    return out;
  }
  formOf(id) { const st = this.s.gens[id]; return st.form || defaultForm(st.type); }
  // Formation history per officer (newest last, at most 12). Multiplayer-ready: the same record of a player's
  // past choices is what an opponent's scouts read.
  recordForm(id, f) { if (!id || !f) return; const h = (this.s.formHist ||= {})[id] ||= []; h.push(f); if (h.length > 12) h.shift(); }
  formHistory(id, depth = 12) { const h = this.s.formHist?.[id] || []; return depth > 0 ? h.slice(-depth) : []; }
  // AI formation for officer `id` facing `foe`: it reads the foe's recent habits as deep as its INT allows,
  // and acts on that read more often on harder difficulties.
  aiFormFor(id, foe) {
    const d = historyDepth(GEN[id]?.int ?? 50);
    const read = habit(this.formHistory(foe, d)) || this.formOf(foe);
    return aiForm(this.s.gens[id].type, read, clamp(0.25 * (this.difficulty?.ai ?? 1) + d * 0.05, 0.1, 0.7));
  }

  encounter(e) {
    const s = this.s;
    const attF = s.gens[e.att].faction;
    if (e.kind === 'siege') {
      e.defFac = s.cities[e.city].owner;
      e.def = this.bestDefender(e.city, e.att);
      const broken = e.def && !e.forced && !e.sup && this.garrisonBroken(e.city, attF, e);
      if (broken) { this.toll = []; for (const l of this.openGate(e.city, attF, e.att, broken)) this.emit('log', l.t, 'good', attF); }
      if (!e.def || broken) { this.capture(e.city, attF, e.att, broken ? 'gate' : 'empty'); const a = this.armyOf(e.att); if (a) this.garrison(a, e.city); return; }
    } else e.defFac = s.gens[e.def].faction;
    e.attFac = attF;
    if (this.aiBalks(e)) return;
    const involves = this.isHuman(attF) || this.isHuman(e.defFac);
    if (involves) {
      this.pending = e;
      this.emit('encounter', e);
      return;
    }
    // AI vs AI: resolve at once (events may script the outcome)
    this.hooks.aiEncounter?.(e);
    const r = this.autoResolve(e);
    if (e.override?.winner !== undefined && r.winner !== e.override.winner) {
      r.winner = e.override.winner;
      r.sides.forEach((sd, i) => { sd.hp = i === r.winner ? Math.max(1, sd.hp || this.stats(i ? e.def : e.att).maxhp * 0.6) : 0; });
    }
    if (e.override?.fate) r.fate = e.override.fate;
    this.applyResult(e, r);
  }

  battleSides(e) {
    const mk = (id) => {
      const st = this.s.gens[id];
      return { gen: GEN[id], state: st, fac: fac(st.faction), troops: Math.round(st.troops), type: st.type, hp: st.hp };
    };
    return [mk(e.att), mk(e.def)];
  }

  // Officers at hand who bring their own army to the commander's battle: those marching with him, or the
  // rest of a garrison when he defends its city. The two largest armies come.
  supporters(id, e) {
    if (!e) return [];
    // a battle the story set up names who stands with each officer (events.js `fight`)
    if (e.sup) return (e.sup[id] || []).filter((x) => x !== id && this.s.gens[x]?.status === 'active' && this.s.gens[x].troops >= 5).slice(0, 2);
    const list = e.kind === 'siege' && id === e.def ? this.gensIn(e.city) : this.companions(id);
    const s = this.s.gens;
    return list.filter((x) => x !== id && s[x] && s[x].faction === s[id].faction && s[x].troops >= 5)
      .sort((x, y) => s[y].troops - s[x].troops).slice(0, 2);
  }
  // The other troop type an officer can lead (every officer knows two).
  altType(id) { const st = this.s.gens[id]; return (GEN[id].troops || []).find((t) => t !== st.type && TROOPS[t]) || null; }
  // The armies a side brings to the field (at most three): the commander's own men, in one body or divided in
  // two by troop type, then the officers who support him. `line` is where each forms up (0 front … 2 rear).
  battleCorps(id, e) {
    const st = this.s.gens[id], n = Math.round(st.troops);
    const lines = st.lines || {};
    const out = [];
    const alt = st.split && this.altType(id) === st.split ? st.split : null;
    if (alt && n >= 20) {
      const m = Math.floor(n / 2);
      out.push({ key: id, type: st.type, troops: n - m }, { key: `${id}:2`, type: alt, troops: m });
    } else out.push({ key: id, type: st.type, troops: n });
    for (const x of this.supporters(id, e).slice(0, 3 - out.length)) {
      const sx = this.s.gens[x];
      out.push({ key: x, type: sx.type, troops: Math.round(sx.troops), gen: GEN[x], state: sx, drill: sx.drilled ? DRILL : 1 });
    }
    for (const c of out) c.line = lines[c.key] ?? defaultLine(c.type);
    return out;
  }
  // An AI officer decides how to draw up: with two kinds of troops that belong in different lines (spears and
  // bows, say) a thoughtful one divides his men, front and rear.
  aiArray(id) {
    const st = this.s.gens[id], alt = this.altType(id);
    delete st.lines;
    st.split = alt && st.troops >= 40 && defaultLine(alt) !== defaultLine(st.type) && chance(0.2 + GEN[id].int / 160) ? alt : null;
  }

  // ---------- how the computer side judges a fight ----------
  // The column a side would send from one town against the walls of `t`: its commander (whoever of the four
  // strongest has the best chance against the defender he would meet), the officers with the most men to stand
  // with him, and his chance in the first fight as auto-resolve would settle it. It sends no more than it needs:
  // a lone officer when he is all but sure to win and one man holds the town.
  bestColumn(ids, t, max = 3) {
    const g = this.s.gens, garrison = this.gensIn(t).length;
    let best = null;
    for (const lead of [...ids].sort((a, b) => this.power(b) - this.power(a)).slice(0, 4)) {
      const def = this.bestDefender(t, lead);
      if (!def) return null;
      const sup = ids.filter((x) => x !== lead && g[x].troops >= 5).sort((x, y) => g[y].troops - g[x].troops).slice(0, Math.max(0, Math.min(2, max - 1)));
      const dsup = this.supporters(def, { kind: 'siege', def, city: t });
      const send = [lead];
      let odds = 0;
      for (let n = 0; ; n++) {
        odds = this.fightOdds({ kind: 'siege', att: lead, def, city: t, sup: { [lead]: send.slice(1), [def]: dsup } });
        if (n >= sup.length || (odds >= 0.9 && send.length >= Math.min(garrison, max))) break;
        send.push(sup[n]);
      }
      if (!best || odds > best.odds) best = { send, odds };
    }
    return best;
  }
  // An officer of the computer side weighs a fight as he comes to it, and steps back from one he cannot win while
  // a road home is open. Two tests:
  //  - too few men (anyone, a story's march as much as the side's own order): his column has under a fifth of the
  //    men it faces (AI_FEW). Three men do not attack a hundred, whoever leads them and whatever the story planned:
  //    what is left of a column whose commander has just been beaten at the gate goes home with him.
  //  - too poor a chance (only an officer the side sent itself, `a.plan`): at a gate (the walls manned beyond what
  //    he was sent against, or the next defender riding out after a costly win) and, if he has the wit to read a
  //    field, on the road.
  // Never refused: a battle the story starts itself (`forced`, `sup`), the first meeting of a march the story marks
  // `must` (an ambush is a small force on a large one), a defence of its own walls, a fight with no road home.
  // (Before the second test, he fought whatever he met: two of every five attacks on the player were at under 15%.
  // Before the first, a story's march set out and attacked with whatever its officers had left: in chapter 4 the
  // dyke sortie sent officers with 0 to 4 men against 50 to 140, and at Tong Pass Pang De carried on alone with a
  // median of 25 men against 187 each time Ma Chao was beaten at Wei Mouth.)
  // Has officer `id` too few men for the fight `e`: under a fifth of those he faces, his supporters' and theirs counted?
  tooFew(id, e) {
    const men = (x) => this.battleCorps(x, e).reduce((n, c) => n + c.troops, 0);
    return men(id) < men(id === e.att ? e.def : e.att) * AI_FEW;
  }
  // The other end of the same rule, for side `f` (a player's): what is left of a beaten garrison or column, a handful
  // before a whole army, is no battle. The app settles it without a panel (app.js handleEncounter). Null, or who and how many.
  mopUp(e, f) {
    if (e.forced || e.sup) return null;
    const me = f === e.attFac ? e.att : e.def, foe = f === e.attFac ? e.def : e.att, st = this.st(me);
    if (!st || !this.st(foe)) return null;
    const men = (x) => this.battleCorps(x, e).reduce((n, c) => n + c.troops, 0), a = men(me), b = men(foe);
    if (a < MOP_MIN || b > a * MOP_SHARE || st.hp < this.stats(me).maxhp * 0.35) return null;
    const odds = this.fightOdds(e); // (Lu Bu with eight men can still turn on eighty tired ones: that one is asked)
    return (f === e.attFac ? odds : 1 - odds) >= 0.9 ? { me, foe, men: b } : null;
  }
  // What is left of a player's column after its commander has been beaten, with every officer at his side, does not
  // throw itself at the same enemy one officer at a time: under a fifth of the men it faces, it falls back by
  // itself where it has a road home. (Each of the rest met the enemy alone and asked the same question: one lost
  // attack on Juchao was three panels, the last of them two men against thirty. With more men than that the player
  // is asked. A wider rule, any fight under a one-in-five chance, lost the Hefei chapter: the follow-up attacks wear a
  // garrison down.)
  spent(e, f = this.s.player) {
    const id = e.attFac === f ? e.att : e.defFac === f ? e.def : null, a = id && this.armyOf(id);
    return !!a && a.beat !== undefined && this.s.day - a.beat <= 1 && this.canWithdraw(e, f) && !this.cutOff(e, f) && this.tooFew(id, e); // (a retreat that costs men is asked)
  }
  aiBalks(e) {
    const s = this.s;
    if (e.forced || e.sup) return false;
    const dk = this.difficulty?.ai ?? 1;
    const odds = this.fightOdds(e);
    for (const [id, f, mine] of [[e.att, e.attFac, odds], [e.def, e.defFac, 1 - odds]]) {
      if (this.isHuman(f) || (e.kind === 'siege' && id === e.def)) continue;
      const a = this.armyOf(id);
      if (!a) continue;
      if (a.must) { delete a.must; continue; } // the story's own meeting: this one is fought
      const foe = id === e.att ? e.def : e.att;
      const few = this.tooFew(id, e);
      // (the bolder the side, the worse the odds it will still try; a rash officer charges where a careful one counts)
      const floor = AI_BALK * dk * (e.kind === 'field' ? clamp((GEN[id].int - 40) / 40, 0, 1) : 1);
      const poor = !!a.plan && mine < floor && !this.withdrawGroup(e, f).some((x) => !x.plan); // (the odds are the side's own affair: never a story's column)
      if (!few && !poor) continue;
      if (!this.canWithdraw(e, f)) continue;
      const back = this.withdraw(e, f);
      if (!back.length) continue;
      if (e.kind === 'siege' && a.plan) (s.aiWary ||= {})[`${f}|${e.city}`] = s.week + 2; // and his side leaves that town alone a while
      const to = CITY[this.armyOf(id)?.dest]?.name;
      const who = back.length > 1 ? `${GEN[id].name}'s column` : GEN[id].name;
      const mineToo = this.isHuman(e.attFac) || this.isHuman(e.defFac);
      const home = to ? ` on ${to}` : '';
      this.emit('log', e.kind === 'siege'
        ? (few ? `${who} comes up to ${CITY[e.city].name} with too few men to attack it, and falls back${home}.` : `${who} comes up to ${CITY[e.city].name}, finds it too strongly held, and falls back${home}.`)
        : (few ? `${who} has too few men to meet ${GEN[foe].name} in the field and falls back${home}.` : `${who} will not meet ${GEN[foe].name} in the field and falls back${home}.`), mineToo ? 'good' : '', f);
      this.emit('balk', e, id, back, few ? 'few' : 'odds');
      return true;
    }
    return false;
  }

  // The two sides of a fight as auto-resolve weighs them, before the dice: `a` and `d` are the commanders' own
  // weight (officer, men, matchup, formation, walls, hunger, grudge, difficulty), `sa` and `sd` the men of the
  // officers who support them.
  fightWeights(e) {
    const [A, D] = this.battleSides(e);
    const fort = e.kind === 'siege' ? this.s.cities[e.city].fort : 0;
    const fa = e.formA || this.formOf(e.att), fd = e.formD || this.formOf(e.def);
    let a = power(A.gen, A.state, AUTO_OFFICER) * Math.pow(mult(A.type, D.type), AUTO_TYPE) * Math.pow(formMult(fa, fd), 0.7) * (A.state.drilled ? 1.08 : 1);
    let d = power(D.gen, D.state, AUTO_OFFICER) * Math.pow(mult(D.type, A.type), AUTO_TYPE) * Math.pow(formMult(fd, fa), 0.7) * (1 + fort * AUTO_WALL) * (D.state.drilled ? 1.08 : 1);
    // empty granaries, or a garrison whose city is cut off, fight with less heart
    if (this.starving(e.att, e)) a *= HUNGER_POWER;
    if (this.starving(e.def, e)) d *= HUNGER_POWER;
    // the computer's men go up against a dreaded lord with less heart (in the battle itself: `fear`, js/battle.js)
    if (!this.isHuman(A.state.faction)) a *= 1 - this.repute(D.state.faction).fear * 0.8;
    if (!this.isHuman(D.state.faction)) d *= 1 - this.repute(A.state.faction).fear * 0.8;
    // an officer whose sworn brother, kin or friend a lord put to death fights that lord in fury
    if (bloodOf(A.state, D.state.faction)) a *= GRUDGE_POWER;
    if (bloodOf(D.state, A.state.faction)) d *= GRUDGE_POWER;
    const ep = foePowerOf(this.difficulty, e);
    if (ep !== 1 && this.s.player) { if (A.state.faction === this.s.player) d *= ep; else if (D.state.faction === this.s.player) a *= ep; }
    // officers who support the commander add the weight of their men (not their own prowess)
    const sup = [e.att, e.def].map((id) => this.supporters(id, e));
    const weight = (x) => { const sx = this.s.gens[x]; return sx.troops * manWorth(sx.type) * SUPPORT_W; };
    return { A, D, a, d, sa: sup[0].reduce((n, x) => n + weight(x), 0), sd: sup[1].reduce((n, x) => n + weight(x), 0), sup };
  }
  // The attacker's chance in that fight as auto-resolve would settle it: each commander's weight is rolled between
  // 0.8 and 1.25 of itself. (How an AI officer judges a fight before he offers it: see aiMilitary.)
  fightOdds(e) {
    const { a, d, sa, sd } = this.fightWeights(e);
    const N = 16;
    let win = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (a * (0.8 + 0.45 * (i + 0.5) / N) + sa >= d * (0.8 + 0.45 * (j + 0.5) / N) + sd) win++;
    return win / (N * N);
  }

  // And the other way about: a side a player commands has a handful of men left, or none, before a whole army, and
  // nowhere to go (behind its own walls, or on a road with no way home). The app offers to settle it at once
  // (js/laststand.js). Null, or { k: 1 the defender, 0 the attacker, f: its side, me, foe, men, foes }.
  overrun(e) {
    if (!e || e.forced || e.sup) return null;
    for (const k of [1, 0]) {
      const f = k ? e.defFac : e.attFac, me = k ? e.def : e.att, foe = k ? e.att : e.def;
      if (!this.isHuman(f) || !this.st(me) || !this.st(foe) || this.canWithdraw(e, f)) continue;
      // (the whole garrison is counted, whoever of them comes out first)
      const all = k && e.kind === 'siege' ? this.gensIn(e.city) : this.companions(me);
      const men = all.reduce((n, x) => n + Math.round(this.st(x).troops), 0), foes = this.battleCorps(foe, e).reduce((n, c) => n + c.troops, 0);
      if (foes >= OVERRUN && men <= Math.max(HANDFUL, foes * MOP_SHARE)) return { k, f, me, foe, men, foes };
    }
    return null;
  }
  // An automatic battle that is lost before it begins, in a fight a person is in: the attacker's (0), the defender's (1),
  // or nobody's (-1). It is the overwhelmed side's (`overrun`, whose card says so), and that of three men or fewer who
  // meet a player's army. (The weights below count an officer's own arm, which is how a champion fares on the field. By
  // them alone Ju Shou with nobody behind him beat Xun Yu's 28 men in 87 of 100 automatic battles between two players.)
  hopeless(e) {
    if (!e || e.forced || e.sup) return -1;
    const o = this.overrun(e);
    if (o) return o.k;
    const men = (id) => this.battleCorps(id, e).reduce((n, c) => n + c.troops, 0), a = men(e.att), d = men(e.def);
    return d <= HANDFUL && a >= OVERRUN && this.isHuman(e.attFac) ? 1 : a <= HANDFUL && d >= OVERRUN && this.isHuman(e.defFac) ? 0 : -1;
  }
  // A battle broken off part-way (the pause card): settled from the men and the health still on the field, so that nobody
  // who was losing it can win it by a throw of the dice. `field` is each side's report, the attacker's first.
  autoFrom(e, field) {
    if (field?.length !== 2) return this.autoResolve(e);
    const ids = [e.att, e.def], was = [];
    const put = (id, troops, hp) => { const st = this.s.gens[id]; if (!st) return; was.push([st, st.troops, st.hp]); st.troops = Math.max(0, Math.min(st.troops, troops)); if (hp !== undefined) st.hp = Math.max(1, Math.min(st.hp, hp)); };
    const others = (sd, i) => (sd.corps || []).filter((c) => c.gen && c.gen !== ids[i] && this.s.gens[c.gen]);
    field.forEach((sd, i) => { put(ids[i], sd.troops, sd.hp); for (const c of others(sd, i)) put(c.gen, c.troops); });
    const r = this.autoResolve(e);
    for (const [st, troops, hp] of was.reverse()) { st.troops = troops; st.hp = hp; } // (applyResult counts everybody lost since the battle began)
    field.forEach((sd, i) => {
      r.sides[i].kos += sd.kos || 0;
      for (const c of others(sd, i)) if (!r.sides[i].corps.some((x) => x.gen === c.gen)) r.sides[i].corps.push({ key: c.gen, gen: c.gen, troops: c.troops }); // (an army wiped out before the end)
    });
    return Object.assign(r, { off: true });
  }
  autoResolve(e) {
    const { A, D, a, d, sa, sd, sup } = this.fightWeights(e), lost = this.hopeless(e);
    let pa = a * rand(0.8, 1.25) + sa, pd = d * rand(0.8, 1.25) + sd;
    if (lost === 0) pa = Math.min(pa, pd * rand(0.1, 0.3)); else if (lost === 1) pd = Math.min(pd, pa * rand(0.1, 0.3));
    const winner = pa >= pd ? 0 : 1;
    const ratio = Math.min(pa, pd) / Math.max(pa, pd);
    const sides = [A, D].map((sd, i) => {
      const won = i === winner;
      const lossK = won ? clamp(ratio * 0.7, 0.05, 0.85) : clamp(0.55 + (1 - ratio) * 0.5, 0.4, 1);
      const gs = genStats(sd.gen, sd.state);
      return {
        corps: sup[i].map((x) => ({ key: x, gen: x, troops: Math.max(0, Math.round(this.s.gens[x].troops * (1 - lossK * 0.7))) })),
        troops: Math.max(0, Math.round(sd.troops * (1 - lossK))),
        hp: won ? Math.max(1, Math.round(sd.hp - gs.maxhp * ratio * 0.5)) : 0,
        dead: !won, kos: Math.round((i === 0 ? D.troops : A.troops) * (won ? 0.8 : 0.4)),
      };
    });
    if (lost >= 0) [A, D].forEach((sd, i) => { sides[1 - i].kos = Math.round(sd.troops) - sides[i].troops; }); // (a handful do not cut down more than the winner lost)
    return { winner, auto: true, defeated: true, sides };
  }

  // What a flawless victory brings side `i` of `e` (0 the attacker): `xp` to each of its officers who still has something to
  // learn (`learns`), and `gold` to the lord. `who`: the officers who fought, when it was not the army's own commander.
  // (Asked by the banner as the battle ends, and paid here when it is settled.)
  wholeGain(e, i, who = [i ? e.def : e.att]) {
    const mine = this.isHuman(i ? e.defFac : e.attFac), learns = who.filter((x) => this.isHuman(this.st(x)?.faction) && this.st(x).lv < 40);
    return { ids: who, learns, xp: learns.length ? WHOLE_XP : 0, gold: mine ? WHOLE_GOLD : 0 };
  }

  // result: {winner:0|1 (0 = attacker), sides:[{troops,hp,dead,kos}], withdraw, timeout}
  applyResult(e, r) {
    const s = this.s, toll = this.toll = []; // (what became of each officer, for the card that tells it: js/aftermath.js)
    const ids = [e.att, e.def];
    const lines = [];
    const involves = e.attFac === s.player || e.defFac === s.player;
    if (involves) s.stats.battles++;
    // (Warlords: the one seated is counted above, another lord here)
    for (const f of [e.attFac, e.defFac]) if (f !== s.player) { const L = this.ledgerOf(f); if (L) L.stats.battles++; }
    const fell = []; // [officer, men lost] on a player's side: some of them find their way back (see below)
    const col = e.kind === 'siege' && this.isHuman(e.attFac) ? marched(this, e, r) : null; // (his column as it came, for the advice after a third failure: js/setback.js)
    ids.forEach((id, i) => {
      const st = s.gens[id];
      const sd = r.sides[i];
      delete st.drilled;
      if (this.isHuman(st.faction)) fell.push([id, Math.round(st.troops) - Math.max(0, sd.troops)]);
      st.troops = Math.max(0, sd.troops);
      st.hp = Math.max(1, sd.hp || 1);
      const won = r.winner === i;
      const xp = 35 + (sd.kos || 0) * 0.6 + (won ? 60 : 0) + (won && r.defeated ? 50 : 0);
      const lv0 = st.lv;
      this.addXp(id, xp);
      if (st.lv > lv0 && st.faction === s.player) lines.push({ t: `${GEN[id].name} reached level ${st.lv}!`, c: 'lvup' });
      // a champion who rode out in his place (Guan Yu for the alliance) learns from the duel himself
      if (r.champ?.side === i) for (const x of r.champ.ids) {
        const sx = x !== id && s.gens[x];
        if (!sx) continue;
        const l0 = sx.lv;
        this.addXp(x, xp);
        if (sx.faction === s.player) { (s.fought ||= {})[x] = (s.fought[x] || 0) + 1; if (sx.lv > l0) lines.push({ t: `${GEN[x].name} reached level ${sx.lv}!`, c: 'lvup' }); }
      }
      // the officers who supported him count their own losses and learn from the day
      for (const c of sd.corps || []) {
        const sx = c.gen && c.gen !== id ? s.gens[c.gen] : null;
        if (!sx) continue;
        const lost = Math.max(0, Math.round(sx.troops) - c.troops);
        if (this.isHuman(sx.faction)) fell.push([c.gen, lost]);
        sx.troops = Math.max(0, Math.min(sx.troops, c.troops));
        delete sx.drilled;
        const l0 = sx.lv;
        this.addXp(c.gen, 20 + (won ? 30 : 0));
        if (sx.faction === s.player) {
          if (lost > 0) lines.push({ t: `${GEN[c.gen].name}'s ${TROOPS[sx.type].name.toLowerCase()} lost ${lost} men.`, c: '' });
          if (sx.lv > l0) lines.push({ t: `${GEN[c.gen].name} reached level ${sx.lv}!`, c: 'lvup' });
        }
      }
    });
    // won on the field, and the officer took no damage (js/flawless.js): he learns more from such a day, and his lord has the gold
    const hale = r.sides.findIndex((x) => x?.whole);
    if (hale >= 0) {
      const G = this.wholeGain(e, hale, r.champ?.side === hale ? r.champ.ids : undefined);
      if (G.gold) this.ledgerOf(hale ? e.defFac : e.attFac).gold += G.gold;
      G.ids.forEach((x, i) => {
        const l0 = s.gens[x].lv, xp = G.learns.includes(x) ? G.xp : 0, gold = i ? 0 : G.gold;
        if (xp) this.addXp(x, xp);
        if (xp || gold) lines.push({ t: xp && gold ? `${GEN[x].name} won unhurt: +${xp} XP, +${gold} gold.` : xp ? `${GEN[x].name} won unhurt: +${xp} XP.` : `${GEN[x].name} won unhurt: +${gold} gold.`, c: 'good' });
        if (s.gens[x].lv > l0) lines.push({ t: `${GEN[x].name} reached level ${s.gens[x].lv}!`, c: 'lvup' });
      });
    }
    const W = ids[r.winner], L = ids[1 - r.winner];
    const wSt = s.gens[W], lSt = s.gens[L];
    const slips = !!r.withdraw && this.cutOff(e, lSt.faction); // (he leaves the field with his road home cut: it costs him what it costs before a battle)
    // (his column has shared the beating: see spent)
    for (const c of r.sides[1 - r.winner].corps || []) { const a = c.gen && c.gen !== L && this.armyOf(c.gen); if (a) a.beat = s.day; }
    if (r.winner === 0 && e.attFac === s.player) s.stats.wins++;
    if (r.winner === 1 && e.defFac === s.player) s.stats.wins++;
    if (involves && !r.withdraw) s.downs = wSt.faction === s.player ? 0 : (s.downs || 0) + 1; // (lost one after another: see rally)
    // his officers who took the field: they are the chapter's veterans if he wins it (js/career.js)
    if (involves) for (const id of new Set([...ids, ...r.sides.flatMap((sd) => (sd.corps || []).map((c) => c.gen))])) if (id && s.gens[id]?.faction === s.player) (s.fought ||= {})[id] = (s.fought[id] || 0) + 1;
    // the story's own battles by their titles, and how the player's side came out of them (a chapter's feat, js/career.js)
    if (involves && e.title) (s.told ||= {})[e.title] = Math.max(s.told?.[e.title] || 0, wSt.faction === s.player || r.escaped ? 1 : 0);
    // fate of loser
    let fate;
    const lRuler = this.isRuler(L);
    const fleeTo = this.nearestOwnCity(L, e.kind === 'siege' && r.winner === 0 ? e.city : null);
    const lordEscapes = lRuler && lSt.faction === s.player && this.difficulty?.lordEscapes;
    const captureChance = r.withdraw || lordEscapes ? 0 : r.timeout ? 0.1 : lRuler ? 0.35 : 0.55;
    const from = lSt.faction, dies = r.fate || r.withdraw || r.escaped ? 0 : this.deathOdds(L) * (r.timeout ? 0.3 : 1);
    if (r.fate === 'slain' || chance(dies)) {
      fate = 'slain';
      toll.push({ g: L, k: 'slain', from: lSt.faction, by: wSt.faction });
      this.removeArmy(L);
      lSt.status = 'dead';
      lSt.city = null;
    } else if (r.fate === 'captured') {
      fate = 'captured';
      this.captureGen(L, wSt.faction, W);
    } else if (fleeTo && (r.fate === 'fled' || GEN[L].elusive || this.hasPart(L) || !chance(captureChance))) {
      // an `elusive` officer (scenario field) always gets away while his side still has a city to run to:
      // the story needs him later in the chapter (Lu Bu at Puyang flees to Liu Bei only at the very end)
      fate = 'fled';
      if (!r.quiet && !r.escaped) toll.push({ g: L, k: 'fled', from: lSt.faction, to: fleeTo });
      this.removeArmy(L);
      lSt.city = fleeTo;
      lSt.hp = Math.max(lSt.hp, 1);
      if (slips) {
        const lost = Math.round(lSt.troops * CUT_LOSS);
        lSt.troops -= lost;
        if (lost) lines.push({ t: `${GEN[L].name} slips home through enemy land. Men lost on the way: ${lost}.`, c: involves && lSt.faction === s.player ? 'bad' : '' });
      }
    } else if (!fleeTo && this.slipsAway(L)) {
      fate = 'gone';
      toll.push({ g: L, k: 'gone', from: lSt.faction });
    } else if (!fleeTo && this.mayHide(L, e.kind === 'siege' && r.winner === 0 ? e.city : null) && !chance(r.withdraw ? 0.2 : LAST)) {
      fate = 'hid';
      toll.push({ g: L, k: 'hid', from });
      this.goToGround(L, e.city);
    } else {
      fate = 'captured';
      this.captureGen(L, wSt.faction, W);
    }
    // reputation: a feared lord's foes may choose death over capture; a merciful lord's may surrender
    const rp = s.rep || REP0;
    if (wSt.faction === s.player && !lRuler && !r.fate) {
      if (fate === 'captured' && !this.storyOfficer(L) && chance(rp.dread / 170)) {
        s.gens[L].status = 'dead'; s.gens[L].captor = null; s.gens[L].city = null;
        fate = 'defiant';
        toll.find((x) => x.g === L).k = 'defiant';
      } else if (fate === 'fled' && !GEN[L].elusive && !this.hasPart(L) && chance(rp.virtue / 350)) { // an elusive officer never gives himself up
        toll.length = 0; // (he had got away, and comes back)
        this.captureGen(L, wSt.faction, W);
        fate = 'surrendered';
        toll.find((x) => x.g === L).k = 'surrendered';
      }
    }
    // his treasures: to the winner, or lost on the field, or still his (js/finds.js)
    const kept = r.fate || r.withdraw || r.escaped ? null : { slain: 'dead', defiant: 'dead', captured: 'caught', hid: 'hid', fled: 'fled' }[fate];
    if (kept) this.booty(L, kept, { by: wSt.faction, who: W, from, city: e.city || e.road?.[0], lines });
    const res = { e, r, W, L, fate, lines, toll, cityTaken: false, nextDefender: null };
    // the villages hide a good lord's wounded and send them back (js/repute.js), to each officer who got away himself
    const home = {};
    for (const [id, lost] of fell) {
      const st = s.gens[id], f = st.faction;
      if (st.status !== 'active' || lost <= 0) continue;
      const n = Math.min(Math.round(lost * this.repute(f).home), Math.floor(this.maxTroops(id) - st.troops));
      if (n > 0) { st.troops += n; home[f] = (home[f] || 0) + n; }
    }
    // (at a table of lords the winner is seated here: each player's men are named, or the loser never hears of theirs)
    if (s.lords) for (const f of Object.keys(home)) { const n = home[f], lord = C.FACTIONS[f].name; if (this.isHuman(f)) lines.push({ t: n === 1 ? `${lord}: 1 of the wounded finds a way back. The villages hid one.` : `${lord}: ${n} of the wounded find their way back. The villages hid them.`, c: 'good', name: 'virtue' }); }
    const back = s.lords ? 0 : home[s.player];
    if (back) lines.push({ t: back === 1 ? '1 of your wounded finds a way back: the villages hid one.' : `${back} of your wounded find their way back: the villages hid them.`, c: 'good', name: 'virtue' });
    // an officer of the player's taken or slain in the fight, and not by the story (a badge asks: js/career.js)
    if (!r.fate && (fate === 'captured' || fate === 'slain') && (L === e.att ? e.attFac : e.defFac) === s.player) s.stats.lost = (s.stats.lost || 0) + 1;
    // (at a table of lords everybody reads this report: the lord is named)
    const lordW = s.lords ? GEN[C.FACTIONS[wSt.faction]?.ruler]?.name : null;
    if (fate === 'defiant') lines.push({ t: lordW ? `${GEN[L].name} chose death in battle rather than face the executioners of ${lordW}!` : `${GEN[L].name} chose death in battle rather than face your executioners!`, c: 'bad' });
    if (fate === 'surrendered') { lines.push({ t: lordW ? `Trusting the mercy of ${lordW}, ${GEN[L].name} lays down arms and surrenders!` : `Trusting your mercy, ${GEN[L].name} lays down arms and surrenders!`, c: 'good' }); s.stats.captured++; }
    if (fate === 'slain') lines.push({ t: `${GEN[L].name} has fallen in battle!`, c: wSt.faction === s.player ? 'good' : 'bad', told: true });
    else if (fate === 'captured') {
      lines.push({ t: `${GEN[L].name} was captured by ${fac(wSt.faction).name}!`, c: wSt.faction === s.player ? 'good' : 'bad', told: true });
      if (wSt.faction === s.player) s.stats.captured++;
    } else if (fate === 'fled' && !(r.quiet && !r.escaped)) lines.push(r.escaped && r.heldLine ? { t: r.heldLine, c: 'good' } : { t: `${GEN[L].name} fled to ${CITY[fleeTo].name}.`, c: '', told: !r.escaped });
    else if (fate === 'gone') lines.push({ t: `${GEN[L].name} got away in the confusion, with nowhere left to go.`, c: '', told: true });
    else if (fate === 'hid') lines.push({ t: `${GEN[L].name} has no town left to run to, and goes into hiding.`, c: '', told: true });
    // siege continuation
    if (e.kind === 'siege') {
      if (r.winner === 0) {
        let nd = this.bestDefender(e.city, W);
        const broken = nd && this.garrisonBroken(e.city, wSt.faction, e);
        if (broken) { lines.push(...this.openGate(e.city, wSt.faction, W, broken)); nd = null; }
        if (nd) {
          res.nextDefender = nd;
        } else {
          this.capture(e.city, wSt.faction, W, 'battle');
          const a = this.armyOf(W);
          if (a) this.garrison(a, e.city);
          overcome(this, e);
          res.cityTaken = true;
          lines.push({ t: `${CITY[e.city].name} falls to ${fac(wSt.faction).name}!`, c: wSt.faction === s.player ? 'good' : 'bad', told: true });
        }
      } else {
        // (the attacker is thrown back: his fate is settled above)
        if (!r.withdraw && !r.escaped && !r.quiet) res.setback = setback(this, e, r, col);
      }
    } else {
      // field: winner continues marching
    }
    this.emit('log', this.describe(res), involves ? (wSt.faction === s.player || (r.escaped && r.heldLog) ? 'good' : 'bad') : '', wSt.faction);
    this.toll = null;
    this.emit('battle', res);
    this.checkFactions();
    return res;
  }

  describe(res) {
    const { e, W, L } = res;
    // (a duel is told by the names of those who fought it)
    const ch = res.r?.champ, who = (id) => (ch && id === (ch.side === 0 ? e.att : e.def) ? GEN[ch.ids[0]] : GEN[id]).name;
    const wn = who(W), ln = who(L);
    if (res.r?.escaped && res.r.heldLog) return res.r.heldLog; // a story stand that held, in the story's words
    if (e.kind === 'siege') {
      if (res.cityTaken) return `${wn} took ${CITY[e.city].name} from ${fac(e.defFac).name}.`;
      if (res.W === e.def) return `${wn} repelled ${ln} at ${CITY[e.city].name}.`;
      return `${wn} defeated ${ln} at ${CITY[e.city].name}.`;
    }
    return `${wn} defeated ${ln} in the field.`;
  }

  // continue siege with next defender (AI or after player choice)
  continueSiege(prev) {
    // a story event may have handed the city over when the last defender fell (White Gate Tower at Xiapi)
    if (this.s.cities[prev.e.city]?.owner !== prev.e.defFac) return;
    const e = { kind: 'siege', att: prev.W, city: prev.e.city, armyA: this.armyOf(prev.W)?.id };
    this.encounter(e);
  }

  nearestOwnCity(genId, exclude) {
    const st = this.s.gens[genId];
    const f = st.faction;
    let own = this.citiesOf(f).filter((c) => c !== exclude);
    if (!own.length) return null;
    let from = st.city;
    const a = this.armyOf(genId);
    if (a) from = a.path[a.t > 0.5 ? a.i + 1 : a.i];
    if (!from) return own[0];
    // An officer running a gauntlet home (a `reach` objective whose flag is set: Cao Cao after the fire) can only
    // fall back along roads open to him through his own ground; he is never carried past the ambushes to safety.
    const run = C.scenario?.objectives?.win?.find((o) => o.type === 'reach' && o.officer === genId && (!o.flag || this.s.flags[o.flag]));
    if (run) {
      const seen = new Set([from]), q = [from], ok = new Set(own);
      own = [];
      while (q.length) {
        const c = q.shift();
        if (ok.has(c)) own.push(c);
        for (const n of ADJ[c] || []) {
          if (seen.has(n) || !this.roadOpen(c, n, f) || this.s.cities[n].owner !== f || n === exclude) continue;
          seen.add(n); q.push(n);
        }
      }
      if (!own.length) return null;
    }
    const F = CITY[from];
    own.sort((x, y) => Math.hypot(CITY[x].lon - F.lon, CITY[x].lat - F.lat) - Math.hypot(CITY[y].lon - F.lon, CITY[y].lat - F.lat));
    return own[0];
  }

  // The chance that a beaten officer dies of the fight. (On Easy the player's own are twice as lucky.)
  deathOdds(id) {
    const st = this.s.gens[id];
    if (this.isRuler(id) || GEN[id].elusive || (C.scenario && (this.storyOfficer(id) || this.hasPart(id)))) return 0;
    return DEATH * (DARING[nature(GEN[id])] ?? 1) * (this.difficulty?.lordEscapes && this.isHuman(st.faction) ? 0.5 : 1);
  }
  // May he go to ground when he has no town to run to? A lord only when his house falls with him (`lost`: the town that
  // is falling), and in a chapter nobody the story still speaks of.
  mayHide(id, lost = null) {
    const f = this.s.gens[id].faction;
    if (C.scenario && (this.isRuler(id) || this.storyOfficer(id))) return false;
    return !this.isRuler(id) || (this.citiesOf(f).every((c) => c === lost) && !this.gensIn(lost || '', f).some((x) => x !== id));
  }
  goToGround(id, not = null) {
    const st = this.s.gens[id];
    this.removeArmy(id);
    delete st.feign; delete st.leaving; delete st.vouched; // (what they swore, or held against their lord, ends with the service)
    Object.assign(st, { status: 'hidden', exile: st.faction, faction: null, captor: null, city: pick(C.CITIES.filter((c) => c.id !== not)).id, troops: 10, hp: Math.max(1, st.hp) });
  }
  // What happens to a beaten officer's treasures, for the report (`toll`: k 'spoil' or 'strewn').
  booty(id, fate, x) {
    const own = C.scenario && this.isHuman(x.from) ? ownGear(id) : null, got = spoils(this, { id, fate, own, ...x });
    for (const t of got) {
      this.toll?.push(t);
      x.lines?.push(t.k === 'spoil' ? { t: `${fac(x.by).name} wins ${the(ITEM[t.i].name)} from ${GEN[id].name}.`, c: x.by === this.s.player ? 'good' : 'bad', told: true } : { t: `${GEN[id].name} loses ${the(ITEM[t.i].name)} on the field, to be found again in another town.`, c: '', told: true });
    }
    if (got.length) this.emit('roster');
    return got;
  }

  // A captive is held in a town of the captor's (`cell`), and whoever takes that town takes the prison with it (capture()).
  cellFor(f, near) {
    const own = this.citiesOf(f), N = CITY[near];
    if (!N || own.includes(near)) return own.includes(near) ? near : own[0] || null;
    const far = (c) => Math.hypot(CITY[c].lon - N.lon, CITY[c].lat - N.lat);
    return own.sort((a, b) => far(a) - far(b))[0] || null;
  }
  // `by`: the officer who took them, remembered when the captor is the player; `at`: the town, if it is not the one he stands in
  captureGen(id, captor, by, at = null) {
    const st = this.s.gens[id], a = this.armyOf(id);
    this.toll?.push({ g: id, k: 'captured', from: st.faction, by: captor });
    st.cell = this.cellFor(captor, at || (a ? a.path[a.t > 0.5 ? a.i + 1 : a.i] : st.city));
    this.removeArmy(id);
    st.status = 'captive';
    st.captor = captor;
    st.city = null;
    delete st.vouched; delete st.spy;
    oneMore(st, 'caught', captor);
    st.beatBy = by || null;
  }

  // A garrison with nobody left to man the wall (under five men between all its officers) does not ride out to fight:
  // the gate opens. (Before, each beaten officer who had fled there came out alone, with no men and 1 HP, and the
  // player fought a whole battle against him.) Only for a player's attack on a computer side; a town whose lord is
  // inside, or whose fall the story tells through a battle, is still fought for.
  // Before a dreaded lord (js/repute.js) more than a handful give up: all who are many times outnumbered by the army at
  // the gate (`e`, its battle), unless one of those inside has sworn never to. 'few', 'dread', or false.
  garrisonBroken(c, attF, e = null) {
    const s = this.s, own = s.cities[c].owner;
    if (!this.isHuman(attF) || !own || this.isHuman(own)) return false;
    const ids = this.gensIn(c), men = ids.reduce((n, id) => n + s.gens[id].troops, 0);
    if (!ids.length || ids.some((id) => this.isRuler(id))) return false;
    const why = men < 5 ? 'few' : 'dread', bar = this.repute(attF).gates;
    if (why === 'dread' && (!bar || !e || ids.some((id) => GEN[id].steadfast) || men > this.battleCorps(e.att, e).reduce((n, x) => n + x.troops, 0) * bar)) return false;
    return !(C.scenario?.events || []).some((ev) => {
      if ((ev.trigger !== 'battle_start' && ev.trigger !== 'battle_end') || (ev.once !== false && s.fired[ev.id])) return false;
      const w = ev.when || {};
      if ((w.flag && !s.flags[w.flag]) || (w.notFlag && s.flags[w.notFlag])) return false;
      if (w.city) return w.city === c;
      return [w.def, w.officer, w.loser, w.fights].some((id) => id && ids.includes(id));
    }) && why;
  }
  // What becomes of those inside: one in two is taken at the gate, the others get away (capture() below sends them).
  openGate(c, f, by, why = 'few') {
    const lines = [], feared = why === 'dread', s0 = this.s.cities[c].owner;
    if (feared) { lines.push({ t: `${CITY[c].name} opens its gate: nobody inside will fight you.`, c: 'good', name: 'dread' }); this.emit('gate', { city: c, by: f }); }
    // (each sentence whole, for js/lang.js)
    const T = CITY[c].name, gone = (id) => (feared ? `${GEN[id].name} will not face you at ${T}, and is gone when the gate opens.` : `${GEN[id].name} has no men left to hold ${T}, and is gone when the gate opens.`);
    const held = (id) => (feared ? `${GEN[id].name} will not face you at ${T}, and is taken at the gate.` : `${GEN[id].name} has no men left to hold ${T}, and is taken at the gate.`);
    const fled = (id, to) => (feared ? `${GEN[id].name} will not face you at ${T}, and flees to ${CITY[to].name}.` : `${GEN[id].name} has no men left to hold ${T}, and flees to ${CITY[to].name}.`);
    for (const id of this.gensIn(c)) {
      const to = this.nearestOwnCity(id, c);
      if (!to && this.slipsAway(id)) { this.toll?.push({ g: id, k: 'gone', from: s0 }); lines.push({ t: gone(id), c: 'good' }); continue; }
      const taken = !to || (!GEN[id].elusive && !this.hasPart(id) && chance(0.5));
      if (taken) { this.captureGen(id, f, by); const own = this.ledgerOf(f); if (own?.stats) own.stats.captured++; this.booty(id, 'caught', { by: f, who: by, from: s0, city: c }); }
      lines.push({ t: taken ? held(id) : fled(id, to), c: 'good' });
    }
    return lines;
  }

  // `how` it came about: 'battle', 'gate' (nobody left to hold it: openGate), 'empty' (nobody inside), or 'story'. Said with
  // the news (`city`), and with it what became of the officers inside, so that no town is lost without a word (js/aftermath.js).
  capture(c, f, byGen, how = 'story') {
    const s = this.s, was = this.toll, toll = this.toll = (how === 'battle' || how === 'gate') && was ? was : [];
    const old = s.cities[c].owner, brought = old ? this.cityYield(c) : null; // (what the old master loses with it each week)
    s.cities[c].owner = f;
    s.cities[c].fort = Math.max(1, s.cities[c].fort - 1);
    if (s.flooded?.[c]) { delete s.flooded[c]; this.emit('flood', c, false); } // the new master mends the dykes
    const led = this.ledgerOf(f); // (the lord seated now, or another lord of Warlords: an empty town taken on the march)
    if (led) {
      const pl = plunder(CITY[c], s.cities[c]);
      led.gold += pl.gold; led.food += pl.food;
      // (only what there was: "+0 food" read as a fault)
      const N = CITY[c].name, W = fac(f).name, both = pl.gold > 0 && pl.food > 0;
      this.emit('log', s.lords ? both ? `${N}'s stores go to ${W}: +${pl.gold} gold, +${pl.food} food.` : pl.gold > 0 ? `${N}'s stores go to ${W}: +${pl.gold} gold.` : `${N}'s stores go to ${W}: +${pl.food} food.`
        : both ? `${N}'s stores are yours: +${pl.gold} gold, +${pl.food} food.` : pl.gold > 0 ? `${N}'s stores are yours: +${pl.gold} gold.` : `${N}'s stores are yours: +${pl.food} food.`, 'good', f);
    }
    // any remaining garrison of old owner flees / captured
    for (const id of Object.keys(s.gens)) {
      const st = s.gens[id];
      if (st.status === 'active' && st.city === c && st.faction !== f) {
        const to = this.nearestOwnCity(id, c);
        const from = st.faction;
        if (to) { st.city = to; if (!toll.some((x) => x.g === id)) toll.push({ g: id, k: 'fled', from, to }); }
        else if (this.slipsAway(id)) toll.push({ g: id, k: 'gone', from });
        else if (this.mayHide(id, c) && !chance(LAST)) { toll.push({ g: id, k: 'hid', from }); this.goToGround(id, c); this.booty(id, 'hid', { by: f, who: byGen, from, city: c }); }
        else { this.captureGen(id, f); this.booty(id, 'caught', { by: f, who: byGen, from, city: c }); }
      }
    }
    this.takePrison(c, f, toll);
    this.supply();
    this.goalCheck();
    this.toll = how === 'gate' ? null : was || null; // (a battle's own goes on: applyResult)
    this.emit('city', c, old, f, byGen, { how, toll: toll.map((x) => ({ ...x })), gold: Math.round(brought?.gold || 0), food: Math.round(brought?.food || 0) });
    if (old) this.checkFactions(old, how === 'story' ? null : f, c);
  }

  // Whoever takes a town takes the prisoners in it: their own officers are free (and stay there), an ally's go home, and
  // the rest change jailers. In a chapter, somebody its story still speaks of is moved to another town of the captor's first.
  takePrison(c, f, toll) {
    const s = this.s, pal = allyOf(this, f);
    for (const id of Object.keys(s.gens)) {
      const st = s.gens[id], from = st.captor;
      if (st.status !== 'captive' || st.cell !== c || from === f) continue;
      const own = st.faction;
      if (own === f || (own && own === pal && this.citiesOf(own).length)) {
        const home = own === f ? c : this.cellFor(own, c);
        Object.assign(st, { status: 'active', captor: null, army: null, city: home, troops: Math.min(st.troops || 0, 10) });
        delete st.vouched; delete st.cell;
        toll.push({ g: id, k: 'freed', from, by: f, own, to: home });
        if (this.isHuman(own)) {
          this.emit('log', `${GEN[id].name} is freed from the prison of ${CITY[c].name}.`, 'good', own);
          this.emit('drama', { kind: 'home', gen: id, from, faction: own, city: home, jail: c });
        }
        continue;
      }
      const other = C.scenario && this.isHuman(from) && this.storyOfficer(id) ? this.citiesOf(from).find((x) => x !== c) : null;
      if (other || !f) { st.cell = other || null; continue; }
      st.captor = f;
      delete st.vouched;
      oneMore(st, 'caught', f);
      st.beatBy = null;
      toll.push({ g: id, k: 'handed', from, by: f, own });
    }
  }

  /** Houses with no town left are gone. `house` has just lost its last one, town `c`, to side `by` (js/prize.js). */
  checkFactions(house = null, by = null, c = null) {
    const s = this.s;
    let prize = null;
    if (C.scenario) this.checkObjectives();
    for (const f of Object.keys(s.facs)) {
      if (!s.facs[f].alive) continue;
      if (this.citiesOf(f).length === 0) {
        s.facs[f].alive = false;
        // remaining officers scatter or are taken
        const adrift = [];
        for (const id of Object.keys(s.gens)) {
          const st = s.gens[id];
          if (st.faction !== f || st.status !== 'active') continue;
          this.goToGround(id);
          adrift.push(id);
        }
        // The prisons are opened: whoever still has a side goes home to it, the rest wander. (They all wandered: a
        // player broke the side that held an officer of theirs, and lost the officer without a word.)
        const home = [];
        for (const id of this.captivesOf(f)) {
          const st = s.gens[id], own = st.faction;
          st.captor = null;
          if (own && own !== f && s.facs[own]?.alive && this.citiesOf(own).length) {
            st.status = 'active'; st.army = null;
            st.city = this.citiesOf(own).includes(C.FACTIONS[own].capital) ? C.FACTIONS[own].capital : this.citiesOf(own)[0];
            st.troops = Math.min(st.troops || 0, 10);
            if (this.isHuman(own)) { home.push(id); this.emit('log', `${GEN[id].name} is freed from prison, and comes home to ${CITY[st.city].name}.`, 'good', own); }
            continue;
          }
          st.status = 'hidden';
          st.faction = null;
          st.city = pick(C.CITIES).id;
        }
        const taker = f === house ? by : null, won = fallen(this, f, taker, c);
        prize ||= won;
        this.emit('fall', f, taker, c);
        scatter(this, f, adrift.filter((id) => id !== won?.gen)); // (the best of them ask for a place elsewhere: js/defect.js)
        for (const id of home) this.emit('drama', { kind: 'home', gen: id, from: f, faction: s.gens[id].faction, city: s.gens[id].city });
        // Warlords: a fallen lord is out, and the game ends when one is left standing (alone from the start: when
        // that one falls). js/lords.js names the winner.
        if (s.lords) {
          // (a lord the computer plays at the table, `s.rivals`, falls the same way; `out` counts every fall so far)
          const L = s.lords.find((x) => x.fac === f), R = s.rivals?.find((x) => x.fac === f);
          const fallen = () => [...s.lords, ...(s.rivals || [])].filter((x) => x.fell).length;
          if (L && !L.fell) {
            L.fell = s.week; L.fellTo = taker; L.fellAt = c;
            L.out = fallen();
            this.emit('lordfall', s.lords.indexOf(L));
          } else if (R && !R.fell) {
            R.fell = s.week; R.fellTo = taker; R.fellAt = c;
            R.out = fallen();
            this.emit('rivalfall', s.rivals.indexOf(R));
          }
          if ((L || R) && !s.over && this.lordsDone()) { s.over = 'lords'; this.emit('over', 'lords'); }
        }
        else if (f === s.player && !s.over) { s.over = 'defeat'; this.emit('over', 'defeat'); }
      }
    }
    if (C.scenario) this.checkObjectives();
    else if (s.lords) {
      // (with others at the table, one lord holding every town has already seen them fall; alone, this is the end)
      // (and so it is for the last lord at the table, who has played on)
      if (!s.over && (s.lordsCfg?.on === 'realm' || (!s.rivals && s.lords.length === 1)) && this.oneRealm() && this.isHuman(Object.values(s.cities)[0].owner)) { s.over = 'lords'; this.emit('over', 'lords'); }
    }
    else if (!s.over && Object.values(s.cities).every((c) => c.owner === s.player)) {
      s.over = 'victory';
      this.emit('over', 'victory');
    }
    if (prize && !s.over) this.emit('drama', { kind: 'conquest', house, faction: by }); // (the player chooses: js/prizeui.js)
  }

  // Scenario win/lose conditions: win = all satisfied, lose = any satisfied.
  objectiveMet(o) {
    const s = this.s;
    switch (o.type) {
      case 'capture': return s.cities[o.city]?.owner === s.player;
      case 'hold': return s.cities[o.city]?.owner === s.player;
      case 'lose_city': return s.cities[o.city]?.owner !== s.player;
      case 'lose_all': return (o.cities || []).every((c) => s.cities[c]?.owner !== s.player); // every listed city lost
      case 'captured': return ['captive', 'dead'].includes(s.gens[o.officer]?.status);
      case 'deadline': { const w = this.deadlineWeek(o); return w != null && s.week > w; }
      case 'flag': return !!s.flags[o.flag];
      case 'faction_fallen': return !s.facs[o.faction]?.alive;
      case 'hungry': return (s.hungry || 0) >= (o.weeks || 1); // the army has gone this many weeks in a row without grain
      case 'reach': return this.standsIn(o.officer, o.city) && s.gens[o.officer].faction === s.player && (!o.flag || !!s.flags[o.flag]); // he is home
      default: return false;
    }
  }
  // What stops a deadline's clock (`unless`): a flag, or a list of cases, any one of which stops it. A case is
  // { flag, owner: { city: side } } as in a story event's `when` ('player' is the player's side). A case with an
  // `owner` part only holds the clock (the towns can be lost again); one without it stops the clock for good.
  // Returns 'run', 'held', or 'off'.
  clock(o) {
    const s = this.s, u = o.unless;
    // every town the chapter asks for is in the player's hands: only the story's last scene is left to play, and
    // no week limit ends a chapter that is waiting for it (the towns can be lost again, so the clock is only held)
    const towns = (C.scenario?.objectives?.win || []).filter((w) => w.type === 'capture');
    if (towns.length && towns.every((w) => s.cities[w.city]?.owner === s.player)) return 'held';
    if (o.flag && !s.flags[o.flag]) return 'off'; // (the clock only runs once this flag is set: Fan given up)
    if (o.after && !(s.flags[o.after] && s.flagAt?.[o.after] != null)) return 'off';
    if (!u) return 'run';
    const cases = (typeof u === 'string' ? [{ flag: u }] : [].concat(u)).filter((c) => (!c.flag || !!s.flags[c.flag])
      && Object.entries(c.owner || {}).every(([city, f]) => s.cities[city]?.owner === (f === 'player' ? s.player : f)));
    return !cases.length ? 'run' : cases.some((c) => !c.owner) ? 'off' : 'held';
  }
  // The week a deadline falls on, or null while its clock is not running. `week`: a fixed week. `after` + `weeks`:
  // that many weeks from the week the story flag `after` was set (Xiapi: ten weeks from the flood); with a `week`
  // as well, whichever is later (Wancheng: week 20, or three weeks from the day the bridges to Rang stand).
  deadlineWeek(o) {
    if (this.clock(o) !== 'run') return null;
    return o.after ? Math.max(o.week ?? 0, this.s.flagAt[o.after] + o.weeks) : o.week;
  }
  // The week limit that counts now: the earliest deadline whose clock is running, as { week, of: the objective }.
  // Null if no clock is running (the scenario has none, or the story has stopped it).
  deadline() {
    return (C.scenario?.objectives?.lose || []).filter((o) => o.type === 'deadline').map((o) => ({ week: this.deadlineWeek(o), of: o }))
      .filter((d) => d.week != null).sort((a, b) => a.week - b.week)[0] || null;
  }
  // The goal on the screen keeps up with the map: see the `objective` action in js/events.js.
  goalLine() {
    const g = this.s.goal, mine = (c) => this.s.cities[c]?.owner === this.s.player;
    if (!g) return null;
    const text = g.then && g.towns?.length && g.towns.every(mine) ? g.then : g.text;
    const gone = (g.hold || []).filter((c) => this.s.cities[c] && !mine(c)).map((c) => CITY[c].name);
    return gone.length ? `Take back ${gone.length > 1 ? `${gone.slice(0, -1).join(', ')}${gone.length > 2 ? ',' : ''} and ${gone[gone.length - 1]}` : gone[0]}. ${text}` : text;
  }
  goalCheck() {
    const line = this.goalLine();
    if (line === null || line === this.s.objective) return;
    this.s.objective = line;
    this.emit('goal', line);
  }

  checkObjectives() {
    const s = this.s;
    const ob = C.scenario?.objectives;
    if (!ob || s.over) return;
    // (a week limit is judged when a week ends, not in the middle of one: a clock that starts again mid-week,
    // as Xiapi's does when a dyke is lost after the thaw, leaves the rest of that week to put things right)
    const lost = (ob.lose || []).find((o) => !(o.notFlag && s.flags[o.notFlag]) && (o.type !== 'deadline' || this.weekTurn) && this.objectiveMet(o)); // (`notFlag`: a rule the story has switched off)
    if (lost) { s.over = 'defeat'; s.overText = lost.text || ''; this.emit('over', 'defeat'); return; }
    if ((ob.win || []).length && ob.win.every((o) => this.objectiveMet(o))) { s.over = 'victory'; s.overText = ''; this.emit('over', 'victory'); }
  }

  addXp(id, xp, upTo = 40) {
    const st = this.s.gens[id], lv0 = st.lv;
    // a chapter may hold an officer at a level (`capLv`) until the story lifts it (the `level` action sets
    // `uncapped`): Guan Yu stays at 19 until Baima, so his awakening comes with Yan Liang's head, not a drill.
    // `upTo` is a ceiling for this experience alone (drill stops at the eve of the awakening).
    // In a chapter the other side's officers grow by five levels at the most: every assault beaten off taught the man on
    // the wall something, and a player who kept failing at one gate faced a stronger one each time (Wen Pin at
    // Jiangling went from 13 to 23, and awoke, in half a year of attacks).
    const own = C.scenario && !this.isHuman(st.faction) ? Math.max(st.lv, (GEN[id]?.lv ?? 40) + 5) : 40;
    const cap = Math.min(upTo, own, GEN[id]?.capLv && !st.uncapped ? Math.max(st.lv, GEN[id].capLv) : 40);
    st.xp += xp;
    let need = 80 + st.lv * 30;
    while (st.xp >= need && st.lv < cap) {
      st.xp -= need;
      st.lv++;
      need = 80 + st.lv * 30;
    }
    if (st.lv >= cap) st.xp = Math.min(st.xp, need - 1); // held: the experience waits, it does not pile up
    if (st.lv !== lv0) this.leveled(id, lv0);
  }
  // An officer's level has changed (by experience, or by the story: setLevel). Crossing AWAKE_LV he awakens 覺醒:
  // the step in his numbers is his at once (his wounds close with it), and the game says so ('awaken').
  leveled(id, lv0) {
    const st = this.s.gens[id];
    if (lv0 < AWAKE_LV && st.lv >= AWAKE_LV) {
      st.hp = Math.max(st.hp || 0, genStats(GEN[id], st).maxhp);
      this.emit('awaken', id, lv0);
    }
  }
  setLevel(id, lv) {
    const st = this.s.gens[id];
    if (!st) return;
    const lv0 = st.lv;
    st.lv = Math.max(1, Math.min(40, Math.round(lv)));
    st.xp = 0;
    this.leveled(id, lv0);
  }

  // ---------- week ----------
  newWeek() {
    const s = this.s;
    s.week++;
    if ((s.week - 1 + this.seasonShift()) % 48 === 0) s.year++; // the year turns with the spring
    this.turning = true;
    tidy(this);
    if (!s.lords) settleDeeds(this); // (Warlords: as the week begins, js/lords.js)
    comeHome(this);
    guestsGo(this); // (officers looking for a lord, whom nobody has answered: js/defect.js)
    // the realm's ledger: taxes and harvest come in, the soldiers eat (Warlords: each lord's own, js/lords.js)
    this.supply();
    const led = {}; // by side: { ec, hungry } for each side a person leads
    this.eachSeat(() => {
      const ec = this.economy();
      s.gold += ec.gold;
      s.food += ec.net;
      const hungry = s.food < 0;
      if (hungry) s.food = 0;
      s.hungry = hungry ? (s.hungry || 0) + 1 : 0;
      s.gold = Math.round(s.gold); s.food = Math.round(s.food);
      led[s.player] = { ec, hungry };
    });
    // recovery: officers resting in a city of their own get men back at that city's rate (a famine slows it for all)
    const famine = s.famine && s.week <= s.famine.until ? s.famine : null;
    for (const id of Object.keys(s.gens)) {
      const st = s.gens[id];
      if (st.status !== 'active') continue;
      const mx = maxTroops(GEN[id], st);
      const mine = !!led[st.faction], hungry = mine && led[st.faction].hungry;
      if (mine && hungry) st.troops = Math.max(0, Math.round(st.troops * (1 - HUNGER_DESERT)));
      if (st.city && s.cities[st.city].owner === st.faction) {
        if (s.cut[st.city]) st.troops = Math.max(0, Math.round(st.troops * (1 - CUT_DESERT)));
        // a flooded city (events.js `flood`) feeds no one: its garrison thins week by week
        else if (s.flooded?.[st.city]) st.troops = Math.max(0, Math.round(st.troops * (1 - FLOOD_DESERT)));
        else if (!(mine && hungry)) st.troops = Math.min(mx, st.troops + mx * recruitOf(CITY[st.city], this.isCapital(st.city)) * (mine ? (s.bags?.includes('surgeon') ? 4 / 3 : 1) : this.difficulty?.enemyRecruit ?? 1) * (famine?.recovery ?? 1));
        st.hp = genStats(GEN[id], st).maxhp;
      } else st.hp = Math.min(genStats(GEN[id], st).maxhp, st.hp + 100);
    }
    this.eachSeat(() => {
      this.emit('econ', { ...led[s.player].ec, hungry: led[s.player].hungry });
      this.courtWeek();
    });
    this.rally();
    leavers(this);
    this.aiWeek();
    this.turning = false;
    this.lapsed = s.orders || 0; // (what was not used last week is gone)
    this.eachSeat(() => { s.orders = Math.max(0, this.weekOrders(s.week)); });
    this.weekTurn = true; // (the week has ended: the week limits are judged now, after the week's story)
    this.emit('week', s.week);
    if (C.scenario) this.checkObjectives();
    this.weekTurn = false;
    this.autosave();
  }
  // The week is saved. The app puts its own hand here (js/app.js): what the week brought may still be waiting to be told
  // or answered, and a game written in the middle of that never tells it again.
  autosave() { if (!this.s.over) this.save(); }

  // The villages send help. A side that has lost its men and its grain cannot get either back (a hungry army gets no
  // recruits, and what is left of it eats what the farms bring), so a few lost assaults early in a chapter decided it,
  // and the player sat through twenty weeks that could not be won (played: shu_07, weeks 27 to 49). After three
  // lost fights in a row, or two hungry weeks, with under RALLY_AT of his men left, volunteers fill the ranks of the
  // officers at home to RALLY_TO and bring grain for some weeks. Easy 3 times a chapter, Normal 2, Hard once, a month
  // apart; never in a chapter whose story is the empty granary (an objective of type `hungry`), nor in Warlords.
  rally() {
    const s = this.s, P = s.player;
    if (!C.scenario || !P || s.lords || s.over) return;
    if ((s.rallies || 0) >= (this.difficulty?.rallies ?? 0) || s.week - (s.rallyWk ?? -99) < 4) return;
    if (!((s.downs || 0) >= 3 || (s.hungry || 0) >= 2) || C.scenario.objectives?.lose?.some((o) => o.type === 'hungry')) return;
    const all = this.gensOf(P).filter((id) => s.gens[id].status === 'active');
    const cap = all.reduce((n, id) => n + this.maxTroops(id), 0), men = all.reduce((n, id) => n + s.gens[id].troops, 0);
    const home = all.filter((id) => { const c = s.gens[id].city; return c && s.cities[c].owner === P && !s.cut?.[c] && !s.flooded?.[c]; });
    if (!cap || men >= cap * RALLY_AT || !home.length) return;
    let came = 0;
    for (const id of home) { const st = s.gens[id], to = Math.max(st.troops, Math.round(this.maxTroops(id) * RALLY_TO)); came += to - st.troops; st.troops = to; }
    if (came < 20) return;
    const need = Math.max(0, -this.economy().net) * RALLY_WEEKS, food = Math.max(60, Math.ceil((need - s.food) / 10) * 10);
    s.food += food; s.hungry = 0; s.downs = 0;
    s.rallies = (s.rallies || 0) + 1; s.rallyWk = s.week;
    const count = {}; for (const id of home) count[s.gens[id].city] = (count[s.gens[id].city] || 0) + 1;
    this.emit('rally', { city: Object.keys(count).sort((a, b) => count[b] - count[a])[0], men: Math.round(came), food });
  }

  // ---------- supply lines and the ledger ----------
  // A city is supplied when a chain of friendly cities (its own side's or an ally's) links it by road to its
  // side's capital. One that is cut off yields nothing, gets no replacements and loses men every week.
  supply(quiet = false) {
    const s = this.s, cut = {};
    for (const f of Object.keys(s.facs)) {
      const own = this.citiesOf(f);
      if (!own.length) continue;
      // a side whose base the story has taken (events.js `baseless`) is supplied nowhere: without this, the loss of its
      // capital made its best remaining city the new base, and a beaten army that fell back there filled its ranks again
      if (s.baseless?.[f]) { for (const c of own) cut[c] = true; continue; }
      const cap = C.FACTIONS[f]?.capital;
      const src = own.includes(cap) ? cap : [...own].sort((a, b) => (s.cities[b].farm + s.cities[b].market + CITY[b].size) - (s.cities[a].farm + s.cities[a].market + CITY[a].size))[0];
      const seen = new Set([src]), q = [src];
      while (q.length) for (const n of ADJ[q.shift()]) if (!seen.has(n) && this.friendly(s.cities[n].owner, f)) { seen.add(n); q.push(n); }
      for (const c of own) if (!seen.has(c)) cut[c] = true;
    }
    const was = s.cut || {};
    s.cut = cut;
    if (!quiet) for (const c of Object.keys(cut)) if (!was[c]) this.emit('log', `${CITY[c].name} is cut off from supply!`, s.cities[c].owner === s.player ? 'bad' : 'good', s.cities[c].owner);
    return cut;
  }
  // What one city gives each week (nothing when cut off) and how fast armies recover there.
  cityYield(c) {
    const cs = this.s.cities[c], cut = !!this.s.cut?.[c], cap = this.isCapital(c);
    return { gold: cut ? 0 : goldOf(cs, cap), food: cut ? 0 : foodOf(cs), recruit: cut ? 0 : recruitOf(CITY[c], cap), cut, role: roleOf(CITY[c]) };
  }
  // The player's weekly ledger: income by city, what the soldiers eat (double on the march), and the balance.
  economy() {
    const s = this.s, p = s.player;
    let gold = 0, food = 0, home = 0, field = 0;
    for (const c of this.citiesOf(p)) { const y = this.cityYield(c); gold += y.gold; food += y.food; }
    for (const id of this.gensOf(p)) {
      const st = s.gens[id];
      if (st.city && s.cities[st.city].owner === p) home += st.troops; else field += st.troops;
    }
    const upkeep = Math.round(home * UPKEEP + field * UPKEEP * FIELD_UPKEEP);
    // (a lord who is loved is brought grain, a lord who is feared is paid on the day: js/repute.js)
    const N = this.repute(p), name = { food: Math.round(food * N.harvest), gold: Math.round(gold * N.tax) };
    food += name.food; gold += name.gold;
    return { name, gold, food, upkeep, home: Math.round(home), field: Math.round(field), net: food - upkeep };
  }
  // Is this officer's army going hungry in this battle? The player's when the stores are empty, anyone's when
  // defending a city that is cut off.
  starving(id, e) {
    const s = this.s, st = s.gens[id];
    if ((this.ledgerOf(st.faction)?.hungry || 0) > 0) return true;
    return e?.kind === 'siege' && id === e.def && (!!s.cut?.[e.city] || !!s.flooded?.[e.city]);
  }
  pay(n) { if (this.s.gold < n) return false; this.s.gold -= n; return true; }

  // ---------- domestic actions (player) ----------
  canAct() { return this.s.orders > 0; }
  /** The orders that week `wk` brings the lord seated (the next one, unless told): two, and one more for every four towns. A famine takes from them. None is kept from one week to the next. */
  weekOrders(wk = this.s.week + 1) { const s = this.s, F = s.famine && wk <= s.famine.until ? s.famine : null; return 2 + Math.floor(this.citiesOf(s.player).length / 4) + (F?.orders ?? 0); }
  spend() { this.s.orders = Math.max(0, this.s.orders - 1); }
  // 築 Build: raise a city's walls, farms or markets by one level.
  buildInfo(c, kind) {
    const cs = this.s.cities[c], lv = cs[kind], max = kind === 'fort' ? 5 : devCap(CITY[c], kind);
    const full = buildCost(kind, lv), cost = kind === 'fort' ? Math.round(full * (1 - this.repute().walls)) : full;
    return { lv, max, cost, saved: full - cost, full: lv >= max };
  }
  actBuild(c, kind) {
    if (kind === 'fort') return this.actFortify(c);
    if (!this.canAct()) return NO_ORDERS();
    const cs = this.s.cities[c], b = this.buildInfo(c, kind);
    const what = kind === 'farm' ? 'farms' : 'markets';
    if (b.full) return { ok: false, msg: `${CITY[c].name}'s ${what} cannot grow any further.` };
    if (!this.pay(b.cost)) return NO_GOLD(b.cost);
    // (what the ground gives; a town that is cut off sends none of it until its road is open again)
    const cut = !!this.s.cut?.[c], ground = () => ({ gold: goldOf(cs, this.isCapital(c)), food: foodOf(cs) }), before = ground();
    cs[kind]++;
    this.spend();
    const after = ground(), more = kind === 'farm' ? after.food - before.food : after.gold - before.gold, name = CITY[c].name;
    return { ok: true, city: c, kind, from: b.lv, to: cs[kind], cost: b.cost, before, after, cut,
      msg: kind === 'farm' ? (cut ? `New fields are cleared at ${name}: food +${more} a week, once it is supplied.` : `New fields are cleared at ${name}: food +${more} a week.`)
        : (cut ? `New stalls open at ${name}: gold +${more} a week, once it is supplied.` : `New stalls open at ${name}: gold +${more} a week.`) };
  }
  // 徵 Conscript: pay gold to fill the ranks of every officer resting in a city at once.
  conscriptInfo(c) {
    const s = this.s;
    // one levy fills LEVY_SHARE of each officer's missing men: a push, not a full refill
    const list = this.gensIn(c, s.player).map((id) => ({ id, from: Math.round(s.gens[id].troops), cap: this.maxTroops(id) })).filter((x) => x.from < x.cap);
    // (nobody hides from a dreaded lord's drum: more men come for the same gold)
    const more = 1 + this.repute().levy, plain = list.reduce((a, x) => a + Math.ceil((x.cap - x.from) * LEVY_SHARE), 0);
    for (const x of list) x.want = Math.min(x.cap - x.from, Math.ceil((x.cap - x.from) * LEVY_SHARE * more));
    const need = list.reduce((a, x) => a + x.want, 0);
    // Preview exactly the levy the treasury can cover. Allocate whole soldiers by largest
    // remainder so independent rounding never loses recruits or gives away extras.
    const paid = Math.max(0, Math.min(plain, Math.floor(s.gold / CONSCRIPT_GOLD))), men = Math.min(need, Math.round(paid * more));
    let left = men;
    for (const x of list) {
      const share = men * x.want / need;
      x.add = Math.floor(share);
      x.remainder = share - x.add;
      left -= x.add;
    }
    for (const x of [...list].sort((a,b) => b.remainder - a.remainder)) {
      if (!left) break;
      x.add++;
      left--;
    }
    return { list, need, men, cost: paid * CONSCRIPT_GOLD, extra: men - paid, cut: !!s.cut?.[c] };
  }
  actConscript(c) {
    if (!this.canAct()) return NO_ORDERS();
    const s = this.s, info = this.conscriptInfo(c);
    if (info.cut) return { ok: false, msg: `${CITY[c].name} is cut off from supply.` };
    if (!info.need) return { ok: false, msg: `Every officer in ${CITY[c].name} is at full strength.` };
    if (!info.men) return NO_GOLD(CONSCRIPT_GOLD);
    const { cost, men } = info;
    s.gold -= cost;
    this.spend();
    const vol = info.list.map((x) => {
      if (x.add) s.gens[x.id].troops = x.from + x.add;
      return { id: x.id, from: x.from, to: x.from + x.add, cap: x.cap };
    });
    return { ok: true, city: c, vol, cost, men, name: info.extra > 0 ? [did('dread', info.extra === 1 ? '+1 man' : `+${info.extra} men`)] : null, msg: `${CITY[c].name} raised ${men} ${men === 1 ? "recruit" : "recruits"} for ${cost} gold.` };
  }
  // 易 Trade: grain for gold or gold for grain at the market's price. Needs no order.
  actTrade(kind) {
    const s = this.s, t = TRADE[kind];
    if (!t) return { ok: false, msg: 'No such trade.' };
    if (s.gold + t.gold < 0) return NO_GOLD(-t.gold);
    if (s.food + t.food < 0) return { ok: false, msg: `Not enough food: that takes ${-t.food}.` };
    s.gold += t.gold; s.food += t.food;
    return { ok: true, kind, msg: kind === 'buy' ? `Grain carts roll in: +${t.food} food for ${-t.gold} gold.` : `Grain is sold at market: +${t.gold} gold for ${-t.food} food.` };
  }
  actFortify(c) {
    if (!this.canAct()) return NO_ORDERS();
    const cs = this.s.cities[c];
    if (cs.fort >= 5) return { ok: false, msg: `${CITY[c].name}'s walls are already at full strength.` };
    const { cost, saved } = this.buildInfo(c, 'fort');
    if (!this.pay(cost)) return NO_GOLD(cost);
    const from = cs.fort;
    cs.fort++;
    this.spend();
    // the work crews also mend the garrison: officers stationed here recover their wounds
    const healed = this.gensIn(c).filter((id) => this.s.gens[id].faction === this.s.player);
    for (const id of healed) this.s.gens[id].hp = genStats(GEN[id], this.s.gens[id]).maxhp;
    return { ok: true, city: c, kind: 'fort', cost, from, to: cs.fort, healed, name: saved ? [did('dread', `${saved} gold saved`)] : null, msg: `${CITY[c].name}'s walls rise to ${'★'.repeat(cs.fort)} (siege defence +${Math.round(cs.fort * WALL_DEF * 100)}%).` };
  }
  // What the agents of the lord seated know of a town: nothing until they have searched it, and then what is left there.
  /** { known, items, officers, story }: `known` false before the first search; `story`: the chapter still keeps something there. */
  searchInfo(c) {
    const l = leftIn(this, c), known = !!this.s.sought?.[c], story = !!C.scenario?.events?.some((e) => e.trigger === 'search' && e.when?.city === c && !this.s.fired?.[e.id]);
    return { known, items: known ? l.items.length : null, officers: known ? l.officers.length : null, story, none: known && !l.items.length && !l.officers.length && !story };
  }
  actSearch(c) {
    if (!this.canAct()) return NO_ORDERS();
    this.spend();
    const s = this.s, so = ((s.sought ||= {})[c] ||= { miss: 0 }), here0 = leftIn(this, c), hidden = here0.officers, T = CITY[c].name;
    const left = () => this.searchInfo(c);
    const sure = hidden.find((id) => GEN[id].find === 'always');
    const N = this.repute(), look = hidden.length && !sure ? swing(0.7 + N.search, { virtue: N.search }) : null;
    if (sure || look?.yes) {
      const id = sure || pick(hidden);
      return { ok: true, found: id, left: left(), name: look?.by ? [did('virtue', 'Came because of your name')] : null, msg: `In ${T} you meet ${GEN[id].name}.` };
    }
    // the town's own treasures (js/finds.js): the traders of a market know where to look, and each search in vain narrows it down
    const role = roleId(CITY[c]), market = role === 'market' || role === 'metro';
    if (here0.items.length && chance((market ? FIND_MARKET : FIND_ITEM) + so.miss * FIND_AGAIN)) {
      const it = ITEM[pick(here0.items)];
      so.miss = 0;
      s.treasury.push(it.id);
      this.emit('treasure', it.id);
      return { ok: true, item: it.id, left: left(), msg: `Your agents uncover a treasure: ${it.name}!` };
    }
    if (hidden.length || here0.items.length) so.miss = Math.min(3, so.miss + 1);
    // volunteers answer the call: officers stationed here gain troops
    const here = this.gensIn(c).filter((id) => s.gens[id].faction === s.player && s.gens[id].troops < maxTroops(GEN[id], s.gens[id]));
    if (here.length && !s.cut?.[c] && chance(role === 'barracks' ? 0.85 : role === 'gate' ? 0.3 : 0.55)) {
      let extra = 0;
      const vol = here.map((id) => {
        const st = s.gens[id], cap = maxTroops(GEN[id], st), from = st.troops, come = Math.max(4, Math.round(cap * 0.3)), all = Math.round(come * (1 + N.volunteers));
        extra += Math.min(cap, from + all) - Math.min(cap, from + come);
        st.troops = Math.min(cap, from + all);
        return { id, from, to: st.troops, cap };
      });
      extra = Math.round(extra);
      return { ok: true, vol, left: left(), name: extra > 0 ? [did('virtue', extra === 1 ? '+1 man' : `+${extra} men`)] : null, msg: `Volunteers in ${T} flock to your banner: ${vol.map((v) => `${GEN[v.id].name} +${v.to - v.from}`).join(', ')} troops.` };
    }
    const talk = Object.keys(s.gens).filter((id) => s.gens[id].status === 'hidden' && s.gens[id].city !== c && GEN[id].find !== 'story'), goods = hoards(this).filter(([x]) => x !== c);
    if (chance(0.6) && (talk.length || goods.length)) {
      if (!talk.length || (goods.length && chance(0.5))) { const [x, i] = pick(goods); return { ok: true, hint: i, at: x, left: left(), msg: `Nothing found. Traders say that they saw ${the(ITEM[i].name)} in ${CITY[x].name}.` }; }
      const id = pick(talk);
      return { ok: true, rumour: id, left: left(), msg: `Nothing found. Rumour says ${GEN[id].name} wanders near ${CITY[s.gens[id].city].name}.` };
    }
    return { ok: true, left: left(), msg: `The search of ${T} turns up nothing.` };
  }
  recruitFound(id, c) {
    const st = this.s.gens[id];
    const g = GEN[id];
    // a story event may already have brought them in (Xu Chu at Qiao): nothing more to do
    if (st.status === 'active' && st.faction === this.s.player) return { ok: true, already: true, msg: `${g.name} already serves you.` };
    const { p: ch, why, parts } = this.inviteOdds(id), { yes, by } = swing(ch, parts);
    if (yes) {
      st.status = 'active';
      st.faction = this.s.player;
      st.city = c;
      st.loyalty = 70;
      st.troops = Math.round(maxTroops(g, st) * 0.5);
      delete st.exile; delete st.feign; delete st.leaving;
      this.emit('found', id);
      return { ok: true, name: by ? [did(by, 'Decided it')] : null, msg: `${g.name} swears loyalty to you!` };
    }
    return { ok: false, why, name: by ? [did(by, 'Decided it', true)] : null, msg: why === 'dread' ? `${g.name} will not serve a lord with your name for cruelty.` : why === 'blood' ? `${g.name} will never serve you.` : `${g.name} declines to serve… for now.` };
  }
  // The chance an officer found by a search accepts. A stranger knows the player only by reputation, so Virtue
  // draws the honourable and the gentle, Dread drives them off and pulls in those who follow strength.
  inviteOdds(id) {
    const s = this.s, st = s.gens[id], rp = s.rep, n = nature(GEN[id]);
    let p = 0.55 + (this.stats(C.FACTIONS[s.player].ruler)?.lead || 80) / 400, why = null;
    const parts = { virtue: 0, dread: 0 }; // what each side of the name adds
    if (n === 'righteous' || n === 'kind') { parts.virtue = (rp.virtue - 20) * 0.004; parts.dread = -rp.dread * 0.007; if (rp.dread >= 35 && rp.dread > rp.virtue) why = 'dread'; }
    else if (n === 'proud') { if (face(rp) === 'dread') { parts.dread = -0.15; why = 'dread'; } else if (rp.virtue >= 40) parts.virtue = 0.05; else why = 'proud'; }
    else if (n === 'fickle' || n === 'craven') parts.dread = rp.dread * 0.002;
    p += parts.virtue + parts.dread;
    if (st.owes === s.player) p += 0.15;
    if (closeTo(id).some((x) => s.gens[x]?.status === 'active' && s.gens[x].faction === s.player)) p += 0.15;
    // (what each side is worth of the chance as it stands: the ends of the scale cut some of it off)
    const all = p;
    p = clamp(p, 0.1, 0.97);
    for (const k of ['virtue', 'dread']) parts[k] = p - clamp(all - parts[k], 0.1, 0.97);
    if (bloodOf(st, s.player)) { p = 0; why = 'blood'; parts.virtue = parts.dread = 0; }
    return { p, why, parts };
  }
  actReward(id) {
    if (!this.canAct()) return NO_ORDERS();
    if (!this.pay(REWARD_GOLD)) return NO_GOLD(REWARD_GOLD);
    const st = this.s.gens[id], g = GEN[id];
    const from = { loyalty: Math.round(st.loyalty), cap: maxTroops(g, st), troops: Math.round(st.troops) };
    st.medals = (st.medals || 0) + 1;
    const N = this.repute(), plain = Math.min(100, st.loyalty + REWARD_LOYALTY), more = Math.round(Math.min(100, plain + N.medal) - plain);
    if (!this.isRuler(id)) st.loyalty = plain + more;
    // the men who come with the wider command; filling the rest of the ranks is the levy's work
    st.troops = Math.min(maxTroops(g, st), Math.round(st.troops) + (maxTroops(g, st) - from.cap));
    this.spend();
    // the others notice who is honoured: a little envy among the rest of the court
    const others = this.gensOf(this.s.player).filter((x) => x !== id && !this.isRuler(x));
    // (and under a dreaded lord they keep it to themselves)
    const envy = others.length >= 3 ? Math.random() : 1, envious = envy < 0.35 * (1 - N.hush) ? pick(others) : null;
    if (envious) this.s.gens[envious].loyalty = Math.max(0, this.s.gens[envious].loyalty - 3);
    return { ok: true, id, from, to: { loyalty: Math.round(st.loyalty), cap: maxTroops(g, st), troops: st.troops }, medals: st.medals, envious,
      name: [more && !this.isRuler(id) && did('virtue', `+${more} loyalty`), !envious && envy < 0.35 && did('dread', 'No one dares envy it')].filter(Boolean),
      msg: this.isRuler(id) ? `${g.name} receives a medal of honour. Command ${from.cap}→${maxTroops(g, st)} troops.` : `${g.name} receives a medal of honour. Loyalty ${from.loyalty}→${Math.round(st.loyalty)}, command ${from.cap}→${maxTroops(g, st)} troops.` };
  }
  // On the eve of the awakening with his experience full: drill can teach him no more, and the next battle he
  // fights (won or lost, any battle gives experience) takes him to AWAKE_LV.
  awakeReady(id) {
    const st = this.s.gens[id];
    const held = GEN[id]?.capLv && !st?.uncapped && GEN[id].capLv < AWAKE_LV; // the story holds him (Guan Yu before Baima)
    return !!st && !held && st.lv === AWAKE_LV - 1 && st.xp >= 80 + st.lv * 30 - 1;
  }
  trainingXp(id) {
    const st = this.st(id);
    const yard = st.city && roleId(CITY[st.city]) === 'barracks' && this.s.cities[st.city].owner === st.faction;
    // about what a won battle teaches (150 to 200): three orders a level, two in a garrison town. It was
    // 60 + 25 a level, two or three battles' worth, and Cao Cao drilled to the eve of his awakening by week 10
    // of chapter 3 (the owner, 9 December 2026).
    return (45 + st.lv * 9) * (yard ? 1.5 : 1) * (1 + this.repute(st.faction).drill);
  }
  actTrain(id) {
    if (!this.canAct()) return NO_ORDERS();
    const st = this.s.gens[id], g = GEN[id];
    const lv0 = st.lv, xp0 = st.xp, need0 = 80 + lv0 * 30, hp0 = genStats(g, st).maxhp, cap0 = maxTroops(g, st);
    // drill takes an officer to the eve of his awakening and no further: the awakening 覺醒 is earned in battle
    // (before, three drills in a row awakened anyone). Once awake, drill teaches him as before.
    const eve = st.lv < AWAKE_LV;
    // (the whip teaches fast, and nobody loves it)
    const N = this.repute(), xp = this.trainingXp(id), sore = this.isRuler(id) ? 0 : Math.min(N.strain, Math.round(st.loyalty));
    this.addXp(id, xp, eve ? AWAKE_LV - 1 : 40);
    // (what Dread added of what went in: at the eve of the awakening, or at a level the story holds, some of it does not)
    let got = st.xp - xp0;
    for (let l = lv0; l < st.lv; l++) got += 80 + l * 30;
    const more = Math.max(0, Math.round(got - xp / (1 + N.drill)));
    st.loyalty -= sore;
    const held = this.awakeReady(id);
    st.drilled = true;
    this.spend();
    const up = st.lv > lv0;
    if (up) st.hp = genStats(g, st).maxhp;
    return { ok: true, id, lv0, lv: st.lv, xp0, need0, xp: st.xp, need: 80 + st.lv * 30, hp0, hp: genStats(g, st).maxhp, cap0, cap: maxTroops(g, st),
      name: N.d ? [more > 0 && did('dread', `+${more} XP`), sore && did('dread', `−${sore} loyalty`, true)].filter(Boolean) : null,
      held, msg: `${g.name} drills the troops${up ? ` and reaches level ${st.lv}` : ''}. Drilled: +${Math.round((DRILL - 1) * 100)}% troop attack next battle.${held ? ` Ready to awaken: he awakens after his next battle.` : ''}` };
  }
  // 宴 Banquet: every officer's loyalty rises, the wounded recover; the least loyal are moved most
  actBanquet() {
    if (!this.canAct()) return NO_ORDERS();
    if (!this.pay(BANQUET_GOLD)) return NO_GOLD(BANQUET_GOLD);
    const s = this.s;
    this.spend();
    const N = this.repute();
    const list = this.gensOf(s.player).filter((id) => !this.isRuler(id)).map((id) => {
      const st = s.gens[id], from = Math.round(st.loyalty);
      st.loyalty = Math.min(100, st.loyalty + Math.max(1, (st.loyalty < 50 ? 10 : 5) + N.cheer));
      st.hp = genStats(GEN[id], st).maxhp;
      return { id, from, to: Math.round(st.loyalty) };
    });
    return { ok: true, list, name: [N.v && did('virtue', `+${N.feast} loyalty each`), N.d && did('dread', `−${N.d} loyalty each`, true)].filter(Boolean),
      msg: `A great banquet is held. Your officers' loyalty rises.` };
  }
  // Two orders that shape the name itself, one of each a week (js/repute.js). 賑: the granaries are opened to the hungry.
  // 法: the law is read out at the gate and kept to the letter.
  nameWhy(kind) {
    const s = this.s;
    if (s.rep?.[kind] === s.week) return 'Done this week';
    if (kind === 'relief') return isKing(s.rep) ? 'Too late for that' : s.rep.virtue >= 100 && !s.rep.dread ? 'At maximum' : s.food < RELIEF.food ? `Need ${RELIEF.food - Math.round(s.food)} more food` : '';
    return s.rep.dread >= (s.rep.slain ? TOP : TOP - 1) ? 'At maximum' : '';
  }
  actRelief() {
    if (!this.canAct()) return NO_ORDERS();
    const why = this.nameWhy('relief'), s = this.s;
    if (why) return { ok: false, msg: `${why}.` };
    s.food -= RELIEF.food;
    this.spend();
    return this.nameOrder('relief', RELIEF, `The granaries are opened: ${RELIEF.food} food for the hungry.`);
  }
  actLaw() {
    if (!this.canAct()) return NO_ORDERS();
    const why = this.nameWhy('law');
    if (why) return { ok: false, msg: `${why}.` };
    this.spend();
    return this.nameOrder('law', LAW, 'The law is read at every gate, and kept to the letter.');
  }
  nameOrder(kind, by, msg) {
    const s = this.s, from = { virtue: s.rep.virtue, dread: s.rep.dread };
    s.rep[kind] = s.week;
    const ch = this.addRep(by);
    const say = ['virtue', 'dread'].filter((k) => ch[k]).map((k) => did(k, `${ch[k] > 0 ? '+' : '−'}${Math.abs(ch[k])}`, ch[k] < 0));
    return { ok: true, kind, from, to: { virtue: s.rep.virtue, dread: s.rep.dread }, name: say, msg };
  }
  actRecruit(id) {
    const s = this.s;
    const st = s.gens[id];
    const g = GEN[id];
    this.spend();
    if (C.FACTIONS[g.faction]?.ruler === id && s.facs[g.faction]?.alive) return { ok: false, msg: `${g.name} is a lord and will never kneel.` };
    if (g.steadfast && st.faction && s.facs[st.faction]?.alive) return { ok: false, msg: `${g.name} will swear to no one while his lord still holds a city.` };
    const ch = clamp(0.75 - (st.loyalty - 50) / 120 + (st.faction && !s.facs[st.faction]?.alive ? 0.25 : 0), 0.15, 0.95);
    if (chance(ch)) {
      st.status = 'active';
      st.faction = s.player;
      st.captor = null;
      st.city = C.FACTIONS[s.player].capital in s.cities && s.cities[C.FACTIONS[s.player].capital].owner === s.player ? C.FACTIONS[s.player].capital : this.citiesOf(s.player)[0];
      st.loyalty = 60;
      st.hp = genStats(g, st).maxhp;
      st.troops = Math.round(maxTroops(g, st) * 0.4);
      return { ok: true, msg: `${g.name} joins your cause!` };
    }
    st.loyalty = Math.max(0, st.loyalty - 12);
    return { ok: false, msg: `${g.name} refuses: “${pick(['I serve only one lord.', 'Do your worst.', 'Never!', 'Not yet…'])}”` };
  }
  // Set a captive free. What it earns depends on who they are: see keepsDebt and releaseRep in js/court.js.
  // A captive of the right nature who has been spared twice already will not leave: { yields: true } is returned
  // and nothing changes until applyJoin.
  actRelease(id) {
    const s = this.s;
    const st = s.gens[id];
    const c = this.courtCtx(id);
    if (c.yields) return { ok: true, yields: true, c };
    const f = st.faction;
    st.captor = null;
    delete st.vouched;
    if (f && s.facs[f]?.alive) {
      st.status = 'active';
      st.city = C.FACTIONS[f] && s.cities[C.FACTIONS[f].capital]?.owner === f ? C.FACTIONS[f].capital : this.citiesOf(f)[0];
      st.troops = 10;
    } else {
      st.status = 'hidden';
      st.faction = null;
      st.city = pick(C.CITIES).id;
    }
    const debt = keepsDebt(c);
    if (debt) st.owes = s.player;
    oneMore(st, 'spared', s.player);
    const r = releaseRep(c);
    this.addRep(r);
    s.rep.released++;
    this.courtRecord('released', id, debt);
    const tail = c.blood ? 'The blood between you is not forgotten.' : debt ? 'A debt is owed.' : c.nature === 'fickle' ? 'It will be forgotten by morning.' : 'It is not counted a debt… yet.';
    return { ok: true, debt, rep: r, msg: `${GEN[id].name} is released. 仁 Virtue +${r.virtue}. ${tail}` };
  }
  // ---- treasures (寶): given out, moved from one officer to another, or put back in the treasury. It costs nothing ----
  /** Every treasure of the player's side: [{ item, id: who carries it, or null for the treasury }], in the order of ITEMS. */
  treasures() {
    const s = this.s, by = {};
    for (const i of s.treasury) by[i] = null;
    for (const [id, st] of Object.entries(s.gens)) if (st.faction === s.player && (st.status === 'active' || st.status === 'envoy')) for (const i of st.items || []) by[i] = id;
    return Object.keys(ITEM).filter((i) => i in by).map((item) => ({ item, id: by[item] }));
  }
  /** Why an officer cannot hand over what they carry now ('' if they can): one blade does not ride from battle to battle. */
  gearStays(id) { const st = this.s.gens[id]; return st.status === 'envoy' ? 'errand' : st.army ? 'march' : ''; }
  /** Give `itemId` to the officer `genId`, or to the treasury (null), from wherever it is. */
  equip(itemId, genId = null) {
    const s = this.s, own = this.treasures().find((x) => x.item === itemId), to = genId && s.gens[genId];
    if (!own || own.id === genId || (genId && !(to?.status === 'active' && to.faction === s.player))) return { ok: false, msg: 'That cannot be done.' };
    const from = own.id, it = the(ITEM[itemId].name);
    if (from && this.gearStays(from)) return { ok: false, msg: `${GEN[from].name} is away, and has ${it} along.` };
    if (from) refit(from, s.gens[from], s.gens[from].items.filter((x) => x !== itemId));
    else s.treasury = s.treasury.filter((x) => x !== itemId);
    if (genId) refit(genId, to, [...to.items, itemId]); else s.treasury.push(itemId);
    // out of the lord's own hands it is a gift (one officer handing it to another is not): the first time a treasure is
    // given out, whoever gets it is the more loyal for it
    const gift = !!genId && !from, first = gift && !(s.gifted ||= []).includes(itemId), was = to?.loyalty;
    if (first) { s.gifted.push(itemId); if (!this.isRuler(genId)) to.loyalty = Math.min(100, to.loyalty + (isRare(itemId) ? GIFT.rare : GIFT.plain)); }
    this.emit('roster');
    const again = gift && to.given === s.player; // (this lord has given them something before)
    if (gift) to.given = s.player;
    return { ok: true, id: genId, from, item: itemId, gift, was, again, up: first ? Math.round(to.loyalty - was) : 0, msg: !genId ? `Your treasury has ${it} back.` : from ? `${GEN[from].name} hands ${it} to ${GEN[genId].name}.` : `${GEN[genId].name} now bears ${it}.` };
  }
  // An officer of the player's leaves by the story (js/events.js): what is their own goes with them, whoever had the
  // loan of it, and what was lent to them comes home. The dead keep their own, and nothing is taken back for them.
  gearLeaves(id, dead = false) {
    const s = this.s, st = s.gens[id], own = C.scenario ? ownGear(id) : new Set();
    if (!st || st.faction !== s.player || st.status !== 'active') return;
    for (const i of (st.items || []).filter((x) => !own.has(x))) { refit(id, st, st.items.filter((x) => x !== i)); s.treasury.push(i); }
    if (dead) return;
    for (const { item, id: by } of this.treasures()) if (own.has(item) && by !== id) {
      if (by) refit(by, s.gens[by], s.gens[by].items.filter((x) => x !== item)); else s.treasury = s.treasury.filter((x) => x !== item);
      refit(id, st, [...st.items, item]);
    }
  }
  setType(genId, type) {
    const st = this.s.gens[genId];
    if (!GEN[genId].troops.includes(type) || st.type === type) return;
    const k = st.troops / Math.max(1, maxTroops(GEN[genId], st));
    st.type = type;
    st.troops = Math.round(maxTroops(GEN[genId], st) * k);
  }

  // Officers a chapter's events or objectives mention by name are never killed by the reputation rules.
  storyOfficer(id) {
    if (!C.scenario) return false;
    if (this._storyFor !== C.scenario) { this._storyFor = C.scenario; this._storyTxt = JSON.stringify([C.scenario.events, C.scenario.objectives]) || ''; }
    return this._storyTxt.includes(`"${id}"`);
  }

  // Has this officer still a part to play in the chapter: lines to speak in an event that has not come yet (and can
  // still come)? Then he is not taken when he is beaten, as long as his side has a town to run to: he gets away with
  // his wounds. (Before, Huang Gai was in Dong Zhuo's prison in half the runs of the Tiger's first chapter, and
  // stood in Sun Jian's tent at Luoyang all the same; and Lu Bu, recruited at Hulao, went on speaking for the enemy.)
  // An officer whose capture is itself an event of the chapter can always be taken, and so can the player's own lord,
  // and anyone whose capture loses the chapter (Guan Yu on the road of five passes).
  hasPart(id) {
    const sc = C.scenario, s = this.s;
    if (!sc) return false;
    // the player's lord can be taken where that ends the chapter; in a chapter without that rule, he always gets away
    // (the story goes on with him, and he cannot speak from the enemy's cells)
    if (this.isRuler(id) && this.isHuman(s.gens[id]?.faction)) return !(sc.objectives?.lose || []).some((o) => o.type === 'captured' && o.officer === id);
    if (this._partsFor !== sc) {
      this._partsFor = sc;
      const P = this._parts = new Map(), of = (x) => { if (!P.has(x)) P.set(x, { evs: [], take: false }); return P.get(x); };
      for (const ev of sc.events || []) {
        const w = ev.when || {}, said = new Set();
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          if (o.do === 'dialogue') { for (const l of o.lines || []) said.add(l[0]); return; }
          for (const k in o) walk(o[k]);
        })(ev.actions);
        for (const x of said) of(x).evs.push(ev);
        if (w.fate === 'captured' || w.fate === 'surrendered' || ev.trigger === 'court') for (const x of [w.loser, w.def, w.att, w.officer]) if (x) of(x).take = true;
        for (const [x, st] of Object.entries(w.status || {})) if (st === 'captive') of(x).take = true;
      }
      for (const o of sc.objectives?.win || []) if (o.officer && o.type !== 'reach') of(o.officer).take = true;
      for (const o of sc.objectives?.lose || []) if (o.type === 'captured') of(o.officer).take = true; // (the risk the chapter is played under)
    }
    const p = this._parts.get(id);
    if (!p || p.take) return false;
    return p.evs.some((ev) => {
      const w = ev.when || {};
      return (ev.once === false || !s.fired[ev.id]) && !(w.notFlag && s.flags[w.notFlag]) && !(w.week !== undefined && w.week < s.week);
    });
  }

  // One of the computer side's officers with a part still to play, beaten when his side has no town left: he leaves the
  // map (`reserve`) until the story wants him, and is no prisoner of the player's. (Lu Bu was taken at the end of
  // Puyang in five games of six, and the closing scene had him knocking at Liu Bei's gate.)
  slipsAway(id) {
    const st = this.s.gens[id];
    if (this.isHuman(st.faction) || !this.hasPart(id)) return false;
    this.removeArmy(id);
    st.status = 'reserve'; st.city = null; st.hp = Math.max(1, st.hp);
    return true;
  }

  // ---------- the court: captives, reputation, loyalty ----------
  lord(f = this.s.player) { return GEN[C.FACTIONS[f]?.ruler]; }
  // the adviser of a side: the best head among its living officers, the lord aside (js/adviser.js)
  advisorFor(exclude, f = this.s.player) {
    const int = (id) => this.stats(id).int;
    return this.gensOf(f).filter((id) => id !== exclude && !this.isRuler(id)).sort((a, b) => int(b) - int(a))[0] || null;
  }
  // Everything the court needs to know about a captive: their nature, the player's face, and what lies between
  // them. Read by the line pickers and the odds in js/court.js.
  courtCtx(id) {
    const s = this.s, p = s.player, st = s.gens[id], g = GEN[id], lord = this.lord();
    const F = st.faction ? C.FACTIONS[st.faction] : null;
    const oldAlive = !!(st.faction && s.facs[st.faction]?.alive);
    const oldLord = F?.ruler && F.ruler !== id ? F.ruler : null;
    const lordOfOld = (F?.ruler === id || C.FACTIONS[g.faction]?.ruler === id) && oldAlive;
    const serves = (x) => s.gens[x]?.status === 'active' && s.gens[x].faction === p && s.gens[x].feign == null && !this.isRuler(x);
    const rank = { sworn: 5, kin: 4, liege: 3, retainer: 3, friend: 2 };
    const dear = closeTo(id).filter((x) => s.gens[x]).sort((a, b) => rank[bond(id, b)] - rank[bond(id, a)]);
    const friend = dear.find(serves) || null;
    // the one this captive follows: a sworn brother, kin or chosen lord who has not come over to the player
    const follows = (x) => ['sworn', 'kin', 'liege'].includes(bond(id, x)) && !serves(x) && s.gens[x].faction !== p
      && (s.gens[x].status === 'active' || (s.gens[x].status === 'captive' && s.gens[x].captor === p));
    const bound = lordOfOld ? null : dear.find(follows) || null;
    const dead = bloodOf(st, p), blood = dead && GEN[dead] ? dead : null; // (whom this lord put to death: another's deeds are not theirs)
    const by = !st.spy && st.beatBy && serves(st.beatBy) ? st.beatBy : null; // (nobody beat a spy in the field)
    const vouch = st.vouched && serves(st.vouched) ? st.vouched : null;
    const c = {
      id, g, st, lord, rep: s.rep, face: face(s.rep), nature: nature(g), lordNature: nature(lord),
      oldAlive, oldLord, lordOfOld, tyrant: isTyrant(id), oldTyrant: !!(oldAlive && oldLord && isTyrant(oldLord)),
      owes: st.owes === p, storyOdds: s.odds?.[id] || 0, traitor: st.betrayed === p, caught: caughtBy(st, p) || 1, spared: sparedBy(st, p),
      friend, friendBond: friend ? bond(id, friend) : null, bound, boundHere: !!bound && s.gens[bound].status === 'captive',
      talk: { year: s.year, with: (x) => s.gens[x]?.status === 'active' && s.gens[x].faction === p }, spy: !!st.spy,
      blood, by, vouched: vouch, grudge: bond(id, lord.id) === 'grudge', admired: bond(lord.id, id) === 'admire',
      n: {
        name: g.name, old: F?.name || 'my old master', lord: lord.name,
        friend: friend ? GEN[friend].name : '', fw: friend ? bondWord(id, friend) : '', bound: bound ? GEN[bound].name : '',
        dead: blood ? GEN[blood].name : '', by: by ? GEN[by].name : '', vouch: vouch ? GEN[vouch].name : '',
      },
    };
    c.unworthy = c.nature === 'proud' && charisma(lord) < 75 && c.face !== 'virtue';
    c.keepsDebt = keepsDebt(c);
    c.odds = persuadeOdds(c);
    c.yields = c.odds.yields;
    return c;
  }
  persuadeInfo(id) {
    const c = this.courtCtx(id);
    return { c, lordOfOld: c.lordOfOld, ...c.odds };
  }
  // Decide the outcome of a persuasion (spends an order). Nothing changes until applyJoin/applyRefuse.
  persuade(id) {
    const g = GEN[id], info = this.persuadeInfo(id);
    this.spend();
    if (info.lordOfOld) return { agree: false, lordOfOld: true };
    const { yes: agree, by } = swing(info.p, info.parts); // (`by`: the side of the player's name that decided it)
    const feigned = agree && chance(info.feign);
    const adv = this.advisorFor(id);
    const warn = !!adv && (feigned ? chance(clamp(0.3 + (GEN[adv].int - g.int) / 80, 0.1, 0.9)) : agree && !info.yields && chance(0.08));
    return { agree, by, feigned, warn, advisor: adv, yields: agree && info.yields };
  }
  // how: 'yield' (spared three times), 'plea' (begged at the block), or nothing for a plain oath
  // The court writes its own Annals (docs/STORY_ENGINE.md §7) and tells the event engine ('court' trigger).
  courtRecord(kind, id, extra = '') {
    const s = this.s, lord = GEN[C.FACTIONS[s.player]?.ruler]?.name || 'The lord', name = GEN[id]?.name || id;
    const text = kind === 'executed' ? `${lord} put ${name} to death.` : kind === 'released' ? `${lord} released ${name}${extra ? `, and ${name} did not forget it` : ''}.` : `${name} swore an oath to ${lord}.`;
    if (C.scenario) addAnnal(C.scenario.path, text, s.year, C.scenario, s);
    this.emit('court', kind, id);
  }
  applyJoin(id, feigned, how) {
    const s = this.s, st = s.gens[id], g = GEN[id];
    const friendHere = !!this.courtCtx(id).friend;
    st.prevFaction = st.faction;
    st.status = 'active';
    st.faction = s.player;
    st.captor = null;
    st.city = C.FACTIONS[s.player].capital in s.cities && s.cities[C.FACTIONS[s.player].capital].owner === s.player ? C.FACTIONS[s.player].capital : this.citiesOf(s.player)[0];
    st.loyalty = how === 'yield' ? 85 : how === 'plea' ? 45 : (feigned ? 70 : 60) + (friendHere && !feigned ? 10 : 0);
    st.hp = genStats(g, st).maxhp;
    st.troops = Math.round(maxTroops(g, st) * 0.4);
    st.joined = how === 'yield' ? 'yield' : 'captive';
    delete st.vouched;
    if (feigned) st.feign = 1 + Math.floor(Math.random() * 3); else delete st.feign;
    this.addRep(how === 'plea' ? { dread: 3 } : { virtue: how === 'yield' ? 4 : 2 });
    this.emit('roster');
    this.courtRecord('joined', id);
  }
  // The axe is raised: does the captive beg, and does someone dear to them step forward?
  executeScene(id) {
    const c = this.courtCtx(id);
    return { c, begs: begs(c), pleader: c.friend, advisor: this.advisorFor(c.friend) };
  }
  // The lord heeds a plea: the captive goes back to the cells, and the one who spoke up stands surety.
  heedPlea(id, pleader) {
    const s = this.s, st = s.gens[id];
    st.vouched = pleader;
    st.loyalty = Math.max(0, st.loyalty - 10);
    s.gens[pleader].loyalty = clamp(s.gens[pleader].loyalty + 10, 0, 100);
    this.addRep({ virtue: 2 });
    this.emit('roster');
  }
  // A captive who begged at the block is taken into service. Oaths sworn in terror are often false.
  acceptPlea(id) {
    const n = nature(GEN[id]);
    const feigned = chance(n === 'fickle' ? 0.5 : n === 'craven' ? 0.15 : 0.3);
    this.applyJoin(id, feigned, 'plea');
    return { feigned };
  }
  applyRefuse(id) { const st = this.s.gens[id]; st.loyalty = Math.max(0, st.loyalty - 12); }
  // opts.begged: the captive pleaded for life and was refused. opts.denied: an officer who pleaded and was refused.
  actExecute(id, opts = {}) {
    const s = this.s, p = s.player, st = s.gens[id];
    const c = this.courtCtx(id);
    const got = estate(this, id, p); // (what he carried is the lord's who gave the order)
    st.status = 'dead'; st.captor = null; st.city = null; delete st.feign; delete st.vouched;
    const r = executeRep(c, opts);
    this.addRep(r);
    s.rep.executed++;
    // everyone dear to the dead remembers whose order it was
    const kept = mourn(s.gens, id, p), mourners = kept.filter((x) => s.gens[x].faction !== p && s.gens[x].status === 'active');
    // two of your officers speak: first anyone who was close to the dead, then others
    const mine = this.gensOf(p).filter((x) => !this.isRuler(x) && s.gens[x].feign == null);
    const near = mine.filter((x) => kept.includes(x));
    const rest = mine.filter((x) => !near.includes(x) && GEN[x].faction !== GEN[id].faction).sort(() => Math.random() - 0.5);
    const reactions = [];
    for (const o of [...near, ...rest].slice(0, Math.max(2, near.length))) {
      const x = reaction(GEN[o], c, opts);
      s.gens[o].loyalty = clamp(s.gens[o].loyalty + x.d, 0, 100);
      // a sworn brother or kinsman does not stay with the lord who gave the order
      if (x.kind === 'grief' && ['sworn', 'kin'].includes(bond(o, id)) && !this.storyOfficer(o)) s.gens[o].leaving = id;
      reactions.push({ id: o, ...x });
    }
    this.emit('roster');
    this.courtRecord('executed', id);
    return { reactions, rep: r, mourners, c, got };
  }
  courtWeek() {
    const s = this.s, p = s.player, rp = s.rep;
    this.addRep({ dread: -1 }, true); // (fear fades: only a rank lost is told)
    const target = restAt(rp);
    for (const id of this.gensOf(p)) {
      const st = s.gens[id];
      if (this.isRuler(id)) continue;
      if (Math.abs(target - st.loyalty) >= 1) st.loyalty += Math.sign(target - st.loyalty); // (and rests there: it does not rock to and fro)
      // a false oath comes due
      if (st.feign != null && --st.feign <= 0) { this.betray(id); continue; }
      // an officer whose sworn brother or kin the player executed walks out
      if (st.leaving) {
        const dead = st.leaving;
        delete st.leaving;
        if (bloodOf(st, p) !== dead) continue; // (it was another lord's order, and that lord they have left already)
        walkOut(this, id, { why: 'grief', dead });
        continue;
      }
      // an officer whose faith has run out walks away, and offers himself to somebody else (js/defect.js)
      if (st.loyalty < RATE.at && chance(RATE.unhappy) && (st.joined === 'captive' || mayLeave(this, id))) walkOut(this, id);
    }
  }
  // (`d`: the errand they were on, when the lie comes out on the road)
  betray(id, d = null) {
    const s = this.s, st = s.gens[id];
    const took = Math.round(st.troops * 0.6), stole = !d && chance(0.65) ? steal(this, id) : null; // (he did not come for the soldiers alone)
    this.removeArmy(id);
    if (d?.item && ITEM[d.item]) refit(id, st, [...(st.items || []), d.item]); // (what he was given to carry is his now)
    delete st.feign;
    st.betrayed = s.player;
    const home = st.prevFaction && s.facs[st.prevFaction]?.alive ? st.prevFaction : null;
    if (home) { st.faction = home; st.status = 'active'; st.city = this.citiesOf(home)[0]; st.troops = Math.max(10, took); }
    else { st.faction = null; st.status = 'hidden'; st.city = pick(C.CITIES).id; }
    s.rep.fooled++;
    this.emit('drama', { kind: 'betray', id, faction: s.player, took, home, stole: stole?.item || null, of: stole?.of || null, ...(d ? { errand: d.to, gift: !!(d.gold || d.item) } : {}) });
    this.emit('roster');
  }

  // ---------- AI ----------
  aiWeek() {
    const s = this.s;
    for (const f of Object.keys(s.facs)) {
      if (this.isHuman(f) || !s.facs[f].alive) continue;
      const F = C.FACTIONS[f];
      // domestic
      for (const id of this.captivesOf(f)) {
        if (C.FACTIONS[GEN[id].faction]?.ruler === id) continue;
        // Chronicle chapters never turn the player's story officers; instead they may slip away home.
        if (C.scenario && s.gens[id].faction === s.player) {
          const home = this.citiesOf(s.player)[0];
          if (home && chance(0.15)) {
            const st = s.gens[id];
            st.status = 'active'; st.captor = null; st.city = C.FACTIONS[s.player].capital in s.cities && s.cities[C.FACTIONS[s.player].capital].owner === s.player ? C.FACTIONS[s.player].capital : home;
            st.troops = Math.round(maxTroops(GEN[id], st) * 0.3); st.hp = genStats(GEN[id], st).maxhp;
            this.emit('log', `${GEN[id].name} escapes from ${F.name} and returns to your camp!`, 'good', s.player);
            this.emit('homecoming', id, f);
            this.emit('roster');
          }
          continue;
        }
        if (chance(0.25)) {
          const st = s.gens[id];
          this.emit('turned', id, st.faction, f);
          delete st.feign; delete st.leaving; // (what they swore to another lord, or held against one, is not carried here)
          st.status = 'active'; st.faction = f; st.captor = null; st.city = s.cities[st.cell]?.owner === f ? st.cell : this.citiesOf(f)[0]; st.troops = 20; st.turns = (st.turns || 0) + 1;
          this.emit('log', `${GEN[id].name} has joined ${F.name}.`, '', f);
        }
      }
      if (!s.baseless?.[f]) for (const c of this.citiesOf(f)) if (chance(0.15) && s.cities[c].fort < 4) s.cities[c].fort++; // (no base, no masons)
      if (chance(0.3)) {
        const g = pick(this.gensOf(f));
        if (g) this.addXp(g, 80);
      }
      // (Warlords: the computer's officers settle where a player's do, a little firmer for want of medals and banquets)
      if (s.lords) for (const id of this.gensOf(f)) { const st = s.gens[id], l = st.loyalty ?? 70; st.loyalty = l + Math.max(-1, Math.min(1, AI_LOYAL - l)); }
      lordsSearch(this, f); // (they look for treasures and talents in their own towns: js/finds.js)
      lordsCourt(this, f);
      this.aiMilitary(f);
    }
  }

  cityPower(c) {
    return this.gensIn(c).reduce((acc, id) => acc + this.power(id), 0) * (1 + this.s.cities[c].fort * 0.08);
  }

  aiMilitary(f) {
    const s = this.s;
    // a story beat can change a faction's mind for the rest of the chapter (events.js action `ai`)
    // a chapter's difficulty setting can also change a faction's plans (difficulty.hard.factions.dong = {...})
    const F = C.FACTIONS[f] && { ...C.FACTIONS[f], ...this.difficulty?.factions?.[f], ...s.aiMods?.[f] };
    if (!F || F.ai === 'passive' || F.ai === 'scripted') return;
    const dk = this.difficulty?.ai ?? 1;
    // (Warlords: every lord on the map plays, at the table or not, as boldly as he is: js/strategy.js. An ally at his
    // side makes him bolder)
    const free = !C.scenario && !!s.lords;
    const aggr = Math.min(0.95, (free ? boldness(this, f, F.aggression ?? 0.4) : F.aggression ?? 0.4) * dk);
    if (free ? s.week < (F.graceWeeks ?? 2) : s.week < Math.round((F.graceWeeks ?? 3) / dk) && F.major) return;
    if (!free && !F.major && !chance(0.25 + aggr * 0.5)) return;
    if (this.citiesOf(f).length) councilOfWar(this, f, F, aggr); // (js/strategy.js)
  }
}

export const game = new Game();
export { Game };
