import * as THREE from 'three';
import { makeNoise2D, fbm, shade } from './util.js';

export const BRUSH = "'Ma Shan Zheng','Brush More','Brush Hant More','Noto Serif TC','STKaiti','KaiTi','Kaiti SC','Noto Serif SC','Songti SC',serif";

const bannerCache = new Map();
export function bannerTexture(fac, char) {
  const key = fac.id + char;
  if (bannerCache.has(key)) return bannerCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = fac.color;
  g.fillRect(0, 0, 256, 160);
  const gr = g.createLinearGradient(0, 0, 256, 160);
  gr.addColorStop(0, 'rgba(255,255,255,0.12)');
  gr.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 160);
  // jagged border (flame teeth)
  g.fillStyle = shade(fac.color2 || '#ffffff', 0.1);
  for (let x = 0; x < 256; x += 16) {
    g.beginPath();
    g.moveTo(x, 160);
    g.lineTo(x + 8, 146);
    g.lineTo(x + 16, 160);
    g.fill();
  }
  g.fillRect(0, 0, 256, 8);
  g.fillRect(248, 0, 8, 160);
  g.beginPath();
  g.arc(140, 78, 56, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.fill();
  g.fillStyle = '#111';
  g.font = `bold 92px ${BRUSH}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(char, 140, 82);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  bannerCache.set(key, t);
  return t;
}
export function clearBannerCache() {
  for (const t of bannerCache.values()) t.dispose();
  bannerCache.clear();
}

let grassTex = null;
export function grassTexture() {
  if (grassTex) return grassTex;
  const N = 512;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const img = g.createImageData(N, N);
  const n1 = makeNoise2D(11), n2 = makeNoise2D(23);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // tileable via torus mapping
      const a = (x / N) * Math.PI * 2, b = (y / N) * Math.PI * 2;
      const u = Math.cos(a) * 1.6, v = Math.sin(a) * 1.6, w = Math.cos(b) * 1.6, z = Math.sin(b) * 1.6;
      const f = fbm(n1, u + w * 0.7, v + z * 0.7, 4) * 0.5 + 0.5;
      const d = n2(u * 6 + w * 3, v * 6 + z * 3) * 0.5 + 0.5;
      const i = (y * N + x) * 4;
      const k = 0.75 + f * 0.35 + (d - 0.5) * 0.25;
      img.data[i] = 98 * k;
      img.data[i + 1] = 128 * k;
      img.data[i + 2] = 62 * k;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // blade strokes
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * N, y = Math.random() * N;
    const l = 3 + Math.random() * 6;
    g.strokeStyle = Math.random() > 0.5 ? 'rgba(150,175,80,0.35)' : 'rgba(40,62,25,0.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (Math.random() - 0.5) * 2, y - l);
    g.stroke();
  }
  grassTex = new THREE.CanvasTexture(c);
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.colorSpace = THREE.SRGBColorSpace;
  grassTex.anisotropy = 8;
  return grassTex;
}

export function skyMaterial(preset) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(preset.top) },
      uHorizon: { value: new THREE.Color(preset.horizon) },
      uBottom: { value: new THREE.Color(preset.bottom || preset.horizon) },
      uSun: { value: new THREE.Color(preset.sunColor) },
      uSunDir: { value: new THREE.Vector3(...preset.sunDir).normalize() },
      uCloud: { value: new THREE.Color(preset.cloud || '#ffffff') },
      uCover: { value: preset.cover ?? 0.45 },
      uTime: { value: 0 },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = vec4(p.xy, p.w * 0.99999, p.w); }`,
    fragmentShader: `
      uniform vec3 uTop, uHorizon, uBottom, uSun, uSunDir, uCloud; uniform float uCover, uTime;
      varying vec3 vDir;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=0.5;} return s; }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = mix(uHorizon, uTop, pow(smoothstep(0.0, 0.7, y), 0.7));
        col = mix(uBottom, col, smoothstep(-0.15, 0.02, y));
        float sd = max(dot(d, uSunDir), 0.0);
        col += uSun * (pow(sd, 900.0) * 30.0 + pow(sd, 12.0) * 0.35 + pow(sd, 3.0) * 0.12);
        if (y > 0.0) {
          vec2 uv = d.xz / (y + 0.12) * 1.6 + vec2(uTime * 0.01, 0.0);
          float c = fbm(uv);
          c = smoothstep(1.0 - uCover, 1.0 - uCover + 0.35, c);
          vec3 cc = mix(uCloud * 0.75, uCloud * 1.15 + uSun * 0.25 * pow(sd, 4.0), fbm(uv * 1.7 + 3.0));
          col = mix(col, cc, c * smoothstep(0.0, 0.18, y) * 0.9);
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// `air`: what the hour's light makes of dust, which is only as bright as what falls on it (white when not given).
export const TIMES = {
  dawn: { top: '#3d5f95', horizon: '#f2b07a', bottom: '#8a7a6a', sunColor: '#ffb070', sunDir: [-0.7, 0.18, -0.6], sun: '#ffc48a', sunI: 2.6, hemiSky: '#9fb4d8', hemiGround: '#5a4a38', hemiI: 0.9, fog: '#d8a988', cloud: '#ffd8c0', exposure: 1.05, cover: 0.42 },
  day: { top: '#2f65b8', horizon: '#bcd4ea', bottom: '#8a8f86', sunColor: '#fff3da', sunDir: [0.5, 0.56, -0.5], sun: '#fff0d6', sunI: 3.1, hemiSky: '#bcd4ff', hemiGround: '#6a5a40', hemiI: 1.0, fog: '#b9cbdc', cloud: '#ffffff', exposure: 1.0, cover: 0.48 },
  dusk: { top: '#2a2350', horizon: '#ee7a4a', bottom: '#5a3a3a', sunColor: '#ff7a3a', sunDir: [0.75, 0.12, -0.55], sun: '#ff9a5a', sunI: 2.5, hemiSky: '#8a74b0', hemiGround: '#4a3028', hemiI: 0.8, fog: '#c47a62', cloud: '#ffb08a', exposure: 1.1, cover: 0.5 },
  // a moonlit night: the "sun" is the moon, cold and low, and the land stays readable (day for night)
  night: { top: '#060a18', horizon: '#1b2946', bottom: '#0b0f18', sunColor: '#cfdcff', sunDir: [-0.45, 0.5, -0.6], sun: '#9db4ff', sunI: 1.7, hemiSky: '#6176a8', hemiGround: '#221f28', hemiI: 1.05, fog: '#131b2e', cloud: '#27324c', exposure: 0.9, cover: 0.32, env: 0.12, air: [0.14, 0.17, 0.3] },
  storm: { top: '#3a4250', horizon: '#8d939c', bottom: '#4a4c4e', sunColor: '#c8d0e0', sunDir: [0.3, 0.6, -0.5], sun: '#c9d3e6', sunI: 1.6, hemiSky: '#9aa6ba', hemiGround: '#4a4a44', hemiI: 1.1, fog: '#8b929b', cloud: '#a8b0bc', exposure: 1.1, cover: 0.8, air: [0.72, 0.77, 0.84] },
};
