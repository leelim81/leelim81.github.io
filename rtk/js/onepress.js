// One tap, one press. A double tap on "Enter the realm" went on into Versus on a phone, and three quick clicks started a
// chapter: the first press changed the screen, and the next ones landed on whatever stood under the finger by then.
// Now a press that follows another within a third of a second, at the same spot, does nothing if the screen has changed
// there in between. The same button pressed quickly (a stepper, Continue on one card after another, even when the page
// was written again) works as ever, and so do two players' fingers at two places, the keys, and the tools' own clicks.
// (every thing that takes a press; the last four are panels and labels that are no buttons to the browser)
// A line of the story keeps to the same third of a second (js/dialogue.js, narrate() in js/app.js): it cannot be tapped
// away before it has been seen.
export const WITHIN = 350;
const PRESS = 'button, a[href], [role=button], [role=tab], [data-a], label, .vmo-card, .clabel, .alabel, .mh-obj', NEAR = 24;
// Back, and the red button that ends a card (Continue), look the same on the next screen. A double tap on one is still one
// press: the next card would be gone unseen. Two presses that are two presses are further apart than this.
const TURNS = '.primary, .back', BRISK = 220;

/** What a button is and says, whatever its number or state is today. (Back is Back on every screen, whatever its words.) */
const kind = (n) => (!n ? '' : n.classList.contains('back') ? 'back' : `${n.tagName} ${[...n.classList].filter((c) => !/^(on|off|next|start|is-|sel)/.test(c)).sort().join('.')} ${Object.entries(n.dataset || {}).map((d) => d.join('=')).sort().join(' ')} ${n.textContent.replace(/[\d\s]+/g, '').slice(0, 60)}`);

/** Is this press the tail of the last one? `was` and `now`: { t, x, y, el, b, kind }; `there(x, y)`: what stands at a spot now. */
export function tail(was, now, there) {
  if (!was || !now.b || now.t - was.t > WITHIN || Math.hypot(now.x - was.x, now.y - was.y) > NEAR) return false;
  if (now.b === was.b || (was.b && now.kind === was.kind && !(now.turns && now.t - was.t <= BRISK))) return false;
  const at = there(was.x, was.y);
  return !(at && (at === was.el || (was.b && was.b.contains(at)))); // (still the same thing there: a neighbour was pressed, nothing changed)
}

export function onePress(doc = document) {
  let was = null;
  doc.addEventListener('click', (e) => {
    if (!e.isTrusted || !e.detail) return; // (a key, or the game's own click)
    const b = e.target.closest?.(PRESS) || null, now = { t: e.timeStamp, x: e.clientX, y: e.clientY, el: e.target, b, kind: kind(b), turns: !!b?.matches(TURNS) };
    if (!tail(was, now, (x, y) => doc.elementFromPoint(x, y))) { was = now; return; }
    e.preventDefault(); e.stopImmediatePropagation();
    was = { ...was, t: now.t }; // (a third tap is the tail of the same press)
  }, true);
}
