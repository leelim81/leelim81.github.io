// Treasures an officer carries (寶): the weapons, horses, books, and seals of ITEM. One place says who carries what
// and what it does for them, for every screen that shows an officer: the cards, the pre-battle panel, the battle's
// bars, the officer's page, and the treasury. The words are worked out from the numbers the battle really uses
// (genStats), so they stay true when a number changes.
import { ITEM } from './game.js';
import { genStats } from './troops.js';
import { esc } from './util.js';

// the one character on a treasure's gold seal
const MARK = {
  redhare: '馬', dilu: '馬', shadowrunner: '馬', skypiercer: '戟', greendragon: '刀', serpentspear: '矛', qinggang: '劍', yitian: '劍',
  sevenstar: '刀', hexmark: '劍', twinswords: '劍', artofwar: '書', imperialseal: '璽', tigertally: '符', mengde: '書', bookofpeace: '書',
  baguamirror: '鏡', wineofvalor: '酒', rattanarmor: '甲', goldenarmor: '甲', gudingdao: '刀', twinhalberds: '戟', coffin: '棺',
  taishicihelm: '盔', sunceshalberd: '戟', jinfanbells: '鈴', twocups: '酒', parasol: '傘', commandsword: '劍',
};
const BY_STAT = { war: '刀', speed: '馬', lead: '符', int: '書', hp: '甲' };
// the light on the blade of one that is carried into battle (js/chars.js)
const GLOW = {
  skypiercer: '#ff5a36', greendragon: '#4be08a', serpentspear: '#b58cff', qinggang: '#7fd0ff', yitian: '#ffe08a', sevenstar: '#ffd257',
  hexmark: '#b06cff', twinswords: '#ffd98a', gudingdao: '#ff9a4d', twinhalberds: '#ffb45e', sunceshalberd: '#ff9a4d', commandsword: '#ffd98a',
};
const STAT = { war: 'WAR', lead: 'LEAD', int: 'INT', hp: 'HP', speed: 'Speed' };

export const gearMark = (it) => MARK[it.id] || it.mark || BY_STAT[it.stat] || '寶';
/** The treasures of an officer's state (or of a list of ids). */
export const gearOf = (st) => (Array.isArray(st) ? st : st?.items || []).map((id) => ITEM[id]).filter(Boolean);
/** "+9 WAR", "+30% Speed" */
export const gearBonusText = (it) => (it.stat === 'speed' ? `+${Math.round(it.bonus * 100)}% Speed` : `+${it.bonus} ${STAT[it.stat] || ''}`);
/** The colour that a carried weapon gives off in battle, or null. */
export const gearGlow = (ids) => { const it = gearOf(ids || []).find((x) => GLOW[x.id]); return it ? GLOW[it.id] : null; };

// what a treasure is good for, said before anyone carries it (the treasury)
const GOOD_FOR = {
  war: 'Strikes harder in battles and duels, and more HP.', speed: 'Moves faster on the map and in battle.', lead: 'Troops strike harder, and the bearer takes less harm.',
  int: 'The Musou gauge fills faster, and scouts read enemy formations better.', hp: 'More HP: endures longer.',
};
export const gearGoodFor = (it) => GOOD_FOR[it.stat] || '';

/** What it does for this officer, in a few plain words (a list of short phrases). */
export function gearEffects(g, st, it) {
  const now = genStats(g, st), less = { ...(st?.bonus || {}) };
  const has = (st?.items || []).includes(it.id);
  // (for one that is not carried yet, the officer as they are is the "before")
  const bonus = has ? { ...less, [it.stat]: (less[it.stat] || 0) - it.bonus } : less;
  const a = genStats(g, { ...st, bonus }), b = has ? now : genStats(g, { ...st, bonus: { ...less, [it.stat]: (less[it.stat] || 0) + it.bonus } });
  const up = (x, y) => Math.max(1, Math.round((y / x - 1) * 100));
  switch (it.stat) {
    case 'war': return [`Strikes ${up(a.vsGen, b.vsGen)}% harder`, `HP +${b.maxhp - a.maxhp}`];
    case 'speed': return [`Moves ${Math.round(it.bonus * 100)}% faster on the map and in battle`];
    case 'lead': return [`Troops strike ${up(0.7 + a.lead / 160 + a.lv * 0.015, 0.7 + b.lead / 160 + b.lv * 0.015)}% harder`, `Takes ${Math.max(1, Math.round((1 - a.def / b.def) * 100))}% less harm`];
    case 'int': return [`Musou gauge fills ${up(1.6 + a.int / 40, 1.6 + b.int / 40)}% faster`, 'Reads enemy formations better'];
    case 'hp': return [`Endures ${up(a.maxhp, b.maxhp)}% more harm`];
    default: return [];
  }
}

/** What an officer's number would become with one more treasure ("WAR 88 → 95"), for the card where it is given. */
export function gearGain(g, st, it) {
  const a = genStats(g, st), key = it.stat === 'hp' ? 'maxhp' : it.stat;
  if (key === 'speed') return `<span class="vtag good">${gearBonusText(it)}</span>`;
  return `<span class="vtag good">${STAT[it.stat]} ${a[key]} → ${a[key] + it.bonus}</span>`;
}
/** "WAR 97", or in gold with a weapon's bonus in it. */
export function warText(g, st) {
  const w = genStats(g, st).war;
  return w > g.war ? `<b class="up">WAR ${w}</b>` : `WAR ${w}`;
}

/** The gold seals on an officer's card: the treasure's character over its bonus, down the left edge, clear of the face. */
export function gearSeals(st) {
  const l = gearOf(st);
  return l.length ? `<span class="gseals${l.length > 2 ? ' many' : ''}">${l.map((it) => `<span class="gseal" title="${esc(it.name)}"><b class="zh">${gearMark(it)}</b><i>${it.stat === 'speed' ? `${Math.round(it.bonus * 100)}%` : `+${it.bonus}`}</i></span>`).join('')}</span>` : '';
}
/** Only the characters, for a line with no room (a name on the map, a supporting army, the battle's bar). */
export function gearDots(st) {
  return gearOf(st).map((it) => `<i class="gdot zh" title="${esc(it.name)}">${gearMark(it)}</i>`).join('');
}
/** What an officer carries, on the plate with their first words of a battle. */
export function gearPlate(st) {
  const l = gearOf(st);
  return l.length ? `<span class="mgears">${l.map((it) => `<small><b class="gdot zh">${gearMark(it)}</b><i>${esc(it.name)}</i> <span>${gearBonusText(it)}</span></small>`).join('')}</span>` : '';
}
/** The treasures of one side of the pre-battle panel: name, bonus, and what it does. `act(it)`: a button at the end of its line. */
export function gearLines(g, st, act = null) {
  const l = gearOf(st);
  return l.length ? `<div class="gears">${l.map((it) => `<div class="gline"><b class="gdot zh">${gearMark(it)}</b><span><em>${esc(it.name)}</em> <strong>${gearBonusText(it)}</strong><small>${gearEffects(g, st, it).map((x) => `<span>${x}</span>`).join(' ')}</small></span>${act ? act(it) : ''}</div>`).join('')}</div>` : '';
}
