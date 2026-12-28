// How a line of an officer is written, and when it may be said (docs/VOICES.md). Rules only: no page, no game state.
//   "@vs:lubu,!night Come, then!|來吧！"   conditions, English, a bar, traditional Chinese

export const BATTLE = new Set(['start', 'idle', 'winning', 'losing', 'hurt', 'alone', 'kill', 'musou', 'duelStart', 'duelTaunt', 'duelWin', 'duelHit', 'duelClash',
  'victory', 'defeat', 'flanking', 'flanked', 'rout', 'routing', 'board', 'ram', 'rammed', 'burning', 'fireships', 'seasick',
  'order_advance', 'order_charge', 'order_hold', 'order_retreat', 'order_flank', 'cmd_hunt', 'cmd_ranks', 'cmd_hold', 'cmd_back', 'fear', 'respect', 'grateful', 'mockFool', 'mockGullible', 'avenge', 'again']);
export const AFFAIR = new Set(['reward', 'envy', 'train', 'levelup', 'banquet', 'awe', 'bestow', 'farm', 'market', 'fort', 'levy', 'report', 'trail', 'volunteers', 'found', 'foundJoin', 'foundRefuse']);
// (the envoys, js/envoys.js: said on the painted stage of js/envoyui.js, or written in a letter)
export const TALK = new Set(['spyGo', 'spyAsk', 'spyHear', 'spyPitch', 'spyJoin', 'spyNo', 'spyCall', 'spyTrap', 'spyCaught', 'spyLetter', 'spyLost',
  'allyGo', 'allyAsk', 'allyHear', 'allyPitch', 'allyFor', 'allyAgainst', 'allyYes', 'allyNo', 'allyEnd', 'allyHurt',
  'leave', 'robbed', 'plea', 'bring', 'hostHear', 'guestFor', 'guestAgainst', 'take', 'turnAway', 'condemn', 'taken', 'sentOff', 'lastWord',
  'houseLost', 'houseWon', // (who changes sides alone: js/defect.js)
  'slayWarn', 'slayOrder', 'slayWord', 'slayHear']); // (a messenger put to death: js/envoys.js)
// (the adviser, js/adviser.js: before an errand, a word with a captive, a march, or a battle, by how it looks to them)
export const ADVICE = new Set(['advGood', 'advEven', 'advPoor']);
export const COURT = new Set(['mood', 'refuse', 'join', 'last', 'thanks', 'plea', 'spyCell']);
export const LORD = new Set(['invite', 'ask', 'free', 'doom', 'welcome']);
// what may stand after the @, and what it takes
export const COND = {
  lord: 'id', with: 'id', vs: 'id', vslord: 'id', there: 'id', fear: 'id', ruler: '', 'year>=': 'year', 'year<': 'year',
  water: '', siege: '', wall: '', field: '', night: '', rain: '', snow: '', few: '', many: '',
  spear: '', sword: '', cavalry: '', archer: '', shield: '', spring: '', summer: '', autumn: '', winter: '', front: '', cut: '', poor: '', hungry: '', open: '',
  gold: '', treasure: '', bare: '', again: '', friend: '', bad: '', great: '', small: '', virtue: '', dread: '', // (an errand to another house)
  unhappy: '', loyal: '', devoted: '', grudge: '', hates: '', mate: '', debt: '', fall: '', plain: '', // (the officer to be won over)
  spy: '', ally: '', court: '', march: '', fight: '', sharp: '', dim: '', risk: '', // (what the adviser is asked about, and how good a head he has)
  foe: '', near: '', old: '', strong: '', weak: '', lead: '', broke: '', // (the lord to be allied with)
  item: 'item', weapon: '', horse: '', armour: '', book: '', medicine: '', token: '', rare: '', // (a treasure put into an officer's hands)
  stole: '', own: '', grief: '', cruel: '', turncoat: '', able: '', held: '', // (an officer who has left his lord, and what he brings)
};

const term = (s) => {
  const y = /^(year(?:>=|<))(\d+)$/.exec(s);
  if (y) return { k: y[1], v: y[2] };
  const i = s.indexOf(':');
  return i < 0 ? { k: s, v: '' } : { k: s.slice(0, i), v: s.slice(i + 1) };
};
const memo = new Map();
/** { cond: [{ not, any: [{k, v}] }], en, zh } */
export function parseLine(raw) {
  let p = memo.get(raw);
  if (p) return p;
  let s = raw, cond = [];
  if (s[0] === '@') {
    const i = s.indexOf(' ');
    if (i < 0) throw new Error('nothing after the conditions');
    cond = s.slice(1, i).split(',').map((c) => {
      const not = c[0] === '!', b = not ? c.slice(1) : c, k = b.indexOf(':');
      // lord:caocao/caopi is one kind with two names; siege/wall is two kinds
      const any = k > 0 && !/^year/.test(b) ? b.slice(k + 1).split('/').map((v) => (v.includes(':') ? term(v) : { k: b.slice(0, k), v })) : b.split('/').map(term);
      return { not, any };
    });
    s = s.slice(i + 1);
  }
  const bar = s.lastIndexOf('|');
  p = { cond, en: (bar < 0 ? s : s.slice(0, bar)).trim(), zh: bar < 0 ? '' : s.slice(bar + 1).trim() };
  memo.set(raw, p);
  return p;
}

/** Does the moment allow the line? `x`: { lord, ruler, vs, vslord, with(id), there(id), fear, item, year, is: Set of plain words }. */
export function holds(cond, x) {
  const one = ({ k, v }) => {
    if (k === 'lord' || k === 'vs' || k === 'vslord') return x[k] === v;
    if (k === 'with' || k === 'there') return !!x[k]?.(v);
    if (k === 'fear' || k === 'item') return x[k] === v;
    if (k === 'year>=') return x.year != null && x.year >= +v;
    if (k === 'year<') return x.year != null && x.year < +v;
    return !!x.is?.has(k);
  };
  return cond.every((c) => c.any.some(one) !== c.not);
}
// how much a line says about this very moment: a foe or a friend by name weighs more than the weather
const WEIGHT = { item: 5, vs: 4, vslord: 3, there: 3, fear: 3, with: 2, lord: 1, ruler: 1, 'year>=': 0, 'year<': 0 };
export const weight = (cond) => cond.reduce((n, c) => n + (c.not ? 0 : Math.max(...c.any.map((t) => WEIGHT[t.k] ?? 2))), 0);
