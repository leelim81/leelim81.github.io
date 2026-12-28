// Chronicle, Wu path, Chapter 4: "Avenging the Tiger" (200-208 AD).
// Xu Gong's three retainers catch Sun Ce alone on the hunt. A holy man brings rain, and Sun Ce cannot forgive it. He
// dies at twenty-five and leaves the river to a boy of eighteen, whom half the hall takes for a guest. Zhou Yu comes
// home with Lu Su, Li Shu of Lujiang writes a rude letter, Ling Cao is shot out of his boat by a man with bells on his
// belt, and that man comes over. Then the two great ships at Mian Mouth, Xiakou, and Huang Zu, seventeen years late.
//
// Flags: hunt_over · yuji_done (yuji_killed or yuji_let) · ce_dead (Sun Quan leads) · yu_home · lujiang_back ·
// first_war · first_war_over · ganning_here (the river road opens) · boom_over · jiangxia_fallen · huangzu_dead · avenged (won).
import { CAST, TREASURE, who } from '../cast.js';

const YELLOW = { armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c' }; // Huang Zu's men wear Jing's colours
const HILL = { armor: '#7a6a3a', trim: '#c8b070', cloth: '#4a4420' };
const PLAIN = { armor: '#5a5a4a', trim: '#9a9478', cloth: '#3a3a30' };

// 1. The hunt at Dantu, at the very start: Sun Ce and a handful of grooms against Xu Gong's people.
const HUNT_FIGHT = { do: 'fight', att: 'menke', def: 'sunce', road: ['jianye', 'dantu'], sup: { menke: ['menke2', 'menke3'] } };
// 2. Ling Tong goes back for his father.
const BODY_FIGHT = { do: 'fight', att: 'ganning', def: 'lingtong', road: ['miankou', 'chaisang'], sup: { ganning: ['chenjiu'], lingtong: ['lumeng'] } };
// 3. The boom at Mian Mouth.
const BOOM_FIGHT = { do: 'fight', att: 'dongxi', def: 'chenjiu', road: ['chaisang', 'miankou'], sup: { dongxi: ['lingtong', 'lumeng'], chenjiu: ['zhangshuo', 'denglong'] } };
// 4. The east gate of Xiakou, and a cart going through it.
const CHASE_BELLS = { do: 'fight', att: 'ganning', def: 'huangzu', road: ['jiangxia', 'zhu'], sup: { ganning: ['lumeng'], huangzu: ['zhangshuo', 'denglong'] } };
const CHASE_OLD = { do: 'fight', att: 'huanggai', def: 'huangzu', road: ['jiangxia', 'zhu'], sup: { huanggai: ['handang'], huangzu: ['zhangshuo', 'denglong'] } };

const CUB = { at: 0.55, heal: 0.3, atk: 1.4, def: 1.25, secs: 25, zh: '小霸王', en: 'THE LITTLE CONQUEROR', line: 'Three men! My brother warned me about the three of you! He is always right!' };
const SON = { at: 0.55, heal: 0.3, atk: 1.35, def: 1.25, secs: 25, zh: '奪父', en: 'HIS FATHER\'S SON', line: 'You will not have my father! Not his boat, not his sword, not him!' };
const TWICE = { at: 0.5, heal: 0.25, atk: 1.25, def: 1.3, secs: 30, zh: '重鎧', en: 'TWO SUITS OF ARMOUR', line: 'That was the first suit. I am wearing another one!' };
// Whoever rides after Huang Zu has fought all day for the town: he gets his breath back when he sees the cart.
const BELLS = { at: 0.6, heal: 0.55, atk: 1.25, def: 1.25, secs: 30, zh: '錦帆', en: 'THE BELLS ON THE ROAD', line: 'Do you hear the bells, sir? You ought to know them by now!' };
const AGAIN = { at: 0.6, heal: 0.55, atk: 1.25, def: 1.25, secs: 30, zh: '再擒', en: 'NOT A THIRD TIME', line: 'We had you once, and let you go! I have been sorry for it for seventeen years!' };

// The boom, on the first march at Mian Mouth once Gan Ning is here, or in week 20 if nobody has marched.
const BOOM_WHEN = { flag: 'ganning_here', notFlag: 'boom_over', serves: { chenjiu: 'huangzu', dongxi: 'wu', lingtong: 'wu' }, owner: { miankou: 'huangzu' } };
const BOOM = [
  { do: 'flag', set: 'boom_over' },
  { do: 'dialogue', place: 'miankou', lines: [
    ['narrator', "At Mian Mouth two of Huang Zu's great ships lie across the river, covered in hides, and moored by cables as thick as a man's leg."],
    ['narrator', 'A thousand crossbows stand on their decks. For half a day no boat can get within a bowshot of them.'],
    ['chenjiu', 'There is one river and there is one door in it, and I am sitting on the latch!', { pose: 'taunt' }],
    ['zhouyu', 'We cannot pass them, my lord. But they are held by nothing except those cables. Cut them, and the river will carry the ships away.'],
  ] },
  { do: 'choice', id: 'boom', kind: 'decision', who: 'sunquan', place: 'miankou',
    prompt: 'Two moored warships bar the river before Xiakou, with a thousand crossbows aboard. How does Sun Quan open it?',
    options: [
      { label: 'A hundred men each, with axes', zh: '斷', set: 'boom_axes', history: true, counsel: ['dongxi', 'Two suits of armour apiece, my lord, one over the other. It is heavy, and if we fall in we shall not be long about it.'],
        effects: [{ annal: 'Dong Xi and Ling Tong took a hundred men each, in two suits of armour, and rowed at the great ships of Mian Mouth with axes.' }],
        actions: [
          { do: 'losses', officer: 'chenjiu', troops: 0.8 },
          { do: 'dialogue', place: 'miankou', lines: [
            ['lingtong', 'I will take the left-hand one.'],
            ['dongxi', 'You are twenty, lad. You might let an old man choose.', { mood: 'wry' }],
            ['lingtong', 'My father always took the first boat. I do not know any other way of doing it.', { mood: 'grave' }],
          ] },
          { do: 'flag', set: 'boom_fight' },
          BOOM_FIGHT,
        ] },
      { label: 'Fire boats, and wait for wind', zh: '火', set: 'boom_fire', counsel: ['huanggai', 'Dry reeds and fish oil, my lord. That is the whole trouble with being tied up. You cannot step out of the way.'],
        effects: [{ annal: 'Huang Gai filled six old boats with reeds and fish oil, waited five days for the wind, and sent them down on the great ships of Mian Mouth.' }],
        actions: [
          { do: 'supply', gold: -30, food: -40 },
          { do: 'dialogue', place: 'miankou', lines: [
            ['narrator', 'It takes five days for the wind to come round, and all of Jiangxia has time to come down and look.'],
            ['zhouyu', 'Did you see how it ran along the cable, Huang Gai? One ship lit the other.'],
            ['huanggai', 'I saw it.'],
            ['zhouyu', 'Remember it. One day I mean to play that tune again, to a much larger fleet.', { mood: 'wry' }],
          ] },
          { do: 'flag', set: 'boom_fight' },
          BOOM_FIGHT,
        ] },
    ] },
];

export default {
  id: 'wu_04_jiangxia',
  path: 'wu',
  chapter: 4,
  title: 'Avenging the Tiger',
  zh: '江夏之戰',
  year: 200,
  player: 'wu',
  act: { n: 2, zh: '江東小霸', en: 'The Little Conqueror' },
  // the novel's own couplet, chapter 29
  couplet: { zh: '小霸王怒斬于吉　碧眼兒坐領江東', en: 'The Little Conqueror strikes at Yu Ji in anger. The boy with green eyes sits down to rule Jiangdong.' },
  blurb: 'Sun Ce has conquered all of Jiangdong. He is twenty-five, he has never lost, and three men are waiting in a wood to kill him. Soon his young brother must hold the river, and settle with Huang Zu, whose men killed their father.',
  region: { lon: [113.0, 121.0], lat: [27.6, 33.4] },
  camera: { city: 'dantu', distance: 60 },
  resources: { gold: 160, food: 340 },
  castleScale: 0.78,
  ending: { victory: { zh: '江夏雪讎', city: 'jiangxia' }, defeat: { zh: '江東易主', city: 'dantu' } },

  factions: {
    wu: { id: 'wu', name: 'Sun Ce', title: 'House of Sun', zh: '孫', ruler: 'sunce', color: '#d33a2c', color2: '#ff9a8a', major: true, capital: 'dantu', ai: 'player' },
    huangzu: { id: 'huangzu', name: 'Huang Zu', title: "Huang Zu's Jiangxia", zh: '黃', ruler: 'huangzu', color: '#b95c9e', color2: '#e8a0d0', major: true, capital: 'jiangxia', ai: 'normal', aggression: 0.5, graceWeeks: 4, maxPlans: 2, maxAttackers: 3 },
    lishu: { id: 'lishu', name: 'Li Shu', title: 'Prefect of Lujiang', zh: '術', ruler: 'lishu', color: '#4f7f8f', color2: '#a0c8d4', major: false, capital: 'lujiang', ai: 'normal', aggression: 0.4, graceWeeks: 5, maxPlans: 1, maxAttackers: 2 },
    hills: { id: 'hills', name: 'The hill clans', title: 'The hill clans', zh: '越', ruler: 'penghu', color: '#8a7a3a', color2: '#d4c078', major: false, capital: 'poyang', ai: 'normal', aggression: 0.3, graceWeeks: 5, maxPlans: 1, maxAttackers: 2 },
  },
  // Li Shu holds Lujiang for Sun Ce, and is nobody's enemy until his letter comes (lishu_letter).
  relations: [['wu', 'lishu', 'ally'], ['lishu', 'huangzu', 'neutral'], ['lishu', 'hills', 'neutral'], ['huangzu', 'hills', 'neutral']],

  // Down the Yangtze from Xiakou to the sea. Huang Zu's door is Mian Mouth, with the hills' road by Zhu round behind
  // it; both stay shut until somebody comes who knows them (`ganning_here`). His own boats may come out.
  cities: [
    { id: 'dantu', name: 'Dantu', zh: '丹徒', lon: 120.0, lat: 31.95, size: 3, kind: 'city', role: 'metro', owner: 'wu', fort: 3 },
    { id: 'jianye', name: 'Moling', zh: '秣陵', lon: 118.95, lat: 31.8, size: 2, kind: 'city', role: 'market', owner: 'wu', fort: 3 },
    { id: 'xuancheng', name: 'The She Hills', zh: '歙山', lon: 118.4, lat: 30.45, size: 1, kind: 'camp', role: 'camp', owner: 'hills', fort: 2 },
    { id: 'poyang', name: 'Poyang', zh: '鄱陽', lon: 117.4, lat: 29.35, size: 1, kind: 'city', role: 'farm', owner: 'hills', fort: 2 },
    { id: 'lujiang', name: 'Lujiang', zh: '廬江', lon: 117.0, lat: 31.0, size: 2, kind: 'city', role: 'granary', owner: 'lishu', fort: 3 },
    { id: 'chaisang', name: 'Chaisang', zh: '柴桑', lon: 116.35, lat: 29.7, size: 2, kind: 'city', role: 'port', owner: 'wu', fort: 3 },
    { id: 'yuzhang', name: 'Yuzhang', zh: '豫章', lon: 115.6, lat: 28.4, size: 2, kind: 'city', role: 'granary', owner: 'wu', fort: 2 },
    { id: 'miankou', name: 'Mian Mouth', zh: '沔口', lon: 115.3, lat: 30.2, size: 1, kind: 'camp', role: 'port', owner: 'huangzu', fort: 4 },
    { id: 'zhu', name: 'Zhu', zh: '邾城', lon: 115.0, lat: 31.1, size: 1, kind: 'city', role: 'barracks', owner: 'huangzu', fort: 3 },
    { id: 'jiangxia', name: 'Xiakou', zh: '夏口', lon: 114.1, lat: 30.55, size: 2, kind: 'city', role: 'metro', owner: 'huangzu', fort: 5 },
    // Huang Zu's own county, behind him: while he has it, nobody the story needs is caught before Xiakou falls
    { id: 'anlu', name: 'Anlu', zh: '安陸', lon: 113.75, lat: 31.55, size: 1, kind: 'city', role: 'farm', owner: 'huangzu', fort: 2 },
    { id: 'ai', name: 'Ai', zh: '艾縣', lon: 114.2, lat: 28.85, size: 1, kind: 'camp', role: 'camp', owner: 'huangzu', fort: 3 },
  ],
  roads: [
    ['dantu', 'jianye'], ['jianye', 'xuancheng'], ['jianye', 'lujiang'], ['xuancheng', 'poyang'], ['poyang', 'chaisang'],
    ['lujiang', 'chaisang'], ['chaisang', 'yuzhang'], ['poyang', 'yuzhang'],
    ['chaisang', 'miankou', { lock: 'ganning_here', by: 'huangzu' }], ['lujiang', 'zhu', { lock: 'ganning_here', by: 'huangzu' }],
    ['miankou', 'zhu'], ['miankou', 'jiangxia'], ['zhu', 'jiangxia'], ['jiangxia', 'anlu'],
    ['yuzhang', 'ai'], ['ai', 'jiangxia', { lock: 'ganning_here', by: 'huangzu' }],
  ],

  officers: [
    // (elusive: the story knows where it means to lose them, or needs them later)
    { id: 'sunce', faction: 'wu', city: 'dantu', lv: 15, elusive: true, items: ['gudingdao'], quote: 'Six commanderies in five years! And look, there\'s still daylight. Who\'s next?' },
    { id: 'sunquan', faction: 'wu', city: 'dantu', lv: 11, elusive: true, quote: 'My father took the river. My brother took the land. So who has the keys?' },
    { ...CAST.chengpu, faction: 'wu', city: 'dantu', lv: 13 },
    { id: 'zhoutai', faction: 'wu', city: 'dantu', lv: 12 },
    { ...CAST.zhangzhao, faction: 'wu', city: 'dantu', lv: 10 },
    { ...CAST.zhuzhi, faction: 'wu', city: 'jianye', lv: 11 },
    { ...CAST.jiangqin, faction: 'wu', city: 'jianye', lv: 11 },
    { id: 'lumeng', faction: 'wu', city: 'jianye', lv: 10, elusive: true, quote: 'I cannot read your map, sir. But I can take you to the place it shows.' },
    { id: 'zhouyu', faction: 'wu', city: 'chaisang', lv: 15 },
    { id: 'huanggai', faction: 'wu', city: 'chaisang', lv: 13, elusive: true },
    { ...CAST.lingcao, faction: 'wu', city: 'chaisang', lv: 12, elusive: true },
    { ...CAST.lingtong, faction: 'wu', city: 'chaisang', lv: 10, elusive: true, quote: 'I am fifteen. I have been in the third boat for a year.' },
    { id: 'taishici', faction: 'wu', city: 'yuzhang', lv: 14 },
    { ...CAST.handang, faction: 'wu', city: 'yuzhang', lv: 12 },
    { ...CAST.dongxi, faction: 'wu', city: 'yuzhang', lv: 11, elusive: true },
    { ...CAST.chenwu, faction: 'wu', city: 'yuzhang', lv: 11 },
    // (in reserve: the story brings them in, and a search does not find them first)
    { id: 'daqiao', faction: null, status: 'reserve', city: 'dantu', lv: 8 },
    { id: 'lusu', faction: null, status: 'reserve', city: 'dantu', lv: 12, name: 'Lu Su', zh: '魯肅', war: 42, lead: 76, int: 88, troops: ['archer', 'shield'], special: { name: 'Alliance on the River', zh: '聯劉抗曹', kind: 'rally', power: 1.0 }, look: { body: 'male', skin: '#e3b48c', armor: '#a8322a', trim: '#e8c060', cloth: '#5a1a14', helm: 'scholar', hair: '#1a1410', beard: 'long', weapon: 'sword', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'You asked how to save the Han, my lord. I would sooner tell you how to win the realm.' },
    { ...CAST.zhugejin, faction: null, status: 'reserve', city: 'dantu', lv: 10 },
    { ...CAST.xusheng, faction: null, status: 'reserve', city: 'dantu', lv: 11 },
    // Xu Gong's household: three men, and every man they could find who had eaten at his table
    { id: 'menke', faction: 'hills', city: 'xuancheng', lv: 9, name: 'Xu Gong\'s Retainer', zh: '持槍門客', war: 72, lead: 24, int: 40, troops: ['spear', 'sword'], special: { name: 'For the Prefect', zh: '為主復讎', kind: 'pierce', power: 1.0 }, look: { body: 'male', skin: '#c89068', ...PLAIN, helm: 'bandana', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'Xu Gong fed us for nine years. We were never any use to him until now.' },
    { id: 'menke2', faction: 'hills', city: 'xuancheng', lv: 8, name: 'The Retainer with the Bow', zh: '挾弓門客', war: 66, lead: 20, int: 44, troops: ['archer', 'sword'], special: { name: 'One Good Arrow', zh: '毒矢', kind: 'arrows', power: 0.9 }, look: { body: 'slim', skin: '#d9a77f', ...PLAIN, helm: 'none', hair: '#1a1410', beard: 'none', weapon: 'bow', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'I shall not need the second one.' },
    { id: 'menke3', faction: 'hills', city: 'xuancheng', lv: 8, name: 'The Retainer with the Sword', zh: '帶刀門客', war: 68, lead: 20, int: 36, troops: ['sword', 'spear'], special: { name: 'Out of the Trees', zh: '林中伏刺', kind: 'dash', power: 0.9 }, look: { body: 'heavy', skin: '#cf9a6e', ...PLAIN, helm: 'topknot', hair: '#2a2018', beard: 'full', weapon: 'sword', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'None of us has thought about afterwards.' },
    // Lujiang
    { id: 'lishu', faction: 'lishu', city: 'lujiang', lv: 12, hold: true, name: 'Li Shu', zh: '李術', war: 70, lead: 72, int: 58, troops: ['spear', 'archer'], special: { name: 'The Bolted Gate', zh: '閉城拒主', kind: 'sweep', power: 0.95 }, look: { body: 'male', skin: '#d9a77f', armor: '#4f7f8f', trim: '#a0c8d4', cloth: '#24404a', helm: 'horned', hair: '#1a1410', beard: 'goatee', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: true }, quote: 'I swore to Sun Ce. Nobody mentioned a brother.' },
    { id: 'chenlan', faction: 'lishu', city: 'lujiang', lv: 11 },
    { id: 'leibo', faction: 'lishu', city: 'lujiang', lv: 11 },
    // the hills
    { id: 'penghu', faction: 'hills', city: 'poyang', lv: 11, hold: true, name: 'Peng Hu', zh: '彭虎', war: 74, lead: 66, int: 34, troops: ['sword', 'spear'], special: { name: 'Ten Thousand from the Marsh', zh: '鄱陽水宗', kind: 'quake', power: 0.95 }, look: { body: 'heavy', skin: '#c08a5e', ...HILL, helm: 'bandana', hair: '#1a1410', beard: 'full', weapon: 'axe', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'Lords come up this valley every few years. They all go down it again.' },
    { id: 'hongming', faction: 'hills', city: 'xuancheng', lv: 11, hold: true, name: 'Hong Ming', zh: '洪明', war: 70, lead: 64, int: 44, troops: ['archer', 'sword'], special: { name: 'Stones and Mist', zh: '山越據險', kind: 'arrows', power: 0.9 }, look: { body: 'male', skin: '#c89068', ...HILL, helm: 'none', hair: '#2a2018', beard: 'short', weapon: 'bow', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'We paid our taxes to the last boy. He is dead. We are square.' },
    // Jiangxia
    { id: 'huangzu', faction: 'huangzu', city: 'jiangxia', lv: 13, hold: true, elusive: true, quote: 'It was all years ago! Does nobody in that family do anything but remember?' },
    { ...CAST.sufei, faction: 'huangzu', city: 'jiangxia', lv: 12, hold: true, elusive: true },
    { id: 'huangshe', faction: 'huangzu', city: 'jiangxia', lv: 12, name: 'Huang She', zh: '黃射', war: 67, lead: 66, int: 52, troops: ['spear', 'archer'], special: { name: 'Prefect of Zhangling', zh: '章陵太守', kind: 'sweep', power: 0.9 }, look: { body: 'slim', skin: '#e3b48c', ...YELLOW, helm: 'crown', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a6a48', cape: true }, quote: 'My father was thirty before anyone tried to kill him. I have had it since the cradle.' },
    { id: 'ganning', faction: 'huangzu', city: 'miankou', lv: 14, elusive: true },
    { id: 'chenjiu', faction: 'huangzu', city: 'miankou', lv: 13, elusive: true, hold: true, name: 'Chen Jiu', zh: '陳就', war: 74, lead: 76, int: 54, troops: ['archer', 'sword'], special: { name: 'A Thousand Crossbows', zh: '蒙衝千弩', kind: 'arrows', power: 1.05 }, look: { body: 'male', skin: '#cf9a6e', ...YELLOW, helm: 'plume', hair: '#1a1410', beard: 'full', weapon: 'bow', mount: 'none', horse: '#4a3a2a', cape: true }, quote: 'An admiral should have a chair, and it should be bolted to something.' },
    // Liu Biao's nephew, on the upper road into Yuzhang, with an old archer nobody has heard of yet
    { id: 'liupan', faction: 'huangzu', city: 'ai', lv: 13, name: 'Liu Pan', zh: '劉磐', war: 76, lead: 74, int: 50, troops: ['cavalry', 'spear'], special: { name: 'Raider of Ai and Xi\'an', zh: '數寇艾西安', kind: 'stampede', power: 0.95 }, look: { body: 'male', skin: '#d9a77f', ...YELLOW, helm: 'plume', hair: '#1a1410', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#2a2018', cape: true }, quote: 'My uncle writes poetry about peace. Somebody has to pay for the paper.' },
    { id: 'huangzhong', faction: 'huangzu', city: 'ai', lv: 14, elusive: true, quote: 'I have served in Changsha for ten years, and I have not yet been asked what I do.' },
    { id: 'zhangshuo', faction: 'huangzu', city: 'zhu', lv: 12, name: 'Zhang Shuo', zh: '張碩', war: 70, lead: 64, int: 46, troops: ['sword', 'archer'], special: { name: 'Scout Boats', zh: '游軍哨船', kind: 'dash', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', ...YELLOW, helm: 'bandana', hair: '#1a1410', beard: 'short', weapon: 'sword', mount: 'horse', horse: '#5a4a3a', cape: false }, quote: 'I only came out to have a look.' },
    { id: 'denglong', faction: 'huangzu', city: 'zhu', lv: 12, hold: true, name: 'Deng Long', zh: '鄧龍', war: 71, lead: 68, int: 48, troops: ['shield', 'spear'], special: { name: 'Raider of Chaisang', zh: '柴桑襲寇', kind: 'quake', power: 0.9 }, look: { body: 'heavy', skin: '#c89068', ...YELLOW, helm: 'horned', hair: '#2a2018', beard: 'full', weapon: 'axe', mount: 'none', horse: '#4a3a2a', cape: false }, quote: 'Five thousand of us went down to Chaisang once. I should not like to say how many came back.' },
  ],
  npcs: [
    who('wuguotai', 'wu'), who('lvfan', 'wu'), who('xugong', null), { ...CAST.yuji, faction: null },
    { id: 'ladyxu', name: 'Lady Xu', zh: '徐夫人', faction: 'wu', look: { body: 'female', skin: '#ecc4a0', armor: '#d8d4cc', trim: '#ffffff', cloth: '#b8b4ac', helm: 'tiara', hair: '#1a1410', beard: 'none', weapon: 'none', mount: 'none', cape: false } },
    { id: 'guilan', name: 'Gui Lan', zh: '媯覽', faction: null, look: { body: 'male', skin: '#d9a77f', armor: '#6a6a5a', trim: '#b8a878', cloth: '#3a3a30', helm: 'cap', hair: '#1a1410', beard: 'goatee', weapon: 'sword', mount: 'none', cape: false } },
  ],

  items: [TREASURE.gudingdao, 'tigertally', 'bookofpeace',
    { id: 'jinfanbells', name: 'Brocade Sail Bells', zh: '錦帆鈴', stat: 'war', bonus: 5, desc: "Gan Ning's bells, from his days as a pirate. Merchants on the Yangtze who heard them coming left their cargo, and swam." }],
  treasury: [],

  seats: ['chaisang'], // the court sits elsewhere if it falls (js/events.js `seat`)
  objectives: {
    text: 'Hold what Sun Ce won. Then go up the river for Huang Zu.',
    win: [
      { type: 'flag', flag: 'lujiang_back', towns: ['lujiang'], text: 'Take Lujiang back from Li Shu' },
      { type: 'flag', flag: 'avenged', towns: ['miankou', 'jiangxia'], text: 'Break Mian Mouth, take Xiakou, and settle with Huang Zu' },
    ],
    lose: [
      { type: 'lose_city', city: 'dantu', text: 'Dantu has fallen. The river that three Suns bled for belongs to somebody else.' },
      { type: 'deadline', week: 31, unless: 'jiangxia_fallen', text: "Cao Cao's army has reached Jing, and Xiakou is not in Sun Quan's hands. The men who hold it will open the river to the enemy." },
    ],
  },

  difficulty: { easy: { enemyPower: 1 }, normal: { enemyPower: 1.5, enemyRecruit: 1.05, storyPower: 1.2 }, hard: { enemyPower: 1.8, enemyRecruit: 1.4, storyPower: 1.5 } }, // (measured with the whole path in play: docs/PROGRESSION.md 2.2)

  story: {
    victory: 'On the bank at Xiakou Sun Quan sets out three cups of wine: for his father, his brother, and Ling Cao, who always took the first boat. Huang Zu is dead, and the door of the river is shut. Sun Quan does not know yet how soon he will need it.',
    teaser: 'Cao Cao has written to Sun Quan. He has eight hundred thousand men, and invites him to come hunting. What does he mean to hunt? Listen to the next chapter: Red Cliffs.',
    defeat: 'His brother left him a river, and told him how to keep it. The river did not listen.',
  },

  tutorial: [],

  onMemory: {
    quan_xiangyang: { line: ['narrator', "When he was nine, Sun Quan walked into the enemy's city to ask for his father's body. He is eighteen now, and people still talk of it."] },
    promise_kept: { effects: [{ troops: ['taishici', 0.1] }], line: ['narrator', 'Taishi Ci once gave Sun Ce his word to be back by noon, and he was. He commands at Yuzhang now, and his men are proud of the story.'] },
    zhoutai_scars: { effects: [{ troops: ['zhoutai', 0.1] }], line: ['narrator', "Zhou Tai stands behind Sun Quan's chair. He got twelve wounds in one night saving the boy's life, and the boy has never forgotten it."] },
    huangzu_freed: { line: ['narrator', 'At Xiakou, Huang Zu still keeps the boots he wore on the day Sun Ce spared him and sent him home. He has never put them on again.'] },
  },

  events: [
    // ───────── the hunt ─────────
    {
      id: 'opening', trigger: 'start',
      actions: [
        { do: 'narrate', lines: [
          '200 AD. Sun Jian has been dead nine years. His son Sun Ce has conquered the whole of Jiangdong, the land south of the river.',
          "In the north, Cao Cao and Yuan Shao are about to fight for the realm. Sun Ce means to take Cao Cao's capital while his back is turned.",
        ] },
        { do: 'camera', city: 'dantu', distance: 40 },
        { do: 'dialogue', place: 'dantu', lines: [
          ['zhangzhao', 'We took this off a man swimming the river by night, my lord. It is addressed to Cao Cao.'],
          ['zhangzhao', '"Sun Ce is another Xiang Yu. Call him to court, and be kind to him there. Leave him on the frontier, and he will be the end of us."'],
          ['sunce', "Another Xiang Yu, the great conqueror! Nobody in a prefect's office ever said anything so handsome of me. Did you write this, Master Xu?", { mood: 'wry' }],
          ['xugong', 'It is a forgery, General. I should never have compared you to Xiang Yu.'],
          ['sunce', 'I had not told you whom it was about.', { mood: 'angry' }],
          ['narrator', 'Xu Gong, who had been prefect of Wu, was dead before the lamps were lit.'],
          ['sunquan', 'Xu Gong kept three swordsmen in his house, brother. He fed them for nine years. They all went out this evening, and nobody saw where to.'],
          ['sunce', 'Three men, Quan? I\'ve beaten thirty thousand!'],
          ['sunquan', 'The thirty thousand wanted to go home afterwards.'],
        ] },
        { do: 'narrate', lines: ['Ten days later Sun Ce goes hunting in the hills. He has the best horse in the south, and by noon he has left his guards far behind him.'] },
        { do: 'losses', officer: 'sunce', troops: 0.4 }, // the grooms who could keep up
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'There are three men standing in the bamboo, very still, with a spear, a sword, and a bow.'],
          ['sunce', 'Whose men are you?'],
          ['menke', 'Han Dang\'s, sir. We are shooting deer.'],
          ['sunce', 'Han Dang\'s at Yuzhang, and I know every man he has. I do not know you.'],
          ['menke', 'No, sir. You only knew our master.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'hunt_fight' },
        HUNT_FIGHT,
      ],
    },
    { id: 'hunt_again', trigger: 'week', once: false, when: { flag: 'hunt_fight' }, actions: [HUNT_FIGHT] },
    {
      id: 'hunt_battle', trigger: 'battle_start', once: false, when: { att: 'menke', def: 'sunce', flag: 'hunt_fight' },
      actions: [{ do: 'battle', endure: 60, hunt: true, hero: CUB, foePower: 1.0, time: 'day', place: 'pass', fate: 'slain', loseFate: 'fled', title: 'The Hunt at Dantu', titleZh: '丹徒之獵', music: 'duel',
        held: { gen: 0.7, zh: '不倒', en: 'STILL STANDING', zh1: '立', done: 'Cheng Pu is here', line: 'Sun Ce is still standing when Cheng Pu\'s riders come through the bamboo.', log: 'Sun Ce held off Xu Gong\'s retainers until Cheng Pu came.',
          msg: '<b>Nobody is near you.</b> Three men, and everyone Xu Gong ever fed. Hold on until Cheng Pu finds the horse tracks.' } }],
    },
    {
      id: 'hunt_held', trigger: 'battle_end', when: { att: 'menke', def: 'sunce', flag: 'hunt_fight', escaped: true },
      actions: [
        { do: 'losses', officer: 'sunce', hp: 0.6 },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Sun Ce has his back to a tree, and a broken hunting bow in his hand. He is laughing. There is an arrow in his cheek.'],
          ['sunce', 'You took your time, Cheng Pu. I have been keeping them for you.'],
        ] },
      ],
    },
    {
      id: 'hunt_fell', trigger: 'battle_end', when: { att: 'menke', def: 'sunce', flag: 'hunt_fight', escaped: false },
      actions: [
        { do: 'losses', officer: 'sunce', hp: 0.4 },
        { do: 'losses', in: 'dantu', faction: 'wu', troops: 0.88 }, // the news is in the barracks before he is
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Cheng Pu finds Sun Ce beside his horse, which has not left him. There is an arrow in his cheek, and he is trying to get up.'],
          ['chengpu', 'Lie still, my lord. Lie still! I came too late for your father. I will not come too late for you!', { mood: 'grief' }],
        ] },
      ],
    },
    {
      id: 'hunt_done', trigger: 'battle_end', when: { att: 'menke', def: 'sunce', flag: 'hunt_fight' },
      actions: [
        { do: 'unflag', set: 'hunt_fight' },
        { do: 'flag', set: 'hunt_over' },
        ...['menke', 'menke2', 'menke3'].map((officer) => ({ do: 'status', officer, status: 'dead' })),
        { do: 'effects', list: [{ annal: 'Three retainers of Xu Gong caught Sun Ce alone on the hunt at Dantu. All three were killed, and none of them had tried to run.' }] },
        { do: 'dialogue', place: 'dantu', lines: [
          ['chengpu', 'Three men, my lord. They stood there until we had finished with them. Not one of them ran.'],
          ['sunce', 'For Xu Gong. He must have kept a better table than I thought.', { mood: 'grave' }],
          ['narrator', 'The surgeon is a pupil of Hua Tuo. He looks at the arrowhead for some time before he says that it was poisoned.'],
          ['lvfan', 'A hundred days in bed, he says, my lord, and no anger. If you lose your temper, the wound will open, and he cannot shut it twice.'],
          ['sunce', 'A hundred days? I\'m marching at the end of the month! You can tell him to...', { mood: 'angry' }],
          ['sunquan', 'You are losing your temper, brother, and this is only the first day.'],
        ] },
        { do: 'objective', text: 'Sun Ce is hurt. Rest him at Dantu, and keep the towns quiet.' },
      ],
    },

    // ───────── the holy man ─────────
    {
      id: 'yuji', trigger: 'week', when: { since: { hunt_over: 1 }, notFlag: 'yuji_done', serves: { sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'yuji_done' },
        { do: 'move', officer: 'sunce', city: 'dantu' },
        { do: 'narrate', lines: ["On the twentieth day Sun Ce is out of bed, against orders, and giving a dinner on the gate tower for an envoy of Yuan Shao's."] },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Halfway through the wine his officers begin to go downstairs, one after another, and do not come back.'],
          ['sunce', 'Where\'s everybody going? The jar\'s still full!'],
          ['lvfan', 'It is Yu Ji, my lord. The holy man. He walks the villages with a jar of water, and the sick get up. They have gone down to bow to him.'],
          ['sunce', 'An army at the gate could not get my officers to leave my table. An old man with a jar of water has done it.', { mood: 'grave' }],
          ['yuji', 'I found a book beside a spring when I was young, General. It was all about medicine. I have never taken a coin for it.'],
          ['sunce', 'No. You have only taken two thirds of my officers, and without drawing a sword.', { mood: 'angry' }],
          ['wuguotai', 'Ce, he blessed the boats. He nursed your men through the fever at Wu. You are not to lay a hand on him.'],
          ['lvfan', 'We have had no rain since spring, my lord. Let him pray for it. If it comes, he has earned his life.'],
        ] },
        { do: 'narrate', lines: ['They tie Yu Ji on a stack of firewood, to be burned if it has not rained by noon. At noon there is not a cloud. Then the whole sky opens.'] },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'The officers lift the old man off the wood, and kneel round him in the mud in their good clothes.'],
          ['sunce', 'Look at them. My father died for this river, and they are down on their knees in it to a man with a stick!', { mood: 'angry' }],
        ] },
        { do: 'choice', id: 'yuji', kind: 'decision', place: 'dantu',
          prompt: 'It has rained, as Yu Ji said it would, and every officer Sun Ce has is kneeling to him in the mud. What does Sun Ce do?',
          options: [
            { label: 'Rain is rain. Take his head', zh: '斬', set: 'yuji_killed', history: true, counsel: ['zhangzhao', 'Zhang Jiao also began with a jar of water, my lord. He ended with half a million rebels in yellow scarves.'],
              effects: [{ rep: { dread: 3 } }, { annal: 'Yu Ji prayed for rain and it came. Sun Ce said that the weather was not a witness, and had him put to death at the gate.' }],
              actions: [{ do: 'dialogue', place: 'dantu', lines: [
                ['sunce', 'Rain and sun belong to Heaven, not to him! It can rain without his leave, and it can stop without it! Guards!', { mood: 'angry' }],
                ['wuguotai', 'You have killed a man for being thanked. Your father would not have done that.', { mood: 'grief' }],
                ['narrator', 'The body was put out by the market gate. In the morning it was not there, and nobody in Dantu would say that he had seen it go.'],
              ] }] },
            { label: 'Hear Mother, and let him go', zh: '釋', set: 'yuji_let', counsel: ['wuguotai', 'Your father used to shout at Heaven too, and Heaven never took any notice of him. Let the old man go home, Ce.'],
              effects: [{ rep: { virtue: 3 } }, { remember: 'yuji_spared' }, { annal: 'Yu Ji prayed for rain and it came. Sun Ce had a sword in his hand, and his mother was looking at him, and he let the old man go.' }],
              actions: [{ do: 'dialogue', place: 'dantu', lines: [
                ['sunce', 'Give him his stick. Give him his jar. If he is still inside my walls when I have finished this cup, I shall change my mind.', { mood: 'grave' }],
                ['yuji', 'The rain was on its way in any case, General. I only asked whether it would mind being early.'],
                ['yuji', 'It is you I came about. You are the one who is ill. Lie down, General, and stop counting who bows to whom.'],
                ['narrator', 'It is good advice, and it is a week too late.'],
              ] }] },
          ] },
      ],
    },

    // ───────── the mirror, and the bed (one scene, in parts: what is remembered goes between them) ─────────
    {
      id: 'mirror_ghost', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', flag: 'yuji_killed', serves: { sunce: 'wu' } },
      actions: [
        { do: 'move', officer: 'sunce', city: 'dantu' },
        { do: 'camera', city: 'dantu', distance: 34 },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Sun Ce cannot sleep. He sees Yu Ji at the foot of the bed, and behind the lamp, and in the well, and on the stairs.'],
          ['sunce', 'Do you not see him? He is standing next to you!', { mood: 'angry' }],
          ['wuguotai', 'There is nobody there, Ce. Give me the sword. There is only me.', { mood: 'grief' }],
          ['narrator', 'In the morning he asks for a mirror, to see how the wound does. He looks into it for a long time, and not at the wound.'],
          ['sunce', 'He is behind me. Yu Ji is standing behind me!', { mood: 'grave' }],
          ['narrator', 'He strikes the glass from the table with his fist and cries out, and the wound opens.'],
        ] },
      ],
    },
    {
      id: 'mirror_father', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', flag: 'yuji_let', serves: { sunce: 'wu' } },
      actions: [
        { do: 'move', officer: 'sunce', city: 'dantu' },
        { do: 'camera', city: 'dantu', distance: 34 },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Sun Ce is quiet for six days, which frightens everybody. On the seventh he asks for a mirror, to see how the wound does.'],
          ['sunce', 'What a face! Who is going to follow that up a wall?', { mood: 'grave' }],
          ['wuguotai', 'It will mend.'],
          ['narrator', 'He is still looking. In the glass, over his shoulder, his dead father is waiting by the door in his long coat.'],
          ['sunce', 'Father. Your coat is showing at the neck.', { mood: 'grief' }],
          ['narrator', 'He turns round, too fast, to say something more, and the wound opens.'],
        ] },
      ],
    },
    {
      id: 'deathbed', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', serves: { sunce: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'The surgeon cannot close the wound a second time. Sun Ce sends for his officers, his mother, and his brother Quan.'],
          ['sunce', 'Zhang Zhao, the realm is coming to pieces. We have the river and the men, and we can wait here to see who wins. Look after my brother.', { mood: 'grave' }],
          ['zhangzhao', 'As if he were mine, my lord.', { mood: 'grief' }],
          ['sunce', 'Quan, come here. Bring me my seal. It is yours now.', { mood: 'grave' }],
          ['sunquan', 'I do not want it, brother.', { mood: 'grief' }],
          ['sunce', 'I know. That is why I can give it to you.', { mood: 'grave' }],
          ['sunce', 'To take the men of Jiangdong, and win between two armies, and dare the whole realm for it: there you are not my equal.', { mood: 'grave' }],
          ['sunce', 'To find good men, and use them, and have them give you all they have, and keep this river: there I was never yours.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'deathbed_walk', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', memory: 'quan_xiangyang', serves: { sunce: 'wu' } },
      actions: [{ do: 'dialogue', place: 'dantu', lines: [
        ['sunce', 'You walked into Xiangyang with nothing in your hands, and you walked out with Father. I have only ever walked in with a sword.', { mood: 'grave' }],
        ['sunquan', 'I was afraid the whole way.', { mood: 'grief' }],
        ['sunce', 'I know. You went in all the same. That is why Jiangdong will be safe with you.', { mood: 'grief' }],
      ] }],
    },
    {
      id: 'deathbed_promise', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', memory: 'promise_kept', serves: { sunce: 'wu' } },
      actions: [{ do: 'dialogue', place: 'dantu', lines: [
        ['sunce', 'When you trust a man, Quan, do it out loud. I trusted Taishi Ci once in front of the whole army, and he was back by noon.', { mood: 'grave' }],
      ] }],
    },
    {
      id: 'ce_dies', trigger: 'week', when: { since: { yuji_done: 1 }, notFlag: 'ce_dead', serves: { sunce: 'wu' } },
      actions: [
        { do: 'flag', set: 'ce_dead' },
        { do: 'dialogue', place: 'dantu', lines: [
          ['sunce', 'If it is a thing inside these walls, and you cannot decide it, ask Zhang Zhao. If it is a thing outside them, ask Zhou Yu.', { mood: 'grave' }],
          ['daqiao', 'I have sent for Zhou Yu. He is on the road already, and he will ride the horse to death.', { mood: 'grief' }],
          ['sunce', 'He will not be in time. Tell him he was always going to be the better looking one in the end.', { mood: 'grief' }],
          ['sunce', 'Mother... you still have three sons. I counted. Do not be too hard on them.', { mood: 'grief', pose: 'loss' }],
          ['narrator', 'Sun Ce, called Bofu, whom they named the Little Conqueror. He was twenty-five years old, and he had never been beaten.'],
        ] },
        { do: 'status', officer: 'sunce', status: 'dead' },
        { do: 'succeed', faction: 'wu', ruler: 'sunquan', name: 'Sun Quan' },
        { do: 'item', item: 'gudingdao', to: 'sunquan' },
        { do: 'move', officers: ['sunquan', 'zhangzhao', 'chengpu', 'zhoutai'], city: 'dantu' },
        ...['dantu', 'jianye', 'chaisang', 'yuzhang'].map((c) => ({ do: 'losses', in: c, faction: 'wu', troops: 0.65 })), // some of them go home
        { do: 'effects', list: [{ annal: 'Sun Ce died at Dantu at twenty-five. He gave his seal to his brother Quan, who was eighteen, and who had not asked for it.' }] },
        { do: 'narrate', lines: ['For a day and a night Sun Quan sits on the floor against the bed, and weeps. Outside, the officers have begun to talk in corners.'] },
        { do: 'dialogue', place: 'dantu', lines: [
          ['zhangzhao', 'Is this a time to weep, my lord?'],
          ['sunquan', 'He is not cold, Master Zhang.', { mood: 'grief' }],
          ['zhangzhao', 'There are wolves in the road, and you are holding the door for them. Every town in the south is asking one question tonight.'],
          ['chengpu', 'They are asking whether they still have a lord, or ought to go home.', { mood: 'grief' }],
        ] },
        { do: 'choice', id: 'mourn', kind: 'decision', who: 'sunquan', place: 'dantu',
          prompt: 'Sun Ce is dead. Sun Quan is eighteen, and has not got up from the floor. The army wants to know whether it still has a lord.',
          options: [
            { label: 'Get up. Ride the lines today', zh: '騎', set: 'rode_today', history: true, counsel: ['zhangzhao', 'I have brought your brother\'s armour. It is too large. Put it on, and nobody will be near enough to see.'],
              effects: [{ loyalty: ['zhangzhao', 5] }, { annal: 'Zhang Zhao took the mourning clothes off Sun Quan with his own hands, put him on a horse, and led it out before the army.' }],
              actions: [
                { do: 'rally', in: 'dantu', faction: 'wu', troops: 0.25 },
                { do: 'dialogue', place: 'dantu', lines: [
                  ['narrator', 'Zhang Zhao takes the white mourning clothes off him with his own hands, lifts him into the saddle, and leads the horse out before the army.'],
                  ['narrator', 'It is quite quiet. Then Zhou Tai, who has not said a word in three days, goes down on one knee, and it runs along the ranks like wind.'],
                ] },
              ] },
            { label: 'One more night. Then I ride', zh: '哭', set: 'wept_first', counsel: ['chengpu', 'He is eighteen, Zhang Zhao, and that is his brother in there. Give the boy his night. I will sit outside the door myself.'],
              effects: [{ loyalty: ['chengpu', 6] }, { loyalty: ['zhoutai', 6] }, { annal: 'Sun Quan would not leave his brother until the morning. Cheng Pu and Zhou Tai sat outside the door, and let nobody through it.' }],
              actions: [
                { do: 'fort', city: 'lujiang', add: 1 },
                { do: 'dialogue', place: 'dantu', lines: [
                  ['sunquan', 'He waited for me once, by a river, until it was dark. I will ride in the morning, Master Zhang.', { mood: 'grief' }],
                  ['narrator', 'He does. By then the news has had a night\'s start, and Li Shu of Lujiang has had his gates mended.'],
                ] },
              ] },
          ] },
        { do: 'objective', text: 'Every town is watching a boy of eighteen. Hold what Sun Ce won.' },
      ],
    },

    // ───────── Zhou Yu comes home ─────────
    {
      id: 'zhouyu_home', trigger: 'week', when: { since: { ce_dead: 1 }, notFlag: 'yu_home', serves: { zhouyu: 'wu' } },
      actions: [
        { do: 'flag', set: 'yu_home' },
        { do: 'move', officer: 'zhouyu', city: 'dantu' },
        { do: 'move', officer: 'sunquan', city: 'dantu' },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Zhou Yu comes in from the west with his whole army behind him, in white, and does not get off his horse until he is beside the coffin.'],
          ['zhouyu', 'He was a month older than I was. He never let me forget it.', { mood: 'grief' }],
          ['sunquan', 'Half the hall calls me my lord, Zhou Yu. The other half calls me young man, and looks at the door.'],
          ['narrator', 'Zhou Yu gets up. In front of them all he smooths his sleeves, and goes down on both knees, as a minister does to a king.'],
          ['zhouyu', 'Zhou Yu, commanding in the west, with his whole army. Your brother knew my heart, my lord. I will repay him with my life. Command me.'],
          ['narrator', 'It is very quiet. Then, one after another, all down the hall, the old generals who had been waiting to see go down on their knees.'],
          ['sunquan', 'Thank you. ...Is there anybody else at home like you?', { mood: 'grief' }],
          ['zhouyu', 'One. I asked him for grain once. He had two barns of it. He pointed to one of them, and said that I might have that.'],
          ['sunquan', 'Half of all he had? What did he ask for it?'],
          ['zhouyu', 'Only my name. He had not thought of asking for it until then.', { mood: 'wry' }],
        ] },
        { do: 'join', officer: 'lusu', faction: 'wu', city: 'dantu' },
        { do: 'narrate', lines: ['His name is Lu Su. When the other guests have gone home, Sun Quan calls him back, pulls two couches together, and sends for a jar.'] },
        { do: 'dialogue', place: 'dantu', lines: [
          ['sunquan', 'The house of Han is falling down. My father and my brother meant to hold it up. How do I do that?'],
          ['lusu', 'You cannot, my lord. The Han is not getting up again. And Cao Cao is not going away.'],
          ['lusu', 'So hold this river, my lord, and be one power of three, like one leg of a three-legged pot. Then wait for the other two to weaken.'],
          ['lusu', 'Take Huang Zu while the north is busy. Then all of Jing, as far as the Yangtze runs. Then give yourself a title, and look at the rest.'],
          ['sunquan', 'I only asked how to help the Han.', { mood: 'wry' }],
          ['lusu', 'Yes, my lord. I told you how to win it. I thought you would be asking that next.'],
        ] },
        { do: 'effects', list: [{ annal: 'Zhou Yu knelt to Sun Quan before the old generals had made up their minds, and brought him Lu Su, who spoke of three kingdoms.' }] },
      ],
    },
    {
      id: 'lishu_letter', trigger: 'week', when: { since: { yu_home: 1 }, notFlag: 'lishu_known', owner: { lujiang: 'lishu' } },
      actions: [
        { do: 'flag', set: 'lishu_known' },
        { do: 'relation', a: 'wu', b: 'lishu', rel: 'hostile' },
        { do: 'dialogue', place: 'dantu', lines: [
          ['sunquan', 'I wrote to Li Shu, our own prefect at Lujiang, and asked him to send back our deserters. He has answered.'],
          ['zhuzhi', '"Men go to him who has virtue, and leave him who has none. It is not my custom to send them back."'],
          ['chengpu', 'Your brother gave him that town! He gave him the hat he is wearing!', { mood: 'angry' }],
          ['sunquan', 'He swore an oath to Sun Ce, and none to me. I ought to have thought of that before.', { mood: 'grave' }],
          ['zhouyu', 'Everybody is watching what you will do, my lord: the hill clans, Huang Zu, and some of our own men. Answer this letter with an army.'],
        ] },
        { do: 'choice', id: 'lishu', kind: 'decision', who: 'sunquan', place: 'dantu',
          prompt: 'Li Shu of Lujiang will not serve an eighteen-year-old, and has shut his gates. If he is pressed he will send to Cao Cao for help.',
          options: [
            { label: 'Write to Cao Cao first', zh: '書', set: 'lishu_alone', history: true, counsel: ['lusu', 'Li Shu murdered one of Cao Cao\'s own inspectors last year. Write and say so today, before Li Shu can ask him for soldiers.'],
              effects: [{ annal: 'Before he marched on Li Shu, Sun Quan wrote to Cao Cao to remind him whom Li Shu had murdered. No help came to Lujiang from the north.' }],
              actions: [
                { do: 'supply', gold: -30 },
                { do: 'losses', in: 'lujiang', faction: 'lishu', troops: 0.75 },
                { do: 'dialogue', place: 'lujiang', lines: [
                  ['lishu', 'I begged Cao Cao for soldiers! What do you mean, he sends me his regards?'],
                  ['narrator', 'By the end of the month there is nothing in Lujiang to eat but clay cakes, and men are going over the wall at night.'],
                ] },
              ] },
            { label: 'March before he digs in', zh: '疾', set: 'lishu_rushed', counsel: ['lumeng', 'He has half a ditch and one good gate, sir. In a month he will have a whole ditch. I can count that far.'],
              effects: [{ loyalty: ['lumeng', 5] }, { annal: 'Sun Quan answered Li Shu\'s letter by marching on him the same week, before the ditch at Lujiang was finished.' }],
              actions: [
                { do: 'fort', city: 'lujiang', add: -1 },
                { do: 'orders', add: 1 },
                { do: 'toast', text: 'Lujiang\'s ditch is half dug: its walls are one lower. One more order this week.' },
              ] },
          ] },
        { do: 'objective', text: 'Take Lujiang back from Li Shu. Nothing goes up the river while he sits beside it.' },
      ],
    },
    {
      id: 'guests', trigger: 'week', when: { since: { yu_home: 2 } },
      actions: [
        { do: 'join', officer: 'zhugejin', faction: 'wu', city: 'dantu' },
        { do: 'join', officer: 'xusheng', faction: 'wu', city: 'chaisang' },
        { do: 'dialogue', place: 'dantu', lines: [
          ['narrator', 'Sun Quan opens a guest house at Wu for men of ability, and goes there every evening to see who has come.'],
          ['zhugejin', 'Zhuge Jin, my lord, of Langya. I have a long face, a small library, and no enemies.'],
          ['sunquan', 'Zhuge, of Langya? Then you have a brother. Why has he not come with you?'],
          ['zhugejin', 'He is growing vegetables at Longzhong, my lord. He says that he is waiting for a better class of visitor.', { mood: 'wry' }],
          ['xusheng', 'Xu Sheng. I can hold a wall, my lord. I would sooner have two hundred men who will stay on it than two thousand who might.'],
          ['sunquan', 'Chaisang has a wall, and Huang Zu\'s son looks at it every spring. Take your two hundred.'],
        ] },
        { do: 'toast', text: 'Zhuge Jin joins at Dantu, and Xu Sheng at Chaisang.' },
      ],
    },

    // ───────── the towns that wanted to see ─────────
    {
      id: 'lujiang_taken', trigger: 'capture', when: { city: 'lujiang', to: 'player', flag: 'ce_dead' },
      actions: [
        { do: 'flag', set: 'lujiang_back' },
        { do: 'status', officer: 'lishu', status: 'dead' },
        { do: 'effects', list: [{ annal: 'Sun Quan took Lujiang from Li Shu in his first campaign. He was eighteen, and thirty thousand people changed their minds about him.' }] },
        { do: 'dialogue', place: 'lujiang', lines: [
          ['lishu', 'I served your brother! I served him for five years!'],
          ['sunquan', 'You did. He gave you a town and three thousand men for it. I have come to ask for both of them back.', { mood: 'grave' }],
          ['narrator', 'Li Shu was dead by evening. In the hills that week, three clans came down with their taxes, and apologised for the delay.'],
          ['chengpu', 'You stood in the ditch with them, my lord. I looked round, and there you were.'],
          ['sunquan', 'I was trying to think where he would have stood. Then I thought he would have been over the wall by then.', { mood: 'grief' }],
        ] },
        { do: 'objective', text: 'Lujiang is back. Settle the hills while the fleet makes ready for Huang Zu.' },
      ],
    },
    {
      id: 'hills_words', trigger: 'battle_start', when: { city: 'xuancheng', kind: 'siege', player: true },
      actions: [{ do: 'dialogue', place: 'xuancheng', lines: [
        ['hongming', 'Which one is this? We have already had the father, and the brother.'],
        ['zhoutai', '...This is the one who stays.'],
      ] }],
    },
    {
      id: 'hills_taken', trigger: 'capture', when: { city: 'xuancheng', to: 'player' },
      actions: [
        { do: 'supply', food: 40 },
        { do: 'dialogue', place: 'xuancheng', lines: [
          ['zhuzhi', 'They do not hate us, my lord. They hate being counted. I have asked them to count each other, and send me the total.'],
        ] },
      ],
    },
    {
      id: 'poyang_taken', trigger: 'capture', when: { city: 'poyang', to: 'player' },
      actions: [
        { do: 'supply', food: 60 },
        { do: 'dialogue', place: 'poyang', lines: [
          ['dongxi', 'Peng Hu had ten thousand men and one boat, my lord. I went for the boat.'],
          ['narrator', 'The marshes of Poyang send down forty barges of rice, and four hundred boatmen who would like to see Jiangxia.'],
        ] },
      ],
    },
    {
      id: 'danyang', trigger: 'week', when: { since: { ce_dead: 5 }, owner: { jianye: 'player' }, notFlag: 'danyang_over' },
      actions: [
        { do: 'flag', set: 'danyang_over' },
        { do: 'narrate', lines: [
          'Sun Yi, the third brother, governed Danyang from Moling. He was as quick as Sun Ce, and he drank.',
          'One night, after a dinner, two of his own officers had him killed at the door.',
        ] },
        { do: 'dialogue', place: 'jianye', lines: [
          ['guilan', 'A widow needs a roof, Lady Xu, and I have the keys to this one. Marry me, and nobody will trouble you.'],
          ['ladyxu', 'He is not yet buried, General. Give me until the dark of the moon to finish mourning. Then come, and I shall have dressed.'],
          ['narrator', 'At the dark of the moon she puts on silk, and lights the lamps. The maids can hear her laughing. They think that she has gone mad.'],
          ['guilan', 'There! I said that you would see reason.'],
          ['ladyxu', 'I have seen it. Captain Sun! Captain Fu! Where are you?', { mood: 'angry' }],
          ['narrator', 'Two old soldiers of her husband\'s step out from behind the curtain, where they have been standing since noon.'],
          ['narrator', 'When Sun Quan rides in with his army next day, she is wearing white again, and both men have been taken to the grave.'],
          ['sunquan', 'I came to help you, sister.', { mood: 'grief' }],
          ['ladyxu', 'Then hold the lamp for me, my lord. I want my husband to see that he has been avenged.', { mood: 'grief' }],
        ] },
        { do: 'rally', in: 'jianye', faction: 'wu', troops: 0.2 },
        { do: 'effects', list: [{ annal: 'Gui Lan and Dai Yuan murdered Sun Yi at Danyang. His widow, Lady Xu, had them both killed at her own door, and put her mourning on again.' }] },
      ],
    },

    // ───────── the first war: Ling Cao ─────────
    {
      id: 'first_war', trigger: 'week', when: { since: { ce_dead: 5 }, flag: 'lujiang_back', notFlag: 'first_war', owner: { miankou: 'huangzu' }, serves: { lingcao: 'wu', lingtong: 'wu', ganning: 'huangzu', sunquan: 'wu' } },
      actions: [
        { do: 'flag', set: 'first_war' },
        { do: 'narrate', lines: ['203 AD. After three good harvests there are more boats at Chaisang than there is water for them. Sun Quan is ready to attack Huang Zu.'] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['zhangzhao', 'May I ask who wants this war, my lord?'],
          ['sunquan', 'I asked my father that. He said, "I do." I have been waiting twelve years to hear a better answer.'],
          ['zhangzhao', 'And have you?'],
          ['sunquan', 'Huang Zu is the door of Jing. Whoever comes down on us will come through it. I want it shut, and I want to be the one holding the bolt.'],
          ['sunquan', '...And he killed my father. Both of those, Master Zhang. I would sooner say it than have you wonder.', { mood: 'grave' }],
          ['lingcao', 'Then that is settled. The first boat is mine. It always is.'],
          ['lingtong', 'And the second is mine.'],
          ['lingcao', 'You are fifteen. You are in the third, and you will keep your shield up, and you will not tell your mother.', { mood: 'wry' }],
        ] },
        { do: 'camera', city: 'miankou', distance: 38 },
        { do: 'dialogue', place: 'miankou', lines: [
          ['narrator', 'Ling Cao breaks Huang Zu\'s line before the drums have finished, and goes on up the river after him, alone, in one light boat.'],
          ['narrator', "In the reeds stands Gan Ning, once a pirate, and now Huang Zu's man. He has a bow, and he is holding his bells so that they do not ring."],
          ['ganning', 'That grey one, in front. What a pity. Look how he rows.'],
          ['narrator', 'One arrow is enough. Ling Cao falls.'],
          ['lingtong', 'Father!', { mood: 'grief' }],
        ] },
        { do: 'status', officer: 'lingcao', status: 'dead' },
        { do: 'move', officers: ['lingtong', 'lumeng'], city: 'chaisang' },
        { do: 'rally', in: 'chaisang', faction: 'wu', troops: 0.25 }, // his father's boatmen
        { do: 'dialogue', place: 'miankou', lines: [
          ['lumeng', 'The recall is sounding! Ling Tong, he is dead, and they are all round him! Turn the boat!'],
          ['lingtong', 'Then I know where he is.', { mood: 'grave' }],
        ] },
        { do: 'flag', set: 'body_fight' },
        BODY_FIGHT,
      ],
    },
    { id: 'body_again', trigger: 'week', once: false, when: { flag: 'body_fight' }, actions: [BODY_FIGHT] },
    {
      id: 'body_battle', trigger: 'battle_start', once: false, when: { att: 'ganning', def: 'lingtong', flag: 'body_fight' },
      actions: [{ do: 'battle', endure: 55, hunt: true, hero: SON, foePower: 0.7, time: 'dusk', place: 'fleet', fate: 'fled', loseFate: 'fled', title: 'Ling Tong Goes Back', titleZh: '凌統奪父', music: 'duel',
        naval: { home: 'foe' },
        held: { gen: 0.6, zh: '奪還', en: 'HE HAS HIM', zh1: '還', done: 'Out of the ring', line: 'Ling Tong has his father\'s boat in tow, and is out of the ring.', log: 'Ling Tong fought his way in to his father\'s boat, and out again with it.',
          msg: '<b>He is fifteen, and he has gone back.</b> Hold on in the middle of Huang Zu\'s fleet until his father\'s boat is tied to his own.' } }],
    },
    {
      id: 'body_held', trigger: 'battle_end', when: { kind: 'field', att: 'ganning', def: 'lingtong', flag: 'body_fight', escaped: true },
      actions: [
        { do: 'effects', list: [{ deed: ['lingtong', 'Fifteen years old, turned back into Huang Zu\'s fleet, and brought his father home.'] }, { annal: 'Gan Ning shot Ling Cao out of the first boat before Mian Mouth. Ling Tong, who was fifteen, went in alone and brought his father\'s body out.' }] },
        { do: 'level', officer: 'lingtong', add: 2 },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'Ling Tong brings the boat in to the bank himself. He will not let anybody help him with the rope.'],
          ['ganning', 'Let that one go. I do not shoot them on the way home.'],
        ] },
      ],
    },
    {
      id: 'body_lost', trigger: 'battle_end', when: { kind: 'field', att: 'ganning', def: 'lingtong', flag: 'body_fight', escaped: false },
      actions: [
        { do: 'losses', in: 'chaisang', faction: 'wu', troops: 0.8 },
        { do: 'effects', list: [{ annal: 'Gan Ning shot Ling Cao out of the first boat before Mian Mouth. Ling Tong went in for his father, and the fleet went in for Ling Tong.' }] },
        { do: 'level', officer: 'lingtong', add: 1 },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['narrator', 'It takes Huang Gai and forty boats to get him out. He has hold of his father\'s belt, and they have to lift the two of them together.'],
          ['ganning', 'Let them have him. I do not shoot them on the way home.'],
        ] },
      ],
    },
    {
      id: 'body_done', trigger: 'battle_end', when: { kind: 'field', att: 'ganning', def: 'lingtong', flag: 'body_fight' },
      actions: [
        { do: 'unflag', set: 'body_fight' },
        { do: 'flag', set: 'first_war_over' },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['sunquan', 'At every wall my brother ever climbed, your father was over it first. He would not even wait for them to steady the ladder.', { mood: 'grief' }],
          ['sunquan', 'His men are yours, Ling Tong, and his command, and whatever is in my storehouse that you can carry.', { mood: 'grave' }],
          ['lingtong', 'I heard bells, my lord, when the man who shot him moved. I should know them again.', { mood: 'grave' }],
          ['narrator', 'Huang Zu has lost half his ships, and kept his wall. Sun Quan takes the fleet home to bury one more father.'],
        ] },
        { do: 'objective', text: 'Huang Zu\'s boom holds the river. Make ready at Chaisang and Lujiang, and wait for a way in.' },
      ],
    },

    // ───────── the man with the bells ─────────
    {
      id: 'slighted', trigger: 'week', when: { since: { first_war_over: 1 }, notFlag: 'ganning_here', serves: { ganning: 'huangzu', huangzu: 'huangzu', sufei: 'huangzu' } },
      actions: [
        { do: 'camera', city: 'jiangxia', distance: 36 },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['sufei', 'Gan Ning saved your life, my lord. Without that arrow you would be in a cage. He ought to have a command.'],
          ['huangzu', 'He is a pirate, Su Fei. One does not promote a pirate. One counts the spoons.'],
          ['narrator', 'That evening Su Fei brings a jar of wine down to the moorings, and the two of them drink it on an upturned boat.'],
          ['ganning', 'Three years! I\'ve pulled him out of the water by his collar! And he still calls me the man with the bells!'],
          ['sufei', 'We are not young, Gan Ning, and life is short. I have had you made magistrate at Zhu. Our lord was glad to be rid of you.'],
          ['ganning', 'Zhu is a day\'s row from Sun Quan.'],
          ['sufei', 'Is it? I have had a word with the river guard on that stretch. That night they will be looking at the moon, and not at the river.', { mood: 'wry' }],
          ['ganning', 'They will ask you how I got away. What will you say?'],
          ['sufei', 'That you were a pirate. He will tell everybody he said so first.', { mood: 'wry' }],
        ] },
        { do: 'move', officer: 'ganning', city: 'zhu' },
        { do: 'ai', faction: 'huangzu', holds: ['ganning'] },
      ],
    },
    {
      id: 'ganning_comes', trigger: 'week', when: { since: { first_war_over: 3 }, notFlag: 'ganning_here' },
      actions: [
        { do: 'join', officer: 'ganning', faction: 'wu', city: 'chaisang', troops: 0.9 },
        { do: 'item', item: 'jinfanbells', to: 'ganning' },
        { do: 'move', officers: ['sunquan', 'lingtong', 'lumeng'], city: 'chaisang' },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['lumeng', 'There is a man outside with eight hundred sailors, my lord. He would like to serve you. He thinks it is likelier you will hang him.'],
          ['sunquan', 'What is his name?'],
          ['narrator', 'Lü Meng does not have to say it. Somebody is crossing the yard, and there are bells ringing on his belt.'],
          ['zhouyu', 'He is in tune, at any rate.', { mood: 'wry' }],
          ['ganning', 'My name is Gan Ning, sir. It was I who shot Ling Cao. I thought you had better hear that first, and from me.'],
          ['ganning', 'I shot for the lord I had. I was three years looking for a better one, and all that while you were a day down the river.'],
        ] },
        { do: 'choice', id: 'bells', kind: 'decision', who: 'sunquan', place: 'chaisang',
          prompt: 'Gan Ning, who killed Ling Cao, has come to serve Ling Cao\'s lord. Ling Tong is in the next room. What does Sun Quan say?',
          options: [
            { label: 'Stand up. We need you', zh: '迎', set: 'bells_welcome', history: true, counsel: ['lumeng', 'He hit what he aimed at, sir. Give him something better to aim at. I will stand surety for him.'],
              effects: [{ loyalty: ['ganning', 8] }, { loyalty: ['lingtong', -5] }, { annal: 'Gan Ning came over the river to Sun Quan, who raised him up and gave him a command. Nobody told Ling Tong until it was done.' }],
              actions: [{ do: 'dialogue', place: 'chaisang', lines: [
                ['sunquan', 'You have come, and I am glad of it. Why should I sit here bearing grudges? Get up, Gan Ning, and tell me about Huang Zu.'],
                ['narrator', 'In the next room somebody puts a cup down, very carefully, and goes out by the other door.'],
              ] }] },
            { label: 'First, go in and face the boy', zh: '見', set: 'bells_faced', counsel: ['chengpu', 'There is a lad in there with his father\'s sword across his knees. Nobody has asked him anything.'],
              effects: [{ loyalty: ['lingtong', 6] }, { loyalty: ['ganning', 3] }, { annal: 'Gan Ning came over the river to Sun Quan, who sent him first, without his sword, into the room where Ling Tong was sitting.' }],
              actions: [{ do: 'dialogue', place: 'chaisang', lines: [
                ['ganning', 'I am the man who shot your father. I have come in without a sword.'],
                ['lingtong', 'Did he say anything?', { mood: 'grave' }],
                ['ganning', 'No. He was laughing. He had just gone past my last picket. I never saw a man row like it.', { mood: 'grave' }],
                ['lingtong', 'You will take those bells off when I am in the room.', { mood: 'grave' }],
                ['narrator', 'Gan Ning unties the bells from his belt, puts them inside his coat, and holds them still with his hand.'],
              ] }] },
          ] },
        { do: 'dialogue', place: 'chaisang', lines: [
          ['ganning', 'Huang Zu is old and half deaf. His men are not paid, and his boats leak. Take him now, and then go west, and do not stop until you see Shu.'],
          ['zhangzhao', 'And who is to mind this house while the army is in Shu?'],
          ['ganning', 'You are, sir. Our lord trusts you with his house. If you are afraid to be left alone in it, what did he hire you for?'],
          ['sunquan', "This year's war is like this cup, Gan Ning. I am giving it to you. Never mind Master Zhang. Drink it.", { mood: 'wry' }],
        ] },
        { do: 'flag', set: 'ganning_here' },
        { do: 'toast', text: '<b>The river road is open.</b> Gan Ning knows the channels to Mian Mouth, and the hill road from Lujiang to Zhu.' },
        { do: 'objective', text: 'March on Mian Mouth and Xiakou, before the end of week 30.' },
      ],
    },

    // ───────── the two great ships ─────────
    { id: 'boom', trigger: 'march', when: { through: 'miankou', player: true, ...BOOM_WHEN }, actions: BOOM },
    { id: 'boom_week', trigger: 'week', when: { weekGte: 20, ...BOOM_WHEN }, actions: BOOM },
    { id: 'boom_again', trigger: 'week', once: false, when: { flag: 'boom_fight' }, actions: [BOOM_FIGHT] },
    {
      id: 'boom_battle', trigger: 'battle_start', once: false, when: { att: 'dongxi', def: 'chenjiu', flag: 'boom_fight', choice: { boom: 0 } },
      actions: [{ do: 'battle', hero: TWICE, foePower: 0.7, retreatAt: 0.2, retreatMen: 0.25, fate: 'slain', loseFate: 'fled', time: 'dawn', place: 'fleet', title: 'The Two Great Ships', titleZh: '沔口斷鎖',
        naval: { home: 'foe', chained: 'foe' },
        note: '<b>They are moored, and you are not.</b> The great ships cannot turn. Get alongside, and board them.' }],
    },
    {
      id: 'boom_battle_fire', trigger: 'battle_start', once: false, when: { att: 'dongxi', def: 'chenjiu', flag: 'boom_fight', choice: { boom: 1 } },
      actions: [{ do: 'battle', hero: TWICE, foePower: 0.7, retreatAt: 0.2, retreatMen: 0.25, fate: 'slain', loseFate: 'fled', time: 'night', weather: 'embers', place: 'fleetfire', title: 'The Two Great Ships', titleZh: '沔口火船',
        naval: { fire: true, fireships: 3, fireFrom: 'player', home: 'foe', chained: 'foe' },
        note: '<b>They are moored, and the wind is yours.</b> Let the fire boats go in first, and board what is left.' }],
    },
    {
      id: 'boom_won', trigger: 'battle_end', when: { kind: 'field', att: 'dongxi', def: 'chenjiu', flag: 'boom_fight', winnerSide: 'player' },
      actions: [
        { do: 'owner', city: 'miankou', faction: 'wu' },
        { do: 'status', officer: 'chenjiu', status: 'dead' },
        { do: 'move', officers: ['zhangshuo', 'denglong'], city: 'jiangxia' },
        { do: 'effects', list: [{ deed: ['dongxi', 'Cut the cables of the two great ships at Mian Mouth.'] }, { loyalty: ['lingtong', 3] }, { annal: 'The great ships at Mian Mouth were cut adrift, and Lü Meng took the admiral\'s head. The river to Xiakou lay open.' }] },
        { do: 'dialogue', place: 'miankou', lines: [
          ['narrator', 'The cables part. The two great ships turn round slowly in the stream, and go off down the river with nobody steering.'],
          ['lumeng', 'The admiral stood up out of his chair, my lord. It is the first time he has done it in a year.'],
          ['sunquan', 'Dong Xi, they will still be talking about what you did this morning with an axe when I am forgotten. Drink this.'],
        ] },
      ],
    },
    {
      id: 'boom_lost', trigger: 'battle_end', when: { kind: 'field', att: 'dongxi', def: 'chenjiu', flag: 'boom_fight', winner: 'chenjiu' },
      actions: [
        { do: 'fort', city: 'miankou', add: -1 },
        { do: 'losses', in: 'miankou', faction: 'huangzu', troops: 0.85 },
        { do: 'dialogue', place: 'miankou', lines: [
          ['narrator', 'Dong Xi comes back over the side with his armour full of bolts. But one cable is gone, and one of the great ships is on a sandbank.'],
          ['dongxi', 'It is half a door now, my lord. We can go round it, by the bank.'],
        ] },
      ],
    },
    { id: 'boom_done', trigger: 'battle_end', when: { kind: 'field', att: 'dongxi', def: 'chenjiu', flag: 'boom_fight' }, actions: [{ do: 'unflag', set: 'boom_fight' }] },
    {
      id: 'zhu_taken', trigger: 'capture', when: { city: 'zhu', to: 'player' },
      actions: [{ do: 'dialogue', place: 'zhu', lines: [
        ['ganning', 'I was magistrate here for nine days. I did not hang anybody. They have put up a stone about it.', { mood: 'wry' }],
      ] }],
    },

    // ───────── Xiakou ─────────
    {
      id: 'xiakou_words', trigger: 'battle_start', when: { city: 'jiangxia', kind: 'siege', player: true, serves: { huangzu: 'huangzu' } },
      actions: [{ do: 'dialogue', place: 'jiangxia', lines: [
        ['huangzu', 'Is that the child? I gave him his father back! Tell him so! It was all perfectly correct!'],
        ['sunquan', 'Liu Biao gave him back, sir. I know he did. I was the one who asked.', { mood: 'grave' }],
      ] }],
    },
    {
      id: 'xiakou_boots', trigger: 'battle_start', when: { city: 'jiangxia', kind: 'siege', player: true, memory: 'huangzu_freed', serves: { huangzu: 'huangzu' } },
      actions: [
        { do: 'losses', in: 'jiangxia', faction: 'huangzu', troops: 0.92 },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'There are old soldiers on the wall who remember a night when the Suns sent their general home for nothing, in his own boots.'],
          ['narrator', 'Some of them put down their spears, and walk away from the wall.'],
        ] },
      ],
    },
    { id: 'huangzu_slips', trigger: 'battle_start', once: false, when: { officer: 'huangzu', player: true, notFlag: 'jiangxia_fallen' }, actions: [{ do: 'battle', fate: 'fled' }] },
    {
      id: 'xiakou_taken', trigger: 'capture', when: { city: 'jiangxia', to: 'player' },
      actions: [
        { do: 'flag', set: 'jiangxia_fallen' },
        { do: 'flag', set: 'boom_over' },
        { do: 'unflag', set: 'boom_fight' },
        { do: 'status', officer: 'sufei', status: 'reserve' }, // taken at his post: the story keeps him
        { do: 'join', officer: 'huangzu', faction: 'huangzu', city: 'anlu', troops: 0.55 },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['lumeng', 'The town is ours, my lord, but Huang Zu is not in it. The east gate is open. One cart went out, an hour ago.'],
          ['huanggai', 'What sort of cart?'],
          ['lumeng', 'Vegetables, sir.'],
          ['huanggai', 'He got away under a load of turnips once before. Get me a horse.', { mood: 'angry' }],
        ] },
        { do: 'move', officers: ['sunquan', 'ganning', 'huanggai', 'lumeng', 'handang'], city: 'jiangxia' },
        { do: 'choice', id: 'chase', kind: 'decision', who: 'sunquan', place: 'jiangxia',
          prompt: 'Xiakou has fallen, and Huang Zu has slipped out by the east gate with the last of his guard. Whom does Sun Quan send after him?',
          options: [
            { label: 'Gan Ning. He knows the road', zh: '寧', set: 'chase_bells', history: true, counsel: ['ganning', 'He always goes by the mill, my lord. He thinks that nobody has noticed. Give me until dark.'],
              effects: [{ loyalty: ['ganning', 4] }],
              actions: [{ do: 'rally', in: 'jiangxia', faction: 'wu', troops: 0.2 }, { do: 'flag', set: 'chase_fight' }, CHASE_BELLS] },
            { label: 'Huang Gai. It is his turn', zh: '蓋', set: 'chase_old', counsel: ['huanggai', 'I had that man by the belt once, and we gave him back. I am too old to leave a thing half done.'],
              effects: [{ loyalty: ['huanggai', 6] }],
              actions: [{ do: 'rally', in: 'jiangxia', faction: 'wu', troops: 0.2 }, { do: 'flag', set: 'chase_fight' }, CHASE_OLD] },
          ] },
      ],
    },
    { id: 'chase_again', trigger: 'week', once: false, when: { flag: 'chase_fight', choice: { chase: 0 } }, actions: [CHASE_BELLS] },
    { id: 'chase_again_old', trigger: 'week', once: false, when: { flag: 'chase_fight', choice: { chase: 1 } }, actions: [CHASE_OLD] },
    {
      id: 'chase_battle', trigger: 'battle_start', once: false, when: { att: 'ganning', def: 'huangzu', flag: 'chase_fight', kind: 'field' },
      actions: [{ do: 'battle', hero: BELLS, foePower: 0.75, fate: 'captured', loseFate: 'fled', time: 'dusk', place: 'fields', title: 'The East Gate of Xiakou', titleZh: '夏口追擊', music: 'duel' }],
    },
    {
      id: 'chase_battle_old', trigger: 'battle_start', once: false, when: { att: 'huanggai', def: 'huangzu', flag: 'chase_fight', kind: 'field' },
      actions: [{ do: 'battle', hero: AGAIN, foePower: 0.75, fate: 'captured', loseFate: 'fled', time: 'dusk', place: 'fields', title: 'The East Gate of Xiakou', titleZh: '夏口追擊', music: 'duel' }],
    },
    {
      id: 'chase_won_bells', trigger: 'battle_end', when: { kind: 'field', att: 'ganning', def: 'huangzu', flag: 'chase_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ deed: ['ganning', 'Caught Huang Zu on the road from Xiakou, and would not be paid for it.'] }, { annal: 'Gan Ning caught Huang Zu on the mill road, seventeen years after Mount Xian.' }] },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'The cart is lying on its side, and there are turnips all over the road. Huang Zu is standing among them.'],
          ['huangzu', 'Gan Ning! It is you! Thank Heaven. I always meant to do something for you, you know. I was speaking of it only yesterday.'],
          ['ganning', 'Were you, sir? All these years you have never once called me by my name.'],
        ] },
      ],
    },
    {
      id: 'chase_won_old', trigger: 'battle_end', when: { kind: 'field', att: 'huanggai', def: 'huangzu', flag: 'chase_fight', winnerSide: 'player' },
      actions: [
        { do: 'effects', list: [{ deed: ['huanggai', 'Took Huang Zu a second time, on the road from Xiakou, and did not give him back.'] }, { annal: 'Huang Gai caught Huang Zu on the mill road, seventeen years after he had last let him go.' }] },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'The cart is lying on its side, and there are turnips all over the road. Huang Zu is standing among them.'],
          ['huanggai', 'Seventeen years, Huang Zu. I kept the rope.', { mood: 'grave' }],
        ] },
      ],
    },
    {
      id: 'chase_lost', trigger: 'battle_end', when: { kind: 'field', def: 'huangzu', flag: 'chase_fight', winner: 'huangzu' },
      actions: [
        { do: 'losses', officers: ['ganning', 'huanggai', 'lumeng', 'handang'], troops: 0.85 },
        { do: 'effects', list: [{ annal: 'Huang Zu fought off the pursuit from Xiakou, and was killed at dusk by a common horseman named Feng Ze, who did not know who he was.' }] },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'The guard of Jiangxia turn at bay on the mill road, and hold it until dark, and their general gets clean away.'],
          ['narrator', "A trooper named Feng Ze stops an old carter whose boots are much too good. He takes his head, and only later learns that it is Huang Zu's."],
        ] },
      ],
    },
    {
      id: 'chase_done', trigger: 'battle_end', when: { kind: 'field', def: 'huangzu', flag: 'chase_fight' },
      actions: [
        { do: 'unflag', set: 'chase_fight' },
        { do: 'flag', set: 'huangzu_dead' },
        { do: 'status', officer: 'huangzu', status: 'dead' },
        { do: 'move', officers: ['sunquan', 'ganning', 'lingtong', 'lumeng', 'huanggai'], city: 'jiangxia' },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'They bring Sun Quan the head in a box. For a while he does not open it. Then he does, and shuts it again.'],
          ['sunquan', 'He is so small. I was nine. I remembered somebody much larger.', { mood: 'grief' }],
          ['sunquan', 'There, Father. Ce wanted to do this for you, and then I did. Now it is done, and I do not know what I am to want next.', { mood: 'grief', pose: 'loss' }],
        ] },
        { do: 'objective', text: 'Xiakou is taken and Huang Zu is dead. There is a feast tomorrow.' },
      ],
    },

    // ───────── the second box, and the feast ─────────
    {
      id: 'sufei', trigger: 'week', when: { since: { huangzu_dead: 1 }, notFlag: 'avenged' },
      actions: [
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', "Before he sailed, Sun Quan had two boxes made for two heads. One was Huang Zu's. The other is for his commander Su Fei, now a prisoner."],
          ['narrator', 'Halfway through the wine Gan Ning comes round the table, and knocks his head on the floor, and does not stop.'],
          ['ganning', "It was Su Fei who helped me get away to you, my lord. But for him I'd be bones in a ditch, and you'd still be outside this town!"],
          ['ganning', 'By your law he ought to die. I am asking you for his head.', { mood: 'grief' }],
          ['sunquan', 'And if I let him go, and he runs?'],
          ['ganning', 'He would owe you his life, and he would not run if you chased him. But if he does, my lord, put my head in the box.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'sufei', kind: 'decision', who: 'sunquan', place: 'jiangxia',
          prompt: 'Su Fei was Huang Zu\'s commander, and he is the man who let Gan Ning go. Gan Ning offers his own head for him.',
          options: [
            { label: 'He is yours, Gan Ning', zh: '赦', set: 'sufei_freed', history: true, counsel: ['lusu', 'You will have bought two men with one box, my lord. I cannot remember a better price.'],
              effects: [{ loyalty: ['ganning', 8] }, { rep: { virtue: 3 } }, { annal: 'Sun Quan had a box made for Su Fei\'s head. Gan Ning offered his own in place of it, and Sun Quan sent the box back to the carpenter.' }],
              actions: [
                { do: 'join', officer: 'sufei', faction: 'wu', city: 'jiangxia', troops: 0.4 },
                { do: 'dialogue', place: 'jiangxia', lines: [
                  ['sufei', 'I told them that you were a pirate.', { mood: 'wry' }],
                  ['ganning', 'You said that you would. Sit down. They have kept you some fish.'],
                ] },
              ] },
            { label: 'His life, but behind a door', zh: '囚', set: 'sufei_held', counsel: ['zhangzhao', 'A law that bends for one friend will be leaned on by everybody\'s. Keep him, my lord, and keep him well.'],
              effects: [{ loyalty: ['zhangzhao', 5] }, { loyalty: ['ganning', -4] }, { rep: { dread: 2 } }, { annal: 'Sun Quan gave Su Fei his life for Gan Ning\'s sake, and three years behind a door for everybody else\'s.' }],
              actions: [{ do: 'dialogue', place: 'jiangxia', lines: [
                ['sunquan', 'He will not die. But there are widows at that table, Gan Ning, and I have to be able to look at them as well.', { mood: 'grave' }],
                ['ganning', 'Then I will take him his dinner, my lord. He did it for me.'],
              ] }] },
          ] },
      ],
    },
    {
      id: 'feast', trigger: 'week', when: { since: { huangzu_dead: 1 }, notFlag: 'avenged', serves: { lingtong: 'wu', ganning: 'wu' } },
      actions: [
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'It is late, and loud. Then one end of the table is not loud any more. Ling Tong is on his feet, and his father\'s sword is out.'],
          ['lingtong', 'A sword dance, to amuse the company. I want a partner. ...HIM.', { mood: 'angry' }],
          ['ganning', 'I dance with two halberds, lad. Mind your sleeves.'],
          ['lumeng', 'And I dance with a shield! Extremely badly! Make some room, both of you!'],
          ['narrator', 'Lü Meng has got in between them, with a shield in one hand and a carving knife in the other, and is turning round and round.'],
          ['sunquan', 'Stop.', { mood: 'grave' }],
        ] },
        { do: 'choice', id: 'feud', kind: 'decision', who: 'sunquan', place: 'jiangxia',
          prompt: 'Ling Tong has drawn on the man who killed his father, at Sun Quan\'s own table. Both of them won him this town. What does Sun Quan do?',
          options: [
            { label: 'Post them on different rivers', zh: '分', set: 'feud_parted', history: true, counsel: ['zhouyu', 'Some notes will never go together, my lord. One learns to seat the two players a long way apart.'],
              effects: [{ remember: 'feud_open' }, { loyalty: ['ganning', 3] }, { annal: 'Ling Tong drew his father\'s sword on Gan Ning at the feast of Xiakou. Sun Quan sent Gan Ning up the river that night, with an army.' }],
              actions: [{ do: 'dialogue', place: 'jiangxia', lines: [
                ['sunquan', 'Gan Ning, there are five thousand men and a fleet for you up the river. You are leaving now. Take your bells.', { mood: 'grave' }],
                ['sunquan', "Ling Tong, I cannot give you what you want. I need you both: the man who shot your father, and your father's son.", { mood: 'grief' }],
                ['lingtong', 'He will come back down the river one day, my lord.', { mood: 'grave' }],
                ['sunquan', 'Yes. I hope that by then there will be somebody you both like less.', { mood: 'grave' }],
              ] }] },
            { label: 'Stand between them himself', zh: '立', set: 'feud_stood', counsel: ['lumeng', 'I\'ve got a shield, my lord, and I\'m out of steps. This one has to be you!'],
              effects: [{ remember: 'feud_cooled' }, { loyalty: ['lingtong', 6] }, { rep: { virtue: 2 } }, { annal: 'Ling Tong drew his father\'s sword on Gan Ning at the feast of Xiakou. Sun Quan stood in front of the point of it until it was put down.' }],
              actions: [{ do: 'dialogue', place: 'jiangxia', lines: [
                ['sunquan', 'When I was nine, Ling Tong, I knelt to the lord whose men had killed my father. I knocked my head on his floor, and called him "my lord".', { mood: 'grave' }],
                ['lingtong', 'And did you forgive them?', { mood: 'grief' }],
                ['sunquan', 'No. Huang Zu is in that box, and it has not stopped hurting. You get up and do the next thing, and the pain gets up and comes along.', { mood: 'grief' }],
                ['narrator', 'After a while the sword goes down. Gan Ning takes the bells off his belt, and lays them on the table by the empty cup.'],
                ['ganning', 'Your father was the best man I ever fought. I have wanted to say so to your face. I should want somebody to say it to my son.', { mood: 'grave' }],
                ['lingtong', 'I will fight beside you. I will not drink with you.', { mood: 'grave' }],
              ] }] },
          ] },
        { do: 'camera', city: 'jiangxia', distance: 44 },
        { do: 'dialogue', place: 'jiangxia', lines: [
          ['narrator', 'It is 208 AD. While they are clearing the table, a boat comes in from the north bank with its lamps out.'],
          ['lusu', 'Liu Biao is dead, my lord, and his sons are not speaking. And Cao Cao has turned south, with everything he has.'],
          ['lusu', 'Let me go to Jing, to mourn with them. The sons are no use to us. But there is a guest in that house, and his name is Liu Bei.'],
          ['sunquan', 'Liu Biao gave me my father back. Take a good present, Lu Su. And look at the man who stands behind Liu Bei.', { mood: 'grave' }],
        ] },
        { do: 'effects', list: [{ annal: 'Xiakou fell, and Huang Zu with it. Sun Quan was twenty-six. He sent Lu Su up the river to a funeral.' }] },
        { do: 'flag', set: 'avenged' },
      ],
    },

    // ───────── on the way ─────────
    {
      id: 'find_book', trigger: 'search', when: { city: 'dantu', flag: 'yuji_done' },
      actions: [{ do: 'item', item: 'bookofpeace' }, { do: 'toast', text: 'Found under Yu Ji\'s mat: the Book of Peace. It is all about medicine, as he said.' }],
    },
    {
      id: 'find_tally', trigger: 'search', when: { city: 'lujiang', owner: { lujiang: 'player' } },
      actions: [{ do: 'item', item: 'tigertally' }, { do: 'toast', text: 'Found in Li Shu\'s strongbox: the Tiger Tally Sun Ce lent him, wrapped in the letter that asked for it back.' }],
    },

    // ───────── Night Talks ─────────
    {
      id: 'night_note', trigger: 'week', when: { since: { yu_home: 1 }, notFlag: 'first_war' },
      actions: [
        { do: 'nighttalk', city: 'dantu', pair: ['sunquan', 'zhouyu'], title: 'A Wrong Note', effects: [{ loyalty: ['zhouyu', 5] }], lines: [
          ['narrator', 'Late. Zhou Yu is tuning Sun Ce\'s zither, which has not been played for a month.'],
          ['sunquan', 'They say that if a player gets one note wrong, you turn round and look at him.'],
          ['zhouyu', 'Your brother used to do it on purpose. He was the worst player in the south. He only wanted me to turn round.'],
          ['sunquan', 'Will you tell me when I do it?'],
          ['zhouyu', 'My lord, I have been listening since I rode in. You are flat, now and then. You have not been wrong.'],
        ] },
      ],
    },
    {
      id: 'night_red', trigger: 'week', when: { since: { ce_dead: 2 }, notFlag: 'boom_over' },
      actions: [
        { do: 'nighttalk', city: 'chaisang', pair: ['sunquan', 'lumeng'], title: 'Red Leggings', effects: [{ loyalty: ['lumeng', 5] }], lines: [
          ['narrator', 'Sun Quan means to fold the small commands into the large ones. All day he has been inspecting them.'],
          ['sunquan', 'Your company was the best turned out of any, Lü Meng. Red coats, red leggings. I had not thought we paid you enough for that.'],
          ['lumeng', 'You do not, sir. I bought the cloth on credit. I heard that the scruffy ones were to be broken up.'],
          ['sunquan', 'So you put your whole company into debt in order to keep it.'],
          ['lumeng', 'Yes, sir. ...Is it still going to be broken up?'],
          ['sunquan', 'I am going to double it. And I am going to send you somebody who can teach you to read the bill.', { mood: 'wry' }],
        ] },
      ],
    },
    {
      id: 'night_scars', trigger: 'week', when: { since: { first_war_over: 1 }, notFlag: 'avenged' },
      actions: [
        { do: 'nighttalk', city: 'chaisang', pair: ['lingtong', 'huanggai'], title: 'The Third Boat', effects: [{ loyalty: ['lingtong', 5] }], lines: [
          ['narrator', 'Ling Tong is sharpening a sword that was sharp an hour ago. Huang Gai sits down beside him, and takes out a stone of his own.'],
          ['huanggai', 'Your father and I were put in the same boat once. He threw me out of it. He said that I was making it late.'],
          ['lingtong', 'How do you go on with it? You were there when Sun Jian died, and you were there when Sun Ce died.'],
          ['huanggai', 'I have buried two lords, lad. I will tell you what I have learned. There is always another boat, and somebody has to be in it.'],
          ['lingtong', 'That is all?'],
          ['huanggai', 'It has got me out of bed every morning since.'],
        ] },
      ],
    },
    {
      id: 'deadline_warning', trigger: 'week', when: { week: 26, notFlag: 'jiangxia_fallen' },
      actions: [{ do: 'dialogue', lines: [['lusu', 'My lord, Cao Cao has dug a lake to teach his northerners to fight on water. He is coming for this river. We need Xiakou within five weeks.']] }],
    },
  ],
};
