/*
 * Three Kingdoms Force: procedural audio engine.
 * Recorded tracks and one-shots share the mixer with the procedural score and instruments.
 */

const LS_KEY = 'rtk.audio';
const FADE = 1.5;
const AHEAD = 0.16;
const TICK_MS = 25;

const rnd = Math.random;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const semis = r => 12 * Math.log2(r || 1);
const pick = a => a[(rnd() * a.length) | 0];
// a recording other than the one played last, so repeated sounds do not stutter on the same file
const pickVar = a => { if (a.length < 2) return a[0]; let i = (rnd() * a.length) | 0; if (i === a._last) i = (i + 1) % a.length; a._last = i; return a[i]; };

let ctx = null;   // live AudioContext
let A = null;     // context currently being built into (live, or offline while pre-rendering)
let N = null;     // node graph
let BUF = null;   // shared noise buffers
let SFXD = null;  // sfx destination {dry, wet}
let timer = null;
let pendingMusic, pendingThen, pendingAmb, pendingWeather, pendingOpts;
let warned = 0;
function warn(e) { if (warned++ < 5) try { console.warn('[audio]', e); } catch (_) {} }

// ---------------------------------------------------------------- settings
const settings = { music: 0.6, sfx: 0.8, muted: false };
try {
  const s = JSON.parse(globalThis.localStorage.getItem(LS_KEY) || 'null');
  if (s && typeof s === 'object') {
    settings.music = clamp(num(s.music, settings.music), 0, 1);
    settings.sfx = clamp(num(s.sfx, settings.sfx), 0, 1);
    settings.muted = !!s.muted;
  }
} catch (e) { /* storage unavailable */ }
function save() { try { globalThis.localStorage.setItem(LS_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ } }

// ---------------------------------------------------------------- node helpers
function gain(v = 1) { const g = A.createGain(); g.gain.value = v; return g; }
function osc(type, f, t) { const o = A.createOscillator(); o.type = type; o.frequency.value = f; o.frequency.setValueAtTime(f, t); return o; }
function filt(type, f, q = 0.7, g = 0) { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; }
function perc(t, peak, dec, atk = 0.002) {
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dec, atk + 0.005));
  return g;
}
function env(t, peak, atk, end) {
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(end, atk + 0.01));
  return g;
}
function noise(t, buf, stopAt) {
  const s = A.createBufferSource(); s.buffer = buf || BUF.white; s.loop = true;
  const len = s.buffer._loopEnd || s.buffer.duration;
  if (s.buffer._loopEnd) { s.loopStart = 0; s.loopEnd = len; }
  s.start(t, rnd() * len * 0.8);
  if (stopAt) s.stop(stopAt);
  return s;
}
function route(node, dest, wet = 0.2, pan = 0) {
  let out = node;
  if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); out = p; }
  out.connect(dest.dry);
  if (wet > 0 && dest.wet) { const w = gain(wet); out.connect(w); w.connect(dest.wet); }
}
function duckMusic(t, depth = 0.45, hold = 1.2) {
  if (A !== ctx || !N) return;
  const g = N.duck.gain;
  g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, 0.04); g.setTargetAtTime(1, t + hold, 0.5);
}

// ---------------------------------------------------------------- buffers & graph
function seamless(d, sr) {
  const L = d.length, F = Math.min(Math.floor(sr * 0.25), L >> 2);
  for (let i = 0; i < F; i++) { const x = i / F; d[i] = d[i] * x + d[L - F + i] * (1 - x); }
  return (L - F) / sr;
}
function makeBuffers() {
  const sr = ctx.sampleRate;
  const mk = (sec, fill) => { const b = ctx.createBuffer(1, Math.floor(sr * sec), sr); const le = fill(b.getChannelData(0)); if (le) b._loopEnd = le; return b; };
  const white = mk(2, d => { for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; });
  const pink = mk(4, d => {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = rnd() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    return seamless(d, sr);
  });
  const brown = mk(5, d => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (rnd() * 2 - 1)) / 1.02; d[i] = l * 3.5; } return seamless(d, sr); });
  const crackle = mk(2, d => {
    let i = 0;
    while (i < d.length) {
      i += (40 + rnd() * rnd() * 2400) | 0;
      const a = (rnd() * 2 - 1) * (0.3 + rnd() * 0.7);
      for (let k = 0; k < 24 && i + k < d.length; k++) d[i + k] += a * Math.exp(-k / 4) * (k % 2 ? -1 : 1);
    }
  });
  BUF = { white, pink, brown, crackle };
}
function makeIR(sec) {
  const sr = ctx.sampleRate, len = Math.floor(sr * sec), ir = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) {
      const x = i / len;
      lp += ((rnd() * 2 - 1) - lp) * (0.85 - 0.7 * x);
      d[i] = lp * Math.pow(1 - x, 1.6) * Math.exp(-x * 4.2);
    }
    for (let r = 0; r < 10; r++) { const k = Math.floor(sr * (0.006 + rnd() * 0.06)); if (k < len) d[k] += (rnd() < 0.5 ? -1 : 1) * (0.5 - r * 0.04); }
  }
  return ir;
}
function buildGraph() {
  A = ctx;
  // master chain: a 35 Hz high-pass (phone speakers cannot play below it, and sub-bass from drums and the
  // recorded score made the compressor pump), the glue compressor, then a fast limiter so stacked hits
  // cannot clip the output.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = 0.005; comp.release.value = 0.22;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 35; hp.Q.value = 0.7;
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -1.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
  hp.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
  const master = gain(0); master.connect(hp);
  const duck = gain(1); duck.connect(master);
  const musicBus = gain(0), focus = filt('lowpass',20000,.7), focusGain = gain(1);
  musicBus.connect(focus); focus.connect(focusGain); focusGain.connect(duck);
  const sfxBus = gain(0);
  // Tame the brittle top of repeated metal impacts without dulling the music.
  const sheen = filt('highshelf', 4300, .7, -2.1);
  sfxBus.connect(sheen); sheen.connect(master);
  const verbIn = gain(1);
  const pre = ctx.createDelay(0.2); pre.delayTime.value = 0.022;
  const conv = ctx.createConvolver(); conv.buffer = makeIR(2.8);
  const verbOut = gain(0.85);
  verbIn.connect(pre); pre.connect(conv); conv.connect(verbOut); verbOut.connect(master);
  const musicWet = gain(0); musicWet.connect(verbIn);
  const sfxWet = gain(0);
  const room = filt('lowpass', 5200, .7);
  sfxWet.connect(room); room.connect(verbIn);
  N = { comp, lim, master, duck, focus, focusGain, musicBus, musicWet, sfxBus, sfxWet, verbIn };
  SFXD = { dry: sfxBus, wet: sfxWet };
}
function applyVolumes(tc = 0.05) {
  if (!ctx || !N) return;
  const t = ctx.currentTime;
  N.master.gain.setTargetAtTime(settings.muted ? 0 : 0.9, t, tc);
  const m = settings.music * settings.music * 0.9;
  N.musicBus.gain.setTargetAtTime(m, t, tc); N.musicWet.gain.setTargetAtTime(m, t, tc);
  const s = settings.sfx * settings.sfx;
  N.sfxBus.gain.setTargetAtTime(s, t, tc); N.sfxWet.gain.setTargetAtTime(s, t, tc);
}

// ---------------------------------------------------------------- plucked strings (Karplus-Strong, cached)
const KSDEF = {
  zheng: { dur: 2.3, t60: 2.4, bright: 0.6, pos: 0.13, S: 0.42, chorus: 1.0021, mixc: 0.4, step: 5 },
  pipa: { dur: 1.2, t60: 0.85, bright: 0.9, pos: 0.08, S: 0.5, chorus: 0, mixc: 0, step: 5 },
};
const KS = new Map();
function ksString(d, sr, f, def, amp) {
  const S = def.S;
  const L = Math.max(2, Math.round(sr / f + S));
  const rho = Math.pow(0.001, 1 / (def.t60 * f));
  const line = new Float32Array(L);
  let lp = 0;
  for (let i = 0; i < L; i++) { lp += ((rnd() * 2 - 1) - lp) * def.bright; line[i] = lp; }
  const P = Math.max(1, Math.round(L * def.pos));
  const ex = new Float32Array(L);
  let mean = 0;
  for (let i = 0; i < L; i++) { ex[i] = line[i] - line[(i + L - P) % L] * 0.85; mean += ex[i]; }
  mean /= L;
  for (let i = 0; i < L; i++) ex[i] -= mean;
  let idx = 0;
  for (let n = 0; n < d.length; n++) {
    const i1 = idx + 1 === L ? 0 : idx + 1;
    const y = ex[idx];
    d[n] += y * amp;
    ex[idx] = rho * ((1 - S) * y + S * ex[i1]);
    idx = i1;
  }
}
function ksMake(def, f) {
  const sr = ctx.sampleRate, len = Math.floor(sr * def.dur);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  ksString(d, sr, f, def, 1);
  if (def.chorus) ksString(d, sr, f * def.chorus, def, def.mixc);
  let pk = 0; for (let i = 0; i < len; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
  const g = pk > 0 ? 0.9 / pk : 1, fo = Math.floor(sr * 0.04);
  for (let i = 0; i < len; i++) d[i] *= g * (i > len - fo ? (len - i) / fo : 1);
  return buf;
}
function ksGet(inst, midi) {
  const def = KSDEF[inst] || KSDEF.zheng;
  const base = Math.round(midi / def.step) * def.step;
  const key = inst + base;
  let b = KS.get(key);
  if (!b) { b = ksMake(def, mtof(base)); KS.set(key, b); }
  return { buf: b, rate: Math.pow(2, (midi - base) / 12) };
}
function idleWarm() {
  const jobs = [];
  for (let m = 40; m <= 100; m += 5) jobs.push(['zheng', m]);
  for (let m = 40; m <= 90; m += 5) jobs.push(['pipa', m]);
  const run = () => { const j = jobs.shift(); if (!j || !ctx) return; try { ksGet(j[0], j[1]); } catch (e) { warn(e); } setTimeout(run, 8); };
  setTimeout(run, 60);
}
function pluck(t, midi, dest, o = {}) {
  const { buf, rate } = ksGet(o.inst || 'zheng', midi);
  const s = A.createBufferSource(); s.buffer = buf;
  const pr = s.playbackRate;
  if (o.bend === 'up') { pr.setValueAtTime(rate * 0.944, t); pr.setTargetAtTime(rate, t + 0.03, 0.045); }
  else if (o.bend === 'down') { pr.setValueAtTime(rate, t); pr.setTargetAtTime(rate * 0.944, t + 0.22, 0.07); }
  else if (o.bend === 'vib') {
    pr.setValueAtTime(rate, t);
    const c = new Float32Array(48);
    for (let i = 0; i < 48; i++) { const x = i / 47; c[i] = rate * (1 + 0.009 * Math.sin(x * Math.PI * 8) * Math.min(1, x * 2)); }
    try { pr.setValueCurveAtTime(c, t + 0.2, 1.0); } catch (e) { /* overlapping automation */ }
  } else pr.setValueAtTime(rate, t);
  const vol = o.vol ?? 0.3;
  const g = gain(vol);
  if (o.dur) { g.gain.setValueAtTime(vol, t + o.dur); g.gain.setTargetAtTime(0, t + o.dur, 0.06); }
  s.connect(g);
  route(g, dest, o.wet ?? 0.3, o.pan || 0);
  s.start(t);
  s.stop(t + Math.min(buf.duration / (rate * 0.9), o.dur ? o.dur + 0.4 : 99));
}

// ---------------------------------------------------------------- percussion
function drum(t, dest, o = {}) {
  const f = o.freq || 100, dec = o.decay || 0.5, vol = Math.max(o.vol ?? 0.8, 0.001);
  const sum = gain(1);
  const b = osc('sine', f * 2.4, t);
  b.frequency.exponentialRampToValueAtTime(f, t + 0.02);
  b.frequency.exponentialRampToValueAtTime(f * 0.7, t + dec);
  const bg = perc(t, vol, dec, 0.003); b.connect(bg); bg.connect(sum);
  const h = osc('triangle', f * 1.6, t);
  h.frequency.exponentialRampToValueAtTime(f * 1.1, t + dec * 0.4);
  const hg = perc(t, vol * 0.25, dec * 0.35); h.connect(hg); hg.connect(sum);
  const n = noise(t, BUF.white, t + 0.1);
  const nf = filt('lowpass', o.bright || 1600, 0.7);
  const ng = perc(t, vol * (o.skin ?? 0.5), 0.06);
  n.connect(nf); nf.connect(ng); ng.connect(sum);
  b.start(t); b.stop(t + dec + 0.05); h.start(t); h.stop(t + dec);
  route(sum, dest, o.wet ?? 0.25, o.pan || 0);
  const kv = vol * (o.knock ?? 0.3);
  if (kv > 0.004) thock(t, dest, { freq: clamp(f * 6.5, 420, 1100), vol: kv, decay: clamp(dec * 0.15, 0.04, 0.09), wet: o.wet ?? 0.25, pan: o.pan || 0 });
}
// Short mid-range knock (stick on skin, mallet on wood). Low drums are layered with it so that they are
// still heard on phone speakers, which play almost nothing below 300 Hz.
function thock(t, dest, o = {}) {
  const f = o.freq || 600, vol = o.vol ?? 0.2, dec = o.decay || 0.07, sum = gain(1);
  const n = noise(t, BUF.white, t + dec + 0.03); const bp = filt('bandpass', f, o.q || 1.6); const ng = perc(t, vol, dec);
  n.connect(bp); bp.connect(ng); ng.connect(sum);
  const s = osc('triangle', f * 0.62, t); s.frequency.exponentialRampToValueAtTime(f * 0.45, t + dec);
  const sg = perc(t, vol * 0.8, dec * 1.6); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + dec * 1.6 + 0.05);
  route(sum, dest, o.wet ?? 0.15, o.pan || 0);
}
function rim(t, dest, o = {}) {
  const vol = o.vol ?? 0.15, sum = gain(1);
  const s = osc('triangle', 1250, t); const g = perc(t, vol, 0.035); s.connect(g); g.connect(sum);
  const n = noise(t, BUF.white, t + 0.05); const bp = filt('bandpass', 3200, 1.5); const ng = perc(t, vol * 1.2, 0.025);
  n.connect(bp); bp.connect(ng); ng.connect(sum);
  s.start(t); s.stop(t + 0.06);
  route(sum, dest, o.wet ?? 0.2, o.pan || 0);
}
function block(t, dest, o = {}) {
  const vol = o.vol ?? 0.12, f = o.freq || 1700, sum = gain(1);
  const s = osc('sine', f, t); s.frequency.exponentialRampToValueAtTime(f * 0.92, t + 0.04);
  const g = perc(t, vol, 0.05); s.connect(g); g.connect(sum);
  const s2 = osc('triangle', f * 1.48, t); const g2 = perc(t, vol * 0.4, 0.03); s2.connect(g2); g2.connect(sum);
  s.start(t); s.stop(t + 0.07); s2.start(t); s2.stop(t + 0.05);
  route(sum, dest, o.wet ?? 0.25, o.pan || 0);
}
function cymbal(t, dest, o = {}) {
  const vol = o.vol ?? 0.3, dur = o.dur || 1.6, sum = gain(1);
  const n = noise(t, BUF.white, t + dur + 0.05);
  const hp = filt('highpass', 5200, 0.5), pk = filt('peaking', 8000, 1, 6);
  const ng = A.createGain(); ng.gain.value = 0;
  ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(vol, t + 0.003);
  ng.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.15); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(hp); hp.connect(pk); pk.connect(ng); ng.connect(sum);
  const mhp = filt('highpass', 3500, 0.7), mg = env(t, vol * 0.12, 0.003, dur * 0.8);
  for (const f of [263, 400, 532, 845, 1127]) { const s = osc('square', f * (o.rate || 1), t); s.connect(mhp); s.start(t); s.stop(t + dur); }
  mhp.connect(mg); mg.connect(sum);
  route(sum, dest, o.wet ?? 0.35, o.pan || 0);
}
function swell(t, dur, dest, o = {}) {
  const n = noise(t, BUF.white, t + dur + 0.05);
  const hp = filt('highpass', 2500, 0.7), bp = filt('bandpass', 2000, 0.8);
  bp.frequency.setValueAtTime(2000, t); bp.frequency.exponentialRampToValueAtTime(9000, t + dur);
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol ?? 0.15, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.03);
  n.connect(hp); hp.connect(bp); bp.connect(g);
  route(g, dest, o.wet ?? 0.4, o.pan || 0);
}
function gong(t, dest, o = {}) {
  const f = o.freq || 80, dur = o.dur || 5, vol = o.vol ?? 0.6, bend = o.bend ?? -0.03, sum = gain(1);
  [1, 1.51, 2.09, 2.68, 3.42, 4.17, 5.03].forEach((r, i) => {
    const fr = f * r * (1 + (rnd() - 0.5) * 0.006);
    const s = osc('sine', fr, t);
    s.frequency.exponentialRampToValueAtTime(fr * (1 + bend), t + Math.min(1.5, dur * 0.35));
    const a = vol * (i === 0 ? 0.5 : 0.36 / (1 + i * 0.55));
    const g = env(t, a, 0.006 + i * 0.004, dur * (1 - i * 0.08));
    s.connect(g); g.connect(sum); s.start(t); s.stop(t + dur);
  });
  const n = noise(t, BUF.pink, t + dur);
  const bp = filt('bandpass', Math.min(f * 14, 9000), 1.5);
  const ng = A.createGain(); ng.gain.value = 0;
  ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(vol * 0.18, t + 0.02);
  ng.gain.exponentialRampToValueAtTime(vol * 0.08, t + 0.3); ng.gain.linearRampToValueAtTime(vol * 0.12, t + 0.9);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.8);
  n.connect(bp); bp.connect(ng); ng.connect(sum);
  route(sum, dest, o.wet ?? 0.45, o.pan || 0);
}
function horn(t, dest, o = {}) {
  const f = 110 * (o.rate || 1), vol = o.vol ?? 0.4, dur = o.dur || 2.2;
  const lp = filt('lowpass', 300, 2.5);
  lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1400, t + 0.45); lp.frequency.linearRampToValueAtTime(900, t + dur);
  const body = filt('peaking', 650, 1.2, 6);
  const amp = A.createGain(); amp.gain.value = 0;
  amp.gain.setValueAtTime(0.0001, t); amp.gain.linearRampToValueAtTime(vol, t + 0.35);
  amp.gain.setValueAtTime(vol, t + dur - 0.5); amp.gain.linearRampToValueAtTime(0.0001, t + dur);
  const lfo = osc('sine', 4.6, t), lg = gain(0);
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + 0.9); lfo.connect(lg);
  for (const [type, m, a, det] of [['sawtooth', 1, 0.5, 0], ['sawtooth', 1, 0.4, 8], ['sine', 0.5, 0.6, 0]]) {
    const s = osc(type, f * m * 0.9, t); s.frequency.setTargetAtTime(f * m, t + 0.02, 0.09); s.detune.value = det;
    lg.connect(s.detune);
    const g = gain(a); s.connect(g); g.connect(lp); s.start(t); s.stop(t + dur + 0.05);
  }
  const n = noise(t, BUF.pink, t + dur); const nb = filt('bandpass', 900, 0.8); const ng = gain(0.15);
  n.connect(nb); nb.connect(ng); ng.connect(lp);
  lp.connect(body); body.connect(amp);
  lfo.start(t); lfo.stop(t + dur + 0.05);
  route(amp, dest, o.wet ?? 0.55, o.pan || 0);
}

// ---------------------------------------------------------------- melodic voices
// Persistent bowed/blown voice (erhu or dizi) so phrases can glide between notes.
class Bowed {
  constructor(dest, o = {}) {
    const t = A.currentTime;
    this.kind = o.type || 'erhu';
    const erhu = this.kind === 'erhu';
    this.o1 = A.createOscillator(); this.o1.type = erhu ? 'sawtooth' : 'triangle';
    this.o2 = A.createOscillator(); this.o2.type = 'sawtooth';
    this.o1.frequency.value = this.o2.frequency.value = 440;
    this.o2.detune.value = erhu ? 7 : 0;
    const m1 = gain(erhu ? 0.55 : 0.9), m2 = gain(erhu ? 0.4 : 0.06);
    this.lfo = A.createOscillator(); this.lfo.frequency.value = erhu ? 5.6 : 5.2;
    this.vib = gain(0); this.lfo.connect(this.vib); this.vib.connect(this.o1.detune); this.vib.connect(this.o2.detune);
    this.amp = gain(0);
    this.nz = A.createBufferSource(); this.nz.buffer = BUF.white; this.nz.loop = true;
    const nf = filt('bandpass', erhu ? 2800 : 1900, erhu ? 0.9 : 1.1), ng = gain(erhu ? 0.035 : 0.07);
    this.nz.connect(nf); nf.connect(ng); ng.connect(this.amp);
    if (erhu) {
      const hp = filt('highpass', 200, 0.7), b1 = filt('peaking', 780, 1.3, 7), b2 = filt('peaking', 1900, 2.2, 5), lp = filt('lowpass', 4200, 0.7);
      this.o1.connect(m1); this.o2.connect(m2); m1.connect(hp); m2.connect(hp);
      hp.connect(b1); b1.connect(b2); b2.connect(lp); lp.connect(this.amp);
    } else {
      const lp = filt('lowpass', 5200, 0.5), buzz = filt('highpass', 2400, 0.7);
      this.o1.connect(m1); m1.connect(lp); this.o2.connect(m2); m2.connect(buzz); buzz.connect(lp); lp.connect(this.amp);
    }
    route(this.amp, dest, o.wet ?? 0.35, o.pan || 0);
    this.o1.start(t); this.o2.start(t); this.lfo.start(t); this.nz.start(t, rnd());
    this.last = -1; this.dead = false;
  }
  note(t, midi, dur, o = {}) {
    if (this.dead) return;
    const f = mtof(midi), vol = o.vol ?? 0.3;
    const near = this.last > 0 && t - this.last < 0.12;
    for (const p of [this.o1.frequency, this.o2.frequency]) {
      if (o.slide) { p.setValueAtTime(f * 0.89, t); p.setTargetAtTime(f, t + 0.02, 0.06); }
      else if (o.grace) { p.setValueAtTime(f * Math.pow(2, o.grace / 12), t); p.setTargetAtTime(f, t + 0.06, 0.012); }
      else if (near) p.setTargetAtTime(f, t, 0.035);
      else p.setValueAtTime(f, t);
    }
    const g = this.amp.gain;
    g.setTargetAtTime(vol * 0.8, t, this.kind === 'erhu' ? 0.06 : 0.035);
    if (dur > 0.5) g.setTargetAtTime(vol, t + dur * 0.25, dur * 0.3);
    this.vib.gain.setTargetAtTime(0, t, 0.03);
    if (dur > 0.3) this.vib.gain.setTargetAtTime(o.vib ?? (this.kind === 'erhu' ? 24 : 14), t + Math.min(0.28, dur * 0.4), 0.15);
    if (!o.legato) g.setTargetAtTime(0, t + dur - Math.min(0.09, dur * 0.25), 0.045);
    this.last = t + dur;
  }
  stop(t) {
    if (this.dead) return; this.dead = true;
    try {
      this.amp.gain.cancelScheduledValues(t); this.amp.gain.setTargetAtTime(0, t, 0.08);
      for (const x of [this.o1, this.o2, this.lfo, this.nz]) x.stop(t + 0.6);
    } catch (e) { warn(e); }
  }
}

// Sustained chord: 'strings' | 'brass' | 'choir'
function pad(t, midis, dur, dest, o = {}) {
  const type = o.type || 'strings';
  const vol = (o.vol ?? 0.15) / Math.sqrt(midis.length || 1);
  const atk = o.attack ?? (type === 'brass' ? 0.08 : 0.5), rel = o.release ?? (type === 'brass' ? 0.25 : 0.9);
  const hold = Math.max(atk, dur), end = t + hold + rel + 0.05;
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk);
  g.gain.setValueAtTime(vol, t + hold); g.gain.linearRampToValueAtTime(0, t + hold + rel);
  let input;
  if (type === 'choir') {
    input = gain(1);
    for (const [f, q, a] of [[650, 6, 2.2], [1080, 8, 1.2], [2650, 10, 0.5]]) { const bp = filt('bandpass', f, q), ga = gain(a); input.connect(bp); bp.connect(ga); ga.connect(g); }
  } else {
    const lp = filt('lowpass', type === 'brass' ? 500 : 1500, type === 'brass' ? 2 : 0.6);
    if (type === 'brass') {
      lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(2400, t + atk * 1.5 + 0.05);
      lp.frequency.setTargetAtTime(1200, t + atk * 2 + 0.1, 0.3);
    }
    lp.connect(g); input = lp;
  }
  const lfo = A.createOscillator(); lfo.frequency.value = type === 'choir' ? 5.2 : 4.6;
  const lg = gain(type === 'choir' ? 11 : type === 'brass' ? 4 : 7); lfo.connect(lg);
  const det = type === 'choir' ? [-9, 9] : type === 'brass' ? [-5, 6] : [-8, 7];
  for (const m of midis) for (const d of det) {
    const s = A.createOscillator(); s.type = 'sawtooth'; s.frequency.value = mtof(m);
    s.detune.value = d + (rnd() - 0.5) * 6; lg.connect(s.detune);
    s.connect(input); s.start(t); s.stop(end);
  }
  lfo.start(t); lfo.stop(end);
  route(g, dest, o.wet ?? 0.45, o.pan || 0);
}
function stab(t, midis, dest, o = {}) {
  const vol = (o.vol ?? 0.2) / Math.sqrt(midis.length || 1), len = o.len || 0.4;
  const lp = filt('lowpass', 300, 3);
  lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3200, t + 0.02); lp.frequency.exponentialRampToValueAtTime(500, t + 0.28);
  const g = perc(t, vol, len, 0.008);
  for (const m of midis) { const s = osc('sawtooth', mtof(m), t); s.detune.value = (rnd() - 0.5) * 10; s.connect(lp); s.start(t); s.stop(t + len + 0.05); }
  lp.connect(g);
  route(g, dest, o.wet ?? 0.3, o.pan || 0);
}
function bass(t, midi, dur, dest, o = {}) {
  const f = mtof(midi), vol = o.vol ?? 0.3;
  const s1 = osc('sawtooth', f, t), s2 = osc('sine', f, t);
  const lp = filt('lowpass', 900, 1.5);
  lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + 0.15);
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(vol * 0.6, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
  const sg = gain(0.8);
  s1.connect(lp); lp.connect(g); s2.connect(sg); sg.connect(g);
  s1.start(t); s2.start(t); s1.stop(t + dur + 0.1); s2.stop(t + dur + 0.1);
  route(g, dest, o.wet ?? 0.12, o.pan || 0);
}
function whoosh(t, dest, f0, f1, dur, vol, o = {}) {
  const n = noise(t, BUF.white, t + dur + 0.05);
  const bp = filt('bandpass', f0, o.q || 1.4);
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = A.createGain(); g.gain.value = 0;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + dur * (o.peak || 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(bp); bp.connect(g);
  route(g, dest, o.wet ?? 0.15, o.pan || 0);
}
const VOWELS = {
  a: [[730, 9, 3], [1090, 11, 1.6], [2440, 16, 0.8]],
  o: [[570, 8, 3], [840, 10, 1.4], [2410, 16, 0.5]],
  u: [[520, 8, 3], [1190, 11, 1.1], [2390, 16, 0.4]],
  e: [[530, 8, 3], [1840, 13, 1.4], [2480, 16, 0.7]],
};
// Formant voice: shouts, grunts, crowd war cries.
function vox(t, dest, o) {
  const dur = o.dur, f0 = o.f0, sum = gain(1);
  const s = osc('sawtooth', f0 * 0.85, t);
  s.frequency.linearRampToValueAtTime(f0 * (o.rise || 1.15), t + dur * 0.3);
  s.frequency.linearRampToValueAtTime(f0 * (o.fall || 0.75), t + dur);
  const l = osc('sine', 6 + rnd() * 3, t), lg = gain(18); l.connect(lg); lg.connect(s.detune);
  for (const [f, q, a] of VOWELS[o.vowel || 'a']) { const bp = filt('bandpass', f * (o.shift || 1), q), g = gain(a); s.connect(bp); bp.connect(g); g.connect(sum); }
  const n = noise(t, BUF.white, t + dur); const nbp = filt('bandpass', 1800, 0.8);
  const ng = perc(t, o.vol * 0.5, 0.08 + dur * 0.2, 0.005);
  n.connect(nbp); nbp.connect(ng); ng.connect(sum);
  const amp = A.createGain(); amp.gain.value = 0;
  amp.gain.setValueAtTime(0.0001, t); amp.gain.exponentialRampToValueAtTime(Math.max(o.vol, 0.0002), t + 0.03);
  amp.gain.setValueAtTime(Math.max(o.vol, 0.0002), t + dur * 0.6); amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  sum.connect(amp);
  s.start(t); s.stop(t + dur + 0.05); l.start(t); l.stop(t + dur + 0.05);
  route(amp, dest, o.wet ?? 0.2, o.pan || 0);
}
function bird(t, dest, o) {
  const n = 2 + ((rnd() * 4) | 0), base = 2600 + rnd() * 2200;
  let tt = t;
  for (let k = 0; k < n; k++) {
    const s = osc('sine', base, tt);
    s.frequency.exponentialRampToValueAtTime(base * (1.15 + rnd() * 0.35), tt + 0.025);
    s.frequency.exponentialRampToValueAtTime(base * 0.92, tt + 0.07);
    const g = perc(tt, o.vol, 0.08, 0.008);
    s.connect(g); route(g, dest, 0.3, o.pan); s.start(tt); s.stop(tt + 0.1);
    tt += 0.09 + rnd() * 0.07;
  }
}

// ---------------------------------------------------------------- sound effects
// One recording of `name` as a layer inside a composed effect. o.only = file numbers to choose from,
// o.dur cuts it short. Returns false when the recordings are not loaded (callers then synthesize).
let synthOnly = false;
function smp(name, t, o = {}) {
  if (synthOnly) return false;
  let list = SAMPLE_BUF[name];
  if (!list || !list.length) return false;
  if (o.only) {
    list = list.filter(x => o.only.some(k => x.url.endsWith('/' + k + '.mp3')));
    if (!list.length) return false;
  }
  const chosen = typeof o.variant === 'number' ? list[o.variant % list.length] :
    o.variant && list.find(x => x.url.includes(o.variant));
  const it = chosen || pickVar(list), v = Math.max((o.vol ?? 1) * it.vol, 0.0002);
  const s = A.createBufferSource(); s.buffer = it.buf; s.playbackRate.value = o.rate || 1;
  const g = A.createGain(); g.gain.value = v; g.gain.setValueAtTime(v, t);
  // Skip the quiet lead-in on these takes so a short envelope still catches the transient.
  const offset = name === 'paper' && it.url.endsWith('/1.mp3') ? .45 :
    name === 'arrow' && it.url.endsWith('/3.mp3') ? .404 : 0;
  const len = (it.buf.duration - offset) / (o.rate || 1);
  s.connect(g); route(g, o.dest, o.wet ?? 0.12, o.pan || 0); s.start(t, offset);
  if (o.dur && o.dur < len) { g.gain.setValueAtTime(v, t + o.dur); g.gain.setTargetAtTime(0, t + o.dur, o.rel || 0.05); s.stop(t + o.dur + (o.rel || 0.05) * 6); }
  return true;
}
// A crowd of soldiers' voices from the recorded yells: n voices spread over `spread` seconds.
function voices(t, o, n, spread, c = {}) {
  let ok = false;
  for (let i = 0; i < n; i++) {
    ok = smp('cry', t + (i ? rnd() * spread : 0), { only: c.only, rate: (c.rate || 1) * (0.86 + rnd() * 0.3) * o.rate, vol: (c.vol || 0.2) * (0.7 + rnd() * 0.6) * o.vol,
      pan: clamp(o.pan + (rnd() - 0.5) * (c.width ?? 1.4), -1, 1), dest: o.dest, wet: c.wet ?? 0.35, dur: c.dur, rel: c.rel }) || ok;
  }
  return ok;
}
// Original dry recordings are short enough to layer without loading an entire
// performance per officer. Each one has a Web Audio equivalent for cold starts.
function layer(name, t, o, amount, rate = 1, pan = o.pan, dur) {
  const part = { ...o, vol: o.vol * amount, rate: o.rate * rate, pan: clamp(pan, -1, 1), dur };
  if (!smp(name, t, part)) SFX[name]?.(t, part);
}

// A pitched glint over a dull strike. Inharmonic upper modes die away first.
function glint(t, o, f, volume, len) {
  for (const [ratio, a, tail] of [[1, 1, 1], [1.504, .54, .79], [2.71, .28, .52], [4.16, .13, .25]]) {
    const tone = osc('sine', f * ratio * o.rate, t);
    const g = perc(t, a * volume * o.vol, tail * len, .003);
    tone.connect(g); route(g, o.dest, .23, o.pan);
    tone.start(t); tone.stop(t + tail * len + .01);
  }
}

// The card occupies just over a second on the real clock. The last swell
// breathes out before the first swing. Impacts are triggered by the animation.
function announce(t, o) {
  const side = o.pan;
  const note = (offset, midi, vol, bend) => pluck(t + offset, midi, o.dest,
    { inst: 'pipa', vol: vol * o.vol, pan: side * .6, wet: .24, dur: .42, bend });
  const beat = (dt, vol, rate = 1) => layer('hide', t + dt, o, vol, rate);
  const edge = (dt, vol, rate = 1) => layer('edge', t + dt, o, vol, rate);
  const air = (dt, vol, rate = 1) => layer('windcut', t + dt, o, vol, rate);
  duckMusic(t, .68, .72);
  if (o.officer === 'guanyu') {
    layer('jade', t, o, 1);
    note(.09, 50, .22, 'up');
    note(.275, 57, .14);
    return;
  }
  switch (o.arche) {
    case 'feint':
      note(0, 62, .31); note(.082, 69, .22); note(.28, 60, .28, 'down');
      layer('paper', t + .035, o, .34, .93); air(.57, .43, .81);
      break;
    case 'volley':
      for (let i = 0; i < 3; i++) note(i * .113, [50, 57, 62][i], .29);
      layer('arrow', t + .36, o, .64, .88); air(.61, .52, 1.24);
      break;
    case 'heaven':
      beat(0, .75, .86); edge(.07, .65, .79); edge(.22, .44, 1.15);
      glint(t + .26, o, 440, .11, 1.1); air(.56, .69, .8);
      break;
    case 'quake':
      beat(0, .98, .85); beat(.145, .53, 1.2); beat(.425, .79, .92);
      layer('lamellar', t + .44, o, .55, .89); air(.7, .48);
      break;
    case 'roar':
      beat(0, .92); beat(.113, .74, 1.3); beat(.29, .91, .82);
      note(.29, 45, .24); air(.45, .8, .7);
      break;
    case 'flurry':
      for (let i = 0; i < 3; i++) layer('edge', t + i * .132, o, .54, .97 + .14 * i, i % 2 ? -side : side, .195);
      beat(.27, .77); air(.59, .6);
      break;
    case 'charge':
      beat(0, .86); layer('gallop', t + .04, o, .76, 1.05); edge(.53, .63, .83);
      break;
    case 'dragon':
      beat(0, .76); note(.04, 50, .22, 'up'); note(.145, 57, .22); note(.215, 62, .21);
      air(.31, .63, .66); edge(.65, .55, 1.15);
      break;
    case 'fire':
      beat(0, .71); layer('fire', t + .05, o, .66, 1.27, side, .64);
      note(.25, 50, .22); air(.49, .72, .75);
      break;
    case 'lightning':
      edge(0, .57, 1.42); edge(.12, .43, 1.7); beat(.245, .87, .83);
      glint(t + .29, o, 587, .11, .76); air(.52, .56);
      break;
    case 'rally':
      beat(0, .86); beat(.23, .57, 1.28);
      note(.04, 50, .24); note(.165, 57, .22); note(.36, 62, .29, 'up'); air(.53, .47);
      break;
    case 'crescent':
    default:
      edge(0, .84, .9); beat(.073, .85); note(.22, 57, .19, 'up');
      air(.47, .74, .74);
  }
}

// Each fn(t, o) with o = {vol, pan, rate, dest}.
const SFX = {
  signature: announce,
  jade(t, o) {
    drum(t, o.dest, { freq: 76, decay: .9, vol: .57 * o.vol, pan: o.pan });
    glint(t + .03, o, 294, .12, 1.13); glint(t + .23, o, 440, .15, 1.29);
    whoosh(t + .54, o.dest, 360, 1900, .55, .28 * o.vol, { pan: o.pan, peak: .64 });
  },
  hide(t, o) { drum(t, o.dest, { freq: 86 * o.rate, decay: .7, vol: .54 * o.vol, pan: o.pan }); },
  edge(t, o) {
    thock(t, o.dest, { freq: 970 * o.rate, vol: .32 * o.vol, pan: o.pan });
    glint(t, o, 675, .17, .68);
  },
  windcut(t, o) { whoosh(t, o.dest, 1650 * o.rate, 240, .35 / o.rate, .43 * o.vol, { pan: o.pan, peak: .38, q: .76 }); },
  gallop(t, o) { SFX.horse(t, o); },
  lamellar(t, o) {
    SFX.hit(t + .03, { ...o, vol: o.vol * .63 });
    glint(t + .065, o, 510, .072, .17); glint(t + .115, o, 725, .053, .13);
  },
  // The two contestants share one opening accent during simultaneous signatures.
  twinCall(t, o) {
    layer('edge', t, o, .82, .9, -.42);
    layer('edge', t + .138, o, .76, 1.17, .42);
    layer('hide', t + .155, o, .88, .92, 0);
    layer('windcut', t + .61, o, .71, .78, 0);
    duckMusic(t, .68, .7);
  },
  brace(t, o) {
    layer('wood', t, o, .63, .92);
    layer('edge', t + .026, o, .54, .81, o.pan, .145);
  },
  glance(t, o) {
    layer('edge', t, o, .69, 1.34, o.pan, .092);
    layer('arrowhit', t + .007, o, .78, 1.15);
  },
  evade(t, o) {
    layer('windcut', t, o, .71, 1.5);
    layer('step', t + .087, o, .8, .87, -o.pan);
  },
  finishingHit(t, o) {
    layer('hide', t, o, .9, .84);
    layer('edge', t + .048, o, .58, .71);
    glint(t + .05, o, 293.66, .093, .9);
    duckMusic(t, .65, .34);
  },
  alert(t, o) {
    thock(t, o.dest, { freq: 620, vol: .34 * o.vol, pan: o.pan });
    for (const [offset, midi] of [[0, 57], [.135, 50]]) {
      pluck(t + offset, midi, o.dest, { inst: 'pipa', vol: .29 * o.vol, dur: .33, pan: o.pan });
    }
  },
  page(t, o) {
    layer('paper', t, o, .23, 1.21, o.pan, .135);
    thock(t, o.dest, { freq: 815, decay: .043, vol: .2 * o.vol, wet: .08, pan: o.pan });
  },
  chop(t, o) { SFX.hit(t, o); },
  glass(t, o) { glint(t, o, 1220, .12, .34); },
  // A four-note rising call for a chapter, answered by the court's short seal cadence.
  chapter(t, o) {
    drum(t,o.dest,{freq:74,decay:1.1,vol:.48*o.vol,wet:.45});
    [50,57,62,65,69].forEach((n,i)=>pluck(t+[0,.105,.16,.245,.44][i], n, o.dest,
      {vol:(i===4?.32:.19)*o.vol, pan:(i-2)*.14, bend:i===4?'vib':null, wet:.46}));
    swell(t,.46,o.dest,{vol:.14*o.vol});
  },
  edict(t, o) {
    thock(t,o.dest,{freq:545,decay:.12,vol:.22*o.vol,wet:.22});
    pluck(t+.03,69,o.dest,{inst:'pipa',vol:.2*o.vol,pan:-.1});
    pluck(t+.115,74,o.dest,{vol:.19*o.vol,pan:.14,wet:.34});
  },
  muster(t, o) {
    drum(t,o.dest,{freq:64,decay:1.05,vol:.56*o.vol,wet:.4});
    drum(t+.09,o.dest,{freq:128,decay:.42,vol:.31*o.vol,pan:.18});
    swell(t,.32,o.dest,{vol:.16*o.vol});
  },
  click(t, o) {
    if (!smp('click', t, { ...o, vol: .56 * o.vol, rate: .84 * o.rate, wet: .025 }))
      thock(t, o.dest, { freq: 990, vol: .15 * o.vol, decay: .04, pan: o.pan });
    thock(t, o.dest, { freq: 590, vol: .14 * o.vol, decay: .057, wet: .055, pan: o.pan });
  },
  select(t, o) {
    smp('select', t, { ...o, vol: .42 * o.vol, rate: .92 * o.rate, wet: .04 });
    pluck(t, 69 + semis(o.rate), o.dest, { inst: 'pipa', vol: .19 * o.vol, dur: .085, pan: o.pan, wet: .085 });
  },
  confirm(t, o) {
    thock(t, o.dest, { freq: 655, decay: .065, vol: .19 * o.vol, pan: o.pan });
    for (const [dt, m] of [[0, 62], [.069, 69]]) pluck(t + dt, m + semis(o.rate), o.dest, { vol: .215 * o.vol, dur: .23, wet: .18, pan: o.pan });
  },
  cancel(t, o) {
    smp('cancel', t, { ...o, vol: .32 * o.vol, rate: .79 * o.rate, wet: .04 });
    pluck(t, 57 + semis(o.rate), o.dest, { inst: 'pipa', vol: .18 * o.vol, dur: .11, wet: .09, pan: o.pan });
  },
  open(t, o) {
    layer('paper', t, o, .38, 1.1, o.pan, .22);
    pluck(t + .034, 67 + semis(o.rate), o.dest, { vol: .17 * o.vol, dur: .15, pan: o.pan, wet: .15 });
  },
  close(t, o) {
    layer('paper', t, o, .27, 1.31, o.pan, .13);
    thock(t + .048, o.dest, { freq: 512, vol: .22 * o.vol, decay: .065, pan: o.pan });
  },
  march(t, o) {
    const sum = gain(1), real = !synthOnly && !!(SAMPLE_BUF.step && SAMPLE_BUF.step.length);
    if (real) for (let k = 0; k < 10; k++) smp('step', t + k * 0.091 + rnd() * 0.023, { vol: (1 + rnd() * 0.9) * o.vol, rate: (0.8 + rnd() * 0.3) * o.rate, pan: clamp(o.pan + (rnd() - 0.5) * 0.9, -1, 1), dest: o.dest, wet: 0.15 });
    for (let k = real ? 7 : 0; k < 14; k++) {
      const tt = t + k * 0.075 + rnd() * 0.04;
      const n = noise(tt, BUF.brown, tt + 0.12); const lp = filt('lowpass', 220 + rnd() * 160, 0.8);
      const g = perc(tt, (0.5 + rnd() * 0.5) * o.vol, 0.09); n.connect(lp); lp.connect(g); g.connect(sum);
      if (rnd() < 0.6) {
        const j = noise(tt + 0.01, BUF.white, tt + 0.06); const hp = filt('highpass', 6000 * o.rate);
        const jg = perc(tt + 0.01, (0.02 + 0.05 * rnd()) * o.vol, 0.03); j.connect(hp); hp.connect(jg); jg.connect(sum);
      }
    }
    route(sum, o.dest, 0.12, o.pan);
  },
  clash(t, o) {
    const r = o.rate * (0.9 + rnd() * 0.2), sum = gain(1);
    for (const [f, a, d] of [[2280, 0.5, 0.32], [3410, 0.36, 0.22], [5130, 0.24, 0.14], [7020, 0.14, 0.09]]) {
      const s = osc('sine', f * r * (1 + (rnd() - 0.5) * 0.04), t);
      const dd = d * (0.8 + rnd() * 0.6), g = perc(t, a * o.vol * 0.35, dd);
      s.connect(g); g.connect(sum); s.start(t); s.stop(t + dd + 0.05);
    }
    const n = noise(t, BUF.white, t + 0.08); const hp = filt('highpass', 2600 * r, 0.7); const ng = perc(t, 0.45 * o.vol, 0.045);
    n.connect(hp); hp.connect(ng); ng.connect(sum);
    const k = osc('triangle', 520 * r, t); k.frequency.exponentialRampToValueAtTime(300 * r, t + 0.04);
    const kg = perc(t, 0.2 * o.vol, 0.05); k.connect(kg); kg.connect(sum); k.start(t); k.stop(t + 0.07);
    route(sum, o.dest, 0.22, o.pan);
  },
  hit(t, o) {
    const sum = gain(1);
    const n = noise(t, BUF.white, t + 0.15); const lp = filt('lowpass', 1100 * o.rate, 1); const ng = perc(t, 0.5 * o.vol, 0.1);
    n.connect(lp); lp.connect(ng); ng.connect(sum);
    const s = osc('sine', 130 * o.rate, t); s.frequency.exponentialRampToValueAtTime(48 * o.rate, t + 0.12);
    const sg = perc(t, 0.7 * o.vol, 0.14); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + 0.16);
    route(sum, o.dest, 0.08, o.pan);
  },
  slash(t, o) { whoosh(t, o.dest, 450 * o.rate, 4200 * o.rate, 0.17, 0.4 * o.vol, { pan: o.pan, peak: 0.45, q: 1.8 }); },
  arrow(t, o) {
    pluck(t, 47 + semis(o.rate) + ((rnd() * 3) | 0), o.dest, { inst: 'pipa', vol: 0.35 * o.vol, pan: o.pan, wet: 0.1, dur: 0.18 });
    whoosh(t + 0.02, o.dest, 3800 * o.rate, 1400 * o.rate, 0.32, 0.12 * o.vol, { pan: o.pan, peak: 0.3, q: 2.5 });
  },
  arrowhit(t, o) {
    const sum = gain(1);
    const n = noise(t, BUF.white, t + 0.06); const bp = filt('bandpass', 1500 * o.rate, 1.4); const ng = perc(t, 0.5 * o.vol, 0.05);
    n.connect(bp); bp.connect(ng); ng.connect(sum);
    const s = osc('sine', 320 * o.rate, t); s.frequency.exponentialRampToValueAtTime(110 * o.rate, t + 0.05);
    const sg = perc(t, 0.5 * o.vol, 0.07); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + 0.09);
    route(sum, o.dest, 0.06, o.pan);
  },
  horse(t, o) {
    const sum = gain(1), P = [0, 0.085, 0.175];
    for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) {
      const tt = t + c * 0.36 + P[k] + rnd() * 0.012;
      const v = o.vol * (k === 2 ? 0.7 : 0.45) * (0.8 + rnd() * 0.3);
      const s = osc('sine', 190 * o.rate, tt); s.frequency.exponentialRampToValueAtTime(70 * o.rate, tt + 0.05);
      const sg = perc(tt, v, 0.07); s.connect(sg); sg.connect(sum); s.start(tt); s.stop(tt + 0.09);
      const n = noise(tt, BUF.white, tt + 0.05); const bp = filt('bandpass', 900 * o.rate, 1); const ng = perc(tt, v * 0.6, 0.035);
      n.connect(bp); bp.connect(ng); ng.connect(sum);
    }
    route(sum, o.dest, 0.12, o.pan);
  },
  charge(t, o) {
    // an army's war cry: a small chorus of short calls, over a rumble and a war drum
    if (!voices(t, o, 5, .24, { only: [1, 2, 5], rate: .99, vol: .31, dur: .32, rel: .061, wet: .26 })) for (let k = 0; k < 6; k++) {
      vox(t + rnd() * 0.25, o.dest, { f0: (115 + rnd() * 110) * o.rate, dur: 1.0 + rnd() * 0.6, vowel: rnd() < 0.5 ? 'a' : 'o', vol: 0.22 * o.vol, rise: 1.2 + rnd() * 0.15, fall: 0.9, pan: o.pan + (rnd() - 0.5) * 0.8, wet: 0.35 });
    }
    const n = noise(t, BUF.pink, t + 1.8); const bp = filt('bandpass', 700, 0.6); const g = env(t, 0.35 * o.vol, 0.4, 1.7);
    n.connect(bp); bp.connect(g); route(g, o.dest, 0.3, o.pan);
    drum(t, o.dest, { freq: 62, decay: 0.9, vol: 0.6 * o.vol, wet: 0.35, pan: o.pan });
  },
  cry(t, o) {
    vox(t, o.dest, { f0: (150 + rnd() * 90) * o.rate, dur: 0.38 + rnd() * 0.15, vowel: pick(['a', 'a', 'o', 'e']), vol: 0.5 * o.vol, rise: 1.25, fall: 0.85, pan: o.pan, wet: 0.25 });
  },
  die(t, o) {
    vox(t, o.dest, { f0: (170 + rnd() * 60) * o.rate, dur: 0.45 + rnd() * 0.2, vowel: pick(['u', 'o', 'a']), vol: 0.45 * o.vol, rise: 1.05, fall: 0.55, pan: o.pan, wet: 0.2 });
    SFX.hit(t, { ...o, vol: o.vol * 0.5 });
  },
  // A Musou: a riser for o.len seconds, then gong, drum and cymbal. The battle sends the two halves apart
  // (o.part 'rise' at the press, 'hit' at the release), so a move cut short never lands its hit.
  musou(t, o) {
    const T = clamp(num(o.len, 0.95), 0.4, 2), sum = gain(1);
    if (o.part === 'hit') { musouHit(t, o); duckMusic(t, 0.35, 1.2); return; }
    const lp = filt('lowpass', 350, 7);
    lp.frequency.setValueAtTime(350, t); lp.frequency.exponentialRampToValueAtTime(7000, t + T);
    const amp = env(t, 0.32 * o.vol, T * 0.9, T + 0.25);
    for (const [type, m, a] of [['sawtooth', 1, 0.5], ['square', 1.498, 0.25], ['sawtooth', 2.005, 0.3]]) {
      const s = osc(type, 98 * m * o.rate, t); s.frequency.exponentialRampToValueAtTime(784 * m * o.rate, t + T);
      const g = gain(a); s.connect(g); g.connect(lp); s.start(t); s.stop(t + T + 0.3);
    }
    lp.connect(amp); amp.connect(sum);
    const n = noise(t, BUF.white, t + T + 0.05); const hp = filt('highpass', 3000, 0.7);
    hp.frequency.setValueAtTime(3000, t); hp.frequency.exponentialRampToValueAtTime(9000, t + T);
    const ng = A.createGain(); ng.gain.value = 0;
    ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.18 * o.vol, t + T); ng.gain.linearRampToValueAtTime(0, t + T + 0.02);
    n.connect(hp); hp.connect(ng); ng.connect(sum);
    route(sum, o.dest, 0.3, o.pan);
    if (o.part !== 'rise') musouHit(t + T, o);
    duckMusic(t, 0.35, T + 1.2);
  },
  // A man or a beam into the river: the slap of the water, then the spray falling back.
  splash(t, o) {
    const D = 0.75 / o.rate, sum = gain(1);
    const n = noise(t, BUF.white, t + D); const lp = filt('lowpass', 4200 * o.rate, 0.6);
    lp.frequency.setValueAtTime(4200 * o.rate, t); lp.frequency.exponentialRampToValueAtTime(420, t + D);
    const g = env(t, 0.36 * o.vol, 0.006, D); n.connect(lp); lp.connect(g); g.connect(sum);
    const b = noise(t + 0.05, BUF.crackle, t + D); const bp = filt('bandpass', 1700 * o.rate, 1.4); const bg = env(t + 0.05, 0.22 * o.vol, 0.05, D * 0.9);
    b.connect(bp); bp.connect(bg); bg.connect(sum);
    route(sum, o.dest, 0.3, o.pan);
    drum(t, o.dest, { freq: 64 * o.rate, decay: 0.22, vol: 0.32 * o.vol, skin: 0.9, bright: 900, knock: 0.15, pan: o.pan });
  },
  // A prow driven into a hull: timbers split, and the whole ship groans.
  crash(t, o) {
    drum(t, o.dest, { freq: 52 * o.rate, decay: 0.7, vol: 0.85 * o.vol, skin: 0.8, bright: 1300, knock: 0.6, pan: o.pan });
    for (let i = 0; i < 5; i++) block(t + 0.02 + i * 0.035 + Math.random() * 0.02, o.dest, { freq: (500 + Math.random() * 700) * o.rate, vol: 0.28 * o.vol, pan: o.pan });
    SFX.creak(t + 0.12, { ...o, vol: o.vol * 0.8 });
  },
  // Timbers rubbing as two ships grind together, or a deck loaded with men.
  creak(t, o) {
    const D = 0.9, sum = gain(1);
    const s = osc('sawtooth', 95 * o.rate, t); s.frequency.setValueAtTime(95 * o.rate, t); s.frequency.linearRampToValueAtTime(140 * o.rate, t + D * 0.6); s.frequency.linearRampToValueAtTime(110 * o.rate, t + D);
    const bp = filt('bandpass', 620 * o.rate, 6); const g = env(t, 0.12 * o.vol, 0.18, D);
    s.connect(bp); bp.connect(g); g.connect(sum); s.start(t); s.stop(t + D + 0.05);
    route(sum, o.dest, 0.35, o.pan);
  },
  fire(t, o) {
    const D = 1.6, sum = gain(1);
    const n = noise(t, BUF.brown, t + D); const lp = filt('lowpass', 250, 0.9);
    lp.frequency.setValueAtTime(250, t); lp.frequency.exponentialRampToValueAtTime(2600 * o.rate, t + 0.25); lp.frequency.exponentialRampToValueAtTime(600, t + D);
    const g = env(t, 0.9 * o.vol, 0.12, D); n.connect(lp); lp.connect(g); g.connect(sum);
    const h = noise(t, BUF.white, t + D); const hb = filt('bandpass', 1400 * o.rate, 0.6); const hg = env(t, 0.18 * o.vol, 0.2, D * 0.9);
    h.connect(hb); hb.connect(hg); hg.connect(sum);
    const c = noise(t, BUF.crackle, t + D); const ch = filt('highpass', 1200); const cg = env(t, 0.6 * o.vol, 0.15, D);
    c.connect(ch); ch.connect(cg); cg.connect(sum);
    route(sum, o.dest, 0.3, o.pan);
  },
  thunder(t, o) {
    const sum = gain(1);
    for (const dt of [0, 0.06, 0.13]) {
      const n = noise(t + dt, BUF.white, t + dt + 0.3); const hp = filt('highpass', 900 + rnd() * 900);
      const g = perc(t + dt, (dt ? 0.5 : 0.9) * o.vol, 0.22); n.connect(hp); hp.connect(g); g.connect(sum);
    }
    const r = noise(t, BUF.brown, t + 3.4); const lp = filt('lowpass', 160 * o.rate, 0.8);
    const rg = A.createGain(); rg.gain.value = 0;
    rg.gain.setValueAtTime(0.0001, t); rg.gain.exponentialRampToValueAtTime(Math.max(o.vol, 0.0002), t + 0.1);
    let tt = t + 0.1;
    for (let k = 0; k < 7; k++) { tt += 0.25 + rnd() * 0.2; rg.gain.linearRampToValueAtTime((0.25 + rnd() * 0.75) * o.vol * (1 - k / 8), tt); }
    rg.gain.linearRampToValueAtTime(0.0001, t + 3.3);
    r.connect(lp); lp.connect(rg); rg.connect(sum);
    route(sum, o.dest, 0.5, o.pan);
    duckMusic(t, 0.5, 1.5);
  },
  wind(t, o) {
    const D = 2.8, sum = gain(1);
    for (let b = 0; b < 2; b++) {
      const n = noise(t, BUF.pink, t + D); const bp = filt('bandpass', 500, 4 + b * 2);
      const c = new Float32Array(64), ph = rnd() * 6;
      for (let i = 0; i < 64; i++) { const x = i / 63; c[i] = (350 + b * 500) * o.rate * (1 + 0.9 * x) * (1 + 0.35 * Math.sin(ph + x * 18)); }
      bp.frequency.setValueCurveAtTime(c, t, D);
      const g = A.createGain(); g.gain.value = 0;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.6 * o.vol, t + 0.7);
      g.gain.setValueAtTime(1.6 * o.vol, t + D - 0.8); g.gain.linearRampToValueAtTime(0.0001, t + D);
      n.connect(bp); bp.connect(g); g.connect(sum);
    }
    route(sum, o.dest, 0.35, o.pan);
  },
  quake(t, o) {
    const D = 2.2, sum = gain(1);
    const s = osc('sine', 52 * o.rate, t); s.frequency.exponentialRampToValueAtTime(26 * o.rate, t + D);
    const sg = env(t, 0.9 * o.vol, 0.02, D); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + D + 0.05);
    const n = noise(t, BUF.brown, t + D); const lp = filt('lowpass', 140, 1); const ng = env(t, o.vol, 0.08, D);
    n.connect(lp); lp.connect(ng); ng.connect(sum);
    const r = noise(t + 0.1, BUF.crackle, t + D * 0.8); const rb = filt('bandpass', 600, 0.8); const rg = env(t + 0.1, 0.4 * o.vol, 0.2, D * 0.7);
    r.connect(rb); rb.connect(rg); rg.connect(sum);
    route(sum, o.dest, 0.3, o.pan);
    duckMusic(t, 0.5, 1.4);
  },
  // ---- super-move sounds ----
  // blade whoosh with a metallic ring
  whoosh(t, o) {
    const D = 0.42, sum = gain(1);
    const n = noise(t, BUF.white, t + D); const bp = filt('bandpass', 500, 1.6);
    bp.frequency.setValueAtTime(500 * o.rate, t); bp.frequency.exponentialRampToValueAtTime(3800 * o.rate, t + D * 0.45); bp.frequency.exponentialRampToValueAtTime(900 * o.rate, t + D);
    const g = A.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9 * o.vol, t + D * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + D);
    n.connect(bp); bp.connect(g); g.connect(sum);
    for (const [f, a] of [[2630, 0.07], [3950, 0.05], [5210, 0.03]]) {
      const s = osc('sine', f * o.rate, t + D * 0.35); const sg = perc(t + D * 0.35, a * o.vol, 0.9);
      s.connect(sg); sg.connect(sum); s.start(t + D * 0.35); s.stop(t + D * 0.35 + 1);
    }
    route(sum, o.dest, 0.25, o.pan);
  },
  // huge impact: sub drop, blast noise, debris, taiko
  boom(t, o) {
    const D = 2.4, sum = gain(1);
    const s = osc('sine', 95 * o.rate, t); s.frequency.exponentialRampToValueAtTime(28 * o.rate, t + 1.1);
    const sg = env(t, 0.65 * o.vol, 0.01, 1.6); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + 1.7);
    const n = noise(t, BUF.brown, t + D); const lp = filt('lowpass', 2400, 0.7);
    lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(180, t + 1.4);
    const ng = env(t, 0.7 * o.vol, 0.006, D); n.connect(lp); lp.connect(ng); ng.connect(sum);
    const w = noise(t, BUF.white, t + 0.25); const wh = filt('highpass', 1500); const wg = perc(t, 0.32 * o.vol, 0.2);
    w.connect(wh); wh.connect(wg); wg.connect(sum);
    const c = noise(t + 0.15, BUF.crackle, t + D); const cb = filt('bandpass', 900, 0.7); const cg = env(t + 0.15, 0.35 * o.vol, 0.1, D - 0.2);
    c.connect(cb); cb.connect(cg); cg.connect(sum);
    route(sum, o.dest, 0.45, o.pan);
    drum(t, o.dest, { freq: 48, decay: 1.3, vol: 0.7 * o.vol, skin: 0.7, wet: 0.4 }); // levels kept under full scale so the limiter does not crush it
    duckMusic(t, 0.4, 1.4);
  },
  // A rolling drum and a tightly gated unison shout, only for explicit roar moves.
  roar(t, o) {
    layer('hide', t, o, .94, .87);
    if (!voices(t + .04, o, 4, .052, { only: [1, 2, 5], vol: .4, rate: .92, dur: .31, rel: .084, wet: .31 })) {
      layer('windcut', t + .04, o, .79, .68);
    }
    layer('hide', t + .176, o, .54, 1.18);
    duckMusic(t, .68, .43);
  },
  // dragon roar: formant-swept growl with tremolo and wind
  dragon(t, o) {
    const D = 1.9, sum = gain(1);
    const s = osc('sawtooth', 62 * o.rate, t);
    s.frequency.linearRampToValueAtTime(150 * o.rate, t + 0.35); s.frequency.linearRampToValueAtTime(118 * o.rate, t + 1.1); s.frequency.linearRampToValueAtTime(48 * o.rate, t + D);
    const s2 = osc('sawtooth', 63.5 * o.rate, t); s2.frequency.linearRampToValueAtTime(152 * o.rate, t + 0.35); s2.frequency.linearRampToValueAtTime(49 * o.rate, t + D);
    const trem = osc('sine', 23, t), tg = gain(0.45); trem.connect(tg);
    const amp = env(t, 0.75 * o.vol, 0.12, D); tg.connect(amp.gain);
    for (const [f, q, a] of [[700, 5, 1], [1150, 6, 0.6], [2600, 8, 0.25]]) {
      const bp = filt('bandpass', f, q); bp.frequency.setValueAtTime(f * 0.6, t); bp.frequency.linearRampToValueAtTime(f, t + 0.4); bp.frequency.linearRampToValueAtTime(f * 0.7, t + D);
      const g = gain(a); s.connect(bp); s2.connect(bp); bp.connect(g); g.connect(amp);
    }
    amp.connect(sum);
    s.start(t); s2.start(t); trem.start(t); s.stop(t + D); s2.stop(t + D); trem.stop(t + D);
    const n = noise(t, BUF.pink, t + D); const nb = filt('bandpass', 1800, 1.2); const ng = env(t, 0.35 * o.vol, 0.3, D);
    n.connect(nb); nb.connect(ng); ng.connect(sum);
    route(sum, o.dest, 0.45, o.pan);
    duckMusic(t, 0.45, 1.5);
  },
  // heavenly choir swell (falling sky blade)
  heaven(t, o) {
    const D = 1.3, sum = gain(1);
    const lp = filt('lowpass', 900, 1); lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(5000, t + D);
    const amp = A.createGain(); amp.gain.value = 0;
    amp.gain.setValueAtTime(0.0001, t); amp.gain.exponentialRampToValueAtTime(0.7 * o.vol, t + D * 0.85); amp.gain.exponentialRampToValueAtTime(0.0001, t + D + 0.5);
    for (const m of [57, 64, 69, 72, 76]) for (const dt of [-7, 7]) {
      const s = osc('sawtooth', 440 * Math.pow(2, (m - 69) / 12) * o.rate, t); s.detune.value = dt;
      const g = gain(0.09); s.connect(g); g.connect(lp); s.start(t); s.stop(t + D + 0.6);
    }
    const f1 = filt('peaking', 800, 1.5, 8); lp.connect(f1); f1.connect(amp); amp.connect(sum);
    route(sum, o.dest, 0.6, o.pan);
  },
  // A short roll for reversals of fortune.
  sting(t, o) {
    layer('hide', t, o, .73, .91);
    layer('hide', t + .136, o, .51, 1.13);
    layer('edge', t + .195, o, .61, .72);
    pluck(t + .21, 48, o.dest, { inst: 'pipa', vol: .32 * o.vol, wet: .2, pan: o.pan });
    duckMusic(t, .66, .5);
  },
  gong(t, o) { gong(t, o.dest, { freq: 82 * o.rate, dur: 5.5, vol: 0.65 * o.vol, bend: -0.035, pan: o.pan }); },
  drum(t, o) { // war drum: the recorded bass drum is nearly all sub-bass, so a stick attack is layered on it
    if (smp('drum', t, { vol: .84 * o.vol, rate: o.rate, pan: o.pan, dest: o.dest, wet: .14, dur: o.dur ?? .51, rel: .088 })) thock(t, o.dest, { freq: 470 * o.rate, vol: 0.5 * o.vol, decay: 0.11, q: 1.2, pan: o.pan, wet: 0.2 });
    else drum(t, o.dest, { freq: 62 * o.rate, decay: 0.9, vol: 0.9 * o.vol, skin: 0.5, wet: 0.35, pan: o.pan });
  },
  horn(t, o) { horn(t, o.dest, { rate: o.rate, vol: 0.45 * o.vol, pan: o.pan }); duckMusic(t, 0.6, 1.6); },
  levelup(t, o) {
    const r = semis(o.rate), sc = scale(67, GONG);
    for (let k = 0; k <= 10; k++) pluck(t + k * 0.034, sc(k) + r, o.dest, { vol: (0.16 + k * 0.012) * o.vol, pan: o.pan + (k / 10 - 0.5) * 0.6, wet: 0.35 });
    const tt = t + 0.4;
    [2093, 2637, 3136, 4186].forEach((f, i) => {
      const s = osc('sine', f * o.rate, tt + i * 0.03); const g = perc(tt + i * 0.03, 0.07 * o.vol, 1.4);
      s.connect(g); route(g, o.dest, 0.5, o.pan); s.start(tt + i * 0.03); s.stop(tt + 1.5);
    });
    gong(tt, o.dest, { freq: 330 * o.rate, dur: 1.6, vol: 0.25 * o.vol, bend: 0.12, pan: o.pan });
    duckMusic(t, 0.6, 1.2);
  },
  capture(t, o) {
    gong(t, o.dest, { freq: 300 * o.rate, dur: 1.5, vol: 0.32 * o.vol, bend: 0.14, pan: o.pan });
    drum(t, o.dest, { freq: 75, decay: 0.6, vol: 0.8 * o.vol, pan: o.pan });
    drum(t + 0.2, o.dest, { freq: 70, decay: 0.8, vol: 0.9 * o.vol, pan: o.pan });
    [62, 67, 69, 74].forEach((m, i) => pluck(t + 0.22 + i * 0.02, m + semis(o.rate), o.dest, { vol: 0.22 * o.vol, wet: 0.35, pan: o.pan }));
    duckMusic(t, 0.55, 1.2);
  },
  // Battle won. Drums, cymbal, gong and a rising zither run: the fanfare itself is the victory music,
  // so nothing here plays a tune that could clash with it (the run is C minor pentatonic, the fanfare's key).
  victory(t, o) {
    const sc = scale(60, YU);
    [0, 0.15, 0.3].forEach((dt, i) => SFX.drum(t + dt, { ...o, vol: (0.5 + i * 0.12) * o.vol, rate: 1.15, dur: 0.3 }));
    for (let k = 0; k <= 9; k++) pluck(t + 0.04 + k * 0.042, sc(k + 2), o.dest, { vol: (0.14 + k * 0.012) * o.vol, pan: o.pan + (k / 9 - 0.5) * 0.6, wet: 0.35 });
    const h = t + 0.5;
    SFX.drum(h, { ...o, vol: 0.95 * o.vol, rate: 0.9 });
    cymbal(h, o.dest, { vol: 0.34 * o.vol, dur: 2.4 });
    if (!smp('gong', h, { vol: 0.5 * o.vol, rate: 1.12, dest: o.dest, wet: 0.3, dur: 2.6, rel: 0.7 })) gong(h, o.dest, { freq: 98, dur: 4, vol: 0.4 * o.vol });
    // no duck: the sting plays over the start of the victory theme, which should swell with it
  },
  // A battle won without a wound (js/flawless.js): a drum roll that gathers, a run up two octaves, gong and cymbals on
  // the top note, and the whole army shouting three times.
  flawless(t, o) {
    const sc = scale(60, YU), h = t + 0.78;
    for (let i = 0, d = 0; i < 9; i++, d += 0.13 - i * 0.009) SFX.drum(t + d, { ...o, vol: (0.3 + i * 0.06) * o.vol, rate: 1.05 + i * 0.03, dur: 0.25 });
    for (let k = 0; k <= 13; k++) pluck(t + 0.1 + k * 0.05, sc(k), o.dest, { vol: (0.1 + k * 0.013) * o.vol, pan: o.pan + (k / 13 - 0.5) * 0.8, wet: 0.4 });
    SFX.drum(h, { ...o, vol: o.vol, rate: 0.85 });
    cymbal(h, o.dest, { vol: 0.36 * o.vol, dur: 2.8 });
    if (!smp('gong', h, { vol: 0.6 * o.vol, rate: 1.05, dest: o.dest, wet: 0.35, dur: 3, rel: 0.8 })) gong(h, o.dest, { freq: 98, dur: 4.5, vol: 0.45 * o.vol });
    [10, 12, 14].forEach((d, i) => pluck(h + i * 0.03, sc(d), o.dest, { vol: 0.22 * o.vol, pan: o.pan + (i - 1) * 0.3, wet: 0.5, bend: i === 2 ? 'vib' : undefined }));
    [0.75, 1.3, 1.85].forEach((dt, i) => SFX.drill(h + dt, { ...o, vol: (0.75 + i * 0.12) * o.vol, rate: 1 + i * 0.03 }));
    SFX.cheer(h + 2.25, { ...o, vol: 0.8 * o.vol });
  },
  // Battle or city lost. Two slow drum beats, a low gong and a falling zither figure (A G D, which sits in
  // the D minor of the defeat theme). No buzzy sustained tones.
  defeat(t, o) {
    SFX.drum(t, { ...o, vol: 0.85 * o.vol, rate: 0.92 });
    SFX.drum(t + 0.55, { ...o, vol: 0.7 * o.vol, rate: 0.8 });
    if (!smp('gong', t + 0.55, { vol: 0.6 * o.vol, rate: 0.75, dest: o.dest, wet: 0.35, dur: 2.8, rel: 0.9 })) gong(t + 0.55, o.dest, { freq: 73, dur: 5, vol: 0.45 * o.vol, bend: -0.06 });
    [[69, 0.62, 0.42], [67, 0.98, 0.4], [62, 1.4, 0.46]].forEach(([m, dt, v], i) => pluck(t + dt, m, o.dest, { vol: v * o.vol, pan: o.pan, wet: 0.45, bend: i === 2 ? 'down' : undefined }));
    pluck(t + 1.4, 50, o.dest, { vol: 0.36 * o.vol, pan: o.pan, wet: 0.45 });
    whoosh(t + 0.5, o.dest, 1500, 380, 1.7, 0.1 * o.vol, { peak: 0.2, q: 0.7, wet: 0.4, pan: o.pan });
    duckMusic(t, 0.5, 1.6);
  },
  duelHit(t, o) {
    if (!smp('duelHit', t, { ...o, vol: .89 * o.vol, dur: .2, rel: .025 })) play('hit', t, o);
    thock(t + .005, o.dest, { freq: 510 * o.rate, vol: .25 * o.vol, decay: .083, pan: o.pan });
  },
  duelGuard(t, o) {
    if (!smp('duelGuard', t, { ...o, vol: .76 * o.vol, wet: .1 })) play('clash', t, { ...o, vol: .48 * o.vol });
    layer('edge', t + .007, o, .51, 1.12, o.pan, .165);
  },
  duelParry(t, o) {
    layer('edge', t, o, .83, 1.29);
    layer('windcut', t + .007, o, .43, 1.34, -o.pan);
    glint(t + .024, o, 878, .056, .48);
  },
  duelBreak(t, o) {
    layer('wood', t, o, .81, .84);
    layer('lamellar', t + .019, o, .89, 1.2);
    layer('edge', t + .021, o, .52, 1.42, -o.pan, .155);
  },
  duelDash(t, o) { layer('windcut', t, o, .68, 1.28); },
  // ---- the blows of a duel on horseback (js/duel.js RIDE_TECH). Each is recorded weapon and armour sounds
  // layered at the moment of impact (the swing's rush of air is played by the duel as the swing starts), with a
  // mid-range knock so it still lands on a phone speaker. Nothing here swells or rings on: a blow is short. ----
  // a thrust that finds its mark: the point punching into armour, a bright tick of steel
  dThrust(t, o) {
    if (!smp('duelHit', t, { rate: 1.15 * o.rate, vol: 0.8 * o.vol, pan: o.pan, dest: o.dest, wet: 0.1 })) play('hit', t, { ...o, rate: o.rate * 1.2 });
    smp('clash', t, { only: ['1', '2', '3'], rate: 1.55 * o.rate, vol: 0.2 * o.vol, pan: o.pan, dest: o.dest, dur: 0.12 });
    thock(t, o.dest, { freq: 760 * o.rate, vol: 0.34 * o.vol, decay: 0.045, q: 1.4, pan: o.pan });
  },
  // a cut in passing: the blade tearing across, steel on lamellar
  dSweep(t, o) {
    smp('slash', t, { rate: 1.05 * o.rate, vol: 0.45 * o.vol, pan: o.pan, dest: o.dest, dur: 0.22 });
    if (!smp('hit', t, { rate: 0.95 * o.rate, vol: 0.85 * o.vol, pan: o.pan, dest: o.dest })) play('hit', t, o);
    smp('clash', t + 0.01, { rate: 1.1 * o.rate, vol: 0.3 * o.vol, pan: o.pan, dest: o.dest, dur: 0.18 });
    thock(t, o.dest, { freq: 620 * o.rate, vol: 0.3 * o.vol, decay: 0.06, pan: o.pan });
  },
  // a blow from above: a heavy chop and a drum under it
  dChop(t, o) {
    if (!smp('chop', t, { vol: 0.9 * o.vol, rate: 0.95 * o.rate, pan: o.pan, dest: o.dest })) play('hit', t, o);
    smp('duelHit', t, { rate: 0.85 * o.rate, vol: 0.65 * o.vol, pan: o.pan, dest: o.dest });
    drum(t, o.dest, { freq: 92, decay: 0.24, vol: 0.45 * o.vol, wet: 0.12, pan: o.pan });
    thock(t, o.dest, { freq: 520 * o.rate, vol: 0.32 * o.vol, decay: 0.06, pan: o.pan });
  },
  // the halberd's hook catching and dragging: a grinding scrape, then the jolt
  dHook(t, o) {
    smp('clash', t, { rate: 0.72 * o.rate, vol: 0.55 * o.vol, pan: o.pan, dest: o.dest, dur: 0.32, rel: 0.08 });
    if (!smp('hit', t + 0.06, { rate: 0.85 * o.rate, vol: 0.7 * o.vol, pan: o.pan, dest: o.dest })) play('hit', t + 0.06, o);
    whoosh(t, o.dest, 2600 * o.rate, 700 * o.rate, 0.2, 0.18 * o.vol, { pan: o.pan, peak: 0.3, q: 2 });
  },
  // the butt of the shaft driven back: a blunt wooden knock
  dButt(t, o) {
    if (!smp('wood', t, { rate: 0.75 * o.rate, vol: 0.8 * o.vol, pan: o.pan, dest: o.dest })) thock(t, o.dest, { freq: 420, vol: 0.4 * o.vol, decay: 0.07, pan: o.pan });
    smp('hit', t, { rate: 0.8 * o.rate, vol: 0.7 * o.vol, pan: o.pan, dest: o.dest });
    thock(t, o.dest, { freq: 400 * o.rate, vol: 0.3 * o.vol, decay: 0.06, pan: o.pan });
  },
  // the heavy thrust that ends a string (the couched lance, the thrust back over the shoulder): it goes in deep
  dPierce(t, o) {
    if (!smp('duelHit', t, { rate: 0.82 * o.rate, vol: 1.0 * o.vol, pan: o.pan, dest: o.dest, wet: 0.15 })) play('hit', t, { ...o, rate: o.rate * 0.85 });
    smp('hit', t + 0.012, { rate: 0.72 * o.rate, vol: 0.8 * o.vol, pan: o.pan, dest: o.dest });
    smp('clash', t, { only: ['4', '5', '6'], rate: 0.95 * o.rate, vol: 0.3 * o.vol, pan: o.pan, dest: o.dest, dur: 0.25 });
    thock(t, o.dest, { freq: 640 * o.rate, vol: 0.42 * o.vol, decay: 0.07, pan: o.pan });
    drum(t, o.dest, { freq: 74, decay: 0.38, vol: 0.55 * o.vol, wet: 0.15, pan: o.pan });
  },
  dDraw(t, o) {
    layer('windcut', t, o, .42, 1.35);
    layer('edge', t + .061, o, .68, 1.07, o.pan, .27);
  },
  // ---- court & domestic affairs ----
  hammer(t, o) { // mallet on stone: a recorded rock strike under a bright chisel knock
    const sum = gain(1);
    const n = noise(t, BUF.white, t + 0.08); const bp = filt('bandpass', 2400 * o.rate, 3); const ng = perc(t, 0.6 * o.vol, 0.05);
    n.connect(bp); bp.connect(ng); ng.connect(sum);
    const s = osc('triangle', 620 * o.rate, t); s.frequency.exponentialRampToValueAtTime(330 * o.rate, t + 0.08);
    const sg = perc(t, 0.34 * o.vol, 0.1); s.connect(sg); sg.connect(sum); s.start(t); s.stop(t + 0.15);
    route(sum, o.dest, 0.3, o.pan);
    if (!smp('hammer', t, { vol: o.vol, rate: o.rate, pan: o.pan, dest: o.dest, wet: 0.25 })) drum(t, o.dest, { freq: 92, decay: 0.18, vol: 0.4 * o.vol, skin: 0.2, pan: o.pan });
  },
  stamp(t, o) { // a seal pressed on paper: a firm knock on the desk
    if (!smp('stamp', t, { vol: o.vol, rate: o.rate, pan: o.pan, dest: o.dest, wet: 0.12 })) thock(t, o.dest, { freq: 520, vol: 0.34 * o.vol, decay: 0.06, pan: o.pan });
    drum(t, o.dest, { freq: 68, decay: 0.22, vol: 0.4 * o.vol, skin: 0.5, bright: 900, wet: 0.12, pan: o.pan, knock: 0 });
  },
  // The storyteller's waking block (醒木): a hardwood block slapped flat on the table. A sharp crack with a
  // short hollow body and a little room, then a lighter rebound. Synthesized; no recording.
  woodblock(t, o) {
    rim(t, o.dest, { vol: 0.32 * o.vol });
    thock(t, o.dest, { freq: 1150 * o.rate, vol: 0.5 * o.vol, decay: 0.035, q: 2.4, wet: 0.35, pan: o.pan });
    thock(t + 0.004, o.dest, { freq: 330 * o.rate, vol: 0.42 * o.vol, decay: 0.09, wet: 0.4, pan: o.pan });
    thock(t + 0.11, o.dest, { freq: 1300 * o.rate, vol: 0.14 * o.vol, decay: 0.03, q: 2.4, wet: 0.35, pan: o.pan });
  },
  paper(t, o) { // a scroll unrolled (fallback for the recorded page turn)
    const n = noise(t, BUF.white, t + 0.42); const bp = filt('bandpass', 1800, 0.8);
    bp.frequency.setValueAtTime(1800, t); bp.frequency.exponentialRampToValueAtTime(5200, t + 0.3);
    const g = env(t, 0.5 * o.vol, 0.08, 0.38); n.connect(bp); bp.connect(g); route(g, o.dest, 0.1, o.pan);
  },
  clink(t, o) { // wine cups meet
    const sum = gain(1);
    smp('glass', t, { vol: 0.5 * o.vol, rate: o.rate * (0.95 + rnd() * 0.1), pan: o.pan, dest: o.dest, wet: 0.3 });
    for (const [f, dt] of [[2637, 0], [3520, 0.012], [4186, 0.09], [3136, 0.1]]) {
      const s = osc('sine', f * o.rate * (0.98 + rnd() * 0.04), t + dt); const g = perc(t + dt, 0.12 * o.vol, 0.5);
      s.connect(g); g.connect(sum); s.start(t + dt); s.stop(t + dt + 0.55);
    }
    route(sum, o.dest, 0.35, o.pan);
  },
  cheer(t, o) { // a crowd of soldiers roars approval
    const dur = 1.6;
    const n = noise(t, BUF.pink, t + dur + 0.1); const bp = filt('bandpass', 900, 0.6);
    bp.frequency.setValueAtTime(700, t); bp.frequency.linearRampToValueAtTime(1300, t + 0.4); bp.frequency.linearRampToValueAtTime(900, t + dur);
    const g = env(t, 0.22 * o.vol, 0.3, dur); n.connect(bp); bp.connect(g); route(g, o.dest, 0.4, o.pan);
    if (!voices(t, o, 6, .43, { only: [1, 2, 5], rate: 1.08, vol: .32, dur: .35, rel: .069, wet: .36 })) for (let i = 0; i < 6; i++) vox(t + rnd() * 0.5, o.dest, { f0: (130 + rnd() * 140) * o.rate, dur: 0.5 + rnd() * 0.5, vowel: pick(['a', 'o', 'e']), vol: (0.1 + rnd() * 0.1) * o.vol, rise: 1.2, fall: 0.9, pan: rnd() * 1.6 - 0.8, wet: 0.4 });
  },
  // Troops drilling: the whole squad shouts one short "Ha!" as their feet land together.
  drill(t, o) {
    if (!voices(t, { ...o, rate: o.rate * 0.92 }, 6, 0.03, { only: ['1', '5', '2'], vol: 0.42, width: 1.2, wet: 0.3, dur: 0.26, rel: 0.05 })) {
      for (let i = 0; i < 4; i++) vox(t + rnd() * 0.02, o.dest, { f0: (150 + rnd() * 70) * o.rate, dur: 0.22, vowel: 'a', vol: 0.3 * o.vol, rise: 1.15, fall: 1, pan: rnd() * 1.2 - 0.6, wet: 0.3 });
    }
    for (let i = 0; i < 5; i++) if (!smp('step', t + 0.01 + rnd() * 0.03, { vol: 0.6 * o.vol, rate: 0.7 + rnd() * 0.2, pan: rnd() * 1.2 - 0.6, dest: o.dest, wet: 0.2 })) { thock(t, o.dest, { freq: 380, vol: 0.3 * o.vol, decay: 0.05 }); break; }
    drum(t + 0.01, o.dest, { freq: 80, decay: 0.2, vol: 0.5 * o.vol, skin: 0.6, wet: 0.2, knock: 0.2 });
  },
  wood(t, o) { // practice weapons knock together (fallback for the recording)
    block(t, o.dest, { freq: 900 * o.rate, vol: 0.3 * o.vol, pan: o.pan });
    thock(t, o.dest, { freq: 700 * o.rate, vol: 0.3 * o.vol, decay: 0.05, pan: o.pan });
  },
  step(t, o) { thock(t, o.dest, { freq: 380 * o.rate, vol: 0.3 * o.vol, decay: 0.05, pan: o.pan }); },
  miss(t, o) { // nothing came of it: two soft falling notes
    pluck(t, 69 + semis(o.rate), o.dest, { vol: 0.34 * o.vol, pan: o.pan, wet: 0.4 });
    pluck(t + 0.2, 64 + semis(o.rate), o.dest, { vol: 0.34 * o.vol, pan: o.pan, wet: 0.4, bend: 'down' });
  },
  blade(t, o) {
    layer('windcut', t, o, .79, 1.19);
    layer('chop', t + .144, o, .71, .89);
    layer('hide', t + .147, o, .75, .8, o.pan, .29);
  },
  tick(t, o) {
    thock(t, o.dest, { freq: 1060 * o.rate, vol: .26 * o.vol, decay: .063, wet: .06, pan: o.pan });
    glint(t, o, 710, .055, .14);
  },
  coin(t, o) {
    smp('coin', t, { ...o, vol: .54 * o.vol, rate: .88 * o.rate, dur: .26 });
    glint(t + .038, o, 985, .072, .34);
  },
  week(t, o) {
    let tt = t, iv = 0.13;
    for (let k = 0; k < 14; k++) { drum(tt, o.dest, { freq: 115, decay: 0.25, vol: (0.18 + k * 0.035) * o.vol, skin: 0.6, wet: 0.2, pan: o.pan }); tt += iv; iv = Math.max(0.045, iv * 0.88); }
    SFX.drum(tt, { ...o, vol: 0.9 * o.vol, rate: 0.95 });
    if (!smp('gong', tt, { vol: 0.6 * o.vol, rate: 0.95 * o.rate, dest: o.dest, wet: 0.3, dur: 3.2, rel: 0.9 })) gong(tt, o.dest, { freq: 78 * o.rate, dur: 5, vol: 0.6 * o.vol, bend: -0.04 });
    duckMusic(t, 0.45, tt - t + 1.2);
  },
  // The musou gauge is full: a quick rising zither run and a bright high note, short enough not to cover the fight.
  ready(t, o) {
    gliss(t, o.dest, scale(74, GONG), 0, 6, 0.032, 0.17 * o.vol);
    pluck(t + 0.22, 98, o.dest, { vol: 0.2 * o.vol, wet: 0.5, pan: o.pan });
    pluck(t + 0.22, 86, o.dest, { vol: 0.14 * o.vol, wet: 0.5, pan: o.pan });
  },
  // An officer goes up a level on the results panel: two plucked fifths rising, then a small gong.
  levelUp(t, o) {
    const sc = scale(67, GONG);
    [0, 2, 4, 5].forEach((d, i) => pluck(t + i * 0.07, sc(d), o.dest, { vol: (0.16 + i * 0.03) * o.vol, wet: 0.35, pan: o.pan + (i - 1.5) * 0.12 }));
    pluck(t + 0.3, sc(7), o.dest, { vol: 0.26 * o.vol, wet: 0.45, pan: o.pan, bend: 'vib' });
    if (!smp('gong', t + 0.3, { vol: 0.22 * o.vol, rate: 1.6, dest: o.dest, wet: 0.35, dur: 1.6, rel: 0.6 })) gong(t + 0.3, o.dest, { freq: 196, dur: 2, vol: 0.12 * o.vol });
  },
  // An ordinary week: one soft drum and a wood tap. The full roll and gong (week) mark a new season, so the
  // most frequent sound in the game does not cut into the music every 14 seconds.
  weekTap(t, o) {
    drum(t, o.dest, { freq: 110, decay: 0.3, vol: 0.32 * o.vol, skin: 0.6, wet: 0.25, pan: o.pan });
    if (!smp('wood', t + 0.12, { vol: 0.35 * o.vol, rate: 1.2, dest: o.dest, wet: 0.2 })) drum(t + 0.12, o.dest, { freq: 420, decay: 0.08, vol: 0.12 * o.vol, skin: 0.9, wet: 0.2, pan: o.pan });
  },
};

// Frequently fired effects are pre-rendered offline into a few variants (cheap playback on phones).
const PRE = { clash: 4, hit: 3, slash: 3, arrow: 3, arrowhit: 3, cry: 3, die: 2, horse: 2 };
const PRE_LEN = { click: 0.1, clash: 0.7, hit: 0.3, slash: 0.3, arrow: 0.5, arrowhit: 0.15, cry: 0.7, die: 0.8, horse: 1.2, march: 1.3, coin: 0.6 };
const PRE_PEAK = { click: 0.3, clash: 0.5, hit: 0.65, slash: 0.4, arrow: 0.4, arrowhit: 0.45, cry: 0.5, die: 0.5, horse: 0.55, march: 0.5, coin: 0.35 };
const PRE_WET = { click: 0.03, clash: 0.22, hit: 0.08, slash: 0.1, arrow: 0.12, arrowhit: 0.06, cry: 0.25, die: 0.2, horse: 0.12, march: 0.12, coin: 0.2 };
const CACHE = new Map();

function normalize(buf, peak) {
  const d = buf.getChannelData(0);
  let pk = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
  if (pk < 1e-5) return false;
  const g = peak / pk; for (let i = 0; i < d.length; i++) d[i] *= g;
  return true;
}
function prerender() {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OAC) return;
  const jobs = [];
  for (const name in PRE) for (let i = 0; i < PRE[name]; i++) jobs.push(name);
  const next = () => {
    const name = jobs.shift();
    if (!name || !ctx) return;
    let oac;
    try { oac = new OAC(1, Math.ceil(ctx.sampleRate * PRE_LEN[name]), ctx.sampleRate); } catch (e) { warn(e); return; }
    const prev = A; A = oac;
    try { SFX[name](0.002, { vol: 1, pan: 0, rate: 1, dest: { dry: oac.destination, wet: null } }); }
    catch (e) { A = prev; warn(e); setTimeout(next, 0); return; }
    A = prev;
    let settled = false;
    const done = buf => {
      if (settled) return; settled = true;
      try { if (buf && normalize(buf, PRE_PEAK[name])) { let arr = CACHE.get(name); if (!arr) CACHE.set(name, arr = []); arr.push(buf); } } catch (e) { warn(e); }
      setTimeout(next, 4);
    };
    oac.oncomplete = e => done(e.renderedBuffer);
    try { const p = oac.startRendering(); if (p && p.then) p.then(done, () => done(null)); } catch (e) { done(null); }
  };
  setTimeout(next, 30);
}
function playCached(name, t, o) {
  const arr = CACHE.get(name);
  if (!arr || !arr.length) return false;
  const s = A.createBufferSource(); s.buffer = pickVar(arr);
  s.playbackRate.value = o.rate * (0.95 + rnd() * 0.1);
  const g = gain(o.vol); s.connect(g);
  route(g, o.dest, PRE_WET[name] ?? 0.15, o.pan);
  s.start(t);
  return true;
}
function play(name, t, o) {
  if (playCached(name, t, o)) return;
  const fn = SFX[name]; if (fn) fn(t, o);
}

// A burst of soldier contacts must not consume the slots for an officer or a command.
// Use the same time windows when rendering a replay offline.
const LIMIT_MS = {
  victory: 7000, flawless: 7000, defeat: 7000, capture: 1200, week: 2500, levelUp: 115, ready: 500,
  hit: 42, clash: 49, slash: 42, arrow: 61, arrowhit: 53, step: 74, glance: 82,
  charge: 710, cheer: 630, horse: 490, gallop: 290, cry: 550, die: 375, lamellar: 110,
  drum: 82, horn: 720, gong: 880, fire: 215, thunder: 215, roar: 420, boom: 152,
  quake: 210, wind: 310, heaven: 390, dragon: 450, whoosh: 60, blade: 110,
  wood: 48, clink: 55, splash: 70, crash: 400, creak: 900, click: 41, select: 42, confirm: 95, cancel: 80, page: 62,
  paper: 92, stamp: 87, open: 80, close: 80, march: 520, alert: 640,
};
const BACKGROUND = new Set(['hit', 'clash', 'slash', 'arrow', 'arrowhit', 'step', 'glance', 'die', 'lamellar', 'cry', 'horse']);
const FOREGROUND = new Set(['signature', 'twinCall', 'finishingHit', 'duelParry', 'duelBreak', 'duelGuard', 'duelHit', 'brace', 'evade',
  'dThrust', 'dSweep', 'dChop', 'dHook', 'dButt', 'dPierce', 'ready', 'alert', 'confirm', 'victory', 'flawless', 'defeat', 'chapter', 'capture']);
function scheduler() {
  const last = new Map(), crowd = [], misc = [];
  return (name, now) => {
    if (now - (last.get(name) ?? -Infinity) < (LIMIT_MS[name] ?? 19)) return 0;
    const minor = BACKGROUND.has(name), recent = minor ? crowd : misc;
    while (recent.length && now - recent[0] >= 100) recent.shift();
    if (!FOREGROUND.has(name) && recent.length >= (minor ? 5 : 10)) return 0;
    last.set(name, now);
    recent.push(now);
    return minor ? 1 / Math.sqrt(1 + (recent.length - 1) * .38) : 1;
  };
}
const admit = scheduler();

// Match the short-term levels of the recordings, particularly the louder yells,
// deep drums and wide effects. Keep the melodic signals audible over the score.
const MIX = {
  chapter: .94, edict: 1.15, muster: .91, march: .8, charge: .85, cheer: .85, drill: .83,
  boom: .56, musou: .52, splash: .8, crash: .78, creak: .7, thunder: .81, fire: .82, quake: .82, wind: .83, whoosh: .8,
  gong: .81, horn: .88, drum: .82, roar: .86, dragon: .91, heaven: .87, sting: .87,
  duelHit: .93, duelBreak: .91, dPierce: .72, dChop: .82, dThrust: .89, dButt: .88,
  dSweep: .94, hammer: .84, stamp: .88, woodblock: .85, paper: .75, clink: .81,
  capture: .67, victory: .61, flawless: .61, defeat: .85, week: .66, weekTap: .87, levelup: .86,
  ready: 1.32, levelUp: 1.12, blade: .91, miss: .86, tick: .91,
};
const SAMPLE_VOL = {
  jade: .43, hide: .43, edge: .37, windcut: .32, gallop: .42, lamellar: .35,
  click: .32, select: .35, confirm: .36, cancel: .54, open: .3, close: .3,
  clash: .57, duelGuard: .67, duelHit: .74, hit: .37, slash: .39, arrow: .49, arrowhit: .39,
  horse: .39, cry: .42, die: .27, gong: .73, drum: .71, horn: 1.24,
  thunder: .67, fire: .65, quake: .78, wind: .6, coin: .43,
  hammer: .65, wood: .67, step: .88, paper: .63, stamp: .41, chop: .52, glass: .45,
};
const LAYERED = new Set(['drum', 'hammer', 'stamp', 'duelHit', 'duelGuard', 'coin', 'click', 'select', 'confirm', 'cancel', 'open', 'close']);
// Short decays leave room for subsequent contacts. Long tails belong to transitions.
const TAIL = { hit: .2, clash: .19, slash: .24, arrow: .3, die: .25, cry: .3, horse: .87, thunder: 1.83, wind: 1.14, gong: 1.47, horn: 1.33, paper: .32 };
const JITTER = { slash: .055, hit: .057, clash: .043, step: .062, arrow: .078, arrowhit: .058, horse: .032, wood: .04, paper: .035 };
const SAMPLE_URLS = {};
const SAMPLE_BUF = {};
let sampleJobs = [];
const MUSIC_FILES = {};
const ONE_SHOT = new Set(['victory', 'defeat', 'intro']);
function loadSamples() {
  if (!ctx) return;
  for (const [name, list] of Object.entries(SAMPLE_URLS)) {
    if (SAMPLE_BUF[name]) continue;
    SAMPLE_BUF[name] = [];
    for (const it of list) {
      sampleJobs.push(fetch(it.url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
        .then((buf) => SAMPLE_BUF[name].push({ buf, vol: it.vol ?? 1, url: it.url }))
        .catch((e) => warn('sample ' + it.url + ' ' + e)));
    }
  }
}
function playSample(name, o, t) {
  const spread = JITTER[name] || 0;
  const rate = o.rate * (1 + (spread ? (rnd() * 2 - 1) * spread : 0));
  const long = name === 'gong' || name === 'horn' || name === 'thunder';
  if (!smp(name, t, { ...o, rate, dur: o.dur ?? TAIL[name], rel: long ? .22 : .044, wet: long ? .2 : .085 })) return false;
  if (long && o.vol >= .5) duckMusic(t, .72, .62);
  return true;
}

function cue(name, t, o, dest, trim) {
  const vol = clamp(num(o.vol, 1), 0, 4) * (MIX[name] ?? 1) * trim;
  if (vol <= .001) return;
  const po = { ...o, vol, pan: clamp(num(o.pan, 0), -1, 1), rate: clamp(num(o.rate, 1), .25, 4), dest };
  if (!LAYERED.has(name) && playSample(name, po, t)) return;
  if (A === ctx) play(name, t, po);
  else SFX[name]?.(t, po);
}

function musouHit(h, o) {
  gong(h, o.dest, { freq: 92 * o.rate, dur: 4.5, vol: 0.55 * o.vol, bend: -0.04, pan: o.pan });
  drum(h, o.dest, { freq: 52, decay: 1.1, vol: 0.75 * o.vol, skin: 0.6, wet: 0.35 }); // under full scale, so the limiter does not crush the hit
  cymbal(h, o.dest, { vol: 0.3 * o.vol, dur: 2.2, pan: o.pan });
}

function sfx(name, opts) {
  if (globalThis.__sfxLog) globalThis.__sfxLog.push({ name, t: (globalThis.performance || Date).now() / 1000, o: opts || {} });
  if (!ctx || !N || ctx.state !== 'running' || settings.muted || !settings.sfx) return;
  if (!SFX[name] && !SAMPLE_URLS[name]) return;
  if (num(opts?.vol, 1) <= .001) return;
  const t = ctx.currentTime, trim = admit(name, 1000 * t);
  if (!trim) return;
  A = ctx;
  cue(name, t + .005, opts || {}, SFXD, trim);
}

// Streaming music through the music bus (keeps volume, mute and ducking).
// Two persistent <audio> decks, created and started inside the first tap so mobile browsers let them play
// later without a gesture. A looping track crossfades into a fresh copy of itself a little before its end,
// so the fade-outs and silences at the ends of the files never reach the player. Each track has a mix gain:
// the files were mastered at different loudness (climax -15.9 LUFS, battle -21.1, victory -25.6).
const MUSIC_GAIN = { climax: 0.6, siege: 0.85, battle: 1, duel: 1, victory: 1.6, defeat: 1.3 };
const MUSIC_TAIL = { climax: 1.95, duel: 0.4 }; // seconds of fade or silence at the end of the file
const MUSIC_XF = 2.2; // crossfade length at the loop point
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let fileCur = null, decks = null, lastDeck = null;
function makeDecks() {
  if (decks || !ctx || !N || typeof window === 'undefined' || !window.Audio) return;
  const list = [];
  for (let i = 0; i < 2; i++) {
    const el = new window.Audio();
    el.crossOrigin = 'anonymous';
    el.preload = 'auto';
    let node;
    try { node = ctx.createMediaElementSource(el); } catch (e) { warn(e); return; }
    const g = ctx.createGain();
    g.gain.value = 0;
    node.connect(g);
    g.connect(N.musicBus);
    const d = { el, g, name: null, url: '', gen: 0, done: false, xf: false };
    el.addEventListener('error', () => {
      if (fileCur !== d || !d.url) return;
      warn('music file failed: ' + d.url);
      d.url = ''; // (asked for again, it is fetched again: with the address kept, the deck held a dead file and stayed silent)
      fileCur = null;
      const next = d.then;
      d.then = null;
      // (a sting that never sounded: what was to follow it comes at once)
      if (next && curName === d.name) { curName = next; if (fileMusic(next)) return; cur = new Player(next); players.add(cur); return; }
      const synth = TRACKS[d.name] ? d.name : (d.name === 'siege' ? 'battle' : null);
      if (synth && curName === d.name) { cur = new Player(synth); players.add(cur); }
    });
    el.addEventListener('ended', () => { d.done = true; });
    // unlock: play a silent clip while we are inside the user's tap
    el.src = SILENT_WAV;
    const p = el.play();
    if (p && p.then) p.then(() => { if (!d.name) el.pause(); }, () => {});
    list.push(d);
  }
  decks = list;
}
function deckStart(d, name, fadeTc) {
  const url = MUSIC_FILES[name];
  const t = ctx.currentTime;
  d.gen++; d.name = name; d.done = false; d.xf = false; d.then = null;
  if (d.url !== url) { d.g.gain.cancelScheduledValues(t); d.g.gain.value = 0; d.url = url; d.el.src = url; } else if (d.el.paused || d.el.ended || name === fileCur?.name || ONE_SHOT.has(name)) { try { d.el.currentTime = 0; } catch (e) { /* not loaded yet */ } }
  d.el.loop = false;
  d.g.gain.cancelScheduledValues(t);
  d.g.gain.setValueAtTime(d.g.gain.value, t);
  d.g.gain.setTargetAtTime(MUSIC_GAIN[name] ?? 1, t, fadeTc);
  const p = d.el.play();
  if (p && p.catch) p.catch((e) => warn('music ' + e));
}
function deckStop(d, fadeTc) {
  const t = ctx.currentTime, gen = d.gen;
  d.g.gain.cancelScheduledValues(t);
  d.g.gain.setValueAtTime(d.g.gain.value, t);
  d.g.gain.setTargetAtTime(0, t, fadeTc);
  setTimeout(() => { if (d.gen === gen && fileCur !== d) { try { d.el.pause(); } catch (e) { /* ignore */ } d.name = null; } }, fadeTc * 5000 + 200);
}
function fileMusic(name) {
  if (!MUSIC_FILES[name] || !ctx || !N) return false;
  makeDecks();
  if (!decks) return false;
  const d = decks[0] === (fileCur || lastDeck) ? decks[1] : decks[0];
  deckStart(d, name, FADE / 3);
  fileCur = d;
  return true;
}
// called from tick(): start the other deck before this one reaches the fade at the end of its file
function musicLoop() {
  const d = fileCur;
  if (!d || d.xf) return;
  // a one-shot with a follow-up: the follow-up fades in under the last seconds of the sting
  if (ONE_SHOT.has(d.name) && d.then) {
    const dur = d.el.duration;
    if (!d.done && (d.el.paused || !isFinite(dur) || d.el.currentTime < dur - MUSIC_XF)) return;
    d.xf = true;
    const next = d.then;
    d.then = null;
    curName = next;
    if (MUSIC_FILES[next]) {
      const o = d === decks[0] ? decks[1] : decks[0];
      deckStart(o, next, MUSIC_XF / 2);
      fileCur = o;
    } else { fileCur = null; cur = new Player(next); players.add(cur); }
    deckStop(d, MUSIC_XF / 3);
    return;
  }
  if (ONE_SHOT.has(d.name) || d.el.paused) return;
  const dur = d.el.duration;
  if (!isFinite(dur) || dur < MUSIC_XF * 3) return;
  if (d.el.currentTime < dur - (MUSIC_TAIL[d.name] ?? 0.6) - MUSIC_XF) return;
  d.xf = true;
  const o = d === decks[0] ? decks[1] : decks[0];
  deckStart(o, d.name, MUSIC_XF / 3);
  fileCur = o;
  deckStop(d, MUSIC_XF / 3);
}
function stopFileMusic() {
  if (!fileCur) return;
  const old = fileCur;
  lastDeck = old;
  fileCur = null;
  deckStop(old, FADE / 3);
}

// ---------------------------------------------------------------- music theory & phrasing
const YU = [0, 3, 5, 7, 10];   // 羽 minor pentatonic
const GONG = [0, 2, 4, 7, 9];  // 宮 major pentatonic
const PHRY = [0, 1, 5, 7, 10]; // dark, tense
function scale(root, iv) {
  const n = iv.length;
  return deg => { const o = Math.floor(deg / n); return root + 12 * o + iv[deg - o * n]; };
}
function phrase(tr, start, motif, fn) {
  let s = start;
  for (const n of motif) {
    const d = n[0], len = n[1], opt = n[2] || {};
    if (d !== null && d !== undefined) tr.at(s, t => fn(t, d, len, opt));
    s += len;
  }
  return s - start;
}
function line(tr, start, motif, v, sc, o = {}) {
  return phrase(tr, start, motif, (t, d, len, no) => {
    const slide = no.s || (len >= 6 && rnd() < (o.slideP || 0));
    const grace = no.g || (!slide && len >= 4 && rnd() < (o.graceP || 0) ? 2 : 0);
    v.note(t, sc(d) + 12 * (o.oct || 0), tr.d(len) * 0.98, { vol: (o.vol ?? 0.3) * (no.acc || 1), legato: no.l, slide, grace });
  });
}
function trem(tr, start, motif, sc, o = {}) {
  return phrase(tr, start, motif, (t, d, len) => {
    const m = sc(d) + 12 * (o.oct || 0), h = tr.stepDur / 2, n = Math.max(1, Math.round(len * 2) - 1);
    for (let k = 0; k < n; k++) pluck(t + k * h, m, tr.dest, { inst: 'pipa', vol: (o.vol || 0.1) * (k ? 0.65 + rnd() * 0.3 : 1.3), pan: o.pan ?? 0.25, wet: 0.25 });
  });
}
function zline(tr, start, motif, sc, o = {}) {
  return phrase(tr, start, motif, (t, d, len) => {
    const m = sc(d) + 12 * (o.oct || 0);
    const bend = len >= 8 ? (rnd() < 0.55 ? 'vib' : 'up') : (rnd() < 0.12 ? 'up' : null);
    pluck(t, m, tr.dest, { vol: o.vol ?? 0.28, bend, wet: 0.35, pan: o.pan || 0 });
    if (len >= 8 && rnd() < 0.35) pluck(t + tr.d(len / 2), m - 12 + (rnd() < 0.5 ? 7 : 0), tr.dest, { vol: (o.vol ?? 0.28) * 0.4, wet: 0.4, pan: -0.2 });
  });
}
function arp(tr, start, chord, pat, every, o = {}) {
  const ext = [];
  for (let k = 0; k < 3; k++) for (const m of chord) ext.push(m + 12 * k);
  pat.forEach((ix, j) => {
    if (ix === null || ix === undefined) return;
    const m = ext[Math.min(ix, ext.length - 1)] + 12 * (o.oct || 0);
    tr.at(start + j * every, t => pluck(t, m, tr.dest, { inst: o.inst || 'zheng', vol: (o.vol ?? 0.12) * (j % 4 === 0 ? 1.15 : 0.85 + rnd() * 0.2), pan: (o.pan ?? 0) + ((ix % 4) - 1.5) * 0.12, wet: o.wet ?? 0.3 }));
  });
}
function gliss(t, dest, sc, from, to, dt, vol) {
  const dir = to > from ? 1 : -1, n = Math.abs(to - from);
  for (let k = 0; k <= n; k++) pluck(t + k * dt, sc(from + k * dir), dest, { vol: vol * (0.6 + 0.4 * k / Math.max(1, n)), wet: 0.4, pan: (k / Math.max(1, n) - 0.5) * 0.7 });
}
function vary(m, amt = 0.3) {
  const out = [];
  m.forEach((n, i) => {
    const [d, l, o] = n;
    if (d !== null && l >= 4 && i < m.length - 1 && rnd() < amt) { const h = l >> 1; out.push([d, h, o]); out.push([d + (rnd() < 0.5 ? 1 : -1), l - h]); }
    else out.push(n);
  });
  return out;
}
const shift = (m, k) => m.map(([d, l, o]) => [d === null ? null : d + k, l, o]);
function section(tr, lens, next) {
  const s = tr.s;
  if (!s.sec || s.sb >= lens[s.sec]) { s.sec = next(s.sec, s); s.sb = 0; s.n = (s.n || 0) + 1; s.fresh = true; }
  else s.fresh = false;
  s.cur = { sec: s.sec, sb: s.sb };
  return s;
}

// ---------------------------------------------------------------- compositions
const BAT = {
  A1: [[3, 4], [4, 2], [5, 2], [4, 4], [3, 4], [2, 2], [3, 2], [1, 4], [0, 8]],
  A2: [[0, 2], [1, 2], [2, 4], [3, 6], [2, 2], [3, 4], [4, 4], [3, 8]],
  A3: [[5, 6], [4, 2], [3, 4], [4, 4], [3, 2], [2, 2], [1, 4], [2, 4], [null, 4]],
  A4: [[3, 4], [2, 2], [1, 2], [0, 8], [-1, 4], [0, 12]],
  B1: [[5, 8], [6, 4], [5, 4], [4, 8], [3, 8]],
  B2: [[4, 4], [5, 4], [6, 4], [7, 4], [6, 8], [5, 8]],
  B3: [[5, 4], [4, 4], [3, 4], [2, 4], [3, 8], [4, 8]],
  B4: [[5, 8], [4, 4], [3, 4], [0, 16]],
  progA: [[40, [52, 59, 64, 67]], [36, [52, 55, 60, 64]], [38, [50, 57, 62, 66]], [40, [52, 59, 64, 67]]],
  progB: [[45, [57, 60, 64, 69]], [43, [55, 59, 62, 67]], [38, [50, 57, 62, 66]], [40, [52, 59, 64, 67]]],
  V: [47, [54, 59, 63, 66]],
  mid1: [1, 0, 0, .55, .8, 0, .55, 0, 1, 0, 0, .55, .8, 0, .6, .45],
  mid2: [1, 0, .45, .6, .85, 0, .6, 0, 1, .45, 0, .6, .9, .5, .7, .8],
  bigA: [1, 0, 0, 0, 0, 0, 0, 0, .8, 0, 0, 0, 0, 0, 0, 0],
  bigB: [1, 0, 0, 0, 0, 0, .7, 0, .9, 0, 0, 0, 0, 0, .6, 0],
  rim: [0, 0, .5, 0, 0, 0, .5, 0, 0, 0, .5, 0, 0, 0, .5, 0],
  brk: [
    { big: [1, 0, 0, 0, 0, 0, .8, 0, 1, 0, 0, 0, 0, 0, 0, 0], mid: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .5, .5, .7, 0, .6, 0] },
    { big: [1, 0, 0, 0, 0, 0, .8, 0, 1, 0, 0, 0, 0, 0, 0, 0], mid: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .5, .5, .7, .5, .7, .8] },
    { big: [1, 0, 0, 0, 0, 0, 0, 0, .9, 0, 0, 0, 0, 0, 0, 0], mid: [.3, .3, .35, .35, .4, .4, .45, .45, .5, .5, .55, .55, .6, .6, .65, .7] },
    { big: [1, 0, 0, 0, .9, 0, 0, 0, 1, 0, 0, 0, .8, .8, .9, 1], mid: [.6, 0, .5, 0, .6, 0, .5, .5, .7, 0, .6, .6, 0, 0, 0, 0] },
  ],
};
const BIG = v => ({ freq: 56, decay: 0.95, vol: v * 0.9, skin: 0.35, wet: 0.3 });
const MID = v => ({ freq: 112, decay: 0.33, vol: v * 0.55, skin: 0.6, wet: 0.2, pan: -0.15 });

const TTL = {
  I: [[null, 8], [5, 12], [4, 4], [3, 8], [4, 8], [2, 16], [null, 8]],
  A1: [[3, 12], [4, 2], [3, 2], [2, 8], [1, 8]], A2: [[0, 6], [1, 2], [2, 8], [3, 4], [1, 4], [2, 8]],
  A3: [[5, 12], [4, 4], [3, 8], [4, 4], [5, 4]], A4: [[3, 8], [2, 4], [1, 4], [0, 16]],
  B1: [[5, 8], [6, 8], [7, 12], [6, 4]], B2: [[5, 8], [4, 4], [3, 4], [4, 16]],
  B3: [[5, 8], [6, 8], [7, 8], [8, 8]], B4: [[7, 6], [6, 2], [5, 4], [4, 4], [5, 16]],
  Dm: [38, [50, 57, 62, 65]], Bb: [34, [50, 53, 58, 62]], Gm: [43, [50, 55, 58, 62]], C: [36, [48, 55, 60, 64]],
  F: [41, [53, 57, 60, 65]], Asus: [45, [52, 57, 62, 64]], Aa: [45, [52, 57, 61, 64]],
  progA: ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'C', 'Dm'],
  progB: ['Bb', 'C', 'Dm', 'F', 'Bb', 'C', 'Asus', 'Aa'],
  progI: ['Dm', 'Bb', 'Gm', 'Aa'],
};
const MAPT = {
  M1: [[4, 6], [3, 2], [2, 4], [3, 4], [0, 8], [null, 8]], M2: [[2, 4], [3, 4], [4, 6], [5, 2], [4, 8], [null, 8]],
  M3: [[5, 6], [4, 2], [3, 4], [2, 4], [1, 8], [2, 8]], M4: [[3, 6], [2, 2], [1, 4], [-1, 4], [0, 16]],
  ch: { G6: [43, [55, 59, 62, 64]], Em7: [40, [52, 55, 59, 62]], A7s: [45, [57, 62, 64, 67]], D69: [38, [50, 57, 59, 64]] },
  progs: [['G6', 'Em7', 'A7s', 'D69'], ['Em7', 'A7s', 'G6', 'D69'], ['G6', 'A7s', 'Em7', 'D69']],
  arps: [[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [0, 1, 2, 4, 3, 2, 1, 2], [4, 3, 2, 1, 0, 1, 2, 3]],
};
const DOM = {
  D1: [[4, 4], [5, 4], [4, 2], [3, 2], [2, 4], [3, 8], [null, 8]], D2: [[2, 4], [1, 2], [0, 2], [1, 8], [2, 8], [null, 8]],
  D3: [[5, 4], [6, 4], [7, 8], [6, 4], [5, 4], [4, 8]], D4: [[3, 4], [2, 4], [1, 4], [2, 4], [0, 16]],
  ch: [[41, [41, 48, 53, 57]], [38, [38, 45, 50, 53]], [43, [43, 50, 55, 60]], [36, [36, 43, 48, 55]]],
  acc: [[0, 2, 1, 3, 4, 3, 2, 1], [0, 1, 2, 3, 4, 5, 4, 3], [0, 2, 4, 2, 1, 3, 5, 3]],
};
const DUEL = { W1: [[5, 12], [6, 4], [4, 16]], W2: [[3, 8], [4, 4], [1, 4], [0, 16]], W3: [[7, 8], [6, 8], [5, 16]], W4: [[4, 6], [3, 2], [1, 8], [0, 16]] };
const VIC = {
  F: [[0, 2], [0, 2], [0, 2], [2, 6], [1, 2], [2, 2], [4, 4], [3, 2], [4, 2], [5, 8], [4, 4], [5, 4], [6, 4], [7, 4], [5, 16]],
  fch: [[48, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64, 67]],
  V1: [[4, 4], [5, 4], [4, 2], [3, 2], [2, 4], [3, 8], [2, 4], [1, 4]], V2: [[0, 4], [1, 4], [2, 8], [4, 4], [3, 4], [2, 8]],
  V3: [[5, 6], [6, 2], [5, 4], [4, 4], [3, 8], [4, 8]], V4: [[2, 4], [1, 4], [0, 4], [1, 4], [0, 16]],
  ch: [[36, [48, 52, 55, 57]], [45, [45, 48, 52, 55]], [38, [50, 55, 57, 60]], [43, [55, 57, 62, 64]]],
};
const DEF = {
  D1: [[3, 8], [2, 4], [1, 4], [2, 8], [0, 8]], D2: [[-1, 4], [0, 4], [1, 8], [2, 4], [1, 4], [0, 8]],
  D3: [[4, 8], [3, 4], [2, 4], [3, 8], [2, 8]], D4: [[1, 6], [0, 2], [-1, 8], [0, 16]],
  ch: [[45, [45, 52, 57, 60]], [41, [41, 48, 53, 57]], [43, [43, 50, 55, 59]], [40, [40, 47, 52, 55]]],
};

// Lanterns at Dusk. A sixteen-bar pentatonic variation on the chapter call.
let leanSeason = false;
const COURT_PARTS = [
  [[0,62,4],[5,65,2],[8,69,6],[14,72,2]],
  [[0,74,9],[10,72,2],[12,69,3]],
  [[0,67,5],[6,65,2],[8,62,4],[13,57,3]],
  [[0,62,11],[12,65,3]],
  [[0,69,3],[4,72,3],[7,74,6],[14,77,2]],
  [[0,79,6],[7,77,2],[10,74,6]],
  [[0,72,4],[5,69,3],[9,67,3],[13,65,2]],
  [[0,62,12]]
];
const TRACKS = {
  council: {
    level:1.6, bpm:76,
    setup(tr) { tr.flute=tr.voice(new Bowed(tr.dest,{type:'dizi',pan:.17,wet:.52})); },
    bar(tr,t,bar) {
      const i=bar%8, reply=bar%16>=8;
      const bass=[38,34,36,38,41,43,36,38][i];
      const chord=[bass,bass+7,bass+12];
      pad(t,chord,tr.d(15),tr.dest,{vol:.065,attack:.8,release:1.2});
      arp(tr,tr.step,chord,reply?[3,null,5,4,null,5,6,null]:[2,null,4,5,null,4,null,3],2,
        {vol:.104,pan:-.2,inst:reply?'pipa':'zheng'});
      for (const [start,n,len] of COURT_PARTS[i]) {
        tr.at(tr.step+start,at=>{
          if(reply) tr.flute.note(at,n,tr.d(len)*.93,{vol:.098,grace:len>=6?-2:0});
          else pluck(at,n,tr.dest,{vol:.29,pan:.15,wet:.44,bend:len>5?'vib':null});
        });
      }
      if(leanSeason) {
        drum(t,tr.dest,{freq:78,vol:.21,decay:.75});
        tr.at(tr.step+10,at=>drum(at,tr.dest,{freq:103,vol:.13,decay:.38}));
      }
    }
  },
  battle: {
    level: 0.9,
    bpm: 140,
    setup(tr) {
      tr.sc = scale(64, YU);
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', pan: -0.12, wet: 0.3 }));
      tr.dizi = tr.voice(new Bowed(tr.dest, { type: 'dizi', pan: 0.18, wet: 0.35 }));
    },
    bar(tr, t) {
      const s = section(tr, { intro: 2, A: 8, B: 8, brk: 4 }, p => !p ? 'intro' : p === 'intro' ? 'A' : p === 'A' ? (rnd() < 0.7 ? 'B' : 'brk') : p === 'B' ? (rnd() < 0.55 ? 'brk' : 'A') : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        if (s.sec === 'intro') { horn(t, tr.dest, { vol: 0.32, dur: 2.6 }); gong(t, tr.dest, { freq: 82, vol: 0.4, dur: 5 }); }
        else cymbal(t, tr.dest, { vol: 0.22, dur: 1.8 });
        if (s.sec === 'A') {
          const up = s.n > 3 && rnd() < 0.4 ? 5 : 0;
          const mots = [BAT.A1, rnd() < 0.35 ? shift(BAT.A1, 1) : BAT.A2, BAT.A3, BAT.A4];
          let o = st;
          for (const m of mots) o += line(tr, o, shift(vary(m, 0.25), up), tr.erhu, tr.sc, { vol: 0.3, slideP: 0.3, graceP: 0.15 });
        } else if (s.sec === 'B') {
          let o = st;
          for (const m of [BAT.B1, BAT.B2, rnd() < 0.5 ? BAT.B3 : shift(BAT.B1, -1), BAT.B4]) {
            const mv = vary(m, 0.2);
            line(tr, o, mv, tr.dizi, tr.sc, { vol: 0.2, graceP: 0.25 });
            o += trem(tr, o, mv, tr.sc, { oct: -1, vol: 0.09 });
          }
        } else if (s.sec === 'brk') {
          gong(t, tr.dest, { freq: 73, vol: 0.5, dur: 6, bend: -0.05 });
          pad(t, [40, 47, 52, 55, 59], tr.d(64), tr.dest, { type: 'choir', vol: 0.16, attack: 1.2, release: 1.5 });
          if (rnd() < 0.6) horn(t + tr.d(32), tr.dest, { vol: 0.25, rate: 0.89, dur: 2.4 });
        }
      }
      if (s.sec === 'A' || s.sec === 'B') {
        const [root, ch] = s.sec === 'B' && sb === 7 ? BAT.V : (s.sec === 'A' ? BAT.progA : BAT.progB)[sb & 3];
        for (let k = 0; k < 8; k++) {
          const m = root + (k === 2 || k === 5 ? 12 : 0) + (k === 7 ? 7 : 0);
          tr.at(st + k * 2, tt => bass(tt, m, tr.d(1.7), tr.dest, { vol: k & 3 ? 0.24 : 0.32 }));
        }
        if (s.sec === 'A') {
          pad(t, ch, tr.d(16), tr.dest, { type: 'strings', vol: 0.07, attack: 0.25, release: 0.3 });
          for (const h of (sb & 3) === 3 ? [0, 12] : [0, 3, 6]) tr.at(st + h, tt => stab(tt, ch, tr.dest, { vol: h ? 0.13 : 0.17 }));
        } else {
          pad(t, ch, tr.d(16), tr.dest, { type: 'choir', vol: 0.12, attack: 0.2, release: 0.4 });
          pad(t, [root, root + 7], tr.d(16), tr.dest, { type: 'strings', vol: 0.07, attack: 0.1, release: 0.3 });
        }
      }
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      if (c.sec === 'intro') {
        if (BAT.bigA[i]) drum(t, tr.dest, BIG(BAT.bigA[i]));
        if (c.sb === 1 && i >= 8) drum(t, tr.dest, MID(0.3 + (i - 8) * 0.09));
        return;
      }
      if (c.sec === 'brk') {
        const p = BAT.brk[c.sb & 3];
        if (p.big[i]) drum(t, tr.dest, BIG(p.big[i]));
        if (p.mid[i]) drum(t, tr.dest, MID(p.mid[i]));
        if (i % 4 === 2) rim(t, tr.dest, { vol: 0.08, pan: 0.3 });
        return;
      }
      const big = c.sec === 'B' ? BAT.bigB : BAT.bigA;
      if (big[i]) drum(t, tr.dest, BIG(big[i]));
      if ((c.sb & 3) === 3 && i >= 8) { drum(t, tr.dest, MID(0.45 + (i - 8) * 0.07)); if (i === 15) drum(t, tr.dest, BIG(0.85)); }
      else { const m = (c.sb & 1 ? BAT.mid2 : BAT.mid1)[i]; if (m) drum(t, tr.dest, MID(m)); }
      if (BAT.rim[i] || (c.sec === 'B' && (i & 1) && rnd() < 0.45)) rim(t, tr.dest, { vol: 0.1 + rnd() * 0.05, pan: 0.3 });
    },
  },

  title: {
    level: 1.3,
    bpm: 66,
    setup(tr) {
      tr.sc = scale(62, YU);
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', wet: 0.4 }));
      tr.dizi = tr.voice(new Bowed(tr.dest, { type: 'dizi', wet: 0.45, pan: 0.15 }));
    },
    bar(tr, t) {
      const s = section(tr, { intro: 4, A: 8, B: 8, inter: 4 }, p => !p ? 'intro' : p === 'intro' ? 'A' : p === 'A' ? 'B' : p === 'B' ? (rnd() < 0.65 ? 'inter' : 'A') : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        if (s.sec === 'intro') {
          gong(t, tr.dest, { freq: 65, vol: 0.5, dur: 7, bend: -0.04 });
          pad(t, [38, 45, 50], tr.d(64), tr.dest, { type: 'strings', vol: 0.12, attack: 2.5, release: 2 });
          line(tr, st, TTL.I, tr.dizi, tr.sc, { vol: 0.2, graceP: 0.3 });
        } else if (s.sec === 'A') {
          let o = st;
          for (const m of [TTL.A1, TTL.A2, TTL.A3, TTL.A4]) o += line(tr, o, vary(m, 0.2), tr.erhu, tr.sc, { vol: 0.3, slideP: 0.4, graceP: 0.2 });
        } else if (s.sec === 'B') {
          cymbal(t, tr.dest, { vol: 0.25, dur: 2.5 });
          gong(t, tr.dest, { freq: 73, vol: 0.4, dur: 6 });
          const dz = rnd() < 0.5;
          let o = st;
          for (const m of [TTL.B1, TTL.B2, TTL.B3, TTL.B4]) {
            const mv = vary(m, 0.15);
            line(tr, o, mv, tr.erhu, tr.sc, { vol: 0.33, slideP: 0.35 });
            if (dz) line(tr, o, mv, tr.dizi, tr.sc, { vol: 0.1, oct: 1 });
            o += 32;
          }
        } else gliss(t, tr.dest, tr.sc, 0, 10, 0.045, 0.22);
      }
      const prog = s.sec === 'A' ? TTL.progA : s.sec === 'B' ? TTL.progB : s.sec === 'inter' ? TTL.progI : null;
      const ch = TTL[prog ? prog[sb % prog.length] : 'Dm'];
      if (s.sec === 'A') {
        pad(t, ch[1], tr.d(16), tr.dest, { type: 'strings', vol: 0.1, attack: 0.5, release: 0.8 });
        pad(t, [ch[0], ch[0] + 12], tr.d(16), tr.dest, { type: 'strings', vol: 0.07, attack: 0.3 });
        arp(tr, st, ch[1], [0, 1, 2, 3, 4, 3, 2, 1], 2, { vol: 0.08, pan: 0.2 });
      } else if (s.sec === 'B') {
        pad(t, ch[1], tr.d(16), tr.dest, { type: 'choir', vol: 0.15, attack: 0.4, release: 0.8 });
        pad(t, ch[1].slice(1), tr.d(16), tr.dest, { type: 'brass', vol: 0.08, attack: 0.3, release: 0.5 });
        pad(t, [ch[0], ch[0] + 12], tr.d(16), tr.dest, { type: 'strings', vol: 0.09, attack: 0.2 });
      } else if (s.sec === 'inter') {
        pad(t, [ch[0] + 12, ch[1][1]], tr.d(16), tr.dest, { type: 'strings', vol: 0.06, attack: 0.8 });
        arp(tr, st, ch[1], pick([[0, 2, 4, 5, 6, 5, 4, 2], [0, 1, 2, 4, 5, 4, 2, 1], [3, 4, 5, 7, 6, 5, 4, 2]]), 2, { vol: 0.15 });
      }
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      const B = v => ({ freq: 52, decay: 1.2, vol: v, skin: 0.3, wet: 0.45 });
      const M = v => ({ freq: 105, decay: 0.4, vol: v * 0.5, skin: 0.5, wet: 0.35 });
      if (c.sec === 'intro') {
        if (i === 0 && !(c.sb & 1)) drum(t, tr.dest, B(0.75));
        if (c.sb === 3 && i >= 8) drum(t, tr.dest, M(0.25 + (i - 8) * 0.07));
      } else if (c.sec === 'A') {
        if (i === 0) drum(t, tr.dest, B(0.7));
        if (i === 10) drum(t, tr.dest, B(0.45));
        if (i === 12 || i === 14) drum(t, tr.dest, M(0.3));
        if ((c.sb & 3) === 3 && i >= 8 && !(i & 1)) drum(t, tr.dest, M(0.3 + (i - 8) * 0.05));
      } else if (c.sec === 'B') {
        const big = [0.9, 0, 0, 0, 0, 0, 0.5, 0, 0.8, 0, 0, 0.5, 0, 0, 0.6, 0][i];
        if (big) drum(t, tr.dest, B(big));
        if (!(i & 1) && i % 4) drum(t, tr.dest, M(0.25));
        if (i === 4 || i === 12) rim(t, tr.dest, { vol: 0.08 });
        if ((c.sb & 3) === 3 && i >= 8) drum(t, tr.dest, M(0.35 + (i - 8) * 0.06));
      } else {
        if (i === 0) drum(t, tr.dest, B(0.35));
        if (i === 8) block(t, tr.dest, { vol: 0.05 });
      }
    },
  },

  map: {
    level: 1.9,
    bpm: 84,
    setup(tr) {
      tr.sc = scale(67, GONG);
      tr.dizi = tr.voice(new Bowed(tr.dest, { type: 'dizi', wet: 0.45, pan: 0.15 }));
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', wet: 0.4, pan: -0.15 }));
      tr.s.prog = MAPT.progs[0];
    },
    bar(tr, t) {
      const s = section(tr, { A: 8, B: 8, C: 8 }, p => !p ? 'A' : pick(['A', 'B', 'C'].filter(x => x !== p)));
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        s.prog = pick(MAPT.progs);
        if (s.sec === 'B') { let o = st; for (const m of [MAPT.M1, MAPT.M2, MAPT.M3, MAPT.M4]) o += line(tr, o, vary(m, 0.25), tr.dizi, tr.sc, { vol: 0.17, graceP: 0.35 }); }
        if (s.sec === 'C') { let o = st; for (const m of [MAPT.M3, MAPT.M2, MAPT.M1, MAPT.M4]) o += line(tr, o, vary(m, 0.2), tr.erhu, tr.sc, { vol: 0.17, oct: -1, slideP: 0.4 }); }
        if (s.n > 1 && rnd() < 0.5) gliss(t, tr.dest, tr.sc, -2, 8, 0.05, 0.14);
      }
      if (!(sb & 1)) s.arp = pick(MAPT.arps);
      const ch = MAPT.ch[s.prog[sb & 3]];
      arp(tr, st, ch[1], s.arp, 2, { vol: s.sec === 'A' ? 0.14 : 0.1 });
      pluck(t, ch[0], tr.dest, { vol: 0.16, wet: 0.35 });
      if (!(sb & 1)) pad(t, [ch[0] + 12, ch[1][0], ch[1][1]], tr.d(32), tr.dest, { type: 'strings', vol: 0.05, attack: 1.2, release: 1.2 });
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      const F = v => ({ freq: 150, decay: 0.28, vol: v, skin: 0.45, wet: 0.3, pan: -0.1 });
      if (i === 0) drum(t, tr.dest, F(0.28));
      if (i === 10) drum(t, tr.dest, F(0.18));
      if (c.sec !== 'A' && i === 6) drum(t, tr.dest, F(0.12));
      if (i === 8 && rnd() < 0.3) block(t, tr.dest, { vol: 0.04, pan: 0.3 });
    },
  },

  domestic: {
    level: 2.3,
    bpm: 70,
    setup(tr) { tr.sc = scale(65, GONG); },
    bar(tr, t) {
      const s = section(tr, { A: 8, B: 8 }, p => p === 'A' ? 'B' : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        const order = s.sec === 'A' ? [DOM.D1, DOM.D2, DOM.D3, DOM.D4] : [DOM.D3, DOM.D1, shift(DOM.D2, 5), DOM.D4];
        let o = st;
        for (const m of order) o += zline(tr, o, vary(m, 0.3), tr.sc, { vol: 0.27 });
        if (s.n > 1) gliss(t, tr.dest, tr.sc, 10, 0, 0.04, 0.12);
      }
      if (!(sb & 1)) s.acc = pick(DOM.acc);
      const ch = DOM.ch[sb & 3];
      arp(tr, st, ch[1], s.acc, 2, { vol: 0.085, pan: -0.2 });
      if (!(sb & 3)) pad(t, [ch[0] + 12, ch[0] + 19], tr.d(64), tr.dest, { type: 'strings', vol: 0.03, attack: 2, release: 2 });
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur;
      if (c && c.sec === 'B' && i === 0) drum(t, tr.dest, { freq: 140, decay: 0.3, vol: 0.12, wet: 0.4 });
    },
  },

  duel: {
    level: 1.4,
    bpm: 96,
    setup(tr) {
      tr.sc = scale(52, PHRY);
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', wet: 0.45 }));
    },
    bar(tr, t) {
      const s = section(tr, { A: 8, B: 8 }, p => p === 'A' ? 'B' : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh && s.sec === 'B') {
        let o = st;
        for (const m of [DUEL.W1, DUEL.W2, DUEL.W3, DUEL.W4]) o += line(tr, o, m, tr.erhu, tr.sc, { vol: 0.26, slideP: 0.7 });
      }
      if (!(sb & 3)) pad(t, [40, 47, 53], tr.d(64), tr.dest, { type: 'strings', vol: 0.09, attack: 1.5, release: 1.5 });
      for (let k = 0; k < 8; k++) {
        if (rnd() < (s.sec === 'A' ? 0.2 : 0.14)) {
          const d = (rnd() * 8) | 0;
          tr.at(st + k * 2, tt => pluck(tt, tr.sc(d), tr.dest, { inst: 'pipa', vol: 0.17, bend: rnd() < 0.3 ? 'down' : null, pan: rnd() - 0.5, wet: 0.4 }));
        }
      }
      if (sb === 7) swell(t, tr.d(16), tr.dest, { vol: 0.12 });
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      const H = v => ({ freq: 50, decay: 0.38, vol: v, skin: 0.12, wet: 0.2 });
      if (i === 0 || i === 8) drum(t, tr.dest, H(0.55));
      if (i === 2 || i === 10) drum(t, tr.dest, H(0.38));
      if (c.sec === 'B' && !(i & 1) && i !== 0 && i !== 8) drum(t, tr.dest, { freq: 118, decay: 0.25, vol: i % 6 === 0 ? 0.24 : 0.14, skin: 0.6, wet: 0.2, pan: 0.2 });
      if (c.sb === 7 && [0, 4, 7, 10, 12, 13, 14, 15].includes(i)) block(t, tr.dest, { vol: 0.07 + i * 0.006, freq: 1900 });
    },
  },

  victory: {
    level: 0.9,
    bpm: 108,
    setup(tr) {
      tr.sc = scale(60, GONG);
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', wet: 0.4 }));
      tr.dizi = tr.voice(new Bowed(tr.dest, { type: 'dizi', wet: 0.45, pan: 0.15 }));
    },
    bar(tr, t) {
      const s = section(tr, { fan: 4, A: 8, B: 8 }, p => !p ? 'fan' : p === 'A' ? 'B' : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        if (s.sec === 'fan') {
          gong(t, tr.dest, { freq: 98, vol: 0.45, dur: 6 });
          cymbal(t, tr.dest, { vol: 0.32, dur: 2.5 });
          phrase(tr, st, VIC.F, (tt, d, len) => pad(tt, [tr.sc(d), tr.sc(d) - 12], tr.d(len) * 0.9, tr.dest, { type: 'brass', vol: 0.26, attack: 0.03, release: 0.18, wet: 0.35 }));
        } else if (s.sec === 'A') {
          let o = st;
          for (const m of [VIC.V1, VIC.V2, VIC.V3, VIC.V4]) o += line(tr, o, vary(m, 0.25), tr.erhu, tr.sc, { vol: 0.26, slideP: 0.25, graceP: 0.2 });
        } else {
          let o = st;
          for (const m of [VIC.V3, VIC.V1, VIC.V2, VIC.V4]) o += line(tr, o, vary(m, 0.25), tr.dizi, tr.sc, { vol: 0.18, oct: 1, graceP: 0.35 });
        }
      }
      if (s.sec === 'fan') {
        const ch = VIC.fch[sb & 3];
        pad(t, ch, tr.d(16), tr.dest, { type: 'strings', vol: 0.12, attack: 0.1, release: 0.6 });
        pad(t, ch.slice(-3), tr.d(sb === 3 ? 20 : 15), tr.dest, { type: 'brass', vol: 0.12, attack: 0.05, release: 0.6 });
        if (sb === 3) pad(t, ch, tr.d(16), tr.dest, { type: 'choir', vol: 0.14, attack: 0.3, release: 1.5 });
      } else {
        const ch = VIC.ch[sb & 3];
        arp(tr, st, ch[1], [0, 1, 2, 3, 4, 3, 2, 1], 2, { vol: 0.11, pan: 0.15 });
        pluck(t, ch[0], tr.dest, { vol: 0.15, wet: 0.3 });
        if (!(sb & 1)) pad(t, ch[1], tr.d(32), tr.dest, { type: 'strings', vol: 0.06, attack: 1, release: 1 });
      }
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      if (c.sec === 'fan') {
        if (i === 0 || i === 8) drum(t, tr.dest, { freq: 58, decay: 0.9, vol: 0.8, wet: 0.35 });
        else if (!(i & 1)) drum(t, tr.dest, { freq: 112, decay: 0.3, vol: 0.25, skin: 0.6, wet: 0.2 });
        if (c.sb === 2 && i >= 8) drum(t, tr.dest, { freq: 112, decay: 0.3, vol: 0.2 + (i - 8) * 0.04, skin: 0.6 });
        return;
      }
      if (i === 0) drum(t, tr.dest, { freq: 90, decay: 0.5, vol: 0.32, wet: 0.3 });
      if (i === 10) drum(t, tr.dest, { freq: 90, decay: 0.4, vol: 0.2, wet: 0.3 });
      if ((i === 4 || i === 12) && c.sec === 'B') rim(t, tr.dest, { vol: 0.06 });
    },
  },

  defeat: {
    bpm: 56,
    setup(tr) {
      tr.sc = scale(57, YU);
      tr.erhu = tr.voice(new Bowed(tr.dest, { type: 'erhu', wet: 0.5 }));
      tr.dizi = tr.voice(new Bowed(tr.dest, { type: 'dizi', wet: 0.55 }));
    },
    bar(tr, t) {
      const s = section(tr, { A: 8, B: 8 }, p => p === 'A' ? 'B' : 'A');
      const st = tr.step, sb = s.sb;
      if (s.fresh) {
        if (s.sec === 'A') {
          gong(t, tr.dest, { freq: 55, vol: 0.35, dur: 7, bend: -0.06 });
          let o = st;
          for (const m of [DEF.D1, DEF.D2, DEF.D3, DEF.D4]) o += line(tr, o, vary(m, 0.15), tr.erhu, tr.sc, { vol: 0.3, slideP: 0.5 });
        } else {
          let o = st;
          for (const m of [DEF.D3, DEF.D1, DEF.D2, DEF.D4]) o += line(tr, o, vary(m, 0.2), tr.dizi, tr.sc, { vol: 0.15, oct: 1, graceP: 0.3 });
        }
      }
      const ch = DEF.ch[sb & 3];
      pad(t, ch[1], tr.d(16), tr.dest, { type: 'strings', vol: 0.09, attack: 1, release: 1.5 });
      if (s.sec === 'B') arp(tr, st, ch[1].slice(1), [0, null, 1, null, 2, null, 1, null], 2, { vol: 0.08, oct: 1 });
      s.sb++;
    },
    step(tr, i, t) {
      const c = tr.s.cur; if (!c) return;
      if (i === 0) drum(t, tr.dest, { freq: 50, decay: 1.1, vol: 0.3, skin: 0.2, wet: 0.5 });
      if (i === 8 && (c.sb & 1)) drum(t, tr.dest, { freq: 50, decay: 0.9, vol: 0.13, skin: 0.2, wet: 0.5 });
    },
  },
};

// ---------------------------------------------------------------- sequencer
const players = new Set();
let cur = null, curName = null;

class Player {
  constructor(name) {
    this.name = name; this.def = TRACKS[name];
    const t = ctx.currentTime;
    this.out = gain(0); this.out.connect(N.musicBus);
    this.wetOut = gain(0); this.wetOut.connect(N.musicWet);
    const lvl = this.def.level || 1;
    for (const g of [this.out, this.wetOut]) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + FADE); }
    this.dest = { dry: this.out, wet: this.wetOut };
    this.stepDur = 60 / this.def.bpm / 4;
    this.step = 0; this.nextTime = t + 0.06;
    this.events = new Map(); this.voices = []; this.s = {};
    this.stopAt = Infinity; this.dead = false;
    if (this.def.setup) this.def.setup(this);
  }
  d(n) { return n * this.stepDur; }
  at(step, fn) { step = Math.round(step); let a = this.events.get(step); if (!a) this.events.set(step, a = []); a.push(fn); }
  voice(v) { this.voices.push(v); return v; }
  fadeOut() {
    const t = ctx.currentTime;
    for (const g of [this.out, this.wetOut]) { const v = g.gain.value; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + FADE); }
    this.stopAt = t + FADE;
  }
  run(until) {
    const now = ctx.currentTime;
    if (this.nextTime < now - 0.2) {
      // fell behind (throttled tab): skip ahead instead of bursting
      const skip = Math.ceil((now - this.nextTime) / this.stepDur);
      this.step += skip; this.nextTime += skip * this.stepDur;
      for (const k of this.events.keys()) if (k < this.step) this.events.delete(k);
    }
    while (this.nextTime < until && this.nextTime < this.stopAt) {
      const t = this.nextTime, st = this.step;
      try {
        if (st % 16 === 0) this.def.bar(this, t, st >> 4);
        if (this.def.step) this.def.step(this, st & 15, t);
      } catch (e) { warn(e); }
      const ev = this.events.get(st);
      if (ev) { this.events.delete(st); for (const fn of ev) { try { fn(t); } catch (e) { warn(e); } } }
      this.step++; this.nextTime += this.stepDur;
    }
    if (now > this.stopAt + 0.25) this.dispose();
  }
  dispose() {
    if (this.dead) return;
    this.dead = true; players.delete(this);
    const t = ctx.currentTime;
    for (const v of this.voices) v.stop(t);
    this.events.clear();
    setTimeout(() => { try { this.out.disconnect(); this.wetOut.disconnect(); } catch (e) { /* ignore */ } }, 1200);
  }
}

// music(name, then): `then` is a looping track that takes over when a one-shot (victory, defeat) ends, so a
// screen that stays up after the sting (the chapter's ending) is not left in silence.
function music(name, then) {
  focusScore(false);
  name = name || null;
  then = then && then !== name && (MUSIC_FILES[then] || TRACKS[then]) ? then : null;
  if (globalThis.__musicLog) globalThis.__musicLog.push({ name, then, t: (globalThis.performance || Date).now() / 1000 });
  if (name && !TRACKS[name] && !MUSIC_FILES[name]) return;
  if (!ctx || !N) { pendingMusic = name; pendingThen = then; return; }
  if (name === curName) { if (fileCur && fileCur.name === name) fileCur.then = then; return; }
  A = ctx;
  curName = name;
  if (cur) { cur.fadeOut(); cur = null; }
  stopFileMusic();
  if (name && MUSIC_FILES[name] && fileMusic(name)) { fileCur.then = then; return; }
  if (name && TRACKS[name]) { cur = new Player(name); players.add(cur); }
}

// ---------------------------------------------------------------- ambience
let amb = null;
function ambience(name, weather, opts = {}) {
  name = name || null;
  weather = weather === 'rain' || weather === 'snow' ? weather : null;
  const amb0 = { water: !!opts.water };
  if (name && name !== 'battle' && name !== 'map') return;
  if (!ctx || !N) { pendingAmb = name; pendingWeather = weather; pendingOpts = opts; return; }
  if ((amb ? amb.name : null) === name && (amb ? amb.weather : null) === weather && !!amb?.water === amb0.water) return;
  A = ctx;
  const t = ctx.currentTime;
  if (amb) {
    const old = amb; amb = null;
    old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, 0.5);
    setTimeout(() => { for (const s of old.srcs) { try { s.stop(); } catch (e) { /* ignore */ } } try { old.g.disconnect(); } catch (e) { /* ignore */ } }, 3500);
  }
  if (!name) return;
  const g = gain(0); g.connect(N.sfxBus); g.gain.setTargetAtTime(1, t, 0.7);
  const a = { name, weather, water: amb0.water, g, srcs: [], next: t + 0.4 };
  const loop = (buf, f, q, type, v) => { const s = noise(t, buf); const fl = filt(type, f, q); const lg = gain(v); s.connect(fl); fl.connect(lg); lg.connect(g); a.srcs.push(s); return { fl, lg }; };
  const lfo = (target, rate, depth) => { const o = osc('sine', rate, t); const d = gain(depth); o.connect(d); d.connect(target); o.start(t); a.srcs.push(o); };
  if (name === 'battle') {
    const crowd = loop(BUF.brown, 420, 0.7, 'bandpass', 0.3); lfo(crowd.lg.gain, 0.09, 0.11);
    const roar = loop(BUF.pink, 1200, 1.1, 'bandpass', 0.05); lfo(roar.lg.gain, 0.13, 0.025);
    a.crowd = crowd.lg; a.roar = roar.lg;
    const wind = loop(BUF.pink, 380, 0.8, 'lowpass', 0.07); lfo(wind.fl.frequency, 0.05, 160);
    const dist = filt('lowpass', 2200, 0.5); dist.connect(g);
    a.dest = { dry: dist, wet: N.sfxWet };
    if (amb0.water) { // the river against the hulls: a slow lap and wash under everything else
      const lap = loop(BUF.brown, 260, 0.8, 'lowpass', 0.2); lfo(lap.lg.gain, 0.23, 0.12); lfo(lap.fl.frequency, 0.11, 90);
      const wash = loop(BUF.pink, 1400, 0.6, 'bandpass', 0.03); lfo(wash.lg.gain, 0.17, 0.022);
    }
    if (weather === 'rain') { // steady hiss of rain on armour and mud, with a low rumble under it
      const hiss = loop(BUF.white, 3600, 0.4, 'highpass', 0.035); lfo(hiss.lg.gain, 0.17, 0.012);
      loop(BUF.pink, 900, 0.5, 'bandpass', 0.09);
      loop(BUF.brown, 140, 0.7, 'lowpass', 0.12);
    } else if (weather === 'snow') { // a cold wind over the field
      const gale = loop(BUF.pink, 620, 1.4, 'bandpass', 0.11); lfo(gale.fl.frequency, 0.06, 260); lfo(gale.lg.gain, 0.09, 0.06);
    }
  } else {
    const wind = loop(BUF.pink, 320, 0.6, 'bandpass', 0.16); lfo(wind.lg.gain, 0.07, 0.07); lfo(wind.fl.frequency, 0.04, 120);
    const leaves = loop(BUF.white, 5000, 0.5, 'highpass', 0.008); lfo(leaves.lg.gain, 0.11, 0.006);
    a.dest = { dry: g, wet: N.sfxWet };
  }
  amb = a;
}
// How hard the fighting is, 0 (armies still marching) to 1 (the thick of it): the battle ambience swells and
// thins with it. Until this is called the ambience plays at its old, steady level.
function ambienceLevel(k) {
  if (!amb || amb.name !== 'battle' || !ctx) return;
  k = clamp(num(k, 0), 0, 1);
  if (amb.k !== undefined && Math.abs(k - amb.k) < 0.03) return;
  amb.k = k;
  const t = ctx.currentTime;
  amb.crowd.gain.setTargetAtTime(0.12 + 0.3 * k, t, 0.9);
  amb.roar.gain.setTargetAtTime(0.012 + 0.085 * k, t, 0.9);
}
// A spot sound in the ambience: the recording when one is loaded, the synth otherwise. It goes through the
// ambience's own bus (distance filter, reverb), at the time the scheduler gives it.
function ambPlay(name, t, o) {
  cue(name, t, o, o.dest, 1);
}
function ambTick(until) {
  const a = amb; if (!a) return;
  let guard = 0;
  while (a.next < until && guard++ < 8) {
    const t = Math.max(a.next, ctx.currentTime + 0.01);
    if (a.name === 'battle') {
      // Duels keep the wind, weather and distant crowd. There are no random
      // casualties, neighs or battle calls between the two officers.
      if (curName === 'duel' || curName === 'victory' || curName === 'defeat') {
        a.next = t + .35;
        continue;
      }
      const k = a.k === undefined ? 0.6 : a.k;
      const r = rnd(), o = { vol: (0.07 + rnd() * 0.13) * (0.7 + 0.5 * k), pan: rnd() * 1.6 - 0.8, rate: 0.85 + rnd() * 0.3, dest: a.dest };
      if (k < 0.06) { // nobody is fighting yet: harness and hooves
        if (r < 0.6) ambPlay(r < 0.4 ? 'gallop' : 'step', t, { ...o, vol: o.vol * 0.7 });
        if (rnd() < 0.12) drum(t, a.dest, { freq: 60, decay: 1, vol: 0.16, wet: 0.5, pan: o.pan });
        a.next = t + 0.7 + rnd() * 1.6;
        continue;
      }
      ambPlay(r < .49 ? 'clash' : r < .65 ? 'windcut' : r < .8 ? 'hit' : r < .88 ? 'arrow' : r < .93 ? 'gallop' : 'lamellar', t, o);
      if (rnd() < 0.04) drum(t, a.dest, { freq: 60, decay: 1, vol: 0.2, wet: 0.5, pan: o.pan });
      a.next = t + (0.12 + rnd() * rnd() * 0.9) * (1.9 - 1.3 * k);
    } else {
      bird(t, a.dest, { vol: 0.025 + rnd() * 0.03, pan: rnd() * 1.4 - 0.7 });
      a.next = t + 1.2 + rnd() * 4.5;
    }
  }
}

// ---------------------------------------------------------------- lifecycle
function resume() { try { const p = ctx && ctx.resume && ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ } }
function tick() {
  if (!ctx || ctx.state !== 'running') return;
  A = ctx;
  const until = ctx.currentTime + AHEAD;
  for (const p of players) { try { p.run(until); } catch (e) { warn(e); } }
  try { ambTick(until); } catch (e) { warn(e); }
  try { musicLoop(); } catch (e) { warn(e); }
}
function onVis() {
  if (!ctx) return;
  try {
    const p = document.hidden ? ctx.suspend() : ctx.resume();
    if (p && p.catch) p.catch(() => {});
  } catch (e) { /* ignore */ }
  if (document.hidden) { if (fileCur) try { fileCur.el.pause(); } catch (e) { /* ignore */ } }
  else wake();
}
// Phones suspend or interrupt the audio context (a call, the lock screen, another app's sound) and only let
// it start again inside a tap. Every tap, and every return to the page, checks and restarts sound and music.
function wake() {
  if (!ctx || (typeof document !== 'undefined' && document.hidden)) return;
  if (ctx.state !== 'running') resume();
  const d = fileCur;
  if (d && !d.done && d.el.paused) { const p = d.el.play(); if (p && p.catch) p.catch(() => {}); }
}
function init() {
  if (typeof window === 'undefined') return;
  if (ctx) { if (ctx.state !== 'running' && !document.hidden) resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
  try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }
  A = ctx;
  makeBuffers();
  buildGraph();
  applyVolumes(0.01);
  resume();
  timer = setInterval(tick, TICK_MS);
  document.addEventListener('visibilitychange', onVis);
  ctx.onstatechange = () => { if (ctx.state !== 'running' && !document.hidden) setTimeout(wake, 250); };
  makeDecks();
  idleWarm();
  prerender();
  loadSamples();
  if (pendingMusic !== undefined) { const m = pendingMusic; pendingMusic = undefined; music(m, pendingThen); }
  if (pendingAmb !== undefined) { const m = pendingAmb; pendingAmb = undefined; ambience(m, pendingWeather, pendingOpts); }
}

// Offline render of a list of sound events [{name, t, o}] (seconds) to an AudioBuffer: used by tools
// that capture gameplay video, and to check sounds without speakers.
// opt.raw skips the output compressor (for measuring levels); an event's o.variant picks one recording
// (a number, or part of its file name) and o.synth forces the synthesized fallback.
function renderOffline(list, dur, sr = 44100, opt = {}) {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OAC || !BUF) return Promise.resolve(null);
  const oac = new OAC(2, Math.ceil(sr * dur), sr);
  const out = oac.createGain();
  if (opt.raw) { out.gain.value = 0.58; out.connect(oac.destination); } // sfx bus at the default volume x master
  else {
    const comp = oac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    out.gain.value = 0.8; out.connect(comp); comp.connect(oac.destination);
  }
  const prev = A; A = oac;
  try {
    const accept = scheduler();
    for (const ev of [...list].sort((x, y) => x.t - y.t)) {
      const o = ev.o || {};
      if (num(o.vol, 1) <= .001) continue;
      const trim = accept(ev.name, ev.t * 1000);
      if (!trim) continue;
      synthOnly = !!o.synth;
      cue(ev.name, Math.max(.001, ev.t), o, { dry: out, wet: null }, trim);
    }
  } finally { A = prev; synthOnly = false; }
  return oac.startRendering();
}

function safe(fn) { return function (...args) { try { return fn.apply(this, args); } catch (e) { warn(e); } }; }

// Focus the sound field during tactical pauses without pausing or resyncing the score.
let focused = false;
function focusScore(active) {
  if (!N || !ctx || active===focused) return;
  focused = active;
  const t=ctx.currentTime;
  N.focus.frequency.setTargetAtTime(active ? 1400 : 20000,t,.16);
  N.focusGain.gain.setTargetAtTime(active ? .64 : 1,t,.14);
}
const Audio = {
  focusScore: safe(focusScore),
  council: safe(urgent => { leanSeason = urgent; music('council'); }),
  init: safe(init),
  music: safe(music),
  sfx: safe(sfx),
  renderOffline,
  ambience: safe(ambience),
  ambienceLevel: safe(ambienceLevel),
  setMusicVolume: safe(v => { settings.music = clamp(num(+v, settings.music), 0, 1); save(); applyVolumes(); }),
  setSfxVolume: safe(v => { settings.sfx = clamp(num(+v, settings.sfx), 0, 1); save(); applyVolumes(); }),
  setMuted: safe(b => { settings.muted = !!b; save(); applyVolumes(); }),
  get muted() { return settings.muted; },
  get musicVolume() { return settings.music; },
  get sfxVolume() { return settings.sfx; },
  get track() { return curName; },
  get ready() { return !!ctx && ctx.state === 'running'; },
  // Register recorded samples / music files (see assets/audio/manifest.json).
  // URLs are resolved against `base` at registration, so music and SFX can live in different folders.
  useSamples: safe((map, base = '') => {
    for (const [k, list] of Object.entries(map)) SAMPLE_URLS[k] = list.map((it) => ({ ...it, url: base + it.url }));
    loadSamples();
  }),
  // Load the recorded one-shots listed in <base>index.json ({name: [file, ...]}); the synth stays as fallback.
  loadSfxIndex: (base) => fetch(base + 'index.json?v=20261213b').then((r) => (r.ok ? r.json() : null)).then((idx) => {
    if (!idx) return;
    const map = {};
    for (const [name, files] of Object.entries(idx)) map[name] = files.map((url) => ({ url, vol: SAMPLE_VOL[name] ?? 0.6 }));
    Audio.useSamples(map, base);
  }).catch(() => { /* synth sounds remain */ }),
  useMusic: safe((map, base = '') => { for (const [k, url] of Object.entries(map)) MUSIC_FILES[k] = base + url; }),
  whenSamples: () => Promise.all(sampleJobs),
  get sfxNames() { return [...new Set([...Object.keys(SFX), ...Object.keys(SAMPLE_URLS)])]; },
  sampleCount: (name) => (SAMPLE_BUF[name] || []).length,
  // internal: level meter for testing
  _meter: safe(() => {
    if (!ctx || !N) return null;
    if (!N.an) { N.an = ctx.createAnalyser(); N.an.fftSize = 2048; N.lim.connect(N.an); }
    const d = new Float32Array(N.an.fftSize); N.an.getFloatTimeDomainData(d);
    let pk = 0, sq = 0; for (const v of d) { const a = Math.abs(v); if (a > pk) pk = a; sq += v * v; }
    return { peak: pk, rms: Math.sqrt(sq / d.length), state: ctx.state, players: players.size, cached: CACHE.size };
  }),
};

// Unlock/create the context on the first user gesture (mobile autoplay rules).
if (typeof window !== 'undefined' && window.addEventListener) {
  const evs = ['pointerdown', 'touchend', 'mousedown', 'keydown'];
  // The listeners stay for the whole session: after the first tap they only restart a stopped context or music.
  const unlock = () => { try { if (!ctx) init(); else wake(); } catch (e) { warn(e); } };
  for (const e of evs) window.addEventListener(e, unlock, { capture: true, passive: true });
}

export default Audio;
export { Audio };
