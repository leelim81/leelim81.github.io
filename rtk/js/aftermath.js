// What a battle or a lost town leaves behind, told so that nobody misses it: which towns changed hands, who was taken,
// who was killed, and who got away. (Before, an unguarded town of the player's went to the enemy with one small note at
// double speed, and an officer taken in a battle the officers settled was not named at all.)
//
//   Game.toll      what became of each officer in a fight or a town: { g, k, from, by, to }, k being 'captured',
//                  'surrendered', 'slain', 'defiant' (chose death), 'fled' (`to` a town), or 'gone' (away, no town left)
//   entry(x, me)   the same as the side `me` sees it, or with me = null as two players see it on one card
//   strip(list)    a row for each kind, a face for each officer
//   recap(L)       a lord's week, for the card that opens their council (kept by `keep`, js/lords.js)
//   afterCard      the card for what had no battle screen of its own: a town nobody was guarding, a gate that opened,
//                  fights settled by the officers
import { game, GEN, CITY, fac } from './game.js';
import { C } from './content.js';
import { Audio } from './audio.js';
import { portrait } from './portraits.js';
import { esc, countDown } from './util.js';
import { MOMENT_STEPS } from './tutorial.js';

// kind: its seal, its name for one town and for more, and whether it is good news. In the order they are told.
const KIND = {
  lost: ['失', 'Town lost', 'Towns lost', 'bad'],
  held: ['囚', 'In enemy hands', '', 'bad'],
  dead: ['亡', 'Killed', '', 'bad'],
  turned: ['叛', 'Joined the enemy', '', 'bad'],
  taken: ['得', 'Town taken', 'Towns taken', 'good'],
  cap: ['擒', 'Captured', '', 'good'],
  gave: ['降', 'Surrendered', '', 'good'],
  slew: ['斬', 'Enemy killed', 'Enemies killed', 'good'],
  caught: ['擒', 'Captured', '', ''],
  died: ['亡', 'Killed', '', ''],
  fled: ['走', 'Got away', '', ''],
  else: ['聞', 'Elsewhere', '', ''],
};
const ORDER = Object.keys(KIND);
const DEAD = ['slain', 'defiant'];

/** One officer's lot as a row's entry: { k, g, f, n } (`f` the other side, `n` the town they got away to). */
export function entry(x, me = null) {
  if (x.k === 'fled' || x.k === 'gone') return { k: 'fled', g: x.g, from: x.from, n: x.to || null };
  if (me === null) return { k: DEAD.includes(x.k) ? 'died' : 'caught', g: x.g, from: x.from, f: x.by };
  if (x.from === me) return { k: DEAD.includes(x.k) ? 'dead' : 'held', g: x.g, from: x.from, f: x.by };
  return { k: DEAD.includes(x.k) ? 'slew' : x.k === 'surrendered' ? 'gave' : 'cap', g: x.g, from: x.from, f: x.from };
}
/** Is anybody in the toll captured or killed? */
export const tolled = (toll) => (toll || []).some((x) => x.k !== 'fled' && x.k !== 'gone');

const note = (e) => {
  switch (e.k) {
    case 'lost': return `to ${esc(fac(e.f).name)}`;
    case 'taken': return e.f ? `from ${esc(fac(e.f).name)}` : '';
    case 'else': return `to ${esc(fac(e.f).name)}`;
    case 'held': return `held by ${esc(fac(e.f).name)}`;
    case 'caught': return `by ${esc(fac(e.f).name)}`;
    case 'turned': return esc(fac(e.f).name);
    case 'cap': case 'gave': case 'slew': return C.FACTIONS[e.f]?.ruler === e.g ? '' : `from ${esc(fac(e.f).name)}`;
    case 'fled': return e.n && CITY[e.n] ? `now at ${esc(CITY[e.n].name)}` : '';
    default: return '';
  }
};
const chip = (e) => {
  const n = note(e), small = n ? `<small>${n}</small>` : '';
  if (e.c) return CITY[e.c] ? `<span class="af-c town" style="--fc:${fac(e.k === 'taken' ? e.me : e.f).color}"><b class="zh">城</b><i>${esc(CITY[e.c].name)}${small}</i></span>` : '';
  const g = GEN[e.g];
  return g ? `<span class="af-c" style="--fc:${fac(e.from ?? g.faction).color}"><img src="${portrait(g)}" alt=""><i>${esc(g.name)}${small}</i></span>` : '';
};
/** Rows of entries, one for each kind; `most` chips in each, and how many more there were. */
export function strip(list, most = 8) {
  const rows = ORDER.map((k) => [k, list.filter((e) => e.k === k).map(chip).filter(Boolean)]).filter(([, l]) => l.length);
  if (!rows.length) return '';
  return `<div class="af">${rows.map(([k, l]) => {
    const [zh, one, many, tone] = KIND[k], more = l.length - most;
    return `<div class="af-r ${tone}"><span class="af-k"><b class="zh">${zh}</b><em>${l.length > 1 && many ? many : one}</em></span><span class="af-l">${l.slice(0, most).join('')}${more > 0 ? `<span class="af-more">+${more}</span>` : ''}</span></div>`;
  }).join('')}</div>`;
}
/** What a battle's card shows under the two commanders: the town, if it fell, and everyone's lot. `me`: whose card it is. */
export function battleStrip(res, me = null) {
  const e = res.e, wf = res.W === e?.att ? e?.attFac : e?.defFac, list = (Array.isArray(res.toll) ? res.toll : []).map((x) => entry(x, me));
  if (res.cityTaken && e?.city) list.push({ k: me !== null && wf !== me ? 'lost' : 'taken', c: e.city, f: me !== null && wf !== me ? wf : e.defFac, me: wf });
  return strip(list);
}

// ---------------------------------------------------------------------------------------------------------------
// a lord's week (Warlords): kept on their own ledger as it happens, so that no other news can push it out
const KEEP = 48;
export function keep(L, e) {
  const l = (L.recap ||= []);
  if (e.k === 'else') { const i = l.findIndex((x) => x.k === 'else' && x.c === e.c); if (i >= 0) l.splice(i, 1); } // (where it stands now)
  l.push(e);
  if (l.length > KEEP) l.shift();
}
/** What became of the officers of a fight, for each lord it concerns (those who got away are not news a week later). */
export function keepToll(s, toll) {
  for (const x of toll || []) for (const L of s.lords) {
    if (x.k === 'fled' || x.k === 'gone' || (x.from !== L.fac && x.by !== L.fac)) continue;
    const e = entry(x, L.fac);
    keep(L, { k: e.k, g: e.g, f: e.f, from: e.from });
  }
}
export const recap = (L) => strip((L.recap || []).filter((e) => e && KIND[e.k]).map((e) => ({ ...e, me: L.fac })), 6);

// ---------------------------------------------------------------------------------------------------------------
// the card
// (a lesson is shown on the card that brings it up, once, in Warlords too: js/tutorial.js)
function teach(app, id) {
  const t = app.tutorialOn && !app.tutorial.done(id) && MOMENT_STEPS.find((x) => x.id === id)?.text;
  if (t) app.tutorial.learnt(id);
  return t || '';
}
/** For a battle's own card: where a captive's fate is decided, the first time there is one. */
export const captiveTip = (app, res, me) => { const t = me !== null && (res.toll || []).some((x) => (x.k === 'captured' || x.k === 'surrendered') && x.by === me && x.from !== me) && teach(app, 'm_captives'); return t ? `<p class="af-tip">${t}</p>` : ''; };
/**
 * `x`: { me, seat: 'Player 2' or '', towns: [{ c, to, from, how, g, gold, food }], toll, won, at }. Resolves when it is closed
 * (`secs`, online: it closes itself after so long); false, and no card, when there is nothing to tell.
 */
export function afterCard(app, x, secs = 0) {
  const lost = (x.towns || []).filter((t) => t.from === x.me && CITY[t.c]), got = (x.towns || []).filter((t) => t.to === x.me && CITY[t.c]);
  const gate = got.some((t) => t.how === 'gate');
  if (!lost.length && !tolled(x.toll) && !gate) return Promise.resolve(false);
  const bad = lost.length ? true : got.length ? false : !x.won;
  const one = (l) => CITY[l[0].c].name;
  const title = lost.length ? (lost.length === 1 ? `${one(lost)} is lost` : `${lost.length} towns are lost`)
    : got.length ? (got.length === 1 ? `${one(got)} is yours` : `${got.length} towns are yours`) : x.won ? 'The field is won' : 'The field is lost';
  const how = [...lost, ...got].map((t) => {
    const T = CITY[t.c].name, G = C.FACTIONS[t.to]?.ruler === t.g ? null : GEN[t.g]?.name, F = fac(t.to).name;
    const line = t.how === 'empty' ? (G ? `${F}'s ${G} marched into ${T}. Nobody was guarding it.` : `${F} marched into ${T}. Nobody was guarding it.`)
      : t.how === 'gate' ? `${T} opened its gate to ${G || F} without a fight.`
        : G ? `${F}'s ${G} took ${T} by storm.` : `${F} took ${T} by storm.`;
    return `<p>${esc(line)}</p>`;
  }).join('') || (x.at ? `<p>${esc(x.at)}</p>` : '');
  // what the towns brought, and how many are left
  let cost = '';
  if (lost.length) {
    const sum = (k) => lost.reduce((n, t) => n + (t[k] || 0), 0), g = sum('gold'), fd = sum('food'), left = game.citiesOf(x.me).length;
    cost = `<p class="af-cost">${g || fd ? `That is ${g} gold and ${fd} food less each week. ` : ''}${left === 1 ? 'One town is still yours.' : `${left} towns are still yours.`}</p>`;
  }
  const mine = (x.toll || []).some((t) => (t.k === 'captured' || t.k === 'surrendered') && t.by === x.me && t.from !== x.me);
  const lesson = lost.some((t) => t.how === 'empty') ? teach(app, 'm_guard') : mine ? teach(app, 'm_captives') : '';
  return new Promise((done) => {
    const m = app.modal(`<div class="big ${bad ? 'lose' : 'win'}">${lost.length ? '失' : got.length ? '得' : bad ? '敗' : '勝'}</div>
      ${x.seat ? `<div class="af-who">${esc(x.seat)}</div>` : ''}<h2 style="justify-content:center">${esc(title)}</h2>
      <div class="af-how">${how}</div>${strip((x.toll || []).map((t) => entry(t, x.me)))}${cost}${lesson ? `<p class="af-tip">${lesson}</p>` : ''}
      <div class="row" style="justify-content:center"><button class="btn primary">Continue</button></div>`, 'results after');
    Audio.sfx(bad ? 'defeat' : 'victory');
    const b = m.querySelector('.btn'), stop = secs ? countDown(b, secs) : null;
    b.addEventListener('click', () => { stop?.(); Audio.sfx('click'); m.close(); done(true); });
  });
}
