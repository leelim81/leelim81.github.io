// Chronicle, Wu path, Chapter 2: "Death of the Tiger" (191-192 AD).
// Yuan Shao's letter reaches Liu Biao before Sun Jian reaches his river. The Tiger cuts his way home, comes back
// with a fleet, lets Huang Zu's archers shoot at empty boats for three days, and lays siege to Xiangyang. The
// banner breaks in the wind. He rides out after Lü Gong with thirty men, and dies on Mount Xian under arrows and
// stones, as he swore he should. Sun Ce wants to ride in and ask for the body. The boy goes instead.
//
// Flags: road_over · arrows_over · siege_on · xian_over · tiger_dead (Sun Ce leads) · night_over ·
// envoy_gone · tiger_home (won).
import { CAST, TREASURE, who } from '../cast.js';

// 1. The road home, at the very start: Liu Biao's army is across it.
const ROAD_FIGHT = { do: 'fight', att: 'caimao', def: 'sunjian', road: ['fancheng', 'xianshan'], sup: { caimao: ['kuaiyue'], sunjian: ['chengpu', 'handang'] } };
// 2. Three days of arrows: Sun Jian's fleet against Huang Zu's at the mouth of the Han.
const ARROW_FIGHT = { do: 'fight', att: 'sunjian', def: 'huangzu', road: ['baqiu', 'jiangxia'], sup: { sunjian: ['huanggai', 'sunce'], huangzu: ['chensheng'] } };
// On the first march at Xiakou, or in week 6 if nobody has marched.
const ARROW_WHEN = { flag: 'road_over', notFlag: 'arrows_over', serves: { huangzu: 'liubiao', sunjian: 'wu' }, owner: { jiangxia: 'liubiao' } };
const ARROWS = [
  { do: 'flag', set: 'arrows_over' },
  { do: 'dialogue', place: 'jiangxia', lines: [
    ['narrator', "Sun Jian's fleet comes to the mouth of the Han river. Liu Biao's general Huang Zu has lined the bank with archers, three deep."],
    ['huangzu', 'Let them come in close. When you can see the paint on their bows, shoot! We have a hundred thousand arrows, and he has to stand up to land!'],
    ['huanggai', 'We lose a boatload for every boat-length, my lord. They cannot miss.'],
    ['sunjian', 'How many arrows can an archer carry, Huang Gai? And what does he do on the day he has shot them all?'],
  ] },
  { do: 'choice', id: 'arrows', kind: 'decision', place: 'jiangxia',
    prompt: 'Huang Zu\'s archers line the river bank. The fleet has to land in front of them. How does Sun Jian do it?',
    options: [
      { label: 'Let them shoot for three days', zh: '誘', set: 'arrows_drawn', history: true, counsel: ['huanggai', 'Row in, row out, and keep our heads below the rail until he has nothing left to shoot. I like it. They are his arrows, after all.'],
        effects: [{ annal: 'For three days Sun Jian rowed at Huang Zu\'s bank and away again, and on the fourth he shot the archers\' own arrows back at them.' }],
        actions: [
          { do: 'dialogue', place: 'jiangxia', lines: [
            ['narrator', 'For three days the boats come in shouting, and go out again. The bank shoots until its fingers bleed. On the fourth morning it is quiet.'],
            ['handang', 'We have pulled a hundred thousand arrows out of the hulls, my lord. Good ones. They will need them back.'],
            ['sunjian', 'Then let us return them. All at once.', { mood: 'wry' }],
          ] },
          { do: 'losses', officers: ['huangzu', 'chensheng'], troops: 0.75 },
          { do: 'flag', set: 'arrow_fight' },
          ARROW_FIGHT,
        ] },
      { label: 'Straight in, first ashore', zh: '衝', set: 'arrows_braved', counsel: ['sunce', 'The first boat\'s mine! If you\'re quick, Father, you can have the second.'],
        effects: [{ rep: { dread: 2 } }, { annal: 'Sun Jian rowed straight at Huang Zu\'s archers. His eldest son was the first man ashore, with three arrows in his shield.' }],
        actions: [
          { do: 'dialogue', place: 'jiangxia', lines: [
            ['sunjian', 'You will take the third boat, and you will keep your shield up, and you will not tell your mother.'],
            ['narrator', 'It is the first order of his father\'s that Sun Ce ever mishears.'],
          ] },
          { do: 'level', officer: 'sunce', add: 1 },
          { do: 'flag', set: 'arrow_fight' },
          ARROW_FIGHT,
        ] },
    ] },
];
// 3. Mount Xian: thirty riders, and a hill full of stones.
const XIAN_FIGHT = { do: 'fight', att: 'lugong', def: 'sunjian', road: ['xiangyang', 'xianshan'], sup: { lugong: ['kuaiyue', 'dengji'] } };
// 4. The same night: Huang Zu falls on the boats, or Cheng Pu and Sun Ce find Lü Gong on the road down.
const BOATS_FIGHT = { do: 'fight', att: 'huangzu', def: 'huanggai', road: ['xiangyang', 'xianshan'], sup: { huangzu: ['caimao'], huanggai: ['handang', 'zhuzhi'] } };
const HILL_FIGHT = { do: 'fight', att: 'sunce', def: 'lugong', road: ['xianshan', 'xiangyang'], sup: { sunce: ['chengpu'], lugong: ['zhanghu'] } };

const TIGER = { at: 0.5, heal: 0.2, atk: 1.3, def: 1.2, secs: 25, zh: '江東猛虎', en: 'THE TIGER OF JIANGDONG', line: 'I am still on my feet, men of Jing! Come up here and finish it!' };
const CUB = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.15, secs: 25, zh: '小霸王', en: 'THE LITTLE CONQUEROR', line: 'You killed my father on that hill! I will have every one of you who was there!' };

export default {
  id: 'wu_02_xiangyang',
  path: 'wu',
  chapter: 2,
  title: 'Death of the Tiger',
  zh: '峴山虎殞',
  year: 191,
  player: 'wu',
  act: { n: 1, zh: '猛虎出山', en: 'The Tiger Comes Down' },
  // the novel's own couplet, chapter 7
  couplet: { zh: '袁紹磐河戰公孫　孫堅跨江擊劉表', en: 'Yuan Shao fights Gongsun Zan at the Pan. Sun Jian crosses the river to strike Liu Biao.' },
  blurb: 'Sun Jian is riding home with the Imperial Seal hidden in his baggage. Liu Biao, who governs Jing, has barred his road, and the Tiger does not forgive.',
  region: { lon: [110.4, 115.4], lat: [27.4, 34.0] },
  camera: { city: 'changsha', distance: 58 },
  resources: { gold: 100, food: 240 },
  castleScale: 0.78,
  ending: { victory: { zh: '孫郎迎柩', city: 'changsha' }, defeat: { zh: '虎落漢南', city: 'xiangyang' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Jian', title: 'House of Sun', zh: '孫', ruler: 'sunjian', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'changsha', ai: 'player' },
    liubiao: { id: 'liubiao', name: 'Liu Biao', title: "Liu Biao's Jing", zh: '荊', ruler: 'liubiao', color: '#b95c9e', color2: '#e8a0d0', major: true, capital: 'xiangyang', ai: 'normal', aggression: 0.5, graceWeeks: 4, maxPlans: 1, maxAttackers: 2 },
    yuanshu: { id: 'yuanshu', name: 'Yuan Shu', title: 'Lord of Nanyang', zh: '術', ruler: 'yuanshu', color: '#c78a3a', color2: '#f0c88a', major: false, capital: 'nanyang', ai: 'passive' },
  },
  relations: [['wu', 'yuanshu', 'ally']],

  // The Xiang river north to the lake, the Yangtze across the middle, and the Han up to Xiangyang under its hill.
  // Xiangyang itself never opens in this chapter: the lake is at its foot, and the story ends the war at its gate.
  cities: [
    { id: 'changsha', name: 'Changsha', zh: '長沙', lon: 113.0, lat: 28.2, size: 2, kind: 'city', role: 'metro', owner: 'wu', fort: 3 },
    { id: 'baqiu', name: 'Baqiu', zh: '巴丘', lon: 113.2, lat: 29.35, size: 1, kind: 'camp', role: 'port', owner: 'wu', fort: 2 },
    { id: 'jiangxia', name: 'Xiakou', zh: '夏口', lon: 114.4, lat: 30.6, size: 2, kind: 'city', role: 'port', owner: 'liubiao', fort: 4 },
    { id: 'jiangling', name: 'Jiangling', zh: '江陵', lon: 111.9, lat: 30.25, size: 2, kind: 'city', role: 'market', owner: 'liubiao', fort: 4 },
    { id: 'hanjin', name: 'Han Ford', zh: '漢津', lon: 113.25, lat: 30.75, size: 1, kind: 'camp', role: 'ford', owner: 'liubiao', fort: 3 },
    { id: 'dangyang', name: 'Dangyang', zh: '當陽', lon: 111.3, lat: 31.2, size: 1, kind: 'city', role: 'farm', owner: 'liubiao', fort: 1 },
    { id: 'xianshan', name: 'Mount Xian', zh: '峴山', lon: 112.4, lat: 31.5, size: 1, kind: 'camp', role: 'camp', owner: 'liubiao', fort: 4 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 111.5, lat: 32.2, size: 3, kind: 'city', role: 'metro', owner: 'liubiao', fort: 5 },
    { id: 'fancheng', name: 'Fancheng', zh: '樊城', lon: 112.5, lat: 32.7, size: 2, kind: 'city', role: 'granary', owner: 'liubiao', fort: 4 },
    { id: 'nanyang', name: 'Nanyang', zh: '南陽', lon: 113.2, lat: 33.4, size: 2, kind: 'city', role: 'granary', owner: 'yuanshu', fort: 2 },
  ],
  roads: [
    ['changsha', 'baqiu'], ['baqiu', 'jiangxia'], ['baqiu', 'jiangling'], ['jiangxia', 'hanjin'], ['hanjin', 'jiangling'],
    ['jiangling', 'dangyang'], ['hanjin', 'xianshan'], ['dangyang', 'xianshan'], ['xianshan', 'fancheng'], ['fancheng', 'nanyang'],
    ['dangyang', 'xiangyang', { lock: 'truce' }], ['xianshan', 'xiangyang', { lock: 'truce' }], ['fancheng', 'xiangyang', { lock: 'truce' }],
  ],

  officers: [
    // (elusive: neither of them is ever taken in an ordinary fight. The story knows where it means to lose them)
    { id: 'sunjian', faction: 'wu', city: 'changsha', lv: 12, elusive: true, items: ['gudingdao', 'imperialseal'], quote: 'A river has two banks. I have only ever needed the one I was not on.' },
    { id: 'sunce', faction: 'wu', city: 'changsha', lv: 8, elusive: true, quote: 'I am sixteen, Father. You have run out of baggage to leave me with.' },
    { ...CAST.chengpu, faction: 'wu', city: 'changsha', lv: 9 },
    { id: 'huanggai', faction: 'wu', city: 'baqiu', lv: 9 },
    { ...CAST.handang, faction: 'wu', city: 'changsha', lv: 8 },
    { ...CAST.zhuzhi, faction: 'wu', city: 'changsha', lv: 7 },
    { ...CAST.wujing, faction: 'wu', city: 'baqiu', lv: 8 },
    { ...CAST.sunben, faction: 'wu', city: 'baqiu', lv: 8 },
    { ...CAST.zumao, faction: null, status: 'hidden', city: 'nanyang', lv: 6, find: 'story' }, // only if he lived through chapter 1 (`zumao_here`)
    // Jing
    { id: 'liubiao', faction: 'liubiao', city: 'xiangyang', lv: 11, hold: true },
    { ...CAST.lugong, faction: 'liubiao', city: 'xiangyang', lv: 9, hold: true },
    { ...CAST.kuaiyue, faction: 'liubiao', city: 'xianshan', lv: 11, hold: true },
    { id: 'caimao', faction: 'liubiao', city: 'fancheng', lv: 12 },
    { id: 'wenpin', faction: 'liubiao', city: 'jiangling', lv: 13 },
    { id: 'huangzu', faction: 'liubiao', city: 'jiangxia', lv: 11, hold: true },
    { id: 'chensheng', faction: 'liubiao', city: 'jiangxia', lv: 9, name: 'Chen Sheng', zh: '陳生', war: 64, lead: 55, int: 34, troops: ['sword', 'archer'], special: { name: 'Marsh Raider', zh: '江夏水寇', kind: 'dash', power: 0.8 }, look: { body: 'male', skin: '#cf9a6e', armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c', helm: 'bandana', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#5a4a3a', cape: false }, quote: 'I robbed this river for ten years. Now they pay me to keep it.' },
    { id: 'zhanghu', faction: 'liubiao', city: 'hanjin', lv: 9, name: 'Zhang Hu', zh: '張虎', war: 66, lead: 54, int: 30, troops: ['spear', 'cavalry'], special: { name: 'Tiger of Jiangxia', zh: '江夏之虎', kind: 'pierce', power: 0.8 }, look: { body: 'heavy', skin: '#d9a77f', armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c', helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'They call him the Tiger. That was my name first.' },
    { id: 'dengji', faction: 'liubiao', city: 'dangyang', lv: 10, name: 'Deng Ji', zh: '鄧濟', war: 66, lead: 62, int: 48, troops: ['shield', 'spear'], special: { name: 'Huyang Guard', zh: '湖陽堅守', kind: 'sweep', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c', helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'sword', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'Jing has walls enough for all of you.' },
    // an ally with a very good pen
    { id: 'yuanshu', faction: 'yuanshu', city: 'nanyang', lv: 9 },
    { id: 'jiling', faction: 'yuanshu', city: 'nanyang', lv: 8 },
  ],
  npcs: [who('sunquan_boy', 'wu'), who('wuguotai', 'wu'), who('huanjie', 'wu'), who('kuailiang', 'liubiao')],

  items: [TREASURE.gudingdao, 'imperialseal', 'tigertally', 'goldenarmor'],
  treasury: [],

  objectives: {
    text: 'Break Huang Zu on the river. Then take Fancheng and Mount Xian, and shut Liu Biao up in Xiangyang.',
    win: [
      { type: 'flag', flag: 'siege_on', towns: ['fancheng', 'xianshan'], text: 'Take Fancheng and Mount Xian, and shut Liu Biao up in Xiangyang' },
      { type: 'flag', flag: 'tiger_home', text: 'Bring the House of Sun home across the river' },
    ],
    lose: [
      { type: 'lose_city', city: 'changsha', text: 'Changsha has fallen. The House of Sun has no bank of any river to stand on.' },
      { type: 'deadline', week: 26, unless: 'tiger_dead', text: 'Ice is forming along the Han. The boats must go home, and Liu Biao has had time to wall up every ford. There will be no second fleet.' },
    ],
  },

  // (Sun Jian and Sun Ce both ride, and neither can be taken: Jing needs the weight)
  difficulty: { easy: { enemyPower: 1.05 }, normal: { enemyPower: 1.5, enemyRecruit: 1.15, storyPower: 1.25 }, hard: { enemyPower: 1.85, enemyRecruit: 1.6, storyPower: 1.6 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "A white cart carries Sun Jian's body down to the river, and Sun Quan walks beside its wheel. On both banks the soldiers take off their helmets, his own and the enemy's. Sun Ce is sixteen. His father has left him a few old generals, a thousand soldiers, and the Imperial Seal in a box.",
    teaser: 'What can a boy buy with the Imperial Seal? Yuan Shu has dreamed all his life of being emperor, and he has soldiers to spare. Listen to the next chapter: The Little Conqueror.',
    defeat: 'The Tiger came down to the river, and the river did not let him cross.',
  },

  tutorial: [
    { id: 'orders', text: 'Tap an order, then tap it again to confirm. <b>Counter</b> names the order that beats the enemy\'s.', target: '.bh-orders', until: 'order', scene: 'battle', on: 'battleStart', timeout: 14 },
  ],

  onMemory: {
    seal_sun: { line: ['narrator', "There is a red box in Sun Jian's baggage, with the Imperial Seal in it. Nobody speaks of it, and everybody rides near it."] },
    false_oath: { line: ['narrator', 'He swore before the lords that if he had hidden the Seal, he should die under arrows and stones.'] },
    zumao_lives: { line: ['narrator', "Four veterans left Changsha with him. Zu Mao once put on his lord's red scarf to draw off the enemy, and lived. So there are still four."] },
  },

  events: [
    // ───────── the road home ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '191 AD. The eighteen lords who swore to destroy Dong Zhuo have gone home. Sun Jian rides south with what is left of his army.',
          'But Yuan Shao has written to Liu Biao, governor of Jing: Sun Jian has stolen the Imperial Seal, and he is coming home by your road.',
        ] },
        { do: 'camera', city: 'xianshan', distance: 40 },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['kuaiyue', 'General Sun! The road is closed. My lord has had a letter about your baggage.'],
          ['sunjian', 'Liu Biao! You and I bled into one bowl, and swore one oath. Since when do you run errands for Yuan Shao?'],
          ['liubiao', 'You have the Seal of the Han, Sun Jian. Leave it here, and the road is yours, and there is no quarrel between us.'],
          ['sunjian', 'If I have it, let me die under arrows and stones! There, I have sworn it. Now get out of my road.'],
          ['liubiao', 'Then you will not mind if we look.'],
          ['chengpu', 'He has ten thousand men across the pass, my lord, and we have had no sleep since Suanzao.'],
          ['sunjian', 'Then they will be fresher than we are, and we will be angrier. Straight through! Do not stop for the carts!', { mood: 'angry' }],
        ] },
        { do: 'flag', set: 'road_fight' },
        ROAD_FIGHT,
      ],
    },
    { id: 'road_again', trigger: 'week', once: false, when: { flag: 'road_fight' }, actions: [ROAD_FIGHT] },
    {
      id: 'road_battle', trigger: 'battle_start', once: false, when: { att: 'caimao', def: 'sunjian', flag: 'road_fight' },
      actions: [{ do: 'battle', endure: 65, hunt: true, hero: TIGER, foePower: 1.25, time: 'dusk', place: 'pass', loseFate: 'fled', title: 'The Road Home', titleZh: '荊州截路', music: 'duel',
        held: { gen: 0.75, zh: '奪路', en: 'THE ROAD IS OURS', zh1: '奪', done: 'Through the pass', line: 'Sun Jian is through the pass and on the river road.', log: 'Sun Jian cut his way through Liu Biao\'s army.',
          msg: '<b>Straight through.</b> Liu Biao\'s men are across the road home. Hold on until the clock runs out and the column is clear.' } }],
    },
    {
      id: 'road_lost', trigger: 'battle_end', when: { att: 'caimao', def: 'sunjian', flag: 'road_fight', escaped: false },
      actions: [
        { do: 'losses', officers: ['sunjian', 'chengpu', 'handang'], troops: 0.7 },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', "Sun Jian's men put him on a borrowed horse, and lead him out by a goat track in the dark. A third of the army does not come out with him."],
        ] },
      ],
    },
    {
      id: 'council', trigger: 'battle_end', when: { att: 'caimao', def: 'sunjian', flag: 'road_fight' },
      actions: [
        { do: 'unflag', set: 'road_fight' },
        { do: 'flag', set: 'road_over' },
        { do: 'camera', city: 'changsha', distance: 42 },
        { do: 'narrate', lines: ['Sun Jian is home in Changsha, with his wife, his sons, and a grudge against Liu Biao. All winter he does nothing but build boats.'] },
        { do: 'dialogue', place: 'changsha', lines: [
          ['zhuzhi', 'A letter from Yuan Shu, my lord. He says Yuan Shao and Liu Biao mean to divide the south between them, and that you should strike first.'],
          ['sunjian', 'Yuan Shu would sell me the wind if he could find a sack for it. But he is right about Liu Biao.'],
          ['wuguotai', 'You have four sons, and you have been home for eleven weeks. Is there no one in the south who can be angry in your place?'],
          ['sunjian', 'He stood across my road, my lady. I mean to ride from one end of the world to the other. How can I leave a grudge unpaid?'],
          ['sunquan_boy', 'Father, who wants this war?'],
          ['sunjian', 'I do.'],
          ['sunquan_boy', 'Yuan Shu wants it too, and he has never given us anything that he did not weigh first. I only wondered what he thinks he is buying.'],
          ['sunce', 'Quan, it\'s a fight, not a shop! Father, if you\'re going, I\'m going!'],
          ['sunjian', 'He asks better questions than my captains do, Ce. Too late! The boats are built, and they are pulling at their ropes.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'sail', kind: 'decision', place: 'changsha',
          prompt: 'The fleet is ready at Baqiu. Huang Zu, Liu Biao\'s general, holds the river mouth at Xiakou. When does Sun Jian sail?',
          options: [
            { label: 'Now, before they are ready', zh: '急', set: 'sail_now', history: true, counsel: ['sunce', 'They think we\'re still licking our cuts, Father! Let\'s go now, and show them the teeth!'],
              effects: [{ loyalty: ['sunce', 4] }, { annal: 'Sun Jian sailed against Liu Biao with the first thaw, before the news of his boats had reached Xiakou.' }],
              actions: [
                { do: 'losses', officers: ['huangzu', 'chensheng'], troops: 0.75 },
                { do: 'toast', text: 'Half of Huang Zu\'s men are still on winter leave.' },
              ] },
            { label: 'When every boat is full', zh: '備', set: 'sail_later', counsel: ['chengpu', 'A month, my lord. Grain in the holds, and new men on the oars. Anger keeps. Bread does not.'],
              effects: [{ loyalty: ['chengpu', 4] }, { annal: 'Sun Jian filled his boats before he sailed against Liu Biao, and Huang Zu had time to count them.' }],
              actions: [
                { do: 'supply', gold: 80, food: 120 },
                { do: 'rally', in: 'changsha', faction: 'wu', troops: 0.3 },
                { do: 'rally', in: 'baqiu', faction: 'wu', troops: 0.3 },
                { do: 'fort', city: 'jiangxia', add: 1 },
                { do: 'toast', text: 'The boats are full: 80 gold, 120 food, and fresh ranks. Huang Zu has raised his walls.' },
              ] },
          ] },
        { do: 'objective', text: 'March from Baqiu on Huang Zu at Xiakou. Then take Mount Xian and Fancheng before the end of week 26.', towns: ['jiangxia', 'xianshan', 'fancheng'], then: 'Xiakou, Mount Xian, and Fancheng are yours, and Xiangyang has nowhere to turn. Hold the ring.' },
      ],
    },
    {
      id: 'zumao_here', trigger: 'week', when: { week: 2, memory: 'zumao_lives' },
      actions: [
        { do: 'join', officer: 'zumao', faction: 'wu', city: 'changsha', troops: 0.5 },
        { do: 'dialogue', place: 'changsha', lines: [
          ['zumao', 'I took the long way, my lord. I wanted to buy you something.'],
          ['narrator', 'Zu Mao puts a new headscarf on the table, in place of the one he lost. It is red. It is a very bright red.'],
          ['sunjian', 'They will see that from Xiangyang, Zu Mao.', { mood: 'wry' }],
        ] },
      ],
    },

    // ───────── three days of arrows ─────────
    { id: 'arrows', trigger: 'march', when: { through: 'jiangxia', ...ARROW_WHEN }, actions: ARROWS },
    { id: 'arrows_week', trigger: 'week', when: { weekGte: 6, ...ARROW_WHEN }, actions: ARROWS },
    { id: 'arrows_again', trigger: 'week', once: false, when: { flag: 'arrow_fight' }, actions: [ARROW_FIGHT] },
    {
      id: 'arrows_battle', trigger: 'battle_start', once: false, when: { att: 'sunjian', def: 'huangzu', flag: 'arrow_fight' },
      actions: [{ do: 'battle', hero: TIGER, fate: 'fled', loseFate: 'fled', time: 'dawn', place: 'fleet', title: 'The Mouth of the Han', titleZh: '夏口水戰',
        naval: { home: 'foe' },
        note: '<b>On the water.</b> Men fight where the hulls touch. Close with Huang Zu\'s ships and board them.' }],
    },
    {
      id: 'arrows_won', trigger: 'battle_end', when: { att: 'sunjian', def: 'huangzu', flag: 'arrow_fight', winnerSide: 'player' },
      actions: [
        { do: 'owner', city: 'jiangxia', faction: 'wu' },
        { do: 'move', officers: ['huangzu', 'chensheng'], city: 'fancheng' },
        { do: 'effects', list: [{ loyalty: ['huanggai', 3] }, { annal: 'Sun Jian broke Huang Zu\'s fleet at the mouth of the Han, and Xiakou opened its water gate.' }] },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', "Huang Zu's ships are burning at their moorings. He himself was last seen going north in a wagon, hiding under a load of turnips."],
          ['sunjian', 'Xiakou is ours. Up the Han, now! I want to see Liu Biao\'s roof before the leaves turn.'],
        ] },
      ],
    },
    {
      id: 'arrows_lost', trigger: 'battle_end', when: { att: 'sunjian', def: 'huangzu', flag: 'arrow_fight', winner: 'huangzu' },
      actions: [{ do: 'dialogue', place: 'baqiu', lines: [
        ['huanggai', 'The current was with them, my lord. We will patch the hulls and go back by daylight, from the land side.'],
        ['sunjian', 'He can hold a river. Let us see whether he can hold a wall.'],
      ] }],
    },
    { id: 'arrows_done', trigger: 'battle_end', when: { att: 'sunjian', def: 'huangzu', flag: 'arrow_fight' }, actions: [{ do: 'unflag', set: 'arrow_fight' }] },
    // the story keeps Huang Zu out of a cage until the night on Mount Xian
    { id: 'huangzu_slips', trigger: 'battle_start', once: false, when: { officer: 'huangzu', player: true, notFlag: 'tiger_dead' }, actions: [{ do: 'battle', fate: 'fled' }] },
    { id: 'lugong_slips', trigger: 'battle_start', once: false, when: { officer: 'lugong', player: true, notFlag: 'tiger_dead' }, actions: [{ do: 'battle', fate: 'fled' }] },

    // ───────── up the Han ─────────
    {
      id: 'fan_words', trigger: 'battle_start', when: { city: 'fancheng', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'fancheng', lines: [
        ['narrator', 'The plain before Fancheng. Zhang Hu and Chen Sheng used to rob this river. Now they ride out from the gate in good armour, calling names.'],
        ['handang', 'The big one is mine, my lord. I have been cold all week, and I could do with the exercise.'],
        ['narrator', 'Han Dang and Zhang Hu close. Chen Sheng rides in from the side, and a boy in the second rank puts an arrow through his helmet.'],
        ['handang', 'Who shot that?'],
        ['sunce', 'I am supposed to be holding the horses.', { mood: 'wry' }],
      ] }],
    },
    {
      id: 'fan_taken', trigger: 'capture', when: { city: 'fancheng', to: 'player' },
      actions: [{ do: 'dialogue', place: 'fancheng', lines: [
        ['chengpu', 'Fancheng is open. Huang Zu threw away his helmet and his horse, and walked out in the middle of the spearmen.'],
        ['sunjian', 'That man has slipped through my fingers again! Next time I catch him, nail his boots to the floor!'],
      ] }],
    },
    {
      id: 'xianshan_taken', trigger: 'capture', when: { city: 'xianshan', to: 'player' },
      actions: [{ do: 'dialogue', place: 'xianshan', lines: [
        ['narrator', 'From Mount Xian one can see right into Xiangyang: the lake, the south gate, and the lamps being lit along Liu Biao\'s wall.'],
        ['kuaiyue', 'Sun Jian has never lost a battle, my lord. So do not give him one. Shut the gates, and let him sit out there in the wet.'],
        ['liubiao', 'I was sent to govern this province with a writing brush, not a sword. I came in by that gate alone, on one horse. I will not go out by it.'],
      ] }],
    },
    { id: 'siege', trigger: 'week', when: { notFlag: 'siege_on', owner: { xianshan: 'player', fancheng: 'player' }, serves: { sunjian: 'wu' } }, actions: [{ do: 'flag', set: 'siege_on' }] },
    {
      id: 'banner', trigger: 'week', when: { flag: 'siege_on', notFlag: 'banner_over' },
      actions: [
        { do: 'flag', set: 'banner_over' },
        { do: 'move', officer: 'sunjian', city: 'xianshan' },
        { do: 'narrate', lines: ['The army sits down round Xiangyang on three sides, and grain boats come up the Han.', 'On the first of them, sitting on the sacks and counting them, is Sun Quan.'] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['sunjian', 'Quan! Does your mother know where you are?'],
          ['sunquan_boy', 'She sent me, Father, with a coat for you. I said that if I was bringing a coat, I might as well see to the rice.'],
          ['sunquan_boy', 'She says it goes under the armour, and you are to wear it, and not give it to Han Dang.'],
          ['narrator', 'As Sun Jian is putting it on, a wind comes down off the mountain out of a clear sky.'],
          ['narrator', 'It takes hold of the great banner, and the pole breaks in the middle.'],
          ['handang', 'Of all the banners it has broken yours, my lord. That is a bad omen. Take the army home for a while.'],
          ['chengpu', 'The men saw it. They have gone very quiet.'],
        ] },
        { do: 'choice', id: 'banner', kind: 'decision', place: 'xianshan',
          prompt: 'The wind has broken the commander\'s banner before the walls of Xiangyang. Han Dang asks Sun Jian to go home. What does he say?',
          options: [
            { label: 'A wind is a wind. We stay', zh: '留', set: 'banner_stay', history: true, counsel: ['sunce', 'We\'ve won every single fight, Father! And we\'re to run home from a bit of wind?'],
              effects: [{ annal: 'The wind broke Sun Jian\'s banner before Xiangyang. Han Dang asked him to go home. He sent for a longer pole.' }],
              actions: [{ do: 'dialogue', place: 'xianshan', lines: [
                ['sunjian', 'I have won every fight since the thaw, and that city is as good as in my hand. Shall I hand it back over a stick?'],
                ['sunjian', 'Cut a longer one, Han Dang. Heaven may blow on it as hard as it likes.'],
              ] }] },
            { label: 'Stay, but move the camp', zh: '移', set: 'camp_moved', counsel: ['chengpu', 'Then let us come down off the hill and camp beside the boats, my lord. If Heaven is angry, I should like the way home to be a short one.'],
              effects: [{ loyalty: ['handang', 4] }, { annal: 'The wind broke Sun Jian\'s banner before Xiangyang. He would not go home, but he moved his camp down beside the boats.' }],
              actions: [
                { do: 'rally', in: 'xianshan', faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'xianshan', lines: [
                  ['sunjian', 'I will not go home for a stick. But I will sleep nearer the boats, if it lets an old friend sleep at all.'],
                  ['handang', 'It does, my lord. A little.'],
                ] },
              ] },
          ] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'That evening Sun Jian walks his son round the camp, with a hand on the back of his neck.'],
          ['sunquan_boy', 'Father, have you still got the Seal?'],
          ['sunjian', 'I have still got it.'],
          ['sunquan_boy', 'Has it done anything yet?'],
          ['sunjian', 'No. It is very quiet, for the mandate of Heaven.', { mood: 'wry' }],
          ['sunjian', 'Listen, Quan. Ce runs at things. That is what I did, and it has mostly worked. You are to be the one who asks who wants him to.'],
          ['sunquan_boy', 'Yes, Father. Put the coat on properly. It is showing at the neck.'],
        ] },
      ],
    },

    // ───────── Mount Xian ─────────
    {
      id: 'xian', trigger: 'week', when: { since: { banner_over: 1 }, notFlag: 'xian_over', serves: { sunjian: 'wu', lugong: 'liubiao' } },
      actions: [
        { do: 'flag', set: 'xian_over' },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'Inside the besieged city, Liu Biao\'s adviser Kuai Liang has been watching the sky. He has found a way to kill Sun Jian.'],
          ['kuailiang', 'Last night a great star fell in the south-west, my lord. It foretells the death of a general, and by my charts that general is Sun Jian.'],
          ['kuailiang', 'A man like that will always follow a man who runs. Lü Gong! Five hundred riders, out by the east gate, and make a noise about it.'],
          ['kuailiang', 'Go round by Mount Xian. A hundred men above the path, with every stone they can roll. A hundred with bows, in the trees.'],
          ['lugong', 'And if he stops to think?'],
          ['kuailiang', 'He has won every battle for a year. When would he have learned to?'],
        ] },
        { do: 'move', officer: 'sunjian', city: 'xianshan' },
        { do: 'losses', officer: 'sunjian', troops: 0.4 }, // he does not wait for the rest
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'That night Sun Jian is drinking in his camp below the wall.'],
          ['handang', 'Riders out of the east gate, my lord! A few hundred, going hard for the hill. A messenger to Yuan Shao, by the look of it.'],
          ['sunjian', 'He shall not get a letter past me a second time. My horse! Who has his armour on?'],
          ['chengpu', 'Thirty men, my lord. Give me until the kettle boils, and you shall have three thousand!'],
          ['sunjian', 'In that time he will be in Ji province! Catch me up!'],
          ['narrator', 'Sun Jian is out of the gate before the cup he was drinking from has stopped rolling.'],
        ] },
        { do: 'flag', set: 'xian_fight' },
        XIAN_FIGHT,
      ],
    },
    { id: 'xian_again', trigger: 'week', once: false, when: { flag: 'xian_fight' }, actions: [XIAN_FIGHT] },
    {
      id: 'xian_battle', trigger: 'battle_start', once: false, when: { att: 'lugong', def: 'sunjian', flag: 'xian_fight' },
      actions: [{ do: 'battle', endure: 70, hunt: true, hero: TIGER, foePower: 1.6, time: 'night', place: 'pass', loseFate: 'fled', quiet: true, title: 'Arrows and Stones', titleZh: '峴山之伏', music: 'duel',
        held: { gen: 0.85, zh: '力戰', en: 'HE STOOD', zh1: '戰', done: 'Still on his feet', line: 'Sun Jian is still on his feet when Cheng Pu\'s torches come round the hill.', log: 'Sun Jian stood on Mount Xian until his men came.',
          msg: '<b>There is no way off this hill.</b> The longer he stands, the nearer Cheng Pu\'s riders are, and the fewer men will die tonight.' } }],
    },
    {
      id: 'xian_stood', trigger: 'battle_end', when: { att: 'lugong', def: 'sunjian', flag: 'xian_fight', escaped: true },
      actions: [
        { do: 'flag', set: 'tiger_stood' },
        { do: 'effects', list: [{ remember: 'tiger_stood' }, { annal: 'Sun Jian rode after Lü Gong with thirty men and was caught on Mount Xian. He was still standing when Cheng Pu\'s torches came round the hill.' }] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'The stones have stopped. For a moment it is quite silent. Sun Jian can see torches coming, and hear men calling his name.'],
          ['sunjian', 'There. You see? I said they would catch me up.', { mood: 'wry' }],
          ['narrator', 'Then the archers in the trees, who have waited all this time for him to stand still, let go their strings.'],
        ] },
      ],
    },
    {
      id: 'xian_fell', trigger: 'battle_end', when: { att: 'lugong', def: 'sunjian', flag: 'xian_fight', escaped: false },
      actions: [
        { do: 'losses', officers: ['sunce', 'chengpu', 'huanggai', 'handang', 'zhuzhi'], troops: 0.85 }, // the camp is surprised
        { do: 'effects', list: [{ annal: 'Sun Jian rode after Lü Gong with thirty men and was caught on Mount Xian, between the stones above and the arrows in the trees.' }] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', "A gong sounds above the path, and Lü Gong's men let go their stones. The whole hill seems to come down on Sun Jian."],
          ['narrator', 'Cheng Pu comes with the riders, and comes too late. He finds the horse first.'],
        ] },
      ],
    },
    {
      id: 'tiger_dies', trigger: 'battle_end', when: { att: 'lugong', def: 'sunjian', flag: 'xian_fight' },
      actions: [
        { do: 'unflag', set: 'xian_fight' },
        { do: 'flag', set: 'tiger_dead' },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['chengpu', 'My lord. My lord, it is Cheng Pu. We are here. All of us are here.', { mood: 'grief' }],
          ['sunjian', 'You are late, Cheng Pu. ...Tell Ce, the river is his. Tell him...', { mood: 'grief' }],
          ['sunjian', 'Tell Quan... my coat is showing at the neck.', { mood: 'grief', pose: 'loss' }],
          ['narrator', 'Sun Jian, called Wentai, the Tiger of Jiangdong. He was thirty-seven years old. He died under arrows and stones.'],
          ['handang', 'They are coming down the hill, hundreds of them! We cannot carry him, Cheng Pu! We cannot even hold this ground!'],
          ['chengpu', 'Then remember this place, so that we can come back for him. Remember which tree.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'sunjian', status: 'dead' },
        { do: 'succeed', faction: 'wu', ruler: 'sunce', name: 'Sun Ce' },
        { do: 'item', item: 'gudingdao', to: 'sunce', take: true },
        { do: 'item', item: 'imperialseal', to: 'sunce', take: true },
        { do: 'move', officers: ['sunce', 'chengpu', 'huanggai', 'handang', 'zhuzhi'], city: 'xianshan' },
        { do: 'move', officers: ['huangzu', 'caimao'], city: 'xiangyang' },
        { do: 'camera', city: 'xianshan', distance: 36 },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'Three rockets go up over Xiangyang, and every gate opens at once.'],
          ['narrator', 'Huang Zu comes by torchlight to burn the boats. Lü Gong, whose men killed Sun Jian, comes down from the hill, singing.'],
          ['huanggai', 'Young lord. They are on us from both sides, and the men are asking who gives the orders.'],
          ['sunce', 'Where is my father?', { mood: 'grave' }],
          ['huanggai', 'You give the orders, my lord.', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'night', kind: 'decision', place: 'xianshan',
          prompt: 'Sun Jian is dead, and Liu Biao\'s army is coming out of every gate. Sun Ce is sixteen, and everyone is looking at him. Where does he go?',
          options: [
            { label: 'To the boats, with Huang Gai', zh: '舟', set: 'night_boats', history: true, counsel: ['huanggai', 'Without boats there is no going home. Give me Huang Zu, my lord. I shall take him alive, for they would pay a great deal to have him back.'],
              actions: [
                { do: 'dialogue', place: 'xianshan', lines: [
                  ['sunce', 'The boats. Every man to the boats. If they burn those, we shall all be on that hill with him.', { mood: 'angry' }],
                ] },
                { do: 'flag', set: 'boats_fight' },
                BOATS_FIGHT,
              ] },
            { label: 'To the hill, for Lü Gong', zh: '讎', set: 'night_hill', counsel: ['chengpu', 'He is coming down by the lower path, my lord, and he has not seen us. I will be on your left.'],
              actions: [
                { do: 'dialogue', place: 'xianshan', lines: [
                  ['sunce', 'Huang Gai, hold the boats. Cheng Pu, show me the man who is singing.', { mood: 'angry' }],
                ] },
                { do: 'flag', set: 'hill_fight' },
                HILL_FIGHT,
              ] },
          ] },
      ],
    },

    // ───────── the night ─────────
    { id: 'boats_again', trigger: 'week', once: false, when: { flag: 'boats_fight' }, actions: [BOATS_FIGHT] },
    { id: 'hill_again', trigger: 'week', once: false, when: { flag: 'hill_fight' }, actions: [HILL_FIGHT] },
    {
      id: 'boats_battle', trigger: 'battle_start', once: false, when: { att: 'huangzu', def: 'huanggai', flag: 'boats_fight' },
      actions: [{ do: 'battle', fate: 'captured', loseFate: 'fled', time: 'night', place: 'fleet', title: 'Huang Gai Takes His Man', titleZh: '黃蓋擒黃祖',
        naval: { home: 'player' },
        note: '<b>Hold the boats.</b> Beat Huang Zu here, and he will not get away in a turnip wagon a third time.' }],
    },
    {
      id: 'hill_battle', trigger: 'battle_start', once: false, when: { att: 'sunce', def: 'lugong', flag: 'hill_fight' },
      actions: [{ do: 'battle', hero: CUB, fate: 'slain', loseFate: 'fled', time: 'night', place: 'pass', title: 'The Man Who Was Singing', titleZh: '孫策夜戰', music: 'duel' }],
    },
    {
      id: 'boats_won', trigger: 'battle_end', when: { att: 'huangzu', def: 'huanggai', flag: 'boats_fight', winnerSide: 'player' },
      actions: [
        { do: 'status', officer: 'lugong', status: 'dead' },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['huanggai', 'I have him, my lord! He tried to pay me!'],
          ['narrator', 'On the lower path, in the dark, Cheng Pu has met Lü Gong. Nobody hears any more singing.'],
        ] },
      ],
    },
    {
      id: 'boats_lost', trigger: 'battle_end', when: { att: 'huangzu', def: 'huanggai', flag: 'boats_fight', winner: 'huangzu' },
      actions: [
        { do: 'losses', officers: ['sunce', 'chengpu', 'huanggai', 'handang', 'zhuzhi'], troops: 0.7 },
        { do: 'status', officer: 'lugong', status: 'dead' },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'Half the boats burn. Huang Zu stands up in his own to watch. Huang Gai, who has swum out to him in full armour, takes him by the belt.'],
          ['huanggai', 'Got you! Stand still, sir! If you go in the water, I am not swimming for you twice!', { mood: 'angry' }],
        ] },
      ],
    },
    {
      id: 'hill_won', trigger: 'battle_end', when: { att: 'sunce', def: 'lugong', flag: 'hill_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ deed: ['sunce', 'Met Lü Gong on the lower path of Mount Xian, an hour after his father died there.'] }] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'Sun Ce kills Lü Gong, and goes on striking him. It takes Cheng Pu some time to make him stop.'],
          ['chengpu', 'He is dead, my lord. He has been dead for a while. Come away. Huang Gai has Huang Zu, alive, and the boats are safe.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'hill_lost', trigger: 'battle_end', when: { att: 'sunce', def: 'lugong', flag: 'hill_fight', winner: 'lugong' },
      actions: [
        { do: 'losses', officers: ['sunce', 'chengpu', 'huanggai', 'handang', 'zhuzhi'], troops: 0.75 },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'Cheng Pu drags Sun Ce out of it by the collar, as one drags a boy out of a river, and goes back in alone for Lü Gong.'],
          ['chengpu', 'It is done, my lord. Huang Gai has Huang Zu, alive. You have lost enough for one night. Sit down.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'lugong', status: 'dead' },
      ],
    },
    ...[['boats', { att: 'huangzu', def: 'huanggai' }], ['hill', { att: 'sunce', def: 'lugong' }]].map(([k, when]) => ({
      id: `${k}_done`, trigger: 'battle_end', when: { ...when, flag: `${k}_fight` },
      actions: [
        { do: 'unflag', set: `${k}_fight` },
        { do: 'status', officer: 'huangzu', status: 'reserve' }, // in Huang Gai's boat, tied to the mast: the story keeps him, not the prison
        { do: 'flag', set: 'night_over' },
        { do: 'ai', faction: 'liubiao', aggression: 0.1 },
        { do: 'effects', list: [{ annal: 'Huang Gai took Huang Zu alive on the night Sun Jian died. Sun Ce, sixteen years old, gave the orders.' }] },
        { do: 'objective', text: 'Sun Jian is dead, and his body is inside Xiangyang. Bring the House of Sun home.' },
      ],
    })),

    // ───────── who will go ─────────
    {
      id: 'envoy', trigger: 'week', when: { flag: 'night_over', notFlag: 'envoy_gone', serves: { sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'envoy_gone' },
        { do: 'narrate', lines: ["Liu Biao's men have carried Sun Jian's body into Xiangyang. In the camp by the river, his sons hang white cloth over an empty bier."] },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['sunce', "Saddle my horse. I am going to that gate to ask for my father's body, and I shall ask once.", { mood: 'angry' }],
          ['chengpu', 'And they will open it, my lord, very politely. Then they will have two of you.'],
          ['sunce', 'I cannot go home and tell my mother I left him there!', { mood: 'grief' }],
          ['huanggai', 'You are all this army has. If you ride in there, Liu Biao need not fight us. He need only shut the door.'],
          ['huanjie', 'I knew Liu Biao when we were both poor, my lord. Let me go. He will hear me, if his general Cai Mao does not kill me first.'],
          ['chengpu', 'They have waited a year to refuse us something, Master Huan. They will enjoy refusing a clever man.'],
          ['narrator', "It is Sun Quan who gets up. He is nine years old. He has put on one of his father's coats, and it comes down to his feet."],
          ['sunquan_boy', 'I will go.'],
          ['sunce', 'Sit down, Quan.', { mood: 'grave' }],
          ['sunquan_boy', 'If they kill you, they have won the war. If they kill Master Huan, they have killed an envoy, and it happens every week.'],
          ['sunquan_boy', 'If they kill me, they have killed a boy of nine who came to ask for his father. Nobody would ever eat at Liu Biao\'s table again.'],
          ['sunquan_boy', 'He cares very much what people say of him. So I am the only one of us who is safe.'],
          ['narrator', 'The old men look at one another. Nobody can find anything wrong with it.'],
          ['sunce', 'You are not afraid?', { mood: 'grave' }],
          ['sunquan_boy', 'I am very afraid. But I have thought about it, and that does not change the sum.', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'envoy', kind: 'decision', place: 'xianshan',
          prompt: 'Sun Quan and Huan Jie will go into Xiangyang to ask for Sun Jian\'s body. Huang Zu is tied up in the boat. What do they take?',
          options: [
            { label: 'Offer an exchange', zh: '換', set: 'envoy_trade', history: true, counsel: ['huanjie', 'A living general for a dead one. Liu Biao is a fair man, and it is more than a fair price.'],
              effects: [{ annal: 'Sun Quan went into Xiangyang with Huan Jie and offered Huang Zu, alive, for his father\'s body.' }],
              actions: [{ do: 'dialogue', place: 'xianshan', lines: [
                ['sunce', 'One of theirs for one of ours. Tell him that. And Quan... come back. That is an order, from your lord.', { mood: 'grief' }],
                ['sunquan_boy', 'Yes, my lord.'],
                ['narrator', 'The old generals have been calling Sun Ce that for days, and stumbling over it. His brother says it as if it had always been so.'],
              ] }] },
            { label: 'Send Huang Zu home first, free', zh: '義', set: 'envoy_free', counsel: ['sunquan_boy', 'If we ask a price, he can say no to the price. If we give him his friend, he can only say no to me.'],
              effects: [{ rep: { virtue: 3 } }, { remember: 'huangzu_freed' }, { annal: 'On his brother\'s advice Sun Ce sent Huang Zu home free, and then let the boy walk into Xiangyang with nothing in his hands.' }],
              actions: [{ do: 'dialogue', place: 'xianshan', lines: [
                ['huanggai', 'Let him go? My lord, I carried that man here on my own back!'],
                ['sunce', 'I would sooner cut him in half. ...Untie him, Huang Gai. Give him back his boots.', { mood: 'grief' }],
                ['sunce', 'I hope you are right, Quan. I hope you are always this right.', { mood: 'grave' }],
              ] }] },
          ] },
      ],
    },

    // ───────── the boy in Liu Biao's hall ─────────
    {
      id: 'audience', trigger: 'week', when: { since: { envoy_gone: 1 }, notFlag: 'tiger_home' },
      actions: [
        { do: 'camera', city: 'xiangyang', distance: 34 },
        { do: 'narrate', lines: ["The south gate of Xiangyang opens a hand's width. Huan Jie, and small Sun Quan in his long coat, walk in between two lines of spears."] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['caimao', 'Is this what Jiangdong sends us? Has it run out of men?', { pose: 'taunt' }],
          ['sunquan_boy', 'No, sir. They are at the river. My brother thought that if they came, you might not hear me over them.'],
          ['narrator', 'Sun Quan kneels in front of Liu Biao, knocks his head three times on the floor, exactly as one should, and does not get up.'],
          ['liubiao', 'How old are you?'],
          ['sunquan_boy', 'Nine, my lord. I am Sun Quan. I have come to take my father home.'],
          ['caimao', 'Your father sailed up our river, burned our boats, and sat down at our gate. For a grudge!', { mood: 'angry' }],
          ['caimao', 'Why should this city give him so much as a cloth to cover him?', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'plea', kind: 'reaction', who: 'sunquan_boy', place: 'xiangyang',
          prompt: 'The hall is full of men whose brothers died on the river. They are all waiting for a boy of nine to say why he should be given anything.',
          options: [
            { label: 'He was wrong. He is my father', zh: '父', set: 'plea_father', history: true, counsel: ['huanjie', 'Do not argue the war, child. You would win, and they would hate you for it.'],
              effects: [{ annal: 'Asked why Jing should give up Sun Jian\'s body, Sun Quan said that his father had been wrong to come, and that he was still his father.' }],
              actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
                ['sunquan_boy', 'You should not, sir. I asked him not to come. He was angry, and he was wrong, and a great many people are dead of it.'],
                ['sunquan_boy', 'But he is not a general now, and he cannot be wrong any more. He is only my father, and he is lying in the wrong house.', { mood: 'grief' }],
              ] }] },
            { label: 'You both swore one oath', zh: '盟', set: 'plea_oath', counsel: ['huanjie', 'He minds what will be written about him. Remind him that someone is writing.'],
              effects: [{ annal: 'Asked why Jing should give up Sun Jian\'s body, Sun Quan reminded Liu Biao that the two of them had bled into one bowl.' }],
              actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
                ['sunquan_boy', 'Lord Liu and my father cut their fingers over the same bowl, sir, to save the Han. My father went to Luoyang. He closed the emperors\' tombs.'],
                ['sunquan_boy', 'Those emperors were of your family, my lord. I thought that the man who closed their graves might be given one of his own. Was I mistaken?', { mood: 'grief' }],
              ] }] },
          ] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'Nobody speaks. Then Kuai Liang gets up, and he is not unkind about it, and that is worse.'],
          ['kuailiang', 'My lord, I must say this. Jiangdong is a boy of sixteen and four old men. March tonight, and it is ours.'],
          ['kuailiang', 'Give back the body, and we give them time.'],
          ['kuailiang', 'And this one is the more dangerous of the two. Look at him. In ten years you will wish you had listened to me.'],
          ['sunquan_boy', 'He is right, my lord. If you mean to attack us, tonight is the night. In your place I would do it.'],
          ['sunquan_boy', 'Only, you would have to do it past me, and I should still be sitting here, asking.'],
          ['liubiao', 'I have two sons older than you. They have never in their lives asked me for anything but horses.', { mood: 'grief' }],
          ['liubiao', "He never knew how lucky he was in his sons. ...No, Kuai Liang. I will not have it said that I made war on a child in his father's coat."],
        ] },
      ],
    },
    {
      id: 'audience_trade', trigger: 'week', when: { since: { envoy_gone: 1 }, notFlag: 'tiger_home', flag: 'envoy_trade' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['liubiao', 'Bring me Huang Zu alive, and you shall have your father. The best timber in the city, and my own white horses to draw it.'],
        ['huanjie', 'He is at the river, my lord, and nobody has laid a finger on him. My young lord gave the order himself, and he was weeping when he gave it.'],
      ] }],
    },
    {
      id: 'audience_free', trigger: 'week', when: { since: { envoy_gone: 1 }, notFlag: 'tiger_home', flag: 'envoy_free' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['narrator', 'At the back of the hall Huang Zu, home since yesterday in his own boots, is looking very hard at the floor.'],
        ['liubiao', 'They sent you back before they asked me for anything, Huang Zu. How can I refuse that child now, and look my own men in the face?'],
        ['liubiao', 'Take your father home, child. The best timber in the city, and my own white horses to draw it.'],
      ] }],
    },
    {
      id: 'home', trigger: 'week', when: { since: { envoy_gone: 1 }, notFlag: 'tiger_home' },
      actions: [
        { do: 'flag', set: 'truce' },
        { do: 'relation', a: 'wu', b: 'liubiao', rel: 'neutral' },
        { do: 'effects', list: [{ remember: 'quan_xiangyang' }, { deed: ['sunce', 'Took his father\'s banner at sixteen, and brought every man he could home across the river.'] }] },
        { do: 'camera', city: 'xianshan', distance: 36 },
        { do: 'dialogue', place: 'xianshan', lines: [
          ['narrator', 'The cart comes down to the river in the last of the light. Sun Quan is walking beside the wheel, with one hand on it.'],
          ['sunquan_boy', 'I have brought him, brother. Lord Liu asked me to stay to dinner. I said I had to see somebody home.'],
          ['sunquan_boy', 'I did not cry there. I thought it would lower the price.'],
          ['sunce', 'You can stop thinking now, Quan. Come here. You can stop.', { mood: 'grief' }],
          ['narrator', 'Quite suddenly Sun Quan is nine years old again. It is a long time before anybody can take the coat off him.'],
          ['chengpu', 'Your orders, my lord?'],
          ['sunce', 'Home. We bury him at Qu\'e, where the river can see him.', { mood: 'grave' }],
          ['sunce', "Then I shall take Father's soldiers and go and serve Yuan Shu. I shall be very polite, until he lends me more of them.", { mood: 'grave' }],
          ['sunce', 'And then I am going to take the whole of Jiangdong, and put it on his grave.', { mood: 'angry' }],
        ] },
        { do: 'flag', set: 'tiger_home' },
      ],
    },

    // ───────── on the way ─────────
    {
      id: 'jiangling_taken', trigger: 'capture', when: { city: 'jiangling', to: 'player' },
      actions: [{ do: 'dialogue', place: 'jiangling', lines: [
        ['zhuzhi', 'The people here have paid Liu Biao three years\' tax in advance, my lord. Let them off this year. They will remember who did it.'],
      ] }],
    },
    {
      id: 'yuanshu_grain', trigger: 'week', when: { week: 5, notFlag: 'tiger_dead' },
      actions: [
        { do: 'dialogue', place: 'nanyang', lines: [
          ['jiling', 'Sun Jian writes that he has gone to war with Liu Biao, my lord, as you advised. He asks when our army will march.'],
          ['yuanshu', 'Our army? I advised him to begin. I did not say anything about us. Send him some rice, Ji Ling. A little. I am fond of him.', { mood: 'wry' }],
        ] },
        { do: 'supply', food: 60 },
        { do: 'toast', text: 'Yuan Shu sends 60 food, and his very best wishes.' },
      ],
    },
    {
      id: 'find_tally', trigger: 'search', when: { city: 'jiangxia', owner: { jiangxia: 'player' } },
      actions: [{ do: 'item', item: 'tigertally' }, { do: 'toast', text: 'Treasure found in Huang Zu\'s house: the Tiger Tally. He left without it.' }],
    },
    {
      id: 'find_armour', trigger: 'search', when: { city: 'fancheng', owner: { fancheng: 'player' } },
      actions: [{ do: 'item', item: 'goldenarmor' }, { do: 'toast', text: 'Treasure found under a cart of turnips: a suit of golden scale armour.' }],
    },

    // ───────── Night Talks ─────────
    {
      id: 'night_sons', trigger: 'week', when: { weekGte: 3, flag: 'road_over', notFlag: 'banner_over' },
      actions: [
        { do: 'nighttalk', city: 'changsha', pair: ['sunjian', 'sunce'], title: 'Seventeen Pirates', effects: [{ loyalty: ['sunce', 5] }], lines: [
          ['narrator', 'Late. Father and son are splicing the same rope from opposite ends.'],
          ['sunce', 'Tell me about the pirates again.'],
          ['sunjian', 'I was seventeen. They were sharing out the loot. I ran up and down in the reeds, waving orders to men who were not there.'],
          ['sunce', 'And they ran.'],
          ['sunjian', 'They ran. I have been waving at men who are not there ever since. The trick is to turn round one day and find that they are.'],
        ] },
      ],
    },
    {
      id: 'night_boats', trigger: 'week', when: { weekGte: 6, flag: 'road_over', notFlag: 'banner_over' },
      actions: [
        { do: 'nighttalk', city: 'jiangxia', pair: ['huanggai', 'handang'], title: 'What the River Keeps', effects: [{ bond: ['huanggai', 'handang', 'friend'] }], lines: [
          ['narrator', 'The mouth of the Han at night. Han Dang and Huang Gai are leaning over the side of a boat, fishing for arrows with a hook.'],
          ['handang', 'I am from Liaoxi. I had never seen a boat until I was thirty.'],
          ['huanggai', 'I saw you see one. You asked where its legs were.'],
          ['handang', 'Our lord laughed so hard that he fell in, in full armour. He came up still laughing.'],
          ['huanggai', 'Thirty-seven years old, and still the first man in. One of these days... Pass me the hook.'],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 21, notFlag: 'siege_on' },
      actions: [{ do: 'dialogue', lines: [['chengpu', 'My lord, there is ice in the reeds of a morning. If we are not before Xiangyang in five weeks, we shall not be before it at all.']] }],
    },
  ],
};
