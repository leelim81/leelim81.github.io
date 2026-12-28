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

const HILL = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.3, secs: 25, zh: '義', en: 'NOT DOWN THIS HILL', line: 'I was told to hold Xiapi, and this hill is all that is left of it. Come up and take it!' };
const PARASOL = { at: 0.6, heal: 0.15, atk: 1.3, def: 1.15, secs: 20, zh: '斬', en: 'ONE HEAD, AS AGREED', line: 'I owe Lord Cao for a horse and a coat. Yan Liang! Your head will pay for both!' };
const ARROW = { at: 0.45, heal: 0.25, atk: 1.2, def: 1.2, secs: 20, zh: '拔箭', en: 'WITH THE OTHER HAND', line: 'You have had one arm of mine. Now meet the other.' };
const THIRTY = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.25, secs: 25, zh: '歸心', en: 'I AM GOING HOME', line: 'I have come through five gates, General. You are not even a gate.' };
const DILU = { at: 0.55, heal: 0.2, atk: 1.15, def: 1.3, secs: 25, zh: '的盧', en: 'NOW, DILU', line: 'Dilu! Dilu! Today you will be the death of me!' };
const LOCK = { at: 0.55, heal: 0.18, atk: 1.15, def: 1.2, secs: 25, zh: '金鎖', en: 'THE LOCK TURNS', line: 'He is inside the Eight Gates! Shut every one of them, and do not let him out!' };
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
    ['narrator', "They have caught the soldier who carried Cai Yang's flag. Zhang Fei makes him tell all that he knows of Guan Yu's life with Cao Cao."],
    ['narrator', 'So he hears of the three conditions, of the wall that kept the ladies private, and of the gold that Guan Yu sealed up and left behind.'],
    ['zhangfei', 'Sisters, is it true? He came every three days to ask how you were, and never once set foot past your door?', GRAVE],
    ['ganfuren', 'It is true, Third Brother. For half a year he stood outside the door and asked, even in the rain.'],
    ['zhangfei', 'Second Brother, I called you a traitor, and I was wrong. Hit me.', GRIEF],
    ['guanyu', 'Get up, Yide. You are frightening the horses.'],
    ['zhangfei', 'Hit me, or I won\'t stop crying!', GRIEF],
    ['narrator', 'He weeps so loudly that they hear it on Crouching Ox Hill. The bandits up there think that somebody has died.'],
  ]),
  { do: 'toast', text: '<b>Zhang Fei opens Gucheng.</b> Two brothers out of three.' },
];

// The road to Jing: everybody who is left, and a small town that nobody wants to stand in.
const TO_JING = [
  { do: 'flag', set: 'jing' },
  { do: 'date', year: 201, season: 'Autumn' },
  { do: 'narrate', lines: [
    'The brothers hold Runan for one season. Then Cao Cao, who has beaten Yuan Shao in the north, comes south himself and drives them out.',
    'Liu Bei stops on the bank of the river Han. A thousand men are all that he has left. Some fishermen take pity on them, and bring a sheep.',
  ], scene: 'river' },
  say(null, [
    ['liubei', 'Any one of you could have been a minister to a king. You came with me, and I have not got enough ground to stand a needle in.', GRIEF],
    ['guanyu', 'The founder of the Han lost to Xiang Yu again and again. Then he won once, and it lasted four hundred years. Do not lose heart, Brother.', WRY],
    ['sunqian', 'Jing province lies across this river. Its governor, Liu Biao, is rich, and he is a Liu, as you are. I will go and ask him to take us in.'],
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
    ['liubiao', 'You and I are of one family, cousin. Guard my northern border for me, and I shall sleep at night.'],
    ['liubei', "It is a small town, but it has a gate, and we are the ones who shut it. I have lived under other men's roofs for two years.", GRAVE],
  ]),
  { do: 'effects', list: [{ annal: '201. Liu Bei crossed the Han with a thousand men. Liu Biao of Jing gave him Xinye, a small town that faced north.' }] },
  { do: 'objective', text: "Hold Xinye. Train the men and till the fields. Cao Cao's general Cao Ren is close by, at Fancheng." },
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
  blurb: 'Cao Cao has scattered the three sworn brothers. Guan Yu must ride home through five guarded gates. Liu Bei must find the man who can show him how to win.',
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
    { id: 'liubei', faction: null, status: 'hidden', city: 'gucheng', lv: 17, elusive: true, find: 'story', items: ['twinswords'], quote: 'I have lost everything several times. Each time people came back to me, and I began again.' },
    { id: 'zhangfei', faction: null, status: 'hidden', city: 'gucheng', lv: 17, find: 'story', items: ['serpentspear'], quote: "The magistrate wouldn't lend me rice, so I took his town! But I asked nicely FIRST!" },
    { id: 'zhaoyun', faction: null, status: 'hidden', city: 'gucheng', lv: 17, find: 'story', quote: 'I looked in every province for a lord worth following. The one I chose had nothing but a good heart.' },
    { ...CAST.sunqian, faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { ...CAST.jianyong, faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { id: 'mizhu', faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story', name: 'Mi Zhu', zh: '糜竺', war: 32, lead: 60, int: 74, troops: ['shield', 'archer'], special: { name: 'Merchant\'s Fortune', zh: '富商義財', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'When Liu Bei had lost his army, I gave him my whole fortune. I have never once missed it.' },
    { id: 'guanping', faction: null, status: 'hidden', city: 'gucheng', lv: 13, find: 'story' },
    { id: 'zhoucang', faction: null, status: 'hidden', city: 'woniu', lv: 14, find: 'story', look: { ...SHU } },
    { ...CAST.liufeng, faction: null, status: 'hidden', city: 'fancheng', lv: 14, find: 'story' },
    { id: 'xushu', faction: null, status: 'hidden', city: 'xinye', lv: 16, elusive: true, find: 'story', quote: 'When I was young I fought with a sword. Then I learned to read, and now I can win a whole battle without one.' },
    { id: 'zhugeliang', faction: null, status: 'hidden', city: 'longzhong', lv: 17, elusive: true, find: 'story', quote: 'I am only a farmer. But while I hoe my field, I think about the whole realm.' },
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
    { id: 'lvkuang', faction: 'wei', city: 'wan', lv: 16, name: 'Lü Kuang', zh: '呂曠', war: 70, lead: 64, int: 38, troops: ['cavalry', 'spear'], special: { name: 'A New Coat for Hebei', zh: '河北降將', kind: 'pierce', power: 0.95 }, look: { body: 'big', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'We served the Yuan family until they began to lose. Changing sides did not hurt at all.' },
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
    text: 'First, bring Guan Yu home to his brothers. Then find the man who can tell Liu Bei how to win the realm.',
    win: [{ type: 'flag', flag: 'dragon_wakes', towns: ['fancheng', 'ferry', 'woniu'], text: 'Bring Zhuge Liang down from Longzhong' }],
    lose: [
      { type: 'lose_city', city: 'xinye', notFlag: 'no_xinye', text: 'Xinye has fallen, and nobody further south will take Liu Bei in. The young man at Longzhong who could have helped him sees the smoke, and goes back to his book.' },
      { type: 'captured', officer: 'guanyu', rides: true, text: 'Guan Yu has been taken prisoner, and this time nobody will let him set three conditions.' },
      { type: 'captured', officer: 'liubei', rides: true, text: 'Liu Bei has been taken prisoner. The man who could have helped him is at home at Longzhong, and nobody will ever knock at his gate.' },
      { type: 'deadline', week: 17, unless: 'drums_over', text: 'Guan Yu has taken too long. Every gate has been warned and has twice as many guards, and by the time the snow comes Liu Bei has gone on without him.' },
      { type: 'deadline', after: 'jing', weeks: 13, unless: 'fan_taken', text: 'Liu Bei has waited too long. Cao Ren has gathered the armies of the north at Fancheng, and little Xinye cannot stand against them.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.85, enemyRecruit: 0.85 }, normal: { enemyPower: 1.22, enemyRecruit: 1.1 }, hard: { enemyPower: 1.34, enemyRecruit: 1.2 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "Three times Liu Bei knocked at a farmer's gate, and at last the farmer came with him. Zhuge Liang was twenty-seven. He told his brother to look after the fields, for he would be home when the work was done. He never came home.",
    teaser: "Cao Cao's general Xiahou Dun is coming south with a hundred thousand men, and Zhuge Liang has never led an army in his life. How will he stop them? Listen to the next chapter: The Bridge at Changban.",
    defeat: 'Liu Bei never reached the hut at Longzhong. The plan that would have given him a kingdom stayed there, with the man who had thought of it.',
  },

  onMemory: {
    xu_thrice: { line: ['narrator', 'Xu province was offered to Liu Bei three times before he would take it. Cao Cao did not wait to be offered. He came with an army.'] },
    xu_first: { line: ['narrator', 'Liu Bei took Xu province the first time that it was held out to him. Now it has been taken from him, as quickly.'] },
    girdle_signed: { line: ['narrator', 'The Emperor wrote a secret order in his own blood: kill Cao Cao. Liu Bei signed it. The others who signed have been found, and are dead.'] },
    plum_thunder: { line: ['narrator', 'Cao Cao once told Liu Bei that the two of them were the only heroes alive. Now he has come with an army, to be the only one.'] },
  },

  events: [
    // ───────── a small hill ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'flag', set: 'no_xinye' }, // the rule about losing Xinye waits until there is a Xinye to lose
        { do: 'narrate', lines: [
          "The first month of 200. Cao Cao, who rules the north in the Emperor's name, has taken Xu province from Liu Bei in nine days.",
          'Liu Bei and his sworn brother Zhang Fei have fled, and nobody knows where. Their brother Guan Yu was left behind to guard Xiapi.',
        ], scene: 'snow' },
        say(null, [
          ['narrator', "He has three hundred men, and no water. All of Cao Cao's army stands round the foot of the hill, stamping its feet in the cold."],
          ['guanyu', 'There is smoke over the town. Are they burning it?', GRAVE],
          ['narrator', "It is only cooking smoke. But Liu Bei's two wives are inside those walls, and Liu Bei had trusted Guan Yu to keep them safe."],
          ['xuchu', 'Ho! Up there! The Chancellor wants you alive, without a scratch on you! ...How am I meant to do that?'],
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
          ['narrator', "At first light an old friend of Guan Yu's walks up the hill alone, without a sword. It is Zhang Liao, who serves Cao Cao."],
          ['guanyu', 'Wenyuan. Have you come to fight me?'],
          ['zhangliao', 'You once knelt to Cao Cao to save my life. Now I have come to save yours.'],
          ['zhangliao', 'You swore to die on the same day as Liu Bei. If he is still alive, and you die here today, you break that oath.'],
          ['zhangliao', 'And he trusted you with his wives. Who will protect them if you are dead? Live, Yunchang. There is no shame in it.'],
          ['narrator', 'Guan Yu looks at the town for a long time. The snow has settled on his shoulders, and he has not noticed.'],
          ['guanyu', 'Then I have three conditions. First: I surrender to the Emperor of Han, and not to Cao Cao.'],
          ['guanyu', 'Second: my brother\'s wives are to have his full pay, and no man is to go through their door.'],
          ['guanyu', 'Third: on the day that I learn where my brother is, I go to him, however far it is. Refuse me one of the three, and I die on this hill.'],
        ], 'snow'),
        say('xuchang', [
          ['narrator', 'Zhang Liao carries the three conditions back to Cao Cao.'],
          ['caocao', 'He surrenders to the Emperor? I speak for the Emperor. Granted! And the second?', WRY],
          ['caocao', "His brother's pay for the ladies? I will double it. And the third?"],
          ['zhangliao', 'On the day that he learns where Liu Bei is, he will leave you and go to him.'],
          ['caocao', 'Then what am I feeding him for?', ANGRY],
          ['zhangliao', 'He loves Liu Bei because Liu Bei was good to him, my lord. Be better to him, and he may stay.'],
          ['caocao', 'Better to him than Liu Bei was? How hard can that be?', WRY],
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
          ['narrator', 'On the road to Xuchang, his capital, Cao Cao gives Guan Yu and the two ladies only one room between them, to see what he will do.'],
          ['narrator', 'Guan Yu gives the ladies the room, lights a candle, and stands guard outside the door with his blade in his hand.'],
          ['mifuren', 'You could sit down, Brother-in-law.'],
          ['guanyu', 'I could, my lady.'],
          ['narrator', 'When the sun comes up the candle has burned away, and he is still standing there.'],
          ['narrator', 'In Xuchang Cao Cao gives him a house. He has a wall built down the middle, puts the ladies in the inner half, and lives in the outer.'],
        ], 'moon'),
        say('xuchang', [
          ['caocao', 'I gave you a coat of green brocade, Yunchang, and I see you wearing it underneath that old one. Are you saving it?'],
          ['guanyu', 'My brother gave me the old one. When I look down, I see him. I could not have your new kindness lying on top of his.'],
          ['caocao', '...Liu Bei is not even here, and still he beats me. Well, your horse is thin. Let me give you a better one.', WRY],
          ['narrator', "Four grooms bring out Red Hare, a stallion as red as a live coal. He was Lu Bu's, and since Lu Bu died nobody has been able to ride him."],
          ['narrator', "Guan Yu has never bowed for any of Cao Cao's gifts. For this one he goes down on both knees in the stable yard."],
          ['caocao', 'I gave you gold, and women, and a title, and never had so much as a nod. And you kneel to me for a horse?'],
          ['guanyu', 'He does a thousand li in a day. When I hear where my brother is, I can be with him the same evening.'],
          ['narrator', 'Cao Cao would very much like the horse back.', WRY],
        ]),
        { do: 'item', item: 'redhare', to: 'guanyu', take: true },
        { do: 'effects', list: [{ deed: ['guanyu', "Stood guard outside his sisters-in-law's door all night, with a candle and a blade."] }, { annal: 'Cao Cao gave Guan Yu gold, girls, a title, and a coat. He knelt only for Red Hare, because the horse was fast enough to leave on.' }] },
        { do: 'toast', text: '<b>Red Hare</b> goes to Guan Yu.' },
        { do: 'objective', text: 'Guan Yu will repay Cao Cao first, so that he can leave with honour. Yuan Shao, lord of Hebei, is marching south.' },
      ],
    },
    // ───────── the man under the parasol ─────────
    {
      id: 'parasol', trigger: 'week', when: { since: { guest: 1 }, serves: { yanliang: 'yuan', guanyu: 'shu' } },
      actions: [
        { do: 'camera', city: 'baima', distance: 40 },
        say('baima', [
          ['narrator', "Yuan Shao attacks Cao Cao with the biggest army in the realm. At Baima his champion Yan Liang kills two of Cao Cao's officers."],
          ['caocao', 'Look at them, Yunchang. Those are the horsemen of Hebei. The man under the parasol is Yan Liang, and none of my officers can beat him.'],
          ['guanyu', 'Him? He looks like a man with his own head for sale.', WRY],
          ['narrator', 'Guan Yu does not know that Liu Bei has found shelter with Yuan Shao, and has asked Yan Liang to look out for a brother with a long beard.', GRAVE],
        ]),
        { do: 'flag', set: 'baima_fight' },
        BAIMA_FIGHT,
      ],
    },
    { id: 'baima_again', trigger: 'week', once: false, when: { flag: 'baima_fight' }, actions: [BAIMA_FIGHT] },
    {
      id: 'baima_words', trigger: 'battle_start', when: { att: 'guanyu', def: 'yanliang', flag: 'baima_fight' },
      actions: [say('baima', [
        ['yanliang', 'Wait! A red face, and a long beard! Are you Guan Yunchang? I have a message for you, from your...'],
        ['narrator', 'He does not finish. Red Hare is already at the gallop, straight for the parasol.', GRAVE],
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
          ['narrator', "Yan Liang's men throw Guan Yu back. The next morning he rides out again, alone, and this time he comes back with Yan Liang's head."],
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
          ['narrator', "A few days later Yan Liang's friend Wen Chou comes to avenge him, and Guan Yu kills him too. The news reaches Yuan Shao's camp."],
          ['yuanshao', 'A red face, a long beard, and a knife like a door! That is your brother, Xuande! Two of my generals! Take him out and behead him!', ANGRY],
          ['liubei', 'There are many red faces and long beards in the world, Lord Yuan. If it is my brother, Cao Cao sent him so that you would kill me for it.'],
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
          ['narrator', "A cloth merchant from the north asks to see Guan Yu. There is a letter hidden in his sleeve, and it is in Liu Bei's hand."],
          ['narrator', '"We swore to live and die together. If you would rather have rank and riches, then take my head to Cao Cao, and he will give you both."'],
          ['guanyu', 'He thinks that I have left him! I stayed here only because I did not know where he was. Now I know.', GRIEF],
          ['narrator', 'He goes to say goodbye. Cao Cao guesses why he has come, and has a board hung on the gate to say that he is seeing nobody.'],
          ['narrator', 'He goes three times, and three times the gate is shut. So he has all the gold that Cao Cao gave him counted, and sealed up in its boxes.'],
          ['narrator', 'He hangs the seal of his new rank, Marquis of Hanshou, from a beam in the front hall, and leaves the city with the two ladies in a cart.'],
        ]),
        say('xuchang', [
          ['xiahoudun', 'Three thousand horse, my lord! I will drag him back here by that beard!', ANGRY],
          ['caocao', 'He told me from the first that he would go, and I gave him my word. Nobody is to chase him.'],
          ['caocao', 'Gold could not move him, and rank could not turn him. I respect him deeply. All of you should learn from him.', GRAVE],
          ['caocao', 'He has a cart with him, so he cannot have gone far. Bring me a good brocade robe. I shall go and see him off myself.'],
        ]),
        { do: 'camera', city: 'xuchang', distance: 34 },
        say(null, [
          ['narrator', 'At Baling Bridge Guan Yu hears horses behind him. He sends the cart on ahead, and turns Red Hare round to block the bridge.'],
          ['caocao', 'You are in a great hurry, Yunchang.'],
          ['guanyu', 'Three times I came to say goodbye, Lord Cao, and you would not see me. My brother is in the north. You gave me your word that I might go.'],
          ['caocao', 'And I keep my word. You would not have my gold, so have this robe. The nights are cold. Surely you may take a robe from a friend.'],
          ['narrator', 'An officer gets down and holds out the robe in both hands. But there are twenty horsemen behind Cao Cao, and it may be a trap.', GRAVE],
        ], 'pass'),
        { do: 'choice', id: 'robe', kind: 'decision', place: 'xuchang',
          prompt: 'The robe may be a kind gift, or a trick to get Guan Yu down from his horse. How does he take it?',
          options: [
            { label: 'On the point of the blade', zh: '挑', set: 'robe_blade', history: true, counsel: ['ganfuren', 'There are twenty of them, Brother-in-law, and the large one keeps opening and closing his hand. Do not get down.'],
              effects: [{ rep: { dread: 2 } }, { deed: ['guanyu', 'Took Cao Cao\'s robe at Baling Bridge on the point of his blade.'] }, { annal: 'At Baling Bridge Guan Yu took Cao Cao\'s robe on the point of his blade, put it on, thanked him, and did not get down.' }],
              actions: [
                { do: 'losses', officer: 'kongxiu', troops: 0.75 },
                say(null, [
                  ['narrator', 'Guan Yu reaches out with the Green Dragon Blade, lifts the robe on its point, and swings it round his shoulders. He has not left the saddle.'],
                  ['guanyu', 'Thank you for the coat. We shall meet again, Lord Cao.'],
                  ['xuchu', 'Didn\'t get down. Didn\'t bow. That\'s RUDE!', ANGRY],
                  ['caocao', 'He was one man, and we were twenty. I should have thought less of him if he had got down.', GRAVE],
                ], 'pass'),
                { do: 'toast', text: 'He is away before the news is. Dongling Pass has had no warning.' },
              ] },
            { label: 'Get down, and put it on', zh: '受', set: 'robe_hands', counsel: ['zhangliao', 'He has brought no archers, Yunchang, and he rode out in such a hurry that he forgot his hat. He means it kindly.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'At Baling Bridge Guan Yu got down from his horse, and let Cao Cao put the robe round his shoulders. Nobody on either side breathed.' }],
              actions: [
                { do: 'supply', gold: 60, food: 60 },
                say(null, [
                  ['narrator', 'Nobody moves. Cao Cao puts the coat round his shoulders himself, and does up the clasp, which takes him two tries.'],
                  ['caocao', 'If you had met me before you met him, would you have stayed with me?', GRIEF],
                  ['guanyu', 'But I met him first, Lord Cao.', GRAVE],
                ], 'pass'),
                { do: 'toast', text: 'There is bread in the cart that nobody put there, and 60 gold under it.' },
              ] },
          ] },
        say(null, [
          ['narrator', 'Nobody has given Guan Yu a travel pass, and there are five guarded gates on the road north. Without a pass, not one of them will let him by.'],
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
        ['kongxiu', 'I am Kong Xiu, and I hold this gate for the Chancellor. Show me your pass, General.'],
        ['guanyu', 'I left in a hurry. I have no pass.'],
        ['kongxiu', 'Then you must wait here while I send to the Chancellor to ask. It is about nine days, there and back.'],
        ['kongxiu', 'You may go on now if you like, General. Only you will have to leave the two ladies here with me, as a pledge.'],
        ['narrator', 'He should not have spoken of the ladies. Guan Yu lifts his blade.', GRAVE],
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
          ['narrator', 'At Luoyang the governor, Han Fu, has heard about Dongling Pass. His officer Meng Tan has a plan to stop Guan Yu.'],
          ['mengtan', 'I ride out and insult him. Then I run away, and he chases me to the gate, where you are waiting with a bow. What could go wrong?'],
          ['narrator', 'Red Hare is what goes wrong. He is so fast that Guan Yu has caught up with Meng Tan before Meng Tan can turn round to run.'],
          ['narrator', 'But Han Fu shoots, and hits. Guan Yu pulls the arrow out of his left arm with his teeth, because his right hand is holding the blade.', GRAVE],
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
          ['guanyu', 'It was only one arrow, my lady, and it has been paid for.', WRY],
          ['narrator', 'She ties it up with a strip off her own sleeve, through the curtain of the cart, so that neither of them has to look at the other.'],
        ]),
      ],
    },
    {
      id: 'temple', trigger: 'march', when: { player: true, through: 'sishui', owner: { luoyang: 'player', sishui: 'guards' }, status: { bianxi: 'active' } },
      actions: [
        say('sishui', [
          ['narrator', 'At Sishui Pass the gate stands open. Its commander, Bian Xi, has walked out ten li to meet Guan Yu, smiling, with no weapon in his hands.'],
          ['bianxi', 'General Guan! Those men at the other gates deserved what they got! I have laid a supper for you in the temple. You must be worn out!'],
          ['narrator', 'The supper is in Zhenguo Temple. It has thirty monks, and one of them, called Pujing, comes from the same county as Guan Yu.'],
          ['puqing', 'How many years is it since you left our old home in Puzhou, General?'],
          ['guanyu', 'Nearly twenty.'],
          ['puqing', 'My house was across the river from yours. I used to hear your mother calling you home to supper.'],
          ['bianxi', 'Nobody wants your life story. Pour the tea.', ANGRY],
          ['narrator', 'As he pours, the monk lifts the small knife at his belt one inch, and looks from it to the curtains along the wall. It is a warning.', GRAVE],
        ], 'moon'),
        { do: 'choice', id: 'supper', kind: 'decision', place: 'sishui',
          prompt: 'The monk has warned Guan Yu that armed men are hiding behind the curtains. What does Guan Yu do?',
          options: [
            { label: 'Ask who is behind the curtains', zh: '覺', set: 'knife_seen', history: true, counsel: ['puqing', 'It is very hot tea, General. A man ought to look well at what he is given before he picks it up.'],
              effects: [{ rep: { virtue: 1 } }, { annal: 'At Zhenguo Temple a monk named Pujing lifted his knife an inch out of his belt, and Guan Yu understood him.' }],
              actions: [
                { do: 'losses', officer: 'bianxi', troops: 0.65 },
                say('sishui', [
                  ['guanyu', 'Is this supper kindly meant, Lord Bian, or ill? ...Then why is there an axe behind every curtain?'],
                  ['narrator', 'Bian Xi has two hundred men hidden there, and they are not ready. They rush out on top of one another, in no order at all.'],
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
                  ['narrator', 'He has drunk half of his soup when Bian Xi throws his cup on the floor. It is the signal. The curtains open, and two hundred men come out.'],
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
          ['puqing', 'It is not safe for me here now. I shall wander, like a cloud. But we shall meet once more, General, on a hill, and you will need me then.', GRAVE],
          ['guanyu', 'What shall I need you for?'],
          ['puqing', 'For a few words, no more. I do not know yet what they will be. Take care on the road.', GRAVE],
        ]),
      ],
    },
    {
      id: 'inn', trigger: 'march', when: { player: true, through: 'xingyang', owner: { sishui: 'player', xingyang: 'guards' }, status: { wangzhi: 'active' } },
      actions: [
        say('xingyang', [
          ['narrator', 'The fourth gate is Xingyang. Its governor, Wang Zhi, is Han Fu\'s kinsman, and wants revenge. He hides it behind a smile.'],
          ['wangzhi', 'What the General must have been through! I have a house ready for you. The best in the town.'],
          ['narrator', 'That night Wang Zhi has dry wood piled against the walls, to burn them all in their beds. He leaves the work to a man called Hu Ban.'],
          ['narrator', 'Hu Ban has heard so much about Guan Yu that he looks in at the window. Guan Yu is reading by a lamp, with one hand on his long beard.'],
          ['huban', 'That is a man from heaven.', GRAVE],
          ['guanyu', 'Who is there?'],
          ['huban', 'Hu Ban, sir. I serve the governor. I have brought... some firewood.'],
          ['guanyu', 'Are you the son of Hu Hua, the farmer outside Xuchang? We slept a night at his house, and he gave me a letter to bring to you.'],
          ['narrator', 'The letter says that Guan Yu is the most honest man alive. Hu Ban looks at the wood that he has stacked, and is ashamed.'],
          ['huban', 'Sir, Wang Zhi means to burn you all at the third watch, and I nearly did it for him! I have opened the town gate. Take the ladies and go!', GRIEF],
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
          ['narrator', 'Guan Yu cuts him down with one stroke. That is the fourth gate, and he has had to kill five men to come this far.', GRAVE],
        ], 'burning'),
      ],
    },
    {
      id: 'ferry_words', trigger: 'battle_start', when: { city: 'ferry', att: 'guanyu', def: 'qinqi' },
      actions: [say('ferry', [
        ['narrator', 'The last gate is the ferry over the Yellow River. Guan Yu believes that Liu Bei is on the far side. Qin Qi, the captain, bars the way.'],
        ['qinqi', 'There is no boat for you, General. There may be one tomorrow, or there may not. My uncle is General Cai Yang. Go and complain to him.'],
        ['guanyu', 'Yan Liang and Wen Chou were the best fighters in Hebei, and I killed them both. Have you heard of that?'],
        ['qinqi', 'I heard that you took them by surprise.'],
        ['guanyu', 'And are you ready?', GRAVE],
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
          ['guanyu', 'Six men are dead, and I did not want to kill one of them. Lord Cao will say that this is how I repay his kindness.', GRIEF],
          ['narrator', "A boat comes across from the far bank. The man standing up in it, waving his hat, is Sun Qian, one of Liu Bei's officers."],
          ['sunqian', 'General Guan! Do not cross! Our lord is not over there!'],
          ['sunqian', 'He slipped away from Yuan Shao a week ago, and went south, to Runan. You have ridden the wrong way!', WRY],
          ['narrator', 'Guan Yu looks at the Yellow River. He has just killed a man to cross it, and now he need not cross. He turns the cart round.'],
        ], 'river'),
        { do: 'effects', list: [{ deed: ['guanyu', 'Rode through five passes, and killed the six officers who would not let him by.'] }, { annal: 'Guan Yu rode north through five passes and killed six men, and at the river was told that his brother had gone south.' }] },
        { do: 'objective', text: 'Turn south, to look for Liu Bei in Runan. The road goes by Crouching Ox Hill.' },
      ],
    },
    // ───────── somebody who has not been told ─────────
    {
      id: 'dun', trigger: 'week', when: { flag: 'ferry_over', notFlag: 'dun_over' },
      actions: [
        { do: 'move', officer: 'guanyu', city: 'ferry' },
        say('ferry', [
          ['narrator', "Three hundred horsemen come after him in a cloud of dust. The man in front has a patch over one eye. It is Xiahou Dun, Cao Cao's cousin."],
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
          ['zhangliao', "Stop, both of you! I have the Chancellor's order in writing! He is to be let through every gate!"],
          ['xiahoudun', 'Does the Chancellor know that he has killed six of our men?'],
          ['zhangliao', 'He knows. He says that he forgot to give Yunchang a pass, and that he has only himself to blame.'],
          ['zhangliao', 'Where will you go, Yunchang, if you cannot find him?'],
          ['guanyu', 'Then I shall go on looking.', GRAVE],
          ['zhangliao', 'Look out for Cai Yang. Qin Qi, whom you killed at the ferry, was his nephew. The Chancellor has forbidden him to follow you, but he may.', GRAVE],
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
          ['narrator', 'Some bandits come out of the trees at Crouching Ox Hill. The largest sees the long beard, drops his spear, and throws himself on his knees.'],
          ['zhoucang', 'It is General Guan! I am Zhou Cang! I was a Yellow Turban once, and I saw you, sir, when I was running away from you!'],
          ['zhoucang', 'I\'ve been a bandit ever since. I never knew what else to be! Let me hold your horse, sir! Let me hold ANYTHING!'],
          ['guanyu', 'Then carry my blade. It weighs eighty-two pounds.'],
          ['narrator', 'Zhou Cang takes the blade in one hand, and looks down at it like a man who has been given somebody\'s baby.'],
          ['zhoucang', "There's a town near here, Gucheng. A big fellow asked the magistrate for rice, was told no, and threw him out of his own town!"],
          ['guanyu', 'That sounds like my brother Zhang Fei. Has he got a loud voice?'],
          ['zhoucang', 'We can hear him from here.', WRY],
        ], 'pass'),
        { do: 'effects', list: [{ bond: ['guanyu', 'zhoucang', 'friend'] }, { annal: 'Zhou Cang the bandit knelt to Guan Yu at Crouching Ox Hill. He has carried the Green Dragon Blade ever since, two steps behind him.' }] },
      ],
    },
    // ───────── three drums ─────────
    {
      id: 'gucheng_gate', trigger: 'week', when: { flag: 'woniu_over', notFlag: 'drums_over', serves: { guanyu: 'shu' } },
      actions: [
        { do: 'camera', city: 'gucheng', distance: 34 },
        { do: 'move', officer: 'guanyu', city: 'woniu' },
        say('gucheng', [
          ['narrator', 'The big fellow is Zhang Fei. Sun Qian goes in to say that Guan Yu is here. Zhang Fei says not a word, puts his armour on, and rides out.'],
          ['guanyu', 'Yide! Brother!'],
          ['narrator', "Zhang Fei's spear goes past his ear. Guan Yu has dropped his blade to embrace him, and only Red Hare gets him out of the way."],
          ['zhangfei', 'Don\'t you "brother" me! You left big brother! You went over to Cao Cao, and he made you a MARQUIS! Come on, Marquis! One of us dies here!', ANGRY],
          ['ganfuren', 'Third Brother! He did not know where any of you were! He had us to think of!'],
          ['zhangfei', "He's tricked you too, sister! A loyal man dies before he serves a second lord! He's only come here to catch me!", ANGRY],
          ['guanyu', 'If I had come to catch you, I would have brought an army.'],
          ['zhangfei', 'Oh yes? Then what\'s that?', GRAVE],
          ['narrator', "There is dust all along the north road. In front of it is a flag with the name CAI on it. It is Cao Cao's general Cai Yang.", GRAVE],
        ]),
        { do: 'choice', id: 'drums', kind: 'decision', place: 'gucheng',
          prompt: 'Cai Yang has come to avenge his nephew. Now Zhang Fei is sure that Guan Yu serves Cao Cao. How does Guan Yu answer his brother?',
          options: [
            { label: 'Beat me three drums', zh: '鼓', set: 'drums_asked', history: true, counsel: ['zhoucang', "I've picked up your blade, sir! Go and beat that Cai Yang, and then your brother will HAVE to believe you!"],
              effects: [{ annal: "At Gucheng Zhang Fei took his brother for a traitor. Guan Yu asked him to beat a drum three times, and went to fetch Cai Yang's head." }],
              actions: [say('gucheng', [
                ['guanyu', 'You want to know whose man I am. Beat that drum. Three rolls. You shall have his head before the third.'],
                ['zhangfei', 'Three! And I\'ll beat them myself! And I won\'t beat them slow!', ANGRY],
              ])] },
            { label: 'Walk to the point of the spear', zh: '信', set: 'spear_walked', counsel: ['mifuren', 'Go to him with empty hands, Brother-in-law. He will not strike. I have known him for years, and he only shouts.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'At Gucheng Zhang Fei took his brother for a traitor. Guan Yu walked up to the spear with his hands empty until it touched his coat.' }],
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
      id: 'lance_words', trigger: 'battle_start', when: { att: 'zhangfei', def: 'caiyang', flag: 'drum_fight' },
      actions: [say('gucheng', [
        ['caiyang', 'Stand aside! I have come for Guan Yu! He killed my sister\'s son at the ferry!', ANGRY],
        ['zhangfei', 'Then you will have to go through ME!', ANGRY],
      ])],
    },
    {
      id: 'drum_words', trigger: 'battle_start', when: { att: 'guanyu', def: 'caiyang', flag: 'drum_fight' },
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
          ['narrator', "Zhang Fei has beaten the first roll, and is lifting his sticks for the second, when Cai Yang's head rolls up to his feet.", GRAVE],
        ]),
      ],
    },
    {
      id: 'lance_lost', trigger: 'battle_end', when: { att: 'zhangfei', def: 'caiyang', flag: 'drum_fight', winner: 'caiyang' },
      actions: [
        { do: 'status', officer: 'caiyang', status: 'dead' },
        { do: 'losses', officer: 'zhangfei', hp: 0.7 },
        say('gucheng', [
          ['narrator', 'Cai Yang gets past the spear, and lifts his sword to finish it. Guan Yu picks up his blade, and steps in front of his brother.'],
          ['guanyu', 'You came here for me, General. Here I am.', GRAVE],
          ['narrator', 'It takes one blow. Zhang Fei looks at the man on the ground, and then at his brother, and he has nothing left to shout.'],
        ]),
      ],
    },
    {
      id: 'drums_lost', trigger: 'battle_end', when: { att: 'guanyu', def: 'caiyang', flag: 'drum_fight', winner: 'caiyang' },
      actions: [
        { do: 'status', officer: 'caiyang', status: 'dead' },
        { do: 'losses', officer: 'guanyu', hp: 0.7 },
        say('gucheng', [
          ['narrator', 'Cai Yang stands his ground, and the dust hides everything. Then Zhang Fei comes through it at a gallop, roaring.'],
          ['zhangfei', 'NOBODY KILLS MY BROTHER BUT ME!', ANGRY],
          ['narrator', 'Cai Yang falls at the first blow. Then Zhang Fei hears what he has just shouted: "my brother". The quarrel is over.', WRY],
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
          ['narrator', 'Liu Bei hears that both his brothers are in Gucheng. He tells Yuan Shao that he will go and win over Liu Biao, and never comes back.'],
          ['narrator', 'One evening a man with two swords at his belt and very long ears stands in the gate of Gucheng. It is Liu Bei.'],
          ['guanyu', 'Elder brother. I ate Cao Cao\'s rice for half a year. I have to answer to you for it.', GRIEF],
          ['liubei', 'Did you think that I would ask you to?', GRIEF],
          ['narrator', 'The three of them hold on to each other in the road. It is some time before anybody can get a cart past.'],
        ]),
        say('gucheng', [
          ['narrator', 'Another man has ridden far to find Liu Bei. It is Zhao Yun, on a white horse. His lord Gongsun Zan lost his war, and died in the flames.'],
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
        { do: 'narrate', lines: ['Five years go by in peace. The barley at Xinye is sown and cut, and sown again, and Liu Bei has no battle to fight.', 'One evening Liu Biao gives a dinner for him at Xiangyang. Liu Bei leaves the table for a moment, and comes back in tears.'], scene: 'garden' },
        say('xiangyang', [
          ['liubiao', 'What is the matter, cousin? Has somebody offended you?'],
          ['liubei', 'I used to live in the saddle, and my thighs were all bone. Just now I looked down, and they have grown soft.', GRIEF],
          ['liubei', 'The days run away downhill, and I am getting old, and I have done nothing with my life. That is why I weep.', GRIEF],
          ['liubei', 'If I had one province to stand on, I should not be afraid of any man alive!'],
          ['narrator', "He has drunk three cups, and said too much. Liu Biao's wife, Lady Cai, is listening behind a screen. She fears that he wants Jing province.", GRAVE],
          ['kuaiyue', 'His horse is a Dilu, my lord. See the tear marks under its eyes, and the white blaze? A Dilu brings death to the man who rides it.'],
          ['narrator', 'Yi Ji, an officer of Liu Biao\'s who honours Liu Bei, takes him aside to warn him.'],
          ['yiji', 'Do not ride that horse, my lord. And take care what you say in this house. Lady Cai and her brother Cai Mao want you dead.'],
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
          ['narrator', "At the harvest feast in Xiangyang Lady Cai's brother, Cai Mao, puts Liu Bei in the seat of honour, and sends Zhao Yun to eat outside."],
          ['narrator', "When the wine has gone round three times, Yi Ji bends over Liu Bei's shoulder as if to fill his cup."],
          ['yiji', 'Cai Mao means to kill you. Go, now! He has men at the east gate, and the south, and the north. Only the west gate is free.', GRAVE],
          ['liubei', 'Why have they left the west?'],
          ['yiji', 'Because there is a river outside it, and no bridge.', GRAVE],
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
          ['narrator', 'It gets dark. Alone and wet through, Liu Bei follows the sound of a zither to a farm among the trees. The music stops.'],
          ['narrator', 'The old man who comes out is Sima Hui. People call him Master Water Mirror, because he can see what any man is worth.'],
          ['simahui', 'My strings went sharp. That means that a hero is listening, and that he is in trouble. Dear me! You are dripping on the step.'],
          ['simahui', 'You have fought for twenty years, General, and you still have no land of your own. Do you know why?'],
          ['simahui', 'Guan Yu, Zhang Fei, and Zhao Yun are each worth ten thousand men. But you have nobody who can plan a war for them.'],
          ['simahui', 'Sleeping Dragon, and Young Phoenix. Find one of those two, and you may have the empire.'],
          ['liubei', 'Who are they? Where do they live?'],
          ['simahui', 'Good. Good.', WRY],
          ['narrator', 'That is all that he will say. Sima Hui says that everything is good, and nobody has ever got more out of him.'],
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
          ['narrator', 'A man in a hemp coat walks about Xinye market, singing at the top of his voice that a great house is falling, and one beam cannot save it.'],
          ['xushu', 'My name is Shan Fu. I heard that you were looking for able men, my lord. I did not like to knock, so I sang.', WRY],
          ['xushu', 'That horse of yours will kill one master. I know a cure. Give it to somebody you dislike. When it has killed him, take it back.'],
          ['liubei', 'You have not finished your first cup of tea in my house, and you are teaching me to murder people. Zilong, show him out.', ANGRY],
          ['xushu', 'People say that you would not hurt one man to save yourself. I wanted to hear it from you.', GRAVE],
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
          ['narrator', 'At Fancheng, across the border, Cao Cao\'s cousin Cao Ren calls his officers together.'],
          ['caoren', 'Liu Bei is buying horses and storing grain in Xinye. The Chancellor wants him crushed before he grows strong.'],
          ['lvkuang', 'Give us five thousand men, General. We came over to the Chancellor a year ago, and we have not won him anything yet.'],
          ['lidian', 'There is a new adviser in Xinye. We ought to find out who he is, before we send anybody.'],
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
          ['narrator', 'Now Cao Ren comes himself, with twenty-five thousand men. He draws them up before Xinye in a great pattern, like a maze with eight gates.'],
          ['xushu', 'That is the Eight Gates and the Golden Lock. The gates are Rest, Life, Harm, Block, Scene, Death, Alarm, and Open.'],
          ['xushu', 'Go in by Life, Scene, or Open, and you will do well. By Harm, Alarm, or Rest, you will be hurt. By Block or by Death, you will not come out.'],
          ['liubei', 'And which one is which?'],
          ['xushu', 'The south-east gate is Life, and the west gate is Scene. And he has put nobody in the middle, to shut the gates on us.', WRY],
          ['zhaoyun', 'In at the south-east, then. Out at the west. And after that?'],
          ['xushu', 'Go in again, before they can close up. The whole pattern will come apart.'],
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
        { do: 'effects', list: [{ deed: ['zhaoyun', 'Rode into the Eight Gates by the south-east, and out by the west, and back in again.'] }, { annal: 'Cao Ren drew up the Eight Gates before Xinye. Zhao Yun rode in and out of it twice, and it came apart.' }] },
        say('xinye', [
          ['lidian', 'Somebody in Xinye knows this pattern. I did say that we should find out who he was.'],
          ['caoren', 'He has a strategist! Liu Bei! When did Liu Bei get a strategist?', ANGRY],
          ['xushu', 'He will come back tonight, hoping to catch us at our wine. And while he is here, there will be nobody to guard Fancheng.', WRY],
        ]),
        { do: 'toast', text: 'Cao Ren and Li Dian have left a quarter of their men on the plain.' },
      ],
    },
    {
      id: 'gates_lost', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'caoren', flag: 'gates_fight', winnerSide: 'foe' },
      actions: [
        say('xinye', [
          ['zhaoyun', 'I got in, sir, but the gates closed on me, and I had to cut my way out.', GRAVE],
          ['xushu', 'Then Cao Ren leads better than I thought. Everybody behind the wall! He will come tonight, and if we hold him here, Fancheng is empty.'],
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
          ['narrator', 'The magistrate of Fancheng gives Liu Bei a dinner. A tall young man stands behind his chair, and Liu Bei likes him at once.'],
          ['liubei', 'The magistrate\'s nephew. He has no father, and no mother. I would make him my son, Yunchang. Liu Feng! Is that not a good name?'],
          ['guanyu', "You have a child of your own coming, Brother. Why take in another man's? One day there will be trouble between them.", GRAVE],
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
          ['narrator', 'Cao Ren goes home to Xuchang, and tells Cao Cao about Liu Bei\'s new strategist, a man who calls himself Shan Fu.'],
          ['caocao', 'A man in a hemp coat, who sings in the street? That is not Shan Fu. That is Xu Shu of Yingchuan. Has he any family?'],
          ['narrator', 'Xu Shu has an old mother. Cao Cao has her brought to Xuchang, and tells her to write to her son and call him away from Liu Bei.'],
          ['xumu', "Every woodcutter and every herd boy knows that Liu Bei is a good man. And they all know that you are stealing the Emperor's throne!", ANGRY],
          ['narrator', 'She throws an inkstone at him. He does not kill her. He sends her gifts, keeps her letters of thanks, and has her writing copied.', GRAVE],
        ]),
        say('xinye', [
          ['xushu', 'I have to tell you my real name, my lord. It is Xu Shu. When I was young I killed a man, to avenge a friend, and I have hidden ever since.', GRIEF],
          ['xushu', 'This letter came this morning. "They will kill me unless you come. Come quickly." It is my mother\'s hand.', GRIEF],
          ['sunqian', 'Do not let him go, my lord. Cao Cao will kill his mother, and then Xu Shu will fight Cao Cao for you to his last breath.', GRAVE],
          ['liubei', 'Let them kill his mother, so that I can keep the son? Then how am I any better than Cao Cao?', GRAVE],
        ]),
        say('xinye', [
          ['narrator', 'Liu Bei rides ten li with Xu Shu to see him off, and then another ten. At last they have to part.'],
          ['xushu', 'I meant to help you win the realm, my lord. Now I can think of nothing but my mother. My mind is in pieces, and I am no use to you.', GRIEF],
          ['narrator', 'Xu Shu rides away behind a wood. Liu Bei moves his horse to one side, and then to the other. He cannot see him any more.', GRIEF],
        ], 'pass'),
        { do: 'choice', id: 'trees', kind: 'decision', place: 'xinye',
          prompt: 'The wood hides Xu Shu, and Liu Bei wants one more sight of his friend. What does he do?',
          options: [
            { label: 'Cut down those trees', zh: '伐', set: 'trees_cut', history: true, counsel: ['zhangfei', 'Which trees? ALL of them? Right! Where\'s an axe?'],
              effects: [{ remember: 'trees_cut' }, { rep: { virtue: 2 } }, { annal: 'When Xu Shu left, Liu Bei wanted to cut down a whole wood, because it hid his friend from him.' }],
              actions: [say('xinye', [
                ['sunqian', 'The trees, my lord? What for?'],
                ['liubei', 'They are in the way. I was watching him go.', GRIEF],
                ['narrator', 'They have got about half of it down when they hear the hoofs.'],
              ], 'pass')] },
            { label: 'Turn the horses round', zh: '歸', set: 'trees_left', counsel: ['zhaoyun', 'He has to hurry to his mother, my lord. If he looks back and sees us standing here, it will only be harder for him.'],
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
          ['xushu', 'I cannot stay, but I was so upset that I forgot to tell you something. At Longzhong, twenty li from Xiangyang, lives the man you need.'],
          ['xushu', 'You must go to him yourself, my lord. He is not a man who comes when he is sent for.'],
          ['liubei', 'How does he compare with you?'],
          ['xushu', 'I am a crow beside a phoenix. His name is Zhuge Liang. He lives on Sleeping Dragon Hill, and calls himself the Sleeping Dragon.'],
          ['liubei', 'The Sleeping Dragon! The old man with the zither told me to find him, and I could not get him to tell me who he was!', GRAVE],
        ], 'pass'),
        { do: 'status', officer: 'xushu', status: 'reserve' },
        { do: 'flag', set: 'trees_done' },
        { do: 'effects', list: [{ annal: 'Xu Shu went to Xuchang because of a letter that his mother had never written. He turned back once, to give Liu Bei a name: Zhuge Liang.' }] },
        { do: 'objective', text: 'Liu Bei must go to Longzhong himself, to call on Zhuge Liang.' },
      ],
    },
    // ───────── three visits ─────────
    {
      id: 'visit_one', trigger: 'week', when: { since: { trees_done: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'visit_one' },
        say('xuchang', [
          ['narrator', 'Xu Shu has ridden day and night to Xuchang. He finds his mother sitting in her room, alive and well.'],
          ['xumu', 'What are you doing here?', GRAVE],
          ['xushu', 'You wrote to me, Mother.'],
          ['xumu', 'I wrote you no letter! It is a forgery, and for that you have left a good lord? Did I teach you to read for nothing?', GRIEF],
          ['narrator', 'She goes into the next room, and takes her own life. For the rest of his days Xu Shu never gives Cao Cao a word of advice.', GRIEF],
        ]),
        { do: 'camera', city: 'longzhong', distance: 32 },
        say('longzhong', [
          ['narrator', 'At Longzhong Liu Bei and his brothers find a hut by a stream, among bamboo. He knocks at the gate himself, and a boy opens it.'],
          ['liubei', 'Tell your master that Liu Bei, General of the Left of the Han, Marquis of Yicheng, Governor of Yu, uncle to the Emperor, is here to call.'],
          ['tongzi', 'I cannot remember all of that.'],
          ['liubei', 'Say Liu Bei.', WRY],
          ['tongzi', 'He is out.'],
          ['liubei', 'When will he be back?'],
          ['tongzi', 'Three days. Or five. Or ten.'],
        ], 'pass'),
        say('longzhong', [
          ['narrator', 'On the way home they meet a scholar with a stick. He looks so wise that Liu Bei takes him for Zhuge Liang, and gets off his horse to bow.'],
          ['cuizhouping', 'I am only a friend of his, Cui Zhouping. You want to bring peace, General? Peace turns to war, and war to peace, whatever we do.'],
          ['liubei', "You may well be right, sir. But my name is Liu, and the Han is my family's house. I cannot sit still while it burns.", GRAVE],
        ], 'pass'),
      ],
    },
    {
      id: 'visit_two', trigger: 'week', when: { since: { visit_one: 1 }, serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'visit_two' },
        { do: 'date', year: 206, season: 'Winter' },
        say('longzhong', [
          ['narrator', 'In the twelfth month they hear that Zhuge Liang is at home. On the way it snows until the hills look like jade, and the woods like silver.'],
          ['zhangfei', 'It\'s too cold even to fight! And here we are out in it, looking for some farmer who won\'t even be at home!', ANGRY],
          ['narrator', 'In the hut a young man sits by the stove, humming over a book. Liu Bei bows to the floor, and makes the speech that he has prepared.'],
          ['zhugejun', 'You want my elder brother, sir. I am Zhuge Jun, the youngest of the three of us.', WRY],
          ['zhugejun', 'He went out yesterday with a friend. On the river in a boat, or up a mountain to see a monk, or playing chess in a cave. I never know.'],
          ['zhangfei', 'He\'s not in! It\'s snowing! Can we go now?', ANGRY],
          ['narrator', 'The ink has frozen. Liu Bei breathes on the brush until it will write, and leaves a letter to say that he will come again.'],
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
          ['narrator', 'In the new year Liu Bei gets ready to go a third time. He chooses a lucky day, eats no meat for three days, and puts on clean clothes.'],
          ['guanyu', 'You have called on him twice, Brother. That is already too much. I think he keeps out of the way because there is nothing in him.'],
          ['zhangfei', 'You two stay here! I\'ll go! All I need\'s a bit of rope!'],
        ]),
        say('longzhong', [
          ['narrator', 'There is still a little snow in the corners of the yard at Longzhong. The same boy opens the gate.'],
          ['tongzi', 'He is in.'],
          ['tongzi', 'He is asleep.'],
          ['narrator', 'Liu Bei tells his brothers to wait at the gate, and goes and stands at the bottom of the steps with his hands folded.'],
          ['narrator', 'The sun moves round the yard. A hen walks across it, and looks at him, and goes away. After an hour Zhang Fei looks over the fence.'],
          ['zhangfei', 'Big brother\'s standing there like a servant! And he\'s lying in bed, pretending! I\'ll go round the back and set the house on fire!', ANGRY],
        ], 'garden'),
        { do: 'choice', id: 'third', kind: 'decision', place: 'longzhong',
          prompt: 'Zhuge Liang is at home at last, and asleep. Zhang Fei has waited long enough, and wants to burn the house down. What does Liu Bei do?',
          options: [
            { label: 'Stand there until he wakes', zh: '立', set: 'yard_stood', history: true, counsel: ['guanyu', 'I have him by the belt, Brother. Stand there for as long as you like.'],
              effects: [{ remember: 'third_visit' }, { rep: { virtue: 3 } }, { deed: ['liubei', 'Stood in a yard at Longzhong for most of a day, so as not to wake a farmer.'] }, { annal: 'On the third visit he was at home, and asleep. Liu Bei stood in the yard until he woke up.' }],
              actions: [say('longzhong', [
                ['narrator', 'Zhuge Liang turns over, as if he were about to wake. Then he turns to the wall, and sleeps for another hour.'],
                ['zhugeliang', '"Who is the first to wake from the great dream? I have always known who I am. I have slept my fill of spring, and the sun is slow to set."'],
                ['tongzi', 'Uncle Liu is here. He has been standing out there for some time. He would not let me call you.'],
                ['narrator', 'Zhuge Liang goes in to change his clothes, and is in no hurry about it. Outside the gate Zhang Fei can be heard grinding his teeth.', WRY],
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
          ['narrator', 'Zhuge Liang is twenty-seven, and very tall, with a face like jade. He wears a silk cap and a cloak of crane feathers, and carries a fan.'],
          ['liubei', 'The house of Han is falling, and wicked ministers have stolen its power. I want to save it, and I am not clever enough. What must I do?'],
          ['zhugeliang', 'Cao Cao has a million men, and he has the Emperor, and gives orders in his name. You cannot fight him now.'],
          ['zhugeliang', 'Sun Quan holds the south-east behind the great river, as his father and brother did. Make him your friend, and leave his land alone.'],
          ['zhugeliang', 'But Jing province, all round us here, is where the great roads meet, and Liu Biao cannot hold it. Heaven is offering it to you.'],
          ['zhugeliang', 'West of it lies Yi: a thousand li of good earth, with mountains for a wall. Its lord, Liu Zhang, is weak, and his people want a better one.'],
          ['narrator', 'He has the boy bring out a map of the fifty-four counties of the west, and hang it on the wall. He has been working on it for years.'],
          ['zhugeliang', 'Cao Cao has the times on his side, and Sun Quan the land. You have the people. Take Jing and Yi, and a third of the realm is yours.'],
          ['zhugeliang', 'A pot stands firm on three legs. And one day, when there is trouble in the north, you can march on it by two roads at once.'],
          ['narrator', 'Liu Bei has been fighting for twenty-three years. This is the first time that anybody has shown him where he is going.', GRAVE],
        ], 'garden'),
        say('longzhong', [
          ['liubei', 'Come down with me, sir. Tell me every day what I am doing wrong.'],
          ['liubei', 'I know that you love this hill. But if you will not come down from it, sir, what is to become of the people?', GRIEF],
          ['narrator', 'He weeps until the front of his coat is wet, and both of his sleeves.'],
          ['zhugeliang', '...You do mean it. Then you shall have the use of me, General, for as long as I last.', GRAVE],
          ['zhugeliang', 'Jun. I have been asked three times, and I have to go. Do not let the fields go to weeds. I will be back when it is finished.'],
          ['narrator', 'It is a fine morning. Liu Bei and Zhuge Liang go down the hill together, talking, and neither of them looks round.', GRAVE],
        ], 'garden'),
        { do: 'join', officer: 'zhugeliang', faction: 'shu', city: 'xinye', troops: 1 },
        { do: 'effects', list: [{ annal: '207. In a hut at Longzhong a farmer of twenty-seven showed Liu Bei how to win a third of the realm. Then he put on his shoes, and came too.' }] },
        { do: 'flag', set: 'dragon_wakes' },
      ],
    },
    // ───────── lanterns ─────────
    {
      id: 'night_drum', trigger: 'week', when: { flag: 'thighs', notFlag: 'trees_done', serves: { guanyu: 'shu', zhangfei: 'shu' } },
      actions: [
        { do: 'nighttalk', city: 'xinye', pair: ['guanyu', 'zhangfei'], title: 'Three Rolls', effects: [{ loyalty: ['zhangfei', 5] }, { loyalty: ['guanyu', 5] }], lines: [
          ['zhangfei', 'Second Brother, that day at Gucheng, when I came at you with the spear. Would you really have let me kill you?'],
          ['guanyu', 'You did not kill me.'],
          ['zhangfei', "You'd dropped your blade! If your horse hadn't jumped, I'd have hit you!", GRAVE],
          ['guanyu', 'You missed, Yide.'],
          ['zhangfei', 'I never miss.', GRIEF],
          ['guanyu', 'No, you never do. That is how I knew. Go to sleep.', WRY],
        ] },
      ],
    },
    {
      id: 'night_name', trigger: 'week', when: { flag: 'xushu_in', serves: { xushu: 'shu', liubei: 'shu' } },
      actions: [
        { do: 'nighttalk', city: 'xinye', pair: ['liubei', 'xushu'], title: 'The Beam', effects: [{ loyalty: ['xushu', 5] }, { rep: { virtue: 1 } }], lines: [
          ['liubei', 'You never talk about your family, sir.'],
          ['xushu', 'There is only my mother. I was wild once, and she did not speak to me for a year. Then she sold her loom, and bought me a book.'],
          ['liubei', 'Mine wove mats. When I told her that I was going to the war, she said that I had better bring something home.'],
          ['xushu', 'And have you?'],
          ['liubei', 'Not yet. But I have found some very good friends.', WRY],
          ['xushu', 'You must meet her one day, my lord. She can tell what a man is before he has sat down. She would like you.'],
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
        yanliang: { duelStart: ['Do not get up, Yan Liang. This will be quick.'] },
        xiahoudun: { duelStart: ['I know what became of that eye, General. I shall not hold back.'] },
      },
    },
    zhangfei: { vs: { caiyang: { duelStart: ['Couldn\'t you have come tomorrow? I\'m BUSY!'] } } },
    qinqi: { start: ['No pass, no boat! And all the boats are mine!'], vs: { guanyu: { duelStart: ['You\'ve only killed nobodies so far! Would you dare to kill ME?'] } } },
    caiyang: { duelStart: ['You killed my nephew! He was all the family I had!'], duelWin: ['That was for my nephew!'] },
    kongxiu: { start: ['Nine days! Could you not wait nine days for an answer?'], duelStart: ['You shall not pass! You have no papers!'] },
    bianxi: { start: ['I had an easy end ready for you at my table, General! Now it will be a hard one!'] },
    caoren: { vs: { zhaoyun: { duelStart: ['You came in by the right gate. That was luck. You will not find the way out.'] } } },
  },
};
