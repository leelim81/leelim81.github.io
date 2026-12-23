// Chronicle, Wei path, Chapter 3: "Night Raid at Wancheng" (197 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.3, with these changes, made so the chapter plays well:
//  - The night raid is the chapter's opening, fought as two story battles in a row (the `fight` action): Dian Wei
//    holds the camp gate, then Cao Cao crosses the Yu river. The player never marches during the raid, so the
//    story cannot be broken by an officer who was sent somewhere else.
//  - Cao Cao's army camps at the Yu river outside Wan (as in the novel), not inside the city.
//  - Zhang Xiu has two more officers (Zhang Xian and Lei Xu, both from the novel) and Liu Biao has Kuai Yue and
//    Deng Ji, so that ten enemy officers stand against Cao Cao's ten.
//  - Winning needs Wan, Rang, and the wine poured at the Yu river (the last choice of the chapter).
// Coordinates are stylised: the Nanyang cities sit 3 to 6 map units apart, so the map is spread out to keep
// cities about ten map units apart. The shape is kept: Xuchang north-east, Wan in the middle, Xiangyang south.

// Faction palettes for officers who are not in js/data.js (the same values as data.js PAL).
import { who } from '../cast.js';

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const XIU = { armor: '#7a5030', trim: '#d8b070', cloth: '#4a2e18', plume: '#e0b890' };
const JING = { armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c', plume: '#e8a0d0' };

// The two story battles of the raid (events.js `fight`): who meets whom, and who stands with each.
const GATE_FIGHT = { do: 'fight', att: 'hucheer', def: 'dianwei', road: ['yushui', 'wan'], sup: { hucheer: ['leixu', 'zhangxian'] } };
const RIVER_FIGHT = { do: 'fight', att: 'zhangxiu', def: 'caocao', road: ['yushui', 'wuyin'], sup: { zhangxiu: ['jiaxu'], caocao: ['caoang', 'yujin'] } };
// Dian Wei lives if he holds the gate and keeps this share of his health; Cao Ang lives if Cao Cao crosses the
// river with this share of his. Measured with tools/campaign-battles.cjs (see the difficulty note below).
const DIANWEI_HP = 0.5, CAO_HP = 0.8;
const ANG_LIVES = { escaped: true, hpGte: { caocao: CAO_HP } };
const ANG_FALLS = { any: [{ escaped: false }, { hpLt: { caocao: CAO_HP } }] };
// After the gate, whatever happened there: the river.
const TO_THE_RIVER = [
  // a quarter of the camp never reached its horses: the column at the ford is what could be gathered in the dark
  { do: 'losses', officers: ['caocao', 'caoang', 'yujin'], troops: 0.75 },
  { do: 'unflag', set: 'raid_gate' },
  { do: 'flag', set: 'raid_river' },
  RIVER_FIGHT,
];
// The last choice of the chapter (also offered again each week until it is made, so a reload cannot lose it).
const ALTAR_CHOICE = { do: 'choice', id: 'yu_altar', kind: 'reaction', place: 'yushui',
  prompt: 'A letter from Jia Xu lies on the altar at the Yu river. What does Cao Cao do with it?',
  options: [
    { label: 'Keep the letter', zh: '留', history: true, counsel: ['guojia', 'The man who wrote this nearly ended you, my lord. That is a reason to want him, not to hate him.'],
      effects: [{ flag: 'altar_done' }, { remember: 'xiu_door_open' }, { rep: { virtue: 3 } },
        { annal: 'At the Yu river, Cao Cao kept Jia Xu\'s letter. The door to Zhang Xiu stayed open.' }] },
    { label: 'Burn it', zh: '焚', counsel: ['xiahoudun', 'Burn it, my lord. Some debts are paid in ash. The men who crossed this river with you will understand.'],
      effects: [{ flag: 'altar_done' }, { rep: { dread: 3 } }, { loyalty: ['xiahoudun', 5] },
        { annal: 'At the Yu river, Cao Cao burned Jia Xu\'s letter on the altar of his dead.' }] },
  ] };
// Zhang Xiu's second wind, in every battle against him after the raid (battle.js bossWatch).
const SPEAR_KING = { at: 0.5, heal: 0.18, atk: 1.25, def: 1.15, secs: 25, zh: '百鳥朝鳳', en: 'HUNDRED BIRDS SPEAR', line: 'A hundred birds bow to the phoenix. Now you see the spear of the north!' };
// Wen Pin's second wind is the other kind: he heals more and hardens, and hits no harder.
const JING_SHIELD = { at: 0.45, heal: 0.25, atk: 1.0, def: 1.35, secs: 30, zh: '堅陣', en: 'IRON RANKS', line: 'Close the ranks! Jing does not break today.' };

export default {
  id: 'wei_03_wancheng',
  path: 'wei',
  chapter: 3,
  title: 'Night Raid at Wancheng',
  zh: '宛城之戰',
  year: 197,
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 16.
  act: { n: 2, zh: '中原群狼', en: 'Wolves of the Central Plains' },
  couplet: { zh: '呂奉先射戟轅門　曹孟德敗師淯水', en: 'Lu Fengxian shoots the halberd at the gate. Cao Mengde\'s army is broken at the Yu river.' },
  blurb: 'Zhang Xiu gives up Wan without a fight, and Cao Cao grows careless. In one night he loses his guard, his horse and his camp. Then he comes back.',
  region: { lon: [110.9, 115.4], lat: [31.3, 35.3] },
  camera: { city: 'yushui', distance: 58 },
  resources: { gold: 120, food: 220 },
  castleScale: 0.78,
  ending: { victory: { zh: '宛城', city: 'wan' }, defeat: { zh: '敗走', city: 'xuchang' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xuchang', ai: 'player' },
    // An ally until the raid (the opening makes the two hostile). After the raid Zhang Xian chases the survivors to Wuyin
    // (the `pursuit` event, week 2), then Wan raids Wuyin and Ye; `rulerRides` (set after the raid) sends Zhang Xiu out himself.
    zhangxiu: { id: 'zhangxiu', name: 'Zhang Xiu', title: "Zhang Xiu's Wan", zh: '宛', ruler: 'zhangxiu', color: '#9c6b3a', color2: '#e0b890', major: true, capital: 'wan', ai: 'aggressive', aggression: 0.8, graceWeeks: 2, maxPlans: 1, maxAttackers: 2 },
    // Zhang Xiu's ally. Liu Biao keeps to his walls until Wan or Rang falls, then sends Wen Pin north.
    liubiao: { id: 'liubiao', name: 'Liu Biao', title: "Liu Biao's Jing", zh: '荊', ruler: 'liubiao', color: '#b95c9e', color2: '#e8a0d0', major: true, capital: 'xiangyang', ai: 'defensive', aggression: 0.15, graceWeeks: 8, maxPlans: 1, maxAttackers: 2 },
  },
  // Unlisted pairs are hostile (Wei and Liu Biao). Zhang Xiu has surrendered to Cao Cao: an ally, for ten days.
  relations: [
    ['wei', 'zhangxiu', 'ally'],
    ['zhangxiu', 'liubiao', 'ally'],
  ],

  cities: [
    // Cao Cao's ground: the emperor's new capital, the road south, and the town the survivors reach
    { id: 'xuchang', name: 'Xuchang', zh: '許昌', lon: 114.5, lat: 34.6, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 3 },
    { id: 'yexian', name: 'Ye County', zh: '葉縣', lon: 113.5, lat: 34.45, size: 1, kind: 'city', role: 'barracks', owner: 'wei', fort: 1 },
    { id: 'wuyin', name: 'Wuyin', zh: '舞陰', lon: 114.45, lat: 33.6, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 2 },
    // the camp outside Wan where the army has feasted for ten days
    { id: 'yushui', name: 'Yu River Camp', zh: '淯水', lon: 113.45, lat: 33.2, size: 1, kind: 'camp', owner: 'wei', fort: 1 },
    // Zhang Xiu
    { id: 'wan', name: 'Wan', zh: '宛', lon: 112.45, lat: 33.7, size: 2, kind: 'city', role: 'city', owner: 'zhangxiu', fort: 3 },
    { id: 'rang', name: 'Rang', zh: '穰', lon: 111.7, lat: 33.05, size: 1, kind: 'city', role: 'granary', owner: 'zhangxiu', fort: 2 },
    // Liu Biao
    { id: 'xinye', name: 'Xinye', zh: '新野', lon: 112.7, lat: 32.75, size: 1, kind: 'city', role: 'farm', owner: 'liubiao', fort: 1 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 112.1, lat: 32.0, size: 3, kind: 'city', role: 'metro', owner: 'liubiao', fort: 3 },
  ],
  // After the raid Zhang Xiu's riders hold the two roads south (his own armies pass) until the beaten army is
  // whole again: the flag south_open is set in week 5. Until then the chapter is a defence of Wuyin and Ye, as
  // it was in 197, and the story of those weeks (Xu Chu, Yu Jin) is not marched past.
  roads: [
    ['xuchang', 'yexian'], ['yexian', 'wuyin'],
    ['yexian', 'wan', { lock: 'south_open', by: 'zhangxiu' }], ['wuyin', 'yushui', { lock: 'south_open', by: 'zhangxiu' }],
    ['yushui', 'wan'], ['yushui', 'xinye'], ['xinye', 'xiangyang'],
    // the two roads into Rang cross the Tuan river: Zhang Xiu burns the bridges when Wan falls (flag rang_open, below)
    ['wan', 'rang', { lock: 'rang_open', by: 'zhangxiu' }], ['rang', 'xinye', { lock: 'rang_open', by: 'zhangxiu' }],
  ],

  // Dialogue-only speakers.
  npcs: [
    who('xiandi'),
    { id: 'messenger', name: 'Messenger', zh: '信使', faction: null, look: { body: 'slim', skin: '#d9a77f', armor: '#6a6a6a', trim: '#c8b88a', cloth: '#3a3a3a', helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'horse', horse: '#6b4a2e', cape: false, plume: '#dddddd' } },
    { id: 'farmer', name: 'Old Farmer', zh: '老農', faction: null, look: { body: 'old', skin: '#c89068', armor: '#6a5a3a', trim: '#a89868', cloth: '#5a4a2a', helm: 'bandana', hair: '#c8c8c0', beard: 'long', weapon: 'staff', mount: 'none', horse: '#6b4a2e', cape: false, plume: '#dddddd' } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4). Effects apply only if the flag was set on the Wei path.
  onMemory: {
    // Puyang taught him about gates: the guard at his tent is a little larger
    trusted_tian: { effects: [{ troops: ['dianwei', 0.1] }], line: ['caocao', 'At Puyang a gate opened in the dark, and I paid for it. This one opened at noon. I told myself that was different.'] },
    xu_answered: { effects: [{ loyalty: ['xiahoudun', 5] }] },
    xu_unanswered: { effects: [{ loyalty: ['xunyu', -5] }], line: ['xunyu', 'The men remember the Si river, my lord. They follow you. They do not yet rest easy near you.'] },
  },

  officers: [
    // The camp at the Yu river
    { id: 'caocao', faction: 'wei', city: 'yushui', lv: 15, items: ['shadowrunner'] },
    { id: 'dianwei', faction: 'wei', city: 'yushui', lv: 12 },
    { id: 'caoang', faction: 'wei', city: 'yushui', lv: 7, name: 'Cao Ang', zh: '曹昂', war: 70, lead: 66, int: 62, troops: ['cavalry', 'sword'], special: { name: 'Filial Sacrifice', zh: '孝子捨身', kind: 'rally', power: 0.95 }, look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: false }, quote: 'Take my horse, Father. I can walk.' },
    { id: 'yujin', faction: 'wei', city: 'yushui', lv: 10, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    // the road home
    { id: 'yuejin', faction: 'wei', city: 'wuyin', lv: 8 },
    { id: 'xuchu', faction: 'wei', city: 'yexian', lv: 12 },
    // the capital
    // he has both eyes until Xiapi (198): the patch, and the name of his art, come in chapter 4
    { id: 'xiahoudun', faction: 'wei', city: 'xuchang', lv: 13, look: { eyepatch: false }, special: { name: 'Vanguard Fury', zh: '先鋒怒斬', kind: 'sweep', power: 1.2 }, quote: 'Where my lord points, I am already riding.' },
    { id: 'caoren', faction: 'wei', city: 'xuchang', lv: 11 },
    { id: 'xunyu', faction: 'wei', city: 'xuchang', lv: 10 },
    // his first chapter in Cao Cao's service (a wanderer in data.js)
    { id: 'guojia', faction: 'wei', city: 'xuchang', lv: 9 },

    // Zhang Xiu's Wan. elusive: beaten, Zhang Xiu and Jia Xu always get away while they have a city to run to
    // (Jia Xu is not for recruiting until Guandu; both leave for Liu Biao in the last scene).
    { id: 'zhangxiu', faction: 'zhangxiu', city: 'wan', lv: 14, elusive: true },
    { id: 'jiaxu', faction: 'zhangxiu', city: 'wan', lv: 12, hold: true, elusive: true },
    { id: 'hucheer', faction: 'zhangxiu', city: 'wan', lv: 10 },
    { id: 'zhangxian', faction: 'zhangxiu', city: 'wan', lv: 10, name: 'Zhang Xian', zh: '張先', war: 72, lead: 64, int: 40, troops: ['cavalry', 'spear'], special: { name: 'Xiliang Lancers', zh: '西涼槍騎', kind: 'stampede', power: 0.9 }, look: { body: 'male', skin: '#c89068', ...XIU, helm: 'turban', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#5a3a22', cape: false }, quote: 'Ride them down before they wake!' },
    { id: 'leixu', faction: 'zhangxiu', city: 'rang', lv: 9, name: 'Lei Xu', zh: '雷敘', war: 68, lead: 66, int: 44, troops: ['spear', 'archer'], special: { name: 'Night Drums', zh: '夜鼓亂陣', kind: 'arrows', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...XIU, helm: 'cap', hair: '#2a2018', beard: 'goatee', weapon: 'glaive', mount: 'horse', horse: '#6b4a2e', cape: false }, quote: 'Beat the drums on every side. Let them guess our number.' },

    // Liu Biao's Jing
    { id: 'liubiao', faction: 'liubiao', city: 'xiangyang', lv: 10, hold: true },
    { id: 'kuaiyue', faction: 'liubiao', city: 'xiangyang', lv: 8, hold: true, name: 'Kuai Yue', zh: '蒯越', war: 36, lead: 68, int: 88, troops: ['archer', 'shield'], special: { name: 'Counsel of Jing', zh: '荊襄之謀', kind: 'tornado', power: 0.95 }, look: { body: 'male', skin: '#e3b48c', ...JING, helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Govern with kindness in peace, and with cunning in war.' },
    { id: 'caimao', faction: 'liubiao', city: 'xiangyang', lv: 8 },
    { id: 'wenpin', faction: 'liubiao', city: 'xinye', lv: 12 },
    { id: 'dengji', faction: 'liubiao', city: 'xinye', lv: 9, name: 'Deng Ji', zh: '鄧濟', war: 66, lead: 62, int: 48, troops: ['shield', 'spear'], special: { name: 'Huyang Guard', zh: '湖陽堅守', kind: 'sweep', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...JING, helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'sword', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'Jing has walls enough for all of you.' },
  ],

  // Twin Iron Halberds: Dian Wei's own, stolen before the raid and won back from Hu Che'er (a story item:
  // never found by searching).
  items: ['shadowrunner', 'yitian',
    { id: 'twinhalberds', name: 'Twin Iron Halberds', zh: '雙鐵戟', stat: 'war', bonus: 6, story: true, desc: 'Eighty jin the pair. Stolen from a sleeping guard, on the night he needed them most.' }],
  treasury: [],

  objectives: {
    text: 'Live through the night raid. Then take Wan and Rang from Zhang Xiu before the end of week 20.',
    win: [
      { type: 'capture', city: 'wan', text: 'Take Wan' },
      { type: 'capture', city: 'rang', text: 'Take Rang' },
      { type: 'flag', flag: 'altar_done', text: 'Pour the wine at the Yu river' },
    ],
    lose: [
      { type: 'lose_city', city: 'xuchang', text: 'Xuchang has fallen, and the emperor with it. Cao Cao has no court left to speak through.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken. The north will be united by someone else, or by no one.' },
      // Wan by the end of week 20. Taking it starts two weeks of bridge-building that the player can only watch, and
      // the limit does not count through them (December 17: Wan taken in week 19 lost the chapter with the road to
      // Rang still shut). Rang has until week 20, or three weeks from the day the bridges stand if that is later.
      { type: 'deadline', week: 20, unless: 'relief_sent', text: 'The season is gone, and Zhang Xiu still stands. Yuan Shao looks south and sees a man who can be beaten.' },
      { type: 'deadline', after: 'rang_open', weeks: 3, week: 20, text: 'The season is gone, and Zhang Xiu still stands. Yuan Shao looks south and sees a man who can be beaten.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY. See docs/HANDOFF.md for the
  // measured win rates (tools/sim-chapter.mjs) and the two raid battles (tools/campaign-battles.cjs).
  difficulty: {
    // (December 16: with the computer side marching in columns, 1.0 left a Musou player 76% on Normal; 0.95 gives 84%.)
    normal: { enemyPower: 0.95, enemyRecruit: 1.15 },
    // (December 16: 1.16 gave a Musou player 36% and a good one 69%. 1.13 gives 47% and 76% in the sim, and Zhang Xiu's
    // second wind takes a little more from the good player in a real battle than the sim counts.)
    // (December 23: his captains no longer fall into Zhang Xiu's hands with lines still to speak: 1.13 gave 95%.)
    hard: { enemyPower: 1.32 },
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { status: { dianwei: 'active', caoang: 'active' } }, text: 'Wan is taken, and the two men history meant to bury at the Yu river ride home beside Cao Cao. He never again mistakes a kneeling man for a beaten one.' },
      { when: { status: { dianwei: 'active' } }, text: 'Wan is taken. Dian Wei stands at the tent door again, and there is an empty saddle in the column that no one speaks of. Cao Cao pours the wine himself.' },
      { when: { status: { caoang: 'active' } }, text: 'Wan is taken. Cao Ang rides home at his father\'s side. At the Yu river a gatepost stands alone, and Cao Cao bows to it before he leaves.' },
      'Wan is taken, a year late, and paid for with a son, a nephew and the best guard a lord ever had. Cao Cao pours wine into the Yu river and weeps for Dian Wei alone.',
    ],
    defeat: 'Cao Cao rode south for an easy city and never rode back the same. History loses the man who would have united the north.',
    teaser: 'East of here, Lu Bu has stolen Xu from the man who sheltered him, and sits in Xiapi behind two rivers. Chen Gong begs him to strike. His wife begs him to stay. Listen to the next chapter: The Flood of Xiapi.',
  },

  events: [
    // 1. ev_open + ev_betrayal: the surrender, the ten days, and the night.
    // Before Wan (novel chapter 14): the Emperor in the ruins, and who will hold the key.
    {
      id: 'emperor', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'storm', lines: [
          '196. The Emperor has got away from Chang\'an, and walked home, or gone by bullock cart. Home is Luoyang, and it is still ash.',
          'He holds his court in it. In the mornings his ministers go out to look for weeds that can be eaten.',
        ] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '軍帳', en: 'Cao Cao\'s tent, Yanzhou' }, lines: [
          ['xunyu', 'Duke Wen of Jin took in his king, and the lords followed him for it. If we do not go to the Emperor now, somebody else will.'],
          ['caocao', 'And when I have got him? What does one do with an emperor, Wenruo?', { mood: 'wry' }],
          ['xunyu', 'One serves him, my lord.'],
          ['caocao', 'Of course.'],
          ['narrator', 'They look at each other, and are both content. It will be sixteen years before they find out that they meant two different things.'],
        ] },
        { do: 'dialogue', scene: 'storm', where: { zh: '洛陽', en: 'What is left of Luoyang' }, lines: [
          ['xiandi', 'Somebody has come with soup. Who is it?'],
          ['caocao', 'Cao Cao, of Yanzhou, Your Majesty. There is meat in it.'],
          ['xiandi', 'We were nine when they first carried Us off. Everyone since has wanted something. Say what it is now, while We are still warm.', { mood: 'grave' }],
          ['caocao', 'Only that Your Majesty should come to Xuchang. There are walls there, and a roof, and grain for two years.'],
          ['xiandi', 'And who will keep the key?'],
          ['narrator', 'Nobody answers that. It is very good soup.'],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '197. The emperor sits in Xuchang now, in a palace Cao Cao built for him, and the court speaks with Cao Cao\'s voice.',
          'South lies Wan, held by Zhang Xiu with the riders his uncle Zhang Ji left him. Cao Cao marches. Zhang Xiu does not fight.',
          'On the advice of his strategist Jia Xu, he opens the gates and kneels. The army camps on the Yu river, and for ten days there is wine.',
        ] },
        { do: 'dialogue', place: 'wan', lines: [
          ['zhangxiu', 'Wan is yours, Lord Cao. I ask only that my uncle\'s men keep their horses and their names.'],
          ['caocao', 'Keep both, General. A man who saves me a siege has earned more than that.'],
          ['jiaxu', 'He is generous when he wins easily. Let us see what he is when he is comfortable.'],
        ] },
        // Told, not chosen (STORY_BIBLE §2.4): the player chooses only what comes of it.
        { do: 'narrate', lines: [
          'Zhang Ji\'s widow, the Lady Zou, lives in the city. Cao Cao has her brought to his tent, and keeps her there, and stops holding council.',
          'She is the aunt of the man who has just knelt to him. By the second night, everyone in Wan knows.',
        ] },
        { do: 'dialogue', place: 'wan', lines: [
          ['zhangxiu', 'He takes my city, and I kneel. He takes my uncle\'s widow, and I am to pour his wine?'],
          ['jiaxu', 'Do not shout, General. Ask him a small favour: leave to move your camps nearer his, for fear of deserters.'],
          ['jiaxu', 'And send Hu Che\'er to drink with the giant at his tent door. His halberds weigh eighty jin. Even that man must sleep.'],
          ['hucheer', 'Eighty jin? I have carried a calf across a river. I can carry two iron sticks out of a tent.'],
        ] },
        { do: 'dialogue', place: 'yushui', lines: [
          ['yujin', 'My lord, Zhang Xiu asks leave to move four camps inside our lines. He says his men are deserting.'],
          ['caoang', 'Father, the men have not seen you in six days. Let me walk the lines tonight in your place.'],
        ] },
        { do: 'choice', id: 'camps', place: 'yushui',
          prompt: 'Zhang Xiu asks to move his camps inside Cao Cao\'s lines.',
          options: [
            { label: 'Grant it', zh: '准', history: true, counsel: ['caocao', 'He kneels well enough. Let him camp where he likes. And I am not to be disturbed tonight.'],
              effects: [{ flag: 'camps_in' }, { annal: 'Cao Cao let Zhang Xiu move his camps inside the lines at the Yu river.' }] },
            { label: 'Keep him outside', zh: '拒', counsel: ['yujin', 'A surrendered army camps outside the ditch, my lord. That is not suspicion. That is the rule.'],
              effects: [{ flag: 'camps_out' }, { loyalty: ['yujin', 5] }, { annal: 'Cao Cao kept Zhang Xiu\'s camps outside the ditch. They came over it in the night all the same.' }] },
          ] },
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'The fourth watch. Hu Che\'er has matched Dian Wei cup for cup since dusk, and Dian Wei sleeps sitting up, as he always does.'],
          ['hucheer', 'Sleep, big man. I will look after these for you.'],
          ['narrator', 'Then drums, on every side at once, and fire in the horse lines.'],
          ['dianwei', 'My halberds. Where are my halberds?'],
          ['dianwei', 'No matter. Give me that man\'s sword. Wake my lord, get him to the river, and do not look back at this gate.'],
        ] },
        { do: 'relation', a: 'wei', b: 'zhangxiu', rel: 'hostile' },
        // most of the guard is asleep or drunk in the horse lines: Dian Wei has the few men at the tent door
        { do: 'losses', officer: 'dianwei', troops: 0.4 },
        { do: 'flag', set: 'raid_gate' },
        GATE_FIGHT,
      ],
    },
    // A story battle that was lost to a reload starts again with the week (the flags say where the night stood).
    { id: 'raid_gate_again', trigger: 'week', once: false, when: { flag: 'raid_gate' }, actions: [GATE_FIGHT] },
    { id: 'raid_river_again', trigger: 'week', once: false, when: { flag: 'raid_river' }, actions: [RIVER_FIGHT] },

    // 2. The gate. An endure battle: Dian Wei and the tent guard, with a borrowed sword (myPower), against Hu Che'er,
    // Lei Xu and Zhang Xian. `held.gen` is the share of the blows that reach Dian Wei himself (an escape takes 0.25).
    // The clock is shorter if Zhang Xiu's camps were kept outside the ditch.
    {
      id: 'gate_words', trigger: 'battle_start', when: { def: 'dianwei', att: 'hucheer', flag: 'raid_gate' },
      actions: [
        { do: 'dialogue', lines: [
          ['hucheer', 'There he stands, and no halberds. Lei Xu, the left. Zhang Xian, the right. A hundred gold to the man who brings him down!'],
          ['dianwei', 'Come, then. One at a time, or all together. The gate is this wide, and so am I.'],
        ] },
      ],
    },
    {
      id: 'gate_battle', trigger: 'battle_start', once: false, when: { def: 'dianwei', att: 'hucheer', flag: 'raid_gate', notFlag: 'camps_out' },
      actions: [
        { do: 'battle', endure: 95, hunt: true, time: 'night', weather: 'embers', place: 'camp', myPower: 0.85, loseFate: 'slain', title: 'Dian Wei Holds the Gate', titleZh: '典韋死戰',
          held: { gen: 0.42, zh: '死守', en: 'GATE HELD', zh1: '守', done: 'Gate held', line: 'Dian Wei holds the gate until Cao Cao is across the river.', log: 'Dian Wei held the gate of the Yu river camp against Hu Che\'er.', msg: '<b>Hold the gate.</b> Last until the clock runs out. The more strength Dian Wei keeps, the better his chance to live.' } },
      ],
    },
    {
      id: 'gate_battle_short', trigger: 'battle_start', once: false, when: { def: 'dianwei', att: 'hucheer', flag: 'raid_gate', notFlag: 'camps_in' },
      actions: [
        { do: 'battle', endure: 80, hunt: true, time: 'night', weather: 'embers', place: 'camp', myPower: 0.85, loseFate: 'slain', title: 'Dian Wei Holds the Gate', titleZh: '典韋死戰',
          held: { gen: 0.42, zh: '死守', en: 'GATE HELD', zh1: '守', done: 'Gate held', line: 'Dian Wei holds the gate until Cao Cao is across the river.', log: 'Dian Wei held the gate of the Yu river camp against Hu Che\'er.', msg: '<b>Hold the gate.</b> The camps are outside the ditch, so the clock is shorter. The more strength he keeps, the better.' } },
      ],
    },
    // He held, and kept his strength: the secret ending of the gate. Dian Wei lives.
    {
      id: 'gate_lives', trigger: 'battle_end', when: { def: 'dianwei', flag: 'raid_gate', escaped: true, hpGte: { dianwei: DIANWEI_HP } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'The horns at the river fall silent: Cao Cao is across. Dian Wei looks at the dead heaped before the gate, then at the dark behind him.'],
          ['dianwei', 'He is away. Then I am finished here. Stand aside, or do not. It is the same to me.'],
          ['narrator', 'He walks out through them with a broken sword and a dead man\'s shield. No one in Zhang Xiu\'s army cares to be next.'],
        ] },
        { do: 'effects', list: [{ flag: 'dianwei_lives' }, { remember: 'dianwei_lives' }, { deed: ['dianwei', 'Held the gate at the Yu river without his halberds, and walked away'] },
          { annal: 'Dian Wei held the gate at the Yu river, and lived. The histories say otherwise.' }] },
        ...TO_THE_RIVER,
      ],
    },
    // He held, as history says he did.
    {
      id: 'gate_dies', trigger: 'battle_end', when: { def: 'dianwei', flag: 'raid_gate', escaped: true, hpLt: { dianwei: DIANWEI_HP } },
      actions: [
        { do: 'status', officer: 'dianwei', status: 'dead' },
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'His sword breaks. He fights on with two dead men for clubs. No one will come within reach, so they shoot him from the dark.'],
          ['dianwei', 'No one passes this gate while my lord is behind it.'],
          ['narrator', 'He dies on his feet, braced against the gatepost. It is a long time before anyone dares to walk past him.'],
        ] },
        { do: 'effects', list: [{ deed: ['dianwei', 'Held the gate at the Yu river until his lord was away, and died standing'] },
          { annal: 'Dian Wei died at the gate of the Yu river camp. Cao Cao was already across.' }] },
        ...TO_THE_RIVER,
      ],
    },
    // He fell before the clock ran out: the riders are through, and the column is caught half awake.
    {
      id: 'gate_falls', trigger: 'battle_end', when: { def: 'dianwei', flag: 'raid_gate', escaped: false },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'Spears from the front, arrows from the dark. Dian Wei goes down in the gateway, and the gate goes with him.'],
          ['narrator', 'Zhang Xiu\'s riders pour through into a camp that is not yet awake.'],
        ] },
        { do: 'losses', officers: ['caocao', 'caoang', 'yujin'], troops: 0.75 },
        { do: 'effects', list: [{ deed: ['dianwei', 'Died at the gate of the Yu river camp'] }, { annal: 'Dian Wei fell at the gate of the Yu river camp, and Zhang Xiu\'s riders came through.' }] },
        ...TO_THE_RIVER,
      ],
    },

    // 3. ev_shadowrunner + ev_caoang: the river. An endure battle for Cao Cao himself, with Cao Ang and Yu Jin.
    {
      id: 'river_words', trigger: 'battle_start', when: { def: 'caocao', att: 'zhangxiu', flag: 'raid_river' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'The Yu river, black and fast. Behind Cao Cao the camp is burning. Ahead there is one ford, and Zhang Xiu knows where it is.'],
          ['zhangxiu', 'Cao Mengde! You took my city with a smile and my uncle\'s house with both hands. Leave the horse. You will not need it.'],
          ['caocao', 'I have been careless for ten days, General. I do not mean to make it eleven.'],
          ['jiaxu', 'Archers, mark the black horse. Shoot the horse, and the rider will keep.'],
          ['caoang', 'Father, ride for the ford. Yu Jin and I will keep the bank.'],
        ] },
      ],
    },
    {
      id: 'river_battle', trigger: 'battle_start', once: false, when: { def: 'caocao', att: 'zhangxiu', flag: 'raid_river' },
      actions: [
        { do: 'battle', endure: 70, hunt: true, time: 'night', weather: 'embers', place: 'river', loseFate: 'fled', title: 'Flight across the Yu River', titleZh: '淯水之難',
          held: { gen: 0.5, zh: '渡河', en: 'ACROSS THE RIVER', zh1: '渡', done: 'Across the river', line: 'Cao Cao is across the Yu river.', log: 'Cao Cao crossed the Yu river under Zhang Xiu\'s spears.', msg: '<b>Reach the far bank.</b> Hold out until the clock runs out. Every wound Cao Cao takes is paid for on the far side.' } },
      ],
    },
    {
      id: 'river_ang_lives', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', ...ANG_LIVES },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'In midstream an arrow takes Shadow Runner in the eye. The horse that outran its own shadow goes down in the Yu river.'],
          ['caoang', 'Take mine, Father. Do not argue. You can be angry with me on the far bank.'],
          ['narrator', 'Cao Ang runs at the stirrup with one hand on the saddle strap, and Yu Jin\'s shields close behind them. Both reach the bank.'],
        ] },
        { do: 'effects', list: [{ flag: 'ang_lives' }, { remember: 'ang_lives' }, { deed: ['caoang', 'Gave his horse to his father in the Yu river, and ran beside it'] },
          { annal: 'Cao Ang gave his father his horse in the Yu river, and came out of the water alive.' }] },
      ],
    },
    {
      id: 'river_ang_falls', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', ...ANG_FALLS },
      actions: [
        { do: 'status', officer: 'caoang', status: 'dead' },
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'In midstream an arrow takes Shadow Runner in the eye. The horse that outran its own shadow goes down in the Yu river.'],
          ['caoang', 'Take mine, Father. The army can lose a son. It cannot lose you. Ride!'],
          ['narrator', 'Cao Cao comes out of the river on his son\'s horse. Cao Ang turns to face the bank on foot, and the arrows find him there.'],
        ] },
        { do: 'effects', list: [{ deed: ['caoang', 'Gave his horse and his life to his father at the Yu river'] },
          { annal: 'Cao Ang gave his father his horse at the Yu river, and died on the bank.' }] },
      ],
    },
    // 4. ev_lament: Wuyin at dawn. Four tellings, by who came out of the night.
    {
      id: 'lament_both', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', status: { dianwei: 'dead' }, ...ANG_FALLS },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['narrator', 'Wuyin, at dawn. The survivors come in by tens. Cao Cao counts them himself, twice.'],
          ['yujin', 'Dian Wei held the gate until you were across, my lord. He is standing there still. They are afraid to take him down.'],
          ['caocao', 'I have lost my eldest son, and my brother\'s son with him. I find that I can bear it.'],
          ['caocao', 'It is Dian Wei I weep for. Let every man here see it, and know what his lord owes him.'],
          ['narrator', 'He says it for the army to hear. Those who stood nearest say he meant every word, and that it was not the whole of it.'],
        ] },
      ],
    },
    {
      id: 'lament_dianwei', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', status: { dianwei: 'dead' }, ...ANG_LIVES },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['narrator', 'Wuyin, at dawn. The survivors come in by tens. Cao Cao counts them himself, twice.'],
          ['yujin', 'Dian Wei held the gate until you were across, my lord. He is standing there still. They are afraid to take him down.'],
          ['caocao', 'My son is alive because he is quick. I am alive because one man would not move. I will not find another Dian Wei.'],
          ['caoang', 'He told the guard not to look back at the gate, Father. I looked back. I wish I had not.'],
          ['caocao', 'Let every man here see me weep, and know what his lord owes him.'],
        ] },
      ],
    },
    {
      id: 'lament_ang', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', status: { dianwei: 'active' }, ...ANG_FALLS },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['narrator', 'Wuyin, at dawn. Near noon a last man walks in from the south road, alone, with a broken sword and a stranger\'s shield.'],
          ['dianwei', 'My lord. I lost the halberds. And the young lord... I was at the wrong gate.'],
          ['caocao', 'You were at the gate I needed. My son chose his own. Sit down, old friend, before you fall down.'],
          ['narrator', 'Cao Cao does not weep until the camp is asleep. Dian Wei, at the tent door, pretends not to hear.'],
        ] },
      ],
    },
    {
      id: 'lament_none', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river', status: { dianwei: 'active' }, ...ANG_LIVES },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['narrator', 'Wuyin, at dawn. Near noon a last man walks in from the south road, alone, with a broken sword and a stranger\'s shield.'],
          ['dianwei', 'My lord. I lost the halberds.'],
          ['caocao', 'Ten days of wine. It cost me a horse, a camp and a thousand men, and it should have cost me the two of you.'],
          ['caoang', 'Then you have been let off lightly, Father.'],
          ['caocao', 'I have. I know it. Zhang Xiu will find that I learn quickly when I am ashamed.'],
        ] },
      ],
    },
    // The state of the board after the night (applied at once, whatever was said): the horse is dead, the camp is
    // Zhang Xiu's, and what is left of the column stands in Wuyin.
    {
      id: 'raid_aftermath', trigger: 'battle_end', when: { def: 'caocao', flag: 'raid_river' },
      actions: [
        { do: 'unflag', set: 'raid_river' },
        { do: 'flag', set: 'raid_over' },
        { do: 'item', item: 'shadowrunner', remove: true },
        { do: 'move', officers: ['caocao', 'caoang', 'yujin', 'dianwei'], city: 'wuyin' },
        { do: 'owner', city: 'yushui', faction: 'zhangxiu' },
        { do: 'move', officers: ['hucheer', 'zhangxian'], city: 'yushui' },
        { do: 'ai', faction: 'zhangxiu', rulerRides: true },
        { do: 'effects', list: [{ loyalty: ['xuchu', 5] }, { loyalty: ['yujin', 5] }, { loyalty: ['yuejin', 5] }, { loyalty: ['caoren', 5] }] },
        { do: 'objective', text: 'Hold Wuyin and Ye County while the army recovers. In week 5 the roads south open.' },
        { do: 'toast', text: 'Shadow Runner is dead, and the Yu river camp is Zhang Xiu\'s. His riders hold the roads south. Rest the army, and hold Wuyin and Ye.' },
        { do: 'toast', text: 'Cao Cao is in Wuyin, on the front line. If he is taken the chapter is lost: guard him well, or send him home to Xuchang.' },
      ],
    },
    // Week 5: the army is whole again, and the roads south are forced.
    {
      id: 'march_south', trigger: 'week', when: { week: 5, flag: 'raid_over' },
      actions: [
        { do: 'dialogue', place: 'xuchang', lines: [
          ['xunyu', 'The ranks are full again, my lord, and the granaries will carry a campaign to midsummer. Not past it.'],
          ['guojia', 'Zhang Xiu has ridden at our walls for a month and taken none of them. He is brave. He is also tired.'],
          ['caocao', 'Then we go back the way we came. This time nobody drinks until Wan is mine.'],
        ] },
        { do: 'flag', set: 'south_open' },
        { do: 'objective', text: 'The roads south are open. Take Wan, then Rang, before the end of week 20.' },
      ],
    },

    // Week 2: the pursuit. Zhang Xiu's lancers follow the beaten column to Wuyin (as in 197, when Cao Cao turned
    // at Wuyin and drove them off). One scripted attack, so the weeks behind the barred roads are not idle.
    {
      id: 'pursuit', trigger: 'week', when: { week: 2, flag: 'raid_over', owner: { wuyin: 'player' }, status: { zhangxian: 'active' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['zhangxiu', 'He is at Wuyin with half an army and no horse. Zhang Xian, take the lancers and finish it before he reaches Xuchang.'],
          ['jiaxu', 'A beaten army that has stopped running is not the same animal, General. But go, if you must. I will keep the gate.'],
        ] },
        { do: 'march', officer: 'zhangxian', dest: 'wuyin' },
        { do: 'toast', text: 'Zhang Xian\'s lancers are riding for Wuyin. Choose who holds the wall.' },
      ],
    },

    // Xu Chu hears, at Ye.
    {
      id: 'xuchu_hears', trigger: 'week', when: { week: 2, flag: 'raid_over', status: { dianwei: 'dead', xuchu: 'active' } },
      actions: [
        { do: 'dialogue', place: 'yexian', lines: [
          ['messenger', 'He held the gate alone, General, with a sword he took from a dead man. They say he is standing there still.'],
          ['xuchu', 'Dian Wei? No. He owes me a second fight. He said tomorrow, and then tomorrow again.'],
          ['xuchu', 'Mmh. Then somebody has to stand at my lord\'s tent now. I am not as good as him. I am hungrier, though.'],
        ] },
      ],
    },

    // 5. ev_yujin: the Qingzhou troops (week 3), and what Cao Cao makes of the accusation.
    {
      id: 'yujin_accused', trigger: 'week', when: { week: 3, flag: 'raid_over', status: { yujin: 'active' } },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['narrator', 'In the rout, the Qingzhou troops, old Yellow Turbans whom Cao Cao took into his army, fall to robbing the villages on the road.'],
          ['narrator', 'Yu Jin turns his column on them and cuts down the worst. The rest run to Cao Cao and swear that Yu Jin has mutinied.'],
          ['messenger', 'My lord, Yu Jin is outside with his whole division. He has not come in to answer the charge. He is digging a ditch.'],
        ] },
        { do: 'choice', kind: 'reaction', place: 'wuyin',
          prompt: 'Yu Jin is accused of mutiny, and he is building a camp instead of answering. What does Cao Cao do?',
          options: [
            { label: 'Wait for him', zh: '待', history: true, counsel: ['guojia', 'A man who meant to rebel would not spend the daylight on a ditch, my lord. Let him finish it.'],
              effects: [{ flag: 'yujin_trusted' }, { loyalty: ['yujin', 10] }, { annal: 'Cao Cao waited for Yu Jin to finish his camp before he heard the charge against him.' }] },
            { label: 'Summon him now', zh: '召', counsel: ['caocao', 'A general answers when his lord calls. Bring him in, ditch or no ditch.'],
              effects: [{ flag: 'yujin_summoned' }, { loyalty: ['yujin', -5] }, { rep: { dread: 2 } }, { annal: 'Cao Cao called Yu Jin away from his half-built camp to answer a charge of mutiny.' }] },
          ] },
      ],
    },
    {
      id: 'yujin_report', trigger: 'week', when: { week: 4, flag: 'yujin_trusted', status: { yujin: 'active' } },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['yujin', 'The enemy was behind us, my lord. An explanation could wait. A ditch could not.'],
          ['caocao', 'At the Yu river I was careless, and you were not. You kept your ranks in a rout and built a wall under slander.'],
          ['caocao', 'The famous generals of old could do no more. Wuyin has a proper camp now, and you have a marquis\'s seal.'],
        ] },
        { do: 'fort', city: 'wuyin', add: 1 },
        { do: 'level', officer: 'yujin', add: 1 },
        { do: 'effects', list: [{ deed: ['yujin', 'Kept his ranks in the rout from the Yu river, and built his camp before he answered a slander'] }] },
        { do: 'toast', text: 'Yu Jin\'s camp stands: Wuyin\'s walls +1, and Yu Jin gains a level.' },
      ],
    },
    {
      id: 'yujin_called', trigger: 'week', when: { week: 4, flag: 'yujin_summoned', status: { yujin: 'active' } },
      actions: [
        { do: 'dialogue', place: 'wuyin', lines: [
          ['yujin', 'I came as I was ordered, my lord. The ditch is half dug. If Zhang Xiu\'s riders come tonight, they will find it easy to cross.'],
          ['caocao', 'The charge was false. I see that now. Go back to your ditch, General. I should have let you finish it.'],
        ] },
      ],
    },

    // The plum grove that was not there (望梅止渴): the first march south after the army has rested.
    {
      id: 'plum_thirst', trigger: 'march', when: { player: true, flag: 'south_open' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'The spring rains have failed. The road south is white dust, the wells along it are dry, and men fall out of the column.'],
          ['caocao', 'Listen, all of you! Beyond that ridge there is a grove of plum trees, heavy with fruit. Sour enough to twist your face!'],
          ['narrator', 'Every mouth in the army waters at once. They march on the thought of plums, and reach water before nightfall.'],
          ['guojia', 'There is no grove beyond that ridge, my lord.'],
          ['caocao', 'No. But there is a river beyond the next one, and now they will reach it.'],
        ] },
        { do: 'orders', add: 1 },
        { do: 'effects', list: [{ annal: 'On the dry road to Wan, Cao Cao promised his army a plum grove. There was none. They marched anyway.' }] },
        { do: 'toast', text: 'Quenching thirst with plums: the army marches on its own spit. One more order this week.' },
      ],
    },

    // The hair for the head (割髮代首): the wheat is ripe, and the law is his own.
    {
      id: 'wheat_law', trigger: 'week', when: { week: 6, flag: 'south_open' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'The wheat is ripe along the road, and the farmers have fled. Cao Cao gives an order: any man who tramples the grain dies.'],
          ['farmer', 'They walk their horses round the edge of the field, Excellency. In sixty years I never saw soldiers do that.'],
          ['narrator', 'A dove bursts out of the wheat. Cao Cao\'s horse shies, and plunges through the standing grain.'],
          ['caocao', 'The law is mine, and I have broken it. Master of Records, what is the sentence?'],
          ['xunyu', 'The Spring and Autumn Annals do not apply the law to the highest, my lord. And an army cannot be led by a dead man.'],
        ] },
        { do: 'choice', kind: 'reaction',
          prompt: 'Cao Cao\'s own horse has trampled the wheat. The sentence he set is death. How does he answer his own law?',
          options: [
            { label: 'Cut the hair', zh: '割', history: true, counsel: ['caocao', 'Then let my hair stand for my head. Cut it, and show it to every company. The law has no favourites.'],
              effects: [{ flag: 'hair_cut' }, { rep: { virtue: 3 } }, { loyalty: ['yujin', 5] }, { annal: 'Cao Cao\'s horse trampled the wheat. He cut off his hair in place of his head, and the army trembled.' }] },
            { label: 'Pay for the field', zh: '償', counsel: ['guojia', 'Pay the old man three times the harvest, my lord, and ride on. A lord who shames himself twice in a season is believed less.'],
              effects: [{ flag: 'field_paid' }, { rep: { virtue: 1 } }, { annal: 'Cao Cao\'s horse trampled the wheat. He paid the farmer in silver, and said nothing of the law.' }] },
          ] },
      ],
    },
    {
      id: 'wheat_gift', trigger: 'week', when: { week: 7, flag: 'hair_cut' },
      actions: [
        { do: 'dialogue', lines: [
          ['farmer', 'The villages heard about the hair, Excellency. We have brought what we hid from Zhang Xiu\'s riders. It is not much. It is yours.'],
        ] },
        { do: 'supply', food: 50 },
        { do: 'toast', text: 'The villages along the road bring out their hidden grain: +50 food.' },
      ],
    },
    {
      id: 'wheat_paid', trigger: 'week', when: { week: 7, flag: 'field_paid' },
      actions: [
        { do: 'supply', gold: -25 },
        { do: 'toast', text: 'The trampled field is paid for three times over: 25 gold.' },
      ],
    },

    // The camp, taken back.
    {
      id: 'camp_retaken_gone', trigger: 'capture', when: { city: 'yushui', to: 'player', flag: 'raid_over', status: { dianwei: 'dead' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'The camp at the Yu river is ash and trampled reeds. The gatepost still stands. No one from Wan has dared to pull it down.'],
          ['xiahoudun', 'Leave the post where it is. Any man who wants to know what a guard is can come here and look at it.'],
        ] },
      ],
    },
    {
      id: 'camp_retaken', trigger: 'capture', when: { city: 'yushui', to: 'player', flag: 'raid_over', status: { dianwei: 'active' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'The camp at the Yu river is ash and trampled reeds. The gatepost still stands.'],
          ['dianwei', 'This is the place. I should like to meet the man who took my halberds, my lord. I have thought about him a good deal.'],
        ] },
      ],
    },

    // The road to Wan: how to go in. The answer shapes the first battle at its walls (events wan_ruse, wan_storm).
    {
      id: 'wan_plan', trigger: 'march', when: { player: true, through: 'wan', flag: 'south_open', owner: { wan: 'zhangxiu' } },
      actions: [
        { do: 'dialogue', place: 'wan', lines: [
          ['narrator', 'Cao Cao rides round the walls of Wan for three days. The south-east corner is old brick, newly patched. The north-west is sound.'],
          ['caocao', 'Pile the firewood at the north-west, loudly, where he can watch us do it. We go over the south-east in the dark.'],
          ['xunyu', 'Jia Xu is inside those walls, my lord. He has watched you ride round them for three days as well.'],
        ] },
        { do: 'choice', id: 'wan_plan', place: 'wan',
          prompt: 'How does the army go in at Wan?',
          options: [
            { label: 'Feint north-west', zh: '詐', history: true, counsel: ['caocao', 'Make a noise in the west and strike in the east. It is in every book. That is why it works.'],
              effects: [{ flag: 'wan_feint' }, { annal: 'At Wan, Cao Cao feinted at the north-west and went in over the south-east wall by night.' }] },
            { label: 'Storm by day', zh: '攻', counsel: ['xiahoudun', 'No more clever doors, my lord. Give me ladders, daylight, and a gate I can see.'],
              effects: [{ flag: 'wan_storm' }, { loyalty: ['xiahoudun', 5] }, { annal: 'At Wan, Cao Cao sent the ladders up in daylight, at the gate.' }] },
          ] },
      ],
    },
    // The feint: Jia Xu has read it (將計就計). A night battle against rested men; winning it shakes the wall.
    {
      id: 'wan_ruse', trigger: 'battle_start', when: { city: 'wan', kind: 'siege', player: true, flag: 'wan_feint', owner: { wan: 'zhangxiu' }, status: { jiaxu: 'active' } },
      actions: [
        { do: 'flag', set: 'ruse_sprung' },
        { do: 'dialogue', place: 'wan', lines: [
          ['jiaxu', 'He piles his firewood at the north-west and looks at the south-east. Feed our best men now, and let them sleep under that wall.'],
          ['zhangxiu', 'And the north-west?'],
          ['jiaxu', 'Dress the townsfolk as soldiers and let them shout. He will go where he means to go. We shall be there first.'],
          ['narrator', 'The ladders go up the south-east wall in silence. The top of it is very quiet. Then the torches come up all at once.'],
        ] },
        { do: 'battle', time: 'night', place: 'walls', foePower: 1.15, title: 'Jia Xu Turns the Ruse', titleZh: '將計就計',
          note: '<b>Jia Xu turns the ruse.</b> The defenders were waiting, rested and fed. They fight harder tonight.' },
      ],
    },
    {
      id: 'wan_ruse_won', trigger: 'battle_end', when: { city: 'wan', winnerSide: 'player', flag: 'ruse_sprung', notFlag: 'ruse_done' },
      actions: [
        { do: 'flag', set: 'ruse_done' },
        { do: 'dialogue', place: 'wan', lines: [
          ['jiaxu', 'He walked into the trap and broke it. Hm. I counted his men. I did not count how angry they were.'],
        ] },
        { do: 'fort', city: 'wan', add: -1 },
        { do: 'toast', text: 'The ambush at the south-east wall is broken, and the patched brick with it: Wan\'s walls −1.' },
      ],
    },
    {
      id: 'wan_ruse_lost', trigger: 'battle_end', when: { city: 'wan', winnerSide: 'zhangxiu', flag: 'ruse_sprung', notFlag: 'ruse_done' },
      actions: [
        { do: 'flag', set: 'ruse_done' },
        { do: 'dialogue', place: 'wan', lines: [
          ['zhangxiu', 'They run! Wenhe, give me the riders. I will chase him to Xuchang.'],
          ['jiaxu', 'Chase him and you will lose, General. He commands the rear himself. Wait until he thinks he has got away. Then go.'],
        ] },
      ],
    },
    {
      id: 'wan_storm', trigger: 'battle_start', when: { city: 'wan', kind: 'siege', player: true, flag: 'wan_storm', owner: { wan: 'zhangxiu' }, status: { jiaxu: 'active' } },
      actions: [
        { do: 'dialogue', place: 'wan', lines: [
          ['jiaxu', 'Ladders at the gate, in daylight. No feint at all. Someone in that army has stopped him being clever.'],
          ['jiaxu', 'A pity. I had the south-east wall ready for him. Man the gate, General. Today it is only work.'],
        ] },
      ],
    },

    // Boss: the Spear King of the North. The scene plays once; the second wind is his in every battle.
    {
      id: 'spear_king', trigger: 'battle_start', when: { officer: 'zhangxiu', player: true, flag: 'raid_over' },
      actions: [
        { do: 'dialogue', lines: [
          ['zhangxiu', 'I knelt to you, Cao Mengde. I gave you a city without a siege. And you made a servant of my uncle\'s widow.'],
          ['zhangxiu', 'Say I was wrong to draw this spear. Say it in front of your own men, if you can.'],
          ['caocao', 'You were not wrong, General. You were late, that is all, and I mean to be later still.'],
        ] },
      ],
    },
    {
      id: 'spear_king_battle', trigger: 'battle_start', once: false, when: { officer: 'zhangxiu', player: true, flag: 'raid_over' },
      actions: [
        { do: 'battle', boss: SPEAR_KING, title: 'Spear King of the North', titleZh: '北地槍王',
          note: '<b>Spear King of the North.</b> Half beaten, Zhang Xiu rallies, heals and strikes harder for a time. Keep some strength back.' },
      ],
    },

    // Duel: the Thief of Halberds. Dian Wei if he lives, Xu Chu if he does not.
    {
      id: 'thief_dianwei', trigger: 'battle_start', when: { officer: 'hucheer', player: true, flag: 'raid_over', notFlag: 'thief_met', status: { dianwei: 'active' } },
      actions: [
        { do: 'flag', set: 'thief_met' },
        { do: 'dialogue', lines: [
          ['hucheer', 'You! They told me you were dead at the gate. I have your halberds on my saddle. Fine iron. Heavy.'],
          ['dianwei', 'I know what they weigh. Put them down, and stand where you stood that night. I am awake now.'],
        ] },
        { do: 'battle', duel: true, left: 'dianwei', fate: 'captured', title: 'The Thief of Halberds', titleZh: '盜戟之賊', music: 'duel' },
      ],
    },
    {
      id: 'thief_xuchu', trigger: 'battle_start', when: { officer: 'hucheer', player: true, flag: 'raid_over', notFlag: 'thief_met', status: { dianwei: 'dead', xuchu: 'active' } },
      actions: [
        { do: 'flag', set: 'thief_met' },
        { do: 'dialogue', lines: [
          ['hucheer', 'Another big one? Cao Cao breeds them. I took the last one\'s halberds while he slept. What have you got worth taking?'],
          ['xuchu', 'Mmh. You are the one who drank with him. He would have killed you himself. Now I have to do it for him.'],
        ] },
        { do: 'battle', duel: true, left: 'xuchu', fate: 'captured', title: 'The Thief of Halberds', titleZh: '盜戟之賊', music: 'duel' },
      ],
    },
    {
      id: 'halberds_home', trigger: 'battle_end', when: { loser: 'hucheer', winnerSide: 'player', flag: 'thief_met', status: { dianwei: 'active' } },
      actions: [
        { do: 'item', item: 'twinhalberds', to: 'dianwei' },
        { do: 'dialogue', lines: [
          ['dianwei', 'Eighty jin. They feel lighter than I remember. Tell my lord his gate has its halberds back.'],
        ] },
        { do: 'effects', list: [{ deed: ['dianwei', 'Took his halberds back from Hu Che\'er with his own hands'] }] },
        { do: 'toast', text: 'Treasure won back: Twin Iron Halberds, in Dian Wei\'s hands again.' },
      ],
    },
    {
      id: 'halberds_kept', trigger: 'battle_end', when: { loser: 'hucheer', winnerSide: 'player', flag: 'thief_met', status: { dianwei: 'dead' } },
      actions: [
        { do: 'item', item: 'twinhalberds' },
        { do: 'dialogue', lines: [
          ['xuchu', 'Mmh. Heavy. I could use them. I will not. Put them by my lord\'s tent door, where he stood.'],
        ] },
        { do: 'effects', list: [{ deed: ['xuchu', 'Won back Dian Wei\'s halberds from the man who stole them'] }] },
        { do: 'toast', text: 'Treasure won back: Twin Iron Halberds. They are in the treasury, for whoever is fit to carry them.' },
      ],
    },

    // 7. Wan falls: Zhang Xiu burns the bridges on the roads to Rang, and Liu Biao sends Wen Pin north (ev_liubiao_relief).
    // The bridges take the engineers one to two weeks (two week turns), so Wan has to be held before Rang can be reached.
    {
      id: 'relief_wan', trigger: 'capture', when: { city: 'wan', to: 'player', notFlag: 'relief_sent' },
      actions: [
        { do: 'flag', set: 'relief_sent' },
        { do: 'dialogue', place: 'rang', lines: [
          ['narrator', 'Wan has fallen. Zhang Xiu\'s riders go south-west over the Tuan river to Rang, and the bridges burn behind the last of them.'],
          ['jiaxu', 'He must build two bridges before he can reach us, General, and he cannot build them and watch his back at once.'],
          ['zhangxiu', 'Then write to Xiangyang. Tell Liu Jingsheng that if Rang falls, there is nothing between Cao Cao and his own gate.'],
        ] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['kuaiyue', 'Cao Cao has Wan, Governor. If Zhang Xiu falls, the next wall he looks at is ours.'],
          ['liubiao', 'I asked heaven for one quiet year. Very well. Send Wen Pin north, and tell him to come back.'],
          ['wenpin', 'I will bring the army back, Governor. Whether I bring Wan back with it is for Cao Cao to say.'],
        ] },
        { do: 'ai', faction: 'liubiao', aggression: 0.6 },
        { do: 'march', officer: 'wenpin', dest: 'wan' },
        { do: 'march', officer: 'dengji', dest: 'wan' },
        { do: 'objective', text: 'Hold Wan while the engineers bridge the Tuan river: the season waits for them. Then take Rang.', hold: ['wan'] },
        { do: 'toast', text: 'The bridges to Rang are burnt: two weeks to mend, and the season waits for them. Liu Biao sends Wen Pin for Wan: keep a garrison there.' },
      ],
    },
    // Boss: Wen Pin, the shield of Jing, a man of Wan himself. The scene plays once; the iron ranks are his in every battle.
    {
      id: 'jing_shield', trigger: 'battle_start', when: { officer: 'wenpin', player: true, flag: 'relief_sent' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'The army of Jing comes up the south road in good order, shields locked, in no hurry at all.'],
          ['wenpin', 'I am Wen Pin, and I was born in Wan. It was my city before it was Zhang Xiu\'s, and long before it was Cao Cao\'s.'],
          ['wenpin', 'I am not here to chase anyone. I am here to stand where I am put. Come and move me.'],
        ] },
      ],
    },
    {
      id: 'jing_shield_battle', trigger: 'battle_start', once: false, when: { officer: 'wenpin', player: true, flag: 'relief_sent' },
      actions: [
        { do: 'battle', boss: JING_SHIELD, title: 'The Shield of Jing', titleZh: '荊州之盾',
          note: '<b>The Shield of Jing.</b> Half beaten, Wen Pin closes his ranks, heals and takes far less harm for a time. Save your Musou for it.' },
      ],
    },
    {
      id: 'bridges_begun', trigger: 'week', when: { flag: 'relief_sent', notFlag: 'bridges_half' },
      actions: [
        { do: 'flag', set: 'bridges_half' },
        { do: 'dialogue', place: 'wan', lines: [
          ['caoren', 'The piles are in on the near bank, my lord. Zhang Xiu\'s archers shoot at the carpenters from the far one.'],
          ['caocao', 'Then give the carpenters shields, Zixiao, and double their rice. I want to walk across that river, not look at it.'],
        ] },
        { do: 'toast', text: 'The engineers are bridging the Tuan river. The roads to Rang open next week.' },
      ],
    },
    {
      id: 'bridges_done', trigger: 'week', when: { flag: 'bridges_half', notFlag: 'rang_open' },
      actions: [
        { do: 'flag', set: 'rang_open' },
        { do: 'dialogue', place: 'rang', lines: [
          ['narrator', 'The bridges stand. On the far bank is Rang, the last wall Zhang Xiu owns, and every man he has left is on it.'],
          ['zhangxiu', 'No more rivers, Wenhe. No more uncle\'s city to give away. Here I stand or here I end.'],
          ['jiaxu', 'Stand, then, General. I have a horse saddled all the same. One of us should think about the day after.'],
        ] },
        { do: 'objective', text: 'The bridges stand. Take Rang before the season ends.' },
        { do: 'toast', text: 'The Tuan river is bridged: the roads to Rang are open. At least three weeks are left to take it.' },
      ],
    },

    // 8. ev_end: Zhang Xiu rides south, and the altar at the Yu river. The choice sets the flag the win waits for.
    {
      id: 'xiu_rides_south', trigger: 'capture', when: { to: 'player', owner: { wan: 'player', rang: 'player' } },
      actions: [
        // whatever the last battle did with them, the two are gone before the court can sit
        { do: 'status', officer: 'zhangxiu', status: 'reserve' },
        { do: 'status', officer: 'jiaxu', status: 'reserve' },
        { do: 'dialogue', place: 'xinye', lines: [
          ['narrator', 'Wan and Rang are taken. Zhang Xiu rides south with what is left of his uncle\'s riders, to Liu Biao.'],
          ['zhangxiu', 'Jing province will have me, Wenhe? After all this?'],
          ['jiaxu', 'Liu Jingsheng will feed you and never trust you, General. It is a place to wait. It is not a place to stay.'],
          ['jiaxu', 'One day Yuan Shao will send for you, and so will Cao Cao. On that day, ask me which of them needs you more.'],
        ] },
      ],
    },
    {
      id: 'altar_gone', trigger: 'capture', when: { to: 'player', owner: { wan: 'player', rang: 'player' }, status: { dianwei: 'dead' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'Cao Cao rides back to the Yu river. He has an altar built where the camp gate stood, and pours the wine himself.'],
          ['caocao', 'Many died here for my ten days of wine. It is Dian Wei I see when I close my eyes. Drink, old friend. I am sober now.'],
        ] },
      ],
    },
    {
      id: 'altar_guard', trigger: 'capture', when: { to: 'player', owner: { wan: 'player', rang: 'player' }, status: { dianwei: 'active' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'Cao Cao rides back to the Yu river. He has an altar built where the camp gate stood, and pours wine for the men who did not cross.'],
          ['dianwei', 'I will stand here while you pour, my lord. It is the same gate.'],
          ['caocao', 'It is. This time I am on the right side of it, and awake.'],
        ] },
      ],
    },
    {
      id: 'yu_altar', trigger: 'capture', when: { to: 'player', owner: { wan: 'player', rang: 'player' } },
      actions: [
        { do: 'dialogue', place: 'yushui', lines: [
          ['narrator', 'A letter lies on the altar, unsigned, in a hand that wastes no ink.'],
          ['narrator', '"The General acted for his house. I acted for the General. When the north wind rises, remember who nearly beat you."'],
        ] },
        ALTAR_CHOICE,
        { do: 'dialogue', place: 'xuchang', lines: [
          ['xunyu', 'Zhang Xiu is gone to Jing, and Wan is ours. Now the east, my lord. Lu Bu has taken Xu from Liu Bei.'],
          ['caocao', 'A wolf in Xu, and a guest who has lost his house. Write to Liu Xuande, Wenruo. Tell him I have room at my table.'],
        ] },
      ],
    },
    { id: 'yu_altar_again', trigger: 'week', once: false, when: { owner: { wan: 'player', rang: 'player' }, notFlag: 'altar_done' }, actions: [ALTAR_CHOICE] },

    // Items obtainable: the sword kept at the hegemon's side waits in the armoury of the new capital.
    {
      id: 'find_yitian', trigger: 'search', when: { city: 'xuchang', owner: { xuchang: 'player' } },
      actions: [{ do: 'item', item: 'yitian' }, { do: 'toast', text: 'Treasure found in the armoury at Xuchang: Yitian Sword.' }],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_xuchu_watch', trigger: 'week', when: { flag: 'raid_over', weekGte: 3, status: { dianwei: 'dead' } },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'],
          effects: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Took Dian Wei\'s watch at his lord\'s tent door'] }], lines: [
          ['narrator', 'Night. There is a new shape at the door of Cao Cao\'s tent. It is the wrong shape, and both men know it.'],
          ['caocao', 'You do not have to stand there, Zhongkang. I have guards.'],
          ['xuchu', 'You had guards at the river too, my lord. Mmh. I do not say it to hurt.'],
          ['caocao', 'He never sat down. All those years, and I never once saw him sit while I was awake.'],
          ['xuchu', 'Then I will not sit either. But I will eat standing. He would allow that.'],
        ] },
      ],
    },
    {
      id: 'night_two_guards', trigger: 'week', when: { flag: 'raid_over', weekGte: 3, status: { dianwei: 'active' } },
      actions: [
        { do: 'nighttalk', pair: ['dianwei', 'xuchu'],
          effects: [{ bond: ['dianwei', 'xuchu', 'friend'] }, { deed: ['xuchu', 'Asked to be woken next time'] }], lines: [
          ['narrator', 'Night. Dian Wei sits against the tent post with both arms bound in linen. He is still watching the dark.'],
          ['xuchu', 'They say you fought with a dead man\'s sword.'],
          ['dianwei', 'I had no halberds. A man uses what is near.'],
          ['xuchu', 'Mmh. Next time, wake me. I am near. I am heavier than a sword, and I hit back.'],
          ['dianwei', 'Next time I will not drink with strangers. But yes. I will wake you.'],
        ] },
      ],
    },
    {
      id: 'night_lady_ding', trigger: 'week', when: { flag: 'raid_over', weekGte: 6, status: { caoang: 'dead' } },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xunyu'], effects: [{ loyalty: ['xunyu', 5] }], lines: [
          ['narrator', 'Night. A letter from Xuchang lies open on the table. The Lady Ding, who raised Cao Ang as her own, has gone home to her father.'],
          ['caocao', 'She wrote one line, Wenruo. "You killed my son, and you do not even think of him."'],
          ['xunyu', 'Do you think of him, my lord?'],
          ['caocao', 'Each time I mount a horse. I told the army I wept for Dian Wei. It was true. It was also easier to say.'],
          ['xunyu', 'Then go to her and say the harder thing. Not as the Excellency of Works. As his father.'],
          ['caocao', 'I will go. She will not turn from her loom, and she will be right.'],
        ] },
      ],
    },
    {
      id: 'night_father_son', trigger: 'week', when: { flag: 'raid_over', weekGte: 5, status: { caoang: 'active' } },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'caoang'], effects: [{ loyalty: ['caoang', 5] }, { deed: ['caoang', 'Did not ask his father first'] }], lines: [
          ['narrator', 'Night. Cao Ang is mending a saddle strap that does not need mending.'],
          ['caocao', 'You gave me your horse in a river full of arrows. Who taught you that?'],
          ['caoang', 'You did, Father. You told me an army can replace a captain. It cannot replace its head.'],
          ['caocao', 'I was speaking of other men\'s sons when I said it.'],
          ['caoang', 'I know. That is why I did not ask you first.'],
        ] },
      ],
    },
    {
      id: 'night_guojia_hand', trigger: 'week', when: { flag: 'raid_over', weekGte: 7 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'guojia'], effects: [{ loyalty: ['guojia', 5] }], lines: [
          ['narrator', 'Night. Guo Jia has drawn the walls of Wan in spilled wine on the table, and is frowning at them.'],
          ['guojia', 'Zhang Xiu is a spear. Someone else is the hand. I should like to meet the hand.'],
          ['caocao', 'Jia Wenhe. He served Dong Zhuo, then Li Jue, then Zhang Xiu. Every master fell. He never did.'],
          ['guojia', 'Then he is not loyal to masters. He is loyal to staying alive. That is a thing you can bargain with, my lord.'],
          ['caocao', 'You want me to forgive the man who planned that night, Fengxiao.'],
          ['guojia', 'I want him planning nights for us. Forgiving him is only the price.'],
        ] },
      ],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    zhangxiu: {
      style: 'proud',
      start: ['Riders of Xiliang! Show them what my uncle left me!', 'I knelt once. Never again.'],
      idle: ['Is this the army that feasted in my city?', 'Hold the line. Jia Xu says they tire before we do.'],
      duelStart: ['Zhang Xiu of Wuwei. My spear has a name, {foe}. You will not live to learn it.'],
      duelWin: ['Go back and tell Cao Cao what a surrender costs.'],
      duelHit: ['A scratch. The north breeds harder men than you.'],
      musou: ['Hundred Birds Bow to the Phoenix!'],
      vs: {
        caocao: { duelStart: ['Cao Mengde. My aunt sends no greeting.'], duelWin: ['For my uncle\'s house.'] },
        dianwei: { duelStart: ['The gate guard. You cost me a whole night. I have not forgotten.'] },
        caoang: { duelStart: ['The son. You should have kept your horse, boy.'] },
      },
    },
    jiaxu: {
      style: 'wise',
      start: ['Let them come to the wall they have chosen. I chose it for them.'],
      idle: ['He will do the clever thing. Clever men always do.', 'Do not chase. Wait. Then chase.'],
      duelStart: ['You have come a long way to fight an old clerk, {foe}.'],
      duelWin: ['I have outlived four masters. You were not going to be the one.'],
      musou: ['Night Raid at Wancheng!'],
      vs: { caocao: { duelStart: ['Lord Cao. I am told you hold no grudge against a man who serves his master well.'] }, guojia: { duelStart: ['You are the young one who sees through walls. Good. I was growing bored.'] } },
    },
    hucheer: {
      style: 'fierce',
      start: ['Ha! Which of you has something worth stealing?'],
      idle: ['I carry five hundred jin and walk seven hundred li a day. Keep up!'],
      duelStart: ['Hu Che\'er! I took a giant\'s halberds. I will take your head too, {foe}.'],
      duelWin: ['Lighter than the halberds.'],
      duelHit: ['Ow! You hit like the big one.'],
      vs: {
        dianwei: { duelStart: ['You were asleep the last time we met. I liked you better that way.'], duelHit: ['Not the face! I only took what was lying about!'] },
        xuchu: { duelStart: ['You are as big as the dead one. Do you sleep as well as he did?'] },
      },
    },
    dianwei: {
      style: 'fierce',
      start: ['None will reach my lord!', 'This gate is shut.'],
      idle: ['Stay back from Lord Cao!', 'Next. Who is next?'],
      duelStart: ['Dian Wei of Chenliu. Come and try my lord\'s guard, {foe}.'],
      duelWin: ['Go back and tell them who stands at the gate.'],
      musou: ['No one passes this gate!'],
      vs: { hucheer: { duelStart: ['You poured the wine. I remember your face.'], duelWin: ['Mine. Give them here.'] }, zhangxiu: { duelStart: ['You sent a thief first. Now come yourself.'] } },
    },
    xuchu: {
      style: 'fierce',
      start: ['Mmh! Time to fight!', 'Fight first. Eat after.'],
      idle: ['Is that all of them? I am still hungry.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      musou: ['The Mad Tiger! Out of my way!'],
      vs: { hucheer: { duelStart: ['You drank with Dian Wei. Now drink with me.'], duelWin: ['That was for the gate.'] } },
    },
    caoang: {
      style: 'steady',
      start: ['Hold the bank! My father is behind us!', 'Stand with me. We do not break tonight.'],
      idle: ['I am Cao Mengde\'s son. I will not be the one who runs.'],
      duelStart: ['Cao Ang, eldest son of Cao Cao. You will go no further, {foe}.'],
      duelWin: ['Tell my father I held.'],
      vs: { zhangxiu: { duelStart: ['You knelt to my father, General. I watched you do it.'] } },
    },
    guojia: {
      style: 'wise',
      start: ['Ten reasons we win, my lord. I will name them after.'],
      idle: ['They are braver than they are patient. Wait for it.'],
      duelStart: ['I am ill and I dislike exercise, {foe}. Let us be quick.'],
      vs: { jiaxu: { duelStart: ['The hand behind the spear. I have wanted to meet you.'] } },
    },
    yujin: {
      style: 'steady',
      start: ['Keep your ranks. The first man who breaks answers to me.'],
      idle: ['Dress the line. A rout begins with one step back.'],
      duelStart: ['Yu Jin. I keep my lord\'s law, {foe}. You have broken it.'],
    },
    wenpin: {
      style: 'steady',
      start: ['Jing does not want this war. Jing will finish it all the same.'],
      idle: ['Hold. We came to cut a road, not to die on it.'],
      duelStart: ['Wen Pin of Wan. This was my home before it was your prize, {foe}.'],
      vs: { caocao: { duelStart: ['Lord Cao. You are a long way from your grain carts.'] } },
    },
    zhangxian: {
      start: ['Xiliang lancers, with me! They are still rubbing their eyes!'],
      duelStart: ['Zhang Xian rides for the Spear King. Out of the saddle, {foe}!'],
    },
    leixu: {
      start: ['Drums on every side! Let them count us wrong!'],
      duelStart: ['Lei Xu. You will not see the ford tonight, {foe}.'],
    },
  },
};
