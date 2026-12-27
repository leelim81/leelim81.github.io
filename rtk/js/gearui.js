// The treasury 寶: every treasure of the player's in one list, with who carries it, and two taps to move one.
//
//   treasury(app)          the list (Domestic Affairs). Tap a treasure, tap an officer: it is theirs.
//   giveTo(app, item)      who carries it from now on? Every officer, with what it would do for them, or the treasury.
//   takeFor(app, officer)  the other way round, from an officer's page: which treasure do they take up?
//
// It costs no order. An officer on the march or on an errand keeps what they carry until they are back
// (Game.gearStays), and their row says so. The rules are in js/game.js: treasures, equip.
import { game, GEN, ITEM } from './game.js';
import { gearMark, gearBonusText, gearGoodFor, gearGain } from './gear.js';
import { portrait } from './portraits.js';
import { Audio } from './audio.js';
import { esc } from './util.js';
import { the } from './itemname.js';

const AWAY = { march: 'On the march', errand: 'On an errand' };

// One treasure: its seal, its name and bonus, what it is good for (or what it would do for the officer `to`), and who has it.
function row({ item, id }, to) {
  const it = ITEM[item], away = id && AWAY[game.gearStays(id)];
  const who = id ? `<img src="${portrait(GEN[id])}" alt=""><i>${esc(GEN[id].name)}${away ? `<small>${away}</small>` : ''}</i>` : '<b class="zh">寶</b><i>In the treasury</i>';
  return `<button class="gr" data-i="${item}" ${away ? 'disabled' : ''}><b class="gdot zh">${gearMark(it)}</b>
    <span class="gr-t"><em>${esc(it.name)}</em> <strong>${gearBonusText(it)}</strong><small>${to && it.stat !== 'speed' ? gearGain(GEN[to], game.st(to), it) : gearGoodFor(it)}</small></span>
    <span class="gr-who${id ? '' : ' store'}">${who}</span></button>`;
}

/** Who carries `item` from now on? Resolves to the receipt (Game.equip), or null if nothing changed. */
export async function giveTo(app, item) {
  const now = game.treasures().find((x) => x.item === item);
  if (!now) return null;
  const it = ITEM[item], p = game.s.player, list = game.gensOf(p);
  const id = await app.pickGen(`Who carries ${esc(the(it.name))}?`, list, null,
    (x) => (x === now.id ? '<span class="vtag even">Carries it</span>' : gearGain(GEN[x], game.st(x), it)),
    { on: now.id, also: now.id ? { label: 'To the treasury', v: '' } : null });
  if (id === null || id === now.id) return null;
  return game.equip(item, id || null);
}

/** Which treasure does the officer take up? Resolves to the receipt, or null. */
export function takeFor(app, id) {
  return new Promise((res) => {
    const list = game.treasures().filter((x) => x.id !== id);
    const m = app.modal(`<h2>A treasure for ${esc(GEN[id].name)}</h2>
      <div class="grs scroll">${list.map((x) => row(x, id)).join('')}</div>
      <div class="row"><button class="btn ghost">Cancel</button></div>`, 'gearp', { dismiss: true, onClose: () => res(null) });
    m.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (!b.dataset.i) { Audio.sfx('close'); m.close(); return; }
      const r = game.equip(b.dataset.i, id);
      Audio.sfx(r.ok ? 'edict' : 'cancel');
      res(r);
      m.close();
    });
  });
}

/** The list of all of them. `scene(r)`: how a treasure first given out is celebrated. Resolves to the last receipt, or null. */
export function treasury(app, scene = null) {
  return new Promise((res) => {
    let last = null, busy = false;
    const m = app.modal(`<h2><span class="zh">寶</span>Treasury</h2>
      <div class="grs scroll"></div>
      <p class="gr-note" role="status">Tap a treasure to choose who carries it. It costs no order.</p>
      <div class="row"><button class="btn primary">Close</button></div>`, 'gearp', { dismiss: true, onClose: () => res(last) });
    const box = m.querySelector('.grs'), note = m.querySelector('.gr-note');
    const draw = (moved) => {
      const top = box.scrollTop;
      box.innerHTML = game.treasures().map((x) => row(x)).join('');
      box.scrollTop = top;
      if (moved) box.querySelector(`[data-i="${moved}"]`)?.classList.add('moved');
    };
    draw();
    m.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || busy) return;
      if (!b.dataset.i) { Audio.sfx('close'); m.close(); return; }
      busy = true;
      Audio.sfx('click');
      try {
        const r = await giveTo(app, b.dataset.i);
        if (!r) return;
        last = r;
        if (r.ok && r.id && !r.from && scene) await scene(r);
        Audio.sfx(r.ok ? 'edict' : 'cancel');
        note.textContent = r.msg;
        draw(b.dataset.i);
      } finally { busy = false; }
    });
  });
}
