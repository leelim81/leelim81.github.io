// First cloth or armour at equally spaced points across each unflipped
// painting (percent from the top). 100 protects exposed skin and long beards.
// The boundaries follow the original collars, even for alternate expressions.
import { awakeLook } from './awakelook.js';

const neckline = {
  huaxiong: [64,60,61,64,71,83,87],
  sunjian: [75,70,73,65,58,55,68],
  caocao: [67,65,65,58,61,66,84,75,70,68,71,82,89],
  xiahoudun: [70,64,63,56,59,63,69,73,76,78,82,86,91],
  yuanshao: [77,71,59,63,78,90,97],
  guanyu: [63,55,51,48,46,48,52,55,61,69,73,83,96,100,100,100,100,100,100,100,100],
  liubei: [87,80,69,90,60,72,82],
  zhangfei: [62,56,58,62,67,71,74,77,80,83,79,80,83],
  lubu: [70,65,59,57,57,60,63,67,76,82,87,87,90],
  dianwei: [56,54,54,54,56,62,72,77,81,88,92,94,97],
  xuchu: [60,52,50,49,52,58,64,70,76,80,74,77,88],
  dun_patch: [70,64,63,56,59,63,69,73,76,78,82,86,91],
  zhangliao: [66,57,56,63,73,80,85],
  guojia: [91,80,80,71,80,89,91],
  jiaxu: [79,64,60,72,81,67,72],
  xunyou: [94,77,69,78,100,82,89],
  xunyu: [89,85,83,79,73,68,79,73,69,61,62,71,73],
  chengong: [86,76,67,78,91,91,98],
  chengyu: [94,83,78,94,74,61,75],
  caoang: [87,82,70,77,86,91,98],
  zhangxiu: [68,59,64,77,85,94,94],
  xurong: [73,65,64,76,80,87,93],
  caoren: [63,61,57,59,66,75,76],
  dongzhuo: [59,58,61,73,80,83,84],
  xiahouyuan: [78,72,88,79,71,70,79],
  yuejin: [79,69,66,73,85,91,97],
  diaochan: [95,85,79,86,92,96,99],
  lulingqi: [100,85,83,74,67,63,71],
  zhaoyun: [81,75,71,68,69,71,74,79,85,86,88,92,97],
  zhugeliang: [100,100,95,89,79,89,78,72,66,69,76,80,86],
  zhouyu: [76,65,66,78,85,89,96],
  sunquan: [84,74,70,79,90,88,96],
  huanggai: [99,100,99,89,70,60,56],
  chengpu: [78,69,69,77,81,89,99],
  ganning: [83,72,71,94,100,100,85],
  zhoutai: [72,59,63,73,81,79,90],
  lusu: [91,75,64,72,84,88,98],
  pangtong: [97,79,75,88,100,100,70],
  yanliang: [80,71,67,73,79,86,93],
  wenchou: [81,70,91,100,81,65,60],
  jianggan: [84,78,65,73,86,93,99],
  handang: [99,88,82,90,77,72,84],
  liru: [81,69,67,82,88,67,76],
  zhangji: [78,70,74,82,89,79,86],
  fanchou: [96,88,95,83,76,67,67],
  niufu: [88,77,70,79,91,88,99],
  lijue: [72,58,62,76,100,100,100],
  guosi: [79,61,66,77,87,86,95],
  huzhen: [97,82,77,94,78,71,78],
  zhaocen: [95,82,73,73,86,96,99],
  duanwei: [100,96,86,100,79,78,92],
  yangding: [87,79,74,78,90,94,99],
  lidian: [100,95,88,82,74,66,68],
  caohong: [96,81,97,86,76,74,85],
  yujin: [100,92,99,90,83,78,86],
  zangba: [73,67,67,78,86,90,93],
  houcheng: [94,83,95,97,85,75,84],
  weixu: [94,86,88,88,80,67,63],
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
  xuhuang: [65,65,60,55,54,54,62,65,68,74,70,69,67,66,61,60,62,62,62,66,67],
  caoxing: [89,84,87,89,76,77,86],
  haomeng: [77,73,73,73,71,67,71],
  chenglian: [93,84,83,89,80,74,83],
  wudun: [100,93,97,85,76,74,86],
  sunguan: [94,85,100,92,83,81,94],
  jiling: [77,65,68,75,80,83,89],
  manchong: [98,89,89,75,69,78,92],
  liuye: [100,95,88,95,78,72,83],
  jushou: [91,84,72,84,100,91,92],
  guotu: [87,74,61,73,79,84,91],
  fengji: [100,93,93,82,72,80,97],
  xuyou: [98,97,87,99,75,69,84],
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
  simayi: [90,76,63,74,86,98,100],
  zhenji: [84,77,79,75,92,97,100],
  yueying: [99,92,90,79,72,81,92],
  weiyan: [65,59,65,75,86,97,100],
  guanping: [78,70,68,71,78,89,94],
  huangzhong: [65,61,64,75,89,100,100],
  xingcai: [80,68,66,75,82,92,100],
  fazheng: [93,74,66,76,92,99,100],
  sunce: [70,59,64,74,85,90,99],
  xiaoqiao: [87,75,77,85,94,96,99],
  sunshangxiang: [90,78,71,60,61,65,70,78,80,88,92,97,100],
  luxun: [92,79,68,73,82,91,99],
  daqiao: [100,100,99,89,80,78,84],
  zhangjiao: [79,69,68,79,98,100,100],
  zhoucang: [65,61,68,81,94,100,100],
  peiyuanshao: [87,73,74,85,98,100,100],
  zhangmancheng: [89,80,69,75,90,100,100],
  zhangbao: [81,70,69,85,100,100,100],
  guanhai: [60,62,65,71,77,89,100,100,100,89,100],
  zhangliang: [68,64,69,79,90,94,100],
  liaohua: [88,75,73,82,90,99,100],
  bocai: [88,75,69,79,88,96,100],
  menghuo: [52,57,70,85,93,92,84],
  zhurong: [100,87,77,79,87,96,100],
  duosi: [79,72,70,83,100,100,100],
  dailaidongzhu: [81,78,76,77,80,85,91,98,91,93,98],
  mengyou: [71,68,75,85,94,94,90],
  dongtuna: [88,73,64,69,90,99,100],
  ahuinan: [76,69,71,81,94,95,100],
  mulu: [80,75,77,87,100,100,100],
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
  zhangxun: [80,70,69,73,88,94,100],
  leibo: [56,52,55,61,67,70,78],
  chenlan: [71,66,70,84,100,100,100],
  zhanglu: [99,85,77,76,93,100,100],
  yanpu: [92,80,75,79,90,98,100],
  zhangwei: [77,66,63,70,87,92,99],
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
  lianshi: [100,97,89,89,80,78,85],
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
  huatuo: [79,72,65,79,100,100,95],
};

// The older officer plates have a different crop from the dialogue sheets.
const cardNeckline = {
  zhugeliang: [100,99,96,93,100,91,80,74,69,73,78,81,85],
  guojia:[94,82,79,98,83,75,70],
  zhaoyun:[78,72,71,72,73,74,77,81,84,89,91,94,97],
  xuchu: [50,52,56,61,70,73,78,81,84,87,90,88,82],
  guanyu: [61,54,51,51,54,65,74,87,100,100,100,100,100],
  dianwei: [51,51,52,54,56,65,67,72,76,79,80,81,85],
  caocao: [59,61,63,60,61,70,83,79,77,67,68,78,85],
  xunyu: [88,85,81,77,67,63,73,69,62,57,61,69,75],
  lubu: [64,65,63,62,64,66,70,75,81,83,87,87,88],
  dun_patch: [59,56,59,66,70,75,78,81,83,85,87,90,91],
  xiahoudun: [59,56,59,66,70,75,78,81,83,85,87,90,91],
};

// Material ramps from ink shadow through reflected light to the brightest
// threads. A lookup keeps the same folds, tooling and specular glints.
function dye(hex) {
  const colors = hex.split(' ').map(s => s.match(/../g).map(n => parseInt(n,16)));
  const stops = [0, 20, 48, 88, 148, 208, 255];
  const table = new Uint8ClampedArray(256 * 3);
  for (let i = 1; i < stops.length; i++) {
    for (let l = stops[i-1]; l <= stops[i]; l++) {
      const f = (l - stops[i-1]) / (stops[i] - stops[i-1]);
      for (let k = 0; k < 3; k++) table[l*3+k] = colors[i-1][k]*(1-f) + colors[i][k]*f;
    }
  }
  return table;
}

const silk = {
  pine:     dye('010707 031314 042a2a 08483e 107161 2ca182 95d6bd'),
  gold:     dye('080307 381811 945320 e1a044 ffda80 fff2cc fffef4'),
  silver:   dye('020412 1d3350 597b9d 9ebfd9 d1e2f4 f0f7ff ffffff'),
  bronze:   dye('090308 36140c 8e3917 d9752d f8b867 ffe3a8 ffffea'),
  jade:     dye('010808 032927 00685e 159e81 70d8ad cdeed1 fffdf4'),
  obsidian: dye('02030b 101629 2c385f 4f6086 8499b0 cddde2 fcfaff'),
  crimson:  dye('090207 3d0713 990c1a e33c27 f59559 ffdab1 fffcf1'),
  azure:    dye('020719 061d4c 0a509a 2887d0 7ac5ed c4f0ff fffeff'),
  violet:   dye('080414 230d40 55248d 9155bf c59ee8 f2d6ff fffaff'),
  ivory:    dye('090710 352838 927556 e1c497 f9e6c9 fff9ea ffffff'),
  frost:    dye('04081c 284371 90b6d6 cce2f4 e8f5ff f9fdff ffffff'),
};

// A pair of materials per officer. On the others the metal of their 3D
// equipment determines the silk and the raised thread or plate beneath it.
const livery = {
  gold: ['crimson','gold'], silver: ['azure','silver'], jade: ['jade','gold'],
  bronze: ['bronze','gold'], obsidian: ['obsidian','gold'], azure: ['azure','silver'],
  crimson: ['crimson','gold'], violet: ['violet','silver'], ivory: ['ivory','gold'],
};
const uniforms = {
  ganning: ['crimson','gold'], pangtong: ['pine','ivory'], duanwei: ['azure','silver'],
  mulu: ['gold','ivory'], duosi: ['azure','gold'], dailaidongzhu: ['frost','gold'],
  houcheng: ['gold','ivory'], weixu: ['azure','frost'], xuyou: ['gold','ivory'],
  zhenji: ['jade','gold'], xiaoqiao: ['violet','silver'], diaochan: ['crimson','gold'],
  zhangxun: ['crimson','gold'], guanhai: ['frost','ivory'], xunyou: ['jade','gold'],
  zhangbao: ['jade','gold'], simayi: ['violet','gold'], zhangwei: ['gold','silver'],
  chengyi: ['ivory','gold'], guosi: ['gold','bronze'], lijue: ['jade','gold'],
  zhurong: ['jade','gold'], lianshi: ['crimson','gold'], zuoci: ['azure','frost'],
  xuchu: ['ivory','gold'], xuhuang: ['frost','silver'], caocao: ['violet','gold'],
  guanyu: ['jade','gold'], zhangfei: ['bronze','gold'], zhaoyun: ['azure','silver'],
  dianwei: ['bronze','gold'], lubu: ['crimson','gold'], liubei: ['jade','ivory'],
  zhangliao: ['silver','gold'], sunshangxiang: ['jade','gold'], sunjian: ['crimson','gold'],
  menghuo: ['bronze','gold'], wutugu: ['jade','gold'], sunce: ['bronze','gold'],
  huaxiong: ['crimson','gold'], zhouyu: ['crimson','gold'], zhangjiao: ['gold','ivory'],
  caoren: ['jade','gold'], huatuo: ['pine','silver'], daqiao: ['violet','gold'],
  xunyu: ['ivory','gold'], dongzhuo: ['crimson','gold'], zhugeliang: ['pine','gold'],
};
// Each line runs along a real fold, in percent of the unflipped painting.
// Alternate crops need their own fitting. The sash is woven in the cloth
// pass below so even the thread darkens where the cloak falls into shadow.
const borders = {
  zhugeliang: [2.6, 54,103, 65,88, 72,80, 84,75],
  guanhai: [2.6, 0,67, 19,68, 29,80, 46,99],
  xuhuang: [3, 27,104, 50,92, 73,59, 100,69],
  xuchu:   [3.2, -2,79, 13,67, 34,58, 57,70],
  dun_patch: [2.8, 1,76, 31,54, 45,73, 99,86],
  xiahoudun: [2.8, 1,76, 31,54, 45,73, 99,86],
  guanyu: [2.4, 5,72, 14,62, 24,57, 42,66],
  lubu: [2.5, 2,82, 16,70, 28,65, 48,69],
};
const cardBorders = {
  zhugeliang: [2.8, 50,102, 59,92, 66,79, 83,74],
  xuchu: [2.5, -2,77, 15,71, 19,69, 38,73],
  dun_patch: [2.7, -2,70, 28,64, 41,81, 94,88],
  xiahoudun: [2.7, -2,70, 28,64, 41,81, 94,88],
  guanyu: [2.5, -2,66, 15,60, 21,59, 37,65],
  lubu: [2.7, -2,78, 16,67, 33,67, 50,71],
};
function wovenBorder(curve, w, h, top, left, span, mirrored) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h - top;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (mirrored) { c.translate(w,0); c.scale(-1,1); }
  c.translate(left,-top);
  c.scale(span / 100, h / 100);
  const [size, x0,y0, x1,y1, x2,y2, x3,y3] = curve;
  c.beginPath();
  c.moveTo(x0,y0);
  c.bezierCurveTo(x1,y1,x2,y2,x3,y3);
  for (const [width,color] of [[1.3,'#000'],[1.14,'#fff'],[.9,'#000']]) {
    c.strokeStyle = color;
    c.lineWidth = size * width;
    c.stroke();
  }
  // Follow the tangent so the scrolls turn with the hem.
  let lastX = x0, lastY = y0;
  const curl = new Path2D('M-.8 .3 Q-.39 .3 -.18 -.08 C.06 -.55 .67 -.28 .47 .11 C.32 .42 -.18 .19 .1 -.04 Q.21 -.13 .28 -.02 M.47 .11 Q.54 -.12 .83 -.24');
  c.strokeStyle = '#fff';
  c.lineWidth = .115;
  c.lineCap = 'round';
  for (let i = 1; i <= 140; i++) {
    const t = i / 140, s = 1-t;
    const x = s*s*s*x0 + 3*t*s*s*x1 + 3*t*t*s*x2 + t*t*t*x3;
    const y = s*s*s*y0 + 3*t*s*s*y1 + 3*t*t*s*y2 + t*t*t*y3;
    if (Math.hypot(x-lastX, y-lastY) < size * 1.5) continue;
    c.save();
    c.translate((x+lastX)/2, (y+lastY)/2);
    c.rotate(Math.atan2(y-lastY,x-lastX));
    c.scale(size,size);
    c.stroke(curl);
    c.restore();
    lastX = x; lastY = y;
  }
  return c.getImageData(0,0,w,h-top).data;
}

// Stop at the other side of a strap or a sleeveless plate to keep the
// officer's bare arm visible below the equipment.
const armhole = {
  guanhai: [72,74,82,97,100,100,100,100,100,100,100],
  dailaidongzhu: [90,90,95,100,100,100,100,100,100,100,100],
  dianwei: [100,100,99,93,90,100,100,100,100,100,100,100,100],
};
function across(line, f) {
  const u = f * (line.length - 1), j = Math.floor(u);
  return (line[j] + (line[j+1] - line[j]) * (u - j)) / 100;
}
const clamp = v => Math.max(0, Math.min(1, v));

export function finishAttire(ctx, gen, pose, left = 0, span = ctx.canvas.width, plate = false) {
  const line = (plate && cardNeckline[pose]) || neckline[pose];
  if (!line) return;
  const { width: w, height: h } = ctx.canvas;
  const [fabric, edging] = uniforms[gen.id] || livery[awakeLook(gen).metal];
  const cloth = silk[fabric], trim = silk[edging];
  // getImageData ignores the transform used to face a dialogue partner.
  const mirrored = ctx.getTransform().a < 0;
  const top = Math.floor(Math.min(...line) * h / 100);
  const pixels = ctx.getImageData(0, top, w, h - top);
  const p = pixels.data;
  const curve = (plate ? cardBorders : borders)[pose];
  const band = curve && wovenBorder(curve, w, h, top, left, span, mirrored);
  const thread = gen.id === 'xuhuang' ? silk.gold : trim;
  const sleeve = armhole[pose];
  const closeFit = !!curve || !!sleeve;
  const softness = (closeFit ? .018 : .068) * h;

  for (let x = 0; x < w; x++) {
    const f = ((mirrored ? w - x : x + 1) - .5 - left) / span;
    if (f < 0 || f >= 1) continue;
    const seam = across(line, f) * h;
    const end = sleeve ? across(sleeve, f) * h : h;
    for (let y = Math.ceil(seam); y < end; y++) {
      const i = ((y - top) * w + x) * 4;
      if (!p[i+3]) continue;
      const t = clamp(Math.min((y - seam) / softness, end < h ? (end-y) / (.02*h) : 1));
      let fade = t * t * (3 - 2 * t) * (closeFit ? .93 : .82);
      const r = p[i], g = p[i+1], b = p[i+2];
      const l = Math.round(.27*r + .58*g + .15*b);
      const sat = Math.max(r,g,b) - Math.min(r,g,b);
      let brocade = clamp((l - 42) / 75 + (g - b) / 65 - sat / 90);
      // Preserve the distinction between woven silk and the metal beneath
      // it. Where the wrap crosses bare skin, follow the original dye.
      const v = y / h;
      switch (gen.id) {
        case 'xuhuang':
          brocade = clamp((r + 14 - b) / 20);
          if (v < .76 && f > .29 && f < .67) fade *= clamp((b-r+13)/18);
          break;
        case 'xuchu':
          brocade = clamp((r + 10 - b) / 22);
          if (v < .85 && f > .26 && f < .78) fade *= clamp((b-r+17)/22);
          break;
        case 'xunyu':
          brocade = clamp((r + 15 - b) / 17);
          if (f > .54 && f < .69 && l < 45) fade *= clamp((b-r+4)/15);
          break;
        case 'dianwei':
          if (f < .38 && v > .77) fade *= clamp((b-r+37)/26);
          break;
        case 'liubei':
          if (f > .35 && f < .62) fade *= clamp((g-r+12)/14);
          break;
        case 'guanyu': brocade = clamp((r-g+1)/14); break;
        case 'lubu': brocade = clamp((g-r*.77+4)/11); break;
        case 'caocao': brocade = clamp((g-r*.59+5)/20); break;
        case 'sunshangxiang': brocade = clamp((g-r*.65+9)/26); break;
        case 'zhugeliang':
        case 'huatuo':
        case 'pangtong': brocade = clamp((g-b-13)/18); break;
        case 'zhaoyun': brocade = clamp((v-.84)*12); break;
      }
      const m = l * 3;
      const edge = band && band[i+3]
        ? band[i+3] / 255 * clamp((curve[7] - f*100) / 6) : 0;
      const gleam = edge ? Math.min(255,Math.round(l * 1.68 + 24)) * 3 : 0;
      for (let k = 0; k < 3; k++) {
        let target = cloth[m+k] + (trim[m+k] - cloth[m+k]) * brocade;
        if (edge) {
          const stitch = band[i] / 255;
          const base = silk.obsidian[m+k] * .65;
          target += .84 * edge * (base + (thread[gleam+k] - base) * stitch - target);
        }
        p[i+k] += fade * (target - p[i+k]);
      }
    }
  }
  ctx.putImageData(pixels, 0, top);
}
