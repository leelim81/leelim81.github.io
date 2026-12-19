// Versus: two players on one screen (cfg.versus), the battle's second set of controls.
//
// Each player has a pad in a bottom corner (js/hudlayout.js: layoutVersusHUD): the five orders, which go out the
// moment they are pressed, and 無雙 Musou. Nothing here stops the clock for one player alone:
//  - on a touch screen the battle pauses when both players press their pause buttons within a few seconds of each
//    other; with a mouse or a keyboard (js/keys.js) one click, or Esc, is enough;
//  - it also pauses when the page is hidden, and waits while a phone is held upright;
//  - it goes on again after a count of three, so nobody is caught with their hands off the pad.
//
// A pad's buttons act on pointerdown, not click: a browser sends no click to a second finger while the first is
// still on the glass, and here two people press at once all the time.
//
// The battle scene (js/battle.js) owns the rules. It hands over what this file needs in `K` (the orders and their
// timings) and is called back through bs.vsOrder, bs.pressMusou and bs.vsEnd.
import { Audio } from './audio.js';
import { clamp } from './util.js';
import { keysOn, keyName } from './keys.js';

// The keys mirror each other as the pads do (js/hudlayout.js): each player's Advance is under the little finger of
// the hand at their own end of the keyboard, and their Musou under the thumb or the edge of that hand. Listed in
// the order of the orders: Advance, Charge, Flank, Hold, Fall Back.
export const VS_KEYS = [
  { ord: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'], musou: 'Space' },
  { ord: ['Digit0', 'Digit9', 'Digit8', 'Digit7', 'Digit6'], musou: 'Enter' },
];
// the second player may sit at the number pad instead (1 to 5, in the order of the orders, and its Enter)
const NUMPAD = { Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4 };
// a phone standing up (faint), an arrow, and the phone lying on its side
const TURN_ICON = '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="10" width="30" height="54" rx="5" opacity=".35"/><rect x="34" y="56" width="54" height="30" rx="5"/><path d="M54 16c14 2 24 12 26 26"/><path d="M72 36l8 7 7-9"/></svg>';
const ASK_MS = 5000; // how long one player's wish to pause waits for the other's
const COUNT = 3; // seconds counted down before the battle goes on

/** The two players' colours: azure on the left and crimson on the right, whoever the officers serve. */
export const VS_SIDES = [
  { id: 'vs1', name: 'Player 1', zh: '甲', color: '#2f6fd6', color2: '#bfe0ff' },
  { id: 'vs2', name: 'Player 2', zh: '乙', color: '#c8362b', color2: '#ffd0c4' },
];
/** The fixed rules of a match: even numbers, each officer's own troop type, an open field. */
export const VS_RULES = { troops: 100, levels: [10, 20], time: 'day' };

/**
 * The battle config of a Versus match between two officers (js/battle.js start). No difficulty, no hunger, no
 * drilled troops, no walls: nothing a campaign adds to one side.
 * @param {object} g1 Player 1's officer
 * @param {object} g2 Player 2's officer
 * @param {{lv?:number, time?:string}} [o] the level both fight at (20: awakened), and the time of day
 */
export function versusConfig(g1, g2, o = {}) {
  const lv = o.lv ?? VS_RULES.levels[0];
  const side = (g, i) => ({ gen: g, fac: VS_SIDES[i], troops: VS_RULES.troops, type: g.troops?.[0] || 'infantry', ai: false, state: { lv }, power: 1 });
  return { versus: true, sides: [side(g1, 0), side(g2, 1)], time: o.time || VS_RULES.time, manual: false, allowRetreat: false };
}

/** The state a Versus battle keeps (bs.vs). */
export function versusState() {
  // count: seconds left of the count back in (0: none), which runs on the wall clock (until), not on frames
  return { paused: false, turn: false, count: 0, until: 0, shown: 0, ask: [0, 0], armed: 0, els: null, K: null };
}

/** The pads, the pause buttons and the cards, as HUD markup. */
export function versusMarkup(bs, K) {
  const pad = (a) => {
    const s = a.side, keys = VS_KEYS[s], who = `Player ${s + 1}`;
    return `<div class="vs-pad p${s + 1}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}">
        ${K.ORDERS.map((o, i) => `<button class="vord" data-o="${o.id}" aria-label="${who}: ${o.name}"><span class="zh">${o.zh}</span><span class="en">${o.name}</span><em></em><kbd>${keyName(keys.ord[i])}</kbd></button>`).join('')}
        <button class="vs-musou" disabled aria-label="${who}: Musou"><span class="zh">無雙</span><span class="lbl">MUSOU</span><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><kbd>${keyName(keys.musou)}</kbd></button>
      </div>
      <button class="vs-pause p${s + 1}" style="--fc:${a.fac.color}" aria-label="${who}: pause"><i></i><span></span><kbd>Esc</kbd></button>`;
  };
  return `${bs.armies.map(pad).join('')}
    <div class="vs-card hidden" role="dialog" aria-modal="true" aria-label="Paused"></div>
    <div class="vs-count hidden" aria-live="assertive"></div>
    <div class="vs-turn-card hidden"><div>${TURN_ICON}<p>Turn the device on its side.</p><small>Versus puts one player at each end of the long edge. If the screen does not turn, switch off the rotation lock.</small><button type="button" class="btn ghost" data-vs="end">Leave the match</button></div></div>`;
}

// One press, by finger, mouse or keyboard focus. Fingers and the mouse act on the way down.
function onPress(node, fn) {
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); // (no focus, no text selection, no ghost click after it)
    flash(node);
    fn();
  });
  // a button reached with Tab and pressed with Enter sends a click with no pointer behind it
  node.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}

// the button answers the press at once, whatever the order's fate
function flash(node) {
  if (!node) return;
  node.classList.remove('hit');
  void node.offsetWidth;
  node.classList.add('hit');
}

export function wireVersus(bs, K) {
  const h = bs.hud, V = bs.vs;
  V.K = K;
  V.els = bs.armies.map((a, s) => {
    const pad = h.querySelector(`.vs-pad.p${s + 1}`);
    const ord = [...pad.querySelectorAll('.vord')];
    for (const b of ord) { b._em = b.querySelector('em'); onPress(b, () => bs.vsOrder(s, b.dataset.o)); }
    const musou = pad.querySelector('.vs-musou');
    onPress(musou, () => bs.pressMusou(s));
    const pause = h.querySelector(`.vs-pause.p${s + 1}`);
    onPress(pause, () => askPause(bs, s));
    return { pad, ord, musou, ring: musou.querySelector('circle'), pause, hint: pause.querySelector('span'), retreat: ord.find((b) => b.dataset.o === 'retreat'), v: {} };
  });
  V.card = h.querySelector('.vs-card');
  V.countEl = h.querySelector('.vs-count');
  V.turnEl = h.querySelector('.vs-turn-card');
  // (the pause card, and the turn card: a phone whose screen is locked upright must still have a way out)
  const onCard = (e) => {
    const b = e.target.closest('[data-vs]');
    if (!b) return;
    if (b.dataset.vs === 'resume') resume(bs);
    else if (b.dataset.vs === 'end') {
      // ending a match takes two presses, so one slip does not throw the game away
      if (b.classList.contains('armed') && performance.now() < V.armed) { Audio.sfx('cancel'); bs.vsEnd(); return; }
      b.dataset.label ||= b.textContent;
      V.armed = performance.now() + 3000;
      b.textContent = 'Press again to end';
      b.classList.add('armed');
      setTimeout(() => { if (b.isConnected && performance.now() >= V.armed) { b.textContent = b.dataset.label; b.classList.remove('armed'); } }, 3100);
    }
  };
  V.card.addEventListener('click', onCard);
  V.turnEl.addEventListener('click', onCard);
  // out of sight (another tab, the phone locked): paused, and a count that was running is not left to run out unseen
  V.onVis = () => { if (document.hidden) { if (V.count > 0) { V.count = 0; V.countEl.classList.add('hidden'); } pause(bs, 'away'); } };
  document.addEventListener('visibilitychange', V.onVis);
}

export function disposeVersus(bs) {
  const V = bs.vs;
  if (V?.onVis) document.removeEventListener('visibilitychange', V.onVis);
  if (V) V.onVis = null;
}

// A pause button was pressed. With a mouse there is only one hand on the controls, so one press is enough; on a
// touch screen it takes both players, each on their own button.
export function askPause(bs, s) {
  const V = bs.vs, now = performance.now();
  if (V.paused || V.count > 0 || V.turn || bs.result) return;
  if (bs.mode !== 'fight' && bs.mode !== 'musou') return;
  if (keysOn()) { pause(bs); return; }
  V.ask[s] = now + ASK_MS;
  if (V.ask[1 - s] > now) { pause(bs); return; }
  Audio.sfx('select');
}

export function pause(bs, why = '') {
  const V = bs.vs;
  if (!V || V.paused || bs.result || !bs.armies) return;
  if (bs.mode !== 'fight' && bs.mode !== 'musou') return;
  V.paused = true;
  V.count = 0;
  V.ask = [0, 0];
  V.armed = 0;
  V.countEl.classList.add('hidden');
  const keys = keysOn();
  const legend = keys
    ? `<table class="vs-legend">
        <tr><th></th><th style="color:${bs.armies[0].fac.color2}">Player 1</th><th style="color:${bs.armies[1].fac.color2}">Player 2</th></tr>
        ${V.K.ORDERS.map((o, i) => `<tr><td>${o.zh} ${o.name}</td><td><kbd>${keyName(VS_KEYS[0].ord[i])}</kbd></td><td><kbd>${keyName(VS_KEYS[1].ord[i])}</kbd></td></tr>`).join('')}
        <tr><td>無雙 Musou</td><td><kbd>${keyName(VS_KEYS[0].musou)}</kbd></td><td><kbd>${keyName(VS_KEYS[1].musou)}</kbd></td></tr>
        <tr><td>Pause</td><td colspan="2"><kbd>Esc</kbd></td></tr>
      </table>
      <p class="vs-tip">Player 2 can also use the number pad: <kbd>1</kbd> to <kbd>5</kbd> for the orders and its <kbd>Enter</kbd> for Musou.</p>`
    : '<p class="vs-tip">Each player has a pad in their own corner: five orders and 無雙 Musou. To pause, both players press their pause buttons.</p>';
  V.card.innerHTML = `<div class="panel modal">
      <h2><span class="zh">暫停</span>Paused</h2>
      ${why === 'away' ? '<p>The battle stopped while the game was out of sight.</p>' : ''}
      ${legend}
      <p class="vs-tip"><b class="up">▲</b> on an order: it beats what the rival is doing now. <b class="dn">▼</b>: it loses to it.</p>
      <div class="row">
        <button type="button" class="btn danger" data-vs="end">End match</button>
        <button type="button" class="btn" data-vs="resume">Resume${keys ? ' <kbd>Esc</kbd>' : ''}</button>
      </div>
    </div>`;
  V.card.classList.remove('hidden');
  bs.hud.classList.add('vs-held');
  Audio.sfx('open');
}

export function resume(bs) {
  const V = bs.vs;
  if (!V?.paused) return;
  V.paused = false;
  V.card.classList.add('hidden');
  Audio.sfx('close');
  countIn(bs);
}

function countIn(bs) {
  const V = bs.vs;
  V.count = COUNT;
  V.until = performance.now() + COUNT * 1000;
  V.shown = COUNT;
  V.countEl.textContent = String(COUNT);
  V.countEl.classList.remove('hidden');
  Audio.sfx('tick', { vol: 0.6 });
}

/** A phone held upright has no room for two pads: the battle waits until it is turned. */
export function setTurn(bs, on) {
  const V = bs.vs;
  if (!V || V.turn === on) return;
  V.turn = on;
  V.turnEl?.classList.toggle('hidden', !on);
  if (on) { V.countEl?.classList.add('hidden'); V.count = 0; bs.hud?.classList.add('vs-held'); return; }
  if (V.paused) return;
  if (bs.mode === 'fight' || bs.mode === 'musou') countIn(bs);
  else bs.hud?.classList.remove('vs-held');
}

/** Called first thing every frame: true while the battle must stand still (paused, upright, or counting in). */
export function versusHold(bs, rawDt) {
  const V = bs.vs;
  if (!V) return false;
  if (V.turn || V.paused) return true;
  if (V.count > 0) {
    // three seconds by the clock on the wall, however slowly the frames come
    V.count = Math.max(0, (V.until - performance.now()) / 1000);
    const n = Math.ceil(V.count);
    if (n !== V.shown) {
      V.shown = n;
      if (n > 0) { V.countEl.textContent = String(n); Audio.sfx('tick', { vol: 0.6, rate: 1 + (COUNT - n) * 0.07 }); }
      else { V.countEl.classList.add('hidden'); bs.hud?.classList.remove('vs-held'); Audio.sfx('wood'); }
    }
    return V.count > 0;
  }
  return false;
}

/** Which order each pad has lit, and which of its orders beat or lose to what the rival is doing. */
export function refreshVersus(bs) {
  const V = bs.vs;
  if (!V?.els || !bs.armies) return;
  const K = V.K;
  bs.armies.forEach((a, s) => {
    const live = a.corps.filter((c) => c.alive > 0);
    const c0 = live[0] || a.corps[0], f = c0.foe || a.enemy.hq;
    const same = live.every((c) => c.order === c0.order);
    for (const b of V.els[s].ord) {
      const o = b.dataset.o;
      b.classList.toggle('on', same && c0.order === o);
      const good = K.ORDER_FX[o].beats.includes(f.order) || K.orderMult(o, f.order) > 1;
      const bad = K.ORDER_FX[f.order].beats.includes(o) || K.orderMult(o, f.order) < 1;
      b.classList.toggle('adv', good && !bad);
      b.classList.toggle('dis', bad);
      const mark = bad ? '▼' : good ? '▲' : '';
      if (b._mark !== mark) { b._mark = mark; b._em.textContent = mark; }
    }
  });
}

/** Every frame: each pad's waits and its Musou gauge, and each player's wish to pause. */
export function updateVersus(bs) {
  const V = bs.vs;
  if (!V?.els || !bs.armies) return;
  const K = V.K, now = performance.now();
  bs.armies.forEach((a, s) => {
    const E = V.els[s], v = E.v;
    const live = a.corps.filter((c) => c.alive > 0);
    const rout = live.length > 0 && live.every((c) => c.rout > 0);
    if (v.rout !== rout) { v.rout = rout; E.pad.classList.toggle('rout', rout); }
    // (an army that has broken hears no orders at all: its longer wait is not the buttons')
    const cd = Math.max(0, ...live.map((c) => (c.rout > 0 ? 0 : c.orderCd || 0)));
    if (v.cool !== cd > 0) { v.cool = cd > 0; E.pad.classList.toggle('cool', cd > 0); }
    const cdk = clamp(cd / K.ORDER_CD, 0, 1).toFixed(2);
    if (v.cd !== cdk) { v.cd = cdk; E.pad.style.setProperty('--cd', cdk); }
    const qd = live.find((c) => c.queued)?.queued || null;
    if (v.qd !== qd) { v.qd = qd; for (const b of E.ord) b.classList.toggle('queued', b.dataset.o === qd); }
    const rc = Math.max(0, ...live.map((c) => (c.order === 'retreat' ? 0 : c.retreatCd || 0)));
    if (v.rcool !== rc > 0) { v.rcool = rc > 0; E.retreat?.classList.toggle('rcool', rc > 0); }
    const rck = clamp(rc / K.RETREAT_CD, 0, 1).toFixed(2);
    if (v.rc !== rck) { v.rc = rck; E.retreat?.style.setProperty('--rc', rck); }
    const ready = a.musou >= 100 && bs.mode === 'fight' && !a.G.dead;
    if (v.ready !== ready) {
      v.ready = ready;
      E.musou.disabled = !ready;
      E.musou.classList.toggle('ready', ready);
      if (ready) Audio.sfx('ready', { vol: 0.7, pan: s ? 0.5 : -0.5 });
    }
    const want = bs.wantsMusou(s);
    if (v.want !== want) { v.want = want; E.musou.classList.toggle('want', want); }
    const dash = Math.round(289 * (1 - a.musou / 100));
    if (v.dash !== dash) { v.dash = dash; E.ring.style.strokeDashoffset = `${dash}`; }
    // one player has asked to pause: their button stays lit, the other's calls for an answer
    const mine = V.ask[s] > now, theirs = V.ask[1 - s] > now;
    const st = mine ? 'asked' : theirs ? 'wanted' : '';
    if (v.ask !== st) {
      v.ask = st;
      E.pause.classList.toggle('asked', mine);
      E.pause.classList.toggle('wanted', !mine && theirs);
      E.hint.textContent = mine ? `Waiting for Player ${2 - s}` : theirs ? 'Press to pause' : '';
    }
  });
}

/** A key in a Versus battle. Returns true when it was used. */
export function versusKey(bs, code) {
  const V = bs.vs;
  if (!V?.els || V.turn) return false;
  if (code === 'Escape') {
    if (V.paused) resume(bs); else if (!(V.count > 0)) pause(bs);
    return true;
  }
  if (V.paused) {
    if (code === 'Enter' || code === 'Space' || code === 'NumpadEnter') { resume(bs); return true; }
    return false;
  }
  if (V.count > 0) return false;
  const K = V.K;
  for (let s = 0; s < 2; s++) {
    const i = VS_KEYS[s].ord.indexOf(code);
    if (i >= 0) { flash(V.els[s].ord[i]); bs.vsOrder(s, K.ORDERS[i].id); return true; }
    if (code === VS_KEYS[s].musou) { flash(V.els[s].musou); bs.pressMusou(s); return true; }
  }
  if (code in NUMPAD) { flash(V.els[1].ord[NUMPAD[code]]); bs.vsOrder(1, K.ORDERS[NUMPAD[code]].id); return true; }
  if (code === 'NumpadEnter') { flash(V.els[1].musou); bs.pressMusou(1); return true; }
  return false;
}
