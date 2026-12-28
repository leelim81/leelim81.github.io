// Chronicle, Wu path, Chapter 7: "White-Robed Crossing" (219 AD, autumn and winter).
// Guan Yu will not have a boy from Wu for his daughter, and goes north to Fan with every man he can find. Lü Meng falls ill of
// a line of beacon towers. A young man nobody has heard of prescribes a letter. Soldiers cross the river in the
// white robes of merchants; two gates open from the inside; a man is put to death for a straw hat. Guan Yu turns
// for home, and home calls to his soldiers by name from the hills. Maicheng, the rope at Linju, and a feast at which
// the guest of honour puts down his cup.
//
// Flags: ill (Lü Meng has gone home) · letter_sent · robes_go / ships_go · towers_over (the river is open) ·
// alarm (a beacon was lit) · gongan_over · jing_open / jing_shut · law_over · guan_turns · coming_home ·
// melting (his army is walking home) · voices_over · maicheng_shut · rope_fight · guan_taken · jing_won.
import { CAST, TREASURE, who } from '../cast.js';

const SHU = { armor: '#2f7a4a', trim: '#c9b45a', cloth: '#1f4a30', plume: '#8fe0a0' };
const WU = { armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16', plume: '#ff9a8a' };
const JING_ARMY = ['guanyu', 'guanping', 'zhoucang', 'liaohua'];

// 1. The last tower: merchants with swords under their robes, and one captain who is awake.
const TOWER_FIGHT = { do: 'fight', att: 'lumeng', def: 'wangfu', road: ['lukou', 'towers'], sup: { lumeng: ['jiangqin'] } };
// 1b. Or every warship they have, at midnight, with the drums going.
const SHIPS_FIGHT = { do: 'fight', att: 'zhoutai', def: 'wangfu', road: ['lukou', 'towers'], sup: { zhoutai: ['jiangqin', 'panzhang'] } };
// 2. The hills call the soldiers home. Guan Yu does not turn round.
const VOICES_FIGHT = { do: 'fight', att: 'guanyu', def: 'jiangqin', road: ['sizhong', 'maicheng'], sup: { guanyu: ['guanping'], jiangqin: ['zhoutai'] } };
// 3. The road to Linju, in the snow.
const ROPE_FIGHT = { do: 'fight', att: 'guanyu', def: 'panzhang', road: ['maicheng', 'linju'], sup: { panzhang: ['mazhong', 'zhuran'] } };

const REEDS = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.2, secs: 25, zh: '持重', en: 'NOT YET', line: 'Let him come on! He is a long way from home, and tired. We are neither.' };
const WALL = { at: 0.55, heal: 0.25, atk: 1.3, def: 1.35, secs: 30, zh: '守路', en: 'NOT THIS ROAD', line: 'Stand where you are! We need not beat them. We need only keep this road shut!' };
const ROPE = { at: 0.55, heal: 0.25, atk: 1.3, def: 1.3, secs: 30, zh: '不退', en: 'HOLD THE ROPE', line: 'He is only one man, and he is tired! Hold on to that rope!' };
const BEARD = { at: 0.5, heal: 0.15, atk: 1.15, def: 1.1, secs: 20, zh: '武聖', en: 'THE LAST RIDE', line: 'You have dug a pit for me. Is there a man among you who dares to stand in front of it?' };

const CROSSED = [
  { do: 'flag', set: 'towers_over' },
  { do: 'owner', city: 'towers', faction: 'wu' },
  { do: 'objective', text: 'The river is open. Go to Gong\'an, and then to Jiangling.' },
];

const GONGAN_WHEN = { flag: 'towers_over', notFlag: 'gongan_over', serves: { fushiren: 'shu' }, owner: { gongan: 'shu' } };
const GONGAN = [
  { do: 'flag', set: 'gongan_over' },
  { do: 'dialogue', place: 'gongan', lines: [
    ['narrator', "Fu Shiren holds Gong'an for Guan Yu, and shuts the gates. A scholar of Wu walks up to the ditch alone, and waits there under an umbrella."],
    ['yufan', 'Fu Shiren! It is Yu Fan. We shared a bowl at school. Are you coming down, or am I to shout your business up at you?'],
    ['fushiren', 'I have a wall, and I have orders. Go away, Yu Fan.'],
    ['yufan', "You were late with Guan Yu's fodder. He has said he will deal with you when he comes back. When did he ever forget his word?"],
    ['fushiren', 'I have thought of nothing else for forty days.', { mood: 'grief' }],
    ['yufan', 'The beacons are ours. You can die for a man who means to have you flogged, or you can lend me your arm. It is wet out here.'],
    ['narrator', 'The gate opens a hand\'s width, and then the rest of the way.'],
  ] },
  { do: 'owner', city: 'gongan', faction: 'wu' },
  { do: 'join', officer: 'fushiren', faction: 'wu', city: 'gongan', troops: 0.5 },
  { do: 'supply', food: 60 },
  { do: 'toast', text: '<b>Gong\'an has opened its gate.</b> Fu Shiren joins Wu, with 60 food.' },
];
// Jiangling: the gate opens from the inside if the towers were quiet, and is shut in your face if they were not.
const MIFANG_WHEN = { flag: 'gongan_over', serves: { mifang: 'shu', fushiren: 'wu' }, owner: { jiangling: 'shu' } };
const MIFANG = [
  { do: 'flag', set: 'jing_open' },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['mifang', 'My family has followed Liu Bei for twenty-five years. My own sister drowned herself to save his child. And you ask me to open a gate?', { mood: 'angry' }],
    ['fushiren', 'I ask you to think what will happen when Guan Yu comes back.', { mood: 'grave' }],
    ['narrator', 'Then a rider comes in from Guan Yu, muddy to the eyes. The army must have a hundred thousand sacks of rice from the two of them, tonight.'],
    ['narrator', 'If it is a day late, says the rider, forty strokes. If it is two days late, both their heads.'],
    ['mifang', "A hundred thousand sacks. In the dark. Over a river that is full of Wu's ships!", { mood: 'grief' }],
    ['narrator', 'It is Fu Shiren who draws his sword first. The rider falls with the letter still held out. Now neither of them can go back to Guan Yu.'],
  ] },
  { do: 'owner', city: 'jiangling', faction: 'wu' },
  { do: 'join', officer: 'mifang', faction: 'wu', city: 'jiangling', troops: 0.5 },
  { do: 'effects', list: [{ annal: 'Fu Shiren opened Gong\'an, and talked Mi Fang into opening Jiangling. Guan Yu had promised to deal with both of them when he came home.' }] },
  { do: 'toast', text: '<b>Jiangling has opened its gate.</b> Mi Fang meets Lü Meng on the road with wine.' },
];
const SHUT_WHEN = { flag: 'alarm', notFlag: 'jing_shut', owner: { jiangling: 'shu' } };
const SHUT = [
  { do: 'flag', set: 'jing_shut' },
  { do: 'rally', in: 'jiangling', faction: 'shu', troops: 0.4 },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['mifang', 'The beacons are lit, Fu Shiren! Guan Yu knows! He is on his way, and what do you suppose he will do to a man who has opened the gate?'],
    ['fushiren', 'The same as he will do to a man who was late with the rice.', { mood: 'grave' }],
    ['mifang', 'Then I would sooner be hanged inside the gate than outside it.', { mood: 'grief' }],
  ] },
  { do: 'objective', text: 'Mi Fang has shut the gates. Take Jiangling by storm before Guan Yu is home.' },
];

const WON = [
  { do: 'camera', city: 'jiangling', distance: 34 },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['narrator', 'Sun Quan feasts his army at Jiangling, and puts Lü Meng in the seat of honour with his own hands.'],
    ['sunquan', 'Zhou Yu won me Red Cliffs. Lu Su gave me an empire in one conversation. And you have got me Jing, and not lost a man I could name.'],
    ['sunquan', 'Lu Su told me to lend it to Liu Bei. It is the only bad advice he ever gave me. Drink, Lü Meng. Drink!'],
    ['narrator', 'Lü Meng lifts the cup. He is looking past Sun Quan, at the bench along the far wall. There is nobody on it.', { mood: 'grave' }],
    ['lumeng', 'Who asked him to sit down?', { mood: 'grave' }],
    ['sunquan', 'Who, Lü Meng?', { mood: 'grave' }],
    ['lumeng', 'Guan Yu. He is very courteous. He has left his blade at the door. He says he has all the time in the world, and will wait for me.'],
    ['narrator', 'The cup goes over. By the time they reach Lü Meng he is on the floor, and the wine has run as far as the empty bench.', { mood: 'grief' }],
  ] },
  { do: 'narrate', lines: [
    'To win Jing, Lü Meng once pretended to be ill. Now he does not have to pretend.',
    'Sun Quan has him carried into his own palace, and a hole cut in the wall, so that he can look in without making the sick man stand up.',
    'When Lü Meng eats a little, Sun Quan runs about laughing and telling the servants. When he does not, nobody in the house can sleep.',
  ] },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['lumeng', 'My lord. I can see your eye in the wall.', { mood: 'wry' }],
    ['sunquan', 'You never said so before.', { mood: 'grief' }],
    ['lumeng', 'I was being polite. Come in. ...I used to read with my finger. You told me to read history. Now I know how all those stories end.'],
    ['sunquan', 'If I should lose you, whom do I ask?', { mood: 'grave' }],
    ['lumeng', 'Zhu Ran, to hold a wall. For all the rest, Lu Xun. He is polite to everyone, my lord. Do not be fooled by it, as Guan Yu was.'],
    ['lumeng', 'The gold and the silk you gave me are in the storehouse, with the labels on. Take it all back. And a plain funeral. I grew up poor.'],
    ['narrator', 'Lü Meng dies at forty-one. Sun Quan goes on standing at the hole in the wall, long after there is nothing left to see.', { mood: 'grief' }],
  ] },
  { do: 'status', officer: 'lumeng', status: 'dead' },
  { do: 'effects', list: [{ annal: 'Lü Meng, who took Jing without a siege, fell ill at the feast in his honour, and died before the new year. He sent back all the gold.' }] },
  { do: 'flag', set: 'jing_won' },
];

export default {
  id: 'wu_07_jingzhou',
  path: 'wu',
  chapter: 7,
  title: 'White-Robed Crossing',
  zh: '白衣渡江',
  year: 219,
  season: 'Autumn',
  player: 'wu',
  act: { n: 4, zh: '三分天下', en: 'Three Thrones' },
  // the novel's own chapter 75, second half, and chapter 77, first half
  couplet: { zh: '呂子明白衣渡江　關雲長敗走麥城', en: 'Lü Meng crosses the river in white robes. Guan Yu, beaten, goes to Maicheng.' },
  blurb: 'Guan Yu is winning the greatest victory of his life, far to the north. He has left his own front door behind him, and Lü Meng, across the river, has been looking at that door.',
  region: { lon: [110.0, 115.3], lat: [28.4, 33.6] },
  camera: { city: 'lukou', distance: 58 },
  resources: { gold: 220, food: 420 },
  castleScale: 0.78,
  ending: { victory: { zh: '白衣渡江', city: 'jiangling' }, defeat: { zh: '烽火連江', city: 'lukou' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Quan', title: 'House of Wu', zh: '吳', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'lukou', ai: 'player' },
    // Guan Yu does not look behind him until the story turns him round (`guan_turns`)
    shu: { id: 'shu', name: 'Guan Yu', title: 'Guan Yu\'s Jing', zh: '漢', ruler: 'guanyu', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'jiangling', ai: 'normal', aggression: 0, graceWeeks: 99, maxPlans: 1, maxAttackers: 3 },
    wei: { id: 'wei', name: 'Cao Ren', title: 'Garrison of Fan', zh: '魏', ruler: 'caoren', color: '#2f6fd6', color2: '#8fb6ff', major: false, capital: 'fancheng', ai: 'passive', aggression: 0 },
  },
  relations: [['wu', 'shu', 'neutral'], ['wu', 'wei', 'ally']],

  cities: [
    { id: 'lukou', name: 'Lukou', zh: '陸口', lon: 114.3, lat: 29.75, size: 2, kind: 'city', role: 'port', owner: 'wu', fort: 4 },
    { id: 'baqiu', name: 'Baqiu', zh: '巴丘', lon: 113.7, lat: 29.05, size: 1, kind: 'city', role: 'farm', owner: 'wu', fort: 3 },
    { id: 'towers', name: 'The Beacon Towers', zh: '烽火臺', lon: 113.35, lat: 30.1, size: 1, kind: 'camp', role: 'gate', owner: 'shu', fort: 2 },
    { id: 'gongan', name: 'Gong\'an', zh: '公安', lon: 112.3, lat: 29.55, size: 1, kind: 'city', role: 'granary', owner: 'shu', fort: 4 },
    { id: 'jiangling', name: 'Jiangling', zh: '江陵', lon: 112.35, lat: 30.45, size: 3, kind: 'city', role: 'metro', owner: 'shu', fort: 5 },
    { id: 'yiling', name: 'Yiling', zh: '夷陵', lon: 111.0, lat: 30.45, size: 1, kind: 'city', role: 'gate', owner: 'shu', fort: 5 },
    { id: 'maicheng', name: 'Maicheng', zh: '麥城', lon: 112.0, lat: 31.3, size: 1, kind: 'city', role: 'farm', owner: 'shu', fort: 2 },
    { id: 'linju', name: 'Linju', zh: '臨沮', lon: 110.95, lat: 31.45, size: 1, kind: 'camp', role: 'camp', owner: 'shu', fort: 5 },
    { id: 'sizhong', name: 'Sizhong', zh: '四冢', lon: 111.35, lat: 32.45, size: 1, kind: 'camp', role: 'barracks', owner: 'shu', fort: 3 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 112.45, lat: 32.15, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 5 },
    { id: 'fancheng', name: 'Fan', zh: '樊城', lon: 112.3, lat: 33.05, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 5 },
  ],
  roads: [
    ['lukou', 'baqiu'], ['lukou', 'towers', { lock: 'towers_over' }], ['baqiu', 'gongan', { lock: 'towers_over' }], ['towers', 'gongan'], ['towers', 'jiangling'],
    ['gongan', 'jiangling'], ['jiangling', 'yiling'], ['jiangling', 'maicheng'], ['yiling', 'linju'], ['maicheng', 'linju'],
    ['maicheng', 'sizhong', { lock: 'never', by: 'shu' }], ['sizhong', 'fancheng', { lock: 'never' }], ['sizhong', 'xiangyang', { lock: 'never' }], ['fancheng', 'xiangyang'],
    ['maicheng', 'xiangyang', { lock: 'never' }],
  ],

  officers: [
    { id: 'lumeng', faction: 'wu', city: 'lukou', lv: 23, elusive: true, quote: 'I came late to books. It means I still remember what I thought before I read them.' },
    { ...CAST.jiangqin, faction: 'wu', city: 'lukou', lv: 21, elusive: true },
    { id: 'zhoutai', faction: 'wu', city: 'lukou', lv: 22 },
    { ...CAST.panzhang, faction: 'wu', city: 'baqiu', lv: 21, elusive: true },
    { id: 'mazhong', faction: 'wu', city: 'baqiu', lv: 18, name: 'Ma Zhong', zh: '馬忠', war: 70, lead: 62, int: 58, troops: ['archer', 'spear'], special: { name: 'The Rope in the Reeds', zh: '絆馬索', kind: 'pierce', power: 0.95 }, look: { body: 'slim', skin: '#d9a77f', ...WU, helm: 'bandana', hair: '#1a1410', beard: 'goatee', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'I am nobody, sir. That is the whole trick of it.' },
    { ...CAST.zhuran, faction: 'wu', city: 'baqiu', lv: 20 },
    { id: 'luxun', faction: null, status: 'hidden', city: 'lukou', lv: 21, elusive: true, find: 'story', quote: 'I am very young, and have no reputation at all. It is the most useful thing I own.' },
    { ...CAST.xusheng, faction: null, status: 'hidden', city: 'lukou', lv: 20, find: 'story' },
    { ...CAST.dingfeng, faction: null, status: 'hidden', city: 'lukou', lv: 20, find: 'story' },
    { id: 'sunquan', faction: null, status: 'hidden', city: 'lukou', lv: 21, elusive: true, find: 'story' },
    { ...CAST.zhugejin, faction: null, status: 'hidden', city: 'lukou', lv: 18, find: 'story' },
    { ...CAST.zhangzhao, faction: null, status: 'hidden', city: 'lukou', lv: 17, find: 'story' },
    // the river guard, until a letter makes him laugh
    { id: 'mifang', faction: 'shu', city: 'jiangling', lv: 19, hold: true, name: 'Mi Fang', zh: '糜芳', war: 58, lead: 56, int: 48, troops: ['shield', 'archer'], special: { name: 'Keeper of the Stores', zh: '守倉', kind: 'rally', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My sister married Liu Bei, whom Guan Yu calls his brother. You would think that counted for something.' },
    { id: 'fushiren', faction: 'shu', city: 'gongan', lv: 18, hold: true, name: 'Fu Shiren', zh: '傅士仁', war: 60, lead: 54, int: 40, troops: ['spear', 'sword'], special: { name: 'Gate of Gong\'an', zh: '公安守', kind: 'pierce', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: "I keep Guan Yu's gate for him. He has never once thanked me for it." },
    { id: 'wangfu', faction: 'shu', city: 'towers', lv: 22, hold: true, elusive: true, name: 'Wang Fu', zh: '王甫', war: 62, lead: 72, int: 78, troops: ['archer', 'shield'], special: { name: 'Fire Answers Fire', zh: '烽火相望', kind: 'fire', power: 0.9 }, look: { body: 'male', skin: '#e3b48c', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'goatee', weapon: 'bow', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'I built the towers. I cannot make the men in them look at the river.' },
    { id: 'zhaolei', faction: 'shu', city: 'maicheng', lv: 19, hold: true, elusive: true, name: 'Zhao Lei', zh: '趙累', war: 71, lead: 68, int: 64, troops: ['spear', 'shield'], special: { name: 'The Quartermaster\'s Road', zh: '糧道', kind: 'sweep', power: 0.9 }, look: { body: 'heavy', skin: '#d9a77f', ...SHU, helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'Every sack is counted. Somebody in this army ought to be.' },
    { id: 'fanyou', faction: 'shu', city: 'yiling', lv: 24, hold: true, name: 'Fan You', zh: '樊友', war: 64, lead: 70, int: 60, troops: ['shield', 'archer'], special: { name: 'Prefect of Yidu', zh: '宜都太守', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', ...SHU, helm: 'scholar', hair: '#2a2018', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'The gorge is behind me and the river is in front. I am told that this is a strong position.' },
    { id: 'zhanyan', faction: 'shu', city: 'linju', lv: 24, hold: true, name: 'Zhan Yan', zh: '詹晏', war: 74, lead: 66, int: 46, troops: ['spear', 'archer'], special: { name: 'Hold the High Path', zh: '據險', kind: 'pierce', power: 0.9 }, look: { body: 'heavy', skin: '#cf9a6e', ...SHU, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'axe', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'One path, one axe. Do the sum.' },
    // Fan: the greatest army in the south, looking the other way
    { id: 'guanyu', faction: 'shu', city: 'sizhong', lv: 27, elusive: true, items: ['greendragon', 'redhare'], quote: 'I am Guan Yu. The whole realm knows the name.' },
    { id: 'guanping', faction: 'shu', city: 'sizhong', lv: 21, elusive: true },
    { id: 'zhoucang', faction: 'shu', city: 'jiangling', lv: 21, elusive: true, look: { ...SHU } },
    { id: 'liaohua', faction: 'shu', city: 'jiangling', lv: 20, elusive: true, look: { ...SHU } },
    { id: 'caoren', faction: 'wei', city: 'fancheng', lv: 24, hold: true },
    { id: 'xuhuang', faction: 'wei', city: 'xiangyang', lv: 23, hold: true },
  ],
  npcs: [
    who('lvfan', 'wu'),
    { id: 'yufan', name: 'Yu Fan', zh: '虞翻', faction: 'wu', look: { body: 'slim', skin: '#e3b48c', ...WU, helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'panjun', name: 'Pan Jun', zh: '潘濬', faction: 'shu', look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'yujin', name: 'Yu Jin', zh: '于禁', faction: 'wei', look: { body: 'old', skin: '#d9a77f', armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', helm: 'topknot', hair: '#e8e4dc', beard: 'short', weapon: 'sword', mount: 'none', horse: '#3a2a1a', cape: false } },
  ],

  items: ['greendragon', 'redhare', TREASURE.gudingdao, 'artofwar'],
  treasury: [],

  objectives: {
    text: 'Get past the beacon towers, and take Jing while Guan Yu is away at Fan.',
    win: [{ type: 'flag', flag: 'jing_won', towns: ['jiangling', 'yiling', 'linju'], text: 'Take Jing, and let nobody out of it' }],
    lose: [
      { type: 'lose_city', city: 'lukou', text: 'Lukou has fallen, and the river with it. Every beacon from there to Jianye is lit.' },
      // (counts from the day Jiangling is taken: `law` lifts the flag)
      { type: 'lose_city', city: 'jiangling', notFlag: 'jing_not_yet', text: 'Guan Yu is back inside Jiangling, and his army\'s families are at the windows. The nine commanderies of Jing have seen what happens to people who open gates.' },
      { type: 'deadline', week: 24, unless: 'guan_taken', text: 'The snow has melted in the gorges, and Liu Bei\'s army is coming down them. The door that Lü Meng looked at for so long is shut again.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.8, enemyRecruit: 0.8 }, normal: { enemyPower: 1.12, enemyRecruit: 1.1 }, hard: { enemyPower: 1.32, enemyRecruit: 1.38 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "All of Jing is Wu's, from the gorges to the lakes. Guan Yu is dead, and so is Lü Meng, who beat him. Lü Meng had read every book there was on how to win a land like this. What it costs was written there too, and he had marked the page.",
    teaser: 'Liu Bei puts on white and marches for his brother with seven hundred thousand men. Wu sends out a scholar to meet him. Listen to the last chapter: The Fire at Yiling.',
    defeat: 'Guan Yu has turned round. He stands on the river bank with his whole army behind him, and this time he is looking south.',
  },

  onMemory: {
    jing_lent: { line: ['zhugejin', 'We lent Liu Bei that land with a good grace, my lord. Lu Su used to say that a loan is a rope, and it depends who holds the other end.'] },
    jing_grudged: { line: ['zhangzhao', 'I have the note here, my lord. "Lent to Liu Bei", and the date, in your own hand. You pressed so hard that it went through the paper.'] },
    feud_ended: { line: ['narrator', 'At Ruxu, Gan Ning and Ling Tong keep the wall against Cao Cao together. They argue all day about whose turn it is to be brave.'] },
    zhoutai_cup: { effects: [{ loyalty: ['zhoutai', 5] }], line: ['zhoutai', 'The other officers stand up when I come in now. I do not like it. My lord should not have counted my scars out loud.'] },
  },

  events: [
    // ───────── a tiger's daughter ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'flag', set: 'jing_not_yet' }, // the rule about losing Jiangling waits until there is a Jiangling to lose
        { do: 'narrate', lines: [
          'The autumn of 219. Liu Bei has taken Hanzhong, and calls himself a king. In Jing his brother Guan Yu is the most famous soldier alive.',
          'Jing was Wu\'s once, and was lent to Liu Bei. Sun Quan has decided to ask for it back in the nicest way there is. He sends a matchmaker.',
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['zhugejin', 'My lord has a son, General, and hears that you have a daughter. Let our two houses be one family, and break Cao Cao together.'],
          ['guanyu', 'My tiger\'s daughter, for a boy from Wu?', { mood: 'angry' }],
          ['zhugejin', 'I will find some other way of putting that, General.'],
          ['guanyu', "Were you not Zhuge Liang's brother, your head would stay here. Not another word!", { mood: 'angry' }],
        ] },
        { do: 'dialogue', place: 'lukou', lines: [
          ['zhugejin', 'He said that the young lady is not yet of an age to marry, my lord.'],
          ['sunquan', 'Zhuge Jin. You are the only man in my house who cannot lie. What did he say?', { mood: 'grave' }],
          ['narrator', 'So Zhuge Jin says it. Sun Quan does not break anything. He puts down his brush, very straight, along the edge of the paper.'],
        ] },
        { do: 'choice', id: 'insult', kind: 'decision', place: 'lukou',
          prompt: 'Guan Yu has said that no boy in Wu is fit for his daughter. All of Wu will have heard it by the end of the week. What does Sun Quan do?',
          options: [
            { label: 'Send him a warm reply', zh: '忍', set: 'insult_swallowed', history: true, counsel: ['zhangzhao', 'Swallow it, my lord, and send him wine. Your brother could never swallow an insult, and I had to stand beside his bed.'],
              effects: [{ rep: { virtue: 2 } }, { annal: 'Guan Yu refused a marriage, and said that no boy in Wu was fit for his daughter. Sun Quan sent him wine, and a very friendly letter.' }],
              actions: [
                { do: 'losses', officers: ['wangfu', 'mifang', 'fushiren'], troops: 0.85 },
                { do: 'dialogue', place: 'lukou', lines: [
                  ['sunquan', 'Send him wine. The good wine. And say that I hope his daughter will be very happy, whoever she is allowed to marry.'],
                  ['lvfan', 'And the other letter, my lord? The one you have been writing under this one?'],
                  ['sunquan', 'That one goes to Cao Cao.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'Guan Yu enjoys the wine. The river garrisons send a few more men north.' },
              ] },
            { label: 'Read it out to the army', zh: '怒', set: 'insult_read', counsel: ['panzhang', 'Tell the men, my lord! A man who\'s been insulted will fight for half pay!'],
              effects: [{ rep: { dread: 2 } }, { annal: 'Sun Quan had Guan Yu\'s answer read out to every company on the river. The recruiting sergeants ran out of paper.' }],
              actions: [
                { do: 'rally', in: ['lukou', 'baqiu'], faction: 'wu', troops: 0.4 },
                { do: 'dialogue', place: 'lukou', lines: [
                  ['narrator', 'It is read out at the evening roll. Nobody shouts. Somewhere at the back a man begins to sharpen something, and then they all do.'],
                  ['jiangqin', 'Listen to that, my lord. Every whetstone on the river.'],
                ] },
                { do: 'toast', text: 'Fresh ranks at Lukou and Baqiu.' },
              ] },
          ] },
        { do: 'dialogue', place: 'lukou', lines: [
          ['narrator', 'Lü Meng holds Lukou, across the river from Jing. He has the best army Wu ever had. Every evening he climbs up to look at the other bank.'],
          ['lumeng', 'Guan Yu has a tower on every hill, with firewood on the top. If I launch a duck, he knows about it in Fan before the duck is dry.'],
          ['jiangqin', 'You promised our lord you would do it this year.'],
          ['lumeng', 'I did. I think I am going to be ill.', { mood: 'grave' }],
        ] },
        { do: 'objective', text: 'The beacon towers watch the river. Drill the men at Lukou, and look for a way past.' },
      ],
    },
    // ───────── the prescription ─────────
    {
      id: 'prescription', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'flag', set: 'ill' },
        { do: 'join', officer: 'luxun', faction: 'wu', city: 'lukou', troops: 1 },
        { do: 'dialogue', place: 'lukou', lines: [
          ['narrator', 'It is given out that General Lü Meng is gravely ill. Sun Quan sends a young man to ask after him, with a basket of pears.'],
          ['luxun', 'My name is Lu Xun, sir. Nobody has heard of me. How is the pain?'],
          ['lumeng', 'It comes and goes.'],
          ['luxun', 'It comes on hills, I think, one every twenty li, with firewood on the top. If you will send out the servants, I have a prescription for it.', { mood: 'wry' }],
          ['lumeng', '...Go on.', { mood: 'grave' }],
          ['luxun', 'Guan Yu is afraid of one man in Wu, and it is you. So go home and be ill. Let somebody have this post who does not matter.'],
          ['luxun', 'Somebody young, who writes him admiring letters. He will send his river guard to Fan, and never look round again.'],
          ['lumeng', 'And where would we find a young man like that?'],
          ['luxun', 'He has just brought you a basket of pears, sir.', { mood: 'wry' }],
        ] },
        { do: 'status', officer: 'lumeng', status: 'reserve' },
        { do: 'effects', list: [{ bond: ['lumeng', 'luxun', 'friend'] }, { annal: 'Lü Meng was carried down the river to Jianye, dying, in front of a great many people. Lu Xun, of whom nobody had heard, was given Lukou.' }] },
        { do: 'toast', text: 'Lü Meng has gone home ill. <b>Lu Xun commands at Lukou.</b>' },
      ],
    },
    {
      id: 'letter', trigger: 'week', when: { week: 3 },
      actions: [
        { do: 'flag', set: 'letter_sent' },
        { do: 'move', officers: ['zhoucang', 'liaohua'], city: 'sizhong' },
        { do: 'losses', officers: ['mifang', 'fushiren', 'wangfu'], troops: 0.7 },
        { do: 'fort', city: 'jiangling', add: -1 },
        { do: 'dialogue', place: 'sizhong', lines: [
          ['narrator', "In the north Guan Yu has flooded Fan, and drowned seven of Cao Cao's armies. Now a letter comes from Lu Xun, with a horse and some silk."],
          ['guanping', '"I have read of the General\'s victories until my lamp went out. I am only a scholar, and very much afraid of my new duties."'],
          ['guanyu', 'Sun Quan has short sight. He takes away Lü Meng, and gives me a schoolboy.', { mood: 'wry' }],
          ['zhaolei', 'I have counted, sir. He praises you nine times, and does not say once how many men he has at Lukou.'],
          ['guanyu', 'I have no more need to be troubled about the south. Bring up the river guard. I will finish Cao Ren with them.'],
        ] },
        { do: 'dialogue', place: 'lukou', lines: [
          ['luxun', 'He has written back. He advises me to study harder.', { mood: 'wry' }],
          ['jiangqin', 'And will you?'],
          ['luxun', 'I have been studying nothing but him since the spring.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ annal: 'Lu Xun wrote Guan Yu a humble letter. Guan Yu laughed until his beard shook, and took the guard off the river.' }] },
        { do: 'toast', text: '<b>Guan Yu strips the river.</b> Zhou Cang and Liao Hua go north, and the garrisons are thin.' },
      ],
    },
    // ───────── how to cross ─────────
    {
      id: 'crossing', trigger: 'week', when: { week: 4 },
      actions: [
        { do: 'dialogue', place: 'lukou', lines: [
          ['narrator', 'At Jianye, Sun Quan thinks of giving the army two commanders: his cousin Sun Jiao, and Lü Meng.'],
          ['lumeng', 'If my lord thinks Sun Jiao can do it, send Sun Jiao. If he thinks I can, send me. Do you remember Zhou Yu and Cheng Pu?'],
          ['lumeng', 'Two commanders, and neither would give way to the other. It nearly lost us the war, my lord, and those were two great men.'],
          ['sunquan', 'You are the commander. My cousin can carry your rice. ...You are looking very well, for a dying man.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'crossing', kind: 'decision', place: 'lukou',
          prompt: 'Eighty barges are waiting at Xunyang. Across the river are the beacon towers, and the men in them are bored. How does Lü Meng cross?',
          options: [
            { label: 'In the white robes of traders', zh: '白', set: 'crossing_robes', history: true, counsel: ['luxun', 'Nobody counts merchants, General. Put white robes on the oarsmen, and hide the army underneath. Say that you need shelter from the wind.'],
              effects: [{ rep: { dread: 2 } }, { flag: 'robes_go' }],
              actions: [
                { do: 'join', officer: 'lumeng', faction: 'wu', city: 'lukou', troops: 1 },
                { do: 'dialogue', place: 'lukou', lines: [
                  ['lumeng', 'White robes for the oarsmen. Everybody else goes in the hold, under the cloth. Nobody sneezes until Jiangling.'],
                  ['zhoutai', 'I sneeze.'],
                  ['lumeng', 'Then you are in the last boat.', { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'The barges go down in the dark. They will reach the towers next week.' },
              ] },
            { label: 'Every warship, tonight', zh: '艦', set: 'crossing_ships', counsel: ['zhoutai', 'They are asleep. Hit them. By the time they have the wood lit we are in the kitchen.'],
              effects: [{ loyalty: ['zhoutai', 5] }, { flag: 'ships_go' }, { flag: 'alarm' }],
              actions: [
                { do: 'join', officer: 'lumeng', faction: 'wu', city: 'lukou', troops: 1 },
                { do: 'dialogue', place: 'lukou', lines: [
                  ['lumeng', 'No robes, then, and no acting. All the ships there are, straight across, and we race the fire to Jiangling.'],
                  ['narrator', 'They are half way over when the first tower lights its fire. Soon there is a second fire behind it, and a third behind that.'],
                ] },
                SHIPS_FIGHT,
              ] },
          ] },
      ],
    },
    {
      id: 'towers_night', trigger: 'week', when: { since: { robes_go: 1 }, notFlag: 'towers_over', serves: { lumeng: 'wu' } },
      actions: [
        { do: 'camera', city: 'towers', distance: 36 },
        { do: 'dialogue', place: 'towers', lines: [
          ['narrator', "All day Lü Meng's barges have been coming in to the bank under the towers. The men wear white robes and straw hats, and smell of fish."],
          ['jiangqin', 'We are only cloth merchants, Captain. There is a wind getting up. Might we lie here until morning? There is a little something for the men.'],
          ['narrator', "Before midnight every tower but one has gone quiet. The merchants' cloth is lying on the bank, and the soldiers who hid under it are gone."],
          ['wangfu', 'What was in those boats? ...Who counted the oars? Get up! Get up, and bring me a torch!', { mood: 'angry' }],
          ['lumeng', 'That one is awake. Quickly, now. Before he finds his flint.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'towers_fight' },
        TOWER_FIGHT,
      ],
    },
    { id: 'towers_again', trigger: 'week', once: false, when: { flag: 'towers_fight', notFlag: 'towers_over' }, actions: [TOWER_FIGHT] },
    {
      id: 'towers_battle', trigger: 'battle_start', once: false, when: { att: 'lumeng', def: 'wangfu', flag: 'robes_go' },
      actions: [{ do: 'battle', hero: REEDS, foePower: 1.45, fate: 'fled', loseFate: 'fled', time: 'night', place: 'river', title: 'The Last Tower', titleZh: '烽火臺下' }],
    },
    {
      id: 'towers_won', trigger: 'battle_end', when: { att: 'lumeng', def: 'wangfu', flag: 'towers_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ remember: 'beacons_dark' }, { annal: 'Soldiers in the white robes of merchants took the beacon towers of Jing in one night. Not one fire was lit, and Guan Yu heard nothing.' }] },
        { do: 'dialogue', place: 'towers', lines: [
          ['narrator', 'The firewood on the last tower is dry, and has been doused with fish oil. Lü Meng puts his hand on it. It is quite cold.'],
          ['lumeng', 'The books say that the best victory is the one nobody hears. I never believed it. Now listen. Not a sound.', { mood: 'grave' }],
        ] },
        ...CROSSED,
        { do: 'toast', text: '<b>No beacon was lit.</b> Jing does not know that you are here.' },
      ],
    },
    {
      id: 'towers_lost', trigger: 'battle_end', when: { att: 'lumeng', def: 'wangfu', flag: 'towers_fight', winner: 'wangfu' },
      actions: [
        { do: 'flag', set: 'alarm' },
        { do: 'effects', list: [{ annal: 'The white robes had taken every tower but one. The last one lit its fire, and the hills passed it on to Fan.' }] },
        { do: 'dialogue', place: 'towers', lines: [
          ['narrator', 'Wang Fu holds the stair long enough for one man to strike one flint. The beacon goes up behind him as tall as a tree.'],
          ['lumeng', 'Now they know. Never mind the robes. Jiangling, and do not stop for anything!', { mood: 'angry' }],
        ] },
        ...CROSSED,
        { do: 'toast', text: '<b>The beacon is lit.</b> Guan Yu will hear of it, and Jiangling will be ready.' },
      ],
    },
    // 1b. the warships
    { id: 'ships_again', trigger: 'week', once: false, when: { flag: 'ships_go', notFlag: 'towers_over' }, actions: [SHIPS_FIGHT] },
    {
      id: 'ships_battle', trigger: 'battle_start', once: false, when: { att: 'zhoutai', def: 'wangfu', flag: 'ships_go' },
      actions: [{ do: 'battle', hero: REEDS, fate: 'fled', loseFate: 'fled', time: 'night', weather: 'embers', place: 'fleet', title: 'A Race with the Fire', titleZh: '夜渡爭烽', naval: { home: 'foe' } }],
    },
    {
      id: 'ships_won', trigger: 'battle_end', when: { att: 'zhoutai', def: 'wangfu', flag: 'ships_go', notFlag: 'towers_over' },
      actions: [
        { do: 'effects', list: [{ annal: 'Lü Meng went straight across the river with every ship in Wu. The beacons beat him to Jiangling by about an hour.' }] },
        { do: 'dialogue', place: 'towers', lines: [
          ['zhoutai', 'That is the towers done.'],
          ['luxun', 'Yes. You can see them burning from here to Fan.', { mood: 'wry' }],
        ] },
        ...CROSSED,
        { do: 'toast', text: '<b>The river is yours, and Jing knows it.</b> Guan Yu will turn for home at once.' },
      ],
    },
    {
      id: 'more_hands', trigger: 'week', when: { since: { towers_over: 1 } },
      actions: [
        { do: 'join', officer: 'xusheng', faction: 'wu', city: 'lukou', troops: 1 },
        { do: 'join', officer: 'dingfeng', faction: 'wu', city: 'lukou', troops: 1 },
        { do: 'relation', a: 'wu', b: 'shu', rel: 'hostile' },
        { do: 'dialogue', place: 'lukou', lines: [
          ['dingfeng', 'Xu Sheng and Ding Feng, General, with the second fleet! They told us to bring rice. We left it on the quay, and brought men!', { mood: 'wry' }],
        ] },
      ],
    },
    // ───────── two gates ─────────
    { id: 'gongan_road', trigger: 'march', when: { through: 'gongan', ...GONGAN_WHEN }, actions: GONGAN },
    { id: 'gongan_week', trigger: 'week', when: { since: { towers_over: 1 }, ...GONGAN_WHEN, notFlag: 'gongan_over' }, actions: GONGAN },
    // (marched on straight from the towers, before anyone has talked to Fu Shiren: both gates in one morning)
    { id: 'both_gates', trigger: 'march', when: { through: 'jiangling', flag: 'towers_over', notFlag: 'alarm', serves: { mifang: 'shu', fushiren: 'shu' }, owner: { jiangling: 'shu', gongan: 'shu' } }, actions: [...GONGAN, ...MIFANG] },
    { id: 'mifang_road', trigger: 'march', when: { through: 'jiangling', notFlag: 'alarm', ...MIFANG_WHEN }, actions: MIFANG },
    { id: 'mifang_week', trigger: 'week', when: { since: { gongan_over: 1 }, notFlag: 'alarm', ...MIFANG_WHEN }, actions: MIFANG },
    { id: 'shut_road', trigger: 'march', when: { through: 'jiangling', ...SHUT_WHEN }, actions: SHUT },
    { id: 'shut_week', trigger: 'week', when: { since: { gongan_over: 1 }, ...SHUT_WHEN }, actions: SHUT },
    // ───────── a straw hat ─────────
    {
      id: 'law', trigger: 'week', when: { owner: { jiangling: 'player' }, notFlag: 'law_over', serves: { lumeng: 'wu' } },
      actions: [
        { do: 'flag', set: 'law_over' },
        { do: 'unflag', set: 'jing_not_yet' },
        { do: 'camera', city: 'jiangling', distance: 32 },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', "In Jiangling live the wives and parents of every man in Guan Yu's army. They have shut their doors, and are listening to the boots of Wu."],
          ['lumeng', 'Nobody goes into a house. Nobody takes a thread. The sick get medicine, and the hungry get rice. Guan Yu\'s storehouse is sealed.'],
          ['narrator', 'It rains. A soldier from Runan, Lü Meng\'s own village, takes a straw hat from a doorway, to keep the wet off his company\'s armour.'],
        ] },
        { do: 'choice', id: 'hat', kind: 'decision', place: 'jiangling',
          prompt: 'The order was that nobody takes so much as a thread. The man took a straw hat, to cover army property. He used to carry Lü Meng on his back.',
          options: [
            { label: 'The order was the order', zh: '法', set: 'hat_law', history: true, counsel: ['yufan', 'The whole street saw him take it, General. They are waiting to see what sort of order it was.'],
              effects: [{ rep: { dread: 3, virtue: 2 } }, { flag: 'doors_open' }, { annal: 'A man from Lü Meng\'s own village took a straw hat at Jiangling. Lü Meng wept, and had him put to death. After that nobody shut a door.' }],
              actions: [
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['lumeng', 'He taught me to swim.', { mood: 'grief' }],
                  ['narrator', 'Lü Meng gives the order himself, and stands in the rain without a hat until it is done. The whole street can see that he is weeping.'],
                  ['narrator', 'That night things dropped in the road at Jiangling lie where they fell. In the morning the doors are open.'],
                ] },
                { do: 'toast', text: 'Jiangling opens its doors. Word goes north, and <b>Guan Yu\'s army will melt faster.</b>' },
              ] },
            { label: 'Flog him, and pay for the hat', zh: '恕', set: 'hat_spared', counsel: ['jiangqin', 'He was covering the armour, Lü Meng. It is our armour. I would have taken the hat myself.'],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['jiangqin', 8] }, { loyalty: ['panzhang', 5] }, { annal: 'In Jiangling a soldier took a straw hat in the rain. Lü Meng had him flogged, and paid for the hat. The town talked about the hat.' }],
              actions: [
                { do: 'rally', in: 'jiangling', faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['lumeng', 'Forty strokes, and ten coins to the woman. He carried me home on his back when I was six years old.', { mood: 'grave' }],
                  ['narrator', 'The army thinks better of him for it. The woman takes the ten coins, and that night she bars the door as before.'],
                ] },
                { do: 'toast', text: 'The army is glad of it: fresh ranks at Jiangling.' },
              ] },
          ] },
      ],
    },
    {
      id: 'lord_comes', trigger: 'week', when: { since: { law_over: 1 } },
      actions: [
        { do: 'join', officer: 'sunquan', faction: 'wu', city: 'jiangling', troops: 1 },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Sun Quan comes up the river. In the prison is Yu Jin of Wei, whom Guan Yu took alive out of the flood. His beard has gone quite white.'],
          ['sunquan', 'Take off his chains. Bring him a horse. He will ride beside me.'],
          ['yufan', 'A surrendered man, with his horse\'s head level with our lord\'s? Get back! Get back, you!', { mood: 'angry' }],
          ['yujin', 'He is right. I have thought so every day since the water.', { mood: 'grief' }],
          ['sunquan', 'He is not right, he is only loud. Yu Fan, put down the whip.', { mood: 'grave' }],
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'All the officials of Jing come to bow, except one. Pan Jun is in bed with his face in the pillow. Sun Quan has him carried in, bed and all.'],
          ['panjun', "I was Guan Yu's secretary, and he never liked me. I would still sooner look at this pillow than at you.", { mood: 'grief' }],
          ['sunquan', 'Pan Jun, great men have changed lords before, and been the better ministers for having minded it so much.'],
          ['narrator', "Sun Quan takes out his own handkerchief, and dries the man's face. Pan Jun gets up. By evening he is running the whole commandery."],
        ] },
        { do: 'effects', list: [{ rep: { virtue: 4 } }, { annal: 'Pan Jun would not get out of bed for Sun Quan, so Sun Quan had the bed brought in, and dried his tears with his own handkerchief.' }] },
        { do: 'supply', gold: 80, food: 80 },
        { do: 'toast', text: 'Sun Quan takes the field. Pan Jun opens the books of Jing: 80 gold and 80 food.' },
      ],
    },
    {
      id: 'the_gorges', trigger: 'week', when: { owner: { jiangling: 'player' }, notFlag: 'gorge_talk', serves: { luxun: 'wu' } },
      actions: [
        { do: 'flag', set: 'gorge_talk' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['luxun', 'Jing has two more doors, General. Yiling is where the river comes out of the gorges. If Liu Bei sends help, that is where it will arrive.'],
          ['luxun', 'And Linju, on the hill road to the west. If Guan Yu ever wants to go home without meeting anybody, he will go that way.'],
          ['lumeng', 'You have thought about how he will leave.', { mood: 'grave' }],
          ['luxun', 'I wrote to him for a month, sir. I began by flattering him. By the end I meant it.', { mood: 'grave' }],
        ] },
        { do: 'objective', text: 'Take Yiling, to shut the gorges, and Linju, to shut the hill road. Hold Jiangling against Guan Yu.', towns: ['yiling', 'linju'], then: 'Yiling and Linju are yours, and both roads west are shut. Hold Jiangling against Guan Yu.', hold: ['jiangling'] },
      ],
    },
    {
      id: 'yiling_taken', trigger: 'capture', when: { city: 'yiling', to: 'player' },
      actions: [
        { do: 'effects', list: [{ annal: 'Lu Xun shut the gorges at Yiling. Whatever Liu Bei sends to Jing now, he will have to send through him.' }] },
        { do: 'dialogue', place: 'yiling', lines: [
          ['narrator', 'Above Yiling the river comes out between two walls of rock, green and very fast. There is room there for about one boat at a time.'],
          ['luxun', 'Please have somebody draw me a map of this place. The hills, the woods, the wind in summer. ...I cannot tell you why. Not yet.'],
        ] },
      ],
    },
    // ───────── Guan Yu turns round ─────────
    {
      id: 'turns_late', trigger: 'week', when: { since: { towers_over: 4 }, notFlag: 'guan_turns' },
      actions: [
        { do: 'dialogue', place: 'sizhong', lines: [
          ['narrator', "At Fan, Cao Cao's general Xu Huang has come up with fresh men. He rides out alone, and talks to Guan Yu about old times across the ditch."],
          ['guanyu', 'Xu Huang. We have both gone grey.'],
          ['narrator', 'Then Xu Huang turns to his men. "A thousand gold for Guan Yu\'s head!" he calls. "We are old friends, General, but I serve my country."'],
          ['liaohua', 'My lord! There are arrows in the camp, with a letter on every one. They say that Jiangling fell long ago!', { mood: 'grief' }],
          ['guanyu', 'It is a trick of Cao Cao\'s. Jiangling has towers all along the river. ...Has anybody seen a beacon?', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'guan_turns' },
      ],
    },
    {
      id: 'turns_alarm', trigger: 'week', when: { flag: 'alarm', since: { towers_over: 1 }, notFlag: 'guan_turns' },
      actions: [
        { do: 'rally', in: 'sizhong', faction: 'shu', troops: 0.3 },
        { do: 'dialogue', place: 'sizhong', lines: [
          ['guanping', 'Father, the hills are on fire. All of them. It is the beacons.'],
          ['guanyu', 'So. That schoolboy Lu Xun has finished his lessons.', { mood: 'angry' }],
          ['guanyu', 'Turn the army round. Leave the tents. Leave Cao Ren the tents! I will be in Jiangling before the ash is cold.', { mood: 'angry' }],
        ] },
        { do: 'flag', set: 'guan_turns' },
      ],
    },
    {
      id: 'turns', trigger: 'week', when: { flag: 'guan_turns', notFlag: 'coming_home' },
      actions: [
        { do: 'flag', set: 'coming_home' },
        { do: 'flag', set: 'melting' },
        { do: 'relation', a: 'wu', b: 'shu', rel: 'hostile' },
        { do: 'move', officers: JING_ARMY, city: 'maicheng' },
        { do: 'ai', faction: 'shu', aggression: 0.8, graceWeeks: 0 },
        { do: 'objective', text: 'Guan Yu is coming home. Hold Jiangling. Take Yiling and Linju behind him.', towns: ['yiling', 'linju'], then: 'Guan Yu is coming home, and every road behind him is shut. Hold Jiangling.', hold: ['jiangling'] },
        { do: 'toast', text: '<b>Guan Yu has turned round.</b> His army is at Maicheng, and it wants Jiangling back.' },
      ],
    },
    { // he sends to ask Lü Meng why, and every rider comes back with letters from home
      id: 'envoys', trigger: 'week', when: { since: { coming_home: 1 }, owner: { jiangling: 'player' }, serves: { lumeng: 'wu' }, notFlag: 'maicheng_shut' },
      actions: [
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Guan Yu sends a rider to ask Lü Meng why he has broken the alliance. Lü Meng gives the man dinner, and lets him walk about the town.'],
          ['lumeng', 'When Guan Yu and I were neighbours I thought the world of him. I still do. But I have my orders. Tell him that, and take these with you.'],
          ['narrator', 'It is a sack of letters from home. The baby has a tooth. The roof is mended. A Wu soldier carries the water, and will take no coin for it.'],
          ['zhaolei', 'You let the rider read them out in camp, sir? All of them?', { mood: 'grave' }],
          ['guanping', 'The men were already standing round him, Zhao Lei. What was I to do?', { mood: 'grief' }],
        ] },
        { do: 'effects', list: [{ annal: "Guan Yu's messengers came back from Jiangling with their arms full of letters from home. After that his soldiers began to slip away." }] },
      ],
    },
    { id: 'melts_fast', trigger: 'week', once: false, when: { since: { melting: 0, doors_open: 0 }, owner: { jiangling: 'player' } }, actions: [{ do: 'losses', officers: JING_ARMY, troops: 0.86 }] },
    { id: 'melts_slow', trigger: 'week', once: false, when: { flag: 'melting', notFlag: 'doors_open', owner: { jiangling: 'player' } }, actions: [{ do: 'losses', officers: JING_ARMY, troops: 0.94 }] },
    // ───────── the voices ─────────
    {
      id: 'voices', trigger: 'week', when: { since: { coming_home: 2 }, notFlag: 'voices_go', owner: { jiangling: 'player' }, serves: { jiangqin: 'wu', guanyu: 'shu' } },
      actions: [
        { do: 'flag', set: 'voices_go' },
        { do: 'move', officers: ['jiangqin', 'zhoutai'], city: 'jiangling' },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['narrator', 'It is dusk on the road to Jiangling. Jiang Qin of Wu bars it with three thousand men. Guan Yu lifts his blade and comes on.'],
          ['jiangqin', 'Guan Yu! Give it up!'],
          ['guanyu', 'I am a general of the Han. I do not bow to Wu. Stand aside!', { mood: 'angry' }],
          ['narrator', 'Then the hills begin to call. His soldiers\' families are on every slope, with lanterns. "Third Son! Ah Niu! It is your mother! Come home!"'],
          ['jiangqin', 'Do not chase the ones who run. Only hold this road, and let them hear it.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'voices_fight' },
        VOICES_FIGHT,
      ],
    },
    { id: 'voices_again', trigger: 'week', once: false, when: { flag: 'voices_fight' }, actions: [VOICES_FIGHT] },
    {
      id: 'voices_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'jiangqin', flag: 'voices_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: WALL, foePower: 0.95, time: 'dusk', place: 'pass', loseFate: 'fled', title: 'The Voices on the Hill', titleZh: '山上呼兒', music: 'duel',
        held: { gen: 0.65, zh: '喚歸', en: 'THEY ARE GOING HOME', zh1: '歸', done: 'The road is held', line: 'Behind Guan Yu, a company at a time, the lanterns are going down the hill the other way.', log: 'Jiang Qin held the Jiangling road until Guan Yu\'s army had gone home.',
          msg: '<b>Hold the road.</b> You do not have to beat Guan Yu. Stand in front of him until the clock runs out, while the hills call his army home.' } }],
    },
    {
      id: 'voices_held', trigger: 'battle_end', when: { att: 'guanyu', def: 'jiangqin', flag: 'voices_fight', escaped: true },
      actions: [
        { do: 'losses', officers: JING_ARMY, troops: 0.5 },
        { do: 'effects', list: [{ loyalty: ['jiangqin', 5] }, { deed: ['jiangqin', 'Held the Jiangling road in front of Guan Yu while the hills called his army home.'] }, { annal: 'At dusk the families of Jing stood on the hills and called their sons home by name. Half of Guan Yu\'s army was gone by dark.' }] },
        { do: 'toast', text: '<b>Half of Guan Yu\'s army goes home in the dark.</b>' },
      ],
    },
    {
      id: 'voices_broken', trigger: 'battle_end', when: { att: 'guanyu', def: 'jiangqin', flag: 'voices_fight', escaped: false },
      actions: [
        { do: 'losses', officers: JING_ARMY, troops: 0.72 },
        { do: 'effects', list: [{ annal: 'Guan Yu rode through Jiang Qin\'s line as if it were a hedge. When he looked round, a third of his army had stayed to listen to the hills.' }] },
        { do: 'toast', text: 'Guan Yu breaks through. Behind him, a third of his men have stopped to listen.' },
      ],
    },
    {
      id: 'voices_done', trigger: 'battle_end', when: { att: 'guanyu', def: 'jiangqin', flag: 'voices_fight' },
      actions: [
        { do: 'unflag', set: 'voices_fight' },
        { do: 'flag', set: 'voices_over' },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['zhoucang', 'They are deserting, my lord! Shall I shoot?', { mood: 'angry' }],
          ['guanyu', 'At what? At their mothers?', { mood: 'grave' }],
        ] },
      ],
    },
    // ───────── Maicheng ─────────
    {
      id: 'maicheng', trigger: 'week', when: { flag: 'voices_over', notFlag: 'maicheng_shut', owner: { jiangling: 'player', yiling: 'player', linju: 'player' }, serves: { panzhang: 'wu' } },
      actions: [
        { do: 'flag', set: 'maicheng_shut' },
        { do: 'unflag', set: 'melting' },
        { do: 'owner', city: 'maicheng', faction: 'shu' },
        { do: 'move', officers: ['guanyu', 'guanping', 'zhoucang', 'zhaolei', 'wangfu'], city: 'maicheng' },
        { do: 'status', officer: 'liaohua', status: 'reserve' },
        { do: 'losses', officers: ['guanyu', 'guanping', 'zhoucang', 'zhaolei', 'wangfu'], troops: 0.35 },
        { do: 'ai', faction: 'shu', aggression: 0, holds: ['guanyu', 'guanping', 'zhoucang', 'zhaolei', 'wangfu'] },
        { do: 'camera', city: 'maicheng', distance: 34 },
        { do: 'narrate', lines: [
          'Every road is shut to Guan Yu: Jiangling, the gorges, and the hills. He leads the last of his army into Maicheng, a town with a mud wall.',
          'Liao Hua cuts his way out to ask for help at Shangyong, where Liu Bei has an army. They give him a cup of tea, and a great many reasons.',
        ] },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['narrator', 'It snows. An unarmed man on a donkey comes to the gate. It is Zhuge Jin.'],
          ['zhugejin', 'General. Everything you held is gone. There are three hundred men behind you, and no rice. Come over to us, and keep Jing. My lord means it.'],
          ['guanyu', 'I was a common soldier from Xieliang, and my lord treated me as his own brother. Shall I betray him, and serve his enemy?', { mood: 'grave' }],
          ['guanyu', 'Jade can be broken, but it stays white. Bamboo can be burned, but its joints stay straight. My body may fall. My name will not.', { mood: 'grave' }],
          ['guanping', 'Let me kill him, Father.', { mood: 'angry' }],
          ['guanyu', 'His brother is with ours, in the west. Let him go back the way he came. ...Go home, Zhuge Jin. The snow is getting deep.', { mood: 'wry' }],
          ['zhugejin', 'It took me all day to ride ten li, General. I did not want to get here.', { mood: 'grief' }],
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['sunquan', 'He is a loyal man.', { mood: 'grave' }],
          ['lumeng', 'Yes, my lord. We attack on three sides, and leave him the north gate. He does not like small roads. He will take one tonight.'],
          ['panzhang', 'And at the end of the small road?'],
          ['lumeng', 'You. And some rope.', { mood: 'grave' }],
        ] },
        { do: 'objective', text: 'Guan Yu is shut in Maicheng. He will try the road to Linju by night. Be there.' },
      ],
    },
    {
      id: 'rope', trigger: 'week', when: { since: { maicheng_shut: 1 }, notFlag: 'guan_taken', serves: { panzhang: 'wu', guanyu: 'shu' } },
      actions: [
        { do: 'flag', set: 'rope_fight' },
        { do: 'move', officers: ['panzhang', 'mazhong', 'zhuran'], city: 'linju' },
        { do: 'rally', in: 'linju', faction: 'wu', troops: 0.4 },
        { do: 'dialogue', place: 'maicheng', lines: [
          ['wangfu', 'Take the high road, sir. There will be men waiting on the small one.', { mood: 'grave' }],
          ['guanyu', 'Then there will be men waiting. What have I to be afraid of?'],
          ['wangfu', 'I will hold this wall with Zhou Cang. The town may fall, but we shall not yield. Be careful on the road, my lord. We will watch for you.', { mood: 'grief' }],
          ['narrator', 'Guan Yu gets up on Red Hare. He looks back once at the wall, which nobody has ever seen him do. He goes out by the north gate, into snow.'],
        ] },
        ROPE_FIGHT,
      ],
    },
    { id: 'rope_again', trigger: 'week', once: false, when: { flag: 'rope_fight', notFlag: 'guan_taken' }, actions: [
      { do: 'losses', officers: ['guanyu', 'guanping'], troops: 0.7 },
      { do: 'rally', in: 'linju', faction: 'wu', troops: 0.3 },
      { do: 'dialogue', place: 'linju', lines: [['zhuran', 'Guan Yu has turned back into the trees. Half the time he is on foot, leading his horse. He will try again tonight. There is no other road.', { mood: 'grave' }]] },
      ROPE_FIGHT,
    ] },
    {
      id: 'rope_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'panzhang', flag: 'rope_fight' },
      actions: [{ do: 'battle', hero: ROPE, boss: BEARD, foePower: 0.55, fate: 'captured', loseFate: 'fled', time: 'night', weather: 'snow', place: 'pass', title: 'The Road to Linju', titleZh: '臨沮夜雪', music: 'duel' }],
    },
    {
      id: 'taken', trigger: 'battle_end', when: { att: 'guanyu', def: 'panzhang', flag: 'rope_fight', winnerSide: 'player' },
      actions: [
        { do: 'flag', set: 'guan_taken' },
        { do: 'unflag', set: 'rope_fight' },
        { do: 'status', officer: 'guanyu', status: 'reserve' },
        { do: 'status', officer: 'guanping', status: 'reserve' },
        { do: 'dialogue', place: 'linju', lines: [
          ['narrator', "It is nearly dawn. There is snow on the reeds, and a rope stretched among them. Guan Yu's great red horse goes down on its knees."],
          ['mazhong', 'Mind his arm. Mind his arm! ...Sir, I\'m sorry. Is it true? Is it really you? Nobody is ever going to believe me.'],
          ['guanyu', 'What is your name?', { mood: 'grave' }],
          ['mazhong', 'Ma Zhong, sir. You will not have heard of it.'],
          ['guanyu', 'I have not.', { mood: 'grave' }],
          ['narrator', 'His son Guan Ping hears the shouting, and comes back down the road alone to save him. There are ropes and hooks waiting for him too.', { mood: 'grief' }],
        ] },
        { do: 'effects', list: [{ deed: ['mazhong', 'Took Guan Yu alive on the road to Linju, with a rope.'] }, { deed: ['panzhang', 'Stopped Guan Yu on the road to Linju.'] },
          { annal: 'In the snow, on the road to Linju, a rope in the reeds brought down Red Hare. Guan Yu was taken alive by Ma Zhong, of whom nobody had heard.' }] },
      ],
    },
    {
      id: 'rope_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'panzhang', flag: 'rope_fight', winner: 'guanyu' },
      actions: [
        { do: 'move', officer: 'guanyu', city: 'maicheng' },
        { do: 'dialogue', place: 'linju', lines: [
          ['narrator', "Guan Yu goes through Pan Zhang's men like a storm through a fence. But there are ropes on the road behind them too, and he must turn back."],
        ] },
        { do: 'toast', text: 'Guan Yu fights clear, and is still inside the net. He will try again.' },
      ],
    },
    // ───────── the prisoner ─────────
    {
      id: 'prisoner', trigger: 'week', when: { flag: 'guan_taken', notFlag: 'prisoner_over' },
      actions: [
        { do: 'flag', set: 'prisoner_over' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'They bring Guan Yu in at first light. He is fifty-eight years old. He will not kneel, and after a time they stop asking him to.'],
          ['sunquan', 'I have admired you since I was a boy, General. I wanted our two houses to be one. You used to think that there was nobody like you.'],
          ['sunquan', 'How is it that you are here?', { mood: 'grave' }],
          ['guanyu', 'Green eyes, and a purple beard. So you are Sun Quan. I swore an oath in a peach garden, to hold up the Han. What have I to say to you?', { mood: 'angry' }],
          ['guanyu', 'I have fallen into a trap. There is only death. Why waste words?', { mood: 'grave' }],
          ['narrator', 'Sun Quan looks round at his officers. "He is a hero of this age," he says. "I would like to keep him, and treat him well. What do you say?"'],
          ['luxun', "Cao Cao once kept him, my lord. He gave him a marquis's seal, a feast every three days, gold when he mounted, and silver when he got down.", { mood: 'grave' }],
          ['luxun', 'He left all of it on the table, and killed six captains on his way out. And this year Cao Cao nearly moved his capital to get away from him.'],
          ['narrator', 'Sun Quan does not say anything for a long time. It is still snowing. Then he nods, without looking at anybody.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'guanyu', status: 'dead' },
        { do: 'status', officer: 'guanping', status: 'dead' },
        { do: 'item', item: 'greendragon', to: 'panzhang', take: true },
        { do: 'item', item: 'redhare', remove: true },
        { do: 'narrate', lines: [
          'In the twelfth month of the year 219 Guan Yu and his son Guan Ping were put to death at Linju. In the whole army of Wu nobody cheered.',
          'Pan Zhang was given the great blade, and Ma Zhong was given Red Hare. The horse would not eat. It stood facing west, and then it lay down.',
          'At Maicheng they showed the men on the wall what had happened. Wang Fu and Zhou Cang had said they would not surrender, and they did not.',
        ] },
        { do: 'status', officer: 'zhoucang', status: 'dead' },
        { do: 'status', officer: 'wangfu', status: 'dead' },
        { do: 'status', officer: 'zhaolei', status: 'dead' },
        { do: 'owner', city: 'maicheng', faction: 'wu' },
        { do: 'effects', list: [{ annal: 'Sun Quan would have kept Guan Yu. His officers asked him what Cao Cao had got for it. Guan Yu and Guan Ping died in the snow at Linju.' }] },
      ],
    },
    {
      id: 'the_box', trigger: 'week', when: { since: { prisoner_over: 1 }, notFlag: 'box_over' },
      actions: [
        { do: 'flag', set: 'box_over' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Zhang Zhao has come to Sun Quan all the way from Jianye without stopping, at the age of sixty-four, and has forgotten to take off his hat.'],
          ['zhangzhao', 'What have you done, my lord? Liu Bei and his two brothers swore to die on the same day! Now he will come down the river with all of Shu!'],
          ['sunquan', 'I know what they swore, Zhang Zhao. I have been hearing it since daybreak.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'box', kind: 'decision', place: 'jiangling',
          prompt: 'Liu Bei will come for his brother with everything he has. What does Sun Quan do with the body of Guan Yu?',
          options: [
            { label: 'Send the head to Cao Cao', zh: '匣', set: 'box_sent', history: true, counsel: ['zhangzhao', 'In a good box, with a respectful letter. Let Liu Bei ask himself who gave the order, and let Cao Cao find somewhere to put it.'],
              effects: [{ remember: 'guan_boxed' }, { rep: { dread: 3 } }, { annal: 'Sun Quan sent Guan Yu\'s head to Cao Cao in a wooden box. Cao Cao understood the present perfectly, and buried it as a prince is buried.' }],
              actions: [{ do: 'dialogue', place: 'jiangling', lines: [
                ['sunquan', 'A present, then. For the most suspicious man in the world.', { mood: 'grave' }],
                ['narrator', 'Cao Cao opens the box. "I hope that you have been well, General," he says. He has a body carved to go with it, and puts Wei into mourning.'],
                ['luxun', 'He has seen through it, my lord. He is weeping very loudly, so that Liu Bei will hear him and not blame him.'],
              ] }] },
            { label: 'Bury him here, as a lord', zh: '葬', set: 'box_buried', counsel: ['lumeng', 'He was my neighbour for three years, my lord. Let him lie where I can go and see him.'],
              effects: [{ remember: 'guan_buried' }, { rep: { virtue: 5 } }, { annal: 'Sun Quan buried Guan Yu whole, at Dangyang, with the honours of a lord. The people of Jing came from far away. Nobody had told them to.' }],
              actions: [{ do: 'dialogue', place: 'jiangling', lines: [
                ['sunquan', 'Whole. Under a proper hill, with pines on it. I ordered it, and I will say that I ordered it.', { mood: 'grave' }],
                ['narrator', 'The people of Jiangling come out in the snow, and stand along the road in white. Sun Quan sees how many there are. He takes his hat off too.'],
                ['zhangzhao', 'It is very handsome, my lord. It will not stop Liu Bei.', { mood: 'grave' }],
                ['sunquan', 'I know.', { mood: 'grave' }],
              ] }] },
          ] },
        { do: 'objective', text: 'Jing is Wu\'s. There is to be a feast for Lü Meng.' },
      ],
    },
    { id: 'feast', trigger: 'week', when: { since: { box_over: 1 }, notFlag: 'jing_won' }, actions: WON },

    // ───────── by the lamp ─────────
    {
      id: 'night_books', trigger: 'week', when: { since: { gorge_talk: 2 }, notFlag: 'maicheng_shut', serves: { lumeng: 'wu', luxun: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'jiangling', pair: ['lumeng', 'luxun'], title: 'The Margin', effects: [{ loyalty: ['luxun', 5] }], lines: [
          ['luxun', 'You have written in the margin here, sir. "He does not look down." Is that about Guan Yu?'],
          ['lumeng', 'It is about everybody who has ever lost. I put it in the margin of all of them. Zhou Yu told me to look for the thing they have in common.'],
          ['luxun', 'And what will they write about you?'],
          ['lumeng', 'That I went in by the back door. ...It was the only one that was open, Lu Xun.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'night_pirates', trigger: 'week', when: { since: { ill: 1 }, notFlag: 'coming_home', serves: { zhoutai: 'wu', jiangqin: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'lukou', pair: ['zhoutai', 'jiangqin'], title: 'The River Trade', effects: [{ loyalty: ['zhoutai', 5] }], lines: [
          ['jiangqin', "Do you remember when we were river thieves? We lay in the reeds, and somebody else's soldiers sat in the boats."],
          ['zhoutai', 'Yes.'],
          ['jiangqin', 'We used to watch for the boats that sat too low in the water. Those were merchants with something heavy in the hold.'],
          ['zhoutai', 'I told Lü Meng that. He has put stones in the empty boats, so that they all sit the same.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 19, notFlag: 'guan_taken' },
      actions: [{ do: 'dialogue', lines: [['luxun', 'The ice has gone from the rivers of Shu, General, and Liu Bei has heard by now. We have five weeks before the gorges are full of his boats.', { mood: 'grave' }]] }],
    },
  ],
};
