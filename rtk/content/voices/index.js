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
import advice from './natures_advice.js';
import affairs from './natures_affairs.js';
import envoys from './natures_envoys.js';
import pairs from './pairs.js';
import meet from './pairs_envoys.js';
export { default as BATTLE } from './natures_battle.js';
export const PAIRS = [...pairs, ...meet];
export const AFFAIRS = { ...affairs, ...envoys, ...advice };
export const OWN = { ...a, ...b, ...c, ...d, ...e, ...f };
for (const book of [{ ...ea, ...eb, ...ec, ...ed, ...ee, ...ef }, own]) for (const [id, v] of Object.entries(book)) OWN[id] = { ...OWN[id], ...v };
