// Chronicle, Wu path, Chapter 5: "Red Cliffs" (208-210 AD).
// The same winter as wei_06_chibi, from the other bank. Cao Cao writes to say that he would like to hunt in Wu.
// Sun Quan cuts a corner off his desk, Zhou Yu lays one trick on another (a letter, a beating, a chain), Zhuge Liang
// borrows some arrows and a wind, and the fleet of the north burns. After that nothing goes right. Zhao Yun is
// standing on the wall of Nan Commandery, Liu Bei marries the bait, and Zhou Yu, who has been told not to get angry,
// dies of it at Baqiu.
//
// Made to play well:
//  - The hall argues for two weeks before the war begins (roads `war_on`): time to levy and drill.
//  - Before the fire Wu clears the south bank (Baqiu, Gong'an). Wulin itself cannot be reached until the wind turns
//    (road lock `fire`), and what each trick did is in the numbers of that night (FIRE_KEEP).
//  - After the fire Wu takes Huarong and Yiling, which shuts Cao Ren up in Nan Commandery (Jiangling). Its gates
//    never open to the player (lock `never`): the story ends that siege.
//  - The scene of the straw boats, the chains, and Huang Gai's letter agree with wei_06; the order is the novel's.
//
// Flags: war_on · clash_over · guest_over · boats_over · beat_over (ruse_deep | ruse_light) · kan_over · chained ·
// altar_up · fire · fire_over · yiling_road · pledge · yiling_over (yiling_fight, yiling_done) · nan_siege · nan_over · jing_over · wed_over · lady_over ·
// zhou_home (won).
import { CAST, TREASURE, who } from '../cast.js';

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const WU = { armor: '#a8322a', trim: '#e8c060', cloth: '#5a1a14', plume: '#ff9a8a' };

// 1. The first clash: Gan Ning's bells against the admirals of Jing.
const CLASH_FIGHT = { do: 'fight', att: 'ganning', def: 'caimao', road: ['chibi', 'wulin'], sup: { ganning: ['handang', 'zhoutai'], caimao: ['yujin', 'xuhuang'] } };
// 2. The east wind: Huang Gai and twenty boats, and everybody behind him.
const FIRE_FIGHT = { do: 'fight', att: 'huanggai', def: 'caocao', road: ['chibi', 'wulin'], sup: { huanggai: ['zhouyu', 'ganning'], caocao: ['zhangliao', 'xuchu'] } };
// 3. Gan Ning gets into Yiling, and cannot get out again.
const YILING_FIGHT = { do: 'fight', att: 'caochun', def: 'ganning', road: ['jiangling', 'yiling'], sup: { caochun: ['niujin', 'caohong'], ganning: ['dingfeng'] } };
// 4. Before Nan Commandery: Cao Ren comes out for a funeral, or for a fight.
const NAN_FIGHT = { do: 'fight', att: 'caoren', def: 'zhouyu', road: ['jiangling', 'huarong'], sup: { caoren: ['caohong', 'niujin'], zhouyu: ['lumeng', 'taishici'] } };
// 5. The landing: Zhou Yu goes after the bride himself.
const LADY_FIGHT = { do: 'fight', att: 'zhouyu', def: 'guanyu', road: ['baqiu', 'gongan'], sup: { zhouyu: ['xusheng', 'dingfeng'], guanyu: ['huangzhong', 'weiyan'] } };

// The night of the fire: the share of their men Cao Cao's fleet has left when the two sides meet.
const FIRE_KEEP = { deep: 0.5, light: 0.68, baqiu: 0.88 }; // (baqiu: Jiang Qin comes up the river behind them)

const FIREWOOD = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.25, secs: 25, zh: '老當益壯', en: 'THE LAST LOAD', line: 'I used to sell firewood, Chancellor! Here is the last load, and there is no charge!' };
const LATE = { at: 0.5, heal: 0.2, atk: 1.3, def: 1.2, secs: 25, zh: '周郎未死', en: 'NOT DEAD YET', line: 'You came for my funeral, gentlemen! Zhou Yu is not dead yet!' };
const BELLS = { at: 0.45, heal: 0.2, atk: 1.3, def: 1.2, secs: 25, zh: '錦帆鈴響', en: 'HEAR THE BELLS', line: 'Hear that? That is me! You will be hearing it all night!' };

export default {
  id: 'wu_05_chibi',
  path: 'wu',
  chapter: 5,
  title: 'Red Cliffs',
  zh: '赤壁之戰',
  year: 208,
  season: 'Autumn',
  player: 'wu',
  act: { n: 3, zh: '赤壁烈火', en: 'Fire on the River' },
  // the novel's own couplet, chapter 46
  couplet: { zh: '用奇謀孔明借箭　獻密計黃蓋受刑', en: 'By a strange plan, Zhuge Liang borrows arrows. For a secret one, Huang Gai takes the rod.' },
  blurb: "Cao Cao is coming down the river with eight hundred thousand men, and half of Sun Quan's court wants to surrender. Zhou Yu means to burn the enemy's fleet. All he needs is the right wind.",
  region: { lon: [110.2, 117.0], lat: [27.9, 32.0] },
  camera: { city: 'chaisang', distance: 62 },
  resources: { gold: 160, food: 700 },
  castleScale: 0.78,
  ending: { victory: { zh: '曲終人去', city: 'baqiu' }, defeat: { zh: '吳宮花落', city: 'chaisang' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Quan', title: "Sun Quan's Wu", zh: '吳', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'chaisang', ai: 'player' },
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'jiangling', ai: 'normal', aggression: 0.55, graceWeeks: 5, maxPlans: 2, maxAttackers: 2 },
    shu: { id: 'shu', name: 'Liu Bei', title: "Liu Bei's Shu", zh: '蜀', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: false, capital: 'jiangxia', ai: 'passive' },
  },
  relations: [['wu', 'shu', 'ally']],

  // The river comes down from the gorges past Yiling and Nan Commandery, turns at Baqiu by the lake, runs north-east
  // between Wulin and Red Cliffs to Xiakou, and then south-east to Chaisang.
  cities: [
    { id: 'chaisang', name: 'Chaisang', zh: '柴桑', lon: 116.35, lat: 29.7, size: 2, kind: 'city', role: 'metro', owner: 'wu', fort: 3 },
    { id: 'yuzhang', name: 'Yuzhang', zh: '豫章', lon: 115.6, lat: 28.4, size: 2, kind: 'city', role: 'granary', owner: 'wu', fort: 2 },
    { id: 'sanjiang', name: 'Sanjiang', zh: '三江口', lon: 115.2, lat: 29.65, size: 2, kind: 'city', role: 'market', owner: 'wu', fort: 2 },
    { id: 'chibi', name: 'Red Cliffs', zh: '赤壁', lon: 114.2, lat: 29.52, size: 1, kind: 'camp', role: 'port', owner: 'wu', fort: 3 },
    { id: 'jiangxia', name: 'Jiangxia', zh: '江夏', lon: 114.4, lat: 30.6, size: 2, kind: 'city', role: 'city', owner: 'shu', fort: 3 },
    { id: 'baqiu', name: 'Baqiu', zh: '巴丘', lon: 113.35, lat: 29.35, size: 1, kind: 'camp', role: 'port', owner: 'wei', fort: 3 },
    { id: 'gongan', name: 'Gong\'an', zh: '公安', lon: 111.8, lat: 29.35, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 3 },
    { id: 'wulin', name: 'Wulin', zh: '烏林', lon: 113.4, lat: 30.2, size: 2, kind: 'camp', role: 'port', owner: 'wei', fort: 3 },
    { id: 'huarong', name: 'Huarong', zh: '華容', lon: 112.7, lat: 30.95, size: 1, kind: 'gate', role: 'gate', owner: 'wei', fort: 3 },
    { id: 'jiangling', name: 'Nan Commandery', zh: '南郡', lon: 111.95, lat: 30.3, size: 3, kind: 'city', role: 'granary', owner: 'wei', fort: 5 },
    { id: 'yiling', name: 'Yiling', zh: '夷陵', lon: 110.85, lat: 31.05, size: 1, kind: 'city', role: 'gate', owner: 'wei', fort: 3 },
    { id: 'dangyang', name: 'Dangyang', zh: '當陽', lon: 111.8, lat: 31.4, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 2 },
  ],
  roads: [
    ['yuzhang', 'chaisang'], ['chaisang', 'sanjiang'], ['sanjiang', 'chibi'], ['sanjiang', 'jiangxia'],
    ['chibi', 'baqiu', { lock: 'war_on' }], ['baqiu', 'gongan'], ['gongan', 'yiling', { lock: 'yiling_road' }],
    ['chibi', 'wulin', { lock: 'fire' }], ['wulin', 'huarong', { lock: 'fire', by: 'wei' }],
    ['huarong', 'dangyang'], ['dangyang', 'yiling', { lock: 'yiling_road', by: 'wei' }],
    // Nan Commandery's own roads: Cao Ren comes and goes by them, and nobody gets in
    ['wulin', 'jiangling', { lock: 'never', by: 'wei' }], ['huarong', 'jiangling', { lock: 'never', by: 'wei' }],
    ['gongan', 'jiangling', { lock: 'never', by: 'wei' }], ['yiling', 'jiangling', { lock: 'never', by: 'wei' }],
  ],

  officers: [
    // Wu. (elusive: the story needs these; the rest may be taken, and may be got back)
    { id: 'sunquan', faction: 'wu', city: 'chaisang', lv: 16, elusive: true, items: ['gudingdao'] },
    { ...CAST.zhangzhao, faction: 'wu', city: 'chaisang', lv: 12, hold: true, elusive: true },
    { ...CAST.zhugejin, faction: 'wu', city: 'yuzhang', lv: 13, elusive: true },
    { id: 'sunshangxiang', faction: 'wu', city: 'chaisang', lv: 15, elusive: true },
    { id: 'zhoutai', faction: 'wu', city: 'chaisang', lv: 17, elusive: true },
    // (these four are in the southern hills, watching the hillmen, until the fire: `rear`)
    { ...CAST.jiangqin, faction: null, status: 'reserve', city: 'yuzhang', lv: 16 },
    { ...CAST.dongxi, faction: null, status: 'reserve', city: 'yuzhang', lv: 16 },
    { ...CAST.chenwu, faction: null, status: 'reserve', city: 'yuzhang', lv: 15 },
    { ...CAST.panzhang, faction: null, status: 'reserve', city: 'yuzhang', lv: 14 },
    { id: 'zhouyu', faction: 'wu', city: 'sanjiang', lv: 19, elusive: true },
    { id: 'lusu', faction: 'wu', city: 'sanjiang', lv: 15, elusive: true, name: 'Lu Su', zh: '魯肅', war: 42, lead: 76, int: 88, troops: ['archer', 'shield'], special: { name: 'Alliance on the River', zh: '聯劉抗曹', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'scholar', hair: '#1a1410', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Others may kneel to Cao Cao and keep their posts. My lord cannot.' },
    { id: 'lumeng', faction: 'wu', city: 'sanjiang', lv: 17, elusive: true },
    { ...CAST.lingtong, faction: 'wu', city: 'sanjiang', lv: 16, elusive: true },
    { ...CAST.xusheng, faction: 'wu', city: 'sanjiang', lv: 15, elusive: true },
    { ...CAST.dingfeng, faction: 'wu', city: 'sanjiang', lv: 15, elusive: true },
    { ...CAST.chengpu, faction: 'wu', city: 'chibi', lv: 17, elusive: true },
    { id: 'huanggai', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { ...CAST.handang, faction: 'wu', city: 'chibi', lv: 16, elusive: true },
    { id: 'ganning', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'taishici', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'xiaoqiao', faction: null, status: 'reserve', city: 'chaisang', lv: 12 }, // (she only speaks, and plays)

    // Liu Bei's people, who will do very well out of this
    { id: 'liubei', faction: 'shu', city: 'jiangxia', lv: 18, hold: true, elusive: true },
    { id: 'zhugeliang', faction: 'shu', city: 'jiangxia', lv: 19, hold: true, elusive: true },
    { id: 'guanyu', faction: 'shu', city: 'jiangxia', lv: 20, hold: true, elusive: true, items: ['greendragon'] },
    { id: 'zhangfei', faction: 'shu', city: 'jiangxia', lv: 20, hold: true, elusive: true },
    { id: 'zhaoyun', faction: 'shu', city: 'jiangxia', lv: 20, hold: true, elusive: true },
    { id: 'huangzhong', faction: null, status: 'reserve', city: 'jiangxia', lv: 18, elusive: true }, // (they come over to him from Changsha: `lady`)
    { id: 'weiyan', faction: null, status: 'reserve', city: 'jiangxia', lv: 17, elusive: true },
    { id: 'pangtong', faction: null, status: 'reserve', city: 'sanjiang', lv: 17 },

    // Cao Cao and the fleet at Wulin
    { id: 'caocao', faction: 'wei', city: 'wulin', lv: 19, hold: true, elusive: true, items: ['yitian'] },
    { id: 'caimao', faction: 'wei', city: 'wulin', lv: 15, hold: true, elusive: true },
    { id: 'zhangliao', faction: 'wei', city: 'wulin', lv: 19, hold: true, elusive: true },
    { id: 'xuchu', faction: 'wei', city: 'wulin', lv: 19, hold: true, elusive: true },
    { id: 'xuhuang', faction: 'wei', city: 'wulin', lv: 17, hold: true, elusive: true },
    { id: 'yujin', faction: 'wei', city: 'wulin', lv: 17, hold: true, elusive: true, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    // the vanguard on the south bank
    { id: 'lidian', faction: 'wei', city: 'baqiu', lv: 15, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: "Scholar's Ambush", zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I sense an ambush. Proceed with care.' },
    { id: 'jiaochu', faction: 'wei', city: 'baqiu', lv: 14, name: 'Jiao Chu', zh: '焦觸', war: 70, lead: 60, int: 34, troops: ['sword', 'archer'], special: { name: 'Twenty Small Boats', zh: '小舟搦戰', kind: 'dash', power: 0.85 }, look: { body: 'male', skin: '#cf9a6e', ...WEI, helm: 'bandana', hair: '#1a1410', beard: 'full', weapon: 'sword', mount: 'none', horse: '#5a4a3a', cape: false }, quote: 'I am from the north too, and I can row. Give me twenty boats and I will show you.' },
    { id: 'yuejin', faction: 'wei', city: 'gongan', lv: 16 },
    { id: 'xiahouyuan', faction: 'wei', city: 'gongan', lv: 17 },
    { id: 'wenpin', faction: 'wei', city: 'dangyang', lv: 16 },
    { id: 'xiahoudun', faction: 'wei', city: 'dangyang', lv: 18, elusive: true, hold: true }, // the road to Xiangyang: men come down it while he holds it (`north`)
    // Nan Commandery, and Yiling up the river
    { id: 'caoren', faction: 'wei', city: 'jiangling', lv: 18, elusive: true, hold: true },
    { id: 'caochun', faction: 'wei', city: 'jiangling', lv: 16, elusive: true, name: 'Cao Chun', zh: '曹純', war: 76, lead: 82, int: 64, troops: ['cavalry', 'spear'], special: { name: 'Tiger and Leopard Riders', zh: '虎豹騎', kind: 'stampede', power: 1.05 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#2a1e14', cape: true }, quote: 'The Tiger and Leopard Riders do not ask how far. They ask how fast.' },
    { id: 'niujin', faction: 'wei', city: 'jiangling', lv: 16, elusive: true, name: 'Niu Jin', zh: '牛金', war: 80, lead: 66, int: 40, troops: ['cavalry', 'spear'], special: { name: 'Three Hundred Out of the Gate', zh: '三百陷陣', kind: 'pierce', power: 1.0 }, look: { body: 'heavy', skin: '#d9a77f', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Open the gate. I shall not be gone long.' },
    { id: 'caohong', faction: 'wei', city: 'yiling', lv: 16, elusive: true, hold: true, name: 'Cao Hong', zh: '曹洪', war: 78, lead: 72, int: 42, troops: ['cavalry', 'shield'], special: { name: 'Loyal Steed', zh: '獻馬救主', kind: 'stampede', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: false }, quote: 'The realm can do without Cao Hong, but not without you, my lord!' },
  ],
  npcs: [who('wuguotai', 'wu'), who('qiaoguolao', 'wu'),
    { id: 'jianggan', name: 'Jiang Gan', zh: '蔣幹', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } }],

  items: [TREASURE.gudingdao, 'greendragon', 'yitian', 'mengde', 'wineofvalor'],
  treasury: [],

  objectives: {
    text: 'Burn Cao Cao\'s fleet when the wind turns. Then take Huarong and Yiling, and shut Cao Ren up in Nan Commandery.',
    win: [
      { type: 'flag', flag: 'nan_siege', towns: ['huarong', 'yiling'], text: 'After the fire, take Huarong and Yiling, and shut Cao Ren up in Nan Commandery' },
      { type: 'flag', flag: 'zhou_home', text: 'Settle with Liu Bei who is to keep Jing' },
    ],
    lose: [
      { type: 'lose_city', city: 'chaisang', text: 'Chaisang has fallen. Sun Quan is given a title, one carriage, and one horse, exactly as Lu Su said he would be.' },
      { type: 'deadline', week: 24, unless: 'nan_siege', text: 'Spring, and Cao Ren still walks the walls of Nan Commandery with the roads open behind him. In the north they are building new ships.' },
    ],
  },

  difficulty: { easy: { enemyPower: 0.95 }, normal: { enemyPower: 1.35, enemyRecruit: 1.05, storyPower: 1.15 }, hard: { enemyPower: 1.55, enemyRecruit: 1.25, storyPower: 1.35 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "Wu has the river, and Cao Cao will never again come down it without looking at the wind. But a boat brings Zhou Yu's body home to Chaisang. Somewhere a zither is playing, and nobody turns his head now at the wrong note.",
    teaser: 'Cao Cao is coming south again with a new army. A general who has only lately learned to read begs Sun Quan for a wall across his road. Will it hold? Listen to the next chapter: Xiaoyao Ford.',
    defeat: 'Cao Cao wrote that he would like to go hunting in Wu. Now he does, and there is nobody left to stop him.',
  },

  tutorial: [],

  onMemory: {
    zhoutai_scars: { line: ['narrator', "Zhou Tai, who once took twelve wounds for his lord, stands behind Sun Quan's chair. He has heard Cao Cao's letter, and has not blinked."] },
    feud_cooled: { line: ['narrator', "Gan Ning once killed Ling Tong's father. These days they stand on the same side of the hall, with only Lü Meng between them."] },
    feud_open: { line: ['narrator', "Gan Ning once killed Ling Tong's father. They stand at opposite ends of the hall, and somebody always sees to it."] },
  },

  events: [
    // ───────── the letter ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '208 AD. Sun Quan has ruled the south for eight years, since his brother died. He asks Zhang Zhao about peace, and Zhou Yu about war.',
          'This autumn Cao Cao, who rules the north, has taken Jing and all its ships without a battle. He sends a letter down the river ahead of him.',
        ] },
        { do: 'camera', city: 'chaisang', distance: 44 },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['zhugejin', '"I have eight hundred thousand men on the river, General. Come and hunt with me in Wu." ...That is all it says, my lord.'],
          ['sunquan', 'What does he say that we are hunting?'],
          ['zhangzhao', 'He has the Emperor, my lord. He has the north, and since last month he has Jing. We had one thing, and it was the river. Now he has that.'],
          ['zhangzhao', 'I swore at your brother\'s bed to keep this house. I will not see it burn for pride. Bow, my lord, while it still looks like courtesy.'],
          ['narrator', 'One after another the scholars get up and agree with him. The generals look at their boots.'],
          ['sunquan', 'Thank you, gentlemen. I must go and change my coat.'],
        ] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'Lu Su goes after him, and waits until there are two doors shut behind them.'],
          ['sunquan', 'You said nothing in there, Lu Su.'],
          ['lusu', 'They were giving you good advice, my lord. It was good advice for them.'],
          ['lusu', 'If I surrender, they send me home to my county with a cart and a clerk, and in time they give me a province. I would live well enough.'],
          ['lusu', 'Where would you go? A title, one carriage, and one horse. You are the only man in that hall who cannot afford to be sensible.'],
          ['sunquan', 'When I was nine I told my father that a thing everybody wants is only goods, to be bought and sold. Now the goods on the table are me.', { mood: 'wry' }],
          ['lusu', 'Call Zhou Yu back from the lake, my lord. And Liu Bei has sent a man to see you. He is twenty-seven, and he carries a fan.'],
        ] },
        { do: 'objective', text: 'The hall has not decided. Levy and drill at Red Cliffs and Sanjiang while they talk.' },
      ],
    },
    {
      id: 'debate', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'Liu Bei has sent Zhuge Liang to ask Wu to fight beside him. Twenty scholars have been waiting for him since breakfast, to be rude to him.'],
          ['zhangzhao', 'Liu Bei has had your advice for one year, sir. In that year he has lost Xinye, Fan, and Changban. What will you give him next?'],
          ['zhugeliang', 'My lord was like a man too ill for medicine, who must have gruel first. He had a thousand soldiers then, and no wall.'],
          ['zhugeliang', 'A hundred thousand people walked with him, and he would not leave them. I told him to. I have never been so glad to be ignored.'],
          ['zhangzhao', 'And eight hundred thousand men do not frighten you?'],
          ['zhugeliang', 'My lord has four officers, and is running. Yours has a river, and granaries, and is being told to kneel. Which of us is frightened, sir?'],
          ['zhugejin', 'That is my little brother. He was the same at dinner.', { mood: 'wry' }],
          ['huanggai', 'Is this a war, or an evening of poetry? Go in to my lord, sir. Leave these gentlemen to their tea.'],
        ] },
        { do: 'dialogue', place: 'sanjiang', lines: [
          ['narrator', 'Zhou Yu comes in from the lake that night. He listens to everybody, agrees with everybody, and keeps back only Lu Su and Zhuge Liang.'],
          ['zhouyu', 'It cannot be won. In the morning I shall advise our lord to surrender.', { mood: 'wry' }],
          ['lusu', 'Zhou Yu!'],
          ['zhugeliang', 'Quite right. And it need only cost you two ladies. Cao Cao has built a terrace, the Bronze Bird, and his son has written him a verse for it.'],
          ['zhugeliang', '"To hold the two Qiaos of the south-east, and be merry with them day and night." Find him two of that name, and he will go home.'],
          ['narrator', 'In the inner room, someone has stopped playing the zither.'],
          ['zhouyu', 'The elder is Sun Ce\'s widow. The younger is my wife.', { mood: 'angry' }],
          ['zhugeliang', 'Is she? How dreadful. I had no idea.', { mood: 'wry' }],
          ['zhouyu', 'Cao Cao and I cannot both live under one sky! ...I left the lake meaning to fight him, sir. I was only testing you.', { mood: 'angry' }],
          ['zhouyu', 'I have not decided whether to thank you or drown you.'],
        ] },
      ],
    },
    {
      id: 'desk', trigger: 'week', when: { week: 3 },
      actions: [
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'In the morning Sun Quan calls his whole court. The scholars stand on the left, the generals on the right, with a good deal of floor between.'],
          ['zhouyu', 'Cao Cao has enemies at his back. He has put horsemen into boats. He marches in winter, with no grass, and his men are sick of our water.'],
          ['zhouyu', 'Any one of those will lose a war, and he has done all four. Nor are they eight hundred thousand. They are two hundred thousand, and tired.'],
          ['sunquan', 'Cao Cao has wanted the throne for years, and feared five men: two Yuans, Lu Bu, Liu Biao, and me. Four are gone. I am still here!'],
        ] },
        { do: 'choice', id: 'desk', kind: 'decision', place: 'chaisang',
          prompt: 'Half the hall wants to kneel, and all of it is looking at Sun Quan. He has his brother\'s sword on his belt, and a desk in front of him.',
          options: [
            { label: 'Cut the corner off the desk', zh: '斷', set: 'desk_cut', history: true, counsel: ['zhouyu', 'Let them see that there is nothing left to discuss, my lord. Half of courage is not being asked again.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['zhouyu', 5] }, { annal: 'Sun Quan cut a corner off his desk with his brother\'s sword, and nobody in Wu spoke of surrender again.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['narrator', 'The corner lands a good way off, and rolls.'],
                  ['sunquan', 'The next man who talks of surrender will go the way of this desk.', { mood: 'angry' }],
                  ['sunquan', 'Zhou Yu, the sword is yours, and it speaks for me. ...Somebody pick that up. It was a good desk.', { mood: 'wry' }],
                ] },
                { do: 'item', item: 'gudingdao', to: 'zhouyu' },
                { do: 'rally', in: ['chaisang', 'sanjiang', 'chibi'], faction: 'wu', troops: 0.2 },
                { do: 'toast', text: 'Zhou Yu carries the <b>Guding Blade</b>, and the ranks fill up.' },
              ] },
            { label: 'Let every man say his fear', zh: '聽', set: 'desk_heard', counsel: ['zhangzhao', 'They are frightened, my lord. Let them say so to your face, and they will not write it to Cao Cao.'],
              effects: [{ rep: { virtue: 3 } }, { loyalty: ['zhangzhao', 8] }, { annal: 'Sun Quan sat in his hall until every man had said what he was afraid of. Then he went to war.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['sunquan', 'Then we shall sit here until everyone has said what he is afraid of. I will begin. I am afraid of being a man with one horse.'],
                  ['narrator', 'It takes until dusk. By then they are hoarse, and rather ashamed, and nobody has gone home.'],
                  ['zhangzhao', 'I still say that it is madness, my lord. Put that in the record. ...My barns are open. Send your carts tonight.'],
                ] },
                { do: 'supply', gold: 90, food: 160 },
                { do: 'toast', text: 'The great families open their barns: 90 gold and 160 food.' },
              ] },
          ] },
        { do: 'flag', set: 'war_on' },
        { do: 'objective', text: 'It is war. Drive Cao Cao\'s vanguard off the south bank: take Baqiu, then Gong\'an, before the winter. Zhou Yu is watching the river.', towns: ['baqiu', 'gongan'], then: 'The south bank is yours. Hold it, and fill the ranks at Red Cliffs. Zhou Yu is watching the river.' },
      ],
    },

    // ───────── first blood ─────────
    {
      id: 'envoy', trigger: 'week', when: { weekGte: 4, flag: 'war_on', notFlag: 'clash_over', serves: { ganning: 'wu', caimao: 'wei' } },
      actions: [
        { do: 'flag', set: 'clash_over' },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'Cao Cao\'s envoy comes ashore at Red Cliffs. On the cover of his letter it says: from the Chancellor, for Commander Zhou to open.'],
          ['zhouyu', '"For Commander Zhou to open." He gives me orders, as if I were his servant already!', { mood: 'angry' }],
          ['lusu', 'In war one does not kill envoys, Zhou Yu.'],
        ] },
        { do: 'choice', id: 'envoy', kind: 'decision', who: 'zhouyu', place: 'chibi',
          prompt: 'The envoy stands on the landing stage with his hand out for an answer. What does Zhou Yu give him?',
          options: [
            { label: 'His head', zh: '斬', set: 'envoy_dead', history: true, counsel: ['ganning', 'He wants an answer by the next boat, Commander. That is the quickest one there is.'],
              effects: [{ rep: { dread: 3 } }, { annal: 'Zhou Yu cut off the head of Cao Cao\'s envoy and sent it home with his servants. The two fleets met the next morning.' }],
              actions: [
                { do: 'losses', officers: ['caimao'], troops: 0.8 },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['narrator', 'The servants row home with it. By nightfall every drum on the north bank is beating, and nobody over there has had any sleep.'],
                  ['ganning', 'Good. Now they will come out angry. Angry men cannot row in time.'],
                ] },
                { do: 'flag', set: 'clash_fight' },
                CLASH_FIGHT,
              ] },
            { label: 'The letter, not opened', zh: '還', set: 'envoy_sent', counsel: ['lusu', 'Send it back as it came. He is a man who minds very much about being read.'],
              effects: [{ rep: { virtue: 3 } }, { loyalty: ['lusu', 5] }, { annal: 'Zhou Yu sent Cao Cao\'s letter back with the seal unbroken. The two fleets met four days later.' }],
              actions: [
                { do: 'rally', in: 'chibi', faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['zhouyu', 'Tell the Chancellor that I am tuning my zither. When it is in tune, I will come and play him my answer.'],
                  ['narrator', 'It takes Cao Cao four days to stop being angry. It is four more days of drill.'],
                ] },
                { do: 'flag', set: 'clash_fight' },
                CLASH_FIGHT,
              ] },
          ] },
      ],
    },
    { id: 'clash_again', trigger: 'week', once: false, when: { flag: 'clash_fight' }, actions: [CLASH_FIGHT] },
    {
      id: 'clash_battle', trigger: 'battle_start', once: false, when: { att: 'ganning', def: 'caimao', flag: 'clash_fight' },
      actions: [{ do: 'battle', hero: BELLS, foePower: 1.1, fate: 'fled', loseFate: 'fled', time: 'dawn', place: 'fleet', title: 'First Blood at Sanjiang', titleZh: '三江初戰',
        naval: { home: 'player' },
        note: '<b>On the water.</b> Half of Cao Cao\'s men are being sick over the side. The other half are Cai Mao\'s, and know the river. Board them.' }],
    },
    {
      id: 'clash_won', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight', winnerSide: 'player' },
      actions: [
        { do: 'supply', gold: 60 },
        { do: 'effects', list: [{ deed: ['ganning', 'Drew the first blood of the war on the river, with bells on.'] }] },
        { do: 'dialogue', place: 'chibi', lines: [
          ['ganning', 'Six ships, Commander, and not one of them sunk! Their crews were so sick that they thanked us for the rope!'],
        ] },
      ],
    },
    {
      id: 'clash_lost', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight', winner: 'caimao' },
      actions: [{ do: 'dialogue', place: 'chibi', lines: [
        ['ganning', 'Their northern men fell over, Commander. Their Jing men did not. Whoever is drilling that fleet knows what he is about.'],
      ] }],
    },
    {
      id: 'clash_done', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight' },
      actions: [
        { do: 'unflag', set: 'clash_fight' },
        { do: 'camera', city: 'wulin', distance: 36 },
        { do: 'dialogue', place: 'wulin', lines: [
          ['caocao', 'I have ten ships for every one of his, and I cannot get across this river. Why?'],
          ['caimao', 'The men cannot stand up on the water yet, my lord. Give me a month. I will put the big ships outside, and drill the rest behind them.'],
          ['narrator', 'That night Zhou Yu has himself rowed past the north bank, with music, and counts the lamps.'],
          ['zhouyu', 'Look at that! A proper water camp, and every gate where it ought to be! Who is teaching them?'],
          ['huanggai', 'Cai Mao and Zhang Yun of Jing, Commander.'],
          ['zhouyu', 'Then we must get rid of those two before the month is out.', { mood: 'grave' }],
        ] },
      ],
    },

    // ───────── the schoolfellow ─────────
    {
      id: 'guest', trigger: 'week', when: { weekGte: 6, flag: 'clash_over', notFlag: 'guest_over', serves: { zhouyu: 'wu', caimao: 'wei' } },
      actions: [
        { do: 'flag', set: 'guest_over' },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'Jiang Gan comes over the river in a plain robe. He was at school with Zhou Yu, and has promised Cao Cao to win him over by supper.'],
          ['zhouyu', 'Jiang Gan, my old friend! What a long way to come over the water. Are you here to speak for Cao Cao?'],
          ['jianggan', 'I? I came to see an old friend. What an idea.'],
          ['zhouyu', 'Good. Then tonight we are only friends. Taishi Ci, hold my sword. The first man to mention the war loses his head.'],
          ['taishici', 'Yes, Commander. I shall say it once, gentlemen. Eat and drink as you please. Not one word about the war.'],
          ['narrator', 'It is a loud dinner. Jiang Gan, who had four arguments ready, eats a great deal of duck.'],
          ['narrator', 'After midnight Zhou Yu falls across the bed in his boots, and snores. On the desk, under the lamp, somebody has left some papers.'],
        ] },
        { do: 'choice', id: 'papers', kind: 'decision', who: 'zhouyu', place: 'chibi',
          prompt: 'Jiang Gan is lying awake, looking at the desk. What has Zhou Yu left there for his old schoolfellow to find?',
          options: [
            { label: 'A forged letter from Cai Mao', zh: '書', set: 'letter_forged', history: true, counsel: ['lusu', 'Cai Mao is the only man over there who understands ships, Zhou Yu. If Cao Cao stopped trusting him, that fleet would never leave the bank.'],
              effects: [{ annal: 'Zhou Yu let an old schoolfellow steal a letter he had written himself. Cao Cao read it, and took the heads of his two admirals.' }],
              actions: [
                { do: 'status', officer: 'caimao', status: 'dead' },
                { do: 'fort', city: 'wulin', add: -1 },
                { do: 'dialogue', place: 'wulin', lines: [
                  ['narrator', "Before light Jiang Gan is gone, and the letter with him. It says that Cai Mao is in Wu's pay. By noon Cao Cao has beheaded his own admirals."],
                  ['caocao', 'Bring me that letter again. Here, in the light. ...It is a forgery. I have killed my own admirals.', { mood: 'wry' }],
                ] },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['zhouyu', 'I do not snore, Lu Su. He shared a room with me for three years, and he has forgotten it.', { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'Cai Mao is dead. Nobody at Wulin can sail, and its walls are one level lower.' },
              ] },
            { label: 'The true rolls of the army', zh: '實', set: 'rolls_shown', counsel: ['chengpu', 'Put the real ones there, Commander, every ship and every sack. He came here to frighten us. Let him go home frightened.'],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['chengpu', 5] }, { annal: 'Zhou Yu left the true rolls of his army where Cao Cao\'s spy could read them. The south bank heard, and some of its garrisons went home.' }],
              actions: [
                { do: 'losses', in: 'baqiu', faction: 'wei', troops: 0.65 },
                { do: 'losses', in: 'gongan', faction: 'wei', troops: 0.7 },
                { do: 'dialogue', place: 'wulin', lines: [
                  ['jianggan', 'Three hundred warships, my lord, and rice for two years. I have all the figures. I could not find anything else to steal.'],
                  ['caocao', 'You went to steal his secret, and he left the door open for you. He wanted us to know, and to be afraid.', { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'The rumour runs along the south bank: the garrisons of <b>Baqiu</b> and <b>Gong\'an</b> are thinner.' },
              ] },
          ] },
      ],
    },

    // ───────── a hundred thousand arrows ─────────
    {
      id: 'boats', trigger: 'week', when: { weekGte: 8, flag: 'guest_over', notFlag: 'boats_over', serves: { zhouyu: 'wu', lusu: 'wu' } },
      actions: [
        { do: 'flag', set: 'boats_over' },
        { do: 'dialogue', place: 'chibi', lines: [
          ['zhugeliang', 'Congratulate the Commander for me on fooling his old schoolfellow. Better still, do not. He does not like it when I congratulate him.'],
          ['narrator', 'Lu Su can hide nothing. Zhou Yu learns that Zhuge Liang saw through the trick. So clever a man must not live, he thinks, and sends for him.'],
          ['zhouyu', 'On a river one fights with arrows, Master Zhuge, and we have run short. Could you see to a hundred thousand of them? In ten days?'],
          ['zhugeliang', 'Cao Cao may be here in ten days. Let us say three.'],
          ['zhouyu', 'There are no jokes under martial law, sir. Will you sign for it, and forfeit your head if you fail?'],
          ['zhugeliang', 'With pleasure. On the third day, send five hundred men down to the bank to carry them.'],
          ['narrator', 'For two days Zhuge Liang does nothing at all. He has asked Lu Su for twenty boats, and some straw, and to say nothing about it.'],
          ['zhouyu', 'He has sent for no bamboo, no feathers, and no glue. What has he sent for, Lu Su?'],
        ] },
        { do: 'choice', id: 'straw', kind: 'reaction', who: 'lusu', place: 'chibi',
          prompt: 'Zhuge Liang has begged Lu Su not to mention the boats and the straw. Lu Su has never told a lie in his life. What does he tell Zhou Yu?',
          options: [
            { label: 'Say that he asked for no glue', zh: '隱', set: 'straw_kept', history: true, counsel: ['zhugeliang', 'You need not lie, Lu Su. Tell him that I have asked for no glue. It is perfectly true.'],
              effects: [{ loyalty: ['lusu', 5] }, { annal: 'Zhuge Liang rowed twenty straw boats at Cao Cao in a fog, and brought back a hundred thousand arrows. Zhou Yu counted them twice.' }],
              actions: [
                { do: 'dialogue', place: 'wulin', lines: [
                  ['narrator', 'Before dawn on the third day comes a fog so thick that nobody can see the oars. Twenty boats go out in it, hung with straw, beating drums.'],
                  ['lusu', 'We have no soldiers! They will come out and kill us!'],
                  ['zhugeliang', 'In this? They will only shoot. Do sit down, Lu Su. The wine is getting cold.'],
                  ['narrator', 'When the sun comes up the boats look like hedgehogs. Their crews line the rail and shout, "Thank you for the arrows, Chancellor!"'],
                ] },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['zhouyu', 'He knew about the fog three days ago. ...I am not as good as he is.', { mood: 'grave' }],
                  ['lusu', 'You could tell him so, Zhou Yu.'],
                  ['zhouyu', 'No.'],
                ] },
                { do: 'rally', in: ['chibi', 'sanjiang', 'baqiu'], faction: 'wu', troops: 0.2 },
                { do: 'supply', gold: 80 },
                { do: 'toast', text: 'A hundred thousand arrows: 80 gold not spent, and fuller ranks on the river.' },
              ] },
            { label: 'Tell him: boats, and straw', zh: '實', set: 'straw_told', counsel: ['chengpu', 'One of them is your commander. The other is a guest with a fan. What is there to think about?'],
              effects: [{ loyalty: ['zhouyu', 6] }, { annal: 'Lu Su told Zhou Yu about the straw boats, and Zhou Yu sent twenty more behind them, with men in.' }],
              actions: [
                { do: 'dialogue', place: 'chibi', lines: [
                  ['zhouyu', 'Straw? Straw. ...Oh, that is good. Give him forty boats, Lu Su, and put our men in the second twenty.'],
                  ['narrator', 'Half of the boats come back out of the fog full of arrows. The other half come back with a mooring chain, two patrol boats, and a cook.'],
                  ['zhugeliang', 'I see that the Commander has improved my plan.'],
                  ['zhouyu', 'I have added to it.'],
                  ['zhugeliang', 'That is what I said.', { mood: 'wry' }],
                ] },
                { do: 'losses', in: 'wulin', faction: 'wei', troops: 0.85 },
                { do: 'rally', in: 'chibi', faction: 'wu', troops: 0.1 },
                { do: 'toast', text: 'Raiders in the fog: Cao Cao\'s fleet at <b>Wulin</b> is weaker.' },
              ] },
          ] },
      ],
    },

    // ───────── one word on two hands ─────────
    {
      id: 'palms', trigger: 'week', when: { weekGte: 9, flag: 'boats_over', notFlag: 'beat_over', serves: { zhouyu: 'wu', huanggai: 'wu' } },
      actions: [
        { do: 'flag', set: 'beat_over' },
        { do: 'dialogue', place: 'chibi', lines: [
          ['zhouyu', 'I have a plan, and I do not altogether trust it. Do not tell me yours. Write it on your hand, and I will write mine.'],
          ['narrator', 'Zhou Yu and Zhuge Liang hold out their hands under the lamp. There is one word on each of them, and it is the same word: fire.'],
          ['zhouyu', 'But a ship can row away from a fire. Someone must carry it right in among them, and be made welcome.'],
          ['narrator', 'Late that night Huang Gai comes to the tent, alone, with his helmet in his hands.'],
          ['huanggai', 'Let me do it, Commander. Have me beaten in front of everybody. Then Cao Cao will believe that I hate you, and he will let my boats in.'],
          ['huanggai', 'Three lords of this house have been good to me, Commander. If it took my brains on the ground, I would not be sorry. What is an old hide?'],
          ['zhouyu', 'It will have to look real, Huang Gai. It will have to be real.', { mood: 'grave' }],
          ['huanggai', 'I used to sell firewood. I know what a stick is.'],
        ] },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'In the morning, before the whole army, Huang Gai says that they cannot win, and had better do as Zhang Zhao wanted, and surrender.'],
          ['zhouyu', 'You dare say that word in my camp? Take him out! A hundred strokes!', { mood: 'angry' }],
          ['ganning', 'He is an old man, Commander! He has earned a loose tongue!'],
          ['zhouyu', 'And take that one out after him!', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'beating', kind: 'decision', who: 'zhouyu', place: 'chibi',
          prompt: "The officers are on their knees, begging for Huang Gai. In the third row two of Cao Cao's spies are watching. How many strokes does he get?",
          options: [
            { label: 'Fifty, and fifty owed', zh: '杖', set: 'ruse_deep', history: true, counsel: ['huanggai', 'Do not look at me like that, boy. Look angry. It is you they are watching.'],
              effects: [{ loyalty: ['huanggai', 5] }, { annal: 'Zhou Yu had Huang Gai beaten until the skin broke, before the whole army, because the old man had asked him to.' }],
              actions: [
                { do: 'losses', officer: 'huanggai', hp: 0.4 },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['narrator', 'At fifty, Huang Gai has fainted twice. Zhou Yu goes into his tent, and is not seen again that day.'],
                  ['lusu', 'You are only a guest here, sir. But you might have said something.', { mood: 'angry' }],
                  ['zhugeliang', 'Did it convince you, Lu Su? Then it will convince Cao Cao. ...Do not tell the Commander that I knew.'],
                ] },
              ] },
            { label: 'Stop at twenty', zh: '止', set: 'ruse_light', counsel: ['ganning', 'He was fighting for the Suns before you could walk, Commander. Twenty is a great many, at sixty.'],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['ganning', 5] }, { annal: 'Zhou Yu had Huang Gai beaten before the whole army, because the old man had asked him to. At twenty he could not count any further.' }],
              actions: [
                { do: 'losses', officer: 'huanggai', hp: 0.8 },
                { do: 'dialogue', place: 'chibi', lines: [
                  ['narrator', 'At twenty, Zhou Yu finds that he cannot count any further, and says it is enough.'],
                  ['huanggai', 'You stopped, Commander. They will have seen that you stopped. ...You are a good boy, but you have made it harder for me.'],
                ] },
              ] },
          ] },
      ],
    },
    {
      id: 'kanze', trigger: 'week', when: { since: { beat_over: 1 }, notFlag: 'kan_over' },
      actions: [
        { do: 'flag', set: 'kan_over' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', "Kan Ze, a poor scholar, rows over to Cao Cao's camp dressed as a fisherman. In his coat is Huang Gai's letter, offering to change sides."],
          ['caocao', 'He was beaten, so he hates them, so he will bring me his grain ships. I was reading about this trick when I was twelve.'],
          ['caocao', 'And there is a hole in it. If he means to come over, why does he not name the day?'],
          ['narrator', 'Kan Ze laughs at him. When a man robs his master, he says, does he make an appointment?'],
          ['caocao', 'Hm. ...Give the fisherman some wine.'],
        ] },
      ],
    },
    {
      id: 'kanze_deep', trigger: 'week', when: { since: { beat_over: 1 }, notFlag: 'kan_over', choice: { beating: 0 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', "Then a second letter comes, from the two spies in Zhou Yu's camp. They counted every stroke. Cao Cao reads it, and believes."],
      ] }],
    },
    {
      id: 'kanze_light', trigger: 'week', when: { since: { beat_over: 1 }, notFlag: 'kan_over', choice: { beating: 1 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'Then a second letter comes, from the two spies in Zhou Yu\'s camp. It says, "He stopped at twenty."'],
        ['narrator', 'Cao Cao drinks with the fisherman, and has a line of guard boats put out, to be safe.'],
      ] }],
    },
    {
      id: 'chains', trigger: 'week', when: { since: { beat_over: 2 }, notFlag: 'chained' },
      actions: [
        { do: 'dialogue', place: 'sanjiang', lines: [
          ['lusu', 'This is Pang Tong, Zhou Yu. They call him the Young Phoenix. I ought to say, before he comes in, that he is...'],
          ['pangtong', 'Ugly. It saves time to get it over with.', { mood: 'wry' }],
          ['pangtong', 'You light one ship, and the others row away. So they must not be able to. Someone ought to advise Cao Cao to nail his fleet together.'],
          ['zhouyu', 'And who would take such advice?'],
          ['pangtong', 'A man whose soldiers are being sick over the side. I shall tell him that it will stop. It will, too. I never lie to a customer.'],
          ['narrator', 'Cao Cao takes the advice. From the cliffs they watch his fleet being chained together, thirty ships to a row, with horses walking across.'],
        ] },
        { do: 'flag', set: 'chained' },
        { do: 'toast', text: 'The fleet at Wulin is <b>chained</b>. If a fire starts there, it will not stop.' },
      ],
    },

    // ───────── the wind ─────────
    {
      id: 'altar', trigger: 'week', when: { weekGte: 13, flag: 'chained', notFlag: 'altar_up' },
      actions: [
        { do: 'flag', set: 'altar_up' },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'Zhou Yu stands on the cliff and looks at the chained fleet. It is perfect. Then the wind lays the corner of a banner across his face.'],
          ['narrator', 'He sees that it blows from the north-west, and that his fire would come back on his own ships. He falls down where he stands.'],
          ['lusu', 'Cao Cao across the river, and our commander in bed with his face to the wall! He will not tell me what is wrong with him!'],
          ['zhugeliang', 'I know the complaint. I shall write out the prescription.'],
          ['narrator', 'It says: To break Lord Cao, use fire. Everything is ready, except the east wind.'],
          ['zhouyu', 'It is midwinter, and it blows from the north-west, all day, every day. If I light a fire, I shall burn myself.'],
          ['zhugeliang', 'Build me an altar on the south hill, with seven stars on it. I will borrow you three days of south-east wind.'],
          ['zhouyu', 'Borrow it from whom?'],
          ['zhugeliang', 'I have lived beside this river for ten years, Commander. Some winters it comes by itself. But people do like an altar.', { mood: 'wry' }],
        ] },
        { do: 'objective', text: 'Zhuge Liang is on his altar, and Zhou Yu is watching the flags. Fill the ranks at Red Cliffs: the wind may turn any night.' },
      ],
    },
    {
      id: 'wind', trigger: 'week', when: { since: { altar_up: 1 }, notFlag: 'fire', serves: { huanggai: 'wu', caocao: 'wei' } },
      actions: [
        { do: 'camera', city: 'chibi', distance: 34 },
        { do: 'narrate', lines: ['The twentieth of the eleventh month. At midnight the flags on Red Cliffs lift, and turn, and point at Cao Cao. The east wind has come.'] },
        { do: 'dialogue', place: 'chibi', lines: [
          ['zhouyu', 'He asked the sky, and it did as it was told. Such a man will be the end of Wu. Ding Feng, Xu Sheng: go to the altar. Bring me his head.', { mood: 'grave' }],
          ['narrator', "They find the incense still burning, and Zhuge Liang gone. A small boat is a long way off already, with Liu Bei's officer Zhao Yun in it."],
          ['dingfeng', 'Zhao Yun shot away our halyard, Commander. He said to say that he could have shot something else.'],
          ['zhouyu', 'Later, then. One fire at a time. ...Huang Gai. How is your back?'],
          ['huanggai', 'I do not sail with my back. Twenty boats, Commander: dry reeds and fish oil, under a good clean cloth.'],
          ['huanggai', 'I have written to tell Lord Cao that I am bringing him some supper.', { mood: 'wry' }],
        ] },
      ],
    },
    // what each trick is worth tonight (they share the condition of `wind`, and are taken with it, in order)
    ...[['deep', 0, FIRE_KEEP.deep], ['light', 1, FIRE_KEEP.light]].map(([k, i, keep]) => ({
      id: `wind_${k}`, trigger: 'week', when: { since: { altar_up: 1 }, notFlag: 'fire', serves: { huanggai: 'wu', caocao: 'wei' }, choice: { beating: i } },
      actions: [{ do: 'losses', in: 'wulin', faction: 'wei', troops: keep }],
    })),
    {
      id: 'wind_baqiu', trigger: 'week', when: { since: { altar_up: 1 }, notFlag: 'fire', serves: { huanggai: 'wu', caocao: 'wei' }, owner: { baqiu: 'player' } },
      actions: [
        { do: 'losses', in: 'wulin', faction: 'wei', troops: FIRE_KEEP.baqiu },
        { do: 'dialogue', place: 'baqiu', lines: [['narrator', 'Up the river at Baqiu, Wu\'s boats have been waiting for a light in the sky. Tonight they come down on Cao Cao from behind.']] },
      ],
    },
    {
      id: 'wind_fire', trigger: 'week', when: { since: { altar_up: 1 }, notFlag: 'fire', serves: { huanggai: 'wu', caocao: 'wei' } },
      actions: [
        { do: 'flag', set: 'fire' },
        { do: 'burn', city: 'wulin' },
        { do: 'effects', list: [{ annal: 'On a night of east wind in the winter of 208, Huang Gai sailed twenty boats of firewood into Cao Cao\'s fleet at Red Cliffs.' }] },
        { do: 'flag', set: 'fire_fight' },
        FIRE_FIGHT,
      ],
    },
    { id: 'fire_again', trigger: 'week', once: false, when: { flag: 'fire_fight' }, actions: [FIRE_FIGHT] },
    // (the letter was believed: every boat gets in. Or it was half believed, and the guard boats stop some of them)
    ...[['deep', 0, 8, 1], ['light', 1, 5, 1.05]].map(([k, i, fireships, foePower]) => ({
      id: `fire_battle_${k}`, trigger: 'battle_start', once: false, when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { beating: i } },
      actions: [{ do: 'battle', hero: FIREWOOD, foePower, fate: 'fled', loseFate: 'fled', time: 'night', weather: 'embers', place: 'fleetfire', title: 'Red Cliffs', titleZh: '火燒赤壁', music: 'duel',
        naval: { fire: true, fireFrom: 'player', fireships, home: 'player', chained: 'foe' },
        note: '<b>The wind is with you.</b> Let the fire boats go in first. Their ships are chained, and cannot row away. Then board what is left.' }],
    })),
    {
      id: 'fire_won', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', winnerSide: 'player' },
      actions: [
        { do: 'owner', city: 'wulin', faction: 'wu' },
        { do: 'move', officers: ['zhouyu', 'huanggai'], city: 'wulin' },
        { do: 'move', officers: ['yujin', 'xuhuang'], city: 'huarong' },
        { do: 'supply', gold: 120, food: 160 },
        { do: 'effects', list: [{ deed: ['huanggai', 'Sold his last load of firewood, at Red Cliffs, to the Chancellor of Han.'] }] },
      ],
    },
    {
      id: 'fire_lost', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', winner: 'caocao' },
      actions: [
        { do: 'losses', in: 'wulin', faction: 'wei', troops: 0.6 },
        { do: 'fort', city: 'wulin', value: 1 },
        { do: 'move', officers: ['xuhuang'], city: 'huarong' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', "Cao Cao's guards beat Huang Gai's men off the last few ships. It is too late to save them. By morning there is a camp, and no fleet."],
        ] },
      ],
    },
    {
      id: 'fire_done', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight' },
      actions: [
        { do: 'unflag', set: 'fire_fight' },
        { do: 'flag', set: 'fire_over' },
        { do: 'losses', officer: 'huanggai', hp: 0.4 },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'Zhang Liao puts an arrow through Huang Gai\'s shoulder, and the old man goes over the side, in full armour, in midwinter.'],
          ['handang', 'Who is that, swearing under my rudder? ...Huang Gai? Huang Gai! Give me the hook! Give me the hook!'],
          ['huanggai', 'It is cold in here, Han Dang. It was very hot up there.'],
          ['handang', 'Get those wet things off him. Put mine on him. All of it.', { mood: 'grief' }],
          ['handang', 'You laughed at me, when I first saw a boat. You laughed for a week. Look at you now.', { mood: 'grief' }],
          ['narrator', 'Behind them the whole north bank is burning. On the cliffs, at midnight, one could read a letter by it.'],
        ] },
        // Cao Cao goes home by Huarong; Cao Ren stays to hold what is left
        { do: 'status', officer: 'caocao', status: 'reserve' },
        { do: 'status', officer: 'zhangliao', status: 'reserve' },
        { do: 'status', officer: 'xuchu', status: 'reserve' },
        { do: 'succeed', faction: 'wei', ruler: 'caoren', name: 'Cao Ren' },
        { do: 'ai', faction: 'wei', aggression: 0.55, graceWeeks: 0 },
        { do: 'objective', text: 'Cao Cao has gone north, and Cao Ren holds Nan Commandery. Take Huarong and Yiling, and shut him up in it.', towns: ['huarong', 'yiling'], then: 'Huarong and Yiling are yours, and Cao Ren is walled up in Nan Commandery.' },
      ],
    },
    {
      id: 'fire_caimao', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { papers: 1 } },
      actions: [
        { do: 'status', officer: 'caimao', status: 'dead' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'Cai Mao is found on the deck of his flagship, with an axe in his hand. He had been trying to cut the chains.'],
        ] },
      ],
    },
    {
      id: 'chase', trigger: 'week', when: { since: { fire_over: 1 }, notFlag: 'chase_over' },
      actions: [
        { do: 'flag', set: 'chase_over' },
        { do: 'dialogue', place: 'huarong', lines: [
          ['narrator', "Cao Cao flees north by the Huarong road with a handful of men. Three times he is ambushed, and every time by Liu Bei's officers."],
          ['lusu', 'They had him, Commander. Guan Yu had him, on a road one horse wide, with twenty-seven men left. And he got out of the way.'],
          ['zhouyu', 'Why?'],
          ['lusu', 'Cao Cao was kind to him once, and gave him a coat.'],
          ['zhouyu', 'I burn a fleet for Liu Bei, and he settles his private debts with it.', { mood: 'angry' }],
        ] },
      ],
    },
    {
      id: 'rear', trigger: 'week', when: { since: { fire_over: 1 }, notFlag: 'rear_up' },
      actions: [
        { do: 'flag', set: 'rear_up' },
        ...['jiangqin', 'dongxi', 'chenwu', 'panzhang'].map((officer) => ({ do: 'join', officer, faction: 'wu', city: 'sanjiang' })),
        { do: 'supply', food: 160 },
        { do: 'dialogue', place: 'sanjiang', lines: [
          ['dongxi', 'We have been in the southern hills all winter, chasing men who live in trees. What did we miss?'],
          ['handang', 'Look at the north bank.'],
          ['chenwu', '...All of it?'],
        ] },
        { do: 'toast', text: '<b>Jiang Qin, Dong Xi, Chen Wu, and Pan Zhang</b> are at Sanjiang, with 160 food.' },
      ],
    },
    {
      id: 'yiling_road', trigger: 'week', when: { since: { fire_over: 2 }, notFlag: 'yiling_road' },
      actions: [
        { do: 'flag', set: 'yiling_road' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['ganning', 'Nan Commandery stands on two legs, Commander, and one of them is Yiling. Let me go up the river by night and kick it.'],
          ['lingtong', 'He\'ll get in. He always gets in. It\'s getting out again that he never thinks about.', { mood: 'wry' }],
          ['zhouyu', 'Go. And when you are inside, Gan Ning, count the gates before you count the wine.'],
        ] },
        { do: 'toast', text: 'The roads to <b>Yiling</b> are open.' },
      ],
    },
    // Xiahou Dun feeds the garrisons from the north for as long as Dangyang is open
    ...[[2, true], [3, false], [5, false], [7, false]].map(([n, first]) => ({
      id: `north_${n}`, trigger: 'week', when: { since: { fire_over: n }, notFlag: 'nan_siege', owner: { dangyang: 'wei' } },
      actions: [
        { do: 'rally', in: ['huarong', 'yiling', 'jiangling', 'dangyang'], faction: 'wei', troops: 0.4 },
        ...(first ? [{ do: 'dialogue', place: 'dangyang', lines: [
          ['xiahoudun', 'My lord has gone home. I have not. Send another thousand down to Cao Ren, and tell him there will be more.'],
        ] }] : []),
        { do: 'toast', text: 'Men come down the north road through <b>Dangyang</b>: Cao Ren\'s garrisons fill up. Take the town, and they stop.' },
      ],
    })),
    {
      id: 'pledge', trigger: 'week', when: { since: { fire_over: 3 }, notFlag: 'pledge' },
      actions: [
        { do: 'flag', set: 'pledge' },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['liubei', 'We came only to congratulate you, Commander. If you should find that you do not want Nan Commandery, I might look in on it.'],
          ['zhouyu', 'It is in my hand, Lord Liu. I have only to shut the fingers.'],
          ['zhugeliang', 'Cao Ren is a hard man to shut one\'s hand on. What if he does not come out?'],
          ['zhouyu', 'If I cannot take it, then help yourselves!', { mood: 'wry' }],
          ['zhugeliang', 'Lu Su heard that, and so did I. How generous.'],
          ['lusu', 'You ought not to have said it, Zhou Yu.'],
          ['zhouyu', 'Let them all hear it! I\'ll be sitting in Cao Ren\'s chair before the moon is full.'],
        ] },
      ],
    },

    // ───────── the road to Nan Commandery ─────────
    {
      id: 'baqiu_taken', trigger: 'capture', when: { city: 'baqiu', to: 'player' },
      actions: [{ do: 'dialogue', place: 'baqiu', lines: [
        ['narrator', 'Jiao Chu came out in twenty small boats, to show that a northern man could row. He could row, but he could not row and fight.'],
        ['handang', 'He was from the north. So am I. I shouted to him to go home. He only rowed faster.'],
        ['zhouyu', 'Baqiu. A quiet place. One could hear a lute from one end of it to the other.'],
      ] }],
    },
    {
      id: 'gongan_taken', trigger: 'capture', when: { city: 'gongan', to: 'player' },
      actions: [{ do: 'dialogue', place: 'gongan', lines: [
        ['lumeng', 'Gong\'an is ours. From the wall you can see the roofs of Nan Commandery, over the water. Cao Ren has just had them mended.'],
        ['zhouyu', 'Good! I never could sleep under a roof that leaks.'],
      ] }],
    },
    {
      id: 'huarong_taken', trigger: 'capture', when: { city: 'huarong', to: 'player' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [
        ['taishici', 'The road is made of straw, Commander. He had the sick carry it on their backs and lay it in the mud, so that the horses could cross.'],
        ['taishici', 'There are men under the straw.', { mood: 'grave' }],
        ['zhouyu', 'No. Bury them. They did not ask to come south.', { mood: 'grave' }],
      ] }],
    },
    {
      id: 'dangyang_taken', trigger: 'capture', when: { city: 'dangyang', to: 'player' },
      actions: [{ do: 'dialogue', place: 'dangyang', lines: [
        ['lingtong', 'That is the north road cut. There is a bridge by here that Zhang Fei shouted at. The people charge a copper to see it.'],
      ] }],
    },
    {
      id: 'find_mengde', trigger: 'search', when: { city: 'wulin', owner: { wulin: 'player' } },
      actions: [{ do: 'item', item: 'mengde' }, { do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'In the ashes of the great tent there is a box that did not burn: the New Book of Mengde. Cao Cao wrote it himself, on how to win wars.'],
        ['zhouyu', 'There is a chapter on fire. He says to look out for the wind.', { mood: 'wry' }],
      ] }],
    },
    {
      id: 'find_wine', trigger: 'search', when: { city: 'yiling', owner: { yiling: 'player' } },
      actions: [{ do: 'item', item: 'wineofvalor' }, { do: 'toast', text: 'Treasure found in Cao Hong\'s cellar, behind a second cellar: Wine of Valour.' }],
    },

    // ───────── Gan Ning in Yiling ─────────
    {
      id: 'yiling_in', trigger: 'capture', when: { city: 'yiling', to: 'player', notFlag: 'yiling_over', serves: { ganning: 'wu', caochun: 'wei' } },
      actions: [
        { do: 'flag', set: 'yiling_over' },
        { do: 'move', officers: ['ganning', 'dingfeng'], city: 'yiling' },
        { do: 'move', officers: ['caohong'], city: 'jiangling' },
        { do: 'dialogue', place: 'yiling', lines: [
          ['narrator', 'Cao Hong has given up Yiling a little too quickly. By dusk Gan Ning is inside it, and Cao Chun\'s riders are outside it, on every side.'],
          ['ganning', 'Has anyone counted them? ...Then nobody is to. Tell the men to sit down, eat something, and laugh. Loudly.'],
          ['lumeng', 'He cannot hold it for long, Commander. If we all go to him, somebody has to stay and hold these lines against Cao Ren, alone.'],
        ] },
      ],
    },
    {
      id: 'yiling_cooled', trigger: 'capture', when: { city: 'yiling', to: 'player', notFlag: 'yiling_over', serves: { ganning: 'wu', caochun: 'wei' }, memory: 'feud_cooled' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [
        ['lingtong', 'Ten days. I will hold them. Go and get him! ...I have not forgiven him. If he dies in there, whom am I going to say it to?'],
      ] }],
    },
    {
      id: 'yiling_open', trigger: 'capture', when: { city: 'yiling', to: 'player', notFlag: 'yiling_over', serves: { ganning: 'wu', caochun: 'wei' }, notMemory: 'feud_cooled' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [
        ['lingtong', 'Ten days, Commander. I can hold these lines for ten. I am doing it for you. I am not doing it for him.'],
      ] }],
    },
    {
      id: 'yiling_shut', trigger: 'week', when: { since: { yiling_over: 1 }, notFlag: 'nan_siege', owner: { yiling: 'player' }, serves: { ganning: 'wu', caochun: 'wei' } },
      actions: [
        { do: 'move', officers: ['ganning', 'dingfeng'], city: 'yiling' },
        { do: 'rally', in: 'yiling', faction: 'wu', troops: 0.4 },
        { do: 'dialogue', place: 'yiling', lines: [
          ['narrator', 'The seventh day. Gan Ning is trapped in Yiling, and Cao Chun has built a tower to shoot into the town. Today he comes over the wall.'],
          ['ganning', 'Here they come. Finish your breakfast first. It is bad luck to leave rice.'],
        ] },
        { do: 'flag', set: 'yiling_fight' }, YILING_FIGHT,
      ],
    },
    { id: 'yiling_again', trigger: 'week', once: false, when: { flag: 'yiling_fight' }, actions: [YILING_FIGHT] },
    {
      id: 'yiling_battle', trigger: 'battle_start', once: false, when: { att: 'caochun', def: 'ganning', flag: 'yiling_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: BELLS, foePower: 0.78, time: 'dusk', place: 'pass', loseFate: 'fled', title: 'The Ring at Yiling', titleZh: '夷陵被圍', music: 'duel',
        held: { gen: 0.6, zh: '援至', en: 'THE COMMANDER IS HERE', zh1: '守', done: 'Zhou Yu is here', line: 'Gan Ning is still laughing when Zhou Yu\'s banners come over the ridge.', log: 'Gan Ning held Yiling until Zhou Yu came.',
          msg: '<b>Outnumbered, and in the wrong town.</b> Zhou Yu is on the road. Hold until he gets here.' } }],
    },
    {
      id: 'yiling_held', trigger: 'battle_end', when: { att: 'caochun', def: 'ganning', flag: 'yiling_fight', escaped: true },
      actions: [
        { do: 'losses', officers: ['caochun', 'niujin', 'caohong'], troops: 0.75 },
        { do: 'rally', in: 'yiling', faction: 'wu', troops: 0.25 },
        { do: 'supply', gold: 90 },
        { do: 'effects', list: [{ deed: ['ganning', 'Sat in Yiling with an army all round him, and told his men to laugh.'] }, { annal: 'Gan Ning was ringed in at Yiling. Zhou Yu left Ling Tong to hold the lines alone, and went and got him.' }] },
        { do: 'dialogue', place: 'yiling', lines: [
          ['lumeng', 'I had logs laid across the little road, Commander. They got down to climb over them, and we came along behind. Three hundred good horses.'],
          ['ganning', 'You took your time. We had run out of jokes.'],
        ] },
      ],
    },
    {
      id: 'yiling_lost', trigger: 'battle_end', when: { att: 'caochun', def: 'ganning', flag: 'yiling_fight', escaped: false },
      actions: [
        { do: 'owner', city: 'yiling', faction: 'wei' },
        { do: 'move', officers: ['ganning', 'dingfeng'], city: 'gongan' },
        { do: 'move', officers: ['caohong'], city: 'yiling' },
        { do: 'effects', list: [{ annal: 'Gan Ning was ringed in at Yiling, and cut his way out before Zhou Yu could reach him.' }] },
        { do: 'dialogue', place: 'gongan', lines: [
          ['ganning', 'We got out by the river, Commander! In wine barrels, some of us. No, I\'m not telling you which.'],
          ['zhouyu', 'Then it is to do again. In daylight, and all of us.'],
        ] },
      ],
    },
    { id: 'yiling_done', trigger: 'battle_end', when: { att: 'caochun', def: 'ganning', flag: 'yiling_fight' }, actions: [{ do: 'unflag', set: 'yiling_fight' }, { do: 'flag', set: 'yiling_done' }, { do: 'move', officers: ['caochun', 'niujin'], city: 'jiangling' }] },

    // ───────── Nan Commandery ─────────
    {
      id: 'nan', trigger: 'week', when: { flag: 'yiling_done', notFlag: 'nan_siege', owner: { huarong: 'player', yiling: 'player' }, serves: { zhouyu: 'wu', caoren: 'wei' } },
      actions: [
        { do: 'flag', set: 'nan_siege' },
        { do: 'move', officers: ['caohong', 'caochun', 'niujin'], city: 'jiangling' },
        { do: 'camera', city: 'jiangling', distance: 36 },
        { do: 'narrate', lines: ['Cao Ren is penned in Nan Commandery, with the river on one side and Zhou Yu on the other three. One morning the gate is standing open.'] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Zhou Yu rides in under the arch to see why. There is a pit inside, and there are crossbows above it. He comes out with a bolt in his ribs.'],
          ['chengpu', 'It was poisoned. The surgeon says he is to lie still for a hundred days, and on no account be made angry.'],
          ['lusu', 'Then we had better not tell him anything at all.'],
          ['narrator', 'Every morning Niu Jin rides up to the camp and calls Zhou Yu names, from a list.'],
          ['zhouyu', 'What is that noise, Cheng Pu?'],
          ['chengpu', 'Drill, Commander.'],
          ['zhouyu', 'Our drill does not usually mention my mother.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'feign', kind: 'decision', who: 'zhouyu', place: 'jiangling',
          prompt: 'Cao Ren is waiting behind his wall to hear that Zhou Yu is dead of his wound. What does he hear?',
          options: [
            { label: 'That he is dead', zh: '詐', set: 'feigned', history: true, counsel: ['lumeng', 'White cloth on every tent, Commander, and weeping in shifts. He will come out for the body. I would.'],
              effects: [{ annal: 'Zhou Yu had himself mourned, so that Cao Ren would come out by night to rob the camp. Then he sat up.' }],
              actions: [
                { do: 'losses', officers: ['caoren', 'caohong', 'niujin'], troops: 0.72 },
                { do: 'dialogue', place: 'huarong', lines: [
                  ['narrator', 'Zhou Yu rides out, shouts once at the wall, and falls off his horse with blood on his chin. By noon the camp is all in white.'],
                  ['zhouyu', 'How do I look, Lü Meng?'],
                  ['lumeng', 'Like a dead man, Commander.', { mood: 'wry' }],
                  ['narrator', 'At the second watch, Cao Ren comes for the body with everything he has. There is nobody in the camp but the flags.'],
                ] },
                { do: 'flag', set: 'nan_fight' },
                NAN_FIGHT,
              ] },
            { label: 'That he is up, and riding', zh: '起', set: 'rode_out', counsel: ['chengpu', 'Let the men see you on a horse for one hour, Commander. I will hold the other side of it.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['chengpu', 5] }, { annal: 'With a poisoned bolt in his side, Zhou Yu got on his horse and rode along the whole line, so that Cao Ren could count him.' }],
              actions: [
                { do: 'rally', in: ['huarong', 'yiling', 'gongan', 'wulin'], faction: 'wu', troops: 0.3 },
                { do: 'dialogue', place: 'huarong', lines: [
                  ['zhouyu', 'Good morning, Cao Ren! I have come for the rest of the list!'],
                  ['narrator', 'The whole army hears it, and the noise goes along the lines like surf. Cao Ren has food for nine days. He opens the gate.'],
                ] },
                { do: 'flag', set: 'nan_fight' },
                NAN_FIGHT,
              ] },
          ] },
      ],
    },
    { id: 'nan_again', trigger: 'week', once: false, when: { flag: 'nan_fight' }, actions: [NAN_FIGHT] },
    {
      id: 'nan_battle', trigger: 'battle_start', once: false, when: { att: 'caoren', def: 'zhouyu', flag: 'nan_fight', choice: { feign: 0 } },
      actions: [{ do: 'battle', hero: LATE, foePower: 0.9, fate: 'fled', loseFate: 'fled', time: 'night', place: 'camp', title: 'The Late Zhou Yu', titleZh: '周郎詐死', music: 'duel',
        note: '<b>An empty camp, full of flags.</b> Cao Ren came to rob a funeral, and left half his men to carry the baggage. Shut the way behind him.' }],
    },
    {
      id: 'nan_battle_open', trigger: 'battle_start', once: false, when: { att: 'caoren', def: 'zhouyu', flag: 'nan_fight', choice: { feign: 1 } },
      actions: [{ do: 'battle', hero: LATE, fate: 'fled', loseFate: 'fled', time: 'day', place: 'camp', title: 'Cao Ren Opens the Gate', titleZh: '曹仁突圍', music: 'duel',
        note: '<b>Cao Ren wants the north road.</b> He has nine days of food and all of his men, and you are standing on it.' }],
    },
    {
      id: 'nan_lost', trigger: 'battle_end', when: { att: 'caoren', def: 'zhouyu', flag: 'nan_fight', winner: 'caoren' },
      actions: [
        { do: 'losses', officers: ['zhouyu', 'lumeng', 'taishici'], troops: 0.8 },
        { do: 'dialogue', place: 'huarong', lines: [
          ['narrator', 'Cao Ren goes through them like a cart through a fence. But he goes north, and he does not stop. Behind him Nan Commandery is empty.'],
        ] },
      ],
    },
    {
      id: 'nan_won', trigger: 'battle_end', when: { att: 'caoren', def: 'zhouyu', flag: 'nan_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ deed: ['zhouyu', 'Broke Cao Ren before Nan Commandery, with a poisoned bolt in his ribs.'] }] },
        { do: 'dialogue', place: 'huarong', lines: [
          ['narrator', 'Cao Ren gets away to the north with what is left of the night. He does not go back for his city, and there is nobody in it.'],
        ] },
      ],
    },
    {
      id: 'nan_done', trigger: 'battle_end', when: { att: 'caoren', def: 'zhouyu', flag: 'nan_fight' },
      actions: [
        { do: 'unflag', set: 'nan_fight' },
        { do: 'flag', set: 'nan_over' },
        ...['caoren', 'caohong', 'caochun', 'niujin'].map((officer) => ({ do: 'status', officer, status: 'reserve' })),
        { do: 'owner', city: 'jiangling', faction: 'shu' },
        { do: 'move', officer: 'zhaoyun', city: 'jiangling' },
        { do: 'ai', faction: 'wei', aggression: 0.05 },
        { do: 'camera', city: 'jiangling', distance: 32 },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', "At first light Zhou Yu rides up to take his city. There are flags on the wall already, and they are Liu Bei's."],
          ['zhaoyun', 'Forgive me, Commander. While you were fighting, Zhuge Liang sent me in by the west gate. I had my orders.'],
          ['zhouyu', 'We burned the fleet! We broke Cao Ren! We paid for this city, with a winter, and the grain, and the men!', { mood: 'angry' }],
          ['zhaoyun', 'He told me to say, "If I cannot take it, then help yourselves." He said that you would know the words.'],
          ['narrator', 'The surgeon had said that he was not to be made angry. The wound opens, and they catch him as he comes off the horse.'],
          ['zhouyu', 'If I do not kill that countryman with the fan, Lu Su, I shall never breathe properly again.', { mood: 'grief' }],
        ] },
        { do: 'losses', officer: 'zhouyu', hp: 0.5 },
        { do: 'effects', list: [{ annal: 'Zhou Yu broke Cao Ren, and Zhao Yun walked into Nan Commandery while he was doing it.' }] },
        { do: 'objective', text: 'Liu Bei\'s flags are on the walls of Nan Commandery. Settle with him who is to keep Jing.' },
      ],
    },

    // ───────── a loan ─────────
    {
      id: 'loan', trigger: 'week', when: { since: { nan_over: 1 }, notFlag: 'jing_over' },
      actions: [
        { do: 'flag', set: 'jing_over' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['lusu', 'We burned that fleet, sir, and you seem to have come away with three cities.'],
          ['zhugeliang', "They belong to Liu Qi, Lu Su. They were his father Liu Biao's. My lord is only looking after them for him."],
          ['lusu', 'Liu Qi is dying. I have seen him. What happens when he is dead?'],
          ['zhugeliang', 'Then my lord will need somewhere to stand, until he has taken the west. Call it a loan. I will write it out for you.'],
          ['lusu', '"Until we have found somewhere else." There is no date on this.'],
          ['zhugeliang', 'What a careful reader you are. Would you sign, as guarantor?', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'jing', kind: 'decision', place: 'chaisang',
          prompt: 'Lu Su has brought home a paper with no date on it. Zhou Yu would go and take Jing back tomorrow. What does Sun Quan write at the bottom?',
          options: [
            { label: 'Lent, as to a brother', zh: '借', set: 'jing_free', history: true, counsel: ['lusu', 'Hold that bank ourselves, and we hold it alone. Give Cao Cao a second enemy, my lord, and give him a house to live in.'],
              effects: [{ remember: 'jing_lent' }, { rep: { virtue: 3 } }, { loyalty: ['lusu', 6] }, { annal: 'On Lu Su\'s advice Sun Quan lent Jing to Liu Bei with a good grace. They say that Cao Cao was writing when he heard, and dropped his brush.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['sunquan', 'My father kept a jade seal that he could not use, and it cost him everything. I would sooner be owed a province than killed for one.'],
                  ['lusu', 'In the north, my lord, Cao Cao was writing a letter when they told him. He dropped the brush.'],
                ] },
                { do: 'supply', gold: 80, food: 100 },
              ] },
            { label: 'Lent. I am counting', zh: '記', set: 'jing_count', counsel: ['zhouyu', 'Put the date on it, my lord, and write it large. He has borrowed a great many cities. I never heard of one that he gave back.'],
              effects: [{ remember: 'jing_grudged' }, { rep: { dread: 2 } }, { loyalty: ['zhouyu', 6] }, { annal: 'Sun Quan lent Jing to Liu Bei, and wrote the day, the month, and the year at the bottom of the paper himself.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['sunquan', 'Somebody taught me to ask what a thing costs. Give me the brush. The day. The month. And every town, by name.'],
                  ['lusu', 'He will not like it, my lord.'],
                  ['sunquan', 'He is not meant to like it. He is meant to remember it.'],
                ] },
                { do: 'rally', in: ['gongan', 'baqiu', 'yiling'], faction: 'wu', troops: 0.25 },
              ] },
          ] },
      ],
    },

    // ───────── the bait ─────────
    {
      id: 'mother', trigger: 'week', when: { since: { jing_over: 1 }, notFlag: 'wed_over' },
      actions: [
        { do: 'narrate', lines: [
          'Liu Bei has lost his wife. Zhou Yu writes from his sickbed: offer him your sister. When he comes for the wedding, do not let him go home.',
        ] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['wuguotai', 'I have just been congratulated on my daughter\'s marriage, Quan. By a fishmonger. Is there something that you have forgotten to tell me?', { mood: 'angry' }],
          ['sunquan', 'It is only a plan, Mother. There is not going to be an actual wedding.'],
          ['wuguotai', 'Six commanderies, eighty-one counties, and the best you can do is hang your sister in the window to catch one town!', { mood: 'angry' }],
          ['qiaoguolao', 'The whole city knows it, my lady. His men have been buying sheep and silk since the morning. I must say, he is very well spoken.'],
          ['wuguotai', 'Ganlu Temple, tomorrow. If I do not like him, do as you please with him. If I do, he is my son-in-law, and you will stand up straight.'],
        ] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'Liu Bei comes to the temple with a silk coat on, and mail under it. Behind him Zhao Yun is counting the curtains.'],
          ['liubei', 'Madam, if you want Liu Bei\'s head, he is kneeling here in front of you. Only tell him first what he has done.'],
          ['wuguotai', 'Killed? ...Quan. Why are there men with axes in my corridor?', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'whose', kind: 'reaction', place: 'chaisang',
          prompt: 'Three hundred men with axes are trying to stand behind a curtain. Lady Wu would like to know whose idea this was.',
          options: [
            { label: 'It was Zhou Yu\'s', zh: '推', set: 'blamed_yu', history: true, counsel: ['qiaoguolao', 'Say something, my lord, and say it soon. She has picked up a candlestick.'],
              effects: [{ loyalty: ['zhouyu', -5] }, { annal: 'Asked whose plan it was to catch Liu Bei with a wedding, Sun Quan told his mother that it was Zhou Yu\'s, which was true.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['sunquan', "It was Zhou Yu's, Mother."],
                  ['wuguotai', 'Then Zhou Yu may come and explain it to me when he is well. And you may send those men home. They are breathing on my curtains.'],
                ] },
                { do: 'supply', gold: 120 },
                { do: 'toast', text: 'Lady Wu orders a proper wedding, and the city sends presents: 120 gold.' },
              ] },
            { label: 'It was mine', zh: '認', set: 'owned_plan', counsel: ['zhugejin', 'Zhou Yu is lying ill at Baqiu, my lord, and he has burned himself down for this house already. Take this one on yourself.'],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['zhouyu', 8] }, { annal: 'Asked whose plan it was to catch Liu Bei with a wedding, Sun Quan told his mother that it was his own, and she threw a candlestick at him.' }],
              actions: [
                { do: 'dialogue', place: 'chaisang', lines: [
                  ['sunquan', 'It was mine, Mother.'],
                  ['narrator', 'The candlestick misses him by a hand. It is generally agreed that she was not trying.'],
                  ['wuguotai', 'It was not. You were never so foolish by yourself. But it is the right answer.'],
                ] },
              ] },
          ] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['wuguotai', 'He is nearly fifty, and he has very odd ears. But he looked at me when he spoke. He will do.'],
          ['narrator', 'So there is a wedding. In the bridal chamber there are spears along the walls, and twenty maids with swords on.'],
          ['liubei', 'Is this... the custom here?'],
          ['sunshangxiang', 'Half your life on battlefields, and you are afraid of a few swords?', { mood: 'wry' }],
          ['liubei', 'I have been married before, my lady. I know when to be afraid.', { mood: 'wry' }],
          ['narrator', 'She laughs. Nobody had planned for that.'],
        ] },
        { do: 'flag', set: 'wed_over' },
      ],
    },
    {
      id: 'sandals', trigger: 'week', when: { since: { jing_over: 1 }, notFlag: 'wed_over', memory: 'liu_sun_wine' },
      actions: [{ do: 'dialogue', place: 'chaisang', lines: [
        ['sunquan', "You told me once how many sandals you could weave in a day, Lord Liu. I was nine, and you had walked to my father's camp with a jar of wine."],
        ['liubei', 'Six pairs. ...I remember. You told your father that I ought to be a lord. Nobody else had said so, that year.'],
      ] }],
    },
    {
      id: 'lady', trigger: 'week', when: { since: { wed_over: 1 }, notFlag: 'lady_over', serves: { zhouyu: 'wu', guanyu: 'shu' } },
      actions: [
        { do: 'flag', set: 'lady_over' },
        { do: 'join', officer: 'huangzhong', faction: 'shu', city: 'jiangling' },
        { do: 'join', officer: 'weiyan', faction: 'shu', city: 'jiangling' },
        { do: 'narrate', lines: [
          'Zhou Yu writes again. Then keep Liu Bei here with silk and music, until he forgets that he ever wanted Jing. For two months it works.',
          'On New Year\'s morning the bride and the groom go out to bow to the ancestors, by the river road, rather fast.',
        ] },
        { do: 'dialogue', place: 'sanjiang', lines: [
          ['sunquan', 'Gone? Both of them? Ding Feng, Xu Sheng, shut the road! Bring my sister home!', { mood: 'angry' }],
          ['narrator', 'They shut the road. A carriage comes up to it, and a hand moves the curtain.'],
          ['sunshangxiang', 'Ding Feng! Xu Sheng! What is this? A rebellion?', { mood: 'angry' }],
          ['xusheng', 'No, my lady! It is Commander Zhou\'s order, my lady!'],
          ['sunshangxiang', 'So you\'re afraid of Zhou Yu, and not of me? He can take your heads, can he? And who says that I can\'t take HIS?', { mood: 'angry' }],
          ['dingfeng', 'We never saw them, did we, Xu Sheng?'],
          ['xusheng', 'Saw whom?'],
        ] },
        { do: 'status', officer: 'sunshangxiang', status: 'reserve' }, // gone with her husband
        { do: 'dialogue', place: 'gongan', lines: [
          ['narrator', 'So Zhou Yu gets up off his bed and goes himself, with the fast boats. At Liu\'s Landing he is almost close enough to touch them.'],
          ['narrator', 'Then the reeds open, and Guan Yu is standing there with all his men.'],
        ] },
        { do: 'flag', set: 'lady_fight' },
        LADY_FIGHT,
      ],
    },
    { id: 'lady_again', trigger: 'week', once: false, when: { flag: 'lady_fight' }, actions: [LADY_FIGHT] },
    {
      id: 'lady_battle', trigger: 'battle_start', once: false, when: { att: 'zhouyu', def: 'guanyu', flag: 'lady_fight' },
      actions: [{ do: 'battle', foePower: 0.8, retreatAt: 0.5, fate: 'fled', loseFate: 'fled', time: 'dusk', place: 'river', title: 'The Lady Is Lost', titleZh: '賠了夫人',
        note: '<b>Guan Yu is only here until the boat is in the stream.</b> Hurt him badly enough, and he will get out of the way.' }],
    },
    {
      id: 'lady_won', trigger: 'battle_end', when: { att: 'zhouyu', def: 'guanyu', flag: 'lady_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ deed: ['zhouyu', 'Moved Guan Yu off a river bank, and found nothing behind him but the river.'] }] },
        { do: 'dialogue', place: 'gongan', lines: [
          ['narrator', 'Guan Yu gives ground politely, as he does everything. Out on the river behind him, a small boat is carrying Liu Bei and his bride away.'],
        ] },
      ],
    },
    {
      id: 'lady_lost', trigger: 'battle_end', when: { att: 'zhouyu', def: 'guanyu', flag: 'lady_fight', winner: 'guanyu' },
      actions: [{ do: 'dialogue', place: 'gongan', lines: [
        ['narrator', "Zhou Yu's men are driven back into their own boats. Out in the stream, the one with Liu Bei and his bride is nearly at the other bank."],
      ] }],
    },
    {
      id: 'lady_done', trigger: 'battle_end', when: { att: 'zhouyu', def: 'guanyu', flag: 'lady_fight' },
      actions: [
        { do: 'unflag', set: 'lady_fight' },
        { do: 'move', officer: 'guanyu', city: 'jiangling' },
        { do: 'effects', list: [{ annal: 'Sun Quan offered his sister to Liu Bei as bait, and Liu Bei went home with her. She drove the carriage.' }] },
        { do: 'dialogue', place: 'gongan', lines: [
          ['narrator', 'On the far bank, Liu Bei\'s soldiers have been taught something to shout, and shout it in time.'],
          ['narrator', '"Commander Zhou, what a clever plan! He has lost the lady, and the soldiers too!"'],
          ['zhouyu', 'Put me ashore. Put me ashore, I will...', { mood: 'angry' }],
          ['narrator', 'The wound opens again. This time it does not close.'],
        ] },
        { do: 'losses', officer: 'zhouyu', hp: 0.3 },
      ],
    },

    // ───────── Baqiu ─────────
    {
      id: 'baqiu_end', trigger: 'week', when: { since: { lady_over: 1 }, notFlag: 'zhou_home', serves: { zhouyu: 'wu' } },
      actions: [
        { do: 'camera', city: 'baqiu', distance: 32 },
        { do: 'narrate', lines: ['Zhou Yu says that he is going to conquer the west, and sets out with a map and a surgeon. He gets no farther than Baqiu.'] },
        { do: 'dialogue', place: 'baqiu', lines: [
          ['zhouyu', 'A brush, Lü Meng. "To my lord. Cao Cao is in the north, and has not finished. Liu Bei is next door, and he is not a tame tiger."', { mood: 'grave' }],
          ['zhouyu', '"Lu Su is honest, and sees a long way. Give him my command."', { mood: 'grave' }],
          ['lumeng', 'Lu Su? He argued with every single thing you did!'],
          ['zhouyu', 'Yes. I ought to have been told no more often. It is a gift, and I threw things at it.', { mood: 'wry' }],
          ['zhouyu', 'Since Heaven made Zhou Yu, why did it also have to make Zhuge Liang? ...Why?', { mood: 'grief' }],
          ['narrator', 'In the next room his wife is playing the zither, to give her hands something to do. She touches a wrong string.'],
          ['narrator', 'Zhou Yu turns his head to look, as he always did. He does not turn it back.'],
          ['xiaoqiao', 'Gongjin? ...Gongjin?', { mood: 'grief' }],
          ['narrator', 'Zhou Yu, called Gongjin. He was thirty-five. He was one month younger than Sun Ce, who had reminded him of it every day.'],
        ] },
        { do: 'status', officer: 'zhouyu', status: 'dead' },
        { do: 'item', item: 'gudingdao', to: 'sunquan' },
        { do: 'camera', city: 'chaisang', distance: 32 },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['sunquan', 'When my brother died, Zhou Yu came home and stood behind my chair in his armour, so that nobody should ask who was lord here.', { mood: 'grief' }],
          ['sunquan', 'Nobody ever did ask. Who is going to stand there now?', { mood: 'grief' }],
          ['chengpu', 'I was rude to him for a year, my lord, because he was young. He never once answered back.', { mood: 'grief' }],
          ['chengpu', 'To know Zhou Yu was like drinking old wine. One was drunk before one noticed.', { mood: 'grief' }],
          ['narrator', 'The officers have heard that Zhuge Liang is coming to the funeral, and they have kept their swords on.'],
          ['narrator', 'He walks in between them, dressed in white. He pours the wine himself, and kneels down on the stones.'],
          ['zhugeliang', 'We both wrote the same word on our hands, Zhou Yu: fire. I have not met anybody else who would have known it.', { mood: 'grief' }],
          ['zhugeliang', 'There is no one left who will understand what I am doing well enough to be angry at it. Whom am I to play against now?', { mood: 'grief' }],
          ['narrator', 'He weeps until the men who had meant to kill him are weeping too, and one of them goes and finds him a chair.'],
          ['lusu', 'Zhou Yu would have been so pleased.', { mood: 'grief' }],
          ['lusu', 'He would never have said so.', { mood: 'grief' }],
        ] },
        { do: 'effects', list: [{ annal: 'Zhou Yu died at Baqiu at thirty-five, and left his command to the man who had argued with him. Zhuge Liang wept at the bier, and meant it.' }] },
        { do: 'flag', set: 'zhou_home' },
      ],
    },

    // ───────── Night Talks ─────────
    {
      id: 'night_barn', trigger: 'week', when: { weekGte: 5, flag: 'clash_over', notFlag: 'beat_over' },
      actions: [
        { do: 'nighttalk', city: 'chibi', pair: ['zhouyu', 'lusu'], title: 'Two Barns', effects: [{ bond: ['zhouyu', 'lusu', 'friend'] }], lines: [
          ['narrator', 'Lamps on the water. Zhou Yu is tuning a zither that is already in tune.'],
          ['lusu', 'You came to my house to ask for grain. I had never seen you before. You had four hundred men behind you, and very good boots.'],
          ['zhouyu', 'You had two barns. I asked if you could spare a little. You pointed at one of them, and said, that one.'],
          ['lusu', 'I could not think how else to get rid of you.'],
          ['zhouyu', 'I told Sun Ce that night. I said, I have found a man who does not know how to be mean. He said, is he any good on a horse?'],
          ['lusu', 'And what did you say?'],
          ['zhouyu', 'I said that one could not have everything.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'night_back', trigger: 'week', when: { since: { beat_over: 1 }, notFlag: 'altar_up' },
      actions: [
        { do: 'nighttalk', city: 'chibi', pair: ['huanggai', 'handang'], title: 'Fifty Owed', effects: [{ bond: ['huanggai', 'handang', 'friend'] }], lines: [
          ['narrator', 'Huang Gai is lying on his face. Han Dang is putting ointment on his back, and is not being gentle, because he is furious.'],
          ['handang', 'Thirty years! Three lords! And that boy with his zither has you flogged like a horse thief. I will tell him what I think of him!'],
          ['huanggai', 'You will not. ...Han Dang. When the time comes, keep your boat near mine.'],
          ['handang', 'What time? Why?'],
          ['huanggai', 'I do not swim well in the winter.'],
          ['narrator', 'Han Dang\'s hand stops. He looks at the back for a while. Then he goes on, much more gently, and does not ask anything else.'],
        ] },
      ],
    },
    {
      id: 'night_sister', trigger: 'week', when: { since: { fire_over: 2 }, notFlag: 'nan_siege' },
      actions: [
        { do: 'nighttalk', city: 'chaisang', pair: ['sunquan', 'sunshangxiang'], title: 'The Spare Sword', effects: [{ loyalty: ['sunshangxiang', 5] }], lines: [
          ['narrator', 'The practice yard, late. Sun Quan has lost three bouts to his sister, and is looking for a reason.'],
          ['sunshangxiang', 'You drop your shoulder. Ce used to drop his too. He did it on purpose, and then he hit you.'],
          ['sunquan', 'I was never any good at this. Father said that Ce was to do the fighting, and I was to ask who wanted the war.'],
          ['sunshangxiang', 'And who wants me to sit in Chaisang while everybody else gets a war?'],
          ['sunquan', 'I do. I have run out of brothers I can spare. You are the one thing in this house that I am never going to use.'],
          ['sunshangxiang', 'Is that a promise?'],
          ['sunquan', 'Of course it is.'],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 21, notFlag: 'nan_siege' },
      actions: [{ do: 'dialogue', lines: [['chengpu', 'My lord, the snow is going, and Cao Ren still has a road open to the north. In four weeks he will have an army on it.']] }],
    },
  ],
};
