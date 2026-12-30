// 仁威 The player's name on the screen (the rules are js/repute.js). Four places tell the player what it does and when:
//   before  a tag on every order it touches (js/council.js), on the battle plan, and on the captive's card;
//   then    the same tag falls like a seal into the scene as the order is carried out, the battle ends, a week turns;
//   always  the plate on the map, 仁 45 威 12, which jumps when the name changes and opens the panel;
//   seldom  a scene of its own when a new rank is reached.
// 獨夫 The Enemy of All (js/repute.js; `king` in the code) goes under a black sun: on the plate, on the score of the lords at
// the table, and on every card that shows him, so that he and everybody else know it (`blackSun`).
import { game, CITY } from './game.js';
import { banded } from './envoys.js';
import { SIDES, STEPS, LEVELS, TOP, rankAt, nextAt, effects, restAt, levelOf, isKing, nameTag, nameTags, did } from './repute.js';
import { C } from './content.js';
import { repTitle } from './court.js';
import { Audio } from './audio.js';
import { esc } from './util.js';

const scenesOn = () => { try { return localStorage.getItem('rtk.ceremonies') !== '0'; } catch { return true; } };
/** 黑日 The black sun of a lord who stands against the world: a small sign, or `huge` for the scene (tools/blacksun.py). */
export const blackSun = (cls = '') => `<img class="dkc ${cls}" src="${sunArt(cls === 'huge' ? '' : '-s')}" alt="Enemy of All" draggable="false">`;
const sunArt = (s) => new URL(`../assets/art/blacksun${s}.webp`, import.meta.url).href;
/** The same, for the lord of side `f`, or nothing if the world is not against him. */
export const blackSunOf = (f, cls = '') => (f && game.s && game.repute(f).king ? blackSun(cls) : '');
/** The painting is on the device before its scene opens (or the scene opens without it, on a line that is too slow). */
let sun = null;
export const sunReady = () => (sun ||= new Promise((res) => { const i = new Image(); i.onload = res; i.onerror = () => { sun = null; res(); }; setTimeout(res, 1500); i.src = sunArt(''); }));
const pips = (side, v, lit = -1) => `<span class="nm-pips ${side}" style="--v:${Math.min(100, v)}%">${(side === 'dread' ? [...STEPS, TOP] : STEPS).map((x, i) => `<i class="${v >= x ? 'on' : ''}${i + 1 === lit ? ' new' : ''}" style="left:${x}%"></i>`).join('')}</span>`;

/** The plate on the map's top bar. */
export const namePlate = () => ['virtue', 'dread'].map((k) => `<span class="nm-p ${k}"><b class="zh">${SIDES[k].zh}</b><em></em></span>`).join('');
/** Its numbers, and a jump with the change above it when the name has moved since they were last written. */
export function drawPlate(box) {
  const rep = game.s?.rep;
  if (!box || !rep) return;
  const king = isKing(rep), lv = levelOf(rep).name;
  box.setAttribute('aria-label', king ? `Virtue ${rep.virtue} · Dread ${rep.dread}, ${lv}` : `Virtue ${rep.virtue}, ${levelOf(rep, 'virtue').name} · Dread ${rep.dread}, ${lv}`);
  box.classList.toggle('king', king);
  for (const k of ['virtue', 'dread']) {
    const p = box.querySelector('.' + k), was = p.dataset.v, now = String(rep[k] || 0), seat = String(game.s.seat ?? '');
    if (was === now && p.dataset.seat === seat) continue;
    p.dataset.v = now;
    p.querySelector('em').textContent = now;
    p.classList.toggle('none', !rankAt(rep[k]));
    if (k === 'dread') p.querySelector('b').innerHTML = king ? blackSun() : SIDES.dread.zh;
    if (was !== undefined && p.dataset.seat === seat && Math.abs(now - was) > 1) {
      const by = now - was, f = document.createElement('u');
      f.textContent = `${by > 0 ? '+' : '−'}${Math.abs(by)}`;
      f.className = by > 0 ? 'up' : 'dn';
      p.append(f);
      p.classList.remove('jump'); void p.offsetWidth; p.classList.add('jump');
      setTimeout(() => f.remove(), 2400);
    }
    p.dataset.seat = seat;
  }
}

/** Both scores side by side, for the screens before and after a chapter. */
export const namePair = (rep) => `<div class="nm-pair">${['virtue', 'dread'].map((k) => `<span class="${k}"><b class="zh">${SIDES[k].zh}</b>${SIDES[k].name} ${pips(k, rep[k])}<em>${rep[k]}</em></span>`).join('')}</div>`;

/** The bars of the Court page: a button that opens the panel. */
export function nameBar() {
  const r = game.s.rep, t = repTitle(r);
  return `<button class="repbar" data-name>${['virtue', 'dread'].map((k) => `<span class="rp"><b class="zh">${SIDES[k].zh}</b>${SIDES[k].name} ${pips(k, r[k])}<em>${r[k]}</em></span>`).join('')}
    <span class="rt"><span class="zh">${t.zh}</span> ${esc(t.en)}<small>${esc(t.note)}</small></span><span class="nm-go">What it does ›</span></button>`;
}

const HOW = {
  virtue: 'Grows when you free captives, feed the people, and choose mercy. Breaking an alliance costs 10.',
  dread: 'Grows when you execute captives or a messenger, and when you enforce the law. It fades by 1 each week.',
};
// (a chapter has no alliances and no messengers: js/envoys.js)
const STORY = {
  virtue: 'Grows when you free captives, feed the people, and choose mercy.',
  dread: 'Grows when you execute captives and enforce the law. It fades by 1 each week.',
};
const worth = (side, n) => effects(side, n).filter((e) => !(C.scenario && e.zh === '盟'));
/** What the name does now, and what the next rank of each brings. */
export function namePanel(app) {
  const r = game.s.rep, t = repTitle(r), king = isKing(r);
  const col = (k) => {
    const v = r[k] || 0, n = rankAt(v, k), next = nextAt(v), dread = k === 'dread', L = LEVELS[k];
    return `<section class="nm-col ${k}"><h3><b class="zh">${SIDES[k].zh}</b>${SIDES[k].name}<em>${v}</em></h3>${pips(k, v)}
      <p class="nm-rank"><span>${king && !dread ? '' : `<b class="zh">${L[n].zh}</b> ${L[n].name}`}</span>${next && !king ? `<span>${next - v} more to be ${L[n + 1].name}</span>` : dread && r.slain && !king ? `<span>${TOP - v} more to be ${L[5].name}</span>` : ''}</p>
      <ul class="${n ? '' : 'off'}">${(king && !dread ? [] : worth(k, n)).map((e) => `<li class="${e.bad ? 'bad' : ''}"><b class="zh">${e.zh}</b><span>${e.name}</span><em>${esc(e.text)}</em></li>`).join('')}</ul>
      <p class="nm-how">${king ? (dread ? 'It will never change again.' : 'The Enemy of All has none, and can never have any.') : (C.scenario ? STORY : HOW)[k]}</p></section>`;
  };
  // the levels of each by name, the one reached lit
  const steps = (k) => { const at = rankAt(r[k], k); return `<ol>${LEVELS[k].slice(1).map((l, i) => `<li class="${i + 1 < at ? 'past' : i + 1 === at ? 'on' : ''}${i === 4 ? ' top' : ''}">${i === 4 ? blackSun() : ''}<b class="zh">${l.zh}</b><span>${l.name}</span><em>${i === 4 ? TOP : STEPS[i]}</em></li>`).join('')}</ol>`; };
  // 仁 (gone for good under the Enemy of All)
  const loved = king ? '' : `<section class="nm-lad virtue"><h3><b class="zh">仁</b>Levels of Virtue</h3>${steps('virtue')}</section>`;
  // 威 what being feared brings on, and how the last level opens
  const all = banded(game, game.s.player), ladder = `<section class="nm-lad dread"><h3><b class="zh">威</b>Levels of Dread</h3>${steps('dread')}
    <p><b>The more you are feared, the more other lords march on you.</b> ${king ? (all ? 'You stand against the world, and there is no way back. The lords have buried their old quarrels to bring you down, and nobody will be your ally.' : 'You stand against the world, and there is no way back. Nobody will be your ally, and whoever brings you down has right on their side.')
    : C.scenario ? 'The last level can only be reached in Warlords.'
      : r.slain ? (all ? 'You have put a messenger to death, so the last level is open to you. Nobody comes back from it: Virtue falls to 0 for good, no lord will be your ally, and all of them join forces to bring you down.'
        : 'You have put a messenger to death, so the last level is open to you. Nobody comes back from it: Virtue falls to 0 for good, no lord will be your ally, and whoever brings you down has right on their side.')
        : all ? 'The last level opens only if you put to death a messenger who offers you an alliance. Nobody comes back from it: Virtue falls to 0 for good, no lord will be your ally, and all of them join forces to bring you down.'
          : 'The last level opens only if you put to death a messenger who offers you an alliance. Nobody comes back from it: Virtue falls to 0 for good, no lord will be your ally, and whoever brings you down has right on their side.'}</p></section>`;
  const m = app.modal(`<h2><span class="zh">名</span>Your name${king ? blackSun('big') : ''}</h2>
    <p class="nm-title"><b><span class="zh">${t.zh}</span> ${esc(t.en)}</b> ${esc(t.note)} <span>Your officers' loyalty settles at <b>${Math.round(restAt(r))}</b>.</span> ${king ? '' : '<span>Each level adds as much again.</span>'}</p>
    <div class="nm-cols scroll">${loved}${ladder}${col('virtue')}${col('dread')}</div>
    <div class="row"><button class="btn primary">Close</button></div>`, 'namep', { dismiss: true });
  m.querySelector('.row .btn').addEventListener('click', () => { Audio.sfx('click'); m.close(); });
  app.tutorial?.signal('name');
  return m;
}

/** A new rank: the seal, the name of the level, and what grows. */
export function rankScene(app, x) {
  if (x.side === 'dread' && x.to > STEPS.length) return kingScene(app);
  const S = SIDES[x.side], now = worth(x.side, x.to), L = LEVELS[x.side][x.to], last = x.to === STEPS.length;
  return app.ceremony({
    kind: `name ${x.side}`, zh: S.zh, title: x.side === 'virtue' ? `Your Virtue grows: ${L.name}` : `Your Dread grows: ${L.name}`,
    sub: (x.side === 'virtue' ? LOVED : FEARED)[x.to],
    visual: `<div class="cv-name ${x.side}"><i class="cn-ring"></i><b class="zh">${S.zh}</b>${pips(x.side, game.s.rep[x.side], x.to)}</div>
      <ul class="cn-list">${now.map((e, i) => `<li class="${e.bad ? 'bad' : ''}" style="--i:${i}"><b class="zh">${e.zh}</b><span>${e.name}</span><em>${esc(e.text)}</em></li>`).join('')}</ul>`,
    note: `<span class="zh">${L.zh}</span> ${L.name}<small class="cn-more">${x.side === 'virtue' ? (last ? 'All under heaven gives you its heart.' : 'Good people will come to you more readily.')
      : last && !C.scenario ? 'One level is left, and only a messenger\'s death opens it. Other lords already march on you more readily.' : 'Other lords will march on you more readily.'}</small>`,
    sfx: x.side === 'virtue' ? [['heaven', 500, { vol: 0.6 }], ['cheer', 1100, { vol: 0.5 }]] : [['drum', 300, { vol: 0.6 }], ['gong', 700, { vol: 0.6 }], ['thunder', 900, { vol: 0.5 }]],
    delay: 0.9,
  });
}
// what is said of a lord at each level of Virtue, and of Dread
const LOVED = ['', 'A word from you is enough. Nobody asks for it in writing.', 'People walk for days to bring you their quarrels, and go home content.', 'Even people you have never met speak of your kindness.', 'Old and young line the road when your banner goes by, and nobody told them to.'];
const FEARED = ['', 'People lower their voices when your banner goes by.', 'In the towns around, a crying child falls silent at your name.', 'Nobody asks you for mercy any more. They have heard the answer.', 'Whole streets close their shutters when you ride past.'];
/** 獨夫 The last level of Dread: there is no way back from it. */
export async function kingScene(app) {
  const now = effects('dread', 5);
  await sunReady();
  return app.ceremony({
    kind: 'name king', zh: '獨', title: 'You stand against the world', sub: 'The drums stop. The whole hall looks at the floor, and nobody dares to speak first.',
    visual: `<div class="cv-king">${blackSun('huge')}<b class="zh">獨夫</b></div>
      <ul class="cn-list">${now.map((e, i) => `<li class="${e.bad ? 'bad' : ''}" style="--i:${i}"><b class="zh">${e.zh}</b><span>${e.name}</span><em>${esc(e.text)}</em></li>`).join('')}</ul>`,
    note: `All under heaven will strike you down<small class="cn-more">${banded(game, game.s.player) ? 'There is no way back. Your Virtue is 0 for good, and nobody will swear an alliance with you. The lords bury their old quarrels and turn every banner on you.' : 'There is no way back. Your Virtue is 0 for good, and nobody will swear an alliance with you. Whoever brings you down has right on their side.'}</small>`,
    sfx: [['drum', 150, { vol: 0.7 }], ['drum', 620, { vol: 0.8 }], ['thunder', 900, { vol: 0.8 }], ['gong', 1250, { vol: 0.7 }], ['sting', 1500, { vol: 0.5 }]],
    delay: 1.1,
  });
}

/** The ranks reached since the last time anyone looked, each with its scene (or a note, for a player who wants no ceremonies: but nobody misses the last level). */
export async function rankNews(app) {
  while (app.nameDue?.length) {
    const x = app.nameDue.shift();
    if (rankAt(game.s?.rep?.[x.side], x.side) < x.to) continue;
    if (scenesOn() || (x.side === 'dread' && x.to > STEPS.length)) await rankScene(app, x);
    else app.toast(rose(x), 3600);
  }
}
const mark = (x) => LEVELS[x.side][x.to].name;
const rose = (x) => `${nameTag(did(x.side, mark(x)))} ${x.side === 'virtue' ? 'Your Virtue has grown.' : 'Your Dread has grown.'}`;

/** The scene of the two orders that shape the name: 賑 and 法. */
export function nameOrderScene(app, r) {
  const relief = r.kind === 'relief', id = game.gensOf(game.s.player).find((x) => !game.isRuler(x)) || null;
  const flags = '<i></i>'.repeat(5);
  return app.ceremony({
    kind: `order ${relief ? 'virtue' : 'dread'}`, zh: relief ? '賑' : '法', title: relief ? 'The granaries are opened' : 'The law is read at the gate',
    sub: relief ? 'Bowls are filled until the sacks are flat.' : 'One law for the high and the low, and everybody comes to hear it.',
    visual: relief ? `<div class="cv-relief">${'<i class="sack"></i>'.repeat(5)}<b class="zh">仁</b><span class="grain"></span></div>` : `<div class="cv-law"><i class="post"></i><i class="post r"></i><span class="board"><b class="zh">法</b></span><span class="lw-flags">${flags}</span></div>`,
    stats: ['virtue', 'dread'].map((k) => ({ label: SIDES[k].name, from: r.from[k], to: r.to[k], max: 100 })),
    name: r.name,
    sfx: relief ? [['step', 420], ['coin', 700, { vol: 0.4 }], ['cheer', 1100, { vol: 0.55 }]] : [['hammer', 480], ['hammer', 700], ['drum', 1050, { vol: 0.6 }]],
    delay: 1,
  });
}

/** Everything the campaign hears of the name between orders (Warlords keeps its own news: js/lords.js). */
export function wireName(app) {
  game.on('name', (x) => {
    drawPlate(app.hud?.querySelector('.mh-name'));
    if (x.to < x.from) { if (!game.s.lords) app.toast(`${nameTag(did(x.side, mark(x), true))} ${fadeLine(x)}`, 4200); return; }
    if (x.to === x.from) return;
    if (!x.first) { app.toast(rose(x), 3600); return; }
    (app.nameDue ||= []).push({ side: x.side, to: x.to });
    app.queue(() => rankNews(app));
  });
  game.on('gate', (x) => {
    if (game.s.lords || x.by !== game.s.player) return;
    Audio.sfx('gong');
    app.toast(`${nameTag(did('dread', 'The gate opens'))} <span>Nobody in ${esc(CITY[x.city].name)} will fight you.</span>`, 4600);
  });
}
export const fadeLine = (x) => (x.side === 'dread' ? 'They are beginning to forget to fear you.' : 'Your good name has suffered.');
/** The week's income by the name, as tags: [] when it brings nothing. */
export const weekTags = (n) => [n?.food > 0 && did('virtue', `+${n.food} food`), n?.gold > 0 && did('dread', `+${n.gold} gold`)].filter(Boolean);
export { nameTag, nameTags, did };
