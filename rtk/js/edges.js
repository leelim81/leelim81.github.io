// 長 What each lord of a game of Warlords is better at than the others (docs/GDD.md 3.7), and the gift that chance brings
// every lord at the start. The lines are shown where the lords are chosen (js/lords.js, js/onlineui.js).
//
//   EDGES           lord's side -> { zh, tag: two words for the card, line: the one line that says it, and what it does }
//   townsOf(f)      the towns side `f` starts with, the extra ones included
//   deal(g, facs)   the advantages and the gifts of chance, as a game begins (`facs`: the lords at the table)
import * as FULL from './data.js';
import { C } from './content.js';
import { GEN, CITY, ITEM } from './game.js';
import { hoards, give, isRare } from './finds.js';
import { lordOf } from './envoys.js';
import { maxTroops, genStats } from './troops.js';
import { pick, listed } from './util.js';
import { the } from './itemname.js';

export const EDGES = {
  wei: { zh: '才', tag: 'More officers', line: 'Three more officers join him, different in every game.', men: 3 },
  shu: { zh: '將', tag: 'Better officers', line: 'Guan Yu, Zhang Fei, Zhao Yun, and Zhuge Liang: no lord has better officers.' },
  wu: { zh: '江', tag: 'Safer towns', line: 'The great river guards his towns, and few roads lead to them.' },
  yuan: { zh: '富', tag: 'More gold and food', line: 'Three times the gold and food of the others.', rich: 3 },
  dong: { zh: '寶', tag: 'More treasures', line: 'Six treasures from the palace in Luoyang, and every officer five levels higher.', items: 6, lv: 5 },
  lubu: { zh: '勇', tag: 'Stronger officers', line: 'Every officer starts six levels higher.', lv: 6 },
  yellow: { zh: '城', tag: 'More towns', line: 'Five towns at the start, not three, and 10 more soldiers for every officer.', towns: ['beihai', 'langya'], more: 10 },
  nanman: { zh: '兵', tag: 'More soldiers', line: 'Every officer leads 10 more soldiers.', more: 10 },
};
const OWN = (f) => FULL.CITIES.filter((c) => c.owner === f).map((c) => c.id);
export const townsOf = (f) => [...OWN(f), ...(EDGES[f]?.towns || [])];
/** Whose town `c` (of js/data.js) is with these lords at the table. */
export const holderOf = (c, facs) => facs.find((f) => EDGES[f]?.towns?.includes(c.id)) || c.owner;

const free = (g) => Object.keys(g.s.gens).filter((id) => g.s.gens[id].status === 'hidden' && GEN[id].find !== 'story' && !g.s.gens[id].exile && !g.s.gens[id].blood);
const best = (id) => Math.max(GEN[id].war, GEN[id].lead, GEN[id].int);
const seatOf = (g, f) => { const own = g.citiesOf(f), cap = C.FACTIONS[f]?.capital; return own.includes(cap) ? cap : own[0]; };
const fresh = (id, st, share) => { st.hp = genStats(GEN[id], st).maxhp; st.troops = Math.max(st.troops, Math.round(maxTroops(GEN[id], st) * share)); };
const joins = (g, id, f) => {
  const st = g.s.gens[id];
  Object.assign(st, { status: 'active', faction: f, captor: null, army: null, city: seatOf(g, f), loyalty: 75 });
  fresh(id, st, 0.7);
};
const raise = (g, id, n) => { const st = g.s.gens[id]; st.lv += n; fresh(id, st, 1); };
// a treasure that lies hidden somewhere, for side `f`: not a third of the great ones
const treasure = (g, f, rare = true) => { const l = hoards(g).filter(([, i]) => rare || !isRare(i)); if (!l.length) return null; const i = pick(l)[1]; give(g, f, i); return i; };

// The gifts of chance: [weight, what happens and the line that says it, or null when there is nothing to give]
const GIFTS = [
  (g, f) => { const l = free(g).filter((id) => best(id) < 90); if (!l.length) return null; const id = pick(l); joins(g, id, f); return `By chance, ${GEN[id].name} has come to serve you.`; },
  (g, f) => { const i = treasure(g, f, false); return i && `By chance, your people have found ${the(ITEM[i].name)} for your treasury.`; },
  (g, f) => { const L = g.ledgerOf(f); if (!L) return null; L.gold += 60; L.food += 100; return 'By chance, the harvest was good: +60 gold and +100 food.'; },
  (g, f) => { const l = g.gensOf(f).filter((id) => !g.isRuler(id)); if (!l.length) return null; const id = pick(l); raise(g, id, 2); return `By chance, ${GEN[id].name} has had good teachers: +2 levels.`; },
  (g, f) => { const c = seatOf(g, f); if (!c || g.s.cities[c].fort >= 5) return null; g.s.cities[c].fort++; return `By chance, the people of ${CITY[c].name} have rebuilt their walls: +1 level.`; },
];

/** The advantages of the lords at the table, and a gift of chance for each. What a player should know of it goes on the news of the first council. */
export function dealEdges(g, facs) {
  const s = g.s, said = {};
  for (const f of facs) for (const c of EDGES[f]?.towns || []) {
    if (!s.cities[c] || facs.includes(s.cities[c].owner)) continue;
    const was = s.cities[c].owner;
    s.cities[c].owner = f;
    for (const id of Object.keys(s.gens)) if (s.gens[id].status === 'active' && s.gens[id].city === c && s.gens[id].faction === was) {
      const home = g.citiesOf(was)[0];
      if (home) s.gens[id].city = home; else Object.assign(s.gens[id], { status: 'hidden', faction: null, city: pick(C.CITIES).id, troops: 10 });
    }
    if (was && !g.citiesOf(was).length) { // (a small house that had no other town is gone before the game begins, and its people wander)
      s.facs[was].alive = false;
      for (const id of Object.keys(s.gens)) if (s.gens[id].faction === was && s.gens[id].status === 'active') Object.assign(s.gens[id], { status: 'hidden', faction: null, city: pick(C.CITIES).id, troops: 10 });
    }
    // (somebody has charge of it)
    const l = g.gensOf(f).filter((id) => !g.isRuler(id)), from = l.filter((id) => g.gensIn(s.gens[id].city, f).length > 2).sort((a, b) => best(a) - best(b));
    if (from[0]) s.gens[from[0]].city = c;
  }
  for (const f of facs) {
    const E = EDGES[f], L = g.ledgerOf(f), l = [];
    if (!s.facs[f]?.alive) continue;
    if (E?.men) for (let i = 0; i < E.men; i++) { const w = free(g).filter((id) => best(id) >= 72); if (!w.length) break; const id = pick(w); joins(g, id, f); l.push(GEN[id].name); }
    if (E?.items) for (let i = 0; i < E.items; i++) { const it = treasure(g, f, i < 2); if (it) l.push(ITEM[it].name); }
    if (E?.lv) for (const id of g.gensOf(f)) raise(g, id, E.lv);
    if (E?.wall) for (const c of g.citiesOf(f)) s.cities[c].fort = Math.min(5, s.cities[c].fort + E.wall);
    if (E?.rich) { if (L) { L.gold *= E.rich; L.food *= E.rich; } else for (const id of g.gensOf(f)) raise(g, id, 1); } // (a computer lord keeps no purse: its officers are the better for it)
    if (E?.more) for (const id of g.gensOf(f)) { s.gens[id].guard = E.more; fresh(id, s.gens[id], 1); }
    said[f] = E ? [l.length ? `${E.tag}: ${listed(l)}.` : `${E.tag}. ${E.line}`] : [];
    if (E && l.length && E.lv) said[f].push(`Every officer starts ${E.lv} levels higher.`);
  }
  // (one gift each, in an order that favours nobody)
  for (const f of [...facs].sort(() => Math.random() - 0.5)) {
    if (!s.facs[f]?.alive || !lordOf(f)) continue;
    for (let k = 0; k < 12; k++) { const t = pick(GIFTS)(g, f); if (t) { (said[f] ||= []).push(t); break; } }
  }
  for (const L of s.lords || []) if (said[L.fac]?.length) (L.news ||= []).push(...said[L.fac]);
  return said;
}
