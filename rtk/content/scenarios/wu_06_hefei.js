// Chronicle, Wu path, Chapter 6: "Xiaoyao Ford" (213-217 AD).
// Lü Meng asks for a wall, and is laughed at. Cao Cao comes down to the Ruxu with four hundred thousand men, looks
// at Sun Quan's fleet, and wishes he were its father. A letter sends him home. Then Hefei: a hundred thousand men,
// a sealed box, eight hundred riders at dawn, a broken bridge, and a groom with a whip. Ling Tong comes home alone.
// Gan Ning takes a hundred riders for a walk in Cao Cao's camp, and shoots one arrow for the right man. Zhou Tai
// goes in three times. Lu Su dies.
//
// Flags: storm_over · ship_over · cao_gone (Wan opens) · road_north (Juchao opens; shut again after the ford) ·
// jing_over · siege_on (won, part one) · raid_over · plague_over · ford_over · hundred_over · duel_over ·
// three_over · cup_over · peace_made (won).
import { CAST } from '../cast.js';

const WU = { armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16', plume: '#ff9a8a' };
const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };

// 1. The storm: Dong Xi's five-decked ship in the river mouth, and Cao Ren's oilskin boats.
const STORM_FIGHT = { do: 'fight', att: 'caoren', def: 'dongxi', road: ['juchao', 'ruxu'], sup: { caoren: ['xiahoudun'], dongxi: ['xusheng'] } };
// 2. Dawn before Hefei: Zhang Liao wants one man on one hill.
const RAID_FIGHT = { do: 'fight', att: 'zhangliao', def: 'sunquan', road: ['hefei', 'xiaoyao'], sup: { zhangliao: ['lidian'], sunquan: ['panzhang', 'xusheng'] } };
// 3. The ford: Ling Tong and three hundred men, with Gan Ning shooting over their heads.
const FORD_FIGHT = { do: 'fight', att: 'zhangliao', def: 'lingtong', road: ['hefei', 'xiaoyao'], sup: { zhangliao: ['yuejin'], lingtong: ['ganning'] } };
// 4. A hundred riders in the dark, or three thousand.
const HUNDRED_FIGHT = { do: 'fight', att: 'ganning', def: 'caocao', road: ['ruxu', 'juchao'], sup: { caocao: ['xiahoudun'] } };
const THOUSANDS_FIGHT = { do: 'fight', att: 'ganning', def: 'caocao', road: ['ruxu', 'juchao'], sup: { ganning: ['lingtong'], caocao: ['xiahoudun', 'caoren'] } };
// 5. Ling Tong and the man who pulled up the bridge.
const DUEL_FIGHT = { do: 'fight', att: 'lingtong', def: 'yuejin', road: ['ruxu', 'juchao'] };
// 6. Zhou Tai goes in.
const THREE_FIGHT = { do: 'fight', att: 'zhoutai', def: 'xuchu', road: ['ruxu', 'juchao'], sup: { zhoutai: ['xusheng'], xuchu: ['pangde'] } };

const POST = { at: 0.5, heal: 0.3, atk: 1.2, def: 1.3, secs: 25, zh: '守船不去', en: 'STILL ON HIS SHIP', line: 'My lamp is still burning, gentlemen! Come up the side, one at a time!' };
const LORD = { at: 0.5, heal: 0.2, atk: 1.2, def: 1.3, secs: 25, zh: '紫髯將軍', en: 'THE PURPLE BEARD', line: 'I have counted you, General! There are only eight hundred of you, and I am still here!' };
const SON = { at: 0.5, heal: 0.25, atk: 1.3, def: 1.3, secs: 30, zh: '國士之風', en: 'LING CAO\'S SON', line: "My father's company, to me! Our lord is not over the river yet!" };
const BELLS = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.15, secs: 25, zh: '錦帆甘寧', en: 'THE MAN WITH BELLS ON', line: 'Can you hear my bells, Cao Cao? Everybody else on this river can!' };
const DOOR = { at: 0.55, heal: 0.3, atk: 1.3, def: 1.3, secs: 30, zh: '三入重圍', en: 'THE THIRD TIME IN', line: 'My lord, I am here. This time you walk in front of me.' };

// everyone who could be standing north of the river when the story calls them back to it
const HOST = ['sunquan', 'lumeng', 'lusu', 'zhoutai', 'jiangqin', 'ganning', 'lingtong', 'chenwu', 'panzhang', 'xusheng', 'dingfeng', 'zhuran', 'chengpu', 'huanggai', 'handang', 'zhangzhao', 'zhugejin'];

// The ford itself follows straight on from the answer to "who goes last?"
const FORD = [
  { do: 'camera', city: 'xiaoyao', distance: 34 },
  { do: 'dialogue', place: 'xiaoyao', lines: [
    ['narrator', 'By noon the army is across the river and going home. Only Sun Quan is left on the near bank, with four captains and a thousand men.'],
    ['zhangliao', 'Now.', { mood: 'grave' }],
    ['narrator', "Every gate of Hefei opens at once, and Zhang Liao's horsemen ride for the bridge."],
    ['ganning', 'Why have the drums stopped? Who told you to stop? Play something! Play anything!', { mood: 'angry' }],
    ['lumeng', 'They are between us and our lord! Gan Ning, your bows! Ling Tong, get to him!'],
    ['lingtong', 'My father\'s company, to me! All three hundred! My lord, the bridge! Go!', { mood: 'angry' }],
    ['sunquan', 'Ling Tong...', { mood: 'grave' }],
    ['lingtong', 'Please go, my lord. I cannot fight and look after you as well.', { mood: 'grave' }],
  ] },
  { do: 'flag', set: 'ford_fight' },
  FORD_FIGHT,
];

export default {
  id: 'wu_06_hefei',
  path: 'wu',
  chapter: 6,
  title: 'Xiaoyao Ford',
  zh: '逍遙津',
  year: 213,
  player: 'wu',
  act: { n: 4, zh: '三分天下', en: 'Three Thrones' },
  // the novel's own couplet, chapter 67
  couplet: { zh: '曹操平定漢中地　張遼威震逍遙津', en: 'Cao Cao subdues the land of Hanzhong. Zhang Liao shakes the ford at Xiaoyao.' },
  blurb: 'Zhou Yu is dead, and Cao Cao is coming back to the river. Sun Quan has two captains who cannot bear each other, and a city, Hefei, that he cannot leave alone.',
  region: { lon: [115.0, 120.4], lat: [29.7, 33.4] },
  camera: { city: 'ruxu', distance: 56 },
  resources: { gold: 160, food: 620 },
  castleScale: 0.78,
  ending: { victory: { zh: '躍馬津橋', city: 'ruxu' }, defeat: { zh: '江門失守', city: 'ruxu' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Quan', title: 'House of Sun', zh: '孫', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'jianye', ai: 'player' },
    wei: { id: 'wei', name: 'Cao Cao', title: 'The Chancellor\'s Army', zh: '曹', ruler: 'caocao', color: '#3f7ad8', color2: '#8fb6ff', major: true, capital: 'shouchun', ai: 'normal', aggression: 0.4, graceWeeks: 8, maxPlans: 1, maxAttackers: 2 },
  },
  relations: [],

  // The Yangtze runs up the east side, the Ruxu comes down to it out of Lake Chao, and the Fei runs north past
  // Hefei. Hefei never opens: nobody from the south ever got into it, and the story ends the siege at its gate.
  cities: [
    { id: 'jianye', name: 'Jianye', zh: '建業', lon: 119.35, lat: 31.8, size: 3, kind: 'city', role: 'metro', owner: 'wu', fort: 4 },
    { id: 'wuhu', name: 'Wuhu', zh: '蕪湖', lon: 118.95, lat: 30.65, size: 2, kind: 'city', role: 'farm', owner: 'wu', fort: 2 },
    { id: 'ruxu', name: 'Ruxu', zh: '濡須', lon: 118.0, lat: 31.05, size: 2, kind: 'camp', role: 'port', owner: 'wu', fort: 3 },
    { id: 'juchao', name: 'Juchao', zh: '居巢', lon: 117.05, lat: 31.5, size: 1, kind: 'camp', role: 'camp', owner: 'wei', fort: 5 },
    { id: 'wan', name: 'Wan', zh: '皖城', lon: 116.5, lat: 30.5, size: 2, kind: 'city', role: 'granary', owner: 'wei', fort: 5 },
    { id: 'liuan', name: 'Lu\'an', zh: '六安', lon: 115.85, lat: 31.45, size: 1, kind: 'city', role: 'market', owner: null, fort: 1 },
    { id: 'hefei', name: 'Hefei', zh: '合肥', lon: 117.05, lat: 32.35, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 5 },
    { id: 'xiaoyao', name: 'Xiaoyao Ford', zh: '逍遙津', lon: 118.15, lat: 32.2, size: 1, kind: 'camp', role: 'ford', owner: 'wei', fort: 5 },
    { id: 'shouchun', name: 'Shouchun', zh: '壽春', lon: 116.0, lat: 32.6, size: 2, kind: 'city', role: 'barracks', owner: 'wei', fort: 4 },
  ],
  roads: [
    ['jianye', 'ruxu'], ['jianye', 'wuhu'], ['wuhu', 'ruxu'],
    // (shut to Sun Quan while Cao Cao's whole army is across the river, and shut again when it comes back)
    ['ruxu', 'juchao', { lock: 'road_north', by: 'wei' }], ['ruxu', 'wan', { lock: 'cao_gone', by: 'wei' }],
    ['wan', 'juchao'], ['wan', 'liuan'], ['liuan', 'juchao'],
    ['juchao', 'xiaoyao', { lock: 'road_north', by: 'wei' }],
    // Hefei and the Huai behind it stay Wei's
    ['juchao', 'hefei', { lock: 'truce', by: 'wei' }], ['xiaoyao', 'hefei', { lock: 'truce', by: 'wei' }], ['hefei', 'shouchun', { lock: 'truce', by: 'wei' }],
    ['liuan', 'shouchun', { lock: 'truce', by: 'wei' }],
  ],

  officers: [
    // (the story needs every one of these at the ford or after it: they are never taken in an ordinary fight)
    { id: 'sunquan', faction: 'wu', city: 'ruxu', lv: 18, elusive: true, quote: 'How many of them are there? No, do not tell me "a great many". Count.' },
    { id: 'lumeng', faction: 'wu', city: 'ruxu', lv: 18, elusive: true, quote: 'I have read about this, my lord. In the book, the other side loses.' },
    { id: 'lusu', faction: 'wu', city: 'ruxu', lv: 16, elusive: true, name: 'Lu Su', zh: '魯肅', war: 42, lead: 76, int: 88, troops: ['archer', 'shield'], special: { name: 'Alliance on the River', zh: '聯劉抗曹', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'scholar', hair: '#1a1410', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Cao Cao, Liu Bei, and we are the three legs of one pot, my lord. Take any one of them away, and it falls over.' },
    { id: 'zhoutai', faction: 'wu', city: 'ruxu', lv: 19, elusive: true, quote: 'Behind me.' },
    { id: 'ganning', faction: 'wu', city: 'ruxu', lv: 19, elusive: true, quote: 'If they can hear the bells, they can run. I think of it as manners.' },
    { ...CAST.lingtong, faction: 'wu', city: 'ruxu', lv: 18, elusive: true, quote: 'My father\'s company. Three hundred men. I know all their mothers.' },
    { ...CAST.jiangqin, faction: 'wu', city: 'ruxu', lv: 17 },
    { ...CAST.dongxi, faction: 'wu', city: 'ruxu', lv: 17, elusive: true, quote: 'I was told to stay here. So I am staying.' },
    { ...CAST.xusheng, faction: 'wu', city: 'ruxu', lv: 17, elusive: true },
    { ...CAST.chenwu, faction: 'wu', city: 'jianye', lv: 17, elusive: true },
    { ...CAST.panzhang, faction: 'wu', city: 'wuhu', lv: 16, elusive: true },
    { ...CAST.zhuran, faction: 'wu', city: 'wuhu', lv: 15, elusive: true },
    { ...CAST.dingfeng, faction: 'wu', city: 'jianye', lv: 15 },
    { ...CAST.chengpu, faction: 'wu', city: 'jianye', lv: 17, elusive: true },
    { id: 'huanggai', faction: 'wu', city: 'wuhu', lv: 17 },
    { ...CAST.handang, faction: 'wu', city: 'wuhu', lv: 17 },
    { ...CAST.zhangzhao, faction: 'wu', city: 'jianye', lv: 14, elusive: true },
    { ...CAST.zhugejin, faction: 'wu', city: 'jianye', lv: 14 },
    { id: 'luxun', faction: null, status: 'reserve', city: 'wuhu', lv: 17, elusive: true, quote: 'I am so sorry. Is this a bad moment? I can wait.' },
    // Cao Cao's army on the north bank: four hundred thousand, by its own account
    { id: 'caocao', faction: 'wei', city: 'juchao', lv: 21, hold: true, elusive: true },
    { id: 'xiahoudun', faction: 'wei', city: 'juchao', lv: 20, hold: true, elusive: true, look: { eyepatch: true } },
    { id: 'caoren', faction: 'wei', city: 'juchao', lv: 20, hold: true, elusive: true },
    { id: 'xuchu', faction: 'wei', city: 'juchao', lv: 20, hold: true, elusive: true },
    { id: 'pangde', faction: null, status: 'reserve', city: 'shouchun', lv: 20, elusive: true, look: { ...WEI, horse: '#ece8e0' } },
    { id: 'zangba', faction: 'wei', city: 'juchao', lv: 19 },
    // the garrisons
    { id: 'zhuguang', faction: 'wei', city: 'wan', lv: 18, name: 'Zhu Guang', zh: '朱光', war: 54, lead: 68, int: 62, troops: ['shield', 'archer'], special: { name: 'The Rice of Wan', zh: '皖城屯田', kind: 'rally', power: 0.95 }, look: { body: 'big', skin: '#d9a77f', ...WEI, helm: 'cap', hair: '#2a2018', beard: 'full', weapon: 'sword', mount: 'horse', horse: '#6b4a2e' }, quote: 'I was sent here to grow rice, and I have grown it. Kindly keep your boots out of it.' },
    { id: 'xieqi', faction: 'wei', city: 'wan', lv: 18, name: 'Xie Qi', zh: '謝奇', war: 66, lead: 62, int: 50, troops: ['spear', 'sword'], special: { name: 'Captain of Qichun', zh: '蘄春典農', kind: 'sweep', power: 0.95 }, look: { body: 'male', skin: '#cf9a6e', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'goatee', weapon: 'spear', mount: 'horse', horse: '#4a3626' }, quote: 'He wrote me a very civil letter. I did not answer it, and then he came himself.' },
    { id: 'sunguan', faction: 'wei', city: 'juchao', lv: 18, name: 'Sun Guan', zh: '孫觀', war: 72, lead: 68, int: 44, troops: ['spear', 'cavalry'], special: { name: 'Old Friend of Taishan', zh: '泰山舊將', kind: 'pierce', power: 0.95 }, look: { body: 'big', skin: '#cf9a6e', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3626' }, quote: 'I have an arrow in my foot. I have another foot.' },
    { ...CAST.caozhen, faction: 'wei', city: 'xiaoyao', lv: 19 },
    { id: 'zhuling', faction: 'wei', city: 'xiaoyao', lv: 18, name: 'Zhu Ling', zh: '朱靈', war: 70, lead: 74, int: 60, troops: ['shield', 'spear'], special: { name: 'He Stayed Behind', zh: '從公不返', kind: 'quake', power: 0.95 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'plume', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#6b4a2e' }, quote: 'Yuan Shao only lent me to Lord Cao. That was years ago, and nobody has asked for me back.' },
    { id: 'zhangliao', faction: 'wei', city: 'hefei', lv: 22, hold: true, elusive: true, quote: 'Zhang Liao of Yanmen! You need not get up. I shall come to you.' },
    { id: 'lidian', faction: 'wei', city: 'hefei', lv: 18, hold: true, elusive: true, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: 'Scholar\'s Ambush', zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I do not have to like Zhang Liao. I only have to fight on his left.' },
    { id: 'yuejin', faction: 'wei', city: 'hefei', lv: 19, hold: true, elusive: true },
    { id: 'manchong', faction: 'wei', city: 'shouchun', lv: 17, name: 'Man Chong', zh: '滿寵', war: 62, lead: 82, int: 84, troops: ['shield', 'archer'], special: { name: 'The White Horse Oath', zh: '沉馬為誓', kind: 'rally', power: 1.05 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#e8e4dc', cape: true }, quote: 'Hefei has a good wall and a bad well. I have written to the Chancellor about the well.' },
    // across the Xiang: he comes to a meeting with one sword, and a man to carry it
    { id: 'guanyu', faction: null, status: 'reserve', city: 'liuan', lv: 21 },
    { id: 'zhoucang', faction: null, status: 'reserve', city: 'liuan', lv: 18 },
  ],
  npcs: [
    // Sun Quan's groom, who has never been asked for his opinion before
    { id: 'messenger', name: 'Gu Li', zh: '谷利', faction: 'wu', look: { body: 'slim', skin: '#d9a77f', ...WU, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'none' } },
  ],

  items: [
    { id: 'twocups', name: 'Two Cups, Sealed', zh: '兩杯酒', stat: 'hp', bonus: 100, desc: 'Cao Cao promised these to Sun Jian in the spring of 191, and never paid. Now he sends them to the son, and says that he is sorry to be late.' },
    { id: 'parasol', name: 'Blue Silk Parasol', zh: '青羅傘', stat: 'lead', bonus: 6, desc: "Sun Quan's own parasol. He gave it to Zhou Tai, who had never in his life minded the rain." },
    'mengde', 'goldenarmor',
  ],
  treasury: [],

  // Espionage (js/envoys.js) is new in this chapter: Lü Meng brings it up once Cao Cao has gone home (event `spies`), as
  // he did in the histories, when he sent people to Xie Qi at Wan.
  envoys: { spy: { from: 'spies_out' } },

  objectives: {
    text: 'Hold the river mouth at Ruxu until Cao Cao goes home. Then take Wan, Juchao, and Xiaoyao Ford, and lay siege to Hefei.',
    win: [
      { type: 'flag', flag: 'siege_on', towns: ['wan', 'juchao', 'xiaoyao'], text: 'Take Wan, Juchao, and Xiaoyao Ford, and shut Zhang Liao up in Hefei' },
      { type: 'flag', flag: 'peace_made', text: 'Bring the army home from Hefei, and hold the river' },
    ],
    lose: [
      { type: 'lose_city', city: 'ruxu', text: 'Ruxu has fallen. It was the door to the river, and Cao Cao is standing in the doorway.' },
      { type: 'deadline', week: 23, unless: 'siege_on', text: 'Cao Cao is back from Hanzhong with his whole army, and Hefei has never been besieged. There will be no second summer like this one.' },
    ],
  },

  // (Wu brings seventeen officers to nine towns, and none of the great ones can be taken: Wei's garrisons need the
  // weight. The story battles set it off again with `foePower`)
  difficulty: { easy: { enemyPower: 1 }, normal: { enemyPower: 1.48, ai: 1.2, storyPower: 1.2 }, hard: { enemyPower: 1.85, enemyRecruit: 1.25, storyPower: 1.45 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: "Sun Quan never took Hefei. The war has cost him two captains, three hundred men whose names he knows by heart, and Lu Su. But Cao Cao has gone home, and the river is still Wu's. And Gan Ning and Ling Tong, who once could not sit at one table, now sit side by side.",
    teaser: 'Guan Yu marches north against Cao Cao with nearly every man he has. He leaves Jing behind him almost empty, and he has never heard of the young man who is watching it. Listen to the next chapter: White-Robed Crossing.',
    defeat: "Cao Cao's whole army has come down to the river. On the other side lies Jianye, and nobody there sleeps tonight.",
  },

  tutorial: [],

  onMemory: {
    zhoutai_scars: { effects: [{ troops: ['zhoutai', 0.1] }], line: ['narrator', "Zhou Tai stands at the tent door. Years ago he took twelve wounds saving Sun Quan's life, and Sun Quan remembers where each of them is."] },
    feud_cooled: { line: ['narrator', "Gan Ning once killed Ling Tong's father. The two sit at one table now, but Ling Tong always leaves an empty place between them."] },
    feud_open: { line: ['narrator', "Gan Ning, who killed Ling Tong's father, is back from up the river. Ling Tong hears his bells before he sees the boat, and moves his tent."] },
  },

  events: [
    // ───────── the wall ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '213 AD. Zhou Yu is dead, and for three years the river has been quiet. Now Cao Cao is coming down to it with four hundred thousand men.',
          "At Ruxu a small river runs out of the lakes into the Yangtze. Cao Cao's ships must come out there, and there Sun Quan waits for him.",
        ] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['lumeng', 'Let me build a wall, my lord! Here, across the mouth of the river, curved like a new moon.'],
          ['jiangqin', 'A wall? We go ashore, we fight, we wash our feet in the boat, and we go home. What is a wall for?'],
          ['ganning', "A wall is for hiding behind. I wear bells, Lü Meng! Who is going to believe that I'm hiding?", { pose: 'taunt' }],
          ['lumeng', 'Nobody wins every fight. One day there will be horses behind us, and no time to reach the water. Where will you wash your feet then?'],
          ['zhangzhao', 'He has been reading again, my lord.'],
          ['sunquan', 'I know. I told him to. I did not expect him to start using it.', { mood: 'wry' }],
        ] },
        { do: 'choice', id: 'wall', kind: 'decision', place: 'ruxu',
          prompt: 'Lü Meng wants a crescent wall at the mouth of the Ruxu. The other officers say that boats are wall enough. Which is it to be?',
          options: [
            { label: 'Build Lü Meng\'s wall', zh: '塢', set: 'wall_built', history: true, counsel: ['lusu', 'They laughed at me too, my lord, the first year I served you. A wall costs us a month. Having none may cost us the army.'],
              effects: [{ loyalty: ['lumeng', 5] }, { annal: 'Lü Meng built a wall like a new moon at the mouth of the Ruxu. Everybody laughed at it, until it was needed.' }],
              actions: [
                { do: 'fort', city: 'ruxu', add: 2 },
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['sunquan', 'Build it. And put a step on the inside, Lü Meng, down to the water. For their feet.'],
                ] },
                { do: 'toast', text: 'Lü Meng\'s wall is up. The defences of Ruxu rise by two.' },
              ] },
            { label: 'Boats are wall enough', zh: '舟', set: 'wall_none', counsel: ['jiangqin', "Cao Cao's men can dig for a month as well as we can, my lord. They cannot row for a month. Spend it on the boats."],
              effects: [{ loyalty: ['jiangqin', 5] }, { annal: 'Lü Meng asked for a wall at the mouth of the Ruxu. Sun Quan gave the month to the rowers instead.' }],
              actions: [
                { do: 'rally', in: 'ruxu', faction: 'wu', troops: 0.35 },
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['lumeng', 'Yes, my lord. ...I shall keep the drawing.'],
                ] },
                { do: 'toast', text: 'A month at the oars: every company at Ruxu fills up its ranks.' },
              ] },
          ] },
        { do: 'camera', city: 'juchao', distance: 40 },
        { do: 'dialogue', place: 'juchao', lines: [
          ['caoren', 'Forty camps, my lord, from the lake to the river. The men have been told not to look at the water.'],
          ['caocao', 'Quite right. The last time I looked at that water, it was on fire.', { mood: 'wry' }],
        ] },
        { do: 'objective', text: 'Cao Cao is at Juchao. Hold the river mouth at Ruxu, and get your companies ready.' },
      ],
    },

    // ───────── Dong Xi's ship ─────────
    {
      id: 'storm', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'move', officers: ['dongxi', 'xusheng'], city: 'ruxu' },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'It is night, and the wind is rising. Dong Xi guards the river mouth for Sun Quan, in a ship five decks high with a tower at each end.'],
          ['caoren', 'Take every oilskin boat we have! That ship is tall and top-heavy, and tonight she has the storm to fight as well as us.'],
          ['xusheng', 'She is dragging her anchors, General! The men want to get down into the small boats!'],
          ['dongxi', 'Then send them down. Our lord told me to hold the river mouth. I stay until he tells me to go.'],
          ['xusheng', 'He cannot tell you, sir! Nobody can get here through this storm!'],
          ['dongxi', 'Then I stay. ...Here they come. You, hold my lamp.', { mood: 'wry' }],
        ] },
        { do: 'flag', set: 'storm_fight' },
        STORM_FIGHT,
      ],
    },
    { id: 'storm_again', trigger: 'week', once: false, when: { flag: 'storm_fight' }, actions: [STORM_FIGHT] },
    {
      id: 'storm_battle', trigger: 'battle_start', once: false, when: { att: 'caoren', def: 'dongxi', flag: 'storm_fight' },
      actions: [{ do: 'battle', endure: 58, hunt: true, hero: POST, foePower: 0.95, time: 'storm', weather: 'rain', place: 'fleet', loseFate: 'fled', quiet: true, title: 'Dong Xi\'s Ship', titleZh: '董襲守船', music: 'duel',
        naval: { home: 'player' },
        held: { gen: 0.8, zh: '不離', en: 'HE DID NOT LEAVE', zh1: '守', done: 'The small boats are clear', line: 'The last of the small boats is clear of the ship.', log: 'Dong Xi held his ship until the small boats were clear.',
          msg: '<b>Night, and a storm.</b> Hold the great ship until the small boats are away. Dong Xi does not mean to be in one of them.' } }],
    },
    {
      id: 'storm_held', trigger: 'battle_end', when: { att: 'caoren', def: 'dongxi', flag: 'storm_fight', escaped: true },
      actions: [{ do: 'dialogue', place: 'ruxu', lines: [
        ['narrator', "Cao Ren's boats turn back for the north bank, and Dong Xi's men are safe in the small boats. Xu Sheng counts them twice. One man is missing."],
      ] }],
    },
    {
      id: 'storm_lost', trigger: 'battle_end', when: { att: 'caoren', def: 'dongxi', flag: 'storm_fight', escaped: false },
      actions: [
        { do: 'losses', in: 'ruxu', faction: 'wu', troops: 0.75 },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', "Cao Ren's oilskin boats have got in among the mooring ropes. Half of Dong Xi's small boats never reach the bank."],
        ] },
      ],
    },
    {
      id: 'storm_done', trigger: 'battle_end', when: { att: 'caoren', def: 'dongxi', flag: 'storm_fight' },
      actions: [
        { do: 'unflag', set: 'storm_fight' },
        { do: 'flag', set: 'storm_over' },
        { do: 'effects', list: [{ deed: ['dongxi', 'Told to hold the river mouth, he held it until his ship went down.'] }, { annal: 'Dong Xi\'s ship went down in a storm in the mouth of the Ruxu. He had been told to stay there, and he stayed.' }] },
        { do: 'status', officer: 'dongxi', status: 'dead' },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'At midnight the wind catches the great ship by her towers. She goes over slowly, with one lamp still burning on the top deck.'],
          ['xusheng', 'There was a boat for him, my lord. I was holding the rope of it.', { mood: 'grief' }],
          ['sunquan', 'What did he say?', { mood: 'grave' }],
          ['xusheng', 'That you had told him to hold the river mouth, my lord, and that you had not said until when.', { mood: 'grief' }],
          ['sunquan', 'No. I did not. ...I left out a few words, and it has cost me Dong Xi.', { mood: 'grief' }],
        ] },
      ],
    },

    // ───────── arrows on one side ─────────
    {
      id: 'ship', trigger: 'week', when: { since: { storm_over: 1 }, notFlag: 'ship_over' },
      actions: [
        { do: 'flag', set: 'ship_over' },
        { do: 'dialogue', place: 'juchao', lines: [
          ['narrator', "There is fog on the river. Sun Quan takes one big ship across, to see with his own eyes how Cao Cao's army is camped."],
          ['lusu', 'You could have sent somebody, my lord.'],
          ['sunquan', 'He would have come back and told me what he thought I wanted. How many cooking fires is that?'],
          ['zhoutai', 'Too close.'],
          ['narrator', "Cao Cao's men hear the ship. Ten thousand crossbows shoot from the bank together, and her whole left side is covered with arrows."],
          ['ganning', 'We\'re going over, my lord! It\'s the arrows! There\'s a forest growing on that side!'],
        ] },
        { do: 'choice', id: 'ship', kind: 'decision', place: 'juchao',
          prompt: 'So many arrows are stuck in one side of Sun Quan\'s ship that she is beginning to go over. What does he do about it?',
          options: [
            { label: 'Turn her round. Even it up', zh: '轉', set: 'ship_turned', history: true, counsel: ['lumeng', 'There is straw along both rails, my lord. She will go home level, and with more arrows than she came with.'],
              effects: [{ rep: { virtue: 1 } }, { annal: 'Cao Cao\'s archers filled one side of Sun Quan\'s ship until she leaned. He turned her about, let them fill the other, and went home level.' }],
              actions: [
                { do: 'dialogue', place: 'juchao', lines: [
                  ['sunquan', 'They have only shot at one side of us. Turn her round, and let them do the other. It will keep us level.', { mood: 'wry' }],
                  ['narrator', 'The ship turns in front of the whole north bank, and her other side fills up too. When she is level, Sun Quan has the band play them home.'],
                  ['sunquan', 'When I was nine I asked my father\'s captains what an arrow costs. Nobody told me that one could get them for nothing.', { mood: 'wry' }],
                ] },
                { do: 'supply', gold: 100 },
                { do: 'toast', text: 'A hundred gold\'s worth of arrows, delivered to the door by Cao Cao.' },
              ] },
            { label: 'Shoot back, and row', zh: '射', set: 'ship_rowed', counsel: ['ganning', 'They\'ve given us all those, and we send none back? Put me up on the high side, my lord. I\'ll shoot downhill!'],
              effects: [{ loyalty: ['ganning', 4] }, { rep: { dread: 2 } }, { annal: 'Cao Cao\'s archers filled one side of Sun Quan\'s ship until she leaned. Gan Ning climbed up the high side and sent some of them back.' }],
              actions: [
                { do: 'losses', officers: ['caoren', 'xiahoudun', 'xuchu', 'zangba'], troops: 0.8 },
                { do: 'dialogue', place: 'juchao', lines: [
                  ['narrator', 'Gan Ning shoots downhill from the high rail, all the way home. He says that the slope is a great help.'],
                ] },
              ] },
          ] },
        { do: 'dialogue', place: 'juchao', lines: [
          ['caocao', 'Whose ship was that?'],
          ['xiahoudun', "Sun Quan's. He came to look at us himself, my lord."],
          ['caocao', 'And look at them. Not an oar out of its place, not a flag hung crooked. How old is he? Thirty?'],
          ['caocao', "A man should have a son like Sun Quan! Liu Biao's boys could not keep one province.", { mood: 'grave' }],
          ['xiahoudun', 'You have sons of your own, my lord.'],
          ['caocao', 'I shall tell them I said so. It may do them good.', { mood: 'wry' }],
          ['caocao', "I knew that boy's father, Xiahou Dun. I still owe him two cups of wine.", { mood: 'grief' }],
        ] },
        { do: 'effects', list: [{ annal: "Cao Cao looked at Sun Quan's fleet, and said that a man should have a son like Sun Quan." }] },
      ],
    },

    // ───────── a letter in two pages ─────────
    {
      id: 'letter', trigger: 'week', when: { since: { ship_over: 1 }, notFlag: 'cao_gone' },
      actions: [
        { do: 'flag', set: 'cao_gone' },
        { do: 'narrate', lines: ['It rains for a month. The two armies look at each other across a great deal of brown water, and every day the water is wider.'] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['zhangzhao', 'My lord means to write to Cao Cao? In what tone?'],
          ['sunquan', 'A polite one. "The spring floods are coming. You had better go."'],
          ['zhangzhao', 'That is the whole of the letter?'],
          ['sunquan', 'There is a second page. "While you live, I cannot sleep."'],
          ['zhangzhao', 'One does not put a thing like that in a letter, my lord!', { mood: 'angry' }],
          ['sunquan', 'It is true, though. I thought he might like one that was.', { mood: 'grave' }],
        ] },
        { do: 'dialogue', place: 'juchao', lines: [
          ['narrator', 'Cao Cao reads the first page, and then the second, and puts back his head, and laughs until the tent poles shake.'],
          ['caocao', 'Sun Quan does not lie to me! It is the first honest letter I have had in ten years. Strike the camp.'],
          ['xuchu', 'We are going home? For a letter?'],
          ['caocao', 'For the water, Xu Chu. It is rising, and the letter only says so politely. ...And send him this. I owed it to his father.', { mood: 'grave' }],
        ] },
        { do: 'item', item: 'twocups', to: 'sunquan' },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'A boat with a white flag brings Sun Quan two cups of wine, sealed with wax, and a note: "I promised these to your father. I am late."'],
          ['sunquan', 'That is the worst thing about him. He remembers.', { mood: 'grief' }],
        ] },
        ...['caocao', 'xiahoudun', 'caoren', 'xuchu'].map((officer) => ({ do: 'status', officer, status: 'reserve' })),
        { do: 'date', year: 214, season: 'Summer' },
        { do: 'flag', set: 'road_north' },
        { do: 'rally', in: ['ruxu', 'jianye', 'wuhu'], faction: 'wu', troops: 0.4 },
        { do: 'effects', list: [{ annal: 'Sun Quan wrote to Cao Cao that the spring floods were coming, and that he could not sleep while he lived. Cao Cao laughed, and went home.' }] },
        { do: 'narrate', lines: ["A year goes by. Cao Cao has gone west to fight another war. At Wan, north of the river, his farmers' rice comes up very green."] },
        { do: 'dialogue', place: 'wan', lines: [
          ['lumeng', 'He has put a man called Zhu Guang at Wan, my lord, to grow rice. One good harvest there, and it will be ten thousand soldiers.'],
          ['lumeng', 'Two good harvests, and we\'ll never get him out. Let me go now, my lord, while it is still only rice!'],
        ] },
        { do: 'objective', text: 'The roads north are open. Take Wan and Juchao, and then Xiaoyao Ford beside Hefei, before the end of week 23.' },
      ],
    },

    // ───────── the way to Hefei ─────────
    {
      id: 'wan_words', trigger: 'battle_start', when: { city: 'wan', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'wan', lines: [
        ['lumeng', 'No towers, no mound, no tunnels. They take a month, and by then the river will have dropped and left our boats in the mud. We climb.'],
        ['ganning', 'See this chain? Get me to the foot of that wall, and I\'m on top of it before they\'ve lit their stoves!'],
        ['lumeng', 'At first light, then. Tell the cooks to stay in bed. We\'ll eat breakfast in there.', { mood: 'wry' }],
      ] }],
    },
    // ───────── a caller after dark: the Envoys page of Domestic Affairs ─────────
    {
      id: 'spies', trigger: 'week', when: { since: { cao_gone: 1 }, notFlag: 'spies_out', serves: { lumeng: 'wu', lusu: 'wu' }, owner: { wan: 'wei' } },
      actions: [
        { do: 'dialogue', place: 'ruxu', lines: [
          ['lumeng', 'Xie Qi keeps the rice at Wan for Cao Cao, my lord. He is a long way from home, and nobody writes to him.'],
          ['lusu', 'And you want to write to him, Lü Meng?'],
          ['lumeng', 'I want to send somebody clever, after dark, with a present. If he says no, we shall at least know where the gate is.'],
          ['sunquan', 'You have been reading again.', { mood: 'wry' }],
        ] },
      ],
    },
    { id: 'spies_open', trigger: 'week', when: { since: { cao_gone: 1 }, notFlag: 'spies_out' }, actions: [
      { do: 'flag', set: 'spies_out' },
      { do: 'toast', text: '<b>New in Domestic Affairs: Envoys.</b> Win over an enemy officer in the next town.' },
    ] },
    {
      id: 'wan_taken', trigger: 'capture', when: { city: 'wan', to: 'player' },
      actions: [
        { do: 'supply', food: 240 },
        { do: 'effects', list: [{ loyalty: ['ganning', 3] }, { annal: 'Lü Meng took Wan between first light and breakfast. Gan Ning was first up the wall, on an iron chain.' }] },
        { do: 'dialogue', place: 'wan', lines: [
          ['narrator', 'Gan Ning is first up the wall, with an iron chain in his fist, while Lü Meng beats the drum. The rice in the kitchens is still warm.'],
          ['lumeng', 'Zhang Liao rode out of Hefei to save the town, my lord. He was half way here when he heard that it was gone.'],
          ['sunquan', 'And what did he do?'],
          ['lumeng', 'Turned round and rode home. He did not hurry, and he did not burn anything.'],
          ['sunquan', 'I do not like that. I like it when they shout.', { mood: 'grave' }],
        ] },
        { do: 'toast', text: 'The first harvest of Wan: 240 food.' },
      ],
    },
    {
      id: 'juchao_taken', trigger: 'capture', when: { city: 'juchao', to: 'player', flag: 'road_north' },
      actions: [{ do: 'dialogue', place: 'juchao', lines: [
        ['narrator', "Cao Cao left forty camps at Juchao, all very neat. In the largest tent Sun Quan's letter is pinned to the pole. It is the second page."],
        ['sunquan', '"While you live, I cannot sleep." ...He has written underneath it. "Nor I."', { mood: 'grave' }],
      ] }],
    },
    {
      id: 'xiaoyao_taken', trigger: 'capture', when: { city: 'xiaoyao', to: 'player' },
      actions: [{ do: 'dialogue', place: 'xiaoyao', lines: [
        ['narrator', 'This is Xiaoyao, the Ford of Easy Wandering. There are willows, and a wooden bridge. The walls of Hefei are only a short ride away.'],
        ['lingtong', 'There is only the one bridge.'],
        ['lumeng', 'Then let me build another, my lord. Today.'],
        ['sunquan', 'We are only going forward, Lü Meng. One is enough.', { mood: 'wry' }],
      ] }],
    },

    // ───────── one sword each ─────────
    {
      id: 'jing', trigger: 'week', when: { since: { cao_gone: 3 }, notFlag: 'jing_over' },
      actions: [
        { do: 'flag', set: 'jing_over' },
        { do: 'date', year: 215, season: 'Summer' },
        { do: 'camera', city: 'wuhu', distance: 40 },
        { do: 'narrate', lines: ['215 AD. Liu Bei now rules the whole of the west. He still has Jing too, which Sun Quan only lent him. Lu Su goes to ask for it back.'] },
      ],
    },
    { id: 'jing_was_lent', trigger: 'week', when: { since: { cao_gone: 3 }, notFlag: 'jing_over', memory: 'jing_lent' },
      actions: [{ do: 'dialogue', place: 'wuhu', lines: [
        ['sunquan', 'I lent it gladly, Lu Su, because you asked me to. But he has the whole of the west now! What does he still want with my Jing?'],
        ['lusu', 'I stood surety for that loan, my lord. I had better be the one to go and knock.', { mood: 'grave' }],
      ] }] },
    { id: 'jing_was_grudged', trigger: 'week', when: { since: { cao_gone: 3 }, notFlag: 'jing_over', memory: 'jing_grudged' },
      actions: [{ do: 'dialogue', place: 'wuhu', lines: [
        ['sunquan', 'I wrote the date on that loan myself, Lu Su, as large as I could. Liu Bei cannot tell me that he did not see it!', { mood: 'wry' }],
        ['lusu', 'Then give me one afternoon with Guan Yu, my lord, before anyone draws a sword.', { mood: 'grave' }],
      ] }] },
    {
      id: 'jing_meeting', trigger: 'week', when: { since: { cao_gone: 3 }, notFlag: 'jing_over' },
      actions: [
        { do: 'dialogue', place: 'wuhu', lines: [
          ['narrator', 'Guan Yu holds Jing for Liu Bei. He and Lu Su meet between their two armies, with one blade each. Guan Yu has brought Zhou Cang to carry his.'],
          ['lusu', 'You had nowhere to stand, General, so we lent you Jing. You have the west now. We ask for three commanderies. You refuse us even three.'],
          ['zhoucang', 'Land belongs to whoever deserves it! Who says it must always be yours?', { mood: 'angry' }],
          ['guanyu', 'Be quiet. This is a matter of state. What would you know about it?', { mood: 'grave' }],
          ['lusu', 'He says aloud what you are too honest to say, General. All the world knows what your word is worth. What is it worth here?', { mood: 'grave' }],
          ['narrator', 'Guan Yu does not answer. He gets up, takes Lu Su by the hand like an old friend, and walks him all the way down to the boat.'],
          ['guanyu', 'You asked me here to drink, Lu Su. Do not speak of Jing. I am drunk, and drunk men break old friendships.', { mood: 'wry' }],
          ['narrator', 'It is an hour before Lu Su can feel his hand again. It was worth it, he says. Guan Yu looked at the ground. Nobody ever made him do that.'],
        ] },
        { do: 'choice', id: 'jing', kind: 'decision', place: 'wuhu',
          prompt: 'Now Cao Cao has marched on Hanzhong, and Liu Bei wants a quick peace. He offers the half of Jing that lies east of the Xiang river.',
          options: [
            { label: 'Take half, and keep a friend', zh: '半', set: 'jing_half', history: true, counsel: ['lusu', 'Take it, my lord. We can always win more land. We shall not find another ally who hates Cao Cao as we do.'],
              effects: [{ loyalty: ['lusu', 5] }, { annal: 'Lu Su met Guan Yu with one sword each, and Jing was cut in two along the Xiang. Sun Quan took the eastern half, and kept his ally.' }],
              actions: [
                { do: 'supply', gold: 60, food: 120 },
                { do: 'toast', text: 'The first taxes of the three commanderies: 60 gold and 120 food.' },
              ] },
            { label: 'He is in a hurry. Ask for more', zh: '全', set: 'jing_pressed', counsel: ['lumeng', 'He\'s in a hurry, my lord, and we\'re not. Any boy who has sold fish knows what to do about that. Put the price up.'],
              effects: [{ rep: { dread: 3 } }, { annal: 'Lu Su met Guan Yu with one sword each, and Jing was cut in two along the Xiang. Sun Quan charged Liu Bei extra for his haste.' }],
              actions: [
                { do: 'supply', gold: 200 },
                { do: 'losses', officer: 'lumeng', troops: 0.7 },
                { do: 'dialogue', place: 'wuhu', lines: [
                  ['lusu', 'He has signed, my lord, and paid. He did not say goodbye. That will not show in the accounts, so I mention it.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: '200 gold from Liu Bei. A third of Lü Meng\'s men stay behind to watch the new border.' },
              ] },
          ] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['sunquan', 'So Liu Bei is in the west, and Cao Cao is in the west. Then who is in Hefei?'],
          ['lumeng', 'Seven thousand men, my lord, and three generals who do not speak to each other.'],
        ] },
      ],
    },

    // ───────── Hefei ─────────
    {
      id: 'siege', trigger: 'week', when: { notFlag: 'siege_on', flag: 'jing_over', owner: { wan: 'player', juchao: 'player', xiaoyao: 'player' } },
      actions: [
        { do: 'flag', set: 'siege_on' },
        { do: 'date', year: 215, season: 'Autumn' },
        { do: 'ai', faction: 'wei', aggression: 0.05 },
        { do: 'move', officers: ['sunquan', 'lumeng', 'ganning', 'lingtong', 'xusheng', 'panzhang', 'jiangqin', 'chengpu'], city: 'xiaoyao' },
        { do: 'rally', in: 'xiaoyao', faction: 'wu', troops: 0.5 },
        { do: 'camera', city: 'hefei', distance: 42 },
        { do: 'narrate', lines: ['Autumn, 215 AD. Sun Quan lays siege to Hefei with a hundred thousand men. There are seven thousand inside.'] },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['chengpu', 'We lost Taishi Ci here, my lord, six years ago. The gate stood open and the lamps were out, and he rode in first.', { mood: 'grief' }],
          ['sunquan', 'What was it that he said at the end?', { mood: 'grave' }],
          ['chengpu', 'That a man born in times like these should carry a three-foot sword, and do something no one has done. And that he had not done it yet.'],
          ['chengpu', 'He was so angry about it. He had never been late for anything in his life.', { mood: 'grief' }],
        ] },
        { do: 'dialogue', place: 'hefei', lines: [
          ['narrator', 'Inside Hefei, three generals who dislike one another are looking at a box. It has Cao Cao\'s seal on it, and a note: "Open when they come."'],
          ['yuejin', 'Well. They have come.'],
          ['zhangliao', '"Zhang Liao and Li Dian are to go out and fight. Yue Jin is to hold the wall."'],
          ['yuejin', 'Go out? There are a hundred thousand of them! He wrote that in Hanzhong, with his feet up!', { mood: 'angry' }],
          ['zhangliao', 'He is too far off to save us, and so he says it plainly. Hit them before they are comfortable, or do not hit them at all.', { mood: 'grave' }],
          ['zhangliao', 'I will go alone, if nobody cares to come.', { mood: 'grave' }],
          ['lidian', 'I have disliked you for twenty years, Zhang Liao. But that is between you and me, and this is not. I will get my horse.', { mood: 'grave' }],
          ['zhangliao', 'I want eight hundred men tonight, and only those who offer. And kill the oxen. They may as well have had one good dinner.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ annal: 'Sun Quan laid siege to Hefei with a hundred thousand men. Zhang Liao opened Cao Cao\'s box, and fed eight hundred volunteers on beef.' }] },
      ],
    },
    {
      id: 'raid', trigger: 'week', when: { since: { siege_on: 1 }, notFlag: 'raid_over' },
      actions: [
        { do: 'flag', set: 'raid_over' },
        { do: 'move', officers: ['sunquan', 'lumeng', 'ganning', 'lingtong', 'xusheng', 'panzhang', 'jiangqin'], city: 'xiaoyao' },
        { do: 'camera', city: 'xiaoyao', distance: 34 },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', "First light. Sun Quan's men are still looking for their boots when a man rides into the camp out of Hefei, shouting his own name."],
          ['zhangliao', 'Zhang Liao of Yanmen! Which of you is Sun Quan?', { mood: 'angry' }],
          ['panzhang', 'Our men are running, my lord! I cut down two of them with my own hand, and the rest turned round!', { mood: 'angry' }],
          ['narrator', 'Sun Quan has run up the nearest high ground, which is an old grave mound, with a long halberd and about sixty men.'],
          ['zhangliao', 'You! On the hill, with the beard! Come down and fight!', { mood: 'angry' }],
          ['sunquan', 'No, thank you.', { mood: 'wry' }],
          ['sunquan', '...How many of them are there? Somebody count.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'raid_fight' },
        RAID_FIGHT,
      ],
    },
    { id: 'raid_again', trigger: 'week', once: false, when: { flag: 'raid_fight' }, actions: [RAID_FIGHT] },
    {
      id: 'raid_battle', trigger: 'battle_start', once: false, when: { att: 'zhangliao', def: 'sunquan', flag: 'raid_fight' },
      actions: [{ do: 'battle', endure: 65, hunt: true, hero: LORD, foePower: 1.0, time: 'dawn', place: 'camp', loseFate: 'fled', title: 'Eight Hundred at Dawn', titleZh: '八百破十萬', music: 'duel',
        held: { gen: 0.85, zh: '不下', en: 'HE DID NOT COME DOWN', zh1: '守', done: 'The ring is closed', line: 'The camp is awake, and the ring is closing round Zhang Liao.', log: 'Sun Quan stayed on his hill until the ring closed.',
          msg: '<b>Zhang Liao wants one man on this hill.</b> Hold on until the camp wakes up and the ring closes round him.' } }],
    },
    {
      id: 'raid_held', trigger: 'battle_end', when: { att: 'zhangliao', def: 'sunquan', flag: 'raid_fight', escaped: true },
      actions: [
        { do: 'effects', list: [{ deed: ['sunquan', 'Stayed on his hill at Hefei with sixty men, and counted.'] }] },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['panzhang', 'Eight hundred, my lord! There are only eight hundred of them!'],
          ['sunquan', 'Then there are a hundred and twenty-five of us to each. Close the ring.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'raid_lost', trigger: 'battle_end', when: { att: 'zhangliao', def: 'sunquan', flag: 'raid_fight', escaped: false },
      actions: [
        { do: 'losses', in: 'xiaoyao', faction: 'wu', troops: 0.75 },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', 'They get Sun Quan away down the back of the mound on a cook\'s pony. Xu Sheng has lost his spear, his banner, and a good deal of blood.'],
        ] },
      ],
    },
    {
      id: 'raid_done', trigger: 'battle_end', when: { att: 'zhangliao', def: 'sunquan', flag: 'raid_fight' },
      actions: [
        { do: 'unflag', set: 'raid_fight' },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', 'When the ring closes, Zhang Liao cuts his way out of it with a few dozen men. The rest call after him. "General! Are you leaving us here?"'],
          ['zhangliao', 'Not one.', { mood: 'grave' }],
          ['narrator', 'He turns round, goes back in, and brings them out. Nobody dares to stand in his way. It is noon, and he has been fighting since dawn.'],
          ['sunquan', 'Eight hundred. And how many did it feel like?', { mood: 'grave' }],
          ['panzhang', 'Like all the men in the world, my lord.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ annal: 'At dawn Zhang Liao broke the camp before Hefei with eight hundred men. He was surrounded, cut his way out, and went back for the rest.' }] },
      ],
    },
    {
      id: 'plague', trigger: 'week', when: { since: { raid_over: 1 }, notFlag: 'plague_over' },
      actions: [
        { do: 'flag', set: 'plague_over' },
        { do: 'move', officers: ['sunquan', 'lumeng', 'ganning', 'lingtong', 'jiangqin'], city: 'xiaoyao' },
        { do: 'narrate', lines: ['For ten days the army lies in front of the wall, and cannot take it. Then sickness comes into the camp, and the men begin to die.'] },
        { do: 'losses', in: 'xiaoyao', faction: 'wu', troops: 0.85 },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['lumeng', 'Two hundred again last night, my lord. We are burying more than Zhang Liao ever killed.', { mood: 'grave' }],
          ['sunquan', 'When I was a boy I asked my father who wanted his war. He said that he did. Now I have been round this whole camp, Lü Meng.', { mood: 'grave' }],
          ['sunquan', 'I cannot find anyone who wants this one but me. And all I wanted was to charge at something, just once, as my father used to.', { mood: 'grief' }],
          ['sunquan', 'Take them home. The sick first, then the foot, then the horse.', { mood: 'grave' }],
          ['lingtong', 'And who goes last, my lord?'],
        ] },
        { do: 'choice', id: 'last_man', kind: 'decision', place: 'xiaoyao',
          prompt: 'The army is going home over the bridge at Xiaoyao, a company at a time. Hefei is watching. Who is the last man to cross?',
          options: [
            { label: 'I came first. I go last', zh: '殿', set: 'lord_last', history: true, counsel: ['lingtong', 'Then we go last together, my lord. My father\'s three hundred will be at your back. All of them asked to be.'],
              effects: [{ rep: { virtue: 3 } }, { loyalty: ['lingtong', 5] }, { annal: 'When the army left Hefei, Sun Quan stayed on the near bank with the last thousand men. Zhang Liao counted them from the wall.' }],
              actions: FORD },
            { label: 'The lord goes over first', zh: '先', set: 'lord_first', counsel: ['zhangzhao', 'You are the lord of six commanderies, not a sergeant! Get over that bridge, my lord, and worry about us from the other side!'],
              effects: [{ loyalty: ['zhangzhao', 5] }, { annal: 'When the army left Hefei, Sun Quan was to cross first. He got as far as the bridge, and stopped to count the others over.' }],
              actions: [
                { do: 'dialogue', place: 'xiaoyao', lines: [
                  ['narrator', 'Sun Quan gets as far as the bridge, and stops to count his men over it. The number will not come out right. He goes back to begin again.'],
                ] },
                ...FORD,
              ] },
          ] },
      ],
    },

    // ───────── the ford ─────────
    { id: 'ford_again', trigger: 'week', once: false, when: { flag: 'ford_fight' }, actions: [FORD_FIGHT] },
    ...[['last', 0, 70], ['first', 1, 58]].map(([k, pick, endure]) => ({ // (nearer the bridge when it began: less time to buy)
      id: `ford_battle_${k}`, trigger: 'battle_start', once: false, when: { att: 'zhangliao', def: 'lingtong', flag: 'ford_fight', choice: { last_man: pick } },
      actions: [{ do: 'battle', endure, hunt: true, hero: SON, foePower: 0.58, time: 'dusk', place: 'river', loseFate: 'fled', title: 'Three Hundred at the Ford', titleZh: '逍遙津', music: 'duel',
        held: { gen: 0.7, zh: '斷後', en: 'HE IS AT THE BRIDGE', zh1: '殿', done: 'The lord is at the bridge', line: 'Sun Quan has reached the bridge.', log: 'Ling Tong held Zhang Liao off until Sun Quan reached the bridge.',
          msg: '<b>Ling Tong has three hundred men.</b> Hold Zhang Liao off Sun Quan\'s back until he reaches the bridge.' } }],
    })),
    {
      id: 'ford_held', trigger: 'battle_end', when: { att: 'zhangliao', def: 'lingtong', flag: 'ford_fight', escaped: true },
      actions: [
        { do: 'effects', list: [{ deed: ['lingtong', 'Held Zhang Liao off his lord\'s back at Xiaoyao Ford, with his father\'s three hundred.'] }] },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', "Ling Tong looks back, and sees Sun Quan's horse on the bridge. When he turns to the front again, there are far fewer of his men beside him."],
        ] },
      ],
    },
    {
      id: 'ford_lost', trigger: 'battle_end', when: { att: 'zhangliao', def: 'lingtong', flag: 'ford_fight', escaped: false },
      actions: [
        { do: 'losses', officer: 'sunquan', troops: 0.7, hp: 0.6 },
        { do: 'losses', officers: ['ganning', 'lumeng', 'jiangqin'], troops: 0.75 },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', "Zhang Liao's men have broken through. Sun Quan rides for the bridge with an arrow in his sleeve, and can hear their horses breathing."],
        ] },
      ],
    },
    {
      id: 'leap', trigger: 'battle_end', when: { att: 'zhangliao', def: 'lingtong', flag: 'ford_fight' },
      actions: [
        { do: 'unflag', set: 'ford_fight' },
        { do: 'flag', set: 'ford_over' },
        { do: 'camera', city: 'xiaoyao', distance: 30 },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', "The bridge is broken. Yue Jin's men have pulled up ten feet of planks at the far end, and there is nothing there but river."],
          ['messenger', 'Do not look at it, my lord! Back her up! Hold on to the saddle, and give her the reins!'],
          ['sunquan', 'Can she do it, Gu Li?', { mood: 'grave' }],
          ['messenger', 'With Zhang Liao behind her, my lord? She can fly!'],
        ] },
        { do: 'choice', id: 'leap', kind: 'reaction', who: 'sunquan', place: 'xiaoyao',
          prompt: "Zhang Liao is behind Sun Quan, and the bridge is broken in front. His groom Gu Li stands at the mare's tail with a whip. What does he do?",
          options: [
            { label: 'Hold on, and let him hit her', zh: '躍', set: 'leapt', history: true, counsel: ['messenger', 'One good cut of the whip, my lord. She will be too surprised to know that she cannot.'],
              effects: [{ deed: ['sunquan', 'Jumped the broken bridge at Xiaoyao Ford.'] }, { annal: 'The bridge at Xiaoyao was broken. Sun Quan\'s groom Gu Li told him to hold on, and used the whip, and the horse jumped it.' }],
              actions: [{ do: 'narrate', lines: [
                'The whip comes down. The mare goes off the last plank like an arrow off a string.',
                'For a moment there is nothing under her but the river, with the sky in it. Then there are planks under her feet again, and Sun Quan is over.',
              ] }] },
            { label: 'Turn back for Ling Tong', zh: '還', set: 'leap_back', counsel: ['ganning', 'He\'d turn back for you, my lord. But he\'s buying you this with his own blood. Don\'t throw it away!'],
              effects: [{ loyalty: ['lingtong', 8] }, { rep: { virtue: 2 } }, { annal: 'At the broken bridge Sun Quan turned back for Ling Tong. His groom turned the horse round again, and used the whip, and she jumped it.' }],
              actions: [
                { do: 'losses', officer: 'sunquan', hp: 0.6 },
                { do: 'dialogue', place: 'xiaoyao', lines: [
                  ['narrator', "He turns the mare round. He can see Ling Tong's helmet, a long way back, and all round it a great many of the enemy's."],
                  ['messenger', 'I am sorry, my lord. You may have my head for this on the other side.', { mood: 'grief' }],
                ] },
                { do: 'narrate', lines: [
                  'Gu Li turns her again by the bridle, gets behind her, and hits her as hard as he has ever hit anything.',
                  'For a moment there is nothing under her but the river, with the sky in it. Then there are planks under her feet again, and Sun Quan is over.',
                ] },
              ] },
          ] },
        { do: 'dialogue', place: 'hefei', lines: [
          ['zhangliao', 'There was one with a purple beard, long in the back and short in the leg. He sat a horse very well. Who was that?'],
          ['lidian', 'That was Sun Quan.'],
          ['zhangliao', '...I was as near to him as I am to you.', { mood: 'grief' }],
        ] },
        { do: 'narrate', lines: ['Ling Tong fights until he is sure that his lord must be over. Then he finds that there is no bridge, and walks into the river in his armour.'] },
        { do: 'dialogue', place: 'xiaoyao', lines: [
          ['narrator', "It is dark when Sun Quan's men pull him into the boat. He has five wounds, and seems not to have noticed. He is looking at the other bank."],
          ['lingtong', 'Three hundred, my lord. They were my father\'s. I turned round, and there was not one. There was not one.', { mood: 'grief' }],
          ['narrator', "Under his armour Sun Quan wears an old coat, as he always does. He turns back the lining of it, and wipes the blood from Ling Tong's face."],
          ['sunquan', 'They are gone, Ling Tong, and I cannot get them back for you. But I still have you, so nobody is to tell me that I have lost my army.', { mood: 'grief' }],
          ['lingtong', 'You will spoil the coat, my lord.', { mood: 'grief' }],
          ['sunquan', 'It was my father\'s. It has been in the river before.', { mood: 'grief' }],
          ['narrator', 'At the far end of the boat sits Gan Ning. He has taken the bells off his belt, and he is holding them still, in both hands.'],
        ] },
        { do: 'move', officers: HOST, city: 'ruxu' },
        { do: 'owner', city: 'xiaoyao', faction: 'wei' },
        { do: 'owner', city: 'juchao', faction: 'wei' },
        { do: 'unflag', set: 'road_north' },
        { do: 'losses', officer: 'lingtong', troops: 0.4, hp: 0.6 },
        { do: 'effects', list: [{ annal: 'Ling Tong\'s three hundred died at Xiaoyao Ford to the last man. He swam home. Sun Quan wiped his face for him.' }] },
        { do: 'objective', text: 'Zhang Liao has the ford again, and Juchao with it. Fall back on Ruxu, and hold it.' },
      ],
    },
    {
      id: 'night_talk_of_zhang', trigger: 'week', when: { since: { ford_over: 1 }, notFlag: 'home_over' },
      actions: [
        { do: 'flag', set: 'home_over' },
        { do: 'date', year: 216, season: 'Winter' },
        { do: 'rally', in: ['ruxu', 'jianye', 'wuhu'], faction: 'wu', troops: 0.45 },
        { do: 'narrate', lines: [
          'That winter, all over Jiangdong, when a child would not stop crying, its mother said: "Zhang Liao is coming."',
          'And the child stopped.',
        ] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['zhangzhao', 'Let some other lord go jumping over rivers. You have eighty-one towns to look after. Write that on your belt, where you will see it.', { mood: 'angry' }],
          ['sunquan', 'I have written it somewhere that I shall see it oftener.', { mood: 'grave' }],
          ['zhangzhao', 'Where?'],
          ['sunquan', 'Ling Tong has a list of the three hundred who died for me. Every evening he reads me ten of the names.', { mood: 'grief' }],
        ] },
      ],
    },

    // ───────── a hundred riders ─────────
    {
      id: 'hundred', trigger: 'week', when: { since: { ford_over: 2 }, notFlag: 'hundred_over' },
      actions: [
        { do: 'flag', set: 'hundred_over' },
        { do: 'date', year: 217, season: 'Spring' },
        ...['caocao', 'xiahoudun', 'caoren', 'xuchu', 'pangde'].map((officer) => ({ do: 'join', officer, faction: 'wei', city: 'juchao', troops: 0.85 })),
        { do: 'move', officer: 'yuejin', city: 'juchao' },
        { do: 'move', officers: ['sunquan', 'ganning', 'lingtong', 'zhoutai', 'lumeng', 'lusu', 'xusheng', 'chenwu', 'zhangzhao', 'zhuran'], city: 'ruxu' },
        { do: 'camera', city: 'juchao', distance: 40 },
        { do: 'narrate', lines: ['Spring, 217 AD. Cao Cao comes down to the Ruxu again with four hundred thousand men, and pitches his tents where they stood before.'] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['zhangzhao', 'They have marched a long way, my lord, and they are tired. Break their spirit tonight, before they have slept, or do not trouble at all!'],
          ['lingtong', 'I will go. Give me three thousand.'],
          ['ganning', 'Three thousand? I could do that with a hundred.', { pose: 'taunt' }],
          ['lingtong', 'He would say so.', { mood: 'angry' }],
          ['sunquan', 'Could you, Gan Ning? A hundred?', { mood: 'grave' }],
          ['ganning', 'A hundred riders, my lord. If one of them does not come back, take my head.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'hundred', kind: 'decision', place: 'ruxu',
          prompt: "Cao Cao's army has pitched its tents at Juchao, tired from the road. How many men does Sun Quan send to raid it tonight?",
          options: [
            { label: 'A hundred riders', zh: '百', set: 'just_hundred', history: true, counsel: ['ganning', 'A white goose feather in every helmet, my lord, so that we know each other in the dark. And some wine. It is a cold night.'],
              effects: [{ loyalty: ['ganning', 5] }, { annal: 'Gan Ning drank to a hundred riders out of a silver bowl, put a goose feather in every helmet, and rode into Cao Cao\'s camp.' }],
              actions: [
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['narrator', "Gan Ning fills a silver bowl and holds it out to his lieutenant. The man looks at the lights of Cao Cao's camp, and does not take it."],
                  ['ganning', 'I am a general, and I am ready to die tonight. Is your life worth more than mine? Drink!', { mood: 'grave' }],
                  ['narrator', 'The man drinks. They all drink. Then a hundred white feathers ride out into the dark.'],
                ] },
                { do: 'flag', set: 'hundred_fight' },
                HUNDRED_FIGHT,
              ] },
            { label: 'Three thousand, both of you', zh: '同', set: 'three_thousand', counsel: ['lingtong', 'Three thousand, my lord. And I will ride where I can keep my eye on Gan Ning.'],
              effects: [{ loyalty: ['lingtong', 4] }, { annal: "Sun Quan sent Gan Ning and Ling Tong into Cao Cao's camp together, with three thousand men, though one had killed the other's father." }],
              actions: [
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['ganning', 'Three thousand feathers, my lord! There won\'t be a goose left between here and the sea!', { mood: 'wry' }],
                ] },
                { do: 'flag', set: 'hundred_fight' },
                THOUSANDS_FIGHT,
              ] },
          ] },
      ],
    },
    { id: 'hundred_again', trigger: 'week', once: false, when: { flag: 'hundred_fight', choice: { hundred: 0 } }, actions: [HUNDRED_FIGHT] },
    { id: 'thousands_again', trigger: 'week', once: false, when: { flag: 'hundred_fight', choice: { hundred: 1 } }, actions: [THOUSANDS_FIGHT] },
    ...[['hundred', 0, 1.15], ['thousands', 1, 1.05]].map(([k, pick, myPower]) => ({ // (a hundred men with feathers on make less noise than three thousand)
      id: `${k}_battle`, trigger: 'battle_start', once: false, when: { att: 'ganning', def: 'caocao', flag: 'hundred_fight', choice: { hundred: pick } },
      actions: [{ do: 'battle', hero: BELLS, myPower, foePower: 0.95, retreatAt: 0.4, retreatMen: 0.45, fate: 'fled', loseFate: 'fled', time: 'night', place: 'camp', title: 'A Hundred Riders', titleZh: '百騎劫營', music: 'duel',
        note: '<b>In at the front, and out at the side.</b> Cao Cao\'s camp breaks when half of it is down or running. Then go home.' }],
    })),
    {
      id: 'hundred_won', trigger: 'battle_end', when: { att: 'ganning', def: 'caocao', flag: 'hundred_fight', winnerSide: 'player' },
      actions: [
        { do: 'rally', in: 'ruxu', faction: 'wu', troops: 0.4 }, // the feathers come home by twos and threes until sunrise
        { do: 'effects', list: [{ deed: ['ganning', 'Rode through Cao Cao\'s camp at night, and brought every man back.'] }] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', "Cao Cao's men go on fighting one another in the dark until sunrise. At Ruxu they count the feathers in, and every one of them is there."],
          ['sunquan', 'Did you frighten the old man?', { mood: 'wry' }],
          ['ganning', 'He came out of his tent with one boot on, my lord, yelling for his horse! I rode past and rang him my bells!'],
        ] },
      ],
    },
    {
      id: 'hundred_lost', trigger: 'battle_end', when: { att: 'ganning', def: 'caocao', flag: 'hundred_fight', winner: 'caocao' },
      actions: [
        { do: 'losses', officer: 'ganning', troops: 0.7 },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', "Gan Ning's men come home over the ditch in twos and threes. Some of the feathers are not white any more."],
          ['narrator', '"I promised you a head, my lord," says Gan Ning. "Here it is. That old man sleeps with one eye open."'],
          ['sunquan', 'You went into the middle of four hundred thousand men, and they are still shaking. Keep it on. I shall want it tomorrow.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'hundred_done', trigger: 'battle_end', when: { att: 'ganning', def: 'caocao', flag: 'hundred_fight' },
      actions: [
        { do: 'unflag', set: 'hundred_fight' },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['sunquan', 'Cao Cao has his Zhang Liao, and I have my Gan Ning! We are a match for him!'],
          ['narrator', 'Ling Tong is standing by the gate, and says nothing at all. He has counted the feathers too.'],
        ] },
        { do: 'effects', list: [{ annal: 'Sun Quan said: Cao Cao has Zhang Liao, and I have Gan Ning, and that makes us even.' }] },
      ],
    },

    // ───────── one arrow ─────────
    {
      id: 'duel', trigger: 'week', when: { since: { hundred_over: 1 }, notFlag: 'duel_over' },
      actions: [
        { do: 'flag', set: 'duel_over' },
        { do: 'move', officers: ['lingtong', 'ganning', 'sunquan'], city: 'ruxu' },
        { do: 'move', officer: 'yuejin', city: 'juchao' },
        { do: 'dialogue', place: 'juchao', lines: [
          ['narrator', "In the morning Cao Cao's general Yue Jin rides out alone, and asks whether anybody in Wu dares to fight in daylight."],
          ['lingtong', 'I do.', { mood: 'grave' }],
          ['sunquan', 'You are not healed, Ling Tong.', { mood: 'grave' }],
          ['lingtong', 'It was his men who broke that bridge, my lord. I have three hundred names to read to him.', { mood: 'angry' }],
        ] },
        { do: 'flag', set: 'duel_fight' },
        DUEL_FIGHT,
      ],
    },
    { id: 'duel_again', trigger: 'week', once: false, when: { flag: 'duel_fight' }, actions: [DUEL_FIGHT] },
    {
      id: 'duel_battle', trigger: 'battle_start', once: false, when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight' },
      actions: [{ do: 'battle', duel: true, left: 'lingtong', retreatAt: 0.35, fate: 'fled', loseFate: 'fled', title: 'A Word with Yue Jin', titleZh: '凌統戰樂進', music: 'duel' }],
    },
    {
      id: 'duel_won', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight', winnerSide: 'player' },
      actions: [{ do: 'dialogue', place: 'juchao', lines: [
        ['narrator', "Yue Jin has had enough, and gives ground. Ling Tong goes after him. Then an archer in Cao Cao's ranks, one Cao Xiu, shoots his horse."],
      ] }],
    },
    {
      id: 'duel_lost', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight', winner: 'yuejin' },
      actions: [{ do: 'dialogue', place: 'juchao', lines: [
        ['narrator', "Ling Tong's old wounds open. And under Cao Cao's banners an archer called Cao Xiu, tired of waiting, puts an arrow into his horse."],
      ] }],
    },
    {
      id: 'arrow', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight' },
      actions: [
        { do: 'unflag', set: 'duel_fight' },
        { do: 'status', officer: 'yuejin', status: 'reserve' }, // shot in the face, and carried home
        { do: 'narrate', lines: [
          'The horse goes over. Ling Tong is on his back in the mud with nothing in his hands, and Yue Jin is riding at him with a spear.',
          'A bowstring sounds behind him. Yue Jin takes the arrow in the face, and goes backwards out of his saddle.',
        ] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'Both sides run in and carry their own man home. On the way back, nobody will look at Ling Tong.'],
          ['lingtong', 'Who shot that arrow, my lord?', { mood: 'grave' }],
          ['sunquan', 'Listen.', { mood: 'grave' }],
          ['narrator', 'Behind the tent somebody is walking up and down. At every step there is a sound of bells.'],
        ] },
      ],
    },
    { id: 'feud_was_cooled', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight', memory: 'feud_cooled' },
      actions: [{ do: 'dialogue', place: 'ruxu', lines: [
        ['lingtong', 'Gan Ning? I told him that I would fight beside him, and never drink with him. I meant it. ...What am I to tell him now?', { mood: 'grief' }],
      ] }] },
    { id: 'feud_was_open', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight', memory: 'feud_open' },
      actions: [{ do: 'dialogue', place: 'ruxu', lines: [
        ['lingtong', 'Gan Ning? You sent him up the river, my lord, so that I need not hear those bells. I have heard them every night for nine years.', { mood: 'grief' }],
      ] }] },
    {
      id: 'feud', trigger: 'battle_end', when: { att: 'lingtong', def: 'yuejin', flag: 'duel_fight' },
      actions: [
        { do: 'choice', id: 'feud', kind: 'reaction', who: 'lingtong', place: 'ruxu',
          prompt: 'The man who killed Ling Tong\'s father has just saved his life. He still has the bow in his hand and, for once, nothing to say.',
          options: [
            { label: 'Kneel to him, and thank him', zh: '謝', set: 'feud_thanked', history: true, counsel: ['sunquan', 'I cannot order you to kneel, Ling Tong. If it had been my father, nobody could have ordered me.'],
              effects: [{ remember: 'feud_ended' }, { bond: ['ganning', 'lingtong', 'friend'] }, { annal: 'Gan Ning\'s arrow saved Ling Tong from Yue Jin\'s spear. Ling Tong knelt to the man who had killed his father, and got up his friend.' }],
              actions: [{ do: 'dialogue', place: 'ruxu', lines: [
                ['lingtong', 'I never thought that you would do me a kindness, sir.', { mood: 'grief' }],
                ['narrator', 'For once Gan Ning is not smiling. "I am a good shot, lad," he says. "There is only one arrow that I have ever been sorry for."'], // (his one painting laughs)
                ['lingtong', 'Tell me about that day. The whole of it.', { mood: 'grief' }],
                ['narrator', '"Your father was in the first boat, a long way in front," says Gan Ning, "and he was laughing. I never met another man who did that."'],
                ['narrator', 'After a while Ling Tong gets up, and goes away. He comes back with two cups.'],
              ] }] },
            { label: 'One for one. We are quits', zh: '抵', set: 'feud_quits', counsel: ['lumeng', 'Nobody says you\'ve got to like him. Ten years I\'ve shared a boat with him, and there are still days I\'d push him in.'],
              effects: [{ loyalty: ['lingtong', 6] }, { loyalty: ['ganning', 3] }, { annal: 'Gan Ning\'s arrow saved Ling Tong from Yue Jin\'s spear. Ling Tong said that they were quits, and took one bell to remember it by.' }],
              actions: [{ do: 'dialogue', place: 'ruxu', lines: [
                ['lingtong', 'One of your arrows took my father from me. Another has saved his son. That is the whole account, and it is closed.', { mood: 'grave' }],
                ['narrator', 'Gan Ning unhooks one bell from his belt, and holds it out. "So that you will always know where I am." Ling Tong takes it.'],
              ] }] },
          ] },
      ],
    },

    // ───────── three times in ─────────
    {
      id: 'three', trigger: 'week', when: { since: { duel_over: 1 }, notFlag: 'three_over' },
      actions: [
        { do: 'flag', set: 'three_over' },
        { do: 'move', officers: ['sunquan', 'zhoutai', 'xusheng', 'chenwu', 'lumeng', 'lusu'], city: 'ruxu' },
        { do: 'move', officers: ['xuchu', 'pangde'], city: 'juchao' },
        { do: 'camera', city: 'ruxu', distance: 34 },
        { do: 'narrate', lines: ['Cao Cao comes down to the river in five columns. Sun Quan goes ashore to meet him, and by noon he is surrounded.'] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', "In the wood by the bank Sun Quan's captain Chen Wu fights Pang De, blow for blow, until a branch catches his sleeve and holds it."],
          ['pangde', 'I would have let him pull it loose. But my horse was already on top of him. He was a brave man.', { mood: 'grave' }],
          ['zhoutai', 'Where is my lord?'],
          ['narrator', 'A soldier points. It is where the dust is thickest.'],
          ['zhoutai', 'Hold the boat.'],
        ] },
        { do: 'status', officer: 'chenwu', status: 'dead' },
        { do: 'effects', list: [{ deed: ['chenwu', 'Fought Pang De in the wood at Ruxu, until his sleeve caught on a branch.'] }] },
        { do: 'flag', set: 'three_fight' },
        THREE_FIGHT,
      ],
    },
    { id: 'three_again', trigger: 'week', once: false, when: { flag: 'three_fight' }, actions: [THREE_FIGHT] },
    {
      id: 'three_battle', trigger: 'battle_start', once: false, when: { att: 'zhoutai', def: 'xuchu', flag: 'three_fight' },
      actions: [{ do: 'battle', hero: DOOR, myPower: 0.95, foePower: 1.4, retreatAt: 0.3, retreatMen: 0.25, fate: 'fled', loseFate: 'fled', time: 'day', place: 'river', title: 'Three Times In', titleZh: '周泰救主', music: 'duel',
        note: '<b>Sun Quan is in the middle of that.</b> Break Xu Chu\'s ring, and bring him out.' }],
    },
    {
      id: 'three_won', trigger: 'battle_end', when: { att: 'zhoutai', def: 'xuchu', flag: 'three_fight', winnerSide: 'player' },
      actions: [{ do: 'dialogue', place: 'ruxu', lines: [
        ['narrator', 'Zhou Tai cuts his way out as far as the river, and looks round. Sun Quan is not behind him. He goes back in.'],
        ['narrator', 'He gets to the river again, and looks round. The archers have cut Sun Quan off. He goes back in.'],
        ['zhoutai', 'You go in front this time, my lord. When you are behind me, I lose you.'],
      ] }],
    },
    {
      id: 'three_lost', trigger: 'battle_end', when: { att: 'zhoutai', def: 'xuchu', flag: 'three_fight', winner: 'xuchu' },
      actions: [
        { do: 'losses', in: 'ruxu', faction: 'wu', troops: 0.75 },
        { do: 'losses', officers: ['sunquan', 'zhoutai'], hp: 0.6 },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'Zhou Tai goes in for Sun Quan with a whole company. The second time he goes in with a dozen men. The third time he goes in alone.'],
          ['zhoutai', 'In front of me, my lord. Keep walking. Do not look at what is hitting me.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'three_done', trigger: 'battle_end', when: { att: 'zhoutai', def: 'xuchu', flag: 'three_fight' },
      actions: [
        { do: 'unflag', set: 'three_fight' },
        { do: 'join', officer: 'luxun', faction: 'wu', city: 'ruxu', troops: 0.9 },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['sunquan', 'Xu Sheng is still in there.', { mood: 'grief' }],
          ['narrator', 'Zhou Tai looks at him for a moment. Then he turns round again.'],
          ['narrator', 'He comes out with Xu Sheng over his shoulder. Behind them is only the river. Then a thousand arrows fly over their heads, at the enemy.'],
          ['luxun', 'I am so sorry to be late, my lord. The wind was not good. I thought it best to wait for a better one.'],
          ['sunquan', 'Lu Xun? You are the quiet one, who married my niece.'],
          ['luxun', 'Yes, my lord. We have met at four dinners.'],
        ] },
        { do: 'effects', list: [{ deed: ['zhoutai', 'Cut his way in to Sun Quan at Ruxu three times, and then once more for Xu Sheng.'] }, { annal: 'Sun Quan was surrounded at Ruxu. Zhou Tai went in for him three times, and the third time made him walk in front. Chen Wu died in the wood.' }] },
      ],
    },

    // ───────── a cup for every scar ─────────
    {
      id: 'cup', trigger: 'week', when: { since: { three_over: 1 }, notFlag: 'cup_over' },
      actions: [
        { do: 'flag', set: 'cup_over' },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['narrator', 'Sun Quan gives a dinner, and puts Zhou Tai in command of the whole river mouth. Further down the table, the talk stops.'],
          ['zhuran', 'Over us, my lord? He was a river thief.', { mood: 'angry' }],
          ['xusheng', 'He carried me out of there on his back, Zhu Ran.'],
          ['zhuran', 'So would an ox.', { pose: 'taunt' }],
          ['zhoutai', 'He is right, my lord. Give it to somebody who talks.'],
        ] },
      ],
    },
    { id: 'cup_scars', trigger: 'week', when: { since: { three_over: 1 }, notFlag: 'cup_over', memory: 'zhoutai_scars' },
      actions: [{ do: 'dialogue', place: 'ruxu', lines: [
        ['narrator', 'Sun Quan was a boy when Zhou Tai was cut down saving him. He sat with him every day for a month, and learned the wounds by heart.'],
      ] }] },
    {
      id: 'cup_table', trigger: 'week', when: { since: { three_over: 1 }, notFlag: 'cup_over' },
      actions: [
        { do: 'choice', id: 'cup', kind: 'reaction', who: 'sunquan', place: 'ruxu',
          prompt: 'Sun Quan\'s officers are sneering at Zhou Tai at his own dinner. The whole table is waiting to see what their lord will do about it.',
          options: [
            { label: 'A cup for every scar', zh: '杯', set: 'scar_cups', history: true, counsel: ['lumeng', 'Do not tell them, my lord. They have been told. Show them.'],
              effects: [{ remember: 'zhoutai_cup' }, { loyalty: ['zhoutai', 10] }, { annal: 'Sun Quan pointed to every scar on Zhou Tai\'s body, asked him where he had got it, and filled him a cup for each. Nobody sneered after that.' }],
              actions: [
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['sunquan', 'Zhou Tai. Take your coat off.', { mood: 'grave' }],
                  ['narrator', 'There is not a hand\'s breadth of him that has not been sewn up by somebody in a hurry.'],
                  ['sunquan', 'Where was this one?', { mood: 'grave' }],
                  ['zhoutai', 'Xuancheng.'],
                  ['sunquan', 'Drink. And this one?', { mood: 'grave' }],
                  ['zhoutai', 'Xuancheng. That is all Xuancheng, down to there. ...That one was a cat.', { mood: 'wry' }],
                  ['narrator', 'Sun Quan goes round him with one finger, asking, and fills a cup for every scar. It takes half the night, and by the end he is in tears.'],
                  ['sunquan', 'You have fought for my brothers and for me like a bear, and there is no skin left on you. Am I to treat you like a stranger?', { mood: 'grief' }],
                  ['zhoutai', 'My lord. That was forty cups. Am I still in command?'],
                ] },
                { do: 'item', item: 'parasol', to: 'zhoutai' },
                { do: 'narrate', lines: ["When Zhou Tai goes out to his boat, it is under Sun Quan's own blue silk parasol, with the band playing. The man holding it is Zhu Ran."] },
              ] },
            { label: 'He commands. I have said so', zh: '令', set: 'cup_order', counsel: ['zhangzhao', 'Since when does this table vote on your orders, my lord? Say it once, say it loudly, and let them choke on their fish!'],
              effects: [{ rep: { dread: 3 } }, { loyalty: ['zhoutai', 3] }, { loyalty: ['zhuran', -3] }, { annal: 'Sun Quan put Zhou Tai in command at Ruxu. Two of his officers sneered at it. He looked at them until they had finished their dinner.' }],
              actions: [
                { do: 'dialogue', place: 'ruxu', lines: [
                  ['sunquan', 'I was not asking you, Zhu Ran.', { mood: 'angry' }],
                  ['zhuran', 'No, my lord.', { mood: 'grave' }],
                  ['narrator', 'It is the quietest dinner that anyone can remember. Zhou Tai enjoys it very much.'],
                ] },
                { do: 'fort', city: 'ruxu', add: 1 },
              ] },
          ] },
      ],
    },

    // ───────── only a word ─────────
    {
      id: 'peace', trigger: 'week', when: { since: { cup_over: 1 }, notFlag: 'peace_made' },
      actions: [
        { do: 'camera', city: 'ruxu', distance: 40 },
        { do: 'narrate', lines: ['A month goes by. Nobody can get across the river, in either direction. It has begun to rain.'] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['zhangzhao', 'Write to him, my lord, and call yourself his subject. He will take it, and go home. It is only a word.'],
          ['sunquan', 'I once told my father that a seal was goods, and not a crown. A word is goods too. Let him have it. I shall keep the river.', { mood: 'grave' }],
          ['lusu', 'You, and Cao Cao, and Liu Bei: three legs, my lord. Today you are leaning on the wrong one.', { mood: 'grave' }],
          ['sunquan', 'Only leaning, Lu Su.', { mood: 'grave' }],
        ] },
        { do: 'dialogue', place: 'juchao', lines: [
          ['caocao', 'He writes that he is my subject. Does he mean a word of it?'],
          ['xiahoudun', 'Not one.'],
          ['caocao', 'Good. I had begun to worry about him.', { mood: 'wry' }],
          ['caocao', 'Keep the camps, Xiahou Dun. I am going home. Nine years I have been coming to this river, and I have never once washed my feet in it.', { mood: 'grief' }],
        ] },
        { do: 'camera', city: 'ruxu', distance: 32 },
        { do: 'narrate', lines: ['The army goes home, but Lu Su does not go with it. He is forty-five, and he has been coughing since the autumn.'] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['lusu', 'Sit down, my lord. You are standing in my light.', { mood: 'wry' }],
          ['sunquan', 'Whom am I to ask, Lu Su? When you are not here to be asked?', { mood: 'grief' }],
          ['lusu', 'Lü Meng. He used to read with his finger on the line. Look at him again. One has to keep on looking at him.', { mood: 'grave' }],
          ['lusu', 'Only be careful of Jing, my lord. We lent it so that Cao Cao should have two enemies. Do not let anyone make you forget that.', { mood: 'grave' }],
          ['sunquan', 'Three legs.', { mood: 'grief' }],
          ['lusu', 'You see? You do not need to ask me at all.', { mood: 'grief' }],
          ['narrator', 'The lamp burns down. It wants filling, and nobody gets up to do it.'],
        ] },
        { do: 'status', officer: 'lusu', status: 'dead' },
        { do: 'effects', list: [{ annal: 'Lu Su died at Ruxu at forty-five. He once gave Zhou Yu half his rice, and Sun Quan the whole of his mind. He named Lü Meng to follow him.' }] },
        { do: 'dialogue', place: 'ruxu', lines: [
          ['sunquan', 'Will you hold the bank as he held it, Lü Meng?', { mood: 'grief' }],
          ['lumeng', 'No, my lord. ...I have been reading about doors.', { mood: 'grave' }],
          ['luxun', 'Front doors, sir? Or back ones?'],
        ] },
        { do: 'flag', set: 'peace_made' },
      ],
    },

    // ───────── by lantern ─────────
    {
      id: 'night_five', trigger: 'week', when: { since: { cao_gone: 1 }, notFlag: 'siege_on' },
      actions: [
        { do: 'nighttalk', city: 'ruxu', pair: ['lusu', 'lumeng'], title: 'Five Plans', effects: [{ loyalty: ['lumeng', 5] }], lines: [
          ['narrator', 'Lu Su has come to Lü Meng\'s tent to explain the river to him, kindly, and in short words.'],
          ['lumeng', 'I have five plans for it, sir. The first one is out of Sun Tzu. The second is out of him too, but upside down.'],
          ['lusu', 'Lü Meng, you used to read with your finger, and your lips moved. You are not the A-Meng I knew in Wu!'],
          ['lumeng', 'Leave a man alone for three days, sir, and you had better rub your eyes before you look at him again!', { mood: 'wry' }],
          ['lusu', 'Let me hear the fifth.'],
          ['lumeng', 'It is about Guan Yu, sir. I would sooner not say it out loud.', { mood: 'grave' }],
          ['narrator', 'He says it in Lu Su\'s ear. Lu Su goes home without finishing his wine.'],
        ] },
      ],
    },
    {
      id: 'night_rain', trigger: 'week', when: { since: { jing_over: 1 }, notFlag: 'siege_on' },
      actions: [
        { do: 'nighttalk', city: 'ruxu', pair: ['sunquan', 'zhoutai'], title: 'When It Rains', effects: [{ loyalty: ['zhoutai', 5] }], lines: [
          ['narrator', "Zhou Tai sleeps across Sun Quan's door, as he has for eighteen years. Tonight neither of them is asleep."],
          ['sunquan', 'Do your scars hurt?'],
          ['zhoutai', 'When it rains.'],
          ['sunquan', 'It rains every day here, Zhou Tai.'],
          ['zhoutai', 'Yes.'],
          ['sunquan', 'My father charged at things. My brother charged at things. I am the one who counts. ...I want to charge at something, Zhou Tai. Just once.', { mood: 'grave' }],
          ['zhoutai', 'I will hold the door.'],
        ] },
      ],
    },

    // ───────── on the way ─────────
    {
      id: 'find_mengde', trigger: 'search', when: { city: 'juchao', owner: { juchao: 'player' } },
      actions: [{ do: 'item', item: 'mengde' }, { do: 'toast', text: 'Found in the tent that Cao Cao left behind: the New Book of Mengde, which he wrote himself, on how to win wars.' }],
    },
    {
      id: 'find_armor', trigger: 'search', when: { city: 'liuan', owner: { liuan: 'player' } },
      actions: [{ do: 'item', item: 'goldenarmor' }, { do: 'toast', text: 'Found in a bandit\'s attic at Lu\'an: Golden Scale Armour. He had been using it as a scarecrow.' }],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 19, notFlag: 'siege_on' },
      actions: [{ do: 'dialogue', lines: [['lumeng', 'Hanzhong has fallen, my lord, and Cao Cao is on his way home from it. If we want Hefei to ourselves, we have four weeks.']] }],
    },
  ],
};
