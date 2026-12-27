// 投 An officer who has left another lord asks to serve: the scene in the player's hall, and the answer (js/defect.js has
// the rules, js/guesttalk.js the words). Shown as the council opens, and from the Court page while he waits.
import { C } from './content.js';
import { game, GEN, CITY, ITEM, fac } from './game.js';
import { esc } from './util.js';
import { Audio } from './audio.js';
import { portrait } from './portraits.js';
import { gearMark, gearBonusText } from './gear.js';
import { natureOf } from './persona.js';
import { did, nameTags } from './reputeui.js';
import { mark } from './adviser.js';
import { voicesSoon } from './voices.js';
import { lordOf } from './envoys.js';
import { answerGuest, REP } from './defect.js';
import { facts, pleaTalk, verdictTalk, guestCounsel, leaveTalk } from './guesttalk.js';
import { nameOf, lordName } from './envoytalk.js';
import { por, pair, SFX } from './envoyui.js';
import * as Career from './career.js';
import { the } from './itemname.js';

const WHY = {
  unhappy: (a) => `Says that ${a} thought nothing of them.`, grief: (a, d) => `${a} had ${d} put to death.`, fall: (a) => `The house of ${a} has fallen.`,
  grudge: (a) => `There was bad blood with ${a}.`, cruel: (a) => `Says that ${a} is cruel.`,
};
const chip = (i, small = '') => `<span class="af-c gear"><b class="gdot zh">${gearMark(ITEM[i])}</b><i>${esc(ITEM[i].name)} <b class="up">${gearBonusText(ITEM[i])}</b>${small ? `<small>${small}</small>` : ''}</i></span>`;
const hallTown = () => { const p = game.s.player, cap = C.FACTIONS[p]?.capital; return game.s.cities[cap]?.owner === p ? cap : game.citiesOf(p)[0]; };
const tags = (r) => nameTags(['virtue', 'dread'].filter((k) => r[k]).map((k) => did(k, `${r[k] > 0 ? '+' : '−'}${Math.abs(r[k])}`, r[k] < 0)));

/** He stands before the lord seated, who hears him out and answers. Resolves to the receipt (js/defect.js), or null. */
export async function guestScene(app, id, { talk = true } = {}) {
  const st = game.s.gens[id], p = game.s.player;
  if (st?.status !== 'guest' || st.plea?.to !== p) return null; // (gone since, or heard already)
  await voicesSoon();
  const m = facts(id, p), g = GEN[id], a = esc(lordName(m.from)), town = hallTown(), was = { [id]: m.from, [lordOf(p)]: p };
  if (talk) { Audio.sfx('step'); await app.dialogue(pleaTalk(m), town, { was }); }
  const V = guestCounsel(m), N = natureOf(g), goods = (st.items || []).filter((i) => ITEM[i]);
  const kept = goods.length ? `<span>${goods.length === 1 ? 'Treasure kept' : 'Treasures kept'}</span>` : '';
  const how = await app.ask(`<span class="zh">投</span>${esc(g.name)} asks to serve you`, `<div class="ev-offer guest">${por(id, m.from)}<div>
      <p>Lv ${st.lv} · WAR ${g.war} · LEAD ${g.lead} · INT ${g.int}<br><b class="zh">${N.zh}</b> ${esc(N.name)}</p>
      <p class="gs-why">${[`Left ${a}.`, m.left && WHY[m.left] ? esc(WHY[m.left](lordName(m.from), m.dead ? nameOf(m.dead) : '')) : '',
      m.turns === 1 ? 'Has changed sides once before.' : m.turns ? `Has changed sides ${m.turns} times before.` : '', m.friend ? `A friend of ${esc(nameOf(m.friend))}, who serves you.` : ''].filter(Boolean).map((x) => `<span>${x}</span>`).join(' ')}</p>
      <div class="gs-goods">${goods.length ? goods.map((i) => chip(i, i === m.stole ? `Stolen from ${m.of ? esc(nameOf(m.of)) : a}` : '')).join('') : '<small>Brings no treasure.</small>'}</div></div></div>
      ${V ? `<div class="advb g-${V.A.grade}"><i class="adv-por" style="background-image:url(${portrait(GEN[V.A.id], fac(p))})"></i><div class="adv-b"><p class="adv-h"><span>Adviser</span> <b>${esc(GEN[V.A.id].name)}</b> ${mark(V.A.int)}</p>
        ${V.text ? `<p class="adv-say">“${esc(V.text)}”</p>` : ''}<div class="adv-odds"><span class="${V.yes ? 'good' : 'bad'}">${V.yes ? 'Advises you to accept' : 'Advises you to refuse'}</span></div></div></div>` : ''}
      <p class="court-hint"><span><b>Refuse</b> ${tags(REP.refuse)}</span><span><b>Execute</b> ${tags(REP.execute)}${kept}</span><span><b>Accept</b> uses no order</span></p>`,
  [{ label: '<span class="zh">斬</span>Execute', v: 'execute', cls: 'danger' }, { label: '<span class="zh">拒</span>Refuse', v: 'refuse' }, { label: '<span class="zh">納</span>Accept', v: 'take', cls: 'primary' }]);
  if (!how) return null;
  const words = verdictTalk(m, how), r = answerGuest(game, id, how);
  if (!r.ok) return r;
  if (words.length) await app.dialogue(words, town, { was });
  const L = lordOf(p), now = game.st(id);
  if (how === 'take') {
    Career.bump('guests');
    await app.ceremony({ kind: 'envoy', zh: '投', title: `${esc(g.name)} joins you`, sub: `Once an officer of ${a}.`, visual: pair(por(L, p, 'big'), por(id, p, 'big'), 'join', '納'),
      stats: [{ label: 'Loyalty', from: 0, to: now.loyalty }], note: `${esc(g.name)} is in ${esc(CITY[now.city].name)}, with ${Math.round(now.troops)} troops.${r.got.length ? ` Your treasury holds ${esc(the(ITEM[r.got[0]].name))}.` : ''}`, sfx: SFX.join });
  } else if (how === 'execute') {
    await app.ceremony({ kind: 'envoy bad', zh: '斬', title: `${esc(g.name)} is put to death`, sub: `Once an officer of ${a}.`, visual: pair(por(L, p, 'big'), por(id, m.from, 'big'), 'no', '斬'), name: r.name,
      note: r.got.length ? `<span class="gs-goods">${r.got.map((i) => chip(i, 'Now in your treasury')).join('')}</span>` : 'The righteous and the kind among your officers think less of you.', sfx: SFX.jail });
  }
  app.feed(r.msg, p);
  return r;
}

/** An officer of the player's own is gone: the letter, and what those who stay behind say of it. */
export async function leftScene(app, d) {
  await voicesSoon();
  Audio.sfx('sting');
  await app.dialogue(leaveTalk(d), hallTown(), { was: { [d.id]: d.faction, [lordOf(d.faction)]: d.faction, ...(d.of ? { [d.of]: d.faction } : {}) } });
  app.feed(`${GEN[d.id].name} has left your service${d.stole ? `, and taken ${the(ITEM[d.stole].name)}` : ''}.`, d.faction);
}

/** What side `f` hears of an officer who asked for a place elsewhere (`r` from js/defect.js): a line for the lord he left, or ''. */
export function guestLine(r, f) {
  if (r.from !== f) return '';
  const T = GEN[r.id].name, B = lordName(r.to), it = r.stole && ITEM[r.stole]?.name;
  if (r.how === 'take') return it ? `${T} now serves ${B}, and has brought them ${the(it)}.` : `${T} now serves ${B}.`;
  return r.how === 'execute' ? `${T} asked ${B} for a place, and was put to death.` : `${T} asked ${B} for a place, and was sent away.`;
}
/** And what everybody hears of it. */
export function guestRumour(r) {
  const T = GEN[r.id].name, A = lordName(r.from), B = lordName(r.to), it = r.stole && ITEM[r.stole]?.name;
  if (r.how === 'take') return it ? `${T} has left ${A} for ${B}, with the ${it}.` : `${T} has left ${A} for ${B}.`;
  return r.how === 'execute' ? `${T} left ${A} and asked ${B} for a place. ${B} had ${T} put to death.` : '';
}
