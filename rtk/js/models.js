import * as THREE from 'three';
import { heavyFit } from './hanchar.js';
import { officerArm } from './officerarms.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shade } from './util.js';

// ---------- geometry helpers ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
export function xf(geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  _e.set(r[0], r[1], r[2]);
  _q.setFromEuler(_e);
  _m.compose(_v.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2]));
  geo.applyMatrix4(_m);
  return geo;
}
export const box = (w, h, d, p, r, s) => xf(new THREE.BoxGeometry(w, h, d), p, r, s);
export const cyl = (rt, rb, h, seg, p, r, s) => xf(new THREE.CylinderGeometry(rt, rb, h, seg), p, r, s);
export const sph = (rad, ws, hs, p, r, s) => xf(new THREE.SphereGeometry(rad, ws, hs), p, r, s);
export const cone = (rad, h, seg, p, r, s) => xf(new THREE.ConeGeometry(rad, h, seg), p, r, s);
export const dome = (rad, p, s) => xf(new THREE.SphereGeometry(rad, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), p, [0, 0, 0], s);
export const tor = (R, t, rs, ts, arc, p, r, s) => xf(new THREE.TorusGeometry(R, t, rs, ts, arc), p, r, s);
export function merge(geos) {
  const list = geos.filter(Boolean).map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    if (!n.attributes.uv) n.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((n.attributes.position.count) * 2), 2));
    return n;
  });
  return mergeGeometries(list);
}
export function tube(points, radius, seg = 12, rad = 5, taper = true) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, radius, rad, false);
  if (taper) {
    const pos = g.attributes.position;
    const ring = rad + 1;
    for (let i = 0; i <= seg; i++) {
      const c = curve.getPoint(i / seg);
      const k = 1 - (i / seg) * 0.85;
      for (let j = 0; j < ring; j++) {
        const idx = i * ring + j;
        _v.set(pos.getX(idx), pos.getY(idx), pos.getZ(idx)).sub(c).multiplyScalar(k).add(c);
        pos.setXYZ(idx, _v.x, _v.y, _v.z);
      }
    }
    g.computeVertexNormals();
  }
  return g;
}

// ---------- materials ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + '|' + JSON.stringify(o);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.r ?? 0.75,
      metalness: o.m ?? 0,
      emissive: o.e ?? 0x000000,
      emissiveIntensity: o.ei ?? 1,
      flatShading: !!o.flat,
      side: o.side ?? THREE.FrontSide,
      transparent: !!o.t,
      opacity: o.o ?? 1,
      depthWrite: o.dw ?? true,
    });
    matCache.set(key, m);
  }
  return m;
}
export const metal = (c) => mat(c, { r: 0.32, m: 0.75 });
export const cloth = (c) => mat(c, { r: 0.85 });
export const skinMat = (c) => mat(c, { r: 0.6 });

// ---------- shared wind uniform for flags/capes ----------
export const WIND = { value: 0 };
export function flagMaterial(color, tex) {
  const m = new THREE.MeshStandardMaterial({ color, map: tex || null, roughness: 0.85, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float fx = clamp(uv.x, 0.0, 1.0);
       float ph = uWind * 4.0 + position.x * 2.5 + modelMatrix[3][0] * 0.7 + modelMatrix[3][2] * 0.3;
       transformed.z += sin(ph) * 0.18 * fx * (1.0 + position.x * 0.2);
       transformed.y += cos(ph * 0.7) * 0.05 * fx;`
    );
    // the name on a flag reads the right way round from both sides
    if (tex) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>',
      'vec2 flagUv = gl_FrontFacing ? vMapUv : vec2(1.0 - vMapUv.x, vMapUv.y);\n' + THREE.ShaderChunk.map_fragment.replaceAll('vMapUv', 'flagUv'));
  };
  return m;
}

// ---------- soldier geometry library (built once) ----------
let G = null;
function buildSoldierGeos() {
  const g = {};
  g.leg = merge([box(0.17, 0.62, 0.2, [0, -0.31, 0]), box(0.16, 0.26, 0.19, [0, -0.72, 0.01]), box(0.19, 0.12, 0.3, [0, -0.8, 0.05])]);
  const chest = box(0.5, 0.6, 0.3, [0, 1.22, 0]);
  {
    const p = chest.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.3) p.setX(i, p.getX(i) * 1.12);
    chest.computeVertexNormals();
  }
  g.torso = merge([chest, box(0.56, 0.36, 0.34, [0, 0.86, 0]), box(0.3, 0.3, 0.05, [0, 1.25, 0.16])]);
  g.trim = merge([
    box(0.56, 0.09, 0.35, [0, 1.0, 0]),
    box(0.24, 0.1, 0.32, [-0.33, 1.5, 0], [0, 0, 0.35]),
    box(0.24, 0.1, 0.32, [0.33, 1.5, 0], [0, 0, -0.35]),
    box(0.06, 0.32, 0.36, [-0.29, 0.86, 0]),
    box(0.06, 0.32, 0.36, [0.29, 0.86, 0]),
  ]);
  g.head = merge([sph(0.14, 8, 6, [0, 1.69, 0], [0, 0, 0], [1, 1.12, 1]), box(0.1, 0.1, 0.1, [0, 1.57, 0])]);
  g.arm = merge([box(0.13, 0.5, 0.14, [0, -0.25, 0]), sph(0.075, 6, 4, [0, -0.56, 0.02])]);
  g.helm = {
    cone: merge([cone(0.18, 0.2, 8, [0, 1.86, 0]), cyl(0.21, 0.21, 0.035, 10, [0, 1.76, 0]), sph(0.045, 5, 4, [0, 1.98, 0])]),
    cap: merge([sph(0.155, 8, 5, [0, 1.72, 0], [0, 0, 0], [1, 0.8, 1]), box(0.32, 0.05, 0.08, [0, 1.71, 0.12])]),
    plume: merge([cone(0.17, 0.2, 8, [0, 1.85, 0]), cyl(0.2, 0.2, 0.035, 10, [0, 1.76, 0]), box(0.05, 0.28, 0.22, [0, 2.02, -0.05], [0.3, 0, 0])]),
    heavy: merge([cyl(0.155, 0.17, 0.24, 8, [0, 1.79, 0]), cone(0.16, 0.12, 8, [0, 1.97, 0]), box(0.34, 0.16, 0.06, [0, 1.66, -0.15])]),
    hat: merge([cyl(0.09, 0.13, 0.3, 8, [0, 1.92, 0]), cyl(0.2, 0.2, 0.03, 10, [0, 1.78, 0])]),
    bandana: merge([cyl(0.155, 0.155, 0.07, 10, [0, 1.75, 0]), box(0.05, 0.22, 0.04, [0.06, 1.68, -0.16], [0.4, 0, 0.2]), box(0.05, 0.2, 0.04, [-0.05, 1.67, -0.16], [0.5, 0, -0.2])]),
    feather: merge([cyl(0.155, 0.155, 0.06, 10, [0, 1.76, 0]), box(0.04, 0.34, 0.08, [0, 1.96, -0.05], [0.2, 0, 0]), box(0.04, 0.3, 0.07, [0.08, 1.93, -0.05], [0.2, 0, -0.35]), box(0.04, 0.3, 0.07, [-0.08, 1.93, -0.05], [0.2, 0, 0.35])]),
  };
  // weapons: axis +y from hand pivot
  g.spear = merge([cyl(0.022, 0.022, 2.7, 5, [0, 0.55, 0]), cone(0.05, 0.32, 4, [0, 2.05, 0]), cyl(0.04, 0.04, 0.06, 5, [0, 1.88, 0])]);
  g.sword = merge([box(0.06, 0.82, 0.018, [0, 0.52, 0]), box(0.2, 0.04, 0.06, [0, 0.1, 0]), cyl(0.025, 0.025, 0.16, 5, [0, 0.0, 0])]);
  g.staff = merge([cyl(0.025, 0.03, 1.9, 5, [0, 0.45, 0]), tor(0.09, 0.015, 4, 8, Math.PI * 2, [0, 1.4, 0])]);
  g.orb = sph(0.08, 8, 6, [0, 1.42, 0]);
  g.lance = merge([cyl(0.025, 0.03, 3.0, 5, [0, 0.7, 0]), cone(0.055, 0.4, 4, [0, 2.4, 0]), box(0.02, 0.18, 0.12, [0, 2.0, 0.07])]);
  g.arrowQuiver = merge([cyl(0.07, 0.07, 0.5, 6, [0.12, 1.3, -0.2], [0.25, 0, -0.2])]);
  // offhand: axis +y from hand pivot; shields face +z after shoulder rot
  g.roundShield = cyl(0.3, 0.3, 0.05, 12, [0, 0.05, 0.12], [Math.PI / 2, 0, 0]);
  g.towerShield = merge([box(0.62, 1.05, 0.06, [0, 0.15, 0.13]), box(0.12, 0.14, 0.04, [0, 0.2, 0.17])]);
  g.bow = merge([tor(0.5, 0.018, 4, 14, Math.PI * 0.9, [0, 0, 0.03], [0, Math.PI / 2, Math.PI / 2 + Math.PI * 0.05]), box(0.006, 0.95, 0.006, [0, 0, -0.12])]);
  // horse (facing +z)
  g.horseBody = merge([
    xf(new THREE.CapsuleGeometry(0.31, 0.95, 4, 8), [0, 1.25, 0], [Math.PI / 2, 0, 0], [1, 1, 1.05]),
  ]);
  g.horseHead = merge([
    box(0.2, 0.62, 0.3, [0, 0.25, 0.1], [0.55, 0, 0]),
    box(0.18, 0.2, 0.52, [0, 0.55, 0.38], [0.25, 0, 0]),
    box(0.05, 0.12, 0.05, [0.06, 0.7, 0.2]),
    box(0.05, 0.12, 0.05, [-0.06, 0.7, 0.2]),
  ]);
  g.horseLeg = merge([cyl(0.065, 0.05, 0.62, 5, [0, -0.31, 0]), cyl(0.05, 0.045, 0.42, 5, [0, -0.78, 0]), cyl(0.06, 0.06, 0.08, 5, [0, -0.99, 0])]);
  g.horseTail = box(0.09, 0.62, 0.1, [0, -0.28, -0.05], [0.35, 0, 0]);
  g.mane = box(0.06, 0.4, 0.5, [0, 0.42, 0.05], [0.55, 0, 0]);
  g.saddle = merge([box(0.66, 0.12, 0.62, [0, 1.58, -0.05]), box(0.04, 0.42, 0.55, [0.33, 1.38, -0.05]), box(0.04, 0.42, 0.55, [-0.33, 1.38, -0.05])]);
  // elephant
  g.eleBody = sph(1, 12, 9, [0, 2.15, 0], [0, 0, 0], [1.05, 0.95, 1.45]);
  g.eleHead = merge([
    sph(0.62, 10, 8, [0, 0.0, 0]),
    box(0.06, 0.8, 0.75, [0.6, -0.05, -0.15], [0, 0, -0.2]),
    box(0.06, 0.8, 0.75, [-0.6, -0.05, -0.15], [0, 0, 0.2]),
    cyl(0.2, 0.09, 1.35, 6, [0, -0.75, 0.45], [0.35, 0, 0]),
  ]);
  g.eleTusk = merge([cone(0.07, 0.75, 6, [0.28, -0.42, 0.62], [-1.9, 0, 0]), cone(0.07, 0.75, 6, [-0.28, -0.42, 0.62], [-1.9, 0, 0])]);
  g.eleLeg = cyl(0.27, 0.25, 1.6, 7, [0, -0.8, 0]);
  g.howdah = merge([box(1.1, 0.45, 1.2, [0, 3.25, -0.2]), box(1.3, 0.08, 1.4, [0, 3.02, -0.2]), box(1.9, 0.7, 2.2, [0, 2.55, -0.1], [0, 0, 0], [1, 1, 1])]);
  return g;
}
export function soldierGeos() {
  if (!G) G = buildSoldierGeos();
  return G;
}

// ---------- instanced army renderer ----------
const B = new THREE.Matrix4(), Lm = new THREE.Matrix4(), O = new THREE.Matrix4(), A = new THREE.Matrix4(), A2 = new THREE.Matrix4();
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function L(x, y, z, rx = 0, ry = 0, rz = 0) {
  E.set(rx, ry, rz, 'XYZ');
  Lm.makeRotationFromEuler(E);
  Lm.setPosition(x, y, z);
  return Lm;
}

function attackCurve(a, kind) {
  // returns [armRot, weaponPitch, lunge]
  if (a < 0) return null;
  if (kind === 'thrust') {
    const t = a < 0.3 ? a / 0.3 : a < 0.5 ? 1 : 1 - (a - 0.5) / 0.5;
    return [-0.3 - 0.9 * t, Math.PI / 2 + 0.1, 0.35 * t];
  }
  if (kind === 'bow') {
    const t = a < 0.65 ? a / 0.65 : 0;
    return [-1.45, Math.PI / 2, -0.25 * t];
  }
  if (kind === 'cast') {
    const t = Math.sin(Math.min(1, a) * Math.PI);
    return [-0.3 - 2.0 * t, 0.2, 0];
  }
  // chop
  let arm, w;
  if (a < 0.35) {
    const t = a / 0.35;
    arm = -0.2 - 2.5 * t;
    w = -0.3 * t;
  } else if (a < 0.55) {
    const t = (a - 0.35) / 0.2;
    arm = -2.7 + 2.4 * t;
    w = -0.3 + 2.5 * t;
  } else {
    const t = (a - 0.55) / 0.45;
    arm = -0.3 + 0.1 * t;
    w = 2.2 - 1.7 * t;
  }
  return [arm, w, 0];
}

export class ArmyMesh {
  constructor(scene, type, n, colors, faction) {
    this.scene = scene;
    this.type = type;
    this.n = n;
    const g = soldierGeos();
    this.meshes = [];
    const mk = (geo, material, count, castShadow = true) => {
      const m = new THREE.InstancedMesh(geo, material, count);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.castShadow = castShadow;
      m.receiveShadow = false;
      m.frustumCulled = false;
      scene.add(m);
      this.meshes.push(m);
      return m;
    };
    const armorM = mat(colors.armor, { r: 0.45, m: 0.35 });
    const trimM = metal(colors.trim);
    const clothM = cloth(colors.cloth);
    const skinM = skinMat('#d9a77f');
    const helmM = faction === 'yellow' ? cloth('#e8c21a') : faction === 'nanman' ? cloth('#c9532a') : metal(shade(colors.trim, -0.25));
    const sleeveM = mat(shade(colors.armor, -0.25), { r: 0.6, m: 0.2 });
    const woodM = mat('#5a3d22', { r: 0.8 });
    const steelM = metal('#c9ccd2');
    let helmGeo = { spear: g.helm.cone, sword: g.helm.cone, archer: g.helm.cap, cavalry: g.helm.plume, shield: g.helm.heavy, taoist: g.helm.hat, beast: g.helm.feather }[type];
    if (faction === 'yellow' && type !== 'taoist') helmGeo = g.helm.bandana;
    if (faction === 'nanman') helmGeo = g.helm.feather;
    this.legs = mk(g.leg, clothM, n * 2);
    this.torso = mk(g.torso, armorM, n);
    this.trim = mk(g.trim, trimM, n);
    this.head = mk(g.head, skinM, n);
    this.helm = mk(helmGeo, helmM, n);
    this.arms = mk(g.arm, sleeveM, n * 2);
    const wGeo = { spear: g.spear, sword: g.sword, archer: g.sword, cavalry: g.lance, shield: g.sword, taoist: g.staff, beast: g.spear }[type];
    this.weapon = mk(wGeo, type === 'sword' || type === 'shield' || type === 'archer' ? steelM : woodM, n);
    this.weaponKind = { spear: 'thrust', sword: 'chop', archer: 'bow', cavalry: 'thrust', shield: 'chop', taoist: 'cast', beast: 'thrust' }[type];
    if (type === 'sword') this.off = mk(g.roundShield, mat(colors.armor, { r: 0.5, m: 0.3 }), n);
    if (type === 'shield') this.off = mk(g.towerShield, mat(shade(colors.armor, -0.1), { r: 0.45, m: 0.4 }), n);
    if (type === 'archer') this.off = mk(g.bow, woodM, n);
    if (type === 'taoist') {
      this.orb = mk(g.orb, mat('#ffd36b', { e: '#ffb43a', ei: 3.5 }), n, false);
    }
    this.riderY = 0;
    if (type === 'cavalry') {
      this.riderY = 0.72;
      this.hBody = mk(g.horseBody, mat('#ffffff', { r: 0.7 }), n);
      this.hHead = mk(g.horseHead, mat('#ffffff', { r: 0.7 }), n);
      this.hLegs = mk(g.horseLeg, mat('#ffffff', { r: 0.7 }), n * 4);
      this.hTail = mk(g.horseTail, cloth('#1e1714'), n * 2);
      this.saddle = mk(g.saddle, cloth(colors.cloth2 || colors.armor), n);
      const coats = ['#6b4423', '#4a2f1a', '#2a211c', '#8a5a33', '#d9d2c5', '#5e3b26', '#7a5a3a'];
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) {
        c.set(coats[i % coats.length]);
        this.hBody.setColorAt(i, c);
        this.hHead.setColorAt(i, c);
        for (let k = 0; k < 4; k++) this.hLegs.setColorAt(i * 4 + k, c);
      }
    }
    if (type === 'beast') {
      this.riderY = 2.15;
      const grey = mat('#8d8a86', { r: 0.9 });
      this.eBody = mk(g.eleBody, grey, n);
      this.eHead = mk(g.eleHead, grey, n);
      this.eTusk = mk(g.eleTusk, mat('#efe6cf', { r: 0.4 }), n);
      this.eLegs = mk(g.eleLeg, grey, n * 4);
      this.howdah = mk(g.howdah, cloth(colors.armor), n);
    }
  }

  dispose() {
    for (const m of this.meshes) {
      this.scene.remove(m);
      m.dispose();
    }
  }

  update(units) {
    const n = this.n;
    const ry = this.riderY;
    const mounted = this.type === 'cavalry' || this.type === 'beast';
    for (let i = 0; i < n; i++) {
      const u = units[i];
      if (!u || u.hidden) {
        this.hide(i);
        continue;
      }
      const m = u.moving || 0;
      const w = u.walk || 0;
      let fall = 0, sink = 0;
      if (u.dead) {
        fall = Math.min(1, u.deadT * 2.6) * (mounted ? 1.3 : 1.5);
        sink = Math.max(0, u.deadT - 3) * 0.6;
      }
      const bob = mounted ? Math.abs(Math.sin(w)) * 0.12 * m : Math.abs(Math.sin(w)) * 0.05 * m;
      const hitTilt = u.hitT > 0 ? -u.hitT * 1.5 : 0;
      E.set(-fall + hitTilt, u.yaw, 0, 'YXZ');
      Q.setFromEuler(E);
      P.set(u.x, (u.y || 0) + bob - sink, u.z);
      B.compose(P, Q, S1);
      const sw = Math.sin(w);
      // legs
      if (mounted) {
        if (this.type === 'cavalry') {
          this.legs.setMatrixAt(i * 2, O.multiplyMatrices(B, L(-0.14, 0.86 + ry - 0.05, 0.05, -1.25, 0, 0.45)));
          this.legs.setMatrixAt(i * 2 + 1, O.multiplyMatrices(B, L(0.14, 0.86 + ry - 0.05, 0.05, -1.25, 0, -0.45)));
        } else {
          this.legs.setMatrixAt(i * 2, O.multiplyMatrices(B, L(-0.14, 0.86 + ry, 0.05, -1.4, 0, 0.3)));
          this.legs.setMatrixAt(i * 2 + 1, O.multiplyMatrices(B, L(0.14, 0.86 + ry, 0.05, -1.4, 0, -0.3)));
        }
      } else {
        this.legs.setMatrixAt(i * 2, O.multiplyMatrices(B, L(-0.11, 0.86, 0, sw * 0.7 * m, 0, 0)));
        this.legs.setMatrixAt(i * 2 + 1, O.multiplyMatrices(B, L(0.11, 0.86, 0, -sw * 0.7 * m, 0, 0)));
      }
      const tl = L(0, ry, 0);
      O.multiplyMatrices(B, tl);
      this.torso.setMatrixAt(i, O);
      this.trim.setMatrixAt(i, O);
      this.head.setMatrixAt(i, O);
      this.helm.setMatrixAt(i, O);
      // arms
      const atk = attackCurve(u.atk ?? -1, this.weaponKind);
      let armR = mounted ? -0.5 : -sw * 0.35 * m - 0.1, wp = 0.35, lunge = 0;
      if (this.weaponKind === 'thrust') wp = mounted ? 1.2 : 0.12;
      if (this.weaponKind === 'bow') { wp = 0.6; armR = -0.15; }
      if (this.weaponKind === 'cast') wp = 0.15;
      if (u.cheer) { armR = -2.8 + Math.sin(u.cheerT * 8) * 0.2; wp = 0; }
      if (atk) [armR, wp, lunge] = atk;
      A.multiplyMatrices(B, L(0.33, 1.45 + ry, lunge, armR, 0, -0.08));
      this.arms.setMatrixAt(i * 2 + 1, A);
      A2.multiplyMatrices(A, L(0, -0.56, 0.02, wp - armR, 0, 0.08));
      this.weapon.setMatrixAt(i, A2);
      if (this.orb) this.orb.setMatrixAt(i, A2);
      let armL = mounted ? -0.6 : sw * 0.35 * m - 0.1;
      let offP = 0;
      if (this.type === 'sword') armL = -0.9;
      if (this.type === 'shield') armL = -0.75;
      if (this.type === 'archer') {
        armL = -1.45 + (atk ? 0 : 1.2);
        offP = -armL;
      }
      A.multiplyMatrices(B, L(-0.33, 1.45 + ry, 0, armL, 0, 0.08));
      this.arms.setMatrixAt(i * 2, A);
      if (this.off) {
        A2.multiplyMatrices(A, L(0, -0.55, 0.02, this.type === 'archer' ? offP - 0.0 : -armL, 0, 0));
        this.off.setMatrixAt(i, A2);
      }
      if (this.type === 'cavalry') {
        O.multiplyMatrices(B, L(0, 0, 0, Math.sin(w) * 0.05 * m, 0, 0));
        this.hBody.setMatrixAt(i, O);
        this.saddle.setMatrixAt(i, O);
        this.hHead.setMatrixAt(i, O.multiplyMatrices(B, L(0, 1.45, 0.62, Math.sin(w + 1) * 0.15 * m - 0.05, 0, 0)));
        const legP = [[-0.17, 1.0, 0.55, 0], [0.17, 1.0, 0.55, 0.6], [-0.17, 1.0, -0.55, 2.6], [0.17, 1.0, -0.55, 3.2]];
        for (let k = 0; k < 4; k++) {
          const lp = legP[k];
          const ang = m > 0.05 ? Math.sin(w + lp[3]) * 0.75 * m : 0;
          this.hLegs.setMatrixAt(i * 4 + k, O.multiplyMatrices(B, L(lp[0], lp[1], lp[2], ang, 0, 0)));
        }
        this.hTail.setMatrixAt(i * 2, O.multiplyMatrices(B, L(0, 1.4, -0.75, 0.3 + Math.sin(w * 0.5) * 0.2 * m, 0, 0)));
        this.hTail.setMatrixAt(i * 2 + 1, O.multiplyMatrices(B, L(0, 1.48, 0.55, 0, 0, 0)));
      }
      if (this.type === 'beast') {
        O.multiplyMatrices(B, L(0, 0, 0, 0, 0, Math.sin(w) * 0.03 * m));
        this.eBody.setMatrixAt(i, O);
        this.howdah.setMatrixAt(i, O);
        const hd = O.multiplyMatrices(B, L(0, 2.55, 1.45, Math.sin(w * 0.5) * 0.08, 0, 0)).clone();
        this.eHead.setMatrixAt(i, hd);
        this.eTusk.setMatrixAt(i, hd);
        const legP = [[-0.55, 1.6, 0.8, 0], [0.55, 1.6, 0.8, Math.PI], [-0.55, 1.6, -0.8, Math.PI], [0.55, 1.6, -0.8, 0]];
        for (let k = 0; k < 4; k++) {
          const lp = legP[k];
          this.eLegs.setMatrixAt(i * 4 + k, O.multiplyMatrices(B, L(lp[0], lp[1], lp[2], Math.sin(w + lp[3]) * 0.35 * m, 0, 0)));
        }
      }
    }
    for (const mm of this.meshes) {
      mm.instanceMatrix.needsUpdate = true;
      if (mm.instanceColor) mm.instanceColor.needsUpdate = true;
    }
  }

  hide(i) {
    const per = (mm) => mm.count / this.n;
    for (const mm of this.meshes) {
      const k = per(mm);
      for (let j = 0; j < k; j++) mm.setMatrixAt(i * k + j, ZERO);
    }
  }
}

// ---------- weapon builders for generals ----------
function bladeShape(pts) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
}
function extrude(shape, depth = 0.03, bevel = 0.01) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function buildWeapon(kind, colors) {
  const grp = new THREE.Group();
  const steel = mat('#dfe3ea', { r: 0.22, m: 0.9 });
  const gold = metal('#d4a93c');
  const wood = mat('#3b2616', { r: 0.6, m: 0.1 });
  const dark = mat('#26221f', { r: 0.4, m: 0.6 });
  const accent = metal(colors.trim || '#c9a14a');
  const add = (geo, m) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    grp.add(mesh);
    return mesh;
  };
  switch (kind) {
    case 'glaive': {
      add(cyl(0.03, 0.03, 2.9, 6, [0, 0.6, 0]), mat('#2c4a2a', { r: 0.5, m: 0.2 }));
      add(extrude(bladeShape([[0, 0], [0.08, 0.05], [0.42, 0.35], [0.5, 0.75], [0.32, 1.05], [0.05, 0.95], [0.14, 0.55], [0, 0.2]]), 0.025), steel).position.set(-0.03, 1.95, 0);
      add(xf(new THREE.TorusGeometry(0.07, 0.025, 5, 10), [0, 1.95, 0], [Math.PI / 2, 0, 0]), gold);
      add(cone(0.05, 0.35, 6, [0, 2.95, 0]), steel);
      add(box(0.03, 0.18, 0.12, [0, 1.85, 0]), mat('#2f7a3a', { r: 0.5, m: 0.4, e: '#0d3a14', ei: 1 }));
      break;
    }
    case 'halberd': {
      add(cyl(0.032, 0.032, 3.0, 6, [0, 0.6, 0]), dark);
      add(cone(0.06, 0.6, 4, [0, 2.35, 0]), steel);
      const cres = extrude(bladeShape([[0, -0.25], [0.15, -0.3], [0.38, -0.12], [0.45, 0.1], [0.38, 0.3], [0.15, 0.32], [0.05, 0.2], [0.12, 0.05], [0.05, -0.1]]), 0.025);
      add(cres.clone(), steel).position.set(0.03, 1.95, 0);
      const c2 = add(cres, steel);
      c2.position.set(-0.03, 1.95, 0);
      c2.rotation.y = Math.PI;
      add(cyl(0.06, 0.06, 0.12, 8, [0, 1.75, 0]), gold);
      add(box(0.02, 0.35, 0.1, [0, 1.55, 0.05]), mat('#b3241b', { r: 0.8 }));
      break;
    }
    case 'spear': {
      add(cyl(0.03, 0.03, 3.0, 6, [0, 0.6, 0]), wood);
      if (colors.crowd) {
        add(cone(.088,.469,4,[0,2.317,0],[0,.79,0],[1,1,.65]),steel);
        add(cyl(.046,.036,.13,6,[0,2.052,0]),gold);
        add(cone(.068,.238,5,[0,1.898,.055],[-.35,0,0]),mat('#ae211a'));
        break;
      }
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const y = i * 0.08;
        pts.push([Math.sin(i * 1.4) * 0.05 * (1 - i / 9) + 0.04 * (1 - i / 8), y]);
      }
      const left = pts.map(([x, y]) => [-x - 0.02, y]).reverse();
      add(extrude(bladeShape([...pts.map(([x, y]) => [x + 0.02, y]), [0, 0.78], ...left]), 0.02), steel).position.set(0, 2.1, 0);
      add(box(0.04, 0.25, 0.15, [0, 2.0, 0.06]), mat('#a01e18', { r: 0.8 }));
      break;
    }
    case 'sword': {
      add(box(0.075, 1.05, 0.02, [0, 0.65, 0]), steel);
      add(cone(0.04, 0.12, 4, [0, 1.23, 0], [0, Math.PI / 4, 0], [1, 1, 0.3]), steel);
      add(box(0.26, 0.05, 0.07, [0, 0.11, 0]), gold);
      add(cyl(0.026, 0.026, 0.22, 6, [0, 0.0, 0]), dark);
      add(sph(0.04, 6, 4, [0, -0.12, 0]), gold);
      break;
    }
    case 'twin': {
      add(box(0.06, 0.85, 0.018, [0, 0.55, 0]), steel);
      add(box(0.22, 0.04, 0.06, [0, 0.11, 0]), accent);
      add(cyl(0.024, 0.024, 0.2, 6, [0, 0.0, 0]), dark);
      break;
    }
    case 'bow': {
      // Both recurved limbs meet the grip at the socket. String endpoints
      // come from the actual nocks in the same plane.
      const stations = [[0,0],[.135,0],[.3,-.045],[.5,-.18],[.605,-.24],[.66,-.215]];
      for (const sign of [-1,1]) {
        for (let j=1; j<stations.length; j++) {
          const [a,b] = stations[j-1], [y,z] = stations[j];
          add(cyl(.03-j*.003, .033-j*.003, Math.hypot(y-a,z-b), 5, [0,sign*(y+a)/2,(z+b)/2],
            [Math.atan2(z-b,sign*(y-a)),0,0]), j===1||j===5?gold:wood);
        }
      }
      const [y,z] = stations[stations.length-1];
      if (colors.crowd) {
        // Separate half strings let the baked animation pull the centre
        // back to the archer's other hand, then snap taut at release.
        for (const sign of [-1,1]) add(box(.01,y,.01,[0,sign*y*.5,z]),mat('#efe1bc')).userData.bowPart = 'cord';
        add(box(.018,.018,.88,[0,0,.44]),mat('#e2c184')).userData.bowPart = 'arrow';
        add(cone(.047,.103,4,[0,0,.89],[Math.PI/2,0,0]),steel).userData.bowPart = 'arrow';
      } else add(box(.009,2*y,.009,[0,0,z]),mat('#efe1bc'));
      break;
    }
    case 'axe': {
      add(cyl(0.035, 0.035, 1.7, 6, [0, 0.4, 0]), wood);
      if (colors.regalia) {
        // Paired crescent blades, a lacquer inset and a jewel through the eye.
        // Merge both sides by finish so the ornament costs just four meshes.
        const rim = [], enamel = [], inlay = [];
        for (const sign of [-1, 1]) {
          const blade = (points, depth) => extrude(bladeShape(points), depth, .006)
            .rotateY(sign > 0 ? 0 : Math.PI).translate(0, 1.09, 0);
          rim.push(blade([[0,-.107],[.15,-.12],[.285,-.21],[.32,-.35],[.403,-.245],
            [.475,-.09],[.482,.07],[.44,.23],[.35,.36],[.29,.255],[.14,.14],[0,.12]], .032));
          enamel.push(blade([[0,-.08],[.17,-.092],[.316,-.159],[.366,-.225],
            [.413,-.075],[.421,.08],[.37,.232],[.302,.157],[.14,.098],[0,.097]], .054));
          inlay.push(blade([[0,-.03],[.19,-.041],[.317,-.084],[.36,-.15],[.327,.004],
            [.365,.144],[.302,.074],[.19,.046],[0,.026]], .067));
        }
        rim.push(cone(.06,.22,5,[0,1.34,0]));
        inlay.push(cyl(.069,.066,.47,8,[0,1.052,0]),cyl(.06,.053,.065,8,[0,-.4,0]),
          cyl(.105,.105,.1,8,[0,1.09,0],[Math.PI/2,0,0]));
        add(merge(rim),steel);
        add(merge(enamel),mat(colors.regalia[4],{r:.28,m:.38}));
        add(merge(inlay),accent);
        add(sph(.061,8,6,[0,1.09,0],[0,0,0],[1,1,1.35]),metal(colors.regalia[3]));
        break;
      }
      const hs = bladeShape([[0, -0.2], [0.35, -0.35], [0.45, 0], [0.35, 0.35], [0, 0.2]]);
      add(extrude(hs, 0.04), steel).position.set(0.03, 1.1, 0);
      const h2 = add(extrude(hs, 0.04), steel);
      h2.position.set(-0.03, 1.1, 0);
      h2.rotation.y = Math.PI;
      add(cyl(0.06, 0.06, 0.35, 8, [0, 1.1, 0]), dark);
      break;
    }
    case 'club': {
      add(cyl(0.035, 0.04, 0.6, 6, [0, 0.1, 0]), wood);
      add(cyl(0.13, 0.08, 1.0, 8, [0, 0.85, 0]), dark);
      const teeth = [];
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4, y = 0.5 + (i % 7) * 0.12;
        teeth.push(cone(.03, colors.regalia ? .18 : .12, 4, [Math.cos(a) * .12, y, Math.sin(a) * .12],
          [Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57]));
      }
      add(merge(teeth),steel);
      if (colors.regalia) {
        add(merge([.405,.73,1.07,1.32].map(y => {
          const r = .073 + .05 * y;
          return cyl(r,r,.05,10,[0,y,0]);
        })),accent);
        add(cone(.115,.13,8,[0,1.4,0]),metal(colors.regalia[3]));
      }
      break;
    }
    case 'mace': {
      add(cyl(0.03, 0.03, 1.4, 6, [0, 0.3, 0]), wood);
      add(sph(0.16, 10, 8, [0, 1.05, 0]), steel);
      add(cone(0.05, 0.2, 4, [0, 1.27, 0]), steel);
      break;
    }
    case 'staff': {
      if (colors.crowd) {
        add(cyl(.032,.04,2.14,6,[0,.51,0]),wood);
        add(tor(.164,.03,4,10,Math.PI*2,[0,1.71,0]),gold);
        add(sph(.093,6,4,[0,1.71,0]),mat('#ffe89e'));
        break;
      }
      add(cyl(0.03, 0.035, 2.2, 6, [0, 0.55, 0]), mat('#6b4a2a', { r: 0.6 }));
      add(tor(0.15, 0.02, 5, 12, Math.PI * 2, [0, 1.75, 0]), gold);
      for (let i = 0; i < 4; i++) add(tor(0.04, 0.012, 4, 8, Math.PI * 2, [Math.cos(i * 1.57) * 0.15, 1.75, Math.sin(i * 1.57) * 0.15], [0, i * 1.57, 0]), gold);
      add(sph(0.08, 10, 8, [0, 1.75, 0]), mat('#ffe27a', { e: '#ffb21a', ei: 3 }));
      break;
    }
    case 'chakram': {
      add(tor(0.22, 0.03, 5, 18, Math.PI * 2, [0, 0.12, 0.0], [0, 0, 0]), steel);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(cone(0.04, 0.12, 4, [Math.cos(a) * 0.28, 0.12 + Math.sin(a) * 0.28, 0], [0, 0, a - Math.PI / 2]), gold);
      }
      add(box(0.3, 0.04, 0.04, [0, 0.12, 0]), dark);
      break;
    }
    default:
      add(box(0.07, 1.0, 0.02, [0, 0.6, 0]), steel);
  }
  return grp;
}

// ---------- detailed general model ----------
const BODY = {
  male: { w: 1, h: 1 },
  female: { w: 0.86, h: 0.95 },
  large: { w: 1.25, h: 1.04 },
  big: { w: 1.16, h: 1.02 },
  heavy: { w: 1.38, h: 1 },
  old: { w: 1, h: 0.97 },
  slim: { w: 0.9, h: 1.02 },
};

// When the skinned-character library is loaded, generals come from chars.js (see setRigFactory).
let rigFactory = null;
export function setRigFactory(f) { rigFactory = f; }

// Whether an officer is awakened 覺醒 (js/troops.js AWAKE_LV). Outside a campaign it is read from the level in his
// own entry; the game sets a resolver that reads the level he has reached. A caller may say so outright (opts.awake).
let awakeOf = (gen) => (gen.lv || 1) >= 20;
export function setAwakeResolver(fn) { awakeOf = fn; }
export const genAwake = (gen) => !!awakeOf(gen);

export function buildGeneral(gen, fac, opts = {}) {
  if (opts.awake === undefined) opts = { ...opts, awake: genAwake(gen) };
  if (rigFactory && !opts.procedural) {
    const r = rigFactory(gen, fac, opts);
    if (r) return r;
  }
  const L = gen.look || {};
  const armor = L.armor || fac.color, trim = L.trim || '#c9a14a', clothC = L.cloth || shade(fac.color, -0.3);
  const skin = L.skin || '#e0b08a', hair = L.hair || '#1b1512';
  const build = heavyFit(gen), standard = BODY[L.body] || BODY.male;
  const bd = build ? {w:1.19+.39*build.girth, h:standard.h} : standard;
  const female = L.body === 'female';
  const mounted = opts.mount !== false && L.mount && L.mount !== 'none';
  const root = new THREE.Group();
  const rider = new THREE.Group();
  root.add(rider);
  const armorM = mat(armor, { r: 0.32, m: 0.6 });
  const armorDark = mat(shade(armor, -0.35), { r: 0.4, m: 0.5 });
  const trimM = metal(trim);
  const clothM = cloth(clothC);
  const skinM = skinMat(skin);
  const hairM = mat(hair, { r: 0.55 });
  const all = [];
  const add = (parent, geo, m) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    parent.add(mesh);
    all.push(mesh);
    return mesh;
  };
  const hips = new THREE.Group();
  hips.position.y = 0.95 * bd.h;
  rider.add(hips);
  const leg = (side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.13 * bd.w, 0, 0);
    add(g, box(0.2 * bd.w, 0.52, 0.24, [0, -0.26, 0]), clothM);
    add(g, box(0.19 * bd.w, 0.46, 0.23, [0, -0.68, 0.01]), armorDark);
    add(g, box(0.21 * bd.w, 0.12, 0.34, [0, -0.9, 0.06]), mat('#2a1f18', { r: 0.6 }));
    hips.add(g);
    return g;
  };
  const legL = leg(-1), legR = leg(1);
  const torso = new THREE.Group();
  hips.add(torso);
  if (build) {
    // The lightweight fallback has no skin. Follow the same profile
    // with a turned breastplate and fit its emblem to the front.
    const w=.295+.206*build.girth, top=.259+.079*build.girth+.061*build.power;
    const chest=new THREE.LatheGeometry([
      [w*.74,.02],[w*.9,.096],[w,.22],[w*.986,.316],[w*.91,.426],
      [w*.44+top*.53,.54],[top,.655],[.15,.721]
    ].map(([r,y])=>new THREE.Vector2(r,y)),16);
    const pos=chest.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const t=(.721-pos.getY(i))/.701;
      pos.setZ(i,pos.getZ(i)*.82+(.08+.105*build.girth)*Math.sin(t*2.55));
    }
    chest.computeVertexNormals();
    add(torso,chest,armorM);
    const z=w*.75+(.08+.105*build.girth)*.88;
    add(torso,sph(.092,10,5,[0,.425,z],[-.48,0,0],[1,1,.28]),trimM);
    add(torso,xf(new THREE.TorusGeometry(.095,.014,5,10),[0,.425,z+.01],[-.48,0,0]),trimM);
    add(torso,cyl(w*.9,w*.82,.084,16,[0,.045,.101],[0,0,0],[1,1,.84]),armorDark);
    add(torso,box(.145,.093,.039,[0,.045,w*.75+.1]),trimM);
  } else {
    const chest = box(0.56 * bd.w, 0.62, 0.34, [0, 0.36, 0]);
    {
      const p = chest.attributes.position;
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) > 0.4) p.setX(i, p.getX(i) * (female ? 1.0 : 1.15));
        if (p.getY(i) < 0.2) p.setX(i, p.getX(i) * 0.9);
      }
      chest.computeVertexNormals();
    }
    add(torso, chest, armorM);
    add(torso, box(0.34 * bd.w, 0.28, 0.05, [0, 0.42, 0.18]), trimM);
    add(torso, xf(new THREE.TorusGeometry(0.06, 0.02, 5, 10), [0, 0.42, 0.21]), trimM);
    add(torso, cyl(0.31 * bd.w, 0.3 * bd.w, 0.1, 10, [0, 0.03, 0]), trimM);
    add(torso, box(0.18, 0.16, 0.06, [0, 0.03, 0.19]), mat('#c9a14a', { r: 0.3, m: 0.9, e: '#3a2a00', ei: 0.4 }));
  }
  // skirt plates
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    if (Math.abs(a) > Math.PI * 0.95) continue;
    const pl = add(torso, box(0.2 * bd.w, 0.42, 0.04, [0, -0.2, 0]), i % 2 ? armorM : armorDark);
    pl.position.set(Math.sin(a) * 0.29 * bd.w, -0.0, Math.cos(a) * 0.2);
    pl.rotation.set(0.12, a, 0);
    pl.rotation.order = 'YXZ';
  }
  add(torso, box(0.5 * bd.w, 0.5, 0.05, [0, -0.2, -0.17], [-0.12, 0, 0]), clothM);
  // shoulders
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const pad = add(torso, box(0.3 * bd.w, 0.06, 0.36 - k * 0.04), k === 0 ? trimM : armorM);
      pad.position.set(s * (0.37 * bd.w + k * 0.025), 0.68 - k * 0.07, 0);
      pad.rotation.z = -s * (0.4 + k * 0.08);
    }
  }
  add(torso, cyl(0.15, 0.17, 0.12, 8, [0, 0.72, 0]), armorDark);
  // head
  const head = new THREE.Group();
  head.position.y = 0.84;
  if (build) head.scale.x=build.cheek;
  torso.add(head);
  add(head, sph(0.155, 12, 10, [0, 0.16, 0.0], [0, 0, 0], [female ? 0.92 : 1, 1.12, 1]), skinM);
  const browM = mat(hair, { r: 0.6 });
  const eyeM = mat('#120d0a', { r: 0.3 });
  const whiteM = mat('#f1ece2', { r: 0.4 });
  const lipM = mat(female ? '#b8403e' : shade(skin, -0.35), { r: 0.6 });
  for (const sx of [-1, 1]) {
    add(head, box(0.05, 0.024, 0.012, [sx * 0.056, 0.192, 0.148], [0, sx * 0.25, sx * 0.08]), whiteM);
    add(head, box(0.024, 0.024, 0.014, [sx * 0.052, 0.192, 0.152]), eyeM);
    add(head, box(female ? 0.06 : 0.075, female ? 0.012 : 0.022, 0.02, [sx * 0.058, 0.228, 0.146], [0, sx * 0.2, female ? sx * 0.12 : -sx * 0.32]), browM);
    add(head, box(0.03, 0.06, 0.05, [sx * 0.15, 0.17, 0.0]), skinM);
  }
  add(head, xf(new THREE.ConeGeometry(0.022, 0.07, 4), [0, 0.15, 0.165], [Math.PI / 2 - 0.35, Math.PI / 4, 0]), skinM);
  add(head, box(female ? 0.05 : 0.065, 0.014, 0.012, [0, 0.098, 0.146]), lipM);
  add(head, box(0.1, 0.05, 0.05, [0, 0.07, 0.12]), skinM);
  add(head, sph(0.165, 10, 8, [0, 0.21, -0.035], [0, 0, 0], [1.02, 0.95, 1.0]), hairM).scale.set(1, 1, 1);
  const beard = female ? 'none' : L.beard || 'none';
  if (beard === 'long') {
    add(head, xf(new THREE.ConeGeometry(0.11, 0.75, 8), [0, -0.27, 0.09], [Math.PI + 0.15, 0, 0]), hairM);
    add(head, box(0.2, 0.05, 0.05, [0, 0.11, 0.14]), hairM);
  } else if (beard === 'full') {
    add(head, sph(0.15, 8, 6, [0, 0.03, 0.05], [0, 0, 0], [1.05, 0.9, 0.9]), hairM);
    add(head, cone(0.12, 0.28, 8, [0, -0.13, 0.08], [Math.PI, 0, 0]), hairM);
  } else if (beard === 'short') {
    add(head, sph(0.135, 8, 6, [0, 0.06, 0.04], [0, 0, 0], [1, 0.7, 0.9]), hairM);
  } else if (beard === 'goatee') {
    add(head, cone(0.05, 0.22, 6, [0, -0.02, 0.12], [Math.PI + 0.3, 0, 0]), hairM);
    add(head, box(0.16, 0.03, 0.04, [0, 0.12, 0.14]), hairM);
  }
  const plumeC = L.plume || '#c8261d';
  const plumeM = mat(plumeC, { r: 0.7 });
  // Preserve her silhouette when the skinned asset library is unavailable.
  const helm = female ? (L.helm === 'tiara' ? 'tiara' : 'topknot') : L.helm || 'none';
  const helmMetal = metal(shade(trim, -0.1));
  switch (helm) {
    case 'crown':
      add(head, cyl(0.17, 0.17, 0.12, 12, [0, 0.33, 0]), trimM);
      add(head, box(0.42, 0.025, 0.3, [0, 0.45, 0.02], [-0.1, 0, 0]), mat('#1d1a18', { r: 0.4 }));
      for (let i = -2; i <= 2; i++) add(head, sph(0.018, 5, 4, [i * 0.04, 0.33, 0.2]), mat('#e8d07a', { e: '#7a5a00', ei: 0.6 }));
      add(head, cyl(0.03, 0.03, 0.12, 6, [0, 0.4, 0]), trimM);
      break;
    case 'plume':
      add(head, dome(0.19, [0, 0.245, -0.02], [1, 0.95, 1.05]), helmMetal);
      add(head, cyl(0.2, 0.205, 0.035, 14, [0, 0.25, -0.02]), trimM);
      add(head, box(0.2, 0.16, 0.03, [0, 0.2, -0.17], [0.25, 0, 0]), helmMetal);
      add(head, xf(tube([[0, 0.4, -0.02], [0, 0.62, -0.1], [0, 0.68, -0.32], [0, 0.52, -0.52]], 0.07, 10, 6), [0, 0, 0]), plumeM);
      break;
    case 'pheasant': {
      add(head, dome(0.195, [0, 0.245, -0.02], [1, 0.95, 1.05]), mat('#2a2624', { r: 0.3, m: 0.8 }));
      add(head, cone(0.045, 0.16, 5, [0, 0.43, 0.13], [-0.5, 0, 0]), trimM);
      add(head, cyl(0.205, 0.21, 0.04, 14, [0, 0.25, -0.02]), trimM);
      add(head, box(0.22, 0.18, 0.03, [0, 0.2, -0.17], [0.25, 0, 0]), mat('#2a2624', { r: 0.3, m: 0.8 }));
      const fM = mat('#c23a22', { r: 0.6 });
      for (const s of [-1, 1]) {
        add(head, tube([[s * 0.08, 0.36, 0.04], [s * 0.25, 0.85, 0.0], [s * 0.45, 1.35, -0.25], [s * 0.62, 1.6, -0.7], [s * 0.72, 1.45, -1.1]], 0.035, 24, 5), fM);
      }
      break;
    }
    case 'horned':
      add(head, dome(0.195, [0, 0.245, -0.02], [1, 0.95, 1.05]), helmMetal);
      add(head, cyl(0.205, 0.21, 0.035, 14, [0, 0.25, -0.02]), trimM);
      for (const s of [-1, 1]) add(head, tube([[s * 0.15, 0.3, 0], [s * 0.3, 0.42, 0.02], [s * 0.36, 0.62, -0.02], [s * 0.3, 0.75, -0.06]], 0.045, 10, 6), mat('#e8dcc0', { r: 0.4 }));
      break;
    case 'hood':
      add(head, sph(0.21, 12, 8, [0, 0.2, -0.04], [0, 0, 0], [1, 1.05, 1.1]), cloth(clothC));
      break;
    case 'scholar':
      add(head, box(0.26, 0.2, 0.26, [0, 0.38, -0.01]), mat('#1d1d22', { r: 0.6 }));
      add(head, box(0.3, 0.04, 0.3, [0, 0.29, -0.01]), mat('#3b3b44', { r: 0.6 }));
      add(head, box(0.04, 0.3, 0.12, [0.17, 0.22, -0.12], [0.2, 0, 0.2]), mat('#1d1d22'));
      add(head, box(0.04, 0.3, 0.12, [-0.17, 0.22, -0.12], [0.2, 0, -0.2]), mat('#1d1d22'));
      break;
    case 'bandana':
      add(head, cyl(0.172, 0.172, 0.08, 14, [0, 0.27, 0]), cloth('#e8c21a'));
      add(head, box(0.05, 0.32, 0.03, [0.06, 0.14, -0.18], [0.4, 0, 0.25]), cloth('#e8c21a'));
      add(head, box(0.05, 0.28, 0.03, [-0.05, 0.13, -0.18], [0.5, 0, -0.2]), cloth('#e8c21a'));
      break;
    case 'turban':
      add(head, sph(0.2, 12, 8, [0, 0.29, 0], [0, 0, 0], [1, 0.8, 1]), cloth(L.plume || '#e8c21a'));
      add(head, tor(0.17, 0.04, 6, 14, Math.PI * 2, [0, 0.24, 0], [Math.PI / 2, 0, 0]), cloth(shade(L.plume || '#e8c21a', -0.2)));
      break;
    case 'tribal':
      add(head, cyl(0.175, 0.175, 0.07, 14, [0, 0.27, 0]), cloth('#8a3b1a'));
      for (let i = -3; i <= 3; i++) {
        const f = add(head, box(0.05, 0.42, 0.012), mat(i % 2 ? plumeC : '#f0e6cf', { r: 0.7 }));
        f.position.set(Math.sin(i * 0.3) * 0.16, 0.48, -Math.cos(i * 0.3) * 0.06 - 0.04);
        f.rotation.set(-0.2, 0, -i * 0.22);
      }
      break;
    case 'topknot':
      add(head, sph(0.08, 8, 6, [0, 0.42, -0.04]), hairM);
      add(head, cyl(0.009, 0.009, 0.3, 4, [0, 0.43, -0.04], [0, 0, Math.PI / 2]), trimM);
      if (female) add(head, tube([[0, 0.3, -0.15], [0, 0.0, -0.25], [0, -0.35, -0.2]], 0.07, 8, 6), hairM);
      break;
    case 'tiara':
      add(head, tor(0.165, 0.014, 4, 16, Math.PI * 2, [0, 0.28, 0.01], [Math.PI / 2 - 0.15, 0, 0]), trimM);
      add(head, sph(0.03, 6, 4, [0, 0.31, 0.17]), mat('#ff5d7a', { e: '#ff2050', ei: 0.8 }));
      add(head, tube([[0, 0.3, -0.15], [0, 0.0, -0.27], [0.02, -0.45, -0.22]], 0.09, 8, 6), hairM);
      break;
    case 'cap':
      add(head, sph(0.18, 12, 8, [0, 0.25, -0.01], [0, 0, 0], [1, 0.7, 1]), cloth(clothC));
      break;
    case 'tiger':
      add(head, sph(0.2, 12, 8, [0, 0.24, -0.02], [0, 0, 0], [1, 0.9, 1.1]), mat('#d98a2b', { r: 0.8 }));
      add(head, cone(0.06, 0.12, 5, [0.12, 0.42, -0.02]), mat('#d98a2b'));
      add(head, cone(0.06, 0.12, 5, [-0.12, 0.42, -0.02]), mat('#d98a2b'));
      add(head, box(0.3, 0.03, 0.05, [0, 0.33, 0.16]), mat('#1d1410'));
      break;
    default:
      if (female) add(head, tube([[0, 0.3, -0.15], [0, 0.0, -0.25], [0, -0.4, -0.2]], 0.08, 8, 6), hairM);
      else add(head, sph(0.06, 6, 5, [0, 0.38, -0.05]), hairM);
  }
  // arms
  const arm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * (build ? .393 : .36) * bd.w, .6, 0);
    torso.add(sh);
    add(sh, box(0.15 * bd.w, 0.36, 0.16, [0, -0.18, 0]), clothM);
    const fore = new THREE.Group();
    fore.position.y = -0.36;
    sh.add(fore);
    add(fore, box(0.15 * bd.w, 0.32, 0.16, [0, -0.16, 0]), armorDark);
    add(fore, box(0.17 * bd.w, 0.08, 0.18, [0, -0.04, 0]), trimM);
    add(fore, sph(0.07, 6, 5, [0, -0.36, 0.01]), skinM);
    const hand = new THREE.Group();
    hand.position.set(0, -0.36, 0.02);
    fore.add(hand);
    return { sh, fore, hand };
  };
  const armL = arm(-1), armR = arm(1);
  const wk = L.weapon || 'sword';
  const makeArm = () => officerArm(gen, opts.awake ? [trim] : null) || buildWeapon(wk, { trim });
  const weapon = makeArm();
  armR.hand.add(weapon);
  let weapon2 = null;
  if (wk === 'twin' || wk === 'chakram') {
    weapon2 = makeArm();
    armL.hand.add(weapon2);
  }
  // cape
  let cape = null;
  if (L.cape) {
    const cg = new THREE.PlaneGeometry(0.75 * bd.w, 1.35, 4, 10);
    cg.translate(0, -0.675, 0);
    cape = new THREE.Mesh(cg, mat(L.plume && helm !== 'tribal' ? shade(L.plume, -0.15) : shade(fac.color, -0.15), { r: 0.85, side: THREE.DoubleSide }));
    cape.position.set(0, 0.68, -0.21);
    cape.castShadow = true;
    cape.userData.base = Float32Array.from(cg.attributes.position.array);
    torso.add(cape);
  }
  // mount
  let mount = null;
  if (mounted) {
    mount = L.mount === 'elephant' ? buildElephant(fac, L) : buildHorse(L.horse || '#5a3a22', fac, armor);
    root.add(mount.group);
    rider.position.y = mount.seat;
    legL.rotation.set(-1.2, 0, 0.45);
    legR.rotation.set(-1.2, 0, -0.45);
  }
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const s = opts.scale ?? 1.18;
  root.scale.setScalar(s);
  return {
    root, rider, hips, torso, head, legL, legR, armL, armR, weapon, weapon2, cape, mount, mounted: !!mounted,
    weaponKind: wk,
    height: (mounted ? mount.seat : 0) + 2.0 * bd.h,
    anim: { walk: 0, atk: -1, special: -1 },
  };
}

function buildHorse(coat, fac, armor) {
  const g = new THREE.Group();
  const coatM = mat(coat, { r: 0.55, m: 0.05 });
  const dark = mat('#1a1411', { r: 0.6 });
  const body = new THREE.Group();
  g.add(body);
  const add = (p, geo, m) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    p.add(mesh);
    return mesh;
  };
  add(body, xf(new THREE.CapsuleGeometry(0.34, 1.0, 6, 10), [0, 1.3, 0], [Math.PI / 2, 0, 0]), coatM);
  add(body, sph(0.36, 10, 8, [0, 1.35, -0.45], [0, 0, 0], [1, 1, 1.1]), coatM);
  const neck = new THREE.Group();
  neck.position.set(0, 1.5, 0.6);
  body.add(neck);
  add(neck, box(0.24, 0.7, 0.34, [0, 0.27, 0.12], [0.55, 0, 0]), coatM);
  add(neck, box(0.2, 0.24, 0.58, [0, 0.6, 0.42], [0.3, 0, 0]), coatM);
  add(neck, box(0.07, 0.5, 0.42, [0, 0.47, 0.03], [0.55, 0, 0]), dark);
  add(neck, cone(0.04, 0.12, 4, [0.07, 0.78, 0.25]), coatM);
  add(neck, cone(0.04, 0.12, 4, [-0.07, 0.78, 0.25]), coatM);
  // barding
  const bardM = cloth(shade(fac.color, -0.1));
  add(body, box(0.74, 0.14, 0.72, [0, 1.66, -0.05]), mat('#3a2418', { r: 0.6 }));
  add(body, box(0.05, 0.5, 0.95, [0.37, 1.38, -0.05]), bardM);
  add(body, box(0.05, 0.5, 0.95, [-0.37, 1.38, -0.05]), bardM);
  add(body, box(0.8, 0.05, 0.08, [0, 1.13, -0.05]), metal('#c9a14a'));
  add(body, box(0.6, 0.38, 0.06, [0, 1.42, 0.82], [0.2, 0, 0]), metal(shade(armor, -0.1)));
  const legs = [];
  for (const [x, z, ph] of [[-0.2, 0.55, 0], [0.2, 0.55, 0.6], [-0.2, -0.6, 2.6], [0.2, -0.6, 3.2]]) {
    const lg = new THREE.Group();
    lg.position.set(x, 1.12, z);
    add(lg, cyl(0.08, 0.06, 0.62, 6, [0, -0.31, 0]), coatM);
    add(lg, cyl(0.055, 0.05, 0.45, 6, [0, -0.8, 0]), coatM);
    add(lg, cyl(0.07, 0.075, 0.1, 6, [0, -1.06, 0]), dark);
    body.add(lg);
    legs.push({ g: lg, ph });
  }
  const tail = new THREE.Group();
  tail.position.set(0, 1.5, -0.85);
  add(tail, tube([[0, 0, 0], [0, -0.15, -0.2], [0, -0.6, -0.25]], 0.08, 8, 5), dark);
  body.add(tail);
  return { group: g, body, neck, legs, tail, seat: 0.85, kind: 'horse' };
}

function buildElephant(fac, L) {
  const g = new THREE.Group();
  const grey = mat('#8a8580', { r: 0.9 });
  const add = (p, geo, m) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    p.add(mesh);
    return mesh;
  };
  const body = new THREE.Group();
  g.add(body);
  add(body, sph(1, 14, 10, [0, 2.15, 0], [0, 0, 0], [1.1, 1.0, 1.5]), grey);
  const neck = new THREE.Group();
  neck.position.set(0, 2.55, 1.45);
  body.add(neck);
  add(neck, sph(0.66, 12, 10, [0, 0, 0]), grey);
  add(neck, box(0.06, 0.85, 0.8, [0.62, -0.05, -0.15], [0, 0, -0.2]), grey);
  add(neck, box(0.06, 0.85, 0.8, [-0.62, -0.05, -0.15], [0, 0, 0.2]), grey);
  add(neck, tube([[0, -0.2, 0.5], [0, -0.8, 0.75], [0, -1.4, 0.7], [0, -1.7, 0.9]], 0.18, 12, 7), grey);
  const ivory = mat('#efe6cf', { r: 0.35 });
  add(neck, tube([[0.28, -0.35, 0.5], [0.33, -0.7, 0.85], [0.3, -0.75, 1.2]], 0.08, 8, 6), ivory);
  add(neck, tube([[-0.28, -0.35, 0.5], [-0.33, -0.7, 0.85], [-0.3, -0.75, 1.2]], 0.08, 8, 6), ivory);
  add(neck, box(1.1, 0.5, 0.06, [0, 0.35, 0.45], [-0.3, 0, 0]), metal('#c9a14a'));
  add(body, box(2.1, 0.75, 2.5, [0, 2.6, -0.1]), cloth(fac.color));
  add(body, box(2.15, 0.1, 2.55, [0, 2.25, -0.1]), metal('#c9a14a'));
  add(body, box(1.2, 0.5, 1.3, [0, 3.25, -0.2]), cloth(shade(fac.color, -0.3)));
  const legs = [];
  for (const [x, z, ph] of [[-0.6, 0.85, 0], [0.6, 0.85, Math.PI], [-0.6, -0.85, Math.PI], [0.6, -0.85, 0]]) {
    const lg = new THREE.Group();
    lg.position.set(x, 1.65, z);
    add(lg, cyl(0.3, 0.28, 1.65, 8, [0, -0.82, 0]), grey);
    body.add(lg);
    legs.push({ g: lg, ph });
  }
  const tail = new THREE.Group();
  tail.position.set(0, 2.4, -1.45);
  add(tail, tube([[0, 0, 0], [0, -0.5, -0.15], [0, -1.0, -0.1]], 0.05, 6, 4), grey);
  body.add(tail);
  return { group: g, body, neck, legs, tail, seat: 2.55, kind: 'elephant' };
}

// state: {moving, walk, atk(0..1|-1), special(0..1|-1), dead, deadT, cheer, time, idle}
export function animateGeneral(gm, st, t) {
  if (gm.isRig) { gm.update(st, t); return; }
  const m = st.moving || 0;
  const w = st.walk || 0;
  const sw = Math.sin(w);
  if (gm.mount) {
    const mo = gm.mount;
    const gallop = mo.kind === 'horse' ? 0.8 : 0.35;
    for (const lg of mo.legs) lg.g.rotation.x = Math.sin(w + lg.ph) * gallop * m;
    mo.body.rotation.x = Math.sin(w) * 0.05 * m;
    mo.body.position.y = Math.abs(Math.sin(w)) * 0.12 * m;
    mo.neck.rotation.x = Math.sin(w + 1) * 0.12 * m + Math.sin(t * 1.3) * 0.03;
    mo.tail.rotation.x = 0.3 + Math.sin(t * 2 + w) * 0.15;
    gm.rider.position.y = mo.seat + mo.body.position.y;
  } else {
    gm.legL.rotation.x = sw * 0.7 * m;
    gm.legR.rotation.x = -sw * 0.7 * m;
    gm.hips.position.y = 0.95 + Math.abs(sw) * 0.05 * m;
  }
  gm.torso.rotation.set(Math.sin(t * 1.6) * 0.015, 0, 0);
  // arms
  let rS = -0.2 - sw * 0.3 * m, rF = -0.35, wP = 0.3;
  let lS = -0.2 + sw * 0.3 * m, lF = -0.4;
  const wk = gm.weaponKind;
  const pole = ['glaive', 'halberd', 'spear', 'staff'].includes(wk);
  if (pole) { rS = -0.35; rF = -0.9; wP = 0.75; }
  if (wk === 'fan') { rS = -0.5; rF = -1.2; wP = 0.2; }
  if (wk === 'bow') { lS = -0.3; lF = -0.6; rS = -0.1; }
  if (gm.mounted) { lS = -0.5; lF = -0.7; }
  const a = st.atk ?? -1;
  if (a >= 0) {
    gm.torso.rotation.y = Math.sin(a * Math.PI * 2) * 0.35;
    if (a < 0.35) {
      const k = a / 0.35;
      rS = -0.3 - 2.4 * k;
      rF = -0.5 - 0.4 * k;
      wP = 0.3 - 0.6 * k;
    } else if (a < 0.55) {
      const k = (a - 0.35) / 0.2;
      rS = -2.7 + 2.6 * k;
      rF = -0.9 + 0.6 * k;
      wP = -0.3 + 1.8 * k;
    } else {
      const k = (a - 0.55) / 0.45;
      rS = -0.1 - 0.2 * k;
      rF = -0.3 - 0.1 * k;
      wP = 1.5 - 1.0 * k;
    }
    if (wk === 'bow') { lS = -1.5; lF = 0; rS = -1.5; rF = -1.4 * (1 - a); }
  }
  const sp = st.special ?? -1;
  if (sp >= 0) {
    if (sp < 0.4) {
      const k = sp / 0.4;
      rS = -3.0 * k;
      rF = -0.2;
      wP = -0.5 * k;
      lS = -2.0 * k;
    } else {
      const k = Math.min(1, (sp - 0.4) / 0.3);
      rS = -3.0 + 2.6 * k;
      wP = -0.5 + 2.0 * k;
      gm.torso.rotation.y = Math.sin(k * Math.PI) * 0.8;
    }
  }
  if (st.cheer) {
    rS = -2.9 + Math.sin(t * 6) * 0.15;
    rF = -0.2;
    wP = 0;
  }
  gm.armR.sh.rotation.set(rS, 0, -0.12);
  gm.armR.fore.rotation.set(rF, 0, 0);
  gm.armR.hand.rotation.set(wP - 0.0, 0, 0);
  gm.armL.sh.rotation.set(lS, 0, 0.12);
  gm.armL.fore.rotation.set(lF, 0, 0);
  if (gm.weapon2) gm.armL.hand.rotation.set(wP, 0, 0);
  gm.head.rotation.y = Math.sin(t * 0.7) * 0.15;
  // cape wind
  if (gm.cape) {
    const pos = gm.cape.geometry.attributes.position;
    const base = gm.cape.userData.base;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = -by / 1.35;
      const wave = Math.sin(t * 5 + by * 4 + bx * 3) * 0.06 * k + k * k * (0.25 + m * 0.6);
      pos.setXYZ(i, bx, by + k * k * m * 0.25, -wave);
    }
    pos.needsUpdate = true;
    gm.cape.geometry.computeVertexNormals();
  }
  // death
  if (st.dead) {
    const k = Math.min(1, st.deadT * 1.8);
    gm.root.rotation.x = -k * 1.4;
    gm.root.position.y = -Math.max(0, st.deadT - 4) * 0.3;
  } else {
    gm.root.rotation.x = 0;
  }
}

// ---------- architecture ----------
export function roofGeo(w, d, h, lift = 0.3) {
  const g = new THREE.PlaneGeometry(1, 1, 12, 12);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const r = w > d ? 1 - d / w : 0;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getZ(i) * 2;
    const au = Math.abs(u), av = Math.abs(v);
    const mU = r > 0 ? Math.max(0, (au - r) / (1 - r)) : au;
    const m = Math.max(av, mU);
    let y = h * Math.pow(1 - m, 1.5);
    y += lift * h * Math.pow(au * av, 5) + 0.12 * h * Math.pow(m, 8);
    p.setXYZ(i, u * w / 2, y, v * d / 2);
  }
  g.computeVertexNormals();
  return g;
}

const castleCache = new Map();
function castleGeos(size, kind) {
  const key = size + kind;
  if (castleCache.has(key)) return castleCache.get(key);
  const stone = [], top = [], roof = [], wood = [], gold = [], plaster = [];
  const flags = [];
  const s = 0.75 + size * 0.28;
  const crenel = (x0, z0, x1, z1, y) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.floor(len / 0.45);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      top.push(box(0.22, 0.22, 0.22, [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t]));
    }
  };
  const pavilion = (x, y, z, w, d, hBody, tiers, roofCol = roof) => {
    let yy = y;
    for (let t = 0; t < tiers; t++) {
      const sc = 1 - t * 0.18;
      plaster.push(box(w * sc * 0.82, hBody, d * sc * 0.82, [x, yy + hBody / 2, z]));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) wood.push(box(0.08, hBody, 0.08, [x + sx * w * sc * 0.41, yy + hBody / 2, z + sz * d * sc * 0.41]));
      wood.push(box(w * sc * 0.86, 0.08, d * sc * 0.86, [x, yy + hBody - 0.04, z]));
      roofCol.push(xf(roofGeo(w * sc * 1.25, d * sc * 1.25, hBody * 0.8), [x, yy + hBody, z]));
      gold.push(box(w * sc * 0.3 + 0.1, 0.08, 0.08, [x, yy + hBody + hBody * 0.8, z]));
      yy += hBody + hBody * 0.55;
    }
    return yy;
  };
  if (kind === 'camp') {
    const R = 2.5 * s;
    stone.push(cyl(R + 0.4, R + 0.5, 0.14, 28, [0, 0.07, 0]));
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (Math.abs(a - Math.PI / 2) < 0.2) continue;
      const lx = Math.cos(a) * R, lz = Math.sin(a) * R;
      wood.push(cyl(0.09, 0.11, 1.0 + (i % 3) * 0.12, 5, [lx, 0.55, lz]));
      top.push(cone(0.11, 0.24, 5, [lx, 1.2 + (i % 3) * 0.12, lz]));
    }
    for (const sx of [-1, 1]) {
      wood.push(box(0.25, 2.0, 0.25, [sx * 0.75, 1.0, R]));
      wood.push(box(0.25, 2.0, 0.25, [sx * 0.75, 1.0, R]));
    }
    wood.push(box(1.8, 0.2, 0.3, [0, 1.95, R]));
    const tents = [[-1.3, -0.6, 0.62], [1.3, -0.6, 0.62], [-1.25, 0.95, 0.55], [1.25, 0.95, 0.55], [0, -1.7, 0.55], [-0.6, 1.6, 0.45], [0.6, 1.6, 0.45]];
    for (const [x, z, r] of tents) {
      plaster.push(cone(r, r * 1.35, 8, [x, r * 0.68, z]));
      wood.push(cyl(0.025, 0.025, r * 1.7, 4, [x, r * 0.85, z]));
    }
    pavilion(0, 0.05, -0.1, 1.5, 1.15, 0.55, 1);
    flags.push([0, 1.9, -0.1], [-0.75, 2.3, R], [0.75, 2.3, R]);
  } else if (kind === 'gate') {
    const W = 9 * s, H = 1.6 * s;
    stone.push(box(W, H, 1.2 * s, [0, H / 2, 0]));
    crenel(-W / 2, 0.55 * s, W / 2, 0.55 * s, H + 0.1);
    crenel(-W / 2, -0.55 * s, W / 2, -0.55 * s, H + 0.1);
    for (const sx of [-1, 1]) {
      stone.push(box(1.6 * s, H * 1.4, 1.8 * s, [sx * W / 2, H * 0.7, 0]));
      pavilion(sx * W / 2, H * 1.4, 0, 1.5 * s, 1.5 * s, 0.6 * s, 1);
      flags.push([sx * W / 2, H * 1.4 + 1.6 * s, 0.4]);
    }
    stone.push(box(3 * s, H * 1.2, 1.6 * s, [0, H * 0.6, 0]));
    wood.push(box(1.0 * s, H * 0.7, 1.7 * s, [0, H * 0.35, 0]));
    pavilion(0, H * 1.2, 0, 3.0 * s, 1.6 * s, 0.7 * s, 2);
    flags.push([0, H * 1.2 + 2.6 * s, 0.9 * s]);
  } else {
    const R = 2.4 * s, H = 0.75 + size * 0.2;
    stone.push(box(R * 2 + 0.8, 0.3, R * 2 + 0.8, [0, 0.15, 0]));
    const walls = [[-R, -R, R, -R], [R, -R, R, R], [R, R, -R, R], [-R, R, -R, -R]];
    for (const [x0, z0, x1, z1] of walls) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const ang = Math.atan2(z1 - z0, x1 - x0);
      stone.push(box(len, H, 0.4, [cx, H / 2 + 0.25, cz], [0, -ang, 0]));
      crenel(x0, z0, x1, z1, H + 0.35);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      stone.push(box(0.9, H + 0.5, 0.9, [sx * R, (H + 0.5) / 2 + 0.25, sz * R]));
      pavilion(sx * R, H + 0.75, sz * R, 0.9, 0.9, 0.45, 1);
      if (sz < 0) flags.push([sx * R, H + 1.9, sz * R]);
    }
    stone.push(box(2.0, H + 0.4, 0.9, [0, (H + 0.4) / 2 + 0.25, R]));
    wood.push(box(0.7, H * 0.7, 0.95, [0, H * 0.35 + 0.25, R]));
    pavilion(0, H + 0.65, R, 2.0, 0.95, 0.5, size >= 2 ? 2 : 1);
    // inner keep
    const tiers = size === 3 ? 3 : size === 2 ? 2 : 1;
    stone.push(box(R * 1.1, 0.5, R * 0.9, [0, 0.5, -0.3]));
    pavilion(0, 0.75, -0.3, R * 0.95, R * 0.7, 0.55 + size * 0.12, tiers);
    if (size >= 2) {
      pavilion(-R * 0.55, 0.3, R * 0.25, 1.0, 0.8, 0.45, 1);
      pavilion(R * 0.55, 0.3, R * 0.25, 1.0, 0.8, 0.45, 1);
    }
    flags.push([0, 0.75 + tiers * (0.55 + size * 0.12) * 1.55 + 0.9, -0.3]);
  }
  const res = {
    stone: merge(stone), top: merge(top), roof: merge(roof), wood: merge(wood), gold: merge(gold), plaster: merge(plaster), flags,
  };
  castleCache.set(key, res);
  return res;
}

export function buildCastle(size, kind) {
  const g = castleGeos(size, kind);
  const grp = new THREE.Group();
  const parts = [
    [g.stone, mat('#8e877b', { r: 0.92 })],
    [g.top, mat('#a8a194', { r: 0.9 })],
    [g.roof, mat('#3a414c', { r: 0.55, m: 0.25, side: THREE.DoubleSide })],
    [g.wood, mat('#8d2a1d', { r: 0.6 })],
    [g.gold, metal('#d0a54a')],
    [g.plaster, mat('#e8dfcc', { r: 0.9 })],
  ];
  for (const [geo, m] of parts) {
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grp.add(mesh);
  }
  return { group: grp, flagSpots: g.flags };
}

let flagGeo = null;
export function makeFlag(material, w = 1.0, h = 0.65) {
  if (!flagGeo) {
    flagGeo = new THREE.PlaneGeometry(1, 1, 8, 4);
    flagGeo.translate(0.5, 0, 0);
  }
  const grp = new THREE.Group();
  const pole = new THREE.Mesh(cyl(0.03, 0.03, h * 2.6, 5, [0, -h * 0.65, 0]), mat('#3b2a1c'));
  const f = new THREE.Mesh(flagGeo, material);
  f.scale.set(w, h, 1);
  f.position.set(0.02, h * 0.1, 0);
  f.castShadow = true;
  grp.add(pole, f);
  return grp;
}

// Tree library for instancing
export function treeGeos() {
  return {
    pine: merge([cone(0.9, 1.6, 7, [0, 1.6, 0]), cone(0.7, 1.4, 7, [0, 2.4, 0]), cone(0.45, 1.1, 7, [0, 3.1, 0])]),
    broad: merge([xf(new THREE.IcosahedronGeometry(1.05, 0), [0, 2.0, 0], [0.3, 0.5, 0], [1, 0.85, 1]), xf(new THREE.IcosahedronGeometry(0.7, 0), [0.5, 2.5, 0.2])]),
    trunk: cyl(0.12, 0.18, 1.4, 5, [0, 0.7, 0]),
    bamboo: merge([cyl(0.05, 0.06, 3.2, 4, [0, 1.6, 0]), cyl(0.05, 0.06, 2.8, 4, [0.25, 1.4, 0.1]), cyl(0.05, 0.06, 3.0, 4, [-0.2, 1.5, -0.15]), xf(new THREE.IcosahedronGeometry(0.6, 0), [0, 3.0, 0], [0, 0, 0], [0.8, 1.2, 0.8])]),
  };
}

// Collapse a model hierarchy into one vertex-coloured mesh (cheap map tokens).
const _wm = new THREE.Matrix4(), _inv = new THREE.Matrix4();
export function bakeModel(root, extra = {}) {
  root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  const geos = [];
  const glow = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.noBake) return;
    const m = o.material;
    if (m.map) return;
    // copy to float32 (quantized/normalized attributes would clip when transformed in place)
    const f32 = (attr) => {
      const arr = new Float32Array(attr.count * attr.itemSize);
      for (let i = 0; i < attr.count; i++) for (let k = 0; k < attr.itemSize; k++) arr[i * attr.itemSize + k] = attr.getComponent(i, k);
      return new THREE.BufferAttribute(arr, attr.itemSize);
    };
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', f32(o.geometry.attributes.position));
    if (o.geometry.attributes.normal) g.setAttribute('normal', f32(o.geometry.attributes.normal));
    if (o.geometry.index) g.setIndex(o.geometry.index.clone());
    g = g.index ? g.toNonIndexed() : g;
    if (!g.attributes.normal) g.computeVertexNormals();
    _wm.multiplyMatrices(_inv, o.matrixWorld);
    g.applyMatrix4(_wm);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const c = m.color || new THREE.Color(1, 1, 1);
    const e = m.emissive && m.emissiveIntensity > 1 ? m.emissive : null;
    for (let i = 0; i < n; i++) {
      col[i * 3] = e ? Math.min(1, c.r + e.r) : c.r;
      col[i * 3 + 1] = e ? Math.min(1, c.g + e.g) : c.g;
      col[i * 3 + 2] = e ? Math.min(1, c.b + e.b) : c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geos.push(g);
    void glow;
  });
  const merged = mergeGeometries(geos);
  const mesh = new THREE.Mesh(merged, extra.material || bakedMat());
  mesh.castShadow = true;
  return mesh;
}
let _bakedMat = null;
export function bakedMat() {
  if (!_bakedMat) _bakedMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide });
  return _bakedMat;
}

// Castle geometry placed in world space, grouped by material, for merging across cities.
export function castleParts(size, kind) {
  const g = castleGeos(size, kind);
  return { stone: g.stone, top: g.top, roof: g.roof, wood: g.wood, gold: g.gold, plaster: g.plaster, flags: g.flags };
}
let castleTex = null;
// Optional textured castle surfaces: {stone, roof, wood, plaster} each -> (baseMat) => Material
export function setCastleTextures(f) { castleTex = f; }
export const CASTLE_MATS = () => {
  const base = {
    stone: mat('#8e877b', { r: 0.92 }),
    top: mat('#a8a194', { r: 0.9 }),
    roof: mat('#3a414c', { r: 0.55, m: 0.25, side: THREE.DoubleSide }),
    wood: mat('#8d2a1d', { r: 0.6 }),
    gold: metal('#d0a54a'),
    plaster: mat('#e8dfcc', { r: 0.9 }),
  };
  if (!castleTex) return base;
  return { ...base, ...castleTex(base) };
};
