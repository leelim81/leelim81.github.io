// The screens of js/envoys.js: the Envoys page of Domestic Affairs, the panel where an errand is planned (who goes, what
// they carry, to whom, and every chance before they leave), and the scenes that tell how it ended. Used by js/app.js in a
// campaign and by js/lords.js in Warlords, where each lord is shown their own part of it at their own council.
import { C } from './content.js';
import { game, GEN, CITY, ITEM, fac } from './game.js';
import { esc } from './util.js';
import { Audio } from './audio.js';
import { portrait } from './portraits.js';
import { gearMark } from './gear.js';
import * as Career from './career.js';
import { noteBadges } from './record.js';
import { speakerOf } from './storyui.js';
import { Counsel, mark, danger, sees } from './adviser.js';
import { voicesSoon } from './voices.js';
import { goWords, nightTalk, trapTalk, letterWords, hallTalk, oathTalk, breakWords, swornWords, refusedWords, counsel, slayCounsel, slayTalk, slainTalk } from './envoytalk.js';
import { open, lordOf as lordId, allyOf, realm, seated, envoysOf, spyTargets, whyNotAlly, spyOdds, banded, allyOdds, between, sent, send, breakOff, answer, agreed, callBack, jailed, slay, slayCost, upsetBy, GIFTS, WARY, COLD } from './envoys.js';
import { did, nameTags, TOP, SLAY } from './repute.js';
import { blackSun, sunReady, rankNews } from './reputeui.js';
import { the } from './itemname.js';

const side = (f) => C.FACTIONS[f] || fac(f);
/** The lord of side `f` by name (a side with no lord on record: the side's own name). */
export const lordName = (f) => speakerOf(lordId(f))?.name || side(f).name;
const url = (id, f) => portrait(speakerOf(id), side(f || game.st(id)?.faction || GEN[id].faction));
export const por = (id, f, cls = '') => `<div class="cv-por ${cls}" style="background-image:url(${url(id, f)})"></div>`;
const gift = (d) => [d.gold && `${d.gold} gold`, d.item && ITEM[d.item].name].filter(Boolean).join(' and ');
const list = (ids) => ids.map((id) => esc(GEN[id].name)).join(', ');
/** Whole numbers that still add up to a hundred. */
export function shares(...p) {
  const r = p.map((x) => Math.floor(x * 100)), order = p.map((x, i) => [x * 100 - r[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, left = 100 - r.reduce((a, b) => a + b, 0); k < left; k++) r[order[k % r.length][1]]++;
  return r;
}

// ---------------------------------------------------------------------------------------------------------------
// the Envoys page of Domestic Affairs
/** Is there anything on that page in this game? */
export function envoysOpen() {
  const s = game.s, f = s.player, o = open(game);
  return o.spy || !!o.ally || !!allyOf(game, f) || sent(game, f).length > 0;
}
/** The lessons this moment is right for in a chapter (js/tutorial.js `on`): there is somebody to win over. */
export function lessonsDue() {
  const s = game.s, f = s.player;
  if (!C.scenario || s.over || !s.orders || !open(game).spy || !envoysOf(game, f).length) return [];
  return !sent(game, f, 'spy').length && spyTargets(game, f).length ? ['spyOpen'] : [];
}
const waiting = () => (game.s.offers || []).filter((o) => o.to === game.s.player);
/** Something on it that waits for a word from the player: an offer not yet answered. */
export const envoysWaiting = () => waiting().filter((o) => !sent(game, game.s.player, 'answer').some((d) => d.to === o.by)).length;

const NOBODY = { story: 'Not now', taken: 'You have an ally', ours: 'You are allies', ally: 'They have an ally', cold: 'They have just refused', gone: 'Nobody to ask', king: 'No lord will be your ally', dread: 'Only the Enemy of All is left to ask', two: 'Only two lords left on the map' };
/** Who can be asked for an alliance, and why not when nobody can. */
function askable() {
  const f = game.s.player, who = open(game).ally ? realm(game).filter((o) => o !== f) : [];
  const yes = who.filter((o) => !whyNotAlly(game, f, o));
  const why = yes.length ? '' : NOBODY[who.map((o) => whyNotAlly(game, f, o)).find((w) => w !== 'gone') || 'gone'];
  return { yes, why };
}
/** The page: { rows: html, decrees: [as js/council.js makes them] }. */
export function envoysPage() {
  const s = game.s, f = s.player, o = open(game), decrees = [];
  const add = (key, zh, title, benefit, cost, disabled) => decrees.push({ key, zh, title, target: '', benefit, gold: 0, cost, disabled: disabled || '' });
  const go = envoysOf(game, f).length ? '' : 'Nobody free to go';
  const orders = s.orders ? '' : 'No orders left';
  if (o.spy) add('spy', '諜', 'Win over an officer', 'Send someone by night to an enemy officer in the next town. They may come over, refuse, or have your envoy jailed.', '1 order · gift optional',
    sent(game, f, 'spy').length ? 'One spy a week' : orders || go || (spyTargets(game, f).length ? '' : 'Nobody within reach'));
  if (o.ally) {
    const A = askable();
    if (!allyOf(game, f)) add('envoy', '盟', 'Offer an alliance', 'No war between you, and prisoners go home. Your armies may cross each other\'s land.', '1 order · gift optional', sent(game, f, 'envoy').length ? 'An envoy is on the road' : agreed(game, f) ? 'One ally at a time' : A.why || orders || go);
  }
  const mate = allyOf(game, f);
  if (mate && !sent(game, f, 'break').length) add('break', '絕', 'Break the alliance', `${lordName(mate)} may strike a full week before you can. Your good name suffers.`, 'No order', '');
  let rows = '';
  const row = (id, side, text, btns = '', how = '', more = '') => { rows += `<div class="ev-row${how && ` said-${how}`}"><img src="${url(id, side)}" alt=""><div class="ev-t"><p>${text}</p>${more}</div>${btns ? `<span class="ev-btns">${btns}</span>` : ''}</div>`; };
  waiting().forEach((w) => {
    const said = sent(game, f, 'answer').find((d) => d.to === w.by), btn = (k, name, cls = '') => `<button class="${cls}" data-ev="${k}" data-of="${esc(w.by)}">${name}</button>`;
    if (!said) { row(lordId(w.by), w.by, `<b>${esc(lordName(w.by))}</b> offers an alliance${gift(w) ? ` and ${esc(gift(w))}` : ''}.`, btn('slay', 'Execute the messenger', 'slay') + btn('no', 'Decline') + (game.repute(f).king ? '' : btn('yes', 'Accept', 'main')), '', homeLine(w.by)); return; }
    if (said.kill) { row(lordId(w.by), w.by, `<b>${esc(GEN[w.gen].name)}</b>, the messenger of <b>${esc(lordName(w.by))}</b>, is dead by your order. They hear of it when your turn ends.`, '', 'slain'); return; }
    // (an offer that has its answer is no longer a question: the row says what was answered, and when it counts)
    row(lordId(w.by), w.by, !said.yes ? `You declined the alliance with <b>${esc(lordName(w.by))}</b>. They hear of it when your turn ends.`
      : gift(w) ? `You accepted the alliance with <b>${esc(lordName(w.by))}</b>. It begins when your turn ends, and ${esc(gift(w))} comes with it.`
        : `You accepted the alliance with <b>${esc(lordName(w.by))}</b>. It begins when your turn ends.`, btn('redo', 'Change answer'), said.yes ? 'yes' : 'no', said.yes ? homeLine(w.by) : '');
  });
  if (mate) { const wk = s.pacts?.[f < mate ? `${f}|${mate}` : `${mate}|${f}`]?.wk; row(lordId(mate), mate, `Allied with <b>${esc(lordName(mate))}</b>${wk ? ` since week ${wk}` : ''}.`); }
  (s.deeds || []).forEach((d, i) => {
    if (d.by !== f || d.k === 'answer') return;
    if (d.k === 'break') row(lordId(d.to), d.to, `The alliance with <b>${esc(lordName(d.to))}</b> ends as the week begins.`, `<button data-ev="back" data-i="${i}">Keep it</button>`);
    else row(d.gen, f, `<b>${esc(GEN[d.gen].name)}</b> is on the way to <b>${esc(d.k === 'spy' ? GEN[d.to].name : lordName(d.to))}</b>${gift(d) ? ` with ${esc(gift(d))}` : ''}.`, `<button data-ev="back" data-i="${i}">Call back</button>`);
  });
  return { rows: rows ? `<div class="ev-rows">${rows}</div>` : '', decrees };
}
/** A button in one of the page's rows. Returns the receipt, as the other affairs do (or null: he thought better of it). */
export async function envoysPress(app, b) {
  const s = game.s, f = s.player, k = b.dataset.ev, of = b.dataset.of;
  if (k === 'slay') { const w = waiting().find((o) => o.by === of); return w && (await askSlay(app, w)) ? slayScene(app, w) : null; }
  if (k === 'back') {
    const d = s.deeds?.[+b.dataset.i];
    if (!d || !callBack(game, d)) return { ok: false, msg: 'Too late.' };
    return { ok: true, msg: d.k === 'break' ? `The alliance with ${lordName(d.to)} stands.` : `${GEN[d.gen].name} turns back at the gate.${gift(d) ? ' The gift is yours again.' : ''}` };
  }
  if (k === 'redo') { answer(game, of, null); return { ok: true, msg: `${lordName(of)} waits for your answer.` }; }
  const back = k === 'yes' && sent(game, f, 'envoy')[0];
  answer(game, of, k === 'yes');
  // (the row says what was answered, and when it counts: this line says what it doesn't)
  return { ok: true, msg: back ? `${GEN[back.gen].name} has no other lord to ask, and turns back at the gate.` : 'You can change your answer until your turn ends.' };
}

// ---------------------------------------------------------------------------------------------------------------
// the planner
/** What the adviser makes of errand `d`: { join, caught } of a spy, { yes } of an offer (null when a player is asked). */
function reading(K, d) {
  if (d.k !== 'spy') { const o = allyOdds(game, d); return o && { yes: K.reads(o.yes, d.to), why: o.why }; }
  const o = spyOdds(game, d);
  let join = K.reads(o.join, d.to), caught = K.reads(o.caught, `${d.to}|caught`);
  if (join + caught > 0.97) { const n = 0.97 / (join + caught); join *= n; caught *= n; }
  return { join, caught, why: o.why, slips: o.slips, guard: o.guard };
}
/** Who would do best, as the adviser sees it: every envoy with everyone he could go to, by what is hoped for less what is risked. */
function best(K, k, d = {}) {
  const f = game.s.player, go = d.gen ? [d.gen] : envoysOf(game, f), to = d.to ? [d.to] : k === 'spy' ? spyTargets(game, f) : askable().yes;
  let top = null;
  for (const gen of go) for (const t of to) {
    const x = { k, by: f, gen, to: t, gold: 0, item: null };
    let v;
    const o = reading(K, x);
    if (k === 'spy') v = o.join * (30 + game.power(t) / 40) - o.caught * (10 + game.power(gen) / 80); else v = (o ? o.yes : GEN[gen].int / 200) - game.power(gen) * 1e-6;
    if (!top || v > top.v) top = { v, gen, to: t };
  }
  return top;
}
/**
 * Plan an errand: 'spy' (to win an officer over) or 'envoy' (an alliance). The panel opens with a sensible choice made;
 * whatever is changed, the chances change with it. Resolves to the receipt of the order, or null when nobody was sent.
 */
export async function planEnvoy(app, k) {
  await voicesSoon();
  const s = game.s, f = s.player, spy = k === 'spy', K = new Counsel(spy ? 'spy' : 'ally', f), first = best(K, k), lesson = app.tutorial.moment('m_adviser');
  if (!first) return { ok: false, msg: spy ? 'No enemy officer is within reach.' : 'There is nobody to ask.' };
  const d = { k, by: f, gen: first.gen, to: first.to, gold: 0, item: null };
  return new Promise((res) => {
    const m = app.modal(`<h2><span class="zh">${spy ? '諜' : '盟'}</span>${spy ? 'Win over an officer' : 'Offer an alliance'}</h2>
      <div class="ev-plan">
        <button class="ev-who" data-p="gen"></button>
        <div class="ev-gift"><small>Gift</small><div class="ev-gifts" role="group" aria-label="Gift"></div></div>
        <button class="ev-who" data-p="to"></button>
      </div>
      <div class="ev-odds" aria-live="polite"></div>
      <div class="row"><p class="ev-note"></p><button class="btn ghost" data-b="no">Cancel</button><button class="btn primary" data-b="go"><span class="zh">遣</span>Send</button></div>`, 'envoy');
    const $ = (q) => m.querySelector(q), many = spy ? spyTargets(game, f).length > 1 : askable().yes.length > 1, alone = envoysOf(game, f).length < 2;
    const draw = () => {
      const G = GEN[d.gen], T = speakerOf(spy ? d.to : lordId(d.to)), st = spy ? s.gens[d.to] : null;
      const who = (id, side, small, line, pick) => `<i class="cv-por" style="background-image:url(${url(id, side)})"></i><span><small>${small}</small><b>${esc(speakerOf(id).name)}</b><em>${line}</em>${pick ? '<u>Change</u>' : ''}</span>`;
      $('[data-p=gen]').innerHTML = who(d.gen, f, 'Envoy', `INT ${G.int} · ${esc(CITY[s.gens[d.gen].city].name)}`, !alone);
      $('[data-p=gen]').disabled = alone;
      $('[data-p=to]').innerHTML = T ? who(T.id, spy ? st.faction : d.to, spy ? 'To win over' : 'To ask', spy ? `Loyalty ${Math.round(st.loyalty ?? 70)} · ${esc(CITY[st.city].name)}` : game.citiesOf(d.to).length ? esc(plural(game.citiesOf(d.to).length)) : 'Beyond the map', many) : '';
      $('[data-p=to]').disabled = !many;
      $('.ev-gifts').innerHTML = GIFTS.map((n) => `<button data-g="${n}" aria-pressed="${d.gold === n}" ${n > s.gold ? 'disabled' : ''}>${n ? `${n}<small> gold</small>` : 'None'}</button>`).join('')
        + `<button data-g="item" class="it" aria-pressed="${!!d.item}" ${s.treasury.length || d.item ? '' : 'disabled'}>${d.item ? `<i class="gdot zh">${gearMark(ITEM[d.item])}</i> ${esc(ITEM[d.item].name)}` : 'Treasure'}</button>`;
      // the forecast is the adviser's: how near it comes, and how much of it there is, goes by their INT (js/adviser.js)
      const o = reading(K, d), fine = K.grade !== 'low', n = K.grade === 'high' ? 5 : 10, step = (v) => Math.round((v * 100) / n) * n;
      const chips = (why) => `<div class="ev-why">${why.slice(0, sees(K.grade)).map((w) => `<span class="${w.v > 0 ? 'up' : 'dn'}">${w.v > 0 ? '▲' : '▼'} <b>${esc(w.text)}</b></span>`).join('')}</div>`;
      const bar = (parts) => (fine ? `<div class="ev-bar">${parts.map(([c, v]) => `<i class="${c}" style="flex-grow:${v}"></i>`).join('')}</div>` : '')
        + `<div class="ev-key">${parts.map(([c, v, t, w]) => (fine || w ? `<span class="${c}"><b>${fine ? `~${v}%` : w}</b> ${t}</span>` : '')).join('')}</div>`;
      const box = (p, x, odds) => K.html(p, d.to, x, odds) + (lesson ? `<p class="ev-note adv-lesson">${lesson}</p>` : '');
      let html, note = '';
      if (spy) {
        const a = step(o.join), c = Math.min(step(o.caught), 100 - a), n = esc(G.name);
        html = box(o.join, { vs: d.to, other: st.faction, city: st.city, is: o.caught >= 0.35 ? ['risk'] : [] }, bar([['yes', a, 'comes over', K.put(o.join)], ['no', 100 - a - c, 'refuses'], ['jail', c, 'envoy caught', danger(o.caught)]]) + chips(o.why));
        note = `${o.slips ? `If caught, ${n} fights free and comes home badly hurt.` : `If caught, ${n} is jailed${o.guard && K.grade === 'high' ? `. ${esc(GEN[o.guard].name)} keeps watch, INT ${GEN[o.guard].int}` : ''}.`}`;
      } else {
        const back = gift(d) ? 'If it is declined, the gift comes home.' : 'A gift helps, and comes home if it is declined.';
        if (o) {
          const a = step(o.yes);
          html = box(o.yes, { vs: T?.id, other: d.to, who: lordName(d.to) }, bar([['yes', a, 'accepts', K.put(o.yes)], ['no', 100 - a, 'refuses']]) + chips(o.why)) + (seated(game, d.to) ? '' : `<p class="ev-gain">${esc(lordName(d.to))} cannot win the game. As your ally, they march on the others and not on you.</p>`);
          note = back;
        } else html = `<p class="ev-note big">${esc(lordName(d.to))} is a player, and answers in the next council. ${back}</p>`;
        html += homeLine(d.to);
      }
      $('.ev-odds').innerHTML = html;
      $('.row .ev-note').innerHTML = note;
    };
    draw();
    if (lesson) app.tutorial.learnt('m_adviser'); else if (spy) app.tutorial.signal('spyPlan');
    let busy = false;
    m.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || busy || !m.contains(b)) return;
      const { p, g, b: act } = b.dataset;
      if (act === 'no') { Audio.sfx('close'); m.close(); res(null); return; }
      if (act === 'go') { const r = send(game, d); if (r.ok) app.tutorial.signal('envoySent'); m.close(); res({ ...r, d }); return; }
      busy = true;
      Audio.sfx('click');
      try {
        if (g === 'item') {
          if (d.item) d.item = null; else d.item = await app.pickItem(); // (pressed again: it stays at home)
        } else if (g !== undefined) d.gold = +g;
        if (p === 'gen') {
          const id = await app.pickGen('Who goes?', envoysOf(game, f).sort((x, y) => GEN[y].int - GEN[x].int), null, (x) => tag(K, { ...d, gen: x }));
          if (id) d.gen = id;
        }
        if (p === 'to') {
          const id = spy ? await app.pickGen('Who is worth winning over?', spyTargets(game, f).map((x) => [x, reading(K, { ...d, to: x }).join]).sort((x, y) => y[1] - x[1]).map((x) => x[0]), null, (x) => tag(K, { ...d, to: x }))
            : await app.pickGen('Whom do you ask?', askable().yes.filter((x) => game.st(lordId(x))).map((x) => [lordId(x), allyOdds(game, { ...d, to: x }) ? reading(K, { ...d, to: x }).yes : 2]).sort((x, y) => y[1] - x[1]).map((x) => x[0]), null, (x) => { const o = askable().yes.find((y) => lordId(y) === x); return game.isHuman(o) ? '<span class="vtag">Player</span>' : tag(K, { ...d, to: o }); });
          if (id) d.to = spy ? id : askable().yes.find((x) => lordId(x) === id) || d.to;
        }
      } finally { busy = false; }
      draw();
      (p ? $(`[data-p=${p}]`) : $(`[data-g="${g}"]`))?.focus({ preventScroll: true });
    });
  });
}
const plural = (n) => `${n} ${n === 1 ? 'town' : 'towns'}`;
// the adviser's reading on an officer's card, when choosing who goes or to whom
function tag(K, d) {
  const o = reading(K, d);
  if (!o) return `<span class="vtag">INT ${GEN[d.gen].int}</span>`;
  const p = d.k === 'spy' ? o.join : o.yes;
  return `<span class="vtag ${p >= 0.4 ? 'good' : p < 0.15 ? 'bad' : 'even'}">${K.put(p).replace('About ', '~')}</span>`;
}
/** Ask before an alliance is broken; resolves to the receipt or null. */
export async function askBreak(app) {
  const f = game.s.player, o = allyOf(game, f);
  if (!o) return null;
  const ok = await app.ask(`Break the alliance with ${esc(lordName(o))}?`, `<p>It ends as this week begins. <b>${esc(lordName(o))}</b> may march on you from the next council. Your armies may march on theirs a week after that.</p>
    <p class="ev-cost">Virtue −10. Righteous and kind officers lose 5 loyalty. Every lord will trust you less.</p>
    <p>From the next council you may ally again, with <b>${esc(lordName(o))}</b> or with any other lord.</p>`, [{ label: 'Keep it', v: false, cls: 'ghost' }, { label: 'Break it', v: true, cls: 'primary' }]);
  return ok ? breakOff(game, o) : null;
}

// 換俘 whom an alliance with side `o` would bring home, on both sides, with how many they are
function exchange(o) {
  const f = game.s.player, mine = jailed(game, f, o), theirs = jailed(game, o, f);
  const half = (ids, how, title, none) => `<div class="xc-h ${how}${ids.length ? '' : ' none'}"><b class="n">${ids.length}</b><span><small>${title}</small><em>${ids.length ? names(ids) : none}</em></span></div>`;
  return `<div class="ev-xc"><i class="zh">囚</i>${half(mine, 'mine', 'Your officers who come home', 'Nobody in their jail')}${half(theirs, 'theirs', 'Their officers who go home', 'Nobody in your jail')}</div>`;
}
// the same in a line, for the Envoys page and the planner
function homeLine(o) {
  const f = game.s.player, a = jailed(game, f, o).length, b = jailed(game, o, f).length;
  return a || b ? `<small class="ev-home">Prisoners who go home: ${a} of yours, ${b} of theirs.</small>` : '';
}

// 斬使 the messenger who waits for the answer to offer `w` is to die: what it costs, and what it makes of the lord who does it
const names = (ids) => (ids.length < 4 ? list(ids) : `${list(ids.slice(0, 3))} and ${ids.length - 3} more`);
/** Ask before a messenger is put to death: true for yes. */
export async function askSlay(app, w) {
  await voicesSoon();
  const f = game.s.player, c = slayCost(game), E = GEN[w.gen], ln = esc(lordName(w.by)), hurt = upsetBy(game), V = slayCounsel(w), first = !game.s.rep.slain, away = gift(w);
  const goods = game.st(w.gen).items?.length;
  return app.ask('<span class="zh">斬</span>Execute the messenger?', `<div class="ev-offer slay">${por(w.gen, w.by)}<div>
      <p class="sl-law"><b class="zh">兩國交兵，不斬來使</b> <span>When two states are at war, the messenger is not killed.</span></p>
      <p><b>${esc(E.name)}</b> came to you with an offer of peace. If you give this order, nobody can take it back.</p>
      <p class="sl-tags">${nameTags(['dread', 'virtue'].filter((k) => c[k]).map((k) => did(k, `${c[k] > 0 ? '+' : '−'}${Math.abs(c[k])}`, c[k] < 0)))}</p>
      <ul class="sl-what"><li>${ln} will never forgive you, and will never be your ally.</li>
        <li>Every lord will be slower to trust you, and quicker to march on you.</li>
        ${hurt.length ? `<li>Righteous and kind officers lose ${SLAY.hearts} loyalty: ${names(hurt)}.</li>` : ''}
        ${away || goods ? `<li class="up">${[away && `You keep the gift: ${esc(away)}.`, goods && `You keep what ${esc(E.name)} carries.`].filter(Boolean).join(' ')}</li>` : ''}</ul></div></div>
    ${c.was ? '' : c.king ? `<div class="sl-king">${blackSun()}<p>${banded(game, f) ? '<b>When this blade falls, you stand against the world.</b> There is no way back. Your Virtue falls to 0 for good, no lord will be your ally, and all of them join forces to bring you down.' : '<b>When this blade falls, you stand against the world.</b> There is no way back. Your Virtue falls to 0 for good, no lord will be your ally, and whoever brings you down has right on their side.'}</p></div>`
    : first ? `<div class="sl-king soft">${blackSun()}<p>This opens the last level of Dread. At ${TOP} you stand against the world, and there is no way back.</p></div>` : ''}
    ${V?.text ? `<div class="advb g-${V.A.grade}"><i class="adv-por" style="background-image:url(${url(V.A.id, f)})"></i><div class="adv-b"><p class="adv-h"><span>Adviser</span> <b>${esc(GEN[V.A.id].name)}</b> ${mark(V.A.int)}</p><p class="adv-say">“${esc(V.text)}”</p></div></div>` : ''}`,
  [{ label: 'Cancel', v: false, cls: 'ghost' }, { label: '<span class="zh">斬</span>Execute', v: true, cls: 'danger' }]);
}
/** The order is given: the hall, the last words, and what comes of it. Resolves to the receipt. */
export async function slayScene(app, w) {
  const f = game.s.player, E = GEN[w.gen], en = esc(E.name), talk = slayTalk(w), r = slay(game, w.by);
  if (!r.ok) return r;
  Audio.sfx('gong', { vol: 0.5 });
  await hall(app, { lines: talk }, f, w);
  await app.ceremony({ kind: 'envoy bad', zh: '斬', title: `${en} is put to death`, sub: `${esc(lordName(w.by))} hears of it when your turn ends.`, visual: pair(por(lordId(f), f, 'big'), por(w.gen, w.by, 'big'), 'no', '斬'),
    name: ['dread', 'virtue'].filter((k) => r.rep[k]).map((k) => did(k, `${r.rep[k] > 0 ? '+' : '−'}${Math.abs(r.rep[k])}`, r.rep[k] < 0)),
    note: r.upset.length ? `Righteous and kind officers lose ${SLAY.hearts} loyalty.` : 'Nobody in the hall says a word.', sfx: SFX.jail });
  await rankNews(app); // (what it has made of him is told at once)
  return { ok: true, msg: `${E.name} is put to death. ${lordName(w.by)} hears of it when your turn ends.` };
}

// ---------------------------------------------------------------------------------------------------------------
// the scenes
export const pair = (a, b, how, zh) => `<div class="cv-envoy ${how}">${a}<span class="ev-way"><b class="zh">${zh}</b></span>${b}</div>`;
export const SFX = {
  go: [['paper', 200], ['whoosh', 650, { vol: 0.5 }]], join: [['whoosh', 450, { vol: 0.6 }], ['levelup', 1050, { vol: 0.6 }], ['cheer', 1250, { vol: 0.45 }]], no: [['cancel', 850]],
  jail: [['duelGuard', 650, { vol: 0.7 }], ['gong', 1000, { vol: 0.4 }]], pact: [['drum', 450, { vol: 0.6 }], ['horn', 800, { vol: 0.5 }], ['cheer', 1150, { vol: 0.5 }]], broken: [['duelGuard', 550], ['gong', 850, { vol: 0.5 }]],
};
// the words of js/envoytalk.js under a card: each speaks for the side they were on
export const quotes = (lines, f) => (lines || []).filter(Boolean).map(([id, text], i) => ({ id, text, side: side(Array.isArray(f) ? f[i] : f || game.st(id)?.faction) }));
// where the talk is: by night in the town, or by day in the hall of the lord who was asked
// (what was agreed has already been done when it is told: `was` is how the two stood while they spoke)
const night = (app, r, T, was) => app.dialogue(T.lines, r.city, { scene: 'moon', was });
function hall(app, T, f, r) {
  const cap = C.FACTIONS[f]?.capital, town = game.s.cities[cap] ? cap : game.citiesOf(f)[0];
  return app.dialogue(T.lines, town, { was: { [r.gen]: r.by, [lordId(r.by)]: r.by, [lordId(r.to)]: r.to } });
}
/** The envoy sets out. */
export function sendScene(app, d) {
  const word = goWords(d, between(game, d));
  const spy = d.k === 'spy', T = spy ? d.to : lordId(d.to), E = GEN[d.gen];
  return app.ceremony({
    kind: 'envoy', zh: spy ? '諜' : '使', title: spy ? `${esc(E.name)} leaves by night` : `${esc(E.name)} sets out`,
    sub: spy ? `To speak with ${esc(GEN[T].name)} in ${esc(CITY[game.s.gens[T].city].name)}.` : `With an offer for ${esc(lordName(d.to))}.`,
    visual: pair(por(d.gen, d.by, 'big'), por(T, spy ? game.s.gens[T].faction : d.to, 'big'), 'go', spy ? '燈' : '使'),
    note: 'The answer comes with the new week.', quote: quotes([word], d.by), sfx: SFX.go, delay: 0.7,
  });
}
/** What side `f` hears of `r` (what js/envoys.js told of): { scene, line }, a scene of its own or a line of news, or null. */
export function tells(r, f) {
  const by = r.by === f, to = r.to === f, mine = r.from === f, A = lordName(r.by), B = r.k === 'spy' ? null : lordName(r.to);
  if (r.k === 'spy') {
    if (by) return { scene: true };
    if (!mine || r.end === 'gone') return null;
    return r.end === 'refuse' ? { line: `${GEN[r.to].name} turned away an envoy from ${A}.` } : { scene: !r.slips || r.end === 'join' };
  }
  if (r.k === 'offer') return to ? { scene: true } : null;
  if (r.k === 'answer') return by ? { scene: true } : null;
  if (r.k === 'slain') return by ? { scene: true } : to ? null : { line: `${B} has put to death the messenger of ${A}, who came to offer an alliance.` };
  if (r.k === 'king') return !by ? { scene: true } : r.ex ? { line: `${lordName(r.ex)} is your ally no more: nobody stands beside the Enemy of All.` } : null;
  if (r.k === 'league') return { line: 'The Enemy of All has fallen, and the lords go their own ways again.' };
  if (r.k === 'pact') return by || to ? { scene: true } : { line: `${A} and ${B} are now allies.` };
  if (r.k === 'broken') return to ? { scene: true } : { line: by ? `The alliance with ${B} is over. Your armies may march on them from week ${r.week}.` : `${A} has broken the alliance with ${B}.` };
  return null;
}
/** What everyone on the map hears of it, for the feed. */
export function rumour(r) {
  if (r.k === 'spy' && r.end === 'join') return `${GEN[r.to].name} has left ${lordName(r.from)} for ${lordName(r.by)}.`;
  if (r.k === 'slain') return `${lordName(r.to)} has put ${GEN[r.gen].name}, the messenger of ${lordName(r.by)}, to death.`;
  if (r.k === 'king') return banded(game, r.by) ? `${lordName(r.by)} stands against the world. The lords bury their old quarrels to bring this lord down.` : `${lordName(r.by)} stands against the world. Nobody will ever swear an alliance with this lord again.`;
  if (r.k === 'league') return 'The Enemy of All has fallen, and the lords go their own ways again.';
  if (r.k === 'pact') return `${lordName(r.by)} and ${lordName(r.to)} are now allies.`;
  if (r.k === 'broken') return `${lordName(r.by)} has broken the alliance with ${lordName(r.to)}.`;
  return '';
}
const pactNote = (r) => `Neither may march on the other. Roads are open to both.${r.home?.length ? ` Home from prison: ${list(r.home)}.` : ''}`;
/** 盟 Two players at one device are allies: told to the whole table, once, as the week begins (js/lords.js). */
export async function pactCard(app, r) {
  await voicesSoon();
  if (!game.s || game.s.over) return null;
  const A = lordId(r.by), B = lordId(r.to), oath = oathTalk(r, r.by), home = (f) => (r.home || []).some((id) => game.s.gens[id]?.faction === f);
  Career.noteEnvoy(r, r.by, { met: !!oath, home: +(home(r.by) || home(r.to)), who: [B, A] });
  noteBadges();
  return app.ceremony({ kind: 'envoy', zh: '盟', title: `${esc(lordName(r.by))} and ${esc(lordName(r.to))} are allies`, sub: 'Sworn before both houses.',
    visual: pair(por(A, r.by, 'big'), por(B, r.to, 'big'), 'pact', '盟'), note: pactNote(r),
    quote: oath ? quotes(oath.lines, oath.lines.map(([id]) => (id === A ? r.by : r.to))) : quotes(swornWords(r), r.to), sfx: SFX.pact });
}
/**
 * The scene of `r` for side `f`, whose court is open: what was said (js/envoytalk.js, on the painted stage), then what
 * came of it.
 */
export async function envoyScene(app, r, f = game.s.player) {
  await voicesSoon();
  const E = GEN[r.gen], en = E && esc(E.name), away = gift(r), town = (c) => esc(CITY[c]?.name || 'the town');
  // (what is worth an achievement: js/career.js)
  const seen = (met = false) => {
    const T = GEN[r.to];
    Career.noteEnvoy(r, f, { met, great: r.k === 'spy' && Math.max(T.war, T.int) >= 90, home: (r.home || []).filter((id) => game.s.gens[id]?.faction === f).length, who: lordId(r.by === f ? r.to : r.by) });
    noteBadges();
  };
  if (r.k === 'spy') {
    const T = GEN[r.to], tn = esc(T.name), mine = r.by === f, H = esc(lordName(r.from));
    const vis = (how, zh, a = por(r.gen, r.by, 'big'), b = por(r.to, r.end === 'join' ? r.by : r.from, 'big')) => pair(a, b, how, zh);
    if (mine && r.end !== 'gone') { const talk = nightTalk(r); seen(talk.met); await night(app, r, talk, { [r.gen]: r.by, [r.to]: r.from }); } else seen();
    if (r.end === 'join') {
      if (mine) return app.ceremony({ kind: 'envoy', zh: '來', title: `${tn} joins you`, sub: `Won over in ${town(r.city)}.`, visual: vis('join', '來'),
        note: `${tn} reaches ${town(game.st(r.to).city)} with ${r.men} troops.`, sfx: SFX.join });
      return app.ceremony({ kind: 'envoy bad', zh: '叛', title: `${tn} leaves for ${esc(lordName(r.by))}`, sub: `Gone from ${town(r.city)} in the night. A letter lay on the table.`, visual: vis('join', '叛'),
        note: 'Medals and banquets keep the others loyal.', quote: quotes(letterWords(r), r.from), sfx: SFX.jail });
    }
    if (r.end === 'caught') {
      const g = r.guard || r.to;
      if (mine) return app.ceremony({ kind: 'envoy bad', zh: r.slips ? '逃' : '囚', title: r.slips ? `${en} gets away, badly hurt` : `${en} is caught`, sub: `Seized in ${town(r.city)} by ${esc(GEN[g].name)}.`,
        visual: vis(r.slips ? 'no' : 'jail', r.slips ? '逃' : '囚', por(r.gen, r.by, 'big'), por(g, r.from, 'big')),
        note: `${r.slips ? 'Few of the escort came home.' : C.scenario ? `${en} is in prison until ${H} falls or a guard looks away.` : `${en} is in ${H}'s prison. An alliance would bring your officer home.`}${away ? ` The gift is lost: ${esc(away)}.` : ''}`, sfx: SFX.jail });
      await night(app, r, trapTalk(r));
      return app.ceremony({ kind: 'envoy', zh: '捕', title: `A spy is caught in ${town(r.city)}`, sub: `${en}, sent by ${esc(lordName(r.by))} to win over ${tn}.`, visual: vis('jail', '捕', por(r.gen, r.by, 'big'), por(g, f, 'big')),
        note: `${en} is your captive: see Court.${away ? ` The gift is yours: ${esc(away)}.` : ''}`, sfx: SFX.jail });
    }
    if (r.end === 'refuse') return app.ceremony({ kind: 'envoy', zh: '拒', title: `${tn} stays with ${H}`, sub: `${en} is home safely.`, visual: vis('no', '拒'),
      note: `${r.gold ? `${r.gold} gold is spent.` : 'Nothing is lost.'}${r.item ? ` You still have ${esc(the(ITEM[r.item].name))}.` : ''} ${tn} will hear nobody of yours for ${WARY} weeks.`, sfx: SFX.no });
    return app.ceremony({ kind: 'envoy', zh: '空', title: `${tn} was not there`, sub: `${en} is home${away ? ' with the gift' : ''}.`, note: 'The order is spent.', visual: vis('no', '空'), sfx: SFX.no });
  }
  if (r.k === 'king') {
    const K = lordId(r.by), kn = esc(lordName(r.by)), all = banded(game, r.by);
    // (`fresh`: js/envoys.js `hail`. Between players nobody is made to march, and a lord who is one himself is hunted as before)
    const next = r.ex === f ? `Your oath to ${kn} ends here, and you may march at once.`
      : game.repute(f).king ? (all ? `${kn} stands where you stand. The lords turn their banners on you both, and even the two of you may not swear an alliance.` : `${kn} stands where you stand, and even the two of you may not swear an alliance.`)
        : all ? `The lords bury their old quarrels and turn every banner on ${kn}. Nobody will ever swear an alliance with them again.`
          : `The call to arms goes out to every lord: whoever brings ${kn} down has right on their side. Nobody will ever swear an alliance with them again.`;
    seen();
    await sunReady();
    return app.ceremony({ kind: 'name king', zh: '獨', title: `${kn} stands against the world`, sub: r.fresh ? 'The blood of the messenger is not yet dry, and nobody dares to say that name aloud.' : 'One cruelty too many. From today, nobody dares to say that name aloud.',
      visual: `<div class="cv-king">${blackSun('huge')}${por(K, r.by, 'big')}<b class="zh">獨夫</b></div>`,
      note: `All under heaven will strike this lord down<small class="cn-more">${next}</small>`, sfx: [['drum', 150, { vol: 0.7 }], ['thunder', 800, { vol: 0.7 }], ['gong', 1150, { vol: 0.6 }]], delay: 0.9 });
  }
  const other = r.by === f ? r.to : r.by, me = lordId(f), L = lordId(other), ln = esc(lordName(other));
  const both = (how, zh) => pair(por(me, f, 'big'), por(L, other, 'big'), how, zh);
  if (r.k === 'slain') {
    seen();
    const lines = slainTalk(r);
    if (lines.length) await hall(app, { lines }, f, r);
    return app.ceremony({ kind: 'envoy bad', zh: '斬', title: `${ln} had your messenger put to death`, sub: `${en} carried your offer of alliance.`, visual: pair(por(r.gen, r.by, 'big'), por(L, other, 'big'), 'broken', '斬'),
      note: `${ln} can never be your ally.${away ? ` The gift is lost: ${esc(away)}.` : ''}`, sfx: SFX.jail });
  }
  if (r.k === 'offer') {
    if (!waiting().some((o) => o.by === r.by)) return undefined;
    Audio.sfx('horn', { vol: 0.5 });
    const talk = hallTalk(r);
    seen(talk.met);
    await hall(app, talk, f, r);
    const V = counsel(r), other = agreed(game, f), king = game.repute(f).king;
    for (;;) {
    const yes = await app.ask('<span class="zh">盟</span>An offer of alliance', `<div class="ev-offer">${por(r.gen, r.by)}<div>
        <p><b>${ln}</b> offers an alliance. No war between you, prisoners go home, and either army may cross the other's land.${away ? ` With it comes a gift: <b>${esc(away)}</b>.` : ''}${r.foe ? ` ${ln} fears <b>${esc(lordName(r.foe))}</b>.` : ''}</p>
        ${exchange(r.by)}
        ${V ? `<div class="advb g-${V.A.grade}"><i class="adv-por" style="background-image:url(${url(V.A.id, f)})"></i><div class="adv-b"><p class="adv-h"><span>Adviser</span> <b>${esc(GEN[V.A.id].name)}</b> ${mark(V.A.int)}</p>
          ${V.text ? `<p class="adv-say">“${esc(V.text)}”</p>` : ''}<div class="adv-odds"><span class="${V.yes ? 'good' : 'bad'}">${V.yes ? 'Advises you to accept' : 'Advises you to decline'}</span></div></div></div>` : ''}
        <p class="ev-cost">${king ? 'You stand against the world, and may have no ally.' : `${other ? `One ally at a time: if you accept, you decline <b>${esc(lordName(other))}</b>. ` : ''}You can change your answer on the Envoys page until your turn ends.`}</p></div></div>`,
      [{ label: '<span class="zh">斬</span>Execute the messenger', v: 'slay', cls: 'danger' }, { label: 'Decline', v: false, cls: 'ghost' }, ...(king ? [] : [{ label: 'Accept', v: true, cls: 'primary' }])]);
      if (yes !== 'slay') { answer(game, r.by, !!yes); return undefined; }
      const w = waiting().find((o) => o.by === r.by);
      if (w && (await askSlay(app, w))) { await slayScene(app, w); return undefined; }
    }
  }
  if (r.k === 'answer') {
    // (`shared`: the hall was seen on this device last week, when the offer came. Only the answer is new)
    if (!r.late && !r.shared) { const talk = hallTalk(r); seen(talk.met); await hall(app, talk, r.to, r); }
    return app.ceremony({ kind: 'envoy', zh: '拒', title: r.dread ? `${ln} stands against the world now` : r.late ? `${ln} has another ally` : `${ln} declines`, sub: `${en} is home${away ? ' with the gift' : ''}.`, visual: both('no', '拒'),
      note: r.dread ? 'No lord may be their ally.' : r.late ? 'The order is spent.' : `Ask again in ${COLD} weeks.`, quote: r.shared && !r.late ? quotes(refusedWords(r), r.to) : null, sfx: SFX.no });
  }
  if (r.k === 'pact') {
    const talk = r.by === f && E ? hallTalk(r) : null, oath = oathTalk(r, f);
    seen(!!talk?.met || !!oath);
    if (talk) await hall(app, talk, r.to, r);
    return app.ceremony({ kind: 'envoy', zh: '盟', title: `You and ${ln} are allies`, sub: r.by === f && away ? `${esc(away)} given.` : 'Sworn before both houses.', visual: both('pact', '盟'),
      note: pactNote(r),
      quote: oath ? quotes(oath.lines, oath.lines.map(([id]) => (id === me ? f : other))) : talk ? null : quotes(swornWords(r), r.to), sfx: SFX.pact });
  }
  if (r.k === 'broken') { seen(); return app.ceremony({ kind: 'envoy bad', zh: '絕', title: `${ln} breaks the alliance`, sub: 'Armies on each other\'s land have gone home.', visual: both('broken', '絕'),
    note: `You may march on them now. They cannot march on you before week ${r.week}. You are free to ally again, with them or with others.`, quote: quotes(breakWords(r), [r.by, r.to]), sfx: SFX.broken }); }
  return undefined;
}
