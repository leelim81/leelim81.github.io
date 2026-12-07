// Officer classes. Every officer fights as one of five kinds, each with its own strengths and weaknesses, a
// circle of influence round him on the field (his aura: who stands inside it gains something) and a musou of
// its own. The point is the choice they force: drive the line forward, or keep it back round a fragile officer
// whose musou can turn the day, or send fast men round the enemy's line to cut down theirs.
//
//   騎 Rider      fast and even-handed. Aura: men inside move and strike harder at a run. Rides down Archers and
//                 Strategists; blunted by the Ironclad.
//   重 Ironclad   slow, very hard to kill. Aura: men inside take less harm and hold their nerve when flanked.
//                 Breaks a Rider's charge; sorcery goes straight through his armour.
//   弓 Archer     shoots from range and keeps his distance. Aura: men inside land more critical blows.
//                 Outranges a Strategist; a Rider who reaches him wins.
//   術 Strategist cannot fight at all and is fragile, but chants: his gauge fills far faster and his musou is a
//                 great spell over a wide circle. Aura: enemies inside are slowed and hit softer (an Ironclad's men
//                 most of all: sorcery goes through armour). Strikes are
//                 his enemy: every blow he takes breaks the chant and costs gauge.
//   帥 Commander  an ordinary fighter with the widest aura: men inside keep higher morale, recover it faster
//                 and strike a little harder.
//
// Classes are not stored on the officers in js/data.js: CLASS_OF below names every officer of the Wei
// chapters (and the other famous names), and classOf() works one out from the look and the numbers for anyone
// else. A scenario officer may set `cls` itself.

export const CLASSES = {
  rider: {
    id: 'rider', zh: '騎', name: 'Rider', color: '#f2a23a',
    hp: 1, def: 1, speed: 1,
    aura: { r: 11, zh: '疾', name: 'Swift', desc: 'Men inside move faster, and hit harder at a run' },
    tip: 'Fast and balanced. Rides down Archers and Strategists.',
    beats: ['archer', 'mage'],
  },
  armor: {
    id: 'armor', zh: '重', name: 'Ironclad', color: '#9fb3c8',
    hp: 1.4, def: 1.22, speed: 0.78,
    aura: { r: 9, zh: '堅', name: 'Steadfast', desc: 'Men inside take less harm and keep their nerve when flanked' },
    tip: 'Slow and very hard to kill. Breaks a Rider\'s charge.',
    beats: ['rider'],
  },
  archer: {
    id: 'archer', zh: '弓', name: 'Archer', color: '#7ad06a',
    hp: 0.85, def: 0.92, speed: 1,
    aura: { r: 15, zh: '鷹', name: 'Eagle Eye', desc: 'Men inside land more critical blows' },
    tip: 'Shoots from afar and keeps out of reach. Outranges a Strategist.',
    beats: ['mage'],
  },
  mage: {
    id: 'mage', zh: '術', name: 'Strategist', color: '#b58cff',
    hp: 0.62, def: 0.78, speed: 0.95,
    aura: { r: 14, zh: '咒', name: 'Hex', desc: 'Enemies inside move slower and strike softer' },
    tip: 'Cannot fight and is fragile, but the musou is a great spell. Keep the Strategist safe.',
    beats: ['armor'],
  },
  commander: {
    id: 'commander', zh: '帥', name: 'Commander', color: '#ffd45a',
    hp: 1, def: 1.05, speed: 1,
    aura: { r: 17, zh: '旗', name: 'Banner', desc: 'Men inside keep higher morale and strike harder' },
    tip: 'The widest aura. The men round the banner hold together.',
    beats: [],
  },
};
export const CLASS_IDS = ['rider', 'armor', 'archer', 'mage', 'commander'];

// Who is what. Picked from the novel and the histories: the cousins and the Xiliang riders on horseback,
// the bodyguards and wall-holders in heavy armour, the famous bowmen, the advisers, and the lords who led.
export const CLASS_OF = {
  // Wei
  caocao: 'commander', xiahoudun: 'rider', xiahouyuan: 'archer', caoren: 'armor', yuejin: 'rider', dianwei: 'armor',
  xunyu: 'mage', xuchu: 'armor', lidian: 'archer', caohong: 'rider', yujin: 'commander', chengyu: 'mage',
  caopi: 'rider', simayi: 'mage', xuhuang: 'rider', zhenji: 'mage', guojia: 'mage', jiaxu: 'mage',
  zhangliao: 'rider',
  // Shu
  liubei: 'commander', guanyu: 'rider', zhangfei: 'rider', zhugeliang: 'mage', zhaoyun: 'rider', huangzhong: 'archer',
  machao: 'rider', pangtong: 'mage', weiyan: 'rider', jiangwei: 'rider', yueying: 'mage',
  // Wu
  sunjian: 'commander', huanggai: 'armor', chengpu: 'rider', handang: 'archer', sunquan: 'commander', sunce: 'rider',
  zhouyu: 'mage', luxun: 'mage', lumeng: 'rider', ganning: 'rider', taishici: 'archer', sunshangxiang: 'archer',
  zhoutai: 'armor',
  // Dong Zhuo
  dongzhuo: 'commander', liru: 'mage', zhangji: 'rider', fanchou: 'rider', niufu: 'rider', lijue: 'rider',
  guosi: 'rider', huaxiong: 'rider', huzhen: 'rider', zhaocen: 'armor', xurong: 'commander', duanwei: 'armor',
  yangding: 'rider',
  // Lu Bu
  lubu: 'rider', chengong: 'mage', diaochan: 'mage', gaoshun: 'armor', zangba: 'armor', houcheng: 'rider',
  weixu: 'rider', songxian: 'rider',
  // Yuan Shao
  yuanshao: 'commander', yanliang: 'rider', wenchou: 'rider', tianfeng: 'mage', jushou: 'mage',
  // Tao Qian, the Yellow Turbans and the rest
  taoqian: 'commander', chendeng: 'mage', mizhu: 'commander', heyi: 'mage', gongdu: 'armor',
  zhangjiao: 'mage', zhangbao: 'mage', zhangliang: 'mage', zhanglu: 'mage', menghuo: 'armor', wutugu: 'armor',
  zhurong: 'archer', mateng: 'commander', hansui: 'archer', liubiao: 'commander', yuanshu: 'commander',
  gongsunzan: 'commander', kongrong: 'mage', yanpu: 'mage', caimao: 'archer', huangzu: 'archer', chenlan: 'archer',
  tiankai: 'archer',
};

// An officer's class: his own `cls`, the table above, or one worked out from how he fights.
export function classOf(g) {
  if (!g) return 'rider';
  if (g.cls && CLASSES[g.cls]) return g.cls;
  const c = CLASS_OF[g.id];
  if (c) return c;
  const w = g.look?.weapon, foot = g.look?.mount === 'none';
  if (w === 'bow') return 'archer';
  if ((w === 'fan' || w === 'staff' || g.int >= 82) && g.war < 62) return 'mage';
  if (foot && g.war >= 78) return 'armor';
  if (g.special?.kind === 'rally' && g.lead >= 80) return 'commander';
  return 'rider';
}
export const classInfo = (g) => CLASSES[classOf(g)];

// Officer against officer: the blow of class `a` on an officer of class `d`, against an even fight.
const EDGE = {
  rider: { archer: 1.35, mage: 1.5, armor: 0.72 },
  armor: { rider: 1.25 },
  archer: { mage: 1.4 },
  mage: { armor: 1.5 }, // (a Strategist only ever strikes with his musou)
};
export const classEdge = (a, d) => EDGE[a]?.[d] ?? 1;

// Fragile officers stand behind their men; whoever gets round the line can cut them down.
export const FRAGILE = new Set(['mage', 'archer']);

// A small badge for the HUD and panels: the class's character on its colour.
export const classBadge = (g, extra = '') => {
  const C = classInfo(g);
  return `<b class="cls cls-${C.id}${extra ? ' ' + extra : ''}" style="--cc:${C.color}" title="${C.name}: ${C.tip}">${C.zh}</b>`;
};
