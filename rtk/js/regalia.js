// The same cutout is dressed for the roster, stories, duels and Musou.
// Keep the face intact. Behind it sits the officer's standard or crest, in
// front the shoulder he turns toward us. The colours come from the 3D kit.
import { awakeLook, METALS } from './awakelook.js';
import { loadPainting } from './paintings.js';

let ornaments, shoulders;
export async function loadRegalia() {
  [ornaments, shoulders] = await Promise.all(['crests', 'regalia'].map(loadPainting));
}
export const regaliaReady = () => !!(ornaments && shoulders);

const backs = { flags: 0, banner: 0, wings: 1, halo: 2, bagua: 2, stars: 2, horns: 3,
  crest: 4, crown: 4, plumes: 5, mane: 5, tassel: 5 };
const fronts = ['beast', 'scale', 'spikes', 'mirror', 'fur', 'lotus', 'mantle', 'stole'];
// The neutral sprites use warm gold and lapis as two material channels.
// Preserve the painted value, patina, fur and specular highlights.
const dyed = new Map();
const rgb = hex => hex.slice(1).match(/../g).map(v => parseInt(v, 16));
function piece(back, index, metal) {
  const key = (back ? 'b' : 'f') + index + metal;
  if (dyed.has(key)) return dyed.get(key);
  const cols = back ? 3 : 4, sheet = back ? ornaments : shoulders;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const c = tile.getContext('2d', { willReadFrequently: true });
  c.drawImage(sheet, index % cols * 256, Math.floor(index / cols) * 256, 256, 256, 0, 0, 256, 256);
  const pixels = c.getImageData(0, 0, 256, 256), data = pixels.data;
  const [trim, , , stone, lacquer] = METALS[metal];
  const gilt = rgb(metal === 'obsidian' ? '#7f7c97' : trim), enamel = rgb(lacquer), gem = rgb(stone);
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const blue = b > r, amount = Math.min(1, Math.abs(b - r) / 39);
    if (!blue && (metal === 'gold' || (!back && index === 4))) continue;
    const light = (r * .25 + g * .56 + b * .19);
    const dye = blue ? enamel : gilt;
    const depth = Math.min(1, light / (blue ? 68 : 166));
    const shine = Math.max(0, (light - (blue ? 68 : 166)) / (blue ? 187 : 89));
    for (let j = 0; j < 3; j++) {
      const base = depth * (blue ? dye[j] * .82 + gem[j] * .18 : dye[j]);
      const next = base + (255 - base) * shine;
      data[i+j] += (next - data[i+j]) * amount;
    }
  }
  c.putImageData(pixels, 0, 0);
  if (dyed.size >= 32) dyed.delete(dyed.keys().next().value);
  dyed.set(key, tile);
  return tile;
}

// Offsets in unflipped portrait space. The head stays in the same place
// regardless of which side the officer takes on the dialogue stage.
const rightShoulder = new Set(('caocao xiahoudun xuhuang caoren dianwei guojia chengong zhangfei ' +
  'zhoutai liubei zhouyu wenchou lumeng liru zhangji fanchou sunshangxiang huanggai ' +
  'xurong gaoshun zhangliao songxian guotu zhangxiu jiaxu jushou jianggan').split(' '));
const paired = new Set(['caocao','xiahoudun','zhangfei','zhoutai','dianwei','guosi','zhangji','chengyu','xuchu']);
const offsets = { dongzhuo: .055, xuchu: .05, zhangfei: .035, huangzhong: .025, guanyu: .025, weixu: .055,
  pangde: .04, menghuo: .04, zhangliang: .038, niujin: .045, xuhuang: .025, dianwei: .04 };
const backFit = [
  [1.07,.84,.012], [1.02,.96,.012], [1.01,.98,-.034],
  [1.01,.74,.022], [1.04,.87,-.014], [1.14,.97,-.04]
];
export function drawAwakened(c, gen, src, w, h) {
  const { metal, mark, dress } = awakeLook(gen);
  const [, , glow] = METALS[metal];
  const back = backs[mark], front = fronts.indexOf(dress);
  c.save();
  c.scale(w / 400, h / 400);
  const light = c.createRadialGradient(200,163,52,200,163,194);
  light.addColorStop(0, glow + 'de');
  light.addColorStop(.64, glow + '52');
  light.addColorStop(1, glow + '00');
  c.fillStyle = light;
  c.fillRect(0,0,400,400);
  if (ornaments && back != null) {
    const [width,height,y] = backFit[back];
    c.save();
    c.shadowColor = '#110917be';
    c.shadowBlur = w * .018;
    c.drawImage(piece(true, back, metal), 200 * (1 - width), 400*y, 400*width, 400*height);
    c.restore();
  }
  c.save();
  c.shadowColor = '#08050bf0';
  c.shadowBlur = w * .028;
  c.shadowOffsetY = h * .01;
  // Keep the source aspect ratio even on a 4:5 card. The bottom corners
  // are covered by the shoulder, so there is room to crop the sides.
  const face = 400 * src[3] / src[4] * h / w;
  c.drawImage(...src, (400-face)/2, 0, face, 400);
  c.restore();
  if (shoulders && front >= 0) {
    // Most of the three-quarter paintings expose only the near shoulder.
    // Keep the far side clear of long beards, plumes and quivers.
    const right = rightShoulder.has(gen.id);
    if (right) { c.translate(400,0); c.scale(-1,1); }
    const wide = front === 4 || front === 2;
    const width = wide ? 241 : 219;
    const top = (wide ? 218 : 244) + 400 * (offsets[gen.id] || 0);
    c.shadowColor = '#0a0504d6';
    c.shadowBlur = w * .022;
    c.shadowOffsetY = h * .017;
    const sprite = piece(false,front,metal);
    c.drawImage(sprite, -20,top,width,width*w/h);
    if (paired.has(gen.id)) {
      c.translate(400,0); c.scale(-1,1);
      c.drawImage(sprite,-27,top+30,width*.83,width*w/h*.83);
    }
  }
  c.restore();
}
