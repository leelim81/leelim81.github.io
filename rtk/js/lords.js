// Warlords 群雄: two to four lords at the table, one to four of them players on one device and the rest the
// computer's, on a part of the map of 49 towns sized for them, or as large as they like (js/warmap.js). (With two players it is the game that was
// called Two lords; the save slot and the storage keys keep that name.)
//
// A week is played in two halves.
//   the councils   each lord in turn, the others looking away, gives the week's orders on the campaign map as a
//                  single player would: marches, building, recruiting, the court. The clock stands still. When a
//                  lord ends the turn, the marches ordered in it are sealed: the armies go back inside their walls
//                  and the orders are kept (s.lt.sealed), so the lords who plan later see nothing of them. Who
//                  plans first moves on by one every week.
//   the week       every lord's sealed orders go out together and seven days play out, the computer's lords
//                  moving as they always do. Nobody gives orders while it runs.
// Every battle has two sides, however many are at the table. A battle against a computer lord is the campaign's
// own battle, fought by the lord it concerns (the device is handed over first). When two players' armies meet, each
// makes a plan in secret (who leads, which formation, or to step back) and the battle is a Versus battle
// (js/versus.js) with the campaign's armies, the lower seat on the left pad. Its result is the campaign's: men lost
// stay lost, the beaten officer flees or is taken, the town changes hands. Armies of three lords that come to one
// town in the same week fight one after the other, in the order they arrive.
//
// A lord whose last town falls is out. The game ends when one lord at the table is left standing, when every player
// has fallen, or after the weeks agreed at the start, when the lord with the most towns wins (then officers, then
// men). The computer's lords at the table (s.rivals) can win; the other rulers on the map cannot, but march as boldly
// as the rest (js/strategy.js), and may be asked
// for an alliance (js/envoys.js). (A game saved before the computer took seats, one player alone on the whole map, is measured against the strongest other lord.)
// While a player's house still stands, the card at the end offers to play on (goOn): past the weeks agreed, until one
// lord stands; or, for the last lord standing, until every town on the map is theirs or their own last town falls.
//
// The engine side is in js/game.js (seats: Game.sit, isHuman, ledgerOf, seatLords, seatsAlive): the ledger of the
// lord whose turn it is lives in the game state and `s.player` is their side, so every campaign screen serves
// whoever is seated. The game is kept in a slot of its own (LORDS_SLOT) and never touches a campaign save.
//
// Online (js/online.js) the same game is played with every lord on a device of their own: the councils are held at the
// same time, and the players go by their user names. `LD.net` is then set, and takes over where the game on one device
// would pass the device round. While it tells this device what has already happened on another (`LD.echo`), what is
// shown is shown and nothing of the game's state is touched.
import { Engine } from './engine.js';
import { Audio } from './audio.js';
import { C } from './content.js';
import * as FULL from './data.js';
import { game, Game, GEN, CITY, fac, LORDS_SLOT, LORDS_SLOTS, WALL_DEF, DRILL } from './game.js';
import { el, esc, sleep, sealHTML, countDown } from './util.js';
import { gearLines, warText } from './gear.js';
import { loadVoices } from './voices.js';
import { portrait } from './portraits.js';
import { TROOPS } from './troops.js';
import { FORMATIONS, FORM_IDS, FORM_FX, historyDepth } from './formations.js';
import { Counsel } from './adviser.js';
import { isChinese, currentLang } from './lang.js';
import { VS_SIDES } from './versus.js';
import { keysOn, keyName, screenKeys } from './keys.js';
import { see, bump, flawlessCount, noteFlawless } from './career.js';
import { noteBadges } from './record.js';
import { settle, sealDeeds, sent, allyOf } from './envoys.js';
import { realmView, beside } from './warview.js';
import { MAP_SIZES, lordsMap, sizeTowns, realmPicture, chooseMap } from './warmap.js';
import { blackSunOf, sunReady, fadeLine, nameTag, did } from './reputeui.js';
import { tells, rumour, pactCard } from './envoyui.js';
import { guestLine, guestRumour } from './guests.js';
import { houseCard } from './prizeui.js';
import { standWords, SURE, CUT } from './laststand.js';
import { EDGES, townsOf } from './edges.js';
import { battleStrip, keep, keepToll, recap } from './aftermath.js';
import { wholeTag } from './flawless.js';

/** How long a game may be: a number of weeks, or 0 for no limit (until one lord is left). */
export const LORD_WEEKS = [8, 12, 24, 0];
/** How many lords may be at the table, players and the computer's together, and so how many may play. */
export const LORD_MAX = 4;
export const LORD_MIN = 2;
export { LORD_TOWNS, MAP_SIZES, lordsMap } from './warmap.js'; // (the map: its sizes, its towns, its picture)
/** The grey of a seat the computer plays. */
export const CPU_SEAT = { color: '#5d6670', color2: '#c9d1d8' };
/** How long each council may last, in seconds: 0 for no timer. */
export const LORD_CLOCKS = [0, 120, 240, 480];
/** A council's time left, as the HUD writes it (minutes and seconds). */
export const clockText = (t) => { const k = Math.ceil(Math.max(0, t)); return `${Math.floor(k / 60)}:${String(k % 60).padStart(2, '0')}`; };
/** The four seats' colours: the Versus pads' azure and crimson, then amber and violet. */
export const LORD_SEATS = [VS_SIDES[0], VS_SIDES[1], { color: '#b07a16', color2: '#ffe3a8' }, { color: '#7a52c9', color2: '#e4d6ff' }];
const STORE = 'rtk.lords';
// what the session holds: the app, who has the device, whether a council is open, and the setup screen's picks
// (`n` lords at the table, the first `p` of them players and the rest the computer's)
const LD = { app: null, wired: false, holder: -1, council: false, ending: false, n: 2, p: 2, picks: [null, null, null, null], weeks: 12, clock: 0, size: 'auto', home: null, tickT: null, net: null, echo: false };
/** For tests. */
export const lordsSession = LD;

const seatStyle = (i) => `--fc:${LORD_SEATS[i].color};--fc2:${LORD_SEATS[i].color2}`;
const kbd = (code) => (keysOn() ? ` <kbd>${keyName(code)}</kbd>` : '');
const lordOf = (f) => GEN[C.FACTIONS[f]?.ruler];
const seals = (f) => sealHTML(fac(f).zh, fac(f).color);
const who = (i) => LD.net?.name(i) || `Player ${i + 1}`; // (online: a user name, which holds nothing a page would read as markup)
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
/**
 * Everyone at the table, the players' seats first, then the computer's lords:
 *   [{ fac, cpu, fell, out, stats }, ...] (a seat's index here is its player's index in `s.lords`)
 */
const table = () => { const s = game.s; return [...s.lords.map((L) => ({ ...L, cpu: false })), ...(s.rivals || []).map((R) => ({ ...R, cpu: true }))]; };
const cpuStyle = `--fc:${CPU_SEAT.color};--fc2:${CPU_SEAT.color2}`;
const styleAt = (i) => (i < game.s.lords.length ? seatStyle(i) : cpuStyle);
const nameAt = (i) => (i < game.s.lords.length ? who(i) : 'Computer');
const standing = () => table().filter((X) => !X.fell).length;
const menOf = (f) => game.gensOf(f).reduce((n, id) => n + Math.round(game.st(id).troops), 0);
// who must not see what the player in seat `i` is about to do: nobody (alone), the other player, or the whole table
// (`foe`: the one seat it matters most to, when there are just two of them at the table)
const lookAway = (i, foe = 1 - i) => { const n = game.s.lords.length; return n < 2 || LD.net ? '' : n === 2 ? `${who(foe)}, look away.` : 'Everyone else, look away.'; };

/** "Player 1" for a side a person leads, or ''. */
export function lordTag(f) {
  const i = game.s?.lords ? game.seatOf(f) : -1;
  return i >= 0 ? who(i) : '';
}
/** The sides that are played on this device: the player's in a chapter, every player's lord in Warlords, online only one's own. */
export const lordsHere = () => (game.s?.lords ? (LD.net ? [game.s.lords[LD.net.seat]] : game.s.lords.filter((L) => !L.cpu)).map((L) => L?.fac) : [game.s?.player]);
/** Does anybody at this device still hold council, and read the news there? */
export const councilsHere = () => !!game.s?.lords && (LD.net ? [game.s.lords[LD.net.seat]] : game.s.lords).some((L) => L && !L.cpu && !L.fell);
/** May the map be picked now? Only by the lord whose council is open. */
export const lordsCanPick = () => !game.s?.lords || (LD.council && game.s.lt?.phase === 'plan');

// ---------------------------------------------------------------------------------------------------------------
// what the engine tells us (wired once; every handler is idle in a game with one player)
export function wire(app) {
  LD.app = app;
  if (LD.wired) return;
  LD.wired = true;
  setInterval(tick, 250);
  const note = (L, t) => { (L.news ||= []).push(t); if (L.news.length > 6) L.news.shift(); };
  game.on('econ', (ec) => {
    const s = game.s;
    if (!s?.lords || LD.echo) return;
    const L = s.lords[s.seat];
    note(L, `Taxes +${ec.gold}${ec.name?.gold ? ` (威 +${ec.name.gold})` : ''} gold. Harvest ${ec.food}${ec.name?.food ? ` (仁 +${ec.name.food})` : ''}, the soldiers ate ${ec.upkeep}: food ${ec.net >= 0 ? '+' : '−'}${Math.abs(ec.net)}.`);
    if (ec.hungry) note(L, 'The granaries are empty: no replacements arrive, and soldiers are deserting.');
  });
  // the towns that changed hands and what became of the officers, kept apart from the rest of the news (js/aftermath.js)
  game.on('city', (c, old, nw, by, info) => {
    const s = game.s;
    if (!s?.lords || LD.echo) return;
    for (const L of s.lords) if (!L.fell) keep(L, nw === L.fac ? { k: 'taken', c, f: old || null } : old === L.fac ? { k: 'lost', c, f: nw } : { k: 'else', c, f: nw });
    if (info?.how !== 'battle') keepToll(s, info?.toll);
  });
  game.on('battle', (res) => { const s = game.s; if (s?.lords && !LD.echo) keepToll(s, res.toll); });
  // a captive of the computer's who has gone over to it
  game.on('turned', (id, from, to) => { const L = game.s?.lords?.find((l) => l.fac === from); if (L && !LD.echo) keep(L, { k: 'turned', g: id, from, f: to }); });
  // what a lord's name did while the week played out (js/repute.js): a rank lost, a gate
  game.on('name', (x) => { const s = game.s; if (s?.lords && !LD.echo && x.to < x.from) note(s.lords[s.seat], fadeLine(x)); });
  game.on('gate', (x) => { const L = game.s?.lords?.find((l) => l.fac === x.by); if (L && !LD.echo) note(L, `威 ${CITY[x.city].name} opens its gate: nobody inside will fight you.`); });
  // the wars that began this week (js/strategy.js): what each lord hears of them at the next council
  game.on('war', (x) => { const s = game.s; if (s?.lords && !LD.echo) (s.warLog ||= []).push(x); });
  game.on('week', () => {
    const s = game.s;
    if (!s?.lords || s.over) return;
    if (!LD.echo) tellWars(s);
    const cfg = s.lordsCfg || {};
    if (cfg.weeks && s.week > cfg.weeks) { s.over = 'lords'; game.emit('over', 'lords'); return; }
    // (set here, inside the week's turnover, so the autosave that follows already holds the new round)
    newRound();
    LD.app.hold = true;
    if (LD.net) LD.net.week(); else LD.app.queue(() => council(LD.app));
  });
  // how an errand ended (js/envoys.js): a scene at the council of each lord it concerns, a line of news for the rest.
  // Everybody hears of it once and in one place: the feed on the map is for players who have no council any more
  // ('watch', js/app.js), and what two players at one device have sworn is told to the table at once, not at both councils.
  game.on('envoy', (r) => {
    const s = game.s;
    if (!s?.lords || LD.echo) return;
    const said = rumour(r), shared = !LD.net && !!r.by && !!r.to && r.by !== r.to && game.isHuman(r.by) && game.isHuman(r.to);
    if (r.k === 'pact' && shared) { LD.app.queue(() => pactCard(LD.app, r)); return; }
    for (const L of s.lords) {
      if (L.fell) continue;
      const t = tells(r, L.fac), line = t ? t.line : r.by !== L.fac && r.to !== L.fac && said;
      if (t?.scene) (L.inbox ||= []).push({ kind: 'envoy', ...r, ...(shared ? { shared } : {}) });
      if (line) note(L, line);
    }
    if (said) game.emit('log', said, 'watch', r.by);
  });
  // an officer who left one lord has asked another for a place (js/defect.js)
  game.on('guest', (r) => {
    const s = game.s;
    if (!s?.lords || LD.echo) return;
    const said = guestRumour(r);
    for (const L of s.lords) { const t = !L.fell && (guestLine(r, L.fac) || (r.to !== L.fac && said)); if (t) note(L, t); }
    if (said) game.emit('log', said, 'watch', r.to);
  });
  // a house that is not at the table has lost its last town to a player: everybody hears it at once (the prize: js/prizeui.js)
  game.on('fall', (f, by, c) => {
    const s = game.s;
    if (!s?.lords || !by || !game.isHuman(by) || table().some((x) => x.fac === f)) return;
    if (!LD.echo) for (const X of s.lords) if (X.fac !== by && !X.fell) note(X, `${lordOf(by).name} has taken ${CITY[c].name}, and the house of ${lordOf(f).name} is no more.`);
    LD.app.queue(() => houseCard(LD.app, f, by, c, LD.net ? 6 : 0));
  });
  // a lord's last town has fallen: with others still standing the game goes on, and the table is told
  game.on('lordfall', (i) => {
    const s = game.s, L = s.lords[i], g = lordOf(L.fac);
    if (!LD.echo) for (const X of s.lords) if (X !== L && !X.fell) note(X, `${g.name}'s house has fallen: ${who(i)} is out of the game.`);
    LD.app.queue(() => fallCard(LD.app, i));
  });
  // so has a computer lord's
  game.on('rivalfall', (r) => {
    const s = game.s, R = s.rivals[r], g = lordOf(R.fac);
    if (!LD.echo) for (const X of s.lords) if (!X.fell) note(X, `${g.name}'s house has fallen: the computer's lord is out of the game.`);
    LD.app.queue(() => fallCard(LD.app, s.lords.length + r));
  });
  game.on('over', (k) => { if (k === 'lords') LD.app.queue(() => lordsEnd(LD.app)); });
}
const WAR_NEWS = 2; // lines of it a council hears
/** What a lord is told of a war that began: who marched on whom, and why. */
export function warLine(x, f) {
  const a = lordOf(x.by).name, b = lordOf(x.to).name, c = CITY[x.city].name, m = allyOf(game, x.by), ally = m && m !== f ? lordOf(m).name : null;
  if (x.to === f) switch (x.why) {
    case 'weak': return `${a} has marched on your town of ${c}, which was weakly held.`;
    case 'empty': return `${a} has marched on your town of ${c}, which nobody was guarding.`;
    case 'busy': return `${a} has marched on your town of ${c}, while you are busy with another war.`;
    case 'lead': return `${a} has marched on your town of ${c}, because you are the strongest lord.`;
    case 'payback': return `${a} has marched on your town of ${c}, to pay you back.`;
    case 'together': return ally ? `${a} has marched on your town of ${c}, to help their ally ${ally}.` : `${a} has marched on your town of ${c}.`;
    case 'towns': return `${a} has marched on your town of ${c}, because you hold the most towns.`;
    case 'dread': return `${a} has marched on your town of ${c}, because the realm has come to fear you.`;
    case 'king': return `${a} has marched on your town of ${c}. The call to arms is one line long: all under heaven shall strike you down.`;
    default: return `${a} has marched on your town of ${c}.`;
  }
  switch (x.why) {
    case 'weak': return `${a} has marched on ${b}: ${c} was weakly held.`;
    case 'empty': return `${a} has marched on ${b}: nobody was guarding ${c}.`;
    case 'busy': return `${a} has marched on ${b}, who is busy with another war.`;
    case 'lead': return `${a} has marched on ${b}, the strongest lord.`;
    case 'payback': return `${a} has marched on ${b}, to pay back an attack.`;
    case 'together': return m === f ? `Your ally ${a} has marched on ${b}, to help you.` : ally ? `${a} has marched on ${b}, to help their ally ${ally}.` : `${a} has marched on ${b}.`;
    case 'towns': return `${a} has marched on ${b}, who holds the most towns.`;
    case 'dread': return `${a} has marched on ${b}, whom the realm has come to fear.`;
    case 'king': return `${a} has marched on ${b}, to bring down the Enemy of All.`;
    default: return `${a} has marched on ${b}.`;
  }
}
// For each lord at the table, the state of the war in a line or two: first what concerns them, then their neighbours.
// (Kept on the lord's own ledger as the week turns, so that every device online reads the same.)
function tellWars(s) {
  const log = s.warLog || [], lead = realmView(game).lead;
  delete s.warLog;
  for (const L of s.lords) {
    if (L.fell) continue;
    const near = beside(game, L.fac), mate = allyOf(game, L.fac);
    const rank = (x) => (x.to === L.fac ? 4 : x.by === mate || x.to === mate ? 3 : near.includes(x.to) || near.includes(x.by) ? 2 : 1);
    const l = log.filter((x) => x.by !== L.fac && s.facs[x.by]?.alive).sort((a, b) => rank(b) - rank(a)).map((x) => [rank(x), warLine(x, L.fac)]);
    if (lead && s.leadSaid !== lead) l.push(lead === L.fac ? [5, 'You are the strongest lord now, and the others will turn on you.'] : [3.5, `${lordOf(lead).name} is the strongest lord now, and the others will turn on them.`]);
    L.realm = [...new Set(l.sort((a, b) => b[0] - a[0]).map((x) => x[1]))].slice(0, WAR_NEWS);
  }
  s.leadSaid = lead;
}
// Said to the whole table, unless that fall has ended the game (the result card says it then).
// `i` counts the players' seats first, then the computer's lords.
function fallCard(app, i) {
  const s = game.s, X = s?.lords && table()[i];
  if (!X || s.over || game.lordsDone()) return null; // (the fall told before the game is called over: the end card says it)
  const g = lordOf(X.fac), left = standing();
  LD.holder = -1;
  app.updateHud(true); // (the fallen lord's chip is struck out behind the card)
  return app.ask(`${seals(X.fac)}${X.cpu ? `${esc(g.name)} is out` : `${who(i)} is out`}`,
    `<p>${X.fellTo ? `<b>${esc(lordOf(X.fellTo).name)}</b> took the last town of <b>${esc(g.name)}</b> in week ${s.week}.` : `The last town of <b>${esc(g.name)}</b> has fallen in week ${s.week}.`}</p>
     <p>${left === 1 ? 'One lord of the table still stands, and the game goes on.' : `${left} lords of the table still stand, and the game goes on.`}</p>
     <p class="lc-pass">${X.cpu ? 'The computer\'s lord can no longer win. Its officers who still live take service elsewhere or go home.'
    : LD.net ? `${who(i)} gives no more orders, and may stay to watch and talk.` : `${who(i)} gives no more orders, and may still join another lord's battle against the computer as a second commander.`}</p>`,
    [{ label: 'Continue', v: 1, cls: 'primary' }], LD.net ? 12 : 0);
}
/** A desertion or a betrayal in a lord's court is told to that lord, when their council opens. */
export function lordsDrama(d) {
  const s = game.s, L = (d.faction && s.lords.find((x) => x.fac === d.faction)) || s.lords[s.seat]; // (a prison opened by somebody else's war, an officer who has come from another house)
  (L.inbox ||= []).push(d);
}

// ---------------------------------------------------------------------------------------------------------------
// 1. the setup: who is who, and for how long
const majors = () => Object.values(FULL.FACTIONS).filter((F) => F.major);
const baseCities = (f) => townsOf(f).length;
const baseOfficers = (f) => FULL.GENERALS.filter((g) => g.faction === f && (g.status || 'active') === 'active').length + (EDGES[f]?.men || 0);
/** What a lord is better at than the others (js/edges.js): two words for the card, and the one line that says it. */
export const edgeTag = (f) => (EDGES[f] ? `<small class="edge">${esc(EDGES[f].tag)}</small>` : '');
export const edgeLine = (f) => (EDGES[f] ? `<b>${esc(baseGen(FULL.FACTIONS[f].ruler).name)}</b> · <span class="edge"><i class="zh">${EDGES[f].zh}</i>${esc(EDGES[f].tag)}.</span> ${esc(EDGES[f].line)}` : '');
const baseGen = (id) => FULL.GENERALS.find((g) => g.id === id);

function show(app, node, keys) {
  app.clearLayer();
  app.mode = 'versus';
  app.layer.appendChild(node);
  screenKeys(node, keys || {});
  return node;
}
/** What is saved of a game of Warlords, for the Continue button: { week, facs } or null. */
export function lordsSave() {
  try {
    const s = JSON.parse(Game.readSave(LORDS_SLOT) || 'null');
    return s?.lords && !s.over ? { week: s.week, facs: s.lords.map((L) => L.fac) } : null;
  } catch (e) { return null; }
}

/** The games of Warlords saved by hand (the Council menu's Save Game), slot by slot: { slot, n, week, weeks, lords, ai,
 *  savedAt } for a slot that holds one, or { slot, n } for an empty one. */
export function lordsSlots() {
  return LORDS_SLOTS.map((slot, i) => {
    try {
      const s = JSON.parse(Game.readSave(slot) || 'null');
      if (s?.lords) return { slot, n: i + 1, week: s.week, weeks: s.lordsCfg?.weeks || 0, savedAt: s.savedAt || '', lords: s.lords.map((L) => baseGen(FULL.FACTIONS[L.fac]?.ruler)?.name || L.fac), ai: (s.rivals || []).length };
    } catch (e) { /* a slot that cannot be read is shown empty */ }
    return { slot, n: i + 1 };
  });
}
// One saved game in a list: the week, who is at the table, and when it was saved.
const slotLine = (o) => (o.week ? `Week ${o.week}${o.weeks ? ` of ${o.weeks}` : ''} · ${esc(o.lords.join(', '))}${o.ai ? ` and ${plural(o.ai, 'computer lord')}` : ''}${o.savedAt ? ` · ${esc(new Date(o.savedAt).toLocaleString(isChinese() ? currentLang() : undefined))}` : ''}` : 'Empty');

/** Save Game in a game of Warlords: three slots of its own, apart from the campaign's and from the game kept for
 *  Continue. A slot keeps the game as it stands now, to be loaded from the Warlords screen whenever the players like. */
export function lordsSaveMenu(app) {
  const m = app.modal(`<h2><span class="zh">存</span>Save Game</h2>
      <p class="lsv-note">The game is also kept as it goes, for <b>Continue</b>. A slot keeps it as it stands now, to load later from the Warlords screen.</p>
      <div class="citypick">${lordsSlots().map((o) => `<button data-s="${o.slot}"><b>Slot ${o.n}${o.week ? ' · replace' : ''}</b><small>${slotLine(o)}</small></button>`).join('')}</div>
      <div class="row"><button class="btn ghost">Cancel</button></div>`, '', { dismiss: true });
  m.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
    m.close();
    const n = LORDS_SLOTS.indexOf(b.dataset.s) + 1;
    app.toast(app.save(b.dataset.s) ? `Saved to slot ${n}.` : 'Could not save.');
    Audio.sfx('confirm');
  }));
  m.querySelector('.row .btn').addEventListener('click', () => m.close());
}

/** The Warlords screen's Load: the games saved to a slot. `before` runs as one is chosen (the screen lets go of keys). */
function lordsLoadMenu(app, before) {
  const full = lordsSlots().filter((o) => o.week);
  const m = app.modal(`<h2><span class="zh">續</span>Load a saved game</h2>
      <div class="citypick">${full.map((o) => `<button data-s="${o.slot}"><b>Slot ${o.n}</b><small>${slotLine(o)}</small></button>`).join('')}</div>
      <div class="row"><button class="btn ghost">Back</button></div>`, '', { dismiss: true });
  m.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { m.close(); Audio.sfx('confirm'); before(); app.loadSlot(b.dataset.s); }));
  m.querySelector('.row .btn').addEventListener('click', () => m.close());
}

/** The words under the setup screen's Begin: how a game of `n` lords, `p` of them players, and `weeks` weeks ends. */
export function lordsRules(n, weeks, p = n) {
  if (n === 1) return weeks
    ? `After ${weeks} weeks the player wins by holding more towns than any other lord. The game is lost if the last town falls.`
    : 'The game is won when every town is taken, and lost when the last town falls.';
  const t = n === 2
    ? (weeks ? `After ${weeks} weeks the lord with more towns wins. A lord whose last town falls loses at once.` : 'The game ends when one lord\'s last town falls.')
    : (weeks ? `After ${weeks} weeks the lord with the most towns wins. A lord whose last town falls is out, and the last one standing wins at once.`
      : 'A lord whose last town falls is out. The last one standing wins.');
  // (with the computer at the table, its lords may win, and the game is over once no player stands)
  // (two at the table, one of them the computer's: the words for two already say it)
  return p >= n || n === 2 ? t : `${t} ${p === 1 ? 'If the player\'s last town falls, the game is lost.' : 'The game also ends if every player falls.'}`;
}
/** The colours of seat `i` on the setup screen: a player's, or the computer's grey. */
const setupStyle = (i) => (i < LD.p ? seatStyle(i) : cpuStyle);
const setupWho = (i) => (i < LD.p ? who(i) : 'Computer');

/** The setup screen. `back` returns to where it was opened from. */
export function lordsScreen(app, back) {
  wire(app);
  LD.home = back;
  try {
    const o = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (o) {
      if (LORD_WEEKS.includes(o.weeks)) LD.weeks = o.weeks;
      if (LORD_CLOCKS.includes(o.clock)) LD.clock = o.clock;
      if (MAP_SIZES.includes(o.size)) LD.size = o.size;
      // (a device that remembers a game of two lords from before there were four seats: two picks, no count)
      const got = Array.isArray(o.picks) ? o.picks.slice(0, LORD_MAX).map((f) => (FULL.FACTIONS[f]?.major ? f : null)) : [];
      if (got.every((f, i) => f === null || got.indexOf(f) === i)) LD.picks = [...got, null, null, null, null].slice(0, LORD_MAX);
      // (`n` was the count of players before the computer could take a seat: one player is now one of two lords)
      const n = Number.isInteger(o.n) && o.n >= 1 && o.n <= LORD_MAX ? o.n : 2;
      LD.n = Math.max(LORD_MIN, n);
      LD.p = Number.isInteger(o.p) && o.p >= 1 && o.p <= LD.n ? o.p : Math.min(n, LD.n);
    }
  } catch (e) { /* private mode */ }
  const saved = lordsSave(), slots = lordsSlots().some((o) => o.week);
  const slotHTML = (i) => `<div class="vsu-slot" data-s="${i}"></div>`;
  const m = el('div', 'vsetup vdraft vlords', `
    <div class="vsu-top">
      <button class="btn ghost back">Back${kbd('Escape')}</button>
      <h1><span class="zh">群雄</span>Warlords</h1>
      ${saved || slots ? `<span class="vlo-saves">${saved ? `<button class="btn ghost vsu-rnd" data-a="cont">Continue: week ${saved.week}</button>` : ''}${slots ? `<button class="btn ghost vsu-rnd" data-a="load">Load${kbd('KeyL')}</button>` : ''}</span>` : '<span></span>'}
    </div>
    <div class="vsu-body">
      <div class="vlo-col p1">${slotHTML(0)}${slotHTML(2)}</div>
      <div class="vsu-mid">
        <p class="vlo-how"></p>
        <div class="vsu-grid scroll"></div>
        <div class="vlo-len">
          <span class="vlo-opt"><b>Lords</b><div class="seg" role="group" aria-label="Lords">${[2, 3, 4].map((k) => `<button data-n="${k}" aria-label="${plural(k, 'lord')}">${k}</button>`).join('')}</div></span>
          <span class="vlo-opt"><b>Map${kbd('KeyM')}</b><div class="seg"><button class="vlo-map" data-map></button></div></span>
          <span class="vlo-opt"><b>Players</b><div class="seg" role="group" aria-label="Players">${[1, 2, 3, 4].map((k) => `<button data-p="${k}" aria-label="${plural(k, 'player')}">${k}</button>`).join('')}</div></span>
          <span class="vlo-opt"><b>Weeks</b><div class="seg" role="group" aria-label="Length">${LORD_WEEKS.map((w) => `<button data-w="${w}" aria-label="${w ? `${w} weeks` : 'No limit'}">${w || 'No limit'}</button>`).join('')}</div></span>
          <span class="vlo-opt"><b>Council timer</b><div class="seg" role="group" aria-label="Council timer">${LORD_CLOCKS.map((c) => `<button data-c="${c}" aria-label="${c ? `${c / 60} minutes for each council` : 'No timer'}">${c ? `${c / 60} min` : 'Off'}</button>`).join('')}</div></span>
        </div>
        <div class="vsu-foot"><span class="vsu-rules"></span><button class="btn primary vsu-go" disabled><span class="zh">戰</span> Begin${kbd('Enter')}</button></div>
      </div>
      <div class="vlo-col p2">${slotHTML(1)}${slotHTML(3)}<div class="vsu-slot cpu" data-cpu></div></div>
    </div>`);
  const grid = m.querySelector('.vsu-grid'), go = m.querySelector('.vsu-go');
  const picks = () => LD.picks.slice(0, LD.n);
  let look = null;
  const turn = () => picks().indexOf(null); // whose pick it is, or -1 when every seat has a lord
  const keep = () => { try { localStorage.setItem(STORE, JSON.stringify({ n: LD.n, p: LD.p, picks: LD.picks, weeks: LD.weeks, clock: LD.clock, size: LD.size })); } catch (e) { /* private mode */ } };
  const slot = (i) => {
    const box = m.querySelector(`.vsu-slot[data-s="${i}"]`), f = LD.picks[i], t = turn();
    box.hidden = i >= LD.n;
    if (box.hidden) return;
    box.setAttribute('style', setupStyle(i));
    box.classList.toggle('ai', i >= LD.p);
    box.classList.toggle('turn', t === i);
    box.classList.toggle('empty', !f);
    if (!f) { box.innerHTML = `<div class="vsu-pick"><b>${setupWho(i)}</b><span class="q zh">？</span><em>${t === i ? (i < LD.p ? 'Choose a lord' : 'Choose its lord') : 'Waiting'}</em></div>`; return; }
    const F = FULL.FACTIONS[f], g = baseGen(F.ruler);
    box.innerHTML = `<button class="vsu-pick" aria-label="${setupWho(i)}: ${esc(g.name)}. Press to choose again.">
        <b>${setupWho(i)}</b>
        <span class="por" style="background-image:url(${portrait(g, F)})"></span>
        <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
        <span class="ln"><span class="zh">${esc(F.zh)}</span>${F.name === g.name ? '' : ` ${esc(F.name)}`}</span>
        <span class="ln st">${plural(baseCities(f), 'town')} · ${plural(baseOfficers(f), 'officer')}</span>
        <span class="ln edge"><i class="zh">${EDGES[f].zh}</i>${esc(EDGES[f].line)}</span>
        <em>Press to change</em>
      </button>`;
    box.querySelector('button').addEventListener('click', () => { LD.picks[i] = null; keep(); Audio.sfx('select'); refresh(); });
  };
  const refresh = () => {
    const n = LD.n, p = LD.p, t = turn(), held = picks();
    // a lord taken by a seat that is no longer at the table is free again
    for (let i = 0; i < LORD_MAX; i++) slot(i);
    // the map: its towns, once every lord is chosen (the odd seat's place shows it with three at the table)
    const map = t < 0 ? lordsMap(held, LD.size) : null, towns = map ? map.cities.length : sizeTowns(LD.size, n);
    const cpu = m.querySelector('[data-cpu]');
    cpu.hidden = n % 2 === 0;
    cpu.innerHTML = `<button class="vsu-pick" data-map aria-label="The map: ${towns} towns. Press to choose its size."><b>The map</b>${map ? realmPicture({ lords: held, map, close: true }) : '<span class="q zh">地</span>'}<span class="ln">${towns} towns</span><em>Press to change</em></button>`;
    cpu.firstChild.addEventListener('click', mapTo);
    const mb = m.querySelector('.vlo-map');
    mb.textContent = `${towns} towns`;
    mb.setAttribute('aria-label', `The map: ${towns} towns. Press to choose its size.`);
    m.querySelector('.vlo-col.p1').classList.toggle('duo', n >= 3);
    m.querySelector('.vlo-col.p2').classList.toggle('duo', n >= 3);
    const ai = n - p;
    // (the lord just chosen, or the one under the mouse: what they are better at; before that, how the game goes)
    const how = m.querySelector('.vlo-how');
    how.classList.toggle('edges', !!look);
    if (look) how.innerHTML = edgeLine(look);
    else how.textContent = !ai
      ? 'Each player takes a lord. Every week each gives orders in secret, one after the other, then the week plays out. When two players\' armies meet, they fight it out.'
      : p === 1 ? `One player against ${ai === 1 ? 'a computer lord' : `${ai} computer lords`}. Every week the player gives orders, then the week plays out.`
        : `${p} players and ${ai === 1 ? 'a computer lord' : `${ai} computer lords`}. Every week each player gives orders in secret, then the week plays out. When two players' armies meet, they fight it out.`;
    grid.querySelectorAll('.vsu-card').forEach((c) => {
      const seat = held.indexOf(c.dataset.f);
      for (let i = 0; i < LORD_MAX; i++) c.classList.toggle(`p${i + 1}`, seat === i && i < p);
      c.classList.toggle('ai', seat >= p);
      c.disabled = seat >= 0 || t < 0;
      c.querySelector('.tag').textContent = seat < 0 ? '' : seat < p ? `P${seat + 1}` : 'AI';
    });
    m.querySelectorAll('[data-n]').forEach((b) => { const on = +b.dataset.n === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    m.querySelectorAll('[data-p]').forEach((b) => { const on = +b.dataset.p === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = +b.dataset.p > n; });
    m.querySelectorAll('[data-w]').forEach((b) => { const on = +b.dataset.w === LD.weeks; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    m.querySelectorAll('[data-c]').forEach((b) => { const on = +b.dataset.c === LD.clock; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    go.disabled = t >= 0;
    m.querySelector('.vsu-rules').textContent = `${lordsRules(n, LD.weeks, p)} The map holds ${towns} towns.${LD.clock ? ` Each council lasts ${LD.clock / 60} minutes.` : ''}`;
  };
  grid.innerHTML = majors().map((F) => {
    const g = baseGen(F.ruler);
    return `<button class="ocard vsu-card vlo-card" data-f="${F.id}" style="--fc:${F.color};background-image:url(${portrait(g, F)})" aria-label="${esc(g.name)}, ${esc(F.name)}">${sealHTML(F.zh, F.color)}<span class="tag"></span><span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}${edgeTag(F.id)}</span></button>`;
  }).join('');
  grid.querySelectorAll('.vsu-card').forEach((c) => c.addEventListener('click', () => {
    const t = turn();
    if (t < 0 || picks().includes(c.dataset.f)) return;
    // (the lord may still be held by a seat that has left the table: that seat gives it up)
    LD.picks = LD.picks.map((f) => (f === c.dataset.f ? null : f));
    LD.picks[t] = look = c.dataset.f;
    keep();
    Audio.sfx('confirm');
    refresh();
  }));
  const see1 = (c) => { if (look === c.dataset.f) return; look = c.dataset.f; const how = m.querySelector('.vlo-how'); how.classList.add('edges'); how.innerHTML = edgeLine(look); };
  grid.querySelectorAll('.vsu-card').forEach((c) => { c.addEventListener('pointerenter', () => see1(c)); c.addEventListener('focus', () => see1(c)); });
  // (fewer lords than players: the players come down with them)
  const lordsTo = (k) => { LD.n = k; LD.p = Math.min(LD.p, k); keep(); Audio.sfx('click'); refresh(); };
  const playersTo = (k) => { if (k > LD.n) return; LD.p = k; keep(); Audio.sfx('click'); refresh(); };
  const mapTo = () => chooseMap(app, { lords: picks().filter(Boolean), n: LD.n, size: LD.size, pick: (k) => { LD.size = k; keep(); refresh(); } });
  m.querySelector('.vlo-map').addEventListener('click', mapTo);
  m.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => lordsTo(+b.dataset.n)));
  m.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => playersTo(+b.dataset.p)));
  m.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { LD.weeks = +b.dataset.w; keep(); Audio.sfx('click'); refresh(); }));
  m.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { LD.clock = +b.dataset.c; keep(); Audio.sfx('click'); refresh(); }));
  const leave = () => { Audio.sfx('cancel'); LD.home?.(); };
  const start = async () => {
    if (turn() >= 0) return;
    // (a game already saved is written over only when the players say so)
    if (saved && !(await app.ask('Start a new game?', `<p>The game of Warlords already saved (week ${saved.week}, ${plural(saved.facs.length, 'player')}) will be replaced.</p>`, [{ label: 'Back', v: false, cls: 'ghost' }, { label: 'New game', v: true, cls: 'primary' }]))) return;
    Audio.sfx('confirm');
    screenKeys(null);
    app.startLords(picks().slice(0, LD.p), LD.weeks, LD.clock, picks().slice(LD.p), false, LD.size);
  };
  m.querySelector('.back').addEventListener('click', leave);
  m.querySelector('[data-a=cont]')?.addEventListener('click', () => { Audio.sfx('confirm'); screenKeys(null); app.loadSlot(LORDS_SLOT); });
  const load = () => { if (slots) lordsLoadMenu(app, () => screenKeys(null)); };
  m.querySelector('[data-a=load]')?.addEventListener('click', load);
  go.addEventListener('click', start);
  // (keys: 2 to 4 for the lords, P for one player more, round again to one, M for the map)
  const count = (k) => () => { if (k !== LD.n) lordsTo(k); };
  show(app, m, { Enter: start, NumpadEnter: start, Escape: leave, KeyL: load, KeyM: mapTo, Digit2: count(2), Digit3: count(3), Digit4: count(4), KeyP: () => playersTo(LD.p >= LD.n ? 1 : LD.p + 1) });
  refresh();
}

// ---------------------------------------------------------------------------------------------------------------
// 2. the week: a council for each lord still standing, then seven days
/** Draw up the week's round: who plans, in which order. (Exported for tests.) */
export function newRound() {
  // who plans first moves on by one every week (two at the table: they take turns)
  const s = game.s, up = game.seatsAlive(), k = up.length ? (s.week - 1) % up.length : 0;
  s.lt = { phase: 'plan', order: [...up.slice(k), ...up.slice(0, k)], k: 0, base: null, sealed: s.lords.map(() => []), deeds: s.lords.map(() => []) };
}

/** The map is on screen for a game of Warlords, new or loaded: take up the week where it stands. */
export function resumeLords(app) {
  wire(app);
  const s = game.s;
  LD.holder = -1;
  LD.council = false;
  LD.ending = false;
  app.hold = true;
  if (LD.net) { if (!s.lt) newRound(); dress(app); LD.net.resume(); return; }
  if (s.over) { app.queue(() => lordsEnd(app)); return; }
  if (!s.lt) newRound();
  dress(app);
  if (s.lt.phase === 'plan') app.queue(() => council(app));
  else play(app, true);
}

/** Open the council of the lord in `seat` on this device (online, where every lord's opens at once): their news, then
 *  the map is theirs. `left`: the seconds they have, when the councils are timed. */
export async function openCouncil(app, seat, left) {
  const s = game.s, lt = s.lt, L = s.lords[seat];
  LD.council = LD.ending = false;
  app.closeSheet();
  game.sit(seat);
  app.reseat();
  dress(app);
  const cap = C.FACTIONS[L.fac].capital, home = s.cities[cap]?.owner === L.fac ? cap : game.citiesOf(L.fac)[0];
  if (home) app.map.flyToCity(home, 60, 1.2);
  lt.base ||= s.armies.filter((a) => a.fac === L.fac).map((a) => a.id);
  lt.left ??= left ?? null;
  LD.holder = seat;
  await coverCard(app, seat);
  if (game.s !== s) return;
  LD.council = true;
  dress(app);
  for (const d of (L.inbox || []).splice(0)) await app.drama(d);
  app.councilNews();
  lordsHud(app);
}

// The lord whose turn it is takes the device, and their council opens.
async function council(app) {
  const s = game.s, lt = s.lt;
  if (!s.lords || s.over || !lt || lt.phase !== 'plan') return;
  // (a lord who fell after the order was drawn up gives no orders)
  while (lt.k < lt.order.length && s.lords[lt.order[lt.k]].fell) lt.k++;
  if (lt.k >= lt.order.length) { play(app); return; }
  const seat = lt.order[lt.k], L = s.lords[seat];
  LD.council = false;
  app.closeSheet();
  if (s.week > 1) sunReady(); // (fetched ahead: the scene of the last level of Dread comes without a wait)
  game.sit(seat);
  app.reseat();
  dress(app);
  const cap = C.FACTIONS[L.fac].capital, home = s.cities[cap]?.owner === L.fac ? cap : game.citiesOf(L.fac)[0];
  if (home) app.map.flyToCity(home, 60, 1.2);
  // The game as it stands at a cover is whole (the week has turned, or the last lord's orders are sealed) and is
  // where a saved game comes back in. A device put away now must keep this, not the moment before the week turned
  // (app.save() writes the last quiet moment while a card is up, and that was a second before the turnover).
  try { app.snap = JSON.stringify(s); app.snapT = performance.now(); } catch (e) { /* the older moment stays */ }
  await coverCard(app, seat);
  LD.holder = seat;
  // the armies this lord already has on the roads: what is ordered from now on is this week's, and will be sealed
  lt.base ||= s.armies.filter((a) => a.fac === L.fac).map((a) => a.id);
  LD.council = true;
  dress(app);
  for (const d of (L.inbox || []).splice(0)) await app.drama(d);
  app.councilNews();
  // (the council's clock runs from here: the news read out to the lord does not count against it)
  if (s.lordsCfg?.clock && LD.council && s.lt === lt && lt.left == null) lt.left = s.lordsCfg.clock;
  lordsHud(app);
}

const coverClock = (left) => `${clockText(left)} left of this council.`;
export function coverCard(app, seat) {
  const s = game.s, L = s.lords[seat], F = C.FACTIONS[L.fac], g = GEN[F.ruler], d = game.date(), cfg = s.lordsCfg || {};
  const news = (L.news || []).slice(-6), n = s.lords.length, away = lookAway(seat);
  const realm = (L.realm || []).map((t) => `<li class="war"><span class="zh">戰</span>${esc(t)}</li>`).join('');
  const week = recap(L); // (towns lost and taken, officers captured and killed)
  const body = week || news.length || realm ? `${week}<ul class="lc-news">${news.map((t) => `<li>${esc(t)}</li>`).join('')}${realm}</ul>`
    : `<p class="lc-news">March, build, recruit, and hold court as you see fit. When ${n === 1 ? 'the turn is ended' : n === 2 ? 'both lords have ended their turn' : 'every lord has ended their turn'}, the week plays out.</p>`;
  return new Promise((res) => {
    const m = app.modal(`<div class="lc" style="${seatStyle(seat)}">
        <div class="lc-por" style="background-image:url(${portrait(g, F)})"></div>
        <div class="lc-txt">
          <b class="lc-who">${who(seat)}</b>
          <h2><span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}${blackSunOf(L.fac)}</h2>
          <p class="lc-when">Week ${s.week}${cfg.weeks ? ` of ${cfg.weeks}` : ''} · ${d.season} ${d.year}</p>
          ${body}
          ${away ? `<p class="lc-pass"><b>${away}</b> What is ordered now stays sealed until the week begins.</p>` : ''}
          ${cfg.clock ? `<p class="lc-clock"><span class="zh">時</span> <span>${s.lt?.left != null ? coverClock(s.lt.left) : `${cfg.clock / 60} minutes for this council, from when it opens. When the time is up, the turn ends with what has been ordered.`}</span></p>` : ''}
          <div class="row"><button class="btn primary"><span class="zh">議</span>Open my council</button></div>
        </div>
      </div>`, 'lcover');
    m.querySelector('.btn').addEventListener('click', () => { Audio.sfx('open'); m.close(); L.news = []; L.recap = []; res(); });
  });
}

// What this council ordered: armies that were not on the roads when it opened. One still at its gate is a march
// to seal; one called back in the same council stands at its gate again.
function fresh(seat) {
  const s = game.s, f = s.lords[seat].fac, base = s.lt.base || [];
  return s.armies.filter((a) => a.fac === f && !base.includes(a.id));
}
/** Put this council's marches under seal: the armies go back inside their walls and the orders are kept. */
export function sealOrders(seat) {
  const s = game.s, lt = s.lt;
  for (const a of fresh(seat)) {
    const st = s.gens[a.gen];
    if (a.i === 0 && a.t === 0) {
      lt.sealed[seat].push([a.gen, a.dest]);
      s.armies = s.armies.filter((x) => x !== a);
      st.army = null;
      st.city = a.path[0];
      game.emit('army', a, 'end');
    } else if (a.t >= 1 && s.cities[a.dest]?.owner === a.fac) game.garrison(a, a.dest);
  }
  (lt.deeds ||= [])[seat] = sealDeeds(game); // (the envoys too: nobody sees who has left)
  return lt.sealed[seat].length;
}

function endTurn(app) {
  const s = game.s, lt = s.lt;
  if (!LD.council || LD.ending || app.running || !lt || lt.phase !== 'plan') return;
  LD.ending = true; // (a second press while the first is being asked about must not end the next lord's turn)
  app.queue(async () => {
    try { await endTurnNow(app, s, lt); } finally { LD.ending = false; }
  });
}
// the errands of the lord seated, for the card that ends the turn
function errands() {
  const l = sent(game, game.s.player).filter((d) => d.gen).map((d) => GEN[d.gen].name);
  return l.length ? ` On an errand: ${l.map(esc).join(' and ')}.` : '';
}
// the orders of the court not used, for the same card: none is kept for another week
function unspent(s) {
  return s.orders > 0 ? ` ${plural(s.orders, 'order')} of the court ${s.orders === 1 ? 'is' : 'are'} unspent, and will not carry over to next week.` : '';
}
async function endTurnNow(app, s, lt) {
  if (!LD.council || game.s !== s || s.lt !== lt || lt.phase !== 'plan') return;
  const seat = LD.net ? s.seat : lt.order[lt.k];
  const n = fresh(seat).filter((a) => a.i === 0 && a.t === 0).length;
  const next = lt.order.slice(lt.k + 1).find((i) => !s.lords[i].fell), last = next === undefined, seats = s.lords.length;
  const ok = await app.ask(LD.net ? 'End your turn?' : `End ${who(seat)}'s turn?`,
    `<p>${n ? `${plural(n, 'officer')} will march when the week begins.` : 'No army is ordered to march this week.'}${errands()}${unspent(s)}</p>
     <p>${LD.net ? LD.net.endWords() : seats === 1 ? 'The week then plays out.' : last ? `${seats === 2 ? 'Both lords have' : 'Every lord has'} then given their orders, and the week plays out.` : `Then pass the device to ${who(next)}.`}</p>`,
    [{ label: 'Back', v: false, cls: 'ghost' }, { label: 'End turn', v: true, cls: 'primary' }]);
  if (!ok || !LD.council) return;
  LD.council = false;
  app.closeSheet();
  sealOrders(seat);
  if (LD.net) { app.map.updateRoutes(); dress(app); LD.net.sealed(seat); return; }
  await nextCouncil(app, lt);
}
// the next lord's council, or the week when every lord has given orders
async function nextCouncil(app, lt) {
  app.dropNotes(); // (what this lord was told, a march and where it goes above all, is not for the next one)
  if (app.feedEl) app.feedEl.innerHTML = '';
  lt.k++;
  lt.base = null;
  lt.left = null;
  app.map.updateRoutes();
  if (lt.k < lt.order.length) await council(app);
  else play(app);
}

// ---- the council's clock (s.lordsCfg.clock): it runs while a council is open and the page is on screen ----
function tick() {
  const app = LD.app, s = game.s, lt = s?.lt, clk = s?.lordsCfg?.clock;
  if (!app || !s?.lords || !clk || s.over || !(LD.council || LD.net?.opening) || lt?.phase !== 'plan' || lt.left == null) { LD.tickT = null; showClock(); return; }
  const now = performance.now(), dt = LD.tickT == null || (document.hidden && !LD.net) ? 0 : Math.min(LD.net ? 60 : 0.5, (now - LD.tickT) / 1000); // (online the others are waiting: the time runs on)
  LD.tickT = now;
  const was = lt.left;
  lt.left = Math.max(0, lt.left - dt);
  if (was > 30 && lt.left <= 30) { Audio.sfx('drum'); app.toast(LD.net ? '30 seconds left in your council.' : `<b>${who(s.seat)}</b>: 30 seconds left in this council.`, 2500); }
  else if (was > 10 && lt.left <= 10) Audio.sfx('drum');
  showClock();
  // (time is up: the turn ends as soon as no panel or story scene is open, with what has been ordered)
  if (lt.left <= 0 && !LD.ending && app.modalDepth === 0 && !app.running) timeUp(app);
}
function showClock() {
  const ob = LD.app?.hud?.querySelector('.mh-obj.lords');
  if (!ob) return;
  let c = ob.querySelector('.lclk');
  const lt = game.s?.lt, on = !!(game.s?.lordsCfg?.clock && (LD.council || LD.net?.opening) && lt?.phase === 'plan' && lt.left != null);
  if (!c) { if (!on) return; c = el('b', 'lclk', '<span class="zh">時</span><span class="v"></span>'); c.setAttribute('role', 'timer'); ob.appendChild(c); }
  c.hidden = !on;
  if (!on) return;
  const v = clockText(lt.left);
  if (c._v !== v) { c._v = v; c.querySelector('.v').textContent = v; c.setAttribute('aria-label', `${v} left in this council`); }
  c.classList.toggle('low', lt.left <= 30);
  const cover = LD.net && document.querySelector('.lcover .lc-clock span:last-child'); // (online the time runs while the news is read)
  if (cover && cover.textContent !== coverClock(lt.left)) cover.textContent = coverClock(lt.left);
}
function timeUp(app) {
  const s = game.s, lt = s.lt;
  if (!LD.council || LD.ending || !lt || lt.phase !== 'plan') return;
  LD.ending = true;
  app.queue(async () => {
    try { await timeUpNow(app, s, lt); } finally { LD.ending = false; }
  });
}
async function timeUpNow(app, s, lt) {
  if (!LD.council || game.s !== s || s.lt !== lt || lt.phase !== 'plan') return;
  const seat = LD.net ? s.seat : lt.order[lt.k];
  if (app.marching) app.endMarchMode(); // (a march half ordered, its town not yet chosen, is not sent)
  LD.council = false;
  app.closeSheet();
  showClock();
  const n = sealOrders(seat);
  const next = lt.order.slice(lt.k + 1).find((i) => !s.lords[i].fell), seats = s.lords.length;
  Audio.sfx('gong');
  if (LD.net) { app.toast(`<b>Time is up.</b> ${n ? `${plural(n, 'officer')} will march when the week begins.` : 'No army was ordered to march this week.'}`); app.map.updateRoutes(); dress(app); LD.net.sealed(seat); return; }
  await app.ask(`Time is up for ${who(seat)}`,
    `<p>${n ? `${plural(n, 'officer')} will march when the week begins.` : 'No army was ordered to march this week.'}</p>
     <p>${seats === 1 || next === undefined ? 'The week now plays out.' : `Pass the device to ${who(next)}.`}</p>`,
    [{ label: 'Continue', v: true, cls: 'primary' }]);
  await nextCouncil(app, lt);
}

/** Every lord has planned: the sealed orders go out together and the clock runs to the end of the week. */
export function play(app, resumed = false) {
  const s = game.s, lt = s.lt;
  LD.council = false;
  if (!resumed) {
    lt.phase = 'play';
    // what the envoys bring comes first: a new ally is not marched on, and a road through a former ally's towns is closed
    const foes = (g, dest) => { const st = s.gens[g], p = st?.city && game.path(st.city, dest, st.faction); return p ? p.filter((c) => c !== st.city && s.cities[c].owner && !game.friendly(s.cities[c].owner, st.faction)) : []; };
    const go = lt.order.flatMap((seat) => (lt.sealed[seat] || []).map(([g, dest]) => ({ seat, g, dest, was: foes(g, dest) })));
    s.deeds = lt.order.flatMap((seat) => lt.deeds?.[seat] || []);
    lt.deeds = s.lords.map(() => []);
    settle(game);
    for (const { seat, g, dest, was } of go) {
      const L = s.lords[seat], own = s.cities[dest].owner, st = s.gens[g];
      const no = st?.faction !== L.fac ? `${GEN[g].name} did not march: another lord has won them over.` : own !== L.fac && game.friendly(own, L.fac) ? `${GEN[g].name} did not march: ${CITY[dest].name} is an ally's town now.`
        : foes(g, dest).some((c) => !was.includes(c)) ? `${GEN[g].name} did not march: the road to ${CITY[dest].name} is closed.` : '';
      if (no) { (L.news ||= []).push(no); if (L.news.length > 6) L.news.shift(); } else game.march(g, dest);
    }
    lt.sealed = s.lords.map(() => []);
    Audio.sfx('march');
    app.toast(`<b>Week ${s.week}</b>: the armies march.`);
  }
  app.closeSheet();
  app.hold = false;
  app.paused = false;
  app.speed = 2;
  dress(app);
  app.map.updateRoutes();
  app.updateHud(true);
}

// ---------------------------------------------------------------------------------------------------------------
// the map HUD of a game of Warlords: the score in the objective's place, and End turn where the clock's buttons were
export function dress(app) {
  const h = app.hud;
  if (!h) return;
  const phase = game.s.lt?.phase === 'plan' ? (LD.council ? 'lplan' : 'lwait') : 'lplay';
  h.classList.add('lords');
  for (const c of ['lplan', 'lwait', 'lplay']) h.classList.toggle(c, c === phase);
  h.classList.toggle('onl', !!LD.net); // (online nobody stops the clock, and the host alone sets its pace)
  h.classList.toggle('guest', !!LD.net && !LD.net.iHost);
  if (!h.querySelector('[data-a=endturn]')) {
    const b = el('button', 'ic endturn', '<span class="zh">畢</span>End turn');
    b.dataset.a = 'endturn';
    b.dataset.kc = 'E';
    b.addEventListener('click', () => { Audio.sfx('click'); endTurn(app); });
    h.querySelector('.mh-ctl').insertBefore(b, h.querySelector('[data-a=menu]'));
  }
  lordsHud(app);
}
/** Called as the map HUD refreshes. */
export function lordsHud(app) {
  const h = app.hud, s = game.s;
  if (!h || !s?.lords) return;
  const ob = h.querySelector('.mh-obj'), cfg = s.lordsCfg || {};
  ob.style.display = '';
  ob.classList.add('lords');
  const all = table(), n = all.length;
  ob.classList.toggle('many', n > 2);
  ob.querySelector('.objective-label').textContent = 'Warlords';
  const planning = s.lt?.phase === 'plan' && LD.council; // (the chip of the lord whose council is open is lit)
  ob.querySelector('.t').innerHTML = all.map((X, i) => `<span class="ls${planning && i === s.seat ? ' on' : ''}${X.fell ? ' out' : ''}${X.cpu ? ' cpu' : ''}" style="${styleAt(i)}" title="${nameAt(i)}: ${esc(lordOf(X.fac).name)}${X.fell ? ', fallen' : ''}"><i>${X.cpu ? 'AI' : `P${i + 1}`}</i>${seals(X.fac)}${X.fell ? '' : blackSunOf(X.fac)}<b>${game.citiesOf(X.fac).length}</b></span>`).join(n === 2 ? '<u>:</u>' : '');
  ob.querySelector('.wk').textContent = cfg.weeks ? `Week ${Math.min(s.week, cfg.weeks)} of ${cfg.weeks} · most towns wins`
    : `Week ${s.week} · ${n === 1 || cfg.on === 'realm' ? 'until the realm is one' : n === 2 ? 'until one lord falls' : 'until one lord stands'}`;
  // (the whole line is written here each time: this is called both as the HUD refreshes and as the phase changes)
  // (no longer than the campaign's own line, or End turn is pushed off a narrow screen; the towns are in the score)
  const sub = h.querySelector('.mh-fac .sub');
  if (sub) sub.textContent = `${LD.net ? who(LD.net.seat) : who(s.seat)} · ${plural(game.gensOf(s.player).length, 'officer')}`;
  showClock();
}

// ---------------------------------------------------------------------------------------------------------------
// 3. battles
const manned = (list) => { const l = list.filter((c) => c.troops > 0); return l.length ? l : list.slice(0, 1); };
const menIn = (list) => list.reduce((n, c) => n + c.troops, 0);

/** An army of a lord's has met an enemy (the engine's `encounter`, which waits on the answer). */
export async function lordsEncounter(app, e) {
  const s = game.s;
  if (!s || s.over) { game.pending = null; return; }
  if (LD.net) return LD.net.encounter(e);
  const a = game.seatOf(e.attFac), d = game.seatOf(e.defFac);
  if (a >= 0 && d >= 0) return lordsBattle(app, e);
  // against a computer lord: the campaign's own battle, for the lord it concerns
  const seat = a >= 0 ? a : d;
  game.sit(seat);
  app.reseat();
  if (LD.holder !== seat) {
    const foe = GEN[a >= 0 ? e.def : e.att], mine = GEN[a >= 0 ? e.att : e.def];
    const what = e.kind === 'siege'
      ? (a >= 0 ? `${esc(mine.name)} is before the walls of ${esc(CITY[e.city].name)}.` : `${esc(foe.name)} of ${esc(fac(e.attFac).name)} besieges ${esc(CITY[e.city].name)}.`)
      : `${esc(mine.name)} meets ${esc(foe.name)} of ${esc(fac(a >= 0 ? e.defFac : e.attFac).name)} on the road.`;
    await handCard(app, seat, what);
  }
  return app.handleEncounter(e);
}
function handCard(app, seat, what) {
  LD.holder = seat;
  const L = game.s.lords[seat], g = lordOf(L.fac);
  return app.ask(`${seals(L.fac)}${who(seat)}: ${esc(g.name)}`, `<p>${what}</p><p class="lc-pass">This battle is ${who(seat)}'s. Pass the device.</p>`, [{ label: 'To the field', v: 1, cls: 'primary' }]);
}

// Lord against lord: two players' armies, whoever else is at the table. Each plans in secret: the attacker first,
// then the defender, who sees who comes.
async function lordsBattle(app, e) {
  const s = game.s;
  app.closeSheet();
  if (e.kind === 'siege') app.map.flyToCity(e.city, 40, 0.9);
  else if (CITY[e.road?.[0]]) app.map.flyToCity(e.road[0], 40, 0.9);
  Audio.sfx('horn');
  // (a defender with a handful left and nowhere to go may leave it to an automatic battle: a button on their own plan.
  // Once they have, the rest of that siege goes the same way)
  const here = standKey(e);
  let quick = LD.stand === here && !!cornered(e);
  const forms = [game.formOf(e.att), game.formOf(e.def)]; // the attacker's and the defender's
  for (const k of quick ? [] : [0, 1]) {
    const f = k === 0 ? e.attFac : e.defFac;
    const ans = await planCard(app, e, k);
    if (ans.lead) {
      if (k === 0) { e.att = ans.lead; e.armyA = game.armyOf(ans.lead)?.id; if (e.kind === 'siege') e.def = game.bestDefender(e.city, e.att); } else { e.def = ans.lead; e.armyB = game.armyOf(ans.lead)?.id ?? null; }
    }
    if (ans.retreat) {
      const back = game.withdraw(e, f);
      game.pending = null;
      app.map.updateRoutes();
      await app.ask(`${seals(f)}${who(game.seatOf(f))} steps back`, `<p>${esc(GEN[back[0] || (k === 0 ? e.att : e.def)].name)}${back.length > 1 ? ` and ${plural(back.length - 1, 'other')}` : ''} will not fight here and ${back.length > 1 ? 'fall' : 'falls'} back on a town of their own.</p>`, [{ label: 'Continue', v: 1, cls: 'primary' }]);
      app.updateHud(true);
      return;
    }
    forms[k] = ans.form;
    if (ans.auto && cornered(e)) { quick = true; LD.stand = here; }
  }
  LD.holder = -1; // (the device lies between the two for the battle)
  e.formA = forms[0]; e.formD = forms[1];
  game.recordForm(e.att, forms[0]); game.recordForm(e.def, forms[1]);
  for (const [id, f] of [[e.att, forms[0]], [e.def, forms[1]]]) if (game.st(id)) game.st(id).form = f;
  const order = lordsOrder(e); // battle side → attacker (0) or defender (1)
  const r = quick ? null : await fight(app, e, order);
  const result = lordsResult(r, order) || game.autoFrom(e, asItStood(r, order)); // (called off from the pause card: settled from what still stands)
  game.pending = null;
  // the winner is seated while the result is written: the stores of a town taken, and the count of the won
  game.sit(game.seatOf(result.winner === 0 ? e.attFac : e.defFac));
  app.reseat();
  const res = game.applyResult(e, result);
  if (quick) res.leftBy = e.defFac;
  see([e.att, e.def, ...result.sides.flatMap((sd) => (sd.corps || []).map((c) => c.gen))], s); // (met on the field: they can be picked in Quick battle)
  app.map.refreshOwners();
  await resultCard(app, res);
  if (res.nextDefender && !s.over && s.cities[e.city]?.owner === e.defFac) {
    if ((quick && overrunNext(e, res)) || await askSiege(app, e, res.W, res.nextDefender)) game.continueSiege(res);
    else { game.withdraw(siegeBack(e, res.W), e.attFac); app.map.updateRoutes(); }
  }
  app.updateHud(true);
}
/** The siege of `e` as it stands for its winner `W`, who may step back from it (Game.withdraw). */
export const siegeBack = (e, W) => ({ kind: 'siege', att: W, attFac: e.attFac, city: e.city, defFac: e.defFac });
/** Between two players only the defender may leave a battle to chance: with a handful of men, and no way out (js/laststand.js). */
export const cornered = (e) => { const D = game.overrun(e); return D?.k === 1 ? D : null; };
/** The attacker's plan is still open when the defender leaves it to an auto battle (online): it says so there. */
export function tellPlan(f) {
  const n = document.querySelector('.modal.lplan .lp-told');
  if (n) { n.innerHTML = `<b>${esc(who(game.seatOf(f)))}</b> leaves it to an auto battle.`; n.hidden = false; }
}
/** Where, when, and against whom a battle was settled automatically: the rest of the same siege goes the same way. */
export const standKey = (e) => `${game.s.week}|${e.attFac}|${e.kind === 'siege' ? e.city : [...(e.road || [])].sort().join('-')}`;
export const overrunNext = (e, res) => cornered({ ...siegeBack(e, res.W), def: res.nextDefender });
/** The next defender rides out: does the attacker press on? */
export function askSiege(app, e, W, next, secs = 0) {
  const can = game.canWithdraw(siegeBack(e, W), e.attFac);
  const ws = game.st(W), men = menIn(game.battleCorps(W, e).filter((c) => c.troops > 0));
  return app.ask(`${seals(e.attFac)}${who(game.seatOf(e.attFac))}: the siege continues`,
    `<p><b>${esc(GEN[next].name)}</b> rides out to defend ${esc(CITY[e.city].name)}. ${esc(GEN[W].name)} has ${plural(men, 'man', 'men')} and ${Math.ceil(Math.max(0, ws.hp))} HP left.</p>${can ? game.cutOff(siegeBack(e, W), e.attFac) ? `<p class="hunger bad noway">${CUT}</p>` : '' : '<p class="hunger bad noway">No road home from here: this army must fight on.</p>'}`,
    [...(can ? [{ label: 'Retreat', v: false, cls: 'ghost' }] : []), { label: 'Press on', v: true, cls: 'primary' }], secs);
}

/** Who takes which pad: the lower seat has the left one (Player 1 against anyone; Player 3 against Player 4). */
export const lordsOrder = (e) => (game.seatOf(e.attFac) < game.seatOf(e.defFac) ? [0, 1] : [1, 0]);

const inOrder = (r, order) => [r.sides[order.indexOf(0)], r.sides[order.indexOf(1)]]; // the attacker's, then the defender's
/** What each side had left when a battle was called off (Game.autoFrom), or null. */
export const asItStood = (r, order) => (r?.ended && r.sides?.length === 2 ? inOrder(r, order) : null);

/**
 * A Versus battle's report as the campaign reads one: sides in the order attacker, defender. `order[i]` says which
 * of the two the battle's side i was (0 attacker, 1 defender). Null for a battle that was called off.
 */
export function lordsResult(r, order) {
  if (!r || r.ended || !r.sides?.length) return null;
  // a field dead even at the bell is the defender's: the one who came falls back
  const winner = r.winner === 0 || r.winner === 1 ? order[r.winner] : 1;
  return { winner, sides: inOrder(r, order), timeout: !!r.timeout || !!r.draw, withdraw: false, defeated: r.defeated };
}

// One lord's plan for a battle against the other, behind a card that hands the device over.
// (`secs`, online: the plan as it stands is taken after so long, with the other player waiting for it)
export async function planCard(app, e, k, secs = 0) {
  const s = game.s, f = k === 0 ? e.attFac : e.defFac, seat = game.seatOf(f), where = e.kind === 'siege' ? CITY[e.city] : CITY[e.road?.[0]];
  const title = e.kind === 'siege' ? `${k === 0 ? 'Siege of' : 'Defence of'} ${esc(where?.name || '')}` : `Field battle${where ? ` near ${esc(where.name)}` : ''}`;
  if (LD.holder !== seat) {
    LD.holder = seat;
    await app.ask(`${seals(f)}${who(seat)}: your plan`, `<p><b>${title}.</b> ${k === 0 ? `${esc(lordOf(e.attFac).name)}'s army has come up against ${esc(lordOf(e.defFac).name)}'s.` : `${esc(lordOf(e.attFac).name)}'s army is upon you.`}</p><p class="lc-pass"><b>${lookAway(seat, game.seatOf(k === 0 ? e.defFac : e.attFac))}</b></p>`, [{ label: 'Show my plan', v: 1, cls: 'primary' }]);
  }
  game.sit(seat);
  app.reseat();
  // who may lead: the officers marching together, or (behind walls) the garrison
  let mine = k === 0 ? e.att : e.def;
  const group = () => (k === 1 && e.kind === 'siege' ? game.gensIn(e.city) : game.companions(mine));
  const options = group();
  let form = game.formOf(mine);
  const can = game.canWithdraw(e, f), trap = k === 1 ? cornered(e) : null; // (js/laststand.js)
  return new Promise((res) => {
    const foeId = () => (k === 0 ? e.def : e.att);
    const side = (id, own) => {
      const g = GEN[id], st = game.st(id), list = manned(game.battleCorps(id, e)), F = fac(st.faction);
      return `<div class="sd" style="--fc:${F.color}"><div class="por" style="background-image:url(${portrait(g, F)})"></div>
        <div class="nm"><span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}</div>
        <div class="info">Lv${st.lv} · ${list.length > 1 ? `${menIn(list)} men in ${list.length} armies` : `${menIn(list)} ${TROOPS[list[0]?.type || st.type].name}`}</div>
        <div class="info">HP ${Math.ceil(Math.max(0, st.hp))} · ${warText(g, st)}</div>${gearLines(g, st)}</div>`;
    };
    // (the adviser knows the armies, and what formations this enemy has used; what the other player plans stays theirs)
    const K = new Counsel('fight', f), wit = K.A?.int ?? GEN[mine].int;
    const scouts = () => {
      const depth = historyDepth(wit), hist = game.formHistory(foeId(), depth);
      return !depth ? `Recalls nothing of ${esc(GEN[foeId()].name)}'s formations.`
        : hist.length ? `Their last ${hist.length > 1 ? `${hist.length} formations` : 'formation'}: <b>${hist.map((x) => `<span class="nw">${FORMATIONS[x].zh} ${FORMATIONS[x].name}</span>`).join(' → ')}</b>`
          : `${esc(GEN[foeId()].name)} has not been seen in battle yet.`;
    };
    const advice = () => {
      const a = k === 0 ? mine : e.att, d = k === 0 ? e.def : mine, p = game.fightOdds({ ...e, att: a, def: d, formA: form, formD: form }); // (by strength alone: js/app.js, `advice`)
      const q = K.reads(k === 0 ? p : 1 - p, `${foeId()}|${e.kind}|${e.city || (e.road || []).join('-')}`), own = menIn(manned(game.battleCorps(mine, e))), theirs = menIn(manned(game.battleCorps(foeId(), e)));
      const is = [e.kind !== 'siege' ? 'field' : k === 0 ? 'siege' : 'wall', own * 1.5 < theirs && 'few', own > theirs * 1.5 && 'many', game.starving(mine, e) && 'hungry'].filter(Boolean);
      return K.html(q, foeId(), { vs: foeId(), other: k === 0 ? e.defFac : e.attFac, city: e.city || e.road?.[0], is }, `<span class="lp-scout">${scouts()}</span>`);
    };
    const m = app.modal(`<div class="vs-l"><div class="title2"><span class="zh">${e.kind === 'siege' ? `${esc(where?.zh || '')}之戰` : '遭遇戰'}</span><span class="nw">${title}:</span> <span class="nw">${who(seat)}'s plan</span></div>
        <div class="sides"></div>
        <div class="lp-lead"></div>
      </div>
      <div class="vs-r"><div class="fmwrap"></div><div class="lp-adv"></div>
        <div class="row" style="justify-content:center">
          ${trap ? `<p class="lp-trap">${standWords(e, trap)} ${SURE}</p>` : '<p class="lp-told" hidden></p>'}
          ${can && game.cutOff(e, f) ? `<p class="lp-trap lp-cut">${CUT}</p>` : ''}
          ${can ? '<button class="btn ghost" data-v="retreat">Retreat</button>' : ''}
          ${trap ? '<button class="btn" data-v="auto" title="Settle the battle at once. It will be lost."><span class="zh">速</span>Auto battle</button>' : ''}
          <button class="btn primary" data-v="ready"><span class="zh">定</span>Ready</button>
        </div></div>`, 'vs lplan');
    m.style.cssText = seatStyle(seat);
    const draw = () => {
      m.querySelector('.sides').innerHTML = `${side(mine, true)}<div class="mid">VS</div>${side(foeId(), false)}`;
      const box = m.querySelector('.lp-lead');
      box.innerHTML = options.length > 1 ? '<b>Who leads</b><div class="pickgrid"></div>' : '';
      if (options.length > 1) for (const id of options) box.querySelector('.pickgrid').appendChild(app.ocard(id, () => {
        if (id === mine) return;
        mine = id;
        if (k === 0 && e.kind === 'siege') { e.att = id; e.def = game.bestDefender(e.city, id); }
        form = game.formOf(mine);
        Audio.sfx('select');
        draw();
      }, id === mine));
      m.querySelector('.fmwrap').innerHTML = `<div class="forms">${FORM_IDS.map((id) => { const F = FORMATIONS[id]; return `<button class="fm ${id === form ? 'on' : ''}" data-f="${id}" title="${esc(F.desc)}"><span class="zh">${F.zh}</span><span class="fn">${F.name}<small>${FORM_FX[id] || ''}</small></span></button>`; }).join('')}</div>`;
      m.querySelector('.lp-adv').innerHTML = advice();
    };
    m.querySelector('.fmwrap').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-f]');
      if (!b) return;
      form = b.dataset.f;
      Audio.sfx('select');
      draw();
    });
    const stop = secs ? countDown(m.querySelector('[data-v=ready]'), secs) : null;
    m.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      stop?.();
      Audio.sfx('confirm');
      m.close();
      res({ lead: mine, form, retreat: b.dataset.v === 'retreat', auto: b.dataset.v === 'auto' });
    }));
    draw();
    void s;
  });
}

// The battle itself: a Versus battle with the campaign's armies, the lower seat on the left whoever attacks.
// (`field`: how the field looks, when that has been settled already: online, the same for everyone)
export function lordsBattleConfig(app, e, order, field = app.fieldOf(e)) {
  const pair = game.battleSides(e), ids = [e.att, e.def], forms = [e.formA, e.formD];
  const side = (k) => {
    const X = pair[k], id = ids[k];
    return { gen: X.gen, fac: X.fac, troops: X.troops, type: X.type, hp: X.hp, state: X.state, ai: false, power: 1, hungry: game.starving(id, e), form: forms[k] || undefined, drill: X.state?.drilled ? DRILL : 1, corps: manned(game.battleCorps(id, e)) };
  };
  const holder = order.indexOf(1); // the battle side that holds the walls
  const seats = [game.seatOf(e.attFac), game.seatOf(e.defFac)];
  return {
    versus: true, walls: true,
    names: order.map((k) => who(seats[k])), // (the pads say whose they are: Player 3 and Player 4 fight as themselves)
    sides: order.map(side),
    time: field.time, weather: field.weather, place: field.place, flood: field.flood,
    siege: e.kind === 'siege' ? { side: holder, fac: pair[1].fac, kind: CITY[e.city]?.kind, fort: game.s.cities[e.city]?.fort || 0, wallDef: WALL_DEF } : null,
    title: null,
    // won unhurt: what the banner says it brings (and, on a device of one's own, the way to the next award only when it is one's own victory)
    flawless(side) { return { ...game.wholeGain(e, order[side]), count: (this.solo ?? side) === side ? flawlessCount() : null }; },
  };
}
// (`net`: js/netbattle.js, when the two players are on two devices)
export async function fight(app, e, order, net = null) {
  const cfg = net ? net.config : lordsBattleConfig(app, e, order);
  await app.fade(true);
  app.mode = 'battle';
  app.map.setLabelsVisible(false);
  app.layer.style.display = 'none';
  app.toasts.style.display = 'none';
  app.tutorial.hide();
  Engine.setScene(app.battle);
  Engine.tintTarget.setRGB(1, 1, 1);
  Engine.tint.setRGB(1, 1, 1);
  const p = app.battle.start({ ...cfg, curtain: () => app.fade(true) });
  net?.begin(app.battle);
  await Promise.race([loadVoices(), sleep(4000)]);
  await Engine.warm?.(app.battle);
  await net?.ready(); // (the other device may still be loading)
  await app.fade(false);
  const r = await p;
  noteFlawless(r, cfg.solo);
  await app.fade(true);
  Engine.setScene(app.map);
  app.applySeason(true);
  app.mode = 'map';
  app.map.setLabelsVisible(true);
  app.layer.style.display = '';
  app.toasts.style.display = '';
  Audio.music('map');
  Audio.ambience('map');
  await app.fade(false);
  noteBadges();
  return r;
}

// Who won, said to both. (`secs`, online: it closes itself after so long)
export function resultCard(app, res, secs = 0) {
  const e = res.e, wf = res.W === e.att ? e.attFac : e.defFac;
  // (every army of the side: a commander whose own men are gone may have two more behind them)
  const men = (i) => { const sd = res.r?.sides?.[i], id = i === 0 ? e.att : e.def; return sd ? (sd.corps || []).reduce((n, c) => n + (c.gen && c.gen !== id ? c.troops || 0 : 0), sd.troops || 0) : Math.round(game.st(id)?.troops || 0); };
  const card = (id, i) => {
    const g = GEN[id], sd = res.r?.sides?.[i] || {}, w = id === res.W, f = i === 0 ? e.attFac : e.defFac;
    const fate = !w && res.fate ? { slain: 'Slain', defiant: 'Died fighting', captured: 'Captured', surrendered: 'Surrendered', fled: 'Fled' }[res.fate] || '' : '';
    return `<div class="rs-side ${w ? 'w' : 'l'}"><div class="rs-por" style="background-image:url(${portrait(g, fac(f))})"><span class="zh">${w ? '勝' : '敗'}</span></div>
      <b>${esc(g.name)}</b><small>${esc(who(game.seatOf(f)))} · ${men(i)} troops left${sd.kos ? ` · ${sd.kos} KO` : ''}</small>${fate ? `<em>${fate}</em>` : ''}${wholeTag(sd)}</div>`;
  };
  const mark = { virtue: 'Virtue', dread: 'Dread' }; // (online the card is written from what the host sent)
  const toll = battleStrip(res, LD.net ? game.s.lords[LD.net.seat]?.fac ?? null : null); // (on one device both read the same card)
  const lines = res.lines.filter((l) => !l.told).map((l, i) => { const N = Object.hasOwn(mark, l.name) ? mark[l.name] : ''; return `<div class="${l.c === 'lvup' ? 'lvup' : N ? 'nm-line' : ''}" style="--i:${i}">${N ? nameTag(did(l.name, N)) + ' ' : ''}${esc(l.t)}</div>`; }).join('');
  // how it was decided. (An army is beaten when its officer is, whoever has more men left: without a word, a winner with
  // nobody behind them reads as a mistake)
  const lost = res.W === e.att ? 1 : 0, L = esc(GEN[lost ? e.def : e.att].name);
  const how = res.leftBy ? `<b>${esc(who(game.seatOf(res.leftBy)))}</b> left it to an auto battle.`
    : res.r?.off ? 'The battle was called off. The men still standing decided it.'
      : res.r?.auto ? 'The battle was settled on the field.'
        : res.r?.timeout ? (e.kind === 'siege' && lost === 0 ? 'Time ran out, and the walls held.' : 'Time ran out.')
          : res.r?.defeated && men(lost) > 0 ? `The army broke when <b>${L}</b> was beaten.` : '';
  return new Promise((done) => {
    const m = app.modal(`<div class="big win">勝</div>
      <h2 style="justify-content:center">${seals(wf)}${esc(who(game.seatOf(wf)))} wins the field</h2>
      <div class="rs-vs">${card(e.att, 0)}<i>VS</i>${card(e.def, 1)}</div>
      <div class="lines">${how ? `<div class="rs-how" style="--i:0">${how}</div>` : ''}${toll}${lines}</div>
      <div class="row" style="justify-content:center"><button class="btn primary">Continue</button></div>`, 'results');
    Audio.sfx('victory');
    setTimeout(() => m.isConnected && Audio.sfx('stamp'), 250);
    const stop = secs ? countDown(m.querySelector('.btn'), secs) : null;
    m.querySelector('.btn').addEventListener('click', () => { stop?.(); Audio.sfx('click'); m.close(); done(); });
  });
}

// ---------------------------------------------------------------------------------------------------------------
// 4. the end
const MEASURES = ['towns', 'officers', 'men'];
// the first measure on which two counts differ, and by how much `a` leads (null: dead even)
const lead = (a, b) => { for (const k of MEASURES) if (a[k] !== b[k]) return { k, d: a[k] - b[k] }; return null; };
/**
 * Who has won a game that is over (a seat counts the players first, then the computer's lords, as `table` does):
 *   { winner, how, score: [{ towns, officers, men, alive, out }, ...], rank: [seat, ...], rival }
 * `winner` is a seat, or -1. `rank` lists the seats from first to last: the standing by towns, officers, men, then
 * the fallen, the last to fall first. `how` is 'fall' (one lord left standing), 'both' (none left), 'even', or the
 * measure that decided it; 'realm' when the last lord standing has played on and taken every town. A player alone is measured against `rival`, the strongest other lord on the map
 * ({ fac, towns, officers, men }): 'towns' and the like when ahead, 'behind' (`by`: on which measure) when not,
 * 'alone' with no rival left, 'fallen' when the last town fell. (That is a game from before the computer took a
 * seat at the table; now a lone player sits with one to three computer lords, and 'players' is every player fallen.)
 */
export function lordsVerdict() {
  const s = game.s, all = table(), n = all.length;
  const count = (f) => ({ towns: game.citiesOf(f).length, officers: game.gensOf(f).length, men: menOf(f) });
  const score = all.map((L) => { const c = count(L.fac); return { ...c, alive: !L.fell && !!s.facs[L.fac]?.alive && c.towns > 0, out: L.out || 0 }; });
  const rank = score.map((x, i) => i).sort((a, b) => (score[b].alive - score[a].alive)
    || (score[a].alive ? (lead(score[b], score[a])?.d || 0) : score[b].out - score[a].out) || a - b);
  const up = rank.filter((i) => score[i].alive);
  let winner = -1, how = 'even', rival = null, by = null;
  if (n === 1) {
    if (!up.length) how = 'fallen';
    else {
      rival = Object.keys(s.facs).filter((f) => f !== s.lords[0].fac && s.facs[f].alive).map((f) => ({ fac: f, ...count(f) })).filter((x) => x.towns > 0)
        .sort((a, b) => lead(b, a)?.d || 0)[0] || null;
      const d = rival ? lead(score[0], rival) : null;
      if (!rival) { winner = 0; how = 'alone'; } else if (d && d.d > 0) { winner = 0; how = d.k; } else if (d) { how = 'behind'; by = d.k; }
    }
  } else if (!up.length) how = 'both';
  else if (up.length === 1) { winner = up[0]; how = s.lordsCfg?.on === 'realm' ? 'realm' : 'fall'; }
  // (every player has fallen with more than one of the computer's lords still standing: the strongest of them)
  else if (s.rivals && up[0] >= s.lords.length && !up.some((i) => i < s.lords.length)) { winner = up[0]; how = 'players'; }
  else { const d = lead(score[up[0]], score[up[1]]); if (d) { winner = up[0]; how = d.k; } }
  return { winner, how, score, rank, rival, by };
}

const PLACES = ['1st', '2nd', '3rd', '4th'];
/** The line under the result card's heading: why the game ended as it did. */
export function lordsHow(V) {
  const s = game.s, cfg = s.lordsCfg || {}, all = table(), n = all.length, w = V.winner;
  const name = (i) => esc(lordOf(all[i].fac).name), after = `After ${plural(cfg.weeks || Math.max(1, s.week - 1), 'week')}`;
  const told = (a, b, k, A, B) => (k === 'towns' ? `${A} holds ${plural(a.towns, 'town')} to ${B}'s ${b.towns}`
    : k === 'officers' ? `${A} holds as many towns as ${B}, and more officers: ${a.officers} to ${b.officers}`
      : `${A} holds as many towns and officers as ${B}, and more men: ${a.men} to ${b.men}`);
  if (n === 1) {
    const R = V.rival, rn = R ? esc(lordOf(R.fac)?.name || fac(R.fac).name) : '';
    return V.how === 'fallen' ? `${name(0)}'s last town has fallen.`
      : V.how === 'alone' ? `No other lord holds a town. The realm is ${name(0)}'s.`
        : V.how === 'even' ? `${after} ${name(0)} and ${rn} stand dead even.`
          : V.how === 'behind' ? `${after} ${told(R, V.score[0], V.by, rn, name(0))}.`
            : `${after} ${told(V.score[0], R, V.how, name(0), rn)}, the strongest of the other lords.`;
  }
  const second = V.rank[1];
  if (V.how === 'realm') return `Every town on the map is ${name(w)}'s. The realm is one.`;
  if (V.how === 'players') return s.lords.length === 1 ? `${name(0)}'s last town has fallen.` : 'Every player\'s house has fallen.';
  return V.how === 'fall' ? (n === 2 ? `${name(1 - w)}'s last town has fallen.` : `${name(w)} is the last lord standing.`)
    : V.how === 'both' ? `${n === 2 ? 'Both houses have' : 'Every house has'} fallen. The realm belongs to another.`
      : V.how === 'even' ? `${after} the ${n === 2 ? 'two' : 'leading'} lords stand dead even.`
        : `${after} ${told(V.score[w], V.score[second], V.how, name(w), name(second))}.`;
}

/**
 * May a game that is over be played on, and how? 'realm': one player's house is the last at the table, and other lords
 * still hold towns on the map. 'weeks': the time agreed has run out, and a player's house still stands. '' for no.
 */
export function mayGoOn(V = lordsVerdict()) {
  const s = game.s;
  if (!s?.lords || s.over !== 'lords' || V.how === 'realm' || !game.seatsAlive().length || game.oneRealm()) return '';
  return V.how === 'fall' ? (V.winner >= 0 && V.winner < s.lords.length ? 'realm' : '') : 'weeks';
}
/** Take up again a game that was over (the state alone: onMap shows it). False when there is nothing to play on for. */
export function goOn() {
  const s = game.s, on = mayGoOn();
  if (!on) return false;
  s.over = null;
  s.lordsCfg = { ...s.lordsCfg, weeks: 0, on };
  if (on === 'weeks') { newRound(); return true; } // (the week had turned when the time ran out: the councils are next)
  // the lord who is left has the realm against them: whoever still holds a town marches in earnest
  const me = s.lords[game.seatsAlive()[0]];
  for (const f of Object.keys(s.facs)) {
    if (f === me.fac || !s.facs[f].alive || !game.citiesOf(f).length) continue;
    (s.aiMods ||= {})[f] = { ...s.aiMods[f], major: true, aggression: Math.max(s.aiMods[f]?.aggression ?? C.FACTIONS[f]?.aggression ?? 0.4, 0.6) };
  }
  (me.news ||= []).push('The lords who are left know they are next, and now march against you.');
  return true;
}
/** From the card at the end back to the map (`resume`: and take up the week, or the council, where it stands). */
export function onMap(app, resume = true) {
  app.map.refreshOwners();
  app.enterMap();
  const f = game.s.player, cap = C.FACTIONS[f].capital, home = game.s.cities[cap]?.owner === f ? cap : game.citiesOf(f)[0];
  if (home) app.map.flyToCity(home, 60, 1.2);
  if (resume) resumeLords(app); else dress(app);
}

async function lordsEnd(app) {
  const s = game.s, V = lordsVerdict(), w = V.winner, all = table(), n = all.length, p = s.lords.length;
  app.hold = true;
  app.paused = true;
  app.closeSheet();
  if (!s.lordsCfg?.on) bump('lords'); // (a game played on is one game)
  noteBadges();
  if (LD.net) LD.net.ended(); else Game.deleteSave(LORDS_SLOT);
  Audio.music('victory', 'title');
  const side = (cls, style, whoIs, F, sc, lines, place) => {
    const g = GEN[F.ruler];
    return `<div class="vsr-side${cls}" style="${style}">
        <b class="who">${place ? `<i>${place}</i>` : ''}${whoIs}</b>
        <span class="por" style="background-image:url(${portrait(g, F)})"></span>
        <span class="nm"><i class="zh">${esc(g?.zh || '')}</i>${esc(g?.name || F.name)}${blackSunOf(F.id)}</span>
        ${lines.map((t) => `<span class="ln">${t}</span>`).join('')}
        <span class="tally">${sc.towns}</span>
      </div>`;
  };
  const card = (i, place) => {
    const L = all[i], sc = V.score[i], st = i === s.seat ? s.stats : L.stats;
    return side(i === w ? ' won' : '', styleAt(i), nameAt(i), C.FACTIONS[L.fac], sc,
      [sc.alive ? `${plural(sc.officers, 'officer')} · ${plural(sc.men, 'man', 'men')}` : `Fell in week ${L.fell || s.week}`,
        L.cpu ? 'Led by the computer' : `${plural(st?.battles || 0, 'battle')}, ${st?.wins || 0} won`], place);
  };
  // a player alone stands beside the strongest of the computer's lords
  const rivalCard = () => (V.rival ? side(w < 0 && V.how === 'behind' ? ' won' : '', `--fc:${fac(V.rival.fac).color};--fc2:#e8e2d2`, 'Computer', C.FACTIONS[V.rival.fac], V.rival,
    [`${plural(V.rival.officers, 'officer')} · ${plural(V.rival.men, 'man', 'men')}`, 'The strongest of the other lords']) : '');
  const cards = n === 1 ? `${card(0)}${V.rival ? `<span class="vsr-vs">VS</span>${rivalCard()}` : ''}`
    : n === 2 ? `${card(0)}<span class="vsr-vs">VS</span>${card(1)}`
      : V.rank.map((i, k) => card(i, PLACES[k])).join('');
  // (a computer lord's win is a defeat for a player alone, and for the table it is the computer's)
  const head = w >= p ? (p === 1 ? '<h1><span class="zh">敗</span>Defeat</h1>' : `<h1 style="color:${CPU_SEAT.color2}"><span class="zh">勝</span>The computer wins</h1>`)
    : w >= 0 ? `<h1 style="color:${LORD_SEATS[w].color2}"><span class="zh">勝</span>${p === 1 ? 'Victory' : `${who(w)} wins`}</h1>`
      : p === 1 && V.how !== 'even' ? '<h1><span class="zh">敗</span>Defeat</h1>' : '<h1><span class="zh">平手</span>No victor</h1>';
  const on = mayGoOn(V), theirs = on === 'realm' ? Object.values(s.cities).filter((c) => c.owner !== all[w].fac).length : 0;
  const m = el('div', `vsr lend n${n}${n === 1 && !V.rival ? ' solo' : ''}`, `
    <div class="vsr-in">
      ${head}
      <p class="vsr-how">${lordsHow(V)}</p>
      <p class="vsr-series">Warlords · ${s.rivals ? `${plural(n, 'lord')}, ${plural(p, 'player')}` : plural(n, 'player')} · ${plural(Math.max(1, s.week - 1), 'week')} · towns held</p>
      <div class="vsr-sides">${cards}</div>
      ${on ? `<p class="vsr-on">${on === 'realm' ? `Other lords still hold ${plural(theirs, 'town')} on the map. Play on to take the whole realm.` : 'Play on with no limit on the weeks, until one lord stands.'}</p>` : ''}
      <div class="row">
        <button class="btn ghost" data-a="title">${LD.net ? 'Leave the room' : 'Title'}</button>
        <button class="btn${on ? '' : ' primary'}" data-a="again">${LD.net ? 'Back to the room' : 'New game'}${kbd(on ? 'KeyN' : 'Enter')}</button>
        ${on ? `<button class="btn primary" data-a="on"><span class="zh">續</span>Play on${kbd('Enter')}</button>` : ''}
      </div>
    </div>`);
  // the week's news is done with: no note stays over the verdict, and none waits to come up after it
  app.toasts?.replaceChildren();
  app.toastQ = [];
  // behind the title's cover, as the Versus result is: the map idles there
  app.map.clearTokens();
  app.map.select(null);
  app.map.cinematic = true;
  app.map.setLabelsVisible(false);
  Engine.covered = true;
  const act = (a) => {
    Audio.sfx('confirm');
    if (a === 'on' && LD.net) { LD.net.playOn(m.querySelector('[data-a=on]')); return; }
    screenKeys(null);
    app.hold = false;
    if (a === 'on') { if (goOn()) { onMap(app); try { app.snap = JSON.stringify(game.s); app.snapT = performance.now(); } catch (e) { /* the next quiet moment is kept */ } app.save(); } return; }
    if (LD.net) { LD.net.after(a); return; }
    if (a === 'again') lordsScreen(app, LD.home || (() => app.title()));
    else app.title();
  };
  m.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
  const enter = () => act(on ? 'on' : 'again');
  show(app, m, { Enter: enter, NumpadEnter: enter, ...(on ? { KeyN: () => act('again') } : {}) });
  if (w >= 0 && w < p) Audio.sfx('victory');
}
