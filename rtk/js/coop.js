// Second commander 副將: a friend commands one of the player's armies in a campaign battle (cfg.coop).
//
// Nothing about the campaign changes: the same armies, the same rules, the same save. One army of the player's
// side stops answering Player 1's order buttons and answers a small pad of its own instead: the five orders, which
// go out the moment they are pressed (a second player's finger cannot wait on Player 1's plan card). Player 1
// keeps everything else: the other armies, the officer, Musou, the duel, Manual, Withdraw and the camera.
//
// The pad's buttons act on pointerdown, as the Versus pads do: a browser sends no click to a second finger while
// the first is still on the glass, and two people press at once.
//
// The battle scene (js/battle.js) owns the rules: bs.coop = { c } names the army, bs.coopOrder(o) gives it an
// order, and K hands over the orders and their timings.
import { Audio } from './audio.js';
import { clamp, esc } from './util.js';
import { keyName } from './keys.js';

/** Player 2's colour: jade, unlike any kingdom's banner. */
export const COOP_SIDE = { name: 'Player 2', zh: '副', color: '#2f9d6c', color2: '#c4f3dc' };
/**
 * What the second commander is called: "Player 2" (tag P2) in a campaign. In Warlords with two or more at the table
 * the players have names of their own, so the one who helps is the "Ally" (tag 副): `cfg.coop.name`, `cfg.coop.tag`.
 */
export const coopWho = (cfg) => ({ name: cfg?.coop?.name || COOP_SIDE.name, tag: cfg?.coop?.tag || 'P2' });
// The second player's keys are the Versus pad's: Advance under 0 and Fall Back under 6, or the number pad's 1 to 5.
// Listed in the order of the orders: Advance, Charge, Flank, Hold, Fall Back.
export const COOP_KEYS = ['Digit0', 'Digit9', 'Digit8', 'Digit7', 'Digit6'];
const NUMPAD = { Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4 };

/** Which of a side's armies a second player may take: any but the commander's own first body. */
export function coopChoices(corps) {
  return (corps || []).slice(1).filter((c) => (c.troops ?? c.alive ?? 0) > 0);
}

/** The pad, as HUD markup. Its buttons run right to left, as the keys above them do: Advance is the outermost. */
export function coopMarkup(bs, K) {
  const c = bs.coop.c, { name: who, tag } = coopWho(bs.cfg);
  const name = c.leader ? esc(c.leader.name) : esc(c.T.name);
  const ord = K.ORDERS.map((o, i) => `<button class="cord" data-o="${o.id}" aria-label="${who}: ${o.name}"><span class="zh">${o.zh}</span><span class="en">${o.name}</span><em></em><kbd>${keyName(COOP_KEYS[i])}</kbd></button>`);
  return `<div class="co-pad" style="--fc:${COOP_SIDE.color};--fc2:${COOP_SIDE.color2}" role="group" aria-label="${who}">
      <div class="co-cap"><b${tag === 'P2' ? '' : ' class="zh"'}>${tag}</b><span class="nm"><i class="zh">${c.T.zh[0]}</i>${name}</span><span class="men"></span><em></em></div>
      ${ord.reverse().join('')}
    </div>`;
}

// One press, by finger, mouse or keyboard focus. Fingers and the mouse act on the way down.
function onPress(node, fn) {
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); // (no focus, no text selection, no ghost click after it)
    e.stopPropagation(); // (and no tap on the field under it)
    flash(node);
    fn();
  });
  node.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}

function flash(node) {
  if (!node?.classList) return;
  node.classList.remove('hit');
  void node.offsetWidth;
  node.classList.add('hit');
}

export function wireCoop(bs, K) {
  const P = bs.coop, pad = bs.hud.querySelector('.co-pad');
  P.K = K;
  P.v = {};
  if (!pad) { P.els = null; return; }
  const ord = [...pad.querySelectorAll('.cord')];
  for (const b of ord) { b._em = b.querySelector('em'); onPress(b, () => bs.coopOrder(b.dataset.o)); }
  P.els = { pad, ord, men: pad.querySelector('.co-cap .men'), st: pad.querySelector('.co-cap em'), retreat: ord.find((b) => b.dataset.o === 'retreat') };
}

/** Which order the pad has lit, and which of its orders beat or lose to what the army in front of it is doing. */
export function coopMarks(bs) {
  const P = bs.coop, K = P.K, c = P.c;
  const f = c.foe || bs.armies[1].hq;
  return K.ORDERS.map((o) => {
    const good = K.ORDER_FX[o.id].beats.includes(f.order) || K.orderMult(o.id, f.order) > 1;
    const bad = K.ORDER_FX[f.order].beats.includes(o.id) || K.orderMult(o.id, f.order) < 1;
    return { id: o.id, on: c.alive > 0 && c.order === o.id, mark: bad ? '▼' : good ? '▲' : '' };
  });
}

export function refreshCoop(bs) {
  const P = bs.coop;
  if (!P?.els) return;
  const marks = coopMarks(bs);
  for (const b of P.els.ord) {
    const m = marks.find((x) => x.id === b.dataset.o);
    b.classList.toggle('on', m.on);
    b.classList.toggle('adv', m.mark === '▲');
    b.classList.toggle('dis', m.mark === '▼');
    if (b._mark !== m.mark) { b._mark = m.mark; b._em.textContent = m.mark; }
  }
}

/** Every frame: the army's numbers, its state, and the pad's waits. */
export function updateCoop(bs) {
  const P = bs.coop;
  if (!P?.els) return;
  const E = P.els, v = P.v, c = P.c, K = P.K;
  const men = bs.menOf(c);
  if (v.men !== men) { v.men = men; E.men.textContent = men; }
  const st = c.alive <= 0 ? 'Lost' : c.rout > 0 ? 'Rout' : '';
  if (v.st !== st) {
    v.st = st;
    E.st.textContent = st;
    E.pad.classList.toggle('out', c.alive <= 0);
    E.pad.classList.toggle('rout', c.alive > 0 && c.rout > 0);
    for (const b of E.ord) b.disabled = c.alive <= 0;
  }
  const cd = c.alive > 0 && !(c.rout > 0) ? c.orderCd || 0 : 0;
  if (v.cool !== cd > 0) { v.cool = cd > 0; E.pad.classList.toggle('cool', cd > 0); }
  const cdk = clamp(cd / K.ORDER_CD, 0, 1).toFixed(2);
  if (v.cd !== cdk) { v.cd = cdk; E.pad.style.setProperty('--cd', cdk); }
  const qd = c.alive > 0 ? c.queued || null : null;
  if (v.qd !== qd) { v.qd = qd; for (const b of E.ord) b.classList.toggle('queued', b.dataset.o === qd); }
  const rc = c.order === 'retreat' ? 0 : c.retreatCd || 0;
  if (v.rcool !== rc > 0) { v.rcool = rc > 0; E.retreat?.classList.toggle('rcool', rc > 0); }
  const rck = clamp(rc / K.RETREAT_CD, 0, 1).toFixed(2);
  if (v.rc !== rck) { v.rc = rck; E.retreat?.style.setProperty('--rc', rck); }
}

/** A key of the second player's. Returns true when it was used. */
export function coopKey(bs, code) {
  const P = bs.coop;
  if (!P?.K) return false;
  const i = COOP_KEYS.indexOf(code) >= 0 ? COOP_KEYS.indexOf(code) : NUMPAD[code] ?? -1;
  if (i < 0) return false;
  const o = P.K.ORDERS[i].id;
  flash(P.els?.ord.find((b) => b.dataset.o === o));
  bs.coopOrder(o);
  return true;
}

/** What the pad says when an order cannot go out. */
export function coopDeny() {
  Audio.sfx('cancel', { vol: 0.5, pan: 0.2 });
}
