// Fighting temperament, as the duel AI weighs it (what officers say is in js/voices.js).
export function temper(gen) {
  if (STYLE[gen.id]) return STYLE[gen.id];
  if (gen.int >= 85 && gen.war < 80) return 'wise';
  if (gen.war >= 88 && gen.int < 60) return 'fierce';
  return 'steady';
}

// Duel styles: how each temperament weighs Strike / Guard / Break, and how well it reads your habits.
export const DUEL_STYLE = {
  fierce: { name: 'Reckless', zh: '猛', w: { strike: 1.8, guard: 0.6, break: 1.1 }, read: 0.3, note: 'favours Strike' },
  wise: { name: 'Cunning', zh: '智', w: { strike: 0.8, guard: 1.0, break: 1.5 }, read: 1.2, note: 'reads your habits' },
  steady: { name: 'Steady', zh: '穩', w: { strike: 1.0, guard: 1.4, break: 0.9 }, read: 0.7, note: 'favours Guard' },
  proud: { name: 'Overbearing', zh: '傲', w: { strike: 1.5, guard: 0.7, break: 1.5 }, read: 0.6, note: 'never yields ground' },
};
export const duelStyle = (gen) => DUEL_STYLE[temper(gen)] || DUEL_STYLE.steady;

// officers whose manner in a duel is not what their numbers say
const STYLE = {};
for (const [t, ids] of Object.entries({
  proud: 'lubu dongzhuo yuanshao',
  wise: 'caocao zhugeliang diaochan liru zhouyu',
  fierce: 'huaxiong dianwei xuchu huanggai ganning pangde',
  steady: 'caimao zhoutai chengpu',
})) for (const id of ids.split(' ')) STYLE[id] = t;
