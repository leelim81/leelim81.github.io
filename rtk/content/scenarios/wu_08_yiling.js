// Chronicle, Wu path, Chapter 8: "The Fire at Yiling" (221-229 AD). The last page of the Path of Wu.
// Two men bring Zhang Fei's head to Wu in a sack. Zhuge Jin goes to ask for peace, and an envoy goes to Wei and
// kneels for a title. Gan Ning gets up out of a sick bed. The blade that was Guan Yu's meets Guan Yu's son. A
// scholar is given a sword, and the old generals are given to him with it. He waits. It gets hot. Seven hundred li
// of camps burn in a night; the stones on the river bank move about; the north comes in by three roads, and goes
// home again. Then a man of forty-eight puts on a crown, and a boy of nine asks him what he paid for it.
//
// Flags: king_over · ganning_over · blade_over · sword (Lu Xun commands) · scorn_over · woods (the camps have moved
// under the trees) · fire_done (the west is open) · maze_over · three_roads (Wei comes) · wall_over · north_gone ·
// baidi_over · wu_empire (won).
import { CAST, TREASURE, who } from '../cast.js';

const WU = { armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16', plume: '#ff9a8a' };
const SHU = { armor: '#2f7a4a', trim: '#c9b45a', cloth: '#1f4a30', plume: '#8fe0a0' };
const WEI = { armor: '#2a5cb0', trim: '#d4af37', cloth: '#1d2f55', plume: '#8fb6ff' };

// 1. The crows at Fuchi: Gan Ning, who ought to be in bed.
const CROW_FIGHT = { do: 'fight', att: 'shamoke', def: 'ganning', road: ['wuling', 'yidao'] };
// 2. The blade comes home: Pan Zhang, and the boy whose father it belonged to.
const BLADE_FIGHT = { do: 'fight', att: 'guanxing', def: 'panzhang', road: ['longcamp', 'xiaoting'] };
// 3. Seven hundred li of fire.
const FIRE_FIGHT = { do: 'fight', att: 'luxun', def: 'liubei', road: ['xiaoting', 'longcamp'], sup: { luxun: ['zhuran', 'handang'], liubei: ['fengxi', 'zhangnan'] } };
// 4. A man in white, out of the smoke.
const WHITE_FIGHT = { do: 'fight', att: 'zhaoyun', def: 'zhoutai', road: ['wuxia', 'zigui'], sup: {} };
// 5. Zhu Ran on the wall, with five thousand men who can stand up.
const WALL_FIGHT = { do: 'fight', att: 'caozhen', def: 'zhuran', road: ['xiangyang', 'jiangling'], sup: { caozhen: ['zhanghe'] } };

const BELLS = { at: 0.3, heal: 0.2, atk: 1.3, def: 1.2, secs: 25, zh: '錦帆不落', en: 'THE LAST SAIL', line: 'Listen! That is me! That is what it sounds like!' };
const SPOILS = { at: 0.5, heal: 0.2, atk: 1.25, def: 1.25, secs: 25, zh: '不還', en: 'NOT GIVEN BACK', line: 'It is mine! My lord gave it to me! Nobody takes it off me!' };
const TORCH = { at: 0.6, heal: 0.35, atk: 1.45, def: 1.35, secs: 40, zh: '火攻', en: 'NOW', line: 'Now. All of it. Now!' };
const OAK = { at: 0.3, heal: 0.15, atk: 1.25, def: 1.25, secs: 25, zh: '不退', en: 'NOT ONE STEP', line: 'I know you. The road is shut.' };
const CHANGSHAN = { at: 0.6, heal: 0.2, atk: 1.3, def: 1.2, secs: 30, zh: '常山趙子龍', en: 'ZHAO ZILONG OF CHANGSHAN', line: 'Seven times in and seven times out, General. This makes eight.' };
const STONE = { at: 0.3, heal: 0.2, atk: 1.25, def: 1.4, secs: 35, zh: '堅壁', en: 'STILL HERE', line: 'Beat the drum. Beat it as if there were fifty thousand of us.' };

const WON = [
  { do: 'date', year: 229, season: 'Summer' },
  { do: 'camera', city: 'jiangling', distance: 40 },
  { do: 'narrate', lines: [
    'The fourth month of 229. A yellow dragon has been seen in the river, and a phoenix on the bank. The scribes had been told to expect it.',
    'Sun Quan is forty-eight. Wei has an emperor, and Shu has an emperor. At Wuchang they have built a platform.',
  ] },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['zhangzhao', 'Your Majesty! On this day of all days, let an old minister set out the achievements of...'],
    ['sunquan', 'Lord Zhang, if I had listened to you at Red Cliffs, I would be begging for my dinner in Xuchang today.', { mood: 'wry' }],
    ['narrator', 'The old man goes down on the ground, sweating. The lord of Wu helps him up again. He laughs, but he has waited twenty years to say it.'],
    ['sunquan', 'Without Zhou Gongjin I would not be here. Zijing saw this very platform, on a day when I had only asked him for a drink.', { mood: 'grave' }],
    ['luxun', 'And General Lü, Majesty.', { mood: 'grave' }],
    ['sunquan', 'And Ziming. And Xingba, and my brother, and Father. ...There are a great many people not here, Boyan.', { mood: 'grief' }],
  ] },
  { do: 'narrate', lines: ['The guests go home. The lamps are put out, all but one. The crown is on the table, and the new Emperor of Wu sits and looks at it.'] },
  { do: 'dialogue', place: 'jiangling', lines: [
    ['sunquan_boy', 'It is goods.', { mood: 'grave' }],
    ['sunquan', 'I know what it is. I was the one who said so.', { mood: 'wry' }],
    ['sunquan_boy', 'It was a good price for a crown, was it? You used to be careful.'],
    ['sunquan', 'Father. My brother. Zhou Yu, and Lu Su, and Lü Meng. A friend who lent me his boats, and a friend who lent me his son. My sister.', { mood: 'grave' }],
    ['sunquan', 'And Jing, twice.', { mood: 'grief' }],
    ['sunquan_boy', 'And what did we get?'],
    ['sunquan', 'The river. ...It is all still here, you know. Everything from the gorges to the sea. Nobody ever took it from us. Not one of them.', { mood: 'grave' }],
    ['narrator', 'The boy thinks about it for some time. He has always been fair about money.'],
    ['sunquan_boy', 'You had better look after it, then.', { mood: 'wry' }],
  ] },
  { do: 'effects', list: [{ annal: '229. Sun Quan took the title of Emperor at Wuchang, the last of the three to do it, and moved his court home to Jianye by the river.' }] },
  { do: 'flag', set: 'wu_empire' },
];

const SAY = (when, text) => ({ when, text });

export default {
  id: 'wu_08_yiling',
  path: 'wu',
  chapter: 8,
  title: 'The Fire at Yiling',
  zh: '火燒連營',
  year: 221,
  season: 'Summer',
  player: 'wu',
  act: { n: 4, zh: '三分天下', en: 'Three Thrones' },
  // the novel's own chapter 84
  couplet: { zh: '陸遜營燒七百里　孔明巧布八陣圖', en: 'Lu Xun burns seven hundred li of camps. Kongming lays out eight formations in stone.' },
  blurb: 'The First Emperor of Shu is coming down the river for his brother, with everything he has. Wu has a scholar, a sword, and a long hot summer.',
  region: { lon: [108.0, 113.6], lat: [27.7, 32.7] },
  camera: { city: 'xiaoting', distance: 60 },
  resources: { gold: 260, food: 520 },
  castleScale: 0.78,
  ending: { victory: { zh: '三國鼎立', city: 'jiangling' }, defeat: { zh: '江陵失守', city: 'jiangling' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Quan', title: 'House of Wu', zh: '吳', ruler: 'sunquan', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'jiangling', ai: 'player' },
    shu: { id: 'shu', name: 'Liu Bei', title: 'Emperor of Shu-Han', zh: '蜀', ruler: 'liubei', color: '#2fa84f', color2: '#8fe0a0', major: true, capital: 'zigui', ai: 'aggressive', aggression: 0.75, graceWeeks: 7, maxPlans: 1, maxAttackers: 2 },
    wuman: { id: 'wuman', name: 'Shamoke', title: 'King of the Wuling Hills', zh: '蠻', ruler: 'shamoke', color: '#7a8a3a', color2: '#c8d060', major: false, capital: 'wuling', ai: 'normal', aggression: 0.2, graceWeeks: 8, maxPlans: 1, maxAttackers: 1 },
    wei: { id: 'wei', name: 'Cao Pi', title: 'Emperor of Wei', zh: '魏', ruler: 'caopi', color: '#2f6fd6', color2: '#8fb6ff', major: true, capital: 'xiangyang', ai: 'normal', aggression: 0, graceWeeks: 99, maxPlans: 1, maxAttackers: 2 },
  },
  relations: [['shu', 'wuman', 'ally'], ['wu', 'wei', 'neutral'], ['wei', 'shu', 'hostile']],

  cities: [
    { id: 'jiangling', name: 'Jiangling', zh: '江陵', lon: 112.35, lat: 30.45, size: 3, kind: 'city', role: 'metro', owner: 'wu', fort: 5 },
    { id: 'gongan', name: 'Gong\'an', zh: '公安', lon: 112.3, lat: 29.5, size: 1, kind: 'city', role: 'granary', owner: 'wu', fort: 3 },
    { id: 'xiaoting', name: 'Xiaoting', zh: '猇亭', lon: 111.3, lat: 30.05, size: 1, kind: 'camp', role: 'camp', owner: 'wu', fort: 5 },
    { id: 'yidao', name: 'Yidao', zh: '夷道', lon: 111.1, lat: 29.1, size: 1, kind: 'city', role: 'city', owner: 'wu', fort: 4 },
    { id: 'yiling', name: 'Yiling', zh: '夷陵', lon: 111.0, lat: 31.05, size: 1, kind: 'city', role: 'gate', owner: 'wu', fort: 4 },
    { id: 'longcamp', name: 'The Long Camp', zh: '連營', lon: 110.15, lat: 29.95, size: 2, kind: 'camp', role: 'barracks', owner: 'shu', fort: 5 },
    { id: 'zigui', name: 'Zigui', zh: '秭歸', lon: 109.95, lat: 31.05, size: 1, kind: 'city', role: 'granary', owner: 'shu', fort: 5 },
    { id: 'wuxia', name: 'Wu Gorge', zh: '巫峽', lon: 109.1, lat: 30.35, size: 1, kind: 'camp', role: 'gate', owner: 'shu', fort: 4 },
    { id: 'baidi', name: 'Baidi', zh: '白帝城', lon: 108.7, lat: 31.2, size: 2, kind: 'city', role: 'city', owner: 'shu', fort: 5 },
    { id: 'wuling', name: 'Wuling', zh: '武陵', lon: 111.3, lat: 28.15, size: 1, kind: 'city', role: 'village', owner: 'wuman', fort: 3 },
    { id: 'xiangyang', name: 'Xiangyang', zh: '襄陽', lon: 112.25, lat: 31.95, size: 2, kind: 'city', role: 'city', owner: 'wei', fort: 5 },
  ],
  // The roads west are Lu Xun's to open, and he does not open them until he can smell the pine trees.
  roads: [
    ['jiangling', 'gongan'], ['jiangling', 'xiaoting'], ['jiangling', 'yiling'], ['gongan', 'xiaoting'], ['gongan', 'yidao'], ['xiaoting', 'yidao'], ['xiaoting', 'yiling'],
    ['xiaoting', 'longcamp', { lock: 'fire_done', by: 'shu' }], ['yidao', 'longcamp', { lock: 'fire_done', by: 'shu' }], ['yiling', 'zigui', { lock: 'fire_done', by: 'shu' }],
    ['longcamp', 'zigui', { lock: 'fire_done', by: 'shu' }], ['longcamp', 'wuxia', { lock: 'fire_done', by: 'shu' }], ['zigui', 'wuxia', { lock: 'fire_done', by: 'shu' }],
    ['wuxia', 'baidi', { lock: 'never', by: 'shu' }], ['zigui', 'baidi', { lock: 'never', by: 'shu' }],
    ['yidao', 'wuling', { lock: 'fire_done', by: 'wuman' }], ['jiangling', 'xiangyang', { lock: 'never', by: 'wei' }],
  ],

  officers: [
    { ...CAST.sunhuan, faction: 'wu', city: 'yidao', lv: 22 },
    { ...CAST.zhuran, faction: 'wu', city: 'jiangling', lv: 24, elusive: true },
    { ...CAST.handang, faction: 'wu', city: 'xiaoting', lv: 24, elusive: true },
    { id: 'zhoutai', faction: 'wu', city: 'xiaoting', lv: 25, elusive: true },
    { ...CAST.panzhang, faction: 'wu', city: 'xiaoting', lv: 24, elusive: true, items: ['greendragon'] },
    { ...CAST.xusheng, faction: 'wu', city: 'yiling', lv: 24 },
    { ...CAST.dingfeng, faction: 'wu', city: 'yiling', lv: 24, elusive: true },
    { id: 'ganning', faction: 'wu', city: 'yidao', lv: 25, elusive: true, quote: 'I am not ill. I am lying down. There is a difference.' },
    { id: 'luxun', faction: null, status: 'hidden', city: 'xiaoting', lv: 25, elusive: true, find: 'story', quote: 'I am only a scholar. My lord has asked me to carry something heavy, and I am carrying it.' },
    { ...CAST.lingtong, faction: null, status: 'hidden', city: 'jiangling', lv: 24, find: 'story' },
    { id: 'sunquan', faction: null, status: 'hidden', city: 'jiangling', lv: 24, elusive: true, find: 'story' },
    { ...CAST.zhugejin, faction: null, status: 'hidden', city: 'jiangling', lv: 21, find: 'story' },
    { ...CAST.zhangzhao, faction: null, status: 'hidden', city: 'jiangling', lv: 20, find: 'story' },
    { id: 'sunshangxiang', faction: null, status: 'hidden', city: 'jiangling', lv: 22, find: 'story' },
    // Shu: the old man in white, and the sons
    { id: 'liubei', faction: 'shu', city: 'longcamp', lv: 26, hold: true, elusive: true, quote: 'We said the same day of the same month. I am already two years late.' },
    { ...CAST.guanxing, faction: 'shu', city: 'longcamp', lv: 24, elusive: true },
    { ...CAST.zhangbao2, faction: 'shu', city: 'longcamp', lv: 24, elusive: true },
    { ...CAST.fengxi, faction: 'shu', city: 'longcamp', lv: 23 },
    { ...CAST.zhangnan, faction: 'shu', city: 'longcamp', lv: 23 },
    { ...CAST.chengji, faction: 'shu', city: 'zigui', lv: 23, hold: true },
    { ...CAST.wuban, faction: 'shu', city: 'zigui', lv: 24 },
    { ...CAST.maliang, faction: 'shu', city: 'wuxia', lv: 21, hold: true, elusive: true },
    { id: 'zhaoyun', faction: null, status: 'hidden', city: 'baidi', lv: 27, elusive: true, find: 'story' },
    { ...CAST.shamoke, faction: 'wuman', city: 'wuling', lv: 24, elusive: true },
    // Wei, waiting to see who is left
    { id: 'caopi', faction: null, status: 'hidden', city: 'xiangyang', lv: 24, find: 'story' },
    { ...CAST.caozhen, faction: 'wei', city: 'xiangyang', lv: 25, elusive: true },
    { id: 'zhanghe', faction: 'wei', city: 'xiangyang', lv: 26, elusive: true },
  ],
  npcs: [
    who('sunquan_boy', 'wu', 'A voice'), who('lvfan', 'wu'), who('fanqiang', 'wu'), who('huangchengyan'),
    { id: 'kanze', name: 'Kan Ze', zh: '闞澤', faction: 'wu', look: { body: 'slim', skin: '#d9a77f', ...WU, helm: 'scholar', hair: '#2a2018', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'zhaozi', name: 'Zhao Zi', zh: '趙咨', faction: 'wu', look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'cap', hair: '#1a1410', beard: 'short', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'xingzhen', name: 'Xing Zhen', zh: '邢貞', faction: 'wei', look: { body: 'heavy', skin: '#e3b48c', ...WEI, helm: 'cap', hair: '#1a1410', beard: 'goatee', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
    { id: 'dengzhi', name: 'Deng Zhi', zh: '鄧芝', faction: 'shu', look: { body: 'male', skin: '#e3b48c', ...SHU, helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true } },
  ],

  items: ['greendragon', TREASURE.gudingdao,
    { id: 'commandsword', name: 'Sword of Command', zh: '尚方寶劍', stat: 'lead', bonus: 6, desc: 'Sun Quan\'s own. "Inside the palace, I give the orders. Outside it, you do." It has never been out of the scabbard.' }],
  treasury: [],

  // The Envoys page (js/envoys.js): officers of Shu can be won over, and Cao Pi can be asked for an alliance from
  // Zhao Zi's embassy (`king`) to the fire. Wei ends it itself when it comes by three roads.
  envoys: { spy: { not: ['guanxing', 'zhangbao2', 'maliang', 'chengji', 'zhanghe', 'caozhen'] }, ally: { wei: { from: 'king_over', until: 'fire_done', base: 0.4,
    where: { en: 'Luoyang', zh: '洛陽' },
    talk: [ // (how the hall opens; the plea, the adviser, and the answer follow: js/envoytalk.js)
      [['caopi', 'And how many men has the King of Wu who can answer me like this?'], ['envoy', 'Of the really clever ones, eighty or ninety, Your Majesty. My sort come by the cartload. We measure them with a bushel.']],
      [['caopi', 'Does your King read at all, out there on his river?'], ['envoy', 'Ten thousand ships, Your Majesty, and a book open in whichever one he is on. He reads for the use of it. He leaves the commas to others.']],
      [['caopi', 'I could march on the south tomorrow morning. Tell me why I should not.'], ['envoy', 'A great country has armies to send, and a small one has walls. Liu Bei is looking at ours now, Your Majesty, from seven hundred li of tents.']],
    ],
    gain: 'Cao Pi would mass his men on Liu Bei\'s northern side.',
    why: [{ flag: 'king_knelt', v: 0.2, text: 'You knelt for his title' }, { flag: 'king_standing', v: -0.2, text: 'You read his letter standing up' }] } } },

  objectives: {
    text: 'Liu Bei is coming for his brother. Hold Xiaoting, Yidao, and Yiling.',
    win: [{ type: 'flag', flag: 'wu_empire', towns: ['longcamp', 'zigui'], text: 'Burn the Long Camp, send the north home, and see Wu made an empire' }],
    lose: [
      { type: 'lose_city', city: 'jiangling', text: 'Jiangling has fallen. Everything Lü Meng spent his life on is gone, and the river below it is wide, and quiet, and open all the way to Jianye.' },
      { type: 'lose_city', city: 'xiaoting', notFlag: 'fire_done', text: 'The line is broken at Xiaoting. The old man in white rides through the gap, and behind him are seven hundred li of tents that nobody ever set light to.' },
      { type: 'deadline', week: 36, unless: 'wall_over', text: 'Cao Pi has grown tired of waiting to see which of them is left. The north is over the river by all three roads, and there is nobody to meet it.' },
    ],
  },
  difficulty: { easy: { enemyPower: 0.9 }, normal: { enemyPower: 1.04 }, hard: { enemyPower: 0.96 } },

  story: {
    victory: 'Three thrones, and the river between them. It took three generations of one family, and nearly all of their friends. Wu was the last of the three to have a crown, and it will be the last to lose it.',
    teaser: 'So ends the Path of Wu. In the west a man with a feather fan has started a letter that begins: "The First Emperor died with his work half done."',
    defeat: 'He had come for his brother, and he had come a very long way. In the end there was no one in Wu who could think of what to say to him.',
  },

  onMemory: {
    guan_boxed: { line: ['zhugejin', 'We sent the head to Cao Cao, my lord. Liu Bei has had his brother carved in aloes wood, and talks to him at dinner. He knows who sent it.'] },
    guan_buried: { line: ['zhugejin', 'They say that Liu Bei wept when he heard how you buried his brother, my lord. And then he asked how far it was to Jiangling.'] },
    beacons_dark: { line: ['narrator', 'The towers on the river have been put back in order. The men in them are Wu\'s now, and look at every merchant twice.'] },
    feud_ended: { line: ['narrator', 'Gan Ning has not been well since the spring. Ling Tong sends over soup, and a note to say that he is not worried.'] },
  },

  finale: {
    zh: '終章', title: 'The Last Page',
    open: 'The Storyteller turns back through the book, and reads out what this telling of it kept.',
    verses: [
      [SAY({ memory: 'zumao_lives' }, 'It began with a red scarf at Luyang. Zu Mao wore it into the trees so that his lord could live, and in this telling he walked out again.'),
        SAY({}, 'It began with a red scarf at Luyang. Zu Mao wore it into the trees so that his lord could live, and nobody ever found the scarf.')],
      [SAY({ memory: 'false_oath' }, 'In a well at Luoyang there was a stone. A boy of nine said that it was goods, not a crown. His father swore a false oath on it, and sailed.'),
        SAY({ memory: 'quan_heeded' }, 'In a well at Luoyang there was a stone. A boy of nine said that it was goods, not a crown, and for once in his life his father listened.'),
        SAY({}, 'In a well at Luoyang there was a stone, and a boy of nine who said that it was goods, not a crown.')],
      [SAY({ memory: 'tiger_stood' }, 'On Mount Xian the Tiger was still on his feet when the torches came round the hill. He was dead by morning. They remembered the feet.')],
      [SAY({ memory: 'huangzu_freed' }, 'They sent Huang Zu home free before they asked for anything, and a child went and brought his father back.'),
        SAY({ memory: 'quan_xiangyang' }, 'A child of nine walked into Xiangyang by himself, and brought his father home.')],
      [SAY({ memory: 'promise_kept' }, 'Sun Ce let a prisoner walk away on his word. The whole camp stood round a pole and watched the shadow. He was back at noon.')],
      [SAY({ memory: 'zhoutai_scars' }, 'At Xuancheng there was half a wall, and a man with no shirt on who stood in the other half.')],
      [SAY({ memory: 'yuji_spared' }, 'The Little Conqueror listened to his mother once, about a holy man. It did not save him. It was still a good thing to have done.'),
        SAY({}, 'The Little Conqueror had never been caught. He was twenty-five, and out by himself, and there were three of them.')],
      [SAY({ memory: 'jing_lent' }, 'After the fire on the great river they lent Jing to a friend, and meant it kindly.'),
        SAY({ memory: 'jing_grudged' }, 'After the fire on the great river they lent Jing to a friend, and wrote down the date.'),
        SAY({}, 'After the fire on the great river there were three pieces on the board, and nobody could take any of them back.')],
      [SAY({ memory: 'feud_ended' }, 'Gan Ning had killed Ling Tong\'s father. He pulled Ling Tong out of the river all the same, and there were two cups on the table after that.'),
        SAY({ memory: 'feud_open' }, 'Gan Ning had killed Ling Tong\'s father. Sun Quan kept a river between them, and neither of them ever crossed it.')],
      [SAY({ memory: 'zhoutai_cup' }, 'Sun Quan counted Zhou Tai\'s scars in front of the whole army, and poured a cup for each. It was a very long dinner.')],
      [SAY({ memory: 'beacons_dark' }, 'Lü Meng crossed to Jing in a white robe, and not one beacon was lit. He is still the only man who ever did it.'),
        SAY({}, 'Lü Meng took Jing back. He had promised to do it that year, and he did not have another one.')],
      [SAY({ memory: 'guan_boxed' }, 'They sent Guan Yu\'s head north in a good box. Everyone who opened that box was ill afterward.'),
        SAY({ memory: 'guan_buried' }, 'They buried Guan Yu whole, under pines, and the lord of Wu took off his hat in the snow.')],
      [SAY({ flag: 'king_standing' }, 'When Wei sent him a king\'s hat, Sun Quan read the letter standing up.'),
        SAY({ flag: 'king_knelt' }, 'When Wei sent him a king\'s hat, Sun Quan knelt for it, and used the time that it bought.')],
      [SAY({ flag: 'baidi_wrote' }, 'And when the old man in white was dying at Baidi, a letter came from Wu. He had somebody read it to him twice.'),
        SAY({}, 'And one hot night a scholar whom nobody had heard of set fire to seven hundred li of tents.')],
    ],
    // Two things that were said of Sun Quan: by his brother, dying, and by the historian, long afterwards
    judgement: {
      order: ['quan_heeded', 'huangzu_freed', 'quan_xiangyang', 'promise_kept', 'yuji_spared', 'feud_cooled', 'jing_lent', 'feud_ended', 'zhoutai_cup', 'guan_buried'],
      chaos: ['false_oath', 'feud_open', 'jing_grudged', 'beacons_dark', 'guan_boxed'],
      lead: 4,
      tellings: {
        order: { zh: '舉賢任能　各盡其心', en: 'In choosing good men, and having the best of them, I am not your equal', text: 'His brother said it, dying, and it was the truest thing he ever said. They gave him everything they had, and thought that it was their own idea.' },
        chaos: { zh: '屈身忍辱　任才尚計', en: 'He bent his back, bore his insults, used his men, and loved a plan', text: 'The historian wrote that of him long afterwards. He bent lower than either of the others. He is also the one who was still standing.' },
        both: { zh: '生子當如孫仲謀', en: 'If one must have a son, let him be like Sun Zhongmou', text: 'Cao Cao said it, looking at his ships. He had twenty-five sons. The Storyteller has always thought that it was the saddest thing the old man ever said.' },
      },
    },
    close: 'So ends the path of Wu. A father, two brothers, and a river. The realm has three thrones now, and the water goes past all of them.',
    seal: '吳',
  },

  events: [
    // ───────── two men with a sack ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '221. Cao Pi has ended the Han. In Chengdu, Liu Bei puts on an emperor\'s robe, and over it a coat of white, for his brother Guan Yu.',
          'Zhang Fei must have white banners for the whole army in three days. He tells two of his captains. It cannot be done in three days.',
          'He has them flogged. That night he is drunk, and sleeps with his eyes open. The two captains stand by the bed for a long time, to be sure.',
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['fanqiang', 'Fan Qiang and Zhang Da, my lord, of Langzhong. We have brought a present.', { mood: 'grave' }],
          ['narrator', 'It is in a sack, and wet through. Even with its eyes open like that, nobody can doubt who it was.'],
          ['sunquan', 'He had two brothers, and now both of them are dead, and each time the head has come through my house.', { mood: 'grave' }],
          ['zhangzhao', 'Seven hundred thousand men, they say, my lord. It is not true. But it is what they say, and they all want to come.'],
        ] },
        { do: 'choice', id: 'sack', kind: 'decision', place: 'jiangling',
          prompt: 'Zhang Fei\'s killers want a reward. Liu Bei is already on the river. What does Sun Quan do with them?',
          options: [
            { label: 'Send them back, with the head', zh: '還', set: 'sack_returned', history: true, counsel: ['zhugejin', 'In a cage, my lord, and the head in cedar wood. And let me take them, and offer him his wife, and Jing, and anything else we have.'],
              effects: [{ rep: { virtue: 3 } }, { annal: 'Sun Quan sent Zhang Fei\'s killers back in a cage, and offered Liu Bei Jing and his wife. Liu Bei kept the cage, and sent back the offer.' }],
              actions: [
                { do: 'losses', officers: ['zhangbao2'], troops: 0.75 },
                { do: 'dialogue', place: 'longcamp', lines: [
                  ['zhugejin', 'Your Majesty, here are the men. Here is Lady Sun, if you will have her back, and here is Jing. The thief of the Han is in the north.'],
                  ['liubei', 'You are Kongming\'s brother, or you would not be going home. Tell Sun Quan to wash his neck.', { mood: 'angry' }],
                  ['zhangbao2', 'Leave those two with me.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'Zhang Bao takes his father home to be buried, and half of his men go with him.' },
              ] },
            { label: 'Hang them here, tonight', zh: '誅', set: 'sack_hanged', counsel: ['lvfan', 'They killed their own general in his bed, my lord. Pay them for it, and which of your captains will you dare turn your back on?'],
              effects: [{ loyalty: ['zhoutai', 4] }, { loyalty: ['handang', 4] }, { annal: 'The men who murdered Zhang Fei came to Wu for a reward. Sun Quan had them hanged before supper, and sent the head home in cedar.' }],
              actions: [
                { do: 'rally', in: ['xiaoting', 'yidao', 'yiling'], faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['sunquan', 'You killed him asleep. I have been afraid of that man for twenty years, and nobody in Wu ever thought of that.', { mood: 'grave' }],
                  ['handang', 'I fought beside him at Hulao, my lord, when your father was alive. He was very loud. I am glad you did that.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'The old soldiers approve: fresh ranks along the line.' },
              ] },
          ] },
        // Zhang Bao stays by the old man; it is Feng Xi, Zhang Nan, and Guan Xing who come down to the ditch
        { do: 'ai', faction: 'shu', holds: ['liubei', 'zhangbao2'] },
        { do: 'objective', text: 'Liu Bei is coming down the gorges. Hold Xiaoting, Yidao, and Yiling, and keep the men fed.' },
      ],
    },
    // ───────── a hat from the north ─────────
    {
      id: 'king', trigger: 'week', when: { week: 2 },
      actions: [
        { do: 'flag', set: 'king_over' },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'With one war coming down the river, Sun Quan cannot have another at his back. He sends Zhao Zi to the court of Wei, to be polite.'],
          ['caopi', 'What sort of lord is Sun Quan? Does he read at all?'],
          ['zhaozi', 'When there is time, Majesty. He has ten thousand warships and a good many generals to see to. He does not hunt about for fine phrases.'],
          ['caopi', 'And are there many in Wu like you?'],
          ['zhaozi', 'Of the really clever ones, eighty or ninety. Of men like me you could fill carts, and measure us by the bushel.', { mood: 'wry' }],
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Wei sends back an envoy with a letter making Sun Quan a king. He drives in through the gate, and does not get down from his carriage.'],
          ['zhangzhao', 'Are you so grand, sir, because you suppose that there is not one inch of steel in all Jiangdong?', { mood: 'angry' }],
          ['xingzhen', 'I... was just about to get down.'],
          ['xusheng', 'We are his generals! We should have brought him Wei and Shu, and he must take a title from that man\'s hand. The shame is ours!', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'king', kind: 'decision', place: 'jiangling',
          prompt: 'Cao Pi offers to make Sun Quan King of Wu, if he will kneel for it and call himself a servant of Wei. How does he take the letter?',
          options: [
            { label: 'Kneel, and buy the time', zh: '屈', set: 'king_knelt', history: true, counsel: ['lvfan', 'The First Emperor of Han took a title from Xiang Yu, my lord, and did not mind it for very long.'],
              effects: [{ flag: 'king_knelt' }, { rep: { virtue: -1 } }, { annal: 'Sun Quan knelt to an envoy of Wei and was made King of Wu. Xu Sheng wept in the ranks. Wei stood by that year, and watched.' }],
              actions: [
                { do: 'supply', gold: 120, food: 120 },
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['sunquan', 'It is a hat, Xu Sheng. I have seen what a stone does to people. I can put up with a hat.', { mood: 'wry' }],
                  ['xingzhen', 'With generals and ministers like those, he will not be anybody\'s servant for long.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'Wei will not move this year. The northern garrisons send their stores: 120 gold and 120 food.' },
              ] },
            { label: 'Read it standing up', zh: '立', set: 'king_standing', counsel: ['xusheng', 'Let him send his army, my lord! Give me one stretch of the bank to hold, and I will send it home again!'],
              effects: [{ flag: 'king_standing' }, { loyalty: ['xusheng', 8] }, { rep: { dread: 2 } }, { annal: 'Sun Quan read Cao Pi\'s letter standing up. The army cheered for an hour, and the envoy went home to count his own.' }],
              actions: [
                { do: 'rally', in: ['jiangling', 'xiaoting', 'yiling', 'yidao'], faction: 'wu', troops: 0.35 },
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['sunquan', 'Tell your master that I am obliged to him. I have a hat.'],
                  ['zhangzhao', 'That was very fine, my lord. Now we have two wars.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'The whole army cheers him. Wei will come with more men when it comes.' },
              ] },
          ] },
        { do: 'toast', text: '<b>New in Domestic Affairs: alliances.</b> An envoy could ask Cao Pi for more than a hat.' },
      ],
    },
    // the alliance, if the player sends an envoy and Cao Pi agrees (trigger `pact`)
    {
      id: 'wei_sworn', trigger: 'pact', when: { with: 'wei' },
      actions: [
        { do: 'flag', set: 'wei_ally' },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['caopi', 'Cao Zhen will drill on the Han this month, with a great many flags. I promise nothing. But Liu Bei will hear of it.'],
          ['caozhen', 'And when Liu Bei is finished with, Majesty?'],
          ['caopi', 'Then we shall see who is tired.', { mood: 'wry' }],
        ] },
        { do: 'losses', officers: ['liubei', 'guanxing', 'zhangbao2', 'fengxi', 'zhangnan', 'chengji', 'wuban'], troops: 0.72 },
        { do: 'effects', list: [{ annal: 'Sun Quan swore an alliance with Cao Pi. Liu Bei had to send men north to watch the Han.' }] },
        { do: 'toast', text: '<b>Cao Pi is your ally, for now.</b> Liu Bei sends men north: his camps are thinner.' },
      ],
    },
    // ───────── the crows ─────────
    {
      id: 'crows', trigger: 'week', when: { week: 3, serves: { ganning: 'wu', shamoke: 'wuman' } },
      actions: [
        { do: 'flag', set: 'ganning_over' },
        { do: 'dialogue', place: 'yidao', lines: [
          ['narrator', 'Gan Ning is ill, and has been ordered to stay on his boat. He hears the drums, and is on his horse before the doctor has found his hat.'],
          ['sunhuan', 'General, you cannot sit up!'],
          ['ganning', 'Then tie me to the saddle! I\'m not going to die on my back like a clerk. Where are my bells?', { mood: 'wry' }],
          ['narrator', 'It is Shamoke, the king of the Wuling hills, with bare feet, a face as red as blood, and an iron mace, and two bows at his belt.'],
        ] },
        { do: 'losses', officer: 'ganning', hp: 0.6 },
        { do: 'flag', set: 'crow_fight' },
        CROW_FIGHT,
      ],
    },
    { id: 'crow_again', trigger: 'week', once: false, when: { flag: 'crow_fight' }, actions: [CROW_FIGHT] },
    {
      id: 'crow_battle', trigger: 'battle_start', once: false, when: { att: 'shamoke', def: 'ganning', flag: 'crow_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: BELLS, foePower: 2.1, time: 'dusk', place: 'river', weather: 'leaves', loseFate: 'fled', quiet: true, title: 'The Crows at Fuchi', titleZh: '富池神鴉', music: 'duel',
        held: { gen: 0.25, zh: '鈴聲', en: 'THE BELLS ARE STILL GOING', zh1: '鈴', done: 'He has turned them back', line: 'Shamoke\'s men are going back over the ford. Behind them the bells have not stopped.', log: 'Gan Ning turned Shamoke back at the ford.',
          msg: '<b>Hold the ford.</b> Gan Ning is a sick man on a good horse. Keep him in the saddle until the clock runs out.' } }],
    },
    {
      id: 'crow_held', trigger: 'battle_end', when: { att: 'shamoke', def: 'ganning', flag: 'crow_fight', escaped: true },
      actions: [
        { do: 'losses', officers: ['shamoke'], troops: 0.6 },
        { do: 'effects', list: [{ deed: ['ganning', 'Got up from his sick bed and turned back the king of the Wuling hills.'] }, { annal: 'Gan Ning got up out of a sick bed, turned Shamoke back at the ford, and rode away with an arrow in him, to Fuchi, to sit under a tree.' }] },
      ],
    },
    {
      id: 'crow_fell', trigger: 'battle_end', when: { att: 'shamoke', def: 'ganning', flag: 'crow_fight', escaped: false },
      actions: [{ do: 'effects', list: [{ annal: 'Gan Ning got up out of a sick bed to fight Shamoke. An arrow took him in the head, and he rode as far as Fuchi, and sat down under a tree.' }] }],
    },
    {
      id: 'crow_done', trigger: 'battle_end', when: { att: 'shamoke', def: 'ganning', flag: 'crow_fight' },
      actions: [
        { do: 'unflag', set: 'crow_fight' },
        { do: 'status', officer: 'ganning', status: 'dead' },
        { do: 'narrate', lines: [
          'At Fuchi there is a big tree by the river. They find him sitting against it, with his back quite straight and the bells in his hand.',
          'In the tree are some hundreds of crows, going round and round him, and not one of them will let anybody near.',
        ] },
        { do: 'join', officer: 'lingtong', faction: 'wu', city: 'yidao', troops: 1 },
      ],
    },
    {
      id: 'crow_cups', trigger: 'week', when: { since: { ganning_over: 1 }, notFlag: 'crow_fight', serves: { lingtong: 'wu' } },
      actions: [
        { do: 'flag', set: 'cups_over' },
        { do: 'dialogue', place: 'yidao', lines: [
          ['narrator', 'Ling Tong has come up the river with five hundred men. He sits down under the tree. The crows look at him, and let him stay.'],
          ['lingtong', 'He shot my father at Xiakou. I was fifteen. I used to go to sleep thinking about how I would do it.', { mood: 'grave' }],
          ['lingtong', 'And a king out of the hills does it, with one arrow, when he could hardly sit up. ...You could have waited for me, you old pirate.', { mood: 'grief' }],
        ] },
        { do: 'level', officer: 'lingtong', add: 1 },
        { do: 'toast', text: 'Ling Tong takes over Gan Ning\'s boats, and ties the bells to his own bow.' },
      ],
    },
    // ───────── the blade comes home ─────────
    {
      id: 'blade', trigger: 'week', when: { week: 4, serves: { panzhang: 'wu', guanxing: 'shu' } },
      actions: [
        { do: 'flag', set: 'blade_over' },
        { do: 'narrate', lines: [
          'There are men from Jing in Wu\'s camp, and at night they weep, and look west. Mi Fang and Fu Shiren hear them, and cannot sleep either.',
          'They kill Ma Zhong in his tent, and go to Liu Bei with his head. It is no use. He puts them to death himself, before Guan Yu\'s tablet.',
        ] },
        { do: 'dialogue', place: 'xiaoting', lines: [
          ['narrator', 'Then a boy of twenty rides out of the Long Camp in white. He has not come to talk about the river.'],
          ['guanxing', 'Pan Zhang! That is my father\'s blade.', { mood: 'angry' }],
          ['panzhang', 'It was, boy! My lord gave it to me, for taking him. Come and get it, if you can lift it!'],
        ] },
        { do: 'flag', set: 'blade_fight' },
        BLADE_FIGHT,
      ],
    },
    { id: 'blade_again', trigger: 'week', once: false, when: { flag: 'blade_fight' }, actions: [BLADE_FIGHT] },
    {
      id: 'blade_battle', trigger: 'battle_start', once: false, when: { att: 'guanxing', def: 'panzhang', flag: 'blade_fight' },
      actions: [{ do: 'battle', duel: true, left: 'panzhang', hero: SPOILS, time: 'dusk', place: 'camp', fate: 'fled', loseFate: 'fled', quiet: true, title: 'The Blade Comes Home', titleZh: '青龍歸主', music: 'duel',
        note: 'Guan Xing wants the Green Dragon back. If Pan Zhang loses, he loses it, and his life.' }],
    },
    {
      id: 'blade_kept', trigger: 'battle_end', when: { att: 'guanxing', def: 'panzhang', flag: 'blade_fight', winner: 'panzhang' },
      actions: [
        { do: 'effects', list: [{ deed: ['panzhang', 'Kept the Green Dragon from the son of the man it belonged to.'] }, { annal: 'Guan Xing came for his father\'s blade. Pan Zhang kept it. He slept with a lamp lit for the rest of his life, and would not say why.' }] },
        { do: 'dialogue', place: 'xiaoting', lines: [
          ['panzhang', 'He had him by the throat. His father. Behind the boy, in the door of the tent, with that beard. ...Did none of you see him?', { mood: 'grave' }],
          ['zhoutai', 'No.'],
        ] },
      ],
    },
    {
      id: 'blade_lost', trigger: 'battle_end', when: { att: 'guanxing', def: 'panzhang', flag: 'blade_fight', winner: 'guanxing' },
      actions: [
        { do: 'item', item: 'greendragon', to: 'guanxing', take: true },
        { do: 'status', officer: 'panzhang', status: 'dead' },
        { do: 'effects', list: [{ annal: 'Guan Xing met Pan Zhang at nightfall, at the door of a farmhouse where somebody kept his father\'s picture. He took the Green Dragon home.' }] },
        { do: 'dialogue', place: 'longcamp', lines: [
          ['narrator', 'Pan Zhang runs, and knocks at a farmhouse. There is a picture on the wall, with two candles. He turns round, and the son is in the doorway.'],
          ['guanxing', 'It is lighter than I remember, Uncle.', { mood: 'grief' }],
          ['liubei', 'You have got bigger. Come here, both of you. ...That is not enough. That does not begin to be enough.', { mood: 'grave' }],
        ] },
      ],
    },
    { id: 'blade_done', trigger: 'battle_end', when: { att: 'guanxing', def: 'panzhang', flag: 'blade_fight' }, actions: [{ do: 'unflag', set: 'blade_fight' }] },
    // ───────── a scholar with a sword ─────────
    {
      id: 'sword', trigger: 'week', when: { week: 5 },
      actions: [
        { do: 'flag', set: 'sword' },
        { do: 'date', year: 222, season: 'Spring' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'The new year. Shu has forty camps on both banks of the river, and has not lost a battle. In the hall, nobody will look at anybody.'],
          ['kanze', 'There is a pillar in this house that could hold up the sky, and you are all standing about looking for a plank.'],
          ['kanze', 'Lu Boyan. He took Jing, and let Lü Meng have the credit. If he loses, my lord, you may put me to death along with him.'],
          ['zhangzhao', 'He is a student!', { mood: 'angry' }],
          ['sunquan', 'You said that of Zhou Yu.', { mood: 'grave' }],
          ['luxun', 'The generals served your father and your brother, my lord. I am young, and a scholar. How am I to command them?'],
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'So Sun Quan has a platform built overnight, and in front of the whole court takes off his own sword, and puts it into the scholar\'s hands.'],
          ['sunquan', 'Inside the palace door, I give the orders. Outside it, you do. If a man will not listen, cut off his head first, and write to me after.', { mood: 'grave' }],
        ] },
        { do: 'join', officer: 'luxun', faction: 'wu', city: 'xiaoting', troops: 1 },
        { do: 'item', item: 'commandsword', to: 'luxun' },
        { do: 'effects', list: [{ annal: 'Sun Quan gave Lu Xun his own sword, and the whole army of Wu. The army of Wu asked who he was.' }] },
        { do: 'toast', text: '<b>Lu Xun commands.</b> No one marches west until he says so.' },
        { do: 'objective', text: 'Hold the line. Lu Xun has forbidden anyone to go out. Wait for him.' },
      ],
    },
    {
      id: 'scorn', trigger: 'week', when: { since: { sword: 1 }, serves: { luxun: 'wu', handang: 'wu', zhoutai: 'wu' } },
      actions: [
        { do: 'flag', set: 'scorn_over' },
        { do: 'dialogue', place: 'xiaoting', lines: [
          ['narrator', 'In the tent at Xiaoting are four hundred years of campaigns, sitting on camp stools. At the end of it is a young man, sharpening a brush.'],
          ['handang', 'I crossed this river with Sun Jian. Some hundreds of battles since then, and I have counted them. What is your plan, sir?'],
          ['luxun', 'We hold the passes, and nobody goes out.'],
          ['handang', 'Yes. And after that?'],
          ['luxun', 'That is all of it.'],
          ['zhoutai', 'Sun Huan is shut in at Yidao. He is our lord\'s own blood.', { mood: 'angry' }],
          ['luxun', 'His men love him, and he has plenty of rice. He will come out by himself when I have beaten Liu Bei.'],
          ['narrator', 'Somebody laughs. Out on the plain Liu Bei\'s soldiers have taken off their shirts, and are lying in the sun beyond the ditch, calling out.'],
          ['handang', 'There are only a few thousand of them! Give me one hour!', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'scorn', kind: 'decision', place: 'xiaoting',
          prompt: 'The old generals want to go out and fight. Lu Xun does not like the look of the valley behind those sunbathers. How does he hold them?',
          options: [
            { label: 'Draw the sword and lay it down', zh: '令', set: 'scorn_sword', history: true, counsel: ['luxun', 'I am only a scholar. My lord chose me because I can swallow insults and bear a heavy load. But the sword is his, and swallows nothing.'],
              effects: [{ rep: { dread: 3 } }, { loyalty: ['handang', -5] }, { loyalty: ['zhoutai', -5] }, { annal: 'Lu Xun laid Sun Quan\'s sword on the table, and asked the generals of Wu which of them would like to be first. None of them would.' }],
              actions: [
                { do: 'fort', city: 'xiaoting', add: 2 }, { do: 'fort', city: 'yidao', add: 1 }, { do: 'fort', city: 'yiling', add: 1 },
                { do: 'dialogue', place: 'xiaoting', lines: [
                  ['luxun', 'You have each been given a wall. Go and stand behind it. Anyone who opens a gate will be shorter by this evening.', { mood: 'grave' }],
                  ['narrator', 'They go, in complete silence, which in Wu is an extremely bad sign.'],
                ] },
                { do: 'toast', text: 'The generals dig, and curse. The walls along the line are stronger.' },
              ] },
            { label: 'Show them the valley', zh: '示', set: 'scorn_valley', counsel: ['zhugejin', 'They have been right for forty years, Boyan. It is very hard on them. Let them see it with their own eyes.'],
              effects: [{ loyalty: ['handang', 8] }, { loyalty: ['zhoutai', 8] }, { annal: 'Lu Xun took the old generals up a hill at dawn, and made them wait. When eight thousand men came out of the valley, he said nothing at all.' }],
              actions: [
                { do: 'rally', in: ['xiaoting', 'yiling'], faction: 'wu', troops: 0.35 },
                { do: 'dialogue', place: 'xiaoting', lines: [
                  ['narrator', 'They lie on a hill for three days, and are bitten by everything there is. On the third morning eight thousand men come out of the valley.'],
                  ['narrator', 'They are very tired of hiding. In the middle of them is Liu Bei.'],
                  ['zhoutai', 'Oh.', { mood: 'grave' }],
                  ['handang', 'How long have you known they were there?'],
                  ['luxun', 'Since the sunbathing, General. Nobody is that hot in the third month.', { mood: 'wry' }],
                ] },
                { do: 'toast', text: 'The old soldiers look at one another, and send for the rest of their men.' },
              ] },
          ] },
      ],
    },
    {
      id: 'waiting', trigger: 'week', when: { since: { scorn_over: 2 }, notFlag: 'fire_done' },
      actions: [{ do: 'dialogue', place: 'xiaoting', lines: [
        ['dingfeng', 'They have made up a song about you, General. They sing it in front of my ditch.', { mood: 'angry' }],
        ['luxun', 'Is it any good?'],
        ['dingfeng', 'What? ...The second verse is.'],
        ['luxun', 'Then please learn it, General. Men who sing all day are bored, and bored men go looking for shade. It will be a hot summer.', { mood: 'wry' }],
      ] }],
    },
    // ───────── it gets hot ─────────
    {
      id: 'woods', trigger: 'week', when: { since: { scorn_over: 4 }, notFlag: 'woods', serves: { liubei: 'shu' } },
      actions: [
        { do: 'flag', set: 'woods' },
        { do: 'date', year: 222, season: 'Summer' },
        { do: 'move', officers: ['liubei', 'guanxing', 'zhangbao2', 'fengxi', 'zhangnan'], city: 'longcamp' },
        { do: 'ai', faction: 'shu', aggression: 0.1, holds: ['liubei', 'guanxing', 'zhangbao2', 'fengxi', 'zhangnan'] },
        { do: 'dialogue', place: 'longcamp', lines: [
          ['narrator', 'The sixth month. There is no wind, and no rain, and the river smells. In the camps of Shu the men have to walk three li for water.'],
          ['liubei', 'Move them into the trees, along the streams. All of them. We will rest till the autumn, and then finish it.'],
          ['maliang', 'All forty camps, Majesty? In a pine wood? Perhaps I might make a drawing of it, and show it to the Chancellor.'],
          ['liubei', 'I have been fighting for thirty years, Jichang. I do not need to ask Kongming where to put a tent. ...Draw it if you like.', { mood: 'wry' }],
        ] },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['caopi', 'Seven hundred li of camps, end to end, in a wood? Liu Bei does not understand war. I shall hear from Sun Quan inside ten days.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ annal: 'In the heat of the sixth month Liu Bei moved forty camps under the pine trees. Ma Liang drew a map of them, and rode hard for Shu with it.' }] },
        { do: 'objective', text: 'Liu Bei\'s camps are under the trees. Wait for the wind.' },
      ],
    },
    {
      id: 'straw', trigger: 'week', when: { since: { woods: 1 }, notFlag: 'fire_done', serves: { luxun: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'xiaoting', lines: [
          ['narrator', 'Lu Xun sends five thousand men against one camp, on the south bank. They are beaten, and come back with a great many arrows in them.'],
          ['handang', 'Five thousand went out, and I counted them back in. Good men thrown away, to teach us that it cannot be done!', { mood: 'angry' }],
          ['luxun', 'No, General. I have learned how to do it. I wanted to know how far apart the tents were.'],
          ['luxun', 'Every man takes one bundle of straw. We go at midnight. Set fire to one camp, and miss the second, and set fire to the third.'],
          ['zhoutai', 'And then?'],
          ['luxun', 'Then nobody stops for anything until we have Liu Bei. You may open the gates now, gentlemen. All of them.', { mood: 'grave' }],
          ['narrator', 'There is a silence in the tent. Then Han Dang, who is sixty-eight, gets down on one knee, and it can be heard to creak.'],
        ] },
        { do: 'move', officers: ['luxun', 'zhuran', 'handang'], city: 'xiaoting' },
        { do: 'rally', in: 'xiaoting', faction: 'wu', troops: 0.5 },
        { do: 'flag', set: 'fire_fight' },
        FIRE_FIGHT,
      ],
    },
    { id: 'fire_again', trigger: 'week', once: false, when: { flag: 'fire_fight' }, actions: [
      { do: 'losses', officers: ['liubei', 'fengxi', 'zhangnan'], troops: 0.75 },
      { do: 'rally', in: 'xiaoting', faction: 'wu', troops: 0.3 },
      FIRE_FIGHT,
    ] },
    {
      id: 'fire_battle', trigger: 'battle_start', once: false, when: { att: 'luxun', def: 'liubei', flag: 'fire_fight' },
      actions: [{ do: 'battle', hero: TORCH, foePower: 0.45, myPower: 1.15, fate: 'fled', loseFate: 'fled', time: 'night', weather: 'embers', place: 'camp', title: 'Seven Hundred Li', titleZh: '火燒連營', music: 'duel' }],
    },
    {
      id: 'fire_won', trigger: 'battle_end', when: { att: 'luxun', def: 'liubei', flag: 'fire_fight', winnerSide: 'player' },
      actions: [
        { do: 'unflag', set: 'fire_fight' },
        { do: 'flag', set: 'fire_done' },
        { do: 'burn', city: 'longcamp' },
        { do: 'losses', officers: ['liubei', 'guanxing', 'zhangbao2', 'fengxi', 'zhangnan', 'wuban', 'chengji'], troops: 0.35 },
        { do: 'fort', city: 'longcamp', value: 1 }, { do: 'fort', city: 'zigui', value: 2 }, { do: 'fort', city: 'wuxia', value: 2 },
        { do: 'move', officers: ['liubei', 'guanxing', 'zhangbao2'], city: 'wuxia' },
        { do: 'ai', faction: 'shu', aggression: 0.05 },
        { do: 'dialogue', place: 'longcamp', lines: [
          ['narrator', 'The wind gets up from the south-east at the second watch, as it did at Red Cliffs. One camp, and then the third, and then the fifth.'],
          ['narrator', 'By dawn it is one fire, seven hundred li long. The river is full of tents, and flags, and it is quite light enough to read by.'],
          ['liubei', 'That I should be put to shame by Lu Xun, a schoolboy! Is it the will of heaven? ...Is it, Yide?', { mood: 'grief' }],
          ['luxun', 'I read somewhere that he once took his people with him, when he ran. Ten li a day.', { mood: 'grave' }],
          ['luxun', 'After him.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ deed: ['luxun', 'Waited half a year, and burned seven hundred li of camps in a night.'] }, { annal: 'In the summer of 222 Lu Xun burned forty camps of Shu in a single night. The old generals of Wu asked if he had any further orders.' }] },
        { do: 'objective', text: 'The west is open. Take the Long Camp and Zigui before Liu Bei can stop running.', towns: ['longcamp', 'zigui'], then: 'The Long Camp and Zigui are yours. Lu Xun is still riding west.' },
        { do: 'toast', text: '<b>Seven hundred li of camps are on fire.</b> The roads west are open.' },
      ],
    },
    {
      id: 'fire_lost', trigger: 'battle_end', when: { att: 'luxun', def: 'liubei', flag: 'fire_fight', winner: 'liubei' },
      actions: [{ do: 'dialogue', place: 'xiaoting', lines: [
        ['luxun', 'The wind dropped. It will come back. Make more straw.', { mood: 'grave' }],
      ] }],
    },
    // ───────── a man in white ─────────
    {
      id: 'white', trigger: 'capture', when: { city: 'zigui', to: 'player', flag: 'fire_done', notFlag: 'white_over', serves: { zhoutai: 'wu' } },
      actions: [
        { do: 'flag', set: 'white_over' },
        { do: 'join', officer: 'zhaoyun', faction: 'shu', city: 'wuxia', troops: 1 },
        { do: 'move', officers: ['zhoutai', 'dingfeng'], city: 'zigui' },
        { do: 'rally', in: 'zigui', faction: 'wu', troops: 0.35 },
        { do: 'dialogue', place: 'zigui', lines: [
          ['narrator', 'They have Liu Bei on a hill at Ma\'an, with a hundred men, burning their own armour across the road to keep the pursuit off.'],
          ['dingfeng', 'There! He is there! One more push!'],
          ['narrator', 'Then the ranks on the western side begin to come apart. Somebody is cutting through them, in a straight line, as a man walks through corn.'],
          ['zhoutai', 'White horse. ...Stay back, Chengyuan. This one is mine.', { mood: 'grave' }],
          ['zhaoyun', 'Zhao Zilong of Changshan. I have come for my lord. I have done this before.', { mood: 'grave' }],
        ] },
        { do: 'losses', officer: 'zhoutai', hp: 0.6 },
        { do: 'flag', set: 'white_fight' },
        WHITE_FIGHT,
      ],
    },
    { id: 'white_again', trigger: 'week', once: false, when: { flag: 'white_fight' }, actions: [WHITE_FIGHT] },
    {
      id: 'white_battle', trigger: 'battle_start', once: false, when: { att: 'zhaoyun', def: 'zhoutai', flag: 'white_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: OAK, boss: CHANGSHAN, foePower: 2.1, time: 'dusk', weather: 'embers', place: 'pass', loseFate: 'fled', title: 'The Man in White', titleZh: '趙雲救主', music: 'duel',
        held: { gen: 0.25, zh: '不讓', en: 'THE ROAD IS HELD', zh1: '守', done: 'He has gone round', line: 'Zhao Yun looks at Zhou Tai for a moment, and touches his helmet, and takes the old man out over the hill.', log: 'Zhou Tai held the Zigui road against Zhao Yun.',
          msg: '<b>Stand up to him.</b> Nobody expects you to beat Zhao Yun. Be on your feet when the clock runs out.' } }],
    },
    {
      id: 'white_held', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'zhoutai', flag: 'white_fight', escaped: true },
      actions: [{ do: 'level', officer: 'zhoutai', add: 1 }, { do: 'effects', list: [{ deed: ['zhoutai', 'Stood up to Zhao Yun at Ma\'an, and was still standing afterwards.'] }, { annal: 'At Ma\'an, Zhao Yun came for Liu Bei through the whole army of Wu. Zhou Tai was the one place where he had to go round.' }] }],
    },
    {
      id: 'white_fell', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'zhoutai', flag: 'white_fight', escaped: false },
      actions: [{ do: 'losses', officers: ['zhoutai', 'dingfeng'], troops: 0.7 }, { do: 'effects', list: [{ annal: 'At Ma\'an, Zhao Yun came for Liu Bei through the whole army of Wu, as he had once come for his son. Nobody stopped him that time either.' }] }],
    },
    {
      id: 'white_done', trigger: 'battle_end', when: { att: 'zhaoyun', def: 'zhoutai', flag: 'white_fight' },
      actions: [
        { do: 'unflag', set: 'white_fight' },
        { do: 'move', officers: ['liubei', 'zhaoyun', 'guanxing', 'zhangbao2'], city: 'baidi' },
        { do: 'ai', faction: 'shu', aggression: 0, holds: ['liubei', 'zhaoyun', 'guanxing', 'zhangbao2'] },
        { do: 'narrate', lines: [
          'Liu Bei reaches Baidi with a few hundred men, and does not go home to Chengdu. He says that he cannot look anybody in the face.',
          'A story runs down the river that he is dead. Outside Jianye a woman in a red coat stops on the bank, and looks at the water for a long time.',
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['sunshangxiang', 'He used to be afraid of my maids. They all wore swords. He would stand outside the door and cough.', { mood: 'grief' }],
          ['sunquan', 'He is not dead, Xiang. He got away. He always gets away.', { mood: 'grave' }],
          ['sunshangxiang', 'You sent me to him to get Jing, and you fetched me back to get Jing. ...Well, you\'ve got it. Are you happy, brother?', { mood: 'grave' }],
        ] },
      ],
    },
    // ───────── the stones ─────────
    {
      id: 'stones', trigger: 'week', when: { since: { fire_done: 2 }, notFlag: 'maze_over', owner: { zigui: 'player', longcamp: 'player' }, serves: { luxun: 'wu' } },
      actions: [
        { do: 'flag', set: 'maze_over' },
        { do: 'dialogue', place: 'baidi', lines: [
          ['narrator', 'The pursuit gets as far as Yufu, below Baidi. On the river flat there are heaps of stones, eighty or ninety of them, with gaps in between.'],
          ['luxun', 'Something is standing up behind those. It is like the breath of an army. Who put them here?'],
          ['narrator', 'Zhuge Liang did, say the fishermen, when he first came into Shu. Since then there has always been a sort of cloud there. They go round.'],
        ] },
        { do: 'choice', id: 'stones', kind: 'decision', place: 'baidi',
          prompt: 'It is only stones. Liu Bei is one day ahead, on the other side of them, with nobody left. What does Lu Xun do?',
          options: [
            { label: 'Go in and look', zh: '入', set: 'stones_in', history: true, counsel: ['dingfeng', 'They are rocks, General. We have just beaten the biggest army in the world. I will move them myself.'],
              effects: [{ annal: 'Lu Xun walked in among Zhuge Liang\'s stones on the river bank, and could not get out again until an old man took him by the sleeve.' }],
              actions: [
                { do: 'losses', officers: ['luxun', 'dingfeng'], troops: 0.8 },
                { do: 'dialogue', place: 'baidi', lines: [
                  ['narrator', 'He is ten steps in when the wind gets up. The sand flies. The stones stand like swords, and the river sounds like drums, on every side.'],
                  ['luxun', 'I came in by... No. That was not there. ...I have been read, have I not? He wrote this for me ten years ago.', { mood: 'grave' }],
                  ['huangchengyan', 'You came in by the Gate of Death. People do. This way, General. Do not look at them.'],
                  ['luxun', 'Who are you, sir?'],
                  ['huangchengyan', 'His father-in-law. He told me not to show anybody the way out. But I like to do a kind thing, and he does go on so.', { mood: 'wry' }],
                ] },
                { do: 'effects', list: [{ loyalty: ['luxun', 5] }] },
                { do: 'level', officer: 'luxun', add: 1 },
                { do: 'toast', text: 'Lu Xun loses men among the stones, and learns something: he rises a level.' },
              ] },
            { label: 'Turn round here', zh: '返', set: 'stones_back', counsel: ['zhugejin', 'My brother does not leave stones about for no reason, Boyan. When we were small he used to do it with the breakfast things.'],
              effects: [{ rep: { virtue: 1 } }, { annal: 'At Yufu, Lu Xun looked for some time at eighty heaps of stones, and bowed to them, and took his army home.' }],
              actions: [
                { do: 'rally', in: ['zigui', 'longcamp', 'xiaoting'], faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'baidi', lines: [
                  ['luxun', 'A man who can do that with rocks was thinking about me before I had ever been heard of. We will not be going into Shu.', { mood: 'grave' }],
                  ['luxun', 'And there is Cao Pi. He has sat quiet all year, and watched us march west. Please turn the army round. Tonight.', { mood: 'grave' }],
                ] },
                { do: 'toast', text: 'The army comes back fresh.' },
              ] },
          ] },
        { do: 'objective', text: 'Lu Xun turns the army round. The north has been quiet for too long. Look to Jiangling.' },
      ],
    },
    // ───────── three roads from the north ─────────
    {
      id: 'three_roads', trigger: 'week', when: { since: { maze_over: 1 }, serves: { zhuran: 'wu', caozhen: 'wei' } },
      actions: [
        { do: 'flag', set: 'three_roads' },
        { do: 'date', year: 222, season: 'Autumn' },
        { do: 'relation', a: 'wu', b: 'wei', rel: 'hostile' },
        { do: 'move', officer: 'zhuran', city: 'jiangling' },
        { do: 'narrate', lines: [
          'Lu Xun is right, by about four days. Cao Pi has asked for Sun Quan\'s eldest son as a hostage, and has been told that the boy has a cold.',
          'So Wei comes by three roads at once: Cao Xiu at Dongkou, Cao Ren at Ruxu, and Cao Zhen at Jiangling, with Zhang He, and tunnels, and towers.',
        ] },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'There is sickness in Jiangling. Half the garrison is lying down. Zhu Ran has five thousand men who can stand up.'],
          ['zhuran', 'Then have them stand where they can be seen. Drums at every watch. And bring me my dinner, on the wall, where they can see that as well.'],
          ['caozhen', 'He is eating. He has been eating for an hour. What has he got in there?', { mood: 'angry' }],
        ] },
        { do: 'flag', set: 'wall_fight' },
        WALL_FIGHT,
      ],
    },
    { id: 'three_more', trigger: 'week', when: { since: { three_roads: 0 }, flag: 'king_standing' }, actions: [
      { do: 'rally', in: 'xiangyang', faction: 'wei', troops: 0.4 },
      { do: 'toast', text: 'Cao Pi has not forgotten who read his letter standing up. <b>Cao Zhen brings more men.</b>' },
    ] },
    { id: 'wall_again', trigger: 'week', once: false, when: { flag: 'wall_fight' }, actions: [WALL_FIGHT] },
    {
      id: 'wall_battle', trigger: 'battle_start', once: false, when: { att: 'caozhen', def: 'zhuran', flag: 'wall_fight' },
      actions: [{ do: 'battle', endure: 75, hunt: true, hero: STONE, foePower: 1.8, time: 'day', place: 'pass', loseFate: 'fled', title: 'Half a Year on the Wall', titleZh: '朱然守江陵', music: 'duel',
        held: { gen: 0.25, zh: '堅守', en: 'STILL HERE', zh1: '守', done: 'The wall is held', line: 'Cao Zhen\'s towers are burning. On the wall Zhu Ran has asked for some more rice.', log: 'Zhu Ran held Jiangling against Cao Zhen.',
          msg: '<b>Hold the wall.</b> Five thousand men against the whole of the north. Zhu Ran has to be standing when the clock runs out.' } }],
    },
    {
      id: 'wall_held', trigger: 'battle_end', when: { att: 'caozhen', def: 'zhuran', flag: 'wall_fight', escaped: true },
      actions: [
        { do: 'losses', officers: ['caozhen', 'zhanghe'], troops: 0.5 },
        { do: 'effects', list: [{ deed: ['zhuran', 'Held Jiangling for half a year with five thousand men.'] }, { annal: 'Zhu Ran held Jiangling for six months with five thousand men who could stand. In the north they used his name to frighten recruits.' }] },
      ],
    },
    {
      id: 'wall_fell', trigger: 'battle_end', when: { att: 'caozhen', def: 'zhuran', flag: 'wall_fight', escaped: false },
      actions: [
        { do: 'losses', officers: ['caozhen', 'zhanghe'], troops: 0.8 },
        { do: 'fort', city: 'jiangling', add: -2 },
        { do: 'effects', list: [{ annal: 'Cao Zhen broke the outer wall of Jiangling in the first month. Zhu Ran lived in what was left of it for the other five.' }] },
        { do: 'toast', text: 'The outer wall of Jiangling is down. <b>Cao Zhen will come again.</b>' },
      ],
    },
    {
      id: 'wall_done', trigger: 'battle_end', when: { att: 'caozhen', def: 'zhuran', flag: 'wall_fight' },
      actions: [
        { do: 'unflag', set: 'wall_fight' },
        { do: 'flag', set: 'wall_over' },
        { do: 'ai', faction: 'wei', aggression: 0.8, graceWeeks: 0 },
        { do: 'objective', text: 'Hold Jiangling until the north gives it up.' },
      ],
    },
    {
      id: 'north_goes', trigger: 'week', when: { since: { wall_over: 2 }, owner: { jiangling: 'player' } },
      actions: [
        { do: 'flag', set: 'north_gone' },
        { do: 'ai', faction: 'wei', aggression: 0, graceWeeks: 99 },
        { do: 'date', year: 223, season: 'Spring' },
        { do: 'dialogue', place: 'xiangyang', lines: [
          ['narrator', 'At Ruxu one Zhu Huan has beaten Cao Ren with a tenth of his numbers. At Dongkou the wind has changed. There is plague in every camp.'],
          ['caopi', 'Heaven put that river there to divide the north from the south. I am beginning to think that it meant it.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ annal: '223. Wei came at Wu by three roads, and went home by all of them.' }] },
      ],
    },
    // ───────── Baidi ─────────
    {
      id: 'baidi', trigger: 'week', when: { since: { north_gone: 1 }, notFlag: 'baidi_over', owner: { longcamp: 'player', zigui: 'player' } },
      actions: [
        { do: 'flag', set: 'baidi_over' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Liu Bei is dying at Baidi. He sees his brothers at night, standing just outside the lamplight, and they will not come in.'],
          ['zhugejin', 'My lord, he has sent for my brother. I think that this is the end of it.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'baidi', kind: 'decision', place: 'jiangling',
          prompt: 'The man who came to burn Wu down is dying a few days upstream. He was once Sun Quan\'s brother-in-law, and won Red Cliffs beside him.',
          options: [
            { label: 'Write to him', zh: '書', set: 'baidi_letter', history: true, counsel: ['luxun', 'Please write to him, my lord. I burned seven hundred li of his camps. That should not be the last word he has from Wu.'],
              effects: [{ flag: 'baidi_wrote' }, { rep: { virtue: 4 } }, { annal: 'When Liu Bei lay dying at Baidi a letter came from Wu. Nobody knows what was in it. He sent back a fan, with nothing written on it.' }],
              actions: [{ do: 'dialogue', place: 'baidi', lines: [
                ['liubei', 'Read it again. ...He writes a better hand than he did. He used to blot.', { mood: 'wry' }],
                ['liubei', 'A boy at Luyang asked me how you make a sandal that does not come apart. I told him that you go back over the first stitch.', { mood: 'grave' }],
                ['liubei', 'Tell Sun Quan that I never did go back over the first stitch.', { mood: 'grief' }],
              ] }] },
            { label: 'Double the guard at Zigui', zh: '備', set: 'baidi_guard', counsel: ['zhuran', 'He has died before, my lord. Two or three times that I know of.'],
              effects: [{ annal: 'When Liu Bei lay dying at Baidi, Sun Quan doubled the guard on the gorges. It was sensible. He was not proud of it.' }],
              actions: [
                { do: 'rally', in: ['zigui', 'jiangling'], faction: 'wu', troops: 0.3 },
                { do: 'dialogue', place: 'jiangling', lines: [
                  ['sunquan', 'Double the guard. ...When I was nine he told me how to make a sandal. He was very patient about it.', { mood: 'grave' }],
                ] },
              ] },
          ] },
        { do: 'status', officer: 'liubei', status: 'dead' },
        { do: 'succeed', faction: 'shu', ruler: 'guanxing', name: 'Zhuge Liang' },
      ],
    },
    {
      id: 'cauldron', trigger: 'week', when: { since: { baidi_over: 1 } },
      actions: [
        { do: 'date', year: 223, season: 'Autumn' },
        { do: 'relation', a: 'wu', b: 'shu', rel: 'neutral' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Zhuge Liang sends an envoy to Wu. Zhang Zhao has a cauldron of oil set boiling before the hall, and a thousand axemen to stand by it.'],
          ['dengzhi', 'I had always heard that Wu was full of clever men. I see that it is afraid of one, on foot, with a bag.'],
          ['sunquan', 'Who is afraid?', { mood: 'angry' }],
          ['dengzhi', 'Wei has sent for your son, Majesty. If you send him, they will send for you. If you do not, they will come down the river, and so shall we.'],
          ['dengzhi', 'Shu has mountains, and Wu has water. Or if you think that I am lying, I can save you the firewood.'],
          ['narrator', 'And he picks up the skirts of his robe, and walks quite briskly to the cauldron, and they only just catch him.'],
          ['sunquan', 'Take that ridiculous thing away. Bring this gentleman a chair. ...Bring him two chairs.', { mood: 'wry' }],
        ] },
        { do: 'effects', list: [{ annal: 'Deng Zhi of Shu offered to jump into Wu\'s cauldron himself, to save trouble. Wu and Shu made peace, and never fought each other again.' }] },
      ],
    },
    {
      id: 'painted_wall', trigger: 'week', when: { since: { baidi_over: 2 } },
      actions: [
        { do: 'date', year: 224, season: 'Autumn' },
        { do: 'dialogue', place: 'jiangling', lines: [
          ['narrator', 'Cao Pi builds dragon ships two hundred feet long, and comes himself, as far as Guangling. He looks across the river in the morning.'],
          ['caopi', 'Yesterday there was nothing on that bank.', { mood: 'grave' }],
          ['narrator', 'There is a wall on it now, hundreds of li long, with towers, and banners, and sentries at every ten paces. They are remarkably still.'],
          ['xusheng', 'Reeds and cloth, my lord, and the sentries are straw! We put it up in one night. Now pray that it doesn\'t rain!', { mood: 'wry' }],
          ['caopi', 'I have a thousand ranks of the best cavalry in the world, and nowhere to put them.', { mood: 'grave' }],
          ['xusheng', 'I said that I would make up for that carriage.'],
        ] },
        { do: 'effects', list: [{ deed: ['xusheng', 'Built a wall hundreds of li long in one night, out of reeds, and frightened off an emperor with it.'] }, { annal: '224. Xu Sheng built a wall of reeds along the river in one night, with straw men on it. Cao Pi looked at it for a day, and went home.' }] },
      ],
    },
    { id: 'crowned', trigger: 'week', when: { since: { baidi_over: 3 }, notFlag: 'wu_empire' }, actions: WON },

    // ───────── by the lamp ─────────
    {
      id: 'night_old', trigger: 'week', when: { since: { scorn_over: 1 }, notFlag: 'woods', serves: { handang: 'wu', zhoutai: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'xiaoting', pair: ['handang', 'zhoutai'], title: 'Three Lords', effects: [{ bond: ['handang', 'zhoutai', 'friend'] }], lines: [
          ['handang', 'I have served three of them. The first one never waited for anything in his life. Nor did the second.'],
          ['zhoutai', 'They are dead.'],
          ['handang', 'Yes. ...Perhaps that is what the young man has been trying to tell us, all this time.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'night_scholar', trigger: 'week', when: { since: { scorn_over: 3 }, notFlag: 'fire_done', serves: { luxun: 'wu', zhuran: 'wu' } },
      actions: [
        { do: 'nighttalk', city: 'xiaoting', pair: ['luxun', 'zhuran'], title: 'The Map of Yiling', effects: [{ loyalty: ['luxun', 5] }], lines: [
          ['zhuran', 'You had this drawn three years ago. The woods, the streams. Which way the wind goes in the sixth month. How did you know?'],
          ['luxun', 'I did not. I thought that if ever I had to stop somebody, it would be here. And that I would need him to be hot.'],
          ['zhuran', 'And if it is a cool summer?'],
          ['luxun', 'Then I shall be the man who lost Wu, and Han Dang will have been right. I try not to be in the tent when he is looking at the sky.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 28, notFlag: 'baidi_over' },
      actions: [{ do: 'dialogue', lines: [['zhugejin', 'The north is buying boats, my lord, a great many of them. We ought to have finished in the west by now.', { mood: 'grave' }]] }],
    },
  ],
};
