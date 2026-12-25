// The screens of js/envoys.js: the Envoys page of Domestic Affairs, the panel where an errand is planned (who goes, what
// they carry, to whom, and every chance before they leave), and the scenes that tell how it ended. Used by js/app.js in a
// campaign and by js/lords.js in Warlords, where each lord is shown their own part of it at their own council.
import { C } from './content.js';
import { game, GEN, CITY, ITEM, fac } from './game.js';
import { esc } from './util.js';
import { Audio } from './audio.js';
import { portrait } from './portraits.js';
import { voice } from './voices.js';
import { gearMark } from './gear.js';
import { speakerOf } from './storyui.js';
import { open, asked, lordOf as lordId, allyOf, lords, envoysOf, spyTargets, whyNotAlly, spyOdds, allyOdds, sent, send, breakOff, answer, callBack, GIFTS, WARY, COLD } from './envoys.js';

const side = (f) => C.FACTIONS[f] || asked(f)?.off || fac(f);
/** The lord of side `f` by name (a side with no lord on record: the side's own name). */
export const lordName = (f) => speakerOf(lordId(f))?.name || side(f).name;
const url = (id, f) => portrait(speakerOf(id), side(f || game.st(id)?.faction || GEN[id].faction));
const por = (id, f, cls = '') => `<div class="cv-por ${cls}" style="background-image:url(${url(id, f)})"></div>`;
const gift = (d) => [d.gold && `${d.gold} gold`, d.item && ITEM[d.item].name].filter(Boolean).join(' and ');
const list = (ids) => ids.map((id) => esc(GEN[id].name)).join(', ');
/** Whole numbers that still add up to a hundred. */
export function shares(...p) {
  const r = p.map((x) => Math.floor(x * 100)), order = p.map((x, i) => [x * 100 - r[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, left = 100 - r.reduce((a, b) => a + b, 0); k < left; k++) r[order[k % r.length][1]]++;
  return r;
}

// ---------------------------------------------------------------------------------------------------------------
// what is said: each speaks for the side they are on, whoever is seated
function say(id, moment, f, holes = {}) {
  const g = speakerOf(id);
  if (!g) return null;
  const s = game.s, lord = lordId(f);
  const text = voice(g, moment, {
    lord: lord || null, ruler: lord === id, year: s.year, is: new Set([game.date().season.toLowerCase()]),
    with: (x) => s.gens[x]?.status === 'active' && s.gens[x].faction === f,
    holes: { lord: lordName(f), ...holes },
  });
  return text ? { id, text, side: side(f) } : null;
}

// ---------------------------------------------------------------------------------------------------------------
// the Envoys page of Domestic Affairs
/** Is there anything on that page in this game? */
export function envoysOpen() {
  const s = game.s, f = s.player, o = open(game);
  return o.spy || !!o.ally || !!allyOf(game, f) || sent(game, f).length > 0;
}
/** The lessons this moment is right for (js/tutorial.js `on`): there is somebody to win over, or a lord who may be asked. */
export function lessonsDue() {
  const s = game.s, f = s.player, o = C.scenario ? open(game) : {}, out = [];
  if (s.over || !s.orders || (!o.spy && !o.ally) || !envoysOf(game, f).length) return out;
  if (o.ally && !sent(game, f, 'envoy').length && askable().yes.length) out.push('allyOpen');
  if (o.spy && !sent(game, f, 'spy').length && spyTargets(game, f).length) out.push('spyOpen');
  return out;
}
const waiting = () => (game.s.offers || []).filter((o) => o.to === game.s.player);
/** Something on it that waits for a word from the player: an offer not yet answered. */
export const envoysWaiting = () => waiting().filter((o) => !sent(game, game.s.player, 'answer').some((d) => d.to === o.by)).length;

const NOBODY = { story: 'Not now', taken: 'You have an ally', ours: 'You are allies', ally: 'They have an ally', cold: 'They have just refused', gone: 'Nobody to ask', two: 'Only two lords left' };
/** Who can be asked for an alliance, and why not when nobody can. */
function askable() {
  const f = game.s.player, all = open(game).ally, who = all === true ? lords(game).filter((o) => o !== f) : all || [];
  const yes = who.filter((o) => !whyNotAlly(game, f, o));
  const why = yes.length ? '' : NOBODY[who.map((o) => whyNotAlly(game, f, o)).find((w) => w !== 'gone') || 'gone'];
  return { yes, why };
}
// what the one lord a chapter lets you ask would do (his name before it, unless the sentence begins with it)
const offerOf = (f) => (asked(f).gain.startsWith(lordName(f)) ? asked(f).gain : `${lordName(f)}: ${asked(f).gain}`);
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
    if (!allyOf(game, f)) add('envoy', '盟', 'Offer an alliance', A.yes.length === 1 && asked(A.yes[0])?.gain ? offerOf(A.yes[0]) : 'No war between you, and prisoners go home. Your armies may cross each other\'s land.', '1 order · gift optional', sent(game, f, 'envoy').length ? 'An envoy is on the road' : A.why || orders || go);
  }
  const mate = allyOf(game, f);
  if (mate && !C.scenario && !sent(game, f, 'break').length) add('break', '絕', 'Break the alliance', `${lordName(mate)} may strike a full week before you can. Your good name suffers.`, 'No order', '');
  let rows = '';
  const row = (id, side, text, btns = '') => { rows += `<div class="ev-row"><img src="${url(id, side)}" alt=""><p>${text}</p>${btns ? `<span class="ev-btns">${btns}</span>` : ''}</div>`; };
  waiting().forEach((w) => {
    const said = sent(game, f, 'answer').find((d) => d.to === w.by);
    row(lordId(w.by), w.by, `<b>${esc(lordName(w.by))}</b> offers an alliance${gift(w) ? ` and ${esc(gift(w))}` : ''}.`,
      `<button data-ev="no" data-of="${esc(w.by)}" aria-pressed="${said?.yes === false}">Decline</button><button data-ev="yes" data-of="${esc(w.by)}" aria-pressed="${said?.yes === true}">Accept</button>`);
  });
  if (mate) { const wk = s.pacts?.[f < mate ? `${f}|${mate}` : `${mate}|${f}`]?.wk; row(lordId(mate), mate, `Allied with <b>${esc(lordName(mate))}</b>${wk ? ` since week ${wk}` : ''}.`); }
  (s.deeds || []).forEach((d, i) => {
    if (d.by !== f || d.k === 'answer') return;
    if (d.k === 'break') row(lordId(d.to), d.to, `The alliance with <b>${esc(lordName(d.to))}</b> ends as the week begins.`, `<button data-ev="back" data-i="${i}">Keep it</button>`);
    else row(d.gen, f, `<b>${esc(GEN[d.gen].name)}</b> is on the way to <b>${esc(d.k === 'spy' ? GEN[d.to].name : lordName(d.to))}</b>${gift(d) ? ` with ${esc(gift(d))}` : ''}.`, `<button data-ev="back" data-i="${i}">Call back</button>`);
  });
  return { rows: rows ? `<div class="ev-rows">${rows}</div>` : '', decrees };
}
/** A button in one of the page's rows. Returns the receipt, as the other affairs do. */
export function envoysPress(b) {
  const s = game.s, k = b.dataset.ev, of = b.dataset.of;
  if (k === 'back') {
    const d = s.deeds?.[+b.dataset.i];
    if (!d || !callBack(game, d)) return { ok: false, msg: 'Too late.' };
    return { ok: true, msg: d.k === 'break' ? `The alliance with ${lordName(d.to)} stands.` : `${GEN[d.gen].name} turns back at the gate.${gift(d) ? ' The gift is yours again.' : ''}` };
  }
  answer(game, of, k === 'yes');
  return { ok: true, msg: k === 'yes' ? `Agreed. The alliance with ${lordName(of)} begins as the week does.` : `${lordName(of)} will have your refusal as the week begins.` };
}

// ---------------------------------------------------------------------------------------------------------------
// the planner
/** Who would do best: every envoy with everyone he could go to, by what is hoped for less what is risked. */
function best(k, d = {}) {
  const f = game.s.player, go = d.gen ? [d.gen] : envoysOf(game, f), to = d.to ? [d.to] : k === 'spy' ? spyTargets(game, f) : askable().yes;
  let top = null;
  for (const gen of go) for (const t of to) {
    const x = { k, by: f, gen, to: t, gold: 0, item: null };
    let v;
    if (k === 'spy') { const o = spyOdds(game, x); v = o.join * (30 + game.power(t) / 40) - o.caught * (10 + game.power(gen) / 80); } else { const o = allyOdds(game, x); v = (o ? o.yes : GEN[gen].int / 200) - game.power(gen) * 1e-6; }
    if (!top || v > top.v) top = { v, gen, to: t };
  }
  return top;
}
/**
 * Plan an errand: 'spy' (to win an officer over) or 'envoy' (an alliance). The panel opens with a sensible choice made;
 * whatever is changed, the chances change with it. Resolves to the receipt of the order, or null when nobody was sent.
 */
export function planEnvoy(app, k) {
  const s = game.s, f = s.player, spy = k === 'spy', first = best(k);
  if (!first) return Promise.resolve({ ok: false, msg: spy ? 'No enemy officer is within reach.' : 'There is nobody to ask.' });
  const d = { k, by: f, gen: first.gen, to: first.to, gold: 0, item: null };
  return new Promise((res) => {
    const m = app.modal(`<h2><span class="zh">${spy ? '諜' : '盟'}</span>${spy ? 'Win over an officer' : 'Offer an alliance'}</h2>
      <div class="ev-plan">
        <button class="ev-who" data-p="gen"></button>
        <div class="ev-gift"><small>Gift</small><div class="ev-gifts" role="group" aria-label="Gift"></div></div>
        <button class="ev-who" data-p="to"></button>
      </div>
      <div class="ev-odds" aria-live="polite"></div>
      <div class="row"><button class="btn ghost" data-b="no">Cancel</button><button class="btn primary" data-b="go"><span class="zh">遣</span>Send</button></div>`, 'envoy');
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
      const chips = (why) => `<div class="ev-why">${why.slice(0, 4).map((w) => `<span class="${w.v > 0 ? 'up' : 'dn'}">${w.v > 0 ? '▲' : '▼'} <b>${esc(w.text)}</b></span>`).join('')}</div>`;
      const bar = (parts) => `<div class="ev-bar">${parts.map(([c, n]) => `<i class="${c}" style="flex-grow:${n}"></i>`).join('')}</div><div class="ev-key">${parts.map(([c, n, t]) => `<span class="${c}"><b>${n}%</b> ${t}</span>`).join('')}</div>`;
      let html;
      if (spy) {
        const o = spyOdds(game, d), [a, b, c] = shares(o.join, o.refuse, o.caught), n = esc(G.name);
        html = bar([['yes', a, 'comes over'], ['no', b, 'refuses'], ['jail', c, 'envoy caught']]) + chips(o.why)
          + `<p class="ev-note">${o.slips ? `If caught, ${n} fights free and comes home badly hurt.` : `If caught, ${n} is jailed${o.guard ? `. ${esc(GEN[o.guard].name)} keeps watch, INT ${GEN[o.guard].int}` : ''}.`}</p>`;
      } else {
        const o = allyOdds(game, d), back = gift(d) ? 'If it is declined, the gift comes home.' : 'A gift helps, and comes home if it is declined.';
        if (o) { const [a, b] = shares(o.yes, 1 - o.yes); html = bar([['yes', a, 'accepts'], ['no', b, 'refuses']]) + chips(o.why) + `<p class="ev-note">${asked(d.to)?.gain ? `${esc(asked(d.to).gain)} ` : ''}${back}</p>`; } else html = `<p class="ev-note big">${esc(lordName(d.to))} is a player, and answers in the next council. ${back}</p>`;
      }
      $('.ev-odds').innerHTML = html;
    };
    draw();
    if (spy) app.tutorial.signal('spyPlan');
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
          const id = await app.pickGen('Who goes?', envoysOf(game, f).sort((x, y) => GEN[y].int - GEN[x].int), null, (x) => tag({ ...d, gen: x }));
          if (id) d.gen = id;
        }
        if (p === 'to') {
          const id = spy ? await app.pickGen('Who is worth winning over?', spyTargets(game, f).map((x) => [x, spyOdds(game, { ...d, to: x }).join]).sort((x, y) => y[1] - x[1]).map((x) => x[0]), null, (x) => tag({ ...d, to: x }))
            : await app.pickGen('Whom do you ask?', askable().yes.map(lordId).filter((x) => game.st(x)));
          if (id) d.to = spy ? id : askable().yes.find((x) => lordId(x) === id) || d.to;
        }
      } finally { busy = false; }
      draw();
      (p ? $(`[data-p=${p}]`) : $(`[data-g="${g}"]`))?.focus({ preventScroll: true });
    });
  });
}
const plural = (n) => `${n} ${n === 1 ? 'town' : 'towns'}`;
// the chance on an officer's card, when choosing who goes or to whom
function tag(d) {
  const spy = d.k === 'spy', o = spy ? spyOdds(game, d) : allyOdds(game, d);
  if (!o) return `<span class="vtag">INT ${GEN[d.gen].int}</span>`;
  const p = Math.round((spy ? o.join : o.yes) * 100);
  return `<span class="vtag ${p >= 40 ? 'good' : p < 15 ? 'bad' : 'even'}">${p}%</span>`;
}
/** Ask before an alliance is broken; resolves to the receipt or null. */
export async function askBreak(app) {
  const f = game.s.player, o = allyOf(game, f);
  if (!o) return null;
  const ok = await app.ask(`Break the alliance with ${esc(lordName(o))}?`, `<p>It ends as this week begins. <b>${esc(lordName(o))}</b> may march on you from the next council. Your armies may march on theirs a week after that.</p>
    <p class="ev-cost">Virtue −10. Righteous and kind officers lose 5 loyalty. Every lord will trust you less.</p>`, [{ label: 'Keep it', v: false, cls: 'ghost' }, { label: 'Break it', v: true, cls: 'primary' }]);
  return ok ? breakOff(game, o) : null;
}

// ---------------------------------------------------------------------------------------------------------------
// the scenes
const pair = (a, b, how, zh) => `<div class="cv-envoy ${how}">${a}<span class="ev-way"><b class="zh">${zh}</b></span>${b}</div>`;
const SFX = {
  go: [['paper', 200], ['whoosh', 650, { vol: 0.5 }]], join: [['whoosh', 450, { vol: 0.6 }], ['levelup', 1050, { vol: 0.6 }], ['cheer', 1250, { vol: 0.45 }]], no: [['cancel', 850]],
  jail: [['duelGuard', 650, { vol: 0.7 }], ['gong', 1000, { vol: 0.4 }]], pact: [['drum', 450, { vol: 0.6 }], ['horn', 800, { vol: 0.5 }], ['cheer', 1150, { vol: 0.5 }]], broken: [['duelGuard', 550], ['gong', 850, { vol: 0.5 }]],
};
/** The envoy sets out. */
export function sendScene(app, d) {
  const spy = d.k === 'spy', T = spy ? d.to : lordId(d.to), E = GEN[d.gen];
  return app.ceremony({
    kind: 'envoy', zh: spy ? '諜' : '使', title: spy ? `${esc(E.name)} leaves by night` : `${esc(E.name)} sets out`,
    sub: spy ? `To speak with ${esc(GEN[T].name)} in ${esc(CITY[game.s.gens[T].city].name)}.` : `With an offer for ${esc(lordName(d.to))}.`,
    visual: pair(por(d.gen, d.by, 'big'), por(T, spy ? game.s.gens[T].faction : d.to, 'big'), 'go', spy ? '燈' : '使'),
    note: 'The answer comes with the new week.', sfx: SFX.go, delay: 0.7,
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
  if (r.k === 'pact') return by || to ? { scene: true } : { line: `${A} and ${B} are now allies.` };
  if (r.k === 'broken') return to ? { scene: true } : { line: by ? `The alliance with ${B} is over. Your armies may march on them from week ${r.week}.` : `${A} has broken the alliance with ${B}.` };
  return null;
}
/** What everyone on the map hears of it, for the feed. */
export function rumour(r) {
  if (r.k === 'spy' && r.end === 'join') return `${GEN[r.to].name} has left ${lordName(r.from)} for ${lordName(r.by)}.`;
  if (r.k === 'pact') return `${lordName(r.by)} and ${lordName(r.to)} are now allies.`;
  if (r.k === 'broken') return `${lordName(r.by)} has broken the alliance with ${lordName(r.to)}.`;
  return '';
}
/** The scene of `r` for side `f`, whose court is open. */
export async function envoyScene(app, r, f = game.s.player) {
  const E = GEN[r.gen], en = E && esc(E.name), away = gift(r), town = (c) => esc(CITY[c]?.name || 'the town');
  if (r.k === 'spy') {
    const T = GEN[r.to], tn = esc(T.name), mine = r.by === f, H = esc(lordName(r.from));
    const vis = (how, zh, a = por(r.gen, r.by, 'big'), b = por(r.to, r.end === 'join' ? r.by : r.from, 'big')) => pair(a, b, how, zh);
    const ask = say(r.gen, 'spyAsk', r.by, { who: T.name, city: CITY[r.city]?.name });
    if (r.end === 'join') {
      if (mine) return app.ceremony({ kind: 'envoy', zh: '來', title: `${tn} joins you`, sub: `Won over in ${town(r.city)}.`, visual: vis('join', '來'),
        note: `${tn} reaches ${town(game.st(r.to).city)} with ${r.men} troops.`, quote: [ask, say(r.to, 'spyJoin', r.by)].filter(Boolean), sfx: SFX.join });
      return app.ceremony({ kind: 'envoy bad', zh: '叛', title: `${tn} leaves for ${esc(lordName(r.by))}`, sub: `Gone from ${town(r.city)} in the night.`, visual: vis('join', '叛'),
        note: 'Medals and banquets keep the others loyal.', quote: [ask, say(r.to, 'spyJoin', r.by)].filter(Boolean), sfx: SFX.jail });
    }
    if (r.end === 'caught') {
      const g = r.guard || r.to, words = [say(r.gen, 'spyCaught', r.by), say(g, 'spyTrap', r.from)].filter(Boolean);
      if (mine) return app.ceremony({ kind: 'envoy bad', zh: r.slips ? '逃' : '囚', title: r.slips ? `${en} gets away, badly hurt` : `${en} is caught`, sub: `Seized in ${town(r.city)} by ${esc(GEN[g].name)}.`,
        visual: vis(r.slips ? 'no' : 'jail', r.slips ? '逃' : '囚', por(r.gen, r.by, 'big'), por(g, r.from, 'big')),
        note: `${r.slips ? 'Few of the escort came home.' : C.scenario ? `${en} is in prison until ${H} falls or a guard looks away.` : `${en} is in ${H}'s prison. An alliance would bring your officer home.`}${away ? ` The gift is lost: ${esc(away)}.` : ''}`,
        quote: words, sfx: SFX.jail });
      return app.ceremony({ kind: 'envoy', zh: '捕', title: `A spy is caught in ${town(r.city)}`, sub: `${en}, sent by ${esc(lordName(r.by))} to win over ${tn}.`, visual: vis('jail', '捕', por(r.gen, r.by, 'big'), por(g, f, 'big')),
        note: `${en} is your captive: see Court.${away ? ` The gift is yours: ${esc(away)}.` : ''}`, quote: words, sfx: SFX.jail });
    }
    if (r.end === 'refuse') return app.ceremony({ kind: 'envoy', zh: '拒', title: `${tn} stays with ${H}`, sub: `${en} is home safely.`, visual: vis('no', '拒'),
      note: `${r.gold ? `${r.gold} gold is spent.` : 'Nothing is lost.'}${r.item ? ` ${esc(ITEM[r.item].name)} is home.` : ''} ${tn} will hear nobody of yours for ${WARY} weeks.`,
      quote: [ask, say(r.to, 'spyNo', r.from)].filter(Boolean), sfx: SFX.no });
    return app.ceremony({ kind: 'envoy', zh: '空', title: `${tn} was not there`, sub: `${en} is home${away ? ' with the gift' : ''}.`, note: 'The order is yours again.', visual: vis('no', '空'), sfx: SFX.no });
  }
  const other = r.by === f ? r.to : r.by, me = lordId(f), L = lordId(other), ln = esc(lordName(other));
  const both = (how, zh) => pair(por(me, f, 'big'), por(L, other, 'big'), how, zh);
  if (r.k === 'offer') {
    if (!waiting().some((o) => o.by === r.by)) return undefined;
    Audio.sfx('horn', { vol: 0.5 });
    const words = say(r.gen, 'allyAsk', r.by, { who: lordName(f) });
    const yes = await app.ask('<span class="zh">盟</span>An offer of alliance', `<div class="ev-offer">${por(r.gen, r.by)}<div>${words ? `<p class="ev-say">“${esc(words.text)}”<small>${en}</small></p>` : ''}
        <p><b>${ln}</b> offers an alliance. No war between you, prisoners go home, and either army may cross the other's land.${away ? ` With it comes a gift: <b>${esc(away)}</b>.` : ''}${r.foe ? ` ${ln} fears <b>${esc(lordName(r.foe))}</b>.` : ''}</p>
        <p class="ev-cost">You can change your answer on the Envoys page until your turn ends.</p></div></div>`, [{ label: 'Decline', v: false, cls: 'ghost' }, { label: 'Accept', v: true, cls: 'primary' }]);
    answer(game, r.by, yes);
    return undefined;
  }
  if (r.k === 'answer') return app.ceremony({ kind: 'envoy', zh: '拒', title: r.late ? `${ln} has another ally` : `${ln} declines`, sub: `${en} is home${away ? ' with the gift' : ''}.`, visual: both('no', '拒'),
    note: r.late ? 'The order is yours again.' : `Ask again in ${COLD} weeks.`, quote: r.late ? null : [say(r.gen, 'allyAsk', r.by, { who: lordName(other) }), say(L, 'allyNo', other, { who: lordName(f) })].filter(Boolean), sfx: SFX.no });
  if (r.k === 'pact') return app.ceremony({ kind: 'envoy', zh: '盟', title: `You and ${ln} are allies`, sub: r.by === f && away ? `${esc(away)} given.` : 'Sworn before both houses.', visual: both('pact', '盟'),
    note: `${C.scenario ? 'Neither may march on the other.' : 'Neither may march on the other. Roads are open to both.'}${r.home?.length ? ` Home from prison: ${list(r.home)}.` : ''}`,
    quote: [r.by === f ? E && say(r.gen, 'allyAsk', r.by, { who: lordName(other) }) : null, say(L, 'allyYes', other, { who: lordName(f) })].filter(Boolean), sfx: SFX.pact });
  if (r.k === 'broken') return app.ceremony({ kind: 'envoy bad', zh: '絕', title: `${ln} breaks the alliance`, sub: 'Armies on each other\'s land have gone home.', visual: both('broken', '絕'),
    note: `You may march on them now. They cannot march on you before week ${r.week}.`, quote: [say(L, 'allyEnd', other, { who: lordName(f) }), say(me, 'allyHurt', f, { who: lordName(other) })].filter(Boolean), sfx: SFX.broken });
  return undefined;
}
