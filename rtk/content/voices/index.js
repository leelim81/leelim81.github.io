// Everything officers say outside the story scenes (docs/VOICES.md). Fetched after the title, not at the start.
import a from './voices_a.js';
import b from './voices_b.js';
import c from './voices_c.js';
import d from './voices_d.js';
import e from './voices_e.js';
import f from './voices_f.js';
import affairs from './natures_affairs.js';
import envoys from './natures_envoys.js';
export { default as BATTLE } from './natures_battle.js';
export { default as PAIRS } from './pairs.js';
export const AFFAIRS = { ...affairs, ...envoys };
export const OWN = { ...a, ...b, ...c, ...d, ...e, ...f };
