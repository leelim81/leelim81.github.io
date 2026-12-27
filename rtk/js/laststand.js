// 危 A side with a handful of men left, or none, and nowhere to fall back to (Game.overrun): the game offers to settle the
// battle at once. (An officer such as Lu Bu can still hold a wall alone, so the card does not say who will win.) In a
// chapter, and at every table of Warlords (js/app.js, js/lords.js, js/online.js).
import { game, GEN, CITY } from './game.js';
import { esc } from './util.js';

/** `D` from Game.overrun. Resolves to true for the automatic battle, false to fight it. (`secs`, online: automatic after so long) */
export function lastStand(app, e, D, secs = 0) {
  const wall = e.kind === 'siege' && D.k === 1, town = wall && esc(CITY[e.city].name), me = esc(GEN[D.me].name), foe = esc(GEN[D.foe].name);
  const left = wall ? (D.men === 0 ? `No men are left to defend ${town}. <b>${foe}</b> has ${D.foes}.` : D.men === 1 ? `Only one man is left to defend ${town}. <b>${foe}</b> has ${D.foes}.` : `Only ${D.men} men are left to defend ${town}. <b>${foe}</b> has ${D.foes}.`)
    : D.men === 0 ? `<b>${me}</b> has no men left. <b>${foe}</b> has ${D.foes}.` : D.men === 1 ? `<b>${me}</b> has only one man left. <b>${foe}</b> has ${D.foes}.` : `<b>${me}</b> has only ${D.men} men left. <b>${foe}</b> has ${D.foes}.`;
  return app.ask(`<span class="zh">危</span>${wall ? `The last defenders of ${town}` : 'No way out'}`,
    `<p>${left} ${wall ? 'There is nowhere to retreat to.' : 'No road leads home from here.'}</p><p>An auto battle settles it at once.</p>`,
    [{ label: '<span class="zh">戰</span>Fight', v: false }, { label: '<span class="zh">速</span>Auto battle', v: true, cls: 'primary' }], secs);
}
