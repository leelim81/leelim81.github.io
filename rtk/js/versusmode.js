// Versus 對戰: two players on one device, outside the campaign.
//
// The setup screen seats the players as the battle does: Player 1 on the left in azure, Player 2 on the right in
// crimson. Each picks one officer (not the same one); both fight at the same level with the same number of men
// (js/versus.js: VS_RULES, versusConfig). After the battle a result card keeps the score and offers a rematch.
//
// Nothing here reads or writes a campaign: no save, no profile, no Hall of Heroes. The last picks and the level are
// remembered on this device as a convenience, and the score lasts until the page is closed.
import { Engine } from './engine.js';
import { Audio } from './audio.js';
import { el, esc, pick } from './util.js';
import { portrait, NEUTRAL } from './portraits.js';
import { artName } from './arts.js';
import { classBadge, classInfo } from './classes.js';
import { TROOPS } from './troops.js';
import { allOfficers } from './hall.js';
import { VS_SIDES, VS_RULES, versusConfig } from './versus.js';
import { keysOn, keyName } from './keys.js';

const KINGDOMS = [['all', '', 'All'], ['wei', '魏', 'Wei'], ['shu', '蜀', 'Shu'], ['wu', '吳', 'Wu'], ['other', '群', 'Others']];
const kingdomOf = (g) => (g.faction === 'wei' || g.faction === 'shu' || g.faction === 'wu' ? g.faction : 'other');
const STORE = 'rtk.versus';

// what the session remembers: the picks, the level, and the score since the page opened
const VS = { picks: [null, null], lv: VS_RULES.levels[0], score: [0, 0], loaded: false };
function load() {
  if (VS.loaded) return;
  VS.loaded = true;
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    const { byId } = allOfficers();
    if (s && Array.isArray(s.picks)) VS.picks = s.picks.slice(0, 2).map((id) => (byId.has(id) ? id : null));
    if (VS.picks[0] && VS.picks[0] === VS.picks[1]) VS.picks[1] = null;
    if (s && VS_RULES.levels.includes(s.lv)) VS.lv = s.lv;
  } catch (e) { /* private mode, or nothing saved */ }
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ picks: VS.picks, lv: VS.lv })); } catch (e) { /* private mode */ }
}
const gen = (id) => allOfficers().byId.get(id) || null;
const facOf = (g) => allOfficers().facs[g.faction] || NEUTRAL;
const awake = () => VS.lv >= 20;

/** For tests: what the mode holds. */
export const versusSession = VS;

/** The setup screen. `back` returns to the title. */
export function versusScreen(app, back) {
  load();
  const { list } = allOfficers();
  let filter = 'all';
  let turn = VS.picks[0] ? (VS.picks[1] ? 0 : 1) : 0; // whose pick the next tap on an officer is
  const m = el('div', 'vsetup', `
    <div class="vsu-top">
      <button class="btn ghost back">Back</button>
      <h1><span class="zh">對戰</span>Versus</h1>
      <div class="seg vsu-lv" role="group" aria-label="Level">${VS_RULES.levels.map((lv) => `<button data-lv="${lv}">Lv ${lv}${lv >= 20 ? ' <span class="zh">覺</span>' : ''}</button>`).join('')}</div>
    </div>
    <div class="vsu-body">
      <div class="vsu-slot p1" data-s="0" style="--fc:${VS_SIDES[0].color};--fc2:${VS_SIDES[0].color2}"></div>
      <div class="vsu-mid">
        <div class="seg vsu-filter">${KINGDOMS.map(([k, zh, name]) => `<button data-k="${k}">${zh ? `<span class="zh">${zh}</span> ` : ''}${name}</button>`).join('')}</div>
        <div class="vsu-grid scroll"></div>
        <div class="vsu-foot"><span class="vsu-rules">One officer each · ${VS_RULES.troops} men a side · 3 minutes</span><span class="vsu-score"></span><button class="btn primary vsu-go" disabled><span class="zh">戰</span> Fight</button></div>
      </div>
      <div class="vsu-slot p2" data-s="1" style="--fc:${VS_SIDES[1].color};--fc2:${VS_SIDES[1].color2}"></div>
    </div>`);
  const grid = m.querySelector('.vsu-grid'), go = m.querySelector('.vsu-go');

  const slot = (s) => {
    const box = m.querySelector(`.vsu-slot[data-s="${s}"]`), g = gen(VS.picks[s]);
    box.classList.toggle('turn', turn === s);
    box.classList.toggle('empty', !g);
    if (!g) {
      box.innerHTML = `<button class="vsu-pick"><b>Player ${s + 1}</b><span class="q zh">？</span><em>${turn === s ? 'Choose an officer' : 'Waiting'}</em></button>`;
    } else {
      const C = classInfo(g), T = TROOPS[g.troops?.[0]] || TROOPS.infantry, art = artName(g, awake());
      box.innerHTML = `<button class="vsu-pick" aria-label="Player ${s + 1}: ${esc(g.name)}. Press to choose again.">
          <b>Player ${s + 1}</b>
          <span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span>
          <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
          <span class="ln">${classBadge(g)} ${esc(C.name)} · <span class="zh">${T.zh}</span> ${T.name}</span>
          <span class="ln art"><span class="zh">${esc(art.zh || '無雙')}</span> ${esc(art.name)}</span>
          <span class="ln st">WAR ${Math.round(g.war)} · LEAD ${Math.round(g.lead)} · INT ${Math.round(g.int)}</span>
          <em>${turn === s ? 'Choosing' : 'Press to change'}</em>
        </button>`;
    }
    box.querySelector('.vsu-pick').addEventListener('click', () => { Audio.sfx('select'); turn = s; refresh(); });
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
  const marks = () => {
    grid.querySelectorAll('.vsu-card[data-id]').forEach((c) => {
      const s = VS.picks.indexOf(c.dataset.id);
      c.classList.toggle('p1', s === 0);
      c.classList.toggle('p2', s === 1);
      // the other player's officer cannot be taken; one's own is already chosen
      c.disabled = s >= 0 && s !== turn;
      c.querySelector('.tag').textContent = s >= 0 ? `P${s + 1}` : '';
    });
  };
  const choose = (id) => {
    if (VS.picks[1 - turn] === id) return;
    VS.picks[turn] = id;
    save();
    Audio.sfx('confirm');
    // the other player next, if they have nobody yet
    if (!VS.picks[1 - turn]) turn = 1 - turn;
    refresh();
  };
  const fill = () => {
    io?.disconnect();
    const show = list.filter((g) => filter === 'all' || kingdomOf(g) === filter);
    grid.innerHTML = `<button class="ocard vsu-card rnd" data-rnd="1"><span class="q zh">？</span><span class="nm">Random</span></button>`
      + show.map((g) => `<button class="ocard vsu-card" data-id="${esc(g.id)}">${classBadge(g, 'hall-cls')}<span class="tag"></span><span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span></button>`).join('');
    grid.scrollTop = 0;
    grid.querySelectorAll('.vsu-card[data-id]').forEach((c) => {
      if (io) io.observe(c); else paint(c);
      c.addEventListener('click', () => choose(c.dataset.id));
    });
    grid.querySelector('[data-rnd]').addEventListener('click', () => {
      const free = show.filter((g) => !VS.picks.includes(g.id));
      if (free.length) choose(pick(free).id);
    });
    marks();
  };
  function refresh() {
    slot(0); slot(1);
    marks();
    m.querySelectorAll('[data-lv]').forEach((b) => b.classList.toggle('on', +b.dataset.lv === VS.lv));
    m.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === filter));
    const ready = !!(VS.picks[0] && VS.picks[1]);
    go.disabled = !ready;
    m.querySelector('.vsu-score').innerHTML = VS.score[0] + VS.score[1] ? `<b style="color:${VS_SIDES[0].color2}">${VS.score[0]}</b> : <b style="color:${VS_SIDES[1].color2}">${VS.score[1]}</b>` : '';
  }
  m.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { VS.lv = +b.dataset.lv; save(); Audio.sfx(VS.lv >= 20 ? 'levelUp' : 'click'); refresh(); }));
  m.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.k; Audio.sfx('click'); fill(); refresh(); }));
  m.querySelector('.back').addEventListener('click', () => { io?.disconnect(); Audio.sfx('cancel'); back(); });
  go.addEventListener('click', () => {
    if (!(VS.picks[0] && VS.picks[1])) return;
    io?.disconnect();
    Audio.sfx('confirm');
    playVersus(app, back);
  });
  app.clearLayer();
  app.mode = 'versus';
  app.layer.appendChild(m);
  fill();
  refresh();
}

/** One match with the officers picked, then its result card. */
export async function playVersus(app, back) {
  const [g1, g2] = VS.picks.map(gen);
  if (!g1 || !g2) { versusScreen(app, back); return; }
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
  const p = app.battle.start(versusConfig(g1, g2, { lv: VS.lv }));
  await Engine.warm?.(app.battle);
  await app.fade(false);
  const r = await p;
  await app.fade(true);
  // back behind the title's cover: the map scene idles there, as it does on the title screen
  Engine.setScene(app.map);
  Engine.covered = true;
  app.mode = 'versus';
  app.layer.style.display = '';
  app.toasts.style.display = '';
  Audio.music('title');
  Audio.ambience('map');
  if (r.winner === 0 || r.winner === 1) VS.score[r.winner]++;
  if (r.ended || !r.sides?.length) versusScreen(app, back); // called off: straight back to the officers
  else resultScreen(app, back, r, [g1, g2]); // (a winner, or a draw: nobody's point)
  await app.fade(false);
}

function resultScreen(app, back, r, gens) {
  const w = r.winner === 0 || r.winner === 1 ? r.winner : -1; // -1: a draw
  const how = w < 0 ? '' : r.timeout ? 'on the clock: more of the army still stood' : r.sides[1 - w].dead ? `${esc(gens[1 - w].name)} was cut down` : `${esc(gens[1 - w].name)}'s army was routed`;
  const card = (s) => {
    const g = gens[s], sd = r.sides[s] || {};
    return `<div class="vsr-side${s === w ? ' won' : ''}" style="--fc:${VS_SIDES[s].color};--fc2:${VS_SIDES[s].color2}">
        <b class="who">Player ${s + 1}</b>
        <span class="por${awake() ? ' awake' : ''}" style="background-image:url(${portrait(g, VS_SIDES[s], awake())})"></span>
        <span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}</span>
        <span class="ln">${sd.dead ? 'Fell on the field' : `HP ${sd.hp ?? 0}`} · ${sd.troops ?? 0} men left</span>
        <span class="ln">${sd.kos ?? 0} cut down</span>
        <span class="tally">${VS.score[s]}</span>
      </div>`;
  };
  const m = el('div', 'vsr', `
    <div class="vsr-in">
      ${w < 0 ? '<h1><span class="zh">平手</span>Draw</h1><p class="vsr-how">Time ran out with the two armies dead even. Nobody takes the point.</p>'
    : `<h1 style="color:${VS_SIDES[w].color2}"><span class="zh">勝</span>Player ${w + 1} wins</h1>
      <p class="vsr-how">${esc(gens[w].name)} takes it ${how}.</p>`}
      <div class="vsr-sides">${card(0)}<span class="vsr-vs">VS</span>${card(1)}</div>
      <div class="row">
        <button class="btn ghost" data-a="leave">Leave</button>
        <button class="btn" data-a="pick">New officers</button>
        <button class="btn primary" data-a="again">Rematch${keysOn() ? ` <kbd>${keyName('Enter')}</kbd>` : ''}</button>
      </div>
    </div>`);
  const done = (a) => {
    window.removeEventListener('keydown', onKey);
    if (a === 'again') { Audio.sfx('confirm'); playVersus(app, back); }
    else if (a === 'pick') { Audio.sfx('click'); versusScreen(app, back); }
    else { Audio.sfx('cancel'); back(); }
  };
  // (the battle's key listener is deaf here: Engine.covered. Enter on this card is its own.)
  const onKey = (e) => { if (e.code === 'Enter' && !e.repeat && m.isConnected) { e.preventDefault(); done('again'); } };
  window.addEventListener('keydown', onKey);
  m.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => done(b.dataset.a)));
  app.clearLayer();
  app.layer.appendChild(m);
  if (w >= 0) Audio.sfx('victory');
}
