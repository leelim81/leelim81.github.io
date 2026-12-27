// What each city has built, drawn on the campaign map as part of the city itself (築 Build: walls, markets, farms).
//
//   Walls   (城) one bastion (馬面) per level, built out from the castle's own walls in the castle's stone, each
//                carrying a small tiled watch pavilion. Camps get timber watchtowers on the palisade instead.
//   Markets (市) one shophouse per level, lining the city's own roads just outside the walls: whitewashed walls,
//                the castle's roof tiles and a cloth awning over the street.
//   Farms   (田) one field per level in the open land past the castle's ring: furrowed plots in muted crop
//                colours (wheat in the north, millet in the middle, rice in the south), a thatched hut on some.
//
// The pieces use the castle's own materials, sizes and roof shape, so they read as one town. Every city reserves
// a spot for all five levels of each kind once, so building one more adds a piece and never moves the others.
// Spots keep clear of roads, rivers, the castle and the neighbouring cities.
// Everything built on the map is merged into one mesh per material (about ten draw calls in all); a piece that
// was just built pops in on its own for a moment first. tools/city-build-check.mjs checks the layouts.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roofGeo } from './models.js';

export const MAX_LV = 5;
export const KINDS = ['fort', 'market', 'farm'];
export const RING_R = 3.4; // the faction ring drawn round each castle (3.2-3.6)
export const BAND_IN = 3.72; // fields start just outside the ring
export const ROAD_HW = 0.21 + 0.12; // half a road ribbon and a margin
export const HOUSE_ROAD = 0.24; // a shophouse stands this close to its own road's centre line, no closer
export const GAP = 0.05; // between two pieces
export const POP = 0.7; // seconds a new piece takes to pop in
// footprints, in castle units (the castle's own model scale: 0.6 x castle scale on the map)
export const HOUSE = { w: 1.05, d: 1.0 };
export const BASTION = { w: 0.86, d: 0.9 };
// a field, in map units at castle scale 1
export const FIELD = { w: 1.5, d: 0.8 };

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
// An oriented box: centre x,z, angle a (a model turned by a about Y has its local x along the box's hw side),
// half sizes hw, hd.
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
// distance from a polyline [[x,z]...] to an oriented box, sampled every 0.08 units
export function lineBoxDist(pts, b) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.08));
    for (let k = 0; k <= n; k++) best = Math.min(best, pointBoxDist(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, b));
  }
  return best;
}

// ---------- the castle a city already has (mirrors castleGeos in js/models.js) ----------
// Half extents in castle units, wall height, and where bastions go: { lx, lz, ry } with ry turning the bastion's
// +z (outward) to face away from the wall.
export function castleDims(size, kind) {
  const s = 0.75 + size * 0.28;
  if (kind === 'gate') {
    const W = 9 * s, H = 1.6 * s, gx = 2.6 * s;
    return { s, kind, hx: W / 2 + 0.8 * s, hz: 0.9 * s, H,
      spots: [{ lx: -gx, lz: 0.6 * s, ry: 0 }, { lx: gx, lz: 0.6 * s, ry: 0 }, { lx: -gx, lz: -0.6 * s, ry: Math.PI }, { lx: gx, lz: -0.6 * s, ry: Math.PI }, { lx: 0, lz: -0.8 * s, ry: Math.PI }] };
  }
  if (kind === 'camp') {
    const R = 2.5 * s;
    const at = (a) => ({ lx: Math.cos(a) * R, lz: Math.sin(a) * R, ry: Math.atan2(Math.cos(a), Math.sin(a)) });
    return { s, kind, hx: R + 0.5, hz: R + 0.5, H: 1.1, spots: [Math.PI / 2 - 0.75, Math.PI / 2 + 0.75, Math.PI / 2 - 1.8, Math.PI / 2 + 1.8, Math.PI * 1.5].map(at) };
  }
  const R = 2.4 * s, H = 0.75 + size * 0.2;
  const gx = (1.0 + (R - 0.45)) / 2; // halfway between the gatehouse and a corner tower
  return { s, kind, hx: R + 0.45, hz: R + 0.45, H, R,
    spots: [{ lx: -gx, lz: R, ry: 0 }, { lx: gx, lz: R, ry: 0 }, { lx: -R, lz: 0, ry: -Math.PI / 2 }, { lx: R, lz: 0, ry: Math.PI / 2 }, { lx: 0, lz: -R, ry: Math.PI }] };
}
// the map's record for a city: { x, z, h, rot, sc, size, kind } (rot and sc as js/mapscene.js places the castle)
const castleScale = (ct, ks) => ct.sc ?? (ct.kind === 'gate' || ct.c?.kind === 'gate' ? 0.55 : 0.6) * ks;
const cityKind = (ct) => ct.kind ?? ct.c?.kind ?? 'city';
const citySize = (ct) => ct.size ?? ct.c?.size ?? 2;
// the ground the castle and its bastions take, as a box on the map
export function castleBox(ct, ks = 1) {
  const D = castleDims(citySize(ct), cityKind(ct)), sc = castleScale(ct, ks);
  return { x: ct.x, z: ct.z, a: ct.rot || 0, hw: (D.hx + BASTION.d * 0.75) * sc, hd: (D.hz + BASTION.d * 0.75) * sc };
}

// What a player sees as the town, as points on the map ([x, y, z]): the ground of its ring with the shops and fields
// about it (no further than halfway to `nearest`, the closest other town), its walls, and the top of its keep. A tap
// inside their outline on the screen is a tap on the town (js/mapscene.js `pickAt`).
export function townPoints(ct, ks = 1, nearest = Infinity) {
  const D = castleDims(citySize(ct), cityKind(ct)), box = castleBox(ct, ks), r = Math.min((BAND_IN + 1.5) * ks, Math.max(BAND_IN * ks * 0.7, nearest / 2 - 0.15)), out = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; out.push([ct.x + Math.cos(a) * r, ct.h, ct.z + Math.sin(a) * r]); }
  for (const [x, z] of corners(box)) out.push([x, ct.h, z], [x, ct.h + D.H * 1.6 * castleScale(ct, ks), z]);
  out.push([ct.x, ct.h + (citySize(ct) === 3 ? 3.9 : 3) * ks, ct.z]);
  return out;
}
/** The outline (convex) of points [x, y] on the screen, in order. */
export function outlineOf(pts) {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(P), ...half(P.reverse())];
}
/** How far (x, y) is outside such an outline; 0 inside it. */
export function outsideBy(line, x, y) {
  let best = Infinity, inside = line.length > 2;
  for (let i = 0; i < line.length; i++) {
    const [ax, ay] = line[i], [bx, by] = line[(i + 1) % line.length], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    if (dx * (y - ay) - dy * (x - ax) < 0) inside = false;
    const t = l2 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return inside ? 0 : best;
}

// ---------- layout (pure) ----------
// ct: the map's city record; opt: { ks (castle scale), nearest (distance to the closest other city),
//   roads: [[x,z]...] polylines of this city's own roads, starting anywhere along them,
//   lines: [{ pts: [[x,z]...], hw }] (other cities' roads and rivers near the city) }
// Returns { fort: [box...], market: [...], farm: [...], band: [rIn, rOut], castle: box }, five spots per kind at
// most, in the order they are built. A box is { x, z, a, hw, hd }; a bastion box also has lx, lz, ry.
export function cityLayout(ct, opt) {
  const ks = opt.ks ?? 1;
  const sc = castleScale(ct, ks), rot = ct.rot || 0;
  const D = castleDims(citySize(ct), cityKind(ct));
  const castle = castleBox(ct, ks);
  const reach = Math.max(0, opt.nearest / 2 - 0.15); // nothing goes past halfway to a neighbour
  const rIn = BAND_IN * ks;
  const rOut = Math.min(rIn + 1.5 * ks, reach);
  const lines = (opt.lines || []).filter((l) => l.pts.length > 1);
  const own = (opt.roads || []).filter((p) => p.length > 1);
  const clearOf = (b, ownHw) => lines.every((l) => lineBoxDist(l.pts, b) > l.hw) && own.every((p) => lineBoxDist(p, b) > ownHw);
  const within = (b) => corners(b).every(([x, z]) => Math.hypot(x - ct.x, z - ct.z) <= reach);
  const out = { fort: [], market: [], farm: [], band: [rIn, rOut], castle };
  const placed = [];
  const free = (b) => placed.every((o) => !boxesOverlap(b, o, GAP));
  // walls: bastions on the castle's own walls, the ones facing the camera first
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const sp of D.spots) {
    const oz = 0.22; // a bastion's middle sits a little out from the wall line
    const lx = sp.lx + Math.sin(sp.ry) * oz, lz = sp.lz + Math.cos(sp.ry) * oz;
    const b = { x: ct.x + (c * lx + s * lz) * sc, z: ct.z + (-s * lx + c * lz) * sc, a: rot + sp.ry, hw: BASTION.w / 2 * sc, hd: BASTION.d / 2 * sc, lx: sp.lx, lz: sp.lz, ry: sp.ry };
    out.fort.push(b);
  }
  // markets: shophouses facing the city's own roads, both sides, nearest the gate first
  const hs = { w: HOUSE.w * sc, d: HOUSE.d * sc };
  const cands = [];
  own.forEach((pts0) => {
    // walk outward from the city
    const pts = Math.hypot(pts0[0][0] - ct.x, pts0[0][1] - ct.z) <= Math.hypot(pts0[pts0.length - 1][0] - ct.x, pts0[pts0.length - 1][1] - ct.z) ? pts0 : [...pts0].reverse();
    const at = (t) => {
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
        const L = Math.hypot(x1 - x0, z1 - z0);
        if (acc + L >= t) { const f = (t - acc) / L; return { x: x0 + (x1 - x0) * f, z: z0 + (z1 - z0) * f, dx: (x1 - x0) / L, dz: (z1 - z0) / L }; }
        acc += L;
      }
      return null;
    };
    const dir = at(1.2);
    const facing = dir ? (dir.z - ct.z) / Math.hypot(dir.x - ct.x, dir.z - ct.z) : 0; // +1 runs toward the camera
    let k = 0;
    for (let t = 0.3; t < reach + 1; t += 0.06) {
      const p = at(t);
      if (!p) break;
      if (Math.hypot(p.x - ct.x, p.z - ct.z) > reach) break;
      for (const side of [1, -1]) {
        const nx = -p.dz, nz = p.dx; // left of the road
        const off = HOUSE_ROAD + hs.d / 2;
        const b = { x: p.x + side * nx * off, z: p.z + side * nz * off, a: Math.atan2(-p.dz, p.dx) + (side > 0 ? Math.PI : 0), hw: hs.w / 2, hd: hs.d / 2 };
        if (boxesOverlap(b, castle, GAP)) continue;
        cands.push({ b, t, side, facing });
      }
      k++;
    }
  });
  // nearest the walls first, then the road that runs toward the camera, then alternate sides
  cands.sort((A, B) => (A.t - B.t) * 1.0 - (A.facing - B.facing) * 0.9 + (A.side - B.side) * 0.01);
  for (const cd of cands) {
    if (out.market.length >= MAX_LV) break;
    if (!within(cd.b) || !clearOf(cd.b, HOUSE_ROAD - 0.02) || !free(cd.b)) continue;
    out.market.push(cd.b);
    placed.push(cd.b);
  }
  // a city with few roads: the rest of its shophouses stand round the front of the castle, facing it
  for (let r = Math.max(castle.hw, castle.hd) + hs.d / 2 + 0.1; out.market.length < MAX_LV && r < reach; r += 0.1) {
    for (let a = 0; a < Math.PI * 2 && out.market.length < MAX_LV; a += 0.05) {
      for (const sgn of [1, -1]) {
        const ang = rot + sgn * a;
        const b = { x: ct.x + Math.sin(ang) * r, z: ct.z + Math.cos(ang) * r, a: ang + Math.PI, hw: hs.w / 2, hd: hs.d / 2 };
        if (out.market.length >= MAX_LV || boxesOverlap(b, castle, GAP) || !within(b) || !clearOf(b, ROAD_HW) || !free(b)) continue;
        out.market.push(b);
        placed.push(b);
      }
    }
  }
  // farms: fields in the open past the ring, front-left first, going round; a crowded city gets smaller fields
  const inBand = (b) => corners(b).every(([x, z]) => { const d = Math.hypot(x - ct.x, z - ct.z); return d >= rIn - 1e-6 && d <= rOut + 1e-6; });
  const fillAt = (f) => {
    const fs = { w: FIELD.w * ks * f, d: FIELD.d * ks * f };
    const list = [];
    for (let row = 0; list.length < MAX_LV; row++) {
      const r = rIn + fs.d / 2 + 0.02 + row * (fs.d + GAP + 0.03);
      if (r + fs.d / 2 > rOut) break;
      for (let a = 0; a < Math.PI * 2 && list.length < MAX_LV; a += 0.03) {
        const ang = -0.5 - a;
        const b = { x: ct.x + Math.sin(ang) * r, z: ct.z + Math.cos(ang) * r, a: ang, hw: fs.w / 2, hd: fs.d / 2 };
        if (!inBand(b) || !clearOf(b, ROAD_HW) || !free(b) || boxesOverlap(b, castle, GAP) || list.some((o) => boxesOverlap(b, o, GAP))) continue;
        list.push(b);
        a += (fs.w + GAP) / r - 0.03;
      }
    }
    return list;
  };
  const fit = Math.max(0.5, Math.min(1, (rOut - rIn) / (FIELD.d * ks + 0.1)));
  for (let shrink = 1; shrink > 0.5; shrink -= 0.05) {
    out.farm = fillAt(fit * shrink);
    if (out.farm.length >= MAX_LV) break;
  }
  placed.push(...out.farm);
  return out;
}

// ---------- models (local units; +z faces out of the wall or onto the street) ----------
const xf = (g, x = 0, y = 0, z = 0, ry = 0) => { if (ry) g.rotateY(ry); return g.translate(x, y, z); };
const bx = (w, h, d, x, y, z, ry) => xf(new THREE.BoxGeometry(w, h, d), x, y, z, ry);
const tint = (g, hex) => {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};
const empty = () => ({ stone: [], top: [], roof: [], tiles: [], wood: [], gold: [], plaster: [], cloth: [], thatch: [], soil: [], crop: [] });
// a small pavilion like the ones on the castle's walls: whitewashed body, red posts, a tiled roof
function pavilion(P, x, y, z, w, d, hBody, roofKey = 'roof', ridge = true) {
  P.plaster.push(bx(w * 0.82, hBody, d * 0.82, x, y + hBody / 2, z));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.wood.push(bx(0.07, hBody, 0.07, x + sx * w * 0.41, y + hBody / 2, z + sz * d * 0.41));
  P.wood.push(bx(w * 0.86, 0.06, d * 0.86, x, y + hBody - 0.03, z));
  P[roofKey].push(xf(roofGeo(w * 1.25, d * 1.25, hBody * 0.8), x, y + hBody, z));
  if (ridge) P.gold.push(bx(w * 0.3 + 0.08, 0.06, 0.06, x, y + hBody * 1.8, z));
}
// a bastion (馬面) out from a wall of height H, with a watch pavilion; a camp gets a timber watchtower
function bastionModel(H, kind) {
  const P = empty();
  if (kind === 'camp') {
    const h = 1.35;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.wood.push(bx(0.09, h, 0.09, sx * 0.24, h / 2, sz * 0.24 + 0.2));
    P.wood.push(bx(0.66, 0.07, 0.66, 0, h, 0.2), bx(0.6, 0.05, 0.05, 0, h * 0.5, 0.44), bx(0.6, 0.05, 0.05, 0, h * 0.5, -0.04));
    P.wood.push(bx(0.66, 0.16, 0.05, 0, h + 0.11, 0.52), bx(0.05, 0.16, 0.66, -0.31, h + 0.11, 0.2), bx(0.05, 0.16, 0.66, 0.31, h + 0.11, 0.2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.wood.push(bx(0.05, 0.42, 0.05, sx * 0.28, h + 0.21, sz * 0.28 + 0.2));
    P.thatch.push(xf(roofGeo(0.86, 0.86, 0.3, 0.1), 0, h + 0.42, 0.2));
    return P;
  }
  const top = H + 0.25;
  P.stone.push(bx(BASTION.w, top, BASTION.d, 0, top / 2, BASTION.d / 2 - 0.23));
  P.stone.push(bx(BASTION.w + 0.12, 0.3, BASTION.d + 0.06, 0, 0.15, BASTION.d / 2 - 0.2)); // footing, like the castle's
  // crenels round the three outer sides, the same blocks the walls carry
  const zf = BASTION.d - 0.3, hw = BASTION.w / 2 - 0.08;
  for (const t of [-1, -0.33, 0.33, 1]) P.top.push(bx(0.2, 0.2, 0.2, t * hw, top + 0.1, zf));
  for (const sx of [-1, 1]) for (const tz of [0.1, -0.2]) P.top.push(bx(0.2, 0.2, 0.2, sx * hw, top + 0.1, tz));
  pavilion(P, 0, top, 0.12, 0.6, 0.5, 0.36);
  return P;
}
// a shophouse on the street: v 0 single storey, 1 with a loft, 2 with a stall table and goods
function houseModel(v) {
  const P = empty();
  const w = 0.84, d = 0.66, h = v === 1 ? 0.66 : 0.48, z0 = -0.12;
  P.stone.push(bx(w + 0.06, 0.5, d + 0.06, 0, -0.15, z0)); // a stone plinth over the slope
  P.plaster.push(bx(w * 0.9, h, d * 0.86, 0, 0.1 + h / 2, z0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.wood.push(bx(0.06, h, 0.06, sx * w * 0.45, 0.1 + h / 2, z0 + sz * d * 0.43));
  P.wood.push(bx(w * 0.92, 0.05, d * 0.88, 0, 0.1 + h - 0.02, z0));
  P.wood.push(bx(0.26, h * 0.62, 0.03, 0, 0.1 + h * 0.31, z0 + d * 0.43 + 0.01)); // the shop's open front
  if (v === 1) P.wood.push(bx(w * 0.94, 0.04, 0.12, 0, 0.1 + h * 0.52, z0 + d * 0.43 + 0.05)); // eave at the loft floor
  P.tiles.push(xf(roofGeo(w * 1.14, d * 1.2, 0.4, 0.25), 0, 0.1 + h, z0)); // grey town tiles, plainer than the castle's
  // a cloth awning out over the street on two poles
  const ay = 0.1 + h * (v === 1 ? 0.48 : 0.72);
  const aw = new THREE.BoxGeometry(w * 0.7, 0.025, 0.3);
  aw.rotateX(0.32);
  P.cloth.push(xf(aw, 0, ay - 0.04, z0 + d * 0.43 + 0.15));
  for (const sx of [-1, 1]) P.wood.push(bx(0.03, ay - 0.05, 0.03, sx * w * 0.33, (ay - 0.05) / 2, z0 + d * 0.43 + 0.28));
  if (v === 2) {
    P.wood.push(bx(0.42, 0.14, 0.16, -0.12, 0.07, z0 + d * 0.43 + 0.14));
    P.cloth.push(bx(0.12, 0.06, 0.1, -0.2, 0.17, z0 + d * 0.43 + 0.14));
  }
  P.wood.push(bx(0.12, 0.12, 0.12, w * 0.32, 0.06, z0 + d * 0.43 + 0.13)); // crates at the door
  if (v !== 1) P.wood.push(bx(0.09, 0.09, 0.09, w * 0.32 - 0.13, 0.045, z0 + d * 0.43 + 0.1));
  return P;
}
// crop colours: wheat in the north, millet and beans in the middle, rice in the south; quiet, like the land
const CROPS = { north: ['#a8904a', '#9a8a48', '#b09a52', '#8e8a4a'], mid: ['#7a8640', '#8e8646', '#6c7c3c', '#86904a'], south: ['#5c8440', '#6a9048', '#527a3a', '#719650'] };
const SOIL = '#5e4a34';
// a field of W x D map units: an earth plot, furrowed crop rows, a thatched hut in one corner on some
function fieldModel(W, D, crop, withHut, seed) {
  const P = empty();
  P.soil.push(bx(W, 0.36, D, 0, -0.15, 0));
  const hutW = withHut ? Math.min(0.32, W * 0.3) : 0;
  const n = Math.max(3, Math.round(D / 0.11));
  const rowW = W - 0.07 - (withHut ? hutW + 0.04 : 0), rowX = withHut ? -(hutW + 0.04) / 2 : 0;
  for (let i = 0; i < n; i++) {
    const z = -D / 2 + 0.035 + (i + 0.5) * ((D - 0.07) / n);
    const shade = new THREE.Color(crop).offsetHSL(0, 0, ((i * 7 + seed) % 5 - 2) * 0.012);
    P.crop.push(tint(bx(rowW, 0.035, (D - 0.07) / n * 0.55, rowX, 0.045, z), '#' + shade.getHexString()));
  }
  if (withHut) {
    const hx = W / 2 - hutW / 2 - 0.04, hz = D / 2 - hutW * 0.45 - 0.04;
    P.plaster.push(bx(hutW * 0.8, 0.17, hutW * 0.62, hx, 0.14, hz));
    P.wood.push(bx(0.07, 0.12, 0.02, hx, 0.12, hz + hutW * 0.31 + 0.005));
    P.thatch.push(xf(roofGeo(hutW * 1.15, hutW * 0.95, 0.13, 0.05), hx, 0.22, hz));
  }
  return P;
}

const easeBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ATTRS = ['position', 'normal', 'uv'];
function prep(g, keepColor) {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!ATTRS.includes(k) && !(keepColor && k === 'color')) n.deleteAttribute(k);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
  if (keepColor && !n.attributes.color) tint(n, '#ffffff');
  return n;
}

export class CityBuildings {
  // parent: the map's content group; cities: the map's per-city records { c, x, z, h, rot, sc, size, kind }
  // opt: { ks, hAt(x, z), ground(x, z) (the terrain mesh's height, when drawn), roads: [{ a, b, pts: [Vector3] }], rivers: [{ pts: [[x,z]], hw }],
  //        mats: the castle's materials { stone, top, roof, wood, gold, plaster }, houseRoof, soilMat (optional) }
  constructor(parent, cities, opt) {
    this.opt = opt;
    this.cities = cities;
    this.parent = parent;
    this.layout = {};
    this.sig = {};
    this.items = {}; // city -> [{ kind, i, b, born }]
    this.cache = new Map();
    const ids = Object.keys(cities);
    const ks = opt.ks ?? 1;
    for (const id of ids) {
      const ct = cities[id];
      let nearest = Infinity;
      for (const o of ids) if (o !== id) nearest = Math.min(nearest, Math.hypot(cities[o].x - ct.x, cities[o].z - ct.z));
      const near = (pts) => pts.some(([x, z]) => Math.hypot(x - ct.x, z - ct.z) < 8);
      const flat = (r) => r.pts.map((p) => (Array.isArray(p) ? p : [p.x, p.z]));
      const roads = (opt.roads || []).filter((r) => r.a === id || r.b === id).map(flat);
      const lines = [
        ...(opt.roads || []).filter((r) => r.a !== id && r.b !== id).map((r) => ({ pts: flat(r), hw: ROAD_HW })).filter((l) => near(l.pts)),
        ...(opt.rivers || []).filter((r) => near(r.pts)),
      ];
      this.layout[id] = cityLayout(ct, { ks, nearest, roads, lines });
    }
    const M = opt.mats || {};
    const std = (color, r = 0.9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: 0, ...o });
    this.mats = {
      stone: M.stone || std('#8e877b', 0.92), top: M.top || std('#a8a194'), roof: M.roof || std('#3a414c', 0.55, { side: THREE.DoubleSide }),
      wood: M.wood || std('#8d2a1d', 0.6), gold: M.gold || std('#d0a54a', 0.4, { metalness: 0.6 }), plaster: M.plaster || std('#e8dfcc'),
      tiles: opt.houseRoof || std('#5d5a58', 0.7, { side: THREE.DoubleSide }),
      cloth: std('#8a6646', 0.95, { side: THREE.DoubleSide }), thatch: std('#9c8a5e', 1, { side: THREE.DoubleSide }),
      soil: opt.soilMat || std(SOIL, 1), crop: std('#ffffff', 0.95, { vertexColors: true }),
    };
    // a field's earth sits flush with the land: let it win where the two meet
    Object.assign(this.mats.soil, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    this.group = new THREE.Group();
    this.group.name = 'townWorks';
    this.popGroup = new THREE.Group();
    this.popGroup.name = 'townWorksPops';
    parent.add(this.group, this.popGroup);
    this.pops = [];
  }

  // Levels a city shows: its state's fort, market and farm, clamped to 0-5.
  static levels(cs) {
    const k = (v) => Math.max(0, Math.min(MAX_LV, Math.floor(v || 0)));
    return { fort: k(cs?.fort), market: k(cs?.market), farm: k(cs?.farm) };
  }

  // Redraw any city whose buildings changed. Returns the list of pieces that were just added.
  sync(state, now = 0, fx = null) {
    if (!state) return [];
    if (state !== this.state) { this.state = state; this.sig = {}; this.items = {}; } // a new or loaded game: no pops
    let dirty = false;
    const added = [];
    for (const id of Object.keys(this.cities)) {
      const L = CityBuildings.levels(state.cities?.[id]);
      const sig = `${L.fort}|${L.market}|${L.farm}`;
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
    }
    if (dirty) this.rebuild(now);
    for (const a of added) {
      const y = this.yAt(a.b.x, a.b.z, a.city);
      fx?.smoke?.emit && [0, 1, 2, 3, 4, 5].forEach(() => fx.smoke.emit({ x: a.b.x + (Math.random() - 0.5) * 0.7, y: y + 0.2, z: a.b.z + (Math.random() - 0.5) * 0.7,
        vx: (Math.random() - 0.5) * 0.6, vy: 0.4 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.6, life: 1.2 + Math.random() * 0.6, size: 0.45, size1: 1.4, r: 0.8, g: 0.72, b: 0.56, a: 0.35, drag: 1.2 }));
    }
    return added;
  }

  // ground height under a piece: the map flattens the land round a city, then blends back to the hills
  yAt(x, z, id) {
    if (this.opt.ground) return this.opt.ground(x, z) - 0.05;
    const ct = this.cities[id];
    const d = Math.hypot(x - ct.x, z - ct.z);
    const t = Math.max(0, Math.min(1, (d - 4.2) / 2.8));
    const s = t * t * (3 - 2 * t);
    const raw = this.opt.hAt ? this.opt.hAt(x, z) : ct.h;
    return ct.h + (Math.max(raw, 0.2) - ct.h) * s - 0.05;
  }

  // the highest ground under a box, so no corner of a piece sinks into a slope
  baseY(b, id) {
    let y = this.yAt(b.x, b.z, id);
    for (const [x, z] of corners(b)) y = Math.max(y, this.yAt(x, z, id));
    return y;
  }

  // One piece's geometry in map space, by material, and the point it pops from.
  piece(id, it) {
    const key = `${id}|${it.kind}|${it.i}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const ct = this.cities[id], b = it.b, ks = this.opt.ks ?? 1;
    const sc = castleScale(ct, ks), kind = cityKind(ct);
    let P, m4;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const seed = [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    if (it.kind === 'fort') {
      const D = castleDims(citySize(ct), kind);
      P = bastionModel(D.H, kind);
      // castle frame, then the spot on its wall
      const cm = new THREE.Matrix4().compose(new THREE.Vector3(ct.x, ct.h - 0.05, ct.z), q.setFromAxisAngle(up, ct.rot || 0), new THREE.Vector3(sc, sc, sc));
      m4 = cm.multiply(m.compose(new THREE.Vector3(b.lx, 0, b.lz), new THREE.Quaternion().setFromAxisAngle(up, b.ry), new THREE.Vector3(1, 1, 1)));
    } else if (it.kind === 'market') {
      P = houseModel((it.i + seed) % 3);
      m4 = new THREE.Matrix4().compose(new THREE.Vector3(b.x, this.baseY(b, id) + 0.02, b.z), q.setFromAxisAngle(up, b.a), new THREE.Vector3(sc, sc, sc));
    } else {
      const lat = ct.c?.lat ?? 33;
      const pal = lat < 31.5 ? CROPS.south : lat < 34 ? CROPS.mid : CROPS.north;
      P = fieldModel(b.hw * 2, b.hd * 2, pal[(it.i + seed) % pal.length], it.i === 1 || it.i === 3, seed + it.i);
      // a field lies on the land: sheared to the slope under it, flush with the ground
      const [c0, c1, c2, c3] = corners(b).map(([x, z]) => this.yAt(x, z, id));
      const sx = ((c0 + c1) - (c2 + c3)) / 2 / (b.hw * 2), sz = ((c0 + c3) - (c1 + c2)) / 2 / (b.hd * 2);
      const shear = new THREE.Matrix4().set(1, 0, 0, 0, sx, 1, sz, 0, 0, 0, 1, 0, 0, 0, 0, 1);
      m4 = new THREE.Matrix4().compose(new THREE.Vector3(b.x, (c0 + c1 + c2 + c3) / 4 + 0.035, b.z), q.setFromAxisAngle(up, b.a), new THREE.Vector3(1, 1, 1)).multiply(shear);
    }
    const out = { geos: {}, at: new THREE.Vector3().setFromMatrixPosition(m4) };
    for (const k of Object.keys(P)) if (P[k].length) out.geos[k] = P[k].map((g) => prep(g, k === 'crop').applyMatrix4(m4));
    this.cache.set(key, out);
    return out;
  }

  rebuild(now) {
    for (const o of [...this.group.children]) { this.group.remove(o); o.geometry.dispose(); }
    this.clearPops();
    const buckets = {};
    const shadows = this.opt.shadows !== false;
    for (const id of Object.keys(this.items)) {
      for (const it of this.items[id]) {
        const pc = this.piece(id, it);
        if (now - it.born < POP) { this.addPop(pc, it); continue; }
        for (const k of Object.keys(pc.geos)) (buckets[k] ||= []).push(...pc.geos[k]);
      }
    }
    for (const k of Object.keys(buckets)) {
      const mesh = new THREE.Mesh(mergeGeometries(buckets[k]), this.mats[k]);
      mesh.castShadow = shadows && k !== 'soil' && k !== 'crop';
      mesh.receiveShadow = true;
      mesh.name = 'town-' + k;
      this.group.add(mesh);
    }
  }

  addPop(pc, it) {
    const pivot = new THREE.Group();
    pivot.position.copy(pc.at);
    const inner = new THREE.Group();
    inner.position.copy(pc.at).multiplyScalar(-1);
    pivot.add(inner);
    for (const k of Object.keys(pc.geos)) {
      const mesh = new THREE.Mesh(mergeGeometries(pc.geos[k]), this.mats[k]);
      mesh.castShadow = this.opt.shadows !== false && k !== 'soil' && k !== 'crop';
      mesh.receiveShadow = true;
      inner.add(mesh);
    }
    pivot.scale.setScalar(0.01);
    this.popGroup.add(pivot);
    this.pops.push({ pivot, it });
  }

  clearPops() {
    for (const p of this.pops) {
      this.popGroup.remove(p.pivot);
      p.pivot.traverse((o) => o.isMesh && o.geometry.dispose());
    }
    this.pops = [];
  }

  // grow pieces that were just built (a short pop), then fold them into the merged meshes
  animate(now) {
    if (!this.pops.length) return;
    let done = true;
    for (const p of this.pops) {
      const t = (now - p.it.born) / POP;
      if (t < 1) done = false;
      p.pivot.scale.setScalar(Math.max(0.01, t >= 1 ? 1 : easeBack(Math.max(0, t))));
    }
    if (done) this.rebuild(now);
  }

  // draw calls and pieces, for checks
  stats() {
    const counts = { fort: 0, market: 0, farm: 0 };
    for (const l of Object.values(this.items)) for (const it of l) counts[it.kind]++;
    return { meshes: this.group.children.length, pops: this.pops.length, pieces: counts.fort + counts.market + counts.farm, counts };
  }
}
