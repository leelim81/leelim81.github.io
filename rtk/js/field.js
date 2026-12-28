// The battlefield remembers the fight. One painted layer over the ground records where armies marched (trampled
// earth), where men fell (blood) and where specials struck (scorch); dropped arms and spent arrows stay where
// they fell. None of it touches the simulation: it only draws.
//
// Nothing here may blink (the owner, 28 December 2026: "when a lot of soldiers die, the blood and weapons on the floor
// sometimes flicker"). tools/field-check.cjs measures it. Four rules follow:
//   1. An arm lying on the ground is never drawn thinner than a pixel and a half. It is made wider and as much fainter,
//      so it covers what it should: a spear shaft is half a pixel wide from the battle camera, and a pile of them
//      sparkled with every step of the camera (`lain`).
//   2. They are drawn one after another in a fixed order and write no depth: two that lie across each other at the
//      same height took turns.
//   3. A pool that is full lets its oldest go ahead of time, and they fade. One used to vanish for each that fell. When
//      more come down at once than there is room for (six companies of archers), the newcomers go without: one arrow of a
//      volley that leaves nothing in the ground is not seen, one that is gone from where it stood is.
//   4. Blood, earth and scorch each have a channel of the map, and a channel only ever grows: feet do not paint over
//      blood that the next man's death paints red again. What is new comes in over a fifth of a second.
// The map is painted here, into plain numbers, and not on a canvas: each browser hands a canvas to the graphics chip in
// its own way (js/upload.js), and this is to look the same in every one of them and in the Steam build.
import * as THREE from 'three';
import { Engine } from './engine.js';

// what each channel of the map looks like, laid over each other in this order
const EARTH = [98, 78, 52], BLOOD = [118, 18, 12], SCORCH = [26, 21, 17];
const linear = ([r, g, b]) => { const c = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); return `vec3(${[c.r, c.g, c.b].map((x) => x.toFixed(5))})`; };
/** GLSL: the map's three amounts (red: blood, green: earth, blue: scorch) as a colour and how much of it. */
export const WEAR = `
  vec4 wearOf(vec3 w) {
    vec4 c = vec4(${linear(EARTH)}, 1.0) * w.g; // (its colour times its amount, as each is laid over the last)
    c = c * (1.0 - w.r) + vec4(${linear(BLOOD)}, 1.0) * w.r;
    c = c * (1.0 - w.b) + vec4(${linear(SCORCH)}, 1.0) * w.b;
    return vec4(c.rgb / max(c.a, 0.0001), c.a);
  }`;

// each kind of mark: how much of each channel it adds, and how far out it is at nearly its full strength
const MARKS = { tread: [0, 1, 0, 0.15], blood: [1, 0, 0, 0.45], scorch: [0, 0, 1, 0.35], mud: [0, 1, 0.35, 0.3] };

function box(w, h, d, x, y, z, col) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = col[0]; a[i * 3 + 1] = col[1]; a[i * 3 + 2] = col[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  // (each corner knows the middle and the half-size of its box, so the box can be made wider: see lain)
  g.setAttribute('aMid', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [x, y, z][i % 3]), 3));
  g.setAttribute('aHalf', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [w / 2, h / 2, d / 2][i % 3]), 3));
  return g;
}
function join(list) {
  let n = 0, k = 0;
  for (const g of list) { n += g.attributes.position.count; k += g.index.count; }
  const out = new THREE.BufferGeometry(), idx = new Uint16Array(k);
  for (const name of ['position', 'normal', 'color', 'aMid', 'aHalf']) {
    const a = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(a, 3));
  }
  let o = 0, io = 0;
  for (const g of list) {
    for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.array[i] + o;
    o += g.attributes.position.count;
    g.dispose();
  }
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// What the arms on the ground are made of. No side of a box is drawn narrower than `least` pixels: it is widened to that,
// and is as much fainter as it now covers more (the box's face toward the eye before, over the same after). Its foot
// stays where it lies. `aHere`: 1 while it lies there, falling to 0 as it goes.
// Its outline is softened here as well, over one pixel, and not left to the picture's samples: a chip that takes one
// sample a pixel (the low setting, an ARM Surface) draws it as smoothly as one that takes four. A side of a face is
// part of the outline when the face that meets it there is turned away: vPlus and vMinus say so for each axis.
function lain(tall, least) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTall = tall; // the picture's height in pixels
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aMid, aHalf; attribute float aHere; uniform float uTall; varying float vCover; varying vec3 vAt, vPlus, vMinus;
        float faceOf(vec3 v, vec3 h) { return v.x * h.y * h.z + v.y * h.x * h.z + v.z * h.x * h.y; }`)
      .replace('#include <beginnormal_vertex>', `
        vec3 objectNormal = normal, laid = position;
        vCover = 0.0; vAt = vPlus = vMinus = vec3(0.0);
        #ifdef USE_INSTANCING
          float k = length(instanceMatrix[1].xyz);
          if (k > 0.001 && aHere > 0.0) {
            mat3 own = mat3(instanceMatrix) / k; // (v * own: a direction of the field in the box's own axes)
            vec3 at = (modelMatrix * instanceMatrix * vec4(aMid, 1.0)).xyz;
            float pixel = 2.0 * max(0.1, -(viewMatrix * vec4(at, 1.0)).z) / (projectionMatrix[1][1] * uTall) / k;
            vec3 wide = max(aHalf, vec3(${(least / 2).toFixed(3)} * pixel)), v = abs(normalize(cameraPosition - at) * own);
            vCover = aHere * clamp(faceOf(v, aHalf) / max(faceOf(v, wide), 1e-9), 0.0, 1.0);
            vec3 drawn = wide + 0.5 * pixel, mid = aMid + vec3(0.0, drawn.y - aHalf.y, 0.0); // (half the soft edge lies outside)
            vAt = sign(position - aMid);
            laid = mid + vAt * drawn;
            vec3 from = (cameraPosition - (modelMatrix * instanceMatrix * vec4(mid, 1.0)).xyz) * own / k;
            vec3 side = 1.0 - step(0.5, abs(normal)); // (not across the face itself)
            vPlus = side * step(from, drawn); vMinus = side * step(-from, drawn);
            // too small for its faces to be told apart: one shade, that of the ground it lies on
            vec3 real = aHalf / wide;
            vec3 lit = mix(vec3(0.0, 1.0, 0.0) * own, normal, min(real.x, min(real.y, real.z)));
            objectNormal = lit / max(length(lit), 0.001); // (a face turned down can meet nothing halfway)
          }
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = laid;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vCover; varying vec3 vAt, vPlus, vMinus;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 edge = clamp((1.0 - abs(vAt)) / max(fwidth(vAt), vec3(0.0001)), 0.0, 1.0);
        edge = mix(vec3(1.0), edge, mix(vMinus, vPlus, step(0.0, vAt)));
        diffuseColor.a *= vCover * edge.x * edge.y * edge.z;`);
  };
  m.customProgramCacheKey = () => 'lain' + least;
  return m;
}

const WOOD = [0.36, 0.25, 0.15], IRON = [0.62, 0.63, 0.66], WHITE = [1, 1, 1], FLETCH = [0.66, 0.62, 0.54];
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
    this.w = W; this.h = W / 2;
    this.map = new Uint8Array(this.w * this.h * 4);
    this.kx = W / (2 * hx); this.kz = (W / 2) / (2 * hz);
    // It goes to the chip by turns as two pictures. The one that is not showing takes what is new, then the ground
    // passes over to it: `mix` 0 shows the first, 1 the second.
    this.texs = [0, 1].map(() => {
      const t = new THREE.DataTexture(this.map, this.w, this.h); // (amounts, not colours: no colour space)
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
      t.anisotropy = low ? 1 : 4;
      return t;
    });
    this.mix = { value: 0 }; this.to = 0;
    if (plane) {
      const geo = new THREE.PlaneGeometry(2 * hx, 2 * hz);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshLambertMaterial({ map: this.texs[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { tWear2: { value: this.texs[1] }, uWearMix: this.mix });
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tWear2; uniform float uWearMix;${WEAR}`)
          .replace('#include <map_fragment>', 'diffuseColor *= wearOf(mix(texture2D(map, vMapUv).rgb, texture2D(tWear2, vMapUv).rgb, uWearMix));');
      };
      mat.customProgramCacheKey = () => 'wear-sheet';
      this.layer = new THREE.Mesh(geo, mat);
      this.layer.position.y = 0.03;
      this.layer.receiveShadow = true;
      this.layer.renderOrder = -0.6;
      scene.add(this.layer);
    }
    // things left lying about
    this.tall = { value: 800 };
    const dm = lain(this.tall, 1.6), N = low ? 150 : 220;
    this.pools = {};
    for (const k of Object.keys(SHAPES)) {
      const n = k === 'arrow' ? (low ? 480 : 640) : N, geo = SHAPES[k](), here = new Float32Array(n);
      geo.setAttribute('aHere', new THREE.InstancedBufferAttribute(here, 1).setUsage(THREE.DynamicDrawUsage));
      const m = new THREE.InstancedMesh(geo, dm, n);
      m.count = 0;
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.renderOrder = -0.5; // the first of all that is seen through: under water, rings, smoke and light
      m.onBeforeRender = (r) => { this.tall.value = r.getRenderTarget()?.height || r.domElement.height; };
      // (tinted from the start: the first shield to fall would have a shader built in the middle of the fight)
      if (k === 'shield') for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(0x8a7a5a));
      scene.add(m);
      // spare: how many places ahead of the next one are being cleared (a volley of arrows lands at once)
      this.pools[k] = { mesh: m, n, i: 0, used: 0, here, stay: new Uint8Array(n), spare: Math.round(n * (k === 'arrow' ? 0.4 : low ? 0.3 : 0.2)), busy: false };
    }
    this.m4 = new THREE.Matrix4(); this.m0 = new THREE.Matrix4().makeScale(0, 0, 0); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.col = new THREE.Color();
    this.reset();
  }

  /** What the ground's own material needs to show the map (js/materials.js groundMaterial). */
  get wear() { return { texs: this.texs, mix: this.mix, glsl: WEAR, hx: this.hx, hz: this.hz }; }

  reset() {
    this.map.fill(0);
    for (const t of this.texs) t.needsUpdate = true;
    this.mix.value = this.to = 0;
    this.dirty = false; this.painted = 0;
    for (const p of Object.values(this.pools)) { p.i = 0; p.used = 0; p.mesh.count = 0; p.here.fill(0); p.stay.fill(0); p.busy = false; }
  }

  // a soft round mark: it adds to its own channels, less the more there is already, and leaves the others alone
  // (the first row of the map is the near edge of the field: a picture's rows go to the chip from the bottom up)
  paint(kind, x, z, r, a) {
    if (Math.abs(x) > this.hx + r || Math.abs(z) > this.hz + r) return;
    const { map, w, h } = this, [R, G, B, hard] = MARKS[kind];
    const px = (x + this.hx) * this.kx - 0.5, pz = (this.hz - z) * this.kz - 0.5, rx = r * this.kx, rz = r * this.kz;
    const x0 = Math.max(0, Math.ceil(px - rx)), x1 = Math.min(w - 1, Math.floor(px + rx)), z0 = Math.max(0, Math.ceil(pz - rz)), z1 = Math.min(h - 1, Math.floor(pz + rz));
    for (let j = z0; j <= z1; j++) {
      const dz = (j - pz) / rz, dz2 = dz * dz;
      for (let i = x0, o = (j * w + x0) * 4; i <= x1; i++, o += 4) {
        const dx = (i - px) / rx, d2 = dx * dx + dz2;
        if (d2 >= 1) continue;
        const d = Math.sqrt(d2), k = a * (d < hard ? 1 - 0.15 * d / hard : 0.85 * (1 - d) / (1 - hard));
        if (R) map[o] += Math.round((255 - map[o]) * k * R);
        if (G) map[o + 1] += Math.round((255 - map[o + 1]) * k * G);
        if (B) map[o + 2] += Math.round((255 - map[o + 2]) * k * B);
      }
    }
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
    if (!p || p.here[p.i] > 0.02) return; // the oldest is not gone yet: this one does without (rule 3)
    this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ'));
    this.m4.compose(this.v.set(x, y, z), this.q, this.s.set(scale, scale, scale));
    p.mesh.setMatrixAt(p.i, this.m4);
    if (kind === 'shield') { p.mesh.setColorAt(p.i, color ? this.col.set(color).multiplyScalar(0.8) : this.col.set(0x8a7a5a)); p.mesh.instanceColor.needsUpdate = true; }
    // an arrow was seen to fly there; a man's arms come to rest as he falls
    p.here[p.i] = kind === 'arrow' ? 1 : 0; p.stay[p.i] = 1; p.busy = true;
    p.i = (p.i + 1) % p.n; // the oldest is replaced once the pool is full,
    p.used = Math.min(p.n, p.used + 1);
    p.stay[(p.i + p.spare - 1) % p.n] = 0; // and has begun to go long before that
    p.mesh.geometry.attributes.aHere.needsUpdate = true;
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

  /** Arrows throw a shadow only where the shadow map is fine enough to hold one (from the battle camera it was specks). */
  shade(texel) { this.pools.arrow.mesh.castShadow = texel < 0.07 && Engine.qualityName !== 'low'; }

  update(dt) {
    // the ground passes over to the picture with the newest marks; when it has, the other may take the next ones
    const m = this.mix, step = dt / 0.2;
    if (m.value !== this.to) m.value = this.to ? Math.min(1, m.value + step) : Math.max(0, m.value - step);
    else if (this.dirty) { this.dirty = false; this.to = 1 - this.to; this.texs[this.to].needsUpdate = true; }
    for (const p of Object.values(this.pools)) {
      if (!p.busy) continue;
      p.busy = false;
      for (let i = 0; i < p.used; i++) {
        const h = p.here[i], to = p.stay[i];
        if (h === to) continue;
        p.busy = true;
        p.here[i] = to ? Math.min(1, h + dt / 0.25) : Math.max(0, h - dt / 1.2);
        if (!p.here[i] && !to) { p.mesh.setMatrixAt(i, this.m0); p.mesh.instanceMatrix.needsUpdate = true; } // (nor a shadow of it)
      }
      if (p.busy) p.mesh.geometry.attributes.aHere.needsUpdate = true;
    }
  }

  dispose() {
    if (this.layer) { this.scene.remove(this.layer); this.layer.geometry.dispose(); this.layer.material.dispose(); }
    for (const t of this.texs) t.dispose();
    let mat = null;
    for (const p of Object.values(this.pools)) { this.scene.remove(p.mesh); p.mesh.geometry.dispose(); mat = p.mesh.material; p.mesh.dispose(); }
    mat?.dispose();
  }
}
