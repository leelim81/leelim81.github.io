// The commander's career: what a player keeps when a chapter ends, so that the next one is not a fresh start.
//
//   Seals 印       four to a chapter: won 勝, won by a week named in advance 速, won with the chapter's own feat done 功
//                  (the wine still warm, Dian Wei out alive), won on Hard 難. They are named before the chapter begins.
//   Veterans 宿將  an officer who fought in a chapter you won gets a star, and starts each later chapter of that path
//                  one level higher for every star, up to five. Treasures found on the way travel with the army too.
//   Rank 官階      seals and badges are worth renown, and renown is a rank, Volunteer to Hegemon.
//   Bags 錦囊      each rank opens another brocade bag (Zhuge Liang's), and one is taken into a chapter.
//   Badges 勳章    sixty-nine, for deeds in battle, at court, abroad, in the story, and with a friend (the player reads
//                  "achievements").
//   Met            an officer who fought on your field, spoke in a scene you heard, or served you is in the Hall of
//                  Heroes (js/hall.js). Versus asks for none of this: every officer can be picked there from the start.
//
// All of it lives in the profile (js/profile.js) and nothing here draws anything: the screens are js/record.js.
// Works without a browser (tools/sim-chapter.mjs --vets, tools/career-check.mjs).
import { profile, saveProfile, hasMet, meet, syncAnnals } from './profile.js';
import { SCENARIOS } from '../content/index.js';
import { LESSER, STAYS } from '../content/treasures.js';
import { deal } from './finds.js';
import * as FULL from './data.js';
import { START, goesOn, rankAt } from './repute.js';
import { inDemo } from './edition.js';

// ───────── seals ─────────
export const SEALS = [
  { id: 'win', zh: '勝', name: 'Victory', renown: 10 },
  { id: 'swift', zh: '速', name: 'Swift win', renown: 5 },
  { id: 'feat', zh: '功', name: 'Feat', renown: 5 },
  { id: 'hard', zh: '難', name: 'Hard-won', renown: 5 },
];
// The week a chapter has to be won by for the Swift seal. Set from tools/sim-chapter.mjs (a brisk player's middle
// run on Normal, and some weeks more); a chapter whose story keeps its own calendar gets only a week or two of room.
export const PAR = {
  wei_01_hulao: 8, wei_02_puyang: 9, wei_03_wancheng: 8, wei_04_xiapi: 10, wei_05_guandu: 20, wei_06_chibi: 16,
  wei_07_tongguan: 16, wei_08_xiaoyao: 18, wei_08_fancheng: 18,
  shu_01_taoyuan: 14, shu_02_xuzhou: 31, shu_03_longzhong: 19, shu_04_changban: 30, shu_05_luofeng: 26, shu_06_dingjun: 24,
  shu_07_baidi: 28, shu_08_wuzhang: 34,
  wu_01_sishui: 11, wu_02_xiangyang: 9, wu_03_jiangdong: 17, wu_04_jiangxia: 14, wu_05_chibi: 24, wu_06_hefei: 19,
  wu_07_jingzhou: 18, wu_08_yiling: 23,
};
// The feat of each chapter: a moment of its own story that can go either way. `battle`: story battles by title, one of
// them won; `flag`: a story flag of this run; `kept`: a memory written in this run. (How often a simulated run does
// each one: node tools/sim-chapter.mjs ID 60 --flags.)
export const FEATS = {
  wei_01_hulao: { kept: 'wine_warm', zh: '溫酒斬華雄', text: 'Beat Hua Xiong before the wine cools.' },
  wei_02_puyang: { flag: 'xuchu_joined', zh: '虎癡來歸', text: 'Bring Xu Chu into your service.' },
  wei_03_wancheng: { flag: 'dianwei_lives', zh: '典韋生還', text: 'Bring Dian Wei out of Wancheng alive.' },
  wei_04_xiapi: { battle: ['The Bride on His Back'], zh: '截住呂布', text: 'Turn Lu Bu back when he rides out with the bride on his back.' },
  wei_05_guandu: { battle: ['The Bait at Yan Ford', 'Wen Chou at Yan Ford'], zh: '延津誅文醜', text: 'Beat Wen Chou at Yan Ford.' },
  wei_06_chibi: { battle: ['First Clash at Red Cliffs'], zh: '三江首捷', text: 'Win the first clash on the river.' },
  wei_07_tongguan: { battle: ['Bare-Chested against Ma Chao'], zh: '裸衣鬥馬超', text: 'Win Xu Chu\'s bare-chested duel with Ma Chao.' },
  wei_08_xiaoyao: { flag: 'gone_back', zh: '復入重圍', text: 'At Hefei, go back in for the men who call to Zhang Liao.' },
  wei_08_fancheng: { battle: ['The Coffin Bearer'], zh: '抬櫬決戰', text: 'Win Pang De\'s fight in front of his own coffin.' },
  shu_01_taoyuan: { flag: 'luzhi_vouched', zh: '為師作證', text: 'Stand up for your old teacher when you meet his cage on the road.' },
  shu_02_xuzhou: { battle: ['Nobody, Yet'], zh: '磐河救主', text: 'Win Zhao Yun\'s duel at the Pan river.' },
  shu_03_longzhong: { battle: ['Before the Third Drum'], zh: '三鼓斬蔡陽', text: 'Beat Cai Yang before Zhang Fei\'s third drum.' },
  shu_04_changban: { battle: ['The Bridge at Changban'], zh: '據水斷橋', text: 'Hold the bridge at Changban.' },
  shu_05_luofeng: { battle: ['The Fallen Phoenix'], zh: '落鳳坡突圍', text: 'Hold out under the arrows at the Slope of the Fallen Phoenix.' },
  shu_06_dingjun: { battle: ['The Empty Camp'], zh: '空營退曹', text: 'Hold the gate of the empty camp.' },
  shu_07_baidi: { flag: 'feng_lives', zh: '留劉封一命', text: 'Let Liu Feng live.' },
  shu_08_wuzhang: { flag: 'fort_zither', zh: '空城撫琴', text: 'Meet Sima Yi with four open gates and a zither.' },
  wu_01_sishui: { flag: 'zumao_home', zh: '祖茂生還', text: 'Bring Zu Mao home from the night raid.' },
  wu_02_xiangyang: { flag: 'tiger_stood', zh: '峴山不倒', text: 'Keep Sun Jian on his feet on Mount Xian until his men come.' },
  wu_03_jiangdong: { battle: ['The Duel on Shenting Ridge'], zh: '神亭酣鬥', text: 'Win Sun Ce\'s duel with Taishi Ci.' },
  wu_04_jiangxia: { battle: ['The East Gate of Xiakou'], zh: '夏口截黃祖', text: 'Catch Huang Zu outside the east gate of Xiakou.' },
  wu_05_chibi: { battle: ['The Ring at Yiling'], zh: '夷陵解圍', text: 'Hold out inside the ring at Yiling.' },
  wu_06_hefei: { battle: ['A Hundred Riders'], zh: '百騎劫營', text: 'Win the night with Gan Ning\'s hundred riders.' },
  wu_07_jingzhou: { kept: 'beacons_dark', zh: '烽火不舉', text: 'Cross the river without one beacon lit.' },
  wu_08_yiling: { battle: ['The Blade Comes Home'], zh: '潘璋脫險', text: 'Win Pan Zhang\'s duel in the dusk.' },
};
/** Has this run done its chapter's feat? */
export function featDone(s, sc) {
  const f = FEATS[sc?.id];
  if (!f || !s) return false;
  return !!((f.flag && s.flags?.[f.flag]) || (f.kept && s.kept?.[f.kept]) || f.battle?.some((t) => s.told?.[t]));
}
export const parOf = (sc) => PAR[sc?.id] || Math.round((sc?.objectives?.lose?.find((o) => o.type === 'deadline')?.week || 30) * 0.7);
// How hard each chapter is on Normal, 1 to 5, shown on its card: from the share of runs the simulated player wins, with
// officers from earlier chapters and without, and the share of the battles in them (docs/PROGRESSION.md 2.2).
export const CHALLENGE = {
  wei_01_hulao: 1, wei_02_puyang: 1, wei_03_wancheng: 2, wei_04_xiapi: 3, wei_05_guandu: 3, wei_06_chibi: 2, wei_07_tongguan: 3, wei_08_xiaoyao: 4, wei_08_fancheng: 5,
  shu_01_taoyuan: 1, shu_02_xuzhou: 2, shu_03_longzhong: 3, shu_04_changban: 2, shu_05_luofeng: 2, shu_06_dingjun: 3, shu_07_baidi: 4, shu_08_wuzhang: 5,
  wu_01_sishui: 1, wu_02_xiangyang: 1, wu_03_jiangdong: 2, wu_04_jiangxia: 2, wu_05_chibi: 2, wu_06_hefei: 3, wu_07_jingzhou: 4, wu_08_yiling: 5,
};
export const challengeOf = (sc) => CHALLENGE[sc?.id] || 3;
/** What each seal of a chapter asks, in words. */
export const sealAsks = (sc) => ({
  win: 'Win the chapter.',
  swift: `Win by the end of week ${parOf(sc)}.`,
  feat: FEATS[sc?.id]?.text || '',
  hard: 'Win on Hard.',
});
export const sealsOf = (id) => profile().seals[id] || {};
export const sealCount = (id) => SEALS.filter((x) => sealsOf(id)[x.id]).length;
export const sealTotal = () => Object.keys(SCENARIOS).reduce((n, id) => n + sealCount(id), 0);

// ───────── renown and rank ─────────
export const RANKS = [
  { at: 0, zh: '義勇', name: 'Volunteer' },
  { at: 20, zh: '什長', name: 'Squad Leader' },
  { at: 50, zh: '都伯', name: 'Centurion' },
  { at: 95, zh: '校尉', name: 'Colonel' },
  { at: 155, zh: '中郎將', name: 'Commandant' },
  { at: 235, zh: '偏將軍', name: 'Lieutenant General' },
  { at: 330, zh: '前將軍', name: 'General of the Van' },
  { at: 450, zh: '驃騎將軍', name: 'General of Cavalry' },
  { at: 600, zh: '大將軍', name: 'Grand General' },
  { at: 800, zh: '霸者', name: 'Hegemon' },
];
export const TIERS = [{ id: 'bronze', renown: 5 }, { id: 'silver', renown: 10 }, { id: 'gold', renown: 20 }];
export function renown() {
  let n = 0;
  for (const id of Object.keys(SCENARIOS)) { const v = sealsOf(id); for (const x of SEALS) if (v[x.id]) n += x.renown; }
  const got = profile().badges;
  for (const b of BADGES) if (got[b.id]) n += TIERS[b.tier].renown;
  return n;
}
/** { i (0 to 9), n (1 to 10), at, next, zh, name, value }: the rank a sum of renown is worth. */
export function rankOf(value = renown()) {
  let i = 0;
  while (i + 1 < RANKS.length && value >= RANKS[i + 1].at) i++;
  return { ...RANKS[i], i, n: i + 1, next: RANKS[i + 1]?.at ?? null, value };
}

// ───────── brocade bags ─────────
export const BAGS = [
  { id: 'grain', rank: 2, zh: '糧', name: 'Full granary', desc: 'Start with 80 more food.' },
  { id: 'gold', rank: 2, zh: '金', name: 'War chest', desc: 'Start with 80 more gold.' },
  { id: 'orders', rank: 3, zh: '令', name: 'Early orders', desc: '4 more orders in the first week.' },
  { id: 'drill', rank: 4, zh: '練', name: 'Drilled ranks', desc: 'Every officer starts drilled: +12% attack in the first battle.' },
  { id: 'walls', rank: 5, zh: '壁', name: 'Stone and timber', desc: 'Each of your towns starts with one more wall.' },
  { id: 'surgeon', rank: 6, zh: '醫', name: 'Field surgeon', desc: 'Men resting in your towns recover a third faster.' },
  { id: 'spirit', rank: 8, zh: '氣', name: 'Spirits high', desc: 'Your officers ride out with the Musou gauge half full.' },
  { id: 'oldguard', rank: 9, zh: '老', name: 'Old guard', desc: 'Every officer starts one level higher.' },
];
const BAG = Object.fromEntries(BAGS.map((b) => [b.id, b]));
/** How many bags go into a chapter at this rank. */
export const bagSlots = (n = rankOf().n) => (n >= 10 ? 3 : n >= 7 ? 2 : n >= 2 ? 1 : 0);
export const bagsOpen = (n = rankOf().n) => BAGS.filter((b) => b.rank <= n);
export const hasBag = (s, id) => !!s?.bags?.includes(id);
export function lastBags() {
  const n = rankOf().n;
  return (profile().bag || []).filter((id) => BAG[id] && BAG[id].rank <= n).slice(0, bagSlots(n));
}
export function setBags(ids) { profile().bag = ids.filter((id) => BAG[id]); saveProfile(); }

// ───────── veterans and treasures ─────────
export const MAX_STARS = 5;
// (treasures that belong to a man or a scene of the story, STAYS, stay with it; the rest go with the army)
const BASE_ITEM = Object.fromEntries([...FULL.ITEMS, ...LESSER].map((i) => [i.id, i]));
const chapterNo = (id) => SCENARIOS[id]?.chapter ?? 99;
/** An officer's stars on a path: one for each chapter of it (before number `before`) he fought in and you won. */
export function starsOf(path, id, before = 99) {
  const v = profile().vets[path]?.[id];
  return v ? Math.min(MAX_STARS, Object.keys(v).filter((c) => chapterNo(c) < before).length) : 0;
}
/** Is there a chapter after this one on its path? */
export const goesNext = (sc) => Object.values(SCENARIOS).some((x) => x.path === sc.path && x.chapter > sc.chapter);
/** What comes into a chapter from the ones before it: { vets: [{ id, stars }], items: [treasure], name }, `name` being the
 * Virtue and Dread the last of them won left behind (js/repute.js goesOn), or null for a lord nobody has heard of. */
export function carryOf(sc) {
  const vets = (sc.officers || []).filter((o) => o.faction === sc.player && (o.status || 'active') === 'active')
    .map((o) => ({ id: o.id, stars: starsOf(sc.path, o.id, sc.chapter) })).filter((v) => v.stars).sort((a, b) => b.stars - a.stars);
  const has = new Set([...(sc.treasury || []), ...(sc.officers || []).flatMap((o) => o.items || [])]);
  const items = Object.entries(profile().relics[sc.path] || {}).filter(([id, ch]) => ch < sc.chapter && BASE_ITEM[id] && !has.has(id)).map(([id]) => BASE_ITEM[id]);
  const last = Object.entries(profile().fame?.[sc.path] || {}).filter(([id]) => chapterNo(id) < sc.chapter).sort((a, b) => chapterNo(b[0]) - chapterNo(a[0]))[0];
  const n = last && goesOn(last[1]), name = n && (n.virtue !== START.virtue || n.dread !== START.dread) ? n : null;
  return { vets, items, name };
}
// The veterans among the player's officers rise by their stars. At the start of a chapter (`fresh`) their ranks and
// health are filled to the new level; one who joins later (Zhang Liao, Zhao Yun) rises when he comes.
export function takeVeterans(game, sc, GEN, fresh = false) {
  const s = game.s, all = profile().vets[sc?.path];
  if (!s || !all || s.lords) return [];
  const done = (s.vet ||= {}), out = [];
  for (const id of Object.keys(all)) {
    const st = s.gens[id];
    if (!st || done[id] || st.status !== 'active' || st.faction !== s.player) continue;
    const n = starsOf(sc.path, id, sc.chapter);
    if (!n) continue;
    done[id] = n;
    raise(game, GEN, id, n, fresh);
    out.push({ id, stars: n });
  }
  return out;
}
function raise(game, GEN, id, n, fresh) {
  const st = game.s.gens[id], g = GEN[id];
  // (a level the story holds an officer at, `capLv`, holds a veteran too: Guan Yu before Baima)
  const to = Math.min(40, g?.capLv && !st.uncapped ? Math.max(st.lv, g.capLv) : 40, st.lv + n);
  if (to <= st.lv) return;
  if (!fresh) { game.setLevel(id, to); return; }
  st.lv = to;
  st.troops = game.maxTroops(id);
  st.hp = game.stats(id).maxhp;
}
/** Into a new chapter: veterans, the treasures of the road, and the bags chosen. Call right after game.newGame. */
export function marchIn(game, sc, C, GEN, ITEM, bags = []) {
  const s = game.s, { items, name } = carryOf(sc);
  if (name) Object.assign(s.rep, name, { seen: { virtue: Math.max(1, rankAt(name.virtue)), dread: rankAt(name.dread) } }); // (ranks held already are no news)
  for (const it of items) {
    if (!ITEM[it.id]) { C.ITEMS.push(it); ITEM[it.id] = it; }
    if (!s.treasury.includes(it.id)) s.treasury.push(it.id);
  }
  s.carried = items.map((i) => i.id);
  deal(game); // (what came along is not to be found here a second time)
  const vets = takeVeterans(game, sc, GEN, true);
  s.bags = bags.filter((b) => BAG[b]);
  const mine = game.gensOf(s.player);
  if (hasBag(s, 'grain')) s.food += 80;
  if (hasBag(s, 'gold')) s.gold += 80;
  if (hasBag(s, 'orders')) s.orders = (s.orders || 0) + 4;
  if (hasBag(s, 'drill')) for (const id of mine) s.gens[id].drilled = true;
  if (hasBag(s, 'walls')) for (const c of game.citiesOf(s.player)) s.cities[c.id ?? c].fort = Math.min(5, (s.cities[c.id ?? c].fort || 0) + 1);
  if (hasBag(s, 'oldguard')) for (const id of mine) raise(game, GEN, id, 1, true);
  return { vets, items };
}
/** A saved game knows its treasures by name only: the ones that came along are put back on this chapter's list. */
export function relist(s, C, ITEM) {
  for (const id of s.carried || []) if (BASE_ITEM[id] && !ITEM[id]) { C.ITEMS.push(BASE_ITEM[id]); ITEM[id] = BASE_ITEM[id]; }
}

// ───────── the end of a chapter ─────────
// (an officer away on an errand on the day of the victory has served as well as the rest)
const serving = (st) => st.status === 'active' || st.status === 'envoy';
/** The chapter is won: seals, stars, and treasures are written down. Returns what is new, for the screen that says so. */
export function chapterWon(game, sc) {
  const p = profile(), s = game.s, before = renown();
  syncAnnals(sc, s);
  const seals = (p.seals[sc.id] ||= {}), had = { ...seals }, now = {};
  now.win = true;
  now.swift = s.week <= parOf(sc);
  now.feat = featDone(s, sc);
  now.hard = s.difficulty === 'hard';
  for (const x of SEALS) if (now[x.id]) seals[x.id] ||= Date.now();
  if (!seals.best || s.week < seals.best) seals.best = s.week;
  const path = (p.vets[sc.path] ||= {}), vets = [];
  for (const id of Object.keys(s.fought || {})) {
    const st = s.gens[id];
    if (!st || st.faction !== s.player || !serving(st)) continue;
    const from = starsOf(sc.path, id);
    (path[id] ||= {})[sc.id] = 1;
    vets.push({ id, from, stars: starsOf(sc.path, id) });
  }
  vets.sort((a, b) => (b.stars > b.from) - (a.stars > a.from) || b.stars - a.stars || (s.fought[b.id] - s.fought[a.id]));
  const relics = (p.relics[sc.path] ||= {}), items = [];
  const held = new Set([...s.treasury, ...Object.values(s.gens).filter((st) => st.faction === s.player && serving(st)).flatMap((st) => st.items || [])]);
  for (const id of held) if (BASE_ITEM[id] && !STAYS.has(id) && !(relics[id] <= sc.chapter)) { relics[id] = sc.chapter; items.push(BASE_ITEM[id]); }
  ((p.fame ||= {})[sc.path] ||= {})[sc.id] = { virtue: s.rep?.virtue ?? START.virtue, dread: s.rep?.dread || 0 };
  if (p.losses[sc.id]) bump('comebacks');
  if (!s.stats.stepped && s.stats.battles >= 5) bump('steadfast');
  if (!s.stats.lost && s.stats.battles >= 5) bump('intact');
  saveProfile();
  const badges = checkBadges();
  return { had, now, weeks: s.week, par: parOf(sc), vets, items, badges, before, after: renown(), met: [...(s.newMet || [])], name: goesOn(s.rep) };
}
export function chapterLost(sc) {
  const p = profile();
  p.losses[sc.id] = (p.losses[sc.id] || 0) + 1;
  saveProfile();
}
// A player from before careers were kept has cleared chapters and nothing to show for them: each is worth its Victory
// seal, and a star for the officers who began it at his side. Runs once; `cleared` is localStorage 'rtk.progress'.
export function settleOld(cleared) {
  const p = profile();
  if (p.settled) return false;
  p.settled = 1;
  for (const [id, v] of Object.entries(cleared || {})) {
    const sc = SCENARIOS[id];
    if (!v || !sc || p.seals[id]) continue;
    p.seals[id] = { win: Date.now() };
    const path = (p.vets[sc.path] ||= {});
    for (const o of sc.officers || []) if (o.faction === sc.player && (o.status || 'active') === 'active') (path[o.id] ||= {})[id] = 1;
  }
  saveProfile();
  return true;
}

/**
 * The Annals written before each line knew its chapter: a chapter played three times was told three times, one after the
 * other, whatever had been played in between. Every line is given its chapter (by its words, or by its neighbours for a
 * line of the court's), and of each chapter the latest telling is kept.
 */
export function tidyAnnals() {
  const p = profile();
  for (const [k, l] of Object.entries(p.annals)) p.annals[k] = Array.isArray(l) ? l.filter((x) => typeof (x?.t ?? x) === 'string') : [];
  if (!Object.values(p.annals).some((l) => l.some((x) => typeof x === 'string'))) return false;
  const bare = (t) => t.replace(/^\d+(?:, [^.]{1,24})?\. /, ''), known = {};
  for (const sc of Object.values(SCENARIOS)) {
    const all = (known[sc.path] ||= new Map());
    const walk = (x, at) => { if (!x || typeof x !== 'object') return; if (typeof x.annal === 'string') { const t = bare(x.annal); all.set(t, [...(all.get(t) || []), { sc, at }]); } for (const [k, v] of Object.entries(x)) walk(v, [...at, k]); };
    walk(sc.events, []);
  }
  // two answers to one question are never both given in one telling
  const either = (a, b) => { const i = a.findIndex((k, n) => k !== b[n]); return i > 0 && (a[i - 1] === 'options' || (a[i] === 'then' && b[i] === 'else') || (a[i] === 'else' && b[i] === 'then')); };
  for (const [path, list] of Object.entries(p.annals)) {
    const told = {}, order = [];
    const find = (x, now) => (known[path]?.get(bare(x)) || []).reduce((a, b) => (!a || b.sc === now?.sc ? b : a), null);
    let now = list.map((x) => (typeof x === 'string' ? find(x) : null)).find(Boolean) || null;
    for (const x of list) {
      if (typeof x !== 'string') { order.push(x); continue; }
      const hit = find(x, now);
      if (hit) now = hit;
      if (!now) { order.push({ t: x }); continue; }
      const l = (told[now.sc.id] ||= []);
      // told before, or told the other way: the chapter was begun again, or some weeks of it taken back
      const was = hit ? l.findIndex((y) => y.at && (bare(y.t) === bare(x) || either(y.at, hit.at))) : -1;
      if (was >= 0) l.length = was;
      l.push({ t: x, at: hit?.at, sc: now.sc });
    }
    p.annals[path] = [...Object.values(told).flat().map((y) => ({ t: y.t, c: y.sc.id, n: y.sc.chapter })), ...order];
  }
  saveProfile();
  return true;
}

// ───────── badges ─────────
export const tally = (k) => profile().tally[k] || 0;
export function bump(k, n = 1) { const t = profile().tally; t[k] = (t[k] || 0) + n; saveProfile(); }
export function best(k, v) { const t = profile().tally; if (v > (t[k] || 0)) { t[k] = v; saveProfile(); } }
/** A battle was fought on the field by the player's side (side 0 of `r`, js/battle.js), not settled at a word. */
export function noteBattle(r, { mine = 0, foe = 0, defended = false, water = false, edge = false, coop = false, duelOnly = false } = {}) {
  const won = r.winner === 0, F = r.feats || {}, me = r.sides?.[0] || {}, kos = me.kos || 0;
  bump('kos', kos);
  best('bestKos', kos);
  if (F.arts?.[0]) bump('musou', F.arts[0]);
  if (!won) return;
  bump('wins');
  if (F.artKO) bump('finish');
  if (me.whole) bump('whole');
  if (F.duel?.won === 0) { bump('duels'); if (F.duel.clean) bump('flawless'); }
  if (duelOnly) return;
  if (mine > 0 && foe >= mine * 1.5) bump('few');
  if (mine >= 20 && (me.men ?? 0) >= mine * 0.9) bump('clean');
  if (defended) bump('walls');
  if (water) bump('water');
  if (edge) bump('match');
  if (coop) bump('coop');
}
/**
 * An errand to another house has ended, as told to side `f` of this player (js/envoyui.js): what is worth remembering of
 * it. `great`: the officer who came over is one of the best of the age. `met`: the two had a history, and spoke of it.
 * `who`: the lord the alliance is with (or both of them, when two players at one device have sworn it).
 */
export function noteEnvoy(r, f, { met = false, great = false, home = 0, who = null } = {}) {
  if (met) bump('oldfaces');
  if (r.k === 'spy') {
    if (r.end === 'join' && r.by === f) {
      bump('spied');
      if (r.p <= 0.2) bump('spyodds');
      if (!r.gold && !r.item) bump('spyfree');
      if (great) bump('spygreat');
    }
    if (r.end === 'caught' && !r.slips && r.from === f) bump('trapped');
  }
  if (r.k === 'pact') { bump('pacts'); for (const w of [].concat(who || [])) bump(`pact_${w}`); if (home) bump('homecomings'); }
}
/** The week begins for side `f`: how long its alliance has stood. */
export function noteWeek(s, f) {
  for (const [k, v] of Object.entries(s.pacts || {})) if (k.split('|').includes(f)) best('pactweeks', s.week - (v.wk ?? s.week));
}
/** Side `f` has taken a town from `old`: from a lord who broke with it, before he may strike himself? */
export function noteTown(s, old, f) {
  const h = s.hold || {}, his = h[`${old}|${f}`] || 0;
  if (his > s.day && his > (h[`${f}|${old}`] || 0)) bump('repaid');
}
const flag = (f) => () => (profile().memory[f] ? 1 : 0);
const count = (k) => () => tally(k);
const cleared = (path) => () => (Object.values(SCENARIOS).some((s) => s.path === path && s.finale && sealsOf(s.id).win) ? 1 : 0);
const keys = (k) => () => Object.keys(profile()[k]).length;
export const GROUPS = [
  { id: 'story', zh: '史', name: 'Story' }, { id: 'campaign', zh: '征', name: 'Campaign' }, { id: 'battle', zh: '戰', name: 'Battle' },
  { id: 'court', zh: '朝', name: 'Court' }, { id: 'envoy', zh: '使', name: 'Envoys' }, { id: 'friends', zh: '友', name: 'Friends' },
];
// g: the character on the medal. tier: 0 bronze, 1 silver, 2 gold. n: how many (1 if not said). of: how many so far.
export const BADGES = [
  { id: 'wine', group: 'story', tier: 1, g: '溫', zh: '溫酒斬將', name: 'The wine is still warm', desc: 'Guan Yu beats Hua Xiong before the wine cools. Path of Wei, chapter 1.', of: flag('wine_warm') },
  { id: 'gate', group: 'story', tier: 1, g: '韋', zh: '古之惡來', name: 'The gate held', desc: 'Bring Dian Wei out of Wancheng alive. Path of Wei, chapter 3.', of: flag('dianwei_lives') },
  { id: 'wentback', group: 'story', tier: 1, g: '遼', zh: '威震逍遙', name: 'He went back in', desc: 'Zhang Liao goes back for the men who called to him. Path of Wei, chapter 8.', of: flag('went_back') },
  { id: 'drums', group: 'story', tier: 1, g: '鼓', zh: '古城聚義', name: 'Before the third drum', desc: 'Guan Yu answers Zhang Fei at Gucheng. Path of Shu, chapter 3.', of: flag('caiyang_drums') },
  { id: 'cottage', group: 'story', tier: 1, g: '廬', zh: '三顧茅廬', name: 'The third visit', desc: 'Wait in the yard until Zhuge Liang wakes. Path of Shu, chapter 3.', of: flag('third_visit') },
  { id: 'carts', group: 'story', tier: 1, g: '民', zh: '攜民渡江', name: 'At the pace of the carts', desc: 'Refuse to leave the people behind. Path of Shu, chapter 4.', of: flag('people_carried') },
  { id: 'boy', group: 'story', tier: 1, g: '權', zh: '幼子迎父', name: 'The boy who asked', desc: 'Sun Quan brings his father home from Xiangyang. Path of Wu, chapter 2.', of: flag('quan_xiangyang') },
  { id: 'noon', group: 'story', tier: 1, g: '信', zh: '一諾千金', name: 'Back at noon', desc: 'Let Taishi Ci go on his word. Path of Wu, chapter 3.', of: flag('promise_kept') },
  { id: 'cups', group: 'story', tier: 1, g: '和', zh: '恩仇盡釋', name: 'Two cups', desc: 'Ling Tong and Gan Ning end their feud. Path of Wu, chapter 6.', of: flag('feud_ended') },
  { id: 'pathwei', group: 'story', tier: 2, g: '魏', zh: '魏武揮鞭', name: 'The Wei banner', desc: 'Finish the Path of Wei.', of: cleared('wei') },
  { id: 'pathshu', group: 'story', tier: 2, g: '蜀', zh: '漢室遺風', name: 'The Shu banner', desc: 'Finish the Path of Shu.', of: cleared('shu') },
  { id: 'pathwu', group: 'story', tier: 2, g: '吳', zh: '江東基業', name: 'The Wu banner', desc: 'Finish the Path of Wu.', of: cleared('wu') },
  { id: 'three', group: 'story', tier: 2, g: '鼎', zh: '三分天下', name: 'Three banners', desc: 'Finish all three paths.', n: 3, of: () => cleared('wei')() + cleared('shu')() + cleared('wu')() },

  { id: 'seals10', group: 'campaign', tier: 0, g: '印', zh: '十印在手', name: 'Ten seals', desc: 'Earn 10 chapter seals.', n: 10, of: sealTotal },
  { id: 'seals40', group: 'campaign', tier: 1, g: '璽', zh: '印信累累', name: 'Forty seals', desc: 'Earn 40 chapter seals.', n: 40, of: sealTotal },
  { id: 'seals100', group: 'campaign', tier: 2, g: '極', zh: '功德圓滿', name: 'Every seal', desc: 'Earn all four seals of all 25 chapters.', n: 100, of: sealTotal },
  { id: 'perfect', group: 'campaign', tier: 1, g: '圓', zh: '十全十美', name: 'Nothing left to win', desc: 'Hold all four seals of one chapter.', n: 4, of: () => Math.max(0, ...Object.keys(SCENARIOS).map(sealCount)) },
  { id: 'hard', group: 'campaign', tier: 1, g: '難', zh: '知難而進', name: 'Against the current', desc: 'Win a chapter on Hard.', of: () => (Object.keys(SCENARIOS).some((id) => sealsOf(id).hard) ? 1 : 0) },
  { id: 'again', group: 'campaign', tier: 0, g: '再', zh: '捲土重來', name: 'Rise again', desc: 'Win a chapter that beat you before.', of: count('comebacks') },
  { id: 'steadfast', group: 'campaign', tier: 1, g: '水', zh: '背水一戰', name: 'Backs to the river', desc: 'Win a chapter of five battles or more and never retreat.', of: count('steadfast') },
  { id: 'intact', group: 'campaign', tier: 1, g: '全', zh: '一個不少', name: 'Nobody left behind', desc: 'Win a chapter of five battles or more with no officer taken or slain in battle.', of: count('intact') },
  { id: 'towns10', group: 'campaign', tier: 0, g: '城', zh: '攻城略地', name: 'Ten towns', desc: 'Take 10 towns.', n: 10, of: count('towns') },
  { id: 'towns60', group: 'campaign', tier: 1, g: '疆', zh: '開疆拓土', name: 'Sixty towns', desc: 'Take 60 towns.', n: 60, of: count('towns') },
  { id: 'old', group: 'campaign', tier: 1, g: '宿', zh: '百戰老兵', name: 'The old guard', desc: 'Lead one officer to five veteran stars.', n: MAX_STARS, of: () => Math.max(0, ...Object.keys(profile().vets).flatMap((p) => Object.keys(profile().vets[p]).map((id) => starsOf(p, id)))) },

  { id: 'first', group: 'battle', tier: 0, g: '初', zh: '初陣告捷', name: 'First victory', desc: 'Win a battle on the field.', of: count('wins') },
  { id: 'ko100', group: 'battle', tier: 1, g: '百', zh: '百人斬', name: 'A hundred down', desc: 'Defeat 100 enemies in one battle.', n: 100, of: count('bestKos') },
  { id: 'ko1000', group: 'battle', tier: 0, g: '千', zh: '橫掃千軍', name: 'A thousand down', desc: 'Defeat 1,000 enemies in all.', n: 1000, of: count('kos') },
  { id: 'ko10000', group: 'battle', tier: 2, g: '萬', zh: '萬人敵', name: 'A match for ten thousand', desc: 'Defeat 10,000 enemies in all.', n: 10000, of: count('kos') },
  { id: 'few', group: 'battle', tier: 1, g: '寡', zh: '以寡擊眾', name: 'The few against the many', desc: 'Win a battle against half as many men again as yours.', of: count('few') },
  { id: 'wall', group: 'battle', tier: 0, g: '壁', zh: '銅牆鐵壁', name: 'Not one step', desc: 'Defend a town and win on the field.', of: count('walls') },
  { id: 'clean', group: 'battle', tier: 1, g: '整', zh: '全軍而還', name: 'Everyone came home', desc: 'Win on the field and lose no more than a tenth of your men.', of: count('clean') },
  { id: 'water', group: 'battle', tier: 0, g: '舟', zh: '乘風破浪', name: 'Fair wind', desc: 'Win a battle on the water.', of: count('water') },
  { id: 'match', group: 'battle', tier: 1, g: '知', zh: '知己知彼', name: 'Know the enemy', desc: 'Win 10 battles with the stronger troop type.', n: 10, of: count('match') },
  { id: 'musou10', group: 'battle', tier: 0, g: '雙', zh: '勇冠三軍', name: 'Ten Musou', desc: 'Unleash a Musou 10 times.', n: 10, of: count('musou') },
  { id: 'musou100', group: 'battle', tier: 2, g: '神', zh: '蓋世無雙', name: 'A hundred Musou', desc: 'Unleash a Musou 100 times.', n: 100, of: count('musou') },
  { id: 'finish', group: 'battle', tier: 1, g: '決', zh: '一擊定勝', name: 'The last word', desc: 'Defeat 5 enemy commanders with a Musou.', n: 5, of: count('finish') },
  { id: 'whole1', group: 'battle', tier: 0, g: '完', zh: '全身而退', name: 'Untouched', desc: 'Win a battle without your officer taking any damage.', of: count('whole') },
  { id: 'whole5', group: 'battle', tier: 1, g: '刃', zh: '遊刃有餘', name: 'The blade stays keen', desc: 'Win 5 battles without your officer taking any damage.', n: 5, of: count('whole') },
  { id: 'whole10', group: 'battle', tier: 2, g: '璧', zh: '白璧無瑕', name: 'Jade without a flaw', desc: 'Win 10 battles without your officer taking any damage.', n: 10, of: count('whole') },
  { id: 'whole25', group: 'battle', tier: 2, g: '甲', zh: '刀槍不入', name: 'Proof against every blade', desc: 'Win 25 battles without your officer taking any damage.', n: 25, of: count('whole') },
  { id: 'whole50', group: 'battle', tier: 2, g: '冠', zh: '天下無敵', name: 'Unrivalled under heaven', desc: 'Win 50 battles without your officer taking any damage.', n: 50, of: count('whole') },
  { id: 'duel1', group: 'battle', tier: 0, g: '鬥', zh: '單騎決勝', name: 'Man to man', desc: 'Win a duel.', of: count('duels') },
  { id: 'duel10', group: 'battle', tier: 1, g: '勇', zh: '十戰十勝', name: 'Ten duels', desc: 'Win 10 duels.', n: 10, of: count('duels') },
  { id: 'flawless', group: 'battle', tier: 2, g: '無', zh: '毫髮無傷', name: 'Not a scratch', desc: 'Win a duel without taking a wound.', of: count('flawless') },

  { id: 'house1', group: 'campaign', tier: 0, g: '勝', zh: '問鼎一方', name: 'End of a house', desc: 'Take the last town of another lord.', of: count('houses') },
  { id: 'house10', group: 'campaign', tier: 2, g: '鼎', zh: '席捲天下', name: 'Ten houses', desc: 'Take the last town of 10 lords.', n: 10, of: count('houses') },

  { id: 'recruit5', group: 'court', tier: 0, g: '說', zh: '三寸之舌', name: 'Silver tongue', desc: 'Win over 5 captured officers.', n: 5, of: count('recruits') },
  { id: 'found5', group: 'court', tier: 0, g: '賢', zh: '求賢若渴', name: 'Seeker of talent', desc: 'Bring 5 wandering officers into your service.', n: 5, of: count('found') },
  { id: 'awaken1', group: 'court', tier: 0, g: '覺', zh: '潛龍初醒', name: 'First awakening', desc: 'One of your officers awakens at level 20.', of: count('awakened') },
  { id: 'awaken10', group: 'court', tier: 1, g: '龍', zh: '群龍並起', name: 'Ten awakenings', desc: 'Ten awakenings among your officers.', n: 10, of: count('awakened') },
  { id: 'talk10', group: 'court', tier: 1, g: '燭', zh: '秉燭夜談', name: 'By candlelight', desc: 'Hear 10 Night Talks.', n: 10, of: () => Object.values(profile().talks).filter((x) => x === 'seen').length },
  { id: 'treasure', group: 'court', tier: 0, g: '寶', zh: '尋珍訪寶', name: 'Treasure hunter', desc: 'Find 3 treasures by searching towns.', n: 3, of: count('treasures') },
  { id: 'met50', group: 'court', tier: 0, g: '識', zh: '廣交豪傑', name: 'Fifty faces', desc: 'Meet 50 officers.', n: 50, of: keys('met') },
  { id: 'met150', group: 'court', tier: 1, g: '英', zh: '閱盡群英', name: 'A hall of heroes', desc: 'Meet 150 officers.', n: 150, of: keys('met') },
  { id: 'met250', group: 'court', tier: 2, g: '史', zh: '天下誰人不識', name: 'Known to all the realm', desc: 'Meet 250 officers.', n: 250, of: keys('met') },

  { id: 'counsel', group: 'court', tier: 1, g: '謀', zh: '帷幄運籌', name: 'A wise head', desc: 'Be served by an adviser with INT 95 or more.', of: count('sage') },
  { id: 'defied', group: 'battle', tier: 1, g: '奇', zh: '出奇制勝', name: 'Against advice', desc: 'Win a battle your adviser gave you little hope of.', of: count('defied') },

  { id: 'spy1', group: 'envoy', tier: 0, g: '諜', zh: '暗夜說客', name: 'A word by night', desc: 'Win over an enemy officer by sending an envoy.', of: count('spied') },
  { id: 'spy5', group: 'envoy', tier: 1, g: '材', zh: '楚材晉用', name: 'Borrowed timber', desc: 'Win over 5 enemy officers by sending envoys.', n: 5, of: count('spied') },
  { id: 'spyfree', group: 'envoy', tier: 1, g: '言', zh: '不費一金', name: 'Words alone', desc: 'Win over an enemy officer without a gift.', of: count('spyfree') },
  { id: 'spyodds', group: 'envoy', tier: 2, g: '險', zh: '險中求勝', name: 'One chance in five', desc: 'Win over an enemy officer when the chance was 20% or less.', of: count('spyodds') },
  { id: 'spygreat', group: 'envoy', tier: 2, g: '木', zh: '良禽擇木', name: 'The bird picks its tree', desc: 'Win over an enemy officer with WAR or INT of 90 or more.', of: count('spygreat') },
  { id: 'trap1', group: 'envoy', tier: 0, g: '捕', zh: '夜擒細作', name: 'Lamps at midnight', desc: 'Catch an envoy who came by night to win over one of your officers.', of: count('trapped') },
  { id: 'faces', group: 'envoy', tier: 1, g: '故', zh: '故人相逢', name: 'Old acquaintances', desc: 'Send an envoy to somebody from their own past, and hear the two talk.', of: count('oldfaces') },
  { id: 'ally1', group: 'envoy', tier: 0, g: '盟', zh: '歃血為盟', name: 'Sworn allies', desc: 'Make an alliance with another lord in Warlords.', of: count('pacts') },
  { id: 'allyhome', group: 'envoy', tier: 1, g: '璧', zh: '完璧歸趙', name: 'The jade comes home', desc: 'Bring an officer home from prison by making an alliance in Warlords.', of: count('homecomings') },
  { id: 'allylong', group: 'envoy', tier: 1, g: '信', zh: '言而有信', name: 'A word kept', desc: 'Stay allied with the same lord for 8 weeks in Warlords.', n: 8, of: count('pactweeks') },
  { id: 'repaid', group: 'envoy', tier: 1, g: '直', zh: '以直報怨', name: 'Paid in full', desc: 'In Warlords, take a town from a lord who broke your alliance, before they can march on you.', of: count('repaid') },
  { id: 'ally3', group: 'envoy', tier: 2, g: '縱', zh: '合縱連橫', name: 'Friends on every side', desc: 'Make alliances with 5 different lords in Warlords.', n: 5, of: () => Object.keys(profile().tally).filter((k) => k.startsWith('pact_')).length },

  { id: 'versus1', group: 'friends', tier: 0, g: '敵', zh: '棋逢敵手', name: 'A worthy rival', desc: 'Finish a Versus battle against a friend.', of: count('versus') },
  { id: 'coop1', group: 'friends', tier: 0, g: '友', zh: '並肩作戰', name: 'Side by side', desc: 'Win a campaign battle with a second player.', of: count('coop') },
  { id: 'lords1', group: 'friends', tier: 1, g: '鹿', zh: '逐鹿中原', name: 'Lord of the realm', desc: 'Play a game of Warlords to its end.', of: count('lords') },
];
/** The flawless victory just won, for its banner (js/flawless.js): `n`, how many it makes; `won`, the award that comes with it; `next`, the one after. */
export function flawlessCount() {
  const n = tally('whole') + 1, L = BADGES.filter((b) => /^whole\d/.test(b.id));
  return { n, won: L.find((b) => (b.n || 1) === n && !hasBadge(b.id)), next: L.find((b) => (b.n || 1) > n) };
}
/** One won between two players (js/versusmode.js, js/lords.js): the report `r` of a battle. `solo`: the side this device played, when it was one. */
export function noteFlawless(r, solo) { if (r?.sides?.[r.winner]?.whole && (solo ?? r.winner) === r.winner) bump('whole'); }
export const badgeValue = (b) => Math.min(b.n || 1, b.of() || 0);
export const hasBadge = (id) => !!profile().badges[id];
/** When it was earned (milliseconds), or 0. */
export const badgeDate = (id) => +profile().badges[id] || 0;
/** Badges now earned and not yet given: they are given, and returned. */
export function checkBadges() {
  const got = profile().badges, fresh = BADGES.filter((b) => !got[b.id] && (b.of() || 0) >= (b.n || 1));
  if (!fresh.length) return [];
  for (const b of fresh) got[b.id] = Date.now();
  saveProfile();
  return fresh;
}

// ───────── the way to the next rank ─────────
// How far off an award is, 0 (nearly there) to 1: what is left of a count, and how hard its metal says it is. One done in
// a single go comes before one that takes ten. One that needs a second player comes after the rest, and so does one that
// waits for something the next battle does not bring: a river, an envoy, a lord's last town. A chapter has to be lost
// before it can be won back.
const LATER = { water: 0.15, house1: 0.15, awaken1: 0.1 };
const farOff = (b) => {
  const n = b.n || 1, v = badgeValue(b);
  return (1 - v / n) * [0.5, 0.8, 1][b.tier] + Math.min(0.1, (n - v - 1) / 90) + (b.group === 'friends' ? 0.35 : b.group === 'envoy' ? 0.2 : 0) + (LATER[b.id] || 0)
    + (b.id === 'again' && !Object.keys(profile().losses).length ? 1 : 0);
};
/**
 * What to do next for the next rank, each with the renown it brings: the next chapter of `path` (then of the others), the
 * awards nearest to hand, and the seals still missing from chapters already won.
 *   { R (rankOf), need (renown to the next rank, 0 at the top), sum, steps: [{ k: 'chapter' | 'again', sc, seals, n } | { k: 'award', b, n }] }
 * Steps are added until they are enough for the rank, three at least and six at most.
 */
export function rankSteps(path = 'wei') {
  const R = rankOf(), need = R.next === null ? 0 : R.next - R.value, order = [path, ...['wei', 'shu', 'wu'].filter((p) => p !== path)];
  const of = (p) => Object.values(SCENARIOS).filter((s) => s.path === p && inDemo(s.chapter, p)).sort((a, b) => a.chapter - b.chapter);
  const seals = (sc, ids) => SEALS.filter((x) => ids.includes(x.id) && !sealsOf(sc.id)[x.id]);
  const step = (k, sc, l) => ({ k, sc, seals: l, n: l.reduce((n, x) => n + x.renown, 0) });
  const ahead = order.map((p) => of(p).find((s) => !sealsOf(s.id).win)).filter(Boolean).map((s) => step('chapter', s, seals(s, ['win', 'swift', 'feat'])));
  const again = order.flatMap(of).filter((s) => sealsOf(s.id).win).map((s) => step('again', s, seals(s, ['swift', 'feat', 'hard']))).filter((x) => x.n).sort((a, b) => b.n - a.n);
  // (an award of the story comes with its chapter: it is named once that chapter is won without it. One for seals comes with the seals)
  const missed = (b) => { const [, p, n] = b.desc.match(/Path of (\w+), chapter (\d+)/) || []; return !!p && of(p.toLowerCase()).some((x) => x.chapter === +n && sealsOf(x.id).win); };
  const awards = BADGES.filter((b) => !hasBadge(b.id) && (b.group !== 'story' || missed(b)) && !b.id.startsWith('seals')).sort((a, b) => farOff(a) - farOff(b)).map((b) => ({ k: 'award', b, n: TIERS[b.tier].renown }));
  const steps = [], queue = [ahead[0], awards[0], awards[1], again[0], awards[2], ahead[1], again[1], awards[3], ahead[2], again[2], awards[4], awards[5], ...again.slice(3), ...awards.slice(6)].filter(Boolean);
  let sum = 0;
  for (const x of queue) { if (steps.length >= 6 || (steps.length >= 3 && sum >= need)) break; steps.push(x); sum += x.n; }
  return { R, need, sum, steps };
}

// ───────── officers met ─────────
/** Officers seen now: the ones never met before are written down and returned. */
export function see(ids, s = null) {
  const fresh = [...new Set(ids)].filter((id) => id && !hasMet(id));
  if (!fresh.length) return [];
  meet(fresh);
  if (s) s.newMet = [...(s.newMet || []), ...fresh];
  return fresh;
}
let WHERE = null;
/** Where an officer is met: the first chapter with him in it ({ path, chapter }), or null (only in Warlords). */
export function whereMet(id) {
  if (!WHERE) {
    WHERE = {};
    const order = { wei: 0, shu: 1, wu: 2 };
    for (const sc of Object.values(SCENARIOS).sort((a, b) => a.chapter - b.chapter || order[a.path] - order[b.path])) for (const o of sc.officers || []) WHERE[o.id] ||= { path: sc.path, chapter: sc.chapter };
  }
  return WHERE[id] || null;
}
// where an officer not yet met is to be found
const PATH_NAME = { wei: ['Path of Wei', 'Wei'], shu: ['Path of Shu', 'Shu'], wu: ['Path of Wu', 'Wu'] };
export function metAt(id, short = false) {
  const w = whereMet(id);
  if (!w) return short ? 'Warlords' : 'Met in Warlords.';
  return short ? `${PATH_NAME[w.path][1]}, ch. ${w.chapter}` : `Met in the ${PATH_NAME[w.path][0]}, chapter ${w.chapter}.`;
}
