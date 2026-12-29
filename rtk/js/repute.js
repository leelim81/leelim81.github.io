// 仁威 What a lord's name does for them. Two scores follow a player (`s.rep`, one for each lord in Warlords): 仁 Virtue
// and 威 Dread, 0 to 100. Each has four ranks, one at every STEPS, and every rank adds the same again to each thing it
// touches. The rules read `powers`, the screens read `effects`, and both come from the one table below, so what a panel
// promises is what happens. docs/GDD.md 6.13 has the table and the reasons.
//
//   Virtue is given: grain, loyalty, talent, allies, and the wounded who find their way home.
//   Dread is taken: taxes, levies, walls, drill, and men who go into battle afraid. It costs hearts, it fades, and it
//   draws the other lords: the more a name is feared, the sooner they march on it (js/warview.js).
//
// 獨夫 Dread has a fifth rank, at 100: the Enemy of All, who stands against the world (`king` in the code). Only a lord who has had a messenger put to death (`rep.slain`,
// js/envoys.js `slay`) can come to it, and nobody comes back from it: Virtue is 0 for good, no lord will be their ally,
// and every computer lord turns on them. There may be more than one.
//
// A lord the computer leads has no name of this kind (Game.repute gives them NOBODY).

export const STEPS = [20, 40, 60, 80];
export const TOP = 100; // 獨夫 the Enemy of All
export const SIDES = { virtue: { zh: '仁', name: 'Virtue' }, dread: { zh: '威', name: 'Dread' } };
export const rankAt = (v, side) => STEPS.filter((x) => (v || 0) >= x).length + (side === 'dread' && v >= TOP ? 1 : 0);
/** The score at which the next rank comes, or null at the top. */
export const nextAt = (v) => STEPS.find((x) => (v || 0) < x) ?? null;
/**
 * What the realm calls each level of the two, by rank. The ends face each other: 歸心, from the last line of Cao Cao's
 * Short Song (周公吐哺，天下歸心, "all under heaven gives its heart"), and 獨夫, the ruler whom everybody has left.
 */
export const LEVELS = {
  virtue: [
    { zh: '失信', name: 'Distrusted' }, { zh: '誠信', name: 'Honest' }, { zh: '賢明', name: 'Just' },
    { zh: '仁厚', name: 'Benevolent' }, { zh: '歸心', name: 'Beloved of All' },
  ],
  dread: [
    { zh: '無威', name: 'Not feared' }, { zh: '威嚴', name: 'Stern' }, { zh: '可畏', name: 'Feared' },
    { zh: '冷血', name: 'Ruthless' }, { zh: '暴君', name: 'Tyrant' }, { zh: '獨夫', name: 'Enemy of All' },
  ],
};
export const levelOf = (rep, side = 'dread') => LEVELS[side][rankAt(rep?.[side], side)];
export const isKing = (rep) => (rep?.dread || 0) >= TOP;
/** What `d` = { virtue, dread } comes to for the name `rep`: the change to each, within the rules above. */
export function moved(rep, d) {
  const v = rep?.virtue || 0, w = rep?.dread || 0, to = (x, n, top) => Math.max(0, Math.min(top, x + Math.round(n || 0)));
  if (isKing(rep)) return { virtue: 0, dread: 0 }; // (there is no way back)
  const dread = to(w, d.dread, rep?.slain ? TOP : Math.max(w, TOP - 1));
  return { virtue: dread >= TOP ? -v : to(v, d.virtue, 100) - v, dread: dread - w };
}

// for each rank
const V = { harvest: 0.05, medal: 3, feast: 1, search: 0.06, volunteers: 0.1, ally: 0.03, home: 0.05 };
const D = { tax: 0.05, levy: 0.1, walls: 0.1, drill: 0.08, strain: 1, hush: 0.25, fear: 0.04, draw: 0.1, gates: 0.05 };
/** Where the loyalty of such a lord's officers rests: nobody loves them, and nobody dares to leave. */
const COWED = 35;

/** Where the loyalty of a player's officers comes to rest: it moves a point a week towards this. */
export const restAt = (rep) => (isKing(rep) ? COWED : Math.max(20, Math.min(90, 50 + (rep?.virtue || 0) * 0.35 - Math.max(0, (rep?.dread || 0) - 30) * 0.3)));

/** What is left of a name when the next chapter of the path begins: half of what was earned (or lost) in this one. */
export const START = { virtue: 20, dread: 0 };
export const goesOn = (rep) => ({ virtue: START.virtue + Math.round(((rep?.virtue ?? START.virtue) - START.virtue) / 2), dread: Math.round((rep?.dread || 0) / 2) });

/** What a name is worth in each affair. `rep`: { virtue, dread }, or nothing for a side without one. */
export function powers(rep) {
  const v = rankAt(rep?.virtue), d = rankAt(rep?.dread, 'dread'), out = { v, d, king: isKing(rep) };
  for (const k in V) out[k] = V[k] * v;
  for (const k in D) out[k] = D[k] * d;
  out.cheer = out.feast - d; // (a banquet under a dreaded lord: they drink with one eye on the door)
  return out;
}
export const NOBODY = Object.freeze(powers(null));

const pc = (x) => Math.round(x * 100);
/**
 * The table of a side for the panel, at rank `n`: [{ zh, name, text, bad }]. `text` says what it comes to; `bad` marks
 * what it costs. A rank of 0 gives the first rank's words (the panel shows them as still to come).
 */
export function effects(side, n) {
  const r = Math.max(1, n), k = side === 'virtue' ? V : D, x = (key) => pc(k[key] * r);
  return side === 'virtue' ? [
    { zh: '糧', name: 'Harvest', text: `+${x('harvest')}% food each week` },
    { zh: '賞', name: 'Medals', text: `+${k.medal * r} more loyalty` },
    { zh: '宴', name: 'Banquets', text: `+${k.feast * r} more loyalty for each guest` },
    { zh: '探', name: 'Searches', text: `+${x('search')}% to find an officer, +${x('volunteers')}% volunteers` },
    { zh: '盟', name: 'Alliances', text: `+${x('ally')}% to be accepted` },
    { zh: '歸', name: 'The wounded', text: `${x('home')}% of your fallen come back` },
  ] : [
    { zh: '稅', name: 'Taxes', text: `+${x('tax')}% gold each week` },
    { zh: '徵', name: 'Levies', text: `+${x('levy')}% men for the same gold` },
    { zh: '城', name: 'Walls', text: `${x('walls')}% cheaper` },
    { zh: '練', name: 'Drill', text: `+${x('drill')}% XP, −${k.strain * r} loyalty` },
    { zh: '戰', name: 'Battles', text: `enemy morale −${x('fear')}%` },
    { zh: '關', name: 'Gates', text: `open if you outnumber them ${Math.round(1 / (k.gates * r))} to 1` },
    { zh: '宴', name: 'Banquets', text: `−${r} loyalty for each guest`, bad: true },
    { zh: '敵', name: 'Other lords', text: r > STEPS.length ? 'every one is your enemy' : `march on you ${x('draw')}% more readily`, bad: true },
  ];
}

/**
 * A line of news kept in a save from before December 28, when the last level of Dread had another name, as the game says it now
 * (a save holds the words themselves, and the Chinese book knows only today's).
 */
export const renamed = (t) => (typeof t !== 'string' ? t : t.replace(/: every lord wants to bring down a Dread King\.$/, '. The call to arms is one line long: all under heaven shall strike you down.')
  .replace(/^No Dread King is left\. The computer lords go their own ways again\.$/, 'The Enemy of All has fallen, and the lords go their own ways again.')
  .replace(/\ba Dread King\b/g, 'the Enemy of All'));

/**
 * The words of a save, with two daughters under the names they have since December 29: history never wrote down what Lü Bu's
 * daughter and Zhang Fei's were called, and the names they had here before were another company's. (Their ids stay as they were,
 * `lulingqi` and `xingcai`: saves, voices, and pictures go by them.)
 */
export const newNames = (t) => t.replace(/\bLu Lingqi\b/g, 'Lu Hongying').replace(/\b(?:Zhang )?Xingcai\b/g, 'Zhang Xingyue');

/** What a side of the name did, for the eye: { side, text, bad } (`bad`: something lost, drawn with a broken edge). Every screen that shows one draws it with nameTag. */
export const did = (side, text, bad = false) => ({ side, text, bad });
const safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const nameTag = (x, cls = '') => `<span class="nm-tag ${x.side}${x.bad ? ' bad' : ''}${cls ? ' ' + cls : ''}"><b class="zh">${SIDES[x.side].zh}</b><span>${safe(x.text)}</span></span>`;
export const nameTags = (list, cls) => (list?.length ? list.map((x) => nameTag(x, cls)).join('') : '');

/**
 * One throw that the name may have decided. `p`: the chance with it; `parts`: { virtue, dread }, what each side of the name
 * adds to it. { yes, by }: `by` is the side without which it would have gone the other way, or null.
 */
export function swing(p, parts, roll = Math.random()) {
  const yes = roll < p;
  const by = ['virtue', 'dread'].filter((k) => (parts?.[k] || 0) * (yes ? 1 : -1) > 0).sort((a, b) => Math.abs(parts[b]) - Math.abs(parts[a]))
    .find((k) => (roll < p - parts[k]) !== yes) || null;
  return { yes, by };
}

/** Two orders that shape the name itself: one of each a week. */
export const RELIEF = { food: 40, virtue: 5, dread: -3 };
export const LAW = { dread: 8, virtue: -3 };
/** And what no lord does: a messenger put to death (js/envoys.js `slay`). `hearts`: what it costs with every righteous and kind officer. */
export const SLAY = { dread: 40, virtue: -20, hearts: 10 };
