// How one frame is put together: the 3D scene, a cleaner, the glow, the tone curve (three's OutputPass), smooth edges
// where the chip needs them done by hand, and the grade (js/engine.js).
//
// Only the scene is drawn with several samples a pixel, into a picture of its own that is cleared first. Every pass
// after it writes a whole new picture and never adds to an old one. Two reasons:
//   1. The Adreno chip of an ARM Surface (Snapdragon X, SQ1 to SQ3), through Chrome's and Edge's Direct3D, loses tiles
//      of a multisampled picture that is drawn onto again without being cleared: black patches over the 3D view (the
//      owner's Surface, 20 and 26 December 2026). EffectComposer gives every pass such a picture, and the bloom draws
//      onto the last one. There the scene is drawn with one sample as well (`tileShy`), and a pass smooths the edges.
//   2. It is less work on every device: the passes after the scene had four samples a pixel and a depth buffer each.
import * as THREE from 'three';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

/** The graphics chip's own name for itself, or '' where the browser keeps it back. */
export function chipName(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  } catch (e) { return ''; }
}
/** An Adreno chip driven through Direct3D: Windows on ARM. (An Android phone's Adreno goes through OpenGL or Vulkan.) */
export const tileShy = (name) => /adreno|qualcomm|snapdragon|microsoft sq\d/i.test(name) && /direct3d|d3d\d/i.test(name);
/** That name cut down to what a player can read: "Adreno X1-85 (Direct3D 11)". */
export function chipShort(name) {
  const api = /direct3d ?(\d+)|d3d(\d+)/i.exec(name), via = api ? `Direct3D ${api[1] || api[2]}` : /metal/i.test(name) ? 'Metal' : /vulkan/i.test(name) ? 'Vulkan' : /opengl/i.test(name) ? 'OpenGL' : '';
  const parts = /^ANGLE \((.*)\)$/.exec(name)?.[1].split(', ');
  // (over Vulkan, as on some Linux PCs, the chip stands in brackets after the version: "Vulkan 1.3.0 (AMD Radeon ... (0x1435))")
  const said = parts ? parts[1] || parts[0] : name, s = (/^Vulkan [\d.]+ \((.*)\)$/.exec(said)?.[1] || said).replace(/^ANGLE Metal Renderer: /, '').replace(/\((TM|R)\)/gi, '').replace(/\(0x[0-9a-f]+\)/gi, '').replace(/ ?(Direct3D|OpenGL|Vulkan).*$/i, '').replace(/^Qualcomm\s+/i, '').replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, 48).trim() + (via ? ` (${via})` : '') : '';
}

// Cleans the 3D picture before the bloom: a value that is not a finite number becomes one (+Inf to the cap) and the rest
// is clamped to 0..48. Stacked additive effects and mirror-bright glints can overflow the half-float buffer to Inf, and
// Inf turns to NaN the moment it is blended or filtered. The bloom blurs through five shrinking copies of the picture,
// so ONE NaN pixel comes out as a black rectangle most of the screen wide.
// The test reads the bit pattern, not isnan() or a comparison: Direct3D shader compilers (Chrome and Edge on Windows)
// build shaders as if no value were ever NaN and may drop both, which let the NaN through there (the owner's
// Surface Pro, 20 December 2026: the battlefield black behind the HUD, a strip of it still showing at one edge).
// A pixel that is lost (NaN or -Inf in it) takes the colour round it: the mean of the nearest ring of eight that has a
// good one, out to 64 pixels. Painted black, as it was until 26 December, a chip that breaks a whole patch of pixels
// showed a black patch. It is black only where nothing near it is any better.
export const SanitizeShader = {
  name: 'clean',
  uniforms: { tDiffuse: { value: null } },
  vertexShader: QUAD,
  fragmentShader: `uniform highp sampler2D tDiffuse; varying vec2 vUv;
    const highp uint EXP = 0x7f800000u;
    // (+Inf has no bits under the exponent and no sign: too bright to count, but not lost)
    bool lost(highp float x) { highp uint b = floatBitsToUint(x); return (b & EXP) == EXP && (b & 0x807fffffu) != 0u; }
    bool gone(highp vec4 c) { return lost(c.r) || lost(c.g) || lost(c.b); }
    float fix(highp float x, float top) { return (floatBitsToUint(x) & EXP) == EXP ? top : clamp(x, 0.0, top); }
    vec3 tame(highp vec4 c) { return vec3(fix(c.r, 48.0), fix(c.g, 48.0), fix(c.b, 48.0)); }
    void main() {
      // (texelFetch: a filtered read takes the neighbours in at weight 0, and 0 times NaN is NaN)
      ivec2 at = ivec2(gl_FragCoord.xy), hi = textureSize(tDiffuse, 0) - 1;
      highp vec4 c = texelFetch(tDiffuse, at, 0);
      if (!gone(c)) { gl_FragColor = vec4(tame(c), lost(c.a) ? 1.0 : fix(c.a, 1.0)); return; }
      vec4 sum = vec4(0.0);
      for (int r = 1; r <= 64 && sum.a == 0.0; r *= 2) {
        for (int i = 0; i < 9; i++) {
          if (i == 4) continue;
          highp vec4 n = texelFetch(tDiffuse, clamp(at + r * ivec2(i % 3 - 1, i / 3 - 1), ivec2(0), hi), 0);
          if (!gone(n)) sum += vec4(tame(n), 1.0);
        }
      }
      gl_FragColor = vec4(sum.rgb / max(sum.a, 1.0), 1.0);
    }`,
};

/** The scene, drawn into a cleared picture of its own (`target`), with `samples` samples a pixel. */
export class ScenePass extends Pass {
  constructor(scene, camera, w, h, samples) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.needsSwap = false;
    this.target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, resolveDepthBuffer: false });
    this.target.texture.name = 'scene';
  }
  setSize(w, h) { this.target.setSize(w, h); }
  render(renderer) {
    // (three draws the shadows first, into pictures of their own, and clears this one after them when autoClear is on.
    // Cleared here, before the shadows, it would be left and come back to: a picture drawn onto again)
    const auto = renderer.autoClear;
    renderer.autoClear = true;
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.autoClear = auto;
  }
  dispose() { this.target.dispose(); }
}

/** A pass over the whole picture: no depth test, so nothing an earlier pass left behind can hold a pixel back. */
export class PicturePass extends ShaderPass {
  constructor(shader, from = null) {
    super(shader);
    this.material.depthTest = this.material.depthWrite = false;
    this.material.blending = THREE.NoBlending;
    this.from = from; // read from this target in place of the last pass's
  }
  render(renderer, writeBuffer, readBuffer, dt, mask) { super.render(renderer, writeBuffer, this.from || readBuffer, dt, mask); }
}

/** Smooth edges done on the finished picture, for a chip that does not take several samples a pixel. */
export class EdgePass extends PicturePass {
  constructor() {
    super({ ...FXAAShader, fragmentShader: FXAAShader.fragmentShader.replace('_SubpixelBlending = 1.0', '_SubpixelBlending = 0.6') }); // (at 1 the grass and the men go soft)
  }
  setSize(w, h) { this.uniforms.resolution.value.set(1 / w, 1 / h); }
}

/** three's UnrealBloomPass, whose last step drew the glow onto the picture it came from: here it writes a new picture. */
export class GlowPass extends UnrealBloomPass {
  constructor(...a) {
    super(...a);
    this.needsSwap = true;
    for (const t of [this.renderTargetBright, ...this.renderTargetsHorizontal, ...this.renderTargetsVertical]) t.depthBuffer = false;
    for (const m of [this.materialHighPassFilter, this.compositeMaterial, ...this.separableBlurMaterials]) m.depthTest = m.depthWrite = false;
    this.sum = new THREE.ShaderMaterial({
      name: 'glow-sum', depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      uniforms: { tBase: { value: null }, tGlow: { value: null } },
      vertexShader: QUAD,
      fragmentShader: 'uniform sampler2D tBase, tGlow; varying vec2 vUv; void main(){ vec4 g = texture2D(tGlow, vUv); gl_FragColor = vec4(texture2D(tBase, vUv).rgb + g.rgb * g.a, 1.0); }',
    });
  }
  render(renderer, writeBuffer, readBuffer) {
    const auto = renderer.autoClear, alpha = renderer.getClearAlpha(), colour = renderer.getClearColor(this._oldClearColor);
    renderer.autoClear = false;
    renderer.setClearColor(this.clearColor, 0);
    const draw = (material, target) => {
      renderer.setRenderTarget(target);
      renderer.clear();
      this.fsQuad.material = material;
      this.fsQuad.render(renderer);
    };
    // the bright parts of the picture
    this.highPassUniforms.tDiffuse.value = readBuffer.texture;
    this.highPassUniforms.luminosityThreshold.value = this.threshold;
    draw(this.materialHighPassFilter, this.renderTargetBright);
    // blurred across and down, in five sizes, each half the last
    let from = this.renderTargetBright;
    for (let i = 0; i < this.nMips; i++) {
      const u = this.separableBlurMaterials[i].uniforms;
      u.colorTexture.value = from.texture; u.direction.value = UnrealBloomPass.BlurDirectionX;
      draw(this.separableBlurMaterials[i], this.renderTargetsHorizontal[i]);
      u.colorTexture.value = this.renderTargetsHorizontal[i].texture; u.direction.value = UnrealBloomPass.BlurDirectionY;
      draw(this.separableBlurMaterials[i], from = this.renderTargetsVertical[i]);
    }
    // the five as one, then the picture and its glow
    const c = this.compositeMaterial.uniforms;
    c.bloomStrength.value = this.strength; c.bloomRadius.value = this.radius; c.bloomTintColors.value = this.bloomTintColors;
    draw(this.compositeMaterial, this.renderTargetsHorizontal[0]);
    this.sum.uniforms.tBase.value = readBuffer.texture;
    this.sum.uniforms.tGlow.value = this.renderTargetsHorizontal[0].texture;
    draw(this.sum, this.renderToScreen ? null : writeBuffer);
    renderer.setClearColor(colour, alpha);
    renderer.autoClear = auto;
  }
  dispose() { super.dispose(); this.materialHighPassFilter.dispose(); this.sum.dispose(); }
}
