// Chronicle, Shu path, Chapter 2: "Three Offers of Xu" (191-200 AD).
// A boy with a spear stops Wen Chou on a hill, and goes home with the wrong lord. A rider comes out of Beihai to ask
// whether there is really a man called Liu Bei. An old man in Xu has a province in a box, and holds it out three
// times. Lu Bu comes in out of the rain. Zhang Fei promises not to drink. A halberd is shot at. Then a kitchen
// garden in Xuchang, a letter in a belt, green plums, and thunder; and in the end two hundred thousand men, and
// three brothers on three roads.
//
// Flags: pan_over · beihai_call · hai_over · beihai_safe · xu_call (Langya is open) · ring_over · cao_gone ·
// xu_held (Xu is his) · wolf_in · south_war (Yuan Shu comes) · wine_over (Xu is lost) · back_over · halberd_over ·
// guest (Xuchang) · hunt_over · plum_over · leave_over (out again) · xu_back · liudai_over · host_over ·
// scattered (won).
import { CAST, who } from '../cast.js';
import wei02 from './wei_02_puyang.js';

const SHU = { armor: '#2f8a4a', trim: '#d0b060', cloth: '#1c4a2a', plume: '#8fe0a0' };
const XU = { armor: '#7a8a5a', trim: '#d8d0a0', cloth: '#4a5636', plume: '#c8d0a8' };
const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
// the people of Xu, and Yu Jin, as the second chapter of Wei draws them
const SEEN = Object.fromEntries(wei02.officers.map((o) => [o.id, o]));

// short hands for the events below
const grave = { mood: 'grave' }, wry = { mood: 'wry' }, angry = { mood: 'angry' }, grief = { mood: 'grief' };
const n = (text) => ['narrator', text];
const tell = (...lines) => ({ do: 'narrate', lines });
const seen = (scene, ...lines) => ({ do: 'narrate', scene, lines });
// where they talk, and (after a stroke) the painted scene behind them when the place alone would not say it: 'xiapi/moon'
const talk = (at, ...lines) => { const [place, scene] = at.split('/'); return { do: 'dialogue', place, ...(scene && { scene }), lines }; };
const flag = (set) => ({ do: 'flag', set });
const unflag = (set) => ({ do: 'unflag', set });
const fx = (...list) => ({ do: 'effects', list });
const goal = (text) => ({ do: 'objective', text });
const toast = (text) => ({ do: 'toast', text });
const move = (officers, city) => ({ do: 'move', officers, city });
const rally = (at, troops) => ({ do: 'rally', in: at, faction: 'shu', troops });
const rel = (b, r) => ({ do: 'relation', a: 'shu', b, rel: r });
const joins = (list, faction, city, troops = 0.9) => list.map((officer) => ({ do: 'join', officer, faction, city, troops }));
const owns = (list, faction) => list.map((city) => ({ do: 'owner', city, faction }));
const gone = (list, status = 'reserve') => list.map((officer) => ({ do: 'status', officer, status }));
// a battle the story starts is asked for again each week until it has been fought
const again = (id, set, fight) => ({ id, trigger: 'week', once: false, when: { flag: set }, actions: [fight] });

// everyone who goes where Liu Bei goes
const CORE = ['liubei', 'guanyu', 'zhangfei', 'jianyong'];
const HOUSE = [...CORE, 'sunqian', 'mizhu', 'mifang'];
const XU_MEN = ['mizhu', 'mifang', 'sunqian', 'chendeng', 'caobao'];

// 1. A hill beside the Pan River: Zhao Yun, whom nobody has heard of.
const PAN = { att: 'wenchou', def: 'zhaoyun' }, PAN_FIGHT = { do: 'fight', ...PAN, road: ['panhe', 'pingyuan'] };
// 2. Guan Hai rides out to look at a very small army.
const HAI = { att: 'guanyu', def: 'guanhai' }, HAI_FIGHT = { do: 'fight', ...HAI, road: ['pingyuan', 'duchang'] };
// 3. In at one side of Cao Cao's ring.
const RING = { att: 'zhangfei', def: 'yujin' }, RING_FIGHT = { do: 'fight', ...RING, road: ['langya', 'tancheng'], sup: { zhangfei: ['zhaoyun'] } };
// 4. The night Zhang Fei stopped drinking.
const WINE = { att: 'lubu', def: 'zhangfei' }, WINE_FIGHT = { do: 'fight', ...WINE, road: ['xiaopei', 'xiapi'], sup: { lubu: ['zhangliao', 'chengong'], zhangfei: ['sunqian'] } };
// 5. Ji Ling: at the ford of the Huai, and three years later, with nobody to shoot at a halberd.
const FORD = { att: 'jiling', def: 'guanyu' }, FORD_FIGHT = { do: 'fight', ...FORD, road: ['shouchun', 'xuyi'], sup: { jiling: ['leibo'], guanyu: ['liubei'] } };
const JI = { att: 'zhangfei', def: 'jiling' }, JI_FIGHT = { do: 'fight', ...JI, road: ['xiapi', 'xuyi'] };
// 6. "Zhang Liao, from the Chancellor. Open the gate."
const CHE = { att: 'guanyu', def: 'chezhou' }, CHE_FIGHT = { do: 'fight', ...CHE, road: ['pengcheng', 'xiapi'] };
// 7. Zhang Fei is drunk again. One can hear it from a long way off.
const DRUNK = { att: 'zhangfei', def: 'liudai' }, DRUNK_FIGHT = { do: 'fight', ...DRUNK, road: ['xiaopei', 'juancheng'], sup: { liudai: ['wangzhong'] } };
// 8. Torches on eight sides.
const DASH = { att: 'xiahoudun', def: 'liubei' }, DASH_FIGHT = { do: 'fight', ...DASH, road: ['juancheng', 'xiaopei'], sup: { xiahoudun: ['zhangliao', 'xuchu', 'yujin'] } };

const CHANGSHAN = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.25, secs: 30, zh: '常山趙雲', en: 'ZHAO YUN OF CHANGSHAN', line: 'Go on down the hill, sir. I am not tired yet.' };
const BEARD = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.2, secs: 25, zh: '美髯公', en: 'THE MAN WITH THE BEARD', line: 'The blade is sharp. This will be short.' };
const YAN = { at: 0.5, heal: 0.25, atk: 1.35, def: 1.2, secs: 30, zh: '燕人張飛', en: 'ZHANG FEI OF YAN', line: "I'm Zhang Fei of Yan! Does anybody want to argue about it?" };
const SOBER = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.3, secs: 30, zh: '酒醒', en: 'QUITE SOBER NOW', line: "My brother's wives are in there, Lu Bu! Don't you dare touch that door!" };
const MAN = { at: 0.5, heal: 0.25, atk: 1.25, def: 1.35, secs: 30, zh: '屢敗屢戰', en: 'NOT THE LAST TIME', line: 'I have lost everything four times, and I am still here. This way!' };

const HAI_COMES = [
  flag('hai_over'),
  talk('duchang',
    n('Guan Hai, the rebel captain, sees a small army come over the hill. He laughs, and rides out in front of his men to have a better look at it.'),
    ['guanhai', 'You again! I asked Kong Rong for ten thousand sacks of grain, to feed my people. I would have gone away with five.', wry],
    ['liubei', 'There are children in that town, Guan Hai.', grave],
    ['guanhai', 'We had children too! And nobody came over a hill for them!', angry],
    n('For a moment nobody says anything, on either side.'),
    ['guanyu', 'That is true, and I am sorry for it. But I cannot let you have this town. Come out here.', grave]),
  flag('hai_fight'),
  HAI_FIGHT,
];

// Out of the ring of torches: three brothers, three roads.
const SCATTER = [
  { do: 'camera', city: 'xiaopei', distance: 40 },
  tell('By morning the three brothers are on three roads, and not one of them knows where the other two are.'),
  talk('pengcheng/pass',
    n('Zhang Fei has got away to the top of a hill called Mangdang, with thirty riders.'),
    ['zhangfei', 'Big brother! ...Second brother!'],
    n('It is the loudest voice in the empire. It comes back to him from the other side of the valley, and nothing else does.')),
  talk('panhe/camp',
    n('Liu Bei rides north by himself. At the Yellow River he turns round to say something to his brothers, and nobody is there.'),
    ['narrator', 'Yuan Shao, the great lord of the north, rides out of his city to meet him.'],
    ['yuanshao', 'Liu Bei! My little boy is quite well again! I am so sorry that I could not come and help you. You must tell me all about it. Have you eaten?'],
    ['liubei', 'I am glad that he is better, Lord Yuan. ...May I sit down?', grief]),
  talk('xiapi/moon',
    n("In Xiapi Guan Yu has shut the gates. Liu Bei's two wives stand on the steps behind him, and hear the scouts come in, one after another."),
    ['mifuren', 'They say that nobody can find my husband.', grave],
    ['ganfuren', 'Is he dead? You would tell us, Guan Yu. Nobody else will.', grief],
    ['guanyu', 'No. He is alive.'],
    ['ganfuren', 'How do you know?'],
    ['guanyu', 'We swore to die on the same day, my lady, in a peach garden. And I am still here.', grave]),
  fx({ annal: '200. Cao Cao came east himself, and Xu fell in a night. The three brothers were scattered, and none knew if the others were alive.' }),
  flag('scattered'),
];

const SIDES = ['shu', 'kongrong', 'taoqian', 'yellow', 'wei', 'yuanshu', 'lubu', 'yuan'];
const officer = (id, faction, city, lv, o = {}) => ({ id, faction, city, lv, ...o });
const later = (id, city, lv, o = {}) => ({ id, faction: null, status: 'hidden', city, lv, find: 'story', ...o });

export default {
  id: 'shu_02_xuzhou',
  path: 'shu',
  chapter: 2,
  title: 'Three Offers of Xu',
  zh: '三讓徐州',
  year: 191,
  season: 'Winter',
  player: 'shu',
  act: { n: 1, zh: '桃園之誓', en: 'The Oath' },
  // after the novel's chapters 12 and 21
  couplet: { zh: '陶恭祖三讓徐州　曹操煮酒論英雄', en: 'Tao Qian offers Xu three times. Over warm wine, Cao Cao counts the heroes of the world.' },
  blurb: 'Old Tao Qian wants to give his whole province away, and Liu Bei is the only man he trusts with it. Liu Bei will not take it. Anybody else would.',
  region: { lon: [112.9, 119.8], lat: [32.0, 38.2] },
  camera: { city: 'pingyuan', distance: 60 },
  resources: { gold: 160, food: 320 },
  castleScale: 0.78,
  ending: { victory: { zh: '兄弟失散', city: 'xiapi' }, defeat: { zh: '徐州易主', city: 'xiapi' } },

  factions: {
    shu: { id: 'shu', name: 'Liu Bei', title: 'Liu Bei of Pingyuan', zh: '劉', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'xiapi', ai: 'player' },
    kongrong: { id: 'kongrong', name: 'Kong Rong', title: 'Kong Rong of Beihai', zh: '孔', ruler: 'kongrong', color: '#d88aa0', color2: '#f8c8d4', major: false, capital: 'beihai', ai: 'passive' },
    taoqian: { id: 'taoqian', name: 'Tao Qian', title: 'Governor of Xu', zh: '陶', ruler: 'taoqian', color: '#7a8a5a', color2: '#c8d0a8', major: false, capital: 'tancheng', ai: 'passive' },
    yellow: { id: 'yellow', name: 'Guan Hai', title: 'The Yellow Turbans of Qing', zh: '黃', ruler: 'guanhai', color: '#d8b02a', color2: '#ffe88a', major: false, capital: 'duchang', ai: 'normal', aggression: 0.3, graceWeeks: 3, maxPlans: 1, maxAttackers: 1 },
    wei: { id: 'wei', name: 'Cao Cao', title: 'Cao Cao of Yanzhou', zh: '曹', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xuchang', ai: 'normal', aggression: 0, graceWeeks: 99, maxPlans: 1, maxAttackers: 2 },
    yuanshu: { id: 'yuanshu', name: 'Yuan Shu', title: 'Yuan Shu of Huainan', zh: '仲', ruler: 'yuanshu', color: '#8a8fa3', color2: '#c0c4d4', major: true, capital: 'shouchun', ai: 'normal', aggression: 0, graceWeeks: 99, maxPlans: 1, maxAttackers: 2 },
    lubu: { id: 'lubu', name: 'Lu Bu', title: 'A Guest', zh: '呂', ruler: 'lubu', color: '#8c1c2c', color2: '#e06070', major: false, capital: 'henei', ai: 'passive' },
    yuan: { id: 'yuan', name: 'Yuan Shao', title: 'Yuan Shao of Ji', zh: '袁', ruler: 'yuanshao', color: '#d9a62a', color2: '#f5d77a', major: false, capital: 'panhe', ai: 'passive' },
  },
  // Everyone leaves everyone alone until the story says otherwise, but for Guan Hai, who is at war with Liu Bei and Kong Rong.
  relations: SIDES.flatMap((a, i) => SIDES.slice(i + 1).map((b) => [a, b, a === 'shu' && ['kongrong', 'taoqian'].includes(b) ? 'ally' : b === 'yellow' && a !== 'taoqian' ? 'hostile' : 'neutral'])),

  cities: [
    { id: 'panhe', name: 'The Pan River', zh: '磐河', lon: 117.35, lat: 37.95, size: 1, kind: 'camp', role: 'ford', owner: 'yuan', fort: 3 },
    { id: 'pingyuan', name: 'Pingyuan', zh: '平原', lon: 116.4, lat: 37.15, size: 1, kind: 'city', role: 'farm', owner: 'shu', fort: 2 },
    { id: 'duchang', name: 'Duchang', zh: '都昌', lon: 118.0, lat: 36.8, size: 1, kind: 'camp', role: 'camp', owner: 'yellow', fort: 2 },
    { id: 'beihai', name: 'Beihai', zh: '北海', lon: 119.2, lat: 36.5, size: 2, kind: 'city', role: 'market', owner: 'kongrong', fort: 4 },
    { id: 'langya', name: 'Langya', zh: '琅邪', lon: 118.75, lat: 35.6, size: 1, kind: 'city', role: 'village', owner: 'taoqian', fort: 2 },
    { id: 'tancheng', name: 'Tancheng', zh: '郯城', lon: 118.45, lat: 34.7, size: 2, kind: 'city', role: 'metro', owner: 'taoqian', fort: 3 },
    { id: 'xiapi', name: 'Xiapi', zh: '下邳', lon: 117.95, lat: 33.8, size: 3, kind: 'city', role: 'city', owner: 'taoqian', fort: 4 },
    { id: 'pengcheng', name: 'Pengcheng', zh: '彭城', lon: 117.0, lat: 34.3, size: 2, kind: 'city', role: 'barracks', owner: 'wei', fort: 2 },
    { id: 'xiaopei', name: 'Xiaopei', zh: '小沛', lon: 116.1, lat: 34.95, size: 1, kind: 'city', role: 'gate', owner: 'taoqian', fort: 3 },
    { id: 'xuyi', name: 'Xuyi', zh: '盱眙', lon: 118.4, lat: 32.9, size: 1, kind: 'city', role: 'ford', owner: 'taoqian', fort: 3 },
    { id: 'shouchun', name: 'Shouchun', zh: '壽春', lon: 116.75, lat: 32.5, size: 2, kind: 'city', role: 'metro', owner: 'yuanshu', fort: 5 },
    { id: 'juancheng', name: 'Juancheng', zh: '鄄城', lon: 115.15, lat: 35.65, size: 2, kind: 'city', role: 'barracks', owner: 'wei', fort: 4 },
    { id: 'xuchang', name: 'Xuchang', zh: '許昌', lon: 113.9, lat: 34.1, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 5 },
    { id: 'caiyuan', name: 'The Kitchen Garden', zh: '菜園', lon: 114.7, lat: 33.3, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 1 },
    { id: 'henei', name: 'Henei', zh: '河內', lon: 113.4, lat: 35.55, size: 1, kind: 'camp', role: 'camp', owner: 'lubu', fort: 2 },
  ],
  // `never`: only the side named uses that road (Yuan Shu comes up it, Cao Cao comes down it).
  roads: [
    ['panhe', 'pingyuan', { lock: 'never', by: 'yuan' }], ['pingyuan', 'duchang', { lock: 'beihai_call' }], ['duchang', 'beihai'],
    ['beihai', 'langya', { lock: 'xu_call' }], ['langya', 'tancheng'], ['tancheng', 'xiapi'], ['xiapi', 'xuyi'],
    ['tancheng', 'pengcheng', { lock: 'cao_gone' }], ['xiapi', 'pengcheng', { lock: 'cao_gone' }], ['pengcheng', 'xiaopei', { lock: 'cao_gone' }],
    ['xuyi', 'shouchun', { lock: 'never', by: 'yuanshu' }], ['xiaopei', 'juancheng', { lock: 'never', by: 'wei' }],
    ['juancheng', 'xuchang', { lock: 'never', by: 'wei' }], ['xuchang', 'caiyuan', { lock: 'never', by: 'wei' }], ['juancheng', 'henei', { lock: 'never', by: 'lubu' }],
  ],

  officers: [
    officer('liubei', 'shu', 'pingyuan', 11, { elusive: true, items: ['twinswords'], quote: 'Whatever I have been given in my life, I have had to give back sooner or later.' }),
    officer('guanyu', 'shu', 'pingyuan', 13, { elusive: true, items: ['greendragon'] }),
    officer('zhangfei', 'shu', 'pingyuan', 12, { elusive: true, items: ['serpentspear'], quote: 'I\'ve stopped drinking! I stop every night, about this time!' }),
    { ...CAST.jianyong, ...officer('jianyong', 'shu', 'pingyuan', 8, { elusive: true }) },
    officer('zhaoyun', 'shu', 'pingyuan', 12, { elusive: true, find: 'story', quote: 'I am looking for a lord who is kind to his people. He need not be the strongest. I can wait.' }),
    later('gongsunzan', 'panhe', 12),
    later('taishici', 'beihai', 12, { elusive: true, quote: 'My mother says that I owe Kong Rong a kindness. I have never yet won an argument with my mother.' }),
    // Yuan Shao, who is always sorry to hear it
    officer('yuanshao', 'yuan', 'panhe', 14, { hold: true }),
    officer('wenchou', 'yuan', 'panhe', 13, { elusive: true }),
    // Beihai, and what is sitting round it
    officer('kongrong', 'kongrong', 'beihai', 10, { hold: true }),
    officer('wuanguo', 'kongrong', 'beihai', 9, { hold: true }),
    officer('zongbao', 'kongrong', 'beihai', 8, { hold: true }),
    officer('guanhai', 'yellow', 'duchang', 12, { elusive: true, quote: 'They call us bandits. We were farmers. One bad year was enough.' }),
    // Xu
    { ...SEEN.taoqian, lv: 9, quote: 'Take Xu, Liu Bei. It is a heavy thing to carry, and I am old.' },
    { ...SEEN.chendeng, city: 'xiapi', lv: 11, elusive: true, quote: 'I have served four governors of Xu. Only one of them was my own choice.' },
    { ...SEEN.mizhu, lv: 9, elusive: true, quote: 'I have been rich all my life. Until I met Liu Bei, I never knew that money was good for anything.' },
    officer('mifang', 'taoqian', 'tancheng', 9, { elusive: true, name: 'Mi Fang', zh: '糜芳', war: 58, lead: 56, int: 48, troops: ['shield', 'archer'], special: { name: 'Keeper of the Stores', zh: '守倉', kind: 'rally', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My brother gives everything away. Somebody has to count it.' }),
    { ...CAST.sunqian, ...officer('sunqian', 'taoqian', 'tancheng', 9, { elusive: true }) },
    officer('caobao', 'taoqian', 'xiapi', 10, { elusive: true, name: 'Cao Bao', zh: '曹豹', war: 66, lead: 64, int: 44, troops: ['shield', 'spear'], special: { name: 'A Famous Son-in-Law', zh: '呂布岳丈', kind: 'quake', power: 0.95 }, look: { body: 'heavy', skin: '#e3b48c', ...XU, helm: 'plume', hair: '#3a3028', beard: 'full', weapon: 'halberd', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I do not drink. I made a vow before Heaven, and nobody has ever made me break it.' }),
    // Cao Cao in white, and Cao Cao in no hurry
    officer('caocao', 'wei', 'pengcheng', 15, { hold: true, elusive: true }),
    officer('guojia', 'wei', 'xuchang', 12, { hold: true, elusive: true }),
    { ...SEEN.yujin, city: 'pengcheng', lv: 11, elusive: true },
    later('xiahoudun', 'juancheng', 17, { elusive: true }),
    later('xuchu', 'xuchang', 17, { elusive: true }),
    later('chezhou', 'xiapi', 14, { hold: true, name: 'Che Zhou', zh: '車冑', war: 70, lead: 68, int: 48, troops: ['archer', 'shield'], special: { name: 'Come Back When It Is Light', zh: '天明相見', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'goatee', weapon: 'bow', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'I open the gate at dawn. It is written on the gate.' }),
    later('liudai', 'juancheng', 14, { elusive: true, name: 'Liu Dai', zh: '劉岱', war: 68, lead: 66, int: 50, troops: ['spear', 'cavalry'], special: { name: 'Another Man\'s Banner', zh: '虛張旗號', kind: 'rally', power: 0.95 }, look: { body: 'heavy', skin: '#e3b48c', ...WEI, helm: 'crown', hair: '#2a2018', beard: 'goatee', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: true }, quote: 'The Chancellor is in that carriage. No, you may not look inside.' }),
    later('wangzhong', 'juancheng', 13, { elusive: true, name: 'Wang Zhong', zh: '王忠', war: 67, lead: 62, int: 40, troops: ['sword', 'spear'], special: { name: 'He Drew the Short Straw', zh: '拈鬮先行', kind: 'pierce', power: 0.95 }, look: { body: 'slim', skin: '#d9a77f', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'After you, General Liu. No, I insist.' }),
    // Yuan Shu, who has a stone in a box
    officer('yuanshu', 'yuanshu', 'shouchun', 13, { hold: true, elusive: true }),
    officer('jiling', 'yuanshu', 'shouchun', 13, { elusive: true }),
    officer('zhangxun', 'yuanshu', 'shouchun', 11),
    officer('leibo', 'yuanshu', 'shouchun', 10),
    // the wolf
    later('lubu', 'henei', 17, { elusive: true, items: ['redhare', 'skypiercer'], quote: 'Every man who ever took Lu Bu in has wronged him. Remember that, when you open the door.' }),
    later('chengong', 'henei', 13),
    later('zhangliao', 'henei', 16, { elusive: true }),
  ],
  npcs: [
    who('xiandi'), who('dongcheng'), who('mifuren', 'shu'), who('ganfuren', 'shu'),
    { id: 'messenger', name: 'Messenger', zh: '信使', faction: null, look: { body: 'slim', skin: '#d9a77f', armor: '#6a6a6a', trim: '#c8b88a', cloth: '#3a3a3a', helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false } },
    { id: 'farmer', name: 'An old man of Xu', zh: '老農', faction: null, look: { body: 'old', skin: '#c8935f', armor: '#7a6a4a', trim: '#a8946a', cloth: '#5a4a30', helm: 'hood', hair: '#c8c8c8', beard: 'long', weapon: 'spear', mount: 'none', horse: '#6b4a2e', cape: false } },
  ],

  items: ['twinswords', 'greendragon', 'serpentspear', 'redhare', 'skypiercer', 'tigertally'],
  treasury: [],

  objectives: {
    text: 'Hold the town of Pingyuan, and train your men. Sooner or later somebody will ask for help.',
    win: [{ type: 'flag', flag: 'scattered', towns: ['xiapi', 'duchang'], text: 'Stand by the people of Xu for as long as you can, and get away alive' }],
    lose: [
      { type: 'flag', flag: 'beihai_lost', text: 'Beihai has fallen. The people there had heard that a man called Liu Bei helped anyone who asked. He came three days too late.' },
      { type: 'flag', flag: 'south_lost', city: 'xuyi', text: "Yuan Shu's army has come through Xuyi, and there is nothing behind it but Xu. Old Tao Qian had said that it was a heavy thing to carry." },
      { type: 'flag', flag: 'xiapi_lost', city: 'xiapi', text: "Xiapi has fallen again, with Liu Bei's wives inside it. Lu Bu, at least, set a guard on their door, and sent them melons. Nobody will now." },
      { type: 'captured', officer: 'liubei', text: 'Liu Bei has been taken prisoner. An old man once offered him a whole province. Now nobody offers him so much as a chair.' },
      { type: 'deadline', after: 'leave_over', weeks: 7, unless: 'xu_back', text: 'Che Zhou still holds Xiapi, and Cao Cao is sorry that he ever lent Liu Bei an army. There will not be another chance.' },
      { type: 'deadline', week: 46, text: 'The years have gone by, and other men have used them better. There is no place left on the map for a lord without a town.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.95 }, normal: { enemyPower: 1.08 }, hard: { enemyPower: 1.2, storyPower: 1.12 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: 'Liu Bei was given Xu, and lost it, and won it back, and lost it again. He is forty years old, and he has nothing at all. But Cao Cao once told him that there were only two heroes in the world, and that he was one of them.',
    teaser: "Guan Yu stands on a bare hill, with an army all round it, and his brother's two wives to protect. He will come down, but he has three conditions. Listen to the next chapter: The Sleeping Dragon.",
    defeat: 'Old Tao Qian held out his box, with the seal of Xu inside it. In the end it might have been kinder to everybody if he had kept it shut.',
  },

  onMemory: {
    luzhi_vouched: { line: ['jianyong', 'Your old teacher, Lu Zhi, has written again. He is well, he is planting trees, and he says that you never could do your sums.'] },
    seal_hung: { line: ['zhangfei', 'I still think about that inspector at Anxi, tied to his post with your seal round his neck. Best job we ever left!'] },
    whip_held: { line: ['jianyong', 'They all say now that it was Zhang Fei who beat that inspector at Anxi. I do not correct them. You have such a mild face, Liu Bei.'] },
  },

  events: [
    // ───────── nobody yet ─────────
    // The story has something for each of the brothers to do later: one who has been taken gets out of it by the week's end.
    ...['guanyu', 'zhangfei'].map((id) => ({
      id: `out_${id}`, trigger: 'week', once: false, when: { notServes: { [id]: 'player' }, notFlag: 'scattered' },
      actions: [...joins([id], 'shu', 'xiapi', 0.35), toast(`${id === 'guanyu' ? 'Guan Yu' : 'Zhang Fei'} was a prisoner for four days, and has broken out. They are still mending the door.`)],
    })),
    {
      id: 'opening', trigger: 'start',
      actions: [
        seen('burning', 'The year is 191. Dong Zhuo has burned the capital, and gone west. The lords who came to fight him go home, and fight one another.',
          'Yuan Shao promised Gongsun Zan half of Ji province, and has kept all of it. Their two armies meet at the Pan river.',
          'Liu Bei keeps the small town of Pingyuan for Gongsun Zan, his old schoolfellow. He hears of the battle, and calls for his horse.'),
        talk('panhe',
          n("At the Pan river Gongsun Zan has lost the bridge, his helmet, and his bow. Yuan Shao's champion, Wen Chou, is five lengths behind him."),
          ['wenchou', 'Get down off that horse, and I will make it quick!', angry],
          ['gongsunzan', 'Is there nobody on this hill? Will nobody help me?'],
          n('Half way up the hill sits a boy, with a spear across his knees. He has left Yuan Shao, and is looking for a better lord. He gets up.'),
          ['zhaoyun', 'Ride on behind me, sir. The path is better on the left.'],
          ['wenchou', 'And who are you supposed to be?'],
          ['zhaoyun', 'Nobody, yet.', wry]),
        flag('pan_fight'),
        PAN_FIGHT,
      ],
    },
    again('pan_again', 'pan_fight', PAN_FIGHT),
    {
      id: 'pan_battle', trigger: 'battle_start', once: false, when: { ...PAN, flag: 'pan_fight' },
      actions: [{ do: 'battle', duel: true, left: 'zhaoyun', hero: CHANGSHAN, time: 'dusk', place: 'river', fate: 'fled', loseFate: 'fled', title: 'Nobody, Yet', titleZh: '磐河救主', music: 'duel',
        note: 'Nobody has heard of Zhao Yun yet. Hold Wen Chou back until somebody comes over the hill.' }],
    },
    {
      id: 'pan_won', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight', winner: 'zhaoyun' },
      actions: [fx({ deed: ['zhaoyun', 'Stopped Wen Chou on a hill by the Pan river, before anyone knew his name.'] }, { annal: "At the Pan river a boy called Zhao Yun stood in Wen Chou's way, and it was Wen Chou who went back down the hill." })],
    },
    {
      id: 'pan_lost', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight', winner: 'wenchou' },
      actions: [fx({ annal: 'At the Pan river a boy called Zhao Yun held Wen Chou for fifty bouts. It was long enough: Gongsun Zan got away.' })],
    },
    {
      id: 'pan_done', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight' },
      actions: [
        unflag('pan_fight'),
        flag('pan_over'),
        talk('panhe',
          n('Then Liu Bei and his brothers come round the hill, with a small army. One of them has a red face, and one has a very big voice.'),
          ['yuanshao', 'That is the one with the red face! He killed Hua Xiong! Back over the bridge! Everybody back!'],
          n('Yuan Shao drops his sword in the river, and does not stop for it. In the spring the court orders both sides to make peace.')),
        talk('pingyuan/gate',
          ['gongsunzan', 'This is the boy who saved me, Liu Bei. He is Zhao Yun, of Changshan. As far as I can tell, he never gets tired.'],
          ['zhaoyun', 'I served Yuan Shao, and left him. He counts his provinces every morning, and I never heard him speak of the people in them.', grave],
          ['liubei', 'And now you serve Gongsun Zan?'],
          ['zhaoyun', "He keeps the raiders off the northern farms. I hoped that he did it for the farmers' sake.", grave],
          n('The two of them look at each other for rather a long time, and neither says a word.'),
          ['zhangfei', 'Is one of them going to say something?'],
          ['guanyu', 'They are saying it, Zhang Fei.', wry]),
        { do: 'choice', id: 'zilong', kind: 'decision', place: 'pingyuan',
          prompt: 'Zhao Yun has given his word to Gongsun Zan, and must go north with him. What does Liu Bei say to him, where the road divides?',
          options: [
            { label: 'Serve him. We shall meet again', zh: '待', set: 'zilong_waits', history: true, counsel: ['guanyu', 'He has given his word to a man, Brother. You would not think so well of him if he broke it for you.'],
              effects: [{ loyalty: ['zhaoyun', 8] }, { rep: { virtue: 2 } }, { annal: 'Liu Bei and Zhao Yun parted on the road north. Nothing was settled between them, and both of them were in tears.' }],
              actions: [
                { do: 'supply', food: 60 },
                talk('pingyuan/gate',
                  ['zhaoyun', 'I took Gongsun Zan for a hero. I see now that he is only another Yuan Shao.', grief],
                  ['liubei', 'Be patient, and serve him for a while. The day will come when we meet again.', grave],
                  n("Liu Bei walks beside Zhao Yun's horse, with his hand on the bridle, as far as he can go. Then he goes a little further.")),
                toast('Gongsun Zan is pleased with both of them, and sends 60 food to Pingyuan.'),
              ] },
            { label: 'Ask him to stay', zh: '留', set: 'zilong_asked', counsel: ['zhangfei', "So ask him! What's the worst he can say? Look at him, he'd even say no politely!"],
              effects: [{ loyalty: ['zhaoyun', 10] }, { bond: ['liubei', 'zhaoyun', 'friend'] }, { annal: 'It was not good manners, but Liu Bei asked Zhao Yun to stay. Zhao Yun said no, and called him "my lord" by mistake.' }],
              actions: [
                talk('pingyuan/gate',
                  ['liubei', 'I have one town, with one gate, and I still owe money for the gate. You may have both of them, if you will stay.', grave],
                  ['zhaoyun', 'I have given my word to another man, my lord.'],
                  n('He rides a little way, stops, and turns round in the saddle.'),
                  ['zhaoyun', '...I called you "my lord". I had not meant to say it aloud.', wry]),
                toast('When Zhao Yun comes back one day, he will bring more men than he promised.'),
              ] },
          ] },
        ...gone(['zhaoyun']),
        goal('Hold the town of Pingyuan, and train your men. Sooner or later somebody will ask for help.'),
      ],
    },

    // ───────── is there a Liu Bei? ─────────
    {
      id: 'beihai', trigger: 'week', when: { since: { pan_over: 1 } },
      actions: [
        flag('beihai_call'),
        { do: 'date', year: 194, season: 'Spring' },
        tell('The year is 194. Lu Bu has killed Dong Zhuo, and has been looking for a home ever since. In the east the Yellow Turbans have risen again.'),
        talk('pingyuan',
          n('A rider comes in at the north gate of Pingyuan, with three arrows stuck in his saddle. He asks for Liu Bei.'),
          ['taishici', 'I am Taishi Ci, of Donglai. Kong Rong of Beihai is no relation of mine. But he looked after my mother, all the years that I was away.'],
          ['taishici', "Guan Hai's rebels are all round his town. Every morning I rode out and shot at a target, until they no longer got up to watch.", wry],
          ['taishici', 'This morning I did not stop. I rode straight through them. Lord Kong says that there is a man called Liu Bei who helps people.'],
          ['liubei', 'The great Kong Rong knows that there is a Liu Bei in the world?', grave],
          ['zhangfei', 'He\'s gone red, second brother! Look at his ears!', wry]),
        ...joins(['taishici'], 'shu', 'pingyuan', 0.5),
        { do: 'choice', id: 'beihai', kind: 'decision', place: 'pingyuan',
          prompt: 'Beihai has grain for only a few weeks. Liu Bei has three thousand men, but half of their horses have no shoes. How soon does he go?',
          options: [
            { label: 'Go tonight, as we are', zh: '急', set: 'beihai_fast', history: true, counsel: ['taishici', 'Three thousand men tonight are worth thirty thousand next month. I have seen how many sacks they have left.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Taishi Ci asked Liu Bei for help at noon, and Liu Bei was on the road by dark.' }],
              actions: [
                { do: 'losses', officer: 'guanhai', troops: 0.75 },
                toast('Guan Hai is not expecting anyone. A quarter of his men are away, looking for food.'),
              ] },
            { label: 'Two days, to shoe the horses', zh: '備', set: 'beihai_slow', counsel: ['guanyu', 'We shall never catch him on lame horses. Guan Hai slipped away from us once, at Qingzhou. He will not do it twice.'],
              effects: [{ annal: 'Liu Bei took two days to shoe the horses, and then went to Beihai with his whole army.' }],
              actions: [
                rally('pingyuan', 0.3),
                { do: 'fort', city: 'beihai', add: -1 },
                toast('The ranks at Pingyuan are full. At Beihai a piece of the north wall has come down.'),
              ] },
          ] },
        { do: 'ai', faction: 'yellow', aggression: 0.6, graceWeeks: 0 },
        goal('March on Duchang, beat Guan Hai, and save Beihai.'),
      ],
    },
    { id: 'hai_march', trigger: 'march', when: { through: 'duchang', flag: 'beihai_call', notFlag: 'hai_over', serves: { guanyu: 'player', guanhai: 'yellow' } }, actions: HAI_COMES },
    { id: 'hai_waits', trigger: 'week', when: { since: { beihai_call: 2 }, notFlag: 'hai_over', serves: { guanyu: 'player', guanhai: 'yellow' } }, actions: HAI_COMES },
    again('hai_again', 'hai_fight', HAI_FIGHT),
    {
      id: 'hai_battle', trigger: 'battle_start', once: false, when: { ...HAI, flag: 'hai_fight' },
      actions: [{ do: 'battle', duel: true, hero: BEARD, time: 'dawn', place: 'camp', fate: 'slain', loseFate: 'fled', title: 'Guan Hai before Beihai', titleZh: '北海解圍', music: 'duel',
        note: 'Guan Hai has ridden out in front of his own army. If he falls, his men will run.' }],
    },
    {
      id: 'hai_burned', trigger: 'battle_start', when: { ...HAI, flag: 'hai_fight', memory: 'book_burned' },
      actions: [talk('duchang',
        ['guanhai', "You burned Zhang Jiao's book. The Master's own book! I was told. Every page of it.", grave],
        ['guanyu', 'We burned it with him. He had believed in it to the end, and it was his.', grave])],
    },
    {
      id: 'hai_won', trigger: 'battle_end', when: { ...HAI, flag: 'hai_fight', winner: 'guanyu' },
      actions: [
        unflag('hai_fight'),
        ...gone(['guanhai'], 'dead'),
        ...owns(['duchang'], 'kongrong'),
        fx({ deed: ['guanyu', 'Killed Guan Hai in front of ten thousand men, and raised the siege of Beihai.'] }, { annal: 'Guan Yu killed Guan Hai before Beihai. Those of the Yellow Turbans who still had homes went back to them.' }),
        flag('beihai_safe'),
      ],
    },
    {
      id: 'hai_lost', trigger: 'battle_end', when: { ...HAI, flag: 'hai_fight', winner: 'guanhai' },
      actions: [unflag('hai_fight'), goal('Guan Hai has gone back into his camp at Duchang. Take it before Beihai starves.')],
    },
    {
      id: 'hai_camp', trigger: 'capture', when: { city: 'duchang', to: 'player', notFlag: 'beihai_safe' },
      actions: [
        ...gone(['guanhai'], 'dead'),
        fx({ annal: "Liu Bei took Guan Hai's camp at Duchang, and that night the people of Beihai had supper." }),
        flag('hai_over'), unflag('hai_fight'), flag('beihai_safe'),
      ],
    },
    {
      id: 'hai_late', trigger: 'week', when: { since: { hai_over: 5 }, notFlag: 'beihai_safe' },
      actions: [
        tell('In the end the men of Beihai come out by themselves, hungry as they are. Their captain, Zong Bao, is killed. Few are left on either side.'),
        { do: 'losses', officers: ['liubei', 'guanyu', 'zhangfei'], troops: 0.7 },
        ...gone(['guanhai', 'zongbao'], 'dead'),
        ...owns(['duchang'], 'kongrong'),
        flag('beihai_safe'),
      ],
    },
    { id: 'beihai_falls', trigger: 'capture', when: { city: 'beihai', to: 'yellow', notFlag: 'beihai_safe' }, actions: [flag('beihai_lost')] },

    // ───────── white banners ─────────
    {
      id: 'mizhu', trigger: 'week', when: { since: { beihai_safe: 1 } },
      actions: [
        flag('xu_call'),
        talk('beihai',
          ['narrator', 'Beihai is safe. Kong Rong gives a dinner to thank Liu Bei, and puts him in the best seat.'],
          ['kongrong', 'When I was four I gave my brothers the bigger pears, and people still praise me for it. You gave me an army. Please, sit down.', wry],
          ['taishici', 'My mother says that our debt is paid, Lord Kong. Now Liu Yao calls me south. He comes from my own county, and I cannot refuse.'],
          n('One more guest sits there, in a fine coat, dusty to the knees. He has ridden far, and is waiting for a chance to speak.'),
          ['mizhu', "I am Mi Zhu, from Xu province. Lord Liu, Cao Cao's father was robbed and murdered on our road, by one of our own officers.", grave],
          ['mizhu', 'Our governor, Tao Qian, wept for a day. Now Cao Cao comes for revenge, all in white. Where he has passed, the very wells taste of ash.', grief]),
      ],
    },
    { id: 'xu_was_unanswered', trigger: 'week', when: { since: { beihai_safe: 1 }, memory: 'xu_unanswered' },
      actions: [talk('beihai', ['mizhu', 'They say that the Si river has stopped flowing, Lord Liu. There were too many dead in it.', grief])] },
    { id: 'xu_was_answered', trigger: 'week', when: { since: { beihai_safe: 1 }, memory: 'xu_answered' },
      actions: [talk('beihai', ['mizhu', 'They say that one of his own generals spoke to him at the Si river, and he stopped the killing. But he has not gone home.', grave])] },
    {
      id: 'lent', trigger: 'week', when: { since: { beihai_safe: 1 } },
      actions: [
        talk('panhe',
          ['narrator', 'Liu Bei has too few men to face Cao Cao. So he goes first to his old friend Gongsun Zan, to borrow some.'],
          ['gongsunzan', 'What has Cao Cao ever done to you? Nothing! Why must you go and stand in his way?'],
          ['liubei', 'I have given my word.'],
          ['gongsunzan', 'Two thousand men, then. It is only a loan. I have counted them.'],
          ['liubei', 'And Zhao Yun.'],
          ['gongsunzan', '...And Zhao Yun. I saw the way that you two said goodbye.', wry]),
        ...gone(['taishici']),
        ...owns(['duchang'], 'kongrong'),
        ...owns(['langya'], 'shu'),
        ...joins(['zhaoyun'], 'shu', 'langya'),
        move(CORE, 'langya'),
        rel('wei', 'hostile'),
        goal("Cao Cao's camps are all round Tancheng, where Tao Qian is. Gather at Langya, and cut a way in to him."),
      ],
    },
    { id: 'lent_more', trigger: 'week', when: { flag: 'zilong_asked', since: { xu_call: 1 }, serves: { zhaoyun: 'player' } }, actions: [{ do: 'level', officer: 'zhaoyun', add: 1 }, rally('langya', 0.15)] },
    {
      id: 'ring', trigger: 'week', when: { since: { xu_call: 1 }, serves: { zhangfei: 'player', yujin: 'wei' } },
      actions: [
        talk('langya/nightcamp',
          n("Cao Cao's camps lie round Tancheng like a ring. Yu Jin has the north side. His tents stand in straight lines, and so do his men."),
          ['zhangfei', 'We go in there, and we come out there! What\'s so hard about that?'],
          ['zhaoyun', 'There are nine thousand men standing in between, General.'],
          ['zhangfei', 'So what? They can\'t all be standing in the same place!', wry],
          ['yujin', 'Nobody passes. It says so in the order. I wrote the order.']),
        flag('ring_fight'),
        RING_FIGHT,
      ],
    },
    again('ring_again', 'ring_fight', RING_FIGHT),
    {
      id: 'ring_battle', trigger: 'battle_start', once: false, when: { ...RING, flag: 'ring_fight' },
      actions: [{ do: 'battle', hero: YAN, retreatAt: 0.4, time: 'dusk', place: 'camp', fate: 'fled', loseFate: 'fled', title: 'In at One Side', titleZh: '突圍入城', music: 'battle',
        note: 'Break Yu Jin\'s line and the road to Tancheng is open. You do not have to beat all of Cao Cao.' }],
    },
    {
      id: 'ring_won', trigger: 'battle_end', when: { ...RING, flag: 'ring_fight', winnerSide: 'player' },
      actions: [fx({ deed: ['zhangfei', 'Went into Cao Cao\'s ring at Tancheng on one side, and came out of it on the other.'] }, { annal: "Zhang Fei and Zhao Yun cut a road through Cao Cao's camps to the gate of Tancheng, wide enough for a thousand men." })],
    },
    {
      id: 'ring_lost', trigger: 'battle_end', when: { ...RING, flag: 'ring_fight', winnerSide: 'enemy' },
      actions: [
        { do: 'losses', officers: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun'], troops: 0.75 },
        fx({ annal: 'Liu Bei\'s men got into Tancheng in the dark, by twos and threes, through a drain. A good many did not get in.' }),
      ],
    },
    {
      id: 'offer', trigger: 'battle_end', when: { ...RING, flag: 'ring_fight' },
      actions: [
        unflag('ring_fight'),
        flag('ring_over'),
        talk('tancheng',
          ['narrator', 'Inside Tancheng the old governor of Xu, Tao Qian, comes down to the gate himself to meet them.'],
          ['taoqian', 'I saw your banner from the wall. It was red, with white letters: "Liu Bei of Pingyuan". I had them read it out to me twice.'],
          n('He gives them a dinner, though there is little to eat. Before the wine has gone round, he gets up, and puts a box in front of Liu Bei.'),
          ['taoqian', 'This is the seal of Xu province. Take it, Liu Bei. My sons are not fit for it, and I am ill, and you came when I called.', grave],
          ['zhangfei', 'Is he giving us a whole province?'],
          ['guanyu', 'Sit down, Zhang Fei.']),
        { do: 'choice', id: 'xu', kind: 'decision', place: 'tancheng',
          prompt: 'Tao Qian holds out the seal of Xu. Liu Bei has three thousand men and one small town, and he came here to help. What does he say?',
          options: [
            { label: 'No. I came here to help', zh: '讓', set: 'xu_refused', history: true, counsel: ['guanyu', 'If you take it tonight, Brother, everyone in the empire will say that this is what you came for.'],
              effects: [{ rep: { virtue: 4 } }, { loyalty: ['guanyu', 4] }, { annal: 'Tao Qian offered Liu Bei the province of Xu over dinner. Liu Bei got down from his seat, and gave it back.' }],
              actions: [
                talk('tancheng',
                  ['liubei', 'Do you think that I came here to take your land, sir? If I had such a thought in me, Heaven would turn its back on me!', grave],
                  ['taoqian', 'I suspect you of nothing, Liu Bei. I only want to sleep at night.', wry],
                  ['mizhu', 'There is still an army outside the walls. Perhaps we could talk about this when it has gone.']),
              ] },
            { label: 'Yes. The people are asking', zh: '受', set: 'xu_first', counsel: ['mizhu', 'There are people on their knees all down the street, Lord Liu. They have not come to admire your good manners.'],
              effects: [{ remember: 'xu_first' }, { loyalty: ['mizhu', 8] }, { rep: { virtue: -2 } }, { annal: 'Tao Qian offered Liu Bei the province of Xu over dinner. The people were kneeling in the street, and Liu Bei took it at once.' }],
              actions: [
                talk('tancheng',
                  ['liubei', 'I ought to say no three times. I know how it is done. But they are kneeling out there in the cold.', grave],
                  ['taoqian', 'Thank you. ...You have no idea how heavy it is, for such a small box.', grief],
                  ['guanyu', 'People will talk, Brother.'],
                  ['liubei', 'Let them talk. If these people eat this winter, I will bear whatever is said of me.']),
                ...joins(XU_MEN, 'shu', 'langya'),
                ...owns(['tancheng', 'xiapi', 'xuyi'], 'shu'),
                move(['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'mizhu', 'sunqian'], 'tancheng'),
                move(['jianyong', 'mifang', 'chendeng', 'caobao'], 'xiapi'),
                toast("Tancheng, Xiapi, and Xuyi are Liu Bei's now. Mi Zhu, Sun Qian, Chen Deng, Mi Fang, and Cao Bao join him."),
              ] },
          ] },
      ],
    },
    {
      id: 'letter', trigger: 'week', when: { since: { ring_over: 1 } },
      actions: [
        flag('cao_gone'),
        tell('Liu Bei writes Cao Cao a polite letter. It says that the man who killed his father has fled from Xu, and that the Emperor needs him more.'),
        talk('pengcheng/camp',
          ['caocao', 'Who is Liu Bei, to give me advice? Take that messenger away, and bring up the ladders!', angry],
          ['guojia', 'He is polite first, and fights afterwards, my lord. That is a good sign in a man. Be polite back, and see how near he will come.'],
          n('Then a second messenger comes in from the west. His horse falls down in the gate of the camp.'),
          ['messenger', 'My lord! Chen Gong has given your own province to Lu Bu, and Lu Bu is in Puyang! There are only three towns left to us!'],
          ['guojia', 'Then we must go home at once. But make Liu Bei a present of it. Say that you are leaving because he asked you so nicely.', wry],
          ['caocao', 'So he gets the good name, and I get the long march. ...Strike the tents.', grave]),
        ...gone(['caocao', 'yujin']),
        rel('wei', 'neutral'),
        talk('langya',
          ['narrator', 'Tancheng is saved. Zhao Yun comes to the gate, to say goodbye to Liu Bei.'],
          ['zhaoyun', 'Gongsun Zan would like his two thousand men back, Lord Liu. He really did count them.', grave],
          ['zhangfei', 'Tell him you\'re dead!'],
          ['zhaoyun', 'Then I should have to stay dead, General, and I mean to come back.', wry],
          n("Liu Bei holds Zhao Yun's hand, and cannot find what he wanted to say. It does not seem to matter to either of them.")),
        ...gone(['zhaoyun']),
        fx({ annal: "Cao Cao went home, because Lu Bu had taken his own province. He told everybody that it was because of Liu Bei's letter." }),
      ],
    },
    {
      id: 'second_offer', trigger: 'week', when: { since: { ring_over: 1 }, flag: 'xu_refused' },
      actions: [
        talk('tancheng',
          n('Tao Qian gives a second dinner, and makes a second speech. He makes Liu Bei sit in the high seat, and holds out the box again.'),
          ['liubei', 'Give me somewhere to sleep, sir, and let me watch your west road for you. I will not take your house.'],
          ['taoqian', 'There is Xiaopei. It is very small, and the roof leaks.'],
          ['zhangfei', 'We never asked for it! He\'s giving us a province! And we\'re taking the roof that leaks?'],
          ['guanyu', 'Yes.', wry]),
        ...owns(['xiaopei'], 'shu'),
        move(CORE, 'xiaopei'),
        ...owns(['langya', 'pengcheng'], 'taoqian'),
        ...owns(['pingyuan'], 'yuan'),
        rally('xiaopei', 0.25),
        { do: 'supply', gold: 80, food: 140 },
        goal('Watch the west road from Xiaopei. Tao Qian is not well.'),
      ],
    },
    {
      id: 'first_governor', trigger: 'week', when: { since: { ring_over: 1 }, flag: 'xu_first' },
      actions: [
        ...owns(['pengcheng'], 'shu'),
        ...owns(['pingyuan'], 'yuan'),
        { do: 'supply', gold: 40, food: 60 },
        goal("Xu is Liu Bei's now. Put it in order. Old Tao Qian has gone to Xiaopei, to rest."),
      ],
    },

    // ───────── the third time ─────────
    {
      id: 'third_offer', trigger: 'week', when: { since: { cao_gone: 2 }, flag: 'xu_refused' },
      actions: [
        flag('xu_held'),
        tell('Tao Qian sends for Liu Bei and his brothers, to talk about the army. When they come in, he is in bed, and he does not get up.'),
        talk('tancheng/moon',
          ['taoqian', 'It is not about the army. I am an old man, and I have told a lie.', wry],
          ['taoqian', 'I have asked you twice, and twice you have politely said no. This is the third time. I shall not live to ask you a fourth.', grave],
          ['liubei', 'You have two sons, sir.', grief],
          ['taoqian', 'They are good boys. Let them be farmers. I want my people to wake up tomorrow, and find that nothing has changed.', grave],
          n('After that he cannot speak. He points to his own heart, and then to Liu Bei, again and again, until his hand falls. He is dead.')),
        talk('xiaopei',
          n("In the morning the road outside Liu Bei's door is full of the people of Xu. They do not shout. They have simply sat down in it."),
          ['farmer', 'If you will not look after us, sir, Cao Cao will come back and do it. We have seen how he does it.', grave],
          ['liubei', 'Then I will look after Xu for Governor Tao, until there is somebody better.', grief],
          ['jianyong', 'There is not going to be anybody better, Liu Bei. You may as well unpack.']),
        fx({ remember: 'xu_thrice' }, { rep: { virtue: 5 } }, { deed: ['liubei', "Refused Xu twice, and took it the third time, holding a dead man's hand."] }, { annal: 'Tao Qian died at sixty-three, pointing at his heart. Liu Bei took Xu the third time, because the people sat down in the road.' }),
        ...gone(['taoqian'], 'dead'),
        ...joins(XU_MEN, 'shu', 'xiaopei', 1),
        ...owns(['pengcheng', 'xiapi', 'xuyi', 'langya', 'tancheng'], 'shu'),
        move([...CORE, 'chendeng', 'caobao'], 'xiapi'),
        move(['mizhu', 'mifang', 'sunqian'], 'tancheng'),
        rally(['xiapi', 'tancheng'], 0.3),
        { do: 'item', item: 'tigertally', to: 'liubei' },
        toast('All of Xu is Liu Bei\'s, with its whole army. Tao Qian\'s <b>Tiger Tally</b> is in the box too.'),
        goal("Xu is Liu Bei's now. Put it in order, and see who else wants it."),
      ],
    },
    {
      id: 'third_first', trigger: 'week', when: { since: { cao_gone: 2 }, flag: 'xu_first' },
      actions: [
        flag('xu_held'),
        talk('xiaopei',
          n('It is autumn at Xiaopei. Old Tao Qian sits in a chair in the sun. Liu Bei rides over with some papers, and sees that he is dying.'),
          ['taoqian', 'I have slept like a boy for a month. ...You took Xu the first time I asked. I had been so afraid that you would be polite.', wry],
          ['liubei', 'I am still afraid that I ought to have been.', grief]),
        fx({ annal: 'Tao Qian died at sixty-three, in a chair in the sun, with nothing left to worry about.' }),
        ...gone(['taoqian'], 'dead'),
        ...owns(['xiaopei'], 'shu'),
        rally(['xiapi', 'tancheng'], 0.3),
        toast("Tao Qian's old soldiers come in from Xiaopei. The ranks at Xiapi and Tancheng are full."),
      ],
    },

    // ───────── out of the rain ─────────
    {
      id: 'wolf', trigger: 'week', when: { since: { xu_held: 2 } },
      actions: [
        flag('wolf_in'),
        { do: 'date', year: 195, season: 'Summer' },
        tell('The year is 195. Cao Cao has won his own province back. Lu Bu, beaten, rides east with the men he has left, and asks Liu Bei for shelter.'),
        talk('pengcheng',
          ['mizhu', 'Lu Bu is a wolf and a tiger, my lord. You must not take him in. If you do, he will turn on you.'],
          ['liubei', 'When he took Yanzhou, Cao Cao had to go home, and leave us alone. Lu Bu did not mean it as a kindness. But it was one.', grave]),
        talk('xiapi',
          ['narrator', 'Liu Bei rides out to welcome Lu Bu, and gives a dinner for him. Then he brings out the box with the seal of Xu.'],
          ['liubei', 'I am only looking after Xu for Governor Tao. You are a greater general than I am, sir. You should have it.'],
          n("He means it. Lu Bu's hand is half way to the box when he sees Guan Yu and Zhang Fei behind Liu Bei's chair. Their hands are on their swords."),
          ['lubu', 'I am... only a soldier. What would I do with a province?', wry],
          ['chengong', 'However strong a guest is, he does not put his host out of doors. You need not be uneasy, Lord Liu.'],
          ['lubu', 'Come, little brother! Drink! You shall meet my wife!'],
          ['zhangfei', "Little brother? He's of the Emperor's own family! You've had three surnames, and none's fit to say it! Come outside! Three hundred bouts!", angry],
          ['guanyu', 'Zhang Fei. You go outside. By yourself.', grave]),
        { do: 'choice', id: 'wolf', kind: 'decision', place: 'xiapi',
          prompt: 'Lu Bu has nowhere to go. He is the strongest man in the world, and nobody trusts him. Where does Liu Bei put him?',
          options: [
            { label: 'Give him Xiaopei', zh: '容', set: 'wolf_housed', history: true, counsel: ['sunqian', 'You have been a guest yourself, my lord, with a borrowed army. Xiaopei is small, and the roof leaks. But it is a roof.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Liu Bei took Lu Bu in, and gave him Xiaopei to live in. Zhang Fei did not come to the dinner.' }],
              actions: [
                ...owns(['xiaopei'], 'lubu'),
                { do: 'supply', food: -30 },
                talk('xiapi',
                  ['chengong', 'He has given us a town, my lord. It seems that he really is as kind as they say.', grave],
                  ['lubu', 'One gate, and a roof that leaks! For me? For Lu Bu?', angry]),
              ] },
            { label: 'A camp, and a guard on it', zh: '防', set: 'wolf_fenced', counsel: ['chendeng', 'Feed a tiger, and he may eat you. Do not feed him, and he will. But there is no harm in a fence, my lord.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['chendeng', 6] }, { annal: 'Liu Bei took Lu Bu in, gave him a camp in the fields, and set a guard on it. Lu Bu counted the guard.' }],
              actions: [
                { do: 'losses', in: 'xiapi', faction: 'shu', troops: 0.85 },
                talk('xiapi',
                  ['lubu', 'There are spears all round my tents! Am I a guest here, or a prisoner?', angry],
                  ['chendeng', 'They are for your safety, General. There are so many people who remember you.', wry]),
                toast("Xiaopei stays Liu Bei's. But one man in seven of the Xiapi garrison is busy watching Lu Bu's tents."),
              ] },
          ] },
        ...joins(['lubu', 'chengong', 'zhangliao'], 'lubu', 'xiaopei', 1),
      ],
    },

    // ───────── a promise about wine ─────────
    {
      id: 'edict', trigger: 'week', when: { since: { wolf_in: 2 } },
      actions: [
        flag('south_war'),
        { do: 'date', year: 196, season: 'Summer' },
        tell('The year is 196. Cao Cao has the Emperor at Xuchang now, and gives orders in his name. One of them tells Liu Bei to attack Yuan Shu.'),
        talk('xiapi',
          ['mizhu', "This is one of Cao Cao's tricks, my lord. He would like you and Yuan Shu to bite each other."],
          ['liubei', "It is a trick. But it has the Emperor's seal on it, and I will not disobey the Emperor.", grave],
          ['narrator', 'So Liu Bei must march south, and somebody must stay behind and guard Xiapi.'],
          ['zhangfei', 'I\'ll mind the town!'],
          ['liubei', 'You drink, Zhang Fei, and then you hit people.'],
          ['zhangfei', "I won't drink! I won't hit anybody! I'll listen to everybody's advice!"],
          ['mizhu', 'I only hope, General, that the rest of you has heard what your mouth is saying.', wry],
          n('Zhang Fei throws his cup on the floor, to prove it. It was a good cup.')),
        talk('shouchun', ['narrator', 'Far to the south, at Shouchun, Yuan Shu hears that Liu Bei is coming.'],
        ['yuanshu', 'A man who used to sell mats thinks that he is a lord like me! Ji Ling, go and teach him his place!', angry]),
        rel('yuanshu', 'hostile'),
        { do: 'ai', faction: 'yuanshu', aggression: 0.75, graceWeeks: 0 },
        move(['liubei', 'guanyu', 'jianyong'], 'xuyi'),
        move(['zhangfei', 'caobao', 'sunqian', 'mizhu', 'mifang', 'chendeng'], 'xiapi'),
        rally(['xuyi', 'xiapi'], 0.2),
        goal("Yuan Shu's army is coming north from Shouchun. Do not let it past Xuyi."),
      ],
    },
    {
      id: 'ford', trigger: 'week', when: { since: { south_war: 2 }, notFlag: 'wine_over', serves: { guanyu: 'player', jiling: 'yuanshu' } },
      actions: [
        talk('xuyi/river',
          n("Ji Ling, Yuan Shu's best general, comes to the river Huai with thirty thousand men. Guan Yu rides out, and they fight for thirty bouts."),
          ['jiling', 'A moment! Let a man get his breath!'],
          ['guanyu', 'Get it. I will wait here.', grave],
          n('Guan Yu waits in front of his line, with his blade across his knees. When Ji Ling comes back, he brings his whole army with him.')),
        flag('ford_fight'),
        FORD_FIGHT,
      ],
    },
    again('ford_again', 'ford_fight', FORD_FIGHT),
    {
      id: 'ford_battle', trigger: 'battle_start', once: false, when: { ...FORD, flag: 'ford_fight' },
      actions: [{ do: 'battle', hero: BEARD, foePower: 1.5, retreatAt: 0.25, time: 'noon', place: 'river', fate: 'fled', loseFate: 'fled', title: 'The Ford at Xuyi', titleZh: '盱眙拒紀靈', music: 'battle',
        note: 'Drive Ji Ling back over the river. Behind Xuyi there is only Xu.' }],
    },
    {
      id: 'ford_won', trigger: 'battle_end', when: { ...FORD, flag: 'ford_fight', winnerSide: 'player' },
      actions: [unflag('ford_fight'), fx({ deed: ['guanyu', 'Gave Ji Ling time to get his breath, and then drove him back over the Huai.'] }, { annal: 'At Xuyi Ji Ling asked Guan Yu for a moment to get his breath, and Guan Yu gave it to him. Then he drove him back over the river.' })],
    },
    {
      id: 'ford_lost', trigger: 'battle_end', when: { ...FORD, flag: 'ford_fight', winnerSide: 'enemy' },
      actions: [
        unflag('ford_fight'),
        { do: 'losses', officers: ['guanyu', 'liubei'], troops: 0.8 },
        fx({ annal: "Ji Ling got his army over the Huai, and Liu Bei's men fell back behind the walls of Xuyi." }),
        goal('Ji Ling is over the river. Hold the walls of Xuyi.'),
      ],
    },
    { id: 'south_falls', trigger: 'capture', when: { city: 'xuyi', to: 'yuanshu', flag: 'south_war', notFlag: 'wine_over' }, actions: [flag('south_lost')] },
    {
      id: 'wine', trigger: 'week', when: { since: { south_war: 4 }, serves: { zhangfei: 'player', lubu: 'lubu' } },
      actions: [
        talk('xiapi/moon',
          n('In Xiapi Zhang Fei has not had a drink for a month, so he gives a dinner. "Tonight we all get drunk," he says, "and tomorrow nobody does!"'),
          ['zhangfei', 'Cao Bao! Your cup is dry!'],
          ['caobao', 'I do not drink, General. I made a vow to Heaven.'],
          ['zhangfei', "A soldier who doesn't drink? Come on, just one cup!"],
          n('He drinks one cup with every guest, and every guest drinks one with him, because that is only fair. After forty cups nobody is counting.'),
          ['caobao', 'General, please! Spare me, for the sake of my son-in-law! He is Lu Bu!'],
          ['zhangfei', "I wasn't going to hit you! But now I will! Every stroke that lands on you lands on Lu Bu!", angry],
          n('Cao Bao gets fifty strokes. That night he sends a letter over the wall to Lu Bu, and before dawn somebody opens the west gate from inside.')),
        move(['zhangfei', 'sunqian'], 'xiapi'),
        talk('xiapi/burning',
          ['lubu', 'Where is the loud one? Why is he not roaring now? Let me hear him!', angry],
          ['sunqian', 'General! Wake up! Get up! Lu Bu is in the city!']),
        { do: 'losses', officer: 'zhangfei', hp: 0.5, troops: 0.6 },
        flag('wine_fight'),
        WINE_FIGHT,
      ],
    },
    again('wine_again', 'wine_fight', WINE_FIGHT),
    {
      id: 'wine_battle', trigger: 'battle_start', once: false, when: { ...WINE, flag: 'wine_fight' },
      actions: [{ do: 'battle', endure: 70, hunt: true, hero: SOBER, foePower: 1.2, time: 'night', place: 'walls', weather: 'embers', loseFate: 'fled', title: 'The Night of the Wine', titleZh: '酒失徐州', music: 'battle',
        held: { gen: 0.32, zh: '出東門', en: 'OUT BY THE EAST GATE', zh1: '出', done: 'He has cut his way out', line: "Zhang Fei is out through the east gate, and quite sober now. But his brother's wives are still inside.", log: 'Zhang Fei cut his way out of Xiapi.',
          msg: '<b>The town is lost.</b> Zhang Fei can hardly find his stirrups for wine, and Lu Bu is behind him. Stay alive until the east gate is open.' } }],
    },
    {
      id: 'wine_held', trigger: 'battle_end', when: { ...WINE, flag: 'wine_fight', escaped: true },
      actions: [fx({ annal: 'Zhang Fei gave a dinner to give up wine. By morning Lu Bu had Xiapi. Zhang Fei killed Cao Bao at the east gate, but it did not help.' })],
    },
    {
      id: 'wine_fell', trigger: 'battle_end', when: { ...WINE, flag: 'wine_fight', escaped: false },
      actions: [
        { do: 'losses', officers: ['zhangfei', 'sunqian'], troops: 0.4, hp: 0.6 },
        fx({ annal: 'Zhang Fei gave a dinner to give up wine. By morning Lu Bu had Xiapi, and eighteen riders had carried Zhang Fei out, tied to his horse.' }),
      ],
    },
    {
      id: 'shame', trigger: 'battle_end', when: { ...WINE, flag: 'wine_fight' },
      actions: [
        flag('wine_over'),
        unflag('wine_fight'),
        ...gone(['caobao'], 'dead'),
        ...gone(['chendeng']),
        move(HOUSE, 'xuyi'),
        ...owns(['xiaopei', 'pengcheng', 'tancheng', 'langya', 'xiapi'], 'lubu'),
        rel('yuanshu', 'neutral'),
        { do: 'ai', faction: 'yuanshu', aggression: 0, graceWeeks: 99 },
        move(['jiling', 'zhangxun', 'leibo'], 'shouchun'), // (whoever was on the road to Xuyi turns back)
        talk('xuyi/nightcamp',
          n('Zhang Fei comes into the camp at Xuyi with a few dozen men. He gets down, and stands in front of Liu Bei, and does not look up.'),
          ['guanyu', "Where are our brother's wives?"],
          ['zhangfei', 'In the city.', grief],
          ['guanyu', 'What did you say, when you asked to guard the town? What did our brother say to you?', angry],
          n('Zhang Fei has no answer. He has drawn his sword, and it is half way to his own neck, when Liu Bei gets there, and takes it from him.')),
        { do: 'choice', id: 'shame', kind: 'reaction', place: 'xuyi',
          prompt: 'Liu Bei throws the sword away, and holds Zhang Fei by the coat. His city is lost, and his wives are in it. What does he say?',
          options: [
            { label: 'Towns can be lost. Not you', zh: '足', set: 'yide_held', history: true, counsel: ['guanyu', 'Say something to him, Brother. He will not hear it from me.'],
              effects: [{ loyalty: ['zhangfei', 10] }, { rep: { virtue: 3 } }, { annal: 'Zhang Fei lost Xu in one night. Liu Bei took the sword from him, and said that they had never sworn anything about towns.' }],
              actions: [
                rally('xuyi', 0.25),
                talk('xuyi/river',
                  ['liubei', 'We three swore to die on the same day. I do not remember that we said anything about towns.', grave],
                  ['zhangfei', 'But your wives... They\'re in there, big brother, and I was asleep, and I...', grief],
                  ['liubei', 'Lu Bu will not harm them. You are my hand, Zhang Fei. A torn coat can be mended, but who can sew a hand on again?', grief],
                  n('All three of them are crying. The sentries look very hard at the river.')),
              ] },
            { label: 'Live, and earn it back', zh: '贖', set: 'yide_owes', counsel: ['jianyong', 'He needs something to carry now, Liu Bei. Give him something heavy.'],
              effects: [{ loyalty: ['zhangfei', 4] }, { rep: { dread: 2 } }, { annal: 'Zhang Fei lost Xu in one night, and wanted to die for it. Liu Bei told him that dying was easy, and that he was not to.' }],
              actions: [
                { do: 'level', officer: 'zhangfei', add: 1 },
                talk('xuyi/river',
                  ['liubei', 'No. That would be easy. You will get up tomorrow, and on the day after that, and you will not drink.', grave],
                  ['zhangfei', 'For how long?', grief],
                  ['liubei', 'Until I tell you that I have forgotten it. I have a very good memory.', grave]),
              ] },
          ] },
        goal("Xu is lost, and Liu Bei's wives are in Lu Bu's hands. Rest at Xuyi, and wait for news."),
      ],
    },

    // ───────── the halberd ─────────
    {
      id: 'back', trigger: 'week', when: { since: { wine_over: 1 } },
      actions: [
        flag('back_over'),
        tell('Yuan Shu promised Lu Bu a mountain of grain for taking Xu. No grain has come. So Lu Bu sends to Liu Bei, and offers him a place to live.'),
        talk('xiapi',
          ['lubu', 'I did not take Xu from you. Your brother was drunk. Somebody had to look after it.'],
          ['liubei', 'I had always meant you to have it, sir.', grave],
          ['ganfuren', 'He put a guard on our door, husband, and sent us melons. I was more frightened on our wedding day.', wry],
          ['zhangfei', 'He\'s giving us Xiaopei? It was ours! The whole province was ours!'],
          ['liubei', 'We bend, Zhang Fei, and keep quiet, and wait for our time. Nobody can wrestle with fate.', grave]),
        ...owns(['xiaopei'], 'shu'),
        move(HOUSE, 'xiaopei'),
        ...owns(['xuyi'], 'yuanshu'),
        goal('Xiaopei is all that we have left. Mend it.'),
      ],
    },
    {
      id: 'halberd', trigger: 'week', when: { since: { back_over: 2 } },
      actions: [
        flag('halberd_over'),
        tell('Yuan Shu sends Ji Ling with thirty thousand men, to finish Liu Bei off. Liu Bei has five thousand. He writes to Lu Bu for help.'),
        talk('xiaopei/camp',
          n('Lu Bu asks Liu Bei and Ji Ling to the same dinner, and tells neither about the other. Ji Ling comes in, sees Liu Bei, and turns to leave.'),
          ['jiling', 'Have you asked me here to kill me, General?'],
          ['lubu', 'No, I have not.'],
          ['jiling', 'Then do you mean to kill him?'],
          ['lubu', "No. I do not care for fighting. What I like is to stop other people's fights.", wry],
          ['zhangfei', 'Hah!'],
          ['lubu', 'Stand my halberd at the gate, a hundred and fifty paces off. If I hit its small blade, you both go home. If I miss, fight as you please.'],
          n('Never in his life has Liu Bei so much wanted Lu Bu to be good at something.'),
          n('Lu Bu rolls up his sleeve. The string sounds once. Down at the gate the halberd is shivering, with an arrow through its small blade.'),
          ['lubu', 'Heaven tells you both to go home!'],
          ['jiling', 'My master is never going to believe this.', grave],
          ['lubu', 'I will write it down for you.', wry],
          ['lubu', 'You owe me for that arrow, Liu Bei.', grave]),
        fx({ deed: ['lubu', 'Hit the small blade of his own halberd at a hundred and fifty paces, and stopped a war with it.'] }, { annal: 'Lu Bu stood his halberd at a camp gate, and hit it with an arrow, and thirty thousand men went home. Liu Bei always owed him for that.' }),
      ],
    },

    // ───────── the guest ─────────
    {
      id: 'flight', trigger: 'week', when: { since: { halberd_over: 2 } },
      actions: [
        flag('guest'),
        { do: 'date', year: 198, season: 'Autumn' },
        talk('xiaopei',
          n('That spring Zhang Fei "finds" a hundred and fifty horses. Then it comes out that they are Lu Bu\'s.'),
          ['lubu', 'I shot at a halberd to save you! And you steal my horses!', angry],
          ['zhangfei', "Yes! I took your horses! You took my brother's province! I don't hear you shouting about that!", angry]),
        tell('So Lu Bu drives them out of Xiaopei too. Only one man is strong enough to be his open enemy. Cao Cao gives Liu Bei grain, and soldiers.',
          "Lu Bu's general Gao Shun takes Xiaopei a second time. Then Cao Cao comes himself, and turns two rivers into the streets of Xiapi."),
        talk('xiapi/storm',
          n('Xiapi falls. They bring Lu Bu to White Gate Tower in ropes. He looks up, and sees Liu Bei sitting beside Cao Cao.'),
          ['lubu', 'Liu Bei! You are a guest up there, and I am a prisoner down here! Say one word for me!'],
          ['caocao', 'Well, Liu Bei? What do you say?'],
          ['liubei', 'Lu Bu called Ding Yuan father, and killed him. He called Dong Zhuo father, and killed him too. Has Lord Cao forgotten?', grave],
          n('They drag Lu Bu away. He is still shouting about the arrow and the halberd, and Liu Bei hears every word of it.')),
        fx({ annal: '198. Lu Bu died at White Gate Tower in Xiapi. Cao Cao asked Liu Bei about him, and Liu Bei answered with the names of two dead men.' }),
        ...gone(['lubu', 'chengong'], 'dead'),
        ...gone(['zhangliao']),
        ...owns(['caiyuan'], 'shu'),
        move(HOUSE, 'caiyuan'),
        ...owns(['xiaopei', 'pengcheng', 'tancheng', 'langya', 'xiapi', 'henei'], 'wei'),
        ...joins(['caocao', 'xuchu'], 'wei', 'xuchang', 1),
        ...joins(['chezhou'], 'wei', 'xiapi', 0.8),
        goal("Liu Bei is Cao Cao's guest at Xuchang now. Be quiet, and look harmless."),
      ],
    },
    { id: 'flight_warned', trigger: 'week', when: { since: { halberd_over: 2 }, memory: 'warned_xiapi' },
      actions: [talk('xiapi', ['farmer', 'Before the flood they shot letters over the wall, sir, and gave us three days to get up the hill. Nobody ever warned us before.', grave])] },
    {
      id: 'hunt', trigger: 'week', when: { since: { guest: 2 } },
      actions: [
        flag('hunt_over'),
        { do: 'date', year: 199, season: 'Spring' },
        talk('xuchang',
          n('At Xuchang the Emperor asks what family Liu Bei comes from, and sends for the book of the house of Han. It takes some time to read out.'),
          ['xiandi', 'Then you are my uncle.'],
          n("The Emperor is eighteen, and has been somebody's prisoner since he was nine. He has got up off his throne to say it."),
          ['liubei', 'Majesty.', grief]),
        tell('Cao Cao takes the Emperor hunting. The Emperor shoots at a stag three times, and misses. Cao Cao borrows his golden bow, and does not miss.',
          "The soldiers see the Emperor's arrow in the stag, and cheer for him. Cao Cao rides out in front of him, and takes the cheers himself."),
        talk('caiyuan/garden',
          ['guanyu', 'He stood in front of the Emperor! I had my blade up, Brother. I was three lengths from him, and you shook your head.', angry],
          ['liubei', 'He was right beside the Emperor, with his own men all round him. You do not throw a stone at a rat that sits by a precious vase.', grave],
          ['guanyu', 'If we do not kill him now, Brother, we shall be sorry for it.', grave]),
        talk('caiyuan/moon',
          n("That week the lord Dong Cheng comes to Liu Bei's garden after dark. He brings a belt from the Emperor, with a letter sewn inside it."),
          ['dongcheng', 'He wrote it in his own blood. He asks us to rid him of Cao Cao. At the hunt I saw your brother raise his blade. So I came to you.', grave]),
        { do: 'choice', id: 'girdle', kind: 'decision', place: 'caiyuan',
          prompt: 'Six men have signed the letter. If Cao Cao finds it, they will all die. Dong Cheng holds out the brush. What does Liu Bei do?',
          options: [
            { label: 'Sign it', zh: '義', set: 'girdle_signed', history: true, counsel: ['guanyu', 'There are things that a man must sign, Brother, even if they are going to be found.'],
              effects: [{ remember: 'girdle_signed' }, { rep: { virtue: 4 } }, { loyalty: ['guanyu', 5] }, { annal: "The Emperor wrote a letter in his own blood, and hid it in a belt. He asked for Cao Cao's death. Liu Bei's name was the seventh on it." }],
              actions: [talk('caiyuan/moon', ['liubei', 'Then I am the seventh. ...Go home slowly, sir, and tell nobody that you were here. I am going to grow cabbages.', grave])] },
            { label: 'Swear it, and write nothing', zh: '默', set: 'girdle_sworn', counsel: ['jianyong', 'A list of names always turns up in some drawer, Liu Bei. I have found a good many things in drawers.'],
              effects: [{ loyalty: ['jianyong', 6] }, { rep: { virtue: -1 } }, { annal: 'The Emperor wrote a letter in his own blood, and hid it in a belt. Liu Bei swore to do what it asked, but he would not sign it.' }],
              actions: [talk('caiyuan/moon',
                ['liubei', 'I will do it, but I will not write it down. ...He is going to find that letter, sir. You know that he is.', grave],
                ['dongcheng', 'Then he will find six names, and wonder who the seventh man was.', grief])] },
          ] },
      ],
    },
    {
      id: 'plum', trigger: 'week', when: { since: { hunt_over: 1 } },
      actions: [
        flag('plum_over'),
        talk('caiyuan/garden',
          n('So Liu Bei grows vegetables, to look harmless, and carries the water himself. His brothers think that he has gone soft. He lets them.'),
          ['zhangfei', "The whole empire's on fire, and you're tying up beans!"],
          ['liubei', 'If I do not, they fall over.', wry],
          ['xuchu', 'The Chancellor wants you. Now.']),
        talk('xuchang/garden',
          ['caocao', 'You have been up to great things at home, Xuande!'],
          n('Liu Bei turns as grey as clay. Has Cao Cao found the letter?'),
          ['caocao', 'You grow vegetables! It is not at all easy. ...The plums are green on the branch, and I have had some wine warmed. Sit down.', wry]),
        talk('xuchang/storm',
          n('Dark clouds come up over the garden wall. One of them hangs down like the tail of a dragon, and both men look at it.'),
          ['caocao', 'A dragon can fly, and it can hide, and so can a hero. You have seen the world, Xuande. Tell me, who are its heroes?'],
          ['liubei', 'Is it Yuan Shu, in the south? He has men, and plenty of grain.'],
          ['caocao', 'Yuan Shu? He is dry bones in a grave already. I shall have him before long.'],
          ['liubei', 'Then is it Yuan Shao, in the north? He has four provinces.'],
          ['caocao', 'He looks bold, and he is timid. He loves plans, and never chooses one. Who else?'],
          ['liubei', 'Is it Liu Biao, or young Sun Ce?'],
          ['caocao', "Liu Biao is a great name, with nobody behind it. Sun Ce is living on his father's."],
          ['liubei', 'Then I cannot think who is left.'],
          ['caocao', 'There are only two heroes in the world, Xuande. There is you, and there is me.', grave],
          n('He points across the table at Liu Bei with his cup, and then at himself.'),
          n("The chopsticks fall from Liu Bei's hand. At the same moment a great clap of thunder shakes the garden.")),
        { do: 'choice', id: 'plum', kind: 'decision', place: 'xuchang',
          prompt: 'Cao Cao has seen through him. The chopsticks are on the ground, and Cao Cao is looking at them. What does Liu Bei do?',
          options: [
            { label: 'Say that it was the thunder', zh: '雷', set: 'plum_thunder', history: true, counsel: ['sunqian', 'A brave man is watched, my lord, and a frightened one is forgotten. It is only a small lie, and it is raining.'],
              effects: [{ remember: 'plum_thunder' }, { deed: ['liubei', 'Dropped his chopsticks, and blamed the thunder.'] }, { annal: 'Over green plums and warm wine, Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei blamed the thunder.' }],
              actions: [
                talk('xuchang/storm',
                  ['liubei', '...What a crash! Even Confucius turned pale when it thundered. How should I not be frightened?', grave],
                  ['caocao', 'So even a hero is afraid of thunder! Well, well. Pour him another cup.', wry],
                  n('Cao Cao laughs, and looks away. Then Guan Yu and Zhang Fei come in at the gate, very fast, with their swords in their hands, and stop.'),
                  ['caocao', 'And what do you two want?'],
                  ['guanyu', 'We heard that there was wine, my lord. We have come to do a sword dance for you.'],
                  ['caocao', 'There was once a dinner where the sword dance was meant to kill the guest. This is not it. Give them wine. ...Not him. He has had some.', wry]),
                toast('Cao Cao stops watching the garden. When Liu Bei asks him for an army, he will lend more than he should.'),
              ] },
            { label: 'Pick them up, and look at him', zh: '對', set: 'plum_met', counsel: ['zhangfei', 'Look him in the eye, big brother! He said it himself! Two heroes!'],
              effects: [{ rep: { dread: 4 } }, { loyalty: ['zhangfei', 5] }, { annal: 'Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei picked up his chopsticks, and did not say no.' }],
              actions: [
                talk('xuchang/storm',
                  ['liubei', 'Then there is one hero too many at this table, Lord Cao.', grave],
                  ['caocao', 'Yes. I have been thinking so all afternoon. ...Eat your plums.', grave],
                  n('They finish the wine while it rains. Neither of them has had such good talk for years, and neither will ever forget it.')),
                { do: 'level', officer: 'liubei', add: 2 },
                toast('Liu Bei rises two levels. From now on Cao Cao has men in the lane outside the garden, day and night.'),
              ] },
          ] },
      ],
    },
    { id: 'leave_easy', trigger: 'week', when: { since: { plum_over: 2 }, flag: 'plum_thunder', notFlag: 'xu_back' }, actions: [rally(['xiaopei', 'xiapi'], 0.2), { do: 'supply', gold: 80, food: 80 }] },
    {
      id: 'leave', trigger: 'week', when: { since: { plum_over: 1 }, serves: { zhangfei: 'player' } },
      actions: [
        talk('xuchang',
          n('Yuan Shu has called himself Emperor for two years, and it has ruined him. He takes the Jade Seal north to his brother, by way of Xu.'),
          ['liubei', 'Lend me an army, my lord. I know that road, and I will stop him on it.'],
          ['caocao', 'Take fifty thousand.']),
        talk('caiyuan/moon',
          n('Liu Bei puts on his armour the same night. He does not even stop to lock the garden gate.'),
          ['guanyu', 'Why such a hurry, Brother?'],
          ['liubei', 'In there I was a bird in a cage, and a fish in a net. Ride, Yunchang, before he changes his mind!', grave]),
        talk('xuchang',
          ['guojia', 'Who let Liu Bei go? My lord, that man is a dragon, and you have put him back in the sea!', angry],
          ['caocao', 'Xu Chu! Take five hundred riders, and fetch him back!']),
        talk('xiaopei',
          ['narrator', 'Xu Chu rides all night, and catches Liu Bei up on the road.'],
          ['xuchu', 'The Chancellor says come back.'],
          ['liubei', 'A general in the field may refuse even the Emperor. The Chancellor gave me my orders himself. Tell him that I am obeying them.'],
          n('Xu Chu thinks about it. Nobody told him what to do if Liu Bei said no.'),
          ['xuchu', 'Mmh.', grave]),
        ...owns(['xiaopei'], 'shu'),
        move(HOUSE, 'xiaopei'),
        ...owns(['caiyuan'], 'wei'),
        rally('xiaopei', 0.5),
        { do: 'supply', gold: 120, food: 200 },
        ...joins(['jiling'], 'yuanshu', 'xuyi', 0.9),
        flag('ji_fight'),
        JI_FIGHT,
      ],
    },
    again('ji_again', 'ji_fight', JI_FIGHT),
    {
      id: 'ji_battle', trigger: 'battle_start', once: false, when: { ...JI, flag: 'ji_fight' },
      actions: [{ do: 'battle', duel: true, hero: YAN, time: 'noon', place: 'river', fate: 'slain', loseFate: 'fled', title: 'The Road North', titleZh: '徐州截路', music: 'duel',
        note: "Ji Ling is bringing Yuan Shu's baggage up the road. This time nobody will shoot at a halberd to stop the fight." }],
    },
    {
      id: 'ji_won', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight', winner: 'zhangfei' },
      actions: [
        ...gone(['jiling'], 'dead'),
        fx({ deed: ['zhangfei', 'Met Ji Ling again on the road to Xu, with nobody there to stop the fight.'] }, { annal: 'Zhang Fei killed Ji Ling on the Xu road. He had been waiting to do it for three years.' }),
      ],
    },
    {
      id: 'ji_lost', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight', winner: 'jiling' },
      actions: [
        { do: 'losses', officers: ['zhangfei', 'guanyu'], troops: 0.8 },
        ...gone(['jiling']),
        fx({ annal: 'Ji Ling fought like a man who had nowhere to go back to, and it was true. In the end it was Guan Yu who turned him back.' }),
      ],
    },
    {
      id: 'ji_done', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight' },
      actions: [
        unflag('ji_fight'),
        flag('leave_over'),
        ...gone(['yuanshu'], 'dead'),
        tell('Yuan Shu has to turn back. It is the middle of summer, and he has only thirty sacks of bran left. He asks for water with honey in it.',
          'There is no honey. Yuan Shu sits down on a bare bed. "Have I come to this?" he says. And so he dies, who had called himself Emperor.'),
        rel('wei', 'hostile'),
        goal('Take Xiapi back, and hold it.'),
        { do: 'choice', id: 'chezhou', kind: 'decision', place: 'xiaopei',
          prompt: "Cao Cao's governor, Che Zhou, holds Xiapi. He is to meet Liu Bei at the gate with flowers, and then have him shot. How does Liu Bei go in?",
          options: [
            { label: 'At night, as Zhang Liao', zh: '夜', set: 'che_night', history: true, counsel: ['guanyu', "We come at midnight with Cao Cao's banners, and say that we are his general Zhang Liao. Then leave Che Zhou to me."],
              effects: [{ annal: 'A voice in the dark told Che Zhou that it was Zhang Liao. He told it to come back when it was light. Then he opened the gate.' }],
              actions: [
                talk('xiapi/moon',
                  n('It is midnight, and very dark. A great many men stand outside the gate of Xiapi, and all their banners say "Cao".'),
                  ['chezhou', 'Who is it?'],
                  ['sunqian', 'General Zhang Liao! From the Chancellor!'],
                  ['chezhou', 'Come back when it is light!'],
                  ['sunqian', 'And if Liu Bei hears of it before then? Open up!'],
                  n('If he does not open, he will be blamed. He comes out over the bridge with a thousand men to look. The torches show him a very long beard.'),
                  ['guanyu', 'Which of you was going to meet my brother at the gate?', angry]),
                flag('che_fight'),
                CHE_FIGHT,
              ] },
            { label: 'At noon, on foot', zh: '明', set: 'che_noon', counsel: ['jianyong', 'They have had four governors here in five years, Liu Bei, and they only liked one. Let them see who it is.'],
              effects: [{ rep: { virtue: 4 } }, { annal: 'At noon Liu Bei walked up to the gate of Xiapi, with no helmet on. Che Zhou told his archers to shoot. The archers were men of Xu.' }],
              actions: [
                talk('xiapi',
                  ['chezhou', 'Shoot! What are you waiting for? That is him! Shoot!', angry],
                  ['farmer', 'That is the governor, sir.'],
                  ['chezhou', 'I am the governor!', angry],
                  ['farmer', 'Yes, sir. That is the other one.', wry],
                  n('Somebody opens the gate. Che Zhou goes out by the west one, with his own men, and as much of the grain as he can carry.')),
                ...joins(['chezhou'], 'wei', 'pengcheng', 1),
                { do: 'supply', food: -80 },
                ...owns(['xiapi'], 'shu'),
              ] },
          ] },
      ],
    },
    again('che_again', 'che_fight', CHE_FIGHT),
    {
      id: 'che_battle', trigger: 'battle_start', once: false, when: { ...CHE, flag: 'che_fight' },
      actions: [{ do: 'battle', duel: true, hero: BEARD, time: 'night', place: 'walls', fate: 'slain', loseFate: 'fled', title: 'From the Chancellor', titleZh: '賺城斬車冑', music: 'duel',
        note: 'If Che Zhou gets back over his bridge, you will have to storm the town.' }],
    },
    { id: 'che_won', trigger: 'battle_end', when: { ...CHE, flag: 'che_fight', winner: 'guanyu' }, actions: [unflag('che_fight'), ...gone(['chezhou'], 'dead'), ...owns(['xiapi', 'pengcheng'], 'shu')] },
    {
      id: 'che_lost', trigger: 'battle_end', when: { ...CHE, flag: 'che_fight', winner: 'chezhou' },
      actions: [
        unflag('che_fight'),
        talk('xiapi/moon', ['chezhou', 'Up with the bridge! Up with it! I said when it was light!', angry]),
        goal('Che Zhou has got back inside. Take Xiapi by storm.'),
      ],
    },
    {
      id: 'xiapi_back', trigger: 'week', when: { flag: 'leave_over', owner: { xiapi: 'player' } },
      actions: [
        flag('xu_back'),
        ...owns(['tancheng', 'langya'], 'shu'),
        ...joins(['chendeng'], 'shu', 'xiapi'),
        move(['liubei', 'guanyu'], 'xiapi'),
        talk('xiapi',
          ['chendeng', 'Welcome home, my lord. I have kept the accounts. Since you left I have served Lu Bu, and then Che Zhou, and I did not enjoy either.'],
          ['mifuren', 'Shall I unpack?'],
          ['liubei', 'Some of it.', grave],
          ['liubei', 'Cao Cao will come himself, Guan Yu. We have taken his town, and his army, and his governor.', grave],
          ['zhangfei', 'Good!']),
        fx({ annal: 'Liu Bei was master of Xu for the second time. He had done it with an army that belonged to Cao Cao.' }),
        { do: 'ai', faction: 'wei', aggression: 0.35, graceWeeks: 0, holds: ['caocao', 'guojia', 'xuchu', 'chezhou'] },
        goal('Hold Xu against Cao Cao: Xiaopei in the west, and Xiapi behind it.'),
      ],
    },

    { id: 'xiapi_falls', trigger: 'capture', when: { city: 'xiapi', to: 'wei', flag: 'xu_back' }, actions: [flag('xiapi_lost')] },

    // ───────── Zhang Fei is drunk again ─────────
    {
      id: 'drunk', trigger: 'week', when: { since: { xu_back: 2 }, serves: { zhangfei: 'player' } },
      actions: [
        ...joins(['liudai', 'wangzhong'], 'wei', 'juancheng'),
        talk('xiaopei',
          n('Cao Cao is busy with Yuan Shao. He sends Liu Dai and Wang Zhong, with his own banner, and an empty carriage that he is supposed to be in.'),
          ['zhangfei', 'Let me go! I\'ve had an idea!'],
          ['guanyu', 'You have?', wry],
          n('Liu Dai will not come out and fight. Zhang Fei shouts at him for three days. Then he gives up, and gets drunk. Everybody can hear it.'),
          n('He has one of his own men tied up, to be flogged in the morning. In the night somebody leaves the knot loose, and the man runs to Liu Dai.')),
        talk('juancheng/nightcamp',
          ['liudai', 'Zhang Fei is coming tonight? By the front gate? Drunk? ...Empty the tents. We shall be outside, waiting for him.', wry],
          ['wangzhong', 'After you, General.']),
        talk('xiaopei/nightcamp',
          n("But there is only water in Zhang Fei's jar. He has drunk nothing else since the night when he lost Xu."),
          ['zhangfei', 'Did he run? Hah! Good lad! I tied that knot myself! A month\'s pay for him! Now then, all of you, round the back!', wry]),
        { do: 'losses', officers: ['liudai', 'wangzhong'], troops: 0.8 },
        flag('drunk_fight'),
        DRUNK_FIGHT,
      ],
    },
    again('drunk_again', 'drunk_fight', DRUNK_FIGHT),
    {
      id: 'drunk_battle', trigger: 'battle_start', once: false, when: { ...DRUNK, flag: 'drunk_fight' },
      actions: [{ do: 'battle', hero: YAN, time: 'night', place: 'camp', retreatAt: 0.35, fate: 'fled', loseFate: 'fled', title: 'Zhang Fei Is Drunk Again', titleZh: '智擒劉岱', music: 'battle',
        note: 'They are all watching the front gate. You are not at the front gate.' }],
    },
    {
      id: 'drunk_won', trigger: 'battle_end', when: { ...DRUNK, flag: 'drunk_fight', winnerSide: 'player' },
      actions: [
        ...gone(['liudai', 'wangzhong']),
        talk('xiaopei',
          ['guanyu', 'I have Wang Zhong here. I heard shouting, and came to see. ...Is that Liu Dai? Alive?'],
          ['zhangfei', 'Not a dent in him! And you two always say I break things!'],
          ['liubei', 'You thought of that? All by yourself?'],
          ['zhangfei', "I thought: what will anybody believe about Zhang Fei? That he's drunk!", wry],
          ['liubei', 'Zhang Fei has used his head! Now I need never worry again. ...Give them both dinner, and send them home.', grave]),
        fx({ loyalty: ['zhangfei', 5] }, { deed: ['zhangfei', 'Took Liu Dai alive, with a jar of water and a loose knot.'] }, { annal: 'Zhang Fei took Liu Dai alive, by pretending to be drunk. It was the cleverest thing that he had ever done, and he told everyone.' }),
      ],
    },
    {
      id: 'drunk_lost', trigger: 'battle_end', when: { ...DRUNK, flag: 'drunk_fight', winnerSide: 'enemy' },
      actions: [
        fx({ annal: 'Zhang Fei pretended to be drunk, and Liu Dai believed it. But Liu Dai had more men than Zhang Fei had thought.' }),
        talk('xiaopei', ['zhangfei', 'It was a good plan! It was the best I ever had! There were just too many of them!', grief]),
      ],
    },
    { id: 'drunk_done', trigger: 'battle_end', when: { ...DRUNK, flag: 'drunk_fight' }, actions: [unflag('drunk_fight'), flag('liudai_over')] },

    // ───────── torches on eight sides ─────────
    {
      id: 'host', trigger: 'week', when: { since: { liudai_over: 2 } },
      actions: [
        flag('host_over'),
        { do: 'date', year: 200, season: 'Spring' },
        tell("The year is 200. A servant has told Cao Cao about the Emperor's letter. Dong Cheng is dead, and four others, with all their families."),
      ],
    },
    { id: 'host_signed', trigger: 'week', when: { since: { liudai_over: 2 }, flag: 'girdle_signed' },
      actions: [talk('xuchang',
        n("There are seven names on the letter, and Cao Cao reads the last one twice. It is Liu Bei's."),
        ['caocao', 'He was tying up beans, Guo Jia. He had signed a paper to have me killed, and he went home and tied up his beans.', grave])] },
    { id: 'host_sworn', trigger: 'week', when: { since: { liudai_over: 2 }, flag: 'girdle_sworn' },
      actions: [talk('xuchang',
        n('There are six names on the letter. Cao Cao turns it over, and holds it up to the lamp.'),
        ['caocao', 'There ought to be a seventh name here. I can guess whose.', grave])] },
    {
      id: 'host_comes', trigger: 'week', when: { since: { liudai_over: 2 } },
      actions: [
        talk('xuchang',
          ['caocao', 'If I go east against Liu Bei, will Yuan Shao not attack me from behind?'],
          ['guojia', 'Yuan Shao will hold a meeting about it, my lord. Go now, before Liu Bei has had time to grow strong.']),
        talk('xiaopei',
          ['narrator', 'In Xiaopei Sun Qian comes back from the north. Liu Bei had sent him to ask Yuan Shao for help.'],
          ['sunqian', 'Yuan Shao is not coming, my lord. His youngest boy is ill. He was crying when I got there.', grave],
          ['liubei', 'He has seven hundred thousand men, and Cao Cao has left Xuchang empty!', grief],
          ['sunqian', 'He said that he had no heart for war just now. If things go badly for you, he said, you will always be welcome.', grave],
          n("Guan Yu goes to hold Xiapi, and takes Liu Bei's two wives with him. Liu Bei watches them as far as the bend in the road.")),
        ...owns(['xiaopei'], 'shu'),
        move(['liubei', 'zhangfei', 'jianyong', 'sunqian'], 'xiaopei'),
        move(['guanyu', 'mizhu', 'mifang', 'chendeng'], 'xiapi'),
        ...joins(['xiahoudun', 'zhangliao', 'yujin'], 'wei', 'juancheng', 1),
        { do: 'choice', id: 'host', kind: 'decision', place: 'xiaopei',
          prompt: 'Cao Cao is a day away, with two hundred thousand men, and Xiaopei cannot be held. How does Liu Bei use this last night?',
          options: [
            { label: 'Raid his camp tonight', zh: '劫', set: 'host_raid', history: true, counsel: ['zhangfei', "They've marched for two days! They'll be asleep on their feet! Let's go and wake them up!"],
              effects: [{ annal: 'Cao Cao\'s army had marched for two days. Zhang Fei said that it would be asleep, and Liu Bei thought so too.' }],
              actions: [
                { do: 'losses', officers: ['xiahoudun', 'zhangliao', 'yujin'], troops: 0.8 },
                toast("It is true that they are tired: a fifth of Cao Cao's front army has not come up yet."),
              ] },
            { label: 'Get the people out first', zh: '民', set: 'host_people', counsel: ['jianyong', 'The carts can be over the hill by morning, if somebody holds the road until then. I see that you have your boots on already.'],
              effects: [{ rep: { virtue: 5 } }, { annal: 'With Cao Cao a day away, Liu Bei sent the people of Xiaopei over the hill in carts, and stood in the road behind them.' }],
              actions: [
                rally('xiaopei', 0.35),
                talk('xiaopei',
                  ['farmer', 'You will be coming along behind us, sir?'],
                  ['liubei', 'In a little while. Mind that wheel.', grave]),
                toast('Some of the young men will not go with the carts. The ranks at Xiaopei are full.'),
              ] },
          ] },
        goal('Cao Cao has come himself. Get Liu Bei out of Xiaopei alive.'),
      ],
    },
    { id: 'dash_raid', trigger: 'week', when: { since: { host_over: 1 }, flag: 'host_raid', serves: { zhangfei: 'player' } },
      actions: [talk('juancheng/moon',
        n("There is a moon that night, and Cao Cao's camp is very quiet. There is nobody in the first row of tents, and nobody in the second."),
        ['zhangfei', "Big brother? ...Empty tents. That's how Liu Dai waited for me.", grave])] },
    { id: 'dash_road', trigger: 'week', when: { since: { host_over: 1 }, flag: 'host_people', serves: { zhangfei: 'player' } },
      actions: [talk('xiaopei/moon',
        n('The last cart is over the hill. There is a lamp on it, and Liu Bei watches the lamp go down the other side.'),
        ['zhangfei', 'Can we go now, big brother?', grave])] },
    {
      id: 'dash', trigger: 'week', when: { since: { host_over: 1 }, serves: { zhangfei: 'player' } },
      actions: [
        talk('juancheng/burning',
          n("Then torches flare up on all eight sides at once, and the whole night shouts Liu Bei's name."),
          ['xiahoudun', 'Liu Bei! You borrowed something from us, and never gave it back! Fifty thousand men!', angry],
          n('Somewhere on the left Zhang Fei is shouting. Then he is shouting further off. Then Liu Bei cannot hear him any more.')),
        ...joins(['xiahoudun', 'zhangliao', 'xuchu', 'yujin'], 'wei', 'juancheng', 0.95),
        { do: 'losses', officers: ['liubei', 'zhangfei'], troops: 0.8, hp: 0.65 },
        flag('dash_fight'),
        DASH_FIGHT,
      ],
    },
    again('dash_again', 'dash_fight', DASH_FIGHT),
    {
      id: 'dash_battle', trigger: 'battle_start', once: false, when: { ...DASH, flag: 'dash_fight' },
      actions: [{ do: 'battle', endure: 90, hunt: true, hero: MAN, foePower: 1.2, time: 'night', place: 'camp', weather: 'embers', loseFate: 'fled', title: 'Torches on Eight Sides', titleZh: '八面火光', music: 'battle',
        held: { gen: 0.5, zh: '匹馬北走', en: 'ONE HORSE, GOING NORTH', zh1: '走', done: 'He is through', line: 'There is a gap on the north side, and Liu Bei is in it. He looks back once. There is nobody behind him.', log: 'Liu Bei broke out of the ring of torches.',
          msg: '<b>This battle cannot be won.</b> Keep Liu Bei alive until a gap opens in the torches.' } }],
    },
    {
      id: 'dash_out', trigger: 'battle_end', when: { ...DASH, flag: 'dash_fight', escaped: true },
      actions: [unflag('dash_fight'), fx({ deed: ['liubei', 'Lost everything for the fourth time, and got away with his life.'] }), ...SCATTER],
    },
    {
      id: 'dash_back', trigger: 'battle_end', when: { ...DASH, flag: 'dash_fight', escaped: false, notFlag: 'dash_tried' },
      actions: [
        flag('dash_tried'),
        talk('xiaopei',
          n('They are driven back inside, and bar the gate. It is Zhang Fei who carries Liu Bei in.'),
          ['zhangfei', "There's a weak place on the north side. I saw it. When you can stand up, big brother, we'll go again.", grave]),
        rally('xiaopei', 0.3),
        { do: 'toast', text: 'One more chance. If Liu Bei is stopped again, he is taken.' },
      ],
    },
    {
      id: 'dash_end', trigger: 'battle_end', when: { ...DASH, escaped: false, flag: 'dash_tried' },
      actions: [
        unflag('dash_fight'),
        { do: 'end', result: 'defeat', text: 'They take Liu Bei at the north side, with one brother in front of him. Cao Cao comes down to the gate himself, has the ropes taken off, and pours him a cup of wine.' },
      ],
    },

    // ───────── by the lamp ─────────
    {
      id: 'night_box', trigger: 'week', when: { flag: 'xu_held', notFlag: 'wolf_in' },
      actions: [
        { do: 'nighttalk', city: 'xiapi', pair: ['liubei', 'jianyong'], title: 'The Box', effects: [{ loyalty: ['jianyong', 5] }], lines: [
          ['narrator', 'It is night in Xiapi. Liu Bei sits alone with the box that holds the seal of Xu. His oldest friend, Jian Yong, comes in.'],
          ['jianyong', 'You are looking at that box again.'],
          ['liubei', 'There are a million people in this box, Jian Yong. I used to be able to carry everything that I owned in two baskets.', grave],
          ['jianyong', 'I remember the baskets. You sold your sandals too cheap.', wry],
          ['liubei', 'What if I am not good at it?'],
          ['jianyong', 'Then they will have had a bad governor who cared about them. They have not tried one of those.', grave],
        ] },
      ],
    },
    {
      id: 'night_landlord', trigger: 'week', when: { flag: 'wolf_in', notFlag: 'south_war' },
      actions: [
        { do: 'nighttalk', city: 'xiapi', pair: ['guanyu', 'zhangfei'], title: 'Three Surnames', effects: [{ loyalty: ['zhangfei', 4] }], lines: [
          ['narrator', 'It is night. Zhang Fei was sent away from the dinner for shouting at Lu Bu. He comes to ask Guan Yu why.'],
          ['zhangfei', "First Lu Bu was Lu's son. Then he was Ding Yuan's, and killed him. Then he was Dong Zhuo's, and killed him. I only counted, second brother!"],
          ['guanyu', 'I know. I counted too.', wry],
          ['zhangfei', 'Then why did I have to go outside?'],
          ['guanyu', 'Because I counted quietly.', grave],
        ] },
      ],
    },
    {
      id: 'night_jar', trigger: 'week', when: { flag: 'back_over', notFlag: 'liudai_over' },
      actions: [
        { do: 'nighttalk', pair: ['liubei', 'zhangfei'], title: 'Water', effects: [{ loyalty: ['zhangfei', 6] }, { deed: ['zhangfei', 'Kept a jar of water by his bed, and told nobody why.'] }], lines: [
          ['narrator', "It is night. There is a wine jar beside Zhang Fei's bed. Liu Bei comes in, and looks at it."],
          ['liubei', 'What is in the jar, Zhang Fei?'],
          ['zhangfei', 'Water.'],
          ['liubei', '...It is water.'],
          ['zhangfei', 'If I sit there without a jar, they all ask me what the matter is.', grief],
          ['liubei', 'Is there another cup?', grave],
        ] },
      ],
    },
    {
      id: 'night_lamp', trigger: 'week', when: { flag: 'xu_back', notFlag: 'host_over' },
      actions: [
        { do: 'nighttalk', pair: ['liubei', 'guanyu'], title: 'If It Goes Badly', effects: [{ loyalty: ['guanyu', 5] }], lines: [
          ['narrator', 'It is night. Any day now Cao Cao will come to take Xu back. Liu Bei and Guan Yu sit up beside one lamp.'],
          ['liubei', 'If it goes badly, somebody must stay with my wives.'],
          ['guanyu', 'It will not be Zhang Fei.'],
          ['liubei', 'No. ...It is the worst post there is, Guan Yu. You would not be able to come and look for us.', grave],
          ['guanyu', 'Then I shall wait until I hear where you are. And then I shall come, even if it is a thousand li.', grave],
        ] },
      ],
    },
  ],

  banter: {
    guanhai: {
      style: 'fierce',
      start: ['Two bad harvests raised this army. No lord did.', 'I was a farmer. Come and see what I grew into.'],
      duelStart: ['You have a good horse, {foe}. What did it eat today?'],
      musou: ['We were hungry first!'],
      vs: { guanyu: { duelStart: ['At Qingzhou I ran from you. There is nowhere left to run to.'] } },
    },
    jiling: {
      style: 'steady',
      start: ['Ji Ling of Shandong. I say a thing once: give way.'],
      duelStart: ['I am no talker, {foe}. Mind your left side.'],
      musou: ['Three points! Count them!'],
      vs: {
        zhangfei: { duelStart: ['So the loud one is you. I like to work quietly.'] },
        guanyu: { duelStart: ['They say that no man lasts three rounds with you. Count them.'] },
      },
    },
    chezhou: {
      style: 'steady',
      start: ['I am the governor of Xu! Who are you people?'],
      musou: ['Archers! Never mind who it is! Shoot!'],
      vs: { guanyu: { duelStart: ['That beard! Nobody told me that it would be him!'] } },
    },
    liudai: {
      style: 'proud',
      start: ['The Chancellor is here in person! In the carriage! No, you may not see him!'],
      musou: ['Can you not read? The flag says "Cao"!'],
      vs: { zhangfei: { duelStart: ['You are not drunk at all, are you?'] } },
    },
    caobao: {
      style: 'steady',
      start: ['Shields up. I promised my daughter that I would be careful.'],
      duelStart: ['Must it be me, {foe}? There are so many younger men about.'],
      musou: ['I was a soldier before you could lift a cup!'],
    },
  },
};
