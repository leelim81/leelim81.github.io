// Chronicle, Shu path, Chapter 3: "The Sleeping Dragon" (200-207 AD).
// One brother on a hill with an army round it, one at an enemy's table, and one shouting in the hills. Guan Yu makes
// three conditions, stands outside a door all night, pays for his keep with a head, hangs up his seal, and rides home
// through five gates; at the end of it his own brother comes at him with a spear. Then seven years on a small border,
// a horse that jumps a river, a man who sings in the market, a wood that is in the way, and a boy at a gate who says
// that his master is out.
//
// Flags: hill_over · guest · baima_over · rides (he may march) · ferry_over · dun_over · woniu_over · drums_over ·
// jing (Liu Bei holds Xinye) · thighs · tan_over · xushu_in · lv_come · gates_over · fan_taken · trees_done ·
// visit_one · visit_two · dragon_wakes (won).
import { CAST, who } from '../cast.js';

const say = (place, lines, scene) => ({ do: 'dialogue', ...(place && { place }), ...(scene && { scene }), lines });
const [GRAVE, ANGRY, GRIEF, WRY] = ['grave', 'angry', 'grief', 'wry'].map((mood) => ({ mood }));

const SHU = { armor: '#2f7a4a', trim: '#c9b45a', cloth: '#1f4a30', plume: '#8fe0a0' };
const WEI = { armor: '#2f6fd6', trim: '#d8b45a', cloth: '#1c3f7a', plume: '#8fb6ff' };

// 1. A small hill outside Xiapi, and everybody Cao Cao has standing round the bottom of it.
const HILL_FIGHT = { do: 'fight', att: 'xuchu', def: 'guanyu', road: ['house', 'xuchang'], sup: { xuchu: ['xiahoudun'] } };
// 2. A man under a parasol.
const BAIMA_FIGHT = { do: 'fight', att: 'guanyu', def: 'yanliang', road: ['ferry', 'baima'], sup: {} };
// 3. Xiahou Dun has not been told.
const DUN_FIGHT = { do: 'fight', att: 'xiahoudun', def: 'guanyu', road: ['woniu', 'ferry'], sup: {} };
// 4. Three drums, or none.
const DRUM_FIGHT = { do: 'fight', att: 'guanyu', def: 'caiyang', road: ['gucheng', 'woniu'], sup: {} };
const LANCE_FIGHT = { do: 'fight', att: 'zhangfei', def: 'caiyang', road: ['gucheng', 'woniu'], sup: {} };
// 5. The west gate, which has only a river outside it.
const TAN_FIGHT = { do: 'fight', att: 'caimao', def: 'liubei', road: ['xiangyang', 'longzhong'], sup: { caimao: ['kuaiyue'] } };
// 6. In at the south-east, and out at the west.
const GATES_FIGHT = { do: 'fight', att: 'zhaoyun', def: 'caoren', road: ['xinye', 'fancheng'], sup: { zhaoyun: ['guanyu', 'zhangfei'], caoren: ['lidian'] } };

const HILL = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.3, secs: 25, zh: '義', en: 'NOT DOWN THIS HILL', line: 'I was told to hold Xiapi. This is as much of it as I have left. Come up, then.' };
const PARASOL = { at: 0.6, heal: 0.15, atk: 1.3, def: 1.15, secs: 20, zh: '斬', en: 'ONE HEAD, AS AGREED', line: 'I owe Lord Cao for a horse and a coat. Yan Liang! Your head will pay for both!' };
const ARROW = { at: 0.45, heal: 0.25, atk: 1.2, def: 1.2, secs: 20, zh: '拔箭', en: 'WITH THE OTHER HAND', line: 'You have had one arm of mine. Now meet the other.' };
const THIRTY = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.25, secs: 25, zh: '歸心', en: 'I AM GOING HOME', line: 'I have come through five gates, General. You are not even a gate.' };
const DILU = { at: 0.55, heal: 0.2, atk: 1.15, def: 1.3, secs: 25, zh: '的盧', en: 'NOW, DILU', line: 'Dilu! Dilu! Today you will be the death of me!' };
const LOCK = { at: 0.55, heal: 0.18, atk: 1.15, def: 1.2, secs: 25, zh: '金鎖', en: 'THE LOCK TURNS', line: 'Shut the Life gate! Shut Scene! Shut all of them, and keep him in there!' };
const AGAIN = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.15, secs: 25, zh: '再入', en: 'IN AGAIN', line: 'Zhao Zilong of Changshan! In at the south-east, and out at the west!' };

// A night behind a gate that is his: his men come up, and the ladies see to whatever is bleeding.
const rest = (city) => ({ do: 'join', officer: 'guanyu', faction: 'shu', city, troops: 0.9 });

const SOUTH = ['house', 'dongling', 'luoyang', 'sishui', 'xingyang', 'ferry', 'woniu', 'gucheng'];

// Gucheng, when it is over: one brother on his knees, and the other trying to get him up.
const RECONCILED = [
  { do: 'flag', set: 'drums_over' },
  { do: 'owner', city: 'gucheng', faction: 'shu' },
  { do: 'join', officer: 'zhangfei', faction: 'shu', city: 'gucheng', troops: 0.8 },
  { do: 'move', officers: ['guanyu', 'sunqian', 'zhoucang'], city: 'gucheng' },
  say('gucheng', [
    ['narrator', 'They catch the boy who was carrying Cai Yang\'s flag. Zhang Fei asks him about Xuchang, and asks him again, and a third time.'],
    ['narrator', 'So the boy tells it: the three conditions, the wall down the middle of the house, the gold with the seals on, the coat on top of the coat.'],
    ['zhangfei', 'Every three days, he came and asked how you were? Through a door?', GRAVE],
    ['ganfuren', 'For half a year, Third Brother. In the rain, sometimes.'],
    ['zhangfei', 'Second Brother. Hit me.', GRIEF],
    ['guanyu', 'Get up, Yide. You are frightening the horses.'],
    ['zhangfei', 'Hit me, or I won\'t stop crying!', GRIEF],
    ['narrator', 'It can be heard on Crouching Ox Hill. The bandits up there think that somebody has died.'],
  ]),
  { do: 'toast', text: '<b>Zhang Fei opens Gucheng.</b> Two brothers out of three.' },
];

// The road to Jing: everybody who is left, and a small town that nobody wants to stand in.
const TO_JING = [
  { do: 'flag', set: 'jing' },
  { do: 'date', year: 201, season: 'Autumn' },
  { do: 'narrate', lines: [
    'They have Runan for a season. Then Cao Cao, who has finished with Yuan Shao, comes down in person and takes it back in an afternoon.',
    'Liu Bei sits on the bank of the Han with a thousand men, eating a sheep that some fishermen have given him. It is all there is.',
  ], scene: 'river' },
  say(null, [
    ['liubei', 'Any one of you could have been a minister to a king. You came with me, and I have not got enough ground to stand a needle in.', GRIEF],
    ['guanyu', 'The founder of the Han lost to Xiang Yu again and again. Then he won once, and it lasted four hundred years. Do not lose heart, Brother.', WRY],
    ['sunqian', 'Liu Biao of Jing is across this river. He has nine commanderies, a great many books, and your surname. I will go and ask.'],
  ], 'river'),
  { do: 'owner', city: 'xinye', faction: 'shu' },
  { do: 'move', officers: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'sunqian', 'jianyong', 'mizhu', 'guanping', 'zhoucang'], city: 'xinye' },
  ...SOUTH.map((city) => ({ do: 'owner', city, faction: 'wei' })),
  { do: 'relation', a: 'shu', b: 'wei', rel: 'hostile' },
  { do: 'rally', in: 'xinye', faction: 'shu', troops: 0.35 },
  { do: 'supply', gold: 120, food: 220 },
  { do: 'unflag', set: 'no_xinye' },
  say('xinye', [
    ['narrator', 'Liu Biao comes out thirty li to meet him, weeps a little, and gives him a town called Xinye. It is the one nearest to Cao Cao.'],
    ['liubiao', 'You and I are cousins of a kind. I have wanted somebody on that border whom I could sleep behind.'],
    ['liubei', 'It has a gate, and the gate is ours to shut. I have been under other people\'s roofs since the spring before last.', GRAVE],
  ]),
  { do: 'effects', list: [{ annal: '201. Liu Bei crossed the Han with a thousand men. Liu Biao of Jing gave him Xinye, a small town that faced north.' }] },
  { do: 'objective', text: 'Hold Xinye. The men need drill, the fields need hands, and Cao Ren is at Fancheng.' },
];

export default {
  id: 'shu_03_longzhong',
  path: 'shu',
  chapter: 3,
  title: 'The Sleeping Dragon',
  zh: '三顧茅廬',
  year: 200,
  season: 'Spring',
  player: 'shu',
  act: { n: 2, zh: '臥龍出山', en: 'The Sleeping Dragon Wakes' },
  // the novel's own chapter 27, first half, and chapter 37, second half
  couplet: { zh: '美髯公千里走單騎　劉玄德三顧草廬中', en: 'The Lord of the Beautiful Beard rides a thousand li alone. Liu Xuande calls three times at a house of straw.' },
  blurb: 'The brothers are scattered, and Guan Yu is a guest in the wrong house. The road home has five gates on it. At the far end is a hut in the snow.',
  region: { lon: [110.4, 116.2], lat: [31.0, 35.8] },
  camera: { city: 'house', distance: 60 },
  resources: { gold: 120, food: 260 },
  castleScale: 0.78,
  ending: { victory: { zh: '三分隆中', city: 'longzhong' }, defeat: { zh: '龍臥不起', city: 'xinye' } },

  factions: {
    shu: { id: 'shu', name: 'Liu Bei', title: 'Brothers of the Peach Garden', zh: '劉', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'xinye', ai: 'player' },
    // Cao Cao is his host until the passes are behind him, and nobody's friend after that (`lv_come` wakes his generals)
    wei: { id: 'wei', name: 'Cao Cao', title: 'Chancellor of the Han', zh: '曹', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xuchang', ai: 'normal', aggression: 0, graceWeeks: 99, maxPlans: 1, maxAttackers: 2 },
    guards: { id: 'guards', name: 'the Five Passes', title: 'Guards of the Five Passes', zh: '關', ruler: 'qinqi', color: '#7a5ac8', color2: '#c0b0ff', major: false, capital: 'ferry', ai: 'passive', aggression: 0 },
    yuan: { id: 'yuan', name: 'Yuan Shao', title: 'Lord of Hebei', zh: '袁', ruler: 'yuanshao', color: '#e0b03a', color2: '#ffe08a', major: false, capital: 'baima', ai: 'passive', aggression: 0 },
    liubiao: { id: 'liubiao', name: 'Liu Biao', title: 'Governor of Jing', zh: '荊', ruler: 'liubiao', color: '#b95c9e', color2: '#e8a0d0', major: false, capital: 'xiangyang', ai: 'passive', aggression: 0 },
  },
  relations: [['shu', 'wei', 'ally'], ['guards', 'wei', 'ally'], ['shu', 'liubiao', 'ally'], ['wei', 'liubiao', 'neutral'], ['wei', 'yuan', 'neutral'], ['guards', 'yuan', 'neutral'],
    ['guards', 'liubiao', 'neutral'], ['yuan', 'liubiao', 'neutral']],

  cities: [
    { id: 'xuchang', name: 'Xuchang', zh: '許昌', lon: 113.7, lat: 33.75, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 5 },
    { id: 'house', name: 'The Divided House', zh: '兩院', lon: 114.6, lat: 33.55, size: 1, kind: 'camp', role: 'village', owner: 'shu', fort: 1 },
    { id: 'dongling', name: 'Dongling Pass', zh: '東嶺關', lon: 112.75, lat: 33.65, size: 1, kind: 'gate', role: 'gate', owner: 'guards', fort: 1 },
    { id: 'luoyang', name: 'Luoyang', zh: '洛陽', lon: 111.85, lat: 34.45, size: 2, kind: 'city', role: 'city', owner: 'guards', fort: 1 },
    { id: 'sishui', name: 'Sishui Pass', zh: '汜水關', lon: 112.8, lat: 34.6, size: 1, kind: 'gate', role: 'gate', owner: 'guards', fort: 1 },
    { id: 'xingyang', name: 'Xingyang', zh: '滎陽', lon: 113.75, lat: 34.6, size: 1, kind: 'city', role: 'market', owner: 'guards', fort: 1 },
    { id: 'ferry', name: 'Yellow River Ferry', zh: '黃河渡口', lon: 114.6, lat: 34.75, size: 1, kind: 'camp', role: 'ford', owner: 'guards', fort: 0 },
    { id: 'baima', name: 'Baima', zh: '白馬', lon: 115.55, lat: 35.25, size: 1, kind: 'camp', role: 'camp', owner: 'yuan', fort: 1 },
    { id: 'woniu', name: 'Crouching Ox Hill', zh: '臥牛山', lon: 115.4, lat: 34.2, size: 1, kind: 'camp', role: 'camp', owner: null, fort: 0 },
    { id: 'gucheng', name: 'Gucheng', zh: '古城', lon: 115.45, lat: 33.15, size: 1, kind: 'city', role: 'granary', owner: null, fort: 1 },
    { id: 'wan', name: 'Wan', zh: '宛城', lon: 112.2, lat: 33.1, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 3 },
    { id: 'xinye', name: 'Xinye', zh: '新野', lon: 112.95, lat: 32.9, size: 1, kind: 'city', role: 'barracks', owner: 'liubiao', fort: 3 },
    { id: 'fancheng', name: 'Fancheng', zh: '樊城', lon: 112.25, lat: 32.3, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 4 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 111.85, lat: 31.7, size: 3, kind: 'city', role: 'metro', owner: 'liubiao', fort: 5 },
    { id: 'longzhong', name: 'Longzhong', zh: '隆中', lon: 111.0, lat: 31.85, size: 1, kind: 'camp', role: 'village', owner: 'liubiao', fort: 0 },
  ],
  // The road out of Xuchang opens when the seal is on the beam (`rides`); the road south when Zhang Liao has caught up.
  // Wan and Fancheng sit still behind their border until the story has got to them.
  roads: [
    ['house', 'xuchang'], ['xuchang', 'dongling', { lock: 'rides' }], ['dongling', 'luoyang'], ['luoyang', 'sishui'], ['sishui', 'xingyang'], ['xingyang', 'ferry'],
    ['ferry', 'baima', { lock: 'never', by: 'yuan' }], ['ferry', 'woniu', { lock: 'dun_over' }], ['woniu', 'gucheng', { lock: 'drums_over' }],
    ['xuchang', 'wan', { lock: 'never', by: 'wei' }], ['wan', 'xinye', { lock: 'lv_come' }], ['wan', 'fancheng', { lock: 'gates_over' }], ['xinye', 'fancheng', { lock: 'gates_over' }], ['fancheng', 'xiangyang'], ['xiangyang', 'longzhong'],
  ],

  officers: [
    { id: 'guanyu', faction: 'shu', city: 'house', lv: 17, items: ['greendragon'], quote: 'I surrendered to the Han, and not to Cao Cao. If any man says otherwise, let him say it to my face.' },
    // the others, wherever they are
    { id: 'liubei', faction: null, status: 'hidden', city: 'gucheng', lv: 17, elusive: true, find: 'story', items: ['twinswords'], quote: 'I have lost everything I ever had, several times. The people keep coming back.' },
    { id: 'zhangfei', faction: null, status: 'hidden', city: 'gucheng', lv: 17, find: 'story', items: ['serpentspear'], quote: 'I took a town! I asked nicely FIRST! Nobody ever mentions that!' },
    { id: 'zhaoyun', faction: null, status: 'hidden', city: 'gucheng', lv: 17, find: 'story', quote: 'I looked in every province for a lord. He was the one who had nothing.' },
    { ...CAST.sunqian, faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { ...CAST.jianyong, faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { id: 'mizhu', faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story', name: 'Mi Zhu', zh: '糜竺', war: 32, lead: 60, int: 74, troops: ['shield', 'archer'], special: { name: 'Merchant\'s Fortune', zh: '富商義財', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'I had ten thousand servants once. I have never missed any of them.' },
    { id: 'guanping', faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { id: 'zhoucang', faction: null, status: 'hidden', city: 'woniu', lv: 14, find: 'story', look: { ...SHU } },
    { ...CAST.liufeng, faction: null, status: 'hidden', city: 'fancheng', lv: 14, find: 'story' },
    { id: 'xushu', faction: null, status: 'hidden', city: 'xinye', lv: 16, elusive: true, find: 'story', quote: 'I used to settle arguments with a sword. Then I learned to read, and now I start them.' },
    { id: 'zhugeliang', faction: null, status: 'hidden', city: 'longzhong', lv: 17, elusive: true, find: 'story', quote: 'I am a farmer. I also think. It is quiet work, and the one helps the other.' },
    // his host
    { id: 'caocao', faction: 'wei', city: 'xuchang', lv: 20, hold: true, elusive: true },
    { id: 'zhangliao', faction: 'wei', city: 'xuchang', lv: 18, hold: true, elusive: true },
    { id: 'xiahoudun', faction: 'wei', city: 'xuchang', lv: 19, hold: true, elusive: true },
    { id: 'xuchu', faction: 'wei', city: 'xuchang', lv: 19, hold: true, elusive: true },
    { ...CAST.caiyang, faction: null, status: 'reserve', city: 'xuchang', lv: 15 },
    // the five gates, and the six men in them
    { ...CAST.kongxiu, faction: 'guards', city: 'dongling', lv: 12, hold: true },
    { ...CAST.hanfu2, faction: 'guards', city: 'luoyang', lv: 13, hold: true },
    { ...CAST.mengtan, faction: 'guards', city: 'luoyang', lv: 12, hold: true },
    { ...CAST.bianxi, faction: 'guards', city: 'sishui', lv: 14, hold: true },
    { ...CAST.wangzhi, faction: 'guards', city: 'xingyang', lv: 13, hold: true },
    { ...CAST.qinqi, faction: 'guards', city: 'ferry', lv: 15, hold: true },
    // Hebei
    { id: 'yanliang', faction: 'yuan', city: 'baima', lv: 18, hold: true },
    { id: 'yuanshao', faction: null, status: 'hidden', city: 'baima', lv: 18, elusive: true, find: 'story' },
    // Jing, and the men who look at it from Fancheng
    { id: 'liubiao', faction: 'liubiao', city: 'xiangyang', lv: 14, hold: true, elusive: true },
    { id: 'caimao', faction: 'liubiao', city: 'xiangyang', lv: 16, hold: true, elusive: true },
    { ...CAST.kuaiyue, faction: 'liubiao', city: 'xiangyang', lv: 13, hold: true, elusive: true },
    { ...CAST.yiji, faction: 'liubiao', city: 'xiangyang', lv: 11, hold: true, elusive: true },
    { id: 'caoren', faction: 'wei', city: 'fancheng', lv: 19, elusive: true },
    { id: 'lidian', faction: 'wei', city: 'fancheng', lv: 17, elusive: true, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: 'Scholar\'s Ambush', zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I advised against this. Write that down, before we march.' },
    { id: 'lvkuang', faction: 'wei', city: 'wan', lv: 16, name: 'Lü Kuang', zh: '呂曠', war: 70, lead: 64, int: 38, troops: ['cavalry', 'spear'], special: { name: 'A New Coat for Hebei', zh: '河北降將', kind: 'pierce', power: 0.95 }, look: { body: 'big', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'We changed sides once. It did not hurt at all.' },
    { id: 'lvxiang', faction: 'wei', city: 'wan', lv: 15, name: 'Lü Xiang', zh: '呂翔', war: 66, lead: 62, int: 42, troops: ['shield', 'sword'], special: { name: 'One Left, One Right', zh: '兄弟夾擊', kind: 'sweep', power: 0.95 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'plume', hair: '#2a2018', beard: 'goatee', weapon: 'sword', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'My brother goes left, and I go right. It has always worked before.' },
  ],
  npcs: [
    who('mifuren', 'shu'), who('ganfuren', 'shu'), who('puqing'), who('huban', 'guards'), who('simahui'), who('huangchengyan'), who('tongzi'),
    { id: 'xumu', name: 'Xu Shu\'s mother', zh: '徐母', faction: null, look: { body: 'female', skin: '#e3b48c', armor: '#6a6a70', trim: '#a8a090', cloth: '#3a3a42', helm: 'topknot', hair: '#c8c8c8', beard: 'none', weapon: 'staff', mount: 'none', horse: '#6b4a2e', cape: false } },
    { id: 'cuizhouping', name: 'Cui Zhouping', zh: '崔州平', faction: null, look: { body: 'slim', skin: '#e3b48c', armor: '#7a8a6a', trim: '#c8c8a0', cloth: '#4a5a40', helm: 'topknot', hair: '#2a2018', beard: 'goatee', weapon: 'staff', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'zhugejun', name: 'Zhuge Jun', zh: '諸葛均', faction: null, look: { body: 'slim', skin: '#e8bc94', armor: '#8aa0a8', trim: '#d8e0e0', cloth: '#4a5c66', helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: false } },
  ],

  items: ['greendragon', 'redhare', 'serpentspear', 'twinswords', 'dilu'],
  treasury: [],

  objectives: {
    text: 'Get home. Then find the man who will tell you what home is for.',
    win: [{ type: 'flag', flag: 'dragon_wakes', towns: ['fancheng', 'ferry', 'woniu'], text: 'Bring Zhuge Liang down from Longzhong' }],
    lose: [
      { type: 'lose_city', city: 'xinye', notFlag: 'no_xinye', text: 'Xinye has fallen, and there is nowhere further south that will have him. In a hut at Longzhong a young man looks out at the smoke, and goes back to his book.' },
      { type: 'captured', officer: 'guanyu', rides: true, text: 'Guan Yu has been taken, and this time nobody is offering him three conditions.' },
      { type: 'captured', officer: 'liubei', rides: true, text: 'Liu Bei has been taken. There is a hut at Longzhong with nobody at the gate.' },
      { type: 'deadline', week: 17, unless: 'drums_over', text: 'The gates have been warned, and doubled, and warned again. Guan Yu is still on the wrong side of the last one when the snow comes, and Liu Bei has moved on.' },
      { type: 'deadline', after: 'jing', weeks: 13, unless: 'fan_taken', text: 'Cao Ren has had all the time he wanted. The whole north is at Fancheng now, and one small town is standing in front of it.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.85, enemyRecruit: 0.85 }, normal: { enemyPower: 1.43, enemyRecruit: 1.1 }, hard: { enemyPower: 1.5, enemyRecruit: 1.25 } },

  story: {
    victory: 'He told his brother not to let the fields go to weeds, and that he would be back when it was finished. He was twenty-seven. He took a fan, and a boy to carry the books.',
    teaser: 'Xiahou Dun comes south with a hundred thousand men to see what a farmer can do. The farmer asks for a seal, and a sword, and some dry reeds. Listen to the next chapter: The Bridge at Changban.',
    defeat: 'Somebody has to be on the road, and somebody has to be at home when he calls. This time nobody called.',
  },

  onMemory: {
    xu_thrice: { line: ['narrator', 'Liu Bei was offered Xu province three times before he would take it. Cao Cao has taken it once, and did not ask.'] },
    xu_first: { line: ['narrator', 'Liu Bei took Xu province the first time that it was held out to him. Now it has been taken from him, as quickly.'] },
    girdle_signed: { line: ['narrator', 'There is a strip of silk with Liu Bei\'s name on it, in the Emperor\'s blood. Everybody else whose name is on it is dead.'] },
    plum_thunder: { line: ['narrator', 'Cao Cao once saw a man drop his chopsticks at the thunder. He has thought about it since, and brought an army.'] },
  },

  events: [
    // ───────── a small hill ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'flag', set: 'no_xinye' }, // the rule about losing Xinye waits until there is a Xinye to lose
        { do: 'narrate', lines: [
          'The first month of 200. Cao Cao has taken Xu province in nine days. Liu Bei is gone, and nobody knows where. So is Zhang Fei.',
          'Guan Yu is not gone. He was tricked out of Xiapi by an army that ran away from him, and he is on top of a small hill, in the snow.',
        ], scene: 'snow' },
        say(null, [
          ['narrator', 'Three hundred men, and no water. The whole of Cao Cao\'s army is standing round the bottom, stamping its feet.'],
          ['guanyu', 'Is that smoke from the town?', GRAVE],
          ['narrator', 'It is only cooking. But his brother\'s two wives are inside those walls, and he was the one who was told to guard them.'],
          ['xuchu', 'Ho! Up there! The Chancellor says no scratches on you! Not one! ...How am I meant to do that?'],
        ], 'snow'),
        { do: 'flag', set: 'hill_fight' },
        HILL_FIGHT,
      ],
    },
    { id: 'hill_again', trigger: 'week', once: false, when: { flag: 'hill_fight' }, actions: [HILL_FIGHT] },
    {
      id: 'hill_battle', trigger: 'battle_start', once: false, when: { att: 'xuchu', def: 'guanyu', flag: 'hill_fight' },
      actions: [{ do: 'battle', endure: 50, hunt: true, hero: HILL, foePower: 1.3, time: 'dusk', weather: 'snow', place: 'pass', loseFate: 'fled', title: 'The Hill outside Xiapi', titleZh: '土山被圍', music: 'duel',
        held: { gen: 0.5, zh: '義', en: 'STILL ON THE HILL', zh1: '守', done: 'Still on the hill', line: 'It gets too dark to see him. Nobody at the bottom feels like going up to look.', log: 'Guan Yu held the hill outside Xiapi until dark.',
          msg: '<b>Stay on the hill.</b> They come up from every side at once. Keep on your feet until it is dark.' } }],
    },
    {
      id: 'hill_done', trigger: 'battle_end', when: { att: 'xuchu', def: 'guanyu', flag: 'hill_fight' },
      actions: [
        { do: 'unflag', set: 'hill_fight' },
        { do: 'flag', set: 'hill_over' },
        { do: 'move', officer: 'guanyu', city: 'house' },
        say(null, [
          ['narrator', 'At first light one man comes up the hill on foot. He has left his sword at the bottom.'],
          ['guanyu', 'Wenyuan. Have you come to fight me?'],
          ['zhangliao', 'You knelt for my life at White Gate. I have come to stop you throwing yours away.'],
          ['zhangliao', 'You swore to die on the same day as your brother. If he is alive, you have left him to do it by himself.'],
          ['zhangliao', 'He gave you his wives to look after. They will hear about it from a stranger. And you can read, and fight, and you want to be a song.'],
          ['narrator', 'Guan Yu looks at the town for a long time. The snow has settled on his shoulders, and he has not noticed.'],
          ['guanyu', 'Three things, then. I surrender to the Han, and not to Cao Cao. My brother\'s wives have his full pay, and nobody goes through their door.'],
          ['guanyu', 'And on the day that I hear where he is, I go to him, if it is ten thousand li. Refuse me one of the three, and I die on this hill.'],
        ], 'snow'),
        say('xuchang', [
          ['caocao', '"To the Han." I am the Han. Granted.', WRY],
          ['caocao', 'His brother\'s pay for the ladies. I will double it. And the third?'],
          ['zhangliao', 'That on the day he hears where Liu Bei is, he leaves.'],
          ['caocao', 'Then what am I feeding him for?', ANGRY],
          ['zhangliao', 'Liu Bei was kind to him, my lord. That is all it was. You could be kinder.'],
          ['caocao', 'Kinder than Liu Bei. How hard can that be?', WRY],
        ]),
        { do: 'effects', list: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { annal: 'On a hill outside Xiapi, Guan Yu surrendered on three conditions. Cao Cao laughed at one, doubled one, and did not like the third.' }] },
        { do: 'rally', in: 'house', faction: 'shu', troops: 0.5 },
      ],
    },
    // ───────── the guest ─────────
    {
      id: 'guest', trigger: 'week', when: { since: { hill_over: 1 } },
      actions: [
        { do: 'flag', set: 'guest' },
        say('house', [
          ['narrator', 'On the road to Xuchang there is an inn with one room. Cao Cao has arranged that there should be one room. He wants to see.'],
          ['narrator', 'Guan Yu puts the two ladies in it, lights a candle, and stands outside the door with his blade in his hand.'],
          ['mifuren', 'You could sit down, Brother-in-law.'],
          ['guanyu', 'I could, my lady.'],
          ['narrator', 'When the sun comes up he is still standing there. The candle is not.'],
          ['narrator', 'In Xuchang they give him a house. He has a wall built down the middle, puts two old soldiers on the inner door, and lives outside it.'],
        ], 'moon'),
        say('xuchang', [
          ['caocao', 'I gave you a coat, Yunchang. Green brocade. I see that you have it on under the old one. Are you saving it?'],
          ['guanyu', 'My brother gave me the old one. When I look down, I see him. I could not have your new kindness lying on top of his.'],
          ['caocao', '...I am being beaten by a man who is not even here. And your horse is thin.', WRY],
          ['narrator', 'Four grooms bring out a stallion the colour of a live coal. It was Lu Bu\'s, and nobody has been able to stay on him since.'],
          ['narrator', 'And Guan Yu, who has not bent his neck in this house to anybody, goes down on both knees in the stable yard.'],
          ['caocao', 'I gave you gold, and women, and a title. Not a nod. And you kneel for an animal?'],
          ['guanyu', 'He does a thousand li in a day. When I hear where my brother is, I can be with him the same evening.'],
          ['narrator', 'Cao Cao would very much like the horse back.', WRY],
        ]),
        { do: 'item', item: 'redhare', to: 'guanyu', take: true },
        { do: 'effects', list: [{ deed: ['guanyu', 'Stood outside a door all night with a candle, and lived for half a year in half a house.'] }, { annal: 'Cao Cao gave Guan Yu gold, girls, a title, and a coat. He knelt only for Red Hare, because the horse was fast enough to leave on.' }] },
        { do: 'toast', text: '<b>Red Hare</b> goes to Guan Yu.' },
        { do: 'objective', text: 'Guan Yu will not leave before he has paid for his keep. Yuan Shao is coming south.' },
      ],
    },
    // ───────── the man under the parasol ─────────
    {
      id: 'parasol', trigger: 'week', when: { since: { guest: 1 }, serves: { yanliang: 'yuan', guanyu: 'shu' } },
      actions: [
        { do: 'camera', city: 'baima', distance: 40 },
        say('baima', [
          ['narrator', 'Fourth month. Yuan Shao comes south with a hundred thousand men. At Baima, Yan Liang kills two of Cao Cao\'s officers before breakfast.'],
          ['caocao', 'What do you make of it, Yunchang? That is what the horsemen of Hebei are like. The one under the parasol is Yan Liang.'],
          ['guanyu', 'Him? He looks like a man with his own head for sale.', WRY],
          ['narrator', 'There is a thing he does not know. Liu Bei is at Yuan Shao\'s table this spring, and has asked Yan Liang to look out for a long beard.', GRAVE],
        ]),
        { do: 'flag', set: 'baima_fight' },
        BAIMA_FIGHT,
      ],
    },
    { id: 'baima_again', trigger: 'week', once: false, when: { flag: 'baima_fight' }, actions: [BAIMA_FIGHT] },
    {
      id: 'baima_words', trigger: 'battle_start', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [say('baima', [
        ['yanliang', 'Stop there. A long beard, and a red face. I was asked to give a message to somebody who...'],
        ['narrator', 'Red Hare does a thousand li in a day. It is about two hundred paces to the parasol.', GRAVE],
      ])],
    },
    {
      id: 'baima_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [{ do: 'battle', hero: PARASOL, foePower: 0.75, fate: 'slain', loseFate: 'fled', time: 'dawn', place: 'river', title: 'Under the Parasol', titleZh: '白馬刺顏良', music: 'duel',
        note: '<b>Never mind the army.</b> Go through it, to the parasol.' }],
    },
    {
      id: 'baima_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', winnerSide: 'player' },
      actions: [{ do: 'effects', list: [{ deed: ['guanyu', 'Took Yan Liang\'s head from under his own parasol at Baima.'] }] }],
    },
    {
      id: 'baima_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight', winnerSide: 'foe' },
      actions: [
        { do: 'status', officer: 'yanliang', status: 'dead' },
        { do: 'losses', officer: 'guanyu', hp: 0.7, troops: 0.8 },
        say('baima', [
          ['narrator', 'They throw him back. The next morning he gets up before anyone else, and goes and does it again by himself, and that time it works.'],
        ]),
      ],
    },
    {
      id: 'baima_done', trigger: 'battle_end', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [
        { do: 'unflag', set: 'baima_fight' },
        { do: 'flag', set: 'baima_over' },
        { do: 'move', officer: 'guanyu', city: 'house' },
        say('baima', [
          ['narrator', 'A few days later Yan Liang\'s friend Wen Chou comes to Yan Ford to ask about it. That does not take long either.'],
          ['yuanshao', 'A red face, a long beard, and a knife like a door! That is your brother, Xuande! Two of my generals! Take him out and behead him!', ANGRY],
          ['liubei', 'There are a good many beards in the world, Lord Yuan. ...But if it is his, consider. Cao Cao sent him so that you would do this to me.'],
          ['liubei', 'Let me write to Yunchang. The day he knows that I am here, he will come. Would you not give two for that one?'],
          ['yuanshao', 'I would have given ten! Why is this man standing? Somebody fetch him a chair!'],
        ]),
        { do: 'effects', list: [{ annal: 'Guan Yu killed Yan Liang and Wen Chou to pay for his keep. Liu Bei was nearly beheaded for it, twice, at the other end of the war.' }] },
        { do: 'rally', in: 'house', faction: 'shu', troops: 0.5 },
        { do: 'toast', text: 'Guan Yu is made Marquis of Hanshou. The debt is paid.' },
      ],
    },
    // ───────── the seal on the beam ─────────
    {
      id: 'seal', trigger: 'week', when: { since: { baima_over: 1 }, serves: { guanyu: 'shu' } },
      actions: [
        { do: 'date', year: 200, season: 'Summer' },
        say('house', [
          ['narrator', 'A cloth merchant from the north asks to see the General. There is a letter in his sleeve, and Guan Yu knows the hand.'],
          ['narrator', '"We swore to die together. If you would sooner be a great man, I will send you my head to do it with. I do not know what else to write."'],
          ['guanyu', 'I did not know where he was. That is all it was. I did not know where he was.', GRIEF],
          ['narrator', 'He goes to say goodbye. There is a wooden board on Cao Cao\'s gate, which means that he is not at home. He has never used it before.'],
          ['narrator', 'He goes three times. On the third day he has the gold counted, and every box of it sealed.'],
          ['narrator', 'The seal of the Marquis of Hanshou hangs from a beam in the front room, on a red cord. It turns round once or twice, and stops.'],
        ]),
        say('xuchang', [
          ['xiahoudun', 'Three thousand horse, my lord! I will drag him back here by that beard!', ANGRY],
          ['caocao', 'He told me that he would do this. He told me before he had eaten a single meal. Nobody is to chase him.'],
          ['caocao', 'Gold could not move him, and rank could not turn him. ...Look well at that seal, all of you.', GRAVE],
          ['caocao', 'He is with a cart. He will be going slowly. ...Fetch me a coat. Not mine. A good one.'],
        ]),
        { do: 'camera', city: 'xuchang', distance: 34 },
        say(null, [
          ['narrator', 'Baling Bridge. Guan Yu sends the cart on, and turns Red Hare across the middle of the planks.'],
          ['caocao', 'You are in a great hurry, Yunchang.'],
          ['guanyu', 'I came to your door three times, Lord Cao. My brother is in the north. You will remember the third condition.'],
          ['caocao', 'I do not break my word. And you will not take gold. Then a coat. The nights are cold. Surely you may take a coat from a man.'],
          ['narrator', 'An officer gets down and holds it up in both hands. Behind Cao Cao there are twenty horsemen, and one of them is Xu Chu.', GRAVE],
        ], 'pass'),
        { do: 'choice', id: 'robe', kind: 'decision', place: 'xuchang',
          prompt: 'Cao Cao has ridden after Guan Yu with a brocade robe, and twenty horsemen. How does Guan Yu take it?',
          options: [
            { label: 'On the point of the blade', zh: '挑', set: 'robe_blade', history: true, counsel: ['ganfuren', 'There are twenty of them, Brother-in-law, and the large one keeps opening and closing his hand. Do not get down.'],
              effects: [{ rep: { dread: 2 } }, { deed: ['guanyu', 'Took Cao Cao\'s robe at Baling Bridge on the point of his blade.'] }, { annal: 'At Baling Bridge Guan Yu took Cao Cao\'s robe on the point of his blade, put it on, thanked him, and did not get down.' }],
              actions: [
                { do: 'losses', officer: 'kongxiu', troops: 0.75 },
                say(null, [
                  ['narrator', 'The Green Dragon Blade comes down, slowly, and goes in under the collar. He swings the coat round his shoulders in one turn.'],
                  ['guanyu', 'Thank you for the coat. We shall meet again, Lord Cao.'],
                  ['xuchu', 'Didn\'t get down. Didn\'t bow. That\'s RUDE!', ANGRY],
                  ['caocao', 'He was one man, and we were twenty. I should have thought less of him if he had got down.', GRAVE],
                ], 'pass'),
                { do: 'toast', text: 'He is away before the news is. Dongling Pass has had no warning.' },
              ] },
            { label: 'Get down, and put it on', zh: '受', set: 'robe_hands', counsel: ['zhangliao', 'He has brought no archers, Yunchang. Look at him. He came out without a hat.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'At Baling Bridge Guan Yu got down from his horse, and let Cao Cao put the robe round his shoulders. Nobody on either side breathed.' }],
              actions: [
                { do: 'supply', gold: 60, food: 60 },
                say(null, [
                  ['narrator', 'Nobody moves. Cao Cao puts the coat round his shoulders himself, and does up the clasp, which takes him two tries.'],
                  ['caocao', 'If I had met you before he did?', GRIEF],
                  ['guanyu', 'You did not, Lord Cao.', GRAVE],
                ], 'pass'),
                { do: 'toast', text: 'There is bread in the cart that nobody put there, and 60 gold under it.' },
              ] },
          ] },
        say(null, [
          ['narrator', 'It is evening before it occurs to anyone in Xuchang that Guan Yu has not got a travel pass. There are five gates on that road.'],
        ], 'moon'),
        { do: 'flag', set: 'rides' },
        { do: 'objective', text: 'Ride north to Liu Bei: Dongling, Luoyang, Sishui, Xingyang, and the ferry. Take Guan Yu from gate to gate.' },
      ],
    },
    // ───────── five passes ─────────
    // (no guard who is beaten gets up again, and Guan Yu always gets back to the last gate)
    { id: 'guards_fall', trigger: 'battle_start', once: false, when: { player: true, att: 'guanyu', flag: 'rides', notFlag: 'ferry_over' }, actions: [{ do: 'battle', foePower: 0.55, fate: 'slain', loseFate: 'fled' }] },
    {
      id: 'thrown_back', trigger: 'battle_end', once: false, when: { player: true, att: 'guanyu', winnerSide: 'foe', flag: 'rides', notFlag: 'ferry_over' },
      actions: [{ do: 'rally', in: ['house', 'dongling', 'luoyang', 'sishui', 'xingyang'], faction: 'shu', troops: 0.25 }],
    },
    {
      id: 'dongling_words', trigger: 'battle_start', when: { city: 'dongling', att: 'guanyu', def: 'kongxiu' },
      actions: [say('dongling', [
        ['kongxiu', 'Papers.'],
        ['guanyu', 'I left in a hurry.'],
        ['kongxiu', 'Then you will have to wait while I send to the Chancellor. It is about nine days, there and back.'],
        ['kongxiu', 'You may go on now if you like, General. Only you will have to leave the two ladies here, as a deposit.'],
        ['narrator', 'It is the last word that does it.', GRAVE],
      ])],
    },
    { id: 'dongling_fight', trigger: 'battle_start', once: false, when: { city: 'dongling', att: 'guanyu', def: 'kongxiu' }, actions: [{ do: 'battle', time: 'day', place: 'pass', title: 'No Papers', titleZh: '東嶺關斬孔秀' }] },
    {
      id: 'dongling_open', trigger: 'capture', when: { city: 'dongling', to: 'player' },
      actions: [
        { do: 'status', officer: 'kongxiu', status: 'dead' },
        rest('dongling'),
        say('dongling', [
          ['guanyu', 'Nobody need run. I had no quarrel with you, and I did not want one with him. Go to Xuchang, and tell them how it was.'],
        ]),
      ],
    },
    {
      id: 'luoyang_words', trigger: 'battle_start', when: { city: 'luoyang', att: 'guanyu' },
      actions: [
        { do: 'losses', officer: 'guanyu', hp: 0.82 },
        say('luoyang', [
          ['mengtan', 'So: I ride out, and I insult him. I run away. He chases me. You are in the gate with a bow. What could go wrong?'],
          ['narrator', 'What goes wrong is the horse. Red Hare is alongside before Meng Tan has finished turning round.'],
          ['narrator', 'But Han Fu has shot, and shot straight. Guan Yu pulls the arrow out of his left arm with his teeth. He is using the other hand.', GRAVE],
        ]),
      ],
    },
    { id: 'luoyang_fight', trigger: 'battle_start', once: false, when: { city: 'luoyang', att: 'guanyu' }, actions: [{ do: 'battle', hero: ARROW, time: 'day', place: 'walls', title: 'The Arrow in the Gate', titleZh: '洛陽中箭' }] },
    {
      id: 'luoyang_open', trigger: 'capture', when: { city: 'luoyang', to: 'player' },
      actions: [
        { do: 'status', officer: 'mengtan', status: 'dead' },
        { do: 'status', officer: 'hanfu2', status: 'dead' },
        rest('luoyang'),
        say('luoyang', [
          ['ganfuren', 'You are bleeding, Brother-in-law.'],
          ['guanyu', 'One arrow, my lady. He has had it back.', WRY],
          ['narrator', 'She ties it up with a strip off her own sleeve, through the curtain of the cart, so that neither of them has to look at the other.'],
        ]),
      ],
    },
    {
      id: 'temple', trigger: 'march', when: { player: true, through: 'sishui', owner: { luoyang: 'player', sishui: 'guards' }, status: { bianxi: 'active' } },
      actions: [
        say('sishui', [
          ['narrator', 'At Sishui the gate is wide open. The officer has walked out ten li to meet him, smiling, with both hands showing.'],
          ['bianxi', 'General Guan! Kong Xiu had it coming, and so did Han Fu. I have a table laid in the temple. You must be worn out!'],
          ['narrator', 'Zhenguo Temple has thirty monks. One of them is from Guan Yu\'s own county.'],
          ['puqing', 'How many years is it since the General left Puzhou?'],
          ['guanyu', 'Nearly twenty.'],
          ['puqing', 'My house was across the river from yours. Your mother used to shout for you. It carried.'],
          ['bianxi', 'Nobody wants your life story. Pour the tea.', ANGRY],
          ['narrator', 'The monk pours. As he turns he lifts the small knife at his belt one inch, and looks at it, and then at the hangings along the wall.', GRAVE],
        ], 'moon'),
        { do: 'choice', id: 'supper', kind: 'decision', place: 'sishui',
          prompt: 'Bian Xi has laid supper in the temple. The monk from Guan Yu\'s own county has shown him an inch of knife. What does Guan Yu do?',
          options: [
            { label: 'Ask who is behind the hangings', zh: '覺', set: 'knife_seen', history: true, counsel: ['puqing', 'It is very hot tea, General. A man ought to look well at what he is given before he picks it up.'],
              effects: [{ rep: { virtue: 1 } }, { annal: 'At Zhenguo Temple a monk named Pujing lifted his knife an inch out of his belt, and Guan Yu understood him.' }],
              actions: [
                { do: 'losses', officer: 'bianxi', troops: 0.65 },
                say('sishui', [
                  ['guanyu', 'Is this supper kindly meant, Lord Bian, or ill? ...Then why is there an axe behind every curtain?'],
                  ['narrator', 'There are two hundred of them, and they come out all in the wrong order.'],
                ], 'moon'),
                { do: 'toast', text: 'The ambush is sprung too early. A third of Bian Xi\'s men are out of the fight.' },
              ] },
            { label: 'Sit down. The men are hungry', zh: '飲', set: 'cup_drunk', counsel: ['bianxi', 'One cup, General, to old friends! And there is beef for your men, as much as they can carry!'],
              effects: [{ annal: 'At Zhenguo Temple Guan Yu sat down to supper. Two hundred men came out from behind the curtains during the soup.' }],
              actions: [
                { do: 'rally', in: 'luoyang', faction: 'shu', troops: 0.2 },
                { do: 'supply', food: 60 },
                { do: 'losses', officer: 'guanyu', hp: 0.78 },
                say('sishui', [
                  ['narrator', 'It is a good soup. He has got about half of it down when Bian Xi drops his cup on the floor, and the curtains open.'],
                ], 'moon'),
                { do: 'toast', text: 'His men have eaten, and got away with 60 food. Guan Yu has a cut across the back.' },
              ] },
          ] },
      ],
    },
    { id: 'temple_fight', trigger: 'battle_start', once: false, when: { city: 'sishui', att: 'guanyu' }, actions: [{ do: 'battle', time: 'night', place: 'camp', weather: 'leaves', title: 'Supper at the Temple', titleZh: '鎮國寺伏兵' }] },
    {
      id: 'sishui_open', trigger: 'capture', when: { city: 'sishui', to: 'player' },
      actions: [
        { do: 'status', officer: 'bianxi', status: 'dead' },
        rest('sishui'),
        say('sishui', [
          ['guanyu', 'But for you, Master, I should be dead. Guan Yu does not forget it.'],
          ['puqing', 'I shall go and be a cloud somewhere. We shall meet once more, General. On a hill. You are going to ask me for something.', GRAVE],
          ['guanyu', 'What shall I ask for?'],
          ['puqing', 'I have not got it with me. I am still looking for it.', GRAVE],
        ]),
      ],
    },
    {
      id: 'inn', trigger: 'march', when: { player: true, through: 'xingyang', owner: { sishui: 'player', xingyang: 'guards' }, status: { wangzhi: 'active' } },
      actions: [
        say('xingyang', [
          ['wangzhi', 'What the General must have been through! I have a house ready for you. The best in the town.'],
          ['narrator', 'A thousand men, a torch each, and dry wood stacked along the walls. The man in charge of the wood is called Hu Ban, and he is curious.'],
          ['narrator', 'He looks in at the window. Guan Yu is reading by a lamp, with his bad arm on the table, and his beard in the other hand.'],
          ['huban', 'That is a man from heaven.', GRAVE],
          ['guanyu', 'Who is there?'],
          ['huban', 'Hu Ban, sir. I have brought the... I am on the staff.'],
          ['guanyu', 'Is your father Hu Hua, who has a farm outside Xuchang? He gave us breakfast. I have a letter from him to you.'],
          ['narrator', 'Hu Ban reads it on the step. Then he looks at the wood, and then at the lamp.'],
          ['huban', 'Sir, I nearly killed an honest man tonight. Get the ladies up. I have opened the gate. You have until the third watch.', GRIEF],
        ], 'nightcamp'),
      ],
    },
    {
      id: 'inn_fight', trigger: 'battle_start', once: false, when: { city: 'xingyang', att: 'guanyu', def: 'wangzhi' },
      actions: [{ do: 'battle', endure: 50, hunt: true, foePower: 1.9, time: 'night', weather: 'embers', place: 'walls', title: 'The Best House in Xingyang', titleZh: '滎陽夜火', music: 'duel',
        held: { gen: 0.5, zh: '脫險', en: 'THE CART IS OUT', zh1: '脫', done: 'Out through the gate', line: 'The cart goes out through Hu Ban\'s gate with sparks on its roof.', log: 'Guan Yu got the cart out of Xingyang through the fire.',
          msg: '<b>Get the cart to the gate.</b> A thousand torches, and one street. Keep them off it until the clock runs out.' } }],
    },
    {
      id: 'inn_out', trigger: 'battle_end', when: { city: 'xingyang', att: 'guanyu', def: 'wangzhi', escaped: true },
      actions: [{ do: 'status', officer: 'wangzhi', status: 'dead' }, { do: 'owner', city: 'xingyang', faction: 'shu' }, { do: 'move', officer: 'guanyu', city: 'xingyang' }],
    },
    {
      id: 'xingyang_open', trigger: 'capture', when: { city: 'xingyang', to: 'player' },
      actions: [
        { do: 'status', officer: 'wangzhi', status: 'dead' },
        rest('xingyang'),
        say('xingyang', [
          ['narrator', 'A few li out, there are torches on the road behind him, and Wang Zhi in front of them with a spear.'],
          ['guanyu', 'I had no quarrel with you! Why would you burn me in my bed, and two ladies with me?', ANGRY],
          ['narrator', 'He does it in one stroke, at the belt, and does not stop to look. That is five men, and four gates.', GRAVE],
        ], 'burning'),
      ],
    },
    {
      id: 'ferry_words', trigger: 'battle_start', when: { city: 'ferry', att: 'guanyu', def: 'qinqi' },
      actions: [say('ferry', [
        ['qinqi', 'There are no boats. There may be some tomorrow. There may not be any tomorrow. My uncle is General Cai Yang.'],
        ['guanyu', 'You have heard of Yan Liang and Wen Chou?'],
        ['qinqi', 'I heard that they were not ready.'],
        ['guanyu', 'Are you?', GRAVE],
      ], 'river')],
    },
    {
      id: 'ferry_fight', trigger: 'battle_start', once: false, when: { city: 'ferry', att: 'guanyu', def: 'qinqi' },
      actions: [{ do: 'battle', duel: true, left: 'guanyu', fate: 'slain', loseFate: 'fled', time: 'dusk', place: 'river', title: 'No Boats Tomorrow', titleZh: '黃河渡口斬秦琪', music: 'duel' }],
    },
    {
      id: 'ferry_taken', trigger: 'capture', when: { city: 'ferry', to: 'player' },
      actions: [
        { do: 'flag', set: 'ferry_over' },
        { do: 'join', officer: 'sunqian', faction: 'shu', city: 'ferry', troops: 0.4 },
        rest('ferry'),
        say('ferry', [
          ['guanyu', 'Six men. I did not wish for the death of one of them. Now Lord Cao will say that I forget a kindness.', GRIEF],
          ['narrator', 'A boat is coming the other way. There is a man standing up in it, waving his hat.'],
          ['sunqian', 'General Guan! Turn round! He is not there!'],
          ['sunqian', 'He got away from Yuan Shao a week ago. He has gone to Runan. In the south. You came out by the wrong side of Xuchang.', WRY],
          ['narrator', 'Guan Yu looks at the Yellow River, for which he has just killed a man. Then he turns the cart round.'],
        ], 'river'),
        { do: 'effects', list: [{ deed: ['guanyu', 'Rode through five passes, and killed the six officers who would not let him by.'] }, { annal: 'Guan Yu rode north through five passes and killed six men, and at the river was told that his brother had gone south.' }] },
        { do: 'objective', text: 'Turn south: Crouching Ox Hill, and then whatever is beyond it.' },
      ],
    },
    // ───────── somebody who has not been told ─────────
    {
      id: 'dun', trigger: 'week', when: { flag: 'ferry_over', notFlag: 'dun_over' },
      actions: [
        { do: 'move', officer: 'guanyu', city: 'ferry' },
        say('ferry', [
          ['narrator', 'There is a cloud of dust on the south road. It has three hundred horsemen in it, and a man with a patch over his eye.'],
          ['xiahoudun', 'Guan Yu! You have killed six of ours! Stand where you are!', ANGRY],
          ['guanyu', 'The Chancellor gave me leave to go.'],
          ['xiahoudun', 'He gave you leave to go! He did not give you leave to do it like that!', ANGRY],
        ], 'river'),
        { do: 'flag', set: 'dun_fight' },
        DUN_FIGHT,
      ],
    },
    { id: 'dun_again', trigger: 'week', once: false, when: { flag: 'dun_fight' }, actions: [DUN_FIGHT] },
    {
      id: 'dun_battle', trigger: 'battle_start', once: false, when: { att: 'xiahoudun', def: 'guanyu', flag: 'dun_fight' },
      actions: [{ do: 'battle', endure: 45, hunt: true, hero: THIRTY, foePower: 1.5, time: 'day', place: 'river', loseFate: 'fled', title: 'Thirty Bouts by the River', titleZh: '夏侯惇追關', music: 'duel',
        held: { gen: 0.5, zh: '公文到', en: 'STOP, BOTH OF YOU', zh1: '止', done: 'Stopped by Zhang Liao', line: 'A rider comes through the middle of it with a paper over his head, shouting to both of them to stop.', log: 'Zhang Liao parted Guan Yu and Xiahou Dun at the ferry.',
          msg: '<b>Hold him off.</b> Neither of them will give way. Somebody has to come and stop it.' } }],
    },
    {
      id: 'dun_done', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'guanyu', flag: 'dun_fight' },
      actions: [
        { do: 'unflag', set: 'dun_fight' },
        { do: 'flag', set: 'dun_over' },
        { do: 'move', officer: 'guanyu', city: 'ferry' },
        { do: 'move', officer: 'xiahoudun', city: 'xuchang' },
        { do: 'rally', in: 'ferry', faction: 'shu', troops: 0.25 },
        say('ferry', [
          ['zhangliao', 'Stop! Yuanrang, put it down! I have it in writing! He is to be let through everywhere!'],
          ['xiahoudun', 'Does he know about the six?'],
          ['zhangliao', 'He knows. He says that he forgot to give the man a pass, and that he has only himself to thank for the doors.'],
          ['zhangliao', 'Where will you go, Yunchang, if you cannot find him?'],
          ['guanyu', 'Everywhere else.', GRAVE],
          ['zhangliao', 'Look out for Cai Yang. Qin Qi was his sister\'s boy. The Chancellor would not let him come, and he did not take it well.', GRAVE],
        ], 'river'),
        { do: 'objective', text: 'The road south is open. March to Crouching Ox Hill.' },
      ],
    },
    // ───────── the man who carries the blade ─────────
    {
      id: 'woniu_met', trigger: 'capture', when: { city: 'woniu', to: 'player' },
      actions: [
        { do: 'flag', set: 'woniu_over' },
        { do: 'move', officer: 'guanyu', city: 'woniu' },
        { do: 'join', officer: 'zhoucang', faction: 'shu', city: 'woniu', troops: 0.6 },
        { do: 'join', officer: 'caiyang', faction: 'wei', city: 'xuchang', troops: 0.7 },
        say('woniu', [
          ['narrator', 'Some bandits come out of the trees at Crouching Ox Hill. The largest looks at the beard, drops his spear, and lies down in the road.'],
          ['zhoucang', 'It is him! It is General Guan! I saw you in the year of the yellow scarves, sir! I was on the other side! I was running away!'],
          ['zhoucang', 'I\'ve been a bandit ever since. I never knew what else to be! Let me hold your horse, sir! Let me hold ANYTHING!'],
          ['guanyu', 'That is eighty-two pounds.'],
          ['narrator', 'Zhou Cang takes the blade in one hand, and looks down at it like a man who has been given somebody\'s baby.'],
          ['zhoucang', 'There\'s a town south of here, sir. Some big black fellow asked the magistrate for rice. He said no, and got thrown over the wall!'],
          ['guanyu', 'Has he got a loud voice?'],
          ['zhoucang', 'We can hear him from here.', WRY],
        ], 'pass'),
        { do: 'effects', list: [{ bond: ['guanyu', 'zhoucang', 'friend'] }, { annal: 'Zhou Cang lay down in the road at Crouching Ox Hill. He has carried the Green Dragon Blade ever since, two steps behind.' }] },
      ],
    },
    // ───────── three drums ─────────
    {
      id: 'gucheng_gate', trigger: 'week', when: { flag: 'woniu_over', notFlag: 'drums_over', serves: { guanyu: 'shu' } },
      actions: [
        { do: 'camera', city: 'gucheng', distance: 34 },
        { do: 'move', officer: 'guanyu', city: 'woniu' },
        say('gucheng', [
          ['narrator', 'Sun Qian goes in with the good news. Zhang Fei listens to all of it without a word, puts his armour on, and calls for his horse.'],
          ['guanyu', 'Yide! Brother!'],
          ['narrator', 'The spear goes past his ear. He has dropped his blade to hold out both his arms, and only Red Hare gets him out of the way.'],
          ['zhangfei', 'Don\'t you "brother" me! You left big brother! You went over to Cao Cao, and he made you a MARQUIS! Come on, Marquis! One of us dies here!', ANGRY],
          ['ganfuren', 'Third Brother! He did not know where any of you were! He had us to think of!'],
          ['zhangfei', 'He\'s fooled you too, sister! A loyal man dies first! He doesn\'t serve two masters! He\'s only come here to catch me!', ANGRY],
          ['guanyu', 'If I had come to catch you, I would have brought an army.'],
          ['zhangfei', 'Oh yes? Then what\'s that?', GRAVE],
          ['narrator', 'There is dust all along the north road. In front of it is a flag, and on the flag it says CAI.', GRAVE],
        ]),
        { do: 'choice', id: 'drums', kind: 'decision', place: 'gucheng',
          prompt: 'Cai Yang has come for his nephew\'s killer, at the worst moment there is. How does Guan Yu answer his brother?',
          options: [
            { label: 'Beat me three drums', zh: '鼓', set: 'drums_asked', history: true, counsel: ['zhoucang', 'I have got the blade, sir. I picked it up. You had better have it back.'],
              effects: [{ annal: 'At Gucheng Zhang Fei would not believe a word. Guan Yu asked him to beat a drum three times.' }],
              actions: [say('gucheng', [
                ['guanyu', 'You want to know whose man I am. Beat that drum. Three rolls. You shall have his head before the third.'],
                ['zhangfei', 'Three! And I\'ll beat them myself! And I won\'t beat them slow!', ANGRY],
              ])] },
            { label: 'Walk to the point of the spear', zh: '信', set: 'spear_walked', counsel: ['mifuren', 'He will not do it to empty hands. I have known him for years. He only sounds like that.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'At Gucheng Zhang Fei would not believe a word. Guan Yu walked up to the spear with his hands empty until it touched his coat.' }],
              actions: [
                { do: 'owner', city: 'gucheng', faction: 'shu' },
                { do: 'join', officer: 'zhangfei', faction: 'shu', city: 'gucheng', troops: 0.7 },
                say('gucheng', [
                  ['narrator', 'He walks until the point is against his chest. It is shaking. It has never been known to shake.'],
                  ['guanyu', 'This is elder brother\'s coat, Yide. I have worn it on top of Cao Cao\'s, all this time. Look at it.', GRAVE],
                  ['zhangfei', '...Get behind me.', GRIEF],
                  ['zhangfei', 'YOU! WITH THE FLAG! I AM TALKING TO MY BROTHER!', ANGRY],
                ]),
              ] },
          ] },
        { do: 'flag', set: 'drum_fight' },
      ],
    },
    { id: 'drums_a', trigger: 'week', once: false, when: { flag: 'drum_fight', choice: { drums: 0 } }, actions: [DRUM_FIGHT] },
    { id: 'drums_b', trigger: 'week', once: false, when: { flag: 'drum_fight', choice: { drums: 1 } }, actions: [LANCE_FIGHT] },
    {
      id: 'drum_words', trigger: 'battle_start', when: { def: 'caiyang', flag: 'drum_fight' },
      actions: [say('gucheng', [
        ['caiyang', 'You killed my sister\'s son at the ferry! He was twenty! He had only just got that post!', ANGRY],
        ['narrator', 'The first drum begins.', GRAVE],
      ])],
    },
    {
      id: 'drum_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'caiyang', flag: 'drum_fight' },
      actions: [{ do: 'battle', duel: true, left: 'guanyu', fate: 'slain', loseFate: 'fled', time: 'day', place: 'walls', title: 'Before the Third Drum', titleZh: '古城擂鼓斬蔡陽', music: 'duel' }],
    },
    {
      id: 'lance_battle', trigger: 'battle_start', once: false, when: { att: 'zhangfei', def: 'caiyang', flag: 'drum_fight' },
      actions: [{ do: 'battle', duel: true, left: 'zhangfei', fate: 'slain', loseFate: 'fled', time: 'day', place: 'walls', title: 'I Am Talking to My Brother', titleZh: '張飛戰蔡陽', music: 'duel' }],
    },
    {
      id: 'drums_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'caiyang', flag: 'drum_fight', winner: 'guanyu' },
      actions: [
        { do: 'effects', list: [{ remember: 'caiyang_drums' }, { deed: ['guanyu', 'Brought Zhang Fei the head of Cai Yang before the third drum.'] }] },
        say('gucheng', [
          ['narrator', 'Zhang Fei has got to the end of the first roll, and lifted the sticks for the second. Something round comes over the wall, and rolls.', GRAVE],
        ]),
      ],
    },
    {
      id: 'drums_lost', trigger: 'battle_end', when: { def: 'caiyang', flag: 'drum_fight', winner: 'caiyang' },
      actions: [
        { do: 'status', officer: 'caiyang', status: 'dead' },
        { do: 'losses', officer: 'guanyu', hp: 0.7 },
        say('gucheng', [
          ['narrator', 'There is a great deal of dust. Then Zhang Fei throws the drumsticks away, and goes past everybody at a gallop, roaring.'],
          ['zhangfei', 'NOBODY KILLS HIM BUT ME!', ANGRY],
          ['narrator', 'That is the end of Cai Yang. It is also, when he has had a moment to think about what he shouted, the end of the argument.', WRY],
        ]),
      ],
    },
    {
      id: 'drums_done', trigger: 'battle_end', when: { def: 'caiyang', flag: 'drum_fight' },
      actions: [{ do: 'unflag', set: 'drum_fight' }, ...RECONCILED],
    },
    // ───────── everybody ─────────
    {
      id: 'together', trigger: 'week', when: { since: { drums_over: 1 }, notFlag: 'jing' },
      actions: [
        { do: 'join', officer: 'liubei', faction: 'shu', city: 'gucheng', troops: 0.6 },
        { do: 'join', officer: 'zhaoyun', faction: 'shu', city: 'gucheng', troops: 0.7 },
        { do: 'join', officer: 'jianyong', faction: 'shu', city: 'gucheng', troops: 0.6 },
        { do: 'join', officer: 'mizhu', faction: 'shu', city: 'gucheng', troops: 0.6 },
        { do: 'join', officer: 'guanping', faction: 'shu', city: 'gucheng', troops: 0.6 },
        say('gucheng', [
          ['narrator', 'Liu Bei offers to go and win Liu Biao over. Jian Yong offers to go too, and keep an eye on him. Yuan Shao thanks them both.'],
          ['narrator', 'So one evening there is a man in the gate at Gucheng, with a pair of swords, and very large ears.'],
          ['guanyu', 'Elder brother. I ate Cao Cao\'s rice for half a year. I have to answer to you for it.', GRIEF],
          ['liubei', 'Did you think that I would ask you to?', GRIEF],
          ['narrator', 'The three of them hold on to each other in the road. It is some time before anybody can get a cart past.'],
        ]),
        say('gucheng', [
          ['narrator', 'And there is a man in white, who has come down from the north with one horse. His lord Gongsun Zan burned himself in a tower.'],
          ['zhaoyun', 'I have ridden everywhere to choose a lord, and found none like you. Now I may follow you. If it costs me my life, I have no regrets.'],
          ['narrator', 'An old farmer called Guan gives Guan Yu his second son to bring up, since he has none here. The boy is called Ping.'],
        ]),
        { do: 'effects', list: [{ bond: ['liubei', 'zhaoyun', 'friend'] }, { deed: ['zhaoyun', 'Came to Liu Bei at Gucheng, when Liu Bei had nothing, and stayed.'] }, { annal: 'At Gucheng they were all in one place again: three brothers, two wives, some scholars, and a man in white called Zhao Yun.' }] },
        ...TO_JING,
      ],
    },
    // ───────── six years ─────────
    {
      id: 'thighs', trigger: 'week', when: { since: { jing: 1 } },
      actions: [
        { do: 'flag', set: 'thighs' },
        { do: 'date', year: 206, season: 'Spring' },
        { do: 'item', item: 'dilu', to: 'liubei', take: true },
        { do: 'narrate', lines: ['Five years go by. The barley comes up at Xinye, and is cut, and comes up again. Nobody attacks anybody.'], scene: 'garden' },
        say('xiangyang', [
          ['liubiao', 'What is it, cousin? You went out to wash your hands, and you have come back in tears.'],
          ['liubei', 'I used to live in the saddle, and my thighs were all bone. Just now I looked down, and they have grown soft.', GRIEF],
          ['liubei', 'I am getting old. I have done nothing. The days go by like something running downhill.', GRIEF],
          ['liubei', 'If I had one piece of ground to stand on, I should not be afraid of any man alive!'],
          ['narrator', 'He has had three cups. Behind Liu Biao\'s chair there is a screen, and behind the screen is Lady Cai, who does not drink.', GRAVE],
          ['kuaiyue', 'That is a remarkable horse he rides, my lord. Tear marks under the eyes, and a white blaze. A Dilu. They kill whoever owns them.'],
          ['yiji', 'My lord. Do not ride him. And do not talk about ground in this house. I say the one because I am asked to, and the other because I like you.'],
        ], 'garden'),
        { do: 'effects', list: [{ annal: '206. Liu Bei wept at Liu Biao\'s table because he had grown fat on five years of peace. Somebody was listening behind the screen.' }] },
        { do: 'toast', text: '<b>Dilu</b> carries Liu Bei. Everybody has advised against it.' },
      ],
    },
    {
      id: 'feast', trigger: 'week', when: { since: { thighs: 2 }, serves: { liubei: 'shu', caimao: 'liubiao' } },
      actions: [
        { do: 'camera', city: 'xiangyang', distance: 34 },
        say('xiangyang', [
          ['narrator', 'A harvest feast at Xiangyang. Liu Biao is ill, and Liu Bei is asked to sit in the high seat. Zhao Yun is asked to eat outside.'],
          ['narrator', 'When the wine has gone round three times, a man with a jug bends over Liu Bei\'s shoulder.'],
          ['yiji', 'Go and change your coat. Now. There are men on the east gate, and the south, and the north. Only the west has been left.', GRAVE],
          ['liubei', 'Why have they left the west?'],
          ['yiji', 'There is a river outside it.', GRAVE],
        ]),
        { do: 'losses', officer: 'liubei', hp: 0.65 }, // three rounds of wine, and no armour
        { do: 'flag', set: 'tan_fight' },
        TAN_FIGHT,
      ],
    },
    { id: 'tan_again', trigger: 'week', once: false, when: { flag: 'tan_fight' }, actions: [TAN_FIGHT] },
    {
      id: 'tan_battle', trigger: 'battle_start', once: false, when: { att: 'caimao', def: 'liubei', flag: 'tan_fight' },
      actions: [{ do: 'battle', endure: 50, hunt: true, hero: DILU, foePower: 1.9, time: 'dusk', place: 'river', loseFate: 'fled', title: 'The Leap over the Tan', titleZh: '躍馬檀溪', music: 'duel',
        held: { gen: 0.5, zh: '躍', en: 'THREE ZHANG, ONE LEAP', zh1: '躍', done: 'Over the Tan', line: 'Dilu goes in to the girth, and stumbles, and gathers himself, and comes up out of the water like something thrown.', log: 'Dilu carried Liu Bei over the Tan in one leap.',
          msg: '<b>Keep ahead of them.</b> The Tan is thirty feet across, and runs like a mill race. Stay alive until Dilu makes up his mind.' } }],
    },
    {
      id: 'tan_fell', trigger: 'battle_end', when: { att: 'caimao', def: 'liubei', flag: 'tan_fight', escaped: false },
      actions: [
        { do: 'losses', officer: 'liubei', hp: 0.6 },
        say(null, [['narrator', 'They have him by the coat when the horse goes over. Cai Mao is left on the bank with a sleeve in his hand.', GRAVE]], 'storm'),
      ],
    },
    {
      id: 'tan_done', trigger: 'battle_end', when: { att: 'caimao', def: 'liubei', flag: 'tan_fight' },
      actions: [
        { do: 'unflag', set: 'tan_fight' },
        { do: 'flag', set: 'tan_over' },
        { do: 'relation', a: 'shu', b: 'liubiao', rel: 'ally' },
        { do: 'move', officer: 'liubei', city: 'xinye' },
        say(null, [
          ['liubei', 'General Cai! I had not done you any harm! Why do you want to kill me?', ANGRY],
          ['caimao', 'I? Who has been telling you such things? Do come back, my lord. We had not got to the fish.', WRY],
          ['liubei', 'Dilu, I said that you were killing me. I take it back. I take it all back.', GRIEF],
        ], 'storm'),
        say(null, [
          ['narrator', 'It gets dark. He follows the sound of somebody playing a zither to a farm in the trees, and the playing stops.'],
          ['simahui', 'The tune went sharp. There is a hero listening, I said, and he is in trouble. Dear me. You are dripping on the step.'],
          ['simahui', 'You have been running about for twenty years, General. Do you know why?'],
          ['simahui', 'Guan, Zhang, and Zhao are worth ten thousand men each. And nobody can tell them where to stand.'],
          ['simahui', 'Sleeping Dragon, and Young Phoenix. Find one of those two, and you may have the empire.'],
          ['liubei', 'Who are they? Where do they live?'],
          ['simahui', 'Good. Good.', WRY],
          ['narrator', 'People call him the Water Mirror. He says that everything is good. It is all that anybody ever gets out of him.'],
        ], 'moon'),
        { do: 'effects', list: [{ deed: ['liubei', 'Rode the horse that kills its riders over the Tan in one leap.'] }, { annal: 'Dilu, who was supposed to kill him, jumped the Tan with Liu Bei on his back. That night an old man told him about a dragon and a phoenix.' }] },
      ],
    },
    // ───────── the man who sings in the market ─────────
    {
      id: 'danfu', trigger: 'week', when: { since: { tan_over: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'xushu_in' },
        { do: 'join', officer: 'xushu', faction: 'shu', city: 'xinye', troops: 0.8 },
        say('xinye', [
          ['narrator', 'A man in a hemp coat is walking about Xinye market, singing at the top of his voice about a great house with only one beam left.'],
          ['xushu', 'My name is Shan Fu. I heard that you were collecting people. I did not like to knock, so I sang.', WRY],
          ['xushu', 'That horse will kill one master. I know a cure. Give it to somebody you dislike. When it has killed him, have it back.'],
          ['liubei', 'You have been in my house for as long as it takes to drink a cup of tea, and you are teaching me to murder people. Zilong, show him out.', ANGRY],
          ['xushu', 'They said that you were like that. I wanted to hear it.', GRAVE],
          ['liubei', '...Sit down, sir. Zilong, bring the good cups.'],
        ]),
        { do: 'effects', list: [{ annal: 'A man called Shan Fu sang in the market at Xinye until Liu Bei came out to listen. It was not his name.' }] },
        { do: 'toast', text: '<b>"Shan Fu"</b> joins as Liu Bei\'s strategist.' },
      ],
    },
    {
      id: 'lv_come', trigger: 'week', when: { since: { tan_over: 1 } },
      actions: [
        { do: 'flag', set: 'lv_come' },
        { do: 'ai', faction: 'wei', aggression: 0.55, graceWeeks: 0, holds: ['caocao', 'zhangliao', 'xiahoudun', 'xuchu'] },
        { do: 'march', officer: 'lvkuang', dest: 'xinye', must: true },
        { do: 'march', officer: 'lvxiang', dest: 'xinye', must: true },
        say('fancheng', [
          ['caoren', 'Liu Bei is buying horses, and laying in grain. The Chancellor wants him swept up before it becomes a war.'],
          ['lvkuang', 'Give us five thousand men, my lord. We have been on this side for a year, and we have not done anything yet.'],
          ['lidian', 'There is a new man in Xinye. We ought to find out who he is, before we send anybody.'],
        ]),
        { do: 'objective', text: 'The Lü brothers are marching on Xinye from Wan. Meet them at the wall, or on the road.' },
      ],
    },
    // ───────── eight gates ─────────
    {
      id: 'gates', trigger: 'week', when: { since: { lv_come: 2 }, notFlag: 'gates_over' },
      actions: [
        { do: 'camera', city: 'xinye', distance: 40 },
        say('xinye', [
          ['narrator', 'Cao Ren comes himself, with twenty-five thousand men, and draws them up on the plain in a pattern. It is beautiful. People climb on roofs.'],
          ['xushu', 'Eight Gates and a Golden Lock. Rest, Life, Harm, Block, Scene, Death, Alarm, and Open.'],
          ['xushu', 'Go in by Life, Scene, or Open, and you will do well. By Harm, Alarm, or Rest, you will be hurt. By Block or by Death, you will not come out.'],
          ['liubei', 'And which one is which?'],
          ['xushu', 'He has drawn it very well. But he has left nobody in the middle, to turn the key.', WRY],
          ['zhaoyun', 'In at the south-east, then. Out at the west. And after that?'],
          ['xushu', 'In again. He will only just have got it shut.'],
        ]),
        ...['zhaoyun', 'guanyu', 'zhangfei'].map((officer) => ({ do: 'join', officer, faction: 'shu', city: 'xinye', troops: 0.9 })),
        ...['caoren', 'lidian'].map((officer) => ({ do: 'join', officer, faction: 'wei', city: 'fancheng', troops: 0.95 })),
        { do: 'flag', set: 'gates_fight' },
        GATES_FIGHT,
      ],
    },
    { id: 'gates_again', trigger: 'week', once: false, when: { flag: 'gates_fight' }, actions: [GATES_FIGHT] },
    {
      id: 'gates_battle', trigger: 'battle_start', once: false, when: { att: 'zhaoyun', def: 'caoren', flag: 'gates_fight' },
      actions: [{ do: 'battle', hero: AGAIN, boss: LOCK, foePower: 0.6, retreatAt: 0.35, fate: 'fled', loseFate: 'fled', time: 'day', place: 'fields', title: 'Eight Gates and a Golden Lock', titleZh: '八門金鎖陣', music: 'duel',
        note: '<b>There is nobody in the middle.</b> Keep going for Cao Ren. The pattern is only as good as he is.' }],
    },
    {
      id: 'gates_won', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'caoren', flag: 'gates_fight', winnerSide: 'player' },
      actions: [
        { do: 'losses', officers: ['caoren', 'lidian'], troops: 0.75 },
        { do: 'effects', list: [{ deed: ['zhaoyun', 'Rode into the Eight Gates by the south-east, and out by the west, and back in again.'] }, { annal: 'Cao Ren drew up the Eight Gates before Xinye. Zhao Yun went through it like a dog through a flower bed, twice.' }] },
        say('xinye', [
          ['lidian', 'There is somebody in there who can read it. I believe that I mentioned that.'],
          ['caoren', 'He has a strategist! Liu Bei! When did Liu Bei get a strategist?', ANGRY],
          ['xushu', 'He will want to try again tonight, while we are celebrating. People always do. And Fancheng is behind him, with nobody at home.', WRY],
        ]),
        { do: 'toast', text: 'Cao Ren and Li Dian have left a quarter of their men on the plain.' },
      ],
    },
    {
      id: 'gates_lost', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'caoren', flag: 'gates_fight', winnerSide: 'foe' },
      actions: [
        say('xinye', [
          ['zhaoyun', 'I found the way in, sir. It moved.', GRAVE],
          ['xushu', 'Then he is better than his drawing. Behind the wall, everybody. He will come tonight. If we keep the wall, there is nobody at Fancheng.'],
        ]),
        { do: 'march', officer: 'caoren', dest: 'xinye', must: true },
        { do: 'march', officer: 'lidian', dest: 'xinye', must: true },
      ],
    },
    {
      id: 'gates_done', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'caoren', flag: 'gates_fight' },
      actions: [
        { do: 'unflag', set: 'gates_fight' },
        { do: 'flag', set: 'gates_over' },
        { do: 'move', officers: ['zhaoyun', 'guanyu', 'zhangfei'], city: 'xinye' },
        { do: 'rally', in: 'xinye', faction: 'shu', troops: 0.12 },
        { do: 'join', officer: 'guanyu', faction: 'shu', city: 'xinye', troops: 0.8 }, // he takes the men who were not in it
        { do: 'objective', text: 'Take Fancheng, while Cao Ren is counting his men.' },
      ],
    },
    {
      id: 'fan_fallen', trigger: 'capture', when: { city: 'fancheng', to: 'player', flag: 'jing' },
      actions: [
        { do: 'flag', set: 'fan_taken' },
        { do: 'flag', set: 'gates_over' },
        { do: 'unflag', set: 'gates_fight' },
        { do: 'ai', faction: 'wei', aggression: 0, graceWeeks: 99 },
        { do: 'join', officer: 'liufeng', faction: 'shu', city: 'fancheng', troops: 0.7 },
        say('fancheng', [
          ['narrator', 'Cao Ren comes home to Fancheng at daybreak and shouts for the gate. A drum answers. The man on the wall has a very long beard.'],
          ['guanyu', 'I took this town at midnight, General. Go and look for another.', WRY],
          ['narrator', 'The magistrate gives them dinner. A tall young man stands behind his chair, and Liu Bei cannot stop looking at him.'],
          ['liubei', 'The magistrate\'s nephew. He has no father, and no mother. I would make him my son, Yunchang. Liu Feng! Is that not a good name?'],
          ['guanyu', 'You have a child of your own coming, Brother. Why take a caterpillar off another man\'s tree? There will be trouble from this.', GRAVE],
          ['narrator', 'The young man has heard all of it.', GRAVE],
        ]),
        { do: 'effects', list: [{ annal: 'Guan Yu took Fancheng while Cao Ren was out. Liu Bei adopted a son there, Liu Feng, and Guan Yu said in front of him that it was a mistake.' }] },
        { do: 'objective', text: 'Cao Ren has gone back to Xuchang with a great deal to explain. For the first time in his life, Liu Bei is winning.' },
      ],
    },
    // ───────── a letter from his mother ─────────
    {
      id: 'mother', trigger: 'week', when: { since: { fan_taken: 1 } },
      actions: [
        { do: 'date', year: 206, season: 'Autumn' },
        { do: 'camera', city: 'xuchang', distance: 36 },
        say('xuchang', [
          ['caocao', 'A man in a hemp coat, singing? That is not Shan Fu. That is Xu Shu of Yingchuan. Has he any family?'],
          ['narrator', 'He has a mother. They bring her to Xuchang in a good carriage, and ask her to write and tell him to come.'],
          ['xumu', 'The woodcutters know what Liu Bei is. The boys who mind the oxen know. And everybody knows what you are, in that hat.', ANGRY],
          ['narrator', 'She throws the inkstone at him. He does not kill her. He has somebody send her soup, and keep her thank-you notes, and practise.', GRAVE],
        ]),
        say('xinye', [
          ['xushu', 'I have to tell you my name, my lord. It is Xu Shu. I killed a man when I was young, for a friend, and I have been other people since.', GRIEF],
          ['xushu', 'This came this morning. "They will kill me unless you come. Come quickly." It is her hand.', GRIEF],
          ['sunqian', 'A word outside, my lord. ...Keep him. Cao Cao will kill her. And then Xu Shu will fight him until one of them is dead.', GRAVE],
          ['liubei', 'If I let them kill the mother so that I can use the son, what is it that I am better than?', GRAVE],
        ]),
        say('xinye', [
          ['narrator', 'He sees him off for ten li, and then for another ten. Then there is a bend in the road.'],
          ['xushu', 'I meant to help you with this. All I had to do it with was my heart, and I cannot hear myself think. I am no use to you now.', GRIEF],
          ['narrator', 'He rides round the end of a wood. Liu Bei moves his horse to one side, and then to the other. He cannot see him any more.', GRIEF],
        ], 'pass'),
        { do: 'choice', id: 'trees', kind: 'decision', place: 'xinye',
          prompt: 'Xu Shu has gone round the end of a wood, and Liu Bei cannot see him any more. What does he do?',
          options: [
            { label: 'Cut down those trees', zh: '伐', set: 'trees_cut', history: true, counsel: ['zhangfei', 'Which trees? ALL of them? Right! Where\'s an axe?'],
              effects: [{ remember: 'trees_cut' }, { rep: { virtue: 2 } }, { annal: 'When Xu Shu left, Liu Bei wanted to cut down a wood, because it was in the way of his looking after him.' }],
              actions: [say('xinye', [
                ['sunqian', 'The trees, my lord? What for?'],
                ['liubei', 'They are in the way. I was watching him go.', GRIEF],
                ['narrator', 'They have got about half of it down when they hear the hoofs.'],
              ], 'pass')] },
            { label: 'Turn the horses round', zh: '歸', set: 'trees_left', counsel: ['zhaoyun', 'It will be dark soon, my lord, and he has a mother to get to. Let him not have to feel that we are watching.'],
              effects: [{ loyalty: ['zhaoyun', 5] }, { annal: 'When Xu Shu left, Liu Bei turned his horse round before the bend, so that his friend should not have to look back.' }],
              actions: [
                { do: 'rally', in: ['xinye', 'fancheng'], faction: 'shu', troops: 0.2 },
                say('xinye', [
                  ['liubei', 'If I go on standing here, he will keep turning round. Come away.', GRIEF],
                  ['narrator', 'They have gone about a li when they hear the hoofs.'],
                ], 'pass'),
              ] },
          ] },
        say('xinye', [
          ['xushu', 'I am not staying. I was so upset that I forgot something. There is a man at Longzhong, twenty li from Xiangyang.'],
          ['xushu', 'You will have to go to him yourself. You cannot send for this one. Nobody ever has.'],
          ['liubei', 'How does he compare with you?'],
          ['xushu', 'I am a crow, my lord, and he is a phoenix. Zhuge Liang. There is a hill there called Sleeping Dragon, and it has got into his name.'],
          ['liubei', '"Sleeping Dragon, and Young Phoenix." ...I have been told about him. I asked who he was, and the old man said, "Good."', GRAVE],
        ], 'pass'),
        { do: 'status', officer: 'xushu', status: 'reserve' },
        { do: 'flag', set: 'trees_done' },
        { do: 'effects', list: [{ annal: 'Xu Shu went to Xuchang for a letter that his mother had never written. He turned back once, to leave a name.' }] },
        { do: 'objective', text: 'Longzhong. Go yourself, he said.' },
      ],
    },
    // ───────── three visits ─────────
    {
      id: 'visit_one', trigger: 'week', when: { since: { trees_done: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'visit_one' },
        say('xuchang', [
          ['xumu', 'What are you doing here?', GRAVE],
          ['xushu', 'You wrote to me, Mother.'],
          ['xumu', 'I thought that I had taught you to read.', GRIEF],
          ['narrator', 'She goes into the next room. After a while he goes to see why it is so quiet. He keeps his promise for the rest of his life.', GRIEF],
        ]),
        { do: 'camera', city: 'longzhong', distance: 32 },
        say('longzhong', [
          ['narrator', 'A stream, some bamboo, a fence made of reeds. Liu Bei gets off his horse and knocks at the gate himself. A boy opens it.'],
          ['liubei', 'Tell your master that Liu Bei, General of the Left of the Han, Marquis of Yicheng, Governor of Yu, uncle to the Emperor, is here to call.'],
          ['tongzi', 'I cannot remember all of that.'],
          ['liubei', 'Say Liu Bei.', WRY],
          ['tongzi', 'He is out.'],
          ['liubei', 'When will he be back?'],
          ['tongzi', 'Three days. Or five. Or ten.'],
        ], 'pass'),
        say('longzhong', [
          ['narrator', 'On the way down they meet a man with a stick, who looks so much like a sleeping dragon that Liu Bei gets off his horse again.'],
          ['cuizhouping', 'I am only a friend of his. Cui Zhouping. You want to put the world straight? It is quiet, General, and then it is not. It takes turns.'],
          ['liubei', 'You may well be right, sir. But my name is Liu. I cannot say that it is the weather, and stay in bed.', GRAVE],
        ], 'pass'),
      ],
    },
    {
      id: 'visit_two', trigger: 'week', when: { since: { visit_one: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'visit_two' },
        { do: 'date', year: 206, season: 'Winter' },
        say('longzhong', [
          ['narrator', 'The twelfth month. They say that he is at home. Halfway there it starts to snow, until the hills look like jade, and the woods like silver.'],
          ['zhangfei', 'It\'s too cold even to fight! And here we are out in it, looking for some farmer who won\'t even be at home!', ANGRY],
          ['narrator', 'A young man in a wrap is reading by the stove, and humming. Liu Bei bows to the floor, and makes the speech he has prepared.'],
          ['zhugejun', 'You want my brother. I am Zhuge Jun. There are three of us. I am the other one.', WRY],
          ['zhugejun', 'He went out yesterday with a friend. On the river in a boat, or up a mountain to see a monk, or playing chess in a cave. I never know.'],
          ['zhangfei', 'He\'s not in! It\'s snowing! Can we go now?', ANGRY],
          ['narrator', 'The ink has frozen. Liu Bei breathes on the brush until it will write, and leaves a letter.'],
        ], 'snow'),
        say('longzhong', [
          ['narrator', 'By the little bridge somebody is coming through the snow on a donkey, in a fur hood, with a gourd of wine, reciting.'],
          ['huangchengyan', '"One night of north wind, and ten thousand li of cloud. Somebody up there is fighting jade dragons. Look at the scales come down."'],
          ['liubei', 'Master Zhuge! At last! You must be frozen!'],
          ['huangchengyan', 'I am his father-in-law. I was coming to see if he was at home.', WRY],
          ['zhangfei', 'HE\'S NOT!', ANGRY],
        ], 'snow'),
        { do: 'effects', list: [{ annal: 'Liu Bei went to Longzhong in the snow, and made his speech to the wrong man twice.' }] },
      ],
    },
    {
      id: 'visit_three', trigger: 'week', when: { since: { visit_two: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'date', year: 207, season: 'Spring' },
        { do: 'camera', city: 'longzhong', distance: 30 },
        say('xinye', [
          ['narrator', 'Spring. Liu Bei has a day chosen by the stars. He eats no meat for three days, and washes, and puts on a clean coat.'],
          ['guanyu', 'You have called on him twice, Brother. That is already too much. I think he keeps out of the way because there is nothing in him.'],
          ['zhangfei', 'You two stay here! I\'ll go! All I need\'s a bit of rope!'],
        ]),
        say('longzhong', [
          ['narrator', 'There is still a little snow in the corners of the yard.'],
          ['tongzi', 'He is in.'],
          ['tongzi', 'He is asleep.'],
          ['narrator', 'Liu Bei tells his brothers to wait at the gate, and goes and stands at the bottom of the steps with his hands folded.'],
          ['narrator', 'The sun moves round the yard. A hen walks across it, and looks at him, and goes away. After an hour Zhang Fei looks over the fence.'],
          ['zhangfei', 'Big brother\'s standing there like a servant! And he\'s lying in bed, pretending! I\'ll go round the back and set the house on fire!', ANGRY],
        ], 'garden'),
        { do: 'choice', id: 'third', kind: 'decision', place: 'longzhong',
          prompt: 'He is at home, and he is asleep, and it is the third time. Zhang Fei wants to burn the house down. What does Liu Bei do?',
          options: [
            { label: 'Stand there until he wakes', zh: '立', set: 'yard_stood', history: true, counsel: ['guanyu', 'I have him by the belt, Brother. Stand there for as long as you like.'],
              effects: [{ remember: 'third_visit' }, { rep: { virtue: 3 } }, { deed: ['liubei', 'Stood in a yard at Longzhong for most of a day, so as not to wake a farmer.'] }, { annal: 'On the third visit he was at home, and asleep. Liu Bei stood in the yard until he woke up.' }],
              actions: [say('longzhong', [
                ['narrator', 'The man on the bed turns over. He is going to wake up. He turns to the wall, and goes on sleeping. It is another hour.'],
                ['zhugeliang', '"Who is the first awake, out of the long dream? I have always known my own. It is late in the window, and spring, and I have slept enough."'],
                ['tongzi', 'Uncle Liu is here. He has been standing out there for some time. He would not let me call you.'],
                ['narrator', 'He has to change his coat. That is another half an hour. At the gate there is a noise like somebody biting a fence.', WRY],
              ], 'garden')] },
            { label: 'Let Yide cough', zh: '咳', set: 'dragon_coughed', counsel: ['zhangfei', 'I\'ll only cough, big brother! I won\'t touch a thing! Just one cough. A little one.'],
              effects: [{ loyalty: ['zhangfei', 6] }, { annal: 'On the third visit he was at home, and asleep. Zhang Fei was allowed to cough. It brought down part of the fence.' }],
              actions: [say('longzhong', [
                ['narrator', 'Zhang Fei coughs. Every bird leaves the hill. Some reeds come off the roof, and the hen is not seen again.'],
                ['zhugeliang', 'I was awake.', WRY],
                ['zhugeliang', 'I have been lying here for an hour, wondering whether it was you or he who would break first. I shall need to know that, later on.'],
              ], 'garden')] },
          ] },
        say('longzhong', [
          ['narrator', 'He is eight feet tall, with a face like jade, in a silk cap and a crane-feather cloak. He is twenty-seven. He has a fan.'],
          ['liubei', 'The house of Han is falling down, and thieves have the keys. I have not the wit to mend it, and I still want to. What do I do?'],
          ['zhugeliang', 'Cao Cao has a million men, and the Emperor in his pocket. You cannot fight him now.'],
          ['zhugeliang', 'Sun Quan has the river, and good officers, and is the third of his house. Be his friend. Do not try to eat him.'],
          ['zhugeliang', 'But Jing is where all the roads cross, and its lord cannot hold it. Heaven has more or less left it on your doorstep.'],
          ['zhugeliang', 'And west of it is Yi: a thousand li of good earth with a wall of mountains round it, and a man in the middle who is afraid of the dark.'],
          ['narrator', 'He has the boy bring out a map, and hang it on the wall. There are fifty-four counties on it, and he has walked in most of them.'],
          ['zhugeliang', 'He has the times. Sun Quan has the ground. You have only the people. Take these two, and you will have a third of it.'],
          ['zhugeliang', 'A pot stands very well on three legs. And when something goes wrong in the north, and it will, you go up there by both roads at once.'],
          ['narrator', 'He has been fighting for twenty-three years, and it is the first time that he has seen where.', GRAVE],
        ], 'garden'),
        say('longzhong', [
          ['liubei', 'Come down with me, sir. Tell me every day what I am doing wrong.'],
          ['liubei', 'I know that you love this hill. But if you will not come down from it, sir, what is to become of the people?', GRIEF],
          ['narrator', 'He weeps until the front of his coat is wet, and both sleeves. Nobody has ever been able to decide if he does it on purpose.'],
          ['zhugeliang', '...You do mean it. Then you shall have the use of me, General, for as long as I last.', GRAVE],
          ['zhugeliang', 'Jun. I have been asked three times, and I have to go. Do not let the fields go to weeds. I will be back when it is finished.'],
          ['narrator', 'It is a fine morning. They go down the hill together, talking, and neither of them looks round.', GRAVE],
        ], 'garden'),
        { do: 'join', officer: 'zhugeliang', faction: 'shu', city: 'xinye', troops: 1 },
        { do: 'effects', list: [{ annal: '207. In a hut at Longzhong a farmer of twenty-seven drew three kingdoms on a wall. Then he put on his shoes.' }] },
        { do: 'flag', set: 'dragon_wakes' },
      ],
    },
    // ───────── lanterns ─────────
    {
      id: 'night_drum', trigger: 'week', when: { flag: 'thighs', notFlag: 'trees_done', serves: { guanyu: 'shu', zhangfei: 'shu' } },
      actions: [
        { do: 'nighttalk', city: 'xinye', pair: ['guanyu', 'zhangfei'], title: 'Three Rolls', effects: [{ loyalty: ['zhangfei', 5] }, { loyalty: ['guanyu', 5] }], lines: [
          ['zhangfei', 'Second Brother. That day. Would you have let me?'],
          ['guanyu', 'Let you what?'],
          ['zhangfei', 'You had dropped your blade. If the horse had not moved.', GRAVE],
          ['guanyu', 'You missed.'],
          ['zhangfei', 'I never miss.', GRIEF],
          ['guanyu', 'No. I had noticed that. Go to sleep, Yide.', WRY],
        ] },
      ],
    },
    {
      id: 'night_name', trigger: 'week', when: { flag: 'xushu_in', serves: { xushu: 'shu', liubei: 'shu' } },
      actions: [
        { do: 'nighttalk', city: 'xinye', pair: ['liubei', 'xushu'], title: 'The Beam', effects: [{ loyalty: ['xushu', 5] }, { rep: { virtue: 1 } }], lines: [
          ['liubei', 'You never talk about your people, sir.'],
          ['xushu', 'There is only my mother. She did not speak to me for a year, after the sword. Then she sold the loom, and bought me a book.'],
          ['liubei', 'Mine sold mats. When I said that I was going to the war she told me that I had better come back with something.'],
          ['xushu', 'And have you?'],
          ['liubei', 'Not yet. I have some very good friends.', WRY],
          ['xushu', 'You must meet her one day. She would see through you before you sat down. ...I mean that she would like it, all the way through.'],
        ] },
      ],
    },
  ],

  banter: {
    guanyu: {
      duelStart: ['I have no quarrel with you. Stand aside, and live.'],
      vs: {
        qinqi: { duelStart: ['Fetch a boat, boy. It is not too late.'] },
        caiyang: { duelStart: ['I grieve for your nephew. But I have only three rolls of the drum.'] },
        yanliang: { duelStart: ['Do not get up.'] },
        xiahoudun: { duelStart: ['I know what became of that eye, General. I shall not hold back.'] },
      },
    },
    zhangfei: { vs: { caiyang: { duelStart: ['Couldn\'t you have come tomorrow? I\'m BUSY!'] } } },
    qinqi: { start: ['No pass, no boat! And all the boats are mine!'], vs: { guanyu: { duelStart: ['You\'ve only killed nobodies so far! Would you dare to kill ME?'] } } },
    caiyang: { duelStart: ['Beat your drum. I have nothing left to be home for.'], duelWin: ['That was for the boy.'] },
    kongxiu: { start: ['Nine days! Could you not wait nine days for an answer?'], duelStart: ['You have not signed anything!'] },
    bianxi: { start: ['It would all have been so quick. Now we must do it the noisy way.'] },
    caoren: { vs: { zhaoyun: { duelStart: ['You came in by the right gate. That was luck. This will not be.'] } } },
  },
};
