// The Hall of Heroes 群英: every officer of the age in one album. An officer the player has met (the cast of any
// chapter begun) shows his portrait, his numbers, his nature, his art and his deeds; one not yet met is a shadow.
// An awakened form 覺醒 shows once the player has seen it: his own officer's awakening, or an awakened officer on a
// field he fought on. What is met and seen lives in the profile (js/profile.js), so it outlasts any one game.
import * as FULL from './data.js';
import { SCENARIOS } from '../content/index.js';
import { resolveOfficer } from './content.js';
import { el, esc, clamp } from './util.js';
import { portrait, NEUTRAL } from './portraits.js';
import { artName } from './arts.js';
import { awakeTitle, awakeLine } from './awaken.js';
import { natureOf } from './persona.js';
import { classBadge, classInfo } from './classes.js';
import { TROOPS } from './troops.js';
import { profile, deedsOf, meet, sawAwake, hasMet, hasSeenAwake } from './profile.js';
import { Audio } from './audio.js';

const KINGDOMS = [
  { id: 'wei', zh: '魏', name: 'Wei' },
  { id: 'shu', zh: '蜀', name: 'Shu' },
  { id: 'wu', zh: '吳', name: 'Wu' },
  { id: 'other', zh: '群', name: 'Others' },
];
const kingdomOf = (g) => (g.faction === 'wei' || g.faction === 'shu' || g.faction === 'wu' ? g.faction : 'other');

// Every officer in the game: the roster of js/data.js, then officers only a chapter defines (Cao Ang, Cao Chun).
// A chapter's changes to an officer of the roster (a level, a renamed art) are not shown here: the album keeps
// one page a man.
let ROSTER = null;
export function allOfficers() {
  if (ROSTER) return ROSTER;
  const all = new Map(), facs = { ...FULL.FACTIONS };
  for (const g of FULL.GENERALS) all.set(g.id, g);
  for (const sc of Object.values(SCENARIOS)) {
    for (const f of Object.values(sc.factions || {})) if (!facs[f.id]) facs[f.id] = f;
    for (const o of sc.officers || []) if (!all.has(o.id) && o.name) all.set(o.id, resolveOfficer(o));
  }
  const list = [...all.values()].filter((g) => g.name && g.look);
  const rank = (g) => KINGDOMS.findIndex((k) => k.id === kingdomOf(g));
  list.sort((a, b) => rank(a) - rank(b)); // (stable: the roster's own order inside a kingdom)
  ROSTER = { list, facs, byId: all };
  return ROSTER;
}
const facOf = (g) => allOfficers().facs[g.faction] || NEUTRAL;

/** The cast of the chapter in play has been met. */
export function meetCast(generals) {
  return meet((generals || []).map((g) => g.id));
}
/** An awakened officer was seen (on the field, or at his own awakening). */
export function noteAwake(id) {
  return sawAwake(id);
}

export function hallCounts() {
  const { list } = allOfficers();
  return { all: list.length, met: list.filter((g) => hasMet(g.id)).length, awake: list.filter((g) => hasSeenAwake(g.id)).length };
}

function detail(app, g) {
  const seen = hasSeenAwake(g.id), N = natureOf(g), T = awakeTitle(g), f = facOf(g), C = classInfo(g);
  const bar = (k, v) => `<span class="k">${k}</span><span class="sbar"><i style="width:${clamp(v / 100, 0, 1) * 100}%"></i></span><span class="v">${Math.round(v)}</span>`;
  const deeds = deedsOf(g.id).slice(0, 6);
  const m = app.modal(`
    <h2><span class="zh">${esc(g.zh)}</span>${esc(g.name)}<span class="aw-tag hall-title" hidden><b class="zh">${T.zh}</b> ${esc(T.name)}</span></h2>
    <div class="odetail hall-detail">
      <div class="por" style="background-image:url(${portrait(g, f, false)})"></div>
      <div>
        <div class="stats">${bar('WAR', g.war)}${bar('LEAD', g.lead)}${bar('INT', g.int)}</div>
        <p class="hall-line">${classBadge(g)} ${esc(C.name)} · <span class="seal sm" style="--fc:${f.color}">${esc(f.zh || '野')}</span> ${esc(f.name || 'Free')} · ${g.troops.map((t) => `<span class="zh">${TROOPS[t].zh}</span> ${TROOPS[t].name}`).join(', ')}</p>
        <p class="hall-line">Art: <b class="zh hall-art-zh">${esc(artName(g, false).zh)}</b> <span class="hall-art">${esc(artName(g, false).name)}</span></p>
        <p class="court-nature" title="${esc(N.note)}"><b class="zh">${N.zh}</b> ${esc(N.name)}<small>${esc(N.note)}</small></p>
      </div>
    </div>
    ${seen
    ? `<div class="seg hall-form"><button data-f="0" class="on">Before</button><button data-f="1"><span class="zh">覺</span> Awakened</button></div>`
    : `<p class="hall-locked"><span class="zh">覺</span> Awakened form: not yet seen. It shows at level 20, or when this officer takes the field awakened.</p>`}
    <p class="hall-quote">“<span>${esc(g.quote || '')}</span>”</p>
    ${deeds.length ? `<div class="odeeds"><b class="zh">功</b> Deeds<ul>${deeds.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="row"><button class="btn primary" data-a="ok">Close</button></div>`, '', { dismiss: true });
  m.querySelector('[data-a=ok]').addEventListener('click', () => { Audio.sfx('close'); m.close(); });
  m.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    const aw = b.dataset.f === '1';
    m.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === b));
    m.querySelector('.por').style.backgroundImage = `url(${portrait(g, f, aw)})`;
    m.querySelector('.odetail').classList.toggle('awake', aw);
    m.querySelector('.hall-title').hidden = !aw;
    m.querySelector('.hall-art-zh').textContent = artName(g, aw).zh;
    m.querySelector('.hall-art').textContent = artName(g, aw).name;
    m.querySelector('.hall-quote span').textContent = aw ? awakeLine(g) || g.quote || '' : g.quote || '';
    Audio.sfx(aw ? 'levelUp' : 'click');
  }));
}

export function hallScreen(app, back) {
  const { list } = allOfficers();
  const n = hallCounts();
  let filter = 'all';
  const m = el('div', 'hall', `
    <div class="hall-top"><button class="btn ghost back">Back</button><h1><span class="zh">群英</span>Hall of Heroes</h1>
      <span class="hall-count">Met <b>${n.met}</b> of ${n.all}<i> · </i><br>Awakened forms seen <b>${n.awake}</b></span></div>
    <div class="seg hall-filter"><button data-k="all" class="on">All</button>${KINGDOMS.map((k) => `<button data-k="${k.id}"><span class="zh">${k.zh}</span> ${k.name}</button>`).join('')}</div>
    <div class="hall-grid scroll"></div>`);
  const grid = m.querySelector('.hall-grid');
  // portraits are painted as their cards come into view: a hundred at once would hold the screen for seconds
  const paint = (c) => {
    if (c.dataset.done) return;
    c.dataset.done = '1';
    const g = allOfficers().byId.get(c.dataset.id);
    if (g) c.style.backgroundImage = `url(${portrait(g, facOf(g), false)})`;
  };
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { paint(e.target); io.unobserve(e.target); } }, { root: grid, rootMargin: '200px' })
    : null;
  const fill = () => {
    io?.disconnect();
    const show = list.filter((g) => filter === 'all' || kingdomOf(g) === filter);
    grid.innerHTML = show.map((g) => (hasMet(g.id)
      ? `<button class="ocard hall-card" data-id="${esc(g.id)}" style="--fc:${facOf(g).color}">${classBadge(g, 'hall-cls')}${hasSeenAwake(g.id) ? '<span class="lv zh" title="Awakened form seen">覺</span>' : ''}<span class="nm"><i class="zh">${esc(g.zh)}</i>${esc(g.name)}</span></button>`
      : `<button class="ocard hall-card unmet" disabled aria-label="An officer not yet met"><span class="q zh">？</span><span class="nm">Not yet met</span></button>`)).join('')
      || '<p class="muted">No officers here.</p>';
    grid.scrollTop = 0;
    grid.querySelectorAll('.hall-card[data-id]').forEach((c) => {
      if (io) io.observe(c); else paint(c);
      c.addEventListener('click', () => { Audio.sfx('open'); detail(app, allOfficers().byId.get(c.dataset.id)); });
    });
  };
  m.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.k;
    m.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x === b));
    Audio.sfx('click');
    fill();
  }));
  app.clearLayer();
  app.layer.appendChild(m);
  fill();
  m.querySelector('.back').addEventListener('click', () => { io?.disconnect(); Audio.sfx('cancel'); back(); });
  void profile;
}
