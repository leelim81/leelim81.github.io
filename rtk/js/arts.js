import { petals, breaker, descend, flow, fountain, herd, piercingWind, relic } from './brushfx.js';
// Signature arts 絕技: every officer's own musou move.
//
// supers.js holds the five moves written first (Guan Yu, Lu Bu, Zhang Fei, Zhao Yun, Cao Cao) and the rules every
// special obeys (launch() is the one place a special hurts anybody). This file adds a move for everyone else:
// a set of effects, a kit of "beats" made from them, and one run() per officer composed from the kit. No two
// officers share a move. An officer with no entry of his own (one a chapter adds) gets a move drawn from his
// id by fallbackArt(), so nobody is left with a shared one.
//
// Damage: a move says how often it may strike one man (hits) and all its beats share one `once` map. Each blow
// does tD * D / hits to a soldier and gD * Dg / hits to the officer, so however a move is choreographed no
// target can take more than tD * D (gD * Dg) from it, and the kill budget (a.spCap) caps the dead as before.
// tools/supers-audit.cjs holds every move to the same bands.
//
// An awakened officer (level 20, js/troops.js) casts the awakened form: everything a little wider, and one
// more beat that only the awakened form has (the entry's `fin`).
import * as THREE from 'three';
import { Engine, REDUCED_MOTION } from './engine.js';
import { Audio } from './audio.js';
import { SUPERS, launch, hitStop, strikeSpot, heading, inLane, aimSpecial, specialAim, shockDome, crescentWave, dragonSpirit, skyBlade, roarRing, slam, burst, converge, leap, leapTo, flash, additive, clampX, clampZ } from './supers.js';

const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const C3 = (c) => new THREE.Color(c);
const glow = (c, k = 1.8) => new THREE.MeshBasicMaterial({ color: C3(c).multiplyScalar(k), ...additive({ opacity: 0.9 }) });
const emit3 = (b, c, o, k = 3) => { const q = C3(c); b.fx.add.emit({ r: q.r * k, g: q.g * k, b: q.b * k, ...o }); };

// ---------- effects ----------
// A seal on the ground: two rings, eight marks and one great character. Drawn once per character.
const SEALS = new Map();
function sealTex(zh) {
  if (SEALS.has(zh)) return SEALS.get(zh);
  let tex = null;
  if (typeof document !== 'undefined') {
    const S = 256, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext?.('2d');
    if (g) {
      const C = S / 2;
      g.strokeStyle = '#fff';
      g.lineWidth = 7; g.beginPath(); g.arc(C, C, C * 0.94, 0, TAU); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.arc(C, C, C * 0.8, 0, TAU); g.stroke();
      g.beginPath(); g.arc(C, C, C * 0.56, 0, TAU); g.stroke();
      g.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        g.beginPath(); g.moveTo(C + Math.cos(a) * C * 0.6, C + Math.sin(a) * C * 0.6); g.lineTo(C + Math.cos(a) * C * 0.78, C + Math.sin(a) * C * 0.78); g.stroke();
        g.beginPath(); g.arc(C + Math.cos(a + TAU / 16) * C * 0.87, C + Math.sin(a + TAU / 16) * C * 0.87, 4, 0, TAU); g.fill();
      }
      g.fillStyle = '#fff';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${Math.round(S * 0.42)}px "Ma Shan Zheng", "Brush More", "Brush Hant More", "Noto Serif TC", serif`;
      g.fillText(zh, C, C + S * 0.02);
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
    }
  }
  SEALS.set(zh, tex);
  return tex;
}
// The seal lies on the ground at (x, z), turns slowly, and fades. Without a canvas (headless) a plain ring stands in.
export function groundSeal(b, x, z, R, zh, color, { life = 1.5, spin = 0.9, y = 0.12 } = {}) {
  const tex = sealTex(zh);
  if (!tex) { b.fx.ring(x, z, R * 0.6, R, color, life * 0.6, y, 2); return null; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, color: C3(color).multiplyScalar(2.2), ...additive({ opacity: 0 }) }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.renderOrder = 10;
  const sp = spin * (Math.random() < 0.5 ? -1 : 1);
  return b.fx.spawn(m, life, (k, o, dt) => {
    const s = R * (0.55 + 0.45 * Math.min(1, k * 5));
    o.scale.set(s, s, 1);
    o.rotation.z += sp * dt;
    o.material.opacity = Math.min(1, k * 6) * (k < 0.7 ? 1 : (1 - k) / 0.3);
  });
}

// A great weapon of light that falls point-first and drives into the earth. shape: sword (supers.js skyBlade),
// spear, halberd, glaive, axe, mace, hammer, pillar.
export function skyWeapon(b, x, z, color, shape = 'sword', { len = 16, fall = 0.4, stay = 1.1, onImpact = null, lean = 0, wall = false } = {}) {
  b.flight?.(wall ? 'wall' : 'fall', [[x, 0, z]], len * 0.5);
  return descend(b.fx,x,z,color,shape,len,fall,stay,onImpact,lean);
}

// Spikes that burst out of the ground in a knot round (x, z): ice (bright, additive) or rock (dull, solid).
export function spikes(b, x, z, color, { n = 7, R = 2.4, h = 5, life = 1.1, rock = false } = {}) {
  // A cluster is a single mesh. Offset the fracture lines, expose light
  // edges, and leave the shaded planes dark enough to read against the dust.
  const verts = [], shades = [], faces = [];
  const base = C3(color), light = C3(rock ? 0xe8b579 : 0xe6fbff);
  for (let i = 0; i < n; i++) {
    const ang = rand(0,TAU), r = i ? rand(.3,R) : 0, hh = h*(i ? rand(.45,.9) : 1);
    const radius = rand(.35,.7)*(rock ? 1.48 : 1.07), count = rock ? 6 : 5;
    const dx = Math.cos(ang), dz = Math.sin(ang), off = verts.length/3;
    for (let j=0;j<count;j++) {
      const theta = j*TAU/count + ang, u = Math.cos(theta), v = Math.sin(theta);
      for (let k=0;k<3;k++) {
        const level = k===0 ? -.05 : k===1 ? .34+.18*u : .84+.15*v;
        const w = radius*(k===0 ? 1.28 : k===1 ? 1 : rock ? .62 : .21);
        const d = r+level*hh*.23;
        verts.push(dx*d+u*w,level*hh,dz*d+v*w);
        const c = base.clone().multiplyScalar(.35+.43*k+.3*u);
        if (k===2) c.lerp(light,rock ? .32 : .77);
        shades.push(...c.toArray());
        if (k) {
          const l=off+j*3+k, right=off+((j+1)%count)*3+k;
          faces.push(l-1,l,right-1,l,right,right-1);
        }
      }
      faces.push(off+j*3+2,off+count*3,off+((j+1)%count)*3+2);
    }
    verts.push(dx*(r+hh*.29),hh,dz*(r+hh*.29)); shades.push(...light.toArray());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  geo.setIndex(faces);
  const m = new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:rock});
  m.forceSinglePass = true;
  const g = new THREE.Mesh(geo,m);
  g.position.set(x, 0, z);
  g.userData.crag = true; // (cleared from the picture for the finish: js/musoufin.js)
  if (rock) b.fx.dust(x, z, 8, undefined, R * 0.6); else emit3(b, color, { x, y: 1, z, life: 0.25, size: R * 3, size1: R }, 2);
  return b.fx.spawn(g, life, (k, o) => {
    o.scale.y = k < 0.12 ? k / 0.12 : k > 0.7 ? Math.max(0.01, (1 - k) / 0.3) : 1;
    m.opacity = k > 0.7 ? (1 - k) / 0.3 : rock ? 1 : 0.9;
  });
}

// A rolling wall (water, sand, flame) that travels along (ux, uz). onStep(x, z, k, dist) as crescentWave.
export function rollWave(b, x, z, ux, uz, color, { w = 16, h = 4, speed = 26, life = 1.2, onStep = null, spray = 0xffffff } = {}) {
  const m = breaker(color,w,h);
  m.rotation.y = Math.atan2(ux,uz);
  b.flight?.('wave', [[x, 0, z], [x + ux * speed * life, 0, z + uz * speed * life]], w / 2);
  let dist = 0;
  const px = -uz, pz = ux;
  return b.fx.spawn(m, life, (k, o, dt) => {
    dist += speed * dt;
    const wx = x + ux * dist, wz = z + uz * dist;
    o.position.set(wx, 0, wz);
    o.scale.set(1, 0.6 + 0.4 * Math.sin(Math.min(1, k * 3) * Math.PI / 2), 1);
    flow(o,k*life,.78*Math.min(1,(1-k)*4));
    for (let i = 0; i < 3; i++) { const s = rand(-w / 2, w / 2); emit3(b, spray, { x: wx + px * s, y: rand(h * 0.5, h), z: wz + pz * s, vx: ux * speed * 0.4, vy: rand(2, 6), vz: uz * speed * 0.4, life: 0.5, size: 1, size1: 0.1, grav: 9 }, 2); }
    onStep?.(wx, wz, k, dist);
  });
}

// A jagged arc of lightning between two points.
export function arcBolt(b, x0, y0, z0, x1, y1, z1, color, width = 1.1) {
  let ax = x0, ay = y0, az = z0;
  const n = 4;
  for (let i = 1; i <= n; i++) {
    const t = i / n, j = i < n ? 1.3 : 0;
    const bx = x0 + (x1 - x0) * t + rand(-j, j), by = y0 + (y1 - y0) * t + rand(-j, j), bz = z0 + (z1 - z0) * t + rand(-j, j);
    b.fx.streak(ax, ay, az, bx, by, bz, color, width, 0.28);
    ax = bx; ay = by; az = bz;
  }
  b.fx.sparks(x1, y1, z1, 10, [0.8, 0.9, 1], 8);
}

// A sharp thrust carries several tapering ribbons of wind.
export function lightLance(b, x0, z0, x1, z1, color, { width = 1.6, life = 0.5, y = 1.5 } = {}) {
  b.flight?.('lance', [[x0, y, z0], [x1, y, z1]], 2.8);
  return piercingWind(b.fx,x0,z0,x1,z1,y,color,width,life);
}

// Winding currents gather into a closing ring.
export function lightCage(b, x, z, R, color, { n = 12, h = 9, life = 1.0, close = 0.75 } = {}) {
  return fountain(b.fx,x,z,h,R,color,life,close,n);
}

// Blades of light that wheel round a moving point (pos() gives [x, z]) and spread as they go.
export function orbitBlades(b, pos, color, { n = 6, R0 = 2.2, R1 = 4.5, life = 1.0, y = 1.6, len = 3.2, spin = 9 } = {}) {
  const g = new THREE.Group();
  const blades = [], blade = relic('sword',len,color);
  for (let i = 0; i < n; i++) {
    const o = i ? blade.clone() : blade;
    o.userData.keepMat = o.userData.keepGeo = i > 0;
    o.rotation.z = Math.PI / 2;
    o.rotation.x = .48;
    o.position.x = len*.5;
    const h = new THREE.Group();
    h.add(o);
    blades.push(h);
    g.add(h);
  }
  g.renderOrder = 12;
  return b.fx.spawn(g, life, (k, o, dt, t) => {
    const [x, z] = pos();
    o.position.set(x, y, z);
    const r = R0 + (R1 - R0) * k;
    blades.forEach((h, i) => { const a = t * spin + (i / n) * TAU; h.position.set(Math.cos(a) * r, Math.sin(t * 5 + i) * 0.3, Math.sin(a) * r); h.rotation.y = -a; });
    blade.material.opacity = 0.98 * (k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k * 8));
  });
}

// A war banner that drops from the sky and stands: a pole and a flag bearing one character.
export function warBanner(b, x, z, color, zh, { h = 11, life = 2.4 } = {}) {
  const g = new THREE.Group();
  const pm = new THREE.MeshBasicMaterial({ color: 0x3a2a1a, transparent: true });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, h, 6), pm);
  pole.position.y = h / 2;
  const tex = sealTex(zh);
  // The ink is on the cloth so the character follows the folds and gusts.
  const fabric = new THREE.PlaneGeometry(3.6,5,12,10);
  const uv = fabric.attributes.uv;
  const cut = fabric.attributes.position, colors = [];
  const dye = C3(color).multiplyScalar(.39), gold = C3(0xf5cb74);
  for (let i=0;i<cut.count;i++) {
    const u=uv.getX(i), v=uv.getY(i);
    const border = u===0||u===1||v===0||v===1;
    colors.push(...(border ? gold : dye).toArray());
    cut.setX(i,u*3.6-(u===1 && i%2 ? .24 : 0));
    cut.setY(i,v*5-2.5-(v===0 && i%2 ? .45 : 0));
  }
  fabric.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const flag = new THREE.Mesh(fabric,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide}));
  flag.material.forceSinglePass = true;
  flag.position.set(.1,h-2.8,0);
  g.add(pole,flag);
  const crest = tex && new THREE.Mesh(new THREE.PlaneGeometry(3.15,3.15,12,8),
    new THREE.MeshBasicMaterial({map:tex,color:0xffe3a1,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  if (crest) {
    crest.material.forceSinglePass = true;
    crest.position.set(1.84,h-2.8,0);
    crest.renderOrder=1;
    g.add(crest);
  }
  function ripple(mesh,t) {
    const p = mesh.geometry.attributes.position;
    for (let i=0;i<p.count;i++) {
      const u = p.getX(i)+mesh.position.x, v = p.getY(i);
      p.setZ(i,.12*u*Math.sin(u*1.85+v*.37-t*6)+.05*u*Math.sin(u*3-t*8)+.06*u);
    }
    p.needsUpdate=true;
  }
  g.position.set(x, 40, z);
  g.rotation.y = rand(-0.5, 0.5);
  let down = false;
  return b.fx.spawn(g, life, (k, o, dt, t) => {
    if (t < 0.3) o.position.y = 40 * (1 - (t / 0.3) ** 2);
    else if (!down) { down = true; o.position.y = 0; b.fx.dust(x, z, 8, undefined, 1.8); b.fx.ring(x, z, 1, 9, color, 0.6); Audio.sfx('woodblock', b.ear?.(x, z, 0.8)); }
    ripple(flag,t);
    if (crest) ripple(crest,t);
    const op = k > 0.8 ? (1 - k) / 0.2 : 1;
    g.traverse((c) => { if (c.material) c.material.opacity = op; });
  });
}

// A disc of light that rises behind a point: a full moon, a sun, or a crescent.
const DISCS = new Map();
function discTex(kind) {
  if (DISCS.has(kind)) return DISCS.get(kind);
  let tex = null;
  if (typeof document !== 'undefined') {
    const S = 128, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext?.('2d');
    if (g) {
      const gr = g.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      if (kind === 'crescent') { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * 0.62, S * 0.42, S * 0.33, 0, TAU); g.fill(); }
      tex = new THREE.CanvasTexture(c);
    }
  }
  DISCS.set(kind, tex);
  return tex;
}
export function skyDisc(b, x, z, color, { kind = 'moon', R = 7, y0 = 3, y1 = 13, life = 2.2 } = {}) {
  const tex = discTex(kind);
  if (!tex) return null;
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: C3(color).multiplyScalar(kind === 'moon' ? 0.62 : 1.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); // (a full moon at full light is a white hole in the picture)
  m.scale.set(R * 2, R * 2, 1);
  m.renderOrder = 9;
  return b.fx.spawn(m, life, (k, o) => {
    o.position.set(x, y0 + (y1 - y0) * (1 - Math.pow(1 - Math.min(1, k * 2), 2)), z);
    o.material.opacity = 0.85 * Math.min(1, k * 5) * (k > 0.75 ? (1 - k) / 0.25 : 1);
  });
}

// A ball of fire (or star, or boulder) that falls slantwise and bursts.
export function meteor(b, x, z, color, { dx = -14, dz = 0, h = 34, fall = 0.5, r = 1.3, onImpact = null } = {}) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), glow(color, 2.2));
  return b.fx.spawn(m, fall + 0.05, (k, o, dt, t) => {
    const f = Math.min(1, t / fall);
    o.position.set(x + dx * (1 - f), h * (1 - f * f), z + dz * (1 - f));
    for (let i = 0; i < 3; i++) emit3(b, color, { x: o.position.x + rand(-r, r), y: o.position.y + rand(-r, r), z: o.position.z + rand(-r, r), vx: rand(-1, 1), vy: rand(0, 3), vz: rand(-1, 1), life: 0.45, size: r * 1.6, size1: 0.2 });
    if (f >= 1 && !o.userData.hit) { o.userData.hit = true; o.visible = false; onImpact?.(); }
  });
}

// A cloud that hangs over a patch of ground for a while (mist, miasma, petals, embers, snow).
export function cloud(b, x, z, R, color, { life = 2, rate = 5, up = 1.2, size = 2.6, add = false, swirl = 0 } = {}) {
  const q = C3(color);
  return b.fx.spawn(new THREE.Object3D(), life, (k) => {
    for (let i = 0; i < rate; i++) {
      const ang = rand(0, TAU), r = Math.sqrt(Math.random()) * R;
      const o = { x: x + Math.cos(ang) * r, y: rand(0.3, 3), z: z + Math.sin(ang) * r, vx: rand(-0.6, 0.6), vy: rand(0.2, up), vz: rand(-0.6, 0.6), life: 0.9, size, size1: size * 1.5, swirl, cx: x, cz: z };
      if (add) b.fx.add.emit({ ...o, size: size * 0.35, size1: 0.1, r: q.r * 2.5, g: q.g * 2.5, b: q.b * 2.5 });
      else b.fx.smoke.emit({ ...o, r: q.r, g: q.g, b: q.b, a: 0.38 * (1 - k * 0.5) });
    }
  });
}

// Points along a path for a spirit to fly: 'line' from the caster through the target and away over the ground beyond
// it, 'dive' from the sky onto it, 'rise' from him up over their heads, 'arc' over the caster's
// head to the target. (None of them circles: a head that swings past the lens the other way reads as turning back.) A line is straight: it only rises and dips. One that weaves turns the flat head round each time,
// and from behind the caster that looks like flying back.
function spiritPath(kind, x0, z0, x1, z1, { h = 4 } = {}) {
  const pts = [], n = 12, dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let p;
    if (kind === 'dive') p = [x1 - ux * 10 * (1 - t), 26 * (1 - t) * (1 - t) + 1.5, z1 - uz * 10 * (1 - t)];
    else if (kind === 'rise') p = [x0 + ux * t * 16, 2 + t * 4 + t * t * 16, z0 + uz * t * 16];
    else if (kind === 'arc') p = [x0 + dx * t, 2 + Math.sin(t * Math.PI) * 14, z0 + dz * t];
    else { const f = t / 0.7, past = Math.max(0, f - 1); p = [x0 + dx * f, 2.4 + Math.abs(Math.sin(f * Math.PI * 1.5)) * h * 0.35 + past * past * 40, z0 + dz * f]; }
    pts.push(kind === 'line' || kind === 'rise' ? p : [clampX(p[0]), p[1], clampZ(p[2])]);
  }
  return pts;
}

// ---------- the kit ----------
// kit(ctx, opts) wraps one cast of a move. Every beat takes the time it starts (seconds from the start of the
// move) first. Positions are read when the beat starts, so a beat after a dash begins where the dash ended.
// opts: col, col2 (colours), hits (strikes per man, default 2), D, Dg (total damage on a soldier / the officer,
// in units of tD / gD), zh (the character for his seal and banner).
function kit(c, o = {}) {
  const { b, a, G, e, aim, tD, gD, ev, ok } = c;
  const S = c.awake ? 1.2 : 1;
  // (a Strategist's art shares the moment with his great spell, which does its own harm: the art strikes softer)
  const mage = a.cls === 'mage' ? MAGE_ART : 1;
  const hits = o.hits || 2, D = (o.D ?? 1.7) * mage, Dg = (o.Dg ?? 0.95) * mage;
  const col = o.col ?? 0xffe0a0, col2 = o.col2 ?? 0xffffff;
  const once = new Map();
  let ux = aim.ux, uz = aim.uz;
  const reach = specialAim(a.gen)[0], tx0 = aim.x, tz0 = aim.z;
  const K = { b, a, G, e, aim, ev, ok, S, col, col2, once, ux, uz, px: -uz, pz: ux, zh: o.zh || '武', awake: !!c.awake, d: aim.found ? Math.max(4, aim.d) : 12, tx: aim.x, tz: aim.z };
  const ear = (x, z, v = 1) => (b.ear ? b.ear(x, z, v) : { vol: v });
  // the one way a beat hurts anybody
  K.hit = (x, z, r, q = {}) => launch(b, a, x, z, r * S, (tD * D / hits) * (q.w ?? 1), (gD * Dg / hits) * (q.wg ?? q.w ?? 1), {
    power: q.power ?? 1.1, up: q.up ?? 1, dir: q.dir || null, fx: q.fx ?? x, fz: q.fz ?? z, once: q.once || once, max: q.max ?? hits,
    fade: q.fade ?? 16, core: q.core ? q.core * S : r * S, graze: q.graze ?? 1, juggle: q.juggle ?? true,
  });
  // where the enemy's officer is, if he stands within R of (x, z)
  K.foeAt = (x, z, R) => (!e.G.dead && Math.hypot(e.G.x - x, e.G.z - z) <= R ? [e.G.x, e.G.z] : null);
  // n points to strike round (x, z): the first on their officer when he is there, the rest on men, spread out
  K.spots = (x, z, R, n, gap = 3.2) => {
    const prev = [], out = [];
    const g0 = K.foeAt(x, z, R + 2);
    for (let i = 0; i < n; i++) {
      if (i === 0 && g0) { prev.push(g0); out.push(g0); continue; }
      out.push(strikeSpot(b, a, x, z, R, prev, gap));
    }
    return out;
  };
  K.at = (t, fn) => (t > 0 ? ev(t, fn) : fn());
  // from time t the move points the other way (back true), or from where he stands toward [x, z]
  K.turn = (t, x = null, z = null) => K.at(t, () => {
    if (x === null) { ux = -ux; uz = -uz; }
    else { const dx = x - G.x, dz = z - G.z, d = Math.hypot(dx, dz); if (d > 0.5) { ux = dx / d; uz = dz / d; } }
    K.ux = ux; K.uz = uz; K.px = -uz; K.pz = ux;
    G.yaw = Math.atan2(ux, uz);
  });
  // Before he sends anything he looks where they are: if the way he faces has too few of them in it (he has ridden
  // through, or cut them down), he turns to the way that has most.
  K.look = (len, half) => {
    const [x, z] = heading(a, G.x, G.z, ux, uz, len, half);
    if (x !== ux || z !== uz) K.turn(0, G.x + x * 10, G.z + z * 10);
  };
  // The spot a beat is meant for; if nobody stands there any more, the thickest knot of them in his reach. What he does
  // round himself stays round himself.
  K.spot = (x, z, R, self = true) => {
    const X = x ?? K.tx, Z = z ?? K.tz;
    if (self && x !== null && Math.hypot(X - G.x, Z - G.z) < 3) return [X, Z];
    let n = 0;
    for (const u of e.units) if (!u.dead && Math.hypot(u.x - X, u.z - Z) < R * 0.8) n++;
    if (n >= 3) return [X, Z];
    const him = K.foeAt(X, Z, R);
    if (him) return him;
    const t = aimSpecial(b, a, Math.max(24, reach), Math.max(4, R * 0.7), 6);
    if (!t.found) return [X, Z];
    K.tx = t.x; K.tz = t.z;
    return [t.x, t.z];
  };
  // How wide to open a fan of n: as wide as asked, unless its outer blades would then run past them.
  K.fan = (n, spread, len, half) => {
    if (n < 2) return 0;
    for (const s of [spread, spread * 0.7, spread * 0.45, spread * 0.25]) {
      let on = 0;
      for (let i = 0; i < n; i++) { const w = (i / (n - 1) - 0.5) * s, c = Math.cos(w), q = Math.sin(w); if (inLane(a, G.x, G.z, ux * c - uz * q, uz * c + ux * q, len, half) > 2) on++; }
      if (on === n) return s;
    }
    return spread * 0.25;
  };
  K.turnFoe = (t) => K.at(t, () => { if (!e.G.dead) K.turn(0, e.G.x, e.G.z); });
  K.sfx = (t, name, opt) => K.at(t, () => Audio.sfx(name, opt));
  K.face = (x = K.tx, z = K.tz) => { const dx = x - G.x, dz = z - G.z; if (Math.hypot(dx, dz) > 0.5) G.yaw = Math.atan2(dx, dz); };
  K.cam = (t, fn, dur = 2.2, d = 1) => K.at(t, () => b.focusCam(typeof fn === 'function' ? fn : () => (fn[0] === tx0 && fn[1] === tz0 ? [K.tx, K.tz] : fn), dur, d)); // (the target may move: K.spot)
  K.camG = (t, dur = 2.2, d = 1) => K.cam(t, () => [G.x, G.z], dur, d);
  K.stop = (t, dur = 0.12) => K.at(t, () => hitStop(b, dur));
  K.flash = (t, k = 0.35, cc = col) => K.at(t, () => flash(cc, k));
  K.gather = (t, n = 40) => K.at(t, () => converge(b, G.x, G.z, col, n));

  // --- the caster's own body ---
  // n turning cuts round him, each reaching a little further
  K.spin = (t, n = 3, { r = 6.5, dr = 0.8, gap = 0.24, w = 1, cc = col } = {}) => {
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      const rr = r + i * dr;
      G.atk = 0;
      b.fx.slash(G.x, 1.4, G.z, (G.yaw || 0) + i * 1.7, rr * S, C3(cc).multiplyScalar(2), Math.PI * 1.8, 0.4, 0);
      b.fx.ring(G.x, G.z, 1, rr * S + 1, cc, 0.45);
      K.hit(G.x, G.z, rr, { w, power: 0.9, fade: 20, fx: G.x, fz: G.z });
      Audio.sfx('slash', ear(G.x, G.z));
      Engine.addShake(0.35);
    });
  };
  // n quick cuts at what stands in front of him
  K.cuts = (t, n = 3, { r = 4.2, gap = 0.13, w = 1, cc = col, reach = 2.6 } = {}) => {
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      G.atk = 0;
      const yaw = G.yaw || 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
      b.fx.slash(G.x + fx * reach * 0.5, 1.5, G.z + fz * reach * 0.5, yaw + (i % 2 ? 0.7 : -0.7), r * S, C3(cc).multiplyScalar(2.2), Math.PI * 1.1, 0.28, i % 2 ? 0.5 : -0.5);
      K.hit(G.x + fx * reach, G.z + fz * reach, r, { w, power: 0.8, dir: [fx, fz], fade: 12 });
      Audio.sfx(i % 2 ? 'slash' : 'whoosh', ear(G.x, G.z, 0.8));
    });
  };
  // drive `L` metres along the aim (or toward [x, z]), striking all the way; carry false sends only the blow
  K.dash = (t, L = 0, { dur = 0.42, r = 3, w = 1, to = null, trail = col, carry = true, steps = 9, power = 1.2 } = {}) => K.at(t, () => {
    const sx = G.x, sz = G.z;
    if (!to) K.look(L || K.d + 5, r);
    let dx = ux, dz = uz, len = L || K.d + 5;
    if (to) { dx = to[0] - sx; dz = to[1] - sz; len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len; }
    const ex = clampX(sx + dx * len), ez = clampZ(sz + dz * len);
    G.yaw = Math.atan2(dx, dz);
    b.flight?.('dash', [[sx, 0, sz], [ex, 0, ez]], r);
    Audio.sfx('whoosh', ear(sx, sz));
    for (let i = 0; i <= steps; i++) ev(i * dur / steps, () => {
      const k = i / steps, x = sx + (ex - sx) * k, z = sz + (ez - sz) * k;
      if (carry) { G.x = x; G.z = z; G.moving = 1; G.walk += 1; G.atk = 0; }
      K.hit(x, z, r, { w, power, dir: [dx, dz], fade: 16 });
      for (let j = 0; j < 5; j++) emit3(b, trail, { x: x + rand(-0.6, 0.6), y: rand(0.5, 2.6), z: z + rand(-0.6, 0.6), vx: -dx * 7, vy: rand(0, 2), vz: -dz * 7, life: 0.4, size: 1.1, size1: 0.1 });
      if (i % 3 === 0) b.fx.ring(x, z, 1, 4.5 * S, trail, 0.4);
    });
  });
  // vanish and stand at (x, z): a pillar of light where he was, a ring where he is
  K.blink = (t, x, z) => K.at(t, () => {
    b.fx.pillar(G.x, G.z, 5, 0.6, col, 0.35);
    G.x = clampX(x); G.z = clampZ(z);
    b.fx.ring(G.x, G.z, 3, 0.5, col2, 0.3);
    Audio.sfx('whoosh', { rate: 1.5, vol: 0.6 });
  });
  // n flash steps back and forth through the thick of them, a cut at each
  K.zig = (t, n = 4, { span = 6, gap = 0.16, r = 3.2, w = 1 } = {}) => {
    K.at(t, () => K.spot(null, null, span + 2));
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      const s = i % 2 ? -1 : 1, f = (i / Math.max(1, n - 1) - 0.5) * span;
      const x = clampX(K.tx + K.px * s * span * 0.6 + ux * f), z = clampZ(K.tz + K.pz * s * span * 0.6 + uz * f);
      const ox = G.x, oz = G.z;
      b.fx.pillar(ox, oz, 4, 0.5, col, 0.3);
      G.x = x; G.z = z; G.yaw = Math.atan2(ox - x, oz - z); G.atk = 0;
      b.fx.streak(ox, 1.5, oz, x, 1.5, z, col2, 1.6, 0.3);
      b.fx.slash(x, 1.4, z, G.yaw, 4 * S, C3(col).multiplyScalar(2.2), Math.PI * 1.3, 0.3, 0);
      K.hit((ox + x) / 2, (oz + z) / 2, r + 1, { w, power: 1, fade: 14 });
      K.hit(x, z, r, { w, power: 1, fade: 14 });
      Audio.sfx('slash', { rate: 1.2 + i * 0.08, vol: 0.7 });
    });
  };
  // straight up, then down where he stands (or at [x, z]) with a shock
  K.hop = (t, { vy = 13, down = 0.42, R = 6.5, w = 1, to = null, cc = col, shake = 1.2 } = {}) => {
    K.at(t, () => {
      if (to) to = K.spot(to[0], to[1], R);
      if (to) leapTo({ b, G, ok }, clampX(to[0]), clampZ(to[1]), down + 0.12, G.gm?.beast ? .13 : 8, () => { hitStop(b, 0.12); slam(b, G.x, G.z, cc, R * S, shake); K.hit(G.x, G.z, R, { w, power: 1.3, fade: 14, core: R * 0.65, graze: 0.5 }); });
      else leap(G, vy);
      Audio.sfx('whoosh', { rate: 0.8 });
    });
    if (!to) { K.at(t + down, () => { G.vy = -32; }); K.at(t + down + 0.14, () => { hitStop(b, 0.12); slam(b, G.x, G.z, cc, R * S, shake); K.hit(G.x, G.z, R, { w, power: 1.3, fade: 14, core: R * 0.65, graze: 0.5 }); }); }
  };

  // --- what he sends ---
  // n crescent blade waves fanned across `spread` radians
  K.crescents = (t, n = 1, { spread = 0.5, w = 1, width = 10, h = 5, speed = 38, L = 0, r = 3.4, cc = col, gap = 0.1 } = {}) => {
    let open = spread;
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      const len = L || Math.min(40, K.d + 9);
      if (i === 0) { K.look(len, width * 0.5 + len * Math.min(0.4, n > 1 ? spread * 0.2 : 0)); open = K.fan(n, spread, len, width * 0.5); }
      const ang = n > 1 ? (i / (n - 1) - 0.5) * open : 0, ca = Math.cos(ang), sa = Math.sin(ang);
      const dx = ux * ca - uz * sa, dz = uz * ca + ux * sa;
      let last = -9;
      G.atk = 0;
      crescentWave(b, G.x + dx * 2, G.z + dz * 2, dx, dz, cc, { w: width * S, h, speed, life: len / speed, onStep: (x, z, k, dist) => { if (dist - last > 2.2) { last = dist; K.hit(x, z, r, { w, power: 1.25, dir: [dx, dz], fade: 15 }); } } });
      Audio.sfx('whoosh', { rate: 0.6 + i * 0.1, vol: 1 });
    });
  };
  // n shocks rolling out from (x, z)
  K.rings = (t, n = 3, { x = null, z = null, r = 8, dr = 2.4, gap = 0.3, w = 1, cc = col, dust = true } = {}) => {
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      const cx = x ?? G.x, cz = z ?? G.z, rr = r + i * dr;
      b.fx.ring(cx, cz, 1, rr * S + 2, cc, 0.65, 0.2, 3);
      if (dust) { b.fx.dust(cx, cz, 10, undefined, rr * 0.35); b.field?.churn(cx, cz, rr * 0.5); }
      b.fx.sparks(cx, 0.5, cz, 16, [1, 0.7, 0.4], 11);
      K.hit(cx, cz, rr, { w, power: 1.35, fade: 30, fx: cx, fz: cz });
      Engine.addShake(0.9);
      Audio.sfx('quake', ear(cx, cz));
    });
  };
  // a great weapon falls on (x, z) (the target by default)
  K.fall = (t, shape = 'sword', { x = null, z = null, R = 9, w = 1, len = 16, cc = col, core = 0.6, lean = 0 } = {}) => K.at(t, () => {
    const wall = shape === 'pillar' && x !== null && Math.hypot(x - G.x, z - G.z) < 9; // (what he sets up round himself stays where he set it)
    let [fx, fz] = wall ? [x, z] : K.spot(x, z, R);
    if (!wall && Math.hypot(fx - G.x, fz - G.z) < 5) { // (never on his own head: before him, where they stand)
      let bn = 0;
      fx = clampX(G.x + ux * 6); fz = clampZ(G.z + uz * 6);
      for (const u of e.units) {
        const d = u.dead ? 0 : Math.hypot(u.x - G.x, u.z - G.z);
        if (d < 5 || d > 24) continue;
        let n = 0;
        for (const v of e.units) if (!v.dead && Math.hypot(v.x - u.x, v.z - u.z) < R * 0.7) n++;
        n /= 1 + d / 18;
        if (n > bn) { bn = n; fx = u.x; fz = u.z; }
      }
      K.turn(0, fx, fz);
    }
    b.fx.ring(fx, fz, R * S, 1, cc, 0.45, 0.2, 2);
    Audio.sfx('heaven', { vol: 0.8 });
    skyWeapon(b, fx, fz, cc, shape, { len, lean, wall, onImpact: () => { if (!ok()) return; hitStop(b, 0.15, 0.05); slam(b, fx, fz, cc, R * S, 1.5); K.hit(fx, fz, R, { w, power: 1.45, core: R * core, graze: 0.3, fade: 13 }); } });
  });
  // n strikes scattered among them: kind is what falls or bursts at each
  K.rain = (t, n = 6, kind = 'bolt', { x = null, z = null, R = 9, gap = 0.15, r = 2.6, w = 1, spread = 3.4, cc = col } = {}) => K.at(t, () => {
    const own = kind === 'spear' || kind === 'blade', prev = own ? [[G.x, G.z]] : []; // (steel does not come down at his own feet)
    const self = x !== null && Math.hypot(x - G.x, z - G.z) < 3;
    let [cx, cz] = K.spot(x, z, R * S);
    // (each picks its man as it starts to fall, not when the first of them did)
    for (let i = 0; i < n; i++) ev(i * gap, () => {
      const g0 = i === 0 && K.foeAt(cx, cz, R * S + 2);
      if (g0) prev.push(g0);
      if (i) [cx, cz] = K.spot(cx, cz, R * S, self);
      let [sx, sz] = g0 || strikeSpot(b, a, cx, cz, R * S, prev, spread);
      const near = own ? Math.hypot(sx - G.x, sz - G.z) : 9;
      if (near < 3) { const q = near > 0.3 ? [(sx - G.x) / near, (sz - G.z) / near] : [ux, uz]; sx = G.x + q[0] * 3.2; sz = G.z + q[1] * 3.2; }
      if (own && !e.units.some((u) => !u.dead && Math.hypot(u.x - sx, u.z - sz) < r)) { // (turned aside from his own feet, or late: onto the nearest of them)
        let bd = 1e9, to = null;
        for (const u of e.units) { const d = u.dead || Math.hypot(u.x - G.x, u.z - G.z) < 3 ? 1e9 : Math.hypot(u.x - sx, u.z - sz); if (d < bd && d < 16) { bd = d; to = u; } }
        if (to) { sx = to.x; sz = to.z; }
      }
      if (kind === 'bolt') { b.fx.lightning(sx, sz, 26, cc); Audio.sfx('thunder', ear(sx, sz, 0.7)); flash(cc, 0.2); }
      else if (kind === 'fire') { b.fx.pillar(sx, sz, 10, 1.5, cc, 0.8); b.fx.fireBurst(sx, sz, 1.5); Audio.sfx('fire', ear(sx, sz, 0.6)); }
      else if (kind === 'ice') { spikes(b, sx, sz, cc, { n: 6, R: 2, h: 5.5 }); Audio.sfx('clink', ear(sx, sz, 0.9)); }
      else if (kind === 'rock') { spikes(b, sx, sz, cc, { n: 6, R: 2, h: 4.5, rock: true }); Audio.sfx('quake', ear(sx, sz, 0.6)); }
      else if (kind === 'spear') { skyWeapon(b, sx, sz, cc, 'spear', { len: 9, fall: 0.22, stay: 0.6 }); Audio.sfx('dDraw', ear(sx, sz, 0.7)); }
      else if (kind === 'blade') { skyBlade(b, sx, sz, cc, { len: 8, fall: 0.22, stay: 0.6 }); Audio.sfx('dDraw', ear(sx, sz, 0.7)); }
      else if (kind === 'star') { meteor(b, sx, sz, cc, { dx: rand(-8, 8), dz: rand(-4, 4), h: 28, fall: 0.3, r: 0.8 }); Audio.sfx('whoosh', ear(sx, sz, 0.6)); }
      else if (kind === 'petal') { b.fx.pillar(sx, sz, 6, 1.2, cc, 0.6); for (let j = 0; j < 12; j++) emit3(b, cc, { x: sx + rand(-1.5, 1.5), y: rand(0.5, 4), z: sz + rand(-1.5, 1.5), swirl: 6, cx: sx, cz: sz, up: 2, life: 0.8, size: 0.7, size1: 0.1 }); Audio.sfx('wind', ear(sx, sz, 0.5)); }
      const lag = kind === 'spear' || kind === 'blade' ? 0.22 : kind === 'star' ? 0.3 : 0;
      ev(lag, () => { b.fx.ring(sx, sz, 1, (r + 2.5) * S, cc, 0.5); K.hit(sx, sz, r, { w, power: 0.95, fade: 14 }); Engine.addShake(0.3); });
    });
  });
  // bursts marching along the aim line from where he stands
  K.line = (t, kind = 'rock', { L = 0, n = 0, r = 3, w = 1, gap = 0.07, cc = col, from = 3 } = {}) => K.at(t, () => {
    const len = L || Math.min(38, Math.max(16, K.d + 8)), k = n || Math.ceil(len / 3.2), sx = G.x, sz = G.z;
    K.look(len, r);
    b.flight?.('line', [[sx, 0, sz], [sx + ux * (from + len), 0, sz + uz * (from + len)]], r);
    for (let i = 0; i < k; i++) ev(i * gap, () => {
      const x = clampX(sx + ux * (from + (i / k) * len)), z = clampZ(sz + uz * (from + (i / k) * len));
      if (kind === 'rock') spikes(b, x, z, cc, { n: 4, R: 1.6, h: 3.5 + i * 0.15, rock: true });
      else if (kind === 'ice') spikes(b, x, z, cc, { n: 4, R: 1.6, h: 4 + i * 0.15 });
      else if (kind === 'fire') { b.fx.pillar(x, z, 8, 1.2, cc, 0.7); b.fx.fireBurst(x, z, 1.1); }
      else if (kind === 'bolt') b.fx.lightning(x, z, 22, cc);
      else b.fx.pillar(x, z, 9, 1, cc, 0.5);
      K.hit(x, z, r, { w, power: 1.15, dir: [ux, uz], fade: 16 });
      if (i % 3 === 0) { Engine.addShake(0.3); Audio.sfx(kind === 'fire' ? 'fire' : kind === 'bolt' ? 'thunder' : 'quake', ear(x, z, 0.6)); }
    });
  });
  // a rolling wall along the aim
  K.wave = (t, { cc = col, width = 16, L = 0, speed = 26, r = 4, w = 1, h = 4, spray = 0xffffff, lanes = 3 } = {}) => K.at(t, () => {
    const len = L || Math.min(40, K.d + 10);
    K.look(len, width * 0.5);
    const sx = G.x + ux * 2, sz = G.z + uz * 2;
    let last = -9;
    Audio.sfx('wind', { vol: 1 });
    rollWave(b, sx, sz, ux, uz, cc, { w: width * S, h, speed, life: len / speed, spray, onStep: (x, z, k, dist) => {
      if (dist - last < 2.6) return;
      last = dist;
      for (let j = 0; j < lanes; j++) { const s = lanes > 1 ? (j / (lanes - 1) - 0.5) * width * 0.7 * S : 0; K.hit(x + K.px * s, z + K.pz * s, r, { w, power: 1.2, dir: [ux, uz], up: 0.8, fade: 18 }); }
    } });
  });
  // a whirlwind that runs to the thick of them and grinds there
  K.twister = (t, { steps = 24, r = 3.4, w = 1, cc = col, off = 0, grey = [0.75, 0.8, 0.75] } = {}) => K.at(t, () => {
    K.spot(null, null, 9);
    let wx = G.x + ux * 3 + K.px * off, wz = G.z + uz * 3 + K.pz * off, arrived = -1;
    // (it must have reached them by half its time, however far off they are)
    const pace = Math.max(1.7, (Math.hypot(K.tx - G.x, K.tz - G.z) - 3) / (steps * 0.5));
    b.flight?.('line', [[wx, 0, wz], [K.tx + K.px * off, 0, K.tz + K.pz * off]], r);
    Audio.sfx('wind');
    for (let i = 0; i < steps; i++) ev(i * 0.08, () => {
      const gx = arrived < 0 ? K.tx + K.px * off : K.tx + K.px * off + Math.cos((i - arrived) * 0.55) * 2.2, gz = arrived < 0 ? K.tz + K.pz * off : K.tz + K.pz * off + Math.sin((i - arrived) * 0.55) * 2.2;
      const dx = gx - wx, dz = gz - wz, d = Math.hypot(dx, dz);
      if (d < pace) { wx = gx; wz = gz; if (arrived < 0) arrived = i; } else { wx += (dx / d) * pace; wz += (dz / d) * pace; }
      for (let k = 0; k < 10; k++) { const h = rand(0, 12), rr = 0.6 + h * 0.35, ang = rand(0, TAU); b.fx.smoke.emit({ x: wx + Math.cos(ang) * rr, y: h, z: wz + Math.sin(ang) * rr, swirl: 7, cx: wx, cz: wz, up: 2, life: 0.7, size: 1.6, size1: 3, r: grey[0], g: grey[1], b: grey[2], a: 0.4 }); }
      for (let k = 0; k < 4; k++) emit3(b, cc, { x: wx + rand(-2, 2), y: rand(0, 10), z: wz + rand(-2, 2), swirl: 9, cx: wx, cz: wz, up: 3, life: 0.5, size: 0.8, size1: 0.1 });
      if (i % 2 === 0) K.hit(wx, wz, r, { w, power: 1.25, fade: 40 });
    });
  });
  // arrows: 'rain' on the men round the target, 'fan' level from the bow, 'ring' closing from all sides
  K.volley = (t, n = 26, { pattern = 'rain', R = 10, w = 0.5, spanT = 1.1, gen = true, gw = 0.3 } = {}) => K.at(t, () => {
    Audio.sfx('arrow');
    K.spot(null, null, R * S);
    const men = e.units.filter((u) => !u.dead && Math.hypot(u.x - K.tx, u.z - K.tz) < R * S);
    const loose = (tg, x, z, power, delay, from) => b.proj.fire({ kind: 'arrow', side: a.side, src: G, target: tg, x0: from[0], y0: from[1], z0: from[2], x1: x, y1: 0.4, z1: z, t: -delay, dur: pattern === 'fan' ? 0.4 : 0.55, arc: pattern === 'fan' ? 1.5 : 0, power });
    for (let i = 0; i < n; i++) {
      const u = men.length ? men[(Math.random() * men.length) | 0] : null;
      const ang = rand(0, TAU), rr = rand(3, R * 0.9);
      const x = u ? u.x + rand(-0.8, 0.8) : clampX(K.tx + Math.cos(ang) * rr), z = u ? u.z + rand(-0.8, 0.8) : clampZ(K.tz + Math.sin(ang) * rr);
      const from = pattern === 'fan' ? [G.x + rand(-1, 1), 2, G.z + rand(-1, 1)] : pattern === 'ring' ? [x + Math.cos(ang) * 20, 22, z + Math.sin(ang) * 20] : [x - ux * 24 + rand(-3, 3), 26, z - uz * 24 + rand(-3, 3)];
      loose(u, x, z, tD * w, rand(0, spanT), from);
    }
    // (their officer is shot at once in a move, however many volleys it looses)
    if (gen && !K.shotGen && aim.gen && !e.G.dead) { K.shotGen = true; for (let i = 0; i < 3; i++) loose(e.G, e.G.x, e.G.z, gD * gw, 0.3 + i * 0.3, [G.x, 3, G.z]); }
    for (let i = 0; i < 4; i++) ev(0.3 + i * 0.25, () => Audio.sfx('arrowhit', { vol: 0.8 }));
  });
  // one great shot (or thrust, or beam) straight through them
  K.lance = (t, { L = 0, width = 1.5, r = 2.8, w = 1, cc = col, y = 1.5 } = {}) => K.at(t, () => {
    const len = L || Math.min(44, K.d + 14);
    K.look(len, r);
    const sx = G.x, sz = G.z, ex = clampX(sx + ux * len), ez = clampZ(sz + uz * len);
    G.atk = 0;
    lightLance(b, sx + ux * 1.5, sz + uz * 1.5, ex, ez, cc, { width: width * S, y });
    flash(cc, 0.3);
    Engine.addShake(0.7);
    Audio.sfx('dPierce', { vol: 1 });
    Audio.sfx('boom', { vol: 0.5 });
    const k = Math.ceil(len / 3);
    for (let i = 1; i <= k; i++) K.hit(sx + (ex - sx) * (i / k), sz + (ez - sz) * (i / k), r, { w, power: 1.2, dir: [ux, uz], fade: 14 });
  });
  // phantom riders charging through
  K.stampede = (t, { L = 0, lanes = 3, w = 1, cc = col, r = 3 } = {}) => K.at(t, () => {
    if (!G.gm?.stampede) Audio.sfx('gallop');
    Audio.sfx('quake', { vol: G.gm?.stampede ? 1 : .7 });
    const len = L || Math.min(40, K.d + 9), n = Math.ceil(len / 1.7), sx = G.x, sz = G.z;
    K.look(len, lanes * 1.7 + 1);
    b.flight?.('stampede', [[sx, 0, sz], [sx + ux * len, 0, sz + uz * len]], lanes * 1.7);
    (G.gm?.stampede || herd)(b.fx,sx,sz,ux,uz,len,lanes,cc);
    for (let i = 0; i < n; i++) ev(i * 0.065, () => {
      const fx = sx + ux * (3 + i * 1.7), fz = sz + uz * (3 + i * 1.7);
      for (let k = -lanes; k <= lanes; k++) {
        const lx = fx + K.px * (k * 1.7 + rand(-0.5, 0.5)), lz = fz + K.pz * (k * 1.7 + rand(-0.5, 0.5));
        b.fx.smoke.emit({ x: lx, y: 0.5, z: lz, vx: ux * 6 + rand(-1, 1), vy: rand(1, 3), vz: uz * 6 + rand(-1, 1), life: 1.1, size: 2, size1: 4, r: 0.5, g: 0.42, b: 0.3, a: 0.5, lit: true });
        if (k % 2 === 0) emit3(b, cc, { x: lx, y: 1.5, z: lz, vx: ux * 10, vz: uz * 10, life: 0.3, size: 2.5, size1: 1 }, 2);
      }
      if (i % 2 === 0) for (const k of [-lanes * 0.8, 0, lanes * 0.8]) K.hit(fx + K.px * k, fz + K.pz * k, r, { w, power: 1.2, dir: [ux, uz], fx: fx - ux * 3, fz: fz - uz * 3, fade: 22 });
      Engine.addShake(0.25);
    });
  });
  // n roars, fanned
  K.roar = (t, n = 1, { spread = 0.6, w = 1, r1 = 9, cc = col, gap = 0.22 } = {}) => {
    for (let i = 0; i < n; i++) K.at(t + i * gap, () => {
      if (i === 0) K.look(20, r1 * 0.6);
      const ang = n > 1 ? (i / (n - 1) - 0.5) * spread : 0, ca = Math.cos(ang), sa = Math.sin(ang), dx = ux * ca - uz * sa, dz = uz * ca + ux * sa;
      let last = -9;
      roarRing(b, G.x, G.z, dx, dz, cc, { r1: r1 * S, life: 0.8, onStep: (x, z, r, k, dist) => { if (dist - last > 2.6) { last = dist; K.hit(x, z, Math.max(2.5, r * 0.55) / S, { w, power: 1.3, up: 0.7, dir: [dx, dz], fade: 18 }); } } });
      Audio.sfx('roar', { vol: 1.1, rate: 0.9 + i * 0.08 });
      Engine.addShake(0.8);
    });
  };
  // his seal on the ground; with w it bursts when it is whole
  K.seal = (t, { x = null, z = null, R = 9, life = 1.4, w = 0, zh = K.zh, cc = col, at = 0.7 } = {}) => K.at(t, () => {
    const [sx, sz] = w ? K.spot(x, z, R) : [x ?? K.tx, z ?? K.tz];
    groundSeal(b, sx, sz, R * S, zh, cc, { life });
    Audio.sfx('gong', { vol: 0.5, rate: 1.3 });
    if (w) ev(life * at, () => { b.fx.pillar(sx, sz, 18, R * 0.4, cc, 0.7); shockDome(b, sx, sz, R * S, cc, 0.7); burst(b, sx, sz, cc, 40); Engine.addShake(1); Audio.sfx('boom', ear(sx, sz)); K.hit(sx, sz, R, { w, power: 1.35, core: R * 0.7, graze: 0.4, fade: 15 }); });
  });
  // a cloud over the target that wears them down
  K.mist = (t, { x = null, z = null, R = 8, dur = 1.8, ticks = 4, w = 1, cc = col, add = false, swirl = 0 } = {}) => K.at(t, () => {
    const [sx, sz] = K.spot(x, z, R);
    cloud(b, sx, sz, R * S, cc, { life: dur, add, swirl });
    Audio.sfx('wind', { vol: 0.6, rate: 0.7 });
    for (let i = 0; i < ticks; i++) ev((i + 0.5) * dur / ticks, () => K.hit(sx, sz, R, { w, power: 0.35, up: 0.5, fade: 26 }));
  });
  // a cage of light that closes
  K.cage = (t, { x = null, z = null, R = 7, w = 1, cc = col, life = 1.0 } = {}) => K.at(t, () => {
    const [sx, sz] = K.spot(x, z, R);
    lightCage(b, sx, sz, R * S, cc, { life });
    Audio.sfx('clink', { vol: 0.9 });
    ev(life * 0.9, () => { b.fx.pillar(sx, sz, 16, 1.6, cc, 0.5); b.fx.ring(sx, sz, R * S, 1, cc, 0.4, 0.2, 3); Engine.addShake(0.8); Audio.sfx('boom', ear(sx, sz, 0.8)); K.hit(sx, sz, R, { w, power: 1.2, up: 1.3, fade: 15 }); });
  });
  // blades wheeling round him, cutting whoever is near
  K.orbit = (t, n = 6, { dur = 1.0, R = 4.6, w = 1, cc = col, ticks = 3 } = {}) => K.at(t, () => {
    orbitBlades(b, () => [G.x, G.z], cc, { n, R1: R * S, life: dur });
    Audio.sfx('dDraw');
    for (let i = 0; i < ticks; i++) ev((i + 0.5) * dur / ticks, () => { K.hit(G.x, G.z, R + 1, { w, power: 0.9, fade: 18 }); Audio.sfx('slash', { vol: 0.5, rate: 1.3 }); });
  });
  // a spirit flies: 'line', 'dive', 'rise', 'arc'; with w it strikes where it ends
  K.spirit = (t, path = 'line', { cc = col, head = 'dragon', radius = 1.1, life = 1.1, w = 0, R = 6, x = null, z = null, opt = {}, sfx = 'dragon' } = {}) => K.at(t, () => {
    const len = Math.min(42, K.d + 9);
    if (path === 'line') K.look(len, 3);
    const [ex, ez] = path === 'line' ? [clampX(G.x + ux * len), clampZ(G.z + uz * len)] : w ? K.spot(x, z, R) : [x ?? K.tx, z ?? K.tz];
    const x0 = G.x, z0 = G.z;
    dragonSpirit(b, spiritPath(path, x0, z0, ex, ez, opt), cc, { life, radius, head, on: path === 'line' || path === 'rise', how: path === 'line' ? 'spirit' : path === 'rise' ? 'rise' : 'dive' });
    if (sfx) Audio.sfx(sfx, { rate: head === 'bird' ? 1.4 : head === 'beast' ? 0.7 : 1 });
    if (!w) return;
    if (path === 'line') { const k = 6; for (let i = 1; i <= k; i++) ev(life * 0.7 * (i / k), () => K.hit(x0 + (ex - x0) * (i / k), z0 + (ez - z0) * (i / k), R * 0.6, { w, power: 1.2, dir: [ux, uz], fade: 15 })); }
    else ev(life * 0.7, () => { slam(b, ex, ez, cc, R * S, 1); K.hit(ex, ez, R, { w, power: 1.3, fade: 14, core: R * 0.7, graze: 0.4 }); });
  });
  // a ball of fire or a star from the sky
  K.meteor = (t, { x = null, z = null, R = 8, w = 1, cc = col, r = 1.4 } = {}) => K.at(t, () => {
    const [sx, sz] = K.spot(x, z, R);
    Audio.sfx('whoosh', { rate: 0.5 });
    meteor(b, sx, sz, cc, { dx: -ux * 16, dz: -uz * 16, r, onImpact: () => { if (!ok()) return; hitStop(b, 0.12); slam(b, sx, sz, cc, R * S, 1.3); b.fx.fireBurst(sx, sz, 2); K.hit(sx, sz, R, { w, power: 1.4, core: R * 0.65, graze: 0.4, fade: 14 }); } });
  });
  // chain lightning that leaps from man to man
  K.chain = (t, n = 7, { R = 12, w = 1, cc = col, gap = 0.09 } = {}) => K.at(t, () => {
    K.spot(null, null, R * S);
    const pts = K.spots(K.tx, K.tz, R * S, n, 2.5);
    let ax = G.x, az = G.z;
    pts.forEach(([x, z], i) => ev(i * gap, () => { arcBolt(b, ax, 2, az, x, 1.2, z, cc); ax = x; az = z; K.hit(x, z, 2.6, { w, power: 0.8, fade: 14 }); if (i % 2 === 0) Audio.sfx('thunder', ear(x, z, 0.5)); flash(cc, 0.15); }));
  });
  // paper talismans (or daggers, or needles) thrown to n spots
  K.darts = (t, n = 6, { R = 9, w = 1, cc = col, gap = 0.08, r = 2.6, arc = 4 } = {}) => K.at(t, () => {
    K.spot(null, null, R * S);
    const q = C3(cc), pts = K.spots(K.tx, K.tz, R * S, n, 3);
    pts.forEach(([x, z], i) => ev(i * gap, () => {
      G.atk = 0;
      b.proj.fire({ kind: 'special', side: a.side, src: G, x0: G.x, y0: 2, z0: G.z, x1: x, y1: 0.6, z1: z, t: 0, dur: 0.32, arc, col: [q.r, q.g, q.b], onHit: () => { if (!ok()) return; b.fx.ring(x, z, 1, (r + 2) * S, cc, 0.4); b.fx.sparks(x, 1, z, 12, [q.r * 1.5, q.g * 1.5, q.b * 1.5], 8); K.hit(x, z, r, { w, power: 0.9, fade: 14 }); } });
      if (i % 2 === 0) Audio.sfx('paper', { vol: 0.7 });
    }));
  });
  // decoration
  K.banner = (t, { zh = K.zh, x = null, z = null, cc = col } = {}) => K.at(t, () => warBanner(b, x ?? G.x - ux * 2, z ?? G.z - uz * 2, cc, zh));
  K.disc = (t, { kind = 'moon', cc = col2, x = null, z = null, R = 7 } = {}) => K.at(t, () => skyDisc(b, x ?? G.x, z ?? G.z, cc, { kind, R }));
  K.pillar = (t, { x = null, z = null, h = 20, r = 2.2, cc = col, life = 1 } = {}) => K.at(t, () => b.fx.pillar(x ?? G.x, z ?? G.z, h, r, cc, life));
  // the blessing of a commander: his men strike and stand harder for a while, and take heart
  K.bless = (t, { atk = 1.5, def = 1.45, secs = 17, heal = 0.14, mend = 0.45, morale = 1.13, say = 'rallies the troops! Attack & defence up!' } = {}) => K.at(t, () => {
    a.buff.atk = Math.max(a.buff.atk || 1, atk); a.buff.def = Math.max(a.buff.def || 1, def); a.buff.t = secs; a.morale = Math.max(a.morale, morale);
    G.hp = Math.min(G.maxhp, G.hp + G.maxhp * heal);
    for (const u of a.units) if (!u.dead) { u.hp = Math.min(u.maxhp, u.hp + u.maxhp * mend); emit3(b, col, { x: u.x + rand(-0.5, 0.5), y: 0.3, z: u.z + rand(-0.5, 0.5), vy: rand(2, 4), life: 1.1, size: 0.8, size1: 0.1 }); }
    b.fx.ring(G.x, G.z, 1, 24, col, 1.1, 0.2, 3);
    Audio.sfx('charge'); Audio.sfx('levelup');
    if (say) b.msg?.(`${a.gen.name} ${say}`, a.side === 0 ? 'good' : 'bad');
  });
  return K;
}

const MAGE_ART = 0.8;
const GOLD = 0xffd75a, FIN_D = 0.55, FIN_DG = 0.3;
// The awakened form's extra beat, by name. Each takes (K, T): T is when the move proper is over. Returns the new end.
const FIN = {
  // his seal under the thick of them, which bursts
  seal: (K, T) => { K.seal(T - 0.3, { R: 11, w: 1, cc: GOLD, life: 1.2 }); return T + 0.9; },
  // a golden weapon from the sky
  sky: (K, T, shape = 'sword') => { K.fall(T - 0.2, shape, { R: 10, w: 1, cc: GOLD, len: 20 }); return T + 0.9; },
  // a ring of bolts closing on the target
  storm: (K, T) => { K.rain(T - 0.2, 8, 'bolt', { R: 11, w: 1, cc: 0xffe9a0, gap: 0.08 }); return T + 0.8; },
  // a golden spirit dives
  dive: (K, T, head = 'dragon') => { K.spirit(T - 0.2, 'dive', { cc: GOLD, head, radius: 1.5, w: 1, R: 9 }); return T + 1.0; },
  // a burst of gold round himself
  nova: (K, T) => { K.at(T - 0.1, () => { converge(K.b, K.G.x, K.G.z, GOLD, 50); }); K.at(T + 0.2, () => { slam(K.b, K.G.x, K.G.z, GOLD, 11 * K.S, 1.4); K.hit(K.G.x, K.G.z, 10, { w: 1, power: 1.4, fade: 16, core: 6, graze: 0.5 }); }); return T + 0.8; },
  // three golden waves
  waves: (K, T) => { K.crescents(T - 0.1, 3, { spread: 0.9, w: 1, cc: GOLD, width: 12 }); return T + 0.9; },
};

// One art. o: kit options, plus aim ([reach, radius, officer weight]), self (worth casting with no enemy near),
// fin (the awakened beat: a FIN name, or [name, argument], or a function (K, T)). fn(K) lays out the beats and
// returns how long the move lasts.
const art = (o, fn) => ({
  aim: o.aim, self: !!o.self, zh1: o.zh, color: o.col,
  run(c) {
    const K = kit(c, o);
    if (!REDUCED_MOTION() && ['xiaoqiao','daqiao','diaochan','caiwenji','zhenji'].includes(c.a.gen.id)) {
      petals(c.b.fx,K.G.x,K.G.z,K.col);
      K.at(.54,()=>petals(c.b.fx,K.tx,K.tz,K.col2,.84));
    }
    let T = fn(K) || 2.2;
    if (c.awake) {
      // the awakened beat has a budget of its own (a second kit: a fresh once map, one blow a man)
      const KF = kit(c, { ...o, hits: 1, D: FIN_D, Dg: FIN_DG });
      const f = o.fin || 'seal';
      T = (typeof f === 'function' ? f(KF, T) : Array.isArray(f) ? FIN[f[0]](KF, T, f[1]) : FIN[f](KF, T)) || T;
    }
    return T;
  },
});

export const ARTS = {};
export { kit, art, FIN };

// ---------- the moves ----------
// Reach of a move for the AI and the aim: [how far it may land, radius it is judged on, weight of their officer].
const NEAR = [0, 9], MID = [28, 7], FAR = [44, 9], SHOT = [48, 9];

// ───────── Wei ─────────
Object.assign(ARTS, {
  // He tears the arrow out and rides through them: a drive, two great turns where it ends, and a wave sent back.
  xiahoudun: art({ col: 0x5a8aff, zh: '怒', aim: MID, fin: ['sky', 'glaive'] }, (K) => {
    K.gather(0); K.camG(0, 2.4, 1);
    K.dash(0.15, 0, { dur: 0.4, r: 3.2 });
    K.spin(0.65, 2, { r: 7, gap: 0.26 });
    K.turn(1.25);
    K.crescents(1.3, 1, { width: 12, L: 20 });
    return 2.3;
  }),
  // Two iron halberds thrown ahead of him, then the man himself comes down between them.
  dianwei: art({ col: 0xffa040, zh: '惡', aim: [26, 8], Dg: 1.6, fin: 'nova' }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.05);
    K.fall(0.05, 'halberd', { x: K.tx + K.px * 7.5, z: K.tz + K.pz * 7.5, R: 5, len: 12 });
    K.fall(0.25, 'halberd', { x: K.tx - K.px * 7.5, z: K.tz - K.pz * 7.5, R: 5, len: 12 });
    K.hop(0.75, { to: [K.tx, K.tz], R: 8, shake: 1.6 });
    K.rings(1.6, 1, { r: 10 });
    return 2.4;
  }),
  // The Tiger and Leopard riders: the heaviest horse in the north, three lanes of it, and their captain at the point.
  caochun: art({ col: 0xb8c4e0, zh: '豹', aim: [34, 8], hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.roar(0, 1);
    K.stampede(0.2, { lanes: 3, w: 0.9, L: 24 });
    K.dash(0.35, 0, { dur: 0.45, r: 3.4 });
    K.rings(1.0, 1, { r: 8, dust: true });
    return 2.3;
  }),
  // He carries the Qinggang sword for Cao Cao: one long straight cut that goes through armour as if it were cloth.
  xiahouen: art({ col: 0x9ad8ff, zh: '釭', aim: [26, 6] }, (K) => {
    K.face(); K.camG(0, 2.1, 0.95);
    K.dash(0, 0, { dur: 0.3, r: 2.6, trail: 0xc8f0ff });
    K.cuts(0.35, 3, { r: 4.4, gap: 0.12, w: 0.8 });
    K.lance(0.85, { L: 18, width: 0.6 });
    return 1.9;
  }),
  // A road of ice laid through them, and he skates it with the blade out.
  caopi: art({ col: 0x9fe8ff, zh: '冰', aim: [30, 6] }, (K) => {
    K.face(); K.camG(0, 2.3, 1);
    K.line(0, 'ice', { r: 2.8 });
    K.dash(0.7, 0, { dur: 0.35, r: 2.6, trail: 0xffffff });
    K.rain(1.15, 5, 'ice', { x: K.tx, z: K.tz, R: 7 });
    return 2.3;
  }),
  // Three places at once: he looses from each before the first shaft has landed, then one arrow that goes through a rank.
  xiahouyuan: art({ col: 0xffe27a, zh: '速', aim: SHOT, Dg: 0.75, fin: ['sky', 'spear'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    const x0 = K.G.x, z0 = K.G.z;
    K.volley(0, 10, { pattern: 'fan', spanT: 0.3 });
    K.blink(0.3, x0 + K.px * 7, z0 + K.pz * 7); K.volley(0.34, 10, { pattern: 'fan', spanT: 0.3 });
    K.blink(0.6, x0 - K.px * 7, z0 - K.pz * 7); K.volley(0.64, 10, { pattern: 'fan', spanT: 0.3 });
    K.blink(0.95, x0, z0);
    K.turn(1.0, K.tx, K.tz);
    K.lance(1.15, { width: 0.9, r: 2.6 });
    return 2.1;
  }),
  // The tiger comes out of him first; then the club, where the tiger pointed.
  xuchu: art({ col: 0xffb050, zh: '虎', aim: [24, 8], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1);
    K.spirit(0, 'line', { head: 'beast', radius: 1.5, life: 0.9, sfx: 'roar' });
    K.hop(0.5, { to: [K.tx, K.tz], R: 8, shake: 1.7 });
    K.fall(1.3, 'mace', { x: K.tx + K.ux * 5, z: K.tz + K.uz * 5, R: 7, len: 11 });
    return 2.4;
  }),
  // The king's aide sets the board: a banner for his own, a cage for theirs.
  xunyu: art({ col: 0xc8b0ff, zh: '佐', aim: [40, 8], self: true, fin: 'storm' }, (K) => {
    K.banner(0); K.bless(0.2, { atk: 1.55, def: 1.5, secs: 18 });
    K.seal(0.1, { x: K.G.x, z: K.G.z, R: 8, life: 1.6 });
    K.cam(0.3, [K.tx, K.tz], 2, 1.1);
    K.cage(0.5, { R: 7 });
    K.rain(1.5, 8, 'star', { R: 7, gap: 0.06, w: 0.8 }); // (the pieces come down on the board)
    return 2.7;
  }),
  // Night falls on one patch of ground. What it hides is the lightning.
  simayi: art({ col: 0x9a6aff, zh: '狼', aim: [46, 10], hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.mist(0, { R: 9, dur: 1.9, ticks: 2, cc: 0x2a1a44 });
    K.cage(0.3, { R: 8, life: 1.1 });
    K.rain(0.7, 8, 'bolt', { R: 8, gap: 0.11 });
    return 2.6;
  }),
  // Four stones of the wall fall round him; nobody inside them moves him.
  caoren: art({ col: 0x8ab4ff, zh: '壁', aim: [0, 10], fin: 'nova', self: true }, (K) => {
    K.camG(0, 2.4, 1.05);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; K.fall(i * 0.14, 'pillar', { x: K.G.x + Math.cos(a) * 6.5, z: K.G.z + Math.sin(a) * 6.5, R: 5, len: 9, w: 0.8 }); }
    K.rings(1.0, 2, { r: 10, gap: 0.34 });
    K.bless(1.1, { atk: 1.15, def: 1.6, secs: 14, heal: 0.08, mend: 0.25, say: 'makes an iron wall of his men! Defence up!' });
    K.rain(1.75, 7, 'rock', { x: K.G.x, z: K.G.z, R: 12, gap: 0.05, cc: 0x5a6a8a }); // (and the outer wall goes up beyond them)
    return 2.25;
  }),
  // He goes in with the great axe, and a greater one follows him down.
  xuhuang: art({ col: 0xf0e6c0, zh: '斧', aim: [26, 8], fin: ['sky', 'axe'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1);
    K.hop(0.05, { to: [K.tx - K.ux * 3, K.tz - K.uz * 3], R: 6.5 });
    K.fall(0.8, 'axe', { x: K.tx + K.ux * 4, z: K.tz + K.uz * 4, R: 8, len: 13 });
    K.crescents(1.4, 2, { spread: 1.0, width: 9 });
    return 2.4;
  }),
  // A moon rises to the flute, and frost walks out from under it.
  zhenji: art({ col: 0xbfd0ff, col2: 0xe8eeff, zh: '月', aim: [40, 9] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.disc(0, { kind: 'moon', x: K.tx, z: K.tz, R: 8 });
    K.rings(0.5, 3, { x: K.tx, z: K.tz, r: 4, dr: 3, gap: 0.4, dust: false, w: 0.7 });
    K.rain(0.7, 6, 'ice', { R: 9, gap: 0.2 });
    K.crescents(1.9, 3, { spread: 1.0, width: 8, cc: 0xe6efff }); // (the moon lets go of three slivers of itself)
    return 2.65;
  }),
  // First on the wall: a run, a leap, and four cuts before anyone has turned.
  yuejin: art({ col: 0xff7a4a, zh: '登', aim: [28, 6], fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.2, 0.95);
    K.dash(0, 0, { dur: 0.32, r: 2.6 });
    K.hop(0.4, { vy: 10, down: 0.3, R: 5.5 });
    K.cuts(0.95, 4, { r: 4.6, gap: 0.12 });
    return 2.0;
  }),
  // Ten reasons the enemy loses, counted out in lightning.
  guojia: art({ col: 0xb8f0ff, zh: '勝', aim: [46, 10], hits: 3, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.seal(0, { zh: '十', R: 10, life: 2.0 });
    K.rain(0.35, 10, 'bolt', { R: 9, gap: 0.13, spread: 2.8 });
    K.chain(1.75, 5, { R: 10 });
    return 2.6;
  }),
  // The man who is never where the fire is. Mist first, so nobody sees who lit it.
  jiaxu: art({ col: 0xb8a0e0, zh: '毒', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.mist(0, { R: 9, dur: 2.2, ticks: 3, cc: 0x4a3a66 });
    K.rain(0.5, 6, 'fire', { R: 8, gap: 0.2, cc: 0xc070ff });
    K.wave(1.75, { cc: 0x8a5ad0, spray: 0xd8b0ff, width: 16, speed: 32, h: 3.4 }); // (then the smoke itself moves)
    return 2.65;
  }),
  // "Liao is coming!" He goes through them with every rider he ever led, turns, and comes back.
  zhangliao: art({ col: 0x6ab0ff, zh: '遼', aim: [34, 8], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.6, 1.05);
    K.stampede(0, { lanes: 2, w: 0.8 });
    K.dash(0.1, 0, { dur: 0.5, r: 3.2 });
    K.roar(0.7, 1);
    K.turn(0.95);
    K.dash(1.0, 14, { dur: 0.4, r: 3.2 });
    return 2.3;
  }),
  // Five steps nobody follows, with the claws out, and a wheel of blades to finish.
  zhanghe: art({ col: 0xd8a0ff, zh: '蝶', aim: [28, 7], hits: 3, fin: 'nova' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1);
    K.zig(0, 5, { span: 7, gap: 0.15 });
    K.orbit(0.85, 6, { dur: 0.9 });
    K.rain(1.0, 4, 'petal', { x: K.tx, z: K.tz, R: 6, w: 0.6 });
    return 2.3;
  }),
  // The order is given once. The line closes up and nothing gets through it.
  yujin: art({ col: 0x7aa0d8, zh: '毅', aim: [0, 7], self: true, fin: 'nova' }, (K) => {
    K.banner(0); K.camG(0, 2, 1);
    K.bless(0.25, { atk: 1.3, def: 1.65, secs: 18, say: 'gives the order! Defence up!' });
    K.rings(0.5, 1, { r: 9 });
    K.rain(0.95, 7, 'spear', { x: K.G.x + K.ux * 6, z: K.G.z + K.uz * 6, R: 7, gap: 0.05 }); K.lance(1.4, { L: 20, width: 1.1 }); // (and every spear in it comes level at once)
    return 2.4;
  }),
  // Twelve slips of paper, each a plan; the arrows come where the paper fell.
  xunyou: art({ col: 0xa8e0c0, zh: '策', aim: [46, 10], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.darts(0, 12, { R: 9, gap: 0.07, w: 0.8 });
    K.volley(0.9, 18, { pattern: 'ring' });
    K.seal(1.35, { zh: '策', R: 9, life: 1.1 }); K.rain(1.7, 6, 'bolt', { R: 8, gap: 0.06 }); // (the last plan needs no archers)
    return 2.7;
  }),
  // Ambush on ten sides: the ring of bars first, the ring of bows after.
  chengyu: art({ col: 0xd0c080, zh: '伏', aim: [46, 10], Dg: 0.86 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.cage(0, { R: 8, life: 1.2 });
    K.volley(0.2, 17, { pattern: 'ring', spanT: 0.9 });
    K.rain(1.5, 9, 'spear', { R: 8.6, gap: 0.04, w: 0.9 }); // (then the spears stand up out of the grass)
    return 2.6;
  }),
  // He gives up his horse to his lord, and the whole stable follows it.
  caohong: art({ col: 0x8ac0ff, zh: '馬', aim: [34, 8], fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.3, 1);
    K.stampede(0, { lanes: 3 });
    K.bless(0.9, { atk: 1.2, def: 1.2, secs: 10, heal: 0.1, mend: 0.2, say: 'gives his own horse! The men take heart!' });
    K.dash(1.15, 11, { dur: 0.32, r: 3.2 }); K.spin(1.55, 1, { r: 7.6 }); // (he goes after them on foot)
    return 2.6;
  }),
  // A son between his father and the spears.
  caoang: art({ col: 0x9ac8ff, zh: '孝', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.bless(0, { atk: 1.4, def: 1.5, secs: 15, heal: 0.25, say: 'stands in the way! Attack & defence up!' });
    K.spin(0.3, 2, { r: 6 });
    K.crescents(0.95, 3, { spread: 1.5, width: 8 }); K.hop(1.15, { R: 7 }); // (and he pushes the spears back)
    return 2.3;
  }),
});

// ───────── Shu ─────────
Object.assign(ARTS, {
  // The twin swords cross once, and a banner says what for.
  liubei: art({ col: 0xffd76a, zh: '仁', aim: [0, 7], self: true, fin: ['dive', 'dragon'] }, (K) => {
    K.banner(0); K.camG(0, 2.2, 1);
    K.bless(0.2, { atk: 1.5, def: 1.5, secs: 18 });
    K.crescents(0.5, 2, { spread: 0.7, width: 9, L: 22 });
    K.fall(1.15, 'sword', { x: K.tx + K.px * 2, z: K.tz + K.pz * 2, R: 8, len: 15, lean: 0.35 }); K.fall(1.3, 'sword', { x: K.tx - K.px * 2, z: K.tz - K.pz * 2, R: 8, len: 15, lean: -0.35 }); // (then both of them, writ large)
    return 2.5;
  }),
  // He asks for the wind at the altar of seven stars, and the stars come too.
  zhugeliang: art({ col: 0x9ae0ff, zh: '風', aim: [42, 9], hits: 3, Dg: 0.8, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.8, 1.2);
    K.seal(0, { zh: '陣', R: 10, life: 2.4 });
    K.twister(0.2, { off: 4, steps: 22 }); K.twister(0.2, { off: -4, steps: 22 });
    K.rain(1.2, 7, 'star', { R: 9, gap: 0.12, cc: 0xfff0b0 });
    return 2.8;
  }),
  // Her own invention: three boxes of bolts and something that is not a bolt.
  yueying: art({ col: 0xffb86a, zh: '弩', aim: SHOT, Dg: 0.7 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    for (let i = 0; i < 3; i++) K.volley(i * 0.28, 2, { pattern: 'fan', spanT: 0.2, w: 0.35, gw: 0.25 });
    K.meteor(0.95, { R: 4.8, cc: 0xff8a3a, r: 1.1 });
    K.rain(1.6, 7, 'star', { R: 8, gap: 0.07, cc: 0xff8a3a }); // (and the box was full of them)
    return 2.6;
  }),
  // A wolf runs ahead of the halberd.
  weiyan: art({ col: 0xc0402a, zh: '狼', aim: MID, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1);
    K.spirit(0, 'line', { head: 'beast', radius: 1.0, life: 0.8, w: 0.8 });
    K.dash(0.35, 0, { dur: 0.35 });
    K.spin(0.8, 3, { r: 6.2, gap: 0.2 });
    return 2.2;
  }),
  // His father's stroke, done twice because he is not his father yet.
  guanping: art({ col: 0x66d890, zh: '義', aim: MID, fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.crescents(0, 2, { spread: 0.45, width: 8, gap: 0.22 });
    K.hop(0.7, { to: [K.tx, K.tz], R: 6 });
    K.spirit(1.45, 'line', { radius: 0.9, life: 0.9, w: 1, R: 6 }); // (the third time the dragon knows him)
    return 2.6;
  }),
  // One arrow to find the range. A hundred to use it. One more for their officer.
  huangzhong: art({ col: 0xffcc55, zh: '矢', aim: [50, 10], Dg: 0.84, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.lance(0, { width: 0.7, r: 2.2, w: 0.7 });
    K.volley(0.4, 30, { pattern: 'rain', spanT: 1.0 });
    K.turnFoe(1.6);
    K.lance(1.7, { width: 1.0, r: 2.4, w: 0.7 });
    return 2.5;
  }),
  // Stars fall where she points the shield, and she follows them in.
  xingcai: art({ col: 0xffe9a8, zh: '星', aim: [30, 7], fin: 'storm' }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.05);
    K.rain(0, 6, 'star', { R: 7, gap: 0.1 });
    K.dash(0.75, 0, { dur: 0.35, r: 3 });
    K.rings(1.2, 1, { r: 7, dust: false });
    return 2.1;
  }),
  // Every slight repaid, one at a time, each bolt jumping to the next name on the list.
  fazheng: art({ col: 0xb070ff, zh: '報', aim: [44, 10], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.15);
    K.chain(0, 9, { R: 11, gap: 0.1 });
    K.cage(0.9, { R: 6.5, life: 0.9 });
    K.chain(1.0, 6, { R: 8, gap: 0.08 });
    return 2.3;
  }),
  // The ships are chained. The phoenix is young. The rest follows.
  pangtong: art({ col: 0xff7a3a, zh: '鳳', aim: [44, 9], hits: 3, fin: ['dive', 'bird'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.7, 1.15);
    K.cage(0, { R: 8, life: 1.3, cc: 0xc8c8d0 });
    K.rain(0.5, 6, 'fire', { R: 7, gap: 0.14 });
    K.spirit(1.4, 'dive', { head: 'bird', radius: 1.1, life: 1.0, w: 0.8, R: 7, sfx: 'fire' });
    return 2.7;
  }),
  // A wandering swordsman's four steps, and the thrust that ends an argument.
  xushu: art({ col: 0x8ad0c0, zh: '俠', aim: MID, hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1);
    K.zig(0, 4, { span: 6, gap: 0.17 });
    K.turnFoe(0.75);
    K.lance(0.85, { L: 16, width: 0.8, r: 2.6 });
    K.rain(1.35, 6, 'blade', { R: 7, gap: 0.06, cc: 0xc0fff0 }); // (the argument was with all of them)
    return 2.4;
  }),
  // The kirin runs before the spear, and the spears of his teacher fall behind it.
  jiangwei: art({ col: 0x6ae0b0, zh: '麟', aim: [30, 7], hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.spirit(0, 'line', { head: 'beast', radius: 1.2, life: 1.0, cc: 0xa0ffd8 });
    K.dash(0.2, 0, { dur: 0.4 });
    K.rain(0.75, 5, 'spear', { R: 7, gap: 0.12 });
    return 2.3;
  }),
  // The silver lion of the west. The riders of Xiliang go with him, and the spear lands where he was looking.
  machao: art({ col: 0xe0f0ff, col2: 0xffffff, zh: '錦', aim: [34, 8], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.6, 1.05);
    K.stampede(0, { lanes: 2, w: 0.7, cc: 0xcfe6ff });
    K.dash(0.1, 0, { dur: 0.45, r: 3.2, trail: 0xffffff });
    K.spirit(0.2, 'line', { head: 'beast', radius: 1.4, life: 0.9, sfx: 'roar' });
    K.fall(0.9, 'spear', { x: K.tx + K.ux * 6, z: K.tz + K.uz * 6, R: 7, len: 14 });
    return 2.4;
  }),
  // "Who dares kill me?" The answer comes from behind.
  madai: art({ col: 0x9fd0c0, zh: '斬', aim: [26, 6] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.1, 0.95);
    K.blink(0.1, K.tx + K.ux * 4, K.tz + K.uz * 4);
    K.turn(0.15, K.tx, K.tz);
    K.cuts(0.2, 3, { r: 4.6, gap: 0.14 });
    K.spin(0.75, 2, { r: 6.2 });
    K.crescents(1.3, 1, { width: 15, h: 6.5, speed: 44 }); // (one more, for whoever asked)
    return 2.3;
  }),
  // He brought the coffin with him. He sets it down first.
  pangde: art({ col: 0xdcdcdc, zh: '櫬', aim: [22, 8], fin: 'nova' }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.fall(0, 'pillar', { x: K.G.x + K.ux * 5, z: K.G.z + K.uz * 5, R: 6, len: 7, cc: 0xa8a8a8 });
    K.spin(0.6, 3, { r: 6.5, gap: 0.22 });
    K.crescents(1.35, 1, { width: 11 });
    return 2.4;
  }),
  // An old soldier who has stood in every rank there is.
  liaohua: art({ col: 0x8ac070, zh: '守', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.cuts(0, 2, { r: 5.2 });
    K.spin(0.4, 2, { r: 7.2 });
    K.rings(1.0, 1, { r: 9 });
    return 2.0;
  }),
});

// ───────── Wu ─────────
Object.assign(ARTS, {
  // The tiger of Jiangdong goes in first. Then there are three of the blade.
  sunjian: art({ col: 0xff4a2a, zh: '虎', aim: [26, 8], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.spirit(0, 'line', { head: 'beast', radius: 1.2, life: 0.9, sfx: 'roar' });
    K.crescents(0.45, 3, { spread: 1.0, width: 9 });
    K.hop(1.0, { to: [K.tx, K.tz], R: 7 });
    return 2.4;
  }),
  // The little conqueror does not wait for the army.
  sunce: art({ col: 0xff6a3a, zh: '霸', aim: [28, 7], hits: 3, fin: 'nova' }, (K) => {
    K.face(); K.camG(0, 2.3, 0.95);
    K.dash(0, 0, { dur: 0.3, r: 2.8 });
    K.cuts(0.4, 4, { r: 4.4, gap: 0.11 });
    K.hop(0.95, { vy: 11, down: 0.32, R: 7 });
    return 2.1;
  }),
  // A sun over the river. The fire goes where the wind is going.
  zhouyu: art({ col: 0xff6a3a, col2: 0xffc070, zh: '炎', aim: [44, 9], hits: 3, D: 1.6, Dg: 0.7, fin: ['dive', 'bird'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.8, 1.2);
    K.disc(0, { kind: 'sun', x: K.G.x - K.ux * 4, z: K.G.z - K.uz * 4, R: 8 });
    K.wave(0.3, { cc: 0xff5a1a, spray: 0xffc060, width: 11, speed: 30, h: 3.5, lanes: 2 });
    K.rain(1.0, 4, 'fire', { R: 6, gap: 0.12, r: 2.2 });
    K.meteor(1.7, { R: 6 });
    return 2.45;
  }),
  // Blossom in a wind that was not there a moment ago.
  xiaoqiao: art({ col: 0xffa8d0, zh: '花', aim: [36, 8], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.1);
    K.twister(0, { steps: 22, cc: 0xffa8d0, grey: [1, 0.8, 0.9] });
    K.rain(0.5, 8, 'petal', { R: 8, gap: 0.14 });
    K.rings(1.85, 2, { x: K.tx, z: K.tz, r: 6, dr: 3, gap: 0.18, dust: false, cc: 0xffc8e0 }); // (and the whole tree lets go)
    return 2.65;
  }),
  // She dances; the petals do the rest.
  daqiao: art({ col: 0xff88b0, zh: '櫻', aim: [30, 8], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.1);
    K.mist(0, { R: 8, dur: 2.0, ticks: 3, cc: 0xff88b0, add: true, swirl: 4 });
    K.rain(0.4, 6, 'petal', { R: 8, gap: 0.2 });
    K.rings(1.6, 1, { x: K.tx, z: K.tz, r: 8, dust: false });
    return 2.5;
  }),
  // The lord of the east raises his standard, and what his father was walks the field again.
  sunquan: art({ col: 0x6ad8c0, zh: '吳', aim: [0, 7], self: true, fin: ['dive', 'beast'] }, (K) => {
    K.banner(0); K.camG(0, 2.3, 1.05);
    K.bless(0.2, { atk: 1.5, def: 1.5, secs: 18 });
    K.spirit(0.5, 'line', { head: 'beast', radius: 1.3, life: 1.0, w: 1, cc: 0xff6a4a, sfx: 'roar' });
    K.crescents(1.5, 3, { spread: 0.9, width: 11 }); // (father, brother, and himself)
    return 2.6;
  }),
  // White robes on a quiet river. Then he is already ashore, behind them.
  lumeng: art({ col: 0xf0f4ff, zh: '渡', aim: [30, 7] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.05);
    K.wave(0, { cc: 0x9ad0ff, width: 13, speed: 24, h: 3 });
    K.blink(0.8, K.tx + K.ux * 5, K.tz + K.uz * 5);
    K.turn(0.85, K.tx, K.tz);
    K.cuts(0.9, 3, { r: 5, gap: 0.14 });
    K.wave(1.45, { cc: 0x9ad0ff, width: 13, speed: 32, h: 3.6 }); // (and the river he crossed comes back at them)
    return 2.6;
  }),
  // The rings go out, come back, and go out again.
  sunshangxiang: art({ col: 0xff8a8a, zh: '弓', aim: [30, 8], hits: 3, fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.3, 1.05);
    K.orbit(0, 4, { dur: 0.8, R: 5 });
    K.darts(0.5, 6, { R: 8, arc: 1.5 });
    K.volley(1.0, 14, { pattern: 'fan', spanT: 0.4 });
    return 2.2;
  }),
  // Twelve wounds and he is still between his lord and the enemy. He does not hurry.
  zhoutai: art({ col: 0xd04040, zh: '屈', aim: NEAR, hits: 3, fin: 'nova' }, (K) => {
    K.camG(0, 2.4, 1);
    K.spin(0, 4, { r: 6.2, dr: 0.6, gap: 0.2 });
    K.bless(0.5, { atk: 1.15, def: 1.25, secs: 10, heal: 0.3, mend: 0.1, morale: 1.05, say: 'will not fall! His wounds close!' });
    K.hop(1.0, { vy: 10, down: 0.3, R: 6.5 });
    K.crescents(1.65, 2, { spread: 0.6, width: 11, cc: 0xff5a5a });
    return 2.6;
  }),
  // The old man's boats are full of oil. He steers the first one himself.
  huanggai: art({ col: 0xff8030, zh: '苦', aim: [30, 7] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.dash(0, 0, { dur: 0.45, r: 3, trail: 0xff6a1a });
    K.line(0.1, 'fire', { r: 2.6, w: 0.7 });
    K.meteor(0.9, { x: K.tx, z: K.tz, R: 8 });
    return 2.3;
  }),
  // Seven hundred li of camps, and one scholar with a torch.
  luxun: art({ col: 0xff9a4a, zh: '焦', aim: [44, 10], hits: 3, Dg: 0.8, fin: ['dive', 'bird'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.6, 1.2);
    K.rain(0, 8, 'fire', { R: 11, gap: 0.1, spread: 4.5 });
    K.wave(0.9, { cc: 0xff6a1a, spray: 0xffd080, width: 18, speed: 30, h: 3 });
    K.twister(1.35, { steps: 15, cc: 0xff7a1a, grey: [1, 0.5, 0.22] }); // (the wind finds the fire)
    return 2.55;
  }),
  // Bells in the dark. By the time anyone hears them he has been and gone.
  ganning: art({ col: 0xff9a3a, zh: '鈴', aim: [28, 7], hits: 3, fin: 'waves' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.3, 1);
    for (let i = 0; i < 5; i++) K.sfx(i * 0.14, 'clink', { rate: 1.5 + i * 0.1, vol: 0.9 });
    K.zig(0, 5, { span: 8, gap: 0.14, r: 3 });
    K.turn(0.8, K.tx, K.tz);
    K.crescents(0.85, 1, { width: 10, L: 16 });
    K.sfx(1.3, 'clink', { rate: 1.9, vol: 1 }); K.dash(1.35, 14, { dur: 0.3, r: 3.2 }); K.rings(1.72, 1, { r: 7.5 }); // (the bells again, from the other side)
    return 2.5;
  }),
  // He keeps his word: six blows of the rods, and the arrow he promised.
  taishici: art({ col: 0xe0b060, zh: '信', aim: [26, 7], hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.2, 0.95);
    K.dash(0, 0, { dur: 0.28, r: 2.6 });
    K.cuts(0.35, 6, { r: 4.2, gap: 0.09, w: 0.8 });
    K.turnFoe(1.0);
    K.lance(1.1, { L: 22, width: 0.7 });
    return 2.1;
  }),
  // Silk does not look like a weapon until it is moving.
  lianshi: art({ col: 0xf0c0e0, zh: '絹', aim: [28, 7] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.05);
    K.orbit(0, 5, { dur: 1.1, R: 6.6 });
    K.twister(0.3, { steps: 22, r: 4.5, cc: 0xf0c0e0, grey: [0.95, 0.85, 0.9] });
    K.crescents(1.5, 5, { spread: 1.7, width: 6, gap: 0.05 }); // (five ribbons, let out to their full length)
    return 2.6;
  }),
  // The iron-spined lance of the oldest general in Wu.
  chengpu: art({ col: 0xc86a4a, zh: '脊', aim: [28, 6] }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.lance(0, { L: 20, width: 0.9 });
    K.dash(0.35, 0, { dur: 0.4 });
    K.rings(0.95, 1, { r: 7.5 });
    return 2.0;
  }),
  // Lu Su crosses the river with one argument: two banners raised side by side, and the men of both take heart.
  lusu: art({ col: 0xe8b070, zh: '盟', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 1.9, 1);
    K.banner(0);
    K.banner(0.15, { zh: '劉', x: K.G.x + K.px * 3, z: K.G.z + K.pz * 3, cc: 0x2fa84f });
    K.bless(0.4, { atk: 1.3, def: 1.35, secs: 16, heal: 0.12, mend: 0.3, say: 'joins the two banners! Attack & defence up!' });
    K.rings(0.6, 1, { r: 9, w: 0.7, cc: 0xe8b070 });
    K.wave(0.95, { cc: 0x5aa8e8, width: 15, speed: 30, h: 3.4 }); K.rain(1.45, 6, 'fire', { R: 8, gap: 0.06 }); // (one side brings the river and the other brings the fire)
    return 2.6;
  }),
  // Hail out of a clear sky over Changsha.
  handang: art({ col: 0xe0d0a0, zh: '雹', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.3, 1.1);
    K.volley(0, 22, { pattern: 'rain', spanT: 0.8 });
    K.rain(0.4, 5, 'ice', { R: 8, gap: 0.16, cc: 0xe8f4ff, w: 0.8 });
    K.fall(1.35, 'spear', { R: 8, len: 14, cc: 0xe8f4ff }); // (the largest stone comes last)
    return 2.5;
  }),
});

// ───────── Dong Zhuo ─────────
Object.assign(ARTS, {
  // The tyrant does not walk to the enemy. He drops things on them.
  dongzhuo: art({ col: 0xb45aff, zh: '暴', aim: [30, 9], hits: 3, fin: ['sky', 'mace'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.fall(0, 'mace', { R: 9, len: 14 });
    K.rings(0.75, 2, { x: K.tx, z: K.tz, r: 9, gap: 0.36 });
    K.rain(1.0, 4, 'fire', { R: 9, gap: 0.15, cc: 0xd070ff });
    return 2.6;
  }),
  // The city burns from the palace outward.
  liru: art({ col: 0xff5a2a, zh: '焚', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.seal(0, { zh: '焚', R: 8, life: 1.6, cc: 0xff5a2a });
    K.rings(0.4, 3, { x: K.tx, z: K.tz, r: 3.5, dr: 3, gap: 0.35, cc: 0xff5a2a, dust: false, w: 0.8 });
    K.rain(0.5, 5, 'fire', { R: 9, gap: 0.2 });
    K.wave(1.55, { cc: 0xff5a2a, spray: 0xffc060, width: 17, speed: 32, h: 3.4 }); // (and the wind carries it)
    return 2.8;
  }),
  niufu: art({ col: 0x9a6ad0, zh: '衛', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.spin(0, 2, { r: 6.5 });
    K.roar(0.6, 1);
    K.fall(1.2, 'mace', { x: K.G.x + K.ux * 6, z: K.G.z + K.uz * 6, R: 7, len: 11 }); // (the guard of the inner gate)
    return 2.4;
  }),
  // Raiders: in from two sides, out with what they came for.
  lijue: art({ col: 0xc07a4a, zh: '劫', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.05);
    K.stampede(0, { lanes: 2 });
    K.at(0.5, () => { K.turn(0, K.tx + K.px * 8, K.tz + K.pz * 8); });
    K.dash(0.55, 0, { dur: 0.4, r: 3 });
    K.spin(1.15, 2, { r: 6.8, gap: 0.18 });
    return 2.4;
  }),
  guosi: art({ col: 0xb06a5a, zh: '賊', aim: MID }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.dash(0, 0, { dur: 0.4 });
    K.cuts(0.5, 3, { r: 4.6 });
    K.dash(1.0, 8, { dur: 0.3 });
    return 2.0;
  }),
  zhangji: art({ col: 0xd0a060, zh: '騎', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.05);
    K.stampede(0, { lanes: 4, w: 0.9 });
    K.roar(0.9, 1);
    K.lance(1.45, { L: 22, width: 1.2 }); // (the lance after the horses)
    return 2.5;
  }),
  huzhen: art({ col: 0xa85a4a, zh: '猛', aim: [24, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.lance(0, { L: 18, width: 1.0, r: 3.2 });
    K.hop(0.4, { to: [K.tx, K.tz], R: 7.5 });
    K.cuts(1.15, 3, { r: 5, gap: 0.11 }); K.rings(1.55, 1, { r: 8 }); // (temper, mostly)
    return 2.5;
  }),
  // One stroke that takes the head and the rank behind it.
  huaxiong: art({ col: 0xd04aff, zh: '首', aim: MID, fin: ['sky', 'glaive'] }, (K) => {
    K.face(); K.gather(0); K.camG(0, 2.3, 1);
    K.crescents(0.35, 1, { width: 15, h: 7, speed: 44 });
    K.hop(0.9, { to: [K.tx, K.tz], R: 7.5, shake: 1.5 });
    K.rings(1.65, 2, { r: 8, gap: 0.16 }); // (the ground remembers him)
    return 2.6;
  }),
  // The ambush at Xingyang: arrows from all sides, then the horse.
  xurong: art({ col: 0x8a7ad0, zh: '伏', aim: [40, 9] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.volley(0, 22, { pattern: 'ring', spanT: 0.8 });
    K.at(0.7, () => K.face(K.tx, K.tz));
    K.stampede(0.8, { lanes: 2, w: 0.9 });
    K.fall(1.6, 'spear', { R: 8, len: 14 }); // (and one spear marks the place)
    return 2.7;
  }),
  fanchou: art({ col: 0xb8703a, zh: '豬', aim: [30, 7] }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.dash(0, 0, { dur: 0.5, r: 3.4 });
    K.fall(0.65, 'axe', { x: K.tx + K.ux * 5, z: K.tz + K.uz * 5, R: 6, len: 10 });
    K.dash(1.25, 12, { dur: 0.32, r: 3.4 }); K.spin(1.62, 1, { r: 7 }); // (a boar does not stop at the first tree)
    return 2.5;
  }),
  zhaocen: art({ col: 0x8a7a9a, zh: '關', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.fall(0, 'pillar', { x: K.G.x + K.ux * 4, z: K.G.z + K.uz * 4, R: 5.5, len: 8 });
    K.rings(0.6, 2, { r: 8, gap: 0.3 });
    K.fall(1.25, 'pillar', { x: K.tx, z: K.tz, R: 7, len: 12 }); // (the second leaf of the gate falls on them)
    return 2.4;
  }),
  duanwei: art({ col: 0xa89a6a, zh: '倉', aim: NEAR }, (K) => {
    K.camG(0, 2.1, 1);
    K.rings(0, 2, { r: 8.5, gap: 0.3 });
    K.rain(0.5, 4, 'rock', { x: K.G.x, z: K.G.z, R: 9, cc: 0x7a6a4a });
    K.wave(1.2, { cc: 0xd8b868, spray: 0xffe0a0, width: 13, h: 3.2, speed: 30 }); // (he opens the granary and lets it run)
    return 2.6;
  }),
  yangding: art({ col: 0xc09050, zh: '鐵', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.2, 1.05);
    K.stampede(0, { lanes: 3 });
    K.line(0.2, 'rock', { r: 2.4, w: 0.6, cc: 0x7a6a4a });
    K.fall(1.2, 'hammer', { R: 7, len: 10 });
    return 2.4;
  }),
});

// ───────── Yuan Shao ─────────
Object.assign(ARTS, {
  // Four generations, three dukes: the standard first, and then every archer in Hebei.
  yuanshao: art({ col: 0xffe070, zh: '袁', aim: [46, 10], fin: ['sky', 'sword'] }, (K) => {
    K.banner(0); K.cam(0.1, [K.tx, K.tz], 2.6, 1.2);
    K.volley(0.2, 32, { pattern: 'rain', spanT: 1.1, gen: false });
    K.rain(0.9, 5, 'blade', { R: 9, gap: 0.14, cc: 0xffe070 });
    K.fall(1.75, 'sword', { R: 9, len: 19 }); // (the last word belongs to the house of Yuan)
    return 2.55;
  }),
  // The pride of Hebei comes down from the saddle blade first.
  yanliang: art({ col: 0xf0b040, zh: '顏', aim: [26, 8], fin: ['sky', 'glaive'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.hop(0, { to: [K.tx, K.tz], R: 7.5 });
    K.spin(0.75, 2, { r: 7, gap: 0.24 });
    K.fall(1.2, 'glaive', { x: K.tx + K.ux * 5, z: K.tz + K.uz * 5, R: 7, len: 13 });
    return 2.4;
  }),
  // Thunder for the counsel nobody took.
  tianfeng: art({ col: 0xc8d8ff, zh: '諫', aim: [44, 9], hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.15);
    K.line(0, 'bolt', { r: 2.6, w: 0.8, gap: 0.06 });
    K.rain(0.8, 6, 'bolt', { R: 8, gap: 0.12 });
    K.chain(1.75, 6, { R: 9, gap: 0.06 }); // (it was the same advice every time)
    return 2.8;
  }),
  // He dies facing north. Until then, nobody passes the gate.
  shenpei: art({ col: 0xe0c870, zh: '忠', aim: [40, 9] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.volley(0, 16, { pattern: 'fan', spanT: 0.5 });
    K.cage(0.4, { R: 7 });
    K.volley(0.9, 12, { pattern: 'rain', spanT: 0.5 });
    return 2.3;
  }),
  yuanshang: art({ col: 0xf0d890, zh: '嫡', aim: MID }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.dash(0, 0, { dur: 0.4 });
    K.crescents(0.55, 2, { spread: 1.2, width: 8 });
    K.rain(1.15, 6, 'blade', { R: 7, gap: 0.06 }); // (gifts from a fond father)
    return 2.4;
  }),
  // He charges twice, because the first time he was only looking.
  wenchou: art({ col: 0xe09030, zh: '醜', aim: [32, 7], fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.dash(0, 0, { dur: 0.4, r: 3.2 });
    K.turn(0.5, K.tx + K.px * 6, K.tz + K.pz * 6);
    K.dash(0.55, 12, { dur: 0.35, r: 3.2 });
    K.turnFoe(1.0);
    K.lance(1.1, { L: 20, width: 1.1 });
    return 2.2;
  }),
  // The formation that should have won at Guandu.
  jushou: art({ col: 0xd8c890, zh: '陣', aim: [36, 8], self: true }, (K) => {
    K.camG(0, 2.2, 1.05);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9, life: 1.8 });
    K.bless(0.2, { atk: 1.35, def: 1.6, secs: 18, say: 'sets the iron formation! Defence up!' });
    K.cage(0.5, { R: 6.5 });
    K.rain(1.5, 9, 'spear', { R: 6.5, gap: 0.04 }); // (and then the formation closes its hand)
    return 2.6;
  }),
  yuantan: art({ col: 0xe8c060, zh: '長', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.cuts(0, 3, { r: 5 });
    K.spin(0.5, 3, { r: 7.2 });
    K.crescents(1.3, 1, { width: 14, h: 6 });
    return 2.3;
  }),
  gaolan: art({ col: 0xd8b050, zh: '北', aim: [24, 7] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.rain(0, 4, 'spear', { R: 6, gap: 0.12 });
    K.spin(0.7, 2, { r: 6.5 });
    K.lance(1.35, { L: 22, width: 1.2 });
    return 2.4;
  }),
  gaogan: art({ col: 0xc8b070, zh: '并', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1.1);
    K.volley(0, 14, { pattern: 'fan', spanT: 0.4 });
    K.volley(0.6, 16, { pattern: 'rain', spanT: 0.7 });
    K.stampede(1.15, { lanes: 2 }); // (the horsemen of Bing follow the arrows)
    return 2.5;
  }),
});

// ───────── Lu Bu's men ─────────
Object.assign(ARTS, {
  // The moon hides its face. So does everyone who watches her.
  diaochan: art({ col: 0xff8ad0, col2: 0xffe0f0, zh: '月', aim: [28, 7], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.05);
    K.disc(0, { kind: 'crescent', x: K.tx, z: K.tz, R: 7 });
    K.zig(0.15, 4, { span: 6, gap: 0.2 });
    K.mist(0.6, { R: 7, dur: 1.4, ticks: 2, cc: 0xff8ad0, add: true, swirl: 5 });
    K.rings(1.5, 1, { x: K.tx, z: K.tz, r: 8, dust: false });
    return 2.4;
  }),
  // The gate was left open on purpose.
  chengong: art({ col: 0xff7a2a, zh: '謀', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.cage(0, { R: 8, life: 1.3, cc: 0xffb060 });
    K.rain(0.35, 7, 'fire', { R: 7, gap: 0.13 });
    K.fall(1.6, 'pillar', { R: 8, len: 13, cc: 0xffb060 }); // (then he shuts it)
    return 2.45;
  }),
  weixu: art({ col: 0x9a4a5a, zh: '破', aim: [24, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.dash(0, 0, { dur: 0.45, r: 3 });
    K.rings(0.6, 1, { r: 7 });
    K.cuts(0.95, 3, { r: 4.8 }); K.crescents(1.4, 1, { width: 11 });
    return 2.3;
  }),
  // Her father's halberd is too big for her. She throws it.
  lulingqi: art({ col: 0xff3a5a, zh: '姬', aim: [26, 8], fin: ['sky', 'halberd'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.05);
    K.fall(0, 'halberd', { R: 7, len: 12 });
    K.dash(0.6, 0, { dur: 0.3 });
    K.spin(1.0, 2, { r: 6.5 });
    return 2.2;
  }),
  houcheng: art({ col: 0xa86a4a, zh: '盜', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.stampede(0, { lanes: 1, w: 0.9, r: 3.4 });
    K.dash(0.05, 0, { dur: 0.5, r: 3 });
    K.turn(0.85); K.stampede(0.95, { lanes: 3 }); // (he comes back with more horses than he left with)
    return 2.5;
  }),
  // The formation breakers: seven hundred men who go in as one, stop, dress the line, and go in again.
  gaoshun: art({ col: 0xb02a40, zh: '陷', aim: [28, 7], fin: 'nova' }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.dash(0, 10, { dur: 0.32, r: 3.4 });
    K.rings(0.4, 1, { r: 6.5, dust: false });
    K.dash(0.75, 10, { dur: 0.32, r: 3.4 });
    K.rings(1.15, 1, { r: 8.5 });
    return 2.2;
  }),
  zangba: art({ col: 0x8a7a4a, zh: '泰', aim: [22, 8] }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.rain(0, 4, 'rock', { R: 7, gap: 0.12, cc: 0x7a6a4a });
    K.hop(0.6, { to: [K.tx, K.tz], R: 7 });
    K.line(1.35, 'rock', { r: 3, gap: 0.05 }); // (the mountain follows its bandit)
    return 2.6;
  }),
  songxian: art({ col: 0x9a5a5a, zh: '急', aim: [22, 6] }, (K) => {
    K.face(); K.camG(0, 1.9, 1);
    K.dash(0, 0, { dur: 0.3, r: 3.6 });
    K.cuts(0.4, 5, { r: 6.6 });
    K.crescents(0.85, 2, { spread: 0.7, width: 8, w: 0.5 });
    K.hop(1.15, { to: [K.tx, K.tz], R: 7 });
    return 2.3;
  }),
  // He only ever needed one arrow.
  caoxing: art({ col: 0xffe0a0, zh: '目', aim: SHOT }, (K) => {
    K.turnFoe(0); K.cam(0, [K.tx, K.tz], 2, 1.1);
    K.gather(0, 30);
    K.lance(0.5, { width: 0.6, r: 2.4 });
    K.volley(0.8, 14, { pattern: 'fan', spanT: 0.4 });
    K.gather(1.0, 24); K.lance(1.4, { width: 1.5, r: 3, cc: 0xfff0c0 }); // (the second was for pride)
    return 2.4;
  }),
  haomeng: art({ col: 0x7a5a8a, zh: '亂', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.mist(0, { x: K.G.x, z: K.G.z, R: 7, dur: 1.2, ticks: 1, cc: 0x2a2a3a, w: 0.5 });
    K.spin(0.2, 3, { r: 6.4, gap: 0.22 });
    K.zig(1.0, 4, { span: 6, gap: 0.12 }); // (in the dark, everyone is him)
    return 2.3;
  }),
  chenglian: art({ col: 0xb08a5a, zh: '并', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.2, 1.05);
    K.stampede(0, { lanes: 2 });
    K.crescents(0.8, 1, { width: 10 });
    K.dash(1.2, 0, { dur: 0.32, r: 3.2 }); K.rings(1.6, 1, { r: 7 });
    return 2.4;
  }),
  wudun: art({ col: 0x8a9a6a, zh: '山', aim: [40, 9] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1.1);
    K.rain(0, 4, 'rock', { R: 8, gap: 0.14, cc: 0x7a6a4a });
    K.volley(0.5, 18, { pattern: 'rain', spanT: 0.7 });
    K.fall(1.4, 'pillar', { R: 8, len: 11 }); // (then the mountain itself)
    return 2.5;
  }),
  sunguan: art({ col: 0x9a8a5a, zh: '寇', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.spin(0, 3, { r: 6.3, gap: 0.2 });
    K.fall(0.7, 'axe', { x: K.G.x + K.ux * 5, z: K.G.z + K.uz * 5, R: 6, len: 9 });
    K.crescents(1.35, 2, { spread: 0.8, width: 9 });
    return 2.4;
  }),
});

// ───────── Yellow Turbans ─────────
Object.assign(ARTS, {
  // "The blue heaven is dead." He writes it on the ground and the sky agrees.
  zhangjiao: art({ col: 0xfff3a0, zh: '天', aim: [46, 10], hits: 3, Dg: 0.8, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.8, 1.2);
    K.seal(0, { zh: '黃', R: 11, life: 2.2 });
    K.pillar(0.3, { x: K.tx, z: K.tz, h: 30, r: 3, life: 1.6 });
    K.rain(0.6, 10, 'bolt', { R: 10, gap: 0.11, cc: 0xfff3a0 });
    K.rings(1.85, 2, { x: K.tx, z: K.tz, r: 8, dr: 4, gap: 0.2, dust: false, cc: 0xf2d22e }); // (the yellow one answers for it)
    return 2.75;
  }),
  zhoucang: art({ col: 0x8ab060, zh: '山', aim: [22, 8] }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.hop(0, { to: [K.tx, K.tz], R: 7 });
    K.spin(0.75, 3, { r: 6.4, gap: 0.2 });
    K.fall(1.45, 'glaive', { R: 7.5, len: 15, cc: 0x66d890 }); // (he has carried that glaive for years and knows how it falls)
    return 2.6;
  }),
  peiyuanshao: art({ col: 0xb0a050, zh: '伏', aim: [22, 6] }, (K) => {
    K.camG(0, 1.9, 1);
    K.blink(0, K.tx - K.px * 4, K.tz - K.pz * 4);
    K.turn(0.05, K.tx, K.tz);
    K.dash(0.1, 9, { dur: 0.3 });
    K.cuts(0.5, 2, { r: 4.4 });
    K.rain(0.95, 7, 'spear', { R: 7, gap: 0.06 }); // (his friends were in the trees)
    return 2.3;
  }),
  zhangmancheng: art({ col: 0xf2d22e, zh: '使', aim: [40, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1.1);
    K.darts(0, 6, { R: 8 });
    K.rain(0.6, 5, 'bolt', { R: 8, gap: 0.14, cc: 0xf2d22e });
    K.fall(1.45, 'sword', { R: 8, len: 14 });
    return 2.5;
  }),
  // The lord of earth: a wind with sand in it, from two sides.
  zhangbao: art({ col: 0xd8c060, zh: '地', aim: [36, 8], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.twister(0, { off: 5, steps: 24, cc: 0xd8c060, grey: [0.7, 0.62, 0.4] });
    K.twister(0.15, { off: -5, steps: 24, cc: 0xd8c060, grey: [0.7, 0.62, 0.4] });
    K.mist(0.6, { R: 8, dur: 1.4, ticks: 2, cc: 0x8a7a40, w: 0.7 });
    return 2.5;
  }),
  guanhai: art({ col: 0xc8a040, zh: '狂', aim: NEAR }, (K) => {
    K.camG(0, 2.1, 1);
    K.spin(0, 4, { r: 6, dr: 0.9, gap: 0.2 });
    K.roar(0.9, 1);
    K.hop(1.3, { to: [K.tx, K.tz], R: 7.5 }); // (he throws himself after the shout)
    return 2.6;
  }),
  gongdu: art({ col: 0xa89a4a, zh: '眾', aim: [24, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.dash(0, 0, { dur: 0.45, r: 3 });
    K.stampede(0.1, { lanes: 2, L: 20 });
    K.rings(1.0, 3, { r: 6, dr: 2, gap: 0.15 }); // (all the feet at once)
    return 2.3;
  }),
  heyi: art({ col: 0xb8a84a, zh: '叛', aim: [24, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.darts(0, 4, { R: 6 });
    K.dash(0.4, 0, { dur: 0.4 });
    K.rain(1.0, 5, 'bolt', { R: 7, gap: 0.07 });
    return 2.3;
  }),
  // The lord of men swings the mace himself.
  zhangliang: art({ col: 0xe0b040, zh: '人', aim: [24, 8], fin: ['sky', 'mace'] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.05);
    K.hop(0, { to: [K.tx, K.tz], R: 7.5 });
    K.rings(0.75, 2, { r: 8, gap: 0.32 });
    K.rain(1.0, 3, 'bolt', { x: K.tx, z: K.tz, R: 7, cc: 0xf2d22e, w: 0.7 });
    return 2.3;
  }),
  bocai: art({ col: 0xff9a2a, zh: '火', aim: [36, 8] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.1);
    K.line(0, 'fire', { r: 2.8 });
    K.rain(0.7, 4, 'fire', { R: 7, gap: 0.14 });
    K.twister(1.25, { steps: 12, cc: 0xff9a2a, grey: [1, 0.55, 0.25] }); // (straw, wind, and a whole camp of it)
    return 2.6;
  }),
});

// ───────── Nanman ─────────
Object.assign(ARTS, {
  // The king of the south rides in on whatever he has tamed this year.
  menghuo: art({ col: 0xe2741f, zh: '蠻', aim: [34, 9], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.stampede(0, { lanes: 3, r: 3.4 });
    K.spirit(0.1, 'line', { head: 'beast', radius: 1.6, life: 1.0, sfx: 'roar' });
    K.hop(0.9, { to: [K.tx, K.tz], R: 8, shake: 1.6 });
    return 2.5;
  }),
  // Flying knives and the fire god's blessing.
  zhurong: art({ col: 0xff5a2a, zh: '祝', aim: [30, 8], hits: 3, fin: ['dive', 'bird'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.orbit(0, 5, { dur: 0.8, R: 5, cc: 0xff8a3a });
    K.darts(0.5, 5, { R: 8, arc: 1.2, cc: 0xff8a3a });
    K.rain(0.9, 5, 'fire', { R: 8, gap: 0.12 });
    return 2.3;
  }),
  // Four poison springs; he only needs two.
  duosi: art({ col: 0x7ad04a, zh: '瘴', aim: [40, 9], hits: 4 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.mist(0, { x: K.tx + K.px * 4, z: K.tz + K.pz * 4, R: 7, dur: 2.2, ticks: 4, cc: 0x4a8a2a });
    K.mist(0.3, { x: K.tx - K.px * 4, z: K.tz - K.pz * 4, R: 7, dur: 2.0, ticks: 4, cc: 0x6a4a8a });
    K.wave(1.75, { cc: 0x7ad04a, spray: 0xc0ff90, width: 14, h: 2.8, speed: 30 }); // (and then the springs run together)
    return 2.65;
  }),
  dailaidongzhu: art({ col: 0xc07a3a, zh: '洞', aim: [30, 7] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.stampede(0, { lanes: 2 });
    K.fall(0.7, 'axe', { R: 6, len: 9 });
    K.stampede(1.3, { lanes: 3 });
    return 2.6;
  }),
  mengyou: art({ col: 0xd08a3a, zh: '弟', aim: NEAR }, (K) => {
    K.camG(0, 2.1, 1);
    K.rings(0, 3, { r: 7, dr: 2, gap: 0.28 });
    K.roar(0.9, 1);
    K.spin(1.3, 2, { r: 7, gap: 0.18 });
    return 2.4;
  }),
  dongtuna: art({ col: 0x6a9a4a, zh: '林', aim: [24, 6] }, (K) => {
    K.camG(0, 2, 1);
    K.blink(0, K.tx + K.px * 5, K.tz + K.pz * 5);
    K.turn(0.05, K.tx, K.tz);
    K.lance(0.15, { L: 14, width: 0.8 });
    K.dash(0.5, 10, { dur: 0.3 });
    K.rain(1.1, 6, 'spear', { R: 7, gap: 0.06, cc: 0x9ad070 }); // (the forest is on his side)
    return 2.4;
  }),
  ahuinan: art({ col: 0xb86a3a, zh: '族', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.roar(0, 1);
    K.spin(0.4, 4, { r: 7.6, gap: 0.18 });
    K.fall(1.35, 'axe', { R: 8.4, len: 13 });
    return 2.4;
  }),
  // He rings a bell and the forest answers.
  mulu: art({ col: 0x9ad06a, zh: '獸', aim: [34, 9], hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.5, 1.1); // (it looks at the enemy, and does not swing after each beast)
    K.sfx(0, 'clink', { rate: 0.7, vol: 1 });
    K.spirit(0.1, 'line', { head: 'beast', radius: 1.3, life: 1.0, w: 0.7, cc: 0xe2a04a, sfx: 'roar' });
    K.at(0.3, () => K.turn(0, K.tx + K.px * 7, K.tz + K.pz * 7));
    K.spirit(0.35, 'line', { head: 'beast', radius: 1.0, life: 0.9, w: 0.7, cc: 0x9ad06a, sfx: null });
    K.at(0.6, () => K.turn(0, K.tx - K.px * 7, K.tz - K.pz * 7));
    K.spirit(0.65, 'line', { head: 'dragon', radius: 0.8, life: 0.9, w: 0.7, cc: 0x6ad0a0, sfx: null });
    return 2.3;
  }),
  // Rattan armour turns blades. It also weighs as much as he does.
  wutugu: art({ col: 0xb89a4a, zh: '藤', aim: NEAR, fin: 'nova' }, (K) => {
    K.camG(0, 2.3, 1.05);
    K.hop(0, { vy: 11, down: 0.36, R: 8, shake: 1.7 });
    K.rain(0.6, 5, 'rock', { x: K.G.x, z: K.G.z, R: 10, gap: 0.1, cc: 0x7a6a4a });
    K.rings(1.2, 1, { r: 10 });
    return 2.3;
  }),
  jinhuansanjie: art({ col: 0xffd24a, zh: '環', aim: NEAR }, (K) => {
    K.camG(0, 2, 1);
    K.orbit(0, 3, { dur: 0.8, R: 6.6, cc: 0xffd24a });
    K.spin(0.5, 3, { r: 8 });
    K.crescents(1.35, 3, { spread: 1.3, width: 7 }); // (every ring he owns)
    return 2.4;
  }),
});

// ───────── the west, the north, the south and the rest ─────────
Object.assign(ARTS, {
  // The iron horse of Xiliang, and the old lord who raised it.
  mateng: art({ col: 0x9fe0d8, zh: '涼', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.banner(0, { zh: '馬' });
    K.stampede(0.2, { lanes: 4 });
    K.bless(1.0, { atk: 1.25, def: 1.15, secs: 12, heal: 0.06, mend: 0.2, say: 'rides with his men! Attack up!' });
    K.lance(1.45, { L: 26, width: 1.6 }); // (one lance ahead of them all)
    return 2.6;
  }),
  hansui: art({ col: 0xb8d0c0, zh: '邊', aim: SHOT }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.1);
    K.volley(0, 20, { pattern: 'rain', spanT: 0.8 });
    K.stampede(0.7, { lanes: 1, w: 0.8, L: 26 });
    K.crescents(1.5, 2, { spread: 0.7, width: 10 });
    return 2.6;
  }),
  liubiao: art({ col: 0xe8a0d0, zh: '荊', aim: [0, 7], self: true }, (K) => {
    K.banner(0); K.camG(0, 2, 1);
    K.bless(0.2, { atk: 1.3, def: 1.6, secs: 18, say: 'holds Jing together! Defence up!' });
    K.rings(0.5, 1, { r: 9, w: 0.7 });
    K.seal(0.1, { x: K.G.x, z: K.G.z, R: 8, life: 1.5 });
    K.wave(1.0, { width: 15, h: 3.2, speed: 28 }); // (nine commanderies and one river)
    return 2.4;
  }),
  // The river fleet: the water comes first and the arrows ride it.
  caimao: art({ col: 0x6ab0e0, zh: '水', aim: [44, 9] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.wave(0, { cc: 0x4a90d0, width: 14, speed: 26, h: 3, w: 0.8 });
    K.volley(0.4, 20, { pattern: 'rain', spanT: 0.8 });
    K.wave(1.35, { cc: 0x6ab0e0, width: 18, speed: 32, h: 4.6 }); // (the second wave is the one that sinks ships)
    return 2.7;
  }),
  wenpin: art({ col: 0xa870a0, zh: '陵', aim: NEAR }, (K) => {
    K.camG(0, 2.1, 1);
    K.spin(0, 2, { r: 6.6 });
    K.rings(0.6, 2, { r: 7.5, gap: 0.3, dust: false });
    K.fall(1.35, 'pillar', { x: K.tx, z: K.tz, R: 7.5, len: 11 }); // (the wall he will not leave)
    return 2.5;
  }),
  huangzu: art({ col: 0xc890b0, zh: '夏', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1.1);
    K.volley(0, 12, { pattern: 'ring', spanT: 0.5 });
    K.volley(0.5, 12, { pattern: 'fan', spanT: 0.4 });
    K.volley(1.0, 10, { pattern: 'rain', spanT: 0.4 });
    return 2.2;
  }),
  kuaiyue: art({ col: 0xd0a0c8, zh: '謀', aim: [40, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.3, 1.1);
    K.twister(0, { steps: 20, cc: 0xd0a0c8 });
    K.darts(0.5, 6, { R: 8 });
    K.cage(1.3, { R: 7, life: 0.9 }); // (nobody he has thought about walks away)
    return 2.7;
  }),
  // The white horse volunteers: the charge, and the bows of the second rank over their heads.
  gongsunzan: art({ col: 0xf4f6f8, zh: '白', aim: [36, 8], fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.stampede(0, { lanes: 3, cc: 0xffffff });
    K.volley(0.3, 16, { pattern: 'fan', spanT: 0.5 });
    K.dash(0.6, 0, { dur: 0.4, trail: 0xffffff });
    return 2.3;
  }),
  gongsunxu: art({ col: 0xe0e8f0, zh: '疾', aim: [30, 7] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.dash(0, 0, { dur: 0.3, trail: 0xffffff });
    K.turn(0.4);
    K.dash(0.45, 12, { dur: 0.3, trail: 0xffffff });
    K.turn(0.85); K.dash(0.9, 14, { dur: 0.28, trail: 0xffffff }); K.rings(1.25, 2, { r: 8.6 }); // (a third pass, for speed is all he has)
    return 2.3;
  }),
  tiankai: art({ col: 0xc8d0d8, zh: '境', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.1, 1.1);
    K.volley(0, 24, { pattern: 'rain', spanT: 0.9 });
    K.rain(0.6, 3, 'spear', { R: 7, w: 0.8, cc: 0xe0e8f0 });
    K.crescents(1.35, 1, { width: 15, cc: 0xe0e8f0 });
    return 2.4;
  }),
  yangang: art({ col: 0xd8e0e8, zh: '鋒', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.lance(0, { L: 18, width: 0.9, cc: 0xffffff });
    K.stampede(0.3, { lanes: 3, cc: 0xffffff });
    K.rain(1.3, 7, 'spear', { R: 8, gap: 0.05, cc: 0xffffff }); // (and the white banners go in with them)
    return 2.5;
  }),
  // He has the seal, so he must be emperor. He drops it on them to prove it.
  yuanshu: art({ col: 0xd4af37, zh: '帝', aim: [34, 8], self: true, fin: ['sky', 'pillar'] }, (K) => {
    K.banner(0); K.cam(0.1, [K.tx, K.tz], 2.4, 1.1);
    K.bless(0.2, { atk: 1.4, def: 1.4, secs: 16 });
    K.fall(0.5, 'pillar', { R: 7, len: 6, cc: 0xd4af37 });
    K.rain(1.2, 8, 'star', { R: 9, gap: 0.06, cc: 0xffd24a }); K.rings(1.75, 1, { x: K.tx, z: K.tz, r: 8, dust: false }); // (tribute, from the sky, as he expected)
    return 2.6;
  }),
  // Three points on the blade: three waves.
  jiling: art({ col: 0xc0c4d4, zh: '尖', aim: MID }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.crescents(0, 3, { spread: 0.5, width: 6, h: 6, gap: 0.14 });
    K.dash(0.6, 0, { dur: 0.4 });
    K.spin(1.1, 1, { r: 7 });
    return 2.1;
  }),
  zhangxun: art({ col: 0xa8acbc, zh: '汝', aim: [24, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.dash(0, 0, { dur: 0.4 });
    K.rain(0.5, 3, 'spear', { R: 6 });
    K.spin(1.1, 2, { r: 6.8, gap: 0.18 });
    return 2.3;
  }),
  leibo: art({ col: 0xb0c8ff, zh: '雷', aim: [28, 6] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.line(0, 'bolt', { r: 3.2, gap: 0.05 });
    K.rain(0.55, 4, 'bolt', { R: 7, gap: 0.1 });
    K.dash(0.3, 0, { dur: 0.35, trail: 0xb0c8ff });
    return 1.9;
  }),
  chenlan: art({ col: 0xb8bccc, zh: '廬', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.1, 1.1);
    K.volley(0, 18, { pattern: 'fan', spanT: 0.6 });
    K.cage(0.5, { R: 6, life: 0.8, w: 0.8 });
    K.rain(1.4, 6, 'rock', { R: 7, gap: 0.05, cc: 0x7a7e8a }); // (hill country)
    return 2.5;
  }),
  // Five pecks of rice buys a talisman. The lightning is free.
  zhanglu: art({ col: 0xa8e6f4, zh: '道', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.seal(0, { R: 9, life: 2.0 });
    K.darts(0.2, 5, { R: 8 });
    K.rain(0.8, 5, 'bolt', { R: 8, gap: 0.14, cc: 0xa8e6f4 });
    K.seal(1.45, { R: 10, life: 1.0, zh: '天', w: 1, at: 0.6 }); // (the talismans were the wick)
    return 2.8;
  }),
  yanpu: art({ col: 0x8ad0e0, zh: '守', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.bless(0, { atk: 1.2, def: 1.6, secs: 16, say: 'wards the army! Defence up!' });
    K.cage(0.2, { x: K.G.x, z: K.G.z, R: 7, w: 0.8 });
    K.rings(1.1, 3, { r: 7, dr: 2.4, gap: 0.16, dust: false }); // (the ward walks outward)
    return 2.3;
  }),
  zhangwei: art({ col: 0x6ab8d0, zh: '陽', aim: NEAR }, (K) => {
    K.camG(0, 2.1, 1);
    K.fall(0, 'pillar', { x: K.G.x + K.ux * 5, z: K.G.z + K.uz * 5, R: 6, len: 8 });
    K.fall(0.2, 'pillar', { x: K.G.x - K.ux * 2 + K.px * 5, z: K.G.z - K.uz * 2 + K.pz * 5, R: 5, len: 8, w: 0.7 });
    K.rings(0.8, 1, { r: 8.5 });
    return 2.1;
  }),
  kongrong: art({ col: 0xf8c8d4, zh: '禮', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.bless(0, { atk: 1.4, def: 1.4, secs: 16 });
    K.seal(0.1, { x: K.G.x, z: K.G.z, R: 9, life: 1.5, w: 0.8, at: 0.6 });
    K.darts(0.9, 9, { R: 8, gap: 0.05, w: 0.8 }); K.rings(1.55, 1, { r: 10, dust: false }); // (then the pages, and the rites observed to the last bow)
    return 2.5;
  }),
  zongbao: art({ col: 0xd0a0b0, zh: '海', aim: [22, 6] }, (K) => {
    K.face(); K.camG(0, 1.9, 1);
    K.lance(0, { L: 18, width: 0.8, r: 3.2 });
    K.spin(0.35, 2, { r: 6.8 });
    K.wave(0.95, { cc: 0x6ab0d0, width: 12, h: 3, speed: 30 }); // (the sea comes in behind him)
    return 2.4;
  }),
  // An iron hammer of fifty catties, and for once it is the right tool.
  wuanguo: art({ col: 0xb0b8c8, zh: '錘', aim: [24, 8], fin: ['sky', 'hammer'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.2, 1.05);
    K.fall(0, 'hammer', { R: 8, len: 10 });
    K.rings(0.7, 2, { x: K.tx, z: K.tz, r: 7, gap: 0.3 });
    K.fall(1.4, 'hammer', { x: K.tx + K.ux * 4, z: K.tz + K.uz * 4, R: 7, len: 10 }); // (he has the arm for a second)
    return 2.4;
  }),
  shixie: art({ col: 0xd4f09a, zh: '寧', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.bless(0, { atk: 1.25, def: 1.45, secs: 18, heal: 0.25, mend: 0.6, say: 'keeps the south at peace! His men recover!' });
    K.mist(0.2, { x: K.G.x, z: K.G.z, R: 7, dur: 1.2, ticks: 1, cc: 0xd4f09a, add: true, w: 0.8 });
    K.twister(0.6, { steps: 17, cc: 0xd4f09a, grey: [0.8, 1, 0.6] }); // (and the south wind goes ahead of him)
    return 2.4;
  }),
  shihui: art({ col: 0xa8d06a, zh: '南', aim: [28, 7] }, (K) => {
    K.face(); K.camG(0, 2, 1);
    K.wave(0, { cc: 0x6ab0a0, width: 10, speed: 28, h: 2.6, lanes: 2 });
    K.dash(0.3, 0, { dur: 0.4 });
    K.spin(0.95, 2, { r: 7, gap: 0.2 });
    return 2.3;
  }),
  // The spear king of the north: a hundred birds bow to the phoenix.
  zhangxiu: art({ col: 0xffc070, zh: '槍', aim: [30, 7], hits: 3, fin: ['dive', 'bird'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.05);
    K.rain(0, 6, 'spear', { R: 7, gap: 0.09 });
    K.dash(0.6, 0, { dur: 0.35 });
    K.turnFoe(1.0);
    K.lance(1.1, { L: 18, width: 1.0 });
    return 2.2;
  }),
  hucheer: art({ col: 0xb08050, zh: '盜', aim: [22, 6] }, (K) => {
    K.camG(0, 2, 1);
    K.blink(0, K.tx + K.ux * 3, K.tz + K.uz * 3);
    K.turn(0.05, K.tx, K.tz);
    K.cuts(0.1, 3, { r: 4.6, gap: 0.16 });
    K.rings(0.7, 1, { r: 7 });
    K.fall(1.15, 'halberd', { x: K.tx, z: K.tz, R: 7, len: 13 }); // (whose halberd that is, everybody knows)
    return 2.4;
  }),
  zhangxian: art({ col: 0xc89a60, zh: '騎', aim: [34, 8] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.stampede(0, { lanes: 2 });
    K.rain(0.6, 3, 'spear', { R: 7, w: 0.8 });
    K.turn(1.15); K.stampede(1.25, { lanes: 3 }); // (and back through what is left)
    return 2.6;
  }),
  leixu: art({ col: 0xa88a70, zh: '鼓', aim: [36, 9] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.2, 1.1);
    for (let i = 0; i < 3; i++) K.sfx(i * 0.2, 'drum', { vol: 1 });
    K.roar(0, 3, { spread: 0.3, gap: 0.2, r1: 6, w: 0.35 }); // (each beat goes out over the field)
    K.volley(0.6, 24, { pattern: 'rain', spanT: 0.7 });
    K.sfx(1.4, 'drum', { vol: 1, rate: 0.7 }); K.rain(1.4, 6, 'rock', { R: 7, gap: 0.05, w: 0.7 }); // (the big drum: the ground jumps)
    return 2.6;
  }),
  dengji: art({ col: 0x9a8060, zh: '湖', aim: NEAR }, (K) => {
    K.camG(0, 1.9, 1);
    K.cuts(0, 2, { r: 4.6 });
    K.rings(0.4, 1, { r: 7.5, dust: false });
    K.spin(0.8, 1, { r: 7 });
    return 1.9;
  }),
  hanxuan: art({ col: 0xf4e4b4, zh: '守', aim: [0, 7], self: true }, (K) => {
    K.banner(0); K.camG(0, 1.9, 1);
    K.bless(0.2, { atk: 1.35, def: 1.35, secs: 15 });
    K.volley(0.4, 18, { pattern: 'rain', spanT: 0.6 }); K.rings(1.2, 2, { r: 8, gap: 0.2 }); // (the walls of Changsha shoot back)
    return 2.4;
  }),
  yangling: art({ col: 0xd0c090, zh: '沙', aim: [22, 6] }, (K) => {
    K.face(); K.camG(0, 1.9, 1);
    K.dash(0, 0, { dur: 0.4 });
    K.spin(0.5, 1, { r: 6.8 });
    K.twister(0.75, { steps: 14, cc: 0xd0c090, grey: [0.85, 0.75, 0.5] }); // (the desert gets up and follows)
    return 2.3;
  }),
  jinxuan: art({ col: 0xc8b888, zh: '武', aim: SHOT }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.1, 1.1);
    K.volley(0, 20, { pattern: 'ring', spanT: 0.8 });
    K.rings(0.9, 1, { x: K.tx, z: K.tz, r: 6, dust: false, w: 0.6 });
    K.rain(1.3, 7, 'blade', { R: 7, gap: 0.05 });
    return 2.5;
  }),
  liudu: art({ col: 0xe0d0a0, zh: '零', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 1.9, 1);
    K.bless(0, { atk: 1.15, def: 1.6, secs: 16, say: 'raises the wall of Lingling! Defence up!' });
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; K.fall(0.1 + i * 0.12, 'pillar', { x: K.G.x + Math.cos(a) * 6, z: K.G.z + Math.sin(a) * 6, R: 4.5, len: 7, w: 0.7 }); }
    K.rings(1.0, 2, { r: 8, gap: 0.22 }); // (the wall leans out)
    return 2.3;
  }),
  // "No ten thousand men can stand against me." He believes it.
  xingdaorong: art({ col: 0xd8b060, zh: '萬', aim: [22, 8] }, (K) => {
    K.face(); K.camG(0, 2.2, 1.05);
    K.roar(0, 1);
    K.fall(0.4, 'axe', { R: 7.5, len: 12 });
    K.spin(1.0, 2, { r: 6.6 });
    return 2.2;
  }),
  // He is in three places, and the thunder is in all of them.
  zuoci: art({ col: 0xc0ffe0, zh: '仙', aim: [44, 10], hits: 3, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    const x0 = K.G.x, z0 = K.G.z;
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3;
      K.blink(i * 0.3, K.tx + Math.cos(a) * 9, K.tz + Math.sin(a) * 9);
      K.rain(i * 0.3 + 0.05, 3, 'bolt', { R: 7, gap: 0.08, cc: 0xc0ffe0 });
    }
    K.blink(1.0, x0, z0);
    K.meteor(1.1, { R: 8, cc: 0xc0ffe0, r: 1.2 });
    return 2.5;
  }),
  // Eighteen songs of a nomad flute. Each note goes a little further than the last.
  caiwenji: art({ col: 0xb8c8ff, zh: '琴', aim: [36, 9], hits: 4 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    for (let i = 0; i < 4; i++) K.sfx(i * 0.35, 'gong', { rate: 1.6 + i * 0.2, vol: 0.5 });
    K.rings(0, 4, { x: K.tx, z: K.tz, r: 3.5, dr: 2.2, gap: 0.35, dust: false, cc: 0xb8c8ff, w: 0.8 });
    K.mist(0.4, { R: 8, dur: 1.5, ticks: 2, cc: 0xb8c8ff, add: true, w: 0.6 });
    K.crescents(1.75, 5, { spread: 1.5, width: 6, gap: 0.05 }); // (the last one breaks, and carries)
    return 2.8;
  }),
  // The lances fall where her family fell.
  wangyi: art({ col: 0xff6a8a, zh: '仇', aim: [30, 7], hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.05);
    K.rain(0, 5, 'spear', { R: 7, gap: 0.14, cc: 0xff6a8a });
    K.dash(0.8, 0, { dur: 0.35 });
    K.cuts(1.25, 3, { r: 4.6 });
    return 2.2;
  }),
  // Li Dian, Scholar's Ambush: he marks the ground like a page, and the hidden archers loose on the mark
  lidian: art({ col: 0x8ad0c0, zh: '典', aim: [44, 9], fin: ['sky', 'sword'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.seal(0, { R: 9, life: 1.9 });
    K.cage(0.25, { R: 8, life: 1.0 });
    K.volley(0.5, 16, { pattern: 'ring', spanT: 0.7 });
    K.rain(1.1, 3, 'blade', { R: 7, gap: 0.14 });
    return 2.4;
  }),
  // Mi Zhu, Merchant's Fortune: his own gold on the ground before the men
  mizhu: art({ col: 0xffd24a, zh: '財', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 1.9, 1);
    K.rain(0, 6, 'star', { x: K.G.x, z: K.G.z, R: 7, gap: 0.08, w: 0.6, cc: 0xffd24a });
    K.bless(0.5, { atk: 1.3, def: 1.3, secs: 16, heal: 0.1, mend: 0.5, say: 'opens his coffers! The men take heart!' });
    K.rings(0.7, 1, { r: 9, w: 0.7, cc: 0xffd24a });
    K.stampede(1.15, { lanes: 2 }); // (then the caravans it bought)
    return 2.5;
  }),
  taoqian: art({ col: 0xd8c8a8, zh: '讓', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 1.9, 1);
    K.bless(0, { atk: 1.2, def: 1.4, secs: 16, heal: 0.2, mend: 0.6, say: 'gives all he has! His men recover!' });
    K.pillar(0.1, { h: 16, r: 2, life: 1.2 });
    K.rings(0.4, 1, { r: 9, w: 0.7 });
    K.rain(0.9, 7, 'petal', { x: K.G.x + K.ux * 6, z: K.G.z + K.uz * 6, R: 8, gap: 0.07, cc: 0xffe0b0 }); // (what he gives comes back)
    return 2.4;
  }),
  chendeng: art({ col: 0x90c8b0, zh: '陵', aim: [40, 9], hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.1);
    K.wave(0, { cc: 0x6ab0c0, width: 12, speed: 26, h: 3, lanes: 2 });
    K.twister(0.6, { steps: 18, cc: 0x90c8b0 });
    K.rain(1.7, 6, 'ice', { R: 8, gap: 0.06, cc: 0xa0e0f0 }); // (and the cold off the water)
    return 2.8;
  }),

  // ---------- Guandu (wei_05) ----------
  // Man Chong, Unbending Law: the magistrate's seal comes down, the bars close, and the sentence falls from the sky.
  manchong: art({ col: 0x9ab8d8, zh: '法', aim: [38, 8], fin: ['sky', 'sword'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.seal(0, { R: 8, life: 1.8 });
    K.cage(0.3, { R: 7, life: 1.0 });
    K.fall(0.9, 'sword', { x: K.tx, z: K.tz, R: 7, len: 12 });
    return 2.3;
  }),
  // Liu Ye, Thunder Carts: the catapults he drew on a single sheet of paper. The stones come in over the towers.
  liuye: art({ col: 0xd89a5a, zh: '霹', aim: [48, 10], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.7, 1.2);
    K.rain(0, 7, 'star', { R: 9, gap: 0.14, cc: 0xb08a5a });
    K.meteor(1.1, { R: 7, cc: 0xd89a5a, r: 1.3 });
    K.rings(1.4, 1, { x: K.tx, z: K.tz, r: 8, w: 0.7 });
    return 2.6;
  }),
  // Xu You, Barefoot Counsel: he unrolls the map of somebody else's camp, and the wind finds the place he marked.
  xuyou: art({ col: 0xe0d0a0, zh: '跣', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.seal(0, { zh: '奇', R: 8, life: 1.6 });
    K.twister(0.5, { steps: 18, cc: 0xe0d0a0 });
    K.darts(1.2, 6, { R: 8, arc: 1.5 });
    K.rain(1.85, 6, 'fire', { R: 8, gap: 0.06 }); // (Wuchao, by candlelight)
    return 2.9;
  }),
  // Chunyu Qiong, Colonel of the Western Garden: he has been drinking, swings the glaive in a wide circle, and lurches after it.
  chunyuqiong: art({ col: 0xc88a5a, zh: '醉', aim: [22, 7] }, (K) => {
    K.face(); K.camG(0, 2.1, 1);
    K.roar(0, 1);
    K.spin(0.4, 3, { r: 6.2, gap: 0.26 });
    K.hop(1.2, { to: [K.tx, K.tz], R: 6.5 });
    return 2.2;
  }),
  // Guo Tu, Whispered Slander: a word in one ear, then the next. The lightning goes from man to man the same way.
  guotu: art({ col: 0xa070c0, zh: '讒', aim: [44, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.mist(0, { R: 8, dur: 1.6, ticks: 2, cc: 0x3a2a4a });
    K.chain(0.6, 7, { R: 9, gap: 0.09 });
    K.rings(1.5, 2, { x: K.tx, z: K.tz, r: 6, dr: 3, gap: 0.2, dust: false }); // (then everyone is shouting)
    return 2.7;
  }),
  // Han Meng, Headlong Charge: he does not count them. The whole column comes behind him like a landslide.
  hanmeng: art({ col: 0xe0a050, zh: '猛', aim: [30, 7], fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.stampede(0, { lanes: 3, w: 0.8 });
    K.dash(0.15, 0, { dur: 0.45, r: 3 });
    K.line(0.75, 'rock', { r: 2.4, w: 0.6, cc: 0x8a6a3a });
    return 2.2;
  }),
  // Jiang Qi, Riders for Wuchao: a night ride, two lances of light, and the riders through the gap.
  jiangqi: art({ col: 0x9ab0e0, zh: '馳', aim: [34, 8], hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.05);
    K.lance(0, { L: 18 });
    K.lance(0.35, { L: 18 });
    K.dash(0.7, 0, { dur: 0.4, r: 2.8 });
    return 2.1;
  }),
  // Feng Ji, Rival Counsel: two plans for one battle, and he lets both of them loose.
  fengji: art({ col: 0xd0c070, zh: '紀', aim: [42, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.volley(0, 14, { pattern: 'fan', spanT: 0.5 });
    K.volley(0.8, 12, { pattern: 'ring', spanT: 0.6 });
    K.rain(1.6, 5, 'spear', { R: 8, gap: 0.05 }); // (and a third he does not mention)
    return 2.6;
  }),
});

// ---------- an officer with no move of his own ----------
// Tong Pass and Fan Castle. Keep the two original contact timings, reach and
// three-hit budget. Additional spirits, banners and wakes carry no damage.
Object.assign(ARTS, {
  chengyi: art({ col:0x63f6cb, zh:'關', aim:MID, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.lance(0,{L:18});
    K.spirit(.04,'line',{head:'horse',life:1.04,opt:{h:1.4},sfx:'gallop'});
    K.hop(.7,{to:[K.tx,K.tz],R:7});
    K.seal(.84,{R:6.6,life:.95});
    return 2.2;
  }),
  liangxing: art({ col:0x92dfff, zh:'沙', aim:MID, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.disc(0,{kind:'crescent',R:4,cc:0x8ea8dc});
    K.line(0,'rock',{cc:0x94714a});
    rollWave(K.b,K.G.x,K.G.z,K.ux,K.uz,K.col,{w:9,h:2.2,life:.9,speed:30});
    K.crescents(.7,2,{spread:.6,width:8});
    return 2.2;
  }),
  yanxing: art({ col:0xe8ff88, zh:'折', aim:MID, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.hop(0,{to:[K.tx,K.tz],R:7});
    // Two fragments of the broken lance cross over the point of impact.
    for (const s of [-1,1]) K.at(.3,()=>skyWeapon(K.b,K.tx+s*K.px*4,K.tz+s*K.pz*4,K.col,'spear',{len:10,lean:s*.42,fall:.3,stay:.65}));
    K.stampede(.7,{lanes:2});
    return 2.2;
  }),
  yangqiu: art({ col:0xffb85b, zh:'騎', aim:FAR, hits:3 }, K => {
    K.face(); K.cam(0,[K.tx,K.tz],2.2,1.05);
    K.volley(0,22);
    K.spirit(.1,'dive',{head:'bird',life:1.2,radius:.92});
    K.cage(.7);
    return 2.2;
  }),
  niujin: art({ col:0x729bff, zh:'突', aim:MID, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    herd(K.b.fx,K.G.x,K.G.z,K.ux,K.uz,Math.min(40,K.d+9),3,K.col,K.b.crosses?.([0,5,10,15,20].map((d) => [K.G.x+K.ux*d,0,K.G.z+K.uz*d])));
    Audio.sfx('gallop');
    K.dash(0,0,{dur:.4});
    K.crescents(.7,2,{spread:.6,width:8});
    K.banner(.82,{zh:'牛'});
    return 2.2;
  }),
  lvchang: art({ col:0x69d8ff, zh:'襄', aim:NEAR, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.spin(0,3,{r:6.4,gap:.2});
    for (const s of [-1,1]) K.banner(.1,{x:K.G.x+s*K.px*5,z:K.G.z+s*K.pz*5,zh:'魏'});
    K.hop(.7,{vy:11,down:.32,R:7});
    K.at(.98,()=>lightCage(K.b,K.G.x,K.G.z,7,K.col,{h:6,n:8,life:.96}));
    return 2.2;
  }),
  mifang: art({ col:0xffd078, zh:'倉', aim:[0,7], self:true, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.bless(0);
    K.seal(0,{x:K.G.x,z:K.G.z,R:7.4});
    K.roar(.3,1);
    K.spirit(.55,'rise',{head:'bird',sfx:'wind',radius:.82});
    K.orbit(1,5,{dur:.8});
    return 2.2;
  }),
  fushiren: art({ col:0x74e7a4, zh:'門', aim:MID, hits:3 }, K => {
    K.face(); K.camG(0,2.2,1.05);
    K.crescents(0,2,{spread:.6,width:8});
    for (const s of [-1,1]) K.at(.25,()=>skyWeapon(K.b,K.tx+K.px*4*s,K.tz+K.pz*4*s,K.col,'halberd',{len:12,lean:.19*s}));
    K.line(.7,'rock',{cc:0x786455});
    return 2.2;
  })
});

// ───────── The Wu and Shu paths (content/cast.js) ─────────
Object.assign(SUPERS, {
  // The scarf goes one way, and the man inside it comes back the other.
  zumao: art({ col: 0xff5a4a, zh: '幘', aim: MID, hits: 3, fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.3, 1.05);
    K.banner(0, { zh: '孫' }); K.gather(0, 26);
    K.zig(0.2, 5, { span: 7, gap: 0.13, r: 3.2 });
    K.turnFoe(1.0); K.dash(1.05, 0, { dur: 0.32, r: 3.4 });
    K.spin(1.5, 2, { r: 7 });
    return 2.5;
  }),
  // Order, laid out one field at a time.
  zhuzhi: art({ col: 0xe8b070, zh: '治', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9, life: 1.4 });
    K.bless(0.6, { atk: 1.35, def: 1.45, secs: 16, heal: 0.12, mend: 0.5, say: 'sets the ranks in order! Attack & defence up!' });
    K.rings(0.8, 2, { r: 9, w: 0.7 });
    K.line(1.35, 'rock', { r: 2.6, w: 0.8 }); K.volley(1.4, 14, { pattern: 'rain', spanT: 0.5 });
    return 2.6;
  }),
  // He says it three times, each time louder, and the gate he shut falls in on the last.
  zhangzhao: art({ col: 0xd0c0ff, zh: '諫', aim: [40, 9], hits: 4 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    for (let i = 0; i < 3; i++) K.sfx(i * 0.35, 'gong', { rate: 1.2 - i * 0.15, vol: 0.5 });
    K.rings(0, 3, { x: K.tx, z: K.tz, r: 4, dr: 2.4, gap: 0.35, dust: false, w: 0.8 });
    K.chain(1.0, 6, { cc: 0xd0c0ff });
    K.cage(1.15, { R: 7.5, life: 0.9 }); K.fall(1.4, 'hammer', { R: 8, len: 13 });
    return 2.5;
  }),
  // The letter goes out as a flight of paper, and the answer comes back as an edict.
  zhanghong: art({ col: 0xffe8b0, zh: '紘', aim: [42, 9], hits: 4 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.darts(0, 12, { R: 9, gap: 0.05, arc: 7 });
    K.seal(0.7, { x: K.tx, z: K.tz, R: 9, w: 0.9, at: 0.6 });
    K.rain(1.45, 6, 'bolt', { R: 8, gap: 0.07, cc: 0xffe8b0 });
    return 2.5;
  }),
  // They come off the water in the dark, all from different sides.
  jiangqin: art({ col: 0x5ab8d0, zh: '帆', aim: MID, hits: 3, fin: 'waves' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.wave(0, { cc: 0x4aa0b8, width: 14, speed: 28, h: 3 });
    K.spirit(0.35, 'line', { head: 'beast', cc: 0x9ad8e8, radius: 0.9, life: 0.8, w: 0.8 });
    K.hop(0.7, { to: [K.tx, K.tz], R: 7 });
    K.spin(1.35, 2, { r: 7, gap: 0.18 });
    return 2.5;
  }),
  // The axe comes down on the cable, and both chained ships swing apart on the stream.
  dongxi: art({ col: 0xffa04a, zh: '鎖', aim: NEAR, hits: 3, fin: ['sky', 'axe'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.cage(0, { R: 6.5, life: 0.9, cc: 0xb0b8c0 });
    K.hop(0.5, { vy: 15, down: 0.36, R: 8 });
    K.at(0.95, () => { for (const s of [-1, 1]) K.crescents(0, 1, { width: 9, L: 14, w: 0.6, spread: s }); });
    K.wave(1.15, { cc: 0x5aa8c8, width: 18, speed: 24, h: 4, w: 0.8 });
    K.rings(1.6, 1, { r: 9 });
    return 2.6;
  }),
  // First over the side: he is already among them when the boat touches.
  lingcao: art({ col: 0xffc06a, zh: '先', aim: [30, 7], hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1);
    K.hop(0, { to: [K.tx, K.tz], vy: 11, down: 0.3, R: 6.5 });
    K.cuts(0.55, 4, { r: 5, gap: 0.12 });
    K.lance(1.1, { L: 18, width: 1.2 }); K.rings(1.45, 1, { r: 8 });
    return 2.3;
  }),
  // Three hundred go in with him. He turns back at the bridge for each of them.
  lingtong: art({ col: 0xff8a5a, zh: '統', aim: MID, hits: 3, fin: ['dive', 'dragon'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.08);
    K.stampede(0, { lanes: 3, w: 0.8 });
    K.dash(0.3, 14, { dur: 0.36, r: 3.2 });
    K.turn(0.8, K.G.x, K.G.z); K.orbit(0.8, 8, { dur: 0.9, R: 5.2 });
    K.turnFoe(1.6); K.dash(1.65, 0, { dur: 0.32, r: 3.4 }); K.spin(1.98, 1, { r: 8 });
    return 2.65;
  }),
  // A wall stands up along a hundred li of river. By the time they see it is cloth, the arrows are down.
  xusheng: art({ col: 0xb8d0a0, zh: '濡', aim: SHOT, hits: 3, fin: 'nova' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.line(0, 'rock', { r: 2.8, w: 0.8, cc: 0xc8b890, gap: 0.05 });
    for (const s of [-1, 0, 1]) K.banner(0.2, { x: K.G.x + s * K.px * 6, z: K.G.z + s * K.pz * 6, zh: '吳' });
    K.volley(0.7, 26, { pattern: 'rain', spanT: 0.8 });
    K.rain(1.6, 7, 'spear', { R: 8, gap: 0.06 });
    return 2.7;
  }),
  // Snow, bare arms, and short knives.
  dingfeng: art({ col: 0xc8ecff, zh: '雪', aim: NEAR, hits: 4, fin: 'waves' }, (K) => {
    K.camG(0, 2.4, 1);
    K.mist(0, { x: K.G.x, z: K.G.z, R: 9, dur: 1.4, ticks: 2, w: 0.5, cc: 0xe8f6ff, add: true, swirl: 2 });
    K.zig(0.25, 6, { span: 6, gap: 0.11, r: 3 });
    K.cuts(1.05, 5, { r: 4.8, gap: 0.09 });
    K.rain(1.6, 5, 'ice', { x: K.G.x, z: K.G.z, R: 7, gap: 0.05, cc: 0xd8f0ff });
    return 2.5;
  }),
  // A quiet word to one side, a quiet word to the other, and nobody is standing where he was.
  zhugejin: art({ col: 0xa8d8c0, zh: '瑾', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    for (const s of [-1, 1]) K.pillar(0.1, { x: K.G.x + s * K.px * 4, z: K.G.z + s * K.pz * 4, h: 16, r: 1.4 });
    K.bless(0.5, { atk: 1.25, def: 1.5, secs: 17, heal: 0.16, mend: 0.5, say: 'speaks, and both sides listen! Defence up!' });
    K.rings(0.8, 2, { r: 9, w: 0.7 });
    K.crescents(1.35, 3, { spread: 1.0, width: 8 });
    return 2.6;
  }),
  // He charges for the horse, strikes for the armour, and goes back for the sword.
  panzhang: art({ col: 0xe0b040, zh: '璋', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.dash(0, 0, { dur: 0.36, r: 3.4 });
    K.spin(0.45, 2, { r: 6.5, gap: 0.2 });
    K.rain(1.0, 7, 'star', { x: K.G.x, z: K.G.z, R: 7, gap: 0.05, w: 0.7, cc: 0xffd86a });
    K.turnFoe(1.5); K.dash(1.55, 0, { dur: 0.3 }); K.rings(1.9, 1, { r: 8 });
    return 2.7;
  }),
  // One tent in every two is lit. The wind does the others.
  zhuran: art({ col: 0xff7a2a, zh: '焰', aim: SHOT, hits: 3, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.volley(0, 18, { pattern: 'fan', spanT: 0.5 });
    K.line(0.5, 'fire', { r: 3, w: 0.8, cc: 0xff6a20 });
    K.rain(1.0, 7, 'fire', { R: 9, gap: 0.09, cc: 0xff8a3a });
    K.twister(1.3, { steps: 16, cc: 0xff9a4a, grey: [0.9, 0.5, 0.25] });
    return 2.65;
  }),
  // He is surrounded, and it is the ring round him that breaks.
  sunhuan: art({ col: 0xff9a7a, zh: '桓', aim: NEAR, hits: 3 }, (K) => {
    K.camG(0, 2.4, 1);
    K.cage(0, { x: K.G.x, z: K.G.z, R: 7, life: 1.0 });
    K.spin(0.35, 3, { r: 6, gap: 0.2 });
    K.at(1.1, () => K.rings(0, 2, { r: 8, gap: 0.2 }));
    K.turnFoe(1.55); K.lance(1.6, { L: 22, width: 1.1 });
    return 2.4;
  }),
  // One boat slips over in the dark, and what follows it is not his fault.
  sufei: art({ col: 0x8ac8c0, zh: '蘇', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.mist(0, { x: K.G.x, z: K.G.z, R: 6, dur: 0.9, ticks: 1, w: 0.4, cc: 0x9ab8b8 });
    K.wave(0.3, { cc: 0x5a98a8, width: 11, speed: 27, h: 2.8 });
    K.dash(0.8, 0, { dur: 0.36 }); K.cuts(1.25, 3, { r: 5 });
    return 2.2;
  }),

  // The hill comes down behind the man who chased him.
  lugong: art({ col: 0x9ab080, zh: '峴', aim: SHOT, hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.rain(0, 6, 'rock', { R: 8, gap: 0.09, cc: 0xa89878 });
    K.volley(0.55, 24, { pattern: 'ring', spanT: 0.7 });
    K.meteor(1.35, { R: 8, cc: 0xc0a878, r: 1.5 });
    return 2.6;
  }),
  // His office is real. So is the wall of clerks and shields behind it.
  liuyao: art({ col: 0xa8b8e0, zh: '揚', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9, life: 1.3, w: 0.6 });
    K.bless(0.55, { atk: 1.2, def: 1.5, secs: 16, heal: 0.1, mend: 0.45, say: 'raises the seal of Yang! Defence up!' });
    K.rings(0.8, 1, { r: 9, w: 0.7 });
    K.volley(1.1, 20, { pattern: 'fan', spanT: 0.6 }); K.crescents(1.6, 2, { spread: 0.7 });
    return 2.6;
  }),
  // The White Tiger of Wu: a great deal of roaring, and some of it true.
  yanbaihu: art({ col: 0xe8ecf0, zh: '嚴', aim: NEAR, hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.roar(0, 2, { spread: 0.7, w: 0.7 });
    K.spirit(0.4, 'line', { head: 'beast', cc: 0xf0f4f8, radius: 1.1, life: 0.9, w: 0.9, sfx: 'roar' });
    K.hop(0.95, { R: 7.5 }); K.cuts(1.5, 3, { r: 5.4 });
    return 2.5;
  }),
  // A proclamation in the old style: long, exact, and struck home with thunder.
  wanglang: art({ col: 0xd8b8f0, zh: '朗', aim: [40, 9], hits: 4 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.darts(0, 10, { R: 8, gap: 0.06, arc: 6 });
    K.chain(0.75, 7, { cc: 0xd8b8f0 });
    K.fall(1.35, 'spear', { R: 8, len: 14 });
    return 2.5;
  }),
  // He pours out a cup of water. The sky answers for him.
  yuji: art({ col: 0xc8fff0, zh: '符', aim: [44, 10], hits: 4, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.7, 1.18);
    K.disc(0, { kind: 'moon', x: K.tx, z: K.tz, R: 8 });
    K.darts(0.1, 12, { R: 9, gap: 0.05, arc: 8, cc: 0xfff0a0 });
    K.mist(0.6, { R: 9, dur: 1.4, ticks: 2, w: 0.6, cc: 0xd8fff4, add: true, swirl: 3 });
    K.rain(1.0, 7, 'bolt', { R: 9, gap: 0.1, cc: 0xc8fff0 });
    K.spirit(1.3, 'dive', { cc: 0xe8fff8, w: 0.8, R: 8 });
    return 2.65;
  }),

  // He sits down in the middle of the battle, puts his feet up, and tells them a story. It is a very good story.
  jianyong: art({ col: 0xffe08a, zh: '笑', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2.1, 1); K.gather(0);
    K.rings(0.45, 3, { r: 5.5, dr: 1.5, gap: 0.16, w: 0.6 });
    K.bless(0.6, { atk: 1.35, def: 1.25, secs: 16, heal: 0.12, mend: 0.55, say: 'has them all laughing! The men take heart!' });
    K.darts(1.0, 7, { R: 8, gap: 0.08, arc: 5, w: 0.8 });
    K.roar(1.55, 1, { w: 0.6 });
    return 2.5;
  }),
  // A trench, and a wall, and a row of archers on it. The lesson is patience.
  luzhi: art({ col: 0xe8d8a8, zh: '圍', aim: [40, 9], hits: 3, fin: 'seal' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.12);
    K.cage(0, { R: 8.5, life: 2.0 });
    K.rings(0.3, 2, { r: 8.5, gap: 0.2, w: 0.7 });
    K.volley(0.55, 26, { pattern: 'ring', spanT: 0.7 });
    K.rain(1.15, 9, 'spear', { R: 7.5, gap: 0.06 });
    return 2.6;
  }),
  // Always a horse, always a letter, always one more door.
  sunqian: art({ col: 0xb0e0a0, zh: '使', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.darts(0, 8, { R: 8, gap: 0.07, arc: 6, w: 0.8 });
    K.bless(0.5, { atk: 1.3, def: 1.3, secs: 16, heal: 0.14, mend: 0.5, say: 'brings good news! The men take heart!' });
    K.rings(0.75, 1, { r: 9, w: 0.7 });
    K.stampede(1.15, { lanes: 2 });
    return 2.5;
  }),
  // The horse gathers, the stream opens, and he is on the far bank.
  yiji: art({ col: 0xa0e8d0, zh: '盧', aim: [40, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.wave(0, { cc: 0x5ab0a8, width: 13, speed: 27, h: 3.4 });
    K.spirit(0.5, 'arc', { head: 'horse', cc: 0xe8fff8, w: 0.9, R: 7 });
    K.crescents(1.35, 3, { spread: 0.7, width: 8 });
    return 2.5;
  }),
  // The ladder is taken away. Nobody below can hear, and nobody below can climb.
  liuqi: art({ col: 0xa0d0e8, zh: '梯', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.pillar(0, { x: K.G.x, z: K.G.z, h: 22, r: 2.4 });
    K.bless(0.4, { atk: 1.2, def: 1.45, secs: 17, heal: 0.18, mend: 0.55, say: 'finds a way to live! Defence up!' });
    K.rings(0.7, 2, { r: 8.5, w: 0.8 });
    K.volley(1.2, 18, { pattern: 'ring', spanT: 0.6 });
    return 2.5;
  }),
  // Whichever way they look, he has already turned.
  mengda: art({ col: 0xd0a0ff, zh: '變', aim: MID, hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.08);
    K.dash(0, 0, { dur: 0.34 });
    K.turn(0.5, K.G.x, K.G.z); K.crescents(0.55, 2, { spread: 0.6 });
    K.zig(0.9, 4, { span: 6, gap: 0.13 });
    K.turnFoe(1.55); K.lance(1.6, { L: 18 });
    return 2.4;
  }),
  // A son's charge, straight, and a little further than he was told.
  liufeng: art({ col: 0x7ad8b0, zh: '封', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1);
    K.lance(0, { L: 20, width: 1.0 });
    K.dash(0.3, 0, { dur: 0.38, r: 3.3 });
    K.spin(0.8, 2, { r: 6.6, gap: 0.2 });
    K.hop(1.3, { R: 7 });
    return 2.3;
  }),
  // The best of the five Ma brothers: a map drawn in light, and the men who can now see it.
  maliang: art({ col: 0xf0f4ff, zh: '眉', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9, life: 1.4 });
    K.bless(0.55, { atk: 1.35, def: 1.35, secs: 17, heal: 0.14, mend: 0.5, say: 'shows them the ground! Attack & defence up!' });
    K.rings(0.8, 1, { r: 9, w: 0.7 });
    K.rain(1.2, 6, 'star', { R: 8, gap: 0.07, cc: 0xf0f4ff });
    return 2.5;
  }),
  // From the heights, like split bamboo. The stones arrive first.
  masu: art({ col: 0xc8d070, zh: '山', aim: [36, 9], hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.15);
    K.line(0, 'rock', { r: 3, w: 0.8, cc: 0xa8a070 });
    K.meteor(0.6, { R: 8, cc: 0xc8b870, r: 1.4 });
    K.rain(1.2, 7, 'spear', { R: 8.5, gap: 0.06, cc: 0xb8e070 });
    return 2.5;
  }),
  // A thousand men and a drum. He never stops the beat.
  wangping: art({ col: 0xd8c890, zh: '平', aim: NEAR, hits: 4 }, (K) => {
    K.camG(0, 2.5, 1.02);
    for (let i = 0; i < 4; i++) K.sfx(i * 0.32, 'boom', { rate: 1.2, vol: 0.6 });
    K.rings(0, 4, { r: 5, dr: 1.5, gap: 0.32, w: 0.9 });
    K.fall(1.3, 'hammer', { R: 7.5, len: 11 });
    K.crescents(1.8, 3, { spread: 1.0, width: 8 });
    return 2.7;
  }),
  // The blade is his father's, and for one moment so is the arm.
  guanxing: art({ col: 0x5ae08a, zh: '興', aim: MID, hits: 3, fin: ['dive', 'dragon'] }, (K) => {
    K.face(); K.gather(0, 30); K.camG(0, 2.4, 1.05);
    K.crescents(0.15, 1, { width: 14, L: 26, r: 4, h: 7 });
    K.spirit(0.5, 'line', { cc: 0x7af0a8, life: 0.9 }); // (his father's dragon, and he goes in behind it)
    K.dash(0.85, 0, { dur: 0.36, r: 3.4 });
    K.spin(1.3, 2, { r: 7, gap: 0.2 });
    return 2.5;
  }),
  // He has the voice, too.
  zhangbao2: art({ col: 0xff9a4a, zh: '苞', aim: NEAR, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.roar(0, 2, { spread: 0.5, w: 0.8 });
    K.lance(0.5, { L: 20, width: 1.2 });
    K.dash(0.75, 0, { dur: 0.36, r: 3.4 });
    K.cuts(1.2, 4, { r: 5.2, gap: 0.11 });
    return 2.2;
  }),
  // The thorn mace, once on each side, and once on the ground between.
  shamoke: art({ col: 0xc8804a, zh: '棘', aim: NEAR, hits: 3, fin: ['sky', 'mace'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.roar(0, 1, { w: 0.6 });
    K.spin(0.25, 3, { r: 6.8, gap: 0.22 });
    K.fall(0.95, 'mace', { R: 8.6, len: 12, w: 1.15 });
    K.line(1.45, 'rock', { r: 3.2, w: 0.9, cc: 0x9a7048 });
    return 2.4;
  }),

  // The gates of Chengdu open. What comes out is grain.
  liuzhang: art({ col: 0xffe0a0, zh: '益', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    K.rain(0, 6, 'petal', { x: K.G.x, z: K.G.z, R: 7, gap: 0.08, w: 0.6 });
    K.bless(0.5, { atk: 1.15, def: 1.45, secs: 17, heal: 0.2, mend: 0.6, say: 'opens the storehouses! The men are fed!' });
    K.rings(0.75, 1, { r: 9, w: 0.7 });
    K.volley(1.2, 18, { pattern: 'rain', spanT: 0.6 });
    return 2.5;
  }),
  // "The man on the white horse." Every bow on the slope turns at once.
  zhangren: art({ col: 0xffb050, zh: '坡', aim: SHOT, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.15);
    K.volley(0, 20, { pattern: 'ring', spanT: 0.7 });
    K.rain(0.8, 6, 'spear', { R: 8, gap: 0.06 });
    K.spirit(1.1, 'dive', { head: 'bird', cc: 0xff9a4a, w: 0.8, R: 7 });
    K.turnFoe(1.75); K.lance(1.8, { width: 1.6 });
    return 2.7;
  }),
  // Seventy years old, and he will not bow it.
  yanyan: art({ col: 0xf0d890, zh: '頭', aim: MID, hits: 3, fin: ['sky', 'glaive'] }, (K) => {
    K.face(); K.gather(0, 30); K.camG(0, 2.4, 1.05);
    K.fall(0.1, 'glaive', { R: 8, len: 14 });
    K.dash(0.7, 0, { dur: 0.38, r: 3.3 });
    K.spin(1.2, 2, { r: 7, gap: 0.22 });
    K.crescents(1.75, 1, { width: 13, L: 20 });
    return 2.5;
  }),

  // The heavy riders of the capital, and their general laughing at the front of them.
  caozhen: art({ col: 0x6aa8ff, zh: '真', aim: MID, hits: 3, fin: ['sky', 'halberd'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.08);
    K.stampede(0, { lanes: 4, w: 0.9 });
    K.dash(0.45, 0, { dur: 0.38, r: 3.5 });
    K.spin(0.95, 2, { r: 7, gap: 0.22 });
    K.rings(1.5, 1, { r: 9 });
    return 2.4;
  }),
  // Ladders burn, rams are broken, tunnels are met underground. The wall is still there.
  haozhao: art({ col: 0x9ac0e8, zh: '陳', aim: [30, 9], hits: 4, fin: 'nova' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.12);
    K.line(0, 'rock', { r: 3, w: 0.7, cc: 0xa8b0b8 });
    K.volley(0.45, 18, { pattern: 'fan', spanT: 0.5 });
    K.rain(0.95, 5, 'fire', { R: 8, gap: 0.09, cc: 0xff9a4a });
    K.fall(1.5, 'hammer', { R: 8.5, len: 13, cc: 0xb8c8d8 });
    return 2.7;
  }),
  // He sends the men where the blow has not landed yet.
  guohuai: art({ col: 0x8ab8ff, zh: '淮', aim: SHOT, hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.seal(0, { x: K.tx, z: K.tz, R: 8, w: 0.8, at: 0.5 });
    K.volley(0.7, 24, { pattern: 'rain', spanT: 0.7 });
    K.rain(1.1, 5, 'spear', { R: 8, gap: 0.06, w: 0.4 });
    K.cage(1.4, { R: 7, life: 0.8 });
    return 2.5;
  }),

  // The recruits first, then the wall of them.
  wujing: art({ col: 0xe8a060, zh: '丹', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    for (const s of [-1, 1]) K.banner(0.1, { x: K.G.x + s * K.px * 4, z: K.G.z + s * K.pz * 4, zh: '吳' });
    K.bless(0.5, { atk: 1.35, def: 1.35, secs: 16, heal: 0.12, mend: 0.5, say: 'brings up the men of Danyang! Attack & defence up!' });
    K.rings(0.8, 1, { r: 9, w: 0.7 });
    K.stampede(1.2, { lanes: 3, w: 0.8 });
    return 2.5;
  }),
  // Half the family rides behind him, and all of it arrives together.
  sunben: art({ col: 0xff9060, zh: '賁', aim: MID, hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.stampede(0, { lanes: 2, w: 0.8 });
    K.lance(0.4, { L: 21, width: 1.1 });
    K.dash(0.65, 0, { dur: 0.36, r: 3.4 }); K.spin(1.1, 2, { r: 6.8, gap: 0.2 });
    return 2.3;
  }),
  // Out of the dark with a dozen men, and out the other side with none of theirs standing.
  chenwu: art({ col: 0xffd040, zh: '武', aim: NEAR, hits: 3, D: 2.1, fin: ['sky', 'sword'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.02);
    K.mist(0, { x: K.G.x, z: K.G.z, R: 7, dur: 0.8, ticks: 1, w: 0.4, cc: 0x8a6a3a });
    K.zig(0.25, 5, { span: 6.5, gap: 0.12, r: 3.2 });
    K.orbit(0.95, 6, { dur: 0.75, R: 5 });
    K.hop(1.65, { vy: 12, down: 0.32, R: 8.4 });
    return 2.5;
  }),
  // Arrows from the wall, and the stores behind him go up with a roar he did not order.
  zhangying: art({ col: 0xb0c4ff, zh: '渚', aim: SHOT, hits: 3 }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.volley(0, 22, { pattern: 'fan', spanT: 0.6 });
    K.line(0.6, 'rock', { r: 2.6, w: 0.8, cc: 0x9aa4b8 });
    K.rain(1.15, 6, 'fire', { R: 8, gap: 0.08, cc: 0xff9a50 });
    return 2.4;
  }),
  // The drill book of You: shields, then spears, then step.
  zoujing: art({ col: 0x9ab8e8, zh: '靖', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    for (let i = 0; i < 3; i++) K.sfx(i * 0.25, 'boom', { rate: 1.35, vol: 0.5 });
    K.bless(0.45, { atk: 1.2, def: 1.45, secs: 16, heal: 0.1, mend: 0.5, say: 'closes the ranks! Defence up!' });
    K.rings(0.75, 3, { r: 6, dr: 1.4, gap: 0.2, w: 0.7 });
    K.rain(1.35, 6, 'spear', { R: 7.5, gap: 0.05 });
    return 2.4;
  }),
  // Yellow from one edge of the field to the other.
  chengyuanzhi: art({ col: 0xffd030, zh: '黃', aim: MID, hits: 3, fin: 'waves' }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.roar(0, 1, { w: 0.6 });
    K.wave(0.25, { cc: 0xe8b830, width: 17, speed: 25, h: 3.2 });
    K.dash(0.7, 0, { dur: 0.38, r: 3.3 }); K.cuts(1.15, 4, { r: 5.2, gap: 0.12 });
    return 2.2;
  }),
  // He laughs, lowers his spear, and does not look what he is riding at.
  dengmao: art({ col: 0xffc850, zh: '茂', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.2, 1);
    K.dash(0, 10, { dur: 0.36, r: 3.2 });
    K.turnFoe(0.55); K.lance(0.6, { L: 19, width: 1.2 });
    K.crescents(1.05, 2, { spread: 0.5, width: 9 }); K.rings(1.5, 1, { r: 8 });
    return 2.2;
  }),

  // The barrier comes down in front, and the spears come through it.
  kongxiu: art({ col: 0x8ab0ff, zh: '嶺', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1);
    K.cage(0, { R: 6.5, life: 0.8, cc: 0x8a98b0 });
    K.lance(0.55, { L: 20, width: 1.0 });
    K.dash(0.8, 0, { dur: 0.36 }); K.crescents(1.3, 2, { spread: 0.7, width: 8 });
    return 2.2;
  }),
  // One arrow, from behind a gate leaf. Then everybody else's.
  hanfu2: art({ col: 0xb8d0ff, zh: '暗', aim: SHOT, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.4, 1.12);
    K.lance(0.1, { width: 0.7 });
    K.mist(0.35, { R: 7, dur: 0.7, ticks: 1, w: 0.4, cc: 0x6a7a98 });
    K.volley(0.7, 24, { pattern: 'ring', spanT: 0.65 });
    K.rain(1.45, 5, 'spear', { R: 7.5, gap: 0.06 });
    return 2.4;
  }),
  // He runs, he turns, and the trap is where he was.
  mengtan: art({ col: 0x7aa0ff, zh: '誘', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1.02);
    K.dash(0, 9, { dur: 0.3, r: 3 });
    K.turn(0.4, K.G.x, K.G.z); K.crescents(0.45, 1, { width: 12, L: 18 });
    K.line(0.85, 'rock', { r: 2.8, w: 0.8, cc: 0x8a94a8 });
    K.turnFoe(1.3); K.dash(1.35, 0, { dur: 0.32, r: 3.4 }); K.spin(1.7, 1, { r: 7.5 });
    return 2.4;
  }),
  // The hangings of the temple fall, and there are two hundred men behind them.
  bianxi: art({ col: 0xf0c050, zh: '伏', aim: NEAR, hits: 3, fin: ['sky', 'mace'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.03);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 8, w: 0.6, life: 0.9 });
    K.rain(0.45, 6, 'star', { R: 7, gap: 0.07, cc: 0xffd870 }); // (his flying hammer, on its chain)
    K.fall(0.95, 'mace', { R: 7.8, len: 11 });
    K.at(1.45, () => K.rings(0, 2, { r: 8, gap: 0.2 }));
    return 2.3;
  }),
  // At the third watch, every man brings his torch.
  wangzhi: art({ col: 0xff8a3a, zh: '炬', aim: FAR, hits: 3, fin: 'storm' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.volley(0, 16, { pattern: 'ring', spanT: 0.5 });
    K.rain(0.5, 8, 'fire', { R: 9, gap: 0.08, cc: 0xff8a3a });
    K.line(1.2, 'fire', { r: 3, w: 0.8, cc: 0xff6a20 });
    return 2.3;
  }),
  // Nobody crosses. He has the river at his back, and he brings some of it with him.
  qinqi: art({ col: 0xffb850, zh: '渡', aim: MID, hits: 3, fin: ['sky', 'halberd'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.05);
    K.wave(0, { cc: 0xc8a050, width: 15, speed: 26, h: 3.4 });
    K.dash(0.45, 0, { dur: 0.36, r: 3.4 });
    K.spin(0.9, 2, { r: 7, gap: 0.2 }); K.lance(1.4, { L: 18, width: 1.2 });
    return 2.3;
  }),
  // Three passes of an old man's blade: one for each roll of the drum.
  caiyang: art({ col: 0xc8d4ff, zh: '蔡', aim: MID, hits: 3, fin: ['sky', 'glaive'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    for (let i = 0; i < 3; i++) K.sfx(i * 0.45, 'boom', { rate: 1.05, vol: 0.7 });
    K.dash(0, 0, { dur: 0.32, r: 3.3 });
    K.turnFoe(0.45); K.dash(0.5, 0, { dur: 0.32, r: 3.3 });
    K.crescents(0.95, 1, { width: 14, L: 22 }); K.spin(1.35, 2, { r: 7.2, gap: 0.22 });
    return 2.4;
  }),

  // He goes round by the valley of the Yang, and comes in at the back.
  wuyi: art({ col: 0x8ae0a0, zh: '懿', aim: MID, hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.hop(0, { to: [K.tx, K.tz], vy: 9, down: 0.3, R: 6 });
    K.turnFoe(0.6); K.stampede(0.65, { lanes: 3, w: 0.8 });
    K.lance(1.25, { L: 19, width: 1.1 }); K.rings(1.6, 1, { r: 8 });
    return 2.4;
  }),
  // He is very polite until you get close. Then there are the scales.
  liyan: art({ col: 0xa8e070, zh: '鱗', aim: MID, hits: 4, fin: ['sky', 'halberd'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.05);
    K.dash(0, 0, { dur: 0.34, r: 3.2 });
    K.spirit(0.35, 'dive', { cc: 0x9ae070, w: 0.8, R: 7 });
    K.spin(0.75, 2, { r: 7, gap: 0.2 });
    K.crescents(1.2, 3, { spread: 0.9, width: 8, cc: 0xd0f090 });
    return 2.5;
  }),
  // The passes are shut: one, two, three. Then whatever is still outside is dealt with from the walls.
  huangquan: art({ col: 0xc8d890, zh: '閉', aim: FAR, hits: 3, Dg: 0.88, fin: 'seal' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    for (let i = 0; i < 3; i++) K.cage(i * 0.32, { R: 9.5 - i * 1.6, life: 1.5 - i * 0.3, cc: 0xb0a070 });
    K.volley(0.75, 22, { pattern: 'ring', spanT: 0.55 });
    K.rain(1.2, 6, 'rock', { R: 7.5, gap: 0.08 });
    return 2.5;
  }),
  // They lie down, they yawn, and then they get up.
  wuban: art({ col: 0xd8e890, zh: '班', aim: NEAR, hits: 3, Dg: 1.5 }, (K) => {
    K.camG(0, 2.4, 1);
    K.at(0.45, () => K.crescents(0, 2, { spread: 1.1, width: 7, w: 0.6 }));
    K.zig(0.75, 5, { span: 6.5, gap: 0.11, r: 3.5 });
    K.spin(1.4, 2, { r: 7.4, gap: 0.2 });
    return 2.4;
  }),
  // Camp after camp under the trees, and every one of them has a wall.
  fengxi: art({ col: 0x90d080, zh: '營', aim: [0, 7], self: true }, (K) => {
    K.camG(0, 2, 1);
    for (const s of [-1, 0, 1]) K.banner(0.05 + Math.abs(s) * 0.1, { x: K.G.x + s * K.px * 5, z: K.G.z + s * K.pz * 5, zh: '漢' });
    K.bless(0.55, { atk: 1.2, def: 1.45, secs: 17, heal: 0.16, mend: 0.55, say: 'digs the camp in! Defence up!' });
    K.line(1.0, 'rock', { r: 2.8, w: 0.8, cc: 0x8aa070 }); K.volley(1.25, 16, { pattern: 'fan', spanT: 0.5 });
    return 2.5;
  }),
  // Down the gorge with the current, and no thought of the way back up.
  zhangnan: art({ col: 0x70e0a8, zh: '峽', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1.03);
    K.wave(0, { cc: 0x5ab890, width: 11, speed: 30, h: 3 });
    K.dash(0.3, 14, { dur: 0.36, r: 3.2 });
    K.turnFoe(0.85); K.dash(0.9, 0, { dur: 0.34, r: 3.3 }); K.cuts(1.35, 3, { r: 5.4 });
    return 2.2;
  }),
  // One old man, one halberd, one boat. They have to come to him.
  chengji: art({ col: 0xf0f0c8, zh: '畿', aim: NEAR, hits: 3, fin: ['sky', 'halberd'] }, (K) => {
    K.camG(0, 2.5, 1);
    K.gather(0, 34);
    K.orbit(0.35, 7, { dur: 0.9, R: 5 });
    K.spin(1.3, 2, { r: 7, gap: 0.22 });
    K.lance(1.8, { L: 20, width: 1.5 });
    return 2.6;
  }),
  // The tribes know the horn, and they come down out of the trees to it.
  zhangni: art({ col: 0xb0e070, zh: '嶷', aim: MID, hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.03);
    K.sfx(0, 'horn', { vol: 0.6 });
    K.spirit(0.3, 'line', { head: 'beast', cc: 0xc8f090, radius: 0.9, life: 0.8, w: 0.8 });
    K.stampede(0.65, { lanes: 2, w: 0.7 });
    K.dash(1.15, 0, { dur: 0.34, r: 3.3 }); K.spin(1.55, 1, { r: 8 });
    return 2.3;
  }),
  // Everybody else is running. This one square is not.
  xiangchong: art({ col: 0xa8e0c0, zh: '寵', aim: [0, 7], self: true, fin: 'nova' }, (K) => {
    K.camG(0, 2, 1);
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9.5, life: 1.5, w: 0.6 });
    K.bless(0.5, { atk: 1.2, def: 1.55, secs: 17, heal: 0.14, mend: 0.5, say: 'holds the square! Defence up!' });
    K.rings(0.8, 2, { r: 9, w: 0.7 });
    K.crescents(1.3, 3, { spread: 1.0, width: 7, w: 0.7 });
    K.volley(1.5, 16, { pattern: 'ring', spanT: 0.5 });
    return 2.6;
  }),

  // The road down Mount Dingjun, taken at a gallop, by the man it owes.
  xiahouba: art({ col: 0x7a90ff, zh: '霸', aim: MID, hits: 3, fin: ['dive', 'bird'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.06);
    K.line(0, 'rock', { r: 2.8, w: 0.7, cc: 0x8a90b0 });
    K.stampede(0.3, { lanes: 3, w: 0.8 });
    K.dash(0.75, 0, { dur: 0.36, r: 3.5 });
    K.hop(1.2, { R: 7.5 }); K.crescents(1.75, 2, { spread: 0.7 });
    return 2.5;
  }),
  // One for the shield, one for the horse, and one for the man who thought that was all.
  wangshuang: art({ col: 0xc0c8e0, zh: '錘', aim: MID, hits: 3, D: 3.6, fin: ['sky', 'hammer'] }, (K) => {
    K.face(); K.camG(0, 2.6, 1.08);
    for (let i = 0; i < 3; i++) K.fall(i * 0.34, 'hammer', { x: K.tx + (i - 1) * K.px * 3, z: K.tz + (i - 1) * K.pz * 3, R: 7.5, len: 9 + i * 2, w: 0.9, cc: 0xb8c0d8 });
    K.dash(1.1, 0, { dur: 0.34, r: 3.5 });
    K.rings(1.5, 1, { r: 9 });
    return 2.1;
  }),
  // Nobody knew he had them. They are standing in every doorway.
  simashi: art({ col: 0xc0a0ff, zh: '師', aim: [34, 9], hits: 3, D: 2.4, fin: 'waves' }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.mist(0, { R: 8, dur: 1.0, ticks: 1, w: 0.4, cc: 0x4a3a6a });
    K.darts(0.4, 12, { R: 9, gap: 0.04, arc: 5, cc: 0xd0b8ff });
    K.cage(0.95, { R: 7, life: 0.8, cc: 0x9a80d0 });
    K.fall(1.4, 'sword', { R: 9.5, len: 14 });
    return 2.5;
  }),
  // He looks at the prize, and so does everyone else. The bows were already drawn.
  simazhao: art({ col: 0xd0b0ff, zh: '昭', aim: SHOT, hits: 3, fin: ['dive', 'bird'] }, (K) => {
    K.cam(0, [K.tx, K.tz], 2.6, 1.14);
    K.disc(0, { kind: 'moon', x: K.tx, z: K.tz, R: 8 });
    K.volley(0.35, 26, { pattern: 'rain', spanT: 0.75 });
    K.chain(1.2, 6, { cc: 0xd0b0ff });
    K.rain(1.65, 5, 'spear', { R: 8, gap: 0.05, cc: 0xe0c8ff });
    return 2.6;
  }),

  // He comes up behind. This once, nobody shouts.
  fanneng: art({ col: 0xa8c0f0, zh: '樊', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1.03);
    K.hop(0, { to: [K.tx, K.tz], vy: 8, down: 0.28, R: 5.5 });
    K.turnFoe(0.5); K.lance(0.55, { L: 21, width: 1.1 });
    K.dash(0.8, 0, { dur: 0.34, r: 3.3 }); K.crescents(1.3, 2, { spread: 0.6, width: 9 });
    return 2.2;
  }),
  // The lamps of the great temple, all lit at once, and the bell.
  zerong: art({ col: 0xffd880, zh: '佛', aim: [0, 7], self: true, fin: 'nova' }, (K) => {
    K.camG(0, 2.1, 1);
    K.sfx(0, 'boom', { rate: 0.8, vol: 0.7 });
    K.seal(0, { x: K.G.x, z: K.G.z, R: 9, life: 1.3, w: 0.6 });
    K.bless(0.5, { atk: 1.25, def: 1.45, secs: 16, heal: 0.14, mend: 0.55, say: 'lights the temple lamps! Defence up!' });
    K.rings(0.85, 3, { r: 6.5, dr: 1.5, gap: 0.22, w: 0.7 });
    K.rain(1.4, 6, 'star', { R: 8, gap: 0.07, cc: 0xffe0a0 });
    return 2.6;
  }),
  // The part of the tiger that jumps.
  yanyu: art({ col: 0xe8e8d0, zh: '躍', aim: NEAR, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1.03);
    K.hop(0, { vy: 10, down: 0.3, R: 6.5 });
    K.zig(0.5, 4, { span: 6.5, gap: 0.12, r: 3.4 });
    K.spin(1.1, 2, { r: 7.2, gap: 0.2 }); K.cuts(1.6, 3, { r: 5.4 });
    return 2.3;
  }),
  // The horn in the valley, and the whole hillside gets up and runs down.
  zulang: art({ col: 0xc8d060, zh: '越', aim: MID, hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.5, 1.06);
    K.sfx(0, 'horn', { vol: 0.6 });
    K.line(0.1, 'rock', { r: 2.8, w: 0.7, cc: 0x7a7a4a });
    K.stampede(0.5, { lanes: 3, w: 0.8 });
    K.dash(1.0, 0, { dur: 0.36, r: 3.4 }); K.rings(1.45, 2, { r: 7.5, gap: 0.2 });
    return 2.4;
  }),
  // A man who has been driven out once, and does not mean to be again.
  xueli: art({ col: 0x9ab0e0, zh: '守', aim: NEAR, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.02);
    K.line(0, 'rock', { r: 2.8, w: 0.8, cc: 0x8a98b8 });
    K.spin(0.5, 2, { r: 7.2, gap: 0.2 });
    K.lance(1.0, { L: 19, width: 1.1 }); K.rings(1.4, 1, { r: 8 });
    return 2.2;
  }),
  // He opens the gate to his friend, and shuts it on everyone else.
  xuzhao: art({ col: 0xd8d8b0, zh: '友', aim: [0, 7], self: true, Dg: 0.74 }, (K) => {
    K.camG(0, 2, 1);
    for (const s of [-1, 1]) K.banner(0.1, { x: K.G.x + s * K.px * 4, z: K.G.z + s * K.pz * 4, zh: '許' });
    K.bless(0.5, { atk: 1.3, def: 1.35, secs: 16, heal: 0.12, mend: 0.5, say: 'stands by his friend! Attack & defence up!' });
    K.rings(0.8, 2, { r: 8, gap: 0.22, w: 0.8 }); K.volley(1.2, 16, { pattern: 'ring', spanT: 0.5 });
    return 2.4;
  }),
  // The water in front, the wall behind it, and the bows behind that.
  zhouxin: art({ col: 0xd8b0e0, zh: '固', aim: MID, hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.wave(0, { cc: 0x9a90c8, width: 14, speed: 24, h: 3 });
    K.line(0.55, 'rock', { r: 2.8, w: 0.8, cc: 0x9a88a0 });
    K.volley(0.95, 22, { pattern: 'fan', spanT: 0.6 });
    K.crescents(1.5, 2, { spread: 0.7, width: 9 });
    return 2.4;
  }),
  // A rope across the road, another behind it, and then a great many hands.
  mazhong: art({ col: 0xffb080, zh: '絆', aim: MID, hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.2, 1.08);
    K.chain(0.1, { n: 3 }); K.cage(0.6, { r: 5.2 });
    K.darts(1.05, 12, { spread: 0.5 }); K.cuts(1.55, 4, { r: 5.4 });
    return 2.3;
  }),
  // One tower lights, and the next, and the next, and then the arrows.
  wangfu: art({ col: 0xffa040, zh: '烽', aim: FAR, hits: 3, fin: 'nova' }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.5, 1.1);
    for (let i = 0; i < 3; i++) K.pillar(0.15 + i * 0.28, { x: K.G.x + K.fx * (6 + i * 5) + K.px * (i % 2 ? 4 : -4), z: K.G.z + K.fz * (6 + i * 5) + K.pz * (i % 2 ? 4 : -4), r: 2.6, h: 11 });
    K.volley(1.05, 24, { pattern: 'fan', spanT: 0.6 });
    K.rain(1.55, 5, 'fire', { R: 7, gap: 0.08 });
    return 2.5;
  }),
  // Every cart in the column, one behind another, and nobody stops for anything.
  zhaolei: art({ col: 0x9fe0a0, zh: '糧', aim: MID, hits: 3 }, (K) => {
    K.face(); K.camG(0, 2.3, 1.04);
    K.stampede(0.1, { lanes: 2, w: 1.0 });
    K.line(0.6, 'rock', { r: 2.8, w: 0.8, cc: 0x6a8a5a });
    K.lance(1.0, { L: 20, width: 1.1 }); K.rings(1.45, 2, { r: 7.5, gap: 0.2 });
    return 2.3;
  }),
  // The gorge behind him and the river in front: he lets the river out.
  fanyou: art({ col: 0x90d8c0, zh: '峽', aim: MID, hits: 3 }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.4, 1.1);
    K.fall(0.1, 'rock', { n: 3 }); K.wave(0.5, { cc: 0x6ac0a8, width: 14, speed: 24, h: 3 });
    K.bless(1.1, { atk: 1.15, def: 1.3, secs: 12, heal: 0.08, mend: 0.35, say: 'holds the mouth of the gorge! Defence up!' });
    K.rings(1.4, 1, { r: 8 });
    return 2.4;
  }),
  // One path, one axe.
  zhanyan: art({ col: 0xb8e070, zh: '險', aim: NEAR, hits: 3, fin: ['sky', 'axe'] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.03);
    K.hop(0, { to: [K.tx, K.tz], vy: 9, down: 0.3, R: 6 });
    K.line(0.45, 'rock', { r: 3, w: 0.8, cc: 0x7a8a50 });
    K.spin(0.85, 2, { r: 7.4, gap: 0.2 }); K.crescents(1.4, 2, { spread: 0.5, width: 9 });
    return 2.3;
  }),
  // The brothers from Hebei: he goes left. He goes a very long way left, and comes back with everybody's horses.
  lvkuang: art({ col: 0x7ab0ff, zh: '曠', aim: MID, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.camG(0, 2.4, 1.04);
    K.dash(0, 8, { dur: 0.32, r: 3.2 });
    K.turnFoe(0.45); K.stampede(0.5, { lanes: 3, w: 0.8 });
    K.lance(1.1, { L: 20, width: 1.2 }); K.dash(1.35, 0, { dur: 0.32, r: 3.4 }); K.rings(1.75, 1, { r: 8 });
    return 2.4;
  }),
  // ...and he goes right, with a shield, and shuts the door that his brother has driven everybody through.
  lvxiang: art({ col: 0xa8c8ff, zh: '翔', aim: NEAR, hits: 3, fin: 'seal' }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.3, 1.06);
    K.cage(0, { R: 6.4, life: 0.9, cc: 0x7a90c0 });
    K.crescents(0.5, 2, { spread: 0.9, width: 9 });
    K.dash(0.95, 0, { dur: 0.32, r: 3.3 }); K.spin(1.35, 2, { r: 7.4, gap: 0.2 });
    return 2.3;
  }),
  // Shields up, heels down. He can see perfectly well.
  caobao: art({ col: 0xb8d088, zh: '豹', aim: NEAR, hits: 3, fin: ['dive', 'beast'] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.03);
    K.line(0, 'rock', { r: 3, w: 0.8, cc: 0x7a8a5a });
    K.hop(0.45, { vy: 10, down: 0.3, R: 7 });
    K.rings(0.95, 2, { r: 7.5, gap: 0.22, w: 0.8 });
    K.spin(1.4, 2, { r: 7.2, gap: 0.2 });
    return 2.3;
  }),
  // The bar comes down across the gate, and then everything on the wall that will shoot.
  chezhou: art({ col: 0x9ab8ff, zh: '閉', aim: SHOT, hits: 3, fin: ['sky', 'pillar'] }, (K) => {
    K.face(); K.cam(0, [K.tx, K.tz], 2.5, 1.12);
    K.cage(0.05, { R: 6.8, life: 0.8, cc: 0x7a90c0 });
    K.volley(0.5, 24, { pattern: 'rain', spanT: 0.7 });
    K.darts(1.2, 10, { R: 8, gap: 0.05 });
    K.volley(1.55, 16, { pattern: 'fan', spanT: 0.5 });
    return 2.6;
  }),
  // The Chancellor's own banner. There is nobody underneath it, but nobody has looked.
  liudai: art({ col: 0x8fb0ff, zh: '丞', aim: [0, 7], self: true, fin: 'nova' }, (K) => {
    K.camG(0, 2.1, 1);
    K.banner(0.05, { x: K.G.x, z: K.G.z, zh: '丞相' });
    K.bless(0.5, { atk: 1.25, def: 1.35, secs: 15, heal: 0.1, mend: 0.45, say: 'shows them the Chancellor\'s banner! Attack & defence up!' });
    K.rings(0.85, 2, { r: 8, gap: 0.24, w: 0.8 });
    K.stampede(1.25, { lanes: 2, w: 0.7 });
    return 2.5;
  }),
  // They drew straws for it. He goes in fast, to have it over with.
  wangzhong: art({ col: 0xc8c090, zh: '鬮', aim: MID, hits: 3, fin: ['sky', 'spear'] }, (K) => {
    K.face(); K.camG(0, 2.3, 1.04);
    K.rain(0, 5, 'spear', { R: 7, gap: 0.08, cc: 0xd8d0a0 });
    K.dash(0.55, 0, { dur: 0.34, r: 3.4 });
    K.lance(1.05, { L: 20, width: 1.1 }); K.cuts(1.5, 4, { r: 5 });
    return 2.3;
  }),
});

// A chapter may add an officer this file has not met. He still gets a move nobody else has: two beats and a
// colour drawn from his id, fitted to the kind of his special.
const hash = (s) => [...s].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5381);
const POOL = {
  near: [(K, t) => K.spin(t, 3, { r: 6.4, gap: 0.2 }), (K, t) => K.rings(t, 2, { r: 8, gap: 0.3 }), (K, t) => K.cuts(t, 4, { r: 4.6 }), (K, t) => K.hop(t, { vy: 11, down: 0.32, R: 7 }), (K, t) => K.orbit(t, 5, { dur: 0.8 }), (K, t) => K.roar(t, 1)],
  mid: [(K, t) => K.dash(t, 0, { dur: 0.4 }), (K, t) => K.crescents(t, 2, { spread: 0.6, width: 8 }), (K, t) => K.lance(t, { L: 18 }), (K, t) => K.stampede(t, { lanes: 2 }), (K, t) => K.line(t, 'rock', { cc: 0x7a6a4a }), (K, t) => K.hop(t, { to: [K.tx, K.tz], R: 7 })],
  far: [(K, t) => K.rain(t, 6, 'bolt'), (K, t) => K.rain(t, 6, 'fire'), (K, t) => K.rain(t, 6, 'ice'), (K, t) => K.volley(t, 22), (K, t) => K.cage(t), (K, t) => K.darts(t, 7), (K, t) => K.twister(t, { steps: 20 }), (K, t) => K.meteor(t)],
};
const KIND_POOL = { sweep: 'near', quake: 'near', rally: 'near', pierce: 'mid', dragon: 'mid', stampede: 'mid', fire: 'far', lightning: 'far', arrows: 'far', tornado: 'far' };
const made = new Map();
export function fallbackArt(gen) {
  if (made.has(gen.id)) return made.get(gen.id);
  const h = hash(gen.id), kind = gen.special?.kind || 'sweep', pool = POOL[KIND_POOL[kind] || 'near'];
  const i = h % pool.length, j = (i + 1 + ((h >>> 8) % (pool.length - 1))) % pool.length;
  const col = new THREE.Color().setHSL(((h >>> 4) % 360) / 360, 0.7, 0.66).getHex();
  const self = kind === 'rally';
  const x = art({ col, zh: (gen.special?.zh || gen.zh || '武')[0], aim: self ? [0, 7] : pool === POOL.near ? NEAR : pool === POOL.mid ? MID : FAR, self, hits: 3 }, (K) => {
    K.face(); K.cam(0, pool === POOL.far ? [K.tx, K.tz] : () => [K.G.x, K.G.z], 2.2, 1.05);
    if (self) K.bless(0);
    pool[i](K, self ? 0.3 : 0);
    pool[j](K, self ? 1.0 : 0.7);
    return 2.2;
  });
  made.set(gen.id, x);
  return x;
}

// ---------- registration ----------
// The five moves in supers.js stay as they are; awakened, each gains the beat named here.
const FIRST_FIN = { guanyu: ['dive', 'dragon'], lubu: ['sky', 'halberd'], zhangfei: 'nova', zhaoyun: ['dive', 'dragon'], caocao: 'storm' };
const FIRST_ZH = { guanyu: '義', lubu: '鬼', zhangfei: '燕', zhaoyun: '龍', caocao: '魏' };
const FIRST_COL = { guanyu: 0x3dff7a, lubu: 0xff2238, zhangfei: 0xff7a24, zhaoyun: 0x9fd8ff, caocao: 0x9a7aff };
for (const [id, f] of Object.entries(FIRST_FIN)) {
  const sup = SUPERS[id], run0 = sup.run;
  sup.zh1 = FIRST_ZH[id];
  sup.color = FIRST_COL[id];
  sup.run = (c) => {
    let T = run0.call(sup, c) || 2.2;
    if (c.awake) { const KF = kit(c, { col: FIRST_COL[id], zh: FIRST_ZH[id], hits: 1, D: FIN_D, Dg: FIN_DG }); T = (Array.isArray(f) ? FIN[f[0]](KF, T, f[1]) : FIN[f](KF, T)) || T; }
    return T;
  };
}
for (const [id, x] of Object.entries(ARTS)) if (!SUPERS[id]) SUPERS[id] = x;

// The move an officer casts: his own, or one made for him (which is then his from there on).
// ART_CFG.fallback false leaves an officer without an entry on the kind-based moves in battle.js (the audit uses it).
export const ART_CFG = { fallback: true };
export function artOf(gen) {
  if (SUPERS[gen.id]) return SUPERS[gen.id];
  if (!ART_CFG.fallback) return null;
  return (SUPERS[gen.id] = fallbackArt(gen));
}
// What the move is called. An entry without a name of its own takes the officer's special (which a chapter may
// rename). The awakened form is the true one: 真.
export function artName(gen, awake = false) {
  const s = SUPERS[gen.id], sp = gen.special || {};
  const name = s?.name || sp.name || 'Musou', zh = s?.zh || sp.zh || '無雙';
  return awake ? { name: `True ${name}`, zh: `真・${zh}` } : { name, zh };
}
