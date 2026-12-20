// Asset loading with caching and graceful fallback: every consumer must keep working
// (with procedural art) when a file is missing or fails to load.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader();
const hdrLoader = new RGBELoader();
const cache = new Map();

// The day sky's sun is 61,184 times as bright as white at its brightest pixel, a hair under the 65,504 ceiling of the
// half-float buffers the GPU draws into. A smooth metal or the water reflecting it, a few effects added on top, or a
// GPU that shades at half precision (common on tablets and laptops) runs past the ceiling to infinity, and the next
// blend turns infinity into NaN, which the bloom spreads into a black block. No pixel is let above CAP: what is cut
// off is spread over a small disc round it, so the sky gives the same light, only from a sun a few degrees wide.
// (Only the lighting reads these skies; none is drawn as a visible background.)
export function tameSky(t, CAP = 2048) {
  const img = t?.image, d = img?.data;
  if (!d || !img.width || !img.height) return 0;
  const W = img.width, H = img.height, half = d instanceof Uint16Array, U = THREE.DataUtils;
  const get = half ? (i) => U.fromHalfFloat(d[i]) : (i) => d[i];
  const put = half ? (i, v) => { d[i] = U.toHalfFloat(v); } : (i, v) => { d[i] = v; };
  const share = (y) => Math.cos(((y + 0.5) / H - 0.5) * Math.PI); // a row's share of the sphere
  let first = 0;
  // (the sun is a few neighbouring pixels: their discs overlap, so spread again until nothing is over CAP)
  for (let pass = 0; pass < 16; pass++) {
    const hot = [];
    for (let p = 0; p < W * H; p++) {
      const m = Math.max(get(4 * p), get(4 * p + 1), get(4 * p + 2));
      if (m > CAP) hot.push(p);
    }
    if (!pass) first = hot.length;
    if (!hot.length) break;
    for (const p of hot) {
      const r = get(4 * p), g = get(4 * p + 1), b = get(4 * p + 2), m = Math.max(r, g, b);
      if (m <= CAP) continue;
      const k = CAP / m, ex = [r * (1 - k), g * (1 - k), b * (1 - k)];
      put(4 * p, r * k); put(4 * p + 1, g * k); put(4 * p + 2, b * k);
      // a disc big enough that each pixel in it takes at most a quarter of CAP
      const R = Math.ceil(Math.sqrt((m - CAP) / (CAP / 4) / Math.PI)) + 1, x0 = p % W, y0 = Math.floor(p / W), disc = [];
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        if ((x || y) && x * x + y * y <= R * R && y0 + y >= 0 && y0 + y < H) disc.push((y0 + y) * W + ((x0 + x) % W + W) % W);
      }
      const w0 = share(y0);
      for (const q of disc) {
        const f = w0 / share(Math.floor(q / W)) / disc.length;
        for (let c = 0; c < 3; c++) put(4 * q + c, get(4 * q + c) + ex[c] * f);
      }
    }
  }
  if (first) {
    for (let i = 0; i < W * H * 4; i++) if ((i & 3) !== 3 && get(i) > CAP) put(i, CAP);
    t.needsUpdate = true;
  }
  return first;
}

function once(key, fn) {
  if (!cache.has(key)) cache.set(key, fn().catch((e) => { console.warn('asset failed', key, e?.message || e); return null; }));
  return cache.get(key);
}

export const Assets = {
  manifest: null,

  async loadManifest(url = 'assets/manifest.json') {
    try {
      const r = await fetch(url);
      this.manifest = r.ok ? await r.json() : {};
    } catch (e) {
      this.manifest = {};
    }
    return this.manifest;
  },

  gltf(url) {
    return once('gltf:' + url, () => gltfLoader.loadAsync(url));
  },

  // Clone a (possibly skinned) scene so it can be instanced many times.
  async instance(url) {
    const g = await this.gltf(url);
    if (!g) return null;
    return { scene: SkeletonUtils.clone(g.scene), animations: g.animations };
  },

  texture(url, { srgb = true, repeat = null } = {}) {
    return once('tex:' + url + srgb, async () => {
      const t = await texLoader.loadAsync(url);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 8;
      if (repeat) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeat[0], repeat[1]);
      }
      return t;
    });
  },

  // PBR set: {diff, nor, arm|rough} relative URLs -> MeshStandardMaterial params
  async pbr(set, repeat = [1, 1]) {
    if (!set) return null;
    const [map, normalMap, arm] = await Promise.all([
      set.diff ? this.texture(set.diff, { repeat }) : null,
      set.nor ? this.texture(set.nor, { srgb: false, repeat }) : null,
      set.arm || set.rough ? this.texture(set.arm || set.rough, { srgb: false, repeat }) : null,
    ]);
    if (!map) return null;
    return { map, normalMap, roughnessMap: arm, aoMap: set.arm ? arm : null, metalnessMap: set.arm ? arm : null };
  },

  hdr(url) {
    return once('hdr:' + url, async () => {
      const t = await hdrLoader.loadAsync(url);
      t.mapping = THREE.EquirectangularReflectionMapping;
      tameSky(t);
      return t;
    });
  },

  // HDR -> prefiltered environment map for PBR lighting.
  async envFromHdr(renderer, url) {
    const t = await this.hdr(url);
    if (!t) return null;
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromEquirectangular(t).texture;
    pm.dispose();
    return env;
  },

  async audioBuffer(ctx, url) {
    return once('aud:' + url, async () => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      return ctx.decodeAudioData(await r.arrayBuffer());
    });
  },
};
