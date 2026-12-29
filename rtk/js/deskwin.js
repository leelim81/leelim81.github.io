// The window of the PC app (desktop/main.cjs tells of it through window.desktop; on the web nothing here does anything).
//
// 暫停 A web page in a tab nobody looks at stands still by itself: the browser stops drawing it and says `document.hidden`,
// and the game saves, falls silent, and pauses a battle between two players. The window of an app is still drawn when another
// program is in front of it, so an Alt+Tab left the battle running with nobody at the keys. While another program is in
// front the game takes itself for hidden, in one place for everything that asks, and its clock stops. An online game goes
// on: the others are waiting for it.
import { Engine } from './engine.js';

const subs = new Set();
/** Hear of every change of the window: fn({ focused, fullscreen }). Returns how to stop hearing. */
export const onDesk = (fn) => { subs.add(fn); return () => subs.delete(fn); };

/** Watch the window. `online()`: is this a game other people are in? `shown()`: is
 *  there a game on the screen that does not say already that it is paused? */
export function watchWindow({ online, shown }) {
  const pc = globalThis.desktop;
  if (!pc?.onWindow) return;
  const hidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden')?.get;
  let away = false, veil = null;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => away || !!hidden?.call(document) });
  const set = (on) => {
    if (on === away) return;
    away = on;
    Engine.still = on && !online();
    document.dispatchEvent(new Event('visibilitychange'));
    if (Engine.still && shown()) {
      veil?.remove();
      veil = document.createElement('div');
      veil.className = 'away';
      veil.innerHTML = '<div class="panel modal"><h2><span class="zh">暫停</span>Paused</h2><p>The game waits while another program is in front.</p></div>';
      document.body.appendChild(veil);
    } else if (veil) { // (the click that brings the window back is not also an order)
      const v = veil; veil = null;
      v.classList.add('off'); setTimeout(() => v.remove(), 260);
    }
  };
  pc.onWindow((w) => { set(!w.focused); for (const fn of subs) fn(w); });
  // (whatever the system says of the focus: somebody who presses a key or a button here is here)
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => set(false), true);
}
