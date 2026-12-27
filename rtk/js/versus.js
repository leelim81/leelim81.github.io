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
// A match is one officer each, or a team of three (versusMatch). A team's officers each bring an army of their own
// troops; one of them is on the field at a time, and the next rides in when he falls or when his player calls
// (the chips under each portrait). Each player can also call the other's officer out to single combat (一騎討):
// the other answers on their own side, and in the duel both choose a move on their own pad, neither choice
// showing until both are in.
//
// Online (cfg.solo: the side this device plays, js/netbattle.js) only that side's pad is shown, with the first
// player's keys, and nothing stops the clock.
//
// The battle scene (js/battle.js) owns the rules. It hands over what this file needs in `K` (the orders and their
// timings) and is called back through bs.vsOrder, bs.pressMusou, bs.requestDuel, bs.answerDare, bs.duelChoose,
// bs.vsSwap and bs.vsEnd.
import { Audio } from './audio.js';
import { clamp, esc } from './util.js';
import { keysOn, keyName } from './keys.js';
import { portrait } from './portraits.js';
import { MOVE, SPIRIT_MAX, signatureOf, handHTML } from './duel.js';
import { toggleCommand, closeCommand, CMDS } from './command.js';

// The keys mirror each other as the pads do (js/hudlayout.js): each player's Advance is under the little finger of
// the hand at their own end of the keyboard, and their Musou under the thumb or the edge of that hand. Listed in
// the order of the orders: Advance, Charge, Flank, Hold, Fall Back.
// Above them, the row of letters: the challenge to a duel, and a team's three officers. Below that row, A and L open
// the officer's own orders (js/command.js), and the order keys choose among them. A challenge is answered
// with the first two order keys (accept, refuse), and in a duel the first three are Strike, Guard and Break and
// the Musou key is the signature move.
export const VS_KEYS = [
  { ord: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'], musou: 'Space', duel: 'KeyQ', cmd: 'KeyA', team: ['KeyW', 'KeyE', 'KeyR'] },
  { ord: ['Digit0', 'Digit9', 'Digit8', 'Digit7', 'Digit6'], musou: 'Enter', duel: 'KeyP', cmd: 'KeyL', team: ['KeyO', 'KeyI', 'KeyU'] },
];
const DUEL_MOVES = ['strike', 'guard', 'break'];
// the second player may sit at the number pad instead (1 to 5, in the order of the orders, and its Enter)
const NUMPAD = { Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4 };
// a phone standing up (faint), an arrow, and the phone lying on its side
const TURN_ICON = '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="10" width="30" height="54" rx="5" opacity=".35"/><rect x="34" y="56" width="54" height="30" rx="5"/><path d="M54 16c14 2 24 12 26 26"/><path d="M72 36l8 7 7-9"/></svg>';
const ASK_MS = 5000; // how long one player's wish to pause waits for the other's
const COUNT = 3; // seconds counted down before the battle goes on
const LIVE = new Set(['fight', 'musou', 'duel']); // the modes a battle can be paused in

// A challenge waits a few seconds for its answer by the clock on the wall (bs.dare.until). While the battle stands
// still (paused, or the phone held upright) that clock must stand still too.
function holdDare(bs, on) {
  const d = bs.dare;
  if (!d?.until) return;
  if (on) { if (d.left == null) { d.left = Math.max(500, d.until - performance.now()); d.until = Infinity; } }
  else if (d.left != null) { d.until = performance.now() + d.left; d.left = null; }
}

/** The two players' colours: azure on the left and crimson on the right, whoever the officers serve. */
export const VS_SIDES = [
  { id: 'vs1', name: 'Player 1', zh: '甲', color: '#2f6fd6', color2: '#bfe0ff' },
  { id: 'vs2', name: 'Player 2', zh: '乙', color: '#c8362b', color2: '#ffd0c4' },
];
/**
 * The rules of a match: even numbers, each officer's own troop type. One officer leads 100 men; a team of three
 * brings three armies of 50. `extra` is what a handicap adds to one side's numbers.
 */
export const VS_RULES = { troops: 100, teamTroops: 50, team: 3, cap: 9, levels: [10, 20], time: 'day', bestOf: [1, 3, 5], extra: 0.25, even: 10 };
/** Where a round is fought. Each field but the open one has one rule of its own. */
export const VS_FIELDS = {
  open: { id: 'open', zh: '平原', name: 'Open ground', note: 'No rule of its own.' },
  night: { id: 'night', zh: '夜戰', name: 'Night', note: 'Neither player is shown what the other has ordered. Watch the field.' },
  flood: { id: 'flood', zh: '水淹', name: 'Flood', note: 'Everyone wades: foot soldiers are slower, and horses much slower.' },
  gate: { id: 'gate', zh: '關門', name: 'Walled gate', note: 'One player holds the gate: their men take 8% less harm, and a dead-even clock is theirs.' },
  river: { id: 'river', zh: '江上', name: 'River', note: 'Every army sails on its own ships, and men fight only where the hulls touch. Horsemen fight on foot.' },
};
export const VS_FIELD_IDS = Object.keys(VS_FIELDS);
/**
 * What an officer costs in a draft, 1 to 5: his command, and the better of his arm and his wits. A team of three
 * may cost VS_RULES.cap in all, so nobody fields three of the greatest together.
 */
export function officerCost(g) {
  const r = Math.max(g.war || 0, (g.int || 0) * 0.92) * 0.55 + (g.lead || 0) * 0.45;
  return r >= 90 ? 5 : r >= 85 ? 4 : r >= 79 ? 3 : r >= 70 ? 2 : 1;
}
/**
 * One officer each: the cheaper officer's side is given VS_RULES.even more men for each point between them. The
 * cheapest officers are weaker than their price says (it cannot go below 1), so against them a point more is
 * counted. tools/versus-balance.mjs measures what this buys.
 */
export function evenMen(g1, g2) {
  const worth = (g) => { const c = officerCost(g); return c === 1 ? 0 : c; };
  const c1 = officerCost(g1), c2 = officerCost(g2);
  const d = c1 === c2 ? 0 : worth(g1) - worth(g2);
  return [d < 0 ? -d * VS_RULES.even : 0, d > 0 ? d * VS_RULES.even : 0];
}

/**
 * The battle config of a Versus round (js/battle.js start). No difficulty, no hunger, no drilled troops: nothing a
 * campaign adds to one side.
 * @param {object} o
 * @param {object[][]} o.teams two lists of officers (one each, or three), in the order they take the field
 * @param {number} [o.lv] the level all fight at (20: awakened)
 * @param {string} [o.field] a VS_FIELDS id
 * @param {number} [o.holder] who holds the gate (field 'gate')
 * @param {{form?:string, order?:string}[]} [o.plans] each side's formation and opening order
 * @param {number[]} [o.extra] men added to each side (a handicap, or evening out two officers), as a count for
 *   an army of VS_RULES.troops; a team's three armies share it
 * @param {boolean} [o.ai] both sides led by the computer (tools/versus-balance.mjs)
 */
export function versusMatch(o) {
  const lv = o.lv ?? VS_RULES.levels[0], F = VS_FIELDS[o.field] || VS_FIELDS.open;
  const side = (team, i) => {
    const plan = o.plans?.[i] || {}, state = { lv }, solo = team.length === 1;
    const k = 1 + (o.extra?.[i] || 0) / VS_RULES.troops;
    const men = Math.round((solo ? VS_RULES.troops : VS_RULES.teamTroops) * k);
    const type = (g) => g.troops?.[0] || 'infantry';
    // (`over`: an army may pass its usual 100 men by what the handicap adds)
    const sd = { gen: team[0], fac: VS_SIDES[i], troops: men, type: type(team[0]), over: k, ai: !!o.ai, state, power: 1, form: plan.form || undefined, order: plan.order || undefined };
    if (!solo) {
      // each officer brings an army of his own troops; the first is on the field, the others wait their turn
      sd.corps = team.map((g, j) => ({ key: j, type: type(g), troops: men, over: k, gen: j ? g : undefined, state }));
      sd.tag = team.map((g) => ({ gen: g, state }));
    }
    return sd;
  };
  const cfg = { versus: true, sides: o.teams.map(side), time: VS_RULES.time, manual: false, allowRetreat: false, field: F.id };
  if (F.id === 'night') { cfg.time = 'night'; cfg.dark = true; }
  if (F.id === 'flood') { cfg.time = 'storm'; cfg.flood = true; cfg.mire = true; }
  if (F.id === 'river') { cfg.time = 'dawn'; cfg.naval = {}; } // (js/naval.js: ships under every army)
  if (F.id === 'gate') { const h = o.holder === 0 ? 0 : 1; cfg.siege = { side: h, fac: VS_SIDES[h], kind: 'gate', fort: 2, wallDef: 0.04 }; }
  return cfg;
}

/** A round between two officers, one each (see versusMatch). */
export function versusConfig(g1, g2, o = {}) {
  const cfg = versusMatch({ teams: [[g1], [g2]], lv: o.lv, field: o.field, holder: o.holder, plans: o.plans, extra: o.extra });
  if (o.time) cfg.time = o.time;
  return cfg;
}

/** The state a Versus battle keeps (bs.vs). */
export function versusState() {
  // count: seconds left of the count back in (0: none), which runs on the wall clock (until), not on frames
  return { paused: false, turn: false, count: 0, until: 0, shown: 0, ask: [0, 0], armed: 0, els: null, K: null, dl: false };
}

/** What the player on side `s` is called: "Player 1" on the left and "Player 2" on the right, unless the battle
 *  names them (Warlords, js/lords.js: Player 3 against Player 4 fight under their own names). */
export const vsWho = (bs, s) => bs.cfg?.names?.[s] || `Player ${s + 1}`;

/** The pads, the pause buttons and the cards, as HUD markup. */
export function versusMarkup(bs, K) {
  const pad = (a) => {
    const s = a.side, keys = VS_KEYS[bs.cfg.solo === undefined ? s : 0], who = vsWho(bs, s);
    return `<div class="vs-pad p${s + 1}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}">
        ${K.ORDERS.map((o, i) => `<button class="vord" data-o="${o.id}" aria-label="${who}: ${o.name}"><span class="zh">${o.zh}</span><span class="en">${o.name}</span><em></em><kbd>${keyName(keys.ord[i])}</kbd></button>`).join('')}
        <button class="vs-musou" disabled aria-label="${who}: Musou"><span class="zh">無雙</span><span class="lbl">MUSOU</span><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><kbd>${keyName(keys.musou)}</kbd></button>
      </div>
      <button class="vs-pause p${s + 1}" style="--fc:${a.fac.color}" aria-label="${who}: pause"><i></i><span></span><kbd>Esc</kbd></button>
      <button class="vs-duel p${s + 1}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}" aria-label="${who}: challenge to a duel"><span class="zh">一騎討</span><span class="en">Duel</span><u></u><kbd>${keyName(keys.duel)}</kbd></button>
      ${a.tag ? `<div class="vs-team p${s + 1}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}">${a.tag.map((t, i) => `<button class="vs-chip" data-i="${i}" aria-label="${who}: ${esc(t.gen.name)}"><span class="p" style="background-image:url(${portrait(t.gen, a.fac, !!t.gs.awake)})"></span><i><b></b></i><u></u><kbd>${keyName(keys.team[i])}</kbd></button>`).join('')}</div>` : ''}
      <div class="vs-dl p${s + 1}" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}">
        ${DUEL_MOVES.map((m, i) => `<button class="vmove" data-m="${m}" aria-label="${who}: ${MOVE[m].en}, ${MOVE[m].sign}"><span class="zh">${MOVE[m].zh}${handHTML(m)}</span><span class="en">${MOVE[m].en}</span><kbd>${keyName(keys.ord[i])}</kbd></button>`).join('')}
        <button class="vs-sig" data-m="sig" disabled aria-label="${who}: signature move"><span class="zh"></span><span class="lbl"></span><kbd>${keyName(keys.musou)}</kbd></button>
        <div class="vs-dl-note"></div>
      </div>
      <div class="vs-dare p${s + 1} hidden" style="--fc:${a.fac.color};--fc2:${a.fac.color2 || '#fff'}" role="dialog" aria-label="${who}: a challenge"></div>`;
  };
  return `${bs.armies.map(pad).join('')}
    <div class="vs-dlq hidden" aria-live="polite"><b></b><i><u></u></i></div>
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
    const duel = h.querySelector(`.vs-duel.p${s + 1}`);
    onPress(duel, () => bs.requestDuel(s));
    const team = a.tag ? h.querySelector(`.vs-team.p${s + 1}`) : null;
    const chips = team ? [...team.querySelectorAll('.vs-chip')] : [];
    for (const c of chips) { c._bar = c.querySelector('i b'); onPress(c, () => bs.vsSwap(s, +c.dataset.i)); }
    const dl = h.querySelector(`.vs-dl.p${s + 1}`);
    const moves = [...dl.querySelectorAll('[data-m]')];
    for (const b of moves) onPress(b, () => bs.duelChoose(b.dataset.m, s));
    const dare = h.querySelector(`.vs-dare.p${s + 1}`);
    // (the answer acts on the way down too: the other player's finger may still be on the glass)
    dare.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-d]');
      if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      answer(bs, b.dataset.d === '1');
    });
    dare.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b && e.detail === 0) answer(bs, b.dataset.d === '1'); });
    return { pad, ord, musou, ring: musou.querySelector('circle'), pause, hint: pause.querySelector('span'), retreat: ord.find((b) => b.dataset.o === 'retreat'), duel, team, chips, dl, moves, sig: dl.querySelector('.vs-sig'), note: dl.querySelector('.vs-dl-note'), dare, v: {} };
  });
  V.dlq = h.querySelector('.vs-dlq');
  if (bs.cfg.solo !== undefined) h.classList.add('vs-solo', `solo${bs.cfg.solo + 1}`);
  h.classList.toggle('vs-dark', !!bs.dark);
  h.classList.toggle('vs-teams', bs.armies.some((a) => a.tag));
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
  if (bs.cfg.solo === undefined) document.addEventListener('visibilitychange', V.onVis);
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
  if (!LIVE.has(bs.mode)) return;
  if (keysOn()) { pause(bs); return; }
  V.ask[s] = now + ASK_MS;
  if (V.ask[1 - s] > now) { pause(bs); return; }
  Audio.sfx('select');
}

export function pause(bs, why = '') {
  const V = bs.vs;
  if (!V || V.paused || bs.result || !bs.armies) return;
  if (!LIVE.has(bs.mode)) return;
  V.paused = true;
  holdDare(bs, true);
  V.count = 0;
  V.ask = [0, 0];
  V.armed = 0;
  V.countEl.classList.add('hidden');
  const keys = keysOn();
  const legend = keys
    ? `<table class="vs-legend">
        <tr><th></th><th style="color:${bs.armies[0].fac.color2}">${vsWho(bs, 0)}</th><th style="color:${bs.armies[1].fac.color2}">${vsWho(bs, 1)}</th></tr>
        ${V.K.ORDERS.map((o, i) => `<tr><td>${o.zh} ${o.name}</td><td><kbd>${keyName(VS_KEYS[0].ord[i])}</kbd></td><td><kbd>${keyName(VS_KEYS[1].ord[i])}</kbd></td></tr>`).join('')}
        <tr><td>無雙 Musou</td><td><kbd>${keyName(VS_KEYS[0].musou)}</kbd></td><td><kbd>${keyName(VS_KEYS[1].musou)}</kbd></td></tr>
        <tr><td>將令 Officer's orders</td><td><kbd>${keyName(VS_KEYS[0].cmd)}</kbd></td><td><kbd>${keyName(VS_KEYS[1].cmd)}</kbd></td></tr>
        <tr><td>一騎討 Duel</td><td><kbd>${keyName(VS_KEYS[0].duel)}</kbd></td><td><kbd>${keyName(VS_KEYS[1].duel)}</kbd></td></tr>
        ${bs.armies.some((a) => a.tag) ? `<tr><td>Call in an officer</td><td>${VS_KEYS[0].team.map((k) => `<kbd>${keyName(k)}</kbd>`).join(' ')}</td><td>${VS_KEYS[1].team.map((k) => `<kbd>${keyName(k)}</kbd>`).join(' ')}</td></tr>` : ''}
        <tr><td>Pause</td><td colspan="2"><kbd>Esc</kbd></td></tr>
      </table>
      <p class="vs-tip">${vsWho(bs, 1)} can also use the number pad: <kbd>1</kbd> to <kbd>5</kbd> for the orders and its <kbd>Enter</kbd> for Musou.</p>`
    : `<p class="vs-tip">Each player has a pad in their own corner: five orders and 無雙 Musou. Under each portrait: pause, 一騎討 Duel${bs.armies.some((a) => a.tag) ? ', and the team (press an officer to call him in)' : ''}. To pause, both players press their pause buttons.</p><p class="vs-tip">Press your officer's portrait to give the officer an order.</p>`;
  V.card.innerHTML = `<div class="panel modal">
      <h2><span class="zh">暫停</span>Paused</h2>
      ${why === 'away' ? '<p>The battle stopped while the game was out of sight.</p>' : ''}
      ${legend}
      <p class="vs-tip"><b class="up">▲</b> on an order: it beats what the rival is doing now. <b class="dn">▼</b>: it loses to it.</p>
      ${bs.cfg.walls ? '<p class="vs-tip">If you end the battle here, the men still standing decide who wins it.</p>' : ''}
      <div class="row">
        <button type="button" class="btn danger" data-vs="end">${bs.cfg.walls ? 'End battle' : 'End match'}</button>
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
  if (on) { V.countEl?.classList.add('hidden'); V.count = 0; bs.hud?.classList.add('vs-held'); holdDare(bs, true); return; }
  if (V.paused) return;
  if (LIVE.has(bs.mode)) countIn(bs);
  else { bs.hud?.classList.remove('vs-held'); holdDare(bs, false); }
}

/** Called first thing every frame: true while the battle must stand still (paused, upright, or counting in). */
export function versusHold(bs, rawDt) {
  const V = bs.vs;
  if (!V) return false;
  if (V.turn || V.paused || V.wait) return true;
  if (V.count > 0) {
    // three seconds by the clock on the wall, however slowly the frames come
    V.count = Math.max(0, (V.until - performance.now()) / 1000);
    const n = Math.ceil(V.count);
    if (n !== V.shown) {
      V.shown = n;
      if (n > 0) { V.countEl.textContent = String(n); Audio.sfx('tick', { vol: 0.6, rate: 1 + (COUNT - n) * 0.07 }); }
      else { V.countEl.classList.add('hidden'); bs.hud?.classList.remove('vs-held'); Audio.sfx('wood'); holdDare(bs, false); }
    }
    return V.count > 0;
  }
  return false;
}

/**
 * What side `s`'s pad shows on each of its orders, in the order of the orders: `on` (the order in force), and
 * `mark`, '▲' for an order that beats what the rival is doing now and '▼' for one that loses to it. At night the
 * rival's order is not known, so nothing is marked.
 */
export function orderMarks(bs, s) {
  const K = bs.vs.K, a = bs.armies[s];
  const live = a.corps.filter((c) => c.alive > 0);
  const c0 = live[0] || a.corps[0], f = c0.foe || a.enemy.hq;
  const same = live.every((c) => c.order === c0.order);
  return K.ORDERS.map(({ id: o }) => {
    const good = !bs.dark && (K.ORDER_FX[o].beats.includes(f.order) || K.orderMult(o, f.order) > 1);
    const bad = !bs.dark && (K.ORDER_FX[f.order].beats.includes(o) || K.orderMult(o, f.order) < 1);
    return { id: o, on: same && c0.order === o, mark: bad ? '▼' : good ? '▲' : '' };
  });
}

/** Which order each pad has lit, and which of its orders beat or lose to what the rival is doing. */
export function refreshVersus(bs) {
  const V = bs.vs;
  if (!V?.els || !bs.armies) return;
  bs.armies.forEach((a, s) => {
    const marks = orderMarks(bs, s);
    for (const b of V.els[s].ord) {
      const m = marks.find((x) => x.id === b.dataset.o);
      if (!m) continue;
      b.classList.toggle('on', m.on);
      b.classList.toggle('adv', m.mark === '▲');
      b.classList.toggle('dis', m.mark === '▼');
      if (b._mark !== m.mark) { b._mark = m.mark; b._em.textContent = m.mark; }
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
    // 一騎討: lit when a challenge can be made, filling again while the last one is remembered
    const dr = bs.duelReady(s) && !rout;
    if (v.dr !== dr) { v.dr = dr; E.duel.disabled = !dr; E.duel.classList.toggle('ready', dr); }
    const dk = clamp(1 - (bs.time - (a.dareAt ?? -99)) / K.DARE_CD, 0, 1).toFixed(2);
    if (v.dk !== dk) { v.dk = dk; E.duel.style.setProperty('--cd', dk); }
    // the team: who is on the field, who is out, the health each has, and the wait before the next change
    if (a.tag) {
      const wait = clamp(((a.swapAt ?? 0) - bs.time) / K.SWAP_CD, 0, 1), can = bs.mode === 'fight' && !a.G.dead && wait <= 0 && !bs.midMove(a);
      a.tag.forEach((t, i) => {
        const c = E.chips[i], on = i === a.tagIdx, out = !!t.out || (on && a.G.dead);
        if (!c) return;
        const st = `${on ? 'on' : ''}${out ? ' out' : ''}${!on && !out && !can ? ' wait' : ''}`;
        if (c._st !== st) { c._st = st; c.className = `vs-chip ${st}`; c.disabled = on || out || !can; }
        const hp = clamp((on ? a.G.hp : t.hp) / t.gs.maxhp, 0, 1).toFixed(2);
        if (c._hp !== hp) { c._hp = hp; c._bar.style.transform = `scaleX(${out ? 0 : hp})`; }
      });
      const wk = wait.toFixed(2);
      if (v.wk !== wk) { v.wk = wk; E.team?.style.setProperty('--cd', wk); }
    }
    if (E._dareBar && bs.dare?.until) {
      const left = bs.dare.left ?? bs.dare.until - now;
      E._dareBar.style.transform = `scaleX(${clamp(left / bs.dare.ms, 0, 1).toFixed(3)})`;
    }
    // one player has asked to pause: their button stays lit, the other's calls for an answer
    // (a battle that names its players, Warlords: each pad says whose it is while the fight opens)
    const mine = V.ask[s] > now, theirs = V.ask[1 - s] > now, named = !!bs.cfg.names && (bs.mode !== 'fight' || now < (V.nameUntil ||= now + 9000));
    const st = mine ? 'asked' : theirs ? 'wanted' : named ? 'named' : '';
    if (v.ask !== st) {
      v.ask = st;
      E.pause.classList.toggle('asked', mine);
      E.pause.classList.toggle('wanted', !mine && theirs);
      E.hint.textContent = mine ? `Waiting for ${vsWho(bs, 1 - s)}` : theirs ? 'Press to pause' : named ? `${vsWho(bs, s)}'s pad` : '';
    }
  });
  // the duel's clock, between the two pads
  if (V.dl && bs.duel?.phase === 'choose') V.dlBar.style.transform = `scaleX(${clamp(1 - bs.duel.t / (bs.duel.lim || 5), 0, 1).toFixed(3)})`;
}

// ---- a challenge to single combat, and the duel ----
function answer(bs, accept) {
  const d = bs.dare;
  if (!d || bs.vs.paused || bs.vs.count > 0 || bs.vs.turn) return;
  Audio.sfx('confirm', { pan: d.side ? -0.4 : 0.4 });
  bs.answerDare(bs.armies[d.side], accept);
}

/** Side `a` has called the other officer out: the other player's card, on their own side of the screen. */
export function vsDare(bs, a, o = {}) {
  const V = bs.vs;
  if (!V?.els) return;
  const e = a.enemy, E = V.els[e.side], keys = VS_KEYS[bs.cfg.solo === undefined ? e.side : 0];
  const odds = clamp(0.5 + (e.gs.war - a.gs.war) / 40 + (e.G.hp / e.G.maxhp - a.G.hp / a.G.maxhp) * 0.35, 0.1, 0.9);
  const word = odds >= 0.62 ? ['good', 'The duel favours you'] : odds <= 0.38 ? ['bad', 'The duel favours them'] : ['even', 'An even match'];
  E.dare.innerHTML = `<div class="vd-por" style="background-image:url(${portrait(a.gen, a.fac, !!a.gs?.awake)})"></div>
    <div class="vd-txt"><b><span class="zh">一騎討</span> ${esc(a.gen.name)} challenges ${esc(e.gen.name)}!</b>
      <span>WAR ${Math.round(a.gs.war)} · HP ${Math.ceil(a.G.hp)} against WAR ${Math.round(e.gs.war)} · HP ${Math.ceil(e.G.hp)}. <em class="${word[0]}">${word[1]}.</em></span>
      <small>${o.free ? 'Your army is far larger: refuse at no cost.' : 'Refuse, and your men lose heart.'}</small></div>
    <div class="vd-btns"><button type="button" data-d="1" class="go"><span class="zh">戰</span>Accept<kbd>${keyName(keys.ord[0])}</kbd></button><button type="button" data-d="0">Refuse<kbd>${keyName(keys.ord[1])}</kbd></button></div>
    <i class="vd-time"><u></u></i>`;
  E.dare.classList.remove('hidden');
  E._dareBar = E.dare.querySelector('.vd-time u');
  V.els[a.side].duel.classList.add('asked');
}

/** The challenge is answered (or has lapsed). */
export function vsDareOff(bs) {
  const V = bs.vs;
  if (!V?.els) return;
  for (const E of V.els) { E.dare.classList.add('hidden'); E.dare.innerHTML = ''; E._dareBar = null; E.duel.classList.remove('asked'); }
}

/**
 * The duel's moves on each player's pad, while both choose (on), and away again (off). A player who has chosen
 * sees only that they have: what was chosen shows when both are in.
 */
export function vsDuelPads(bs, on) {
  const V = bs.vs;
  if (!V?.els) return;
  const D = bs.duel;
  V.dl = !!on && !!D && D.phase === 'choose';
  bs.hud.classList.toggle('vs-choosing', V.dl);
  V.dlq.classList.toggle('hidden', !V.dl);
  if (!V.dl) return;
  V.dlBar = V.dlq.querySelector('u');
  V.dlq.querySelector('b').textContent = `Round ${D.round + 1}: both choose`;
  bs.armies.forEach((a, s) => {
    const E = V.els[s], sure = !!D.insight[s], picked = !!D.vsPick[s] && !sure;
    const full = (a.spirit || 0) >= SPIRIT_MAX, sg = signatureOf(a.gen);
    E.dl.classList.toggle('picked', picked);
    E.dl.classList.toggle('sure', sure);
    for (const b of E.moves) b.disabled = picked || sure || a.ai || (b.dataset.m === 'sig' && !full);
    E.sig.classList.toggle('ready', full && !picked && !sure);
    E.sig.querySelector('.zh').textContent = sg.zh;
    E.sig.querySelector('.lbl').textContent = full ? sg.en : `Spirit ${Math.min(SPIRIT_MAX, a.spirit || 0)}/${SPIRIT_MAX}`;
    E.note.textContent = sure ? `看破 Insight: ${a.gen.name} reads this exchange.` : picked ? 'Chosen. Waiting for the other player.' : full ? `${sg.en} beats Strike and Break; Guard blunts it.` : '';
  });
}

/** A team changed officers: the chips follow on the next frame (updateVersus); the pads' words name the new one. */
export function vsTeam(bs) {
  const V = bs.vs;
  if (!V?.els) return;
  bs.armies.forEach((a, s) => {
    const who = vsWho(bs, s);
    V.els[s].duel.setAttribute('aria-label', `${who}: challenge to a duel with ${a.gen.name}`);
  });
}

/** A key in a Versus battle. Returns true when it was used. */
export function versusKey(bs, code) {
  const V = bs.vs;
  if (!V?.els || V.turn) return false;
  const solo = bs.cfg.solo;
  if (solo !== undefined && code === 'Escape') return true;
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
  // which of a player's order keys this is (the second player's number pad counts too), or -1
  // (online one player has the whole keyboard: the first player's keys, or the second's)
  const mine = (s) => solo === undefined || s === solo, sets = (s) => (solo === undefined ? [VS_KEYS[s]] : VS_KEYS);
  const ordKey = (s) => { if (!mine(s)) return -1; for (const K1 of sets(s)) { const i = K1.ord.indexOf(code); if (i >= 0) return i; } return (s === 1 || solo !== undefined) && code in NUMPAD ? NUMPAD[code] : -1; };
  const musouKey = (s) => mine(s) && (sets(s).some((K1) => code === K1.musou) || ((s === 1 || solo !== undefined) && code === 'NumpadEnter'));
  if (bs.dare) {
    // a challenge: the player it is put to answers with their first two order keys
    const s = 1 - bs.dare.side, i = ordKey(s);
    if (i !== 0 && i !== 1) return false;
    answer(bs, i === 0);
    return true;
  }
  if (bs.mode === 'duel') {
    if (!V.dl) return false;
    for (let s = 0; s < 2; s++) {
      const i = ordKey(s);
      if (i >= 0 && i < DUEL_MOVES.length) { flash(V.els[s].moves[i]); bs.duelChoose(DUEL_MOVES[i], s); return true; }
      if (musouKey(s)) { flash(V.els[s].sig); bs.duelChoose('sig', s); return true; }
    }
    return false;
  }
  for (let s = 0; s < 2; s++) {
    const i = ordKey(s);
    if (i >= 0 && bs.ocmd?.[s]) { bs.commandOfficer(s, CMDS[i].id); closeCommand(bs, s); return true; }
    if (mine(s) && sets(s).some((K1) => code === K1.cmd)) return toggleCommand(bs, s);
    if (i >= 0) { flash(V.els[s].ord[i]); bs.vsOrder(s, K.ORDERS[i].id); return true; }
    if (musouKey(s)) { flash(V.els[s].musou); bs.pressMusou(s); return true; }
    if (mine(s) && sets(s).some((K1) => code === K1.duel)) { flash(V.els[s].duel); bs.requestDuel(s); return true; }
    const t = VS_KEYS[s].team.indexOf(code);
    if (t >= 0 && mine(s) && bs.armies[s].tag?.[t]) { flash(V.els[s].chips[t]); bs.vsSwap(s, t); return true; }
  }
  return false;
}
