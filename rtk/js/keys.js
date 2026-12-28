// Shortcut keys.
//
// A phone or a tablet is a touch screen and nothing else: no key is shown on any button. A PC (a mouse that can
// hover) shows the key on each battle button and takes it, alongside the mouse. A tablet with a keyboard attached
// becomes "a PC" the first time one of its keys is pressed.
//
// The battle decides what each key does (BattleScene.onKey); this module only listens, keeps out of the way of text
// fields and open dialogs, and says whether keys are in play (the `keys` class on <html>, which the stylesheet uses
// to show the <kbd> hints).

let pressed = false; // a key has been used since the page opened
const held = new Set(); // keys down right now (the camera reads the arrows every frame)
const mq = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine)') : null;

/** A mouse is the main pointer: a desktop or a laptop. */
export const isPC = () => !!mq?.matches;
/** Keys are in play: show the hints, and let a click do what a key would. */
export const keysOn = () => pressed || isPC();
/** Is this key (a KeyboardEvent.code) held down? */
export const keyHeld = (code) => held.has(code);

function mark() {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('keys', keysOn());
}

// what a key is called on a button
const NAMES = { Space: 'Space', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Equal: '+', Minus: '-', Slash: '/', NumpadAdd: '+' };
export function keyName(code) {
  if (NAMES[code]) return NAMES[code];
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Key')) return code.slice(3);
  return code;
}

// A screen outside the battle (a menu, a card) can claim keys for as long as its root element is on the page.
let screen = null; // { root, map: { code: fn } }
/** The keys of the screen now showing: `map` gives a function for each key code. `screenKeys(null)` lets go. */
export function screenKeys(root, map) { screen = root ? { root, map: map || {} } : null; }
/** A key outside the battle: true when the screen showing has a use for it. */
export function screenKey(code) {
  if (!screen) return false;
  if (!screen.root.isConnected) { screen = null; return false; }
  const fn = screen.map[code];
  if (!fn) return false;
  fn();
  return true;
}

/**
 * Listen for keys. `handler(code, event)` is called on each fresh press (not on auto-repeat) and returns true when
 * the key was used, which stops the browser doing its own thing with it (scrolling on Space, pressing the focused
 * button on Enter).
 */
export function installKeys(handler) {
  mark();
  mq?.addEventListener?.('change', mark);
  // Words are being typed, or a list is being walked. (A slider or a tick box is neither: the keys went dead after one.)
  const TYPED = /^(?:|text|search|url|tel|email|password|number|date|time)$/;
  const typing = (t, code) => !!t && (t.isContentEditable || t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && TYPED.test(t.type || '')) || (t.tagName === 'SELECT' && code !== 'Escape'));
  let used = new Set(); // keys the handler took on the way down: their key-up is swallowed too
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target, e.code)) return;
    if (document.querySelector('.lang-wait')) { e.preventDefault(); return; } // (another language is on its way: js/lang.js)
    if (!pressed && !/^(Shift|Control|Alt|Meta)/.test(e.code)) { pressed = true; mark(); }
    held.add(e.code);
    if (e.repeat) { if (used.has(e.code)) e.preventDefault(); return; }
    // a dialog on top (Withdraw?, settings) keeps its own keys: Escape closes it, Enter presses its button
    if (document.querySelector('dialog[open]')) return;
    if (handler(e.code, e)) {
      used.add(e.code);
      e.preventDefault();
      // a button clicked with the mouse keeps the focus, and Space or Enter would press it again
      // (not one the keyboard itself has walked to: the arrows on a menu, js/appkeys.js)
      const f = document.activeElement;
      if (f && f !== document.body && f.tagName === 'BUTTON' && !f.matches(':focus-visible')) f.blur();
    }
  });
  window.addEventListener('keyup', (e) => {
    held.delete(e.code);
    if (used.delete(e.code)) e.preventDefault();
  });
  window.addEventListener('blur', () => { held.clear(); used = new Set(); });
}
