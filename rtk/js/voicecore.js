// How a line of an officer is written, and when it may be said (docs/VOICES.md). Rules only: no page, no game state.
//   "@vs:lubu,!night Come, then!|來吧！"   conditions, English, a bar, traditional Chinese

export const BATTLE = new Set(['start', 'idle', 'winning', 'losing', 'hurt', 'alone', 'kill', 'musou', 'duelStart', 'duelTaunt', 'duelWin', 'duelHit', 'duelClash',
  'victory', 'defeat', 'flanking', 'flanked', 'rout', 'routing', 'board', 'ram', 'rammed', 'burning', 'fireships', 'seasick',
  'order_advance', 'order_charge', 'order_hold', 'order_retreat', 'order_flank', 'cmd_hunt', 'cmd_ranks', 'cmd_hold', 'cmd_back', 'fear', 'respect', 'grateful', 'mockFool', 'mockGullible', 'avenge', 'again']);
export const AFFAIR = new Set(['reward', 'envy', 'train', 'levelup', 'banquet', 'bestow', 'farm', 'market', 'fort', 'levy', 'report', 'trail', 'volunteers', 'found', 'foundJoin', 'foundRefuse',
  'spyAsk', 'spyJoin', 'spyNo', 'spyCaught', 'spyTrap', 'allyAsk', 'allyYes', 'allyNo', 'allyEnd', 'allyHurt']); // (the envoys: js/envoys.js)
export const COURT = new Set(['mood', 'refuse', 'join', 'last', 'thanks', 'plea']);
export const LORD = new Set(['invite', 'ask', 'free', 'doom', 'welcome']);
// what may stand after the @, and what it takes
export const COND = {
  lord: 'id', with: 'id', vs: 'id', vslord: 'id', ruler: '', 'year>=': 'year', 'year<': 'year',
  water: '', siege: '', wall: '', field: '', night: '', rain: '', snow: '', few: '', many: '',
  spear: '', sword: '', cavalry: '', archer: '', shield: '', spring: '', summer: '', autumn: '', winter: '', front: '', cut: '', poor: '', hungry: '', open: '',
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

/** Does the moment allow the line? `x`: { lord, ruler, vs, vslord, with(id), year, is: Set of plain words }. */
export function holds(cond, x) {
  const one = ({ k, v }) => {
    if (k === 'lord' || k === 'vs' || k === 'vslord') return x[k] === v;
    if (k === 'with') return !!x.with?.(v);
    if (k === 'year>=') return x.year != null && x.year >= +v;
    if (k === 'year<') return x.year != null && x.year < +v;
    return !!x.is?.has(k);
  };
  return cond.every((c) => c.any.some(one) !== c.not);
}
// how much a line says about this very moment: a foe or a friend by name weighs more than the weather
const WEIGHT = { vs: 4, vslord: 3, with: 2, lord: 1, ruler: 1, 'year>=': 0, 'year<': 0 };
export const weight = (cond) => cond.reduce((n, c) => n + (c.not ? 0 : Math.max(...c.any.map((t) => WEIGHT[t.k] ?? 2))), 0);
