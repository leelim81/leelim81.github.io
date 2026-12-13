import * as THREE from 'three';

const PVERT = `
attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
varying float vAlpha; varying vec3 vColor;
uniform float uScale;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / max(0.1, -mv.z);
  vAlpha = aAlpha; vColor = aColor;
}`;
const PFRAG_ADD = `
varying float vAlpha; varying vec3 vColor;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  if (a * vAlpha < 0.003) discard;
  gl_FragColor = vec4(vColor * a * vAlpha, 1.0);
}`;
const PFRAG_SMOKE = `
varying float vAlpha; varying vec3 vColor;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  float a = smoothstep(0.5, 0.15, d);
  if (a * vAlpha < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

export class Particles {
  constructor(scene, max = 5000, additive = true) {
    this.max = max;
    this.n = 0;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: window.innerHeight * 0.9 } },
      vertexShader: PVERT,
      fragmentShader: additive ? PFRAG_ADD : PFRAG_SMOKE,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.points.renderOrder = additive ? 10 : 9;
    scene.add(this.points);
    this.p = [];
  }
  emit(o) {
    if (this.p.length >= this.max) this.p.shift();
    this.p.push({
      x: o.x, y: o.y, z: o.z,
      vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0,
      life: o.life || 1, t: 0,
      s0: o.size || 1, s1: o.size1 ?? o.size ?? 1,
      r: o.r ?? 1, g: o.g ?? 1, b: o.b ?? 1,
      r1: o.r1 ?? o.r ?? 1, g1: o.g1 ?? o.g ?? 1, b1: o.b1 ?? o.b ?? 1,
      a: o.a ?? 1, drag: o.drag ?? 0, grav: o.grav ?? 0,
      swirl: o.swirl || 0, cx: o.cx || 0, cz: o.cz || 0, up: o.up || 0,
      fadeIn: o.fadeIn || 0,
    });
  }
  update(dt) {
    const P = this.p;
    this.points.visible = P.length > 0;
    if (!P.length) { this.geo.setDrawRange(0,0); return; }
    let w = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i];
      q.t += dt;
      if (q.t >= q.life) continue;
      if (q.swirl) {
        const dx = q.x - q.cx, dz = q.z - q.cz;
        const ang = q.swirl * dt;
        const c = Math.cos(ang), s = Math.sin(ang);
        q.x = q.cx + dx * c - dz * s;
        q.z = q.cz + dx * s + dz * c;
        q.y += q.up * dt;
      }
      q.vy -= q.grav * dt;
      const d = Math.max(0, 1 - q.drag * dt);
      q.vx *= d; q.vy *= d; q.vz *= d;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.grav && q.y < 0.02) { q.y = 0.02; q.vy *= -0.3; q.vx *= 0.6; q.vz *= 0.6; }
      P[w++] = q;
    }
    P.length = w;
    const n = Math.min(w, this.max);
    for (let i = 0; i < n; i++) {
      const q = P[i];
      const k = q.t / q.life;
      this.pos[i * 3] = q.x; this.pos[i * 3 + 1] = q.y; this.pos[i * 3 + 2] = q.z;
      this.col[i * 3] = q.r + (q.r1 - q.r) * k;
      this.col[i * 3 + 1] = q.g + (q.g1 - q.g) * k;
      this.col[i * 3 + 2] = q.b + (q.b1 - q.b) * k;
      this.size[i] = q.s0 + (q.s1 - q.s0) * k;
      const fi = q.fadeIn ? Math.min(1, q.t / q.fadeIn) : 1;
      this.alpha[i] = q.a * (1 - k) * fi;
    }
    this.geo.setDrawRange(0, n);
    // Only upload the live prefix, instead of all 9,400 slots every frame.
    this.points.visible = n > 0;
    if (n) for (const k of ['position', 'aColor', 'aSize', 'aAlpha']) {
      const a = this.geo.attributes[k];
      a.clearUpdateRanges();
      a.addUpdateRange(0,n*a.itemSize);
      a.needsUpdate = true;
    }
    this.mat.uniforms.uScale.value = window.innerHeight * 0.9;
  }
  dispose() {
    this.points.parent?.remove(this.points);
    this.geo.dispose();
    this.mat.dispose();
  }
}

function gradTex(draw) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  draw(c.getContext('2d'), c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let slashTex = null, ringTex = null;
function getSlashTex() {
  if (!slashTex) slashTex = gradTex((g, c) => {
    const gr = g.createLinearGradient(0, 0, c.width, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.7, 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr;
    g.fillRect(0, 0, c.width, c.height);
    const vg = g.createLinearGradient(0, 0, 0, c.height);
    vg.addColorStop(0, 'rgba(0,0,0,1)');
    vg.addColorStop(0.5, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vg;
    g.fillRect(0, 0, c.width, c.height);
  });
  return slashTex;
}
function getRingTex() {
  if (!ringTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.75, 'rgba(255,255,255,0.15)');
    gr.addColorStop(0.92, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    ringTex = new THREE.CanvasTexture(c);
  }
  return ringTex;
}

// A short, tapered sweep from the moving hand and the actual blade tip. Sample in
// simulation time so a hit stop also arrests the blade and its afterimage.
const TRAIL_N = 14, TRAIL_LIFE = 0.145;
export class BladeTrail {
  constructor(scene) {
    this.points = Array.from({ length: TRAIL_N }, () => ({ h: new THREE.Vector3(), tip: new THREE.Vector3(), time: 0 }));
    this.next = this.count = 0;
    const geo = new THREE.BufferGeometry(), idx = [];
    for (let i = 0; i < (TRAIL_N - 1) * 2; i += 2) idx.push(i, i+1, i+2, i+1, i+3, i+2);
    geo.setIndex(idx);
    for (const key of ['position', 'color']) {
      geo.setAttribute(key, new THREE.BufferAttribute(new Float32Array(TRAIL_N * 6), 3).setUsage(THREE.DynamicDrawUsage));
    }
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    mat.forceSinglePass = true;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.renderOrder = 10;
    scene.add(this.mesh);
  }

  update(gm, active, time, tint) {
    const { points, mesh } = this;
    const prev = points[(this.next + TRAIL_N - 1) % TRAIL_N];
    if (active && (!this.count || time - prev.time >= 0.009)) {
      const p = points[this.next];
      if (gm.bladePoints(p.h, p.tip)) {
        const d = p.tip.distanceToSquared(prev.tip);
        if (time - prev.time > 0.09 || d > 25) this.count = 0;
        if (!this.count || d > 0.002) {
          p.time = time;
          this.next = (this.next + 1) % TRAIL_N;
          this.count = Math.min(TRAIL_N, this.count + 1);
          mesh.material.color.set(tint).lerp(white, 0.32);
        }
      }
    }
    const { position, color } = mesh.geometry.attributes;
    for (let i = 0; i < this.count; i++) {
      const p = points[(this.next - 1 - i + TRAIL_N) % TRAIL_N];
      const k = 1 - (time - p.time) / TRAIL_LIFE;
      if (k <= 0) { this.count = i; break; }
      const v = 2 * i, a = k * k;
      p.tip.toArray(position.array, 3 * v);
      inner.lerpVectors(p.tip, p.h, 0.46 * k).toArray(position.array, 3 * (v + 1));
      color.setXYZ(v, 1.45 * a, 1.45 * a, 1.45 * a);
      color.setXYZ(v + 1, 0, 0, 0);
    }
    mesh.visible = this.count > 1;
    if (!mesh.visible) return;
    mesh.geometry.setDrawRange(0, 6 * (this.count - 1));
    position.needsUpdate = color.needsUpdate = true;
  }

  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
const white = new THREE.Color(0xffffff), inner = new THREE.Vector3();
const flatRing = new THREE.PlaneGeometry(2, 2);
const crescents = new Map();
function crescent(arc) {
  // Fixed angular increments keep this cache bounded even for procedural sweeps.
  const step = Math.max(1, Math.min(48, Math.round(arc * 24 / Math.PI)));
  if (crescents.has(step)) return crescents.get(step);
  const pos = [], uv = [], index = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36, angle = (u - 0.5) * step * Math.PI / 24;
    const width = 0.39 * Math.pow(Math.sin(Math.PI * u), 0.62);
    for (const r of [1 - width, 1]) pos.push(r * Math.cos(angle), r * Math.sin(angle), 0);
    uv.push(u, 0, u, 1);
    const j = i * 2;
    if (i) index.push(j-2, j-1, j, j-1, j+1, j);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  crescents.set(step, geo);
  return geo;
}

// Transient mesh effects
export class FX {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.add = new Particles(scene, 6000, true);
    this.smoke = new Particles(scene, 2500, false);
    // effects on the real clock: they play out at full speed while the game clock is slowed or stopped (the
    // charge-up of a duel's signature move runs during its freeze, and is gone before anyone moves again)
    this.addR = new Particles(scene, 900, true);
  }
  update(dt, rawDt = dt) {
    this.add.update(dt);
    this.smoke.update(dt);
    this.addR.update(rawDt);
    let w = 0;
    for (const it of this.items) {
      const d = it.real ? rawDt : dt;
      it.t += d;
      if (it.t >= it.life) {
        this.removeEffect(it);
        continue;
      }
      it.fn(it.t / it.life, it.obj, d, it.t);
      this.items[w++] = it;
    }
    this.items.length = w;
  }
  spawn(obj, life, fn, real = false) {
    this.scene.add(obj);
    this.items.push({ obj, life, t: 0, fn, real });
    return obj;
  }
  removeEffect(it) {
    this.scene.remove(it.obj);
    it.obj.traverse?.((o) => { if (o.geometry && !o.userData.keepGeo) o.geometry.dispose(); if (o.material && !o.userData.keepMat) o.material.dispose?.(); });
  }
  clear() {
    for (const it of this.items) this.removeEffect(it);
    this.items.length = 0;
    this.add.p.length = 0;
    this.smoke.p.length = 0;
    this.addR.p.length = 0;
  }
  // A champion gathering themselves (real clock, `dur` seconds): motes of light rise round them and are drawn
  // in, and a ring pulses under their feet. It goes wherever they go: pos() gives their feet and chest heights
  // as {x, z, y}. Nothing of it is left at the spot when they ride off.
  aura(pos, color = 0xffd77a, dur = 1.0) {
    const c = new THREE.Color(color);
    const geo = flatRing;
    const m = new THREE.MeshBasicMaterial({ map: getRingTex(), color: c.clone().multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(geo, m);
    ring.userData.keepGeo = true;
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = 11;
    const P = pos();
    ring.position.set(P.x, 0.14, P.z);
    let acc = 0;
    return this.spawn(ring, dur, (k, o, dt, t) => {
      const p = pos();
      o.position.set(p.x, 0.14, p.z);
      // the ring tightens on them as the power gathers, pulsing, and fades out over the last third
      const r = 2.6 - 1.4 * Math.min(1, k * 1.6) + 0.15 * Math.sin(t * 22);
      o.scale.setScalar(r);
      m.opacity = Math.min(1, k * 6) * (k > 0.66 ? (1 - k) / 0.34 : 1) * 0.9;
      // motes: a few every frame while it lasts, fewer near the end
      acc += dt * (k < 0.75 ? 70 : 20);
      for (; acc >= 1; acc--) {
        const a = Math.random() * Math.PI * 2, rr = 0.9 + Math.random() * 1.4, h = Math.random() * 1.6;
        this.addR.emit({ x: p.x + Math.cos(a) * rr, y: p.y - 0.8 + h, z: p.z + Math.sin(a) * rr, vx: -Math.cos(a) * rr * 2.4, vy: 2.2 + Math.random() * 2, vz: -Math.sin(a) * rr * 2.4, drag: 2.5, life: 0.32 + Math.random() * 0.12, size: 0.5, size1: 0.08, r: c.r * 3, g: c.g * 3, b: c.b * 3 });
      }
    }, true);
  }

  sparks(x, y, z, n = 8, col = [1, 0.8, 0.4], spd = 6) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, u = Math.random() * 0.8 + 0.2;
      this.add.emit({ x, y, z, vx: Math.cos(a) * spd * u, vy: Math.random() * spd * 0.8 + 1, vz: Math.sin(a) * spd * u, life: 0.25 + Math.random() * 0.3, size: 0.25, size1: 0.05, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3, grav: 14, drag: 2 });
    }
  }
  dust(x, z, n = 4, col = [0.62, 0.55, 0.44], size = 1.6) {
    for (let i = 0; i < n; i++) {
      this.smoke.emit({ x: x + (Math.random() - 0.5), y: 0.3, z: z + (Math.random() - 0.5), vx: (Math.random() - 0.5) * 1.5, vy: 0.4 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 1.5, life: 1.2 + Math.random(), size, size1: size * 2.4, r: col[0], g: col[1], b: col[2], a: 0.35, drag: 1.2 });
    }
  }
  blood(x, y, z) {
    for (let i = 0; i < 4; i++) this.smoke.emit({ x, y, z, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2, vz: (Math.random() - 0.5) * 3, life: 0.4, size: 0.25, size1: 0.1, r: 0.45, g: 0.04, b: 0.03, a: 0.9, grav: 9 });
  }
  slash(x, y, z, yaw, radius = 2, color = 0xffffff, arc = Math.PI * 0.9, life = 0.35, tilt = 0) {
    const m = new THREE.MeshBasicMaterial({ map: getSlashTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    m.forceSinglePass = true;
    const mesh = new THREE.Mesh(crescent(arc), m);
    mesh.userData.keepGeo = true;
    mesh.position.set(x, y, z);
    const angle = -yaw + Math.PI / 2;
    mesh.rotation.set(-Math.PI / 2 + tilt, 0, angle);
    mesh.scale.setScalar(radius);
    mesh.renderOrder = 11;
    return this.spawn(mesh, life, (k, o) => {
      const sweep = 1 - (1 - k) ** 2;
      o.material.opacity = 1 - k * k;
      o.rotation.z = angle + sweep * Math.min(2.45, arc * 0.8);
      o.scale.setScalar(radius * (1 + sweep * 0.36));
    });
  }
  ring(x, z, r0, r1, color = 0xffffff, life = 0.6, y = 0.15, intensity = 2) {
    const geo = flatRing;
    const m = new THREE.MeshBasicMaterial({ map: getRingTex(), color: new THREE.Color(color).multiplyScalar(intensity), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const mesh = new THREE.Mesh(geo, m);
    mesh.userData.keepGeo = true;
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.renderOrder = 11;
    return this.spawn(mesh, life, (k, o) => {
      const r = r0 + (r1 - r0) * (1 - Math.pow(1 - k, 3));
      o.scale.set(r, r, r);
      o.material.opacity = 1 - k;
    });
  }
  pillar(x, z, h = 8, r = 1, color = 0xffaa33, life = 1.0) {
    const geo = new THREE.CylinderGeometry(r * 0.6, r, h, 16, 1, true);
    geo.translate(0, h / 2, 0);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, 0, z);
    return this.spawn(mesh, life, (k, o) => {
      o.scale.set(1 + k * 0.6, Math.min(1, k * 6), 1 + k * 0.6);
      o.material.opacity = (1 - k) * 0.6;
    });
  }
  lightning(x, z, h = 22, color = 0xaad4ff) {
    this.field?.scorch(x, z, 2.2, 0.6);
    const pts = [];
    let px = x + (Math.random() - 0.5) * 4, pz = z + (Math.random() - 0.5) * 2;
    for (let y = h; y >= 0; y -= 1.6) {
      pts.push(new THREE.Vector3(px, y, pz));
      px += (Math.random() - 0.5) * 1.6;
      pz += (Math.random() - 0.5) * 1.0;
      px += (x - px) * 0.25;
      pz += (z - pz) * 0.25;
    }
    pts.push(new THREE.Vector3(x, 0, z));
    const grp = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = a.distanceTo(b);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len, 4), m);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.lookAt(b);
      seg.rotateX(Math.PI / 2);
      seg.userData.keepMat = i > 0;
      grp.add(seg);
    }
    this.ring(x, z, 0.5, 5, color, 0.5, 0.2, 3);
    this.sparks(x, 0.5, z, 20, [0.7, 0.85, 1], 10);
    return this.spawn(grp, 0.3, (k, o) => {
      m.opacity = (1 - k) * (Math.random() > 0.3 ? 1 : 0.3);
    });
  }
  fireBurst(x, z, scale = 1) {
    this.field?.scorch(x, z, 2.4 * scale, 0.4);
    for (let i = 0; i < 26 * scale; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 1.6 * scale;
      this.add.emit({ x: x + Math.cos(a) * r, y: 0.3 + Math.random(), z: z + Math.sin(a) * r, vx: Math.cos(a) * 1.5, vy: 3 + Math.random() * 5, vz: Math.sin(a) * 1.5, life: 0.6 + Math.random() * 0.6, size: 1.6 * scale, size1: 0.4, r: 3.2, g: 1.4, b: 0.35, r1: 1.2, g1: 0.2, b1: 0.05, drag: 1.5 });
    }
    for (let i = 0; i < 8 * scale; i++) this.smoke.emit({ x: x + (Math.random() - 0.5) * 2, y: 1.5, z: z + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5), vy: 2 + Math.random() * 2, vz: (Math.random() - 0.5), life: 2, size: 2, size1: 5, r: 0.15, g: 0.13, b: 0.12, a: 0.45, drag: 0.8, fadeIn: 0.3 });
  }
  glowTrail(x, y, z, col = [1, 0.8, 0.3], size = 0.8) {
    this.add.emit({ x, y, z, vx: (Math.random() - 0.5) * 0.5, vy: Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.5, life: 0.5, size, size1: 0.1, r: col[0] * 2.5, g: col[1] * 2.5, b: col[2] * 2.5 });
  }

  // ---- directional effects (duels): each one says which way a blow travelled ----
  // Sparks thrown in a cone along (dx, dz), away from whoever struck.
  burst(x, y, z, dx, dz, n = 20, col = [1, 0.8, 0.4], spd = 12, spread = 0.5) {
    const base = Math.atan2(dz, dx);
    for (let i = 0; i < n; i++) {
      const a = base + (Math.random() - 0.5) * 2 * spread, u = 0.35 + Math.random() * 0.65;
      this.add.emit({ x, y: y + (Math.random() - 0.5) * 0.5, z, vx: Math.cos(a) * spd * u, vy: (Math.random() - 0.25) * spd * 0.55, vz: Math.sin(a) * spd * u, life: 0.3 + Math.random() * 0.35, size: 0.32, size1: 0.05, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3, grav: 12, drag: 2.2 });
    }
  }
  // Dark red drops flung the same way.
  spray(x, y, z, dx, dz, n = 10, spd = 7) {
    const base = Math.atan2(dz, dx);
    for (let i = 0; i < n; i++) {
      const a = base + (Math.random() - 0.5) * 0.9, u = 0.4 + Math.random() * 0.6;
      this.smoke.emit({ x, y: y + (Math.random() - 0.5) * 0.4, z, vx: Math.cos(a) * spd * u, vy: 1 + Math.random() * 3, vz: Math.sin(a) * spd * u, life: 0.45 + Math.random() * 0.3, size: 0.34, size1: 0.12, r: 0.5, g: 0.03, b: 0.02, a: 0.95, grav: 11, drag: 1.5 });
    }
  }
  // A single hot flash at the point of contact.
  flash(x, y, z, col = [1, 1, 1], size = 7, life = 0.14) {
    this.add.emit({ x, y, z, life, size, size1: size * 0.25, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3 });
  }
  // A streak of light from (x0,y0,z0) to (x1,y1,z1): thin at the tail, wide and bright at the head, drawn in
  // the vertical plane so a side-on camera sees its full length. The tail catches up with the head as it fades.
  streak(x0, y0, z0, x1, y1, z1, color = 0xffffff, width = 0.9, life = 0.4) {
    const geo = new THREE.BufferGeometry();
    const t = width * 0.06, h = width * 0.5;
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, y0 - t, z0, x1, y1 - h, z1, x1, y1 + h, z1, x0, y0 + t, z0]), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.MeshBasicMaterial({ map: getSlashTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 11;
    const p = geo.attributes.position;
    return this.spawn(mesh, life, (k) => {
      m.opacity = 1 - k * k;
      const e = k * 0.85; // tail position along the streak
      const tx = x0 + (x1 - x0) * e, ty = y0 + (y1 - y0) * e, tz = z0 + (z1 - z0) * e;
      p.setXYZ(0, tx, ty - t, tz);
      p.setXYZ(3, tx, ty + t, tz);
      p.needsUpdate = true;
    });
  }
  // Chevrons on the ground running from (x0,z0) to (x1,z1) and pointing at the far end.
  arrowTrail(x0, z0, x1, z1, color = 0xffffff, width = 2.6, life = 0.7) {
    const len = Math.hypot(x1 - x0, z1 - z0) || 1;
    const geo = new THREE.PlaneGeometry(len, width);
    const rep = Math.max(1, Math.round(len / 1.5)), uv = geo.attributes.uv;
    const u0 = [];
    for (let i = 0; i < uv.count; i++) u0.push(uv.getX(i) * rep);
    const m = new THREE.MeshBasicMaterial({ map: getChevronTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, m);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    mesh.position.set((x0 + x1) / 2, 0.09, (z0 + z1) / 2);
    mesh.renderOrder = 8;
    return this.spawn(mesh, life, (k, o, dt, t) => {
      m.opacity = Math.min(1, k * 8) * (1 - k);
      for (let i = 0; i < uv.count; i++) uv.setX(i, u0[i] - t * 1.6); // the chevrons run toward the far end
      uv.needsUpdate = true;
    });
  }
  // A guard made visible: an arc of light standing in front of the fighter, facing along dir (+1 or -1 on x).
  // Returns a handle: flash() when it turns a blow, shatter(dir) when it is broken, drop() to lower it.
  guardArc(x, y, z, dir, color = 0xffffff, r = 1.7) {
    const grp = new THREE.Group();
    const arc = Math.PI * 0.62;
    const mk = (r0, r1, op) => {
      const geo = new THREE.RingGeometry(r0, r1, 28, 1, -arc / 2, arc);
      const uv = geo.attributes.uv, pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const a = Math.atan2(pos.getY(i), pos.getX(i)), rr = Math.hypot(pos.getX(i), pos.getY(i));
        uv.setXY(i, 0.5 + 0.5 * Math.cos((a / (arc / 2)) * Math.PI * 0.5), (rr - r0) / (r1 - r0));
      }
      const m = new THREE.MeshBasicMaterial({ map: getSlashTex(), color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, m);
      mesh.userData.op = op;
      grp.add(mesh);
      return mesh;
    };
    mk(r * 0.8, r, 1);
    mk(r * 0.52, r * 0.72, 0.5);
    grp.position.set(x, y, z);
    if (dir < 0) grp.rotation.y = Math.PI;
    grp.renderOrder = 11;
    const st = { fl: 0, out: -1, gone: false };
    this.spawn(grp, 30, (k, o, dt, t) => {
      st.fl = Math.max(0, st.fl - dt * 4);
      if (st.out >= 0) st.out += dt * 4;
      const grow = Math.min(1, t * 7), fade = st.out >= 0 ? Math.max(0, 1 - st.out) : 1;
      o.scale.setScalar((0.5 + 0.5 * grow) * (1 + st.fl * 0.22));
      for (const c of o.children) c.material.opacity = c.userData.op * grow * fade * (0.62 + 0.1 * Math.sin(t * 9) + st.fl * 1.6);
      if (st.gone || fade <= 0) item.life = 0;
    });
    const item = this.items[this.items.length - 1];
    const self = this;
    return {
      obj: grp,
      flash() { st.fl = 1; },
      drop() { if (st.out < 0) st.out = 0; },
      // the guard bursts into shards that fly the way the blow went
      shatter(d = dir) {
        if (st.gone) return;
        st.gone = true;
        const g = new THREE.Group();
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.34, 0, -0.16, -0.2, 0, 0.2, -0.14, 0]), 3));
        const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5).multiplyScalar(1.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
        const gx = grp.position.x, gy = grp.position.y, gz = grp.position.z;
        for (let i = 0; i < 16; i++) {
          const a = (i / 15 - 0.5) * arc, s = new THREE.Mesh(geo, m);
          s.position.set(gx + dir * Math.cos(a) * r * 0.9, gy + Math.sin(a) * r * 0.9, gz + (Math.random() - 0.5) * 0.5);
          s.scale.setScalar(0.35 + Math.random() * 0.6);
          s.rotation.z = Math.random() * 6.28;
          s.userData = { vx: d * (4 + Math.random() * 9), vy: Math.sin(a) * 5 + 1 + Math.random() * 3, vz: (Math.random() - 0.5) * 5, sp: (Math.random() - 0.5) * 22, keepGeo: i > 0, keepMat: i > 0 };
          g.add(s);
        }
        self.spawn(g, 0.75, (k, o, dt) => {
          m.opacity = 1 - k * k;
          for (const s of o.children) {
            const u = s.userData;
            u.vy -= 16 * dt;
            s.position.x += u.vx * dt; s.position.y = Math.max(0.05, s.position.y + u.vy * dt); s.position.z += u.vz * dt;
            s.rotation.z += u.sp * dt; s.rotation.x += u.sp * 0.6 * dt;
          }
        });
      },
    };
  }
}
let chevronTex = null;
function getChevronTex() {
  if (!chevronTex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    for (const [w, a] of [[30, 0.35], [16, 1]]) {
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(26, 6); g.lineTo(96, 64); g.lineTo(26, 122);
      g.stroke();
    }
    // soft sides so the strip has no hard edge
    const vg = g.createLinearGradient(0, 0, 0, 128);
    vg.addColorStop(0, 'rgba(0,0,0,1)'); vg.addColorStop(0.22, 'rgba(0,0,0,0)'); vg.addColorStop(0.78, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vg;
    g.fillRect(0, 0, 128, 128);
    chevronTex = new THREE.CanvasTexture(c);
    chevronTex.colorSpace = THREE.SRGBColorSpace;
    chevronTex.wrapS = THREE.RepeatWrapping;
  }
  return chevronTex;
}

// Instanced projectile meshes (arrows / spirit orbs)
export class Projectiles {
  constructor(scene, max = 400) {
    const arrowGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.9, 3);
    arrowGeo.rotateX(Math.PI / 2);
    this.arrows = new THREE.InstancedMesh(arrowGeo, new THREE.MeshBasicMaterial({ color: 0x2b2118 }), max);
    this.arrows.frustumCulled = false;
    this.arrows.count = 0;
    scene.add(this.arrows);
    this.list = [];
    this.max = max;
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.v = new THREE.Vector3();
    this.s = new THREE.Vector3(1, 1, 1);
    this.dir = new THREE.Vector3();
    this.fwd = new THREE.Vector3(0, 0, 1);
  }
  fire(p) {
    if (this.list.length >= this.max) return;
    this.list.push(p);
  }
  update(dt, onHit, fx) {
    let w = 0, ai = 0;
    for (const p of this.list) {
      p.t += dt;
      const k = Math.min(1, p.t / p.dur);
      const x = p.x0 + (p.x1 - p.x0) * k;
      const z = p.z0 + (p.z1 - p.z0) * k;
      const y = p.y0 + (p.y1 - p.y0) * k + Math.sin(k * Math.PI) * p.arc;
      if (k >= 1) {
        onHit(p);
        continue;
      }
      if (p.kind === 'arrow') {
        const k2 = Math.min(1, k + 0.02);
        const nx = p.x0 + (p.x1 - p.x0) * k2, nz = p.z0 + (p.z1 - p.z0) * k2;
        const ny = p.y0 + (p.y1 - p.y0) * k2 + Math.sin(k2 * Math.PI) * p.arc;
        this.dir.set(nx - x, ny - y, nz - z).normalize();
        this.q.setFromUnitVectors(this.fwd, this.dir);
        this.m.compose(this.v.set(x, y, z), this.q, this.s);
        this.arrows.setMatrixAt(ai++, this.m);
      } else if (fx) {
        fx.glowTrail(x, y, z, p.col || [1, 0.7, 0.2], 0.9);
        if (Math.random() < 0.5) fx.glowTrail(x, y, z, [1, 1, 1], 0.4);
      }
      p.cx = x; p.cy = y; p.cz = z;
      this.list[w++] = p;
    }
    this.list.length = w;
    this.arrows.count = ai;
    this.arrows.instanceMatrix.needsUpdate = true;
  }
  clear() {
    this.list.length = 0;
    this.arrows.count = 0;
  }
}

// ---------------------------------------------------------------- weather
// A GPU-driven particle volume that follows the camera: rain streaks, snow, drifting petals or leaves.
// Each particle has a fixed seed position inside a box; the shader wraps it around the camera, so there
// is no per-frame CPU work beyond updating three uniforms.
const WEATHER = {
  rain: { n: 3000, box: [70, 34, 70], vel: [-5, -46, -3], size: 20, max: 44, sway: 0.0, col: [0.78, 0.85, 0.95], alpha: 0.3, streak: 1 },
  snow: { n: 1700, box: [70, 30, 70], vel: [-1.2, -3.2, 0.6], size: 5.5, sway: 1.6, col: [1, 1, 1], alpha: 0.85, streak: 0 },
  petals: { n: 520, box: [70, 24, 70], vel: [2.4, -1.5, 0.9], size: 7.5, sway: 2.4, col: [1, 0.42, 0.6], alpha: 0.9, streak: 0, tumble: 1 },
  leaves: { n: 320, box: [70, 24, 70], vel: [3.2, -2.1, 1.2], size: 8, sway: 2.8, col: [0.86, 0.48, 0.16], alpha: 0.9, streak: 0, tumble: 1 },
  // dust and chaff hanging in the sunlight on a dry day
  motes: { n: 380, box: [64, 15, 64], vel: [0.55, 0.1, 0.22], size: 1.5, max: 5, sway: 1.3, col: [1, 0.9, 0.7], alpha: 0.22, streak: 0, glow: 1 },
  embers: { n: 260, box: [60, 22, 60], vel: [0.8, 1.6, 0.3], size: 5, sway: 1.8, col: [1, 0.55, 0.18], alpha: 0.9, streak: 0, glow: 1 },
};
const WVERT = `
attribute vec3 aSeed;
uniform vec3 uCam; uniform vec3 uBox; uniform vec3 uVel; uniform float uTime, uSize, uSway, uScale, uMax;
varying float vFade; varying float vRot; varying float vTint;
void main(){
  vec3 p = aSeed * uBox + uVel * uTime;
  p.x += sin(uTime * (0.6 + aSeed.y) + aSeed.z * 40.0) * uSway;
  p.z += cos(uTime * (0.5 + aSeed.x) + aSeed.y * 40.0) * uSway * 0.7;
  p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
  p.y = mod(aSeed.y * uBox.y + uVel.y * uTime, uBox.y) - 1.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = max(0.5, -mv.z);
  gl_PointSize = min(uMax, uSize * (0.6 + aSeed.x * 0.8) * uScale / d);
  vFade = smoothstep(uBox.x * 0.5, uBox.x * 0.3, d) * smoothstep(2.0, 7.0, d) * smoothstep(-1.0, 0.6, p.y);
  vRot = uTime * (1.0 + aSeed.z * 3.0) + aSeed.x * 6.28;
  vTint = aSeed.z;
}`;
const WFRAG = `
uniform vec3 uColor; uniform float uAlpha, uStreak, uTumble, uGlow;
varying float vFade; varying float vRot; varying float vTint;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float a;
  if (uStreak > 0.5) {
    a = smoothstep(0.03, 0.0, abs(c.x + c.y * 0.1)) * smoothstep(0.5, 0.1, abs(c.y));
  } else if (uTumble > 0.5) {
    float cs = cos(vRot), sn = sin(vRot);
    vec2 r = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
    r.y *= 1.0 + 1.6 * abs(sin(vRot * 0.7));
    a = smoothstep(0.42, 0.3, length(r * vec2(1.0, 1.7)));
  } else {
    a = smoothstep(0.5, 0.1, length(c));
  }
  a *= uAlpha * vFade;
  if (a < 0.01) discard;
  vec3 col = uColor * (0.8 + vTint * 0.4);
  gl_FragColor = uGlow > 0.5 ? vec4(col * a * 2.2, a) : vec4(col, a);
}`;
export class Weather {
  constructor(scene, kind) {
    const W = WEATHER[kind];
    this.kind = W ? kind : null;
    if (!W) return;
    this.scene = scene;
    const seed = new Float32Array(W.n * 3);
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(W.n * 3), 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    this.u = {
      uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...W.box) }, uVel: { value: new THREE.Vector3(...W.vel) },
      uTime: { value: 0 }, uMax: { value: W.max || 22 }, uSize: { value: W.size }, uSway: { value: W.sway }, uScale: { value: 60 },
      uColor: { value: new THREE.Color(...W.col) }, uAlpha: { value: W.alpha }, uStreak: { value: W.streak || 0 }, uTumble: { value: W.tumble || 0 }, uGlow: { value: W.glow || 0 },
    };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: WVERT, fragmentShader: WFRAG, transparent: true, depthWrite: false, blending: W.glow ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 20;
    scene.add(this.points);
  }
  update(dt, camera, viewH) {
    if (!this.kind) return;
    this.u.uTime.value += dt;
    this.u.uCam.value.copy(camera.position);
    this.u.uScale.value = (viewH || 540) / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 0.1;
  }
  dispose() {
    if (!this.kind) return;
    this.scene.remove(this.points);
    this.points.geometry.dispose();
    this.points.material.dispose();
    this.kind = null;
  }
}
