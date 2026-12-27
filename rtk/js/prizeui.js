// 勝 A house has fallen to a player (js/prize.js): the news of it for everybody at the table, and the scene in which the
// winner hears the fallen lord and chooses a prize. Shown at once in a chapter, and as the next council opens in Warlords.
import { C } from './content.js';
import { game, GEN, CITY, ITEM, fac } from './game.js';
import { esc, listed } from './util.js';
import { Audio } from './audio.js';
import { gearMark, gearBonusText } from './gear.js';
import { did, nameTags } from './reputeui.js';
import { voicesSoon } from './voices.js';
import { lordOf } from './envoys.js';
import { natureOf } from './persona.js';
import { nameOf, lordName, say, stage, tell } from './envoytalk.js';
import { por, pair, SFX } from './envoyui.js';
import { prizesOf, offer, claim, MERCY } from './prize.js';
import * as Career from './career.js';
import { the } from './itemname.js';

const chip = (i, small) => `<span class="af-c gear"><b class="gdot zh">${gearMark(ITEM[i])}</b><i>${esc(ITEM[i].name)} <b class="up">${gearBonusText(ITEM[i])}</b>${small ? `<small>${small}</small>` : ''}</i></span>`;

// (the winner, with what was won)
const gain = (w, f, zh) => { const n = [...zh].length; return `<div class="cv-bestow">${por(w, f, 'big')}<div class="cv-gift n${n}"><span class="zh">${esc(zh)}</span></div><div class="cv-badge n${n}"><span class="zh">${esc(zh)}</span></div><div class="cv-glints"><i></i><i></i><i></i></div></div>`; };

/** Everybody at the table hears it (Warlords; `secs`: online it closes by itself). */
export function houseCard(app, f, by, c, secs = 0) {
  const s = game.s, L = lordOf(f), W = lordOf(by);
  if (!s || s.over || !L || !W) return null;
  return app.ceremony({ kind: 'envoy', zh: '滅', title: `The house of ${esc(lordName(f))} has fallen`, sub: `${esc(lordName(by))} took ${esc(CITY[c].name)}, its last town.`,
    visual: pair(por(W, by, 'big'), por(L, f, 'big'), 'won', '勝'), note: `${esc(lordName(by))} chooses a prize when the next council opens.`, sfx: [['gong', 150], ['cheer', 900, { vol: 0.5 }]], auto: secs * 1000 });
}

/** What is said in the hall: the storyteller, the fallen lord if he was taken, and the lord who won. */
export function houseTalk(P, by = game.s.player) {
  const L = lordOf(P.f), W = lordOf(by), a = lordName(P.f), w = lordName(by), town = CITY[P.c].name, st = game.s.gens[L], held = P.held && st?.status === 'captive';
  const r = game.ledgerOf(by)?.rep || {}, is = [held && 'held', game.date().season.toLowerCase(), r.virtue >= 40 && r.virtue > r.dread && 'virtue', r.dread >= 40 && r.dread > r.virtue && 'dread'].filter(Boolean);
  const x = (id, vs, f, o) => ({ year: game.s.year, lord: id, ruler: true, vs, vslord: vs, is: new Set(is), with: (y) => y !== id && game.s.gens[y]?.faction === f && game.s.gens[y].status === 'active', there: (y) => y !== vs && game.s.gens[y]?.faction === o, holes: { who: nameOf(vs), city: town } });
  const fate = !L ? `${w}'s army has taken ${town}, the last town of ${a}. That house is no more.`
    : held ? `${w}'s army has taken ${town}, the last town of ${a}. The house of ${a} is no more, and ${a} is led in as a prisoner.`
      : st?.status === 'dead' ? `${w}'s army has taken ${town}, the last town of the house of ${a}. That house is no more.`
        : `${w}'s army has taken ${town}, the last town of ${a}. The house of ${a} is no more. ${a} got away, and nobody knows where to.`;
  return stage([tell(fate, W, L && GEN[L] ? L : null), held && say(L, 'houseLost', x(L, W, P.f, by)), W && L && say(W, 'houseWon', x(W, L, by, P.f))], [W]);
}

/** The player's prize for the fall of house `house`: the scene, the choice, and what it brought. Resolves to the receipt, or null. */
export async function prizeScene(app, house, { talk = true } = {}) {
  const P = prizesOf(game).find((x) => x.f === house), p = game.s.player;
  if (!P) return null; // (chosen already)
  await voicesSoon();
  const L = lordOf(house), W = lordOf(p), a = esc(lordName(house)), was = { ...(L ? { [L]: house } : {}), [W]: p };
  if (talk) { Audio.sfx('gong'); await app.dialogue(houseTalk(P), P.c, { was }); }
  const O = offer(game, P), G = O.gen && GEN[O.gen];
  // (each prize is its own button: what it brings is read and pressed in one place)
  const line = (v, zh, name, what) => `<button class="pz" data-v="${v}"><b class="gdot zh">${zh}</b><span><b>${name}</b>${what}</span></button>`;
  const how = await new Promise((res) => {
    const m = app.modal(`<h2><span class="zh">勝</span>The house of ${a} has fallen</h2><p>${esc(CITY[P.c].name)} was its last town. ${P.loot.length ? `What lay in its treasury is yours: ${esc(listed(P.loot.map((i) => ITEM[i].name)))}. ` : ''}Choose one prize.</p>
      <div class="prizes">
        ${line('stores', '倉', 'Open the storehouses', `<em>+${O.gold} gold · +${O.food} food</em>`)}
        ${O.item ? line('treasure', '寶', 'Take their treasure', `<em>${chip(O.item)}</em>`) : ''}
        ${line('mercy', '仁', 'Show mercy', `<em>${nameTags([did('virtue', `+${MERCY.virtue}`)])}</em>${G ? `<em><b>${esc(G.name)}</b> serves you: WAR ${G.war} · LEAD ${G.lead} · INT ${G.int} · ${esc(natureOf(G).name)}</em>` : '<em>Everybody in the house goes free.</em>'}`)}
      </div>`, 'prizem');
    m.querySelectorAll('.pz').forEach((b) => b.addEventListener('click', () => { Audio.sfx('confirm'); m.close(); res(b.dataset.v); }));
  });
  if (!how) return null;
  const before = { gold: game.s.gold, food: game.s.food }, r = claim(game, house, how);
  if (!r.ok) return r;
  Career.bump('houses');
  const top = { kind: 'envoy', sub: `The house of ${a} is no more.`, sfx: SFX.join };
  if (how === 'stores') await app.ceremony({ ...top, zh: '倉', title: 'The storehouses are open', visual: gain(W, p, '倉'), stats: [{ label: 'Gold', from: before.gold, to: game.s.gold, max: Math.max(300, game.s.gold) }, { label: 'Food', from: before.food, to: game.s.food, max: Math.max(500, game.s.food) }] });
  else if (how === 'treasure') {
    const it = ITEM[r.item], zh = it.zh || '寶';
    await app.ceremony({ ...top, kind: 'treasure', zh: '寶', title: `You win ${esc(the(it.name))}`, sub: esc(it.desc || ''),
      visual: gain(W, p, zh),
      note: `<b class="cer-buff">${gearBonusText(it)}</b> · It is in your treasury, to give to an officer.` });
  }
  else await app.ceremony({ ...top, zh: '仁', title: r.gen ? `${esc(GEN[r.gen].name)} serves you` : 'The house is spared', visual: r.gen ? pair(por(W, p, 'big'), por(r.gen, p, 'big'), 'join', '納') : pair(por(W, p, 'big'), por(L || W, house, 'big'), 'join', '仁'),
    name: r.name, note: r.gen ? `${esc(GEN[r.gen].name)} is in ${esc(CITY[game.st(r.gen).city].name)}, with ${Math.round(game.st(r.gen).troops)} troops.` : 'The people of the realm speak of it.', ...(r.gen ? { stats: [{ label: 'Loyalty', from: 0, to: game.st(r.gen).loyalty }] } : {}) });
  app.feed(r.msg, p);
  return r;
}
