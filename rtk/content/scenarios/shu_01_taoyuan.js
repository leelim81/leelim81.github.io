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
    ['zoujing', 'There are fifty thousand rebels on Mount Daxing, Governor! I have three thousand men. No: two hundred of them ran away in the night.'],
    ['liuyan', "There is a man called Liu Bei at the gate, who says that he is of the Emperor's family. So am I. It seems that he is my nephew."],
    ['zoujing', 'How many has he got?'],
    ['liuyan', 'Five hundred. And he asks if he may go in front.', { mood: 'wry' }],
  ] },
  { do: 'dialogue', place: 'daxing', lines: [
    ['liubei', 'You have taken up arms against your own country! Get down off your horses, and go home to your fields!'],
    ['chengyuanzhi', 'The blue sky is dead! ...Who is that, with straw sandals hung round his neck? Deng Mao, go and bring me his ears!', { mood: 'angry' }],
    ['zhangfei', "Mine! That one's mine! Out of the way, all of you!"],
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

const OATH = { at: 0.45, heal: 0.25, atk: 1.3, def: 1.25, secs: 30, zh: '桃園之誓', en: 'THE SAME DAY OF THE SAME MONTH', line: 'Not today! We swore to die on the same day, and it is not going to be today!' };
const HEAVEN = { at: 0.75, heal: 0.15, atk: 1.2, def: 1.1, secs: 20, zh: '黃天當立', en: 'THE YELLOW SKY', line: 'The blue sky is dead! The yellow sky will rise!' };
const PAPER = { at: 0.55, heal: 0.25, atk: 1.3, def: 1.2, secs: 25, zh: '黑風鬼兵', en: 'THE BLACK WIND', line: 'Come out of the dark, my children! Come out and eat!' };
const RENZHONG = { at: 0.6, heal: 0.15, atk: 1.25, def: 1.2, secs: 30, zh: '人中呂布', en: 'AMONG MEN, LU BU', line: 'All three of you at once? Good! I was beginning to be bored!' };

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
  blurb: 'One of them sells straw sandals, one pushes a cart of beans, and one keeps a wine shop with a peach garden behind it. The empire is falling down, and they think that somebody ought to do something.',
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
    { id: 'liubei', faction: 'shu', city: 'zhuo', lv: 8, quote: 'I make sandals for a living. But my ancestor was an emperor, and I cannot forget it.' },
    { id: 'guanyu', faction: 'shu', city: 'zhuo', lv: 9, quote: 'A rich man in Xie did as he liked with the poor, and nobody would stop him. I stopped him. Since then I have pushed a cart of beans.' },
    { id: 'zhangfei', faction: 'shu', city: 'zhuo', lv: 9, quote: "I've got a house, and a field, and a whole well full of pork, and no patience at all!" },
    { ...CAST.jianyong, faction: 'shu', city: 'zhuo', lv: 6 },
    // the Han
    { ...CAST.zoujing, faction: 'han', city: 'ji', lv: 7 },
    { ...CAST.luzhi, faction: 'han', city: 'xindu', lv: 11, hold: true, elusive: true },
    { id: 'dongzhuo', faction: null, status: 'hidden', city: 'xindu', lv: 11, find: 'story', elusive: true },
    // the Way of Great Peace
    { id: 'zhangjiao', faction: 'yellow', city: 'guangzong', lv: 10, hold: true, elusive: true, quote: 'An old man with green eyes gave me three books of healing. He told me that I would die if I ever used them for anything else.' },
    { id: 'zhangliang', faction: 'yellow', city: 'guangzong', lv: 8, hold: true },
    { id: 'zhangbao', faction: 'yellow', city: 'quyang', lv: 8, hold: true, elusive: true },
    { ...CAST.chengyuanzhi, faction: 'yellow', city: 'daxing', lv: 6, hold: true, elusive: true },
    { ...CAST.dengmao, faction: 'yellow', city: 'daxing', lv: 5, hold: true, elusive: true },
    { id: 'gongdu', faction: 'yellow', city: 'anxi', lv: 5 },
    { id: 'zhoucang', faction: 'yellow', city: 'julu', lv: 7, elusive: true, quote: 'I can swim with a thousand pounds on my back. I have not yet found anything worth carrying.' },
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
      { type: 'lose_city', city: 'zhuo', notFlag: 'turbans_done', text: 'Zhuo has fallen, and the peach garden is burning. In the spring three men swore an oath under those trees. It is not yet summer.' },
      { type: 'deadline', week: 30, notFlag: 'turbans_done', text: 'The Yellow Turbans have been beaten, but by other men. The three brothers go home to Zhuo, and Liu Bei sits down to make sandals again.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.7 }, normal: { enemyPower: 1 }, hard: { enemyPower: 1.18, storyPower: 1.12 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: 'Eighteen great lords brought their armies to Hulao Gate. But what people talked about afterwards was three brothers, whom nobody had ever heard of, and how they fought Lu Bu.',
    teaser: 'Far away in Xu lives an old governor who wants to give his whole province to an honest man. He finds one, and the honest man says no. Listen to the next chapter: Three Offers of Xu.',
    defeat: 'They had sworn to die on the same day of the same month. When they said it, none of the three thought that the day would come so soon.',
  },

  events: [
    // ───────── the notice ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          "The year is 184. For ten years the Emperor's eunuchs have sold every office in the Han empire. It is spring, and nobody has sown anything.",
          'In Julu lives a healer called Zhang Jiao, with half a million followers. One day they all tie on yellow scarves, and rise against the Han.',
          'In the town of Zhuo a notice goes up on the gate: the army wants men. A man with a bundle of straw sandals on his back reads it, and sighs.',
        ] },
        { do: 'dialogue', place: 'zhuo', lines: [
          ['zhangfei', "What's a big fellow like you doing, sighing in front of a notice? Why aren't you out fighting for your country?", { mood: 'angry' }],
          ['liubei', "I am Liu Bei, of the Emperor's family. I want to fight, and give the people peace. But all I have is eleven pairs of sandals. So I sighed."],
          ['zhangfei', "I'm Zhang Fei! I sell wine and kill pigs, and I've got money! Come and have a drink, and we'll spend it all on soldiers!", { mood: 'wry' }],
          ['narrator', 'They are drinking when a very tall man stops his cart at the wine shop. His face is dark red, and nobody ever saw so long a beard.'],
          ['guanyu', 'Bring me wine, quickly. I am Guan Yu, and I am on my way into the city to join the army.'],
          ['zhangfei', 'So it was you who had the stone off my well! I keep my pork down there! "Whoever can lift this may have the meat," I wrote!'],
          ['guanyu', 'It was good meat. The stone was not heavy.', { mood: 'wry' }],
        ] },
        { do: 'narrate', scene: 'garden', lines: [
          "Behind Zhang Fei's house is a peach garden in full flower. The three men kill a black ox and a white horse, light incense, and kneel down.",
          '"We were not born on the same day of the same month of the same year. But we ask to die on the same day of the same month of the same year."',
        ] },
        { do: 'dialogue', place: 'zhuo', scene: 'garden', lines: [
          ['liubei', "I am the oldest, so I am to be the big brother. ...I have never been anybody's brother before.", { mood: 'grave' }],
          ['guanyu', 'Brother.', { mood: 'grave' }],
          ['zhangfei', 'Big brother! Second brother! That\'s enough kneeling! Who\'s going to help me eat this ox?'],
          ['zhangshiping', 'Excuse me. I sell horses in the north, only there is a war in the way. I saw the smoke of your fire. How many men have you got?'],
          ['liubei', 'Today we are three. The day after tomorrow we shall be five hundred. They are brave men, sir, but we have no horses, and no weapons.'],
          ['zhangshiping', "Then take mine: fifty good horses, some silver, and a thousand pounds of steel. If you don't, the Yellow Turbans will have them by tomorrow."],
        ] },
        { do: 'choice', id: 'steel', kind: 'decision', place: 'zhuo',
          prompt: 'There is a thousand pounds of steel, and one smith. It will make three great weapons, or five hundred plain spears. Which shall it be?',
          options: [
            { label: 'Three great weapons', zh: '鑄', set: 'steel_names', history: true, counsel: ['zhangfei', "A spear eighteen feet long! Eighteen! I've always wanted something that wouldn't go through a door!"],
              effects: [{ annal: 'The best smith in Zhuo made a pair of swords for Liu Bei, the Green Dragon for Guan Yu, and for Zhang Fei a spear eighteen feet long.' }],
              actions: [
                { do: 'item', item: 'twinswords', to: 'liubei' }, { do: 'item', item: 'greendragon', to: 'guanyu' }, { do: 'item', item: 'serpentspear', to: 'zhangfei' },
                { do: 'dialogue', place: 'zhuo', lines: [
                  ['guanyu', 'Eighty-two pounds. It is a little light.', { mood: 'wry' }],
                  ['liubei', 'Brother, our men are going to fight with hoes.'],
                  ['guanyu', 'Then I shall walk in front of them.'],
                ] },
                { do: 'toast', text: 'The three great weapons are made: Twin Swords, Green Dragon, and Serpent Spear.' },
              ] },
            { label: 'Five hundred spears', zh: '兵', set: 'steel_men', counsel: ['jianyong', "When we were boys, under that mulberry tree, you said you would ride in an emperor's carriage. And now you think of the men on foot."],
              effects: [{ rep: { virtue: 2 } }, { annal: 'Liu Bei had the steel made into five hundred plain spears for his men. The three brothers went to their first battle with borrowed swords.' }],
              actions: [
                { do: 'rally', in: 'zhuo', faction: 'shu', troops: 0.5 }, { do: 'supply', gold: 40, food: 60 },
                { do: 'flag', set: 'weapons_owed' },
                { do: 'dialogue', place: 'zhuo', lines: [
                  ['zhangfei', 'And what do I get? What do I hit them with?', { mood: 'angry' }],
                  ['liubei', 'What do you use on the pigs?'],
                  ['zhangfei', "...Hah! My long pig knife! Why didn't I think of that?", { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'Every volunteer has a real spear, and the ranks are full. The smith keeps back a little steel, for later.' },
              ] },
          ] },
        { do: 'objective', text: 'Cheng Yuanzhi, a captain of the Yellow Turbans, is coming down from Mount Daxing with fifty thousand men. Hold Zhuo.' },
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
        { do: 'effects', list: [{ deed: ['zhangfei', 'Killed the rebel captain Deng Mao with the first thrust of the first battle'] }, { deed: ['guanyu', 'Cut the rebel captain Cheng Yuanzhi in two at Mount Daxing'] }, { annal: 'At Mount Daxing five hundred volunteers met fifty thousand Yellow Turbans. Zhang Fei and Guan Yu each killed a captain. The rest gave up.' }] },
        { do: 'dialogue', place: 'daxing', lines: [
          ['narrator', "It is over almost before it has begun. Fifty thousand men look at their captains' two empty saddles, and begin to throw down their spears."],
          ['zhangfei', 'What, is that all? Is that all there is to it? Why doesn\'t everybody do this?'],
          ['liubei', 'They are only farmers, Brother. ...Let them go home. But feed them first, or hunger will drive them back to war.', { mood: 'grave' }],
        ] },
        { do: 'objective', text: 'Take Anxi and Julu. Leave Quyang and Guangzong for now: a strange black wind blows on the one road, and a siege trench closes the other.', towns: ['anxi', 'julu'], then: 'A black wind blows on the road to Quyang, and a siege trench closes the way to Guangzong. Fill your ranks, and wait for news.' },
        { do: 'toast', text: 'Mount Daxing is yours, and the men there have joined you.' },
      ],
    },
    {
      id: 'weapons', trigger: 'week', when: { since: { first_over: 1 }, flag: 'weapons_owed', notFlag: 'first_fight' },
      actions: [
        { do: 'item', item: 'twinswords', to: 'liubei' }, { do: 'item', item: 'greendragon', to: 'guanyu' }, { do: 'item', item: 'serpentspear', to: 'zhangfei' },
        { do: 'dialogue', place: 'zhuo', lines: [
          ['zhangshiping', 'The smith had a little steel left over. And since your victory, people keep bringing him their old ploughs, and asking what else he needs.'],
          ['zhangfei', "Eighteen feet! Big brother, look! Look at the end of it! It's bent like a snake!", { mood: 'wry' }],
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
          ['liuyan', 'Here is a letter from Qingzhou, nephew. The rebels have been round the city for a month. They are eating their horses, and beg for help.'],
          ['zoujing', 'Since your victory five thousand men have joined me, and none of them has ever fought. Take them. I will come too. I am tired of this desk.'],
          ['liubei', 'A month ago mine had never fought either, sir. Yours will learn. I am only sorry that they must.'],
        ] },
        { do: 'join', officer: 'zoujing', faction: 'shu', city: 'zhuo', troops: 0.8 },
        { do: 'choice', id: 'gongs', kind: 'decision', place: 'qingzhou',
          prompt: 'At Qingzhou there are ten rebels to every one of us. The road to the city runs between two hills. How does Liu Bei attack?',
          options: [
            { label: 'Pretend to run, and trap them', zh: '伏', set: 'gongs_trap', history: true, counsel: ['guanyu', 'Zhang Fei and I will each hide a thousand men behind a hill. Run away, Brother, and they will chase you. When the gongs sound, turn round.'],
              effects: [{ flag: 'gongs' }, { annal: 'At Qingzhou Liu Bei ran away for two li, with the rebels after him. Then a gong sounded, and out came a brother from behind each hill.' }],
              actions: [{ do: 'losses', officer: 'guanhai', troops: 0.6 }] },
            { label: 'Straight up the road', zh: '正', set: 'gongs_none', counsel: ['zhangfei', "Gongs? Hills? Big brother, they're standing right there! They're all looking at us! Let's just go and hit them!"],
              effects: [{ deed: ['zhangfei', 'Led the charge up the road to Qingzhou, against ten to one'] }, { annal: 'At Qingzhou Liu Bei charged straight up the road, against ten times his numbers. Zhang Fei always said that it was his idea. It was.' }],
              actions: [{ do: 'level', officer: 'zhangfei', add: 1 }, { do: 'level', officer: 'guanyu', add: 1 }, { do: 'toast', text: 'Zhang Fei and Guan Yu rise a level. They will need it.' }] },
          ] },
        { do: 'flag', set: 'qing_fight' },
        QING_FIGHT,
      ],
    },
    { id: 'qing_again', trigger: 'week', once: false, when: { flag: 'qing_fight' }, actions: [QING_FIGHT] },
    {
      id: 'qing_battle', trigger: 'battle_start', once: false, when: { att: 'liubei', def: 'guanhai', flag: 'qing_fight' },
      actions: [{ do: 'battle', hero: OATH, foePower: 0.95, time: 'dawn', place: 'pass', fate: 'fled', loseFate: 'fled', title: 'The Trap between the Hills', titleZh: '青州解圍', music: 'duel' }],
    },
    {
      id: 'qing_won', trigger: 'battle_end', when: { att: 'liubei', def: 'guanhai', flag: 'qing_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'qing_fight' },
        { do: 'supply', gold: 60, food: 140 },
        { do: 'effects', list: [{ rep: { virtue: 2 } }, { annal: 'Liu Bei saved Qingzhou. The city opened its stores to his men, though it had only two horses left.' }] },
        { do: 'dialogue', place: 'qingzhou', lines: [
          ['liubei', 'My old teacher, Lu Zhi, is a general now, and has Zhang Jiao shut in at Guangzong. He taught me to read. I would like to go and help him.'],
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
          ['narrator', 'Liu Bei finds his old teacher in the army camp, on the road to Guangzong. An officer of the court has come to the camp on the same day.'],
          ['luzhi', 'Liu Bei! You always sat at the back, and looked at the horses. ...I have Zhang Jiao shut in at Guangzong. In one more month it will be over.'],
          ['zuofeng', 'The Emperor has sent me to see how the war is going, General Lu. It is a long journey. One has so many expenses.'],
          ['luzhi', "My soldiers do not have enough rice, sir. I have nothing over for the Emperor's eunuchs.", { mood: 'grave' }],
          ['zuofeng', 'What a pity. I shall have to tell the Emperor how lazy you have been.', { mood: 'wry' }],
        ] },
        { do: 'narrate', lines: [
          'Ten days later the three brothers meet soldiers on the road, with a cart. On the cart is a cage, and in the cage sits Lu Zhi.',
        ] },
        { do: 'dialogue', place: 'xindu', lines: [
          ['zhangfei', "Stand still, the lot of you! Where's the key? No key? Then I'll do without a key!", { mood: 'angry' }],
          ['luzhi', 'Put that down, Zhang Fei. The eunuch says that I am a traitor. If you kill these men, he will be right. The court will hear me in the end.'],
        ] },
        { do: 'choice', id: 'cage', kind: 'decision', place: 'xindu',
          prompt: 'Zhang Fei has one hand on the lock, and the guards have gone white. What does Liu Bei do for his teacher?',
          options: [
            { label: 'Hold Zhang Fei\'s arm', zh: '止', set: 'cage_held', history: true, counsel: ['guanyu', 'He says that he will go to the court, and answer them. Let him keep his word, Brother. In his place I would do the same.'],
              effects: [{ rep: { virtue: 1 } }, { annal: "Zhang Fei wanted to break open Lu Zhi's cage. Liu Bei held him by the arm, with both hands, until the cart was out of sight." }],
              actions: [
                { do: 'dialogue', place: 'xindu', lines: [
                  ['liubei', 'Do they give you enough water, sir?', { mood: 'grief' }],
                  ['luzhi', 'Quite enough. Stand up straight, Liu Bei. People are looking at you now.', { mood: 'grave' }],
                ] },
                { do: 'rally', in: ['zhuo', 'anxi', 'daxing'], faction: 'shu', troops: 0.25 },
                { do: 'toast', text: "Many of Lu Zhi's men will not serve the next general. They come over to you." },
              ] },
            { label: 'Tell the court the truth', zh: '證', set: 'cage_witness', counsel: ['jianyong', 'We must pay clerks to write it all down, and carry it to the court. It will cost everything they gave us at Qingzhou. Let me see to it.'],
              if: { resourceAtLeast: { gold: 60 } },
              effects: [{ flag: 'luzhi_vouched' }, { rep: { virtue: 3 } }, { annal: 'Liu Bei spent all that he had to send the court the truth about his teacher. A year later somebody read it, and Lu Zhi went free.' }],
              actions: [{ do: 'supply', gold: -60 }, { do: 'dialogue', place: 'xindu', lines: [
                ['luzhi', 'Every man who saw it has signed his name? What did you pay for all this with?'],
                ['liubei', 'It was only money, sir. You were my teacher.', { mood: 'wry' }],
                ['luzhi', 'You never could learn a page of the old poems by heart, Liu Bei. I see now that I was testing you on the wrong thing.', { mood: 'grief' }],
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
          ['narrator', 'On the way home they hear shouting behind the hills. An army of the Han is running for its life, and the whole plain behind it is yellow.'],
          ['guanyu', 'There is a big banner in the middle. "Zhang Jiao, General of Heaven." So he has broken out.'],
          ['liubei', 'Then we go straight at that banner. Whoever he is chasing, they are on our side.'],
          ['zhangjiao', 'The blue sky is dead. I said so for ten years, gently, with a bowl of healing water in my hand. In those days nobody ran away from me.'],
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
          ['narrator', 'The Yellow Turbans fall back fifty li. The general whom the brothers have saved climbs slowly down from his carriage. He is a very fat man.'],
          ['dongzhuo', 'Well fought! Well fought! And what rank do you three hold?'],
          ['liubei', 'None at all, sir. We are volunteers.'],
          ['narrator', "Dong Zhuo looks at Liu Bei's face, and then at his straw shoes. He turns his back without a word, and goes in to his dinner."],
          ['zhangfei', "We bled to save that? That? Let go of me! I'm only going to have a word with his neck!", { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'dong', kind: 'reaction', place: 'xindu',
          prompt: "Zhang Fei is at the door of Dong Zhuo's tent, and Guan Yu is holding him back by the belt. What does Liu Bei say?",
          options: [
            { label: 'We go, all three together', zh: '去', set: 'dong_left', history: true, counsel: ['guanyu', 'There is no honour in that tent, Brother. There would be none in killing the man who sits in it. Let us go.'],
              effects: [{ bond: ['guanyu', 'zhangfei', 'friend'] }, { loyalty: ['guanyu', 4] }, { annal: "The brothers saved Dong Zhuo's life. When he heard that they had no rank, he would not speak to them. They had to carry Zhang Fei away." }],
              actions: [{ do: 'dialogue', place: 'xindu', lines: [
                ['liubei', 'He is an officer of the court. If we kill him, we are rebels. We three will go together, Brother, and find somebody better to fight for.'],
                ['zhangfei', "I should've done it. ...You remember that, both of you! When he's too big to hit any more, you remember I said so!", { mood: 'grave' }],
              ] }] },
            { label: 'Let him shout', zh: '罵', set: 'dong_shouted', counsel: ['jianyong', 'You may shout, Zhang Fei, but you may not touch. Give me your spear, and I will hold it. ...Dear me, it is heavy.'],
              effects: [{ rep: { dread: 2 } }, { loyalty: ['zhangfei', 6] }, { annal: "The brothers saved Dong Zhuo's life, and he would not speak to them. So Zhang Fei stood outside his tent, and shouted at him until dark." }],
              actions: [
                { do: 'level', officer: 'zhangfei', add: 1 },
                { do: 'dialogue', place: 'xindu', lines: [
                  ['zhangfei', "He's had eleven pounds of pork a day for thirty years, and there isn't one word of thanks in all of it! I've hung better on a hook!", { mood: 'angry' }],
                  ['narrator', "The whole army comes out of its tents to listen. Inside, somebody quietly ties up the door of Dong Zhuo's tent."],
                ] },
                { do: 'toast', text: 'Zhang Fei feels a great deal better: he rises a level.' },
              ] },
          ] },
        { do: 'objective', text: "The way to Guangzong is open. Take Quyang from Zhang Jiao's brother, Zhang Bao, and Guangzong from Zhang Jiao himself." },
      ],
    },
    // ───────── paper men ─────────
    {
      id: 'paper', trigger: 'week', when: { since: { carriage_over: 1 }, notFlag: 'jiao_fight', serves: { zhangbao: 'yellow', zhangfei: 'shu' }, owner: { quyang: 'yellow' } },
      actions: [
        { do: 'flag', set: 'paper_over' },
        { do: 'dialogue', place: 'quyang', scene: 'storm', lines: [
          ['narrator', 'At Quyang Zhang Bao lets down his hair, and points his sword at the sky. Noon turns to night. Out of a black cloud come countless riders.'],
          ['zhangfei', 'I put my spear right through one, big brother, and there was nothing in it! It rustled! Like a paper lantern!', { mood: 'grave' }],
          ['liubei', 'The men will not go back in there, and I will not order them to. I was afraid in there myself.'],
        ] },
        { do: 'choice', id: 'blood', kind: 'decision', place: 'quyang',
          prompt: 'The horsemen are only paper and magic. But in the dark, when they come at you, it is hard to remember that. How does Liu Bei fight them?',
          options: [
            { label: 'Throw blood down from the hill', zh: '破', set: 'blood_hill', history: true, counsel: ['guanyu', "In my town they threw pigs' blood on a haunted house, and the ghosts went away. Give me five hundred men with buckets, and that hill."],
              if: { resourceAtLeast: { food: 40 } },
              actions: [{ do: 'supply', food: -40 }],
              effects: [{ flag: 'blood_ready' }, { annal: "At Quyang Zhang Bao called up a black wind full of riders. Liu Bei's men threw buckets of blood on it, and wet paper fell out of the sky." }] },
            { label: 'I go in first, by myself', zh: '先', set: 'blood_none', counsel: ['zhangfei', "If you go, I go! I'm not scared of them! I just don't like it that they've got no faces!"],
              effects: [{ rep: { virtue: 2 } }, { loyalty: ['zhangfei', 5] }, { loyalty: ['guanyu', 5] }, { annal: 'At Quyang Liu Bei walked into the black cloud alone, tore up a paper horseman, and shouted to his men what it was made of.' }],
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
          ['narrator', 'When it is light again, the field is covered with beans, and little paper horses. Zhang Bao has fled to the city, with an arrow in his arm.'],
          ['zhangfei', 'Beans! Second brother, look! You could fill your cart again!', { mood: 'wry' }],
        ] },
        { do: 'toast', text: 'Zhang Bao is shut in at Quyang, with a third of his men. <b>Take it.</b>' },
      ],
    },
    {
      id: 'quyang_taken', trigger: 'capture', when: { city: 'quyang', to: 'player' },
      actions: [
        { do: 'status', officer: 'zhangbao', status: 'dead' },
        { do: 'dialogue', place: 'quyang', lines: [
          ['narrator', "The gates open from inside. A man called Yan Zheng brings out Zhang Bao's head in a yellow cloth. Zhang Bao had promised them bread."],
          ['liubei', 'How long did you believe him?'],
          ['narrator', '"Until this morning," says Yan Zheng.'],
        ] },
        { do: 'effects', list: [{ annal: 'Zhang Bao, who called himself General of Earth, was killed at Quyang by his own hungry men.' }] },
      ],
    },
    // ───────── Guangzong ─────────
    {
      id: 'jiao_dies', trigger: 'week', when: { since: { carriage_over: 4 }, notFlag: 'jiao_fight', serves: { zhangjiao: 'yellow' }, owner: { guangzong: 'yellow' } },
      actions: [
        { do: 'flag', set: 'jiao_dead' },
        { do: 'dialogue', place: 'guangzong', scene: 'moon', lines: [
          ['narrator', 'In Guangzong Zhang Jiao is dying of a fever. His youngest brother, Zhang Liang, sits beside the bed.'],
          ['zhangjiao', 'The old man with the green eyes warned me. "Use this book to help people. If you use it for anything else, you will come to a bad end."', { mood: 'grief' }],
          ['zhangliang', 'You did help people, Brother. I saw it. In the year of the plague you gave them holy water, and some of them got up and walked.'],
          ['zhangjiao', 'It was only water, Liang.', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'zhangjiao', status: 'dead' },
        { do: 'succeed', faction: 'yellow', ruler: 'zhangliang' },
        { do: 'losses', in: 'guangzong', troops: 0.6 },
        { do: 'effects', list: [{ annal: 'Zhang Jiao, who had healed so many with holy water, died of a fever at Guangzong. For nine days nobody dared to tell his army.' }] },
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
          ['narrator', 'Guangzong has fallen, and Zhang Jiao is dead of a fever. A sickness has done what the armies of the Han could not.'],
          ['narrator', 'In his house Liu Bei finds a great many empty medicine jars, and a book in three volumes, wrapped in yellow silk.'],
          ['jianyong', '"The Book of Great Peace." Most of it is about clean water, and being kind to one\'s neighbours. The last part is about ruling the world.'],
        ] },
        { do: 'choice', id: 'book', kind: 'decision', place: 'guangzong',
          prompt: 'This book put half a million people into yellow scarves. There are men who would do anything to have it. What does Liu Bei do with it?',
          options: [
            { label: 'Burn it with him', zh: '焚', set: 'book_ash', history: true, counsel: ['guanyu', 'It was given to him for healing, and he raised an army with it. He broke his trust. Burn it, Brother.'],
              effects: [{ flag: 'book_burned' }, { rep: { virtue: 3 } }, { annal: 'At Guangzong Liu Bei burned the Book of Great Peace, together with the man who had believed in it.' }],
              actions: [
                { do: 'item', item: 'bookofpeace', remove: true },
                { do: 'dialogue', place: 'guangzong', scene: 'nightcamp', lines: [
                  ['liubei', 'He was a doctor. If this country had been well governed, he would have been a doctor all his life.', { mood: 'grave' }],
                ] },
              ] },
            { label: 'Read it first', zh: '讀', set: 'book_kept', counsel: ['jianyong', 'I have only got as far as the second volume, Liu Bei. I promise that I will not raise an army.'],
              effects: [{ annal: "Liu Bei kept Zhang Jiao's book. At night Jian Yong read it aloud to him, and did all the voices." }],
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
          'The war is won. In the capital they sell the rewards: so much for a county, so much for a province. Liu Bei has no money, and so he waits.',
          'He waits for months. In the end somebody is ashamed, and makes him constable of Anxi. It is a very small town, with one street.',
          'For four months he keeps the peace there, and takes no money from anybody. The three brothers eat at one table, and sleep in one bed.',
        ] },
        { do: 'effects', list: [{ annal: '185. For helping to put down the Yellow Turbans, Liu Bei was made constable of a small town called Anxi. The three brothers shared one bed.' }] },
        { do: 'objective', text: 'Liu Bei is constable of Anxi, and all is quiet there. Let the weeks go by.' },
      ],
    },
    {
      id: 'inspector', trigger: 'week', when: { since: { turbans_done: 1 } },
      actions: [
        { do: 'flag', set: 'anxi_over' },
        { do: 'dialogue', place: 'anxi', lines: [
          ['narrator', 'An inspector comes from the governor. Liu Bei goes out to meet him, and bows. The inspector stays on his horse, and points with his whip.'],
          ['duyou', 'Constable Liu. And what sort of family do you come from?'],
          ['liubei', 'I am descended from a prince of the Han, sir. I have fought the Yellow Turbans in some thirty battles.'],
          ['duyou', 'You are a liar! You are no more a prince than my horse is! I was sent here to clear out officials like you!', { mood: 'angry' }],
          ['jianyong', 'He wants money, Liu Bei. They all do. Did you see how he looked at the curtains, to see what they cost?'],
          ['liubei', 'I have never taken a coin from the people here. What should I give him?'],
        ] },
        { do: 'narrate', lines: [
          'The next day the inspector tries to make a clerk swear that Liu Bei is a thief. Sixty old men come to speak for him, and they are beaten.',
          'Zhang Fei has been drinking. He rides by, sees the old men sitting in the road, and asks them why they are crying.',
        ] },
        { do: 'dialogue', place: 'anxi', lines: [
          ['zhangfei', 'You there, the thief who robs the people! Look up! Do you know who I am?', { mood: 'angry' }],
          ['narrator', 'He drags the inspector out by the hair, ties him to a post, and beats him with a willow branch until it snaps. By now he is on his tenth.'],
          ['duyou', 'Constable! Constable Liu! Save my life!', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'inspector', kind: 'decision', place: 'anxi',
          prompt: "Half the town is watching. The seal of a constable hangs at Liu Bei's belt. It is small, but he was proud of it. What does he do now?",
          options: [
            { label: 'Stop him, and leave the seal', zh: '掛', set: 'inspector_seal', history: true, counsel: ['guanyu', 'A thorn bush is no place for a phoenix, Brother. Kill this man, and let us go home, and think of something greater.'],
              effects: [{ flag: 'seal_hung' }, { rep: { virtue: 3 } }, { annal: "At Anxi Zhang Fei beat the inspector with willow branches. Liu Bei stopped him, hung his own seal round the man's neck, and left." }],
              actions: [{ do: 'dialogue', place: 'anxi', lines: [
                ['liubei', 'Brother, stop. ...That is enough. There is hardly any tree left.'],
                ['liubei', 'You have harmed these people, and you ought to die for it. I give you your life. And I give you my seal of office. We are going.', { mood: 'grave' }],
              ] }] },
            { label: 'Take over from Zhang Fei', zh: '鞭', set: 'inspector_whip', counsel: ['zhangfei', "What, you're going to do it yourself? You never let me... Big brother? Big brother, you're doing it wrong! It's all in the wrist!"],
              effects: [{ flag: 'whip_held' }, { rep: { dread: 4 } }, { loyalty: ['zhangfei', 8] }, { annal: 'At Anxi Liu Bei gave the inspector two hundred strokes with his own hand. Some still say that it was Zhang Fei who did it.' }],
              actions: [
                { do: 'level', officer: 'liubei', add: 1 },
                { do: 'dialogue', place: 'anxi', lines: [
                  ['liubei', 'You beat sixty old men. I counted them. This is for the first. This is for the second.', { mood: 'angry' }],
                  ['narrator', 'People who had known Liu Bei for years said that they had never seen him look like that. They saw it perhaps twice more in his life.'],
                ] },
              ] },
          ] },
        { do: 'effects', list: [{ annal: 'The brothers left Anxi that night, with soldiers after them. A friend called Liu Hui hid them in his house, and asked no questions.' }] },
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
          'Five years later Dong Zhuo holds the capital, and the Emperor. He burns and robs, and sleeps in the palace. "I told you!" says Zhang Fei.',
          'Eighteen lords swear to bring him down. One of them, Gongsun Zan, went to school with Liu Bei. He rides by, and sees three men by the road.',
        ] },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['gongsunzan', "Liu Bei! You can't still be only a constable! And who are these two?"],
          ['liubei', 'My brothers, Guan Yu and Zhang Fei. A mounted archer, and a foot archer. We three helped to put down the Yellow Turbans.'],
          ['gongsunzan', 'And that is all the rank they gave you for it? What a waste! Come with me, all three of you.'],
        ] },
        { do: 'narrate', lines: [
          "So they come to the great tent of the lords. Dong Zhuo's general, Hua Xiong, has killed four of their best men, and nobody dares to look up.",
        ] },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['yuanshao', 'If only I had brought my own two champions, Yan Liang and Wen Chou! Is there nobody here who can go out and face Hua Xiong?'],
          ['guanyu', "I will go. I will take Hua Xiong's head, and lay it before this tent."],
          ['yuanshu', 'Who is that? A mounted archer? Have we no generals left, that an archer answers for us? Put him out!', { mood: 'angry' }],
          ['caocao', 'Gently, Yuan Shu. He does not look like an archer to me, and how should Hua Xiong know it? ...Pour him a cup of hot wine first.', { mood: 'wry' }],
          ['guanyu', 'Pour the wine. I go now, and I shall come back for it.', { mood: 'grave' }],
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
          ['yuanshu', 'And there is your mounted archer, come back without the head!', { mood: 'wry' }],
          ['guanyu', 'Keep the wine warm. I have not finished with him.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'wine_won', trigger: 'battle_end', when: { att: 'guanyu', def: 'huaxiong', flag: 'wine_fight', winner: 'guanyu' },
      actions: [
        { do: 'unflag', set: 'wine_fight' },
        { do: 'status', officer: 'huaxiong', status: 'dead' },
        { do: 'dialogue', place: 'suanzao', lines: [
          ['narrator', "They hear the drums, and a shout as if the hills had fallen down. Then hoofs. Guan Yu walks in, and throws Hua Xiong's head on the floor."],
          ['guanyu', 'Now I will drink that wine.'],
          ['caocao', 'It is still warm.', { mood: 'grave' }],
          ['zhangfei', "My brother's got Hua Xiong's head! So what are we waiting for? In through the gate, and take Dong Zhuo alive!"],
          ['yuanshu', "We are the great ministers of the Han, and we wait our turn to speak! And here is some constable's foot soldier, shouting orders at us!", { mood: 'angry' }],
          ['narrator', "That night somebody sends beef and wine to the brothers' tent, with no name. Zhang Fei says that it was Cao Cao, the short man who spoke up."],
        ] },
        { do: 'effects', list: [{ deed: ['guanyu', 'Killed Hua Xiong at Sishui Gate, and drank the wine while it was warm'] }, { annal: '190. Guan Yu, a mounted archer, killed Hua Xiong in front of eighteen lords, and came back to his wine. It was still warm.' }] },
      ],
    },
    {
      id: 'three', trigger: 'week', when: { since: { wine_over: 1 }, notFlag: 'wine_fight', serves: { lubu: 'dong' } },
      actions: [
        { do: 'dialogue', place: 'hulao', lines: [
          ['narrator', "Now Lu Bu comes out of Hulao Gate. He is Dong Zhuo's champion, the strongest man alive. Eight lords ride against him, and he beats them all."],
          ['narrator', "Gongsun Zan goes out himself. Now he is riding for his life, and the point of Lu Bu's halberd is a foot behind his back."],
          ['zhangfei', 'Lu Bu! You have called three men father, and killed one of them for a horse! I am Zhang Fei of Yan, and I have come for you!', { mood: 'angry' }],
          ['narrator', 'Zhang Fei holds him alone for fifty bouts. Then Guan Yu rides in from the left. Thirty bouts more, and the two cannot bring him down.'],
          ['liubei', 'Look after the men for me, Jian Yong. My brothers are out there, and we swore that it would be all three of us.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'three_fight' },
        THREE_FIGHT,
      ],
    },
    { id: 'three_again', trigger: 'week', once: false, when: { flag: 'three_fight' }, actions: [THREE_FIGHT] },
    {
      id: 'three_battle', trigger: 'battle_start', once: false, when: { att: 'zhangfei', def: 'lubu', flag: 'three_fight' },
      actions: [{ do: 'battle', hero: OATH, boss: RENZHONG, foePower: 1.0, retreatAt: 0.35, time: 'day', place: 'pass', fate: 'fled', loseFate: 'fled', title: 'Three against Lu Bu', titleZh: '三英戰呂布', music: 'duel',
        note: '<b>Nobody can beat Lu Bu alone.</b> Keep all three brothers round him until he turns his horse.' }],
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
          ['narrator', 'The three of them ride round and round Lu Bu, like horses on a turning lantern. A hundred thousand men forget the war, and stand and watch.'],
          ['lubu', 'You with the big ears! And you two! Who are you? I have never heard of any of you!', { mood: 'angry' }],
          ['liubei', 'No. Nobody has.', { mood: 'wry' }],
          ['narrator', "Lu Bu thrusts once at Liu Bei's face, breaks out through the gap, and gallops back to the gate. Zhang Fei chases him right up to the wall."],
          ['zhangfei', 'He ran! Did you see? You all saw! He ran!'],
          ['guanyu', 'It took three of us, Brother.', { mood: 'grave' }],
          ['zhangfei', 'Well, there are three of us! There always will be! Why else did we swear?'],
        ] },
        { do: 'effects', list: [{ deed: ['liubei', 'Rode in beside his brothers against Lu Bu, before Hulao Gate'] }, { deed: ['zhangfei', 'Went out alone against Lu Bu, and held him for fifty bouts'] },
          { annal: 'At Hulao Gate three brothers whom nobody knew fought Lu Bu, and it was he who turned his horse. After that everybody had heard of them.' }] },
        { do: 'flag', set: 'hulao_won' },
      ],
    },

    // ───────── by the lamp ─────────
    {
      id: 'night_tree', trigger: 'week', when: { since: { first_over: 1 }, notFlag: 'first_fight' },
      actions: [
        { do: 'nighttalk', city: 'zhuo', pair: ['zhangfei', 'liubei'], title: 'Who Is Eldest', effects: [{ loyalty: ['zhangfei', 5] }], lines: [
          ['narrator', 'It is night in the camp. Liu Bei and Zhang Fei lie by the fire, and talk about the peach garden at home.'],
          ['zhangfei', "We should've climbed for it. That big peach tree. First one to the top's the big brother. I'd have won."],
          ['liubei', 'You would. And Guan Yu would have been half way up, with his sleeves neatly tucked in.'],
          ['zhangfei', 'And where would you be?'],
          ['liubei', 'At the bottom, holding the trunk. That is where a tree begins, Brother.', { mood: 'wry' }],
          ['zhangfei', '...I hate it when you say things like that.'],
        ] },
      ],
    },
    {
      id: 'night_beans', trigger: 'week', when: { since: { cage_over: 0 }, notFlag: 'turbans_done' },
      actions: [
        { do: 'nighttalk', city: 'anxi', pair: ['guanyu', 'jianyong'], title: 'The Man in Xie', effects: [{ bond: ['guanyu', 'jianyong', 'friend'] }], lines: [
          ['narrator', "It is night. Jian Yong, Liu Bei's oldest friend, sits up with Guan Yu, and asks him about the man he killed when he was young."],
          ['jianyong', 'I have always wanted to ask you. That man in Xie, the one you killed. What had he done?'],
          ['guanyu', 'He filled in every well in the town except his own. If a family wanted water, they had to send their daughter to him for it.', { mood: 'grave' }],
          ['jianyong', 'Ah.'],
          ['guanyu', "People think that I was angry. I was not. I went from door to door, and asked whose business it was to stop him. It was nobody's.", { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'zhoucang', trigger: 'battle_end', when: { fights: 'zhoucang', winner: 'guanyu', serves: { zhoucang: 'yellow', peiyuanshao: 'yellow' } },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'Guan Yu has beaten Zhou Cang, a captain of the Yellow Turbans. That night Zhou Cang sits by the fire with his friend Pei Yuanshao.'],
          ['zhoucang', 'Who was that, with the long beard?'],
          ['peiyuanshao', 'Some seller of beans, they say. Why? Are you hurt?'],
          ['zhoucang', 'No. ...He beat me, and then he looked at me, as if I could be a better man than this.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 21, notFlag: 'turbans_done' },
      actions: [{ do: 'dialogue', lines: [['zoujing', 'The court is sending Huangfu Song, with a great army. If you want to finish this war yourselves, you had better be quick.']] }],
    },
  ],
};
