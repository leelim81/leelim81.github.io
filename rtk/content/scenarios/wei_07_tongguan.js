// Chronicle, Wei path, Chapter 7: "Tong Pass" (211 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.7 and the beats of docs/WEI_PLAN.md §3.3, with these
// changes, made so the chapter plays well:
//  - Coordinates are stylised so that every city stands clear of the Wei, the Yellow River and the Qinling ridge.
//    Tong Pass sits in the gap between the river bend and the mountains; Puban is north of the Yellow River, Wei
//    Mouth west of it and north of the Wei; Weinan and Chang'an lie in the strip of plain south of the Wei.
//  - Lantian (on the ridge) is left out. Han Sui's second camp is Gaoling, north of the Wei, which gives a second road
//    to Chang'an. Anding, in the far west, is Ma Chao's road home: it is never Cao Cao's to take (lock `never`), so
//    Ma Chao always has somewhere to run to, as he did.
//  - Ma Chao and Han Sui are two sides, allies when the chapter opens. Tong Pass is fed from Chang'an through Han
//    Sui's camp at Weinan: when the two fall out, the pass is cut off and its garrison thins by the supply rule.
//  - The pass cannot be forced from the east: the road up to it is Ma Chao's alone (lock `never`), until Cao Cao holds
//    both ends. Ma Chao rides down it against Hongnong, but only until there is an army behind him: while Cao Cao
//    holds Wei Mouth (flag `behind_pass`, road option `until`) no rider of the west goes east of the pass.
//  - The ford at Puban opens when Xu Huang asks for it (lock `puban_open`). Wei Mouth is a foothold and no more while
//    the two lords of the west stand together: their horse holds the plain, and the roads on from it (to the back of
//    the pass, to Weinan, to Gaoling) open when the alliance breaks (lock `alliance_broken`), or in week 17. Until
//    then the chapter is the defence of a sandbank, and the war is fought with a talk and a letter.
//  - The frost comes in week 8 (late autumn: "the frost came early that year"), and the ice melts in spring, week 25.
//  - Jia Xu's plan is three choices, each mild or strong. How many are pushed decides how the alliance ends:
//    none, the camps part and Han Sui stands aside until Ma Chao is beaten once more (or the pass falls); one or two
//    (the novel pushes only the last), Ma Chao draws on Han Sui, who comes over with his whole camp, and Ma Chao
//    storms it in a rage; all three, the forgery is seen through, Han Sui comes over alone, and his captains ride
//    to Ma Chao with what is left of their men (they gather at Gaoling; the camp at Weinan is left empty).
//  - Ma Chao, Pang De and Ma Dai are `elusive`: the story needs them free in later chapters.
//  - Cao Chun died in 210 and is not here. Wang Yi, who knows the fords, is found by a search at Puban.

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const LIANG = { armor: '#2f7f78', trim: '#d0d4d8', cloth: '#1a4a46', plume: '#9fe0d8' };
const HAN = { armor: '#5a7a4a', trim: '#d8c890', cloth: '#2e3e26', plume: '#b8d0a0' };
// "The one in the red robe is Cao Cao!"
const ROBE_RED = '#b3261c';

// 1. The red robe: Ma Chao comes down from the pass and breaks the line.
const ROBE_FIGHT = { do: 'fight', att: 'machao', def: 'caocao', road: ['tongguan', 'hongnong'], sup: { machao: ['pangde', 'chengyi'], caocao: ['caohong', 'xuchu', 'xiahouyuan'] } };
// 2. The bare-chested duel: Xu Chu and Ma Chao between the armies.
const DUEL_FIGHT = { do: 'fight', att: 'xuchu', def: 'machao', road: ['weikou', 'weinan'] };

// Second winds (battle.js bossWatch).
const SPLENDID = { at: 0.5, heal: 0.2, atk: 1.3, def: 1.15, secs: 25, zh: '錦馬超', en: 'MA CHAO THE SPLENDID', line: 'My father lies in the ground at Xuchang. I will not lie down before the man who put him there!' };
const WHITE_HORSE = { at: 0.45, heal: 0.15, atk: 1.2, def: 1.2, secs: 20, zh: '白馬將軍', en: 'THE WHITE HORSE GENERAL', line: 'My bones have been broken before. Come and see what it changed.' };

// The two walls that decide the chapter (the champions of the west have their second wind behind these only).
const GATES = [{ city: 'tongguan' }, { city: 'changan' }];
// Cao Cao is west of the pass: he holds Wei Mouth behind it, or the pass itself.
const WEST = [{ owner: { weikou: 'player' } }, { owner: { tongguan: 'player' } }];
// Jia Xu's three steps: option 0 is the mild way, option 1 the strong. HEAT counts the strong ones.
const HEAT3 = { choice: { parley: 1, letter: 1, doubt: 1 } };
const HEAT0 = { choice: { parley: 0, letter: 0, doubt: 0 } };
const HEAT12 = [
  { choice: { parley: 1, letter: 0, doubt: 0 } }, { choice: { parley: 0, letter: 1, doubt: 0 } }, { choice: { parley: 0, letter: 0, doubt: 1 } },
  { choice: { parley: 1, letter: 1, doubt: 0 } }, { choice: { parley: 1, letter: 0, doubt: 1 } }, { choice: { parley: 0, letter: 1, doubt: 1 } },
];
// The week after the third step, while Han Sui still leads his own camp.
const BREAK = { since: { doubt_done: 1 }, serves: { hansui: 'hansui' } };
// When the roads on from Wei Mouth open, the pass can be reached from behind, where its great wall does not face.
const PASS_BEHIND = [
  { do: 'flag', set: 'alliance_broken' },
  { do: 'fort', city: 'tongguan', value: 2 },
];
const PASS_TOAST = { do: 'toast', text: 'The road to the back of Tong Pass is open. Its great wall faces east: from behind, the pass has walls ★★.' };

export default {
  id: 'wei_07_tongguan',
  path: 'wei',
  chapter: 7,
  title: 'Tong Pass',
  zh: '潼關之戰',
  year: 211,
  season: 'Autumn', // week 1 is the first week of autumn; the frost comes in week 8, the thaw in week 25
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 59.
  act: { n: 4, zh: '三分天下', en: 'Three Thrones' },
  couplet: { zh: '許褚裸衣鬥馬超　曹操抹書間韓遂', en: 'Xu Chu strips to fight Ma Chao. Cao Cao blots a letter to part Han Sui from him.' },
  blurb: 'The west has risen to avenge Ma Teng, and its riders cannot be beaten in the open. Go round the pass, wall a camp with ice, and win by setting the enemy against himself.',
  region: { lon: [107.2, 112.8], lat: [33.6, 35.6] },
  camera: { city: 'hongnong', distance: 70 },
  resources: { gold: 320, food: 620 },
  castleScale: 0.8,
  ending: { victory: { zh: '長安', city: 'changan' }, defeat: { zh: '割鬚', city: 'tongguan' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'luoyang', ai: 'player' },
    // Ma Chao leads the raids himself (`rulerRides`): he will not sit behind a wall.
    mateng: { id: 'mateng', name: 'Ma Chao', title: "Ma Chao's Xiliang", zh: '馬', ruler: 'machao', color: '#3aa89c', color2: '#9fe0d8', major: true, capital: 'changan', ai: 'aggressive', aggression: 0.5, graceWeeks: 6, maxPlans: 1, maxAttackers: 2, rulerRides: true },
    // Han Sui is older and more careful; he rides only when he is sure.
    hansui: { id: 'hansui', name: 'Han Sui', title: "Han Sui's Xiliang", zh: '韓', ruler: 'hansui', color: '#6a8a5a', color2: '#b8d0a0', major: true, capital: 'weinan', ai: 'aggressive', aggression: 0.25, graceWeeks: 9, maxPlans: 1, maxAttackers: 1 },
  },
  relations: [['mateng', 'hansui', 'ally']],

  cities: [
    // Cao Cao's ground: Luoyang behind him, Hongnong before the pass
    { id: 'luoyang', name: 'Luoyang', zh: '洛陽', lon: 112.2, lat: 34.55, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 3 },
    { id: 'hongnong', name: 'Hongnong', zh: '弘農', lon: 111.1, lat: 34.4, size: 2, kind: 'city', role: 'barracks', owner: 'wei', fort: 2 },
    // the pass, in the gap between the river bend and the mountains
    { id: 'tongguan', name: 'Tong Pass', zh: '潼關', lon: 110.3, lat: 34.25, size: 2, kind: 'gate', role: 'gate', owner: 'mateng', fort: 4 },
    // the way round: the ford north of the river, and the sandbanks where the Wei runs into it
    { id: 'puban', name: 'Puban Ford', zh: '蒲阪津', lon: 110.9, lat: 35.15, size: 1, kind: 'camp', role: 'ford', owner: null, fort: 0 },
    { id: 'weikou', name: 'Wei Mouth', zh: '渭口', lon: 109.8, lat: 35.0, size: 1, kind: 'camp', role: 'camp', owner: 'mateng', fort: 0 },
    // the camps of the west, and the old capital behind them
    { id: 'weinan', name: 'Weinan', zh: '渭南', lon: 109.45, lat: 34.2, size: 2, kind: 'camp', role: 'granary', owner: 'hansui', fort: 1, farm: 3 },
    { id: 'gaoling', name: 'Gaoling', zh: '高陵', lon: 108.95, lat: 35.0, size: 1, kind: 'city', role: 'city', owner: 'hansui', fort: 1 },
    { id: 'changan', name: "Chang'an", zh: '長安', lon: 108.6, lat: 34.15, size: 3, kind: 'city', role: 'metro', owner: 'mateng', fort: 3 },
    // the road home to Liang: Ma Chao's, always
    { id: 'anding', name: 'Anding', zh: '安定', lon: 107.7, lat: 34.95, size: 1, kind: 'gate', role: 'gate', owner: 'mateng', fort: 3 },
  ],
  // Locked roads are shut to Cao Cao and open to the side named in `by` (and to a side that holds both ends). The
  // pass is never forced from the east, and Ma Chao stops riding down it while an army stands behind him (`until`);
  // the ford road opens when Xu Huang asks for it; the plain beyond Wei Mouth when the alliance of the west breaks;
  // the road to Liang never.
  roads: [
    ['luoyang', 'hongnong'],
    ['hongnong', 'tongguan', { lock: 'never', by: 'mateng', until: 'behind_pass' }],
    ['hongnong', 'puban', { lock: 'puban_open' }], ['puban', 'weikou', { lock: 'puban_open' }],
    ['tongguan', 'weikou', { lock: 'alliance_broken', by: 'mateng' }], ['tongguan', 'weinan'],
    ['weikou', 'weinan', { lock: 'alliance_broken', by: 'hansui' }], ['weikou', 'gaoling', { lock: 'alliance_broken', by: 'hansui' }],
    ['weinan', 'changan'], ['gaoling', 'changan'],
    ['changan', 'anding', { lock: 'never', by: 'mateng' }],
  ],

  // Dialogue-only speakers.
  npcs: [
    { id: 'caozhi', name: 'Cao Zhi', zh: '曹植', faction: 'wei', look: { body: 'slim', skin: '#ecc8a4', ...WEI, armor: '#3a4a6a', helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'caoang', name: 'Cao Ang', zh: '曹昂', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: false } },
    { id: 'louzibo', name: 'Lou Zibo', zh: '婁子伯', faction: 'wei', look: { body: 'old', skin: '#e3b48c', armor: '#6a6a5a', trim: '#b8b090', cloth: '#4a4a3e', plume: '#dddddd', helm: 'hood', hair: '#c8c8c0', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: false } },
    { id: 'dingfei', name: 'Ding Fei', zh: '丁斐', faction: 'wei', look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false } },
    { id: 'yangfu', name: 'Yang Fu', zh: '楊阜', faction: 'wei', look: { body: 'slim', skin: '#e3b48c', armor: '#5a5a6a', trim: '#c8b88a', cloth: '#3a3a4a', plume: '#dddddd', helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4).
  onMemory: {
    ang_lives: { line: ['caoang', 'Father, Ma Chao is my age, and he has lost his father to our house. Let one of us remember that when the fighting is over.'] },
    boshe_regret: { line: ['caocao', 'At White Gate I said aloud that Lü Boshe was a wrong. Ma Teng\'s name will be asked of me next. I had better know my answer.'] },
    xiu_door_open: { line: ['jiaxu', 'You kept my letter at the Yu river, my lord, when you had every reason to burn it. I have tried since to be worth the paper.'] },
    huarong_debt: { line: ['xuchu', 'Mmh. Guan Yu let us pass at Huarong, my lord. These men of the west will not. Good. I am tired of owing.'] },
    huarong_blood: { line: ['zhanghe', 'We cut our way out of Huarong with nothing, my lord. This time we have grain, and horses, and the choice of ground.'] },
  },

  officers: [
    { id: 'caopi', faction: null, status: 'reserve', city: 'hongnong', lv: 6 }, // (speaks in the prologue only)
    // Hongnong: the army before the pass
    { id: 'caocao', faction: 'wei', city: 'hongnong', lv: 21, items: ['yitian'] },
    { id: 'xuchu', faction: 'wei', city: 'hongnong', lv: 19 },
    { id: 'xiahouyuan', faction: 'wei', city: 'hongnong', lv: 20 },
    { id: 'xuhuang', faction: 'wei', city: 'hongnong', lv: 20 },
    { id: 'caoren', faction: 'wei', city: 'hongnong', lv: 20 },
    { id: 'zhanghe', faction: 'wei', city: 'hongnong', lv: 19 },
    { id: 'caohong', faction: 'wei', city: 'hongnong', lv: 18, name: 'Cao Hong', zh: '曹洪', war: 78, lead: 72, int: 42, troops: ['cavalry', 'shield'], special: { name: 'Loyal Steed', zh: '獻馬救主', kind: 'stampede', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: false }, quote: 'The realm can do without Cao Hong, but not without you, my lord!' },
    { id: 'jiaxu', faction: 'wei', city: 'hongnong', lv: 18, quote: 'Part them. That is all.' },
    // Only if chapter 3 remembers him alive (`dianwei_lives`, event `dianwei_rides`).
    { id: 'dianwei', faction: null, status: 'reserve', city: 'hongnong', lv: 20 },

    // Ma Chao's Xiliang: the pass, the outpost on the sandbanks, the old capital. None of the three is ever taken.
    { id: 'machao', faction: 'mateng', city: 'tongguan', lv: 23, elusive: true, quote: 'My father went to the capital as a guest. I have come for the host.' },
    { id: 'pangde', faction: 'mateng', city: 'tongguan', lv: 20, elusive: true, look: { horse: '#f0ece4' }, special: { name: 'White Horse Charge', zh: '白馬突陣', kind: 'sweep', power: 1.15 }, quote: 'I follow the house of Ma. Ask me again when there is no house.' },
    { id: 'chengyi', faction: 'mateng', city: 'tongguan', lv: 15, hold: true, name: 'Cheng Yi', zh: '成宜', war: 72, lead: 68, int: 40, troops: ['cavalry', 'sword'], special: { name: 'Guanzhong Charge', zh: '關中突騎', kind: 'stampede', power: 0.95 }, look: { body: 'male', skin: '#d9a77f', ...LIANG, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'sword', mount: 'horse', horse: '#5a4030', cape: false }, quote: 'Ten lords rode east together. I mean to be one of those who rides home.' },
    { id: 'liangxing', faction: 'mateng', city: 'weikou', lv: 16, hold: true, name: 'Liang Xing', zh: '梁興', war: 74, lead: 70, int: 46, troops: ['cavalry', 'spear'], special: { name: 'Raid on the Sandbank', zh: '沙岸夜襲', kind: 'pierce', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...LIANG, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Five thousand riders and a dark night. A river bank needs nothing more.' },
    { id: 'madai', faction: 'mateng', city: 'changan', lv: 17, hold: true, elusive: true },

    // Han Sui's Xiliang: the great camp at Weinan, and Gaoling north of the Wei
    { id: 'hansui', faction: 'hansui', city: 'weinan', lv: 18, hold: true, quote: 'Forty years on the frontier. I have outlived every man who was sure of himself.' },
    { id: 'yanxing', faction: 'hansui', city: 'weinan', lv: 18, name: 'Yan Xing', zh: '閻行', war: 86, lead: 70, int: 58, troops: ['cavalry', 'spear'], special: { name: 'Broken Lance', zh: '折矛', kind: 'pierce', power: 1.1 }, look: { body: 'male', skin: '#e3b48c', ...HAN, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'I broke a spear on Ma Chao\'s neck once. I kept the other half.' },
    { id: 'yangqiu', faction: 'hansui', city: 'gaoling', lv: 15, hold: true, name: 'Yang Qiu', zh: '楊秋', war: 70, lead: 72, int: 60, troops: ['cavalry', 'archer'], special: { name: 'Anding Horse Archers', zh: '安定騎射', kind: 'arrows', power: 0.95 }, look: { body: 'male', skin: '#d9a77f', ...HAN, helm: 'plume', hair: '#2a2018', beard: 'goatee', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'A lord of the frontier leans with the wind that is blowing.' },

    // She has seen what Ma Chao's riders do to a town, and knows every ford on the Wei (event `find_wangyi`).
    { id: 'wangyi', faction: null, status: 'hidden', city: 'puban', lv: 16, find: 'always', quote: 'I know the fords of the Wei, and I know what his riders leave behind them.' },
  ],

  items: ['yitian'],
  treasury: [],

  // Hard: Ma Chao himself is what the chapter is measured against (see HANDOFF for the live numbers).
  difficulty: { hard: { enemyPower: 1.25 } }, // (measured: 1.3 left a good player 56% and a tap player 38%; 1.25 gives 66% and 50%)
  objectives: {
    text: 'Break the alliance of the west. Take Tong Pass and Chang\'an before the end of week 26.',
    win: [
      { type: 'capture', city: 'tongguan', text: 'Take Tong Pass' },
      { type: 'capture', city: 'changan', text: 'Take Chang\'an' },
      { type: 'flag', flag: 'west_done', text: 'Decide how the west is kept' },
    ],
    lose: [
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken by the riders of Xiliang. Ma Chao hangs a red robe from his standard, and rides east.' },
      { type: 'lose_city', city: 'luoyang', text: 'Luoyang has fallen behind the army. The riders of the west water their horses in the Luo.' },
      { type: 'deadline', week: 26, text: 'Spring comes, and the west still stands. In Hejian and in the south, men who were waiting to see begin to move.' },
    ],
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { flag: 'hansui_ours', choice: { guanzhong: 0 } }, text: 'Chang\'an is Cao Cao\'s, and Han Sui sits at his table. Ma Chao has gone west into Liang with Pang De and Ma Dai. Cao Cao turns for home, and leaves Xiahou Yuan to hold the west.' },
      { when: { flag: 'hansui_ours' }, text: 'Chang\'an is Cao Cao\'s, and Han Sui sits at his table. Ma Chao has gone west into Liang with Pang De and Ma Dai. Cao Cao winters in the west, and sees its walls mended before he turns for home.' },
      { when: { choice: { guanzhong: 0 } }, text: 'Chang\'an is Cao Cao\'s. Ma Chao has gone west into Liang with Pang De and Ma Dai, and Han Sui has gone his own way. Cao Cao turns for home, and leaves Xiahou Yuan to hold the west.' },
      'Chang\'an is Cao Cao\'s. Ma Chao has gone west into Liang with Pang De and Ma Dai, and Han Sui has gone his own way. Cao Cao winters in the west, and sees its walls mended before he turns for home.',
    ],
    defeat: 'The riders of Xiliang come down from the pass, and nothing east of it stops them. The north that Cao Cao put together in twenty years is unmade in one.',
    teaser: 'An empty box, a wall across a valley, and a letter that is not to be opened until they come. Listen to the next chapter: Eight Hundred Men.',
  },

  events: [
    // 1. Opening: Ma Teng's death is told, and then answered.
    // The winter before (novel chapter 56): the Bronze Bird Terrace, a red robe, an ode, and a dropped brush.
    {
      id: 'terrace', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'gate', lines: ['210, winter. On the river at Ye the Bronze Bird Terrace is finished. It is a hundred feet high, and Cao Cao has asked everybody.'] },
        { do: 'dialogue', scene: 'gate', where: { zh: '銅雀臺', en: 'The Bronze Bird Terrace' }, lines: [
          ['narrator', 'He has a red robe hung on a willow, a hundred paces off. Whoever hits the mark below it may put it on.'],
          ['narrator', 'Four officers hit it. Xiahou Yuan does it lying backwards. Then Xu Huang shoots through the branch, and rides under it.'],
          ['xuhuang', 'I have got it on, my lord. That seemed to be the simplest way.'],
          ['xuchu', 'Take it off.'],
          ['narrator', 'By the time that they have been pulled apart it is two robes. Cao Cao laughs, and gives every man there a bolt of brocade.'],
          ['caozhi', 'Father, I have made an ode on the terrace. You said to do it by supper, so I have done two.'],
          ['caopi', 'He had the first half ready yesterday.', { mood: 'wry' }],
          ['caocao', '"I climb with my wise father, and am glad." Hm! It is really very good, Zijian. Zihuan, where is yours?'],
          ['caopi', '...I am still looking for a word, Father.'],
        ] },
        { do: 'dialogue', scene: 'moon', where: { zh: '銅雀臺', en: 'The Bronze Bird Terrace' }, lines: [
          ['caocao', 'They say that I want the throne. If there had been no me, how many men would be calling themselves emperor by now?', { mood: 'grave' }],
          ['caocao', 'They say, then let him give up his soldiers, and go home. I should like that. I should be dead in a month, and my sons in two.', { mood: 'grave' }],
          ['narrator', 'He calls for a brush, to write a poem of his own. Someone comes up the steps with the news from the south.'],
          ['jiaxu', 'Sun Quan has married his sister to Liu Bei, my lord. And he has lent him Jing.'],
          ['narrator', 'The brush falls on the floor, and rolls under the table.'],
          ['jiaxu', 'You have sat under arrows without blinking. Why does that frighten you?'],
          ['caocao', 'He is a dragon, and all his life he has been on dry land. ...They have just given him the river.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'look', officer: 'caocao', set: { capeColor: ROBE_RED, cape: true, beard: 'long' } },
        { do: 'narrate', lines: [
          '211, autumn. Three years have passed since the fire on the river. The south is out of reach for now, and Cao Cao looks west.',
          'Ma Teng of Xiliang was called to the capital, and came with two of his sons. A plot against Cao Cao was found there, and his name was in it.',
          'He was put to death at Xuchang, and both sons with him. His eldest, Ma Chao, had stayed in the west, with the army.',
        ] },
        { do: 'dialogue', place: 'hongnong', lines: [
          ['narrator', 'Hongnong. Ma Chao and Han Sui, his father\'s sworn brother, have raised the west. A hundred thousand riders of Xiliang hold Tong Pass.'],
          ['xiahouyuan', 'They ride in white, my lord, every man. They say Ma Teng came to the capital as a guest, and that there was no plot.'],
          ['caocao', 'They say. And what do my own officers say, Miaocai, when I am out of the room?'],
          ['xiahouyuan', 'That the west would have risen sooner or later, my lord. And that it has a better reason now than it had before.'],
        ] },
        { do: 'choice', id: 'mateng', kind: 'reaction', place: 'hongnong',
          prompt: 'Ma Teng died in the capital, and the west has risen for him. What does Cao Cao say of it?',
          options: [
            { label: 'A plotter was caught', zh: '罪', history: true, counsel: ['caoren', 'He plotted and he was caught, my lord. Say so once, and let Ma Chao shout what he likes from the far side of a wall.'],
              effects: [{ flag: 'mateng_named' }, { remember: 'mateng_unmourned' }, { rep: { dread: 2 } },
                { annal: 'Cao Cao put Ma Teng to death in the capital, and said only that a plotter had been caught.' }],
              actions: [{ do: 'dialogue', place: 'hongnong', lines: [
                ['caocao', 'He put his name to a plot against me in my own capital. I have nothing to add to that, and nothing to take back.'],
              ] }] },
            { label: 'Send his coffin west', zh: '棺', counsel: ['jiaxu', 'Send the coffin home with a general\'s rites, my lord. It costs a cart, and it shows the west which of you kept the forms.'],
              effects: [{ flag: 'mateng_coffin' }, { remember: 'mateng_mourned' }, { rep: { virtue: 3 } },
                { annal: 'Cao Cao put Ma Teng to death in the capital, and sent his coffin home to Xiliang with the rites of a general.' }],
              actions: [
                { do: 'supply', gold: -40 },
                { do: 'dialogue', place: 'hongnong', lines: [
                  ['caocao', 'He was a plotter, and he was a general of the Han for thirty years. Both are true. Send him home as the second.'],
                ] },
                { do: 'toast', text: 'Ma Teng\'s coffin goes west with an escort: 40 gold.' },
              ] },
          ] },
        { do: 'objective', text: 'Ma Chao holds Tong Pass with the riders of the west. Make the army ready at Hongnong.' },
        { do: 'toast', text: '<b>New: discord.</b> Two lords hold the west as allies. An enemy who is made to doubt his friend is half beaten.' },
      ],
    },
    // Dian Wei, if chapter 3 remembers him: he has kept the tent door for fourteen years now.
    {
      id: 'dianwei_rides', trigger: 'start', when: { memory: 'dianwei_lives' },
      actions: [
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'hongnong', troops: 0.85 },
        { do: 'dialogue', place: 'hongnong', lines: [
          ['dianwei', 'Riders, my lord? A horse stops when the man in front of it does not move. I will not move.'],
        ] },
      ],
    },

    // 2. The red robe (week 2): the story starts the battle. Ma Chao, awake, breaks the line.
    {
      id: 'robe_rides', trigger: 'week', when: { weekGte: 2 },
      actions: [
        { do: 'dialogue', place: 'tongguan', lines: [
          ['narrator', 'Cao Cao brings the army up to the pass and offers battle. Ma Chao comes down to meet him in white armour, on a white horse.'],
          ['caocao', 'So that is Ma Teng\'s boy. He sits a horse the way Lu Bu did. I had hoped not to see that twice in one life.'],
        ] },
        { do: 'flag', set: 'robe_on' },
        ROBE_FIGHT,
      ],
    },
    // (a save made with the battle on screen comes back to it)
    { id: 'robe_again', trigger: 'week', once: false, when: { flag: 'robe_on' }, actions: [ROBE_FIGHT] },
    {
      id: 'robe_words_named', trigger: 'battle_start', when: { att: 'machao', def: 'caocao', flag: 'robe_on', choice: { mateng: 0 } },
      actions: [{ do: 'dialogue', lines: [
        ['machao', 'Cao Cao! My father went to your capital as a guest. You called him a plotter and killed my brothers beside him. Come down!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'robe_words_coffin', trigger: 'battle_start', when: { att: 'machao', def: 'caocao', flag: 'robe_on', choice: { mateng: 1 } },
      actions: [{ do: 'dialogue', lines: [
        ['machao', 'You sent my father home in a box, Cao Cao, with an escort and your regrets. I have come to answer the letter. Come down!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'robe_words', trigger: 'battle_start', when: { att: 'machao', def: 'caocao', flag: 'robe_on' },
      actions: [{ do: 'dialogue', lines: [
        ['narrator', 'The riders of Xiliang go through the centre like a spear through cloth. Pang De rides at Ma Chao\'s right hand, on a white horse.'],
        ['narrator', 'A shout goes up among them: the one in the red robe is Cao Cao! He tears the robe from his shoulders and lets it fall.'],
        ['narrator', 'The one with the long beard is Cao Cao! He cuts the beard short with his own sword as he rides.'],
        ['caohong', 'Ride, my lord! Do not look back. Cao Hong is behind you, and he is harder to cut through than a robe.'],
      ] }],
    },
    {
      id: 'robe_battle', trigger: 'battle_start', once: false, when: { att: 'machao', def: 'caocao', flag: 'robe_on' },
      actions: [
        { do: 'battle', endure: 70, hunt: true, foePower: 1.2, time: 'dusk', weather: 'leaves', place: 'pass', loseFate: 'fled', title: 'The Red Robe', titleZh: '割鬚棄袍', music: 'duel',
          held: { gen: 0.45, zh: '脫出', en: 'OFF THE FIELD', zh1: '脫', done: 'Off the field', line: 'Cao Cao threw off the red robe, cut his beard, and got off the field alive.', log: 'Cao Cao got away from Ma Chao before Tong Pass.', msg: '<b>Get off the field.</b> The riders of Xiliang are hunting the man in the red robe. Last until the clock runs out.' } },
      ],
    },
    {
      id: 'robe_clear', trigger: 'battle_end', when: { att: 'machao', def: 'caocao', flag: 'robe_on', escaped: true },
      actions: [
        { do: 'dialogue', place: 'hongnong', lines: [
          ['narrator', 'Cao Cao comes into Hongnong at dusk without his robe, with his beard hacked short, and with the officers he rode out with.'],
          ['caocao', 'If that boy lives, I shall have no ground to be buried in.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['caohong', 5] }, { deed: ['caohong', 'Kept Ma Chao off his lord before Tong Pass'] }] },
      ],
    },
    {
      id: 'robe_caught', trigger: 'battle_end', when: { att: 'machao', def: 'caocao', flag: 'robe_on', escaped: false },
      actions: [
        { do: 'dialogue', place: 'hongnong', lines: [
          ['narrator', 'The centre breaks. Cao Cao is carried back into Hongnong in the rout, and many who rode out with him do not come back.'],
          ['caocao', 'If that boy lives, I shall have no ground to be buried in.'],
        ] },
      ],
    },
    {
      id: 'robe_after', trigger: 'battle_end', when: { att: 'machao', def: 'caocao', flag: 'robe_on' },
      actions: [
        { do: 'unflag', set: 'robe_on' },
        { do: 'flag', set: 'robe_over' },
        // the robe is on the field and the beard with it
        { do: 'look', officer: 'caocao', set: { capeColor: '', cape: false, beard: 'short' } },
        { do: 'dialogue', place: 'hongnong', lines: [
          ['caocao', 'Who was the rider on the white horse beside him? He came through three of my captains to reach me.'],
          ['jiaxu', 'Pang De of Nanan, my lord. He has followed the house of Ma since he could sit a horse.'],
          ['caocao', 'Remember the name. A man like that should not have to die for somebody else\'s father.'],
        ] },
        { do: 'effects', list: [{ remember: 'pangde_seen' }, { annal: 'Before Tong Pass, Ma Chao broke the line of Wei. Cao Cao cut off his beard and threw away his red robe to get away.' }] },
        // the victors ride back up to the pass in good order
        { do: 'rally', in: 'tongguan', faction: 'mateng', troops: 0.5 },
        { do: 'objective', text: 'The pass cannot be forced from the east. Hold Hongnong, and look for another road.' },
        { do: 'toast', text: 'The road up to Tong Pass is Ma Chao\'s: no army of yours can force it from this side. His riders will come down it for Hongnong.' },
      ],
    },

    // 3. The river (week 4 or later): everyone the west has is at the pass. So the ford north of it is empty.
    {
      id: 'river_plan', trigger: 'week', when: { weekGte: 4, flag: 'robe_over' },
      actions: [
        { do: 'flag', set: 'puban_open' },
        { do: 'dialogue', place: 'hongnong', lines: [
          ['narrator', 'For two weeks Cao Cao sits before the pass and does nothing. Each time another host of the west rides in to join Ma Chao, he smiles.'],
          ['xuhuang', 'My lord, they have brought every man to the pass. Then nobody watches the river north of it. Let me cross at Puban.'],
          ['caocao', 'That is why I have sat here, Gongming. Go by night, and dig in on the far bank before Ma Chao hears of it.'],
        ] },
        { do: 'camera', city: 'puban', distance: 50 },
        { do: 'objective', text: 'The ford at Puban is open. Cross the river there, and take Wei Mouth behind the pass.' },
        { do: 'toast', text: 'The road from Hongnong to Puban Ford is open. Nobody holds the ford: the first army there takes it.' },
      ],
    },
    // The boat: Cao Cao crosses last. Xu Chu holds a saddle over him.
    {
      id: 'boat', trigger: 'capture', when: { city: 'puban', to: 'player' },
      actions: [
        { do: 'flag', set: 'boat_done' },
        { do: 'dialogue', place: 'puban', lines: [
          ['narrator', 'The army crosses the river north of the pass, a division a night. Cao Cao sits on a stool on the south bank and watches the last boats load.'],
          ['narrator', 'Then dust on the bank road: Ma Chao with ten thousand riders, and arrows already falling among the boats.'],
          ['xuchu', 'Mmh. Up, my lord. Now.'],
          ['narrator', 'Xu Chu carries him aboard under one arm. The boatman is shot. Xu Chu poles with one hand, and holds a saddle over his lord with the other.'],
        ] },
        { do: 'choice', id: 'ford', kind: 'decision', place: 'puban',
          prompt: 'Ma Chao\'s riders are shooting into the boats, and half the rear guard is still ashore. What is done?',
          options: [
            { label: 'Loose the herds', zh: '牛', history: true, counsel: ['dingfei', 'Open the pens, my lord! Oxen and horses, all of them, down the bank. A man of Xiliang will leave a war to catch a horse.'],
              effects: [{ flag: 'herds_loosed' }, { annal: 'At the river crossing, Ding Fei loosed the army\'s oxen and horses, and Ma Chao\'s riders left Cao Cao\'s boat to chase them.' }],
              actions: [
                { do: 'supply', food: -40 },
                { do: 'dialogue', place: 'puban', lines: [
                  ['narrator', 'The riders of Xiliang turn from the boats to chase the cattle. Cao Cao steps onto the north bank laughing.'],
                  ['caocao', 'I was nearly caught today by a boy. Somebody make Ding Fei a colonel.'],
                ] },
                { do: 'toast', text: 'The herds are gone: 40 food lost. The rear guard crosses without a fight.' },
              ] },
            { label: 'Rear guard, stand', zh: '守', counsel: ['zhanghe', 'Cattle are grain on legs, my lord. Give me the rear guard, and I will hold the bank until the last boat is off.'],
              effects: [{ flag: 'bank_held' }, { loyalty: ['zhanghe', 5] }, { deed: ['zhanghe', 'Held the south bank of the river until the last boat was off'] },
                { annal: 'At the river crossing, Zhang He held the south bank with the rear guard until Cao Cao\'s boat was across.' }],
              actions: [
                { do: 'losses', officer: 'zhanghe', troops: 0.75 },
                { do: 'dialogue', place: 'puban', lines: [
                  ['narrator', 'The rear guard holds the bank for an hour, and pays for it. Cao Cao steps onto the north bank laughing.'],
                  ['caocao', 'I was nearly caught today by a boy. Junyi, come and get dry. That was well done.'],
                ] },
                { do: 'toast', text: 'Zhang He held the bank: his men took the losses, and the herds are safe.' },
              ] },
          ] },
        { do: 'effects', list: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Held a saddle over his lord in the boat at Tong Pass, and poled with one hand'] }] },
        { do: 'objective', text: 'The army is over the river. Take Wei Mouth, on the sandbanks behind the pass.' },
      ],
    },
    {
      id: 'find_wangyi', trigger: 'search', when: { city: 'puban', owner: { puban: 'player' }, status: { wangyi: 'hidden' } },
      actions: [{ do: 'dialogue', place: 'puban', lines: [
        ['narrator', 'Among the people waiting at the ford is a woman in a soldier\'s coat, with a spear across her knees and a household behind her.'],
        ['wangyi', 'I am Wang Yi of Tianshui. I have seen what his riders leave behind them, and I know every ford on the Wei. Use me.'],
      ] }],
    },

    // 4. Wei Mouth: the sand will not hold a wall.
    {
      id: 'weikou_words', trigger: 'battle_start', when: { city: 'weikou', kind: 'siege', player: true, def: 'liangxing' },
      actions: [{ do: 'dialogue', place: 'weikou', lines: [
        ['narrator', 'Wei Mouth, where the Wei runs into the great river. Liang Xing has five thousand riders on the sandbanks, and no wall.'],
        ['liangxing', 'They have crossed? Then they are standing with a river at their backs. Ride them into it!'],
      ] }],
    },
    {
      id: 'sand', trigger: 'capture', when: { city: 'weikou', to: 'player' },
      actions: [
        { do: 'fort', city: 'weikou', value: 0 },
        { do: 'flag', set: 'sand_on' },
        { do: 'ai', faction: 'mateng', aggression: 0.8 },
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'The army is behind the pass. But at Wei Mouth the ground is river sand, and a rampart raised by day is gone by night.'],
          ['caoren', 'Three times we have raised the wall, my lord, and three times it has run back into the river. This sand will hold nothing.'],
          ['caocao', 'Then Ma Chao will ride into this camp every night until one of us is gone. Keep the men under arms.'],
        ] },
        { do: 'objective', text: 'Hold Wei Mouth. While Ma Chao and Han Sui stand together, their horse holds the plain: part them.' },
        { do: 'toast', text: 'Wei Mouth is all sand: it has no walls. Ma Chao\'s riders will come for it. Garrison it well.' },
        { do: 'toast', text: 'With an army behind the pass, Ma Chao cannot ride east: Hongnong is safe while you hold Wei Mouth.' },
        { do: 'toast', text: 'The horse of the west holds the plain. No road leads on from Wei Mouth until its two lords are parted.' },
      ],
    },
    // Walls the west does not get to build (its sides mend their walls a level at a time, as every side does):
    // sand holds no wall for anyone, and whatever stood at Wei Mouth is pulled down if the riders take it;
    // Chang'an's walls are twenty years out of repair, and stay so; and from behind, the pass is only a camp.
    {
      id: 'sand_no_wall', trigger: 'week', once: false, when: { any: [{ owner: { weikou: 'mateng' } }, { owner: { weikou: 'hansui' } }] },
      actions: [{ do: 'fort', city: 'weikou', value: 0 }],
    },
    { id: 'changan_walls', trigger: 'week', once: false, when: { owner: { changan: 'mateng' } }, actions: [{ do: 'fort', city: 'changan', value: 3 }] },
    { id: 'pass_walls', trigger: 'week', once: false, when: { flag: 'alliance_broken', owner: { tongguan: 'mateng' } }, actions: [{ do: 'fort', city: 'tongguan', value: 2 }] },
    // An army behind the pass: while Cao Cao holds Wei Mouth, no rider of the west goes down the road to Hongnong.
    { id: 'behind_on', trigger: 'capture', once: false, when: { city: 'weikou', to: 'player' }, actions: [{ do: 'flag', set: 'behind_pass' }] },
    {
      id: 'behind_off', trigger: 'capture', once: false, when: { city: 'weikou', flag: 'behind_pass', any: [{ owner: { weikou: 'mateng' } }, { owner: { weikou: 'hansui' } }] },
      actions: [{ do: 'unflag', set: 'behind_pass' }, { do: 'toast', text: 'Wei Mouth is lost. Nothing stands behind the pass now, and Ma Chao\'s riders can come down on Hongnong again.' }],
    },
    // The camp on the sand: before the frost, Ma Chao rides into it by night (once, by the story; after that as he likes).
    {
      id: 'sand_raid', trigger: 'week', when: { weekGte: 6, since: { sand_on: 1 }, notFlag: 'ice_done', owner: { weikou: 'player' }, serves: { machao: 'mateng' } },
      actions: [
        { do: 'flag', set: 'sand_raid_on' },
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'At Wei Mouth the fourth wall of sand is knee high when the pickets hear hooves. The riders of Xiliang do not wait for morning.'],
          ['machao', 'He builds on sand, and his wall is a ditch by midnight. Ride over it!'],
        ] },
        { do: 'march', officer: 'machao', dest: 'weikou' },
        { do: 'march', officer: 'pangde', dest: 'weikou' },
        { do: 'toast', text: '<b>Ma Chao</b> is riding on the camp at Wei Mouth, and it has no wall.' },
      ],
    },
    {
      id: 'sand_battle', trigger: 'battle_start', when: { city: 'weikou', kind: 'siege', att: 'machao', flag: 'sand_raid_on', notFlag: 'ice_done' },
      actions: [{ do: 'battle', time: 'night', place: 'camp', title: 'Walls of Sand', titleZh: '沙壘不成',
        note: '<b>No wall.</b> The camp at Wei Mouth is sand: Ma Chao\'s riders come straight in. Hold them among the tents.' }],
    },
    {
      id: 'sand_held', trigger: 'battle_end', when: { city: 'weikou', kind: 'siege', att: 'machao', loser: 'machao', flag: 'sand_raid_on', notFlag: 'ice_done' },
      actions: [
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'The riders are thrown back out of the tent lines before dawn. The wall they rode over is gone as if it had never been raised.'],
          ['caocao', 'He will come again tomorrow, and the night after. I can hold him once. I cannot hold him all winter on sand.'],
        ] },
        { do: 'effects', list: [{ annal: 'Ma Chao rode into the camp on the sand at Wei Mouth by night, and was thrown out of it before dawn.' }] },
      ],
    },
    // After the frost, the same riders find a wall that was not there at dusk.
    {
      id: 'ice_words', trigger: 'battle_start', when: { city: 'weikou', kind: 'siege', flag: 'ice_castle', notFlag: 'ice_seen', owner: { weikou: 'player' } },
      actions: [{ do: 'flag', set: 'ice_seen' }, { do: 'dialogue', place: 'weikou', lines: [
        ['narrator', 'The riders of Xiliang come on at a gallop, and pull up under a wall of ice that shines like a blade. No horse will face it.'],
      ] }],
    },
    // (the same wall, seen by riders too few to try it: they come up, look, and go home. Since a column counts its
    // men before it attacks, this is how the wall is most often met: what is left of a raid after Ma Chao is beaten.)
    {
      id: 'ice_turned', trigger: 'balk', when: { city: 'weikou', kind: 'siege', flag: 'ice_castle', notFlag: 'ice_seen', owner: { weikou: 'player' } },
      actions: [{ do: 'flag', set: 'ice_seen' }, { do: 'dialogue', place: 'weikou', lines: [
        ['narrator', 'The riders of Xiliang come on at a gallop, and pull up under a wall of ice that shines like a blade. No horse will face it.'],
        ['narrator', 'They sit their horses a long moment in the cold. Then the column turns, and the hooves fade up the valley.'],
      ] }],
    },
    // The ice castle (week 8 or later, in winter only): Lou Zibo.
    {
      id: 'frost', trigger: 'week', when: { weekGte: 8, owner: { weikou: 'player' } },
      actions: [
        { do: 'flag', set: 'ice_done' },
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'The frost comes early to the Wei valley this year. An old man in a hermit\'s hood asks for Cao Cao, and gives his name as Lou Zibo.'],
          ['louzibo', 'The Chancellor builds with sand, and wonders why it runs. Tonight the wind is in the north. Has he looked at the sky?'],
          ['caocao', 'Say it plainly, sir. I have not slept for three nights.'],
        ] },
        { do: 'choice', id: 'ice', kind: 'decision', place: 'weikou',
          prompt: 'The sand at Wei Mouth will not hold a wall, and tonight the frost is hard. How does Cao Cao wall the camp?',
          options: [
            { label: 'Pour water on the sand', zh: '冰', history: true, counsel: ['louzibo', 'Heap the sand and pour the river over it, bucket after bucket. By dawn the frost will have built what your men could not.'],
              effects: [{ flag: 'ice_castle' }, { annal: 'At Wei Mouth, Cao Cao poured water on sand in a hard frost, and had a castle of ice by morning.' }],
              actions: [
                { do: 'fort', city: 'weikou', value: 4 },
                { do: 'dialogue', place: 'weikou', lines: [
                  ['narrator', 'By morning a wall of ice stands at Wei Mouth, higher than a rider\'s lance. Lou Zibo has gone, and has taken no reward.'],
                  ['machao', 'Yesterday there was sand here. What god is this man keeping?'],
                ] },
                { do: 'toast', text: 'A castle of ice stands at Wei Mouth: walls ★★★★. It will last as long as the cold does.' },
              ] },
            { label: 'Fell timber upriver', zh: '木', counsel: ['caoren', 'Ice is a wall until the first warm day, my lord. Give me the woods upriver and some silver, and you shall have one that stays.'],
              effects: [{ flag: 'timber_wall' }, { loyalty: ['caoren', 5] }, { annal: 'At Wei Mouth, Cao Cao would not trust the frost, and walled his camp with timber floated down the river.' }],
              actions: [
                { do: 'supply', gold: -80 },
                { do: 'fort', city: 'weikou', value: 2 },
                { do: 'dialogue', place: 'weikou', lines: [
                  ['narrator', 'Lou Zibo bows and goes back to his mountain. In a week a stockade of pine stands at Wei Mouth, and it does not shine.'],
                ] },
                { do: 'toast', text: 'A timber stockade stands at Wei Mouth: walls ★★, for 80 gold. It will not melt.' },
              ] },
          ] },
      ],
    },
    {
      id: 'thaw', trigger: 'week', when: { weekGte: 25, flag: 'ice_castle', owner: { weikou: 'player' } },
      actions: [
        { do: 'fort', city: 'weikou', add: -3 },
        { do: 'toast', text: 'Spring: the castle of ice at Wei Mouth is running back into the river.' },
      ],
    },

    // 5. The bare-chested duel: the week after the wall stands (or by week 13, if Cao Cao is west of the pass at all).
    {
      id: 'tiger_marquis', trigger: 'week', when: { weekGte: 9, flag: 'robe_over', serves: { xuchu: 'wei', machao: 'mateng' },
        any: [{ owner: { weikou: 'player' }, since: { ice_done: 1 } }, { weekGte: 13, any: WEST }] },
      actions: [
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'Ma Chao rides up to the lines with a hundred riders, and looks along the officers of Wei one by one.'],
          ['machao', 'I hear that Cao Cao keeps a Tiger Marquis. Which of you is he?'],
          ['xuchu', 'Mmh. Here.'],
          ['narrator', 'Xu Chu looks back at him and does not blink. Ma Chao turns his horse. Next morning a challenge comes, by name.'],
          ['xuchu', 'Armour is slow. Take it off me. Mmh. The shirt as well.'],
          ['caocao', 'Zhongkang, it is snowing.'],
          ['xuchu', 'Then I will fight faster, my lord.'],
        ] },
        // he fights as what he is: the story lifts him to it if the campaign has not
        { do: 'level', officer: 'xuchu', to: 20 },
        { do: 'flag', set: 'duel_on' },
        DUEL_FIGHT,
      ],
    },
    { id: 'duel_again', trigger: 'week', once: false, when: { flag: 'duel_on' }, actions: [DUEL_FIGHT] },
    // (if one of the two is not there to fight, the story goes on without the duel)
    {
      id: 'duel_skip', trigger: 'week', when: { weekGte: 13, notFlag: 'duel_over', any: [{ notServes: { xuchu: 'wei' } }, { notServes: { machao: 'mateng' } }] },
      actions: [{ do: 'unflag', set: 'duel_on' }, { do: 'flag', set: 'duel_over' }],
    },
    {
      id: 'duel_battle', trigger: 'battle_start', once: false, when: { att: 'xuchu', def: 'machao', flag: 'duel_on' },
      actions: [{ do: 'battle', duel: true, left: 'xuchu', retreatAt: 0.35, fate: 'fled', time: 'day', weather: 'snow', place: 'camp', title: 'Bare-Chested against Ma Chao', titleZh: '裸衣鬥馬超', music: 'duel' }],
    },
    {
      id: 'duel_won', trigger: 'battle_end', when: { att: 'xuchu', def: 'machao', flag: 'duel_on', winner: 'xuchu' },
      actions: [
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'Two hundred bouts. Both spears break, and they fight on with the halves, until Ma Chao\'s horse gives ground and the horns call him in.'],
          ['machao', 'I have fought from Liang to the pass and not met his like. Tiger Marquis is the right name for him.'],
          ['xuchu', 'Mmh. He is good. Is there breakfast?'],
        ] },
        { do: 'effects', list: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Fought Ma Chao bare-chested between two armies at the Wei, and drove him off'] },
          { annal: 'At the Wei, Xu Chu threw off his armour and fought Ma Chao for two hundred bouts. Ma Chao gave ground first.' }] },
      ],
    },
    {
      id: 'duel_lost', trigger: 'battle_end', when: { att: 'xuchu', def: 'machao', flag: 'duel_on', loser: 'xuchu' },
      actions: [
        { do: 'dialogue', place: 'weikou', lines: [
          ['narrator', 'Two hundred bouts. Both spears break. Then the lines close round them, and Xu Chu comes out of it with two arrows in his arm.'],
          ['xuchu', 'Mmh. He is good. Tomorrow I will be better. Is there breakfast?'],
        ] },
        { do: 'effects', list: [{ deed: ['xuchu', 'Fought Ma Chao bare-chested between two armies at the Wei'] },
          { annal: 'At the Wei, Xu Chu threw off his armour and fought Ma Chao for two hundred bouts, and neither would yield.' }] },
      ],
    },
    {
      id: 'duel_after', trigger: 'battle_end', when: { att: 'xuchu', def: 'machao', flag: 'duel_on' },
      actions: [{ do: 'unflag', set: 'duel_on' }, { do: 'flag', set: 'duel_over' }],
    },

    // 6. The blotted letter: Jia Xu's plan, in three steps a week apart. Each is a choice of how far to push.
    {
      id: 'parley', trigger: 'week', when: { since: { duel_over: 1 }, serves: { hansui: 'hansui' }, any: WEST },
      actions: [
        { do: 'flag', set: 'parley_done' },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'Ma Chao sends to ask for peace, and offers land for it. Cao Cao asks Jia Xu what to answer.'],
          ['jiaxu', 'Say yes, my lord, and mean nothing by it. Then part them. Han Sui is old and careful. Ma Chao is young, and quick to doubt.'],
          ['narrator', 'Han Sui rides out between the lines to settle terms. His father and Cao Cao\'s were friends, and the two were young in the capital together.'],
        ] },
        { do: 'choice', id: 'parley', kind: 'decision', place: 'weinan',
          prompt: 'Han Sui waits between the lines, and both armies are watching. How does Cao Cao talk to him?',
          options: [
            { label: 'Old days, and nothing else', zh: '舊', history: true, counsel: ['jiaxu', 'Speak of the capital and of old friends, my lord. Not a word of the war. When Ma Chao asks what was said, nothing is the worst answer.'],
              effects: [{ flag: 'parley_mild' }, { annal: 'Between the lines at the Wei, Cao Cao talked with Han Sui for an hour of old days in the capital, and said nothing of the war.' }],
              actions: [{ do: 'dialogue', place: 'weinan', lines: [
                ['caocao', 'Wenyue! I remember when neither of us had a grey hair, and we thought the capital was the whole world.'],
                ['hansui', 'Forty years, Mengde. Forty years, and here we both sit in armour. Who would have said it?'],
                ['narrator', 'They talk for an hour, knee to knee, and laugh, and clap their hands. Then each rides back to his own lines.'],
                ['machao', 'What did Cao Cao say to you, uncle?'],
                ['hansui', 'Nothing. We spoke of the capital.'],
                ['machao', 'An hour. Of nothing.', { mood: 'wry' }],
              ] }] },
            { label: 'Send gifts to his tent', zh: '禮', counsel: ['caohong', 'Talk is cheap, my lord. Send wine and silk to his tent after, by daylight, with your seal on the cart. Let Ma Chao count the jars.'],
              effects: [{ flag: 'parley_gifts' }, { annal: 'Between the lines at the Wei, Cao Cao talked with Han Sui of old days, and sent wine and silk to his tent in open day.' }],
              actions: [
                { do: 'supply', gold: -40 },
                { do: 'dialogue', place: 'weinan', lines: [
                  ['caocao', 'Wenyue! I remember when neither of us had a grey hair, and we thought the capital was the whole world.'],
                  ['hansui', 'Forty years, Mengde. Forty years, and here we both sit in armour. Who would have said it?'],
                  ['narrator', 'That afternoon a cart crosses to Han Sui\'s tent with Cao Cao\'s seal on it: twenty jars of wine, and ten bolts of silk.'],
                  ['machao', 'He sends my uncle presents. He sends me nothing. What have the two of you agreed?', { mood: 'angry' }],
                ] },
                { do: 'toast', text: 'Wine and silk go to Han Sui\'s tent in open day: 40 gold.' },
              ] },
          ] },
      ],
    },
    // If the coffin went west with rites, Han Sui has something to say about it (taken with the scene above).
    {
      id: 'parley_coffin', trigger: 'week', when: { since: { duel_over: 1 }, serves: { hansui: 'hansui' }, any: WEST, choice: { mateng: 1 } },
      actions: [
        { do: 'dialogue', place: 'weinan', lines: [
          ['hansui', 'He sent Shoucheng\'s coffin home with a general\'s rites. I had not looked for that from him. I find I cannot forget it.'],
        ] },
        { do: 'effects', list: [{ odds: ['hansui', 0.1] }] },
      ],
    },
    {
      id: 'letter', trigger: 'week', when: { since: { parley_done: 1 }, serves: { hansui: 'hansui' } },
      actions: [
        { do: 'flag', set: 'letter_done' },
        { do: 'dialogue', place: 'weikou', lines: [
          ['jiaxu', 'Now a letter to Han Sui, my lord, in your own hand. Blot the lines that matter and write over them, as if someone had changed it.'],
          ['caocao', 'Zhou Yu sent me a letter once. It cost me two admirals and a fleet. I paid for that lesson, so I may as well use it.'],
          ['jiaxu', 'Ma Chao will ask to see it. Han Sui will show it to him, because he has nothing to hide. That is what will undo him.'],
        ] },
        { do: 'choice', id: 'letter', kind: 'decision', place: 'weikou',
          prompt: 'A letter goes to Han Sui tonight, and Ma Chao will ask to read it. What is in it?',
          options: [
            { label: 'Blots where it matters', zh: '抹', history: true, counsel: ['jiaxu', 'Only blots, my lord. Let Ma Chao write the missing words himself. A man believes nothing so well as what he has guessed.'],
              effects: [{ flag: 'letter_blotted' }, { annal: 'Cao Cao sent Han Sui a letter with its chief lines blotted out, and let Ma Chao wonder who had blotted them.' }],
              actions: [{ do: 'dialogue', place: 'weinan', lines: [
                ['machao', 'Why is it blotted? Here, and here. What was written under this?'],
                ['hansui', 'It came so. Perhaps he sent me the draft by mistake.'],
                ['machao', 'Cao Cao is a careful man. He does not send drafts. You have changed it, so that I should not read it.', { mood: 'angry' }],
              ] }] },
            { label: 'Forge his answer too', zh: '偽', counsel: ['xiahouyuan', 'Why stop at blots, my lord? Write his answer for him, in his hand, promising us the pass. Let a rider be caught with it.'],
              effects: [{ flag: 'letter_forged' }, { rep: { dread: 2 } }, { annal: 'Cao Cao sent Han Sui a blotted letter, and had a forged answer in Han Sui\'s hand found on a captured rider.' }],
              actions: [{ do: 'dialogue', place: 'weinan', lines: [
                ['narrator', 'A rider of Wei lets himself be taken near Ma Chao\'s lines. In his boot is an answer in Han Sui\'s hand, naming a day and a gate.'],
                ['machao', 'This is his writing. His own writing.', { mood: 'angry' }],
                ['yanxing', 'My lord Han wrote no such letter, General. I was with him all that night.'],
                ['machao', 'You are his son-in-law. Where else would you have been?'],
              ] }] },
          ] },
      ],
    },
    {
      id: 'doubt', trigger: 'week', when: { since: { letter_done: 1 }, serves: { hansui: 'hansui' } },
      actions: [
        { do: 'flag', set: 'doubt_done' },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'In the camp of the west the two armies still eat at the same fires. But Ma Chao\'s men have begun to post sentries facing inward.'],
          ['hansui', 'Tomorrow I will call Cao Cao out to the lines, nephew. Hide by the gate, and strike him down when he comes. Will that prove me?'],
          ['jiaxu', 'Han Sui will call you out tomorrow to prove himself, my lord. Do not go. The only question is what he hears in your place.'],
        ] },
        { do: 'choice', id: 'doubt', kind: 'decision', place: 'weikou',
          prompt: 'Han Sui calls Cao Cao to the lines to prove his good faith, and Ma Chao is hidden by the gate. What is answered?',
          options: [
            { label: 'Send no answer', zh: '默', counsel: ['jiaxu', 'Send nobody and say nothing, my lord. Ma Chao will wait by that gate all morning, and think about why you did not come.'],
              effects: [{ flag: 'doubt_silent' }, { annal: 'When Han Sui called him to the lines, Cao Cao sent no answer at all, and let the silence do the work.' }],
              actions: [{ do: 'dialogue', place: 'weinan', lines: [
                ['narrator', 'Nobody comes. At noon Ma Chao rides back from the gate, and does not speak to his uncle as he passes.'],
              ] }] },
            { label: 'Call: remember last night', zh: '喊', history: true, counsel: ['caohong', 'Let me ride out in your place, my lord, and call where every man can hear: the Chancellor says, do not forget what was agreed.'],
              effects: [{ flag: 'doubt_called' }, { annal: 'When Han Sui called him to the lines, Cao Cao sent Cao Hong to shout that the general should not forget what had been agreed.' }],
              actions: [{ do: 'dialogue', place: 'weinan', lines: [
                ['caohong', 'General Han! The Chancellor says: do not forget what was agreed last night. And do not be late!'],
                ['narrator', 'Ma Chao comes out from behind the gate with his spear levelled at his uncle\'s back. It takes five captains to drag him away.'],
              ] }] },
          ] },
      ],
    },
    // (if Han Sui is taken or dead before the plan is done, there is nobody left to part from Ma Chao)
    {
      id: 'rift_skip', trigger: 'week', when: { flag: 'parley_done', notFlag: 'rift_done', notServes: { hansui: 'hansui' } },
      actions: [{ do: 'flag', set: 'rift_done' }, ...PASS_BEHIND, PASS_TOAST],
    },
    // (and if the plan has not run its course by week 17, the bridges over the Wei are finished all the same)
    {
      id: 'bridges', trigger: 'week', when: { weekGte: 17, notFlag: 'alliance_broken' },
      actions: [
        ...PASS_BEHIND,
        { do: 'toast', text: 'The bridges over the Wei are finished, and the camps are dug in. The roads on from Wei Mouth are open.' },
        PASS_TOAST,
      ],
    },

    // 6a. No step pushed: the camps part. Han Sui stands aside, and the pass is cut off from Chang'an.
    {
      id: 'break_slow', trigger: 'week', when: { ...BREAK, ...HEAT0 },
      actions: [
        { do: 'flag', set: 'rift_done' },
        { do: 'flag', set: 'rift_slow' },
        ...PASS_BEHIND,
        { do: 'relation', a: 'mateng', b: 'hansui', rel: 'neutral' },
        { do: 'relation', a: 'wei', b: 'hansui', rel: 'neutral' },
        { do: 'ai', faction: 'hansui', aggression: 0 },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'Nothing is said aloud in the camp of the west. But Han Sui moves his tents a li upstream, and the horses are no longer watered together.'],
          ['yanxing', 'Father-in-law, Cao Cao holds the court and the grain. Ma Chao holds a grudge. I know which of the two I would follow.'],
          ['hansui', 'Not yet. I will not draw on Shoucheng\'s son. But I will not bleed for him either.'],
          ['jiaxu', 'They are two armies now, my lord. The old man will not ride out for the young one. Beat Ma Chao once in the field, and Han Sui will choose.'],
        ] },
        { do: 'effects', list: [{ deed: ['jiaxu', 'Parted Ma Chao from Han Sui at the Wei with a talk and a blotted letter'] },
          { annal: 'Ma Chao and Han Sui parted their camps at the Wei. The alliance of the west was over, though nobody had said so.' }] },
        { do: 'objective', text: 'Han Sui stands aside, and Tong Pass is cut off from Chang\'an. Beat Ma Chao once in battle, and Han Sui will choose his side.' },
        { do: 'toast', text: '<b>The alliance is broken.</b> Han Sui\'s camps will not fight for Ma Chao, and no grain reaches the pass through Weinan.' },
        PASS_TOAST,
      ],
    },
    // Han Sui chooses, when Ma Chao has been beaten once more.
    {
      id: 'hansui_comes', trigger: 'battle_end', when: { flag: 'rift_slow', notFlag: 'hansui_ours', loser: 'machao', winnerSide: 'player', serves: { hansui: 'hansui' } },
      actions: [
        { do: 'flag', set: 'hansui_ours' },
        { do: 'owner', city: 'weinan', faction: 'player' },
        { do: 'owner', city: 'gaoling', faction: 'player' },
        { do: 'join', officer: 'hansui', faction: 'player', city: 'weinan', troops: 0.85 },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'When word of Ma Chao\'s defeat reaches the upstream camp, Han Sui has its gates opened, and rides in to Cao Cao without his helmet.'],
          ['hansui', 'Mengde. I am too old to choose twice. I choose the side that talks before it draws.'],
          ['caocao', 'Wenyue. Sit down. We had not finished with the capital.'],
        ] },
        { do: 'effects', list: [{ remember: 'hansui_turned' }, { rep: { virtue: 2 } }, { deed: ['hansui', 'Came over to Cao Cao at the Wei, after forty years on the frontier'] },
          { annal: 'Han Sui opened his camps to Cao Cao at the Wei, and the west was halved without a battle.' }] },
        { do: 'objective', text: 'Han Sui has come over, with Weinan and Gaoling. Take Tong Pass and Chang\'an.' },
        { do: 'toast', text: '<b>Han Sui</b> has joined you. Weinan and Gaoling are yours.' },
      ],
    },
    // (the pass falling behind Ma Chao decides him as well, if Ma Chao was not there to be beaten)
    {
      id: 'hansui_comes_pass', trigger: 'capture', when: { city: 'tongguan', to: 'player', flag: 'rift_slow', notFlag: 'hansui_ours', serves: { hansui: 'hansui' } },
      actions: [
        { do: 'flag', set: 'hansui_ours' },
        { do: 'owner', city: 'weinan', faction: 'player' },
        { do: 'owner', city: 'gaoling', faction: 'player' },
        { do: 'join', officer: 'hansui', faction: 'player', city: 'weinan', troops: 0.85 },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'When the banners change on Tong Pass, Han Sui has the gates of the upstream camp opened, and rides in to Cao Cao without his helmet.'],
          ['hansui', 'Mengde. I am too old to choose twice. I choose the side that talks before it draws.'],
          ['caocao', 'Wenyue. Sit down. We had not finished with the capital.'],
        ] },
        { do: 'effects', list: [{ remember: 'hansui_turned' }, { rep: { virtue: 2 } }, { deed: ['hansui', 'Came over to Cao Cao at the Wei, after forty years on the frontier'] },
          { annal: 'Han Sui opened his camps to Cao Cao at the Wei, and the west was halved without a battle.' }] },
        { do: 'objective', text: 'Han Sui has come over, with Weinan and Gaoling. Take Chang\'an.' },
        { do: 'toast', text: '<b>Han Sui</b> has joined you. Weinan and Gaoling are yours.' },
      ],
    },
    {
      id: 'yanxing_comes_pass', trigger: 'capture', when: { city: 'tongguan', to: 'player', flag: 'rift_slow', notFlag: 'hansui_ours', serves: { hansui: 'hansui', yanxing: 'hansui' } },
      actions: [{ do: 'join', officer: 'yanxing', faction: 'player', city: 'weinan', troops: 0.85 }, { do: 'toast', text: '<b>Yan Xing</b> has joined you with his father-in-law.' }],
    },
    {
      id: 'yangqiu_comes_pass', trigger: 'capture', when: { city: 'tongguan', to: 'player', flag: 'rift_slow', notFlag: 'hansui_ours', serves: { hansui: 'hansui', yangqiu: 'hansui' } },
      actions: [{ do: 'join', officer: 'yangqiu', faction: 'player', city: 'gaoling', troops: 0.85 }, { do: 'toast', text: '<b>Yang Qiu</b> has joined you at Gaoling.' }],
    },
    // (taken in arms and then taking service comes to the same thing in the annals)
    {
      id: 'hansui_court', trigger: 'court', when: { officer: 'hansui', fate: 'joined', notFlag: 'hansui_ours' },
      actions: [
        { do: 'flag', set: 'hansui_ours' },
        { do: 'effects', list: [{ remember: 'hansui_turned' }, { deed: ['hansui', 'Took service with Cao Cao at the Wei, after forty years on the frontier'] },
          { annal: 'Han Sui was taken at the Wei, and took service with Cao Cao.' }] },
      ],
    },
    {
      id: 'yanxing_comes', trigger: 'battle_end', when: { flag: 'rift_slow', notFlag: 'hansui_ours', loser: 'machao', winnerSide: 'player', serves: { hansui: 'hansui', yanxing: 'hansui' } },
      actions: [{ do: 'join', officer: 'yanxing', faction: 'player', city: 'weinan', troops: 0.85 }, { do: 'toast', text: '<b>Yan Xing</b> has joined you with his father-in-law.' }],
    },
    {
      id: 'yangqiu_comes', trigger: 'battle_end', when: { flag: 'rift_slow', notFlag: 'hansui_ours', loser: 'machao', winnerSide: 'player', serves: { hansui: 'hansui', yangqiu: 'hansui' } },
      actions: [{ do: 'join', officer: 'yangqiu', faction: 'player', city: 'gaoling', troops: 0.85 }, { do: 'toast', text: '<b>Yang Qiu</b> has joined you at Gaoling.' }],
    },

    // 6b. One or two steps pushed (the novel's way is the call at the gate alone): Ma Chao draws on Han Sui. Han Sui comes over with his whole camp, and Ma Chao comes after him.
    {
      id: 'break_open', trigger: 'week', when: { ...BREAK, any: HEAT12 },
      actions: [
        { do: 'flag', set: 'rift_done' },
        { do: 'flag', set: 'rift_open' },
        ...PASS_BEHIND,
        { do: 'flag', set: 'hansui_ours' },
        { do: 'flag', set: 'rage' },
        { do: 'relation', a: 'mateng', b: 'hansui', rel: 'hostile' },
        { do: 'owner', city: 'weinan', faction: 'player' },
        { do: 'owner', city: 'gaoling', faction: 'player' },
        { do: 'join', officer: 'hansui', faction: 'player', city: 'weinan', troops: 0.7 },
        { do: 'losses', officer: 'hansui', hp: 0.6 },
        { do: 'ai', faction: 'mateng', aggression: 1, rulerRides: true },
        { do: 'rally', in: ['tongguan', 'changan'], faction: 'mateng', troops: 0.4 },
        { do: 'march', officer: 'machao', dest: 'weikou' },
        { do: 'march', officer: 'pangde', dest: 'weikou' },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'That night Ma Chao walks into Han Sui\'s tent with his sword drawn. Han Sui throws up his left hand to stop the blade, and loses it.'],
          ['yanxing', 'To the general! Cut the young lord\'s riders off from the tent!'],
          ['narrator', 'The camp of the west fights itself by torchlight. Before dawn Han Sui\'s banners cross the lines, and his captains with them.'],
          ['hansui', 'Mengde. He has taken my hand. Take my army, before he takes that as well.'],
          ['jiaxu', 'Ma Chao will come for him at first light, my lord, and for us. He has nothing else left to be angry with.'],
        ] },
        { do: 'effects', list: [{ remember: 'hansui_turned' }, { rep: { dread: 1 } }, { deed: ['jiaxu', 'Set Ma Chao on Han Sui with a talk, a cart of wine and a letter'] },
          { deed: ['hansui', 'Lost his left hand to Ma Chao\'s sword, and came over to Cao Cao the same night'] },
          { annal: 'Ma Chao drew his sword on Han Sui and took his left hand. Han Sui came over to Cao Cao with his whole camp.' }] },
        { do: 'objective', text: 'Han Sui has come over with Weinan and Gaoling. Ma Chao is riding on Wei Mouth in a rage: hold it, then take the pass and Chang\'an.' },
        { do: 'toast', text: '<b>Han Sui</b> has joined you, wounded. Weinan and Gaoling are yours, and Ma Chao is coming for your camp.' },
        PASS_TOAST,
      ],
    },
    {
      id: 'yanxing_open', trigger: 'week', when: { ...BREAK, serves: { hansui: 'hansui', yanxing: 'hansui' }, any: HEAT12 },
      actions: [{ do: 'join', officer: 'yanxing', faction: 'player', city: 'weinan', troops: 0.7 }, { do: 'toast', text: '<b>Yan Xing</b> has joined you with his father-in-law.' }],
    },
    {
      id: 'yangqiu_open', trigger: 'week', when: { ...BREAK, serves: { hansui: 'hansui', yangqiu: 'hansui' }, any: HEAT12 },
      actions: [{ do: 'join', officer: 'yangqiu', faction: 'player', city: 'gaoling', troops: 0.7 }, { do: 'toast', text: '<b>Yang Qiu</b> has joined you at Gaoling.' }],
    },

    // 6c. All three pushed: the forgery is too good, and Ma Chao sees whose it is. Too late to unsay what he said:
    // Han Sui comes over alone. His captains stay, and the west is one army again, and angrier.
    {
      id: 'break_over', trigger: 'week', when: { ...BREAK, ...HEAT3 },
      actions: [
        { do: 'flag', set: 'rift_done' },
        { do: 'flag', set: 'rift_over' },
        ...PASS_BEHIND,
        { do: 'flag', set: 'hansui_ours' },
        { do: 'flag', set: 'rage' },
        { do: 'owner', city: 'weinan', faction: 'mateng' },
        { do: 'owner', city: 'gaoling', faction: 'mateng' },
        { do: 'join', officer: 'hansui', faction: 'player', city: 'weikou', troops: 0.4 },
        { do: 'ai', faction: 'mateng', aggression: 1, rulerRides: true },
        // (the camps fought each other before he saw through it, and no stragglers come in to an army that has just
        // cut down its own: measured, with a rally and both camps held at 85% this ending lost a tap player one game
        // in four on Normal, where every other ending is won. Now about one in ten.)
        { do: 'losses', officers: ['machao', 'pangde', 'madai'], troops: 0.7 },
        { do: 'march', officer: 'machao', dest: 'weikou' },
        { do: 'march', officer: 'pangde', dest: 'weikou' },
        { do: 'dialogue', place: 'weinan', lines: [
          ['narrator', 'Ma Chao reads the answer in his uncle\'s hand a third time, and holds it to the lamp. The ink is from the east. The hand is too good.'],
          ['machao', 'This is Cao Cao\'s work. All of it. The talk, the wine, the letter. And I let him lead me by the nose.', { mood: 'angry' }],
          ['narrator', 'But he has called his uncle a traitor before the whole army, and men have died for it. Han Sui rides out that night with ten riders.'],
          ['yanxing', 'We were all deceived by the same hand, General. I would sooner fight the hand. The camp at Weinan rides with you.'],
          ['jiaxu', 'I said blots, my lord. A man can doubt a blot for ever. A forgery he can catch. Now they are one army again, and angrier.'],
        ] },
        { do: 'effects', list: [{ remember: 'hansui_turned' }, { rep: { dread: 2 } }, { deed: ['hansui', 'Rode over to Cao Cao by night with ten men, when Ma Chao named him a traitor'] },
          { annal: 'Cao Cao pressed the trick too far, and Ma Chao saw whose hand had written the letter. Han Sui came over alone.' }] },
        { do: 'objective', text: 'Han Sui has come over alone. His captains are Ma Chao\'s, who is riding on Wei Mouth in a rage. Hold it, then take the pass and Chang\'an.' },
        { do: 'toast', text: '<b>Han Sui</b> has joined you with a handful of men. His captains have ridden to Ma Chao at Gaoling, and the camp at Weinan stands empty.' },
        PASS_TOAST,
      ],
    },
    {
      id: 'yanxing_over', trigger: 'week', when: { ...BREAK, serves: { hansui: 'hansui', yanxing: 'hansui' }, ...HEAT3 },
      actions: [{ do: 'join', officer: 'yanxing', faction: 'mateng', city: 'gaoling', troops: 0.3 }],
    },
    {
      id: 'yangqiu_over', trigger: 'week', when: { ...BREAK, serves: { hansui: 'hansui', yangqiu: 'hansui' }, ...HEAT3 },
      actions: [{ do: 'join', officer: 'yangqiu', faction: 'mateng', city: 'gaoling', troops: 0.3 }],
    },

    // Ma Chao's rage: the first time he comes at a camp of Cao Cao's after the break, he comes with everything.
    // (Met on the road instead, it is a field battle like any other, and the rage is spent on it.)
    {
      id: 'rage_words', trigger: 'battle_start', when: { att: 'machao', kind: 'siege', player: true, flag: 'rage' },
      actions: [{ do: 'dialogue', lines: [
        ['narrator', 'First light, and snow. The riders of Xiliang come on without drums, and Ma Chao is a spear\'s length in front of all of them.'],
        ['machao', 'Cao Cao! You took my father with a summons and my uncle with a letter. Come and take me with a sword!', { mood: 'angry' }],
      ] }],
    },
    {
      id: 'rage_battle', trigger: 'battle_start', once: false, when: { att: 'machao', kind: 'siege', player: true, flag: 'rage' },
      actions: [{ do: 'battle', boss: SPLENDID, time: 'dawn', weather: 'snow', title: 'Ma Chao\'s Fury', titleZh: '馬超怒襲', music: 'duel',
        note: '<b>Ma Chao.</b> He has nothing left but his anger. Half beaten, he rallies: keep some strength back.' }],
    },
    {
      id: 'rage_broken', trigger: 'battle_end', when: { att: 'machao', kind: 'siege', player: true, flag: 'rage', loser: 'machao' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'The charge breaks on the wall. Ma Chao is the last man of the west to turn his horse.'],
          ['caocao', 'He fights like Lu Bu, and he reasons like him. I am glad of the second part.'],
        ] },
        { do: 'effects', list: [{ annal: 'Ma Chao came at Cao Cao\'s camp in a rage, and was thrown back from it.' }] },
      ],
    },
    {
      id: 'rage_spent', trigger: 'battle_end', when: { att: 'machao', player: true, flag: 'rage' },
      actions: [{ do: 'unflag', set: 'rage' }, { do: 'ai', faction: 'mateng', aggression: 0.6 }],
    },

    // 7. The pass and the capital. Ma Chao behind a wall, and Pang De.
    {
      id: 'pass_words', trigger: 'battle_start', when: { city: 'tongguan', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'tongguan', lines: [
        ['narrator', 'Tong Pass: the great river on one hand, the mountains on the other, and between them a road wide enough for two carts.'],
        ['caohong', 'Nine days they stood under this gate and shouted what they thought of my family, my lord. Today I answer them.'],
      ] }],
    },
    {
      id: 'splendid', trigger: 'battle_start', once: false, when: { def: 'machao', kind: 'siege', player: true, flag: 'robe_over', any: GATES },
      actions: [{ do: 'battle', boss: SPLENDID, title: 'Ma Chao the Splendid', titleZh: '錦馬超',
        note: '<b>Ma Chao.</b> The best lance in the west, behind a wall. Half beaten, he rallies: keep some strength back.' }],
    },
    {
      id: 'white_horse_words', trigger: 'battle_start', when: { def: 'pangde', kind: 'siege', player: true, any: GATES },
      actions: [{ do: 'dialogue', lines: [
        ['pangde', 'Pang De of Nanan holds this gate for the house of Ma. Send whoever is tired of living.'],
        ['caocao', 'That is the one. Take him alive, if it can be done.'],
      ] }],
    },
    {
      id: 'white_horse', trigger: 'battle_start', once: false, when: { def: 'pangde', kind: 'siege', player: true, any: GATES },
      actions: [{ do: 'battle', boss: WHITE_HORSE, title: 'The White Horse General', titleZh: '白馬將軍',
        note: '<b>Pang De.</b> He does not know how to give ground. Half beaten, he rallies: keep some strength back.' }],
    },
    {
      id: 'pangde_away', trigger: 'battle_end', when: { loser: 'pangde', winnerSide: 'player', kind: 'siege', any: GATES },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'Pang De cuts his way out by the west gate with a broken spear. Nobody who was near him can say how.'],
          ['caocao', 'Let him go. I will have that man yet, and I want him whole.'],
        ] },
        { do: 'effects', list: [{ annal: 'Pang De of Nanan held a gate against the army of Wei, and cut his way out when it fell. Cao Cao asked his name twice.' }] },
      ],
    },
    {
      id: 'pass_falls', trigger: 'capture', when: { city: 'tongguan', to: 'player' },
      actions: [
        { do: 'dialogue', place: 'tongguan', lines: [
          ['narrator', 'The banners of Wei go up over Tong Pass. The road from Luoyang to the old capital is open for the first time in a year.'],
        ] },
        { do: 'effects', list: [{ annal: 'Tong Pass fell to Cao Cao, and the gate of the west was open.' }] },
      ],
    },
    {
      id: 'changan_words', trigger: 'battle_start', when: { city: 'changan', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'changan', lines: [
        ['narrator', 'Chang\'an, the old capital of the Han. Its walls are twenty years out of repair, and the riders of the west hold them.'],
        ['madai', 'My cousin is not at this gate, Cao Cao. I am. It comes to the same thing for the first man up the ladder.'],
      ] }],
    },

    // 8. Ending: Ma Chao flees west with Pang De and Ma Dai. Chang'an falls.
    {
      id: 'west_won', trigger: 'capture', when: { to: 'player', owner: { changan: 'player', tongguan: 'player' } },
      actions: [
        { do: 'dialogue', place: 'changan', lines: [
          ['narrator', 'The west is broken. Ma Chao rides for Liang with Pang De and Ma Dai, and thirty riders left of a hundred thousand.'],
          ['narrator', 'In Chang\'an the generals ask Cao Cao what none of them dared ask at the pass: why he smiled each time another host came to join Ma Chao.'],
          ['caocao', 'The west is wide. If each of them had held his own valley, it would have cost me two years. They came to one place, and it cost one battle.'],
          ['narrator', 'A rider comes in from the east: there is a rising in Hejian, behind the army. And Yang Fu of Liang asks to be heard.'],
        ] },
        { do: 'choice', id: 'guanzhong', kind: 'decision', place: 'changan',
          prompt: 'Ma Chao has gone west into Liang, and there is a rising behind the army in Hejian. What does Cao Cao do?',
          options: [
            { label: 'Turn for home', zh: '歸', history: true, counsel: ['jiaxu', 'The north is the root, my lord. Leave Xiahou Yuan in Chang\'an and go home. The west will keep. A fire in Hejian will not.'],
              effects: [{ flag: 'west_done' }, { flag: 'west_left' }, { remember: 'liang_left' },
                { annal: 'Cao Cao turned for home from Chang\'an, and left Xiahou Yuan to hold the west. Ma Chao was back in Liang within two years.' }] },
            { label: 'Garrison Liang first', zh: '守', counsel: ['yangfu', 'Ma Chao has the courage of Han Xin, my lord, and the Qiang love him. If the army goes home with the west unready, the west is not yours.'],
              effects: [{ flag: 'west_done' }, { flag: 'west_kept' }, { remember: 'liang_guarded' }, { rep: { virtue: 2 } },
                { annal: 'Cao Cao wintered in the west after Tong Pass, and saw the towns of Liang garrisoned before he turned for home.' }],
              actions: [{ do: 'supply', food: -60 }] },
          ] },
      ],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_xuhuang', trigger: 'week', when: { owner: { puban: 'player' }, notFlag: 'rift_done' },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuhuang'], effects: [{ loyalty: ['xuhuang', 6] }, { deed: ['xuhuang', 'Asked for the ford at Puban, and dug in on the far bank before he ate'] }], lines: [
          ['narrator', 'Night at the river. Xu Huang walks his sentry line himself, as he has every night since the crossing.'],
          ['caocao', 'Gongming. Your men dug in on the far bank before they ate. Liang Xing looked for a beach, and found a stockade.'],
          ['xuhuang', 'Camp first and supper after, my lord. I have never lost a fight I was dug in for. I do not want to learn what it is like.'],
          ['caocao', 'Other generals want to win. You want not to lose. Do you know which I would sooner have with a river behind him?'],
          ['xuhuang', 'I can guess, my lord. It is why I asked for the ford.'],
        ] },
      ],
    },
    {
      id: 'night_xuchu', trigger: 'week', when: { flag: 'boat_done', weekGte: 6 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 8] }, { deed: ['xuchu', 'Was named the Tiger Marquis by the men he fought'] }], lines: [
          ['narrator', 'Night. Xu Chu sits by the fire with his left arm in his lap. Since the boat, it has not stopped shaking.'],
          ['caocao', 'Zhongkang. How many arrows were in that saddle?'],
          ['xuchu', 'Mmh. I did not count, my lord. It got heavy. Then it got heavier.'],
          ['caocao', 'Ma Chao asked a prisoner who the big man in the boat was. Over there they call you the Tiger Marquis now.'],
          ['xuchu', 'Mmh. Marquis. Does a marquis get a second supper?'],
        ] },
      ],
    },
    {
      id: 'night_jiaxu', trigger: 'week', when: { flag: 'letter_done' },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'jiaxu'], effects: [{ loyalty: ['jiaxu', 6] }, { deed: ['jiaxu', 'Never wrote a letter of his own to anyone'] }], lines: [
          ['narrator', 'Night. Jia Xu is trimming a lamp. On the table lies a fair copy of the letter to Han Sui, without one blot on it.'],
          ['caocao', 'Wenhe. At Wan you turned a quiet camp on me in one night. Now you turn two friends on each other for me.'],
          ['jiaxu', 'It is the same trick, my lord. A man believes his own eyes before his friend\'s word. I only choose what the eyes are shown.'],
          ['caocao', 'And when somebody shows my eyes such a letter?'],
          ['jiaxu', 'Then I hope you will ask me first, my lord. It is why I never write to anyone.'],
        ] },
      ],
    },

    // The deadline is near.
    {
      id: 'spring_warning', trigger: 'week', when: { week: 22, notFlag: 'west_done' },
      actions: [{ do: 'toast', text: 'Four weeks to spring. If Tong Pass and Chang\'an are not both taken by the end of week 26, the campaign is lost.' }],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    machao: {
      style: 'fierce',
      start: ['Riders of Xiliang! The one in the red robe!', 'For my father, and for my brothers. Forward!'],
      idle: ['Where is he? Find me Cao Cao!', 'The west does not kneel.'],
      duelStart: ['Ma Mengqi of Xiliang. Say your name, {foe}, so that I know whom I have killed.'],
      duelWin: ['Go back and tell Cao Cao who sent you home.'],
      duelHit: ['Good. Again.'],
      musou: ['Splendid Lion Charge!'],
      vs: {
        caocao: { duelStart: ['Cao Cao! I have ridden a thousand li to stand this close to you.'] },
        xuchu: { duelStart: ['So you are the Tiger Marquis. Come, then. Let us see what the name is worth.'] },
        hansui: { duelStart: ['Uncle. You have Cao Cao\'s wine on your breath.'] },
      },
    },
    pangde: {
      style: 'steady',
      start: ['Pang De rides at the young lord\'s right hand.', 'White horse to the front.'],
      idle: ['Hold the line. He will ask for us soon.'],
      duelStart: ['Pang De of Nanan. I do not give ground, {foe}. Do not wait for it.'],
      duelWin: ['Stay down, {foe}.'],
      musou: ['White Horse Charge!'],
      vs: { caocao: { duelStart: ['Lord Cao. My lord wants your head. I have no quarrel with the rest of you.'] } },
    },
    madai: {
      style: 'steady',
      start: ['Hold the wall for my cousin!'],
      idle: ['He will come back for us. He always does.'],
      duelStart: ['Ma Dai of Xiliang. You wanted the other Ma, {foe}. You have this one.'],
      musou: ['Who dares come at me?'],
    },
    chengyi: {
      start: ['Guanzhong rides with Ma Chao!'],
      duelStart: ['Cheng Yi, a lord of Guanzhong. This is my country, {foe}.'],
    },
    liangxing: {
      style: 'fierce',
      start: ['Ride them into the river!'],
      duelStart: ['Liang Xing. You have a river behind you, {foe}. I mean to use it.'],
    },
    hansui: {
      style: 'steady',
      start: ['Steady, Xiliang. Let them come to us.', 'Old men win by waiting.'],
      idle: ['I have seen forty years of this. It ends when one side is tired.'],
      duelStart: ['Han Wenyue. I was fighting on this frontier before you were born, {foe}.'],
      musou: ['Frontier Volley!'],
      vs: { machao: { duelStart: ['Nephew. I held you on my knee. Put the spear down.'] }, caocao: { duelStart: ['Mengde. I had hoped we would only ever talk.'] } },
    },
    yanxing: {
      style: 'proud',
      start: ['Yan Xing rides for the general!'],
      duelStart: ['Yan Xing of Jincheng. Ask Ma Chao about me, {foe}. He still has the scar.'],
      duelWin: ['Another spear broken. Well.'],
      musou: ['Broken Lance!'],
      vs: { machao: { duelStart: ['General. Last time the spear broke. I have brought a better one.'] } },
    },
    yangqiu: {
      start: ['Horse archers, loose as you ride!'],
      duelStart: ['Yang Qiu of Anding. I would sooner not, {foe}. But here we are.'],
    },
    caocao: {
      style: 'proud',
      start: ['Steady. They are fast, not many.', 'The west is brave. Let it be brave against a wall.'],
      idle: ['If that boy lives, I shall have no ground to be buried in.', 'Keep close. Keep the line.'],
      duelStart: ['Cao Mengde. You have heard of me, {foe}. Most of it is true.'],
      musou: ['Hegemon\'s Command!'],
      vs: { machao: { duelStart: ['Ma Teng\'s boy. You ride like Lu Bu. Do you know how he ended?'] }, hansui: { duelStart: ['Wenyue. We should have stayed talking.'] } },
    },
    xuchu: {
      style: 'fierce',
      start: ['Mmh! Behind me, my lord!', 'Fight first. Eat after.'],
      idle: ['Mmh. Cold. Good. I do not get tired in the cold.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      musou: ['The Mad Tiger! Out of my way!'],
      vs: { machao: { duelStart: ['Mmh. You asked for me. Here I am.'] }, pangde: { duelStart: ['Mmh. White horse. My lord wants you alive. Hold still.'] } },
    },
    xiahouyuan: {
      style: 'fierce',
      start: ['Three days\' march in one! Keep up!', 'Archers, mark the horses!'],
      duelStart: ['Xiahou Miaocai. I got here before you did, {foe}. I always do.'],
      musou: ['Divine Volley!'],
    },
    xuhuang: {
      style: 'steady',
      start: ['Dig in, then fight. In that order.'],
      idle: ['Hold the stockade. Let them tire their horses.'],
      duelStart: ['Xu Huang of Hedong. I would sooner do this once, {foe}.'],
      musou: ['Great Axe Cleave!'],
    },
    caoren: {
      style: 'steady',
      start: ['Shields up. Horses do not like shields.'],
      duelStart: ['Cao Zixiao. You will find me hard to move, {foe}.'],
      musou: ['Iron Wall!'],
    },
    zhanghe: {
      style: 'proud',
      start: ['A cavalry fight. How elegant.'],
      duelStart: ['Zhang He of Hejian. I will be quick, {foe}.'],
      duelWin: ['Beautifully done. Next.'],
    },
    caohong: {
      style: 'fierce',
      start: ['Nine days I held my temper. Not today!'],
      duelStart: ['Cao Hong. You shouted at my gate for nine days, {foe}. Now say it to me.'],
    },
    jiaxu: {
      start: ['Let them charge. Then let them wonder why we were ready.'],
      duelStart: ['I am a counsellor, {foe}. I counsel you to look behind you.'],
    },
    wangyi: {
      start: ['For the towns they burned.'],
      duelStart: ['Wang Yi of Tianshui. I have a long memory, {foe}.'],
    },
  },
};
