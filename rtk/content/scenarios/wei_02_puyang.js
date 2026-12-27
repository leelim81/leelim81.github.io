// Chronicle, Wei path, Chapter 2: "Flames of Puyang" (194 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.2. The story spine (events, banter, endings) is
// lifted from docs/samples/wei_02_puyang.story.js; its choice, nighttalk, effects, memory and npcs parts are
// read by the story engine that is being built (docs/STORY_ENGINE.md).
// Coordinates are stylised: the Yanzhou cities in the plan sit 5 to 8 map units apart, so the whole map is
// spread out (Puyang west, Fan and Dong'e north-east, Xu to the south-east) to keep cities about ten map
// units (0.9 degrees) apart and castles and labels readable. The shape of the geography is kept.

// Faction palettes for officers who are not in js/data.js: Wei matches data.js PAL.wei so new officers wear
// the same blue as Xiahou Dun; Tao Qian's Xu uses the palette in CONTENT_PLAN §7.1.
import { who } from '../cast.js';

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const XU = { armor: '#6a7a4a', trim: '#d8d0a0', cloth: '#3a4a2a', plume: '#c8d0a8' };

// ev_return's scene, shared by its two triggers (week 3, or the first march out of Xu).
const TURN_BACK = [
  { do: 'dialogue', place: 'pengcheng', lines: [
    ['messenger', 'My lord, Yanzhou has gone over to Lu Bu! Chen Gong and Zhang Miao have opened the gates to him.'],
    ['caocao', 'Chen Gong! He set me free at Zhongmu when I was a hunted man. And now he has given my home to the strongest fighter in the land.'],
    ['caocao', 'Take down the white banners. We march for home. My father can wait for his revenge, but Lu Bu will not wait for me.'],
  ] },
  { do: 'relation', a: 'wei', b: 'taoqian', rel: 'neutral' },
  { do: 'flag', set: 'army_home' },
  { do: 'dialogue', place: 'tancheng', lines: [
    ['taoqian', 'Cao Cao is turning back? Then Heaven has given Xu province one more year.'],
    ['chendeng', "It was Lu Bu who saved us, Governor. He has taken Cao Cao's own province behind his back. Write to Liu Bei, and ask him to stay."],
  ] },
  { do: 'toast', text: 'Tao Qian\'s Xu stands down. March home: Juancheng is two roads away.' },
];

export default {
  id: 'wei_02_puyang',
  path: 'wei',
  chapter: 2,
  title: 'Flames of Puyang',
  zh: '濮陽之戰',
  year: 194,
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 12.
  act: { n: 2, zh: '中原群狼', en: 'Wolves of the Central Plains' },
  couplet: { zh: '陶恭祖三讓徐州　曹孟德大戰呂布', en: 'Tao Qian thrice yields Xu. Cao Mengde battles Lu Bu.' },
  blurb: 'Cao Cao marches into Xu to avenge his father. Behind him, Chen Gong opens Yanzhou to Lu Bu, and only three cities stay loyal.',
  region: { lon: [114.0, 118.95], lat: [33.2, 36.9] },
  // Cao Cao's field army starts abroad in Xu; the loyal cities wait two roads away.
  camera: { city: 'pengcheng', distance: 62 },
  resources: { gold: 100, food: 200 },
  castleScale: 0.78,
  ending: { victory: { zh: '濮陽', city: 'puyang' }, defeat: { zh: '敗走', city: 'juancheng' } },

  // ai: the plan's behaviour words. The engine reads `aggression`, `graceWeeks` (major factions only),
  // `maxPlans` and `maxAttackers`; 'passive' and 'scripted' never attack, any other value is a normal AI.
  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'juancheng', ai: 'player' },
    // Lu Bu holds off for the first weeks, so the loyal cities stand until Cao Cao turns back (week 3).
    lubu: { id: 'lubu', name: 'Lu Bu', title: "Lu Bu's Wolves", zh: '呂', ruler: 'lubu', color: '#8c1c2c', color2: '#e06070', major: true, capital: 'puyang', ai: 'aggressive', aggression: 0.9, graceWeeks: 4, maxPlans: 1, maxAttackers: 2 },
    // Defensive: a long grace and low aggression. The turn_back event makes it neutral to Wei at week 3,
    // and it borders no one else, so it stays home for the rest of the chapter.
    taoqian: { id: 'taoqian', name: 'Tao Qian', title: "Tao Qian's Xu", zh: '陶', ruler: 'taoqian', color: '#7a8a5a', color2: '#c8d0a8', major: true, capital: 'tancheng', ai: 'defensive', aggression: 0.15, graceWeeks: 6 },
    // A small raider band at Qiao (minor faction: attacks only now and then).
    yellow: { id: 'yellow', name: 'Yellow Turbans', title: 'Yellow Turban Remnants', zh: '黃巾', ruler: 'heyi', color: '#f2d22e', color2: '#fff3a0', major: false, capital: 'qiao', ai: 'aggressive', aggression: 0.4 },
  },
  // Wei is hostile to everyone (unlisted pairs are hostile). Lu Bu and Tao Qian leave each other alone.
  relations: [
    ['lubu', 'taoqian', 'neutral'],
  ],

  // Three groups of cities:
  //  - Yanzhou's loyal three (Juancheng, Fan, Dong'e), strung north-east along the river.
  //  - Lu Bu's Yanzhou: Puyang to the west, Dingtao in the middle, Chenliu to the south-west.
  //  - Xu, where Cao Cao's army starts: Pengcheng, with Tao Qian at Tancheng and Liu Bei at Xiaopei; Qiao to the south.
  // Every city has a role (js/economy.js): what it yields and how fast armies recover there.
  cities: [
    { id: 'pengcheng', name: 'Pengcheng', zh: '彭城', lon: 117.45, lat: 34.2, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 1 },
    { id: 'tancheng', name: 'Tancheng', zh: '郯', lon: 118.55, lat: 34.75, size: 2, kind: 'city', role: 'city', owner: 'taoqian', fort: 2 },
    { id: 'xiaopei', name: 'Xiaopei', zh: '小沛', lon: 116.75, lat: 34.85, size: 1, kind: 'city', role: 'barracks', owner: 'taoqian', fort: 1 },
    // the player capital: Xun Yu holds it
    { id: 'juancheng', name: 'Juancheng', zh: '鄄城', lon: 115.75, lat: 35.6, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 3 },
    { id: 'fanxian', name: 'Fan', zh: '范縣', lon: 116.6, lat: 36.15, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 2 },
    { id: 'donge', name: "Dong'e", zh: '東阿', lon: 117.5, lat: 36.55, size: 1, kind: 'city', role: 'granary', owner: 'wei', fort: 2 },
    // Lu Bu's capital
    { id: 'puyang', name: 'Puyang', zh: '濮陽', lon: 114.6, lat: 36.0, size: 2, kind: 'city', role: 'city', owner: 'lubu', fort: 3 },
    { id: 'dingtao', name: 'Dingtao', zh: '定陶', lon: 115.65, lat: 34.7, size: 1, kind: 'city', role: 'market', owner: 'lubu', fort: 1 },
    // Zhang Miao opened Chenliu to Lu Bu (he appears in dialogue only)
    { id: 'chenliu', name: 'Chenliu', zh: '陳留', lon: 114.45, lat: 34.65, size: 3, kind: 'city', role: 'metro', owner: 'lubu', fort: 2 },
    // Yellow Turban remnants; Xu Chu's fortified village is nearby
    { id: 'qiao', name: 'Qiao', zh: '譙縣', lon: 115.85, lat: 33.5, size: 2, kind: 'city', role: 'barracks', owner: 'yellow', fort: 1 },
  ],
  roads: [
    // Xu
    ['pengcheng', 'tancheng'], ['pengcheng', 'xiaopei'], ['xiaopei', 'tancheng'],
    // the roads home
    ['pengcheng', 'dingtao'], ['pengcheng', 'qiao'], ['qiao', 'chenliu'],
    // Yanzhou. Chen Gong bars every road into Puyang (Lu Bu's own riders pass) until the story lets Cao Cao in:
    // the east gate at night if he trusts the Tian letter (week 6), or when the six generals ride together
    // (week 8). The fire shuts them again until the next week. So a fast start cannot skip the letter, the fire
    // and the six generals: Puyang falls in week 8 at the earliest. Flag puyang_open.
    ['dingtao', 'chenliu'], ['dingtao', 'juancheng'], ['dingtao', 'puyang', { lock: 'puyang_open', by: 'lubu' }], ['juancheng', 'puyang', { lock: 'puyang_open', by: 'lubu' }],
    ['juancheng', 'fanxian'], ['fanxian', 'donge'], ['puyang', 'fanxian', { lock: 'puyang_open', by: 'lubu' }], ['puyang', 'chenliu', { lock: 'puyang_open', by: 'lubu' }],
  ],

  // Dialogue-only speakers (not officers). Everyone else who speaks is an officer below.
  npcs: [
    who('wangyun'),
    { id: 'zhangmiao', name: 'Zhang Miao', zh: '張邈', faction: 'lubu', look: { body: 'male', skin: '#e3b48c', armor: '#2a1a1e', trim: '#c8a24a', cloth: '#8c1c2c', helm: 'cap', hair: '#2a2018', beard: 'goatee', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true, plume: '#e0302a' } },
    { id: 'messenger', name: 'Messenger', zh: '信使', faction: null, look: { body: 'slim', skin: '#d9a77f', armor: '#6a6a6a', trim: '#c8b88a', cloth: '#3a3a3a', helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'horse', horse: '#6b4a2e', cape: false, plume: '#dddddd' } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4). Effects apply only if the flag was set on the Wei path.
  onMemory: {
    zhangliao_spared: { effects: [{ odds: ['zhangliao', 0.15] }] },
  },

  officers: [
    { id: 'dongzhuo', faction: null, status: 'reserve', city: 'juancheng', lv: 6 }, // (speaks in the prologue only)
    { id: 'liru', faction: null, status: 'reserve', city: 'juancheng', lv: 6 }, // (speaks in the prologue only)
    // Cao Cao's field army, abroad in Xu
    { id: 'caocao', faction: 'wei', city: 'pengcheng', lv: 14, items: ['shadowrunner'] },
    // he has both eyes until Xiapi (198): the patch, and the name of his art, come in chapter 4
    { id: 'xiahoudun', faction: 'wei', city: 'pengcheng', lv: 12, look: { eyepatch: false }, special: { name: 'Vanguard Fury', zh: '先鋒怒斬', kind: 'sweep', power: 1.2 }, quote: 'Where my lord points, I am already riding.' },
    { id: 'dianwei', faction: 'wei', city: 'pengcheng', lv: 11 },
    { id: 'xiahouyuan', faction: 'wei', city: 'pengcheng', lv: 10 },
    { id: 'yuejin', faction: 'wei', city: 'pengcheng', lv: 7 },
    { id: 'lidian', faction: 'wei', city: 'pengcheng', lv: 8, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: "Scholar's Ambush", zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I sense an ambush. Proceed with care.' },
    // the loyal cities
    { id: 'caoren', faction: 'wei', city: 'juancheng', lv: 10 },
    { id: 'xunyu', faction: 'wei', city: 'juancheng', lv: 9 },
    { id: 'caohong', faction: 'wei', city: 'fanxian', lv: 9, name: 'Cao Hong', zh: '曹洪', war: 78, lead: 72, int: 42, troops: ['cavalry', 'shield'], special: { name: 'Loyal Steed', zh: '獻馬救主', kind: 'stampede', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: false }, quote: 'The realm can do without Cao Hong, but not without you, my lord!' },
    { id: 'yujin', faction: 'wei', city: 'fanxian', lv: 9, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    { id: 'chengyu', faction: 'wei', city: 'donge', lv: 7, name: 'Cheng Yu', zh: '程昱', war: 50, lead: 70, int: 88, troops: ['archer', 'shield'], special: { name: 'Ten Ambushes', zh: '十面埋伏', kind: 'arrows', power: 1.1 }, look: { body: 'old', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#a8a8a0', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Ten ambushes await the reckless.' },
    // Qiao: the Mad Tiger, found by searching Qiao once it is yours (event tiger_fool)
    { id: 'xuchu', faction: null, status: 'hidden', city: 'qiao', lv: 11, find: 'always' },

    // Lu Bu's Wolves
    // elusive: beaten in the field, he always rides home on Red Hare (he leaves Yanzhou only in the victory scene)
    { id: 'lubu', faction: 'lubu', city: 'puyang', lv: 15, items: ['redhare', 'skypiercer'], elusive: true },
    { id: 'chengong', faction: 'lubu', city: 'puyang', lv: 8, hold: true },
    { id: 'diaochan', faction: 'lubu', city: 'puyang', lv: 8, hold: true },
    { id: 'zhangliao', faction: 'lubu', city: 'puyang', lv: 11 },
    { id: 'gaoshun', faction: 'lubu', city: 'dingtao', lv: 9 },
    { id: 'zangba', faction: 'lubu', city: 'dingtao', lv: 7 },
    { id: 'houcheng', faction: 'lubu', city: 'chenliu', lv: 5 },
    { id: 'weixu', faction: 'lubu', city: 'chenliu', lv: 4 },
    { id: 'songxian', faction: 'lubu', city: 'chenliu', lv: 4 },

    // Tao Qian's Xu (neutral to Wei from week 3)
    { id: 'taoqian', faction: 'taoqian', city: 'tancheng', lv: 6, hold: true, name: 'Tao Qian', zh: '陶謙', war: 30, lead: 66, int: 62, troops: ['shield', 'archer'], special: { name: 'Xu Province Bequest', zh: '三讓徐州', kind: 'rally', power: 0.85 }, look: { body: 'old', skin: '#e3b48c', ...XU, helm: 'crown', hair: '#e0e0d8', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Take Xu Province, Xuande, for the people.' },
    { id: 'chendeng', faction: 'taoqian', city: 'tancheng', lv: 6, name: 'Chen Deng', zh: '陳登', war: 50, lead: 70, int: 82, troops: ['archer', 'shield'], special: { name: 'Guangling Gambit', zh: '廣陵之策', kind: 'tornado', power: 0.9 }, look: { body: 'male', skin: '#e3b48c', ...XU, helm: 'scholar', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'A hungry tiger must be fed... or caged.' },
    // Mi Zhu wears a cape (the richest merchant in Xu) so his portrait does not match Chen Deng's.
    { id: 'mizhu', faction: 'taoqian', city: 'tancheng', lv: 5, name: 'Mi Zhu', zh: '糜竺', war: 32, lead: 60, int: 74, troops: ['shield', 'archer'], special: { name: "Merchant's Fortune", zh: '富商義財', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...XU, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My fortune is yours, my lord.' },
    { id: 'liubei', faction: 'taoqian', city: 'xiaopei', lv: 13 },
    { id: 'guanyu', faction: 'taoqian', city: 'xiaopei', lv: 13 },
    { id: 'zhangfei', faction: 'taoqian', city: 'xiaopei', lv: 12 },

    // Yellow Turban remnants
    { id: 'heyi', faction: 'yellow', city: 'qiao', lv: 4 },
    { id: 'gongdu', faction: 'yellow', city: 'qiao', lv: 4 },
  ],

  items: ['shadowrunner', 'redhare', 'skypiercer', 'mengde'],
  treasury: [],

  objectives: {
    text: 'Retake Puyang, Dingtao and Chenliu before the end of week 30.',
    win: [
      { type: 'capture', city: 'puyang', text: 'Retake Puyang' },
      { type: 'capture', city: 'dingtao', text: 'Retake Dingtao' },
      { type: 'capture', city: 'chenliu', text: 'Retake Chenliu' },
    ],
    lose: [
      { type: 'lose_all', cities: ['juancheng', 'fanxian', 'donge'], text: "Juancheng, Fan and Dong'e have fallen. Cao Cao has no home left in Yanzhou." },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been captured. Yanzhou belongs to Lu Bu.' },
      { type: 'deadline', week: 30, text: 'The year runs out, and Lu Bu still holds Yanzhou. The lords of the realm stop fearing Cao Cao.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY (tools/sim-chapter.mjs, 300 runs,
  // 7 Dec 2026). The barred Puyang roads give the player seven weeks to gather, which made Normal a sure win,
  // so Normal and Hard enemies hit a little harder and refill faster here. Sim win (tap player / good player):
  // Easy 100/100, Normal about 90/96, Hard about 35/48 (it was 29/50 before the roads were barred).
  difficulty: {
    normal: { enemyPower: 1, enemyRecruit: 1 },
    // (December 16: 1.35 left the second chapter the hardest of the path on Hard, 29% for a Musou player and 48% for a
    // good one. 1.28 gives 51% and 68%, the target of a coin flip and two in three; 600 runs each.)
    // (Later that day, with the computer side marching in columns and a wounded officer counting for less in a quick
    // result, 1.28 gave 62% and 77%. 1.36 gives 50% and 66%; 300 runs each. Faster refill moves this chapter little.)
    hard: { enemyPower: 1.36, enemyRecruit: 1.5 },
  },

  story: {
    victory: "Yanzhou is Cao Cao's again. It has cost him a year of war and hunger, and the people of Xu will not forget what he did to them. Lu Bu rides east, to beg for shelter with Liu Bei. Cao Cao has learned how quickly a man can lose his home while he is away taking revenge.",
    defeat: 'Juancheng falls, the last city that was loyal to Cao Cao. History loses the man who would have united the north.',
    teaser: "Three years later, Zhang Xiu surrenders the city of Wan to Cao Cao without a fight. But Cao Cao falls in love with the widow of Zhang Xiu's uncle, and Zhang Xiu cannot forgive it. Who will guard Cao Cao's gate that night? Listen to the next chapter: Night Raid at Wancheng.",
  },

  events: [
    // 1. ev_open: the father slain, Yanzhou betrayed.
    // Before Puyang (novel chapters 6 to 9): the pursuit that failed, and the chain that killed Dong Zhuo and left Lu Bu homeless.
    {
      id: 'chain', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'burning', lines: [
          'The year is 190. Dong Zhuo has burned Luoyang and fled west with the Emperor. The other lords go home. Only Cao Cao goes after him.',
          "In the hills by Xingyang, Dong Zhuo's general Xu Rong lies in wait for him, and cuts his little army to pieces.",
        ] },
        { do: 'dialogue', scene: 'river', where: { zh: '滎陽', en: 'By the river at Xingyang' }, lines: [
          ['narrator', 'By midnight Cao Cao has an arrow in his shoulder, and his horse is dead. His cousin Cao Hong gets down from his own.'],
          ['caohong', 'Get on my horse, my lord. Now! I can go on foot.'],
          ['caocao', 'They are right behind us. If they catch you, what then?'],
          ['caohong', 'The world can do without Cao Hong. It cannot do without you. Ride!', { mood: 'wry' }],
        ] },
        { do: 'narrate', scene: 'moon', lines: [
          "The year is 192. Dong Zhuo rules in Chang'an, the new capital. One night the old minister Wang Yun walks in his garden, unable to sleep.",
          'He finds a girl of his household there, sighing. She is Diaochan, a singer whom he has brought up as his own daughter.',
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '王允府', en: 'Wang Yun\'s garden, Chang\'an' }, lines: [
          ['diaochan', 'You sigh every night, my lord, and I dare not ask why. If there is anything that I can do to help you, I will do it, though I die for it.'],
          ['wangyun', 'Who would have thought it? The fate of the Han lies in the palm of your hand!', { mood: 'grief' }],
          ['wangyun', 'Dong Zhuo is safe as long as Lu Bu guards him. Make those two hate each other, child, and the tyrant will fall.'],
          ['narrator', "Wang Yun promises her to Lu Bu, as a wife. Then he gives her to Dong Zhuo, Lu Bu's adopted father, as a present."],
          ['lubu', 'Old man! You promised her to me!', { mood: 'angry' }],
          ['wangyun', 'The Chancellor said that he had come to fetch her for you, General. ...Did he not tell you?'],
        ] },
        { do: 'dialogue', scene: 'garden', where: { zh: '鳳儀亭', en: 'The Fengyi Pavilion' }, lines: [
          ['narrator', 'Weeks go by, and Dong Zhuo keeps her for himself. One day Lu Bu slips into his garden to see her.'],
          ['diaochan', 'Every day in his house is like a year to me. They told me that you were the greatest man alive. They did not say that you had a master.', { mood: 'grief' }],
          ['narrator', 'She climbs on the rail, as if to drown herself in the pool. Lu Bu catches her, and at that moment Dong Zhuo comes round the corner.'],
          ['narrator', "Dong Zhuo snatches up Lu Bu's own halberd, which is leaning on the wall, and throws it at him. Lu Bu runs."],
          ['dongzhuo', 'After everything that I gave you!', { mood: 'angry' }],
          ['liru', 'Give him the girl, Chancellor, and he will die for you. Keep her, and you make an enemy of the best fighter in the land.'],
          ['dongzhuo', 'Would you give him your own wife?', { mood: 'angry' }],
          ['liru', '...Then we are all going to die by the hand of one singer.', { mood: 'grave' }],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '長安', en: 'The palace gate, Chang\'an' }, lines: [
          ['narrator', 'Wang Yun and Lu Bu set their trap. Dong Zhuo is told that the Emperor will give him the throne, and he drives to the palace to take it.'],
          ['dongzhuo', 'They have stopped my carriage! Where is my son Lu Bu?', { mood: 'angry' }],
          ['lubu', "I am here, and I have the Emperor's order to kill a traitor!", { mood: 'grave' }],
          ['narrator', "With one thrust Lu Bu kills him. The people of Chang'an sell their coats to buy wine, and dance in the streets."],
          ['narrator', "Forty days later Dong Zhuo's officers storm the city to avenge him. Wang Yun will not run, and dies there. Lu Bu escapes with Diaochan."],
          ['narrator', 'He rides from lord to lord, and asks for shelter. But he has killed two masters, and nobody dares to keep him.'],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'The year is 194. Cao Cao is the governor of Yanzhou now. But his army is far from home, in Xu province, under white banners of mourning.',
          'His father, Cao Song, was robbed and murdered on the road there, by an officer of Tao Qian, the Governor of Xu.',
          'Cao Cao has sworn that all of Xu shall pay for it. He has left almost nobody at home to guard Yanzhou.',
        ] },
        // The massacre in Xu: told, not chosen (STORY_BIBLE §2.4). The player chooses only the answer.
        { do: 'narrate', lines: [
          'His army takes more than ten cities, and spares nobody. So many dead lie in the Si river that the water stops flowing.',
        ] },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['xiahoudun', 'My lord! These villages never touched your father. The men ask me why we are killing them, and I have no answer.'],
          ['dianwei', 'I go where my lord goes. But I do not like this road.'],
        ] },
        { do: 'choice', id: 'xu_answer', kind: 'reaction', place: 'pengcheng',
          prompt: 'Xiahou Dun is asking Cao Cao to stop the killing. What does Cao Cao say to him?',
          options: [
            { label: 'Hear him, and stop', zh: '聽', counsel: ['caocao', 'You are right. Enough. The killing ends at this river. Bury the dead, and strike the camp.'],
              effects: [{ flag: 'xu_answered' }, { remember: 'xu_answered' }, { loyalty: ['xiahoudun', 5] }, { rep: { virtue: 3 } },
                { annal: 'At the Si river, Cao Cao heard Xiahou Dun and stopped the killing.' }] },
            { label: 'Tell him to be silent', zh: '默', history: true, counsel: ['caocao', "My father's murder is not paid for yet, Yuanrang, and I have not finished. Do not ask me again."],
              effects: [{ flag: 'xu_unanswered' }, { remember: 'xu_unanswered' }, { loyalty: ['xiahoudun', -5] }, { rep: { dread: 5 } },
                { annal: 'Cao Cao did not answer Xiahou Dun, and the Si river ran slow with the dead.' }] },
          ] },
        { do: 'dialogue', place: 'chenliu', lines: [
          ['narrator', 'At home in Yanzhou, the governor of Chenliu is Zhang Miao, an old friend of Cao Cao. He is afraid, and two guests have come to see him.'],
          ['zhangmiao', "Cao Cao was my friend. But he is killing a whole province for one man's crime. What if he turns on me next?"],
          ['chengong', 'I am Chen Gong. I set him free from my own jail once, and then I saw him kill the innocent. Do not wait until he comes for you.'],
          ['chengong', 'He has left Yanzhou almost empty. And here is Lu Bu, the strongest fighter in the land, who has no home. Open the gates to him.'],
          ['lubu', 'A whole province? Yuan Shu shut his door on me, and Yuan Shao sent men to kill me in my bed. I like your offer better, Chen Gong.'],
          ['chengong', 'Then be quick, General, before Cao Cao comes back. Take Puyang first. Whoever holds Puyang holds Yanzhou.'],
          ['chengong', 'Then block every road that leads to Puyang. Let Cao Cao wear his army out on the small towns first.'],
        ] },
        { do: 'narrate', lines: [
          "In ten days, city after city opens its gates to Lu Bu. Only three stay loyal to Cao Cao: Juancheng, Fan and Dong'e.",
        ] },
        { do: 'dialogue', place: 'juancheng', lines: [
          ['xunyu', 'The founder of the Han lost many battles, but never his home ground, and so he won the realm. These three cities are ours. Hold them.'],
          ['chengyu', "Fan and Dong'e will hold. I have told their magistrates what became of the last two men who trusted Lu Bu."],
          ['caoren', 'Shut the gates and count the rice. And send a rider to Lord Cao: come home while you still have a home.'],
        ] },
        { do: 'objective', text: 'Hold Juancheng, Fan and Dong\'e. Retake Puyang, Dingtao and Chenliu before week 30.', hold: ['juancheng', 'fanxian', 'donge'] },
        { do: 'toast', text: 'Lu Bu has barred the roads into Puyang. Take Dingtao and Chenliu while his riders hold them.' },
      ],
    },

    // 2. ev_return: the turn home. The messenger reaches Cao Cao in week 3, or as soon as an army of his marches
    // out of Xu, whichever comes first (CONTENT_PLAN ev_return).
    { id: 'turn_back', trigger: 'week', when: { week: 3, notFlag: 'army_home' }, actions: TURN_BACK },
    { id: 'turn_back_march', trigger: 'march', when: { player: true, leaves: ['pengcheng', 'tancheng', 'xiaopei'], notFlag: 'army_home' }, actions: TURN_BACK },

    // 3. ev_tian_letter: the first story choice.
    {
      id: 'tian_letter', trigger: 'week', when: { week: 6, owner: { puyang: 'lubu' } },
      actions: [
        { do: 'dialogue', place: 'puyang', lines: [
          ['narrator', 'A secret letter arrives at night. It comes from the Tian clan, the richest family in Puyang.'],
          ['narrator', '"Lu Bu has gone to Liyang, and his guards here are few and cruel. Come at night. If you see a white flag, we will open the east gate."'],
        ] },
        { do: 'choice', place: 'juancheng',
          prompt: 'The Tian clan offers to open the east gate of Puyang to Cao Cao by night. Does he believe them?',
          options: [
            { label: 'Trust the letter', zh: '信', history: true, counsel: ['xunyu', 'One gate opened from inside is worth ten thousand men to us, my lord.'],
              effects: [{ flag: 'trust_tian' }, { flag: 'trap_armed' }, { flag: 'puyang_open' }, { remember: 'trusted_tian' }, { annal: 'Cao Cao trusted the Tian letter. The next attack on Puyang goes in by the east gate, at night.' }] },
            { label: 'Burn the letter', zh: '焚', counsel: ['chengyu', 'Lu Bu has Chen Gong, my lord, and Chen Gong knows how your mind works. I think that he wrote this letter himself.'],
              effects: [{ flag: 'ignore_tian' }, { loyalty: ['chengyu', 5] }, { annal: 'Cao Cao did not believe the Tian letter, and burned it.' }] },
          ] },
      ],
    },
    // From week 8 the six generals ride together, and Lu Bu's riders cannot hold the roads into Puyang. Repeats,
    // so the roads open again the week after the fire has shut them.
    {
      id: 'puyang_roads_open', trigger: 'week', once: false, when: { weekGte: 8, notFlag: 'puyang_open', owner: { puyang: 'lubu' } },
      actions: [
        { do: 'flag', set: 'puyang_open' },
        { do: 'toast', text: 'Six of Cao Cao\'s generals ride together now. Lu Bu\'s riders fall back from the roads into Puyang.' },
      ],
    },
    // The first time the roads open, Lu Bu rides home to meet the six at his own gate (if he is in a city of his).
    {
      id: 'lubu_rides_home', trigger: 'week', when: { weekGte: 8, owner: { puyang: 'lubu' }, status: { lubu: 'active' } },
      actions: [
        { do: 'march', officer: 'lubu', dest: 'puyang' },
      ],
    },
    {
      id: 'tian_ignored', trigger: 'week', when: { week: 7, flag: 'ignore_tian' },
      actions: [
        { do: 'dialogue', place: 'puyang', lines: [
          ['chengong', 'Cao Cao has not come. He guessed that the letter was mine. Take down the white flag, and put away the oil. We burn nobody tonight.'],
          ['lubu', 'So he saw through your trick? Hmph. Then I will kill him in my own way, with my halberd.'],
        ] },
        { do: 'toast', text: 'Lu Bu\'s riders still hold every road into Puyang. In week 8 your generals can force them.' },
      ],
    },

    // 4. ev_fire_trap: the burned helmet, and Dian Wei. The next attack on Puyang after trusting the letter
    // walks into the trap: the gate opens, the city burns, and the attacker must break out of a night battle
    // against Lu Bu (endure 75 s). Breaking out keeps the officer free but Puyang stays Lu Bu's (CONTENT_PLAN
    // ev_fire_trap); losing it is an ordinary defeat, and Cao Cao caught in the fire ends the chapter.
    {
      id: 'fire_trap', trigger: 'battle_start', when: { city: 'puyang', kind: 'siege', player: true, flag: 'trap_armed', owner: { puyang: 'lubu' } },
      actions: [
        { do: 'unflag', set: 'trap_armed' },
        { do: 'flag', set: 'fire_sprung' },
        { do: 'dialogue', place: 'puyang', lines: [
          ['narrator', 'The east gate of Puyang stands open, and the streets are empty. Somewhere behind the walls a gong sounds, once.'],
          ['chengong', 'They are inside! Shut the gate, and light the fires!'],
          ['narrator', "Fire leaps up in every street at once, and the gate shuts behind the last horseman. The letter was Chen Gong's trap."],
        ] },
        { do: 'burn', city: 'puyang' },
        { do: 'battle', def: 'lubu', time: 'night', endure: 75, hunt: true, titleZh: '濮陽大火', title: 'Escape from Puyang' },
      ],
    },
    {
      id: 'burned_helmet', trigger: 'battle_start', when: { city: 'puyang', kind: 'siege', player: true, flag: 'trap_armed', att: 'caocao', owner: { puyang: 'lubu' } },
      actions: [
        { do: 'dialogue', place: 'puyang', lines: [
          ['caocao', 'So Chen Gong wrote that letter, and I believed every word. He always did know how my mind works.'],
          ['narrator', "Smoke hides every face. A rider on a red horse comes out of it, and taps Cao Cao's helmet with his halberd. It is Lu Bu."],
          ['lubu', 'You there! Where is Cao Cao?'],
          ['caocao', 'Up ahead, General! The man on the yellow horse!'],
          ['lubu', 'Ha! Then out of my way!'],
        ] },
      ],
    },
    {
      id: 'dianwei_saves', trigger: 'battle_end', when: { city: 'puyang', escaped: true, att: 'caocao' },
      actions: [
        { do: 'flag', set: 'puyang_escaped' },
        { do: 'flag', set: 'fire_over' },
        { do: 'dialogue', lines: [
          ['narrator', 'A burning beam falls across the gate, and there is no other way out. Dian Wei puts his shoulder under it and lifts.'],
          ['dianwei', 'Go under it, my lord! Quickly! I have held heavier!'],
          ['caocao', 'My beard is burned off, and so is the skin of my hand. ...Did anybody see me running away?'],
          ['dianwei', 'No one, my lord. It was very dark.'],
        ] },
        { do: 'effects', list: [{ deed: ['dianwei', 'Held a burning beam over the gate of Puyang'] }] },
        { do: 'dialogue', place: 'juancheng', lines: [
          ['caocao', 'Then tell everybody that I died in the fire. Hang out the mourning flags. Lu Bu will come to finish off my army.'],
          ['xunyu', 'And there will be twenty thousand men waiting for him in the hills at Maling. Yes, my lord.'],
        ] },
        { do: 'unflag', set: 'puyang_open' },
        { do: 'toast', text: 'Puyang still belongs to Lu Bu. Cao Cao is alive, and pretends to be dead.' },
      ],
    },
    {
      id: 'column_escapes', trigger: 'battle_end', when: { city: 'puyang', escaped: true, notOfficer: 'caocao' },
      actions: [
        { do: 'flag', set: 'fire_over' },
        { do: 'dialogue', lines: [
          ['narrator', 'The column cuts its way back through the smoke to the east gate, and out. Behind it, Puyang burns all night.'],
        ] },
        { do: 'dialogue', place: 'juancheng', lines: [
          ['caocao', 'The letter was a trap, and I sent my men into it. Chen Gong knew that I would.'],
          ['chengyu', 'Next time somebody holds a door open for us, my lord, let us break down the wall instead.'],
        ] },
        { do: 'unflag', set: 'puyang_open' },
        { do: 'toast', text: 'Puyang still belongs to Lu Bu. The column is out of the fire.' },
      ],
    },
    {
      id: 'fire_lost', trigger: 'battle_end', when: { city: 'puyang', flag: 'fire_sprung', notFlag: 'fire_over', escaped: false },
      actions: [
        { do: 'flag', set: 'fire_over' },
        { do: 'dialogue', lines: [
          ['narrator', 'Not every horseman finds his way out. Puyang burns through the night, and at dawn Lu Bu counts his prisoners.'],
          ['chengong', 'One fire will not finish Cao Cao. Do not celebrate yet, General. He will be back, so let us mend the walls.'],
        ] },
        { do: 'unflag', set: 'puyang_open' },
      ],
    },

    // 5. ev_xuchu: the Mad Tiger.
    {
      id: 'tiger_fool', trigger: 'search', when: { city: 'qiao', owner: { qiao: 'player' } },
      actions: [
        { do: 'dialogue', place: 'qiao', lines: [
          ['narrator', 'Outside Qiao, one village has kept the bandits out for three years. A huge man guards it, and throws stones at them. He is Xu Chu.'],
          ['xuchu', 'Mmh. The Yellow Turbans tried to steal our ox. I took it by the tail, and pulled it home backwards. They did not come again.'],
          ['dianwei', 'You there, big man! My lord Cao Cao wants strong men. Come with me, and bring your ox.'],
          ['xuchu', 'Your lord can come and ask me himself. After lunch.'],
        ] },
        { do: 'join', officer: 'xuchu', faction: 'player', city: 'qiao' },
        { do: 'flag', set: 'xuchu_joined' },
        { do: 'dialogue', place: 'qiao', lines: [
          ['narrator', 'Neither will give way, and so they fight. They fight from noon until the horses cannot stand, and neither man wins.'],
          ['caocao', 'Enough! A man who can fight Dian Wei all day should be fighting beside him. Xu Chu, will you serve me?'],
          ['xuchu', 'You are Cao Cao? Mmh. Do you have a good cook?'],
          ['caocao', 'I have the best cook in Yanzhou, and I will have him make enough for two.'],
        ] },
      ],
    },

    // 6. ev_locusts: the year of hunger. Week 7, after the letter and before the roads into Puyang open, so every
    // path through the chapter meets it and the last push on Puyang is fought hungry.
    {
      id: 'locust_year', trigger: 'week', when: { week: 7 },
      actions: [
        { do: 'narrate', lines: [
          'It is the summer of 194. A brown cloud rises over the east, and the sky goes dark at noon.',
          'It is a cloud of locusts. In ten days they eat the fields of Yanzhou bare. A measure of grain costs half a million cash.',
          'Both armies stop to bury the hungry, then go back to the war with empty bellies.',
        ] },
        { do: 'dialogue', place: 'juancheng', lines: [
          ['chengyu', "Lu Bu's men are eating their horses' fodder, my lord. Ours are eating nothing but our promises."],
          ['caocao', 'Then let them see me go hungry too. Halve my own meals, and tell every officer to do the same.'],
        ] },
        { do: 'famine', weeks: 4, recovery: 0.5, orders: -1 },
        { do: 'toast', text: 'The locust year: for four weeks every army refills its ranks at half pace, and you have one order fewer each week.' },
      ],
    },

    // Memory from Hulao: Zhang Liao remembers being spared (PROGRESSION §4.3).
    {
      id: 'zhangliao_debt', trigger: 'battle_start', when: { officer: 'zhangliao', player: true, memory: 'zhangliao_spared' },
      actions: [
        { do: 'dialogue', lines: [
          ['zhangliao', 'Lord Cao spared my life after Hulao, and I have not forgotten. But I serve Lu Bu, and I shall fight you with all I have.'],
        ] },
      ],
    },

    // 7. ev_six_generals: the tag duel against Lu Bu.
    {
      id: 'six_generals', trigger: 'battle_start', when: { def: 'lubu', weekGte: 8, player: true, flag: 'xuchu_joined', notFlag: 'trap_armed' },
      actions: [
        { do: 'dialogue', lines: [
          ['lubu', 'So Cao Cao wants his Yanzhou back! Good. Let him try to take it out of my hands.'],
          ['xuchu', 'Mmh. So that is Lu Bu. He is big. Bigger than you, Dian Wei.'],
          ['dianwei', 'He is not bigger than me. He is only sitting on a bigger horse.'],
          ['caocao', 'Go at him together, all six of you! No man alive can beat Lu Bu alone.'],
          ['lubu', 'Six, or sixty, it is all the same to me. Come! My Red Hare is tired of standing still.'],
        ] },
      ],
    },
    // (the Mad Tiger never came: whoever is there goes in without him)
    {
      id: 'all_generals', trigger: 'battle_start', when: { def: 'lubu', weekGte: 8, player: true, notFlag: 'trap_armed', status: { xuchu: 'hidden' } },
      actions: [
        { do: 'dialogue', lines: [
          ['lubu', 'Cao Cao wants his Yanzhou back, does he? Good! He will have to kill me for it.'],
          ['caocao', 'Go at him together, all of you! No man alive can beat Lu Bu alone.'],
          ['lubu', 'Bring every man in Yanzhou, if you like! Come! My Red Hare is tired of standing still.'],
        ] },
      ],
    },
    // CONTENT_PLAN ev_six_generals: from week 8, a siege of Lu Bu's city is fought as a tag duel and Lu Bu withdraws
    // at 40% (as the three heroes do at Hulao). Repeatable, so Lu Bu cannot hold the next city alone either; the
    // sample's six_generals event above plays the dialogue the first time. The team is whoever of the six is alive and
    // here (events.js `battle` filters a tag list).
    {
      id: 'all_generals_duel', trigger: 'battle_start', once: false, when: { def: 'lubu', weekGte: 8, player: true, notFlag: 'trap_armed', status: { xuchu: 'hidden' } },
      actions: [
        { do: 'battle', duel: true, tag: ['dianwei', 'xiahoudun', 'xiahouyuan', 'lidian', 'yuejin'], retreatAt: 0.4, fate: 'fled', title: 'All of Wei Battles Lu Bu', titleZh: '眾將戰呂布', music: 'duel' },
      ],
    },
    {
      id: 'six_generals_duel', trigger: 'battle_start', once: false, when: { def: 'lubu', weekGte: 8, player: true, flag: 'xuchu_joined', notFlag: 'trap_armed' },
      actions: [
        { do: 'battle', duel: true, tag: ['dianwei', 'xiahoudun', 'xiahouyuan', 'lidian', 'yuejin', 'xuchu'], retreatAt: 0.4, fate: 'fled', title: 'Six Generals Battle Lu Bu', titleZh: '六將戰呂布', music: 'duel' },
      ],
    },
    {
      // only after the six generals' battle (week 8 on): an earlier defeat in the field is not this scene
      id: 'all_generals_end', trigger: 'battle_end', when: { loser: 'lubu', winnerSide: 'player', weekGte: 8, status: { xuchu: 'hidden' } },
      actions: [
        { do: 'dialogue', lines: [
          ['lubu', 'It took all of you to make Lu Bu turn his horse. Remember that, Cao Cao!'],
          ['xiahoudun', 'Remember it yourself. Next time it will take one.'],
        ] },
      ],
    },
    {
      id: 'six_generals_end', trigger: 'battle_end', when: { loser: 'lubu', winnerSide: 'player', weekGte: 8, flag: 'xuchu_joined' },
      actions: [
        { do: 'dialogue', lines: [
          ['lubu', 'It took six men to make Lu Bu turn his horse. Remember that, Cao Cao!'],
          ['xiahoudun', 'Remember it yourself. Next time it will take one.'],
        ] },
      ],
    },

    // 8. ev_dingtao: Chen Gong unheard.
    {
      id: 'chen_gong_counsel', trigger: 'capture', when: { city: 'dingtao', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'puyang', lines: [
          ['chengong', 'Dingtao is lost. Do not ride out to fight Cao Cao, General. Stay behind these walls, and let hunger beat him for us.'],
          ['lubu', 'You want me to hide behind a wall, like a scholar? I am Lu Bu. I do not hide from Cao Cao.'],
          ['diaochan', 'Chen Gong is tired, my lord. Let him rest. You have never needed walls.'],
          ['chengong', 'You have never needed walls. That is why you have never kept a city.'],
        ] },
        // CONTENT_PLAN ev_dingtao: Lu Bu stops listening to Chen Gong, and his war loses its aim (aggression
        // 0.9 to 0.6). Taking Dingtao is the player's reward: fewer raids on the loyal cities.
        { do: 'ai', faction: 'lubu', aggression: 0.6 },
        { do: 'toast', text: 'Lu Bu has stopped listening to Chen Gong. His raids on your cities lose their aim.' },
      ],
    },

    // 9. ev_end: the wolf flees east.
    {
      // fires on whichever of the three captures completes Yanzhou
      id: 'victory', trigger: 'capture', when: { to: 'player', owner: { puyang: 'player', dingtao: 'player', chenliu: 'player' } },
      actions: [
        { do: 'dialogue', place: 'chenliu', lines: [
          ['narrator', "All of Yanzhou is Cao Cao's again. Zhang Miao rides south to beg for help, and is killed on the road by his own men."],
          ['caocao', 'Zhang Miao opened my gates to Lu Bu, and still I would have forgiven him. He was my friend. Now I shall never be able to tell him.'],
        ] },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['narrator', 'No lord wants Lu Bu now. He rides east to Xu province, and comes to the gate of Liu Bei.'],
          ['lubu', 'Liu Bei! It was I who killed Dong Zhuo, for all of you. Will you shut your gate on me now?'],
          ['liubei', 'There is room for you here, General. Tao Qian is dead, and he left the province to me. I shall need a man like you to defend it.'],
          ['guanyu', 'Brother, he has betrayed every lord who took him in. You are letting a wolf lie down at our fire.'],
        ] },
        { do: 'dialogue', place: 'juancheng', lines: [
          ['xunyu', 'So Liu Bei has taken Lu Bu in, my lord. Within two years, one of them will betray the other.'],
          ['caocao', 'Then we can wait. First I shall heal Yanzhou. Then I shall bring the Emperor to my side. Then I shall deal with those two.'],
        ] },
      ],
    },

    // Items obtainable (CONTENT_PLAN §2.2): Xun Yu kept Cao Cao's treatise in the Juancheng archive.
    {
      id: 'find_mengde', trigger: 'search', when: { city: 'juancheng', owner: { juancheng: 'player' } },
      actions: [{ do: 'item', item: 'mengde' }, { do: 'toast', text: 'Treasure found in Xun Yu\'s archive at Juancheng: New Book of Mengde.' }],
    },

    // Night Talks (STORY_BIBLE §6.5, STORY_ENGINE §6): a lantern on the map for one week.
    {
      id: 'night_dianwei_xuchu', trigger: 'week', when: { flag: 'xuchu_joined', weekGte: 10 },
      actions: [
        { do: 'nighttalk', city: 'juancheng', pair: ['dianwei', 'xuchu'],
          effects: [{ bond: ['dianwei', 'xuchu', 'friend'] }, { deed: ['xuchu', 'Took the second half of every night watch, so that Dian Wei could sleep'] }], lines: [
          ['narrator', "It is night outside Cao Cao's tent. Dian Wei is on guard, as he always is. Xu Chu, who is new here, sits down beside him."],
          ['xuchu', 'You stand here every night?'],
          ['dianwei', 'Every night. Nobody goes in without passing me.'],
          ['xuchu', 'Mmh. Then you never sleep. I will take the second half of the night. You can sleep, and I can eat.'],
          ['dianwei', 'If anyone gets past you, I will break your arms.'],
          ['xuchu', 'If anyone gets past me, my arms are already broken.'],
        ] },
      ],
    },
    // The answer at the Si river (opening choice) comes back on the road home: one talk for each answer.
    {
      id: 'night_xiahoudun_heard', trigger: 'week', when: { flag: 'xu_answered', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xiahoudun'], effects: [{ deed: ['xiahoudun', 'Asked Cao Cao to stop the killing at the Si river, and was heard'] }], lines: [
          ['narrator', 'It is night, on the way home from Xu province. Xiahou Dun sits alone by the fire, and Cao Cao comes and sits down beside him.'],
          ['caocao', 'You made me stop the killing at the river, Yuanrang. Nobody else dared to ask.'],
          ['xiahoudun', 'You stopped yourself, my lord. I only told you what the men were asking me.'],
          ['caocao', 'And my father is still dead.'],
          ['xiahoudun', 'He is, and killing farmers would not bring him back. But the men still trust you, my lord. You will need that in Yanzhou.'],
        ] },
      ],
    },
    {
      id: 'night_xiahoudun_silent', trigger: 'week', when: { flag: 'xu_unanswered', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xiahoudun'], effects: [{ loyalty: ['xiahoudun', 5] }], lines: [
          ['narrator', 'It is night. Xiahou Dun has not spoken to Cao Cao since the killing at the Si river.'],
          ['caocao', 'You are angry with me, Yuanrang. Say so. I would rather hear it than this silence.'],
          ['xiahoudun', 'The men came to a village today that we had burned, and they stopped to bury the dead. Nobody ordered them to.'],
          ['caocao', 'Then they are better men than I was at the river.'],
          ['xiahoudun', 'They still want to be proud of you, my lord. Give them a reason.'],
        ] },
      ],
    },
    {
      id: 'night_caocao_chengong', trigger: 'week', when: { flag: 'puyang_escaped' },
      actions: [
        { do: 'nighttalk', city: 'juancheng', pair: ['caocao', 'xunyu'], effects: [{ loyalty: ['xunyu', 5] }], lines: [
          ['narrator', "It is night. Cao Cao's right hand was burned in the fire at Puyang. He is writing a letter with the left one, slowly."],
          ['xunyu', 'You are writing to Chen Gong, my lord? He nearly burned you alive.'],
          ['caocao', 'He saved my life once. Then he saw me kill an innocent man, and he left me. He was right to go. He was wrong to go to Lu Bu.'],
          ['xunyu', 'Will you send it?'],
          ['caocao', "No. But one day one of us will be the other's prisoner, and I want to know what I shall say to him."],
        ] },
      ],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  // `vs` is the proposed pair-duel extension (STORY_BIBLE §6.6): read before the general pools.
  banter: {
    xuchu: {
      style: 'fierce',
      start: ['Mmh. I still have a field to plough. Let us be quick.'],
      idle: ['You push. I push. I like this.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      duelHit: ['Ow. Do that again and I get angry.'],
      vs: {
        dianwei: { duelStart: ['Mmh. You\'re big.'], duelWin: ['Again tomorrow? I\'m hungry.'] },
      },
    },
    dianwei: {
      style: 'fierce',
      duelStart: ['Dian Wei of Chenliu. Come and try my lord\'s guard, {foe}.'],
      duelWin: ['Go back. Tell them it was me.'],
      vs: {
        xuchu: { duelStart: ['So are you. Let\'s see who\'s bigger.'] },
      },
    },
    chengong: {
      style: 'wise',
      start: ['I took Yanzhou without one arrow. Now we have to keep it.'],
      idle: ['I know Cao Cao. He never turns back. Let him come to us.'],
      duelStart: ['I am a strategist, {foe}. You should not be close enough to fight me.'],
      vs: {
        caocao: { duelStart: ['I set you free once, Mengde. I will not do it twice.'] },
      },
    },
    lubu: {
      vs: {
        dianwei: { duelStart: ['The bodyguard? Ha! Your master hides well behind you.'] },
        xuchu: { duelStart: ['Who let a farmer onto the field?'] },
      },
    },
  },
};
