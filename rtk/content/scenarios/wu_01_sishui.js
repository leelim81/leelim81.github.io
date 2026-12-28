// Chronicle, Wu path, Chapter 1: "The Tiger of Jiangdong" (190-191 AD).
// The same war as wei_01, under the other banner. Sun Jian leads the vanguard with an army Yuan Shu will not feed,
// loses his red headscarf and the man who wore it, beats Dong Zhuo himself among the tombs of the Han, sends to the
// lords for one fresh column and is sent a jar of wine, finds the Seal in a well, and leaves the alliance in anger.
// His second son is nine years old, and sees more of it than anyone.
//
// Flags: scarf_over (the night raid is done) · zumao_dead · grain_ok (Yuan Shu is feeding the army) · hua_dead ·
// proposal_over · dagu_open (Dong Zhuo is beaten at Dagu: the road to Luoyang) · riders_over · alliance_left (won).
import { CAST, TREASURE, who } from '../cast.js';

// 1. The night raid: Hua Xiong comes down on the hungry camp. Either Zu Mao rides out in the scarf, or Sun Jian keeps it.
const SCARF_FIGHT = { do: 'fight', att: 'huaxiong', def: 'zumao', road: ['sishui', 'luyang'], sup: {} };
const RAID_FIGHT = { do: 'fight', att: 'huaxiong', def: 'sunjian', road: ['sishui', 'luyang'], sup: { huaxiong: ['zhaocen'], sunjian: ['zumao'] } };
const RAID_WHEN = { notFlag: 'scarf_over', serves: { huaxiong: 'dong', sunjian: 'wu', zumao: 'wu' }, owner: { sishui: 'dong' } };
const RAID = [
  { do: 'flag', set: 'scarf_over' },
  { do: 'narrate', lines: ["The rice that Yuan Shu promised has not come, and Sun Jian's hungry sentries fall asleep at their posts.", 'At midnight Hua Xiong, who holds Sishui Gate for Dong Zhuo, opens the gate and comes down to raid the camp.'] },
  { do: 'dialogue', place: 'luyang', lines: [
    ['huaxiong', 'No fires and no cooking smoke! My scouts were right, they are starving. Beat the drums, and bring me Sun Jian, the Tiger!'],
    ['chengpu', 'They are over the ditch in three places. My lord, every rider they have is turning toward you.'],
    ['sunjian', 'How do they know me in this dark?'],
    ['zumao', 'Your scarf, my lord. There is one red headscarf in this army, and it shines like a lantern.'],
    ['zumao', 'Give it to me, and take my helmet. You go left through the trees. I will go right, and make so much noise that they all follow me.'],
  ] },
  { do: 'choice', id: 'scarf', kind: 'decision', place: 'luyang',
    prompt: "Hua Xiong's riders are hunting the man in the red headscarf. Zu Mao offers to wear it, and draw them away. What does Sun Jian do?",
    options: [
      { label: 'Give Zu Mao the scarf', zh: '脫', set: 'scarf_given', history: true, counsel: ['zumao', 'It is a scarf, my lord. I have wanted one like it for years.'],
        effects: [{ deed: ['zumao', 'Wore his lord\'s red headscarf into the dark at Luyang, so that the riders would follow it.'] }, { annal: 'In the night raid at Luyang, Zu Mao put on Sun Jian\'s red headscarf and drew Hua Xiong\'s riders after him.' }],
        actions: [
          { do: 'dialogue', place: 'luyang', lines: [
            ['sunjian', 'Zu Mao, this is a loan and not a gift. I want it back on my own head by sunrise.'],
            ['zumao', 'Then I had better not get it dirty.', { mood: 'wry' }],
          ] },
          { do: 'flag', set: 'scarf_fight' },
          SCARF_FIGHT,
        ] },
      { label: 'No man wears it for me', zh: '拒', set: 'scarf_kept', counsel: ['huanggai', 'Then we must all fight our way out by the front, my lord, and it will cost us a good many men.'],
        effects: [{ rep: { virtue: 2 } }, { annal: 'In the night raid at Luyang, Sun Jian would not take off his red headscarf, and cut his own way out of the camp.' }],
        actions: [
          { do: 'dialogue', place: 'luyang', lines: [
            ['sunjian', 'If they want this scarf, let them come close enough to take it! Form on me! We go through them!'],
          ] },
          { do: 'flag', set: 'raid_fight' },
          RAID_FIGHT,
        ] },
    ] },
];
// 2. The way out of Suanzao, if he will not swear.
const GATE_FIGHT = { do: 'fight', att: 'yanliang', def: 'sunjian', road: ['suanzao', 'chenliu'], sup: { yanliang: ['wenchou'], sunjian: ['chengpu', 'huanggai'] } };
// Zu Mao comes home if he lasts until the riders give up and still has this share of his health.
const ZUMAO_HP = 0.35;

// Second winds (js/battle.js bossWatch): the player's own first.
const TIGER = { at: 0.5, heal: 0.2, atk: 1.3, def: 1.2, secs: 25, zh: '江東猛虎', en: 'THE TIGER OF JIANGDONG', line: 'You wanted a tiger to come out of his hills. Here he is!' };
const TYRANT = { at: 0.55, heal: 0.1, atk: 1.1, def: 1.2, secs: 20, zh: '太師親征', en: 'THE CHANCELLOR FIGHTS', line: 'I was breaking the Qiang before you could sit a horse, Sun Jian!' };
const FLYING = { at: 0.55, heal: 0.1, atk: 1.15, def: 1.15, secs: 20, zh: '飛將殿後', en: 'THE FLYING GENERAL', line: 'The Chancellor may run. Lu Bu has never learned how.' };

const TOMBS = '<b>Dong Zhuo in person.</b> Half beaten, he gets a second wind. Beat him down again and he will run for his carriage.';

export default {
  id: 'wu_01_sishui',
  path: 'wu',
  chapter: 1,
  title: 'The Tiger of Jiangdong',
  zh: '江東猛虎',
  year: 190,
  player: 'wu',
  act: { n: 1, zh: '猛虎出山', en: 'The Tiger Comes Down' },
  // the novel's own couplet, chapter 6
  couplet: { zh: '焚金闕董卓行兇　匿玉璽孫堅背約', en: 'Dong Zhuo burns the golden palace. Sun Jian hides the Seal, and breaks his word.' },
  blurb: 'Eighteen lords have sworn to bring down the tyrant Dong Zhuo, and only Sun Jian marches. But his grain is kept by a man who does not want him to win.',
  region: { lon: [109.9, 118.2], lat: [31.3, 36.4] },
  camera: { city: 'luyang', distance: 60 },
  resources: { gold: 90, food: 210 },
  castleScale: 0.78,
  ending: { victory: { zh: '背盟南歸', city: 'luoyang' }, defeat: { zh: '虎困中原', city: 'luyang' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Jian', title: 'Army of Changsha', zh: '孫', ruler: 'sunjian', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'luyang', ai: 'player' },
    yuan: { id: 'yuan', name: 'Yuan Shao', title: 'Coalition Command', zh: '袁', ruler: 'yuanshao', color: '#d9a227', color2: '#f5d77a', major: false, capital: 'suanzao', ai: 'passive' },
    yuanshu: { id: 'yuanshu', name: 'Yuan Shu', title: 'Keeper of the Grain', zh: '術', ruler: 'yuanshu', color: '#c78a3a', color2: '#f0c88a', major: false, capital: 'nanyang', ai: 'passive' },
    cao: { id: 'cao', name: 'Cao Cao', title: "Cao Cao's Volunteers", zh: '曹', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: false, capital: 'chenliu', ai: 'scripted' },
    dong: { id: 'dong', name: 'Dong Zhuo', title: "Dong Zhuo's Court", zh: '董', ruler: 'dongzhuo', color: '#8a3fc2', color2: '#cfa0f0', major: true, capital: 'luoyang', ai: 'normal', aggression: 0.55, graceWeeks: 5, maxPlans: 1, maxAttackers: 2 },
  },
  relations: [
    ['wu', 'yuan', 'ally'], ['wu', 'yuanshu', 'ally'], ['wu', 'cao', 'ally'],
    ['yuan', 'yuanshu', 'ally'], ['yuan', 'cao', 'ally'], ['yuanshu', 'cao', 'ally'],
  ],

  // Two roads run from Luyang to the capital. North: Sishui, Hulao and Lu Bu. West: Yangren, then Dagu Pass, where
  // Dong Zhuo stands in person. The lords sit east of both.
  cities: [
    { id: 'luyang', name: 'Luyang', zh: '魯陽', lon: 114.0, lat: 32.95, size: 2, kind: 'camp', role: 'city', owner: 'wu', fort: 2 },
    { id: 'nanyang', name: 'Nanyang', zh: '南陽', lon: 113.2, lat: 32.0, size: 2, kind: 'city', role: 'granary', owner: 'yuanshu', fort: 2 },
    { id: 'yingchuan', name: 'Yingchuan', zh: '潁川', lon: 115.9, lat: 33.0, size: 2, kind: 'city', role: 'market', owner: null, fort: 1 },
    { id: 'chenliu', name: 'Chenliu', zh: '陳留', lon: 117.1, lat: 34.45, size: 2, kind: 'city', role: 'metro', owner: 'cao', fort: 2 },
    { id: 'suanzao', name: 'Suanzao', zh: '酸棗', lon: 116.9, lat: 35.6, size: 2, kind: 'camp', owner: 'yuan', fort: 1 },
    { id: 'xingyang', name: 'Xingyang', zh: '滎陽', lon: 115.85, lat: 33.95, size: 2, kind: 'city', role: 'city', owner: 'dong', fort: 2 },
    { id: 'sishui', name: 'Sishui Gate', zh: '汜水關', lon: 114.6, lat: 34.6, size: 2, kind: 'gate', owner: 'dong', fort: 3 },
    { id: 'hulao', name: 'Hulao Gate', zh: '虎牢關', lon: 113.35, lat: 34.3, size: 3, kind: 'gate', owner: 'dong', fort: 4 },
    { id: 'yanshi', name: 'Yanshi', zh: '偃師', lon: 112.1, lat: 34.55, size: 1, kind: 'city', role: 'farm', owner: 'dong', fort: 2 },
    { id: 'yangren', name: 'Yangren', zh: '陽人', lon: 112.4, lat: 33.3, size: 1, kind: 'city', role: 'farm', owner: 'dong', fort: 2 },
    { id: 'dagu', name: 'Dagu Pass', zh: '大谷關', lon: 111.4, lat: 33.35, size: 2, kind: 'gate', owner: 'dong', fort: 2 },
    { id: 'luoyang', name: 'Luoyang', zh: '洛陽', lon: 110.9, lat: 34.25, size: 3, kind: 'city', role: 'metro', owner: 'dong', fort: 5 },
  ],
  roads: [
    ['luyang', 'nanyang'], ['luyang', 'yingchuan'], ['luyang', 'sishui'], ['luyang', 'yangren'],
    ['yingchuan', 'chenliu'], ['chenliu', 'xingyang'], ['chenliu', 'suanzao'], ['xingyang', 'sishui'],
    ['sishui', 'hulao'], ['hulao', 'yanshi'], ['yangren', 'yanshi'], ['yangren', 'dagu'],
    // the capital is out of reach until Dong Zhuo has been beaten in the field (flag set at Dagu)
    ['dagu', 'luoyang', { lock: 'dagu_open' }], ['yanshi', 'luoyang', { lock: 'dagu_open' }],
  ],

  officers: [
    { id: 'sunjian', faction: 'wu', city: 'luyang', lv: 10, items: ['gudingdao'], quote: 'My tigers did not come all this way to look at a wall.' },
    { ...CAST.chengpu, faction: 'wu', city: 'luyang', lv: 7 },
    { id: 'huanggai', faction: 'wu', city: 'luyang', lv: 7 },
    { ...CAST.handang, faction: 'wu', city: 'luyang', lv: 6 },
    { ...CAST.zumao, faction: 'wu', city: 'luyang', lv: 6 },
    // fifteen, and told to stay with the baggage
    { id: 'sunce', faction: 'wu', city: 'luyang', lv: 4, quote: 'Father said watch the baggage. The baggage is quite safe. Come on!' },
    { ...CAST.zhuzhi, faction: null, status: 'hidden', city: 'yingchuan', lv: 6, find: 'always' },
    // the lords
    { id: 'yuanshao', faction: 'yuan', city: 'suanzao', lv: 9 },
    { id: 'yanliang', faction: 'yuan', city: 'suanzao', lv: 8 },
    { id: 'wenchou', faction: 'yuan', city: 'suanzao', lv: 8 },
    { id: 'yuanshu', faction: 'yuanshu', city: 'nanyang', lv: 8 },
    { id: 'jiling', faction: 'yuanshu', city: 'nanyang', lv: 7 },
    { id: 'caocao', faction: 'cao', city: 'chenliu', lv: 9 },
    { id: 'xiahoudun', faction: 'cao', city: 'chenliu', lv: 8, look: { eyepatch: false }, special: { name: 'Vanguard Fury', zh: '先鋒怒斬', kind: 'sweep', power: 1.2 } },
    // no post, no seat: they stand behind another man's chair
    { id: 'liubei', faction: null, status: 'reserve', city: 'suanzao', lv: 7 },
    { id: 'guanyu', faction: null, status: 'reserve', city: 'suanzao', lv: 9 },
    { id: 'zhangfei', faction: null, status: 'reserve', city: 'suanzao', lv: 9 },
    // Dong Zhuo's court
    { id: 'huaxiong', faction: 'dong', city: 'sishui', lv: 9, hold: true },
    { ...CAST.zhaocen, faction: 'dong', city: 'sishui', lv: 4 },
    { id: 'lubu', faction: 'dong', city: 'hulao', lv: 13, hold: true },
    { id: 'zhangliao', faction: 'dong', city: 'hulao', lv: 7 },
    { id: 'gaoshun', faction: 'dong', city: 'hulao', lv: 7, hold: true },
    { id: 'huzhen', faction: 'dong', city: 'yangren', lv: 6 },
    { ...CAST.yangding, faction: 'dong', city: 'yangren', lv: 5 },
    { id: 'lijue', faction: 'dong', city: 'dagu', lv: 6, hold: true },
    { id: 'guosi', faction: 'dong', city: 'dagu', lv: 6 },
    { id: 'zhangji', faction: 'dong', city: 'yanshi', lv: 6 },
    { id: 'niufu', faction: 'dong', city: 'yanshi', lv: 4 },
    { id: 'xurong', faction: 'dong', city: 'xingyang', lv: 8, hold: true },
    { id: 'dongzhuo', faction: 'dong', city: 'luoyang', lv: 11, hold: true },
    { id: 'liru', faction: 'dong', city: 'luoyang', lv: 7, hold: true },
    { id: 'fanchou', faction: 'dong', city: 'luoyang', lv: 7, hold: true },
  ],
  npcs: [who('sunquan_boy', 'wu')],

  items: [
    TREASURE.gudingdao,
    'imperialseal', 'wineofvalor', 'sevenstar',
  ],
  treasury: [],

  objectives: {
    text: 'Beat Dong Zhuo in the field, and take Luoyang before the end of week 26.',
    win: [
      { type: 'capture', city: 'luoyang', text: 'Take Luoyang' },
      { type: 'flag', flag: 'alliance_left', text: 'Answer the lords at Suanzao' },
    ],
    lose: [
      { type: 'lose_city', city: 'luyang', text: 'Luyang has fallen. The one army that was walking toward Dong Zhuo is scattered on the roads.' },
      { type: 'captured', officer: 'sunjian', text: 'Sun Jian, the Tiger, is in a cage in Luoyang, and the lords at Suanzao drink to his memory.' },
      { type: 'deadline', week: 26, text: 'Winter comes. The lords go home one by one, and Sun Jian\'s men have eaten their belts. Dong Zhuo endures.' },
    ],
  },

  difficulty: { easy: { enemyPower: 0.6, enemyRecruit: 0.5 }, normal: { enemyPower: 0.7, enemyRecruit: 0.5 }, hard: { enemyPower: 0.9, enemyRecruit: 0.85 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: 'Sun Jian rides south for home, with the Imperial Seal hidden under his cloak and his old companions around him. He was the only lord who beat Dong Zhuo, and now he is the first to leave. Behind him the alliance of Suanzao falls apart. Ahead of him, faster than he can ride, goes a messenger with a letter from Yuan Shao.',
    teaser: 'Yuan Shao has written to Liu Biao, governor of Jing: a thief is coming home by your road. Stop him. Will Sun Jian ever reach his river? Listen to the next chapter: Death of the Tiger.',
    defeat: 'Of the eighteen who swore, one marched. Now there is none.',
  },

  tutorial: [
    { id: 'pan', text: 'Drag to look around. Pinch or scroll to zoom.', until: 'pan', delay: 1.0, timeout: 7 },
    { id: 'city', text: 'Tap <b>Luyang</b>, your base, to see your officers.', target: 'city:luyang', until: 'sheet:luyang' },
    { id: 'select', text: 'Tap officers, then <b>March</b>. Officers who march together fight together.', target: '.sheet .ocard', until: 'marchmode' },
    { id: 'ledger', text: 'Cities pay gold and food each week, and marching armies eat double. Tap here for the forecast.', target: '.mh-res', until: 'never', on: 'week', timeout: 8 },
    { id: 'orders', text: 'Tap an order, then tap it again to confirm. <b>Counter</b> names the order that beats the enemy\'s.', target: '.bh-orders', until: 'order', scene: 'battle', on: 'battleStart', timeout: 14 },
    { id: 'musou', text: 'Musou is ready. Tap <b>無雙 Musou</b> to unleash your officer\'s special attack.', target: '.bh-musou', until: 'musou', scene: 'battle', on: 'musouReady' },
    { id: 'duel', text: 'A <b>duel</b>: scissors, paper, stone. Each round, pick a move.', target: '.dl-btns', until: 'never', scene: 'battle', on: 'duelStart', timeout: 8 },
  ],

  events: [
    // ───────── the oath, and the camp ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          "190 AD. Dong Zhuo, a general from the west, has murdered the emperor, put a boy on the throne, and rules the empire in the boy's name.",
          'At Suanzao eighteen lords swear in blood to bring him down. Then they look at the road to Luoyang, his capital, and at one another.',
        ] },
        { do: 'camera', city: 'suanzao', distance: 40 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['yuanshao', "We must take Sishui Gate first. Dong Zhuo's general Hua Xiong holds it with fifty thousand men. Which of you will lead the way?"],
          ['narrator', 'Seventeen lords find something to look at in their cups.'],
          ['sunjian', 'I will. My tigers are from the river country. They did not walk this far to hear speeches.'],
          ['yuanshao', 'Sun Jian! The realm will not forget it. My brother Yuan Shu keeps the grain for all our armies. He will see that you never want for it.'],
          ['yuanshu', 'Naturally. You have only to ask, Sun Jian. And to wait your turn.', { mood: 'wry' }],
          ['caocao', 'One cup of wine, Sun Jian, from the only other man here who has read the map. Come back and I will owe you a second.'],
          ['sunjian', 'Keep it warm, Cao Cao. And if I do not come back, drink it yourself, and then come after me.'],
        ] },
        { do: 'camera', city: 'luyang', distance: 42 },
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'Sun Jian camps at Luyang. Four veterans have followed him from Changsha, and so have two sons: Sun Ce, who is fifteen, and Sun Quan, nine.'],
          ['chengpu', 'The men are ready, my lord. Huang Gai has slept, Han Dang has eaten, and Zu Mao has done neither.'],
          ['zumao', 'I will sleep in Luoyang. I hear the beds are good.', { mood: 'wry' }],
          ['sunce', 'I am fifteen, Father. You were seventeen when you jumped ashore alone to fight the pirates. That is only two years.'],
          ['sunjian', 'You will watch the baggage, Ce. And your brother.'],
          ['sunquan_boy', 'I have watched it already. There are eleven days of rice in it, Father. Yuan Shu\'s man said it was thirty.'],
          ['sunjian', 'Did he. You counted?', { mood: 'wry' }],
          ['sunquan_boy', 'Twice. I thought the first time I must be wrong, because he was so polite.'],
          ['sunjian', 'Nine years old. Your brother will win me cities, Quan, and you will tell me what is in them. To Sishui!'],
        ] },
        { do: 'objective', text: 'March on Hua Xiong at Sishui Gate, or west on Yangren. Luoyang must fall before the end of week 26.' },
        { do: 'tutorial', step: 'pan' },
      ],
    },
    {
      id: 'grain_withheld', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'dialogue', place: 'nanyang', lines: [
          ['jiling', 'My lord, Sun Jian has sent a third rider for the grain you promised him. He says his men have begun to eat their mules.'],
          ['yuanshu', 'Think, Ji Ling. If he loses, it costs me a little rice. If he wins, we shall have driven a wolf out of Luoyang and let a tiger in.'],
          ['yuanshu', 'Tell him the roads are bad.'],
        ] },
        { do: 'supply', food: -70 },
        { do: 'toast', text: 'Yuan Shu\'s grain does not come. The army eats 70 food out of its own stores.' },
      ],
    },

    // ───────── the red headscarf ─────────
    // on the first march at the gate, or in week 3 if nobody has marched
    { id: 'scarf', trigger: 'march', when: { through: 'sishui', ...RAID_WHEN }, actions: RAID },
    { id: 'scarf_week', trigger: 'week', when: { weekGte: 3, ...RAID_WHEN }, actions: RAID },
    { id: 'scarf_again', trigger: 'week', once: false, when: { flag: 'scarf_fight' }, actions: [SCARF_FIGHT] },
    { id: 'raid_again', trigger: 'week', once: false, when: { flag: 'raid_fight' }, actions: [RAID_FIGHT] },
    { // the gate taken, or Hua Xiong gone, before the raid could be made
      id: 'scarf_skip', trigger: 'week', when: { weekGte: 3, notFlag: 'scarf_over', any: [{ notServes: { huaxiong: 'dong' } }, { owner: { sishui: 'player' } }, { notServes: { zumao: 'wu' } }] },
      actions: [{ do: 'flag', set: 'scarf_over' }],
    },
    {
      id: 'scarf_battle', trigger: 'battle_start', once: false, when: { att: 'huaxiong', def: 'zumao', flag: 'scarf_fight' },
      actions: [{ do: 'battle', endure: 55, hunt: true, time: 'night', weather: 'embers', place: 'camp', loseFate: 'slain', title: 'The Red Headscarf', titleZh: '赤幘誘敵', music: 'duel',
        held: { gen: 0.42, zh: '脫身', en: 'INTO THE TREES', zh1: '幘', done: 'Out of the light', line: 'Zu Mao hangs the scarf on a burnt post and is gone into the trees.', log: 'Zu Mao led Hua Xiong\'s riders away from Sun Jian.',
          msg: '<b>Be very loud.</b> They are all after the red scarf. Keep Zu Mao standing until time is up, with a third of his health, and he comes home.' } }],
    },
    { // he comes home
      id: 'scarf_home', trigger: 'battle_end', when: { att: 'huaxiong', def: 'zumao', flag: 'scarf_fight', escaped: true, hpGte: { zumao: ZUMAO_HP } },
      actions: [
        { do: 'flag', set: 'zumao_home' },
        { do: 'effects', list: [{ loyalty: ['zumao', 10] }, { remember: 'zumao_lives' }, { annal: 'Zu Mao hung the red headscarf on a burnt post, lay in the long grass until the riders tired of it, and walked home.' }] },
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'Hua Xiong\'s riders ring a red scarf in the dark three deep, and close in, and find it hanging on a burnt post.'],
          ['narrator', 'At sunrise a man with grass in his hair walks into the new camp. He has no helmet, no horse, and no scarf.'],
          ['zumao', 'I lost it, my lord. I am sorry. It was a good scarf.', { mood: 'wry' }],
          ['sunjian', 'Come here, Zu Mao. Come here, and let me count your arms and legs.', { mood: 'grief' }],
        ] },
      ],
    },
    { // he does not (caught, or too badly hurt to reach the trees)
      id: 'scarf_lost', trigger: 'battle_end', when: { att: 'huaxiong', def: 'zumao', flag: 'scarf_fight', any: [{ escaped: false }, { hpLt: { zumao: ZUMAO_HP } }] },
      actions: [
        { do: 'flag', set: 'zumao_dead' },
        { do: 'status', officer: 'zumao', status: 'dead' },
        { do: 'effects', list: [{ annal: 'Zu Mao hung the red headscarf on a burnt post and waited beside it. He was killed striking at Hua Xiong out of the trees.' }] },
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'Hua Xiong\'s riders ring a red scarf in the dark three deep, and close in, and find it hanging on a burnt post.'],
          ['narrator', "Zu Mao is waiting behind it with two swords. He cuts his way as far as Hua Xiong's bridle before they bring him down."],
          ['huanggai', 'The scouts found the scarf, my lord. They found him a little way off. He was still facing the gate.', { mood: 'grief' }],
          ['sunjian', 'He asked me once for a scarf like it. I told him to buy his own.', { mood: 'grief', pose: 'loss' }],
          ['sunjian', 'I shall wear this one now, and I will not have it washed until Hua Xiong is dead.', { mood: 'angry' }],
        ] },
      ],
    },
    { id: 'scarf_done', trigger: 'battle_end', when: { att: 'huaxiong', def: 'zumao', flag: 'scarf_fight' }, actions: [{ do: 'unflag', set: 'scarf_fight' }] },
    {
      id: 'raid_battle', trigger: 'battle_start', once: false, when: { att: 'huaxiong', def: 'sunjian', flag: 'raid_fight' },
      actions: [{ do: 'battle', endure: 80, hunt: true, hero: TIGER, foePower: 1.7, time: 'night', weather: 'embers', place: 'camp', loseFate: 'fled', title: 'The Raid on Luyang', titleZh: '魯陽夜襲', music: 'duel',
        held: { gen: 0.8, zh: '突圍', en: 'THROUGH THEM', zh1: '突', done: 'Clear of the camp', line: 'Sun Jian cuts his way out of the burning camp with the scarf still on his head.', log: 'Sun Jian broke out of the night raid at Luyang.',
          msg: '<b>Go through them.</b> Every rider they have can see the red scarf. Hold on until the clock runs out and the way is clear.' } }],
    },
    {
      id: 'raid_out', trigger: 'battle_end', when: { att: 'huaxiong', def: 'sunjian', flag: 'raid_fight', escaped: true },
      actions: [
        { do: 'losses', officers: ['chengpu', 'handang', 'huanggai'], troops: 0.75 }, // nobody drew them off the camp
        { do: 'effects', list: [{ remember: 'zumao_lives' }] },
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'Sun Jian comes out of the smoke at a walk. A quarter of the army does not come out behind him.'],
          ['zumao', 'If I had worn the scarf, my lord, it would have cost you one man. I had done the sum.'],
          ['sunjian', 'I had done it too. I did not like the answer.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'raid_lost', trigger: 'battle_end', when: { att: 'huaxiong', def: 'sunjian', flag: 'raid_fight', escaped: false, serves: { zumao: 'wu' } },
      actions: [
        { do: 'flag', set: 'zumao_dead' },
        { do: 'status', officer: 'zumao', status: 'dead' },
        { do: 'effects', list: [{ annal: 'When the camp broke, Zu Mao took the red headscarf off his lord\'s head and rode the other way in it. He did not come back.' }] },
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'When the line breaks, Zu Mao does not ask again. He takes the scarf off his lord\'s head as he passes, and rides the other way.'],
          ['chengpu', 'Their horsemen all went after Zu Mao, my lord, and so you are alive. He has not come back.', { mood: 'grief' }],
          ['sunjian', 'I said no man would wear it for me. He never did listen.', { mood: 'grief', pose: 'loss' }],
        ] },
      ],
    },
    { id: 'raid_done', trigger: 'battle_end', when: { att: 'huaxiong', def: 'sunjian', flag: 'raid_fight' }, actions: [{ do: 'unflag', set: 'raid_fight' }] },

    // ───────── the grain ─────────
    {
      id: 'grain_ride', trigger: 'week', when: { weekGte: 5, flag: 'scarf_over', notFlag: 'grain_over', serves: { sunjian: 'wu' } },
      actions: [
        { do: 'flag', set: 'grain_over' },
        { do: 'narrate', lines: ['Eleven times Sun Jian has written to Yuan Shu for the grain he was promised. He has had eleven polite answers, and no grain.', 'That night he saddles his own horse, and rides a hundred li without a guard to Nanyang, where Yuan Shu has his camp.'] },
        { do: 'dialogue', place: 'nanyang', lines: [
          ['yuanshu', 'Sun Jian! At this hour? You are covered in mud. If this is about the carts, the roads...'],
          ['sunjian', 'I have just come by the road. It is an excellent road.'],
          ['narrator', 'Sun Jian kneels, sweeps the rushes off the floor, and draws the war for him on the bare earth with one finger.'],
          ['narrator', 'He draws the passes and the river, and one small mark for his own army, a long way from any help.'],
        ] },
        { do: 'choice', id: 'grain', kind: 'decision', place: 'nanyang',
          prompt: 'Sun Jian has drawn the war on Yuan Shu\'s floor. His army has two days of rice. How does he ask?',
          options: [
            { label: 'Shame him with the truth', zh: '畫', set: 'grain_shame', history: true, counsel: ['chengpu', 'He is proud, my lord, not made of stone. Show him what the realm will say of him.'],
              effects: [{ rep: { virtue: 3 } }, { flag: 'grain_ok' }, { annal: 'Sun Jian rode a hundred li by night, drew the war on Yuan Shu\'s floor with his finger, and shamed him into sending the grain.' }],
              actions: [
                { do: 'dialogue', place: 'nanyang', lines: [
                  ['sunjian', 'Dong Zhuo never harmed me. It was your uncle he killed, and all your house in the capital with him.'],
                  ['sunjian', "I fight him for the realm, and for your family's dead. And you starve my men, because someone whispered that I want Luoyang for myself!"],
                  ['narrator', 'Yuan Shu looks at the little mark on the floor for some time.'],
                  ['yuanshu', 'Load the carts. All of them. Tonight.', { mood: 'grief' }],
                ] },
                { do: 'supply', food: 130 },
                { do: 'toast', text: 'Yuan Shu sends 130 food tonight, and more every four weeks.' },
              ] },
            { label: 'Put the sword on the map', zh: '劍', set: 'grain_sword', counsel: ['huanggai', 'We have asked him nicely eleven times, my lord. I say show him the edge.'],
              effects: [{ rep: { dread: 3 } }, { annal: 'Sun Jian laid his blade across Yuan Shu\'s floor and left with every cart in Nanyang. Yuan Shu never forgave it.' }],
              actions: [
                { do: 'dialogue', place: 'nanyang', lines: [
                  ['sunjian', 'That mark is my army, and it is starving. This is my sword. Tonight I leave with your rice, or with your head. You choose which.', { mood: 'angry' }],
                  ['yuanshu', 'You would not dare! Guards! ...No. No, wait. Load his carts.'],
                  ['yuanshu', 'Every cart, General. And I hope you choke on every grain.', { mood: 'angry' }],
                ] },
                { do: 'supply', food: 220 },
                { do: 'toast', text: 'You leave with 220 food. Yuan Shu will not send another sack.' },
              ] },
          ] },
      ],
    },
    // what the honest answer earns (the sword earns it all at once, and nothing after)
    ...[9, 13, 17, 21].map((week) => ({
      id: `grain_cart_${week}`, trigger: 'week', when: { week, flag: 'grain_ok', notFlag: 'alliance_left' },
      actions: [{ do: 'supply', food: 60 }, { do: 'toast', text: 'Yuan Shu\'s carts come in from Nanyang: 60 food.' }],
    })),
    {
      id: 'calm_feast', trigger: 'week', when: { weekGte: 6, flag: 'grain_over', serves: { huzhen: 'dong' }, owner: { yangren: 'dong', luyang: 'player' } },
      actions: [
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', "The grain has come, and Sun Jian is drinking with the carters outside Luyang. Then Dong Zhuo's general Hu Zhen rides up with all his horse."],
          ['handang', 'Riders, my lord! Thousands. We have two hundred men out here, and the cups are full.'],
          ['sunjian', 'Then drink. Nobody stands up. The first man to run will have the whole town trampling itself in that gate.'],
          ['narrator', 'He tells a long story about a fish. Company by company, the men behind him walk in through the gate.'],
          ['narrator', 'He finishes the story, empties the cup, and gets up last.'],
          ['huzhen', 'They are drinking. They have seen us, and they are drinking. Where is the rest of his army? Back! It is a trap!'],
          ['sunce', 'Father, there was no trap. There was no one behind us at all.'],
          ['sunjian', 'I know, Ce. Why do you think I was the last to stand up? My knees were shaking.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ loyalty: ['handang', 4] }, { loyalty: ['sunce', 4] }, { annal: 'With Hu Zhen\'s horsemen in sight, Sun Jian finished his cup and his story before he let anyone go in through the gate.' }] },
        { do: 'losses', officer: 'huzhen', troops: 0.85 },
        { do: 'toast', text: 'Hu Zhen has marched his men to Luyang and back for nothing. Yangren is tired.' },
      ],
    },

    // ───────── Hua Xiong ─────────
    {
      id: 'sishui_words', trigger: 'battle_start', when: { city: 'sishui', def: 'huaxiong', player: true },
      actions: [{ do: 'dialogue', place: 'sishui', lines: [
        ['huaxiong', 'The kitten came back! Which of you is wearing the red hat today, Sun Jian? I\'d hate to chase the wrong one!', { pose: 'taunt' }],
        ['sunjian', 'You need not look for the hat today. I am Sun Jian, and I am coming for you!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'sishui_battle', trigger: 'battle_start', once: false, when: { city: 'sishui', def: 'huaxiong', att: 'sunjian' },
      actions: [{ do: 'battle', hero: TIGER, fate: 'slain', title: 'For the Red Headscarf', titleZh: '猛虎報恩', music: 'duel' }],
    },
    {
      id: 'sishui_battle_other', trigger: 'battle_start', once: false, when: { city: 'sishui', def: 'huaxiong', player: true, notOfficer: 'sunjian' },
      actions: [{ do: 'battle', fate: 'slain', title: 'The Gate at Sishui', titleZh: '汜水關前' }],
    },
    {
      id: 'huaxiong_falls', trigger: 'battle_end', when: { loser: 'huaxiong', fate: 'slain', winnerSide: 'player', notFlag: 'hua_dead' },
      actions: [
        { do: 'flag', set: 'hua_dead' },
        { do: 'flag', set: 'hua_ours' },
        { do: 'effects', list: [{ annal: 'Sun Jian\'s army killed Hua Xiong at Sishui Gate, while the lords at Suanzao were still choosing a champion.' }] },
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', "Hua Xiong lies dead in his own gateway. In his saddlebag they find a strip of red cloth, torn from Sun Jian's scarf in the night raid."],
          ['sunjian', 'That is ours. Give it to me. The men who died that night lie at Luyang, and I will take it to them myself.', { mood: 'grief' }],
          ['huanggai', 'And the lords, my lord? Shall I send them his helmet?'],
          ['sunjian', 'Send it. Perhaps they will pour a drink into it.', { mood: 'wry' }],
        ] },
      ],
    },
    { // week 8: the wine that was still warm
      id: 'guanyu_wine', trigger: 'week', when: { weekGte: 8, flag: 'scarf_over', notFlag: 'hua_dead', serves: { huaxiong: 'dong' }, owner: { sishui: 'dong' } },
      actions: [
        { do: 'flag', set: 'hua_dead' },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['narrator', 'Hua Xiong, bored with waiting, rides to the lords\' own camp and shakes a red scarf at it on the end of a pole.'],
          ['narrator', "Two of the lords' champions, Yu She and then Pan Feng, ride out to fight him. Neither comes back."],
          ['guanyu', 'I will go. I will take Hua Xiong\'s head, and lay it before this tent.'],
          ['yuanshu', 'Who is that? A mounted archer? Have we no generals left, that an archer answers for us? Put him out!', { mood: 'angry' }],
          ['caocao', 'Hua Xiong will not know he is an archer. Pour him a cup first. It is a cold morning.'],
          ['guanyu', 'Pour the wine. I go now, and I shall come back for it.'],
          ['narrator', 'The drums shake the tent. There is one great shout, and then hooves. Guan Yu sets the head on the table and drinks. The wine is still warm.'],
        ] },
        { do: 'status', officer: 'huaxiong', status: 'dead' },
        { do: 'fort', city: 'sishui', value: 2 },
        { do: 'effects', list: [{ annal: 'Guan Yu, a mounted archer of no rank, killed Hua Xiong before a cup of wine could cool.' }] },
        { do: 'toast', text: 'Hua Xiong is dead, and Sishui Gate has lost its heart: only Zhao Cen holds it now.' },
      ],
    },
    // Liu Bei at the grave
    {
      id: 'liubei_comes', trigger: 'week', when: { flag: 'hua_dead', notFlag: 'liubei_met', weekGte: 6 },
      actions: [
        { do: 'flag', set: 'liubei_met' },
        { do: 'narrate', lines: ['Three men come to Luyang on two horses. The eldest walks. He has long ears, hands rough from weaving sandals, and a jar of cheap wine.'] },
      ],
    },
    {
      id: 'liubei_grave', trigger: 'week', when: { flag: 'hua_dead', notFlag: 'liubei_met', weekGte: 6, status: { zumao: 'dead' } },
      actions: [{ do: 'dialogue', place: 'luyang', lines: [
        ['liubei', 'General Sun. I am Liu Bei, of Zhuo. I never met Zu Mao. We have brought him a drink. Will you show us where he lies?'],
        ['sunjian', 'The lords sent a clerk to ask for the number of my dead. You are the first to ask for a name. Who do you serve?'],
      ] }],
    },
    {
      id: 'liubei_camp', trigger: 'week', when: { flag: 'hua_dead', notFlag: 'liubei_met', weekGte: 6, any: [{ flag: 'zumao_home' }, { notFlag: 'zumao_dead' }] },
      actions: [{ do: 'dialogue', place: 'luyang', lines: [
        ['liubei', 'General Sun. I am Liu Bei, of Zhuo. My brothers and I wished to see the one army that has marched. We brought wine. It is not good wine.'],
        ['sunjian', 'You walked here with it. The other lords have good wine, and not one of them has come this far. Sit. Whom do you serve?'],
      ] }],
    },
    {
      id: 'liubei_talk', trigger: 'week', when: { flag: 'hua_dead', notFlag: 'liubei_met', weekGte: 6 },
      actions: [
        { do: 'dialogue', place: 'luyang', lines: [
          ['liubei', 'I hold no post worth naming. At Suanzao I stand behind another man\'s chair, and my brothers stand behind me.'],
          ['zhangfei', 'They asked us our rank before they asked our names! Eighteen lords, and not one of them with a dirty boot!'],
          ['sunjian', 'I have a seat there, Liu Bei. I would trade it for your two brothers and call it a bargain.'],
          ['guanyu', 'We are not for trade, General. But we know an honest price when we hear one.'],
          ['sunquan_boy', 'Sir, is it true you wove sandals? How many pairs in a day?'],
          ['liubei', 'Six, young master. Seven if my mother was watching.'],
          ['sunquan_boy', 'That is a hundred and eighty men shod in a month. Father, he should be a lord.'],
          ['liubei', 'If you ever hold a river, young master, and I ever need to cross it, I will remind you that you said so.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ remember: 'liu_sun_wine' }, { annal: 'Liu Bei, a man with no post, walked to Luyang with a jar of wine for Sun Jian\'s dead. Sun Jian\'s second son asked him about sandals.' }] },
      ],
    },
    {
      id: 'three_heroes', trigger: 'week', when: { weekGte: 12, flag: 'liubei_met', serves: { lubu: 'dong' }, owner: { hulao: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', 'News comes from the north. Before Hulao Gate, Liu Bei and his two brothers have fought Lu Bu, the strongest man alive, all three at once.'],
          ['narrator', 'After a hundred passes it was Lu Bu who turned his horse.'],
          ['handang', 'Our scout saw Lu Bu ride in under the gate, my lord, with the long feathers of his helmet broken. He has not come out since.'],
        ] },
        { do: 'fort', city: 'hulao', value: 2 },
        { do: 'losses', officer: 'lubu', troops: 0.7, hp: 0.8 },
        { do: 'toast', text: 'Hulao Gate is shaken: its walls are weaker, and Lu Bu has been hurt.' },
      ],
    },

    // ───────── Yangren, and the marriage offer ─────────
    {
      id: 'yangren_words', trigger: 'battle_start', when: { city: 'yangren', kind: 'siege', player: true, serves: { huzhen: 'dong' } },
      actions: [{ do: 'dialogue', place: 'yangren', lines: [
        ['huzhen', 'I told the army I would hang one of their own officers to teach them order. Now none of them will tell me anything!'],
        ['chengpu', "Hu Zhen's men are shouting in the dark that we are upon them, my lord. We have not even left our camp yet."],
        ['sunjian', 'Then let us not make liars of them.', { mood: 'wry' }],
      ] }],
    },
    {
      id: 'yangren_taken', trigger: 'capture', when: { city: 'yangren', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['liru', 'Yangren is lost, Chancellor, and Hu Zhen\'s army with it.'],
          ['dongzhuo', 'I fought beside that Sun Jian once, against the Qiang. I told our commander he was the only man there worth fearing, and he laughed at me.'],
          ['dongzhuo', 'The lords at Suanzao are a flock of ducks. This one is coming to kill me. Li Jue! Go and find out what he costs.'],
        ] },
        { do: 'move', officer: 'dongzhuo', city: 'dagu' },
        { do: 'objective', text: 'Dong Zhuo has come out to Dagu Pass himself. Beat him there, and the road to Luoyang is open.' },
      ],
    },
    {
      id: 'proposal', trigger: 'week', when: { notFlag: 'proposal_over', owner: { yangren: 'player' }, serves: { lijue: 'dong', sunjian: 'wu' } },
      actions: [
        { do: 'flag', set: 'proposal_over' },
        { do: 'dialogue', place: 'yangren', lines: [
          ['lijue', 'General Sun, the Chancellor has a daughter, and you have sons. He also has a blank list.'],
          ['lijue', 'Write on it the names of your family, and beside each name the province you would like for it.'],
          ['sunce', 'He wants to marry me to somebody?'],
        ] },
        { do: 'choice', id: 'proposal', kind: 'decision', place: 'yangren',
          prompt: 'Dong Zhuo offers Sun Jian a marriage between their houses, and any office he cares to write down. What does Sun Jian say?',
          options: [
            { label: 'Tear up the list', zh: '拒', set: 'offer_torn', history: true, counsel: ['handang', 'Say it loudly, my lord. The men are listening behind the tent.'],
              effects: [{ rep: { virtue: 3 } }, { loyalty: ['handang', 4] }, { loyalty: ['chengpu', 4] }, { annal: 'Dong Zhuo offered Sun Jian a marriage and a list of offices to fill in. He tore up the list and marched on Dagu.' }],
              actions: [{ do: 'dialogue', place: 'yangren', lines: [
                ['sunjian', 'Tell him: he has defied Heaven and thrown down the throne. Until his head hangs for all the realm to see, I shall not rest in my grave!', { mood: 'angry' }],
                ['sunjian', 'Marry into THAT house? I do not kill messengers, Li Jue. Go, and go quickly, or I will grind your bones to powder!'],
              ] }] },
            { label: 'Ask for time to think', zh: '緩', set: 'offer_kept', counsel: ['chengpu', 'A man who thinks he is buying you does not attack you. Three weeks, my lord. I could use three weeks.'],
              effects: [{ rep: { virtue: -2 } }, { loyalty: ['handang', -4] }, { annal: 'Sun Jian kept Dong Zhuo\'s matchmaker waiting three weeks for an answer, and used them to feed his army.' }],
              actions: [
                { do: 'ai', faction: 'dong', aggression: 0.1 },
                { do: 'supply', gold: 80 },
                { do: 'flag', set: 'stalling' },
                { do: 'dialogue', place: 'yangren', lines: [
                  ['sunjian', 'It is a long list. My clerk writes slowly. Leave the silk, and come back when the moon is full.'],
                  ['handang', 'The men heard you say yes, my lord.', { mood: 'angry' }],
                  ['sunjian', 'The men heard me say later. So did he. Only one of them has to believe it.'],
                ] },
                { do: 'toast', text: 'Dong Zhuo waits for an answer: his armies hold back, and his gift is 80 gold.' },
              ] },
          ] },
      ],
    },
    { id: 'proposal_ends', trigger: 'week', when: { since: { stalling: 3 } }, actions: [{ do: 'ai', faction: 'dong', aggression: 0.55 }, { do: 'toast', text: 'The moon is full, and Dong Zhuo understands that he has been made to wait for nothing. His armies stir.' }] },

    // ───────── Dagu: he almost has him ─────────
    {
      id: 'dagu_words', trigger: 'battle_start', when: { city: 'dagu', kind: 'siege', player: true, fights: 'dongzhuo' },
      actions: [{ do: 'dialogue', place: 'dagu', lines: [
        ['narrator', 'At Dagu Pass the emperors of the Han lie buried in the hills on both sides. Most of the tombs have been broken open.'],
        ['sunjian', 'Dong Zhuo has had men up here with spades. He robs even dead emperors of their gold.', { mood: 'angry' }],
        ['dongzhuo', 'Sun Jian! They will not feed you, they will not follow you, and they will not thank you. Whose war do you think this is?'],
        ['sunjian', 'I was never told. So I took it for mine.'],
      ] }],
    },
    {
      id: 'dagu_battle', trigger: 'battle_start', once: false, when: { city: 'dagu', kind: 'siege', player: true, def: 'dongzhuo' },
      actions: [{ do: 'battle', boss: TYRANT, hero: TIGER, retreatAt: 0.35, fate: 'fled', time: 'dusk', title: 'Among the Tombs', titleZh: '諸陵之戰', music: 'duel', note: TOMBS }],
    },
    {
      id: 'dagu_taken', trigger: 'capture', when: { city: 'dagu', to: 'player' },
      actions: [
        { do: 'flag', set: 'dagu_open' },
        { do: 'status', officer: 'dongzhuo', status: 'reserve' },
        { do: 'status', officer: 'liru', status: 'reserve' },
        { do: 'burn', city: 'luoyang' },
        { do: 'fort', city: 'luoyang', value: 2 },
        { do: 'move', officer: 'lubu', city: 'luoyang' },
        { do: 'effects', list: [{ annal: 'Sun Jian beat Dong Zhuo himself among the tombs of the Han, and sent to the lords for one fresh column to finish it.' }] },
        { do: 'narrate', lines: ['Dong Zhuo\'s line breaks. He leaves his banner and his drums on the hill, and runs for the capital in a carriage with its lamps out.'] },
        { do: 'dialogue', place: 'dagu', lines: [
          ['chengpu', 'Ten li, my lord! He is ten li ahead of us in a cart!'],
          ['sunjian', 'And my horses are dead on their feet, and half my men are holding the other half up. Ten li.', { mood: 'grief' }],
          ['sunjian', 'There are two hundred thousand men at Suanzao who have not drawn a sword since spring. Three riders, now!'],
          ['sunjian', 'Ask them for one column. One, and this ends tonight.'],
        ] },
        { do: 'camera', city: 'suanzao', distance: 40 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['narrator', 'The lamps are lit at Suanzao, and the lords are watching dancers. Three riders stand in the doorway, covered in mud. Sun Jian asks for help.'],
          ['yuanshao', 'He has beaten Dong Zhuo? Himself? Splendid. ...How badly beaten? I mean, is Sun Jian in the capital already?'],
          ['yuanshu', 'And whom would our Sun Jian set on the throne, I wonder, if he got there alone?', { mood: 'wry' }],
          ['caocao', 'He is ten li away from him! What are you all waiting for? Get up! Half a day, and there is no more Dong Zhuo!', { mood: 'angry' }],
          ['yuanshao', 'Cao Cao, sit. The men are tired. It would be rash. Send the general our warmest admiration, and a jar of the good wine.'],
          ['caocao', 'You are children, all of you! I am ashamed that I ever swore an oath with you!', { mood: 'angry' }],
        ] },
        { do: 'camera', city: 'dagu', distance: 45 },
        { do: 'dialogue', place: 'dagu', lines: [
          ['narrator', 'At dawn the three riders come back with a jar of wine, and not one soldier. Beyond the pass, the western sky is red.'],
          ['huanggai', 'That is not the sunrise, my lord. That is Luoyang.'],
          ['sunjian', 'I asked them for soldiers.', { mood: 'grief', pose: 'loss' }],
          ['sunce', 'What shall I do with the wine, Father?'],
          ['sunjian', 'Pour it out on the road. Someone thirstier than I am will have it. Then saddle up. There may still be a city to save.'],
        ] },
        { do: 'flag', set: 'riders_over' },
        { do: 'objective', text: 'Luoyang is burning, and Lu Bu holds the rear. Take the capital before the end of week 26.' },
        { do: 'toast', text: 'The roads to Luoyang are open, from Dagu Pass and from Yanshi.' },
      ],
    },
    { // Cao Cao goes alone
      id: 'cao_rides', trigger: 'week', when: { flag: 'riders_over', owner: { xingyang: 'dong' }, serves: { xurong: 'dong' }, status: { xurong: 'active', caocao: 'active' } },
      actions: [{ do: 'march', officer: 'caocao', dest: 'xingyang', must: true }, { do: 'flag', set: 'cao_rode' }],
    },
    {
      id: 'cao_beaten', trigger: 'ai_battle', when: { att: 'caocao', city: 'xingyang' },
      actions: [
        { do: 'battle', winner: 1, fate: 'fled' },
        { do: 'dialogue', place: 'xingyang', lines: [
          ['narrator', 'One lord out of eighteen has marched after all. Cao Cao goes west with five thousand men.'],
          ['narrator', "Dong Zhuo's general Xu Rong is waiting for him on the Bian river, with a far larger army."],
          ['caocao', 'So this is what it is like to march alone, Sun Jian.', { mood: 'grief', pose: 'loss' }],
        ] },
        { do: 'flag', set: 'cao_lost' },
      ],
    },

    // ───────── Luoyang: the ashes, the well, and the boy ─────────
    {
      id: 'luoyang_words', trigger: 'battle_start', when: { city: 'luoyang', kind: 'siege', player: true, fights: 'lubu' },
      actions: [{ do: 'dialogue', place: 'luoyang', lines: [
        ['narrator', 'Luoyang has burned to the ground, and its people are gone. One man waits on a red horse where the south gate used to be: Lu Bu.'],
        ['lubu', "The Chancellor has driven the boy emperor and a million people west to Chang'an. He burned the rest, and left me here to hold the door."],
        ['sunjian', 'You are the best soldier alive, Fengxian, and you serve the man who did this. How do you sleep?'],
        ['lubu', 'Nobody asks Lu Bu that. ...Nobody asks Lu Bu anything. Come here!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'luoyang_battle', trigger: 'battle_start', once: false, when: { city: 'luoyang', kind: 'siege', player: true, def: 'lubu' },
      actions: [{ do: 'battle', boss: FLYING, hero: TIGER, retreatAt: 0.4, fate: 'fled', time: 'night', weather: 'embers', title: 'The Rearguard at Luoyang', titleZh: '洛陽殿後', music: 'duel',
        note: '<b>Lu Bu holds the door.</b> He only has to be hurt badly enough to leave it.' }],
    },
    {
      id: 'luoyang_ashes', trigger: 'capture', when: { city: 'luoyang', to: 'player' },
      actions: [
        { do: 'narrate', lines: [
          'Sun Jian walks into the capital of the Han with a wet cloth over his mouth. For two hundred li around, not a dog barks.',
          'He puts out the fires. He closes the tombs, one by one, with his own men\'s hands.',
          'He pitches his tent on the floor of the Hall of Virtue, where there is no longer any hall.',
        ] },
      ],
    },
    { // (Cao Cao comes in from the Bian river only if he was beaten there)
      id: 'luoyang_mengde', trigger: 'capture', when: { city: 'luoyang', to: 'player', flag: 'cao_lost', status: { caocao: 'active' } },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['narrator', 'On the third evening, one rider comes in from the east with his arm tied up in a strip of banner. He leads a horse that is not his.'],
          ['caocao', 'I owe you a cup of wine, Sun Jian. I started with five thousand men and a full jar. I have about five hundred, and no jar.'],
          ['sunjian', 'Sit down, Cao Cao, before you fall. You marched. None of the others did.'],
          ['caocao', 'I marched. Cao Hong gave me his horse on the Bian river, or I should be lying in it. The other lords are still drinking.'],
          ['sunjian', 'I was ten li behind him. Ten li. I could see his lamps before he put them out.', { mood: 'grief' }],
          ['caocao', 'Then learn what I have learned. We could have beaten Dong Zhuo. The others would rather let him go than see you win.'],
          ['sunjian', 'And you? What do you want?'],
          ['caocao', 'Tonight? To sleep. After that I think I shall stop asking other men for permission.', { mood: 'wry' }],
          ['caocao', 'Go home, Sun Jian. Whatever you find in these ashes, do not let them see you pick it up.'],
        ] },
      ],
    },
    {
      id: 'luoyang_taken', trigger: 'capture', when: { city: 'luoyang', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['sunjian', "The emperor's star is dim tonight. Traitors ruin the state, the people are in mud and fire, and the capital is empty.", { mood: 'grief' }],
          ['narrator', 'That night a sentry sees light standing on a well south of the Zhen Palace, in five colours, like oil on water. They lower a man on a rope.'],
          ['handang', 'A lady of the palace, my lord, drowned in the well. She has been there some days. This was tied round her neck in a brocade bag.'],
          ['chengpu', 'A red box. A gold lock. Open it... A seal, my lord. Four inches of jade, five dragons on it, and one corner mended with gold.'],
          ['chengpu', '"Having received the mandate of Heaven, may the emperor lead a long and prosperous life." My lord, this is the Imperial Seal!'],
          ['huanggai', 'The man who holds it may claim the throne, my lord, and Heaven has given it to the one lord who swept the graves. Take it home.'],
          ['narrator', 'It is very quiet. Little Sun Quan has come in to see why no one is asleep. He looks at the jade for a long moment before he speaks.'],
          ['sunquan_boy', 'Whose was it last year, Father?'],
          ['sunjian', 'The emperor\'s. Emperor Ling\'s, and then his son\'s.'],
          ['sunquan_boy', 'They are both dead. And then the eunuchs had it, and they are dead. And that lady had it, and she is in the well.'],
          ['sunquan_boy', 'Everyone who has held it this year is dead, or running. It has not been a lucky thing to be given.'],
          ['chengpu', 'Young master, this is the mandate of Heaven.'],
          ['sunquan_boy', 'If Heaven wanted us to keep it, sir, would it not have given us more than four thousand men?'],
          ['sunquan_boy', 'Tomorrow every lord will want to take it from us. Then it is only a stone, with eighteen enemies in the box.'],
          ['sunquan_boy', 'I would give it to somebody we do not like, and ask him for something that breathes. Soldiers, and horses.'],
          ['narrator', 'No one in the tent laughs. When this boy is grown, men will say of him that he weighs everything before he acts.'],
        ] },
        { do: 'item', item: 'imperialseal' },
        { do: 'effects', list: [{ remember: 'seal_sun' }] },
        { do: 'choice', id: 'seal', kind: 'decision', place: 'luoyang',
          prompt: 'The Imperial Seal lies on a camp table. The veterans see a crown. The boy sees eighteen enemies in a box. What does Sun Jian do?',
          options: [
            { label: 'It is a sign. Keep it', zh: '匿', set: 'seal_kept', history: true, counsel: ['huanggai', 'A tiger does not hand back what Heaven drops at his feet. Say you are ill, my lord, and we ride at dawn.'],
              effects: [{ annal: 'Sun Jian found the Imperial Seal in a palace well. His second son, nine years old, told him it was not a lucky thing to own. He kept it.' }],
              actions: [{ do: 'dialogue', place: 'luoyang', lines: [
                ['sunjian', 'You are nine, Quan, and you are probably right, and I have not slept since Dagu.'],
                ['sunjian', 'But I have asked men for things for a whole year. Here is something I did not have to ask for. Wrap it up.'],
                ['sunquan_boy', 'Yes, Father.', { mood: 'grief' }],
              ] }] },
            { label: 'The boy is right. Trade it', zh: '聽', set: 'seal_goods', counsel: ['sunquan_boy', 'Not yet, Father. Wait until somebody wants it badly, and he will pay more.'],
              effects: [{ remember: 'quan_heeded' }, { rep: { virtue: 2 } }, { annal: 'Sun Jian found the Imperial Seal in a palace well. His second son, nine years old, told him it was goods and not a crown, and he listened.' }],
              actions: [{ do: 'dialogue', place: 'luoyang', lines: [
                ['sunjian', 'You hear him, old men? It is not a crown. It is the most expensive stone in the world, and we are carrying it to market.'],
                ['sunjian', 'If anything happens to me, Ce, remember what your brother says. Trade it for something that breathes.'],
                ['sunce', 'I would have thrown it at Yuan Shao.', { mood: 'wry' }],
              ] }] },
          ] },
        // ───────── Suanzao: the oath, and the end of the alliance ─────────
        { do: 'narrate', lines: ["One of the soldiers at the well comes from Yuan Shao's own county. Before the red box is packed, he is riding to Suanzao to tell him.", 'Three days later Sun Jian goes to Suanzao himself, to take his leave of the lords.'] },
        { do: 'camera', city: 'suanzao', distance: 38 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['sunjian', 'I have a cough, Lord Yuan, and I am going home to Changsha with it. I came to say so to your face.'],
          ['yuanshao', 'I know what your cough is. It is about four inches across, and it belongs to the court.'],
          ['yuanshao', 'Put it in the hands of the alliance, Sun Jian, and we will say no more.'],
          ['sunjian', 'What alliance?'],
          ['sunjian', 'I asked you for rice eleven times. I asked you for soldiers once, when I was ten li behind Dong Zhuo. You sent me a jar of wine.', { mood: 'angry' }],
          ['sunjian', 'I buried my friends in a city none of you had the stomach to walk into. And the first word I hear from this tent is that I have robbed it.', { mood: 'angry' }],
          ['yuanshao', 'If you do not have it, swear. Here, in front of them all.'],
          ['narrator', 'Yan Liang and Wen Chou have come to stand behind their lord\'s chair. Cheng Pu, Huang Gai, and Han Dang have come to stand behind Sun Jian.'],
        ] },
        { do: 'choice', id: 'oath', kind: 'decision', place: 'suanzao',
          prompt: 'Yuan Shao wants an oath before the lords that Sun Jian does not have the Seal. Sun Jian has the Seal. What does he say?',
          options: [
            { label: 'Swear, and ride home', zh: '誓', set: 'oath_sworn', history: true, counsel: ['chengpu', 'Words, my lord. They have broken their own oath every day for a year. Give them one of yours, and let us go.'],
              effects: [{ remember: 'false_oath' }, { annal: 'Sun Jian swore before the lords that if he had hidden the Seal, he should die under arrows and stones. Then he left the alliance.' }],
              actions: [
                { do: 'dialogue', place: 'suanzao', lines: [
                  ['sunjian', 'If I have found this thing and hidden it, let me have no good end. Let me die under arrows and stones.'],
                  ['narrator', 'The tent goes quiet. A man might lie to Yuan Shao. It is another matter to lie to Heaven.'],
                  ['liubei', 'Lord Yuan, he has sworn it. A man who swears so must be telling the truth.'],
                  ['yuanshao', 'Must he? I have a soldier here who pulled the red box up out of the well.', { mood: 'angry' }],
                  ['sunjian', 'Bring your soldier here, then, and I will tell him what I think of him with this blade!', { mood: 'angry' }],
                  ['caocao', 'Put up your swords! Both of you! Dong Zhuo is two hundred li away, laughing himself sick!', { mood: 'angry' }],
                  ['sunjian', 'Drink to your alliance, my lords. I have been the whole of it since spring. It is going home.', { mood: 'angry' }],
                ] },
                { do: 'flag', set: 'alliance_left' },
              ] },
            { label: 'Swear nothing to such men', zh: '斥', set: 'oath_refused', counsel: ['huanggai', 'Swear? To THEM? Never, my lord! Let Yan Liang stand in the doorway. We will go out over him!'],
              effects: [{ rep: { dread: 2, virtue: 1 } }, { annal: 'Asked to swear before the lords, Sun Jian told them which of them had kept the last oath, and cut his way out of the camp.' }],
              actions: [
                { do: 'dialogue', place: 'suanzao', lines: [
                  ['sunjian', 'I swore one oath in this camp, in my own blood, and I am the only man here who has kept it. You will not get a second.', { mood: 'angry' }],
                  ['yuanshao', 'Yan Liang! Wen Chou! Search him!', { mood: 'angry' }],
                  ['caocao', 'Yuan Shao, have you gone mad? That is the only general you have!'],
                  ['sunjian', 'Close up, my tigers. We have come through worse gates than this one.'],
                ] },
                { do: 'relation', a: 'wu', b: 'yuan', rel: 'hostile' },
                { do: 'flag', set: 'gate_fight' },
                GATE_FIGHT,
              ] },
          ] },
      ],
    },
    { id: 'gate_again', trigger: 'week', once: false, when: { flag: 'gate_fight' }, actions: [GATE_FIGHT] },
    {
      id: 'gate_battle', trigger: 'battle_start', once: false, when: { att: 'yanliang', def: 'sunjian', flag: 'gate_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: TIGER, time: 'dusk', place: 'camp', loseFate: 'fled', title: 'The Way Out of Suanzao', titleZh: '怒出酸棗', music: 'duel',
        held: { gen: 0.6, zh: '出營', en: 'OUT OF THE CAMP', zh1: '出', done: 'On the south road', line: 'Sun Jian is out of the lords\' camp and on the south road.', log: 'Sun Jian cut his way out of the camp at Suanzao.',
          msg: '<b>Out by the south gate.</b> Yan Liang and Wen Chou are both in the way. Hold on until the clock runs out and the column is through.' } }],
    },
    {
      id: 'gate_out', trigger: 'battle_end', when: { att: 'yanliang', def: 'sunjian', flag: 'gate_fight', escaped: true },
      actions: [{ do: 'dialogue', place: 'suanzao', lines: [
        ['narrator', 'The south gate of Suanzao goes down flat, and four hundred horse go over it. Nobody in the other sixteen tents comes out to see.'],
        ['sunjian', 'Drink to your alliance, my lords! I have been the whole of it since spring, and it is going home!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'gate_lost', trigger: 'battle_end', when: { att: 'yanliang', def: 'sunjian', flag: 'gate_fight', escaped: false },
      actions: [{ do: 'dialogue', place: 'suanzao', lines: [
        ['narrator', 'Sun Jian is thrown from his horse. It is Cao Cao who rides in between the two sides, and stays there until he is mounted again.'],
        ['caocao', 'Go! They will be angry with me for this, until somebody else makes them angrier.', { mood: 'wry' }],
        ['sunjian', 'Then I am the one who owes you a cup now, Cao Cao.', { mood: 'grief' }],
      ] }],
    },
    {
      id: 'gate_done', trigger: 'battle_end', when: { att: 'yanliang', def: 'sunjian', flag: 'gate_fight' },
      actions: [{ do: 'unflag', set: 'gate_fight' }, { do: 'flag', set: 'alliance_left' }],
    },

    // ───────── on the way ─────────
    {
      id: 'sunce_sneaks', trigger: 'battle_start', when: { fights: 'sunce', player: true, serves: { sunjian: 'wu' } },
      actions: [{ do: 'dialogue', lines: [
        ['sunjian', 'Ce! I left you with the baggage!', { mood: 'angry' }],
        ['sunce', 'I brought it with me, Father. It is just behind that hill. Can we talk about this afterwards?'],
      ] }],
    },
    {
      id: 'sishui_open', trigger: 'capture', when: { city: 'sishui', to: 'player' },
      actions: [{ do: 'dialogue', place: 'sishui', lines: [
        ['huanggai', 'Sishui is ours. The lords have sent a rider to congratulate the alliance on it.'],
        ['sunjian', 'Tell him the alliance is busy burying its dead.', { mood: 'wry' }],
      ] }],
    },
    {
      id: 'hulao_open', trigger: 'capture', when: { city: 'hulao', to: 'player' },
      actions: [{ do: 'dialogue', place: 'hulao', lines: [
        ['handang', 'Hulao Gate is ours, my lord. It is four hundred steps up to the wall, and I counted them. Somebody else can count them going down.'],
        ['sunjian', 'Let the men sit on Lu Bu\'s wall for an hour. They will tell their grandchildren it was a week.'],
      ] }],
    },
    {
      id: 'yingchuan_taken', trigger: 'capture', when: { city: 'yingchuan', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'yingchuan', lines: [['narrator', 'Yingchuan opens its gates and its markets. Behind the second warehouse, a careful man is watching how the soldiers pay.']] },
        { do: 'toast', text: 'Yingchuan pays gold every week. Search it: a careful man lives here.' },
      ],
    },
    {
      id: 'zhuzhi_found', trigger: 'search', when: { city: 'yingchuan', owner: { yingchuan: 'player' }, serves: { zhuzhi: 'wu' } },
      actions: [{ do: 'dialogue', place: 'yingchuan', lines: [
        ['zhuzhi', 'They paid, General. For all of it, in coin, and one of them ran back with my change. How do you get soldiers to do that?'],
        ['sunjian', 'They have been hungry themselves. And Huang Gai was standing at the door. Come with us, Zhu Zhi!'],
      ] }],
    },
    {
      id: 'find_wine', trigger: 'search', when: { city: 'sishui', owner: { sishui: 'player' } },
      actions: [{ do: 'item', item: 'wineofvalor' }, { do: 'toast', text: 'Treasure found in Hua Xiong\'s stores: Wine of Valour.' }],
    },
    {
      id: 'find_sword', trigger: 'search', when: { city: 'yanshi', owner: { yanshi: 'player' } },
      actions: [{ do: 'item', item: 'sevenstar' }, { do: 'dialogue', place: 'yanshi', lines: [
        ['narrator', 'In a cart of palace plunder there is a short sword with seven jewels set in the scabbard.'],
        ['narrator', 'They say Cao Cao drew it once to kill Dong Zhuo in his bed. Dong Zhuo turned round, so Cao Cao knelt, and gave it to him as a present.'],
      ] }],
    },

    // ───────── Night Talks ─────────
    {
      id: 'night_huanggai', trigger: 'week', when: { weekGte: 4, flag: 'scarf_over', notFlag: 'riders_over' },
      actions: [
        { do: 'nighttalk', city: 'luyang', pair: ['sunjian', 'huanggai'], title: 'Four Horses from Changsha', effects: [{ loyalty: ['huanggai', 5] }], lines: [
          ['narrator', 'Night, where the horses are tied. Four of them came from Changsha together. Sun Jian comes to see them, and finds Huang Gai there already.'],
          ['huanggai', 'I was an orphan who sold firewood, my lord. I learned my letters off the backs of tax notices.'],
          ['sunjian', 'I sold melons. I learned my letters off the melons.', { mood: 'wry' }],
          ['huanggai', 'Yuan Shao says his family has given the Han four generations of ministers.'],
          ['sunjian', 'And we are giving it Huang Gai. I would not change. I would not change one of you.'],
        ] },
      ],
    },
    {
      id: 'night_sunce', trigger: 'week', when: { weekGte: 7, flag: 'grain_over', notFlag: 'riders_over' },
      actions: [
        { do: 'nighttalk', city: 'luyang', pair: ['sunjian', 'sunce'], title: 'What the River Is For', effects: [{ loyalty: ['sunce', 5] }], lines: [
          ['narrator', 'Sun Jian and his eldest son are sitting on an upturned cart. Sun Ce is sharpening a sword that is already sharp.'],
          ['sunce', 'There is a boy in Shu county, Father. Zhou Yu. He gave us his house, the big one, and he can hear a wrong note through a wall.'],
          ['sunjian', 'Is he a soldier?'],
          ['sunce', 'He is going to be. We are the same age, less a month. I am a month older. I remind him of it every day.'],
          ['sunjian', 'Keep him, Ce. These lords have all the men in the world, and not one friend. Look how it goes with them.'],
        ] },
      ],
    },
    {
      id: 'night_chengpu', trigger: 'week', when: { weekGte: 10, flag: 'proposal_over' },
      actions: [
        { do: 'nighttalk', city: 'yangren', pair: ['chengpu', 'handang'], title: 'The Empty Saddle', effects: [{ bond: ['chengpu', 'handang', 'friend'] }], lines: [
          ['narrator', 'Cheng Pu and Han Dang share a small fire. By habit they have set out a cup for each of the four old companions.'],
          ['handang', 'What will you do, when this is over?'],
          ['chengpu', 'It will not be over. He has two sons walking and more at home. I expect I shall teach them all to fall off a horse.'],
          ['handang', 'The little one asked me today what an arrow costs. Then he asked me what one costs that misses.'],
          ['chengpu', 'Hm. Perhaps that one will teach us.'],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 21, notFlag: 'alliance_left' },
      actions: [{ do: 'dialogue', lines: [['chengpu', 'My lord, some of the lords are already going home. When the frost comes there will be no alliance left. We have five weeks to take Luoyang.']] }],
    },
  ],
};
