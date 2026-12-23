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
const THE_EYE = { at: 0.65, heal: 0.3, atk: 1.5, def: 1.25, secs: 35, zh: '拔矢啖睛', en: 'HE SWALLOWS THE EYE', line: 'My father\'s essence, my mother\'s blood. I will not throw it away!' };
// Gao Shun heals and hardens, and hits no harder: seven hundred men who close up and come on again.
const BREAKERS = { at: 0.5, heal: 0.2, atk: 1.1, def: 1.4, secs: 30, zh: '陷陣營', en: 'FORMATION BREAKERS', line: 'Close up. Forward.' };
// Lu Bu at White Gate Tower: the strongest second wind in the chapter.
const FLYING_GENERAL = { at: 0.45, heal: 0.15, atk: 1.25, def: 1.1, secs: 20, zh: '飛將', en: 'THE FLYING GENERAL', line: 'Who under heaven stands against Lu Fengxian? Come, all of you!' };
// ...and the second wind of whoever leads the assault: when he is nearly down, the other officers reach the wall.
// Live, Lu Bu's own halberd decides this fight (tools/campaign-battles.cjs): without this rally, and without the
// hunger and the lost sleep below, no single officer of Cao Cao's brings him down.
const ALL_TOGETHER = { at: 0.4, heal: 0.35, atk: 1.3, def: 1.3, secs: 30, zh: '眾將齊上', en: 'ALL TOGETHER', line: 'Up the ladders, all of you! He is one man, and he has not slept in a week!' };
const BOTH_DYKES = { sidyke: 'player', yidyke: 'player' };
const XIAPI_STANDS = { flag: 'flooded', owner: { xiapi: 'lubu' } };
// The last choice of the chapter (also offered again each week until it is made, so a reload cannot lose it).
const BOSHE_CHOICE = { do: 'choice', id: 'boshe', kind: 'reaction', place: 'xiapi',
  prompt: 'Chen Gong has named Lü Boshe before the whole army. How does Cao Cao answer him?',
  options: [
    { label: 'Own it', zh: '認', history: true, counsel: ['caocao', 'I said it, and I would say it again. The world has tried to wrong me ever since. It has not managed yet.'],
      effects: [{ flag: 'white_gate_done' }, { rep: { dread: 4 } },
        { annal: 'At White Gate Tower, Cao Cao owned the death of Lü Boshe before his officers.' }] },
    { label: 'Regret it', zh: '悔', counsel: ['caocao', 'I was afraid, and I killed a kind old man for it. I have not said so aloud in ten years. You are owed that.'],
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
    { id: 'qiao', name: 'Qiao', zh: '譙', lon: 115.15, lat: 33.6, size: 1, kind: 'city', role: 'farm', owner: 'wei', fort: 2 },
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
    dianwei_lives: { line: ['dianwei', 'I am at the tent door, my lord, as before. This time my halberds stay where I can see them.'] },
    ang_lives: { line: ['caoang', 'Father, I have a horse again, and I owe this army a river. Let me carry your orders to the van.'] },
    xiu_door_open: { line: ['guojia', 'Jia Xu has written again from Jing, my lord, to ask after your health. That is a man keeping a door oiled.'] },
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
    { id: 'sunguan', faction: 'lubu', city: 'langya', lv: 7, name: 'Sun Guan', zh: '孫觀', war: 70, lead: 62, int: 40, troops: ['sword', 'spear'], special: { name: 'Taishan Raiders', zh: '泰山群寇', kind: 'sweep', power: 0.85 }, look: { body: 'male', skin: '#c89068', ...LUBU, helm: 'bandana', hair: '#2a2018', beard: 'full', weapon: 'axe', mount: 'none', horse: '#6b4a2e', cape: false }, quote: 'The hills are ours. The plain is only where we shop.' },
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
      { type: 'captured', officer: 'caocao', text: 'Cao Cao has been taken. Lu Bu keeps Xu, and the north will be united by someone else, or by no one.' },
      // Two clocks, and neither runs while the story makes the player wait (December 17: with one limit at week 24,
      // a player who took the second dyke after week 19 flooded the city, was told to wait for a way in, and lost).
      // The thaw: Yuan Shu marches when it comes. It is held while both dykes are Cao Cao's with the engineers at
      // work (three weeks: a dyke lost after the thaw must be back by the end of that week), and over once the
      // rivers are turned.
      { type: 'deadline', week: 24, unless: [{ flag: 'flooded' }, { flag: 'flood_begun', owner: BOTH_DYKES }],
        short: 'the thaw comes (week 24 ends) and the rivers are not turned, unless both dykes are yours and the engineers are digging',
        text: 'The thaw has come, and the rivers still run past Xiapi. Yuan Shu marches north to his new kinsman, and Cao Cao must go home.' },
      // The flood: it stands ten weeks, and no relief can cross it. The way in is found in its second week, so
      // eight weeks are left for the assault, however late the rivers were turned.
      { type: 'deadline', after: 'flooded', weeks: 10, unless: 'xiapi_fallen', short: 'the flood drains away (week {week} ends) and Xiapi still stands',
        text: 'The rivers fall back into their beds, and Xiapi still stands. Yuan Shu crosses the drying plain to his new kinsman, and Cao Cao must go home.' },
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
      { when: { choice: { flood: 1, boshe: 1 } }, text: 'Xiapi is taken by water, after three days of warning, and Lu Bu dies at White Gate Tower. Cao Cao says aloud what he did to Lü Boshe, and weeps for Chen Gong at the foot of the stairs. Xu province remembers both.' },
      { when: { choice: { boshe: 1 } }, text: 'Xiapi is drowned in a night, and Lu Bu dies at White Gate Tower. Before the block, Cao Cao says aloud that Lü Boshe was a wrong. Chen Gong goes down the stairs all the same. It is the only apology Cao Cao ever makes.' },
      { when: { choice: { flood: 1 } }, text: 'Xiapi is taken by water, after three days of warning, and Lu Bu dies at White Gate Tower. Cao Cao owns every word Chen Gong throws at him, and weeps for him anyway. The people on the high ground watch, and do not know what to call him.' },
      'Xiapi is drowned in a night and taken in a season. Lu Bu, whom no one could beat on a field, dies bound beside a river. Cao Cao owns every word Chen Gong throws at him, and weeps for him anyway.',
    ],
    defeat: 'Lu Bu still sits between his two rivers, and Yuan Shu comes north to his new kinsman. History loses the man who would have united the north.',
    teaser: 'In Xuchang, the Emperor writes a letter in his own blood and sews it into a jade belt. Liu Bei signs it. In the north, Yuan Shao counts seven hundred thousand men. Listen to the next chapter: Battle of Guandu.',
  },

  events: [
    // 1. ev_open: Xiaopei has fallen, and Liu Bei comes to Cao Cao with nothing.
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '198, autumn. Lu Bu has stolen Xu province from Liu Bei, the man who gave him shelter, and sits in Xiapi between two rivers.',
          'His general Gao Shun has stormed Xiaopei. In one night Liu Bei has lost his town, his family and both his brothers.',
          'He rides into Cao Cao\'s camp at Pengcheng alone, with nothing left to offer but his name.',
        ] },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['liubei', 'I have lost a province twice, Lord Cao, and my brothers once. I come to you with empty hands.'],
          ['xunyou', 'Liu Bei is a hero who has not yet found his ground, my lord. Some here would rather he never found it.'],
          ['guojia', 'Kill one man who came to you for shelter, and every able man in the realm will look for another door.'],
        ] },
        { do: 'choice', id: 'xuande', kind: 'decision', place: 'pengcheng',
          prompt: 'Liu Bei has come to Cao Cao with nothing. How is he received?',
          options: [
            { label: 'Honour him', zh: '禮', history: true, counsel: ['guojia', 'Give him men and grain, and let the realm watch you do it. That is worth more than his head.'],
              effects: [{ flag: 'xuande_honoured' }, { remember: 'xuande_honoured' }, { rep: { virtue: 3 } }, { loyalty: ['liubei', 5] },
                { annal: 'Cao Cao received Liu Bei with honour at Pengcheng, and gave him men and grain.' }],
              actions: [{ do: 'supply', food: -30 }, { do: 'toast', text: 'Liu Bei is given a full command, and 30 food from the army\'s stores.' }] },
            { label: 'Keep him close', zh: '防', counsel: ['xunyou', 'Feed him at your own table, my lord, and give him few men. A guest you can see is a guest you can stop.'],
              effects: [{ flag: 'xuande_watched' }, { rep: { dread: 2 } }, { loyalty: ['liubei', -5] },
                { annal: 'Cao Cao kept Liu Bei at his own table at Pengcheng, and gave him few men.' }],
              actions: [{ do: 'losses', officer: 'liubei', troops: 0.55 }, { do: 'toast', text: 'Liu Bei dines at Cao Cao\'s table and commands half a company.' }] },
          ] },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Sit, Xuande. Now: Lu Bu. Xiaopei bars the north road, and two dykes guard the plain before Xiapi.'],
          ['xiahoudun', 'Gao Shun is camped outside Xiaopei with his Formation Breakers. Give me the van and a day, my lord.'],
          ['caocao', 'Take it, Yuanrang. Break his camp, and do not chase him under his own archers.'],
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
          ['narrator', 'The road to Xiaopei. Gao Shun\'s men stand in black lacquer, shields locked. Behind them a captain of archers picks his mark.'],
          ['xiahoudun', 'Gao Shun! You took a town from a man with no army. Come and take a field from one who has.'],
          ['caoxing', 'The one in front, with the horns on his helmet. Leave him to me.'],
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
        { do: 'look', officer: 'xiahoudun', set: { eyepatch: true }, special: { name: 'One-Eyed Fury', zh: '獨眼怒斬', kind: 'sweep', power: 1.2 }, quote: 'My eye was a gift from my parents, and I took it back!' },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['narrator', 'Cao Xing\'s arrow took Xiahou Dun in the left eye. He pulled out the shaft, and the eye came with it.'],
          ['xiahoudun', 'Essence of my father, blood of my mother. I will not throw it away.'],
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
          ['caoxing', 'He ate it. He ate it and he is still coming. Back! Back behind the wall!'],
          ['narrator', 'Gao Shun gives the ground without hurry, and shuts the gates of Xiaopei behind his last man.'],
        ] },
      ],
    },
    {
      id: 'van_lost', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight', loser: 'xiahoudun' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['narrator', 'The van falls back on Pengcheng with its general tied to his saddle. Gao Shun does not follow. He has a wall to keep.'],
        ] },
      ],
    },
    {
      id: 'van_after', trigger: 'battle_end', when: { att: 'xiahoudun', def: 'gaoshun', flag: 'van_fight' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Yuanrang. Sit down before you fall down. The physicians are waiting.'],
          ['xiahoudun', 'Let them wait, my lord. One eye is enough to find Lu Bu. Xiaopei, the dykes, and then the city.'],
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
          ['caoxing', 'You. I put an arrow through your head. Why are you still on a horse?'],
          ['xiahoudun', 'You took an eye. I have come for the hand that drew the bow.'],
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
        { do: 'dialogue', lines: [['xiahoudun', 'One for one. We are even now, and I am the one still riding.']] },
        { do: 'effects', list: [{ deed: ['xiahoudun', 'Rode down Cao Xing, the archer who took his eye'] }] },
      ],
    },

    // 3. The brothers come back. Guan Yu in week 2 (with a cup of wine, if Hulao is remembered).
    {
      id: 'guanyu_returns', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'join', officer: 'guanyu', faction: 'player', city: 'pengcheng', troops: 0.75 },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['narrator', 'A rider on a tall horse comes in from the north with forty men behind him, and a blade no one else in the camp can lift.'],
          ['guanyu', 'Elder brother. Xiaopei fell around me, and I cut my way out in the dark. Forgive me that I come without Yide.'],
          ['liubei', 'You came, Yunchang. That is the first good news I have had since the gate broke.'],
          ['caocao', 'Guan Yunchang. I have wanted that blade on my side of a field since Sishui. Welcome.'],
        ] },
        { do: 'toast', text: '<b>Guan Yu</b> has joined you at Pengcheng, with the Green Dragon Blade.' },
      ],
    },
    {
      id: 'guanyu_wine', trigger: 'week', when: { week: 2, memory: 'wine_warm' },
      actions: [
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['caocao', 'Bring him wine. Warm, as it was at Sishui. He will remember the cup.'],
          ['guanyu', 'I remember it, my lord. It had not cooled when I came back for it.'],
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
          ['narrator', 'A black-bearded man comes down from the Mangdang hills at the head of a band of very frightened robbers.'],
          ['zhangfei', 'Hah! You in the town! Tell my big brother Zhang Yide is back, and he has brought Lu Bu\'s supply carts with him.'],
          ['zhangfei', 'A month I robbed them from the hills. Now: where is Lu Bu? I owe him for this town.'],
        ] },
        { do: 'toast', text: '<b>Zhang Fei</b> has joined you at Xiaopei, with the Serpent Spear and 40 food from Lu Bu\'s carts.' },
      ],
    },

    // 4. ev_chendeng: the ruse. Lu Bu's own columns meet each other in the dark, and Chen Deng rides to Pengcheng.
    {
      id: 'chendeng_ruse', trigger: 'week', when: { week: 3, owner: { xiapi: 'lubu' } },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['narrator', 'Chen Deng of Guangling has served Lu Bu for a year, and has written to Cao Cao for most of it.'],
          ['chendeng', 'General, Cao Cao\'s van is strung out along the river road. Ride tonight and you will catch it asleep.'],
          ['lubu', 'Tonight? Good. Lu Bu rides.'],
          ['narrator', 'To Zhang Liao\'s riders on the river road he sends other word: Cao Cao comes tonight, in the dark. Strike first.'],
          ['chengong', 'Our own men, General. He had us kill our own men at midnight, and then he rode out of the gate.'],
          ['lubu', 'Lu Bu fed that man at his own table. Find him!'],
        ] },
        { do: 'flag', set: 'river_road' },
        { do: 'losses', officers: ['lubu', 'zhangliao', 'haomeng', 'chenglian', 'wudun'], troops: 0.8 },
        { do: 'join', officer: 'chendeng', faction: 'player', city: 'pengcheng', troops: 0.9 },
        { do: 'supply', food: 50 },
        { do: 'dialogue', place: 'pengcheng', lines: [
          ['chendeng', 'Chen Deng of Guangling, my lord, a year late. I told him once he was a tiger to be fed. I did not say by whom.'],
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
          ['narrator', 'The Formation Breakers: seven hundred men who drill as one, in black lacquer. They do not shout.'],
          ['caocao', 'That is Gao Shun. He never drinks and never boasts. Lu Bu has one officer like that, and does not listen to him.'],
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
          ['zhangliao', 'Lord Cao let me walk away from Hulao. I pay that kind of debt in clean fighting. Ask me for nothing else while Lu Bu lives.'],
        ] },
      ],
    },
    {
      id: 'yunchang_wenyuan', trigger: 'battle_start', when: { any: [{ att: 'guanyu', def: 'zhangliao' }, { att: 'zhangliao', def: 'guanyu' }] },
      actions: [
        { do: 'dialogue', lines: [
          ['guanyu', 'Wenyuan. You are too good a man to drown for Lu Bu.'],
          ['zhangliao', 'And you are too good a man to carry Cao Cao\'s spears, Yunchang. Yet here we both stand.'],
          ['guanyu', 'Then let us do it properly.'],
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
          ['guanyu', 'Go back to your lord, Wenyuan. I will not take a man like you with a rope.'],
          ['zhangliao', 'I will remember who said that, Yunchang, and where.'],
        ] },
        { do: 'effects', list: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { deed: ['guanyu', 'Beat Zhang Liao on the dyke, and let him ride away'] }] },
      ],
    },

    // 6. ev_flood_unlock: the dykes. The first one taken explains the puzzle; both held brings the plan and its choice.
    {
      id: 'first_dyke', trigger: 'capture', when: { to: 'player', notFlag: 'flood_begun', any: [{ city: 'sidyke' }, { city: 'yidyke' }] },
      actions: [
        { do: 'dialogue', lines: [
          ['xunyou', 'One dyke, my lord. From the top of it you can see Xiapi, lower than the river. Whoever holds both banks holds the city\'s throat.'],
        ] },
        { do: 'toast', text: 'One dyke taken. Hold both the Si and the Yi dykes at once, and the engineers can turn the rivers on Xiapi.' },
      ],
    },
    {
      id: 'flood_plan', trigger: 'capture', when: { to: 'player', owner: BOTH_DYKES, notFlag: 'flood_begun' },
      actions: [
        { do: 'dialogue', place: 'sidyke', lines: [
          ['narrator', 'From the dykes the whole plain lies open: Xiapi on its low ground, and the Si and the Yi running high on either hand.'],
          ['guojia', 'Lu Bu is brave and has no plan. Chen Gong has plans and is not heard. Strike before the one learns to listen.'],
          ['xunyou', 'His horsemen own the dry ground. So take the ground away. Cut both dykes, and let the rivers do the siege.'],
          ['liubei', 'There are forty thousand households behind that wall, Lord Cao. The water will not ask which of them serve Lu Bu.'],
        ] },
        { do: 'choice', id: 'flood', kind: 'decision', place: 'sidyke',
          prompt: 'Both dykes are held. How are the rivers turned on Xiapi?',
          options: [
            { label: 'Break them unannounced', zh: '決', history: true, counsel: ['guojia', 'By night, my lord, and with no warning. A flood that is expected is only a wet road.'],
              effects: [{ flag: 'flood_begun' }, { flag: 'flood_sudden' }, { rep: { dread: 4 } },
                { annal: 'Cao Cao cut the Si and Yi dykes by night, and gave Xiapi no warning.' }] },
            { label: 'Warn the city first', zh: '告', counsel: ['liubei', 'Shoot a letter over the wall: three days for the people to reach high ground. It costs you surprise, and nothing else.'],
              effects: [{ flag: 'flood_begun' }, { flag: 'flood_warned' }, { remember: 'warned_xiapi' }, { rep: { virtue: 4 } }, { loyalty: ['liubei', 5] },
                { annal: 'Cao Cao gave the people of Xiapi three days to reach high ground before he cut the dykes.' }] },
          ] },
        { do: 'dialogue', place: 'sidyke', lines: [
          ['caocao', 'Engineers to both banks. Three weeks of digging, and no one sleeps who holds a spade. Hold these dykes until it is done.'],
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
          ['chengong', 'General, take the horse and camp outside the walls. I hold the city. He cannot strike one of us without baring his back to the other.'],
          ['lubu', 'That is well said, Gongtai. Lu Bu rides out tomorrow.'],
          ['diaochan', 'And if Chen Gong shuts the gate behind my lord? Whose officer was he, before he was yours?'],
          ['diaochan', 'Who stands between your household and the river, when you are a hundred li away?'],
          ['lubu', 'Hm. Lu Bu stays. Red Hare walks on water as on a road. What is there to fear?'],
          ['chengong', 'Then we shall all die here, and there will not even be dry ground to bury us in.'],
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
          ['narrator', 'Lu Bu sends to Yuan Shu for help. Yuan Shu answers: first send the daughter you promised my son. Then I send an army.'],
          ['lubu', 'Then Lu Bu will carry her to him. Wrap her in silk and armour, and tie her to my back.'],
          ['lulingqi', 'I can ride, Father. I can fight. I do not need to be carried like a quilt.'],
          ['lubu', 'Tonight you are not a soldier. Tonight you are a treaty. Hold on.'],
          ['narrator', 'The second watch. The water gate opens, and Red Hare comes out at a run with a bundle of silk behind the saddle.'],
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
          ['narrator', 'An arrow cuts the silk at his shoulder. Lu Bu looks back once at the girl, and turns Red Hare for the gate.'],
          ['lubu', 'Lu Bu fears no man on that field. But he will not carry her through it.'],
          ['lulingqi', 'You should have let me ride, Father. Then they would have had two of us to stop.'],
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
          ['narrator', 'Red Hare goes through the picket line like a thrown spear. Days later Lu Bu rides home alone, and a column from Huainan follows him in.'],
          ['jiling', 'Ji Ling, with three thousand men from Shouchun. My master keeps a bargain, once the bride has arrived.'],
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
          ['chengong', 'They are cutting the dykes, General. In a week this city is a lake. Send every rider you have at those banks, tonight.'],
          ['lubu', 'For once, Gongtai, Lu Bu hears you. Go. All of them.'],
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
          'The last bank goes at midnight. The Si and the Yi leave their beds together, and walk across the plain toward Xiapi.',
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
          ['chengong', 'He did not even send a herald. That is Mengde: the quickest road, and never mind who is standing on it.'],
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
          ['narrator', 'For three days the people of Xiapi have carried their children to the high ground east of the wall. The soldiers used the days too.'],
          ['chengong', 'He warned them. Mengde warned them. I wonder which of his guests taught him that, and how long the lesson will last.'],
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
          ['narrator', 'Lu Bu sees his own face in a mirror, grey with wine and bad sleep, and forbids wine in the city on pain of death.'],
          ['houcheng', 'General, I won back fifteen stolen horses. The men brewed a little to mark it. I bring you the first jars, before any of us drinks.'],
          ['lubu', 'Lu Bu forbids wine, and you brew it? You plot against me, all of you. Fifty strokes!'],
          ['songxian', 'He brought it to you first, General. He asked your leave.'],
          ['weixu', 'Fifty strokes for a loyal man. And Cao Cao\'s water rises a hand each day.'],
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
          ['narrator', 'Night. A man with a flogged back swims a red horse across the flood to Cao Cao\'s lines.'],
          ['houcheng', 'Hou Cheng, my lord. This is Red Hare. He knows the causeway under the water: I only held on. Follow his road, and it is dry to the knee.'],
          ['houcheng', 'Song Xian and Wei Xu keep the White Gate. When it is open, they will raise a white flag.'],
          ['xiahoudun', 'A white flag on a gate. My lord, we were shown one of those at Puyang.'],
        ] },
        { do: 'toast', text: 'Treasure: <b>Red Hare</b> is in your treasury, and Hou Cheng has come over. Lu Bu fights on a lesser horse.' },
        { do: 'toast', text: 'The causeway is found: the roads from both dykes into Xiapi are open.' },
        { do: 'choice', id: 'white_flag', kind: 'decision', place: 'xiapi',
          prompt: 'Song Xian and Wei Xu offer to open the White Gate. Does Cao Cao trust the flag?',
          options: [
            { label: 'Go in by the flag', zh: '信', history: true, counsel: ['xunyou', 'At Puyang the letter came from strangers. This one comes with his horse. No one sends Red Hare as bait.'],
              effects: [{ flag: 'flag_trusted' }, { annal: 'Cao Cao trusted the white flag on the gate of Xiapi.' }] },
            { label: 'Trust no gate', zh: '疑', counsel: ['xiahoudun', 'Keep the horse and thank the man. But we go in over the wall we choose, my lord, not through the door they choose.'],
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
          ['dianwei', 'My lord. All autumn I have stood at your tent door, and no one has come to it. Lu Bu is over that water.'],
          ['caocao', 'You want to leave my door, to knock on his.'],
          ['dianwei', 'Xu Chu can hold a door. At Puyang Lu Bu had the bigger horse. Now he has none. Let me go up the wall.'],
          ['xuchu', 'Mmh.'],
          ['caocao', 'Go, then. And this time, keep your halberds where you can see them.'],
        ] },
        { do: 'effects', list: [{ deed: ['dianwei', 'Left the tent door for the White Gate'] }] },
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
          ['narrator', 'Rain on the flood. Rafts and ladders go in across the drowned fields, toward a wall that stands in its own reflection.'],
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
          ['narrator', 'A white flag stands on the White Gate. Inside, Lu Bu sleeps sitting up in a chair, and his halberd leans against the wall.'],
          ['songxian', 'The halberd first. Quietly. Then the ropes.'],
          ['narrator', 'The ropes are not tight enough. Lu Bu wakes with a man on each arm, throws them both, and finds the gate already open.'],
          ['lubu', 'My halberd. Who has my halberd? No matter. Lu Bu needs no halberd for the likes of you!'],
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
          ['narrator', 'White Gate Tower, above the flood. Cao Cao sits with Liu Bei beside him. The prisoners are brought up one at a time.'],
          ['lubu', 'The ropes are too tight. Loosen them a little.'],
          ['caocao', 'A tiger must be tied tightly.'],
        ] },
      ],
    },
    {
      id: 'gongtai_speaks', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'Gongtai. You have kept well, since we parted?'],
          ['chengong', 'Your heart was crooked, Mengde, so I left you. I have seen nothing since to make me sorry.'],
          ['caocao', 'You left me for Lu Bu. Look where his straight heart has brought you.'],
          ['chengong', 'He would not listen. But he never killed a household that gave him supper. Do you remember Lü Boshe?'],
          ['narrator', 'Ten years ago, fleeing Dong Zhuo, Cao Cao killed his father\'s sworn brother Lü Boshe and all his house, on a suspicion. Chen Gong saw it.'],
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
          ['chengong', 'You went back and buried them. I held the lantern. In ten years I have not known what to do with that, Mengde.', { mood: 'grave' }],
          ['caocao', 'Nor have I.', { mood: 'grave' }],
        ] },
      ],
    },
    // What Puyang's opening choice left behind (chapter 2), before his last word.
    {
      id: 'gongtai_river_stopped', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', memory: 'xu_answered' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'In Xu you stopped at the river, when Xiahou Dun stood in your road. I remember that. It is why I am still speaking to you.'],
        ] },
      ],
    },
    {
      id: 'gongtai_river_ran', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', memory: 'xu_unanswered' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['chengong', 'The Si river ran slow with the dead of Xu, Mengde. It runs under this tower. Look down at it before you look at me.'],
        ] },
      ],
    },
    {
      id: 'gongtai_last_word', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'Enough of the past. Live, Gongtai, and serve me again. If you will not, what becomes of your mother?'],
          ['chengong', 'I have an old mother. A ruler who claims to govern by filial piety will not need me to ask twice.'],
          ['narrator', 'He walks down the stairs to the block without being led. Cao Cao rises, and follows him to the foot of the tower, weeping.'],
          ['caocao', 'Take his mother and his household to Xuchang. Keep them in comfort all their lives. The man who neglects it answers to me.'],
        ] },
      ],
    },
    {
      id: 'fengxian_last_word', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['lubu', 'Lord Cao. The man you feared was Lu Bu, and Lu Bu is yours. Let me lead your horsemen, and the realm is as good as won.'],
          ['caocao', 'Xuande. What do you say?'],
          ['liubei', 'Does my lord not remember Ding Yuan, and Dong Zhuo?'],
          ['lubu', 'Big-eared bandit! You are the one who cannot be trusted!'],
          ['narrator', 'They take him down from the tower. He is still shouting about a halberd he once shot at a camp gate, and what Liu Bei owes him for it.'],
          ['narrator', 'Lu Bu, whom no one beat on any field, dies at White Gate Tower with the flood still standing in the streets.'],
        ] },
      ],
    },
    // Gao Shun, if he is a prisoner (he may have died earlier, or sworn to Cao Cao).
    {
      id: 'gaoshun_silent', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { gaoshun: 'captive' } },
      actions: [
        { do: 'status', officer: 'gaoshun', status: 'dead' },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'Gao Shun. Have you anything to say?'],
          ['narrator', 'Gao Shun says nothing. He looks once at the banner of the Formation Breakers, lying in the mud below, and then at the stairs.'],
          ['caocao', 'No. I did not think so. He was the best of them, and Lu Bu never once did as he advised.'],
        ] },
      ],
    },
    // Zhang Liao: saved by Guan Yu's plea, if Guan Yu is there to kneel; spared by Cao Cao alone if not.
    {
      id: 'wenyuan_plea', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, serves: { guanyu: 'player' } },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'xiapi', troops: 0.6 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['caocao', 'This one I know.'],
          ['zhangliao', 'We met at Puyang, in the fire. A pity it was not bigger. You would not be sitting in that chair.'],
          ['narrator', 'Cao Cao draws his sword. Liu Bei catches his arm, and Guan Yu goes down on both knees on the wet boards.'],
          ['guanyu', 'I know Wenyuan for a man of loyalty and honour. I will answer for him with my own life.'],
          ['caocao', 'I know it too. I was only testing him.'],
          ['narrator', 'He cuts the ropes himself, and puts his own coat round Zhang Liao\'s shoulders.'],
          ['zhangliao', 'Lu Bu is dead, and I owe him nothing more. Lord Cao: you will not need to tie me twice.'],
        ] },
        { do: 'effects', list: [{ bond: ['guanyu', 'zhangliao', 'friend'] }, { deed: ['guanyu', 'Knelt for Zhang Liao at White Gate Tower'] },
          { annal: 'Zhang Liao was spared at White Gate Tower on Guan Yu\'s plea, and swore to Cao Cao.' }] },
      ],
    },
    {
      id: 'wenyuan_spared', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, notServes: { guanyu: 'player' } },
      actions: [
        { do: 'join', officer: 'zhangliao', faction: 'player', city: 'xiapi', troops: 0.6 },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['zhangliao', 'We met at Puyang, in the fire. A pity it was not bigger. You would not be sitting in that chair.'],
          ['caocao', 'A man who says that with a rope on his neck is worth more than the lord who owned him. Cut him loose.'],
          ['zhangliao', 'Lu Bu is dead, and I owe him nothing more. Lord Cao: you will not need to tie me twice.'],
        ] },
        { do: 'effects', list: [{ annal: 'Zhang Liao was spared at White Gate Tower, and swore to Cao Cao.' }] },
      ],
    },
    {
      id: 'wenyuan_debt_paid', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zhangliao: 'captive' }, memory: 'zhangliao_spared' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['zhangliao', 'At Hulao you let me go, and I called it a debt. Today it is paid, and I am still standing here. Make of that what you will.'],
        ] },
      ],
    },
    {
      id: 'zangba_submits', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', status: { zangba: 'captive' } },
      actions: [
        { do: 'join', officer: 'zangba', faction: 'player', city: 'langya', troops: 0.7 },
        { do: 'dialogue', place: 'langya', lines: [
          ['zangba', 'Zang Ba of Taishan. I followed Lu Bu because he asked nothing of me. I hear you ask a great deal, and pay for it.'],
          ['caocao', 'Keep Langya, and keep the coast road quiet. That is all I ask of you this year.'],
        ] },
      ],
    },
    // Zhang Fei, if Xiaopei was never retaken: he comes down from the hills when he hears.
    {
      id: 'yide_late', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen', notFlag: 'yide_back' },
      actions: [
        { do: 'join', officer: 'zhangfei', faction: 'player', city: 'xiaopei', troops: 0.75 },
        { do: 'dialogue', place: 'xiaopei', lines: [
          ['zhangfei', 'Hah! Big brother! I come down from the hills to hit Lu Bu, and you have finished with him already? You might have waited.'],
        ] },
      ],
    },
    {
      id: 'household', trigger: 'capture', when: { city: 'xiapi', to: 'player', flag: 'xiapi_fallen' },
      actions: [
        { do: 'dialogue', place: 'xiapi', lines: [
          ['diaochan', 'They say Cao Mengde collects swords, and horses, and other men\'s households. Which am I to be?'],
          ['narrator', 'No one on the tower answers her. Lu Bu\'s household is sent to Xuchang under guard, and the histories lose sight of her there.'],
        ] },
        { do: 'dialogue', place: 'xiapi', lines: [
          ['guojia', 'Xu province is yours, my lord. Between the Yellow River and the Huai, no one is left who dares to face you.'],
          ['caocao', 'Then it is time to go home, and ask the Emperor what he thinks of his loyal minister.'],
          ['narrator', 'In Xuchang, the Emperor has been thinking of little else. He has a letter to write, and a jade belt to hide it in.'],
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
        { do: 'nighttalk', pair: ['caocao', 'xiahoudun'], effects: [{ loyalty: ['xiahoudun', 5] }, { deed: ['xiahoudun', 'Kept the mirror'] }], lines: [
          ['narrator', 'Night. Xiahou Dun sits with his back to the lamp, so that the bandage is in shadow.'],
          ['caocao', 'The physicians say you will not let them near you.'],
          ['xiahoudun', 'They want me on my back for a month. Lu Bu will not wait a month.'],
          ['caocao', 'There is a mirror in my tent, Yuanrang. Shall I have it taken away?'],
          ['xiahoudun', 'Leave it. A man should know his own face. I will get used to this one.'],
          ['caocao', 'It is the face of the man I trust at my back. It has not changed.'],
        ] },
      ],
    },
    {
      id: 'night_guest', trigger: 'week', when: { flag: 'van_over', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'liubei'], effects: [{ loyalty: ['liubei', 5] }], lines: [
          ['narrator', 'Night. Cao Cao has sent the servants away, and pours for his guest with his own hand.'],
          ['caocao', 'You lost Xu to Lu Bu, Xuande. Do you hate him?'],
          ['liubei', 'He was hungry, and I had a province. I should have known what a hungry man does. I blame my own judgment.'],
          ['caocao', 'I ask every man that question. Most say yes at once. You are the first to make me wonder what you would say of me.'],
          ['liubei', 'That my lord sets a generous table.'],
          ['caocao', 'A careful answer. I shall have to keep feeding you until I get a careless one.'],
        ] },
      ],
    },
    {
      id: 'night_brothers', trigger: 'week', when: { flag: 'yide_back', weekGte: 4 },
      actions: [
        { do: 'nighttalk', pair: ['guanyu', 'zhangfei'], effects: [{ loyalty: ['zhangfei', 5] }, { deed: ['zhangfei', 'Did not like the house, and said so'] }], lines: [
          ['narrator', 'Night. Zhang Fei is cooking something he will not name, over a fire he should not have lit.'],
          ['zhangfei', 'Second brother. When Lu Bu is dead, do we go home?'],
          ['guanyu', 'We have no home, Yide. We have elder brother. Where he sits, that is the house.'],
          ['zhangfei', 'He sits at Cao Cao\'s table. I do not like the house.'],
          ['guanyu', 'Nor do I. But the roof is sound, and it is raining. Eat. We will speak of doors when the weather turns.'],
        ] },
      ],
    },
    {
      id: 'night_water', trigger: 'week', when: { flag: 'flood_begun' },
      actions: [
        { do: 'nighttalk', pair: ['guojia', 'xunyou'], effects: [{ bond: ['guojia', 'xunyou', 'friend'] }, { loyalty: ['guojia', 5] }], lines: [
          ['narrator', 'Night on the dyke. Below, the engineers sing to keep time. The two men who planned it are not singing.'],
          ['xunyou', 'You once gave him ten reasons he would beat Yuan Shao. How many did you give him for this?'],
          ['guojia', 'One. It works. I could not think of a second that I liked.'],
          ['xunyou', 'My uncle Wenruo says a plan that needs no second reason is the most dangerous kind.'],
          ['guojia', 'Your uncle is in Xuchang, with dry feet. Drink. Tomorrow we are the men who ended a war in two weeks.'],
          ['xunyou', 'And the day after?'],
          ['guojia', 'The day after, we are the men who did this. I find the wine helps with both.'],
        ] },
      ],
    },
    {
      id: 'night_tent_door', trigger: 'week', when: { flag: 'van_over', weekGte: 6, memory: 'dianwei_lives' },
      actions: [
        { do: 'nighttalk', pair: ['caocao', 'xuchu'], effects: [{ loyalty: ['xuchu', 5] }], lines: [
          ['narrator', 'Night. There are two shapes at the door of Cao Cao\'s tent now. They have divided it without a word: left post, right post.'],
          ['dianwei', 'Lu Bu is the one man I never finished with. At Puyang he was on a bigger horse.'],
          ['xuchu', 'Mmh. This time he has no dry ground to run it on.'],
          ['caocao', 'Neither of you goes looking for him. I lost one of you for a single night, once, and it aged me ten years.'],
          ['dianwei', 'Then we stay at the door, my lord. But if he comes to the door?'],
          ['xuchu', 'Mmh. Then he is ours.'],
        ] },
      ],
    },
  ],

  // Banter for the battle scene (js/banter.js SPECIAL format) for this chapter's speakers.
  banter: {
    lubu: {
      style: 'proud',
      start: ['Lu Bu is here. Who is first?', 'Two rivers and one Lu Bu. It is enough.'],
      idle: ['Is this all Cao Cao brought?', 'Chen Gong frets. Lu Bu fights. See which of us is right.'],
      duelStart: ['Lu Fengxian. You have heard the name, {foe}. Now hear the halberd.'],
      duelWin: ['Tell Cao Cao the water changed nothing.'],
      duelHit: ['You touched Lu Bu. Remember it. It will not happen twice.'],
      musou: ['No one under heaven is my equal!'],
      vs: {
        caocao: { duelStart: ['Cao Cao! At Puyang I tapped your helmet and let you pass. Not today.'] },
        liubei: { duelStart: ['Liu Bei. I shot a halberd at a hundred and fifty paces to save your neck. This is my thanks?'] },
        guanyu: { duelStart: ['The bearded one. At Hulao it took three of you.'] },
        zhangfei: { duelStart: ['The loud one. You stole my horses. Lu Bu has not forgotten.'] },
        xiahoudun: { duelStart: ['One eye? Then Lu Bu will stand where you can see him.'] },
        xuchu: { duelStart: ['The farmer again. Did Cao Cao feed you well?'] },
        houcheng: { duelStart: ['The horse thief. You should have swum further.'] },
      },
    },
    chengong: {
      style: 'wise',
      start: ['Hold the walls. It is the one plan he has let me keep.'],
      idle: ['I gave him three plans this month. We are using none of them.', 'Mengde always takes the quickest road. Watch the quick road.'],
      duelStart: ['I am a strategist, {foe}. If you can reach me, the battle is already lost.'],
      duelWin: ['Go back and tell him I am still here.'],
      musou: ['The plan no one would hear!'],
      vs: { caocao: { duelStart: ['Mengde. I cut your ropes once, at Zhongmou. I have had ten years to regret it.'] } },
    },
    gaoshun: {
      style: 'steady',
      start: ['Close up. Forward.', 'Formation Breakers. Shields.'],
      idle: ['Hold the line. No one drinks until the wall is safe.', 'Dress the ranks.'],
      duelStart: ['Gao Shun. That is all you need to know, {foe}.'],
      duelWin: ['Next.'],
      duelHit: ['Noted.'],
      musou: ['Formation Breakers, through them!'],
      vs: { xiahoudun: { duelStart: ['Cao Cao\'s vanguard. You talk more than I was told.'] }, zhangfei: { duelStart: ['I took Xiaopei from you. I will keep it from you.'] } },
    },
    zhangliao: {
      style: 'steady',
      start: ['Zhang Wenyuan holds this bank. Come and ask for it.', 'Riders, with me. We do not give up a dyke to men on foot.'],
      idle: ['Lu Bu is my lord. I did not say he was a wise one.', 'Hold. Let them come onto the wet ground.'],
      duelStart: ['Zhang Liao of Mayi. You will get a clean fight from me, {foe}.'],
      duelWin: ['Well fought. Go back and bind that.'],
      musou: ['Liao is coming!'],
      vs: {
        guanyu: { duelStart: ['Yunchang. I had hoped it would be someone else.'], duelWin: ['Rise, Yunchang. I will not take you with a rope either.'] },
        caocao: { duelStart: ['Lord Cao. A pity the fire at Puyang was not bigger.'] },
      },
    },
    diaochan: {
      style: 'wise',
      start: ['Did you come all this way through the water for me?'],
      idle: ['Who taught you to fight a lady, and was he ashamed?', 'Shall I dance, or will you hurry?'],
      duelStart: ['Do you know how many great men have underestimated me, {foe}?'],
      duelWin: ['Was that all you wished to say?'],
      vs: { caocao: { duelStart: ['Lord Cao. Is it true you can never pass a locked door?'] } },
    },
    lulingqi: {
      style: 'fierce',
      start: ['I am Lu Bu\'s daughter. I ride my own horse!'],
      idle: ['I was not born to be a treaty.'],
      duelStart: ['Lu Lingqi. My father taught me this, {foe}. Tell me if he taught me well.'],
      duelWin: ['Tell them the bride sends her regards.'],
    },
    caoxing: {
      start: ['Pick your mark. One arrow each.'],
      duelStart: ['Cao Xing. I never miss twice, {foe}.'],
      vs: { xiahoudun: { duelStart: ['The one with the horns. I have an arrow with your name on it.'], duelHit: ['He does not stop. Why does he not stop?'] } },
    },
    haomeng: {
      start: ['Hold the bank. Lu Bu is watching, and he does not forgive twice.'],
      duelStart: ['Hao Meng. I back the strong, {foe}. Show me that is you.'],
    },
    wudun: {
      start: ['Taishan men hold what they are paid to hold!'],
      duelStart: ['Wu Dun. Zang Ba said hold the bank, {foe}.'],
    },
    chenglian: {
      start: ['Bingzhou riders! Off the dyke and into them!'],
      duelStart: ['Cheng Lian. I rode with Lu Bu before he had a city, {foe}.'],
    },
    zangba: {
      style: 'steady',
      start: ['Taishan men! This is our hill. Let them climb it.'],
      idle: ['I serve no one\'s province. I keep my own.'],
      duelStart: ['Zang Ba. I have held these hills against better than you, {foe}.'],
    },
    sunguan: {
      start: ['Down from the rocks, lads! They have brought their baggage!'],
      duelStart: ['Sun Guan of Taishan. Your purse or your head, {foe}.'],
    },
    houcheng: {
      start: ['Fifty strokes I took for him. Let us see who is flogged today.'],
      duelStart: ['Hou Cheng. I know every gate of that city, {foe}.'],
      vs: { lubu: { duelStart: ['General. I brought you wine, and you gave me the rod. Now I bring you Cao Cao.'] } },
    },
    jiling: {
      style: 'steady',
      start: ['Huainan keeps its bargain. Forward!'],
      duelStart: ['Ji Ling, and a trident of fifty jin. Come, {foe}.'],
    },
    xiahoudun: {
      style: 'fierce',
      start: ['Give me the van!', 'Forward. I have seen all I need to see.'],
      idle: ['Faster. My lord is watching.', 'Keep your heads down and your feet moving.'],
      duelStart: ['Xiahou Yuanrang. Look at me while I do this, {foe}.'],
      duelWin: ['Get up, or stay down. I have a city to take.'],
      musou: ['Out of my road!'],
      vs: { lubu: { duelStart: ['Lu Bu. I told you at Puyang: next time it takes one.'] }, gaoshun: { duelStart: ['You took a town from a man with no army. Try a field.'] } },
    },
    guanyu: {
      style: 'proud',
      start: ['Guan Yunchang is here. Stand aside, or stand ready.'],
      idle: ['I fight for my elder brother. Today that road runs through you.'],
      duelStart: ['Guan Yu of Hedong. Guard yourself, {foe}.'],
      duelWin: ['You fought with honour. Go.'],
      musou: ['Green Dragon, rise!'],
      vs: { lubu: { duelStart: ['Lu Bu. Xu province was lent to you. I have come for the debt.'] }, zhangliao: { duelStart: ['Wenyuan. Let us do it properly.'], duelWin: ['Go back to your lord, Wenyuan.'] } },
    },
    zhangfei: {
      style: 'fierce',
      start: ['Hah! Zhang Yide is back! Who wants to be first?', 'Big brother, you talk. I will knock on the gate!'],
      idle: ['Is that all? I robbed better men than these in the hills!'],
      duelStart: ['Zhang Fei of Yan! Come here, {foe}, I have a spear to show you!'],
      duelWin: ['Hah! Next!'],
      musou: ['Serpent Spear!'],
      vs: { lubu: { duelStart: ['Lu Bu! You took my big brother\'s town. I took your horses. Now I take the rest!'] }, gaoshun: { duelStart: ['You! You are the one who took Xiaopei while I was not looking!'] } },
    },
    liubei: {
      style: 'steady',
      start: ['For the people of Xu. Forward, and spare who you can.'],
      idle: ['Stand together. I have lost this province twice. Not a third time.'],
      duelStart: ['Liu Bei, of the house of Han. I am sorry it has come to this, {foe}.'],
      vs: { lubu: { duelStart: ['Fengxian. I gave you a roof, and you took the house.'] } },
    },
    xunyou: {
      style: 'wise',
      start: ['The ground decides most battles. I have chosen this ground.'],
      idle: ['Wait for the water. It is the only soldier who never tires.'],
      duelStart: ['I had hoped to finish this with a map, {foe}.'],
    },
    chendeng: {
      style: 'wise',
      start: ['I fed the tiger for a year. I know when it is hungry.'],
      duelStart: ['Chen Deng of Guangling. You were told I was a clerk, {foe}. So was Lu Bu.'],
      vs: { lubu: { duelStart: ['General. You said you were a tiger. I said tigers must be kept hungry. Do you remember?'] } },
    },
    guojia: {
      style: 'wise',
      start: ['He is brave and has no plan. Let him be brave at us.'],
      idle: ['They are braver than they are patient. Wait for it.'],
      duelStart: ['I am ill and I dislike exercise, {foe}. Let us be quick.'],
      vs: { chengong: { duelStart: ['The man with the plans. A pity no one listened. I am listened to.'] } },
    },
    xuchu: {
      style: 'fierce',
      start: ['Mmh! Time to fight!', 'Fight first. Eat after.'],
      idle: ['Wet feet. I do not like wet feet.'],
      duelStart: ['Xu Zhongkang of Qiao! Come here, {foe}!'],
      duelWin: ['Mmh. Too light, {foe}.'],
      musou: ['The Mad Tiger! Out of my way!'],
      vs: { lubu: { duelStart: ['Mmh. You called me a farmer. Farmers know how to dig a ditch for a man.'] } },
    },
  },
};
