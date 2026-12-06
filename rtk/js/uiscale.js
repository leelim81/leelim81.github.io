// UI scale for large screens. The stylesheet writes every length as `calc(Npx * var(--k))`, so one number
// grows all text, buttons and panels together. On phones k is 1; on a foldable, tablet or desktop it grows
// with the smaller of width / 760 and height / 700, so the screen shows about as much UI, in proportion, as
// a 760 by 700 window would. Capped at 2.2.
//
// MIN_TEXT is the smallest text the game uses, in CSS px at k = 1; tools/ui-check.mjs checks every text
// style against MIN_TEXT * k at each screen size it tries.

export const MIN_TEXT = 11;
export const K_MAX = 2.2;

/** The UI scale for a screen of W by H CSS px. */
export function uiScaleFor(W, H) {
  if (!(W > 0 && H > 0)) return 1;
  const k = Math.min(W / 760, H / 700);
  return Math.round(Math.min(K_MAX, Math.max(1, k)) * 100) / 100;
}

/** The scale in use now. */
export function uiScale() {
  return typeof window === 'undefined' ? 1 : uiScaleFor(window.innerWidth, window.innerHeight);
}

/** Sets --k on the page for the current window and keeps it in step with resizes and turns of the phone. */
export function installUiScale() {
  if (typeof document === 'undefined') return;
  const set = () => document.documentElement?.style?.setProperty?.('--k', String(uiScale()));
  set();
  window.addEventListener?.('resize', set);
  window.addEventListener?.('orientationchange', set);
}
