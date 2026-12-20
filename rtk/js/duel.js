import { officerTechnique } from './performance.js';
// Duel rules that do not need the scene: the three moves and the signature move, how an exchange comes out,
// combo strings, fighting spirit (氣), every officer's signature move, and the pools of swings and
// choreographies an exchange is drawn from so that two exchanges in a row rarely look alike.
// js/battle.js plays all of this out on the field; tools/duel-check.mjs checks it.

// ---------- moves ----------
// `hand` is the move's sign in scissors, paper, stone, the game everyone already knows, laid on the same circle:
// Strike (scissors) cuts Break (paper), Break (paper) wraps Guard (stone), Guard (stone) blunts Strike (scissors).
export const MOVE = {
  strike: { zh: '斬', en: 'STRIKE', hand: '✌️', sign: 'scissors', tell: (n) => `${n} coils for a quick slash. Looks like a Strike` },
  guard: { zh: '守', en: 'GUARD', hand: '✊', sign: 'stone', tell: (n) => `${n} sinks into a low, careful stance. Looks like a Guard` },
  break: { zh: '崩', en: 'BREAK', hand: '✋', sign: 'paper', tell: (n) => `${n} raises the weapon high for a heavy blow. Looks like a Break` },
  sig: { zh: '氣', en: 'SIGNATURE', tell: (n) => `${n} gathers every ounce of spirit. Looks like a Signature move` },
};
export const BASIC = ['strike', 'guard', 'break'];
// the move that beats each move
export const COUNTER = { strike: 'guard', guard: 'break', break: 'strike' };
// the move each move beats
export const BEATS = { strike: 'break', guard: 'strike', break: 'guard' };
const title = (m) => MOVE[m].en[0] + MOVE[m].en.slice(1).toLowerCase();
/** A move's sign beside its character, for HTML: `<i class="hand">✌️</i>`, hidden from screen readers. */
export const handHTML = (m) => (MOVE[m]?.hand ? `<i class="hand" aria-hidden="true">${MOVE[m].hand}</i>` : '');
/** The whole circle in words: "✌️ Strike beats ✋ Break · ✋ Break beats ✊ Guard · ✊ Guard beats ✌️ Strike". */
export const RPS_LINE = ['strike', 'break', 'guard'].map((m) => `${MOVE[m].hand} ${title(m)} beats ${MOVE[BEATS[m]].hand} ${title(BEATS[m])}`).join(' · ');

// ---------- fighting spirit ----------
// Spirit builds through the duel; at SPIRIT_MAX the officer can spend it all on his signature move. Taking a
// blow builds it fastest, so the officer who is behind gets his answer sooner.
export const SPIRIT_MAX = 4;
export const SPIRIT_GAIN = { win: 1, lose: 2, clash: 1, weather: 1 };

// What one exchange comes to. a, b: the two moves (side 0, side 1).
//   guard2       both guard: nothing happens
//   clash        the same attack: both are cut a little
//   win          w wins with an ordinary move
//   sigClash     both unleash their signature moves
//   sig          w's signature move lands in full (against Strike or Break)
//   weathered    w's signature move meets a Guard: it lands, but much of it is held back
export function outcome(a, b) {
  if (a === 'sig' && b === 'sig') return { kind: 'sigClash', w: -1 };
  if (a === 'sig' || b === 'sig') {
    const w = a === 'sig' ? 0 : 1, other = w ? a : b;
    return { kind: other === 'guard' ? 'weathered' : 'sig', w };
  }
  if (a === b) return { kind: a === 'guard' ? 'guard2' : 'clash', w: -1 };
  return { kind: 'win', w: COUNTER[b] === a ? 0 : 1 };
}

// How much of a signature move a Guard lets through.
export const WEATHER = 0.45, WEATHER_PIERCE = 0.72;

// ---------- combos ----------
// Winning exchanges in a row build a combo: a longer string of blows that hits harder in all. The extra
// damage is the same as it always was (a quarter more per win in the string); the string shows it.
export const comboMult = (n) => 1 + 0.25 * Math.max(0, n - 1);
// Blows in the string: every win lands at least two (a cut, then the blow that counts), one more for each win
// in a row after the first, and the greatest fighters (WAR 90 and over) add a blow once a combo is going.
// Never more than four. The damage is the same however many blows carry it (splitHits).
export const comboHits = (n, war) => Math.max(2, Math.min(4, n + 1 + (war >= 90 && n >= 2 ? 1 : 0)));
// Split a total into n blows: the last carries the weight, the ones before it are quick cuts.
export function splitHits(total, n) {
  if (n <= 1) return [total];
  const last = n === 2 ? 0.6 : n === 3 ? 0.5 : 0.4;
  const each = (total * (1 - last)) / (n - 1);
  return [...Array(n - 1).fill(each), total * last];
}

// ---------- signature moves ----------
// Named techniques retain their weapon's hit count and multiplier unless a
// historical feat below explicitly defines them. Fields:
//   zh, en      the move's name on the card (en is short enough for a button)
//   line        the caption on the card: the deed or the saying the move is named for
//   arche       how it plays out: crescent (a moon blade flies first), heaven (a sword of light falls from the
//               sky), roar (a shout that staggers), quake (a leap and a ground-splitting blow), flurry (a blur
//               of cuts), volley (a string of glowing arrows, then the blade), feint (an afterimage draws the
//               guard, the real cut comes from the side), charge (a headlong rush that drives through),
//               dragon (a serpent of light coils ahead of the thrust)
//   hits        blows in the move
//   mul         its damage against a clean blow's (a Strike is 1.15)
//   effect      pierce (a Guard holds back less of it), drain (the foe's spirit is broken: back to nothing),
//               heal (wins back a share of the damage dealt), insight (the next exchange is read for certain),
//               momentum (counts as one more win toward a combo), ward (the next blow taken is halved)
//   col         the colour of its light
export const ARCHES = ['crescent', 'heaven', 'roar', 'quake', 'flurry', 'volley', 'feint', 'charge', 'dragon'];
export const EFFECTS = { pierce: 'pierces the guard', drain: 'shakes the foe\'s spirit', heal: 'wins back health', insight: 'reads the next exchange', momentum: 'feeds the combo', ward: 'wards off the next blow' };
export const SIGNATURES = {
  // Wei
  caocao: { zh: '寧我負人', en: 'Betray the World', line: 'Better I betray the world than let the world betray me.', arche: 'feint', hits: 3, mul: 1.45, effect: 'insight', col: '#8fb6ff' },
  xiahoudun: { zh: '拔矢啖睛', en: 'One-Eyed Vow', line: 'My parents gave me this eye. I will not cast it away!', arche: 'flurry', hits: 4, mul: 1.5, effect: 'heal', col: '#ff6a3a' },
  dianwei: { zh: '古之惡來', en: 'E Lai Reborn', line: 'Cao Cao named him the E Lai of old, the strongest man of a fallen age.', arche: 'quake', hits: 3, mul: 1.65, effect: 'ward', col: '#ffb040' },
  xiahouyuan: { zh: '三日五百', en: 'Divine Swiftness', line: 'Three days, five hundred li. Six days, a thousand.', arche: 'volley', hits: 4, mul: 1.5, effect: 'momentum', col: '#9be07a' },
  xuchu: { zh: '裸衣鬥', en: 'Bare-Chested Fury', line: 'He threw off his armour and fought on, a tiger gone mad.', arche: 'quake', hits: 3, mul: 1.6, effect: 'momentum', col: '#ffcf5a' },
  xunyu: { zh: '王佐之才', en: "Kingmaker's Gambit", line: 'The talent that every king must have at his side.', arche: 'feint', hits: 3, mul: 1.3, effect: 'insight', col: '#b9d4ff' },
  caoren: { zh: '鐵壁', en: 'Iron Wall', line: 'Twice he rode back into the ring of spears to bring his men out.', arche: 'charge', hits: 3, mul: 1.5, effect: 'ward', col: '#a8c0d8' },
  caohong: { zh: '天下可無洪', en: 'Spare Hong, Not You', line: 'The realm can do without Cao Hong, but not without you, my lord.', arche: 'charge', hits: 3, mul: 1.4, effect: 'ward', col: '#9ab8e8' },
  yujin: { zh: '毅重', en: 'Iron Discipline', line: 'Of all Cao Cao\'s generals, the strictest in keeping his ranks.', arche: 'dragon', hits: 3, mul: 1.4, effect: 'ward', col: '#8aa0c8' },
  lidian: { zh: '儒將', en: 'Scholar General', line: 'A reader of the classics who never quarrelled over merit.', arche: 'feint', hits: 3, mul: 1.35, effect: 'insight', col: '#b0c8f0' },
  yuejin: { zh: '先登', en: 'First Up the Wall', line: 'Always the first man over the enemy rampart.', arche: 'charge', hits: 3, mul: 1.45, effect: 'momentum', col: '#7aa8ff' },
  // the Coalition
  liubei: { zh: '雌雄雙劍', en: 'Twin Swords of Virtue', line: 'Do no evil, however small. Do every good, however slight.', arche: 'flurry', hits: 5, mul: 1.45, effect: 'heal', col: '#7fe0a0' },
  guanyu: { zh: '溫酒斬', en: 'Before the Wine Cools', line: 'He rode out, and came back with Hua Xiong\'s head before his wine had cooled.', arche: 'crescent', hits: 3, mul: 1.7, effect: 'momentum', col: '#5fe08a' },
  zhangfei: { zh: '燕人怒吼', en: 'Roar of Yan', line: 'I am Zhang Yide of Yan! Who dares fight me to the death?', arche: 'roar', hits: 4, mul: 1.65, effect: 'drain', col: '#ff8a3a' },
  sunjian: { zh: '江東猛虎', en: 'Tiger of Jiangdong', line: 'The Tiger of Jiangdong, first of the coalition through the gates of Luoyang.', arche: 'charge', hits: 4, mul: 1.55, effect: 'momentum', col: '#ff6a5a' },
  chengpu: { zh: '鐵脊蛇矛', en: 'Serpent Spear', line: 'Eldest of Sun Jian\'s officers, called Lord Cheng by the whole army.', arche: 'dragon', hits: 3, mul: 1.45, effect: 'momentum', col: '#ff8a70' },
  huanggai: { zh: '鐵鞭', en: 'Iron Whip', line: 'An old soldier of Sun Jian, and as hard as his whip.', arche: 'quake', hits: 3, mul: 1.45, effect: 'ward', col: '#ff9a7a' },
  yuanshao: { zh: '四世三公', en: 'Four Generations', line: 'Four generations of his house held the highest offices of the Han.', arche: 'volley', hits: 3, mul: 1.35, effect: 'drain', col: '#f5d77a' },
  yanliang: { zh: '河北上將', en: 'First Blade of Hebei', line: 'Yuan Shao\'s first blade, feared from the river to the passes.', arche: 'crescent', hits: 3, mul: 1.55, effect: 'pierce', col: '#ffd060' },
  wenchou: { zh: '河北雙雄', en: 'Twin Terror of Hebei', line: 'With Yan Liang, the twin terror of the north.', arche: 'dragon', hits: 4, mul: 1.55, effect: 'momentum', col: '#ffc040' },
  // Dong Zhuo's court
  dongzhuo: { zh: '暴虐', en: "Tyrant's Crush", line: 'He burned Luoyang and dragged the court to Chang\'an.', arche: 'quake', hits: 3, mul: 1.5, effect: 'drain', col: '#cfa0f0' },
  liru: { zh: '鴆酒', en: 'Poisoned Cup', line: 'It was he who poured the wine for the young emperor.', arche: 'feint', hits: 3, mul: 1.25, effect: 'drain', col: '#a070d0' },
  huaxiong: { zh: '關西猛將', en: 'Terror of Sishui', line: 'At Sishui Gate he took the heads of three coalition champions.', arche: 'crescent', hits: 3, mul: 1.55, effect: 'momentum', col: '#d080ff' },
  xurong: { zh: '汴水伏兵', en: 'Ambush at the Bian', line: 'At the Bian River his arrows nearly took Cao Cao\'s life.', arche: 'volley', hits: 4, mul: 1.4, effect: 'insight', col: '#b890e0' },
  lijue: { zh: '西涼狼', en: 'Wolf of Liang', line: 'When Dong Zhuo fell, he and his riders took Chang\'an for themselves.', arche: 'charge', hits: 3, mul: 1.4, effect: 'momentum', col: '#c090f0' },
  // Lu Bu's wolves
  lubu: { zh: '方天裂地', en: 'Sky-Splitting Halberd', line: 'Among men, Lu Bu. Among horses, Red Hare.', arche: 'heaven', hits: 5, mul: 1.9, effect: 'pierce', col: '#ff3a3a' },
  zhangliao: { zh: '威震逍遙', en: 'Terror of Xiaoyao', line: 'South of the river, children stopped crying at his name.', arche: 'charge', hits: 4, mul: 1.5, effect: 'drain', col: '#ff9050' },
  gaoshun: { zh: '陷陣營', en: 'Formation Breaker', line: 'His seven hundred never failed to break a line.', arche: 'dragon', hits: 4, mul: 1.55, effect: 'pierce', col: '#ff7060' },
  diaochan: { zh: '閉月', en: 'Moon-Hiding Dance', line: 'So lovely that the moon hid behind the clouds.', arche: 'feint', hits: 4, mul: 1.3, effect: 'insight', col: '#ffa0c8' },
  chengong: { zh: '中牟去意', en: 'Parting at Zhongmou', line: 'He freed Cao Cao on the road at Zhongmou, and then left him.', arche: 'feint', hits: 3, mul: 1.25, effect: 'insight', col: '#e0b0b0' },
  // Wan and Jing (Wei chapter 3)
  zhangxiu: { zh: '百鳥朝鳳', en: 'Hundred Birds Spear', line: 'The spear art of the north: a hundred birds bow to the phoenix.', arche: 'dragon', hits: 5, mul: 1.6, effect: 'pierce', col: '#e0b890' },
  jiaxu: { zh: '算無遺策', en: 'No Plan Left Out', line: 'He never once laid a plan that left something out.', arche: 'feint', hits: 3, mul: 1.35, effect: 'insight', col: '#b8a8d0' },
  hucheer: { zh: '盜戟', en: 'Halberd Thief', line: 'He could carry five hundred jin and walk seven hundred li in a day.', arche: 'quake', hits: 3, mul: 1.4, effect: 'drain', col: '#d8a060' },
  caoang: { zh: '捨馬救父', en: 'My Horse, Father', line: 'At the Yu river he gave his father his horse, and stayed on the bank.', arche: 'charge', hits: 3, mul: 1.35, effect: 'ward', col: '#9ab8e8' },
  guojia: { zh: '十勝十敗', en: 'Ten Victories', line: 'He named ten ways Cao Cao would win and ten ways Yuan Shao would lose.', arche: 'feint', hits: 3, mul: 1.3, effect: 'insight', col: '#b0b8ff' },
  wenpin: { zh: '江夏之盾', en: 'Shield of Jiangxia', line: 'He wept for his fallen lord, and then held the river for thirty years.', arche: 'dragon', hits: 3, mul: 1.45, effect: 'ward', col: '#e8a0d0' },
  zangba: { zh: '泰山寇', en: 'Bandit of Mount Tai', line: 'Lord of the Mount Tai outlaws, and loyal to Lu Bu to the end.', arche: 'quake', hits: 3, mul: 1.45, effect: 'drain', col: '#e08060' },
};
// The technique an officer without a signature of his own uses: named for his weapon.
export const TECHNIQUE = {
  sword: { zh: '連環斬', en: 'Linked Cuts', line: 'Cut after cut, never a breath between them.', arche: 'flurry', hits: 3, mul: 1.35, effect: null },
  glaive: { zh: '偃月斬', en: 'Half-Moon Cut', line: 'The long blade sweeps round like the rising moon.', arche: 'crescent', hits: 3, mul: 1.35, effect: null },
  halberd: { zh: '戟舞', en: 'Halberd Dance', line: 'Hook, thrust and cut in one turning motion.', arche: 'flurry', hits: 3, mul: 1.35, effect: null },
  spear: { zh: '穿心槍', en: 'Heart-Seeker', line: 'Straight to the heart, through any gap in the armour.', arche: 'dragon', hits: 3, mul: 1.35, effect: null },
  axe: { zh: '開山斧', en: 'Mountain Cleaver', line: 'A blow to split a mountain.', arche: 'quake', hits: 3, mul: 1.35, effect: null },
  club: { zh: '碎地擊', en: 'Earth Breaker', line: 'The ground itself gives way.', arche: 'quake', hits: 3, mul: 1.35, effect: null },
  mace: { zh: '碎甲錘', en: 'Armour Crusher', line: 'Iron folds under iron.', arche: 'quake', hits: 3, mul: 1.35, effect: null },
  twin: { zh: '雙刃旋', en: 'Whirling Pair', line: 'Two blades, one storm.', arche: 'flurry', hits: 4, mul: 1.35, effect: null },
  chakram: { zh: '雙刃旋', en: 'Whirling Pair', line: 'Two blades, one storm.', arche: 'flurry', hits: 4, mul: 1.35, effect: null },
  bow: { zh: '連珠箭', en: 'String of Pearls', line: 'Arrow after arrow, like pearls on a thread.', arche: 'volley', hits: 4, mul: 1.35, effect: null },
  fan: { zh: '妖風', en: 'Uncanny Wind', line: 'A wind from nowhere, and the blade behind it.', arche: 'feint', hits: 3, mul: 1.3, effect: null },
  staff: { zh: '妖風', en: 'Uncanny Wind', line: 'A wind from nowhere, and the blade behind it.', arche: 'feint', hits: 3, mul: 1.3, effect: null },
};
const SIG_COL = { crescent: '#9be0ff', heaven: '#ffe08a', roar: '#ffb060', quake: '#ffc070', flurry: '#ffffff', volley: '#c8ff9a', feint: '#d0c0ff', charge: '#ffd27a', dragon: '#9fe8ff' };
// The officer's signature move, with id (his own id, or 'tech_<weapon>') and own (true for a move of his own).
export function signatureOf(gen) {
  const own = SIGNATURES[gen?.id];
  // His four-hit flurry has the same properties on both sides of the Xiaopei story event.
  if (gen?.id === 'xiahoudun' && gen.look?.eyepatch === false) {
    return { id: gen.id, own: true, ...own, zh: '先鋒破陣', en: 'Vanguard Rush', line: 'I ride first. Follow through the breach!' };
  }
  if (own) return { id: gen.id, own: true, ...own };
  const k = gen?.look?.weapon || 'sword';
  const t = TECHNIQUE[k] || TECHNIQUE.sword;
  if (gen?.special?.name && gen.special.zh) return officerTechnique(gen,t,SIG_COL);
  return { id: 'tech_' + k, own: false, col: SIG_COL[t.arche], ...t };
}

// ---------- swings: several clips for each move, so the same move is not always the same cut ----------
// Clips are KayKit Adventurers animations (assets/models/kaykit/anims). Keyed by weapon family.
const POLE = ['glaive', 'halberd', 'spear', 'staff', 'axe', 'club'];
const fam = (k) => (k === 'fan' ? 'fan' : k === 'twin' || k === 'chakram' ? 'twin' : POLE.includes(k) ? 'pole' : 'one');
export const weaponFam = fam;
export const CLIPS = {
  one: {
    strike: ['Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal', 'Melee_1H_Attack_Stab'],
    break: ['Melee_1H_Attack_Chop', 'Melee_2H_Attack_Chop'],
    spin: ['Melee_2H_Attack_Spin', 'Melee_1H_Attack_Slice_Horizontal'],
  },
  pole: {
    strike: ['Melee_2H_Attack_Slice', 'Melee_2H_Attack_Stab', 'Melee_2H_Attack_Spinning'],
    break: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Spin'],
    spin: ['Melee_2H_Attack_Spin', 'Melee_2H_Attack_Spinning'],
  },
  twin: {
    strike: ['Melee_Dualwield_Attack_Slice', 'Melee_1H_Attack_Slice_Horizontal', 'Melee_1H_Attack_Stab'],
    break: ['Melee_Dualwield_Attack_Chop', 'Melee_2H_Attack_Chop'],
    spin: ['Melee_2H_Attack_Spin', 'Melee_Dualwield_Attack_Slice'],
  },
  fan: {
    strike: ['Ranged_Magic_Shoot', 'Melee_1H_Attack_Slice_Diagonal'],
    break: ['Ranged_Magic_Spellcasting', 'Melee_1H_Attack_Chop'],
    spin: ['Ranged_Magic_Raise', 'Ranged_Magic_Spellcasting'],
  },
};
export const HIT_CLIPS = ['Hit_A', 'Hit_B'];
// spear users stab first: their strike pool leads with the thrust
const lead = (k, pool) => (k === 'spear' ? ['Melee_2H_Attack_Stab', ...pool.filter((c) => c !== 'Melee_2H_Attack_Stab')] : pool);
// The swing for `move` (strike, break or spin), never the one this fighter used last time if there is another.
// mem: any object to remember the last swing on (the officer's model).
export function swingClip(weaponKind, move, mem, rnd = Math.random) {
  if (move === 'guard') return 'Melee_Block';
  const pool = lead(weaponKind, (CLIPS[fam(weaponKind)] || CLIPS.one)[move === 'spin' ? 'spin' : move === 'break' ? 'break' : 'strike']);
  const key = '_dlLast_' + move;
  let c = pool[Math.floor(rnd() * pool.length)];
  if (pool.length > 1 && mem && c === mem[key]) c = pool[(pool.indexOf(c) + 1) % pool.length];
  if (mem) mem[key] = c;
  return c;
}

// ---------- riding techniques: how blows land between two riders ----------
// Mounted officers fought in passes: they closed at the gallop, struck at reach, cut as they went by and
// struck again once past. The moves here are the classic ones of the cavalry spear and halberd:
//   連刺  chain thrust: quick thrusts at full reach as the horses close
//   直刺  thrust: one straight thrust from the gallop
//   衝鋒  couched lance: the shaft held tight and the horse's speed driven through the point
//   劈    downward chop: the blade brought down from above as the horses meet
//   橫掃  passing sweep: the blade swung flat across the foe as the horses pass
//   勾    hook and pull: the side blade of a halberd (戟) hooked behind the foe and dragged, to unseat them
//   槍尾  butt strike: the butt of the shaft driven back into the foe just after passing
//   回馬槍 returning-horse spear: the rider, already past, turns in the saddle and thrusts back at the foe
// d: how far ahead the foe is (metres along the field) when the blow lands; below zero they are already behind.
// swing: the kind of swing (techClip). fx and sfx: the look and the sound of the blow.
export const RIDE_TECH = {
  chain: { zh: '連刺', en: 'Chain thrust', d: 4.6, swing: 'stab', fx: 'thrust', sfx: 'dThrust' },
  thrust: { zh: '直刺', en: 'Thrust', d: 3.2, swing: 'stab', fx: 'thrust', sfx: 'dThrust' },
  lance: { zh: '衝鋒', en: 'Couched lance', d: 2.3, swing: 'stab', fx: 'thrust', sfx: 'dPierce' },
  chop: { zh: '劈', en: 'Downward chop', d: 1.5, swing: 'chop', fx: 'chop', sfx: 'dChop' },
  sweep: { zh: '橫掃', en: 'Passing sweep', d: 0.1, swing: 'sweep', fx: 'sweep', sfx: 'dSweep' },
  hook: { zh: '勾', en: 'Hook and pull', d: -0.9, swing: 'sweep', fx: 'hook', sfx: 'dHook' },
  butt: { zh: '槍尾', en: 'Butt strike', d: -1.5, swing: 'stab', fx: 'butt', sfx: 'dButt' },
  back: { zh: '回馬槍', en: 'Returning-horse spear', d: -2.7, swing: 'stab', fx: 'back', sfx: 'dPierce' },
};
// Strings of riding blows, in the order they land (the foe ahead first, then beside, then behind). A string
// of n blows is the last n of its list, so its heavy blow is always the last one.
export const RIDES = {
  returning: ['chain', 'chain', 'thrust', 'sweep', 'back'], // 回馬槍: thrusts, a cut in passing, the thrust back
  lance: ['chain', 'chain', 'chain', 'thrust', 'lance'], // thrusts at reach, then the couched lance
  sweep: ['chain', 'thrust', 'chop', 'chop', 'sweep'], // the long blade: chops as they meet, the sweep as they pass
  hook: ['chain', 'thrust', 'sweep', 'hook', 'back'], // the halberd: cut, hook and drag, then the thrust back
  flurry: ['chain', 'chain', 'chain', 'chain', 'thrust'], // a storm of thrusts before the horses meet
  smash: ['chain', 'chain', 'chain', 'thrust', 'chop'], // thrusts, then one great blow from above
  counter: ['chop', 'sweep', 'hook', 'butt', 'back'], // after a parry: everything from the passing on
};
// The strings each weapon rides with (the signature moves choose their own: SIG_RIDE).
const RIDE_BY = { spear: ['returning', 'lance'], halberd: ['hook', 'returning', 'sweep'], glaive: ['sweep', 'returning', 'smash'], pole: ['returning', 'sweep'], one: ['returning', 'sweep', 'smash'], twin: ['sweep', 'returning'], fan: ['returning', 'sweep'] };
export const SIG_RIDE = { heaven: 'hook', crescent: 'sweep', dragon: 'returning', charge: 'lance', flurry: 'flurry', roar: 'smash', quake: 'smash', volley: 'returning', feint: 'returning' };
// The string for a rider with weaponKind to land n blows with: a counter (after a parry) uses the moves from the
// passing on; otherwise a string that suits the weapon, not the same one twice running (mem: the officer's model).
export function rideString(weaponKind, n, { kind = 'win', name = null, mem = null, rnd = Math.random } = {}) {
  let key = name;
  if (!key && kind === 'counter') key = 'counter';
  if (!key) {
    const pool = RIDE_BY[weaponKind] || RIDE_BY[fam(weaponKind)] || RIDE_BY.one;
    key = pool[Math.floor(rnd() * pool.length)];
    if (pool.length > 1 && mem && key === mem._dlRide) key = pool[(pool.indexOf(key) + 1) % pool.length];
    if (mem) mem._dlRide = key;
  }
  const list = RIDES[key] || RIDES.returning;
  const m = Math.max(1, Math.min(n, list.length));
  return list.slice(list.length - m);
}
// The clip for a kind of swing with a weapon: a thrust, a flat sweep, a chop from above, or a spinning blow.
const TECH_CLIP = {
  pole: { stab: 'Melee_2H_Attack_Stab', sweep: 'Melee_2H_Attack_Slice', chop: 'Melee_2H_Attack_Chop', spin: 'Melee_2H_Attack_Spin' },
  one: { stab: 'Melee_1H_Attack_Stab', sweep: 'Melee_1H_Attack_Slice_Horizontal', chop: 'Melee_1H_Attack_Chop', spin: 'Melee_2H_Attack_Spin' },
  twin: { stab: 'Melee_1H_Attack_Stab', sweep: 'Melee_Dualwield_Attack_Slice', chop: 'Melee_Dualwield_Attack_Chop', spin: 'Melee_2H_Attack_Spin' },
  fan: { stab: 'Ranged_Magic_Shoot', sweep: 'Melee_1H_Attack_Slice_Diagonal', chop: 'Melee_1H_Attack_Chop', spin: 'Ranged_Magic_Spellcasting' },
};
export const techClip = (weaponKind, swing) => (TECH_CLIP[fam(weaponKind)] || TECH_CLIP.one)[swing] || TECH_CLIP.one.stab;

// ---------- choreographies: how an exchange plays out on foot ----------
// Each outcome has a few ways to play out; the duel never picks the same one twice in a row for an outcome.
export const VARIANTS = {
  guard2: ['wary', 'circle'],
  clash: ['meet', 'bind'],
  strike: ['lunge', 'sidestep'],
  break: ['leap', 'spin', 'bash'],
  counter: ['riposte', 'slip'],
};
export function pickVariant(mem, key, rnd = Math.random) {
  const list = VARIANTS[key];
  let v = list[Math.floor(rnd() * list.length)];
  if (list.length > 1 && v === mem[key]) v = list[(list.indexOf(v) + 1) % list.length];
  mem[key] = v;
  return v;
}

// ---------- the AI ----------
// style: the officer's duel style (js/banter.js DUEL_STYLE). me/foe: { int, hp (0..1), spirit, hist (their own
// last moves), foeHist (the other side's last moves), insight (the other side's move, known for certain, or null) }.
// The officer's style sets the base odds; clever officers counter the move used most; with a full spirit he may
// unleash his signature, and against a foe whose spirit is full a careful officer guards more.
export function duelAI(style, me, foe, rnd = Math.random) {
  if (me.insight) return rnd() < 0.75 ? (me.insight === 'sig' ? 'guard' : COUNTER[me.insight]) : pickW(style.w, rnd);
  const w = { ...style.w, sig: 0 };
  const theirs = (me.foeHist || []).slice(-3).filter((m) => m !== 'sig');
  if (theirs.length >= 2) {
    const n = {};
    for (const m of theirs) n[m] = (n[m] || 0) + 1;
    const fav = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
    if (n[fav] >= 2) w[COUNTER[fav]] += style.read * (0.4 + me.int / 100) * 1.4;
  }
  if (me.hp < 0.3) w.guard += 0.6;
  if (foe.spirit >= SPIRIT_MAX) w.guard += 0.35 + style.read * 0.45;
  if (me.spirit >= SPIRIT_MAX) {
    const tot = w.strike + w.guard + w.break;
    // a reckless fighter lets it fly at once; a cunning one waits for a better moment (less when his foe is
    // also ready, since a Guard would hold much of it back), but not forever
    const eager = style.read <= 0.4 ? 0.55 : style.read >= 1 ? 0.3 : 0.42;
    const p = eager * (foe.spirit >= SPIRIT_MAX ? 0.75 : 1) + (me.hp < 0.35 ? 0.2 : 0);
    w.sig = (tot * p) / (1 - p);
  }
  return pickW(w, rnd);
}
function pickW(w, rnd) {
  const keys = ['strike', 'guard', 'break', 'sig'];
  const tot = keys.reduce((s, k) => s + (w[k] || 0), 0);
  let r = rnd() * tot;
  for (const k of keys) { r -= w[k] || 0; if (r <= 0) return k; }
  return 'strike';
}
