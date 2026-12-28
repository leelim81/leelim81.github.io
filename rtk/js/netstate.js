// Online play, the part with no network and no screen in it (js/online.js uses it; tools/online-check.mjs tests it):
//
//   plain, diff, patch    the game's whole state is about 24 KB of JSON, and what changes in a moment is a few hundred
//                         bytes: the host sends the changes, and everyone's copy stays the same as the host's
//   mergeCouncils         the lords give their orders at the same time, each on a copy of the week; the copies' changes
//                         are laid over the week they all began from
//   pack, unpack          a snapshot, compressed to text a database can hold
//   cleanName, cleanChat  what a person typed, fit to be shown to others
//   tame                  what came from another device, with nothing in it a page would run
//
// Everything that comes from another device passes through `tame` before the game sees it.

// ---------------------------------------------------------------------------------------------------------------
// the state, and what changed in it

/** A copy of `o` as plain JSON data, its fractions rounded (an army's place on the road needs five places, not 17). */
export function plain(o) {
  return JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e5) / 1e5 : v)));
}
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// a list whose members have ids (the armies) is compared member by member, whatever their order
const keyed = (a) => a.length > 0 && a.every((x) => isObj(x) && x.id != null);

/**
 * What turns `a` into `b` (both plain data): a list of [path, value] to set and [path] to delete. A path is a list of
 * keys; '#7' in it is the member of a list whose id is 7.
 */
export function diff(a, b, path = [], out = []) {
  if (a === b) return out;
  if (isObj(a) && isObj(b)) {
    for (const k of Object.keys(a)) if (!has(b, k)) out.push([[...path, k]]);
    for (const k of Object.keys(b)) if (!has(a, k)) out.push([[...path, k], b[k]]); else diff(a[k], b[k], [...path, k], out);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if ((keyed(a) || !a.length) && (keyed(b) || !b.length)) {
      const A = new Map(a.map((x) => [String(x.id), x])), B = new Map(b.map((x) => [String(x.id), x]));
      for (const k of A.keys()) if (!B.has(k)) out.push([[...path, `#${k}`]]);
      for (const [k, x] of B) if (!A.has(k)) out.push([[...path, `#${k}`], x]); else diff(A.get(k), x, [...path, `#${k}`], out);
      return out;
    }
    if (a.length === b.length && a.some((x) => x && typeof x === 'object')) { b.forEach((x, i) => diff(a[i], x, [...path, i], out)); return out; }
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push([path, b]);
    return out;
  }
  out.push([path, b]);
  return out;
}

const NEVER = new Set(['__proto__', 'constructor', 'prototype']);
const at = (x, k) => (Array.isArray(x) && typeof k === 'string' && k[0] === '#' ? x.find((y) => String(y?.id) === k.slice(1)) : has(x, k) ? x[k] : undefined);
/** Lay the changes `ops` (from `diff`) over `o`, in place. A change whose place is gone is passed over. */
export function patch(o, ops) {
  for (const op of ops || []) {
    const [p, v] = op;
    if (!Array.isArray(p) || !p.length || p.some((k) => (typeof k !== 'string' && !Number.isInteger(k)) || NEVER.has(k))) continue;
    let x = o;
    for (let i = 0; i < p.length - 1 && x && typeof x === 'object'; i++) x = at(x, p[i]);
    if (!x || typeof x !== 'object') continue;
    const k = p[p.length - 1], gone = op.length < 2;
    if (Array.isArray(x) && typeof k === 'string') {
      if (k[0] !== '#') continue;
      const i = x.findIndex((y) => String(y?.id) === k.slice(1));
      if (gone) { if (i >= 0) x.splice(i, 1); } else if (i >= 0) x[i] = structuredClone(v); else x.push(structuredClone(v));
    } else if (gone) delete x[k];
    else x[k] = v && typeof v === 'object' ? structuredClone(v) : v;
  }
  return o;
}

/** What of the state belongs to the lord seated (js/game.js SEAT_KEYS): in a plain copy, seat 0's own. */
export const LEDGER = ['gold', 'food', 'orders', 'hungry', 'rep', 'treasury', 'stats', 'domesticWeek', 'odds', 'lantern', 'talkWeek', 'gifted', 'sought', 'prizes'];
// what no council changes: the clock, who is at the table, and how the game was agreed
const FIXED = new Set(['v', 'day', 'wk', 'week', 'year', 'over', 'overText', 'lt', 'lordsCfg', 'rivals', 'seat', 'player', 'facs', 'savedAt', 'difficulty', 'scenario',
  'rel', 'pacts', 'hold', 'broke', 'wary', 'cold', 'offers', 'deeds', 'wars', 'finds']); // (alliances and errands: settled as the week begins, js/envoys.js; who is at war with whom, js/warview.js)

/**
 * The game as it stands, as plain data with seat 0's ledger in it (so two devices with different lords seated write
 * the same thing). The seat's own waiting copy of that ledger is left out: it is stale while the lord is seated.
 */
export function plainState(game) {
  const o = plain(game.s), home = o.seat;
  if (home) { // (as Game.sit does it, on the copy: nothing in the game itself moves)
    for (const k of LEDGER) { if (k in o) o.lords[home][k] = o[k]; if (k in o.lords[0]) o[k] = o.lords[0][k]; else delete o[k]; }
    o.seat = 0;
    o.player = o.lords[0].fac;
  }
  delete o.savedAt;
  if (o.lords?.[0]) for (const k of LEDGER) delete o.lords[0][k];
  return o;
}

// May the lord in `seat` change this town, officer, or army? Theirs, nobody's, and their captives: never what is another side's.
function theirs(k, id, base, seat, v) {
  const fac = base.lords?.[seat]?.fac;
  if (k === 'armies') { const a = (base.armies || []).find((y) => `#${y.id}` === id); return a ? a.fac === fac : v?.fac === fac; }
  const x = base[k]?.[id];
  if (!x) return false;
  if (k === 'cities') return !x.owner || x.owner === fac;
  if (x.status === 'guest') return x.plea?.to === fac; // (he stands before one lord, who answers him: js/defect.js)
  return !x.faction || x.faction === fac || x.captor === fac || x.status === 'hidden' || !base.facs?.[x.faction];
}

/**
 * One week from several councils. `base` is the week they all began from (plainState), `sent` what each lord did with
 * it: [{ seat, ops, sealed, deeds }], ops being the changes of their own copy, sealed the marches kept under seal, and
 * deeds the errands (js/envoys.js). A lord
 * may change their own ledger, their towns, and their officers; the clock and the other lords' ledgers are not theirs.
 * Two lords who turned up the same treasure in the same week: the first seat keeps it. Two who took on the same officer:
 * the last seat keeps them, and `tell(lord, officer, side)` lets the other know.
 */
export function mergeCouncils(base, sent, tell = null) {
  const o = structuredClone(base), list = [...sent].sort((a, b) => a.seat - b.seat);
  let next = o.nextId || 1;
  const gone = new Set(); // (treasures on the road with an envoy)
  const took = new Map(), lost = []; // (officers taken on this week, and by whom)
  for (const { seat, ops, sealed, deeds } of list) {
    // whoever was close to an officer put to death remembers whose order it was (Game.actExecute), whomever they serve
    const fac = base.lords?.[seat]?.fac, slain = (id) => typeof id === 'string' && !!fac && (base.gens?.[id]?.captor === fac || (base.gens?.[id]?.status === 'guest' && base.gens[id].plea?.to === fac));
    // (the memory is kept lord by lord, js/grudge.js: a lord writes his own name and nobody else's, and only over somebody he held)
    const mourners = [];
    const mine = (ops || []).filter((op) => {
      const [p, v] = op;
      if (!Array.isArray(p)) return false;
      const k = p[0];
      if (k === 'gens' && p[2] === 'blood') {
        const dead = p.length === 3 ? v?.[fac] : p[3] === fac && p.length === 4 ? v : null;
        if (slain(dead) && base.gens?.[p[1]]) mourners.push([p[1], dead]);
        return false;
      }
      if (FIXED.has(k)) return false;
      if (LEDGER.includes(k)) return seat === 0;
      if (k === 'lords') return p[1] === seat && p.length > 2 && p[2] !== 'fac' && p[2] !== 'fell' && p[2] !== 'out';
      if ((k === 'cities' || k === 'gens' || k === 'armies') && !theirs(k, p[1], base, seat, v)) return false;
      if (k === 'nextId') { if (Number.isInteger(v)) next = Math.max(next, v); return false; }
      return true;
    });
    patch(o, mine);
    for (const [x, dead] of mourners) { const st = o.gens?.[x]; if (!st) continue; (st.blood ||= {})[fac] = dead; if (st.owes === fac) delete st.owes; }
    for (const [p, v] of mine) if (p[0] === 'gens' && p[2] === 'faction' && v === o.lords?.[seat]?.fac) {
      if (took.has(p[1])) lost.push([took.get(p[1]), p[1], seat]);
      took.set(p[1], seat);
    }
    if (o.lt) (o.lt.sealed ||= [])[seat] = (sealed || []).filter((x) => Array.isArray(x) && o.gens?.[x[0]]?.faction === o.lords?.[seat]?.fac && o.cities?.[x[1]]);
    if (o.lt) (o.lt.deeds ||= [])[seat] = errands(deeds, o, seat, base, gone);
  }
  if (o.lt?.sealed) for (let i = 0; i < (o.lords?.length || 0); i++) { o.lt.sealed[i] ||= []; (o.lt.deeds ||= [])[i] ||= []; }
  o.nextId = next;
  // (two lords took on one officer in the same week: he serves the later in the order of the seats, and the other is told)
  for (const [i, id, by] of lost) {
    if (o.lt?.sealed?.[i]) o.lt.sealed[i] = o.lt.sealed[i].filter((x) => x[0] !== id);
    tell?.(o.lords[i], id, o.lords[by].fac);
  }
  // One of each treasure, whatever two devices say. One that was there as the week began stays with the lord who had it
  // (in their treasury, or with an officer who is theirs now), who may have handed it on; a new one goes to the first seat.
  const seen = new Set(), at = new Map(), books = [o, ...(o.lords || []).slice(1)], were = [base, ...(base.lords || []).slice(1)];
  were.forEach((B, i) => { for (const x of B?.treasury || []) at.set(x, { seat: i }); });
  for (const [id, g] of Object.entries(base.gens || {})) for (const x of g.items || []) at.set(x, { id });
  (o.lords || []).forEach((L, i) => {
    // (and with a captive of theirs, or an officer who asked them for a place: what he had is theirs, if they so decided)
    const B = books[i], has1 = (x) => { const w = at.get(x), g = w?.id && base.gens[w.id]; return !w || w.seat === i || (g && (o.gens?.[w.id]?.faction === L.fac || g.faction === L.fac || g.captor === L.fac || (g.status === 'guest' && g.plea?.to === L.fac))); };
    const keep = (a) => a.filter((x) => has1(x) && !seen.has(x) && seen.add(x));
    for (const g of Object.values(o.gens || {})) if (g.faction === L.fac && g.items) { const k = keep(g.items); if (k.length < g.items.length) { g.items = k; g.bonus = null; } }
    if (B?.treasury) B.treasury = keep(B.treasury);
  });
  return o;
}

// The errands another device sends, cut down to what the rules allow: one of a kind, sent by an officer of that lord's own,
// with a gift there is: a treasure that lord held when the week began (in the treasury, or with an officer) or found in it,
// and that nobody else has.
const GOLD = [0, 50, 100, 200];
function errands(deeds, o, seat, base, gone) {
  const L = o.lords?.[seat], out = [], once = new Set();
  const held = (i) => Object.values(o.gens || {}).some((g) => g.items?.includes(i)) || [o, ...(o.lords || [])].some((B) => B.treasury?.includes(i));
  const books = [base, ...(base.lords || []).slice(1)], had = (i) => books[seat]?.treasury?.includes(i) || Object.values(base.gens || {}).some((g) => g.faction === L?.fac && g.items?.includes(i)) || !(books.some((B) => B?.treasury?.includes(i)) || Object.values(base.gens || {}).some((g) => g.items?.includes(i)));
  for (const d of Array.isArray(deeds) ? deeds.slice(0, 12) : []) {
    if (!isObj(d) || !L || typeof d.to !== 'string') continue;
    const one = d.k === 'answer' ? `answer ${d.to}` : d.k;
    if (once.has(one)) continue;
    const x = { k: d.k, by: L.fac, to: d.to };
    if (d.k === 'answer') { if (!o.facs?.[d.to]) continue; x.yes = d.yes === true && d.kill !== true; if (d.kill === true && (base.offers || []).some((y) => y.to === L.fac && y.by === d.to)) x.kill = true; } else if (d.k === 'break') { if (!o.facs?.[d.to]) continue; } else if (d.k === 'spy' || d.k === 'envoy') {
      if (!has(o.gens || {}, d.gen) || o.gens[d.gen].faction !== L.fac || o.gens[d.gen].status !== 'active' || !(d.k === 'spy' ? has(o.gens, d.to) : o.facs?.[d.to])) continue;
      x.gen = d.gen;
      x.gold = GOLD.includes(d.gold) ? d.gold : 0;
      x.item = typeof d.item === 'string' && !gone.has(d.item) && !held(d.item) && had(d.item) ? d.item : null;
      if (x.item) gone.add(x.item);
    } else continue;
    once.add(one);
    out.push(x);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// a snapshot as text
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const un64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const through = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
const MAX = 4e6; // (a snapshot is 24 KB: whatever unpacks to more than this is not one)
/** Can this browser read what `pack` writes? */
export const canPack = () => typeof DecompressionStream === 'function' && typeof CompressionStream === 'function';
/** `o` as compressed text (a Warlords state is about 4 KB this way). */
export async function pack(o) { return `z${b64(await through(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('gzip')))}`; }
export async function unpack(t) {
  if (typeof t !== 'string' || t[0] !== 'z' || t.length > MAX) throw new Error('not a snapshot');
  const u8 = await through(un64(t.slice(1)), new DecompressionStream('gzip'));
  if (u8.length > MAX) throw new Error('too large');
  return tame(JSON.parse(new TextDecoder().decode(u8)));
}

// ---------------------------------------------------------------------------------------------------------------
// what came from another device
// The game writes its own lines with a few simple tags in them (<b>, <span class="zh">). Anything else that looks like
// a tag is shown as the characters it is made of, and a straight quote mark, which could close an attribute, as a curly one.
const TAG = /<(?!\/?(?:b|i|em|small|br|p|span|strong)(?: class="[\w -]*")?>)/g;
const text = (t) => {
  if (!/[<"]/.test(t)) return t;
  const s = t.replace(TAG, '‹');
  return s.replace(/"/g, (q, i) => (/<\w+ class="?[\w -]*$/.test(s.slice(Math.max(0, i - 60), i)) ? q : '”'));
};
/** A copy of `v` with every text in it made harmless, and no key that would reach behind an object. */
export function tame(v, depth = 0) {
  if (typeof v === 'string') return text(v);
  if (v === null || typeof v !== 'object') return v;
  if (depth > 40) return null;
  if (Array.isArray(v)) return v.map((x) => tame(x, depth + 1));
  const o = {};
  for (const k of Object.keys(v)) if (!NEVER.has(k)) o[text(k)] = tame(v[k], depth + 1);
  return o;
}
/** The JSON text `t` from another device, tamed; `or` when it is not JSON. */
export function read(t, or = null) { try { return tame(JSON.parse(t)); } catch (e) { return or; } }

// ---------------------------------------------------------------------------------------------------------------
// names and talk
export const NAME_MIN = 2;
export const NAME_MAX = 14;
export const CHAT_MAX = 160;
// Words the game does not pass on (base64, so the list itself is not there to be read): whole words in English,
// anywhere in Chinese. `*` at the end of an English one takes its longer forms too.
const LIST = 'ZnVjayosc2hpdCosYml0Y2gqLGN1bnQqLGFzc2hvbGUqLGFyc2Vob2xlKixiYXN0YXJkKixkaWNrLGRpY2toZWFkKixwaXNzKix3YW5rKixzbHV0Kix3aG9yZSosY29ja3N1Y2tlciosbW90aGVyZnVjayosYm9sbG9ja3MqLHR3YXQqLGZhZyxmYWdnb3QqLG5pZ2dlciosbmlnZ2EqLHJldGFyZCosY2hpbmssY2hpbmtzLHNwaWMsa2lrZSxreXMscmFwZSxyYXBpc3QqLHBvcm4qLHRpdHMsYm9vYnMqLGRpbGRvKixqaXp6LGN1bSxwZW5pcyosdmFnaW5hKixzdGZ1LHd0ZixwdXNzeSo=';
const LISTZH = '5pON5L2gLOiCj+S9oCzojYnkvaAs5bm55L2gLOW5suS9oOWomCzku5blqr3nmoQs5LuW5aaI55qELOS9oOWqveeahCzkvaDlpojnmoQs5L2g5aiY55qELOWCu+mAvCzlgrvlsYQs5YK75Y+JLOeFnueslCzlsYws6Zue5be0LOm4oeW3tCzlqYrlrZAs6LOk5Lq6LOi0seS6uixTQixjbm0s546L5YWr6JuLLOeFnuethizlubLkvaAs5aW55aaI55qELOWlueWqveeahCzlsLznjpss5bC855GqLOeLl+WomOWFuyzni5flqJjppIos5YK75bGMLHNi';
const lists = () => {
  const dec = (t) => new TextDecoder().decode(un64(t)).split(',').filter(Boolean);
  // (a letter said twice is the same letter)
  const en = dec(LIST).map((w) => [...w].map((c) => (c === '*' ? '\\p{L}*' : `${c}+`)).join(''));
  const zh = dec(LISTZH), latin = zh.filter((w) => /^\w+$/.test(w)), han = zh.filter((w) => !/^\w+$/.test(w));
  return [new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...en, ...latin].join('|')})(?![\\p{L}\\p{N}])`, 'giu'), new RegExp(han.join('|'), 'gu')];
};
let RE = null;
const words = () => (RE ||= lists());
// digits and signs that stand in for letters
const LOOK = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };
/** `t` with the words the game does not pass on starred out. */
export function mask(t) {
  const [en, zh] = words(), plain = t.replace(/[013457@$]/g, (c) => LOOK[c]); // (as long as `t`: a place in one is the same place in the other)
  const cuts = [t, plain].flatMap((x) => [...x.matchAll(en)]).concat([...t.matchAll(zh)]).map((m) => [m.index, m.index + m[0].length]).sort((a, b) => a[0] - b[0]);
  let out = '', at = 0;
  for (const [a, b] of cuts) {
    if (b <= at) continue;
    out += t.slice(at, Math.max(at, a)) + (a >= at ? '＊'.repeat(Math.min(4, b - a)) : '');
    at = b;
  }
  return out + t.slice(at);
}
export const isClean = (t) => mask(t) === t;
// what may stand in a name: letters and digits of any script, and a space, dot, dash, underscore, or apostrophe between them
const ODD = /[^\p{L}\p{M}\p{N} ._'-]/gu;
/** A name as the others will see it: no markup, no odd characters, one space between words, NAME_MAX characters. */
export function cleanName(t) {
  const s = String(t ?? '').normalize('NFKC').replace(ODD, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, NAME_MAX).join('').trim();
}
/** Why a name cannot be used ('' when it can). */
export function nameTrouble(t) {
  const n = cleanName(t), k = [...n].length;
  if (k < NAME_MIN) return `A name has at least ${NAME_MIN} letters.`;
  if (!/[\p{L}\p{N}]/u.test(n)) return 'A name has at least one letter or number in it.';
  if (!isClean(n)) return 'Choose another name: that one has a word in it the game does not pass on.';
  if (/^(player \d|computer|ai|admin|host|system)$/i.test(n)) return 'That name is kept for the game itself. Choose another.';
  return '';
}
/** What a name is claimed under, so "Zhao Yun" and "zhaoyun" are one name (and fit to be a database key). */
export const nameKey = (t) => cleanName(t).toLowerCase().replace(/[\s._’-]+/g, '') || '_';
/** A line of talk: one line, CHAT_MAX characters, the game's words starred out. It is shown as text, never as markup. */
export function cleanChat(t) {
  const s = String(t ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
  return mask([...s].slice(0, CHAT_MAX).join(''));
}

// room codes: letters and digits that cannot be taken for one another when read out or written down
const CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LEN = 5;
export const newCode = () => { const r = crypto.getRandomValues(new Uint32Array(CODE_LEN)); return [...r].map((x) => CODE[x % CODE.length]).join(''); };
/** What was typed or came in a link, as a room code, or ''. */
export function readCode(t) {
  const s = String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length === CODE_LEN && [...s].every((c) => CODE.includes(c)) ? s : '';
}
