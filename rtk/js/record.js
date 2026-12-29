// What the player sees of the career (js/career.js): the rank plaque on the opening screen, the Achievements page 成就
// (awards, chapter seals, ranks; from the title menu, the Chronicle, and the menu of a game under way), the goals named before a chapter and kept on its objective sheet, the Preparations screen
// that shows who and what comes along, the Merits screen after a victory, and the medal that slides in when a badge
// is earned. The rules are in js/career.js; nothing here decides anything.
import { DESKTOP, achieve } from './edition.js';
import { el, esc, clamp, sealHTML } from './util.js';
import { portrait, NEUTRAL } from './portraits.js';
import { allOfficers } from './hall.js';
import { SCENARIOS } from '../content/index.js';
import { isChinese } from './lang.js';
import { Audio } from './audio.js';
import * as Career from './career.js';
import { SEALS, RANKS, TIERS, BADGES, GROUPS, BAGS, FEATS, sealsOf, sealCount, sealTotal, rankOf, badgeValue, hasBadge, bagSlots, bagsOpen, lastBags, setBags, carryOf, sealAsks, parOf, featDone, rankSteps } from './career.js';
import { namePair } from './reputeui.js';

const TIER_NAME = ['Bronze', 'Silver', 'Gold'];
const PATHS = [['wei', '魏', 'Path of Wei', '#2f6fd6'], ['shu', '蜀', 'Path of Shu', '#2fa84f'], ['wu', '吳', 'Path of Wu', '#d33a2c']];
const gen = (id) => allOfficers().byId.get(id) || null;
const facOf = (g) => allOfficers().facs[g?.faction] || NEUTRAL;
const face = (g, f) => `background-image:url(${portrait(g, f || facOf(g), false)})`;
export const starsHTML = (n, fresh = 0) => `<span class="vstars" aria-label="${n} of ${Career.MAX_STARS} stars">${Array.from({ length: Career.MAX_STARS }, (_, i) => `<i class="${i < n ? 'on' : ''}${i < n && i >= n - fresh ? ' new' : ''}"></i>`).join('')}</span>`;

/** A badge as a medal: bronze a disc, silver an octagon, gold a sunburst (so the metal is not told by colour alone). */
export const medalHTML = (b, got = hasBadge(b.id)) => `<span class="medal t${b.tier}${got ? '' : ' off'}" aria-hidden="true"><span class="md"><b class="zh">${b.g}</b></span></span>`;
/** The four seals of a chapter in a row, the ones won inked. */
export const sealsHTML = (id, cls = '') => `<span class="seals4 ${cls}" role="img" aria-label="${sealCount(id)} of 4 seals">${SEALS.map((x) => `<i class="zh${sealsOf(id)[x.id] ? ' on' : ''}">${x.zh}</i>`).join('')}</span>`;

/** The renown bar of a rank: how far to the next one. */
function renownBar(R) {
  const from = R.at, to = R.next ?? R.value;
  return `<span class="rbar" role="img" aria-label="Renown ${R.value}${R.next ? ` of ${R.next}` : ''}"><i style="width:${R.next ? clamp((R.value - from) / (to - from), 0.02, 1) * 100 : 100}%"></i></span>`;
}

/** The plaque on the opening screen: the commander's rank, and a way to the Achievements page. */
export function rankPlaque(open) {
  const R = rankOf(), n = BADGES.filter((b) => hasBadge(b.id)).length;
  const b = el('button', 'rankplaque', `<span class="rk zh">${R.zh}</span><span class="rt"><b>${esc(R.name)}</b>${renownBar(R)}<small>${R.next ? `${R.next - R.value} renown to ${esc(RANKS[R.i + 1].name)}` : `Renown ${R.value}`}<span class="pb-n"> · Awards ${n} / ${BADGES.length}</span></small></span>`);
  b.dataset.a = 'record';
  b.setAttribute('aria-label', `Achievements. Rank: ${R.name}`);
  b.addEventListener('click', () => { Audio.sfx('open'); open(); });
  return b;
}

// ───────── the Achievements page ─────────
/**
 * Full-screen. `back` rebuilds the screen it came from; without it the page lies over the game under way, which waits,
 * and closing it uncovers that. `tab`: ranks (the way to the next one, and all of them), badges, seals.
 */
export function recordScreen(app, back = null, tab = 'ranks') {
  if (back) app.clearLayer(); else app.modalDepth++;
  const R = rankOf(), got = BADGES.filter((b) => hasBadge(b.id)).length;
  const m = el('div', back ? 'record' : 'record over', `
    <div class="hall-top"><button class="btn ghost back">Back</button><h1><span class="zh">成就</span>Achievements</h1>
      <div class="hall-count"><b>${got}</b> of ${BADGES.length} awards<br><i> · </i><b>${sealTotal()}</b> of ${Object.keys(SCENARIOS).length * 4} seals</div></div>
    <div class="rec-rank"><span class="rk zh">${R.zh}</span><span class="rt"><b>${esc(R.name)}</b>${renownBar(R)}<small>${R.next ? `Renown ${R.value} of ${R.next} · ${R.next - R.value} to go` : `Renown ${R.value} · The highest rank`}</small></span>${R.next ? `<span class="nx"><small>Next: ${esc(RANKS[R.i + 1].name)}</small>${gives(R.n + 1)}</span>` : ''}</div>
    <div class="seg rec-tabs" role="tablist">${[['ranks', 'Rank'], ['badges', 'Awards'], ['seals', 'Seals']].map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="rec-body scroll"></div>`);
  const body = m.querySelector('.rec-body');
  const fill = () => {
    body.innerHTML = tab === 'badges' ? badgesHTML() : tab === 'seals' ? sealsTab() : ranksTab(app.path || chosenPath(), !!back);
    body.scrollTop = 0;
    body.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { Audio.sfx('chapter'); app.chapterIntro(SCENARIOS[b.dataset.go]); }));
    m.querySelectorAll('[data-t]').forEach((b) => { const on = b.dataset.t === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  };
  m.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { if (tab === b.dataset.t) return; tab = b.dataset.t; Audio.sfx('page'); fill(); }));
  m.querySelector('.back').addEventListener('click', () => { Audio.sfx('cancel'); if (back) back(); else if (m.isConnected) { m.remove(); app.modalDepth = Math.max(0, app.modalDepth - 1); } });
  fill();
  app.layer.appendChild(m);
  return m;
}
const chosenPath = () => { try { return localStorage.getItem('rtk.path') || 'wei'; } catch (e) { return 'wei'; } };
// what a rank gives, in a few words
function gives(n) {
  const slots = bagSlots(n) - bagSlots(n - 1), bags = BAGS.filter((b) => b.rank === n);
  const list = bags.map((b) => `<span class="giv"><i class="zh">${b.zh}</i>${esc(b.name)}</span>`);
  if (slots > 0 && n > 2) list.push(`<span class="giv"><i class="zh">囊</i>${bagSlots(n) === 2 ? 'Carry a second bag' : 'Carry a third bag'}</span>`);
  return list.join('');
}
const day = (t) => new Date(t).toLocaleDateString(isChinese() ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
function badgeHTML(b) {
  const at = Career.badgeDate(b.id), n = b.n || 1, v = badgeValue(b);
  return `<div class="badge${at ? ' got' : ''}">${medalHTML(b, !!at)}<span class="bt"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${at
    ? `<em class="tier t${b.tier}">${TIER_NAME[b.tier]} · Renown +${TIERS[b.tier].renown}</em>${at > 1 ? `<em class="when">${day(at)}</em>` : ''}`
    : `${n > 1 ? `<span class="bp"><i style="width:${(v / n) * 100}%"></i><em>${v} / ${n}</em></span>` : ''}<em class="tier off">${TIER_NAME[b.tier]} · Renown +${TIERS[b.tier].renown}</em>`}</span></div>`;
}
function badgesHTML() {
  // (what is nearest to being earned comes first: up to three that are half done or more)
  const near = BADGES.filter((b) => !hasBadge(b.id) && (b.n || 1) > 1 && badgeValue(b) / b.n >= 0.5).sort((a, b) => badgeValue(b) / b.n - badgeValue(a) / a.n).slice(0, 3);
  return (near.length ? `<h3><span class="zh">將</span>Nearly there</h3><div class="badges">${near.map(badgeHTML).join('')}</div>` : '') + GROUPS.map((G) => {
    const list = BADGES.filter((b) => b.group === G.id);
    return `<h3><span class="zh">${G.zh}</span>${G.name}<small>${list.filter((b) => hasBadge(b.id)).length} / ${list.length}</small></h3>
      <div class="badges">${list.map(badgeHTML).join('')}</div>`;
  }).join('');
}
function sealsTab() {
  const key = `<div class="sealkey">${SEALS.map((x) => `<span><i class="zh sl">${x.zh}</i>${esc(x.name)}<small>${{ win: 'Win the chapter', swift: 'Win by the week named', feat: 'Do the chapter\'s feat', hard: 'Win on Hard' }[x.id]}</small></span>`).join('')}</div>`;
  return key + PATHS.map(([p, zh, name, color]) => {
    const list = Object.values(SCENARIOS).filter((s) => s.path === p).sort((a, b) => a.chapter - b.chapter);
    return `<h3>${sealHTML(zh, color, 'sm')}${name}<small>${list.reduce((n, s) => n + sealCount(s.id), 0)} / ${list.length * 4}</small></h3>
      <div class="sealrows">${list.map((s) => {
        const v = sealsOf(s.id);
        return `<div class="sealrow${v.win ? ' won' : ''}"><span class="no">${s.chapter}</span><span class="st"><b>${esc(s.title)}</b><small>${v.win ? `${esc(FEATS[s.id].text)}${v.best ? `</small><small>Best: week ${v.best}` : ''}` : 'Not won yet'}</small></span>${sealsHTML(s.id)}</div>`;
      }).join('')}</div>`;
  }).join('');
}
// One step on the way to the next rank: what to do, what it brings, and (from the title or the Chronicle) a way there.
function stepHTML(x, play) {
  const worth = `<em class="gain">+${x.n}</em>`;
  if (x.k === 'award') {
    const b = x.b, n = b.n || 1, v = badgeValue(b);
    return `<div class="step">${medalHTML(b, true)}<span class="bt"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${n > 1 ? `<span class="bp"><i style="width:${(v / n) * 100}%"></i><em>${v} / ${n}</em></span>` : ''}</span>${worth}</div>`;
  }
  const [, zh, , color] = PATHS.find((p) => p[0] === x.sc.path), asks = sealAsks(x.sc);
  const inner = `${sealHTML(zh, color)}<span class="bt"><b>${x.k === 'again' ? `Chapter ${x.sc.chapter} again: ${esc(x.sc.title)}` : `Chapter ${x.sc.chapter}: ${esc(x.sc.title)}`}</b>
    ${x.seals.map((s) => `<span class="ask"><i class="zh sl">${s.zh}</i><small>${esc(asks[s.id])}</small><u>+${s.renown}</u></span>`).join('')}</span>${worth}`;
  return play ? `<button class="step ch" data-go="${x.sc.id}">${inner}<span class="play">Play</span></button>` : `<div class="step ch">${inner}</div>`;
}
// The way to the next rank, how renown is earned, and all the ranks.
function ranksTab(path, play) {
  const { R, need, sum, steps } = rankSteps(path), to = R.next ? RANKS[R.i + 1] : null;
  const earn = (zh, name, n, cls) => `<span class="${cls}">${zh}<b>${name}</b><u>+${n}</u></span>`;
  return `${steps.length ? `<h3><span class="zh">進</span>${to ? `Your way to ${esc(to.name)}` : 'Still to be won'}${to ? `<small>${need} renown to go</small>` : ''}</h3>
    <div class="steps">${steps.map((x) => stepHTML(x, play)).join('')}</div>
    ${to ? `<p class="rec-note">${sum >= need ? `Do all of this, and you are ${esc(to.name)}.` : `Together these bring ${sum} of the ${need} renown you need.`}</p>` : ''}` : ''}
    <h3><span class="zh">功</span>What brings renown</h3>
    <div class="earn">${SEALS.map((x) => earn(`<i class="zh sl">${x.zh}</i>`, x.name, x.renown, 'on')).join('')}${TIERS.map((t, i) => earn(`<span class="medal t${i}" aria-hidden="true"><span class="md"><b class="zh">章</b></span></span>`, [`Bronze award`, `Silver award`, `Gold award`][i], t.renown, '')).join('')}</div>
    <h3><span class="zh">階</span>All ranks</h3>
    <p class="rec-note">Each rank opens another brocade bag to take into a chapter.</p>
    <div class="ladder">${RANKS.map((r, i) => `<div class="rung${i < R.i ? ' past' : i === R.i ? ' on' : i === R.i + 1 ? ' next' : ''}"><span class="rk zh">${r.zh}</span><span class="rt"><b>${esc(r.name)}</b><small>${i <= R.i ? `Renown ${r.at}` : `Renown ${r.at} · ${r.at - R.value} to go`}</small></span><span class="nx">${gives(i + 1) || '<span class="giv dim">The road begins</span>'}</span></div>`).join('')}</div>`;
}

// ───────── goals ─────────
/** The seals still to be had, named before the chapter begins. */
export function goalsHTML(sc) {
  const asks = sealAsks(sc), v = sealsOf(sc.id);
  return `<div class="goals">${['swift', 'feat', 'hard'].map((k) => { const x = SEALS.find((y) => y.id === k); return `<span class="goal${v[k] ? ' on' : ''}"><i class="zh sl">${x.zh}</i>${esc(asks[k])}</span>`; }).join('')}</div>`;
}
/** The same while it is played: what still stands, and what is done or gone. */
/** The two seals a chapter can still be played for, small, for the objective on the map: lit, open, or gone. */
export function goalSeals(s, sc) {
  if (!sc || !FEATS[sc.id]) return '';
  const late = s.week > parOf(sc), feat = featDone(s, sc);
  return `<i class="zh${late ? ' gone' : ''}">速</i><i class="zh${feat ? ' on' : ''}">功</i>`;
}
export function goalsNow(s, sc) {
  if (!sc || !FEATS[sc.id]) return '';
  const par = parOf(sc), late = s.week > par, feat = featDone(s, sc), hard = s.difficulty === 'hard';
  const row = (k, text, state, note) => `<span class="goal ${state}"><i class="zh sl">${SEALS.find((x) => x.id === k).zh}</i>${esc(text)}<em>${note}</em></span>`;
  return `<div class="goals now">${row('swift', sealAsks(sc).swift, late ? 'gone' : '', late ? 'Too late' : `Week ${s.week} now`)}${row('feat', FEATS[sc.id].text, feat ? 'on' : '', feat ? 'Achieved' : 'Not yet')}${hard ? row('hard', sealAsks(sc).hard, 'on', 'On Hard now') : ''}</div>`;
}

// ───────── before a chapter: Preparations ─────────
/** Is there anything to show before this chapter? (A first chapter of a new player has nothing.) */
export function hasPrep(sc) {
  const c = carryOf(sc);
  return !!(c.vets.length || c.items.length || c.name || bagSlots());
}
/** Who and what comes along, and the brocade bags to choose. Resolves with the bags, or null for Back. */
export function prepScreen(app, sc) {
  return new Promise((done) => {
    app.clearLayer();
    const { vets, items, name } = carryOf(sc), n = bagSlots(), open = bagsOpen(), R = rankOf();
    let pick = lastBags();
    const cast = Object.fromEntries((sc.officers || []).map((o) => [o.id, o]));
    const m = el('div', 'prep', `
      <div class="hall-top"><button class="btn ghost back">Back</button><h1><span class="zh">整軍</span>Preparations</h1><div class="hall-count">Chapter ${sc.chapter}<br><i> · </i><b>${esc(sc.title)}</b></div></div>
      <div class="prep-body scroll">
        ${vets.length || items.length || name ? '<div class="prep-l">' : ''}${name ? `<section class="pn"><h2><span class="zh">名</span>Your name</h2><p>Half of what you earned goes ahead of you.</p>${namePair(name)}</section>` : ''}${vets.length ? `<section class="pv"><h2><span class="zh">宿將</span>Veterans</h2><p>Each chapter an officer fought in and you won is a star. Each star is a level.</p>
          <div class="vets">${vets.map((v, i) => { const g = gen(v.id), lv = cast[v.id]?.lv ?? g?.lv; return g ? `<div class="vet" style="--i:${i}"><span class="por" style="${face(g)}"></span><b>${esc(g.name)}</b>${starsHTML(v.stars)}<small>Lv ${lv} <u>+${v.stars}</u></small></div>` : ''; }).join('')}</div></section>` : ''}
        ${items.length ? `<section class="pt"><h2><span class="zh">珍寶</span>Treasures</h2><p>Found in earlier chapters. They wait in your treasury.</p><div class="treas">${items.map((t) => `<span class="trs"><b class="zh">${t.zh}</b><span><b>${esc(t.name)}</b><small>${esc(t.desc || '')}</small></span></span>`).join('')}</div></section>` : ''}${vets.length || items.length || name ? '</div>' : ''}
        ${n ? `<section class="pb"><h2><span class="zh">錦囊</span>Brocade bags</h2><p class="bag-n"></p>
          <div class="bags" role="group" aria-label="Brocade bags">${BAGS.map((b) => { const ok = open.includes(b); return `<button class="bag${ok ? '' : ' shut'}" data-b="${b.id}" ${ok ? '' : 'disabled'}><i class="zh">${ok ? b.zh : '封'}</i><span><b>${esc(b.name)}</b><small>${ok ? esc(b.desc) : `Opens at rank: ${esc(RANKS[b.rank - 1].name)}`}</small></span></button>`; }).join('')}</div></section>` : ''}
      </div>
      <div class="prep-foot"><span class="rk zh">${R.zh}</span><span class="pf-t">${esc(R.name)}</span><button class="btn primary go"><span class="zh">出陣</span>March</button></div>`);
    m.style.setProperty('--scene', app.layer.style.getPropertyValue('--scene'));
    const show = () => {
      const t = m.querySelector('.bag-n');
      if (t) t.textContent = n === 1 ? (pick.length ? 'One goes with you.' : 'Take one with you.') : `${pick.length} of ${n} chosen.`;
      m.querySelectorAll('[data-b]').forEach((b) => { const on = pick.includes(b.dataset.b); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    };
    m.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.b;
      if (pick.includes(id)) { pick = pick.filter((x) => x !== id); Audio.sfx('cancel'); } else { pick = [...pick, id].slice(-n); Audio.sfx('select'); }
      show();
    }));
    const end = (v) => { m.remove(); done(v); };
    m.querySelector('.back').addEventListener('click', () => { Audio.sfx('cancel'); end(null); });
    m.querySelector('.go').addEventListener('click', () => { Audio.sfx('confirm'); setBags(pick); end(pick); });
    show();
    app.layer.appendChild(m);
  });
}

// ───────── after a victory: Merits ─────────
/** `M` is what Career.chapterWon returned. Resolves when the player goes on. */
export function meritsScreen(app, sc, M) {
  return new Promise((done) => {
    M.badges.forEach(onSteam);
    const R0 = rankOf(M.before), R1 = rankOf(M.after), up = R1.n > R0.n, asks = sealAsks(sc);
    const said = { win: 'Chapter won', swift: M.now.swift ? `Won in week ${M.weeks}` : `Week ${M.weeks}. ${asks.swift}`, feat: asks.feat, hard: M.now.hard ? 'Won on Hard' : asks.hard };
    const vets = M.vets.filter((v) => v.stars > v.from).slice(0, 12), met = M.met.map(gen).filter(Boolean);
    let k = 0;
    const m = el('div', 'merits', `
      <div class="mr-in scroll">
        <h1><span class="zh">論功行賞</span>Merits</h1>
        <div class="mr-seals">${SEALS.map((x, i) => { const now = M.now[x.id], had = M.had[x.id], on = now || had; return `<div class="mr-seal${on ? ' on' : ''}${now && !had ? ' new' : ''}" style="--i:${i}"><i class="zh sl">${x.zh}</i><b>${esc(x.name)}</b><small>${esc(said[x.id])}</small>${now && !had ? `<em>+${x.renown}</em>` : had && !now ? '<em class="had">Won before</em>' : ''}</div>`; }).join('')}</div>
        <div class="mr-rank${up ? ' up' : ''}"><span class="rk zh">${R1.zh}</span><span class="rt"><b>${esc(R1.name)}</b><span class="rbar"><i style="--from:${R1.next && !up ? clamp((M.before - R1.at) / (R1.next - R1.at), 0, 1) * 100 : 0}%;--to:${R1.next ? clamp((M.after - R1.at) / (R1.next - R1.at), 0.02, 1) * 100 : 100}%"></i></span><small>${M.after > M.before ? (R1.next ? `Renown ${M.after} <u>+${M.after - M.before}</u> · ${R1.next - R1.value} more for ${esc(RANKS[R1.i + 1].name)}` : `Renown ${M.after} <u>+${M.after - M.before}</u>`)
          : R1.next ? `Renown ${M.after} · ${R1.next - R1.value} more for ${esc(RANKS[R1.i + 1].name)}` : `Renown ${M.after}`}</small></span>${up ? `<span class="nx"><small class="pro">Promoted</small>${gives(R1.n)}</span>` : ''}</div>
        ${M.badges.length ? `<section><h2><span class="zh">勳章</span>Achievements earned</h2><div class="badges">${M.badges.map((b) => `<div class="badge got" style="--i:${k++}">${medalHTML(b, true)}<span class="bt"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></span></div>`).join('')}</div></section>` : ''}
        ${vets.length ? `<section><h2><span class="zh">宿將</span>New stars</h2><p>One more level at the start of every chapter to come on this path.</p><div class="vets">${vets.map((v, i) => { const g = gen(v.id); return g ? `<div class="vet" style="--i:${i}"><span class="por" style="${face(g)}"></span><b>${esc(g.name)}</b>${starsHTML(v.stars, v.stars - v.from)}</div>` : ''; }).join('')}</div></section>` : ''}
        ${M.items.length ? `<section><h2><span class="zh">珍寶</span>Treasures kept</h2><div class="treas">${M.items.map((t) => `<span class="trs"><b class="zh">${t.zh}</b><span><b>${esc(t.name)}</b><small>${esc(t.desc || '')}</small></span></span>`).join('')}</div></section>` : ''}
        ${sc.chapter && Career.goesNext(sc) ? `<section><h2><span class="zh">名</span>Your name</h2><p>Half of what you earned goes ahead of you to the next chapter.</p>${namePair(M.name)}</section>` : ''}
        ${met.length ? `<section><h2><span class="zh">結識</span>New in the Hall of Heroes</h2><p>${met.length === 1 ? 'One officer met for the first time.' : `${met.length} officers met for the first time.`}</p><div class="metrow">${met.slice(0, 14).map((g) => `<span class="por" title="${esc(g.name)}" style="${face(g)}"></span>`).join('')}${met.length > 14 ? `<span class="more">+${met.length - 14}</span>` : ''}</div></section>` : ''}
      </div>
      <div class="row"><button class="btn primary go">Continue</button></div>`);
    app.layer.appendChild(m);
    const fresh = SEALS.filter((x) => M.now[x.id] && !M.had[x.id]).length;
    SEALS.forEach((x, i) => { if (M.now[x.id] && !M.had[x.id]) setTimeout(() => m.isConnected && Audio.sfx('stamp'), 420 + i * 260); });
    if (up) setTimeout(() => m.isConnected && Audio.sfx('levelUp'), 700 + fresh * 260);
    m.querySelector('.go').addEventListener('click', () => { Audio.sfx('confirm'); m.remove(); done(); });
  });
}

// ───────── a badge earned while playing ─────────
const waiting = [];
let up = null, since = 0;
/** Look for badges now earned, and show each as soon as nothing else is being told (App.frame calls showBadges). */
const onSteam = (b) => achieve(`BADGE_${b.id.toUpperCase()}`);
/** Everything already earned, told to Steam again as the PC app starts: a chapter or an award won while Steam was not
 *  running, or before the game asked it, would never reach the player's page there. (What Steam has, it is not told twice.) */
export function tellSteam(chapters) {
  if (!DESKTOP) return;
  chapters.forEach(chapterOnSteam);
  Career.BADGES.filter((b) => Career.hasBadge(b.id)).forEach(onSteam);
}
export function chapterOnSteam(sc) {
  achieve(sc.path === 'wei' ? `CHAPTER_${sc.chapter}` : `${sc.path.toUpperCase()}_${sc.chapter}`);
  if (sc.finale) achieve(`PATH_OF_${sc.path.toUpperCase()}`);
}
export function noteBadges() {
  const was = rankOf().n, got = Career.checkBadges();
  got.forEach(onSteam);
  waiting.push(...got);
  const now = rankOf();
  if (now.n > was) waiting.push({ rank: now }); // (their renown raises the rank: said once, after the awards)
}
export function dropBadges() { waiting.length = 0; up?.remove(); up = null; }
export function showBadges(app) {
  if (up || !waiting.length || document.hidden) { since = 0; return; }
  // (it waits for the notes on the map to be read, ten seconds at most)
  since ||= performance.now();
  if ((app.toasts.children.length || app.toastQ?.length) && performance.now() - since < 10000) return;
  since = 0;
  const b = waiting.shift(), t0 = performance.now();
  const n = up = b.rank
    ? el('div', 'badgepop rankpop', `<span class="rk zh">${b.rank.zh}</span><span class="bt"><small>Promoted</small><b>${esc(b.rank.name)}</b><em>${gives(b.rank.n)}</em></span>`)
    : el('div', 'badgepop', `${medalHTML(b, true)}<span class="bt"><small>Achievement earned</small><b>${esc(b.name)}</b><em>${esc(b.desc)}</em></span>`);
  n.setAttribute('role', 'status');
  app.ui.appendChild(n);
  Audio.sfx('levelUp');
  // (a panel or a scene that opens under the note has its title there: the note leaves at once, and comes back after
  // it if there was no time to read it)
  let gone = false;
  const leave = (now) => {
    if (gone) return;
    gone = true; clearInterval(watch);
    n.classList.add('leaving');
    if (now && up === n && performance.now() - t0 < 1800) waiting.unshift(b);
    setTimeout(() => { n.remove(); if (up === n) up = null; }, now ? 220 : 500);
  };
  const watch = setInterval(() => { if (app.modalDepth > 0 || app.running || app.mode === 'battle' || app.mode === 'ending') leave(true); }, 120);
  setTimeout(() => leave(false), 3600);
}
