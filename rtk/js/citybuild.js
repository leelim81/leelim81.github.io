// What each city has built, drawn on the campaign map around its castle (築 Build: farms, markets and walls).
//
//   Farms  (田) one crop field per level, in a patchwork on the city's front-left: golden wheat in the north,
//                green rice paddies in the south.
//   Markets (市) one market stall per level on the front-right, each under a red, blue or ochre awning.
//   Walls  (城) one stone watchtower per level of walls, standing on the city's ring, flying the owner's colour.
//
// Every city reserves a spot for all five levels of each kind once, so building one more adds a piece and never
// moves the others. Spots keep clear of roads, rivers, the castle's ring and the neighbouring cities.
// The whole map costs eight draw calls, whatever is built. tools/city-build-check.mjs checks the layouts.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const MAX_LV = 5;
export const KINDS = ['fort', 'farm', 'market'];
// sizes at castle scale 1, in map units: w along the ring, d across it
export const SIZE = { farm: { w: 1.3, d: 0.8 }, market: { w: 0.72, d: 0.58 }, fort: { w: 0.7, d: 0.7 } };
export const RING_R = 3.4; // the faction ring drawn round each castle (3.2-3.6)
export const BAND_IN = 3.72; // buildings start just outside the ring
export const ROAD_HW = 0.21 + 0.12; // half a road ribbon and a margin
export const GAP = 0.06; // between two pieces

// ---------- roads (shared with the map so both draw the same curve) ----------
// A road from city A to B as the map lays it: a Catmull-Rom curve bowed sideways by two random offsets.
export function roadCurve(ax, az, bx, bz, rnd) {
  const lerp = (a, b, t) => a + (b - a) * t;
  const len = Math.hypot(bx - ax, bz - az);
  const nx = -(bz - az) / len, nz = (bx - ax) / len;
  const off1 = (rnd() - 0.5) * len * 0.16, off2 = (rnd() - 0.5) * len * 0.12;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(ax, 0, az),
    new THREE.Vector3(lerp(ax, bx, 0.33) + nx * off1, 0, lerp(az, bz, 0.33) + nz * off1),
    new THREE.Vector3(lerp(ax, bx, 0.66) + nx * off2, 0, lerp(az, bz, 0.66) + nz * off2),
    new THREE.Vector3(bx, 0, bz),
  ]);
}

// ---------- geometry helpers (pure, 2D on the ground plane) ----------
// An oriented box: centre x,z, angle a (its local x axis runs along the ring), half sizes hw, hd.
const axes = (b) => [[Math.cos(b.a), -Math.sin(b.a)], [Math.sin(b.a), Math.cos(b.a)]];
export function corners(b) {
  const [u, v] = axes(b);
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([s, t]) => [b.x + u[0] * b.hw * s + v[0] * b.hd * t, b.z + u[1] * b.hw * s + v[1] * b.hd * t]);
}
export function boxesOverlap(A, B, pad = 0) {
  const ca = corners(A), cb = corners(B);
  for (const ax of [...axes(A), ...axes(B)]) {
    const pa = ca.map((p) => p[0] * ax[0] + p[1] * ax[1]), pb = cb.map((p) => p[0] * ax[0] + p[1] * ax[1]);
    if (Math.max(...pa) + pad <= Math.min(...pb) || Math.max(...pb) + pad <= Math.min(...pa)) return false;
  }
  return true;
}
// distance from a point to an oriented box (0 inside)
export function pointBoxDist(px, pz, b) {
  const [u, v] = axes(b);
  const dx = px - b.x, dz = pz - b.z;
  const lx = Math.abs(dx * u[0] + dz * u[1]) - b.hw, lz = Math.abs(dx * v[0] + dz * v[1]) - b.hd;
  return Math.hypot(Math.max(lx, 0), Math.max(lz, 0));
}
// distance from a polyline [[x,z]...] to an oriented box, sampled every 0.1 units
export function lineBoxDist(pts, b) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1));
    for (let k = 0; k <= n; k++) best = Math.min(best, pointBoxDist(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, b));
  }
  return best;
}

// ---------- layout (pure) ----------
// city: { x, z }; opt: { ks (castle scale), nearest (distance to the closest other city),
//   lines: [{ pts: [[x,z]...], hw }] (roads and rivers near the city) }
// Returns { fort: [box...], farm: [...], market: [...], band: [rIn, rOut] }, five spots per kind at most,
// in the order they are built. A box is { x, z, a, hw, hd }.
export function cityLayout(city, opt) {
  const ks = opt.ks ?? 1;
  const rIn = BAND_IN * ks;
  const rOut = Math.min(rIn + 1.45 * ks, opt.nearest / 2 - 0.1);
  const fit = Math.max(0.55, Math.min(1, (rOut - rIn) / (SIZE.farm.d * ks + 0.12)));
  const lines = (opt.lines || []).filter((l) => l.pts.length > 1);
  const clear = (b, extra = 0) => lines.every((l) => lineBoxDist(l.pts, b) > l.hw + extra);
  const out = { fort: [], farm: [], market: [], band: [rIn, rOut], fit };
  const at = (a, r, s) => ({ x: city.x + Math.sin(a) * r, z: city.z + Math.cos(a) * r, a, hw: s.w / 2, hd: s.d / 2 });
  const inBand = (b) => corners(b).every(([x, z]) => { const d = Math.hypot(x - city.x, z - city.z); return d >= rIn - 1e-6 && d <= rOut + 1e-6; });
  const free = (b, placed) => placed.every((o) => !boxesOverlap(b, o, GAP));
  // walls: towers on the ring, spread round it; the first ones built face the camera
  const ts = { w: SIZE.fort.w * ks, d: SIZE.fort.d * ks };
  const towers = [];
  for (const base of [0, 2, 4, 1, 3]) {
    let put = null;
    for (let k = 0; k < 40 && !put; k++) {
      const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.05;
      const b = at(base * (Math.PI * 2 / 5) + Math.PI / 5 + off, RING_R * ks, ts);
      if (clear(b) && free(b, towers)) put = b;
    }
    if (put) towers.push(put);
  }
  out.fort = towers;
  // fields from the front going left, stalls from the front going right, row by row
  const placed = [...towers];
  // a crowded city (many roads, a river) gets smaller pieces rather than fewer
  const fill = (kind, start, dir) => {
    let list = [];
    for (let shrink = 1; shrink > 0.55; shrink -= 0.05) {
      list = fillAt(kind, start, dir, fit * shrink);
      if (list.length >= MAX_LV) break;
      placed.length -= list.length;
    }
    return list;
  };
  const fillAt = (kind, start, dir, f) => {
    const s = { w: SIZE[kind].w * ks * f, d: SIZE[kind].d * ks * f };
    const list = [];
    for (let row = 0; list.length < MAX_LV; row++) {
      const r = rIn + s.d / 2 + 0.02 + row * (s.d + GAP + 0.04);
      if (r + s.d / 2 > rOut) break;
      for (let a = 0; a < Math.PI * 2 && list.length < MAX_LV; a += 0.03) {
        const b = at(start + dir * a, r, s);
        if (!inBand(b) || !clear(b) || !free(b, placed)) continue;
        list.push(b);
        placed.push(b);
        a += (s.w + GAP) / r - 0.03;
      }
    }
    return list;
  };
  out.farm = fill('farm', -0.3, -1);
  out.market = fill('market', 0.3, 1);
  return out;
}

// ---------- drawing ----------
function stripeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(70,50,20,0.38)';
  for (let x = 0; x < 64; x += 8) g.fillRect(x, 0, 3, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const box = (w, h, d, y = 0, x = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
// a four-sided roof, square in plan, ridge-less
const pyramid = (w, h, y) => new THREE.ConeGeometry(w * 0.7071, h, 4, 1).rotateY(Math.PI / 4).translate(0, y + h / 2, 0);

const AWNINGS = ['#c8402e', '#2f68b8', '#d39a2a', '#b23a63', '#3b8a4e'];
const easeBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export class CityBuildings {
  // parent: the map's content group; cities: the map's per-city records { c, x, z, h }
  // opt: { ks, hAt(x, z), roads: [{ a, b, pts: [Vector3] }], rivers: [{ pts: [[x,z]], hw }], color(owner) }
  constructor(parent, cities, opt) {
    this.opt = opt;
    this.cities = cities;
    this.layout = {};
    this.sig = {};
    this.items = {}; // city -> [{ kind, i, b, y, born }]
    this.anim = [];
    const ids = Object.keys(cities);
    for (const id of ids) {
      const ct = cities[id];
      let nearest = Infinity;
      for (const o of ids) if (o !== id) nearest = Math.min(nearest, Math.hypot(cities[o].x - ct.x, cities[o].z - ct.z));
      const near = (pts) => pts.some(([x, z]) => Math.hypot(x - ct.x, z - ct.z) < 7.5);
      const lines = [
        ...opt.roads.filter((r) => r.a === id || r.b === id).map((r) => ({ pts: r.pts.map((p) => [p.x, p.z]), hw: ROAD_HW })),
        ...(opt.rivers || []).filter((r) => near(r.pts)),
      ];
      this.layout[id] = cityLayout(ct, { ks: opt.ks, nearest, lines });
    }
    const n = ids.length * MAX_LV;
    const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: 0, map: o.map || null, vertexColors: false });
    const mk = (geo, material, castShadow = true) => {
      const m = new THREE.InstancedMesh(geo, material, Math.max(1, n));
      m.count = 0;
      m.castShadow = castShadow;
      m.receiveShadow = true;
      m.frustumCulled = false;
      parent.add(m);
      return m;
    };
    const stripes = typeof document !== 'undefined' ? stripeTexture() : null;
    this.mesh = {
      // farms: a raised earth bund and the crop inside it
      bund: mk(box(1.08, 0.12, 1.12, 0.04), M('#7a5a36', { r: 1 }), false),
      crop: mk(box(1, 0.1, 1, 0.09), M('#ffffff', { r: 0.9, map: stripes }), false),
      // markets: a timber stall and its awning
      stall: mk(mergeGeometries([box(0.86, 0.34, 0.7, 0.17), box(0.06, 0.62, 0.06, 0.31, -0.42, 0.34), box(0.06, 0.62, 0.06, 0.31, 0.42, 0.34)]), M('#8a5a32')),
      awning: mk(pyramid(1.12, 0.36, 0.56), M('#ffffff', { r: 0.7 })),
      // walls: a stone tower, a red timber gallery, a slate roof and the owner's banner
      tower: mk(mergeGeometries([box(0.86, 0.95, 0.86, 0.475), box(1.0, 0.12, 1.0, 0.98)]), M('#9a9284', { r: 0.95 })),
      gallery: mk(box(0.8, 0.34, 0.8, 1.2), M('#8d2a1d', { r: 0.6 })),
      roof: mk(pyramid(1.22, 0.5, 1.36), M('#3a414c', { r: 0.55 })),
      banner: mk(mergeGeometries([box(0.05, 0.75, 0.05, 2.1), box(0.04, 0.38, 0.5, 2.22, 0, 0.27)]), M('#ffffff', { r: 0.7 }), false),
    };
    this.meshes = Object.values(this.mesh);
  }

  // Levels a city shows: its state's farm, market and fort, clamped to 0-5.
  static levels(cs) {
    const k = (v) => Math.max(0, Math.min(MAX_LV, Math.floor(v || 0)));
    return { fort: k(cs?.fort), farm: k(cs?.farm), market: k(cs?.market) };
  }

  // Redraw any city whose buildings or owner changed. Returns the list of pieces that were just added.
  sync(state, now = 0, fx = null) {
    if (!state) return [];
    if (state !== this.state) { this.state = state; this.sig = {}; this.items = {}; } // a new or loaded game: no pops
    let dirty = false;
    const added = [];
    for (const id of Object.keys(this.cities)) {
      const cs = state.cities?.[id];
      const L = CityBuildings.levels(cs);
      const sig = `${L.fort}|${L.farm}|${L.market}|${cs?.owner || ''}`;
      if (sig === this.sig[id]) continue;
      const first = this.sig[id] === undefined;
      this.sig[id] = sig;
      dirty = true;
      const prev = this.items[id] || [];
      const items = [];
      for (const kind of KINDS) {
        const spots = this.layout[id][kind];
        for (let i = 0; i < Math.min(L[kind], spots.length); i++) {
          const old = prev.find((p) => p.kind === kind && p.i === i);
          const it = { kind, i, b: spots[i], born: old ? old.born : first ? -1e9 : now };
          items.push(it);
          if (!old && !first) added.push({ city: id, ...it });
        }
      }
      this.items[id] = items;
      this.owner = this.owner || {};
      this.owner[id] = cs?.owner || null;
    }
    if (dirty) this.rebuild(now);
    for (const a of added) {
      const y = this.yAt(a.b.x, a.b.z, a.city);
      fx?.smoke?.emit && [0, 1, 2, 3, 4, 5].forEach(() => fx.smoke.emit({ x: a.b.x + (Math.random() - 0.5) * 0.8, y: y + 0.2, z: a.b.z + (Math.random() - 0.5) * 0.8,
        vx: (Math.random() - 0.5) * 0.6, vy: 0.4 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.6, life: 1.2 + Math.random() * 0.6, size: 0.5, size1: 1.6, r: 0.8, g: 0.72, b: 0.56, a: 0.4, drag: 1.2 }));
    }
    return added;
  }

  // ground height under a piece: the map flattens the land round a city, then blends back to the hills
  yAt(x, z, id) {
    const ct = this.cities[id];
    const d = Math.hypot(x - ct.x, z - ct.z);
    const t = Math.max(0, Math.min(1, (d - 4.2) / 2.8));
    const s = t * t * (3 - 2 * t);
    const raw = this.opt.hAt ? this.opt.hAt(x, z) : ct.h;
    return ct.h + (Math.max(raw, 0.2) - ct.h) * s - 0.05;
  }

  rebuild(now) {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (const m of this.meshes) m.count = 0;
    this.anim = [];
    const put = (mesh, b, y, sx, sy, sz, color, grow) => {
      q.setFromAxisAngle(up, b.a);
      m4.compose(p.set(b.x, y, b.z), q, s.set(sx * grow, sy * grow, sz * grow));
      const i = mesh.count++;
      mesh.setMatrixAt(i, m4);
      if (color) mesh.setColorAt(i, col.set(color));
      return i;
    };
    for (const id of Object.keys(this.items)) {
      const ct = this.cities[id];
      const lat = ct.c?.lat ?? 33;
      for (const it of this.items[id]) {
        const { b } = it;
        const y = this.yAt(b.x, b.z, id);
        const age = now - it.born, grow = age < 0.7 ? Math.max(0.01, easeBack(age / 0.7)) : 1;
        const refs = [];
        if (it.kind === 'farm') {
          // north: wheat, gold to ochre; south: rice paddies, bright green; patchwork shades per plot
          const south = lat < 31.5, mid = lat < 33.5;
          const shades = south ? ['#6fbf4a', '#86cf55', '#5aa83e'] : mid ? ['#9fc24a', '#d8bd4a', '#b7c650'] : ['#e2c04a', '#d6a93c', '#ecd36a'];
          const W = b.hw * 2, D = b.hd * 2;
          refs.push([this.mesh.bund, put(this.mesh.bund, b, y, W / 1.08, 1, D / 1.12, null, grow)]);
          refs.push([this.mesh.crop, put(this.mesh.crop, b, y, W * 0.88, 1, D * 0.82, shades[(it.i + id.length) % 3], grow)]);
        } else if (it.kind === 'market') {
          const k = (b.hw * 2) / 1.12;
          refs.push([this.mesh.stall, put(this.mesh.stall, b, y, k, k, k, null, grow)]);
          refs.push([this.mesh.awning, put(this.mesh.awning, b, y, k, k, k, AWNINGS[(it.i + id.charCodeAt(0)) % AWNINGS.length], grow)]);
        } else {
          const k = (b.hw * 2) / 1.22, ky = k * 1.4;
          const own = this.owner?.[id];
          const fc = this.opt.color ? this.opt.color(own) : '#888888';
          refs.push([this.mesh.tower, put(this.mesh.tower, b, y, k, ky, k, null, grow)]);
          refs.push([this.mesh.gallery, put(this.mesh.gallery, b, y, k, ky, k, null, grow)]);
          refs.push([this.mesh.roof, put(this.mesh.roof, b, y, k, ky, k, null, grow)]);
          refs.push([this.mesh.banner, put(this.mesh.banner, b, y, k, ky, k, fc, grow)]);
        }
        if (grow < 1) this.anim.push({ it, id, y, refs });
      }
    }
    for (const m of this.meshes) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  // grow pieces that were just built (a short pop), then stop touching the meshes
  animate(now) {
    if (!this.anim.length) return;
    const done = this.anim.every((a) => now - a.it.born >= 0.7);
    this.rebuild(now);
    if (done) this.anim = [];
  }

  // draw calls and pieces, for checks
  stats() {
    return { meshes: this.meshes.length, pieces: Object.values(this.items).reduce((a, l) => a + l.length, 0), counts: Object.fromEntries(Object.entries(this.mesh).map(([k, m]) => [k, m.count])) };
  }
}
