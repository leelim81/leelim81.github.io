// Chronicle, Wu path, Chapter 3: "The Little Conqueror" (195-199 AD).
// Sun Ce pawns the Imperial Seal to Yuan Shu for three thousand men and his father's veterans, meets Zhou Yu on
// the river bank with boats, burns the granary at Niuzhu, wrestles Taishi Ci down the side of Shenting Ridge,
// comes back from the dead at Moling, lets a prisoner walk away on his word, nearly loses his brother at
// Xuancheng, breaks with an emperor, and marries.
//
// Flags: boats (the river is open) · niu_over · feign_over · duel_over · grave_seen · jing_over (Taishi Ci's
// night) · gone_noon (he is out on his word) · xuan_over · pretender (Yuan Shu is an emperor) · baihu_talk ·
// jiangdong_won.
import { CAST, TREASURE, who } from '../cast.js';

// 1. The landing at Niuzhu: Zhang Ying on the beach, and smoke behind him.
const NIU_FIGHT = { do: 'fight', att: 'sunce', def: 'zhangying', road: ['liyang', 'niuzhu'], sup: { sunce: ['huanggai', 'chengpu'], zhangying: ['fanneng'] } };
const NIU_WHEN = { flag: 'boats', notFlag: 'niu_over', serves: { zhangying: 'liuyao', sunce: 'wu' }, owner: { niuzhu: 'liuyao' } };
const NIU = [
  { do: 'flag', set: 'niu_over' },
  { do: 'dialogue', place: 'niuzhu', lines: [
    ['narrator', 'Sun Ce means to cross the river at Niuzhu, where it is narrow. Zhang Ying is waiting on the beach with an army, and his granary behind him.'],
    ['zhangying', 'Is that Sun Jian\'s boy? Does his nurse know he has taken the boat out?', { pose: 'taunt' }],
    ['handang', 'Let me put an arrow through his hat, my lord. The hat is worth four coins and the arrow five, but I will pay the difference.'],
    ['zhouyu', 'He has watched the river all week, and never once looked behind him. Two gentlemen came to see me about that.'],
    ['jiangqin', 'Jiang Qin, sir, and this is Zhou Tai. We are in the river trade. Other people\'s, mostly.'],
    ['zhoutai', 'We have oil. He has a granary.'],
  ] },
  { do: 'choice', id: 'niuzhu', kind: 'decision', place: 'niuzhu',
    prompt: 'Zhang Ying holds the beach. Two river pirates offer to burn the granary behind him. How does Sun Ce cross?',
    options: [
      { label: 'Wait for the smoke, then land', zh: '火', set: 'niu_smoke', history: true, counsel: ['zhouyu', 'A man cannot face two ways, Sun Ce. Let him turn round to look at the fire, and then we land.'],
        effects: [{ loyalty: ['zhouyu', 3] }, { annal: 'Jiang Qin and Zhou Tai set fire to the granary at Niuzhu, and Sun Ce landed while Zhang Ying was looking at it.' }],
        actions: [
          { do: 'losses', officers: ['zhangying', 'fanneng'], troops: 0.75 },
          { do: 'dialogue', place: 'niuzhu', lines: [
            ['narrator', 'At noon a column of black smoke stands up behind the camp. A hundred helmets turn round on the beach, and then a thousand.'],
            ['sunce', 'Now! Row, you beautiful thieves, row!'],
          ] },
          { do: 'flag', set: 'niu_fight' },
          NIU_FIGHT,
        ] },
      { label: 'Keep the grain. Take the beach', zh: '糧', set: 'niu_grain', counsel: ['lvfan', 'A hundred thousand sacks, my lord. I would sooner count them than smell them burning.'],
        effects: [{ annal: 'Sun Ce would not burn the granary at Niuzhu. He took it off the beach instead, one sack and one spear at a time.' }],
        actions: [
          { do: 'dialogue', place: 'niuzhu', lines: [
            ['sunce', 'Burn it? I have five thousand men, and rice for four days. Go and guard that granary until I get there, and nobody lights anything!'],
            ['zhoutai', 'Pity.'],
          ] },
          { do: 'flag', set: 'niu_rice' },
          { do: 'flag', set: 'niu_fight' },
          NIU_FIGHT,
        ] },
    ] },
];
// 2. Shenting Ridge: the duel nobody wins.
const DUEL_FIGHT = { do: 'fight', att: 'taishici', def: 'sunce', road: ['qua', 'shenting'] };
// 3. Three fires round Jing County: Taishi Ci by night.
const JING_FIGHT = { do: 'fight', att: 'sunce', def: 'taishici', road: ['xuancheng', 'jingxian'], sup: { sunce: ['chenwu', 'huanggai'] } };
// 4. Xuancheng: half a wall, one boy, and Zhou Tai.
const XUAN_FIGHT = { do: 'fight', att: 'zulang', def: 'zhoutai', road: ['jingxian', 'xuancheng'] };
// 5. Lujiang: Yuan Shu's captains, and the last town.

const CUB = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.15, secs: 25, zh: '小霸王', en: 'THE LITTLE CONQUEROR', line: 'I am still here! Look at me! I am still here!' };
const SCARS = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.35, secs: 30, zh: '不退', en: 'NOT ONE STEP', line: 'Behind me, my lord. Stay behind me.' };

const WON = [
  { do: 'flag', set: 'jiangdong_won' },
  { do: 'camera', city: 'qua', distance: 36 },
  { do: 'dialogue', place: 'qua', lines: [
    ['narrator', "That autumn there is a double wedding at Qu'e. Sun Ce marries the elder of the two Qiao sisters, and Zhou Yu marries the younger."],
    ['daqiao', 'They told me I was to marry a tiger. I have been looking under the table for him all evening.'],
    ['sunce', 'He is here. He is on his best behaviour. It will not last.', { mood: 'wry' }],
    ['xiaoqiao', 'Sister, mine has corrected the flute player twice. Is that usual?'],
    ['zhouyu', 'He was flat, my lady. I turned round only the once.', { mood: 'wry' }],
    ['zhoutai', 'It was twice.'],
  ] },
  { do: 'narrate', lines: ["Late that night Sun Ce and Sun Quan walk up to their father's grave above the river, with a jug of wine and an old coat."] },
  { do: 'dialogue', place: 'qua', lines: [
    ['sunce', 'I said I would lay the whole of Jiangdong on his grave, Quan. Here it is, all six commanderies. Let us drink to it with him.', { mood: 'grave' }],
    ['sunquan_boy', 'He would ask whether you had saved any money to build more boats.', { mood: 'wry' }],
    ['sunce', 'What would you have told him?', { mood: 'grave' }],
    ['sunquan_boy', 'That you did in four years what he could not in twenty. And that six old lords would like you dead, and you still ride out alone.'],
    ['sunce', 'I am twenty-four years old, and I have never once been caught.'],
    ['sunquan_boy', 'No. Nor had he.'],
    ['narrator', 'Sun Ce does not laugh. He takes the coat, and looks at it, and puts it round the boy. It comes down to his knees now.', { mood: 'grave' }],
  ] },
];
const WON_WHEN = { notFlag: 'jiangdong_won', flag: 'honey_over', owner: { qua: 'player', wujun: 'player', kuaiji: 'player', lujiang: 'player' }, serves: { sunce: 'wu' } };

export default {
  id: 'wu_03_jiangdong',
  path: 'wu',
  chapter: 3,
  title: 'The Little Conqueror',
  zh: '小霸王',
  year: 195,
  player: 'wu',
  act: { n: 2, zh: '江東小霸', en: 'The Little Conqueror' },
  // the novel's own couplet, chapter 15
  couplet: { zh: '太史慈酣鬥小霸王　孫伯符大戰嚴白虎', en: 'Taishi Ci fights the Little Conqueror to a standstill. Sun Ce makes war on the White Tiger.' },
  blurb: 'Sun Ce is twenty. His father is dead, another lord has his soldiers, and all he owns is the Imperial Seal in a red box. He means to buy an army with it, and conquer the land south of the river.',
  region: { lon: [115.9, 121.7], lat: [29.2, 33.2] },
  camera: { city: 'liyang', distance: 52 },
  resources: { gold: 120, food: 260 },
  castleScale: 0.78,
  ending: { victory: { zh: '江東大定', city: 'qua' }, defeat: { zh: '江東夢斷', city: 'liyang' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Ce', title: 'House of Sun', zh: '孫', ruler: 'sunce', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'liyang', ai: 'player' },
    liuyao: { id: 'liuyao', name: 'Liu Yao', title: 'Governor of Yang', zh: '劉', ruler: 'liuyao', color: '#5f78a8', color2: '#b0bcd8', major: true, capital: 'qua', ai: 'normal', aggression: 0.4, graceWeeks: 5, maxPlans: 1, maxAttackers: 3 },
    yanbaihu: { id: 'yanbaihu', name: 'Yan Baihu', title: 'The White Tiger', zh: '嚴', ruler: 'yanbaihu', color: '#a8a894', color2: '#f0f0e0', major: false, capital: 'wujun', ai: 'normal', aggression: 0.35, graceWeeks: 9, maxPlans: 1, maxAttackers: 2 },
    shanyue: { id: 'shanyue', name: 'Zu Lang', title: 'The Hill People', zh: '越', ruler: 'zulang', color: '#7a8a3a', color2: '#c8d060', major: false, capital: 'jingxian', ai: 'passive' },
    wanglang: { id: 'wanglang', name: 'Wang Lang', title: 'Prefect of Kuaiji', zh: '王', ruler: 'wanglang', color: '#8a6a8a', color2: '#d0b8d0', major: false, capital: 'kuaiji', ai: 'defensive', aggression: 0.15, graceWeeks: 12 },
    yuanshu: { id: 'yuanshu', name: 'Yuan Shu', title: 'Lord of Shouchun', zh: '袁', ruler: 'yuanshu', color: '#c78a3a', color2: '#f0c88a', major: false, capital: 'shouchun', ai: 'normal', aggression: 0 },
  },
  relations: [['wu', 'yuanshu', 'ally'], ['liuyao', 'yanbaihu', 'ally'], ['liuyao', 'wanglang', 'ally'], ['yanbaihu', 'wanglang', 'ally'], ['shanyue', 'yanbaihu', 'ally'], ['shanyue', 'liuyao', 'ally'], ['shanyue', 'wanglang', 'ally']],

  // The Yangtze runs north here, so that the far bank is the east: Jiangdong. Lake Tai sits in the middle of it.
  cities: [
    { id: 'liyang', name: 'Liyang', zh: '歷陽', lon: 118.0, lat: 31.88, size: 2, kind: 'city', role: 'port', owner: 'wu', fort: 3 },
    { id: 'niuzhu', name: 'Niuzhu', zh: '牛渚', lon: 118.6, lat: 31.15, size: 1, kind: 'camp', role: 'granary', owner: 'liuyao', fort: 3 },
    { id: 'jianye', name: 'Moling', zh: '秣陵', lon: 119.15, lat: 32.0, size: 2, kind: 'city', role: 'port', owner: 'liuyao', fort: 4 },
    { id: 'shenting', name: 'Shenting Ridge', zh: '神亭嶺', lon: 119.63, lat: 31.07, size: 1, kind: 'camp', role: 'camp', owner: 'liuyao', fort: 2 },
    { id: 'qua', name: 'Qu\'e', zh: '曲阿', lon: 120.2, lat: 31.8, size: 2, kind: 'city', role: 'metro', owner: 'liuyao', fort: 4 },
    { id: 'jingxian', name: 'Jing County', zh: '涇縣', lon: 118.1, lat: 30.05, size: 1, kind: 'city', role: 'barracks', owner: 'shanyue', fort: 2 },
    { id: 'xuancheng', name: 'Xuancheng', zh: '宣城', lon: 119.1, lat: 30.2, size: 1, kind: 'city', role: 'farm', owner: 'liuyao', fort: 1 },
    { id: 'wujun', name: 'Wu', zh: '吳郡', lon: 121.0, lat: 31.2, size: 2, kind: 'city', role: 'market', owner: 'yanbaihu', fort: 4 },
    { id: 'wucheng', name: 'Wucheng', zh: '烏程', lon: 120.2, lat: 30.35, size: 1, kind: 'city', role: 'farm', owner: 'yanbaihu', fort: 3 },
    { id: 'kuaiji', name: 'Kuaiji', zh: '會稽', lon: 120.9, lat: 29.65, size: 2, kind: 'city', role: 'metro', owner: 'wanglang', fort: 5 },
    { id: 'lujiang', name: 'Lujiang', zh: '廬江', lon: 117.2, lat: 30.95, size: 2, kind: 'city', role: 'market', owner: 'yuanshu', fort: 4 },
    { id: 'shouchun', name: 'Shouchun', zh: '壽春', lon: 116.6, lat: 32.75, size: 3, kind: 'city', role: 'metro', owner: 'yuanshu', fort: 5 },
  ],
  roads: [
    ['liyang', 'niuzhu', { lock: 'boats' }], ['liyang', 'jianye', { lock: 'niu_done' }], ['niuzhu', 'jianye'], ['niuzhu', 'shenting'], ['jianye', 'shenting'], ['jianye', 'qua'], ['shenting', 'qua'],
    ['niuzhu', 'xuancheng'], ['xuancheng', 'jingxian', { lock: 'hills_open' }], ['xuancheng', 'shenting'], ['xuancheng', 'wucheng'], ['qua', 'wujun'], ['wujun', 'wucheng'], ['wucheng', 'kuaiji'], ['wujun', 'kuaiji'],
    ['liyang', 'lujiang', { lock: 'honey_over' }], ['liyang', 'shouchun', { lock: 'pretender' }], ['lujiang', 'shouchun', { lock: 'never' }],
  ],

  officers: [
    { id: 'sunce', faction: 'wu', city: 'liyang', lv: 12, elusive: true, items: ['gudingdao', 'imperialseal'], quote: 'My father was the Tiger. They have not decided what I am yet. Let us help them.' },
    { ...CAST.chengpu, faction: 'wu', city: 'liyang', lv: 11 },
    { id: 'huanggai', faction: 'wu', city: 'liyang', lv: 11 },
    { ...CAST.handang, faction: 'wu', city: 'liyang', lv: 10 },
    { ...CAST.zhuzhi, faction: 'wu', city: 'liyang', lv: 9 },
    { ...CAST.sunben, faction: null, status: 'hidden', city: 'niuzhu', lv: 11, find: 'story' },
    { ...CAST.zumao, faction: null, status: 'hidden', city: 'liyang', lv: 9, find: 'story' }, // `zumao_here`
    { id: 'zhouyu', faction: null, status: 'hidden', city: 'liyang', lv: 12, find: 'story' },
    { ...CAST.zhangzhao, faction: null, status: 'hidden', city: 'liyang', lv: 9, find: 'story' },
    { ...CAST.zhanghong, faction: null, status: 'hidden', city: 'liyang', lv: 9, find: 'story' },
    { ...CAST.jiangqin, faction: null, status: 'hidden', city: 'niuzhu', lv: 10, find: 'story' },
    { id: 'zhoutai', faction: null, status: 'hidden', city: 'niuzhu', lv: 11, elusive: true, find: 'story' },
    { ...CAST.chenwu, faction: null, status: 'hidden', city: 'jianye', lv: 10, find: 'story' },
    { ...CAST.lingcao, faction: null, status: 'hidden', city: 'wucheng', lv: 10, find: 'story' },
    { ...CAST.dongxi, faction: null, status: 'hidden', city: 'kuaiji', lv: 11, find: 'story' },
    { id: 'daqiao', faction: null, status: 'hidden', city: 'lujiang', lv: 8, find: 'story' },
    { id: 'xiaoqiao', faction: null, status: 'hidden', city: 'lujiang', lv: 8, find: 'story' },
    // Liu Yao, who has his office from the Son of Heaven
    { ...CAST.liuyao, faction: 'liuyao', city: 'qua', lv: 13, hold: true },
    { id: 'taishici', faction: 'liuyao', city: 'qua', lv: 15, quote: 'A man is given one life and one word. I have been careful with both.' },
    { ...CAST.zhangying, faction: 'liuyao', city: 'niuzhu', lv: 12, hold: true },
    { id: 'fanneng', faction: 'liuyao', city: 'niuzhu', lv: 11, name: 'Fan Neng', zh: '樊能', war: 72, lead: 58, int: 30, troops: ['spear', 'cavalry'], special: { name: 'Hengjiang Lance', zh: '橫江槍', kind: 'pierce', power: 0.85 }, look: { body: 'heavy', skin: '#d9a77f', armor: '#6a7a9a', trim: '#b0bcd8', cloth: '#3a4460', helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'I shall come up behind him. He will never hear me.' },
    { id: 'zerong', faction: 'liuyao', city: 'jianye', lv: 13, name: 'Ze Rong', zh: '笮融', war: 64, lead: 66, int: 58, troops: ['shield', 'archer'], special: { name: 'Bronze Buddha', zh: '銅佛金身', kind: 'rally', power: 0.85 }, look: { body: 'heavy', skin: '#e3b48c', armor: '#8a7a3a', trim: '#e0c860', cloth: '#4a4420', helm: 'cap', hair: '#1a1410', beard: 'goatee', weapon: 'mace', mount: 'horse', horse: '#4a3a2a', cape: true }, quote: 'I feed five thousand at my temple. They bring their own spears.' },
    { id: 'xueli', faction: 'liuyao', city: 'jianye', lv: 12, name: 'Xue Li', zh: '薛禮', war: 68, lead: 66, int: 50, troops: ['spear', 'shield'], special: { name: 'Prefect of Pengcheng', zh: '彭城舊守', kind: 'sweep', power: 0.85 }, look: { body: 'male', skin: '#e3b48c', armor: '#6a7a9a', trim: '#b0bcd8', cloth: '#3a4460', helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'I have been driven out of one city already. I did not enjoy it.' },
    // the hills and the lake
    { ...CAST.yanbaihu, faction: 'yanbaihu', city: 'wujun', lv: 15, hold: true },
    { id: 'yanyu', faction: 'yanbaihu', city: 'wujun', lv: 14, name: 'Yan Yu', zh: '嚴輿', war: 73, lead: 58, int: 40, troops: ['sword', 'spear'], special: { name: 'Tiger\'s Brother', zh: '楓橋橫刀', kind: 'sweep', power: 0.9 }, look: { body: 'heavy', skin: '#cf9a6e', armor: '#8a8a80', trim: '#e0e0d0', cloth: '#4a4a44', helm: 'bandana', hair: '#1a1410', beard: 'full', weapon: 'sword', mount: 'horse', horse: '#5a4a3a', cape: false }, quote: 'My brother is the tiger. I am the part that jumps.' },
    { id: 'zulang', faction: 'shanyue', city: 'jingxian', lv: 14, name: 'Zu Lang', zh: '祖郎', war: 79, lead: 72, int: 48, troops: ['spear', 'archer'], special: { name: 'The Hills Come Down', zh: '山越出谷', kind: 'stampede', power: 1.0 }, look: { body: 'heavy', skin: '#b87a50', armor: '#5a4a2a', trim: '#b89a5a', cloth: '#3a3a1e', helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#2a2018', cape: false }, quote: 'Lords come up this valley every ten years. The valley is still here.' },
    { id: 'xuzhao', faction: 'yanbaihu', city: 'wucheng', lv: 13, name: 'Xu Zhao', zh: '許昭', war: 70, lead: 66, int: 46, troops: ['shield', 'archer'], special: { name: 'A Friend in Trouble', zh: '收留故友', kind: 'rally', power: 0.8 }, look: { body: 'heavy', skin: '#cf9a6e', armor: '#8a8a80', trim: '#e0e0d0', cloth: '#4a4a44', helm: 'cap', hair: '#1a1410', beard: 'full', weapon: 'mace', mount: 'horse', horse: '#5a4a3a', cape: false }, quote: 'A friend came to my door with an army after him. What would you have done?' },
    { ...CAST.wanglang, faction: 'wanglang', city: 'kuaiji', lv: 15, hold: true },
    { id: 'zhouxin', faction: 'wanglang', city: 'kuaiji', lv: 15, name: 'Zhou Xin', zh: '周昕', war: 71, lead: 73, int: 62, troops: ['shield', 'archer'], special: { name: 'Wall at Guling', zh: '固陵堅壘', kind: 'sweep', power: 0.9 }, look: { body: 'male', skin: '#e3b48c', armor: '#7a5a7a', trim: '#d0b8d0', cloth: '#40304a', helm: 'plume', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#6a5a4a', cape: true }, quote: 'He cannot cross at Guling. So he will not cross at all.' },
    // the lender
    { id: 'yuanshu', faction: 'yuanshu', city: 'shouchun', lv: 15, hold: true },
    { id: 'jiling', faction: 'yuanshu', city: 'shouchun', lv: 15 },
    { id: 'leibo', faction: 'yuanshu', city: 'lujiang', lv: 16, hold: true },
    { id: 'chenlan', faction: 'yuanshu', city: 'lujiang', lv: 16, hold: true },
  ],
  npcs: [who('sunquan_boy', 'wu', 'Sun Quan'), who('wuguotai', 'wu'), who('lvfan', 'wu'), who('qiaoguolao'), who('huatuo'), who('xugong')],

  items: [TREASURE.gudingdao, 'imperialseal', 'artofwar',
    { id: 'taishicihelm', name: 'Taishi Ci\'s Helmet', zh: '子義兜鍪', stat: 'lead', bonus: 4, desc: 'Pulled off his head on Shenting Ridge. It does not quite fit, and Sun Ce will not say so.' },
    { id: 'sunceshalberd', name: 'Sun Ce\'s Short Halberd', zh: '伯符短戟', stat: 'war', bonus: 4, desc: 'Pulled off his back on Shenting Ridge. Taishi Ci has kept it very clean.' }],
  treasury: [],

  objectives: {
    text: 'Cross the river. Take Qu\'e from Liu Yao, Wu from the White Tiger, Kuaiji from Wang Lang, and last of all Lujiang.',
    win: [{ type: 'flag', flag: 'jiangdong_won', towns: ['qua', 'wujun', 'kuaiji', 'lujiang'], text: 'Take Qu\'e, Wu, Kuaiji, and Lujiang' }],
    lose: [
      { type: 'lose_city', city: 'liyang', text: 'Liyang has fallen, and the boats with it. A conqueror with no way back over the river is only a trespasser.' },
      { type: 'deadline', week: 31, text: 'The old lords of Jiangdong have had time to write to one another. Sun Ce is a young man with borrowed soldiers again, and the lender wants them back.' },
    ],
  },

  difficulty: { easy: { enemyPower: 1 }, normal: { enemyPower: 1.35, storyPower: 1.15 }, hard: { enemyPower: 1.7, enemyRecruit: 1.25, storyPower: 1.42 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: 'Sun Ce has taken six commanderies in four years. In the villages they have stopped barring the doors when they hear his horse, and come out instead to look at him. They call him the Little Conqueror. He pretends not to like it.',
    teaser: 'The prefect Xu Gong has written to Cao Cao in secret: Sun Ce is dangerous, and must be destroyed. Whose life will that letter cost? Listen to the next chapter: Avenging the Tiger.',
    defeat: 'He had crossed the river with everything he owned. The river did not give any of it back.',
  },

  onMemory: {
    seal_sun: { line: ['narrator', "The Imperial Seal lies in a red box under Sun Ce's bed. It has bought him nothing yet, and it has cost him his father."] },
    tiger_stood: { line: ['narrator', 'The veterans still tell it to the recruits: how Sun Jian was still on his feet on Mount Xian, under the arrows, when help came too late.'] },
  },

  events: [
    // ───────── a son like that ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'It is four years since Sun Jian was killed. Yuan Shu, who rules in Shouchun, has taken over his soldiers, and his eldest son with them.',
          "Sun Ce is twenty years old, and wins Yuan Shu's battles for him. He is thanked for each of them, and given nothing.",
        ] },
        { do: 'dialogue', place: 'shouchun', lines: [
          ['yuanshu', 'If I had a son like Sun Ce, I could die without a complaint in the world!'],
          ['sunce', 'You promised me Jiujiang, my lord. And then you promised me Lujiang. I took it for you, and you gave it to Liu Xun.', { mood: 'grave' }],
          ['yuanshu', 'Did I? Well. A son would understand. Sit down lower, dear boy, you are in the draught.'],
          ['narrator', "That night Sun Ce walks up and down in his courtyard under the moon. A friend of his father's finds him crying, and he is furious about it."],
          ['zhuzhi', 'Your father used to ask me things, young lord, when he was in that state. What are we asking?'],
          ['sunce', 'How a man gets an army back from someone who is fond of him.', { mood: 'grief' }],
          ['lvfan', 'You have the one thing on earth he wants, the Imperial Seal. He has never taken his eyes off your luggage.'],
        ] },
        { do: 'dialogue', place: 'liyang', lines: [
          ['narrator', 'The red box is on the table. Sun Quan is thirteen. He has come down for a cup of water, and has been standing there for some time.'],
          ['sunquan_boy', 'It is something to sell, not a crown to wear. I told Father so when I was nine. He kept it, and now he is dead.'],
          ['sunce', 'And to whom would you sell it, Quan?', { mood: 'grave' }],
          ['sunquan_boy', 'To Yuan Shu, and soon. He wants to be emperor. Nobody else is mad enough to pay for it, and he might get better.'],
        ] },
        { do: 'choice', id: 'pawn', kind: 'decision', place: 'shouchun',
          prompt: 'Yuan Shu has wanted the Imperial Seal all his life. Sun Ce brings it to him in its red box. How does he ask?',
          options: [
            { label: 'Kneel, and leave him a pledge', zh: '質', set: 'pawn_kneel', history: true, counsel: ['lvfan', 'Say that you must rescue your uncle over the river, and leave the Seal as a pledge. Once it is in his hands, he will not ask for you back.'],
              effects: [{ annal: 'Sun Ce left the Imperial Seal with Yuan Shu as a pledge, and rode off to rescue his uncle with three thousand men and his father\'s veterans.' }],
              actions: [
                { do: 'dialogue', place: 'shouchun', lines: [
                  ['sunce', 'My uncle is hard pressed over the river, my lord. Lend me men. If I do not come back, at least this will be in good hands.', { mood: 'grief' }],
                  ['yuanshu', 'I do not want it, of course! I will only look after it. Three thousand men, five hundred horses, and those old soldiers. Is that enough?'],
                  ['narrator', 'He has already got the lid off.'],
                ] },
                { do: 'rally', in: 'liyang', faction: 'wu', troops: 0.4 },
                { do: 'supply', food: 60 },
                { do: 'toast', text: 'Yuan Shu lends three thousand men: fresh ranks at Liyang and 60 food.' },
              ] },
            { label: 'Name a price and count it', zh: '價', set: 'pawn_price', counsel: ['sunquan_boy', 'He weighs everything he gives. So bring a scale.'],
              effects: [{ rep: { dread: 2 } }, { annal: 'Sun Ce sold the Imperial Seal to Yuan Shu for silver, and counted it in front of him, twice.' }],
              actions: [
                { do: 'dialogue', place: 'shouchun', lines: [
                  ['sunce', 'My father\'s men, my father\'s officers, and two hundred in silver. I will wait while it is weighed.'],
                  ['yuanshu', 'You have been spending time with merchants.', { mood: 'angry' }],
                  ['sunce', 'With my brother, my lord. He is thirteen.', { mood: 'wry' }],
                ] },
                { do: 'supply', gold: 200 },
                { do: 'toast', text: 'Yuan Shu pays 200 gold, and lets the old soldiers go in their old boots.' },
              ] },
          ] },
        { do: 'item', item: 'imperialseal', to: 'yuanshu', take: true },
        { do: 'objective', text: 'Boats are the trouble. Wait at Liyang for a friend who has some, then cross to Niuzhu.' },
      ],
    },
    {
      id: 'zhouyu_comes', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'join', officer: 'zhouyu', faction: 'wu', city: 'liyang', troops: 1 },
        { do: 'flag', set: 'boats' },
        { do: 'dialogue', place: 'liyang', lines: [
          ['narrator', "On the road to Liyang a column is coming the other way. At its head is Sun Ce's oldest friend, Zhou Yu, who has stopped to listen to a lark."],
          ['sunce', 'Zhou Yu!'],
          ['zhouyu', "Sun Ce. You wrote that you had an army and no boats. I have my uncle's boats. I may not have mentioned it to my uncle.", { mood: 'wry' }],
          ['sunce', 'We were ten years old. You gave my mother half your house, and I broke the other half.'],
          ['zhouyu', 'You were born one month before me. I have been clearing up after you ever since.'],
          ['sunce', 'Now that I have you, it is done. The rest is only fighting.'],
          ['zhouyu', 'Only fighting? Listen to him! Two men called Zhang live near here, and answer nobody\'s letters. You will need them both.'],
        ] },
        { do: 'effects', list: [{ bond: ['sunce', 'zhouyu', 'friend'] }, { annal: 'Zhou Yu met Sun Ce on the road to Liyang with men, grain, and his uncle\'s boats.' }] },
        { do: 'objective', text: 'The boats are here. Cross to Niuzhu, then take Moling and Qu\'e.', towns: ['niuzhu', 'jianye', 'qua'], then: 'The south bank is yours, from Niuzhu to Qu\'e. Liu Yao\'s last men have gone up into the hills with Taishi Ci.' },
      ],
    },
    {
      id: 'zumao_here', trigger: 'week', when: { week: 2, memory: 'zumao_lives' },
      actions: [
        { do: 'join', officer: 'zumao', faction: 'wu', city: 'liyang', troops: 0.6 },
        { do: 'toast', text: 'Zu Mao rides in with the baggage. He is wearing the red headscarf, and dares anyone to mention it.' },
      ],
    },
    {
      id: 'two_zhangs', trigger: 'week', when: { weekGte: 3, notFlag: 'zhangs_over', serves: { sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'zhangs_over' },
        { do: 'dialogue', place: 'liyang', lines: [
          ['narrator', 'Sun Ce has written to the scholar Zhang Zhao, asking him to serve. Zhang Zhao sends the letter back, with the grammar corrected.'],
          ['chengpu', 'He is a scholar, my lord. He has refused better houses than ours. He refused Tao Qian, and was locked up for it.'],
        ] },
        { do: 'choice', id: 'zhangs', kind: 'decision', place: 'liyang',
          prompt: 'The two Zhangs, the wisest men on the river, will not come to a soldier\'s call. How does Sun Ce answer that?',
          options: [
            { label: 'Go to their door myself', zh: '訪', set: 'zhangs_door', history: true, counsel: ['zhouyu', 'Leave the horse at the end of the lane, and the sword on the horse.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Sun Ce walked to the two Zhangs\' doors himself, without his sword, and they came out of them.' }],
              actions: [
                { do: 'dialogue', place: 'liyang', lines: [
                  ['zhangzhao', 'You are late. You are muddy. And your second paragraph had no verb in it.'],
                  ['sunce', 'Yes, sir. That is why I have come. I can take a city, but I cannot write to one.'],
                  ['zhangzhao', 'Hm. ...Zhang Hong! Get your coat. This one listens.'],
                ] },
                { do: 'join', officer: 'zhangzhao', faction: 'wu', city: 'liyang', troops: 0.7 },
                { do: 'join', officer: 'zhanghong', faction: 'wu', city: 'liyang', troops: 0.7 },
              ] },
            { label: 'Send gold, and keep drilling', zh: '聘', set: 'zhangs_gold', counsel: ['huanggai', 'You are a general, my lord, not a tutor\'s boy. Send him a cart, and let him find you.'],
              effects: [{ annal: 'Sun Ce sent the two Zhangs a cart of silk. One of them sent it back. The other came to complain about it, and stayed.' }],
              actions: [
                { do: 'supply', gold: -40 },
                { do: 'rally', in: 'liyang', faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'liyang', lines: [
                  ['zhanghong', 'I am Zhang Hong, my lord. Zhang Zhao sends you back your silk, and says the colour is loud. I have kept mine, and here I am.'],
                ] },
                { do: 'join', officer: 'zhanghong', faction: 'wu', city: 'liyang', troops: 0.7 },
                { do: 'toast', text: 'Zhang Hong joins for 40 gold. The army has not lost a day at its drill.' },
              ] },
          ] },
      ],
    },

    // ───────── over the river ─────────
    { id: 'niuzhu_cross', trigger: 'march', when: { through: 'niuzhu', ...NIU_WHEN }, actions: NIU },
    { id: 'niuzhu_week', trigger: 'week', when: { weekGte: 5, ...NIU_WHEN }, actions: NIU },
    { id: 'niuzhu_again', trigger: 'week', once: false, when: { flag: 'niu_fight' }, actions: [NIU_FIGHT] },
    {
      id: 'niuzhu_battle', trigger: 'battle_start', once: false, when: { att: 'sunce', def: 'zhangying', flag: 'niu_fight' },
      actions: [{ do: 'battle', hero: CUB, fate: 'fled', loseFate: 'fled', time: 'day', place: 'river', title: 'The Granary at Niuzhu', titleZh: '牛渚登岸' }],
    },
    {
      id: 'niuzhu_won', trigger: 'battle_end', when: { att: 'sunce', def: 'zhangying', flag: 'niu_fight', winnerSide: 'player' },
      actions: [
        { do: 'owner', city: 'niuzhu', faction: 'wu' },
        { do: 'move', officers: ['zhangying', 'fanneng'], city: 'shenting' },
        { do: 'effects', list: [{ annal: 'Sun Ce landed at Niuzhu, and the whole of Jiangdong heard the noise.' }] },
        { do: 'dialogue', place: 'niuzhu', lines: [
          ['narrator', "By evening the beach is Sun Ce's. He is standing on it, soaked to the waist, laughing, because it is Jiangdong."],
          ['chengpu', 'Your father stood just like that at Qiantang, my lord. He had seaweed on him too.'],
          ['sunce', 'Four old generals, and now two pirates! At this rate I shall need a longer dinner table!', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'niuzhu_lost', trigger: 'battle_end', when: { att: 'sunce', def: 'zhangying', flag: 'niu_fight', winner: 'zhangying' },
      actions: [{ do: 'dialogue', place: 'liyang', lines: [
        ['handang', 'They were three deep on the sand, my lord, and we were one deep in the water.'],
        ['zhouyu', 'So we know how many they are. That is worth getting wet for. Tomorrow we go in lower down, on foot, with the sun behind us.'],
      ] }],
    },
    {
      id: 'niuzhu_rice', trigger: 'capture', when: { city: 'niuzhu', to: 'player', flag: 'niu_rice' },
      actions: [{ do: 'supply', food: 150 }, { do: 'toast', text: 'The granary at Niuzhu is whole: 150 food. Zhou Tai was sitting on the door.' }],
    },
    {
      id: 'niuzhu_done', trigger: 'battle_end', when: { att: 'sunce', def: 'zhangying', flag: 'niu_fight' },
      actions: [
        { do: 'unflag', set: 'niu_fight' },
        { do: 'flag', set: 'niu_done' },
        { do: 'join', officer: 'jiangqin', faction: 'wu', city: 'liyang', troops: 0.8 },
        { do: 'join', officer: 'zhoutai', faction: 'wu', city: 'liyang', troops: 0.8 },
        { do: 'join', officer: 'sunben', faction: 'wu', city: 'liyang', troops: 0.6 },
        { do: 'toast', text: 'Jiang Qin and Zhou Tai join. Sun Ben comes in with what is left of Uncle Wu\'s army.' },
      ],
    },
    // The story keeps these two out of a cage until it is ready for them.
    { id: 'taishici_slips', trigger: 'battle_start', once: false, when: { officer: 'taishici', player: true, notFlag: 'jing_over' }, actions: [{ do: 'battle', fate: 'fled' }] },
    { id: 'liuyao_slips', trigger: 'battle_start', once: false, when: { officer: 'liuyao', player: true }, actions: [{ do: 'battle', fate: 'fled' }] },
    { id: 'baihu_slips', trigger: 'battle_start', once: false, when: { officer: 'yanbaihu', player: true }, actions: [{ do: 'battle', fate: 'fled' }] },

    // ───────── Shenting Ridge ─────────
    {
      id: 'ridge', trigger: 'week', when: { since: { niu_done: 1 }, notFlag: 'duel_over', serves: { taishici: 'liuyao', sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'duel_over' },
        { do: 'camera', city: 'shenting', distance: 34 },
        { do: 'dialogue', place: 'shenting', lines: [
          ['narrator', 'On Shenting Ridge there is an old shrine to the emperor who restored the Han. Sun Ce wants to light a stick of incense in it.'],
          ['chengpu', 'It is on the enemy\'s side of the hill, my lord.'],
          ['sunce', 'So is everything! Twelve riders. We\'ll be back before they\'ve finished arguing about whether to chase us.'],
          ['liuyao', 'Sun Ce, on that ridge, with twelve riders? It is bait. Nobody is to go near him.'],
          ['taishici', 'He is on that ridge with twelve men, looking at the view! If we do not take him now, when shall we? Whoever has the courage, come with me!', { mood: 'angry' }],
          ['narrator', 'One man goes with him. He is a very junior officer, and everybody else laughs.'],
          ['taishici', 'Which of you is Sun Ce?'],
          ['sunce', 'Who is asking?'],
          ['taishici', 'Taishi Ci of Donglai. I have only come to catch the one.'],
          ['sunce', 'Here I am. You may both come at once. If I am afraid of two, my name is not Sun Ce!', { pose: 'taunt' }],
        ] },
        { do: 'flag', set: 'ridge_fight' },
        DUEL_FIGHT,
      ],
    },
    { id: 'ridge_again', trigger: 'week', once: false, when: { flag: 'ridge_fight' }, actions: [DUEL_FIGHT] },
    {
      id: 'ridge_battle', trigger: 'battle_start', once: false, when: { att: 'taishici', def: 'sunce', flag: 'ridge_fight' },
      actions: [{ do: 'battle', duel: true, left: 'sunce', retreatAt: 0.35, fate: 'fled', loseFate: 'fled', time: 'day', weather: 'leaves', place: 'pass', title: 'The Duel on Shenting Ridge', titleZh: '神亭酣鬥', music: 'duel' }],
    },
    {
      id: 'ridge_done', trigger: 'battle_end', when: { att: 'taishici', def: 'sunce', flag: 'ridge_fight' },
      actions: [
        { do: 'unflag', set: 'ridge_fight' },
        { do: 'item', item: 'taishicihelm', to: 'sunce' },
        { do: 'item', item: 'sunceshalberd', to: 'taishici' },
        { do: 'effects', list: [{ deed: ['sunce', 'Fought Taishi Ci down the side of Shenting Ridge, and came home in his helmet.'] }, { deed: ['taishici', 'Fought Sun Ce down the side of Shenting Ridge, and came home with his halberd.'] },
          { annal: 'Sun Ce and Taishi Ci fought a hundred passes on Shenting Ridge, on horseback, on foot, and finally by hand. Neither of them won.' }] },
        { do: 'dialogue', place: 'shenting', lines: [
          ['narrator', 'Sun Ce and Taishi Ci lose their spears, and then their horses. They roll down the hill together, hitting each other with whatever they can.'],
          ['narrator', 'Both armies come running over the ridge to save them, and it begins to rain.'],
          ['narrator', "When they are pulled apart, Taishi Ci is holding Sun Ce's short halberd, and Sun Ce is holding Taishi Ci's helmet."],
          ['zhouyu', 'You are bleeding, you have no coat, and you are wearing a stranger\'s hat.'],
          ['sunce', "Zhou Yu, that was the best fight of my life! I want him on our side! You're clever. Find me a way!"],
        ] },
        { do: 'toast', text: 'Sun Ce has Taishi Ci\'s helmet. Taishi Ci has Sun Ce\'s short halberd. Next morning each camp hangs its prize on a pole.' },
      ],
    },
    {
      id: 'conqueror', trigger: 'capture', when: { city: 'jianye', to: 'player', serves: { fanneng: 'liuyao', sunce: 'wu' } },
      actions: [
        { do: 'status', officer: 'fanneng', status: 'dead' },
        { do: 'losses', officers: ['liuyao', 'taishici'], troops: 0.85 },
        { do: 'effects', list: [{ annal: 'Sun Ce killed one officer under his arm and another with a shout. From that day they called him the Little Conqueror.' }] },
        { do: 'dialogue', place: 'shenting', lines: [
          ['narrator', 'Liu Yao comes up with a relief army, a day late. Sun Ce rides out alone, and comes back with an enemy captain tucked under one arm.'],
          ['narrator', 'The man has stopped struggling. He has stopped altogether.'],
          ['narrator', "Fan Neng, another of Liu Yao's captains, rides at his back with his spear down. Somebody screams a warning. Sun Ce turns round and roars."],
          ['narrator', 'Fan Neng falls off his horse. It is only a shout. He does not get up from it.'],
          ['huanggai', 'One squeezed, and one shouted at. What do we call that, in the report?'],
          ['handang', 'Xiang Yu could do that, in the old days. They called him the Conqueror. ...This one is the Little Conqueror.'],
          ['sunce', 'Little?', { mood: 'wry' }],
        ] },
      ],
    },

    // ───────── Moling: the dead man ─────────
    {
      id: 'moling_arrow', trigger: 'march', when: { through: 'jianye', flag: 'niu_done', notFlag: 'feign_over', serves: { sunce: 'wu', zerong: 'liuyao' }, owner: { jianye: 'liuyao' } },
      actions: [
        { do: 'flag', set: 'feign_over' },
        { do: 'dialogue', place: 'jianye', lines: [
          ['narrator', 'Under the walls of Moling an arrow takes Sun Ce in the thigh, and he comes off his horse in front of both armies.'],
          ['zerong', 'He is down! Did you see? He is dead! Light the lamps in the temple!'],
          ['zhouyu', 'Hold still. It is clean. You will limp until the new moon.'],
          ['sunce', 'What are they shouting, up there?'],
          ['zhouyu', 'That you are dead.'],
          ['sunce', 'Am I?', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'feign', kind: 'decision', place: 'jianye',
          prompt: 'The garrison of Moling thinks its archers have killed Sun Ce. What does he do about it?',
          options: [
            { label: 'Be dead. Bring white cloth', zh: '詐', set: 'feign_dead', history: true, counsel: ['zhouyu', 'I shall weep. I do it beautifully. Lie down, and for once in your life say nothing.'],
              effects: [{ annal: 'At Moling Sun Ce gave out that he was dead. The garrison came out to rob his funeral, and found him sitting up in the coffin.' }],
              actions: [
                { do: 'losses', officers: ['zerong'], troops: 0.55 },
                { do: 'fort', city: 'jianye', add: -2 },
                { do: 'dialogue', place: 'jianye', lines: [
                  ['narrator', 'All night there is wailing from the camp. At the third watch the gates of Moling open, and Ze Rong\'s men come out to rob a funeral.'],
                  ['sunce', 'Sun Ce is here! Who wanted to see the body?'],
                  ['narrator', 'Half of them throw down their spears where they stand. The rest are still running at breakfast.'],
                ] },
              ] },
            { label: 'Ride under the wall, and wave', zh: '喝', set: 'feign_wave', counsel: ['huanggai', 'Your father would have been back on the horse already. Here. Take my hand.'],
              effects: [{ rep: { dread: 4 } }, { loyalty: ['huanggai', 4] }, { annal: 'With an arrow in his thigh Sun Ce rode back under the walls of Moling and asked them to try the other leg.' }],
              actions: [
                { do: 'rally', in: ['niuzhu', 'liyang'], faction: 'wu', troops: 0.35 },
                { do: 'losses', officers: ['zerong'], troops: 0.8 },
                { do: 'dialogue', place: 'jianye', lines: [
                  ['sunce', 'You up there! That was the left one! Would you like to try for the pair?', { pose: 'taunt' }],
                  ['narrator', 'It is some time before anyone on the wall shoots at anything. Behind him five thousand men are shouting his name.'],
                ] },
              ] },
          ] },
      ],
    },
    {
      id: 'moling_taken', trigger: 'capture', when: { city: 'jianye', to: 'player' },
      actions: [
        { do: 'join', officer: 'chenwu', faction: 'wu', city: 'jianye', troops: 0.8 },
        { do: 'dialogue', place: 'jianye', lines: [
          ['narrator', 'A young man with a yellow face and red eyes is sitting on the gate-tower steps, wiping an axe. Nobody can remember letting him in.'],
          ['chenwu', 'Chen Wu, of Songzi. You had the front of the wall, my lord. I did not want to be in the way, so I took ten men and did the back.'],
          ['sunce', 'How many were at the back?'],
          ['chenwu', 'Fifty-odd. There are none now.'],
        ] },
      ],
    },

    // ───────── Qu'e ─────────
    {
      id: 'qua_taken', trigger: 'capture', when: { city: 'qua', to: 'player' },
      actions: [
        { do: 'flag', set: 'qua_fallen' },
        { do: 'status', officer: 'liuyao', status: 'reserve' },
        { do: 'camera', city: 'qua', distance: 36 },
        { do: 'dialogue', place: 'qua', lines: [
          ['liuyao', 'This city was given to me by the Son of Heaven\'s own hand! I am leaving it. But write that down, somebody. Write it down!'],
          ['narrator', 'Liu Yao goes up the river with his household. In Qu\'e every door is barred, and every shop, and nobody is breathing.'],
          ['sunce', 'Hear me, all of you. Not a chicken. Not a dog. Not a cabbage. If a man of mine touches anything in this town, I will touch him.'],
          ['narrator', 'It is the chickens that convince them. By evening there are people in the street, and they have brought wine, and are staring at him.'],
          ['chengpu', 'They thought you would have tusks.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ rep: { virtue: 3 } }, { annal: 'Sun Ce took Qu\'e and let nobody touch so much as a chicken. By evening the town had come out to look at him.' }] },
        { do: 'dialogue', place: 'qua', lines: [
          ['narrator', "Before he has eaten or slept, Sun Ce walks up by himself to his father's grave above the river."],
          ['sunce', 'It is me, Father. I said I would bring you Jiangdong. This is only the corner of it that you are lying on.', { mood: 'grave' }],
          ['sunce', 'I had to sell the Seal to get here. Quan said you would not mind.', { mood: 'grief' }],
        ] },
      ],
    },
    // ───────── Xuancheng: half a wall ─────────
    {
      id: 'xuan_raid', trigger: 'week', when: { flag: 'qua_fallen', notFlag: 'xuan_over', serves: { zhoutai: 'wu', zulang: 'shanyue' } },
      actions: [
        { do: 'flag', set: 'xuan_over' },
        { do: 'owner', city: 'xuancheng', faction: 'wu' },
        { do: 'move', officer: 'zhoutai', city: 'xuancheng' },
        { do: 'rally', in: 'xuancheng', faction: 'wu', troops: 0.5 },
        { do: 'camera', city: 'xuancheng', distance: 34 },
        { do: 'dialogue', place: 'xuancheng', lines: [
          ['narrator', 'Sun Ce has given his brother a small town called Xuancheng to look after. Sun Quan is fifteen, and has a thousand men, and Zhou Tai.'],
          ['sunquan_boy', 'The wall is only half built. I knew it was, and I did not ask for the money. I was going to ask tomorrow.', { mood: 'grief' }],
          ['zhoutai', 'My lord. Up.'],
          ['narrator', 'It is the middle of the night. Zu Lang and his raiders from the hills are already inside the town, because it has only half a wall.'],
          ['zhoutai', 'Your horse is there. Ride, and do not look round. There is no time for my armour.'],
          ['sunquan_boy', 'There are hundreds of them, Zhou Tai!', { mood: 'grief' }],
          ['zhoutai', 'Yes.'],
        ] },
        { do: 'flag', set: 'xuan_fight' },
        XUAN_FIGHT,
      ],
    },
    { id: 'xuan_again', trigger: 'week', once: false, when: { flag: 'xuan_fight' }, actions: [XUAN_FIGHT] },
    {
      id: 'xuan_battle', trigger: 'battle_start', once: false, when: { att: 'zulang', def: 'zhoutai', flag: 'xuan_fight' },
      actions: [{ do: 'battle', endure: 70, hunt: true, hero: SCARS, foePower: 1.3, time: 'night', place: 'camp', loseFate: 'fled', title: 'Half a Wall', titleZh: '宣城護主', music: 'duel',
        held: { gen: 0.8, zh: '護主', en: 'THE BOY IS OUT', zh1: '護', done: 'Out through the gap', line: 'Zhou Tai comes out through the gap in the wall with the boy\'s bridle in his fist.', log: 'Zhou Tai brought Sun Quan out of Xuancheng.',
          msg: '<b>Keep them off the boy.</b> Zhou Tai has no armour on and no way round. Hold until the clock runs out and Sun Quan is through the wall.' } }],
    },
    {
      id: 'xuan_held', trigger: 'battle_end', when: { att: 'zulang', def: 'zhoutai', flag: 'xuan_fight', escaped: true },
      actions: [
        { do: 'effects', list: [{ remember: 'zhoutai_scars' }, { loyalty: ['zhoutai', 10] }, { deed: ['zhoutai', 'Brought Sun Quan out of Xuancheng with twelve wounds and no shirt.'] },
          { annal: 'Zhou Tai fought his way out of Xuancheng beside Sun Quan\'s horse, without armour, and took twelve wounds. The boy had none.' }] },
      ],
    },
    {
      id: 'xuan_fell', trigger: 'battle_end', when: { att: 'zulang', def: 'zhoutai', flag: 'xuan_fight', escaped: false },
      actions: [
        { do: 'effects', list: [{ annal: 'Xuancheng was lost in a night. Zhou Tai was found outside the wall with twelve wounds. Sun Quan was underneath him.' }] },
        { do: 'dialogue', place: 'xuancheng', lines: [
          ['narrator', 'Sun Quan is found at daybreak in a ditch outside the wall. There is a great deal of blood on him, and none of it is his.'],
          ['sunquan_boy', 'He lay down on top of me. He said it was only until they had gone past.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'xuan_done', trigger: 'battle_end', when: { att: 'zulang', def: 'zhoutai', flag: 'xuan_fight' },
      actions: [
        { do: 'unflag', set: 'xuan_fight' },
        { do: 'status', officer: 'zhoutai', status: 'reserve' },
        { do: 'flag', set: 'tai_hurt' },
        { do: 'dialogue', place: 'niuzhu', lines: [
          ['narrator', "Zhou Tai has twelve wounds. The army's surgeons look at him, and then at one another, and then at the floor."],
          ['sunce', 'Who is the best doctor in the world? I did not ask where he was. I asked who.', { mood: 'grave' }],
          ['sunquan_boy', 'I counted them. There are twelve. I was going to be on every one of those spears.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'huatuo_comes', trigger: 'week', when: { since: { tai_hurt: 1 }, notFlag: 'tai_well' },
      actions: [
        { do: 'flag', set: 'tai_well' },
        { do: 'dialogue', place: 'niuzhu', lines: [
          ['narrator', "The greatest doctor alive has come on foot to see Zhou Tai. Hua Tuo has a child's face, an old man's hair, and a box of knives."],
          ['huatuo', 'Twelve? This one is only a scratch. So, eleven. This is not a difficult case. Thirty days. Who is the boy who will not leave?'],
          ['sunquan_boy', 'It was my wall that was not finished.'],
          ['zhoutai', 'Get it built, then.', { mood: 'wry' }],
          ['sunquan_boy', 'I asked for the money. It came this morning. ...Does it hurt?'],
          ['zhoutai', 'No.'],
          ['huatuo', 'He is lying. It is a good sign.'],
        ] },
        { do: 'join', officer: 'zhoutai', faction: 'wu', city: 'niuzhu', troops: 1 },
        { do: 'level', officer: 'zhoutai', add: 1 },
        { do: 'toast', text: 'Hua Tuo sews up Zhou Tai. He rises a level, and asks where his shirt is.' },
      ],
    },

    // ───────── Jing County, by night ─────────
    { // Taishi Ci will not go up the river with his governor.
      id: 'jing_gather', trigger: 'week', when: { since: { qua_fallen: 2 }, notFlag: 'jing_over', serves: { sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'jing_over' },
        { do: 'join', officer: 'taishici', faction: 'shanyue', city: 'jingxian', troops: 0.6 },
        { do: 'move', officers: ['sunce', 'chenwu', 'huanggai'], city: 'xuancheng' },
        { do: 'rally', in: 'xuancheng', faction: 'wu', troops: 0.45 },
        { do: 'dialogue', place: 'jingxian', lines: [
          ['narrator', 'Liu Yao has fled, but Taishi Ci has not. He is holding Jing County with two thousand hill men, and Sun Ce still wants him on his side.'],
          ['sunce', 'They nearly killed my brother! I\'ll burn that valley down to the bare rock!', { mood: 'angry' }],
          ['zhouyu', 'Then we set fire on three sides, and leave him the east gate. We hide ropes in the grass ten li down the road. He is not to be hurt.'],
          ['chenwu', 'What if he hurts us?'],
          ['zhouyu', 'He will. Bleed quietly, and leave that axe in your belt.', { mood: 'wry' }],
        ] },
        { do: 'flag', set: 'jing_fight' },
        JING_FIGHT,
      ],
    },
    { id: 'jing_again', trigger: 'week', once: false, when: { flag: 'jing_fight' }, actions: [JING_FIGHT] },
    {
      id: 'jing_battle', trigger: 'battle_start', once: false, when: { att: 'sunce', def: 'taishici', flag: 'jing_fight' },
      actions: [{ do: 'battle', hero: CUB, foePower: 0.7, fate: 'captured', loseFate: 'fled', time: 'night', weather: 'embers', place: 'camp', title: 'Three Sides of Fire', titleZh: '涇縣夜火' }],
    },
    {
      id: 'jing_lost', trigger: 'battle_end', when: { att: 'sunce', def: 'taishici', flag: 'jing_fight', winner: 'taishici' },
      actions: [
        { do: 'losses', officers: ['sunce', 'chenwu', 'huanggai'], troops: 0.8 },
        { do: 'dialogue', place: 'jingxian', lines: [
          ['narrator', "Taishi Ci goes through them all like a cart through a hedge. Ten li down the road, in the reeds, his horse finds Zhou Yu's rope."],
        ] },
      ],
    },
    {
      id: 'jing_done', trigger: 'battle_end', when: { att: 'sunce', def: 'taishici', flag: 'jing_fight' },
      actions: [
        { do: 'unflag', set: 'jing_fight' },
        { do: 'status', officer: 'taishici', status: 'reserve' },
        { do: 'status', officer: 'zulang', status: 'reserve' },
        { do: 'flag', set: 'hills_open' },
        { do: 'owner', city: 'jingxian', faction: 'wu' },
        { do: 'dialogue', place: 'jingxian', lines: [
          ['narrator', "Taishi Ci is brought in tied up. Sun Ce sends the guards out, cuts the ropes himself, and puts his own coat over the man's shoulders."],
          ['sunce', 'If you had caught me on the ridge that day, would you have killed me?', { mood: 'grave' }],
          ['taishici', 'I do not know. I had not thought past the catching.'],
          ['sunce', 'Ha! Nor had I! Taishi Ci, Liu Yao had a man like you, and did not know how to use him. I do. Fight for me!'],
          ['taishici', 'Then hear me. I told Zu Lang not to make war on boys, and he did not listen. The rest of these men will.'],
          ['taishici', 'Liu Yao\'s army is scattered in these hills with nobody to feed it. Let me go and gather them for you.'],
          ['taishici', 'I will be back tomorrow, at noon.'],
          ['huanggai', 'My lord, I have been in the army thirty years. He will not be back tomorrow at noon.'],
        ] },
        { do: 'choice', id: 'promise', kind: 'decision', place: 'jingxian',
          prompt: 'Taishi Ci asks to be let go for one day, on his word, to bring in Liu Yao\'s scattered men. Every officer in the tent says he is lying.',
          options: [
            { label: 'Go. I will expect you at noon', zh: '信', set: 'promise_go', history: true, counsel: ['zhouyu', 'He told you he had not thought past the catching. A liar would have thought of something better.'],
              effects: [{ rep: { virtue: 4 } }, { flag: 'gone_noon' }],
              actions: [{ do: 'dialogue', place: 'jingxian', lines: [
                ['sunce', 'Noon, then! I\'ll keep your dinner hot.'],
                ['narrator', 'He goes out through the camp with no guard, on Sun Ce\'s own horse. The whole army watches the horse.'],
              ] }] },
            { label: 'Stay. Others can gather them', zh: '留', set: 'promise_stay', counsel: ['chengpu', 'You have the best fighter in the south in your tent, my lord. It is easy to let him go. It will not be so easy to get him back.'],
              effects: [{ loyalty: ['taishici', -10] }, { annal: 'Sun Ce kept Taishi Ci by him, and sent others for Liu Yao\'s scattered men. They found some of them.' }],
              actions: [
                { do: 'join', officer: 'taishici', faction: 'wu', city: 'jingxian', troops: 0.5 },
                { do: 'dialogue', place: 'jingxian', lines: [
                  ['taishici', 'As you like. You have the ropes.', { mood: 'grave' }],
                  ['narrator', 'He serves, and he serves well. He never again offers his word, and it is some years before Sun Ce notices.'],
                ] },
              ] },
          ] },
        { do: 'objective', text: 'Liu Yao is gone. Next is Wu, where the White Tiger is, and then Kuaiji.', towns: ['wujun', 'kuaiji'], then: 'Wu and Kuaiji are yours. Rest the men, and keep an eye on Shouchun.' },
      ],
    },
    {
      id: 'noon', trigger: 'week', when: { since: { gone_noon: 1 }, notFlag: 'noon_over' },
      actions: [
        { do: 'flag', set: 'noon_over' },
        { do: 'dialogue', place: 'jingxian', lines: [
          ['narrator', 'A pole stands in the middle of the camp, and every officer of the House of Sun watches its shadow get shorter. At noon Taishi Ci is due.'],
          ['huanggai', 'That was your best horse, my lord. I said so yesterday, and I am going to say so again at noon.'],
          ['handang', "A finger's width to go."],
          ['sunce', 'Is the food hot? Then set another place. He\'s coming.'],
          ['narrator', 'The shadow goes in under the foot of the pole. A sentry shouts. A thousand men come over the rise, and Taishi Ci is riding in front of them.'],
          ['taishici', 'I am late. There was a bridge.'],
          ['sunce', 'You are exactly on time. Sit down, Taishi Ci. What do you eat?'],
        ] },
        { do: 'join', officer: 'taishici', faction: 'wu', city: 'jingxian', troops: 1 },
        { do: 'effects', list: [{ remember: 'promise_kept' }, { loyalty: ['taishici', 10] }, { bond: ['sunce', 'taishici', 'friend'] },
          { deed: ['taishici', 'Gave his word to be back at noon, and was.'] }, { annal: 'Sun Ce let Taishi Ci go on his word. The whole camp stood round a pole to watch the shadow. He came back at noon with a thousand men.' }] },
        { do: 'rally', in: 'jingxian', faction: 'wu', troops: 0.4 },
        { do: 'toast', text: 'Taishi Ci is back at noon with a thousand men.' },
      ],
    },

    // ───────── the White Tiger ─────────
    {
      id: 'half_each', trigger: 'week', when: { since: { qua_fallen: 2 }, notFlag: 'baihu_talk', serves: { sunce: 'wu', yanyu: 'yanbaihu' }, owner: { wujun: 'yanbaihu' } },
      actions: [
        { do: 'flag', set: 'baihu_talk' },
        { do: 'dialogue', place: 'wujun', lines: [
          ['yanbaihu', 'I am the White Tiger of Eastern Wu! ...How many did you say he has? Go and talk to him, brother.'],
          ['yanyu', 'My brother says there is plenty of Jiangdong. He proposes half each. The two tigers!'],
          ['sunce', 'Half each.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'half', kind: 'decision', place: 'wujun',
          prompt: 'Yan Baihu\'s brother sits in Sun Ce\'s tent and offers to share Jiangdong with him, half and half. How does he answer?',
          options: [
            { label: 'Test his nerve with a sword', zh: '劍', set: 'half_sword', history: true, counsel: ['handang', 'They say he can leap out of a chair before a sword can reach him, my lord. Ten coins that he cannot.'],
              effects: [{ rep: { dread: 4 } }, { annal: 'Offered half of Jiangdong, Sun Ce cut the envoy\'s chair in two to see whether he could jump. He could not jump fast enough.' }],
              actions: [
                { do: 'dialogue', place: 'wujun', lines: [
                  ['sunce', 'I hear you can leap out of a chair without using your hands. Show me.'],
                  ['narrator', 'The sword goes through the back of the chair. Yan Yu leaps, but not fast enough, and falls dead on the floor of the tent.'],
                  ['sunce', 'Take what is left back to the White Tiger. That is his half.', { mood: 'angry' }],
                ] },
                { do: 'status', officer: 'yanyu', status: 'dead' },
                { do: 'losses', officers: ['yanbaihu'], troops: 0.8 },
                { do: 'toast', text: 'Wucheng has lost its captain, and the White Tiger has lost his appetite.' },
              ] },
            { label: 'Send him home with a full cup', zh: '禮', set: 'half_cup', counsel: ['zhangzhao', 'One does not cut up envoys, my lord. One gives them wine, and lets them count one\'s tents.'],
              effects: [{ rep: { virtue: 4 } }, { annal: 'Yan Baihu\'s brother offered Sun Ce half of Jiangdong. Sun Ce gave him wine, walked him past eleven hundred tents, and sent him home.' }],
              actions: [
                { do: 'dialogue', place: 'wujun', lines: [
                  ['sunce', 'Drink up. Then go home by the long road, past my tents, and tell your brother what half of that would be.'],
                  ['narrator', 'The people of Wu hear that he let the man go. They have not had a lord who did that before.'],
                ] },
                { do: 'fort', city: 'wujun', add: -2 },
                { do: 'supply', food: 60 },
                { do: 'toast', text: 'Wu\'s elders send 60 food by night, and stop mending the walls.' },
              ] },
          ] },
      ],
    },
    {
      id: 'wucheng_taken', trigger: 'capture', when: { city: 'wucheng', to: 'player' },
      actions: [
        { do: 'join', officer: 'lingcao', faction: 'wu', city: 'wucheng', troops: 0.8 },
        { do: 'dialogue', place: 'wucheng', lines: [
          ['lingcao', 'Ling Cao, of Yuhang, my lord. I stopped a hundred of the White Tiger\'s men on the road. My boy held the horses.'],
          ['sunce', 'How old is the boy?'],
          ['lingcao', 'Seven. He bit one of them.'],
        ] },
      ],
    },
    {
      id: 'wujun_taken', trigger: 'capture', when: { city: 'wujun', to: 'player' },
      actions: [{ do: 'dialogue', place: 'wujun', lines: [
        ['narrator', 'The White Tiger goes out by the water gate and runs to Wang Lang in Kuaiji. In the prefect\'s hall somebody has been burning letters.'],
        ['xugong', 'Xu Gong, General, prefect of this place. I am so very relieved to be conquered by a person of quality.'],
        ['sunce', 'What were you burning?'],
        ['xugong', 'Accounts, General. Only accounts.'],
        ['sunquan_boy', 'Brother, nobody burns accounts when they add up. Let me see what is left.'],
        ['sunce', 'He is an old man with a cough, Quan. Leave him be. Kuaiji!'],
      ] }],
    },

    // ───────── Kuaiji ─────────
    {
      id: 'guling', trigger: 'march', when: { through: 'kuaiji', notFlag: 'guling_over', serves: { sunce: 'wu', wanglang: 'wanglang' }, owner: { kuaiji: 'wanglang' } },
      actions: [
        { do: 'flag', set: 'guling_over' },
        { do: 'dialogue', place: 'kuaiji', lines: [
          ['wanglang', 'I hold this commandery for the Han. I have written to say so. I have had no reply, but the roads are bad.'],
          ['zhouxin', 'He has tried Guling three times, sir. He cannot get over the water.'],
          ['sunben', 'He can sit there for a year, Sun Ce. But most of his rice is twenty li south, at Zhadu, and nobody is sitting on that.'],
        ] },
        { do: 'choice', id: 'fires', kind: 'decision', place: 'kuaiji',
          prompt: 'Wang Lang holds the crossing at Guling and will not come out. His grain is at Zhadu, a night\'s march south. What does Sun Ce do?',
          options: [
            { label: 'Leave the fires lit, go round', zh: '疑', set: 'fires_lit', history: true, counsel: ['zhouyu', 'Three fires to a tent, and a drum with a goat tied to it. He will listen to that goat all night.'],
              effects: [{ annal: 'Sun Ce left his camp fires burning before Guling, marched round by night to Zhadu, and ate Wang Lang\'s breakfast.' }],
              actions: [
                { do: 'losses', officers: ['wanglang', 'zhouxin', 'yanbaihu'], troops: 0.7 },
                { do: 'fort', city: 'kuaiji', add: -2 },
                { do: 'dialogue', place: 'kuaiji', lines: [
                  ['zhouxin', 'Their fires are all burning, sir, and I can hear the drums. They have not moved.'],
                  ['narrator', 'All night the goat kicks the drum. By sunrise Sun Ce is behind them at Zhadu, and every sack of their grain is his.'],
                ] },
              ] },
            { label: 'Offer the old man good terms', zh: '說', set: 'fires_terms', counsel: ['zhanghong', 'He is a scholar, and war is not his trade. Let me write to him. I can have him in tears by the second page.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Zhang Hong wrote to Wang Lang before Guling, one scholar to another. Half the garrison had copies by morning.' }],
              actions: [
                { do: 'losses', officers: ['wanglang', 'zhouxin'], troops: 0.8 },
                { do: 'supply', gold: 80, food: 80 },
                { do: 'toast', text: 'Kuaiji\'s merchants read the letter too: 80 gold and 80 food come out by the back gate.' },
              ] },
          ] },
      ],
    },
    {
      // (the White Tiger was taken before this, or has sworn to Sun Ce: there is no bag)
      id: 'kuaiji_taken_quiet', trigger: 'capture', when: { city: 'kuaiji', to: 'player', notServes: { yanbaihu: 'yanbaihu' } },
      actions: [
        { do: 'status', officer: 'wanglang', status: 'reserve' },
        { do: 'join', officer: 'dongxi', faction: 'wu', city: 'kuaiji', troops: 0.8 },
        { do: 'dialogue', place: 'kuaiji', lines: [
          ['wanglang', 'I have served the Han for thirty years, General. I wrote to it for help. I am still waiting for the answer.'],
          ['sunce', 'You are a good man in the wrong place, sir. Nobody will hurt you. Go where you like.'],
          ['narrator', 'A man eight feet tall is waiting at the gate with his sleeves rolled up.'],
          ['dongxi', 'Dong Xi. The White Tiger came to my village for wine and did not want to pay. I hear that you had a word with him. Is there work here?'],
        ] },
      ],
    },
    {
      id: 'kuaiji_taken', trigger: 'capture', when: { city: 'kuaiji', to: 'player', serves: { yanbaihu: 'yanbaihu' } },
      actions: [
        { do: 'status', officer: 'wanglang', status: 'reserve' },
        { do: 'status', officer: 'yanbaihu', status: 'dead' },
        { do: 'join', officer: 'dongxi', faction: 'wu', city: 'kuaiji', troops: 0.8 },
        { do: 'dialogue', place: 'kuaiji', lines: [
          ['wanglang', 'I have served the Han for thirty years, General. I wrote to it for help. I am still waiting for the answer.'],
          ['sunce', 'You are a good man in the wrong place, sir. Nobody will hurt you. Go where you like.'],
          ['narrator', 'A man eight feet tall is waiting at the gate with a bag in his hand. In the bag is the head of the White Tiger.'],
          ['dongxi', 'Dong Xi. He came to my village for wine and did not want to pay. Is there work here?'],
        ] },
      ],
    },

    // ───────── the emperor of Shouchun ─────────
    {
      id: 'yuan_emperor', trigger: 'week', when: { weekGte: 12, flag: 'qua_fallen', notFlag: 'pretender' },
      actions: [
        { do: 'flag', set: 'pretender' },
        { do: 'camera', city: 'shouchun', distance: 36 },
        { do: 'narrate', lines: ['Yuan Shu has had the Imperial Seal on his table for two years. He has read every prophecy with his name in it, and had a few more written.'] },
        { do: 'dialogue', place: 'shouchun', lines: [
          ['yuanshu', 'The Han is finished. Four generations of my family have held the highest seats at court. Only the throne is left. I have had it measured.'],
          ['jiling', 'My lord, Cao Cao holds the Emperor, Lu Bu holds Xu, and there has been no rice in the south since spring.'],
          ['yuanshu', 'Your Majesty, Ji Ling.'],
          ['jiling', 'My...? ...Your Majesty.', { mood: 'grief' }],
          ['yuanshu', 'And write to Sun Ce. Tell him to bring his army and kneel. He is practically my son. I shall make him a duke of something.'],
        ] },
        { do: 'choice', id: 'emperor', kind: 'decision', place: 'qua',
          prompt: 'Yuan Shu, wearing the Seal that Sun Ce pawned to him, has called himself emperor and orders Sun Ce to kneel. How does Sun Ce reply?',
          options: [
            { label: 'Break with him, in writing', zh: '絕', set: 'emperor_break', history: true, counsel: ['zhanghong', 'Nine reasons, my lord. I had eight, but Sun Quan thought of another.'],
              effects: [{ rep: { virtue: 4 } }, { annal: 'When Yuan Shu called himself emperor, Sun Ce wrote him a letter with nine reasons in it, and sent copies to the whole realm.' }],
              actions: [
                { do: 'dialogue', place: 'qua', lines: [
                  ['sunce', '"My father bled to put the Han back on its feet. You are sitting on its neck. I owe you for some soldiers. I enclose a receipt."'],
                  ['zhanghong', 'I would strike out the receipt, my lord.'],
                  ['sunce', 'I would sooner strike out the rest.', { mood: 'wry' }],
                ] },
                { do: 'rally', in: ['qua', 'jianye', 'niuzhu'], faction: 'wu', troops: 0.4 },
                { do: 'toast', text: 'Men come in from all over the south to join the lord who said no: fresh ranks at Qu\'e, Moling, and Niuzhu.' },
              ] },
            { label: 'Ask for my wages first', zh: '餉', set: 'emperor_wages', counsel: ['sunquan_boy', 'An emperor has to pay people. He will not have thought of that yet.'],
              effects: [{ rep: { virtue: -3 } }, { annal: 'When Yuan Shu called himself emperor, Sun Ce asked him for two years\' pay. He took the silver, and then he broke with him.' }],
              actions: [
                { do: 'supply', gold: 150, food: 80 },
                { do: 'fort', city: 'lujiang', add: 1 },
                { do: 'dialogue', place: 'qua', lines: [
                  ['sunce', 'Your Majesty: delighted. I cannot possibly kneel in these boots. Kindly send money for new ones, and for ten thousand other pairs.'],
                  ['narrator', 'He sends it. He is so pleased at being called Majesty that it is three weeks before he reads the second letter.'],
                ] },
              ] },
          ] },
        { do: 'relation', a: 'wu', b: 'yuanshu', rel: 'hostile' },
        { do: 'ai', faction: 'yuanshu', aggression: 0.6 },
        { do: 'objective', text: 'Take Wu and Kuaiji, and watch Liyang: the road to Shouchun is open, and Ji Ling is on it.', towns: ['wujun', 'kuaiji'], then: 'Wu and Kuaiji are yours. Watch Liyang: the road to Shouchun is open, and Ji Ling is on it.', hold: ['liyang'] },
      ],
    },
    {
      id: 'honey', trigger: 'week', when: { since: { pretender: 3 } },
      actions: [
        { do: 'flag', set: 'honey_over' },
        { do: 'camera', city: 'shouchun', distance: 36 },
        { do: 'narrate', lines: ['Yuan Shu is emperor for two and a half years. By the end his own captains have robbed him, and he is fleeing with thirty bushels of bran.'] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '江亭', en: 'Jiangting, on the road' }, lines: [
          ['yuanshu', 'It is so hot. ...Honey water. Somebody bring me honey water.'],
          ['jiling', 'There is no honey, Your Majesty. There is no water here that has not got blood in it.', { mood: 'grief' }],
          ['yuanshu', 'How did I come to this? I am Yuan Shu.', { mood: 'grief' }],
          ['narrator', 'He dies there, on a bare bed. The Imperial Seal is not with him. Somebody has already taken it to Cao Cao.'],
        ] },
        { do: 'dialogue', place: 'qua', lines: [
          ['sunquan_boy', 'I asked Father once whether the Seal had ever done anything. It has now. It killed him, and it has killed Yuan Shu.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'yuanshu', status: 'dead' },
        { do: 'losses', officers: ['leibo', 'chenlan'], troops: 0.8 },
        { do: 'effects', list: [{ annal: 'Yuan Shu died asking for honey. The Seal outlived him, as it had outlived everybody.' }] },
        { do: 'objective', text: 'What is left of Yuan Shu\'s army has shut itself up in Lujiang. The road is open. Finish it.' },
      ],
    },

    // ───────── Lujiang ─────────
    {
      id: 'lujiang_words', trigger: 'battle_start', when: { city: 'lujiang', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'lujiang', lines: [
        ['narrator', 'Liu Xun, the prefect of Lujiang, has gone off with his army to rob a neighbour. It was Sun Ce who wrote to him, and told him to.'],
        ['leibo', 'The prefect is out! Come back on market day!'],
        ['sunce', 'I took this city once already, and somebody else was given it. Open up! I\'ve come to collect!', { mood: 'wry' }],
      ] }],
    },
    {
      id: 'two_qiaos', trigger: 'capture', when: { city: 'lujiang', to: 'player' },
      actions: [
        { do: 'join', officer: 'daqiao', faction: 'wu', city: 'lujiang', troops: 0.6 },
        { do: 'join', officer: 'xiaoqiao', faction: 'wu', city: 'lujiang', troops: 0.6 },
        { do: 'dialogue', place: 'lujiang', lines: [
          ['qiaoguolao', 'Do put the swords down, young men. I am seventy, and I have two daughters, and I have been robbed by three armies this year.'],
          ['sunce', 'We are not robbing anybody, sir. We only came to ask for...'],
          ['narrator', 'Two young women have come out on to the steps, to see what an army looks like. There is a silence. It goes on.'],
          ['zhouyu', 'Water. He came to ask for water.'],
          ['sunce', 'Zhou Yu. You have dropped your fan.', { mood: 'wry' }],
          ['zhouyu', 'I have not. ...So I have.'],
          ['qiaoguolao', 'Oh dear. Come in, both of you. Wipe your feet.'],
        ] },
        { do: 'effects', list: [{ annal: 'At Lujiang Sun Ce and Zhou Yu met the two daughters of Old Lord Qiao. Zhou Yu dropped his fan.' }] },
      ],
    },
    { id: 'jiangdong_capture', trigger: 'capture', when: WON_WHEN, actions: WON },
    { id: 'jiangdong_week', trigger: 'week', when: WON_WHEN, actions: WON },

    // ───────── finds ─────────
    {
      id: 'find_artofwar', trigger: 'search', when: { city: 'wujun', owner: { wujun: 'player' } },
      actions: [{ do: 'item', item: 'artofwar' }, { do: 'toast', text: 'Treasure found: The Art of War. Sun Wu wrote it here, and the Suns like to say that he was a cousin.' }],
    },

    // ───────── Night Talks ─────────
    {
      id: 'night_two', trigger: 'week', when: { weekGte: 4, flag: 'boats', notFlag: 'pretender', serves: { zhouyu: 'wu', sunce: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'liyang', pair: ['sunce', 'zhouyu'], title: 'Half a House', effects: [{ loyalty: ['zhouyu', 5] }], lines: [
          ['narrator', 'Night on the river. Sun Ce and Zhou Yu are lying in the same boat, and neither of them is asleep.'],
          ['zhouyu', 'Your mother used to count us at supper. Six, she would say, and then look at me, and say seven.'],
          ['sunce', 'She still does. She asked me in her last letter whether you were eating.'],
          ['zhouyu', 'What happens after Jiangdong, Sun Ce?'],
          ['sunce', 'After Jiangdong I shall be very tired, and you will play me something, and I shall fall asleep in the middle of it.'],
          ['zhouyu', 'You always do. It is why I play the slow ones.'],
        ] },
      ],
    },
    {
      id: 'well', trigger: 'week', when: { weekGte: 9, flag: 'niu_done', serves: { sunce: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'liyang', lines: [
          ['narrator', 'Sun Ce has condemned a clerk to death for speaking against him. That evening he finds his mother sitting on the edge of the well.'],
          ['wuguotai', 'You have six commanderies to win. Kill one man for speaking up, and tomorrow they all leave you. I will jump in here sooner than see it!'],
          ['sunce', 'Mother. Get down off the well.', { mood: 'grave' }],
          ['wuguotai', 'Is he to be let go?'],
          ['sunce', 'He is let go! He is gone! He may have an opinion every day of his life! Will you come away from there?'],
          ['wuguotai', 'Thank you, dear. My foot had gone to sleep.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ rep: { virtue: 2 } }, { annal: 'Sun Ce\'s mother sat on the edge of a well until he pardoned a clerk. The clerk went on having opinions.' }] },
      ],
    },
    {
      id: 'night_scholar', trigger: 'week', when: { weekGte: 10, serves: { zhangzhao: 'wu', chengpu: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'qua', pair: ['zhangzhao', 'chengpu'], title: 'The Second Paragraph', effects: [{ bond: ['zhangzhao', 'chengpu', 'friend'] }], lines: [
          ['zhangzhao', 'The letters from the north all praise me. "Zhang Zhao governs, and Sun Ce rides about." I have not shown them to him.'],
          ['chengpu', 'He knows. He read one out at dinner. He was delighted. He said if you are that good, how good must he be, to have you?'],
          ['zhangzhao', 'Hm. ...That has a verb in it, at least.'],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 26, notFlag: 'jiangdong_won' },
      actions: [{ do: 'dialogue', lines: [['zhanghong', 'My lord, the great families meet every night, and stop talking when I come in. They are plotting. We must win this war within five weeks.']] }],
    },
  ],
};
