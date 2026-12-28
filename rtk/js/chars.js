// Skinned CC0 characters (KayKit Rig_Medium family + Quaternius horse).
// - CharRig: a fully animated officer (AnimationMixer) with faction recolour, Chinese props on the
//   head bone, iconic weapon in the hand socket, optionally riding an animated horse.
// - VatArmy: crowd renderer. Each troop type's clips are baked once into vertex-animation
//   textures (positions + normals per frame) and drawn as one InstancedMesh per army; each
//   instance picks its frame through an instanced attribute. Falls back to models.js ArmyMesh
//   when the library is not loaded.
import * as THREE from 'three';
import { officerArm, towerShield } from './officerarms.js';
import { bakeElephant, STRIDE } from './elephant.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { buildWeapon, mat, metal, cloth, box, cyl, sph, cone, dome, xf, tube } from './models.js';
import { shade, clamp } from './util.js';
import { buildHan, retargetClips, heroOptions, heavyFit, TROOP_KIT, factionColors, addRim, auraColor } from './hanchar.js';
import { awakeLook, METALS } from './awakelook.js';

const BASE = new URL('../assets/models/', import.meta.url).href;
const CHAR_FILES = {
  Ninja: 'kaykit/characters/Ninja.glb', Knight: 'kaykit/characters/Knight.glb', Barbarian: 'kaykit/characters/Barbarian.glb',
  Rogue: 'kaykit/characters/Rogue.glb', Rogue_Hooded: 'kaykit/characters/Rogue_Hooded.glb', Mage: 'kaykit/characters/Mage.glb',
  Ranger: 'kaykit/characters/Ranger.glb', Druid: 'kaykit/characters/Druid.glb', BlackKnight: 'kaykit/characters/BlackKnight.glb',
};
const ANIM_FILES = ['general', 'move', 'melee', 'ranged', 'sim'].map((n) => `kaykit/anims/${n}.glb`);
const WEAPON_FILES = ['spear_A', 'spear_B', 'halberd', 'sword_A', 'sword_B', 'shield_A', 'shield_B', 'shield_D', 'bow_A_withString'];
const HIDE = /Mask|HelmetVisor/;
const OFFICER_HIDE = /BearHat|Mage_Hat|Knight_Helmet$|Backpack|Headband|Quiver/;
const LEG = /^(hips|upperleg|lowerleg|foot|toes)/;

export const Lib = { ready: false, chars: {}, clips: {}, weapons: {}, horse: null, ninjaTex: null };

export async function loadLibrary(onProgress = () => {}) {
  const L = new GLTFLoader();
  const jobs = [];
  let done = 0;
  const total = Object.keys(CHAR_FILES).length + ANIM_FILES.length + WEAPON_FILES.length + 2;
  const tick = (x) => { done++; onProgress(done / total); return x; };
  for (const [k, f] of Object.entries(CHAR_FILES)) jobs.push(L.loadAsync(BASE + f).then(tick).then((g) => { Lib.chars[k] = g; }));
  for (const f of ANIM_FILES) jobs.push(L.loadAsync(BASE + f).then(tick).then((g) => { for (const c of g.animations) Lib.clips[c.name] = c; }));
  for (const w of WEAPON_FILES) jobs.push(L.loadAsync(`${BASE}kaykit/weapons/${w}.gltf`).then(tick).then((g) => { Lib.weapons[w] = g.scene; }));
  jobs.push(L.loadAsync(BASE + 'horse/horse.glb').then(tick).then((g) => { Lib.horse = g; }));
  jobs.push(new THREE.ImageLoader().loadAsync(BASE + 'kaykit/characters/ninja_texture_A.png').then(tick).then((img) => { Lib.ninjaImg = img; }));
  try {
    await Promise.all(jobs);
    for (const c of Object.values(Lib.clips)) c.tracks = c.tracks.filter((t) => !/\.scale$/.test(t.name));
    Lib.upper = {};
    Lib.lower = {};
    // Code-built Han characters on the same rig (js/hanchar.js); localStorage rtk.models=kaykit switches back.
    let pref = null;
    try { pref = localStorage.getItem('rtk.models'); } catch (e) { /* private mode */ }
    Lib.han = pref !== 'kaykit';
    if (Lib.han) {
      try { buildHan(Lib.chars.Ninja.scene, { detail: 'crowd' }); Lib.hclips = retargetClips(Lib.clips); }
      catch (e) { console.warn('Han models unavailable, using KayKit', e); Lib.han = false; }
    }
    Lib.ready = true;
  } catch (e) {
    console.warn('character library unavailable, using procedural models', e);
    Lib.ready = false;
  }
  return Lib.ready;
}

// The optional KayKit set uses a shared skin. Deform a private torso
// geometry in bind space so the next officer keeps their original shape.
function fitAlternateBody(mesh, fit) {
  if (!mesh.isSkinnedMesh || !/_(Body|Chest)$/.test(mesh.name)) return;
  const geometry=mesh.geometry=mesh.geometry.clone();
  const p=geometry.attributes.position;
  const {girth, power}=fit;
  for (let i=0;i<p.count;i++) {
    const y=p.getY(i), z=p.getZ(i);
    const k=Math.max(0,1-((y-.77)/.56)**2);
    const swell=(.135+.435*girth)*k;
    p.setX(i,p.getX(i)*(1+swell+.08*power));
    p.setZ(i,z*(1+swell)+swell*.18);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

const clipSet = (han) => (han ? Lib.hclips : Lib.clips);
// Give large officers room to bring a weapon across their chest. Rotate
// the upper arms in chest space, preserving wrist keys and bone lengths.
// Share the adjusted tracks by build. The crowd and original clips stay intact.
const roomyClips = new WeakMap();
function fitArms(clip, fit) {
  if (!fit || !clip || !clip.name.startsWith('Melee_')) return clip;
  let versions=roomyClips.get(clip);
  if (!versions) roomyClips.set(clip,versions=new Map());
  if (versions.has(fit)) return versions.get(fit);
  const ready=clip.name.startsWith('Melee_2H_Idle'), g=fit.girth;
  const lift=ready ? .09+.36*g : .17*g;
  const turn=ready ? .08*g : .52*g;
  const q=new THREE.Quaternion();
  const tracks=clip.tracks.map(track=>{
    if (track.name!=='upperarmr.quaternion' && track.name!=='upperarml.quaternion') return track;
    const side=track.name==='upperarmr.quaternion' ? -1 : 1;
    const offset=new THREE.Quaternion().setFromEuler(new THREE.Euler(-lift,side*turn,0,'YXZ'));
    const copy=track.clone(), a=copy.values;
    for (let i=0;i<a.length;i+=4) q.fromArray(a,i).premultiply(offset).toArray(a,i);
    return copy;
  });
  const adjusted=new THREE.AnimationClip(clip.name,clip.duration,tracks);
  versions.set(fit,adjusted);
  return adjusted;
}
function upperClip(name, han = false) {
  const key = (han ? 'h:' : '') + name;
  if (!Lib.upper[key]) {
    const c = clipSet(han)[name];
    Lib.upper[key] = c ? new THREE.AnimationClip(name + '_upper', c.duration, c.tracks.filter((t) => !LEG.test(t.name) && !/^root\./.test(t.name))) : null;
  }
  return Lib.upper[key];
}
function lowerClip(name, han = false) {
  const key = (han ? 'h:' : '') + name;
  if (!Lib.lower[key]) {
    const c = clipSet(han)[name];
    Lib.lower[key] = c ? new THREE.AnimationClip(name + '_lower', c.duration, c.tracks.filter((t) => LEG.test(t.name) || /^root\./.test(t.name))) : null;
  }
  return Lib.lower[key];
}
// Riders straddle the horse. The only seated clip in the library is a chair sit, whose thighs run level and
// together along the horse's spine. `rideClip` takes its lower-body tracks and re-aims each thigh down and out
// round the barrel and each shin down the flank (directions in the model's own frame: +x is the rider's
// left, +z forward), so officers and the crowd cavalry sit astride. Feet and hips keep the chair-sit values.
const RIDE_THIGH = new THREE.Vector3(0.52, -0.58, 0.62);
const RIDE_SHIN = new THREE.Vector3(0.14, -0.97, -0.2);
function rideClip(han = false) {
  const key = (han ? 'h:' : '') + 'Ride';
  if (Lib.lower[key] !== undefined) return Lib.lower[key];
  const sit = lowerClip('Sit_Chair_Idle', han);
  Lib.lower[key] = sit;
  if (!sit) return sit;
  try {
    const scene = han ? buildHan(Lib.chars.Ninja.scene, { detail: 'crowd' }).scene : SU.clone(Lib.chars.Ninja.scene);
    const mixer = new THREE.AnimationMixer(scene);
    mixer.clipAction(sit).play();
    mixer.setTime(0);
    scene.updateMatrixWorld(true);
    const bone = {};
    scene.traverse((o) => { if (o.isBone) bone[o.name] = o; });
    const solved = {};
    const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion();
    const aim = (from, to, want) => {
      from.getWorldPosition(a); to.getWorldPosition(b);
      const d = q.setFromUnitVectors(b.sub(a).normalize(), want);
      const wq = from.getWorldQuaternion(new THREE.Quaternion()).premultiply(d);
      from.parent.getWorldQuaternion(pq);
      from.quaternion.copy(pq.invert().multiply(wq));
      from.updateMatrixWorld(true);
      solved[from.name] = from.quaternion.clone();
    };
    for (const s of ['l', 'r']) {
      const k = s === 'l' ? 1 : -1;
      const up = bone['upperleg' + s], lo = bone['lowerleg' + s], ft = bone['foot' + s];
      if (!up || !lo || !ft) return sit;
      aim(up, lo, new THREE.Vector3(RIDE_THIGH.x * k, RIDE_THIGH.y, RIDE_THIGH.z).normalize());
      aim(lo, ft, new THREE.Vector3(RIDE_SHIN.x * k, RIDE_SHIN.y, RIDE_SHIN.z).normalize());
    }
    mixer.stopAllAction();
    const tracks = sit.tracks.map((t) => {
      const name = t.name.replace(/\.quaternion$/, '');
      if (!/\.quaternion$/.test(t.name) || !solved[name]) return t;
      const v = new Float32Array(t.values.length);
      for (let i = 0; i < t.times.length; i++) solved[name].toArray(v, i * 4);
      return new THREE.QuaternionKeyframeTrack(t.name, Array.from(t.times), Array.from(v));
    });
    Lib.lower[key] = new THREE.AnimationClip('Ride_lower', sit.duration, tracks);
  } catch (e) {
    console.warn('riding pose unavailable, using the chair sit', e);
  }
  return Lib.lower[key];
}
// Han bodies are about 1.72 units tall against KayKit's ~2; scale them up to keep battle framing.
const HAN_SCALE = 1.15;
const HAN_WEAPON = 0.8;
// Officers are drawn heroically larger than their soldiers.
const HAN_HERO = 1.12;

// ---------- faction recolouring of KayKit palette atlases ----------
const texCache = new Map();
function rgb2hsl(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  if (!s) return [l, l, l];
  const f = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)];
}
// Shift the saturated reds of an atlas to the faction hue (KayKit uses red as the accent colour).
export function recolor(img, hex, key) {
  const k = key + '|' + hex;
  if (texCache.has(k)) return texCache.get(k);
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const col = new THREE.Color(hex);
  const [th, ts, tl] = rgb2hsl(col.r, col.g, col.b);
  const a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const [h, s, l] = rgb2hsl(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255);
    if (s > 0.28 && (h < 0.05 || h > 0.93)) {
      const nl = Math.min(0.85, Math.max(0.08, l * (0.55 + tl * 0.9)));
      const [r, gg, b] = hsl2rgb(th, Math.min(1, ts * 0.6 + s * 0.4), nl);
      a[i] = r * 255; a[i + 1] = gg * 255; a[i + 2] = b * 255;
    }
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 4;
  texCache.set(k, t);
  return t;
}
function factionMaterial(srcMat, modelKey, fac, recolorOn = true) {
  const m = srcMat.clone();
  const img = modelKey === 'Ninja' ? Lib.ninjaImg : srcMat.map?.image;
  if (img && recolorOn && fac?.color) m.map = recolor(img, fac.color, modelKey);
  m.roughness = 0.62;
  m.metalness = 0.08;
  return m;
}

// ---------- officer model choice ----------
export function pickModel(gen) {
  const L = gen.look || {};
  if (L.body === 'female') return L.weapon === 'bow' ? 'Ranger' : 'Rogue';
  if (gen.id === 'lubu' || L.helm === 'pheasant') return 'BlackKnight';
  if (L.helm === 'scholar' || L.weapon === 'fan' || (L.weapon === 'staff' && gen.int >= 80)) return L.body === 'old' ? 'Druid' : 'Mage';
  if (L.helm === 'hood') return 'Rogue_Hooded';
  if (['large','big','heavy'].includes(L.body) && ['axe', 'club', 'mace', 'spear'].includes(L.weapon)) return 'Barbarian';
  if (['bandana', 'turban', 'tribal', 'topknot'].includes(L.helm)) return 'Ninja';
  return 'Knight';
}

// Head bounds in head-bone space, measured from the model's head mesh in bind pose.
const headCache = new Map();
function headInfo(modelKey) {
  if (headCache.has(modelKey)) return headCache.get(modelKey);
  const sc = Lib.chars[modelKey].scene;
  sc.updateMatrixWorld(true);
  let bone = null, mesh = null;
  sc.traverse((o) => { if (o.isBone && o.name === 'head') bone = o; if (o.isMesh && /_Head$/.test(o.name)) mesh = o; });
  let info = { cy: 0.5, cz: 0.02, rx: 0.5, ry: 0.5, rz: 0.48, top: 1.0, front: 0.5 };
  if (bone && mesh) {
    mesh.geometry.computeBoundingBox();
    const b = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).applyMatrix4(bone.matrixWorld.clone().invert());
    const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    info = { cy: c.y, cz: c.z, rx: sz.x / 2, ry: sz.y / 2, rz: sz.z / 2, top: b.max.y, front: b.max.z };
  }
  headCache.set(modelKey, info);
  return info;
}

// Chinese headgear, beards and details in head-bone space.
function addHeadProps(head, gen, fac, modelKey) {
  const L = gen.look || {};
  // The alternate female rigs already have styled hair. Leave it visible
  // even when an officer has inherited a helmet or pheasant plumes.
  if (L.body === 'female') return;
  const h = headInfo(modelKey);
  const trimM = metal(L.trim || '#c9a14a');
  const steel = mat('#8b8f96', { r: 0.35, m: 0.75 });
  const hairM = mat(L.hair || '#1b1512', { r: 0.6 });
  const plumeM = mat(L.plume || '#c8261d', { r: 0.7 });
  const clothM = cloth(L.cloth || shade(fac?.color || '#555555', -0.3));
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; head.add(o); return o; };
  const chinY = h.cy - h.ry * 0.62, faceZ = h.cz + h.rz * 0.82;
  const beard = L.beard || 'none';
  if (modelKey !== 'Barbarian') {
    if (beard === 'long') add(xf(new THREE.ConeGeometry(h.rx * 0.34, h.ry * 2.3, 8), [0, chinY - h.ry * 0.95, faceZ], [Math.PI + 0.22, 0, 0]), hairM);
    else if (beard === 'full') {
      add(sph(h.rx * 0.42, 10, 8, [0, chinY - h.ry * 0.08, faceZ - h.rz * 0.22], [0.3, 0, 0], [1.25, 0.75, 0.6]), hairM);
      add(cone(h.rx * 0.3, h.ry * 0.7, 8, [0, chinY - h.ry * 0.45, faceZ - h.rz * 0.15], [Math.PI + 0.3, 0, 0]), hairM);
    }
    else if (beard === 'goatee' || beard === 'short') add(cone(h.rx * 0.16, h.ry * 0.6, 6, [0, chinY - h.ry * 0.15, faceZ], [Math.PI + 0.35, 0, 0]), hairM);
  }
  if (gen.id === 'xiahoudun') add(box(h.rx * 0.36, h.ry * 0.26, 0.04, [h.rx * 0.36, h.cy - h.ry * 0.05, h.front + 0.01]), mat('#111111'));
  if (modelKey === 'BlackKnight' || L.helm === 'pheasant') {
    const fM = mat('#c23a22', { r: 0.6 });
    for (const s of [-1, 1]) add(tube([[s * 0.15, h.top + 0.05, 0.15], [s * 0.45, h.top + 0.75, 0.05], [s * 0.85, h.top + 1.45, -0.35], [s * 1.15, h.top + 1.8, -1.0], [s * 1.3, h.top + 1.55, -1.6]], 0.05, 24, 5), fM);
    return;
  }
  if (modelKey === 'Ninja' && ['bandana', 'turban', 'topknot', 'tribal'].includes(L.helm)) {
    if (L.helm === 'tribal') {
      for (let i = -3; i <= 3; i++) {
        const f = add(box(0.1, 0.8, 0.02), mat(i % 2 ? (L.plume || '#c8261d') : '#f0e6cf', { r: 0.7 }));
        f.position.set(Math.sin(i * 0.3) * h.rx * 0.7, h.top + 0.1, -Math.cos(i * 0.3) * 0.12 - 0.1);
        f.rotation.set(-0.2, 0, -i * 0.22);
      }
    }
    return;
  }
  const helm = L.helm || 'plume';
  const domeY = h.cy + h.ry * 0.12;
  const helmet = (metalM) => {
    add(dome(h.rx * 1.1, [0, domeY, h.cz - 0.02], [1, 0.95, 1.08]), metalM);
    add(cyl(h.rx * 1.12, h.rx * 1.16, 0.08, 18, [0, domeY + 0.02, h.cz - 0.02]), trimM);
    add(box(h.rx * 1.7, h.ry * 0.7, 0.06, [0, domeY - h.ry * 0.32, h.cz - h.rz * 1.02], [0.18, 0, 0]), metalM);
    for (const sx of [-1, 1]) add(box(0.06, h.ry * 0.6, h.rz * 0.9, [sx * h.rx * 1.08, domeY - h.ry * 0.3, h.cz - h.rz * 0.15], [0, 0, sx * 0.12]), metalM);
    add(cone(0.06, 0.32, 6, [0, domeY + h.ry * 1.08, h.cz]), trimM);
  };
  switch (helm) {
    case 'crown':
      add(sph(h.rx * 1.02, 12, 8, [0, h.cy + h.ry * 0.3, h.cz - 0.08], [0, 0, 0], [1, 0.8, 0.98]), hairM);
      add(cyl(h.rx * 0.5, h.rx * 0.5, h.ry * 0.36, 12, [0, h.top + h.ry * 0.05, h.cz]), trimM);
      add(box(h.rx * 1.9, 0.06, h.rz * 1.3, [0, h.top + h.ry * 0.26, h.cz + 0.05], [-0.08, 0, 0]), mat('#1d1a18', { r: 0.4 }));
      for (let i = -3; i <= 3; i++) add(sph(0.035, 5, 4, [i * h.rx * 0.22, h.top + h.ry * 0.12, h.cz + h.rz * 0.62]), mat('#e8d07a', { e: '#7a5a00', ei: 0.6 }));
      break;
    case 'cap':
      add(sph(h.rx * 1.06, 14, 9, [0, h.cy + h.ry * 0.22, h.cz - 0.04], [0, 0, 0], [1, 0.92, 1.04]), clothM);
      add(box(h.rx * 0.9, 0.06, 0.04, [0, h.cy + h.ry * 0.18, h.front - 0.02]), trimM);
      break;
    case 'scholar':
      add(sph(h.rx * 1.0, 12, 8, [0, h.cy + h.ry * 0.3, h.cz - 0.08], [0, 0, 0], [1, 0.8, 0.98]), hairM);
      add(box(h.rx * 1.15, h.ry * 0.75, h.rz * 1.1, [0, h.top + h.ry * 0.25, h.cz - 0.02]), mat('#1d1d22', { r: 0.6 }));
      for (const sx of [-1, 1]) add(box(0.05, h.ry * 0.9, h.rz * 0.4, [sx * h.rx * 0.62, h.top - h.ry * 0.1, h.cz - h.rz * 0.6], [0.25, 0, sx * 0.25]), mat('#1d1d22'));
      break;
    case 'horned':
      helmet(steel);
      for (const s of [-1, 1]) add(tube([[s * h.rx * 0.9, domeY + h.ry * 0.3, h.cz], [s * h.rx * 1.4, domeY + h.ry * 0.5, h.cz + 0.05], [s * h.rx * 1.55, domeY + h.ry * 1.1, h.cz - 0.05], [s * h.rx * 1.3, domeY + h.ry * 1.5, h.cz - 0.12]], 0.09, 10, 6), mat('#e8dcc0', { r: 0.4 }));
      break;
    case 'tiger':
      add(sph(h.rx * 1.12, 12, 8, [0, h.cy + h.ry * 0.2, h.cz - 0.03], [0, 0, 0], [1.05, 0.85, 1.1]), mat('#d98a2b', { r: 0.8 }));
      for (const s of [-1, 1]) add(cone(0.13, 0.26, 5, [s * h.rx * 0.6, h.top + 0.12, h.cz - 0.02]), mat('#d98a2b'));
      break;
    case 'none':
    case 'tiara':
      add(sph(h.rx * 1.02, 12, 8, [0, h.cy + h.ry * 0.3, h.cz - 0.08], [0, 0, 0], [1, 0.8, 0.98]), hairM);
      add(sph(h.rx * 0.32, 8, 6, [0, h.top + h.ry * 0.12, h.cz - h.rz * 0.25]), hairM);
      break;
    default: {
      // the classic Han general's helmet with crest and plume
      helmet(mat(shade(L.trim || '#b8954a', -0.25), { r: 0.35, m: 0.7 }));
      add(tube([[0, domeY + h.ry * 1.15, h.cz], [0, domeY + h.ry * 1.5, h.cz - 0.12], [0, domeY + h.ry * 1.55, h.cz - 0.45], [0, domeY + h.ry * 1.25, h.cz - 0.75]], 0.13, 10, 6), plumeM);
    }
  }
}

function weaponFor(kind, colors) {
  // KayKit meshes where they suit, procedural Chinese polearms otherwise.
  const kk = { sword: 'sword_A', spear: null, bow: 'bow_A_withString' }[kind];
  if (kk && Lib.weapons[kk]) {
    const weapon = Lib.weapons[kk].clone();
    if (kind === 'bow') weapon.rotation.set(0,-Math.PI/2,.4,'ZYX');
    return weapon;
  }
  const w = buildWeapon(kind, colors);
  return w;
}

// ---------- officer rig ----------
// An officer's saddle: a cloth in his colours draped over the horse's back and down its flanks, with a trimmed
// edge, and a leather seat with a pommel and cantle on top. Built round the point the rig keeps on the horse's
// spine (the back is 0.42 above it, the barrel 0.3 to each side, at the size u = 1).
let SADDLE_MAT = null;
const SADDLE_CLOTH_KEY = '#ff0000', SADDLE_TRIM_KEY = '#00ff00';
// Colour difference in CIE Lab (deltaE 1976), so "too close" means close to the eye, not in RGB.
function labOf(hex) {
  const c = new THREE.Color(hex);
  const lin = [c.r, c.g, c.b]; // THREE.Color keeps linear sRGB
  const X = (0.4124 * lin[0] + 0.3576 * lin[1] + 0.1805 * lin[2]) / 0.9505;
  const Y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const Z = (0.0193 * lin[0] + 0.1192 * lin[1] + 0.9505 * lin[2]) / 1.089;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export function deltaE(a, b) {
  const p = labOf(a), q = labOf(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
// The saddle cloth must read against the coat: a red cloth on a chestnut or bay horse disappears on a phone.
// Try the faction colour, then its second colour, then dark lacquer; the trim falls back to gold the same way.
// 40 rather than the usual ~25 for 'clearly different': a darker shade of the same red measures 30 and still
// read as one blob on the owner's phone (Lu Bu's dark red cloth on his red horse).
const SADDLE_MIN_DE = 40;
export function saddleColors(coat, fac) {
  const tries = [shade(fac?.color || '#555555', -0.1), fac?.color2 && shade(fac.color2, -0.15), '#1c1714'].filter(Boolean);
  let cloth = tries[tries.length - 1], best = -1;
  for (const t of tries) {
    const d = deltaE(t, coat);
    if (d >= SADDLE_MIN_DE) { cloth = t; break; }
    if (d > best) { best = d; cloth = t; }
  }
  const ok = (t) => deltaE(t, cloth) >= SADDLE_MIN_DE;
  const trim = [fac?.color2, '#d8b84a', '#ece4d2', '#1c1714'].find((t) => t && ok(t)) || '#d8b84a';
  return { cloth, trim };
}
function saddleGeo(u, clothCol, trimCol, crowd=false) {
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();
  // a sheet bent over the barrel: t runs across the back (radians from the top), z along it
  const sheet = (t0, t1, z0, z1, grow, color, nt = 12, nz = 4, bump = null) => {
    if (crowd) { nt=Math.max(1,Math.ceil(nt*.6)); nz=Math.max(1,Math.ceil(nz*.42)); }
    c.set(color);
    const base = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nt; i++) {
      const t = t0 + (t1 - t0) * (i / nt), z = z0 + (z1 - z0) * (j / nz);
      // the cloth stands a little off the flank lower down, the way a hanging edge does
      const flare = 1 + 0.06 * Math.pow(Math.abs(t) / 2, 2);
      const rx = (0.345 + grow) * flare, ry = 0.385 + grow;
      const lift = bump ? bump(t, z) : 0;
      pos.push(Math.sin(t) * rx * u, (0.07 + Math.cos(t) * ry + lift) * u, z * u);
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nt; i++) {
      const a = base + j * (nt + 1) + i, b = a + 1, d = a + nt + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  };
  const T = 1.95, Z0 = -0.46, Z1 = 0.5;
  sheet(-T, T, Z0, Z1, 0, clothCol, 16, 5);
  // trimmed border: along both hanging edges, and across the front and back
  sheet(-T - 0.02, -T + 0.16, Z0 - 0.01, Z1 + 0.01, 0.008, trimCol, 2, 5);
  sheet(T - 0.16, T + 0.02, Z0 - 0.01, Z1 + 0.01, 0.008, trimCol, 2, 5);
  sheet(-T, T, Z0 - 0.01, Z0 + 0.07, 0.008, trimCol, 16, 1);
  sheet(-T, T, Z1 - 0.07, Z1 + 0.01, 0.008, trimCol, 16, 1);
  // the seat: leather, rising to a pommel in front and a higher cantle behind
  const rise = (t, z) => { const k = Math.max(0, 1 - Math.abs(t) / 0.8); return k * (0.02 + 0.1 * Math.pow(Math.max(0, (z - 0.12) / 0.2), 2) + 0.13 * Math.pow(Math.max(0, (-0.06 - z) / 0.2), 2)); };
  sheet(-0.8, 0.8, -0.27, 0.33, 0.02, '#3a2a20', 10, 8, rise);
  // girth strap under the cloth edge
  sheet(-2.75, -T + 0.05, -0.03, 0.05, -0.012, '#2a2019', 4, 1);
  sheet(T - 0.05, 2.75, -0.03, 0.05, -0.012, '#2a2019', 4, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// An awakened officer's weapon is larger and burns with his colour (its materials become his own).
function glowWeapon(w, color, much = 0.32) {
  const seen = new Map();
  w.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    if (!seen.has(o.material)) {
      const m = o.material.clone();
      if (m.emissive) { m.emissive = new THREE.Color(color); m.emissiveIntensity = much * Math.min(1, Math.max(0.08, ((m.metalness ?? 0.5) - 0.45) / 0.45)); } // the metal glows, the shaft keeps its wood
      seen.set(o.material, m);
    }
    o.material = seen.get(o.material);
  });
}

// An awakened officer's god-weapon: its own ornament on the head of the weapon (js/awakelook.js `weapon`), in his
// metal and glowing: a dragon coiling up the shaft, flames round the head, rings of light, a long tassel, or the
// blade itself grown longer. Built round the weapon's own bounds, so it fits every kind.
function godWeapon(w, kind, look, metalC, glowC, accent) {
  w.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(w);
  if (bb.isEmpty()) return;
  bb.applyMatrix4(w.matrixWorld.clone().invert()); // (in the weapon's own frame: a model may come scaled or turned)
  const top = bb.max.y, bot = bb.min.y, h = top - bot, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  const long = h > 1.6;
  const shine = mat(metalC, { r: 0.25, m: 0.85, e: glowC, ei: 0.9 });
  const fire = mat(glowC, { r: 0.4, e: glowC, ei: 2.2 });
  const cord = mat(accent, { r: 0.7, e: accent, ei: 0.25 });
  const put = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = false; w.add(o); return o; };
  const head = long ? top - h * 0.22 : top - h * 0.3; // where the shaft meets the business end
  switch (look) {
    case 'coil': { // a dragon of metal winding up the shaft to the head
      const y0 = long ? head - h * 0.35 : bot + h * 0.15, y1 = head, turns = long ? 3 : 2.2, r = long ? 0.07 : 0.06;
      const pts = [];
      for (let i = 0; i <= 48; i++) { const t = i / 48, an = t * turns * Math.PI * 2; pts.push(new THREE.Vector3(cx + Math.cos(an) * r, y0 + (y1 - y0) * t, cz + Math.sin(an) * r)); }
      put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, long ? 0.022 : 0.016, 5), shine);
      put(new THREE.SphereGeometry(long ? 0.05 : 0.04, 8, 6).translate(pts[48].x, pts[48].y, pts[48].z), shine);
      break;
    }
    case 'flame': // tongues of flame standing round the head
      for (let i = 0; i < 7; i++) {
        const an = (i / 7) * Math.PI * 2, r = long ? 0.09 : 0.06, hh = (long ? 0.32 : 0.2) * (i % 2 ? 0.75 : 1);
        const g = new THREE.ConeGeometry(long ? 0.04 : 0.03, hh, 5);
        g.rotateZ(Math.cos(an) * 0.35); g.rotateX(-Math.sin(an) * 0.35);
        g.translate(cx + Math.cos(an) * r, head + hh * 0.4, cz + Math.sin(an) * r);
        put(g, fire);
      }
      break;
    case 'rings': // rings of light round the head
      for (let k = 0; k < 3; k++) {
        const g = new THREE.TorusGeometry((long ? 0.13 : 0.09) - k * 0.02, 0.012, 4, 20);
        g.rotateX(Math.PI / 2 + (k - 1) * 0.35);
        g.translate(cx, head + (k - 1) * (long ? 0.1 : 0.07), cz);
        put(g, fire);
      }
      break;
    case 'tassel': // a long tassel of cord in his colour, hanging from below the head, with a knot of metal
      put(new THREE.SphereGeometry(0.035, 8, 6).translate(cx, head - 0.02, cz + 0.03), shine);
      for (let i = 0; i < 5; i++) {
        const g = new THREE.CylinderGeometry(0.004, 0.016, long ? 0.42 : 0.28, 4);
        g.rotateX(0.25 + i * 0.05); g.rotateZ((i - 2) * 0.12);
        g.translate(cx + (i - 2) * 0.012, head - (long ? 0.24 : 0.17), cz + 0.08);
        put(g, cord);
      }
      break;
    case 'blade': // the blade grown longer, and shining
    default:
      w.scale.multiplyScalar(1.1);
      // Leave the bevel lit and the grip dark. A uniform glow hides all blade detail.
  }
}

export class CharRig {
  constructor(gen, fac, opts = {}) {
    this.isRig = true;
    const L = gen.look || {};
    this.gen = gen;
    const scale = (opts.scale ?? 1.18) * 0.82 * (L.body === 'large' ? 1.1 : L.body === 'female' ? 0.95 : 1);
    const han = Lib.han && !opts.model;
    this.han = han;
    this.fit = heavyFit(gen);
    const modelKey = han ? 'Han' : opts.model || pickModel(gen);
    this.modelKey = modelKey;
    let body, hanRes = null;
    if (han) {
      hanRes = buildHan(Lib.chars.Ninja.scene, heroOptions(gen, fac, !!opts.awake));
      body = hanRes.scene;
      // rim glow in the officer's aura colour (battle drives its strength; 0 elsewhere)
      this.rim = addRim(hanRes.mesh.material, auraColor(gen, fac), opts.aura ? 0.7 : 0);
      this.awake = !!opts.awake;
    } else body = SU.clone(Lib.chars[modelKey].scene);
    // Red on the alternate female atlases marks hair and eyebrows.
    const tint = L.body === 'female' ? L.hair || '#281b19' : L.armor || fac?.color;
    const recolorOn = modelKey !== 'BlackKnight';
    const mats = new Map();
    if (!han) body.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.frustumCulled = false;
      if (HIDE.test(o.name) || OFFICER_HIDE.test(o.name)) o.visible = false;
      if (this.fit && o.visible) fitAlternateBody(o,this.fit);
      if (modelKey === 'Ninja' && /Headband/.test(o.name) && ['bandana', 'turban'].includes(L.helm)) o.visible = true;
      if (!mats.has(o.material)) mats.set(o.material, factionMaterial(o.material, modelKey, { ...fac, color: tint }, recolorOn));
      o.material = mats.get(o.material);
    });
    this.body = body;
    this.bones = {};
    body.traverse((o) => { if (o.isBone) this.bones[o.name] = o; });
    if (this.bones.head && !han) addHeadProps(this.bones.head, gen, fac, modelKey);
    this.headCenter = han ? hanRes.headCenter : headInfo(modelKey).cy;
    // Animation family only. The visible implement is selected by officerArm.
    this.weaponKind = L.weapon || 'sword';
    const hand = this.bones.handslotr, handL = this.bones.handslotl;
    // awakened 覺醒: the weapon takes his metal, glows, and carries the ornament of his god-weapon
    const AW = opts.awake ? awakeLook(gen) : null, AM = AW ? METALS[AW.metal] || METALS.gold : null;
    const arm = () => {
      const w = officerArm(gen, AM) || weaponFor(this.weaponKind, { trim: AM ? AM[0] : L.trim, regalia: AM });
      w.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      if (!AW && opts.gear) glowWeapon(w, opts.gear, 0.5); // a famous weapon (js/gear.js) shines in its own colour
      // Signature weapons keep their silhouette. Use their metal inlay
      // and subdued light instead of covering the blade with generic spikes.
      if (AW) {
        glowWeapon(w, AM[2], w.userData.officerArm ? .7 : 1);
        if (!w.userData.officerArm) godWeapon(w, this.weaponKind, AW.weapon, AM[0], AM[2], auraColor(gen, fac));
      }
      // The bow clip's long axis lies along the wrist's local Z axis.
      if (w.name === 'bow') {
        w.rotation.set(Math.PI/2,0,.4-Math.PI/2,'ZXY');
        w.scale.set(1,1.27,1.36);
      }
      if (han) w.scale.multiplyScalar(HAN_WEAPON * (AW ? 1.12 : 1));
      return w;
    };
    const w = arm();
    this.armModel = w;
    // The blade rolls about its own shaft without moving the grip.
    this.poleGrip = han && ['glaive','halberd','spear','staff'].includes(this.weaponKind);
    if (this.poleGrip) w.rotation.y = .82;
    if (this.weaponKind === 'bow' && handL) handL.add(w); else if (hand) hand.add(w);
    if ((this.weaponKind === 'twin' || this.weaponKind === 'chakram') && handL) handL.add(arm());
    this.rider = new THREE.Group();
    this.rider.add(body);
    this.root = new THREE.Group();
    this.root.add(this.rider);
    this.mixer = new THREE.AnimationMixer(body);
    this.cur = {};
    this.mounted = !!(opts.mount !== false && L.mount && L.mount !== 'none');
    const k = (opts.scale ?? 1.18) / 1.18;
    if (this.mounted && L.mount === 'elephant') {
      this.beast = elephantMesh(fac, 1);
      this.stampede = elephantCharge;
      this.beastScale = 1.08 * k;
      this.beast.mesh.setMatrixAt(0, new THREE.Matrix4().makeScale(this.beastScale,this.beastScale,this.beastScale));
      this.root.add(this.beast.mesh);
      this.pace = 0;
      this.rider.position.y = 3.655*this.beastScale - .79*scale;
    } else if (this.mounted) {
      const h = SU.clone(Lib.horse.scene);
      const coat = new THREE.Color(L.horse || '#6b4423');
      h.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.frustumCulled = false;
        const m = o.material.clone();
        if (/^Main/.test(m.name)) m.color.copy(coat).multiplyScalar(m.name === 'Main_Dark' ? 0.72 : m.name === 'Main_Light' ? 1.2 : 1);
        if (m.name === 'Hair') m.color.copy(coat).multiplyScalar(0.35);
        o.material = m;
      });
      this.horseScale = (han ? 0.52 : 0.62) * k;
      h.scale.setScalar(this.horseScale);
      this.horse = h;
      this.root.add(h);
      this.hmixer = new THREE.AnimationMixer(h);
      this.hBones = {};
      h.traverse((o) => { if (o.isBone) this.hBones[o.name] = o; });
      this.hact = {};
      for (const n of ['Idle', 'Walk', 'Gallop', 'Death']) {
        const c = Lib.horse.animations.find((a) => a.name === n);
        if (c) this.hact[n] = this.hmixer.clipAction(c);
      }
      this.hcur = null;
      this.playHorse('Idle');
      // saddle cloth in faction colour, unless it would vanish against the coat
      const sc = saddleColors('#' + coat.getHexString(), fac);
      const sad = new THREE.Mesh(saddleGeo(this.horseScale / 0.529, sc.cloth, sc.trim), (SADDLE_MAT ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide })));
      sad.castShadow = true;
      this.saddle = sad;
      this.root.add(sad);
    }
    if (this.mounted) {
      this.lower = this.mixer.clipAction(rideClip(han));
      this.lower.play();
    }
    if (han) body.scale.setScalar(scale * HAN_SCALE * HAN_HERO); else body.scale.setScalar(scale);
    this.scale = scale;
    this.height = this.beast ? 3.655*this.beastScale + 1.18*scale : this.mounted ? 2.75 * this.horseScale + 1.25 * scale : 2.1 * scale;
    this.mount = this.mounted ? { kind: this.beast ? 'elephant' : 'horse' } : null;
    this.last = null;
    this.lastAtk = -1;
    this.play(this.idleClip());
  }

  idleClip() { return this.kitShield ? 'Idle_A' : ['glaive', 'halberd', 'spear', 'staff'].includes(this.weaponKind) ? 'Melee_2H_Idle' : this.weaponKind === 'bow' ? 'Ranged_Bow_Idle' : 'Idle_A'; }
  // Battle kit by officer class (see js/classes.js). An Ironclad carries a great tower shield on his left arm:
  // a steel board taller than his body, rimmed in the class colour with a gilt boss, so he reads at a glance
  // as the one who walks in front and takes the blows.
  addKit(cls, color) {
    const handL = this.bones.handslotl;
    if (cls !== 'armor' || !handL || ['bow', 'twin', 'chakram'].includes(this.weaponKind)) return;
    const g = towerShield(this.gen, color);
    if (this.beast) g.scale.setScalar(.78);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    handL.add(g);
    this.kitShield = g;
  }

  attackClip() {
    const k = this.weaponKind;
    if (k === 'spear') return 'Melee_2H_Attack_Stab';
    if (['glaive', 'halberd', 'staff', 'axe', 'club'].includes(k)) return 'Melee_2H_Attack_Slice';
    if (k === 'twin' || k === 'chakram') return 'Melee_Dualwield_Attack_Slice';
    if (k === 'bow') return 'Ranged_Bow_Release';
    if (k === 'fan') return 'Ranged_Magic_Shoot';
    return 'Melee_1H_Attack_Chop';
  }
  specialClip() { return this.weaponKind === 'fan' || this.weaponKind === 'staff' ? 'Ranged_Magic_Spellcasting' : 'Melee_2H_Attack_Spin'; }

  play(name, { once = false, fade = 0.15, dur = null, restart = false } = {}) {
    const source = this.mounted && !/^Death/.test(name) ? upperClip(name, this.han) : clipSet(this.han)[name];
    const clip = this.han ? fitArms(source,this.fit) : source;
    if (!clip) return;
    if (this.cur.name === name && !restart) return;
    let a = this.mixer.clipAction(clip);
    // the same clip again (one thrust after another): play it on a second copy and blend into it, since a restart
    // of the one action snaps from its last pose straight back to its first
    if (a === this.cur.action) {
      this._twin ||= new Map();
      let b = this._twin.get(clip);
      if (!b) { b = this.mixer.clipAction(clip.clone()); this._twin.set(clip, b); }
      a = b;
    }
    // a quick blow (a duel's rapid thrusts) would run a long clip at five times its speed, so the body snaps through
    // the strike in a frame or two: play at most twice as fast, from a little way into the wind-up,
    // and let the next move blend over the follow-through the window leaves out
    let ts = dur ? clip.duration / dur : 1, t0 = 0;
    if (dur && once && ts > 2) { t0 = 0.2 * (clip.duration - dur * 2); ts = 2; }
    a.reset();
    a.time = t0;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = once;
    a.timeScale = ts;
    a.enabled = true;
    if (this.cur.action && this.cur.action !== a) a.crossFadeFrom(this.cur.action, fade, false);
    a.play();
    if (this.mounted) {
      if (/^Death/.test(name)) this.lower.stop(); else if (!this.lower.isRunning()) this.lower.play();
    }
    this.cur = { name, action: a };
  }
  playHorse(name, ts = 1) {
    const a = this.hact[name];
    if (!a) return;
    a.timeScale = ts;
    if (this.hcur === a) return;
    a.reset();
    if (name === 'Death') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    if (this.hcur) a.crossFadeFrom(this.hcur, 0.25, false);
    a.play();
    this.hcur = a;
  }

  // st: {moving, walk, atk(0..1|-1), special(0..1|-1), dead, deadT, fallFwd, cheer, chant, hitT}
  // How far, about the vertical, the weapon in the right hand points off the line from that hand to (A.x, A.z):
  // positive means the body should turn further the way a positive twist turns it.
  bladePoints(h, tip) {
    const hand = this.bones.handslotr;
    if (!hand) return false;
    if (this._tipV === undefined) {
      // the blade end: the end of the weapon's long axis farther from the grip (found once)
      hand.updateWorldMatrix(true, true);
      const inv = hand.matrixWorld.clone().invert(), pts = [];
      hand.traverse((o) => { if (!o.isMesh || o === hand) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) pts.push([o, i, new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv)]); });
      let far = null;
      for (const x of pts) if (!far || x[2].length() > far[2].length()) far = x;
      if (!far || far[2].length() < 0.4) { this._tipV = null; return false; }
      const ax = far[2].clone().normalize();
      let lo = null, hi = null;
      for (const x of pts) { const d = x[2].dot(ax); if (!lo || d < lo[3]) lo = [...x, d]; if (!hi || d > hi[3]) hi = [...x, d]; }
      this._tipV = Math.abs(hi[3]) >= Math.abs(lo[3]) ? hi : lo;
      // which way a positive twist turns the weapon: try it on the chest
      this._twSign = null;
    }
    if (!this._tipV) return false;
    const [o, i] = this._tipV;
    o.updateWorldMatrix(true, false);
    tip.fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld);
    h.setFromMatrixPosition(hand.matrixWorld);
    return true;
  }

  aimError(A) {
    const h = _aimH, tip = _aimT, hand = this.bones.handslotr;
    if (!this.bladePoints(h, tip)) return 0;
    const [o, i] = this._tipV;
    let e = Math.atan2(A.x - h.x, A.z - h.z) - Math.atan2(tip.x - h.x, tip.z - h.z);
    e = Math.atan2(Math.sin(e), Math.cos(e));
    if (this._twSign == null) {
      // the twist turns about each bone's own axis: find, once, which way it turns the weapon in the world
      const c = this.bones.chest, q0 = c.quaternion.clone(), a0 = Math.atan2(tip.x - h.x, tip.z - h.z);
      c.quaternion.multiply(_twQ.setFromAxisAngle(_twAx, 0.3));
      hand.updateWorldMatrix(true, true);
      const t1 = _aimF.fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld), h1 = hand.getWorldPosition(new THREE.Vector3());
      const a1 = Math.atan2(t1.x - h1.x, t1.z - h1.z);
      c.quaternion.copy(q0);
      hand.updateWorldMatrix(true, true);
      const da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
      this._twSign = Math.abs(da) < 1e-4 ? 0 : Math.sign(da);
    }
    return e * (this._twSign || 1);
  }

  update(st, t) {
    const dt = this.last === null ? 0.016 : Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;
    if (st.gait) {
      // ground speed in the model's own units: how far the root moved since the last frame, smoothed
      const r = this.root, p = _gaitP.copy(r.position);
      if (this._gp && dt > 0) {
        const v = Math.hypot(p.x - this._gp.x, p.z - this._gp.z) / dt / (r.scale.x || 1);
        if (v < 30) this.spd = this.spd == null ? v : this.spd + (v - this.spd) * Math.min(1, dt * 10); // a jump (a new battle, a blink) is not a stride
      }
      (this._gp ||= new THREE.Vector3()).copy(p);
    }
    const m = st.moving || 0;
    if (st.dead) {
      this.play(st.fallFwd ? 'Death_B' : 'Death_A', { once: true, fade: 0.1 }); // Death_A falls backward, Death_B pitches forward
      if (this.hmixer) this.playHorse('Death');
    } else if ((st.special ?? -1) >= 0) {
      const name = clipSet(this.han)[st.artClip] ? st.artClip : this.specialClip();
      this.play(name, { once: true, dur: 1, fade: 0.09, restart: st.special < this.lastSpecial });
    } else if (st.act) {
      // a scripted move (duels): attack variants, blocks, hit reactions
      const fresh = st.act.key !== this.actKey;
      this.actKey = st.act.key;
      this.play(st.act.name, { once: true, dur: st.act.dur, restart: fresh, fade: 0.08 });
    } else if ((st.atk ?? -1) >= 0) {
      const fresh = this.lastAtk < 0 || st.atk < this.lastAtk;
      this.play(this.attackClip(), { once: true, dur: 0.62, restart: fresh, fade: 0.08 });
    } else if (st.cheer) {
      this.play('Cheering');
    } else if (st.chant && m < 0.15) {
      // a Strategist standing behind the line, chanting his spell
      this.play('Ranged_Magic_Spellcasting');
    } else if (!this.mounted && m > 0.08) {
      const run = m > 0.55 && !st.back;
      this.play(run ? 'Running_A' : 'Walking_A');
      // the stride keeps pace with the ground (st.gait: the body's speed is read from how far the rig moved), so the
      // planted foot stays put instead of skating; stepping back plays the walk in reverse
      let ts = 1;
      if (st.gait && this.spd != null) ts = clamp(this.spd / ((run ? GAIT.run : GAIT.walk) * this.mixer.getRoot().scale.x), 0.55, 1.6);
      this.cur.action.timeScale = st.back ? -1.1 * ts : ts;
    } else {
      this.play(this.idleClip());
    }
    this.lastSpecial = st.special ?? -1;
    this.lastAtk = st.atk ?? -1;
    if (this.hmixer && !st.dead) {
      const gal = m > 0.5 && !st.back, step = !gal && m > 0.06;
      let ts = st.back ? -1 : gal ? 0.8 + m * 0.4 : 1;
      // with st.gait the hooves keep pace with the ground too (a charge runs the gallop near twice its own speed)
      if (st.gait && this.spd != null && (gal || step)) ts = (st.back ? -1 : 1) * clamp(this.spd / ((gal ? GAIT.gallop : GAIT.hwalk) * this.horseScale), gal ? 0.7 : 0.6, gal ? 2.2 : 1.6);
      this.playHorse(gal ? 'Gallop' : step ? 'Walk' : 'Idle', ts);
    }
    // the turn below is laid on top of the clip's pose each frame: take last frame's off first, since a bone that
    // no clip keys keeps whatever it was given and would spin round a little more every frame
    if (this._twB) { for (const [b, q] of this._twB) b.quaternion.copy(q); this._twB = null; }
    this.mixer.update(dt);
    if (!this.han && this.fit) {
      // The alternate animations provide constant shoulder offsets.
      const width=.265+.17*this.fit.girth;
      this.bones.upperarml.position.x=width;
      this.bones.upperarmr.position.x=-width;
    }
    // A single extra joint for long locks and silk ties. The roots remain
    // pinned to the head, with increasing follow-through towards the ends.
    const tail = this.bones.hairTie;
    if (tail) {
      const stride = st.dead ? 0 : clamp(m, 0, 1), phase = this.mixer.time;
      const lift = stride * (.25 + .065 * Math.sin(phase * (this.mounted ? 10 : 13)));
      const sway = (.035 + .08 * stride) * Math.sin(phase * 3.5) - .08 * clamp(st.twist || 0,-1,1);
      const ease = 1 - Math.exp(-dt * 9);
      tail.rotation.x += (lift - tail.rotation.x) * ease;
      tail.rotation.z += ((st.dead ? 0 : sway) - tail.rotation.z) * ease;
    }
    // a turn of the upper body (duels: a rider follows the foe past him and thrusts back over his shoulder),
    // spread over spine and chest on top of whatever the clip poses; st.twist is the angle in radians
    // A rider turning hard (st.turn 0..1, the returning-horse spear) also swivels his hips on the saddle and leans out
    // toward the foe, so the chest can come all the way round; st.look turns the head the rest of the way.
    // st.aim ({ x, z, k }): the point the weapon should find. The bones hold the clip's pose here, before any turn:
    // how far the weapon points off that point is the turn that brings it on (each clip holds the weapon its own
    // way, so no fixed turn fits them all); st.aim.k blends it with the turn the duel asked for
    const A = st.aim;
    let tw = st.twist || 0;
    if (A && A.k > 0.01 && tw && this.bones.handslotr) {
      if (this.rider) this.rider.rotation.set(0, 0, 0); // measured on the clip's pose alone (the seat's turn is laid on below)
      let need = this.aimError(A);
      need += 2 * Math.PI * Math.round((tw - need) / (2 * Math.PI)); // the branch nearest the turn he is making
      need = Math.max(-3.1, Math.min(3.1, need));
      this._aimTw = this._aimTw == null ? need : this._aimTw + (need - this._aimTw) * Math.min(1, dt * 14);
      tw += (this._aimTw - tw) * A.k;
    } else this._aimTw = null;
    const tk = st.turn || 0, lk = st.look || 0;
    const H = st.hit && !st.dead && st.hit.k > 0 ? st.hit : null;
    if ((tw || lk || H) && this.bones.spine && this.bones.chest) this._twB = [this.bones.spine, this.bones.chest, this.bones.head].filter(Boolean).map((b) => [b, b.quaternion.clone()]);
    if (tw && this.bones.spine && this.bones.chest) {
      const seat = this.mounted ? Math.max(-0.6, Math.min(0.6, tw * (0.12 + 0.16 * tk))) : 0, body = tw - seat;
      this.bones.spine.quaternion.multiply(_twQ.setFromAxisAngle(_twAx, body * 0.45));
      this.bones.chest.quaternion.multiply(_twQ.setFromAxisAngle(_twAx, body * 0.55));
      if (this.rider) {
        this.rider.rotation.y = seat;
        this.rider.rotation.z = -Math.sign(tw) * 0.24 * tk * Math.min(1, Math.abs(tw) / 1.5);
      }
    } else if (this.rider && (this.rider.rotation.y || this.rider.rotation.z)) this.rider.rotation.set(0, 0, 0);
    if (lk && this.bones.head) this.bones.head.quaternion.multiply(_twQ.setFromAxisAngle(_twAx, lk));
    if (H && this.bones.spine && this.bones.chest) {
      // struck by an officer or a special (st.hit: k 0..1, t 1 to 0 over a quarter second, x and z where the blow came
      // from): the upper body snaps back from the blow and eases up again; the axis is turned into each bone's own frame
      const u = 1 - H.t, shape = u < 0.15 ? u / 0.15 : (1 - (u - 0.15) / 0.85) ** 2;
      const r = this.root.position, dx = r.x - H.x, dz = r.z - H.z, dl = Math.hypot(dx, dz);
      const ry = this.root.rotation.y, ax = dl > 0.01 ? dx / dl : -Math.sin(ry), az = dl > 0.01 ? dz / dl : -Math.cos(ry);
      _hitAx.set(az, 0, -ax); // up x away: tilting about it leans the top of him away from the blow
      const ang = 0.32 * H.k * shape;
      for (const [b, f] of [[this.bones.spine, 0.55], [this.bones.chest, 0.45]]) {
        b.updateWorldMatrix(true, false);
        b.getWorldQuaternion(_hitQ).invert();
        b.quaternion.multiply(_twQ.setFromAxisAngle(_hitAxL.copy(_hitAx).applyQuaternion(_hitQ), ang * f));
      }
    }
    // Stabilise the shield against wrist roll. Follow the hand through
    // strikes and let the shield fall with the arm when the officer falls.
    if (this.kitShield && !st.dead) {
      const shield = this.kitShield;
      this.bones.handslotl.getWorldQuaternion(_gripQ).invert();
      this.rider.getWorldQuaternion(_swingQ);
      shield.quaternion.copy(_gripQ).multiply(_swingQ).multiply(_guard);
    }
    // The original clip has a wider chest. Fit the shaft through both
    // palms in the ready pose and ease back to the authored attack arc.
    const w = this.armModel;
    if (this.poleGrip) {
      _gripQ.setFromAxisAngle(_twAx,.82);
      if (this.kitShield && this.cur.name === 'Idle_A') {
        // Keep the spear on the weapon side, clear of the raised shield.
        this.bones.handslotr.getWorldQuaternion(_swingQ).invert();
        _support.set(-.29,.43,.86).normalize().applyQuaternion(this.rider.getWorldQuaternion(_hitQ)).applyQuaternion(_swingQ);
        _gripQ.premultiply(_swingQ.setFromUnitVectors(_twAx,_support));
      } else if (this.cur.name === 'Melee_2H_Idle' && !this.kitShield) {
        const left = this.bones.handslotl.getWorldPosition(_support);
        this.bones.handslotr.worldToLocal(left);
        if (left.y > .25 && left.lengthSq() < 1.42) {
          _gripQ.premultiply(_swingQ.setFromUnitVectors(_twAx,left.normalize()));
        }
      }
      w.quaternion.slerp(_gripQ,1-Math.exp(-dt*26));
    } else if (this.han && this.weaponKind === 'fan') {
      // Present the command implement in front of the sleeve at rest.
      // During a cast the original pointing axis stays aligned to the foe.
      const rest = this.cur.name === 'Idle_A', bow = w.name === 'crossbow';
      _gripQ.setFromAxisAngle(_forward,rest ? (bow ? .39 : 1.18) : 0);
      _gripQ.multiply(_swingQ.setFromAxisAngle(_twAx,bow ? 1.42 : 1.16));
      w.quaternion.slerp(_gripQ,1-Math.exp(-dt*18));
    }
    if (this.beast) {
      const speed = st.gait ? this.spd ?? 0 : m*4.6;
      this.pace += (st.back ? -1 : 1)*dt*speed / (STRIDE*this.beastScale);
      const atk = st.special >= 0 ? st.special : st.atk;
      const track = this.beast, bk = bakeElephant();
      elephantPose(track, st, atk, this.pace, t, 0, 0, m > .06 || speed > .48);
      track.aVat.needsUpdate = true;
      saddlePoint(bk, track.aVat, 0, this.rider.position).multiplyScalar(this.beastScale);
      this.rider.position.y -= .79*this.scale;
      if (st.dead) {
        const drop = Math.min(1,(st.deadT || 0)*1.36);
        this.rider.position.x += 1.38*drop;
        this.rider.position.y *= 1-drop;
      }
    }
    if (this.hmixer) {
      this.hmixer.update(dt);
      // keep the rider in the saddle as the horse's back moves
      this.horse.updateMatrixWorld(true);
      const sp = this.hBones.Torso2 || this.hBones.Torso;
      const v = sp.getWorldPosition(_gaitP);
      this.root.worldToLocal(v);
      const dropT = st.dead ? Math.min(1, (st.deadT || 0) * 2) : 0;
      this.rider.position.set(v.x, (v.y + 0.12 - (this.han ? 0.42 : 0.48) * this.scale) * (1 - dropT), v.z + (this.han ? 0.12 : 0.4) * this.scale);
      this.saddle.position.set(v.x, v.y - 0.02, v.z);
      this.saddle.visible = !st.dead || dropT < 1;
    }
    if (st.dead && !this.mounted) this.root.position.y = -Math.max(0, (st.deadT || 0) - 5) * 0.3;
  }
}

const _guard = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.08,.64,-.04));
const _gripQ = new THREE.Quaternion(), _swingQ = new THREE.Quaternion();
const _support = new THREE.Vector3(), _forward = new THREE.Vector3(0,0,1);
const _aimT = new THREE.Vector3(), _aimH = new THREE.Vector3(), _aimF = new THREE.Vector3();
// how fast the ground passes under a planted foot in the walk and the run at the clip's own speed, per unit of the
// body's (or the horse's) scale, measured from the foot bones and the horse's hoof targets at contact
const GAIT = { walk: 1.22, run: 4.02, hwalk: 2.55, gallop: 9.45 };
const _gaitP = new THREE.Vector3();
const _twQ = new THREE.Quaternion(), _twAx = new THREE.Vector3(0, 1, 0);
const _hitAx = new THREE.Vector3(), _hitAxL = new THREE.Vector3(), _hitQ = new THREE.Quaternion();

// ======================= crowd: vertex animation textures =======================
const TROOP_SPEC = {
  spear: { model: 'Ninja', right: 'spear_B', clips: { idle: 'Melee_2H_Idle', walk: 'Walking_A', run: 'Running_A', attack: 'Melee_2H_Attack_Stab', hit: 'Hit_A', death: 'Death_A', cheer: 'Cheering' } },
  sword: { model: 'Ninja', right: 'sword_A', left: 'shield_A', clips: { idle: 'Idle_A', walk: 'Walking_A', run: 'Running_A', attack: 'Melee_1H_Attack_Chop', hit: 'Hit_A', death: 'Death_A', cheer: 'Cheering', ready: 'Melee_Blocking' } },
  archer: { model: 'Ninja', left: 'bow_A_withString', clips: { idle: 'Ranged_Bow_Aiming_Idle', walk: 'Walking_A', run: 'Running_A', attack: 'Ranged_Bow_Release', hit: 'Hit_A', death: 'Death_B', cheer: 'Cheering' } },
  shield: { model: 'Knight', right: 'spear_B', left: 'shield_D', clips: { idle: 'Melee_Blocking', walk: 'Walking_A', run: 'Running_A', attack: 'Melee_1H_Attack_Stab', hit: 'Melee_Block_Hit', death: 'Death_A', cheer: 'Cheering' } },
  taoist: { model: 'Mage', clips: { idle: 'Melee_2H_Idle', walk: 'Walking_A', run: 'Running_A', attack: 'Ranged_Magic_Shoot', hit: 'Hit_A', death: 'Death_B', cheer: 'Ranged_Magic_Raise' } },
  beast: { model: 'Barbarian', right: 'spear_A', mounted: true, clips: { idle: 'Melee_2H_Idle', attack: 'Melee_2H_Attack_Stab', hit: 'Hit_A', death: 'Death_A', cheer: 'Cheering' } },
  cavalry: { model: 'Ninja', right: 'spear_A', mounted: true, clips: { idle: 'Melee_2H_Idle', attack: 'Melee_2H_Attack_Stab', hit: 'Hit_A', death: 'Death_A', cheer: 'Cheering' } },
};
const FRAMES = { idle: 14, walk: 16, run: 12, attack: 16, hit: 8, death: 20, cheer: 14, ready: 14 };
const ONCE = new Set(['attack', 'hit', 'death']);
export const VAT_TYPES = new Set(Object.keys(TROOP_SPEC));
const bakeCache = new Map();

function collectSkinned(root) {
  const list = [];
  root.traverse((o) => { if (o.isSkinnedMesh && o.visible) list.push(o); });
  return list;
}

// Bake `clipsBySlot` ({slot: {upper, lower} | clipName}) of a skinned scene into VAT textures.
// A second, shorter index list for ranks seen at a distance. Vertices still address the
// original animation textures by gl_VertexID. Keep joints and materials separate, and
// retain the full outline of slender equipment that would vanish in a coarse grid.
function distantBody(P, colors, bones, weights, idx, end, horse) {
  const density = horse ? 4.2 : 10;
  const cells = new Map(), remap = new Uint32Array(P.length / 3), kept = [];
  for (let v = 0; v < remap.length; v++) {
    const j = v * 3, k = v * 4;
    let joint = k;
    for (let i = 1; i < 4; i++) if (weights[k+i] > weights[joint]) joint = k+i;
    const cell = [Math.round(P[j]*density), Math.round(P[j+1]*density), Math.round(P[j+2]*density),
      bones[joint], colors[j], colors[j+1], colors[j+2]].join('/');
    if (!cells.has(cell)) cells.set(cell,v);
    remap[v] = cells.get(cell);
  }
  for (let j = 0; j < end; j += 3) {
    const a = remap[idx[j]], b = remap[idx[j+1]], c = remap[idx[j+2]];
    if (a !== b && a !== c && c !== b) kept.push(a,b,c);
  }
  if (!horse) for (let j = end; j < idx.length; j++) kept.push(idx[j]);
  return kept;
}

function bake(scene, attachments, slots, colorFn, crowd = false, seatBone = null) {
  scene.updateMatrixWorld(true);
  const meshes = collectSkinned(scene);
  const skel = meshes[0].skeleton;
  const bones = skel.bones;
  const boneIdx = new Map(bones.map((b, i) => [b, i]));
  const P = [], N = [], UV = [], SI = [], SW = [], IDX = [], COL = [], FM = [];
  let V = 0;
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  for (const m of meshes) {
    const g = m.geometry;
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const nm = new THREE.Matrix3().getNormalMatrix(m.bindMatrix);
    const remap = m.skeleton === skel ? null : m.skeleton.bones.map((b) => bones.findIndex((x) => x.name === b.name));
    const c = colorFn ? colorFn(m) : null;
    const gc = g.attributes.color, gf = g.attributes.fmask;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.bindMatrix);
      n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z);
      UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      for (let k = 0; k < 4; k++) {
        const bi = si.getComponent(i, k);
        SI.push(remap ? Math.max(0, remap[bi]) : bi);
        SW.push(sw.getComponent(i, k));
      }
      if (gc) COL.push(gc.getX(i), gc.getY(i), gc.getZ(i)); else if (c) COL.push(c.r, c.g, c.b); else COL.push(1, 1, 1);
      FM.push(gf ? gf.getX(i) : -1);
    }
    const ix = g.index;
    if (ix) for (let i = 0; i < ix.count; i++) IDX.push(ix.getX(i) + V);
    else for (let i = 0; i < pos.count; i++) IDX.push(i + V);
    V += pos.count;
  }
  // rigid attachments become vertices skinned 100% to their bone
  const iSplit = IDX.length; // indices from here on belong to attachments (the crowd saddle draws them apart)
  const bow = [];
  for (const at of attachments) {
    const bone = bones.find((b) => b.name === at.bone);
    if (!bone) continue;
    const bi = boneIdx.get(bone);
    const bindWorld = skel.boneInverses[bi].clone().invert();
    at.object.updateMatrixWorld(true);
    at.object.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry;
      const M = new THREE.Matrix4().multiplyMatrices(bindWorld, new THREE.Matrix4().multiplyMatrices(at.local || new THREE.Matrix4(), o.matrixWorld));
      const NM = new THREE.Matrix3().getNormalMatrix(M);
      const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
      const mc = at.matColor ? o.material.color : null;
      const vc = at.vertexColors ? g.attributes.color : null;
      if (o.userData.bowPart) bow.push({start:V, pos, M, arrow:o.userData.bowPart==='arrow'});
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(M);
        n.fromBufferAttribute(nor, i).applyMatrix3(NM).normalize();
        P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z);
        UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        SI.push(bi, 0, 0, 0); SW.push(1, 0, 0, 0);
        if (vc) COL.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else if (mc) COL.push(mc.r, mc.g, mc.b); else COL.push(1, 1, 1);
        FM.push(at.fmask ?? -1);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) IDX.push(g.index.getX(i) + V);
      else for (let i = 0; i < pos.count; i++) IDX.push(i + V);
      V += pos.count;
    });
  }
  // sample clips
  const mixer = new THREE.AnimationMixer(scene);
  const table = {};
  let totalFrames = 0;
  for (const [slot] of Object.entries(slots)) { table[slot] = { row: totalFrames, frames: FRAMES[slot], loop: !ONCE.has(slot) }; totalFrames += FRAMES[slot]; }
  const W = 2048;
  const seats = seatBone ? new Float32Array(totalFrames * 3) : null;
  const texels = V * totalFrames;
  const H = Math.ceil(texels / W);
  const posData = new Uint16Array(W * H * 4);
  const norData = new Uint16Array(W * H * 4);
  const toH = THREE.DataUtils.toHalfFloat;
  const BM = bones.map(() => new THREE.Matrix4());
  const BN = bones.map(() => new THREE.Matrix3());
  const tmp = new THREE.Vector3(), acc = new THREE.Vector3(), accN = new THREE.Vector3();
  for (const [slot, def] of Object.entries(slots)) {
    mixer.stopAllAction();
    const actions = (Array.isArray(def) ? def : [def]).map((c) => mixer.clipAction(c));
    actions.forEach((a) => { a.reset(); a.play(); });
    // The longer, looping chair pose must not restart the rider's thrust twice.
    const dur = actions[0].getClip().duration;
    table[slot].dur = dur;
    const T = table[slot];
    T.dur = dur;
    for (let f = 0; f < T.frames; f++) {
      const time = T.loop ? (f / T.frames) * dur : (f / (T.frames - 1)) * dur * 0.999;
      mixer.setTime(time);
      scene.updateMatrixWorld(true);
      if (seats) tmp.setFromMatrixPosition(seatBone.matrixWorld).toArray(seats, (T.row + f)*3);
      for (let b = 0; b < bones.length; b++) {
        BM[b].multiplyMatrices(bones[b].matrixWorld, skel.boneInverses[b]);
        BN[b].getNormalMatrix(BM[b]);
      }
      // Animate the drawn arrow offline. The projectile takes its place
      // as the release starts. Both the shaft and the slack disappear.
      const drawn = slot === 'idle' || (slot === 'attack' && !f);
      for (const part of bow) {
        for (let j=0; j<part.pos.count; j++) {
          tmp.fromBufferAttribute(part.pos,j);
          if (part.arrow) {
            if (drawn) tmp.z -= .625;
            else tmp.set(0,0,0);
          } else if (drawn && Math.abs(tmp.y)<.001) tmp.z = -.625;
          tmp.applyMatrix4(part.M).toArray(P,(part.start+j)*3);
        }
      }
      const rowBase = (T.row + f) * V;
      for (let i = 0; i < V; i++) {
        acc.set(0, 0, 0); accN.set(0, 0, 0);
        for (let k = 0; k < 4; k++) {
          const w = SW[i * 4 + k];
          if (w <= 0) continue;
          const bi = SI[i * 4 + k];
          tmp.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(BM[bi]);
          acc.addScaledVector(tmp, w);
          tmp.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).applyMatrix3(BN[bi]);
          accN.addScaledVector(tmp, w);
        }
        accN.normalize();
        const o = (rowBase + i) * 4;
        posData[o] = toH(acc.x); posData[o + 1] = toH(acc.y); posData[o + 2] = toH(acc.z); posData[o + 3] = toH(1);
        norData[o] = toH(accN.x); norData[o + 1] = toH(accN.y); norData[o + 2] = toH(accN.z); norData[o + 3] = 0;
      }
    }
  }
  mixer.stopAllAction();
  const mk = (data) => {
    const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(COL, 3));
  geo.setAttribute('fmask', new THREE.Float32BufferAttribute(FM, 1));
  geo.setIndex(IDX);
  const distant = crowd || seatBone ? distantBody(P, COL, SI, SW, IDX, iSplit, !!seatBone) : null;
  return { geo, V, W, posTex: mk(posData), norTex: mk(norData), table, iSplit, distant, seats };
}

// Shield for the Han crowd: a lacquered faction-coloured board with a boss.
function hanShield(big) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(xf(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12), [0, 0, 0], [Math.PI / 2, 0, 0], big ? [0.85, 1, 1.45] : [0.8, 1, 0.8]), mat('#ffffff'));
  face.userData.fmask = 0.9;
  const rim = new THREE.Mesh(xf(new THREE.TorusGeometry(0.3, 0.023, 4, 12), [0, 0, 0.0], [0, 0, 0], big ? [0.85, 1.45, 1] : [0.8, 0.8, 1]), mat(big?'#d6a456':'#744721'));
  const boss = new THREE.Mesh(xf(new THREE.SphereGeometry(0.079, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0, 0.02], [Math.PI / 2, 0, 0]), mat('#c9a14a'));
  // Brass studs and a raised spine distinguish heavy shields in silhouette.
  g.add(face, rim, boss);
  const gilt = mat('#edbb61');
  if (big) g.add(new THREE.Mesh(box(.036,.84,.024,[0,0,.024]), gilt));
  for (const side of [-1,1]) g.add(new THREE.Mesh(box(.066,.066,.021,[side*.154,0,.022],[0,0,Math.PI/4]), gilt));
  g.position.set(0, 0, 0.06);
  return g;
}
const HAN_TROOP_WEAPON = { spear: 'spear', sword: 'sword', archer: 'bow', shield: 'spear', cavalry: 'spear', beast: 'spear', taoist: 'staff' };
function bakeHanTroop(type) {
  const spec = TROOP_SPEC[type];
  const r = buildHan(Lib.chars.Ninja.scene, { ...TROOP_KIT[type], faction: true, detail: 'crowd' });
  const att = [];
  const w = buildWeapon(HAN_TROOP_WEAPON[type], { crowd: true });
  w.scale.setScalar(HAN_WEAPON);
  // On the Han skeleton the aiming hand's local Z is vertical, and the
  // drawing hand sits behind the grip toward local +X, +Y.
  if (type === 'archer') {
    w.rotation.set(Math.PI/2,0,.41-Math.PI/2,'ZXY');
    w.scale.setScalar(.99);
  }
  att.push({ object: w, bone: type === 'archer' ? 'handslotl' : 'handslotr', matColor: true });
  if (type === 'shield' || type === 'sword') {
    const sh = hanShield(type === 'shield');
    // split faction face from the rest so it can be tinted per army
    const face = sh.children[0];
    sh.remove(face);
    const fg = new THREE.Group(); fg.add(face); fg.position.copy(sh.position);
    att.push({ object: fg, bone: 'handslotl', matColor: true, fmask: 0.9 });
    att.push({ object: sh, bone: 'handslotl', matColor: true });
  }
  const slots = {};
  for (const [slot, clip] of Object.entries(spec.clips)) {
    if (spec.mounted && slot !== 'death') slots[slot] = [upperClip(clip, true), rideClip(true)].filter(Boolean);
    else slots[slot] = Lib.hclips[clip] || Lib.hclips.Idle_A;
  }
  const res = bake(r.scene, att, slots, null, true);
  res.han = true;
  return res;
}

function bakeTroop(type) {
  if (bakeCache.has(type)) return bakeCache.get(type);
  if (Lib.han) { const res = bakeHanTroop(type); bakeCache.set(type, res); return res; }
  const spec = TROOP_SPEC[type];
  const scene = SU.clone(Lib.chars[spec.model].scene);
  scene.traverse((o) => { if (o.isMesh && HIDE.test(o.name)) o.visible = false; });
  const att = [];
  const attach = (wname, bone) => {
    const w = Lib.weapons[wname];
    if (w) att.push({ object: w.clone(), bone });
  };
  if (type === 'taoist') att.push({ object: buildWeapon('staff', { crowd:true }), bone:'handslotr', matColor:true });
  if (spec.right) attach(spec.right, 'handslotr');
  if (spec.left) attach(spec.left, 'handslotl');
  const slots = {};
  for (const [slot, clip] of Object.entries(spec.clips)) {
    if (spec.mounted && slot !== 'death') slots[slot] = [upperClip(clip), rideClip()].filter(Boolean);
    else slots[slot] = Lib.clips[clip] || Lib.clips.Idle_A;
  }
  const res = bake(scene, att, slots);
  res.mapSrc = spec.model;
  res.srcMat = collectSkinned(scene)[0].material;
  res.weaponTex = Object.values(Lib.weapons)[0]?.children?.[0]?.material?.map || null;
  bakeCache.set(type, res);
  return res;
}
function bakeHorse() {
  if (bakeCache.has('_horse')) return bakeCache.get('_horse');
  const scene = SU.clone(Lib.horse.scene);
  const find = (n) => Lib.horse.animations.find((a) => a.name === n);
  const slots = { idle: find('Idle'), walk: find('Walk'), run: find('Gallop'), death: find('Death') };
  // The crowd horse carries the officers' saddle, skinned to the back so it rides the gallop. It is baked in
  // marker colours (cloth pure red, trim pure green) that each army swaps for its own; VatArmy draws it as a
  // second mesh over the same vertices, so the per-horse coat tint never darkens the cloth.
  const attachments = [];
  scene.updateMatrixWorld(true);
  const skinned = collectSkinned(scene)[0];
  const skel = skinned?.skeleton;
  const bi = skel ? skel.bones.findIndex((b) => b.name === 'Torso2') : -1;
  const bj = bi >= 0 ? bi : skel ? skel.bones.findIndex((b) => b.name === 'Torso') : -1;
  if (bj >= 0) {
    const bindPos = new THREE.Vector3().setFromMatrixPosition(skel.boneInverses[bj].clone().invert());
    const sad = new THREE.Mesh(saddleGeo(1 / 0.529, SADDLE_CLOTH_KEY, SADDLE_TRIM_KEY, true));
    attachments.push({ bone: skel.bones[bj].name, object: sad, vertexColors: true,
      local: skel.boneInverses[bj].clone().multiply(new THREE.Matrix4().makeTranslation(bindPos.x, bindPos.y - 0.04, bindPos.z)) });
  }
  const res = bake(scene, attachments, slots, (m) => m.material.color, false, skel?.bones[bj]);
  bakeCache.set('_horse', res);
  return res;
}

function vatMaterial(bakeRes, base) {
  const patch = (sh) => {
    sh.uniforms.tVatPos = { value: bakeRes.posTex };
    sh.uniforms.tVatNor = { value: bakeRes.norTex };
    sh.uniforms.uVatW = { value: bakeRes.W };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform highp sampler2D tVatPos; uniform highp sampler2D tVatNor; uniform float uVatW;
        attribute vec3 aVat;
        ivec2 vatUV(float base) { float idx = base + float(gl_VertexID); float y = floor(idx / uVatW); return ivec2(int(idx - y * uVatW), int(y)); }`)
      .replace('#include <beginnormal_vertex>', `
        vec3 objectNormal = normalize(mix(texelFetch(tVatNor, vatUV(aVat.x), 0).xyz, texelFetch(tVatNor, vatUV(aVat.y), 0).xyz, aVat.z));
        #ifdef USE_TANGENT
        vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed = mix(texelFetch(tVatPos, vatUV(aVat.x), 0).xyz, texelFetch(tVatPos, vatUV(aVat.y), 0).xyz, aVat.z);`);
  };
  base.onBeforeCompile = patch;
  base.customProgramCacheKey = () => 'vat' + bakeRes.W;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (sh) => {
    sh.uniforms.tVatPos = { value: bakeRes.posTex };
    sh.uniforms.uVatW = { value: bakeRes.W };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform highp sampler2D tVatPos; uniform float uVatW; attribute vec3 aVat;
        ivec2 vatUV(float base) { float idx = base + float(gl_VertexID); float y = floor(idx / uVatW); return ivec2(int(idx - y * uVatW), int(y)); }`)
      .replace('#include <begin_vertex>', `vec3 transformed = mix(texelFetch(tVatPos, vatUV(aVat.x), 0).xyz, texelFetch(tVatPos, vatUV(aVat.y), 0).xyz, aVat.z);`);
  };
  depth.customProgramCacheKey = () => 'vatdepth' + bakeRes.W;
  return { material: base, depth };
}

function instMesh(bk, material, depth, n, color = null) {
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv', 'color']) g.setAttribute(k, bk.geo.attributes[k]);
  if (color) g.setAttribute('color', color);
  if (bk.distant) {
    g.setIndex([...bk.geo.index.array, ...bk.distant]);
    g.setDrawRange(0,bk.geo.index.count);
  } else g.setIndex(bk.geo.index);
  const aVat = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  aVat.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aVat', aVat);
  const m = new THREE.InstancedMesh(g, material, n);
  m.customDepthMaterial = depth;
  m.castShadow = true;
  m.frustumCulled = false;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return { mesh: m, aVat };
}

// Meng Huo's spectres follow the existing hit wave. One translucent draw
// for all three animals, with the same animation as the living herd.
function elephantCharge(fx,x,z,ux,uz,len,lanes,color) {
  const bk=bakeElephant();
  const {material,depth}=vatMaterial(bk,new THREE.MeshBasicMaterial({
    color, vertexColors:true, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending
  }));
  material.color.multiplyScalar(2.15);
  const {mesh,aVat}=instMesh(bk,material,depth,3);
  mesh.castShadow=false;
  mesh.geometry.setDrawRange(bk.geo.index.count,bk.distant.length);
  mesh.geometry.addEventListener('dispose',()=>{mesh.dispose(); depth.dispose();});
  mesh.position.set(x,0,z);
  mesh.rotation.y=Math.atan2(ux,uz);
  const mat=new THREE.Matrix4();
  fx.spawn(mesh,len*.065/1.7+.15,(k,o,dt,t)=>{
    material.opacity=Math.min(1,k*10,(1-k)*6)*.87;
    for(let i=0;i<3;i++) {
      const flank=i-1, size=flank ? 1 : 1.18;
      mat.makeScale(size,size,size);
      mat.setPosition(flank*lanes*1.32,0,3+t*1.7/.065-Math.abs(flank)*(3.9+flank*1.35));
      mesh.setMatrixAt(i,mat);
      sample(bk,'walk',t*1.9+i*.31,aVat,i,i,t);
    }
    mesh.instanceMatrix.needsUpdate=aVat.needsUpdate=true;
  });
}

function elephantMesh(fac, n) {
  const bk = bakeElephant();
  const {material, depth} = vatMaterial(bk, new THREE.MeshStandardMaterial({vertexColors:true, roughness:.81}));
  return instMesh(bk, material, depth, n, factionColors(bk.geo, fac.color));
}

// Use the same two texture fetches for a short pose blend at a change of
// action. Track the original soldier, never the compacted visibility slot.
function sample(bk, slot, lt, out, i, source, time) {
  const T = bk.table[slot] || bk.table.idle;
  let f, a, b;
  if (T.loop) {
    f = (((lt % 1) + 1) % 1) * T.frames;
    a = Math.floor(f);
    b = (a + 1) % T.frames;
  } else {
    f = Math.min(1, Math.max(0, lt)) * (T.frames - 1);
    a = Math.floor(f);
    b = Math.min(T.frames - 1, a + 1);
  }
  out.array[i * 3] = (T.row + a) * bk.V;
  out.array[i * 3 + 1] = (T.row + b) * bk.V;
  out.array[i * 3 + 2] = f - Math.floor(f);

  const history = out.transitions ||= [];
  const offset = i*3, frames = out.array;
  const current = frames[offset + (frames[offset+2] >= .5 ? 1 : 0)];
  const state = history[source];
  if (!state) {
    history[source] = { clip:T, frame:current, last:time, start:-Infinity };
    return;
  }
  if (time < state.last || time-state.last > .18) state.start = -Infinity;
  else if (state.clip !== T) {
    state.from = state.frame;
    state.start = time;
  }
  state.last = time;
  state.clip = T;
  const k = (time-state.start) / (slot === 'attack' ? .076 : .104);
  if (k < 1) {
    frames[offset] = state.from;
    frames[offset+1] = current;
    frames[offset+2] = k*k*(3-2*k);
  }
  if (k >= .5) state.frame = current;
}

function elephantPose(track, u, atk, pace, time, i, source, moving = u.moving > .06) {
  const slot = u.dead ? 'death' : atk >= 0 ? 'attack' : moving ? 'walk' : 'idle';
  const phase = u.dead ? u.deadT || 0 : atk >= 0 ? atk : slot === 'walk' ? pace : time*.27+source*.173;
  sample(bakeElephant(), slot, phase, track.aVat, i, source, time);
}

// Keep pelvis and saddle on the same interpolated track, including changes
// of gait, turns and launches. No per-rider bone traversal or trig needed.
function saddlePoint(bk, attr, i, p) {
  const data=attr.array, s=bk.seats, a=data[3*i]/bk.V*3, b=data[3*i+1]/bk.V*3, w=data[3*i+2];
  return p.set(s[a]+w*(s[b]-s[a]), s[a+1]+w*(s[b+1]-s[a+1]), s[a+2]+w*(s[b+2]-s[a+2]));
}

export class VatArmy {
  constructor(scene, type, n, fac) {
    this.scene = scene;
    this.n = n;
    this.type = type;
    const bk = bakeTroop(type);
    this.bk = bk;
    let body;
    if (bk.han) {
      const { material, depth } = vatMaterial(bk, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.08 }));
      body = instMesh(bk, material, depth, n, factionColors(bk.geo, fac.color));
    } else {
      const srcMat = bk.srcMat;
      const img = bk.mapSrc === 'Ninja' ? Lib.ninjaImg : srcMat.map?.image;
      const map = img ? recolor(img, fac.color, bk.mapSrc) : srcMat.map;
      const { material, depth } = vatMaterial(bk, new THREE.MeshStandardMaterial({ map, roughness: 0.65, metalness: 0.06 }));
      body = instMesh(bk, material, depth, n);
    }
    this.body = body;
    this.slots = new Int32Array(n).fill(-1);
    body.mesh.setColorAt(0, new THREE.Color(1, 1, 1)); // per-soldier tint, used for the flash when a special strikes
    this.lit = new Uint8Array(n);
    this.c = new THREE.Color();
    scene.add(body.mesh);
    this.meshes = [body.mesh];
    this.scale = 0.78 * (bk.han ? HAN_SCALE : 1);
    const cyc = (slot, g, k) => (bk.table[slot]?.dur ? 1 / (2.6 * g * this.scale * bk.table[slot].dur) : k);
    this.stride = { run: cyc('run', GAIT.run, 0.2), walk: cyc('walk', GAIT.walk, 0.24) };
    this.mounted = TROOP_SPEC[type].mounted;
    if (type === 'beast') {
      this.beast = elephantMesh(fac,n);
      this.hbk = bakeElephant();
      scene.add(this.beast.mesh);
      this.meshes.push(this.beast.mesh);
    } else if (this.mounted) {
      const hb = bakeHorse();
      this.hbk = hb;
      const hm = vatMaterial(hb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
      const horse = instMesh(hb, hm.material, hm.depth, n);
      const coats = ['#ffffff', '#8a6a52', '#c9a07a', '#5a4030', '#e8e0d6', '#a07850'];
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) horse.mesh.setColorAt(i, c.set(coats[i % coats.length]));
      this.coats = coats.map(c => new THREE.Color(c));
      this.horse = horse;
      scene.add(horse.mesh);
      this.meshes.push(horse.mesh);
      if (hb.iSplit < hb.geo.index.count) {
        // the saddle: same vertices and animation as the horse, its own colours, sharing the horse's matrices
        const all = hb.geo.index.array;
        horse.mesh.geometry.setIndex([...all.subarray(0, hb.iSplit), ...(hb.distant || [])]);
        horse.mesh.geometry.setDrawRange(0, hb.iSplit);
        const sg = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) sg.setAttribute(k, hb.geo.attributes[k]);
        sg.setAttribute('aVat', horse.aVat);
        const src = hb.geo.attributes.color.array, col = new Float32Array(src.length);
        const sc = saddleColors('#8a6a52', fac);
        const cc = new THREE.Color(sc.cloth), tc = new THREE.Color(sc.trim);
        for (let v = 0; v < src.length; v += 3) {
          const r = src[v], g = src[v + 1], b = src[v + 2];
          const key = r > 0.99 && g < 0.01 && b < 0.01 ? cc : g > 0.99 && r < 0.01 && b < 0.01 ? tc : null;
          if (key) { col[v] = key.r; col[v + 1] = key.g; col[v + 2] = key.b; } else { col[v] = r; col[v + 1] = g; col[v + 2] = b; }
        }
        sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        sg.setIndex(Array.from(all.subarray(hb.iSplit)));
        const smat = vatMaterial(hb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
        const sm = new THREE.InstancedMesh(sg, smat.material, n);
        sm.instanceMatrix = horse.mesh.instanceMatrix;
        sm.customDepthMaterial = smat.depth;
        sm.castShadow = true;
        sm.frustumCulled = false;
        this.saddle = sm;
        scene.add(sm);
        this.meshes.push(sm);
      }
      this.hscale = bk.han ? 0.47 : 0.55;
      this.stride.gallop = 1/(1.6 * GAIT.gallop * this.hscale * hb.table.run.dur);
      this.stride.hwalk = 1/(1.6 * GAIT.hwalk * this.hscale * hb.table.walk.dur);
    }
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.e = new THREE.Euler();
    this.p = new THREE.Vector3();
    this.s = new THREE.Vector3();
  }

  update(units, time = performance.now() / 1000, frustum, distant = false) {
    const { m, q, e, p, s, bk } = this;
    if (bk.distant) {
      const full = bk.geo.index.count;
      this.body.mesh.geometry.setDrawRange(distant ? full : 0,distant ? bk.distant.length : full);
    }
    if (this.hbk?.distant) {
      const full = this.hbk.iSplit ?? this.hbk.geo.index.count;
      (this.horse || this.beast).mesh.geometry.setDrawRange(distant ? full : 0, distant ? this.hbk.distant.length : full);
    }
    // Compact visible soldiers into the active prefix. Zero-scale instances still cost
    // a full vertex shader and four animation samples per vertex, even for the fallen.
    const bounds = this.bounds ||= new THREE.Sphere();
    bounds.radius = this.mounted ? 5.6 : 4.2;
    let visible = 0, tint = false, coats = false;
    for (let source = 0; source < this.n; source++) {
      const u = units[source];
      if (!u || u.hidden) continue;
      bounds.center.set(u.x,(u.y || 0)+1,u.z);
      if (frustum && !frustum.intersectsSphere(bounds)) continue;
      const i = visible++;
      if (this.slots[i] !== source) {
        this.slots[i] = source;
        if (this.horse) {
          this.horse.mesh.setColorAt(i,this.coats[source % this.coats.length]);
          coats = true;
        }
      }
      const phase = (u.idx * 0.137) % 1;
      let slot, lt;
      if (u.dead) { slot = 'death'; lt = Math.min(1, u.deadT * 1.1); }
      else if ((u.atk ?? -1) >= 0) { slot = 'attack'; lt = u.atk; }
      else if (u.hitT > 0.45) { slot = 'hit'; lt = 1 - u.hitT; }
      else if (u.cheer) { slot = 'cheer'; lt = time * 0.7 + phase; }
      // a man on foot takes one stride cycle for every stride length of ground (u.walk counts 2.6 a metre), so his
      // planted foot stays put; the old rates ran the legs half again too fast in the run and too slow in the walk
      else if (this.mounted) { slot = 'idle'; lt = time * .44 + phase; }
      else if ((u.moving || 0) > 0.55) { slot = 'run'; lt = (u.walk || 0) * this.stride.run; }
      else if ((u.moving || 0) > 0.08) { slot = 'walk'; lt = (u.walk || 0) * this.stride.walk; }
      // men waiting behind the ring round an officer stand with weapons up (spearmen and shieldmen already do)
      else if (u.wait && this.bk.table.ready) { slot = 'ready'; lt = time * 0.45 + phase; }
      else { slot = 'idle'; lt = time * 0.45 + phase; }
      const sink = u.dead ? Math.max(0, u.deadT - 3.5) * 0.5 : 0;
      // airborne troops tumble (spinA/spinB set by launches); a plain knock-up just tilts back
      e.set(u.air ? (u.spinV ? u.spinA : u.dead ? 0 : -0.6) : 0, u.yaw, u.air && u.spinV ? (u.spinB || 0) * u.spinA * 0.3 : 0, 'YXZ');
      q.setFromEuler(e);
      const y = (u.y || 0) - sink;
      if (this.mounted) {
        const track = this.horse || this.beast;
        if (this.beast) {
          elephantPose(track, u, u.atk, (u.walk || 0)/(.9*STRIDE), time, i, source);
        } else {
          const gait = u.dead ? 'death' : u.moving > .5 ? 'run' : u.moving > .06 ? 'walk' : 'idle';
          const pos = u.dead ? u.deadT*1.2 : gait === 'idle' ? time*.3 + phase :
            (u.walk || 0) * (gait === 'run' ? this.stride.gallop : this.stride.hwalk);
          sample(this.hbk, gait, pos, track.aVat, i, source, time);
        }
        p.set(u.x, y, u.z);
        s.setScalar(this.hscale || 1);
        track.mesh.setMatrixAt(i, m.compose(p,q,s));
        if (this.hbk.seats) saddlePoint(this.hbk,track.aVat,i,p);
        else p.set(0,2.75,0);
        if (this.beast) p.y -= .79*this.scale;
        else {
          p.multiplyScalar(this.hscale);
          p.y += .12 - (bk.han ? .42 : .48)*this.scale;
          p.z += (bk.han ? .12 : .4)*this.scale;
        }
        if (u.dead) {
          const drop = Math.min(1, u.deadT*(this.beast ? 1.36 : 2.2));
          p.x += (source%2 ? -1 : 1)*drop*(this.beast ? 1.31 : .53);
          p.y *= 1-drop;
        }
        p.applyQuaternion(q);
        p.x += u.x; p.y += y; p.z += u.z;
      } else p.set(u.x,y,u.z);
      sample(bk,slot,lt,this.body.aVat,i,source,time);
      s.setScalar(this.scale);
      m.compose(p, q, s);
      this.body.mesh.setMatrixAt(i, m);
      // struck by a special (u.flashAt, set in supers.js launch): white-hot for a moment, then back to normal
      const fl = u.flashAt === undefined ? 0 : Math.max(0, 1 - (time - u.flashAt) / 0.32);
      if (fl > 0 || this.lit[i]) { tint = true; this.lit[i] = fl > 0 ? 1 : 0; this.body.mesh.setColorAt(i, this.c.setScalar(1 + fl * 3)); }
    }
    for (const m of this.meshes) m.count = visible;
    if (!visible) return;
    for (const x of [this.body, this.horse || this.beast]) {
      if (!x) continue;
      x.mesh.instanceMatrix.needsUpdate = true;
      x.aVat.needsUpdate = true;
      if (x === this.body ? tint : coats) x.mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    for (const mm of this.meshes) {
      this.scene.remove(mm);
      mm.geometry.dispose();
      mm.customDepthMaterial?.dispose();
      mm.material.dispose();
      mm.dispose(); // the per-man matrix and colour buffers belong to the mesh, not to its geometry
    }
  }
}

export function prebakeTroops(types) {
  for (const t of types) if (VAT_TYPES.has(t)) bakeTroop(t);
  if (types.includes('cavalry')) bakeHorse();
  if (types.includes('beast')) bakeElephant();
}
