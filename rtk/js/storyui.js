// The Storyteller's screens (docs/STORY_ENGINE.md §3, §5.2, §6, §7): the chapter card, the choice card,
// the teaser card, the Night Talk lantern and the Annals scroll. Each takes the App so it can use its
// layer, sounds and dialogue.
import { Audio } from './audio.js';
import { game, GEN, CITY, fac } from './game.js';
import { C, resolveOfficer } from './content.js';
import { SCENARIOS } from '../content/index.js';
import { portrait } from './portraits.js';
import { el, esc, sleep, sealHTML, CREDIT } from './util.js';
import { isChinese, tr } from './lang.js';
import { profile, annalsOf, deedsOf, forgetPath } from './profile.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
// Turns 'xunyu' into the officer record a portrait can be drawn from: an officer, or one of the scenario's npcs.
export function speakerOf(id) {
  if (GEN[id]) return GEN[id];
  const n = (C.scenario?.npcs || []).find((x) => x.id === id);
  if (!n) {
    // Annals can replay another chapter while the title screen has only Hulao loaded.
    if (id === 'narrator') return null;
    for (const sc of Object.values(SCENARIOS)) {
      const rec = sc.officers.find(x => x.id === id);
      if (rec) return resolveOfficer(rec);
    }
    return null;
  }
  return { troops: ['sword'], look: {}, ...n, npc: true };
}
const facOfSpeaker = (g) => fac(game.s?.gens?.[g.id]?.faction || g.faction);

// The story's full-screen cards cover the map and its HUD and take every tap. The stylesheet says the same and
// adds the look; these few rules are set on the card itself too, so a card can always be tapped away.
const cover = (n, z) => { n.style.cssText = `position:absolute;inset:0;z-index:${z};pointer-events:auto;`; return n; };

// Tap anywhere (or wait) to go on; resolves when the card has left.
function tapToGo(node, minMs = 700) {
  return new Promise((res) => {
    const t0 = performance.now();
    const go = (e) => {
      if (performance.now() - t0 < minMs) return;
      e?.stopPropagation?.();
      node.removeEventListener('click', go);
      node.classList.add('leaving');
      Audio.sfx('paper', { vol: 0.6 });
      setTimeout(() => { node.remove(); res(); }, 380);
    };
    node.addEventListener('click', go);
  });
}

// Chapter card: the act, the novel's couplet in two vertical columns, the English, then the title. One clack.
export async function chapterCard(app, sc) {
  if (!sc.couplet) return;
  const [a, b] = sc.couplet.zh.split(/[\s　]+/).filter(Boolean);
  const [ea, eb] = (sc.couplet.en || '').split(/\s*[.·]\s+(?=[A-Z])/);
  // each character stacked in its own box: the brush font gives some traditional characters no height in
  // vertical writing mode, which piled them on top of each other
  const col = (t) => [...(t || '')].map((ch) => `<span>${esc(ch)}</span>`).join('');
  const act = sc.act ? `<div class="cc-act">Act ${ROMAN[sc.act.n] || sc.act.n} · <span class="zh">${esc(sc.act.zh)}</span> ${esc(sc.act.en)}</div>` : '';
  const n = el('div', 'chcard', `${act}
    <div class="cc-cols"><div class="cc-col zh">${col(b)}</div><div class="cc-col zh">${col(a)}</div></div>
    <div class="cc-en">${esc(ea || '')}${ea && eb && !/[.!?]$/.test(ea) ? '.' : ''}${eb ? `<br>${esc(eb.replace(/\.$/, ''))}.` : ''}</div>
    <div class="cc-title"><span class="zh">${esc(sc.zh)}</span>${esc(sc.title)} <small>${sc.year} AD</small></div>
    <div class="cc-tap">Tap to begin</div>`);
  app.layer.appendChild(cover(n, 45));
  app.modalDepth++;
  await sleep(250);
  Audio.sfx('woodblock');
  app.storyClacked = true;
  await tapToGo(n, 900);
  app.modalDepth = Math.max(0, app.modalDepth - 1);
}

// A choice (decision or reaction). Resolves with the index of the option chosen. No timer, no cancel.
export function choiceCard(app, a) {
  return new Promise((res) => {
    if (a.place && app.mode === 'map' && CITY[a.place]) app.map.flyToCity(a.place, 42, 1.0);
    const reaction = a.kind === 'reaction';
    // (`who`: somebody other than the lord is being asked, as Sun Quan is at nine, before Liu Biao)
    const lord = speakerOf(a.who)?.name?.split(',')[0] || GEN[C.FACTIONS[game.s.player]?.ruler]?.name || 'your lord';
    const cleared = !!app.cleared?.(C.scenario?.id);
    const head = reaction ? `<span class="ch-ico brush zh">墨</span>How does ${esc(lord)} answer?` : '<span class="ch-ico seal zh">決</span>A decision';
    const opts = a.options.map((o, i) => {
      const [cid, line] = o.counsel || [];
      const cg = cid && speakerOf(cid);
      // (what it takes from the treasury and the granary: a price that cannot be paid locks the answer, js/events.js priced())
      const P = a.prices?.[i], cost = P && [P.gold ? `${P.gold} gold` : '', P.food ? `${P.food} food` : ''].filter(Boolean).join(' · ');
      const por = cg ? `<span class="ch-por" style="background-image:url(${portrait(cg, facOfSpeaker(cg))})"></span>` : '';
      return `<button class="ch-opt" data-i="${i}" data-kc="${i + 1}"${P?.short ? ' disabled' : ''}>
        ${cleared && o.history ? '<span class="ch-hist zh" title="What history chose">史</span>' : ''}
        <span class="ch-zh zh">${esc(o.zh || '')}</span>
        <b class="ch-label">${esc(o.label)}</b>
        ${cg ? `<span class="ch-counsel">${por}<span><small>${esc(cg.name)}</small>“${esc(line || '')}”</span></span>` : ''}
        ${cost ? `<span class="ch-cost${P.short ? ' short' : ''}">${P.short ? `Costs ${cost}: you cannot pay it` : `Costs ${cost}`}</span>` : ''}
        <span class="ch-stamp zh">定</span></button>`;
    }).join('');
    const n = el('div', `choice${reaction ? ' reaction' : ''}`, `<div class="ch-box">
      <div class="ch-head">${head}</div>
      <p class="ch-prompt">${esc(a.prompt || '')}</p>
      <div class="ch-opts n${a.options.length}">${opts}</div>
      <div class="ch-hint">Tap an answer, then tap it again to choose.</div></div>`);
    app.layer.appendChild(cover(n, 44));
    app.modalDepth++;
    Audio.sfx(reaction ? 'paper' : 'open');
    let sel = -1, done = false;
    n.querySelectorAll('.ch-opt').forEach((b) => b.addEventListener('click', async () => {
      if (done) return;
      const i = +b.dataset.i;
      if (sel !== i) {
        sel = i;
        n.querySelectorAll('.ch-opt').forEach((x) => x.classList.toggle('on', x === b));
        n.querySelector('.ch-hint').textContent = 'Tap again to choose.';
        Audio.sfx('select');
        return;
      }
      done = true;
      b.classList.add('chosen');
      n.classList.add('decided');
      Audio.sfx('stamp');
      await sleep(900);
      n.classList.add('leaving');
      await sleep(300);
      n.remove();
      app.modalDepth = Math.max(0, app.modalDepth - 1);
      res(i);
    }));
  });
}

// After the victory text: the teaser on its own card, the clack, then the next chapter's couplet.
export async function teaserCard(app, sc, next, opts = {}) {
  const t = sc?.story?.teaser;
  if (!t) return;
  // (cut after it is put into the language of the player: the book has it as one piece; the brushed line above says 且聽下回分解 already)
  const [q, tail] = tr(t).split(/(?=Listen to the next chapter)|且[聽\u542c]下回(?:分解)?[：。]?(?=[^：。]*。?$)/);
  const nc = next?.couplet;
  const n = el('div', 'chcard teaser', `<div class="tz-q">${esc(q.trim())}</div>
    <div class="tz-listen"><span class="zh">且聽下回分解</span>${esc((tail ?? 'Listen to the next chapter.').replace(/。$/, '').trim())}</div>
    <div class="tz-next">${nc ? `<div class="zh">${nc.zh.split(/[\s　]+/).map((x) => `<span>${esc(x)}</span>`).join(' ')}</div><small>${esc(next.title)} · ${opts.full ? 'in the full game' : 'now open in the Chronicle'}</small>` : '<small>This tale is still being written.</small>'}</div>
    <div class="cc-tap">Tap to continue</div>`);
  app.layer.appendChild(cover(n, 45));
  await sleep(1500);
  Audio.sfx('woodblock');
  n.classList.add('told');
  await tapToGo(n, 1600);
}

// The map, city pin and Council offer the same action while an invitation is pending.
const lanternArt = `<svg aria-hidden="true" class="night-light" viewBox="0 0 32 36" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">
  <path d="M16 2v3M10 6h12M10 26h12M16 27v6m-2-4v3m4-3v3"/>
  <rect x="4" y="8" width="24" height="16" rx="8" fill="currentColor" fill-opacity=".16"/>
  <path d="M13 8c-5 4-5 12 0 16m6-16c5 4 5 12 0 16M16 9v14" stroke-width="1.3"/>
</svg>`;
const nightTitle = '<span class="zh">夜話</span>Night Talk';

// The ending of a path: after the last chapter's victory card the Storyteller reads the path back by what this
// telling of it kept (scenario `finale`, events.js finale), then the judgement, the path's Annals, a credits
// roll and the seal. `path` is the Chronicle's entry for the path (its name, seal and chapters).
export async function pathEnding(app, sc, path) {
  const F = sc?.finale, told = app.events.finale(sc);
  if (!F || !told) return;
  app.modalDepth++;
  const leave = (n, res) => { n.classList.add('leaving'); setTimeout(() => { n.remove(); res(); }, 380); };
  const card = (cls, html) => { const n = el('div', `chcard pathend ${cls}`, html); app.layer.appendChild(cover(n, 46)); return n; };
  // 1. the verses, three to a leaf
  const leaves = [];
  for (let i = 0; i < told.verses.length; i += 3) leaves.push(told.verses.slice(i, i + 3));
  if (!leaves.length) leaves.push([]);
  for (const [k, leaf] of leaves.entries()) {
    const n = card('leaf', `<div class="pe-head"><span class="zh">${esc(F.zh)}</span>${esc(F.title)}<small>${k + 1} / ${leaves.length}</small></div>
      ${k === 0 && F.open ? `<div class="pe-open">${esc(F.open)}</div>` : ''}
      <div class="pe-verses">${leaf.map((t, i) => `<p style="animation-delay:${(0.4 + i * 0.7).toFixed(1)}s">${esc(t)}</p>`).join('')}</div>
      <div class="cc-tap">Tap to turn the page</div>`);
    await tapToGo(n, 1200);
  }
  // 2. the judgement
  if (told.judgement) {
    const J = told.judgement;
    const lines = [...J.zh].length > 7 ? J.zh.split('　') : [J.zh]; // (a couplet is two lines, broken at its pause)
    const n = card('judge', `<div class="pe-judge zh" style="--n:${Math.max(...lines.map((x) => [...x].length))}">${lines.map(esc).join('<br>')}</div>
      ${isChinese() ? '' : `<div class="pe-en">${esc(J.en)}</div>`}
      <div class="pe-text">${esc(J.text)}</div>
      <div class="cc-tap">Tap to continue</div>`);
    await sleep(900);
    Audio.sfx('woodblock');
    n.classList.add('told');
    await tapToGo(n, 1400);
  }
  // 3. the Annals of this path: a scroll to read, so it is left by its button, not by a tap
  const annals = annalsOf(sc.path);
  if (annals.length) {
    await new Promise((res) => {
      const n = card('annal', `<div class="pe-head"><span class="zh">史書</span>The Annals of ${esc((path?.name || '').replace(/^Path of /, '') || 'this path')}</div>
        <ol class="an-scroll scroll">${annals.map(annalRow).join('')}</ol>
        <div class="row"><button class="btn primary">Continue</button></div>`);
      n.querySelector('.btn').addEventListener('click', () => { Audio.sfx('paper', { vol: 0.6 }); leave(n, res); });
    });
  }
  // 4. the credits roll: the chapters, the officers who served, the project and its borrowed assets
  let assets = [];
  try { assets = await (await fetch('assets/credits.json')).json(); } catch (e) { /* no asset credits */ }
  const chapters = (path?.chapters || []).filter((c) => c.scenario);
  const cast = [], seen = new Set();
  for (const c of chapters) {
    const events = JSON.stringify(c.scenario.events || []);
    for (const o of c.scenario.officers || []) {
      const joins = events.includes(`"do":"join","officer":"${o.id}","faction":"player"`);
      if (seen.has(o.id) || (o.faction !== c.scenario.player && !joins)) continue;
      seen.add(o.id);
      const g = resolveOfficer(o);
      if (g?.name) cast.push(g);
    }
  }
  const by = (kind) => assets.filter((a) => a.kind === kind);
  const kinds = [...new Set(assets.map((a) => a.kind))];
  const roll = `<div class="pr-seal zh" style="--fc:${path?.color || 'var(--red)'}">${esc(F.seal || path?.zh || '')}</div>
    <h2>${esc(path?.name || 'The Chronicle')}</h2>
    <h3>The Chapters</h3>
    ${chapters.map((c) => `<p><span class="zh">${esc(c.zh)}</span> ${esc(c.title)} <small>${c.year} AD</small></p>`).join('')}
    <h3>Those Who Served</h3>
    <div class="pr-cast">${cast.map((g) => `<span><b class="zh">${esc(g.zh || '')}</b>${esc(g.name)}</span>`).join('')}</div>
    <h3>Three Kingdoms Force</h3>
    ${CREDIT.by}
    <p>An original strategy game.</p>
    <p>Story after Luo Guanzhong, and the Records of Chen Shou.</p>
    <p>The title painting, chapter illustrations, portraits and dialogue scenes began as generative-AI (ChatGPT) images that were hand-painted over and edited by the developer.</p>
    <p>Built with three.js. Online play uses Google's Firebase kit. Fonts: Cinzel, Barlow Condensed, Ma Shan Zheng, Yuji Boku, LXGW WenKai, Noto Serif, and Noto Sans.</p>
    ${kinds.map((k) => `<h3>${esc(k[0].toUpperCase() + k.slice(1))} assets</h3>${by(k).map((a) => `<p>${esc(a.name)}<small>${esc(a.author || '')} · ${esc(a.license || '')}</small></p>`).join('')}`).join('')}
    <h3>And you</h3>
    <p>Thank you for playing.</p>
    ${CREDIT.owner}`;
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const lines = chapters.length + Math.ceil(cast.length / 3) + assets.length * 2 + 16;
  await new Promise((res) => {
    const n = card(`roll${still ? ' still' : ''}`, `<div class="pe-roll${still ? ' scroll' : ''}" style="--d:${Math.max(24, Math.round(lines * 0.9))}s">${roll}</div>
      ${still ? '<div class="row"><button class="btn primary">Continue</button></div>' : '<div class="cc-tap">Tap to skip</div>'}`);
    let done = false;
    const end = () => { if (done) return; done = true; leave(n, res); };
    const t0 = performance.now();
    if (still) n.querySelector('.btn').addEventListener('click', end);
    else {
      n.querySelector('.pe-roll').addEventListener('animationend', end);
      n.addEventListener('click', () => { if (performance.now() - t0 > 1500) end(); });
    }
  });
  // 5. the seal (the card's class is `fin`: `seal` is the small faction badge)
  const n = card('fin', `<div class="pe-stamp zh" style="--fc:${path?.color || 'var(--red)'}">${esc(F.seal || path?.zh || '')}</div>
    <div class="pe-done"><span class="zh">完</span>${esc(path?.name || 'The path')} · Complete</div>
    <div class="pe-text">${esc(F.close || '')}</div>
    <div class="cc-tap">Tap to return to the Chronicle</div>`);
  await sleep(700);
  Audio.sfx('stamp');
  n.classList.add('told');
  await tapToGo(n, 1400);
  app.modalDepth = Math.max(0, app.modalDepth - 1);
}

// Night Talk: a lantern chip on the map HUD and over the city's label. Tapping it plays the talk.
export function showLantern(app) {
  const L = game.s?.lantern;
  const open = () => visitLantern(app);
  app.map.setLantern?.(L?.city || null, open);
  const rail = app.hud?.querySelector('.mh-right');
  if (!rail) return;
  let b = rail.querySelector('.night-action');
  if (!L) {
    b?.remove();
    return;
  }
  if (!b) {
    b = el('button', 'ic cap night-action lit', lanternArt + '<small>Night Talk</small>');
    b.dataset.a = 'night';
    b.addEventListener('click', open);
    rail.querySelector('.aff').after(b);
  }
  b.title = `Night Talk ready in ${CITY[L.city]?.name || L.city}`;
  b.setAttribute('aria-label', b.title);
}

export function visitLantern(app) {
  if (app.running || app.mode !== 'map' || !game.s?.lantern) return;
  app.queue(() => openLantern(app));
}

// Run inside the weekly presentation queue. The campaign clock stays still until the
// player chooses. Later leaves the original one-week window and the rewards untouched.
export async function nightInvitation(app) {
  const L = game.s?.lantern;
  if (!L) return;
  const names = L.pair.map(id => GEN[id]?.name || id).join(' and ');
  Audio.sfx('edict', { vol: .84 });
  const begin = await app.ask(nightTitle,
    `<div class="night-card lit">${lanternArt}
      <small>${esc(CITY[L.city]?.name || L.city)} · Week ${L.week}</small>
      <b>${esc(L.title || names)}</b>
      ${L.title ? `<p>${esc(names)}</p>` : ''}
      <p>Join them now or tap Night Talk on the map before this week ends.</p>
    </div>`,
    [{ label: 'Later', v: false }, { label: 'Begin Night Talk', v: true, cls: 'primary' }]);
  if (begin && game.s?.lantern === L) await openLantern(app);
}

export async function openLantern(app) {
  const L = app.events.takeLantern();
  if (!L) return;
  const was = app.paused;
  app.paused = true;
  try {
    await app.dialogue(L.lines, L.city, { night: true });
    for (const t of L.notes || []) { app.toast(t, 3000); await sleep(450); }
    app.saveSoon();
  } finally {
    app.paused = was;
  }
}

// The Annals: what each path remembers (memory, choices, executions), the deeds of officers and the
// Night Talks seen or missed. "Forget this path" clears a path.
// An annal on the scroll: its year, and the season when the chapter names one, stand apart from its sentence. (An annal is
// kept as one string, "219, autumn. Liu Bei was made King...": the translated string is what is taken apart here.)
function annalRow(x) {
  const t = tr(x), zh = isChinese();
  const m = zh ? t.match(/^(?:\d+\. ?)?公元(\d+)年(?:，?([春夏秋冬]|[正一二三四五六七八九十]+月))?[，。](.+)$/s) || t.match(/^(\d+)()\. ?(.+)$/s) : t.match(/^(\d+)(?:, ([^.]{1,24}))?\. (.+)$/s);
  return m ? `<li><b class="yr">${m[1]}${zh ? '年' : ''}${m[2] ? `<small>${esc(m[2])}</small>` : ''}</b><span>${esc(m[3])}</span></li>` : `<li><b class="yr"></b><span>${esc(t)}</span></li>`;
}
export function annalsScreen(app, paths, back) {
  const P = profile();
  const talkRows = Object.entries(P.talks).map(([id, st]) => {
    const t = P.lines[id] || {};
    const [a, b] = (t.pair || []).map((x) => speakerOf(x)).filter(Boolean);
    const first = (t.lines || []).find((l) => l[0] !== 'narrator') || (t.lines || [])[0];
    return `<button class="an-talk ${st}" data-t="${esc(id)}" ${st === 'seen' ? '' : 'disabled'}>
      <span class="pair">${[a, b].filter(Boolean).map((g) => `<i style="background-image:url(${portrait(g, fac(g.faction))})"></i>`).join('')}</span>
      <span><b>${esc([a?.name, b?.name].filter(Boolean).join(' and '))}</b><small>${st === 'seen' ? 'Tap to hear it again' : `Missed. “${esc(first?.[1] || '')}”`}</small></span></button>`;
  }).join('');
  const deedRows = Object.keys(P.deeds).map((id) => {
    const g = speakerOf(id);
    return `<div class="an-deed"><b>${esc(g?.name || id)}</b><ul>${deedsOf(id).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`;
  }).join('');
  const pathRows = paths.map((p) => {
    const list = annalsOf(p.id);
    return `<div class="an-path"><div class="ph">${sealHTML(p.zh, p.color)}${esc(p.name)}
      ${list.length ? `<button class="btn ghost forget" data-p="${p.id}">Forget this path</button>` : ''}</div>
      ${list.length ? `<ol class="an-scroll">${list.map(annalRow).join('')}</ol>` : '<p class="muted">Nothing written yet. Play a chapter of this path and its choices will be recorded here.</p>'}</div>`;
  }).join('');
  const m = el('div', 'annals', `<h1><span class="zh">史書</span>The Annals</h1>
    <div class="an-body scroll">${pathRows}
      <h3><span class="zh">功</span> Deeds</h3>${deedRows || '<p class="muted">No deeds recorded yet.</p>'}
      <h3><span class="zh">夜話</span> Night Talks</h3>${talkRows || '<p class="muted">No Night Talks yet. Watch for a lantern on the campaign map.</p>'}</div>
    <div class="row"><button class="btn ghost back">Back</button></div>`);
  app.clearLayer();
  app.layer.appendChild(m);
  m.querySelector('.back').addEventListener('click', () => { Audio.sfx('cancel'); back(); });
  m.querySelectorAll('.forget').forEach((b) => b.addEventListener('click', async () => {
    const p = paths.find((x) => x.id === b.dataset.p);
    const ok = await app.ask('Forget this path?', `<p>Later chapters will no longer remember what you did on the ${esc(p.name)}: its choices, its Annals, and the deeds and Night Talks earned on it. Its officers lose their stars, and its kept treasures go. Chapters you cleared, seals, badges, and rank stay.</p>`, [{ label: 'Keep it', v: false, cls: 'ghost' }, { label: 'Forget', v: true, cls: 'primary' }]);
    if (!ok) return;
    forgetPath(p.id);
    annalsScreen(app, paths, back);
  }));
  m.querySelectorAll('.an-talk.seen').forEach((b) => b.addEventListener('click', async () => {
    const t = P.lines[b.dataset.t];
    if (!t) return;
    Audio.sfx('paper');
    await app.dialogue(t.lines, null, { night: true, replay:b.dataset.t });
  }));
}
