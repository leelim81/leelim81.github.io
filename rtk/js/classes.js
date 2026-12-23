// Officer classes. Every officer fights as one of five kinds, each with its own strengths and weaknesses, a
// circle of influence round him on the field (his aura: who stands inside it gains something) and a musou of
// its own. The point is the choice they force: drive the line forward, or keep it back round a fragile officer
// whose musou can turn the day, or send fast men round the enemy's line to cut down theirs.
//
//   騎 Rider      fastest officer, always mounted, and he leads: he rides out in front of his army. Lance Charge:
//                 every few seconds he gallops straight through a line (or into a weak officer, one great blow).
//                 Aura: men inside move faster and hit harder at a run. Musou: ghost riders sweep a long lane.
//                 Rides down Archers and Strategists; an Ironclad's shield blunts him.
//   重 Ironclad   slow, on foot behind a great tower shield, walking in his army's front rank. Shield Bash
//                 throws the men in front of him flat; his shield turns arrows from in front, and his men turn
//                 some too. Aura: men inside take less harm and keep their nerve when flanked, but move slower.
//                 Musou: Iron Wall, a ring of shields and a quake in front. Breaks a Rider; sorcery goes through.
//   弓 Archer     a bow, from the rear; keeps his distance. Every third shot is a Piercing Shot through a file
//                 of men. Aura: men inside land more critical blows. Musou: four flights of fire arrows.
//                 Outranges a Strategist; a Rider who reaches him wins.
//   術 Strategist on foot with a fan or staff, far behind; never strikes and is fragile. A bagua sigil turns at
//                 his feet and talismans circle him, brighter as his gauge fills (it fills far faster), so both
//                 sides can see the great spell coming. Aura: enemies inside are slowed and hit softer (an
//                 Ironclad's men most of all). Every blow he takes breaks the chant and costs gauge.
//   帥 Commander  an ordinary fighter in the middle of his men under a great banner, with the widest aura: men
//                 inside keep higher morale and strike harder. Rally Call: when men round him waver or run, they
//                 stand again. Musou: Royal Host, healing and a long boost to the whole side.
//
// Officers look the part in battle whatever their own look says (battleLook below): a Rider rides, an
// Ironclad walks big behind his shield, an Archer holds a bow, a Strategist goes on foot with a fan or staff.
//
// Classes are not stored on the officers in js/data.js: CLASS_OF below names every officer of the Wei
// chapters (and the other famous names), and classOf() works one out from the look and the numbers for anyone
// else. A scenario officer may set `cls` itself.

export const CLASSES = {
  rider: {
    id: 'rider', zh: '騎', name: 'Rider', color: '#f2a23a',
    hp: 1, def: 0.95, speed: 1.12,
    aura: { r: 11, zh: '疾', name: 'Swift', desc: 'Men inside move faster and hit harder at a run' },
    tip: 'Fastest officer. Leads the charge and gallops through lines; runs down Archers and Strategists. Blunted by an Ironclad.',
    move: { zh: '突', name: 'Lance Charge', desc: 'gallops straight through a line, or into a weak officer' },
    musou: { zh: '千騎突', name: 'Thousand Riders', desc: 'a long gallop through their ranks with ghost riders at his side' },
    beats: ['archer', 'mage'],
  },
  armor: {
    id: 'armor', zh: '重', name: 'Ironclad', color: '#9fb3c8',
    hp: 1.15, def: 1.04, speed: 0.8,
    aura: { r: 9, zh: '堅', name: 'Steadfast', desc: 'Men inside take less harm, stop arrows with their shields and keep their nerve when flanked' },
    tip: 'On foot behind a great shield: slow, very hard to kill, turns arrows aside and breaks a Rider\'s charge. Sorcery goes straight through his armour.',
    move: { zh: '盾撞', name: 'Shield Bash', desc: 'slams the shield forward and knocks the front rank flat' },
    musou: { zh: '鐵壁', name: 'Iron Wall', desc: 'plants the shield: a quake in front of him and a wall of shields round his men' },
    beats: ['rider'],
  },
  archer: {
    id: 'archer', zh: '弓', name: 'Archer', color: '#7ad06a',
    hp: 1, def: 0.95, speed: 1,
    aura: { r: 17, zh: '鷹', name: 'Eagle Eye', desc: 'Men inside land more critical blows' },
    tip: 'Shoots from far behind the line and steps back from anyone who closes. Outranges a Strategist; a Rider who reaches him wins.',
    move: { zh: '貫', name: 'Piercing Shot', desc: 'every third shot flies through a whole file of men' },
    musou: { zh: '火矢雨', name: 'Fire Rain', desc: 'four flights of burning arrows on the thickest knot of them' },
    beats: ['mage'],
  },
  mage: {
    id: 'mage', zh: '術', name: 'Strategist', color: '#b58cff',
    hp: 0.8, def: 0.8, speed: 0.95,
    aura: { r: 14, zh: '咒', name: 'Hex', desc: 'Enemies inside move slower and strike softer' },
    tip: 'Cannot fight at all and falls fast, but chants behind the line and his Musou is a great spell over a wide circle. Every blow he takes breaks the chant.',
    move: { zh: '結界', name: 'Ward', desc: 'throws back anyone who reaches him, then he runs' },
    musou: { zh: '天罰', name: 'Wrath of Heaven', desc: 'lightning falls on a wide circle of the enemy' },
    beats: ['armor'],
  },
  commander: {
    id: 'commander', zh: '帥', name: 'Commander', color: '#ffd45a',
    hp: 1.05, def: 1.05, speed: 1,
    aura: { r: 18, zh: '旗', name: 'Banner', desc: 'Men inside keep higher morale, strike harder and break later' },
    tip: 'Rides amid his men under a great banner with the widest aura, and calls them back to their feet. An ordinary fighter: no class is easy prey for him.',
    move: { zh: '號令', name: 'Rally Call', desc: 'the banner sweeps: shaken men round it stand firm again' },
    musou: { zh: '王師', name: 'Royal Host', desc: 'the banner is planted: every man round it is healed, steadied and fights harder' },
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
  zhangliao: 'rider', caoang: 'rider',
  // Zhang Xiu's Wan and Liu Biao's Jing
  zhangxiu: 'rider', hucheer: 'armor', zhangxian: 'rider', leixu: 'archer', wenpin: 'armor', kuaiyue: 'mage', dengji: 'armor',
  // Shu
  liubei: 'commander', guanyu: 'rider', zhangfei: 'rider', zhugeliang: 'mage', zhaoyun: 'rider', huangzhong: 'archer',
  machao: 'rider', pangtong: 'mage', weiyan: 'rider', jiangwei: 'rider', yueying: 'mage',
  // Wu
  sunjian: 'commander', huanggai: 'armor', chengpu: 'rider', handang: 'archer', sunquan: 'commander', sunce: 'rider',
  zhouyu: 'mage', luxun: 'mage', lumeng: 'rider', ganning: 'rider', taishici: 'archer', sunshangxiang: 'archer',
  zhoutai: 'armor', zumao: 'rider', zhuzhi: 'commander', zhangzhao: 'mage', zhanghong: 'mage', jiangqin: 'rider', dongxi: 'armor',
  lingcao: 'rider', lingtong: 'rider', xusheng: 'archer', dingfeng: 'armor', zhugejin: 'commander', panzhang: 'rider',
  zhuran: 'archer', sunhuan: 'rider', sufei: 'rider',
  // the lords of the lower river, and Shu
  lugong: 'archer', liuyao: 'commander', yanbaihu: 'armor', wanglang: 'mage', yuji: 'mage',
  sunqian: 'commander', jianyong: 'commander', luzhi: 'commander', yiji: 'mage', liuqi: 'commander', mengda: 'rider', liufeng: 'rider', maliang: 'commander', masu: 'mage',
  wangping: 'armor', guanxing: 'rider', zhangbao2: 'rider', shamoke: 'armor', liuzhang: 'commander', zhangren: 'archer',
  yanyan: 'rider', caozhen: 'rider', haozhao: 'armor', guohuai: 'archer',
  // the smaller parts of the Wu and Shu paths (content/cast.js)
  wujing: 'commander', sunben: 'rider', chenwu: 'armor', zhangying: 'archer', zoujing: 'commander', chengyuanzhi: 'rider', dengmao: 'rider',
  kongxiu: 'armor', hanfu2: 'archer', mengtan: 'rider', bianxi: 'armor', wangzhi: 'archer', qinqi: 'rider', caiyang: 'rider', lvkuang: 'rider', lvxiang: 'armor',
  liyan: 'rider', huangquan: 'mage', wuyi: 'rider', wuban: 'armor', fengxi: 'commander', zhangnan: 'rider', chengji: 'armor', zhangni: 'rider', xiangchong: 'commander',
  xiahouba: 'rider', wangshuang: 'armor', simashi: 'commander', simazhao: 'archer',
  fanneng: 'rider', zerong: 'commander', yanyu: 'rider', zulang: 'rider', zhouxin: 'archer', xueli: 'armor', xuzhao: 'commander',
  caobao: 'armor', chezhou: 'archer', liudai: 'commander', wangzhong: 'rider',
  mazhong: 'archer', wangfu: 'archer', zhaolei: 'commander', fanyou: 'commander', zhanyan: 'armor',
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

// How each kind of officer looks on the battlefield, whatever he wears on the map: the silhouette tells the
// class before the badge does. A Rider is always mounted; an Ironclad fights on foot behind a great shield
// (added by the battle); an Archer carries a bow; a Strategist walks, fan or staff in hand; a Commander keeps
// his own look and carries a great banner (added by the battle).
export function battleLook(g, cls = classOf(g)) {
  const L = { ...(g?.look || {}) };
  if (cls === 'rider' && (!L.mount || L.mount === 'none')) { L.mount = 'horse'; L.horse ||= '#6b4423'; }
  // The shield identifies an Ironclad. His build stays the same in a duel or on the road.
  if (cls === 'armor' && L.mount !== 'elephant') L.mount = 'none';
  if (cls === 'archer') L.weapon = 'bow';
  if (cls === 'mage') { L.mount = 'none'; if (L.weapon !== 'staff' && L.weapon !== 'fan') L.weapon = 'fan'; }
  return L;
}

// Officer against officer: the blow of class `a` on an officer of class `d`, against an even fight.
const EDGE = {
  rider: { archer: 1.35, mage: 1.7, armor: 0.9 },
  armor: { rider: 1.15 },
  archer: { mage: 1.8 },
  mage: { armor: 2.2 }, // (a Strategist only ever strikes with his musou)
};
export const classEdge = (a, d) => EDGE[a]?.[d] ?? 1;

// Fragile officers stand behind their men; whoever gets round the line can cut them down.
export const FRAGILE = new Set(['mage', 'archer']);

// A small badge for the HUD and panels: the class's character on its colour.
export const classBadge = (g, extra = '') => {
  const C = classInfo(g);
  return `<b class="cls cls-${C.id}${extra ? ' ' + extra : ''}" style="--cc:${C.color}" title="${C.name}: ${C.tip}">${C.zh}</b>`;
};
