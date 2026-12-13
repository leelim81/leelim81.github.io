// Awakening 覺醒. At level 20 (js/troops.js AWAKE_LV) an officer becomes the figure the stories tell of: a grander
// look (js/hanchar.js heroOptions), the true form of his art (js/arts.js) and a step in his numbers (genStats).
// It is read from his level alone, on both sides, so nothing here is saved. This file holds the words: the title
// he is known by from then on, and what he says at the moment.
import { classOf } from './classes.js';

// [English, 中文]. A name from the histories or the stories where there is one.
export const AWAKE_TITLE = {
  // Wei
  caocao: ['Hero of a Troubled Age', '亂世英雄'],
  xiahoudun: ['Pillar of the Army', '軍之柱石'],
  xiahouyuan: ['Swift as the Wind', '神速'],
  xuchu: ['The Tiger Marquis', '虎侯'],
  dianwei: ['E Lai of Old', '古之惡來'],
  zhangliao: ['Router of the Foe', '盪寇'],
  xuhuang: ['A Second Zhou Yafu', '亞夫之風'],
  zhanghe: ['The Shifting Blade', '巧變'],
  yujin: ['The Unbending', '毅重'],
  yuejin: ['First Over the Wall', '先登'],
  lidian: ['The Scholar General', '儒將'],
  caoren: ['General From Heaven', '天人'],
  caohong: ['The Loyal Shield', '忠烈'],
  caoang: ['The Filial Son', '孝烈'],
  xunyu: ['Talent to Serve a King', '王佐之才'],
  xunyou: ['Master of Schemes', '謀主'],
  guojia: ['The Uncanny Counsel', '奇佐'],
  jiaxu: ['No Plan Astray', '算無遺策'],
  chengyu: ['Holder of the Sun', '捧日'],
  simayi: ['The Wolf Who Looks Back', '狼顧'],
  pangde: ['The White Horse General', '白馬將軍'],
  // Shu
  liubei: ['The Benevolent Lord', '仁德之君'],
  guanyu: ['Saint of War', '武聖'],
  zhangfei: ['A Match for Ten Thousand', '萬人敵'],
  zhaoyun: ['All Courage', '一身是膽'],
  zhugeliang: ['The Sleeping Dragon', '臥龍'],
  machao: ['Ma Chao the Splendid', '錦馬超'],
  huangzhong: ['Old and Stronger for It', '老當益壯'],
  pangtong: ['The Young Phoenix', '鳳雛'],
  weiyan: ['The Lone Peak', '孤峰'],
  jiangwei: ['Heir of the Dragon', '麒麟兒'],
  // Wu
  sunjian: ['Tiger of Jiangdong', '江東之虎'],
  sunce: ['The Little Conqueror', '小霸王'],
  sunquan: ['Lord of the East', '江東之主'],
  zhouyu: ['Zhou the Fair', '美周郎'],
  lumeng: ['No Longer A-Meng', '非復阿蒙'],
  luxun: ['The Scholar Marshal', '儒帥'],
  ganning: ['Silk Sails', '錦帆'],
  taishici: ['True to His Word', '信義'],
  zhoutai: ['A Body of Scars', '遍體之傷'],
  huanggai: ['The Bitter Ruse', '苦肉'],
  sunshangxiang: ['The Lady of the Bow', '弓腰姬'],
  // the others
  lubu: ['The Flying General', '飛將'],
  chengong: ['Upright and Unbowed', '剛直'],
  gaoshun: ['The Camp Breaker', '陷陣'],
  diaochan: ['She Who Shames the Moon', '閉月'],
  dongzhuo: ['Tyrant of the West', '西涼之暴'],
  huaxiong: ['Warden of the Pass', '關前驍將'],
  yuanshao: ['Four Generations, Three Dukes', '四世三公'],
  yanliang: ['Champion of Hebei', '河北名將'],
  wenchou: ['Champion of Hebei', '河北名將'],
  jushou: ['The Unheeded', '孤忠'],
  tianfeng: ['The Unheeded', '剛而犯上'],
  gongsunzan: ['The White Horse General', '白馬將軍'],
  zhangjiao: ['Great Teacher of Peace', '大賢良師'],
  zhangxiu: ['Spear King of the North', '北地槍王'],
  menghuo: ['King of the South', '南蠻王'],
  zhurong: ['Daughter of Fire', '火神之裔'],
  hansui: ['Old Fox of the West', '西涼老狐'],
};

// For an officer with no name of his own: by the class he fights as.
const BY_CLASS = {
  rider: ['Peerless Rider', '驍騎'],
  armor: ['The Iron Wall', '鐵壁'],
  archer: ['The Divine Bow', '神射'],
  mage: ['Master of Stratagems', '智囊'],
  commander: ['Great Commander', '名將'],
};

export function awakeTitle(gen) {
  const t = AWAKE_TITLE[gen.id] || BY_CLASS[classOf(gen)] || ['Peerless', '無雙'];
  return { name: t[0], zh: t[1] };
}

// What he says as it happens. An officer without a line here says the words on his own card.
export const AWAKE_LINE = {
  caocao: 'The realm asks who will set it right. I have stopped waiting for another man to answer.',
  xiahoudun: 'One eye is enough to see where my lord points. Give me the road.',
  xiahouyuan: 'Three days, five hundred li. They will hear the hooves after we have gone by.',
  xuchu: 'Mmh. Nobody passes.',
  dianwei: 'While I stand at the door, my lord sleeps. It is all I ever wanted to be good at.',
  zhangliao: 'I have served three masters and learned from each. This one I will not leave in shame.',
  xuhuang: 'A commander\'s art is the line that does not break. Mine will not.',
  zhanghe: 'Ground changes. Wind changes. So do I, and faster than either.',
  yujin: 'Orders are the same in victory and in rout. I keep them.',
  yuejin: 'I am a small man. I have always been first over the wall.',
  lidian: 'A book and a blade are both for keeping order. I carry the two.',
  caoren: 'Give me a wall and a week of grain. Heaven itself may try the gate.',
  caohong: 'The realm can do without Cao Hong. It cannot do without my lord.',
  caoang: 'Father, I have watched how it is done. Let me carry some of it now.',
  xunyu: 'The Han still has one servant. While that is so, my lord has a cause.',
  xunyou: 'Twelve plans, and eleven of them no one will ever hear of. That is as it should be.',
  guojia: 'I can see ten years on, my lord. I only wish I could count on being there.',
  jiaxu: 'I have never yet advised a man into his grave. I mean to keep the habit.',
  chengyu: 'I once dreamed I held up the sun. I know now whose hand was under mine.',
  guanyu: 'I will repay Lord Cao\'s kindness with one stroke. After it, my road is my brother\'s.',
  zhangfei: 'Here stands Zhang Yide of Yan! Who will come and die with me?',
  zhaoyun: 'Ten thousand of them, and one road through. It is enough.',
  lubu: 'There is no gate I cannot open and no man I need beside me.',
};

export function awakeLine(gen) {
  if (gen.id === 'xiahoudun' && gen.look?.eyepatch === false) return 'Point the way, my lord. I will open the road.';
  return AWAKE_LINE[gen.id] || gen.quote || '';
}
