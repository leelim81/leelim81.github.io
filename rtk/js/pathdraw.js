// Drawn paths: the line a finger draws for one of the player's armies, and the march it becomes.
//
// In Manual mode (the 行軍 Manual button in battle; the code calls it draw mode) the player touches one of their
// armies and drags a path over the field. In single player Manual pauses the battle until the player taps Done; in
// multiplayer it does not pause (see toggleDraw in js/battle.js); when the finger lifts, the army marches along it in its ranks, wheeling to face the way it walks.
// On the way it fights only what blocks it (anything within arm's reach), and stops while the press is heavy;
// at the end of the path it holds the ground it reached (a braced Hold) until it is given another order.
// The path stays on the ground while the army walks it: a gold band with arrows running along it, the part
// already walked fading out behind the men, and a ring where it ends.
import * as THREE from 'three';
import { clamp } from './util.js';

export const PATH_STEP = 1.2; // metres between the points of a shaped path
export const PATH_MIN = 4; // a stroke shorter than this on the ground is a tap, not a path
const MAX_PTS = 400; // the most points a path keeps (about 480 m: more than the field)
const RIBBON_W = 2.4; // metres across the band on the ground
const Y = 0.24; // the band floats this far over the ground (the ground is flat at 0)

const segLen = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

/** The length of a polyline of [x, z] points. */
export const pathLength = (pts) => pts.reduce((s, p, i) => (i ? s + segLen(pts[i - 1], p) : 0), 0);

/**
 * The points under a finger (in metres on the ground) made into an even path an army can march: it starts at
 * `from` (the army's centre), stays inside the field (|x| <= bx, |z| <= bz), has its corners rounded twice
 * (Chaikin) and points PATH_STEP apart. Returns [] when what was drawn is too short to be a path.
 */
export function shapePath(raw, from, bx, bz) {
  const inside = (p) => [clamp(p[0], -bx, bx), clamp(p[1], -bz, bz)];
  let pts = [inside(from)];
  for (const p of raw) {
    const q = inside(p);
    if (segLen(pts[pts.length - 1], q) >= 0.6) pts.push(q);
  }
  if (pts.length < 2 || pathLength(pts) < PATH_MIN) return [];
  // round the corners a finger leaves, keeping both ends where they are
  for (let pass = 0; pass < 2 && pts.length > 2; pass++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
      if (i > 0) out.push([ax * 0.75 + bx2 * 0.25, az * 0.75 + bz2 * 0.25]);
      if (i < pts.length - 2) out.push([ax * 0.25 + bx2 * 0.75, az * 0.25 + bz2 * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  // even spacing
  const L = pathLength(pts);
  const n = Math.min(MAX_PTS - 1, Math.max(1, Math.round(L / PATH_STEP)));
  const even = [];
  let i = 0, acc = 0;
  for (let k = 0; k <= n; k++) {
    const s = (k / n) * L;
    while (i < pts.length - 2 && acc + segLen(pts[i], pts[i + 1]) < s) { acc += segLen(pts[i], pts[i + 1]); i++; }
    const d = segLen(pts[i], pts[i + 1]) || 1, t = clamp((s - acc) / d, 0, 1);
    even.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]);
  }
  return even;
}

/** A path ready to walk: points and the distance along it at each point. */
export function makeWalk(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + segLen(pts[i - 1], pts[i]));
  return { pts, cum, len: cum[cum.length - 1] };
}

/** Where on a walk distance s falls: [x, z] (s is clamped to the walk). */
export function pointAt(W, s) {
  const { pts, cum } = W;
  s = clamp(s, 0, W.len);
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
  const d = cum[hi] - cum[lo] || 1, t = (s - cum[lo]) / d;
  return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
}

/** The way the walk runs at distance s, looking `ahead` metres on (a unit vector [x, z]). */
export function headingAt(W, s, ahead = 4) {
  const a = pointAt(W, Math.max(0, Math.min(s, W.len - 0.5))), b = pointAt(W, s + ahead);
  const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz);
  if (d < 1e-3) { const p = pointAt(W, W.len - 1), q = pointAt(W, W.len); const e = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / e, (q[1] - p[1]) / e]; }
  return [dx / d, dz / d];
}

// ---------------------------------------------------------------- the band on the ground

const VERT = /* glsl */ `
  attribute float along;
  attribute float side;
  varying float vAlong;
  varying float vSide;
  void main() {
    vAlong = along;
    vSide = side;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime, uDone, uLen, uAlpha, uDraft;
  varying float vAlong;
  varying float vSide;
  void main() {
    float s = abs(vSide);
    // a soft band with a dark rim, so it reads on bright grass and on dusty ground alike
    float body = 1.0 - smoothstep(0.82, 1.0, s);
    float rim = smoothstep(0.62, 0.8, s) * body;
    float core = 1.0 - smoothstep(0.0, 0.42, s);
    // arrows running along it the way the army will walk (chevrons: the band's middle leads its edges)
    float ph = fract((vAlong - uTime * 4.0) / 2.6 + s * 0.45);
    float arrow = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.3, 0.38, ph)) * (1.0 - smoothstep(0.55, 0.7, s));
    // while the finger is still drawing: a brighter pulse travelling out to the fingertip, no arrows yet
    float draft = 0.6 + 0.4 * sin(vAlong * 0.9 - uTime * 9.0);
    arrow = mix(arrow, 0.0, uDraft);
    // the part already walked fades out behind the men; the first metre and the very end are softened
    float ahead = smoothstep(uDone - 4.0, uDone + 0.5, vAlong);
    float ends = smoothstep(0.0, 1.6, vAlong) * (1.0 - smoothstep(uLen - 0.3, uLen + 0.2, vAlong));
    vec3 col = mix(uColor * (0.85 + 0.55 * core + 0.6 * arrow), vec3(0.08, 0.05, 0.02), rim * 0.85);
    col = mix(col, vec3(1.0, 0.97, 0.85), uDraft * core * draft * 0.5);
    float a = body * (0.5 + 0.25 * core + 0.35 * arrow + 0.25 * uDraft * draft) * ahead * ends * uAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }`;

const RING_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime, uAlpha;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    // a ring with a darker edge, and a second ring pulsing outward from it: "here"
    float ring = smoothstep(0.62, 0.7, r) * (1.0 - smoothstep(0.84, 0.9, r));
    float edge = smoothstep(0.84, 0.88, r) * (1.0 - smoothstep(0.9, 0.96, r));
    float w = fract(uTime * 0.8);
    float wave = (1.0 - smoothstep(0.0, 0.05, abs(r - (0.3 + 0.65 * w)))) * (1.0 - w) * 0.8;
    float dot = 1.0 - smoothstep(0.16, 0.22, r);
    vec3 col = mix(uColor * 1.25, vec3(0.08, 0.05, 0.02), edge);
    float a = (ring * 0.95 + edge * 0.7 + wave + dot * 0.85) * uAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }`;

const RING_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/**
 * One drawn path on the ground. set(pts) lays it (again: it is redrawn as the finger moves), walked(s) fades out
 * what the army has walked, finish() fades the whole of it away, and update(dt) returns false once it is gone.
 */
export class PathMark {
  constructor(scene, color = '#ffd866') {
    this.scene = scene;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAX_PTS * 2 * 3);
    this.along = new Float32Array(MAX_PTS * 2);
    const side = new Float32Array(MAX_PTS * 2);
    for (let i = 0; i < MAX_PTS; i++) { side[i * 2] = 1; side[i * 2 + 1] = -1; }
    const idx = new Uint16Array((MAX_PTS - 1) * 6);
    for (let i = 0; i < MAX_PTS - 1; i++) { const k = i * 2; idx.set([k, k + 1, k + 2, k + 1, k + 3, k + 2], i * 6); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('along', new THREE.BufferAttribute(this.along, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('side', new THREE.BufferAttribute(side, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setDrawRange(0, 0);
    this.u = {
      uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uDone: { value: -10 }, uLen: { value: 0 },
      uAlpha: { value: 0 }, uDraft: { value: 1 },
    };
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
    const rg = new THREE.PlaneGeometry(1, 1);
    rg.rotateX(-Math.PI / 2);
    this.ru = { uColor: this.u.uColor, uTime: this.u.uTime, uAlpha: { value: 0 } };
    this.ring = new THREE.Mesh(rg, new THREE.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: this.ru, transparent: true, depthWrite: false }));
    this.ring.scale.setScalar(5.2);
    this.ring.renderOrder = 7;
    this.ring.visible = false;
    scene.add(this.mesh, this.ring);
    this.len = 0;
    this.fading = 0;
    this.gone = false;
  }

  /** Lay the band along [x, z] points. draft: still being drawn (no arrows, no ring yet). */
  set(pts, draft = false) {
    const n = Math.min(pts.length, MAX_PTS);
    if (n < 2) { this.mesh.geometry.setDrawRange(0, 0); this.ring.visible = false; return; }
    let s = 0;
    const P = this.pos, A = this.along, w = RIBBON_W / 2;
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      if (i) s += segLen(pts[i - 1], p);
      let tx = b[0] - a[0], tz = b[1] - a[1];
      const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
      const nx = -tz * w, nz = tx * w;
      P.set([p[0] + nx, Y, p[1] + nz, p[0] - nx, Y, p[1] - nz], i * 6);
      A[i * 2] = A[i * 2 + 1] = s;
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.along.needsUpdate = true;
    g.setDrawRange(0, (n - 1) * 6);
    this.len = s;
    this.u.uLen.value = s;
    this.u.uDraft.value = draft ? 1 : 0;
    const e = pts[n - 1];
    this.ring.position.set(e[0], Y + 0.02, e[1]);
    this.ring.visible = !draft;
  }

  /** How far along the path the army has come: the band behind that point fades out. */
  walked(s) { this.u.uDone.value = s; }

  /** Fade the whole of it away (the army arrived, took another order, or the battle ended). */
  finish(dur = 1.2) { if (!this.fading) this.fading = dur; this._fd = dur; }

  update(dt) {
    if (this.gone) return false;
    this.u.uTime.value += dt;
    if (this.fading > 0) {
      this.fading -= dt;
      const k = Math.max(0, this.fading / this._fd);
      this.u.uAlpha.value = k;
      this.ru.uAlpha.value = k;
      if (this.fading <= 0) { this.dispose(); return false; }
    } else {
      // it draws itself in over a fifth of a second
      this.u.uAlpha.value = Math.min(1, this.u.uAlpha.value + dt * 5);
      this.ru.uAlpha.value = this.u.uDraft.value ? 0 : Math.min(1, this.ru.uAlpha.value + dt * 4);
    }
    const p = 1 + 0.06 * Math.sin(this.u.uTime.value * 5);
    this.ring.scale.set(5.2 * p, 1, 5.2 * p);
    return true;
  }

  dispose() {
    if (this.gone) return;
    this.gone = true;
    this.scene.remove(this.mesh, this.ring);
    this.mesh.geometry.dispose(); this.mesh.material.dispose();
    this.ring.geometry.dispose(); this.ring.material.dispose();
  }
}
