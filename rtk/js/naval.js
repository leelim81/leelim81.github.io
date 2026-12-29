// Battles on the water (cfg.naval): Red Cliffs, the dyke at Fan, and the River field of Versus.
//
// The field is a river. Every army sails on a squadron of ships lashed side by side under its ranks: the men stand
// on the decks (y = 0, the height of the ground in a field battle), and the ships follow the army's mark (its
// anchor) at the pace of the slowest of them. The kind of ship goes by the kind of troops (SHIPS, SHIP_OF), and on
// the water horsemen leave their horses and fight on foot as marines in fast boats (waterTroops).
//
// What the water changes:
//  - men can stand only on a deck (walkable); a step off the edge is taken back, except across the narrow gap
//    between two ships that touch: that is boarding, and how two armies come to blows;
//  - a man thrown into the river (an officer's blow, a Musou) drowns;
//  - ships driven into each other at speed ram: the struck ship's men are thrown down, some of them overboard;
//  - an army does not stop to fight men it cannot reach: the ships keep closing until they touch (battle.js march);
//  - Flank sails the whole squadron round to come alongside the enemy's ships (flankSail);
//  - fire (cfg.naval.fire): fire ships drift in on the wind ahead of the enemy fleet and set alight whatever they
//    touch; a burning deck hurts and frightens everyone on it, and the fire crosses to ships alongside. Chained
//    ships (cfg.naval.chained) are steady, and slow, and the fire runs along the chains;
//  - seasickness (cfg.naval.sick = {side: share}): northern men off their land fight weaker;
//  - a river-born side (cfg.naval.home) sails faster;
//  - the dyke (cfg.naval.dyke = side): that side stands on a long earth bank instead of ships, and cannot leave it.
import * as THREE from 'three';
import { Engine } from './engine.js';
import { capGlint } from './materials.js';
import { Audio } from './audio.js';
import { Mass, tint } from './backdrop.js';
import { TROOPS } from './troops.js';
import { wound } from './flawless.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const turn = (a, b, step) => { const d = wrap(b - a); return Math.abs(d) <= step ? b : a + Math.sign(d) * step; };

export const WATER_Y = -1.1; // the river's surface: decks stand this far above it
const BOARD = 1.5; // a man crosses a gap this wide (from each deck's edge) between two ships that touch
const BOW = 1.9; // the pointed bow beyond the deck, and how far two bows may slide past each other on contact
const HOME = 1.1; // a river-born side's ships are this much quicker
const ROW_GAP = 11; // the extra room between the lines of one side, for the sterns and bows (battle.js deploy)

// The ships. beam: one hull's width; walk: the least length of open deck; pace: how fast it goes, as a share of the
// march of the men aboard; ram: how hard its prow strikes; stern: the castle behind the deck.
export const SHIPS = {
  louchuan: { id: 'louchuan', zh: '樓船', name: 'Tower ships', beam: 8.2, walk: 13, pace: 0.75, ram: 0.6, stern: 7 },
  doujian: { id: 'doujian', zh: '鬥艦', name: 'War junks', beam: 6.6, walk: 12, pace: 0.9, ram: 1, stern: 4.5 },
  mengchong: { id: 'mengchong', zh: '艨艟', name: 'Ram ships', beam: 5.6, walk: 11, pace: 1, ram: 2.2, stern: 3.2 },
  zouge: { id: 'zouge', zh: '走舸', name: 'Fast boats', beam: 4.4, walk: 9, pace: 1.2, ram: 0.5, stern: 2 },
};
export const SHIP_OF = { archer: 'louchuan', taoist: 'louchuan', spear: 'doujian', shield: 'doujian', beast: 'doujian', sword: 'mengchong', cavalry: 'zouge' };
export const shipOf = (type) => SHIPS[SHIP_OF[type]] || SHIPS.doujian;

// What a kind of troops fights as on the water: horsemen as marines on foot (in fast boats), beasts not at all.
export function waterTroops(T) {
  if (T.id === 'cavalry') return { ...TROOPS.sword, name: 'Marines', zh: '水兵', desc: 'Horsemen on foot, in fast boats.' };
  if (T.id === 'beast') return { ...TROOPS.shield, name: 'Beast Guard', desc: 'The beasts stay ashore; their keepers fight behind shields.' };
  return T;
}

const HULL = [0.3, 0.2, 0.13], DECK = [0.55, 0.43, 0.3], LACQ = [0.45, 0.1, 0.07], TILE = [0.17, 0.17, 0.19], SAIL = [0.56, 0.34, 0.19], IRON = [0.2, 0.2, 0.22], HIDE = [0.47, 0.3, 0.2], STRAW = [0.72, 0.58, 0.3];
const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

// One ship, laid into the mass M: its deck runs from x0 to x1 (bow toward +x), centred across on z, deck top at
// y = 0. fire: points on it where flames show when it burns (pushed as [x, y, z]).
function buildShip(M, kind, x0, x1, z, fac, fire) {
  const B = kind.beam, L = x1 - x0, st = kind.stern, col = rgb(fac?.color || '#888888'), low = kind.id === 'zouge';
  const fb = low ? 1.6 : 2.3; // the hull below the deck (the river is WATER_Y below it)
  // hull, deck, the lacquered wale along each side, the bow, and a narrower stern under the castle
  M.box(L, fb, B, (x0 + x1) / 2, -fb, z, tint(HULL, rand(0.92, 1.08)));
  M.box(L - 0.3, 0.08, B - 0.5, (x0 + x1) / 2, -0.08, z, tint(DECK, rand(0.94, 1.05)));
  for (const s of [-1, 1]) M.box(L + 0.2, 0.26, 0.12, (x0 + x1) / 2, -0.62, z + s * (B / 2 + 0.02), kind.id === 'mengchong' ? IRON : LACQ);
  M.add(new THREE.CylinderGeometry(1, 1, fb + 0.25, 3), x1 + BOW / 3, -fb + (fb + 0.25) / 2, z, tint(HULL, 0.95), { ry: Math.PI / 2, sz: BOW / 1.5, sx: B / 2 / 0.866 });
  M.box(st, fb * 0.95, B * 0.86, x0 - st / 2, -fb * 0.95, z, tint(HULL, 0.9));
  // the rails: low on a fast boat, high and hide-covered on a ram ship, hung with shields on the rest
  const rh = low ? 0.32 : kind.id === 'mengchong' ? 0.85 : 0.55;
  for (const s of [-1, 1]) {
    M.box(L, rh, 0.14, (x0 + x1) / 2, 0, z + s * (B / 2 - 0.07), kind.id === 'mengchong' ? HIDE : tint(HULL, 1.15));
    if (kind.id === 'doujian' || kind.id === 'louchuan') for (let i = 0; i < Math.floor(L / 1.6); i++) {
      M.box(0.9, 0.75, 0.1, x0 + 0.8 + i * 1.6, 0.05, z + s * (B / 2 + 0.03), tint(col, i % 2 ? 0.75 : 1));
    }
    // oars along a ram ship or a fast boat, down to the water
    if (kind.id === 'mengchong' || low) for (let i = 0; i < Math.floor(L / 1.3); i++) {
      M.box(0.12, 0.12, 2.8, x0 + 0.7 + i * 1.3, -0.68, z + s * (B / 2 + 1.05), tint(HULL, 1.25), { rx: s * 0.42, ry: 0.25 });
    }
  }
  if (kind.id === 'mengchong') M.add(new THREE.ConeGeometry(0.4, 2.4, 6), x1 + BOW + 0.6, -1.0, z, IRON, { rz: -Math.PI / 2 }); // the beak, at the waterline
  // the castle at the stern: a tower of storeys on a tower ship, a deckhouse on the others, a bench on a fast boat
  const cx = x0 - st / 2;
  if (kind.id === 'louchuan') {
    let w = B * 0.86, y = 0;
    for (let k = 0; k < 3; k++) {
      const h = k ? 2.1 : 2.6;
      M.box(st * (1 - k * 0.12), h, w, cx, y, z, tint([0.5, 0.15, 0.1], 1 - k * 0.08));
      M.box(st * (1 - k * 0.12) + 1.2, 0.18, w + 1.2, cx, y + h, z, TILE); // eaves
      for (const s of [-1, 1]) M.box(st * (1 - k * 0.12) - 0.4, 0.5, 0.08, cx, y + h - 1.1, z + s * (w / 2 + 0.01), [0.2, 0.15, 0.1]); // window band
      y += h + 0.18; w *= 0.84;
      fire.push([cx, y - 0.6, z]);
    }
    M.add(new THREE.ConeGeometry(1, 1, 4), cx, y + 0.6, z, TILE, { ry: Math.PI / 4, sx: st * 0.55, sy: 1.3, sz: w * 0.75 });
  } else if (!low) {
    const h = kind.id === 'mengchong' ? 1.7 : 2.4;
    M.box(st, h, B * 0.8, cx, 0, z, tint(HULL, 1.2));
    M.add(new THREE.ConeGeometry(1, 1, 4), cx, h + 0.45, z, TILE, { ry: Math.PI / 4, sx: st * 0.62, sy: 0.9, sz: B * 0.6 });
    fire.push([cx, h, z]);
  } else M.box(st * 0.8, 0.5, B * 0.7, cx, 0, z, tint(HULL, 1.2));
  // the mast and its sail (a junk's battened sail, fore and aft), on the castle; a pennant on a fast boat
  const mh = low ? 5 : kind.id === 'louchuan' ? 15 : kind.id === 'mengchong' ? 8 : 12, my = low ? 0 : kind.id === 'louchuan' ? 7 : 2.4;
  M.box(0.32, mh, 0.32, cx + st * 0.25, my, z, tint(HULL, 0.8));
  if (!low && kind.id !== 'mengchong') {
    // a junk's sail of tanned matting, stiffened by battens, narrower at its head
    const sw = Math.min(6.5, L * 0.5), sh = mh * 0.62, nb = 6, mx = cx + st * 0.25 + 0.2, sk = tint(SAIL, rand(0.88, 1.08));
    for (let i = 0; i < nb; i++) {
      const w = sw * (1 - 0.32 * (i / (nb - 1))), y = my + mh * 0.3 + (i * sh) / nb;
      M.box(w, sh / nb - 0.1, 0.08, mx + w / 2 + (sw - w) * 0.35, y + 0.05, z, tint(sk, i % 2 ? 0.92 : 1));
      M.box(w + 0.35, 0.1, 0.16, mx + w / 2 + (sw - w) * 0.35, y, z, tint(HULL, 0.6));
    }
    fire.push([mx + sw / 2, my + mh * 0.55, z]);
  }
  M.box(0.08, 1.1, 1.6, cx + st * 0.25, my + mh - 1.3, z + 0.82, col); // the flag at the masthead
  // flames on the deck itself when it burns
  for (let i = 0; i < 3; i++) fire.push([x0 + L * (0.2 + i * 0.3), 0.3, z + rand(-B / 4, B / 4)]);
}

// The bank of earth Pang De holds at Fan: long, flat-topped, sloping into the water, with stakes along its top.
function buildDyke(M, hl, hw) {
  const EARTH = [0.42, 0.33, 0.22], GRASS = [0.32, 0.36, 0.2];
  M.box(hl * 2, 3.2, hw * 2 + 5, 0, -3.2, 0, tint(EARTH, 0.85));
  M.box(hl * 2, 0.1, hw * 2, 0, -0.1, 0, tint(GRASS, 1));
  // trodden mud, puddles of rain, and the camp's litter on the top
  for (let i = 0; i < 26; i++) M.box(rand(2, 7), 0.03, rand(1.5, 5), rand(-hl + 3, hl - 3), 0, rand(-hw + 2, hw - 2), tint(i % 3 ? EARTH : [0.3, 0.33, 0.34], rand(0.75, 0.95)), { ry: rand(0, 3) });
  for (let i = 0; i < 10; i++) M.box(rand(0.6, 1.2), rand(0.4, 0.7), rand(0.5, 0.9), rand(-hl + 2, hl - 2), 0, Math.sign(rand(-1, 1)) * (hw - rand(0.6, 1.4)), tint([0.5, 0.44, 0.32], rand(0.8, 1)), { ry: rand(0, 3) }); // sandbags
  for (const s of [-1, 1]) {
    M.add(new THREE.BoxGeometry(hl * 2, 0.2, 3.4), 0, -1.0, s * (hw + 1.4), tint(EARTH, 0.95), { rx: s * 0.5 });
    for (let i = 0; i < hl * 2 / 3; i++) M.box(0.16, rand(0.9, 1.4), 0.16, -hl + 1.5 + i * 3, 0, s * (hw - 0.3), [0.3, 0.22, 0.14], { rz: rand(-0.2, 0.2) });
  }
  for (let i = 0; i < 8; i++) M.box(rand(1, 2.5), rand(0.4, 0.8), rand(1, 2), rand(-hl, hl), -1.2, Math.sign(rand(-1, 1)) * (hw + rand(2, 3.5)), tint(EARTH, 0.8)); // slumped earth at the waterline
}

// A deck that men can stand on: a squadron's ships, the dyke, or the planks laid for a duel. Its walkable floor is
// the rectangle |lx| <= hl, |lz| <= hw about (x, z), turned to heading h (lx runs toward the bow); its hull, for
// collisions, runs from -(hl + back) to hl + front along lx and hw + 0.35 either side.
class Deck {
  constructor(N, o) {
    Object.assign(this, { x: 0, z: 0, h: 0, vx: 0, vz: 0, hl: 6, hw: 3, back: 0, front: 0, fixed: false, burn: 0, burnT: 0, charred: 0, side: -1, c: null, fireAt: [], touch: new Map() }, o);
    this.N = N;
    this.group = new THREE.Group();
    this.bob = rand(0, 6.28);
    N.scene.add(this.group);
  }
  local(x, z) { const dx = x - this.x, dz = z - this.z, cs = Math.cos(this.h), sn = Math.sin(this.h); return [dx * cs + dz * sn, -dx * sn + dz * cs]; }
  world(lx, lz) { const cs = Math.cos(this.h), sn = Math.sin(this.h); return [this.x + lx * cs - lz * sn, this.z + lx * sn + lz * cs]; }
  // how far (x, z) lies outside the floor (0 or less: on it)
  out(x, z) { const [lx, lz] = this.local(x, z); return Math.max(Math.abs(lx) - this.hl, Math.abs(lz) - this.hw); }
  // the nearest point of the floor to (x, z), a little in from the edge
  clampPt(x, z) { const [lx, lz] = this.local(x, z); return this.world(clamp(lx, -this.hl + 0.08, this.hl - 0.08), clamp(lz, -this.hw + 0.08, this.hw - 0.08)); }
  // the hull as a box for collisions: centre and half sizes
  box() {
    const mid = (this.front - this.back) / 2, [cx, cz] = this.world(mid, 0);
    return { cx, cz, hx: this.hl + (this.front + this.back) / 2, hz: this.hw + 0.35, ax: [Math.cos(this.h), Math.sin(this.h)], az: [-Math.sin(this.h), Math.cos(this.h)] };
  }
  place(dt) {
    const g = this.group;
    this.bob += dt;
    const k = this.fixed ? 0 : 1;
    g.position.set(this.x, k * 0.05 * Math.sin(this.bob * 1.3), this.z);
    g.rotation.set(k * 0.012 * Math.sin(this.bob * 0.9), -this.h, k * 0.008 * Math.sin(this.bob * 1.1 + 1));
  }
  dispose() {
    this.N.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
}

// SAT on two boxes: the depth they overlap by and the axis (from A to B), or null when they are apart.
function overlap(A, B, slack = 0) {
  const dx = B.cx - A.cx, dz = B.cz - A.cz;
  let best = null;
  for (const ax of [A.ax, A.az, B.ax, B.az]) {
    const d = dx * ax[0] + dz * ax[1];
    const rA = A.hx * Math.abs(A.ax[0] * ax[0] + A.ax[1] * ax[1]) + A.hz * Math.abs(A.az[0] * ax[0] + A.az[1] * ax[1]);
    const rB = B.hx * Math.abs(B.ax[0] * ax[0] + B.ax[1] * ax[1]) + B.hz * Math.abs(B.az[0] * ax[0] + B.az[1] * ax[1]);
    const o = rA + rB + slack - Math.abs(d);
    if (o <= 0) return null;
    if (!best || o < best.o) best = { o, nx: ax[0] * Math.sign(d || 1), nz: ax[1] * Math.sign(d || 1) };
  }
  return best;
}

export class Naval {
  // bs: the BattleScene; cfg: cfg.naval ({ fire, chained, sick, home, dyke })
  constructor(bs, cfg = {}) {
    this.bs = bs;
    this.scene = bs.scene;
    this.cfg = cfg === true ? {} : cfg;
    this.decks = [];
    this.fireships = [];
    this.time = 0;
    this._carry = [];
    this.buildWater();
    this.flames = new THREE.Group();
    this.scene.add(this.flames);
    // a burning fleet lights the water round it
    this.lights = this.cfg.fire ? [0, 1].map(() => { const l = new THREE.PointLight(0xff8a3a, 0, 60, 1.6); this.scene.add(l); return l; }) : [];
  }

  buildWater() {
    const night = this.bs.cfg?.time === 'night' || this.bs.cfg?.time === 'storm';
    const m = new THREE.MeshStandardMaterial({ color: night ? 0x1d2a2c : this.cfg.flood ? 0x51573f : 0x34514c, roughness: 0.16, metalness: 0.05, envMapIntensity: 1.35 });
    const U = this.waterU = { uTime: { value: 0 } };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = U.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWW;
        uniform float uTime;
        float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }
        vec2 wave(vec2 p, vec2 d, float k, float a, float w){ return d * k * a * cos(dot(d, p) * k - w * uTime); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 p = vWW.xz;
          vec2 g = wave(p, vec2(0.94, 0.34), 0.55, 0.06, 1.1) + wave(p, vec2(0.2, 0.98), 0.9, 0.035, 1.7)
                 + wave(p, vec2(-0.7, 0.71), 1.6, 0.018, 2.4) + wave(p, vec2(0.99, -0.14), 3.1, 0.008, 3.6);
          vec2 q = p * 0.9 + vec2(uTime * 0.35, uTime * 0.12);
          float e = 0.15, n0 = wn(q);
          g += vec2(wn(q + vec2(e, 0.0)) - n0, wn(q + vec2(0.0, e)) - n0) / e * 0.045;
          vec3 nW = normalize(vec3(-g.x, 1.0, -g.y));
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb *= 0.88 + 0.24 * wn(vWW.xz * 0.04 + 3.0);`);
      capGlint(sh, 1.5);
    };
    const w = this.water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, 1, 1), m);
    w.rotation.x = -Math.PI / 2;
    w.position.y = WATER_Y;
    w.receiveShadow = true;
    this.scene.add(w);
  }

  // ---- building the fleets: one squadron under each army, or the dyke under a whole side ----
  // Called once the armies are made and deployed (battle.js start).
  launch(armies) {
    const dyke = this.cfg.dyke;
    for (const a of armies) {
      if (dyke === a.side) { this.makeDyke(a); continue; }
      for (const c of a.corps) if (c.units.length) this.makeSquadron(c);
      // an army with no men at all still has its officer's boat
      if (!a.corps.some((c) => c.units.length)) this.makeSquadron(a.corps[0], true);
    }
    this.chain();
    for (const d of this.decks) d.place(0);
    // everyone starts on the deck under him
    for (const a of armies) {
      for (const u of a.units) { u.deck = this.walkable(u.x, u.z) || this.nearest(u.x, u.z); if (this.out(u)) [u.x, u.z] = u.deck.clampPt(u.x, u.z); }
      const G = a.G;
      G.deck = this.nearest(G.x, G.z);
      if (G.deck.out(G.x, G.z) > 0) [G.x, G.z] = G.deck.clampPt(G.x, G.z);
    }
    if (this.cfg.fire) this.launchFireships(armies);
  }

  // Where a squadron's floor lies about its army's anchor: from just behind the officer (2 m behind the anchor)
  // to just past the front rank, as long as its kind of ship at the least.
  span(c) {
    const a0 = -4.6, a1 = c.depth + 1.6, kind = c.ship;
    const hl = Math.max(kind.walk, a1 - a0) / 2;
    return { hl, off: (a0 + a1) / 2 };
  }
  // the spot and heading its squadron is making for
  aim(c, S) {
    const w = c.wheel || 0, cs = Math.cos(w), sn = Math.sin(w);
    const k = c.order === 'retreat' ? 0.6 : 1;
    const px = c.anchorX + c.dir * c.slotMid * k, pz = c.anchorZ; // the block turns about its middle (battle.js slotPos)
    const ox = c.dir * (S.off - c.slotMid) * k;
    return [px + ox * cs, pz + ox * sn, (c.dir > 0 ? 0 : Math.PI) + w];
  }

  makeSquadron(c, alone = false) {
    const kind = c.ship = c.ship || shipOf(c.homeType || c.type);
    const fac = c.army.fac;
    const width = alone ? 3 : c.width + 2.6;
    const n = Math.max(1, Math.round(width / (kind.beam + 0.6) + 0.35));
    const S = this.span(c);
    const hw = (n * kind.beam + (n - 1) * 0.6) / 2 - 0.3;
    const [x, z, h] = this.aim(c, S);
    const d = new Deck(this, { x, z, h, hl: S.hl, hw, back: kind.stern, front: BOW * 0.35, side: c.side, c, kind, n, off: S.off });
    const M = new Mass(), fire = [];
    for (let i = 0; i < n; i++) {
      const oz = -hw - 0.3 + kind.beam / 2 + i * (kind.beam + 0.6);
      buildShip(M, kind, -S.hl, S.hl, oz, fac, fire);
      // planks across the gap to the next hull: the ships of one army are lashed into one deck
      if (i < n - 1) for (let j = 0; j < 5; j++) M.box(1.1, 0.07, 1.4, -S.hl + 1 + j * (S.hl * 2 - 2) / 4, -0.07, oz + kind.beam / 2 + 0.3, tint(DECK, 0.9));
    }
    d.fireAt = fire;
    d.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
    const mesh = M.mesh(d.mat);
    d.group.add(mesh);
    c.deck = d;
    this.decks.push(d);
    return d;
  }

  makeDyke(a) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const u of a.units) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }
    const G = a.G;
    x0 = Math.min(x0, G.x); x1 = Math.max(x1, G.x);
    if (x0 > x1) { x0 = x1 = G.x; z0 = z1 = G.z; }
    const hl = Math.max(42, (z1 - z0) / 2 + 16), hw = Math.max(8, (x1 - x0) / 2 + 4.5);
    // the bank runs across the river (along z), so its length lies along lx with the heading a quarter turn round
    const d = new Deck(this, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, h: Math.PI / 2, hl, hw, fixed: true, side: a.side, dyke: true });
    const M = new Mass();
    buildDyke(M, hl, hw);
    d.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    d.group.add(M.mesh(d.mat));
    for (let i = 0; i < 8; i++) d.fireAt.push([rand(-hl, hl), 0.3, rand(-hw, hw)]);
    for (const c of a.corps) c.deck = d;
    this.decks.push(d);
  }

  // The planks laid for a duel on the water, under the two champions (battle.js startDuel).
  duelFloor(mx, mz, R) {
    if (this.walkable(mx, mz) && this.walkable(mx - R - 3, mz) && this.walkable(mx + R + 3, mz)) return;
    // the planks run from one fleet to the other: out to the nearest deck each way (at least R + 5 from the mark)
    let x0 = mx - R - 5, x1 = mx + R + 5;
    for (const d of this.decks) {
      if (d.raft || d.side < 0 || Math.abs(d.z - mz) > d.hw + 12) continue;
      const [px] = d.clampPt(mx, mz);
      if (px < x0 && px > mx - 40) x0 = px - 1;
      if (px > x1 && px < mx + 40) x1 = px + 1;
    }
    const hl = (x1 - x0) / 2, hw = 5.5;
    mx = (x0 + x1) / 2;
    const d = new Deck(this, { x: mx, z: mz, h: 0, hl, hw, fixed: true, raft: true });
    const M = new Mass();
    for (let i = -2; i <= 2; i++) M.box(hl * 2 + 1, 1.6, 2.1, 0, -1.6, i * 2.2, tint(HULL, rand(0.85, 1.1)));
    for (let i = 0; i < hl * 2 / 1.1; i++) M.box(0.95, 0.08, hw * 2, -hl + 0.55 + i * 1.1, -0.08, 0, tint(DECK, rand(0.85, 1.08)));
    d.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    d.group.add(M.mesh(d.mat));
    this.decks.push(d);
    d.place(0);
  }
  // A man of side `side` who must leave the duel's ground (within `clear` of mx, mz): somewhere on his own side's
  // decks at least that far away, or the far end of them.
  standAway(u, mx, mz, clear, side) {
    const own = this.decks.filter((d) => !d.raft && d.side === side);
    const decks = own.length ? own : this.decks.filter((d) => !d.raft);
    if (!decks.length) return;
    let best = null, bd = -1;
    for (let k = 0; k < 24; k++) {
      const d = decks[k % decks.length];
      const [x, z] = d.world(rand(-d.hl + 0.6, d.hl - 0.6), rand(-d.hw + 0.6, d.hw - 0.6));
      const r = Math.hypot(x - mx, z - mz);
      if (r >= clear) { u.x = x; u.z = z; u.deck = d; return; }
      if (r > bd) { bd = r; best = [x, z, d]; }
    }
    [u.x, u.z, u.deck] = best;
  }

  // Chained ships (cfg.naval.chained = side): each squadron of that side is chained to the ones beside it. The
  // links are drawn between them and hold them at the spacing they started at.
  chain() {
    const side = this.cfg.chained;
    this.links = [];
    if (side === undefined || side === null || side === false) return;
    const mine = this.decks.filter((d) => d.side === side && d.c && !d.fixed);
    for (const A of mine) for (const B of mine) {
      if (A === B || this.links.some((l) => l.A === B && l.B === A)) continue;
      const gx = Math.abs(A.x - B.x) - (A.hl + B.hl + A.back), gz = Math.abs(A.z - B.z) - (A.hw + B.hw);
      if (gz < 9 && gx < 4 || gx < 12 && gz < 2) this.links.push({ A, B, rx: B.x - A.x, rz: B.z - A.z });
    }
    const geo = new THREE.TorusGeometry(0.32, 0.09, 5, 8), mat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.5, metalness: 0.7 });
    const plank = new THREE.BoxGeometry(1, 0.1, 1.2), pm = new THREE.MeshStandardMaterial({ color: 0x6b5236, roughness: 0.9 });
    this.chainMesh = new THREE.InstancedMesh(geo, mat, Math.max(1, this.links.length * 24));
    this.plankMesh = new THREE.InstancedMesh(plank, pm, Math.max(1, this.links.length * 3));
    this.chainMesh.castShadow = true;
    this.scene.add(this.chainMesh, this.plankMesh);
    for (const d of mine) d.chained = true;
  }

  // ---- the fire ships ----
  launchFireships(armies) {
    const foe = this.cfg.fireFrom ?? 1, them = armies[foe], mine = armies[1 - foe];
    const targets = this.decks.filter((d) => d.side === mine.side && !d.fixed);
    if (!targets.length) return;
    const n = this.cfg.fireships ?? Math.min(8, Math.max(4, targets.length * 2));
    // they set out just ahead of the bows of the fleet that sends them
    const own = this.decks.filter((d) => d.side === them.side);
    const front = own.length ? Math.max(...own.map((d) => (d.x + Math.cos(d.h) * (d.hl + BOW)) * them.dir)) * them.dir : -them.dir * 30;
    for (let i = 0; i < n; i++) {
      const T = targets[i % targets.length];
      const z = T.z + rand(-T.hw, T.hw) * 0.8 + (i >= targets.length ? rand(-6, 6) : 0);
      const x = front + them.dir * (6 + (i % 3) * 6 + rand(0, 3));
      const d = new Deck(this, { x, z, h: them.dir > 0 ? 0 : Math.PI, hl: 4.5, hw: 2, back: 2, front: BOW * 0.35, side: -1, fire: true, target: T, delay: i * 1.1 + rand(0, 0.8), burn: 0, burnT: 0 });
      const M = new Mass(), fire = [];
      buildShip(M, SHIPS.zouge, -4.5, 4.5, 0, { color: '#4a3a2a' }, fire);
      // the brushwood and the oil under the cloth
      for (let k = 0; k < 7; k++) M.add(new THREE.ConeGeometry(0.9, rand(1.4, 2.2), 6), -3.6 + k * 1.2, 0.7, rand(-0.6, 0.6), tint(STRAW, rand(0.75, 1.05)));
      d.fireAt = fire.concat([[-2, 1, 0], [0, 1.2, 0], [2, 1, 0]]);
      d.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
      d.group.add(M.mesh(d.mat));
      this.fireships.push(d);
    }
  }

  // ---- the floor ----
  // The deck (x, z) stands on, or in the gap a man can cross between two that touch; null in the water.
  walkable(x, z) {
    let near = null;
    for (const d of this.decks) {
      const e = d.out(x, z);
      if (e <= 0) return d;
      if (e < BOARD) { if (near && near !== d) return near; near = d; }
    }
    return null;
  }
  nearest(x, z) {
    let best = this.decks[0], bd = 1e9;
    for (const d of this.decks) { const e = d.out(x, z); if (e < bd) { bd = e; best = d; } }
    return best;
  }
  out(u) { return !this.walkable(u.x, u.z); }

  // ---- each step ----
  // Before the men move (battle.js simulate): the ships sail, carry everyone aboard with them, and meet.
  update(dt) {
    this.time += dt;
    const bs = this.bs, carry = this._carry;
    carry.length = 0;
    for (const d of this.decks) if (!d.fixed) carry.push([d, d.x, d.z, d.h]);
    for (const d of this.decks) if (d.c && !d.fixed) this.sail(d, dt);
    this.collide(dt);
    for (const l of this.links || []) {
      // chained: held at the spacing they started at, like one great raft
      const ex = l.B.x - l.A.x - l.rx, ez = l.B.z - l.A.z - l.rz, k = Math.min(1, dt * 3) * 0.5;
      l.A.x += ex * k; l.A.z += ez * k; l.B.x -= ex * k; l.B.z -= ez * k;
    }
    // carry the men, the dead and the officers along with their decks
    for (const [d, x0, z0, h0] of carry) {
      const dx = d.x - x0, dz = d.z - z0, dh = wrap(d.h - h0);
      if (Math.abs(dx) + Math.abs(dz) + Math.abs(dh) < 1e-6) continue;
      const cs = Math.cos(dh), sn = Math.sin(dh);
      const move = (o) => { const rx = o.x - x0, rz = o.z - z0; o.x = d.x + rx * cs - rz * sn; o.z = d.z + rx * sn + rz * cs; if (o.yaw !== undefined) o.yaw -= dh; };
      for (const a of bs.armies) {
        for (const u of a.units) if (u.deck === d && !u.air && !u.sunk) move(u);
        if (a.G.deck === d && !a.G.air) move(a.G);
      }
    }
    if (this.fireships.length) this.updateFireships(dt);
    this.updateFire(dt);
    this.wakes(dt);
  }

  // A squadron makes for the spot under its army's ranks, at its pace; an empty one drifts to a stop.
  sail(d, dt) {
    const c = d.c;
    let ax = 0, az = 0;
    if (c.alive > 0 || d === c.army.G.deck) {
      const [tx, tz, th] = this.aim(c, d);
      const vmax = this.pace(c) * 1.3 + 0.6;
      let wx = (tx - d.x) * 0.9, wz = (tz - d.z) * 0.9;
      const wl = Math.hypot(wx, wz);
      if (wl > vmax) { wx *= vmax / wl; wz *= vmax / wl; }
      ax = wx - d.vx; az = wz - d.vz;
      d.h = turn(d.h, th, (d.chained ? 0.12 : 0.3) * dt);
    } else { ax = -d.vx; az = -d.vz; }
    const al = Math.hypot(ax, az), amax = (d.chained ? 1.2 : 2.6) * dt;
    if (al > amax) { ax *= amax / al; az *= amax / al; }
    d.vx += ax; d.vz += az;
    d.x += d.vx * dt; d.z += d.vz * dt;
  }

  // How fast this army's ships go, in metres a second: the men's own march, by the kind of ship, the river-born
  // side faster, chained ships slower. (battle.js march moves the mark no faster than this.)
  pace(c) {
    const base = (c.T.speed * 0.92) * (c.ship?.pace || 1);
    return base * (this.cfg.home === c.side ? HOME : 1) * (c.deck?.chained ? 0.5 : 1);
  }
  paceK(c) { return c.deck?.fixed ? 1 : (c.ship?.pace || 1) * (this.cfg.home === c.side ? HOME : 1) * (c.deck?.chained ? 0.5 : 1); }

  // Ships that meet stop against each other. Enemy ships that touch are locked together (grapples and planks:
  // boarding), and one driven into another at speed rams it.
  collide(dt) {
    const D = this.decks.filter((d) => !d.raft);
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
      const A = D[i], B = D[j];
      if (A.fixed && B.fixed) continue;
      const o = overlap(A.box(), B.box());
      const key = B;
      if (!o) { if (A.touch.has(key) && this.time - A.touch.get(key).t > 1.5) A.touch.delete(key); continue; }
      // closing speed along the contact normal, before the push
      const rel = (A.vx - B.vx) * o.nx + (A.vz - B.vz) * o.nz;
      const wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
      A.x -= o.nx * o.o * wa; A.z -= o.nz * o.o * wa;
      B.x += o.nx * o.o * wb; B.z += o.nz * o.o * wb;
      if (rel > 0) {
        if (!A.fixed) { A.vx -= o.nx * rel * wa; A.vz -= o.nz * rel * wa; }
        if (!B.fixed) { B.vx += o.nx * rel * wb; B.vz += o.nz * rel * wb; }
      }
      const enemies = A.side >= 0 && B.side >= 0 && A.side !== B.side;
      const first = !A.touch.has(key);
      A.touch.set(key, { t: this.time, B });
      if (first && enemies && rel > 1.6 && !A.fixed && !B.fixed && this.bs.mode === 'fight') this.ram(A, B, o, rel); // (a ship runs aground on a bank: no ram)
      else if (first && enemies) { Audio.sfx('creak', this.bs.ear((A.x + B.x) / 2, (A.z + B.z) / 2, 0.7)); this.bs.onBoard?.(A, B); }
    }
  }

  // One prow driven into another ship: the harder ship (by its prow and its speed toward the other) does the damage.
  ram(A, B, o, rel) {
    const bs = this.bs;
    const pA = (A.kind?.ram || 0.5) * Math.max(0, A.vx * o.nx + A.vz * o.nz), pB = (B.kind?.ram || 0.5) * Math.max(0, -(B.vx * o.nx + B.vz * o.nz));
    const [hit, by] = pA >= pB ? [B, A] : [A, B];
    const k = clamp(Math.max(pA, pB) / 4, 0.25, 1.4);
    // the point of contact: halfway between the two along the normal
    const cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2;
    Audio.sfx('crash', bs.ear(cx, cz, 0.6 + 0.4 * k));
    Engine.addShake(0.25 + 0.35 * k);
    for (let i = 0; i < 26 * k; i++) bs.fx.smoke.emit({ x: cx + rand(-2, 2), y: 0.6, z: cz + rand(-2, 2), vx: rand(-5, 5), vy: rand(3, 8), vz: rand(-5, 5), life: rand(0.6, 1.1), size: rand(0.25, 0.45), size1: 0.2, r: 0.32, g: 0.22, b: 0.14, a: 0.95, grav: 16, drag: 0.6, lit: true });
    this.splash(cx, cz, 2.2 * k, 14);
    // the men near the blow are thrown down, and some of them over the side
    const army = bs.armies.find((a) => a.side === hit.side), foe = army?.enemy;
    if (army) {
      let thrown = 0;
      for (const u of army.units) {
        if (u.dead || u.air || u.deck !== hit) continue;
        const d = Math.hypot(u.x - cx, u.z - cz);
        if (d > 5.5) continue;
        const ux = (u.x - cx) / (d || 1), uz = (u.z - cz) / (d || 1);
        if (thrown < 3 * k && Math.random() < 0.25 * k) {
          thrown++;
          u.air = true; u.vy = rand(4, 6.5); u.y = 0.05; u.vx = ux * rand(3, 6) + o.nx * (hit === B ? 3 : -3); u.vz = uz * rand(3, 6) + o.nz * (hit === B ? 3 : -3);
          u.lastBy = foe;
        } else { u.stun = Math.max(u.stun || 0, 0.4 * k); u.vx = ux * 2.5 * k; u.vz = uz * 2.5 * k; }
      }
      const c = hit.c;
      if (c && c.alive > 0) { c.morale -= 0.06 * k; c.shockT = 1.5; }
      bs.onRam?.(by, hit, k);
    }
  }

  // A man has come down off his feet (battle.js airPhys). In the water he drowns. True when he fell in.
  landed(u) {
    if (this.walkable(u.x, u.z)) { u.deck = this.walkable(u.x, u.z); return false; }
    this.splash(u.x, u.z, 1, 6);
    Audio.sfx('splash', this.bs.ear(u.x, u.z, 0.55));
    if (u.isGen) {
      // an officer in the river is hauled out over the nearest rail, soaked and slow for a moment
      const d = this.nearest(u.x, u.z);
      [u.x, u.z] = d.clampPt(u.x, u.z);
      u.deck = d;
      u.stun = Math.max(u.stun || 0, 0.8);
      return true;
    }
    u.sunk = true;
    u.y = WATER_Y + 0.15;
    if (!u.dead && !u.isGen) {
      const a = this.bs.armies[u.side];
      u.hp = 0;
      this.bs.killUnit(u, a, u.lastBy || a.enemy, null);
      this.bs.drowned = (this.bs.drowned || 0) + 1;
    }
    return true;
  }

  // After everyone has moved (battle.js simulate): nobody walks on water. A man who steps off a deck is put back on
  // the nearest one; an officer the same (and one who lands in the river swims to it).
  keep(dt) {
    const bs = this.bs;
    for (const a of bs.armies) {
      for (const u of a.units) {
        if (u.sunk) { if (u.dead) u.y = Math.max(WATER_Y - 1.8, u.y - dt * 0.35); continue; }
        if (u.air) continue;
        const d = this.walkable(u.x, u.z);
        if (d) { u.deck = d; continue; }
        const n = u.deck && u.deck.out(u.x, u.z) < 4 ? u.deck : this.nearest(u.x, u.z);
        [u.x, u.z] = n.clampPt(u.x, u.z);
        u.deck = n;
      }
      const G = a.G;
      if (G.air) continue;
      const d = this.walkable(G.x, G.z);
      if (d) G.deck = d;
      else {
        const n = this.nearest(G.x, G.z);
        [G.x, G.z] = n.clampPt(G.x, G.z);
        G.deck = n;
      }
    }
  }

  // Sailing round the enemy's ships to come alongside them (battle.js updateCorps, order Flank).
  flankSail(c, dt) {
    const f = c.foe;
    if (!f || !(f.alive > 0)) { if (c.order === 'flank') return; }
    const fd = f.deck || f;
    const side = c.navFlank || (c.navFlank = Math.sign(c.cz - f.cz) || (c.i % 2 ? -1 : 1));
    const reach = (fd.hw || f.hw || 6) + (c.deck?.hw || 5) + 2.5;
    // first wide of him, then in against his side
    const wide = Math.abs(c.cz - f.cz) < reach - 0.5 && Math.abs(c.cx - f.cx) > 8;
    const tz = clamp(f.cz + side * (wide ? reach + 8 : reach), -54 + 8, 54 - 8);
    const tx = f.cx - c.dir * c.slotMid;
    const spd = this.pace(c) * c.F.speed * Math.max(0.5, c.morale) * dt;
    const dx = tx - c.anchorX, dz = tz - c.anchorZ, l = Math.hypot(dx, dz);
    if (l > 0.3) { c.anchorX += (dx / l) * Math.min(l, spd); c.anchorZ += (dz / l) * Math.min(l, spd); }
  }

  // Whether this army's ships are locked to an enemy's (its men can reach him).
  inContact(c) {
    const d = c.deck;
    if (!d) return true;
    for (const [B, v] of d.touch) if (this.time - v.t < 0.5 && B.side >= 0 && B.side !== d.side) return true;
    for (const A of this.decks) if (A !== d && A.side >= 0 && A.side !== d.side && A.touch.has(d) && this.time - A.touch.get(d).t < 0.5) return true;
    return false;
  }

  // ---- fire ----
  ignite(d, k = 0.5) {
    if (d.burnT < 0 || d.raft) return;
    const was = d.burn > 0;
    d.burn = Math.max(d.burn, k);
    if (!was) { d.burnT = 0; this.bs.onIgnite?.(d); }
  }
  updateFireships(dt) {
    for (const f of this.fireships) {
      if (f.delay > 0) { f.delay -= dt; f.group.visible = this.bs.mode !== 'intro' || f.delay < 4; }
      if (f.spent) { f.burn = Math.max(0, f.burn - dt * 0.04); f.group.position.y -= dt * 0.06; continue; }
      if (f.delay > 0 || this.bs.mode !== 'fight') { f.place(dt); continue; }
      if (!this.loosed) { this.loosed = true; this.bs.onFireships?.(this.cfg.fireFrom ?? 1); }
      // the wind takes it straight at its mark
      const T = f.target;
      const tx = T.x, tz = T.z + clamp(f.z - T.z, -T.hw, T.hw);
      const dx = tx - f.x, dz = tz - f.z, l = Math.hypot(dx, dz) || 1;
      const v = this.cfg.wind ?? 5.2;
      f.vx = (dx / l) * v; f.vz = (dz / l) * v;
      f.x += f.vx * dt; f.z += f.vz * dt;
      f.h = turn(f.h, Math.atan2(dz, dx), 0.8 * dt);
      f.place(dt);
      // the crews light them and go over the side when they are close: from dark hulls to a wall of fire
      if (!(f.burn > 0) && l < 48) { f.burn = 0.2; f.burnT = 0; this.bs.fx.fireBurst(f.x, f.z, 1.1); Audio.sfx('fire', this.bs.ear(f.x, f.z, 0.7)); if (!this.lit) { this.lit = true; this.bs.onFireLit?.(f); } }
      if (f.burn > 0) f.burn = Math.min(1, f.burn + dt * 0.35);
      for (const d of this.decks) {
        if (d.fixed && !d.dyke || d.side < 0 || d.side === (this.cfg.fireFrom ?? 1)) continue;
        if (overlap(f.box(), d.box(), 0.4)) {
          f.spent = true;
          this.ignite(d, 0.65);
          this.splash(f.x, f.z, 1.5, 10);
          Audio.sfx('fire', this.bs.ear(f.x, f.z, 0.9));
          Audio.sfx('crash', this.bs.ear(f.x, f.z, 0.5));
          this.bs.fx.fireBurst(f.x, f.z, 1.6);
          Engine.addShake(0.3);
          break;
        }
      }
    }
  }
  updateFire(dt) {
    const bs = this.bs;
    let lit = 0;
    const hot = [];
    for (const d of this.decks.concat(this.fireships)) {
      if (!(d.burn > 0)) continue;
      d.burnT += dt;
      // it takes hold, burns for a while, and burns out
      const life = d.fire ? 40 : 34;
      if (d.burnT < 8) d.burn = Math.min(1, d.burn + dt * 0.06);
      else if (d.burnT > life) d.burn = Math.max(0, d.burn - dt * 0.05);
      d.charred = Math.min(1, d.charred + dt * d.burn * 0.03);
      if (d.mat) d.mat.color.setScalar(1 - d.charred * 0.65);
      if (d.burn <= 0) { d.burnT = -1; continue; }
      hot.push(d);
      lit++;
      // flames, smoke and sparks from its burning points
      const n = Math.min(d.fireAt.length, 2 + Math.round(d.burn * 6));
      for (let i = 0; i < n; i++) {
        if (Math.random() > dt * 14) continue;
        const p = d.fireAt[Math.floor(Math.random() * d.fireAt.length)];
        const [x, z] = d.world(p[0] + rand(-1, 1), p[2] + rand(-1, 1));
        const y = (d.group.position.y || 0) + p[1];
        bs.fx.add.emit({ x, y: y + rand(0, 0.6), z, vx: rand(-0.6, 0.6), vy: rand(2.5, 5), vz: rand(-0.6, 0.6) - 0.6, life: rand(0.5, 0.9), size: rand(1.4, 2.4) * (0.6 + d.burn * 0.6), size1: 0.3, r: 3.2, g: 1.3, b: 0.3, r1: 1.4, g1: 0.25, b1: 0.05, drag: 1.2 });
        if (Math.random() < 0.4) bs.fx.smoke.emit({ x, y: y + 2, z, vx: rand(-0.4, 0.4) - 0.8, vy: rand(1.5, 3), vz: rand(-0.4, 0.4), life: rand(2.5, 4), size: 2.2, size1: 6, r: 0.1, g: 0.09, b: 0.08, a: 0.45, drag: 0.5, fadeIn: 0.25 });
        if (Math.random() < 0.3) bs.fx.add.emit({ x, y: y + 1, z, vx: rand(-2, 2), vy: rand(3, 7), vz: rand(-2, 2), life: rand(0.8, 1.6), size: 0.18, size1: 0.05, r: 3, g: 1.6, b: 0.5, drag: 0.5, grav: -0.6 });
      }
      if (Math.random() < dt * 0.8 * d.burn) Audio.sfx('fire', bs.ear(d.x, d.z, 0.35 + d.burn * 0.3));
      if (d.fire) continue;
      // it hurts and frightens everyone on it, and some of them jump
      for (const a of bs.armies) {
        for (const u of a.units) {
          if (u.dead || u.deck !== d || u.air) continue;
          u.hp -= u.maxhp * 0.022 * d.burn * dt;
          if (u.hp <= 0) { bs.killUnit(u, a, a.enemy, null); continue; }
          if (Math.random() < dt * 0.018 * d.burn) {
            // over the side: the nearest edge
            const [lx, lz] = d.local(u.x, u.z);
            const ex = d.hw - Math.abs(lz);
            const [wx, wz] = d.world(lx, Math.sign(lz || 1) * (d.hw + 2.5));
            if (ex < 3) { u.air = true; u.vy = 4.5; u.y = 0.05; u.vx = (wx - u.x) * 1.4; u.vz = (wz - u.z) * 1.4; u.lastBy = a.enemy; }
          }
        }
        const G = a.G;
        if (!G.dead && G.deck === d && bs.mode === 'fight') wound(G, Math.min(G.hp - 1, G.maxhp * 0.0055 * d.burn * dt));
      }
      if (d.c && d.c.alive > 0 && bs.mode === 'fight') d.c.morale -= dt * 0.012 * d.burn;
      // the fire crosses to ships alongside, and runs along the chains
      if (d.burn > 0.45) {
        for (const [B, v] of d.touch) if (this.time - v.t < 0.6 && !(B.burn > 0) && B.burnT >= 0 && Math.random() < dt * 0.12) this.ignite(B, 0.35);
        for (const A of this.decks) if (A.touch.has(d) && this.time - A.touch.get(d).t < 0.6 && !(A.burn > 0) && A.burnT >= 0 && Math.random() < dt * 0.12) this.ignite(A, 0.35);
        for (const l of this.links || []) {
          const o = l.A === d ? l.B : l.B === d ? l.A : null;
          if (o && !(o.burn > 0) && o.burnT >= 0 && Math.random() < dt * 0.2) { this.ignite(o, 0.4); bs.onChainFire?.(d, o); }
        }
      }
    }
    // the light of the fire on the water
    hot.sort((p, q) => q.burn - p.burn);
    this.lights.forEach((l, i) => {
      const d = hot[i];
      if (!d) { l.intensity = Math.max(0, l.intensity - dt * 400); return; }
      l.position.set(d.x, 5, d.z);
      l.intensity = (260 + 140 * Math.sin(this.time * 17 + i * 3) * 0.3) * d.burn;
    });
    this.burning = lit;
  }

  // Foam off the bows and along the sides of ships under way.
  wakes(dt) {
    const fx = this.bs.fx;
    for (const d of this.decks.concat(this.fireships)) {
      if (d.fixed || d.spent || !d.group.visible) continue;
      const v = Math.hypot(d.vx, d.vz);
      if (v < 0.6) continue;
      if (Math.random() > dt * v * 2.4) continue;
      for (const s of [-1, 1]) {
        const [x, z] = d.world(d.hl + BOW * 0.6, s * d.hw * rand(0.2, 1));
        fx.smoke.emit({ x, y: WATER_Y + 0.12, z, vx: d.vx * 0.3 + rand(-0.4, 0.4), vy: 0.1, vz: d.vz * 0.3 + s * 0.8, life: rand(1.4, 2.2), size: 0.9, size1: 3.2, r: 0.86, g: 0.9, b: 0.9, a: 0.35, drag: 1.4 });
      }
    }
  }

  // White water where something heavy goes in.
  splash(x, z, k = 1, n = 8) {
    const fx = this.bs.fx;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = rand(0.4, 1) * k;
      fx.smoke.emit({ x: x + Math.cos(a) * 0.3, y: WATER_Y + 0.1, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * s * 1.6, vy: rand(3, 6) * k, vz: Math.sin(a) * s * 1.6, life: rand(0.5, 0.9), size: 0.5 * k, size1: 1.1 * k, r: 0.9, g: 0.94, b: 0.96, a: 0.7, grav: 14 });
    }
    fx.smoke.emit({ x, y: WATER_Y + 0.08, z, life: 1.4, size: 1.2 * k, size1: 4 * k, r: 0.85, g: 0.9, b: 0.9, a: 0.4 });
  }

  // Each frame (battle.js updateVisuals): the decks bob, and the chains and planks follow them.
  draw(dt) {
    this.waterU.uTime.value = Engine.time;
    for (const d of this.decks) d.place(dt);
    if (!this.links?.length) return;
    const m4 = this._m4 || (this._m4 = new THREE.Matrix4()), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    let ci = 0, pi = 0;
    for (const l of this.links) {
      // from the edge of one to the edge of the other, at the two ends of the gap between them
      const ax = l.A.x, az = l.A.z, bx = l.B.x, bz = l.B.z, len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len;
      const ra = Math.abs(ux) * (l.A.hl) + Math.abs(uz) * l.A.hw, rb = Math.abs(ux) * l.B.hl + Math.abs(uz) * l.B.hw;
      const x0 = ax + ux * ra, z0 = az + uz * ra, x1 = bx - ux * rb, z1 = bz - uz * rb;
      const gap = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(uz, ux);
      for (const off of [-1.4, 1.4]) {
        const px = -uz * off, pz = ux * off;
        const nl = Math.min(11, Math.max(2, Math.round(gap / 0.55)));
        for (let k = 0; k < nl; k++) {
          const t = (k + 0.5) / nl;
          e.set(k % 2 ? Math.PI / 2 : 0, -yaw, 0);
          q.setFromEuler(e);
          this.chainMesh.setMatrixAt(ci++, m4.compose(v.set(x0 + (x1 - x0) * t + px, 0.15 - Math.sin(t * Math.PI) * 0.35, z0 + (z1 - z0) * t + pz), q, s));
        }
      }
      e.set(0, -yaw, 0); q.setFromEuler(e);
      this.plankMesh.setMatrixAt(pi++, m4.compose(v.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2), q, new THREE.Vector3(Math.max(0.5, gap + 0.6), 1, 1)));
    }
    this.chainMesh.count = ci; this.chainMesh.instanceMatrix.needsUpdate = true;
    this.plankMesh.count = pi; this.plankMesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    for (const d of this.decks.concat(this.fireships)) d.dispose();
    this.decks = []; this.fireships = [];
    this.scene.remove(this.water); this.water.geometry.dispose(); this.water.material.dispose();
    this.scene.remove(this.flames);
    for (const l of this.lights) { this.scene.remove(l); l.dispose?.(); }
    for (const m of [this.chainMesh, this.plankMesh]) if (m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose?.(); }
  }
}

export { ROW_GAP };

// The country round a battle on the water (js/backdrop.js): the Yangzi under the red cliffs, the same river on the
// night of the fire, or the drowned plain at Fan.
export function navalPlace(place, cfg = {}) {
  if (cfg.dyke !== undefined || place === 'floodplain') return 'floodplain';
  if (cfg.fire || place === 'fleetfire') return 'redcliffsfire';
  return 'redcliffs';
}
