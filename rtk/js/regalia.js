// First cloth or armour at seven equally spaced points across each unflipped
// painting (percent from the top). 100 protects exposed skin and long beards.
// The boundaries follow the original collars, even for alternate expressions.
import { metalOf } from './awakelook.js';

const neckline = {
  huaxiong: [64,60,61,64,71,83,87],
  sunjian: [75,70,73,65,58,55,68],
  caocao: [77,65,66,78,83,82,93],
  xiahoudun: [76,60,61,72,82,82,90],
  yuanshao: [77,71,59,63,78,90,97],
  guanyu: [61,51,55,79,100,100,100],
  liubei: [89,80,69,87,60,73,82],
  zhangfei: [64,56,66,78,83,74,84],
  lubu: [75,62,61,67,76,80,93],
  dianwei: [68,56,63,78,87,94,96],
  xuchu: [68,57,64,78,85,88,86],
  dun_patch: [76,61,62,72,79,81,87],
  zhangliao: [70,61,62,67,77,84,87],
  guojia: [93,85,79,87,94,86,78],
  jiaxu: [79,64,60,72,81,67,72],
  xunyou: [94,79,71,90,100,91,88],
  xunyu: [91,85,72,82,65,72,84],
  chengong: [86,76,67,78,91,91,98],
  chengyu: [94,83,78,94,74,61,75],
  caoang: [87,82,70,77,86,91,98],
  zhangxiu: [68,59,64,77,85,94,94],
  xurong: [73,65,64,76,80,87,93],
  caoren: [72,66,62,62,71,77,75],
  dongzhuo: [67,63,68,75,81,84,83],
  xiahouyuan: [78,72,88,79,71,70,79],
  yuejin: [79,69,66,73,85,91,97],
  diaochan: [97,87,79,85,90,96,99],
  lulingqi: [100,85,83,74,67,63,71],
  zhaoyun: [88,74,70,75,86,88,93],
  zhugeliang: [100,93,92,86,70,76,90],
  zhouyu: [76,65,66,78,85,89,96],
  sunquan: [84,74,70,79,90,88,96],
  huanggai: [99,100,99,89,70,60,56],
  chengpu: [78,69,69,77,81,89,99],
  ganning: [84,75,83,100,100,100,87],
  zhoutai: [72,59,63,73,81,79,90],
  lusu: [91,75,64,72,84,88,98],
  pangtong: [94,80,81,91,100,88,68],
  yanliang: [80,71,67,73,79,86,93],
  wenchou: [81,70,91,100,81,65,60],
  jianggan: [84,78,65,73,86,93,99],
  handang: [99,88,82,90,77,72,84],
  liru: [81,69,67,82,88,67,76],
  zhangji: [78,70,74,82,89,79,86],
  fanchou: [96,88,95,83,76,67,67],
  niufu: [88,77,70,79,91,88,99],
  lijue: [72,58,62,76,100,100,100],
  guosi: [81,62,66,76,86,86,96],
  huzhen: [97,82,77,94,78,71,78],
  zhaocen: [95,82,73,73,86,96,99],
  duanwei: [100,97,87,100,83,79,94],
  yangding: [87,79,74,78,90,94,99],
  lidian: [100,95,88,82,74,66,68],
  caohong: [98,85,97,87,78,74,86],
  yujin: [100,92,99,90,83,78,86],
  zangba: [73,67,67,78,86,90,93],
  houcheng: [94,82,93,94,84,78,85],
  weixu: [96,88,88,88,82,68,63],
  songxian: [84,73,74,85,87,84,95],
  taoqian: [96,81,71,82,99,100,100],
  chendeng: [92,78,69,76,89,90,98],
  mizhu: [90,73,69,85,95,81,90],
  heyi: [88,82,78,100,78,67,81],
  gongdu: [83,70,67,75,87,94,98],
  hucheer: [69,60,64,74,87,100,100],
  zhangxian: [94,83,70,71,88,84,99],
  leixu: [99,88,84,89,77,75,86],
  liubiao: [99,91,81,100,81,65,85],
  kuaiyue: [87,74,67,82,100,100,87],
  caimao: [91,84,80,86,73,66,76],
  wenpin: [75,64,64,68,77,79,91],
  dengji: [80,67,68,73,83,94,100],
  xuhuang: [70,61,68,72,66,66,69],
  caoxing: [89,84,87,89,76,77,86],
  haomeng: [77,73,73,73,71,67,71],
  chenglian: [93,84,83,89,80,74,83],
  wudun: [100,93,97,85,76,74,86],
  sunguan: [94,86,98,88,80,82,89],
  jiling: [77,65,68,75,80,83,89],
  manchong: [98,89,89,75,69,78,92],
  liuye: [100,93,88,91,76,70,81],
  jushou: [91,84,72,84,100,91,92],
  guotu: [87,74,61,73,79,84,91],
  fengji: [100,93,93,82,72,80,97],
  xuyou: [100,98,90,94,75,71,87],
  zhanghe: [98,89,85,80,73,69,78],
  gaolan: [82,70,65,71,80,78,84],
  gaogan: [96,89,93,82,74,74,83],
  yuanshang: [100,92,87,87,74,84,95],
  hanmeng: [79,69,87,85,77,68,68],
  jiangqi: [93,85,72,78,73,74,84],
  chunyuqiong: [81,68,67,71,77,83,86],
  yuantan: [78,63,67,75,81,74,80],
  shenpei: [78,71,69,75,88,82,88],
  tianfeng: [88,77,65,80,100,98,99],
  caochun: [91,75,70,72,80,82,96],
  xiahouen: [85,75,66,73,84,78,93],
  lumeng: [90,83,81,74,69,67,78],
  zhangmiao: [87,77,65,74,84,85,97],
  messenger: [97,85,82,89,73,78,89],
  farmer: [95,83,88,97,80,69,83],
  gaoshun: [82,70,59,64,77,82,88],
  huaxiong_taunt: [77,58,60,69,76,76,86],
  caocao_wry: [76,63,61,74,78,73,88],
  sunjian_loss: [79,70,74,67,61,56,62],
  caopi: [81,71,69,70,85,92,96],
  simayi: [94,78,63,76,89,97,100],
  zhenji: [86,81,78,90,99,100,100],
  yueying: [99,92,90,79,72,81,92],
  weiyan: [65,59,65,75,86,97,100],
  guanping: [78,70,68,71,78,89,94],
  huangzhong: [65,61,64,75,89,100,100],
  xingcai: [80,68,66,75,82,92,100],
  fazheng: [93,74,66,76,92,99,100],
  sunce: [70,59,64,74,85,90,99],
  xiaoqiao: [90,75,78,87,94,94,99],
  sunshangxiang: [95,75,63,68,80,91,100],
  luxun: [92,79,68,73,82,91,99],
  daqiao: [100,100,100,89,80,80,82],
  zhangjiao: [79,69,68,79,98,100,100],
  zhoucang: [65,61,68,81,94,100,100],
  peiyuanshao: [87,73,74,85,98,100,100],
  zhangmancheng: [89,80,69,75,90,100,100],
  zhangbao: [81,70,69,85,100,100,100],
  guanhai: [100,90,77,94,100,100,100],
  zhangliang: [68,64,69,79,90,94,100],
  liaohua: [88,75,73,82,90,99,100],
  bocai: [88,75,69,79,88,96,100],
  menghuo: [52,57,70,85,93,92,84],
  zhurong: [100,87,77,79,87,96,100],
  duosi: [87,77,73,86,100,100,100],
  dailaidongzhu: [100,88,86,88,100,100,98],
  mengyou: [71,68,75,85,94,94,90],
  dongtuna: [88,73,64,69,90,99,100],
  ahuinan: [76,69,71,81,94,95,100],
  mulu: [83,77,85,91,100,100,100],
  wutugu: [62,62,73,90,90,88,100],
  jinhuansanjie: [74,73,82,93,88,94,100],
  mateng: [64,48,55,71,93,100,100],
  pangde: [62,59,66,75,85,87,97],
  hansui: [72,65,63,75,97,100,100],
  machao: [74,69,71,81,93,96,99],
  huangzu: [71,60,62,70,78,88,98],
  gongsunzan: [63,56,58,71,82,71,79],
  gongsunxu: [82,73,70,74,90,96,100],
  tiankai: [78,66,66,78,91,97,100],
  yangang: [81,72,68,79,87,82,99],
  yuanshu: [88,70,64,75,86,89,97],
  zhangxun: [84,72,71,75,89,94,100],
  leibo: [56,52,55,61,67,70,78],
  chenlan: [71,66,70,84,100,100,100],
  zhanglu: [99,85,77,76,93,100,100],
  yanpu: [92,80,75,79,90,98,100],
  zhangwei: [78,67,65,73,87,92,99],
  kongrong: [77,70,65,79,100,100,100],
  zongbao: [79,70,72,76,84,87,96],
  wuanguo: [47,51,56,70,87,96,100],
  shixie: [93,76,64,72,93,100,100],
  shihui: [86,75,68,75,86,90,96],
  hanxuan: [78,67,57,68,84,90,99],
  yangling: [74,64,64,74,83,90,96],
  jinxuan: [80,69,67,75,85,97,100],
  liudu: [71,63,64,74,89,100,100],
  xingdaorong: [56,51,59,72,83,82,87],
  xushu: [100,100,92,82,74,79,81],
  jiangwei: [81,71,67,75,88,99,100],
  taishici: [64,62,65,70,79,82,95],
  madai: [80,69,63,71,75,83,90],
  zuoci: [100,100,100,91,78,82,95],
  caiwenji: [99,97,94,86,79,77,88],
  lianshi: [98,94,91,86,80,78,83],
  wangyi: [99,82,72,75,82,96,100],
  chengyi: [72,66,67,78,90,97,100],
  liangxing: [91,85,93,78,71,72,83],
  yanxing: [80,71,72,80,89,94,100],
  yangqiu: [71,65,67,75,85,91,98],
  niujin: [62,65,73,83,91,86,91],
  lvchang: [72,69,71,76,83,85,94],
  mifang: [83,72,71,87,70,78,85],
  fushiren: [84,81,82,78,68,62,62],
  louzibo: [92,76,72,84,100,100,100],
  dingfei: [76,66,70,79,85,85,95],
  yangfu: [91,75,70,80,92,99,100],
  jiangji: [94,78,69,73,87,89,96],
  caozhi: [97,88,82,82,72,76,85],
  chenghe: [61,61,68,76,78,84,95],
  huatuo: [86,75,81,91,100,93,95],
};

// Keep the original cut, silhouette and lighting. Enrich midtone folds with
// the officer's lacquer and pick up the existing highlights in their metal.
// Use the same painted folds at every resolution, with or without mirroring.
function chroma(hex) {
  const rgb = hex.slice(1).match(/../g).map(c => parseInt(c, 16));
  const luma = .27 * rgb[0] + .58 * rgb[1] + .15 * rgb[2];
  return rgb.map(c => c - luma);
}

// Apply the finish after drawing the original at its final size. Reading the
// strip below the collar avoids resampling the head or changing its detail.
export function finishAttire(ctx, gen, pose, left = 0, span = ctx.canvas.width) {
  const line = neckline[pose];
  if (!line) return;
  const { width: w, height: h } = ctx.canvas;
  // getImageData ignores the transform used to face a dialogue partner.
  const mirrored = ctx.getTransform().a < 0;
  const top = Math.floor(Math.min(...line) * h / 100);
  const pixels = ctx.getImageData(0, top, w, h - top);
  const p = pixels.data;
  const colors = metalOf(gen);
  const cloth = chroma(colors[4]), trim = chroma(colors[0]);

  for (let x = 0; x < w; x++) {
    const f = ((mirrored ? w - x : x + 1) - .5 - left) / span;
    if (f < 0 || f >= 1) continue;
    const u = f * (line.length - 1), j = Math.floor(u);
    const seam = (line[j] + (line[j+1] - line[j]) * (u - j)) * h / 100;
    for (let y = Math.ceil(seam); y < h; y++) {
      const i = ((y - top) * w + x) * 4;
      if (!p[i+3]) continue;
      const t = Math.min(1, (y - seam) / (.075 * h));
      const fade = t * t * (3 - 2 * t);
      const l = .27 * p[i] + .58 * p[i+1] + .15 * p[i+2];
      const v = l / 255;
      const shine = Math.min(1, Math.max(0, (l - 54) / 88));
      const strength = fade * 4 * v * (1 - v);
      for (let k = 0; k < 3; k++) {
        const tint = .27 * (1 - shine) * cloth[k] + .52 * shine * trim[k];
        const detail = (.32 - .54 * shine) * (p[i+k] - l);
        p[i+k] += strength * (10 + 38 * shine + tint + detail);
      }
    }
  }
  ctx.putImageData(pixels, 0, top);
}
