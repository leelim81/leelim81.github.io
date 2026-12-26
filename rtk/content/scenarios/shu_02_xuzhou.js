// Chronicle, Shu path, Chapter 2: "Three Times Xu" (191-200 AD).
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

const CHANGSHAN = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.25, secs: 30, zh: '常山趙雲', en: 'ZHAO YUN OF CHANGSHAN', line: 'Go on down the hill, my lord. I am not tired yet.' };
const BEARD = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.2, secs: 25, zh: '美髯公', en: 'THE MAN WITH THE BEARD', line: 'The blade is sharp. This will be short.' };
const YAN = { at: 0.5, heal: 0.25, atk: 1.35, def: 1.2, secs: 30, zh: '燕人張飛', en: 'ZHANG FEI OF YAN', line: 'I\'m Zhang Yide of Yan! Anybody want to argue about it?' };
const SOBER = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.3, secs: 30, zh: '酒醒', en: 'QUITE SOBER NOW', line: 'The ladies are in there! Lu Bu! You will not touch that door!' };
const MAN = { at: 0.5, heal: 0.25, atk: 1.25, def: 1.35, secs: 30, zh: '屢敗屢戰', en: 'NOT THE LAST TIME', line: 'I have lost everything four times. I am good at it by now. This way!' };

const HAI_COMES = [
  flag('hai_over'),
  talk('duchang',
    n('Guan Hai sees a small army come over the hill. He laughs, and rides out in front of his own to have a better look at it.'),
    ['guanhai', 'You again! I asked Kong Rong for ten thousand measures of grain. I would have gone away for five.', wry],
    ['liubei', 'They have children in there, Guan Hai.', grave],
    ['guanhai', 'We had children! Nobody came over a hill for them!', angry],
    n('Nobody on either side says anything for a moment.'),
    ['guanyu', 'That is true. I am sorry for it. Come out here.', grave]),
  flag('hai_fight'),
  HAI_FIGHT,
];

// Out of the ring of torches: three brothers, three roads.
const SCATTER = [
  { do: 'camera', city: 'xiaopei', distance: 40 },
  tell('By morning there are three of them on three roads, and not one knows where the other two are.'),
  talk('pengcheng/pass',
    n('There is a hill called Mangdang. Zhang Fei has got to the top of it, with thirty riders.'),
    ['zhangfei', 'BIG BROTHER! ...SECOND BROTHER!'],
    n('It is the loudest voice in the empire. It comes back to him from the other side of the valley, and that is all that does.')),
  talk('panhe/camp',
    n('Liu Bei rides north by himself. At the Yellow River he turns round to say something to somebody.'),
    ['yuanshao', 'Xuande! My boy is much better! I cannot tell you how sorry I was. You must tell me all about it. Have you eaten?'],
    ['liubei', 'I am glad that he is better, Lord Yuan. ...May I sit down?', grief]),
  talk('xiapi/moon',
    n('In Xiapi, Guan Yu has shut the gate. There are two ladies on the stair behind him, who have been listening to the riders come in.'),
    ['mifuren', 'They say that nobody has found him.', grave],
    ['ganfuren', 'Is he dead? You would tell us, General. You are the only one who would.', grief],
    ['guanyu', 'No.'],
    ['ganfuren', 'How do you know?'],
    ['guanyu', 'We said the same day, my lady, in a garden. And I am still here.', grave]),
  fx({ annal: '200. Cao Cao came east himself. Xu fell in a night. The three brothers were scattered, and not one knew whether the others were alive.' }),
  flag('scattered'),
];

const SIDES = ['shu', 'kongrong', 'taoqian', 'yellow', 'wei', 'yuanshu', 'lubu', 'yuan'];
const officer = (id, faction, city, lv, o = {}) => ({ id, faction, city, lv, ...o });
const later = (id, city, lv, o = {}) => ({ id, faction: null, status: 'hidden', city, lv, find: 'story', ...o });

export default {
  id: 'shu_02_xuzhou',
  path: 'shu',
  chapter: 2,
  title: 'Three Times Xu',
  zh: '三讓徐州',
  year: 191,
  season: 'Winter',
  player: 'shu',
  act: { n: 1, zh: '桃園之誓', en: 'The Oath' },
  // after the novel's chapters 12 and 21
  couplet: { zh: '陶恭祖三讓徐州　曹操煮酒論英雄', en: 'Tao Gongzu gives away Xu three times. Cao Cao warms the wine, and counts the heroes.' },
  blurb: 'An old man would like to give away a province. The one person he trusts with it will not take it. Everybody else in the empire would be delighted.',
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
    officer('liubei', 'shu', 'pingyuan', 11, { elusive: true, items: ['twinswords'], quote: 'I have been given very little in my life that I did not have to give back.' }),
    officer('guanyu', 'shu', 'pingyuan', 13, { elusive: true, items: ['greendragon'] }),
    officer('zhangfei', 'shu', 'pingyuan', 12, { elusive: true, items: ['serpentspear'], quote: 'I\'ve stopped drinking! I stop every night, about this time!' }),
    { ...CAST.jianyong, ...officer('jianyong', 'shu', 'pingyuan', 8, { elusive: true }) },
    officer('zhaoyun', 'shu', 'pingyuan', 12, { elusive: true, find: 'story', quote: 'I am looking for a lord who is kind to his people. He need not be the strongest. I can wait.' }),
    later('gongsunzan', 'panhe', 12),
    later('taishici', 'beihai', 12, { elusive: true, quote: 'My mother says that I owe the man a favour. I have never yet won an argument with my mother.' }),
    // Yuan Shao, who is always sorry to hear it
    officer('yuanshao', 'yuan', 'panhe', 14, { hold: true }),
    officer('wenchou', 'yuan', 'panhe', 13, { elusive: true }),
    // Beihai, and what is sitting round it
    officer('kongrong', 'kongrong', 'beihai', 10, { hold: true }),
    officer('wuanguo', 'kongrong', 'beihai', 9, { hold: true }),
    officer('zongbao', 'kongrong', 'beihai', 8, { hold: true }),
    officer('guanhai', 'yellow', 'duchang', 12, { elusive: true, quote: 'They call us bandits. We were farmers. It only took one bad year.' }),
    // Xu
    { ...SEEN.taoqian, lv: 9, quote: 'Take Xu, Xuande. It is heavy, and I am going a long way.' },
    { ...SEEN.chendeng, city: 'xiapi', lv: 11, elusive: true, quote: 'I have served four governors of Xu. I have only ever chosen one.' },
    { ...SEEN.mizhu, lv: 9, elusive: true, quote: 'I have been rich all my life. I had no idea that it could be used for anything.' },
    officer('mifang', 'taoqian', 'tancheng', 9, { elusive: true, name: 'Mi Fang', zh: '糜芳', war: 58, lead: 56, int: 48, troops: ['shield', 'archer'], special: { name: 'Keeper of the Stores', zh: '守倉', kind: 'rally', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My brother gives things away. Somebody has to count them.' }),
    { ...CAST.sunqian, ...officer('sunqian', 'taoqian', 'tancheng', 9, { elusive: true }) },
    officer('caobao', 'taoqian', 'xiapi', 10, { elusive: true, name: 'Cao Bao', zh: '曹豹', war: 66, lead: 64, int: 44, troops: ['shield', 'spear'], special: { name: 'A Famous Son-in-Law', zh: '呂布岳丈', kind: 'quake', power: 0.95 }, look: { body: 'heavy', skin: '#e3b48c', ...XU, helm: 'plume', hair: '#3a3028', beard: 'full', weapon: 'halberd', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I do not drink. I made a vow before Heaven, and nobody has ever made me break it.' }),
    // Cao Cao in white, and Cao Cao in no hurry
    officer('caocao', 'wei', 'pengcheng', 15, { hold: true, elusive: true }),
    officer('guojia', 'wei', 'xuchang', 12, { hold: true, elusive: true }),
    { ...SEEN.yujin, city: 'pengcheng', lv: 11, elusive: true },
    later('xiahoudun', 'juancheng', 17, { elusive: true }),
    later('xuchu', 'xuchang', 17, { elusive: true }),
    later('chezhou', 'xiapi', 14, { hold: true, name: 'Che Zhou', zh: '車冑', war: 70, lead: 68, int: 48, troops: ['archer', 'shield'], special: { name: 'Come Back When It Is Light', zh: '天明相見', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'goatee', weapon: 'bow', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'I open the gate at dawn. It is written on the gate.' }),
    later('liudai', 'juancheng', 14, { elusive: true, name: 'Liu Dai', zh: '劉岱', war: 68, lead: 66, int: 50, troops: ['spear', 'cavalry'], special: { name: 'Another Man\'s Banner', zh: '虛張旗號', kind: 'rally', power: 0.95 }, look: { body: 'heavy', skin: '#e3b48c', ...WEI, helm: 'crown', hair: '#2a2018', beard: 'goatee', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: true }, quote: 'The Chancellor is in that carriage. No, one may not look into it.' }),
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
    text: 'Keep Pingyuan, and drill the men. Somebody is bound to ask for help.',
    win: [{ type: 'flag', flag: 'scattered', towns: ['xiapi', 'duchang'], text: 'Keep faith with Xu for as long as there is a Xu, and get out of it alive' }],
    lose: [
      { type: 'flag', flag: 'beihai_lost', text: 'Beihai has fallen. There had been a man called Liu Bei who helped people. He was three days late.' },
      { type: 'flag', flag: 'south_lost', city: 'xuyi', text: 'Yuan Shu\'s army is through Xuyi, and there is nothing behind it but Xu. Tao Qian had said that it was heavy.' },
      { type: 'flag', flag: 'xiapi_lost', city: 'xiapi', text: 'Xiapi has fallen, with the ladies in it, and nobody is going to send them melons this time.' },
      { type: 'captured', officer: 'liubei', text: 'Liu Bei has been taken. He was offered a province three times, and now nobody offers him so much as a chair.' },
      { type: 'deadline', after: 'leave_over', weeks: 7, unless: 'xu_back', text: 'Che Zhou still holds Xiapi, and Cao Cao has had time to be sorry that he lent out an army. It is not going to be lent again.' },
      { type: 'deadline', week: 46, text: 'The years have gone by, and other people have used them. There is no room left on the map for a man with no town.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.95 }, normal: { enemyPower: 1.08 }, hard: { enemyPower: 1.12 } },

  story: {
    victory: 'He had been given Xu, and had lost it, and taken it back, and lost it again. He was forty years old. He had nothing at all, and Cao Cao had said that there were only two heroes in the world, and that he was one.',
    teaser: 'Next: a hill with an army round it. A man on the top of it with two ladies to look after, and three conditions.',
    defeat: 'The old man had held out the box three times. It would have been a kindness to somebody, in the end, if it had stayed shut.',
  },

  onMemory: {
    luzhi_vouched: { line: ['jianyong', 'Old Lu Zhi has written again. He says that he is well, and planting trees, and that you never could do your sums.'] },
    seal_hung: { line: ['zhangfei', 'I still think about that inspector, with your seal round his neck. Best job we ever left!'] },
    whip_held: { line: ['jianyong', 'They tell it now that Yide flogged that inspector. I do not correct them. You have such a mild face, Xuande.'] },
  },

  events: [
    // ───────── nobody yet ─────────
    // The story has something for each of the brothers to do later: one who has been taken gets out of it by the week's end.
    ...['guanyu', 'zhangfei'].map((id) => ({
      id: `out_${id}`, trigger: 'week', once: false, when: { notServes: { [id]: 'player' }, notFlag: 'scattered' },
      actions: [...joins([id], 'shu', 'xiapi', 0.35), toast(`They had ${id === 'guanyu' ? 'Guan Yu' : 'Zhang Fei'} for four days. They are mending the door.`)],
    })),
    {
      id: 'opening', trigger: 'start',
      actions: [
        seen('burning', '191. Dong Zhuo has burned Luoyang and gone west. The lords who came to fight him have gone home, to fight one another.',
          'Yuan Shao has talked a timid man out of a whole province. Gongsun Zan had been promised half. They meet at the Pan River to discuss it.',
          'Liu Bei keeps the small town of Pingyuan for Gongsun Zan. He hears the drums, and sends for his horse.'),
        talk('panhe',
          n('The white horses have been beaten off the bridge. Gongsun Zan has lost his helmet, and his bow, and Wen Chou is five lengths behind him.'),
          ['wenchou', 'Get down off that horse, and I will make it quick!', angry],
          ['gongsunzan', 'Is there nobody on this hill? Is there nobody here at all?'],
          n('There is a boy half way up it, with a spear across his knees. He has been trying to make up his mind about something. He gets up.'),
          ['zhaoyun', 'Go round behind me, my lord. The path is better on the left.'],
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
        note: 'Nobody here has heard of Zhao Yun. Hold Wen Chou until somebody comes over the hill.' }],
    },
    {
      id: 'pan_won', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight', winner: 'zhaoyun' },
      actions: [fx({ deed: ['zhaoyun', 'Stopped Wen Chou on a hill by the Pan River, before anyone knew his name.'] }, { annal: 'At the Pan River a boy with a spear stood in front of Wen Chou, and Wen Chou was the one who went back down the hill.' })],
    },
    {
      id: 'pan_lost', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight', winner: 'wenchou' },
      actions: [fx({ annal: 'At the Pan River a boy with a spear stood in front of Wen Chou for fifty bouts. It was long enough.' })],
    },
    {
      id: 'pan_done', trigger: 'battle_end', when: { ...PAN, flag: 'pan_fight' },
      actions: [
        unflag('pan_fight'),
        flag('pan_over'),
        talk('panhe',
          n('Then three riders come round the hill, shouting, with a small army behind them. One has a red face, and one has a very big voice.'),
          ['yuanshao', 'That is the red one! The one who killed Hua Xiong! Back over the bridge! Everybody back!'],
          n('Yuan Shao\'s sword goes into the river. He does not stop for it. In the spring an order comes from the court that they are to be friends.')),
        talk('pingyuan/gate',
          ['gongsunzan', 'This is the one who pulled me out, Xuande. Zhao Yun, of Changshan. Zilong. As far as I can tell he does not get tired.'],
          ['zhaoyun', 'I served under Yuan Shao, and left him. He counts his provinces every morning. I never heard him speak of the people in them.', grave],
          ['liubei', 'And now Gongsun Zan?'],
          ['zhaoyun', 'He keeps the raiders off the northern farms. I hoped that he did it for the farmers.', grave],
          n('They look at each other. It goes on for rather a long time.'),
          ['zhangfei', 'Is one of them going to say something?'],
          ['guanyu', 'They are saying it, Yide.', wry]),
        { do: 'choice', id: 'zilong', kind: 'decision', place: 'pingyuan',
          prompt: 'Zhao Yun has given his word to Gongsun Zan, and has to go north with him. What does Liu Bei say, at the turn of the road?',
          options: [
            { label: 'Bear with him. We shall meet', zh: '待', set: 'zilong_waits', history: true, counsel: ['guanyu', 'He has given his word to a man, brother. You would not think so much of him if he broke it for you.'],
              effects: [{ loyalty: ['zhaoyun', 8] }, { rep: { virtue: 2 } }, { annal: 'Liu Bei and Zhao Yun parted on the road north with nothing settled, and both of them in tears.' }],
              actions: [
                { do: 'supply', food: 60 },
                talk('pingyuan/gate',
                  ['zhaoyun', 'I had taken Gongsun Zan for a hero. I see now that he is only another Yuan Shao.', grief],
                  ['liubei', 'Bear with it, and serve him for a while. The day will come when we meet again.', grave],
                  n('He walks beside the horse, holding the bridle, until there is no more road that he can decently hold it on.')),
                toast('Gongsun Zan is pleased with both of them: 60 food for Pingyuan.'),
              ] },
            { label: 'Say it: I wish you were mine', zh: '留', set: 'zilong_asked', counsel: ['zhangfei', 'So ASK him! What\'s the worst he can say? Look at him, he\'d even say no politely!'],
              effects: [{ loyalty: ['zhaoyun', 10] }, { bond: ['liubei', 'zhaoyun', 'friend'] }, { annal: 'Liu Bei asked Zhao Yun to stay, which was not correct. Zhao Yun said no, and called him "my lord" by mistake.' }],
              actions: [
                talk('pingyuan/gate',
                  ['liubei', 'I have one town, with one gate, and I owe money for the gate. I would give you both of them if you would stay.', grave],
                  ['zhaoyun', 'I have given my word to another house, my lord.'],
                  n('He goes a little way, and stops, and turns round in the saddle.'),
                  ['zhaoyun', '...I called you "my lord". I had not meant to say it aloud.', wry]),
                toast('Zhao Yun will bring more than was asked of him, when he comes.'),
              ] },
          ] },
        ...gone(['zhaoyun']),
        goal('Keep Pingyuan, and drill the men. Somebody is bound to ask for help.'),
      ],
    },

    // ───────── is there a Liu Bei? ─────────
    {
      id: 'beihai', trigger: 'week', when: { since: { pan_over: 1 } },
      actions: [
        flag('beihai_call'),
        { do: 'date', year: 194, season: 'Spring' },
        tell('194. Dong Zhuo is dead. Lu Bu killed him, and has been looking for somewhere to live ever since. In the east the Yellow Turbans are back.'),
        talk('pingyuan',
          n('A rider comes in at the north gate with three arrows in his saddle. He asks for the lord of Pingyuan. As a rule nobody does.'),
          ['taishici', 'Taishi Ci, of Donglai. I am no kin of Kong Rong of Beihai. He was good to my mother, all the time that I was away.'],
          ['taishici', 'Guan Hai is sitting round his town. Every morning I rode out and shot at a post, until they gave up getting to their feet to watch.', wry],
          ['taishici', 'This morning I did not stop at the post. Lord Kong says that there is a man called Liu Bei who helps people.'],
          ['liubei', 'Kong Rong of Beihai knows that there is a Liu Bei in the world?', grave],
          ['zhangfei', 'He\'s gone red, second brother! Look at his ears!', wry]),
        ...joins(['taishici'], 'shu', 'pingyuan', 0.5),
        { do: 'choice', id: 'beihai', kind: 'decision', place: 'pingyuan',
          prompt: 'Beihai has a few weeks of grain left. Liu Bei has three thousand men, and not all of them have boots. What does he do?',
          options: [
            { label: 'Go tonight, as we are', zh: '急', set: 'beihai_fast', history: true, counsel: ['taishici', 'Three thousand tonight are worth thirty thousand next month. I have seen how many sacks they have.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Taishi Ci asked Liu Bei for help at noon, and Liu Bei was on the road by dark.' }],
              actions: [
                { do: 'losses', officer: 'guanhai', troops: 0.75 },
                toast('Guan Hai is not expecting anyone. A quarter of his men are out looking for food.'),
              ] },
            { label: 'Two days, to shoe the horses', zh: '備', set: 'beihai_slow', counsel: ['guanyu', 'A barefoot man cannot catch a rider. Guan Hai has slipped away from us once. He will not do it twice.'],
              effects: [{ annal: 'Liu Bei took two days to shoe the horses, and then went to Beihai with all of them.' }],
              actions: [
                rally('pingyuan', 0.3),
                { do: 'fort', city: 'beihai', add: -1 },
                toast('Fresh ranks at Pingyuan. At Beihai a piece of the north wall has come down.'),
              ] },
          ] },
        { do: 'ai', faction: 'yellow', aggression: 0.6, graceWeeks: 0 },
        goal('March on Duchang, and break Guan Hai\'s siege of Beihai.'),
      ],
    },
    { id: 'hai_march', trigger: 'march', when: { through: 'duchang', flag: 'beihai_call', notFlag: 'hai_over', serves: { guanyu: 'player', guanhai: 'yellow' } }, actions: HAI_COMES },
    { id: 'hai_waits', trigger: 'week', when: { since: { beihai_call: 2 }, notFlag: 'hai_over', serves: { guanyu: 'player', guanhai: 'yellow' } }, actions: HAI_COMES },
    again('hai_again', 'hai_fight', HAI_FIGHT),
    {
      id: 'hai_battle', trigger: 'battle_start', once: false, when: { ...HAI, flag: 'hai_fight' },
      actions: [{ do: 'battle', duel: true, hero: BEARD, time: 'dawn', place: 'camp', fate: 'slain', loseFate: 'fled', title: 'Guan Hai before Beihai', titleZh: '北海解圍', music: 'duel',
        note: 'Guan Hai has come out in front of his army. If he falls, there will not be an army.' }],
    },
    {
      id: 'hai_burned', trigger: 'battle_start', when: { ...HAI, flag: 'hai_fight', memory: 'book_burned' },
      actions: [talk('duchang',
        ['guanhai', 'You burned the Master\'s book. I was told. All of it, every page.', grave],
        ['guanyu', 'We burned it with him. He had believed in it to the end. It was his.', grave])],
    },
    {
      id: 'hai_won', trigger: 'battle_end', when: { ...HAI, flag: 'hai_fight', winner: 'guanyu' },
      actions: [
        unflag('hai_fight'),
        ...gone(['guanhai'], 'dead'),
        ...owns(['duchang'], 'kongrong'),
        fx({ deed: ['guanyu', 'Killed Guan Hai in front of ten thousand men, and raised the siege of Beihai.'] }, { annal: 'Guan Yu killed Guan Hai before Beihai. The Yellow Turbans went home, those who still had one.' }),
        flag('beihai_safe'),
      ],
    },
    {
      id: 'hai_lost', trigger: 'battle_end', when: { ...HAI, flag: 'hai_fight', winner: 'guanhai' },
      actions: [unflag('hai_fight'), goal('Guan Hai has gone back behind his stakes. Take his camp at Duchang before Beihai starves.')],
    },
    {
      id: 'hai_camp', trigger: 'capture', when: { city: 'duchang', to: 'player', notFlag: 'beihai_safe' },
      actions: [
        ...gone(['guanhai'], 'dead'),
        fx({ annal: 'Liu Bei took Guan Hai\'s camp at Duchang, and there was dinner in Beihai that night.' }),
        flag('hai_over'), unflag('hai_fight'), flag('beihai_safe'),
      ],
    },
    {
      id: 'hai_late', trigger: 'week', when: { since: { hai_over: 5 }, notFlag: 'beihai_safe' },
      actions: [
        tell('In the end the town comes out by itself. Zong Bao does not go back in. When it is over, there is very little left of either side.'),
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
          ['kongrong', 'When I was four I gave my brothers the bigger pears, and I have been praised for it ever since. You gave me an army. Do sit down.', wry],
          ['taishici', 'My mother says that the debt is paid, my lord. Now Liu Yao calls me south. He is of my own county, and I may not refuse him.'],
          n('There is another guest, in a very good coat, with dust on it to the knees. He has been waiting for the dinner to be over.'),
          ['mizhu', 'Mi Zhu, of Xu. Lord Liu, Cao Cao\'s father was robbed and killed on our road, by one of our own officers.', grave],
          ['mizhu', 'Governor Tao wept for a day. Cao Cao has put his whole army into white. In the last town that he left, the well water tasted of ash.', grief]),
      ],
    },
    { id: 'xu_was_unanswered', trigger: 'week', when: { since: { beihai_safe: 1 }, memory: 'xu_unanswered' },
      actions: [talk('beihai', ['mizhu', 'They say that the Si river stopped, Lord Liu. It could not get past what was in it.', grief])] },
    { id: 'xu_was_answered', trigger: 'week', when: { since: { beihai_safe: 1 }, memory: 'xu_answered' },
      actions: [talk('beihai', ['mizhu', 'They say that one of his own generals spoke to him about it, at the river, and he stopped. He has not gone home.', grave])] },
    {
      id: 'lent', trigger: 'week', when: { since: { beihai_safe: 1 } },
      actions: [
        talk('panhe',
          ['gongsunzan', 'What is Cao Cao to you? He has done you no harm. Why must you go and stand in front of him?'],
          ['liubei', 'I have given my word.'],
          ['gongsunzan', 'Two thousand men, then. On loan. I have counted them.'],
          ['liubei', 'And Zhao Zilong.'],
          ['gongsunzan', '...And Zhao Zilong. I saw the way that you two said goodbye.', wry]),
        ...gone(['taishici']),
        ...owns(['duchang'], 'kongrong'),
        ...owns(['langya'], 'shu'),
        ...joins(['zhaoyun'], 'shu', 'langya'),
        move(CORE, 'langya'),
        rel('wei', 'hostile'),
        goal('Cao Cao\'s camps are all round Tancheng. Gather at Langya, and cut a way in to Tao Qian.'),
      ],
    },
    { id: 'lent_more', trigger: 'week', when: { flag: 'zilong_asked', since: { xu_call: 1 }, serves: { zhaoyun: 'player' } }, actions: [{ do: 'level', officer: 'zhaoyun', add: 1 }, rally('langya', 0.15)] },
    {
      id: 'ring', trigger: 'week', when: { since: { xu_call: 1 }, serves: { zhangfei: 'player', yujin: 'wei' } },
      actions: [
        talk('langya/nightcamp',
          n('The camps lie round Tancheng like a ring. Yu Jin has the north side. His tents are in straight lines, and so are his men.'),
          ['zhangfei', 'We go in there, and we come out there! What\'s so hard about that?'],
          ['zhaoyun', 'There are nine thousand of them standing in between, General.'],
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
      actions: [fx({ deed: ['zhangfei', 'Went into Cao Cao\'s ring at Tancheng on one side, and came out of it on the other.'] }, { annal: 'Zhang Fei and Zhao Yun cut a road through Cao Cao\'s camps to the gate of Tancheng, a thousand men wide.' })],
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
          ['taoqian', 'I saw the banner from the wall. It was red, with white letters. I had them read it out to me twice.'],
          n('There is a dinner, such as it is. Before the wine has gone round, the old man gets up, and puts a box down in front of his guest.'),
          ['taoqian', 'That is the seal of Xu. Take it, Xuande. My sons are not fit for it, and I am not well, and you came.', grave],
          ['zhangfei', 'Is he giving us a whole PROVINCE?'],
          ['guanyu', 'Sit down, Yide.']),
        { do: 'choice', id: 'xu', kind: 'decision', place: 'tancheng',
          prompt: 'Tao Qian holds out the seal of Xu. Liu Bei has three thousand men and one small town, and he came here to help. What does he say?',
          options: [
            { label: 'No. He came here to help', zh: '讓', set: 'xu_refused', history: true, counsel: ['guanyu', 'If you take it tonight, brother, everyone in the empire will say that this is what you came for.'],
              effects: [{ rep: { virtue: 4 } }, { loyalty: ['guanyu', 4] }, { annal: 'Tao Qian offered Liu Bei the province of Xu over dinner. Liu Bei got down from his seat, and gave it back.' }],
              actions: [
                talk('tancheng',
                  ['liubei', 'Do you think that I came here to swallow you up, sir? If I had such a thought in me, Heaven would turn its back on me!', grave],
                  ['taoqian', 'I suspect you of nothing, Xuande. I only want to sleep at night.', wry],
                  ['mizhu', 'Perhaps it could be talked about when there is no longer an army outside.']),
              ] },
            { label: 'Yes. The people are asking', zh: '受', set: 'xu_first', counsel: ['mizhu', 'There are people on their knees all down the street, Lord Liu. They have not come to admire your manners.'],
              effects: [{ remember: 'xu_first' }, { loyalty: ['mizhu', 8] }, { rep: { virtue: -2 } }, { annal: 'Tao Qian offered Liu Bei the province of Xu over dinner. The people were kneeling in the street, and Liu Bei took it, at once.' }],
              actions: [
                talk('tancheng',
                  ['liubei', 'I ought to say no three times. I know how it is done. They are standing out there in the cold.', grave],
                  ['taoqian', 'Thank you. ...You have no idea how heavy that is, for the size of it.', grief],
                  ['guanyu', 'They will talk, brother.'],
                  ['liubei', 'Let them talk. If these people eat this winter, I will bear whatever is said of me.']),
                ...joins(XU_MEN, 'shu', 'langya'),
                ...owns(['tancheng', 'xiapi', 'xuyi'], 'shu'),
                move(['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'mizhu', 'sunqian'], 'tancheng'),
                move(['jianyong', 'mifang', 'chendeng', 'caobao'], 'xiapi'),
                toast('Tancheng, Xiapi, and Xuyi are Liu Bei\'s, with Mi Zhu, Sun Qian, Chen Deng, Mi Fang, and Cao Bao.'),
              ] },
          ] },
      ],
    },
    {
      id: 'letter', trigger: 'week', when: { since: { ring_over: 1 } },
      actions: [
        flag('cao_gone'),
        tell('Liu Bei writes to Cao Cao. It is a polite letter. It says that the man who did it is not in Xu, and that the Emperor could use some help.'),
        talk('pengcheng/camp',
          ['caocao', 'Who is Liu Bei, that he gives me advice? Take that messenger away, and bring up the ladders!', angry],
          ['guojia', 'He is being polite before he fights, my lord. It is a good sign in a man. One might be polite back, and see how near he will come.'],
          n('Then a second messenger comes, out of the west, on a horse that lies down in the gate.'),
          ['messenger', 'Lu Bu is in Puyang, my lord! Chen Gong has given him Yanzhou! There are three towns left!'],
          ['guojia', 'Then make Liu Bei a present of it. Say that you are going home because he asked you so nicely.', wry],
          ['caocao', 'So he gets the good name, and I get the long march. ...Strike the tents.', grave]),
        ...gone(['caocao', 'yujin']),
        rel('wei', 'neutral'),
        talk('langya',
          ['zhaoyun', 'Gongsun Zan would like his two thousand men back, my lord. He did count them.', grave],
          ['zhangfei', 'Tell him you\'re dead!'],
          ['zhaoyun', 'Then I should have to stay dead, General, and I mean to come back.', wry],
          n('Liu Bei has hold of his hand, and cannot find what he wanted to say, and it does not seem to matter to either of them.')),
        ...gone(['zhaoyun']),
        fx({ annal: 'Cao Cao went home, because Lu Bu had taken his. He let it be known that it was on account of Liu Bei\'s letter.' }),
      ],
    },
    {
      id: 'second_offer', trigger: 'week', when: { since: { ring_over: 1 }, flag: 'xu_refused' },
      actions: [
        talk('tancheng',
          n('Tao Qian gives a second dinner, and makes a second speech. He puts Liu Bei into the high seat by force, and holds out the box again.'),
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
        goal('Xu is in Liu Bei\'s hands. Put it in order. Tao Qian has gone to Xiaopei, to rest.'),
      ],
    },

    // ───────── the third time ─────────
    {
      id: 'third_offer', trigger: 'week', when: { since: { cao_gone: 2 }, flag: 'xu_refused' },
      actions: [
        flag('xu_held'),
        tell('Tao Qian sends to Xiaopei, to talk about the army. When they come in, he does not get up.'),
        talk('tancheng/moon',
          ['taoqian', 'It is not about the army. I am an old man, and I have told a lie.', wry],
          ['taoqian', 'I have asked you twice, and you have been very polite twice. I shall not have time to ask you four times.', grave],
          ['liubei', 'You have two sons, sir.', grief],
          ['taoqian', 'Good boys. Let them farm. I want the people to wake up on the next morning, and find that it is just the same.', grave],
          n('After that he cannot speak. He points to his own heart, and to Liu Bei, and goes on pointing for as long as he can.')),
        talk('xiaopei',
          n('In the morning the road outside Liu Bei\'s door is full of people from Xu. They have not come to shout. They have sat down in it.'),
          ['farmer', 'If you will not have us, sir, somebody else will. We have met him.', grave],
          ['liubei', 'Then I will look after it for Governor Tao. Until there is somebody better.', grief],
          ['jianyong', 'There is not going to be anybody better, Xuande. You may as well unpack.']),
        fx({ remember: 'xu_thrice' }, { rep: { virtue: 5 } }, { deed: ['liubei', 'Was offered Xu three times, and took it at the third, with a dead man\'s hand in his.'] }, { annal: 'Tao Qian died at sixty-three, pointing at his heart. Liu Bei took Xu at the third time of asking, because the people sat down in the road.' }),
        ...gone(['taoqian'], 'dead'),
        ...joins(XU_MEN, 'shu', 'xiaopei', 1),
        ...owns(['pengcheng', 'xiapi', 'xuyi', 'langya', 'tancheng'], 'shu'),
        move([...CORE, 'chendeng', 'caobao'], 'xiapi'),
        move(['mizhu', 'mifang', 'sunqian'], 'tancheng'),
        rally(['xiapi', 'tancheng'], 0.3),
        { do: 'item', item: 'tigertally', to: 'liubei' },
        toast('All of Xu, with its whole army behind him. Tao Qian\'s <b>Tiger Tally</b> is in the box.'),
        goal('Xu is in Liu Bei\'s hands. Put it in order, and see who else has noticed.'),
      ],
    },
    {
      id: 'third_first', trigger: 'week', when: { since: { cao_gone: 2 }, flag: 'xu_first' },
      actions: [
        flag('xu_held'),
        talk('xiaopei',
          n('Tao Qian dies at Xiaopei in the autumn, in a chair in the sun. Liu Bei has ridden over with some papers, and gets there in time.'),
          ['taoqian', 'I have slept like a boy for a month. ...You took it the first time. I had been so afraid that you would be polite.', wry],
          ['liubei', 'I am still afraid that I ought to have been.', grief]),
        fx({ annal: 'Tao Qian died at sixty-three, in a chair in the sun, with nothing to look after.' }),
        ...gone(['taoqian'], 'dead'),
        ...owns(['xiaopei'], 'shu'),
        rally(['xiapi', 'tancheng'], 0.3),
        toast('Tao Qian\'s old soldiers come in from Xiaopei: fresh ranks at Xiapi and Tancheng.'),
      ],
    },

    // ───────── out of the rain ─────────
    {
      id: 'wolf', trigger: 'week', when: { since: { xu_held: 2 } },
      actions: [
        flag('wolf_in'),
        { do: 'date', year: 195, season: 'Summer' },
        tell('195. Cao Cao has taken back his own province, town by town. Lu Bu comes east with what he has left, and asks for Liu Bei.'),
        talk('pengcheng',
          ['mizhu', 'Lu Bu is a wolf and a tiger, my lord. You must not take him in. If you do, he will hurt somebody.'],
          ['liubei', 'If he had not gone for Yanzhou, Cao Cao would have been over that wall. He did not mean it as a kindness. It was one.', grave]),
        talk('xiapi',
          ['liubei', 'I am only minding this for Governor Tao. You are a greater general than I am, sir. You should have it.'],
          n('He means it. He holds out the box. Lu Bu\'s hand is half way there when he sees who is standing behind the chair.'),
          ['lubu', 'I am... only a soldier. What would I do with a province?', wry],
          ['chengong', 'A guest does not put his host out of doors, however strong he is, Lord Liu. You need not be uneasy.'],
          ['lubu', 'Come, little brother! Drink! You shall meet my wife!'],
          ['zhangfei', 'LITTLE brother? He\'s of the house of Han! You\'ve had three surnames, and none of them\'s fit to say it! Come outside! Three hundred bouts!', angry],
          ['guanyu', 'Yide. You go outside. By yourself.', grave]),
        { do: 'choice', id: 'wolf', kind: 'decision', place: 'xiapi',
          prompt: 'Lu Bu has nowhere to go, and the best horse in the world to do it on. Where does Liu Bei put him?',
          options: [
            { label: 'Give him Xiaopei', zh: '容', set: 'wolf_housed', history: true, counsel: ['sunqian', 'You have been a guest yourself, my lord, with a borrowed army. Xiaopei is small, and the roof leaks. But it is a roof.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Liu Bei took Lu Bu in, and gave him Xiaopei to live in. Zhang Fei did not come to the dinner.' }],
              actions: [
                ...owns(['xiaopei'], 'lubu'),
                { do: 'supply', food: -30 },
                talk('xiapi',
                  ['chengong', 'He gave us a town, my lord. He really is like that.', grave],
                  ['lubu', 'One gate, and a roof that leaks! For Lu Fengxian!', angry]),
              ] },
            { label: 'A camp, and a guard on it', zh: '防', set: 'wolf_fenced', counsel: ['chendeng', 'Feed a tiger, and he may eat you. Do not feed him, and he will. But there is no harm in a fence, my lord.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['chendeng', 6] }, { annal: 'Liu Bei took Lu Bu in, gave him a camp in the fields, and set a guard on it. Lu Bu counted the guard.' }],
              actions: [
                { do: 'losses', in: 'xiapi', faction: 'shu', troops: 0.85 },
                talk('xiapi',
                  ['lubu', 'There are spears all round my tents! Is Lu Bu a guest here, or a prisoner?', angry],
                  ['chendeng', 'For your safety, General. There are such a lot of people who have met you.', wry]),
                toast('Xiaopei stays Liu Bei\'s. One man in seven of the Xiapi garrison is watching a tent.'),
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
        tell('196. Cao Cao has the Emperor now, at Xuchang, and writes his letters for him. One of them tells Liu Bei to go and punish Yuan Shu.'),
        talk('xiapi',
          ['mizhu', 'It is one of Cao Cao\'s tricks, my lord. He would like the two of you to bite each other.'],
          ['liubei', 'It is a trick. But it is the Emperor\'s seal, and I will not be the one to disobey it.', grave],
          ['zhangfei', 'I\'ll mind the town!'],
          ['liubei', 'You drink, Yide, and then you hit people.'],
          ['zhangfei', 'I won\'t drink! I won\'t hit anybody! I\'ll listen to everyone\'s advice!'],
          ['mizhu', 'I only wonder, General, whether your mouth has told the rest of you.', wry],
          n('He throws his cup on the floor, to prove it. It was a good cup.')),
        talk('shouchun', ['yuanshu', 'A seller of mats has sat down among the lords! Ji Ling, go and stand him up again.', angry]),
        rel('yuanshu', 'hostile'),
        { do: 'ai', faction: 'yuanshu', aggression: 0.75, graceWeeks: 0 },
        move(['liubei', 'guanyu', 'jianyong'], 'xuyi'),
        move(['zhangfei', 'caobao', 'sunqian', 'mizhu', 'mifang', 'chendeng'], 'xiapi'),
        rally(['xuyi', 'xiapi'], 0.2),
        goal('Yuan Shu\'s army is coming up from Shouchun. Do not let it past Xuyi.'),
      ],
    },
    {
      id: 'ford', trigger: 'week', when: { since: { south_war: 2 }, notFlag: 'wine_over', serves: { guanyu: 'player', jiling: 'yuanshu' } },
      actions: [
        talk('xuyi/river',
          n('Ji Ling comes down to the Huai with thirty thousand men. Guan Yu rides out to meet him, and they go at it for thirty bouts.'),
          ['jiling', 'A moment! Let a man get his breath!'],
          ['guanyu', 'Get it. I will wait here.', grave],
          n('Guan Yu waits in front of his line, on his horse, with the blade across his knees. It is Ji Ling\'s whole army that comes back.')),
        flag('ford_fight'),
        FORD_FIGHT,
      ],
    },
    again('ford_again', 'ford_fight', FORD_FIGHT),
    {
      id: 'ford_battle', trigger: 'battle_start', once: false, when: { ...FORD, flag: 'ford_fight' },
      actions: [{ do: 'battle', hero: BEARD, foePower: 1.5, retreatAt: 0.25, time: 'noon', place: 'river', fate: 'fled', loseFate: 'fled', title: 'The Ford at Xuyi', titleZh: '盱眙拒紀靈', music: 'battle',
        note: 'Turn Ji Ling back from the river. Behind Xuyi there is only Xu.' }],
    },
    {
      id: 'ford_won', trigger: 'battle_end', when: { ...FORD, flag: 'ford_fight', winnerSide: 'player' },
      actions: [unflag('ford_fight'), fx({ deed: ['guanyu', 'Gave Ji Ling time to get his breath, and then drove him back over the Huai.'] }, { annal: 'At Xuyi Ji Ling asked Guan Yu for a moment to breathe, and had it. Then he went back to the other side of the river.' })],
    },
    {
      id: 'ford_lost', trigger: 'battle_end', when: { ...FORD, flag: 'ford_fight', winnerSide: 'enemy' },
      actions: [
        unflag('ford_fight'),
        { do: 'losses', officers: ['guanyu', 'liubei'], troops: 0.8 },
        fx({ annal: 'Ji Ling got his army over the Huai, and Liu Bei\'s went back behind the walls of Xuyi.' }),
        goal('Ji Ling is over the river. Hold the walls of Xuyi.'),
      ],
    },
    { id: 'south_falls', trigger: 'capture', when: { city: 'xuyi', to: 'yuanshu', flag: 'south_war', notFlag: 'wine_over' }, actions: [flag('south_lost')] },
    {
      id: 'wine', trigger: 'week', when: { since: { south_war: 4 }, serves: { zhangfei: 'player', lubu: 'lubu' } },
      actions: [
        talk('xiapi/moon',
          n('Zhang Fei has not had a drink for a month. He gives a dinner to say so. "Tonight we all get drunk," he says, "and tomorrow nobody does."'),
          ['zhangfei', 'Cao Bao! Your cup is dry!'],
          ['caobao', 'I do not drink, General. I made a vow to Heaven.'],
          ['zhangfei', 'A soldier who doesn\'t DRINK? One cup!'],
          n('It is one cup for each guest, and one for himself with each of them, because that is only fair. After forty nobody is counting.'),
          ['caobao', 'General, please! For the sake of my son-in-law! For Lu Bu\'s sake!'],
          ['zhangfei', 'I wasn\'t going to hit you! But for HIM, I\'ll hit you! Every stroke of it\'s for Lu Bu!', angry],
          n('It is fifty strokes. That night a letter goes over the wall to Lu Bu. At the fourth watch somebody opens the west gate from the inside.')),
        move(['zhangfei', 'sunqian'], 'xiapi'),
        talk('xiapi/burning',
          ['lubu', 'Where is the loud one? Why is he not roaring now? Let Lu Bu hear him!', angry],
          ['sunqian', 'General! Wake up! Get up! They are in the street!']),
        { do: 'losses', officer: 'zhangfei', hp: 0.5, troops: 0.6 },
        flag('wine_fight'),
        WINE_FIGHT,
      ],
    },
    again('wine_again', 'wine_fight', WINE_FIGHT),
    {
      id: 'wine_battle', trigger: 'battle_start', once: false, when: { ...WINE, flag: 'wine_fight' },
      actions: [{ do: 'battle', endure: 70, hunt: true, hero: SOBER, foePower: 1.2, time: 'night', place: 'walls', weather: 'embers', loseFate: 'fled', title: 'The Night of the Wine', titleZh: '酒失徐州', music: 'battle',
        held: { gen: 0.32, zh: '出東門', en: 'OUT BY THE EAST GATE', zh1: '出', done: 'He has cut his way out', line: 'Zhang Fei is through the east gate. He is quite sober now. The ladies are still inside.', log: 'Zhang Fei cut his way out of Xiapi.',
          msg: '<b>The town is gone.</b> Zhang Fei can hardly find his stirrups, and Lu Bu is behind him. Stay alive until the east gate is open.' } }],
    },
    {
      id: 'wine_held', trigger: 'battle_end', when: { ...WINE, flag: 'wine_fight', escaped: true },
      actions: [fx({ annal: 'Zhang Fei gave a dinner to give up wine. By morning Xiapi was Lu Bu\'s. He killed Cao Bao at the east gate, and it did not help.' })],
    },
    {
      id: 'wine_fell', trigger: 'battle_end', when: { ...WINE, flag: 'wine_fight', escaped: false },
      actions: [
        { do: 'losses', officers: ['zhangfei', 'sunqian'], troops: 0.4, hp: 0.6 },
        fx({ annal: 'Zhang Fei gave a dinner to give up wine. By morning Xiapi was Lu Bu\'s, and eighteen riders had carried him out, tied to his horse.' }),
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
          n('He comes into the camp at Xuyi with a few dozen men, and gets down, and stands in front of Liu Bei, and does not look up.'),
          ['guanyu', 'Where are the ladies?'],
          ['zhangfei', 'In the town.', grief],
          ['guanyu', 'What did you say, when you asked for it? What did elder brother say to you?', angry],
          n('Zhang Fei has no answer to that. His sword is half way to his own neck when Liu Bei gets there, and takes it away from him.')),
        { do: 'choice', id: 'shame', kind: 'reaction', place: 'xuyi',
          prompt: 'Liu Bei has thrown the sword away, and has Zhang Fei by the front of his coat. His town is gone, and his family is in it. What does he say?',
          options: [
            { label: 'Towns can be lost. Not you', zh: '足', set: 'yide_held', history: true, counsel: ['guanyu', 'Say something to him, brother. He will not hear it from me.'],
              effects: [{ loyalty: ['zhangfei', 10] }, { rep: { virtue: 3 } }, { annal: 'Zhang Fei lost Xu in one night. Liu Bei took the sword out of his hand, and said that they had not sworn anything about towns.' }],
              actions: [
                rally('xuyi', 0.25),
                talk('xuyi/river',
                  ['liubei', 'We said the same day of the same month, all three of us. I do not remember that we said anything about towns.', grave],
                  ['zhangfei', 'But your wives... They\'re in there, big brother, and I was asleep, and I...', grief],
                  ['liubei', 'Lu Bu will not harm them. We are hands and feet, Yide, you and I. Torn clothes can be mended. Who can sew a hand on again?', grief],
                  n('All three of them are crying. The sentries look hard at the river.')),
              ] },
            { label: 'Live, and earn it back', zh: '贖', set: 'yide_owes', counsel: ['jianyong', 'He will want something to carry, Xuande. I should give him something heavy.'],
              effects: [{ loyalty: ['zhangfei', 4] }, { rep: { dread: 2 } }, { annal: 'Zhang Fei lost Xu for his brother in one night. Liu Bei told him that dying of it would be easy, and that he was not to.' }],
              actions: [
                { do: 'level', officer: 'zhangfei', add: 1 },
                talk('xuyi/river',
                  ['liubei', 'No. That would be easy. You will get up tomorrow, and on the day after that, and you will not drink.', grave],
                  ['zhangfei', 'For how long?', grief],
                  ['liubei', 'Until I tell you that I have forgotten it. I have a very good memory.', grave]),
              ] },
          ] },
        goal('Xu is lost, and the ladies are in it. Rest at Xuyi, and wait for word.'),
      ],
    },

    // ───────── the halberd ─────────
    {
      id: 'back', trigger: 'week', when: { since: { wine_over: 1 } },
      actions: [
        flag('back_over'),
        tell('Yuan Shu had promised Lu Bu a mountain of grain for Xu. No grain comes. Lu Bu sends to Liu Bei, to ask whether he needs somewhere to live.'),
        talk('xiapi',
          ['lubu', 'I did not take it from you. Your brother was drunk. Somebody had to look after it.'],
          ['liubei', 'I had always meant you to have it, sir.', grave],
          ['ganfuren', 'He put a guard on our door, my lord, and sent us melons. I have been more frightened at weddings.', wry],
          ['zhangfei', 'He\'s giving us Xiaopei? It was ours! The whole province was ours!'],
          ['liubei', 'We bend, Yide, and keep our place, and wait for Heaven\'s hour. There is no wrestling with fate.', grave]),
        ...owns(['xiaopei'], 'shu'),
        move(HOUSE, 'xiaopei'),
        ...owns(['xuyi'], 'yuanshu'),
        goal('Xiaopei is what there is. Mend it.'),
      ],
    },
    {
      id: 'halberd', trigger: 'week', when: { since: { back_over: 2 } },
      actions: [
        flag('halberd_over'),
        tell('Yuan Shu sends Ji Ling with thirty thousand men, to finish Liu Bei off. Liu Bei has five thousand. He writes a letter to his landlord.'),
        talk('xiaopei/camp',
          n('Lu Bu asks them both to dinner, and does not tell either about the other. Ji Ling comes in, sees Liu Bei, and turns round to leave.'),
          ['jiling', 'Have you asked me here to kill me, General?'],
          ['lubu', 'No.'],
          ['jiling', 'Then it is him you mean to kill?'],
          ['lubu', 'No. I do not care for fighting. I like to stop other people\'s.', wry],
          ['zhangfei', 'HAH!'],
          ['lubu', 'Stand my halberd at the gate. A hundred and fifty paces. If I hit the small blade, you both go home. If I miss, please yourselves.'],
          n('Liu Bei has never in his life so much wanted Lu Bu to be good at something.'),
          n('He rolls up his sleeve. The string sounds once. Down at the gate the halberd is shivering, with an arrow through the small blade.'),
          ['lubu', 'Heaven says go home.'],
          ['jiling', 'My master is never going to believe this.', grave],
          ['lubu', 'I will write you a note.', wry],
          ['lubu', 'You owe me for that one, Xuande.', grave]),
        fx({ deed: ['lubu', 'Hit the small blade of his own halberd at a hundred and fifty paces, and stopped a war with it.'] }, { annal: 'Lu Bu stood his halberd at the gate of a camp, and shot it, and thirty thousand men went home. Liu Bei owed him for it ever afterward.' }),
      ],
    },

    // ───────── the guest ─────────
    {
      id: 'flight', trigger: 'week', when: { since: { halberd_over: 2 } },
      actions: [
        flag('guest'),
        { do: 'date', year: 198, season: 'Autumn' },
        talk('xiaopei',
          n('That spring Zhang Fei finds a hundred and fifty horses. It comes out that they are Lu Bu\'s.'),
          ['lubu', 'I shot a halberd for you! And you steal my horses!', angry],
          ['zhangfei', 'Yes! I took your horses! You took my brother\'s PROVINCE! I don\'t hear you shouting about that!', angry]),
        tell('So Xiaopei goes too. There is one person in the empire who is strong enough to dislike Lu Bu out loud. Cao Cao gives Liu Bei grain, and men.',
          'Gao Shun takes Xiaopei from them a second time, and then Cao Cao comes himself, and lets two rivers in on Xiapi.'),
        talk('xiapi/storm',
          n('They bring Lu Bu down from the White Gate Tower, tied. He looks up, and sees who is sitting beside Cao Cao.'),
          ['lubu', 'Xuande! You are a guest up there, and I am a prisoner down here! Say one word for me!'],
          ['caocao', 'Well?'],
          ['liubei', 'Does my lord not remember Ding Yuan, and Dong Zhuo?', grave],
          n('He is still shouting about the halberd when they take him out. Liu Bei hears every word of it.')),
        fx({ annal: '198. Lu Bu died at White Gate Tower in Xiapi. Cao Cao had asked Liu Bei for one word about him, and Liu Bei had said two names.' }),
        ...gone(['lubu', 'chengong'], 'dead'),
        ...gone(['zhangliao']),
        ...owns(['caiyuan'], 'shu'),
        move(HOUSE, 'caiyuan'),
        ...owns(['xiaopei', 'pengcheng', 'tancheng', 'langya', 'xiapi', 'henei'], 'wei'),
        ...joins(['caocao', 'xuchu'], 'wei', 'xuchang', 1),
        ...joins(['chezhou'], 'wei', 'xiapi', 0.8),
        goal('Liu Bei is Cao Cao\'s guest at Xuchang. Be quiet, and be small.'),
      ],
    },
    { id: 'flight_warned', trigger: 'week', when: { since: { halberd_over: 2 }, memory: 'warned_xiapi' },
      actions: [talk('xiapi', ['farmer', 'They shot letters over the wall, sir. Three days, to get up the hill. I have been flooded twice before, and nobody wrote.', grave])] },
    {
      id: 'hunt', trigger: 'week', when: { since: { guest: 2 } },
      actions: [
        flag('hunt_over'),
        { do: 'date', year: 199, season: 'Spring' },
        talk('xuchang',
          n('At Xuchang the Emperor asks what family the guest is from, and sends for the register. It takes some time to read out.'),
          ['xiandi', 'Then you are my uncle.'],
          n('He is eighteen, and has been somebody\'s prisoner since he was nine. He has got up off the throne to say it.'),
          ['liubei', 'Majesty.', grief]),
        tell('Cao Cao takes the Emperor hunting. The Emperor misses a stag three times. Cao Cao borrows the Emperor\'s own bow, and does not miss.',
          'The army sees the gold arrow in the stag, and shouts for the Emperor. Cao Cao rides out in front of him, and takes the cheers.'),
        talk('caiyuan/garden',
          ['guanyu', 'He stood in front of the Son of Heaven. I had my blade up, brother. I was three lengths from him, and you shook your head.', angry],
          ['liubei', 'He was one length from the Emperor, with his own men all round. One does not throw things at a rat that is sitting by the good vase.', grave],
          ['guanyu', 'We shall be sorry for this.', grave]),
        talk('caiyuan/moon',
          n('That week Dong Cheng comes to the garden after dark, with a belt. The Emperor gave it to him. There is a letter sewn into the lining.'),
          ['dongcheng', 'He wrote it in his own blood. He asks us to rid him of Cao Cao. I saw your brother\'s blade, at the hunt. So I thought of you.', grave]),
        { do: 'choice', id: 'girdle', kind: 'decision', place: 'caiyuan',
          prompt: 'Six men have put their names to the Emperor\'s letter. Dong Cheng holds out the brush. What does Liu Bei do?',
          options: [
            { label: 'Sign it', zh: '義', set: 'girdle_signed', history: true, counsel: ['guanyu', 'Some things one signs, brother, even if they are going to be found.'],
              effects: [{ remember: 'girdle_signed' }, { rep: { virtue: 4 } }, { loyalty: ['guanyu', 5] }, { annal: 'The Emperor sent out a letter written in his own blood, in the lining of a belt. Liu Bei\'s was the seventh name on it.' }],
              actions: [talk('caiyuan/moon', ['liubei', 'Then I am the seventh. ...Go slowly, sir. Tell nobody that you were here. I am going to grow cabbages.', grave])] },
            { label: 'Swear it, and write nothing', zh: '默', set: 'girdle_sworn', counsel: ['jianyong', 'A list of names is a thing that turns up in a drawer, Xuande. I have found a good many things in drawers.'],
              effects: [{ loyalty: ['jianyong', 6] }, { rep: { virtue: -1 } }, { annal: 'The Emperor sent out a letter written in his own blood, in the lining of a belt. Liu Bei swore to it, and would not put down his name.' }],
              actions: [talk('caiyuan/moon',
                ['liubei', 'I will do it. I will not write it down. ...He is going to find that, sir. You know that he is.', grave],
                ['dongcheng', 'Then he will find six of us, and wonder who the seventh was.', grief])] },
          ] },
      ],
    },
    {
      id: 'plum', trigger: 'week', when: { since: { hunt_over: 1 } },
      actions: [
        flag('plum_over'),
        talk('caiyuan/garden',
          n('Liu Bei grows vegetables. He carries the water himself. His brothers think that he has gone soft, and he lets them think it.'),
          ['zhangfei', 'The whole empire\'s on fire, and you\'re tying up BEANS!'],
          ['liubei', 'They fall over if one does not.', wry],
          ['xuchu', 'The Chancellor wants you. Now.']),
        talk('xuchang/garden',
          ['caocao', 'You have been up to great things at home, Xuande!'],
          n('Liu Bei goes the colour of clay.'),
          ['caocao', 'Vegetables! They are not at all easy. ...The plums are green on the branch, and I have had some wine warmed. Sit down.', wry]),
        talk('xuchang/storm',
          n('Clouds are coming up over the wall. One of them hangs down like the tail of a dragon, and they both look at it.'),
          ['caocao', 'A dragon goes up to heaven, or it hides at the bottom of a pond. You have travelled, Xuande. Who are the heroes of our time?'],
          ['liubei', 'Yuan Shu, in the south. He has men, and grain.'],
          ['caocao', 'Dry bones. I shall have him whenever I like.'],
          ['liubei', 'Yuan Shao, then. He has four provinces.'],
          ['caocao', 'He looks bold, and he is timid. He loves plans, and never picks one. Next.'],
          ['liubei', 'Liu Biao? Sun Ce?'],
          ['caocao', 'A reputation. And a boy with his father\'s name.'],
          ['liubei', 'Then I am afraid that I do not know of any.'],
          ['caocao', 'There are only two heroes under heaven today, Xuande. You, and Cao Cao.', grave],
          n('He points across the table with his cup, and then at himself.'),
          n('Liu Bei\'s chopsticks are on the floor. In the same moment the whole sky breaks open over the pavilion.')),
        { do: 'choice', id: 'plum', kind: 'decision', place: 'xuchang',
          prompt: 'Cao Cao has looked straight through him. The chopsticks are on the floor, and Cao Cao is looking at them. It thunders again.',
          options: [
            { label: 'Be afraid of the thunder', zh: '雷', set: 'plum_thunder', history: true, counsel: ['sunqian', 'A brave man is watched, my lord, and a frightened one is forgotten. It is only a small lie, and it is raining.'],
              effects: [{ remember: 'plum_thunder' }, { deed: ['liubei', 'Dropped his chopsticks, and blamed the thunder.'] }, { annal: 'Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei dropped his chopsticks, and it thundered, and he blamed the thunder.' }],
              actions: [
                talk('xuchang/storm',
                  ['liubei', 'I beg your pardon. It is the noise. I have never been able to bear it.', grave],
                  ['caocao', 'A grown man, afraid of thunder?', wry],
                  n('He laughs, and fills the cup again. He is not looking any more. Then two men come in at the gate, very fast, with swords, and stop.'),
                  ['caocao', 'And what do you two want?'],
                  ['guanyu', 'We heard that there was wine, my lord. We have come to do a sword dance.'],
                  ['caocao', 'It is not that sort of dinner. Give them something to drink. ...Not him. He looks as if he has had some.', wry]),
                toast('Cao Cao has stopped watching the garden. He will lend more than he should.'),
              ] },
            { label: 'Pick them up, and look at him', zh: '對', set: 'plum_met', counsel: ['zhangfei', 'Look him in the eye, big brother! He said it himself! TWO!'],
              effects: [{ rep: { dread: 4 } }, { loyalty: ['zhangfei', 5] }, { annal: 'Cao Cao told Liu Bei that there were two heroes in the world. Liu Bei picked up his chopsticks, and did not say that it was not so.' }],
              actions: [
                talk('xuchang/storm',
                  ['liubei', 'Then there is one too many at this table, Lord Cao.', grave],
                  ['caocao', 'Yes. I have been thinking so all afternoon. ...Eat your plums.', grave],
                  n('They finish the wine. It rains. It is the best conversation that either of them has had for years, and neither ever forgets it.')),
                { do: 'level', officer: 'liubei', add: 2 },
                toast('Two levels for Liu Bei. From now on there are men in the lane outside the garden, day and night.'),
              ] },
          ] },
      ],
    },
    { id: 'leave_easy', trigger: 'week', when: { since: { plum_over: 2 }, flag: 'plum_thunder', notFlag: 'xu_back' }, actions: [rally(['xiaopei', 'xiapi'], 0.2), { do: 'supply', gold: 80, food: 80 }] },
    {
      id: 'leave', trigger: 'week', when: { since: { plum_over: 1 }, serves: { zhangfei: 'player' } },
      actions: [
        talk('xuchang',
          n('Yuan Shu has been Emperor for two years, and it did not agree with him. He is going north, to give his brother the Seal. He must pass Xu.'),
          ['liubei', 'Lend me an army, my lord. I know that road. I will stop him on it.'],
          ['caocao', 'Take fifty thousand.']),
        talk('caiyuan/moon',
          n('He has his armour on that night. He does not stop to lock the garden gate.'),
          ['guanyu', 'Why such a hurry, brother?'],
          ['liubei', 'I have been a bird in a cage, and a fish in a net. That was the door. I saw it move.', grave]),
        talk('xuchang',
          ['guojia', 'You have given Liu Bei what? My lord, one does not put a dragon back in the sea because it asks nicely!', angry],
          ['caocao', 'Xu Chu! Five hundred horse! Fetch him back!']),
        talk('xiaopei',
          ['xuchu', 'The Chancellor says come back.'],
          ['liubei', 'A general in the field may refuse even the Emperor. I had my orders from the Chancellor\'s own mouth. Tell him that I am obeying them.'],
          n('Xu Chu thinks about it. Nobody had told him what to do if the man said no.'),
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
        note: 'Ji Ling is bringing Yuan Shu\'s baggage up the road. There is no halberd at the gate this time.' }],
    },
    {
      id: 'ji_won', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight', winner: 'zhangfei' },
      actions: [
        ...gone(['jiling'], 'dead'),
        fx({ deed: ['zhangfei', 'Met Ji Ling on the road to Xu, and there was no arrow to stop it.'] }, { annal: 'Zhang Fei killed Ji Ling on the Xu road. He had been waiting to do it for three years.' }),
      ],
    },
    {
      id: 'ji_lost', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight', winner: 'jiling' },
      actions: [
        { do: 'losses', officers: ['zhangfei', 'guanyu'], troops: 0.8 },
        ...gone(['jiling']),
        fx({ annal: 'Ji Ling fought like a man with nothing behind him, and there was nothing behind him. Guan Yu turned him back in the end.' }),
      ],
    },
    {
      id: 'ji_done', trigger: 'battle_end', when: { ...JI, flag: 'ji_fight' },
      actions: [
        unflag('ji_fight'),
        flag('leave_over'),
        ...gone(['yuanshu'], 'dead'),
        tell('Yuan Shu turns back. There are thirty sacks of bran left, and it is the middle of summer. He asks for a little water with honey in it.',
          'There is no honey. He sits down on the edge of a bed with no mat on it, and says his own name. That is the end of the Emperor of Zhong.'),
        rel('wei', 'hostile'),
        goal('Take back Xiapi, and hold it.'),
        { do: 'choice', id: 'chezhou', kind: 'decision', place: 'xiaopei',
          prompt: 'Che Zhou holds Xiapi, with orders to meet Liu Bei at the gate with flowers, and archers. How does Liu Bei go home?',
          options: [
            { label: 'At night, as Zhang Liao', zh: '夜', set: 'che_night', history: true, counsel: ['guanyu', 'Cao Cao\'s banners, at the third watch, and a voice to call out "Zhang Liao". Leave the man himself to me.'],
              effects: [{ annal: 'A voice in the dark told Che Zhou that it was Zhang Liao. He said to come back when it was light. Then he opened the gate.' }],
              actions: [
                talk('xiapi/moon',
                  n('It is the third watch, and very dark. There are a great many men outside the gate, and all the banners say Cao.'),
                  ['chezhou', 'Who is it?'],
                  ['sunqian', 'Zhang Wenyuan! From the Chancellor!'],
                  ['chezhou', 'Come back when it is light!'],
                  ['sunqian', 'And if Liu Bei hears of it before then? Open up!'],
                  n('He would be blamed if he did not. He comes out with a thousand men, over the bridge, to see. The torches show him a beard.'),
                  ['guanyu', 'Which of you was going to meet my brother at the gate?', angry]),
                flag('che_fight'),
                CHE_FIGHT,
              ] },
            { label: 'At noon, on foot', zh: '明', set: 'che_noon', counsel: ['jianyong', 'They have had four governors here in five years, Xuande. They liked one. Let them see who it is.'],
              effects: [{ rep: { virtue: 4 } }, { annal: 'Liu Bei walked up to the gate of Xiapi at noon, with no helmet on. Che Zhou told his archers to shoot. They were men of Xu.' }],
              actions: [
                talk('xiapi',
                  ['chezhou', 'Shoot! What are you waiting for? That is him! Shoot!', angry],
                  ['farmer', 'That is the governor, sir.'],
                  ['chezhou', 'I am the governor!', angry],
                  ['farmer', 'Yes, sir. That is the other one.', wry],
                  n('Somebody has opened the gate. Che Zhou goes out by the west one, with all of his own men, and as much of the granary as he can carry.')),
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
        note: 'If Che Zhou gets back over his bridge, there will have to be a siege.' }],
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
          ['chendeng', 'Welcome home, my lord. I have kept the accounts. I served two of them, and I did not enjoy either.'],
          ['mifuren', 'Shall I unpack?'],
          ['liubei', 'Some of it.', grave],
          ['liubei', 'He will come himself, Yunchang. We have taken his town, and his army, and his governor.', grave],
          ['zhangfei', 'Good!']),
        fx({ annal: 'Liu Bei was master of Xu for the second time. Cao Cao\'s army was very surprised to find itself his.' }),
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
          n('Cao Cao is busy with Yuan Shao. He sends Liu Dai and Wang Zhong, with his own banner, and an empty carriage to go under it.'),
          ['zhangfei', 'Let me go! I\'ve had an idea!'],
          ['guanyu', 'You have?', wry],
          n('Liu Dai will not come out. Zhang Fei shouts at him for three days. Then he gives up, and gets drunk. One can hear it from a long way off.'),
          n('He has a man tied up, to be flogged in the morning. In the night somebody leaves the knot loose. The man runs straight to Liu Dai.')),
        talk('juancheng/nightcamp',
          ['liudai', 'He is coming tonight? By the front gate? Drunk? ...Empty the tents. We shall be outside, waiting for him.', wry],
          ['wangzhong', 'After you, General.']),
        talk('xiaopei/nightcamp',
          n('There is nothing in Zhang Fei\'s jar but water. There has been nothing else in it since Xuyi.'),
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
        note: 'They are all facing the front gate. You are not at the front gate.' }],
    },
    {
      id: 'drunk_won', trigger: 'battle_end', when: { ...DRUNK, flag: 'drunk_fight', winnerSide: 'player' },
      actions: [
        ...gone(['liudai', 'wangzhong']),
        talk('xiaopei',
          ['guanyu', 'I have Wang Zhong here. I heard shouting, and went to see. ...Is that Liu Dai? Alive?'],
          ['zhangfei', 'Not a dent in him! And you two always say I break things!'],
          ['liubei', 'You thought of that? By yourself?'],
          ['zhangfei', 'I thought: what would I believe about me?', wry],
          ['liubei', 'Yide, who hits things, has used his head! Now I need never worry again. ...Give them both dinner, and send them home.', grave]),
        fx({ loyalty: ['zhangfei', 5] }, { deed: ['zhangfei', 'Took Liu Dai alive, with a jar of water and a loose knot.'] }, { annal: 'Zhang Fei took Liu Dai alive, by pretending to be drunk. It was the cleverest thing that he had ever done, and he told everyone.' }),
      ],
    },
    {
      id: 'drunk_lost', trigger: 'battle_end', when: { ...DRUNK, flag: 'drunk_fight', winnerSide: 'enemy' },
      actions: [
        fx({ annal: 'Zhang Fei pretended to be drunk, and Liu Dai believed it. There were simply more of them than he had thought.' }),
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
        tell('200. A servant with a grudge has told Cao Cao about a belt. Dong Cheng is dead, and four of the others, with everyone in their houses.'),
      ],
    },
    { id: 'host_signed', trigger: 'week', when: { since: { liudai_over: 2 }, flag: 'girdle_signed' },
      actions: [talk('xuchang',
        n('There are seven names on the letter. Cao Cao reads the last one twice.'),
        ['caocao', 'He was tying up beans, Fengxiao. He had it in his sleeve, and he was tying up beans.', grave])] },
    { id: 'host_sworn', trigger: 'week', when: { since: { liudai_over: 2 }, flag: 'girdle_sworn' },
      actions: [talk('xuchang',
        n('There are six names on the letter. Cao Cao turns it over, and holds it up to the lamp.'),
        ['caocao', 'There ought to be a seventh. I can see where he was sitting.', grave])] },
    {
      id: 'host_comes', trigger: 'week', when: { since: { liudai_over: 2 } },
      actions: [
        talk('xuchang',
          ['caocao', 'If I go east, will Yuan Shao not come down on my back?'],
          ['guojia', 'He will call a meeting about it, my lord. Go now, before Liu Bei has had time to be good at anything.']),
        talk('xiaopei',
          ['sunqian', 'Yuan Shao is not coming, my lord. His youngest boy is ill. He was crying when I got there.', grave],
          ['liubei', 'He has seven hundred thousand men, and Xuchang is empty.', grief],
          ['sunqian', 'He said that he had no heart for it. He said that if things should go badly, you must feel free to visit.', grave],
          n('Guan Yu goes down to hold Xiapi, and takes the two ladies with him. Liu Bei watches them as far as the bend in the road.')),
        ...owns(['xiaopei'], 'shu'),
        move(['liubei', 'zhangfei', 'jianyong', 'sunqian'], 'xiaopei'),
        move(['guanyu', 'mizhu', 'mifang', 'chendeng'], 'xiapi'),
        ...joins(['xiahoudun', 'zhangliao', 'yujin'], 'wei', 'juancheng', 1),
        { do: 'choice', id: 'host', kind: 'decision', place: 'xiaopei',
          prompt: 'Cao Cao is a day away, with two hundred thousand men who have marched all night. Xiaopei cannot be held. What does Liu Bei do?',
          options: [
            { label: 'Raid his camp tonight', zh: '劫', set: 'host_raid', history: true, counsel: ['zhangfei', 'They\'ve marched for two days! They\'ll be asleep on their feet! It worked on Liu Dai, didn\'t it?'],
              effects: [{ annal: 'Cao Cao\'s army had marched for two days. Zhang Fei said that it would be asleep, and Liu Bei thought so too.' }],
              actions: [
                { do: 'losses', officers: ['xiahoudun', 'zhangliao', 'yujin'], troops: 0.8 },
                toast('It is true that they are tired: a fifth of Cao Cao\'s van has not come up.'),
              ] },
            { label: 'Get the people out first', zh: '民', set: 'host_people', counsel: ['jianyong', 'The carts can be over the hill by morning, Xuande, if somebody stands in the road until then. I see that you have your boots on.'],
              effects: [{ rep: { virtue: 5 } }, { annal: 'With Cao Cao a day away, Liu Bei sent the people of Xiaopei over the hill in carts, and stood in the road behind them.' }],
              actions: [
                rally('xiaopei', 0.35),
                talk('xiaopei',
                  ['farmer', 'You will be coming along behind us, sir?'],
                  ['liubei', 'In a little while. Mind that wheel.', grave]),
                toast('Some of the young men do not go with the carts: fresh ranks at Xiaopei.'),
              ] },
          ] },
        goal('Cao Cao has come himself. Get Liu Bei out of Xiaopei alive.'),
      ],
    },
    { id: 'dash_raid', trigger: 'week', when: { since: { host_over: 1 }, flag: 'host_raid', serves: { zhangfei: 'player' } },
      actions: [talk('juancheng/moon',
        n('It is a night with a moon in it. The camp is quite quiet. There is nobody in the first row of tents, or in the second.'),
        ['zhangfei', 'Big brother? ...This is what I did to Liu Dai.', grave])] },
    { id: 'dash_road', trigger: 'week', when: { since: { host_over: 1 }, flag: 'host_people', serves: { zhangfei: 'player' } },
      actions: [talk('xiaopei/moon',
        n('The last cart is over the hill. There is one lamp on it, and Liu Bei watches the lamp go down the other side.'),
        ['zhangfei', 'Can we go now, big brother?', grave])] },
    {
      id: 'dash', trigger: 'week', when: { since: { host_over: 1 }, serves: { zhangfei: 'player' } },
      actions: [
        talk('juancheng/burning',
          n('Then there are torches on all eight sides, and somebody shouting a name behind every one of them.'),
          ['xiahoudun', 'Liu Bei! You have something of ours! There are fifty thousand of it!', angry],
          n('Somewhere on the left Zhang Fei is shouting. Then he is shouting further off. Then it is hard to tell.')),
        ...joins(['xiahoudun', 'zhangliao', 'xuchu', 'yujin'], 'wei', 'juancheng', 0.95),
        { do: 'losses', officers: ['liubei', 'zhangfei'], troops: 0.8, hp: 0.65 },
        flag('dash_fight'),
        DASH_FIGHT,
      ],
    },
    again('dash_again', 'dash_fight', DASH_FIGHT),
    {
      id: 'dash_battle', trigger: 'battle_start', once: false, when: { ...DASH, flag: 'dash_fight' },
      actions: [{ do: 'battle', endure: 90, hunt: true, hero: MAN, foePower: 1.3, time: 'night', place: 'camp', weather: 'embers', loseFate: 'fled', title: 'Torches on Eight Sides', titleZh: '八面火光', music: 'battle',
        held: { gen: 0.5, zh: '匹馬北走', en: 'ONE HORSE, GOING NORTH', zh1: '走', done: 'He is through', line: 'There is a gap on the north side, and Liu Bei is in it. He looks back once. There is nobody behind him.', log: 'Liu Bei broke out of the ring of torches.',
          msg: '<b>It cannot be won.</b> Keep Liu Bei alive until there is a gap in the torches.' } }],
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
          n('They are driven back inside, and drop the bar across the gate. It is Zhang Fei who carries him in.'),
          ['zhangfei', 'There\'s a thin place on the north side. I saw it. When you can stand up, big brother, we\'ll go again.', grave]),
        rally('xiaopei', 0.3),
        { do: 'toast', text: 'One more chance. If Liu Bei is stopped again, he is taken.' },
      ],
    },
    {
      id: 'dash_end', trigger: 'battle_end', when: { ...DASH, escaped: false, flag: 'dash_tried' },
      actions: [
        unflag('dash_fight'),
        { do: 'end', result: 'defeat', text: 'They take him at the north side, in the thin place, with one brother in front of him. Cao Cao comes down to the gate himself, and has the ropes taken off, and pours him a cup of wine.' },
      ],
    },

    // ───────── by the lamp ─────────
    {
      id: 'night_box', trigger: 'week', when: { flag: 'xu_held', notFlag: 'wolf_in' },
      actions: [
        { do: 'nighttalk', city: 'xiapi', pair: ['liubei', 'jianyong'], title: 'The Box', effects: [{ loyalty: ['jianyong', 5] }], lines: [
          ['jianyong', 'You are looking at it again.'],
          ['liubei', 'There are a million people in this box, Xianhe. I used to be able to carry everything that I owned in two baskets.', grave],
          ['jianyong', 'I remember the baskets. You undercharged.', wry],
          ['liubei', 'What if I am not good at it?'],
          ['jianyong', 'Then they will have had a bad governor who minded. They have not tried one of those.', grave],
        ] },
      ],
    },
    {
      id: 'night_landlord', trigger: 'week', when: { flag: 'wolf_in', notFlag: 'south_war' },
      actions: [
        { do: 'nighttalk', city: 'xiapi', pair: ['guanyu', 'zhangfei'], title: 'Three Surnames', effects: [{ loyalty: ['zhangfei', 4] }], lines: [
          ['zhangfei', 'First he was a Lu. Then he was Ding Yuan\'s son, and killed him. Then he was Dong Zhuo\'s, and killed him. I only counted, second brother!'],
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
          ['liubei', 'What is in the jar, Yide?'],
          ['zhangfei', 'Water.'],
          ['liubei', '...It is water.'],
          ['zhangfei', 'If I sit without a jar they all ask me what the matter is.', grief],
          ['liubei', 'Is there another cup?', grave],
        ] },
      ],
    },
    {
      id: 'night_lamp', trigger: 'week', when: { flag: 'xu_back', notFlag: 'host_over' },
      actions: [
        { do: 'nighttalk', pair: ['liubei', 'guanyu'], title: 'If It Goes Badly', effects: [{ loyalty: ['guanyu', 5] }], lines: [
          ['liubei', 'If it goes badly, somebody must stay with the ladies.'],
          ['guanyu', 'It will not be Yide.'],
          ['liubei', 'No. ...It is the worst post there is, Yunchang. You would not be able to come and look for us.', grave],
          ['guanyu', 'Then I shall wait until I hear where you are. And then I shall come, if it is a thousand li.', grave],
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
        zhangfei: { duelStart: ['So the loud one is you. I like to work in the quiet.'] },
        guanyu: { duelStart: ['They say that no man lasts three rounds with you. Count them.'] },
      },
    },
    chezhou: {
      style: 'steady',
      start: ['I am the governor of Xu! Who are you people?'],
      musou: ['Archers! Never mind who it is! Shoot!'],
      vs: { guanyu: { duelStart: ['That beard! Nobody told me that it would be HIM!'] } },
    },
    liudai: {
      style: 'proud',
      start: ['The Chancellor is here in person! In the carriage! No, you may not see him!'],
      musou: ['Can you not read? The flag says CAO!'],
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
