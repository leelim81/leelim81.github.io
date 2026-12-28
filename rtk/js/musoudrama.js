// The opening of a Musou 無雙. From the press to the release the battle all but stops, and the moment belongs to
// the officer: the world drains to ink and keeps only his colour, speed lines and a rush of the picture pull in
// toward him, motes stream in from all round, a pillar of light climbs from a seal turning under his feet, and the
// camera drops low and swings round him (battle.js updateCamera). A beat in, his banner and the move's name are
// cut in across the lower part of the screen. At the release the banner is slashed away, the screen goes white,
// a shockwave runs out from him across the picture with the colours split apart, and the move itself begins.
// When it is over, the number of men who fell during it is stamped on the screen.
//
// Everything here runs on the real clock (the battle's clock is slowed to an eighth): battle.js calls update()
// from its own update, so a pause stops it as it stops the battle. The screen effects live in the colour grade
// (js/engine.js GradeShader: uInk, uLines, uRush, uShock, uChroma). clearDrama() puts every one of them back to
// 0; the battle calls it whenever a Musou ends, is cut short, or the battle is torn down.
//
// All of that is for the first time an officer calls on it in a battle, and for a blow that can end the battle
// (battle.js musouBig, and the player's own choice in Settings). After that it is the quick opening: under half as long,
// the ink and the lines faint, his name flicked past in a small banner, and the camera left where it is.
//
// Comfort: with reduced motion there is no rush, no speed lines, no shockwave and no colour split (the ink and the
// banner stay, still). The camera shake setting scales the moving parts ('less' about half, 'off' none).
import * as THREE from 'three';
import { Engine, REDUCED_MOTION, shakeMode } from './engine.js';
import { Audio } from './audio.js';

/** Real seconds from the press to the release. */
export const MUSOU_OPEN = 1.35;
/** The same for the quick opening. */
export const QUICK_OPEN = 0.55;
/** When the banner arrives (real seconds after the press). */
export const BAND_IN = 0.42;

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MOTION_K = { full: 1, less: 0.45, off: 0 };
const v3 = new THREE.Vector3();

/** Every Musou screen effect back to rest. */
export function clearDrama() {
  const u = Engine.grade?.uniforms;
  if (!u?.uInk) return;
  u.uInk.value = u.uRush.value = u.uLines.value = u.uShock.value = u.uShockA.value = u.uChroma.value = 0;
  if (u.uCut) u.uCut.value = 0;
}

/** How high an officer's chest stands (his mount lifts him). */
export const chestY = (G) => (G.y || 0) + (G.gm?.beast ? 4.26 : G.gm?.mounted ? 2.6 : 1.5);

// ---- the pieces in the world (all on the real clock) ----
let pillarTex = null;
function getPillarTex() {
  if (pillarTex || typeof document === 'undefined') return pillarTex;
  const c = document.createElement('canvas');
  c.width = 8; c.height = 128;
  const g = c.getContext?.('2d');
  if (!g) return null;
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(255,255,255,.35)');
  grad.addColorStop(0.08, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(255,255,255,.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 128);
  pillarTex = new THREE.CanvasTexture(c);
  return pillarTex;
}

// A column of light that climbs from him while the power gathers and blows outward at the release.
function pillar(fx, G, col, life) {
  const tex = getPillarTex();
  const grp = new THREE.Group();
  const mk = (r, k) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, 1, 20, 1, true), new THREE.MeshBasicMaterial({
      map: tex, color: col.clone().multiplyScalar(k), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    }));
    m.position.y = 0.5;
    m.renderOrder = 12;
    grp.add(m);
    return m;
  };
  const outer = mk(0.85, 1.4), core = mk(0.2, 3.2);
  grp.position.set(G.x, 0, G.z);
  return fx.spawn(grp, life, (k, o, dt, t) => {
    o.position.set(G.x, 0, G.z);
    const grow = 1 - Math.pow(1 - Math.min(1, t / 0.5), 3);
    const h = 2 + 26 * grow;
    o.scale.set(1 + 0.08 * Math.sin(t * 40), h, 1 + 0.08 * Math.sin(t * 40));
    outer.rotation.y += dt * 2.5; core.rotation.y -= dt * 4;
    const fade = k > 0.85 ? (1 - k) / 0.15 : 1;
    outer.material.opacity = Math.min(1, t * 6) * 0.2 * fade;
    core.material.opacity = Math.min(1, t * 6) * (0.75 + 0.25 * Math.sin(t * 55)) * fade;
  }, true);
}

// A seal turning under his feet: rings, ticks and the character of his move, drawn once per character.
const SEAL_TEX = new Map();
function sealTex(zh) {
  if (SEAL_TEX.has(zh)) return SEAL_TEX.get(zh);
  let tex = null;
  if (typeof document !== 'undefined') {
    const S = 256, C = S / 2, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext?.('2d');
    if (g) {
      g.strokeStyle = g.fillStyle = '#fff';
      g.lineWidth = 6; g.beginPath(); g.arc(C, C, C * 0.95, 0, TAU); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.arc(C, C, C * 0.86, 0, TAU); g.stroke();
      g.beginPath(); g.arc(C, C, C * 0.62, 0, TAU); g.stroke();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU, r0 = i % 3 ? 0.88 : 0.66;
        g.lineWidth = i % 3 ? 2 : 4;
        g.beginPath(); g.moveTo(C + Math.cos(a) * C * r0, C + Math.sin(a) * C * r0); g.lineTo(C + Math.cos(a) * C * 0.93, C + Math.sin(a) * C * 0.93); g.stroke();
      }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${Math.round(S * 0.44)}px "Ma Shan Zheng", "Brush More", "Brush Hant More", "Noto Serif TC", serif`;
      g.fillText(zh, C, C + S * 0.02);
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
    }
  }
  SEAL_TEX.set(zh, tex);
  return tex;
}
function seal(fx, G, zh, col, life) {
  const tex = sealTex(zh);
  if (!tex) return null;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, color: col.clone().multiplyScalar(2.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 11;
  return fx.spawn(m, life, (k, o, dt, t) => {
    o.position.set(G.x, 0.16, G.z);
    const R = 2.5 + 5 * (1 - Math.pow(1 - Math.min(1, t / 0.35), 3));
    o.scale.set(R, R, 1);
    o.rotation.z += dt * (1.2 + 3 * k);
    o.material.opacity = Math.min(1, t * 5) * (k > 0.85 ? (1 - k) / 0.15 : 1);
  }, true);
}

// Motes drawn in from a wide ring and swept up into him.
function gather(fx, G, col, dt, rate) {
  const n = Math.floor(dt * rate + Math.random());
  const y0 = chestY(G);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, r = 7 + Math.random() * 6, life = 0.32 + Math.random() * 0.14;
    const x = G.x + Math.cos(a) * r, z = G.z + Math.sin(a) * r, y = 0.3 + Math.random() * 3.5;
    fx.addR.emit({ x, y, z, vx: (G.x - x) / life, vy: (y0 - y) / life, vz: (G.z - z) / life, life, size: 0.55, size1: 0.12, r: col.r * 3.2, g: col.g * 3.2, b: col.b * 3.2, fadeIn: 0.08 });
  }
}

// ---- the opening ----
/**
 * Start the opening of army a's Musou. hue: the move's colour. quick: the short one. Returns the record the battle keeps as bs.drama:
 * update(rawDt) every frame, release() after `open` seconds, stop() whenever it has to end.
 */
export function musouDrama(bs, a, hue, zh, quick = false) {
  const G = a.G, col = new THREE.Color(hue);
  const still = REDUCED_MOTION(), open = quick ? QUICK_OPEN : MUSOU_OPEN, q = quick ? 0.4 : 1;
  const k = still ? 0 : (MOTION_K[shakeMode()] ?? 1) * q, dark = (still ? 0.6 : 0.84) * (quick ? 0.5 : 1);
  const u = Engine.grade?.uniforms;
  const D = { t: 0, rt: 0, live: true, released: false, a, open, quick };
  // the ink keeps only light, tinted toward his colour (a pale colour stays readable, a dark one is lifted)
  if (u?.uInkTint) u.uInkTint.value.copy(col).lerp(new THREE.Color(1, 0.95, 0.85), 0.35);
  const items = [];
  if (!still) {
    items.push(pillar(bs.fx, G, col, open + 0.25));
    items.push(seal(bs.fx, G, zh || '無', col, open + 0.1));
  }
  // where he is on the screen (kept inside it: an enemy off the edge pulls the effects to that edge)
  const center = () => {
    if (!bs.camera) return [0.5, 0.5];
    v3.set(G.x, chestY(G), G.z).project(bs.camera);
    const behind = v3.z > 1;
    return [clamp((behind ? -v3.x : v3.x) * 0.5 + 0.5, 0.06, 0.94), clamp(v3.y * 0.5 + 0.5, 0.08, 0.92)];
  };
  Audio.sfx('musou', { part: 'rise', len: open, vol: quick ? 0.7 : 1, pan: a.side ? 0.22 : -0.22 });
  Engine.flash(col.getHex(), 0.3 * (still ? 0.5 : q), 0.0008);

  D.update = (rawDt) => {
    if (!D.live || !u?.uInk) return;
    D.t += rawDt;
    const [cx, cy] = center();
    u.uCenter.value.set(cx, cy);
    if (!D.released) {
      const t = D.t, up = Math.min(1, t / 0.14);
      u.uInk.value = dark * up;
      u.uLines.value = k * up * (t < open - 0.08 ? 1 : 0);
      u.uRush.value = k * (0.95 * Math.exp(-t * 5.5) + 0.1) * up;
      u.uChroma.value = k * 0.004 * up;
      if (!still && t < open - 0.1) gather(bs.fx, G, col, rawDt, t < BAND_IN ? 260 : 120);
    } else {
      const r = (D.rt += rawDt);
      u.uInk.value = Math.max(0, dark * (1 - r / 0.24));
      u.uLines.value = 0;
      u.uRush.value = k * Math.max(0, 0.35 * (1 - r / 0.25));
      u.uShock.value = 0.05 + r * 2.6;
      u.uShockA.value = k * 0.05 * Math.max(0, 1 - r / 0.55);
      u.uChroma.value = k * 0.016 * Math.max(0, 1 - r / 0.45);
      if (r > 0.6) D.stop();
    }
  };

  // The release: the world comes back in a white flash, a shockwave runs out across the picture, the ground round
  // him is thrown up (only a look: the move itself does the harm), and the hit sounds.
  D.release = () => {
    if (!D.live || D.released) return;
    D.released = true;
    D.rt = 0;
    Engine.flash(0xffffff, still ? 0.3 : quick ? 0.16 : 0.5, 0.0000004);
    Engine.addShake(quick ? 0.6 : 1.1);
    Engine.punch(quick ? 0.03 : 0.09);
    Engine.haptic([25, 30, 70]);
    Audio.sfx('musou', { part: 'hit', vol: quick ? 0.75 : 1, pan: a.side ? 0.22 : -0.22 });
    Audio.sfx('boom', { vol: 0.75, pan: a.side ? 0.22 : -0.22 });
    const fx = bs.fx;
    fx.ring(G.x, G.z, 1, 16, col.getHex(), 0.7, 0.2, 2.6);
    fx.ring(G.x, G.z, 0.5, 9, 0xffffff, 0.45, 0.25, 2.2);
    if (!still) {
      fx.sparks(G.x, chestY(G), G.z, 60, [col.r * 1.6 + 0.4, col.g * 1.6 + 0.4, col.b * 1.6 + 0.4], 18);
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * TAU;
        fx.smoke.emit({ x: G.x + Math.cos(ang) * 1.5, y: 0.4, z: G.z + Math.sin(ang) * 1.5, vx: Math.cos(ang) * 14, vy: 0.6, vz: Math.sin(ang) * 14, drag: 3.2, life: 1.3, size: 2, size1: 5.5, r: 0.62, g: 0.56, b: 0.46, a: 0.4, lit: true });
      }
    }
    bs.field?.churn?.(G.x, G.z, 3.5);
  };

  D.stop = () => {
    if (!D.live) return;
    D.live = false;
    for (const it of items) if (it) { const rec = bs.fx.items.find((x) => x.obj === it); if (rec) { bs.fx.removeEffect(rec); bs.fx.items.splice(bs.fx.items.indexOf(rec), 1); } }
    clearDrama();
    if (bs.drama === D) bs.drama = null;
  };
  return D;
}
