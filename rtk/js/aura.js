// Battle aura for officers: a rising flame-like energy shell, orbiting embers and a glowing ground sigil,
// all additive and GPU-animated (one time uniform), so it costs almost nothing per frame.
// Intensity: ~0.45 at rest, 1 when the musou gauge is full, up to ~1.8 during a special.
import * as THREE from 'three';

const NOISE = `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return vnoise(p) * 0.6 + vnoise(p * 2.1 + 7.3) * 0.3 + vnoise(p * 4.3 + 1.7) * 0.1; }
`;

function shellMaterial(u, freq, speed, twist) {
  return new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying float vFres;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFres = 1.0 - abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uTime, uI; varying vec2 vUv; varying float vFres;
      ${NOISE}
      void main() {
        float x = vUv.x * ${freq.toFixed(1)} + vUv.y * ${twist.toFixed(2)};
        float n = fbm(vec2(x, vUv.y * 2.2 - uTime * ${speed.toFixed(2)}));
        float tongues = smoothstep(0.28, 0.85, n + (1.0 - vUv.y) * 0.6 - vUv.y * 0.2);
        float fadeY = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - vUv.y, 1.4);
        float edge = 1.0 - smoothstep(0.8, 1.0, vFres) * 0.75; // hide the cylinder's silhouette walls
        float a = tongues * fadeY * (0.5 + vFres * 0.4) * edge * uI * 1.25;
        vec3 c = mix(uColor, vec3(1.0, 1.0, 0.92), tongues * tongues * 0.22);
        gl_FragColor = vec4(c * a, a);
      }`,
  });
}

export class HeroAura {
  constructor(color) {
    this.group = new THREE.Group();
    this.group.renderOrder = 5;
    const u = { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uI: { value: 0.5 } };
    this.u = u;
    // two counter-rotating flame shells
    const g1 = new THREE.CylinderGeometry(0.62, 0.78, 2.9, 28, 1, true);
    g1.translate(0, 1.45, 0);
    const g2 = new THREE.CylinderGeometry(0.48, 0.62, 2.3, 24, 1, true);
    g2.translate(0, 1.15, 0);
    this.outer = new THREE.Mesh(g1, shellMaterial(u, 7, 1.25, 1.6));
    this.inner = new THREE.Mesh(g2, shellMaterial(u, 5, 1.8, -2.2));
    for (const m of [this.outer, this.inner]) { m.frustumCulled = false; m.renderOrder = 5; this.group.add(m); }
    // embers spiralling up
    const N = 44;
    const seed = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    pg.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    this.embers = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTime, uI; attribute vec3 seed; varying float vA;
        void main() {
          float ph = fract(seed.x + uTime * (0.28 + seed.y * 0.3));
          float ang = seed.y * 6.2832 + uTime * (0.7 + seed.z) ;
          float r = 0.35 + seed.z * 0.55 + ph * 0.2;
          vec3 p = vec3(cos(ang) * r, ph * 3.3, sin(ang) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vA = (1.0 - ph) * smoothstep(0.0, 0.08, ph) * min(uI, 1.4);
          gl_PointSize = (14.0 + seed.x * 14.0) * (0.6 + 0.4 * uI) * (8.0 / max(1.0, -mv.z)) * 4.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uColor; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vA;
          gl_FragColor = vec4(mix(uColor, vec3(1.0), smoothstep(0.25, 0.0, d) * 0.7) * a, a);
        }`,
    }));
    this.embers.frustumCulled = false;
    this.group.add(this.embers);
    // ground sigil: soft disc + two rotating rune rings
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 uColor; uniform float uTime, uI; varying vec2 vUv;
        void main() {
          vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float glow = smoothstep(1.0, 0.0, r) * 0.5;
          float ring1 = smoothstep(0.03, 0.0, abs(r - 0.78)) * (0.6 + 0.4 * step(0.5, fract(a * 6.0 / 6.2832 * 4.0 + uTime * 0.25)));
          float ring2 = smoothstep(0.02, 0.0, abs(r - 0.62)) * step(0.35, fract(a * 12.0 / 6.2832 - uTime * 0.4));
          float spokes = smoothstep(0.04, 0.0, abs(fract(a * 8.0 / 6.2832 + uTime * 0.1) - 0.5) * r) * smoothstep(0.62, 0.66, r) * smoothstep(0.8, 0.76, r);
          float v = (glow + ring1 + ring2 * 0.8 + spokes * 0.6) * uI;
          gl_FragColor = vec4(uColor * v, v);
        }`,
    }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.05;
    disc.renderOrder = 4;
    this.disc = disc;
    this.group.add(disc);
  }

  setColor(c) { this.u.uColor.value.set(c); }

  // big: mounted officers get a wider, taller aura; shells false hides the flame column (a duel close-up has its own effects)
  update(t, x, y, z, intensity, big = false, shells = true) {
    this.u.uTime.value = t;
    this.outer.visible = this.inner.visible = shells;
    this.u.uI.value += (intensity - this.u.uI.value) * 0.08;
    this.group.position.set(x, y, z);
    const s = big ? 1.5 : 1;
    this.outer.scale.set(s, big ? 1.35 : 1, s);
    this.inner.scale.set(s, big ? 1.35 : 1, s);
    this.embers.scale.set(s, big ? 1.3 : 1, s);
    this.disc.scale.setScalar(big ? 1.35 : 1);
    this.outer.rotation.y = t * 0.35;
    this.inner.rotation.y = -t * 0.5;
  }

  dispose() {
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    this.group.parent?.remove(this.group);
  }
}

// An officer's circle of influence on the ground (see js/classes.js): a ring in the class colour with the
// aura's own sign round the rim, so who stands inside it can be read at a glance from the battle camera.
// One texture per class, drawn white and tinted by the material; scaled to the aura's radius in metres.
const RING_TEX = new Map();
function ringTexture(zh, font) {
  const key = zh + '|' + font;
  if (RING_TEX.has(key)) return RING_TEX.get(key);
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const C = S / 2;
  if (g) {
    // the faintest wash inside, so the ground it covers reads as one place
    const wash = g.createRadialGradient(C, C, C * 0.2, C, C, C * 0.97);
    wash.addColorStop(0, 'rgba(255,255,255,0)');
    wash.addColorStop(0.75, 'rgba(255,255,255,0.05)');
    wash.addColorStop(1, 'rgba(255,255,255,0.16)');
    g.fillStyle = wash;
    g.beginPath(); g.arc(C, C, C * 0.97, 0, Math.PI * 2); g.fill();
    // the rim: a bright line with a soft glow
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 14;
    g.beginPath(); g.arc(C, C, C * 0.95, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 5;
    g.beginPath(); g.arc(C, C, C * 0.95, 0, Math.PI * 2); g.stroke();
    // a dashed band inside it, broken where the signs stand
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI / 2 + 0.24;
      for (let k = 0; k < 6; k++) {
        const a = a0 + k * 0.19;
        g.beginPath(); g.arc(C, C, C * 0.86, a, a + 0.11); g.stroke();
      }
    }
    // the aura's sign at the four quarters
    g.fillStyle = '#fff';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold ${Math.round(S * 0.085)}px ${font}`;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      g.save();
      g.translate(C + Math.cos(a) * C * 0.86, C + Math.sin(a) * C * 0.86);
      g.rotate(a + Math.PI / 2);
      g.fillText(zh, 0, 0);
      g.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  RING_TEX.set(key, tex);
  return tex;
}

export class AuraRing {
  constructor(zh, color, font = 'serif') {
    this.mat = new THREE.MeshBasicMaterial({ map: ringTexture(zh, font), color: new THREE.Color(color), transparent: true, depthWrite: false, opacity: 0.6, toneMapped: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.renderOrder = 3;
    this.mesh.frustumCulled = false;
  }

  set(zh, color, font = 'serif') { this.mat.map = ringTexture(zh, font); this.mat.color.set(color); this.mat.needsUpdate = true; }

  // r: radius in metres; k: how strongly it shows (0 hides it); spin: radians
  update(x, z, r, k, spin) {
    this.mesh.visible = k > 0.01;
    this.mesh.position.set(x, 0.08, z);
    this.mesh.scale.set(r, r, 1);
    this.mesh.rotation.z = spin;
    this.mat.opacity = k;
  }

  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.mesh.parent?.remove(this.mesh); }
}
