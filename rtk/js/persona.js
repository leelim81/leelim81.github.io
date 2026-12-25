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
