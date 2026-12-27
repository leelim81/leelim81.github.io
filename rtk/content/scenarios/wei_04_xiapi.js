// Chronicle, Wei path, Chapter 4: "The Flood of Xiapi" (198 AD).
// Map, factions and officers follow docs/CONTENT_PLAN.md §2.4, with these changes, made so the chapter plays well:
//  - Liu Bei, Guan Yu and Zhang Fei fight under Cao Cao's banner (not as an allied faction the player cannot
//    order): Liu Bei is there from the start, Guan Yu comes in week 2, Zhang Fei when Xiaopei is retaken.
//  - Guangling and Xuyi are not on the map. Chen Deng's ruse is an event (week 3), and he rides to Pengcheng.
//  - Roads open in the order history gives the campaign. Zhang Liao's riders hold the river road until Chen
//    Deng's ruse (week 3), so the first two weeks are Xiaopei's. The two causeways into Xiapi are held by Lu Bu's
//    horsemen until the plain is flooded: take both dykes, hold them for three weeks of digging, then go in by water.
//  - Hao Meng (Si dyke) and Wu Dun (Yi dyke) are added so that each dyke has two officers. Gao Shun, Zhang Liao
//    and Chen Gong are `steadfast`: they swear to no one while Lu Bu holds a city (their story ends at the tower).
//  - Xiapi falls with Lu Bu (one battle at White Gate Tower, not a siege of twelve defenders), and the chapter is
//    won when Cao Cao has answered Chen Gong (the last choice).
// Coordinates are stylised: Pengcheng, the dykes and Xiapi lie within a day's ride of each other, so the map is
// spread out to keep neighbours about ten map units apart. The shape is kept: Xiaopei north-west, Langya
// north-east, Xiapi low in the south-east between its two rivers.

// Faction palettes for officers who are not in js/data.js (the same values as data.js PAL).
const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };
const LUBU = { armor: '#2a1a1e', trim: '#c8a24a', cloth: '#8c1c2c', plume: '#e0302a' };

// The story battles (events.js `fight`): who meets whom, and who stands with each.
// 1. The van at Xiaopei: Xiahou Dun against Gao Shun, with Cao Xing's archers behind him.
const VAN_FIGHT = { do: 'fight', att: 'xiahoudun', def: 'gaoshun', road: ['pengcheng', 'xiaopei'], sup: { xiahoudun: ['xuhuang', 'yujin'], gaoshun: ['caoxing'] } };
// 2. Lu Bu rides out with his daughter on his back. Cao Cao's picket line is whoever of these is at hand (two at most).
const BREAKOUT_FIGHT = { do: 'fight', att: 'lubu', def: 'caocao', road: ['sidyke', 'xiapi'],
  sup: { lubu: ['zhangliao', 'gaoshun', 'haomeng', 'songxian'], caocao: ['guanyu', 'zhangfei', 'xuchu', 'xiahoudun', 'liubei'] } };
// Second winds (battle.js bossWatch). Xiahou Dun's is the player's own: the arrow, and what he did with it.
const THE_EYE = { at: 0.65, heal: 0.3, atk: 1.5, def: 1.25, secs: 35, zh: '拔矢啖睛', en: 'HE SWALLOWS THE EYE', line: 'This eye came from my father and my mother. I will not throw it away!' };
// Gao Shun heals and hardens, and hits no harder: seven hundred men who close up and come on again.
const BREAKERS = { at: 0.5, heal: 0.2, atk: 1.1, def: 1.4, secs: 30, zh: '陷陣營', en: 'FORMATION BREAKERS', line: 'Close up. Forward.' };
// Lu Bu at White Gate Tower: the strongest second wind in the chapter.
const FLYING_GENERAL = { at: 0.45, heal: 0.15, atk: 1.25, def: 1.1, secs: 20, zh: '飛將', en: 'THE FLYING GENERAL', line: 'Lu Bu is here! Who under heaven can stand against me? Come, all of you!' };
// ...and the second wind of whoever leads the assault: when he is nearly down, the other officers reach the wall.
// Live, Lu Bu's own halberd decides this fight (tools/campaign-battles.cjs): without this rally, and without the
// hunger and the lost sleep below, no single officer of Cao Cao's brings him down.
const ALL_TOGETHER = { at: 0.4, heal: 0.35, atk: 1.3, def: 1.3, secs: 30, zh: '眾將齊上', en: 'ALL TOGETHER', line: 'Up the ladders, all of you! He is one man, and he has not slept in a week!' };
const BOTH_DYKES = { sidyke: 'player', yidyke: 'player' };
const XIAPI_STANDS = { flag: 'flooded', owner: { xiapi: 'lubu' } };
// The last choice of the chapter (also offered again each week until it is made, so a reload cannot lose it).
const BOSHE_CHOICE = { do: 'choice', id: 'boshe', kind: 'reaction', place: 'xiapi',
  prompt: 'Chen Gong has told the whole army how Cao Cao killed Lü Boshe, who had given him shelter. How does Cao Cao answer him?',
  options: [
    { label: 'Own it', zh: '認', history: true, counsel: ['caocao', 'I said it, and I would say it again. All the world has tried to wrong me since that day. Nobody has managed it yet.'],
      effects: [{ flag: 'white_gate_done' }, { rep: { dread: 4 } },
        { annal: 'At White Gate Tower, Cao Cao owned the death of Lü Boshe before his officers.' }] },
    { label: 'Regret it', zh: '悔', counsel: ['caocao', 'I was afraid, and I killed a kind old man for it. In ten years I have never said so aloud. Now I have said it, Chen Gong, to you.'],
      effects: [{ flag: 'white_gate_done' }, { remember: 'boshe_regret' }, { rep: { virtue: 4 } },
        { annal: 'At White Gate Tower, Cao Cao said aloud that he was wrong to kill Lü Boshe.' }] },
  ] };

export default {
  id: 'wei_04_xiapi',
  path: 'wei',
  chapter: 4,
  title: 'The Flood of Xiapi',
  zh: '下邳之戰',
  year: 198,
  season: 'Autumn', // week 1 is the first week of autumn; the chapter ends with the winter
  player: 'wei',
  // Chapter card couplet (STORY_BIBLE §6.1), novel chapter 19.
  act: { n: 2, zh: '中原群狼', en: 'Wolves of the Central Plains' },
  couplet: { zh: '下邳城曹操鏖兵　白門樓呂布殞命', en: 'At Xiapi, Cao Cao fights without rest. At White Gate Tower, Lu Bu meets his end.' },
  blurb: 'Lu Bu sits in Xiapi between two rivers, and his horsemen own the dry ground. Take the dykes, turn the rivers, and go in by water.',
  region: { lon: [114.3, 119.5], lat: [32.9, 36.7] },
  camera: { city: 'sidyke', distance: 64 },
  resources: { gold: 140, food: 260 },
  castleScale: 0.78,
  ending: { victory: { zh: '白門樓', city: 'xiapi' }, defeat: { zh: '敗走', city: 'pengcheng' } },

  factions: {
    wei: { id: 'wei', name: 'Cao Cao', title: "Cao Cao's Wei", zh: '魏', ruler: 'caocao', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'pengcheng', ai: 'player' },
    // Raids from Xiaopei, the dykes and Langya until the plain is flooded (the flood sets his aggression to 0).
    // Everyone inside Xiapi is `hold`: they wait for the water, as they did.
    lubu: { id: 'lubu', name: 'Lu Bu', title: "Lu Bu's Xu", zh: '呂', ruler: 'lubu', color: '#8c1c2c', color2: '#e06070', major: true, capital: 'xiapi', ai: 'aggressive', aggression: 0.7, graceWeeks: 2, maxPlans: 1, maxAttackers: 2 },
  },
  relations: [],

  cities: [
    // Cao Cao's ground: the camp city and the farms of his own home county behind it
    { id: 'pengcheng', name: 'Pengcheng', zh: '彭城', lon: 116.2, lat: 34.15, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 3 },
    { id: 'qiao', name: 'Qiao', zh: '譙縣', lon: 115.15, lat: 33.6, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 2 },
    // Lu Bu's outworks
    { id: 'xiaopei', name: 'Xiaopei', zh: '小沛', lon: 116.1, lat: 35.2, size: 1, kind: 'city', role: 'barracks', owner: 'lubu', fort: 2 },
    // the two dykes: palisade camps on the river banks (role 'ford': battles there are fought beside the water)
    { id: 'sidyke', name: 'Si River Dyke', zh: '泗水堤', lon: 117.3, lat: 34.55, size: 1, kind: 'camp', role: 'ford', owner: 'lubu', fort: 2 },
    { id: 'yidyke', name: 'Yi River Dyke', zh: '沂水堤', lon: 118.35, lat: 34.95, size: 1, kind: 'camp', role: 'ford', owner: 'lubu', fort: 2 },
    // Zang Ba's hill country
    { id: 'langya', name: 'Langya', zh: '琅邪', lon: 118.5, lat: 35.95, size: 2, kind: 'city', role: 'granary', owner: 'lubu', fort: 2 },
    // Lu Bu's capital, on low ground where the Si and the Yi meet
    { id: 'xiapi', name: 'Xiapi', zh: '下邳', lon: 118.1, lat: 33.85, size: 3, kind: 'city', role: 'metro', owner: 'lubu', fort: 5 },
  ],
  // Locked roads are shut to Cao Cao and open to Lu Bu's own armies. The river road to the Si dyke opens with
  // Chen Deng's ruse (flag `river_road`, week 3); the two ways into Xiapi open when Hou Cheng
  // shows the causeway under the flood (flag `causeway`, two weeks after the water).
  roads: [
    ['qiao', 'pengcheng'], ['pengcheng', 'xiaopei'],
    ['pengcheng', 'sidyke', { lock: 'river_road', by: 'lubu' }], ['xiaopei', 'sidyke', { lock: 'river_road', by: 'lubu' }],
    ['sidyke', 'yidyke'], ['yidyke', 'langya'],
    ['sidyke', 'xiapi', { lock: 'causeway', by: 'lubu' }], ['yidyke', 'xiapi', { lock: 'causeway', by: 'lubu' }],
  ],

  // Dialogue-only speakers. Cao Ang speaks only if chapter 3 remembers him alive (onMemory, below).
  npcs: [
    { id: 'caoang', name: 'Cao Ang', zh: '曹昂', faction: 'wei', look: { body: 'slim', skin: '#e8bc94', ...WEI, helm: 'topknot', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: false } },
  ],

  // What earlier chapters remembered (STORY_ENGINE §4). Effects apply only if the flag was set on the Wei path.
  onMemory: {
    // (Dian Wei also joins the roster for the last assault: event `dianwei_asks`)
    dianwei_lives: { line: ['dianwei', 'I will guard your tent door again, my lord. And this time I will not drink with anybody.'] },
    ang_lives: { line: ['caoang', 'Father, this army nearly died with us at the Yu river. Let me carry your orders to the front, and make up for it.'] },
    xiu_door_open: { line: ['guojia', 'Jia Xu has written again, my lord, and asks after your health. He tried to kill you once. Now I think that he means to join you.'] },
  },

  officers: [
    // Cao Cao's camp at Pengcheng
    { id: 'caocao', faction: 'wei', city: 'pengcheng', lv: 16 },
    // he has both eyes when the chapter opens: the patch, and the name of his art, come with the arrow (the `look` action)
    { id: 'xiahoudun', faction: 'wei', city: 'pengcheng', lv: 14, look: { eyepatch: false }, special: { name: 'Vanguard Fury', zh: '先鋒怒斬', kind: 'sweep', power: 1.2 }, quote: 'Where my lord points, I am already riding.' },
    { id: 'xuchu', faction: 'wei', city: 'pengcheng', lv: 13 },
    { id: 'xuhuang', faction: 'wei', city: 'pengcheng', lv: 11 },
    { id: 'yujin', faction: 'wei', city: 'pengcheng', lv: 11, name: 'Yu Jin', zh: '于禁', war: 76, lead: 84, int: 66, troops: ['shield', 'spear'], special: { name: 'Iron Discipline', zh: '毅重軍令', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', ...WEI, helm: 'horned', hair: '#1a1410', beard: 'short', weapon: 'glaive', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Discipline is the soul of an army.' },
    { id: 'guojia', faction: 'wei', city: 'pengcheng', lv: 10 },
    { id: 'xunyou', faction: 'wei', city: 'pengcheng', lv: 9, name: 'Xun You', zh: '荀攸', war: 34, lead: 76, int: 93, troops: ['archer', 'shield'], special: { name: 'Twelve Stratagems', zh: '奇策十二', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'A plan that must be explained twice is a bad plan.' },
    // the guest who lost Xu, and his brothers (reserve until their scenes bring them in)
    { id: 'liubei', faction: 'wei', city: 'pengcheng', lv: 12 },
    // Only if chapter 3 remembers him alive (`dianwei_lives`): he keeps the tent door, and joins for the last assault
    // (event `dianwei_asks`). A whole extra officer from week 1 moved the Hard win rate by 17 points.
    { id: 'dianwei', faction: null, status: 'reserve', city: 'pengcheng', lv: 13 },
    { id: 'guanyu', faction: null, status: 'reserve', city: 'pengcheng', lv: 14, items: ['greendragon'] },
    { id: 'zhangfei', faction: null, status: 'reserve', city: 'xiaopei', lv: 13, items: ['serpentspear'] },
    // Lu Bu's officer in Guangling, and Cao Cao's man inside for a year (comes over in week 3)
    { id: 'chendeng', faction: null, status: 'reserve', city: 'pengcheng', lv: 8, name: 'Chen Deng', zh: '陳登', war: 50, lead: 70, int: 82, troops: ['archer', 'shield'], special: { name: 'Guangling Gambit', zh: '廣陵之策', kind: 'tornado', power: 0.9 }, look: { body: 'male', skin: '#e3b48c', ...WEI, helm: 'scholar', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'A hungry tiger must be fed... or caged.' },

    // Xiapi. Everyone inside holds the walls; Lu Bu himself meets any assault (the white_gate_battle event).
    { id: 'lubu', faction: 'lubu', city: 'xiapi', lv: 17, hold: true, items: ['redhare', 'skypiercer'] },
    { id: 'chengong', faction: 'lubu', city: 'xiapi', lv: 10, hold: true, steadfast: true },
    { id: 'diaochan', faction: 'lubu', city: 'xiapi', lv: 10, hold: true },
    { id: 'lulingqi', faction: 'lubu', city: 'xiapi', lv: 9, hold: true },
    { id: 'houcheng', faction: 'lubu', city: 'xiapi', lv: 8, hold: true },
    { id: 'songxian', faction: 'lubu', city: 'xiapi', lv: 7, hold: true },
    { id: 'weixu', faction: 'lubu', city: 'xiapi', lv: 7, hold: true },
    // the outworks
    { id: 'gaoshun', faction: 'lubu', city: 'xiaopei', lv: 12, steadfast: true },
    { id: 'caoxing', faction: 'lubu', city: 'xiaopei', lv: 8, name: 'Cao Xing', zh: '曹性', war: 74, lead: 60, int: 40, troops: ['archer', 'cavalry'], special: { name: 'Eye-Seeking Arrow', zh: '射目之箭', kind: 'arrows', power: 0.95 }, look: { body: 'slim', skin: '#d9a77f', ...LUBU, helm: 'cap', hair: '#1a1410', beard: 'goatee', weapon: 'bow', mount: 'horse', horse: '#5a3a22', cape: false }, quote: 'One arrow is enough, if you choose where it goes.' },
    { id: 'zhangliao', faction: 'lubu', city: 'sidyke', lv: 13, steadfast: true },
    { id: 'haomeng', faction: 'lubu', city: 'sidyke', lv: 9, name: 'Hao Meng', zh: '郝萌', war: 72, lead: 64, int: 42, troops: ['spear', 'cavalry'], special: { name: 'Night Mutiny', zh: '夜半之亂', kind: 'sweep', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...LUBU, helm: 'turban', hair: '#1a1410', beard: 'full', weapon: 'glaive', mount: 'horse', horse: '#4a3a2a', cape: false }, quote: 'A man follows the strong. Today that is Lu Bu.' },
    { id: 'chenglian', faction: 'lubu', city: 'yidyke', lv: 9, name: 'Cheng Lian', zh: '成廉', war: 76, lead: 62, int: 36, troops: ['cavalry', 'spear'], special: { name: 'Bingzhou Charge', zh: '并州突騎', kind: 'stampede', power: 0.9 }, look: { body: 'male', skin: '#c89068', ...LUBU, helm: 'plume', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false }, quote: 'Bingzhou riders do not wait to be asked.' },
    { id: 'wudun', faction: 'lubu', city: 'yidyke', lv: 8, name: 'Wu Dun', zh: '吳敦', war: 68, lead: 60, int: 38, troops: ['spear', 'archer'], special: { name: 'Hill Ambush', zh: '山伏', kind: 'arrows', power: 0.85 }, look: { body: 'male', skin: '#c89068', ...LUBU, helm: 'bandana', hair: '#2a2018', beard: 'short', weapon: 'spear', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'Zang Ba says hold the bank. So the bank is held.' },
    { id: 'zangba', faction: 'lubu', city: 'langya', lv: 10 },
    { id: 'sunguan', faction: 'lubu', city: 'langya', lv: 7, name: 'Sun Guan', zh: '孫觀', war: 70, lead: 62, int: 40, troops: ['sword', 'spear'], special: { name: 'Taishan Raiders', zh: '泰山群寇', kind: 'sweep', power: 0.85 }, look: { body: 'male', skin: '#c89068', ...LUBU, helm: 'bandana', hair: '#2a2018', beard: 'full', weapon: 'axe', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'The hills are ours. We only come down to the plain when we are hungry.' },
    // Yuan Shu's general: he reaches Xiapi only if Lu Bu breaks out with the bride (the breakout_through event)
    { id: 'jiling', faction: null, status: 'reserve', city: 'xiapi', lv: 10 },
  ],

  // Red Hare and Sky Piercer are Lu Bu's until his own men take them from him, or he falls. The brothers carry
  // their own arms; Liu Bei's swords were left in Xiaopei the night it fell (search the town to find them).
  items: ['redhare', 'skypiercer', 'greendragon', 'serpentspear', 'twinswords'],
  treasury: [],

  objectives: {
    text: 'Hold the Si and Yi dykes before the thaw at the end of week 24, turn the rivers on Xiapi, and take the city and Lu Bu while the flood stands.',
    win: [
      { type: 'capture', city: 'xiapi', text: 'Take Xiapi' },
      { type: 'flag', flag: 'white_gate_done', text: 'Give judgment at White Gate Tower' },
    ],
    lose: [
      { type: 'lose_all', cities: ['pengcheng', 'qiao'], text: 'Pengcheng and Qiao have fallen. Cao Cao has no ground left east of Xuchang, and Lu Bu has a second province.' },
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been captured. Lu Bu keeps Xu, and somebody else will have to unite the north.' },
      // Two clocks, and neither runs while the story makes the player wait (December 17: with one limit at week 24,
      // a player who took the second dyke after week 19 flooded the city, was told to wait for a way in, and lost).
      // The thaw: Yuan Shu marches when it comes. It is held while both dykes are Cao Cao's with the engineers at
      // work (three weeks: a dyke lost after the thaw must be back by the end of that week), and over once the
      // rivers are turned.
      { type: 'deadline', week: 24, unless: [{ flag: 'flooded' }, { flag: 'flood_begun', owner: BOTH_DYKES }],
        short: 'the thaw comes (week 24 ends) and the rivers are not turned, unless both dykes are yours and the engineers are digging',
        text: 'The ice has melted, and the rivers still run past Xiapi. Yuan Shu marches north to help Lu Bu, and Cao Cao must go home.' },
      // The flood: it stands ten weeks, and no relief can cross it. The way in is found in its second week, so
      // eight weeks are left for the assault, however late the rivers were turned.
      { type: 'deadline', after: 'flooded', weeks: 10, unless: 'xiapi_fallen', short: 'the flood drains away (week {week} ends) and Xiapi still stands',
        text: 'The rivers fall back into their beds, and Xiapi still stands. Yuan Shu crosses the drying plain to help Lu Bu, and Cao Cao must go home.' },
    ],
  },

  // This chapter's own numbers per difficulty, on top of js/game.js DIFFICULTY. See docs/HANDOFF.md for the
  // measured win rates (tools/sim-chapter.mjs) and the story battles (tools/campaign-battles.cjs).
  difficulty: {
    normal: { enemyPower: 1.15, enemyRecruit: 1.1 },
    // (December 16: 1.4 gave a Musou player 44% and a good one 71%; 1.37 gives 50% and 70%.)
    // (Later that day, with the computer side marching in columns and a wounded officer counting for less in a quick
    // result, 1.37 gave 73% and 89%. Back at 1.4, where the story battles were fought live, with garrisons that
    // refill 2.6 times as fast: 50% and 73%; 300 runs each.)
    hard: { enemyPower: 1.4, enemyRecruit: 2.6 },
  },

  story: {
    // the first entry whose `when` holds is shown (app.js storyText)
    victory: [
      { when: { choice: { flood: 1, boshe: 1 } }, text: 'Cao Cao warned the people of Xiapi for three days, and then he drowned their city. Lu Bu dies at White Gate Tower. Cao Cao says aloud that he was wrong to kill Lü Boshe, and he weeps for Chen Gong. The people of Xu will remember the flood, and the warning too.' },
      { when: { choice: { boshe: 1 } }, text: 'Cao Cao drowns Xiapi in one night, without a word of warning, and Lu Bu dies at White Gate Tower. Before the block, Cao Cao says aloud that he was wrong to kill Lü Boshe. Chen Gong forgives nothing, and goes to his death. It is the only apology that Cao Cao ever makes.' },
      { when: { choice: { flood: 1 } }, text: 'Cao Cao warned the people of Xiapi for three days, and then he drowned their city. Lu Bu dies at White Gate Tower. Cao Cao will not say that he was wrong to kill Lü Boshe, and yet he weeps for Chen Gong, who died hating him for it. The people do not know what to make of such a man.' },
      'Cao Cao drowns Xiapi in one night, without a word of warning. Lu Bu, whom nobody could beat in the field, dies in ropes at White Gate Tower. Cao Cao will not say that he was wrong to kill Lü Boshe, and yet he weeps for Chen Gong, who died hating him for it.',
    ],
    defeat: 'Lu Bu still sits safe between his two rivers, and Yuan Shu is coming north to help him. History loses the man who would have united the north.',
    teaser: 'In Xuchang, the Emperor writes a secret letter in his own blood, and asks for somebody to rid him of Cao Cao. Liu Bei puts his name to it. And in the north, Yuan Shao gathers seven hundred thousand men. Listen to the next chapter: Battle of Guandu.',
  },

  events: [
    // 1. ev_open: Xiaopei has fallen, and Liu Bei comes to Cao Cao with nothing.
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          'It is the autumn of 198. Lu Bu has stolen Xu province from Liu Bei, the man who gave him shelter. He rules it from Xiapi.',
          "Now his general Gao Shun has stormed Xiaopei, Liu Bei's last town. In one night Liu Bei has lost his family and both his brothers.",
          'Alone, he rides to Pengcheng, where Cao Cao is camped with his army, and asks him for help.',
        ] },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['liubei', 'I have lost my province, Lord Cao, and my town, and I do not know whether my brothers are alive. I come to you with empty hands.'],
          ['xunyou', 'Liu Bei is a hero, my lord, and one day he may be your rival. Some of your officers say that you should kill him now.'],
          ['guojia', 'Kill a man who came to you for shelter, my lord, and no able man in the realm will ever come to you again.'],
        ] },
        { do: 'choice', id: 'xuande', kind: 'decision', place: 'pengcheng',
          prompt: 'Liu Bei has come to Cao Cao with nothing. How is he received?',
          options: [
            { label: 'Honour him', zh: '禮', history: true, counsel: ['guojia', 'Give him men and grain, my lord, and let the whole realm see you do it. That is worth more to you than his head.'],
              effects: [{ flag: 'xuande_honoured' }, { remember: 'xuande_honoured' }, { rep: { virtue: 3 } }, { loyalty: ['liubei', 5] },
                { annal: 'Cao Cao received Liu Bei with honour at Pengcheng, and gave him men and grain.' }],
              actions: [{ do: 'supply', food: -30 }, { do: 'toast', text: 'Liu Bei is given a full command, and 30 food from the army\'s stores.' }] },
            { label: 'Keep him close', zh: '防', counsel: ['xunyou', 'Feed him at your own table, my lord, but give him few men. If he plans anything, we shall see it.'],
              effects: [{ flag: 'xuande_watched' }, { rep: { dread: 2 } }, { loyalty: ['liubei', -5] },
                { annal: 'Cao Cao kept Liu Bei at his own table at Pengcheng, and gave him few men.' }],
              actions: [{ do: 'losses', officer: 'liubei', troops: 0.55 }, { do: 'toast', text: 'Liu Bei dines at Cao Cao\'s table and commands half a company.' }] },
          ] },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Sit down, Xuande, and let us talk of Lu Bu. First we take Xiaopei, on the north road. Beyond it, two river dykes guard Xiapi.'],
          ['xiahoudun', "Gao Shun is camped at Xiaopei with Lu Bu's best men, the Formation Breakers. Give me the vanguard and one day, my lord."],
          ['caocao', 'It is yours, Yuanrang. Break his camp. But do not follow him in under the arrows of his archers.'],
        ] },
        { do: 'flag', set: 'van_fight' },
        VAN_FIGHT,
      ],
    },
    // A story battle that was lost to a reload starts again with the week (the flags say where the story stood).
    { id: 'van_again', trigger: 'week', once: false, when: { flag: 'van_fight' }, actions: [VAN_FIGHT] },
    { id: 'breakout_again', trigger: 'week', once: false, when: { flag: 'breakout_on' }, actions: [BREAKOUT_FIGHT] },

    // 2. ev_eye: the arrow at Xiaopei. Xiahou Dun leads the van against Gao Shun; when he is hurt he rallies (the
    // player's own second wind). Win or lose, he comes back with one eye, and wears the patch from then on.
    {
      id: 'van_words', trigger: 'battle_start', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', "On the road to Xiaopei, Gao Shun's men wait in black armour, shields locked. Behind them an archer, Cao Xing, picks his target."],
          ['xiahoudun', 'Gao Shun! You took a town from a man who had no army. Now come and fight a man who has one!'],
          ['caoxing', 'I want that one, in front, with the horns on his helmet. Leave him to me.'],
        ] },
      ],
    },
    {
      id: 'van_battle', trigger: 'battle_start', once: false, when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight' },
      actions: [
        { do: 'battle', hero: THE_EYE, fate: 'fled', loseFate: 'fled', title: 'The Arrow at Xiaopei', titleZh: '拔矢啖睛',
          note: '<b>The van.</b> Cao Xing\'s archers aim for Xiahou Dun himself. When he is badly hurt, watch what he does.' },
      ],
    },
    {
      id: 'eye_lost', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight' },
      actions: [
        { do: 'unflag', set: 'van_fight' },
        { do: 'flag', set: 'van_over' },
        { do: 'look', officer: 'xiahoudun', set: { eyepatch: true }, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'This eye came from my father and my mother. I will not throw it away!' },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['narrator', 'Cao Xing\'s arrow took Xiahou Dun in the left eye. He pulled out the shaft, and the eye came with it.'],
          ['xiahoudun', "My father's flesh and my mother's blood! I will not throw it away!"],
          ['narrator', 'He swallowed it, and rode straight at the archer. For a moment neither army made a sound.'],
        ] },
        { do: 'effects', list: [{ deed: ['xiahoudun', 'Swallowed his own eye before two armies, and rode on'] },
          { annal: 'On the road to Xiaopei, Xiahou Dun lost his left eye to Cao Xing\'s arrow, and did not leave the field.' }] },
      ],
    },
    {
      id: 'van_won', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight', winner: 'xiahoudun' },
      actions: [
        { do: 'losses', officer: 'caoxing', troops: 0.6 },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['caoxing', 'He has eaten his own eye, and he is still coming at us! Back! Get back behind the wall!'],
          ['narrator', 'Gao Shun gives the ground without hurry, and shuts the gates of Xiaopei behind his last man.'],
        ] },
      ],
    },
    {
      id: 'van_lost', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight', loser: 'xiahoudun' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['narrator', 'The vanguard falls back to Pengcheng, with Xiahou Dun tied to his saddle so that he will not fall. Gao Shun does not follow.'],
        ] },
      ],
    },
    {
      id: 'van_after', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Yuanrang, get down off that horse. That is an order. The physicians are waiting for you.'],
          ['xiahoudun', 'Let them wait, my lord. One eye is enough to find Lu Bu with. First Xiaopei, then the dykes, and then his city.'],
        ] },
        { do: 'objective', text: 'Take Xiaopei. Zhang Liao\'s riders hold the river road to the dykes, and Lu Bu\'s hold the causeways into Xiapi.' },
        { do: 'toast', text: 'Zhang Liao\'s riders hold the river road: no column of yours can reach the dykes yet. Xiaopei is open. Guard Pengcheng.' },
        { do: 'toast', text: 'Xiahou Dun wears a patch from today. His art has a new name: <b>One-Eyed Fury</b>.' },
      ],
    },
    // Cao Xing again: the one time Xiahou Dun speaks of the eye (he is mocked for it). The archer does not ride away.
    {
      id: 'archer_met', trigger: 'battle_start', when: { flag: 'van_over', any: [{ att: 'xiahoudun', def: 'caoxing' }, { att: 'caoxing', def: 'xiahoudun' }] },
      actions: [
        { do: 'dialogue', lines: [
          ['caoxing', 'You! I put an arrow in your eye. Why are you still on a horse?'],
          ['xiahoudun', 'You took my eye. I have come for the hand that drew the bow.'],
        ] },
      ],
    },
    {
      id: 'archer_battle', trigger: 'battle_start', once: false, when: { flag: 'van_over', any: [{ att: 'xiahoudun', def: 'caoxing' }, { att: 'caoxing', def: 'xiahoudun' }] },
      actions: [{ do: 'battle', fate: 'slain', title: 'An Eye for an Eye', titleZh: '報一箭之仇' }],
    },
    {
      id: 'archer_paid', trigger: 'battle_end', when: { flag: 'van_over', loser: 'caoxing', winner: 'xiahoudun' },
      actions: [
        { do: 'dialogue', lines: [['xiahoudun', 'We are even now, archer. And I am the one who is still riding.']] },
        { do: 'effects', list: [{ deed: ['xiahoudun', 'Rode down Cao Xing, the archer who took his eye'] }] },
      ],
    },

    // 3. The brothers come back. Guan Yu in week 2 (with a cup of wine, if Hulao is remembered).
    {
      id: 'guanyu_returns', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'join', officer: 'guanyu', faction: 'player', city: 'pengcheng', troops: 0.75 },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['narrator', 'A rider comes in from the north with forty men, and a great blade that nobody else in the camp can lift. It is Guan Yu.'],
          ['guanyu', 'Elder brother, when Xiaopei fell, I cut my way out in the dark. Forgive me. I could not find Zhang Fei.'],
          ['liubei', 'You are alive, Yunchang! That is the first good news I have had since we lost our home.'],
          ['caocao', 'Guan Yu! I have wanted that blade on my side ever since you killed Hua Xiong. You are welcome here.'],
        ] },
        { do: 'toast', text: '<b>Guan Yu</b> has joined you at Pengcheng, with the Green Dragon Blade.' },
      ],
    },
    {
      id: 'guanyu_wine', trigger: 'week', when: { week: 2, memory: 'wine_warm' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Bring him wine, and warm it. When he went to fight Hua Xiong, he left his cup standing, and said that he would be back for it.'],
          ['guanyu', 'I remember it, Lord Cao. I came back, and the wine was still warm.'],
        ] },
        { do: 'effects', list: [{ loyalty: ['guanyu', 5] }] },
      ],
    },
    // Zhang Fei when Xiaopei is retaken: he has been robbing Lu Bu's carts from the hills.
    {
      id: 'yide_returns', trigger: 'capture', when: { city: 'xiaopei', to: 'player', notFlag: 'xiapi_fallen' },
      actions: [
        { do: 'join', officer: 'zhangfei', faction: 'player', city: 'xiaopei', troops: 0.75 },
        { do: 'flag', set: 'yide_back' },
        { do: 'supply', food: 40 },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['narrator', 'A black-bearded man comes down from the Mangdang hills, with a band of very frightened robbers behind him. It is Zhang Fei.'],
          ['zhangfei', "Hah! You in the town! Tell my big brother that Zhang Fei is back, and that I have brought him Lu Bu's supply carts!"],
          ['zhangfei', 'I have been robbing Lu Bu from the hills for a month! Now, where is he? He owes me a town!'],
        ] },
        { do: 'toast', text: '<b>Zhang Fei</b> has joined you at Xiaopei, with the Serpent Spear and 40 food from Lu Bu\'s carts.' },
      ],
    },

    // 4. ev_chendeng: the ruse. Lu Bu's own columns meet each other in the dark, and Chen Deng rides to Pengcheng.
    {
      id: 'chendeng_ruse', trigger: 'week', when: { week: 3, owner: { xiapi: 'lubu' } },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', "Chen Deng is one of Lu Bu's advisers. But for most of this year, he has been writing secret letters to Cao Cao."],
          ['chendeng', "General, Cao Cao's vanguard is strung out along the river road. Ride out tonight, and you will catch it asleep."],
          ['lubu', 'Asleep? Good. Saddle Red Hare!'],
          ['narrator', "Then he sends word to Lu Bu's own men by the river: Cao Cao is coming in the dark, strike first. So they fight each other."],
          ['chengong', 'Those were our own men, General! Chen Deng made us kill each other in the dark, and then he rode away to Cao Cao.'],
          ['lubu', 'He sat at my table! He ate my rice! Find him!'],
        ] },
        { do: 'flag', set: 'river_road' },
        { do: 'losses', officers: ['lubu', 'zhangliao', 'haomeng', 'chenglian', 'wudun'], troops: 0.8 },
        { do: 'join', officer: 'chendeng', faction: 'player', city: 'pengcheng', troops: 0.9 },
        { do: 'supply', food: 50 },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['chendeng', 'I am Chen Deng, Lord Cao. For a year I told Lu Bu what he liked to hear. Now I have come to serve you openly.'],
        ] },
        { do: 'objective', text: 'The river road is open. Take the Si and Yi dykes and hold both before the thaw: then the rivers can be turned on Xiapi.' },
        { do: 'toast', text: 'Chen Deng\'s trick costs the dyke garrisons a fifth of their men and empties the river road. He joins you with 50 food.' },
      ],
    },

    // 5. Boss: Gao Shun and the Formation Breakers. The scene plays once; the second wind is his in every battle.
    {
      id: 'breakers', trigger: 'battle_start', when: { officer: 'gaoshun', player: true, flag: 'van_over' },
      actions: [
        { do: 'dialogue', lines: [
          ['narrator', 'These are the Formation Breakers: seven hundred men in black armour, who move as one. They never shout.'],
          ['caocao', 'That is Gao Shun. He never drinks, and he never boasts. He is the best officer Lu Bu has, and Lu Bu does not listen to him.'],
          ['gaoshun', 'Close up. Forward.'],
        ] },
      ],
    },
    {
      id: 'breakers_battle', trigger: 'battle_start', once: false, when: { officer: 'gaoshun', player: true, flag: 'van_over' },
      actions: [
        { do: 'battle', boss: BREAKERS, title: 'The Formation Breakers', titleZh: '陷陣營',
          note: '<b>The Formation Breakers.</b> Half beaten, Gao Shun closes his ranks: he heals, and his men take far less. Keep some strength back.' },
      ],
    },

    // Zhang Liao. A debt from Hulao, if it is remembered; and Guan Yu, who will not take him with a rope.
    {
      id: 'liao_debt', trigger: 'battle_start', when: { officer: 'zhangliao', player: true, memory: 'zhangliao_spared' },
      actions: [
        { do: 'dialogue', lines: [
          ['zhangliao', 'Lord Cao spared me at Hulao, and I am grateful. But while Lu Bu lives I am his man. I can offer you a fair fight, and no more.'],
        ] },
      ],
    },
    {
      id: 'yunchang_wenyuan', trigger: 'battle_start', when: { any: [{ att: 'guanyu', def: 'zhangliao' }, { att: 'zhangliao', def: 'guanyu' }] },
      actions: [
        { do: 'dialogue', lines: [
          ['guanyu', 'Zhang Liao, you are too good a man to die for Lu Bu.'],
          ['zhangliao', 'And you are too good a man to fight for Cao Cao, Guan Yu. And yet here we both are.'],
          ['guanyu', 'Then let it be a fair fight, and no hatred in it.'],
        ] },
      ],
    },
    {
      id: 'yunchang_wenyuan_battle', trigger: 'battle_start', once: false, when: { any: [{ att: 'guanyu', def: 'zhangliao' }, { att: 'zhangliao', def: 'guanyu' }] },
      actions: [{ do: 'battle', fate: 'fled', title: 'Two Men of Honour', titleZh: '義士相逢' }],
    },
    {
      id: 'liao_let_go', trigger: 'battle_end', when: { winner: 'guanyu', loser: 'zhangliao' },
      actions: [
        { do: 'dialogue', lines: [
          ['guanyu', 'Go back to your lord, Wenyuan. I will not drag a man like you away in ropes.'],
          ['zhangliao', 'I shall not forget this, Yunchang. One day I will repay you.'],
        ] },
        { do: 'effects', list: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { deed: ['guanyu', 'Beat Zhang Liao in battle, and let him ride away'] }] },
      ],
    },

    // 6. ev_flood_unlock: the dykes. The first one taken explains the puzzle; both held brings the plan and its choice.
    {
      id: 'first_dyke', trigger: 'capture', when: { to: 'player', notFlag: 'flood_begun', any: [{ city: 'sidyke' }, { city: 'yidyke' }] },
      actions: [
        { do: 'dialogue', lines: [
          ['xunyou', 'Look down from here, my lord. Xiapi lies lower than the river. If we hold both dykes, we can drown the city.'],
        ] },
        { do: 'toast', text: 'One dyke taken. Hold both the Si and the Yi dykes at once, and the engineers can turn the rivers on Xiapi.' },
      ],
    },
    {
      id: 'flood_plan', trigger: 'capture', when: { to: 'player', owner: BOTH_DYKES, notFlag: 'flood_begun' },
      actions: [
        { do: 'dialogue', place: 'sidyke', lines: [
          ['narrator', 'From the top of the dykes you can see the whole plain. Xiapi lies low in the middle, with the Si on one side and the Yi on the other.'],
          ['guojia', 'Lu Bu is brave, but he cannot plan. Chen Gong can plan, but Lu Bu will not listen to him. Strike now, before he learns to.'],
          ['xunyou', 'On dry ground nobody can beat his cavalry. So take the dry ground away. Cut both dykes, and let the rivers fight for us.'],
          ['liubei', 'Forty thousand families live behind those walls, Lord Cao. The water will not ask which of them serve Lu Bu.'],
        ] },
        { do: 'choice', id: 'flood', kind: 'decision', place: 'sidyke',
          prompt: 'Both dykes are held. Should the people of Xiapi be warned, before the rivers are turned on their city?',
          options: [
            { label: 'Cut the dykes without warning', zh: '決', history: true, counsel: ['guojia', 'By night, my lord, and without a word. If Lu Bu knows what is coming, he will save his grain and his horses.'],
              effects: [{ flag: 'flood_begun' }, { flag: 'flood_sudden' }, { rep: { dread: 4 } },
                { annal: 'Cao Cao cut the Si and Yi dykes by night, and gave Xiapi no warning.' }] },
            { label: 'Warn the city first', zh: '告', counsel: ['liubei', 'Shoot a letter over the wall, and give the people three days to reach high ground. You lose surprise, and you save thousands.'],
              effects: [{ flag: 'flood_begun' }, { flag: 'flood_warned' }, { remember: 'warned_xiapi' }, { rep: { virtue: 4 } }, { loyalty: ['liubei', 5] },
                { annal: 'Cao Cao gave the people of Xiapi three days to reach high ground before he cut the dykes.' }] },
          ] },
        { do: 'dialogue', place: 'sidyke', lines: [
          ['caocao', 'Engineers to both banks! It is three weeks of digging, and nobody who holds a spade may rest. Guard these dykes until it is done.'],
        ] },
        { do: 'ai', faction: 'lubu', aggression: 0.9 },
        { do: 'objective', text: 'Hold both dykes for three weeks while the engineers dig. Then the rivers turn on Xiapi.' },
        { do: 'toast', text: 'The digging has begun: three weeks. Lu Bu will come for the dykes. If he takes one back, the work stops until it is yours again.' },
        { do: 'toast', text: 'While both dykes are yours, the thaw cannot stop the work. Lose one, and the thaw counts again.' },
      ],
    },
    // Inside the walls: Chen Gong's plan, and who answers it.
    {
      id: 'gongtai_unheard', trigger: 'capture', when: { to: 'player', owner: BOTH_DYKES, notFlag: 'flood_begun' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'Take the cavalry and camp outside, General, while I hold the city. If Cao Cao attacks one of us, the other can strike his back.'],
          ['lubu', 'Yes! That is fighting. This is only sitting. I ride out tomorrow!'],
          ['diaochan', 'And what if Chen Gong shuts the gate behind you, my lord? He left Cao Cao once. Why should he not leave you?'],
          ['diaochan', 'And who will protect me, when you are a hundred li away?'],
          ['lubu', 'Then I shall stay with you. Let the water come. My Red Hare swims as well as he runs. What is there to be afraid of?'],
          ['chengong', 'Then we shall all die here, General, and there will not even be dry ground to bury us in.'],
        ] },
      ],
    },
    // Week one of the digging: the first bank is through, and Lu Bu tries to carry his daughter out to Yuan Shu.
    {
      id: 'dig_first', trigger: 'week', when: { flag: 'flood_begun', notFlag: 'dig_half', owner: BOTH_DYKES },
      actions: [
        { do: 'flag', set: 'dig_half' },
        { do: 'toast', text: 'The engineers are through the first bank. Two more weeks, if both dykes hold.' },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'Lu Bu begs Yuan Shu in the south for help. Yuan Shu answers: first send me the daughter you promised to my son. Then I send an army.'],
          ['lubu', 'Then I will carry her to him myself. Wrap her in silk and armour, and tie her to my back.'],
          ['lulingqi', 'I can ride, Father! I can fight! I am not a blanket, to be tied on behind a saddle!'],
          ['lubu', 'Tonight you are not a soldier. You are a bride, and you are the price of an army. Hold on tight.'],
          ['narrator', 'It is near midnight. The water gate of Xiapi opens, and Lu Bu rides out at a gallop, with his daughter tied to his back.'],
        ] },
        { do: 'flag', set: 'breakout_on' },
        BREAKOUT_FIGHT,
      ],
    },
    {
      id: 'breakout_battle', trigger: 'battle_start', once: false, when: { att: 'lubu', def: 'caocao', flag: 'breakout_on' },
      actions: [
        { do: 'battle', time: 'night', place: 'river', retreatAt: 0.55, fate: 'fled', loseFate: 'fled', title: 'The Bride on His Back', titleZh: '負女突圍',
          note: '<b>Turn him back.</b> Lu Bu carries his daughter to Yuan Shu. Hurt him enough and he will not risk her: he turns for the city.' },
      ],
    },
    {
      id: 'breakout_turned', trigger: 'battle_end', when: { att: 'lubu', def: 'caocao', flag: 'breakout_on', winner: 'caocao' },
      actions: [
        { do: 'unflag', set: 'breakout_on' },
        { do: 'flag', set: 'bride_home' },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'An arrow cuts the silk at his shoulder. Lu Bu looks back at the girl, and turns Red Hare round for the city.'],
          ['lubu', 'I fear no man on this field. But I will not carry my daughter through those arrows.'],
          ['lulingqi', 'You should have let me ride, Father! Then they would have had two of us to stop!'],
        ] },
        { do: 'effects', list: [{ annal: 'Lu Bu rode out of Xiapi with his daughter on his back, and Cao Cao\'s pickets turned him home.' }] },
        { do: 'toast', text: 'Lu Bu is turned back. No help will come from Yuan Shu.' },
      ],
    },
    {
      id: 'breakout_through', trigger: 'battle_end', when: { att: 'lubu', def: 'caocao', flag: 'breakout_on', loser: 'caocao' },
      actions: [
        { do: 'unflag', set: 'breakout_on' },
        { do: 'flag', set: 'bride_gone' },
        { do: 'status', officer: 'lulingqi', status: 'reserve' },
        { do: 'join', officer: 'jiling', faction: 'lubu', city: 'xiapi', troops: 0.8 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', "Red Hare breaks through Cao Cao's guards. Days later Lu Bu comes home without his daughter, but with an army from Yuan Shu."],
          ['jiling', 'I am Ji Ling, with three thousand men from Yuan Shu. My master keeps his bargains, once the bride has arrived.'],
        ] },
        { do: 'effects', list: [{ annal: 'Lu Bu broke through Cao Cao\'s lines with his daughter on his back, and Yuan Shu sent Ji Ling to Xiapi.' }] },
        { do: 'toast', text: 'Lu Bu broke through. Yuan Shu has his bride, and Ji Ling\'s men are inside Xiapi.' },
      ],
    },
    // Week two of the digging: everything Lu Bu has outside the walls comes for the dykes.
    {
      id: 'dig_second', trigger: 'week', when: { flag: 'dig_half', notFlag: 'dig_last', owner: BOTH_DYKES },
      actions: [
        { do: 'flag', set: 'dig_last' },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'They are cutting the dykes, General! In a week this city will be a lake. Send every rider you have against them, tonight!'],
          ['lubu', 'For once you are right, Chen Gong. Send them. Send them all.'],
        ] },
        { do: 'march', officer: 'zhangliao', dest: 'sidyke' },
        { do: 'march', officer: 'haomeng', dest: 'sidyke' },
        { do: 'march', officer: 'gaoshun', dest: 'sidyke' },
        { do: 'march', officer: 'zangba', dest: 'yidyke' },
        { do: 'march', officer: 'sunguan', dest: 'yidyke' },
        { do: 'march', officer: 'chenglian', dest: 'yidyke' },
        { do: 'toast', text: 'The second bank is cut. One more week. Lu Bu sends every rider he has at the dykes: hold them.' },
      ],
    },
    // A dyke was lost while the engineers dug: the work waits. Said once each time a dyke is lost, and once when
    // both are held again (it was said every week of the wait: the same line twenty weeks running in a long one).
    {
      id: 'dig_stalled', trigger: 'week', once: false,
      when: { flag: 'flood_begun', notFlag: 'dig_waits', any: [{ notFlag: 'flooded', owner: { sidyke: 'lubu' } }, { notFlag: 'flooded', owner: { yidyke: 'lubu' } }] },
      actions: [{ do: 'flag', set: 'dig_waits' }, { do: 'toast', text: 'The digging has stopped: Lu Bu holds a dyke again. Take it back.' }],
    },
    {
      id: 'dig_resumes', trigger: 'week', once: false, when: { flag: 'dig_waits', notFlag: 'flooded', owner: BOTH_DYKES },
      actions: [{ do: 'unflag', set: 'dig_waits' }, { do: 'toast', text: 'Both dykes are yours again. The engineers go back to the banks.' }],
    },

    // 7. ev_flood: the rivers turn. How hard the water strikes depends on the warning.
    {
      id: 'the_flood', trigger: 'week', when: { flag: 'dig_last', notFlag: 'flooded', owner: BOTH_DYKES },
      actions: [
        { do: 'flag', set: 'flooded' },
        { do: 'narrate', lines: [
          'At midnight the last bank is cut. The Si and the Yi leave their beds together, and pour across the plain toward Xiapi.',
          'By dawn only the east gate stands clear of the water. The granaries are under it, and the stables, and every road a horse could use.',
        ] },
        { do: 'ai', faction: 'lubu', aggression: 0 },
        { do: 'objective', text: 'Xiapi is drowned, and no army can cross the water yet. Hold the dykes and let the flood do its work.' },
      ],
    },
    {
      id: 'flood_sudden', trigger: 'week', when: { flag: 'dig_last', notFlag: 'flooded', owner: BOTH_DYKES, choice: { flood: 0 } },
      actions: [
        { do: 'flood', city: 'xiapi', fort: 0 },
        { do: 'losses', in: 'xiapi', troops: 0.7 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'No one in the city was told. The people wake to water on the stairs, and climb to their roofs in the dark.'],
          ['chengong', 'He sent us no warning at all. That is Cao Cao: he takes the quickest road, and never mind who is standing on it.'],
        ] },
        { do: 'toast', text: 'Xiapi is flooded: its walls count for nothing, a third of the garrison is swept away, and the rest thin and starve each week.' },
        { do: 'toast', text: 'No one can cross the water yet, Yuan Shu least of all. The flood will stand ten weeks: within two, a way in will be found.' },
      ],
    },
    {
      id: 'flood_warned', trigger: 'week', when: { flag: 'dig_last', notFlag: 'flooded', owner: BOTH_DYKES, choice: { flood: 1 } },
      actions: [
        { do: 'flood', city: 'xiapi', fort: 1 },
        { do: 'losses', in: 'xiapi', troops: 0.85 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'For three days the people of Xiapi carried their children to the high ground in the east. The soldiers used those three days too.'],
          ['chengong', 'So Cao Cao warned the people first. Somebody beside him must have a good heart. I wonder how long he will listen to him.'],
        ] },
        { do: 'toast', text: 'Xiapi is flooded, but it was warned: one wall still stands above the water. The garrison thins and starves each week.' },
        { do: 'toast', text: 'No one can cross the water yet, Yuan Shu least of all. The flood will stand ten weeks: within two, a way in will be found.' },
      ],
    },

    // 8. ev_defections: a quiet week of high water (a week for a Night Talk), then the wine ban, the flogging and
    // the horse in one night. The flags below imply `flooded`.
    {
      id: 'water_stands', trigger: 'week', when: { ...XIAPI_STANDS, notFlag: 'water_week' },
      actions: [
        { do: 'flag', set: 'water_week' },
        { do: 'toast', text: 'The water stands a hand higher on the walls of Xiapi. Nothing crosses it. The army rests, and waits.' },
      ],
    },
    {
      id: 'wine_ban', trigger: 'week', when: { ...XIAPI_STANDS, flag: 'water_week', serves: { houcheng: 'lubu' } },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'Lu Bu sees his own face in a mirror, grey with wine and bad sleep. He forbids all wine in the city, on pain of death.'],
          ['houcheng', 'General, I have won back fifteen stolen horses! The men made a little wine to celebrate. I bring you the first jars.'],
          ['lubu', 'I forbid wine, and you bring me wine? You are plotting against me, all of you! Give him fifty strokes!'],
          ['songxian', 'He brought it to you first, General, before any of us had touched it. He meant it as an honour!'],
          ['weixu', 'Fifty strokes for a loyal man. And the water rises every day. Why should we die for a lord like this?'],
        ] },
      ],
    },
    {
      id: 'horse_thief', trigger: 'week', when: { ...XIAPI_STANDS, flag: 'water_week', serves: { houcheng: 'lubu' } },
      actions: [
        { do: 'join', officer: 'houcheng', faction: 'player', city: 'sidyke', troops: 0.5 },
        { do: 'item', item: 'redhare', take: true },
        { do: 'flag', set: 'causeway' },
        { do: 'objective', text: 'Hou Cheng has shown the causeway under the flood. Take Xiapi, and Lu Bu with it, before the water drains away.' },
        { do: 'dialogue', place: 'sidyke', lines: [
          ['narrator', "That night a man rides a red horse across the flood to Cao Cao's camp. It is Hou Cheng, whom Lu Bu had flogged over a jar of wine."],
          ['houcheng', "I bring you Lu Bu's own horse, Red Hare. He knows the road under the flood. Follow him, and the water is only knee-deep."],
          ['houcheng', 'My friends Song Xian and Wei Xu guard the White Gate. They will open it for you, and raise a white flag.'],
          ['xiahoudun', "A white flag on a gate? My lord, that was Chen Gong's trap at Puyang! It is the same trick again!"],
        ] },
        { do: 'toast', text: 'Treasure: <b>Red Hare</b> is in your treasury, and Hou Cheng has come over. Lu Bu fights on a lesser horse.' },
        { do: 'toast', text: 'The causeway is found: the roads from both dykes into Xiapi are open.' },
        { do: 'choice', id: 'white_flag', kind: 'decision', place: 'xiapi',
          prompt: 'Song Xian and Wei Xu offer to open the White Gate. Does Cao Cao believe them?',
          options: [
            { label: 'Trust the white flag', zh: '信', history: true, counsel: ['xunyou', 'At Puyang we had only a letter. This man has brought us Red Hare. Nobody gives away the best horse in the land as bait, my lord.'],
              effects: [{ flag: 'flag_trusted' }, { annal: 'Cao Cao trusted the white flag on the gate of Xiapi.' }] },
            { label: 'Trust no gate', zh: '疑', counsel: ['xiahoudun', 'Keep the horse, and thank the man. But let us climb the wall where we choose, my lord, and not go in by their gate.'],
              effects: [{ flag: 'flag_refused' }, { loyalty: ['xiahoudun', 5] }, { rep: { dread: 2 } },
                { annal: 'Cao Cao kept Red Hare, and trusted no gate at Xiapi.' }] },
          ] },
      ],
    },

    // Chapter 3's secret, paid out: if Dian Wei lived through Wancheng, he leaves the tent door for the last assault.
    {
      id: 'dianwei_asks', trigger: 'week', when: { ...XIAPI_STANDS, flag: 'water_week', memory: 'dianwei_lives' },
      actions: [
        { do: 'join', officer: 'dianwei', faction: 'player', city: 'sidyke' },
        { do: 'dialogue', place: 'sidyke', lines: [
          ['dianwei', 'My lord, I have stood at your tent door all autumn, and nobody comes! Lu Bu is just across that water. Let me go and fight him!'],
          ['caocao', 'So you want to leave my door, to go and knock on his?'],
          ['dianwei', 'Xu Chu can guard the door. At Puyang Lu Bu had the better horse. Now he has none. Let me climb that wall!'],
          ['xuchu', 'Mmh.'],
          ['caocao', 'Go, then. And this time, keep your halberds where you can see them.'],
        ] },
        { do: 'effects', list: [{ deed: ['dianwei', "Left Cao Cao's tent door to storm the White Gate"] }] },
        { do: 'toast', text: '<b>Dian Wei</b> lived through Wancheng. He has left the tent door to join the assault on Xiapi.' },
      ],
    },
    // If Hou Cheng is no longer Lu Bu's man when the water has stood two weeks, the engineers find the way themselves.
    {
      id: 'causeway_found', trigger: 'week', when: { ...XIAPI_STANDS, flag: 'water_week', notFlag: 'causeway', notServes: { houcheng: 'lubu' } },
      actions: [
        { do: 'flag', set: 'causeway' },
        { do: 'objective', text: 'The engineers have sounded a causeway under the flood. Take Xiapi, and Lu Bu with it, before the water drains away.' },
        { do: 'toast', text: 'The causeway is found: the roads from both dykes into Xiapi are open.' },
      ],
    },

    // 9. ev_white_gate: the last battle. Lu Bu holds the gate himself, in rain, on flooded ground, with a second
    // wind. If the flag was trusted, his halberd is gone and two of his officers have turned before it starts.
    {
      id: 'white_gate_words', trigger: 'battle_start', when: { city: 'xiapi', kind: 'siege', player: true, ...XIAPI_STANDS },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', "Rain falls on the flood. On rafts, with their ladders beside them, Cao Cao's men cross the drowned fields to the walls of Xiapi."],
          ['lubu', 'Cao Cao! Liu Bei! Come up, all of you. Wet or dry, Lu Bu is still Lu Bu!'],
        ] },
      ],
    },
    {
      id: 'white_flag_opens', trigger: 'battle_start', when: { city: 'xiapi', kind: 'siege', player: true, ...XIAPI_STANDS, flag: 'flag_trusted', serves: { songxian: 'lubu', weixu: 'lubu' } },
      actions: [
        { do: 'item', item: 'skypiercer', take: true },
        { do: 'join', officer: 'songxian', faction: 'player', city: 'sidyke', troops: 0.5 },
        { do: 'join', officer: 'weixu', faction: 'player', city: 'sidyke', troops: 0.5 },
        { do: 'losses', officer: 'lubu', hp: 0.8 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'A white flag flies on the White Gate. Inside, Lu Bu has fallen asleep in his chair, with his halberd leaning on the wall.'],
          ['songxian', 'Take his halberd first. Quietly. Then tie him up.'],
          ['narrator', 'But the ropes are not tight enough. Lu Bu wakes, throws off the men who hold him, and finds the gate already open.'],
          ['lubu', 'My halberd! Who has taken my halberd? No matter. I need no halberd to beat you!'],
        ] },
        { do: 'toast', text: 'Treasure: <b>Sky Piercer</b> is in your treasury. Song Xian and Wei Xu have turned. Lu Bu fights without his halberd.' },
      ],
    },
    {
      id: 'white_gate_battle', trigger: 'battle_start', once: false, when: { city: 'xiapi', kind: 'siege', player: true, ...XIAPI_STANDS },
      actions: [
        { do: 'losses', officer: 'lubu', hp: 0.7 }, // starved, sleepless, and on a strange horse
        { do: 'battle', def: 'lubu', boss: FLYING_GENERAL, hero: ALL_TOGETHER, foePower: 0.8, fate: 'captured', time: 'storm', weather: 'rain', title: 'White Gate Tower', titleZh: '白門樓',
          note: '<b>White Gate Tower.</b> Lu Bu holds the gate himself, starved and sleepless. Half beaten, he rallies. So will your officers.' },
      ],
    },
    // Lu Bu is down: the city, and everyone still under his banner, are Cao Cao's. (Handing Xiapi over raises the
    // `capture` trigger, where the judgment scenes wait: their conditions are read after this event has acted.)
    {
      id: 'xiapi_falls', trigger: 'battle_end', when: { city: 'xiapi', loser: 'lubu', winnerSide: 'player', flag: 'flooded' },
      actions: [
        { do: 'flag', set: 'xiapi_fallen' },
        { do: 'seize', faction: 'lubu' },
        { do: 'item', item: 'redhare', take: true },
        { do: 'item', item: 'skypiercer', take: true },
        { do: 'owner', city: 'xiaopei', faction: 'player' },
        { do: 'owner', city: 'sidyke', faction: 'player' },
        { do: 'owner', city: 'yidyke', faction: 'player' },
        { do: 'owner', city: 'langya', faction: 'player' },
        { do: 'owner', city: 'xiapi', faction: 'player' },
      ],
    },

    // 10. ev_white_gate: judgment. One prisoner at a time; the choice is Cao Cao's answer to Chen Gong.
    {
      id: 'tiger_bound', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'status', officer: 'lubu', status: 'dead' },
        { do: 'status', officer: 'chengong', status: 'dead' },
        { do: 'status', officer: 'diaochan', status: 'reserve' },
        { do: 'status', officer: 'lulingqi', status: 'reserve' },
        { do: 'effects', list: [{ annal: 'Xiapi fell to the flood. Lu Bu and Chen Gong were put to death at White Gate Tower.' }] },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'White Gate Tower stands above the flood. Cao Cao sits there, with Liu Bei beside him, to judge the prisoners. Lu Bu comes first.'],
          ['lubu', 'The ropes are too tight. Loosen them a little.'],
          ['caocao', 'A tiger must be tied tightly.'],
        ] },
      ],
    },
    {
      id: 'gongtai_speaks', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'Chen Gong. Have you been well, since you left me at that inn?'],
          ['chengong', 'You have a crooked heart, Mengde, and so I left you. I have seen nothing since to make me sorry.'],
          ['caocao', 'You left me, and you went to Lu Bu. Look where your honest Lu Bu has brought you.'],
          ['chengong', 'He never listened to me. But he never killed a family that was cooking him supper. Do you remember Lü Boshe?'],
          ['narrator', "Ten years ago, when he was a hunted man, Cao Cao killed his father's old friend Lü Boshe and all his family. Chen Gong saw it."],
          ['chengong', 'You said: "Better that I wrong the world than let the world wrong me." Say it again now, before your officers.'],
        ] },
        BOSHE_CHOICE,
      ],
    },
    // ...and what he did with the old man afterwards (chapter 1)
    {
      id: 'gongtai_dug', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', memory: 'boshe_buried' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'You went back and buried them, and I held the lantern for you. For ten years I have not known what to think of you, Mengde.', { mood: 'grave' }],
          ['caocao', 'Nor have I.', { mood: 'grave' }],
        ] },
      ],
    },
    // What Puyang's opening choice left behind (chapter 2), before his last word.
    {
      id: 'gongtai_river_stopped', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', memory: 'xu_answered' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'In Xu, you stopped the killing when Xiahou Dun begged you to. I heard of it. That is why I am still speaking to you.'],
        ] },
      ],
    },
    {
      id: 'gongtai_river_ran', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', memory: 'xu_unanswered' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'The Si river was choked with the people you killed in Xu, Mengde. It runs below this tower. Look down at it, before you judge me.'],
        ] },
      ],
    },
    {
      id: 'gongtai_last_word', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'That is enough of the past. Live, Chen Gong, and serve me again. If you die here, what will become of your old mother?'],
          ['chengong', "They say that a ruler who honours his own parents will not harm another man's mother. I leave her to your conscience, Mengde."],
          ['narrator', 'He walks down the stairs to the block, and nobody has to lead him. Cao Cao follows him to the foot of the tower, weeping.'],
          ['caocao', 'Take his mother and his family to Xuchang, and care for them as long as they live. Whoever neglects them will answer to me.'],
        ] },
      ],
    },
    {
      id: 'fengxian_last_word', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['lubu', 'Lord Cao, I was the only man you feared, and now I am yours. Let me lead your cavalry, and the realm is as good as won.'],
          ['caocao', 'What do you say, Xuande?'],
          ['liubei', 'Lu Bu called Ding Yuan father, and killed him. He called Dong Zhuo father, and killed him too. Has Lord Cao forgotten?'],
          ['lubu', 'Liu Bei! Of all men living, you are the one who cannot be trusted!'],
          ['narrator', "They drag him down from the tower. He is still shouting that he once saved Liu Bei's life, and that Liu Bei has forgotten it."],
          ['narrator', 'So dies Lu Bu, whom nobody could beat in the field, at White Gate Tower, while the flood still stands in the streets.'],
        ] },
      ],
    },
    // Gao Shun, if he is a prisoner (he may have died earlier, or sworn to Cao Cao).
    {
      id: 'gaoshun_silent', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { gaoshun: 'captive' } },
      actions: [
        { do: 'status', officer: 'gaoshun', status: 'dead' },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'Gao Shun, have you anything to say?'],
          ['narrator', 'Gao Shun looks down at the banner of the Formation Breakers, lying in the mud. Then he turns to the stairs, and says nothing.'],
          ['caocao', 'He never did waste a word. He was the best of them all, and Lu Bu never once took his advice.'],
        ] },
      ],
    },
    // Zhang Liao: saved by Guan Yu's plea, if Guan Yu is there to kneel; spared by Cao Cao alone if not.
    {
      id: 'wenyuan_plea', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, serves: { guanyu: 'player' } },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'xiapi', troops: 0.6 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'I know this face. Did we not meet once before, at Puyang?'],
          ['zhangliao', 'Puyang! How should I forget it? A pity that we never burned you there!'],
          ['narrator', 'Cao Cao draws his sword. Liu Bei catches his arm, and Guan Yu goes down on both knees before him.'],
          ['guanyu', 'I know Zhang Liao. He is a loyal and honourable man, Lord Cao. I will answer for him with my own life.'],
          ['caocao', 'I know it too. I was only testing him.'],
          ['narrator', 'He cuts the ropes himself, and puts his own coat round Zhang Liao\'s shoulders.'],
          ['zhangliao', 'Lu Bu is dead, and I owe him nothing more. I will serve you, Lord Cao, and you will never need to tie me up again.'],
        ] },
        { do: 'effects', list: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { deed: ['guanyu', "Knelt to beg for Zhang Liao's life at White Gate Tower"] },
          { annal: 'Zhang Liao was spared at White Gate Tower on Guan Yu\'s plea, and swore to Cao Cao.' }] },
      ],
    },
    {
      id: 'wenyuan_spared', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, notServes: { guanyu: 'player' } },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'xiapi', troops: 0.6 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'I know this face. Did we not meet once before, at Puyang?'],
          ['zhangliao', 'Puyang! How should I forget it? A pity that we never burned you there!'],
          ['caocao', 'A man who can say that with a rope round his neck is worth more than the lord he served. Cut him loose.'],
          ['zhangliao', 'Lu Bu is dead, and I owe him nothing more. I will serve you, Lord Cao, and you will never need to tie me up again.'],
        ] },
        { do: 'effects', list: [{ annal: 'Zhang Liao was spared at White Gate Tower, and swore to Cao Cao.' }] },
      ],
    },
    {
      id: 'wenyuan_debt_paid', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, memory: 'zhangliao_spared' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['zhangliao', 'You spared me once before, at Hulao, and today you have spared me again. I can only repay you with my life, Lord Cao. It is yours.'],
        ] },
      ],
    },
    {
      id: 'zangba_submits', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zangba: 'captive' } },
      actions: [
        { do: 'join', officer: 'zangba', faction: 'player', city: 'langya', troops: 0.7 },
        { do: 'dialogue', place: 'langya', lines: [
          ['zangba', 'I am Zang Ba, from the Taishan hills. Lu Bu left us alone, so we followed him. They say that you do the same, and pay better.'],
          ['caocao', 'Guard Langya for me, and keep the coast road quiet. That is all I ask of you this year.'],
        ] },
      ],
    },
    // Zhang Fei, if Xiaopei was never retaken: he comes down from the hills when he hears.
    {
      id: 'yide_late', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', notFlag: 'yide_back' },
      actions: [
        { do: 'join', officer: 'zhangfei', faction: 'player', city: 'xiaopei', troops: 0.75 },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['zhangfei', 'Hah! Big brother! I come all the way down from the hills to hit Lu Bu, and he is dead already? Then what did I sharpen my spear for?'],
        ] },
      ],
    },
    {
      id: 'household', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['diaochan', "They say that Lord Cao collects good swords, good horses, and other men's wives. Which am I to be?"],
          ['narrator', "Nobody on the tower answers Diaochan. She is sent to Xuchang with the rest of Lu Bu's household, and history does not name her again."],
        ] },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['guojia', 'Xu province is yours, my lord. Between the Yellow River and the Huai, nobody is left who dares to face you.'],
          ['caocao', 'Then it is time to go home, and ask the Emperor what he thinks of his loyal minister.'],
          ['narrator', 'In Xuchang the Emperor is thinking of Cao Cao too. He is writing a secret letter, and he will hide it in a belt of jade.'],
        ] },
      ],
    },
    { id: 'boshe_again', trigger: 'week', once: false, when: { owner: { xiapi: 'player' }, flag: 'xiapi_fallen', notFlag: 'white_gate_done' }, actions: [BOSHE_CHOICE] },

    // The thaw is near. (Nothing is said once the rivers are turned: the thaw cannot hurt a flood.)
    {
      id: 'thaw_warning', trigger: 'week', when: { week: 20, notFlag: 'flooded' },
      actions: [{ do: 'toast', text: 'Four weeks to the thaw. Hold both dykes, with the engineers at work, when it comes: or Yuan Shu marches and the campaign is lost.' }],
    },
    // The thaw comes while the engineers dig: the clock is held, and a lost dyke now ends the campaign.
    {
      id: 'thaw_held', trigger: 'week', when: { week: 25, flag: 'flood_begun', notFlag: 'flooded', owner: BOTH_DYKES },
      actions: [{ do: 'toast', text: 'The thaw has come, and Yuan Shu is on the road. The engineers are nearly through: a dyke lost now must be won back within the week.' }],
    },
    {
      id: 'dyke_lost_late', trigger: 'capture', once: false,
      when: { to: 'lubu', weekGte: 25, flag: 'flood_begun', notFlag: 'flooded', any: [{ city: 'sidyke' }, { city: 'yidyke' }] },
      actions: [{ do: 'toast', text: 'A dyke is lost, and the thaw has come. Take it back before this week ends, or Yuan Shu marches and the campaign is lost.' }],
    },
    // The flood's own clock: three weeks are left.
    {
      id: 'drain_warning', trigger: 'week', when: { ...XIAPI_STANDS, since: { flooded: 8 } },
      actions: [{ do: 'toast', text: 'The water is falling. In three weeks the plain is dry, and Yuan Shu can cross it. Take Xiapi before then.' }],
    },

    // Items obtainable: Liu Bei's swords, left behind the night Xiaopei fell.
    {
      id: 'find_twinswords', trigger: 'search', when: { city: 'xiaopei', owner: { xiaopei: 'player' }, serves: { liubei: 'player' } },
      actions: [{ do: 'item', item: 'twinswords', to: 'liubei' }, { do: 'toast', text: 'Treasure found in the ruins of the yamen at Xiaopei: Liu Bei\'s Twin Swords. He has them again.' }],
    },
    {
      id: 'find_twinswords_kept', trigger: 'search', when: { city: 'xiaopei', owner: { xiaopei: 'player' }, notServes: { liubei: 'player' } },
      actions: [{ do: 'item', item: 'twinswords' }, { do: 'toast', text: 'Treasure found in the ruins of the yamen at Xiaopei: Twin Swords.' }],
    },

    // Night Talks: a lantern on the map for one week.
    {
      id: 'night_one_eye', trigger: 'week', when: { flag: 'van_over', weekGte: 2 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xiahoudun'], effects: [{ loyalty: ['xiahoudun', 5] }, { deed: ['xiahoudun', 'Lost an eye, and did not send away the mirror'] }], lines: [
          ['narrator', 'It is night. Xiahou Dun has lost his left eye. He sits with his back to the lamp, so that nobody can see the bandage.'],
          ['caocao', 'The physicians say that you will not let them near you.'],
          ['xiahoudun', 'They told me to lie on my back for a month! I have lost an eye, Mengde, not a leg!'],
          ['caocao', 'There is a mirror in my tent, Yuanrang. Shall I have it taken away?'],
          ['xiahoudun', 'This morning I threw my own on the ground. ...No, leave yours where it is. A man should know his own face.'],
          ['caocao', 'It is the face of the man I trust more than any other. It has not changed.'],
        ] },
      ],
    },
    {
      id: 'night_guest', trigger: 'week', when: { flag: 'van_over', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'liubei'], effects: [{ loyalty: ['liubei', 5] }], lines: [
          ['narrator', 'It is night. Cao Cao has sent the servants away, and pours wine for Liu Bei with his own hand.'],
          ['caocao', 'You took Lu Bu in, Xuande, and he stole your province. Do you hate him?'],
          ['liubei', 'He was hungry, and I had a province. I should have known what a hungry man would do. I blame only myself.'],
          ['caocao', 'Any other man would have said yes at once. It makes me wonder what you say of me, when I am not there.'],
          ['liubei', 'I say that Lord Cao keeps a generous table.'],
          ['caocao', 'A careful answer. Then I shall go on feeding you, until you give me a careless one.'],
        ] },
      ],
    },
    {
      id: 'night_brothers', trigger: 'week', when: { flag: 'yide_back', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['guanyu', 'zhangfei'], effects: [{ loyalty: ['zhangfei', 5] }, { deed: ['zhangfei', "Told Guan Yu that he did not like living under Cao Cao's roof"] }], lines: [
          ['narrator', "It is night. The brothers are Cao Cao's guests now. Zhang Fei has lit a fire where none is allowed, and is cooking supper for Guan Yu."],
          ['zhangfei', 'Second brother, when Lu Bu is dead, do we go home?'],
          ['guanyu', 'We have no home now, Yide. We have our elder brother. Wherever he is, that is our home.'],
          ['zhangfei', "But he is at Cao Cao's table! I don't like this house. I don't like the host. I don't even like the wine!"],
          ['guanyu', 'Nor do I. But for now we need his roof over our heads. Eat. When the time comes, the three of us will leave together.'],
        ] },
      ],
    },
    {
      id: 'night_water', trigger: 'week', when: { flag: 'flood_begun' },
      actions: [
        { do: 'nighttalk', pair: ['guojia', 'xunyou'], effects: [{ bond: ['guojia', 'xunyou', 'friend'] }, { loyalty: ['guojia', 5] }], lines: [
          ['narrator', 'It is night. The engineers sing as they dig at the dyke. Guo Jia and Xun You, who planned the flood, sit above them, and do not sing.'],
          ['xunyou', 'You once gave our lord ten reasons why he would beat Yuan Shao. How many did you give him for this flood?'],
          ['guojia', 'Only one: it will work. I looked for a second, and I found none that I liked.'],
          ['xunyou', 'My uncle Xun Yu says that a plan with only one reason is the most dangerous kind.'],
          ['guojia', 'Your uncle is in Xuchang, with dry feet. Drink. Soon we shall be the men who won this war with two rivers.'],
          ['xunyou', 'And after that?'],
          ['guojia', 'After that, we shall be the men who drowned a city. I find that wine helps with both.'],
        ] },
      ],
    },
    {
      id: 'night_tent_door', trigger: 'week', when: { flag: 'van_over', weekGte: 6, memory: 'dianwei_lives' },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }], lines: [
          ['narrator', "It is night. Two giants guard the door of Cao Cao's tent now: Dian Wei on the left, and Xu Chu on the right."],
          ['dianwei', 'I never finished my fight with Lu Bu. At Puyang he had a bigger horse than mine.'],
          ['xuchu', 'Mmh. This time there is no dry ground for his horse to run on.'],
          ['caocao', 'Neither of you is to go looking for him. I thought once that I had lost Dian Wei, for a single night, and it aged me ten years.'],
          ['dianwei', 'Then we stay at the door, my lord. But what if he comes to us?'],
          ['xuchu', 'Mmh. Then he is ours.'],
        ] },
      ],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    lubu: {
      style: 'proud',
      start: ['You have spoiled my wine. Which of you is going to pay for it?', 'Cao Cao came all this way to see me. Let him look!'],
      idle: ['Is this all Cao Cao brought?'],
      duelStart: ['Lu Fengxian. You have heard the name, {foe}. Now hear the halberd.'],
      duelWin: ['Go and tell Cao Cao how that felt.'],
      vs: {
        caocao: { duelStart: ['Cao Cao! You took Yanzhou away from me. You will not take Xu!'] },
        liubei: { duelStart: ['Liu Bei! I lent you Xiaopei, and you lend your sword to Cao Cao?'] },
        zhangfei: { duelStart: ['You! You stole a hundred and fifty of my horses! I want them all back!'] },
        xiahoudun: { duelStart: ['You again? Did Puyang teach you nothing?'] },
        xuchu: { duelStart: ['So you are the farmer who guards Cao Cao. Go home and plough!'] },
        houcheng: { duelStart: ['You stole my horse! You should have run further away.'] },
      },
    },
    chengong: {
      style: 'wise',
      start: ['This was not my plan. He would not listen to my plan.'],
      idle: ['I gave Lu Bu three good plans this month. He has used none of them.'],
      duelWin: ['Go back and tell Cao Cao that I am still here.'],
      musou: ['This is the plan that nobody would listen to!'],
      vs: {
        caocao: { duelStart: ['Mengde! Nine people died at that farm. I think of them every night.'] },
      },
    },
    gaoshun: {
      style: 'steady',
      start: ['Close up. Forward.', 'Formation Breakers. Shields.'],
      idle: ['Nobody drinks until this is done.'],
      duelHit: ['A good blow. You will not land another.'],
      vs: {
        xiahoudun: { duelStart: ["So you lead Cao Cao's vanguard. You talk too much. Fight."] },
        zhangfei: { duelStart: ['I took Xiaopei from you once. You will not get it back.'] },
      },
    },
    zhangliao: {
      style: 'steady',
      start: ['Zhang Wenyuan is in your way. Come and ask him to move.'],
      idle: ['Lu Bu is my lord. I did not say he was a wise one.'],
      duelStart: ['Zhang Liao of Mayi. You will get a clean fight from me, {foe}.'],
      duelWin: ['Well fought. Go back and bind that.'],
      vs: {
        guanyu: { duelStart: ['Yunchang. I had hoped it would be someone else.'], duelWin: ['Up, Yunchang. I do not strike a man who is down.'] },
        caocao: { duelStart: ['Lord Cao. A pity the fire at Puyang was not bigger.'] },
      },
    },
    diaochan: {
      style: 'wise',
      start: ['Did you come all this way for me?'],
      idle: ['Shall I dance, or will you hurry?'],
      duelStart: ['Do you know how many great men have underestimated me, {foe}?'],
      duelWin: ['Was that all you wished to say?'],
      vs: {
        caocao: { duelStart: ['You went to kill Dong Zhuo once, and gave him a present instead, Lord Cao!'] },
      },
    },
    lulingqi: {
      style: 'fierce',
      start: ['I am Lu Bu\'s daughter. I ride my own horse!'],
      idle: ['I was not born to be the price of an army!'],
      duelStart: ['Lu Lingqi. My father taught me this, {foe}. Tell me if he taught me well.'],
      duelWin: ['Tell them the bride sends her regards.'],
    },
    caoxing: {
      duelStart: ['Cao Xing. I never miss twice, {foe}.'],
      vs: {
        xiahoudun: { duelHit: ['He does not stop. Why does he not stop?'] },
      },
    },
    haomeng: {
      start: ['Look alive, all of you. Lu Bu is watching, and he does not forgive twice.'],
    },
    wudun: {
      start: ['Taishan men hold what they are paid to hold!'],
      duelStart: ['Wu Dun. Zang Ba said stop you, {foe}. So stop.'],
    },
    chenglian: {
      duelStart: ['Cheng Lian. I rode with Lu Bu before he had a city, {foe}.'],
    },
    zangba: {
      style: 'steady',
      start: ['Taishan men! We never asked them to come. See them off!'],
      idle: ["I do not fight for other men's land. I only guard my own."],
    },
    sunguan: {
      start: ['At them, lads! They have brought their baggage!'],
      duelStart: ['Sun Guan of Taishan. Your purse or your head, {foe}.'],
    },
    houcheng: {
      duelStart: ['Hou Cheng. I bred the best horses in Bing, {foe}. Yours is lame.'],
      vs: {
        lubu: { start: ['You gave me fifty strokes, Lu Bu! Today you will feel mine!'], duelStart: ['I brought you wine, General, and you had me flogged. Now I bring you Cao Cao!'] },
      },
    },
    jiling: {
      style: 'steady',
      start: ['Huainan keeps its bargain. Forward!'],
    },
    xiahoudun: {
      style: 'fierce',
      start: ['Forward! I can see all that I need to see.'],
      idle: ['Keep your heads down and your feet moving.'],
      duelWin: ['Get up, or stay down. Be quick about it.'],
      vs: {
        lubu: { duelStart: ['Lu Bu. I told you at Puyang: next time it takes one.'] },
        gaoshun: { duelStart: ['You took a town from a man with no army. Try a field.'] },
      },
    },
    guanyu: {
      style: 'proud',
      start: ['Guan Yunchang is here. Stand aside, or stand ready.'],
      duelStart: ['Guan Yu of Hedong. Guard yourself, {foe}.'],
      duelWin: ['You fought with honour. Go.'],
      vs: {
        lubu: { duelStart: ['Lu Bu! My brother gave you shelter, and you took his province. I have come to take it back.'] },
        zhangliao: { duelStart: ['Wenyuan. Let it be a fair fight between us.'], duelWin: ['Go back to your lord, Wenyuan.'] },
      },
    },
    zhangfei: {
      style: 'fierce',
      start: ['Hah! Zhang Yide is back! Who wants to be first?', 'Big brother, you do the talking! I\'ll do the rest!'],
      idle: ['Is that all? I robbed better men than these in the hills!'],
      duelStart: ['Zhang Fei of Yan! Come here, {foe}, I have a spear to show you!'],
      vs: {
        lubu: { duelStart: ['Lu Bu! You took my big brother\'s town. I took your horses. Now I take the rest!'] },
        gaoshun: { duelStart: ['You! You are the one who took Xiaopei while I was not looking!'] },
      },
    },
    liubei: {
      style: 'steady',
      start: ['For the people of Xu. Forward, and spare who you can.'],
      idle: ['Stand together. I have lost this province twice. Not a third time.'],
      duelStart: ['Liu Bei, of the house of Han. I am sorry it has come to this, {foe}.'],
    },
    xunyou: {
      style: 'wise',
      start: ['The ground decides most battles. I have chosen this ground.'],
      duelStart: ['I had hoped to finish this with a map, {foe}.'],
    },
    chendeng: {
      style: 'wise',
      start: ['I flattered Lu Bu for a year. Nobody knows better what he is afraid of.'],
      vs: {
        lubu: { duelStart: ['General, for a year I told you what you liked to hear. None of it was true!'] },
      },
    },
    guojia: {
      style: 'wise',
      vs: {
        lubu: { start: ['Lu Bu is brave, and he has no plan. Let him come to us.'] },
        chengong: { duelStart: ['Your plans are as good as mine, Chen Gong. But my lord listens.'] },
      },
    },
    xuchu: {
      style: 'fierce',
      idle: ['Mmh. Is that Lu Bu? ...No. Is that one Lu Bu?'],
      vs: {
        lubu: { duelStart: ['Mmh. You called me a farmer. Farmers are good at digging holes for people.'] },
      },
    },
  },
};
