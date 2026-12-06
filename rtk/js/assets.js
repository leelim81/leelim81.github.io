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
