// Chronicle, Wei path, Chapter 1: "The Coalition at Hulao Gate" (190 AD).
// This is the vertical-slice chapter. Schema: see docs/TECH.md ("Scenario schema").
// Coordinates are stylised (spread out) so nine castles read clearly on the map.

import { who } from '../cast.js';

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
    // (Chen Gong speaks before the Coalition, and is not seen again until Puyang)
    { id: 'chengong', faction: null, status: 'reserve', city: 'chenliu', lv: 6 },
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
      { type: 'deadline', week: 26, text: 'Winter comes. The lords of the Coalition quarrel and go home, and Dong Zhuo still holds the Emperor.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY (tools/sim-chapter.mjs, 300 runs,
  // 7 Dec 2026): Hard was won 97% of the time, mostly because Dong Zhuo's many small garrisons fall one by one.
  // Hard enemies hit harder and refill faster here: sim win about 50% (tap player) and 68% (good player).
  // (December 16, after the computer side learned to march in columns and to leave a hopeless fight alone, and a
  // wounded officer came to count for less in a quick result: refill 1.5 left Hard at 58% and 74%. Refill 2 gives
  // 53% and 68%; 300 runs each.)
  difficulty: { easy: { enemyPower: 0.75 }, normal: { enemyPower: 0.9 }, hard: { enemyPower: 1.4, enemyRecruit: 2 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "Luoyang is taken, but only ashes remain. Dong Zhuo has fled west to Chang'an with the Emperor, and the lords of the Coalition already look at one another as enemies. Standing in the ruins, Cao Cao understands: no oath will save the Han. The realm will belong to whoever is strong enough to put it back together.",
    teaser: "Four years later Cao Cao's father is murdered on the road through Xu province, and Cao Cao marches there with all his army to avenge him. Who will guard his home while he is gone? Listen to the next chapter: Flames of Puyang.",
    defeat: 'The Coalition scatters. History will remember that Dong Zhuo was cruel, and that nobody could stop him.',
  },

  tutorial: [
    { id: 'pan', text: 'Drag to look around. Pinch or scroll to zoom.', until: 'pan', delay: 1.0, timeout: 7 },
    { id: 'city', text: 'Tap <b>Chenliu</b>, your base, to see your officers.', target: 'city:chenliu', until: 'sheet:chenliu' },
    { id: 'select', text: 'Tap officers, then <b>March</b>. Officers who march together fight together.', target: '.sheet .ocard', until: 'marchmode' },
    { id: 'dest', text: 'Tap <b>Xingyang</b> to attack it.', target: 'city:xingyang', until: 'marched' },
    { id: 'time', text: 'Pause or speed up time here. Battles start when armies meet.', target: '.mh-ctl', until: 'never', timeout: 6 },
    { id: 'orders', text: 'Tap an order, then tap it again to confirm. <b>Counter</b> names the order that beats the enemy\'s.', target: '.bh-orders', until: 'order', scene: 'battle', on: 'battleStart', timeout: 14 },
    { id: 'musou', text: 'Musou is ready. Tap <b>無雙 Musou</b> to unleash your officer\'s special attack.', target: '.bh-musou', until: 'musou', scene: 'battle', on: 'musouReady' },
    { id: 'duel', text: 'A <b>duel</b>: scissors, paper, stone. Each round, pick a move.', target: '.dl-btns', until: 'never', scene: 'battle', on: 'duelStart', timeout: 8 },
    { id: 'ledger', text: 'Cities pay gold and food each week, and marching armies eat double. Tap here for the forecast.', target: '.mh-res', until: 'never', on: 'week', timeout: 8 },
    { id: 'affairs', text: 'Between battles, open <b>政 Affairs</b> to set each city\'s work and keep the granaries full.', target: '.aff', until: 'affairs', on: 'afterBattle' },
  ],

  // People who speak and do not fight here.
  npcs: [who('wangyun'), who('boshe')],

  events: [
    // Before the Coalition: the blade with seven stars on it, and the house of Lü Boshe (novel chapter 4; STORY_BIBLE §2.4: told, not
    // chosen). The player chooses what he does afterwards. `boshe_buried` is remembered at White Gate Tower.
    {
      id: 'blade', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'moon', lines: [
          'The year is 189. The Emperor of the Han is a child. A general named Dong Zhuo has marched into Luoyang, the capital, and seized him.',
          "Dong Zhuo now rules in the boy's name. He robs the city, kills anyone who complains, and sleeps in the palace with his boots on.",
          'One night the minister Wang Yun asks some old friends to a birthday dinner. It is not his birthday. He wants to talk to them in secret.',
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '王允府', en: 'Wang Yun\'s house, Luoyang' }, lines: [
          ['wangyun', 'The Han has ruled for four hundred years, and Dong Zhuo is killing it before our eyes! Forgive me. I dare not weep anywhere else.', { mood: 'grief' }],
          ['narrator', 'The old ministers all weep with him. At the end of the table a young officer laughs. He is Cao Cao, and his friends call him Mengde.'],
          ['caocao', 'If you all weep until morning, and then weep until night, will Dong Zhuo die of it?', { mood: 'wry' }],
          ['wangyun', "Your family has eaten the Han's rice for generations, Mengde! The Han is dying, and you laugh?", { mood: 'angry' }],
          ['caocao', 'I laugh because so many great men have no plan. Dong Zhuo trusts me now. Lend me your seven-star blade, and I will kill him with it.'],
          ['narrator', 'Wang Yun brings the blade himself. It is so sharp that it cuts through an iron lamp-stand as if it were a radish.'],
        ] },
        { do: 'dialogue', scene: 'gate', where: { zh: '相府', en: 'The Chancellor\'s house' }, lines: [
          ['narrator', "The next day Cao Cao visits Dong Zhuo, with the blade under his coat. Dong Zhuo's champion Lu Bu, his adopted son, is standing guard."],
          ['dongzhuo', 'You are late, Mengde.'],
          ['caocao', 'My horse is thin, Chancellor. He does what he can.'],
          ['dongzhuo', 'Hah! You call that a horse? Lu Bu, my son! Go and pick Mengde a good one from my stables!'],
          ['narrator', 'Lu Bu goes out, and the two of them are alone. Dong Zhuo is a heavy man, and soon tired. He lies down with his face to the wall.'],
          ['narrator', 'Cao Cao draws the blade. But there is a mirror on the wall, and Dong Zhuo sees it flash.'],
          ['dongzhuo', 'Mengde! What are you doing behind my back?', { mood: 'angry' }],
          ['narrator', 'Outside, Lu Bu is already back with the horse. Cao Cao drops to his knees, and holds out the blade in both hands.'],
          ['caocao', 'I have come by a precious blade, Chancellor. I wished to make you a gift of it.'],
          ['dongzhuo', 'Hah! Look at the edge on it! A fine gift. Where is the sheath?'],
          ['caocao', 'On my saddle, Chancellor. I will go and get it. ...And may I try the new horse, while I am there?'],
          ['narrator', 'He rides once round the courtyard, then out of the city gate, and he does not stop for a hundred li.'],
          ['liru', "He came here to kill you, Chancellor! Who draws a gift behind a man's back, and then runs? Put his picture on every gate in the land!"],
        ] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '中牟縣', en: 'The jail at Zhongmu' }, lines: [
          ['narrator', 'His picture hangs on every town gate, with a price on it. At Zhongmu he is caught, and brought before the magistrate, Chen Gong.'],
          ['chengong', 'You told my guards that you are a cloth merchant. You have no cloth with you.'],
          ['caocao', 'I sold it.', { mood: 'wry' }],
          ['chengong', 'I have seen you in Luoyang. You are Cao Cao. They say that the Chancellor was good to you. Why did you try to kill him?'],
          ['caocao', 'How can a sparrow know what a swan is thinking? You have caught me. Hand me over, and collect your reward.'],
          ['chengong', 'Do not take me for a sparrow. I too have looked for a lord worth serving. If I let you go, where will you go?', { mood: 'grave' }],
          ['caocao', 'Home. I will write to every lord in the land, and come back here with all their armies, and pull Dong Zhuo down.'],
          ['narrator', 'Chen Gong unties him. Then he lays his seal of office on the table, gives up his post, and goes with Cao Cao.'],
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '呂伯奢家', en: 'Lü Boshe\'s house' }, lines: [
          ['narrator', 'On the third night they stop with Lü Boshe, who is like an uncle to Cao Cao. The old man rides out to buy better wine for his guests.'],
          ['narrator', 'While he is gone, they hear knives being sharpened behind the house. A voice says: "Tie him up first, and then kill him."'],
          ['caocao', 'The old man has gone to fetch the soldiers! If we do not strike first, we are dead.', { mood: 'angry' }],
          ['narrator', 'They kill all eight people in the house. Then, in the kitchen, they find a pig, tied up and ready for the knife.'],
          ['chengong', 'Mengde. They were making us dinner.', { mood: 'grief' }],
          ['narrator', 'They ride away at once. A little way down the road they meet the old man coming home, with two jars of wine and some fruit.'],
          ['boshe', 'Going already? But I told them to kill the pig! Come back, nephew. One night! What harm could it do?'],
          ['caocao', 'A hunted man should not stay long in one place, Uncle. ...Who is that, behind you?'],
          ['narrator', 'The old man turns round to look, and Cao Cao cuts him down.'],
          ['chengong', 'In the house we made a terrible mistake. But this old man had done nothing, and you knew it! Why?', { mood: 'grief' }],
          ['caocao', 'He would have gone home and found his family dead. He would have brought half the county after us.'],
          ['chengong', 'You knew that he was innocent, and still you killed him. There is no greater wrong than that.', { mood: 'grave' }],
          ['caocao', 'Better that I wrong the world, than let the world wrong me.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'boshe_road', kind: 'reaction', scene: 'moon',
          prompt: 'The old man is lying in the road, and the wine is running into the ditch. What does Cao Cao do now?',
          options: [
            { label: 'Ride on', zh: '走', history: true, counsel: ['caocao', 'By daylight there will be soldiers on this road. We cannot help him now, and we must not be caught beside him.'],
              effects: [{ flag: 'boshe_left' }, { rep: { dread: 3 } }, { annal: 'On the road from Luoyang, Cao Cao killed Lü Boshe, who had gone out to buy him wine. He did not look back.' }] },
            { label: 'Turn back and bury them', zh: '葬', counsel: ['chengong', 'There are nine dead, and two of us with one spade. It will bring nobody back. But dig, Mengde. I want to see whether you can.'],
              effects: [{ flag: 'boshe_dug' }, { remember: 'boshe_buried' }, { rep: { virtue: 2 } }, { annal: 'Cao Cao killed Lü Boshe, who had gone out to buy him wine. Then he went back, and dug nine graves by lantern light.' }],
              actions: [{ do: 'dialogue', scene: 'moon', where: { zh: '呂伯奢家', en: 'Lü Boshe\'s house' }, lines: [
                ['narrator', 'They dig until the moon goes down, and neither of them says a word. Before they leave, Chen Gong lets the pig go.'],
                ['caocao', 'What I said on the road, I meant. But he was kind to me, and I killed him. ...Give me the spade. You are too slow.', { mood: 'grave' }],
              ] }] },
          ] },
        { do: 'dialogue', scene: 'nightcamp', where: { zh: '客店', en: 'An inn on the Chenliu road' }, lines: [
          ['narrator', 'That night they stop at an inn. Cao Cao lies down to sleep, and Chen Gong stands over him for a long time with a drawn sword.'],
          ['chengong', 'I gave up my post to follow a good man, and he is a wolf. ...But if I kill him, who will rise against Dong Zhuo?', { mood: 'grave' }],
          ['narrator', 'By morning Chen Gong has gone. He has paid for the room, and left no word.'],
          ['caocao', 'I was awake. He held a sword over me, and he let me live. One day he will be sorry for that. ...Perhaps I shall be, too.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'The year is 190. Cao Cao is safe at home in Chenliu. He sells all that his family owns, raises an army, and writes a letter.',
          "It is written in the Emperor's name, though the Emperor has never seen it. It calls every lord in the land to war against Dong Zhuo.",
          'Eighteen lords answer, and gather with their armies at Suanzao, under one banner. They call themselves the Coalition.',
        ] },
        { do: 'camera', city: 'suanzao', distance: 40 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['narrator', 'They choose Yuan Shao to lead them, because no family in the land is grander than his. He swears the oath for them all.'],
          ['yuanshao', 'By the blood of this oath, we will cast down Dong Zhuo, and set the Emperor free!'],
          ['caocao', 'Fine words, Benchu. But an oath does not open a gate. Who rides first?'],
          ['yuanshao', 'It was you who called us here, Mengde, so you shall lead the vanguard. Sun Jian of Changsha will attack from Luyang, in the south.'],
          ['xiahoudun', 'We were saddled before dawn, my lord, and even the horses are tired of waiting. Which road do we take?'],
          ['caocao', 'The straight one. We take Xingyang, then break the gates at Sishui and Hulao, and we drink in Luoyang before winter!'],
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
          ['xurong', 'So Cao Cao comes by the Xingyang road? Then he will never leave it. Men, out of the city, and hide in the reeds!'],
        ] },
        { do: 'march', officer: 'xurong', dest: 'chenliu', must: true }, // (must: an ambush is a small force on a large one, and it is sprung whatever the numbers)
        { do: 'toast', text: 'Xu Rong sallies out of Xingyang to ambush your column!' },
      ],
    },
    {
      id: 'xurong_ambush_battle', trigger: 'battle_start', when: { kind: 'field', officer: 'xurong', player: true },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'Dusk on the Xingyang road. Arrows hiss out of the reeds on both sides. It is an ambush!'],
          ['caocao', 'Steady! Form up, and turn to face them! Xu Rong expects us to run. Let him learn what it costs to be wrong.'],
        ] },
        { do: 'battle', time: 'dusk' },
      ],
    },
    {
      id: 'sun_attacks', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'dialogue', place: 'luyang', lines: [
          ['narrator', 'In the south Sun Jian, whom men call the Tiger of Jiangdong, is ready to attack. His ally Yuan Shu has promised to send him food.'],
          ['sunjian', 'I will not sit here while Cao Cao does all the fighting. Forward, to Sishui Gate!'],
          ['huanggai', 'The men are hungry, my lord. Yuan Shu has still not sent us one sack of rice.'],
          ['sunjian', 'Then we will take the gate from Hua Xiong, and eat his rice.'],
        ] },
        { do: 'march', officer: 'sunjian', dest: 'sishui' },
      ],
    },
    {
      id: 'sun_repelled', trigger: 'ai_battle', when: { att: 'sunjian', city: 'sishui', notFlag: 'sun_repelled', status: { huaxiong: 'active' } },
      actions: [
        { do: 'battle', winner: 1, fate: 'fled' },
        { do: 'flag', set: 'sun_repelled' },
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', "Yuan Shu never sent the rice. Sun Jian's hungry men attack Sishui Gate, and Hua Xiong drives them back."],
          ['huaxiong', 'Ha! Is this the famous Tiger? Run home to Changsha, kitten!', { pose: 'taunt' }],
          ['sunjian', 'Zu Mao put on my red scarf, so that they would chase him and not me. He has not come back. You will pay for him, Hua Xiong.', { pose: 'loss' }],
        ] },
      ],
    },
    { // (Guan Yu was there first: the man on the wall is not Hua Xiong, whose head is in Yuan Shao's tent)
      id: 'sun_starved', trigger: 'ai_battle', when: { att: 'sunjian', city: 'sishui', notFlag: 'sun_repelled', status: { huaxiong: 'dead' } },
      actions: [
        { do: 'battle', winner: 1, fate: 'fled' },
        { do: 'flag', set: 'sun_repelled' },
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', "Hua Xiong is dead, but the gate still stands. Sun Jian's men have had no food from Yuan Shu, and the garrison drives them back."],
          ['sunjian', 'My men have boiled their belts for soup, and Yuan Shu still writes that the food is on its way. I will not forget what he did.', { pose: 'loss' }],
        ] },
      ],
    },
    {
      id: 'wine_challenge', trigger: 'battle_start', once: false, when: { city: 'sishui', def: 'huaxiong', notFlag: 'wine' },
      actions: [
        { do: 'dialogue', place: 'sishui', lines: [
          ['narrator', 'Before Sishui Gate, Hua Xiong rides out alone and cuts down two Coalition champions.'],
          ['huaxiong', 'Yu She! Pan Feng! Their heads are hanging from my saddle. Who is next?'],
          ['yuanshao', 'Two champions dead within the hour! If only my own best men, Yan Liang and Wen Chou, were here!'],
          ['guanyu', "I am Guan Yu, a mounted archer who serves Liu Bei. Let me go. I will bring you Hua Xiong's head, and lay it before this tent."],
          ['yuanshao', 'A common archer? Do you think that we have no generals left?'],
          ['caocao', 'Look at him, Benchu. That is no common soldier. Pour him a cup of warm wine.'],
          ['guanyu', 'Keep it warm for me. I will be back to drink it.'],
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
          ['caocao', 'Magnificent! Eighteen lords could not do what one of your archers has done, Liu Bei. Where did you find him?'],
          ['liubei', 'He is my sworn brother, Lord Cao, and so is Zhang Fei. We three have sworn to serve the Han. Let us fight under your banner.'],
          ['zhangfei', 'Ha! Leave the next one for me, brother!'],
        ] },
        { do: 'toast', text: 'Liu Bei, Guan Yu and Zhang Fei join you at Chenliu!' },
      ],
    },
    {
      id: 'wine_lost', trigger: 'battle_end', once: false, when: { city: 'sishui', winner: 'huaxiong', notFlag: 'wine', player: true },
      actions: [
        { do: 'dialogue', lines: [
          ['huaxiong', 'Another champion for my saddle! Is there nobody left out there who can fight?'],
          ['caocao', 'He won, but he had to stop twice for breath. I counted. Hua Xiong is tiring. Rest the men, and we will try the gate again.'],
        ] },
      ],
    },
    {
      id: 'lubu_warning', trigger: 'battle_start', when: { city: 'hulao', def: 'lubu', notFlag: 'wine' },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['lubu', 'I am Lu Bu! Eighteen lords, and does not one of you dare to come out and fight me? Then I will come to you!'],
          ['caocao', 'One man on a red horse, and eighteen lords dare not look him in the face. No single hero can stop him. I must find several.'],
        ] },
      ],
    },
    {
      id: 'three_heroes', trigger: 'battle_start', once: false, when: { city: 'hulao', def: 'lubu', flag: 'wine', notFlag: 'lubu_beaten' },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', 'At Hulao Gate, Lu Bu rides out on his red horse, Red Hare, and one champion of the Coalition after another falls before him.'],
          ['lubu', 'Is there no man among your eighteen lords who can stand before Lu Bu?'],
          ['zhangfei', 'Lu Bu! You have called three men father, and killed one of them for a horse! I am Zhang Fei of Yan, and I have come for you!'],
          ['guanyu', 'Brother, you will not face him alone. I am coming too.'],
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
          ['lubu', 'Three of you against one! There is no honour in this. Red Hare, away!'],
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
        { do: 'tutorial', step: 'captives', text: 'Captives can be persuaded to join you: open <b>政</b> → <b>Captives</b>.', target: '.aff' },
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
          ['narrator', 'It is night in the camp of the Coalition. Cao Cao is thinking of Guan Yu, who killed Hua Xiong, and he has not touched his wine.'],
          ['xiahoudun', 'You are still looking at that cup, my lord.'],
          ['caocao', 'His wine was still warm when he came back. And Yuan Shu had wanted him thrown out, because he was only an archer!', { mood: 'wry' }],
          ['xiahoudun', 'Eighteen lords sat in that tent, and the one who rode out was an archer.'],
          ['caocao', 'Then there are still men who will fight for the Han, Yuanrang. They are only not the ones who wear the seals of office.'],
        ] },
      ],
    },
    // After Lu Bu is driven off: plants Cao Cao's long wish for Guan Yu (Baima, Huarong).
    {
      id: 'night_caocao_guanyu', trigger: 'week', when: { flag: 'lubu_beaten' },
      actions: [
        { do: 'nighttalk', city: 'hulao', pair: ['caocao', 'guanyu'], title: 'A Faster Horse', effects: [{ loyalty: ['guanyu', 5] }], lines: [
          ['narrator', 'It is night on the wall of Hulao Gate. Guan Yu is cleaning his blade. Cao Cao comes up with two cups of wine.'],
          ['caocao', 'Lu Bu rode a horse called Red Hare. They say it runs a thousand li in a day.'],
          ['guanyu', 'A horse is a horse, Lord Cao. It goes where the rider points it.'],
          ['caocao', 'And if I gave a horse like that to a better man, where would he point it?'],
          ['guanyu', 'Toward my brother Liu Bei, wherever he is.'],
          ['caocao', 'Hm. Then my gift would only help you to leave me sooner. ...Drink with me all the same, Guan Yu.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'luoyang_burns', trigger: 'capture', when: { city: 'hulao', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['liru', "Hulao is lost, Chancellor, and the Coalition will be here in days. Move the court to Chang'an, and burn what we cannot carry away."],
          ['dongzhuo', 'Then let it burn! Let the Coalition have the ashes!'],
          ['narrator', 'Flames rise over Luoyang. The capital of the Han begins to burn, its palaces and its houses together.'],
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
          ['narrator', 'Smoke chokes the streets of Luoyang. One rider blocks the road to the palace. It is Lu Bu.'],
          ['lubu', "Dong Zhuo has run away to Chang'an, and left me to guard a burning city. So be it. Come, and die in the fire!"],
          ['caocao', "Lu Bu is covering the tyrant's flight. Break him, and the capital is ours."],
        ] },
        { do: 'battle', time: 'dusk', titleZh: '洛陽大火', title: 'Luoyang in Flames' },
      ],
    },
    {
      id: 'north_ford', trigger: 'march', when: { player: true, through: 'mengjin', owner: { mengjin: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'mengjin', lines: [
          ['guosi', 'Riders on the north road! Bar the ford! Nobody crosses to Luoyang while Guo Si lives!'],
        ] },
        { do: 'toast', text: 'The river crossing to Luoyang is barricaded while Dong Zhuo holds Hulao Gate. Break Hulao to open it.' },
      ],
    },
    {
      id: 'granary_taken', trigger: 'capture', when: { city: 'aocang', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'aocang', lines: [
          ['caocao', "The Ao Granary is ours. This is the grain that fed Dong Zhuo's men at the gates."],
          ['xiahoudun', 'Then let them go hungry, my lord, and watch us eat.'],
        ] },
      ],
    },
    {
      id: 'yingchuan_claimed', trigger: 'capture', when: { city: 'yingchuan', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'yingchuan', lines: [
          ['narrator', 'Yingchuan opens its gates without a fight. No town between the rivers has richer markets, or more learned men.'],
        ] },
        { do: 'toast', text: 'Yingchuan pays gold every week. Search it: a man of rare talent is said to live here.' },
      ],
    },
    {
      id: 'behind_hulao', trigger: 'capture', when: { city: 'yanshi', to: 'player', owner: { hulao: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['gaoshun', 'Yanshi is lost, General. The enemy is behind us now, and no more grain can reach us from Luoyang.'],
          ['lubu', 'No grain? Then they had better attack me soon, while I am only angry. I shall be worse when I am hungry!'],
        ] },
      ],
    },
    {
      id: 'find_mengde', trigger: 'search', when: { city: 'xingyang', owner: { xingyang: 'player' } },
      actions: [
        { do: 'item', item: 'mengde' },
        { do: 'dialogue', lines: [['caocao', "These are my own notes on Sun Tzu's Art of War! I never thought to see them again. (Treasure: Mengde New Book)"]] },
      ],
    },
    {
      id: 'find_wine', trigger: 'search', when: { city: 'sishui', owner: { sishui: 'player' } },
      actions: [{ do: 'item', item: 'wineofvalor' }, { do: 'toast', text: 'Treasure found in Hua Xiong\'s stores: Wine of Valour!' }],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 22 },
      actions: [{ do: 'dialogue', lines: [['xiahoudun', 'The other lords drink all day at Suanzao, my lord, and ask when they can go home. Four more weeks, and there will be no Coalition.']] }],
    },
    {
      id: 'victory', trigger: 'capture', when: { city: 'luoyang', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'luoyang', lines: [
          ['narrator', 'The Coalition marches into Luoyang. Nothing is left of the palaces of the Han but smoke and ash.'],
          ['caocao', 'We came to save the capital, and we are too late. Dong Zhuo has fled west, and taken the Emperor with him.'],
          ['xiahoudun', 'Then what are we standing here for? After him! If the other lords want to sit and drink, let them.'],
          ['caocao', 'We will go after him. But remember this day, Yuanrang. The lords who swore that oath never meant to keep it.'],
          ['narrator', 'In a palace well, a soldier finds a square of jade wrapped in silk. It is the Imperial Seal, by which emperors have always ruled.'],
        ] },
        { do: 'item', item: 'imperialseal' },
      ],
    },
  ],
}
