// The demo's word about the full game: a card that says what the full game adds, with a button to its Steam
// page when the desktop app can open one (js/edition.js).
import { Audio } from './audio.js';
import { esc } from './util.js';
import { canOpenStore, openStore } from './edition.js';

export const FULL_GAME = 'All three paths, Wei, Shu, and Wu: twenty-five chapters, from the Peach Garden to the Wuzhang Plains, and Warlords for two to four lords on one map.';

/** Shows the card; resolves when it closes. `lead` says what was asked for (for example, a chapter's name). */
export function fullGameCard(app, lead) {
  return new Promise((res) => {
    const store = canOpenStore();
    const m = app.modal(`<h2><span class="zh">全</span>In the full game</h2>
      <p class="demo-lead">${esc(lead)}</p>
      <p>${esc(FULL_GAME)}</p>
      <div class="row">${store ? '<button class="btn ghost" data-a="close">Not now</button><button class="btn primary" data-a="store">View on Steam</button>' : '<button class="btn primary" data-a="close">Close</button>'}</div>`, 'demo-card', { dismiss: true, onClose: res });
    const done = () => m.close();
    m.querySelector('[data-a=close]').addEventListener('click', () => { Audio.sfx('close'); done(); });
    m.querySelector('[data-a=store]')?.addEventListener('click', () => { Audio.sfx('confirm'); openStore(); done(); });
  });
}
