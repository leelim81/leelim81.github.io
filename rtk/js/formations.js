// Battle formations (陣形). Chosen before a battle; they shape the ranks, change the army's stats and
// form a rock-paper-scissors cycle: Arrowhead breaks Square, Square holds Crane Wing, Crane Wing
// envelops Arrowhead. Fish Scale is the balanced choice that charges the musou gauge faster.
// flankDef scales the extra damage the formation takes from the side and rear (Square has no flank, an
// Arrowhead is all flank); flankAtk scales the extra damage its own troops deal when they get around.
import { TROOPS } from './troops.js';

export const FORMATIONS = {
  wedge: { id: 'wedge', zh: '鋒矢', name: 'Arrowhead', atk: 1.18, def: 0.88, speed: 1.12, musou: 1, flankDef: 1.3, beats: 'square', desc: 'A spearhead that punches through. +Attack, +Speed, −Defence. Weak to attacks from the side and rear.' },
  crane: { id: 'crane', zh: '鶴翼', name: 'Crane Wing', atk: 1.06, def: 1.0, speed: 1.0, musou: 1, flankAtk: 1.35, beats: 'wedge', desc: 'Wide wings that close around a charge. Side and rear attacks hit harder.' },
  square: { id: 'square', zh: '方圓', name: 'Square', atk: 0.9, def: 1.28, speed: 0.86, musou: 1, arrowDef: 0.6, flankDef: 0.35, beats: 'crane', desc: 'A ring of shields facing every way. +Defence, arrows glance off, hard to flank, −Speed.' },
  scale: { id: 'scale', zh: '魚鱗', name: 'Fish Scale', atk: 1.04, def: 1.04, speed: 1.0, musou: 1.35, beats: null, desc: 'Layered, balanced ranks. Musou gauge fills 35% faster.' },
};
export const FORM_IDS = Object.keys(FORMATIONS);
// what each formation does, in a few words for its button on the pre-battle panel (the full text is its desc)
export const FORM_FX = { wedge: '+Atk +Speed', crane: 'Wings flank', square: '+Def, stops arrows', scale: 'Faster musou' };
export const form = (id) => FORMATIONS[id] || FORMATIONS.scale;

// damage multiplier for an attacker in formation f against defender formation g
export function formMult(f, g) {
  if (form(f).beats === g) return 1.25;
  if (form(g).beats === f) return 0.82;
  return 1;
}

export function formAdvantage(f, g) {
  const m = formMult(f, g);
  return m > 1 ? { t: 'Advantage', c: 'good' } : m < 1 ? { t: 'Disadvantage', c: 'bad' } : { t: 'Even', c: 'even' };
}

// what a troop type prefers when nothing else is known
const PREF = { cavalry: 'wedge', beast: 'wedge', sword: 'wedge', spear: 'crane', shield: 'square', archer: 'square', taoist: 'scale' };
export const defaultForm = (type) => PREF[type] || 'scale';

// AI choice. `smart` (0..1) is the chance it reads and counters the opponent's formation.
export function aiForm(type, enemyForm, smart = 0.4) {
  if (enemyForm && Math.random() < smart) {
    const counter = FORM_IDS.find((id) => FORMATIONS[id].beats === enemyForm);
    if (counter) return counter;
  }
  return Math.random() < 0.65 ? defaultForm(type) : FORM_IDS[(Math.random() * FORM_IDS.length) | 0];
}

// ---- scouting (intelligence) ----
// Chance the scouts' report of the enemy formation is right: 60% between equals, +/- about 1.4% per INT point
// of difference, from 25% (pure guess among four) up to 95%.
export const scoutAccuracy = (myInt, theirInt) => Math.max(0.25, Math.min(0.95, 0.6 + (myInt - theirInt) / 70));
// The report: the truth with probability p, otherwise a plausible wrong formation.
export function scoutReport(actual, p, rnd = Math.random) {
  if (rnd() < p) return actual;
  const others = FORM_IDS.filter((f) => f !== actual);
  return others[Math.floor(rnd() * others.length)];
}
// How many of the opponent's past formations an officer can recall (INT 47: 1 … INT 95: 5).
// In single player the opponent is an AI officer; in multiplayer it is the other player's own choices.
export const historyDepth = (int) => Math.max(0, Math.min(6, Math.floor((int - 35) / 12)));
// Most used formation in a history list (latest wins ties).
export function habit(hist) {
  if (!hist?.length) return null;
  const n = {};
  let best = null;
  for (let i = hist.length - 1; i >= 0; i--) { const f = hist[i]; n[f] = (n[f] || 0) + 1; if (!best || n[f] > n[best]) best = f; }
  return best;
}

// Slot offsets for unit i of `count`: returns [fx (forward of the anchor), fz (sideways)].
export function slots(count, typeId, f) {
  const T = TROOPS[typeId] || TROOPS.spear;
  const sp = T.id === 'beast' ? 4.2 : T.mount ? 2.5 : 1.6;
  const out = [];
  if (f === 'wedge') {
    // rows widen from the tip: 1, 3, 5, ...; the tip is furthest forward
    const rowsW = [];
    for (let n = 0, r = 0; n < count; r++) { const w = Math.min(2 * r + 1, count - n); rowsW.push(w); n += w; }
    rowsW.forEach((w, row) => {
      for (let c = 0; c < w; c++) out.push([4 + (rowsW.length - 1 - row) * sp * 0.75, (c - (w - 1) / 2) * sp * 0.85]);
    });
    return out;
  }
  if (f === 'crane') {
    // a shallow V opening toward the enemy, three ranks deep
    const ranks = 3, per = Math.ceil(count / ranks);
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / per), c = i % per;
      const z = (c - (per - 1) / 2) * sp * 1.05;
      out.push([4 + Math.abs(z) * 0.45 + (ranks - 1 - r) * sp * 0.8, z]);
    }
    return out;
  }
  if (f === 'square') {
    // hollow square: perimeter first, then fill
    const side = Math.max(2, Math.ceil(Math.sqrt(count)));
    const cells = [];
    for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) {
      const edge = Math.min(r, c, side - 1 - r, side - 1 - c);
      cells.push([edge, r, c]);
    }
    cells.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < count; i++) {
      const [, r, c] = cells[i];
      out.push([4 + (side - 1 - r) * sp * 0.9, (c - (side - 1) / 2) * sp * 0.9]);
    }
    return out;
  }
  // scale (default): staggered block
  const cols = Math.max(1, Math.ceil(Math.sqrt(count * (T.mount ? 0.8 : 1.6))));
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    out.push([4 + (rows - 1 - r) * sp, (c - (cols - 1) / 2 + (r % 2 ? 0.5 : 0)) * sp]);
  }
  return out;
}
