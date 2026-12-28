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
const HEBEI_PRIDE = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.2, secs: 25, zh: '河北名將', en: 'PRIDE OF HEBEI', line: 'Yan Liang and I were like brothers. I will have the head of the man who took his!' };
// The player's at the great camp: his grain is ash and his men are walking home.
const CAMP_BREAKS = { at: 0.4, heal: 0.3, atk: 1.3, def: 1.3, secs: 30, zh: '破營', en: 'THE CAMP BREAKS', line: 'His grain is ash and his men are walking home. One more push!' };
const FOUR_GEN = { at: 0.45, heal: 0.15, atk: 1.2, def: 1.25, secs: 25, zh: '四世三公', en: 'FOUR GENERATIONS, THREE DUKES', line: 'Four generations of my house have served as the Three Dukes. I will not run from a boy I grew up with!' };

const CAMPS_FACE = { flag: 'long_stand', notFlag: 'wuchao_burned' };
// Grain from Xuchang each week (events `convoy`, `convoy_cut`): the army eats far more than Guandu grows.
const CONVOY = 110, CONVOY_CUT = 25;
// Xu You's answer to a lie (the first two answers to his question).
const XUYOU_LIED = { do: 'dialogue', place: 'guandu', lines: [
  ['xuyou', 'I came here to help a friend, and he lies to my face. Then I will go back where I came from.'],
  ['caocao', 'Sit down, old friend. I lied to you. There is grain for one month, and not a day more. Now tell me why you came.'],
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
  blurb: 'Yuan Shao, the strongest lord in the north, comes against you with ten men to every one of yours. Hold Guandu, keep the army fed, and wait for the night when nobody is guarding his grain.',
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
    { id: 'ye', name: 'Ye', zh: '鄴城', lon: 114.0, lat: 36.5, size: 3, kind: 'city', role: 'metro', owner: 'yuan', fort: 4 },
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
    ang_lives: { line: ['caoang', 'Father, Yuan Shao has ten men to each of ours. Then each of ours must be worth ten. I will start with the men I lead.'] },
    dianwei_lives: { line: ['dianwei', 'I am at your tent door, my lord. Yuan Shao may send ten thousand men. They will still have to come in one at a time.'] },
    xuande_honoured: { line: ['guojia', "You fed Liu Bei at your own table for a whole winter, my lord. Now he eats at Yuan Shao's. He will not stay there long either."] },
  },

  officers: [
    // The camp at Guandu
    { id: 'caocao', faction: 'wei', city: 'guandu', lv: 18 },
    { id: 'xiahoudun', faction: 'wei', city: 'guandu', lv: 17, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'This eye came from my father and my mother. I will not throw it away!' },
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
    { id: 'liuye', faction: null, status: 'reserve', city: 'guandu', lv: 12, name: 'Liu Ye', zh: '劉曄', war: 30, lead: 62, int: 88, troops: ['archer', 'shield'], special: { name: 'Thunder Carts', zh: '霹靂車', kind: 'fire', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#1a1410', beard: 'short', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Give me timber, rope and ten days. Those towers will come down.' },
    // Only if chapter 3 remembers him alive (`dianwei_lives`): he keeps the tent door, and is the one who finds Xu You at it.
    { id: 'dianwei', faction: null, status: 'reserve', city: 'guandu', lv: 17 },

    // Yuan Shao's great camp at Yangwu. Everyone in it holds; his generals in the field do the fighting.
    { id: 'yuanshao', faction: 'yuan', city: 'yangwu', lv: 18, hold: true, items: ['goldenarmor'] },
    { id: 'jushou', faction: 'yuan', city: 'yangwu', lv: 14, hold: true, steadfast: true },
    { id: 'guotu', faction: 'yuan', city: 'yangwu', lv: 11, hold: true, name: 'Guo Tu', zh: '郭圖', war: 30, lead: 52, int: 76, troops: ['archer', 'shield'], special: { name: 'Whispered Slander', zh: '讒言構陷', kind: 'lightning', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', ...YUAN, helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My lord, whoever lost that battle, it was not me.' },
    { id: 'fengji', faction: 'yuan', city: 'yangwu', lv: 11, hold: true, name: 'Feng Ji', zh: '逢紀', war: 32, lead: 58, int: 78, troops: ['archer', 'shield'], special: { name: 'Rival Counsel', zh: '爭功之策', kind: 'arrows', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...YUAN, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Two plans are better than one, if the other one is mine.' },
    { id: 'xuyou', faction: 'yuan', city: 'yangwu', lv: 12, hold: true, name: 'Xu You', zh: '許攸', war: 28, lead: 50, int: 84, troops: ['archer', 'shield'], special: { name: 'Barefoot Counsel', zh: '跣足獻策', kind: 'tornado', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', ...YUAN, helm: 'scholar', hair: '#3a3028', beard: 'goatee', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'I have known Cao Cao since we were boys. I know what he is afraid of.' },
    { id: 'zhanghe', faction: 'yuan', city: 'yangwu', lv: 18 },
    { id: 'gaolan', faction: 'yuan', city: 'yangwu', lv: 16 },
    { id: 'gaogan', faction: 'yuan', city: 'yangwu', lv: 15 },
    { id: 'yuanshang', faction: 'yuan', city: 'yangwu', lv: 14 },
    { id: 'hanmeng', faction: 'yuan', city: 'yangwu', lv: 15, name: 'Han Meng', zh: '韓猛', war: 80, lead: 62, int: 30, troops: ['cavalry', 'spear'], special: { name: 'Headlong Charge', zh: '輕敵猛進', kind: 'stampede', power: 0.95 }, look: { body: 'male', skin: '#c89068', ...YUAN, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Brave men do not stop to count the enemy.' },
    { id: 'jiangqi', faction: 'yuan', city: 'yangwu', lv: 14, name: 'Jiang Qi', zh: '蔣奇', war: 74, lead: 68, int: 52, troops: ['cavalry', 'archer'], special: { name: 'Riders for Wuchao', zh: '馳援烏巢', kind: 'pierce', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...YUAN, helm: 'plume', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#6b4a2e', cape: false }, quote: 'Light horse, with me. We ride all night.' },
    // the grain, and the man set over it
    { id: 'chunyuqiong', faction: 'yuan', city: 'wuchao', lv: 13, hold: true, name: 'Chunyu Qiong', zh: '淳于瓊', war: 70, lead: 64, int: 48, troops: ['spear', 'archer'], special: { name: 'Colonel of the Western Garden', zh: '西園校尉', kind: 'sweep', power: 0.9 }, look: { body: 'large', skin: '#c89068', ...YUAN, helm: 'horned', hair: '#2a2018', beard: 'full', weapon: 'glaive', mount: 'horse', horse: '#5a3a22', cape: false }, quote: 'Nobody ever comes this far behind the lines. Pour me another.' },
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

  // Espionage (js/envoys.js) is new in this chapter: Guo Jia and Jia Xu bring it up in week 5 (event `spies`).
  envoys: { spy: { from: 'spies_out' } },

  objectives: {
    text: 'Hold Guandu against Yuan Shao, keep the army fed, burn his grain, and take his camp at Yangwu before the end of week 30.',
    win: [
      { type: 'flag', flag: 'wuchao_burned', text: 'Burn the grain at Wuchao' },
      { type: 'capture', city: 'yangwu', text: 'Take Yuan Shao\'s camp at Yangwu' },
      { type: 'flag', flag: 'letters_done', text: "Decide what to do with the letters found in Yuan Shao's tent" },
    ],
    lose: [
      { type: 'flag', flag: 'guandu_lost', city: 'guandu', short: 'Guandu stays in Yuan Shao\'s hands for two weeks', text: 'Guandu has been in Yuan Shao\'s hands for two weeks. Nothing now stands between him and the Emperor in Xuchang.' },
      { type: 'lose_city', city: 'xuchang', text: 'Xuchang has fallen, and the Emperor with it. The army at Guandu has nothing left to defend.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken. Yuan Shao rides into Xuchang, and the north and the centre are his.' },
      { type: 'hungry', weeks: 3, text: 'For three weeks there has been no grain. The army melts away in the night, company by company, and Guandu is left to the crows.' },
      // Winter: week 30. Burning Wuchao starts a week in which the road to Yangwu is still shut, and the limit does
      // not count through it: the camp has until week 30, or three weeks from the day its line breaks if that is later.
      { type: 'deadline', week: 30, unless: 'wuchao_burned', text: "Winter comes, and Yuan Shao's camp still stands. Everybody said that he had more grain than Cao Cao, and everybody was right." },
      { type: 'deadline', after: 'camp_open', weeks: 3, week: 30, text: "Winter comes, and Yuan Shao's camp still stands. Everybody said that he had more grain than Cao Cao, and everybody was right." },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY (measured: docs/HANDOFF.md).
  difficulty: { easy: { enemyPower: 1, storyPower: 0.85 }, normal: { enemyPower: 1.68, enemyRecruit: 1.15, storyPower: 1.15 }, hard: { enemyPower: 1.85, enemyRecruit: 1.25, storyPower: 1.55 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { choice: { letters: 0, seal: 0 } }, text: "Wuchao burns, and Yuan Shao's great camp breaks up. In one year Cao Cao has let Guan Yu go home to his brother, and has burned his own officers' letters to the enemy unread. Yuan Shao's proclamation called him a monster. People begin to wonder whether that was the whole truth." },
      { when: { choice: { letters: 0 } }, text: "Wuchao burns, and Yuan Shao's great camp breaks up. In his tent Cao Cao finds letters from his own officers, and burns them unread. Yuan Shao was so strong, he says, that even I was not sure I would live. How can I blame them?" },
      { when: { choice: { letters: 1 } }, text: "Wuchao burns, and Yuan Shao's great camp breaks up. In his tent Cao Cao finds letters from his own officers. He reads every one, and never says a word about it. From that year on, his officers serve him very carefully." },
      'Wuchao burns, and the great camp breaks up. Yuan Shao flees over the river with eight hundred riders. In a prison cell in Ye sits Tian Feng, who told him not to fight this war. He hears the news, and knows that his lord will never forgive him for being right.',
    ],
    defeat: 'Yuan Shao comes south over the river with his whole army, and the Emperor passes from one strong man to another. History loses the man who would have united the north.',
    teaser: "Seven years later the whole north is Cao Cao's, but Guo Jia, his best adviser, is dead. In the south, Liu Bei knocks three times at the door of a thatched cottage, where a young man called Zhuge Liang lives. Listen to the next chapter: Battle of Chibi.",
  },

  events: [
    // 1. Opening: the proclamation, the council, and the guest's three conditions.
    // The year before (novel chapters 20 to 25): the hunt at Xutian, green plums and warm wine, the letter in the belt, and the
    // hill outside Xiapi. The one choice is what Cao Cao makes of a pair of chopsticks; `plum_seen` is remembered at Changban.
    {
      id: 'hunt', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'garden', lines: ["The year is 199. Lu Bu is dead. Cao Cao rules from Xuchang in the Emperor's name, and nobody asks the Emperor what he thinks.",
        'He takes the Emperor hunting at Xutian, with a hundred thousand men looking on. Liu Bei and his brothers ride along, as his guests.'] },
        { do: 'dialogue', scene: 'garden', where: { zh: '許田', en: 'The hunt at Xutian' }, lines: [
          ['narrator', 'A stag breaks out of the thorns. The Emperor shoots at it three times, and misses it three times.'],
          ['xiandi', 'You try, Lord Cao.'],
          ['narrator', "Cao Cao asks for the Emperor's own bow, and one of his golden arrows. He shoots, and the stag goes down."],
          ['narrator', 'The soldiers see the golden arrow, and cheer for the Emperor. Cao Cao rides out in front of him, and takes the cheers himself.'],
          ['guanyu', 'Those cheers are for the Son of Heaven, and he takes them for himself! Brother, let me cut him down.', { mood: 'angry' }],
          ['liubei', 'No. He is right beside the Emperor, and all these men are his. You might hit the wrong one. Put up your blade, Yunchang.'],
          ['narrator', "When the hunt is over, Cao Cao hangs the Emperor's bow on his own saddle, and does not give it back."],
        ] },
        { do: 'dialogue', scene: 'garden', where: { zh: '青梅亭', en: 'The plum arbour, Xuchang' }, lines: [
          ['narrator', 'Liu Bei is afraid of Cao Cao, and wants to look harmless. So he stays at home and grows vegetables. One afternoon Cao Cao sends for him.'],
          ['caocao', 'The plums are green, and the wine is warm. You have seen the world, Xuande. Tell me, who are its heroes?'],
          ['liubei', 'Is it Yuan Shu, in the south? He has men, and plenty of grain.'],
          ['caocao', 'Yuan Shu? He is dry bones in a grave already. I shall have him before long.'],
          ['liubei', 'Then is it Yuan Shao, in the north? Or Liu Biao, or young Sun Ce? ...Or Liu Zhang, out in the west?'],
          ['caocao', "Yuan Shao cannot make up his mind. Liu Biao is only a famous name. Sun Ce lives on his father's. Liu Zhang is a dog at a door.", { mood: 'wry' }],
          ['liubei', 'Then I cannot think who is left.'],
          ['caocao', 'There are only two heroes in the world, Xuande. There is you, and there is me.', { mood: 'grave' }],
          ['narrator', "So Cao Cao has seen through him. The chopsticks fall from Liu Bei's hand, and a great clap of thunder shakes the garden."],
          ['liubei', '...What a crash! Even Confucius turned pale when it thundered. How should I not be frightened?', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'plum', kind: 'reaction', scene: 'garden',
          prompt: 'Liu Bei, who once fought Lu Bu, says that a clap of thunder made him drop his chopsticks. Does Cao Cao believe him?',
          options: [
            { label: 'Laugh, and believe him', zh: '笑', history: true, counsel: ['caocao', 'So even a hero is afraid of thunder! Well, well. Pour him another cup.'],
              effects: [{ flag: 'plum_laughed' }, { annal: 'Over green plums and warm wine, Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei blamed the thunder.' }] },
            { label: 'See it, and say nothing', zh: '察', counsel: ['caocao', 'First he dropped them, and then it thundered. ...So here is somebody worth being afraid of. Pour my guest another cup.'],
              effects: [{ flag: 'plum_noticed' }, { remember: 'plum_seen' }, { rep: { virtue: 1 } }, { annal: 'Over green plums, Liu Bei dropped his chopsticks a moment before the thunder. Cao Cao saw it, and let him finish his wine.' }] },
          ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '許昌', en: 'Xuchang' }, lines: [
          ['liubei', "Yuan Shu is beaten, and he is taking the Emperor's Jade Seal north to Yuan Shao. Lend me an army, and I will stop him on the road."],
          ['narrator', 'Cao Cao agrees. Liu Bei has his men out of the gate the same day, and he is almost running. Guan Yu asks him what the hurry is.'],
          ['liubei', 'In there I was a bird in a cage, and a fish in a net. Ride, Yunchang, before he changes his mind!'],
          ['guojia', 'Who let Liu Bei go? My lord, that man is a dragon, and you have put him back in the sea!', { mood: 'angry' }],
          ['caocao', '...Yesterday he pulled up all his vegetables. I ought to have asked him why.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'girdle', trigger: 'start',
      actions: [
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌宮', en: 'The palace, Xuchang' }, lines: [
          ['narrator', 'The year is 200. One night a servant comes to Cao Cao. His master, the lord Dong Cheng, had him beaten, and he has a secret to sell.'],
          ['caocao', "A letter in the Emperor's own blood, sewn into a belt, and it asks for my head! Six men have signed it. The seventh name is Liu Bei.", { mood: 'grave' }],
          ['dongcheng', 'Seven of us signed it, Cao Cao, and I wish it had been seventy! You can kill me. You cannot kill what he wrote!', { mood: 'angry' }],
          ['narrator', "Cao Cao puts seven hundred people to death in one day. Then he goes to the palace for Dong Cheng's sister. She is with child by the Emperor."],
          ['xiandi', 'Let the child be born! Only that! Then do as you like. I beg you, Lord Cao. I have never begged you for anything.', { mood: 'grief' }],
          ['caocao', 'So that it can grow up, and avenge its mother?', { mood: 'grave' }],
          ['narrator', 'He has her strangled with a silk cord, and not killed with a sword, and he calls that a kindness. Xun Yu stands at the door, and is silent.'],
        ] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '下邳城外土山', en: 'A bare hill outside Xiapi' }, lines: [
          ['narrator', 'Then Cao Cao marches against the seventh name on the list. Liu Bei has taken Xu back, but he is beaten in one night, and runs north alone.'],
          ['narrator', "Guan Yu is cut off on a bare hill. Liu Bei's two wives are in the city below, in Cao Cao's hands. Zhang Liao climbs up to him alone."],
          ['zhangliao', 'I have not come to fight you, Yunchang. I have come to sit down beside you.'],
          ['guanyu', 'Then you have come to talk me into surrender. I look on death as going home. Go back down the hill, Wenyuan.'],
          ['zhangliao', 'You swore to die with your brother, and he is alive! If you die here today, who will guard his wives? Is that keeping your oath?'],
          ['guanyu', "...Then I have three conditions. I surrender to the Han, and not to Cao Cao. And no man is to come near my brother's wives.", { mood: 'grave' }],
          ['guanyu', 'And on the day I learn where my brother is, I go to him, if it is a thousand li away, or ten thousand.', { mood: 'grave' }],
          ['caocao', 'I am the Han, so he may have the first. The second is only good manners. But the third! Why should I feed a man who means to leave me?'],
          ['zhangliao', 'He loves Liu Bei because Liu Bei was kind to him, my lord. So be kinder than Liu Bei.'],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '許昌', en: 'Xuchang' }, lines: [
          ['narrator', "So Guan Yu comes to Xuchang. Cao Cao gives him feasts, gold, silk, and ten pretty girls. He sends the girls to wait on his brother's wives."],
          ['caocao', 'Your horse is thin, Yunchang. Do you know this one?'],
          ['guanyu', "That is Red Hare, Lu Bu's horse! ...I thank you, Lord Cao. I bow to you, and I bow to you again."],
          ['caocao', 'I gave you gold and pretty girls, and you never once bowed to me. Now you bow twice for a horse. Is a horse worth more?'],
          ['guanyu', 'He runs a thousand li in a day. On the day I hear where my brother is, I can be with him by evening.'],
          ['caocao', '...Ah.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'It is spring. Yuan Shao, who grew up with Cao Cao, holds four provinces north of the Yellow River. He is the strongest lord alive.',
          'He is coming south with seven hundred thousand men, to take the Emperor. Cao Cao has a tenth of that. He waits at Guandu, north of Xuchang.',
          "Before the army comes a proclamation. Yuan Shao's best writer, Chen Lin, has put down every wrong that Cao Cao ever did.",
        ] },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'Cao Cao is in bed with his old headache when they bring it to him. He reads it through to the end, and sits up in a cold sweat.'],
          ['caocao', 'He has my grandfather in here, and my father, and every grave I ever robbed. Who wrote this?'],
          ['xunyou', "Chen Lin, my lord. He is Yuan Shao's secretary."],
          ['caocao', 'My head has stopped aching! A man who writes like this deserves a better lord than Yuan Shao. Remember his name.'],
          ['guojia', 'Yuan Shao is slow to decide, and quick to doubt. He is given ten plans, and trusts none. We have one plan, my lord, and we shall keep to it.'],
          ['caocao', 'Then this is the plan. His general Yan Liang has crossed the river to Baima. We hit him there, before the others can join him.'],
        ] },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', "Guan Yu stands a little apart from the other officers. He is Cao Cao's guest, not his man, and he wants everybody to remember it."],
          ['guanyu', "Lord Cao, I say it once more, before them all. I surrendered to the Han, and not to you. My brother's wives are to be treated with honour."],
          ['guanyu', 'And on the day I learn where Liu Bei is, I go to him, however far it may be.'],
          ['caocao', 'I remember it all, Yunchang. Until that day, ride with me. I hope that it is a long way off.'],
        ] },
        { do: 'objective', text: 'Yan Liang has taken Baima. Gather the army at Guandu: the march on Baima starts next week.' },
        { do: 'toast', text: '<b>New: grain.</b> The army lives on Xun Yu\'s weekly convoys from Xuchang. Three weeks with empty granaries and it breaks.' },
      ],
    },
    // The proclamation reads the record of the earlier chapters.
    {
      id: 'proclamation_xu', trigger: 'start', when: { memory: 'xu_unanswered' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['xunyou', 'He writes about Xu province, my lord. So many were killed there that the river stopped. Nobody who saw it will say that he lies.'],
      ] }],
    },
    {
      id: 'proclamation_warned', trigger: 'start', when: { memory: 'warned_xiapi' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['guojia', 'He writes that you drowned Xiapi, my lord. He does not say that you gave the people three days to leave. Half of Xu knows that you did.'],
      ] }],
    },
    {
      id: 'proclamation_boshe', trigger: 'start', when: { memory: 'boshe_regret' },
      actions: [{ do: 'dialogue', place: 'guandu', lines: [
        ['caocao', 'Lü Boshe is in it too, of course. I have said before all my officers that I was wrong to kill him. Chen Lin may say it again.'],
      ] }],
    },

    // 2. Baima: Yan Liang cuts down two officers, and Guan Yu rides out (week 2). Guan Yu awakens when Yan Liang falls.
    {
      id: 'baima_call', trigger: 'week', when: { weekGte: 2, notFlag: 'baima_over', serves: { guanyu: 'wei', yanliang: 'yuan' } },
      actions: [
        { do: 'dialogue', place: 'baima', lines: [
          ['narrator', "Before the walls of Baima, Yan Liang sits under a parasol, and calls for Cao Cao's best man. Two officers ride out. Neither comes back."],
          ['xuhuang', 'Then I went, my lord. He caught my axe on his blade, and I could not hold it. I have never met an arm like that.'],
          ['caocao', 'Is there nobody in this whole army who can face him?'],
          ['chengyu', 'There is Guan Yu, my lord. All spring he has been waiting to repay your kindness, so that he can leave you with a clear conscience.'],
          ['guanyu', 'I will go. I have looked at this Yan Liang. He sits there like a man with his own head for sale.'],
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
          ['narrator', "Guan Yu rides Red Hare straight at Yuan Shao's army. The ranks open for him, because nobody there knows who he is."],
          ['yanliang', 'Only one rider? Let him come. I will ask him his name before I kill him.'],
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
          ['narrator', "It takes one stroke. Guan Yu rides back through ten thousand men with Yan Liang's head at his saddle, and nobody dares to stop him."],
          ['caocao', 'General, you are not a man. You are a god of war.'],
          ['guanyu', "That was nothing. My brother Zhang Fei could take a general's head from among a million men, as if he were picking a plum."],
          ['caocao', 'Write that inside your collars, all of you. If you ever meet Zhang Fei, take care.'],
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
          ['caocao', 'Bring wine, and warm it, as we did on the day he killed Hua Xiong.'],
          ['guanyu', 'That day, Lord Cao, the wine was still warm when I came back. Today you had not even poured it.'],
        ] },
      ],
    },
    {
      id: 'baima_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', loser: 'guanyu' },
      actions: [
        { do: 'dialogue', place: 'yanjin', lines: [
          ['narrator', "Yuan Shao's men close round Guan Yu before he can reach Yan Liang. He cuts his way out again, but Yan Liang still holds Baima."],
          ['guanyu', "I promised Lord Cao that man's head, and I have come back without it. Next time I shall bring it."],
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
        { do: 'dialogue', lines: [['guanyu', 'Here is the head that I promised you, Lord Cao. My debt is paid.']] },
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
          ['narrator', 'At Wancheng, General Zhang Xiu nearly killed Cao Cao. Now Yuan Shao offers him gold, but his adviser Jia Xu has brought him here instead.'],
          ['zhangxiu', 'Yuan Shao is strong, Lord Cao, and you are weak. Jia Xu says that this is the very reason to come to you. I hope that he is right.'],
          ['jiaxu', 'A strong lord hardly needs us, and will not thank us. A weak one is glad of every spear. And Lord Cao likes to be seen forgiving people.'],
          ['jiaxu', 'And whom could you better forgive, my lord, than the man who once nearly killed you?'],
          ['caocao', 'Now the whole realm will believe that I keep no grudges, and I owe it to you, Jia Xu. Come and sit beside me.'],
        ] },
        { do: 'toast', text: '<b>Zhang Xiu</b> and <b>Jia Xu</b> have joined you at Xuchang.' },
      ],
    },
    {
      id: 'xiu_door', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', memory: 'xiu_door_open' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['jiaxu', 'My lord read the letter that I sent him after Wancheng, and he answered it. He left the door open a crack. So here we are.'],
      ] }],
    },
    {
      id: 'xiu_son', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', notMemory: 'ang_lives' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['zhangxiu', 'Lord Cao. At Wancheng my men killed your son Cao Ang. I will not tell you that it was somebody else.'],
        ['caocao', 'I know what I lost at Wancheng, General. But this year I need good generals more than I need revenge.'],
      ] }],
    },
    {
      id: 'xiu_ang', trigger: 'week', when: { weekGte: 3, notFlag: 'xiu_here', memory: 'ang_lives' },
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['caoang', 'General Zhang. The last time we met, you were chasing me into a river.'],
        ['zhangxiu', 'And you were too quick for me. Today I am glad of it.'],
      ] }],
    },

    // 3b. A drummer (novel chapter 23): Jia Xu wants somebody to talk Liu Biao round, and Kong Rong knows just the man.
    {
      id: 'drummer', trigger: 'week', when: { since: { xiu_here: 1 }, notFlag: 'drum_done' },
      actions: [
        { do: 'flag', set: 'drum_done' },
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌相府', en: 'The Chancellor\'s hall, Xuchang' }, lines: [
          ['jiaxu', 'Liu Biao of Jing province still sits at our back, my lord. He loves a famous scholar. Send him one, and he will be our friend.'],
          ['kongrong', 'Then send Mi Heng, Lord Cao. He is twenty-four, and he has read every book. He has not yet met anybody whom he agrees with.'],
          ['narrator', 'Mi Heng comes to the hall. Nobody offers him a chair. He looks up at the ceiling, and then slowly all round the room.'],
          ['miheng', 'What a great big place this is! And there is not one man in it.', { mood: 'grave' }],
          ['caocao', 'Nobody? Here are Xun Yu, and Guo Jia, and Zhang Liao, and Xu Chu. Do you not see them?'],
          ['miheng', 'Xun Yu has such a sad face. Send him to funerals. And Xu Chu could mind the cows, if you gave him quiet ones.', { mood: 'wry' }],
          ['caocao', 'And what can you do?', { mood: 'angry' }],
          ['miheng', 'Everything. But I should be wasted in this hall.'],
          ['caocao', 'I am short of a drummer. You may beat the drum for my guests tomorrow night.', { mood: 'wry' }],
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '許昌相府', en: 'The next evening' }, lines: [
          ['narrator', 'Mi Heng comes in his old coat. A steward says that drummers must change. So he takes off everything, in front of the guests, very slowly.'],
          ['caocao', 'This is my hall! Have you no shame?', { mood: 'angry' }],
          ['miheng', 'I am only showing your guests what a clean man looks like. I thought that they might like to see one, for once.', { mood: 'grave' }],
          ['narrator', 'Then he dresses, and beats the drum. He plays so sadly that half the hall is in tears, and not one of them can say why.'],
          ['caocao', 'I wanted to shame him, and it is he who has shamed me.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'drummer', kind: 'reaction', scene: 'moon',
          prompt: 'Zhang Liao has his hand on his sword, and the whole hall is waiting. What does Cao Cao do with Mi Heng?',
          options: [
            { label: 'Send him to Liu Biao', zh: '遣', history: true, counsel: ['xunyu', 'If you kill him, my lord, people will say that you cannot bear to be laughed at. Let him go to Jing, and laugh at Liu Biao.'],
              effects: [{ flag: 'drum_sent' }, { rep: { dread: 1 } }, { annal: 'Cao Cao sent Mi Heng to Liu Biao. Mi Heng insulted him too, and was sent on to Huang Zu, who killed him over dinner.' }] },
            { label: 'Give him the drum, and a coat', zh: '釋', counsel: ['kongrong', 'He will say something dreadful about the coat, Lord Cao. But he will wear it.'],
              effects: [{ flag: 'drum_freed' }, { rep: { virtue: 2 } }, { annal: 'Mi Heng called Cao Cao\'s hall empty, to his face. Cao Cao gave him the drum, and a warm coat, and let him go home.' }] },
          ] },
      ],
    },

    // 4. Yan Ford: Xun You's bait, and Wen Chou (week 4 or later).
    {
      id: 'spies', trigger: 'week', when: { weekGte: 5, notFlag: 'spies_out', serves: { guojia: 'wei', jiaxu: 'wei' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['guojia', 'Yuan Shao has four advisers, my lord, and every night each of them prays for the ruin of the other three.'],
          ['jiaxu', 'In a house like that, my lord, somebody will open the door after dark, if the visitor is clever, and has brought a present.'],
          ['caocao', 'Then send somebody clever, and tell him not to be caught.'],
          ['jiaxu', 'If all goes well, my lord, he will not come home alone.'],
        ] },
      ],
    },
    { id: 'spies_open', trigger: 'week', when: { weekGte: 5, notFlag: 'spies_out' }, actions: [
      { do: 'flag', set: 'spies_out' },
      { do: 'toast', text: '<b>New in Domestic Affairs: Envoys.</b> Win over an enemy officer in the next town.' },
    ] },
    {
      id: 'ford_bait', trigger: 'week', when: { weekGte: 4, flag: 'baima_over', notFlag: 'ford_over', serves: { wenchou: 'yuan' } },
      actions: [
        { do: 'dialogue', place: 'yanjin', lines: [
          ['narrator', 'Wen Chou, the other great general of the north, crosses the river at Yan Ford with five thousand riders. Liu Bei rides at the rear.'],
          ['caocao', 'We cannot hold Baima. Take its people west along the river with us, and send the carts on ahead.'],
          ['xunyou', 'Put the carts behind us, my lord, out on the open road, where his riders will come to them first.'],
        ] },
        { do: 'choice', id: 'bait', kind: 'decision', place: 'yanjin',
          prompt: "Wen Chou's riders are close behind. What does Cao Cao do with the carts of grain and silver?",
          options: [
            { label: 'Leave them on the road as bait', zh: '餌', history: true, counsel: ['xunyou', 'Leave the carts, and some horses with them. When his men stop to help themselves, they will not be an army any more.'],
              effects: [{ flag: 'bait_left' }, { annal: 'At Yan Ford, Cao Cao left his baggage on the road, and Wen Chou\'s riders broke ranks to loot it.' }],
              actions: [{ do: 'supply', food: -40 }, { do: 'toast', text: 'The carts are left on the road: 40 food lost. Wen Chou\'s men will stop for them.' }] },
            { label: 'Close up, and guard the carts', zh: '守', counsel: ['yujin', 'Close up round the carts, my lord. An army that throws away its grain in spring goes hungry in summer.'],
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
          ['wenchou', 'Yan Liang and I are brothers in arms! Where is that red-faced one with the big blade? Bring him out, and let him try me!'],
          ['caocao', 'Stand still, all of you. Let them come to us.'],
        ] },
      ],
    },
    {
      id: 'ford_looted', trigger: 'battle_start', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', choice: { bait: 0 } },
      actions: [{ do: 'dialogue', lines: [
        ['narrator', "Wen Chou's riders reach the carts, and the carts are full. They forget the battle, and climb down from their horses to help themselves."],
        ['caocao', 'Now! To horse, and charge!'],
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
          ['narrator', 'Wen Chou falls at the ford. Yuan Shao had boasted that nobody alive could stand against him and Yan Liang.'],
          ['narrator', 'A prisoner says that a man with long arms and long ears rode at the rear, and got away. That can only be Liu Bei.'],
        ] },
        { do: 'effects', list: [{ annal: "Wen Chou, one of Yuan Shao's two great generals, fell at Yan Ford." }] },
      ],
    },
    {
      id: 'ford_lost', trigger: 'battle_end', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight', loser: 'caocao' },
      actions: [
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', "Wen Chou's riders drive Cao Cao off the road at the ford. He comes back to Guandu, covered in dust."],
          ['caocao', 'Let him have the road. A road feeds nobody. We shall see who is hungry first.'],
        ] },
      ],
    },
    {
      id: 'ford_after', trigger: 'battle_end', when: { att: 'wenchou', def: 'caocao', flag: 'ford_fight' },
      actions: [
        { do: 'unflag', set: 'ford_fight' },
        { do: 'flag', set: 'ford_over' },
        { do: 'objective', text: 'Yuan Shao is bringing his whole army to Yangwu. Hold Guandu and Yan Ford, and watch the grain.' },
      ],
    },

    // 5. The seal on the beam: Guan Yu hears where his brother is, and goes (week 8 or later).
    {
      id: 'seal_on_beam', trigger: 'week', when: { weekGte: 8, flag: 'ford_over', serves: { guanyu: 'wei' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', "A letter reaches Guan Yu from the north. His brother Liu Bei is alive, and he is in Yuan Shao's camp."],
          ['narrator', "He locks up every gift that Cao Cao gave him, hangs his seal of office from a beam, and leaves with his brother's wives."],
          ['guanyu', 'I have fought for Lord Cao, to repay his kindness. What I still owe him, I cannot repay. I go to my brother, as I said I would.'],
          ['xiahoudun', 'The best blade in the realm is riding off to Yuan Shao, and we stand here and wave? Close the passes, my lord!'],
          ['zhangliao', 'He told you on the day he came that he would go, my lord. He has kept every promise he made to you. Let him keep this one.'],
        ] },
        { do: 'choice', id: 'seal', kind: 'decision', place: 'xuchang',
          prompt: 'Guan Yu has given back every gift, and is riding north to find his brother. Does Cao Cao let him go?',
          options: [
            { label: 'Let him go', zh: '放', history: true, counsel: ['zhangliao', 'He has his lord, as we have ours. Send him a warm robe for the road, my lord, and people will tell the story for a hundred years.'],
              effects: [{ flag: 'yunchang_released' }, { remember: 'yunchang_released' }, { rep: { virtue: 4 } }, { loyalty: ['zhangliao', 5] },
                { annal: 'Cao Cao let Guan Yu go to his brother, and rode after him with a robe for the road.' }] },
            { label: 'Close the passes against him', zh: '阻', counsel: ['xiahoudun', "Write to every pass on the road north, my lord. If he is Yuan Shao's man now, let him fight his way there."],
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
          ['narrator', 'Cao Cao rides after him with only a few horsemen, and catches up with him at Baling Bridge. He has brought him a brocade robe.'],
          ['guanyu', 'Forgive me, Lord Cao, if I do not get down from my horse.'],
          ['narrator', 'Guan Yu takes the robe on the point of his blade, puts it round his shoulders, and rides north without looking back.'],
          ['caocao', 'He is a man of honour. That is why I wanted to keep him. It is also why I could not.'],
        ] },
        { do: 'toast', text: 'Guan Yu has gone north to Liu Bei, on Red Hare, with the Green Dragon Blade.' },
      ],
    },
    {
      id: 'seal_passes', trigger: 'week', when: { flag: 'yunchang_gone', notFlag: 'seal_told', choice: { seal: 1 } },
      actions: [
        { do: 'flag', set: 'seal_told' },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'There are five passes on the road north. At each of them stands an officer, with orders to stop Guan Yu. Not one of them can.'],
          ['narrator', "By the time he reaches the Yellow River, six of Cao Cao's officers are dead. The men at the passes were drawn from Xuchang."],
          ['caocao', 'I knew that he could not be stopped, and I sent good men to stop him. Those six are on my conscience.'],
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
          ['narrator', "Liu Bei talks his way out of Yuan Shao's camp, and turns up at Runan, south of Xuchang. A rebel called Gong Du gives him an army there."],
          ['liubei', 'Lord Cao is far away at Guandu, and only a scholar guards Xuchang. Brothers, the capital is two days from here.'],
          ['caoren', 'Those rebels have only just met Liu Bei, my lord. They do not trust him yet. Hit them now, and they will break. Give me the cavalry!'],
        ] },
        { do: 'toast', text: 'Liu Bei leads the rebels of Runan, and will raid Xuchang. Guard the capital, or take Runan.' },
      ],
    },
    {
      id: 'runan_falls', trigger: 'capture', when: { city: 'runan', to: 'player' },
      actions: [
        { do: 'supply', food: 40 },
        { do: 'dialogue', place: 'runan', lines: [
          ['narrator', 'Runan is taken, and its granaries are full. The rebels had stored up everything they took for the winter.'],
        ] },
        { do: 'toast', text: 'Runan is yours, and 40 food from its granaries.' },
      ],
    },
    {
      id: 'runan_liubei_gone', trigger: 'capture', when: { city: 'runan', to: 'player', flag: 'runan_open', notServes: { liubei: 'player' } },
      actions: [
        { do: 'status', officer: 'liubei', status: 'reserve' },
        { do: 'dialogue', place: 'runan', lines: [
          ['narrator', 'Liu Bei is not among the prisoners. He has gone south with the men he has left, to ask Liu Biao of Jing for shelter.'],
        ] },
      ],
    },
    {
      id: 'runan_letter', trigger: 'capture', when: { city: 'runan', to: 'player', memory: 'xuande_honoured' },
      actions: [{ do: 'dialogue', place: 'runan', lines: [
        ['narrator', "On a table in the governor's office lies a letter to Cao Cao, in a neat and careful hand."],
        ['liubei', 'Lord Cao: you once fed me at your own table. So I have not touched the grain here. A man who must fight you can do no more.'],
      ] }],
    },

    // 7. The long stand (week 10 or later): mounds, towers, and the thunder carts.
    {
      id: 'mounds', trigger: 'week', when: { weekGte: 9, flag: 'ford_over', notFlag: 'long_stand', owner: { guandu: 'player', yangwu: 'yuan' } },
      actions: [
        { do: 'flag', set: 'long_stand' },
        { do: 'ai', faction: 'yuan', aggression: 0.85 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', "Yuan Shao's army comes up to Guandu. It builds hills of earth, and towers on the hills, and shoots down into the camp all day long."],
          ['narrator', 'In the camp at Guandu, men walk about with shields held over their heads. They are too tired to curse the archers any more.'],
          ['caocao', 'He means to sit above us until we starve. Which of you knows how to bring down a tower?'],
        ] },
        { do: 'objective', text: "Hold Guandu. The arrow towers cost the camp men every week, and Yuan Shao's riders rob the grain carts.", hold: ['guandu'] },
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
          ['liuye', "I am Liu Ye, my lord. I can build a cart with a long arm and a sling. It throws stones as big as a man's chest, further than arrows fly."],
          ['caocao', 'How many, and how soon?'],
          ['liuye', 'Enough to answer every tower, my lord, in ten days. But I need a great deal of timber.'],
        ] },
        { do: 'choice', id: 'carts', kind: 'decision', place: 'guandu',
          prompt: 'Liu Ye can build carts that throw stones at the towers. Where does Cao Cao find the timber?',
          options: [
            { label: 'Buy it from the merchants', zh: '購', history: true, counsel: ['liuye', 'The merchants have timber and rope, my lord. They also know that there is a war, and they will ask double.'],
              effects: [{ flag: 'carts_built' }, { flag: 'carts_bought' }, { annal: 'Liu Ye built the thunder carts at Guandu, and the towers on Yuan Shao\'s mounds came down.' }],
              actions: [{ do: 'supply', gold: -80 }, { do: 'toast', text: 'The thunder carts cost 80 gold.' }] },
            { label: 'Use the gate towers of Xuchang', zh: '拆', counsel: ['manchong', 'The gate towers of Xuchang are good dry timber, my lord. The capital can do without them for one summer.'],
              effects: [{ flag: 'carts_built' }, { flag: 'walls_stripped' }, { annal: 'Liu Ye built the thunder carts at Guandu from the timber of Xuchang\'s gate towers.' }],
              actions: [{ do: 'fort', city: 'xuchang', add: -1 }, { do: 'toast', text: 'The walls of Xuchang are one level lower.' }] },
          ] },
        { do: 'flag', set: 'thunder_carts' },
        { do: 'losses', in: 'yangwu', troops: 0.9 },
        { do: 'dialogue', place: 'guandu', lines: [
          ['narrator', 'The carts are pushed up to the fence in the dark. At dawn the stones fly, and one after another the arrow towers come down.'],
          ['narrator', "Yuan Shao's men call them thunder carts, for the noise they make. They do not build any more towers."],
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
          ['narrator', 'Now that the towers are gone, Yuan Shao sets his men to digging. Tunnels creep toward the camp, under the dry ground.'],
          ['xunyou', 'Dig a trench inside our wall, my lord, long and deep. Every tunnel will have to come out at the bottom of it.'],
          ['narrator', "One after another the tunnels break through into the trench. Cao Cao's soldiers are sitting there, waiting for them."],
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
          ['xunyou', "Han Meng is bringing thousands of carts of grain to Yuan Shao's camp. He is brave, and he is careless. Send Xu Huang to burn them."],
          ['xuhuang', 'My scouts have watched that road for three nights, my lord. I even know where he stops to water his oxen.'],
          ['narrator', 'The carts burn all night on the north road. By breakfast Xu Huang is back at Guandu, with as much grain as his men can carry.'],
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
          ['narrator', 'The grain is low, and the men are worn out. Cao Cao writes to Xun Yu, who keeps Xuchang for him: should he fall back on the capital?'],
          ['xunyu', 'You have a tenth of his men, my lord, and yet you have held him by the throat for months. He has not come one step further.'],
          ['xunyu', 'Whoever gives way first will lose. Yuan Shao knows how to gather men, my lord. He does not know how to use them.'],
          ['xunyu', 'Something will happen, my lord. Something always happens to an army of that size. Hold on, and be ready for it.'],
          ['narrator', "With his letter comes the last grain in the capital, and even the Emperor's own store."],
        ] },
        { do: 'supply', food: 60 },
        { do: 'toast', text: 'Xun Yu sends 60 food from Xuchang. Hold.' },
      ],
    },
    {
      id: 'quartermaster', trigger: 'week', when: { weekGte: 16, flag: 'long_stand', notFlag: 'wuchao_burned' },
      actions: [
        { do: 'narrate', lines: [
          "The grain is running out. Cao Cao orders his quartermaster to measure out the men's food with a smaller scoop.",
          'Soon the men say that they are being cheated. Cao Cao sends for the quartermaster, and asks to borrow something from him: his head.',
          "It hangs over the gate now, with a notice beside it: this man gave short measure, and stole the army's grain.",
        ] },
        { do: 'choice', id: 'quartermaster', kind: 'reaction', place: 'guandu',
          prompt: 'The quartermaster has died for an order that Cao Cao gave him himself. What does Cao Cao do now?',
          options: [
            { label: 'Let the men believe the notice', zh: '認', history: true, counsel: ['guojia', 'The men are quiet again, my lord, and the small scoop saves grain. Better that they hate a dead thief than that they know we are starving.'],
              effects: [{ flag: 'scoop_kept' }, { rep: { dread: 3 } },
                { annal: 'At Guandu, Cao Cao put his quartermaster to death for the short measure he himself had ordered.' }],
              actions: [{ do: 'supply', food: 30 }, { do: 'toast', text: 'The small scoop goes on: 30 food saved.' }] },
            { label: 'Look after his family', zh: '恤', counsel: ['xunyou', "Send his widow his pay and a year's grain, my lord. In time the men will hear of it, and they will know whose order it was."],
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
          ['narrator', "It is night. Yuan Shao has thrown the family of his adviser Xu You into prison. Xu You walks out, with no boots on, to Cao Cao's camp."],
          ['narrator', 'Cao Cao is going to bed when they bring him the name. They were friends as boys. He runs out to the gate, and he has no shoes on either.'],
          ['caocao', 'Xu You, my old friend! If you have come over to me, this war is as good as won!'],
          ['xuyou', 'Before you say that, Mengde, tell me one thing. How much grain have you left?'],
        ] },
        { do: 'choice', id: 'xuyou', kind: 'decision', place: 'guandu',
          prompt: "There is grain for one month. Xu You, who was in the enemy's camp until tonight, asks how much is left. What does Cao Cao tell him?",
          options: [
            { label: '"Enough for a year"', zh: '年', counsel: ['caocao', "I shall tell him a year. He is an old friend, but he has come from the enemy's camp, and it is the middle of the night."],
              effects: [{ flag: 'told_year' }, { loyalty: ['xuyou', -5] }], actions: [XUYOU_LIED] },
            { label: '"Enough for half a year"', zh: '半', counsel: ['guojia', 'Say half a year, my lord. It is enough to sound strong, and little enough to sound honest.'],
              effects: [{ flag: 'told_half' }], actions: [XUYOU_LIED] },
            { label: '"Only enough for a month"', zh: '月', history: true, counsel: ['xunyou', 'Tell him the truth, my lord. He did not walk here barefoot to be lied to, and he can count our carts as well as we can.'],
              effects: [{ flag: 'told_truth' }, { loyalty: ['xuyou', 5] }, { annal: 'Xu You came over at night, and Cao Cao told him the truth: grain for a month.' }],
              actions: [{ do: 'dialogue', place: 'guandu', lines: [
                ['xuyou', 'Good. That is the truth, so I will tell you one. The password at Yuan Shao\'s grain store, Wuchao, is "Heavenly Granary".'],
              ] }] },
          ] },
        { do: 'join', officer: 'xuyou', faction: 'player', city: 'guandu', troops: 0.6 },
        { do: 'flag', set: 'wuchao_known' },
        { do: 'dialogue', place: 'guandu', lines: [
          ['xuyou', 'Yuan Shao keeps all his grain at Wuchao, forty li behind his camp. Chunyu Qiong guards it, and Chunyu Qiong drinks.'],
          ['xuyou', "Take picked men, and Yuan Shao's flags, and say that you have been sent to guard the stores. Burn them, and in three days he is finished."],
          ['xiahoudun', "It is a trap, my lord! Tonight he was still in Yuan Shao's camp. Will you stake the whole army on his word?"],
          ['caocao', 'He came barefoot, Yuanrang. A man who sets a trap puts his shoes on first.'],
        ] },
        { do: 'objective', text: 'The road to Wuchao is open. Burn the grain there. While you are away, Yuan Shao will strike at Guandu: leave it strong.' },
        { do: 'toast', text: 'The road from Guandu to <b>Wuchao</b> is open. Xu You, who knows the way, has joined you.' },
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
          ['dianwei', 'A man with no shoes came to the door that night, my lord, and said that he was your friend. I nearly sat on him.'],
          ['dianwei', 'If you go to burn that grain, I go with you. Last time you rode out at night, I was not there.'],
        ] },
        { do: 'toast', text: '<b>Dian Wei</b> lived through Wancheng. He leaves the tent door to ride to Wuchao.' },
      ],
    },

    // 10. Wuchao: the camp splits the same night. A march for Wuchao sends Zhang He and Gao Lan at Guandu.
    {
      id: 'raid_split', trigger: 'march', when: { player: true, through: 'wuchao', flag: 'wuchao_known', notFlag: 'wuchao_burned' },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['narrator', "In Yuan Shao's camp, a scout rides in. Cao Cao's men are on the road to Wuchao, where all the army's grain is stored."],
          ['zhanghe', 'My lord, if Wuchao is lost, we are all lost! Let me take the cavalry and save it.'],
          ['guotu', 'If Cao Cao has gone to Wuchao, his own camp is empty. Take Guandu, my lord, and he will have nowhere to come home to.'],
          ['yuanshao', 'Guo Tu is right. Jiang Qi, take the light horse to Wuchao. Zhang He, Gao Lan, take the heavy troops to Guandu.'],
          ['zhanghe', 'Guandu is a fortress, my lord. If we fail there, and Wuchao burns as well, we shall have nothing left.'],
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
          ['narrator', "In the dark, riders with Yuan Shao's flags come up the road to Wuchao. The sentries take them for friends, and let them through."],
          ['chunyuqiong', 'Who is shouting? Orders again? Tell them that the grain is safe! Nobody ever comes this far back. Here, fill this up.'],
          ['caocao', 'Bring the torches! Burn every stack and every cart. Nobody turns round until it is all on fire!'],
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
          ['narrator', "Yuan Shao's heavy troops attack Guandu in the dark, with ladders and rams. The men on the wall keep looking north, toward Wuchao."],
          ['caohong', 'My lord left this camp in my hands, and he will find it here when he comes back. Every man to the wall!'],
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
          "Wuchao burns until morning. A whole year's grain goes up in one night, and they can see the glow of it in both camps.",
          "Before the sun is up, every tent in Yuan Shao's camp has heard it: there is nothing left to eat.",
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
          "The news of Wuchao runs through Yuan Shao's great camp. Whole companies pick up what they can carry, and walk home to the north.",
          'A part of the fence is on fire, and nobody has been sent to put it out.',
        ] },
        { do: 'losses', in: 'yangwu', troops: 0.6 },
        { do: 'fort', city: 'yangwu', add: -2 },
        { do: 'objective', text: "Yuan Shao's army is breaking up, and the road to his camp is open. Take Yangwu." },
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
          ['guotu', 'My lord, Zhang He is glad that Wuchao burned, because it proves him right. That is why he would not fight at Guandu.'],
          ['narrator', "Zhang He hears that Yuan Shao means to arrest him. He burns his own siege towers, and rides over to Cao Cao's camp."],
          ['zhanghe', 'I am Zhang He. I told Yuan Shao how to save his grain, and he would not listen. I will not stay there to be blamed for it.'],
          ['caocao', 'Long ago Han Xin left a lord who would not listen, and won the whole realm for the Han. Welcome, General!'],
        ] },
        { do: 'join', officer: 'zhanghe', faction: 'player', city: 'guandu', troops: 0.7 },
        { do: 'effects', list: [{ annal: 'Zhang He and Gao Lan came over to Cao Cao at Guandu, after Guo Tu had slandered them to Yuan Shao.' }] },
        { do: 'toast', text: '<b>Zhang He</b> has come over to you at Guandu.' },
      ],
    },
    {
      id: 'gaolan_turns', trigger: 'week', when: { flag: 'wuchao_burned', serves: { gaolan: 'yuan' } },
      actions: [
        { do: 'join', officer: 'gaolan', faction: 'player', city: 'guandu', troops: 0.7 },
        { do: 'dialogue', place: 'guandu', lines: [['gaolan', 'Where Zhang He goes, I go. Besides, there is nothing left to eat over there.']] },
        { do: 'toast', text: '<b>Gao Lan</b> has come over to you at Guandu.' },
      ],
    },
    {
      id: 'yangwu_words', trigger: 'battle_start', when: { city: 'yangwu', kind: 'siege', player: true, flag: 'wuchao_burned' },
      actions: [
        { do: 'dialogue', place: 'yangwu', lines: [
          ['narrator', "Yuan Shao's great camp is half empty. He has put on his golden armour, and sits on a white horse in the gate, alone."],
          ['yuanshao', 'Mengde. We used to ride together when we were boys, and I was always in front. I never thought that you would pass me.'],
          ['caocao', 'You always had the better horse, old friend. I always knew the better road.'],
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
          ['narrator', 'Yuan Shao flees over the Yellow River with his son and eight hundred riders. He leaves behind his camp, and most of his army.'],
          ['narrator', "In his tent are books, silk, treasure, and a chest of letters. Cao Cao's own officers wrote them, in secret, to Yuan Shao."],
          ['xunyou', 'Every name is here, my lord. These are the men who thought that you would lose, and wanted a friend on the other side.'],
        ] },
        { do: 'choice', id: 'letters', kind: 'decision', place: 'yangwu',
          prompt: "A chest of letters from Cao Cao's own officers to the enemy. What does he do with them?",
          options: [
            { label: 'Burn them unread', zh: '焚', history: true, counsel: ['caocao', 'When Yuan Shao was so strong, even I was not sure that I would live. How can I blame the others? Burn them.'],
              effects: [{ flag: 'letters_done' }, { flag: 'letters_burned' }, { remember: 'letters_burned' }, { rep: { virtue: 4 } },
                { annal: 'In Yuan Shao\'s tent at Guandu, Cao Cao burned his own officers\' letters to the enemy unread.' }] },
            { label: 'Read every one', zh: '閱', counsel: ['xunyou', 'Read them, my lord, and say nothing. You will know who they are, and they need never know that you know.'],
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
          ['narrator', 'Ju Shou is brought in, tied. He had told Yuan Shao to sit still and let Cao Cao starve, and Yuan Shao put him in chains for it.'],
          ['jushou', 'I do not surrender! Your soldiers caught me, and that is all! Write it down that way, Lord Cao!'],
          ['caocao', 'If I had had you beside me, the realm would be at peace by now. Stay, and help me to finish it.'],
          ['narrator', 'Within the week, Ju Shou steals a horse to ride home to his family in the north, and is caught. He will not promise to stay.'],
          ['caocao', 'He must die, then. Bury him on the river bank, facing north, and write on the stone: a loyal man.'],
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
          ['caocao', 'Guandu is the door to Xuchang. If it stays open for a week, Yuan Shao walks in. Every man who can ride, back to the camp!'],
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
      actions: [{ do: 'toast', text: 'Five weeks to winter. If Yuan Shao\'s camp at Yangwu still stands at the end of week 30, the campaign is lost.' }],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_repay', trigger: 'week', when: { flag: 'baima_over', notFlag: 'yunchang_gone', weekGte: 3 },
      actions: [
        { do: 'nighttalk', pair: ['zhangliao', 'guanyu'], effects: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { loyalty: ['zhangliao', 5] }], lines: [
          ['narrator', 'It is night. Cao Cao has sent Zhang Liao to find out whether Guan Yu means to stay. Both of them know it, and neither says so.'],
          ['zhangliao', 'Lord Cao treats you better than any man in this army, Yunchang. Will you stay with us?'],
          ['guanyu', 'I know how well he treats me, Wenyuan. But I swore to live and die with my brother, and I cannot break my word.'],
          ['guanyu', 'I will not go while I am still in his debt. First I will repay him on the battlefield. Then I will go.'],
          ['zhangliao', 'If I tell him that, he may never send you into battle again.'],
          ['guanyu', 'Then tell him all of it. I have never lied to him, and I will not begin now.'],
        ] },
      ],
    },
    {
      id: 'night_robe', trigger: 'week', when: { flag: 'baima_over', notFlag: 'yunchang_gone', weekGte: 5 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'guanyu'], effects: [{ deed: ['guanyu', 'Wore his brother\'s old robe over Cao Cao\'s new one'] }, { rep: { virtue: 1 } }], lines: [
          ['narrator', 'It is night. Cao Cao gave Guan Yu a robe of green brocade. Now he sees it underneath an old one, worn thin at the elbows.'],
          ['caocao', 'Is my robe not good enough to be seen, Yunchang? You wear it underneath.'],
          ['guanyu', 'My brother gave me the old one, Lord Cao. When I wear it, I see his face. I cannot cover up his gift with yours.'],
          ['caocao', 'A loyal man, down to his sleeves. One day I must find you a gift that you cannot cover up.'],
        ] },
      ],
    },
    {
      id: 'night_strategists', trigger: 'week', when: { flag: 'long_stand', weekGte: 11 },
      actions: [
        { do: 'nighttalk', pair: ['guojia', 'jiaxu'], effects: [{ bond: ['guojia', 'jiaxu', 'friend'] }, { loyalty: ['jiaxu', 5] }], lines: [
          ['narrator', 'It is night. Guo Jia and Jia Xu, the two cleverest men in the camp, share a jar of wine over a map. Neither of them looks at it.'],
          ['guojia', 'At Wancheng you nearly killed my lord. Tonight you drink his wine. How do you sleep, Wenhe?'],
          ['jiaxu', 'Lightly, Fengxiao. I have served several lords. The ones who slept soundly are dead.'],
          ['guojia', 'And this one?'],
          ['jiaxu', 'He is the first who has ever let me finish a sentence. I mean to keep him alive.'],
        ] },
      ],
    },
    {
      id: 'night_ration', trigger: 'week', when: { flag: 'long_stand', notFlag: 'wuchao_burned', any: [{ hungryGte: 1 }, { weekGte: 16 }] },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Ate half rations so his lord could eat'] }], lines: [
          ['narrator', 'It is night, and the whole army is on short rations. Xu Chu brings Cao Cao a bowl of millet, and stands at the door while he eats.'],
          ['caocao', "This is more than one man's ration, Xu Chu. Where did it come from?"],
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
      start: ['Hebei\'s finest blade is here. Who is first?'],
      idle: ['Is Cao Cao out of officers already?', 'Send me someone who can lift his weapon.'],
      duelStart: ['Yan Liang of Hebei. Say your name quickly, {foe}.'],
      duelWin: ['Next! Bring me the next one.'],
      vs: {
        guanyu: { duelStart: ['Who are you? Wait. Who are you?'] },
        xuhuang: { duelStart: ['You again, with the axe? Did you not learn the first time?'] },
      },
    },
    wenchou: {
      style: 'fierce',
      idle: ['Keep together. Keep together, I said!'],
      duelStart: ['Wen Chou! Yan Liang and I are as brothers. You face us both, {foe}!'],
      duelWin: ['That is one for Yan Liang.'],
      vs: {
        guanyu: { duelStart: ['You are the one who rode at Yan Liang! Now turn round, and ride at me!'] },
        caocao: { duelStart: ['Cao Cao himself! Whoever takes your head ends the war!'] },
      },
    },
    yuanshao: {
      style: 'proud',
      start: ['The house of Yuan has not lost a war in four generations.', 'Archers, shoot! Let the sky go dark!'],
      idle: ['Ten men for every one of his. Why is it taking so long?'],
      losing: ['Tian Feng told me that this would happen. Nobody is to say his name!'],
      duelStart: ['Yuan Shao. You know my house, {foe}. Kneel to it.'],
      duelWin: ['Is that all? I have a council at noon.'],
      vs: {
        caocao: { duelStart: ['We were boys together in Luoyang, Mengde. Today I take everything you have.'] },
      },
    },
    zhanghe: {
      style: 'proud',
      start: ['Forward, riders of the north! And keep the line pretty.'],
      idle: ['They gave me an order. I shall improve it on the way.'],
      duelStart: ['Zhang He of Hejian. I will be quick, {foe}.'],
    },
    hanmeng: {
      duelStart: ['Han Meng. I have never lost a fight I started, {foe}.'],
    },
    jiangqi: {
      start: ['Light horse, form on me. We ride all night if we must.'],
    },
    gaolan: {
      duelStart: ['Gao Lan. I go where Zhang He goes, {foe}, and he is in front.'],
    },
    chunyuqiong: {
      start: ['Guard the grain! And the jars! Guard the jars first!'],
      idle: ['Nobody told me they were coming. Nobody tells me anything.'],
      duelStart: ['Chunyu Qiong, Colonel of the Western Garden. I outrank you, {foe}.'],
    },
    jushou: {
      style: 'wise',
      start: ['Be patient. We have grain, and they have none. Time is on our side.'],
      idle: ['Guard the grain. I said it at every council, and nobody listened. Guard the grain!'],
      duelStart: ['I told my lord not to fight this battle, {foe}. I shall fight it all the same.'],
    },
    guotu: {
      start: ['Forward! Whoever fails here, it will not be me.'],
      duelStart: ['My lord listens to nobody but me, {foe}. Who listens to you?'],
    },
    gongdu: {
      start: ['Runan is ours! Take what they have!'],
      duelStart: ['I am Gong Du of Runan. I was a Yellow Turban, {foe}, and I still am!'],
    },
    liubei: {
      style: 'steady',
      idle: ['Lord Cao fed me for a whole winter. I wish that somebody else had to fight him today.'],
      vs: {
        caocao: { duelStart: ['You kept a generous table, Lord Cao. I hope that you will forgive me for leaving it.'] },
      },
    },
    guanyu: {
      style: 'proud',
      vs: {
        yanliang: { idle: ['I owe Lord Cao a great deal. Today is a good day to repay it.'] },
        wenchou: { duelStart: ['You were asking for the red-faced one, Wen Chou. Here I am.'] },
      },
    },
    caocao: {
      style: 'proud',
      duelStart: ['I am Cao Cao. You have heard of me, {foe}. Most of it is true.'],
      vs: {
        yuanshao: { start: ['He has ten times our men, and we have all the luck. Forward!', 'Yuan Shao cannot make up his mind. We can. Forward!'], idle: ['Hold steady. He has more men, and we have better heads.'], duelStart: ['You always had more of everything, old friend, except sense.'] },
      },
    },
    xiahoudun: {
      style: 'fierce',
      vs: {
        yuanshao: { start: ['The men of the north? There are only more of them to hit.'] },
        yanliang: { start: ['The men of the north? There are only more of them to hit.'] },
        wenchou: { start: ['The men of the north? There are only more of them to hit.'] },
      },
    },
    xuchu: {
      style: 'fierce',
      start: ['Fight first, eat after. If there is anything to eat.'],
    },
    zhangliao: {
      style: 'steady',
      start: ['I am Zhang Liao, and I ride for Lord Cao now. Come and see what he won!'],
    },
    caohong: {
      duelStart: ['I am Cao Hong. I once gave my lord my horse, {foe}. Today I will give him your head!'],
    },
    xuyou: {
      style: 'wise',
      start: ['I know their camp better than they do. Follow me.'],
    },
    liuye: {
      style: 'wise',
      idle: ['Measure twice, and shoot once.'],
      duelStart: ['I am Liu Ye. I am more use behind a cart than in front of one, {foe}.'],
    },
  },
};
