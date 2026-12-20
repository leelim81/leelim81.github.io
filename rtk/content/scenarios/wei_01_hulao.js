// Chronicle, Wei path, Chapter 1: "The Coalition at Hulao Gate" (190 AD).
// This is the vertical-slice chapter. Schema: see docs/TECH.md ("Scenario schema").
// Coordinates are stylised (spread out) so nine castles read clearly on the map.

const W = { armor: '#2f6fd6', trim: '#d8b45a', cloth: '#1c3f7a' };

export default {
  id: 'wei_01_hulao',
  path: 'wei',
  chapter: 1,
  title: 'The Coalition at Hulao Gate',
  zh: '虎牢關之戰',
  year: 190,
  player: 'coalition_cao',
  // Chapter card (STORY_BIBLE §6.1): the act, and a couplet in the novel's manner (novel chapters 5 and 6).
  act: { n: 1, zh: '酸棗之盟', en: 'The Oath at Suanzao' },
  couplet: { zh: '發矯詔諸鎮應曹公　破關兵三英戰呂布', en: 'A forged edict, and the lords answer Cao. At the gate, three heroes fight Lu Bu.' },
  blurb: 'Dong Zhuo holds the child emperor hostage in Luoyang. Cao Cao calls the lords of the realm to war, and rides at the head of the Coalition vanguard.',
  region: { lon: [109.9, 118.1], lat: [32.2, 36.7] },
  camera: { city: 'chenliu', distance: 62 },
  resources: { gold: 100, food: 200 },
  castleScale: 0.78,
  // Ending screen: large calligraphy + where the camera flies. Optional; defaults use the capture objective.
  ending: { victory: { zh: '洛陽', city: 'luoyang' }, defeat: { zh: '敗走', city: 'chenliu' } },

  factions: {
    coalition_cao: { id: 'coalition_cao', name: 'Cao Cao', title: "Cao Cao's Vanguard", zh: '曹', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'chenliu', ai: 'player' },
    coalition_yuan: { id: 'coalition_yuan', name: 'Yuan Shao', title: 'Coalition Command', zh: '袁', ruler: 'yuanshao', color: '#d9a227', color2: '#f5d77a', major: false, capital: 'suanzao', ai: 'passive' },
    coalition_sun: { id: 'coalition_sun', name: 'Sun Jian', title: 'Army of Changsha', zh: '孫', ruler: 'sunjian', color: '#d33a2c', color2: '#ff9a8a', major: false, capital: 'luyang', ai: 'scripted' },
    dong: { id: 'dong', name: 'Dong Zhuo', title: "Dong Zhuo's Court", zh: '董', ruler: 'dongzhuo', color: '#8a3fc2', color2: '#cfa0f0', major: true, capital: 'luoyang', ai: 'normal', aggression: 0.65, graceWeeks: 4, maxPlans: 1, maxAttackers: 2 },
  },
  relations: [
    ['coalition_cao', 'coalition_yuan', 'ally'],
    ['coalition_cao', 'coalition_sun', 'ally'],
    ['coalition_yuan', 'coalition_sun', 'ally'],
  ],

  // Three roads lead west. Every city has a role (js/economy.js): what it yields and how fast armies recover there.
  //  - Centre, the story's road: Chenliu, Xingyang, the two gates, Yanshi, Luoyang.
  //  - North, along the river: Suanzao, the Ao Granary (which feeds Dong Zhuo's gates), Henei and the ford.
  //  - South, round the mountains: Yingchuan's markets, Sun Jian's camp, Yangren, and into Yanshi behind Hulao.
  // Cities sit at least ten map units apart (twelve along the centre road) so castles and labels do not pile up.
  cities: [
    { id: 'chenliu', name: 'Chenliu', zh: '陳留', lon: 117.1, lat: 34.45, size: 2, kind: 'city', role: 'metro', owner: 'coalition_cao', fort: 2 },
    { id: 'xingyang', name: 'Xingyang', zh: '滎陽', lon: 115.85, lat: 33.95, size: 2, kind: 'city', role: 'city', owner: 'dong', fort: 2 },
    { id: 'sishui', name: 'Sishui Gate', zh: '汜水關', lon: 114.6, lat: 34.6, size: 2, kind: 'gate', owner: 'dong', fort: 3 },
    { id: 'hulao', name: 'Hulao Gate', zh: '虎牢關', lon: 113.35, lat: 34.3, size: 3, kind: 'gate', owner: 'dong', fort: 4 },
    { id: 'yanshi', name: 'Yanshi', zh: '偃師', lon: 112.1, lat: 34.55, size: 1, kind: 'city', role: 'farm', owner: 'dong', fort: 2 },
    // Fort 5 while Dong Zhuo's court holds it; the luoyang_burns event drops it to 2 when Hulao falls.
    { id: 'luoyang', name: 'Luoyang', zh: '洛陽', lon: 110.9, lat: 34.25, size: 3, kind: 'city', role: 'metro', owner: 'dong', fort: 5 },
    { id: 'suanzao', name: 'Suanzao', zh: '酸棗', lon: 116.9, lat: 35.6, size: 2, kind: 'camp', owner: 'coalition_yuan', fort: 1 },
    { id: 'aocang', name: 'Ao Granary', zh: '敖倉', lon: 115.45, lat: 34.95, size: 1, kind: 'city', role: 'granary', owner: 'dong', fort: 1 },
    { id: 'henei', name: 'Henei', zh: '河內', lon: 113.3, lat: 35.75, size: 2, kind: 'city', role: 'barracks', owner: 'dong', fort: 2 },
    { id: 'mengjin', name: 'Mengjin Ford', zh: '孟津', lon: 111.5, lat: 35.4, size: 1, kind: 'city', role: 'ford', owner: 'dong', fort: 2 },
    { id: 'yingchuan', name: 'Yingchuan', zh: '潁川', lon: 115.9, lat: 33.0, size: 2, kind: 'city', role: 'market', owner: null, fort: 1 },
    { id: 'luyang', name: 'Luyang', zh: '魯陽', lon: 114.0, lat: 32.95, size: 1, kind: 'camp', owner: 'coalition_sun', fort: 1 },
    { id: 'yangren', name: 'Yangren', zh: '陽人', lon: 112.4, lat: 33.3, size: 1, kind: 'city', role: 'village', owner: 'dong', fort: 2 },
  ],
  roads: [
    // centre
    ['chenliu', 'xingyang'], ['xingyang', 'sishui'], ['sishui', 'hulao'], ['hulao', 'yanshi'],
    // Luoyang's roads stay barred to the Coalition until Hulao falls (flag set by luoyang_burns).
    ['yanshi', 'luoyang', { lock: 'hulao_fallen' }], ['mengjin', 'luoyang', { lock: 'hulao_fallen' }],
    // north
    ['chenliu', 'suanzao'], ['suanzao', 'aocang'], ['aocang', 'xingyang'], ['aocang', 'sishui'], ['suanzao', 'henei'], ['henei', 'mengjin'],
    // south
    ['chenliu', 'yingchuan'], ['xingyang', 'yingchuan'], ['yingchuan', 'luyang'], ['luyang', 'sishui'], ['luyang', 'yangren'], ['yangren', 'yanshi'],
  ],

  officers: [
    // Cao Cao's vanguard (player)
    { id: 'caocao', faction: 'coalition_cao', city: 'chenliu', lv: 8, items: ['sevenstar'], quote: 'Ride with me, and the realm will remember your names!' },
    // he has both eyes until Xiapi (198): the patch, and the name of his art, come in chapter 4
    { id: 'xiahoudun', faction: 'coalition_cao', city: 'chenliu', lv: 7, look: { eyepatch: false }, special: { name: 'Vanguard Fury', zh: '先鋒怒斬', kind: 'sweep', power: 1.2 }, quote: 'Where my lord points, I am already riding.' },
    { id: 'xiahouyuan', faction: 'coalition_cao', city: 'chenliu', lv: 6 },
    { id: 'caoren', faction: 'coalition_cao', city: 'chenliu', lv: 6 },
    { id: 'yuejin', faction: 'coalition_cao', city: 'chenliu', lv: 4 },
    { id: 'dianwei', faction: null, status: 'hidden', city: 'chenliu', lv: 7, find: 'always' },
    // Yingchuan was famous for its scholars: a search there finds one
    { id: 'xunyu', faction: null, status: 'hidden', city: 'yingchuan', lv: 6, find: 'always' },
    // Peach Garden brothers (join by event)
    { id: 'liubei', faction: null, status: 'reserve', city: 'suanzao', lv: 7 },
    { id: 'guanyu', faction: null, status: 'reserve', city: 'suanzao', lv: 8 },
    { id: 'zhangfei', faction: null, status: 'reserve', city: 'suanzao', lv: 8 },
    // Coalition command (ally, passive)
    { id: 'yuanshao', faction: 'coalition_yuan', city: 'suanzao', lv: 9 },
    { id: 'yanliang', faction: 'coalition_yuan', city: 'suanzao', lv: 7 },
    { id: 'wenchou', faction: 'coalition_yuan', city: 'suanzao', lv: 7 },
    // Sun Jian (ally, scripted)
    { id: 'sunjian', faction: 'coalition_sun', city: 'luyang', lv: 9 },
    { id: 'huanggai', faction: 'coalition_sun', city: 'luyang', lv: 6 },
    { id: 'chengpu', faction: 'coalition_sun', city: 'luyang', lv: 6, name: 'Cheng Pu', zh: '程普', war: 79, lead: 82, int: 70, troops: ['spear', 'cavalry'], special: { name: 'Iron Spine Lance', zh: '鐵脊蛇矛', kind: 'pierce', power: 1.1 }, look: { body: 'old', skin: '#d9a77f', armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16', helm: 'plume', hair: '#9a9a9a', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#5a3a22', cape: false, plume: '#e0302a' }, quote: 'The old guard of Changsha still bites!' },
    { id: 'handang', faction: 'coalition_sun', city: 'luyang', lv: 5, name: 'Han Dang', zh: '韓當', war: 76, lead: 72, int: 50, troops: ['archer', 'cavalry'], special: { name: 'Hail of Changsha', zh: '長沙箭雨', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', armor: '#d33a2c', trim: '#b8954a', cloth: '#7a1c16', helm: 'cap', hair: '#1b1512', beard: 'short', weapon: 'bow', mount: 'horse', horse: '#4a2f1a', cape: false, plume: '#e0302a' }, quote: 'Loose! Let none reach our lord!' },
    // Dong Zhuo's court (enemy)
    { id: 'dongzhuo', faction: 'dong', city: 'luoyang', lv: 10, hold: true },
    { id: 'liru', faction: 'dong', city: 'luoyang', lv: 6, hold: true },
    // Xiliang palace guard: keeps the capital out of reach by the north ford until Hulao falls
    // the south door behind Hulao is watched: Zhang Ji at Yanshi, Hu Zhen and Yang Ding at Yangren
    { id: 'zhangji', faction: 'dong', city: 'yanshi', lv: 7 },
    { id: 'fanchou', faction: 'dong', city: 'luoyang', lv: 7, hold: true },
    { id: 'niufu', faction: 'dong', city: 'henei', lv: 4 },
    { id: 'lijue', faction: 'dong', city: 'yanshi', lv: 5 },
    { id: 'guosi', faction: 'dong', city: 'mengjin', lv: 5 },
    { id: 'lubu', faction: 'dong', city: 'hulao', lv: 12, hold: true },
    { id: 'zhangliao', faction: 'dong', city: 'hulao', lv: 7 },
    { id: 'gaoshun', faction: 'dong', city: 'hulao', lv: 6, hold: true },
    { id: 'huaxiong', faction: 'dong', city: 'sishui', lv: 8, hold: true },
    { id: 'huzhen', faction: 'dong', city: 'yangren', lv: 4 },
    { id: 'zhaocen', faction: 'dong', city: 'sishui', lv: 3, name: 'Zhao Cen', zh: '趙岑', war: 62, lead: 58, int: 40, troops: ['spear', 'shield'], special: { name: 'Gatekeeper', zh: '關門', kind: 'quake', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'cap', hair: '#1b1512', beard: 'goatee', weapon: 'spear', mount: 'none', cape: false }, quote: 'The gate will not open for you!' },
    { id: 'xurong', faction: 'dong', city: 'xingyang', lv: 5 },
    { id: 'duanwei', faction: 'dong', city: 'aocang', lv: 4, name: 'Duan Wei', zh: '段煨', war: 68, lead: 72, int: 62, troops: ['shield', 'archer'], special: { name: 'Granary Wall', zh: '倉壁', kind: 'quake', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'cap', hair: '#1b1512', beard: 'short', weapon: 'sword', mount: 'none', cape: false }, quote: 'Not one sack of grain leaves this granary!' },
    { id: 'yangding', faction: 'dong', city: 'yangren', lv: 5, name: 'Yang Ding', zh: '楊定', war: 71, lead: 62, int: 34, troops: ['cavalry', 'sword'], special: { name: 'Xiliang Riders', zh: '西涼鐵騎', kind: 'stampede', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'plume', hair: '#1b1512', beard: 'goatee', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false, plume: '#cfa0f0' }, quote: 'The riders of Liang trample all before them!' },
  ],

  items: ['sevenstar', 'imperialseal', 'mengde', 'wineofvalor', 'redhare'],
  treasury: [],

  objectives: {
    text: 'Capture Luoyang before the end of week 26.',
    win: [{ type: 'capture', city: 'luoyang', text: 'Capture Luoyang' }],
    lose: [
      { type: 'lose_city', city: 'chenliu', text: 'Chenliu has fallen. The Coalition vanguard is broken.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been captured. The Coalition loses its heart.' },
      { type: 'deadline', week: 26, text: 'Winter comes. The Coalition quarrels and scatters, and Dong Zhuo endures.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY (tools/sim-chapter.mjs, 300 runs,
  // 7 Dec 2026): Hard was won 97% of the time, mostly because Dong Zhuo's many small garrisons fall one by one.
  // Hard enemies hit harder and refill faster here: sim win about 50% (tap player) and 68% (good player).
  // (December 16, after the computer side learned to march in columns and to leave a hopeless fight alone, and a
  // wounded officer came to count for less in a quick result: refill 1.5 left Hard at 58% and 74%. Refill 2 gives
  // 53% and 68%; 300 runs each.)
  difficulty: {
    hard: { enemyPower: 1.4, enemyRecruit: 2 },
  },

  story: {
    victory: 'Luoyang is taken, but only ashes remain. Dong Zhuo has fled west to Chang\'an with the emperor, and the Coalition lords already eye one another. In the ruins, Cao Cao understands: the Han will not be saved by oaths. It will be remade by whoever is strong enough to hold it.',
    teaser: 'Four years on, Cao Cao\'s father lies murdered on a Xu province road, and Cao Cao\'s grief has a hundred thousand spears. Who will guard his home while he is gone? Listen to the next chapter: Flames of Puyang.',
    defeat: 'The Coalition scatters. History will remember Dong Zhuo\'s cruelty, and that no one could end it.',
  },

  tutorial: [
    { id: 'pan', text: 'Drag to look around the map. Pinch or scroll to zoom.', until: 'pan', delay: 1.0, timeout: 7 },
    { id: 'city', text: 'Tap <b>Chenliu</b>, your base, to see your officers.', target: 'city:chenliu', until: 'sheet:chenliu' },
    { id: 'select', text: 'Tap officers to select them, then press <b>March</b>. Officers who march together fight together: up to three armies take the field (try Cao Ren\'s shields with Xiahou Yuan\'s archers).', target: '.sheet .ocard', until: 'marchmode' },
    { id: 'dest', text: 'Tap <b>Xingyang</b> to attack it. Enemy cities must be taken one road at a time.', target: 'city:xingyang', until: 'marched' },
    { id: 'time', text: 'Time now flows. Pause, play or fast-forward here. Battles start when armies meet.', target: '.mh-ctl', until: 'never', timeout: 6 },
    { id: 'orders', text: 'Tap an order to pause and preview the move. Tap again to confirm. To command just one army, select its badge first.', target: '.bh-orders', until: 'order', scene: 'battle', on: 'battleStart', timeout: 14 },
    { id: 'musou', text: 'Musou gauge full! Tap <b>Musou 無雙</b> to unleash your officer\'s special attack.', target: '.bh-musou', until: 'musou', scene: 'battle', on: 'musouReady' },
    { id: 'duel', text: 'When both armies are routed, or you challenge them, officers fight a <b>duel</b>, played like scissors, paper, stone: ✌️ Strike beats ✋ Break, ✋ Break beats ✊ Guard, ✊ Guard beats ✌️ Strike. Every exchange fills your <b>spirit</b> (氣); when it is full, your officer can unleash a signature move of their own.', target: '.dl-btns', until: 'never', scene: 'battle', on: 'duelStart', timeout: 8 },
    { id: 'ledger', text: 'Cities produce gold and food each week. Marching troops eat twice as much. Tap your resources to review the forecast and trade grain.', target: '.mh-res', until: 'never', on: 'week', timeout: 9 },
    { id: 'affairs', text: 'Open <b>Affairs 政</b> to check your food supply. Choose a priority or give orders to a city, an officer or the court.', target: '.aff', until: 'affairs', on: 'afterBattle' },
  ],

  events: [
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '190 AD. The tyrant Dong Zhuo holds the child emperor captive in Luoyang.',
          'From Chenliu, Cao Cao sends a forged imperial edict across the land, calling every lord to arms.',
          'Eighteen warlords answer. At Suanzao they gather beneath a single banner: the Coalition.',
        ] },
        { do: 'camera', city: 'suanzao', distance: 40 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['yuanshao', 'By the blood of this oath, we lords of the Han will cast down Dong Zhuo and free the Son of Heaven!'],
          ['caocao', 'Fine words, Benchu. But oaths do not open gates. Who rides first?'],
          ['yuanshao', 'You called this coalition, Mengde. Then you shall lead its vanguard. Sun Jian of Changsha strikes from Luyang.'],
          ['xiahoudun', 'Say the word, my lord, and we march.'],
          ['caocao', 'Then hear it. Take Xingyang, break Sishui and Hulao, and we drink in Luoyang before winter!'],
        ] },
        { do: 'objective', text: 'Capture Luoyang before the end of week 26.' },
        { do: 'camera', city: 'chenliu', distance: 55 },
        { do: 'tutorial', step: 'pan' },
      ],
    },
    {
      id: 'xurong_ambush', trigger: 'march', when: { player: true, through: 'xingyang', owner: { xingyang: 'dong' }, status: { xurong: 'active' } },
      actions: [
        { do: 'dialogue', place: 'xingyang', lines: [
          ['xurong', 'So Cao Cao comes by the Xingyang road? Then he will never leave it. Men, out of the walls, and wait in the reeds!'],
        ] },
        { do: 'march', officer: 'xurong', dest: 'chenliu', must: true }, // (must: an ambush is a small force on a large one, and it is sprung whatever the numbers)
        { do: 'toast', text: 'Xu Rong sallies out of Xingyang to ambush your column!' },
      ],
    },
    {
      id: 'xurong_ambush_battle', trigger: 'battle_start', when: { kind: 'field', officer: 'xurong', player: true },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'Dusk on the Xingyang road. Arrows hiss from the reeds. An ambush!'],
          ['caocao', 'Steady! Form up and turn to face them. Xu Rong has bitten off more than he can chew.'],
        ] },
        { do: 'battle', time: 'dusk' },
      ],
    },
    {
      id: 'sun_attacks', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'dialogue', place: 'luyang', lines: [
          ['sunjian', 'The Tiger of Jiangdong will not wait on Yuan Shao\'s grain carts. Forward, to Sishui Gate!'],
          ['huanggai', 'The men are hungry, my lord. Yuan Shu still has not sent the rice.'],
          ['sunjian', 'Then we will eat in Hua Xiong\'s kitchens.'],
        ] },
        { do: 'march', officer: 'sunjian', dest: 'sishui' },
      ],
    },
    {
      id: 'sun_repelled', trigger: 'ai_battle', when: { att: 'sunjian', city: 'sishui' },
      actions: [
        { do: 'battle', winner: 1, fate: 'fled' },
        { do: 'flag', set: 'sun_repelled' },
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', 'Starved of grain, Sun Jian\'s army breaks against Sishui Gate.'],
          ['huaxiong', 'Ha! Is this the famous Tiger? Run home to Changsha, kitten!', { pose: 'taunt' }],
          ['sunjian', 'Zu Mao wore my helmet and drew them off… I will not forget this, Hua Xiong.', { pose: 'loss' }],
        ] },
      ],
    },
    {
      id: 'wine_challenge', trigger: 'battle_start', once: false, when: { city: 'sishui', def: 'huaxiong', notFlag: 'wine' },
      actions: [
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', 'Before Sishui Gate, Hua Xiong rides out alone and cuts down two Coalition champions.'],
          ['huaxiong', 'Yu She! Pan Feng! Their heads already hang from my saddle. Who is next?'],
          ['yuanshao', 'Two champions lost in an hour... If only Yan Liang or Wen Chou were at the front!'],
          ['guanyu', 'This humble archer of Liu Bei\'s company asks leave to bring back Hua Xiong\'s head.'],
          ['yuanshao', 'An archer? You mock this council!'],
          ['caocao', 'Look at him, Benchu. That is no common soldier. Pour him a cup of warm wine.'],
          ['guanyu', 'Keep it warm. I will drink when I return.'],
        ] },
        { do: 'battle', duel: true, left: 'guanyu', fate: 'slain', title: 'Before the Wine Cools', titleZh: '溫酒斬華雄', music: 'duel' },
      ],
    },
    {
      id: 'wine_won', trigger: 'battle_end', when: { city: 'sishui', loser: 'huaxiong', winnerSide: 'player', notFlag: 'wine' },
      actions: [
        { do: 'flag', set: 'wine' },
        // Later chapters remember the cup (STORY_ENGINE §4.4); Guandu pours it again.
        { do: 'effects', list: [{ remember: 'wine_warm' }, { deed: ['guanyu', 'Took Hua Xiong\'s head before the wine cooled.'] }, { annal: 'Guan Yu killed Hua Xiong before the wine cooled.' }] },
        { do: 'join', officer: 'liubei', faction: 'coalition_cao', city: 'chenliu' },
        { do: 'join', officer: 'guanyu', faction: 'coalition_cao', city: 'chenliu' },
        { do: 'join', officer: 'zhangfei', faction: 'coalition_cao', city: 'chenliu' },
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', 'Guan Yu returns with Hua Xiong\'s head. The wine is still warm.'],
          ['caocao', 'Magnificent! Liu Xuande, you keep heroes the way other men keep hounds.'],
          ['liubei', 'My brothers and I swore in a peach garden to serve the Han. Let us serve under your banner, Lord Cao.'],
          ['zhangfei', 'Ha! Next time leave one for me, brother!'],
        ] },
        { do: 'toast', text: 'Liu Bei, Guan Yu and Zhang Fei join you at Chenliu!' },
      ],
    },
    {
      id: 'wine_lost', trigger: 'battle_end', once: false, when: { city: 'sishui', winner: 'huaxiong', notFlag: 'wine', player: true },
      actions: [
        { do: 'dialogue', lines: [
          ['huaxiong', 'Another champion for my saddle! Send me someone worth killing!'],
          ['caocao', 'He is not invincible. Rest the men, and we will try the gate again.'],
        ] },
      ],
    },
    {
      id: 'lubu_warning', trigger: 'battle_start', when: { city: 'hulao', def: 'lubu', notFlag: 'wine' },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['lubu', 'Is there no man among the eighteen lords who can stand before Lu Fengxian?'],
          ['caocao', 'Lu Bu on Red Hare... No single champion of ours can match him. If only we had more heroes.'],
        ] },
      ],
    },
    {
      id: 'three_heroes', trigger: 'battle_start', once: false, when: { city: 'hulao', def: 'lubu', flag: 'wine', notFlag: 'lubu_beaten' },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', 'Hulao Gate. Lu Bu rides out on Red Hare, and one Coalition champion after another falls before him.'],
          ['lubu', 'Is there no man among the eighteen lords who can stand before Lu Fengxian?'],
          ['zhangfei', 'Lu Bu, son of three fathers! Zhang Yide of Yan is here!'],
          ['guanyu', 'Brother, you will not face him alone.'],
          ['liubei', 'Together, then. For the Han!'],
        ] },
        { do: 'battle', duel: true, tag: ['zhangfei', 'guanyu', 'liubei'], retreatAt: 0.35, fate: 'fled', title: 'Three Heroes Battle Lu Bu', titleZh: '三英戰呂布', music: 'duel' },
      ],
    },
    {
      id: 'lubu_withdraws', trigger: 'battle_end', when: { city: 'hulao', loser: 'lubu', winnerSide: 'player' },
      actions: [
        { do: 'flag', set: 'lubu_beaten' },
        { do: 'dialogue', place: 'hulao', lines: [
          ['lubu', 'Hmph. Three against one is no victory. Red Hare, away!'],
          ['narrator', 'Lu Bu withdraws toward Luoyang. The defenders of Hulao Gate waver.'],
        ] },
      ],
    },
    {
      id: 'zhangliao_captured', trigger: 'battle_end', when: { loser: 'zhangliao', fate: 'captured', winnerSide: 'player' },
      actions: [
        { do: 'dialogue', lines: [
          ['zhangliao', 'Kill me if you will. The men of Bing do not beg.'],
          ['caocao', 'Kill a man like this? That would be a waste. Keep him well. We will talk again.'],
        ] },
        { do: 'tutorial', step: 'captives', text: 'Captured officers can be persuaded to join you: open <b>政</b> → <b>Captives</b>.', target: '.aff' },
      ],
    },
    // Zhang Liao spared: released or sworn in. Later chapters remember it (STORY_ENGINE §4.4, PROGRESSION §4.3).
    {
      id: 'zhangliao_spared_release', trigger: 'court', when: { officer: 'zhangliao', fate: 'released' },
      actions: [{ do: 'effects', list: [{ remember: 'zhangliao_spared' }] }],
    },
    {
      id: 'zhangliao_spared_join', trigger: 'court', when: { officer: 'zhangliao', fate: 'joined' },
      actions: [{ do: 'effects', list: [{ remember: 'zhangliao_spared' }] }],
    },
    // Night Talks (STORY_BIBLE §6.5, STORY_ENGINE §6). A lantern lights when both officers are idle in the same city.
    // After Guan Yu kills Hua Xiong: one beat of hope for Cao Cao between mocking the oath and giving up on it.
    {
      id: 'night_caocao_xiahoudun', trigger: 'week', when: { flag: 'wine', notFlag: 'lubu_beaten' },
      actions: [
        { do: 'nighttalk', city: 'chenliu', pair: ['caocao', 'xiahoudun'], title: 'The Cup at Sishui', effects: [{ loyalty: ['xiahoudun', 5] }], lines: [
          ['narrator', 'Night. The camp fires of the Coalition. Cao Cao has not touched his wine.'],
          ['xiahoudun', 'You are still looking at the cup, my lord.'],
          ['caocao', 'It was warm when he came back. A nobody with a red face, and Yuan Shu wanted him beaten for asking.', { mood: 'wry' }],
          ['xiahoudun', 'Eighteen lords, and the one who rode out was an archer.'],
          ['caocao', 'Then the realm still has men worth saving, Yuanrang. They are just not the ones wearing the seals.'],
        ] },
      ],
    },
    // After Lu Bu is driven off: plants Cao Cao's long wish for Guan Yu (Baima, Huarong).
    {
      id: 'night_caocao_guanyu', trigger: 'week', when: { flag: 'lubu_beaten' },
      actions: [
        { do: 'nighttalk', city: 'hulao', pair: ['caocao', 'guanyu'], title: 'A Faster Horse', effects: [{ loyalty: ['guanyu', 5] }], lines: [
          ['narrator', 'Night on the wall of Hulao Gate. Guan Yu is cleaning his blade. Cao Cao brings two cups.'],
          ['caocao', 'Lu Bu rode a horse called Red Hare. They say it runs a thousand li in a day.'],
          ['guanyu', 'A horse is a horse, Lord Cao. It goes where the rider points it.'],
          ['caocao', 'And if I gave such a horse to a better rider? Where would he point it?'],
          ['guanyu', 'Toward my elder brother. Wherever he is.'],
          ['caocao', 'Hm. Then I will have to find a faster horse.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'luoyang_burns', trigger: 'capture', when: { city: 'hulao', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['liru', 'Hulao has fallen, Chancellor. Abandon Luoyang. Move the court west to Chang\'an, and burn everything we leave behind.'],
          ['dongzhuo', 'Then let it burn! Let the Coalition inherit ashes!'],
          ['narrator', 'Flames rise over Luoyang. The capital of four hundred years begins to burn.'],
        ] },
        { do: 'burn', city: 'luoyang' },
        { do: 'flag', set: 'hulao_fallen' },
        { do: 'status', officer: 'dongzhuo', status: 'reserve' },
        { do: 'status', officer: 'liru', status: 'reserve' },
        { do: 'status', officer: 'fanchou', status: 'reserve' },
        { do: 'fort', city: 'luoyang', value: 2 },
        { do: 'objective', text: 'Luoyang burns! Take the capital before the end of week 26.' },
        { do: 'toast', text: 'The roads to Luoyang are open: from Yanshi, and across the river from Mengjin Ford.' },
      ],
    },
    {
      id: 'lubu_last_stand', trigger: 'battle_start', when: { city: 'luoyang', def: 'lubu', flag: 'lubu_beaten' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['narrator', 'Smoke chokes the streets of Luoyang. One rider blocks the palace road.'],
          ['lubu', 'The old man runs to Chang\'an and leaves me his ashes. Fine. Come, then, and die in the fire!'],
          ['caocao', 'Lu Bu stays to cover the tyrant\'s flight. Break him, and the capital is ours.'],
        ] },
        { do: 'battle', time: 'dusk', titleZh: '洛陽大火', title: 'Luoyang in Flames' },
      ],
    },
    {
      id: 'north_ford', trigger: 'march', when: { player: true, through: 'mengjin', owner: { mengjin: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'mengjin', lines: [
          ['guosi', 'Riders on the north road! Bar the ford! No one crosses to Luoyang while Guo Si lives!'],
        ] },
        { do: 'toast', text: 'The river crossing to Luoyang is barricaded while Dong Zhuo holds Hulao Gate. Break Hulao to open it.' },
      ],
    },
    {
      id: 'granary_taken', trigger: 'capture', when: { city: 'aocang', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'aocang', lines: [
          ['caocao', 'The Ao Granary. Every sack Dong Zhuo\'s gates were waiting for is ours now.'],
          ['xiahoudun', 'Then let them watch us eat, my lord.'],
        ] },
      ],
    },
    {
      id: 'yingchuan_claimed', trigger: 'capture', when: { city: 'yingchuan', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'yingchuan', lines: [
          ['narrator', 'Yingchuan opens its gates without a fight. Its markets are the richest between the rivers, and its schools are full of clever men.'],
        ] },
        { do: 'toast', text: 'Yingchuan pays gold every week. Search it: a man of rare talent is said to live here.' },
      ],
    },
    {
      id: 'behind_hulao', trigger: 'capture', when: { city: 'yanshi', to: 'player', owner: { hulao: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['gaoshun', 'Yanshi is lost. The road to Luoyang is closed behind us, General.'],
          ['lubu', 'Then the grain carts stop. Hmph. Let them come and try the gate before my men grow thin.'],
        ] },
      ],
    },
    {
      id: 'find_mengde', trigger: 'search', when: { city: 'xingyang', owner: { xingyang: 'player' } },
      actions: [
        { do: 'item', item: 'mengde' },
        { do: 'dialogue', lines: [['caocao', 'My own notes on Sun Tzu, left in Xingyang\'s archive... Fortune smiles. (Treasure: Mengde New Book)']] },
      ],
    },
    {
      id: 'find_wine', trigger: 'search', when: { city: 'sishui', owner: { sishui: 'player' } },
      actions: [{ do: 'item', item: 'wineofvalor' }, { do: 'toast', text: 'Treasure found in Hua Xiong\'s stores: Wine of Valor!' }],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 22 },
      actions: [{ do: 'dialogue', lines: [['xiahoudun', 'My lord, the lords grow restless. Four weeks, and then the Coalition will scatter.']] }],
    },
    {
      id: 'victory', trigger: 'capture', when: { city: 'luoyang', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['narrator', 'The Coalition enters Luoyang. Ash drifts over the palaces of the Han.'],
          ['caocao', 'We came to save the capital... and found a graveyard. Dong Zhuo flees west with the emperor.'],
          ['xiahoudun', 'Then we pursue him! The other lords sit on their hands. We need not.'],
          ['caocao', 'We will. But remember this day: the lords who swore that oath never meant to keep it.'],
          ['narrator', 'In a palace well, a soldier finds a jade seal wrapped in silk: the Imperial Seal of the Han.'],
        ] },
        { do: 'item', item: 'imperialseal' },
      ],
    },
  ],
}
