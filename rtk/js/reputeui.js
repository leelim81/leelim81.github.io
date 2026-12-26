// 仁威 The player's name on the screen (the rules are js/repute.js). Four places tell the player what it does and when:
//   before  a tag on every order it touches (js/council.js), on the battle plan, and on the captive's card;
//   then    the same tag falls like a seal into the scene as the order is carried out, the battle ends, a week turns;
//   always  the plate on the map, 仁 45 威 12, which jumps when the name changes and opens the panel;
//   seldom  a scene of its own when a new rank is reached.
import { game, CITY, GEN, fac } from './game.js';
import { SIDES, STEPS, rankAt, nextAt, effects, restAt, nameTag, nameTags, did } from './repute.js';
import { repTitle } from './court.js';
import { Audio } from './audio.js';
import { esc } from './util.js';

const scenesOn = () => { try { return localStorage.getItem('rtk.ceremonies') !== '0'; } catch { return true; } };
const pips = (side, v, lit = -1) => `<span class="nm-pips ${side}" style="--v:${Math.min(100, v)}%">${STEPS.map((x, i) => `<i class="${v >= x ? 'on' : ''}${i + 1 === lit ? ' new' : ''}" style="left:${x}%"></i>`).join('')}</span>`;

/** The plate on the map's top bar. */
export const namePlate = () => ['virtue', 'dread'].map((k) => `<span class="nm-p ${k}"><b class="zh">${SIDES[k].zh}</b><em></em></span>`).join('');
/** Its numbers, and a jump with the change above it when the name has moved since they were last written. */
export function drawPlate(box) {
  const rep = game.s?.rep;
  if (!box || !rep) return;
  box.setAttribute('aria-label', `Virtue ${rep.virtue} · Dread ${rep.dread}`);
  for (const k of ['virtue', 'dread']) {
    const p = box.querySelector('.' + k), was = p.dataset.v, now = String(rep[k] || 0), seat = String(game.s.seat ?? '');
    if (was === now && p.dataset.seat === seat) continue;
    p.dataset.v = now;
    p.querySelector('em').textContent = now;
    p.classList.toggle('none', !rankAt(rep[k]));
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
  dread: 'Grows when you execute captives and enforce the law. It fades by 1 each week.',
};
/** What the name does now, and what the next rank of each brings. */
export function namePanel(app) {
  const r = game.s.rep, t = repTitle(r);
  const col = (k) => {
    const v = r[k] || 0, n = rankAt(v), next = nextAt(v);
    return `<section class="nm-col ${k}"><h3><b class="zh">${SIDES[k].zh}</b>${SIDES[k].name}<em>${v}</em></h3>${pips(k, v)}
      <p class="nm-rank"><span>${n ? `Rank ${n} of 4` : 'No rank yet'}</span>${next ? `<span>${next - v} more for rank ${n + 1}</span>` : ''}</p>
      <ul class="${n ? '' : 'off'}">${effects(k, n).map((e) => `<li class="${e.bad ? 'bad' : ''}"><b class="zh">${e.zh}</b><span>${e.name}</span><em>${esc(e.text)}</em></li>`).join('')}</ul>
      <p class="nm-how">${HOW[k]}</p></section>`;
  };
  const m = app.modal(`<h2><span class="zh">名</span>Your name</h2>
    <p class="nm-title"><b><span class="zh">${t.zh}</span> ${esc(t.en)}</b> ${esc(t.note)} <span>Your officers' loyalty settles at <b>${Math.round(restAt(r))}</b>.</span> <span>Each rank adds as much again.</span></p>
    <div class="nm-cols scroll">${col('virtue')}${col('dread')}</div>
    <div class="row"><button class="btn primary">Close</button></div>`, 'namep', { dismiss: true });
  m.querySelector('.row .btn').addEventListener('click', () => { Audio.sfx('click'); m.close(); });
  app.tutorial?.signal('name');
  return m;
}

/** A new rank: the seal, what grows, and the title the realm now gives the player. */
export function rankScene(app, x) {
  const S = SIDES[x.side], now = effects(x.side, x.to), t = repTitle(game.s.rep);
  return app.ceremony({
    kind: `name ${x.side}`, zh: S.zh, title: x.side === 'virtue' ? `Your Virtue reaches rank ${x.to}` : `Your Dread reaches rank ${x.to}`,
    sub: x.side === 'virtue' ? 'Even people you have never met speak of your kindness.' : 'People lower their voices when your banner goes by.',
    visual: `<div class="cv-name ${x.side}"><i class="cn-ring"></i><b class="zh">${S.zh}</b>${pips(x.side, game.s.rep[x.side], x.to)}</div>
      <ul class="cn-list">${now.map((e, i) => `<li class="${e.bad ? 'bad' : ''}" style="--i:${i}"><b class="zh">${e.zh}</b><span>${e.name}</span><em>${esc(e.text)}</em></li>`).join('')}</ul>`,
    note: `<span class="zh">${t.zh}</span> ${esc(t.en)}`,
    sfx: x.side === 'virtue' ? [['heaven', 500, { vol: 0.6 }], ['cheer', 1100, { vol: 0.5 }]] : [['drum', 300, { vol: 0.6 }], ['gong', 700, { vol: 0.6 }], ['thunder', 900, { vol: 0.5 }]],
    delay: 0.9,
  });
}
/** The ranks reached since the last time anyone looked, each with its scene (or a note, for a player who wants no ceremonies). */
export async function rankNews(app) {
  while (app.nameDue?.length) {
    const x = app.nameDue.shift();
    if (rankAt(game.s?.rep?.[x.side]) < x.to) continue;
    if (scenesOn()) await rankScene(app, x);
    else app.toast(`${nameTag(did(x.side, `Rank ${x.to}`))} ${x.side === 'virtue' ? 'Your Virtue has grown.' : 'Your Dread has grown.'}`, 3600);
  }
}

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
    if (x.to < x.from) { if (!game.s.lords) app.toast(`${nameTag(did(x.side, `Rank ${x.to}`, true))} ${fadeLine(x)}`, 4200); return; }
    if (x.to === x.from) return;
    if (!x.first) { app.toast(`${nameTag(did(x.side, `Rank ${x.to}`))} ${x.side === 'virtue' ? 'Your Virtue has grown.' : 'Your Dread has grown.'}`, 3600); return; }
    (app.nameDue ||= []).push({ side: x.side, to: x.to });
    app.queue(() => rankNews(app));
  });
  game.on('awe', (x) => {
    const s = game.s;
    if (s.lords || x.to !== s.player || (app.aweOf === s && app.aweWeek === s.week)) return; // (once a week is news enough; a game taken up again is another `s`)
    app.aweOf = s; app.aweWeek = s.week;
    app.toast(`${nameTag(did('dread', 'Feared'))} ${esc(aweLine(x))}`, 4600);
    app.feed(aweLine(x), x.by);
  });
  game.on('gate', (x) => {
    if (game.s.lords || x.by !== game.s.player) return;
    Audio.sfx('gong');
    app.toast(`${nameTag(did('dread', 'The gate opens'))} <span>Nobody in ${esc(CITY[x.city].name)} will fight you.</span>`, 4600);
  });
}
export const aweLine = (x) => `${fac(x.by).name} thought of attacking ${CITY[x.city].name}, but fears you too much.`;
export const fadeLine = (x) => (x.side === 'dread' ? 'They are beginning to forget to fear you.' : 'Your good name has suffered.');
/** The week's income by the name, as tags: [] when it brings nothing. */
export const weekTags = (n) => [n?.food > 0 && did('virtue', `+${n.food} food`), n?.gold > 0 && did('dread', `+${n.gold} gold`)].filter(Boolean);
export { nameTag, nameTags, did };
