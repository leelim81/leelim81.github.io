import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { cleanUploads } from './upload.js';
import { SanitizeShader, ScenePass, PicturePass, EdgePass, GlowPass, chipName, tileShy } from './frame.js';

export { SanitizeShader };

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.32 },
    uLetterbox: { value: 0 },
    uFlash: { value: 0 },
    uFlashColor: { value: new THREE.Color(1, 1, 1) },
    uSat: { value: 1.04 },
    uContrast: { value: 1 },
    uDesat: { value: 0 },
    uAspect: { value: 1 },
    uTint: { value: new THREE.Color(1, 1, 1) },
    // The opening of a Musou (js/musoudrama.js). All 0 outside one, and then the shader does none of this work.
    uCenter: { value: new THREE.Vector2(0.5, 0.5) }, // the caster on the screen (0..1)
    uInk: { value: 0 }, // the world drains to ink, lit only in the caster's colour
    uInkTint: { value: new THREE.Color(1, 0.8, 0.4) },
    uRush: { value: 0 }, // a zoom blur toward the caster
    uLines: { value: 0 }, // speed lines converging on the caster
    uShock: { value: 0 }, // the radius of the release's shockwave (in screen heights)
    uShockA: { value: 0 }, // and how hard it bends the picture
    uChroma: { value: 0 }, // colours split apart round the caster
    uCut: { value: 0 }, // an impact frame (js/musoufin.js): 1 black ink on paper, -1 paper on black
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVignette, uLetterbox, uFlash, uSat, uDesat, uAspect, uContrast; uniform vec3 uFlashColor, uTint;
    uniform vec2 uCenter; uniform float uInk, uRush, uLines, uShock, uShockA, uChroma, uCut; uniform vec3 uInkTint;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    float turn(vec2 d){ return (dot(d, d) > 0.0 ? atan(d.y, d.x) : 0.0) / 6.28318 + 0.5; } // (nor an angle at the very middle)
    void main(){
      vec2 uv = vUv;
      vec2 dc = (vUv - uCenter) * vec2(uAspect, 1.0);
      float dl = length(dc);
      vec3 c;
      if (uShockA + uRush + uChroma > 0.0) {
        // the shockwave: a ring that pushes the picture outward as it passes
        if (uShockA > 0.0) {
          float rk = (dl - uShock) / 0.07, ring = exp(-rk * rk); // (not pow(): Direct3D has no power of a number under 0)
          uv += (dc / max(dl, 1e-4)) / vec2(uAspect, 1.0) * ring * uShockA;
        }
        vec2 tc = uv - uCenter;
        vec2 o = tc * uChroma;
        c = vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b);
        // the rush: the picture streams in toward the caster
        if (uRush > 0.0) {
          vec3 acc = c;
          for (int i = 1; i <= 6; i++) acc += texture2D(tDiffuse, uv - tc * (uRush * 0.022 * float(i))).rgb;
          c = acc / 7.0;
        }
      } else c = texture2D(tDiffuse, uv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, uSat) * uTint;
      c = max(vec3(0.0), (c - 0.5) * uContrast + 0.5);
      c = mix(c, vec3(l) * vec3(1.05,0.98,0.9), uDesat);
      // split tone: warm highlights, cool shadows
      c += (vec3(0.03,0.012,-0.02) * smoothstep(0.45,1.0,l)) + (vec3(-0.012,0.0,0.022) * (1.0 - smoothstep(0.0,0.4,l)));
      vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);
      float v = 1.0 - smoothstep(0.24, 1.04, length(d));
      c *= mix(1.0 - uVignette, 1.0, v);
      c += (hash(vUv * 731.0 + uTime) - 0.5) * 0.011;
      if (uInk > 0.0) {
        // ink: the world goes to dark wash; only what glows keeps its light, in the caster's colour
        // (a spotlight: round the caster the world keeps its colour)
        float li = dot(c, vec3(0.299,0.587,0.114));
        vec3 ink = vec3(0.022, 0.026, 0.036) + uInkTint * smoothstep(0.42, 1.0, li) * 1.05 + vec3(li * 0.08);
        c = mix(c, ink, uInk * smoothstep(0.08, 0.34, dl));
        c *= 1.0 - uInk * 0.6 * smoothstep(0.25, 1.0, length(d));
      }
      if (uLines > 0.0) {
        // speed lines: thin streaks drawn in toward the caster, redrawn twenty-four times a second
        float ang = turn(dc) * 360.0;
        float seg = floor(ang), f = abs(fract(ang) - 0.5) * 2.0;
        float r = hash(vec2(seg, floor(uTime * 24.0)));
        float w = 0.12 + 0.3 * hash(vec2(seg, 7.0));
        float ln = step(0.8, r) * (1.0 - smoothstep(w, w + 0.12, f)) * smoothstep(0.2, 0.75, dl);
        c = mix(c, vec3(1.0, 0.98, 0.94), ln * uLines * 0.6);
      }
      if (uCut != 0.0) {
        // an impact frame: everything in two tones, with a rough edge and rays out from where he stands
        float li = dot(c, vec3(0.299,0.587,0.114)) + (hash(floor(vUv * vec2(210.0 * uAspect, 210.0))) - 0.5) * 0.07;
        float ang2 = turn(dc) * 140.0;
        float ray = step(0.62, hash(vec2(floor(ang2), 3.0))) * smoothstep(0.3, 0.9, dl);
        float two = smoothstep(0.3, 0.36, li * (1.0 - 0.55 * ray));
        if (uCut < 0.0) two = 1.0 - two;
        vec3 pic = mix(vec3(0.012, 0.012, 0.018), min(uInkTint * 1.15, vec3(1.0)), two);
        c = mix(c, pic, abs(uCut));
      }
      c = mix(c, uFlashColor, uFlash);
      float lb = uLetterbox * 0.12;
      if (vUv.y < lb || vUv.y > 1.0 - lb) c = vec3(0.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export const QUALITY = {
  high: { pr: 2, samples: 4, bloom: true, shadows: true, shadowSize: 2048, terrain: 300, trees: 5000 },
  medium: { pr: 1.5, samples: 2, bloom: true, shadows: true, shadowSize: 1024, terrain: 220, trees: 3000 },
  low: { pr: 1, samples: 0, bloom: false, shadows: false, shadowSize: 512, terrain: 150, trees: 1500 },
};

function detectQuality() {
  try {
    const q = localStorage.getItem('rtk.quality');
    if (q && QUALITY[q]) return q;
  } catch (e) { /* storage unavailable */ }
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  return mobile ? 'medium' : 'high';
}

// The player's reduced-motion setting, read live (it can change while the game is open).
const RM = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
export const REDUCED_MOTION = () => !!(RM && RM.matches);

// Comfort settings (Settings screen). Camera shake: 'full', 'less' or 'off' scales the shake, the zoom punch and the
// screen flashes; with nothing chosen, a device set to reduce motion gets 'less'. Vibration can be switched off.
// Each row: [shake, punch, flash].
const SHAKE_K = { full: [1, 1, 1], less: [0.35, 0.3, 0.6], off: [0, 0, 0.3] };
const stored = (key) => { try { return globalThis.localStorage?.getItem(key) ?? null; } catch (e) { return null; } };
const keep = (key, v) => { try { globalThis.localStorage?.setItem(key, v); } catch (e) { /* private mode */ } };
let shakeChoice = stored('rtk.shake'); if (!(shakeChoice in SHAKE_K)) shakeChoice = null;
let hapticChoice = stored('rtk.haptic'); // '1', '0' or nothing chosen (then a device set to reduce motion stays still)
/** The camera shake setting in force: 'full', 'less' or 'off'. */
export const shakeMode = () => shakeChoice || (REDUCED_MOTION() ? 'less' : 'full');
export function setShakeMode(m) { if (m in SHAKE_K) { shakeChoice = m; keep('rtk.shake', m); } }
export const hapticsOn = () => (hapticChoice === '1' || hapticChoice === '0' ? hapticChoice === '1' : !REDUCED_MOTION());
export function setHaptics(on) { hapticChoice = on ? '1' : '0'; keep('rtk.haptic', hapticChoice); }
// The Musou close-up: 'first' (an officer's first of the battle, and one that can end it), 'always', or 'off'.
const CLOSE_UP = ['first', 'always', 'off'];
let closeUp = stored('rtk.closeup'); if (!CLOSE_UP.includes(closeUp)) closeUp = 'first';
export const closeUpMode = () => closeUp;
export function setCloseUp(m) { if (CLOSE_UP.includes(m)) { closeUp = m; keep('rtk.closeup', m); } }
const comfort = (i) => SHAKE_K[shakeMode()][i];

export const Engine = {
  renderer: null,
  composer: null,
  current: null,
  clock: new THREE.Clock(),
  time: 0,
  timeScale: 1,
  chip: '', // the graphics chip's name, and whether it is one that loses tiles (js/frame.js)
  tileShy: false,
  qualityName: 'high',
  q: QUALITY.high,
  envMap: null,
  listeners: new Set(),
  shake: 0,
  tint: new THREE.Color(1, 1, 1),
  tintTarget: new THREE.Color(1, 1, 1),

  init(canvas) {
    this.canvas = canvas;
    this.qualityName = detectQuality();
    this.q = QUALITY[this.qualityName];
    this.noBloom = stored('rtk.bloom') === 'off';
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); // (the screen only ever gets the finished picture)
    this.chip = chipName(r.getContext());
    this.tileShy = tileShy(this.chip);
    document.documentElement?.classList?.toggle('tile-shy', this.tileShy);
    cleanUploads(r.getContext()); // (no rainbow specks in soft pictures on an iPad)
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = this.q.shadows;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = r;
    this.buildComposer();
    this.envMap = this.procEnv = this.makeEnvMap();
    this.watchGPU(canvas);
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    this.resize();
    const loop = () => {
      requestAnimationFrame(loop);
      this.frame();
    };
    requestAnimationFrame(loop);
  },

  buildComposer() {
    const r = this.renderer;
    const w = window.innerWidth, h = window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, this.q.pr);
    r.setPixelRatio(pr);
    r.setSize(w, h, false);
    // (js/frame.js: only the scene has several samples a pixel, and an ARM Surface's chip takes none)
    const samples = this.tileShy ? 0 : this.q.samples;
    const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, depthBuffer: false });
    const comp = new EffectComposer(r, rt);
    comp.setPixelRatio(pr);
    comp.setSize(w, h);
    this.renderPass = new ScenePass(this.current?.scene || new THREE.Scene(), this.current?.camera || new THREE.PerspectiveCamera(), w * pr, h * pr, samples);
    comp.addPass(this.renderPass);
    comp.addPass(new PicturePass(SanitizeShader, this.renderPass.target));
    this.bloom = new GlowPass(new THREE.Vector2(w / 2, h / 2), 0.55, 0.55, 0.92);
    this.bloom.enabled = this.q.bloom && !this.noBloom;
    this.bloomTrial = false;
    comp.addPass(this.bloom);
    const out = new OutputPass();
    out.material.depthTest = out.material.depthWrite = false;
    comp.addPass(out);
    if (this.q.samples && !samples) comp.addPass(new EdgePass());
    this.grade = new PicturePass(GradeShader);
    comp.addPass(this.grade);
    this.composer = comp;
    this.scaledBattle = false;
  },

  dropComposer() {
    for (const p of this.composer.passes || []) p.dispose?.();
    this.composer.dispose?.();
  },

  // (auto: the engine stepping down by itself. A choice made by hand in Settings also gives the bloom another try.)
  setQuality(name, auto = false) {
    if (!QUALITY[name]) return;
    this.qualityName = name;
    this.q = QUALITY[name];
    try { localStorage.setItem('rtk.quality', name); } catch (e) { /* ignore */ }
    if (!auto && this.noBloom) { this.noBloom = false; keep('rtk.bloom', 'on'); }
    this.renderer.shadowMap.enabled = this.q.shadows;
    this.dropComposer();
    this.buildComposer();
    this.resize();
  },

  makeEnvMap() {
    const pm = new THREE.PMREMGenerator(this.renderer);
    const s = new THREE.Scene();
    const geo = new THREE.SphereGeometry(50, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {},
      vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: `varying vec3 vP; void main(){
        float y=vP.y;
        vec3 sky=mix(vec3(0.85,0.78,0.65), vec3(0.32,0.48,0.75), smoothstep(0.0,0.6,y));
        vec3 gnd=mix(vec3(0.25,0.22,0.17), vec3(0.45,0.4,0.32), smoothstep(-0.6,0.0,y));
        vec3 c = y>0.0 ? sky : gnd;
        float sun = pow(max(dot(vP, normalize(vec3(0.5,0.6,0.3))),0.0), 64.0);
        c += vec3(4.0,3.4,2.6)*sun;
        gl_FragColor=vec4(c,1.0);}`,
    });
    s.add(new THREE.Mesh(geo, mat));
    const rt = pm.fromScene(s, 0.04);
    pm.dispose();
    return rt.texture;
  },

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w / 2, h / 2);
    this.grade.uniforms.uAspect.value = w / h;
    if (this.current?.camera) {
      this.current.camera.aspect = w / h;
      this.current.camera.updateProjectionMatrix();
    }
    this.current?.onResize?.(w, h);
  },

  setScene(s) {
    if (this.current && this.current !== s) this.current.exit?.();
    if (this.scaledBattle) this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.scaledBattle = false;
    // a run of black frames, or a try without the bloom, belongs to the scene it was seen in
    this.blackN = 0;
    if (this.bloomTrial) { this.bloomTrial = false; this.bloom.enabled = this.q.bloom && !this.noBloom; }
    this.sampleTime = this.sampleFrames = 0;
    this.current = s;
    this.sceneT = this.time;
    if (s) {
      this.scenes.add(s);
      this.renderPass.scene = s.scene;
      this.renderPass.camera = s.camera;
      s.camera.aspect = window.innerWidth / window.innerHeight;
      s.camera.updateProjectionMatrix();
    }
  },

  onFrame(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  // Get a scene ready to be seen while the screen is still black. Every shader it uses is compiled (off the main
  // thread where the browser can), then it is drawn once so the shadow maps, the post passes and its textures are
  // uploaded. On a phone that work used to land in the first frames of the fade-in: the intro camera jumped and the
  // first seconds stuttered. Frames are held meanwhile, and the clock restarts so the first one seen is a short one.
  holding: false,
  warmMs: 0,
  async warm(s, maxMs = 2500) {
    if (!this.renderer || !s?.scene || !s.camera) return;
    const t0 = performance.now();
    this.holding = true;
    try {
      s.update?.(0, 0); // the intro's first pose: the camera, the crowds and the officers where they will be seen
      const r = this.renderer;
      if (r.compileAsync) {
        let timer = 0;
        await Promise.race([r.compileAsync(s.scene, s.camera), new Promise((res) => { timer = setTimeout(res, maxMs); })]);
        clearTimeout(timer);
      } else r.compile?.(s.scene, s.camera);
      if (this.renderPass) { this.renderPass.scene = s.scene; this.renderPass.camera = s.camera; }
      this.composer.render(0);
    } catch (e) {
      console.warn('warm-up', e);
    } finally {
      this.holding = false;
      this.clock.getDelta();
      this.warmMs = performance.now() - t0;
    }
  },

  frame() {
    if (this.holding || this.covered || this.still) { this.clock.getDelta(); return; } // (`still`: js/deskwin.js)
    const rawDt = Math.min(this.clock.getDelta(), 0.1);
    const dt = rawDt * this.timeScale;
    this.time += rawDt;
    this.grade.uniforms.uTime.value = this.time % 100;
    // seasonal colour grade (set by the campaign map; battles reset it to neutral)
    this.tint.lerp(this.tintTarget, Math.min(1, rawDt * 1.5));
    this.grade.uniforms.uTint.value.copy(this.tint);
    if (this.current) {
      this.current.update?.(dt, rawDt);
      const cam = this.current.camera;
      // Camera shake: smooth noise (a few incommensurate sines) instead of a new random jolt every frame, which on
      // a 120 Hz phone read as blur. Squaring the decaying level gives a hard hit and a soft tail; a little roll
      // makes big blows feel heavy. The camera shake setting scales it (a third on 'less', none on 'off').
      let ox = 0, oy = 0, roll = 0;
      if (this.shake > 0.001) {
        const k = this.shake * Math.min(1, this.shake * 2.2 + 0.35) * comfort(0), t = this.time * 21;
        ox = k * 0.5 * (Math.sin(t * 1.0 + 0.3) * 0.6 + Math.sin(t * 2.31 + 1.7) * 0.4);
        oy = k * 0.5 * (Math.sin(t * 1.37 + 2.1) * 0.6 + Math.sin(t * 2.79 + 0.4) * 0.4);
        roll = k * 0.02 * Math.sin(t * 0.83 + 0.9);
        cam.position.x += ox;
        cam.position.y += oy;
        cam.rotateZ(roll);
        this.shake *= Math.pow(0.02, rawDt);
      }
      if (this.flashK > 0.001) {
        this.flashK *= Math.pow(this.flashDecay, rawDt);
        this.grade.uniforms.uFlash.value = Math.max(this.grade.uniforms.uFlash.value, this.flashK);
        if (this.flashK <= 0.001) { this.flashK = 0; this.grade.uniforms.uFlash.value = 0; }
      }
      for (const fn of this.listeners) fn(dt, rawDt);
      // zoom punch: the lens narrows for an instant on a big impact and eases back
      let fov0 = 0;
      if (this.punchK > 0.001 && cam.isPerspectiveCamera) {
        fov0 = cam.fov;
        cam.fov = fov0 * (1 - this.punchK * comfort(1));
        cam.updateProjectionMatrix();
        this.punchK *= Math.pow(0.004, rawDt);
      }
      this.budgetBattle(rawDt);
      this.composer.render(rawDt);
      if (!this.lost && this.time - this.blackT > 2.3 && this.time - this.sceneT > 4) { this.blackT = this.time; this.checkBlack(); }
      if (fov0) { cam.fov = fov0; cam.updateProjectionMatrix(); }
      cam.rotateZ(-roll);
      cam.position.x -= ox;
      cam.position.y -= oy;
    }
  },

  // ---- when the graphics card gives up ----
  // A desktop at high quality draws at twice the screen's pixels with four samples, half-float buffers and 2048
  // shadow maps. Some graphics cards drop the WebGL context under that load (the screen flashes black), or draw
  // the lit world black while the flat overlays still show (the owner's desktop Chrome, 9 December 2026). Two
  // guards: a lost context is restored with its lighting rebuilt (three.js keeps no copy of the prefiltered
  // environment maps), and twice in two minutes steps the quality down; and a frame that comes out black for about
  // seven seconds while a scene is up is looked at once more with the bloom off. Not black now: the bloom was
  // spreading a broken pixel (see SanitizeShader), and it stays off. Still black: the quality steps down. Either
  // result is saved, as if chosen in Settings; choosing a quality there by hand turns the bloom back on.
  scenes: new Set(),
  restoreHooks: [],
  losses: [],
  lost: false,
  blackT: 0,
  blackN: 0,
  noBloom: false,
  bloomTrial: false,
  sceneT: 0,
  watchGPU(canvas) {
    if (!canvas?.addEventListener) return;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); // ask the browser to give the context back
      this.lost = true;
      const now = performance.now();
      this.losses = this.losses.filter((t) => now - t < 120000).concat(now);
      console.warn('WebGL context lost');
    });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.afterRestore(); });
  },
  async afterRestore() {
    const swap = new Map(), old = this.procEnv;
    this.procEnv = this.makeEnvMap();
    swap.set(old, this.procEnv);
    for (const fn of this.restoreHooks) { try { await fn(swap, this.renderer); } catch (e) { console.warn('restore', e); } }
    if (swap.has(this.envMap)) this.envMap = swap.get(this.envMap);
    for (const s of this.scenes) if (s.scene && swap.has(s.scene.environment)) s.scene.environment = swap.get(s.scene.environment);
    if (this.losses.length >= 2 && this.stepDown('the graphics card dropped the picture')) return;
    this.dropComposer();
    this.buildComposer();
    this.setScene(this.current);
    this.resize();
  },
  // A few pixels of the finished frame, read straight after it is drawn. Pure black at nearly all of them, three
  // checks running, means the card is failing at this quality.
  checkBlack() {
    // Read the same sixteen points through a pixel pack buffer. Waiting on the CPU for each
    // of these reads used to interrupt a busy GPU every few seconds.
    const r = this.renderer, gl = r.getContext?.();
    if (!gl?.fenceSync || gl.isContextLost() || this.sampling || this.qualityName === 'low') return;
    const buf = gl.createBuffer();
    if (!buf) return;
    r.setRenderTarget(null);
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, 64, gl.STREAM_READ);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      gl.readPixels(Math.floor(W * (0.15 + i * 0.233)), Math.floor(H * (0.15 + j * 0.233)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, 4 * (4 * i + j));
    }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) { gl.deleteBuffer(buf); return; }
    gl.flush();
    this.sampling = true;
    const scene = this.current, comp = this.composer;
    const poll = () => {
      const stale = gl.isContextLost() || this.current !== scene || this.composer !== comp;
      const state = stale ? gl.WAIT_FAILED : gl.clientWaitSync(fence, 0, 0);
      if (state === gl.TIMEOUT_EXPIRED) { requestAnimationFrame(poll); return; }
      this.sampling = false;
      gl.deleteSync(fence);
      if (state === gl.WAIT_FAILED) { gl.deleteBuffer(buf); return; }
      const px = new Uint8Array(64);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      gl.deleteBuffer(buf);
      let black = 0;
      for (let i = 0; i < 64; i += 4) if (Math.max(px[i], px[i + 1], px[i + 2]) <= 8) black++;
      this.judgeBlack(black >= 14);
    };
    requestAnimationFrame(poll);
  },

  // What to do with one reading of the shown frame (isBlack: nearly all of the sixteen points were black).
  judgeBlack(isBlack) {
    if (this.bloomTrial) { // this frame was drawn without the bloom
      this.bloomTrial = false;
      this.blackN = 0;
      if (!isBlack) {
        this.noBloom = true;
        keep('rtk.bloom', 'off');
        console.warn('Bloom off: the picture came out black with it on');
        window.dispatchEvent(new CustomEvent('rtk:quality', { detail: { name: this.qualityName, why: 'the picture came out black', bloom: false } }));
      } else {
        this.bloom.enabled = this.q.bloom && !this.noBloom;
        this.stepDown('the picture came out black');
      }
      return;
    }
    this.blackN = isBlack ? this.blackN + 1 : 0;
    if (this.blackN < 3) return;
    this.blackN = 0;
    if (this.bloom.enabled) { this.bloom.enabled = false; this.bloomTrial = true; this.blackT = this.time - 1.9; } // read again in under half a second
    else this.stepDown('the picture came out black');
  },

  // One downshift at most per battlefield. Change only the 3D render targets, leaving
  // the HUD, controls, player preference and other scenes at their original resolution.
  budgetBattle(dt) {
    const b = this.current;
    if (this.scaledBattle || !b?.armies || b.mode !== 'fight' || b.plan || b.manualPaused ||
        b.armies[0].start + b.armies[1].start < 110 || this.time - this.sceneT < 1 || document.hidden) return;
    this.sampleTime += dt;
    this.sampleFrames++;
    if (this.sampleTime < 1.4 || this.sampleFrames < 18) return;
    if (this.sampleFrames / this.sampleTime < 38) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio() * 0.8);
      this.scaledBattle = true;
    }
    this.sampleTime = this.sampleFrames = 0;
  },

  stepDown(why) {
    const next = { high: 'medium', medium: 'low' }[this.qualityName];
    if (!next) return false;
    console.warn(`Graphics ${this.qualityName} -> ${next}: ${why}`);
    this.setQuality(next, true);
    this.setScene(this.current);
    window.dispatchEvent(new CustomEvent('rtk:quality', { detail: { name: next, why } }));
    return true;
  },

  addShake(v) {
    this.shake = Math.max(this.shake, v);
  },
  // A zoom punch on an impact: k is the share the field of view narrows by (0.04 is a solid hit).
  punchK: 0,
  punch(k = 0.04) { this.punchK = Math.max(this.punchK, k); },
  // A short full-screen wash of colour that fades by itself (k 0..1, decay per second as a factor).
  flashK: 0,
  flashDecay: 0.002,
  flash(color, k = 0.2, decay = 0.002) {
    this.grade.uniforms.uFlashColor.value.set(color);
    this.flashK = Math.max(this.flashK, k * comfort(2));
    this.flashDecay = decay;
  },
  // A flash that is there at once and fades with the battle's own clock (battle.js). `calm` is set while a quick Musou
  // runs, so that a battle full of them does not blink from one end to the other.
  calm: false,
  flashNow(color, k) {
    this.grade.uniforms.uFlash.value = k * comfort(2) * (this.calm ? 0.35 : 1);
    this.grade.uniforms.uFlashColor.value.set(color);
  },
  // A tap of the phone's vibration motor for the biggest moments (Android; iPhones ignore it).
  haptic(pattern) {
    try { if (hapticsOn() && navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* ignore */ }
  },
};

// Unified touch/mouse gestures: tap, drag (one finger), pinch (two fingers), wheel.
// A press is a tap until it has gone SLOP pixels from where it began: a finger trembles, and the length of its whole way
// was counted once, so a tap on a town of the map was often a drag of 8 px that moved nothing.
const SLOP = { mouse: 6, touch: 12 }, TAP_MS = 1000;
export class Gestures {
  constructor(target, handlers) {
    this.t = target;
    this.h = handlers;
    this.pts = new Map();
    this.dragged = false;
    this.lastPinch = 0;
    this.enabled = true;
    target.addEventListener('pointerdown', (e) => this.down(e));
    target.addEventListener('pointermove', (e) => this.move(e));
    target.addEventListener('pointerup', (e) => this.up(e));
    target.addEventListener('pointercancel', (e) => this.up(e, true));
    target.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.h.pinch?.(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    }, { passive: false });
    target.addEventListener('contextmenu', (e) => e.preventDefault());
    // A finger's tap is followed by a click, which the browser sends to whatever lies under the finger by then. A tap on a
    // town opens "Attack?" at once: its button, when it came up under the finger, was pressed by the tap that opened it,
    // and the army set out unasked. A click that began on the field ends there.
    let field = false;
    window.addEventListener('pointerdown', (e) => { field = e.target === target; }, true);
    window.addEventListener('click', (e) => {
      if (field && e.detail && e.target !== target) { e.stopImmediatePropagation(); e.preventDefault(); }
      field = false;
    }, true);
  }
  down(e) {
    if (!this.enabled || e.button > 0) return; // (the right and middle buttons of a mouse do nothing)
    if (e.isPrimary) this.pts.clear(); // (the only finger down: one whose end was never heard of is gone, or every later tap would be half a pinch)
    this.t.setPointerCapture?.(e.pointerId);
    this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (this.pts.size === 1) {
      this.dragged = false;
      this.downTime = e.timeStamp; // (when the finger moved, not when a busy frame heard of it)
      this.h.down?.(e.clientX, e.clientY);
    }
    if (this.pts.size === 2) this.lastPinch = this.pinchDist();
  }
  pinchDist() {
    const [a, b] = [...this.pts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  move(e) {
    const p = this.pts.get(e.pointerId);
    if (!p || !this.enabled) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.pts.size === 1) {
      if (Math.hypot(p.x - p.sx, p.y - p.sy) > (e.pointerType === 'mouse' ? SLOP.mouse : SLOP.touch)) this.dragged = true;
      if (this.dragged) this.h.drag?.(dx, dy, e.clientX, e.clientY, 1);
    } else if (this.pts.size === 2) {
      this.dragged = true;
      const d = this.pinchDist();
      const [a, b] = [...this.pts.values()];
      if (this.lastPinch > 0) this.h.pinch?.(d / this.lastPinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      this.h.drag?.(dx / 2, dy / 2, (a.x + b.x) / 2, (a.y + b.y) / 2, 2);
      this.lastPinch = d;
    }
  }
  up(e, cancel) {
    const p = this.pts.get(e.pointerId);
    if (!p) return;
    this.pts.delete(e.pointerId);
    if (this.pts.size === 0) {
      if (!cancel && !this.dragged && e.timeStamp - this.downTime < TAP_MS) this.h.tap?.(e.clientX, e.clientY);
      this.h.up?.();
    }
    if (this.pts.size < 2) this.lastPinch = 0;
  }
}
