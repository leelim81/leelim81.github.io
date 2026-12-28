// Everything officers say outside the story scenes (docs/VOICES.md). Fetched after the title, not at the start.
import a from './voices_a.js';
import b from './voices_b.js';
import c from './voices_c.js';
import d from './voices_d.js';
import e from './voices_e.js';
import f from './voices_f.js';
import ea from './envoys_a.js'; // (and what the same officers say as envoys, spies, and lords: js/envoys.js)
import eb from './envoys_b.js';
import ec from './envoys_c.js';
import ed from './envoys_d.js';
import ee from './envoys_e.js';
import ef from './envoys_f.js';
import own from './advice.js'; // (and as the adviser: js/adviser.js)
import ga from './gifts_a.js'; // (and with a treasure in their hands: js/finds.js)
import gb from './gifts_b.js';
import gc from './gifts_c.js';
import lords from './guests_lords.js'; // (and who changes sides alone, and before whom: js/defect.js)
import guests from './guests_own.js';
import nGifts from './natures_gifts.js';
import nGuests from './natures_guests.js';
import nLords from './natures_lords.js';
import nHouses from './natures_houses.js'; // (and when a house has fallen: js/prize.js)
import houses from './houses_own.js';
import nSlain from './natures_slain.js'; // (and when a messenger is put to death: js/envoys.js)
import slain from './slain_lords.js';
import advice from './natures_advice.js';
import affairs from './natures_affairs.js';
import envoys from './natures_envoys.js';
import pairs from './pairs.js';
import meet from './pairs_envoys.js';
export { default as BATTLE } from './natures_battle.js';
export const PAIRS = [...pairs, ...meet];
// (several files may hold words for one moment: they are laid together, and none hides another)
const lay = (...books) => { const out = {}; for (const b of books) for (const [k, v] of Object.entries(b)) { const at = (out[k] ||= {}); for (const [m, l] of Object.entries(v)) at[m] = at[m] ? [...at[m], ...l] : l; } return out; };
export const AFFAIRS = lay(affairs, envoys, advice, nGifts, nGuests, nLords, nHouses, nSlain);
export const OWN = lay(a, b, c, d, e, f, ea, eb, ec, ed, ee, ef, own, ga, gb, gc, lords, guests, houses, slain);
