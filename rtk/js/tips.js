// Press-and-hold explanations for phones. A `title` tooltip only appears under a mouse, so on a phone the
// controls that explain themselves that way (the map's icons, the city's role, a battle line's chip, the
// wall and drill tags) never did. Holding a finger on any element with `title` or `data-tip` for a moment
// shows the same words in a bubble above it, and the press does not count as a tap.
import { el, esc, leave, safeInsets, clamp } from './util.js';

const HOLD_MS = 420;
const SHOW_MS = 2600;

export function installTips(root) {
  if (!root || root._tips) return;
  root._tips = true;
  let timer = 0, hideT = 0, tip = null, sx = 0, sy = 0, swallow = false;
  const hide = () => {
    clearTimeout(timer); timer = 0;
    clearTimeout(hideT); hideT = 0;
    if (tip) { leave(tip, 180); tip = null; }
  };
  const show = (t) => {
    const text = t.dataset.tip || t.getAttribute('title');
    if (!text || !t.isConnected) return;
    tip = el('div', 'tip', esc(text));
    root.appendChild(tip);
    const r = t.getBoundingClientRect(), S = safeInsets();
    const W = window.innerWidth, H = window.innerHeight;
    const bw = tip.offsetWidth, bh = tip.offsetHeight;
    const x = clamp(r.left + r.width / 2 - bw / 2, 10 + S.l, W - 10 - S.r - bw);
    const above = r.top - bh - 12 >= 10 + S.t;
    const y = above ? r.top - bh - 12 : Math.min(H - 10 - S.b - bh, r.bottom + 12);
    tip.classList.add(above ? 'up' : 'down');
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
    tip.style.setProperty('--ax', `${clamp(r.left + r.width / 2 - x, 14, bw - 14)}px`);
    // (the Vibration setting, kept in rtk.haptic by js/engine.js)
    if (navigator.vibrate) try { if (localStorage.getItem('rtk.haptic') !== '0') navigator.vibrate(8); } catch (e) { /* not allowed */ }
  };
  root.addEventListener('pointerdown', (e) => {
    hide();
    swallow = false;
    if (e.pointerType === 'mouse') return;
    const t = e.target.closest?.('[title], [data-tip]');
    if (!t || !root.contains(t)) return;
    sx = e.clientX; sy = e.clientY;
    timer = setTimeout(() => { timer = 0; swallow = true; show(t); }, HOLD_MS);
  }, true);
  root.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(timer); timer = 0; }
  }, true);
  const up = () => {
    if (timer) { clearTimeout(timer); timer = 0; }
    if (tip && !hideT) hideT = setTimeout(hide, SHOW_MS);
  };
  root.addEventListener('pointerup', up, true);
  root.addEventListener('pointercancel', up, true);
  // the tap that ends a hold opened the explanation; it does not also press the control
  root.addEventListener('click', (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  // Android opens a context menu on a long press
  root.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[title], [data-tip]')) e.preventDefault(); }, true);
}
