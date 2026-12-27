// Contextual tutorial bubbles driven by scenario data (scenario.tutorial) and app signals.
// Step: { id, text, target?: CSS selector | 'city:<id>', until: signal name | 'never', on?: signal that
// opens the step, scene?: 'battle', delay?: s, timeout?: s }. Progress lives in game.s.flags.
import { game } from './game.js';
import { C } from './content.js';
import { el, safeInsets } from './util.js';
import { uiScale } from './uiscale.js';

// Lessons for moments any chapter can bring, each taught once per player (kept in localStorage, not the save) and
// only when the moment comes: `nth` waits for that many signals, so a lesson does not crowd a first battle.
export const MOMENT_STEPS = [
  // (shown as a line of the battle panel itself, not a bubble: on a phone a bubble there covers Fight)
  { id: 'm_formation', on: 'prebattle', nth: 2, inline: true,
    text: 'Pick the formation that beats the one your adviser expects. Green chips mean you have the edge.' },
  // (a line under the adviser's words, in the planner of an errand or in the battle panel: js/adviser.js)
  { id: 'm_adviser', on: 'adviser', inline: true,
    text: 'Your officer with the highest INT advises you. The higher the INT, the more often the advice is right.' },
  // (lines of the card that tells what a fight left behind: js/aftermath.js)
  { id: 'm_guard', on: 'townLost', inline: true, text: 'A town with an officer inside has to be fought for. One without is anybody\'s.' },
  { id: 'm_captives', on: 'captives', inline: true, text: 'You decide what becomes of a captive: open Domestic Affairs, then Court.' },
  { id: 'm_corps', on: 'battleCorps', target: '.bh-corps', until: 'order', scene: 'battle', timeout: 9,
    text: 'Tap an army\'s badge to give it its own order. <b>全 All</b> orders them together.' },
  { id: 'm_withdraw', on: 'losing', target: '.bhud .ub.wd', until: 'never', scene: 'battle', timeout: 8,
    text: 'This fight is going badly. <b>撤退 Withdraw</b> pulls your army out before it is wiped out.' },
  { id: 'm_spirit', on: 'spiritReady', target: '.dl-btns .sig', until: 'duelSignature', scene: 'battle', timeout: 9,
    text: 'Spirit 氣 is full. Your officer\'s <b>signature move</b> beats ✌️ Strike and ✋ Break.' },
  // the envoys (js/envoys.js), in the first chapter that has them: where the page is, then what the three chances mean
  // (`modal`: the step belongs to a panel. If the panel is closed first, the lesson goes with it and comes back next time.
  // `below`: under its target and to the left, clear of the buttons above and to the right)
  // orders are for the week they come in: said the first time some go to waste
  { id: 'm_lapsed', on: 'lapsed', target: '.mhud [data-a="affairs"]', until: 'affairs',
    text: 'Last week\'s unused orders are gone. Use this week\'s before the week ends.' },
  // the lord's name (js/repute.js), once a player has given orders a few times and has the cards by heart
  { id: 'm_name', on: 'affairs', nth: 3, target: '.council .nm-b', until: 'name', modal: true, below: true, timeout: 10,
    text: '<b>仁 Virtue</b> and <b>威 Dread</b> change what your orders do: look for their marks on the cards. Tap here to see it all.' },
  { id: 'm_spy', on: 'spyOpen', target: '.mhud [data-a="affairs"]', until: 'affairs',
    text: 'New in <b>Affairs</b>: the <b>Envoys</b> page. A clever officer can win over an enemy one.' },
  { id: 'm_ally', on: 'allyOpen', target: '.mhud [data-a="affairs"]', until: 'affairs',
    text: 'You can ask for an <b>alliance</b> now. Open <b>Affairs</b>, then <b>Envoys</b>.' },
  { id: 'm_envoys', on: 'envoysTab', target: '.council [data-tab="envoys"]', until: 'envoysPage', modal: true,
    text: 'Officers are sent to other houses from here.' },
  { id: 'm_spy_odds', on: 'spyPlan', target: '.ev-key', until: 'envoySent', modal: true, below: true,
    text: '<b>Green</b>: they join you. <b>Red</b>: your envoy is jailed. A gift or a cleverer envoy moves both.' },
];
const TAUGHT = 'rtk.taught';
const taught = () => { try { return JSON.parse(localStorage.getItem(TAUGHT) || '{}'); } catch (e) { return {}; } };
const markTaught = (id) => { try { const t = taught(); t[id] = 1; localStorage.setItem(TAUGHT, JSON.stringify(t)); } catch (e) { /* storage blocked */ } };

export class Tutorial {
  constructor(app) {
    this.app = app;
    this.cur = null;
    this.bubble = null;
    this.timer = null;
    this.count = {}; // how often each signal has come this session (for a step's `nth`)
  }
  get steps() { return [...(C.scenario?.tutorial || []), ...MOMENT_STEPS]; }
  enabled() { return !!(game.s && game.s.tutorial && this.app.tutorialOn); }
  done(id) { return id.startsWith('m_') ? !!taught()[id] : !!game.s?.flags['tut_' + id]; }

  // Begin (or show) a step by id; `extra` may define an ad-hoc step (text/target) from an event.
  start(id, extra = {}) {
    if (!this.enabled() || this.done(id)) return;
    const st = { ...(this.steps.find((s) => s.id === id) || { id, until: 'never', timeout: 9 }), ...pickDefined(extra, ['text', 'target', 'until', 'timeout']) };
    if (!st.text) return;
    clearTimeout(this.timer);
    this.cur = st;
    this.timer = setTimeout(() => this.render(), (st.delay || 0.2) * 1000);
  }

  // A guided lesson for a control being handed over (Manual, at the first battle of chapter 2). It plays whatever the
  // Tutorial setting says, step after step, each waiting for its signal (`until`); `back` names a signal that
  // returns to the step before, `show` runs as a step opens, `drag` gives a screen stroke [x0, y0, x1, y1] that a
  // ghost finger draws. done(skipped) when it ends or is skipped.
  guide(steps, done) {
    this.hide();
    this.g = { steps, i: -1, done };
    this.nextGuide();
  }
  nextGuide(step = 1) {
    const G = this.g;
    if (!G) return;
    G.i = Math.max(0, G.i + step);
    const st = G.steps[G.i];
    if (!st) { this.hide(); G.done?.(false); return; }
    clearTimeout(this.timer);
    clearTimeout(this.tmo);
    this.cur = { ...st, guide: true };
    st.show?.();
    this.timer = setTimeout(() => this.render(), (st.delay || 0.2) * 1000);
  }

  // Signals: 'pan', 'sheet:<city>', 'marchmode', 'marched', 'order', 'musou', 'musouReady', 'duelStart', 'afterBattle', 'affairs', 'week',
  // and in battle 'manualOn', 'manualOff', 'pathDrawn'.
  signal(name) {
    if (this.g) {
      if (this.cur?.until === name) this.nextGuide();
      else if (this.cur?.back === name) this.nextGuide(-1);
      return;
    }
    if (!this.enabled()) return;
    const n = this.count[name] = (this.count[name] || 0) + 1;
    if (this.cur && this.cur.until === name) this.complete();
    // steps opened by a signal; one bubble at a time, so a moment lesson never covers one still being read
    for (const s of this.steps) {
      if (s.on !== name || s.inline || this.done(s.id) || n < (s.nth || 1) || this.cur?.id === s.id) continue;
      if (this.cur && s.id.startsWith('m_')) break;
      this.start(s.id);
      break;
    }
  }

  // A lesson a screen shows in its own layout: its text when it is due (the Tutorial is on, it was never taught, and
  // its signal has come `nth` times, counting this one), else null. learnt() records it once the screen has shown it.
  moment(id) {
    const s = MOMENT_STEPS.find((x) => x.id === id);
    if (!s || !this.enabled() || this.done(id)) return null;
    const n = this.count[s.on] = (this.count[s.on] || 0) + 1;
    return n >= (s.nth || 1) ? s.text : null;
  }
  learnt(id) { markTaught(id); }

  complete() {
    const st = this.cur;
    if (!st) return;
    if (st.guide) { this.nextGuide(); return; }
    if (st.id.startsWith('m_')) markTaught(st.id);
    else game.s.flags['tut_' + st.id] = true;
    this.hide();
    const i = this.steps.findIndex((s) => s.id === st.id);
    const next = this.steps[i + 1];
    if (next && !next.on && !this.done(next.id) && (next.scene || 'map') === (this.app.mode === 'battle' ? 'battle' : 'map')) this.start(next.id);
  }

  skipAll() {
    if (this.g) { const G = this.g; this.hide(); G.done?.(true); return; } // skips the lesson, not the whole tutorial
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
    this.hand?.remove();
    this.hand = null;
    this.cur = null;
    this.g = null;
  }

  render() {
    const st = this.cur;
    if (!st) return;
    clearTimeout(this.tmo); cancelAnimationFrame(this.raf); // (a second render: the language changed while it was up)
    this.bubble?.remove();
    // a lesson step that waits for the player to do something has no Got it: doing it is how it goes on
    const ok = st.guide && st.until !== 'never' ? '' : '<button class="tut-ok">Got it</button>';
    const b = el('div', 'tut' + (st.guide ? ' guide' : ''), `<div class="tut-arrow"></div><div class="tut-text">${st.text}</div><div class="tut-row">${ok}<button class="tut-skip">${st.guide ? 'Skip lesson' : 'Skip tutorial'}</button></div>`);
    document.getElementById('ui').appendChild(b);
    this.hand?.remove();
    this.hand = st.drag ? el('div', 'tut-hand', '<i></i>') : null;
    if (this.hand) document.getElementById('ui').appendChild(this.hand);
    this.bubble = b;
    b.querySelector('.tut-ok')?.addEventListener('click', () => this.complete());
    b.querySelector('.tut-skip').addEventListener('click', () => this.skipAll());
    if (st.timeout) this.tmo = setTimeout(() => { if (this.cur === st) this.complete(); }, st.timeout * 1000);
    const born = performance.now();
    let shown = false, seat = false;
    const place = () => {
      if (!this.bubble || this.cur !== st) return;
      // a bubble about the map steps aside while a sheet or a scene covers it, and comes back when that closes
      const onMap = !st.guide && this.app.mode === 'map';
      let covered = onMap && this.app.modalDepth > 0 && !this.inModal(st.target);
      // and it waits its turn behind the notes already on screen (they stay about three seconds)
      if (onMap && !covered && !shown) { if (this.app.toasts.children.length && performance.now() - born < 9000) covered = true; else shown = seat = true; }
      // (a duel takes the armies' buttons off the screen: a lesson about one of them waits until it is over)
      if (this.app.battle?.mode === 'duel' && /^\.bh/.test(st.target || '')) covered = true;
      // (an order card open over the field hides some buttons: a lesson about one of those pointed at an empty place)
      if (st.target && !st.target.startsWith('city:') && document.querySelector('.bhud.planning') && document.querySelector(st.target)?.closest('.bh-map, .bh-util, .bh-manual, .bh-musou')) covered = true;
      b.style.visibility = covered ? 'hidden' : '';
      const r = this.targetRect(st.target);
      if (st.modal && !r) { // (its panel is not open yet, or has been closed again)
        if (shown || performance.now() - born > 1500) { this.hide(); return; }
        covered = true;
        b.style.visibility = 'hidden';
      } else if (st.modal) shown = true;
      if (covered) { this.raf = requestAnimationFrame(place); return; }
      const W = window.innerWidth, H = window.innerHeight;
      // keep clear of the notch and the home bar, not only the window's edge
      const S = safeInsets(), L = 12 + S.l, R = W - 12 - S.r, T = 12 + S.t, B = H - 12 - S.b;
      const k = uiScale(), bw = Math.min(320 * k, R - L), bh = b.offsetHeight || 110 * k;
      let x = L + (R - L) / 2 - bw / 2, y = Math.max(T, H * 0.18), dir = 'none';
      const goal = !r && onMap ? document.querySelector('.mhud .mh-obj')?.getBoundingClientRect() : null;
      if (goal?.height && goal.right > x) y = Math.max(y, goal.bottom + 8); // (and clear of the objective)
      if (st.at === 'low') y = B - bh - 8; // clear of the top bar and the banner under it
      if (this.hand) {
        const d = st.drag?.();
        this.hand.style.display = d ? '' : 'none';
        if (d) {
          this.hand.style.transform = `translate(${d[0]}px, ${d[1]}px)`;
          this.hand.style.setProperty('--dx', `${d[2] - d[0]}px`);
          this.hand.style.setProperty('--dy', `${d[3] - d[1]}px`);
        }
      }
      if (r) {
        const cx = r.left + r.width / 2;
        x = Math.min(R - bw, Math.max(L, st.below ? r.left : cx - bw / 2));
        if (!st.below && r.top - T > bh + 28) { y = r.top - bh - 16; dir = 'down'; } else { y = r.bottom + 16; dir = 'up'; }
        y = Math.min(B - bh, Math.max(T, y));
        b.style.setProperty('--ax', `${Math.min(bw - 20, Math.max(20, cx - x))}px`);
        this.ring(r);
      } else this.ring(null);
      b.className = 'tut ' + (st.guide ? 'guide ' : '') + dir;
      b.style.width = bw + 'px';
      b.style.transform = `translate(${x}px, ${y}px)`;
      if (seat) { seat = false; this.app.seatToasts(); } // (a note that came with it goes below it)
      this.raf = requestAnimationFrame(place);
    };
    place();
  }

  inModal(target) {
    if (!target || target.startsWith('city:')) return false;
    try { return !!document.querySelector(target)?.closest('.modal-wrap'); } catch (e) { return false; }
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
