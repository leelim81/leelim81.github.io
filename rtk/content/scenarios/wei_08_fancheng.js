// Chronicle, Wei path, Chapter 9: "The Flood at Fan Castle" (219 AD), with the epilogue of the path (220 AD).
// Beats follow docs/WEI_PLAN.md §3.4 and the map of docs/CONTENT_PLAN.md §2.8, with these changes, made so the
// chapter plays well:
//  - Coordinates are stylised. Xuchang and Wan are in the north; the seven armies camp in the low ground at Zengkou,
//    north of Fan, and the old walls of Yancheng stand on a rise beside it. Guan Yu's siege camp at Sizhong is on
//    the river west of Fan. Jiangling, Gong'an, Maicheng and Lukou in the south are the stage for what Wu does:
//    Cao Cao never marches there (the river road is Guan Yu's, lock `never`).
//  - Nothing new is taught. Weeks 1 to 5 are quiet: the coffin, the duel, the rain. In week 6 the Han floods: every
//    officer of Wei standing in Zengkou loses most of his men, Yu Jin yields if he is there, and Pang De makes his
//    last stand on the dyke if he is there. An officer moved off the low ground in time is spared (the hidden way
//    to save Pang De; Cheng He names the rise at Yancheng in week 4). Fan floods too: the walls count for less and
//    the garrison thins each week (and is cut off from supply if Yancheng and Zengkou are both lost).
//  - The valley at Zengkou is a lake from the flood until the water falls, and the roads to Sizhong are shut to
//    Wei until Xu Huang's twelve camps have come in: both in week 12 (flag `relief`). Until then the chapter is
//    a defence of Fan, which Guan Yu reaches by boat. Fan taken by storm must be won back before the end of the next week
//    (as Guandu was); Fan given up on Man Chong's choice is not stormed, but the siege must then be broken and
//    the city won back before week 18 ends, not week 24 (a second deadline that runs on the flag `fan_given`).
//    Wan is the last wall before the capital: lose it and the chapter is lost.
//  - Lü Meng's white robes come in week 15 (week 13 if Sun Quan's letter was kept secret), or the week after the
//    siege is broken. When the siege is broken and Jing has fallen, the story runs out by itself: Maicheng, the
//    head, and the epilogue of 220. The week limit stops counting once the siege is broken (`unless`).
//  - Guan Yu and his officers are `elusive`: the story needs them at Maicheng. Wu never marches on its own.
//  - Gong'an is kept (Fu Shiren opens it); the beacon towers and Linju are told, not built.

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const WU = { armor: '#a8322a', trim: '#e8c060', cloth: '#5a1a14', plume: '#ff9a8a' };
const SHU = { armor: '#2f7a3a', trim: '#d8c070', cloth: '#1d3a22', plume: '#8fe0a0' };

// 1. The coffin: Guan Yu comes up to look at the seven armies, and Pang De rides out alone.
const COFFIN_FIGHT = { do: 'fight', att: 'guanyu', def: 'pangde', road: ['sizhong', 'zengkou'], sup: {} }; // the two of them, and their own men
// 2. The dyke: Pang De's last stand in the flood, with what the water has left him.
const DYKE_FIGHT = { do: 'fight', att: 'guanyu', def: 'pangde', road: ['sizhong', 'zengkou'], sup: { guanyu: ['zhoucang'] } };

// Second winds (battle.js bossWatch). Three are the player's own; the last is Guan Yu's, inside his rings.
const ARROW = { at: 0.55, heal: 0.2, atk: 1.35, def: 1.15, secs: 20, zh: '一箭中額', en: 'THE ARROW FINDS ITS MARK', line: 'They call me the White Horse General. Guan Yunchang, look up!' };
const COFFIN = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.3, secs: 25, zh: '抬櫬決死', en: 'I BROUGHT MY OWN COFFIN', line: 'A good general does not run from death to keep his life. Today is the day I die.' };
const SWORN = { at: 0.45, heal: 0.25, atk: 1.15, def: 1.4, secs: 30, zh: '誓守樊城', en: 'THE OATH ON THE WALL', line: 'We swore it on the white horse. Not one step back from this wall!' };
const SHAKES = { at: 0.45, heal: 0.25, atk: 1.3, def: 1.25, secs: 25, zh: '威震華夏', en: 'HIS NAME SHAKES THE REALM', line: 'Ten rings or none, I am still Guan Yunchang. Come and learn what that means.' };

// The night of the flood: week 6. Every event of it shares this condition, so all are taken together, in order.
const FLOOD = { weekGte: 6, notFlag: 'flood' };
// The white robes: week 15, week 13 if Sun Quan's letter was kept secret, or the week after the siege is broken.
// From that week Guan Yu's side is `baseless` (events.js): no city of his is supplied, so none refills or rebuilds.
// (Before, the supply rule made his best remaining city the new base when Jiangling fell. A Fan he held then
// filled to 85 men in a hundred and raised its wall back to 3, and giving the city up lost the chapter.)
// An alliance the player makes with Sun Quan (js/envoys.js, event `wu_sworn`) is worth two weeks, like the silence; both, three.
const ROBES = { flag: 'wu_asked', any: [{ weekGte: 15 }, { weekGte: 13, flag: 'letter_kept' }, { weekGte: 13, flag: 'wu_ally' }, { weekGte: 12, since: { letter_kept: 0, wu_ally: 0 } }, { since: { siege_broken: 1 } }] };
// What the water leaves of an army camped in the low ground (share of its men kept).
const FLOOD_KEEP = 0.3;
// Guan Yu's boats take the drowned valley. Nobody camps in it until the water falls (event `twelve_camps`).
const VALLEY_LOST = [{ do: 'owner', city: 'zengkou', faction: 'shu' }];
// After thirty years: Cao Cao's answer to the news of Yu Jin (one choice, offered by whichever event brings the news).
const THIRTY_YEARS = { do: 'choice', id: 'thirty_years', kind: 'reaction', place: 'xuchang',
  prompt: 'Yu Jin has yielded to Guan Yu after thirty years of service. What does Cao Cao say of him before the court?',
  options: [
    { label: 'He was less than Pang De', zh: '嘆', history: true, counsel: ['xiahoudun', 'He knelt with an army behind him, my lord. Say what every soldier is thinking, so that the next general hears it too.'],
      effects: [{ flag: 'yujin_judged' }, { rep: { dread: 2 } }, { loyalty: ['xiahoudun', 5] },
        { annal: 'Cao Cao said of Yu Jin: thirty years I knew him, and in danger he was less than Pang De.' }] },
    { label: 'It was the river that beat him', zh: '恕', counsel: ['simayi', 'He was beaten by a river, my lord, not in a battle. Thirty thousand men are alive who would be in the Han. Let judgement wait.'],
      effects: [{ flag: 'yujin_pitied' }, { rep: { virtue: 2 } }, { loyalty: ['simayi', 5] },
        { annal: 'Cao Cao said of Yu Jin: a river beat him, and thirty thousand men are alive who would have drowned.' }] },
  ] };
// Guan Yu's field army: from the white robes on, none of them marches again.
const JING_ARMY = ['guanyu', 'guanping', 'zhoucang', 'liaohua'];
// The siege is broken when the rings at Sizhong are taken and Fan is in Cao Ren's hands, whichever comes last.
const SIEGE_BROKEN = [
  { do: 'flag', set: 'siege_broken' },
  { do: 'flood', city: 'fancheng', off: true },
  { do: 'ai', faction: 'shu', aggression: 0, holds: JING_ARMY },
  { do: 'effects', list: [{ annal: 'The rings at Sizhong were broken and the siege of Fan was lifted. Guan Yu fell back to his boats.' }] }, // (Cao Ren's deed: events `deed_fan_*`)
  { do: 'objective', text: 'The siege of Fan is broken. Guan Yu has the river still, and Wu at his back.' },
  { do: 'toast', text: '<b>The siege of Fan is broken.</b> The week limit no longer counts. What Wu does next will finish it.' },
];
// Maicheng, the head, and the two nights of the epilogue each wait a week on the one before.
const HEAD = { since: { maicheng: 1 }, notFlag: 'yunchang_buried' };
const EPI_A = { since: { yunchang_buried: 1 }, notFlag: 'huatuo_over' };
const EPI_B = { since: { huatuo_over: 1 }, notFlag: 'han_closed' };
// One telling of a verse of the ending (see `finale`).
const SAY = (when, text) => ({ when, text });

export default {
  id: 'wei_08_fancheng',
  path: 'wei',
  chapter: 9,
  title: 'The Flood at Fan Castle',
  zh: '樊城之戰',
  year: 219,
  season: 'Autumn', // week 1 is the first week of autumn; the rains come in its middle, the end in deep winter
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 74.
  act: { n: 4, zh: '三分天下', en: 'Three Thrones' },
  couplet: { zh: '龐令明抬櫬決死戰　關雲長放水淹七軍', en: 'Pang Lingming bears his coffin to a fight to the death. Guan Yunchang looses the water on seven armies.' },
  blurb: 'Guan Yu comes north with the river behind him. Hold Fan through the rains, gather the relief at Wan, break his rings of stakes, and let the south do the rest.',
  region: { lon: [110.85, 114.45], lat: [29.05, 34.55] },
  camera: { city: 'fancheng', distance: 72 },
  resources: { gold: 260, food: 560 },
  castleScale: 0.8,
  ending: { victory: { zh: '魏武', city: 'xuchang' }, defeat: { zh: '樊城', city: 'fancheng' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xuchang', ai: 'player' },
    // Guan Yu keeps to his lines until the rains (graceWeeks 9 is week 7 on Hard, and the flood of week 6 ends the
    // grace on every setting; the coffin duel is the story's), then comes on with the water.
    shu: { id: 'shu', name: 'Guan Yu', title: "Guan Yu's Jing Army", zh: '蜀', ruler: 'guanyu', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'jiangling', ai: 'aggressive', aggression: 0.3, graceWeeks: 9, maxPlans: 1, maxAttackers: 2 },
    // Wu never marches on its own: the white robes are the story's (event `white_robes`).
    wu: { id: 'wu', name: 'Sun Quan', title: "Sun Quan's Wu", zh: '吳', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'lukou', ai: 'aggressive', aggression: 0, graceWeeks: 99, maxPlans: 0, maxAttackers: 1 },
  },
  // Sun Quan is Liu Bei's ally by marriage and Cao Cao's vassal by letter, and neither has cost him anything yet.
  relations: [['shu', 'wu', 'ally'], ['wei', 'wu', 'neutral']],

  cities: [
    // the capital and the city where the relief gathers
    { id: 'xuchang', name: 'Xuchang', zh: '許都', lon: 113.75, lat: 34.05, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 5 },
    { id: 'wan', name: 'Wan', zh: '宛', lon: 112.55, lat: 33.52, size: 2, kind: 'city', role: 'granary', owner: 'wei', fort: 3 },
    // north of Fan: the old walls on the rise, and the valley mouth where the seven armies camp
    { id: 'yancheng', name: 'Yancheng', zh: '偃城', lon: 112.9, lat: 32.87, size: 1, kind: 'camp', role: 'gate', owner: 'wei', fort: 1 },
    { id: 'zengkou', name: 'Zengkou', zh: '罾口川', lon: 112.15, lat: 32.83, size: 1, kind: 'camp', role: 'ford', owner: 'wei', fort: 1, farm: 1 },
    // the two cities that face each other across the Han
    { id: 'fancheng', name: 'Fan', zh: '樊城', lon: 112.4, lat: 32.2, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 4 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 112.05, lat: 31.57, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 3 },
    // Guan Yu's siege camp on the river, with his boats behind it
    { id: 'sizhong', name: 'Sizhong', zh: '四冢', lon: 111.55, lat: 32.48, size: 1, kind: 'camp', role: 'port', owner: 'shu', fort: 2, farm: 2 },
    // behind him: his base, the two men he left to keep it, and the town where it ends
    { id: 'jiangling', name: 'Jiangling', zh: '江陵', lon: 112.2, lat: 30.3, size: 2, kind: 'city', role: 'granary', owner: 'shu', fort: 4 },
    { id: 'gongan', name: "Gong'an", zh: '公安', lon: 112.65, lat: 29.6, size: 1, kind: 'city', role: 'city', owner: 'shu', fort: 2 },
    // (the richest ground Guan Yu has left once Jiangling is gone: his supply is counted from here then, so his
    // army before Fan is cut off, gets no more men and fights hungry: game.js supply)
    { id: 'maicheng', name: 'Maicheng', zh: '麥城', lon: 111.5, lat: 30.8, size: 1, kind: 'city', role: 'farm', owner: 'shu', fort: 1, farm: 5, market: 2 },
    // Wu, across the great river
    { id: 'lukou', name: 'Lukou', zh: '陸口', lon: 113.8, lat: 29.83, size: 2, kind: 'city', role: 'port', owner: 'wu', fort: 3 },
  ],
  // Locked roads are shut to Cao Cao and open to the side named in `by`. The roads to Sizhong open when the relief
  // is ready (`relief`); the crossing to Xiangyang closes with the flood, and the valley roads close while the
  // valley is under water (`shut`); the south is never Cao Cao's.
  roads: [
    ['xuchang', 'wan'], ['wan', 'yancheng'],
    // Fan given up to the flood (the choice `white_horse`) cannot be come at again until the water falls
    ['yancheng', 'fancheng', { shut: 'fan_ringed', by: 'shu' }],
    // the valley is a lake from the flood until the water falls (week 12): no road into it, for either side
    ['wan', 'zengkou', { shut: 'valley_drowned' }], ['yancheng', 'zengkou', { shut: 'valley_drowned' }], ['zengkou', 'fancheng', { shut: 'valley_drowned' }],
    ['fancheng', 'xiangyang', { shut: 'flood' }],
    ['sizhong', 'fancheng', { lock: 'relief', by: 'shu' }], ['sizhong', 'zengkou', { lock: 'relief', by: 'shu' }],
    ['sizhong', 'jiangling', { lock: 'never', by: 'shu' }],
    ['jiangling', 'gongan', { lock: 'never', by: 'shu' }], ['jiangling', 'maicheng', { lock: 'never', by: 'shu' }],
    ['gongan', 'lukou', { lock: 'never', by: 'wu' }],
  ],

  // Dialogue-only speakers.
  npcs: [
    { id: 'jiangji', name: 'Jiang Ji', zh: '蔣濟', faction: 'wei', look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#2a2018', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'caozhi', name: 'Cao Zhi', zh: '曹植', faction: 'wei', look: { body: 'slim', skin: '#ecc8a4', ...WEI, armor: '#3a4a6a', helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'chenghe', name: 'Cheng He', zh: '成何', faction: 'wei', look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#5a4030', cape: false } },
    { id: 'huatuo', name: 'Hua Tuo', zh: '華佗', faction: 'wei', look: { body: 'old', skin: '#e3b48c', armor: '#8a8370', trim: '#c8b890', cloth: '#d8d2c0', plume: '#c8b890', helm: 'none', hair: '#d8d8d0', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: false } },
    { id: 'caoang', name: 'Cao Ang', zh: '曹昂', faction: 'wei', look: { body: 'male', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#2a2018', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: true } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4). Each is a line at the first council; none changes a number
  // by more than a few points.
  onMemory: {
    huarong_debt: { line: ['caocao', 'At Huarong he turned his horse aside and let me pass. The debt is paid, so now he comes north with a clear heart. That is the danger.'] },
    huarong_blood: { line: ['caocao', 'At Huarong I cut my way through him, and nothing has been owed since. He comes north as a stranger. So be it.'] },
    chained: { line: ['yujin', 'At Red Cliffs we chained the ships, my lord, and they burned together. I keep my seven camps close together still. It is how I was taught.'] },
    unchained: { line: ['yujin', 'At Red Cliffs we kept the ships free and still lost the river, my lord. The north fights on dry ground. I have camped on dry ground.'] },
    went_back: { line: ['caocao', 'At Hefei, Wenyuan had cut his way out, and went back in for three hundred men. If I have to send for somebody, I shall send for him.'] },
    xunyu_visited: { line: ['caocao', 'I took Wenruo some soup, at the end. He said he had thought I served the Han. I have had seven years to find an answer.'] },
    pangde_seen: { effects: [{ loyalty: ['pangde', 5] }], line: ['caocao', 'I marked Pang De at the Wei river eight years ago, on that white horse. I do not need a coffin to tell me what he is.'] },
    hansui_turned: { line: ['xiahoudun', 'Han Sui came over to us at Tong Pass and never looked back, my lord. The men of the west keep a bargain. Pang De will keep his.'] },
    ang_lives: { effects: [{ loyalty: ['caopi', -5] }], line: ['caoang', 'Father, let me go to Wan with the relief. I have stood in your councils for twenty years. I would like to stand in a line again.'] },
  },

  officers: [
    // Xuchang: the king, his old guard, and the adviser he has begun to watch
    { id: 'caocao', faction: 'wei', city: 'xuchang', lv: 23, items: ['yitian'] },
    { id: 'xuchu', faction: 'wei', city: 'xuchang', lv: 23 },
    { id: 'xiahoudun', faction: 'wei', city: 'xuchang', lv: 23 },
    { id: 'simayi', faction: 'wei', city: 'xuchang', lv: 20 },
    { id: 'caopi', faction: 'wei', city: 'xuchang', lv: 19 },
    // Wan: Xu Huang, with an army that is half recruits (event `green_army`)
    { id: 'xuhuang', faction: 'wei', city: 'wan', lv: 23 },
    // Fan and Xiangyang
    { id: 'caoren', faction: 'wei', city: 'fancheng', lv: 23 },
    { id: 'manchong', faction: 'wei', city: 'fancheng', lv: 19, name: 'Man Chong', zh: '滿寵', war: 62, lead: 82, int: 84, troops: ['shield', 'archer'], special: { name: 'The White Horse Oath', zh: '沉馬為誓', kind: 'rally', power: 1.05 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#e8e4dc', cape: true }, quote: 'Mountain water comes fast and goes fast. We stay.' },
    { id: 'niujin', faction: 'wei', city: 'fancheng', lv: 18, name: 'Niu Jin', zh: '牛金', war: 80, lead: 66, int: 40, troops: ['cavalry', 'sword'], special: { name: 'Three Hundred Riders', zh: '三百突騎', kind: 'stampede', power: 0.95 }, look: { body: 'large', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'axe', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Three hundred of us rode into six thousand at Jiangling. The general came back for me.' },
    { id: 'lvchang', faction: 'wei', city: 'xiangyang', lv: 16, name: 'Lu Chang', zh: '呂常', war: 70, lead: 74, int: 55, troops: ['spear', 'shield'], special: { name: 'Xiangyang Stands', zh: '襄陽固守', kind: 'quake', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'Xiangyang has not opened its gates, and it will not.' },
    // Zengkou: the seven armies, and the man who brought his coffin
    { id: 'yujin', faction: 'wei', city: 'zengkou', lv: 22, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'old', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#8a8a84', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    { id: 'pangde', faction: 'wei', city: 'zengkou', lv: 22, items: ['coffin'], look: { ...WEI, horse: '#ece8e0' }, quote: 'I brought my own coffin. One of us will need it.' },
    // from Jiangxia with the first camps (event `first_camps`), and from Hefei, late (event `zhangliao_comes`);
    // and, if chapter 3 remembers him alive, Dian Wei (event `dianwei_rides`)
    { id: 'wenpin', faction: null, status: 'reserve', city: 'wan', lv: 21 },
    { id: 'zhangliao', faction: null, status: 'reserve', city: 'wan', lv: 24, look: { ...WEI } },
    { id: 'dianwei', faction: null, status: 'reserve', city: 'xuchang', lv: 23 },

    // Guan Yu's army before Fan. None of them is ever taken (`elusive`): the story needs them at Maicheng.
    { id: 'guanyu', faction: 'shu', city: 'sizhong', lv: 27, elusive: true, items: ['greendragon'], quote: 'I am Guan Yunchang. The whole realm knows the name.' },
    { id: 'guanping', faction: 'shu', city: 'sizhong', lv: 21, elusive: true },
    { id: 'zhoucang', faction: 'shu', city: 'sizhong', lv: 20, elusive: true, look: { ...SHU } },
    { id: 'liaohua', faction: 'shu', city: 'sizhong', lv: 19, elusive: true, look: { ...SHU } },
    // the two men he left behind, and threatened before he marched
    { id: 'mifang', faction: 'shu', city: 'jiangling', lv: 15, hold: true, elusive: true, name: 'Mi Fang', zh: '糜芳', war: 58, lead: 56, int: 48, troops: ['shield', 'archer'], special: { name: 'Keeper of the Stores', zh: '守倉', kind: 'rally', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'He said he would deal with me when he came back.' },
    { id: 'fushiren', faction: 'shu', city: 'gongan', lv: 14, hold: true, elusive: true, name: 'Fu Shiren', zh: '傅士仁', war: 60, lead: 54, int: 40, troops: ['spear', 'sword'], special: { name: "Gate of Gong'an", zh: '公安守', kind: 'pierce', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'I kept his gate. He never once thanked me for it.' },

    // Wu at Lukou: a sick general, a humble young scholar, and their lord
    { id: 'sunquan', faction: 'wu', city: 'lukou', lv: 22, hold: true, elusive: true },
    { id: 'lumeng', faction: 'wu', city: 'lukou', lv: 23, hold: true, elusive: true },
    { id: 'luxun', faction: 'wu', city: 'lukou', lv: 21, hold: true, elusive: true },
  ],

  // The coffin is Pang De's own; it goes where he goes.
  items: ['yitian', 'greendragon', { id: 'coffin', name: "Pang De's Coffin", zh: '櫬', stat: 'hp', bonus: 100, desc: 'He had it made before he marched south. It will not go home empty.' }],
  treasury: [],

  // Hard, measured with the story battles fought live (see HANDOFF). December 16: 1.25 was set when giving up Fan
  // lost the chapter two times in three (Fan refilled behind Guan Yu) and that answer pulled the average down; with
  // it mended, 1.25 gave a Musou player 68% and a good one 91% (600 runs, random answers). 1.3, whose story battles
  // were all fought live, gives 60% and 87%. The target is a coin flip and two in three; 1.35 is not measured live.
  difficulty: { hard: { enemyPower: 1.3 } },
  // Alliances (js/envoys.js) are new in this chapter: Sun Quan can be asked from the letter (`the_capital`) to the white robes.
  envoys: { ally: { wu: { from: 'wu_asked', until: 'white_robes', base: 0.4, gain: 'Lü Meng would cross the river two weeks sooner.',
    where: { en: 'Jianye', zh: '建業' },
    talk: [ // (how the hall opens; the plea, the adviser, and the answer follow: js/envoytalk.js)
      [['sunquan', 'At Hefei, Zhang Liao chased me over half a bridge with eight hundred men. And now his King would like a favour of me?'], ['envoy', 'He tells that story himself, my lord. He always ends it with how well you jumped.']],
      [['envoy', 'These are Guan Yu\'s letters to Fan, my lord, telling it to open its gates. You are in none of them. He does not think that you will move.'], ['sunquan', 'No. He would not. ...Leave them with me. I should like Lü Meng to read them, as soon as he has finished being ill.']],
      [['sunquan', 'Say that I do it. Say that Guan Yu is gone. Whose is Jing then, Cao Cao\'s or mine?'], ['envoy', 'Yours, my lord, under the Emperor\'s own seal. The King would sooner read your name on that map than have Guan Yu\'s one day longer.']],
    ],
    why: [{ v: 0.15, text: 'Guan Yu insulted his son' }, { v: 0.05, text: 'Wants Jing for himself' }] } } },

  objectives: {
    text: 'Hold Fan and Wan against Guan Yu through the rains. When the relief is gathered, break his rings at Sizhong before the end of week 24.',
    win: [
      { type: 'capture', city: 'sizhong', text: 'Break the ten rings at Sizhong' },
      { type: 'capture', city: 'fancheng', text: 'Keep Fan in Cao Ren\'s hands' },
      { type: 'flag', flag: 'han_closed', text: 'See the year out' },
    ],
    lose: [
      { type: 'flag', flag: 'fan_lost', city: 'fancheng', notFlag: 'fan_given', short: 'Fan is stormed, and stays in Guan Yu\'s hands for two weeks', text: 'Fan has been in Guan Yu\'s hands for two weeks. Every city between the Han and the Yellow River opens its gates to him.' },
      { type: 'lose_city', city: 'wan', text: 'Wan has fallen. Guan Yu\'s banners are three days from Xuchang, and the Emperor is carried north in a cart.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken. The realm he held together by himself comes apart in a season.' },
      // Fan given up (Man Chong's choice): the south will not wait the whole year for it. Measured so that leaving
      // and staying win about as often (see HANDOFF): leaving keeps the garrison and risks nothing on the wall,
      // and pays for it in weeks.
      { type: 'deadline', week: 18, flag: 'fan_given', unless: 'siege_broken', short: 'Fan, once given up, is not won back and the siege broken by the end of week 18', text: 'Fan has flown Guan Yu\'s banner for eleven weeks, and nobody has come to take it down. The cities behind it stop waiting for the king.' },
      { type: 'deadline', week: 24, unless: 'siege_broken', text: 'The year ends, and Guan Yu still sits before Fan. In the capital they have begun to pack the Emperor\'s carts.' },
    ],
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { flag: 'pangde_saved' }, text: 'Fan is relieved, Guan Yu is dead, and the land south of the river is Sun Quan\'s. Pang De\'s coffin went home empty. In the spring the king is buried in plain clothes, and his son takes the throne he never took.' },
      'Fan is relieved, Guan Yu is dead, and the land south of the river is Sun Quan\'s. Seven armies lie under the Han. In the spring the king is buried in plain clothes, and his son takes the throne he never took.',
    ],
    defeat: 'Guan Yu\'s name shakes the realm from the Han to the Yellow River. What Cao Cao spent thirty years putting together is cut in two at Fan.',
  },

  // The end of the Wei path (js/storyui.js pathEnding): after the last victory card the Storyteller tells the path
  // back by what the profile remembers. Each verse is a list of tellings; the first whose `when` holds is shown,
  // and a verse with no telling that holds is passed over. Then the judgement, the Annals and the credits.
  finale: {
    zh: '終章', title: 'The Last Page',
    open: 'The Storyteller turns back through the book, and reads out what this telling of it kept.',
    verses: [
      [SAY({ memory: 'wine_warm' }, 'At Sishui Gate he warmed a cup for a mounted archer nobody would seat. Thirty years later he poured it warm again, on a grave.'),
        SAY({}, 'He began with a forged edict and five thousand men, when the lords of the east were still counting their ancestors.')],
      [SAY({ memory: 'zhangliao_spared' }, 'At Hulao he spared a prisoner who cursed him. Zhang Liao held Hefei for him with eight hundred men, and rode to Fan without unsaddling.')],
      [SAY({ memory: 'xu_answered' }, 'After Xu he stopped at the Si river and answered for what his army had done there. Chen Gong remembered that, at the end.'),
        SAY({ memory: 'xu_unanswered' }, 'For Xu he never answered. Chen Gong named the Si river with his last breath, and nobody in the hall looked up.')],
      [SAY({ memory: 'trusted_tian' }, 'At Puyang he trusted a smiling letter, and was burned for it. He read every letter twice after that.')],
      [SAY({ memory: 'ang_lives' }, 'At the Yu river his eldest son gave him a horse, and lived. Cao Ang stood beside the bed at Luoyang, and kept his brother honest afterward.'),
        SAY({}, 'At the Yu river his eldest son gave him a horse, and died for it. He did not speak of Wancheng again.')],
      [SAY({ memory: 'dianwei_lives' }, 'Dian Wei held a gate at Wancheng and, against every other telling, walked away from it. He stood at the king\'s door for twenty-three years.')],
      [SAY({ memory: 'xiu_door_open' }, 'He left a door open for the man who had killed his guard. Zhang Xiu walked through it before Guandu, and Jia Xu with him.')],
      [SAY({ memory: 'warned_xiapi' }, 'Before he drowned Xiapi he gave its people three days to leave. In Xu they told that part of the story too.')],
      [SAY({ memory: 'xuande_honoured' }, 'He gave Liu Bei a table at Pengcheng and treated him as a guest. Liu Bei remembered the table, and took Hanzhong from him all the same.')],
      [SAY({ memory: 'boshe_regret' }, 'At White Gate Tower, before his whole army, he took back the worst thing he ever said. Nobody saw him do such a thing again.'),
        SAY({}, 'Better to wrong the world than be wronged by it, he said once. He never took it back, and the world never forgot it.')],
      [SAY({ memory: 'yunchang_released' }, 'He let Guan Yu ride away from Xuchang with a robe on the point of his blade. At Huarong, and at Luoyang, the robe was remembered.'),
        SAY({ memory: 'passes_barred' }, 'He barred five passes against Guan Yu and lost six officers for it. At Huarong the road stayed shut.')],
      [SAY({ memory: 'letters_burned' }, 'At Guandu he burned his officers\' letters to Yuan Shao unread. Half the men at his deathbed never knew whether he knew.'),
        SAY({ memory: 'letters_read' }, 'At Guandu he read his officers\' letters to Yuan Shao, and said nothing for twenty years. They served him very carefully.')],
      [SAY({ memory: 'caimao_owned' }, 'On the great river he told a fleet that he had been deceived. Wen Pin kept the south for him for thirty years on the strength of it.'),
        SAY({ memory: 'caimao_silent' }, 'On the great river he killed two admirals for a forged letter and named new ones without a word. The fleet burned under strangers.')],
      [SAY({ memory: 'huarong_debt' }, 'At Huarong, Guan Yu looked at twenty-seven beaten men and turned his horse aside. The debt was paid, and both of them knew it.'),
        SAY({ memory: 'huarong_blood' }, 'At Huarong he cut his way through the one man he had ever let go. Nothing was owed after that, on either side.')],
      [SAY({ memory: 'hansui_turned' }, 'At Tong Pass a letter with blots on it turned Han Sui, and the west did not rise again while he lived.')],
      [SAY({ memory: 'xunyu_visited' }, 'He sat with Xun Yu for an evening, at Shouchun, with some soup between them, and did not answer the question. He had never been so sorry to be right.'),
        SAY({ memory: 'box_empty' }, 'He sent his oldest friend a box with nothing in it. Nobody ever saw him pack another.')],
      [SAY({ memory: 'went_back' }, 'At Hefei, Zhang Liao cut his way out of a hundred thousand men. Somebody called to him, and he went back in.')],
      [SAY({ flag: 'pangde_saved' }, 'At Fan the rain came for him as it had once come for Lu Bu. One coffin went home empty, and that was his doing.'),
        SAY({ flag: 'yujin_yielded' }, 'At Fan the rain came for him as it had once come for Lu Bu. Yu Jin knelt, Pang De would not, and seven armies went under the Han.'),
        SAY({}, 'At Fan the rain came for him as it had once come for Lu Bu, and he learned what he had taught.')],
    ],
    // The judgement (STORY_BIBLE §5.1): Xu Shao's two sayings. The flags of mercy and the flags of hardness are
    // counted; one saying is shown if it leads by `lead` or more, both if neither does.
    judgement: {
      order: ['zhangliao_spared', 'xu_answered', 'xiu_door_open', 'xuande_honoured', 'warned_xiapi', 'boshe_regret', 'yunchang_released', 'letters_burned', 'caimao_owned', 'huarong_debt'],
      chaos: ['xu_unanswered', 'trusted_tian', 'passes_barred', 'letters_read', 'caimao_silent', 'huarong_blood'],
      lead: 3,
      tellings: {
        order: { zh: '治世之能臣', en: 'A capable minister in an age of order', text: 'The men who served him remembered his mercies, and there were enough of them to remember. In a quieter age he would have died a minister.' },
        chaos: { zh: '亂世之奸雄', en: 'A treacherous hero in an age of chaos', text: 'The men who served him remembered what it cost to be wrong near him. The age was cruel, and he was the best pupil it had.' },
        both: { zh: '能臣　奸雄', en: 'A capable minister in an age of order, a treacherous hero in an age of chaos', text: 'Xu Shao said both things of him when he was young, and he laughed. The Storyteller has never been able to choose between them.' },
      },
    },
    close: 'So ends the path of Wei. The realm has three thrones now, and none of the men who raised them will live to see it made one.',
    seal: '魏',
  },

  events: [
    // 1. Opening: Guan Yu marches north, and the coffin comes into the camp.
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '219, autumn. Liu Bei has taken Hanzhong and named himself its king. In Jing, Guan Yu leaves Jiangling and comes north with the river fleet.',
          'Cao Ren holds Fan, on the north bank of the Han. Between Guan Yu and the Emperor in Xuchang there is Fan, then Wan, then nothing.',
          'Cao Cao is sixty-four, and his head aches. He sends Yu Jin south with seven armies, and with him a westerner who once served Ma Chao.',
        ] },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'Zengkou, north of Fan. The seven armies camp where a valley opens on the river. Into the camp, on a cart, Pang De brings a coffin.'],
          ['yujin', 'General Pang. The men are asking what that is for.'],
          ['pangde', 'For Guan Yu, or for me. My old lord serves Liu Bei now, and my brother with him. I know what is said of me in this camp.'],
          ['pangde', 'So let it be seen. If I kill him, his head goes in it. If he kills me, put me in it and send it to the king. It will not go home empty.'],
          ['yujin', 'Thirty years I have kept camp by the rules, General, and there is no rule for that. Put it where the men cannot see it.'],
          ['narrator', 'It stays where the men can see it.'],
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['caocao', 'I knew Yunchang when he was a mounted archer nobody would give a seat to. Now he is first of Liu Bei\'s Five Tigers. He always was.'],
          ['simayi', 'His front is Fan, my lord, and his back is Sun Quan. He has only ever looked at one of them.'],
          ['caocao', 'Zhongda sees a long way. Remember that he said it. I shall.'],
        ] },
        { do: 'objective', text: 'Guan Yu is before Fan. Hold the city, the camp at Zengkou, and the road back to Wan.' },
        { do: 'toast', text: '<b>Nothing here is new.</b> Grain, walls, rivers and weather: every lesson of the road so far, all at once.' },
      ],
    },
    // Xu Huang's army at Wan is half recruits: it starts at half strength, and fills as the king sends camps.
    { id: 'green_army', trigger: 'start', actions: [{ do: 'losses', officer: 'xuhuang', troops: 0.5 }] },
    // Dian Wei, if chapter 3 remembers him: he has kept the door for twenty-two years.
    {
      id: 'dianwei_rides', trigger: 'start', when: { memory: 'dianwei_lives' },
      actions: [
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'xuchang', troops: 0.85 },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['dianwei', 'My beard has gone grey at this door, my lord. Send me south. I want to see if Guan Yu\'s has gone grey too.'],
        ] },
      ],
    },

    // 2. Night Talk: the coffin (a quiet week before the duel).
    {
      id: 'night_coffin', trigger: 'week', when: { weekGte: 2, notFlag: 'flood', serves: { pangde: 'player', yujin: 'player' } },
      actions: [
        { do: 'nighttalk', pair: ['pangde', 'yujin'], title: 'The Coffin', effects: [{ loyalty: ['pangde', 5] }, { loyalty: ['yujin', 5] }, { deed: ['pangde', 'Carried his own coffin to the camp before Fan'] }], lines: [
          ['narrator', 'Night at Zengkou. It has begun to rain. Yu Jin, walking his rounds, finds Pang De sitting on the coffin, waxing a bowstring.'],
          ['yujin', 'You are a guest in this army, General Pang. Guests are watched. I do not say it is fair.'],
          ['pangde', 'Ma Chao was my lord, and he left me in Hanzhong with a fever. The king took me in. I have had one lord who stayed.'],
          ['yujin', 'Thirty years I have followed mine. I was never the bravest of his men. I was the one whose camp was still there in the morning.'],
          ['pangde', 'Then we need each other, General. You keep the camp. I will go and stand in front of it.'],
          ['narrator', 'Yu Jin goes on with his rounds. Behind him the rain grows heavier on the coffin lid, and Pang De does not go in.'],
        ] },
      ],
    },

    // 3. The coffin (week 3): Pang De rides out against Guan Yu, and his arrow finds its mark.
    {
      id: 'coffin_duel', trigger: 'week', when: { weekGte: 3, notFlag: 'coffin_over', serves: { pangde: 'player' }, at: { guanyu: 'sizhong' } },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'Guan Yu comes up from the river to look at the seven armies. One man rides out from them on a white horse, with a coffin on a cart behind.'],
          ['pangde', 'Guan Yunchang! I am Pang De of Nan\'an. The King of Wei has sent me for your head, and I have brought the box to put it in.'],
          ['guanyu', 'One man, and a box. It is a waste of the Green Dragon blade. Come.'],
        ] },
        { do: 'flag', set: 'coffin_fight' },
        COFFIN_FIGHT,
      ],
    },
    // a duel lost to a reload starts again with the week
    { id: 'coffin_again', trigger: 'week', once: false, when: { flag: 'coffin_fight', notFlag: 'coffin_over' }, actions: [COFFIN_FIGHT] },
    {
      id: 'coffin_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'pangde', flag: 'coffin_fight' },
      actions: [{ do: 'battle', hero: ARROW, retreatAt: 0.4, fate: 'fled', loseFate: 'fled', place: 'camp', title: 'The Coffin Bearer', titleZh: '抬櫬決戰', music: 'duel',
        note: '<b>Guan Yu.</b> The Saint of War himself. Hurt, Pang De finds his aim. Hit hard enough, Guan Yu is carried from the field.' }],
    },
    {
      id: 'coffin_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', loser: 'guanyu', flag: 'coffin_fight' },
      actions: [
        { do: 'flag', set: 'arrow_hit' },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'They fight a hundred bouts before both armies. Then Pang De turns as if to run, twists in the saddle, and shoots.'],
          ['narrator', 'The arrow takes Guan Yu in the brow. Before Pang De can ride him down, a gong sounds from the camp behind. Yu Jin is calling him back.'],
          ['yujin', 'The king said he was not to be taken lightly. He may have been drawing you on.'],
          ['pangde', 'He was falling off his horse, General! But for your gong I would have had his head by now!'],
        ] },
        { do: 'effects', list: [{ loyalty: ['pangde', 5] }, { deed: ['pangde', 'Shot Guan Yu in the brow before Fan'] },
          { annal: 'Before Fan, Pang De shot Guan Yu in the brow, and Yu Jin sounded the gong to call him back.' }] },
        { do: 'level', officer: 'pangde', add: 1 },
        { do: 'toast', text: '<b>The arrow found its mark.</b> It will be weeks before Guan Yu can lead an assault himself.' },
      ],
    },
    {
      id: 'coffin_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', winner: 'guanyu', flag: 'coffin_fight' },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'They fight a hundred bouts before both armies. The Green Dragon blade is thirty years older, and it has not grown lighter.'],
          ['pangde', 'Tomorrow again. The coffin is still empty, so I am not finished.'],
        ] },
      ],
    },
    { id: 'coffin_after', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'coffin_fight' }, actions: [{ do: 'unflag', set: 'coffin_fight' }, { do: 'flag', set: 'coffin_over' }] },

    // 4. The rains (week 4): Cheng He names the low ground, and the rise beside it.
    {
      id: 'rains', trigger: 'week', when: { week: 4 },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'It rains for ten days without a break. The Han comes up the valley a hand at a time, brown and quiet, and nobody in the camp measures it.'],
          ['chenghe', 'General, this camp sits in a river mouth. The old walls of Yancheng stand on a rise to the east. Move the armies there tonight.'],
          ['yujin', 'An army that moves every time it rains is not an army. The camp stays where the king\'s orders put it. Do not unsettle the men again.'],
          ['narrator', 'Downriver, Guan Yu has stopped drilling his soldiers. He has them building rafts, and gathering every boat on the Han.'],
        ] },
        { do: 'toast', text: '<b>It has rained for ten days.</b> The Han is rising at Zengkou and under the walls of Fan.' },
      ],
    },

    // 5. Yang Xiu (week 5): told, then answered to Cao Zhi.
    {
      id: 'yangxiu', trigger: 'week', when: { week: 5 },
      actions: [
        { do: 'narrate', lines: [
          'That autumn Cao Cao put his secretary Yang Xiu to death. The charge: he had leaked the king\'s councils and made a party among the princes.',
          'At Hanzhong the password one night was "chicken rib". Yang Xiu told the men to pack: no meat on it, yet a pity to throw away. He was right.',
          'He was right too often. And he was the friend of Cao Zhi, the son who writes better than his father, and who will not be the heir.',
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['caozhi', 'Father. Dezu is dead. In the city they say it was for a chicken rib. I think it was for me.'],
        ] },
        { do: 'choice', id: 'yangxiu', kind: 'reaction', place: 'xuchang',
          prompt: 'Yang Xiu is dead, and Cao Zhi has come to ask why. What does Cao Cao tell his son?',
          options: [
            { label: 'He leaked my councils', zh: '罪', history: true, counsel: ['xiahoudun', 'Give the boy the charge and nothing more, my lord. A king does not explain a sentence to a poet.'],
              effects: [{ flag: 'dezu_charge' }, { rep: { dread: 2 } }, { loyalty: ['caopi', 5] },
                { annal: 'Cao Cao put Yang Xiu to death, and told Cao Zhi that it was for leaking the king\'s councils.' }] },
            { label: 'One house, one heir', zh: '嗣', counsel: ['simayi', 'Tell him the truth, my lord. Two heirs with clever friends are a civil war waiting for a funeral. He is a poet. He will understand it.'],
              effects: [{ flag: 'dezu_truth' }, { rep: { virtue: 2 } }, { loyalty: ['simayi', 5] },
                { annal: 'Cao Cao put Yang Xiu to death, and told Cao Zhi the truth: one house cannot have two heirs.' }],
              actions: [{ do: 'dialogue', place: 'xuchang', lines: [
                ['caozhi', 'Then I killed him by being his friend. Thank you for saying it, Father. I would rather know.'],
              ] }] },
          ] },
      ],
    },

    // 6. The flood (week 6). Every event of the night shares one condition (FLOOD) and is taken in this order.
    {
      id: 'flood_comes', trigger: 'week', when: FLOOD,
      actions: [
        { do: 'narrate', lines: [
          'In the eighth month the Han bursts its banks in the night. By morning there are five zhang of water over the plain north of Fan.',
          'Guan Yu was a river general before anything else. His rafts are ready, and he comes down the flood in great boats, archers at the rails.',
        ] },
        { do: 'flag', set: 'flood' },
        { do: 'flag', set: 'valley_drowned' }, // shuts the valley roads until the water falls (event `twelve_camps`)
        { do: 'losses', in: 'zengkou', faction: 'player', troops: FLOOD_KEEP, hp: 0.8 },
        { do: 'flood', city: 'fancheng', fort: 2 },
        { do: 'flood', city: 'zengkou', fort: 0 },
        { do: 'ai', faction: 'shu', holds: JING_ARMY }, // until the relief his assaults are the story's (events `assault_*`)
        { do: 'effects', list: [{ annal: 'In the autumn of 219 the Han rose in the night and drowned the plain north of Fan.' }] },
        { do: 'objective', text: 'The Han has drowned the plain. Hold Fan and Wan until the relief can be gathered.' },
        { do: 'toast', text: '<b>The Han has burst its banks.</b> Fan is under water: its walls count for less, and its garrison thins every week.' },
        { do: 'toast', text: 'The valley at Zengkou is a lake. No road leads through it until the water falls.' },
      ],
    },
    {
      id: 'yujin_yields', trigger: 'week', when: { ...FLOOD, at: { yujin: 'zengkou' } },
      actions: [
        { do: 'status', officer: 'yujin', status: 'reserve' },
        { do: 'flag', set: 'yujin_yielded' },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'Yu Jin and his officers climb the last dyke above the water. There is no way down from it. Guan Yu\'s boats close in a ring, and wait.'],
          ['guanyu', 'Yu Jin. Thirty thousand men stand in the river behind you. Lay down your sword, and they live.'],
          ['narrator', 'Yu Jin, who has served Cao Cao for thirty years and never lost a camp, lays his sword in the mud and kneels.'],
        ] },
        { do: 'effects', list: [{ annal: 'Yu Jin, thirty years in Cao Cao\'s service, yielded to Guan Yu on a dyke with thirty thousand men.' }] },
      ],
    },
    {
      id: 'yujin_dry', trigger: 'week', when: { ...FLOOD, serves: { yujin: 'player' }, notAt: { yujin: 'zengkou' } },
      actions: [
        { do: 'flag', set: 'yujin_dry' },
        { do: 'dialogue', lines: [
          ['yujin', 'I moved a camp because of rain. In thirty years I have not done that before. They tell me there are five zhang of water where we slept.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['yujin', 5] }, { deed: ['yujin', 'Was off the low ground at Zengkou before the Han rose'] },
          { annal: 'Yu Jin was off the low ground before the Han rose, and kept his name.' }] },
      ],
    },
    {
      id: 'pangde_dry', trigger: 'week', when: { ...FLOOD, serves: { pangde: 'player' }, notAt: { pangde: 'zengkou' } },
      actions: [
        { do: 'flag', set: 'pangde_saved' },
        { do: 'dialogue', lines: [
          ['narrator', 'Pang De had taken his own division out of the valley before the water came. From dry ground he looks at the lake where seven armies slept.'],
          ['pangde', 'Put the coffin back on the cart. It seems the river did not want me. Guan Yu still may.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['pangde', 5] }, { deed: ['pangde', 'Stood on dry ground while the Han drowned the valley at Zengkou'] },
          { annal: 'Pang De had moved his men off the low ground before the flood. His coffin stayed empty.' }] },
      ],
    },
    // the news of Yu Jin reaches the court at once when there is no last stand to wait for
    {
      id: 'news_yujin', trigger: 'week', when: { ...FLOOD, at: { yujin: 'zengkou' }, notAt: { pangde: 'zengkou' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'The news reaches the court in one letter: seven armies under the Han, and their commander a prisoner by his own choice.'],
          ['caocao', 'I have known Yu Jin for thirty years.'],
        ] },
        THIRTY_YEARS,
      ],
    },
    { id: 'valley_lost', trigger: 'week', when: { ...FLOOD, notAt: { pangde: 'zengkou' } }, actions: VALLEY_LOST },
    {
      id: 'dyke_stand', trigger: 'week', when: { ...FLOOD, at: { pangde: 'zengkou' } },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'On a spur of the dyke Pang De is still fighting, in armour, with a bow. Two of his officers come to say that it is time to yield.'],
          ['pangde', 'Dong Heng. Dong Chao. I had that coffin made so that nobody would need to ask me this.'],
          ['narrator', 'He cuts them both down where they stand. The men on the dyke stop looking at the boats, and string their bows.'],
          ['guanyu', 'Pang Lingming. Seven armies are gone, and you have done enough. Put down the bow.'],
          ['pangde', 'Come up here and take it from me, Guan Yunchang! I will be a ghost of Wei before I am a general of yours!'],
        ] },
        { do: 'flag', set: 'dyke_fight' },
        DYKE_FIGHT,
      ],
    },
    { id: 'dyke_again', trigger: 'week', once: false, when: { flag: 'dyke_fight', notFlag: 'dyke_over' }, actions: [DYKE_FIGHT] },
    {
      id: 'dyke_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight' },
      actions: [{ do: 'battle', endure: 80, hunt: true, hero: COFFIN, flood: true, time: 'dawn', weather: 'rain', place: 'river', loseFate: 'fled', quiet: true, title: 'The Dyke', titleZh: '堤上死戰', music: 'duel',
        naval: { dyke: 'player', home: 'foe', closeIn: 18 }, // Pang De on the last spur of the dyke; Guan Yu's boats already close
        foePower: 1.15, // (the bank is a strong place to stand: Guan Yu's boatmen are the river's own)
        held: { gen: 0.45, zh: '死戰', en: 'TO THE LAST ARROW', zh1: '戰', done: 'The dyke held till noon', line: 'Pang De held the dyke from dawn until past noon.', log: 'Pang De held the dyke at Zengkou from dawn until past noon.', msg: '<b>Hold the dyke.</b> The water is rising and Guan Yu\'s boats are all round. Last until the clock runs out.' } }],
    },
    // held to the last arrow: Guan Yu's boats pay for the morning
    {
      id: 'dyke_held', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight', escaped: true },
      actions: [
        { do: 'flag', set: 'dyke_was_held' },
        { do: 'losses', officers: ['guanyu', 'zhoucang', 'guanping'], troops: 0.8 },
        { do: 'effects', list: [{ deed: ['pangde', 'Held the dyke at Zengkou from dawn until past noon'] }] },
      ],
    },
    {
      id: 'dyke_end', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight' },
      actions: [
        { do: 'unflag', set: 'dyke_fight' },
        { do: 'flag', set: 'dyke_over' },
        { do: 'status', officer: 'pangde', status: 'dead' },
        ...VALLEY_LOST,
        { do: 'narrate', lines: [
          'The arrows gone, Pang De takes a small boat and makes for Fan. The flood turns it over. Zhou Cang pulls him from the water in his armour.',
          'Before Guan Yu he will not kneel. "Your brother is in Hanzhong," Guan Yu says. "Why not serve?" Pang De laughs at him, and dies on his feet.',
        ] },
        { do: 'effects', list: [{ deed: ['pangde', 'Would not kneel to Guan Yu, and died on his feet'] },
          { annal: 'Pang De fought on the dyke until his arrows were gone, would not kneel to Guan Yu, and was put to death.' }] },
      ],
    },
    {
      id: 'dyke_news', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight', status: { yujin: 'reserve' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'The news reaches the court in one letter: seven armies under the Han, Yu Jin a prisoner by his own choice, Pang De dead on his feet.'],
          ['caocao', 'I have known Yu Jin for thirty years. Pang De I had known for four.'],
        ] },
        THIRTY_YEARS,
      ],
    },
    {
      id: 'dyke_alone', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight', notFlag: 'yujin_yielded' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['caocao', 'He said the coffin would not go home empty. Find his sons. Whatever a marquis is given, they are to have it, and they are to know why.'],
        ] },
      ],
    },

    // 7. Fan under water (week 7): Man Chong's white horse.
    {
      id: 'white_horse', trigger: 'week', when: { weekGte: 7, flag: 'flood', owner: { fancheng: 'player' } },
      actions: [
        { do: 'dialogue', place: 'fancheng', lines: [
          ['narrator', 'Fan. The water stands a few planks below the parapet. Whole lengths of wall slide into the flood, and Guan Yu\'s boats row round in rings.'],
          ['caoren', 'We have grain for some weeks and men for fewer. There are boats enough. If we go tonight, his ring is not yet closed.'],
          ['manchong', 'Mountain water comes fast and goes fast, General. And he has sent men past us toward Xuchang, yet he does not follow them himself.'],
          ['manchong', 'He is afraid of what is behind him. If we leave, everything south of the Yellow River goes with us.'],
        ] },
        { do: 'choice', id: 'white_horse', kind: 'decision', place: 'fancheng',
          prompt: 'Fan is under water and its walls are sliding into the flood. Does Cao Ren hold the city, or leave it by night?',
          options: [
            { label: 'Sink the white horse. We stay', zh: '誓', history: true, counsel: ['manchong', 'Give me a white horse, General. I will sink it in the flood before the whole garrison, and we will all swear on it to stay.'],
              effects: [{ flag: 'fan_sworn' }, { loyalty: ['manchong', 8] }, { loyalty: ['caoren', 5] }, { rep: { virtue: 2 } },
                { deed: ['manchong', 'Sank a white horse in the flood at Fan, and swore the garrison to hold'] },
                { annal: 'At Fan, with the water at the parapet, Man Chong sank a white horse and Cao Ren swore the army to hold.' }],
              actions: [
                { do: 'fort', city: 'fancheng', add: 1 },
                { do: 'rally', in: 'fancheng', faction: 'player', troops: 0.2 },
                { do: 'dialogue', place: 'fancheng', lines: [
                  ['caoren', 'Then we stay. I swear it with you. If I leave this wall alive without the king\'s order, let the river have me as well.'],
                ] },
                { do: 'toast', text: '<b>The oath holds the wall.</b> Fan\'s walls count one level higher, and men come back to the ranks.' },
              ] },
            { label: 'Take the boats tonight', zh: '棄', counsel: ['caoren', 'A city can be taken back. Ten thousand veterans cannot. But the south will not wait long: we must be on this wall again in eleven weeks.'],
              effects: [{ flag: 'fan_given' }, { flag: 'fan_left' }, { rep: { dread: 1 } },
                { annal: 'Cao Ren gave up Fan to the flood and to Guan Yu, and brought the garrison out by night in boats.' }],
              actions: [
                { do: 'move', officers: ['caoren', 'manchong', 'niujin'], city: 'wan' },
                { do: 'owner', city: 'fancheng', faction: 'shu' },
                { do: 'move', officers: ['zhoucang', 'liaohua'], city: 'fancheng' }, // Zhou Cang keeps the city for him
                { do: 'flag', set: 'fan_ringed' }, // no road back to it until the water falls (event `twelve_camps`)
                { do: 'dialogue', place: 'wan', lines: [
                  ['narrator', 'That night the garrison goes out by the water gate with muffled oars. By morning Guan Yu\'s banner is on the wall of Fan.'],
                  ['manchong', 'We have kept the men, General. Now we owe the king a city.'],
                ] },
                { do: 'objective', text: 'Fan is Guan Yu\'s. Hold Wan, gather the relief, and take the city back before week 18 ends.' },
                { do: 'toast', text: '<b>Fan is given up.</b> The garrison is safe at Wan. No road leads back to the city until the water falls.' },
                { do: 'toast', text: '<b>The south will not wait a year for Fan.</b> Take it back and break the rings before week 18 ends.' },
              ] },
          ] },
      ],
    },
    // With the oath sworn, the wall has a second wind of its own.
    {
      id: 'sworn_battle', trigger: 'battle_start', once: false, when: { city: 'fancheng', kind: 'siege', def: 'caoren', flag: 'fan_sworn', owner: { fancheng: 'player' } },
      actions: [{ do: 'battle', hero: SWORN, title: 'Fan under Water', titleZh: '水淹樊城',
        note: '<b>The oath.</b> The garrison swore on the white horse. Hard pressed, Cao Ren and the wall find new strength.' }],
    },
    // Fan stormed: it must be won back before the end of the next week (not when Cao Ren gave it up himself).
    {
      id: 'fan_falls', trigger: 'capture', once: false, when: { city: 'fancheng', to: 'shu', notFlag: 'fan_given' },
      actions: [
        { do: 'flag', set: 'fan_taken' },
        { do: 'flag', set: 'fan_fell' }, { do: 'flag', set: 'fan_left' }, // (kept after it is won back: Cao Ren's deed, events `deed_fan_*`)
        { do: 'unflag', set: 'fan_late' },
        { do: 'dialogue', place: 'fancheng', lines: [
          ['caocao', 'Fan is the lock on the whole south. If he holds it a fortnight, every gate behind it opens by itself. Take it back. Now.'],
        ] },
        { do: 'toast', text: '<b>Fan has fallen.</b> Take it back before the end of next week, or the campaign is lost.' },
      ],
    },
    {
      id: 'fan_retaken', trigger: 'capture', once: false, when: { city: 'fancheng', to: 'player', flag: 'fan_taken' },
      actions: [{ do: 'unflag', set: 'fan_taken' }, { do: 'unflag', set: 'fan_late' }, { do: 'toast', text: 'Fan is yours again. The lock on the south is shut.' }],
    },
    {
      id: 'fan_one_week', trigger: 'week', once: false, when: { flag: 'fan_taken', notFlag: 'fan_late', owner: { fancheng: 'shu' } },
      actions: [{ do: 'flag', set: 'fan_late' }, { do: 'toast', text: 'Guan Yu holds Fan. One week left to take it back.' }],
    },
    { id: 'fan_two_weeks', trigger: 'week', when: { flag: 'fan_late', owner: { fancheng: 'shu' } }, actions: [{ do: 'flag', set: 'fan_lost' }] },

    // Guan Yu's assaults on Fan between the flood and the relief are the story's: weeks 8 and 11 (his own plans
    // are held until the relief). With Pang De's arrow in his brow he sends his son to lead the first; with Sun
    // Quan's letter in his hand he cannot make up his mind to lead the second.
    {
      id: 'assault_one', trigger: 'week', when: { week: 8, flag: 'flood', notFlag: 'arrow_hit', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanyu', dest: 'fancheng' }, { do: 'march', officer: 'zhoucang', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Yu comes at the wall of Fan.</b> His great boats are rowing in from Sizhong.' },
      ],
    },
    {
      id: 'assault_one_son', trigger: 'week', when: { week: 8, flag: 'arrow_hit', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanping', dest: 'fancheng' }, { do: 'march', officer: 'zhoucang', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Ping comes at the wall of Fan.</b> His father, an arrow wound in his brow, watches from the boats.' },
      ],
    },
    {
      id: 'assault_two', trigger: 'week', when: { week: 11, flag: 'flood', notFlag: 'letter_leaked', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanyu', dest: 'fancheng' }, { do: 'march', officer: 'guanping', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Yu comes at the wall of Fan again.</b> The water is still at the parapet.' },
      ],
    },
    {
      id: 'assault_two_doubt', trigger: 'week', when: { week: 11, flag: 'letter_leaked', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanping', dest: 'fancheng' }, { do: 'march', officer: 'liaohua', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Ping comes at the wall of Fan.</b> His father sits in his boat with Sun Quan\'s letter, and does not lead.' },
      ],
    },

    // 8. The capital (week 8): moving the Emperor, and the letter to Sun Quan.
    {
      id: 'the_capital', trigger: 'week', when: { weekGte: 8, flag: 'flood' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'Xuchang. In the hills round the capital men are rising in Guan Yu\'s name. His name shakes the whole realm.'],
          ['caocao', 'Xuchang is too near him. I am thinking of moving the Emperor north of the Yellow River.'],
          ['simayi', 'Yu Jin was beaten by water, my lord, not by war. Move the court, and every city from here to the river will take it for the end.'],
          ['jiangji', 'Liu Bei and Sun Quan are close on the outside and far apart within. Sun Quan cannot want Guan Yu triumphant on his own border.'],
          ['simayi', 'Write to Sun Quan. Promise him the land south of the river as his own. He will strike Guan Yu from behind, and Fan will free itself.'],
          ['caocao', 'You see a long way, Zhongda. I notice that I have begun to watch where you look. Write the letter.'],
        ] },
        { do: 'flag', set: 'wu_asked' },
        { do: 'effects', list: [{ annal: 'Cao Cao thought of moving the Emperor out of Xuchang. Sima Yi and Jiang Ji had him write to Sun Quan instead.' }] },
        { do: 'toast', text: '<b>New in Domestic Affairs: alliances.</b> Send an envoy after the letter, and Sun Quan may move sooner.' },
      ],
    },
    // The alliance, if the player sends an envoy and Sun Quan agrees (trigger `pact`).
    {
      id: 'wu_sworn', trigger: 'pact', when: { with: 'wu' },
      actions: [
        { do: 'flag', set: 'wu_ally' },
        { do: 'dialogue', place: 'lukou', lines: [
          ['sunquan', 'I asked Guan Yu for his daughter, for my son. He said that a tiger\'s child does not marry a dog\'s. I have his words here.'],
          ['lumeng', 'The barges are ready, my lord. I need not wait for letters to go up and down the river any more.'],
          ['sunquan', 'Then go two weeks sooner, Ziming. And wear something that nobody will look at.'],
        ] },
        { do: 'effects', list: [{ annal: 'Cao Cao and Sun Quan swore an alliance against Guan Yu, and Lü Meng loaded his barges two weeks sooner.' }] },
        { do: 'toast', text: '<b>Sun Quan is your ally.</b> Wu will cross the river two weeks sooner.' },
      ],
    },
    // Night Talk: the dream of the three horses (STORY_BIBLE §5.1: afraid of what Sima Yi might become).
    {
      id: 'night_horses', trigger: 'week', when: { weekGte: 9, flag: 'wu_asked', serves: { simayi: 'player' } },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'simayi'], title: 'Three Horses', effects: [{ loyalty: ['simayi', 5] }, { loyalty: ['caopi', 5] }], lines: [
          ['narrator', 'Night. The king cannot sleep for his head, and has sent for the one adviser who is always awake.'],
          ['caocao', 'I dreamed of three horses eating from one trough, Zhongda. What would a clever man make of that?'],
          ['simayi', 'That my lord has been reading reports from the stables too late at night. I would make nothing of it.'],
          ['caocao', 'A trough is a cao. You have two sons, I think. Clever boys.'],
          ['simayi', 'They are children, my lord. I am a secretary who has been lucky in his master.'],
          ['caocao', 'So you are. So was I, once. Go to bed. And Zhongda: I am glad you are on my side of this river.'],
        ] },
      ],
    },

    // 10. The first new camps reach Xu Huang, and Wen Pin comes up from Jiangxia (week 10).
    {
      id: 'first_camps', trigger: 'week', when: { weekGte: 10, flag: 'flood' },
      actions: [
        { do: 'rally', in: 'wan', faction: 'player', troops: 0.25 },
        { do: 'join', officer: 'wenpin', faction: 'player', city: 'wan', troops: 0.85 },
        { do: 'dialogue', place: 'wan', lines: [
          ['narrator', 'Wan. Xu Shang and Lu Jian bring in the first new camps. With them, from Jiangxia, comes the general who has kept the river for ten years.'],
          ['wenpin', 'Wen Pin of Jiangxia, my lord. I burned Guan Yu\'s boats at Xunkou once. He has built more. Give me torches.'],
        ] },
        { do: 'toast', text: '<b>Wen Pin</b> has come up from Jiangxia, and joins you at Wan.' },
      ],
    },

    // 9. Sun Quan's letter (week 10).
    {
      id: 'sun_letter', trigger: 'week', when: { weekGte: 10, flag: 'wu_asked' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'Sun Quan\'s answer comes up the river in a sealed tube. He will send Lü Meng against Guan Yu\'s rear, and he asks one thing.'],
          ['sunquan', 'Let it be kept secret, so that Guan Yu makes no preparation. Your servant Quan will take Jing and offer it as his service.'],
        ] },
        { do: 'choice', id: 'letter', kind: 'decision', place: 'xuchang',
          prompt: 'Sun Quan will strike Guan Yu from behind, and asks that it be kept secret. What is done with his letter?',
          options: [
            { label: 'Shoot it into both camps', zh: '洩', history: true, counsel: ['jiangji', 'Promise him secrecy, my lord, and let it leak. Fan will hold harder for knowing. Guan Yu will not know whether to stay or to go.'],
              effects: [{ flag: 'letter_leaked' }, { rep: { dread: 2 } },
                { annal: 'Cao Cao had Sun Quan\'s secret letter copied and shot by arrow into Fan and into Guan Yu\'s camp.' }],
              actions: [
                { do: 'rally', in: 'fancheng', faction: 'player', troops: 0.2 },
                { do: 'dialogue', lines: [
                  ['narrator', 'In Fan the garrison reads it aloud on the wall. In his camp Guan Yu reads it twice, and cannot make up his mind to go.'],
                ] },
                { do: 'toast', text: '<b>The letter is out.</b> Fan takes heart, and Guan Yu will not lead the next assault himself.' },
              ] },
            { label: 'Keep his secret', zh: '密', counsel: ['xiahoudun', 'He asked for silence, my lord. Keep it, and Lü Meng lands on a shore with nobody watching. The sooner he lands, the sooner it ends.'],
              effects: [{ flag: 'letter_kept' }, { rep: { virtue: 1 } },
                { annal: 'Cao Cao kept Sun Quan\'s letter secret, as it asked, and Guan Yu learned nothing until Jiangling had fallen.' }],
              actions: [{ do: 'toast', text: '<b>The secret is kept.</b> Wu will cross the river sooner for the silence.' }] },
          ] },
      ],
    },

    // 11. Twelve camps (week 12): the relief is ready, and the roads to Sizhong open.
    {
      id: 'twelve_camps', trigger: 'week', when: { weekGte: 12, flag: 'flood' },
      actions: [
        { do: 'flag', set: 'relief' },
        { do: 'unflag', set: 'valley_drowned' },
        { do: 'unflag', set: 'fan_ringed' },
        { do: 'rally', in: ['wan', 'yancheng', 'fancheng'], faction: 'player', troops: 0.3 }, // (boats reach a Fan that held)
        { do: 'fort', city: 'sizhong', value: 3 }, // (measured live: at 4 a fair force broke the rings one time in six on Normal)
        { do: 'ai', faction: 'shu', aggression: 0.45, graceWeeks: 0, holds: ['guanyu'] }, // his officers sortie as they see fit; he keeps to his rings
        { do: 'move', officer: 'guanyu', city: 'sizhong' },
        { do: 'move', officer: 'guanping', city: 'zengkou' }, // Guan Ping keeps the valley camp for his father
        { do: 'dialogue', place: 'sizhong', lines: [
          ['narrator', 'Xu Huang\'s first army was half recruits, and he would not take it against Guan Yu. Now the king sends him camp after camp: twelve in all.'],
          ['narrator', 'Guan Yu has ringed his camp at Sizhong ten deep with sharpened stakes and ditches, and sits in the middle of them with the river behind.'],
        ] },
        { do: 'objective', text: 'The relief is ready. Break the ten rings at Sizhong, and keep Fan.' },
        { do: 'toast', text: '<b>The water has fallen, and the relief is ready.</b> The roads through Zengkou and to Sizhong are open.' },
      ],
    },
    // (the same week, after them: what is left to do, and by when)
    { id: 'camps_held', trigger: 'week', when: { weekGte: 12, flag: 'flood', notFlag: 'fan_given' }, actions: [{ do: 'toast', text: 'Guan Yu waits at Sizhong inside ten rings of stakes. Break them before week 24 ends.' }] },
    {
      id: 'camps_given', trigger: 'week', when: { weekGte: 12, flag: 'fan_given' },
      actions: [
        { do: 'objective', text: 'The relief is ready. Break the ten rings at Sizhong and take Fan back before week 18 ends.' },
        { do: 'toast', text: 'Guan Yu waits inside ten rings of stakes, and his banner is on Fan. Break the rings and take the city before week 18 ends.' },
      ],
    },
    // With Sun Quan's letter in his hand he cannot make up his mind to stay or to go: until Wu lands, his officers
    // sortie half as readily (the same week as the twelve camps, after them).
    { id: 'camps_doubt', trigger: 'week', when: { weekGte: 12, flag: 'letter_leaked', notFlag: 'white_robes' }, actions: [{ do: 'ai', faction: 'shu', aggression: 0.2, graceWeeks: 0, holds: ['guanyu'] }] },
    {
      id: 'xuhuang_vow', trigger: 'week', when: { weekGte: 12, flag: 'flood', serves: { xuhuang: 'player' } },
      actions: [{ do: 'dialogue', lines: [
        ['xuhuang', 'Ten rings. Good. A man who sits inside ten rings cannot run at me either. We go in by the straight road, and we do not stop.'],
      ] }],
    },
    // Night Talk: the wall (Cao Ren and Man Chong, while Fan is still theirs).
    {
      id: 'night_wall', trigger: 'week', when: { weekGte: 13, flag: 'fan_sworn', owner: { fancheng: 'player' }, serves: { caoren: 'player', manchong: 'player' } },
      actions: [
        { do: 'nighttalk', pair: ['caoren', 'manchong'], title: 'The Wall', effects: [{ loyalty: ['caoren', 5] }, { loyalty: ['manchong', 5] }, { deed: ['caoren', 'Kept the wall of Fan with the water a plank below the parapet'] }], lines: [
          ['narrator', 'Night on the wall of Fan. The water has left a line of mud at the height of a man\'s chest. Below it, Guan Yu\'s watch fires float.'],
          ['caoren', 'When I was young I broke eight gates in one morning. I was the man who went through walls. Now I am the wall.'],
          ['manchong', 'It is the harder trade, General. Anyone can be brave going forward. Staying is done one hour at a time.'],
          ['caoren', 'That horse of yours. It was the best in the garrison.'],
          ['manchong', 'It was. I wanted the men to see that the oath cost somebody something.'],
        ] },
      ],
    },

    // 12. Zhang Liao rides from Hefei (week 14).
    {
      id: 'zhangliao_comes', trigger: 'week', when: { weekGte: 14, flag: 'relief', notFlag: 'siege_broken' },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'wan', troops: 0.85 },
        { do: 'dialogue', place: 'wan', lines: [
          ['narrator', 'A column comes in from the east, grey with the dust of six provinces. At its head is the man who held Hefei with eight hundred.'],
          ['zhangliao', 'I have ridden from Hefei without unsaddling, my lord. Yunchang and I were friends once. Show me where his rings are.'],
        ] },
        { do: 'toast', text: '<b>Zhang Liao</b> has come from Hefei, and joins you at Wan.' },
      ],
    },
    {
      id: 'liao_debt', trigger: 'week', when: { weekGte: 14, flag: 'relief', notFlag: 'siege_broken', memory: 'zhangliao_spared' },
      actions: [{ do: 'dialogue', lines: [
        ['zhangliao', 'At Hulao I cursed you to your face, my lord, and you let me live. That was twenty-nine years ago. Let me go in first today.'],
      ] }],
    },

    // 13. The relief. Zengkou: Xu Huang's trench. Sizhong: old friends, then the ten rings.
    {
      id: 'trench', trigger: 'battle_start', when: { city: 'zengkou', kind: 'siege', player: true, owner: { zengkou: 'shu' }, flag: 'relief', fights: 'xuhuang' },
      actions: [{ do: 'dialogue', place: 'zengkou', lines: [
        ['narrator', 'Before the camp at Zengkou, Xu Huang sets his men to dig a long trench, as if to cut the camp off from the river behind it.'],
        ['xuhuang', 'Dig where they can see every spade. I do not need the trench. I need them to count the spades.'],
      ] }],
    },
    {
      id: 'trench_battle', trigger: 'battle_start', once: false, when: { city: 'zengkou', kind: 'siege', player: true, owner: { zengkou: 'shu' }, flag: 'relief', fights: 'xuhuang' },
      actions: [{ do: 'battle', foePower: 0.85, title: 'The Long Trench', titleZh: '偃城長塹',
        note: '<b>The trench.</b> The garrison is watching the spades behind it. They fight with one eye on the road home.' }],
    },
    {
      id: 'rings_sight', trigger: 'battle_start', when: { city: 'sizhong', kind: 'siege', player: true, owner: { sizhong: 'shu' }, flag: 'relief' },
      actions: [{ do: 'narrate', lines: [
        'Sizhong. Ten rings of sharpened stakes, ditch behind ditch, and in the middle of them the green banner of the Saint of War.',
      ] }],
    },
    {
      id: 'old_friends', trigger: 'battle_start', when: { city: 'sizhong', kind: 'siege', player: true, flag: 'relief', fights: 'xuhuang', at: { guanyu: 'sizhong' } },
      actions: [{ do: 'dialogue', place: 'sizhong', lines: [
        ['narrator', 'The two armies draw up. Xu Huang and Guan Yu ride out between them and talk from the saddle, of old days and of nothing else.'],
        ['guanyu', 'Gongming. It has been years. Your beard has gone as grey as mine.'],
        ['xuhuang', 'Half of what I know about the long blade I learned from you, Yunchang. I have not forgotten Xuchang.'],
        ['narrator', 'Then Xu Huang turns his horse, and calls back to his own ranks so that both armies can hear.'],
        ['xuhuang', 'A thousand catties of gold to the man who brings me Guan Yunchang\'s head!'],
        ['guanyu', 'Elder brother. What words are these?'],
        ['xuhuang', 'This is the business of the state. I cannot put a friendship in front of it.'],
      ] }],
    },
    // while Jing is his, his name alone holds the line (a second wind); once it has fallen behind him, it does not
    {
      id: 'rings_battle', trigger: 'battle_start', once: false, when: { city: 'sizhong', kind: 'siege', player: true, flag: 'relief', notFlag: 'white_robes', at: { guanyu: 'sizhong' } },
      actions: [{ do: 'battle', def: 'guanyu', boss: SHAKES, fate: 'fled', title: 'Ten Rings of Stakes', titleZh: '十重鹿角', music: 'duel',
        note: '<b>Guan Yu.</b> Ten rings of stakes, and the Saint of War inside them. Half beaten, his name alone holds the line: he heals and hardens.' }],
    },
    {
      id: 'rings_battle_late', trigger: 'battle_start', once: false, when: { city: 'sizhong', kind: 'siege', player: true, flag: 'white_robes', at: { guanyu: 'sizhong' } },
      actions: [{ do: 'battle', def: 'guanyu', fate: 'fled', foePower: 0.8, title: 'The Rings Give Way', titleZh: '鹿角潰圍', music: 'duel',
        note: '<b>Guan Yu.</b> Jing has fallen behind him. His men are hungry and thinking of home, and his name no longer holds the line.' }],
    },
    // the arrow in his brow has not healed: Pang De is still fighting in this battle
    { id: 'rings_wound', trigger: 'battle_start', once: false, when: { city: 'sizhong', kind: 'siege', player: true, flag: 'arrow_hit', at: { guanyu: 'sizhong' } }, actions: [{ do: 'losses', officer: 'guanyu', hp: 0.88 }] },
    {
      id: 'rings_broken', trigger: 'capture', when: { city: 'sizhong', to: 'player' },
      actions: [
        { do: 'flag', set: 'rings_taken' },
        { do: 'narrate', lines: [
          'The relief goes through the stakes ring by ring, and does not stop. Guan Yu\'s men are driven into the Han, and the camp at Sizhong burns.',
        ] },
        { do: 'effects', list: [{ annal: 'The relief drove straight through ten rings of stakes at Sizhong and broke Guan Yu\'s camp.' }] },
      ],
    },
    {
      id: 'rings_praise', trigger: 'capture', when: { city: 'sizhong', to: 'player', serves: { xuhuang: 'player' } },
      actions: [
        { do: 'dialogue', place: 'sizhong', lines: [
          ['caocao', 'Thirty years I have led armies, and I never heard of a man driving straight into ten rings. General Xu, you have outdone Sun Wu.'],
          ['xuhuang', 'The men kept their ranks, my lord. That is all it ever is.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['xuhuang', 8] }, { deed: ['xuhuang', 'Drove straight through ten rings of stakes at Sizhong and relieved Fan'] }] },
      ],
    },
    { id: 'siege_broken_rings', trigger: 'capture', when: { city: 'sizhong', to: 'player', owner: { fancheng: 'player' }, notFlag: 'siege_broken' }, actions: SIEGE_BROKEN },
    { id: 'siege_broken_fan', trigger: 'capture', when: { city: 'fancheng', to: 'player', owner: { sizhong: 'player' }, flag: 'rings_taken', notFlag: 'siege_broken' }, actions: SIEGE_BROKEN },

    // 14. White robes: week 15 (13 if the letter was kept secret), or the week after the siege is broken.
    {
      id: 'white_robes', trigger: 'week', when: ROBES,
      actions: [
        { do: 'narrate', lines: [
          'Lü Meng had given out that he was sick, and a young scholar named Lu Xun wrote Guan Yu humble letters. Guan Yu moved his river guard north.',
          'Then the best soldiers of Wu lay down in the holds of merchant barges, and the men at the oars wore the white robes of traders.',
          'They took the beacon towers one by one in the dark, and no fire was lit. Mi Fang at Jiangling and Fu Shiren at Gong\'an opened their gates.',
        ] },
        { do: 'flag', set: 'white_robes' },
        { do: 'owner', city: 'jiangling', faction: 'wu' },
        { do: 'owner', city: 'gongan', faction: 'wu' },
        { do: 'join', officer: 'mifang', faction: 'wu', city: 'jiangling', troops: 0.6 },
        { do: 'join', officer: 'fushiren', faction: 'wu', city: 'gongan', troops: 0.6 },
        { do: 'move', officer: 'lumeng', city: 'jiangling' },
        { do: 'move', officer: 'luxun', city: 'gongan' },
        { do: 'relation', a: 'wu', b: 'shu', rel: 'hostile' },
        { do: 'ai', faction: 'shu', aggression: 0, holds: JING_ARMY }, // he presses Fan no further once his base is gone
        { do: 'baseless', faction: 'shu' }, // no city of his is supplied again: no recruits, no masons, hungry on the wall
        { do: 'dialogue', place: 'jiangling', lines: [
          ['lumeng', 'No man of mine takes so much as a rain hat from a house in Jiangling. The families of Guan Yu\'s soldiers are to be fed, and visited.'],
          ['narrator', 'Word of it goes north faster than any army. Guan Yu\'s men learn that their homes are safe and in other hands, and they begin to go home.'],
        ] },
        { do: 'effects', list: [{ annal: 'In white robes, Lü Meng crossed the river and took Jing behind Guan Yu without a battle.' }] },
        { do: 'toast', text: '<b>Jing has fallen to Wu.</b> Guan Yu\'s army is cut off: it gets no more men, fights hungry, and melts each week.' },
      ],
    },
    // the rings are half manned: men slip away from the stakes by night (measured live: with the rings whole, a fair
    // force still broke them only one time in four on Normal after Jing had fallen)
    {
      id: 'rings_thin', trigger: 'week', when: { ...ROBES, owner: { sizhong: 'shu' } }, // (the same week as the white robes)
      actions: [
        { do: 'fort', city: 'sizhong', value: 1 },
        { do: 'toast', text: '<b>The rings at Sizhong are half manned.</b> Guan Yu\'s men slip away from the stakes by night.' },
      ],
    },
    // his army melts: every week from the white robes to Maicheng (on top of what a cut-off army loses by itself)
    {
      id: 'army_melts', trigger: 'week', once: false, when: { flag: 'white_robes', notFlag: 'maicheng' },
      actions: [{ do: 'losses', officers: JING_ARMY, troops: 0.85 }],
    },

    // 15. Maicheng: a week after the siege is broken and Jing has fallen.
    {
      id: 'maicheng', trigger: 'week', when: { since: { siege_broken: 1, white_robes: 1 } },
      actions: [
        { do: 'flag', set: 'maicheng' },
        { do: 'move', officers: JING_ARMY, city: 'maicheng' },
        { do: 'losses', officers: JING_ARMY, troops: 0.2 },
        { do: 'owner', city: 'yancheng', faction: 'player' },
        { do: 'owner', city: 'zengkou', faction: 'player' },
        { do: 'narrate', lines: [
          'Guan Yu turns south for Jiangling and finds Wu on its walls. His army goes home a company at a time, to families Lü Meng has fed.',
          'With three hundred men he shuts himself in Maicheng, a town with a mud wall. Liao Hua rides west to beg for help that does not come.',
        ] },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['narrator', 'Wu sends an envoy under the wall with Sun Quan\'s offer: Jing for his own, and a marriage, if he will only open the gate.'],
          ['guanyu', 'Jade can be broken, and it stays white. Bamboo can be burned, and its joints stay straight. Go back and tell your master to come himself.'],
        ] },
        { do: 'objective', text: 'Guan Yu is shut in Maicheng with three hundred men. The year is ending.' },
      ],
    },

    // 16. The head (a week later). Every event here shares one condition (HEAD); what Cao Cao says over the box
    // depends on what the path remembers between the two of them.
    {
      id: 'linju', trigger: 'week', when: HEAD,
      actions: [
        { do: 'status', officer: 'guanyu', status: 'dead' },
        { do: 'status', officer: 'guanping', status: 'dead' },
        { do: 'status', officer: 'zhoucang', status: 'dead' },
        { do: 'status', officer: 'liaohua', status: 'reserve' },
        { do: 'owner', city: 'maicheng', faction: 'wu' },
        { do: 'narrate', lines: [
          'In the last month of the year Guan Yu breaks out of Maicheng by the north road, at night, with a dozen riders. Wu has left that road open.',
          'At Linju the trip ropes take his horse. A captain named Ma Zhong takes the man, and his son Guan Ping beside him.',
          'Sun Quan would have kept him. His officers ask what Cao Cao got for keeping him. Guan Yu is fifty-eight when he dies.',
        ] },
        { do: 'effects', list: [{ annal: 'In the winter of 219 Guan Yu was taken at Linju by the men of Wu and put to death, with his son Guan Ping.' }] },
      ],
    },
    {
      id: 'the_head', trigger: 'week', when: HEAD,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['narrator', 'Luoyang. A wooden box comes from Sun Quan, with a letter of congratulation. Cao Cao has the lid taken off himself.'],
        ['caocao', 'Yunchang. Have you been well since we parted?'],
        ['narrator', 'They say the eyes opened and the long beard stirred. The king falls back among his attendants, and it is a long time before he speaks.'],
        ['simayi', 'Sun Quan sends the head so that Liu Bei\'s anger falls here, my lord. Bury it as a prince is buried. Liu Bei will know whose deed it was.'],
        ['caocao', 'Have a body carved of aloes wood. Bury him south of the city as a prince, and every officer attends. I will pour the wine myself.'],
      ] }],
    },
    { id: 'head_wine', trigger: 'week', when: { ...HEAD, memory: 'wine_warm' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'Warm the wine first. He will know why.'],
    ] }] },
    { id: 'head_released', trigger: 'week', when: { ...HEAD, memory: 'yunchang_released' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I let him ride away from Xuchang with a robe on the point of his blade. I have never been sorry for it. I am not sorry now.'],
    ] }] },
    { id: 'head_passes', trigger: 'week', when: { ...HEAD, memory: 'passes_barred' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I barred five passes against him once, and he cut through all five. I should have known then that he would only ever be stopped from behind.'],
    ] }] },
    { id: 'head_debt', trigger: 'week', when: { ...HEAD, memory: 'huarong_debt' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'At Huarong he looked at twenty-seven beaten men and turned his horse aside. He paid what he owed. I am the one in debt now, to a box.'],
    ] }] },
    { id: 'head_blood', trigger: 'week', when: { ...HEAD, memory: 'huarong_blood' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'At Huarong nothing was owed between us, and he came at me like a stranger. I find that I mourn him all the same.'],
    ] }] },
    {
      id: 'buried', trigger: 'week', when: HEAD,
      actions: [
        { do: 'flag', set: 'yunchang_buried' },
        { do: 'narrate', lines: [
          'So Guan Yu was buried twice: his head at Luoyang with a prince\'s rites, his body at Dangyang. Wu and Wei each said the other killed him.',
        ] },
        { do: 'effects', list: [{ annal: 'Cao Cao buried the head of Guan Yu at Luoyang with the rites of a prince, and poured the wine himself.' }] },
        { do: 'objective', text: 'Luoyang, at the turn of the year. The king\'s head aches.' },
      ],
    },

    // 17. Epilogue, 220: the headaches and Hua Tuo (told, then answered).
    {
      id: 'headaches', trigger: 'week', when: EPI_A,
      actions: [
        { do: 'narrate', lines: [
          '220, the first month. After the burial the king\'s headaches do not leave him. When he shuts his eyes he sees the box.',
          'A physician is sent for: Hua Tuo, who is said to have scraped the poison from Guan Yu\'s arm bone while Guan Yu played chess.',
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['huatuo', 'The sickness is inside the skull, my lord. Drink this and sleep. I open the bone with a small axe, and take it out.'],
          ['caocao', 'You scraped Yunchang\'s arm, and now you want my head. Who sent you? Take him down to the cells.'],
          ['narrator', 'Hua Tuo dies in the prison of Luoyang within ten days. The gaoler\'s wife burns his book of medicine, for fear of it.'],
          ['xuchu', 'Mmh. My lord. The old doctor is dead in the cells. I took him his supper. He asked me how your head was.'],
        ] },
        { do: 'choice', id: 'huatuo', kind: 'reaction', place: 'xuchang',
          prompt: 'Hua Tuo is dead in prison, and the pain is no better. What does Cao Cao say to Xu Chu?',
          options: [
            { label: 'The realm has other doctors', zh: '棄', history: true, counsel: ['xiahoudun', 'A man who asks to open the king\'s skull is a physician or an assassin, my lord. You could not wait to find out which.'],
              effects: [{ flag: 'huatuo_scorned' }, { rep: { dread: 2 } },
                { annal: '220. Cao Cao put the physician Hua Tuo in prison, where he died, and said the realm had other doctors.' }] },
            { label: 'I have killed my own cure', zh: '悔', counsel: ['xuchu', 'Mmh. Say it was a mistake, my lord. Only to me. I am not clever enough to repeat it.'],
              effects: [{ flag: 'huatuo_regret' }, { rep: { virtue: 2 } }, { loyalty: ['xuchu', 5] },
                { annal: '220. Cao Cao put the physician Hua Tuo in prison, where he died, and said afterward that he had killed his own cure.' }] },
          ] },
        { do: 'flag', set: 'huatuo_over' },
        { do: 'objective', text: 'Luoyang, the first month of 220. The king has sent for his son.' },
      ],
    },

    // 18. Epilogue, 220: the last orders, by what the path remembers, and the death of Cao Cao. Every event here
    // shares one condition (EPI_B) and is taken in this order; there is no choice left to make.
    {
      id: 'last_orders', trigger: 'week', when: EPI_B,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['narrator', 'Luoyang. The king can no longer rise. He sends for his old officers and for his son, and has the lamps brought close.'],
        ['caocao', 'The realm is not settled, so do not mourn me by the old rules. Every officer stays at his post. Bury me in what I am wearing.'],
        ['caocao', 'What incense is left, divide among the ladies. Let them learn to plait silk sandals and sell them. They will need a trade.'],
        ['xiahoudun', 'Sandals? ...I have followed you for fifty years, Mengde, and you talk to me about sandals.'],
        ['caocao', 'I have talked about the realm for fifty years, Yuanrang. Somebody must think about the sandals.'],
      ] }],
    },
    { id: 'orders_dianwei', trigger: 'week', when: { ...EPI_B, memory: 'dianwei_lives' }, actions: [{ do: 'dialogue', lines: [
      ['narrator', 'At the door of the room, as at every door for twenty-three years, stands Dian Wei. Nobody has told him that he may sit.'],
      ['caocao', 'Evil Comes. When I am gone, stand at my son\'s door. And for once in your life, sit down first.'],
    ] }] },
    { id: 'orders_ang', trigger: 'week', when: { ...EPI_B, memory: 'ang_lives' }, actions: [{ do: 'dialogue', lines: [
      ['caoang', 'I am here, Father.'],
      ['caocao', 'Ang. You gave me a horse at the Yu river, and I never gave it back. Keep your brother honest. It is the only thing I ask of you.'],
    ] }] },
    { id: 'orders_boshe', trigger: 'week', when: { ...EPI_B, memory: 'boshe_regret' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'Once, before an army, I took back the worst thing I ever said. I find it is the one day I do not have to go over again tonight.'],
    ] }] },
    { id: 'orders_burned', trigger: 'week', when: { ...EPI_B, memory: 'letters_burned' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'The letters at Guandu. I never learned who wrote them. Any man in this room may have, and every one of you is here. That was the point.'],
    ] }] },
    { id: 'orders_read', trigger: 'week', when: { ...EPI_B, memory: 'letters_read' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I read the letters at Guandu. I know which of you wrote to Yuan Shao. I never said so, and I will not say so now. Let it die with me.'],
    ] }] },
    { id: 'orders_owned', trigger: 'week', when: { ...EPI_B, memory: 'caimao_owned' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I told a fleet once that I had been deceived. It cost nothing. I wish I had learned the price of that sooner.'],
    ] }] },
    { id: 'orders_silent', trigger: 'week', when: { ...EPI_B, memory: 'caimao_silent' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'Cai Mao died for a letter I should have read twice. I never said so. If anyone is writing this down, write that.'],
    ] }] },
    {
      id: 'last_word', trigger: 'week', when: EPI_B,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['caocao', 'Zihuan. Sima Yi is the best mind you have. Use him every day, and never turn your back. I dreamed of three horses at one trough.'],
        ['caopi', 'I will remember it, Father.'],
        ['caocao', 'Bury me without gold. Let the realm remember what I built, and forget what it cost.'],
      ] }],
    },
    {
      id: 'hegemon_dies', trigger: 'week', when: EPI_B,
      actions: [
        { do: 'flag', set: 'han_closed' },
        { do: 'narrate', lines: [
          'On the twenty-third day of the first month, at Luoyang, Cao Cao died. He was sixty-six. He never took the throne he had stood beside.',
        ] },
        // (novel chapters 79 and 80: seven paces, and the third refusal)
        { do: 'dialogue', scene: 'moon', where: { zh: '鄴宮', en: 'The palace at Ye' }, lines: [
          ['narrator', 'Cao Zhi does not come to the funeral. His brother sends for him, with Xu Chu to do the asking.'],
          ['caopi', 'Father used to say that you made verses as other men breathe. Walk seven paces. If there is no poem by then, there will be no poet.', { mood: 'angry' }],
          ['caopi', 'It is to be about brothers. And you may not use the word.'],
          ['narrator', 'Cao Zhi walks.'],
          ['caozhi', '"They boil the beans, and burn the stalks to do it. The beans are weeping in the pot."', { mood: 'grief' }],
          ['caozhi', '"We grew up from the one root, you and I. Why are you in such a hurry to see me cooked?"', { mood: 'grief' }],
          ['narrator', 'It is seven paces. Cao Pi looks out of the window for some time. He sends his brother to a small town, and later to a smaller one.'],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '受禪臺', en: 'The altar outside Xuchang' }, lines: [
          ['narrator', 'In the tenth month the last Emperor of the Han gives up his throne. He has to offer it three times, so that it can be refused twice.'],
          ['caopi', 'So that is how it was done, in the days of the sage kings. I have often wondered.', { mood: 'wry' }],
          ['narrator', 'The Han had lasted four hundred years. The new house is called Wei. The first thing it does is to find its father a better title.'],
        ] },
        { do: 'effects', list: [{ annal: '220. Cao Cao died at Luoyang, aged sixty-six. Within the year Cao Pi ended the Han and founded Wei.' }] },
      ],
    },

    // The deadline is near.
    // Cao Ren's deed, by what became of Fan (the week after the siege is broken).
    { id: 'deed_fan_held', trigger: 'week', when: { since: { siege_broken: 0 }, notFlag: 'fan_left', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Held Fan through the flood of 219 until the siege was broken'] }] }] },
    { id: 'deed_fan_given', trigger: 'week', when: { since: { siege_broken: 0 }, flag: 'fan_given', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Gave up Fan to the flood of 219, and took it back with the relief before the year was out'] }] }] },
    { id: 'deed_fan_fell', trigger: 'week', when: { since: { siege_broken: 0 }, flag: 'fan_fell', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Lost Fan to Guan Yu in the flood of 219, and won it back within the fortnight'] }] }] },
    {
      id: 'given_warning', trigger: 'week', when: { week: 15, flag: 'fan_given', notFlag: 'siege_broken' },
      actions: [{ do: 'toast', text: '<b>Four weeks left.</b> If Guan Yu\'s banner is still on Fan when week 18 ends, the south stops waiting for the king.' }],
    },
    {
      id: 'winter_warning', trigger: 'week', when: { week: 21, notFlag: 'siege_broken' },
      actions: [{ do: 'toast', text: '<b>Four weeks left.</b> If Guan Yu still sits before Fan when the year ends, the Emperor will be moved.' }],
    },
  ],

  banter: {
    pangde: {
      style: 'fierce',
      start: ['The coffin is waiting. For one of us.'],
      idle: ['Keep the white horse where they can see it.', 'I did not bring that box for show.'],
      duelWin: ['Not today, {foe}. The box stays empty.'],
      vs: {
        guanyu: { duelStart: ['Guan Yunchang! I have brought the box for your head.'], duelWin: ['Look up, Yunchang. That was my arrow.'] },
      },
    },
    guanyu: {
      style: 'steady',
      start: ['The river is mine. So is this field.'],
      idle: ['Thirty years, and they still send boys.'],
      duelStart: ['I am Guan Yunchang. Give me your name, {foe}, so that it is remembered.'],
      duelWin: ['Go back, {foe}, and send me someone older.'],
      vs: {
        xuhuang: { duelStart: ['Gongming. So it is the state\'s business. Very well.'] },
        pangde: { duelStart: ['You brought your own coffin. I will not waste it.'] },
      },
    },
    xuhuang: {
      style: 'steady',
      start: ['Keep your ranks. That is all it ever is.'],
      duelStart: ['Xu Gongming. This is the business of the state, {foe}. Nothing else.'],
      duelWin: ['Stand down, {foe}. It is finished.'],
      vs: {
        guanyu: { duelStart: ['Yunchang. Today I am only the king\'s officer.'], duelWin: ['You showed me that stroke yourself, Yunchang, at Xuchang.'] },
      },
    },
  },
};
