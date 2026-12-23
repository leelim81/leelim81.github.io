// Chronicle, Wei path, Chapter 5: "Battle of Guandu" (200 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.5 and the beats of docs/WEI_PLAN.md §3.1, with these
// changes, made so the chapter plays well:
//  - Coordinates are stylised: the real camps lie within two days' march of each other, so the map is spread out
//    to keep neighbours apart. The shape is kept: Xuchang south, the Yellow River crossings north, Ye beyond them.
//  - The two great camps face each other across a line of mounds and towers. The roads from Guandu and Yan Ford to
//    Yuan Shao's camp at Yangwu are barred to Cao Cao (lock `camp_open`) until his grain at Wuchao burns: the
//    long stand is a siege of each other, not a race to the camp. Wuchao is on the map from the first week, and
//    the road to it is unknown (lock `wuchao_known`) until Xu You comes over.
//  - Baima is Yan Liang's when the chapter opens (he has crossed and holds the town). The story battle there is
//    Guan Yu's, and Guan Yu awakens (覺醒) when Yan Liang falls: the first awakening of the Wei path.
//  - Liu Bei is with Yuan Shao, off the field, until Guan Yu has left; then he joins Gong Du's rebels at Runan
//    and raids toward Xuchang (faction `runan`).
//  - Grain is the new rule. Yuan Shao's riders cut the carts each week of the long stand, and an army that goes
//    three weeks without grain breaks (lose objective `hungry`). Xu You's news ends it.
//  - The answer to Xu You's question is three answers, not four (a choice has at most three options).

import { who } from '../cast.js';

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const YUAN = { armor: '#b8892a', trim: '#f5e1a0', cloth: '#5a3e10', plume: '#f5d77a' };

// The story battles (events.js `fight`).
// 1. Baima: Guan Yu rides at Yan Liang, with Zhang Liao beside him (as history has it) and whoever else is at hand.
const BAIMA_FIGHT = { do: 'fight', att: 'guanyu', def: 'yanliang', road: ['yanjin', 'baima'], sup: { guanyu: ['zhangliao', 'xuhuang'] } };
// 2. Yan Ford: Wen Chou comes over the river after the baggage, and finds Cao Cao.
const FORD_FIGHT = { do: 'fight', att: 'wenchou', def: 'caocao', road: ['baima', 'yanjin'],
  sup: { wenchou: ['yuantan'], caocao: ['guanyu', 'xuhuang', 'zhangliao', 'xuchu', 'yujin', 'yuejin'] } };
// Second winds (battle.js bossWatch). Guan Yu's is the player's own.
const TEN_THOUSAND = { at: 0.6, heal: 0.25, atk: 1.55, def: 1.2, secs: 30, zh: '萬軍取首', en: 'A HEAD AMONG TEN THOUSAND', line: 'Stand aside. I have come for one man.' };
const HEBEI_PRIDE = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.2, secs: 25, zh: '河北名將', en: 'PRIDE OF HEBEI', line: 'Yan Liang was my brother in arms. I will have the head of the man who took his.' };
// The player's at the great camp: his grain is ash and his men are walking home.
const CAMP_BREAKS = { at: 0.4, heal: 0.3, atk: 1.3, def: 1.3, secs: 30, zh: '破營', en: 'THE CAMP BREAKS', line: 'His grain is ash and his men are walking home. One more push!' };
const FOUR_GEN = { at: 0.45, heal: 0.15, atk: 1.2, def: 1.25, secs: 25, zh: '四世三公', en: 'FOUR GENERATIONS, THREE DUKES', line: 'Four generations of my house have served as the Three Dukes. I will not run from a boy I grew up with!' };

const CAMPS_FACE = { flag: 'long_stand', notFlag: 'wuchao_burned' };
// Grain from Xuchang each week (events `convoy`, `convoy_cut`): the army eats far more than Guandu grows.
const CONVOY = 110, CONVOY_CUT = 25;
// Xu You's answer to a lie (the first two answers to his question).
const XUYOU_LIED = { do: 'dialogue', place: 'guandu', lines: [
  ['xuyou', 'I came to help a friend, and he lies to my face. I will go back, then.'],
  ['caocao', 'Sit down, old friend. You are right. There is grain for a month, and not a day more. You did not come here for nothing.'],
] };

export default {
  id: 'wei_05_guandu',
  path: 'wei',
  chapter: 5,
  title: 'Battle of Guandu',
  zh: '官渡之戰',
  year: 200,
  season: 'Spring', // week 1 is the first week of spring; the chapter runs into the winter
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 30.
  act: { n: 2, zh: '中原群狼', en: 'Wolves of the Central Plains' },
  couplet: { zh: '戰官渡本初敗績　劫烏巢孟德燒糧', en: 'At Guandu, Yuan Shao is defeated. At Wuchao, Cao Cao burns the grain.' },
  blurb: 'Yuan Shao comes south with ten men to every one of yours. Hold Guandu, keep the army fed, and wait for the night his grain is left unguarded.',
  region: { lon: [112.7, 116.2], lat: [32.7, 36.8] },
  camera: { city: 'guandu', distance: 66 },
  resources: { gold: 160, food: 230 },
  castleScale: 0.8,
  ending: { victory: { zh: '官渡', city: 'yangwu' }, defeat: { zh: '敗走', city: 'xuchang' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xuchang', ai: 'player' },
    // Yuan Shao's officers in the great camp hold it (`hold`): they wait, as they did, for the south to starve.
    // His generals in the field come at Guandu and the fords; the long stand and Wuchao change his mind (`ai`).
    yuan: { id: 'yuan', name: 'Yuan Shao', title: "Yuan Shao's Hebei", zh: '袁', ruler: 'yuanshao', color: '#d9a227', color2: '#f5d77a', major: true, capital: 'ye', ai: 'aggressive', aggression: 0.55, graceWeeks: 5, maxPlans: 2, maxAttackers: 3 },
    // Gong Du's rebels: quiet until Liu Bei comes to lead them (event `runan_rises`).
    runan: { id: 'runan', name: 'Gong Du', title: 'The Runan Rebels', zh: '汝', ruler: 'gongdu', color: '#2fa84f', color2: '#8fe0a0', major: false, capital: 'runan', ai: 'aggressive', aggression: 0, graceWeeks: 8, maxPlans: 1, maxAttackers: 1 },
  },
  relations: [],

  cities: [
    // Cao Cao's ground: the capital, the camp on the canal, and the ford Yu Jin holds
    { id: 'xuchang', name: 'Xuchang', zh: '許昌', lon: 113.6, lat: 33.65, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 4, farm: 4 },
    { id: 'guandu', name: 'Guandu', zh: '官渡', lon: 113.95, lat: 34.45, size: 1, kind: 'camp', role: 'camp', owner: 'wei', fort: 4, farm: 3 },
    { id: 'yanjin', name: 'Yan Ford', zh: '延津', lon: 114.75, lat: 35.1, size: 1, kind: 'camp', role: 'ford', owner: 'wei', fort: 1 },
    // the rebels in the south
    { id: 'runan', name: 'Runan', zh: '汝南', lon: 114.85, lat: 33.05, size: 2, kind: 'city', role: 'farm', owner: 'runan', fort: 2 },
    // Yuan Shao's ground: Baima on the south bank (Yan Liang has taken it), Liyang over the river, his camp, his
    // grain, and his capital at the edge of the map
    { id: 'baima', name: 'Baima', zh: '白馬', lon: 115.45, lat: 35.25, size: 1, kind: 'city', role: 'ford', owner: 'yuan', fort: 1 },
    { id: 'liyang', name: 'Liyang', zh: '黎陽', lon: 115.3, lat: 36.05, size: 1, kind: 'city', role: 'barracks', owner: 'yuan', fort: 2 },
    { id: 'yangwu', name: 'Yangwu', zh: '陽武', lon: 113.3, lat: 35.2, size: 2, kind: 'camp', role: 'camp', owner: 'yuan', fort: 3 },
    { id: 'wuchao', name: 'Wuchao', zh: '烏巢', lon: 114.05, lat: 35.75, size: 1, kind: 'camp', role: 'granary', owner: 'yuan', fort: 1 },
    { id: 'ye', name: 'Ye', zh: '鄴', lon: 114.0, lat: 36.5, size: 3, kind: 'city', role: 'metro', owner: 'yuan', fort: 4 },
  ],
  // Locked roads are shut to Cao Cao and open to Yuan Shao's own armies (see the notes at the top).
  // The story opens them in order: Baima with Guan Yu's ride (`baima_over`), Liyang over the river after Yan Ford
  // (`ford_over`), Runan when Liu Bei comes to lead the rebels (`runan_open`), Wuchao with Xu You, and Yuan Shao's
  // camp and the north with the grain (`camp_open`).
  roads: [
    ['xuchang', 'guandu'], ['xuchang', 'runan', { lock: 'runan_open', by: 'runan' }],
    ['guandu', 'yanjin'], ['yanjin', 'baima', { lock: 'baima_over', by: 'yuan' }],
    ['baima', 'liyang', { lock: 'ford_over', by: 'yuan' }], ['liyang', 'ye', { lock: 'camp_open', by: 'yuan' }],
    ['guandu', 'yangwu', { lock: 'camp_open', by: 'yuan' }],
    ['yangwu', 'ye', { lock: 'camp_open', by: 'yuan' }], ['yangwu', 'wuchao', { lock: 'camp_open', by: 'yuan' }],
    ['guandu', 'wuchao', { lock: 'wuchao_known', by: 'yuan' }],
  ],

  // Dialogue-only speakers.
  npcs: [
    who('xiandi'), who('dongcheng'), who('miheng'), who('kongrong'),
    { id: 'caoang', name: 'Cao Ang', zh: '曹昂', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: false } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4).
  onMemory: {
    // Hulao taught Guan Yu what Cao Cao's wine tastes like (the line itself comes at Baima: event `baima_wine`)
    wine_warm: { effects: [{ loyalty: ['guanyu', 10] }] },
    ang_lives: { line: ['caoang', 'Father, Yuan Shao has ten men to each of ours. Then each of ours must be worth ten. I will start with mine.'] },
    dianwei_lives: { line: ['dianwei', 'The tent door is kept, my lord. Yuan Shao may send ten thousand men. They will have to come one at a time.'] },
    xuande_honoured: { line: ['guojia', 'Liu Bei ate at your table a whole winter, my lord, and now he eats at Yuan Shao\'s. He will remember both tables.'] },
  },

  officers: [
    // The camp at Guandu
    { id: 'caocao', faction: 'wei', city: 'guandu', lv: 18 },
    { id: 'xiahoudun', faction: 'wei', city: 'guandu', lv: 17, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'My eye was a gift from my parents, and I took it back!' },
    { id: 'xuchu', faction: 'wei', city: 'guandu', lv: 17 },
    { id: 'zhangliao', faction: 'wei', city: 'guandu', lv: 17 },
    // the guest, under three conditions: he awakens when Yan Liang falls, and leaves when he hears where his brother is
    // held at 19 (`capLv`) until Baima is decided, so no drill can awaken him before Yan Liang's head does
    { id: 'guanyu', faction: 'wei', city: 'guandu', lv: 19, capLv: 19, items: ['redhare', 'greendragon'] },
    { id: 'xuhuang', faction: 'wei', city: 'guandu', lv: 16 },
    { id: 'xiahouyuan', faction: 'wei', city: 'guandu', lv: 16 },
    { id: 'caohong', faction: 'wei', city: 'guandu', lv: 15, name: 'Cao Hong', zh: '曹洪', war: 78, lead: 72, int: 42, troops: ['cavalry', 'shield'], special: { name: 'Loyal Steed', zh: '獻馬救主', kind: 'stampede', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: false }, quote: 'The realm can do without Cao Hong, but not without you, my lord!' },
    { id: 'guojia', faction: 'wei', city: 'guandu', lv: 15 },
    { id: 'xunyou', faction: 'wei', city: 'guandu', lv: 14, name: 'Xun You', zh: '荀攸', war: 34, lead: 76, int: 93, troops: ['archer', 'shield'], special: { name: 'Twelve Stratagems', zh: '奇策十二', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'A plan that must be explained twice is a bad plan.' },
    // Yan Ford: Yu Jin and Yue Jin hold the crossing
    { id: 'yujin', faction: 'wei', city: 'yanjin', lv: 15, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    { id: 'yuejin', faction: 'wei', city: 'yanjin', lv: 14 },
    // Xuchang: Xun Yu keeps the capital and the Emperor; Cao Ren watches the south road
    { id: 'xunyu', faction: 'wei', city: 'xuchang', lv: 14 },
    { id: 'caoren', faction: 'wei', city: 'xuchang', lv: 16 },
    { id: 'chengyu', faction: 'wei', city: 'xuchang', lv: 13, name: 'Cheng Yu', zh: '程昱', war: 50, lead: 70, int: 88, troops: ['archer', 'shield'], special: { name: 'Ten Ambushes', zh: '十面埋伏', kind: 'arrows', power: 1.1 }, look: { body: 'old', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#a8a8a0', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Ten ambushes await the reckless.' },
    { id: 'lidian', faction: 'wei', city: 'xuchang', lv: 14, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: "Scholar's Ambush", zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I sense an ambush. Proceed with care.' },
    { id: 'manchong', faction: 'wei', city: 'xuchang', lv: 12, name: 'Man Chong', zh: '滿寵', war: 62, lead: 76, int: 80, troops: ['shield', 'archer'], special: { name: 'Unbending Law', zh: '法不阿貴', kind: 'rally', power: 0.95 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'The law does not ask whose son you are.' },
    // Zhang Xiu and Jia Xu come over in week 3 (event `xiu_comes`)
    { id: 'zhangxiu', faction: null, status: 'reserve', city: 'xuchang', lv: 14 },
    { id: 'jiaxu', faction: null, status: 'reserve', city: 'xuchang', lv: 14 },
    // Liu Ye and his thunder carts come with the long stand (event `thunder_carts`)
    { id: 'liuye', faction: null, status: 'reserve', city: 'guandu', lv: 12, name: 'Liu Ye', zh: '劉曄', war: 30, lead: 62, int: 88, troops: ['archer', 'shield'], special: { name: 'Thunder Carts', zh: '霹靂車', kind: 'fire', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#1a1410', beard: 'short', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Give me timber, rope and ten days. The towers will come down.' },
    // Only if chapter 3 remembers him alive (`dianwei_lives`): he keeps the tent door, and is the one who finds Xu You at it.
    { id: 'dianwei', faction: null, status: 'reserve', city: 'guandu', lv: 17 },

    // Yuan Shao's great camp at Yangwu. Everyone in it holds; his generals in the field do the fighting.
    { id: 'yuanshao', faction: 'yuan', city: 'yangwu', lv: 18, hold: true, items: ['goldenarmor'] },
    { id: 'jushou', faction: 'yuan', city: 'yangwu', lv: 14, hold: true, steadfast: true },
    { id: 'guotu', faction: 'yuan', city: 'yangwu', lv: 11, hold: true, name: 'Guo Tu', zh: '郭圖', war: 30, lead: 52, int: 76, troops: ['archer', 'shield'], special: { name: 'Whispered Slander', zh: '讒言構陷', kind: 'lightning', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', ...YUAN, helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My lord, a general who loses is always somebody else\'s fault.' },
    { id: 'fengji', faction: 'yuan', city: 'yangwu', lv: 11, hold: true, name: 'Feng Ji', zh: '逢紀', war: 32, lead: 58, int: 78, troops: ['archer', 'shield'], special: { name: 'Rival Counsel', zh: '爭功之策', kind: 'arrows', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...YUAN, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Two plans are better than one, if the other one is mine.' },
    { id: 'xuyou', faction: 'yuan', city: 'yangwu', lv: 12, hold: true, name: 'Xu You', zh: '許攸', war: 28, lead: 50, int: 84, troops: ['archer', 'shield'], special: { name: 'Barefoot Counsel', zh: '跣足獻策', kind: 'tornado', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', ...YUAN, helm: 'scholar', hair: '#3a3028', beard: 'goatee', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'I have known Cao Mengde since we were boys. I know where he keeps his fears.' },
    { id: 'zhanghe', faction: 'yuan', city: 'yangwu', lv: 18 },
    { id: 'gaolan', faction: 'yuan', city: 'yangwu', lv: 16 },
    { id: 'gaogan', faction: 'yuan', city: 'yangwu', lv: 15 },
    { id: 'yuanshang', faction: 'yuan', city: 'yangwu', lv: 14 },
    { id: 'hanmeng', faction: 'yuan', city: 'yangwu', lv: 15, name: 'Han Meng', zh: '韓猛', war: 80, lead: 62, int: 30, troops: ['cavalry', 'spear'], special: { name: 'Headlong Charge', zh: '輕敵猛進', kind: 'stampede', power: 0.95 }, look: { body: 'male', skin: '#c89068', ...YUAN, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Brave men do not count the enemy.' },
    { id: 'jiangqi', faction: 'yuan', city: 'yangwu', lv: 14, name: 'Jiang Qi', zh: '蔣奇', war: 74, lead: 68, int: 52, troops: ['cavalry', 'archer'], special: { name: 'Riders for Wuchao', zh: '馳援烏巢', kind: 'pierce', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...YUAN, helm: 'plume', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#6b4a2e', cape: false }, quote: 'Light horse, with me. We ride all night.' },
    // the grain, and the man set over it
    { id: 'chunyuqiong', faction: 'yuan', city: 'wuchao', lv: 13, hold: true, name: 'Chunyu Qiong', zh: '淳于瓊', war: 70, lead: 64, int: 48, troops: ['spear', 'archer'], special: { name: 'Colonel of the Western Garden', zh: '西園校尉', kind: 'sweep', power: 0.9 }, look: { body: 'large', skin: '#c89068', ...YUAN, helm: 'horned', hair: '#2a2018', beard: 'full', weapon: 'glaive', mount: 'horse', horse: '#5a3a22', cape: false }, quote: 'Nobody comes this far behind the lines. Pour another.' },
    // the van: Yan Liang over the river at Baima, Wen Chou behind him at Liyang
    { id: 'yanliang', faction: 'yuan', city: 'baima', lv: 17, hold: true },
    { id: 'wenchou', faction: 'yuan', city: 'liyang', lv: 17 },
    { id: 'yuantan', faction: 'yuan', city: 'liyang', lv: 13 },
    // Ye: Shen Pei keeps the capital
    { id: 'shenpei', faction: 'yuan', city: 'ye', lv: 14, hold: true },
    // in chains in Ye, for advising against the war
    { id: 'tianfeng', faction: null, status: 'reserve', city: 'ye', lv: 14 },

    // Runan: Gong Du's rebels, and Liu Bei when he comes to them
    { id: 'gongdu', faction: 'runan', city: 'runan', lv: 12 },
    // `elusive`: beaten in the field he always gets back to Runan, and when Runan falls he is gone south (runan_liubei_gone),
    // never a prisoner: the next chapters need him free
    { id: 'liubei', faction: null, status: 'reserve', city: 'runan', lv: 17, elusive: true },
  ],

  // Guan Yu rides Red Hare and carries the Green Dragon: both go with him. Yuan Shao wears his golden armour.
  // Cao Cao's own copy of Sun Tzu is in the archives of Xuchang (search the city).
  items: ['redhare', 'greendragon', 'goldenarmor', 'artofwar'],
  treasury: [],

  objectives: {
    text: 'Hold Guandu against Yuan Shao, keep the army fed, burn his grain, and take his camp at Yangwu before the end of week 30.',
    win: [
      { type: 'flag', flag: 'wuchao_burned', text: 'Burn the grain at Wuchao' },
      { type: 'capture', city: 'yangwu', text: 'Take Yuan Shao\'s camp at Yangwu' },
      { type: 'flag', flag: 'letters_done', text: 'Decide what is done with the letters' },
    ],
    lose: [
      { type: 'flag', flag: 'guandu_lost', city: 'guandu', short: 'Guandu stays in Yuan Shao\'s hands for two weeks', text: 'Guandu has been in Yuan Shao\'s hands for two weeks. Nothing now stands between him and the Emperor in Xuchang.' },
      { type: 'lose_city', city: 'xuchang', text: 'Xuchang has fallen, and the Emperor with it. The army at Guandu has nothing left to defend.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken. Yuan Shao rides into Xuchang, and the north and the centre are his.' },
      { type: 'hungry', weeks: 3, text: 'Three weeks without grain. The army melts away in the night, company by company, and Guandu is left to the crows.' },
      // Winter: week 30. Burning Wuchao starts a week in which the road to Yangwu is still shut, and the limit does
      // not count through it: the camp has until week 30, or three weeks from the day its line breaks if that is later.
      { type: 'deadline', week: 30, unless: 'wuchao_burned', text: 'Winter comes, and Yuan Shao\'s camp still stands. His grain outlasts Cao Cao\'s, as everyone said it would.' },
      { type: 'deadline', after: 'camp_open', weeks: 3, week: 30, text: 'Winter comes, and Yuan Shao\'s camp still stands. His grain outlasts Cao Cao\'s, as everyone said it would.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY (measured: docs/HANDOFF.md).
  difficulty: {
    normal: { enemyPower: 1.7, enemyRecruit: 1.4 },
    hard: { enemyPower: 1.75, enemyRecruit: 1.5 },
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { choice: { letters: 0, seal: 0 } }, text: 'Wuchao burns, and the great camp breaks. Cao Cao lets Guan Yu go home to his brother, and burns his own officers\' letters unread. The north learns two things about him in one year, and neither is what Chen Lin wrote.' },
      { when: { choice: { letters: 0 } }, text: 'Wuchao burns, and the great camp breaks. In Yuan Shao\'s tent Cao Cao finds letters from his own officers, and burns them unread. When Yuan Shao was strong, he says, even I was not sure of myself.' },
      { when: { choice: { letters: 1 } }, text: 'Wuchao burns, and the great camp breaks. Cao Cao reads every letter in Yuan Shao\'s tent, and says nothing about them, then or ever. His officers serve him very carefully from that year on.' },
      'Wuchao burns, and the great camp breaks. Yuan Shao crosses the river with eight hundred riders. In Ye, Tian Feng hears the news in his cell, and knows what it means for him.',
    ],
    defeat: 'Yuan Shao comes south over the river with his whole host, and the Han passes from one great family to another. History loses the man who would have united the north.',
    teaser: 'Seven years on, the north is Cao Cao\'s. Guo Jia dies on the march home from the frontier. In the south, a man in a thatched cottage is visited three times. Listen to the next chapter: Battle of Chibi.',
  },

  events: [
    // 1. Opening: the proclamation, the council, and the guest's three conditions.
    // The year before (novel chapters 20 to 25): the hunt at Xutian, green plums and warm wine, the letter in the belt, and the
    // hill outside Xiapi. The one choice is what Cao Cao makes of a pair of chopsticks; `plum_seen` is remembered at Changban.
    {
      id: 'hunt', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'garden', lines: ['199. Cao Cao takes the Emperor hunting at Xutian, with a hundred thousand men to watch.'] },
        { do: 'dialogue', scene: 'garden', where: { zh: '許田', en: 'The hunt at Xutian' }, lines: [
          ['narrator', 'A stag breaks out of the thorns. The Emperor shoots at it three times, and misses it three times.'],
          ['xiandi', 'You try, Duke Cao.'],
          ['narrator', 'Cao Cao asks for the Emperor\'s own bow, and one of his gold arrows. The stag goes down with it in its back.'],
          ['narrator', 'The army sees a gold arrow, and shouts for the Emperor. Cao Cao rides out in front of him, and takes the cheer himself.'],
          ['guanyu', 'He is standing in front of the Son of Heaven. Brother. Give me leave.', { mood: 'angry' }],
          ['liubei', 'You could reach him. You could not reach him without hitting the Emperor. Put it down, Yunchang.'],
          ['narrator', 'Cao Cao hangs the bow on his own saddle, and forgets to give it back.'],
        ] },
        { do: 'dialogue', scene: 'garden', where: { zh: '青梅亭', en: 'The plum arbour, Xuchang' }, lines: [
          ['narrator', 'Liu Bei has taken up vegetables. Cao Cao sends for him one afternoon, away from his cabbages.'],
          ['caocao', 'The plums are green, and the wine is warm. You have been about the world, Xuande. Tell me who its heroes are.'],
          ['liubei', 'Yuan Shu, of Huainan? He has men, and grain.'],
          ['caocao', 'Dry bones. I shall have him in a box by winter.'],
          ['liubei', 'Yuan Shao, then. Liu Biao. Sun Ce. ...Liu Zhang, in the west?'],
          ['caocao', 'One plans and cannot decide. One has a name and nothing under it. One has his father\'s. And the last guards a door until it opens.', { mood: 'wry' }],
          ['liubei', 'Then I do not know who is left.'],
          ['caocao', 'There are only two heroes in the world. There is you. And there is me.', { mood: 'grave' }],
          ['narrator', 'Liu Bei drops his chopsticks. In the same breath there is a great clap of thunder.'],
          ['liubei', '...What a noise! It quite frightened me.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'plum', kind: 'reaction', scene: 'garden',
          prompt: 'A man who has fought Lu Bu is under the table looking for his chopsticks. What does Cao Cao make of it?',
          options: [
            { label: 'Laugh at him', zh: '笑', history: true, counsel: ['caocao', 'Afraid of thunder! Even a hero? Well, well. Pour him another.'],
              effects: [{ flag: 'plum_laughed' }, { annal: 'Over green plums and warm wine, Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei blamed the thunder.' }] },
            { label: 'See it, and say nothing', zh: '察', counsel: ['caocao', 'He dropped them BEFORE the thunder. ...I do not think that I have been so happy in ten years. Pour him another.'],
              effects: [{ flag: 'plum_noticed' }, { remember: 'plum_seen' }, { rep: { virtue: 1 } }, { annal: 'Over green plums, Liu Bei dropped his chopsticks a moment before the thunder. Cao Cao saw it, and let him finish his wine.' }] },
          ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '許昌', en: 'Xuchang' }, lines: [
          ['liubei', 'Yuan Shu is going north to his cousin with the Seal. Lend me fifty thousand men, and I will stop him on the road.'],
          ['narrator', 'He has it signed by noon, and is through the gate by one. Guan Yu asks him what the hurry is.'],
          ['liubei', 'I was a bird in a cage, and a fish in a net. Ride.'],
          ['guojia', 'Who let him go? My lord! That was a dragon, and you have put him back in the sea!', { mood: 'angry' }],
          ['caocao', '...He took his cabbages up first. I ought to have thought of that.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'girdle', trigger: 'start',
      actions: [
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌宮', en: 'The palace, Xuchang' }, lines: [
          ['narrator', 'The new year. A servant has been caught with another man\'s concubine, and has something to sell for his life. It is a list.'],
          ['caocao', 'A belt, with a letter sewn in it, in the Emperor\'s blood. Dong Cheng, and five more. And the seventh is Liu Bei.', { mood: 'grave' }],
          ['dongcheng', 'There were to be ten of us. You will have to go on being afraid of the other three.', { mood: 'angry' }],
          ['narrator', 'Seven hundred people are killed for it, in one day. That leaves the Lady Dong, who is with the Emperor, and is five months gone.'],
          ['xiandi', 'Let it be born first. Then do as you like. We ask you, Duke Cao. We have never asked you for anything.', { mood: 'grief' }],
          ['caocao', 'So that it can grow up, and avenge its mother?', { mood: 'grave' }],
          ['narrator', 'He gives her a silk cord instead of a sword, and thinks that this is a kindness. Xun Yu stands by the door, and does not speak.'],
        ] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '下邳城外土山', en: 'A bare hill outside Xiapi' }, lines: [
          ['narrator', 'Then he goes after the seventh. Liu Bei is beaten in a night, and runs north alone. Guan Yu is on a hill, with the ladies cut off below.'],
          ['zhangliao', 'I have not come to fight you, Yunchang. I have come to sit down.'],
          ['guanyu', 'Then you have come to talk me round. I look on death as going home. Go back down the hill.'],
          ['zhangliao', 'You swore to die on the same day as him, and he is not dead. Who looks after his wives tomorrow? You had not thought of that.'],
          ['guanyu', '...I have three conditions. I surrender to the Han, and not to Cao Cao. No one goes near the ladies\' door.', { mood: 'grave' }],
          ['guanyu', 'And when I learn where my brother is, I go to him, if it is a thousand li or ten thousand.', { mood: 'grave' }],
          ['caocao', 'I AM the Han, so he may have the first. The second is only manners. But the third! What should I be feeding him for?'],
          ['zhangliao', 'Liu Bei was kind to him, my lord. Nothing more than that. You could be kinder.'],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '許昌', en: 'Xuchang' }, lines: [
          ['narrator', 'A feast every third day. Gold, silk, and ten girls, whom he sends in to wait on the ladies. He thanks Cao Cao for none of it.'],
          ['caocao', 'Your horse is thin, Yunchang. Do you know this one?'],
          ['guanyu', 'Lu Bu\'s! ...I thank you, my lord. I thank you with all my heart.'],
          ['caocao', 'Twice! You never bowed to me once for the girls. Is a horse worth more than a person?'],
          ['guanyu', 'He does a thousand li in a day. When I hear where my brother is, I could be with him by evening.'],
          ['caocao', '...Ah.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '200, spring. Yuan Shao holds four provinces north of the Yellow River, and has never lost a battle he chose to fight.',
          'He comes south with a hundred thousand men. Cao Cao waits for him at Guandu, on the canal before Xuchang, with a fraction of that.',
          'Before the army, a proclamation crosses the river. Chen Lin wrote it, and it lists every wrong Cao Cao has done.',
        ] },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'Cao Cao is in bed with his old headache when the proclamation is brought. He reads it through, and then sits up.'],
          ['caocao', 'He has my grandfather, and my father, and every grave I ever opened. Who wrote this?'],
          ['xunyou', 'Chen Lin, my lord. Yuan Shao\'s secretary.'],
          ['caocao', 'My head has stopped aching. A man who writes like this deserves better than Yuan Shao. Remember the name.'],
          ['guojia', 'Yuan Shao is slow to decide and quick to doubt. He has ten plans and trusts none. We have one, and we will keep it.'],
          ['caocao', 'Then the plan is this. Yan Liang has crossed at Baima. We meet him there before he is joined.'],
        ] },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'A guest stands apart from the officers: Guan Yu, taken at Xiapi when Liu Bei was driven out of Xu, and treated by Cao Cao as a lord.'],
          ['guanyu', 'Lord Cao. I repeat my three conditions. I surrender to the Han, and not to you. My brother\'s wives are kept with honour.'],
          ['guanyu', 'And on the day I learn where Liu Bei is, I go to him, however far.'],
          ['caocao', 'I remember them, Yunchang. Ride with me until that day. I mean to make it a long way off.'],
        ] },
        { do: 'objective', text: 'Yan Liang has taken Baima. Gather the army at Guandu: the march on Baima starts next week.' },
        { do: 'toast', text: '<b>New: grain.</b> The army lives on Xun Yu\'s weekly convoys from Xuchang. Three weeks with empty granaries and it breaks.' },
      ],
    },
    // The proclamation reads the record of the earlier chapters.
    {
      id: 'proclamation_xu', trigger: 'start', when: { memory: 'xu_unanswered' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['xunyou', 'He writes of Xu province, my lord: the river that would not run for the dead. Nobody who was there will argue with him.'],
      ] }],
    },
    {
      id: 'proclamation_warned', trigger: 'start', when: { memory: 'warned_xiapi' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['guojia', 'He says Xiapi was drowned. He leaves out the three days of warning. Half of Xu knows he left it out.'],
      ] }],
    },
    {
      id: 'proclamation_boshe', trigger: 'start', when: { memory: 'boshe_regret' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['caocao', 'Lü Boshe is in it, of course. I have answered for that one before my officers. Chen Lin may have it twice.'],
      ] }],
    },

    // 2. Baima: Yan Liang cuts down two officers, and Guan Yu rides out (week 2). Guan Yu awakens when Yan Liang falls.
    {
      id: 'baima_call', trigger: 'week', when: { weekGte: 2, notFlag: 'baima_over', serves: { guanyu: 'wei', yanliang: 'yuan' } },
      actions: [
        { do: 'dialogue', place: 'baima', lines: [
          ['narrator', 'Before Baima, Yan Liang sits his horse under a parasol and calls for Cao Cao\'s best. Two officers ride out. Neither comes back.'],
          ['xuhuang', 'He took my axe on his blade and sent me home without it, my lord. I have never felt an arm like that.'],
          ['caocao', 'Is there no one in this army who can face him?'],
          ['chengyu', 'There is one, my lord. He has been waiting all spring to repay your kindness and be free of it.'],
          ['guanyu', 'I will go. I have seen him. He looks like a man selling his own head.'],
        ] },
        { do: 'flag', set: 'baima_fight' },
        BAIMA_FIGHT,
      ],
    },
    // If either man is gone before the ride (or the ride cannot be fought), the story moves on without it.
    {
      id: 'baima_skip', trigger: 'week', when: { weekGte: 2, notFlag: 'baima_over', any: [{ notServes: { guanyu: 'wei' } }, { notServes: { yanliang: 'yuan' } }, { weekGte: 5 }] },
      actions: [{ do: 'unflag', set: 'baima_fight' }, { do: 'flag', set: 'baima_over' }, { do: 'level', officer: 'guanyu', free: true }],
    },
    // A story battle that was lost to a reload starts again with the week.
    { id: 'baima_again', trigger: 'week', once: false, when: { flag: 'baima_fight' }, actions: [BAIMA_FIGHT] },
    {
      id: 'baima_words', trigger: 'battle_start', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'Guan Yu puts Red Hare at the host of Hebei, and the host opens in front of him, because no one there knows who he is.'],
          ['yanliang', 'One rider? Let him come. Yan Liang will hear his name before he dies.'],
          ['guanyu', 'You will not have time.'],
        ] },
      ],
    },
    {
      id: 'baima_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [
        { do: 'battle', hero: TEN_THOUSAND, fate: 'slain', loseFate: 'fled', title: 'A Head Among Ten Thousand', titleZh: '萬軍取首', music: 'duel',
          note: '<b>Ride for Yan Liang.</b> His host stands between you and him. When Guan Yu is hurt, watch what he does.' },
      ],
    },
    {
      id: 'baima_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', winner: 'guanyu' },
      actions: [
        { do: 'flag', set: 'guanyu_awake' },
        { do: 'level', officer: 'guanyu', to: 20 },
        { do: 'owner', city: 'baima', faction: 'player' },
        { do: 'dialogue', place: 'baima', lines: [
          ['narrator', 'One stroke, among ten thousand men. Guan Yu rides back through them with Yan Liang\'s head at his saddle, and no one stops him.'],
          ['caocao', 'General, you are not a man. You are a god of war.'],
          ['guanyu', 'My sworn brother Zhang Fei could do it better. He could take a head from the middle of a million men.'],
          ['caocao', 'Write that in your collars, all of you: if ever you meet Zhang Fei, do not take him lightly.'],
        ] },
        { do: 'effects', list: [{ deed: ['guanyu', 'Took Yan Liang\'s head from the middle of his army at Baima'] },
          { annal: 'At Baima, Guan Yu rode through the host of Hebei and took the head of Yan Liang. Cao Cao made him Marquis of Hanshou.' }] },
        { do: 'toast', text: 'Baima is yours. <b>Guan Yu has awakened</b>: an officer who reaches level 20 takes a new form, a title, and the true form of his art.' },
      ],
    },
    {
      id: 'baima_wine', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', winner: 'guanyu', memory: 'wine_warm' },
      actions: [
        { do: 'dialogue', place: 'baima', lines: [
          ['caocao', 'Bring wine. Warm, as it was at Sishui.'],
          ['guanyu', 'At Sishui the cup was still warm when I came back. This time I did not leave it long enough to cool, Lord Cao.'],
        ] },
      ],
    },
    {
      id: 'baima_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', loser: 'guanyu' },
      actions: [
        { do: 'dialogue', place: 'yanjin', lines: [
          ['narrator', 'The host closes behind Guan Yu before he reaches the parasol. He cuts his way back out, and Yan Liang keeps Baima.'],
          ['guanyu', 'I owe Lord Cao a head. The debt stands. I will pay it on the next field.'],
        ] },
        { do: 'toast', text: 'Yan Liang still holds Baima. Take it, and him, by force.' },
      ],
    },
    {
      id: 'baima_after', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [
        { do: 'unflag', set: 'baima_fight' },
        { do: 'flag', set: 'baima_over' },
        { do: 'level', officer: 'guanyu', free: true }, // won or lost, the hold on his level ends here
        { do: 'objective', text: 'Wen Chou is coming over the river from Liyang. Hold Yan Ford and Baima, and keep Guandu strong.' },
      ],
    },
    // If Yan Liang survived Baima, Guan Yu still has his debt: he awakens the day he beats Yan Liang on any field.
    {
      id: 'yanliang_late', trigger: 'battle_end', when: { flag: 'baima_over', notFlag: 'guanyu_awake', winner: 'guanyu', loser: 'yanliang' },
      actions: [
        { do: 'flag', set: 'guanyu_awake' },
        { do: 'level', officer: 'guanyu', to: 20 },
        { do: 'dialogue', lines: [['guanyu', 'The head I owed. Lord Cao, the debt is paid.']] },
      ],
    },

    // 3. Zhang Xiu and Jia Xu come over (week 3). Jia Xu says why; Wancheng is remembered.
    {
      id: 'xiu_comes', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here' },
      actions: [
        { do: 'flag', set: 'xiu_here' },
        { do: 'join', officer: 'zhangxiu', faction: 'player', city: 'xuchang', troops: 0.8 },
        { do: 'join', officer: 'jiaxu', faction: 'player', city: 'xuchang', troops: 0.8 },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'Yuan Shao sent envoys to Zhang Xiu with gold and a title. Jia Xu sent them home, and brought his master south instead.'],
          ['zhangxiu', 'Yuan Shao is strong, and Lord Cao is weak. Wenhe says that is the reason to come here. I hope he is right.'],
          ['jiaxu', 'A strong lord needs us little and thanks us less. A weak one values every spear. And Lord Cao wants the realm to see him forgive.'],
          ['jiaxu', 'Who better to forgive, my lord, than the man who once nearly killed you?'],
          ['caocao', 'Wenhe. You will make my name trusted in the realm. Sit by me.'],
        ] },
        { do: 'toast', text: '<b>Zhang Xiu</b> and <b>Jia Xu</b> have joined you at Xuchang.' },
      ],
    },
    {
      id: 'xiu_door', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', memory: 'xiu_door_open' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['jiaxu', 'My lord kept my letter after Wancheng, and answered it. A door kept oiled is easy to walk through.'],
      ] }],
    },
    {
      id: 'xiu_son', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', notMemory: 'ang_lives' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['zhangxiu', 'Lord Cao. At Wancheng my men killed your son. I will not pretend it was someone else.'],
        ['caocao', 'I know what Wancheng cost me, General. This year I need generals more than I need a grave to visit.'],
      ] }],
    },
    {
      id: 'xiu_ang', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', memory: 'ang_lives' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['caoang', 'General Zhang. The last time we met, you were chasing me to a river.'],
        ['zhangxiu', 'And you outran me. I find I am glad of it.'],
      ] }],
    },

    // 3b. A drummer (novel chapter 23): Jia Xu wants somebody to talk Liu Biao round, and Kong Rong knows just the man.
    {
      id: 'drummer', trigger: 'week', when: { since: { xiu_here: 1 }, notFlag: 'drum_done' },
      actions: [
        { do: 'flag', set: 'drum_done' },
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌相府', en: 'The Chancellor\'s hall, Xuchang' }, lines: [
          ['jiaxu', 'That leaves Liu Biao at our back, my lord. He likes a famous writer. Send him one.'],
          ['kongrong', 'Mi Heng, my lord. He is twenty-four, and has read everything. He has not yet met anybody whom he agrees with.'],
          ['narrator', 'Nobody offers Mi Heng a chair. He looks at the ceiling, and all round the hall.'],
          ['miheng', 'What a big place it is. And not a soul in it.', { mood: 'grave' }],
          ['caocao', 'I have Xun Yu in it, and Guo Jia, and Zhang Liao, and Xu Chu.'],
          ['miheng', 'Xun Yu has a nice sad face. Send him to funerals. Xu Chu could mind cows, if they were quiet ones.', { mood: 'wry' }],
          ['caocao', 'And what can YOU do?', { mood: 'angry' }],
          ['miheng', 'Everything. I do not expect that you will need it.'],
          ['caocao', 'I am short of a drummer. There is a dinner tomorrow.', { mood: 'wry' }],
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌相府', en: 'The next evening' }, lines: [
          ['narrator', 'He comes in his old coat. A steward says that drummers have to change. So he changes there, in front of all the guests, and takes his time.'],
          ['caocao', 'Have you no shame, in my hall?', { mood: 'angry' }],
          ['miheng', 'I am showing them something clean. I thought that they might like to see it once.', { mood: 'grave' }],
          ['narrator', 'Then he plays. It is about a man who is owed something, and will not be paid. Half the hall are in tears, and could not say why.'],
          ['caocao', 'I meant to shame him. It appears to have gone the other way.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'drummer', kind: 'reaction', scene: 'moon',
          prompt: 'Zhang Liao has his hand on his sword. The whole hall is waiting to see what Cao Cao will do.',
          options: [
            { label: 'Send him to Liu Biao', zh: '遣', history: true, counsel: ['xunyu', 'Liu Biao is proud of his patience, my lord. I should like to know how much of it there is.'],
              effects: [{ flag: 'drum_sent' }, { rep: { dread: 1 } }, { annal: 'Cao Cao sent Mi Heng to Liu Biao, who sent him on to Huang Zu, who killed him over dinner. Nobody else had wanted to be the one.' }] },
            { label: 'Give him the drum, and a coat', zh: '釋', counsel: ['kongrong', 'He will say something dreadful about the coat, my lord. He will wear it, though.'],
              effects: [{ flag: 'drum_freed' }, { rep: { virtue: 2 } }, { annal: 'Mi Heng called Cao Cao\'s hall empty, to his face. Cao Cao gave him the drum, and a warm coat, and let him go home.' }] },
          ] },
      ],
    },

    // 4. Yan Ford: Xun You's bait, and Wen Chou (week 4 or later).
    {
      id: 'ford_bait', trigger: 'week', when: { weekGte: 4, flag: 'baima_over', notFlag: 'ford_over', serves: { wenchou: 'yuan' } },
      actions: [
        { do: 'dialogue', place: 'yanjin', lines: [
          ['narrator', 'Wen Chou crosses at Yan Ford with five thousand riders. Liu Bei rides in his rear guard, with Yuan Shao\'s leave.'],
          ['caocao', 'Baima cannot be held. Its people go west along the river with us, and the carts go in front.'],
          ['xunyou', 'Put the carts behind, my lord. On the road, where his riders will find them first.'],
        ] },
        { do: 'choice', id: 'bait', kind: 'decision', place: 'yanjin',
          prompt: 'Wen Chou\'s riders are close behind the baggage. What does Cao Cao do with the carts?',
          options: [
            { label: 'Leave them on the road', zh: '餌', history: true, counsel: ['xunyou', 'Leave the carts, and the horses, and unsaddle ours. Men who stop to loot are no longer an army.'],
              effects: [{ flag: 'bait_left' }, { annal: 'At Yan Ford, Cao Cao left his baggage on the road, and Wen Chou\'s riders broke ranks to loot it.' }],
              actions: [{ do: 'supply', food: -40 }, { do: 'toast', text: 'The carts are left on the road: 40 food lost. Wen Chou\'s men will stop for them.' }] },
            { label: 'Guard the baggage', zh: '守', counsel: ['yujin', 'Close up around the carts, my lord. A column that throws away its grain in spring is hungry in summer.'],
              effects: [{ flag: 'bait_kept' }, { annal: 'At Yan Ford, Cao Cao closed his ranks around the baggage and met Wen Chou in good order.' }] },
          ] },
        { do: 'flag', set: 'ford_fight' },
        FORD_FIGHT,
      ],
    },
    { id: 'ford_again', trigger: 'week', once: false, when: { flag: 'ford_fight' }, actions: [FORD_FIGHT] },
    {
      id: 'ford_skip', trigger: 'week', when: { weekGte: 4, notFlag: 'ford_over', any: [{ notServes: { wenchou: 'yuan' } }, { weekGte: 8 }] },
      actions: [{ do: 'unflag', set: 'ford_fight' }, { do: 'flag', set: 'ford_over' }],
    },
    {
      id: 'ford_words', trigger: 'battle_start', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight' },
      actions: [
        { do: 'dialogue', lines: [
          ['wenchou', 'Yan Liang was my brother in arms. Where is the red-faced one who took him?'],
          ['caocao', 'Hold here. Let them come to us.'],
        ] },
      ],
    },
    {
      id: 'ford_looted', trigger: 'battle_start', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', choice: { bait: 0 } },
      actions: [{ do: 'dialogue', lines: [
        ['narrator', 'The riders of Hebei reach the carts, and the carts are full. Ranks open. Men get down from their horses.'],
        ['caocao', 'Now. Mount, and go.'],
      ] }],
    },
    {
      id: 'ford_battle', trigger: 'battle_start', once: false, when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', choice: { bait: 0 } },
      actions: [{ do: 'battle', boss: HEBEI_PRIDE, foePower: 0.7, fate: 'slain', loseFate: 'fled', place: 'river', title: 'The Bait at Yan Ford', titleZh: '延津之餌',
        note: '<b>The bait.</b> Wen Chou\'s riders have broken ranks to loot the carts. Half beaten, he rallies them: finish it.' }],
    },
    {
      id: 'ford_battle_kept', trigger: 'battle_start', once: false, when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', choice: { bait: 1 } },
      actions: [{ do: 'battle', boss: HEBEI_PRIDE, fate: 'slain', loseFate: 'fled', place: 'river', title: 'Wen Chou at Yan Ford', titleZh: '延津之戰',
        note: '<b>Wen Chou.</b> His riders come on in good order against yours. Half beaten, he rallies: keep some strength back.' }],
    },
    {
      id: 'ford_won', trigger: 'battle_end', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', winner: 'caocao' },
      actions: [
        { do: 'dialogue', place: 'yanjin', lines: [
          ['narrator', 'Wen Chou falls at the ford among his own looters. In one month Yuan Shao has lost the two most famous blades in Hebei.'],
          ['narrator', 'A prisoner says that a man with long arms and long ears rode in the rear guard, and got away north.'],
        ] },
        { do: 'effects', list: [{ annal: 'Wen Chou fell at Yan Ford. Yuan Shao had lost both his great generals in a single month.' }] },
      ],
    },
    {
      id: 'ford_lost', trigger: 'battle_end', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', loser: 'caocao' },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'Wen Chou\'s riders drive Cao Cao off the ford road. He comes back to Guandu with the dust of Hebei on his armour.'],
          ['caocao', 'Let him have the road. Roads do not feed horses. We will see who is hungry first.'],
        ] },
      ],
    },
    {
      id: 'ford_after', trigger: 'battle_end', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight' },
      actions: [
        { do: 'unflag', set: 'ford_fight' },
        { do: 'flag', set: 'ford_over' },
        { do: 'objective', text: 'Yuan Shao is bringing his whole host to Yangwu. Hold Guandu and Yan Ford, and watch the grain.' },
      ],
    },

    // 5. The seal on the beam: Guan Yu hears where his brother is, and goes (week 8 or later).
    {
      id: 'seal_on_beam', trigger: 'week', when: { weekGte: 8, flag: 'ford_over', serves: { guanyu: 'wei' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'A letter reaches Guan Yu from the north. Liu Bei is alive, and in Yuan Shao\'s camp.'],
          ['narrator', 'Guan Yu seals up every gift Cao Cao gave him, hangs the seal of the Marquis of Hanshou from a beam, and leaves a letter.'],
          ['guanyu', 'I have repaid Lord Cao with a head. The rest I cannot repay. I go to my brother, as I said I would.'],
          ['xiahoudun', 'He is the best blade in the realm, my lord, and he is riding to the enemy. Close the passes.'],
          ['zhangliao', 'He told you the day he came that he would go. He has kept every word to you. Let him keep this one.'],
        ] },
        { do: 'choice', id: 'seal', kind: 'decision', place: 'xuchang',
          prompt: 'Guan Yu has left his seal on the beam and ridden north. Does Cao Cao let him go?',
          options: [
            { label: 'Let him go', zh: '放', history: true, counsel: ['zhangliao', 'Each man serves his own lord, my lord. Send him a robe for the road, and the realm will talk of it for a hundred years.'],
              effects: [{ flag: 'yunchang_released' }, { remember: 'yunchang_released' }, { rep: { virtue: 4 } }, { loyalty: ['zhangliao', 5] },
                { annal: 'Cao Cao let Guan Yu go to his brother, and rode after him with a robe for the road.' }] },
            { label: 'Bar the passes', zh: '阻', counsel: ['xiahoudun', 'Write to every pass on the road north. If he is our enemy now, let him find out what that means.'],
              effects: [{ flag: 'passes_barred' }, { remember: 'passes_barred' }, { rep: { dread: 3 } }, { loyalty: ['xiahoudun', 5] },
                { annal: 'Cao Cao closed the passes against Guan Yu. He cut his way through five of them.' }],
              actions: [{ do: 'losses', in: 'xuchang', faction: 'player', troops: 0.9 }] },
          ] },
        { do: 'status', officer: 'guanyu', status: 'reserve' },
        { do: 'flag', set: 'yunchang_gone' },
      ],
    },
    {
      id: 'seal_skip', trigger: 'week', when: { weekGte: 8, flag: 'ford_over', notFlag: 'yunchang_gone', notServes: { guanyu: 'wei' } },
      actions: [{ do: 'flag', set: 'yunchang_gone' }, { do: 'flag', set: 'seal_told' }],
    },
    {
      id: 'seal_robe', trigger: 'week', when: { flag: 'yunchang_gone', notFlag: 'seal_told', choice: { seal: 0 } },
      actions: [
        { do: 'flag', set: 'seal_told' },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'Cao Cao rides after him to the bridge at Baling with a few horsemen and a brocade robe.'],
          ['guanyu', 'Forgive me if I do not get down, Lord Cao.'],
          ['narrator', 'He takes the robe on the point of his blade, puts it round his shoulders, and rides north without looking back.'],
          ['caocao', 'He is a man of honour. That is why I wanted him. That is also why I could not keep him.'],
        ] },
        { do: 'toast', text: 'Guan Yu has gone north to Liu Bei, on Red Hare, with the Green Dragon Blade.' },
      ],
    },
    {
      id: 'seal_passes', trigger: 'week', when: { flag: 'yunchang_gone', notFlag: 'seal_told', choice: { seal: 1 } },
      actions: [
        { do: 'flag', set: 'seal_told' },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'Five passes on the road north, and an officer at each who has orders to stop him. None of them does.'],
          ['narrator', 'Six of Cao Cao\'s officers die before Guan Yu reaches the Yellow River. The garrisons of the passes were drawn from Xuchang.'],
          ['caocao', 'I sent good men to stop a man I knew could not be stopped. That one is mine to carry.'],
        ] },
        { do: 'toast', text: 'Guan Yu has cut his way north through five passes. The Xuchang garrison has lost a tenth of its men.' },
      ],
    },

    // 6. Liu Bei leaves Yuan Shao for Runan, and raids toward the capital.
    {
      id: 'runan_rises', trigger: 'week', when: { flag: 'seal_told', owner: { runan: 'runan' } },
      actions: [
        { do: 'join', officer: 'liubei', faction: 'runan', city: 'runan', troops: 0.8 },
        { do: 'flag', set: 'runan_open' },
        { do: 'ai', faction: 'runan', aggression: 0.6 },
        { do: 'dialogue', place: 'runan', lines: [
          ['narrator', 'Liu Bei talks his way out of Yuan Shao\'s camp, and turns up in Runan at the head of Gong Du\'s rebels.'],
          ['liubei', 'Lord Cao is at Guandu, and Xuchang is guarded by a scholar. Brothers, the capital is two days away.'],
          ['caoren', 'Two days for him, my lord, and one for me. Give me the word and I will ride to Runan.'],
        ] },
        { do: 'toast', text: 'Liu Bei leads the rebels of Runan, and will raid Xuchang. Guard the capital, or take Runan.' },
      ],
    },
    {
      id: 'runan_falls', trigger: 'capture', when: { city: 'runan', to: 'player' },
      actions: [
        { do: 'supply', food: 40 },
        { do: 'dialogue', place: 'runan', lines: [
          ['narrator', 'Runan is taken. Its granaries are full: the rebels were not eating what they took.'],
        ] },
        { do: 'toast', text: 'Runan is yours, and 40 food from its granaries.' },
      ],
    },
    {
      id: 'runan_liubei_gone', trigger: 'capture', when: { city: 'runan', to: 'player', flag: 'runan_open', notServes: { liubei: 'player' } },
      actions: [
        { do: 'status', officer: 'liubei', status: 'reserve' },
        { do: 'dialogue', place: 'runan', lines: [
          ['narrator', 'Liu Bei is not among the prisoners. He has gone south to Liu Biao in Jing, with what is left of his men.'],
        ] },
      ],
    },
    {
      id: 'runan_letter', trigger: 'capture', when: { city: 'runan', to: 'player', memory: 'xuande_honoured' },
      actions: [{ do: 'dialogue', place: 'runan', lines: [
        ['narrator', 'On the table of the yamen is a letter addressed to Cao Cao, in a careful hand.'],
        ['liubei', 'Lord Cao. I ate at your table, and I have left your granary as I found it. That is all the thanks I can give a man I must fight.'],
      ] }],
    },

    // 7. The long stand (week 10 or later): mounds, towers, and the thunder carts.
    {
      id: 'mounds', trigger: 'week', when: { weekGte: 9, flag: 'ford_over', notFlag: 'long_stand', owner: { guandu: 'player', yangwu: 'yuan' } },
      actions: [
        { do: 'flag', set: 'long_stand' },
        { do: 'ai', faction: 'yuan', aggression: 0.85 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'Yuan Shao\'s host comes up to Guandu and builds a hill. Then another. On the hills, towers. From the towers, arrows, every day.'],
          ['narrator', 'In the Guandu camp men go about under shields held over their heads. They no longer bother to curse the archers.'],
          ['caocao', 'He means to sit on top of us until we starve. Very well. Who among you has a way to bring a hill down?'],
        ] },
        { do: 'objective', text: 'Hold Guandu. The towers on Yuan Shao\'s mounds cost the camp men every week, and his riders cut the grain carts.', hold: ['guandu'] },
        { do: 'toast', text: 'The long stand: the arrow towers cost Guandu men every week, and Yuan Shao\'s riders cut most of the convoys from Xuchang. Keep food in hand.' },
      ],
    },
    {
      id: 'arrow_towers', trigger: 'week', once: false, when: { ...CAMPS_FACE, notFlag: 'thunder_carts', owner: { guandu: 'player' } },
      actions: [{ do: 'losses', in: 'guandu', faction: 'player', troops: 0.95 }],
    },
    // The convoys from Xuchang (Xun Yu's work): the army lives on them. Yuan Shao's riders cut most of them during
    // the long stand; when his grain is gone, they come through again.
    {
      id: 'convoy', trigger: 'week', once: false, when: { notFlag: 'long_stand', owner: { xuchang: 'player', guandu: 'player' } },
      actions: [{ do: 'supply', food: CONVOY }],
    },
    {
      id: 'convoy_cut', trigger: 'week', once: false, when: { ...CAMPS_FACE, owner: { xuchang: 'player', guandu: 'player' } },
      actions: [{ do: 'supply', food: CONVOY_CUT }],
    },
    {
      id: 'convoy_again', trigger: 'week', once: false, when: { flag: 'wuchao_burned', owner: { xuchang: 'player', guandu: 'player' } },
      actions: [{ do: 'supply', food: CONVOY }],
    },
    {
      id: 'thunder_carts', trigger: 'week', when: { weekGte: 12, flag: 'long_stand', notFlag: 'carts_built' },
      actions: [
        { do: 'join', officer: 'liuye', faction: 'player', city: 'guandu', troops: 0.8 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['liuye', 'Liu Ye, my lord. A cart with an arm, a rope and a sling. It throws a stone the size of a man\'s chest, further than a bow.'],
          ['caocao', 'How many, and how soon?'],
          ['liuye', 'Enough to answer every tower, in ten days. The question is what they are built from.'],
        ] },
        { do: 'choice', id: 'carts', kind: 'decision', place: 'guandu',
          prompt: 'Liu Ye can build the thunder carts. What are they built from?',
          options: [
            { label: 'Pay for them', zh: '購', history: true, counsel: ['liuye', 'Buy timber and rope at whatever price the merchants ask, my lord. They will ask a great deal.'],
              effects: [{ flag: 'carts_built' }, { flag: 'carts_bought' }, { annal: 'Liu Ye built the thunder carts at Guandu, and the towers on Yuan Shao\'s mounds came down.' }],
              actions: [{ do: 'supply', gold: -80 }, { do: 'toast', text: 'The thunder carts cost 80 gold.' }] },
            { label: 'Strip the walls of Xuchang', zh: '拆', counsel: ['manchong', 'The gate towers of Xuchang are good seasoned timber, my lord. The capital can live behind lower walls for a season.'],
              effects: [{ flag: 'carts_built' }, { flag: 'walls_stripped' }, { annal: 'Liu Ye built the thunder carts at Guandu from the timber of Xuchang\'s gate towers.' }],
              actions: [{ do: 'fort', city: 'xuchang', add: -1 }, { do: 'toast', text: 'The walls of Xuchang are one level lower.' }] },
          ] },
        { do: 'flag', set: 'thunder_carts' },
        { do: 'losses', in: 'yangwu', troops: 0.9 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'The carts go up behind the palisade at night. At dawn the stones fly, and the towers on the mounds come down one after another.'],
          ['narrator', 'Yuan Shao\'s men call them thunder carts. Nobody in Hebei builds another tower that year.'],
        ] },
        { do: 'effects', list: [{ deed: ['liuye', 'Built the thunder carts that brought down the towers at Guandu'] }] },
        { do: 'toast', text: 'The arrow towers are down: the Guandu garrison no longer bleeds each week.' },
      ],
    },
    // Yuan Shao goes under the wall instead; a trench answers him.
    {
      id: 'tunnels', trigger: 'week', when: { weekGte: 14, flag: 'thunder_carts', notFlag: 'wuchao_burned', owner: { guandu: 'player' } },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'With the towers gone, Yuan Shao sets his men to digging. Tunnels creep toward the camp under the dry ground.'],
          ['xunyou', 'Dig a trench inside the wall, my lord, deep and long. Every tunnel that comes up will come up into it.'],
          ['narrator', 'The tunnels come up into the trench, one after another, and the men in them are glad to be taken.'],
        ] },
        { do: 'fort', city: 'guandu', add: 1 },
        { do: 'toast', text: 'The trench holds: the walls of Guandu are one level higher.' },
      ],
    },
    // Xu Huang burns a convoy of Yuan Shao's grain: a little relief, and a lesson for later.
    {
      id: 'hanmeng_carts', trigger: 'week', when: { weekGte: 13, flag: 'long_stand', notFlag: 'wuchao_burned', serves: { xuhuang: 'wei' } },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['xunyou', 'A convoy of a few thousand carts is coming down to Yuan Shao\'s camp under Han Meng. He is brave and careless. Send Xu Huang.'],
          ['xuhuang', 'I will be back before breakfast, my lord.'],
          ['narrator', 'He is. The carts burn in the night on the road from the north, and the drovers bring what they can carry to Guandu.'],
        ] },
        { do: 'supply', food: 30 },
        { do: 'toast', text: 'Xu Huang burned Han Meng\'s convoy. 30 food comes back with him.' },
      ],
    },

    // 8. Hunger: Cao Cao writes to Xun Yu, and the quartermaster's head.
    {
      id: 'xunyu_letter', trigger: 'week', when: { flag: 'long_stand', notFlag: 'wuchao_burned', any: [{ weekGte: 15 }, { weekGte: 9, hungryGte: 1 }] },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'The grain is low, and the men are tired. Cao Cao writes to Xun Yu in Xuchang: should he fall back on the capital?'],
          ['xunyu', 'You hold the throat of the realm with a tenth of his men, my lord, and he has not got past you in half a year.'],
          ['xunyu', 'Whoever gives way first is lost. Yuan Shao is a hero of the old kind: he gathers men and cannot use them.'],
          ['xunyu', 'Something will happen, my lord. Something always happens to an army that size. Hold, and be ready for it.'],
          ['narrator', 'With the letter come the last of the capital\'s reserves, and the Emperor\'s own granary.'],
        ] },
        { do: 'supply', food: 60 },
        { do: 'toast', text: 'Xun Yu sends 60 food from Xuchang. Hold.' },
      ],
    },
    {
      id: 'quartermaster', trigger: 'week', when: { weekGte: 16, flag: 'long_stand', notFlag: 'wuchao_burned' },
      actions: [
        { do: 'narrate', lines: [
          'To make the grain last, Cao Cao told his quartermaster to measure out the rations with a smaller scoop.',
          'When the men began to talk, he sent for the quartermaster and asked to borrow something of his: his head.',
          'It was hung over the gate with a placard: he gave short measure, and stole the army\'s grain.',
        ] },
        { do: 'choice', id: 'quartermaster', kind: 'reaction', place: 'guandu',
          prompt: 'The quartermaster\'s head is over the gate, for an order Cao Cao gave him. What does Cao Cao do now?',
          options: [
            { label: 'Let the placard stand', zh: '認', history: true, counsel: ['guojia', 'The men are quiet, my lord, and the small scoop goes on. A camp that thinks it was cheated is easier to feed than one that knows it starves.'],
              effects: [{ flag: 'scoop_kept' }, { rep: { dread: 3 } },
                { annal: 'At Guandu, Cao Cao put his quartermaster to death for the short measure he himself had ordered.' }],
              actions: [{ do: 'supply', food: 30 }, { do: 'toast', text: 'The small scoop goes on: 30 food saved.' }] },
            { label: 'Provide for his family', zh: '恤', counsel: ['xunyou', 'Send his widow his pay and a year\'s grain, my lord, quietly. The men will learn of it. They will know whose hand held the scoop.'],
              effects: [{ flag: 'scoop_mourned' }, { rep: { virtue: 2 } },
                { annal: 'At Guandu, Cao Cao put his quartermaster to death for the short measure he had ordered, and provided for his widow.' }],
              actions: [{ do: 'supply', gold: -40 }, { do: 'toast', text: 'His family is provided for: 40 gold.' }] },
          ] },
      ],
    },

    // 9. Barefoot: Xu You comes over at night (week 18, or sooner if the army is already hungry, and at once on a
    // second hungry week in a row, so that hunger always meets this way out before the third).
    {
      id: 'barefoot', trigger: 'week', when: { flag: 'long_stand', notFlag: 'wuchao_known', serves: { xuyou: 'yuan' }, any: [{ weekGte: 18 }, { weekGte: 14, hungryGte: 1 }, { weekGte: 10, hungryGte: 2 }] },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'Night. Xu You has quarrelled with Yuan Shao, and his family is in prison in Ye. He walks out of one camp and into the other.'],
          ['narrator', 'Cao Cao is undressing for bed when the name is brought to him. He runs to the gate without stopping to put on his shoes.'],
          ['caocao', 'Xu You! Old friend! You have come! Now my business is as good as done.'],
          ['xuyou', 'Before you say that, Mengde, tell me one thing. How much grain have you left?'],
        ] },
        { do: 'choice', id: 'xuyou', kind: 'decision', place: 'guandu',
          prompt: 'Xu You asks how much grain the army has left. What does Cao Cao tell him?',
          options: [
            { label: 'A year', zh: '年', counsel: ['caocao', 'A year. An old friend who walks over at night is still a man from the other camp.'],
              effects: [{ flag: 'told_year' }, { loyalty: ['xuyou', -5] }], actions: [XUYOU_LIED] },
            { label: 'Half a year', zh: '半', counsel: ['guojia', 'Half a year, my lord. Enough to sound strong, little enough to sound honest.'],
              effects: [{ flag: 'told_half' }], actions: [XUYOU_LIED] },
            { label: 'A month', zh: '月', history: true, counsel: ['xunyou', 'The truth, my lord. He did not walk here barefoot to be lied to, and he can count carts as well as we can.'],
              effects: [{ flag: 'told_truth' }, { loyalty: ['xuyou', 5] }, { annal: 'Xu You came over at night, and Cao Cao told him the truth: grain for a month.' }],
              actions: [{ do: 'dialogue', place: 'guandu', lines: [
                ['xuyou', 'A month. Good. You lied to me twice when we were boys, and never once since. The watchword at Wuchao is "Heavenly Granary".'],
              ] }] },
          ] },
        { do: 'join', officer: 'xuyou', faction: 'player', city: 'guandu', troops: 0.6 },
        { do: 'flag', set: 'wuchao_known' },
        { do: 'dialogue', place: 'guandu', lines: [
          ['xuyou', 'Yuan Shao keeps all his grain at Wuchao, forty li behind his camp, with Chunyu Qiong. Chunyu Qiong drinks.'],
          ['xuyou', 'Take picked men under Yuan banners, the horses gagged. Say you are sent to guard the stores. Burn it, and in three days he is finished.'],
          ['xiahoudun', 'Or it is a trap, and you send the whole army into one.'],
          ['caocao', 'He came barefoot, Yuanrang. A man setting a trap puts his shoes on.'],
        ] },
        { do: 'objective', text: 'The road to Wuchao is open. Burn the grain there. While you are away, Yuan Shao will strike at Guandu: leave it strong.' },
        { do: 'toast', text: 'The road from Guandu to <b>Wuchao</b> is open. Treasure of a kind: Xu You has joined you.' },
      ],
    },
    // If Xu You is no longer Yuan Shao's man to bring the news, the scouts find the road themselves, later.
    {
      id: 'wuchao_found', trigger: 'week', when: { weekGte: 20, flag: 'long_stand', notFlag: 'wuchao_known', notServes: { xuyou: 'yuan' } },
      actions: [
        { do: 'flag', set: 'wuchao_known' },
        { do: 'objective', text: 'The scouts have found Yuan Shao\'s grain at Wuchao. Burn it. While you are away, Yuan Shao will strike at Guandu: leave it strong.' },
        { do: 'toast', text: 'The road from Guandu to <b>Wuchao</b> is open.' },
      ],
    },
    // Dian Wei, if chapter 3 remembers him: he was at the tent door the night Xu You came.
    {
      id: 'barefoot_door', trigger: 'week', when: { flag: 'wuchao_known', notFlag: 'dianwei_here', memory: 'dianwei_lives' },
      actions: [
        { do: 'flag', set: 'dianwei_here' },
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'guandu', troops: 0.8 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['dianwei', 'A man with no shoes came to the door, my lord, and said he was your friend. I nearly sat on him.'],
          ['dianwei', 'If you go to burn the grain, I go with you. I was not there the last time you went out at night.'],
        ] },
        { do: 'toast', text: '<b>Dian Wei</b> lived through Wancheng. He leaves the tent door to ride to Wuchao.' },
      ],
    },

    // 10. Wuchao: the camp splits the same night. A march for Wuchao sends Zhang He and Gao Lan at Guandu.
    {
      id: 'raid_split', trigger: 'march', when: { player: true, through: 'wuchao', flag: 'wuchao_known', notFlag: 'wuchao_burned' },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['narrator', 'In Yuan Shao\'s camp, scouts report fires in the direction of Wuchao.'],
          ['zhanghe', 'My lord, Cao Cao has gone himself. If Wuchao falls we are finished. Let me take the cavalry to save it.'],
          ['guotu', 'If Cao Cao has gone, his camp is empty. Take Guandu, and he has nowhere to come back to.'],
          ['yuanshao', 'Guo Tu is right. Jiang Qi, take the light horse to Wuchao. Zhang He, Gao Lan: the heavy troops, at Guandu.'],
          ['zhanghe', 'Guandu is a fortress, my lord. If we fail there, and Wuchao burns, we have nothing.'],
        ] },
        { do: 'march', officer: 'zhanghe', dest: 'guandu' },
        { do: 'march', officer: 'gaolan', dest: 'guandu' },
        { do: 'march', officer: 'jiangqi', dest: 'wuchao' },
        { do: 'toast', text: 'Zhang He and Gao Lan march on Guandu, and Jiang Qi\'s light horse rides for Wuchao. Burn it fast, and hold the camp.' },
      ],
    },
    {
      id: 'wuchao_words', trigger: 'battle_start', when: { city: 'wuchao', kind: 'siege', player: true, flag: 'wuchao_known' },
      actions: [
        { do: 'dialogue', place: 'wuchao', lines: [
          ['narrator', 'A column under Yuan banners comes up the road in the dark. The horses have gags in their mouths. The sentries let it pass.'],
          ['chunyuqiong', 'Who is shouting? Another order from the camp? Tell them the grain is safe. Nobody comes this far behind the lines.'],
          ['caocao', 'Torches. Every stack, every cart. Do not turn round for anything until it all burns.'],
        ] },
      ],
    },
    {
      id: 'wuchao_battle', trigger: 'battle_start', once: false, when: { city: 'wuchao', kind: 'siege', player: true, flag: 'wuchao_known', choice: { xuyou: 2 } },
      actions: [{ do: 'battle', foePower: 0.75, time: 'night', weather: 'embers', title: 'Fire at Wuchao', titleZh: '火燒烏巢',
        note: '<b>The watchword.</b> Xu You gave you the watchword: the guards let you in among the stacks. Burn it.' }],
    },
    {
      id: 'wuchao_battle_lied', trigger: 'battle_start', once: false, when: { city: 'wuchao', kind: 'siege', player: true, flag: 'wuchao_known', any: [{ choice: { xuyou: 0 } }, { choice: { xuyou: 1 } }] },
      actions: [{ do: 'battle', foePower: 0.85, time: 'night', weather: 'embers', title: 'Fire at Wuchao', titleZh: '火燒烏巢',
        note: '<b>Wuchao.</b> Chunyu Qiong has been drinking, and his guards are slow. Burn the grain.' }],
    },
    {
      id: 'guandu_holds', trigger: 'battle_start', when: { city: 'guandu', kind: 'siege', player: true, flag: 'wuchao_known', notFlag: 'wuchao_burned', any: [{ att: 'zhanghe' }, { att: 'gaolan' }] },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'The heavy troops of Hebei come at Guandu in the dark, with ladders and rams, while the sky to the north turns red.'],
          ['caohong', 'My lord left me the camp. He will find it here when he comes back. Every man to the wall!'],
        ] },
      ],
    },
    {
      id: 'guandu_holds_battle', trigger: 'battle_start', once: false, when: { city: 'guandu', kind: 'siege', player: true, flag: 'wuchao_known', notFlag: 'wuchao_burned', any: [{ att: 'zhanghe' }, { att: 'gaolan' }] },
      actions: [{ do: 'battle', time: 'night', title: 'The Camp at Guandu', titleZh: '官渡營',
        note: '<b>Hold the camp.</b> If Guandu falls, the chapter is lost, whatever burns at Wuchao.' }],
    },
    {
      id: 'wuchao_burns', trigger: 'capture', when: { city: 'wuchao', to: 'player', notFlag: 'wuchao_burned' },
      actions: [
        { do: 'flag', set: 'wuchao_burned' },
        { do: 'burn', city: 'wuchao' },
        { do: 'supply', food: 60 },
        { do: 'losses', officers: ['yuanshao', 'zhanghe', 'gaolan', 'gaogan', 'yuantan', 'yuanshang', 'hanmeng', 'jiangqi', 'wenchou', 'yanliang', 'jushou', 'guotu', 'fengji'], troops: 0.65 },
        { do: 'ai', faction: 'yuan', aggression: 0.1 },
        { do: 'narrate', lines: [
          'Wuchao burns until morning. A year of Hebei\'s grain goes up in one night, and the glow is seen in both camps.',
          'Before dawn the word is in every tent of Yuan Shao\'s host: there is nothing left to eat.',
        ] },
        { do: 'effects', list: [{ annal: 'Cao Cao burned Yuan Shao\'s grain at Wuchao in a single night.' }] },
        { do: 'objective', text: 'The grain is gone. Yuan Shao\'s host will break within the week: be ready to take his camp at Yangwu.' },
        { do: 'toast', text: 'Wuchao is burned. Yuan Shao\'s armies have lost a third of their men. 60 food saved from the carts.' },
      ],
    },
    // The week after the fire, the line of mounds is abandoned: the roads to Yangwu and the north open.
    {
      id: 'camp_breaks', trigger: 'week', when: { flag: 'wuchao_burned', notFlag: 'camp_open' },
      actions: [
        { do: 'flag', set: 'camp_open' },
        { do: 'narrate', lines: [
          'The news of Wuchao goes through the great camp in a night. Whole companies walk away north with what they can carry.',
          'The palisade burns where Zhang He fired his own towers, and nobody is sent to put it out.',
        ] },
        { do: 'losses', in: 'yangwu', troops: 0.6 },
        { do: 'fort', city: 'yangwu', add: -2 },
        { do: 'objective', text: 'Yuan Shao\'s line has broken, and the road to his camp is open. Take Yangwu.' },
        { do: 'toast', text: 'The mounds are empty: the roads to Yangwu and over the river are open. <b>Yangwu\'s walls are down two levels.</b>' },
      ],
    },
    // A camp with no grain does not refill its ranks: it empties a little more each week until it is taken.
    {
      id: 'camp_starves', trigger: 'week', once: false, when: { flag: 'camp_open', notFlag: 'camp_taken' },
      actions: [{ do: 'losses', in: 'yangwu', troops: 0.8 }],
    },

    // 11. Collapse: Guo Tu's slander drives Zhang He and Gao Lan over. Yuan Shao holds Yangwu with a second wind.
    {
      id: 'zhanghe_turns', trigger: 'week', when: { flag: 'wuchao_burned', serves: { zhanghe: 'yuan' } },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['guotu', 'My lord, Zhang He is glad that Wuchao burned. It proves him right. A man who is glad of that does not fight hard at Guandu.'],
          ['narrator', 'Word reaches Zhang He that Yuan Shao means to have him arrested. He burns his own siege towers, and rides to Cao Cao\'s camp.'],
          ['zhanghe', 'I am Zhang He. I told him what to do, and he took the other advice. I will not wait to be blamed for it.'],
          ['caocao', 'Han Xin went over from Xiang Yu, and the Han had a kingdom. Welcome, General.'],
        ] },
        { do: 'join', officer: 'zhanghe', faction: 'player', city: 'guandu', troops: 0.7 },
        { do: 'effects', list: [{ annal: 'Zhang He and Gao Lan came over to Cao Cao at Guandu, slandered by Guo Tu.' }] },
        { do: 'toast', text: '<b>Zhang He</b> has come over to you at Guandu.' },
      ],
    },
    {
      id: 'gaolan_turns', trigger: 'week', when: { flag: 'wuchao_burned', serves: { gaolan: 'yuan' } },
      actions: [
        { do: 'join', officer: 'gaolan', faction: 'player', city: 'guandu', troops: 0.7 },
        { do: 'dialogue', place: 'guandu', lines: [['gaolan', 'Where Zhang He goes, I go. The other place has nothing left to eat.']] },
        { do: 'toast', text: '<b>Gao Lan</b> has come over to you at Guandu.' },
      ],
    },
    {
      id: 'yangwu_words', trigger: 'battle_start', when: { city: 'yangwu', kind: 'siege', player: true, flag: 'wuchao_burned' },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['narrator', 'The great camp of Hebei, half empty. Yuan Shao has put on his golden armour, and sits his white horse in the gate.'],
          ['yuanshao', 'Mengde. We rode together when we were boys. I never once thought you would be the one in front.'],
          ['caocao', 'You always had the better horse, old friend. I always had the better road.'],
        ] },
      ],
    },
    {
      id: 'yangwu_battle', trigger: 'battle_start', once: false, when: { city: 'yangwu', kind: 'siege', player: true, flag: 'wuchao_burned' },
      actions: [
        { do: 'losses', officer: 'yuanshao', hp: 0.8 }, // he has not slept since Wuchao burned
        { do: 'battle', def: 'yuanshao', boss: FOUR_GEN, hero: CAMP_BREAKS, foePower: 0.85, fate: 'fled', title: 'The Great Camp', titleZh: '袁營',
        note: '<b>Yuan Shao.</b> Half beaten, the pride of his house holds him up: he heals and hardens. Then he runs.' }],
    },
    {
      id: 'yangwu_falls', trigger: 'battle_end', when: { city: 'yangwu', loser: 'yuanshao', winnerSide: 'player', flag: 'wuchao_burned' },
      actions: [
        { do: 'flag', set: 'camp_taken' },
        { do: 'item', item: 'goldenarmor', take: true },
        { do: 'seize', faction: 'yuan', in: 'yangwu' },
        { do: 'owner', city: 'yangwu', faction: 'player' },
      ],
    },

    // 12. The letters, in Yuan Shao's tent. And Ju Shou, who would not.
    {
      id: 'tent_taken', trigger: 'capture', when: { city: 'yangwu', to: 'player', flag: 'wuchao_burned' },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['narrator', 'Yuan Shao crosses the Yellow River with eight hundred riders and his son. Behind him he leaves the camp, and seventy thousand men.'],
          ['narrator', 'In his tent: books, silks, treasure, and a chest of letters from Xuchang and Guandu, from Cao Cao\'s own officers, to Yuan Shao.'],
          ['xunyou', 'Every name is on them, my lord. The men who thought you would lose, and wrote to say so.'],
        ] },
        { do: 'choice', id: 'letters', kind: 'decision', place: 'yangwu',
          prompt: 'A chest of letters from Cao Cao\'s own officers to Yuan Shao. What is done with them?',
          options: [
            { label: 'Burn them unread', zh: '焚', history: true, counsel: ['caocao', 'When Yuan Shao was strong, even I was not sure I would live. How can I blame the others? Burn them.'],
              effects: [{ flag: 'letters_done' }, { flag: 'letters_burned' }, { remember: 'letters_burned' }, { rep: { virtue: 4 } },
                { annal: 'In Yuan Shao\'s tent at Guandu, Cao Cao burned his own officers\' letters to the enemy unread.' }] },
            { label: 'Read every one', zh: '閱', counsel: ['xunyou', 'Read them, my lord, and say nothing. A man who knows is never surprised, and the writers need never know he knows.'],
              effects: [{ flag: 'letters_done' }, { flag: 'letters_read' }, { remember: 'letters_read' }, { rep: { dread: 4 } },
                { annal: 'In Yuan Shao\'s tent at Guandu, Cao Cao read his officers\' letters to the enemy, and kept what he learned.' }] },
          ] },
      ],
    },
    {
      id: 'jushou_end', trigger: 'capture', when: { city: 'yangwu', to: 'player', flag: 'wuchao_burned', status: { jushou: 'captive' } },
      actions: [
        { do: 'status', officer: 'jushou', status: 'dead' },
        { do: 'dialogue', place: 'yangwu', lines: [
          ['jushou', 'I would not come over. I was taken. There is a difference, Lord Cao, and I would like it written down.'],
          ['caocao', 'If I had had you, the realm would be settled already. Stay, and help me settle it.'],
          ['narrator', 'Within the week Ju Shou is caught stealing a horse to ride back north to his family. He will not promise not to try again.'],
          ['caocao', 'Bury him on the bank of the river, facing north. Write on the stone: a loyal man.'],
        ] },
        { do: 'effects', list: [{ annal: 'Ju Shou would not serve Cao Cao after Guandu, and was put to death. Cao Cao buried him facing north.' }] },
      ],
    },

    // Guandu taken: the chapter is lost if it is not won back before the end of the next week.
    {
      id: 'guandu_falls', trigger: 'capture', once: false, when: { city: 'guandu', to: 'yuan' },
      actions: [
        { do: 'flag', set: 'guandu_taken' },
        { do: 'unflag', set: 'guandu_late' },
        { do: 'dialogue', place: 'guandu', lines: [
          ['caocao', 'Guandu is the door to Xuchang. If it stays open a week, he walks through it. Every man who can ride, back to the camp!'],
        ] },
        { do: 'toast', text: '<b>Guandu has fallen.</b> Take it back before the end of next week, or the campaign is lost.' },
      ],
    },
    {
      id: 'guandu_retaken', trigger: 'capture', once: false, when: { city: 'guandu', to: 'player', flag: 'guandu_taken' },
      actions: [
        { do: 'unflag', set: 'guandu_taken' },
        { do: 'unflag', set: 'guandu_late' },
        { do: 'toast', text: 'Guandu is yours again. The door to Xuchang is shut.' },
      ],
    },
    {
      id: 'guandu_one_week', trigger: 'week', once: false, when: { flag: 'guandu_taken', notFlag: 'guandu_late', owner: { guandu: 'yuan' } },
      actions: [{ do: 'flag', set: 'guandu_late' }, { do: 'toast', text: 'Yuan Shao holds Guandu. One week left to take it back.' }],
    },
    {
      id: 'guandu_two_weeks', trigger: 'week', when: { flag: 'guandu_late', owner: { guandu: 'yuan' } },
      actions: [{ do: 'flag', set: 'guandu_lost' }],
    },

    // Items obtainable: Cao Cao's own annotated Sun Tzu, in the archives of Xuchang.
    {
      id: 'find_artofwar', trigger: 'search', when: { city: 'xuchang', serves: { caocao: 'wei' } },
      actions: [{ do: 'item', item: 'artofwar', to: 'caocao' }, { do: 'toast', text: 'Treasure found in the archives of Xuchang: <b>Sun Tzu\'s Art of War</b>, with Cao Cao\'s own notes in the margins. He has it again.' }],
    },

    // The deadline is near.
    {
      id: 'winter_warning', trigger: 'week', when: { week: 26, notFlag: 'camp_taken' },
      actions: [{ do: 'toast', text: 'Four weeks to winter. If Yuan Shao\'s camp at Yangwu still stands at the end of week 30, the campaign is lost.' }],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_repay', trigger: 'week', when: { flag: 'baima_over', notFlag: 'yunchang_gone', weekGte: 3 },
      actions: [
        { do: 'nighttalk', pair: ['zhangliao', 'guanyu'], effects: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { loyalty: ['zhangliao', 5] }], lines: [
          ['narrator', 'Night. Zhang Liao has been sent to sound out the guest. They both know it, and neither says so.'],
          ['zhangliao', 'Yunchang. Lord Cao treats you better than any man in this army. Will you stay?'],
          ['guanyu', 'I know how he treats me, Wenyuan. But I swore with my brother to live and die together. I cannot break it.'],
          ['guanyu', 'I will not go before I have repaid him. When I have done him a service, I will go.'],
          ['zhangliao', 'If I tell him that, he may never let you do him a service.'],
          ['guanyu', 'Then tell him all of it. I have never lied to him. I will not start through you.'],
        ] },
      ],
    },
    {
      id: 'night_robe', trigger: 'week', when: { flag: 'baima_over', notFlag: 'yunchang_gone', weekGte: 5 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'guanyu'], effects: [{ deed: ['guanyu', 'Wore his brother\'s old robe over Cao Cao\'s new one'] }, { rep: { virtue: 1 } }], lines: [
          ['narrator', 'Night. Cao Cao gave Guan Yu a robe of green brocade. Tonight he notices it, under an old robe worn thin at the elbows.'],
          ['caocao', 'Yunchang, is my robe not good enough to be seen? You wear it underneath.'],
          ['guanyu', 'The old one was my brother\'s gift, Lord Cao. When I wear it, I see his face. I cannot put your new kindness over his old one.'],
          ['caocao', 'A loyal man to the very hem. I will have to find you a gift you cannot wear.'],
        ] },
      ],
    },
    {
      id: 'night_strategists', trigger: 'week', when: { flag: 'long_stand', weekGte: 11 },
      actions: [
        { do: 'nighttalk', pair: ['guojia', 'jiaxu'], effects: [{ bond: ['guojia', 'jiaxu', 'friend'] }, { loyalty: ['jiaxu', 5] }], lines: [
          ['narrator', 'Night. Two strategists share a jar of wine over a map neither of them is looking at.'],
          ['guojia', 'At Wancheng you nearly killed my lord. Tonight you drink his wine. How do you sleep, Wenhe?'],
          ['jiaxu', 'Lightly, Fengxiao. I have served four masters. The ones who slept soundly are dead.'],
          ['guojia', 'And this one?'],
          ['jiaxu', 'This one is the first I have served who listens to the end of a sentence. I mean to keep him alive.'],
        ] },
      ],
    },
    {
      id: 'night_ration', trigger: 'week', when: { flag: 'long_stand', notFlag: 'wuchao_burned', any: [{ hungryGte: 1 }, { weekGte: 16 }] },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Ate half rations so his lord could eat'] }], lines: [
          ['narrator', 'Night. Xu Chu brings his lord a bowl of millet, and stands at the door while it is eaten.'],
          ['caocao', 'This is more than the scoop gives, Zhongkang. Where did it come from?'],
          ['xuchu', 'Mmh. From my bowl.'],
          ['caocao', 'You are twice my size. You need it more.'],
          ['xuchu', 'Mmh. I need you more.'],
        ] },
      ],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    yanliang: {
      style: 'proud',
      start: ['Hebei\'s finest blade is here. Who is first?', 'Two of them came out. Two of them stayed.'],
      idle: ['Is Cao Cao out of officers already?', 'Send me someone who can lift his weapon.'],
      duelStart: ['Yan Liang of Hebei. Say your name quickly, {foe}.'],
      duelWin: ['Next. Bring me the next.'],
      musou: ['Hebei Fury!'],
      vs: { guanyu: { duelStart: ['Who are you? Wait. Who are you?'] }, xuhuang: { duelStart: ['The axe again? Did you not learn?'] } },
    },
    wenchou: {
      style: 'fierce',
      start: ['Hebei riders! Over the river and into them!', 'Where is the red-faced one?'],
      idle: ['Look at the carts. They ran so fast they left their supper.', 'Keep together. Keep together, I said!'],
      duelStart: ['Wen Chou. Yan Liang was my brother in arms, {foe}.'],
      duelWin: ['That is one for Yan Liang.'],
      musou: ['Hebei Charge!'],
      vs: { guanyu: { duelStart: ['You! You took Yan Liang! Turn and face me!'] }, caocao: { duelStart: ['Cao Cao himself! The man who takes your head ends the war!'] } },
    },
    yuanshao: {
      style: 'proud',
      start: ['The house of Yuan has not lost a war in four generations.', 'Archers. Let the sky go dark.'],
      idle: ['Ten men for every one of his. Why is it taking so long?', 'Tian Feng said this would happen. I will not hear that name.'],
      duelStart: ['Yuan Shao. You know my house, {foe}. Kneel to it.'],
      duelWin: ['Take him away. I have a war to win.'],
      musou: ['Arrows of the noble house!'],
      vs: { caocao: { duelStart: ['Mengde. We were boys together in Luoyang. Today I take everything you have.'] } },
    },
    zhanghe: {
      style: 'proud',
      start: ['Hebei cavalry. Forward, and keep the line pretty.', 'They are outnumbered. Let us not make it ugly.'],
      idle: ['The camp gives orders it does not understand.', 'If they had listened, we would be in Xuchang.'],
      duelStart: ['Zhang He of Hejian. I will be quick, {foe}.'],
      duelWin: ['Beautifully done. Next.'],
      musou: ['Butterfly Claws!'],
    },
    hanmeng: {
      start: ['Hebei riders! Do not count them, ride at them!'],
      duelStart: ['Han Meng. I have never lost a fight I started, {foe}.'],
    },
    jiangqi: {
      start: ['Light horse, form on me. We ride all night if we must.'],
      duelStart: ['Jiang Qi. I am in a hurry, {foe}. Stand aside or fall.'],
    },
    gaolan: {
      start: ['Hold the line!', 'Spears level. Here they come.'],
      duelStart: ['Gao Lan. I go where Zhang He goes, {foe}, and he is in front.'],
    },
    chunyuqiong: {
      start: ['Who is it? Who rings the gong at this hour?', 'To the stacks! Guard the stacks!'],
      idle: ['Nobody told me they were coming. Nobody tells me anything.'],
      duelStart: ['Chunyu Qiong, Colonel of the Western Garden. I outrank you, {foe}.'],
    },
    jushou: {
      style: 'wise',
      start: ['Patience. We have the grain, and they have the hurry.'],
      idle: ['Guard the grain. I said it at every council. Guard the grain.'],
      duelStart: ['I advised against this battle, {foe}. I fight it all the same.'],
    },
    guotu: {
      start: ['Forward! Whoever fails here, it will not be me.'],
      duelStart: ['Guo Tu. I have the lord\'s ear, {foe}. You have nothing.'],
    },
    gongdu: {
      start: ['Runan is ours! Take what they have!'],
      duelStart: ['Gong Du of Runan. The Yellow Heaven is not dead, {foe}.'],
    },
    liubei: {
      style: 'steady',
      start: ['For the Han. Forward, and spare who you can.'],
      idle: ['Lord Cao fed me a winter. I wish this were someone else\'s road.'],
      duelStart: ['Liu Bei, of the house of Han. I am sorry it has come to this, {foe}.'],
      vs: { caocao: { duelStart: ['Lord Cao. You set a generous table. I hope you will forgive me for leaving it.'] } },
    },
    guanyu: {
      style: 'proud',
      start: ['Guan Yunchang is here. Stand aside, or stand ready.'],
      idle: ['I owe Lord Cao one service. Today is a good day to pay it.'],
      duelStart: ['Guan Yu of Hedong. Guard yourself, {foe}.'],
      duelWin: ['You fought with honour. Go.'],
      musou: ['Green Dragon, rise!'],
      vs: { yanliang: { duelStart: ['Yan Liang. I have come for your head.'] }, wenchou: { duelStart: ['Wen Chou. Your brother in arms is waiting.'] } },
    },
    caocao: {
      style: 'proud',
      start: ['A tenth of his men, and all of his luck. Forward!', 'He is slow to decide. We are not.'],
      idle: ['Steady. He has more men. We have more minds.'],
      duelStart: ['Cao Mengde. You have heard of me, {foe}. Most of it is true.'],
      musou: ['Hegemon\'s Command!'],
      vs: { yuanshao: { duelStart: ['Old friend. You always had more of everything but sense.'] } },
    },
    xiahoudun: {
      style: 'fierce',
      start: ['Give me the van!', 'Hebei? It is only more men.'],
      duelStart: ['Xiahou Yuanrang. Look at me while I do this, {foe}.'],
      musou: ['Out of my road!'],
    },
    xuchu: {
      style: 'fierce',
      start: ['Mmh! Time to fight!', 'Fight first. Eat after. If there is any.'],
      idle: ['Mmh. Hungry.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      musou: ['The Mad Tiger! Out of my way!'],
    },
    zhangliao: {
      style: 'steady',
      start: ['Zhang Wenyuan rides for Lord Cao. Come and ask me what that means.'],
      idle: ['Hold. Let them come onto the open ground.'],
      duelStart: ['Zhang Liao of Mayi. You will get a clean fight from me, {foe}.'],
      musou: ['Liao is coming!'],
    },
    xuhuang: {
      style: 'steady',
      start: ['Xu Huang. Axes forward.'],
      idle: ['Keep the line. Do not chase.'],
      duelStart: ['Xu Huang of Hedong. I would rather do this once, {foe}.'],
    },
    caohong: {
      start: ['The camp holds! Every man to the wall!'],
      duelStart: ['Cao Hong. I gave my lord my horse once, {foe}. I will give him your head today.'],
    },
    xuyou: {
      style: 'wise',
      start: ['I know their camp better than they do. Follow me.'],
      duelStart: ['I am a counsellor, {foe}. I counsel you to run.'],
    },
    liuye: {
      style: 'wise',
      start: ['Wind the arms. Load. Loose on the drum.'],
      duelStart: ['Liu Ye. I am more use behind a cart than in front of one, {foe}.'],
    },
  },
};
