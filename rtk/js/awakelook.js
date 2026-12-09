// What an awakened officer 覺醒 wears: the look js/hanchar.js builds and js/chars.js arms. Every officer has his
// own, so that no two legends look alike and gold is only one metal among many:
//   metal   the metal of his gilt (trim, shoulder pieces, collar, the mark) and what it is set with: METALS
//   mark    what rises from his head or back: four back flags, a pair of pheasant plumes, a wheel of light,
//           a fan crest, great horns, a lord's crown with its bead fringe, a mane, a pair of wings, one tall
//           banner, a great horsehair tassel, the eight trigrams, the seven stars of the Dipper
//   dress   his shoulders: gilt beasts, layered scale plates, spiked guards, round mirrors, a fur stole, lotus
//           petals; a scholar's mantle or a long stole on a robe
//   chest   his breast: a sun, a mirror, a beast's face, or a knot of cords
//   weapon  his god-weapon: a dragon coiling up it, flames round its head, rings of light, a long tassel, or a
//           blade grown longer
// HAND holds the famous by hand; tools/awake-looks.mjs chooses the rest, checks that no two are alike, and writes
// AWAKE_LOOK. An officer missing from both (a new one) gets a look from his name until the tool is run again.

// Each is a real metal, never a painted colour: the metal parts are drawn as metal (fully metallic, polished, the
// colour only the metal's own tint, js/hanchar.js FINISH), so they shine and mirror the world round them. What
// makes nine of them is what the metal is set with: a lacquer for the plates and a stone for the jewels, after the
// gilt-and-lacquer armour of the guardian kings and door gods and the polished breast mirrors of the Han general.
//   [metal, dark metal, glow (light behind his portrait, his weapon's fire), gem (glowing jewels), lacquer]
export const METALS = {
  gold: ['#f2c25a', '#9a6a22', '#ffcf4a', '#ff3b3b', '#8e1a14'], // gold on crimson lacquer, rubies
  silver: ['#e2e7ee', '#8a93a3', '#cfe6ff', '#4aa8ff', '#1b2846'], // silver on night-blue lacquer, sapphires
  bronze: ['#dd9558', '#7a4420', '#ff9a50', '#ffb238', '#2a1810'], // bronze on black-brown lacquer, amber
  jade: ['#e9c46a', '#8a6a28', '#5dffb0', '#3dffa8', '#14553c'], // gold on green lacquer, jade
  obsidian: ['#5a5c68', '#24252c', '#b07aff', '#9a5cff', '#111116'], // black steel on black lacquer, amethyst
  crimson: ['#f0b04e', '#8e4a1c', '#ff4a30', '#ff5a2a', '#a01812'], // red gold on vermilion lacquer, embers
  azure: ['#dbe3ee', '#6c7c94', '#5ab0ff', '#56c8ff', '#1c3c8c'], // silver on lapis lacquer, sapphires
  violet: ['#e0dbe8', '#3a3446', '#b070ff', '#9a4cff', '#3a1d5e'], // platinum on royal purple lacquer, amethysts
  ivory: ['#efdcae', '#a08850', '#fff4d8', '#fff2c8', '#efe8d8'], // champagne gold on white porcelain, pearls
};
export const MARKS = ['flags', 'plumes', 'halo', 'crest', 'horns', 'crown', 'mane', 'wings', 'banner', 'tassel', 'bagua', 'stars'];
export const ARMORS = ['beast', 'scale', 'spikes', 'mirror', 'fur', 'lotus'];
export const ROBES = ['mantle', 'stole', 'lotus', 'mirror'];
export const CHESTS = ['sun', 'mirror', 'beast', 'knot'];
export const WEAPONS = ['coil', 'flame', 'rings', 'tassel', 'blade'];

export const parseLook = (s) => { const [metal, mark, dress, chest, weapon] = s.split(' '); return { metal, mark, dress, chest, weapon }; };

// The famous, by hand: 'metal mark dress chest weapon'.
export const HAND = {
  caocao: 'violet crown beast sun coil', // Hero of a Troubled Age: a lord's crown, the Yitian sword with a dragon on it
  xiahoudun: 'azure horns scale beast flame',
  xiahouyuan: 'silver wings scale sun rings', // Swift as the Wind
  dianwei: 'bronze mane fur beast blade',
  xuchu: 'ivory horns fur beast tassel', // the Tiger Marquis
  zhangliao: 'obsidian banner beast mirror coil',
  xuhuang: 'silver flags spikes knot blade',
  zhanghe: 'azure plumes lotus knot rings', // the Shifting Blade
  caoren: 'jade crest mirror mirror blade', // General From Heaven
  guojia: 'azure halo stole knot rings',
  xunyu: 'ivory halo mantle sun rings',
  jiaxu: 'violet bagua mantle knot blade',
  simayi: 'obsidian bagua stole mirror coil',
  guanyu: 'jade crest scale beast coil', // the Green Dragon blade
  zhangfei: 'obsidian mane spikes beast tassel', // the serpent spear
  liubei: 'gold crown lotus sun rings',
  zhaoyun: 'silver tassel mirror mirror flame', // All Courage: white horsehair and the Qinggang
  zhugeliang: 'ivory stars stole knot rings',
  machao: 'silver mane lotus beast coil', // the lion helm
  huangzhong: 'bronze banner beast sun flame',
  lubu: 'crimson plumes spikes beast flame', // the pheasant tails stay his
  diaochan: 'violet wings lotus mirror rings',
  sunjian: 'crimson crest beast sun flame',
  sunce: 'bronze tassel spikes beast rings',
  sunquan: 'azure crown scale mirror blade',
  zhouyu: 'crimson wings mirror sun flame', // the fire on the river
  ganning: 'gold banner scale knot tassel', // silk sails and bells
  huanggai: 'bronze flags fur sun flame',
  sunshangxiang: 'jade plumes lotus knot rings',
  yuanshao: 'gold banner mirror sun coil',
  dongzhuo: 'obsidian crown spikes beast flame',
  zhangjiao: 'gold stars stole sun coil',
  menghuo: 'jade horns fur beast tassel',
  zhurong: 'crimson tassel lotus sun rings',
};

// <table>
export const AWAKE_LOOK = {
  ahuinan: 'bronze mane spikes mirror tassel',
  bocai: 'bronze flags beast mirror blade',
  caimao: 'silver crest scale knot tassel',
  caiwenji: 'gold wings lotus mirror blade',
  caocao: 'violet crown beast sun coil',
  caopi: 'azure tassel scale knot coil',
  caoren: 'jade crest mirror mirror blade',
  chengong: 'crimson halo mantle knot tassel',
  chenlan: 'gold crest scale mirror blade',
  dailaidongzhu: 'jade mane fur mirror tassel',
  daqiao: 'ivory halo lotus beast tassel',
  dianwei: 'bronze mane fur beast blade',
  diaochan: 'violet wings lotus mirror rings',
  dongtuna: 'bronze crest fur knot blade',
  dongzhuo: 'obsidian crown spikes beast flame',
  duosi: 'obsidian horns fur sun coil',
  fanchou: 'violet crest scale mirror flame',
  fazheng: 'jade halo mantle beast blade',
  ganning: 'gold banner scale knot tassel',
  gaogan: 'ivory tassel beast knot coil',
  gaolan: 'gold crest beast sun flame',
  gaoshun: 'silver tassel scale beast tassel',
  gongdu: 'ivory banner beast mirror coil',
  gongsunxu: 'gold crest mirror knot tassel',
  gongsunzan: 'silver crown beast sun rings',
  guanhai: 'gold mane spikes beast blade',
  guanping: 'silver horns scale mirror flame',
  guanyu: 'jade crest scale beast coil',
  guojia: 'azure halo stole knot rings',
  guosi: 'obsidian tassel scale knot rings',
  hansui: 'gold tassel mirror sun flame',
  hanxuan: 'gold crown beast mirror coil',
  heyi: 'jade flags beast beast blade',
  houcheng: 'obsidian crest mirror knot tassel',
  huanggai: 'bronze flags fur sun flame',
  huangzhong: 'bronze banner beast sun flame',
  huangzu: 'bronze horns scale sun flame',
  huaxiong: 'crimson mane spikes knot blade',
  hucheer: 'silver mane spikes mirror coil',
  huzhen: 'violet plumes scale beast tassel',
  jiangwei: 'silver crest mirror mirror rings',
  jiaxu: 'violet bagua mantle knot blade',
  jiling: 'silver tassel beast sun coil',
  jinhuansanjie: 'crimson wings fur beast rings',
  jinxuan: 'bronze horns mirror knot flame',
  jushou: 'ivory bagua mantle sun blade',
  kongrong: 'gold halo mantle mirror tassel',
  leibo: 'bronze plumes scale beast coil',
  lianshi: 'bronze plumes lotus knot tassel',
  liaohua: 'ivory crest scale sun rings',
  lijue: 'obsidian horns beast beast blade',
  liru: 'crimson bagua mantle knot flame',
  liubei: 'gold crown lotus sun rings',
  liubiao: 'jade crown mirror mirror rings',
  liudu: 'silver flags beast sun tassel',
  lubu: 'crimson plumes spikes beast flame',
  lulingqi: 'violet stars lotus knot blade',
  lumeng: 'crimson horns scale mirror coil',
  luxun: 'ivory bagua lotus beast flame',
  machao: 'silver mane lotus beast coil',
  madai: 'jade tassel mirror sun flame',
  mateng: 'bronze crown beast mirror rings',
  menghuo: 'jade horns fur beast tassel',
  mengyou: 'azure banner fur knot coil',
  mulu: 'obsidian wings fur beast tassel',
  niufu: 'violet banner scale sun blade',
  pangde: 'jade crest spikes mirror flame',
  pangtong: 'gold bagua lotus knot coil',
  peiyuanshao: 'bronze horns beast beast tassel',
  shenpei: 'azure halo lotus mirror rings',
  shihui: 'silver plumes mirror sun blade',
  shixie: 'jade halo stole beast flame',
  simayi: 'obsidian bagua stole mirror coil',
  songxian: 'crimson horns mirror knot blade',
  sunce: 'bronze tassel spikes beast rings',
  sunjian: 'crimson crest beast sun flame',
  sunquan: 'azure crown scale mirror blade',
  sunshangxiang: 'jade plumes lotus knot rings',
  taishici: 'obsidian horns scale sun tassel',
  tianfeng: 'bronze stars mantle mirror coil',
  tiankai: 'jade tassel scale beast rings',
  wangyi: 'silver wings lotus knot rings',
  weixu: 'obsidian flags beast sun flame',
  weiyan: 'ivory plumes mirror beast coil',
  wenchou: 'ivory mane spikes mirror tassel',
  wenpin: 'obsidian tassel beast knot blade',
  wuanguo: 'silver mane fur sun tassel',
  wutugu: 'bronze tassel fur mirror flame',
  xiahoudun: 'azure horns scale beast flame',
  xiahouyuan: 'silver wings scale sun rings',
  xiaoqiao: 'crimson stars stole knot coil',
  xingcai: 'jade wings lotus beast blade',
  xingdaorong: 'jade mane spikes sun rings',
  xuchu: 'ivory horns fur beast tassel',
  xuhuang: 'silver flags spikes knot blade',
  xunyu: 'ivory halo mantle sun rings',
  xurong: 'bronze flags mirror mirror coil',
  xushu: 'crimson stars lotus knot blade',
  yangang: 'bronze plumes beast beast tassel',
  yangling: 'azure crest scale knot rings',
  yanliang: 'azure flags spikes sun flame',
  yanpu: 'silver halo mantle mirror rings',
  yuanshang: 'silver horns mirror beast tassel',
  yuanshao: 'gold banner mirror sun coil',
  yuanshu: 'jade crown beast sun coil',
  yuantan: 'bronze crest scale mirror flame',
  yuejin: 'azure plumes scale knot blade',
  yueying: 'crimson wings lotus beast blade',
  zangba: 'violet crest mirror sun tassel',
  zhangbao: 'obsidian bagua lotus mirror coil',
  zhangfei: 'obsidian mane spikes beast tassel',
  zhanghe: 'azure plumes lotus knot rings',
  zhangji: 'violet tassel spikes beast flame',
  zhangjiao: 'gold stars stole sun coil',
  zhangliang: 'ivory mane fur knot rings',
  zhangliao: 'obsidian banner beast mirror coil',
  zhanglu: 'jade bagua mantle sun blade',
  zhangmancheng: 'silver banner beast mirror rings',
  zhangwei: 'obsidian crest scale beast coil',
  zhangxiu: 'bronze tassel mirror knot tassel',
  zhangxun: 'obsidian banner spikes beast flame',
  zhaoyun: 'silver tassel mirror mirror flame',
  zhenji: 'violet stars mirror mirror blade',
  zhoucang: 'azure horns spikes sun rings',
  zhoutai: 'ivory banner scale knot coil',
  zhouyu: 'crimson wings mirror sun flame',
  zhugeliang: 'ivory stars stole knot rings',
  zhurong: 'crimson tassel lotus sun rings',
  zongbao: 'jade plumes beast sun flame',
  zuoci: 'violet halo lotus mirror tassel',
};
// </table>

// The look an officer wears awakened.
export function awakeLook(gen) {
  const s = HAND[gen.id] || AWAKE_LOOK[gen.id];
  if (s) return parseLook(s);
  // (a new officer the tool has not seen: something from his name, so he is at least not plain gold)
  const h = [...(gen.id || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const L = gen.look || {}, robe = L.helm === 'scholar' || L.weapon === 'fan';
  const ms = Object.keys(METALS).filter((m) => m !== 'gold');
  return {
    metal: ms[h % ms.length], mark: MARKS[(h >>> 4) % MARKS.length], dress: (robe ? ROBES : ARMORS)[(h >>> 8) % (robe ? ROBES.length : ARMORS.length)],
    chest: CHESTS[(h >>> 12) % CHESTS.length], weapon: WEAPONS[(h >>> 16) % WEAPONS.length],
  };
}
export const metalOf = (gen) => METALS[awakeLook(gen).metal] || METALS.gold;
