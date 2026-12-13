// The Storyteller's screens (docs/STORY_ENGINE.md §3, §5.2, §6, §7): the chapter card, the choice card,
// the teaser card, the Night Talk lantern and the Annals scroll. Each takes the App so it can use its
// layer, sounds and dialogue.
import { Audio } from './audio.js';
import { game, GEN, CITY, fac } from './game.js';
import { C, resolveOfficer } from './content.js';
import { SCENARIOS } from '../content/index.js';
import { portrait } from './portraits.js';
import { el, esc, sleep } from './util.js';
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
  app.modalDepth--;
}

// A choice (decision or reaction). Resolves with the index of the option chosen. No timer, no cancel.
export function choiceCard(app, a) {
  return new Promise((res) => {
    if (a.place && app.mode === 'map' && CITY[a.place]) app.map.flyToCity(a.place, 42, 1.0);
    const reaction = a.kind === 'reaction';
    const lord = GEN[C.FACTIONS[game.s.player]?.ruler]?.name || 'your lord';
    const cleared = !!app.cleared?.(C.scenario?.id);
    const head = reaction ? `<span class="ch-ico brush zh">墨</span>How does ${esc(lord)} answer?` : '<span class="ch-ico seal zh">決</span>A decision';
    const opts = a.options.map((o, i) => {
      const [cid, line] = o.counsel || [];
      const cg = cid && speakerOf(cid);
      const por = cg ? `<span class="ch-por" style="background-image:url(${portrait(cg, facOfSpeaker(cg))})"></span>` : '';
      return `<button class="ch-opt" data-i="${i}">
        ${cleared && o.history ? '<span class="ch-hist zh" title="What history chose">史</span>' : ''}
        <span class="ch-zh zh">${esc(o.zh || '')}</span>
        <b class="ch-label">${esc(o.label)}</b>
        ${cg ? `<span class="ch-counsel">${por}<span><small>${esc(cg.name)}</small>“${esc(line || '')}”</span></span>` : ''}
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
      app.modalDepth--;
      res(i);
    }));
  });
}

// After the victory text: the teaser on its own card, the clack, then the next chapter's couplet.
export async function teaserCard(app, sc, next) {
  const t = sc?.story?.teaser;
  if (!t) return;
  const [q, tail] = t.split(/(?=Listen to the next chapter)/);
  const nc = next?.couplet;
  const n = el('div', 'chcard teaser', `<div class="tz-q">${esc(q.trim())}</div>
    <div class="tz-listen"><span class="zh">且聽下回分解</span>${esc((tail || 'Listen to the next chapter.').trim())}</div>
    <div class="tz-next">${nc ? `<div class="zh">${esc(nc.zh)}</div><small>${esc(next.title)} · now open in the Chronicle</small>` : '<small>This tale is still being written.</small>'}</div>
    <div class="cc-tap">Tap to continue</div>`);
  app.layer.appendChild(cover(n, 45));
  await sleep(1500);
  Audio.sfx('woodblock');
  n.classList.add('told');
  await tapToGo(n, 1600);
}

// The same action is always available from the map and Council. The city pin is an extra
// shortcut, so panning off the city or opening its sheet cannot hide an invitation.
const lanternArt = `<svg aria-hidden="true" class="night-light" viewBox="0 0 32 36" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">
  <path d="M16 2v3M10 6h12M10 26h12M16 27v6m-2-4v3m4-3v3"/>
  <rect x="4" y="8" width="24" height="16" rx="8" fill="currentColor" fill-opacity=".16"/>
  <path d="M13 8c-5 4-5 12 0 16m6-16c5 4 5 12 0 16M16 9v14" stroke-width="1.3"/>
</svg>`;
const nightTitle = '<span class="zh">夜話</span>Night Talk';

export function showLantern(app) {
  const L = game.s?.lantern;
  const open = () => visitLantern(app);
  app.map.setLantern?.(L?.city || null, open);
  const rail = app.hud?.querySelector('.mh-right');
  if (!rail) return;
  let b = rail.querySelector('.night-action');
  if (!b) {
    b = el('button', 'ic cap night-action', lanternArt + '<small>Night Talk</small>');
    b.dataset.a = 'night';
    b.addEventListener('click', open);
    rail.querySelector('.aff').after(b);
  }
  b.classList.toggle('lit', !!L);
  b.title = L ? `Night Talk ready in ${CITY[L.city]?.name || L.city}` : 'Night Talk';
  b.setAttribute('aria-label', b.title);
}

export function visitLantern(app) {
  if (app.running || app.mode !== 'map') return;
  app.queue(() => game.s.lantern ? openLantern(app) : app.ask(nightTitle,
    `<div class="night-card">${lanternArt}<b>No invitation yet</b>
    <p>${esc(app.events.talkHint())}</p></div>`,
    [{ label: 'Close', v: false, cls: 'primary' }]));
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
    game.save('auto');
  } finally {
    app.paused = was;
  }
}

// The Annals: what each path remembers (memory, choices, executions), the deeds of officers and the
// Night Talks seen or missed. "Forget this path" clears a path.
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
    return `<div class="an-path"><div class="ph"><span class="seal" style="--fc:${p.color}">${p.zh}</span>${esc(p.name)}
      ${list.length ? `<button class="btn ghost forget" data-p="${p.id}">Forget this path</button>` : ''}</div>
      ${list.length ? `<ol class="an-scroll">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="muted">Nothing written yet. Play a chapter of this path and its choices will be recorded here.</p>'}</div>`;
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
    const ok = await app.ask('Forget this path?', `<p>Later chapters will no longer remember what you did on the ${esc(p.name)}: its choices, its Annals, and the deeds and Night Talks earned on it. Chapters you cleared stay cleared.</p>`, [{ label: 'Keep it', v: false, cls: 'ghost' }, { label: 'Forget', v: true, cls: 'primary' }]);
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
