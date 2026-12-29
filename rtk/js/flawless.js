// Flawless victory (完勝): a battle won by an officer who took no damage in it ends in a ceremony instead of the plain
// 勝利 stamp. A crimson war banner unrolls across the field behind the officer's portrait, gold rays turn, petals fall,
// fireworks go up over the officer, and the troops shout three times.
//   wound(G, d)      officer G loses d of their health. Every blow, burn, and duel goes through here, for this rule asks
//                    whether anything touched them, not what health they are left with: healing hides nothing, and an
//                    officer who came wounded and was not touched has it too (the owner's rule, December 29).
//   unhurt(a)        has this army's officer (in a team: every one of them) taken no damage?
//   flawlessRite()   shows it. battle.js finish() calls it where the stamp would have fallen, and the battle ends when it is
//                    tapped away (or Space, Enter, or Esc). It does not go by itself: the owner asked for that. Only in
//                    a battle between two devices (cfg.solo) it does, after ALONE seconds, for the others are waiting.
//                    `sides[i].whole` in the battle's report carries it to the cards (wholeTag).
// It also shows what the day brought (`gain`, from the mode the battle belongs to: cfg.flawless): experience and gold in a
// chapter and in Warlords (Game.wholeGain), and how far it is to the next award for such victories (career.js flawlessCount).
// With reduced motion the banner fades in and stands still.
import { Audio } from './audio.js';
import { REDUCED_MOTION } from './engine.js';
import { portrait } from './portraits.js';
import { el, esc } from './util.js';

const HOLD = 1.3; // seconds before a tap counts: one meant for the battle must not take the banner away unread
const ALONE = 7; // between two devices: it closes itself after so many seconds

// (its two characters are a font of their own, 2 KB: fetched now, so they never change shape on the banner)
globalThis.document?.fonts?.load?.("40px 'Brush Pair'", '完勝').catch(() => {});

export function wound(G, d) { if (d > 0) { G.hp -= d; G.hurt = true; } }
export const unhurt = (a) => !!a && !a.G.dead && !a.G.hurt && (!a.tag || a.tag.every((t, i) => i === a.tagIdx || (!t.out && !t.hurt)));

/** The ribbon on a result card, for a side that won unhurt. */
export const wholeTag = (sd) => (sd?.whole ? '<span class="rs-whole"><i class="zh">完勝</i>Flawless</span>' : '');

// The rays behind the banner: one small picture for the whole game, scaled up (a gradient as wide as the screen, masked
// and turning, is a very large layer on a phone).
let raysAt = null;
function rays() {
  if (raysAt) return raysAt;
  const N = 256, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = N;
  const g = x.createRadialGradient(N / 2, N / 2, N * 0.06, N / 2, N / 2, N / 2);
  g.addColorStop(0, 'rgba(255,214,120,.62)'); g.addColorStop(0.55, 'rgba(255,206,104,.26)'); g.addColorStop(1, 'rgba(255,200,90,0)');
  x.fillStyle = g;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(N / 2, N / 2); x.arc(N / 2, N / 2, N / 2, a, a + Math.PI / 24); x.fill(); }
  return (raysAt = c.toDataURL());
}

// One firework over the field: a round shell of sparks that hangs and falls.
function shell(fx, x, y, z, col, n) {
  fx.flash?.(x, y, z, col, 5, 0.2);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), v = 6.5 + Math.random() * 2;
    fx.add.emit({ x, y, z, vx: Math.cos(a) * r * v, vy: u * v + 1.5, vz: Math.sin(a) * r * v, life: 0.8 + Math.random() * 0.7, size: 0.34, size1: 0.05, r: col[0] * 3, g: col[1] * 3, b: col[2] * 3, grav: 4.5, drag: 1.7 });
  }
}
const SHELLS = [[1, 0.8, 0.35], [1, 0.42, 0.25], [1, 0.92, 0.7]];

// What it brought, a chip each: +40 XP, +30 gold, and the way to the next award (or the award this one has earned).
function spoils({ xp = 0, gold = 0, count = null } = {}) {
  const medal = (b) => `<span class="medal t${b.tier}" aria-hidden="true"><span class="md"><b class="zh">${b.g}</b></span></span>`;
  const { n, won, next } = count || {};
  const chips = [
    xp && `<span class="fl-c"><i class="zh" aria-hidden="true">經</i><b>+${xp} XP</b></span>`,
    gold && `<span class="fl-c"><i class="zh" aria-hidden="true">金</i><b>+${gold} gold</b></span>`,
    won ? `<span class="fl-c fl-aw">${medal(won)}<b>Achievement: ${esc(won.name)}</b></span>`
      : next ? `<span class="fl-c fl-aw">${medal(next)}<b>${n} of ${next.n} flawless victories</b></span>`
        : n ? `<span class="fl-c fl-aw"><b>${n} flawless victories</b></span>` : '',
  ].filter(Boolean);
  return chips.length ? `<div class="fl-got">${chips.join('')}</div>` : '';
}

/** The ceremony for `side`. `gain`: { xp, gold, count } as above. `done` is called once, when it is tapped away. */
export function flawlessRite(bs, side, gain, done) {
  const a = bs.armies[side], still = REDUCED_MOTION(), g = a.gen;
  const petals = still ? '' : Array.from({ length: 22 }, (_, i) => {
    const r = (lo, hi) => (lo + Math.random() * (hi - lo)).toFixed(2);
    return `<i class="${i % 3 ? '' : 'r'}" style="--x:${r(0, 100)};--d:${r(0, 1.3)}s;--t:${r(1.9, 3.1)}s;--s:${r(0.7, 1.5)};--w:${r(-9, 9)}vw;--r:${r(180, 900)}deg"></i>`;
  }).join('');
  const card = el('div', `bh-flaw${a.tag ? ' team' : ''}`, `
    <i class="fl-rays" style="background-image:url(${rays()})"></i>
    <div class="fl-band"></div>
    <div class="fl-row">
      <div class="fl-por" style="background-image:url(${portrait(g, a.fac, !!a.gs?.awake)})"></div>
      <div class="fl-txt">
        <div class="zh"><span>完</span><span>勝</span></div>
        <div class="en">Flawless victory</div>
        <div class="fl-who">${a.tag ? 'Nobody in the team was hurt' : `${esc(g.name)} was never hurt`}</div>
        <div class="fl-hp"><b></b><span>Damage taken: 0</span></div>
      </div>
    </div>
    <div class="fl-foot">${spoils(gain)}<div class="cc-tap fl-tap">Tap to continue</div></div>
    <div class="fl-petals">${petals}</div>`);
  card.style.setProperty('--fc', a.fac?.color || '#a8322a');
  bs.hud.classList.add('flaw');
  bs.hud.appendChild(card);
  Audio.sfx('flawless');
  const G = a.G, fx = bs.fx, at = (t, fn) => bs.realEvents.push({ t, fn: () => { if (bs.armies) fn(); } });
  let on = true;
  const go = () => { if (!on || !card.classList.contains('ready')) return; on = false; bs.rite = null; Audio.sfx('paper', { vol: 0.6 }); at(0, done); };
  bs.rite = go; // (for a key: battle.js onKey)
  card.addEventListener('click', go);
  at(HOLD, () => card.classList.add('ready'));
  if (bs.cfg.solo !== undefined) at(ALONE, go);
  if (still || !fx) return;
  fx.pillar?.(G.x, G.z, 9, 1.3, 0xffd77a, 1.6);
  for (const t of [0, 0.45, 0.9]) at(t + 0.05, () => fx.ring?.(G.x, G.z, 0.6, 7, 0xffd77a, 0.8));
  const fire = (i) => shell(fx, G.x + (Math.random() - 0.5) * 16, 6.5 + Math.random() * 3.5, G.z - 3 - Math.random() * 6, SHELLS[i % 3], 42);
  for (let i = 0; i < 7; i++) at(0.35 + i * 0.4, () => fire(i));
  const more = (i) => { if (!on) return; fire(i); at(1.5 + Math.random(), () => more(i + 1)); }; // (and one now and then while it stands)
  at(4.4, () => more(0));
}
