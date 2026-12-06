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
};

// Night Talks: at most one lantern at a time, and one talk every TALK_GAP weeks.
export const TALK_GAP = 2;
