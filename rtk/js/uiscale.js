// UI scale for large screens. The stylesheet writes every length as `calc(Npx * var(--k))`, so one number
// grows all text, buttons and panels together. On phones k is 1; on a foldable, tablet or desktop it grows
// with the smaller of width / 760 and height / 700, so the screen shows about as much UI, in proportion, as
// a 760 by 700 window would. Capped at 2.2 (before the text size below).
//
// MIN_TEXT is the smallest text the game uses, in CSS px at k = 1; tools/ui-check.mjs checks every text
// style against MIN_TEXT * k at each screen size it tries.

export const MIN_TEXT = 11;
export const K_MAX = 2.2;

// Text size (a comfort setting, kept in rtk.text): a multiplier on the scale. Everything grows together, so nothing
// is cut off by its neighbour. The larger sizes stop where the screen, in design pixels, would fall under the
// smallest phone the layouts are checked on (568 by 320 on its side, 320 by 568 upright): on a small phone
// "Larger" gives what fits, not the whole 25%.
export const TEXT_SIZES = { normal: 1, large: 1.12, larger: 1.25 };
const FLOOR_LONG = 568, FLOOR_SHORT = 320;
let text = 'normal';
try { const v = globalThis.localStorage?.getItem('rtk.text'); if (v in TEXT_SIZES) text = v; } catch (e) { /* private mode */ }

/** The text size chosen: 'normal', 'large' or 'larger'. */
export const textSize = () => text;
/** Chooses a text size, remembers it and applies it at once. */
export function setTextSize(name) {
  if (!(name in TEXT_SIZES)) return;
  text = name;
  try { globalThis.localStorage?.setItem('rtk.text', name); } catch (e) { /* private mode */ }
  apply();
}

/**
 * The UI scale for a screen of W by H CSS px, at a text multiplier (1 = normal). `safe` is the part of the screen
 * under a notch or a home bar ({ t, r, b, l } in CSS px): the larger sizes count only the room that is left.
 */
export function uiScaleFor(W, H, mul = 1, safe = null) {
  if (!(W > 0 && H > 0)) return 1;
  let k = Math.min(K_MAX, Math.max(1, Math.min(W / 760, H / 700)));
  if (mul > 1) {
    const w = W - (safe?.l || 0) - (safe?.r || 0), h = H - (safe?.t || 0) - (safe?.b || 0);
    const room = W >= H ? Math.min(w / FLOOR_LONG, h / FLOOR_SHORT) : Math.min(w / FLOOR_SHORT, h / FLOOR_LONG);
    k = Math.max(k, Math.min(k * mul, room));
  }
  return Math.round(k * 100) / 100;
}

// The safe-area insets of the page now (a hidden box padded by them, read back in px).
let probe = null;
function safeInsets() {
  try {
    if (!probe) {
      probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
      (document.body || document.documentElement).appendChild(probe);
    }
    const cs = getComputedStyle(probe), n = (v) => parseFloat(v) || 0;
    return { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) };
  } catch (e) { return null; }
}

/** The scale in use now. */
export function uiScale() {
  if (typeof window === 'undefined') return 1;
  const mul = TEXT_SIZES[text];
  return uiScaleFor(window.innerWidth, window.innerHeight, mul, mul > 1 ? safeInsets() : null);
}

function apply() {
  if (typeof document === 'undefined') return;
  const k = uiScale();
  document.documentElement?.style?.setProperty?.('--k', String(k));
  // --tx: how much larger the chosen text size makes things here. For what is sized by the window and not by --k:
  // the words of a story scene, the opening menu, the Chronicle.
  document.documentElement?.style?.setProperty?.('--tx', String(TEXT_SIZES[text] > 1 ? Math.round((k / uiScaleFor(window.innerWidth, window.innerHeight)) * 100) / 100 : 1));
  // screens that place things by script (the battle HUD, the tutorial bubble) lay out again on a resize
  try { window.dispatchEvent(new Event('resize')); } catch (e) { /* no window events */ }
}

/** Sets --k on the page for the current window and keeps it in step with resizes and turns of the phone. */
export function installUiScale() {
  if (typeof document === 'undefined') return;
  const set = () => document.documentElement?.style?.setProperty?.('--k', String(uiScale()));
  set();
  window.addEventListener?.('resize', set);
  window.addEventListener?.('orientationchange', set);
}
