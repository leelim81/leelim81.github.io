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
const ALL_COURAGE = { at: 0.6, heal: 0.15, atk: 1.2, def: 1.15, secs: 20, zh: '一身是膽', en: 'ALL COURAGE', line: 'The young lord is safe against my chest. The rest is only riding.' };
const TEN_THOUSAND = { at: 0.5, heal: 0.2, atk: 1.35, def: 1.2, secs: 25, zh: '萬人敵', en: 'A MATCH FOR TEN THOUSAND', line: 'I am Zhang Yide of Yan! Who will come and fight me to the death?' };
const NOT_DONE = { at: 0.4, heal: 0.3, atk: 1.2, def: 1.4, secs: 30, zh: '天命未絕', en: 'HEAVEN IS NOT DONE WITH ME', line: 'Heaven did not bring me this far to drown me in a river. To the shore!' };
// The fire's numbers: the share of their men the officers at Wulin keep when the ships burn.
const FIRE_KEEP = { chained: 0.5, loose: 0.7, refused: 0.15 }; // refused: the ruse turned away, a lighter fire

// The night of the fire: week 15, once Huang Gai's letter has been answered.
const FIRE_NIGHT = { weekGte: 15, flag: 'ruse_over', notFlag: 'fire' };

// Huarong: the scene plays when Gourd Gorge falls and Guan Yu still holds the narrow road beyond it.
const HUARONG = { city: 'hulu', att: 'caocao', flag: 'fire', notFlag: 'huarong_met', serves: { guanyu: 'shu' }, owner: { huarong: 'shu' }, notMemory: 'passes_barred' };

// Before each ambush on the road home, Cao Cao laughs (the novel's three laughs).
const LAUGH = (where, line) => ({ do: 'dialogue', place: where, lines: [
  ['narrator', 'On the road home the army stops to breathe. Cao Cao looks at the woods on either side, and laughs.'],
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
  relations: [['shu', 'wu', 'allied']],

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
    letters_burned: { line: ['xunyou', 'Half the officers on this march wrote to Yuan Shao once, my lord. They have followed you a thousand li since you burned the letters.'] },
    letters_read: { line: ['xunyou', 'Some of the men on this march wrote to Yuan Shao once, my lord. They have served you very carefully since.'] },
    zhangliao_spared: { line: ['zhangliao', 'At Hulao you spared me when nobody would have blamed you for the other thing, my lord. I am still repaying it.'] },
  },

  officers: [
    { id: 'guojia', faction: null, status: 'reserve', city: 'xiangyang', lv: 6 }, // (speaks in the prologue only)
    // Xiangyang: the army that took Jing without a battle
    { id: 'caocao', faction: 'wei', city: 'xiangyang', lv: 19, items: ['yitian'] },
    { id: 'xiahoudun', faction: 'wei', city: 'xiangyang', lv: 19, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'My eye was a gift from my parents, and I took it back!' },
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
    { id: 'xiahouen', faction: 'wei', city: 'xiangyang', lv: 13, items: ['qinggang'], name: 'Xiahou En', zh: '夏侯恩', war: 64, lead: 52, int: 30, troops: ['cavalry', 'sword'], special: { name: 'Qinggang Edge', zh: '青釭', kind: 'pierce', power: 0.9 }, look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'plume', hair: '#1a1410', beard: 'none', weapon: 'sword', mount: 'horse', horse: '#d8c8a8', cape: true }, quote: 'Lord Cao gave me his second sword. I mean to show the south what it cuts.' },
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
    { id: 'mizhu', faction: 'shu', city: 'jiangxia', lv: 14, hold: true, elusive: true, name: 'Mi Zhu', zh: '糜竺', war: 32, lead: 60, int: 74, troops: ['shield', 'archer'], special: { name: "Merchant's Fortune", zh: '富商義財', kind: 'rally', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', ...SHU, helm: 'scholar', hair: '#2a2018', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'My fortune is yours, my lord.' },
    // at Jiangxia with the boats: Guan Yu and Zhuge Liang
    { id: 'guanyu', faction: 'shu', city: 'jiangxia', lv: 22, hold: true, elusive: true, items: ['greendragon'] },
    { id: 'zhugeliang', faction: 'shu', city: 'jiangxia', lv: 20, hold: true, elusive: true },

    // Wu: Zhou Yu's fleet at Red Cliffs, Sun Quan and Lu Su behind it
    { id: 'zhouyu', faction: 'wu', city: 'chibi', lv: 21, elusive: true },
    { id: 'huanggai', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'ganning', faction: 'wu', city: 'chibi', lv: 20, elusive: true },
    { id: 'chengpu', faction: 'wu', city: 'chibi', lv: 18, elusive: true, name: 'Cheng Pu', zh: '程普', war: 78, lead: 80, int: 66, troops: ['spear', 'cavalry'], special: { name: 'Iron-Spined Lance', zh: '鐵脊蛇矛', kind: 'pierce', power: 1.0 }, look: { body: 'old', skin: '#d9a77f', ...WU, helm: 'horned', hair: '#a8a8a0', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'I rode with Sun Jian. I have outlived better men than Cao Cao\'s.' },
    { id: 'zhoutai', faction: 'wu', city: 'chibi', lv: 18, elusive: true },
    { id: 'lumeng', faction: 'wu', city: 'chibi', lv: 17, elusive: true },
    { id: 'sunquan', faction: 'wu', city: 'sanjiang', lv: 18, hold: true, elusive: true },
    { id: 'lusu', faction: 'wu', city: 'sanjiang', lv: 16, hold: true, elusive: true, name: 'Lu Su', zh: '魯肅', war: 42, lead: 76, int: 88, troops: ['archer', 'shield'], special: { name: 'Alliance on the River', zh: '聯劉抗曹', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'scholar', hair: '#1a1410', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Others may kneel to Cao Cao and keep their posts. My lord cannot.' },

    // Zhou Yu's man in Cao Cao's camp, with advice about chains (event `chains`)
    { id: 'pangtong', faction: null, status: 'hidden', city: 'wulin', lv: 18 },
  ],

  // Cao Cao wears the Yitian Sword; Xiahou En carries its twin, the Qinggang, until Changban.
  items: ['yitian', 'qinggang', 'greendragon'],
  treasury: [],

  // Hard: the ambushes on the road home are where the chapter is won or lost; a stronger enemy makes them a coin flip
  // for a player who only taps Musou (measured: see HANDOFF).
  difficulty: { hard: { enemyPower: 1.6 } }, // (December 23: 1.3 was won 39 times in 40; 1.6 gives about three in four)
  objectives: {
    text: 'Catch Liu Bei, take the fleet down the river to Wulin, and when the fire comes, bring Cao Cao home to Jiangling before the end of week 24.',
    win: [
      { type: 'reach', officer: 'caocao', city: 'jiangling', flag: 'fire', text: 'After the fire, bring Cao Cao home to Jiangling' },
    ],
    lose: [
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken on the road from the river. The north is left to his sons, and to whoever is quickest.' },
      { type: 'lose_city', city: 'xiangyang', text: 'Xiangyang has fallen behind the army. Jing turns its coat again, and the road north is closed.' },
      { type: 'deadline', week: 24, text: 'Spring comes, and Cao Cao has not come home. In the north, men begin to say that he never will.' },
    ],
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { choice: { huarong: 0 } }, text: 'Cao Cao comes home to Jiangling with twenty-seven riders. Guan Yu opened the road for him at Huarong, and the debt between them is paid. At the feast he weeps aloud: if Guo Jia had lived, none of this would have happened.' },
      { when: { flag: 'huarong_blood' }, text: 'Cao Cao comes home to Jiangling with what is left of the army. Guan Yu would not open the road, and it was cut open. At the feast he weeps aloud: if Guo Jia had lived, none of this would have happened.' },
      'Cao Cao comes home to Jiangling with what is left of the army. The fleet is ash on the Yangzi. At the feast he weeps aloud: if Guo Jia had lived, none of this would have happened.',
    ],
    defeat: 'The fire takes the fleet and then the man. The south stays the south, and the north breaks into the pieces Cao Cao spent twenty years putting together.',
    teaser: 'Three years on, the west rises. Ma Teng is dead in the capital, and his son comes east with the riders of Xiliang to avenge him. Listen to the next chapter: Tong Pass.',
  },

  events: [
    // 1. Opening: Jing surrenders, Liu Bei runs, and Guo Jia's seat is empty.
    // The winter before (novel chapter 33): Guo Jia's last letter.
    {
      id: 'letter_guojia', trigger: 'start',
      actions: [
        { do: 'narrate', scene: 'snow', lines: [
          '207. Ye has fallen, and the sons of Yuan Shao have run beyond the Great Wall. Cao Cao goes after them.',
          'For two hundred li there is no water. The army digs thirty yards down for it, and eats several thousand of its horses.',
        ] },
        { do: 'dialogue', scene: 'snow', where: { zh: '柳城', en: 'Liucheng, beyond the Wall' }, lines: [
          ['guojia', 'Speed, my lord. Leave the baggage. ...Leave me. I am only baggage that talks.', { mood: 'wry' }],
          ['caocao', 'I brought you to this place, for a pair of boys who are not worth your boots. You cannot even keep the water down.', { mood: 'grief' }],
          ['guojia', 'I have had eleven years of good wine in your house. Nobody told me that it would go on for ever.'],
          ['narrator', 'He dies at thirty-seven. He leaves a letter, and it is quite short: go home, do not touch Liaodong, and wait.'],
          ['xiahoudun', 'The Yuans have got to Liaodong, my lord! They will join hands! We ought to march tonight!', { mood: 'angry' }],
          ['caocao', 'Two men who are afraid of me will join hands. Take the fear away, and they will look at each other. Sit down, Yuanrang.'],
          ['narrator', 'On the ninth day a box comes from Liaodong. There are two heads in it, and a polite note.'],
          ['caocao', 'You did not have to be right about this one as well, Fengxiao.', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '208, autumn. Liu Biao of Jing is dead, and his son Liu Cong has sent Cao Cao the seals of the province without a battle.',
          'Liu Bei, who held Fan for Liu Biao, has run south. A hundred thousand people of Jing walk with him, and his column moves ten li a day.',
          'Last winter, on the march home from the far north, Guo Jia died. He was thirty-seven.',
        ] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'Xiangyang. At the council there is an empty seat at Cao Cao\'s right hand. Nobody has been told to leave it empty.'],
          ['caocao', 'Fengxiao would have known what Liu Bei means to do before Liu Bei did. Well. We must manage without him.'],
          ['jiaxu', 'Liu Bei is going for Jiangling, my lord. The grain and arms of the whole province are kept there.'],
          ['caocao', 'Then he will not have them. Cao Chun, take five thousand riders. We go a day and a night without stopping.'],
          ['caochun', 'The Tiger and Leopard Riders will be at Changban before he knows we have left, my lord.'],
        ] },
        { do: 'objective', text: 'Liu Bei\'s column is crawling toward Jiangling. Catch it at Changban.' },
        { do: 'toast', text: '<b>New: the river.</b> Jiangling and the fleet at Wulin are the way south. Men who are not used to boats fall sick on the water.' },
      ],
    },
    // ...and what he saw under the table at the plum arbour (chapter 5)
    {
      id: 'plum_again', trigger: 'start', when: { memory: 'plum_seen' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['caocao', 'He dropped his chopsticks in front of me once, and blamed the thunder. I let him. I have been paying for that wine for nine years.', { mood: 'wry' }],
      ] }],
    },
    // Dian Wei, if chapter 3 remembers him: he has kept the tent door for eleven years now.
    {
      id: 'dianwei_rides', trigger: 'start', when: { memory: 'dianwei_lives' },
      actions: [
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'xiangyang', troops: 0.85 },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['dianwei', 'A river, my lord? I cannot swim. I will stand in the middle of the boat, and nobody will get past me there either.'],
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
          ['narrator', 'Of all the officers of Jing, Wen Pin comes last to Xiangyang. He is weeping when he kneels.'],
          ['caocao', 'General, why are you so late?'],
          ['wenpin', 'I could not keep my lord\'s land whole, Lord Cao. I was ashamed to come early. I am ashamed to come at all.'],
          ['caocao', 'You are a loyal man. Come and be loyal to me. I will see that it is worth your while.'],
        ] },
        { do: 'toast', text: '<b>Wen Pin</b> has joined you at Xiangyang.' },
      ],
    },
    // If chapter 4 remembers Cao Cao owning the wrong done to Lü Boshe, Jing has heard of it (taken with the scene above).
    {
      id: 'wenpin_boshe', trigger: 'week', when: { weekGte: 2, notFlag: 'wenpin_here', memory: 'boshe_regret' },
      actions: [{ do: 'dialogue', place: 'xiangyang', lines: [
        ['wenpin', 'They say that at White Gate you owned a wrong before your whole army, my lord. It is why I came at all, even last.'],
      ] }],
    },

    // 3. Changban: the column is caught. Zhao Yun goes back into the army for Liu Bei's son.
    {
      id: 'changban_words', trigger: 'battle_start', when: { city: 'changban', kind: 'siege', player: true, notFlag: 'changban_over' },
      actions: [
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'The riders find the column at Changban at dawn: carts, old men, children, and Liu Bei\'s few thousand soldiers among them.'],
          ['narrator', 'The column breaks. In the rout Liu Bei loses his wives and his infant son. One of his officers turns his horse round to look for them.'],
          ['zhaoyun', 'I am Zhao Zilong of Changshan. Stand aside. I have come back for my lord\'s son, and I will go out again with him.'],
        ] },
      ],
    },
    {
      id: 'changban_battle', trigger: 'battle_start', once: false, when: { city: 'changban', kind: 'siege', player: true, notFlag: 'changban_over' },
      actions: [
        { do: 'battle', def: 'zhaoyun', boss: ALL_COURAGE, retreatAt: 0.35, fate: 'fled', loseFate: 'fled', title: 'Seven In, Seven Out', titleZh: '七進七出', music: 'duel',
          note: '<b>Zhao Yun.</b> A child bound to his chest. Hurt, he finds his courage again. He cannot be taken: wear him down until he breaks out.' },
      ],
    },
    {
      id: 'changban_won', trigger: 'battle_end', when: { city: 'changban', loser: 'zhaoyun', winnerSide: 'player', notFlag: 'changban_over' },
      actions: [
        { do: 'flag', set: 'changban_over' },
        { do: 'owner', city: 'changban', faction: 'player' }, // the rest of the column gets away to Jiangxia
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'From a hill Cao Cao watches one rider in white go into his army and come out again, seven times, with a child at his breast.'],
          ['caocao', 'Who is that?'],
          ['caohong', 'Zhao Yun of Changshan, my lord. He has cut down fifty of our officers since sunrise. The archers ask for the word.'],
        ] },
        { do: 'choice', id: 'arrows', kind: 'decision', place: 'changban',
          prompt: 'Zhao Yun is breaking out of the army with Liu Bei\'s son. Do the archers loose?',
          options: [
            { label: 'No arrows. Take him alive', zh: '活', history: true, counsel: ['caohong', 'A man like that should be taken alive, my lord. Give the word along the line: no arrows, no crossbows.'],
              effects: [{ flag: 'zilong_spared' }, { rep: { virtue: 3 } },
                { annal: 'At Changban, Cao Cao forbade his archers to shoot at Zhao Yun, wanting him alive. Zhao Yun carried Liu Bei\'s son out of the army.' }] },
            { label: 'Loose', zh: '射', counsel: ['xiahoudun', 'Nobody has been able to catch him, my lord. An arrow does not need to catch anyone.'],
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
          ['narrator', 'Xiahou En met Zhao Yun in the rout and rode at him with the Qinggang Sword. Zhao Yun took him with one thrust, and the sword with him.'],
          ['caocao', 'I gave him that sword because he was brave. I should have given him a man to tell him when not to be.'],
        ] },
        { do: 'toast', text: 'Xiahou En has fallen. <b>The Qinggang Sword</b> is Zhao Yun\'s now.' },
      ],
    },
    {
      id: 'changban_lost', trigger: 'battle_end', when: { city: 'changban', winner: 'zhaoyun', notFlag: 'changban_over' },
      actions: [
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'The column closes round its carts, and the rider in white holds the road until the people are past.'],
          ['caocao', 'A hundred thousand people walk ten li a day. We will be back before they have gone twenty.'],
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
          ['narrator', 'Liu Bei\'s column reaches the Han river, and Guan Yu is waiting there with boats. The people of Jing go down to Jiangxia with them.'],
        ] },
      ],
    },

    // 4. The bridge: Zhang Fei alone on Changban bridge, the week after the rout.
    {
      id: 'bridge', trigger: 'week', when: { flag: 'changban_over', notFlag: 'bridge_over', serves: { zhangfei: 'shu' } },
      actions: [
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'East of Changban there is a bridge. Zhang Fei sits his horse on it with twenty riders. In the woods behind him, dust rises.'],
          ['zhangfei', 'I am Zhang Yide of Yan! Who will come and fight me to the death?'],
          ['narrator', 'Xiahou Jie, at Cao Cao\'s side, falls from his horse at the roar and does not get up again.'],
          ['caocao', 'Guan Yu told me once that his brother could take a head from the middle of a million men. Is that dust or an army?'],
        ] },
        { do: 'choice', id: 'bridge', kind: 'decision', place: 'changban',
          prompt: 'Zhang Fei holds Changban bridge with twenty riders, and dust rises in the woods behind him. What does Cao Cao do?',
          options: [
            { label: 'Halt. It smells of a trap', zh: '止', history: true, counsel: ['chengyu', 'One man on a bridge, my lord, and woods behind him. That is Zhuge Liang\'s kind of country. Halt and send scouts.'],
              effects: [{ flag: 'bridge_halted' }, { annal: 'At Changban bridge, Zhang Fei held back Cao Cao\'s army alone with a roar, and broke the bridge behind him.' }],
              actions: [{ do: 'dialogue', place: 'changban', lines: [
                ['narrator', 'The army turns back. Next morning the scouts find the bridge pulled down. The dust was branches tied to horses\' tails.'],
                ['caocao', 'He broke the bridge. A man with an army behind him does not break his own bridge. Remember this day, all of you.'],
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
        ['zhangfei', 'Hah! Only one of you? Big brother will be disappointed. He told me to expect the whole army.'],
      ] }],
    },
    {
      id: 'bridge_battle', trigger: 'battle_start', once: false, when: { def: 'zhangfei', flag: 'bridge_fight' },
      actions: [{ do: 'battle', boss: TEN_THOUSAND, fate: 'fled', loseFate: 'fled', place: 'river', title: 'Changban Bridge', titleZh: '長坂橋', music: 'duel',
        note: '<b>Zhang Fei.</b> Twenty riders and a roar. Half beaten, he roars again: hold your ground.' }],
    },
    {
      id: 'bridge_won', trigger: 'battle_end', when: { loser: 'zhangfei', winnerSide: 'player', flag: 'bridge_fight' },
      actions: [
        { do: 'supply', gold: 60, food: 60 },
        { do: 'dialogue', place: 'changban', lines: [
          ['narrator', 'Zhang Fei is driven off the bridge, and over the river the riders find what is left of Liu Bei\'s baggage.'],
          ['xuchu', 'Mmh. He was heavier than he looked. I was heavier.'],
        ] },
        { do: 'toast', text: 'The bridge is yours, and Liu Bei\'s baggage: 60 gold and 60 food.' },
      ],
    },
    {
      id: 'bridge_lost', trigger: 'battle_end', when: { winner: 'zhangfei', flag: 'bridge_fight' },
      actions: [{ do: 'dialogue', place: 'changban', lines: [
        ['narrator', 'Twenty riders hold the bridge until the column is over it, and then they pull it down behind them.'],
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
          ['narrator', 'Jiangling opens its gates. Its stores are the greatest in the south: grain, arms, and the timber of a hundred warships.'],
          ['narrator', 'Liu Bei is at Jiangxia on the river with Liu Biao\'s eldest son. Across the river, Sun Quan has not yet decided.'],
          ['caocao', 'Write to Sun Quan. Say that I am coming down the river with eight hundred thousand men, and would like to hunt with him in Wu.'],
          ['jiaxu', 'My lord, you have Jing. Rest the army here a season, feed the people, and Wu will come and kneel without a battle.'],
        ] },
        { do: 'choice', id: 'rest', kind: 'decision', place: 'jiangling',
          prompt: 'Jia Xu counsels a season of rest in Jiangling. Does the army rest, or go down the river now?',
          options: [
            { label: 'Down the river now', zh: '進', history: true, counsel: ['caocao', 'Sun Quan is nineteen and his officers are arguing. If we wait, they stop arguing.'],
              effects: [{ flag: 'pressed_on' }, { rep: { dread: 2 } }, { annal: 'At Jiangling, Cao Cao did not rest the army, and took the fleet down the Yangzi at once.' }] },
            { label: 'Rest in Jiangling', zh: '休', counsel: ['jiaxu', 'Men from the north need a season to learn the water, my lord. Let them learn it in harbour, not on the river.'],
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
          ['narrator', 'At Wulin the northern men lie on the decks and cannot keep their food down. Some of them die of it.'],
          ['caimao', 'They are horsemen, Lord Cao. The river is not a road. It moves under them, and their bellies know it.'],
        ] },
        { do: 'toast', text: '<b>The sickness:</b> officers at Wulin lose men every week while they are on the water.' },
      ],
    },

    // 6. The first clash (week 6): Gan Ning's boats come over the river at Wulin.
    {
      id: 'first_clash', trigger: 'week', when: { weekGte: 6, flag: 'on_river', notFlag: 'clash_over', serves: { caimao: 'wei', ganning: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'Before dawn, a hundred light boats come over the river with bells at their sterns. Gan Ning stands in the first one.'],
          ['ganning', 'Hear the bells? Gan Xingba is here. Wake up, men of the north. Your boats are on fire.'],
          ['caimao', 'Every ship, cast off! Archers to the rails!'],
          ['caimao', 'On the river, my lord, men fight only where the hulls touch. Close with them and lash on, or their boats will dance round us.'],
          ['caocao', 'Then we close with them. Tell the horsemen they fight on foot today.'],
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
        ['narrator', 'The raiders go back over the river with the sun coming up behind them. Three of the northern ships are burning.'],
        ['caocao', 'Three ships. They have more boats and fewer men, and they know the water. We will learn it.'],
      ] }],
    },
    {
      id: 'clash_lost', trigger: 'battle_end', when: { att: 'ganning', def: 'caimao', flag: 'clash_fight', winner: 'ganning' },
      actions: [
        { do: 'losses', in: 'wulin', faction: 'player', troops: 0.95 },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'The raiders burn a dozen ships at their moorings and are gone before the fleet can turn.'],
          ['caocao', 'Cai Mao. You told me the men of Jing knew the water. Did they know it this morning?'],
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
          'Jiang Gan had studied with Zhou Yu. He crossed the river to talk him over, and came back with a letter stolen from his tent.',
          'It was from Cai Mao and Zhang Yun, Cao Cao\'s admirals, promising Zhou Yu their heads. Before the night was out, they had lost them.',
          'Only when the heads were brought to him did Cao Cao see whose hand had written the letter.',
        ] },
        { do: 'status', officer: 'caimao', status: 'dead' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['wenpin', 'My lord, they were men of Jing. They knew the river. Now nobody in this camp knows it.'],
        ] },
        { do: 'choice', id: 'admirals', kind: 'reaction', place: 'wulin',
          prompt: 'Cai Mao and Zhang Yun are dead for a letter Zhou Yu wrote. What does Cao Cao say to the fleet?',
          options: [
            { label: 'Name new admirals', zh: '默', history: true, counsel: ['yujin', 'Name Mao Jie and me to the fleet, my lord, and say nothing more. An army must not see its lord unsure.'],
              effects: [{ flag: 'caimao_silent' }, { remember: 'caimao_silent' }, { rep: { dread: 2 } }, { loyalty: ['yujin', 5] },
                { annal: 'Cao Cao put Cai Mao and Zhang Yun to death on a forged letter, saw the trick too late, and named new admirals without a word.' }] },
            { label: 'Own the mistake', zh: '認', counsel: ['wenpin', 'Tell the men of Jing that you were deceived, my lord. They will forgive a lord who was tricked, and not one who pretends.'],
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
          ['jianggan', 'My lord, I could go back over the river. Zhou Yu still thinks of me as a friend.'],
          ['caocao', 'He does. That is what worries me. Stay on this side, Jiang Gan, and keep your friends there.'],
        ] },
      ],
    },

    // 8. Pang Tong's chains (week 9 or later).
    {
      id: 'chains', trigger: 'week', when: { weekGte: 9, flag: 'letter_over', notFlag: 'chains_over' },
      actions: [
        { do: 'flag', set: 'chains_over' },
        { do: 'dialogue', place: 'wulin', lines: [
          ['narrator', 'A man with an ugly face and a good name comes to the camp: Pang Tong, the Young Phoenix, a guest from the south.'],
          ['pangtong', 'Judge my plans, Lord Cao, not my face. Your men are sick because the ships move. Chain them, thirty or fifty to a row, and lay boards over.'],
          ['pangtong', 'Then a horse can be ridden from one end of the fleet to the other, and your northern men will walk the river as if it were land.'],
          ['chengyu', 'And if they use fire, my lord? Ships that are chained together cannot scatter.'],
        ] },
        { do: 'choice', id: 'chains', kind: 'decision', place: 'wulin',
          prompt: 'Pang Tong would chain the fleet into one great raft. Cheng Yu fears fire. What does Cao Cao do?',
          options: [
            { label: 'Chain the fleet', zh: '連', history: true, counsel: ['pangtong', 'Chain them, Lord Cao. The sickness stops tomorrow, and a fleet that cannot be rocked cannot be boarded.'],
              effects: [{ flag: 'chained' }, { remember: 'chained' }, { annal: 'At Wulin, Cao Cao chained his fleet together on the advice of Pang Tong, and the sickness stopped.' }],
              actions: [{ do: 'dialogue', place: 'wulin', lines: [
                ['caocao', 'Fire needs a wind, Zhongde. In winter the wind is from the northwest. If they light a fire, they will burn their own ships.'],
              ] }, { do: 'toast', text: 'The fleet is chained: <b>the sickness stops</b>. If fire comes, it will spread.' }] },
            { label: 'Keep the ships free', zh: '散', counsel: ['chengyu', 'Leave the ships free, my lord. Sick men get better. A burning fleet that cannot scatter does not.'],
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
          ['narrator', 'A night of fog so thick that a man cannot see his own hand. Out on the river, drums and shouting, close to the moorings.'],
          ['yujin', 'Boats, my lord. Twenty or more. They are beating drums as if they mean to land.'],
        ] },
        { do: 'choice', id: 'fog', kind: 'decision', place: 'wulin',
          prompt: 'Boats are beating drums in the fog by the moorings. What does Cao Cao order?',
          options: [
            { label: 'Loose into the fog', zh: '射', history: true, counsel: ['chengyu', 'Do not go out in the fog, my lord. Loose from the decks. Whatever is out there will learn to keep away.'],
              effects: [{ flag: 'fog_loosed' }, { annal: 'In the fog Cao Cao\'s archers loosed a hundred thousand arrows into straw boats, and the boats took them away to Zhou Yu.' }],
              actions: [{ do: 'supply', gold: -40 },
                { do: 'dialogue', place: 'wulin', lines: [
                  ['narrator', 'At dawn the boats turn for home. They are made of straw, and they bristle with arrows. Their crews shout thanks across the water.'],
                ] }, { do: 'toast', text: 'A hundred thousand arrows went to Wu: 40 gold.' }] },
            { label: 'Keep the gates shut', zh: '守', counsel: ['xunyou', 'Arrows cost money, my lord, and fog costs nothing. Keep the gates shut, and let the drums tire themselves out.'],
              effects: [{ flag: 'fog_held' }, { loyalty: ['xunyou', 5] }, { annal: 'In the fog Cao Cao kept his archers on their bows, and the drums went home with nothing.' }],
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
          ['narrator', 'A clear night in winter. The moon is up over the river, and the whole fleet is lit. Cao Cao stands at the prow with a cup and a spear.'],
          ['caocao', 'Facing wine, we sing. How long is a man\'s life? Like the morning dew. The days gone by are many.'],
          ['caocao', 'The moon is bright, the stars are few. The crows fly south, three times round the tree, and find no branch to rest on.'],
          ['chengyu', 'The crows, my lord. Some of the officers say it is a sad song for the night before a battle.'],
          ['caocao', 'It is a song about the men who have not yet come to me, Zhongde. The mountain does not refuse height. The sea does not refuse depth.'],
          ['narrator', 'Along the chained decks and the free ones, ten thousand men take up the last lines and sing them back.'],
        ] },
      ],
    },

    // 12. The bitter ruse (week 13 or later): Huang Gai's letter.
    {
      id: 'bitter_ruse', trigger: 'week', when: { weekGte: 13, flag: 'fog_over', notFlag: 'ruse_over' },
      actions: [
        { do: 'flag', set: 'ruse_over' },
        { do: 'narrate', lines: [
          'In Zhou Yu\'s camp, Huang Gai spoke at council of surrender. Zhou Yu had him beaten before the army until he could not stand.',
          'Three days later a letter reached Wulin in Huang Gai\'s hand: he would bring his ships over to Cao Cao, with their grain and arms.',
        ] },
        { do: 'dialogue', place: 'wulin', lines: [
          ['xunyou', 'Our men in Zhou Yu\'s camp both write that he was carried from the beating, my lord. Generals are not beaten like that for show.'],
          ['chengyu', 'A surrender that comes at night, by water, from the man who hates us most. Turn his boats away, my lord.'],
        ] },
        { do: 'choice', id: 'ruse', kind: 'decision', place: 'wulin',
          prompt: 'Huang Gai offers to come over with his ships. Does Cao Cao take him at his word?',
          options: [
            { label: 'Trust the letter', zh: '信', history: true, counsel: ['xunyou', 'An old general beaten in front of the army has every reason to leave it. Let his ships come in, my lord.'],
              effects: [{ flag: 'ruse_trusted' }, { annal: 'Cao Cao believed Huang Gai\'s letter, and waited for his ships.' }],
              actions: [{ do: 'dialogue', place: 'wulin', lines: [
                ['caocao', 'Tell him to come when he can, and to fly a green dragon flag, so the fleet knows him.'],
              ] }] },
            { label: 'Turn his boats away', zh: '拒', counsel: ['chengyu', 'Write that we welcome him, my lord, and post archers at every mooring. Any boat that comes at night is fired on.'],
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
          'On the south bank, at an altar of seven stars, Zhuge Liang let down his hair and called on the wind. In the middle of winter, it came.',
          'On the flagship the banners stopped pointing south, hung still, and then turned, all at once, to point at Wulin.',
        ] },
        { do: 'dialogue', place: 'wulin', lines: [
          ['chengyu', 'My lord, the wind! It is from the southeast!'],
          ['caocao', 'At the solstice the warmth comes back for a day. It is nothing strange.'],
        ] },
      ],
    },
    {
      id: 'fire_trusted', trigger: 'week', when: { ...FIRE_NIGHT, choice: { ruse: 0 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'Twenty boats come over the river flying a green dragon flag. They ride high in the water, too high for boats carrying grain.'],
        ['chengyu', 'They are too light, my lord! Turn them away!'],
        ['huanggai', 'Huang Gongfu of Wu brings Lord Cao a gift. Light them!'],
        ['narrator', 'The boats are full of dry reeds soaked in oil. They go into the fleet burning, with the wind behind them.'],
      ] }],
    },
    {
      id: 'fire_refused', trigger: 'week', when: { ...FIRE_NIGHT, choice: { ruse: 1 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['narrator', 'The archers at the moorings drive off twenty boats that fly a green dragon flag. Behind them comes all of Wu, and fire arrows on the wind.'],
        ['zhouyu', 'He would not take the gift. Then we bring it ourselves. Every ship, forward! Fire at will!'],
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
        { do: 'objective', text: 'The fleet is burning. Get Cao Cao off the decks, then home to Jiangling by the road through Huarong.' },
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
          ['narrator', 'The fire runs along the north bank until it reaches the camps. The river is red from Red Cliffs to Wulin, and the sky above it.'],
          ['zhangliao', 'My lord, the river is lost, and the camp with it. The road west through Huarong is the only way to Jiangling.'],
          ['caocao', 'Then we go west. Whoever can walk, walk. Whoever can ride, keep close to me.'],
        ] },

        { do: 'objective', text: 'Bring Cao Cao home to Jiangling by the road through Wulin West, Gourd Gorge and Huarong. The river road has burned.' },
        { do: 'toast', text: 'The road home is open, and the river road is gone. <b>Wulin burns:</b> every week there costs men, and Zhou Yu will cross in four weeks.' },
      ],
    },
    // what the chains did on the night of the fire (said after fire_out, in the same round)
    {
      id: 'fire_out_chained', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { chains: 0 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['chengyu', 'The chains, my lord. When the first ship burned, the next could not pull away from it, nor the one after.'],
        ['caocao', 'Pang Tong gave me a steady deck, Zhongde, and Zhou Yu lit it. I will remember both of them.'],
      ] }],
    },
    {
      id: 'fire_out_loose', trigger: 'battle_end', when: { att: 'huanggai', def: 'caocao', flag: 'fire_fight', choice: { chains: 1 } },
      actions: [{ do: 'dialogue', place: 'wulin', lines: [
        ['chengyu', 'The free ships scattered when the fire came, my lord. Half the fleet is ash. The other half is on the north bank, and so are the men in it.'],
        ['caocao', 'Then you were right about the chains, and I was right to listen. Write that down somewhere, Zhongde. It will not happen often.'],
      ] }],
    },
    // Four weeks after the fire Zhou Yu brings the fleet over: whoever is still at Wulin has to fight him there.
    {
      id: 'zhouyu_crosses', trigger: 'week', when: { since: { fire: 4 } },
      actions: [
        { do: 'ai', faction: 'wu', aggression: 0.75, graceWeeks: 0 },
        { do: 'dialogue', place: 'chibi', lines: [
          ['narrator', 'The ashes on the north bank are cold. Zhou Yu brings the fleet across to finish what the fire began.'],
          ['zhouyu', 'Whatever is left at Wulin, take it. Lord Cao went west, and Liu Bei is waiting for him there.'],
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
          ['narrator', 'All day, men who swam ashore from the burning ships come in through the reeds, and find the banners again.'],
          ['zhangliao', 'My lord, the men have nothing left in them. Whoever waits at Gourd Gorge will be fresh, and we are not.'],
          ['caocao', 'Then we stop here one night. Light no fires on the road side, and let the men sleep.'],
        ] },
        { do: 'rally', in: ['wulin', 'wulinxi'], faction: 'player', troops: 0.25 },
        { do: 'toast', text: '<b>Wulin West:</b> men who swam ashore find the banners again. Rest a week here before Gourd Gorge.' },
      ],
    },

    // 14. The three laughs: the road home. Each ambush is spent when its man is driven off.
    {
      id: 'laugh_one', trigger: 'battle_start', when: { city: 'wulinxi', kind: 'siege', player: true, fights: 'caocao', flag: 'fire' },
      actions: [
        LAUGH('wulinxi', 'Zhou Yu and Zhuge Liang are clever, they say. If I had been them, I would have put a few thousand men in these woods.'),
        { do: 'dialogue', place: 'wulinxi', lines: [
          ['narrator', 'Before the laugh has finished, drums. A rider in white comes out of the trees.'],
          ['zhaoyun', 'Zhao Zilong of Changshan. I have waited here a long time, Lord Cao.'],
        ] },
      ],
    },
    {
      id: 'laugh_one_spared', trigger: 'battle_start', when: { city: 'wulinxi', kind: 'siege', player: true, fights: 'caocao', flag: 'fire', choice: { arrows: 0 } },
      actions: [{ do: 'dialogue', place: 'wulinxi', lines: [
        ['zhaoyun', 'At Changban you would not let them shoot. I have not forgotten. It does not change my orders.'],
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
          ['narrator', 'At Gourd Gorge the rain stops. The men light fires to dry their clothes and cook horse meat. Cao Cao sits under a tree, and laughs again.'],
          ['caocao', 'If I were Zhuge Liang, I would have put a few men here, where tired soldiers sit down to eat. He has not. He is not so clever.'],
          ['zhangfei', 'Hah! Cao Cao! Zhang Yide of Yan has been sitting in this gorge since yesterday, and he is hungry too!'],
        ] },
      ],
    },
    {
      id: 'laugh_two_bridge', trigger: 'battle_start', when: { city: 'hulu', kind: 'siege', player: true, fights: 'caocao', flag: 'fire', choice: { bridge: 0 } },
      actions: [{ do: 'dialogue', place: 'hulu', lines: [
        ['zhangfei', 'You stopped at my bridge! Big brother laughed for a week! There is no bridge here, so you will have to fight.'],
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
        ['narrator', 'Two roads lead to Jiangling: the wide one, and the narrow one through Huarong, where smoke is rising. Cao Cao takes the narrow one.'],
        ['caocao', 'Zhuge Liang lights smoke where there is no one, so that I will take the other road. I see it.'],
        ['narrator', 'He laughs a third time. At the narrow place five hundred blades come out of the trees, and Guan Yu rides in front of them on Red Hare.'],
        ['guanyu', 'Lord Cao. I have been ordered to wait for you here.'],
      ] }],
    },
    {
      id: 'huarong_wine', trigger: 'stand', when: { ...HUARONG, memory: 'wine_warm' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [['guanyu', 'At Sishui you kept my wine warm, Lord Cao. I have not forgotten it. Today I wish I had.']] }],
    },
    {
      id: 'huarong_robe', trigger: 'stand', when: { ...HUARONG, memory: 'yunchang_released' },
      actions: [{ do: 'dialogue', place: 'huarong', lines: [['guanyu', 'You rode after me with a robe once, when you could have sent soldiers. I still have it.']] }],
    },
    {
      id: 'huarong_road', trigger: 'stand', when: HUARONG,
      actions: [
        { do: 'flag', set: 'huarong_met' },
        { do: 'choice', id: 'huarong', kind: 'decision', place: 'huarong',
          prompt: 'Guan Yu bars the narrow road at Huarong. Cao Cao\'s men can hardly stand. What does Cao Cao say to him?',
          options: [
            { label: 'Remind him of Xuchang', zh: '情', history: true, counsel: ['chengyu', 'Guan Yu is proud with the strong and gentle with the weak, my lord. Speak to him of the old days. Nothing else will reach him.'],
              effects: [{ flag: 'huarong_debt' }, { remember: 'huarong_debt' }, { annal: 'At Huarong, Guan Yu remembered Cao Cao\'s kindness in Xuchang, and let him pass.' }],
              actions: [
                { do: 'dialogue', place: 'huarong', lines: [
                  ['caocao', 'General, you have been well since Xuchang? I fed you, I honoured you, and when you left I did not stop you.'],
                  ['guanyu', 'I repaid you at Baima, Lord Cao. I cannot set aside my orders for old kindness.'],
                  ['caocao', 'You know the story of the archer who would not shoot his teacher\'s teacher. A man of honour weighs a kindness above an order.'],
                  ['narrator', 'Guan Yu looks at the men behind Cao Cao: hungry, wounded, on foot. He turns Red Hare, and his men open the road.'],
                ] },
                { do: 'owner', city: 'huarong', faction: 'player' },
                { do: 'move', officer: 'guanyu', city: 'jiangxia' },
                { do: 'flag', set: 'huarong_open' },
                { do: 'toast', text: 'Guan Yu has opened the road at Huarong. Jiangling is one march away.' },
              ] },
            { label: 'Break through', zh: '戰', counsel: ['xuchu', 'Mmh. Men too hungry to run can still fight, my lord. Let me go first. He will have to look at me before he looks at you.'],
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
          ['narrator', 'At the narrow road through Huarong, five hundred blades come out of the trees, and Guan Yu rides in front of them on Red Hare.'],
          ['caocao', 'General. You remember Xuchang?'],
          ['guanyu', 'I remember five passes, Lord Cao, and a general at each of them with your orders. You taught me what your kindness costs.'],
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
        ['guanyu', 'Stand aside, all of you. I will not take the head of a starving man unless he makes me.'],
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
          ['narrator', 'Night. Wen Pin is found on the wall at Xiangyang, looking south at the country he was set to guard.'],
          ['caocao', 'General. You still keep watch over Jing.'],
          ['wenpin', 'It is a habit, Lord Cao. Liu Biao set me on this wall when I was young. I have not learned how to get down from it.'],
          ['caocao', 'Then do not learn. Stay on it for me. The south needs one man who looks at it and does not want anything.'],
        ] },
      ],
    },
    {
      id: 'night_xuchu', trigger: 'week', when: { flag: 'fire_over', weekGte: 16 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }, { deed: ['xuchu', 'Carried his lord\'s saddle on the road from Red Cliffs'] }], lines: [
          ['narrator', 'Night, on the road from the river. There are no tents. Xu Chu has made a seat for his lord from a saddle.'],
          ['caocao', 'Zhongkang. Where is your horse?'],
          ['xuchu', 'Mmh. I gave it to a man with a hurt leg. I am faster than him on foot.'],
          ['caocao', 'If Fengxiao had lived, I would not have come here. I keep thinking that. Is it a weak thing to think?'],
          ['xuchu', 'Mmh. It is a sad thing, my lord. Not weak. Eat. Tomorrow we walk again.'],
        ] },
      ],
    },

    // The deadline is near.
    {
      id: 'spring_warning', trigger: 'week', when: { week: 21, flag: 'fire' },
      actions: [{ do: 'toast', text: 'Three weeks to spring. If Cao Cao is not home in Jiangling by the end of week 24, the campaign is lost.' }],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    zhaoyun: {
      style: 'steady',
      start: ['Zilong of Changshan. Stand aside.', 'The young lord is safe. Now for the rest of you.'],
      idle: ['Steady. One more pass.', 'Keep close to the banner.'],
      duelStart: ['Zhao Zilong of Changshan. Guard yourself, {foe}.'],
      duelWin: ['Go home, {foe}. I have a road to watch.'],
      musou: ['Dragon, rise!'],
      vs: { xiahouen: { duelStart: ['That sword is too good for you, {foe}.'] }, caocao: { duelStart: ['Lord Cao. You held your archers once. I hold my spear now.'] } },
    },
    zhangfei: {
      style: 'fierce',
      start: ['Hah! Zhang Yide of Yan is here!', 'Who will come and fight me to the death?'],
      idle: ['Come on! I have been waiting all day!', 'Big brother said to hold. I am holding! Hah!'],
      duelStart: ['Zhang Yide of Yan! You first, {foe}!'],
      duelWin: ['Hah! Next!'],
      musou: ['Roar of Changban!'],
      vs: { xuchu: { duelStart: ['The fat tiger! Come, let us see who is louder!'] } },
    },
    guanyu: {
      style: 'proud',
      start: ['Guan Yunchang holds this road.'],
      idle: ['I owe him nothing now. Nothing.'],
      duelStart: ['Guan Yu of Hedong. Guard yourself, {foe}.'],
      duelWin: ['Go back to your lord, {foe}.'],
      musou: ['Green Dragon, rise!'],
      vs: { caocao: { duelStart: ['Lord Cao. Do not make me do this.'] }, xuchu: { duelStart: ['Xu Chu. Your lord is behind you. Stand aside.'] } },
    },
    ganning: {
      style: 'fierce',
      start: ['Hear the bells? Gan Xingba is here!', 'Light boats, in among them!'],
      idle: ['They cannot turn their big ships. Keep moving!'],
      duelStart: ['Gan Xingba, of the silk sails. You will hear my bells in your sleep, {foe}.'],
      duelWin: ['Ring the bells!'],
      musou: ['Silk Sail Raid!'],
    },
    huanggai: {
      style: 'fierce',
      start: ['The old general of Wu brings a gift. Light them!', 'Into the fleet!'],
      idle: ['The scars on my back were worth it.'],
      duelStart: ['Huang Gongfu. I served three lords of Wu, {foe}. You will not stop me now.'],
      musou: ['Bitter Ruse Blaze!'],
    },
    zhouyu: {
      style: 'proud',
      start: ['The wind has come. Every ship, forward!', 'A weak plank in a fleet. I hear it from here.'],
      idle: ['Burn the flagship. Find Cao Cao.'],
      duelStart: ['Zhou Gongjin of Wu. You have no ear for this music, {foe}.'],
      musou: ['Flames of the Red Cliffs!'],
    },
    chengpu: {
      start: ['The old men of Wu are not finished yet.'],
      duelStart: ['Cheng Demou. I fought beside Sun Jian, {foe}.'],
    },
    zhoutai: {
      start: ['Through the fire. Follow me.'],
      duelStart: ['Zhou Youping. I have more scars than you have years, {foe}.'],
    },
    lumeng: {
      start: ['Wu! Board them!'],
      duelStart: ['Lu Ziming. I have been reading, {foe}. Now I fight.'],
    },
    caimao: {
      start: ['Every ship, cast off!', 'Archers to the rails!'],
      idle: ['The river is ours. It was ours before Lord Cao came.'],
      duelStart: ['Cai Mao, admiral of Jing. You fight on my water, {foe}.'],
    },
    wenpin: {
      start: ['Jiangling\'s men, with me!'],
      duelStart: ['Wen Pin. I keep what I am given to keep, {foe}.'],
    },
    caochun: {
      start: ['Tiger and Leopard Riders! At the gallop!'],
      duelStart: ['Cao Chun. I ride faster than you run, {foe}.'],
    },
    xiahouen: {
      start: ['Lord Cao\'s second sword is here!'],
      duelStart: ['Xiahou En. This is the Qinggang Sword, {foe}. Look at it.'],
    },
    caocao: {
      style: 'proud',
      start: ['Eight hundred thousand men. Forward!', 'Steady. They have the river. We have the numbers.'],
      idle: ['Fengxiao would have seen this coming.', 'Keep close. Keep moving.'],
      duelStart: ['Cao Mengde. You have heard of me, {foe}. Most of it is true.'],
      musou: ['Hegemon\'s Command!'],
      vs: { guanyu: { duelStart: ['Yunchang. I had hoped to meet you somewhere else.'] }, zhaoyun: { duelStart: ['Zhao Zilong. I wanted you alive. I still do.'] } },
    },
    xuchu: {
      style: 'fierce',
      start: ['Mmh! Behind me, my lord!', 'Fight first. Eat after.'],
      idle: ['Mmh. Wet. Cold. Hungry.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      musou: ['The Mad Tiger! Out of my way!'],
    },
    zhangliao: {
      style: 'steady',
      start: ['Zhang Wenyuan rides for Lord Cao.'],
      idle: ['Keep the lord in the middle. Always the middle.'],
      duelStart: ['Zhang Liao of Mayi. You will get a clean fight from me, {foe}.'],
      musou: ['Liao is coming!'],
    },
  },
};
