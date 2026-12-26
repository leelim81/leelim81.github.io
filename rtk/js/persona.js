// Who an officer is, and who they are tied to. Pure rules and data: nothing here changes game state.
//
// 性 Nature: one of eight characters. It decides how an officer answers a lord's offer, takes mercy,
// meets the axe, and speaks at court. Famous officers are set by hand; the rest follow from their stats.
// 緣 Bonds: sworn brothers, kin, friends, devoted retainers, grudges, and lords who covet a talent.

export const NATURES = {
  righteous: { zh: '義', name: 'Honour-bound', note: 'Keeps every oath and every debt. Will not swear falsely, and is hard to turn while the old lord lives.' },
  fierce: { zh: '猛', name: 'Hot-blooded', note: 'Answers with a roar. Scorns mercy the first time, respects strength.' },
  proud: { zh: '傲', name: 'Proud', note: 'Will not kneel to a lesser name or to a lord who kills captives. Takes pity as an insult.' },
  cunning: { zh: '謀', name: 'Schemer', note: 'Weighs every offer. More likely than most to swear a false oath.' },
  fickle: { zh: '利', name: 'Opportunist', note: 'Follows the winning side. Quick to join, quick to leave, and forgets a favour.' },
  craven: { zh: '怯', name: 'Faint-hearted', note: 'Fear moves this one more than honour. Begs at the block.' },
  steady: { zh: '忠', name: 'Dutiful', note: 'A plain soldier who serves the lord in front of him and repays fair treatment.' },
  kind: { zh: '仁', name: 'Gentle', note: 'Drawn to a merciful lord and sickened by a cruel one.' },
};

const SET = {
  righteous: 'guanyu luzhi zhaoyun zhangliao gaoshun xunyu taishici pangde huangzhong xuhuang zhoutai chengong tianfeng jushou shenpei guanping liaohua zhoucang wenpin xushu jiangwei huanggai chengpu zhugeliang caoang zhangren yanyan lingtong sunhuan haozhao guanxing chengji zhangni wuyi huangquan wangfu zhangzhao wangyi mateng menke menke2 menke3 lvchang lidian',
  fierce: 'zhangfei huaxiong dianwei xuchu xiahoudun sunce sunjian ganning wenchou menghuo wutugu guanhai xingdaorong jiling wuanguo hucheer zhangxian lingcao dingfeng dongxi zhangbao2 shamoke zumao chenwu qinqi wangshuang xiahouba dengmao fanneng zulang caohong zhangliang bocai chenglian penghu hande wudun',
  proud: 'yuanshao yuanshu machao yanliang zhouyu kongrong gongsunzan caopi weiyan zhurong lulingqi sunshangxiang yuantan dongzhuo masu liufeng yanbaihu sunben simashi caiyang chengyuanzhi yanyu liudai chunyuqiong xiahouen xiahoucun huangzu duosi mulu zhangmancheng doumao xiahoushang',
  cunning: 'caocao liru jiaxu simayi guojia pangtong fazheng hansui zhangjiao zuoci diaochan kuaiyue lugong zhanghong guohuai simazhao bianxi hanfu2 zerong mazhong liyan chendeng guotu fengji zhangbao chengyu xunyou liuye',
  fickle: 'lubu lijue guosi caimao weixu houcheng songxian fanchou gaogan leibo chenlan peiyuanshao zangba mengyou yangding zhangxiu mengda panzhang mengtan lvkuang xuyou mifang fushiren haomeng yanxing lishu yangqiu',
  craven: 'niufu huzhen hanxuan liudu jinxuan zongbao gongdu zhaocen yuanshang gongsunxu shihui heyi liuyao wanglang zhangying wangzhi fanyou lvxiang wangzhong zhangxun',
  steady: 'caoren yuejin xiahouyuan xurong zhangji lumeng luxun zhanghe gaolan duanwei handang madai yujin leixu dengji zhuzhi jiangqin xusheng zhuran wangping caozhen sunqian sufei wujing zoujing kongxiu fengxi zhangnan xiangchong wuban zhouxin xueli xuzhao zhaolei zhanyan caobao chezhou caoxing sunguan jiangqi caochun chenjiu zhangshuo zhuguang yanpu denglong leitong xiejing yangang xingcai manchong niujin hanhao zhuling',
  kind: 'liubei liubiao shixie zhanglu sunquan daqiao xiaoqiao caiwenji zhenji yueying lianshi zhugejin liuqi maliang yiji yuji liuzhang jianyong lusu mizhu taoqian',
};
const BY_ID = {};
for (const [n, ids] of Object.entries(SET)) for (const id of ids.split(' ')) BY_ID[id] = n;

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export function nature(g) {
  if (g.nature && NATURES[g.nature]) return g.nature;
  if (BY_ID[g.id]) return BY_ID[g.id];
  if (g.int >= 85 && g.war < 75) return 'cunning';
  if (g.war >= 88 && g.int < 55) return 'fierce';
  const pool = ['steady', 'steady', 'proud', 'fickle'];
  if (g.lead >= 70) pool.push('righteous');
  if (g.war < 70) pool.push('craven');
  if (g.int >= 70) pool.push('kind');
  return pool[hash(g.id) % pool.length];
}
export const natureOf = (g) => NATURES[nature(g)];

// ---- bonds ----
// [a, b, kind]. sworn, kin, friend and rival run both ways. `liege`: a is the devoted retainer of b.
// `grudge`: a hates b. `admire`: a (a lord) covets b's service.
const BONDS = [
  ['liubei', 'guanyu', 'sworn'], ['liubei', 'zhangfei', 'sworn'], ['guanyu', 'zhangfei', 'sworn'], ['sunce', 'zhouyu', 'sworn'],
  ['caocao', 'xiahoudun', 'kin'], ['caocao', 'xiahouyuan', 'kin'], ['caocao', 'caoren', 'kin'], ['caocao', 'caopi', 'kin'], ['caocao', 'caoang', 'kin'], ['xiahoudun', 'xiahouyuan', 'kin'], ['caoren', 'xiahoudun', 'kin'], ['caoren', 'xiahouyuan', 'kin'], ['caopi', 'zhenji', 'kin'],
  ['sunjian', 'sunce', 'kin'], ['sunjian', 'sunquan', 'kin'], ['sunjian', 'sunshangxiang', 'kin'], ['sunce', 'sunquan', 'kin'], ['sunquan', 'sunshangxiang', 'kin'], ['sunce', 'daqiao', 'kin'], ['zhouyu', 'xiaoqiao', 'kin'],
  ['yuanshao', 'yuanshu', 'kin'], ['yuanshao', 'yuantan', 'kin'], ['yuanshao', 'yuanshang', 'kin'], ['yuantan', 'yuanshang', 'kin'], ['yuanshao', 'gaogan', 'kin'],
  ['dongzhuo', 'niufu', 'kin'], ['dongzhuo', 'liru', 'kin'], ['lubu', 'lulingqi', 'kin'], ['lubu', 'diaochan', 'kin'], ['guanyu', 'guanping', 'kin'], ['zhangfei', 'xingcai', 'kin'],
  ['mateng', 'machao', 'kin'], ['machao', 'madai', 'kin'], ['mateng', 'madai', 'kin'], ['menghuo', 'zhurong', 'kin'], ['menghuo', 'mengyou', 'kin'],
  ['zhangjiao', 'zhangbao', 'kin'], ['zhangjiao', 'zhangliang', 'kin'], ['zhangbao', 'zhangliang', 'kin'], ['liubiao', 'caimao', 'kin'], ['gongsunzan', 'gongsunxu', 'kin'],
  ['lingcao', 'lingtong', 'kin'], ['zhugejin', 'zhugeliang', 'kin'], ['guanyu', 'guanxing', 'kin'], ['zhangfei', 'zhangbao2', 'kin'], ['guanping', 'guanxing', 'kin'], ['guanxing', 'zhangbao2', 'sworn'],
  ['liubei', 'liufeng', 'kin'], ['maliang', 'masu', 'kin'], ['sunquan', 'sunhuan', 'kin'], ['liubiao', 'liuqi', 'kin'], ['caocao', 'caozhen', 'kin'],
  ['zumao', 'sunjian', 'liege'], ['zumao', 'chengpu', 'friend'], ['zumao', 'huanggai', 'friend'], ['jiangqin', 'zhoutai', 'friend'], ['ganning', 'sufei', 'friend'], ['dingfeng', 'xusheng', 'friend'], ['mengda', 'fazheng', 'friend'],
  ['zhangzhao', 'zhanghong', 'friend'], ['masu', 'zhugeliang', 'liege'], ['zhuran', 'sunquan', 'friend'],
  ['shixie', 'shihui', 'kin'], ['zhugeliang', 'yueying', 'kin'], ['zhangji', 'zhangxiu', 'kin'],
  ['guanyu', 'zhangliao', 'friend'], ['guanyu', 'xuhuang', 'friend'], ['yanliang', 'wenchou', 'friend'], ['caocao', 'yuanshao', 'friend'], ['zhangliao', 'gaoshun', 'friend'],
  ['lijue', 'guosi', 'friend'], ['taishici', 'sunce', 'friend'], ['kongrong', 'taishici', 'friend'], ['xushu', 'zhugeliang', 'friend'], ['pangtong', 'zhugeliang', 'friend'],
  ['huzhen', 'yangding', 'friend'], ['lijue', 'fanchou', 'friend'], ['huanggai', 'chengpu', 'friend'], ['chengpu', 'handang', 'friend'], ['huanggai', 'handang', 'friend'],
  ['gaoshun', 'lubu', 'liege'], ['zhangliao', 'lubu', 'liege'], ['chengong', 'lubu', 'liege'], ['dianwei', 'caocao', 'liege'], ['xuchu', 'caocao', 'liege'], ['xunyu', 'caocao', 'liege'],
  ['zhaoyun', 'liubei', 'liege'], ['zhugeliang', 'liubei', 'liege'], ['huanggai', 'sunjian', 'liege'], ['chengpu', 'sunjian', 'liege'], ['handang', 'sunjian', 'liege'], ['zhoutai', 'sunquan', 'liege'],
  ['tianfeng', 'yuanshao', 'liege'], ['jushou', 'yuanshao', 'liege'], ['yanliang', 'yuanshao', 'liege'], ['wenchou', 'yuanshao', 'liege'], ['huaxiong', 'dongzhuo', 'liege'],
  ['pangde', 'machao', 'liege'], ['jiaxu', 'zhangxiu', 'liege'], ['hucheer', 'zhangxiu', 'liege'], ['zhangxian', 'zhangxiu', 'liege'], ['zhoucang', 'guanyu', 'liege'], ['liaohua', 'guanyu', 'liege'], ['yuejin', 'caocao', 'liege'],
  ['chengong', 'caocao', 'grudge'], ['zhangxiu', 'caocao', 'grudge'], ['dianwei', 'hucheer', 'grudge'], ['machao', 'caocao', 'grudge'], ['sunjian', 'huaxiong', 'grudge'], ['sunce', 'huangzu', 'grudge'], ['sunquan', 'huangzu', 'grudge'],
  ['caobao', 'lubu', 'kin'], ['caobao', 'zhangfei', 'grudge'], ['mizhu', 'mifang', 'kin'],
  ['zhangfei', 'lubu', 'grudge'], ['gongsunzan', 'yuanshao', 'grudge'], ['lubu', 'dongzhuo', 'rival'],
  ['caocao', 'guanyu', 'admire'], ['caocao', 'zhaoyun', 'admire'], ['caocao', 'zhangliao', 'admire'], ['caocao', 'xuhuang', 'admire'], ['caocao', 'dianwei', 'admire'], ['caocao', 'xunyu', 'admire'],
  ['liubei', 'zhaoyun', 'admire'], ['liubei', 'zhugeliang', 'admire'], ['sunce', 'taishici', 'admire'], ['caocao', 'chengong', 'admire'],
];
const TWO_WAY = new Set(['sworn', 'kin', 'friend', 'rival']);
const RANK = { sworn: 6, kin: 5, liege: 4, retainer: 4, friend: 3, grudge: 2, rival: 1, admire: 0 };
const MAP = {};
const put = (a, b, kind) => { const cur = MAP[a]?.[b]; if (!cur || RANK[kind] > RANK[cur]) (MAP[a] ||= {})[b] = kind; };
for (const [a, b, kind] of BONDS) {
  put(a, b, kind);
  if (TWO_WAY.has(kind)) put(b, a, kind);
  else if (kind === 'liege') put(b, a, 'retainer');
}

// What b is to a: 'sworn' | 'kin' | 'friend' | 'liege' (b is a's chosen lord) | 'retainer' | 'grudge' | 'rival' | 'admire' | null
// Bonds made during this run by story effects (docs/STORY_ENGINE.md §2): js/game.js points RUN.bonds at the
// save's s.bonds. A run bond only shows when it outranks the written one.
export const RUN = { bonds: null };
export const bond = (a, b) => {
  const st = MAP[a]?.[b] || null, rn = RUN.bonds?.[a]?.[b] || null;
  return rn && (!st || RANK[rn] > RANK[st]) ? rn : st;
};
// Ties that make one officer plead, grieve or follow for another.
const CLOSE = new Set(['sworn', 'kin', 'friend', 'liege', 'retainer']);
export const close = (a, b) => CLOSE.has(bond(a, b));
export const closeTo = (id) => Object.keys(MAP[id] || {}).filter((b) => CLOSE.has(MAP[id][b]));
// "my sworn brother", "my kinsman", "my friend", "my lord", "my loyal officer": what a calls b
export const bondWord = (a, b) => ({ sworn: 'sworn brother', kin: 'kin', friend: 'old friend', liege: 'lord', retainer: 'loyal officer' })[bond(a, b)] || 'comrade';

// Men whose death the people cheer.
const TYRANTS = new Set(['dongzhuo', 'lijue', 'guosi', 'liru']);
export const isTyrant = (id) => TYRANTS.has(id);

// How the realm sees the player, as one of three faces used to pick lines.
export function face(rep) {
  if (rep.dread >= 35 && rep.dread > rep.virtue) return 'dread';
  if (rep.virtue >= 40) return 'virtue';
  return 'plain';
}

// Who a speaker is, in a few words beside the name: nobody should need the novel to know whose side somebody is on.
// Story characters have a fixed part, by the name the chapter gives them; an officer's is read from the game as it
// stands. An Annals replay shows only the fixed ones: the game has moved on since.
const PARTS = {
  'Wang Yun': 'a minister of the Han', 'Lü Boshe': 'an old friend of Cao Cao\'s father', 'Zhang Miao': 'Cao Cao\'s old friend',
  'The Son of Heaven': 'the Emperor of the Han', 'Dong Cheng': 'the Emperor\'s kinsman', 'Mi Heng': 'a scholar with a sharp tongue',
  'Kong Rong': 'a famous scholar', 'Cao Ang': 'Cao Cao\'s eldest son', 'Cao Zhi': 'Cao Cao\'s son, a poet', 'Jiang Gan': 'an old schoolfriend of Zhou Yu',
  'Lou Zibo': 'a hermit of the Zhongnan hills', 'Ding Fei': 'the magistrate of Weinan', 'Yang Fu': 'an official of the west', 'Yang Xiu': 'Cao Cao\'s secretary',
  'Jiang Ji': 'Cao Cao\'s adviser', 'Cheng He': 'an officer under Yu Jin', 'Hua Tuo': 'the finest doctor of the age',
  'Lady Wu': 'the mother of the Sun brothers', 'Huan Jie': 'a friend of the house of Sun',
  'Kuai Liang': 'Liu Biao\'s adviser', 'Lü Fan': 'an official of the house of Sun', 'Elder Qiao': 'the father of the two Qiao sisters',
  'Xu Gong': 'the governor of Wu', 'Yu Ji': 'a holy man and healer', 'Lady Xu': 'the wife of Sun Quan\'s brother', 'Gui Lan': 'an officer at Danyang',
  'Gu Li': 'Sun Quan\'s groom', 'Yu Fan': 'an adviser of Wu', 'Pan Jun': 'Guan Yu\'s officer in Jing', 'Fan Qiang': 'Zhang Fei\'s officer', 'Zhang Da': 'Zhang Fei\'s officer',
  'Kan Ze': 'an official of Wu', 'Zhao Zi': 'an envoy of Wu', 'Xing Zhen': 'an envoy of Wei', 'Deng Zhi': 'an envoy of Shu',
  'Zhang Shiping': 'a rich horse dealer', 'The inspector': 'sent by the court', 'Liu Yan': 'the governor of You', 'Zuo Feng': 'a eunuch of the court',
  'Zhao Fan': 'the governor of Guiyang', 'Zhang Song': 'an official of Yi province', 'Li Hui': 'an official of Yi province', 'Fei Shi': 'Liu Bei\'s envoy',
  'Zhang Yi': 'Zhao Yun\'s officer', 'Wang Fu': 'Guan Yu\'s officer', 'Ma Zhong': 'Pan Zhang\'s officer', 'Fu Tong': 'an officer of Shu',
  'Lady Mi': 'Liu Bei\'s wife', 'Lady Gan': 'Liu Bei\'s wife', 'Mi Fang': 'Lady Mi\'s brother', 'Liu Cong': 'Liu Biao\'s younger son', 'Lady Cai': 'Liu Biao\'s wife',
  'Hu Ban': 'a young officer at Xingyang', 'Sima Hui': 'a wise hermit', 'Cui Zhouping': 'a friend of Zhuge Liang', 'Zhuge Jun': 'Zhuge Liang\'s younger brother',
  'Sun Quan': 'the lord of Wu', 'Liu Shan': 'Liu Bei\'s son', 'Yang Yi': 'Zhuge Liang\'s chief clerk', 'Fei Yi': 'an official of Shu', 'Jiang Wan': 'an official of Shu',
  'Meng Jie': 'Meng Huo\'s brother, a hermit', 'Jian Yong': 'Liu Bei\'s old friend', 'Lu Zhi': 'Liu Bei\'s old teacher', 'Xu Gong\'s retainer': 'he has sworn revenge', 'Yu Jin': 'Cao Cao\'s general',
};
// Officers better known for something other than whom they serve today (left out in Warlords, where the past is undone).
const KIN = {
  guanyu: 'Liu Bei\'s sworn brother', zhangfei: 'Liu Bei\'s sworn brother', dianwei: 'Cao Cao\'s bodyguard', xuchu: 'Cao Cao\'s bodyguard',
  diaochan: 'a famous beauty', lulingqi: 'Lu Bu\'s daughter', sunshangxiang: 'Sun Quan\'s sister', daqiao: 'Sun Ce\'s wife', xiaoqiao: 'Zhou Yu\'s wife',
  yueying: 'Zhuge Liang\'s wife', zhurong: 'Meng Huo\'s wife', mengyou: 'Meng Huo\'s brother', caoang: 'Cao Cao\'s eldest son', caopi: 'Cao Cao\'s son', caozhi: 'Cao Cao\'s son, a poet',
  caoren: 'Cao Cao\'s cousin', guanping: 'Guan Yu\'s son', guanxing: 'Guan Yu\'s son', zhangbao2: 'Zhang Fei\'s son', liufeng: 'Liu Bei\'s adopted son', liuqi: 'Liu Biao\'s elder son',
  simashi: 'Sima Yi\'s son', simazhao: 'Sima Yi\'s son', madai: 'Ma Chao\'s cousin', sunben: 'Sun Ce\'s cousin', zhangliang: 'Zhang Jiao\'s brother', zhangbao: 'Zhang Jiao\'s brother',
  zhangjiao: 'the leader of the Yellow Turbans', luzhi: 'Liu Bei\'s old teacher', jiling: 'Yuan Shu\'s officer', menke: 'Xu Gong\'s retainer', simayi: 'the commander of Wei',
  kongxiu: 'Cao Cao\'s gate captain', bianxi: 'Cao Cao\'s gate captain', mengtan: 'Cao Cao\'s gate captain', wangzhi: 'Cao Cao\'s gate captain', qinqi: 'Cao Cao\'s gate captain',
  sunjian: 'the Tiger of Jiangdong', sunce: 'Sun Jian\'s eldest son', sunquan: 'Sun Jian\'s second son',
};
// Lords: when one of them stands under another's banner for a chapter, he is still nobody's officer.
const LORDS = new Set(['caocao', 'liubei', 'sunjian', 'sunce', 'sunquan', 'yuanshao', 'yuanshu', 'gongsunzan', 'dongzhuo', 'lubu', 'machao', 'hansui', 'zhangjiao', 'simayi']);
// People who speak in a chapter whose map they are not on.
const AWAY = {
  sunquan: 'the lord of Wu', liubei: 'a kinsman of the Emperor', caocao: 'the master of the north', yuanshao: 'the strongest lord of the north', gongsunzan: 'a lord of the north',
  dongzhuo: 'the tyrant who holds the Emperor', liru: 'Dong Zhuo\'s adviser', chengong: 'a magistrate', guojia: 'Cao Cao\'s adviser', xunyu: 'Cao Cao\'s adviser', wangyi: 'Ma Chao\'s sworn enemy',
  zuoci: 'a wonder-worker', pangtong: 'a famous strategist', weiyan: 'an officer of Jing', jiangqin: 'a river pirate', zhoutai: 'a river pirate', zhoucang: 'Guan Yu\'s officer', lusu: 'Sun Quan\'s adviser',
  zhugejin: 'Sun Quan\'s adviser', zhangzhao: 'Sun Quan\'s adviser', mizhu: 'Liu Bei\'s officer', xuhuang: 'Cao Cao\'s officer', yujin: 'Cao Cao\'s officer', wanglang: 'an old minister of Wei',
};
/** Who `g` is to the player, for the plate of a conversation; '' when there is nothing sure to say. `was`: { officer: side }
 *  for a talk about something already settled (an envoy's errand): how they stood before it, so that nothing is given away. */
export function partOf(game, C, g, replay = false, was = null) {
  if (g.npc) return g.id === 'sunquan_boy' ? (g.name === 'Sun Quan' ? KIN.sunquan : '') : PARTS[g.name] || '';
  const s = game.s, st = s?.gens?.[g.id], p = s?.player, kin = s?.lords ? '' : KIN[g.id] || '';
  if (replay || !st || !p) return replay || !p ? kin : '';
  if (st.status === 'captive' && !was?.[g.id]) return st.captor === p ? 'your prisoner' : 'a prisoner';
  const f = was?.[g.id] || st.faction, head = C.FACTIONS[f]?.ruler, lord = head && C.GENERALS.find((x) => x.id === head), leads = head === g.id, him = LORDS.has(g.id);
  if (!lord) return s.lords ? '' : AWAY[g.id] || kin;
  if (leads && f === p) return 'you';
  if (kin && !(leads && him && g.id !== 'simayi')) return kin;
  if (leads || (him && f !== p && !s.lords)) return { hostile: 'a rival lord', ally: 'your ally' }[was?.[g.id] ? 'hostile' : game.rel(p, f)] || 'another lord';
  if (him && !s.lords) return 'fights beside you';
  if (g.id === 'zhugeliang' && head !== 'liubei' && !s.lords) return 'the Chancellor of Shu';
  if (f === p) return 'your officer';
  return f === 'wei' && !LORDS.has(head) && !s.lords ? 'Cao Cao\'s officer' : `${lord.name}'s officer`;
}
