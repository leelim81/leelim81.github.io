// Versus 對戰: two players on one device, outside the campaign.
//
// Versus opens on a choice of two games, side by side, each with a picture of how it plays (versusModes):
//   Warlords 群雄 (js/lords.js), two to four lords sharing a map, and Quick battle 速戰, three officers each on
//   VS_RULES.cap points and one round. The Quick battle card also leads to a custom match, the full set of rules below.
//
// A custom match runs through these screens, each seating the players as the battle does (Player 1 on the left in azure,
// Player 2 on the right in crimson):
//   rules   one officer each or teams of three, the level, the first field, the length of the series, secret plans
//           or none, and a handicap;
//   draft   the players pick in turn from the whole roster. Every officer has a cost (js/versus.js: officerCost)
//           and a team of three has VS_RULES.cap points to spend, so nobody fields three of the greatest;
//   plans   before each round each player in turn, the other looking away, picks who rides out first, a
//           formation, and an opening order. Their scouts recall the rival's earlier formations in this match,
//           more of them the cleverer the team's best mind;
//   battle  js/battle.js, with cfg.versus;
//   result  who took the round and how, the series so far, and (the loser's right) the next field.
//
// Quick versus 速戰 is the first Versus brought back: a draft of three officers each on the same points as a custom
// match's teams (VS_RULES.cap), then straight to one round on the open field, with no rules screen and no plans (each
// team rides out in the order it was drafted). It keeps a level and picks of its own, and leaves the match's as they were.
//
// Nothing here reads or writes a campaign: no save, no profile, no Hall of Heroes. The rules and the last picks
// are remembered on this device as a convenience; the score lasts until the page is closed.
import { Engine } from './engine.js';
import { Audio } from './audio.js';
import { el, esc, pick, sleep } from './util.js';
import { loadVoices } from './voices.js';
import { portrait, NEUTRAL } from './portraits.js';
import { artName } from './arts.js';
import { classBadge, classInfo } from './classes.js';
import { TROOPS } from './troops.js';
import { allOfficers } from './hall.js';
import { FORMATIONS, FORM_IDS, FORM_FX, defaultForm, historyDepth } from './formations.js';
import { ORDERS } from './battle.js';
import { VS_SIDES, VS_RULES, VS_FIELDS, VS_FIELD_IDS, versusMatch, officerCost, evenMen } from './versus.js';
import { keysOn, keyName, screenKeys } from './keys.js';
import { lordsScreen, LORD_SEATS } from './lords.js';
import { lordsMap } from './warmap.js';
import * as FULL from './data.js';
import { DEMO } from './edition.js';
import { fullGameCard } from './demo.js';
import { bump, see, flawlessCount, noteFlawless } from './career.js';
import { noteBadges } from './record.js';
import { wholeTag } from './flawless.js';
import { mark } from './adviser.js';
import { onlineOn, onlineScreen } from './onlineui.js';

const KINGDOMS = [['all', '', 'All'], ['wei', '魏', 'Wei'], ['shu', '蜀', 'Shu'], ['wu', '吳', 'Wu'], ['other', '群', 'Others']];
const kingdomOf = (g) => (g.faction === 'wei' || g.faction === 'shu' || g.faction === 'wu' ? g.faction : 'other');
const STORE = 'rtk.versus';
/** The order of a draft of three: the first pick, then two each, and the last (a "snake"). */
export const DRAFT_SEQ = [0, 1, 1, 0, 0, 1];
const OPENERS = ORDERS.filter((o) => o.id !== 'retreat'); // nobody opens a round by falling back

// what the session remembers: the rules, the picks, the matches won since the page opened, and the series on now
const VS = {
  rules: { team: VS_RULES.team, lv: VS_RULES.levels[0], field: 'open', holder: 1, bestOf: 3, extra: -1, plans: true },
  picks: [[], []],
  gaps: [[], []], // places in the draft left empty by an officer taken out (see places)
  score: [0, 0],
  series: null,
  home: null,
  mode: null, // the game last chosen on the choice of games ('lords' or 'quick'), lit first next time
  loaded: false,
  quick: null, // while a quick match is on: the full match's rules and picks, put by
  qsaved: { picks: [[], []], lv: VS_RULES.levels[0] }, // a quick match's picks and level, while the full match is on
};
// what a quick match is: everything but the level and the officers (teams of three, on the draft's points)
const QUICK = { team: VS_RULES.team, bestOf: 1, plans: false, field: 'open', holder: 1, extra: -1 };
function quickOn() {
  if (VS.quick) return;
  VS.quick = { rules: VS.rules, picks: VS.picks, gaps: VS.gaps };
  VS.rules = { ...VS.rules, ...QUICK, lv: VS.qsaved.lv };
  VS.picks = VS.qsaved.picks.map((t) => [...t]);
  trim();
}
function quickOff() {
  if (!VS.quick) return;
  VS.qsaved = { picks: VS.picks.map((t) => [...t]), lv: VS.rules.lv };
  ({ rules: VS.rules, picks: VS.picks, gaps: VS.gaps } = VS.quick);
  VS.quick = null;
}
const gen = (id) => allOfficers().byId.get(id) || null;
const facOf = (g) => allOfficers().facs[g.faction] || NEUTRAL;
const awake = () => VS.rules.lv >= 20;
const sideStyle = (s) => `--fc:${VS_SIDES[s].color};--fc2:${VS_SIDES[s].color2}`;
const kbd = (code) => (keysOn() ? ` <kbd>${keyName(code)}</kbd>` : '');
const fieldName = (id) => `<span class="zh">${VS_FIELDS[id].zh}</span> ${VS_FIELDS[id].name}`;

// ---- the draft's sums ----
const spent = (s) => VS.picks[s].reduce((n, id) => n + officerCost(gen(id)), 0);
/** The officers who can be picked: every one, from the first match on. */
const roster = () => allOfficers().list;
// (what the rest of a team costs at least: the cheapest officers still free, without `but`)
function restCost(s, but = null) {
  const n = VS.rules.team - VS.picks[s].length - 1;
  if (n <= 0) return 0;
  const free = roster().filter((g) => g.id !== but && !VS.picks[0].includes(g.id) && !VS.picks[1].includes(g.id)).map(officerCost).sort((a, b) => a - b);
  return free.slice(0, n).reduce((a, b) => a + b, 0) + Math.max(0, n - free.length);
}
/** The most Player s+1 can pay for their next officer and still fill the team. (Never less than the cheapest officer
 *  left: the other player may have taken the ones this player's last points were meant for.) */
function room(s, but = null) {
  const free = roster().filter((g) => !VS.picks[0].includes(g.id) && !VS.picks[1].includes(g.id)).map(officerCost);
  return Math.max(VS_RULES.cap - spent(s) - restCost(s, but), Math.min(...free));
}
/** Whose pick it is (0 or 1), or -1 once both teams are full. */
function turn() {
  const N = VS.rules.team, a = VS.picks[0].length, b = VS.picks[1].length;
  if (a >= N && b >= N) return -1;
  if (a === b) return N > 1 ? DRAFT_SEQ[a + b] : 0;
  return a < b ? 0 : 1;
}
// A team's places in the draft. An officer taken out leaves his place empty (VS.gaps), and the next pick fills the
// first empty place, so no one else moves. VS.picks keeps only the officers, in order; the gaps are not saved.
function places(s) {
  const N = VS.rules.team, gaps = VS.gaps?.[s] || [], ids = [...VS.picks[s]], out = [];
  for (let i = 0; i < N; i++) out.push(gaps.includes(i) ? null : (ids.shift() ?? null));
  return out;
}
// (an empty place with no officer after it is only the end of the list)
function tidyGaps(s) {
  const v = places(s), last = v.reduce((n, id, i) => (id ? i : n), -1);
  VS.gaps[s] = (VS.gaps[s] || []).filter((i) => i < last);
}
function takeOut(s, place) {
  const before = (VS.gaps[s] || []).filter((i) => i < place).length;
  VS.picks[s].splice(place - before, 1);
  VS.gaps[s] = [...(VS.gaps[s] || []), place];
  tidyGaps(s);
}
function putIn(s, id) {
  const v = places(s), at = v.indexOf(null);
  if (at < 0) return;
  VS.picks[s].splice(v.slice(0, at).filter(Boolean).length, 0, id);
  VS.gaps[s] = (VS.gaps[s] || []).filter((i) => i !== at);
  tidyGaps(s);
}

// what was stored, or was picked under other rules, cut to what these rules allow
function trim() {
  VS.gaps = [[], []];
  const N = VS.rules.team, seen = new Set();
  VS.picks = [0, 1].map((s) => {
    const out = [];
    for (const id of VS.picks[s] || []) if (out.length < N && !seen.has(id) && gen(id)) { seen.add(id); out.push(id); }
    return out;
  });
  if (N > 1) for (const s of [0, 1]) while (VS.picks[s].length && room(s) < 1) VS.picks[s].pop();
}
function load() {
  if (VS.loaded) return;
  VS.loaded = true;
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!s) return;
    const R = s.rules || {}, r = VS.rules;
    if (R.team === 1 || R.team === VS_RULES.team) r.team = R.team;
    const lv = R.lv ?? s.lv; // (the first version kept the level beside the picks)
    if (VS_RULES.levels.includes(lv)) r.lv = lv;
    if (VS_FIELDS[R.field]) r.field = R.field;
    if (R.holder === 0 || R.holder === 1) r.holder = R.holder;
    if (VS_RULES.bestOf.includes(R.bestOf)) r.bestOf = R.bestOf;
    if (R.extra === 0 || R.extra === 1) r.extra = R.extra;
    if (typeof R.plans === 'boolean') r.plans = R.plans;
    if (Array.isArray(s.picks) && s.picks.length === 2 && s.picks.every(Array.isArray)) VS.picks = s.picks.map((t) => t.filter((id) => typeof id === 'string'));
    trim();
    const Q = s.quick || {};
    if (Array.isArray(Q.picks) && Q.picks.length === 2 && Q.picks.every(Array.isArray)) VS.qsaved.picks = Q.picks.map((t) => t.filter((id) => typeof id === 'string' && gen(id)).slice(0, VS_RULES.team));
    if (VS_RULES.levels.includes(Q.lv)) VS.qsaved.lv = Q.lv;
  } catch (e) { /* private mode, or nothing saved */ }
}
function save() {
  // (the match's rules and picks, and the quick match's own, whichever is on)
  const full = VS.quick || VS, quick = VS.quick ? { picks: VS.picks, lv: VS.rules.lv } : VS.qsaved;
  try { localStorage.setItem(STORE, JSON.stringify({ rules: full.rules, picks: full.picks, quick })); } catch (e) { /* private mode */ }
}

/** For tests: what the mode holds, whose pick it is, what they can pay, and a series begun without its screens. */
export const versusSession = VS;
export const draftTurn = () => turn();
export const draftRoom = (s) => room(s);
export function beginSeries() {
  const r = VS.rules;
  VS.series = { wins: [0, 0], round: 1, field: r.field, holder: r.holder, forms: [[], []], order: VS.picks.map((t) => [...t]), plans: [null, null] };
  VS.series.plans = [defaultPlan(0), defaultPlan(1)];
  return VS.series;
}

// one screen at a time on the app's layer
function show(app, node, keys) {
  app.clearLayer();
  app.mode = 'versus';
  app.layer.appendChild(node);
  screenKeys(node, keys || {});
  return node;
}
function leave() {
  VS.series = null;
  quickOff();
  Audio.sfx('cancel');
  VS.home?.();
}
const scoreHTML = () => (VS.score[0] + VS.score[1] ? `<b style="color:${VS_SIDES[0].color2}">${VS.score[0]}</b> : <b style="color:${VS_SIDES[1].color2}">${VS.score[1]}</b>` : '');

// ---- 0. the choice of games ----
// The Warlords picture: the map of 49 towns in ink, the towns of four lords in their seat colours, the rest of the
// map they would share lit, and what lies outside dimmed (as the game shrouds it).
const MODE_LORDS = ['wei', 'shu', 'wu', 'yuan'];
function lordsPicture() {
  const W = 200, H = 150, lon0 = 101.3, lon1 = 121.1, lat0 = 20.6, lat1 = 40.4;
  const k = Math.min(W / ((lon1 - lon0) * 0.86), H / (lat1 - lat0)), ox = (W - (lon1 - lon0) * 0.86 * k) / 2;
  const at = (c) => [ox + (c.lon - lon0) * 0.86 * k, (lat1 - c.lat) * k];
  const CT = Object.fromEntries(FULL.CITIES.map((c) => [c.id, c]));
  let keep;
  try { keep = new Set(lordsMap(MODE_LORDS).cities); } catch (e) { keep = new Set(FULL.CITIES.map((c) => c.id)); }
  const seat = (c) => MODE_LORDS.indexOf(c.owner);
  const roads = FULL.ROADS.map(([a, b]) => {
    const [x1, y1] = at(CT[a]), [x2, y2] = at(CT[b]), lit = keep.has(a) && keep.has(b);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${lit ? 'rd' : 'rd off'}"/>`;
  }).join('');
  const towns = FULL.CITIES.map((c) => {
    const [x, y] = at(c), s = keep.has(c.id) ? seat(c) : -1, cap = s >= 0 && FULL.FACTIONS[c.owner]?.capital === c.id;
    const fill = s >= 0 ? LORD_SEATS[s].color : keep.has(c.id) ? '#e8d6a6' : '#6d6455';
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${cap ? 5.2 : s >= 0 ? 3.6 : keep.has(c.id) ? 2.8 : 2}" fill="${fill}" class="${cap ? 'tw cap' : keep.has(c.id) ? 'tw' : 'tw off'}"${cap ? ` style="--c:${LORD_SEATS[s].color2}"` : ''}/>`;
  }).join('');
  // (framed on the lords' towns, with a margin of the dimmed map round them)
  const pts = [...keep].map((id) => at(CT[id])), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const mx = Math.max(10, (x1 - x0) * 0.16), my = Math.max(8, (y1 - y0) * 0.16);
  [x0, x1, y0, y1] = [Math.max(0, x0 - mx), Math.min(W, x1 + mx), Math.max(0, y0 - my), Math.min(H, y1 + my)];
  return `<svg class="vmo-map" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" aria-hidden="true" focusable="false">${roads}${towns}</svg>`;
}
// The Quick battle picture: the two officers last chosen for a quick match (or Cao Cao and Lu Bu), face to face.
function quickPicture() {
  const ids = [0, 1].map((s) => VS.qsaved.picks[s]?.[0] || VS.picks[s]?.[0]);
  const gs = [gen(ids[0]) || gen('caocao'), gen(ids[1]) || gen('lubu')];
  if (gs[0] && gs[1] && gs[0].id === gs[1].id) gs[1] = gen(gs[0].id === 'lubu' ? 'caocao' : 'lubu');
  return `<span class="vmo-duo" aria-hidden="true">${[0, 1].map((s) => (gs[s] ? `<span class="vmo-off p${s + 1}" style="${sideStyle(s)}"><span class="por" style="background-image:url(${portrait(gs[s], VS_SIDES[s], false)})"></span><b>Player ${s + 1}</b></span>` : '')).join('<span class="vmo-vs">對</span>')}</span>`;
}

/** Versus opens here: Warlords on the left, Quick battle on the right. `back` returns to the title. */
export function versusModes(app, back) {
  load();
  quickOff();
  VS.series = null;
  const home = () => versusModes(app, back), online = onlineOn();
  VS.home = home;
  const m = el('div', 'vsetup vmodes', `
    <div class="vsu-top">
      <button class="btn ghost back">Back${kbd('Escape')}</button>
      <h1><span class="zh">對戰</span>Versus</h1>
      <span class="vsu-end"><span class="vsu-score"></span></span>
    </div>
    <div class="vmo-row" role="group" aria-label="Choose a game">
      <section class="vmo-card${DEMO ? ' full' : ''}" data-m="lords">
        <div class="vmo-pic lords">${lordsPicture()}<span class="vmo-chip">${DEMO ? 'Full game' : '2-4 lords'}</span><span class="vmo-cap">Each colour is one lord's towns</span></div>
        <div class="vmo-txt">
        <h2><span class="zh">群雄</span>Warlords</h2>
        <p class="vmo-lead">Share one map and fight for it.</p>
        <ul>
          <li>Each player rules a lord's towns</li>
          <li>Hire officers, grow gold and food</li>
          <li>March on towns; armies meet in battle</li>
          <li>The computer can take empty seats</li>
        </ul>
        <button class="btn primary vmo-go" data-a="lords"><span class="zh">群</span> ${online ? 'On this device' : 'Warlords'}${kbd('KeyL')}</button>
        ${online ? `<button class="btn ghost vmo-custom" data-a="online" title="Up to four players, each on a device of their own"><span class="zh">線上</span>Play online${kbd('KeyO')}</button>` : ''}
        </div>
      </section>
      <section class="vmo-card" data-m="quick">
        <div class="vmo-pic quick">${quickPicture()}<span class="vmo-chip">2 players</span></div>
        <div class="vmo-txt">
        <h2><span class="zh">速戰</span>Quick battle</h2>
        <p class="vmo-lead">Three officers each, one round.</p>
        <ul>
          <li>Pick three officers with ${VS_RULES.cap} points</li>
          <li>When one falls, the next rides in</li>
          <li>Defeat all three to win</li>
        </ul>
        <button class="btn primary vmo-go" data-a="quick"><span class="zh">戰</span> Quick battle${kbd('KeyQ')}</button>
        <button class="btn ghost vmo-custom" data-a="custom" title="One officer each or teams of three, a series of rounds, secret plans, a handicap"><span class="zh">自訂</span>Custom match${kbd('KeyC')}</button>
        </div>
      </section>
    </div>
    <p class="vmo-foot">${online ? 'Players share this device, or play Warlords online, each on their own.' : 'Players share this device. On a battle, Player 1 sits on the left and Player 2 on the right.'}</p>`);
  const cards = [...m.querySelectorAll('.vmo-card')];
  let lit = VS.mode === 'quick' ? 1 : 0;
  const light = (i) => { lit = i; cards.forEach((c, j) => c.classList.toggle('on', j === i)); };
  const lords = () => {
    if (DEMO) { fullGameCard(app, 'Warlords is in the full game.'); return; } // (js/edition.js)
    VS.mode = 'lords'; Audio.sfx('confirm'); lordsScreen(app, home);
  };
  const quick = () => { VS.mode = 'quick'; Audio.sfx('confirm'); quickVersus(app, home); };
  const custom = () => { VS.mode = 'quick'; Audio.sfx('confirm'); versusScreen(app, home); };
  const go = [lords, quick];
  const out = () => { VS.home = back; leave(); };
  cards.forEach((c, i) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(i); });
    c.addEventListener('click', (e) => { if (!e.target.closest('.vmo-custom')) go[i](); });
  });
  m.querySelector('[data-a=custom]').addEventListener('click', custom);
  const net = () => { if (!online) return; VS.mode = 'lords'; Audio.sfx('confirm'); onlineScreen(app, home); };
  m.querySelector('[data-a=online]')?.addEventListener('click', net);
  m.querySelector('.back').addEventListener('click', out);
  m.querySelector('.vsu-score').innerHTML = scoreHTML();
  const step = (d) => { light((lit + d + 2) % 2); Audio.sfx('select'); };
  show(app, m, {
    ArrowLeft: () => step(-1), ArrowRight: () => step(1), KeyA: () => step(-1), KeyD: () => step(1),
    Enter: () => go[lit](), NumpadEnter: () => go[lit](), Space: () => go[lit](),
    KeyL: lords, KeyO: net, KeyQ: quick, KeyC: custom, Escape: out,
  });
  light(lit);
}

// ---- 1. the rules ----
const RULE_NOTES = {
  team: (r) => (r.team === 1
    ? `One officer and ${VS_RULES.troops} men each. If one officer costs less, that side is given more men: about ${VS_RULES.even} for each point between the two.`
    : `Three officers each, with ${VS_RULES.cap} points to spend. Each brings ${VS_RULES.teamTroops} men of his own. One officer is on the field at a time; the next rides in when he falls, or when you call.`),
  lv: (r) => (r.lv >= 20 ? 'Level 20: every officer is awakened 覺醒, with a new look and a stronger art.' : 'Level 10: officers in their prime.'),
  field: (r) => VS_FIELDS[r.field].note,
  bestOf: (r) => (r.bestOf === 1 ? 'One round decides the match.' : `First to ${Math.ceil(r.bestOf / 2)} rounds. The loser of a round picks the next field.`),
  plans: (r) => (r.plans ? 'Before each round each player in turn, the other looking away, picks a formation and an opening order.' : 'Straight to the fight: each army forms up as its troops prefer and advances.'),
  extra: (r) => (r.extra < 0 ? 'Even numbers.' : `Player ${r.extra + 1}'s armies start with a quarter more men. For a new player against an old hand.`),
};
const RULE_VAL = { team: Number, lv: Number, field: String, holder: Number, bestOf: Number, plans: (v) => v === '1', extra: Number };

/** A custom match's first screen: its rules. `back` (VS.home) is where Back goes: the choice of games. */
export function versusScreen(app, back) {
  load();
  quickOff();
  VS.home = back;
  VS.series = null;
  const r = VS.rules;
  const seg = (key, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, text]) => `<button data-r="${key}" data-v="${v}">${text}</button>`).join('')}</div>`;
  const m = el('div', 'vsetup vrules', `
    <div class="vsu-top">
      <button class="btn ghost back">Back${kbd('Escape')}</button>
      <h1><span class="zh">自訂</span>Custom match</h1>
      <span class="vsu-end"><span class="vsu-score"></span></span>
    </div>
    <div class="vru-grid scroll">
      <section><h2>Match</h2>${seg('team', [[1, 'One officer each'], [VS_RULES.team, 'Teams of three']], 'Match')}<p data-n="team"></p></section>
      <section><h2>Series</h2>${seg('bestOf', VS_RULES.bestOf.map((n) => [n, n === 1 ? 'One round' : `Best of ${n}`]), 'Series')}<p data-n="bestOf"></p></section>
      <section class="wide"><h2>First field</h2>${seg('field', VS_FIELD_IDS.map((id) => [id, fieldName(id)]), 'Field')}<p data-n="field"></p>
        <div class="vru-holder">${seg('holder', [[0, 'Player 1 holds the gate'], [1, 'Player 2 holds the gate']], 'Who holds the gate')}</div></section>
      <section><h2>Level</h2>${seg('lv', VS_RULES.levels.map((lv) => [lv, `Lv ${lv}${lv >= 20 ? ' <span class="zh">覺</span>' : ''}`]), 'Level')}<p data-n="lv"></p></section>
      <section><h2>Plans</h2>${seg('plans', [[1, 'Secret plans'], [0, 'No plans']], 'Plans')}<p data-n="plans"></p></section>
      <section class="wide"><h2>Handicap</h2>${seg('extra', [[-1, 'None'], [0, 'Player 1: more men'], [1, 'Player 2: more men']], 'Handicap')}<p data-n="extra"></p></section>
    </div>
    <div class="vsu-foot"><span class="vsu-rules">Two players, one device. Player 1 sits on the left, Player 2 on the right.</span><button class="btn primary vsu-go"><span class="zh">將</span> Choose officers${kbd('Enter')}</button></div>`);
  const refresh = () => {
    const cur = (k) => (typeof r[k] === 'boolean' ? (r[k] ? '1' : '0') : String(r[k]));
    m.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', cur(b.dataset.r) === b.dataset.v));
    m.querySelectorAll('[data-n]').forEach((p) => { p.textContent = RULE_NOTES[p.dataset.n](r); });
    m.querySelector('.vru-holder').classList.toggle('hidden', r.field !== 'gate');
    m.querySelector('.vsu-score').innerHTML = scoreHTML();
  };
  m.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.r;
    r[k] = RULE_VAL[k](b.dataset.v);
    if (k === 'team') trim();
    save();
    Audio.sfx(k === 'lv' && r.lv >= 20 ? 'levelUp' : 'click');
    refresh();
  }));
  const next = () => { Audio.sfx('confirm'); draftScreen(app); };
  m.querySelector('.back').addEventListener('click', () => leave());
  m.querySelector('.vsu-go').addEventListener('click', next);
  show(app, m, { Enter: next, NumpadEnter: next, Escape: () => leave() });
  refresh();
}

/** Quick battle: three officers each on VS_RULES.cap points, then one round on the open field. `back` is where Back and Leave go (the choice of games). */
export function quickVersus(app, back) {
  load();
  VS.home = back;
  VS.series = null;
  quickOn();
  draftScreen(app);
}

// ---- 2. the draft ----
function randomTeams() {
  const list = roster(), N = VS.rules.team;
  let best = null;
  // (a few tries, keeping the one that spends most of both purses: random teams should be a fair fight)
  for (let t = 0; t < (N > 1 ? 24 : 1); t++) {
    VS.picks = [[], []];
    const used = new Set();
    for (let i = 0; i < N; i++) for (const s of [0, 1]) {
      const max = N > 1 ? room(s) : 9;
      const free = list.filter((x) => !used.has(x.id)), can = free.filter((x) => officerCost(x) <= max);
      const g = can.length ? pick(can) : free.sort((a, b) => officerCost(a) - officerCost(b))[0];
      used.add(g.id);
      VS.picks[s].push(g.id);
    }
    const low = Math.min(spent(0), spent(1)), gap = Math.abs(spent(0) - spent(1));
    if (!best || low - gap > best.v) best = { v: low - gap, picks: VS.picks };
  }
  VS.picks = best.picks;
  VS.gaps = [[], []];
}

function draftScreen(app) {
  const list = roster(), r = VS.rules, N = r.team;
  trim();
  let filter = 'all';
  const Q = !!VS.quick;
  const m = el('div', `vsetup vdraft${N > 1 ? ' teams' : ''}${Q ? ' vquick' : ''}`, `
    <div class="vsu-top">
      <button class="btn ghost back">${Q ? 'Back' : 'Rules'}${kbd('Escape')}</button>
      <h1>${Q ? '<span class="zh">速戰</span>Quick versus' : `<span class="zh">選將</span>${N > 1 ? 'Draft' : 'Officers'}`}</h1>
      <span class="vsu-end">${Q ? `<span class="seg vsu-lv" role="group" aria-label="Level">${VS_RULES.levels.map((lv) => `<button data-lv="${lv}">Lv ${lv}${lv >= 20 ? ' <span class="zh">覺</span>' : ''}</button>`).join('')}</span>` : ''}<button class="btn ghost vsu-rnd">${N > 1 ? 'Random teams' : 'Random'}</button></span>
    </div>
    <div class="vsu-body">
      <div class="vsu-slot p1" data-s="0" style="${sideStyle(0)}"></div>
      <div class="vsu-mid">
        <div class="seg vsu-filter">${KINGDOMS.map(([k, zh, name]) => `<button data-k="${k}">${zh ? `<span class="zh">${zh}</span> ` : ''}${name}</button>`).join('')}</div>
        <div class="vsu-grid scroll"></div>
        <div class="vsu-foot"><span class="vsu-rules"></span><span class="vsu-score"></span><button class="btn primary vsu-go" disabled><span class="zh">戰</span> ${r.plans ? 'To the plans' : 'Fight'}${kbd('Enter')}</button></div>
      </div>
      <div class="vsu-slot p2" data-s="1" style="${sideStyle(1)}"></div>
    </div>`);
  const grid = m.querySelector('.vsu-grid'), go = m.querySelector('.vsu-go');

  const drop = (s, i) => { takeOut(s, i); save(); Audio.sfx('select'); refresh(); };
  const slot = (s) => {
    const box = m.querySelector(`.vsu-slot[data-s="${s}"]`), ids = VS.picks[s], t = turn();
    box.classList.toggle('turn', t === s);
    box.classList.toggle('empty', !ids.length);
    const who = `<b>Player ${s + 1}${N > 1 ? ` <i class="pts">${spent(s)} / ${VS_RULES.cap}</i>` : ''}</b>`;
    if (N === 1) {
      const g = gen(ids[0]);
      if (!g) box.innerHTML = `<div class="vsu-pick">${who}<span class="q zh">？</span><em>${t === s ? 'Choose an officer' : 'Waiting'}</em></div>`;
      else {
        const C = classInfo(g), T = TROOPS[g.troops?.[0]] || TROOPS.infantry, art = artName(g, awake());
        box.innerHTML = `<button class="vsu-pick" data-i="0" aria-label="Player ${s + 1}: ${esc(g.name)}. Press to choose again.">
          ${who}
          <span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span>
          <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
          <span class="ln">${classBadge(g)} ${esc(C.name)} · <span class="zh">${T.zh}</span> ${T.name}</span>
          <span class="ln art"><span class="zh">${esc(art.zh || '無雙')}</span> ${esc(art.name)}</span>
          <span class="ln st">WAR ${Math.round(g.war)} · LEAD ${Math.round(g.lead)} · INT ${Math.round(g.int)} · Cost ${officerCost(g)}</span>
          <em>Press to change</em>
        </button>`;
      }
    } else {
      const view = places(s), next = view.indexOf(null);
      const row = (i) => {
        const g = gen(view[i]);
        if (!g) return `<div class="vsu-mem none"><span class="q zh">？</span><span class="ln">${i === next && t === s ? 'Choose an officer' : ''}</span></div>`;
        // (the officer's class, by its badge and name, and on a line of its own the men he leads: a Rider may
        // lead spearmen, and with the two on one line the badge read as the troops')
        const C = classInfo(g), T = TROOPS[g.troops?.[0]] || TROOPS.infantry;
        return `<button class="vsu-mem" data-i="${i}" aria-label="Player ${s + 1}: ${esc(g.name)}, ${esc(C.name)}, leads ${T.name}, cost ${officerCost(g)}. Press to take him out of the team.">
          <span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span>
          <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
          <span class="ln cl">${classBadge(g)} ${esc(C.name)}</span>
          <span class="ln tr"><span class="zh">${T.zh}</span> ${T.name}</span>
          <span class="cost">${officerCost(g)}</span>
        </button>`;
      };
      box.innerHTML = `<div class="vsu-pick team">${who}${[0, 1, 2].map(row).join('')}<em>${t === s ? `Choosing: up to ${room(s)} points` : ids.length ? 'Press an officer to change' : 'Waiting'}</em></div>`;
    }
    box.querySelectorAll('button[data-i]').forEach((b) => b.addEventListener('click', () => drop(s, +b.dataset.i)));
  };
  const paint = (c) => {
    if (c.dataset.done) return;
    c.dataset.done = '1';
    const g = gen(c.dataset.id);
    if (g) c.style.backgroundImage = `url(${portrait(g, facOf(g), false)})`;
  };
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { paint(e.target); io.unobserve(e.target); } }, { root: grid, rootMargin: '200px' })
    : null;
  // can the player whose turn it is take this officer?
  const open = (g) => { const t = turn(); return t >= 0 && !VS.picks[0].includes(g.id) && !VS.picks[1].includes(g.id) && (N === 1 || officerCost(g) <= room(t, g.id)); };
  const marks = () => {
    const t = turn();
    grid.querySelectorAll('.vsu-card[data-id]').forEach((c) => {
      const id = c.dataset.id, s = VS.picks[0].includes(id) ? 0 : VS.picks[1].includes(id) ? 1 : -1;
      c.classList.toggle('p1', s === 0);
      c.classList.toggle('p2', s === 1);
      // taken, or more than the player whose turn it is can pay
      c.classList.toggle('dear', s < 0 && t >= 0 && N > 1 && +c.dataset.c > room(t, id));
      c.disabled = s >= 0 || t < 0 || c.classList.contains('dear');
      c.querySelector('.tag').textContent = s >= 0 ? `P${s + 1}` : '';
    });
    const rnd = grid.querySelector('[data-rnd]');
    if (rnd) rnd.disabled = t < 0;
  };
  const choose = (id) => {
    const g = gen(id);
    if (!g || !open(g)) return;
    putIn(turn(), id);
    save();
    Audio.sfx('confirm');
    refresh();
  };
  const fill = () => {
    io?.disconnect();
    const showing = list.filter((g) => filter === 'all' || kingdomOf(g) === filter);
    grid.innerHTML = `<button class="ocard vsu-card rnd" data-rnd="1"><span class="q zh">？</span><span class="nm">Random</span></button>`
      + showing.map((g) => `<button class="ocard vsu-card" data-id="${esc(g.id)}" data-c="${officerCost(g)}" aria-label="${esc(g.name)}, cost ${officerCost(g)}">${classBadge(g, 'hall-cls')}<span class="cost">${officerCost(g)}</span><span class="tag"></span><span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span></button>`).join('');
    grid.scrollTop = 0;
    grid.querySelectorAll('.vsu-card[data-id]').forEach((c) => {
      if (io) io.observe(c); else paint(c);
      c.addEventListener('click', () => choose(c.dataset.id));
    });
    grid.querySelector('[data-rnd]').addEventListener('click', () => {
      const free = showing.filter(open);
      if (free.length) choose(pick(free).id);
    });
    marks();
  };
  function refresh() {
    slot(0); slot(1);
    marks();
    m.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === filter));
    const ready = turn() < 0;
    go.disabled = !ready;
    let note = N > 1 ? `Teams of three · ${VS_RULES.cap} points each · ${VS_RULES.teamTroops} men an officer` : `One officer each · ${VS_RULES.troops} men a side`;
    if (N === 1 && ready) {
      const [a, b] = [gen(VS.picks[0][0]), gen(VS.picks[1][0])], ev = evenMen(a, b);
      if (ev[0] || ev[1]) note = `${esc((ev[0] ? a : b).name)} costs less and is given ${ev[0] || ev[1]} more men.`;
    }
    m.querySelector('.vsu-rules').innerHTML = `${note} · Lv ${r.lv} · ${r.bestOf === 1 ? 'one round' : `best of ${r.bestOf}`}`;
    m.querySelectorAll('[data-lv]').forEach((b) => { const on = +b.dataset.lv === r.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    m.querySelector('.vsu-score').innerHTML = scoreHTML();
  }
  // (a quick match's Back goes to the choice of games; a custom match's to its rules)
  const back = () => { io?.disconnect(); if (Q) { leave(); return; } Audio.sfx('cancel'); versusScreen(app, VS.home); };
  const start = () => {
    if (turn() >= 0) return;
    io?.disconnect();
    Audio.sfx('confirm');
    startSeries(app);
  };
  m.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.k; Audio.sfx('click'); fill(); refresh(); }));
  m.querySelector('.back').addEventListener('click', back);
  m.querySelector('.vsu-rnd').addEventListener('click', () => { randomTeams(); save(); Audio.sfx('confirm'); refresh(); });
  m.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { r.lv = +b.dataset.lv; save(); Audio.sfx(r.lv >= 20 ? 'levelUp' : 'click'); refresh(); }));
  go.addEventListener('click', start);
  show(app, m, { Enter: start, NumpadEnter: start, Escape: back });
  fill();
  refresh();
}

// ---- 3. a series, and the plans before each round ----
const need = () => Math.ceil(VS.rules.bestOf / 2);
function startSeries(app) {
  const r = VS.rules;
  // forms: the formations each side has used in this series, oldest first (what the other's scouts may recall)
  VS.series = { wins: [0, 0], round: 0, field: r.field, holder: r.holder, forms: [[], []], order: VS.picks.map((t) => [...t]), plans: [null, null] };
  nextRound(app);
}
const team = (s) => VS.series.order[s].map(gen);
const defaultPlan = (s) => ({ form: defaultForm(team(s)[0].troops?.[0]), order: 'advance' });
function nextRound(app) {
  const S = VS.series;
  S.round++;
  // (a player's last plan is where their next one starts; the first starts from what the lead's troops prefer)
  S.plans = [0, 1].map((s) => (S.round > 1 && S.plans[s] ? { ...S.plans[s] } : defaultPlan(s)));
  if (!VS.rules.plans) { fight(app); return; }
  const step = (s) => cover(app, s, () => planScreen(app, s, () => { if (s === 0) step(1); else fight(app); }));
  step(0);
}
const roundLine = () => { const S = VS.series; return `${VS.rules.bestOf > 1 ? `Round ${S.round} · ` : ''}${fieldName(S.field)}`; };

// The device changes hands: nothing of either plan is on the screen until the player it is for says so.
function cover(app, s, go) {
  const m = el('div', `vsr vcover p${s + 1}`, `
    <div class="vsr-in">
      <h1 style="color:${VS_SIDES[s].color2}"><span class="zh">密</span>Player ${s + 1}: your plan</h1>
      <p class="vsr-how">${roundLine()}</p>
      <p class="vsr-how"><b>Player ${2 - s}, look away.</b> ${s === 0 ? 'Player 1 plans first.' : 'Pass the device to Player 2.'}</p>
      <div class="row">
        <button class="btn ghost" data-a="leave">Leave</button>
        <button class="btn primary" data-a="go">Show my plan${kbd('Enter')}</button>
      </div>
    </div>`);
  m.style.cssText = sideStyle(s);
  const ok = () => { Audio.sfx('open'); go(); };
  m.querySelector('[data-a=go]').addEventListener('click', ok);
  m.querySelector('[data-a=leave]').addEventListener('click', () => leave());
  show(app, m, { Enter: ok, NumpadEnter: ok });
}

/** What Player s+1's scouts recall of the rival's formations in this series: the last few, oldest first. */
export function scoutRecall(s) {
  const S = VS.series, int = Math.max(...team(s).map((g) => g.int || 0)), depth = historyDepth(int);
  const best = team(s).find((g) => (g.int || 0) === int);
  return { depth, int, best, seen: depth ? S.forms[1 - s].slice(-depth) : [], played: S.forms[1 - s].length };
}

function planScreen(app, s, done) {
  const S = VS.series, N = VS.rules.team, P = S.plans[s];
  const rc = scoutRecall(s);
  const head = `<b>${esc(rc.best.name)}</b> ${mark(Math.round(rc.int))}`;
  const scout = !rc.played ? 'Nothing to report yet. This is the first round of the match.'
    : !rc.depth ? `${head} recalls nothing of the rival's formations. A cleverer officer would.`
      : `${head} recalls the rival's last ${rc.seen.length > 1 ? `${rc.seen.length} formations` : 'formation'}: <b>${rc.seen.map((f) => `<span class="nw">${FORMATIONS[f].zh} ${FORMATIONS[f].name}</span>`).join(' → ')}</b>.`;
  const gate = S.field === 'gate' ? ` ${S.holder === s ? 'You hold the gate.' : `Player ${2 - s} holds the gate.`}` : '';
  const m = el('div', `vsetup vplan p${s + 1}`, `
    <div class="vsu-top" style="${sideStyle(s)}">
      <span class="vpl-round">${roundLine()}</span>
      <h1 style="color:${VS_SIDES[s].color2}"><span class="zh">軍議</span>Player ${s + 1}'s plan</h1>
      <span></span>
    </div>
    <div class="vpl-body scroll" style="${sideStyle(s)}">
      ${N > 1 ? '<section><h2>Who rides out first</h2><div class="vpl-team" role="group" aria-label="Who rides out first"></div><p>Press the officer who rides out first. The others follow from left to right.</p></section>' : ''}
      <section><h2>Formation</h2><div class="forms">${FORM_IDS.map((id) => `<button class="fm" data-f="${id}"><span class="zh">${FORMATIONS[id].zh}</span><span class="fn">${FORMATIONS[id].name}<small>${FORM_FX[id] || ''}</small></span></button>`).join('')}</div>
        <p>Arrowhead beats Square, Square beats Crane Wing, Crane Wing beats Arrowhead. Fish Scale is neutral.</p><p class="vpl-scout">${scout}</p></section>
      <section><h2>Opening order</h2><div class="vpl-ord">${OPENERS.map((o) => `<button data-o="${o.id}"><span class="zh">${o.zh}</span>${o.name}</button>`).join('')}</div><p data-n="order"></p></section>
    </div>
    <div class="vsu-foot"><span class="vsu-rules">${VS_FIELDS[S.field].note}${gate}</span><button class="btn primary vsu-go"><span class="zh">定</span> Ready${kbd('Enter')}</button></div>`);
  // The cards keep their places, in the order the officers were drafted. The lit border goes to the officer who rides
  // out first, and each card's order word changes where it stands: the others follow from left to right.
  const box = m.querySelector('.vpl-team');
  const seats = box ? [...S.order[s]].sort((x, y) => VS.picks[s].indexOf(x) - VS.picks[s].indexOf(y)) : [];
  if (box) {
    box.innerHTML = seats.map((id) => {
      const g = gen(id);
      return `<button class="vpl-off" data-id="${esc(id)}">
          <span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span>
          <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
          <span class="ln">${classBadge(g)} ${esc(classInfo(g).name)}</span>
          <span class="ln"><span class="zh">${(TROOPS[g.troops?.[0]] || TROOPS.infantry).zh}</span> · <span class="nth"></span></span>
        </button>`;
    }).join('');
    box.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (S.order[s][0] === id) return;
      S.order[s] = [id, ...seats.filter((x) => x !== id)];
      Audio.sfx('select');
      refresh();
    }));
  }
  const refresh = () => {
    box?.querySelectorAll('[data-id]').forEach((b) => {
      const i = S.order[s].indexOf(b.dataset.id), g = gen(b.dataset.id);
      b.classList.toggle('on', i === 0);
      b.setAttribute('aria-pressed', String(i === 0));
      b.setAttribute('aria-label', `${g.name}: rides out ${['first', 'second', 'third'][i]}${i ? '. Press to send him out first.' : ''}`);
      b.querySelector('.nth').textContent = ['1st', '2nd', '3rd'][i];
    });
    m.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === P.form));
    m.querySelectorAll('[data-o]').forEach((b) => b.classList.toggle('on', b.dataset.o === P.order));
    m.querySelector('[data-n=order]').textContent = `${OPENERS.find((o) => o.id === P.order).desc}. It is in force the moment the lines move.`;
  };
  m.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { P.form = b.dataset.f; Audio.sfx('click'); refresh(); }));
  m.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { P.order = b.dataset.o; Audio.sfx('click'); refresh(); }));
  const ok = () => { Audio.sfx('confirm'); done(); };
  m.querySelector('.vsu-go').addEventListener('click', ok);
  show(app, m, { Enter: ok, NumpadEnter: ok });
  refresh();
}

// ---- 4. the round ----
/** The battle config of the round about to be fought (for tests too). */
export function roundConfig() {
  const S = VS.series, r = VS.rules, teams = [team(0), team(1)];
  // one officer each: the cheaper is given more men; and the handicap, a quarter more for one player
  const extra = r.team === 1 ? evenMen(teams[0][0], teams[1][0]) : [0, 0];
  if (r.extra === 0 || r.extra === 1) extra[r.extra] += Math.round(VS_RULES.extra * VS_RULES.troops);
  return versusMatch({ teams, lv: r.lv, field: S.field, holder: S.holder, plans: S.plans, extra });
}

let fighting = false; // (one battle at a time, however often its button was pressed)
async function fight(app) {
  if (fighting) return;
  fighting = true;
  try { await fightOn(app); } catch (e) { fighting = false; throw e; }
}
async function fightOn(app) {
  const S = VS.series;
  if (!S) { versusScreen(app, VS.home); return; }
  const gens = [team(0), team(1)];
  screenKeys(null);
  await app.fade(true);
  // (not 'battle': that is a campaign battle, which the app saves when the page is put away)
  app.mode = 'versus';
  app.clearLayer();
  app.map.setLabelsVisible(false);
  app.layer.style.display = 'none';
  app.toasts.style.display = 'none';
  app.tutorial.hide();
  Engine.setScene(app.battle);
  Engine.tintTarget.setRGB(1, 1, 1);
  Engine.tint.setRGB(1, 1, 1);
  Engine.covered = false; // the title covers the canvas; a battle is drawn on it
  const p = app.battle.start({ ...roundConfig(), flawless: () => ({ count: flawlessCount() }), curtain: () => app.fade(true) });
  await Promise.race([loadVoices(), sleep(4000)]);
  await Engine.warm?.(app.battle);
  await app.fade(false);
  const r = await p;
  fighting = false; // (the next one may be asked for as soon as the result is seen)
  await app.fade(true);
  // back behind the title's cover: the map scene idles there, as it does on the title screen
  Engine.setScene(app.map);
  Engine.covered = true;
  app.mode = 'versus';
  app.layer.style.display = '';
  app.toasts.style.display = '';
  Audio.music('title');
  Audio.ambience('map');
  if (r.ended || !r.sides?.length) { VS.series = null; draftScreen(app); } // called off: back to the officers, and no point
  else {
    const w = r.winner === 0 || r.winner === 1 ? r.winner : -1; // -1: a draw, nobody's round
    for (const s of [0, 1]) S.forms[s].push(S.plans[s].form);
    if (w >= 0) S.wins[w]++;
    const over = w >= 0 && S.wins[w] >= need();
    if (over) VS.score[w]++;
    noteFlawless(r);
    if (over) { bump('versus'); see(VS.picks.flat().filter(Boolean)); }
    noteBadges();
    resultScreen(app, r, gens, w, over);
  }
  await app.fade(false);
}

function resultScreen(app, r, gens, w, over) {
  const S = VS.series, N = VS.rules.team, series = VS.rules.bestOf > 1;
  const last = (s) => gen(r.sides[s].lead) || gens[s][0];
  const how = w < 0 ? ''
    : r.timeout ? (r.held ? 'on a clock that ran out dead even: the gate was still theirs' : N > 1 ? 'on the clock: more of their armies and officers still stood' : 'on the clock: more of the army still stood')
      : N > 1 ? `${esc(last(1 - w).name)}, the last of the other team, fell` : r.sides[1 - w].dead ? `${esc(gens[1 - w][0].name)} was cut down` : `${esc(gens[1 - w][0].name)}'s army was routed`;
  const card = (s) => {
    const sd = r.sides[s] || {};
    const body = N > 1
      ? `<div class="vsr-team">${(sd.team || []).map((t) => { const g = gen(t.id); return `<span class="vsr-off${t.out ? ' out' : ''}" title="${esc(g.name)}"><span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span><i><b style="transform:scaleX(${t.out ? 0 : Math.max(0, Math.min(1, t.hp / t.maxhp)).toFixed(2)})"></b></i><em>${t.out ? 'Fell' : `<span class="zh">${esc(g.zh || g.name)}</span>`}</em></span>`; }).join('')}</div>
         <span class="ln">${sd.men ?? 0} men left · ${sd.kos ?? 0} cut down</span>`
      : `<span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(gens[s][0], VS_SIDES[s], awake())})"></span>
         <span class="nm"><i class="zh">${esc(gens[s][0].zh || '')}</i>${esc(gens[s][0].name)}</span>
         <span class="ln">${sd.dead ? 'Fell on the field' : `HP ${sd.hp ?? 0}`} · ${sd.men ?? sd.troops ?? 0} men left</span>
         <span class="ln">${sd.kos ?? 0} cut down</span>`;
    const hale = wholeTag(sd);
    return `<div class="vsr-side${s === w ? ' won' : ''}${N > 1 ? ' team' : ''}" style="${sideStyle(s)}">
        <b class="who">Player ${s + 1}</b>${body}${hale}
        <span class="tally">${series ? S.wins[s] : VS.score[s]}</span>
      </div>`;
  };
  const taker = w < 0 ? '' : N > 1 ? `Player ${w + 1}` : esc(gens[w][0].name), match = over && series ? ` The match is theirs, ${S.wins[w]} to ${S.wins[1 - w]}.` : '';
  const head = w < 0 ? '<h1><span class="zh">平手</span>Draw</h1><p class="vsr-how">Time ran out with the two sides dead even. Nobody takes the round.</p>'
    : `<h1 style="color:${VS_SIDES[w].color2}"><span class="zh">勝</span>Player ${w + 1} wins${over && series ? ' the match' : series ? ' the round' : ''}</h1>
       <p class="vsr-how">${r.timeout ? `${taker} takes it ${how}.${match}` : `${taker} takes it: ${how}.${match}`}</p>`;
  // the loser of a round picks where the next is fought (and holds the gate, should they pick it); a draw is
  // fought again on the same field
  const picker = !over && w >= 0 ? `<div class="vsr-next" style="${sideStyle(1 - w)}"><b>Player ${2 - w} picks the next field</b>
      <div class="seg">${VS_FIELD_IDS.map((id) => `<button data-fd="${id}">${fieldName(id)}</button>`).join('')}</div><p data-n="field"></p></div>`
    : !over ? '<div class="vsr-next"><b>The round is fought again on the same field.</b></div>' : '';
  const m = el('div', 'vsr', `
    <div class="vsr-in">
      ${head}
      ${series ? `<p class="vsr-series">Round ${S.round} · best of ${VS.rules.bestOf} · first to ${need()}</p>` : ''}
      <div class="vsr-sides">${card(0)}<span class="vsr-vs">VS</span>${card(1)}</div>
      ${picker}
      <div class="row">
        <button class="btn ghost" data-a="leave">Leave</button>
        ${over ? `<button class="btn" data-a="pick">New officers</button><button class="btn primary" data-a="again">Rematch${kbd('Enter')}</button>`
    : `<button class="btn primary" data-a="next">Next round${kbd('Enter')}</button>`}
      </div>
    </div>`);
  const fieldUI = () => {
    m.querySelectorAll('[data-fd]').forEach((b) => b.classList.toggle('on', b.dataset.fd === S.field));
    const n = m.querySelector('.vsr-next [data-n=field]');
    if (n) n.textContent = `${VS_FIELDS[S.field].note}${S.field === 'gate' ? ` Player ${S.holder + 1} holds it.` : ''}`;
  };
  m.querySelectorAll('[data-fd]').forEach((b) => b.addEventListener('click', () => { S.field = b.dataset.fd; if (S.field === 'gate') S.holder = 1 - w; Audio.sfx('click'); fieldUI(); }));
  const act = (a) => {
    if (a === 'next') { Audio.sfx('confirm'); nextRound(app); }
    else if (a === 'again') { Audio.sfx('confirm'); startSeries(app); }
    else if (a === 'pick') { Audio.sfx('click'); VS.series = null; draftScreen(app); }
    else leave();
  };
  m.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
  const enter = () => act(over ? 'again' : 'next');
  show(app, m, { Enter: enter, NumpadEnter: enter });
  fieldUI();
  if (w >= 0) Audio.sfx('victory');
}
