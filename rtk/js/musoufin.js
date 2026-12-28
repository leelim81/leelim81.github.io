// The last blow of a Musou 無雙, and the picture it is filmed in.
//
// Two things here belong to every officer's special, whatever his own art does (js/arts.js, js/supers.js):
//
//  - moveCam(): the camera while the move runs. It stands low behind the caster's shoulder and looks along the aim,
//    so he is large in front and what he sends lands beyond him under open sky. On an upright phone it stands almost
//    straight behind him, where the picture is deep and not wide.
//  - musouFinish(): the finishing blow. When the art has run, he strikes once more. The hit freezes the battle for a
//    tenth of a second as two frames of black ink on paper (an impact frame), the camera cuts to a close-up looking up
//    at him, the character of his move is brushed across the sky behind him, and the fight comes back out of slow motion.
//
// The finish does no harm to anybody (the art has done its own) and lasts FIN_T real seconds, about a seventh of a
// second of the battle's own time. With reduced motion there is neither: the art ends as it always did.
// The close-up is for the first Musou he calls on in a battle and for one that can end it; after that he gets the brushed
// character and the blow, and the camera stays on the field (battle.js musouBig). The enemy's officer gets the brushed character and the blow but not the camera or the slow motion: the player keeps
// the field in view. In Versus both players get all of it.
import * as THREE from 'three';
import { Engine, REDUCED_MOTION, shakeMode } from './engine.js';
import { Audio } from './audio.js';
import { chestY } from './musoudrama.js';
import { crescentWave, shockDome } from './supers.js';
import { flourish, piercingWind } from './brushfx.js';

/** Real seconds the finishing blow holds the battle, its frozen part, and how slow the rest of it runs. */
export const FIN_T = 0.78, FIN_FREEZE = 0.12, FIN_SLOW = 0.16;
/** Seconds of the battle before the last blow at which he begins the swing. */
export const FIN_LEAD = 0.34;
/** Seconds with nothing left to come and nothing landing before the last blow (a thing falling from the sky takes up to half a second). */
export const QUIET = 0.55;

const TAU = Math.PI * 2;
const v3 = new THREE.Vector3();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MOTION_K = { full: 1, less: 0.5, off: 0 };

// ---- the brushed character ----
// Red holds the strokes with a dry, broken edge; green holds the same, blurred, for the glow round them.
const BRUSH = new Map();
function brushTex(zh) {
  if (BRUSH.has(zh)) return BRUSH.get(zh);
  let tex = null;
  if (typeof document !== 'undefined') {
    const S = 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const c = mk(), g = c.getContext?.('2d');
    if (g?.getImageData) {
      const draw = (q) => {
        q.textAlign = 'center'; q.textBaseline = 'middle';
        q.font = `${Math.round(S * 0.74)}px "Ma Shan Zheng", "Brush More", "Brush Hant More", "Noto Serif TC", serif`;
        q.fillText(zh, S / 2, S * 0.52);
      };
      g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#0f0'; g.filter = 'blur(16px)'; draw(g); draw(g); g.filter = 'none';
      const s = mk(), sg = s.getContext('2d');
      sg.fillStyle = '#f00'; draw(sg);
      // dry brush: scratches along the stroke's fall, and spots flicked off the bristles
      sg.globalCompositeOperation = 'destination-out';
      let seed = zh.codePointAt(0);
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 90; i++) { sg.globalAlpha = 0.25 + rnd() * 0.5; const x = rnd() * S, y = rnd() * S, L = 20 + rnd() * 80; sg.lineWidth = 0.6 + rnd() * 2; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x + L * 0.8, y + L * 0.45); sg.stroke(); }
      sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; sg.fillStyle = '#f00';
      for (let i = 0; i < 34; i++) { const a = rnd() * TAU, r = S * (0.3 + rnd() * 0.19), q = 1 + rnd() * rnd() * 9; sg.beginPath(); sg.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, q, 0, TAU); sg.fill(); }
      g.globalCompositeOperation = 'lighter';
      g.drawImage(s, 0, 0);
      tex = new THREE.CanvasTexture(c);
    }
  }
  BRUSH.set(zh, tex);
  return tex;
}

function skyBrush(bs, G, zh, col, { size = 9, life = 1.25, side = 1, up = 5.2, real = true, dark = 0 } = {}) {
  const tex = brushTex(zh);
  if (!tex || !bs.camera) return null;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, tint: { value: col.clone() }, p: { value: 0 }, fade: { value: 1 }, dark: { value: dark } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float p, fade, dark; varying vec2 q;
      float n(vec2 v){ return fract(sin(dot(floor(v), vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        vec2 t = texture2D(map, q).rg;
        // laid down from the upper left to the lower right, with a ragged leading edge
        float path = q.x * 0.55 + (1.0 - q.y) * 0.75 + (n(q * vec2(90.0, 26.0)) - 0.5) * 0.12;
        float on = smoothstep(path - 0.05, path + 0.03, p * 1.5);
        float ink = smoothstep(0.35, 0.6, t.r) * on, halo = t.g * on;
        // in the close-up it burns: a bright stroke on a splash of black ink. In daylight (dark < 1) it is wet black ink
        // with a bright lip
        vec2 c0 = q - 0.5;
        float a0 = dot(c0, c0) > 0.0 ? atan(c0.y, c0.x) : 0.0, rag = 0.40 + 0.05 * sin(a0 * 3.0 + 1.0) + 0.035 * sin(a0 * 7.0) + 0.03 * n(vec2(a0 * 9.0, 2.0)) + 0.02 * n(q * 60.0);
        float blot = (1.0 - smoothstep(rag - 0.05, rag + 0.02, length(c0))) * smoothstep(0.0, 0.25, p);
        vec3 paper = mix(tint, vec3(1.0), 0.6);
        paper *= 0.88 / max(0.88, dot(paper, vec3(0.299, 0.587, 0.114)) * 1.06); // (no brighter than the bloom lets pass: the strokes stay sharp)
        vec3 hot = mix(vec3(0.012, 0.012, 0.018), paper, ink);
        vec3 wet = mix(tint * (1.1 + 1.3 * halo), vec3(0.015, 0.016, 0.022), ink);
        wet += tint * 2.2 * smoothstep(0.12, 0.34, t.r) * (1.0 - smoothstep(0.34, 0.6, t.r)) * on;
        gl_FragColor = vec4(mix(wet, hot, dark), mix(max(ink * 0.97, halo * 0.8), max(ink, blot * 0.93), dark) * fade);
        if (gl_FragColor.a < 0.01) discard;
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.renderOrder = 8;
  m.frustumCulled = false;
  const d = new THREE.Vector3(), r = new THREE.Vector3(), h = new THREE.Vector3();
  return bs.fx.spawn(m, life, (k, o, dt, t) => {
    const cam = bs.camera, wide = (cam.aspect || 1.6) > 1;
    let sz = size;
    if (dark) {
      // in the close-up it hangs behind him, on the side of the picture he leaves free, as tall as the bars allow
      const D = Math.hypot(G.x - cam.position.x, G.z - cam.position.z) + 5, th = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      cam.getWorldDirection(d);
      r.crossVectors(d, cam.up).normalize();
      h.crossVectors(r, d);
      sz = Math.min(2 * th * D * 0.7, 2 * th * D * cam.aspect * 0.86);
      o.position.copy(cam.position).addScaledVector(d, D).addScaledVector(r, wide ? side * th * D * cam.aspect * 0.3 : 0).addScaledVector(h, th * D * (wide ? 0.06 : 0.3));
    } else {
      d.set(G.x - cam.position.x, 0, G.z - cam.position.z).normalize();
      o.position.set(G.x + d.x * 5, up, G.z + d.z * 5);
    }
    o.quaternion.copy(cam.quaternion);
    const slam = 1 + 0.5 * Math.pow(Math.max(0, 1 - t / 0.16), 2);
    o.scale.setScalar(sz * slam * (1 + 0.05 * k));
    mat.uniforms.p.value = Math.min(1, t / 0.2);
    mat.uniforms.fade.value = Math.min(1, t * 16) * (k > 0.68 ? (1 - k) / 0.32 : 1);
  }, real);
}

// What the last blow looks like, by what he fights with: a bow sends one shaft of wind, a fan or staff calls a column
// of light (not in the close-up, where it would stand between him and the lens), and a blade throws a great crescent. All of it is light: none of it strikes anybody.
function lastBlow(bs, a, col, hex, bow, caster, full) {
  const G = a.G, fx = bs.fx, yaw = G.yaw || 0, ux = Math.sin(yaw), uz = Math.cos(yaw), y = chestY(G);
  // (the close-up is taken from seven metres off: what bursts from him there must not reach the lens)
  shockDome(bs, G.x, G.z, full ? 4.6 : 9, col, 0.6);
  fx.ring(G.x, G.z, 1, 15, hex, 0.8, 0.2, 3);
  fx.ring(G.x, G.z, 0.5, 8, 0xffffff, 0.5, 0.25, 2.4);
  if (bow && !full) piercingWind(fx, G.x + ux, G.z + uz, G.x + ux * 26, G.z + uz * 26, y, hex, 1.7, 0.6);
  else if (bow) { fx.pillar(G.x, G.z, 20, 0.7, col, 0.6); fx.ring(G.x, G.z, 12, 1, hex, 0.5, 0.2, 2.2); }
  else if (caster) { if (!full) fx.pillar(G.x, G.z, 22, 1.8, col, 0.8); fx.ring(G.x, G.z, 14, 1, hex, 0.55, 0.2, 2.4); }
  else {
    fx.slash(G.x, y * 0.85, G.z, yaw, full ? 4.4 : 7.5, col.clone().multiplyScalar(2.6), Math.PI * 1.5, 0.5, 0.25);
    // (in the close-up the camera stands before him: a wave sent off his blade would come at the lens, and look as if it
    // had turned round. There the stroke itself is the blow, crossed by a second.)
    if (full) fx.slash(G.x, y * 1.1, G.z, yaw + 0.5, 3.6, 0xffffff, Math.PI * 1.1, 0.34, -0.7);
    else crescentWave(bs, G.x + ux * 2, G.z + uz * 2, ux, uz, hex, { w: 13, h: 6, speed: 34, life: 0.5, onStep: () => {} });
  }
  fx.sparks(G.x, y, G.z, 46, [col.r * 1.7 + 0.4, col.g * 1.7 + 0.4, col.b * 1.7 + 0.4], 17);
  for (let i = 0; i < 14 && !full; i++) { // (in the close-up the dust would hide him)
    const w = (i / 14) * TAU;
    fx.smoke.emit({ x: G.x + Math.cos(w) * 1.4, y: 0.4, z: G.z + Math.sin(w) * 1.4, vx: Math.cos(w) * 12, vy: 0.7, vz: Math.sin(w) * 12, drag: 3, life: 1.1, size: 1.6, size1: 4.6, r: 0.6, g: 0.52, b: 0.4, a: 0.4, lit: true });
  }
  bs.field?.churn?.(G.x, G.z, 3);
}

const between = (o, G, [dx, dz]) => {
  const x = o.x - G.x, z = o.z - G.z, f = x * dx + z * dz;
  return f > 0.6 && f < 14 && Math.abs(x * dz - z * dx) < 1 + (o.rad || 0.5) * 1.6 + f * 0.36;
};
// The side to film him from: his front quarter, wherever the fewest men stand between him and the lens.
function clearSide(bs, G) {
  const yaw = G.yaw || 0;
  let best = null, low = Infinity;
  for (const o of [0.7, -0.7, 1.05, -1.05, 0.4, -0.4, 1.45, -1.45]) {
    const dx = Math.sin(yaw + o), dz = Math.cos(yaw + o);
    // (the usual side of the field is a little better, and so is a view of his face)
    let n = Math.abs(Math.abs(o) - 0.7) * 1.6 + (dz < 0.1 ? 6 : 0);
    for (const a of bs.armies) for (const u of a.units) {
      if (u.dead) continue;
      const x = u.x - G.x, z = u.z - G.z, f = x * dx + z * dz;
      if (f < 0.8 || f > 11) continue;
      const side = Math.abs(x * dz - z * dx);
      if (side < 1.6 + f * 0.12) n += f > 4 ? 1.5 : 0.8;
    }
    if (n < low) { low = n; best = [dx, dz]; }
  }
  return best;
}

/**
 * The finishing blow of army a's move. full: the camera and the slow motion too. done() is called once when it is over
 * (or at once, when there is nothing to show). Returns the record the battle keeps as bs.fin, or null.
 */
export function musouFinish(bs, a, { hue, zh, full, clip, arche }, done) {
  if (REDUCED_MOTION()) { done(); return null; }
  const G = a.G, col = new THREE.Color(hue), k = MOTION_K[shakeMode()] ?? 1, u = Engine.grade?.uniforms;
  const kind = a.gen.special?.kind, bow = G.gm?.weaponKind === 'bow' || G.gm?.weaponKind === 'crossbow', caster = a.cls === 'mage' || kind === 'rally' || kind === 'lightning';
  const F = { a, t: 0, live: true, full, cam: false };
  const pan = a.side ? 0.22 : -0.22;
  if (full) { // what is left of the move's own light sinks back, so he and his character stand clear of it
    for (const sys of [bs.fx.add, bs.fx.addR, bs.fx.smoke]) for (const q of sys.p) q.a *= 0.22;
    for (const it of bs.fx.items) if (it.obj.material?.blending === THREE.AdditiveBlending) it.t = Math.max(it.t, it.life * 0.8);
  }
  lastBlow(bs, a, col, hue, bow, caster, full);
  flourish(bs.fx, G, a.gen, hue, arche);
  const brush = skyBrush(bs, G, zh, col, { size: full ? 9 : 7.5, side: a.dir || 1, up: full ? 5 : 7, life: full ? 1.05 : 1.1, dark: full ? 1 : 0 });
  F.brush = brush;
  Audio.sfx('finishingHit', { vol: 1, pan });
  Audio.sfx('boom', { vol: 0.9, pan });
  Audio.sfx('gong', { vol: 0.55, rate: 0.85, pan });
  Engine.addShake(full ? 1.3 : 0.6);
  if (!full) { F.live = false; done(); return null; }
  Engine.haptic([40, 30, 90]);
  if (u?.uInkTint) u.uInkTint.value.copy(col).lerp(new THREE.Color(1, 0.96, 0.88), 0.45);
  F.dir = clearSide(bs, G);
  // whoever still stands between him and the lens is left out of the picture until it is over
  const out = [];
  for (const b of bs.armies) {
    for (const o of b.units) if (!o.hidden && between(o, G, F.dir)) { o.hidden = true; out.push(o); }
    for (const c of b.corps) for (const f of c.flags) if (f.obj.visible && between(f.obj.position, G, F.dir)) { const g = f.obj; f.off = true; g.visible = false; out.push({ set hidden(v) { f.off = false; } }); }
    if (b !== a && between(b.G, G, F.dir) && b.G.gm?.root?.visible) { const g = b.G.gm.root; g.visible = false; out.push({ set hidden(v) { g.visible = true; } }); }
  }
  for (const it of bs.fx.items) if (it.obj.userData.crag && it.obj.visible) { const g = it.obj; g.visible = false; out.push({ set hidden(v) { g.visible = true; } }); }
  F.cam = true;
  const over = (cut) => {
    if (!F.live) return;
    F.live = false;
    for (const o of out) o.hidden = false;
    if (u?.uCut) u.uCut.value = 0;
    if (u?.uInk) { u.uInk.value = 0; u.uLines.value = 0; }
    if (bs.fin === F) bs.fin = null;
    if (bs.mode === 'fight' && !bs.result) { Engine.timeScale = 1; if (u) u.uLetterbox.value = 0; }
    if (!cut) done();
  };
  F.stop = () => over(true);
  F.update = (rawDt) => {
    if (!F.live) return;
    F.t += rawDt;
    const t = F.t;
    if (bs.mode !== 'fight' || bs.result) { over(true); return; }
    Engine.timeScale = t < FIN_FREEZE ? 0.03 : FIN_SLOW + (1 - FIN_SLOW) * Math.pow(clamp((t - FIN_T + 0.16) / 0.16, 0, 1), 2);
    if (u) {
      const out = 1 - clamp((t - FIN_T + 0.2) / 0.2, 0, 1);
      u.uLetterbox.value = out;
      // the world stays in ink behind him, and speed lines run in on the blow
      if (u.uInk && bs.camera) {
        v3.set(G.x, chestY(G), G.z).project(bs.camera);
        u.uCenter.value.set(clamp(v3.x * 0.5 + 0.5, 0.06, 0.94), clamp(v3.y * 0.5 + 0.5, 0.08, 0.92));
        u.uInk.value = 0.88 * out;
        u.uLines.value = k * 0.8 * clamp(1 - (t - FIN_FREEZE) / 0.22, 0, 1);
      }
      // two frames of ink: black on paper, then paper on black (one pair, never a flicker; the shake setting turns it off)
      if (u.uCut) u.uCut.value = k > 0 && t < FIN_FREEZE ? (t < FIN_FREEZE * 0.55 ? 1 : -1) * (0.55 + 0.45 * k) : 0;
    }
    if (t >= FIN_T) over(false);
  };
  F.update(0);
  return F;
}

/** Where the camera stands for the close-up of the finish. */
export function finCam(F, portrait, th, asp) {
  const G = F.a.G, big = G.gm?.beast ? 4.5 : G.gm?.mounted ? 1.8 : 0, hy = chestY(G);
  const e = 1 - Math.pow(1 - clamp(F.t / FIN_T, 0, 1), 2), dist = (portrait ? 9 : 7.4) - 0.9 * e + big;
  const [dx, dz] = F.dir, sw = 0.12 * e, cx = dx * Math.cos(sw) - dz * Math.sin(sw), cz = dz * Math.cos(sw) + dx * Math.sin(sw);
  // he stands a third of the way in, and the character fills the rest of the sky (it hangs on the side his men came from)
  const off = portrait ? 0 : dist * th * asp * 0.3 * (F.a.dir || 1);
  return { px: G.x + cx * dist, py: Math.max(0.9, hy * 0.42) + (G.y || 0) * 0.4, pz: G.z + cz * dist, tx: G.x + cz * off, ty: hy + (portrait ? 1.5 : 0.75), tz: G.z - cx * off };
}

/** Where the camera stands while the move runs: G the caster, [fx, fz] what is being watched, M the move's own memory. */
export function moveCam(M, G, fx, fz, portrait, th, asp, dt, herd = 0) {
  let dx = fx - G.x, dz = fz - G.z, L = Math.hypot(dx, dz);
  if (L < 3) { dx = Math.sin(G.yaw || 0); dz = Math.cos(G.yaw || 0); L = 0; } else { dx /= L; dz /= L; }
  M.t = (M.t || 0) + dt;
  // the aim eases round: a move that turns on its heel must not whip the picture round with it
  const s = 1 - Math.exp(-dt * 2.4);
  if (!M.ux && !M.uz) { M.ux = dx; M.uz = dz; M.L = L; } else { M.ux += (dx - M.ux) * s; M.uz += (dz - M.uz) * s; M.L += (L - M.L) * s; }
  const n = Math.hypot(M.ux, M.uz) || 1, ax = M.ux / n, az = M.uz / n;
  const big = G.gm?.beast ? 5 : G.gm?.mounted ? 1.6 : 0, open = portrait ? 0.34 : 0.72;
  // Which way it looks (phi) keeps still while it can: when he turns, it comes round only as far as still shows him from
  // behind or from the side. Swinging right round behind him at each turn made whatever was in the air seem to turn back.
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v)), aim = Math.atan2(ax, az), wide = portrait ? 0.75 : 1.25;
  if (!M.side) M.side = Math.cos(aim - open) <= Math.cos(aim + open) ? 1 : -1;
  if (M.phi === undefined) M.phi = aim - M.side * open;
  // never from the far side of the field: the flags would read backwards, and left and right would change places
  const near = (v) => Math.PI + clamp(wrap(v - Math.PI), -1.266, 1.266);
  // (when he comes back toward the lens, it stands and lets him come. When it does come round, it comes at a walk)
  const was = near(M.phi), to = aim - clamp(wrap(aim - was), -wide, wide), coming = Math.abs(wrap(to - Math.PI)) > 1.7;
  M.phi = coming ? was : was + clamp(near(to) - was, -1.1 * dt, 1.1 * dt);
  const phi = near(M.phi - M.side * 0.16 * Math.sin(M.t * 0.9)), off = wrap(aim - phi);
  const bx = -Math.sin(phi), bz = -Math.cos(phi);
  const LL = Math.min(M.L, 34), mid = 0.42;
  const mx = G.x + ax * LL * mid, mz = G.z + az * LL * mid;
  const half = LL * 0.5 * Math.abs(Math.sin(off)) + (portrait ? 3.6 : 5.6) + big * 0.4;
  // (when he leaps, the picture draws back and rises with him: his horse's hooves at the top edge are no picture of it)
  const up = Math.max(0, G.y || 0);
  const dist = Math.max(portrait ? 12 : 10.5, half / (th * asp)) + LL * mid * Math.abs(Math.cos(off)) * 0.8 + big + up * 0.7;
  // (herd, 0 to 1: how thick his own elephants stand round him. It looks over their backs, not along their sides)
  M.herd = (M.herd ?? herd) + (herd - (M.herd ?? herd)) * s;
  const d2 = dist * (1 + M.herd * 0.35);
  return { px: mx + bx * d2, py: 2.7 + d2 * (0.17 + M.herd * 0.42) + up * 0.2 + big * 0.3, pz: mz + bz * d2, tx: mx, ty: 2.6 + d2 * 0.045 + up * 0.6, tz: mz };
}
