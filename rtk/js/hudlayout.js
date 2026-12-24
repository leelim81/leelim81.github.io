// Battle HUD layout: where every control at the bottom of the battle screen goes, for any screen size.
// A pure function of the screen size, the safe-area insets and which controls exist, so it can be checked in
// Node at every common phone size (tools/ui-check.mjs) and then applied to the live HUD on build and resize.
//
// It tries a short list of arrangements in order of preference and takes the first in which no two controls
// touch, every control is inside the safe area and below the top bar, and every button is at least 44 px.
// Boxes are { x, y, w, h } in design pixels from the top left of the screen: CSS pixels divided by the UI
// scale k (js/uiscale.js), which is 1 on phones. applyBattleHUD multiplies them back by k.

import { uiScaleFor, textSize, TEXT_SIZES } from './uiscale.js';

export const MIN_TAP = 44;
const GAP = 8; // the least space between two controls
// the second commander's pad (co-op, js/coop.js): five orders in a row under a caption
const COOP_N = 5, COOP_GAP = 6, COOP_CAP = 20;
const COOP_EN_MIN = 13;

// ---- the English words under the buttons ----
// Each battle button has its Chinese name with the English word under it. The English is sized for each layout:
// as large as the target size while the longest word still fits the narrowest button, and never under EN_MIN.
// Widths are estimated from Barlow Condensed (the game's UI face, var(--ui)), in em, a little on the generous
// side so a word measured to fit does fit.
export const EN_MIN = 13; // the English under a battle button is never smaller than this (it was 11 before Dec 8)
export const EN_UTIL = 15; // Manual, Duel, Withdraw (and Done): the size they get when they fit
export const EN_ORD = 16; // Advance, Charge, Flank, Hold, Fall Back on a phone
export const EN_ORD_BIG = 18; // the same where the order buttons are full size
// The controls are grouped by what they do (owner's ask, 8 December 2026):
//  - commands, bottom left: the five orders and 行軍 Manual (lead armies by hand) in the same grid, Manual last
//  - fighting, bottom right: 無雙 Musou in the corner with 一騎討 Duel right beside it
//  - the battle itself, above them on the right: 速 speed, then 撤退 Withdraw furthest from the fighting buttons
// UTIL_WORDS is the side buttons in their order (index 0 is top or left): Withdraw (when allowed), speed, Duel.
export const UTIL_WORDS = ['Withdraw', '', 'Duel'];
export const MANUAL_WORDS = ['Manual', 'Done']; // the Manual button reads Done while a single-player battle is paused for it
export const ORD_WORDS = ['Advance', 'Charge', 'Flank', 'Hold', 'Fall Back'];
export const EN_STYLE = { util: { upper: true, track: 0.04, pad: 10 }, ord: { upper: false, track: 0.02, pad: 6 } };
const EM = {
  A: 0.5, B: 0.5, C: 0.48, D: 0.51, E: 0.43, F: 0.41, G: 0.51, H: 0.53, I: 0.22, J: 0.37, K: 0.49, L: 0.4, M: 0.66, N: 0.54, O: 0.52,
  P: 0.48, Q: 0.52, R: 0.49, S: 0.46, T: 0.42, U: 0.52, V: 0.49, W: 0.73, X: 0.48, Y: 0.46, Z: 0.43,
  a: 0.44, b: 0.46, c: 0.4, d: 0.46, e: 0.43, f: 0.27, g: 0.46, h: 0.46, i: 0.2, j: 0.2, k: 0.42, l: 0.21, m: 0.7, n: 0.46, o: 0.45,
  p: 0.46, q: 0.46, r: 0.3, s: 0.38, t: 0.29, u: 0.46, v: 0.41, w: 0.63, x: 0.41, y: 0.41, z: 0.37, ' ': 0.2,
};
/** About how wide a word is at `px`, in the given style ({ upper, track }), in the same pixels as px. */
export function enWidth(word, px, st) {
  const w = st.upper ? word.toUpperCase() : word;
  let em = 0;
  for (const ch of w) em += EM[ch] ?? 0.55;
  return px * (em + st.track * w.length);
}
/** The largest size from `target` down to EN_MIN (in half pixels) at which every word fits `room`; EN_MIN if none. */
export function enFit(words, room, target, st) {
  for (let px = target; px >= EN_MIN; px -= 0.5) if (words.every((w) => !w || enWidth(w, px, st) <= room)) return px;
  return EN_MIN;
}

export const overlaps = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const box = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
const bound = (list) => {
  const x = Math.min(...list.map((b) => b.x)), y = Math.min(...list.map((b) => b.y));
  return box(x, y, Math.max(...list.map((b) => b.x + b.w)) - x, Math.max(...list.map((b) => b.y + b.h)) - y);
};

/**
 * @param {object} o
 * @param {number} o.W screen width
 * @param {number} o.H screen height
 * @param {{t:number,r:number,b:number,l:number}} [o.safe] safe-area insets
 * @param {number} [o.topBar] bottom edge of the portraits bar, measured on the page (estimated if not given)
 * @param {number} [o.nOrd] order buttons (5)
 * @param {number} [o.nUtil] Withdraw, speed and Duel: 3, or 2 when withdrawal is not allowed (Withdraw left out)
 * @param {boolean} [o.manual] the Manual button, placed with the orders (default: yes, unless spectating)
 * @param {string[]} [o.ordWords] the English names of the orders (ORD_WORDS)
 * @param {number} [o.nCorps] armies on the player's side; above 1 adds a badge for each and one for All
 * @param {boolean} [o.spectate] a battle the player watches: no orders, Musou, Duel or Withdraw
 * @param {boolean} [o.coop] a second commander's pad (js/coop.js): a row of five orders under a caption
 */
export function layoutBattleHUD(o) {
  const W = o.W, H = o.H, s = { t: 0, r: 0, b: 0, l: 0, ...(o.safe || {}) };
  const small = W <= 700 || H <= 430;
  const portrait = H > W;
  const L = 10 + s.l, R = W - 12 - s.r, B = H - 10 - s.b;
  const T = Math.max(o.topBar ?? 0, s.t + (small ? 74 : 90)) + 6;
  const nOrd = o.nOrd ?? 5, nUtil = o.spectate ? 1 : (o.nUtil ?? 3);
  const hasManual = !o.spectate && o.manual !== false;
  const nChip = !o.spectate && (o.nCorps ?? 1) > 1 ? o.nCorps + 1 : 0;
  const ow = small ? 62 : 74, oh = small ? 58 : 70, mus = small ? 88 : 104, uw = small ? 80 : 92;
  const uColH = nUtil * MIN_TAP + (nUtil - 1) * 6;
  const recW = 148;

  const tries = [];
  // (grid: two columns of side buttons above Musou, for small screens where four in a line do not fit; top: the
  // same two columns at the top right under the portraits, for the narrowest phones with every army badge out)
  const utilArr = o.spectate ? ['row'] : portrait ? ['column', 'row', 'stack', 'grid', 'top'] : ['row', 'column', 'stack', 'grid', 'top'];
  const colsList = o.spectate ? [0] : [...new Set([nOrd, 3, 2].filter((c) => c <= nOrd))];
  const chipArr = nChip ? (portrait ? ['beside', 'above', 'above2'] : ['above', 'above2', 'beside']) : ['none'];
  for (const scale of [1, 0.85, 0.72])
    for (const ua of utilArr) for (const cols of colsList) for (const ca of chipArr) tries.push({ ua, cols, ca, scale });

  // co-op: first look for an arrangement with the second player's pad on the bottom edge, where hands are
  if (o.coop && !o.spectate) { tries.unshift(...tries.map((t) => ({ ...t, coopLow: true }))); tries.push(...tries.map((t) => ({ ...t, tight: true }))); }
  let firstFail = null;
  for (const t of tries) {
    const r = attempt(t);
    if (r.ok) return r.lay;
    firstFail ||= r.lay;
  }
  // nothing fits with the minimap (a very short screen with notches both sides): leave the minimap out and
  // keep the auto camera button, which is how a player gets the camera back
  for (const t of tries) {
    const r = attempt({ ...t, noMap: true });
    if (r.ok) return r.lay;
  }
  // a screen with no room for the second commander's pad (a folded cover screen on its side) is laid out without
  // it, and says so: the battle hands that army back to Player 1 (js/battle.js layoutHUD)
  if (o.coop && !o.spectate) { const lay = layoutBattleHUD({ ...o, coop: false }); lay.coopDropped = true; return lay; }
  firstFail.fallback = true;
  return firstFail;

  function attempt({ ua, cols, ca, scale, noMap, coopLow, tight }) {
    const lay = { W, H, small, portrait, spectate: !!o.spectate, safe: s, top: T, ord: [], manual: null, chips: [], util: [], musou: null, map: null, recentre: null, hint: null, coop: null };
    const S = (v) => Math.max(MIN_TAP, Math.round(v * scale));
    const OW = Math.round(ow * (scale < 1 ? Math.max(scale, 0.86) : 1)), OH = Math.max(MIN_TAP, Math.round(oh * (scale < 1 ? Math.max(scale, 0.86) : 1)));
    // ---- right: Musou in the corner, the utility buttons beside it or stacked above it ----
    let rightTop = B, rightLeft = R;
    if (!o.spectate) {
      const m = S(mus);
      lay.musou = box(R - m, B - m, m, m);
      rightTop = lay.musou.y; rightLeft = lay.musou.x;
    }
    if (o.spectate) {
      lay.util.push(box(R - uw, B - MIN_TAP, uw, MIN_TAP));
      rightTop = lay.util[0].y; rightLeft = lay.util[0].x;
    } else if (ua === 'row') {
      const x = lay.musou.x - 12 - uw;
      for (let i = 0; i < nUtil; i++) lay.util.push(box(x, B - uColH + i * (MIN_TAP + 6), uw, MIN_TAP));
      rightTop = Math.min(rightTop, B - uColH); rightLeft = x;
    } else if (ua === 'top') {
      const w = Math.min(uw, 80);
      for (let i = 0; i < nUtil; i++) lay.util.push(box(R - (2 - (i % 2)) * w - (1 - (i % 2)) * 6, T + GAP + Math.floor(i / 2) * (MIN_TAP + 6), w, MIN_TAP));
    } else if (ua === 'grid') {
      const w = Math.min(uw, 80), rows = Math.ceil(nUtil / 2), top = lay.musou.y - GAP - rows * MIN_TAP - (rows - 1) * 6;
      for (let i = 0; i < nUtil; i++) lay.util.push(box(R - (2 - (i % 2)) * w - (1 - (i % 2)) * 6, top + Math.floor(i / 2) * (MIN_TAP + 6), w, MIN_TAP));
      rightTop = top; rightLeft = Math.min(lay.musou.x, R - 2 * w - 6);
    } else if (ua === 'stack') {
      const y = lay.musou.y - GAP - MIN_TAP, w = Math.min(uw, 80);
      for (let i = 0; i < nUtil; i++) lay.util.push(box(R - (nUtil - i) * w - (nUtil - 1 - i) * 6, y, w, MIN_TAP));
      rightTop = y; rightLeft = Math.min(lay.musou.x, lay.util[0].x);
    } else {
      const top = lay.musou.y - GAP - uColH;
      for (let i = 0; i < nUtil; i++) lay.util.push(box(R - uw, top + i * (MIN_TAP + 6), uw, MIN_TAP));
      rightTop = top;
    }
    // ---- left: the order buttons in a grid of `cols`, the army badges above or beside it, the hint over all ----
    let leftTop = B, leftRight = L;
    if (cols) {
      const rows = Math.ceil(nOrd / cols);
      const top = B - rows * OH - (rows - 1) * GAP;
      for (let i = 0; i < nOrd; i++) lay.ord.push(box(L + (i % cols) * (OW + GAP), top + Math.floor(i / cols) * (OH + GAP), OW, OH));
      // Manual goes with the orders: in the grid's free cell after the last order, or at the end of the last row
      if (hasManual) {
        const i = nOrd;
        lay.manual = nOrd % cols
          ? box(L + (i % cols) * (OW + GAP), top + Math.floor(i / cols) * (OH + GAP), OW, OH)
          : box(L + cols * (OW + GAP), top + (Math.ceil(nOrd / cols) - 1) * (OH + GAP), OW, OH);
      }
      const g = bound([...lay.ord, ...(lay.manual ? [lay.manual] : [])]);
      leftTop = g.y; leftRight = g.x + g.w;
      if (nChip) {
        const cw = small ? 76 : 84, aw = 58, ch = MIN_TAP, cg = 6;
        if (ca === 'beside') {
          const bw = small ? 88 : 96, x = g.x + g.w + GAP;
          for (let i = 0; i < nChip; i++) lay.chips.push(box(x, B - (i + 1) * ch - i * 5, bw, ch));
        } else {
          const perRow = ca === 'above2' ? Math.ceil(nChip / 2) : nChip;
          const nRows = Math.ceil(nChip / perRow);
          let x = L;
          for (let i = 0; i < nChip; i++) {
            const r = Math.floor(i / perRow), c = i % perRow;
            if (c === 0) x = L;
            const w = i === 0 ? aw : cw;
            lay.chips.push(box(x, g.y - cg - (nRows - r) * ch - (nRows - 1 - r) * cg, w, ch));
            x += w + cg;
          }
        }
        const cb = bound(lay.chips);
        leftTop = Math.min(leftTop, cb.y); leftRight = Math.max(leftRight, cb.x + cb.w);
      }
      // the order hint: one or two lines, over the badges when they sit above, else over the orders
      const above = lay.chips.length && ca !== 'beside' ? bound(lay.chips) : g;
      const hw = Math.min(300, Math.max(g.w, 150)), hh = hw < 260 ? 40 : 24;
      lay.hint = box(L, above.y - 6 - hh, hw, hh);
      leftTop = Math.min(leftTop, lay.hint.y);
      leftRight = Math.max(leftRight, lay.hint.x + lay.hint.w);
    }
    // ---- the minimap: in the gap along the bottom, else over the right or the left group, else top right ----
    const mw = Math.round((small ? (portrait && W <= 560 ? 118 : 132) : 150) * scale);
    const mh = Math.round(mw * 0.56);
    const fixed = [...lay.ord, ...(lay.manual ? [lay.manual] : []), ...lay.chips, ...lay.util, ...(lay.musou ? [lay.musou] : []), ...(lay.hint ? [lay.hint] : [])];
    // ---- the second commander's pad (co-op): a row of five under a caption, in the gap along the bottom, else
    // over the right group, else over the left one. Its row runs right to left (Advance outermost), as its keys do.
    if (o.coop && !o.spectate) {
      // (tight: the narrowest screens, where the row keeps its characters and drops the English under them)
      const pw = tight ? MIN_TAP : Math.max(MIN_TAP, Math.round((small ? 58 : 68) * Math.max(scale, 0.9))), ph = tight ? MIN_TAP : Math.max(MIN_TAP, Math.round((small ? 50 : 62) * scale));
      const cg = tight ? 4 : COOP_GAP;
      const rowW = COOP_N * pw + (COOP_N - 1) * cg, capH = COOP_CAP;
      const clear = (b) => b.x >= L - 0.5 && b.y >= T && b.x + b.w <= R + 0.5 && b.y + b.h <= B + 0.5 && fixed.every((q) => !overlaps(b, q, GAP - 0.5));
      const g0 = cols ? Math.max(...fixed.filter((q) => q.x < W / 2 && q.y + q.h > B - ph - capH - COOP_GAP - GAP).map((q) => q.x + q.w), L - 16) + 16 : L;
      const spots = [
        [(g0 + rightLeft - 16 - rowW) / 2, B - ph],
        [rightLeft - 16 - rowW, B - ph],
        [R - rowW, rightTop - GAP - ph],
        [L, leftTop - GAP - ph],
        [(W - rowW) / 2, Math.min(leftTop, rightTop) - GAP - ph],
      ];
      for (const [x, y] of coopLow ? spots.slice(0, 2) : spots) {
        const all = box(Math.round(x), y - capH - COOP_GAP, rowW, ph + capH + COOP_GAP);
        if (!clear(all)) continue;
        lay.coop = { cap: box(all.x, all.y, rowW, capH), ord: Array.from({ length: COOP_N }, (_, i) => box(all.x + (COOP_N - 1 - i) * (pw + cg), y, pw, ph)), box: all, tight: !!tight };
        break;
      }
      if (lay.coop) {
        fixed.push(lay.coop.box);
        if (lay.coop.box.x + lay.coop.box.w > rightLeft - 1 && lay.coop.box.y < rightTop) rightTop = lay.coop.box.y;
        if (lay.coop.box.x < leftRight + 1 && lay.coop.box.y < leftTop) leftTop = lay.coop.box.y;
      }
    }
    const fits = (b, others) => b.x >= L - 0.5 && b.y >= T && b.x + b.w <= R + 0.5 && b.y + b.h <= B + 0.5 && others.every((q) => !overlaps(b, q, GAP - 0.5));
    const gapL = (cols ? Math.max(...lay.ord.map((q) => q.x + q.w), ...(lay.manual ? [lay.manual.x + lay.manual.w] : []), ...lay.chips.filter((q) => q.y + q.h > B - mh).map((q) => q.x + q.w)) : L - 16) + 16;
    const mapC = [
      o.spectate ? box(L, B - mh, mw, mh) : null,
      box(gapL, B - mh, mw, mh),
      box((gapL + rightLeft - 16 - mw) / 2, B - mh, mw, mh),
      box(R - mw, rightTop - GAP - mh, mw, mh),
      box(L, leftTop - GAP - mh, mw, mh),
      box(R - mw, T + GAP, mw, mh),
    ].filter(Boolean);
    lay.map = noMap ? null : mapC.find((b) => fits(b, fixed)) || null;
    if (noMap) {
      lay.noMap = true;
      const rh = MIN_TAP;
      lay.recentre = [
        box(L, leftTop - GAP - rh, recW, rh),
        box(R - recW, rightTop - GAP - rh, recW, rh),
        box(R - recW, T + GAP, recW, rh),
        box(L, T + GAP, recW, rh),
      ].find((b) => fits(b, fixed)) || null;
    } else if (lay.map) {
      const m = lay.map, rh = MIN_TAP;
      const recC = [
        box(m.x, m.y - GAP - rh, recW, rh),
        box(m.x + m.w - recW, m.y - GAP - rh, recW, rh),
        box(m.x + m.w + GAP, m.y + m.h - rh, recW, rh),
        box(m.x - GAP - recW, m.y + m.h - rh, recW, rh),
        box(m.x, m.y + m.h + GAP, recW, rh),
      ];
      lay.recentre = recC.find((b) => fits(b, [...fixed, m])) || null;
    }
    // ---- the plan card: down the right in landscape, across the bottom in portrait, clear of the orders ----
    const pw = small ? 248 : 262;
    // (Manual hides while a plan is open, so the card may lie over it)
    const left = lay.ord.length ? bound([...lay.ord, ...lay.chips]) : null;
    if (portrait && W <= 560) {
      const bot = (left ? left.y : B) - GAP;
      lay.planCard = { x: L, w: R - L, y: T + GAP, bottom: bot };
    } else {
      // beside the orders if 200 px or more is free there, else above them
      const free = left ? R - (left.x + left.w + GAP) : pw;
      if (free >= Math.min(pw, 200)) { const w = Math.min(pw, free); lay.planCard = { x: R - w, w, y: T + GAP, bottom: B }; }
      else lay.planCard = { x: R - pw, w: pw, y: T + GAP, bottom: left.y - GAP };
    }
    // ---- the English words under the buttons: as large as fits the narrowest button of each kind ----
    lay.ordWords = o.ordWords || ORD_WORDS;
    lay.en = {
      util: lay.util.length && !o.spectate ? enFit(UTIL_WORDS.slice(3 - nUtil), Math.min(...lay.util.map((b) => b.w)) - EN_STYLE.util.pad, EN_UTIL, EN_STYLE.util) : EN_UTIL,
      ord: lay.ord.length ? enFit([...lay.ordWords, ...(lay.manual ? MANUAL_WORDS : [])], Math.min(...lay.ord.map((b) => b.w)) - EN_STYLE.ord.pad, small ? EN_ORD : EN_ORD_BIG, EN_STYLE.ord) : EN_ORD,
    };
    if (lay.coop) lay.en.coop = lay.coop.tight ? 0 : enFit(lay.ordWords, lay.coop.ord[0].w - EN_STYLE.ord.pad, small ? 14 : 16, EN_STYLE.ord);
    // (over the pads, in the grass: under the bars it lay behind the news of the battle's first moments)
    const low = Math.min(B, ...[lay.map, ...(lay.recentre ? [lay.recentre].flat() : []), ...lay.util, ...lay.ord, ...lay.chips, lay.manual, lay.hint, lay.musou].filter((b) => b && b.y > H * 0.4).map((b) => b.y));
    lay.rotateHint = box(W / 2 - Math.min(150, (W - 20) / 2), low - 34, Math.min(300, W - 20), 26);
    lay.arrangement = { util: ua, cols, chips: ca, scale };
    lay.ok = !!((lay.map || noMap) && lay.recentre && (!o.coop || o.spectate || lay.coop) && checkLayout(lay).length === 0);
    return { ok: lay.ok, lay };
  }
}

/** Every interactive control in a layout, with a name for messages. */
export function controls(lay) {
  const out = [];
  lay.ord.forEach((b, i) => out.push({ name: `order ${i + 1}`, b, tap: true }));
  if (lay.manual) out.push({ name: 'manual', b: lay.manual, tap: true });
  lay.chips.forEach((b, i) => out.push({ name: i ? `army badge ${i}` : 'All badge', b, tap: true }));
  lay.util.forEach((b, i) => out.push({ name: (lay.spectate ? ['speed'] : ['withdraw', 'speed', 'duel'].slice(3 - lay.util.length))[i] || `util ${i}`, b, tap: true }));
  if (lay.musou) out.push({ name: 'musou', b: lay.musou, tap: true });
  if (lay.map) out.push({ name: 'minimap', b: lay.map, tap: false });
  if (lay.recentre) out.push({ name: 'auto camera', b: lay.recentre, tap: true });
  if (lay.hint) out.push({ name: 'order hint', b: lay.hint, tap: false });
  if (lay.coop) {
    lay.coop.ord.forEach((b, i) => out.push({ name: `Player 2 order ${i + 1}`, b, tap: true }));
    out.push({ name: 'Player 2 caption', b: lay.coop.cap, tap: false });
  }
  return out;
}

/** Problems with a layout: overlaps, controls off the screen or under the top bar, small buttons. */
export function checkLayout(lay) {
  const errs = [];
  const { W, H, safe: s, top } = lay;
  const all = controls(lay);
  if (!lay.map && !lay.noMap) errs.push('no room for the minimap');
  if (!lay.recentre) errs.push('no room for the auto camera button');
  for (const c of all) {
    const b = c.b;
    if (b.x < s.l || b.y < top || b.x + b.w > W - s.r || b.y + b.h > H - s.b) errs.push(`${c.name} is outside the safe screen area`);
    if (c.tap && (b.w < MIN_TAP || b.h < MIN_TAP)) errs.push(`${c.name} is ${b.w}x${b.h}, under ${MIN_TAP} px`);
  }
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (overlaps(all[i].b, all[j].b, 3)) errs.push(`${all[i].name} touches ${all[j].name}`);
  // the English under each button fits its button and is EN_MIN or more
  if (lay.en) {
    const words = { util: lay.spectate ? [] : UTIL_WORDS.slice(3 - lay.util.length), ord: [...(lay.ordWords || ORD_WORDS), ...(lay.manual ? MANUAL_WORDS : [])] };
    for (const kind of ['util', 'ord']) {
      const list = kind === 'ord' && lay.manual ? [...lay.ord, lay.manual] : lay[kind];
      if (!list.length || !words[kind].length) continue;
      const room = Math.min(...list.map((b) => b.w)) - EN_STYLE[kind].pad;
      if (lay.en[kind] < EN_MIN) errs.push(`${kind} button words are ${lay.en[kind]} px, under ${EN_MIN}`);
      for (const w of words[kind].filter(Boolean)) {
        if (enWidth(w, lay.en[kind], EN_STYLE[kind]) > room + 0.01) errs.push(`"${w}" at ${lay.en[kind]} px is wider than its ${Math.round(room)} px button`);
      }
    }
  }
  if (lay.coop && lay.en?.coop > 0) {
    const room = lay.coop.ord[0].w - EN_STYLE.ord.pad;
    if (lay.en.coop < COOP_EN_MIN) errs.push(`Player 2's button words are ${lay.en.coop} px, under ${COOP_EN_MIN}`);
    for (const w of lay.ordWords || ORD_WORDS) if (enWidth(w, lay.en.coop, EN_STYLE.ord) > room + 0.01) errs.push(`"${w}" at ${lay.en.coop} px is wider than Player 2's ${Math.round(room)} px button`);
  }
  const pc = lay.planCard;
  if (pc) {
    const card = box(pc.x, pc.y, pc.w, pc.bottom - pc.y);
    if (card.h < 120) errs.push('the plan card has under 120 px');
    for (const c of all.filter((q) => /^order \d/.test(q.name) || q.name.includes('badge'))) // Manual hides while planning
      if (overlaps(card, c.b)) errs.push(`the plan card covers ${c.name}`);
  }
  return errs;
}

/** Applies a layout to the live HUD. Reads the safe-area insets and the top bar from the page. */
export function applyBattleHUD(h, opts) {
  const vw = h.clientWidth || window.innerWidth, vh = h.clientHeight || window.innerHeight;
  if (!vw || !vh) return null;
  let probe = h.querySelector('.bh-safe');
  if (!probe) {
    probe = document.createElement('div');
    probe.className = 'bh-safe';
    probe.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal);';
    h.appendChild(probe);
  }
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(probe) : {};
  const num = (v) => parseFloat(v) || 0;
  const safe = { t: num(cs.paddingTop), r: num(cs.paddingRight), b: num(cs.paddingBottom), l: num(cs.paddingLeft) };
  const top = h.querySelector('.bh-top')?.getBoundingClientRect?.();
  const host = h.getBoundingClientRect?.();
  const topBar = top && host && top.height ? top.bottom - host.top : undefined;
  // lay out in design pixels (the screen divided by the UI scale), then scale back up to screen pixels
  const k = uiScaleFor(vw, vh, TEXT_SIZES[textSize()], safe);
  const tb = Number.isFinite(topBar) && topBar > 0 && topBar < vh / 2 ? topBar / k : undefined;
  const lay = layoutBattleHUD({ W: vw / k, H: vh / k, safe: { t: safe.t / k, r: safe.r / k, b: safe.b / k, l: safe.l / k }, topBar: tb, ...opts });
  lay.k = k;
  const px = (v) => `${Math.round(v * k * 10) / 10}px`;
  const put = (n, b, rel) => {
    if (!n || !b) return;
    const st = n.style;
    st.left = px(b.x - (rel?.x || 0)); st.top = px(b.y - (rel?.y || 0));
    st.width = px(b.w); st.height = px(b.h);
    st.right = 'auto'; st.bottom = 'auto';
  };
  const ordWrap = h.querySelector('.bh-orders');
  if (ordWrap && lay.ord.length) {
    const g = bound(lay.ord);
    put(ordWrap, g);
    ordWrap.style.display = 'block';
    h.querySelectorAll('.ord').forEach((n, i) => { put(n, lay.ord[i], g); n.style.position = 'absolute'; });
    const corps = h.querySelector('.bh-corps');
    if (corps && lay.chips.length) {
      const cb = bound(lay.chips);
      put(corps, cb, g);
      corps.style.display = 'block';
      corps.querySelectorAll('.cchip').forEach((n, i) => { put(n, lay.chips[i], cb); n.style.position = 'absolute'; n.style.minWidth = '0'; n._w = null; });
    }
    const hint = h.querySelector('.ord-hint');
    if (hint && lay.hint) {
      const st = hint.style;
      st.left = px(lay.hint.x - g.x); st.top = 'auto'; st.right = 'auto';
      st.bottom = px(g.y + g.h - (lay.hint.y + lay.hint.h));
      st.maxWidth = px(lay.hint.w); st.whiteSpace = 'normal'; st.width = 'max-content';
    }
  }
  // the utility buttons are placed one by one, so their row spans the screen and lets taps through
  const util = h.querySelector('.bh-util');
  if (util) util.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;';
  const ubs = [...h.querySelectorAll('.bh-util .ub')].filter((n) => !(lay.spectate && !n.classList.contains('spd')));
  ubs.forEach((n, i) => { put(n, lay.util[i]); n.style.position = 'absolute'; n.style.minWidth = '0'; });
  put(h.querySelector('.bh-musou'), lay.musou);
  const man = h.querySelector('.bh-manual');
  if (man) { put(man, lay.manual); man.style.display = lay.manual ? '' : 'none'; }
  const mapEl = h.querySelector('.bh-map');
  put(mapEl, lay.map);
  if (mapEl) mapEl.style.visibility = lay.map ? '' : 'hidden';
  const rec = h.querySelector('.bh-recentre');
  put(rec, lay.recentre);
  if (rec) rec.style.justifyContent = 'center';
  const card = h.querySelector('.plan-card');
  if (card && lay.planCard) {
    const pc = lay.planCard, st = card.style;
    st.left = px(pc.x); st.width = px(pc.w); st.right = 'auto';
    st.top = 'auto'; st.bottom = px(lay.H - pc.bottom);
    st.maxHeight = px(pc.bottom - pc.y);
    if (!(lay.portrait && lay.W <= 560)) { st.top = px(pc.y); st.bottom = 'auto'; }
  }
  const rot = h.querySelector('.rotate-hint');
  if (rot) { rot.style.top = px(lay.rotateHint.y); rot.style.bottom = 'auto'; }
  // the second commander's pad
  const co = h.querySelector('.co-pad');
  if (co) {
    co.style.display = lay.coop ? '' : 'none';
    if (lay.coop) {
      const cb = lay.coop.box;
      put(co, cb);
      put(co.querySelector('.co-cap'), lay.coop.cap, cb);
      // (the pad's buttons are in the page right to left: Fall Back first; lay.coop.ord is in the order of the orders)
      co.querySelectorAll('.cord').forEach((n) => { const i = ['advance', 'charge', 'flank', 'hold', 'retreat'].indexOf(n.dataset.o); put(n, lay.coop.ord[i], cb); n.style.position = 'absolute'; });
      if (lay.en.coop) h.style.setProperty('--en-co', px(lay.en.coop));
      co.classList.toggle('tight', !!lay.coop.tight);
    }
  }
  // the English under the buttons, sized for this layout
  if (lay.en) { h.style.setProperty('--en-ub', px(lay.en.util)); h.style.setProperty('--en-ord', px(lay.en.ord)); }
  h.classList.add('laid');
  h.classList.toggle('hud-fallback', !!lay.fallback);
  return lay;
}

// ---- Versus: two players on one screen (cfg.versus) ----
// Each player has a pad in a bottom corner: 無雙 Musou in the outer corner and the five orders beside it, in one
// row where the screen is wide enough and in a grid of three where it is not. The two pads mirror each other:
// Advance is the order nearest each player's own corner and Fall Back the furthest, so neither has the longer reach. A pause button for each player sits
// under the portraits at the outer edge (the battle pauses when both are pressed); on a very short screen, where
// that would leave no field to watch, the two sit between the pads at the bottom. Beside each pause button, still
// under that player's portrait, are 一騎討 Duel and (a team of three) a chip for each officer. In a duel the three
// moves take the places of the first three orders and the signature move takes Musou's. The camera is the director's, so
// there is no auto camera button; the minimap goes between the pads when there is room for it, and is left out
// when there is not. Boxes are design pixels, as above.
//
// A screen too narrow for two pads (a phone held upright) gets `turn: true`: the battle asks for the phone to be
// turned and waits.
const VS_GAP = 6; // between two buttons of one pad
const VS_MID = 24; // the least space between the two pads
export const VS_PAUSE = 46;

/**
 * @param {object} o
 * @param {number} o.W screen width
 * @param {number} o.H screen height
 * @param {{t:number,r:number,b:number,l:number}} [o.safe] safe-area insets
 * @param {number} [o.topBar] bottom edge of the portraits bar
 * @param {string[]} [o.ordWords] the English names of the orders
 * @param {number[]} [o.team] how many officers each side fields (a chip each when more than one)
 */
export function layoutVersusHUD(o) {
  const W = o.W, H = o.H, s = { t: 0, r: 0, b: 0, l: 0, ...(o.safe || {}) };
  const small = W <= 900 || H <= 430;
  const L = 10 + s.l, R = W - 10 - s.r, B = H - 10 - s.b;
  const T = Math.max(o.topBar ?? 0, s.t + (small ? 74 : 90)) + 6;
  const words = o.ordWords || ORD_WORDS, nOrd = words.length;
  if (o.solo !== undefined) return soloPad();
  const sizes = small ? [[58, 56, 76], [52, 52, 72]] : [[74, 70, 100], [64, 62, 88], [58, 56, 76], [52, 52, 72]];
  for (const low of [false, true]) for (const [ow, oh, mus] of sizes) for (const cols of [nOrd, 3]) {
    const lay = attempt(ow, oh, mus, cols, low);
    if (checkVersusLayout(lay).length === 0) return lay;
  }
  // nothing fits: the last, smallest arrangement, marked (a phone held upright is asked to turn)
  const lay = attempt(52, 52, 72, 3, false);
  lay.fallback = true;
  lay.turn = H > W || R - L < 2 * padW(52, 72, 3) + VS_MID;
  return lay;

  // online each player has the whole screen: the orders in the left corner, Musou in the right one with Duel above it
  function soloPad() {
    let lay = null;
    for (const [ow, oh, mus] of small ? [[58, 56, 76], [54, 54, 72], [50, 52, 68]] : [[74, 70, 100], [64, 62, 88]]) {
      const w = nOrd * ow + (nOrd - 1) * VS_GAP;
      const ord = words.map((_, i) => box(L + i * (ow + VS_GAP), B - oh, ow, oh)), musou = box(R - mus, B - mus, mus, mus);
      const mw = small ? 132 : 150, mh = Math.round(mw * 0.56), x0 = L + w + GAP + 4, x1 = R - mus - GAP - 4;
      lay = { W, H, small, versus: true, solo: o.solo, safe: s, top: T, ordWords: words, arrangement: { ow, oh, mus, cols: nOrd, low: false }, pause: [], duel: [], team: [[], []],
        pads: [{ side: o.solo, musou, ord, box: box(L, B - mus, R - L, mus) }], map: x1 - x0 >= mw ? box((x0 + x1 - mw) / 2, B - mh, mw, mh) : null,
        en: { ord: enFit(words, ow - EN_STYLE.ord.pad, small ? EN_ORD : EN_ORD_BIG, EN_STYLE.ord) } };
      lay.duel[o.solo] = box(R - mus / 2 - VS_PAUSE / 2, B - mus - GAP - VS_PAUSE, VS_PAUSE, VS_PAUSE);
      if (L + w + VS_GAP <= R - mus) return lay;
    }
    lay.fallback = true;
    return lay;
  }
  function padW(ow, mus, cols) { return mus + 10 + cols * ow + (cols - 1) * VS_GAP; }
  function attempt(ow, oh, mus, cols, low) {
    const rows = Math.ceil(nOrd / cols), gh = rows * oh + (rows - 1) * VS_GAP;
    const pw = padW(ow, mus, cols), top = B - Math.max(gh, mus);
    const lay = { W, H, small, versus: true, safe: s, top: T, pads: [], pause: [], duel: [], team: [], map: null, ordWords: words, arrangement: { ow, oh, mus, cols, low } };
    for (const side of [0, 1]) {
      // Musou in the outer corner; the orders beside it, the first nearest the corner and the last towards the middle
      const x0 = side === 0 ? L : R - pw;
      const musou = box(side === 0 ? x0 : R - mus, B - mus, mus, mus);
      const gx = side === 0 ? x0 + mus + 10 : x0;
      const ord = [];
      for (let i = 0; i < nOrd; i++) {
        const col = side === 0 ? i % cols : cols - 1 - (i % cols);
        ord.push(box(gx + col * (ow + VS_GAP), B - gh + Math.floor(i / cols) * (oh + VS_GAP), ow, oh));
      }
      lay.pads.push({ side, musou, ord, box: box(x0, top, pw, B - top) });
      // each player's pause: under their portrait, or (a very short screen) on their side of the middle, at the bottom
      lay.pause.push(low ? box(W / 2 + (side === 0 ? -VS_PAUSE - GAP / 2 : GAP / 2), B - VS_PAUSE, VS_PAUSE, VS_PAUSE) : box(side === 0 ? L : R - VS_PAUSE, T + GAP, VS_PAUSE, VS_PAUSE));
      // the row under the portrait, from the outer edge inwards: (pause,) Duel, then the team
      const n = (o.team?.[side] || 1) > 1 ? o.team[side] : 0, step = VS_PAUSE + VS_GAP;
      const slot = (k) => box(side === 0 ? L + k * step : R - VS_PAUSE - k * step, T + GAP, VS_PAUSE, VS_PAUSE);
      const k0 = low ? 0 : 1;
      lay.duel.push(slot(k0));
      lay.team.push(Array.from({ length: n }, (_, i) => slot(k0 + 1 + i)));
    }
    const gap = lay.pads[1].box.x - (lay.pads[0].box.x + lay.pads[0].box.w);
    const mw = small ? 132 : 150, mh = Math.round(mw * 0.56);
    if (!low && gap >= mw + 2 * GAP + 8) lay.map = box(W / 2 - mw / 2, B - mh, mw, mh);
    lay.en = { ord: enFit(words, ow - EN_STYLE.ord.pad, small ? EN_ORD : EN_ORD_BIG, EN_STYLE.ord) };
    return lay;
  }
}

/** Every control of a Versus layout, with a name for messages. */
export function versusControls(lay) {
  const out = [];
  for (const p of lay.pads) {
    const who = `player ${p.side + 1}`;
    p.ord.forEach((b, i) => out.push({ name: `${who} order ${i + 1}`, b, tap: true }));
    out.push({ name: `${who} musou`, b: p.musou, tap: true });
  }
  lay.pause.forEach((b, i) => out.push({ name: `player ${i + 1} pause`, b, tap: true }));
  (lay.duel || []).forEach((b, i) => out.push({ name: `player ${i + 1} duel`, b, tap: true }));
  (lay.team || []).forEach((t, i) => t.forEach((b, j) => out.push({ name: `player ${i + 1} officer ${j + 1}`, b, tap: true })));
  if (lay.map) out.push({ name: 'minimap', b: lay.map, tap: false });
  return out;
}

/** Problems with a Versus layout: overlaps, controls off the screen or under the top bar, small buttons, words that do not fit, pads that meet. */
export function checkVersusLayout(lay) {
  const errs = [];
  const { W, H, safe: s, top } = lay;
  const all = versusControls(lay);
  for (const c of all) {
    const b = c.b;
    if (b.x < s.l || b.y < top || b.x + b.w > W - s.r || b.y + b.h > H - s.b) errs.push(`${c.name} is outside the safe screen area`);
    if (c.tap && (b.w < MIN_TAP || b.h < MIN_TAP)) errs.push(`${c.name} is ${b.w}x${b.h}, under ${MIN_TAP} px`);
  }
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (overlaps(all[i].b, all[j].b, 3)) errs.push(`${all[i].name} touches ${all[j].name}`);
  const [p1, p2] = lay.pads;
  if (p2 && p2.box.x - (p1.box.x + p1.box.w) < VS_MID) errs.push('the two pads are under 24 px apart');
  // each player's half is his own: nothing of one player's reaches past the middle of the screen
  if (p2 && (p1.box.x + p1.box.w > W / 2 || p2.box.x < W / 2)) errs.push('a pad crosses the middle of the screen');
  const room = Math.min(...lay.pads.flatMap((p) => p.ord.map((b) => b.w))) - EN_STYLE.ord.pad;
  if (lay.en.ord < EN_MIN) errs.push(`order words are ${lay.en.ord} px, under ${EN_MIN}`);
  for (const w of lay.ordWords) if (enWidth(w, lay.en.ord, EN_STYLE.ord) > room + 0.01) errs.push(`"${w}" at ${lay.en.ord} px is wider than its ${Math.round(room)} px button`);
  // the field between the bars and the pads: under 90 px of it and there is no battle left to watch
  const field = Math.min(...lay.pads.map((p) => p.box.y)) - (lay.arrangement.low ? top : top + GAP + VS_PAUSE);
  if (field < 60) errs.push(`only ${Math.round(field)} px of field between the pause buttons and the pads`);
  return errs;
}

/** Applies a Versus layout to the live HUD (the .vs-pad, .vs-pause and .bh-map elements). */
export function applyVersusHUD(h, opts = {}) {
  const vw = h.clientWidth || window.innerWidth, vh = h.clientHeight || window.innerHeight;
  if (!vw || !vh) return null;
  let probe = h.querySelector('.bh-safe');
  if (!probe) {
    probe = document.createElement('div');
    probe.className = 'bh-safe';
    probe.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal);';
    h.appendChild(probe);
  }
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(probe) : {};
  const num = (v) => parseFloat(v) || 0;
  const safe = { t: num(cs.paddingTop), r: num(cs.paddingRight), b: num(cs.paddingBottom), l: num(cs.paddingLeft) };
  const top = h.querySelector('.bh-top')?.getBoundingClientRect?.();
  const host = h.getBoundingClientRect?.();
  const topBar = top && host && top.height ? top.bottom - host.top : undefined;
  const k = uiScaleFor(vw, vh, TEXT_SIZES[textSize()], safe);
  const tb = Number.isFinite(topBar) && topBar > 0 && topBar < vh / 2 ? topBar / k : undefined;
  const lay = layoutVersusHUD({ W: vw / k, H: vh / k, safe: { t: safe.t / k, r: safe.r / k, b: safe.b / k, l: safe.l / k }, topBar: tb, ...opts });
  lay.k = k;
  const px = (v) => `${Math.round(v * k * 10) / 10}px`;
  const put = (n, b) => {
    if (!n || !b) return;
    const st = n.style;
    st.position = 'absolute'; st.left = px(b.x); st.top = px(b.y); st.width = px(b.w); st.height = px(b.h); st.right = 'auto'; st.bottom = 'auto';
  };
  for (const p of lay.pads) {
    const pad = h.querySelector(`.vs-pad.p${p.side + 1}`);
    if (!pad) continue;
    put(pad.querySelector('.vs-musou'), p.musou);
    pad.querySelectorAll('.vord').forEach((n, i) => put(n, p.ord[i]));
    put(h.querySelector(`.vs-pause.p${p.side + 1}`), lay.pause[p.side]);
    put(h.querySelector(`.vs-duel.p${p.side + 1}`), lay.duel[p.side]);
    h.querySelectorAll(`.vs-team.p${p.side + 1} .vs-chip`).forEach((n, i) => put(n, lay.team[p.side][i]));
    // the duel: its moves where the first orders are, its signature move where Musou is, a line of words above
    const dl = h.querySelector(`.vs-dl.p${p.side + 1}`);
    if (dl) {
      dl.querySelectorAll('.vmove').forEach((n, i) => put(n, p.ord[i]));
      put(dl.querySelector('.vs-sig'), p.musou);
      put(dl.querySelector('.vs-dl-note'), { x: p.box.x, y: p.box.y - 26, w: p.box.w, h: 22 });
    }
    // a challenge is answered on the challenged player's own side, above their pad
    const dare = h.querySelector(`.vs-dare.p${p.side + 1}`);
    if (dare) {
      const solo = lay.solo !== undefined, room = p.box.y - lay.top - 12, dw = solo ? Math.min(lay.W - 20, 360) : Math.min(lay.W / 2 - 16, Math.max(p.box.w, 300)), dh = Math.min(150, room);
      put(dare, { x: solo ? (lay.W - dw) / 2 : p.side === 0 ? p.box.x : p.box.x + p.box.w - dw, y: p.box.y - dh - 8, w: dw, h: dh });
      dare.classList.toggle('tight', dh < 132);
      // the card stands on the pad and grows upward with its words: beside a narrow pad (an open foldable, where
      // the orders are in two rows) the lines wrap, and a fixed height cut the last of them
      const ds = dare.style;
      ds.height = 'auto'; ds.minHeight = px(dh); ds.maxHeight = px(Math.min(room, 200)); ds.top = 'auto'; ds.bottom = px(lay.H - (p.box.y - 8));
    }
  }
  // where each side's row under the portrait ends (the words "Flanked" and "Routed" stand beside it)
  for (const side of lay.solo === undefined ? [0, 1] : []) {
    const last = (lay.team[side].length ? lay.team[side][lay.team[side].length - 1] : lay.duel[side]);
    const edge = side === 0 ? last.x + last.w - lay.safe.l : lay.W - lay.safe.r - last.x;
    h.style.setProperty(`--vs-row${side + 1}`, px(edge + 8));
  }
  h.style.setProperty('--vs-top', px(lay.top));
  const mapEl = h.querySelector('.bh-map');
  put(mapEl, lay.map);
  if (mapEl) mapEl.style.visibility = lay.map ? '' : 'hidden';
  h.style.setProperty('--en-ord', px(lay.en.ord));
  h.style.setProperty('--vs-ow', px(lay.arrangement.ow));
  h.style.setProperty('--vs-mus', px(lay.arrangement.mus));
  h.classList.add('laid');
  h.classList.toggle('hud-fallback', !!lay.fallback);
  h.classList.toggle('vs-turn', !!lay.turn);
  h.classList.toggle('vs-low', !!lay.arrangement.low);
  return lay;
}
