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

// Memory flags written to the profile and read by later chapters. Content owners add rows here
// and in STORY_ENGINE §4.4 together.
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
  boshe_buried: { by: 'wei_01_hulao', line: 'Cao Cao went back, and buried Lü Boshe and his house by lantern light' },
  boshe_regret: { by: 'wei_04_xiapi', line: 'Cao Cao has said aloud that Lü Boshe was a wrong' },
  plum_seen: { by: 'wei_05_guandu', line: 'Cao Cao saw Liu Bei drop his chopsticks, and saw why, and let him finish his wine' },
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
  box_empty: { by: 'wei_08_xiaoyao', line: 'Cao Cao sent Xun Yu a box of food with nothing in it' },
  xunyu_visited: { by: 'wei_08_xiaoyao', line: 'Cao Cao went to see Xun Yu before the end, and took him some soup' },
  went_back: { by: 'wei_08_xiaoyao', line: 'At Hefei, Zhang Liao had cut his way out, and went back in for the men who called to him' },
  // the Path of Wu
  zumao_lives: { by: 'wu_01_sishui', line: 'Zu Mao came home from the night raid, and still stands with the veterans' },
  liu_sun_wine: { by: 'wu_01_sishui', line: 'Liu Bei poured wine at Luyang, and a boy asked him about sandals' },
  seal_sun: { by: 'wu_01_sishui', line: 'Sun Jian carried the Imperial Seal home from Luoyang' },
  quan_heeded: { by: 'wu_01_sishui', line: 'Sun Jian listened to his nine-year-old: the Seal is goods, not a crown' },
  false_oath: { by: 'wu_01_sishui', line: 'Sun Jian swore falsely that he should die under arrows and stones' },
  tiger_stood: { by: 'wu_02_xiangyang', line: 'Sun Jian was still on his feet on Mount Xian when his men came' },
  huangzu_freed: { by: 'wu_02_xiangyang', line: 'The Suns sent Huang Zu home free before they asked for anything' },
  quan_xiangyang: { by: 'wu_02_xiangyang', line: 'Sun Quan, nine years old, walked into Xiangyang and brought his father home' },
  promise_kept: { by: 'wu_03_jiangdong', line: 'Sun Ce let Taishi Ci go on his word, and he was back at noon' },
  zhoutai_scars: { by: 'wu_03_jiangdong', line: 'Zhou Tai held the gap at Xuancheng: twelve wounds, and not one on Sun Quan' },
  yuji_spared: { by: 'wu_04_jiangxia', line: 'Sun Ce listened to his mother, and let the holy man Yu Ji go home' },
  feud_open: { by: 'wu_04_jiangxia', line: 'Sun Quan sent Gan Ning and Ling Tong to different rivers, and nothing was settled' },
  feud_cooled: { by: 'wu_04_jiangxia', line: 'Sun Quan stood in front of Ling Tong\'s sword until it was put down' },
  jing_lent: { by: 'wu_05_chibi', line: 'Sun Quan lent Jing to Liu Bei with a good grace, on Lu Su\'s advice' },
  jing_grudged: { by: 'wu_05_chibi', line: 'Sun Quan lent Jing to Liu Bei, and wrote the date at the bottom himself' },
  feud_ended: { by: 'wu_06_hefei', line: 'Ling Tong knelt to Gan Ning, who had shot his father and saved his life, and fetched two cups' },
  zhoutai_cup: { by: 'wu_06_hefei', line: 'Sun Quan gave Zhou Tai a cup for every scar, in front of the officers who had sneered at him' },
  beacons_dark: { by: 'wu_07_jingzhou', line: 'Lü Meng crossed in white robes, and not one beacon of Jing was lit' },
  guan_boxed: { by: 'wu_07_jingzhou', line: 'Sun Quan sent Guan Yu\'s head to Cao Cao in a wooden box' },
  guan_buried: { by: 'wu_07_jingzhou', line: 'Sun Quan buried Guan Yu whole at Dangyang, and took his hat off in the snow' },
  people_carried: { by: 'shu_04_changban', line: 'Liu Bei would not leave the people, and went south at the pace of their carts' },
  adou_thrown: { by: 'shu_04_changban', line: 'Liu Bei threw his son on the grass at Changban, because the child had nearly cost him Zhao Yun' },
  huarong_opened: { by: 'shu_04_changban', line: 'Guan Yu turned his horse round on the Huarong road, and Liu Bei pleaded for his life' },
  huarong_shut: { by: 'shu_04_changban', line: 'Guan Yu kept the Huarong road shut against Cao Cao, and burned the robe' },
  caiyang_drums: { by: 'shu_03_longzhong', line: 'Guan Yu answered Zhang Fei at Gucheng with the head of Cai Yang, before the third drum' },
  trees_cut: { by: 'shu_03_longzhong', line: 'Liu Bei had a wood cut down, because it stood between him and Xu Shu\'s back' },
  third_visit: { by: 'shu_03_longzhong', line: 'Liu Bei stood in the yard at Longzhong until Zhuge Liang woke up' },
  luzhi_vouched: { by: 'shu_01_taoyuan', line: 'A letter from Lu Zhi: "You were not using it"' },
  book_burned: { by: 'shu_01_taoyuan', line: 'He burned the Book of Great Peace with the man who believed it' },
  seal_hung: { by: 'shu_01_taoyuan', line: 'He hung his first seal on an inspector\'s neck' },
  whip_held: { by: 'shu_01_taoyuan', line: 'He held the willow switch himself at Anxi' },
  xu_thrice: { by: 'shu_02_xuzhou', line: 'Liu Bei took Xu only at the third asking, from a dying man' },
  xu_first: { by: 'shu_02_xuzhou', line: 'Liu Bei took Xu the first time it was offered, because the people were kneeling in the street' },
  girdle_signed: { by: 'shu_02_xuzhou', line: 'Liu Bei was the seventh to sign the Emperor\'s letter in the belt' },
  plum_thunder: { by: 'shu_02_xuzhou', line: 'Liu Bei dropped his chopsticks over the plum wine, and blamed the thunder' },
  weiyan_trusted: { by: 'shu_05_luofeng', line: 'Liu Bei gave Wei Yan a horse, and never mind the bone at the back of his head' },
  weiyan_marked: { by: 'shu_05_luofeng', line: 'Zhuge Liang told Wei Yan to his face that he would turn on them one day' },
  stone_lied: { by: 'shu_05_luofeng', line: 'Liu Bei and Sun Quan cut the same stone, and told each other the same lie about it' },
  stone_told: { by: 'shu_05_luofeng', line: 'Liu Bei cut the stone at Ganlu, and told Sun Quan what he had asked it' },
  fields_returned: { by: 'shu_05_luofeng', line: 'Zhao Yun asked that the people of Chengdu should have their fields back, and they had them back' },
  xiang_cut: { by: 'shu_06_dingjun', line: 'Liu Bei cut Jing in half along the Xiang, and gave Sun Quan the eastern side' },
  xiang_put_off: { by: 'shu_06_dingjun', line: 'Liu Bei put Sun Quan off again, and Sun Quan took his half without asking' },
  wine_sent: { by: 'shu_06_dingjun', line: 'They sent Zhang Fei fifty jars of wine in front of the enemy, and he had thought of it himself' },
  wine_scolded: { by: 'shu_06_dingjun', line: 'Liu Bei wrote Zhang Fei a stern letter about his drinking, and Zhang Fei kept it' },
  mourned_xiahou: { by: 'shu_06_dingjun', line: 'Zhang Fei\'s wife buried her uncle Xiahou Yuan under Mount Dingjun' },
  returned_xiahou: { by: 'shu_06_dingjun', line: 'Liu Bei sent Xiahou Yuan home to Cao Cao, with his boots on' },
  zilong_gate: { by: 'shu_06_dingjun', line: 'Zhao Yun opened the gate of an empty camp, and stood in it by himself' },
  tiger_bowed: { by: 'shu_06_dingjun', line: 'Fei Shi told Guan Yu that he and the king were one man, and Guan Yu took the seal' },
  tiger_tassel: { by: 'shu_06_dingjun', line: 'Fei Shi asked Guan Yu who had cut the tassel off his helmet, and Guan Yu took the seal' },
  tiger_daughter: { by: 'shu_07_baidi', line: 'Guan Yu asked if a tiger\'s daughter was to marry the son of a dog' },
  zhao_begged: { by: 'shu_07_baidi', line: 'Zhao Yun begged on his knees for Wei, and not Wu, and was left behind with the grain' },
  zhao_heeded: { by: 'shu_07_baidi', line: 'Liu Bei went to Wu, and left Zhao Yun a third of the army, because he had asked' },
  fei_letter: { by: 'shu_07_baidi', line: '"Yes, Brother. From tomorrow." It was written on the back of a letter' },
  baidi_trust: { by: 'shu_07_baidi', line: '"If my son can be helped, help him. If he cannot, take it yourself."' },
  baidi_father: { by: 'shu_07_baidi', line: 'Liu Bei did not talk about thrones. He asked Zhuge Liang to be a father to a boy' },
};

// Night Talks: at most one lantern at a time, and one talk every TALK_GAP weeks.
export const TALK_GAP = 2;
