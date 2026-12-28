// 將令, an officer's own orders. The armies have theirs (Advance, Charge ...); this is what the officer who leads them
// does with their own two hands. Tapping their portrait, or the officer on the field, opens five choices, and until one
// is made they fight on their own judgement.
//
// The scene (js/battle.js) holds the order (`army.cmd`, none: own judgement) and acts it (officerByOrder, backPost).
// This file is the words, the panel, and the seal on the portrait:
//   one player   a card under the portrait, with what each order does; the clock stops while it is open, as it does
//                for an order to the troops
//   two players  a row of five buttons under each portrait, and nothing stops
// Keys (js/battlekeys.js): 1 to 5 give the order at once, and G opens the card that says what each one does; the second
// player of two has 6 to 0, and H.
import { Audio } from './audio.js';
import { esc } from './util.js';
import { keyName } from './keys.js';
import { PLAYER_KEYS, keyIndex } from './battlekeys.js';

const foeOf = (a) => esc(a.enemy.gen.name);
export const CMDS = [
  { id: 'auto', zh: '自', short: 'Auto', name: () => 'Own judgement',
    how: () => 'Picks their own fights, following the armies.' },
  { id: 'hunt', zh: '將', short: 'Hunt', name: (a) => `Hunt ${foeOf(a)}`,
    how: (a) => (a.cls === 'mage' ? 'Moves up until their officer is within reach of a spell.' : a.cls === 'archer' ? 'Shoots at their officer and at nobody else.' : 'Goes straight for their officer, through anyone in the way.') },
  { id: 'ranks', zh: '兵', short: 'Men', name: () => 'Break their ranks',
    how: (a) => (a.cls === 'mage' ? 'Moves up until their soldiers are under the hex.' : a.cls === 'archer' ? 'Shoots at soldiers and leaves their officer alone.' : 'Cuts down soldiers and leaves their officer alone.') },
  { id: 'hold', zh: '守', short: 'Stand', name: () => 'Stand firm',
    how: (a) => (a.cls === 'mage' ? 'Stays on this spot, whoever comes.' : a.cls === 'archer' ? 'Stays on this spot and shoots whoever is in range.' : 'Stays on this spot and strikes whoever comes near.') },
  { id: 'back', zh: '退', short: 'Behind', name: () => 'Pull back',
    how: () => 'Waits behind the troops, away from the fighting.' },
];
export const CMD = Object.assign(Object.create(null), Object.fromEntries(CMDS.map((c) => [c.id, c])));
const OPEN = 6; // Versus: a row nobody touches folds up again after so many seconds of play

/** May the player of `side` give their officer an order now? */
export function mayCommand(bs, side) {
  const a = bs.armies?.[side], solo = bs.cfg.solo;
  return !!a && !a.ai && !a.G.dead && bs.mode === 'fight' && !bs.result && !bs.dare && !bs.cfg.duelOnly && (bs.versus ? solo === undefined || solo === side : side === 0);
}
/** Does this side's portrait open the orders at all (a person leads it, and there is a field to fight on)? */
export const commands = (bs, a) => !a.ai && !bs.cfg.duelOnly && (bs.versus ? bs.cfg.solo === undefined || bs.cfg.solo === a.side : a.side === 0);

/** The portrait in the bar: a button for a side that a player leads, with the order in force on its foot. */
export function portraitHTML(bs, a, url) {
  if (!commands(bs, a)) return `<div class="bh-por" style="background-image:url(${url})"></div>`;
  const keys = PLAYER_KEYS[bs.versus && bs.cfg.solo === undefined ? a.side : 0].cmdAll;
  return `<button type="button" class="bh-por ocmd-open" aria-haspopup="true" aria-expanded="false" aria-label="${esc(a.gen.name)}: officer's orders" style="background-image:url(${url})"><span class="ocmd-now">Auto</span><kbd>${keys}</kbd></button>`;
}

export function wireCommand(bs) {
  bs.ocmd = [null, null];
  bs.armies.forEach((a, s) => {
    const b = bs.hudEls.sides[s].querySelector('.ocmd-open');
    if (b) press(bs, b, () => toggleCommand(bs, s));
  });
}
// (Versus: on the way down, since the other player's finger may still be on the glass)
function press(bs, node, fn) {
  if (!bs.versus) { node.addEventListener('click', fn); return; }
  node.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); fn(); });
  node.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}

export function toggleCommand(bs, side) {
  if (bs.ocmd?.[side]) { Audio.sfx('close'); closeCommand(bs, side); return true; }
  if (!mayCommand(bs, side)) return false;
  openCommand(bs, side);
  return true;
}

function openCommand(bs, side) {
  const a = bs.armies[side], por = bs.hudEls.sides[side].querySelector('.ocmd-open'), row = !!bs.versus, now = a.cmd || 'auto';
  bs.endPlan();
  const keys = PLAYER_KEYS[row && bs.cfg.solo === undefined ? side : 0].cmd;
  const box = document.createElement('div');
  box.className = `ocmd ${row ? 'row' : 'card'} s${side}`;
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Officer\'s orders');
  box.style.setProperty('--fc', a.fac.color);
  box.innerHTML = `${row ? '' : `<div class="ocmd-h"><span><b>${esc(a.gen.name)}</b>: officer's orders</span><button type="button" class="ocmd-x" aria-label="Close">✕</button></div>`}
    ${CMDS.map((c, i) => `<button type="button" class="ocmd-b${c.id === now ? ' on' : ''}" data-c="${c.id}" aria-pressed="${c.id === now}"><i class="zh">${c.zh}</i>${row
    ? `<span>${c.short}</span><kbd>${keyName(keys[i])}</kbd>`
    : `<span><b>${c.name(a)}</b><small>${c.how(a)}</small></span><kbd>${keyName(keys[i])}</kbd>`}</button>`).join('')}`;
  for (const b of box.querySelectorAll('.ocmd-b')) press(bs, b, () => { bs.commandOfficer(side, b.dataset.c); closeCommand(bs, side); });
  const x = box.querySelector('.ocmd-x');
  if (x) press(bs, x, () => { Audio.sfx('close'); closeCommand(bs, side); });
  // a tap on the officer on the field opens the card under that very finger, and a touch screen sends its click after it:
  // only a press that began on the card counts
  let begun = false;
  box.addEventListener('pointerdown', () => { begun = true; }, true);
  box.addEventListener('click', (e) => { if (!begun && e.detail !== 0) { e.stopPropagation(); e.preventDefault(); } }, true);
  bs.hud.appendChild(box);
  bs.ocmd[side] = { box, left: row ? OPEN : Infinity };
  por?.setAttribute('aria-expanded', 'true');
  por?.classList.add('open');
  place(bs, side);
  if (!row) bs.hud.classList.add('ocmd-up');
  Audio.sfx('open', { vol: 0.7 });
  bs.signal?.('cmdOpen');
}
// under the portrait, and whole on the screen
function place(bs, side) {
  const O = bs.ocmd?.[side], por = bs.hudEls?.sides[side].querySelector('.bh-por');
  if (!O || !por) return;
  const r = por.getBoundingClientRect(), H = bs.hud.getBoundingClientRect(), k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
  const st = O.box.style;
  if (side === 0) st.left = `${Math.round(r.left - H.left)}px`; else st.right = `${Math.round(H.right - r.right)}px`;
  let top = r.bottom + 8 * k;
  // (Versus: below the player's own row of pause, Duel, and team, which a thumb may be on its way to)
  if (bs.versus) {
    const h = O.box.offsetHeight;
    for (const n of bs.hud.querySelectorAll(`.vs-pause.p${side + 1}, .vs-duel.p${side + 1}, .vs-team.p${side + 1}`)) {
      const q = n.getBoundingClientRect();
      if (q.height && q.top < top + h && q.bottom > r.bottom && q.bottom + 6 * k + h < H.top + H.height * 0.62) top = Math.max(top, q.bottom + 6 * k);
    }
  }
  st.top = `${Math.round(top - H.top)}px`;
  st.maxHeight = `${Math.round(H.bottom - top - 6 * k)}px`;
}

export function closeCommand(bs, side) {
  const O = bs.ocmd?.[side];
  if (!O) return;
  bs.ocmd[side] = null;
  O.box.remove();
  const por = bs.hudEls?.sides[side].querySelector('.ocmd-open');
  por?.setAttribute('aria-expanded', 'false');
  por?.classList.remove('open');
  bs.hud?.classList.remove('ocmd-up');
}
export const closeCommands = (bs) => { closeCommand(bs, 0); closeCommand(bs, 1); };
/** Every frame: a panel goes when its moment has passed (a duel, a Musou, the officer down, or nobody touched the row). */
export function commandTick(bs, dt = 0) {
  if (!bs.ocmd) return;
  for (let s = 0; s < 2; s++) if (bs.ocmd[s] && ((bs.ocmd[s].left -= Math.min(dt, 0.1)) <= 0 || !mayCommand(bs, s))) closeCommand(bs, s);
}
/** One player: the battle waits while the card is open. */
export const commandHolds = (bs) => !bs.versus && !!bs.ocmd?.[0];

/** The order in force, on the foot of the portrait and beside the name on the field. */
export function showCommand(bs, side) {
  const a = bs.armies?.[side];
  if (!a || !bs.hudEls) return;
  const c = CMD[a.cmd || 'auto'], hush = bs.dark && bs.versus; // (Versus at night: neither player is shown the other's orders)
  const now = bs.hudEls.sides[side].querySelector('.ocmd-now');
  if (now) { now.textContent = hush ? 'Orders' : c.short; now.classList.toggle('set', !!a.cmd && !hush); }
  const l = bs.labels?.[side];
  if (!l) return;
  let m = l.querySelector('.ocm');
  if (!a.cmd || hush) { m?.remove(); return; }
  if (!m) { m = document.createElement('i'); m.className = 'ocm zh'; l.querySelector('.gn').appendChild(m); }
  m.textContent = c.zh;
}

/** The officer's keys in one player's battle: 1 to 5 give the order, with the card open or not; G opens and closes it. */
export function commandKey(bs, code) {
  const P = PLAYER_KEYS[0], open = !!bs.ocmd?.[0], n = keyIndex(P, 'cmd', code);
  if (code === P.open) return toggleCommand(bs, 0);
  if (n >= 0) { if (mayCommand(bs, 0)) { bs.commandOfficer(0, CMDS[n].id); closeCommand(bs, 0); } return true; }
  if (!open) return false;
  if (code === 'Escape' || code === 'Enter' || code === 'NumpadEnter') { Audio.sfx('close'); closeCommand(bs, 0); return true; }
  closeCommand(bs, 0); // (any other key: the card goes, and the key does what it always does)
  return false;
}
