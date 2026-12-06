// Contextual tutorial bubbles driven by scenario data (scenario.tutorial) and app signals.
// Step: { id, text, target?: CSS selector | 'city:<id>', until: signal name | 'never', on?: signal that
// opens the step, scene?: 'battle', delay?: s, timeout?: s }. Progress lives in game.s.flags.
import { game } from './game.js';
import { C } from './content.js';
import { el, safeInsets } from './util.js';
import { uiScale } from './uiscale.js';

export class Tutorial {
  constructor(app) {
    this.app = app;
    this.cur = null;
    this.bubble = null;
    this.timer = null;
  }
  get steps() { return C.scenario?.tutorial || []; }
  enabled() { return !!(game.s && game.s.tutorial && this.app.tutorialOn); }
  done(id) { return !!game.s?.flags['tut_' + id]; }

  // Begin (or show) a step by id; `extra` may define an ad-hoc step (text/target) from an event.
  start(id, extra = {}) {
    if (!this.enabled() || this.done(id)) return;
    const st = { ...(this.steps.find((s) => s.id === id) || { id, until: 'never', timeout: 9 }), ...pickDefined(extra, ['text', 'target', 'until', 'timeout']) };
    if (!st.text) return;
    clearTimeout(this.timer);
    this.cur = st;
    this.timer = setTimeout(() => this.render(), (st.delay || 0.2) * 1000);
  }

  // Signals: 'pan', 'sheet:<city>', 'marchmode', 'marched', 'order', 'musou', 'musouReady', 'duelStart', 'afterBattle', 'affairs', 'week'.
  signal(name) {
    if (!this.enabled()) return;
    if (this.cur && this.cur.until === name) this.complete();
    // steps opened by a signal
    for (const s of this.steps) if (s.on === name && !this.done(s.id) && (!this.cur || this.cur.id !== s.id)) { this.start(s.id); break; }
  }

  complete() {
    const st = this.cur;
    if (!st) return;
    game.s.flags['tut_' + st.id] = true;
    this.hide();
    const i = this.steps.findIndex((s) => s.id === st.id);
    const next = this.steps[i + 1];
    if (next && !next.on && !this.done(next.id) && (next.scene || 'map') === (this.app.mode === 'battle' ? 'battle' : 'map')) this.start(next.id);
  }

  skipAll() {
    for (const s of this.steps) game.s.flags['tut_' + s.id] = true;
    this.app.tutorialOn = false;
    if (game.s) game.s.tutorial = false;
    this.hide();
  }

  hide() {
    clearTimeout(this.timer);
    clearTimeout(this.tmo);
    cancelAnimationFrame(this.raf);
    this.bubble?.remove();
    this.bubble = null;
    this.cur = null;
  }

  render() {
    const st = this.cur;
    if (!st) return;
    this.bubble?.remove();
    const b = el('div', 'tut', `<div class="tut-arrow"></div><div class="tut-text">${st.text}</div><div class="tut-row"><button class="tut-ok">Got it</button><button class="tut-skip">Skip tutorial</button></div>`);
    document.getElementById('ui').appendChild(b);
    this.bubble = b;
    b.querySelector('.tut-ok').addEventListener('click', () => this.complete());
    b.querySelector('.tut-skip').addEventListener('click', () => this.skipAll());
    if (st.timeout) this.tmo = setTimeout(() => { if (this.cur === st) this.complete(); }, st.timeout * 1000);
    const place = () => {
      if (!this.bubble || this.cur !== st) return;
      const r = this.targetRect(st.target);
      const W = window.innerWidth, H = window.innerHeight;
      // keep clear of the notch and the home bar, not only the window's edge
      const S = safeInsets(), L = 12 + S.l, R = W - 12 - S.r, T = 12 + S.t, B = H - 12 - S.b;
      const k = uiScale(), bw = Math.min(320 * k, R - L), bh = b.offsetHeight || 110 * k;
      let x = L + (R - L) / 2 - bw / 2, y = Math.max(T, H * 0.18), dir = 'none';
      if (r) {
        const cx = r.left + r.width / 2;
        x = Math.min(R - bw, Math.max(L, cx - bw / 2));
        if (r.top - T > bh + 28) { y = r.top - bh - 16; dir = 'down'; } else { y = r.bottom + 16; dir = 'up'; }
        y = Math.min(B - bh, Math.max(T, y));
        b.style.setProperty('--ax', `${Math.min(bw - 20, Math.max(20, cx - x))}px`);
        this.ring(r);
      } else this.ring(null);
      b.className = 'tut ' + dir;
      b.style.width = bw + 'px';
      b.style.transform = `translate(${x}px, ${y}px)`;
      this.raf = requestAnimationFrame(place);
    };
    place();
  }

  ring(r) {
    let g = this.bubble?.querySelector('.tut-ring');
    if (!r) { g?.remove(); return; }
    if (!g) { g = el('div', 'tut-ring'); this.bubble.appendChild(g); }
    const bx = this.bubble.getBoundingClientRect();
    g.style.left = r.left - bx.left - 6 + 'px';
    g.style.top = r.top - bx.top - 6 + 'px';
    g.style.width = r.width + 12 + 'px';
    g.style.height = r.height + 12 + 'px';
  }

  targetRect(t) {
    if (!t) return null;
    let e = null;
    if (t.startsWith('city:')) e = this.app.map.cities[t.slice(5)]?.label;
    else e = document.querySelector(t);
    if (!e || e.style.display === 'none' || !e.isConnected) return null;
    const r = e.getBoundingClientRect();
    return r.width ? r : null;
  }
}

function pickDefined(o, keys) {
  const r = {};
  for (const k of keys) if (o[k] !== undefined) r[k] = o[k];
  return r;
}
