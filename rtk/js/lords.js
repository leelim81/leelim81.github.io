// Two lords 雙雄: two players on one device, each a lord on the whole map of 49 towns.
//
// A week is played in two halves.
//   the councils   each lord in turn, the other looking away, gives the week's orders on the campaign map as a
//                  single player would: marches, building, recruiting, the court. The clock stands still. When a
//                  lord ends the turn, the marches ordered in it are sealed: the armies go back inside their walls
//                  and the orders are kept (s.lt.sealed), so the second lord sees nothing of them. Who plans
//                  first changes every week.
//   the week       both lords' sealed orders go out together and seven days play out, the computer's lords
//                  moving as they always do. Nobody gives orders while it runs.
// A battle against a computer lord is the campaign's own battle, fought by the lord it concerns (the device is
// handed over first). When the two lords' armies meet, each makes a plan in secret (who leads, which formation, or
// to step back) and the battle is a Versus battle (js/versus.js) with the campaign's armies, Player 1 on the left.
// Its result is the campaign's: men lost stay lost, the beaten officer flees or is taken, the town changes hands.
//
// The game ends when a lord's last town falls, or after the weeks agreed at the start, when the lord with more
// towns wins (then officers, then men).
//
// The engine side is in js/game.js (seats: Game.sit, isHuman, ledgerOf, seatLords): the ledger of the lord whose
// turn it is lives in the game state and `s.player` is their side, so every campaign screen serves whoever is
// seated. The game is kept in a slot of its own (LORDS_SLOT) and never touches a campaign save.
import { Engine } from './engine.js';
import { Audio } from './audio.js';
import { C } from './content.js';
import * as FULL from './data.js';
import { game, Game, GEN, CITY, fac, LORDS_SLOT, WALL_DEF, DRILL } from './game.js';
import { el, esc, sealHTML } from './util.js';
import { portrait } from './portraits.js';
import { TROOPS } from './troops.js';
import { FORMATIONS, FORM_IDS, FORM_FX, historyDepth } from './formations.js';
import { VS_SIDES } from './versus.js';
import { keysOn, keyName, screenKeys } from './keys.js';

/** How long a game may be: a number of weeks, or 0 for "until a lord falls". */
export const LORD_WEEKS = [12, 24, 0];
const STORE = 'rtk.lords';
// what the session holds: the app, who has the device, whether a council is open, and the setup screen's picks
const LD = { app: null, wired: false, holder: -1, council: false, ending: false, picks: [null, null], weeks: LORD_WEEKS[0], home: null };
/** For tests. */
export const lordsSession = LD;

const seatStyle = (i) => `--fc:${VS_SIDES[i].color};--fc2:${VS_SIDES[i].color2}`;
const kbd = (code) => (keysOn() ? ` <kbd>${keyName(code)}</kbd>` : '');
const lordOf = (f) => GEN[C.FACTIONS[f]?.ruler];
const seals = (f) => sealHTML(fac(f).zh, fac(f).color);
const who = (i) => `Player ${i + 1}`;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const menOf = (f) => game.gensOf(f).reduce((n, id) => n + Math.round(game.st(id).troops), 0);

/** "Player 1" for a side a person leads, or ''. */
export function lordTag(f) {
  const i = game.s?.lords ? game.seatOf(f) : -1;
  return i >= 0 ? who(i) : '';
}
/** May the map be picked now? Only by the lord whose council is open. */
export const lordsCanPick = () => !game.s?.lords || (LD.council && game.s.lt?.phase === 'plan');

// ---------------------------------------------------------------------------------------------------------------
// what the engine tells us (wired once; every handler is idle in a game with one player)
function wire(app) {
  LD.app = app;
  if (LD.wired) return;
  LD.wired = true;
  const note = (L, t) => { (L.news ||= []).push(t); if (L.news.length > 6) L.news.shift(); };
  game.on('econ', (ec) => {
    const s = game.s;
    if (!s?.lords) return;
    const L = s.lords[s.seat];
    note(L, `Taxes +${ec.gold} gold. Harvest ${ec.food}, the soldiers ate ${ec.upkeep}: food ${ec.net >= 0 ? '+' : '−'}${Math.abs(ec.net)}.`);
    if (ec.hungry) note(L, 'The granaries are empty: no replacements arrive, and soldiers are deserting.');
  });
  game.on('city', (c, old, nw) => {
    const s = game.s;
    if (!s?.lords) return;
    for (const L of s.lords) {
      if (nw === L.fac) note(L, `${CITY[c].name} is taken${old ? ` from ${fac(old).name}` : ''}.`);
      else if (old === L.fac) note(L, `${CITY[c].name} is lost to ${fac(nw).name}.`);
    }
  });
  game.on('week', () => {
    const s = game.s;
    if (!s?.lords || s.over) return;
    const cfg = s.lordsCfg || {};
    if (cfg.weeks && s.week > cfg.weeks) { s.over = 'lords'; game.emit('over', 'lords'); return; }
    // (set here, inside the week's turnover, so the autosave that follows already holds the new round)
    newRound();
    LD.app.hold = true;
    LD.app.queue(() => council(LD.app));
  });
  game.on('over', (k) => { if (k === 'lords') LD.app.queue(() => lordsEnd(LD.app)); });
}
/** A desertion or a betrayal in a lord's court is told to that lord, when their council opens. */
export function lordsDrama(d) {
  const s = game.s;
  (s.lords[s.seat].inbox ||= []).push(d);
}

// ---------------------------------------------------------------------------------------------------------------
// 1. the setup: who is who, and for how long
const majors = () => Object.values(FULL.FACTIONS).filter((F) => F.major);
const baseCities = (f) => FULL.CITIES.filter((c) => c.owner === f).length;
const baseOfficers = (f) => FULL.GENERALS.filter((g) => g.faction === f && (g.status || 'active') === 'active').length;
const baseGen = (id) => FULL.GENERALS.find((g) => g.id === id);

function show(app, node, keys) {
  app.clearLayer();
  app.mode = 'versus';
  app.layer.appendChild(node);
  screenKeys(node, keys || {});
  return node;
}
/** What is saved of a game of two lords, for the Continue button: { week, facs } or null. */
export function lordsSave() {
  try {
    const s = JSON.parse(Game.readSave(LORDS_SLOT) || 'null');
    return s?.lords && !s.over ? { week: s.week, facs: s.lords.map((L) => L.fac) } : null;
  } catch (e) { return null; }
}

/** The setup screen. `back` returns to where it was opened from. */
export function lordsScreen(app, back) {
  wire(app);
  LD.home = back;
  try {
    const o = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (o) {
      if (LORD_WEEKS.includes(o.weeks)) LD.weeks = o.weeks;
      if (Array.isArray(o.picks) && o.picks.length === 2 && o.picks[0] !== o.picks[1] && o.picks.every((f) => f === null || FULL.FACTIONS[f]?.major)) LD.picks = [...o.picks];
    }
  } catch (e) { /* private mode */ }
  const saved = lordsSave();
  const m = el('div', 'vsetup vdraft vlords', `
    <div class="vsu-top">
      <button class="btn ghost back">Back${kbd('Escape')}</button>
      <h1><span class="zh">雙雄</span>Two lords</h1>
      ${saved ? `<button class="btn ghost vsu-rnd" data-a="cont">Continue: week ${saved.week}</button>` : '<span></span>'}
    </div>
    <div class="vsu-body">
      <div class="vsu-slot p1" data-s="0" style="${seatStyle(0)}"></div>
      <div class="vsu-mid">
        <p class="vlo-how">Each player takes a lord. Every week you give your orders in secret, one after the other, then the week plays out. When your armies meet, you fight it out.</p>
        <div class="vsu-grid scroll"></div>
        <div class="vlo-len"><b>Length</b><div class="seg">${LORD_WEEKS.map((w) => `<button data-w="${w}">${w ? `${w} weeks` : 'Until one falls'}</button>`).join('')}</div></div>
        <div class="vsu-foot"><span class="vsu-rules"></span><button class="btn primary vsu-go" disabled><span class="zh">戰</span> Begin${kbd('Enter')}</button></div>
      </div>
      <div class="vsu-slot p2" data-s="1" style="${seatStyle(1)}"></div>
    </div>`);
  const grid = m.querySelector('.vsu-grid'), go = m.querySelector('.vsu-go');
  const turn = () => (LD.picks[0] === null ? 0 : LD.picks[1] === null ? 1 : -1);
  const keep = () => { try { localStorage.setItem(STORE, JSON.stringify({ picks: LD.picks, weeks: LD.weeks })); } catch (e) { /* private mode */ } };
  const slot = (i) => {
    const box = m.querySelector(`.vsu-slot[data-s="${i}"]`), f = LD.picks[i], t = turn();
    box.classList.toggle('turn', t === i);
    box.classList.toggle('empty', !f);
    if (!f) { box.innerHTML = `<div class="vsu-pick"><b>${who(i)}</b><span class="q zh">？</span><em>${t === i ? 'Choose a lord' : 'Waiting'}</em></div>`; return; }
    const F = FULL.FACTIONS[f], g = baseGen(F.ruler);
    box.innerHTML = `<button class="vsu-pick" aria-label="${who(i)}: ${esc(g.name)}. Press to choose again.">
        <b>${who(i)}</b>
        <span class="por" style="background-image:url(${portrait(g, F)})"></span>
        <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
        <span class="ln"><span class="zh">${esc(F.zh)}</span> ${esc(F.name)}</span>
        <span class="ln st">${plural(baseCities(f), 'town')} · ${plural(baseOfficers(f), 'officer')}</span>
        <span class="ln st">Capital: ${esc(FULL.CITIES.find((c) => c.id === F.capital)?.name || '')}</span>
        <em>Press to change</em>
      </button>`;
    box.querySelector('button').addEventListener('click', () => { LD.picks[i] = null; keep(); Audio.sfx('select'); refresh(); });
  };
  const refresh = () => {
    slot(0); slot(1);
    const t = turn();
    grid.querySelectorAll('.vsu-card').forEach((c) => {
      const s = LD.picks.indexOf(c.dataset.f);
      c.classList.toggle('p1', s === 0);
      c.classList.toggle('p2', s === 1);
      c.disabled = s >= 0 || t < 0;
      c.querySelector('.tag').textContent = s >= 0 ? `P${s + 1}` : '';
    });
    m.querySelectorAll('[data-w]').forEach((b) => b.classList.toggle('on', +b.dataset.w === LD.weeks));
    go.disabled = t >= 0;
    m.querySelector('.vsu-rules').textContent = LD.weeks
      ? `After ${LD.weeks} weeks the lord with more towns wins. A lord whose last town falls loses at once.`
      : 'The game ends when one lord\'s last town falls.';
  };
  grid.innerHTML = majors().map((F) => {
    const g = baseGen(F.ruler);
    return `<button class="ocard vsu-card vlo-card" data-f="${F.id}" style="--fc:${F.color};background-image:url(${portrait(g, F)})" aria-label="${esc(g.name)}, ${esc(F.name)}">${sealHTML(F.zh, F.color)}<span class="tag"></span><span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span></button>`;
  }).join('');
  grid.querySelectorAll('.vsu-card').forEach((c) => c.addEventListener('click', () => {
    const t = turn();
    if (t < 0 || LD.picks.includes(c.dataset.f)) return;
    LD.picks[t] = c.dataset.f;
    keep();
    Audio.sfx('confirm');
    refresh();
  }));
  m.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { LD.weeks = +b.dataset.w; keep(); Audio.sfx('click'); refresh(); }));
  const leave = () => { Audio.sfx('cancel'); LD.home?.(); };
  const start = async () => {
    if (turn() >= 0) return;
    // (a game already saved is written over only when the players say so)
    if (saved && !(await app.ask('Start a new game?', `<p>The game of two lords already saved (week ${saved.week}) will be replaced.</p>`, [{ label: 'Back', v: false, cls: 'ghost' }, { label: 'New game', v: true, cls: 'primary' }]))) return;
    Audio.sfx('confirm');
    screenKeys(null);
    app.startLords([...LD.picks], LD.weeks);
  };
  m.querySelector('.back').addEventListener('click', leave);
  m.querySelector('[data-a=cont]')?.addEventListener('click', () => { Audio.sfx('confirm'); screenKeys(null); app.loadSlot(LORDS_SLOT); });
  go.addEventListener('click', start);
  show(app, m, { Enter: start, NumpadEnter: start, Escape: leave });
  refresh();
}

// ---------------------------------------------------------------------------------------------------------------
// 2. the week: two councils, then seven days
function newRound() {
  const s = game.s, first = (s.week - 1) % 2; // who plans first changes every week
  s.lt = { phase: 'plan', order: [first, 1 - first], k: 0, base: null, sealed: [[], []] };
}

/** The map is on screen for a game of two lords, new or loaded: take up the week where it stands. */
export function resumeLords(app) {
  wire(app);
  const s = game.s;
  LD.holder = -1;
  LD.council = false;
  LD.ending = false;
  app.hold = true;
  if (s.over) { app.queue(() => lordsEnd(app)); return; }
  if (!s.lt) newRound();
  dress(app);
  if (s.lt.phase === 'plan') app.queue(() => council(app));
  else play(app, true);
}

// The lord whose turn it is takes the device, and their council opens.
async function council(app) {
  const s = game.s, lt = s.lt;
  if (!s.lords || s.over || !lt || lt.phase !== 'plan') return;
  const seat = lt.order[lt.k], L = s.lords[seat];
  LD.council = false;
  app.closeSheet();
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
}

function coverCard(app, seat) {
  const s = game.s, L = s.lords[seat], F = C.FACTIONS[L.fac], g = GEN[F.ruler], d = game.date(), cfg = s.lordsCfg || {};
  const news = (L.news || []).slice(-6);
  const body = news.length ? `<ul class="lc-news">${news.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
    : '<p class="lc-news">March, build, recruit, and hold court as you see fit. When both lords have ended their turn, the week plays out.</p>';
  return new Promise((res) => {
    const m = app.modal(`<div class="lc" style="${seatStyle(seat)}">
        <div class="lc-por" style="background-image:url(${portrait(g, F)})"></div>
        <div class="lc-txt">
          <b class="lc-who">${who(seat)}</b>
          <h2><span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}</h2>
          <p class="lc-when">Week ${s.week}${cfg.weeks ? ` of ${cfg.weeks}` : ''} · ${d.season} ${d.year}</p>
          ${body}
          <p class="lc-pass"><b>${who(1 - seat)}, look away.</b> What is ordered now stays sealed until the week begins.</p>
          <div class="row"><button class="btn primary"><span class="zh">議</span>Open my council</button></div>
        </div>
      </div>`, 'lcover');
    m.querySelector('.btn').addEventListener('click', () => { Audio.sfx('open'); m.close(); L.news = []; res(); });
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
async function endTurnNow(app, s, lt) {
  if (!LD.council || game.s !== s || s.lt !== lt || lt.phase !== 'plan') return;
  const seat = lt.order[lt.k];
  const n = fresh(seat).filter((a) => a.i === 0 && a.t === 0).length;
  const last = lt.k + 1 >= lt.order.length;
  const ok = await app.ask(`End ${who(seat)}'s turn?`,
    `<p>${n ? `${plural(n, 'officer')} will march when the week begins.` : 'No army is ordered to march this week.'}${s.orders > 0 ? ` ${plural(s.orders, 'order')} of the court ${s.orders === 1 ? 'is' : 'are'} unspent and will keep.` : ''}</p>
     <p>${last ? 'Both lords have then given their orders, and the week plays out.' : `Then pass the device to ${who(lt.order[lt.k + 1])}.`}</p>`,
    [{ label: 'Back', v: false, cls: 'ghost' }, { label: 'End turn', v: true, cls: 'primary' }]);
  if (!ok) return;
  LD.council = false;
  app.closeSheet();
  sealOrders(seat);
  lt.k++;
  lt.base = null;
  app.map.updateRoutes();
  if (lt.k < lt.order.length) await council(app);
  else play(app);
}

// Both lords have planned: the sealed orders go out together and the clock runs to the end of the week.
function play(app, resumed = false) {
  const s = game.s, lt = s.lt;
  LD.council = false;
  if (!resumed) {
    lt.phase = 'play';
    for (const seat of lt.order) for (const [g, dest] of lt.sealed[seat]) game.march(g, dest);
    lt.sealed = [[], []];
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
// the map HUD of a game of two lords: the score in the objective's place, and End turn where the clock's buttons were
function dress(app) {
  const h = app.hud;
  if (!h) return;
  const phase = game.s.lt?.phase === 'plan' ? (LD.council ? 'lplan' : 'lwait') : 'lplay';
  h.classList.add('lords');
  for (const c of ['lplan', 'lwait', 'lplay']) h.classList.toggle(c, c === phase);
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
  ob.querySelector('.objective-label').textContent = 'Two lords';
  const planning = s.lt?.phase === 'plan' && LD.council; // (the chip of the lord whose council is open is lit)
  ob.querySelector('.t').innerHTML = s.lords.map((L, i) => `<span class="ls${planning && i === s.seat ? ' on' : ''}" style="${seatStyle(i)}"><i>P${i + 1}</i>${seals(L.fac)}<b>${game.citiesOf(L.fac).length}</b></span>`).join('<u>:</u>');
  ob.querySelector('.wk').textContent = cfg.weeks ? `Week ${Math.min(s.week, cfg.weeks)} of ${cfg.weeks} · most towns wins` : `Week ${s.week} · until one lord falls`;
  // (the whole line is written here each time: this is called both as the HUD refreshes and as the phase changes)
  // (no longer than the campaign's own line, or End turn is pushed off a narrow screen; the towns are in the score)
  const sub = h.querySelector('.mh-fac .sub');
  if (sub) sub.textContent = `${who(s.seat)} · ${plural(game.gensOf(s.player).length, 'officer')}`;
}

// ---------------------------------------------------------------------------------------------------------------
// 3. battles
const manned = (list) => { const l = list.filter((c) => c.troops > 0); return l.length ? l : list.slice(0, 1); };
const menIn = (list) => list.reduce((n, c) => n + c.troops, 0);

/** An army of a lord's has met an enemy (the engine's `encounter`, which waits on the answer). */
export async function lordsEncounter(app, e) {
  const s = game.s;
  if (!s || s.over) { game.pending = null; return; }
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

// Lord against lord. Each plans in secret: the attacker first, then the defender, who sees who comes.
async function lordsBattle(app, e) {
  const s = game.s;
  app.closeSheet();
  if (e.kind === 'siege') app.map.flyToCity(e.city, 40, 0.9);
  else if (CITY[e.road?.[0]]) app.map.flyToCity(e.road[0], 40, 0.9);
  Audio.sfx('horn');
  const forms = [null, null]; // the attacker's and the defender's
  for (const k of [0, 1]) {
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
  }
  LD.holder = -1; // (the device lies between the two for the battle)
  e.formA = forms[0]; e.formD = forms[1];
  game.recordForm(e.att, forms[0]); game.recordForm(e.def, forms[1]);
  for (const [id, f] of [[e.att, forms[0]], [e.def, forms[1]]]) if (game.st(id)) game.st(id).form = f;
  const order = game.seatOf(e.attFac) === 0 ? [0, 1] : [1, 0]; // battle side → attacker (0) or defender (1)
  const r = await fight(app, e, order);
  const result = lordsResult(r, order) || game.autoResolve(e); // called off from the pause card: settled on the field
  game.pending = null;
  // the winner is seated while the result is written: the stores of a town taken, and the count of the won
  game.sit(game.seatOf(result.winner === 0 ? e.attFac : e.defFac));
  app.reseat();
  const res = game.applyResult(e, result);
  app.map.refreshOwners();
  await resultCard(app, res);
  if (res.nextDefender && !s.over && s.cities[e.city]?.owner === e.defFac) {
    const back = { kind: 'siege', att: res.W, attFac: e.attFac, city: e.city, defFac: e.defFac };
    const can = game.canWithdraw(back, e.attFac);
    const ws = game.st(res.W), men = menIn(game.battleCorps(res.W, e).filter((c) => c.troops > 0));
    const go = await app.ask(`${seals(e.attFac)}${who(game.seatOf(e.attFac))}: the siege continues`,
      `<p><b>${esc(GEN[res.nextDefender].name)}</b> rides out to defend ${esc(CITY[e.city].name)}. ${esc(GEN[res.W].name)} has ${plural(men, 'man', 'men')} and ${Math.ceil(Math.max(0, ws.hp))} HP left.</p>${can ? '' : '<p class="hunger bad noway">No road home from here: this army must fight on.</p>'}`,
      [...(can ? [{ label: 'Retreat', v: false, cls: 'ghost' }] : []), { label: 'Press on', v: true, cls: 'primary' }]);
    if (go) game.continueSiege(res);
    else { game.withdraw(back, e.attFac); app.map.updateRoutes(); }
  }
  app.updateHud(true);
}

/**
 * A Versus battle's report as the campaign reads one: sides in the order attacker, defender. `order[i]` says which
 * of the two the battle's side i was (0 attacker, 1 defender). Null for a battle that was called off.
 */
export function lordsResult(r, order) {
  if (!r || r.ended || !r.sides?.length) return null;
  // a field dead even at the bell is the defender's: the one who came falls back
  const winner = r.winner === 0 || r.winner === 1 ? order[r.winner] : 1;
  return { winner, sides: [r.sides[order.indexOf(0)], r.sides[order.indexOf(1)]], timeout: !!r.timeout || !!r.draw, withdraw: false, defeated: r.defeated };
}

// One lord's plan for a battle against the other, behind a card that hands the device over.
async function planCard(app, e, k) {
  const s = game.s, f = k === 0 ? e.attFac : e.defFac, seat = game.seatOf(f), where = e.kind === 'siege' ? CITY[e.city] : CITY[e.road?.[0]];
  const title = e.kind === 'siege' ? `${k === 0 ? 'Siege of' : 'Defence of'} ${esc(where?.name || '')}` : `Field battle${where ? ` near ${esc(where.name)}` : ''}`;
  if (LD.holder !== seat) {
    LD.holder = seat;
    await app.ask(`${seals(f)}${who(seat)}: your plan`, `<p><b>${title}.</b> ${k === 0 ? `${esc(lordOf(e.attFac).name)}'s army has come up against ${esc(lordOf(e.defFac).name)}'s.` : `${esc(lordOf(e.attFac).name)}'s army is upon you.`}</p><p class="lc-pass"><b>${who(1 - seat)}, look away.</b></p>`, [{ label: 'Show my plan', v: 1, cls: 'primary' }]);
  }
  game.sit(seat);
  app.reseat();
  // who may lead: the officers marching together, or (behind walls) the garrison
  let mine = k === 0 ? e.att : e.def;
  const group = () => (k === 1 && e.kind === 'siege' ? game.gensIn(e.city) : game.companions(mine));
  const options = group();
  let form = game.formOf(mine);
  const can = game.canWithdraw(e, f);
  return new Promise((res) => {
    const foeId = () => (k === 0 ? e.def : e.att);
    const side = (id, own) => {
      const g = GEN[id], st = game.st(id), list = manned(game.battleCorps(id, e)), F = fac(st.faction);
      return `<div class="sd" style="--fc:${F.color}"><div class="por" style="background-image:url(${portrait(g, F)})"></div>
        <div class="nm"><span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}</div>
        <div class="info">Lv${st.lv} · ${list.length > 1 ? `${menIn(list)} men in ${list.length} armies` : `${menIn(list)} ${TROOPS[list[0]?.type || st.type].name}`}</div>
        <div class="info">HP ${Math.ceil(Math.max(0, st.hp))} · WAR ${g.war}</div></div>`;
    };
    const scouts = () => {
      const depth = historyDepth(GEN[mine].int), hist = game.formHistory(foeId(), depth);
      return !depth ? `${esc(GEN[mine].name)} (INT ${GEN[mine].int}) recalls nothing of ${esc(GEN[foeId()].name)}'s formations.`
        : hist.length ? `${esc(GEN[mine].name)} recalls ${esc(GEN[foeId()].name)}'s last ${hist.length > 1 ? `${hist.length} formations` : 'formation'}: <b>${hist.map((x) => `<span class="nw">${FORMATIONS[x].zh} ${FORMATIONS[x].name}</span>`).join(' → ')}</b>.`
          : `${esc(GEN[foeId()].name)} has not been seen in battle yet.`;
    };
    const m = app.modal(`<div class="vs-l"><div class="title2"><span class="zh">${e.kind === 'siege' ? `${esc(where?.zh || '')}之戰` : '遭遇戰'}</span><span class="nw">${title}:</span> <span class="nw">${who(seat)}'s plan</span></div>
        <div class="sides"></div>
        <div class="lp-lead"></div>
      </div>
      <div class="vs-r"><div class="fmwrap"></div><p class="fmnote lp-scout"></p>
        <div class="row" style="justify-content:center">
          ${can ? '<button class="btn ghost" data-v="retreat">Retreat</button>' : ''}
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
      m.querySelector('.lp-scout').innerHTML = `Scouts: ${scouts()}`;
    };
    m.querySelector('.fmwrap').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-f]');
      if (!b) return;
      form = b.dataset.f;
      Audio.sfx('select');
      draw();
    });
    m.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      Audio.sfx('confirm');
      m.close();
      res({ lead: mine, form, retreat: b.dataset.v === 'retreat' });
    }));
    draw();
    void s;
  });
}

// The battle itself: a Versus battle with the campaign's armies, Player 1 on the left whoever attacks.
export function lordsBattleConfig(app, e, order) {
  const pair = game.battleSides(e), ids = [e.att, e.def], forms = [e.formA, e.formD];
  const side = (k) => {
    const X = pair[k], id = ids[k];
    return { gen: X.gen, fac: X.fac, troops: X.troops, type: X.type, hp: X.hp, state: X.state, ai: false, power: 1, hungry: game.starving(id, e), form: forms[k] || undefined, drill: X.state?.drilled ? DRILL : 1, corps: manned(game.battleCorps(id, e)) };
  };
  const field = app.fieldOf(e);
  const holder = order.indexOf(1); // the battle side that holds the walls
  return {
    versus: true, walls: true,
    sides: order.map(side),
    time: field.time, weather: field.weather, place: field.place, flood: field.flood,
    siege: e.kind === 'siege' ? { side: holder, fac: pair[1].fac, kind: CITY[e.city]?.kind, fort: game.s.cities[e.city]?.fort || 0, wallDef: WALL_DEF } : null,
    title: null,
  };
}
async function fight(app, e, order) {
  const cfg = lordsBattleConfig(app, e, order);
  await app.fade(true);
  app.mode = 'battle';
  app.map.setLabelsVisible(false);
  app.layer.style.display = 'none';
  app.toasts.style.display = 'none';
  app.tutorial.hide();
  Engine.setScene(app.battle);
  Engine.tintTarget.setRGB(1, 1, 1);
  Engine.tint.setRGB(1, 1, 1);
  const p = app.battle.start(cfg);
  await Engine.warm?.(app.battle);
  await app.fade(false);
  const r = await p;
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
  return r;
}

// Who won, said to both.
function resultCard(app, res) {
  const e = res.e, wf = game.st(res.W).faction || (res.W === e.att ? e.attFac : e.defFac);
  const card = (id, i) => {
    const g = GEN[id], st = game.st(id), sd = res.r?.sides?.[i] || {}, w = id === res.W, f = i === 0 ? e.attFac : e.defFac;
    const fate = !w && res.fate ? { slain: 'Slain', defiant: 'Died fighting', captured: 'Captured', surrendered: 'Surrendered', fled: 'Fled' }[res.fate] || '' : '';
    return `<div class="rs-side ${w ? 'w' : 'l'}"><div class="rs-por" style="background-image:url(${portrait(g, fac(f))})"><span class="zh">${w ? '勝' : '敗'}</span></div>
      <b>${esc(g.name)}</b><small>${esc(who(game.seatOf(f)))} · ${sd.troops ?? Math.round(st?.troops || 0)} troops left${sd.kos ? ` · ${sd.kos} KO` : ''}</small>${fate ? `<em>${fate}</em>` : ''}</div>`;
  };
  const lines = res.lines.map((l, i) => `<div class="${l.c === 'lvup' ? 'lvup' : ''}" style="--i:${i}">${esc(l.t)}</div>`).join('');
  return new Promise((done) => {
    const m = app.modal(`<div class="big win">勝</div>
      <h2 style="justify-content:center">${seals(wf)}${esc(who(game.seatOf(wf)))} wins the field</h2>
      <div class="rs-vs">${card(e.att, 0)}<i>VS</i>${card(e.def, 1)}</div>
      <div class="lines">${res.r?.timeout ? '<div style="--i:0">Time ran out.</div>' : ''}${lines}</div>
      <div class="row" style="justify-content:center"><button class="btn primary">Continue</button></div>`, 'results');
    Audio.sfx('victory');
    setTimeout(() => m.isConnected && Audio.sfx('stamp'), 250);
    m.querySelector('.btn').addEventListener('click', () => { Audio.sfx('click'); m.close(); done(); });
  });
}

// ---------------------------------------------------------------------------------------------------------------
// 4. the end
/** Who has won a game that is over: { winner: 0 | 1 | -1, how, score: [{ towns, officers, men, alive }, ...] }. */
export function lordsVerdict() {
  const s = game.s;
  const score = s.lords.map((L) => ({ towns: game.citiesOf(L.fac).length, officers: game.gensOf(L.fac).length, men: menOf(L.fac), alive: !!s.facs[L.fac]?.alive && game.citiesOf(L.fac).length > 0 }));
  const [a, b] = score;
  let winner = -1, how = 'even';
  if (a.alive !== b.alive) { winner = a.alive ? 0 : 1; how = 'fall'; }
  else if (!a.alive) how = 'both';
  else for (const k of ['towns', 'officers', 'men']) if (a[k] !== b[k]) { winner = a[k] > b[k] ? 0 : 1; how = k; break; }
  return { winner, how, score };
}

async function lordsEnd(app) {
  const s = game.s, V = lordsVerdict(), w = V.winner, cfg = s.lordsCfg || {};
  app.hold = true;
  app.paused = true;
  app.closeSheet();
  Game.deleteSave(LORDS_SLOT);
  Audio.music('victory', 'title');
  const name = (i) => esc(lordOf(s.lords[i].fac).name);
  const how = V.how === 'fall' ? `${name(1 - w)}'s last town has fallen.`
    : V.how === 'both' ? 'Both houses have fallen. The realm belongs to another.'
      : V.how === 'even' ? `After ${plural(cfg.weeks, 'week')} the two lords stand dead even.`
        : `After ${plural(cfg.weeks, 'week')} ${name(w)} holds ${V.how === 'towns' ? `${plural(V.score[w].towns, 'town')} to ${V.score[1 - w].towns}` : V.how === 'officers' ? `as many towns, and more officers: ${V.score[w].officers} to ${V.score[1 - w].officers}` : `as many towns and officers, and more men: ${V.score[w].men} to ${V.score[1 - w].men}`}.`;
  const card = (i) => {
    const L = s.lords[i], F = C.FACTIONS[L.fac], g = GEN[F.ruler], sc = V.score[i], st = i === s.seat ? s.stats : L.stats;
    return `<div class="vsr-side${i === w ? ' won' : ''}" style="${seatStyle(i)}">
        <b class="who">${who(i)}</b>
        <span class="por" style="background-image:url(${portrait(g, F)})"></span>
        <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
        <span class="ln">${sc.alive ? `${plural(sc.officers, 'officer')} · ${plural(sc.men, 'man', 'men')}` : 'The house has fallen'}</span>
        <span class="ln">${plural(st?.battles || 0, 'battle')}, ${st?.wins || 0} won</span>
        <span class="tally">${sc.towns}</span>
      </div>`;
  };
  const m = el('div', 'vsr lend', `
    <div class="vsr-in">
      ${w < 0 ? '<h1><span class="zh">平手</span>No victor</h1>' : `<h1 style="color:${VS_SIDES[w].color2}"><span class="zh">勝</span>${who(w)} wins</h1>`}
      <p class="vsr-how">${how}</p>
      <p class="vsr-series">Two lords · ${plural(Math.max(1, s.week - 1), 'week')} · towns held</p>
      <div class="vsr-sides">${card(0)}<span class="vsr-vs">VS</span>${card(1)}</div>
      <div class="row">
        <button class="btn ghost" data-a="title">Title</button>
        <button class="btn primary" data-a="again">New game${kbd('Enter')}</button>
      </div>
    </div>`);
  // behind the title's cover, as the Versus result is: the map idles there
  app.map.clearTokens();
  app.map.select(null);
  app.map.cinematic = true;
  app.map.setLabelsVisible(false);
  Engine.covered = true;
  const act = (a) => {
    Audio.sfx('confirm');
    screenKeys(null);
    app.hold = false;
    if (a === 'again') lordsScreen(app, LD.home || (() => app.title()));
    else app.title();
  };
  m.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
  show(app, m, { Enter: () => act('again'), NumpadEnter: () => act('again') });
  if (w >= 0) Audio.sfx('victory');
}
