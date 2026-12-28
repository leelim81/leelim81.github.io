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
const ARROW = { at: 0.55, heal: 0.2, atk: 1.35, def: 1.15, secs: 20, zh: '一箭中額', en: 'THE ARROW FINDS ITS MARK', line: 'They call me the General on the White Horse! Look up, Guan Yu!' };
const COFFIN = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.3, secs: 25, zh: '抬櫬決死', en: 'I BROUGHT MY OWN COFFIN', line: 'A good general does not run from death to keep his life. Today is the day I die.' };
const SWORN = { at: 0.45, heal: 0.25, atk: 1.15, def: 1.4, secs: 30, zh: '誓守樊城', en: 'THE OATH ON THE WALL', line: 'We have sworn an oath on the white horse! Not one step back from this wall!' };
const SHAKES = { at: 0.45, heal: 0.25, atk: 1.3, def: 1.25, secs: 25, zh: '威震華夏', en: 'HIS NAME SHAKES THE REALM', line: 'Break as many fences as you like! I am still Guan Yu. Come here, and learn what that means!' };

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
  prompt: 'Yu Jin has served Cao Cao for thirty years. Now he has surrendered to Guan Yu. What does Cao Cao say of him before the court?',
  options: [
    { label: 'Pang De was the better man', zh: '嘆', history: true, counsel: ['xiahoudun', 'Yu Jin had an army behind him, my lord, and still he knelt. Say what every soldier is thinking, so that the next general hears it.'],
      effects: [{ flag: 'yujin_judged' }, { rep: { dread: 2 } }, { loyalty: ['xiahoudun', 5] },
        { annal: 'Cao Cao said of Yu Jin: I have known him for thirty years, and when danger came he did worse than Pang De.' }] },
    { label: 'It was the river that beat him', zh: '恕', counsel: ['simayi', 'A river beat him, my lord, not an army. He knelt, and thirty thousand men are alive who would have drowned. Do not judge him yet.'],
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
  { do: 'effects', list: [{ annal: "The rings of stakes round Guan Yu's camp were broken, and the siege of Fan was lifted. Guan Yu fell back to his boats." }] }, // (Cao Ren's deed: events `deed_fan_*`)
  { do: 'objective', text: 'The siege of Fan is broken. Guan Yu still holds the river, but the men of Wu are behind him.' },
  { do: 'toast', text: '<b>The siege of Fan is broken.</b> The week limit no longer counts. Now watch what Wu does behind Guan Yu\'s back.' },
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
  couplet: { zh: '龐令明抬櫬決死戰　關雲長放水淹七軍', en: 'Pang De brings his own coffin to the battle. Guan Yu drowns seven armies in the river.' },
  blurb: "Guan Yu comes north with a fleet. Cao Ren must hold the city of Fan through the autumn rains, until Cao Cao can send enough men to save it. And in the south, Sun Quan is watching Guan Yu's back.",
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
    { id: 'wan', name: 'Wan', zh: '宛城', lon: 112.55, lat: 33.52, size: 2, kind: 'city', role: 'granary', owner: 'wei', fort: 3 },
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
    huarong_debt: { line: ['caocao', 'At Huarong Guan Yu turned his horse aside, and let me live. He owes me nothing now. This time he will not turn aside.'] },
    huarong_blood: { line: ['caocao', 'At Huarong Guan Yu barred my road, and I cut my way past him. He owes me nothing, and I owe him nothing. So he comes as an enemy.'] },
    chained: { line: ['yujin', 'At Red Cliffs we chained our ships together, my lord, and they all burned together. My seven camps stand close together too. It is my habit.'] },
    unchained: { line: ['yujin', 'At Red Cliffs we did not chain the ships, my lord, and still we lost. Northern men should fight on dry ground. So I camp on dry ground.'] },
    went_back: { line: ['caocao', 'At Hefei Zhang Liao had got away safely, and he went back in for three hundred men. If I ever need saving, he is the man I shall send for.'] },
    xunyu_visited: { line: ['caocao', 'When Xun Yu was dying, I took him some soup. He said that he had always thought I served the Han. I still do not know how to answer him.'] },
    pangde_seen: { effects: [{ loyalty: ['pangde', 5] }], line: ['caocao', 'Eight years ago, at the Wei river, I saw a man on a white horse who was afraid of nothing. He is Pang De, and now he fights for me.'] },
    hansui_turned: { line: ['xiahoudun', 'Han Sui came over to us at Tong Pass, my lord, and he never betrayed us. The men of the west keep their word. Pang De is one of them.'] },
    ang_lives: { effects: [{ loyalty: ['caopi', -5] }], line: ['caoang', 'Father, let me go with the army that is to save Fan. For twenty years I have stood in your council. I would like to stand in a battle again.'] },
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
    { id: 'manchong', faction: 'wei', city: 'fancheng', lv: 19, name: 'Man Chong', zh: '滿寵', war: 62, lead: 82, int: 84, troops: ['shield', 'archer'], special: { name: 'The White Horse Oath', zh: '沉馬為誓', kind: 'rally', power: 1.05 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#e8e4dc', cape: true }, quote: 'A flood from the mountains comes fast, and goes fast. We stay.' },
    { id: 'niujin', faction: 'wei', city: 'fancheng', lv: 18, name: 'Niu Jin', zh: '牛金', war: 80, lead: 66, int: 40, troops: ['cavalry', 'sword'], special: { name: 'Three Hundred Riders', zh: '三百突騎', kind: 'stampede', power: 0.95 }, look: { body: 'large', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'axe', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'At Jiangling three hundred of us rode out against six thousand. General Cao Ren came back for me, and got me out.' },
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
    { id: 'guanyu', faction: 'shu', city: 'sizhong', lv: 27, elusive: true, items: ['greendragon'], quote: 'I am Guan Yu. The whole realm knows the name.' },
    { id: 'guanping', faction: 'shu', city: 'sizhong', lv: 21, elusive: true },
    { id: 'zhoucang', faction: 'shu', city: 'sizhong', lv: 20, elusive: true, look: { ...SHU } },
    { id: 'liaohua', faction: 'shu', city: 'sizhong', lv: 19, elusive: true, look: { ...SHU } },
    // the two men he left behind, and threatened before he marched
    { id: 'mifang', faction: 'shu', city: 'jiangling', lv: 15, hold: true, elusive: true, name: 'Mi Fang', zh: '糜芳', war: 58, lead: 56, int: 48, troops: ['shield', 'archer'], special: { name: 'Keeper of the Stores', zh: '守倉', kind: 'rally', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Guan Yu says that he will punish me, as soon as he comes home.' },
    { id: 'fushiren', faction: 'shu', city: 'gongan', lv: 14, hold: true, elusive: true, name: 'Fu Shiren', zh: '傅士仁', war: 60, lead: 54, int: 40, troops: ['spear', 'sword'], special: { name: "Gate of Gong'an", zh: '公安守', kind: 'pierce', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: "I keep Guan Yu's gate for him. He has never once thanked me for it." },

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
  difficulty: { easy: { enemyPower: 1.1, storyPower: 0.85 }, normal: { enemyPower: 2.2, ai: 1.4, enemyRecruit: 2, storyPower: 1 }, hard: { enemyPower: 2.4, ai: 1.5, enemyRecruit: 2.1, storyPower: 1.3 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)
  // Alliances (js/envoys.js) are new in this chapter: Sun Quan can be asked from the letter (`the_capital`) to the white robes.
  envoys: { ally: { wu: { from: 'wu_asked', until: 'white_robes', base: 0.4, gain: 'Lü Meng would cross the river two weeks sooner.',
    where: { en: 'Jianye', zh: '建業' },
    talk: [ // (how the hall opens; the plea, the adviser, and the answer follow: js/envoytalk.js)
      [['sunquan', 'At Hefei, Zhang Liao and eight hundred men chased me over a broken bridge. And now his King would like a favour of me?'], ['envoy', 'The King tells that story himself, my lord. He always finishes by saying how well you jumped.']],
      [['envoy', 'Guan Yu shot these letters into Fan, my lord, telling the city to open its gates. He never speaks of you. He thinks that you will sit still.'], ['sunquan', 'Yes, he would think that. ...Leave the letters here. Lü Meng should read them. He is not nearly as ill as people say.']],
      [['sunquan', "Suppose that I do it, and Guan Yu is gone. Whose is Jing then, Cao Cao's or mine?"], ['envoy', "Yours, my lord, under the Emperor's own seal. On the map of Jing, the King would much rather read your name than Guan Yu's."]],
    ],
    why: [{ v: 0.15, text: 'Guan Yu insulted his son' }, { v: 0.05, text: 'Wants Jing for himself' }] } } },

  objectives: {
    text: 'Hold Fan and Wan against Guan Yu until help comes. Then break the rings of stakes round his camp at Sizhong before the end of week 24.',
    win: [
      { type: 'capture', city: 'sizhong', text: 'Break the ten rings of stakes at Sizhong' },
      { type: 'capture', city: 'fancheng', text: 'Keep Fan in Cao Ren\'s hands' },
      { type: 'flag', flag: 'han_closed', text: 'Hold on until the end of the year' },
    ],
    lose: [
      { type: 'flag', flag: 'fan_lost', city: 'fancheng', notFlag: 'fan_given', short: 'Fan is stormed, and stays in Guan Yu\'s hands for two weeks', text: "Fan has been in Guan Yu's hands for two weeks. Every city between the Han river and the Yellow River opens its gates to him." },
      { type: 'lose_city', city: 'wan', text: "Wan has fallen. Guan Yu is three days' march from Xuchang, and the Emperor is carried away to the north in a cart." },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been captured. He held the realm together with his own two hands, and without him it falls to pieces in one season.' },
      // Fan given up (Man Chong's choice): the south will not wait the whole year for it. Measured so that leaving
      // and staying win about as often (see HANDOFF): leaving keeps the garrison and risks nothing on the wall,
      // and pays for it in weeks.
      { type: 'deadline', week: 18, flag: 'fan_given', unless: 'siege_broken', short: 'After giving up Fan, you do not win it back and break the siege by the end of week 18', text: "Guan Yu's banner has flown over Fan for eleven weeks, and nobody has come to take it down. The cities behind it stop waiting for Cao Cao." },
      { type: 'deadline', week: 24, unless: 'siege_broken', text: "The year is ending, and Guan Yu still sits before Fan. In the capital they have begun to load the Emperor's carts." },
    ],
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { flag: 'pangde_saved' }, text: "Fan is saved, and Guan Yu is dead. Sun Quan rules everything south of the river. Pang De's coffin went home empty. In the spring Cao Cao is buried in plain clothes, and his son takes the throne that he never took himself." },
      'Fan is saved, and Guan Yu is dead. Sun Quan rules everything south of the river, and seven armies lie drowned under the Han. In the spring Cao Cao is buried in plain clothes, and his son takes the throne that he never took himself.',
    ],
    defeat: "From the Han river to the Yellow River, everybody trembles at Guan Yu's name. Cao Cao spent thirty years putting the north together, and at Fan it is cut in two.",
  },

  // The end of the Wei path (js/storyui.js pathEnding): after the last victory card the Storyteller tells the path
  // back by what the profile remembers. Each verse is a list of tellings; the first whose `when` holds is shown,
  // and a verse with no telling that holds is passed over. Then the judgement, the Annals and the credits.
  finale: {
    zh: '終章', title: 'The Last Page',
    open: 'The Storyteller turns back through the book, and reads out how it all went, this time.',
    verses: [
      [SAY({ memory: 'wine_warm' }, 'At Sishui Gate no lord would give Guan Yu a seat, and Cao Cao warmed a cup of wine for him. Thirty years later he warmed one for his grave.'),
        SAY({}, 'Cao Cao began with a forged order and five thousand men, while the great lords of the east were still talking about their ancestors.')],
      [SAY({ memory: 'zhangliao_spared' }, 'At Hulao he spared a prisoner who cursed him to his face. It was Zhang Liao, who later held Hefei for him with eight hundred men.')],
      [SAY({ memory: 'xu_answered' }, 'His army had killed the people of Xu, and he stood by the Si river and took the blame. When Chen Gong was about to die, he remembered that.'),
        SAY({ memory: 'xu_unanswered' }, 'His army killed the people of Xu, and he never answered for it. With his last words Chen Gong spoke of the Si river, and nobody looked up.')],
      [SAY({ memory: 'trusted_tian' }, 'At Puyang he believed a friendly letter, and rode into a trap full of fire. He came out of it without his beard, and wiser.')],
      [SAY({ memory: 'ang_lives' }, 'At the Yu river his eldest son gave him his own horse, and both of them lived. Cao Ang stood by his bed at the end, and kept his brother honest.'),
        SAY({}, 'At the Yu river his eldest son gave him his own horse, and was killed. Of all the debts of his life, it was the one that he could never pay.')],
      [SAY({ memory: 'dianwei_lives' }, "At Wancheng Dian Wei held the gate alone, and everybody thought that he must die. He lived, and guarded his lord's door for twenty-three years.")],
      [SAY({ memory: 'xiu_door_open' }, 'Zhang Xiu had nearly killed him at Wancheng, and still he left a door open for him. Before Guandu Zhang Xiu came in, and brought Jia Xu.')],
      [SAY({ memory: 'warned_xiapi' }, 'Before he flooded Xiapi, he gave its people three days to leave. In Xu they did not forget that, either.')],
      [SAY({ memory: 'xuande_honoured' }, 'At Pengcheng he sat Liu Bei at his own table, as an honoured guest. Liu Bei never forgot it, and took Hanzhong from him all the same.')],
      [SAY({ memory: 'boshe_regret' }, '"Better that I wrong the world than let the world wrong me," he once said. At White Gate Tower, before his whole army, he took it back.'),
        SAY({}, '"Better that I wrong the world than let the world wrong me," he once said. He never took it back, and the world never forgot it.')],
      [SAY({ memory: 'yunchang_released' }, 'He let Guan Yu ride away from Xuchang, back to his brother, and gave him a robe for the road. Neither of them ever forgot it.'),
        SAY({ memory: 'passes_barred' }, 'He tried to stop Guan Yu at five passes, and lost six officers. When they met again at Huarong, Guan Yu would not let him pass.')],
      [SAY({ memory: 'letters_burned' }, 'After Guandu he found letters that his own officers had written to Yuan Shao. He burned them unread, and nobody ever knew whose they were.'),
        SAY({ memory: 'letters_read' }, 'After Guandu he read the letters that his own officers had written to Yuan Shao. He never spoke of it, and they served him very carefully.')],
      [SAY({ memory: 'caimao_owned' }, 'At Red Cliffs he was tricked into killing two admirals, and he told the whole fleet so. After that Wen Pin guarded his river for life.'),
        SAY({ memory: 'caimao_silent' }, 'At Red Cliffs he was tricked into killing two admirals, and he never admitted it. New men took over the fleet, and it burned.')],
      [SAY({ memory: 'huarong_debt' }, 'At Huarong he had only twenty-seven men left, and Guan Yu turned his horse aside. The old kindness was paid back, and both of them knew it.'),
        SAY({ memory: 'huarong_blood' }, 'At Huarong Guan Yu barred his road, and he cut his way through. After that, neither of them owed the other anything.')],
      [SAY({ memory: 'hansui_turned' }, 'At Tong Pass he sent Han Sui a letter full of blots, so that Ma Chao would suspect him. Han Sui came over, and then the west was quiet.')],
      [SAY({ memory: 'xunyu_visited' }, 'When Xun Yu lay dying, he brought him soup. At last he told his oldest friend the truth: it was not the Han that he had been serving.'),
        SAY({ memory: 'box_empty' }, 'He sent Xun Yu, his oldest friend, a food box with nothing in it. Xun Yu understood it, and took poison.')],
      [SAY({ memory: 'went_back' }, 'At Hefei Zhang Liao cut his way out of a hundred thousand men. The ones he had left behind called to him, and he went back in for them.')],
      [SAY({ flag: 'pangde_saved' }, "At Fan the rain drowned his seven armies, as he had once drowned Lu Bu's city. But Pang De got away in time, and his coffin went home empty."),
        SAY({ flag: 'yujin_yielded' }, "At Fan the rain drowned his seven armies, as he had once drowned Lu Bu's city. Yu Jin knelt to Guan Yu. Pang De would not, and died."),
        SAY({}, "At Fan the rain drowned his camp, as he had once drowned Lu Bu's city. He had taught the world that trick, and the world had learned it.")],
    ],
    // The judgement (STORY_BIBLE §5.1): Xu Shao's two sayings. The flags of mercy and the flags of hardness are
    // counted; one saying is shown if it leads by `lead` or more, both if neither does.
    judgement: {
      order: ['zhangliao_spared', 'xu_answered', 'xiu_door_open', 'xuande_honoured', 'warned_xiapi', 'boshe_regret', 'yunchang_released', 'letters_burned', 'caimao_owned', 'huarong_debt'],
      chaos: ['xu_unanswered', 'trusted_tian', 'passes_barred', 'letters_read', 'caimao_silent', 'huarong_blood'],
      lead: 3,
      tellings: {
        order: { zh: '治世之能臣', en: 'A capable minister in an age of order', text: 'The men who served him remembered how often he had been merciful. In a quieter age he would have lived and died a good minister.' },
        chaos: { zh: '亂世之奸雄', en: 'A treacherous hero in an age of chaos', text: 'The men who served him remembered what it cost to make a mistake near him. It was a cruel age, and nobody learned its lessons better.' },
        both: { zh: '能臣　奸雄', en: 'A capable minister in an age of order, a treacherous hero in an age of chaos', text: 'When Cao Cao was young, a famous judge of men said both these things of him, and he laughed. The Storyteller still cannot choose one.' },
      },
    },
    close: 'So ends the Path of Wei. The realm is in three pieces now, and none of the men who broke it will live to see it made whole again.',
    seal: '魏',
  },

  events: [
    // 1. Opening: Guan Yu marches north, and the coffin comes into the camp.
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'It is the autumn of 219. Liu Bei has taken Hanzhong from Cao Cao, and made himself its king. Now his brother Guan Yu sails north from Jing.',
          'Guan Yu wants the city of Fan, on the Han river. Cao Ren holds it for Cao Cao. If it falls, the road lies open to the Emperor in Xuchang.',
          'Cao Cao is sixty-four now, and his head aches. He sends seven armies south to save Fan, under old Yu Jin. Pang De rides with them.',
        ] },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'The seven armies camp at Zengkou, north of Fan, in a valley beside the river. Pang De drives in with a cart, and on the cart is a coffin.'],
          ['yujin', 'General Pang, the men are asking what that is for.'],
          ['pangde', 'It is for Guan Yu, or it is for me. My old lord Ma Chao serves Liu Bei now, and so does my brother. I know that the men do not trust me.'],
          ['pangde', 'So let them all see it. If I kill Guan Yu, his head goes in it. If he kills me, put me in it. It will not go home empty.'],
          ['yujin', 'For thirty years I have kept my camps by the rules, General, and there is no rule for coffins. Put it where the men cannot see it.'],
          ['narrator', 'Pang De leaves it exactly where the men can see it.'],
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'In the capital, Xuchang, Cao Cao stands before a map of the Han river, with Sima Yi beside him.'],
          ['caocao', "I knew Guan Yu when he was only a mounted archer, and no lord would give him a seat. Now he is the first of Liu Bei's Five Tiger Generals."],
          ['simayi', 'In front of him is Fan, my lord. Behind him is Sun Quan. And he only ever looks in front of him.'],
          ['caocao', 'Sima Yi sees a long way. Remember that he said that. I certainly shall.'],
        ] },
        { do: 'objective', text: 'Guan Yu has come to Fan. Hold the city, and the camp at Zengkou, and the road back to Wan.' },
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
          ['dianwei', "My beard's gone grey guarding this door, my lord. Send me south! I want to see if Guan Yu's has gone grey too."],
        ] },
      ],
    },

    // 2. Night Talk: the coffin (a quiet week before the duel).
    {
      id: 'night_coffin', trigger: 'week', when: { weekGte: 2, notFlag: 'flood', serves: { pangde: 'player', yujin: 'player' } },
      actions: [
        { do: 'nighttalk', pair: ['pangde', 'yujin'], title: 'The Coffin', effects: [{ loyalty: ['pangde', 5] }, { loyalty: ['yujin', 5] }, { deed: ['pangde', 'Brought his own coffin to the war at Fan'] }], lines: [
          ['narrator', 'It is night at Zengkou, and it has begun to rain. Yu Jin goes round the camp, and finds Pang De sitting on his coffin, waxing his bowstring.'],
          ['yujin', 'You are new in this army, General Pang, and new men are watched. I do not say that it is fair.'],
          ['pangde', 'Ma Chao was my lord. I fell ill in Hanzhong, and he left me there. Then Cao Cao took me in. He is the first lord who has not left me behind.'],
          ['yujin', 'I have followed him for thirty years. I was never the bravest of his men. I was the one whose camp was always still standing in the morning.'],
          ['pangde', 'Then we need each other, General. You keep the camp, and I will stand in front of it.'],
          ['narrator', 'Yu Jin goes on round the camp. Behind him the rain drums harder and harder on the coffin lid, and Pang De does not go in.'],
        ] },
      ],
    },

    // 3. The coffin (week 3): Pang De rides out against Guan Yu, and his arrow finds its mark.
    {
      id: 'coffin_duel', trigger: 'week', when: { weekGte: 3, notFlag: 'coffin_over', serves: { pangde: 'player' }, at: { guanyu: 'sizhong' } },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'Guan Yu comes up from the river to look at the seven armies. One man rides out to meet him on a white horse, with a coffin on a cart behind.'],
          ['pangde', "Guan Yu! I am Pang De of Nan'an! The King of Wei has sent me for your head, and I have brought the box to put it in!"],
          ['guanyu', 'One man, and a box? It is a waste of the Green Dragon blade. ...Very well. Come!'],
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
        note: '<b>Guan Yu himself.</b> When Pang De is hurt, he shoots straighter. Hurt Guan Yu enough, and his men will carry him from the field.' }],
    },
    {
      id: 'coffin_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', loser: 'guanyu', flag: 'coffin_fight' },
      actions: [
        { do: 'flag', set: 'arrow_hit' },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'They fight a hundred bouts, with both armies looking on. Then Pang De turns as if to run away, twists round in the saddle, and shoots.'],
          ['narrator', 'The arrow hits Guan Yu in the forehead. Pang De rides in to finish him. Then a gong sounds from the camp: Yu Jin is calling him back.'],
          ['yujin', 'The King warned us about Guan Yu. I was afraid that he was leading you into a trap.'],
          ['pangde', 'He was falling off his horse, General! If you had not sounded that gong, I would have his head by now!'],
        ] },
        { do: 'effects', list: [{ loyalty: ['pangde', 5] }, { deed: ['pangde', 'Shot Guan Yu in the forehead before the walls of Fan'] },
          { annal: 'Before Fan Pang De shot Guan Yu in the forehead. He was riding in to finish him, when Yu Jin sounded the gong and called him back.' }] },
        { do: 'level', officer: 'pangde', add: 1 },
        { do: 'toast', text: '<b>The arrow found its mark.</b> It will be weeks before Guan Yu can lead an attack on the city himself.' },
      ],
    },
    {
      id: 'coffin_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', winner: 'guanyu', flag: 'coffin_fight' },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'They fight a hundred bouts. Guan Yu is old now, but the Green Dragon blade falls as hard as ever, and Pang De has to ride back to camp.'],
          ['pangde', 'The coffin is still empty. So neither of us has finished.'],
        ] },
      ],
    },
    { id: 'coffin_after', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'coffin_fight' }, actions: [{ do: 'unflag', set: 'coffin_fight' }, { do: 'flag', set: 'coffin_over' }] },

    // 4. The rains (week 4): Cheng He names the low ground, and the rise beside it.
    {
      id: 'rains', trigger: 'week', when: { week: 4 },
      actions: [
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', 'It rains for ten days without stopping. The river creeps up the valley, brown and quiet. Nobody in the camp measures how high it is.'],
          ['chenghe', 'General, our camp is right beside the river! There are old walls on the high ground to the east, at Yancheng. Move the armies there tonight!'],
          ['yujin', 'An army that moves every time it rains is not an army. The camp stays where the King put it. Do not frighten the men again.'],
          ['narrator', 'Down the river Guan Yu has stopped drilling his soldiers. They are building rafts, and gathering every boat on the Han.'],
        ] },
        { do: 'toast', text: '<b>It has rained for ten days.</b> The river is rising at Zengkou, and under the walls of Fan.' },
      ],
    },

    // 5. Yang Xiu (week 5): told, then answered to Cao Zhi.
    {
      id: 'yangxiu', trigger: 'week', when: { week: 5 },
      actions: [
        { do: 'narrate', lines: [
          "That autumn Cao Cao puts Yang Xiu, the cleverest of his clerks, to death. The charge is that he gave away the King's secrets.",
          'At Hanzhong Cao Cao gave "chicken rib" as the password, and Yang Xiu told the army to pack for home. He had read his lord\'s mind.',
          'He did that too often. And he was a friend of Cao Zhi, the brilliant son who was passed over when Cao Pi was made heir.',
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['caozhi', 'Father, Yang Xiu is dead. In the city they say that he died for a chicken rib. I think that he died for being my friend.'],
        ] },
        { do: 'choice', id: 'yangxiu', kind: 'reaction', place: 'xuchang',
          prompt: 'Yang Xiu is dead, and Cao Zhi has come to ask why. What does Cao Cao tell his son?',
          options: [
            { label: 'He gave away my secrets', zh: '罪', history: true, counsel: ['xiahoudun', 'Tell the boy the charge, my lord, and nothing more. A king does not explain himself to a poet.'],
              effects: [{ flag: 'dezu_charge' }, { rep: { dread: 2 } }, { loyalty: ['caopi', 5] },
                { annal: "Cao Cao put Yang Xiu to death, and told Cao Zhi that it was for giving away the King's secrets." }] },
            { label: 'One house, one heir', zh: '嗣', counsel: ['simayi', 'Tell him the truth, my lord. Two sons with clever friends will go to war when their father is buried. He is a poet. He will understand it.'],
              effects: [{ flag: 'dezu_truth' }, { rep: { virtue: 2 } }, { loyalty: ['simayi', 5] },
                { annal: 'Cao Cao put Yang Xiu to death, and told Cao Zhi the truth: one house cannot have two heirs.' }],
              actions: [{ do: 'dialogue', place: 'xuchang', lines: [
                ['caozhi', 'Then it was my friendship that killed him. Thank you for telling me, Father. I would rather know.'],
              ] }] },
          ] },
      ],
    },

    // 6. The flood (week 6). Every event of the night shares one condition (FLOOD) and is taken in this order.
    {
      id: 'flood_comes', trigger: 'week', when: FLOOD,
      actions: [
        { do: 'narrate', lines: [
          'In the eighth month the Han river breaks its banks in the night. By morning the plain north of Fan lies under fifty feet of water.',
          'Guan Yu knows rivers. His rafts are ready, and he comes down on the flood in great boats, with archers all along the sides.',
        ] },
        { do: 'flag', set: 'flood' },
        { do: 'flag', set: 'valley_drowned' }, // shuts the valley roads until the water falls (event `twelve_camps`)
        { do: 'losses', in: 'zengkou', faction: 'player', troops: FLOOD_KEEP, hp: 0.8 },
        { do: 'flood', city: 'fancheng', fort: 2 },
        { do: 'flood', city: 'zengkou', fort: 0 },
        { do: 'ai', faction: 'shu', holds: JING_ARMY }, // until the relief his assaults are the story's (events `assault_*`)
        { do: 'effects', list: [{ annal: 'In the autumn of 219 the Han rose in the night and drowned the plain north of Fan.' }] },
        { do: 'objective', text: 'The Han has drowned the plain. Hold Fan and Wan until enough men have come to save them.' },
        { do: 'toast', text: '<b>The Han river has burst its banks.</b> Fan is under water: its walls count for less, and its garrison thins every week.' },
        { do: 'toast', text: 'The valley at Zengkou is a lake. No road leads through it until the water falls.' },
      ],
    },
    {
      id: 'yujin_yields', trigger: 'week', when: { ...FLOOD, at: { yujin: 'zengkou' } },
      actions: [
        { do: 'status', officer: 'yujin', status: 'reserve' },
        { do: 'flag', set: 'yujin_yielded' },
        { do: 'dialogue', place: 'zengkou', lines: [
          ['narrator', "Yu Jin and his officers climb the last dyke above the water. There is no way down from it. Guan Yu's boats close in all round, and wait."],
          ['guanyu', 'Yu Jin. Thirty thousand of your men are standing in the river behind you. Lay down your sword, and they will live.'],
          ['narrator', 'Yu Jin has served Cao Cao for thirty years. He lays his sword in the mud, and gets down on his knees beside it.'],
        ] },
        { do: 'effects', list: [{ annal: 'Yu Jin, who had served Cao Cao for thirty years, surrendered to Guan Yu on a dyke, with thirty thousand men.' }] },
      ],
    },
    {
      id: 'yujin_dry', trigger: 'week', when: { ...FLOOD, serves: { yujin: 'player' }, notAt: { yujin: 'zengkou' } },
      actions: [
        { do: 'flag', set: 'yujin_dry' },
        { do: 'dialogue', lines: [
          ['yujin', 'In thirty years I had never moved a camp because of rain. This time I did. They tell me there are fifty feet of water where we slept.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['yujin', 5] }, { deed: ['yujin', 'Took his men off the low ground at Zengkou before the river rose'] },
          { annal: 'Yu Jin had left the low ground before the Han rose, and so he kept his good name.' }] },
      ],
    },
    {
      id: 'pangde_dry', trigger: 'week', when: { ...FLOOD, serves: { pangde: 'player' }, notAt: { pangde: 'zengkou' } },
      actions: [
        { do: 'flag', set: 'pangde_saved' },
        { do: 'dialogue', lines: [
          ['narrator', 'Pang De had led his men out of the valley before the water came. From dry ground he looks at a lake, where seven armies used to sleep.'],
          ['pangde', 'Put the coffin back on the cart. The river did not want me, it seems. Perhaps Guan Yu still does.'],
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
          ['narrator', 'One letter brings the news to Cao Cao in Xuchang: his seven armies are drowned, and Yu Jin has surrendered.'],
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
          ['narrator', 'At the far end of the dyke Pang De is still fighting, with his bow. Two of his officers come and say that it is time to surrender.'],
          ['pangde', 'Dong Heng, Dong Chao, I had that coffin made so that nobody would ever need to ask me this.'],
          ['narrator', 'He kills them both where they stand. The other men stop looking at the boats, and string their bows.'],
          ['guanyu', 'Pang De, your seven armies are gone, and you have done enough. Put down your bow.'],
          ['pangde', 'Come up here and take it from me, Guan Yu! I would rather be a ghost of Wei than a general of yours!'],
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
        held: { gen: 0.45, zh: '死戰', en: 'TO THE LAST ARROW', zh1: '戰', done: 'The dyke held till noon', line: 'Pang De held the dyke from dawn until past noon.', log: 'Pang De held the dyke at Zengkou from dawn until past noon.', msg: '<b>Hold the dyke.</b> The water is rising, and Guan Yu\'s boats are all round it. Last until the clock runs out.' } }],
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
          "When his arrows are gone, Pang De makes for Fan in a small boat. The flood turns it over, and Guan Yu's man Zhou Cang pulls him out.",
          'He will not kneel. "Your brother serves with us," says Guan Yu. "Why will you not?" Pang De laughs at him, and is put to death on his feet.',
        ] },
        { do: 'effects', list: [{ deed: ['pangde', 'Would not kneel to Guan Yu, and died on his feet'] },
          { annal: 'Pang De fought on the dyke until his arrows were gone, would not kneel to Guan Yu, and was put to death.' }] },
      ],
    },
    {
      id: 'dyke_news', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight', status: { yujin: 'reserve' } },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', 'One letter brings the news to Cao Cao in Xuchang: his seven armies are drowned, Yu Jin has surrendered, and Pang De is dead.'],
          ['caocao', 'I have known Yu Jin for thirty years. I had known Pang De for only four.'],
        ] },
        THIRTY_YEARS,
      ],
    },
    {
      id: 'dyke_alone', trigger: 'battle_end', when: { att: 'guanyu', def: 'pangde', flag: 'dyke_fight', notFlag: 'yujin_yielded' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['caocao', 'Pang De said that his coffin would not go home empty. Find his sons. Give them land, and a title, and tell them what their father did.'],
        ] },
      ],
    },

    // 7. Fan under water (week 7): Man Chong's white horse.
    {
      id: 'white_horse', trigger: 'week', when: { weekGte: 7, flag: 'flood', owner: { fancheng: 'player' } },
      actions: [
        { do: 'dialogue', place: 'fancheng', lines: [
          ['narrator', "Fan stands in the flood. The water is a few planks below the top of the wall, and the wall is falling in. Guan Yu's boats row round it."],
          ['caoren', 'We have food for a few weeks, and fewer men every day. But we have boats. If we go tonight, we can still get out.'],
          ['manchong', 'A flood from the mountains comes fast, and goes fast, General. Guan Yu has sent men on toward Xuchang, but he does not go with them.'],
          ['manchong', 'He is afraid of somebody behind him. But if we leave this city, we lose everything south of the Yellow River.'],
        ] },
        { do: 'choice', id: 'white_horse', kind: 'decision', place: 'fancheng',
          prompt: 'Fan is under water, and its walls are falling into the flood. Does Cao Ren hold the city, or leave it by night?',
          options: [
            { label: 'Swear an oath, and stay', zh: '誓', history: true, counsel: ['manchong', 'I will give my white horse to the river, General, with the whole garrison looking on. Then we will all swear on it that we stay.'],
              effects: [{ flag: 'fan_sworn' }, { loyalty: ['manchong', 8] }, { loyalty: ['caoren', 5] }, { rep: { virtue: 2 } },
                { deed: ['manchong', 'Sank his white horse in the flood at Fan, and swore the garrison to stay'] },
                { annal: 'At Fan, with the water at the top of the wall, Man Chong sank his white horse in the flood, and the whole garrison swore to stay.' }],
              actions: [
                { do: 'fort', city: 'fancheng', add: 1 },
                { do: 'rally', in: 'fancheng', faction: 'player', troops: 0.2 },
                { do: 'dialogue', place: 'fancheng', lines: [
                  ['caoren', "Then we stay, and I swear it with you. If I leave this wall without the King's order, let the river have me too."],
                ] },
                { do: 'toast', text: '<b>The oath holds the wall.</b> Fan\'s walls count one level higher, and men come back to the ranks.' },
              ] },
            { label: 'Leave in the boats tonight', zh: '棄', counsel: ['caoren', 'We can take back a city. We cannot bring back ten thousand dead men. But we must stand here again in eleven weeks, or we lose the south.'],
              effects: [{ flag: 'fan_given' }, { flag: 'fan_left' }, { rep: { dread: 1 } },
                { annal: 'Cao Ren gave up Fan to the flood and to Guan Yu, and took the garrison out by night in boats.' }],
              actions: [
                { do: 'move', officers: ['caoren', 'manchong', 'niujin'], city: 'wan' },
                { do: 'owner', city: 'fancheng', faction: 'shu' },
                { do: 'move', officers: ['zhoucang', 'liaohua'], city: 'fancheng' }, // Zhou Cang keeps the city for him
                { do: 'flag', set: 'fan_ringed' }, // no road back to it until the water falls (event `twelve_camps`)
                { do: 'dialogue', place: 'wan', lines: [
                  ['narrator', "That night the garrison rows out of the water gate, with cloth tied round the oars. By morning Guan Yu's banner is on the wall of Fan."],
                  ['manchong', 'We have saved the men, General. Now we owe the King a city.'],
                ] },
                { do: 'objective', text: "Fan is Guan Yu's now. Hold Wan until help comes, and take the city back before week 18 ends." },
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
          ['caocao', 'Fan is the lock on the whole south. If Guan Yu holds it for two weeks, every city behind it will open its gates to him. Take it back, now!'],
        ] },
        { do: 'toast', text: '<b>Fan has fallen.</b> Take it back before the end of next week, or the campaign is lost.' },
      ],
    },
    {
      id: 'fan_retaken', trigger: 'capture', once: false, when: { city: 'fancheng', to: 'player', flag: 'fan_taken' },
      actions: [{ do: 'unflag', set: 'fan_taken' }, { do: 'unflag', set: 'fan_late' }, { do: 'toast', text: 'Fan is yours again. The south is locked against Guan Yu once more.' }],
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
        { do: 'toast', text: '<b>Guan Yu attacks the wall of Fan.</b> His great boats are rowing in from Sizhong.' },
      ],
    },
    {
      id: 'assault_one_son', trigger: 'week', when: { week: 8, flag: 'arrow_hit', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanping', dest: 'fancheng' }, { do: 'march', officer: 'zhoucang', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Ping attacks the wall of Fan.</b> His father Guan Yu, with an arrow wound in his forehead, watches from the boats.' },
      ],
    },
    {
      id: 'assault_two', trigger: 'week', when: { week: 11, flag: 'flood', notFlag: 'letter_leaked', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanyu', dest: 'fancheng' }, { do: 'march', officer: 'guanping', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Yu attacks the wall of Fan again.</b> The water is still up to the top of it.' },
      ],
    },
    {
      id: 'assault_two_doubt', trigger: 'week', when: { week: 11, flag: 'letter_leaked', owner: { fancheng: 'player' } },
      actions: [
        { do: 'march', officer: 'guanping', dest: 'fancheng' }, { do: 'march', officer: 'liaohua', dest: 'fancheng' },
        { do: 'toast', text: '<b>Guan Ping attacks the wall of Fan.</b> His father Guan Yu sits in his boat with Sun Quan\'s letter, and cannot make up his mind.' },
      ],
    },

    // 8. The capital (week 8): moving the Emperor, and the letter to Sun Quan.
    {
      id: 'the_capital', trigger: 'week', when: { weekGte: 8, flag: 'flood' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', "In the hills round Xuchang men are rising against Cao Cao in Guan Yu's name. All over the realm, people tremble at it."],
          ['caocao', 'Guan Yu is too near. I am thinking of moving the Emperor out of Xuchang, to the north of the Yellow River.'],
          ['simayi', 'It was the rain that beat us, my lord, not Guan Yu. If you move the court, every city from here to the river will think that all is lost.'],
          ['jiangji', 'Liu Bei and Sun Quan call themselves friends, but neither trusts the other. The last thing that Sun Quan wants is for Guan Yu to win.'],
          ['simayi', 'Write to Sun Quan. Promise him the land south of the river, if he attacks Guan Yu from behind. Guan Yu must go home then, and Fan is safe.'],
          ['caocao', 'You see a long way, Sima Yi. I notice that I have begun to watch where you are looking. ...Write the letter.'],
        ] },
        { do: 'flag', set: 'wu_asked' },
        { do: 'effects', list: [{ annal: 'Cao Cao thought of moving the Emperor out of Xuchang. Sima Yi and Jiang Ji told him to write to Sun Quan instead.' }] },
        { do: 'toast', text: '<b>New in Domestic Affairs: alliances.</b> Send an envoy to Sun Quan as well, and he may move sooner.' },
      ],
    },
    // The alliance, if the player sends an envoy and Sun Quan agrees (trigger `pact`).
    {
      id: 'wu_sworn', trigger: 'pact', when: { with: 'wu' },
      actions: [
        { do: 'flag', set: 'wu_ally' },
        { do: 'dialogue', place: 'lukou', lines: [
          ['sunquan', 'I asked Guan Yu for his daughter, to marry my son. "My tiger\'s daughter," he said, "for a boy from Wu?" I have not forgotten it.'],
          ['lumeng', 'The barges are ready, my lord. And now that Cao Cao is our friend, I need not wait for any more letters.'],
          ['sunquan', 'Then go two weeks sooner, Lü Meng. And dress your men as people whom nobody will look at twice.'],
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
          ['narrator', "It is night. Cao Cao's head hurts, and he cannot sleep. He has sent for Sima Yi, the one adviser who is always awake."],
          ['caocao', 'I dreamed of three horses, Sima Yi, all eating from one trough. What would a clever man make of that?'],
          ['simayi', 'That my lord reads reports from the stables too late at night. I would make nothing more of it.'],
          ['caocao', 'Trough sounds like Cao, the name of my house. And there is a horse in yours. You and your two clever boys would make three.'],
          ['simayi', 'They are only children, my lord. And I am only a secretary, who has been lucky in his master.'],
          ['caocao', 'So you are. So was I, once. Go to bed. And Sima Yi, I am glad that you are on my side of the river.'],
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
          ['narrator', 'The first of the new camps come in at Wan, to save Fan. With them comes Wen Pin, who has guarded the river at Jiangxia for ten years.'],
          ['wenpin', "I burned Guan Yu's boats once before, my lord, at Xunkou. Now he has built some more. Give me torches."],
        ] },
        { do: 'toast', text: '<b>Wen Pin</b> has come up from Jiangxia, and joins you at Wan.' },
      ],
    },

    // 9. Sun Quan's letter (week 10).
    {
      id: 'sun_letter', trigger: 'week', when: { weekGte: 10, flag: 'wu_asked' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['narrator', "Sun Quan's answer comes up the river in a sealed tube. He will send Lü Meng to attack Guan Yu from behind. But he asks for one thing."],
          ['sunquan', 'Keep this letter secret, so that Guan Yu does not make ready for me. I will take Jing, and that will be my service to you.'],
        ] },
        { do: 'choice', id: 'letter', kind: 'decision', place: 'xuchang',
          prompt: 'Sun Quan will strike Guan Yu from behind, and asks Cao Cao to keep it secret. What does Cao Cao do with his letter?',
          options: [
            { label: 'Shoot copies into both camps', zh: '洩', history: true, counsel: ['jiangji', 'Promise to keep it secret, my lord, and then let it out. Our men will take heart, and Guan Yu will not know whether to stay or to go home.'],
              effects: [{ flag: 'letter_leaked' }, { rep: { dread: 2 } },
                { annal: "Cao Cao had Sun Quan's secret letter copied, and shot on arrows to Cao Ren's men and into Guan Yu's camp." }],
              actions: [
                { do: 'rally', in: 'fancheng', faction: 'player', troops: 0.2 },
                { do: 'dialogue', lines: [
                  ['narrator', "Cao Ren's men read the letter out loud, and cheer. In his camp Guan Yu reads it twice, and cannot make up his mind to go."],
                ] },
                { do: 'toast', text: '<b>The letter is out.</b> Fan takes heart, and Guan Yu will not lead the next assault himself.' },
              ] },
            { label: 'Keep his secret', zh: '密', counsel: ['xiahoudun', 'He asked us to keep quiet, my lord, so let us keep quiet. Then Lü Meng will land where nobody is watching, and this will be over sooner.'],
              effects: [{ flag: 'letter_kept' }, { rep: { virtue: 1 } },
                { annal: "Cao Cao kept Sun Quan's letter secret, as he had asked. Guan Yu knew nothing until Jiangling had fallen." }],
              actions: [{ do: 'toast', text: '<b>The secret is kept.</b> Guan Yu suspects nothing, so Wu will cross the river sooner.' }] },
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
          ['narrator', "Half of Xu Huang's men are new to war, and he will not lead them against Guan Yu. So Cao Cao sends him more, camp after camp, twelve in all."],
          ['narrator', 'Guan Yu sits in his camp at Sizhong, with the river behind him. Round it he has put ten rings of ditches and sharpened stakes.'],
        ] },
        { do: 'objective', text: 'Help has come. Break the ten rings of stakes at Sizhong, and keep Fan.' },
        { do: 'toast', text: '<b>The water has fallen, and help has come.</b> The roads through Zengkou and to Sizhong are open.' },
      ],
    },
    // (the same week, after them: what is left to do, and by when)
    { id: 'camps_held', trigger: 'week', when: { weekGte: 12, flag: 'flood', notFlag: 'fan_given' }, actions: [{ do: 'toast', text: 'Guan Yu waits at Sizhong inside ten rings of stakes. Break them before week 24 ends.' }] },
    {
      id: 'camps_given', trigger: 'week', when: { weekGte: 12, flag: 'fan_given' },
      actions: [
        { do: 'objective', text: 'Help has come. Break the ten rings of stakes at Sizhong, and take Fan back before week 18 ends.' },
        { do: 'toast', text: 'Guan Yu waits inside ten rings of stakes, and his banner is on Fan. Break the rings and take the city before week 18 ends.' },
      ],
    },
    // With Sun Quan's letter in his hand he cannot make up his mind to stay or to go: until Wu lands, his officers
    // sortie half as readily (the same week as the twelve camps, after them).
    { id: 'camps_doubt', trigger: 'week', when: { weekGte: 12, flag: 'letter_leaked', notFlag: 'white_robes' }, actions: [{ do: 'ai', faction: 'shu', aggression: 0.2, graceWeeks: 0, holds: ['guanyu'] }] },
    {
      id: 'xuhuang_vow', trigger: 'week', when: { weekGte: 12, flag: 'flood', serves: { xuhuang: 'player' } },
      actions: [{ do: 'dialogue', lines: [
        ['xuhuang', 'Ten rings. Good. A man who sits inside ten rings cannot run out at me. We take the straight road in, and we do not stop.'],
      ] }],
    },
    // Night Talk: the wall (Cao Ren and Man Chong, while Fan is still theirs).
    {
      id: 'night_wall', trigger: 'week', when: { weekGte: 13, flag: 'fan_sworn', owner: { fancheng: 'player' }, serves: { caoren: 'player', manchong: 'player' } },
      actions: [
        { do: 'nighttalk', pair: ['caoren', 'manchong'], title: 'The Wall', effects: [{ loyalty: ['caoren', 5] }, { loyalty: ['manchong', 5] }, { deed: ['caoren', 'Kept the wall of Fan, with the water one plank below the top'] }], lines: [
          ['narrator', "It is night on the wall of Fan. The water has gone down, and left a line of mud as high as a man's chest. Guan Yu's watch fires float below."],
          ['caoren', 'When I was young I was always the first man through the gate. I went through walls. Now I am the wall.'],
          ['manchong', 'Yours is the harder work, General. Anybody can be brave going forward. A man who stays must be brave again every hour.'],
          ['caoren', 'That white horse of yours was the best in the whole garrison.'],
          ['manchong', 'It was. I wanted the men to see that the oath had cost somebody something.'],
        ] },
      ],
    },

    // 12. Zhang Liao rides from Hefei (week 14).
    {
      id: 'zhangliao_comes', trigger: 'week', when: { weekGte: 14, flag: 'relief', notFlag: 'siege_broken' },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'wan', troops: 0.85 },
        { do: 'dialogue', place: 'wan', lines: [
          ['narrator', 'A column of horsemen comes in from the east, grey with dust. At the head of it is Zhang Liao, who held Hefei with eight hundred men.'],
          ['zhangliao', 'I have ridden all the way from Hefei, my lord, and never unsaddled. Guan Yu and I were friends once. Show me where his camp is.'],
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
        ['narrator', 'In front of the camp at Zengkou, Xu Huang has his men dig a long trench, as if he meant to cut the camp off from the river.'],
        ['xuhuang', 'Dig where they can see every spade. I do not need the trench. I need them to be afraid of it.'],
      ] }],
    },
    {
      id: 'trench_battle', trigger: 'battle_start', once: false, when: { city: 'zengkou', kind: 'siege', player: true, owner: { zengkou: 'shu' }, flag: 'relief', fights: 'xuhuang' },
      actions: [{ do: 'battle', foePower: 0.85, title: 'The Long Trench', titleZh: '偃城長塹',
        note: '<b>The trench.</b> The men in the camp can see your spades behind them. They fight with one eye on the road home.' }],
    },
    {
      id: 'rings_sight', trigger: 'battle_start', when: { city: 'sizhong', kind: 'siege', player: true, owner: { sizhong: 'shu' }, flag: 'relief' },
      actions: [{ do: 'narrate', lines: [
        "This is Guan Yu's camp at Sizhong: ten rings of sharpened stakes, ditch behind ditch, and in the middle of them his own green banner.",
      ] }],
    },
    {
      id: 'old_friends', trigger: 'battle_start', when: { city: 'sizhong', kind: 'siege', player: true, flag: 'relief', fights: 'xuhuang', at: { guanyu: 'sizhong' } },
      actions: [{ do: 'dialogue', place: 'sizhong', lines: [
        ['narrator', 'The two armies draw up. Guan Yu and Xu Huang were friends once, in Xuchang. They ride out between the lines, and talk about old times.'],
        ['guanyu', 'Xu Huang. We have both gone grey.'],
        ['xuhuang', 'We have. Half of what I know about the long blade I learned from you, Yunchang. I have not forgotten it.'],
        ['narrator', 'Then Xu Huang turns his horse round, and calls to his own men, so that both armies can hear him.'],
        ['xuhuang', "A thousand gold for Guan Yu's head!"],
        ['guanyu', 'Old friend! What words are these?'],
        ['xuhuang', 'We are old friends, General, but I serve my country. I cannot put a friend before it.'],
      ] }],
    },
    // while Jing is his, his name alone holds the line (a second wind); once it has fallen behind him, it does not
    {
      id: 'rings_battle', trigger: 'battle_start', once: false, when: { city: 'sizhong', kind: 'siege', player: true, flag: 'relief', notFlag: 'white_robes', at: { guanyu: 'sizhong' } },
      actions: [{ do: 'battle', def: 'guanyu', boss: SHAKES, fate: 'fled', title: 'Ten Rings of Stakes', titleZh: '十重鹿角', music: 'duel',
        note: '<b>Guan Yu</b> sits inside ten rings of stakes. Half beaten, his name alone holds the line: he heals and hardens.' }],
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
          "Cao Cao's men go through the stakes, ring after ring, and do not stop. Guan Yu's men are driven into the river, and his camp burns.",
        ] },
        { do: 'effects', list: [{ annal: "Cao Cao's men drove straight through ten rings of stakes at Sizhong, and broke Guan Yu's camp." }] },
      ],
    },
    {
      id: 'rings_praise', trigger: 'capture', when: { city: 'sizhong', to: 'player', serves: { xuhuang: 'player' } },
      actions: [
        { do: 'dialogue', place: 'sizhong', lines: [
          ['caocao', 'In thirty years of war I never heard of anybody who went straight through ten rings of stakes. General Xu, you have outdone Sun Wu himself!'],
          ['xuhuang', 'The men kept their ranks, my lord. That is all there ever is to it.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['xuhuang', 8] }, { deed: ['xuhuang', 'Drove straight through ten rings of stakes at Sizhong, and saved Fan'] }] },
      ],
    },
    { id: 'siege_broken_rings', trigger: 'capture', when: { city: 'sizhong', to: 'player', owner: { fancheng: 'player' }, notFlag: 'siege_broken' }, actions: SIEGE_BROKEN },
    { id: 'siege_broken_fan', trigger: 'capture', when: { city: 'fancheng', to: 'player', owner: { sizhong: 'player' }, flag: 'rings_taken', notFlag: 'siege_broken' }, actions: SIEGE_BROKEN },

    // 14. White robes: week 15 (13 if the letter was kept secret), or the week after the siege is broken.
    {
      id: 'white_robes', trigger: 'week', when: ROBES,
      actions: [
        { do: 'narrate', lines: [
          'In the south Lü Meng of Wu pretends to be ill. A young man whom nobody knows takes his place. Guan Yu sends his river guard north to Fan.',
          'Then Lü Meng hides his best soldiers in the bottom of merchant barges. The men at the oars wear the white robes of traders.',
          "In the dark they take the beacon towers along the river, and nobody sees a fire. Guan Yu's own cities, Jiangling and Gong'an, open to them.",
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
          ['lumeng', "Nobody is to take so much as a straw hat from a house in Jiangling. The families of Guan Yu's soldiers are to be fed, and looked after."],
          ['narrator', "The news goes north faster than an army. Guan Yu's soldiers hear that their families are safe, and in Wu's hands. They begin to go home."],
        ] },
        { do: 'effects', list: [{ annal: "Dressed in the white robes of merchants, Lü Meng's men crossed the river, and took Jing behind Guan Yu's back." }] },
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
          'Guan Yu turns back for Jiangling, and sees the flags of Wu on its walls. Every night more of his men slip away, home to their families.',
          'With his last three hundred men he goes into Maicheng, a town with a mud wall. A rider goes out for help, and no help comes.',
        ] },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['narrator', 'Sun Quan sends an envoy to the wall. If Guan Yu will open the gate, and come over to Wu, he may keep Jing.'],
          ['guanyu', 'Jade can be broken, but it stays white. Bamboo can be burned, but its joints stay straight. Go back, and tell your master to come himself.'],
        ] },
        { do: 'objective', text: 'Guan Yu holds Maicheng, with three hundred men, and Wu is all round him. The year is ending.' },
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
          'One night in the twelfth month Guan Yu breaks out of Maicheng with a dozen riders. Wu has left the north road open for him on purpose.',
          'On the road to Linju a rope brings down his horse. A captain called Ma Zhong takes him alive, and his son Guan Ping beside him.',
          'Sun Quan would have kept him. But his officers ask what Cao Cao ever got for keeping him. Guan Yu dies at fifty-eight, and his son with him.',
        ] },
        { do: 'effects', list: [{ annal: 'In the winter of 219 Guan Yu was taken at Linju by the men of Wu and put to death, with his son Guan Ping.' }] },
      ],
    },
    {
      id: 'the_head', trigger: 'week', when: HEAD,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['narrator', "At Luoyang a wooden box comes for Cao Cao, with a very respectful letter from Sun Quan. He opens it himself. In it is Guan Yu's head."],
        ['caocao', 'I hope that you have been well, General.'],
        ['narrator', "They say that the eyes opened, and the long beard moved. Cao Cao falls back into his servants' arms. For a long time he cannot speak."],
        ['simayi', 'Sun Quan wants Liu Bei to blame us for this, my lord. Bury Guan Yu as a prince is buried, and Liu Bei will know who killed him.'],
        ['caocao', 'Carve him a body of sweet wood, and bury him as a prince, south of the city. Every officer is to come. I will pour the wine myself.'],
      ] }],
    },
    { id: 'head_wine', trigger: 'week', when: { ...HEAD, memory: 'wine_warm' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'Warm the wine first. I warmed a cup for him once, at Sishui Gate, when nobody there knew his name.'],
    ] }] },
    { id: 'head_released', trigger: 'week', when: { ...HEAD, memory: 'yunchang_released' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I let him ride away from Xuchang, back to his brother, with my robe on the point of his blade. I was never sorry for it. I am not sorry now.'],
    ] }] },
    { id: 'head_passes', trigger: 'week', when: { ...HEAD, memory: 'passes_barred' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I tried to stop him at five passes once, and he cut his way through them all. From the front, nobody could ever stop him.'],
    ] }] },
    { id: 'head_debt', trigger: 'week', when: { ...HEAD, memory: 'huarong_debt' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'At Huarong he had me in his hands, and he turned his horse aside. He paid back all that he owed me. Now I am the one who owes him.'],
    ] }] },
    { id: 'head_blood', trigger: 'week', when: { ...HEAD, memory: 'huarong_blood' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'At Huarong we fought like strangers, and neither of us owed the other anything after that. I find that I mourn him all the same.'],
    ] }] },
    {
      id: 'buried', trigger: 'week', when: HEAD,
      actions: [
        { do: 'flag', set: 'yunchang_buried' },
        { do: 'narrate', lines: [
          'So Guan Yu is buried twice: his head at Luoyang, like a prince, and his body far to the south, at Dangyang. Wei and Wu blame each other.',
        ] },
        { do: 'effects', list: [{ annal: 'Cao Cao buried the head of Guan Yu at Luoyang with the rites of a prince, and poured the wine himself.' }] },
        { do: 'objective', text: 'At the turn of the year Cao Cao is in Luoyang, and his head aches.' },
      ],
    },

    // 17. Epilogue, 220: the headaches and Hua Tuo (told, then answered).
    {
      id: 'headaches', trigger: 'week', when: EPI_A,
      actions: [
        { do: 'narrate', lines: [
          "It is the first month of 220. Since the burial Cao Cao's head has never stopped hurting. When he shuts his eyes, he sees the box.",
          "They send for Hua Tuo, the best doctor in the realm. He once scraped poison off the bone of Guan Yu's arm, while Guan Yu played chess.",
        ] },
        { do: 'dialogue', place: 'xuchang', lines: [
          ['huatuo', 'The sickness is inside your skull, my lord. Drink this, and sleep. I will open the bone with a small axe, and take it out.'],
          ['caocao', 'First you healed Guan Yu, and now you want to cut my head open. Who sent you to kill me? ...Take him down to the cells!'],
          ['narrator', "Ten days later Hua Tuo dies in prison. He has given the gaoler his book of medicine. The gaoler's wife is afraid of it, and burns it."],
          ['xuchu', 'Mmh. My lord, the old doctor is dead. I used to take him his supper. He always asked me how your head was.'],
        ] },
        { do: 'choice', id: 'huatuo', kind: 'reaction', place: 'xuchang',
          prompt: 'Hua Tuo is dead in prison, and the pain is no better. What does Cao Cao say to Xu Chu?',
          options: [
            { label: 'The realm has other doctors', zh: '棄', history: true, counsel: ['xiahoudun', "A man who wants to open the King's skull is either a doctor or an assassin, my lord. You could not wait to find out which."],
              effects: [{ flag: 'huatuo_scorned' }, { rep: { dread: 2 } },
                { annal: '220. Cao Cao put the doctor Hua Tuo in prison, where he died, and said that the realm had other doctors.' }] },
            { label: 'I have killed my own cure', zh: '悔', counsel: ['xuchu', 'Mmh. Say that it was a mistake, my lord. Say it only to me. I am not clever enough to tell anybody.'],
              effects: [{ flag: 'huatuo_regret' }, { rep: { virtue: 2 } }, { loyalty: ['xuchu', 5] },
                { annal: '220. Cao Cao put the doctor Hua Tuo in prison, where he died, and said afterward that he had killed his own cure.' }] },
          ] },
        { do: 'flag', set: 'huatuo_over' },
        { do: 'objective', text: 'It is the first month of 220, in Luoyang. Cao Cao has sent for his son.' },
      ],
    },

    // 18. Epilogue, 220: the last orders, by what the path remembers, and the death of Cao Cao. Every event here
    // shares one condition (EPI_B) and is taken in this order; there is no choice left to make.
    {
      id: 'last_orders', trigger: 'week', when: EPI_B,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['narrator', 'In Luoyang Cao Cao can no longer get up. He sends for his old officers, and for his son Cao Pi, and has the lamps brought close.'],
        ['caocao', 'The realm is not at peace yet, so do not mourn me for long. Every officer is to stay at his post. Bury me in the clothes that I have on.'],
        ['caocao', 'Share out my incense among the ladies. And let them learn to make silk shoes, and sell them. They will need something to live on.'],
        ['xiahoudun', 'Shoes? ...I have followed you for fifty years, Mengde, and at the end you talk to me about shoes?'],
        ['caocao', 'I have talked about the realm for fifty years. Somebody must think about the shoes.'],
      ] }],
    },
    { id: 'orders_dianwei', trigger: 'week', when: { ...EPI_B, memory: 'dianwei_lives' }, actions: [{ do: 'dialogue', lines: [
      ['narrator', 'At the door of the room stands Dian Wei, as he has stood at every door for twenty-three years. Nobody has told him that he may sit down.'],
      ['caocao', "Dian Wei, when I am gone, guard my son's door. And for once in your life, sit down first."],
    ] }] },
    { id: 'orders_ang', trigger: 'week', when: { ...EPI_B, memory: 'ang_lives' }, actions: [{ do: 'dialogue', lines: [
      ['caoang', 'I am here, Father.'],
      ['caocao', 'At the Yu river you gave me your horse, Ang, and I never gave it back. Keep your brother honest. I ask nothing else of you.'],
    ] }] },
    { id: 'orders_boshe', trigger: 'week', when: { ...EPI_B, memory: 'boshe_regret' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I once said that I would rather wrong the world than be wronged by it. Later I took it back, before a whole army. I am glad of that tonight.'],
    ] }] },
    { id: 'orders_burned', trigger: 'week', when: { ...EPI_B, memory: 'letters_burned' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'After Guandu I burned your letters to Yuan Shao, and I never learned who wrote them. Any of you may have. And you are all still here.'],
    ] }] },
    { id: 'orders_read', trigger: 'week', when: { ...EPI_B, memory: 'letters_read' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'After Guandu I read your letters to Yuan Shao. I know who wrote them. I never said so, and I will not say so now. Let it die with me.'],
    ] }] },
    { id: 'orders_owned', trigger: 'week', when: { ...EPI_B, memory: 'caimao_owned' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'I once told a whole fleet that I had been tricked. It cost me nothing, and they trusted me more. I wish I had learned that sooner.'],
    ] }] },
    { id: 'orders_silent', trigger: 'week', when: { ...EPI_B, memory: 'caimao_silent' }, actions: [{ do: 'dialogue', lines: [
      ['caocao', 'At Red Cliffs I killed Cai Mao because of a forged letter. He had done nothing. I never said so. If anybody is writing, write that.'],
    ] }] },
    {
      id: 'last_word', trigger: 'week', when: EPI_B,
      actions: [{ do: 'dialogue', place: 'xuchang', lines: [
        ['caocao', 'My son, use Sima Yi, the cleverest man you have. But never turn your back on him. I dreamed that three horses ate our trough empty.'],
        ['caopi', 'I will remember it, Father.'],
        ['caocao', 'Bury me without gold. Let the realm remember what I built, and forget what it cost.'],
      ] }],
    },
    {
      id: 'hegemon_dies', trigger: 'week', when: EPI_B,
      actions: [
        { do: 'flag', set: 'han_closed' },
        { do: 'narrate', lines: [
          'On the twenty-third day of the first month Cao Cao dies, at sixty-five. He stood beside the throne for half his life, and never sat on it.',
        ] },
        // (novel chapters 79 and 80: seven paces, and the third refusal)
        { do: 'dialogue', scene: 'moon', where: { zh: '鄴宮', en: 'The palace at Ye' }, lines: [
          ['narrator', 'Now Cao Pi rules in Ye. His brother Cao Zhi does not come to the funeral, so Cao Pi sends Xu Chu to fetch him.'],
          ['caopi', 'Father used to say that you made poems as other men breathe. Walk seven steps. If there is no poem by then, you will lose your head.', { mood: 'angry' }],
          ['caopi', 'It is to be about two brothers. But you may not use the word "brother".'],
          ['narrator', 'Cao Zhi begins to walk.'],
          ['caozhi', '"They boil the beans, and burn the beanstalks under them. The beans are weeping in the pot."', { mood: 'grief' }],
          ['caozhi', '"We grew from the same root, you and I. Why are you in such a hurry to cook me?"', { mood: 'grief' }],
          ['narrator', 'It has taken him seven steps. For a long time Cao Pi looks out of the window. Then he spares his brother, and sends him to a small town.'],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '受禪臺', en: 'The altar outside Xuchang' }, lines: [
          ['narrator', 'In the tenth month the last Emperor of the Han gives Cao Pi his throne. He has to offer it three times, so that Cao Pi can twice say no.'],
          ['caopi', 'So this is how the wise kings of old handed down their thrones. I have often wondered.', { mood: 'wry' }],
          ['narrator', 'The Han has lasted for four hundred years. The new house is called Wei. The first thing Cao Pi does is to make his dead father an emperor.'],
        ] },
        { do: 'effects', list: [{ annal: '220. Cao Cao died at Luoyang, aged sixty-five. Within the year his son Cao Pi had ended the Han, and founded Wei.' }] },
      ],
    },

    // The deadline is near.
    // Cao Ren's deed, by what became of Fan (the week after the siege is broken).
    { id: 'deed_fan_held', trigger: 'week', when: { since: { siege_broken: 0 }, notFlag: 'fan_left', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Held Fan through the flood of 219 until the siege was broken'] }] }] },
    { id: 'deed_fan_given', trigger: 'week', when: { since: { siege_broken: 0 }, flag: 'fan_given', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Gave up Fan to the flood of 219, and took it back with the relief before the year was out'] }] }] },
    { id: 'deed_fan_fell', trigger: 'week', when: { since: { siege_broken: 0 }, flag: 'fan_fell', serves: { caoren: 'player' } }, actions: [{ do: 'effects', list: [{ deed: ['caoren', 'Lost Fan to Guan Yu in the flood of 219, and won it back within the fortnight'] }] }] },
    {
      id: 'given_warning', trigger: 'week', when: { week: 15, flag: 'fan_given', notFlag: 'siege_broken' },
      actions: [{ do: 'toast', text: '<b>Four weeks left.</b> If Guan Yu\'s banner is still on Fan when week 18 ends, the south will stop waiting for Cao Cao.' }],
    },
    {
      id: 'winter_warning', trigger: 'week', when: { week: 21, notFlag: 'siege_broken' },
      actions: [{ do: 'toast', text: '<b>Four weeks left.</b> If Guan Yu still sits before Fan when the year ends, the Emperor will have to leave Xuchang.' }],
    },
  ],

  banter: {
    pangde: {
      style: 'fierce',
      start: ['The coffin is waiting for one of us!'],
      idle: ['Stay close to my white horse, and do not fall behind.', 'I did not bring that box for show.'],
      duelWin: ['Not today, {foe}. The box stays empty.'],
      vs: {
        guanyu: { duelStart: ['Guan Yu! I have brought a box for your head!'], duelWin: ['Look up, Yunchang. That was my arrow.'] },
      },
    },
    guanyu: {
      style: 'steady',
      start: ['The river is mine. So is this field.'],
      idle: ['Thirty years of war, and they still send boys against me.'],
      duelStart: ['I am Guan Yu. Tell me your name, {foe}, so that it will be remembered.'],
      duelWin: ['Go home, {foe}, and send me somebody older.'],
      vs: {
        xuhuang: { duelStart: ['Xu Huang! We are old friends, and I will not hold back for it.'] },
        pangde: { duelStart: ['You brought your own coffin. I will see that it is used.'] },
      },
    },
    xuhuang: {
      style: 'steady',
      start: ['Keep your ranks! That is all there ever is to it.'],
      duelStart: ['I am Xu Huang. I have nothing against you, {foe}. I serve my country.'],
      duelWin: ['Put down your weapon, {foe}. It is over.'],
      vs: {
        guanyu: { duelStart: ["Yunchang, today I am not your friend. I am the King's officer."], duelWin: ['You taught me that stroke yourself, Yunchang, in Xuchang.'] },
      },
    },
  },
};
