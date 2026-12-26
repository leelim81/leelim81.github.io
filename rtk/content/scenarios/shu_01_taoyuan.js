// Chronicle, Shu path, Chapter 1: "The Peach Garden" (184-190 AD).
// A man who makes sandals sighs in front of a notice. A butcher shouts at him for it, and a man with a cart of beans
// buys them both a drink. Three of them and five hundred volunteers go to war against the Yellow Turbans; they save a
// teacher who will not be saved, and a general who does not thank them; they win a very small post, and lose it over
// an inspector. Then eighteen lords cannot find one man among them to go out of a gate.
//
// Flags: first_over (Cheng Yuanzhi is dead) · qing_over (Qingzhou is relieved) · cage_over · carriage_over ·
// blood_ready (against Zhang Bao's paper men) · paper_over · jiao_dead · turbans_done · anxi_over · lords_called ·
// wine_over · hulao_won (won).
import { CAST, who } from '../cast.js';

const TURBAN = { armor: '#8a6a2a', trim: '#e8c040', cloth: '#c89a1c' };

// 1. Fifty thousand, and five hundred.
const FIRST_FIGHT = { do: 'fight', att: 'chengyuanzhi', def: 'liubei', road: ['daxing', 'zhuo'], sup: { chengyuanzhi: ['dengmao'], liubei: ['guanyu', 'zhangfei'] } };
const FIRST_WHEN = { notFlag: 'first_over', serves: { chengyuanzhi: 'yellow', liubei: 'shu' } };
const FIRST = [
  { do: 'flag', set: 'first_over' },
  { do: 'dialogue', place: 'ji', lines: [
    ['zoujing', 'Fifty thousand of them, Governor, on Mount Daxing! I have three thousand men, and two hundred of those ran off in the night.'],
    ['liuyan', 'There is a man at the gate called Liu, of the imperial house. We have counted back the generations. It seems that he is my nephew.'],
    ['zoujing', 'How many has he got?'],
    ['liuyan', 'Five hundred. He asks if he may go in front.', { mood: 'wry' }],
  ] },
  { do: 'dialogue', place: 'daxing', lines: [
    ['liubei', 'You have turned your backs on your country! Get down off your horses, and go home to your fields!'],
    ['chengyuanzhi', 'The blue sky is dead! Who is that? Is that a man with sandals round his neck? Deng Mao, go and get me his ears!', { mood: 'angry' }],
    ['zhangfei', 'MINE! That one\'s mine! Out of the way, all of you!'],
  ] },
  { do: 'flag', set: 'first_fight' },
  FIRST_FIGHT,
];
// 2. Qingzhou, with or without the gongs.
const QING_FIGHT = { do: 'fight', att: 'liubei', def: 'guanhai', road: ['pingyuan', 'qingzhou'], sup: { liubei: ['guanyu', 'zhangfei'] } };
// 3. Somebody important is running away.
const JIAO_FIGHT = { do: 'fight', att: 'zhangjiao', def: 'guanyu', road: ['guangzong', 'xindu'], sup: { zhangjiao: ['zhangliang'], guanyu: ['zhangfei', 'liubei'] } };
// 4. Men and horses made of paper.
const PAPER_FIGHT = { do: 'fight', att: 'zhangfei', def: 'zhangbao', road: ['anxi', 'quyang'], sup: { zhangfei: ['liubei', 'guanyu'] } };
// 5. A cup of wine.
const WINE_FIGHT = { do: 'fight', att: 'guanyu', def: 'huaxiong', road: ['suanzao', 'hulao'], sup: {} };
// 6. Three against one, and the one is Lu Bu.
const THREE_FIGHT = { do: 'fight', att: 'zhangfei', def: 'lubu', road: ['suanzao', 'hulao'], sup: { zhangfei: ['guanyu', 'liubei'] } };

// Wherever the war has left them (on a road, or in somebody's prison), the four are together again.
const HOME = (city) => ['liubei', 'guanyu', 'zhangfei', 'jianyong'].map((officer) => ({ do: 'join', officer, faction: 'shu', city, troops: 1 }));

const OATH = { at: 0.45, heal: 0.25, atk: 1.3, def: 1.25, secs: 30, zh: '桃園之誓', en: 'THE SAME DAY OF THE SAME MONTH', line: 'Not today! We said the same day, and it is not today!' };
const HEAVEN = { at: 0.75, heal: 0.15, atk: 1.2, def: 1.1, secs: 20, zh: '黃天當立', en: 'THE YELLOW SKY', line: 'The blue sky is dead! The yellow sky will rise!' };
const PAPER = { at: 0.55, heal: 0.25, atk: 1.3, def: 1.2, secs: 25, zh: '黑風鬼兵', en: 'THE BLACK WIND', line: 'Come out of the dark, my children! Come out and eat!' };
const RENZHONG = { at: 0.6, heal: 0.15, atk: 1.25, def: 1.2, secs: 30, zh: '人中呂布', en: 'AMONG MEN, LU BU', line: 'Three of you! Good! I was beginning to be bored!' };

export default {
  id: 'shu_01_taoyuan',
  path: 'shu',
  chapter: 1,
  title: 'The Peach Garden',
  zh: '桃園結義',
  year: 184,
  season: 'Spring',
  player: 'shu',
  act: { n: 1, zh: '桃園之誓', en: 'The Oath' },
  // the novel's own chapter 1
  couplet: { zh: '宴桃園豪傑三結義　斬黃巾英雄首立功', en: 'In a peach garden, three brave men swear to be brothers. Against the Yellow Scarves, they win their first fight.' },
  blurb: 'A seller of sandals, a man with a cart of beans, and a man with a wine shop and a peach garden. The empire is falling down. They think that somebody ought to do something.',
  region: { lon: [111.8, 119.6], lat: [34.0, 41.0] },
  camera: { city: 'zhuo', distance: 60 },
  resources: { gold: 70, food: 190 },
  castleScale: 0.78,
  ending: { victory: { zh: '三英戰呂布', city: 'hulao' }, defeat: { zh: '義旗初折', city: 'zhuo' } },

  factions: {
    shu: { id: 'shu', name: 'Liu Bei', title: 'The Volunteers', zh: '劉', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'zhuo', ai: 'player' },
    han: { id: 'han', name: 'The Han', title: 'The Imperial Army', zh: '漢', ruler: 'luzhi', color: '#9c2a2a', color2: '#e8b0a0', major: false, capital: 'ji', ai: 'passive' },
    yellow: { id: 'yellow', name: 'Zhang Jiao', title: 'The Yellow Turbans', zh: '黃', ruler: 'zhangjiao', color: '#d8b02a', color2: '#ffe88a', major: true, capital: 'guangzong', ai: 'normal', aggression: 0.4, graceWeeks: 6, maxPlans: 1, maxAttackers: 2 },
    lords: { id: 'lords', name: 'Yuan Shao', title: 'The Eighteen Lords', zh: '袁', ruler: 'yuanshao', color: '#d9782a', color2: '#f5c08a', major: false, capital: 'suanzao', ai: 'passive' },
    dong: { id: 'dong', name: 'Dong Zhuo', title: 'The Chancellor', zh: '董', ruler: 'dongzhuo', color: '#8a3fc2', color2: '#cfa0f0', major: false, capital: 'hulao', ai: 'passive' },
  },
  relations: [['shu', 'han', 'ally'], ['shu', 'lords', 'ally'], ['han', 'lords', 'ally'], ['shu', 'dong', 'neutral'], ['han', 'dong', 'neutral'], ['lords', 'dong', 'neutral'], ['yellow', 'lords', 'neutral'], ['yellow', 'dong', 'neutral']],

  cities: [
    { id: 'zhuo', name: 'Zhuo', zh: '涿郡', lon: 115.9, lat: 39.55, size: 2, kind: 'city', role: 'market', owner: 'shu', fort: 3 },
    { id: 'ji', name: 'Youzhou', zh: '幽州', lon: 117.1, lat: 40.2, size: 2, kind: 'city', role: 'metro', owner: 'han', fort: 4 },
    { id: 'daxing', name: 'Mount Daxing', zh: '大興山', lon: 114.7, lat: 39.75, size: 1, kind: 'camp', role: 'camp', owner: 'yellow', fort: 1 },
    { id: 'anxi', name: 'Anxi', zh: '安喜', lon: 115.4, lat: 38.45, size: 1, kind: 'city', role: 'village', owner: 'yellow', fort: 1 },
    { id: 'quyang', name: 'Quyang', zh: '曲陽', lon: 114.05, lat: 38.35, size: 2, kind: 'city', role: 'city', owner: 'yellow', fort: 2 },
    { id: 'xindu', name: 'Lu Zhi\'s Camp', zh: '盧植營', lon: 116.0, lat: 37.45, size: 1, kind: 'camp', role: 'camp', owner: 'han', fort: 5 },
    { id: 'julu', name: 'Julu', zh: '鉅鹿', lon: 114.6, lat: 37.2, size: 2, kind: 'city', role: 'granary', owner: 'yellow', fort: 2 },
    { id: 'guangzong', name: 'Guangzong', zh: '廣宗', lon: 115.55, lat: 36.45, size: 3, kind: 'city', role: 'city', owner: 'yellow', fort: 3 },
    { id: 'pingyuan', name: 'Pingyuan', zh: '平原', lon: 117.1, lat: 37.6, size: 1, kind: 'city', role: 'farm', owner: 'yellow', fort: 2 },
    { id: 'qingzhou', name: 'Qingzhou', zh: '青州', lon: 118.4, lat: 36.9, size: 2, kind: 'city', role: 'city', owner: 'han', fort: 4 },
    { id: 'suanzao', name: 'Suanzao', zh: '酸棗', lon: 114.4, lat: 35.3, size: 2, kind: 'camp', role: 'camp', owner: 'lords', fort: 3 },
    { id: 'hulao', name: 'Hulao Gate', zh: '虎牢關', lon: 113.0, lat: 34.75, size: 3, kind: 'gate', role: 'gate', owner: 'dong', fort: 5 },
  ],
  roads: [
    ['zhuo', 'ji'], ['zhuo', 'daxing'], ['zhuo', 'anxi'], ['anxi', 'quyang', { lock: 'wind_down', by: 'yellow' }], ['anxi', 'xindu'], 
    ['xindu', 'guangzong', { lock: 'ring_broken', by: 'yellow' }], ['xindu', 'julu'], ['xindu', 'pingyuan'], ['quyang', 'julu', { lock: 'wind_down', by: 'yellow' }], ['julu', 'guangzong', { lock: 'ring_broken', by: 'yellow' }], ['pingyuan', 'qingzhou'],
    ['guangzong', 'suanzao', { lock: 'lords_called', by: 'lords' }], ['suanzao', 'hulao', { lock: 'never', by: 'dong' }],
  ],

  officers: [
    { id: 'liubei', faction: 'shu', city: 'zhuo', lv: 8, quote: 'I make sandals. But I have read that my ancestor was an emperor, and I cannot seem to put it down.' },
    { id: 'guanyu', faction: 'shu', city: 'zhuo', lv: 9, quote: 'A man in Xie thought that nobody would stop him. I stopped him. For six years since, I have pushed a cart of beans.' },
    { id: 'zhangfei', faction: 'shu', city: 'zhuo', lv: 9, quote: 'I\'ve got a house, a field, a whole well full of pork, and no patience at all!' },
    { ...CAST.jianyong, faction: 'shu', city: 'zhuo', lv: 6 },
    // the Han
    { ...CAST.zoujing, faction: 'han', city: 'ji', lv: 7 },
    { ...CAST.luzhi, faction: 'han', city: 'xindu', lv: 11, hold: true, elusive: true },
    { id: 'dongzhuo', faction: null, status: 'hidden', city: 'xindu', lv: 11, find: 'story', elusive: true },
    // the Way of Great Peace
    { id: 'zhangjiao', faction: 'yellow', city: 'guangzong', lv: 10, hold: true, elusive: true, quote: 'An old man with green eyes gave me three books. He told me that I would die if I used them badly.' },
    { id: 'zhangliang', faction: 'yellow', city: 'guangzong', lv: 8, hold: true },
    { id: 'zhangbao', faction: 'yellow', city: 'quyang', lv: 8, hold: true, elusive: true },
    { ...CAST.chengyuanzhi, faction: 'yellow', city: 'daxing', lv: 6, hold: true, elusive: true },
    { ...CAST.dengmao, faction: 'yellow', city: 'daxing', lv: 5, hold: true, elusive: true },
    { id: 'gongdu', faction: 'yellow', city: 'anxi', lv: 5 },
    { id: 'zhoucang', faction: 'yellow', city: 'julu', lv: 7, elusive: true, quote: 'I can carry a thousand pounds and swim with it. I have not found anything worth carrying.' },
    { id: 'peiyuanshao', faction: 'yellow', city: 'julu', lv: 5 },
    { id: 'guanhai', faction: 'yellow', city: 'pingyuan', lv: 8, elusive: true, hold: true },
    // the lords, six years on
    { id: 'yuanshao', faction: 'lords', city: 'suanzao', lv: 9, hold: true },
    { id: 'yuanshu', faction: 'lords', city: 'suanzao', lv: 8, hold: true },
    { id: 'gongsunzan', faction: 'lords', city: 'suanzao', lv: 10, hold: true },
    { id: 'caocao', faction: 'lords', city: 'suanzao', lv: 10, hold: true },
    { id: 'huaxiong', faction: 'dong', city: 'hulao', lv: 11, hold: true, elusive: true },
    { id: 'lubu', faction: 'dong', city: 'hulao', lv: 15, hold: true, elusive: true },
  ],
  npcs: [
    who('zhangshiping'), who('duyou', 'han'), who('liuyan', 'han'),
    { id: 'zuofeng', name: 'Zuo Feng', zh: '左豐', faction: 'han', look: { body: 'slim', skin: '#ecc7a2', armor: '#7a2a5a', trim: '#d4af37', cloth: '#4a1a3a', helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: false } },
  ],

  items: ['twinswords', 'greendragon', 'serpentspear', 'bookofpeace'],
  treasury: [],

  objectives: {
    text: 'Break the Yellow Turbans: take Quyang and Guangzong.',
    win: [{ type: 'flag', flag: 'hulao_won', towns: ['quyang', 'guangzong'], text: 'Break the Yellow Turbans, and answer the lords when they call' }],
    lose: [
      { type: 'lose_city', city: 'zhuo', notFlag: 'turbans_done', text: 'Zhuo is burning, and the peach garden with it. Three men swore an oath there in the spring. It is not yet summer.' },
      { type: 'deadline', week: 30, notFlag: 'turbans_done', text: 'The Yellow Turbans have been put down, by other people. Three men go home to Zhuo, and one of them picks up a sandal, and looks for the needle.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.7 }, normal: { enemyPower: 1.0 }, hard: { enemyPower: 1.12 } },

  story: {
    victory: 'A hundred thousand men saw it, and every one of them told it differently. There had been eighteen lords on that field, and nobody ever told a story about the lords.',
    teaser: 'Next: an old man in Xu has a province that he would like to give away, and only one person in the empire will not take it.',
    defeat: 'They had said that they would die on the same day of the same month. They had not really thought that it would be this one.',
  },

  events: [
    // ───────── the notice ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '184. For ten years the eunuchs have sold the offices of the Han to anyone with the money. Now it is spring, and nobody has sown anything.',
          'In Julu a healer called Zhang Jiao has half a million followers. On one day they all put on yellow scarves, and the north catches fire.',
          'At Zhuo a notice goes up on the gate, asking for volunteers. A man with a bundle of straw sandals reads it, and sighs.',
        ] },
        { do: 'dialogue', place: 'zhuo', lines: [
          ['zhangfei', 'A big man like you, and he stands there and SIGHS? Why aren\'t you out fighting for your country?', { mood: 'angry' }],
          ['liubei', 'I am Liu Bei, of the blood of the Han. I want to end this, and give the people peace. I have eleven pairs of sandals. So I sighed.'],
          ['zhangfei', 'Zhang Fei! Yide! I sell wine and kill pigs, and I\'ve got money! Come and have a drink, and we\'ll spend it all on soldiers!', { mood: 'wry' }],
          ['narrator', 'In the wine shop a very tall man puts down a cart. He has a face like a ripe date, and the longest beard that either of them has ever seen.'],
          ['guanyu', 'Wine, quickly. I am going into the city to join the army.'],
          ['zhangfei', 'So it was you that had my stone off the well! I hang my pork down there! "Whoever lifts this can have the meat," I wrote!'],
          ['guanyu', 'It was good meat. The stone was in the way.', { mood: 'wry' }],
        ] },
        { do: 'narrate', scene: 'garden', lines: [
          'Behind Zhang Fei\'s house there is a peach garden, all in flower. They kill a black ox and a white horse, and light the incense, and kneel.',
          '"We three were not born on the same day of the same month of the same year. We ask only to die on one."',
        ] },
        { do: 'dialogue', place: 'zhuo', scene: 'garden', lines: [
          ['liubei', 'Then I am the eldest. ...I have never been the eldest of anything.', { mood: 'grave' }],
          ['guanyu', 'Brother.', { mood: 'grave' }],
          ['zhangfei', 'Big brother! Second brother! That\'s enough kneeling! Who\'s going to help me eat this ox?'],
          ['zhangshiping', 'Excuse me. I sell horses in the north, only there is a war in the way. I saw your smoke. How many men have you got?'],
          ['liubei', 'Three today. Five hundred, the day after tomorrow. They are brave men, sir. But we have no horses, and no blades.'],
          ['zhangshiping', 'Then take mine. Fifty good horses, some silver, a thousand pounds of steel. The yellow scarves would have had them off me by the next hill.'],
        ] },
        { do: 'choice', id: 'steel', kind: 'decision', place: 'zhuo',
          prompt: 'A thousand pounds of steel, and one smith in Zhuo. It will make three great weapons for three men, or five hundred plain spears.',
          options: [
            { label: 'Three weapons, with names', zh: '鑄', set: 'steel_names', history: true, counsel: ['zhangfei', 'Eighteen feet long! EIGHTEEN! I\'ve always wanted something I couldn\'t get through a door!'],
              effects: [{ annal: 'The best smith in Zhuo made a pair of swords for Liu Bei, the Green Dragon for Guan Yu, and for Zhang Fei a spear eighteen feet long.' }],
              actions: [
                { do: 'item', item: 'twinswords', to: 'liubei' }, { do: 'item', item: 'greendragon', to: 'guanyu' }, { do: 'item', item: 'serpentspear', to: 'zhangfei' },
                { do: 'dialogue', place: 'zhuo', lines: [
                  ['guanyu', 'Eighty-two pounds. It is a little light.', { mood: 'wry' }],
                  ['liubei', 'The men have hoes, Yunchang.'],
                  ['guanyu', 'Then I shall walk in front of them.'],
                ] },
                { do: 'toast', text: 'The three great weapons are made: Twin Swords, Green Dragon, and Serpent Spear.' },
              ] },
            { label: 'Five hundred spears', zh: '兵', set: 'steel_men', counsel: ['jianyong', 'You used to say, under that mulberry tree, that you would ride in a carriage with a feather roof. You never said who was going to pull it.'],
              effects: [{ rep: { virtue: 2 } }, { annal: 'Liu Bei had the steel made into five hundred plain spears. The three brothers went to their first battle with borrowed swords.' }],
              actions: [
                { do: 'rally', in: 'zhuo', faction: 'shu', troops: 0.5 }, { do: 'supply', gold: 40, food: 60 },
                { do: 'flag', set: 'weapons_owed' },
                { do: 'dialogue', place: 'zhuo', lines: [
                  ['zhangfei', 'And what do I get? What do I hit them with?', { mood: 'angry' }],
                  ['liubei', 'What did you use on the pigs?'],
                  ['zhangfei', '...Hah! The long cleaver! Why didn\'t I think of that?', { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'Every volunteer has a real spear: full ranks. The smith keeps back a little steel, in case.' },
              ] },
          ] },
        { do: 'objective', text: 'Cheng Yuanzhi is coming down from Mount Daxing. Hold Zhuo.' },
      ],
    },
    // ───────── the first battle ─────────
    // (it comes in week 2, or the moment the first of the three rides for the mountain: the mountain cannot be taken before it)
    { id: 'first_march', trigger: 'march', when: { player: true, through: 'daxing', ...FIRST_WHEN }, actions: FIRST },
    { id: 'first', trigger: 'week', when: { weekGte: 2, ...FIRST_WHEN }, actions: FIRST },
    { id: 'first_again', trigger: 'week', once: false, when: { flag: 'first_fight' }, actions: [FIRST_FIGHT] },
    {
      id: 'first_battle', trigger: 'battle_start', once: false, when: { att: 'chengyuanzhi', def: 'liubei', flag: 'first_fight' },
      actions: [{ do: 'battle', hero: OATH, foePower: 0.75, time: 'day', place: 'pass', weather: 'leaves', fate: 'slain', loseFate: 'fled', title: 'Five Hundred against Fifty Thousand', titleZh: '初陣', music: 'duel' }],
    },
    {
      id: 'first_won', trigger: 'battle_end', when: { att: 'chengyuanzhi', def: 'liubei', flag: 'first_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'first_fight' },
        { do: 'status', officer: 'dengmao', status: 'dead' }, { do: 'status', officer: 'chengyuanzhi', status: 'dead' },
        { do: 'owner', city: 'daxing', faction: 'shu' },
        { do: 'effects', list: [{ deed: ['zhangfei', 'Killed Deng Mao with the first thrust of the first battle.'] }, { deed: ['guanyu', 'Cut Cheng Yuanzhi in two at Mount Daxing.'] }, { annal: 'At Mount Daxing five hundred volunteers met fifty thousand Turbans. Zhang Fei took one general, and Guan Yu the other. The rest sat down.' }] },
        { do: 'dialogue', place: 'daxing', lines: [
          ['narrator', 'It is over as fast as it can be told. Fifty thousand men look at two horses with nobody on them, and begin to throw down their spears.'],
          ['zhangfei', 'What, is that all? Is that all there is to it? Why doesn\'t everybody do this?'],
          ['liubei', 'They are farmers, Yide. ...Let them go home. And give them something to eat first, or they will only have to come back.', { mood: 'grave' }],
        ] },
        { do: 'objective', text: 'Take Anxi and Julu. A black wind lies on the Quyang road, and Lu Zhi\'s trench is all round Guangzong.', towns: ['anxi', 'julu'], then: 'A black wind lies on the Quyang road, and Lu Zhi\'s trench is all round Guangzong. Fill the ranks, and wait for word.' },
        { do: 'toast', text: 'Mount Daxing is yours, and the men there with it.' },
      ],
    },
    {
      id: 'weapons', trigger: 'week', when: { since: { first_over: 1 }, flag: 'weapons_owed', notFlag: 'first_fight' },
      actions: [
        { do: 'item', item: 'twinswords', to: 'liubei' }, { do: 'item', item: 'greendragon', to: 'guanyu' }, { do: 'item', item: 'serpentspear', to: 'zhangfei' },
        { do: 'dialogue', place: 'zhuo', lines: [
          ['zhangshiping', 'The smith had a little left over. And after Daxing people keep coming in with ploughshares, and asking what else he needs.'],
          ['zhangfei', 'Eighteen feet! Big brother, look! Look at the end of it! It WIGGLES!', { mood: 'wry' }],
        ] },
        { do: 'toast', text: 'The three great weapons are made after all: Twin Swords, Green Dragon, and Serpent Spear.' },
      ],
    },
    // ───────── Qingzhou ─────────
    {
      id: 'qingzhou', trigger: 'week', when: { weekGte: 3, notFlag: 'first_fight', serves: { guanhai: 'yellow' } },
      actions: [
        { do: 'flag', set: 'qing_over' },
        { do: 'dialogue', place: 'ji', lines: [
          ['liuyan', 'A letter from Qingzhou, nephew. The Turbans have been round the walls for a month. The Inspector writes that he has started on the horses.'],
          ['zoujing', 'Since Daxing I have five thousand men, and not one of them has ever fought anybody. Take them. I will come too. I am sick of this desk.'],
          ['liubei', 'Nor had mine, sir, a month ago. They will learn. I am only sorry that they must.'],
        ] },
        { do: 'join', officer: 'zoujing', faction: 'shu', city: 'zhuo', troops: 0.8 },
        { do: 'choice', id: 'gongs', kind: 'decision', place: 'qingzhou',
          prompt: 'There are ten of them to every one of us, and there is a hill on either side of the road. How do we go at them?',
          options: [
            { label: 'Run away, and beat the gongs', zh: '伏', set: 'gongs_trap', history: true, counsel: ['guanyu', 'A thousand men behind the left hill, with me. A thousand behind the right, with Yide. You will run, Brother. At the gongs, turn round.'],
              effects: [{ flag: 'gongs' }, { annal: 'At Qingzhou, Liu Bei ran away for two li. Then somebody beat a gong, and there was a brother on either side of the road.' }],
              actions: [{ do: 'losses', officer: 'guanhai', troops: 0.6 }] },
            { label: 'Straight up the road', zh: '正', set: 'gongs_none', counsel: ['zhangfei', 'Gongs? Hills? Big brother, they\'re standing right THERE! They\'re all looking at us! Let\'s just go and hit them!'],
              effects: [{ deed: ['zhangfei', 'Led the charge up the Qingzhou road, against ten to one.'] }, { annal: 'At Qingzhou, Liu Bei went straight up the road at ten times his numbers. Zhang Fei always said that it was his idea, and it was.' }],
              actions: [{ do: 'level', officer: 'zhangfei', add: 1 }, { do: 'level', officer: 'guanyu', add: 1 }, { do: 'toast', text: 'Zhang Fei and Guan Yu rise a level. They will need it.' }] },
          ] },
        { do: 'flag', set: 'qing_fight' },
        QING_FIGHT,
      ],
    },
    { id: 'qing_again', trigger: 'week', once: false, when: { flag: 'qing_fight' }, actions: [QING_FIGHT] },
    {
      id: 'qing_battle', trigger: 'battle_start', once: false, when: { att: 'liubei', def: 'guanhai', flag: 'qing_fight' },
      actions: [{ do: 'battle', hero: OATH, foePower: 0.95, time: 'dawn', place: 'pass', fate: 'fled', loseFate: 'fled', title: 'The Gongs behind the Hill', titleZh: '青州解圍', music: 'duel' }],
    },
    {
      id: 'qing_won', trigger: 'battle_end', when: { att: 'liubei', def: 'guanhai', flag: 'qing_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'qing_fight' },
        { do: 'supply', gold: 60, food: 140 },
        { do: 'effects', list: [{ rep: { virtue: 2 } }, { annal: 'Liu Bei relieved Qingzhou. The city opened its stores to his men, and there were still two horses.' }] },
        { do: 'dialogue', place: 'qingzhou', lines: [
          ['liubei', 'My teacher Lu Zhi is at Guangzong, facing Zhang Jiao himself. He taught me to read, and got small thanks for it. Now I can go and help him.'],
        ] },
        { do: 'toast', text: 'Qingzhou is saved, and gives you 60 gold and 140 food.' },
      ],
    },
    // ───────── the cage ─────────
    {
      id: 'cage', trigger: 'week', when: { since: { qing_over: 1 }, notFlag: 'qing_fight' },
      actions: [
        { do: 'flag', set: 'cage_over' },
        { do: 'dialogue', place: 'xindu', lines: [
          ['luzhi', 'Xuande! You were always at the back, looking at the horses. ...I have Zhang Jiao penned in at Guangzong. One more month, and it is finished.'],
          ['zuofeng', 'His Majesty has sent me to see how the war is going, General. It is a long road. One has expenses.'],
          ['luzhi', 'The army is short of rice, sir. I have nothing over for the Emperor\'s eunuchs.', { mood: 'grave' }],
          ['zuofeng', 'What a pity. His Majesty will be so disappointed.', { mood: 'wry' }],
        ] },
        { do: 'narrate', lines: [
          'Ten days later the brothers meet a column on the Julu road. In the middle is a cart, and on the cart a cage, and in the cage is Lu Zhi.',
        ] },
        { do: 'dialogue', place: 'xindu', lines: [
          ['zhangfei', 'Stand still, the lot of you! Where\'s the key? No key? Then I don\'t need a key!', { mood: 'angry' }],
          ['luzhi', 'Yide, put that down. If you kill these men, then I am a rebel, and he was right. The court will hear me in the end.'],
        ] },
        { do: 'choice', id: 'cage', kind: 'decision', place: 'xindu',
          prompt: 'Zhang Fei has one hand on the lock. The guards have gone quite white. What does Liu Bei do for his teacher?',
          options: [
            { label: 'Hold Zhang Fei\'s arm', zh: '止', set: 'cage_held', history: true, counsel: ['guanyu', 'He has said that he will go to the court and answer. Let him keep his word, Brother. I would do the same.'],
              effects: [{ rep: { virtue: 1 } }, { annal: 'Zhang Fei would have broken Lu Zhi\'s cage open on the road. Liu Bei held his arm until the cart was out of sight. It took both hands.' }],
              actions: [
                { do: 'dialogue', place: 'xindu', lines: [
                  ['liubei', 'Do they give you enough water, sir?', { mood: 'grief' }],
                  ['luzhi', 'Quite enough. Stand up straight, Xuande. People are looking at you now.', { mood: 'grave' }],
                ] },
                { do: 'rally', in: ['zhuo', 'anxi', 'daxing'], faction: 'shu', troops: 0.25 },
                { do: 'toast', text: 'Many of Lu Zhi\'s men will not serve whoever comes next. They come over to you.' },
              ] },
            { label: 'Bear witness for him', zh: '證', set: 'cage_witness', counsel: ['jianyong', 'It will cost every coin that they gave us at Qingzhou. Clerks do not take beans. I will go. Clerks like to be made to laugh.'],
              if: { resourceAtLeast: { gold: 60 } },
              effects: [{ flag: 'luzhi_vouched' }, { rep: { virtue: 3 } }, { annal: 'Liu Bei spent all that he had to have his teacher\'s case written down, and put in front of somebody. A year later somebody read it.' }],
              actions: [{ do: 'supply', gold: -60 }, { do: 'dialogue', place: 'xindu', lines: [
                ['luzhi', 'Every man who saw it, and signed? And what did you pay for this with?'],
                ['liubei', 'It was only money, sir. You were my teacher.', { mood: 'wry' }],
                ['luzhi', 'You never got one page of the Odes by heart, Xuande. I see now that I set you the wrong examination.', { mood: 'grief' }],
              ] }] },
          ] },
        { do: 'status', officer: 'luzhi', status: 'reserve' },
        { do: 'join', officer: 'dongzhuo', faction: 'han', city: 'xindu', troops: 0.6 },
        { do: 'succeed', faction: 'han', ruler: 'dongzhuo' },
        { do: 'toast', text: 'A new general takes over Lu Zhi\'s army. His name is <b>Dong Zhuo</b>.' },
      ],
    },
    // ───────── the man in the carriage ─────────
    {
      id: 'carriage', trigger: 'week', when: { since: { cage_over: 1 }, serves: { zhangjiao: 'yellow', guanyu: 'shu' } },
      actions: [
        { do: 'flag', set: 'carriage_over' },
        { do: 'dialogue', place: 'xindu', scene: 'pass', lines: [
          ['narrator', 'On the way home they hear shouting behind the hills. The whole plain is yellow. In front of it, going very fast, is an army of the Han.'],
          ['guanyu', 'They have a big banner in the middle. "Zhang Jiao, General of Heaven."'],
          ['liubei', 'Then that is where we are going. Whoever that is, he is one of ours.'],
          ['zhangjiao', 'The blue sky is dead. I told them so for ten years, quite gently, with a bowl of water in my hand. Nobody ran from me then.'],
        ] },
        { do: 'losses', officer: 'zhangjiao', troops: 0.6, hp: 0.8 }, // he has been chasing the Han since morning
        { do: 'flag', set: 'jiao_fight' },
        JIAO_FIGHT,
      ],
    },
    { id: 'jiao_again', trigger: 'week', once: false, when: { flag: 'jiao_fight' }, actions: [JIAO_FIGHT] },
    {
      id: 'jiao_battle', trigger: 'battle_start', once: false, when: { att: 'zhangjiao', def: 'guanyu', flag: 'jiao_fight' },
      actions: [{ do: 'battle', hero: OATH, boss: HEAVEN, foePower: 0.6, retreatAt: 0.5, time: 'dusk', place: 'pass', fate: 'fled', loseFate: 'fled', title: 'The General of Heaven', titleZh: '天公將軍', music: 'duel',
        note: '<b>Zhang Jiao calls down lightning.</b> Watch the ground, and keep moving. Half beaten, he gets a second wind.' }],
    },
    {
      id: 'jiao_won', trigger: 'battle_end', when: { att: 'zhangjiao', def: 'guanyu', flag: 'jiao_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'jiao_fight' }, { do: 'flag', set: 'ring_broken' },
        { do: 'losses', officers: ['zhangjiao', 'zhangliang'], troops: 0.6 },
        { do: 'dialogue', place: 'xindu', lines: [
          ['narrator', 'The Yellow Turbans go back fifty li. The general whom they have saved gets down out of his carriage. It takes him some time.'],
          ['dongzhuo', 'Well! Well fought. And what offices do you three hold?'],
          ['liubei', 'None, sir.'],
          ['narrator', 'Dong Zhuo looks at him, and then at his shoes. Then he turns round, without saying anything, and goes in to his dinner.'],
          ['zhangfei', 'We bled for that? For THAT? Let go of me! I\'m only going to have a word with his neck!', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'dong', kind: 'reaction', place: 'xindu',
          prompt: 'Zhang Fei has got as far as the tent rope, with Guan Yu holding on to his belt.',
          options: [
            { label: 'Three we are, and three we go', zh: '去', set: 'dong_left', history: true, counsel: ['guanyu', 'There is no honour in that tent, Brother, and none to be had by killing what sits in it. Let us go.'],
              effects: [{ bond: ['guanyu', 'zhangfei', 'friend'] }, { loyalty: ['guanyu', 4] }, { annal: 'They saved Dong Zhuo\'s life. When he heard that they held no office, he would not speak to them. Zhang Fei was carried away from his tent.' }],
              actions: [{ do: 'dialogue', place: 'xindu', lines: [
                ['liubei', 'He has an appointment from the court. If you kill him we are rebels. If you must go, then we three go together, somewhere else.'],
                ['zhangfei', 'I should\'ve done it. ...You remember that, both of you! When he\'s grown too big to hit, you remember I said so!', { mood: 'grave' }],
              ] }] },
            { label: 'Let him shout', zh: '罵', set: 'dong_shouted', counsel: ['jianyong', 'Only shout, Yide. No touching. I will hold your spear. Dear me, it is heavy.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['zhangfei', 6] }, { annal: 'They saved Dong Zhuo\'s life, and he would not speak to them. So Zhang Fei stood outside his tent, and spoke to him, until it was dark.' }],
              actions: [
                { do: 'level', officer: 'zhangfei', add: 1 },
                { do: 'dialogue', place: 'xindu', lines: [
                  ['zhangfei', 'Eleven pounds of pork a day, for thirty years! And not one word of thanks in the whole of it! I\'ve hung better on a hook!', { mood: 'angry' }],
                  ['narrator', 'The whole of the Han army comes out of its tents to listen. Dong Zhuo is seen to have closed the flap.'],
                ] },
                { do: 'toast', text: 'Zhang Fei feels a great deal better: he rises a level.' },
              ] },
          ] },
        { do: 'objective', text: 'The trench is broken, and the road to Guangzong is open. Take Quyang from Zhang Bao, and Guangzong from Zhang Jiao.' },
      ],
    },
    // ───────── paper men ─────────
    {
      id: 'paper', trigger: 'week', when: { since: { carriage_over: 1 }, notFlag: 'jiao_fight', serves: { zhangbao: 'yellow', zhangfei: 'shu' }, owner: { quyang: 'yellow' } },
      actions: [
        { do: 'flag', set: 'paper_over' },
        { do: 'dialogue', place: 'quyang', scene: 'storm', lines: [
          ['narrator', 'Before Quyang, Zhang Bao lets down his hair, and points a sword. It goes dark at noon. Out of a black cloud come horsemen without number.'],
          ['zhangfei', 'I put my spear through one, big brother, and there was nothing in it! It rustled! Like a lantern!', { mood: 'grave' }],
          ['liubei', 'The men will not go back in, and I cannot find it in me to order them. I was afraid in there myself.'],
        ] },
        { do: 'choice', id: 'blood', kind: 'decision', place: 'quyang',
          prompt: 'They are only paper. But it is very hard to remember that in the dark, when they are coming at you. How do we fight a ghost?',
          options: [
            { label: 'Buckets of blood, on the hill', zh: '破', set: 'blood_hill', history: true, counsel: ['guanyu', 'The blood of pigs, sheep and dogs. In Xie they throw it on a haunted house. Give me five hundred men with buckets, and that hill.'],
              if: { resourceAtLeast: { food: 40 } },
              actions: [{ do: 'supply', food: -40 }],
              effects: [{ flag: 'blood_ready' }, { annal: 'At Quyang, Zhang Bao called up a black wind full of riders. Liu Bei\'s men emptied buckets of blood on it, and it came down as wet paper.' }] },
            { label: 'I go in first, by myself', zh: '先', set: 'blood_none', counsel: ['zhangfei', 'If you go, I go! I\'m not scared of them! I just don\'t like it when they\'ve got no FACES!'],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['zhangfei', 5] }, { loyalty: ['guanyu', 5] }, { annal: 'At Quyang, Liu Bei walked into Zhang Bao\'s black cloud alone, tearing up paper horsemen, and calling out to his men what they were made of.' }],
              actions: [{ do: 'level', officer: 'liubei', add: 1 }, { do: 'rally', in: ['anxi', 'zhuo', 'daxing'], faction: 'shu', troops: 0.25 }] },
          ] },
        { do: 'flag', set: 'paper_fight' },
        PAPER_FIGHT,
      ],
    },
    { id: 'paper_again', trigger: 'week', once: false, when: { flag: 'paper_fight' }, actions: [PAPER_FIGHT] },
    {
      id: 'paper_battle', trigger: 'battle_start', once: false, when: { att: 'zhangfei', def: 'zhangbao', flag: 'paper_fight', notFlag: 'blood_ready' },
      actions: [{ do: 'battle', hero: OATH, boss: PAPER, foePower: 1.05, time: 'night', weather: 'rain', place: 'camp', fate: 'fled', loseFate: 'fled', title: 'Paper Men', titleZh: '撒豆成兵', music: 'duel' }],
    },
    {
      id: 'paper_blood', trigger: 'battle_start', once: false, when: { att: 'zhangfei', def: 'zhangbao', flag: 'blood_ready', serves: { zhangbao: 'yellow' } },
      actions: [{ do: 'battle', hero: OATH, foePower: 0.8, time: 'dusk', weather: 'rain', place: 'camp', fate: 'fled', loseFate: 'fled', title: 'Buckets on the Hill', titleZh: '破妖術', music: 'duel' }],
    },
    {
      id: 'paper_won', trigger: 'battle_end', when: { att: 'zhangfei', def: 'zhangbao', flag: 'paper_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'paper_fight' }, { do: 'flag', set: 'wind_down' },
        { do: 'losses', officer: 'zhangbao', troops: 0.35 }, { do: 'fort', city: 'quyang', add: -2 },
        { do: 'dialogue', place: 'quyang', lines: [
          ['narrator', 'When the light comes back the field is covered with small horses cut out of yellow paper, and beans. Zhang Bao has an arrow in his left arm.'],
          ['zhangfei', 'Beans! Second brother, look! They\'re yours!', { mood: 'wry' }],
        ] },
        { do: 'toast', text: 'Zhang Bao is penned in at Quyang with a third of his men. <b>Take it.</b>' },
      ],
    },
    {
      id: 'quyang_taken', trigger: 'capture', when: { city: 'quyang', to: 'player' },
      actions: [
        { do: 'status', officer: 'zhangbao', status: 'dead' },
        { do: 'dialogue', place: 'quyang', lines: [
          ['narrator', 'The gate opens from inside. A man called Yan Zheng comes out, with something in a yellow cloth. Zhang Bao had told them that bread was near.'],
          ['liubei', 'How long did you believe him?'],
          ['narrator', '"Until this morning," says Yan Zheng.'],
        ] },
        { do: 'effects', list: [{ annal: 'Zhang Bao, General of Earth, was killed at Quyang by his own hungry men.' }] },
      ],
    },
    // ───────── Guangzong ─────────
    {
      id: 'jiao_dies', trigger: 'week', when: { since: { carriage_over: 4 }, notFlag: 'jiao_fight', serves: { zhangjiao: 'yellow' }, owner: { guangzong: 'yellow' } },
      actions: [
        { do: 'flag', set: 'jiao_dead' },
        { do: 'dialogue', place: 'guangzong', scene: 'moon', lines: [
          ['zhangjiao', 'Brother. The old man with the green eyes told me. "Use it to help people. If you use it for anything else, you will come to a bad end."', { mood: 'grief' }],
          ['zhangliang', 'You did help people. I saw you. In the plague year you gave them water and ashes, and some of them got up.'],
          ['zhangjiao', 'It was only water, Liang.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'zhangjiao', status: 'dead' },
        { do: 'succeed', faction: 'yellow', ruler: 'zhangliang' },
        { do: 'losses', in: 'guangzong', troops: 0.6 },
        { do: 'effects', list: [{ annal: 'Zhang Jiao, who had cured half a million people with water and ashes, died of a fever at Guangzong. For nine days nobody told the army.' }] },
        { do: 'toast', text: '<b>Zhang Jiao is dead.</b> When the news gets out, four men in ten at Guangzong go home.' },
      ],
    },
    {
      id: 'guangzong_taken', trigger: 'capture', when: { city: 'guangzong', to: 'player' },
      actions: [
        { do: 'flag', set: 'jiao_dead' },
        { do: 'status', officer: 'zhangjiao', status: 'dead' },
        { do: 'item', item: 'bookofpeace', take: true },
        { do: 'dialogue', place: 'guangzong', lines: [
          ['narrator', 'Zhang Jiao is dead. The fever has done what the Han could not.'],
          ['narrator', 'In his house there are a great many empty medicine jars, and a book in three volumes, wrapped in yellow silk.'],
          ['jianyong', '"The Essential Arts of Great Peace." It is mostly about drains, and being kind to one\'s neighbours. Then it gets rather odd.'],
        ] },
        { do: 'choice', id: 'book', kind: 'decision', place: 'guangzong',
          prompt: 'This book put half a million people into yellow scarves. The Han general in charge will want it. What does Liu Bei do with it?',
          options: [
            { label: 'Burn it with him', zh: '焚', set: 'book_ash', history: true, counsel: ['guanyu', 'It was given to him to heal with, and he raised an army with it. That is a broken trust. Burn it, Brother.'],
              effects: [{ flag: 'book_burned' }, { rep: { virtue: 3 } }, { annal: 'Liu Bei burned the Book of Great Peace at Guangzong, with the man who had believed it.' }],
              actions: [
                { do: 'item', item: 'bookofpeace', remove: true },
                { do: 'dialogue', place: 'guangzong', scene: 'nightcamp', lines: [
                  ['liubei', 'He was a doctor. If anybody had been governing this country, he would have been a doctor all his life.', { mood: 'grave' }],
                ] },
              ] },
            { label: 'Read it first', zh: '讀', set: 'book_kept', counsel: ['jianyong', 'I have only got as far as the second volume. I promise not to start a religion.'],
              effects: [{ annal: 'Liu Bei kept Zhang Jiao\'s book. Jian Yong read it aloud to him at night, and did all the voices.' }],
              actions: [
                { do: 'item', item: 'bookofpeace', to: 'jianyong' },
                { do: 'toast', text: 'Jian Yong carries the <b>Book of Peace</b>.' },
              ] },
          ] },
      ],
    },
    // ───────── a very small post ─────────
    {
      id: 'anxi', trigger: 'week', when: { owner: { quyang: 'player', guangzong: 'player' }, notFlag: 'turbans_done' },
      actions: [
        { do: 'flag', set: 'turbans_done' },
        { do: 'date', year: 185, season: 'Autumn' },
        { do: 'relation', a: 'shu', b: 'yellow', rel: 'neutral' },
        { do: 'owner', city: 'julu', faction: 'han' }, { do: 'owner', city: 'pingyuan', faction: 'han' }, { do: 'owner', city: 'guangzong', faction: 'han' }, { do: 'owner', city: 'quyang', faction: 'han' },
        { do: 'owner', city: 'anxi', faction: 'shu' },
        { do: 'join', officer: 'zoujing', faction: 'han', city: 'ji', troops: 0.8 }, { do: 'succeed', faction: 'han', ruler: 'zoujing' },
        { do: 'join', officer: 'dongzhuo', faction: 'dong', city: 'hulao', troops: 0.8 },
        ...HOME('anxi'),
        { do: 'narrate', lines: [
          'The war is won. In the capital they sell the rewards: so much for a county, so much for a province. Liu Bei has no money. He waits.',
          'He waits a long time. In the end somebody is ashamed, and he is made Constable of Anxi, which has one street.',
          'He is there for four months, and takes nothing from anybody. The three of them eat at one table, and sleep in one bed.',
        ] },
        { do: 'effects', list: [{ annal: '185. For putting down the Yellow Turbans, Liu Bei was made constable of a small county called Anxi. The three brothers shared one bed there.' }] },
        { do: 'objective', text: 'Anxi has one street, and it is very quiet. Let the weeks go by.' },
      ],
    },
    {
      id: 'inspector', trigger: 'week', when: { since: { turbans_done: 1 } },
      actions: [
        { do: 'flag', set: 'anxi_over' },
        { do: 'dialogue', place: 'anxi', lines: [
          ['narrator', 'An inspector comes. Liu Bei goes out of the town to meet him, and bows. The inspector moves his whip about a little, from his horse.'],
          ['duyou', 'Constable Liu. And what family are you?'],
          ['liubei', 'A descendant of Prince Jing of Zhongshan, sir. I have fought the Yellow Turbans in some thirty battles.'],
          ['duyou', 'You are a liar, and a jumped-up nobody! I have been sent here precisely to clear out people like you!', { mood: 'angry' }],
          ['jianyong', 'He wants money, Xuande. They all do. It is the way they look at the curtains.'],
          ['liubei', 'I have not taken a coin from these people. What should I give him?'],
        ] },
        { do: 'narrate', lines: [
          'Next day the inspector has a clerk tied to a chair, to swear that Liu Bei is a thief. Sixty old men who come to speak for him are beaten.',
          'Zhang Fei rides by. He has had a few cups. He asks them why they are crying.',
        ] },
        { do: 'dialogue', place: 'anxi', lines: [
          ['zhangfei', 'You there, that robs the people! Look up! Do you know me?', { mood: 'angry' }],
          ['narrator', 'He has the inspector out by the hair, and tied to the hitching post, and is breaking switches off a willow tree. He is on his tenth.'],
          ['duyou', 'Constable! Constable Liu! Save my life!', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'inspector', kind: 'decision', place: 'anxi',
          prompt: 'Half the county is watching. The seal of office is hanging on Liu Bei\'s belt. It is very small, and he was proud of it.',
          options: [
            { label: 'Hang the seal round his neck', zh: '掛', set: 'inspector_seal', history: true, counsel: ['guanyu', 'A thorn bush is no place for a phoenix, Brother. Kill him, and let us go home, and think of something bigger.'],
              effects: [{ flag: 'seal_hung' }, { rep: { virtue: 3 } }, { annal: 'At Anxi, Zhang Fei thrashed the inspector with a willow tree. Liu Bei stopped him, and hung his own seal on the man\'s neck, and left.' }],
              actions: [{ do: 'dialogue', place: 'anxi', lines: [
                ['liubei', 'Yide. Stop. ...That is enough. That is quite enough, there is no more tree.'],
                ['liubei', 'You have done these people harm, and by rights you should die for it. I give you your life. I give you this seal as well. We are going.', { mood: 'grave' }],
              ] }] },
            { label: 'Take the switch from Zhang Fei', zh: '鞭', set: 'inspector_whip', counsel: ['zhangfei', 'What, all by yourself? You never let ME... Big brother? Big brother, you\'re doing it wrong! It\'s all in the wrist!'],
              effects: [{ flag: 'whip_held' }, { rep: { dread: 4 } }, { loyalty: ['zhangfei', 8] }, { annal: 'At Anxi, Liu Bei gave the inspector two hundred strokes, himself. The novelists say that it was Zhang Fei. The historians know better.' }],
              actions: [
                { do: 'level', officer: 'liubei', add: 1 },
                { do: 'dialogue', place: 'anxi', lines: [
                  ['liubei', 'Sixty old men. I counted them. This is the first. This is the second.', { mood: 'angry' }],
                  ['narrator', 'People who had known him for years said afterwards that they had never seen him look like that. They saw it perhaps twice more.'],
                ] },
              ] },
          ] },
        { do: 'effects', list: [{ annal: 'The brothers left Anxi that night with a warrant behind them. Liu Hui of Dai hid them, and asked no questions.' }] },
      ],
    },
    // ───────── the lords ─────────
    {
      id: 'lords', trigger: 'week', when: { since: { anxi_over: 1 } },
      actions: [
        { do: 'flag', set: 'lords_called' },
        { do: 'date', year: 190, season: 'Spring' },
        { do: 'relation', a: 'shu', b: 'dong', rel: 'hostile' }, { do: 'relation', a: 'lords', b: 'dong', rel: 'hostile' },
        ...HOME('anxi'), { do: 'move', officers: ['liubei', 'guanyu', 'zhangfei', 'jianyong'], city: 'suanzao' },
        { do: 'level', officer: 'liubei', add: 2 }, { do: 'level', officer: 'guanyu', add: 2 }, { do: 'level', officer: 'zhangfei', add: 2 },
        { do: 'narrate', scene: 'burning', lines: [
          'Five years. The fat man in the carriage has the Emperor now. He burns, and robs, and sleeps in the palace. Zhang Fei mentions it every day.',
          'Eighteen lords swear to bring him down. Gongsun Zan, who sat next to Liu Bei at school, rides by, and finds three men by the road.',
        ] },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['gongsunzan', 'Xuande! You can\'t still be a constable! And who are these two?'],
          ['liubei', 'My brothers. A mounted archer, and a foot archer. We put down the Yellow Turbans.'],
          ['gongsunzan', 'And that is what they gave you for it? Get up behind me. All of you.'],
        ] },
        { do: 'narrate', lines: [
          'In the great tent Dong Zhuo\'s general, Hua Xiong, has killed four of the lords\' best men since breakfast. Nobody looks at anybody.',
        ] },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['yuanshao', 'If only I had brought Yan Liang, or Wen Chou! Is there nobody here who can go out and face this man?'],
          ['guanyu', 'I will go, and put his head down in front of you.'],
          ['yuanshu', 'What rank does he hold? A mounted archer? Is he laughing at us? Have him thrown out!', { mood: 'angry' }],
          ['caocao', 'Gently, Gonglu. He doesn\'t look like a mounted archer. How would Hua Xiong know? ...Pour him some hot wine.', { mood: 'wry' }],
          ['guanyu', 'Leave it there. I will be back.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'wine_over' }, { do: 'flag', set: 'wine_fight' },
        WINE_FIGHT,
      ],
    },
    { id: 'wine_again', trigger: 'week', once: false, when: { flag: 'wine_fight' }, actions: [WINE_FIGHT] },
    {
      id: 'wine_battle', trigger: 'battle_start', once: false, when: { att: 'guanyu', def: 'huaxiong', flag: 'wine_fight' },
      actions: [{ do: 'battle', duel: true, foePower: 0.8, time: 'day', place: 'pass', fate: 'slain', loseFate: 'fled', title: 'While the Wine Is Warm', titleZh: '溫酒斬華雄', music: 'duel' }],
    },
    {
      id: 'wine_lost', trigger: 'battle_end', once: false, when: { att: 'guanyu', def: 'huaxiong', flag: 'wine_fight', winner: 'huaxiong' },
      actions: [
        { do: 'rally', in: 'suanzao', faction: 'shu', troops: 0.5 },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['yuanshu', 'And there is your mounted archer!', { mood: 'wry' }],
          ['guanyu', 'Keep the wine warm. I am not finished with him.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'wine_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'huaxiong', flag: 'wine_fight', winner: 'guanyu' },
      actions: [
        { do: 'unflag', set: 'wine_fight' },
        { do: 'status', officer: 'huaxiong', status: 'dead' },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['narrator', 'They hear the drums, and a shout as if the hills had come down. Then hoofs. Something is thrown on the floor of the tent.'],
          ['guanyu', 'Now I will drink that.'],
          ['caocao', 'It is still warm.', { mood: 'grave' }],
          ['zhangfei', 'My brother\'s had Hua Xiong\'s head off! So what are we waiting for? In through the gate, and take Dong Zhuo alive!'],
          ['yuanshu', 'Great ministers of the Han are minding their manners here! And some county constable\'s foot archer comes shouting orders at us!', { mood: 'angry' }],
          ['narrator', 'That night an ox and some wine come to the brothers\' tent, without a name on them. Zhang Fei says that it is the short one, with the eyes.'],
        ] },
        { do: 'effects', list: [{ deed: ['guanyu', 'Killed Hua Xiong at Sishui, and drank the wine while it was warm.'] }, { annal: '190. Guan Yu, a mounted archer, killed Hua Xiong before the lords of the alliance, and came back to his wine. It was still warm.' }] },
      ],
    },
    {
      id: 'three', trigger: 'week', when: { since: { wine_over: 1 }, notFlag: 'wine_fight', serves: { lubu: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', 'Then Lu Bu comes out of Hulao Gate, with two pheasant feathers in his crown, on a red horse. Eight lords go at him. Eight lords come back.'],
          ['narrator', 'Gongsun Zan goes himself. Now he is riding for his life, with the halberd a foot behind his back.'],
          ['zhangfei', 'You with your three surnames! Stand still! Zhang Fei of Yan is here!', { mood: 'angry' }],
          ['narrator', 'Fifty passes, and neither has the better of it. Then the Green Dragon comes in from the left. Thirty more, and they cannot bring him down.'],
          ['liubei', 'Look after yourself, Jian Yong. We said the three of us.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'three_fight' },
        THREE_FIGHT,
      ],
    },
    { id: 'three_again', trigger: 'week', once: false, when: { flag: 'three_fight' }, actions: [THREE_FIGHT] },
    {
      id: 'three_battle', trigger: 'battle_start', once: false, when: { att: 'zhangfei', def: 'lubu', flag: 'three_fight' },
      actions: [{ do: 'battle', hero: OATH, boss: RENZHONG, foePower: 1.0, retreatAt: 0.35, time: 'day', place: 'pass', fate: 'fled', loseFate: 'fled', title: 'Three against Lu Bu', titleZh: '三英戰呂布', music: 'duel',
        note: '<b>Nobody beats Lu Bu.</b> Keep all three brothers round him until he turns his horse.' }],
    },
    {
      id: 'three_lost', trigger: 'battle_end', once: false, when: { att: 'zhangfei', def: 'lubu', flag: 'three_fight', winner: 'lubu' },
      actions: [
        { do: 'rally', in: 'suanzao', faction: 'shu', troops: 0.5 },
        { do: 'toast', text: 'Lu Bu yawns, and rides back in. The lords lend you men. <b>Go out again.</b>' },
      ],
    },
    {
      id: 'three_won', trigger: 'battle_end', when: { att: 'zhangfei', def: 'lubu', flag: 'three_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'three_fight' },
        { do: 'camera', city: 'hulao', distance: 40 },
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', 'They go round him like a lantern with horses painted on it. A hundred thousand men on both sides have forgotten that there is a war.'],
          ['lubu', 'You with the ears! And you two! Who are you? I have never heard of any of you!', { mood: 'angry' }],
          ['liubei', 'No. Nobody has.', { mood: 'wry' }],
          ['narrator', 'Lu Bu feints at his face, and is through the gap, and gone, back to the gate, trailing his halberd. Zhang Fei chases him as far as the wall.'],
          ['zhangfei', 'He ran! Did you see? You all saw! He ran!'],
          ['guanyu', 'It took three of us, Yide.', { mood: 'grave' }],
          ['zhangfei', 'Well, there ARE three of us! That\'s the whole point of us!'],
        ] },
        { do: 'effects', list: [{ deed: ['liubei', 'Rode in beside his brothers against Lu Bu, before Hulao Gate.'] }, { deed: ['zhangfei', 'Went out alone against Lu Bu, and held him for fifty passes.'] },
          { annal: 'At Hulao Gate three men whom nobody had heard of fought Lu Bu, and he was the one who turned his horse. After that people had heard of them.' }] },
        { do: 'flag', set: 'hulao_won' },
      ],
    },

    // ───────── by the lamp ─────────
    {
      id: 'night_tree', trigger: 'week', when: { since: { first_over: 1 }, notFlag: 'first_fight' },
      actions: [
        { do: 'nighttalk', city: 'zhuo', pair: ['zhangfei', 'liubei'], title: 'Who Is Eldest', effects: [{ loyalty: ['zhangfei', 5] }], lines: [
          ['zhangfei', 'We should\'ve climbed for it. That big peach tree. First one to the top\'s the eldest. I\'d have won.'],
          ['liubei', 'You would. Yunchang would have been half way up, with his sleeves tucked in.'],
          ['zhangfei', 'And where would you be?'],
          ['liubei', 'At the bottom, holding the trunk. That is where a tree starts, Yide.', { mood: 'wry' }],
          ['zhangfei', '...I hate it when you do that.'],
        ] },
      ],
    },
    {
      id: 'night_beans', trigger: 'week', when: { since: { cage_over: 0 }, notFlag: 'turbans_done' },
      actions: [
        { do: 'nighttalk', city: 'anxi', pair: ['guanyu', 'jianyong'], title: 'The Man in Xie', effects: [{ bond: ['guanyu', 'jianyong', 'friend'] }], lines: [
          ['jianyong', 'I have always wanted to ask. What did he do? The one you killed?'],
          ['guanyu', 'He had filled in every well in the town but his own. If you wanted water, you sent your daughter for it.', { mood: 'grave' }],
          ['jianyong', 'Ah.'],
          ['guanyu', 'I was not angry. People suppose that I was angry. I had asked everyone whose business it was, and it was nobody\'s.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'zhoucang', trigger: 'battle_end', when: { fights: 'zhoucang', winner: 'guanyu', serves: { zhoucang: 'yellow', peiyuanshao: 'yellow' } },
      actions: [
        { do: 'dialogue', lines: [
          ['zhoucang', 'Who was that, with the beard?'],
          ['peiyuanshao', 'Some seller of beans. Why? Are you hurt?'],
          ['zhoucang', 'No. ...No. He looked at me as if I could do better.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 21, notFlag: 'turbans_done' },
      actions: [{ do: 'dialogue', lines: [['zoujing', 'The court is sending Huangfu Song, with a real army. If you want to be there at the end of this, you had better make haste.']] }],
    },
  ],
};
