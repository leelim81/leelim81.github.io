// 危 A side with a handful of men left, or none, and nowhere to fall back to (Game.overrun): the game offers to settle the
// battle at once. The numbers decide that, so it is lost, and the card says so (Game.hopeless); on the field an officer
// such as Lu Bu can still hold a wall alone. Against the computer it is a card of its own (js/app.js). Between two players
// the choice is the defender's alone, a button on their own plan (js/lords.js, `planCard`, on one device and online): the
// attacker is never asked.
import { game, GEN, CITY } from './game.js';
import { esc } from './util.js';

/** The road home is cut, and the army may still slip away (Game.cutOff; the share is CUT_LOSS there). */
export const CUT = 'The road home is cut. A retreat goes through enemy land and costs a quarter of the men.';
/** What the choice comes to. */
export const SURE = 'An auto battle is sure to be lost. A fight might not be.';
/** How many are left, and how many come. `D` from Game.overrun. */
export function standWords(e, D) {
  const wall = e.kind === 'siege' && D.k === 1, town = wall && esc(CITY[e.city].name), me = esc(GEN[D.me].name), foe = esc(GEN[D.foe].name);
  const left = wall ? (D.men === 0 ? `No men are left to defend ${town}. <b>${foe}</b> has ${D.foes}.` : D.men === 1 ? `Only one man is left to defend ${town}. <b>${foe}</b> has ${D.foes}.` : `Only ${D.men} men are left to defend ${town}. <b>${foe}</b> has ${D.foes}.`)
    : D.men === 0 ? `<b>${me}</b> has no men left. <b>${foe}</b> has ${D.foes}.` : D.men === 1 ? `<b>${me}</b> has only one man left. <b>${foe}</b> has ${D.foes}.` : `<b>${me}</b> has only ${D.men} men left. <b>${foe}</b> has ${D.foes}.`;
  return `${left} ${wall ? 'There is nowhere to retreat to.' : 'No road leads home from here.'}`;
}
/** `D` from Game.overrun. Resolves to true for the automatic battle, false to fight it. */
export function lastStand(app, e, D) {
  const wall = e.kind === 'siege' && D.k === 1, town = wall && esc(CITY[e.city].name);
  return app.ask(`<span class="zh">危</span>${wall ? `The last defenders of ${town}` : 'No way out'}`,
    `<p>${standWords(e, D)}</p><p>${SURE}</p>`,
    [{ label: '<span class="zh">速</span>Auto battle', v: true }, { label: '<span class="zh">戰</span>Fight', v: false, cls: 'primary' }]);
}
