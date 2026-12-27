// Troop archetypes. Units: metres, seconds.
import { CLASSES, classOf } from './classes.js';
export const TROOPS = {
  spear: { id: 'spear', name: 'Spearmen', zh: '槍兵', hp: 34, atk: 6.5, def: 1.0, speed: 4.4, range: 2.2, cd: 1.05, ranged: false, mount: false, desc: 'Long spears. Crush cavalry charges.' },
  sword: { id: 'sword', name: 'Swordsmen', zh: '刀兵', hp: 32, atk: 7.5, def: 1.0, speed: 4.8, range: 1.5, cd: 0.85, ranged: false, mount: false, desc: 'Fast blades. Cut down spears and archers.' },
  archer: { id: 'archer', name: 'Archers', zh: '弓兵', hp: 24, atk: 5.5, def: 0.8, speed: 4.2, range: 32, cd: 1.9, ranged: true, mount: false, desc: 'Volleys from afar. Fragile up close.' },
  cavalry: { id: 'cavalry', name: 'Cavalry', zh: '騎兵', hp: 44, atk: 7.5, def: 1.0, speed: 9.5, range: 2.0, cd: 1.0, ranged: false, mount: true, desc: 'Swift riders. Run down archers and mystics.' },
  shield: { id: 'shield', name: 'Shield Guard', zh: '盾兵', hp: 48, atk: 5.0, def: 1.6, speed: 3.6, range: 1.5, cd: 1.0, ranged: false, mount: false, desc: 'Wall of shields. Shrugs off arrows.' },
  taoist: { id: 'taoist', name: 'Taoists', zh: '道士', hp: 22, atk: 7.0, def: 0.7, speed: 4.0, range: 24, cd: 2.2, ranged: true, mount: false, magic: true, desc: 'Hurl spirit fire. Melt heavy armour.' },
  beast: { id: 'beast', name: 'War Elephants', zh: '象兵', hp: 120, atk: 13, def: 1.25, speed: 4.6, range: 2.8, cd: 1.6, ranged: false, mount: true, big: true, maxCount: 40, desc: 'Nanman beasts. Trample all, fear fire arrows.' },
};

// Where a troop type forms up when several armies take the field: front, middle or rear line.
export const LINES = [{ zh: '前', name: 'Front' }, { zh: '中', name: 'Middle' }, { zh: '後', name: 'Rear' }];
const LINE_OF = { shield: 0, spear: 0, beast: 0, sword: 1, cavalry: 1, archer: 2, taoist: 2 };
export const defaultLine = (type) => LINE_OF[type] ?? 1;

// attacker -> defender multiplier (default 1)
export const MATCHUP = {
  spear: { cavalry: 1.8, beast: 1.3, sword: 0.75 },
  sword: { spear: 1.45, archer: 1.4, taoist: 1.3, shield: 0.75 },
  archer: { spear: 1.25, taoist: 1.2, beast: 1.5, cavalry: 0.7, shield: 0.45 },
  cavalry: { archer: 1.8, taoist: 1.6, sword: 1.25, spear: 0.55 },
  shield: { cavalry: 1.25, sword: 1.2, taoist: 0.7 },
  taoist: { shield: 1.8, beast: 1.3, spear: 1.15, cavalry: 0.75 },
  beast: { sword: 1.5, cavalry: 1.35, shield: 1.2, archer: 0.9 },
};

export const mult = (a, d) => (MATCHUP[a] && MATCHUP[a][d]) || 1;

export function advantageText(a, d) {
  const m = mult(a, d), r = mult(d, a);
  if (m >= 1.3 && r <= 1) return { t: 'Advantage', c: 'good' };
  if (r >= 1.3 && m <= 1) return { t: 'Disadvantage', c: 'bad' };
  return { t: 'Even', c: 'even' };
}

// An officer awakens 覺醒 at this level: a grander look, the true form of his art, and a step in his numbers.
// It is read from his level alone, so nothing has to be saved and nobody is awake by accident.
export const AWAKE_LV = 20;
export const isAwake = (g, st) => (st?.lv ?? g?.lv ?? 1) >= AWAKE_LV;
// The step in an awakened officer's numbers (both sides): a little more to him, never a second officer's worth.
export const AWAKE = { hp: 1.08, atk: 2.5, vsGen: 1.5, def: 1.04, power: 40 };

export function genStats(g, st) {
  const lv = st?.lv ?? g.lv;
  const war = (g.war + (st?.bonus?.war || 0)), lead = g.lead + (st?.bonus?.lead || 0), int = g.int + (st?.bonus?.int || 0);
  // the officer's class (js/classes.js) sets how much punishment he takes and how fast he moves
  const C = CLASSES[classOf(g)];
  const aw = lv >= AWAKE_LV;
  return {
    war, lead, int, lv, cls: C.id, awake: aw, gear: st?.items || [], // (what he carries: js/gear.js shows it)
    maxhp: Math.round((300 + war * 5 + lv * 22) * C.hp * (aw ? AWAKE.hp : 1) + (st?.bonus?.hp || 0)),
    atk: 14 + war * 0.32 + lv * 0.7 + (aw ? AWAKE.atk : 0),
    vsGen: 8 + war * 0.24 + lv * 0.4 + (aw ? AWAKE.vsGen : 0),
    def: (1 + lead / 220 + lv * 0.01) * C.def * (aw ? AWAKE.def : 1),
    speed: (1 + (st?.bonus?.speed || 0)) * C.speed,
  };
}

export function maxTroops(g, st) {
  const T = TROOPS[st.type] || TROOPS.spear;
  const n = Math.min(100, Math.round(28 + st.lv * 4 + (st.medals || 0) * 8 + (st.guard || 0) + g.lead / 5));
  return T.maxCount ? Math.round(n * T.maxCount / 100) : n;
}

// What one man of a troop type is worth when an army is weighed: his health times his blow, a spearman counts 1.
// A war elephant counts half of that product. A herd of 40 is slow, stands packed, and each blow falls on one
// man, so it never lands its whole weight: 72 elephant fights of shu_08_wuzhang replayed on the field
// (tools/campaign-battles.cjs) were called right 78% of the time at full weight and 82% at half, with the error of
// the odds down by two fifths. At full weight 47 men with elephants beat 243 without, week after week.
const HERD = 0.5;
export const manWorth = (type) => { const T = TROOPS[type] || TROOPS.spear; return (T.hp / 34) * (T.atk / 6.5) * (T.big ? HERD : 1); };

export function power(g, st, officerW = 1) {
  const gs = genStats(g, st);
  const tp = (st.troops || 0) * manWorth(st.type) * (0.7 + gs.lead / 160 + gs.lv * 0.015);
  // A wounded officer is worth less of himself: a quarter at death's door, three quarters at half his health.
  // (Before, his own weight did not fall with his wounds: a commander at 1 HP with no men left carried 85% of
  // his weight at full health, and beat a fresh army one time in three in a fight settled on the field.
  // Measured in the battle itself, wei_04_xiapi on Hard, the same 40 fights with the enemy officer at all, half,
  // 15% and 2% of his health: the tap player won 28%, 55%, 95% and 98% of them. tools/campaign-battles.cjs --foehp)
  const fit = 0.25 + 0.75 * Math.pow(Math.max(0, Math.min(1, (st.hp ?? gs.maxhp) / gs.maxhp)), 0.7);
  return tp * 1.0 + ((gs.war * 2.2 + gs.lv * 6 + (gs.awake ? AWAKE.power : 0)) * fit + (st.hp / gs.maxhp) * 60) * officerW;
}
