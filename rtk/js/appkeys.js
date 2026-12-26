// Shortcut keys outside the battle: the campaign map, the story, and the menus (docs/GDD.md 15.2).
//
// js/keys.js listens and says when keys are in play; the battle has its own (BattleScene.onKey), and a screen can
// claim keys of its own (screenKeys: the Versus screens do). Whatever those leave comes here. This module looks at
// what is on top of the screen and presses the button a mouse would press: every key is a click on something the
// player can see, so a key can do nothing a tap cannot.
//
//   the map        Space pause or go on · 1 and 2 the speed · A Affairs · O Officers · H the capital · N your name · J the objectives · M March
//                  (with a city's sheet open) · E End turn (Warlords) · Esc closes a sheet, calls off a march,
//                  or opens the Council ·
//                  the arrows move the map, + and - bring it nearer or further
//   the story      Space or Enter the next line · Esc skips a scene · 1 to 4 pick an answer (again, or Enter, to seal)
//   a panel        Enter its main button · Esc Back, Cancel, or Close when the panel has one
//   the title      Enter the main entry · the arrows move through the menu
import { tr } from './lang.js';
import { Engine } from './engine.js';
import { keyHeld, keysOn } from './keys.js';

// (a key presses only what a click could reach: a button put out of sight keeps its box, so its style is asked too)
const seen = (b) => !!b && !b.disabled && b.isConnected && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden';
const press = (b) => { if (!seen(b)) return false; b.click(); return true; };
const ENTER = (c) => c === 'Enter' || c === 'NumpadEnter';
const digitOf = (c) => +(/^(?:Digit|Numpad)([1-9])$/.exec(c)?.[1] || 0);
// a button that only leaves: what Esc may press (never Retreat, Quit, or an answer)
const LEAVES = /^(back|cancel|close|done|resume)$/i;
const leaves = (t) => LEAVES.test(t) || ['Back', 'Cancel', 'Close', 'Done', 'Resume'].some((w) => tr(w) === t); // (in the player's language)

// What takes the screen now: the last thing laid over the game that has not begun to leave.
const KINDS = [['modal-wrap', 'modal'], ['dlg', 'talk'], ['narr', 'narr'], ['choice', 'choice'], ['chcard', 'card'], ['cer', 'card'], ['title', 'title'],
  ['chronicle', 'screen'], ['chintro', 'screen'], ['hall', 'screen'], ['annals', 'screen'], ['ending', 'screen'],
  ['record', 'screen'], ['prep', 'screen'], ['merits', 'screen']];
export function topOf(app) {
  const list = app.layer ? [...app.layer.children] : [];
  for (let i = list.length - 1; i >= 0; i--) {
    const n = list[i];
    if (n.classList.contains('leaving')) continue;
    for (const [cls, kind] of KINDS) if (n.classList.contains(cls)) return { kind, node: n };
  }
  return app.mode === 'map' && app.hud && !app.modalDepth && !Engine.covered ? { kind: 'map', node: app.hud } : null;
}

// Enter on a panel: its main button, or its only one.
function enterTarget(root) {
  const main = [...root.querySelectorAll('.btn.primary, .start, .volume.next')].filter(seen);
  if (main.length) return main[main.length - 1];
  const all = [...root.querySelectorAll('.btn')].filter(seen);
  return all.length === 1 ? all[0] : null;
}
// (the button a keyboard user tabbed to is theirs to press: the browser does that)
function enter(root) {
  const f = document.activeElement;
  if (f && root.contains(f) && /^(BUTTON|A)$/.test(f.tagName) && f.matches(':focus-visible')) return false;
  return press(enterTarget(root));
}
// Esc on a panel: its Back, Cancel, or Close; or what a tap beside the panel does.
const said = (b) => [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
function leaveTarget(root) {
  const named = [...root.querySelectorAll('[data-esc], button.back, button.done')].filter(seen)[0];
  return named || [...root.querySelectorAll('.btn, button.x')].filter(seen).find((x) => x.classList.contains('x') || leaves(said(x))) || null;
}
function leave(root, wrap) {
  if (press(leaveTarget(root))) return true;
  if (wrap?.dataset.dismiss) { wrap.click(); return true; }
  return false;
}
// The arrows walk a row of buttons (the title menu, the chapters).
function walk(root, sel, dir) {
  const list = [...root.querySelectorAll(sel)].filter(seen);
  if (!list.length) return false;
  const i = list.indexOf(document.activeElement);
  const n = list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length];
  n.focus({ preventScroll: false });
  n.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  return true;
}
const DIR = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function mapKey(app, code) {
  const h = app.hud;
  switch (code) {
    case 'Space': return press(h.querySelector(app.paused ? `[data-s="${app.speed === 2 ? 2 : 1}"]` : '[data-s="0"]'));
    case 'Digit1': case 'Numpad1': return press(h.querySelector('[data-s="1"]'));
    case 'Digit2': case 'Numpad2': return press(h.querySelector('[data-s="2"]'));
    case 'KeyA': return press(h.querySelector('[data-a=affairs]'));
    case 'KeyO': return press(h.querySelector('[data-a=roster]'));
    case 'KeyH': return press(h.querySelector('[data-a=home]'));
    case 'KeyN': return press(h.querySelector('[data-a=name]')); // (your name: Virtue and Dread)
    case 'KeyJ': return press(h.querySelector('.mh-obj:not(.lords)'));
    case 'KeyE': return press(h.querySelector('[data-a=endturn]')); // (Warlords: this lord's orders are given)
    case 'KeyM': {
      // March: with nobody picked yet, everyone in the city
      const s = app.sheet;
      if (!s?.isConnected || app.marching) return false;
      if (!seen(s.querySelector('[data-a=march]'))) press(s.querySelector('[data-a=all]'));
      return press(app.sheet?.querySelector('[data-a=march]'));
    }
    case 'Escape':
      if (app.marching) return press(app.marchBanner?.querySelector('button'));
      if (app.sheet?.isConnected) return press(app.sheet.querySelector('.x'));
      return press(h.querySelector('[data-a=menu]'));
    case 'ArrowLeft': case 'ArrowRight': case 'ArrowUp': case 'ArrowDown': case 'Equal': case 'Minus': case 'NumpadAdd': case 'NumpadSubtract':
      return true; // the map's (read while held: mapKeyCamera)
  }
  return false;
}

/** A key outside the battle. `e` is the keyboard event: a key something focused has already used is left alone. */
export function appKey(app, code, e) {
  if (e?.defaultPrevented) return false;
  const t = topOf(app);
  if (!t) return false;
  const n = t.node;
  if (!n.getClientRects().length) return false; // (the layer is put away while a battle has the screen)
  switch (t.kind) {
    case 'map': return mapKey(app, code);
    case 'talk':
      if (code === 'Escape') return press(n.querySelector('.dlg-skip'));
      if (code === 'Space' || ENTER(code) || code === 'ArrowRight') { n.click(); return true; }
      return false;
    case 'narr':
      if (code === 'Escape') return press(n.querySelector('.skip'));
      if (code === 'Space' || ENTER(code) || code === 'ArrowRight') { n.click(); return true; }
      return false;
    case 'card':
      if (code === 'Space' || ENTER(code) || (code === 'Escape' && n.classList.contains('cer'))) { n.click(); return true; }
      return false;
    case 'choice': {
      const opts = [...n.querySelectorAll('.ch-opt')].filter(seen);
      if (!opts.length || n.classList.contains('decided')) return false;
      const on = opts.findIndex((b) => b.classList.contains('on'));
      const d = digitOf(code);
      if (d && d <= opts.length) return opts[d - 1].disabled || press(opts[d - 1]); // the first press picks, the same key again seals it
      if (ENTER(code)) return on >= 0 ? press(opts[on]) : false;
      if (DIR[code]) { // (an answer that cannot be paid is stepped over)
        let i = on < 0 ? (DIR[code] > 0 ? 0 : opts.length - 1) : on + DIR[code];
        while (opts[i]?.disabled) i += DIR[code];
        return opts[i] ? press(opts[i]) : true;
      }
      return false;
    }
    case 'modal': {
      const m = n.querySelector('.modal') || n;
      if (ENTER(code)) return enter(m);
      if (code === 'Escape') return leave(m, n);
      return false;
    }
    case 'title':
      if (ENTER(code)) return enter(n);
      if (DIR[code]) return walk(n, '.front-menu button', DIR[code]);
      return false;
    case 'screen':
      if (ENTER(code)) return enter(n);
      if (code === 'Escape') return leave(n, null);
      if (DIR[code] && n.classList.contains('chronicle')) return walk(n, '.volume.open', DIR[code]);
      return false;
  }
  return false;
}

/** The map from the keyboard, every frame: the arrows move it, + and - bring it nearer or further. */
export function mapKeyCamera(app, dt) {
  if (!keysOn() || app.mode !== 'map' || topOf(app)?.kind !== 'map') return;
  const on = (...codes) => (codes.some(keyHeld) ? 1 : 0);
  const kx = on('ArrowRight') - on('ArrowLeft'), kz = on('ArrowDown') - on('ArrowUp'), kn = on('Equal', 'NumpadAdd') - on('Minus', 'NumpadSubtract');
  if (kx || kz || kn) app.map.keyMove?.(kx, kz, kn, Math.min(dt, 0.1));
}

/**
 * What Enter and Esc press on the panel showing is marked (data-kc), and the stylesheet prints the key on it where
 * keys are in play (html.keys). The marks follow the panels as they open, change, and close.
 */
export function hintKeys(app) {
  if (!app.layer) return;
  for (const b of app.layer.querySelectorAll('[data-kc-auto]')) { b.removeAttribute('data-kc'); b.removeAttribute('data-kc-auto'); }
  if (!keysOn()) return;
  const t = topOf(app);
  if (!t || (t.kind !== 'modal' && t.kind !== 'screen')) return;
  const root = t.kind === 'modal' ? t.node.querySelector('.modal') || t.node : t.node;
  const mark = (b, k) => { if (b?.classList.contains('btn') && !b.dataset.kc) { b.dataset.kc = k; b.dataset.kcAuto = '1'; } };
  mark(leaveTarget(root), 'Esc'); // (a panel's only button, Close or Back, takes both keys and says Esc)
  mark(enterTarget(root), 'Enter');
}
export function watchHints(app) {
  if (typeof MutationObserver !== 'function' || typeof requestAnimationFrame !== 'function' || !app.layer) return;
  let due = false;
  const run = () => { due = false; hintKeys(app); };
  new MutationObserver(() => { if (!due) { due = true; requestAnimationFrame(run); } }).observe(app.layer, { childList: true, subtree: true });
}

