import * as THREE from 'three';
import { Engine } from './engine.js';
import { COAST, ISLANDS, RIVERS, LAKES, RIDGES, lakeShore, REGION_LABELS, toX, toZ, toLon, toLat } from './geo.js';
import { C } from './content.js';
import { game, CITY, GEN, fac, roadKey, roadLen } from './game.js';
import { makeFlag, flagMaterial, WIND, treeGeos, mat, buildGeneral, animateGeneral, bakeModel, castleParts, CASTLE_MATS, merge, cyl } from './models.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bannerTexture, skyMaterial } from './textures.js';
import { roleOf } from './economy.js';
import { allyOf } from './envoys.js';
import { gearDots } from './gear.js';
import { makeNoise2D, fbm, ridged, distToPolyline, distToSegment, pointInPoly, clamp, lerp, smoothstep, el, esc, mulberry32, hexToRgb, SVG, sealCls } from './util.js';
import { portrait } from './portraits.js';
import { FX } from './fx.js';
import { CityBuildings, roadCurve, townPoints, outlineOf, outsideBy } from './citybuild.js';
import { Env, triplanar } from './materials.js';
// how far a road's surface sits over the line it is laid on (armies on the map stand on it)
const ROAD_LIFT = 0.08;
const TOWN_NEAR = 50, TOWN_EDGE = 10; // px: a tap this near a town's middle, or its outline, is a tap on it (townAt)

const COAST_LINE = COAST.slice(0, -3);
const N1 = makeNoise2D(101), N2 = makeNoise2D(202), N3 = makeNoise2D(303), N4 = makeNoise2D(404);
const ISL = ISLANDS.map((p) => [...p, p[0]]);

export function landInfo(lon, lat) {
  let land = pointInPoly(lon, lat, COAST);
  let d = distToPolyline(lon, lat, COAST_LINE);
  for (let i = 0; i < ISLANDS.length; i++) {
    const inI = pointInPoly(lon, lat, ISLANDS[i]);
    const di = distToPolyline(lon, lat, ISL[i]);
    if (inI) { land = true; d = di; }
    else if (!land) d = Math.min(d, di);
  }
  return { land, d };
}

export function heightAt(lon, lat, info) {
  const { land, d } = info || landInfo(lon, lat);
  const n = fbm(N1, lon * 0.35, lat * 0.35, 5);
  if (!land) return -0.35 - Math.min(3.5, d * 1.8) + n * 0.25;
  let h = 0.2 + smoothstep(0, 1.2, d) * 0.45;
  const tib = smoothstep(104.5, 100.8, lon) * smoothstep(25.5, 28.5, lat);
  h += tib * (5.2 + ridged(N2, lon * 0.45, lat * 0.45) * 2.6);
  const yg = smoothstep(100.5, 102.5, lon) * smoothstep(109, 106.5, lon) * smoothstep(22.5, 24.5, lat) * smoothstep(29.5, 27.5, lat);
  h += yg * (1.5 + n * 0.7);
  const loess = smoothstep(103.5, 105.5, lon) * smoothstep(112.5, 110.5, lon) * smoothstep(34.6, 36, lat) * smoothstep(41, 39.2, lat);
  h += loess * (1.1 + ridged(N3, lon * 1.4, lat * 1.4) * 0.7);
  h += smoothstep(40.6, 42.2, lat) * 1.5;
  const basin = Math.exp(-(((lon - 105.3) / 1.9) ** 2 + ((lat - 30.0) / 1.3) ** 2));
  h -= basin * 1.0 * (1 - tib);
  for (const r of RIDGES) {
    const dd = distToPolyline(lon, lat, r.pts);
    if (dd < r.w * 2.6) h += r.h * Math.exp(-((dd / r.w) ** 2) * 2.2) * (0.5 + 0.75 * ridged(N3, lon * 0.9, lat * 0.9));
  }
  h += Math.max(0, fbm(N2, lon * 0.9, lat * 0.9, 4)) * 0.95 + n * 0.25;
  for (const rv of RIVERS) {
    const dd = distToPolyline(lon, lat, rv.pts);
    if (dd < 0.7) h -= (1 - dd / 0.7) ** 2 * 0.7 * Math.min(1, h * 0.8);
  }
  return Math.max(h, 0.14);
}

function lerpC(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
const lin = (hex) => hexToRgb(hex).map((v) => Math.pow(v / 255, 2.2));
const COL = {
  sand: lin('#d6c28c'), deep: lin('#1e4f62'), shallow: lin('#4c9a96'), north: lin('#92875f'), mid: lin('#567956'), south: lin('#386651'), loess: lin('#b9a06a'),
  bank: lin('#8a8458'), steppe: lin('#a7a45f'), hill: lin('#3d6052'), rock: lin('#7c7262'), high: lin('#958d72'), snow: lin('#eef1f4'), forest: lin('#20483b'),
};

// three.js keeps the buffers of a line until it is told to let go, and the routes are drawn anew every second and a half.
function wipe(group) {
  group.traverse((o) => { if (o === group) return; o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) m.dispose?.(); });
  group.clear();
}

export class MapScene {
  constructor(uiRoot) {
    this.uiRoot = uiRoot;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
    this.cam = { tx: 2, tz: -12, d: 150, pitch: 0.95, yaw: 0, tgt: null };
    this.cities = {};
    this.tokens = new Map();
    this.labelsOn = true;
    this.mode = 'idle';
    this.onPick = null;
    this.highlight = new Set();
  }

  async build(progress = () => {}) {
    const s = this.scene;
    s.environment = Engine.envMap;
    s.environmentIntensity = 0.55;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), skyMaterial({ top: '#3567ad', horizon: '#e9d2a8', bottom: '#5a6e78', sunColor: '#ffd9a0', sunDir: [-0.55, 0.42, 0.35], cloud: '#fff4e4', cover: 0.38 }));
    s.add(this.sky);
    this.hemi = new THREE.HemisphereLight(0xc6d6f0, 0x6a5638, 0.95);
    s.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffe6c2, 3.0);
    this.sunDir = new THREE.Vector3(-0.55, 0.62, 0.42).normalize();
    this.sun.castShadow = Engine.q.shadows;
    this.sun.shadow.mapSize.set(Engine.q.shadowSize, Engine.q.shadowSize);
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.05;
    s.add(this.sun, this.sun.target);
    s.fog = new THREE.Fog(0xd8c9a8, 250, 900);
    progress(0.1, 'Shaping the land…');
    await tick();
    this.buildTerrain();
    progress(0.4, 'Filling the rivers…');
    await tick();
    this.buildWater();
    this.buildRivers();
    progress(0.55, 'Laying the roads…');
    await tick();
    this.labelRoot = el('div', 'maplabels');
    this.labelRoot.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
    this.uiRoot.appendChild(this.labelRoot);
    this.fx = new FX(s);
    this.burning = new Set();
    this.content = new THREE.Group();
    s.add(this.content);
    progress(0.7, 'Raising castles…');
    await tick();
    this.loadContent();
    this.buildClouds();
    // selection ring
    const rc = document.createElement('canvas');
    rc.width = rc.height = 128;
    const g = rc.getContext('2d');
    g.strokeStyle = '#fff';
    g.lineWidth = 6;
    g.setLineDash([14, 8]);
    g.beginPath();
    g.arc(64, 64, 56, 0, Math.PI * 2);
    g.stroke();
    this.selRing = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false, color: 0xfff0c0 }));
    this.selRing.rotation.x = -Math.PI / 2;
    this.selRing.visible = false;
    this.selRing.renderOrder = 5;
    s.add(this.selRing);
    this.pathGroup = new THREE.Group();
    s.add(this.pathGroup);
    this.routeGroup = new THREE.Group();
    s.add(this.routeGroup);
    progress(0.95, 'Summoning officers…');
    this.refreshOwners();
  }

  buildClouds() {
    // Soft white puffs, worked out number by number: a canvas would come back from an iPad full of rainbow specks (js/upload.js).
    const W = 256, H = 128, rnd = mulberry32(5), clear = new Float32Array(W * H).fill(1), px = new Uint8Array(W * H * 4);
    for (let i = 0; i < 26; i++) {
      const x = 40 + rnd() * 176, y = 40 + rnd() * 50, r = 18 + rnd() * 34;
      for (let v = Math.max(0, Math.floor(y - r)); v < Math.min(H, y + r); v++) {
        for (let u = Math.max(0, Math.floor(x - r)); u < Math.min(W, x + r); u++) clear[v * W + u] *= 1 - 0.55 * Math.max(0, 1 - Math.hypot(u + 0.5 - x, v + 0.5 - y) / r);
      }
    }
    for (let k = 0; k < W * H; k++) { px.fill(255, k * 4, k * 4 + 3); px[k * 4 + 3] = Math.round(255 * (1 - clear[k]) * smoothstep(0, 34, Math.min(k % W, W - 1 - k % W, k / W | 0, H - 1 - (k / W | 0)))); } // (gone before the picture's edge)
    const tex = new THREE.DataTexture(px, W, H);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true;
    tex.needsUpdate = true;
    this.clouds = [];
    // one to a square of the map, so that they never pile up over a lord's towns (they drift together, and keep apart)
    for (let i = 0; i < 16; i++) {
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.3, depthWrite: false, color: 0xfff6ea });
      const sp = new THREE.Sprite(m);
      const w = 50 + rnd() * 36, row = i >> 2;
      sp.scale.set(w, w * 0.45, 1);
      sp.position.set(-170 + ((i % 4) + (row % 2) * 0.5 + 0.15 + rnd() * 0.3) * 85, 34 + rnd() * 14, -150 + (row + 0.2 + rnd() * 0.6) * 75);
      sp.renderOrder = 20;
      this.scene.add(sp);
      this.clouds.push(sp);
    }
  }

  // ---------- terrain ----------
  buildTerrain() {
    const seg = Engine.q.terrain;
    const W = 300, H = 300;
    const geo = new THREE.PlaneGeometry(W, H, seg, seg);
    geo.rotateX(-Math.PI / 2);
    this._terr = { hs: null, seg, W, H };
    this._terrGeo = geo;
    this.shapeGround();
    // territory texture
    this.terrCanvas = document.createElement('canvas');
    this.terrCanvas.width = this.terrCanvas.height = 512;
    this.terrTex = new THREE.CanvasTexture(this.terrCanvas);
    this.terrTex.colorSpace = THREE.SRGBColorSpace;
    this.terrTex.flipY = false; // paintTerritory paints north (z = -150) in row 0, and the shader reads v = 0 there
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    this.terrU = { uBreeze: { value: 0 }, uFill: { value: 1 }, uBorder: { value: 1 }, uRegion: { value: new THREE.Vector4(-999, -999, 999, 999) }, uShroud: { value: 0 } };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.tTerr = { value: this.terrTex };
      sh.uniforms.uBreeze = this.terrU.uBreeze;
      sh.uniforms.uFill = this.terrU.uFill;
      sh.uniforms.uBorder = this.terrU.uBorder;
      sh.uniforms.uRegion = this.terrU.uRegion;
      sh.uniforms.uShroud = this.terrU.uShroud;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D tTerr; uniform float uFill, uBorder, uShroud, uBreeze; uniform vec4 uRegion; varying vec3 vWP;
        float th(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float tn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(th(i),th(i+vec2(1,0)),f.x), mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 tr = texture2D(tTerr, vec2((vWP.x + 150.0) / 300.0, (vWP.z + 150.0) / 300.0));
        float detail = tn(vWP.xz * 1.7) * 0.5 + tn(vWP.xz * 5.3) * 0.5;
        // Distant cloud shadows, cultivated valleys and dry terraces, all anchored in world space.
        vec2 world = vWP.xz;
        float cloud = tn(world*.048 + vec2(uBreeze, .45*uBreeze));
        vec2 plot = mat2(.93, .36,-.36,.93) * world * vec2(.72,1.15);
        plot += .48 * vec2(tn(world*.25),tn(world*.22+6.7));
        float planted = smoothstep(.46,.68,tn(world*.15+2.))
                        * smoothstep(.16,.72,vWP.y) * (1.-smoothstep(1.9,3.9,vWP.y));
        vec2 edge = abs(fract(plot)-.5);
        float seam = smoothstep(.442,.492,max(edge.x,edge.y));
        vec3 crop = mix(vec3(.51,.68,.50),vec3(1.18,1.02,.63),th(floor(plot)));
        diffuseColor.rgb *= mix(vec3(1.),crop*(1.-seam*.28),planted*.78);
        diffuseColor.rgb *= (.74 + detail*.39) * (.76 + .36*smoothstep(.18,.82,cloud));
        diffuseColor.rgb *= 1.-.07*smoothstep(.87,.99,fract(vWP.y*2.5))*smoothstep(1.8,4.,vWP.y);
        float bmask = smoothstep(0.3, 0.55, tr.a);
        float tint = min(tr.a, 0.17) * uFill + bmask * 0.5 * uBorder;
        if (vWP.y > 0.05) diffuseColor.rgb = mix(diffuseColor.rgb, tr.rgb, tint);
        vec2 rq = max(vec2(uRegion.x - vWP.x, uRegion.y - vWP.z), vec2(vWP.x - uRegion.z, vWP.z - uRegion.w));
        float outside = smoothstep(0.0, 14.0, max(rq.x, rq.y)) * uShroud;
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.62, 0.56, 0.48), outside * 0.85);`);
    };
    const mesh = new THREE.Mesh(geo, m);
    mesh.receiveShadow = true;
    mesh.castShadow = Engine.q.shadows;
    this.scene.add(mesh);
    this.terrain = mesh;
    this.terrainMat = m;
  }

  // The ground as drawn: the hills, levelled where this map's towns stand, with channels cut for its rivers and lakes.
  // It is shaped again when a chapter with other towns opens. (Levelled once for the towns of every chapter, it had
  // bare platforms in its hills, and a bite out of the lake, where this map has no town.)
  groundKey() { return `${C.scenario?.castleScale ?? 1}:${C.CITIES.map((c) => `${c.lon},${c.lat}`).join(' ')}`; }
  groundFor() {
    if (!this._terrGeo || this.groundKey() === this._groundKey) return;
    this.shapeGround();
    this.buildRivers();
  }
  shapeGround() {
    const geo = this._terrGeo, pos = geo.attributes.position;
    const cols = geo.attributes.color?.array || new Float32Array(pos.count * 3);
    const hs = new Float32Array(pos.count);
    const ks = C.scenario?.castleScale ?? 1;
    // (r: how far round its middle the castle needs the ground left whole: a chapter draws its castles smaller)
    const flat = C.CITIES.map((c) => ({ x: toX(c.lon), z: toZ(c.lat), h: Math.max(0.35, heightAt(c.lon, c.lat)), r: 3.8 * ks }));
    this._flat = flat;
    this._groundKey = this.groundKey();
    // the hills themselves never change: they are worked out once
    const raw = (this._raw ||= { info: null, h: new Float32Array(pos.count) }), first = !raw.info;
    if (first) raw.info = [];
    const info = raw.info;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const lon = toLon(x), lat = toLat(z);
      if (first) { const li = landInfo(lon, lat); info.push(li); raw.h[i] = heightAt(lon, lat, li); }
      let h = raw.h[i];
      for (const f of flat) {
        const dd = Math.hypot(x - f.x, z - f.z);
        if (dd < 7) h = lerp(f.h, h, smoothstep(4.2, 7, dd));
      }
      hs[i] = h;
      pos.setY(i, h);
    }
    this._terr.hs = hs;
    const cut = this.carveRivers(pos, hs, flat);
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const lon = toLon(x), lat = toLat(z);
      const h = hs[i];
      const { land, d } = info[i];
      const slope = 1 - nrm.getY(i);
      const v = fbm(N4, lon * 2.2, lat * 2.2, 3);
      let c;
      if (!land) {
        c = lerpC(COL.sand, lerpC(COL.shallow, COL.deep, smoothstep(0.2, 1.4, d)), smoothstep(0.02, 0.25, d));
      } else {
        const latK = smoothstep(27, 36, lat);
        let base = latK < 0.5 ? lerpC(COL.south, COL.mid, latK * 2) : lerpC(COL.mid, COL.north, (latK - 0.5) * 2);
        const loess = smoothstep(103.5, 106, lon) * smoothstep(113, 110.5, lon) * smoothstep(34.5, 36.2, lat);
        base = lerpC(base, COL.loess, loess * 0.8);
        base = lerpC(base, COL.steppe, smoothstep(40.2, 42, lat) * 0.7);
        const arid = smoothstep(106, 101, lon) * smoothstep(33, 37, lat);
        base = lerpC(base, COL.loess, arid * 0.7);
        const forestN = fbm(N3, lon * 0.8, lat * 0.8, 3);
        base = lerpC(base, COL.forest, smoothstep(0.1, 0.4, forestN) * 0.45 * (1 - loess));
        if (d < 0.12 && h < 0.5) base = lerpC(base, COL.sand, 1 - d / 0.12);
        base = lerpC(base, COL.hill, smoothstep(1.0, 2.6, h) * 0.6);
        base = lerpC(base, COL.rock, clamp(smoothstep(0.25, 0.55, slope) + smoothstep(3.2, 5.5, h) * 0.6, 0, 1));
        base = lerpC(base, COL.high, smoothstep(5.0, 6.5, h) * 0.7);
        base = lerpC(base, COL.snow, smoothstep(7.0 + v * 0.8, 7.8 + v * 0.8, h) * smoothstep(104.5, 101.5, lon) * (1 - smoothstep(0.55, 0.8, slope) * 0.5));
        // a river's banks, where the channel was cut: damp earth and reeds, so the cut reads as a shore
        if (cut[i] > 0.01) base = lerpC(base, COL.bank, Math.min(0.55, cut[i] * 2.2));
        c = base;
      }
      const k = 0.86 + v * 0.22;
      cols[i * 3] = c[0] * k;
      cols[i * 3 + 1] = c[1] * k;
      cols[i * 3 + 2] = c[2] * k;
    }
    if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.attributes.color.needsUpdate = pos.needsUpdate = nrm.needsUpdate = true;
    geo.computeBoundingSphere();
  }

  // Rivers and lakes lie in channels cut into the ground as drawn. The drawn terrain is a grid of 1 to 2 map units
  // a side (by graphics setting) and the rivers are 0.5 to 1.2 units wide, so its triangles bridge the valleys:
  // laid on the ground, a river sank under it in pieces; forced downhill (the old way), it hung in sheets up to six
  // units above the valleys it crossed. Now each river's water level runs along its line (the drawn ground at its
  // middle, smoothed over a few metres and never climbing downstream by more than a trickle), and every vertex near
  // the water is cut down to just under that level, with banks that rise away from it. Lakes sit in basins the same
  // way. The cores of cities are left as they are (the castle stands there); the water rises over them instead.
  carveRivers(pos, hs, flat) {
    const T = this._terr, cell = T.W / T.seg;
    const paths = [];
    for (const rv of RIVERS) {
      const curve = new THREE.CatmullRomCurve3(rv.pts.map(([lon, lat]) => new THREE.Vector3(toX(lon), 0, toZ(lat))));
      const pts = curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.6));
      const raw = pts.map((p) => this.terrainAt(p.x, p.z));
      const L = raw.map((_, i) => {
        let s = 0, n = 0;
        for (let k = -5; k <= 5; k++) { const j = clamp(i + k, 0, raw.length - 1); s += raw[j]; n++; }
        return Math.min(s / n, raw[i] + 0.25);
      });
      // (no rule that water must run downhill: the cities on the rivers sit on raised ground, and the water must climb to them)
      // no step of more than 0.3 between neighbouring points: a spike comes down (the channel is cut for it)
      for (let i = 1; i < L.length; i++) L[i] = Math.min(L[i], L[i - 1] + 0.3);
      for (let i = L.length - 2; i >= 0; i--) L[i] = Math.min(L[i], L[i + 1] + 0.3);
      for (let i = 0; i < L.length; i++) L[i] = Math.max(L[i], 0.03);
      paths.push({ pts, L, hw: (rv.w * 1.15) / 2 });
    }
    const lakes = LAKES.map((lk) => {
      const x = toX(lk.lon), z = toZ(lk.lat), rx = lk.r * 10, rz = lk.rz * 11.5;
      let s = 0, n = 0;
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; s += this.terrainAt(x + Math.cos(a) * rx * 0.5, z + Math.sin(a) * rz * 0.5); n++; }
      // (how far out a point lies: 0 in the middle, 1 on the shore)
      const at = (px, pz) => { const u = (px - x) / rx, w = (pz - z) / rz; return Math.hypot(u, w) / lakeShore(lk, Math.atan2(w, u)); };
      return { lk, at, x, z, rx, rz, level: Math.max(0.03, Math.min(s / n, this.terrainAt(x, z)) - 0.05) };
    });
    // the river samples in a coarse grid, to find the water near each vertex quickly
    const G = 4, grid = new Map(), gk = (a, b) => a * 4096 + b;
    paths.forEach((P, r) => P.pts.forEach((p, i) => {
      const k = gk(Math.floor(p.x / G), Math.floor(p.z / G));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(r, i);
    }));
    const cut = new Float32Array(pos.count);
    const flatTo = cell * 1.15, reach = flatTo + cell * 1.5, span = Math.ceil((1.25 + reach) / G);
    const core = (x, z) => flat.some((f) => Math.abs(x - f.x) < f.r && Math.abs(z - f.z) < f.r && Math.hypot(x - f.x, z - f.z) < f.r);
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), z = pos.getZ(v), cx = Math.floor(x / G), cz = Math.floor(z / G);
      let tgt = Infinity;
      // for each river, the water level at its nearest point (not the lowest level in reach, which on a steep
      // stretch would cut the ground under the water upstream far below it)
      const near = new Map();
      for (let a = -span; a <= span; a++) for (let b = -span; b <= span; b++) {
        const list = grid.get(gk(cx + a, cz + b));
        if (!list) continue;
        for (let q = 0; q < list.length; q += 2) {
          const r = list[q], P = paths[r], i = list[q + 1], p = P.pts[i], nx = P.pts[Math.min(P.pts.length - 1, i + 1)];
          const d = distToSegment(x, z, p.x, p.z, nx.x, nx.z);
          if (d > P.hw + reach) continue;
          const o = near.get(r);
          if (!o || d < o.d) near.set(r, { d, L: P.L[i] });
        }
      }
      for (const [r, o] of near) tgt = Math.min(tgt, o.L - 0.08 + Math.max(0, o.d - paths[r].hw * 0.5 - flatTo) * 0.5);
      for (const lk of lakes) {
        const e = lk.at(x, z);
        if (e < 1 + reach / Math.min(lk.rx, lk.rz)) tgt = Math.min(tgt, lk.level - 0.08 + Math.max(0, e - 0.85) * Math.min(lk.rx, lk.rz) * 0.45);
      }
      if (tgt < hs[v] && !core(x, z)) { cut[v] = hs[v] - tgt; hs[v] = tgt; pos.setY(v, tgt); }
    }
    this._rivers = paths;
    this._lakes = lakes;
    this._rgrid = { G, grid, gk };
    return cut;
  }

  // The water nearest a point: the river (or lake) surface as drawn and how far the point is from its middle,
  // in units of the river's half width (0 in the middle, 1 at the bank). Null when no water is within reach.
  waterNear(x, z, reach = 1.5) {
    let best = null;
    const R = this._rgrid;
    if (R) {
      const cx = Math.floor(x / R.G), cz = Math.floor(z / R.G), span = Math.ceil((reach + 2) / R.G);
      for (let a = -span; a <= span; a++) for (let b = -span; b <= span; b++) {
        const list = R.grid.get(R.gk(cx + a, cz + b));
        if (!list) continue;
        for (let q = 0; q < list.length; q += 2) {
          const P = this._rivers[list[q]], i = list[q + 1], p = P.pts[i], nx = P.pts[Math.min(P.pts.length - 1, i + 1)];
          const d = distToSegment(x, z, p.x, p.z, nx.x, nx.z);
          if (d > P.hw + reach) continue;
          const e = d / P.hw;
          if (!best || e < best.e) best = { e, d, hw: P.hw, level: (P.wy ? P.wy[i] : P.L[i] + 0.12) };
        }
      }
    }
    for (const lk of this._lakes || []) {
      const e = lk.at(x, z);
      if (e < 1 + reach / Math.min(lk.rx, lk.rz) && (!best || e < best.e)) best = { e, d: 0, hw: Math.min(lk.rx, lk.rz), level: lk.level + 0.12, lake: true };
    }
    return best;
  }

  hAt(x, z) {
    return heightAt(toLon(x), toLat(z));
  }

  // The height of the terrain mesh as drawn, triangle by triangle (what a building must stand on, not sink into).
  terrainAt(x, z) {
    const T = this._terr;
    if (!T?.hs) return this.groundAt(x, z);
    const n = T.seg, cw = T.W / n, ch = T.H / n;
    const gx = clamp((x + T.W / 2) / cw, 0, n - 1e-6), gz = clamp((z + T.H / 2) / ch, 0, n - 1e-6);
    const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
    const at = (cx, cz) => T.hs[cz * (n + 1) + cx];
    const a = at(ix, iz), b = at(ix, iz + 1), c = at(ix + 1, iz + 1), d = at(ix + 1, iz);
    return fx + fz <= 1 ? a + (d - a) * fx + (b - a) * fz : c + (b - c) * (1 - fx) + (d - c) * (1 - fz);
  }

  // The terrain's own height: the hills, flattened round every city the way buildTerrain flattens them.
  groundAt(x, z) {
    let h = this.hAt(x, z);
    for (const f of this._flat || []) {
      const dd = Math.hypot(x - f.x, z - f.z);
      if (dd < 7) h = lerp(f.h, h, smoothstep(4.2, 7, dd));
    }
    return h;
  }

  buildWater() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const img = g.createImageData(256, 256);
    const n = makeNoise2D(9);
    const hgt = (x, y) => {
      const a = (x / 256) * Math.PI * 2, b = (y / 256) * Math.PI * 2;
      return fbm(n, Math.cos(a) * 2 + Math.cos(b) * 1.3, Math.sin(a) * 2 + Math.sin(b) * 1.3, 4);
    };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1);
      const i = (y * 256 + x) * 4;
      img.data[i] = 128 + dx * 200;
      img.data[i + 1] = 128 + dy * 200;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const nt = new THREE.CanvasTexture(c);
    nt.wrapS = nt.wrapT = THREE.RepeatWrapping;
    nt.repeat.set(90, 90);
    this.waterNormal = nt;
    const wm = new THREE.MeshStandardMaterial({ color: 0x184f66, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.8, normalMap: nt, normalScale: new THREE.Vector2(0.35, 0.35) });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), wm);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0;
    water.receiveShadow = true;
    water.renderOrder = -2; // (the sea, then the rivers and lakes on it, then the rings and lines on the ground)
    this.scene.add(water);
    this.water = water;
    this.riverMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, roughness: 0.16, metalness: 0.12, normalMap: nt, normalScale: new THREE.Vector2(0.45, 0.45), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }

  // edges: optional [left, right] heights for each point (a road banked across a slope), used in place of the point's own,
  // or 'drape' to lift each edge over the ground under it (a line drawn along such a road)
  ribbon(points, width, material, yOff = 0.06, taper = 0, geoOnly = false, edges = null) {
    const n = points.length;
    const pos = new Float32Array(n * 2 * 3);
    const uv = new Float32Array(n * 2 * 2);
    const idx = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const q = points[Math.min(n - 1, i + 1)], r = points[Math.max(0, i - 1)];
      let dx = q.x - r.x, dz = q.z - r.z;
      const l = Math.hypot(dx, dz) || 1;
      dx /= l; dz /= l;
      let w = width;
      if (taper) w *= smoothstep(0, taper, i / n) * 0.7 + 0.3;
      const nx = -dz * w * 0.5, nz = dx * w * 0.5;
      const y = Math.max(p.y, 0) + yOff;
      let yl = y, yr = y;
      if (edges === 'drape') {
        // laid over a banked road: each edge rises with the ground under it, so the uphill side does not sink in
        yl = Math.max(y, Math.max(this.terrainAt(p.x + nx, p.z + nz), 0) + yOff);
        yr = Math.max(y, Math.max(this.terrainAt(p.x - nx, p.z - nz), 0) + yOff);
      } else if (edges) {
        yl = Math.max(edges[0][i], 0) + yOff;
        yr = Math.max(edges[1][i], 0) + yOff;
      }
      pos.set([p.x + nx, yl, p.z + nz, p.x - nx, yr, p.z - nz], i * 6);
      if (i > 0) acc += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
      uv.set([acc * 0.2, 0, acc * 0.2, 1], i * 4);
      if (i < n - 1) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (geoOnly) return g;
    const m = new THREE.Mesh(g, material);
    m.receiveShadow = true;
    return m;
  }

  // The water of one river: deep in the middle and pale over the shallows, its banks in and out a little on either
  // side, and thinning to nothing at the very edge, at its spring, and where it runs out over the sea. (A plain strip
  // of one colour read as a painted line on the map.) The Yellow River carries its silt.
  riverStrip(pts, hw, k) {
    const AT = [-1, -0.8, -0.3, 0.3, 0.8, 1], n = pts.length, m = AT.length, noise = this._riverNoise ||= makeNoise2D(41);
    const silt = k === 0 ? 0.24 : k === 3 ? 0.12 : 0, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const deep = mix([0.02, 0.135, 0.185], [0.21, 0.2, 0.1], silt), shoal = mix([0.085, 0.27, 0.29], [0.4, 0.36, 0.2], silt);
    const pos = new Float32Array(n * m * 3), uv = new Float32Array(n * m * 2), col = new Float32Array(n * m * 4), idx = [];
    let acc = 0;
    // (over the sea bed: the mouth, faded over a few points so no end shows)
    const out = pts.map((p) => 1 - smoothstep(0.1, 0.4, -this.terrainAt(p.x, p.z)));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)], l = Math.hypot(q.x - r.x, q.z - r.z) || 1;
      const dx = (q.x - r.x) / l, dz = (q.z - r.z) / l, w = hw * (smoothstep(0, 0.25, i / n) * 0.7 + 0.3), y = Math.max(p.y, 0) + 0.12;
      if (i) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      let o = Math.min(1, i / 5); for (let j = -2; j <= 2; j++) o = Math.min(o, out[clamp(i + j, 0, n - 1)] + Math.abs(j) * 0.2);
      const strand = 0.92 + 0.16 * fbm(noise, acc * 0.5, k * 9, 2);
      AT.forEach((a, j) => {
        const side = Math.sign(a), wide = Math.abs(a) < 0.5 ? 1 : 1.04 + 0.26 * fbm(noise, acc * 0.33 + side * 40, k * 7 + 3, 2);
        const c = Math.abs(a) > 0.5 ? shoal : deep, v = (i * m + j);
        pos.set([p.x - dz * w * a * wide, y, p.z + dx * w * a * wide], v * 3);
        uv.set([acc * 0.2, (a + 1) / 2], v * 2);
        col.set([c[0] * strand, c[1] * strand, c[2] * strand, o * (Math.abs(a) === 1 ? 0 : Math.abs(a) > 0.5 ? 0.86 : 0.96)], v * 4);
        if (i < n - 1 && j < m - 1) idx.push(v, v + 1, v + m, v + 1, v + m + 1, v + m);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // ... and of a lake: rings of water out to its shore, pale at the edge
  lakeSheet(lk) {
    const RINGS = [[0, 0.96], [0.62, 0.96], [0.9, 0.88], [1.02, 0]], N = 84, deep = [0.02, 0.135, 0.185], shoal = [0.085, 0.27, 0.29];
    const pos = [], uv = [], col = [], idx = [];
    RINGS.forEach(([r, a], k) => {
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * Math.PI * 2, d = r * lakeShore(lk, t), x = Math.cos(t) * d, z = Math.sin(t) * d, c = k > 1 ? shoal : deep;
        pos.push(x, 0, z); uv.push(x * 0.9, z * 0.9); col.push(...c, a);
        if (k && i < N) { const v = k * (N + 1) + i, u = v - N - 1; idx.push(u, u + 1, v, u + 1, v + 1, v); }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  buildRivers() {
    const out = this.riverGroup ||= new THREE.Group();
    for (const o of [...out.children]) { out.remove(o); o.geometry.dispose(); }
    if (!out.parent) this.scene.add(out);
    const rgeos = [];
    (this._rivers || []).forEach((P, k) => {
      const pts = P.pts.map((p, i) => new THREE.Vector3(p.x, P.L[i], p.z));
      // where the channel could not be cut (a city's core), the water rises over the ground instead, the rise
      // spread along the river so it never steps
      const need = pts.map((p, i) => {
        const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)];
        const l = Math.hypot(q.x - r.x, q.z - r.z) || 1, nx = (-(q.z - r.z) / l) * P.hw * 0.6, nz = ((q.x - r.x) / l) * P.hw * 0.6;
        return Math.max(0, Math.max(this.terrainAt(p.x, p.z), this.terrainAt(p.x + nx, p.z + nz), this.terrainAt(p.x - nx, p.z - nz)) + 0.02 - p.y);
      });
      const up = need.slice();
      for (let i = 1; i < up.length; i++) up[i] = Math.max(up[i], up[i - 1] - 0.04);
      for (let i = up.length - 2; i >= 0; i--) up[i] = Math.max(up[i], up[i + 1] - 0.04);
      pts.forEach((p, i) => { p.y += up[i]; });
      P.wy = pts.map((p) => p.y + 0.12);
      rgeos.push(this.riverStrip(pts, P.hw, k));
    });
    const rm = new THREE.Mesh(mergeGeometries(rgeos), this.riverMat);
    rm.receiveShadow = true;
    rm.renderOrder = -1;
    out.add(rm);
    for (const lk of this._lakes || []) {
      const g = this.lakeSheet(lk.lk);
      const m = new THREE.Mesh(g, this.riverMat);
      m.position.set(lk.x, lk.level + 0.12, lk.z);
      m.scale.set(lk.rx, 1, lk.rz);
      m.renderOrder = -1;
      out.add(m);
    }
  }

  buildRoads() {
    this.roads = {};
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xc5a675, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const rnd = mulberry32(77);
    const roadGeos = [];
    const bridges = [];
    this.roadLocks = [];
    for (const [a, b, opt] of C.ROADS) {
      const A = CITY[a], B = CITY[b];
      const ax = toX(A.lon), az = toZ(A.lat), bx = toX(B.lon), bz = toZ(B.lat);
      const curve = roadCurve(ax, az, bx, bz, rnd);
      // on the ground as drawn, so a road stays on top of the flattened land round a city
      const pts = curve.getSpacedPoints(Math.max(8, Math.ceil(curve.getLength() / 0.6))).map((p) => { p.y = Math.max(0.2, this.terrainAt(p.x, p.z)); return p; });
      const edges = this.liftRoad(pts, 0.42), y0 = pts.map((p) => p.y);
      this.bridgeRoad(pts, bridges);
      // on a bridge and its ramps the road is level from side to side
      for (let i = 0; i < pts.length; i++) if (pts[i].y > y0[i]) edges[0][i] = edges[1][i] = pts[i].y;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
      const k = roadKey(a, b);
      this.roads[k] = { a: a < b ? a : b, b: a < b ? b : a, pts: a < b ? pts : [...pts].reverse(), cum: null };
      const r = this.roads[k];
      r.cum = [0];
      for (let i = 1; i < r.pts.length; i++) r.cum.push(r.cum[i - 1] + r.pts[i].distanceTo(r.pts[i - 1]));
      roadGeos.push(this.ribbon(pts, 0.42, null, ROAD_LIFT, 0, true, edges));
      if (opt?.lock) this.addRoadLock(pts, opt.lock, opt.by);
      else if (opt?.shut) this.addRoadLock(pts, opt.shut, opt.by, true);
    }
    if (!roadGeos.length) return;
    const rm = new THREE.Mesh(mergeGeometries(roadGeos), roadMat);
    rm.receiveShadow = true;
    this.content.add(rm);
    if (bridges.length) {
      const bm = new THREE.Mesh(mergeGeometries(bridges), new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.9 }));
      bm.castShadow = true;
      bm.receiveShadow = true;
      this.content.add(bm);
    }
  }

  // A road laid point by point on the ground as drawn still dipped into it in places: across a slope one edge of the
  // ribbon sat under the ground, and over a rise the straight run between two points cut under the crest (about 1% of
  // the road hidden, up to 0.25 deep, and marching armies sank to their knees there). Now the centre line, which the
  // armies walk, and each edge are lifted on their own wherever the ground between two points stands over the line
  // joining them, and the ribbon is banked across the slope from edge to edge instead of lying flat. Returns the edge
  // heights for the ribbon (left, right: the ribbon's own sides, w its width).
  liftRoad(pts, w) {
    const n = pts.length;
    const line = (s) => pts.map((p, i) => {
      const q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)];
      const l = Math.hypot(q.x - r.x, q.z - r.z) || 1, x = p.x + (-(q.z - r.z) / l) * w * 0.5 * s, z = p.z + ((q.x - r.x) / l) * w * 0.5 * s;
      return { x, z, y: s ? Math.max(0.2, this.terrainAt(x, z)) : p.y };
    });
    const lift = (L) => {
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < n - 1; i++) {
          const a = L[i], b = L[i + 1];
          for (const f of [0.25, 0.5, 0.75]) {
            const d = this.terrainAt(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f) - (a.y + (b.y - a.y) * f);
            if (d > 0) { a.y += d; b.y += d; }
          }
        }
      }
      return L;
    };
    const c = lift(line(0));
    for (let i = 0; i < n; i++) pts[i].y = c[i].y;
    return [lift(line(1)).map((p) => p.y), lift(line(-1)).map((p) => p.y)];
  }

  // Where a road crosses a river or a lake, the road rises on a wooden bridge over the water (it ran down into
  // the river bed and under the water before), with ramps either side and a rail along each edge.
  bridgeRoad(pts, out) {
    const n = pts.length, deck = new Float32Array(n), over = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const w = this.waterNear(pts[i].x, pts[i].z, 0.6);
      if (!w) continue;
      const reachE = w.lake ? 1.04 : 1 + 0.35 / w.hw;
      if (w.e < reachE) deck[i] = w.level + 0.14;
      if (w.e < (w.lake ? 1 : 1 + 0.1 / w.hw)) over[i] = 1;
    }
    // ramps: the deck comes down to the road at no more than 0.18 a point (about one in three)
    for (let i = 1; i < n; i++) deck[i] = Math.max(deck[i], deck[i - 1] - 0.18);
    for (let i = n - 2; i >= 0; i--) deck[i] = Math.max(deck[i], deck[i + 1] - 0.18);
    for (let i = 0; i < n; i++) if (deck[i] > pts[i].y) pts[i].y = deck[i];
    // each run of points over the water gets a plank deck and rails, one point longer at each end
    for (let i = 0; i < n; i++) {
      if (!over[i]) continue;
      let j = i;
      while (j + 1 < n && over[j + 1]) j++;
      const a = Math.max(0, i - 1), b = Math.min(n - 1, j + 1);
      for (let k = a; k < b; k++) {
        const p = pts[k], q = pts[k + 1], len = Math.hypot(q.x - p.x, q.z - p.z), yaw = Math.atan2(q.x - p.x, q.z - p.z);
        const g = new THREE.BoxGeometry(0.62, 0.07, len + 0.04);
        g.rotateX(-Math.atan2(q.y - p.y, len));
        g.rotateY(yaw);
        g.translate((p.x + q.x) / 2, (p.y + q.y) / 2 + 0.045, (p.z + q.z) / 2);
        out.push(g);
        for (const s of [1, -1]) {
          const ox = Math.cos(yaw) * 0.3 * s, oz = -Math.sin(yaw) * 0.3 * s;
          const r = new THREE.BoxGeometry(0.04, 0.04, len + 0.04);
          r.rotateX(-Math.atan2(q.y - p.y, len));
          r.rotateY(yaw);
          r.translate((p.x + q.x) / 2 + ox, (p.y + q.y) / 2 + 0.26, (p.z + q.z) / 2 + oz);
          out.push(r);
          const post = new THREE.BoxGeometry(0.05, 0.24, 0.05);
          post.translate(p.x + ox, p.y + 0.16, p.z + oz);
          out.push(post);
          if (k === b - 1) { const e = post.clone(); e.translate(q.x - p.x, q.y - p.y, q.z - p.z); out.push(e); }
        }
        // piles down into the water under every other point
        if ((k - a) % 2 === 0 && over[k]) for (const s of [1, -1]) {
          const ox = Math.cos(yaw) * 0.24 * s, oz = -Math.sin(yaw) * 0.24 * s, top = p.y, bot = Math.min(top - 0.2, this.terrainAt(p.x, p.z) - 0.05);
          const pl = new THREE.CylinderGeometry(0.035, 0.035, top - bot, 5);
          pl.translate(p.x + ox, (top + bot) / 2, p.z + oz);
          out.push(pl);
        }
      }
      i = j;
    }
  }

  // Barricade (cheval-de-frise) at the middle of a road that a story flag keeps closed, flying the colour of the
  // faction that put it up (Dong Zhuo's purple when the scenario names none).
  addRoadLock(pts, flag, by, shut = false) {
    const i = pts.length >> 1, p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)];
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: 0.9 });
    const cloth = new THREE.MeshStandardMaterial({ color: (by && C.FACTIONS?.[by]?.color) || 0x8a3fc2, roughness: 0.8 });
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 6), wood);
    log.rotation.z = Math.PI / 2; log.position.y = 0.32; g.add(log);
    for (let k = -2; k <= 2; k++) for (const s of [1, -1]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.9, 5), wood);
      st.position.set(k * 0.36, 0.32, 0); st.rotation.x = s * 0.75; g.add(st);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5), wood);
    pole.position.set(0.95, 0.7, 0); g.add(pole);
    const flagM = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), cloth);
    flagM.material.side = THREE.DoubleSide; flagM.position.set(1.2, 1.2, 0); g.add(flagM);
    g.position.copy(p);
    g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z) + Math.PI / 2;
    g.scale.setScalar(1.3);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    this.content.add(g);
    this.roadLocks.push({ g, flag, shut });
  }

  refreshLocks() {
    // a `lock` barricade stands until its flag is set; a `shut` one goes up when its flag is set
    for (const L of this.roadLocks || []) L.g.visible = !game.s?.flags?.[L.flag] !== L.shut;
  }

  roadPoint(from, to, t, out = new THREE.Vector3()) {
    const r = this.roads[roadKey(from, to)];
    if (!r) return out.set(0, 0, 0);
    const tt = r.a === from ? t : 1 - t;
    const L = r.cum[r.cum.length - 1] * clamp(tt, 0, 1);
    let i = 1;
    while (i < r.cum.length - 1 && r.cum[i] < L) i++;
    const k = (L - r.cum[i - 1]) / Math.max(1e-6, r.cum[i] - r.cum[i - 1]);
    return out.copy(r.pts[i - 1]).lerp(r.pts[i], clamp(k, 0, 1));
  }

  buildForests() {
    const tg = treeGeos();
    const N = Engine.q.trees;
    const rnd = mulberry32(1234);
    const pine = new THREE.InstancedMesh(tg.pine, mat('#ffffff', { r: 0.9 }), N);
    const broad = new THREE.InstancedMesh(tg.broad, mat('#ffffff', { r: 0.85, flat: true }), N);
    const bamboo = new THREE.InstancedMesh(tg.bamboo, mat('#ffffff', { r: 0.8 }), Math.floor(N / 3));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    const cityXZ = C.CITIES.map((c) => [toX(c.lon), toZ(c.lat)]);
    const roadSegs = C.ROADS.map(([a, b]) => [toX(CITY[a].lon), toZ(CITY[a].lat), toX(CITY[b].lon), toZ(CITY[b].lat)]);
    let pi = 0, bi = 0, bb = 0, tries = 0;
    while ((pi < N || bi < N) && tries < N * 12) {
      tries++;
      // Concentrate some of the existing tree budget near the playable roads.
      const focus = tries % 3 === 0 && (C.scenario?.region || C.region) && cityXZ.length
        ? cityXZ[Math.floor(rnd()*cityXZ.length)] : null;
      const x = (focus?.[0] || 0) + (rnd() - .5)*(focus ? 34 : 290);
      const z = (focus?.[1] || 0) + (rnd() - .5)*(focus ? 34 : 290);
      const lon = toLon(x), lat = toLat(z);
      const dens = fbm(N3, lon * 0.8, lat * 0.8, 3);
      if (dens < 0.08 + rnd() * 0.25) continue;
      const li = landInfo(lon, lat);
      if (!li.land || li.d < 0.15) continue;
      const h0 = heightAt(lon, lat, li);
      if (h0 > 6.2 || h0 < 0.3) continue;
      // not in the river channels or the lakes (the ground there is cut below where heightAt puts it)
      const w = this.waterNear(x, z, 0.8);
      if (w && w.e < (w.lake ? 1.12 : 1 + 0.8 / w.hw)) continue;
      const h = this.terrainAt(x, z);
      if (cityXZ.some(([cx, cz]) => Math.abs(cx - x) < 5 && Math.abs(cz - z) < 5)) continue;
      if (roadSegs.some(([ax, az, bx, bz]) => distToSegment(x, z, ax, az, bx, bz) < 1.2)) continue;
      const s = 0.21 + rnd() * 0.24;
      q.setFromAxisAngle(up, rnd() * 6.28);
      m4.compose(v.set(x, h - 0.05, z), q, sc.set(s, s * (0.9 + rnd() * 0.4), s));
      const north = lat > 33 || h > 2.5;
      if (lat < 30 && lon < 112 && rnd() < 0.3 && bb < bamboo.count) {
        bamboo.setMatrixAt(bb, m4);
        bamboo.setColorAt(bb++, col.setHSL(0.24 + rnd() * 0.05, 0.45, 0.3 + rnd() * 0.08));
      } else if ((north || rnd() < 0.3) && pi < N) {
        pine.setMatrixAt(pi, m4);
        pine.setColorAt(pi++, col.setHSL(0.28 + rnd() * 0.06, 0.45, 0.075 + rnd() * 0.065));
      } else if (bi < N) {
        broad.setMatrixAt(bi, m4);
        broad.setColorAt(bi++, col.setHSL(0.2 + rnd() * 0.1, 0.46, 0.11 + rnd() * 0.08));
      }
    }
    pine.count = pi; broad.count = bi; bamboo.count = bb;
    for (const m of [pine, broad, bamboo]) {
      m.castShadow = Engine.q.shadows;
      m.receiveShadow = true;
      this.content.add(m);
    }
  }

  buildCities() {
    const parts = { stone: [], top: [], roof: [], wood: [], gold: [], plaster: [] };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    this.ringMesh = new THREE.InstancedMesh(new THREE.RingGeometry(3.2, 3.6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), Math.max(1, C.CITIES.length));
    this.ringMesh.renderOrder = 4;
    C.CITIES.forEach((c, ci) => {
      const x = toX(c.lon), z = toZ(c.lat), h = Math.max(0.35, heightAt(c.lon, c.lat));
      const P = castleParts(c.size, c.kind);
      let rot = ((c.lon * 7) % 1) * 0.3 - 0.15;
      if (c.kind === 'gate') {
        const nb = C.ROADS.filter((r) => r.includes(c.id)).map((r) => CITY[r[0] === c.id ? r[1] : r[0]]);
        if (nb.length >= 2) rot = Math.atan2(toX(nb[1].lon) - toX(nb[0].lon), toZ(nb[1].lat) - toZ(nb[0].lat)) + Math.PI / 2;
      }
      // a chapter map may draw its castles smaller so that neighbours stand clear of each other
      const ks = C.scenario?.castleScale ?? 1;
      const sc = (c.kind === 'gate' ? 0.55 : 0.6) * ks;
      q.setFromAxisAngle(up, rot);
      m4.compose(new THREE.Vector3(x, h - 0.05, z), q, new THREE.Vector3(sc, sc, sc));
      for (const k of Object.keys(parts)) parts[k].push(P[k].clone().applyMatrix4(m4));
      const flags = [];
      const spots = [...P.flags].sort((a, b) => b[1] - a[1]).slice(0, c.kind === 'gate' ? 3 : 2);
      for (const sp of spots) {
        const f = makeFlag(mat('#888'), 1.1, 0.7);
        const wp = new THREE.Vector3(sp[0], sp[1], sp[2]).applyMatrix4(m4);
        f.position.copy(wp);
        f.scale.setScalar(sc);
        f.rotation.y = rot;
        this.content.add(f);
        flags.push(f);
      }
      m4.compose(new THREE.Vector3(x, h + 0.16, z), new THREE.Quaternion(), new THREE.Vector3(ks, 1, ks));
      this.ringMesh.setMatrixAt(ci, m4);
      this.ringMesh.setColorAt(ci, new THREE.Color(0x888888));
      this.cities[c.id] = { c, flags, ringIdx: ci, x, z, h, rot, sc, size: c.size, kind: c.kind };
    });
    const M = CASTLE_MATS();
    for (const k of Object.keys(parts)) {
      if (!parts[k].length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(parts[k]), M[k]);
      mesh.castShadow = Engine.q.shadows;
      mesh.receiveShadow = true;
      this.content.add(mesh);
    }
    this.content.add(this.ringMesh);
  }

  // (Re)build everything that depends on the active content: roads, castles, flags, forests, labels.
  loadContent() {
    this.clearTokens?.();
    this.groundFor();
    for (const o of [...this.content.children]) {
      this.content.remove(o);
      if (o.isInstancedMesh || o.isMesh) o.geometry.dispose();
    }
    for (const id of Object.keys(this.cities)) this.cities[id].label?.remove();
    this.cities = {};
    for (const b of this.burning) this.burning.delete(b);
    for (const id of Object.keys(this.floods || {})) this.setFlooded(id, false);
    this.buildRoads();
    this.buildForests();
    this.buildCities();
    this.buildTownWorks();
    this.buildLabels();
    const reg = (C.scenario?.region || C.region);
    if (reg) {
      this.terrU.uRegion.value.set(toX(reg.lon[0]), toZ(reg.lat[1]), toX(reg.lon[1]), toZ(reg.lat[0]));
      this.terrU.uShroud.value = 1;
      this.bounds = { x0: toX(reg.lon[0]) - 8, x1: toX(reg.lon[1]) + 8, z0: toZ(reg.lat[1]) - 8, z1: toZ(reg.lat[0]) + 8, dmax: 120 };
    } else {
      this.terrU.uRegion.value.set(-999, -999, 999, 999);
      this.terrU.uShroud.value = 0;
      this.bounds = { x0: -125, x1: 125, z0: -125, z1: 120, dmax: 190 };
    }
    this.paintTerritory();
  }

  // Bastions, shophouses and fields round each castle for what has been built there (js/citybuild.js).
  buildTownWorks() {
    if (!this._riverLines) {
      this._riverLines = RIVERS.map((rv) => {
        const curve = new THREE.CatmullRomCurve3(rv.pts.map(([lon, lat]) => new THREE.Vector3(toX(lon), 0, toZ(lat))));
        return { pts: curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.6)).map((p) => [p.x, p.z]), hw: rv.w * 1.15 / 2 + 0.15 };
      });
      for (const lk of LAKES) {
        const x = toX(lk.lon), z = toZ(lk.lat), pts = [];
        for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; const k = lakeShore(lk, a); pts.push([x + Math.cos(a) * k * lk.r * 10, z + Math.sin(a) * k * lk.rz * 11.5]); }
        this._riverLines.push({ pts, hw: 0.3 });
      }
    }
    this.townWorks = new CityBuildings(this.content, this.cities, {
      ks: C.scenario?.castleScale ?? 1,
      hAt: (x, z) => this.hAt(x, z),
      ground: (x, z) => this.terrainAt(x, z),
      roads: Object.values(this.roads).map((r) => ({ a: r.a, b: r.b, pts: r.pts })),
      rivers: this._riverLines,
      mats: CASTLE_MATS(),
      houseRoof: Env.tex.roof?.diff ? triplanar(new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), Env.tex.roof, 1.4, '#b29c88') : null,
      soilMat: Env.tex.dirt?.diff ? triplanar(new THREE.MeshStandardMaterial({ roughness: 1 }), Env.tex.dirt, 1.6, '#8a7458') : null,
      shadows: Engine.q.shadows,
    });
    this.townWorks.sync(game.s, Engine.time || 0, null);
  }

  setBurning(id, on) {
    if (on) this.burning.add(id); else this.burning.delete(id);
  }
  // A drowned city (events.js `flood`): a sheet of water lies round its walls until it changes hands.
  setFlooded(id, on) {
    const old = (this.floods ||= {})[id];
    if (old) { this.scene.remove(old); old.geometry.dispose(); old.material.normalMap?.dispose(); old.material.dispose(); delete this.floods[id]; }
    const ct = this.cities[id];
    if (!on || !ct) return;
    const ks = C.scenario?.castleScale ?? 1;
    let nt = null;
    if (this.waterNormal) { nt = this.waterNormal.clone(); nt.repeat.set(3, 3); nt.needsUpdate = true; }
    const mat = new THREE.MeshStandardMaterial({ color: 0x327485, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.88, depthWrite: false, normalMap: nt, normalScale: new THREE.Vector2(0.3, 0.3), alphaMap: this.floodShape() });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16.4 * ks, 16.4 * ks).rotateX(-Math.PI / 2), mat);
    m.position.set(ct.x, ct.h + 0.11, ct.z);
    m.renderOrder = 2;
    this.scene.add(m);
    this.floods[id] = m;
  }

  // The outline of standing flood water: an uneven pool with a soft shore (an alpha map, made once).
  floodShape() {
    if (this._floodShape) return this._floodShape;
    const N = 256, cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const g = cv.getContext('2d'), img = g?.createImageData?.(N, N);
    if (!img) return null; // no canvas (a headless test): a plain square of water
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = (x + 0.5) / N * 2 - 1, dy = (y + 0.5) / N * 2 - 1, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const edge = 0.8 + 0.07 * Math.sin(3 * a + 0.6) + 0.05 * Math.sin(5 * a + 2.1) + 0.03 * Math.sin(9 * a + 4.0);
      const t = Math.min(1, Math.max(0, (edge - r) / 0.14)), v = Math.round(255 * t * t * (3 - 2 * t)), k = (y * N + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return (this._floodShape = new THREE.CanvasTexture(cv));
  }

  buildLabels() {
    for (const r of this.regionLabels || []) r.d.remove();
    const reg = (C.scenario?.region || C.region);
    this.regionLabels = REGION_LABELS.filter((r) => !reg || (r.lon >= reg.lon[0] && r.lon <= reg.lon[1] && r.lat >= reg.lat[0] && r.lat <= reg.lat[1])).map((r) => {
      const d = el('div', 'rlabel', r.zh);
      this.labelRoot.appendChild(d);
      const x = toX(r.lon), z = toZ(r.lat);
      return { d, p: new THREE.Vector3(x, this.hAt(x, z) + 1, z) };
    });
    for (const id of Object.keys(this.cities)) {
      const ct = this.cities[id];
      const d = el('div', 'clabel' + (ct.c.size === 3 ? ' cap' : ''), '<div class="cn"><span class="s"></span><span class="r zh"></span><span class="n"></span><span class="g"></span></div>');
      d.querySelector('.n').textContent = ct.c.name;
      d.querySelector('.r').textContent = roleOf(ct.c).zh;
      d.querySelector('.r').title = roleOf(ct.c).name;
      this.nameTaps(d, { kind: 'city', id });
      this.labelRoot.appendChild(d);
      ct.label = d;
      ct.labelP = new THREE.Vector3(ct.x, ct.h + (ct.c.size === 3 ? 4.6 : 3.6) * (C.scenario?.castleScale ?? 1), ct.z);
      ct.sig = '';
    }
  }

  // Every name on the map again: the language has changed (js/lang.js).
  relabel() {
    for (const ct of Object.values(this.cities)) { ct.label?.remove(); ct.owner = undefined; ct.under = undefined; }
    this.buildLabels();
    this.refreshOwners();
    for (const tk of this.tokens.values()) if (tk.a) tk.lab.lastElementChild.textContent = GEN[tk.a.gen]?.name || '';
  }

  // A Night Talk lantern hangs over one city's label (docs/STORY_ENGINE.md §6). null takes it down.
  setLantern(id, open) {
    this.lanternPin?.remove();
    this.lanternPin = null;
    this.lanternCity = id;
    const label = this.cities[id]?.label;
    if (!label || !open) return;
    const pin = el('button', 'night-pin', '<span class="zh">夜話</span> Night Talk');
    pin.addEventListener('click', e => { e.stopPropagation(); open(); });
    label.appendChild(pin);
    this.lanternPin = pin;
  }

  setLabelsVisible(v) {
    this.labelsOn = v;
    if (this.labelRoot) this.labelRoot.style.display = v ? '' : 'none';
  }

  // ---------- ownership ----------
  refreshOwners() {
    if (!game.s) return;
    this.refreshLocks();
    for (const id of Object.keys(this.cities)) {
      const ct = this.cities[id];
      const owner = game.s.cities[id].owner;
      if (ct.owner === owner) continue;
      ct.owner = owner;
      const F = fac(owner);
      const fm = owner ? flagMaterial(0xffffff, bannerTexture(F, F.zh)) : flagMaterial(0x9a8f7e);
      for (const f of ct.flags) f.children[1].material = fm;
      this.ringMesh.setColorAt(ct.ringIdx, new THREE.Color(F.color).multiplyScalar(owner ? 1.6 : 0.6));
      this.ringMesh.instanceColor.needsUpdate = true;
      ct.label.style.setProperty('--fc', F.color);
      const sl = ct.label.querySelector('.s');
      sl.textContent = owner ? F.zh : '空';
      sl.className = `s${owner ? sealCls(F.zh, F.color) : ''}`;
    }
    this.paintTerritory();
  }

  paintTerritory() {
    const N = 512;
    const g = this.terrCanvas.getContext('2d');
    const img = g.createImageData(N, N);
    const pts = C.CITIES.map((c) => ({ x: toX(c.lon), z: toZ(c.lat), o: game.s?.cities[c.id].owner }));
    const owners = new Int16Array(N * N).fill(-1);
    const facList = [...new Set(pts.map((p) => p.o).filter(Boolean))];
    const facIdx = Object.fromEntries(facList.map((f, i) => [f, i]));
    const rgb = facList.map((f) => hexToRgb(fac(f).color));
    for (let y = 0; y < N; y++) {
      const z = (y / N) * 300 - 150;
      for (let x = 0; x < N; x++) {
        const wx = (x / N) * 300 - 150;
        let best = -1, bd = 22 * 22;
        for (let i = 0; i < pts.length; i++) {
          const dx = pts[i].x - wx, dz = (pts[i].z - z) * 1.05;
          const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; best = i; }
        }
        if (best >= 0 && pts[best].o) owners[y * N + x] = facIdx[pts[best].o];
      }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const o = owners[i];
      if (o < 0) continue;
      let border = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
        if (owners[yy * N + xx] !== o) { border = true; break; }
      }
      const c = rgb[o];
      img.data[i * 4] = border ? Math.min(255, c[0] * 1.3 + 40) : c[0];
      img.data[i * 4 + 1] = border ? Math.min(255, c[1] * 1.3 + 40) : c[1];
      img.data[i * 4 + 2] = border ? Math.min(255, c[2] * 1.3 + 40) : c[2];
      img.data[i * 4 + 3] = border ? 200 : 44;
    }
    g.putImageData(img, 0, 0);
    this.terrTex.needsUpdate = true;
  }

  // ---------- army tokens ----------
  syncTokens() {
    const s = game.s;
    if (!s) return;
    const live = new Set(s.armies.map((a) => a.id));
    for (const [id, tk] of this.tokens) if (!live.has(id)) this.removeToken(id);
    for (const a of s.armies) if (!this.tokens.has(a.id)) this.addToken(a);
  }
  addToken(a) {
    const g = GEN[a.gen], F = fac(a.fac);
    const src = buildGeneral(g, F, { scale: 0.62 });
    const root = new THREE.Group();
    const body = new THREE.Group();
    let baked = null, rig = null;
    if (src.isRig) {
      rig = src;
      body.add(src.root);
    } else {
      animateGeneral(src, { moving: 0.6, walk: 1.2 }, 0);
      baked = bakeModel(src.root);
      baked.scale.copy(src.root.scale);
      src.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
      body.add(baked);
    }
    root.add(body);
    this.scene.add(root);
    const fm = flagMaterial(0xffffff, bannerTexture(F, (g.zh || g.name)[0]));
    const flag = makeFlag(fm, 1.6, 1.0);
    flag.scale.setScalar(0.55);
    body.add(flag);
    flag.position.set(-0.35, 2.6, -0.4);
    const gm = { root, body, baked, rig };
    const lab = el('div', 'alabel' + (a.fac === game.s.player ? ' mine' : ''), `<span class="p"></span><span></span>`);
    lab.style.setProperty('--fc', F.color);
    lab.querySelector('.p').style.backgroundImage = `url(${portrait(g)})`;
    lab.lastElementChild.textContent = g.name;
    lab.insertAdjacentHTML('beforeend', gearDots(game.st(a.gen))); // a famous weapon or horse on the road shows from afar
    this.nameTaps(lab, { kind: 'army', id: a.id });
    this.labelRoot.appendChild(lab);
    this.tokens.set(a.id, { gm, flag, lab, walk: 0, pos: new THREE.Vector3(), yaw: 0, a });
  }
  removeToken(id) {
    const tk = this.tokens.get(id);
    if (!tk) return;
    this.scene.remove(tk.gm.root);
    tk.gm.baked?.geometry.dispose();
    tk.flag.children[0].geometry.dispose();
    tk.flag.children[1].material.dispose();
    tk.lab.remove();
    this.tokens.delete(id);
  }
  // An officer's look has changed (he has awakened): his figure on the map is built again at the next sync.
  refreshToken(genId) {
    for (const [id, tk] of [...this.tokens]) if (tk.a?.gen === genId) this.removeToken(id);
    this.syncTokens();
  }
  clearTokens() {
    for (const id of [...this.tokens.keys()]) this.removeToken(id);
  }

  armyWorldPos(a, out) {
    // officers of one column (game.marchTogether) march as one, and are drawn in file along the road, a little
    // apart, so that each can still be seen and picked
    const back = a.file ? (a.file * 0.9) / roadLen(a.path[a.i], a.path[a.i + 1]) : 0;
    return this.roadPoint(a.path[a.i], a.path[a.i + 1], Math.max(0, a.t - back), out);
  }

  // ---------- paths ----------
  showPath(path, color = 0xffd27a) {
    wipe(this.pathGroup);
    if (!path || path.length < 2) return;
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    for (let i = 0; i < path.length - 1; i++) {
      const pts = [];
      for (let k = 0; k <= 30; k++) pts.push(this.roadPoint(path[i], path[i + 1], k / 30));
      this.pathGroup.add(this.ribbon(pts, 0.6, m, 0.18, 0, false, 'drape'));
    }
  }
  clearPath() { wipe(this.pathGroup); }

  updateRoutes() {
    wipe(this.routeGroup);
    const s = game.s;
    if (!s) return;
    for (const a of s.armies) {
      if (a.fac !== s.player) continue;
      const F = fac(a.fac);
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(F.color2 || F.color).multiplyScalar(1.4), transparent: true, opacity: 0.6, depthWrite: false });
      for (let i = a.i; i < a.path.length - 1; i++) {
        const pts = [];
        const t0 = i === a.i ? a.t : 0;
        for (let k = 0; k <= 20; k++) pts.push(this.roadPoint(a.path[i], a.path[i + 1], lerp(t0, 1, k / 20)));
        this.routeGroup.add(this.ribbon(pts, 0.28, m, 0.2, 0, false, 'drape'));
      }
    }
  }

  // ---------- camera ----------
  flyTo(x, z, d = null, dur = 1.2) {
    this.cam.tgt = { x0: this.cam.tx, z0: this.cam.tz, d0: this.cam.d, x, z, d: d ?? this.cam.d, t: 0, dur };
  }
  flyToCity(id, d = 45, dur = 1.2, lift = 0) {
    const c = CITY[id];
    this.flyTo(toX(c.lon), toZ(c.lat) + 2 + d * lift, d, dur);
  }
  onDrag(dx, dy) {
    if (this.cinematic) return;
    const k = this.cam.d * 0.0022 * (900 / Math.max(500, window.innerHeight));
    this.cam.tx -= dx * k;
    this.cam.tz -= dy * k * 1.3;
    this.cam.tgt = null;
    this.clampCam();
  }
  onPinch(s) {
    if (this.cinematic) return;
    this.cam.d = clamp(this.cam.d / s, 16, this.bounds?.dmax || 190);
    this.cam.tgt = null;
  }
  // The map from the keyboard (js/appkeys.js): the arrows move it and + and - bring it nearer or further.
  keyMove(kx, kz, kn, dt) {
    if (this.cinematic) return;
    const step = this.cam.d * 0.9 * dt;
    this.cam.tx += kx * step;
    this.cam.tz += kz * step;
    if (kn) this.cam.d = clamp(this.cam.d * Math.exp(-kn * 1.4 * dt), 16, this.bounds?.dmax || 190);
    this.cam.tgt = null;
    this.clampCam();
  }
  clampCam() {
    const b = this.bounds || { x0: -125, x1: 125, z0: -125, z1: 120 };
    this.cam.tx = clamp(this.cam.tx, b.x0, b.x1);
    this.cam.tz = clamp(this.cam.tz, b.z0, b.z1);
  }
  screenOf(v) {
    const p = v.clone().project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight, vis: p.z < 1 && p.z > -1 };
  }
  // The town under a point of the screen, and how surely: under 1 on the town itself (js/citybuild.js townPoints), more
  // beside it. A town far away is small on the screen, so near its middle will do (TOWN_NEAR px).
  townAt(x, y) {
    const v = new THREE.Vector3(), ks = C.scenario?.castleScale ?? 1, ids = Object.keys(this.cities);
    let best = null;
    for (const id of ids) {
      const ct = this.cities[id], p = this.screenOf(v.set(ct.x, ct.h + 1, ct.z));
      if (!p.vis) continue;
      const near = Math.hypot(p.x - x, p.y - y);
      if (near > Math.max(window.innerWidth, window.innerHeight)) continue;
      ct.near ??= Math.min(...ids.map((o) => (o === id ? Infinity : Math.hypot(this.cities[o].x - ct.x, this.cities[o].z - ct.z))));
      const pts = townPoints(ct, ks, ct.near).map((q) => this.screenOf(v.set(...q))), line = pts.every((q) => q.vis) ? outlineOf(pts.map((q) => [q.x, q.y])) : null;
      const off = line ? outsideBy(line, x, y) : Infinity;
      if (off > TOWN_EDGE && near > TOWN_NEAR) continue;
      // (two towns under one point: the one whose middle is nearer, for its size)
      const size = line ? Math.max(...line.map(([a, b]) => Math.hypot(a - p.x, b - p.y))) : TOWN_NEAR;
      const score = off === 0 ? Math.min(0.99, near / size) : 1 + near / 1000;
      if (!best || score < best.score) best = { id, score, near };
    }
    return best;
  }
  // What a tap picks. An army beside a town has the tap that is on it, and the town the rest of its ground.
  // (`towns`: only a town will do, as when a march is given its goal)
  pickAt(x, y, towns = false) {
    const town = this.townAt(x, y);
    let army = null, ad = 44;
    if (!towns) for (const [id, tk] of this.tokens) {
      const p = this.screenOf(tk.pos.clone().setY(tk.pos.y + 1.5)), q = this.screenOf(tk.pos.clone().setY(tk.pos.y + 2.9));
      const d = Math.hypot(p.x - x, p.y - y), own = clamp(Math.abs(p.y - q.y), 22, 44); // (as large as it stands on the screen)
      if (p.vis && d < ad && (d < own || !town || (town.score >= 1 && d < town.near))) { ad = d; army = id; }
    }
    return army ? { kind: 'army', id: army } : town ? { kind: 'city', id: town.id } : null;
  }

  // The names on the map take a tap, but only what is under the finger counts. A browser on a touch screen moves a tap onto
  // a name some 10 to 15 px beside it (Chrome's "touch adjustment"), so a tap on a town went to the name of its neighbour,
  // and a march to that town never left. The click it then sends has its place moved too: only the press tells the truth.
  nameTaps(lab, o) {
    lab.addEventListener('pointerdown', (e) => { this.pressed = { lab, x: e.clientX, y: e.clientY }; });
    lab.addEventListener('click', (e) => {
      e.stopPropagation();
      const d = this.pressed?.lab === lab ? this.pressed : null, r = lab.getBoundingClientRect();
      this.pressed = null;
      if (e.detail && !d) return; // (the finger was on the map itself, which has had this tap)
      const on = !d || (d.x >= r.left && d.x <= r.right && d.y >= r.top && d.y <= r.bottom);
      this.onPick?.((!on && this.pickAt(d.x, d.y, !!this.townsOnly?.())) || o); // (beside a name and on nothing else: the name)
    });
  }

  select(obj) {
    this.selected = obj;
    for (const id of Object.keys(this.cities)) this.cities[id].label.classList.toggle('sel', obj?.kind === 'city' && obj.id === id);
    for (const [id, tk] of this.tokens) tk.lab.classList.toggle('sel', obj?.kind === 'army' && obj.id === id);
  }
  setDest(ids) {
    this.highlight = new Set(ids || []);
    for (const id of Object.keys(this.cities)) this.cities[id].label.classList.toggle('dest', this.highlight.has(id));
  }

  // ---------- frame ----------
  update(dt, rawDt) {
    WIND.value += rawDt;
    this.sky.material.uniforms.uTime.value += rawDt;
    if (this.waterNormal) { this.waterNormal.offset.x += rawDt * 0.004; this.waterNormal.offset.y += rawDt * 0.0025; }
    const c = this.cam;
    if (this.cinematic) {
      this.cinT = (this.cinT || 0) + rawDt;
      const t = this.cinT * 0.035;
      const b = this.bounds;
      const cx = b && (C.scenario || C.region) ? (b.x0 + b.x1) / 2 : 5, cz = b && (C.scenario || C.region) ? (b.z0 + b.z1) / 2 : -10;
      const rx = b && (C.scenario || C.region) ? (b.x1 - b.x0) * 0.3 : 30, rz = b && (C.scenario || C.region) ? (b.z1 - b.z0) * 0.25 : 20;
      c.tx = Math.sin(t) * rx + cx;
      c.tz = Math.cos(t * 0.8) * rz + cz;
      c.d = ((C.scenario || C.region) ? 60 : 95) + Math.sin(t * 1.3) * ((C.scenario || C.region) ? 12 : 20);
    } else if (c.tgt) {
      const T = c.tgt;
      T.t += rawDt;
      const k = clamp(T.t / T.dur, 0, 1);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      c.tx = lerp(T.x0, T.x, e);
      c.tz = lerp(T.z0, T.z, e);
      c.d = lerp(T.d0, T.d, e);
      if (k >= 1) c.tgt = null;
    }
    const zk = smoothstep(16, 190, c.d);
    const pitch = this.cinematic ? 0.55 : lerp(0.72, 1.12, zk);
    const groundY = Math.max(0.5, this.hAt(c.tx, c.tz));
    this.camera.position.set(c.tx, groundY + c.d * Math.sin(pitch), c.tz + c.d * Math.cos(pitch));
    this.camera.lookAt(c.tx, groundY, c.tz);
    const portraitMode = window.innerHeight > window.innerWidth;
    this.camera.fov = portraitMode ? 55 : 40;
    this.camera.updateProjectionMatrix();
    if (this.terrU) {
      this.terrU.uBreeze.value = Engine.time * .018;
      this.terrU.uBorder.value = smoothstep(28, 85, c.d);
      this.terrU.uFill.value = 0.35 + 0.65 * smoothstep(25, 90, c.d);
    }
    this.scene.fog.near = c.d * 1.6;
    this.scene.fog.far = c.d * 5 + 200;
    // shadows follow view
    const sh = this.sun.shadow.camera;
    const ext = c.d * 0.9 + 10;
    sh.left = -ext; sh.right = ext; sh.top = ext; sh.bottom = -ext; sh.near = 1; sh.far = 600;
    sh.updateProjectionMatrix();
    this.sun.target.position.set(c.tx, 0, c.tz);
    this.sun.position.copy(this.sunDir).multiplyScalar(250).add(this.sun.target.position);
    // army tokens
    this.syncTokens();
    const tmp = new THREE.Vector3();
    for (const [, tk] of this.tokens) {
      const a = tk.a;
      if (!game.s.armies.includes(a)) continue;
      this.armyWorldPos(a, tmp);
      const moving = !game.paused;
      if (tk.pos.lengthSq() === 0) {
        // a new army faces down its road from the start, rather than from the world's centre toward its first spot
        const ah = this.roadPoint(a.path[a.i], a.path[a.i + 1], Math.min(1, a.t + 0.05));
        tk.pos.copy(tmp);
        if (ah.lengthSq() > 0 && Math.hypot(ah.x - tmp.x, ah.z - tmp.z) > 0.001) tk.yaw = Math.atan2(ah.x - tmp.x, ah.z - tmp.z);
      }
      const dx = tmp.x - tk.pos.x, dz = tmp.z - tk.pos.z;
      if (Math.hypot(dx, dz) > 0.001) {
        // the column wheels round a bend in the road over a moment, not in a single frame
        let d = Math.atan2(dx, dz) - (tk.yaw || 0);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        tk.yaw = (tk.yaw || 0) + d * Math.min(1, rawDt * 7 * Math.max(1, game.speed || 1));
      }
      tk.pos.copy(tmp);
      tk.walk += moving ? rawDt * 9 * (game.speed || 1) : 0;
      tk.gm.root.position.copy(tmp);
      tk.gm.root.position.y += ROAD_LIFT; // feet on the road's surface, not in it
      tk.gm.root.rotation.y = tk.yaw;
      // marching columns kick up a trail of dust
      if (moving && this.fx?.smoke && Math.random() < rawDt * 7 * Math.min(2, game.speed || 1)) {
        this.fx.smoke.emit({ x: tmp.x - Math.sin(tk.yaw) * 0.4 + (Math.random() - 0.5) * 0.4, y: tmp.y + 0.12, z: tmp.z - Math.cos(tk.yaw) * 0.4 + (Math.random() - 0.5) * 0.4,
          vx: (Math.random() - 0.5) * 0.3, vy: 0.18 + Math.random() * 0.2, vz: (Math.random() - 0.5) * 0.3, life: 1.1 + Math.random() * 0.7, size: 0.5, size1: 1.5, r: 0.74, g: 0.66, b: 0.5, a: 0.3, drag: 1.2 });
      }
      if (tk.gm.rig) tk.gm.rig.update({ moving: moving ? 1 : 0, walk: tk.walk }, Engine.time);
      else {
        tk.gm.body.position.y = moving ? Math.abs(Math.sin(tk.walk)) * 0.12 : 0;
        tk.gm.body.rotation.x = moving ? Math.sin(tk.walk) * 0.06 : 0;
      }
    }
    for (const id of this.burning) {
      const ct = this.cities[id];
      if (!ct) continue;
      if (Math.random() < 0.5) this.fx.fireBurst(ct.x + (Math.random() - 0.5) * 4, ct.z + (Math.random() - 0.5) * 4, 0.22);
    }
    if (this.townWorks) {
      const now = Engine.time || 0;
      this.townWorks.sync(game.s, now, this.fx);
      this.townWorks.animate(now);
    }
    this.fx?.update(dt);
    if (this.clouds) {
      const op = smoothstep(55, 150, c.d) * 0.36; // (a town is always seen through them)
      for (const cl of this.clouds) {
        cl.position.x += rawDt * 1.4;
        if (cl.position.x > 170) cl.position.x = -170;
        cl.material.opacity = op;
        cl.visible = op > 0.01;
      }
    }
    // selection ring
    if (this.selected) {
      let p = null;
      if (this.selected.kind === 'city') { const ct = this.cities[this.selected.id]; p = new THREE.Vector3(ct.x, ct.h + 0.2, ct.z); this.selRing.scale.setScalar(9); }
      else { const tk = this.tokens.get(this.selected.id); if (tk) { p = tk.pos.clone().setY(tk.pos.y + 0.2); this.selRing.scale.setScalar(4); } }
      this.selRing.visible = !!p;
      if (p) this.selRing.position.copy(p);
      this.selRing.rotation.z += rawDt * 0.8;
    } else this.selRing.visible = false;
    this.updateLabels();
  }

  // The parts of the map's HUD that have no backdrop of their own (the bar along the top, the buttons down the
  // right with their captions, the objective): a label under one would put text across text. Read now and then.
  hudRects() {
    const t = performance.now(), wh = window.innerWidth + 'x' + window.innerHeight;
    if (!this._hr || t - this._hr.t > 400 || this._hr.wh !== wh) {
      const R = [];
      const top = document.querySelector('.mhud .mh-top');
      const tr = top?.getBoundingClientRect();
      if (tr?.height) R.push([0, 0, window.innerWidth, tr.bottom - (parseFloat(getComputedStyle(top).paddingBottom) || 0) + 2]);
      for (const n of document.querySelectorAll('.mhud .mh-right, .mhud .mh-obj, .mhud .mh-res, .layer > .banner')) { // (upright, the gold and food hang below the bar)
        const r = n.getBoundingClientRect();
        if (r.width && r.height && getComputedStyle(n).visibility !== 'hidden') R.push([r.left, r.top, r.right, r.bottom]);
      }
      this._hr = { t, wh, R };
    }
    return this._hr.R;
  }

  updateLabels() {
    if (!this.labelsOn || !this.labelRoot) return;
    const w = window.innerWidth, h = window.innerHeight;
    const v = new THREE.Vector3();
    const s = game.s;
    const far = this.cam.d > 120, small = this.cam.d > 88;
    this.labelRoot.classList.toggle('far', small);
    // the labels' sizes, read in one go and only now and then (never between this frame's writes)
    const now = performance.now(), M = this._lm, mk = `${w}x${h}${small ? 'f' : ''}`;
    if (!M || M.k !== mk || M.dirty || now - M.t > 1500) {
      for (const id of Object.keys(this.cities)) { const ct = this.cities[id], lw = ct.label.offsetWidth; if (lw) { ct.lw = lw; ct.lh = ct.label.offsetHeight; } }
      for (const [, tk] of this.tokens) { const lw = tk.lab.offsetWidth; if (lw) { tk.lw = lw; tk.lh = tk.lab.offsetHeight; } }
      this._lm = { k: mk, t: now, dirty: false };
    }
    const HR = this.hudRects();
    const hits = (x0, y0, x1, y1, R) => R.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]);
    const under = (node, o, on) => { if (o.under !== on) { o.under = on; node.classList.toggle('under', on); } };
    const towns = []; // (the boxes of the town labels on show: an army's label keeps off them)
    const mate = s && allyOf(game, s.player);
    const placed = [];
    for (const id of Object.keys(this.cities)) {
      const ct = this.cities[id];
      v.copy(ct.labelP).project(this.camera);
      const vis = v.z < 1 && v.x > -1.2 && v.x < 1.2 && v.y > -1.2 && v.y < 1.2;
      const show = vis && !(far && ct.c.size === 1 && !this.highlight.has(id) && id !== this.lanternCity);
      ct.label.style.display = show ? '' : 'none';
      if (!vis) continue;
      const lx = Math.round((v.x * 0.5 + 0.5) * w), ly = Math.round((-v.y * 0.5 + 0.5) * h), lw = ct.lw || 110, lh = ct.lh || 26;
      const hid = hits(lx - lw / 2, ly - lh, lx + lw / 2, ly, HR);
      under(ct.label, ct, hid);
      placed.push({ ct, x: lx, y: ly, lw, lh, on: show && !hid });
      if (s) {
        const n = game.gensIn(id).length;
        const siege = s.armies.some((a) => a.dest === id && a.fac !== s.cities[id].owner && a.path[a.i + 1] === id);
        const cut = !!s.cut?.[id];
        const ally = !!mate && s.cities[id].owner === mate;
        const sig = n + '|' + siege + '|' + cut + '|' + ally;
        if (sig !== ct.sig) {
          ct.sig = sig;
          if (this._lm) this._lm.dirty = true;
          ct.label.classList.toggle('cut', cut);
          ct.label.classList.toggle('ally', ally);
          ct.label.querySelector('.g').innerHTML = n ? `${SVG.flag}${n}` : '';
          ct.label.classList.toggle('siege', siege);
        }
      }
    }
    // Towns close together on the screen (the map seen from far off): their names move apart sideways until none
    // lies on another, each by no more than two fifths of its own width. A row of three or more settles in a few
    // rounds: the one in the middle is pushed from both sides, so one round is not enough.
    const shown = placed.filter((o) => o.on);
    for (const o of shown) o.x0 = o.x;
    for (let round = 0, moved = true; round < 6 && moved; round++) {
      moved = false;
      for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
        const A = shown[i], B = shown[j];
        const ox = Math.min(A.x + A.lw / 2, B.x + B.lw / 2) - Math.max(A.x - A.lw / 2, B.x - B.lw / 2);
        const oy = Math.min(A.y, B.y) - Math.max(A.y - A.lh, B.y - B.lh);
        if (ox <= 0 || oy <= 2) continue;
        const [L, R] = A.x <= B.x ? [A, B] : [B, A], d = ox / 2 + 1;
        const lx = Math.max(L.x0 - L.lw * 0.4, L.x - d), rx = Math.min(R.x0 + R.lw * 0.4, R.x + d);
        if (lx !== L.x || rx !== R.x) moved = true;
        L.x = lx; R.x = rx;
      }
    }
    for (const o of placed) {
      o.ct.label.style.transform = `translate(${Math.round(o.x)}px,${o.y}px) translate(-50%,-100%)`;
      if (o.on) towns.push([o.x - o.lw / 2, o.y - o.lh, o.x + o.lw / 2, o.y]);
    }
    // Officers of one house whose labels would lie on one another (a column at its start, or in file on the road)
    // share one label: the first of them (the selected one, if it is among them) with the number of the others.
    // A label that would cover a town's name hangs below its officer instead.
    const groups = [];
    for (const [, tk] of this.tokens) {
      v.copy(tk.pos).setY(tk.pos.y + 3.2).project(this.camera);
      if (!(v.z < 1)) { tk.lab.style.display = 'none'; continue; }
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h, lw = tk.lw || 90, lh = tk.lh || 26;
      const g = groups.find((o) => o.fac === tk.a.fac && Math.abs(o.x - x) < lw * 0.6 && Math.abs(o.y - y) < lh * 0.8);
      if (g) g.tks.push({ tk, x, y });
      else groups.push({ x, y, fac: tk.a.fac, tks: [{ tk, x, y }] });
    }
    for (const g of groups) {
      const top = g.tks.find((o) => o.tk.lab.classList.contains('sel')) || g.tks[0], lead = top.tk;
      g.x = top.x; g.y = top.y;
      g.tks = g.tks.map((o) => o.tk);
      for (const tk of g.tks) if (tk !== lead) tk.lab.style.display = 'none';
      const more = g.tks.length > 1 ? `+${g.tks.length - 1}` : '';
      if (lead.more !== more) { lead.more = more; if (more) lead.lab.dataset.more = more; else delete lead.lab.dataset.more; if (this._lm) this._lm.dirty = true; }
      for (const tk of g.tks) if (tk !== lead && tk.more) { tk.more = ''; delete tk.lab.dataset.more; }
      const lw = lead.lw || 90, lh = lead.lh || 26;
      let x = g.x, y = g.y;
      const T = towns.find((r) => x - lw / 2 < r[2] && x + lw / 2 > r[0] && y - lh < r[3] && y > r[1]);
      if (T) {
        // the places it may go instead, in order: under its officer, then beside the town's name (right, left),
        v.copy(lead.pos).project(this.camera);
        // (then above the town's name, then lower still; with no place clear, the one that covers least)
        const yu = (-v.y * 0.5 + 0.5) * h + lh + 6;
        const share = (cx, cy, R) => R.reduce((n, r) => n + Math.max(0, Math.min(cx + lw / 2, r[2]) - Math.max(cx - lw / 2, r[0])) * Math.max(0, Math.min(cy, r[3]) - Math.max(cy - lh, r[1])), 0);
        let best = null;
        for (const [cx, cy] of [[x, yu], [T[2] + lw / 2 + 4, T[3]], [T[0] - lw / 2 - 4, T[3]], [(T[0] + T[2]) / 2, T[1] - 3], [x, yu + lh + 4]]) {
          const n = share(cx, cy, towns) + 2 * share(cx, cy, HR);
          if (!best || n < best.n) best = { n, cx, cy };
          if (!n) break;
        }
        x = best.cx; y = best.cy;
      }
      lead.lab.style.display = '';
      lead.lab.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      under(lead.lab, lead, hits(x - lw / 2, y - lh, x + lw / 2, y, HR));
    }
    const showR = this.cam.d > 70;
    for (const r of this.regionLabels) {
      if (!showR) { r.d.style.display = 'none'; continue; }
      v.copy(r.p).project(this.camera);
      const rx = (v.x * 0.5 + 0.5) * w, ry = (-v.y * 0.5 + 0.5) * h;
      const vis = v.z < 1 && !hits(rx - 40, ry - 14, rx + 40, ry + 14, HR);
      r.d.style.display = vis ? '' : 'none';
      if (vis) r.d.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    }
  }

  captureFx(cityId) {
    const ct = this.cities[cityId];
    if (!ct) return;
    for (let i = 0; i < 6; i++) this.fx.fireBurst(ct.x + (Math.random() - 0.5) * 3, ct.z + (Math.random() - 0.5) * 3, 0.5);
    this.fx.ring(ct.x, ct.z, 1, 8, fac(game.s.cities[cityId].owner).color, 1.2, ct.h + 0.3, 3);
  }
  battleFx(x, z) {
    this.fx.sparks(x, 1.5, z, 20, [1, 0.8, 0.4], 4);
  }
}

function tick() {
  return new Promise((r) => setTimeout(r, 0));
}
