// Environment assets (CC0 Poly Haven textures/HDRIs, Kenney painted skies) and the shader
// patches that use them. Everything degrades to the procedural look if loading fails.
import * as THREE from 'three';
import { Assets } from './assets.js';

const A = (p) => new URL('../assets/' + p, import.meta.url).href;
export const Env = { ready: false, tex: {}, hdr: {}, sky: {}, arch: {}, trees: {} };

const SETS = {
  grass: ['forrest_ground_01', ['diff', 'nor_gl', 'arm']],
  dirt: ['dirt_floor', ['diff', 'nor_gl', 'arm']],
  mud: ['brown_mud_02', ['diff', 'nor_gl']],
  wall: ['clay_block_wall', ['diff', 'nor_gl']],
  roof: ['roof_09', ['diff', 'nor_gl']],
  wood: ['weathered_planks', ['diff', 'nor_gl']],
  plaster: ['white_plaster_02', ['diff']],
};

// After the graphics card drops and restores the WebGL context: the prefiltered sky lights are gone from the card.
// Build them again from the loaded HDR images (kept in memory) and note old -> new in `swap` (js/engine.js).
const HDRS = [['day', 'day_1k.hdr'], ['golden', 'golden_1k.hdr'], ['overcast', 'overcast_1k.hdr']];
export async function rebuildEnvironment(renderer, swap) {
  for (const [k, f] of HDRS) {
    const old = Env.hdr[k];
    if (!old) continue;
    const e = await Assets.envFromHdr(renderer, A('hdri/' + f));
    if (e) { Env.hdr[k] = e; swap.set(old, e); }
  }
}

export async function loadEnvironment(renderer, onProgress = () => {}) {
  const jobs = [];
  let n = 0;
  const total = Object.values(SETS).reduce((a, s) => a + s[1].length, 0) + 5;
  const step = (x) => { onProgress(++n / total); return x; };
  for (const [key, [dir, maps]] of Object.entries(SETS)) {
    Env.tex[key] = {};
    for (const m of maps) {
      jobs.push(Assets.texture(A(`textures/${dir}/${m}.jpg`), { srgb: m === 'diff' }).then(step).then((t) => {
        if (!t) return;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        Env.tex[key][m === 'nor_gl' ? 'nor' : m] = t;
      }));
    }
  }
  for (const [k, f] of [['day', 'day.jpg'], ['morning', 'morning.jpg']]) {
    jobs.push(Assets.texture(A('sky/' + f)).then(step).then((t) => { if (t) { t.mapping = THREE.EquirectangularReflectionMapping; Env.sky[k] = t; } }));
  }
  for (const [k, f] of HDRS) {
    jobs.push(Assets.envFromHdr(renderer, A('hdri/' + f)).then(step).then((e) => { if (e) Env.hdr[k] = e; }));
  }
  // Han architecture from 0 A.D. (CC BY-SA 3.0, Wildfire Games) for siege backdrops
  for (const k of ['han_wall_gate_struct', 'han_wall_long', 'han_wall_tower', 'han_fortress', 'han_great_tower']) {
    jobs.push(Assets.gltf(A(`models/zeroad/${k}.glb`)).then((g) => {
      if (!g) return;
      g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      Env.arch[k.replace('han_', '')] = g.scene;
    }));
  }
  // Quaternius Ultimate Nature trees (CC0) for battlefield edges
  for (const k of ['PineTree_1', 'PineTree_3', 'CommonTree_1', 'CommonTree_3', 'Willow_1']) {
    jobs.push(Assets.gltf(A(`models/nature/${k}.glb`)).then((g) => { if (g) Env.trees[k] = g.scene; }));
  }
  await Promise.all(jobs);
  Env.ready = !!(Env.tex.grass?.diff && Env.hdr.day);
  return Env.ready;
}

// Common GLSL: world position varying + cheap value noise.
const NOISE = `
  float eh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float en(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(eh(i),eh(i+vec2(1,0)),f.x), mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x), f.y); }
  float ef(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*en(p); p*=2.1; a*=0.5;} return s; }
  // (each finer layer turned against the one before: with all four along the axes a patch of mud had ruled edges)
  float em(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*en(p); p=mat2(1.68,1.26,-1.26,1.68)*p; a*=0.5;} return s; }`;

function worldVarying(sh) {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
    .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
      vWN = normalize(mat3(modelMatrix) * objectNormal);`);
}

// Battlefield ground: grass with dirt/mud patches and a winding path, all in world space.
// wear (optional): the Battlefield's `wear` (see field.js), a painted map of the ground's centre (half-size hx by hz)
// whose colour is laid over the ground by its amount, and under which grass gives way to bare earth
export function groundMaterial(wear = null) {
  const G = Env.tex.grass, D = Env.tex.dirt, M = Env.tex.mud;
  const mat = new THREE.MeshStandardMaterial({ map: G.diff, normalMap: G.nor, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(0.9, 0.9) });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tDirt: { value: D.diff }, tDirtN: { value: D.nor }, tMud: { value: M.diff }, tMudN: { value: M.nor }, tGrassN: { value: G.nor } });
    if (wear) Object.assign(sh.uniforms, { tWear: { value: wear.texs[0] }, tWear2: { value: wear.texs[1] }, uWearMix: wear.mix, uWearHalf: { value: new THREE.Vector2(wear.hx, wear.hz) } });
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D tDirt, tDirtN, tMud, tMudN, tGrassN; varying vec3 vWP; varying vec3 vWN;
        ${wear ? 'uniform sampler2D tWear, tWear2; uniform float uWearMix; uniform vec2 uWearHalf;' + wear.glsl : ''}
        ${NOISE}
        float groundMask(out float mud){
          float n = ef(vWP.xz * 0.03);
          float path = 1.0 - smoothstep(2.0, 5.5, abs(vWP.z - sin(vWP.x * 0.03) * 6.0));
          float dirt = max(smoothstep(0.56, 0.7, n), path * 0.95);
          mud = smoothstep(0.6, 0.76, em(vWP.xz * 0.05 + 11.0)) * (1.0 - path);
          return dirt;
        }`)
      .replace('#include <map_fragment>', `
        vec2 guv = vWP.xz / 2.0;
        float mudK; float dirtK = groundMask(mudK);
        ${wear ? `vec2 wuv = vec2(vWP.x / (2.0 * uWearHalf.x) + 0.5, 0.5 - vWP.z / (2.0 * uWearHalf.y));
        vec4 wearC = wearOf(mix(texture2D(tWear, wuv).rgb, texture2D(tWear2, wuv).rgb, uWearMix) * step(abs(vWP.x), uWearHalf.x) * step(abs(vWP.z), uWearHalf.y));
        dirtK = max(dirtK, wearC.a * 0.92);` : ''}
        vec4 gC = texture2D(map, guv * 1.0);
        vec4 gC2 = texture2D(map, guv * 0.27 + 0.37);
        gC.rgb = mix(gC.rgb, gC2.rgb, 0.35);
        float lush = smoothstep(0.35, 0.65, ef(vWP.xz * 0.018 + 3.0));
        gC.rgb *= mix(vec3(0.78, 0.83, 0.67), vec3(0.46, 0.71, 0.57), lush);
        vec3 dC = texture2D(tDirt, vWP.xz / 2.07).rgb * vec3(0.92, 0.86, 0.76);
        // (wet earth: as it comes the mud is a seventh as bright as the bare earth and read as a hole, or a shadow of nothing)
        // (two sizes of it laid over each other, or the tile shows as a grid from the battle camera's height)
        vec3 mT = mix(texture2D(tMud, vWP.xz / 2.3).rgb, texture2D(tMud, vWP.zx / 6.1 + 0.37).rgb, 0.5);
        // (and greyer than the bare earth: red-brown mud read as old blood on a field where nobody had fought)
        vec3 mC = mix(mT * vec3(1.9, 1.95, 1.9), dC * vec3(0.5, 0.52, 0.52), 0.6) * vec3(0.8, 1.0, 1.12);
        vec3 col = mix(gC.rgb, dC, dirtK);
        col = mix(col, mC, mudK * 0.85);
        // Larger areas of shadow break up the repeated ground material beyond the melee.
        col *= (.80 + .33 * ef(vWP.xz * .11)) * (.76 + .32 * smoothstep(.24,.7,ef(vWP.xz*.027)));
        ${wear ? 'col = mix(col, wearC.rgb, wearC.a * 0.7);' : ''}
        diffuseColor.rgb *= col;`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nG = texture2D(tGrassN, guv).xyz;
        vec3 nD = texture2D(tDirtN, vWP.xz / 2.07).xyz;
        vec3 nM = texture2D(tMudN, vWP.xz / 2.3).xyz;
        vec3 mapN = mix(mix(nG, nD, dirtK), nM, mudK * 0.85) * 2.0 - 1.0;
        mapN.xy *= normalScale;
        mat3 tbnW = getTangentFrame(-vViewPosition, normal, guv);
        normal = normalize(tbnW * mapN);`);
  };
  mat.customProgramCacheKey = () => (wear ? 'ground-pbr-wear' : 'ground-pbr');
  return mat;
}

// World-space ("box") texture projection for merged architecture without good UVs.
export function triplanar(mat, set, scale = 1, tint = null) {
  if (!set?.diff) return mat;
  const m = mat.clone();
  m.map = set.diff;
  m.normalMap = set.nor || null;
  if (tint) m.color.set(tint); else m.color.set(0xffffff);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTriScale = { value: scale };
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTriScale; varying vec3 vWP; varying vec3 vWN;
        vec2 triUV(){ vec3 n = abs(vWN); return (n.y > 0.6 ? vWP.xz : (n.x > n.z ? vWP.zy : vWP.xy)) * uTriScale; }`)
      .replace('#include <map_fragment>', `diffuseColor *= texture2D(map, triUV());`)
      .replace('#include <normal_fragment_maps>', m.normalMap ? `
        vec3 mapN = texture2D(normalMap, triUV()).xyz * 2.0 - 1.0;
        mapN.xy *= normalScale * 0.6;
        mat3 tbnW = getTangentFrame(-vViewPosition, normal, triUV());
        normal = normalize(tbnW * mapN);` : '');
  };
  m.customProgramCacheKey = () => 'tri' + (m.normalMap ? 'n' : '') + scale;
  return m;
}

// Painted equirect sky (Kenney) on a back-facing sphere, rotated so its sun lines up with the light.
export function paintedSky(tex, sunDir) {
  const geo = new THREE.SphereGeometry(1400, 48, 24);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1;
  // The painted sun sits at u≈0.913, ~50° up; SphereGeometry puts u=0 at -X and u=0.25 at +Z.
  const phi = 0.913 * Math.PI * 2;
  const skyAz = Math.atan2(Math.sin(phi), -Math.cos(phi));
  const lightAz = Math.atan2(sunDir[2], sunDir[0]);
  mesh.rotation.y = skyAz - lightAz;
  return mesh;
}

// Water is a near-mirror, and a mirror's image of the sun is hundreds of times brighter than white: the glow made a
// white block of it as wide as an army, in the rain too. The glint keeps its colour and place, and levels off below `cap`.
export function capGlint(sh, cap) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    {
      vec3 dS = reflectedLight.directSpecular, iS = reflectedLight.indirectSpecular;
      const float cap = ${cap.toFixed(2)};
      reflectedLight.directSpecular = dS * (cap / (cap + max(dS.r, max(dS.g, dS.b))));
      reflectedLight.indirectSpecular = iS * (cap / max(cap, max(iS.r, max(iS.g, iS.b))));
    }`);
}
