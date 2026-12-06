import * as THREE from 'three';
import { buildGeneral, animateGeneral } from './models.js';
import { FACTIONS } from './data.js';
import { BRUSH } from './textures.js';
import { shade, rgba, mulberry32 } from './util.js';

export const NEUTRAL = { id: 'none', name: 'Free', zh: '野', color: '#7d6b52', color2: '#e0cfa8' };
const W = 360, H = 450, K = W / 240; // K: sizes below were drawn for a 240-wide card
let R = null, scene, cam, key, rim, fill;
const cache = new Map();
let facOf = (g) => FACTIONS[g.faction] || NEUTRAL;
export function setPortraitFactionResolver(fn) { facOf = fn; }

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

export function portrait(gen, facOverride) {
  const fac = facOverride || facOf(gen);
  const k = gen.id + '|' + fac.id;
  if (cache.has(k)) return cache.get(k);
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
  // 3D bust
  const gm = buildGeneral(gen, fac, { mount: false, scale: 1 });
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
    cam.position.set(-0.5, headY + 0.07, 2.25);
    cam.lookAt(0.03, headY - 0.07, 0);
  } else {
    cam.position.set(-0.42, headY + 0.06, 1.95);
    cam.lookAt(0.04, headY - 0.2, 0);
  }
  rim.color.set(fac.color2 || '#ffffff');
  scene.updateMatrixWorld(true);
  R.render(scene, cam);
  g.drawImage(R.domElement, 0, 0);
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
  const url = out.toDataURL('image/jpeg', 0.86);
  cache.set(k, url);
  return url;
}

export function clearPortraits() {
  cache.clear();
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
