import * as THREE from 'three';
import { paintings, cast, loadPainting } from './paintings.js';
import { finishAttire } from './regalia.js';
import { buildGeneral, animateGeneral, genAwake } from './models.js';
import { FACTIONS } from './data.js';
import { BRUSH } from './textures.js';
import { metalOf } from './awakelook.js';
import { shade, rgba, mulberry32 } from './util.js';

export const NEUTRAL = { id: 'none', name: 'Free', zh: '野', color: '#7d6b52', color2: '#e0cfa8' };
const W = 360, H = 450, K = W / 240; // K: sizes below were drawn for a 240-wide card
let R = null, scene, cam, key, rim, fill, studio;
const cache = new Map();
let facOf = (g) => FACTIONS[g.faction] || NEUTRAL;
export function setPortraitFactionResolver(fn) { facOf = fn; }

// Each atlas has one cell per character. Share it between all chapters and keep the rig renderer
// available for custom scenarios or if a texture fails. Margins exclude the adjacent cell.
const plates = [
  [4, [0,277,559,831,1122], [0,350,700,1050,1402],
    'caocao xiahoudun xiahouyuan caoren yuejin dianwei xunyu xurong liubei guanyu zhangfei yuanshao sunjian dongzhuo lubu zhangliao'],
  [5, [0,229,446,673,896,1122], [0,280,560,840,1120,1402],
    'dun_patch xuchu chengyu caoang guojia zhangxiu jiaxu chengong diaochan lulingqi zhaoyun zhugeliang zhouyu sunquan huanggai chengpu ganning zhoutai lusu pangtong yanliang wenchou huaxiong gaoshun xunyou'],
  [6, [0,209,418,627,836,1045,1254], [0,250,501,753,1003,1254],
    'handang liru zhangji fanchou niufu lijue guosi huzhen zhaocen duanwei yangding lidian caohong yujin zangba houcheng weixu songxian taoqian chendeng mizhu heyi gongdu hucheer zhangxian leixu liubiao kuaiyue caimao wenpin'],
  [6, [0,209,418,627,836,1045,1254], [0,250,501,753,1003,1254],
    'dengji xuhuang caoxing haomeng chenglian wudun sunguan jiling manchong liuye jushou guotu fengji xuyou zhanghe gaolan gaogan yuanshang hanmeng jiangqi chunyuqiong yuantan shenpei tianfeng caochun xiahouen lumeng zhangmiao messenger farmer'],
];
const likeness = new Map(), cutouts = new Map();
export async function loadPortraits() {
  const cards = plates.map(async ([cols, xx, yy, list], i) => {
    const img = new Image();
    img.src = new URL('../assets/art/officers-' + (i+1) + '.webp', import.meta.url).href;
    try { await img.decode(); } catch { return; }
    list.split(' ').forEach((id,k) => {
      const x = k%cols, y = Math.floor(k/cols);
      likeness.set(id,[img,xx[x]+3,yy[y]+3,xx[x+1]-xx[x]-6,yy[y+1]-yy[y]-6]);
    });
  });
  // Share cutouts with dialogue. Retain a fallback if an officer plate fails.
  const layers = [...new Set([...cast.values()].map(p => p.no))].map(async no => {
    const img = await loadPainting('cast-' + no);
    if (!img) return;
    for (const [id, part] of cast) if (part.no === no) cutouts.set(id, [img, ...part.rect]);
  });
  await Promise.all([...cards,...layers]);
}

function paintedPortrait(cell, awake, gen, fac, id) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  if (cell[0].src.includes('/dialogue/')) {
    const seed = [...gen.id].reduce((v,ch) => (v*31 + ch.charCodeAt(0)) >>> 0, 29);
    inkBackground(g, fac, seed);
    const rnd = mulberry32(seed);
    // Backlit gold flecks are stable between card sizes and levels.
    for (let i = 0; i < 105; i++) {
      const x = rnd()*W, y = rnd()*H, l = 1 + rnd()**4 * 24;
      g.strokeStyle = rgba('#ffce7d', .18 + rnd()*.6);
      g.lineWidth = .5 + rnd()*1.9;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+l*.7, y-l); g.stroke();
    }
    // Full bleed, keeping a little more room in front of the eyes.
    const width = H * cell[3] / cell[4], left = (W-width)*.61;
    if (awake) {
      // Keep the ink landscape and flecks outside the garment pass.
      const layer = c.cloneNode();
      const art = layer.getContext('2d', { willReadFrequently: true });
      art.imageSmoothingQuality = 'high';
      art.drawImage(...cell, left, 0, width, H);
      finishAttire(art, gen, id, left, width);
      g.drawImage(layer, 0, 0);
    } else g.drawImage(...cell, left, 0, width, H);
  } else {
    g.drawImage(...cell, 0, 0, W, H);
    if (awake) finishAttire(g, gen, id, 0, W, true);
  }
  const shade = g.createRadialGradient(W*.54,H*.38,H*.2,W*.54,H*.4,H*.72);
  shade.addColorStop(0,'transparent'); shade.addColorStop(1,'#08050991');
  g.fillStyle = shade; g.fillRect(0,0,W,H);
  if (awake) awakenedFrame(g, gen);
  return c.toDataURL('image/jpeg',.93);
}

// On the smallest cards the four gilt corners remain visible even when a
// long beard or the troop count hides the officer's doublet.
function awakenedFrame(g, gen) {
  const [metal, dark] = metalOf(gen);
  const edge = g.createLinearGradient(0,0,W,H);
  ['#ffefb3', metal, dark, '#ffe99b', metal].forEach((color,i) => edge.addColorStop(i/4,color));
  g.save();
  g.strokeStyle = '#271913';
  g.lineWidth = 10; g.strokeRect(5,5,W-10,H-10);
  g.strokeStyle = edge;
  g.lineWidth = 5; g.strokeRect(3,3,W-6,H-6);
  g.lineWidth = 1.5; g.strokeRect(10,10,W-20,H-20);
  const corner = new Path2D('M 4 4 H 54 L 44 14 H 27 L 14 27 V 44 L 4 54 Z');
  for (const [x,y] of [[0,0],[W,0],[W,H],[0,H]]) {
    g.save();
    g.translate(x,y);
    g.scale(x ? -1 : 1, y ? -1 : 1);
    g.fillStyle = '#612017';
    g.fill(corner);
    g.strokeStyle = '#ffe49b';
    g.lineWidth = 3;
    g.stroke(corner);
    g.fillStyle = '#ffe49b';
    g.fill(new Path2D('M 13 8 L 18 13 L 13 18 L 8 13 Z'));
    g.restore();
  }
  g.restore();
}

function init() {
  const canvas = document.createElement('canvas');
  R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  R.setSize(W, H, false);
  R.setPixelRatio(1);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.1;
  R.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  const es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: 0x8a7a66, side: THREE.BackSide })));
  const bright = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  bright.position.set(4, 5, 6);
  es.add(bright);
  scene.environment = pm.fromScene(es, 0.04).texture;
  scene.environmentIntensity = 0.6;
  // a studio for an awakened officer's metal to mirror (js/hanchar.js FINISH): warm light above, dark ground below,
  // a soft key panel before him and a cool strip behind. Polished metal shows what is round it, and in the flat
  // room above it would read as brown.
  const st = new THREE.Scene(), sg = new THREE.SphereGeometry(10, 32, 16), sp = sg.attributes.position, sc = [];
  const ground = new THREE.Color('#0c0907'), mid = new THREE.Color('#5c4a3a'), sky = new THREE.Color('#f2e2c4'), c = new THREE.Color();
  for (let i = 0; i < sp.count; i++) {
    const t = sp.getY(i) / 10;
    if (t < 0) c.copy(mid).lerp(ground, Math.min(1, -t * 2.2)); else c.copy(mid).lerp(sky, Math.pow(t, 0.7));
    sc.push(c.r, c.g, c.b);
  }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  st.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [w, h, x, y, z, r, g2, b] of [[6, 3, -4, 5, 6, 3.2, 3.0, 2.6], [1.4, 7, 5, 2, -5, 2.2, 2.6, 3.4], [8, 1, 0, -1.5, 7, 0.9, 0.8, 0.7]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.material.color.setRGB(r, g2, b);
    m.position.set(x, y, z);
    m.lookAt(0, 1.5, 0);
    st.add(m);
  }
  studio = pm.fromScene(st, 0.02).texture;
  cam = new THREE.PerspectiveCamera(26, W / H, 0.1, 50);
  key = new THREE.DirectionalLight(0xffe2c0, 2.2);
  key.position.set(-2, 2.5, 4);
  rim = new THREE.DirectionalLight(0xffffff, 6);
  rim.position.set(3, 2, -3);
  fill = new THREE.HemisphereLight(0x8899bb, 0x332211, 0.5);
  scene.add(key, rim, fill);
}

function inkBackground(g, fac, seed) {
  const rnd = mulberry32(seed);
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, shade(fac.color, -0.55));
  bg.addColorStop(1, shade(fac.color, -0.82));
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // ink wash blotches
  for (let i = 0; i < 18; i++) {
    const x = rnd() * W, y = rnd() * H, r = (30 + rnd() * 90) * K;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(shade(fac.color, -0.2 + rnd() * 0.3), 0.18 + rnd() * 0.12));
    gr.addColorStop(1, rgba(fac.color, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }
  // sun disc
  const sx = W * 0.62, sy = H * 0.32;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 95 * K);
  sg.addColorStop(0, rgba(fac.color2 || '#ffffff', 0.55));
  sg.addColorStop(0.6, rgba(fac.color2 || '#ffffff', 0.12));
  sg.addColorStop(1, rgba(fac.color2 || '#ffffff', 0));
  g.fillStyle = sg;
  g.fillRect(0, 0, W, H);
  // brush strokes
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 5; i++) {
    g.lineWidth = (6 + rnd() * 18) * K;
    g.beginPath();
    const y = H * (0.55 + rnd() * 0.45);
    g.moveTo(-20, y);
    g.bezierCurveTo(W * 0.3, y - 40 * K * rnd(), W * 0.7, y + 40 * K * rnd(), W + 20, y - 20 * K);
    g.stroke();
  }
}

// awakeOverride: paint him as he was before (false) or as he will be (true), whatever his level says
export function portrait(gen, facOverride, awakeOverride) {
  const fac = facOverride || facOf(gen);
  const awake = awakeOverride ?? genAwake(gen);
  const id = gen.id === 'xiahoudun' && gen.look?.eyepatch ? 'dun_patch' : gen.id;
  const useCast = (paintings.has(id) && cutouts.has(id)) || !likeness.has(id);
  const cell = useCast ? cutouts.get(id) : likeness.get(id);
  const k = (cell ? (useCast ? 'cut:' : 'ink:') : 'rig:') + id + '|' + fac.id + (awake ? '|awake' : '');
  if (cache.has(k)) return cache.get(k);
  if (cell) {
    const img = paintedPortrait(cell, awake, gen, fac, id);
    cache.set(k,img);
    return img;
  }
  if (!R) init();
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const g = out.getContext('2d');
  const seed = [...gen.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  inkBackground(g, fac, seed);
  // big brush glyph
  g.save();
  g.font = `${Math.round(200 * K)}px ${BRUSH}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = rgba('#000000', 0.28);
  g.fillText((gen.zh || gen.name)[0], W * 0.32, H * 0.42);
  g.restore();
  if (awake) {
    // an awakened officer sits before a rising light
    const ag = g.createRadialGradient(W * 0.5, H * 0.36, H * 0.04, W * 0.5, H * 0.4, H * 0.62);
    // (in the glow of his own metal: js/awakelook.js)
    const hx = metalOf(gen)[2], mc = { r: parseInt(hx.slice(1, 3), 16) / 255, g: parseInt(hx.slice(3, 5), 16) / 255, b: parseInt(hx.slice(5, 7), 16) / 255 }, rgb = (k) => `${Math.round(mc.r * 255 * k + 255 * (1 - k))},${Math.round(mc.g * 255 * k + 255 * (1 - k))},${Math.round(mc.b * 255 * k + 255 * (1 - k))}`;
    ag.addColorStop(0, `rgba(${rgb(0.55)},0.62)`);
    ag.addColorStop(0.45, `rgba(${rgb(0.9)},0.24)`);
    ag.addColorStop(1, `rgba(${rgb(0.9)},0)`);
    g.fillStyle = ag;
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(W * 0.5, H * 0.38);
    g.fillStyle = `rgba(${rgb(0.5)},0.13)`;
    for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-W * 0.035, -H); g.lineTo(W * 0.035, -H); g.closePath(); g.fill(); }
    g.restore();
  }
  // 3D bust
  const gm = buildGeneral(gen, fac, { mount: false, scale: 1, awake });
  // (his metal mirrors the studio for this picture only: some of these materials are shared, js/models.js mat(),
  // and they go back as they were once it is drawn)
  const lent = new Map();
  if (awake) gm.root.traverse((o) => { const m = o.isMesh && o.material; if (m && !lent.has(m) && (m.userData?.finish || m.metalness > 0.5)) { lent.set(m, [m.envMap, m.envMapIntensity]); m.envMap = studio; m.envMapIntensity = 1; } });
  animateGeneral(gm, { moving: 0, walk: 0, atk: -1, special: -1 }, 0.3);
  if (!gm.isRig && (gm.weaponKind === 'fan' || gm.weaponKind === 'sword' || gm.weaponKind === 'twin')) {
    gm.armR.sh.rotation.set(-1.1, 0, -0.3);
    gm.armR.fore.rotation.set(-0.9, 0, 0);
    gm.armR.hand.rotation.set(0.4, 0, 0);
  }
  gm.root.rotation.y = -0.45;
  if (gm.head) gm.head.rotation.y = 0.2;
  scene.add(gm.root);
  const top = gm.height + 0.1;
  let headY = 0.95 + 0.84 + 0.2;
  if (gm.isRig) {
    for (let i = 0; i < 3; i++) animateGeneral(gm, { moving: 0 }, 0.3 + i * 0.2);
    gm.root.updateMatrixWorld(true);
    const hv = new THREE.Vector3();
    gm.bones.head.getWorldPosition(hv);
    headY = hv.y + (gm.headCenter ?? 0.5) * gm.scale;
    // head and shoulders: the face is what the card is for
    // (an awakened officer is framed a little wider: the plumes, flags or wheel behind him are part of the picture)
    cam.position.set(-0.5, headY + (awake ? 0.1 : 0.07), awake ? 2.6 : 2.25);
    cam.lookAt(0.03, headY - (awake ? 0.02 : 0.07), 0);
  } else {
    cam.position.set(-0.42, headY + 0.06, 1.95);
    cam.lookAt(0.04, headY - 0.2, 0);
  }
  // (an awakened officer is lit from behind in his own glow)
  rim.color.set(awake ? metalOf(gen)[2] : fac.color2 || '#ffffff');
  rim.intensity = awake ? 8 : 6;
  scene.updateMatrixWorld(true);
  R.render(scene, cam);
  for (const [m, [e, i]] of lent) { m.envMap = e; m.envMapIntensity = i; }
  g.drawImage(R.domElement, 0, 0);
  if (awake) {
    // and his polished metal and his stones give off light: the bright parts of the picture, blurred, laid over it
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5;
    g.filter = `blur(${Math.round(6 * K)}px) brightness(0.55) contrast(3.2)`;
    g.drawImage(R.domElement, 0, 0);
    g.restore();
  }
  scene.remove(gm.root);
  if (!gm.isRig) gm.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  void top;
  // vignette & frame light
  const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, H * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  const bt = g.createLinearGradient(0, H * 0.7, 0, H);
  bt.addColorStop(0, 'rgba(0,0,0,0)');
  bt.addColorStop(1, 'rgba(0,0,0,0.6)');
  g.fillStyle = bt;
  g.fillRect(0, 0, W, H);
  if (awake) awakenedFrame(g, gen);
  const url = out.toDataURL('image/jpeg', 0.86);
  cache.set(k, url);
  return url;
}

export function clearPortraits() {
  cache.clear();
  busts.clear();
}

// A head-and-shoulders cut-out of the 3D model on a clear ground, BUST px square, as a canvas. A dialogue scene and
// the special-move band show it for an officer who has no painted bust (js/dialogue.js): one a later chapter brings
// in, or a custom scenario's. He looks to the viewer's right; the caller mirrors him to face the other way.
const BUST = 640;
const busts = new Map();
export function rigBust(gen, facOverride, awakeOverride) {
  const fac = facOverride || facOf(gen);
  const awake = awakeOverride ?? genAwake(gen);
  const k = gen.id + '|' + fac.id + (awake ? '|awake' : '');
  if (busts.has(k)) return busts.get(k);
  if (!R) init();
  const gm = buildGeneral(gen, fac, { mount: false, scale: 1, awake });
  const lent = new Map(); // (shared materials borrow the studio for this picture only, as in portrait())
  if (awake) gm.root.traverse((o) => { const m = o.isMesh && o.material; if (m && !lent.has(m) && (m.userData?.finish || m.metalness > 0.5)) { lent.set(m, [m.envMap, m.envMapIntensity]); m.envMap = studio; m.envMapIntensity = 1; } });
  animateGeneral(gm, { moving: 0, walk: 0, atk: -1, special: -1 }, 0.3);
  gm.root.rotation.y = 0.5;
  if (gm.head) gm.head.rotation.y = -0.22;
  scene.add(gm.root);
  let headY = 0.95 + 0.84 + 0.2;
  if (gm.isRig) {
    for (let i = 0; i < 3; i++) animateGeneral(gm, { moving: 0 }, 0.3 + i * 0.2);
    // (the weapon stays out of the picture: a spear shaft across the stage reads as a line through the other speaker)
    for (const slot of [gm.bones.handslotr, gm.bones.handslotl]) if (slot) slot.visible = false;
    gm.root.updateMatrixWorld(true);
    const hv = new THREE.Vector3();
    gm.bones.head.getWorldPosition(hv);
    headY = hv.y + (gm.headCenter ?? 0.5) * gm.scale;
  }
  // head to chest, the crown of the head a little under the top edge: the painted busts are framed the same way
  // (an awakened officer a little wider, for the plumes, flags or wheel behind him)
  const a0 = cam.aspect, d = awake ? 2.1 : 1.8;
  R.setSize(BUST, BUST, false);
  cam.aspect = 1;
  cam.updateProjectionMatrix();
  cam.position.set(0.36, headY + 0.02, d);
  cam.lookAt(0, headY - (awake ? 0.1 : 0.06), 0);
  // the paintings are lit low and warm from the front with a thin light behind; the cards' own lights are brighter
  const lit = [key.intensity, rim.intensity, fill.intensity, key.position.clone(), R.toneMappingExposure];
  key.position.set(2.2, 2.4, 3.6);
  key.intensity = 1.9;
  fill.intensity = 0.32;
  R.toneMappingExposure = 0.92;
  rim.color.set(awake ? metalOf(gen)[2] : '#ffd9a8');
  rim.intensity = awake ? 7 : 3.4;
  scene.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);
  const face = new THREE.Vector3(0, headY, 0).project(cam);
  R.render(scene, cam);
  for (const [m, [e, i]] of lent) { m.envMap = e; m.envMapIntensity = i; }
  const out = document.createElement('canvas');
  out.width = out.height = BUST;
  out.face = [(face.x + 1) / 2, (1 - face.y) / 2]; // (where his face is, for duskBust)
  const g = out.getContext('2d');
  g.drawImage(R.domElement, 0, 0);
  if (awake) {
    // his polished metal and stones give off light, as on his card
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.4;
    g.filter = 'blur(7px) brightness(0.55) contrast(3.2)';
    g.drawImage(R.domElement, 0, 0);
    g.restore();
  }
  // the chest falls into shadow at the foot of the picture, where the paintings fade into the speech panel
  const fade = g.createLinearGradient(0, BUST * 0.7, 0, BUST);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,0.9)');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = fade;
  g.fillRect(0, 0, BUST, BUST);
  g.globalCompositeOperation = 'source-over';
  scene.remove(gm.root);
  if (!gm.isRig) gm.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  [key.intensity, rim.intensity, fill.intensity] = lit;
  key.position.copy(lit[3]);
  R.toneMappingExposure = lit[4];
  R.setSize(W, H, false);
  cam.aspect = a0;
  cam.updateProjectionMatrix();
  busts.set(k, out);
  return out;
}

// The same cut-out as he stands at dusk, for the dialogue stage: the light is behind him, his face is turned from it
// and his armour keeps half its colour. Beside the painted busts a brightly lit model reads as a toy; a figure in
// shadow with light on his edges reads as a man the scene has not shown yet. Compositing only (no canvas filter is
// needed for the shading itself, so it is the same picture in every browser).
const dusks = new WeakMap();
function edgeLight(src, dx, dy, color, blur) {
  const n = src.width, cut = document.createElement('canvas'), lit = document.createElement('canvas');
  cut.width = cut.height = lit.width = lit.height = n;
  const c = cut.getContext('2d'), l = lit.getContext('2d');
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = 'destination-out'; // (what is left is the strip of him the shifted copy does not cover)
  c.drawImage(src, dx, dy);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, n, n);
  l.filter = `blur(${blur}px)`;
  l.drawImage(cut, 0, 0);
  l.filter = 'none';
  l.globalCompositeOperation = 'destination-in'; // (and the glow stays on him)
  l.drawImage(src, 0, 0);
  return lit;
}
export function duskBust(gen, facOverride, awakeOverride) {
  const src = rigBust(gen, facOverride, awakeOverride);
  if (dusks.has(src)) return dusks.get(src);
  const n = src.width, out = document.createElement('canvas');
  out.width = out.height = n;
  const g = out.getContext('2d'), INK = '12,9,8';
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const wash = g.createLinearGradient(0, 0, 0, n);
  wash.addColorStop(0, `rgba(${INK},0.42)`);
  wash.addColorStop(1, `rgba(${INK},0.66)`);
  g.fillStyle = wash;
  g.fillRect(0, 0, n, n);
  const [fx, fy] = src.face || [0.5, 0.4], shade = g.createRadialGradient(fx * n, fy * n, n * 0.04, fx * n, fy * n, n * 0.27);
  shade.addColorStop(0, `rgba(${INK},0.8)`);
  shade.addColorStop(0.6, `rgba(${INK},0.62)`);
  shade.addColorStop(1, `rgba(${INK},0)`);
  g.fillStyle = shade;
  g.fillRect(0, 0, n, n);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(edgeLight(src, n * 0.015, n * 0.008, '#ffe2b8', n * 0.005), 0, 0);
  g.globalAlpha = 0.5;
  g.drawImage(edgeLight(src, -n * 0.01, n * 0.005, '#8fa6cc', n * 0.005), 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  dusks.set(src, out);
  return out;
}

// Warm the cache in idle time so menus open instantly.
export function prewarm(gens) {
  const list = [...gens];
  const step = () => {
    const t0 = performance.now();
    while (list.length && performance.now() - t0 < 12) portrait(list.shift());
    if (list.length) (window.requestIdleCallback || setTimeout)(step, { timeout: 200 });
  };
  (window.requestIdleCallback || setTimeout)(step, { timeout: 200 });
}
