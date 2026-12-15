// Rules the story engine enforces and the story tools check (docs/STORY_ENGINE.md §2, §4.4).
// No imports, so node tools can read it without loading the game.

// Largest value one effect may carry. The owner chose small gameplay effects: a chapter must be
// balanced and winnable with none of them applied.
export const LIMITS = {
  loyalty: 10, // ± per effect
  loyaltyFloor: 40, // a story effect never takes loyalty below this (it cannot make an officer defect)
  rep: 5, // ± per side per effect (virtue, dread)
  odds: 0.15, // ± persuasion chance as a captive, this chapter
  troops: 0.1, // ± share of starting troops, at chapter start only
};
export const BONDS = new Set(['friend']); // a story effect may add only this bond
export const REP_SIDES = new Set(['virtue', 'dread']);
export const EFFECT_KEYS = new Set(['loyalty', 'rep', 'bond', 'odds', 'troops', 'flag', 'remember', 'deed', 'annal']);

// Memory flags written to the profile and read by later chapters. Content owners add rows here,
// in STORY_ENGINE §4.4 and in PROGRESSION §4.3 together.
export const MEMORY_FLAGS = {
  wine_warm: { by: 'wei_01_hulao', line: 'Cao Cao pours wine "as warm as at Sishui"' },
  zhangliao_spared: { by: 'wei_01_hulao', line: 'Zhang Liao\'s defiance becomes a debt' },
  trusted_tian: { by: 'wei_02_puyang', line: 'Cao Cao swears not to trust a smile at Wan' },
  xu_answered: { by: 'wei_02_puyang', line: 'Chen Gong: "You stopped at the river. I remember that."' },
  xu_unanswered: { by: 'wei_02_puyang', line: 'Chen Gong\'s last words name the Si river' },
  ang_lives: { by: 'wei_03_wancheng', line: 'Cao Ang speaks in council' },
  dianwei_lives: { by: 'wei_03_wancheng', line: 'Dian Wei still stands at the tent door' },
  xiu_door_open: { by: 'wei_03_wancheng', line: 'Jia Xu remembers that his letter was kept' },
  xuande_honoured: { by: 'wei_04_xiapi', line: 'Liu Bei remembers the table he was given at Pengcheng' },
  warned_xiapi: { by: 'wei_04_xiapi', line: 'The people of Xu remember three days of warning before the water' },
  boshe_regret: { by: 'wei_04_xiapi', line: 'Cao Cao has said aloud that Lü Boshe was a wrong' },
  yunchang_released: { by: 'wei_05_guandu', line: 'Guan Yu remembers the robe on the bridge, at Huarong' },
  passes_barred: { by: 'wei_05_guandu', line: 'Guan Yu remembers the five passes, at Huarong' },
  letters_burned: { by: 'wei_05_guandu', line: 'Officers who wrote to Yuan Shao know their letters were burned unread' },
  letters_read: { by: 'wei_05_guandu', line: 'Cao Cao knows which officers wrote to Yuan Shao' },
  caimao_silent: { by: 'wei_06_chibi', line: 'Cao Cao never said that Cai Mao died for a forged letter' },
  caimao_owned: { by: 'wei_06_chibi', line: 'Cao Cao told the fleet that he had been deceived over Cai Mao' },
  chained: { by: 'wei_06_chibi', line: 'The fleet was chained at Red Cliffs, and burned the worse for it' },
  unchained: { by: 'wei_06_chibi', line: 'The fleet was not chained at Red Cliffs' },
  huarong_debt: { by: 'wei_06_chibi', line: 'Guan Yu let Cao Cao pass at Huarong: the debt between them is paid' },
  huarong_blood: { by: 'wei_06_chibi', line: 'Cao Cao broke through Guan Yu at Huarong' },
  mateng_unmourned: { by: 'wei_07_tongguan', line: 'Cao Cao said only that Ma Teng was a plotter who had been caught' },
  mateng_mourned: { by: 'wei_07_tongguan', line: 'Cao Cao sent Ma Teng\'s coffin home to Xiliang with a general\'s rites' },
  pangde_seen: { by: 'wei_07_tongguan', line: 'Cao Cao saw Pang De ride at Ma Chao\'s right hand before Tong Pass, and asked his name' },
  hansui_turned: { by: 'wei_07_tongguan', line: 'Han Sui came over to Cao Cao at the Wei' },
  liang_left: { by: 'wei_07_tongguan', line: 'Cao Cao turned for home from Chang\'an and left the west to Xiahou Yuan' },
  liang_guarded: { by: 'wei_07_tongguan', line: 'Cao Cao wintered in the west and garrisoned Liang before he went home' },
};

// Night Talks: at most one lantern at a time, and one talk every TALK_GAP weeks.
export const TALK_GAP = 2;
