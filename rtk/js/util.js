// A panel leaves the screen with an exit animation (the .leaving rules in css/style.css), then is removed.
// It stops taking presses at once, so the game can move on while it fades.
export function leave(node, ms = 220) {
  if (!node || !node.isConnected || node.classList.contains('leaving')) return;
  node.classList.add('leaving');
  setTimeout(() => node.remove(), ms);
}
// The screen's safe-area insets (notch, home bar) in px, read from the --sat/--sar/--sab/--sal variables.
let insetProbe = null;
export function safeInsets() {
  if (typeof document === 'undefined' || !document.body) return { t: 0, r: 0, b: 0, l: 0 };
  if (!insetProbe || !insetProbe.isConnected) {
    insetProbe = document.createElement('div');
    insetProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal)';
    document.body.appendChild(insetProbe);
  }
  const cs = getComputedStyle(insetProbe);
  return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
}
// Small line icons drawn in the text colour. Emoji and symbol characters (✕ ⌖ ⏳ ⚑ ⚔) look different on
// every phone, and some phones have no glyph for them at all.
export const SVG = {
  x: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  aim: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/></g><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
  flag: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5h2v19H5z" fill="currentColor"/><path d="M7 3.5h12l-3 4.5 3 4.5H7z" fill="currentColor"/></svg>',
};
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const chance = (p) => Math.random() < p;
export const dist2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
export const angleLerp = (a, b, t) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D simplex noise
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;
const grad2 = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
export function makeNoise2D(seed = 1) {
  const r = mulberry32(seed);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  return function (xin, yin) {
    let n0 = 0, n1 = 0, n2 = 0;
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s), j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const x0 = xin - (i - t), y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) {
      const g = grad2[perm[ii + perm[jj]] & 7];
      t0 *= t0;
      n0 = t0 * t0 * (g[0] * x0 + g[1] * y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) {
      const g = grad2[perm[ii + i1 + perm[jj + j1]] & 7];
      t1 *= t1;
      n1 = t1 * t1 * (g[0] * x1 + g[1] * y1);
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) {
      const g = grad2[perm[ii + 1 + perm[jj + 1]] & 7];
      t2 *= t2;
      n2 = t2 * t2 * (g[0] * x2 + g[1] * y2);
    }
    return 70 * (n0 + n1 + n2);
  };
}

export function fbm(noise, x, y, oct = 4, lac = 2, gain = 0.5) {
  let a = 1, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * noise(x * f, y * f);
    n += a;
    a *= gain;
    f *= lac;
  }
  return s / n;
}

export function ridged(noise, x, y, oct = 4) {
  let a = 1, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) {
    const v = 1 - Math.abs(noise(x * f, y * f));
    s += a * v * v;
    n += a;
    a *= 0.5;
    f *= 2.1;
  }
  return s / n;
}

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = clamp(t, 0, 1);
  const cx = ax + dx * t, cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

export function distToPolyline(px, py, pts) {
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const v = distToSegment(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (v < d) d = v;
  }
  return d;
}

export function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const f = (c) => clamp(Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt), 0, 255);
  return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
}

export function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

// Whether a colour is light enough that white ink on it cannot be read (the Yellow Turbans' yellow).
export function isLight(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
}
// What a faction's seal takes besides `seal`: two characters (黃巾, 南蠻) need a wider seal (w2), and a light
// colour takes dark ink (lt). css/style.css.
export const sealCls = (zh, color) => `${[...String(zh || '')].length > 1 ? ' w2' : ''}${color && isLight(color) ? ' lt' : ''}`;
// A faction's seal: its character on its colour.
export const sealHTML = (zh, color, cls = '') => `<span class="seal${cls ? ` ${cls}` : ''}${sealCls(zh, color)}" style="--fc:${color}">${esc(zh)}</span>`;
// The same for a seal already on the page (its faction has changed).
export function setSeal(node, zh, color) {
  if (!node) return;
  node.style.setProperty('--fc', color);
  node.textContent = zh;
  node.classList.toggle('w2', [...String(zh || '')].length > 1);
  node.classList.toggle('lt', !!color && isLight(color));
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// Roll a number shown in `node` from what it shows now to `to` (an integer), so gold, food and tallies count up
// and down instead of jumping, with a brief green or red pulse. Instant under reduced motion or on first show.
/** A button that presses itself after `secs`, the seconds left shown in it. Returns the way to stop it. */
export function countDown(b, secs, press = () => b.click()) {
  const n = document.createElement('i'), end = performance.now() + secs * 1000;
  n.className = 'cdown';
  b.appendChild(n);
  const show = () => {
    const left = Math.ceil((end - performance.now()) / 1000);
    if (!b.isConnected && left < secs - 1) { clearInterval(t); return; }
    n.textContent = String(Math.max(0, left));
    if (left <= 0) { clearInterval(t); press(); }
  };
  const t = setInterval(show, 250);
  show();
  return () => { clearInterval(t); n.remove(); };
}
export function countTo(node, to, ms = 600) {
  to = Math.round(to);
  const st = node._ct || (node._ct = { v: null, raf: 0 });
  const from = st.v ?? parseInt(String(node.textContent).replace(/[^0-9-]/g, ''), 10);
  const rm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (st.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(st.raf);
  st.raf = 0;
  if (!Number.isFinite(from) || from === to || rm || typeof requestAnimationFrame !== 'function') { st.v = to; node.textContent = String(to); return; }
  node.classList.remove('ct-up', 'ct-down'); void node.offsetWidth;
  node.classList.add(to > from ? 'ct-up' : 'ct-down');
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), v = Math.round(from + (to - from) * easeOutCubic(k));
    st.v = v; node.textContent = String(v);
    st.raf = k < 1 ? requestAnimationFrame(step) : 0;
  };
  st.raf = requestAnimationFrame(step);
}
// Who made the game and who owns it: the credits page and the roll at the end of a path say the same.
export const CREDIT = {
  by: '<div class="by"><small>Co-developed by</small><span><b>Lee Lim</b><i class="zh">李林</i></span><span><b>Trevor Lee Kang</b><i class="zh">李康</i></span></div>',
  owner: '<p class="owner">© 2026 Pebbleblack Pte Ltd. All rights reserved. Three Kingdoms Force is owned by Pebbleblack Pte Ltd. Third-party material belongs to its respective owners and is used under licence, as credited above.</p>',
};
/** Names in a sentence: 'A', 'A and B', 'A, B and C'. */
export const listed = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
