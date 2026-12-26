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
        float tongues = smoothstep(.32,.85,n+.12-vUv.y*.48);
        float fadeY = smoothstep(0.0, 0.12, vUv.y) * pow(max(0.0, 1.0 - vUv.y), 1.4);
        float edge = 1.0 - smoothstep(0.8, 1.0, vFres) * 0.75; // hide the cylinder's silhouette walls
        float a = tongues * fadeY * (.24 + vFres * .42) * edge * min(1.4,uI);
        vec3 c = mix(uColor, vec3(1.0, 1.0, 0.92), tongues * tongues * 0.22);
        gl_FragColor = vec4(c, a);
      }`,
  });
}

export class HeroAura {
  constructor(color) {
    this.group = new THREE.Group();
    this.group.renderOrder = 5;
    const u = { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uI: { value: 0.5 }, uPx: { value: 1 } }; // uPx: the picture's height in pixels against 900 (js/battle.js)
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
      vertexShader: `uniform float uTime, uI, uPx; attribute vec3 seed; varying float vA;
        void main() {
          float ph = fract(seed.x + uTime * (0.28 + seed.y * 0.3));
          float ang = seed.y * 6.2832 + uTime * (0.7 + seed.z) ;
          float r = 0.35 + seed.z * 0.55 + ph * 0.2;
          vec3 p = vec3(cos(ang) * r, ph * 3.3, sin(ang) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vA = (1.0 - ph) * smoothstep(0.0, 0.08, ph) * min(uI, 1.4);
          gl_PointSize = (14.0 + seed.x * 14.0) * (0.6 + 0.4 * uI) * (8.0 / max(1.0, -mv.z)) * 4.0 * uPx;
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
          vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = r > 0.0 ? atan(p.y, p.x) : 0.0;
          float glow = smoothstep(1.0, 0.0, r) * 0.5;
          float ring1 = smoothstep(0.03, 0.0, abs(r - 0.78)) * (0.6 + 0.4 * step(0.5, fract(a * 6.0 / 6.2832 * 4.0 + uTime * 0.25)));
          float ring2 = smoothstep(0.02, 0.0, abs(r - 0.62)) * step(0.35, fract(a * 12.0 / 6.2832 - uTime * 0.4));
          float spokes = smoothstep(0.04, 0.0, abs(fract(a * 8.0 / 6.2832 + uTime * 0.1) - 0.5) * r) * smoothstep(0.62, 0.66, r) * smoothstep(0.8, 0.76, r);
          float v = (glow*.55 + ring1 + ring2 * 0.8 + spokes * 0.6) * min(1.1,uI);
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

// What an officer's class shows round him beyond the ring on the ground.
//  - Strategist: a bagua sigil turning at his feet and paper talismans circling his chest. Both grow brighter
//    and faster as his gauge fills, so the other side can see the great spell coming and ride for him.
//  - Ironclad: a ring of shield plates that rises round the edge of his aura while his Iron Wall stands.
// Other classes carry nothing here (the Rider's streaks and the Commander's great banner live elsewhere).
const TRIGRAMS = '乾兌離震巽坎艮坤';
let SIGIL_TEX = null;
function sigilTexture(font) {
  if (SIGIL_TEX) return SIGIL_TEX;
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const C = S / 2;
  if (g) {
    g.strokeStyle = '#fff'; g.fillStyle = '#fff';
    g.lineWidth = 6; g.beginPath(); g.arc(C, C, C * 0.94, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(C, C, C * 0.62, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(C, C, C * 0.3, 0, Math.PI * 2); g.stroke();
    // the eight trigrams between the rims, their bars and their names
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold ${Math.round(S * 0.07)}px ${font}`;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.save();
      g.translate(C, C); g.rotate(a);
      for (let b = 0; b < 3; b++) {
        const y = -C * (0.42 + b * 0.055), bit = (i >> b) & 1;
        if (bit) g.fillRect(-C * 0.09, y - 4, C * 0.18, 8);
        else { g.fillRect(-C * 0.09, y - 4, C * 0.07, 8); g.fillRect(C * 0.02, y - 4, C * 0.07, 8); }
      }
      g.fillText(TRIGRAMS[i], 0, -C * 0.78);
      g.restore();
    }
    // a taiji at the heart
    g.beginPath(); g.arc(C, C, C * 0.2, -Math.PI / 2, Math.PI / 2); g.arc(C, C + C * 0.1, C * 0.1, Math.PI / 2, -Math.PI / 2, true); g.arc(C, C - C * 0.1, C * 0.1, Math.PI / 2, -Math.PI / 2); g.fill();
  }
  SIGIL_TEX = new THREE.CanvasTexture(c);
  SIGIL_TEX.colorSpace = THREE.SRGBColorSpace;
  return SIGIL_TEX;
}

let TALISMAN_TEX = null;
function talismanTexture(font) {
  if (TALISMAN_TEX) return TALISMAN_TEX;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 160;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#f3e3b0'; g.fillRect(0, 0, 64, 160);
    g.strokeStyle = '#a3241c'; g.lineWidth = 4; g.strokeRect(5, 5, 54, 150);
    g.fillStyle = '#a3241c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold 40px ${font}`;
    g.fillText('勅', 32, 46); g.fillText('令', 32, 108);
  }
  TALISMAN_TEX = new THREE.CanvasTexture(c);
  TALISMAN_TEX.colorSpace = THREE.SRGBColorSpace;
  return TALISMAN_TEX;
}

// Curved lamellar shields with brass rims, a raised boss and a pointed foot.
function ironShield() {
  const pos = [], idx = [], colors = [];
  const row = [[1.21,.39],[1.02,.71],[.86,.75],[-.48,.69],[-.94,.48],[-1.19,.03]];
  for (const [j,[y,w]] of row.entries()) {
    const edge = j===0 || j===row.length-1;
    for (let i=0;i<=10;i++) {
      const u = (i-5)/5;
      const boss = Math.exp(-8*(u*u+y*y));
      pos.push(w*u,y+.08*(1-u*u),.18*(1-u*u)+.22*boss);
      const c = edge || i===0 || i===10 || i===5 ? 0xffcd73 : i%2 ? 0x42546d : 0x2f3a50;
      colors.push(...new THREE.Color(c).toArray());
      if (i&&j) {const n=j*11+i; idx.push(n-12,n-1,n,n-12,n,n-11);}
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export class ClassKit {
  constructor(cls, color, font = 'serif') {
    this.cls = cls;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.col = new THREE.Color(color);
    this.parts = [];
    if (cls === 'mage') {
      this.sigilMat = new THREE.MeshBasicMaterial({ map: sigilTexture(font), color: this.col.clone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, toneMapped: false });
      this.sigil = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), this.sigilMat);
      this.sigil.rotation.x = -Math.PI / 2;
      this.sigil.position.y = 0.1;
      this.sigil.renderOrder = 4;
      this.sigil.frustumCulled = false;
      this.group.add(this.sigil);
      this.tMat = new THREE.MeshBasicMaterial({ map: talismanTexture(font), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
      const geo = new THREE.PlaneGeometry(0.28, 0.7);
      this.talismans = [];
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(geo, this.tMat);
        m.frustumCulled = false;
        this.group.add(m);
        this.talismans.push(m);
      }
      this.spin = 0;
    } else if (cls === 'armor') {
      const geo = ironShield();
      this.wMat = new THREE.MeshStandardMaterial({ vertexColors:true, side:THREE.DoubleSide, metalness:.56, roughness:.4, emissive:this.col.clone(), emissiveIntensity:.11, transparent: true, opacity: 0 });
      this.wMat.forceSinglePass = true;
      this.shields = new THREE.InstancedMesh(geo,this.wMat,24);
      this.shields.frustumCulled = false;
      this.group.add(this.shields);
      this.plate = new THREE.Object3D();
      this.wall = 0;
    }
  }

  // x, z: the officer; gauge: 0..1 of his musou; on: whether he lives and the field shows it;
  // r: his aura radius (for the Ironclad's wall); wallOn: whether his Iron Wall stands
  update(t, dt, x, z, gauge, on, r = 9, wallOn = false) {
    this.group.visible = on;
    if (!on) return;
    if (this.cls === 'mage') {
      const full = gauge >= 1;
      this.spin += dt * (0.4 + gauge * 1.6);
      this.sigil.position.set(x, 0.1, z);
      this.sigil.rotation.z = -this.spin;
      const s = 1 + gauge * 0.6 + (full ? Math.sin(t * 6) * 0.08 : 0);
      this.sigil.scale.set(s, s, 1);
      this.sigilMat.opacity = 0.25 + gauge * 0.55 + (full ? 0.2 + Math.sin(t * 6) * 0.15 : 0);
      this.sigilMat.color.copy(this.col).multiplyScalar(1 + gauge * 0.8);
      const n = this.talismans.length;
      for (let i = 0; i < n; i++) {
        const m = this.talismans[i], a = this.spin * 1.5 + i * Math.PI * 2 / n;
        const R = 1.1 + gauge * 0.5;
        m.position.set(x + Math.cos(a) * R, 1.3 + Math.sin(t * 2.2 + i) * 0.25 + gauge * 0.4, z + Math.sin(a) * R);
        m.rotation.set(0, -a, Math.sin(t * 3 + i) * 0.3);
      }
    } else if (this.cls === 'armor') {
      this.wall += ((wallOn ? 1 : 0) - this.wall) * Math.min(1, dt * 5);
      this.wMat.opacity = this.wall * 0.92;
      const n = this.shields.count;
      this.shields.visible = this.wall > .02;
      if (!this.shields.visible) return;
      for (let i = 0; i < n; i++) {
        const m = this.plate, a = i * Math.PI * 2 / n + t * 0.05;
        m.position.set(x + Math.cos(a) * r, (this.wall - 1) * 2.4 + 1.1, z + Math.sin(a) * r);
        m.rotation.set(.12, Math.PI / 2 - a, 0,'YXZ');
        m.updateMatrix();
        this.shields.setMatrixAt(i,m.matrix);
      }
      this.shields.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    this.group.parent?.remove(this.group);
    for (const c of this.group.children) c.geometry?.dispose();
    this.shields?.dispose();
    this.sigilMat?.dispose(); this.tMat?.dispose(); this.wMat?.dispose();
  }
}
