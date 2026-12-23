// The battlefield remembers the fight. One painted layer over the ground records where armies marched (trampled
// earth), where men fell (blood) and where specials struck (scorch); dropped arms and spent arrows stay where
// they fell. None of it touches the simulation: it only draws.
import * as THREE from 'three';
import { Engine } from './engine.js';
import { WEBKIT } from './upload.js';

const TREAD = [98, 78, 52], BLOOD = [118, 18, 12], SCORCH = [26, 21, 17], MUD = [72, 56, 38];

// a soft round stamp of one colour, drawn once and reused
function stamp(rgb, hard = 0.25) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`);
  gr.addColorStop(hard, `rgba(${rgb},0.85)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function box(w, h, d, x, y, z, col) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = col[0]; a[i * 3 + 1] = col[1]; a[i * 3 + 2] = col[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
function join(list) {
  let n = 0, k = 0;
  for (const g of list) { n += g.attributes.position.count; k += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint16Array(k);
  let o = 0, io = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
    for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.array[i] + o;
    o += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

const WOOD = [0.36, 0.25, 0.15], IRON = [0.62, 0.63, 0.66], WHITE = [1, 1, 1], FLETCH = [0.85, 0.82, 0.74];
// each lies along +z on the ground; the shield is tinted per instance with its army's colour
const SHAPES = {
  spear: () => join([box(0.05, 0.05, 2.3, 0, 0.03, 0, WOOD), box(0.09, 0.03, 0.34, 0, 0.03, 1.3, IRON)]),
  sword: () => join([box(0.07, 0.02, 0.85, 0, 0.02, 0.2, IRON), box(0.26, 0.04, 0.06, 0, 0.02, -0.24, WOOD), box(0.05, 0.05, 0.2, 0, 0.02, -0.36, WOOD)]),
  shield: () => join([box(0.62, 0.06, 0.82, 0, 0.04, 0, WHITE), box(0.16, 0.1, 0.16, 0, 0.07, 0, IRON)]),
  // an arrow standing in the ground: shaft along +y from the origin, fletching at the top
  arrow: () => join([box(0.025, 0.72, 0.025, 0, 0.36, 0, WOOD), box(0.09, 0.16, 0.012, 0, 0.66, 0, FLETCH), box(0.012, 0.16, 0.09, 0, 0.66, 0, FLETCH)]),
};
// what a fallen soldier of each kind leaves behind
const DROPS = { spear: ['spear'], cavalry: ['spear'], sword: ['sword'], shield: ['shield', 'sword'], archer: ['sword'], taoist: [], beast: ['spear'] };

export class Battlefield {
  // hx, hz: half-size of the ground the layer covers. plane: draw it as its own sheet over the ground (only when
  // the ground's own material cannot take the map: see groundMaterial(wear) in materials.js)
  constructor(scene, hx, hz, plane = true) {
    this.scene = scene;
    this.hx = hx; this.hz = hz;
    const low = Engine.qualityName === 'low';
    const W = low ? 512 : Engine.qualityName === 'high' ? 2048 : 1024;
    this.cv = document.createElement('canvas');
    this.cv.width = W; this.cv.height = W / 2;
    this.g = this.cv.getContext('2d', { willReadFrequently: WEBKIT }); // (it is sent again and again, and read first there: js/upload.js)
    this.kx = W / (2 * hx); this.kz = (W / 2) / (2 * hz);
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = low ? 1 : 4;
    this.stamps = { tread: stamp(TREAD, 0.15), blood: stamp(BLOOD, 0.45), scorch: stamp(SCORCH, 0.35), mud: stamp(MUD, 0.3) };
    if (plane) {
      const geo = new THREE.PlaneGeometry(2 * hx, 2 * hz);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshLambertMaterial({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      this.layer = new THREE.Mesh(geo, mat);
      this.layer.position.y = 0.03;
      this.layer.receiveShadow = true;
      this.layer.renderOrder = 1;
      scene.add(this.layer);
    }
    // things left lying about
    const dm = new THREE.MeshLambertMaterial({ vertexColors: true });
    const N = low ? 90 : 220;
    this.pools = {};
    for (const k of Object.keys(SHAPES)) {
      const n = k === 'arrow' ? (low ? 160 : 520) : N;
      const m = new THREE.InstancedMesh(SHAPES[k](), dm, n);
      m.count = 0;
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.castShadow = k === 'arrow' && !low;
      scene.add(m);
      this.pools[k] = { mesh: m, n, i: 0, used: 0 };
    }
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.col = new THREE.Color();
    this.dirty = false; this.t = 0; this.painted = 0;
  }

  reset() {
    this.g.clearRect(0, 0, this.cv.width, this.cv.height);
    this.tex.needsUpdate = true;
    this.dirty = false; this.painted = 0;
    for (const p of Object.values(this.pools)) { p.i = 0; p.used = 0; p.mesh.count = 0; }
  }

  paint(kind, x, z, r, a) {
    if (Math.abs(x) > this.hx + r || Math.abs(z) > this.hz + r) return;
    const g = this.g, px = (x + this.hx) * this.kx, pz = (z + this.hz) * this.kz, rx = r * this.kx, rz = r * this.kz;
    g.globalAlpha = a;
    g.drawImage(this.stamps[kind], px - rx, pz - rz, rx * 2, rz * 2);
    this.dirty = true;
    this.painted++;
  }
  // feet and hooves wear the grass down to earth; called a few times a second per moving body of men
  tread(x, z, r = 1.2, a = 0.05) { this.paint('tread', x, z, r, a); }
  // where a soldier fell
  blood(x, z, big = false) {
    const n = big ? 4 : 2;
    for (let i = 0; i < n; i++) this.paint('blood', x + (Math.random() - 0.5) * (big ? 2.4 : 0.9), z + (Math.random() - 0.5) * (big ? 2.4 : 0.9), (big ? 1.3 : 0.55) * (0.6 + Math.random() * 0.8), 0.42);
  }
  // fire, thunder and the great blows leave the ground black
  scorch(x, z, r = 4, a = 0.55) {
    this.paint('scorch', x, z, r, a);
    for (let i = 0; i < 5; i++) { const t = Math.random() * 6.283, d = r * (0.5 + Math.random() * 0.6); this.paint('scorch', x + Math.cos(t) * d, z + Math.sin(t) * d, r * 0.35, a * 0.7); }
  }
  // churned earth where a charge struck home or a body was thrown down
  churn(x, z, r = 2.2) { this.paint('mud', x, z, r, 0.45); }

  put(kind, x, y, z, rx, ry, rz, scale = 1, color = null) {
    const p = this.pools[kind];
    if (!p) return;
    this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ'));
    this.m4.compose(this.v.set(x, y, z), this.q, this.s.set(scale, scale, scale));
    p.mesh.setMatrixAt(p.i, this.m4);
    if (kind === 'shield') { p.mesh.setColorAt(p.i, color ? this.col.set(color).multiplyScalar(0.8) : this.col.set(0x8a7a5a)); p.mesh.instanceColor.needsUpdate = true; }
    p.i = (p.i + 1) % p.n; // the oldest is replaced once the pool is full
    p.used = Math.min(p.n, p.used + 1);
    p.mesh.count = p.used;
    p.mesh.instanceMatrix.needsUpdate = true;
  }
  // a soldier of this troop type falls here: his arms stay on the ground
  drop(type, x, z, color) {
    for (const k of DROPS[type] || []) {
      if (Math.random() < 0.35) continue;
      this.put(k, x + (Math.random() - 0.5) * 1.4, 0.02, z + (Math.random() - 0.5) * 1.4, 0, Math.random() * 6.283, 0, 0.9 + Math.random() * 0.25, color);
    }
  }
  // a spent arrow stands in the ground, leaning back along the way it came (dx, dz: its direction of flight)
  arrow(x, z, dx, dz) {
    const yaw = Math.atan2(dx, dz);
    this.put('arrow', x + (Math.random() - 0.5) * 0.8, -0.08, z + (Math.random() - 0.5) * 0.8, -(0.45 + Math.random() * 0.5), yaw, (Math.random() - 0.5) * 0.3, 0.9 + Math.random() * 0.3);
  }

  update(dt) {
    this.t += dt;
    if (this.dirty && this.t > 0.22) { this.t = 0; this.dirty = false; this.tex.needsUpdate = true; }
  }

  dispose() {
    if (this.layer) { this.scene.remove(this.layer); this.layer.geometry.dispose(); this.layer.material.dispose(); }
    this.tex.dispose();
    let mat = null;
    for (const p of Object.values(this.pools)) { this.scene.remove(p.mesh); p.mesh.geometry.dispose(); mat = p.mesh.material; p.mesh.dispose(); }
    mat?.dispose();
  }
}
