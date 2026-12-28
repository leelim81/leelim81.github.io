// Chronicle, Wei path, Chapter 6: "Battle of Chibi" (208 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.6 and the beats of docs/WEI_PLAN.md §3.2, with these
// changes, made so the chapter plays well:
//  - Coordinates are stylised. Xiangyang is in the north, Changban and Jiangling on the road south, the fleet camp at
//    Wulin on the north bank of the Yangzi, Red Cliffs and Wu across it. The road home after the fire (Wulin West,
//    Gourd Gorge, Huarong) runs inland, north of the river road, which the fire cuts (road `shut`).
//  - Jiangling has no garrison of its own when the chapter opens: its keepers wait to see who comes first. The road
//    there is barred (lock `changban_over`) until Liu Bei's column has been caught at Changban.
//  - The river is never crossed by Cao Cao (lock `never`): Wu comes over to him, as it did.
//  - The east wind comes in the middle of winter, week 15. Every choice before it changes the night of the fire:
//    how many men are sick, whether the ships are chained, who is trusted. After it the chapter is an escape: Cao Cao
//    must reach Jiangling alive (win objective `reach`), past three ambushes. Guan Yu at Huarong reads the
//    record of Guandu (`passes_barred`).
//  - Liu Bei's and Sun Quan's officers are `elusive`: the story needs them free in later chapters.
//  - Gong'an and Han Ford from the plan are left out; nothing happened there that the map needs.

const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const WU = { armor: '#a8322a', trim: '#e8c060', cloth: '#5a1a14', plume: '#ff9a8a' };
const SHU = { armor: '#2f7a3a', trim: '#d8c070', cloth: '#1d3a22', plume: '#8fe0a0' };

// The officers of Wei who can stand at Wulin: a story battle there takes whoever is aboard (`supIn`).
const WEI_ALL = ['xuchu', 'zhangliao', 'xiahoudun', 'caoren', 'caochun', 'zhanghe', 'xuhuang', 'yuejin', 'lidian', 'yujin', 'caohong',
  'wenpin', 'chengyu', 'xunyou', 'jiaxu', 'caimao', 'xiahouen', 'dianwei'];
// 1. Changban bridge: Xu Chu (or Cao Cao himself) rides at Zhang Fei and his twenty riders.
const BRIDGE_FIGHT = { do: 'fight', att: 'xuchu', def: 'zhangfei', road: ['changban', 'jiangling'], sup: { xuchu: ['caochun', 'zhangliao'] } };
// 2. The first clash: Gan Ning's boats come over the river at the fleet camp, and find Cai Mao.
const CLASH_FIGHT = { do: 'fight', att: 'ganning', def: 'caimao', road: ['chibi', 'wulin'], supIn: true, sup: { caimao: WEI_ALL } };
// 3. The east wind: Huang Gai's fire ships, and everyone at Wulin with Cao Cao.
const FIRE_FIGHT = { do: 'fight', att: 'huanggai', def: 'caocao', road: ['chibi', 'wulin'], supIn: true,
  sup: { huanggai: ['zhouyu', 'ganning', 'chengpu', 'zhoutai', 'lumeng'], caocao: WEI_ALL } };

// Second winds (battle.js bossWatch). The fire's is the player's own.
const ALL_COURAGE = { at: 0.6, heal: 0.15, atk: 1.2, def: 1.15, secs: 20, zh: '一身是膽', en: 'ALL COURAGE', line: 'The young lord is safe against my chest. Now I only have to ride.' };
const TEN_THOUSAND = { men: 0, at: 0.5, heal: 0.2, atk: 1.35, def: 1.2, secs: 25, zh: '萬人敵', en: 'A MATCH FOR TEN THOUSAND', line: 'I am Zhang Fei of Yan! Who will come and fight me to the death?' };
const NOT_DONE = { at: 0.4, heal: 0.3, atk: 1.2, def: 1.4, secs: 30, zh: '天命未絕', en: 'HEAVEN IS NOT DONE WITH ME', line: 'Heaven did not bring me this far to drown me in a river. To the shore!' };
// The fire's numbers: the share of their men the officers at Wulin keep when the ships burn.
const FIRE_KEEP = { chained: 0.5, loose: 0.7, refused: 0.15 }; // refused: the ruse turned away, a lighter fire

// The night of the fire: week 15, once Huang Gai's letter has been answered.
const FIRE_NIGHT = { weekGte: 15, flag: 'ruse_over', notFlag: 'fire' };

// Huarong: the scene plays when Gourd Gorge falls and Guan Yu still holds the narrow road beyond it.
const HUARONG = { city: 'hulu', att: 'caocao', flag: 'fire', notFlag: 'huarong_met', serves: { guanyu: 'shu' }, owner: { huarong: 'shu' }, notMemory: 'passes_barred' };

// Before each ambush on the road home, Cao Cao laughs (the novel's three laughs).
const LAUGH = (where, line) => ({ do: 'dialogue', place: where, lines: [
  ['narrator', 'On the road home the army stops to rest. Cao Cao looks at the woods on both sides, and he laughs out loud.'],
  ['caocao', line],
] });

export default {
  id: 'wei_06_chibi',
  path: 'wei',
  chapter: 6,
  title: 'Battle of Chibi',
  zh: '赤壁之戰',
  year: 208,
  season: 'Autumn', // week 1 is the first week of autumn; the fire comes in the middle of winter
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 49.
  act: { n: 3, zh: '赤壁烈火', en: 'Fire on the River' },
  couplet: { zh: '七星壇諸葛祭風　三江口周瑜縱火', en: 'At the Seven Stars altar, Zhuge Liang calls the wind. At Sanjiang, Zhou Yu sets the fire.' },
  blurb: 'Jing has surrendered, and the south is one river away. Catch Liu Bei, take the fleet down the Yangzi, and when the wind turns, bring the army home.',
  region: { lon: [111.3, 115.2], lat: [29.15, 32.6] },
  camera: { city: 'xiangyang', distance: 70 },
  resources: { gold: 200, food: 520 },
  castleScale: 0.8,
  ending: { victory: { zh: '華容', city: 'jiangling' }, defeat: { zh: '赤壁', city: 'wulin' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xiangyang', ai: 'player' },
    // Liu Bei runs before the fire and waits in ambush after it: his officers hold where they stand (`hold`).
    shu: { id: 'shu', name: 'Liu Bei', title: "Liu Bei's Shu", zh: '蜀', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'jiangxia', ai: 'aggressive', aggression: 0, graceWeeks: 40, maxPlans: 1, maxAttackers: 1 },
    // Wu keeps to its side of the river until the fire (event `east_wind` changes its mind).
    wu: { id: 'wu', name: 'Sun Quan', title: "Sun Quan's Wu", zh: '吳', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'sanjiang', ai: 'aggressive', aggression: 0, graceWeeks: 40, maxPlans: 2, maxAttackers: 2 },
  },
  relations: [['shu', 'wu', 'ally']],

  cities: [
    // Cao Cao's ground: Xiangyang (Liu Cong's surrender), and the fleet camp of Jing's navy at Wulin
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 112.1, lat: 32.0, size: 3, kind: 'city', role: 'metro', owner: 'wei', fort: 4 },
    { id: 'wulin', name: 'Wulin', zh: '烏林', lon: 113.7, lat: 30.17, size: 2, kind: 'camp', role: 'port', owner: 'wei', fort: 2, farm: 2 },
    // the road south: Liu Bei's column at Changban, and Jiangling, which waits for whoever comes first
    { id: 'changban', name: 'Changban', zh: '長坂', lon: 111.55, lat: 31.43, size: 1, kind: 'camp', role: 'ford', owner: 'shu', fort: 0 },
    { id: 'jiangling', name: 'Jiangling', zh: '江陵', lon: 112.2, lat: 30.3, size: 2, kind: 'city', role: 'granary', owner: null, fort: 3 },
    // across the river: Zhou Yu's fleet at Red Cliffs, Sun Quan behind it, Liu Bei at Jiangxia
    { id: 'chibi', name: 'Red Cliffs', zh: '赤壁', lon: 113.85, lat: 29.55, size: 1, kind: 'camp', role: 'port', owner: 'wu', fort: 2 },
    { id: 'sanjiang', name: 'Sanjiang', zh: '三江口', lon: 114.65, lat: 29.85, size: 2, kind: 'city', role: 'city', owner: 'wu', fort: 3 },
    { id: 'jiangxia', name: 'Jiangxia', zh: '江夏', lon: 114.3, lat: 30.6, size: 2, kind: 'city', role: 'city', owner: 'shu', fort: 3 },
    // the road home after the fire: empty country until the ambushes are laid in it
    { id: 'wulinxi', name: 'Wulin West', zh: '烏林西', lon: 113.0, lat: 30.35, size: 1, kind: 'camp', role: 'gate', owner: null, fort: 0 },
    { id: 'hulu', name: 'Gourd Gorge', zh: '葫蘆口', lon: 112.6, lat: 30.85, size: 1, kind: 'gate', role: 'gate', owner: null, fort: 0 },
    { id: 'huarong', name: 'Huarong Road', zh: '華容道', lon: 111.9, lat: 30.87, size: 1, kind: 'gate', role: 'gate', owner: null, fort: 0 },
  ],
  // Locked roads are shut to Cao Cao and open to the side named in `by`. The road to Jiangling opens with Changban
  // (`changban_over`); the river is never Cao Cao's to cross; the road home opens with the fire, and the river road
  // to Jiangling closes with it (`shut`). The last stretch out of Huarong opens when Guan Yu lets Cao Cao pass or gives up the road.
  roads: [
    ['xiangyang', 'changban'], ['changban', 'jiangling', { lock: 'changban_over', by: 'shu' }],
    ['jiangling', 'wulin', { shut: 'fire' }],
    ['wulin', 'chibi', { lock: 'never', by: 'wu' }], ['chibi', 'sanjiang'], ['sanjiang', 'jiangxia'],
    ['wulin', 'wulinxi', { lock: 'fire' }], ['wulinxi', 'hulu', { lock: 'fire' }], ['hulu', 'huarong', { lock: 'fire' }],
    // Guan Yu bars the last stretch until he opens it or is driven off (Jiangling's garrison cannot come round behind him)
    ['huarong', 'jiangling', { lock: 'huarong_open', by: 'shu' }],
  ],

  // Dialogue-only speakers.
  npcs: [
    { id: 'caoang', name: 'Cao Ang', zh: '曹昂', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: false } },
    { id: 'jianggan', name: 'Jiang Gan', zh: '蔣幹', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'scholar', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4).
  onMemory: {
    ang_lives: { line: ['caoang', 'Father, the south has never seen an army like this one. Let it see that we can also be merciful.'] },
    letters_burned: { line: ['xunyou', 'Once you found letters from your own officers to Yuan Shao, my lord, and burned them unread. Those men would follow you anywhere.'] },
    letters_read: { line: ['xunyou', 'Once you found letters from your own officers to Yuan Shao, my lord, and read them. Those men have served you very carefully ever since.'] },
    zhangliao_spared: { line: ['zhangliao', 'You spared me after Hulao, my lord, when you could have had my head. I have been repaying you ever since, and I am not done.'] },
  },

  officers: [
    { id: 'guojia', faction: null, status: 'reserve', city: 'xiangyang', lv: 6 }, // (speaks in the prologue only)
    // Xiangyang: the army that took Jing without a battle
    { id: 'caocao', faction: 'wei', city: 'xiangyang', lv: 19, items: ['yitian'] },
    { id: 'xiahoudun', faction: 'wei', city: 'xiangyang', lv: 19, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'This eye came from my father and my mother. I will not throw it away!' },
    { id: 'xuchu', faction: 'wei', city: 'xiangyang', lv: 19 },
    { id: 'zhangliao', faction: 'wei', city: 'xiangyang', lv: 19 },
    { id: 'caoren', faction: 'wei', city: 'xiangyang', lv: 18 },
    { id: 'zhanghe', faction: 'wei', city: 'xiangyang', lv: 18 },
    { id: 'xuhuang', faction: 'wei', city: 'xiangyang', lv: 18 },
    { id: 'caochun', faction: 'wei', city: 'xiangyang', lv: 17, name: 'Cao Chun', zh: '曹純', war: 76, lead: 82, int: 64, troops: ['cavalry', 'spear'], special: { name: 'Tiger and Leopard Riders', zh: '虎豹騎', kind: 'stampede', power: 1.05 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#2a1e14', cape: true }, quote: 'The Tiger and Leopard Riders do not ask how far. They ask how fast.' },
    { id: 'caohong', faction: 'wei', city: 'xiangyang', lv: 17, name: 'Cao Hong', zh: '曹洪', war: 78, lead: 72, int: 42, troops: ['cavalry', 'shield'], special: { name: 'Loyal Steed', zh: '獻馬救主', kind: 'stampede', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#8a5a32', cape: false }, quote: 'The realm can do without Cao Hong, but not without you, my lord!' },
    { id: 'chengyu', faction: 'wei', city: 'xiangyang', lv: 16, name: 'Cheng Yu', zh: '程昱', war: 50, lead: 70, int: 88, troops: ['archer', 'shield'], special: { name: 'Ten Ambushes', zh: '十面埋伏', kind: 'arrows', power: 1.1 }, look: { body: 'old', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#a8a8a0', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Ten ambushes await the reckless.' },
    { id: 'xunyou', faction: 'wei', city: 'xiangyang', lv: 16, name: 'Xun You', zh: '荀攸', war: 34, lead: 76, int: 93, troops: ['archer', 'shield'], special: { name: 'Twelve Stratagems', zh: '奇策十二', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'A plan that must be explained twice is a bad plan.' },
    { id: 'jiaxu', faction: 'wei', city: 'xiangyang', lv: 17 },
    { id: 'yuejin', faction: 'wei', city: 'xiangyang', lv: 17 },
    { id: 'lidian', faction: 'wei', city: 'xiangyang', lv: 17, name: 'Li Dian', zh: '李典', war: 74, lead: 78, int: 74, troops: ['spear', 'archer'], special: { name: "Scholar's Ambush", zh: '儒將伏兵', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'horse', horse: '#7a5434', cape: false }, quote: 'I sense an ambush. Proceed with care.' },
    { id: 'yujin', faction: 'wei', city: 'xiangyang', lv: 17, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    // Lord Cao's second sword, and the man he gave it to
    { id: 'xiahouen', faction: 'wei', city: 'xiangyang', lv: 13, items: ['qinggang'], name: 'Xiahou En', zh: '夏侯恩', war: 64, lead: 52, int: 30, troops: ['cavalry', 'sword'], special: { name: 'Qinggang Edge', zh: '青釭', kind: 'pierce', power: 0.9 }, look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'horse', horse: '#d8c8a8', cape: true }, quote: 'Lord Cao trusts me with his second sword. I mean to show the south how it cuts.' },
    // the admiral of Jing's fleet, who surrendered with it
    { id: 'caimao', faction: 'wei', city: 'wulin', lv: 15 },
    // Wen Pin, who would not come early (event `wenpin_comes`)
    { id: 'wenpin', faction: null, status: 'reserve', city: 'xiangyang', lv: 17 },
    // Only if chapter 3 remembers him alive (`dianwei_lives`, event `dianwei_rides`).
    { id: 'dianwei', faction: null, status: 'reserve', city: 'xiangyang', lv: 19 },

    // Liu Bei has gone on ahead toward the river, with Zhang Fei and Mi Zhu; Zhao Yun alone is still at Changban,
    // looking for Liu Bei's son in the rout. His officers hold where they stand, and none of them is ever taken (`elusive`).
    { id: 'liubei', faction: 'shu', city: 'jiangxia', lv: 19, hold: true, elusive: true },
    { id: 'zhaoyun', faction: 'shu', city: 'changban', lv: 22, hold: true, elusive: true },
    { id: 'zhangfei', faction: 'shu', city: 'jiangxia', lv: 21, hold: true, elusive: true },
    { id: 'mizhu', faction: 'shu', city: 'jiangxia', lv: 14, hold: true, elusive: true, name: 'Mi Zhu', zh: '糜竺', war: 32, lead: 60, int: 74, troops: ['shield', 'archer'], special: { name: "Merchant's Fortune", zh: '富商義財', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'All that I own is yours, my lord.' },
    // at Jiangxia with the boats: Guan Yu and Zhuge Liang
    { id: 'guanyu', faction: 'shu', city: 'jiangxia', lv: 22, hold: true, elusive: true, items: ['greendragon'] },
    { id: 'zhugeliang', faction: 'shu', city: 'jiangxia', lv: 20, hold: true, elusive: true },

    // Wu: Zhou Yu's fleet at Red Cliffs, Sun Quan and Lu Su behind it
    { id: 'zhouyu', faction: 'wu', city: 'chibi', lv: 21, elusive: true },
    { id: 'huanggai', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'ganning', faction: 'wu', city: 'chibi', lv: 20, elusive: true },
    { id: 'chengpu', faction: 'wu', city: 'chibi', lv: 18, elusive: true, name: 'Cheng Pu', zh: '程普', war: 78, lead: 80, int: 66, troops: ['spear', 'cavalry'], special: { name: 'Iron-Spined Lance', zh: '鐵脊蛇矛', kind: 'pierce', power: 1.0 }, look: { body: 'old', skin: '#d9a77f', ...WU, helm: 'horned', hair: '#a8a8a0', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: "I fought beside Sun Jian. I have outlived better men than Cao Cao's." },
    { id: 'zhoutai', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'lumeng', faction: 'wu', city: 'chibi', lv: 17, elusive: true },
    { id: 'sunquan', faction: 'wu', city: 'sanjiang', lv: 18, hold: true, elusive: true },
    { id: 'lusu', faction: 'wu', city: 'sanjiang', lv: 16, hold: true, elusive: true, name: 'Lu Su', zh: '魯肅', war: 42, lead: 76, int: 88, troops: ['archer', 'shield'], special: { name: 'Alliance on the River', zh: '聯劉抗曹', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'scholar', hair: '#1a1410', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'If I kneel to Cao Cao, he will find me a good post. What would he find for you, my lord?' },

    // Zhou Yu's man in Cao Cao's camp, with advice about chains (event `chains`)
    { id: 'pangtong', faction: null, status: 'hidden', city: 'wulin', lv: 18 },
  ],

  // Cao Cao wears the Yitian Sword; Xiahou En carries its twin, the Qinggang, until Changban.
  items: ['yitian', 'qinggang', 'greendragon'],
  treasury: [],

  // Hard: the ambushes on the road home are where the chapter is won or lost; a stronger enemy makes them a coin flip
  // for a player who only taps Musou (measured: see HANDOFF).
  difficulty: { normal: { enemyPower: 1.25, storyPower: 1 }, hard: { enemyPower: 1.36 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)
  objectives: {
    text: 'Catch Liu Bei, take the fleet down the river to Wulin, and when the fire comes, bring Cao Cao home to Jiangling before the end of week 24.',
    win: [
      { type: 'reach', officer: 'caocao', city: 'jiangling', flag: 'fire', text: 'After the fire, bring Cao Cao home to Jiangling' },
    ],
    lose: [
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been captured on the road home from the river. His sons are left to fight over the north, and so is everybody else.' },
      { type: 'lose_city', city: 'xiangyang', text: "Xiangyang has fallen behind the army's back. Jing province has changed sides again, and the road home to the north is closed." },
      { type: 'deadline', week: 24, text: 'Spring comes, and Cao Cao has not come home. In the north, men begin to say that he never will.' },
    ],
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { choice: { huarong: 0 } }, text: 'Cao Cao comes home to Jiangling with twenty-seven riders. Guan Yu had orders to stop him at Huarong, but he remembered an old kindness, and let him pass. At the feast Cao Cao weeps aloud. If Guo Jia had lived, he says, I would never have come to this.' },
      { when: { flag: 'huarong_blood' }, text: 'Cao Cao comes home to Jiangling with what is left of his army. Guan Yu would not let him pass at Huarong, and he had to cut his way through. At the feast Cao Cao weeps aloud. If Guo Jia had lived, he says, I would never have come to this.' },
      'Cao Cao comes home to Jiangling with what is left of his army. His great fleet is ash on the Yangzi. At the feast he weeps aloud. If Guo Jia had lived, he says, I would never have come to this.',
    ],
    defeat: 'The fire takes the fleet, and then it takes Cao Cao. The south is saved. The north, which he spent twenty years putting together, falls to pieces again.',
    teaser: 'Three years later the west rises in revolt. Cao Cao has had Ma Teng of Xiliang killed in the capital, and his son Ma Chao rides east to avenge him. Listen to the next chapter: Tong Pass.',
  },

  events: [
    // 1. Opening: Jing surrenders, Liu Bei runs, and Guo Jia's seat is empty.
    // The winter before (novel chapter 33): Guo Jia's last letter.
    {
      id: 'letter_guojia', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'snow', lines: [
          'The year is 207. Yuan Shao is dead, and his last two sons have fled beyond the Great Wall. Cao Cao goes after them.',
          'For two hundred li there is no water. The soldiers dig thirty yards down to find it, and eat several thousand of their own horses.',
          'Guo Jia is the cleverest of his advisers, and the merriest. He is thirty-seven. On the march he has fallen ill, and he will not get well.',
        ] },
        { do: 'dialogue', scene: 'snow', where: { zh: '柳城', en: 'Liucheng, beyond the Wall' }, lines: [
          ['guojia', 'Speed is everything, my lord. Leave the baggage behind. ...And leave me. I am only a piece of baggage that talks.', { mood: 'wry' }],
          ['caocao', 'I brought you to this terrible place, to chase two boys. And now you cannot even keep water down.', { mood: 'grief' }],
          ['guojia', 'For eleven years I have drunk good wine in your house, my lord. Nobody ever promised me that it would last.'],
          ['narrator', 'Guo Jia dies. He leaves a short letter: the Yuan brothers will run to Liaodong. Do not go after them. Go home, and wait.'],
          ['xiahoudun', 'They have got to Liaodong, my lord! Now the lord of Liaodong will take their side! We ought to march tonight!', { mood: 'angry' }],
          ['caocao', 'If I march, they will join hands, because they are afraid of me. If I sit still, they will be afraid of each other. Sit down, Yuanrang.'],
          ['narrator', 'On the ninth day a box comes from the lord of Liaodong. In it are the heads of the two Yuan brothers, and a polite letter.'],
          ['caocao', 'You did not have to be right this time as well, Guo Jia.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'It is the autumn of 208. Liu Biao, who ruled Jing province, is dead. His young son has given it all to Cao Cao, without a battle.',
          'Liu Bei had been living in Jing as a guest. Now he is running south, and a hundred thousand people walk with him, ten li a day.',
          "All the north is Cao Cao's now. Only two men still stand in his way: Liu Bei, and Sun Quan, who holds the land south of the great river.",
        ] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', "In Xiangyang, Cao Cao calls his council. The seat at his right hand is empty. It was Guo Jia's, and nobody dares to sit in it."],
          ['caocao', 'Guo Jia would have known what Liu Bei means to do before Liu Bei knew it himself. Well. We must manage without him.'],
          ['jiaxu', 'Liu Bei is making for Jiangling, my lord. All the grain and weapons of the province are stored there.'],
          ['caocao', 'Then he must not have them. Cao Chun, take five thousand riders. We ride a day and a night, and we do not stop.'],
          ['caochun', 'My Tiger and Leopard Riders will catch him at Changban, my lord, before he knows that we have left.'],
        ] },
        { do: 'objective', text: 'Liu Bei\'s column is crawling toward Jiangling. Catch it at Changban.' },
        { do: 'toast', text: '<b>New: the river.</b> Jiangling and the fleet at Wulin are the way south. Men who are not used to boats fall sick on the water.' },
      ],
    },
    // ...and what he saw under the table at the plum arbour (chapter 5)
    {
      id: 'plum_again', trigger: 'start', when: { memory: 'plum_seen' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['caocao', 'Liu Bei once dropped his chopsticks at my table, and blamed the thunder. I knew better, and I let him go. I have been sorry for nine years.', { mood: 'wry' }],
      ] }],
    },
    // Dian Wei, if chapter 3 remembers him: he has kept the tent door for eleven years now.
    {
      id: 'dianwei_rides', trigger: 'start', when: { memory: 'dianwei_lives' },
      actions: [
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'xiangyang', troops: 0.85 },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['dianwei', 'A river? I can\'t swim, my lord. Put me in the middle of the boat. Nobody will get past me there either.'],
        ] },
      ],
    },

    // 2. Wen Pin comes late, in tears (week 2).
    {
      id: 'wenpin_comes', trigger: 'week', when: { weekGte: 2, notFlag: 'wenpin_here' },
      actions: [
        { do: 'flag', set: 'wenpin_here' },
        { do: 'join', officer: 'wenpin', faction: 'player', city: 'xiangyang', troops: 0.85 },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'Wen Pin is the last of the generals of Jing to come to Xiangyang and surrender. When he kneels, he is weeping.'],
          ['caocao', 'General, why are you so late?'],
          ['wenpin', "It was my duty to guard my lord's land, and I lost it. I was ashamed to come early, Lord Cao. I am ashamed to come at all."],
          ['caocao', 'At last, a loyal man. All the others came in smiling. Serve me as you served him, General.'],
        ] },
        { do: 'toast', text: '<b>Wen Pin</b> has joined you at Xiangyang.' },
      ],
    },
    // If chapter 4 remembers Cao Cao owning the wrong done to Lü Boshe, Jing has heard of it (taken with the scene above).
    {
      id: 'wenpin_boshe', trigger: 'week', when: { weekGte: 2, notFlag: 'wenpin_here', memory: 'boshe_regret' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['wenpin', 'They say that at White Gate Tower you told your whole army that you had once done wrong, my lord. That is why I came at all.'],
      ] }],
    },

    // 3. Changban: the column is caught. Zhao Yun goes back into the army for Liu Bei's son.
    {
      id: 'changban_words', trigger: 'battle_start', when: { city: 'changban', kind: 'siege', player: true, notFlag: 'changban_over' },
      actions: [
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', "At dawn the riders catch Liu Bei's people at Changban. There are carts, old men, and children, and only a few soldiers among them."],
          ['narrator', 'The people scatter in terror. Liu Bei gets away, but his wives and his baby son are lost. One of his officers turns back to find them.'],
          ['zhaoyun', "I am Zhao Yun of Changshan. Stand aside! I have come back for my lord's son, and I will carry him out of here."],
        ] },
      ],
    },
    {
      id: 'changban_battle', trigger: 'battle_start', once: false, when: { city: 'changban', kind: 'siege', player: true, notFlag: 'changban_over' },
      actions: [
        { do: 'battle', def: 'zhaoyun', boss: ALL_COURAGE, retreatAt: 0.35, fate: 'fled', loseFate: 'fled', title: 'Seven In, Seven Out', titleZh: '七進七出', music: 'duel',
          note: '<b>Zhao Yun</b> has Liu Bei\'s baby son tied to his chest. Hurt, he only fights harder. You cannot take him: wear him down until he breaks out.' },
      ],
    },
    {
      id: 'changban_won', trigger: 'battle_end', when: { city: 'changban', loser: 'zhaoyun', winnerSide: 'player', notFlag: 'changban_over' },
      actions: [
        { do: 'flag', set: 'changban_over' },
        { do: 'owner', city: 'changban', faction: 'player' }, // the rest of the column gets away to Jiangxia
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'From a hill Cao Cao watches one rider in white cut his way into the army and out again, seven times, with a baby tied to his chest.'],
          ['caocao', 'Who is that?'],
          ['caohong', 'That is Zhao Yun of Changshan, my lord. He has cut down fifty of our officers since sunrise. The archers are waiting for your order.'],
        ] },
        { do: 'choice', id: 'arrows', kind: 'decision', place: 'changban',
          prompt: "Zhao Yun is breaking out of the army with Liu Bei's baby son. Do the archers shoot him down?",
          options: [
            { label: 'No arrows. Take him alive', zh: '活', history: true, counsel: ['caohong', 'A man like that is worth having, my lord. Send the word along the line: no arrows, and no crossbows.'],
              effects: [{ flag: 'zilong_spared' }, { rep: { virtue: 3 } },
                { annal: 'At Changban, Cao Cao forbade his archers to shoot at Zhao Yun, wanting him alive. Zhao Yun carried Liu Bei\'s son out of the army.' }] },
            { label: 'Shoot him down', zh: '射', counsel: ['xiahoudun', 'He has killed fifty officers, my lord, and we sit here and admire him? Shoot, before he makes it sixty!'],
              effects: [{ flag: 'zilong_shot' }, { rep: { dread: 2 } },
                { annal: 'At Changban, Cao Cao\'s archers shot at Zhao Yun as he broke out with Liu Bei\'s son. He was hurt, and got away.' }],
              actions: [{ do: 'losses', officer: 'zhaoyun', hp: 0.6 }, { do: 'toast', text: 'Zhao Yun is hurt, and will be slow to heal.' }] },
          ] },
      ],
    },
    // Xiahou En and the Qinggang sword: the novel's one stroke.
    {
      id: 'qinggang_lost', trigger: 'battle_end', when: { city: 'changban', loser: 'zhaoyun', winnerSide: 'player', serves: { xiahouen: 'wei' } },
      actions: [
        { do: 'status', officer: 'xiahouen', status: 'dead' },
        { do: 'item', item: 'qinggang', take: true, to: 'zhaoyun' },
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', "Xiahou En, who carried Cao Cao's second sword, rode at Zhao Yun in the crowd. Zhao Yun killed him with one thrust, and took the sword."],
          ['caocao', 'I gave him that sword because he was brave. I should have given him a friend as well, to tell him when not to be.'],
        ] },
        { do: 'toast', text: 'Xiahou En has fallen. <b>The Qinggang Sword</b> is Zhao Yun\'s now.' },
      ],
    },
    {
      id: 'changban_lost', trigger: 'battle_end', when: { city: 'changban', winner: 'zhaoyun', notFlag: 'changban_over' },
      actions: [
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', "Liu Bei's people close up round their carts, and the rider in white holds the road until the last of them is past."],
          ['caocao', 'They walk ten li a day, with their children and their cooking pots. We shall be back before they have gone twenty.'],
        ] },
      ],
    },
    // If the column cannot be caught by week 6, Liu Bei gets away to the river anyway.
    {
      id: 'changban_skip', trigger: 'week', when: { weekGte: 6, notFlag: 'changban_over' },
      actions: [
        { do: 'flag', set: 'changban_over' },
        { do: 'flag', set: 'bridge_over' },
        { do: 'move', officers: ['liubei', 'zhaoyun', 'zhangfei', 'mizhu'], city: 'jiangxia' },
        { do: 'owner', city: 'changban', faction: 'player' },
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', "Liu Bei's people reach the Han river, where Guan Yu is waiting with boats. They go down to Jiangxia together."],
        ] },
      ],
    },

    // 4. The bridge: Zhang Fei alone on Changban bridge, the week after the rout.
    {
      id: 'bridge', trigger: 'week', when: { flag: 'changban_over', notFlag: 'bridge_over', serves: { zhangfei: 'shu' } },
      actions: [
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'East of Changban there is a bridge. Zhang Fei sits on his horse in the middle of it, with twenty riders, and dust rises in the woods behind.'],
          ['zhangfei', 'I am Zhang Fei of Yan! Who will come and fight me to the death?'],
          ['narrator', 'At that shout Xiahou Jie, who is sitting beside Cao Cao, falls off his horse, and does not get up again.'],
          ['caocao', "Guan Yu told me that his brother could take a general's head from among a million men. Is that only dust, or is it an army?"],
        ] },
        { do: 'choice', id: 'bridge', kind: 'decision', place: 'changban',
          prompt: 'Zhang Fei holds Changban bridge with twenty riders, and dust rises in the woods behind him. What does Cao Cao do?',
          options: [
            { label: 'Stop. It may be a trap', zh: '止', history: true, counsel: ['chengyu', 'One man on a bridge, my lord, and a wood behind him. It smells of Zhuge Liang. Stop here, and send out scouts.'],
              effects: [{ flag: 'bridge_halted' }, { annal: "At Changban bridge, Zhang Fei stopped Cao Cao's whole army with one shout, and then pulled down the bridge." }],
              actions: [{ do: 'dialogue', place: 'changban', lines: [
                ['narrator', "The army turns back. In the morning, scouts find the bridge pulled down. The dust came from branches tied to horses' tails."],
                ['caocao', 'He pulled down his own bridge! Then he had no army behind him. He was alone, and I ran away. Remember this day, all of you.'],
              ] }] },
            { label: 'Charge the bridge', zh: '衝', counsel: ['xuchu', 'Mmh. He is one man, my lord. I am one man. Let me go and see which of us is heavier.'],
              effects: [{ flag: 'bridge_charged' }, { annal: 'At Changban bridge, Cao Cao sent his riders at Zhang Fei, who held the bridge alone.' }],
              actions: [{ do: 'toast', text: 'At dawn, Xu Chu rides at the bridge.' }] },
          ] },
        { do: 'flag', set: 'bridge_over' },
      ],
    },
    // The charge, at dawn: Zhang Fei has his twenty riders and nothing else.
    {
      id: 'bridge_charge', trigger: 'week', when: { flag: 'bridge_over', choice: { bridge: 1 }, serves: { xuchu: 'wei', zhangfei: 'shu' } },
      actions: [{ do: 'flag', set: 'bridge_fight' }, { do: 'losses', officer: 'zhangfei', troops: 0.25 }, BRIDGE_FIGHT],
    },
    { id: 'bridge_again', trigger: 'week', once: false, when: { flag: 'bridge_fight' }, actions: [BRIDGE_FIGHT] },
    // If Xu Chu is not there to ride (dead or taken before the bridge), the charge never starts.
    { id: 'bridge_gone', trigger: 'week', when: { flag: 'bridge_fight', notServes: { xuchu: 'wei' } }, actions: [{ do: 'unflag', set: 'bridge_fight' }] },
    {
      id: 'bridge_words', trigger: 'battle_start', when: { def: 'zhangfei', flag: 'bridge_fight' },
      actions: [{ do: 'dialogue', lines: [
        ['zhangfei', "Hah! Cao Cao has a million men, and he sends me just one? Come on, then! I'll have you for breakfast!"],
      ] }],
    },
    {
      id: 'bridge_battle', trigger: 'battle_start', once: false, when: { def: 'zhangfei', flag: 'bridge_fight' },
      actions: [{ do: 'battle', boss: TEN_THOUSAND, fate: 'fled', loseFate: 'fled', place: 'river', title: 'Changban Bridge', titleZh: '長坂橋', music: 'duel',
        note: '<b>Zhang Fei</b> holds the bridge with twenty riders and one great roar. Half beaten, he roars again: hold your ground.' }],
    },
    {
      id: 'bridge_won', trigger: 'battle_end', when: { loser: 'zhangfei', winnerSide: 'player', flag: 'bridge_fight' },
      actions: [
        { do: 'supply', gold: 60, food: 60 },
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'Zhang Fei is driven off the bridge. On the other side the riders find what Liu Bei has left of his baggage.'],
          ['xuchu', 'Mmh. He was heavier than he looked. I was heavier.'],
        ] },
        { do: 'toast', text: 'The bridge is yours, and Liu Bei\'s baggage: 60 gold and 60 food.' },
      ],
    },
    {
      id: 'bridge_lost', trigger: 'battle_end', when: { winner: 'zhangfei', flag: 'bridge_fight' },
      actions: [{ do: 'dialogue', place: 'changban', lines: [
        ['narrator', "Zhang Fei and his twenty riders hold the bridge until Liu Bei's people are all across. Then they pull it down behind them."],
      ] }],
    },
    { id: 'bridge_after', trigger: 'battle_end', when: { officer: 'zhangfei', flag: 'bridge_fight' }, actions: [{ do: 'unflag', set: 'bridge_fight' }] },

    // 5. Jiangling opens its gates. Jia Xu's counsel: rest, or press on down the river.
    {
      id: 'jiangling_opens', trigger: 'capture', when: { city: 'jiangling', to: 'player', notFlag: 'on_river' },
      actions: [
        { do: 'flag', set: 'on_river' },
        { do: 'supply', food: 80 },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Jiangling opens its gates. No stores in the south are greater: there is grain, there are weapons, and timber for a hundred warships.'],
          ['narrator', "Liu Bei is down the river at Jiangxia, with Liu Biao's elder son. Across the water, Sun Quan cannot decide whether to fight or to kneel."],
          ['caocao', 'Write to Sun Quan. Say that I am coming down the river with eight hundred thousand men, and should like to go hunting with him.'],
          ['jiaxu', 'Jing is yours, my lord. Rest the army here for a season, and feed the people. Then Sun Quan will come and kneel without a battle.'],
        ] },
        { do: 'choice', id: 'rest', kind: 'decision', place: 'jiangling',
          prompt: 'Jia Xu says that the army should rest for a season in Jiangling. Does it rest, or does it sail down the river now?',
          options: [
            { label: 'Down the river now', zh: '進', history: true, counsel: ['caocao', 'Sun Quan is young, and his officers are shouting at each other. If we give them time, they will stop.'],
              effects: [{ flag: 'pressed_on' }, { rep: { dread: 2 } }, { annal: 'At Jiangling, Cao Cao did not rest the army, and took the fleet down the Yangzi at once.' }] },
            { label: 'Rest in Jiangling', zh: '休', counsel: ['jiaxu', 'Men from the north need time to get used to ships, my lord. Let them learn it here in the harbour, and not in a battle.'],
              effects: [{ flag: 'rested' }, { rep: { virtue: 2 } }, { loyalty: ['jiaxu', 5] }, { annal: 'At Jiangling, Cao Cao heeded Jia Xu and rested the army before he went down the river.' }],
              actions: [{ do: 'supply', food: -40 }, { do: 'toast', text: 'The army rests in Jiangling: 40 food. The sickness on the river will be lighter.' }] },
          ] },
        { do: 'objective', text: 'Send officers down the river to the fleet camp at Wulin: those who stand there fight beside Cai Mao. Wu will come.' },
        { do: 'toast', text: '<b>Jiangling</b> is yours. The river road leads east to the fleet at Wulin.' },
      ],
    },
    // Jiangling's granaries feed the fleet each week while they are held: lose them and the army goes hungry.
    {
      id: 'jiangling_grain', trigger: 'week', once: false, when: { flag: 'on_river', notFlag: 'fire', owner: { jiangling: 'player' } },
      actions: [{ do: 'supply', food: 110 }],
    },
    // If nobody has gone to Jiangling by week 7, its keepers send the keys to Xiangyang.
    {
      id: 'jiangling_keys', trigger: 'week', when: { weekGte: 7, flag: 'changban_over', notFlag: 'on_river', owner: { jiangling: null } },
      actions: [{ do: 'owner', city: 'jiangling', faction: 'player' }],
    },
    // The sickness: northern men on the water. Lighter for an army that rested; gone once the ships are chained.
    {
      id: 'sickness', trigger: 'week', once: false, when: { flag: 'on_river', notFlag: 'chained', choice: { rest: 0 } },
      actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: 0.93 }],
    },
    {
      id: 'sickness_light', trigger: 'week', once: false, when: { flag: 'on_river', notFlag: 'chained', choice: { rest: 1 } },
      actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: 0.97 }],
    },
    {
      id: 'sickness_seen', trigger: 'week', when: { flag: 'on_river', weekGte: 5, notFlag: 'chained' },
      actions: [
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'At Wulin the men from the north lie on the decks of the ships, and cannot keep their food down. Some of them die of it.'],
          ['caimao', 'They are horsemen, Lord Cao. Here the ground moves under them all day long, and their stomachs know it.'],
        ] },
        { do: 'toast', text: '<b>The sickness:</b> officers at Wulin lose men every week while they are on the water.' },
      ],
    },

    // 6. The first clash (week 6): Gan Ning's boats come over the river at Wulin.
    {
      id: 'first_clash', trigger: 'week', when: { weekGte: 6, flag: 'on_river', notFlag: 'clash_over', serves: { caimao: 'wei', ganning: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'Before dawn a hundred light boats come over the river with bells ringing. In the first of them stands Gan Ning, who was once a pirate.'],
          ['ganning', 'Do you hear the bells? That is Gan Ning! Wake up, men of the north. Your boats are on fire.'],
          ['caimao', 'Every ship, cast off! Archers to the rails!'],
          ['caimao', 'On the river, my lord, a man can only fight what he can touch. Hook on to their boats, or they will dance in rings round us.'],
          ['caocao', 'Then hook on. Tell the horsemen that today they fight on foot.'],
        ] },
        { do: 'flag', set: 'clash_fight' },
        CLASH_FIGHT,
      ],
    },
    { id: 'clash_again', trigger: 'week', once: false, when: { flag: 'clash_fight' }, actions: [CLASH_FIGHT] },
    {
      id: 'clash_battle', trigger: 'battle_start', once: false, when: { att: 'ganning', def: 'caimao', flag: 'clash_fight' },
      actions: [{ do: 'battle', time: 'dawn', place: 'fleet', retreatAt: 0.6, fate: 'fled', title: 'First Clash at Red Cliffs', titleZh: '赤壁初戰',
        naval: { home: 'foe', sick: 0.12, sickUnless: 'chained' }, // Gan Ning's light boats; the north's men are sick on the water
        retreatMen: 0.4, // a raid: when it has lost most of its men, it goes home
        note: '<b>The first clash.</b> Gan Ning\'s raiders are among the moorings. Hurt him, or cut down most of his raiders, and they go back over the river.' }],
    },
    {
      id: 'clash_won', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight', winnerSide: 'player' },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'The sun rises over the river, and the raiders row home to the south bank. Three of the northern ships are still burning.'],
        ['caocao', 'Only three ships. They have fewer men than we have, but they know the water. Well, we can learn it.'],
      ] }],
    },
    {
      id: 'clash_lost', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight', winner: 'ganning' },
      actions: [
        { do: 'losses', in: 'wulin', faction: 'player', troops: 0.95 },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'The raiders burn a dozen ships at their moorings, and are gone before the fleet can turn round.'],
          ['caocao', 'Cai Mao. You told me that the men of Jing knew the water. Did they know it this morning?'],
        ] },
      ],
    },
    {
      id: 'clash_after', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight' },
      actions: [{ do: 'unflag', set: 'clash_fight' }, { do: 'flag', set: 'clash_over' }],
    },
    {
      id: 'clash_skip', trigger: 'week', when: { weekGte: 6, flag: 'on_river', notFlag: 'clash_over', any: [{ notServes: { caimao: 'wei' } }, { notServes: { ganning: 'wu' } }, { weekGte: 9 }] },
      actions: [{ do: 'unflag', set: 'clash_fight' }, { do: 'flag', set: 'clash_over' }],
    },

    // 7. The forged letter (week 7 or later): Jiang Gan goes to see his old schoolfellow, and Cai Mao dies for it.
    {
      id: 'forged_letter', trigger: 'week', when: { weekGte: 7, flag: 'clash_over', notFlag: 'letter_over', serves: { caimao: 'wei' } },
      actions: [
        { do: 'flag', set: 'letter_over' },
        { do: 'narrate', lines: [
          'Zhou Yu commands the fleet of the south. His old schoolfellow Jiang Gan went over to talk him round, and stole a letter from his tent.',
          "It said that Cai Mao and Zhang Yun, Cao Cao's own admirals, would send Zhou Yu his head. Cao Cao had both of them killed that night.",
          'Then he looked at their heads, and he understood. Zhou Yu had written that letter himself, and left it there to be stolen.',
        ] },
        { do: 'status', officer: 'caimao', status: 'dead' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['wenpin', 'They were men of Jing, my lord, and they knew the river. Now nobody in this camp knows it.'],
        ] },
        { do: 'choice', id: 'admirals', kind: 'reaction', place: 'wulin',
          prompt: "Zhou Yu's false letter has made Cao Cao kill his own admirals. What does he say to the fleet?",
          options: [
            { label: 'Say nothing, name new admirals', zh: '默', history: true, counsel: ['yujin', 'Give the fleet to Mao Jie and me, my lord, and say nothing more. An army must not see that its lord can be tricked.'],
              effects: [{ flag: 'caimao_silent' }, { remember: 'caimao_silent' }, { rep: { dread: 2 } }, { loyalty: ['yujin', 5] },
                { annal: 'Cao Cao put Cai Mao and Zhang Yun to death on a forged letter, saw the trick too late, and named new admirals without a word.' }] },
            { label: 'Admit the mistake', zh: '認', counsel: ['wenpin', 'Tell the men of Jing that you were tricked, my lord. They will forgive a lord who was tricked. They will not forgive one who pretends.'],
              effects: [{ flag: 'caimao_owned' }, { remember: 'caimao_owned' }, { rep: { virtue: 3 } }, { loyalty: ['wenpin', 5] },
                { annal: 'Cao Cao put Cai Mao and Zhang Yun to death on a forged letter, and told the fleet that he had been deceived.' }] },
          ] },
        { do: 'fort', city: 'wulin', add: -1 },
        { do: 'toast', text: 'The fleet has lost its admirals: the walls of Wulin are one level lower.' },
      ],
    },
    { id: 'letter_skip', trigger: 'week', when: { weekGte: 7, flag: 'clash_over', notFlag: 'letter_over', notServes: { caimao: 'wei' } }, actions: [{ do: 'flag', set: 'letter_over' }] },
    {
      id: 'letter_jianggan', trigger: 'week', when: { weekGte: 7, flag: 'letter_over', notFlag: 'jianggan_told', choice: { admirals: 0 } },
      actions: [
        { do: 'flag', set: 'jianggan_told' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['jianggan', 'I could go back over the river, my lord. Zhou Yu still thinks that I am his friend.'],
          ['caocao', 'He does. That is what worries me. Stay here, Jiang Gan, and leave your friends over there.'],
        ] },
      ],
    },

    // 8. Pang Tong's chains (week 9 or later).
    {
      id: 'chains', trigger: 'week', when: { weekGte: 9, flag: 'letter_over', notFlag: 'chains_over' },
      actions: [
        { do: 'flag', set: 'chains_over' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'A scholar with an ugly face and a great name comes to the camp from the south. He is Pang Tong, whom they call the Young Phoenix.'],
          ['pangtong', 'Judge my plan, Lord Cao, and not my face. Your men are sick because the ships rock. Chain them together in rows, and lay boards across.'],
          ['pangtong', 'Then you can ride a horse from one end of the fleet to the other, and men from the north will walk on the river as if it were land.'],
          ['chengyu', 'And what if they use fire, my lord? Ships that are chained together cannot get away from each other.'],
        ] },
        { do: 'choice', id: 'chains', kind: 'decision', place: 'wulin',
          prompt: 'Pang Tong wants to chain the whole fleet together. Cheng Yu is afraid of fire. What does Cao Cao do?',
          options: [
            { label: 'Chain the fleet', zh: '連', history: true, counsel: ['pangtong', 'Chain them, Lord Cao, and the sickness stops tomorrow. You will have a castle on the water.'],
              effects: [{ flag: 'chained' }, { remember: 'chained' }, { annal: 'At Wulin, Cao Cao chained his fleet together on the advice of Pang Tong, and the sickness stopped.' }],
              actions: [{ do: 'dialogue', place: 'wulin', lines: [
                ['caocao', 'Fire needs a wind, Cheng Yu. In winter it blows from the northwest. If they light a fire, they will only burn their own ships.'],
              ] }, { do: 'toast', text: 'The fleet is chained: <b>the sickness stops</b>. If fire comes, it will spread.' }] },
            { label: 'Keep the ships free', zh: '散', counsel: ['chengyu', 'Leave the ships free, my lord. Sick men get better. Burned ships do not.'],
              effects: [{ flag: 'unchained' }, { remember: 'unchained' }, { annal: 'At Wulin, Cao Cao would not chain his fleet together, and the sickness went on.' }],
              actions: [{ do: 'toast', text: 'The ships stay free. The sickness goes on, but a fire would not spread so far.' }] },
          ] },
        { do: 'status', officer: 'pangtong', status: 'hidden' },
      ],
    },

    // 9. Arrows in the fog (week 10 or later).
    {
      id: 'fog_arrows', trigger: 'week', when: { weekGte: 10, flag: 'chains_over', notFlag: 'fog_over' },
      actions: [
        { do: 'flag', set: 'fog_over' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'One night the fog is so thick that a man cannot see his own hand. Out on the river there are drums and shouting, very close.'],
          ['yujin', 'There are boats out there, my lord, twenty or more. They are beating their drums as if they meant to land.'],
        ] },
        { do: 'choice', id: 'fog', kind: 'decision', place: 'wulin',
          prompt: 'Boats are beating their drums in the fog, close to the fleet. Nobody can see them. What does Cao Cao order?',
          options: [
            { label: 'Shoot into the fog', zh: '射', history: true, counsel: ['chengyu', 'Do not go out in the fog, my lord. Shoot from the decks. Whatever is out there will soon go away.'],
              effects: [{ flag: 'fog_loosed' }, { annal: "In the fog Cao Cao's archers shot a hundred thousand arrows into boats full of straw, and the boats carried them home to Zhou Yu." }],
              actions: [{ do: 'supply', gold: -40 },
                { do: 'dialogue', place: 'wulin', lines: [
                  ['narrator', 'At dawn the boats turn for home. They are full of straw men, stuck all over with arrows. The crews call: thank you for the arrows, Lord Cao!'],
                ] }, { do: 'toast', text: 'A hundred thousand arrows went to Wu: 40 gold.' }] },
            { label: 'Keep the gates shut', zh: '守', counsel: ['xunyou', 'Arrows cost money, my lord, and fog costs nothing. Shut the gates, and let the drums tire themselves out.'],
              effects: [{ flag: 'fog_held' }, { loyalty: ['xunyou', 5] }, { annal: 'In the fog Cao Cao would not let his archers shoot, and the boats with the drums went home with nothing.' }],
              actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: 0.97 },
                { do: 'toast', text: 'The camp stood to arms all night in the cold: the men at Wulin are tired.' }] },
          ] },
      ],
    },

    // 10. The flagship: Cao Cao goes aboard for the winter (week 11).
    {
      id: 'flagship', trigger: 'week', when: { weekGte: 11, flag: 'fog_over', notFlag: 'aboard' },
      actions: [
        { do: 'flag', set: 'aboard' },
        { do: 'move', officer: 'caocao', city: 'wulin' },
        { do: 'objective', text: 'Cao Cao winters aboard the flagship at Wulin. Keep the fleet strong, and watch the wind.' },
        { do: 'toast', text: 'Cao Cao has gone aboard the flagship at <b>Wulin</b>. He stays with the fleet until the end of winter.' },
      ],
    },
    // he does not leave the fleet in winter: if he is marched away, he is back aboard the next week
    {
      id: 'flagship_back', trigger: 'week', once: false, when: { flag: 'aboard', notFlag: 'fire', owner: { wulin: 'player' } },
      actions: [{ do: 'move', officer: 'caocao', city: 'wulin' }],
    },

    // 11. The song (a Night Talk for the whole army, week 12 or later).
    {
      id: 'night_song', trigger: 'week', when: { flag: 'aboard', notFlag: 'fire', weekGte: 12 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'chengyu'], title: 'A Short Song', effects: [{ loyalty: ['chengyu', 5] }, { loyalty: ['xuchu', 5] }, { loyalty: ['zhangliao', 5] }, { rep: { virtue: 1 } }], lines: [
          ['narrator', 'It is a clear winter night, with a moon over the river and lamps on every ship. Cao Cao stands at the prow, a cup in his hand, and sings.'],
          ['caocao', "Here is wine, so let us sing! How long is a man's life? It is like the morning dew, and so many days are gone."],
          ['caocao', 'The moon is bright, the stars are few. The crows fly south, three times round the tree, and find no branch to rest on.'],
          ['chengyu', 'Those crows, my lord, with no branch to rest on. Some of the officers say that it is a sad song for the night before a battle.'],
          ['caocao', 'It is about all the good men who have not yet come to me, Cheng Yu. There is room. No mountain is too high, and no sea too deep.'],
          ['narrator', 'From ship to ship, all along the river, ten thousand men take up the last lines, and sing them back to him.'],
        ] },
      ],
    },

    // 12. The bitter ruse (week 13 or later): Huang Gai's letter.
    {
      id: 'bitter_ruse', trigger: 'week', when: { weekGte: 13, flag: 'fog_over', notFlag: 'ruse_over' },
      actions: [
        { do: 'flag', set: 'ruse_over' },
        { do: 'narrate', lines: [
          "In Zhou Yu's camp, the old general Huang Gai said that they ought to surrender. Zhou Yu had him beaten in front of the whole army.",
          'Three days later a letter comes from Huang Gai. He wants to change sides, and to bring his ships with him, full of grain and weapons.',
        ] },
        { do: 'dialogue', place: 'wulin', lines: [
          ['xunyou', "Our two spies in Zhou Yu's camp say that he had to be carried away, my lord. Nobody beats a general like that for show."],
          ['chengyu', 'He will come at night, by water, and until last week he was our sworn enemy. Turn his boats away, my lord.'],
        ] },
        { do: 'choice', id: 'ruse', kind: 'decision', place: 'wulin',
          prompt: 'Huang Gai says that he will come over with his ships. Does Cao Cao believe him?',
          options: [
            { label: 'Trust the letter', zh: '信', history: true, counsel: ['xunyou', 'An old general, beaten in front of his own soldiers, has every reason to leave. Let his ships come in, my lord.'],
              effects: [{ flag: 'ruse_trusted' }, { annal: 'Cao Cao believed Huang Gai\'s letter, and waited for his ships.' }],
              actions: [{ do: 'dialogue', place: 'wulin', lines: [
                ['caocao', 'Tell him to come whenever he can, and to fly a green dragon flag, so that the fleet knows him.'],
              ] }] },
            { label: 'Turn his boats away', zh: '拒', counsel: ['chengyu', 'Write that he is welcome, my lord, and set archers at every mooring. If any boat comes at night, they shoot.'],
              effects: [{ flag: 'ruse_refused' }, { loyalty: ['chengyu', 5] }, { annal: 'Cao Cao did not believe Huang Gai\'s letter, and set archers at every mooring.' }],
              actions: [{ do: 'toast', text: 'The moorings are guarded. If the fire comes now, it must come another way, and Wu must fight for it.' }] },
          ] },
      ],
    },

    // 13. The east wind (week 15): the fire, and a battle to get off the burning decks. Every event of that night
    // shares the same condition (FIRE_NIGHT), so all of them are taken in the same week, in this order.
    {
      id: 'east_wind', trigger: 'week', when: FIRE_NIGHT,
      actions: [
        { do: 'narrate', lines: [
          'On the south bank Zhuge Liang stands at an altar, lets down his hair, and calls for an east wind. It is midwinter. And the wind comes.',
          "On Cao Cao's flagship the banners have been pointing south. Now they hang still. Then, all together, they turn and point at his own camp.",
        ] },
        { do: 'dialogue', place: 'wulin', lines: [
          ['chengyu', 'My lord, the wind! It is blowing from the southeast!'],
          ['caocao', 'At midwinter the warmth comes back for a day, and the wind turns with it. There is nothing strange in that.'],
        ] },
      ],
    },
    {
      id: 'fire_trusted', trigger: 'week', when: { ...FIRE_NIGHT, choice: { ruse: 0 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'Twenty boats come over the river with the wind behind them, flying a green dragon flag. They ride very high in the water.'],
        ['chengyu', 'They are too light to be carrying grain, my lord! Turn them away!'],
        ['huanggai', 'Huang Gai of Wu has brought you a present, Lord Cao! Light them!'],
        ['narrator', "The boats are full of dry reeds, soaked in oil. They run burning into Cao Cao's fleet, and the wind comes after them."],
      ] }],
    },
    {
      id: 'fire_refused', trigger: 'week', when: { ...FIRE_NIGHT, choice: { ruse: 1 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', "Cao Cao's archers drive off twenty boats with green dragon flags. But the whole fleet of Wu comes behind them, shooting fire down the wind."],
        ['zhouyu', 'He would not take our present. Then we shall deliver it ourselves. All ships forward, and shoot fire!'],
      ] }],
    },
    // how many of the men aboard are lost before the fight: the chains carry the fire from ship to ship
    { id: 'fire_chained', trigger: 'week', when: { ...FIRE_NIGHT, choice: { chains: 0, ruse: 0 } }, actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: FIRE_KEEP.chained, hp: 0.8 }] },
    { id: 'fire_chained_r', trigger: 'week', when: { ...FIRE_NIGHT, choice: { chains: 0, ruse: 1 } }, actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: FIRE_KEEP.chained + FIRE_KEEP.refused, hp: 0.85 }] },
    { id: 'fire_loose', trigger: 'week', when: { ...FIRE_NIGHT, choice: { chains: 1, ruse: 0 } }, actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: FIRE_KEEP.loose, hp: 0.85 }] },
    { id: 'fire_loose_r', trigger: 'week', when: { ...FIRE_NIGHT, choice: { chains: 1, ruse: 1 } }, actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: FIRE_KEEP.loose + FIRE_KEEP.refused, hp: 0.9 }] },
    {
      id: 'fire_burns', trigger: 'week', when: FIRE_NIGHT,
      actions: [
        { do: 'flag', set: 'fire' },
        { do: 'unflag', set: 'on_river' },
        { do: 'burn', city: 'wulin' },
        { do: 'fort', city: 'wulin', value: 0 },
        { do: 'supply', food: -120 }, // the grain was aboard
        // the ambushes on the road home: Zhao Yun, Zhang Fei, and Guan Yu
        { do: 'owner', city: 'wulinxi', faction: 'shu' },
        { do: 'owner', city: 'hulu', faction: 'shu' },
        { do: 'owner', city: 'huarong', faction: 'shu' },
        { do: 'move', officer: 'zhaoyun', city: 'wulinxi' },
        { do: 'move', officer: 'zhangfei', city: 'hulu' },
        { do: 'move', officer: 'guanyu', city: 'huarong' },
        { do: 'effects', list: [{ annal: 'On a night of east wind in the winter of 208, the fleet of the north burned at Red Cliffs.' }] },
        { do: 'objective', text: 'The fleet is burning. Get Cao Cao off the ships, and then home to Jiangling by the road through Huarong.' },
        { do: 'flag', set: 'fire_fight' },
        FIRE_FIGHT,
      ],
    },
    // a fire battle lost to a reload starts again with the week
    { id: 'fire_again', trigger: 'week', once: false, when: { flag: 'fire_fight', notFlag: 'fire_over' }, actions: [FIRE_FIGHT] },
    {
      id: 'fire_battle', trigger: 'battle_start', once: false, when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { ruse: 0 } },
      actions: [{ do: 'battle', endure: 75, hunt: true, hero: NOT_DONE, time: 'night', weather: 'embers', place: 'fleetfire', loseFate: 'fled', title: 'Fire on the River', titleZh: '火燒赤壁', music: 'duel',
        naval: { fire: true, fireships: 8, home: 'foe', chainedIf: 'chained', sick: 0.12, sickUnless: 'chained' }, // Huang Gai's twenty boats, on the east wind
        held: { gen: 0.4, zh: '脫出', en: 'OFF THE DECKS', zh1: '脫', done: 'Safe ashore', line: 'Cao Cao is off the burning decks and ashore at Wulin.', log: 'Cao Cao got off the burning fleet at Red Cliffs.', msg: '<b>Get off the decks.</b> The fleet is burning and Wu is coming aboard. Last until the clock runs out.' } }],
    },
    {
      id: 'fire_battle_r', trigger: 'battle_start', once: false, when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { ruse: 1 } },
      actions: [{ do: 'battle', endure: 80, hunt: true, hero: NOT_DONE, foePower: 1.1, time: 'night', weather: 'embers', place: 'fleetfire', loseFate: 'fled', title: 'Fire on the River', titleZh: '火燒赤壁', music: 'duel',
        naval: { fire: true, fireships: 3, home: 'foe', chainedIf: 'chained', sick: 0.12, sickUnless: 'chained' }, // the moorings turned the fire boats away: fewer get through
        held: { gen: 0.4, zh: '脫出', en: 'OFF THE DECKS', zh1: '脫', done: 'Safe ashore', line: 'Cao Cao is off the burning decks and ashore at Wulin.', log: 'Cao Cao got off the burning fleet at Red Cliffs.', msg: '<b>Get off the decks.</b> The fire is lighter, but all of Wu has come aboard to fight for it. Last until the clock runs out.' } }],
    },
    {
      id: 'fire_out', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight' },
      actions: [
        { do: 'unflag', set: 'fire_fight' },
        { do: 'flag', set: 'fire_over' },
        { do: 'move', officer: 'caocao', city: 'wulin' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'The fire runs along the north bank until it reaches the camps. From Red Cliffs to Wulin the river is red, and so is the sky.'],
          ['zhangliao', 'We have lost the river, my lord, and the camp with it. The only way back to Jiangling is the road west, through Huarong.'],
          ['caocao', 'Then we go west. If you can walk, walk. If you can ride, keep close to me.'],
        ] },

        { do: 'objective', text: 'Bring Cao Cao home to Jiangling by the road through Wulin West, Gourd Gorge and Huarong. The river road has burned.' },
        { do: 'toast', text: 'The road home is open, and the river road is gone. <b>Wulin burns:</b> every week there costs men, and Zhou Yu will cross in four weeks.' },
      ],
    },
    // what the chains did on the night of the fire (said after fire_out, in the same round)
    {
      id: 'fire_out_chained', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { chains: 0 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['chengyu', 'It was the chains, my lord. When the first ship burned, the next could not pull away from it, nor the one after that.'],
        ['caocao', 'Pang Tong gave me ships that did not rock, and Zhou Yu set them on fire. I see it now. They planned it together.'],
      ] }],
    },
    {
      id: 'fire_out_loose', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { chains: 1 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['chengyu', 'The ships were free, my lord, and so half of them got away. Half the fleet is ash. The other half is safe on the north bank.'],
        ['caocao', 'Then you were right about the chains, and I was right to listen to you. Write that down somewhere. It will not happen often.'],
      ] }],
    },
    // Four weeks after the fire Zhou Yu brings the fleet over: whoever is still at Wulin has to fight him there.
    {
      id: 'zhouyu_crosses', trigger: 'week', when: { since: { fire: 4 } },
      actions: [
        { do: 'ai', faction: 'wu', aggression: 0.75, graceWeeks: 0 },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'The ashes on the north bank are cold. Zhou Yu brings his army across, to finish what the fire began.'],
          ['zhouyu', 'I burned his fleet, and now Liu Bei gets to chase him! Then Wulin is mine, all of it, and before noon!'],
        ] },
        { do: 'toast', text: '<b>Zhou Yu crosses the river.</b> Wu marches on Wulin.' },
      ],
    },
    // Wulin burns, and the grain with it: a garrison that stays thins every week.
    {
      id: 'wulin_burns', trigger: 'week', once: false, when: { flag: 'fire_over', owner: { wulin: 'player' } },
      actions: [{ do: 'losses', in: 'wulin', faction: 'player', troops: 0.85 }],
    },
    // Wulin West is the first dry ground: counsel to rest there before Gourd Gorge (the playthrough marched on empty).
    {
      id: 'wulinxi_rest', trigger: 'capture', when: { city: 'wulinxi', to: 'player', flag: 'fire' },
      actions: [
        { do: 'dialogue', place: 'wulinxi', lines: [
          ['narrator', 'All day long, men who swam ashore from the burning ships come in through the reeds, and find their banners again.'],
          ['zhangliao', 'The men have no strength left, my lord. Whoever is waiting for us at Gourd Gorge will be fresh, and we are not.'],
          ['caocao', 'Then we stop here for one night. Light no fires that can be seen from the road, and let the men sleep.'],
        ] },
        { do: 'rally', in: ['wulin', 'wulinxi'], faction: 'player', troops: 0.25 },
        { do: 'toast', text: '<b>Wulin West:</b> men who swam ashore find the banners again. Rest a week here before Gourd Gorge.' },
      ],
    },

    // 14. The three laughs: the road home. Each ambush is spent when its man is driven off.
    {
      id: 'laugh_one', trigger: 'battle_start', when: { city: 'wulinxi', kind: 'siege', player: true, fights: 'caocao', flag: 'fire' },
      actions: [
        LAUGH('wulinxi', 'They say that Zhou Yu and Zhuge Liang are clever. If I were in their place, I would have hidden a few thousand men in these woods.'),
        { do: 'dialogue', place: 'wulinxi', lines: [
          ['narrator', 'He is still laughing when the drums begin to beat. A rider in white comes out of the trees.'],
          ['zhaoyun', 'I am Zhao Yun of Changshan. I have been waiting here a long time for you, Lord Cao.'],
        ] },
      ],
    },
    {
      id: 'laugh_one_spared', trigger: 'battle_start', when: { city: 'wulinxi', kind: 'siege', player: true, fights: 'caocao', flag: 'fire', choice: { arrows: 0 } },
      actions: [{ do: 'dialogue', place: 'wulinxi', lines: [
        ['zhaoyun', 'At Changban you would not let your archers shoot at me. I have not forgotten it, Lord Cao. But I have my orders.'],
      ] }],
    },
    {
      id: 'laugh_one_battle', trigger: 'battle_start', once: false, when: { city: 'wulinxi', kind: 'siege', player: true, flag: 'fire' },
      actions: [{ do: 'battle', def: 'zhaoyun', hunt: true, retreatAt: 0.5, fate: 'fled', time: 'dusk', title: 'The First Laugh', titleZh: '烏林一笑',
        note: '<b>Zhao Yun.</b> His riders are hunting Cao Cao, who may be taken if he loses here. Hurt Zhao Yun badly enough and he gives up the road.' }],
    },
    {
      id: 'laugh_two', trigger: 'battle_start', when: { city: 'hulu', kind: 'siege', player: true, fights: 'caocao', flag: 'fire' },
      actions: [
        { do: 'dialogue', place: 'hulu', lines: [
          ['narrator', 'At Gourd Gorge the rain stops. The men light fires, dry their clothes, and cook horse meat. Cao Cao sits under a tree, and laughs again.'],
          ['caocao', 'If I were Zhuge Liang, I would have put some men here, where tired soldiers sit down to eat. He has not. He is not so clever after all.'],
          ['zhangfei', "Hah! Cao Cao! It's Zhang Fei of Yan! I've been sitting in this gorge since yesterday, and I'm hungry too!"],
        ] },
      ],
    },
    {
      id: 'laugh_two_bridge', trigger: 'battle_start', when: { city: 'hulu', kind: 'siege', player: true, fights: 'caocao', flag: 'fire', choice: { bridge: 0 } },
      actions: [{ do: 'dialogue', place: 'hulu', lines: [
        ['zhangfei', "You stopped at my bridge! There was one of me, and all of you! There's no bridge here to stop at, so come on!"],
      ] }],
    },
    {
      id: 'laugh_two_battle', trigger: 'battle_start', once: false, when: { city: 'hulu', kind: 'siege', player: true, flag: 'fire' },
      actions: [{ do: 'battle', def: 'zhangfei', hunt: true, retreatAt: 0.5, fate: 'fled', time: 'dusk', weather: 'rain', title: 'The Second Laugh', titleZh: '葫蘆口二笑',
        note: '<b>Zhang Fei.</b> He came while the men were eating. Cao Cao may be taken if he loses here. Hurt Zhang Fei badly enough and he gives up the gorge.' }],
    },
    // a man who gives up the road goes back to his lord, not to the next ambush along it
    { id: 'zhaoyun_spent', trigger: 'battle_end', when: { flag: 'fire', loser: 'zhaoyun', winnerSide: 'player' }, actions: [{ do: 'move', officer: 'zhaoyun', city: 'jiangxia' }] },
    { id: 'zhangfei_spent', trigger: 'battle_end', when: { flag: 'fire', loser: 'zhangfei', winnerSide: 'player' }, actions: [{ do: 'move', officer: 'zhangfei', city: 'jiangxia' }] },
    { id: 'guanyu_spent', trigger: 'battle_end', when: { flag: 'fire', loser: 'guanyu', winnerSide: 'player' }, actions: [{ do: 'move', officer: 'guanyu', city: 'jiangxia' }, { do: 'flag', set: 'huarong_open' }] },

    // 15. Huarong. When Cao Cao halts at Gourd Gorge, Guan Yu bars the narrow road beyond it; what he remembers is
    // said before Cao Cao answers him. All four share one condition (HUARONG), so they are taken together, in order.
    {
      id: 'huarong_meets', trigger: 'stand', when: HUARONG,
      actions: [{ do: 'dialogue', place: 'huarong', lines: [
        ['narrator', 'Two roads lead to Jiangling. One is wide. The other is narrow, through Huarong, and smoke rises from it. Cao Cao takes the narrow one.'],
        ['caocao', 'Zhuge Liang has lit fires where he has no men, to drive me to the other road, where his men are. I am not so easily tricked.'],
        ['narrator', 'He laughs for the third time. Then five hundred men with blades step out of the trees. In front of them is Guan Yu, on Red Hare.'],
        ['guanyu', 'Lord Cao. I have been ordered to wait for you here.'],
      ] }],
    },
    {
      id: 'huarong_wine', trigger: 'stand', when: { ...HUARONG, memory: 'wine_warm' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [['guanyu', 'Once you kept a cup of wine warm for me, Lord Cao, while I fought. I have not forgotten it. Today I wish that I could.']] }],
    },
    {
      id: 'huarong_robe', trigger: 'stand', when: { ...HUARONG, memory: 'yunchang_released' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [['guanyu', 'When I left you, you could have sent soldiers after me. You came yourself, and brought me a robe. I still have it.']] }],
    },
    {
      id: 'huarong_road', trigger: 'stand', when: HUARONG,
      actions: [
        { do: 'flag', set: 'huarong_met' },
        { do: 'choice', id: 'huarong', kind: 'decision', place: 'huarong',
          prompt: "Guan Yu bars the narrow road at Huarong. Cao Cao's men can hardly stand. What does Cao Cao do?",
          options: [
            { label: 'Remind him of Xuchang', zh: '情', history: true, counsel: ['chengyu', 'Guan Yu is hard on the strong, and gentle to the weak, my lord. Speak to him of the old days. Nothing else will move him.'],
              effects: [{ flag: 'huarong_debt' }, { remember: 'huarong_debt' }, { annal: 'At Huarong, Guan Yu remembered Cao Cao\'s kindness in Xuchang, and let him pass.' }],
              actions: [
                { do: 'dialogue', place: 'huarong', lines: [
                  ['caocao', 'You were my guest once, General. I fed you, and I honoured you, and when you wished to go, I did not stop you.'],
                  ['guanyu', 'I have repaid you on the battlefield, Lord Cao. I have my orders. I cannot set them aside for an old kindness.'],
                  ['caocao', "You know the old tale of the archer who was sent to kill his teacher's teacher. He broke the points off his arrows, and let him go."],
                  ['narrator', 'Guan Yu looks at the men behind Cao Cao. They are hungry, wounded, and on foot. He turns Red Hare aside, and the road is open.'],
                ] },
                { do: 'owner', city: 'huarong', faction: 'player' },
                { do: 'move', officer: 'guanyu', city: 'jiangxia' },
                { do: 'flag', set: 'huarong_open' },
                { do: 'toast', text: 'Guan Yu has opened the road at Huarong. Jiangling is one march away.' },
              ] },
            { label: 'Fight our way through', zh: '戰', counsel: ['xuchu', "Mmh. A man too hungry to run can still fight, my lord. Let me go first. He'll have to look at me before he looks at you."],
              effects: [{ flag: 'huarong_blood' }, { remember: 'huarong_blood' }, { rep: { dread: 2 } }, { annal: 'At Huarong, Cao Cao would not ask Guan Yu for the road, and broke through it with what was left of his army.' }],
              actions: [{ do: 'toast', text: 'Guan Yu holds Huarong. Take the road by force: march on Huarong.' }] },
          ] },
      ],
    },
    // He remembers the five passes: there is no talking to him.
    {
      id: 'huarong_barred', trigger: 'stand', when: { city: 'hulu', att: 'caocao', flag: 'fire', notFlag: 'huarong_met', serves: { guanyu: 'shu' }, owner: { huarong: 'shu' }, memory: 'passes_barred' },
      actions: [
        { do: 'flag', set: 'huarong_met' },
        { do: 'flag', set: 'huarong_blood' },
        { do: 'flag', set: 'huarong_grudge' },
        { do: 'effects', list: [{ remember: 'huarong_blood' }, { annal: 'At Huarong, Guan Yu remembered the five passes, and would not open the road. Cao Cao broke through it.' }] },
        { do: 'dialogue', place: 'huarong', lines: [
          ['narrator', 'Where the road through Huarong is narrowest, five hundred men with blades step out of the trees. In front is Guan Yu, on Red Hare.'],
          ['caocao', 'General. Do you still remember Xuchang?'],
          ['guanyu', 'I remember five passes, Lord Cao, and at each of them an officer with your orders to stop me. I know what your kindness is worth.'],
        ] },
        { do: 'toast', text: 'Guan Yu remembers the five passes, and will not open the road. Take Huarong by force.' },
      ],
    },
    // If Huarong is already Cao Cao's (the vanguard took it), or Guan Yu is not under Liu Bei's banner, nothing bars
    // the last stretch: it opens the next time Cao Cao halts anywhere after the fire.
    {
      id: 'huarong_clear', trigger: 'stand', when: { att: 'caocao', flag: 'fire', notFlag: 'huarong_open', any: [{ owner: { huarong: 'player' } }, { notServes: { guanyu: 'shu' } }] },
      actions: [{ do: 'flag', set: 'huarong_open' }],
    },
    {
      id: 'huarong_words', trigger: 'battle_start', when: { city: 'huarong', kind: 'siege', player: true, flag: 'huarong_blood' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [
        ['guanyu', 'Stand back, all of you. I will not take the head of a starving man, unless he makes me.'],
      ] }],
    },
    {
      id: 'huarong_battle', trigger: 'battle_start', once: false, when: { city: 'huarong', kind: 'siege', player: true, flag: 'fire', notFlag: 'huarong_grudge' },
      actions: [
        { do: 'losses', officer: 'caocao', hp: 0.85 }, // he has not eaten since the river
        { do: 'battle', def: 'guanyu', hunt: true, retreatAt: 0.5, fate: 'fled', loseFate: 'fled', time: 'dusk', title: 'Huarong Road', titleZh: '華容道',
          note: '<b>Guan Yu.</b> Your men are starving; he will drive them back, not take them. Hurt him badly enough and he gives up the road.' },
      ],
    },
    // He remembers the passes, and fights. At Huarong, however the fight comes, he will not take the head of a starving
    // man: Cao Cao beaten here is driven back, not taken. Remembering the passes, he gives the road up sooner.
    {
      id: 'huarong_battle_grudge', trigger: 'battle_start', once: false, when: { city: 'huarong', kind: 'siege', player: true, flag: 'huarong_grudge' },
      actions: [
        { do: 'losses', officer: 'caocao', hp: 0.85 },
        { do: 'battle', def: 'guanyu', hunt: true, retreatAt: 0.7, fate: 'fled', loseFate: 'fled', time: 'dusk', title: 'Huarong Road Barred', titleZh: '華容道',
          note: '<b>Guan Yu.</b> He remembers the five passes, but will not take starving men. Hurt him and he gives up the road.' },
      ],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_wenpin', trigger: 'week', when: { flag: 'wenpin_here', weekGte: 4, notFlag: 'fire' },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'wenpin'], effects: [{ loyalty: ['wenpin', 8] }, { deed: ['wenpin', 'Came last to Cao Cao, and wept for the land he could not keep'] }], lines: [
          ['narrator', 'It is night. Cao Cao finds Wen Pin on the wall of Xiangyang, looking south, over the land that he used to guard for Liu Biao.'],
          ['caocao', 'You are still keeping watch over Jing, General.'],
          ['wenpin', 'It is a habit, Lord Cao. Liu Biao set me on this wall when I was young, and I never learned how to get down from it.'],
          ['caocao', 'Then do not learn. Stay up here for me. I need one man who can look at the south, and not want any of it for himself.'],
        ] },
      ],
    },
    {
      id: 'night_xuchu', trigger: 'week', when: { flag: 'fire_over', weekGte: 16 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Carried his lord\'s saddle on the road from Red Cliffs'] }], lines: [
          ['narrator', 'It is night, on the road home from the river. There are no tents left. Xu Chu has made Cao Cao a seat out of a saddle.'],
          ['caocao', 'Where is your horse, Xu Chu?'],
          ['xuchu', 'Mmh. I gave it to a man with a hurt leg. I am faster than him on foot.'],
          ['caocao', 'If Guo Jia had lived, I would never have come here. I keep thinking so. Is that weak of me?'],
          ['xuchu', 'Mmh. It is sad, my lord. It is not weak. Eat. Tomorrow we walk again.'],
        ] },
      ],
    },

    // The deadline is near.
    {
      id: 'spring_warning', trigger: 'week', when: { week: 21, flag: 'fire' },
      actions: [{ do: 'toast', text: 'Four weeks to spring. If Cao Cao is not home in Jiangling by the end of week 24, the campaign is lost.' }],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    zhaoyun: {
      style: 'steady',
      duelWin: ['Go home, {foe}. I have a long ride yet.'],
      vs: {
        xiahouen: { duelStart: ['That sword is too good for you, {foe}.'] },
        caocao: { duelStart: ['You held back your archers once, Lord Cao. Today I hold back my spear.'] },
      },
    },
    zhangfei: {
      style: 'fierce',
      idle: ["Come on! I've been waiting all day!", "Big brother told me to hold this place. I'm holding it! Hah!"],
      vs: {
        xuchu: { duelStart: ['Xu Chu! They call you a tiger? Come, let us see who is louder!'] },
      },
    },
    guanyu: {
      style: 'proud',
      start: ['I am Guan Yu, and I hold this road.'],
      duelWin: ['Go back to your lord, {foe}.'],
      vs: {
        caocao: { idle: ['I owe Lord Cao nothing now. Nothing.'], duelStart: ['Lord Cao. Do not make me do this.'] },
        xuchu: { duelStart: ['Xu Chu. Your lord is behind you. Stand aside.'] },
      },
    },
    ganning: {
      style: 'fierce',
      start: ['Do you hear the bells? Gan Ning is here!'],
      duelStart: ['I am Gan Ning, of the silk sails. You will hear my bells in your sleep, {foe}.'],
    },
    huanggai: {
      style: 'fierce',
      idle: ['I took a beating for this night. It was worth it.'],
      duelStart: ['I am Huang Gai. I have served three lords of Wu, {foe}. You will not stop me now.'],
    },
    zhouyu: {
      style: 'proud',
      idle: ['Find me Cao Cao. Nobody else matters.'],
      duelStart: ['I am Zhou Yu of Wu. When I hear a wrong note, I turn my head, {foe}. I am looking at you.'],
    },
    chengpu: {
      start: ['The old men of Wu are not finished yet.'],
      duelStart: ['I am Cheng Pu. I fought beside Sun Jian, {foe}.'],
    },
    zhoutai: {
      duelStart: ['I am Zhou Tai. I have more scars than you have years, {foe}.'],
    },
    lumeng: {
      board: ['Men of Wu! Jump aboard!'],
    },
    caimao: {
      idle: ['This river is ours. It was ours long before Lord Cao came.'],
      duelStart: ['I am Cai Mao, admiral of Jing. This is my water, {foe}.'],
    },
    wenpin: {
      duelStart: ['I am Wen Pin. What I am given to guard, I keep, {foe}.'],
    },
    caochun: {
      start: ['Tiger and Leopard Riders! At the gallop!'],
      duelStart: ['I am Cao Chun. I ride faster than you can run, {foe}.'],
    },
    xiahouen: {
      start: ['Lord Cao\'s second sword is here!'],
    },
    caocao: {
      style: 'proud',
      losing: ['Guo Jia would have seen this coming.'],
      vs: {
        guanyu: { duelStart: ['Yunchang. I had hoped to meet you somewhere else.'] },
        zhaoyun: { duelStart: ['Zhao Yun! I wanted you alive, and I still do.'] },
      },
    },
    xuchu: {
      style: 'fierce',
      idle: ['Mmh. Wet. Cold. Hungry.'],
    },
  },
};
