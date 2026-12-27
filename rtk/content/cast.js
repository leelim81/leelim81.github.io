// Officers who appear only in story chapters (the Wu and Shu paths, and the chapters of Wei that need them).
// A chapter takes one and says whose he is: { ...CAST.zumao, faction: 'sun', city: 'luyang', lv: 6 }.
// They are not in js/data.js, so Quick versus keeps the roster it was balanced with. In Warlords some of them serve
// nobody and can be found by a search (content/wanderers.js).
// Their faces are in assets/art/dialogue/cast-13 to cast-16, their arts at the end of js/arts.js.
const WU = { armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16' };
const SHU = { armor: '#2f8a4a', trim: '#d0b060', cloth: '#1c4a2a' };
const JING = { armor: '#3a8a8a', trim: '#c0a868', cloth: '#1c4a50' };
const WEI = { armor: '#2f6fd6', trim: '#d8b45a', cloth: '#1c3f7a' };
const YI = { armor: '#8a7a3a', trim: '#d8c070', cloth: '#4a3f1c' };
const G = (id, name, zh, war, lead, int, troops, special, look, quote) => ({
  id, name, zh, war, lead, int, troops,
  special: { name: special[0], zh: special[1], kind: special[2], power: special[3] },
  look: { body: 'male', skin: '#d9a77f', hair: '#1b1512', beard: 'short', helm: 'cap', weapon: 'sword', mount: 'horse', horse: '#6a4a30', cape: false, ...look }, quote,
});
const L = [
  // ───────── the house of Sun ─────────
  G('zumao', 'Zu Mao', '祖茂', 76, 66, 52, ['sword', 'cavalry'], ['The Red Headscarf', '赤幘誘敵', 'sweep', 1.0], { ...WU, helm: 'plume', weapon: 'twin', beard: 'goatee' }, "They will chase the red scarf, because it is my lord's. Good. Let them chase me."),
  G('zhuzhi', 'Zhu Zhi', '朱治', 68, 74, 72, ['spear', 'sword'], ['Steward of Wu', '吳郡安民', 'rally', 0.9], { ...WU, body: 'slim', helm: 'scholar', beard: 'goatee', mount: 'none' }, 'Win one county first. A whole house can be built upon it.'),
  G('zhangzhao', 'Zhang Zhao', '張昭', 34, 62, 92, ['archer', 'shield'], ['Remonstrance at the Gate', '閉門直諫', 'lightning', 0.95], { ...WU, body: 'old', helm: 'scholar', hair: '#9a9a9a', beard: 'full', weapon: 'fan', mount: 'none' }, 'I was asked to serve your house, my lord, not your temper.'),
  G('zhanghong', 'Zhang Hong', '張紘', 28, 58, 88, ['archer', 'shield'], ['Letter to the Capital', '上表許都', 'lightning', 0.9], { ...WU, body: 'old', helm: 'scholar', hair: '#c8c8c8', beard: 'long', weapon: 'fan', mount: 'none' }, 'A well-placed letter has taken more cities than a ladder.'),
  G('jiangqin', 'Jiang Qin', '蔣欽', 82, 76, 58, ['sword', 'archer'], ['River Wolves', '江狼夜襲', 'sweep', 1.05], { ...WU, helm: 'bandana', weapon: 'sword', mount: 'none', beard: 'goatee' }, 'I know every sandbank from Jiujiang to the sea.'),
  G('dongxi', 'Dong Xi', '董襲', 85, 70, 46, ['shield', 'sword'], ['Cut the Great Cable', '斷鎖破舟', 'quake', 1.1], { ...WU, body: 'big', helm: 'bandana', weapon: 'axe', mount: 'none', beard: 'full' }, 'Two suits of armour and one axe. Show me the cable, and I will cut it.'),
  G('lingcao', 'Ling Cao', '凌操', 82, 72, 48, ['sword', 'archer'], ['First Over the Side', '輕舟先登', 'pierce', 1.05], { ...WU, helm: 'plume', weapon: 'spear', beard: 'full', hair: '#8a8a8a' }, 'The first boat is mine. It always is.'),
  G('lingtong', 'Ling Tong', '凌統', 86, 78, 58, ['sword', 'cavalry'], ['Three Hundred at the Ford', '三百死士', 'sweep', 1.15], { ...WU, body: 'slim', helm: 'topknot', weapon: 'twin', beard: 'none', hair: '#4a2a1c' }, 'Get my lord over the river. I will be along.'),
  G('xusheng', 'Xu Sheng', '徐盛', 82, 84, 78, ['archer', 'shield'], ['The Painted Wall', '疑城百里', 'quake', 1.0], { ...WU, helm: 'bandana', weapon: 'bow', beard: 'none' }, 'It is only cloth and reeds. From across the river, it is a wall.'),
  G('dingfeng', 'Ding Feng', '丁奉', 84, 78, 60, ['sword', 'spear'], ['Short Blades in the Snow', '雪中奮短兵', 'pierce', 1.1], { ...WU, helm: 'plume', weapon: 'sword', mount: 'none', beard: 'full' }, 'Take off the armour. Keep the knives. It is snowing, and they are drunk.'),
  G('zhugejin', 'Zhuge Jin', '諸葛瑾', 38, 72, 82, ['archer', 'shield'], ['The Patient Envoy', '弘雅通好', 'rally', 0.9], { ...WU, body: 'slim', helm: 'scholar', weapon: 'fan', mount: 'none', beard: 'long' }, "My brother Zhuge Liang serves his lord, and I serve mine. We are both our father's sons."),
  G('panzhang', 'Pan Zhang', '潘璋', 80, 74, 52, ['sword', 'cavalry'], ['Market of Spoils', '軍市奪寶', 'sweep', 1.0], { ...WU, weapon: 'halberd', beard: 'goatee' }, 'A dead man has no use for a good horse.'),
  G('zhuran', 'Zhu Ran', '朱然', 76, 84, 72, ['archer', 'shield'], ['Fire on the Long Camp', '連營縱火', 'fire', 1.05], { ...WU, helm: 'plume', weapon: 'bow', beard: 'none' }, 'I have held a wall for half a year. I can wait for the wind.'),
  G('sunhuan', 'Sun Huan', '孫桓', 78, 80, 70, ['cavalry', 'spear'], ['Hold Yidao', '堅守夷道', 'pierce', 1.0], { ...WU, body: 'slim', helm: 'crown', weapon: 'spear', beard: 'none', hair: '#4a2a1c' }, 'Sun Jian was my great-uncle, and he never asked anyone for help. Neither will I.'),
  G('sufei', 'Su Fei', '蘇飛', 66, 68, 66, ['sword', 'archer'], ['A Door Left Open', '縱友渡江', 'sweep', 0.9], { ...JING, helm: 'bandana', weapon: 'sword', beard: 'goatee', mount: 'none' }, 'I cannot open the gate for you, Gan Ning. But I can look the other way.'),
  // ───────── the lords of the lower river, and Jing ─────────
  G('lugong', 'Lü Gong', '呂公', 71, 68, 74, ['archer', 'cavalry'], ['Stones on Mount Xian', '峴山亂石', 'quake', 1.0], { ...JING, helm: 'plume', weapon: 'bow', beard: 'goatee' }, 'Let him chase me. The hill will do the rest.'),
  G('liuyao', 'Liu Yao', '劉繇', 44, 60, 62, ['archer', 'shield'], ['Seal of Yang Province', '揚州牧印', 'rally', 0.8], { armor: '#6a7a9a', trim: '#b0bcd8', cloth: '#3a4460', helm: 'crown', body: 'old', hair: '#9a9a9a', beard: 'full', mount: 'none' }, 'I hold my office from the Son of Heaven. From whom do you hold yours?'),
  G('yanbaihu', 'Yan Baihu', '嚴白虎', 74, 62, 34, ['sword', 'spear'], ['The White Tiger of Wu', '白虎嘯聚', 'sweep', 1.0], { armor: '#a8a8a0', trim: '#e0e0d0', cloth: '#5a5a54', body: 'big', helm: 'bandana', weapon: 'axe', beard: 'full', hair: '#b0b0a8', mount: 'none' }, 'Young Sun Ce and I can share the land, half each. Is that not generous of me?'),
  G('wanglang', 'Wang Lang', '王朗', 40, 56, 80, ['archer', 'shield'], ['Letters of Kuaiji', '會稽檄文', 'lightning', 0.85], { armor: '#8a6a8a', trim: '#d0b8d0', cloth: '#4a3450', body: 'old', helm: 'scholar', hair: '#e0e0e0', beard: 'long', weapon: 'fan', mount: 'none' }, 'I hold this commandery for the Han. You will have to ask the Han for it.'),
  G('yuji', 'Yu Ji', '于吉', 40, 60, 94, ['taoist', 'shield'], ['Water of Healing', '符水濟世', 'lightning', 1.1], { armor: '#d8d4c4', trim: '#ffffff', cloth: '#b0ac9c', body: 'old', helm: 'none', hair: '#f0f0f0', beard: 'long', weapon: 'staff', mount: 'none', cape: true }, 'I have only given water to the thirsty. Why should you fear that?'),
  // ───────── Liu Bei's people ─────────
  G('sunqian', 'Sun Qian', '孫乾', 36, 58, 78, ['archer', 'shield'], ['The Ready Envoy', '應對如流', 'rally', 0.85], { ...SHU, body: 'slim', helm: 'scholar', weapon: 'fan', mount: 'none', beard: 'goatee' }, 'Give me a horse and a letter, my lord. I will find us a door.'),
  G('jianyong', 'Jian Yong', '簡雍', 38, 52, 78, ['archer', 'shield'], ['Feet on the Furniture', '箕踞談笑', 'rally', 0.85], { ...SHU, body: 'slim', helm: 'scholar', weapon: 'fan', mount: 'none', beard: 'goatee' }, 'I have known Liu Bei since he sold sandals. They were not very good sandals.'),
  G('luzhi', 'Lu Zhi', '盧植', 64, 88, 86, ['shield', 'archer'], ['The Teacher\'s Ring', '築圍鑿塹', 'arrows', 0.9], { ...SHU, armor: '#6a2430', trim: '#d4b25a', cloth: '#3a1a20', body: 'old', helm: 'cap', weapon: 'sword', mount: 'horse', hair: '#8a8478', beard: 'long' }, 'I have had two students who will be remembered. Neither of them ever finished an essay.'),
  G('yiji', 'Yi Ji', '伊籍', 30, 54, 80, ['archer', 'shield'], ['A Word Before the Leap', '的盧示警', 'lightning', 0.85], { ...SHU, body: 'slim', helm: 'scholar', weapon: 'fan', mount: 'none', beard: 'goatee' }, "They say that Liu Bei's horse will be the death of him. I say, beware of the man who asked him to dinner."),
  G('liuqi', 'Liu Qi', '劉琦', 38, 60, 66, ['archer', 'sword'], ['The Ladder Taken Away', '上樓去梯', 'rally', 0.8], { ...JING, body: 'slim', helm: 'topknot', weapon: 'sword', mount: 'none', beard: 'none' }, 'Up here no one can hear us, sir. Now will you tell me how to live?'),
  G('mengda', 'Meng Da', '孟達', 72, 74, 76, ['cavalry', 'sword'], ['The Fourth Coat', '反覆無常', 'sweep', 1.0], { ...SHU, weapon: 'sword', beard: 'goatee' }, 'A man may change his coat. It is changing it late that kills him.'),
  G('liufeng', 'Liu Feng', '劉封', 80, 74, 50, ['cavalry', 'spear'], ['The Adopted Son', '義子請戰', 'pierce', 1.05], { ...SHU, helm: 'plume', weapon: 'spear', beard: 'none' }, "I carry Liu Bei's name. I would like to have earned it."),
  G('maliang', 'Ma Liang', '馬良', 28, 62, 86, ['archer', 'shield'], ['White Eyebrows', '白眉最良', 'rally', 0.9], { ...SHU, body: 'slim', helm: 'scholar', weapon: 'fan', mount: 'none', beard: 'goatee' }, 'Seven hundred li of camps, my lord. I have drawn it. May I show the Chancellor?'),
  G('masu', 'Ma Su', '馬謖', 60, 66, 86, ['spear', 'archer'], ['Camp on the Heights', '登高據險', 'quake', 1.0], { ...SHU, body: 'slim', helm: 'topknot', weapon: 'sword', beard: 'goatee' }, 'From the heights we fall on them like split bamboo. It is in the book.'),
  G('wangping', 'Wang Ping', '王平', 80, 84, 72, ['shield', 'spear'], ['Drums at the Narrow Gate', '鳴鼓自守', 'quake', 1.05], { ...SHU, helm: 'plume', weapon: 'spear', beard: 'short' }, 'I can write ten characters. "Water" and "road" are two of them.'),
  G('guanxing', 'Guan Xing', '關興', 86, 76, 66, ['cavalry', 'sword'], ['My Father\'s Blade', '繼武青龍', 'sweep', 1.15], { ...SHU, helm: 'plume', weapon: 'glaive', beard: 'none' }, "My father's blade is too heavy for me yet. I will grow."),
  G('zhangbao2', 'Zhang Bao', '張苞', 87, 74, 48, ['cavalry', 'spear'], ["Zhang Fei's Son", '燕人之子', 'pierce', 1.15], { ...SHU, helm: 'bandana', weapon: 'spear', beard: 'none' }, 'My father could roar a bridge down. Listen!'),
  G('shamoke', 'Shamoke', '沙摩柯', 86, 70, 24, ['shield', 'archer'], ['Thorn Mace of Wuling', '鐵蒺藜骨朵', 'quake', 1.15], { armor: '#7a5a3a', trim: '#5ab0a0', cloth: '#4a3020', body: 'big', skin: '#b07a50', helm: 'horned', hair: '#6a6a60', beard: 'full', weapon: 'mace', mount: 'none' }, 'Your king gave us cloth and salt. Today we give him a mountain of heads.'),
  // ───────── the land of Shu before Liu Bei ─────────
  G('liuzhang', 'Liu Zhang', '劉璋', 28, 40, 44, ['shield', 'archer'], ['Gates Opened for the People', '開城為民', 'rally', 0.75], { ...YI, body: 'big', helm: 'scholar', beard: 'goatee', mount: 'none' }, 'Twenty years my house has ruled here, and I have given the people nothing. Open the gates.'),
  G('zhangren', 'Zhang Ren', '張任', 86, 86, 74, ['archer', 'spear'], ['Fallen Phoenix Slope', '落鳳坡伏弩', 'arrows', 1.15], { ...YI, helm: 'horned', weapon: 'bow', beard: 'goatee' }, 'A loyal minister does not serve a second lord. Loose at the white horse.'),
  G('yanyan', 'Yan Yan', '嚴顏', 83, 80, 68, ['archer', 'spear'], ['No Surrendering General', '斷頭將軍', 'pierce', 1.05], { ...YI, body: 'old', helm: 'horned', weapon: 'glaive', hair: '#c8c8c8', beard: 'full' }, 'There are generals in Ba who will lose their heads. There are none who will bow them.'),
  // ───────── Wei on the western front ─────────
  G('caozhen', 'Cao Zhen', '曹真', 80, 84, 70, ['cavalry', 'spear'], ['Shield of Guanzhong', '關中柱石', 'sweep', 1.05], { ...WEI, body: 'big', helm: 'horned', weapon: 'halberd', beard: 'goatee' }, 'If the soldiers go without, I go without. Now they have eaten, and so have I.'),
  G('haozhao', 'Hao Zhao', '郝昭', 80, 88, 76, ['shield', 'archer'], ['The Walls of Chencang', '陳倉鐵壁', 'quake', 1.15], { ...WEI, helm: 'plume', weapon: 'spear', beard: 'full', mount: 'none' }, 'I know you, sir. My arrows do not.'),
  G('guohuai', 'Guo Huai', '郭淮', 76, 86, 80, ['spear', 'cavalry'], ['The Second Guess', '料敵先據', 'arrows', 1.0], { ...WEI, helm: 'cap', weapon: 'spear', beard: 'full', hair: '#8a8a8a' }, 'He will strike the west to take the east. Send men to the east.'),
  // ───────── defined by the first chapter of Wei, and needed again ─────────
  { id: 'chengpu', name: 'Cheng Pu', zh: '程普', war: 79, lead: 82, int: 70, troops: ['spear', 'cavalry'], special: { name: 'Iron Spine Lance', zh: '鐵脊蛇矛', kind: 'pierce', power: 1.1 }, look: { body: 'old', skin: '#d9a77f', armor: '#d33a2c', trim: '#c9a14a', cloth: '#7a1c16', helm: 'plume', hair: '#9a9a9a', beard: 'full', weapon: 'spear', mount: 'horse', horse: '#5a3a22', cape: false, plume: '#e0302a' }, quote: 'The old guard of Changsha still bites!' },
  { id: 'handang', name: 'Han Dang', zh: '韓當', war: 76, lead: 72, int: 50, troops: ['archer', 'cavalry'], special: { name: 'Hail of Changsha', zh: '長沙箭雨', kind: 'arrows', power: 1.0 }, look: { body: 'male', skin: '#d9a77f', armor: '#d33a2c', trim: '#b8954a', cloth: '#7a1c16', helm: 'cap', hair: '#1b1512', beard: 'short', weapon: 'bow', mount: 'horse', horse: '#4a2f1a', cape: false, plume: '#e0302a' }, quote: 'Loose! Let none reach our lord!' },
  { id: 'zhaocen', name: 'Zhao Cen', zh: '趙岑', war: 62, lead: 58, int: 40, troops: ['spear', 'shield'], special: { name: 'Gatekeeper', zh: '關門', kind: 'quake', power: 0.8 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'cap', hair: '#1b1512', beard: 'goatee', weapon: 'spear', mount: 'none', cape: false }, quote: 'The gate will not open for you!' },
  { id: 'yangding', name: 'Yang Ding', zh: '楊定', war: 71, lead: 62, int: 34, troops: ['cavalry', 'sword'], special: { name: 'Xiliang Riders', zh: '西涼鐵騎', kind: 'stampede', power: 0.9 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'plume', hair: '#1b1512', beard: 'goatee', weapon: 'spear', mount: 'horse', horse: '#3a2a1a', cape: false, plume: '#cfa0f0' }, quote: 'The riders of Liang trample all before them!' },
  { id: 'duanwei', name: 'Duan Wei', zh: '段煨', war: 68, lead: 72, int: 62, troops: ['shield', 'archer'], special: { name: 'Granary Wall', zh: '倉壁', kind: 'quake', power: 0.85 }, look: { body: 'male', skin: '#d9a77f', armor: '#8a3fc2', trim: '#9a8a6a', cloth: '#3a1a52', helm: 'cap', hair: '#1b1512', beard: 'short', weapon: 'sword', mount: 'none', cape: false }, quote: 'Not one sack of grain leaves this granary!' },
  // the family: Lady Wu's brother, and Sun Jian's nephew
  { id: 'wujing', name: 'Wu Jing', zh: '吳景', war: 68, lead: 74, int: 62, troops: ['spear', 'shield'], special: { name: 'Danyang Levies', zh: '丹陽義兵', kind: 'rally', power: 0.95 }, look: { body: 'male', skin: '#e0ae84', ...WU, helm: 'cap', hair: '#2a1e16', beard: 'short', weapon: 'spear', mount: 'horse', horse: '#6b4a2e', cape: false }, quote: 'My sister married Sun Jian, the Tiger. I have been carrying his luggage ever since.' },
  { id: 'sunben', name: 'Sun Ben', zh: '孫賁', war: 70, lead: 70, int: 55, troops: ['cavalry', 'spear'], special: { name: 'Kinsman\'s Charge', zh: '宗室突騎', kind: 'pierce', power: 0.95 }, look: { body: 'male', skin: '#e3b48c', ...WU, helm: 'plume', hair: '#1a1410', beard: 'none', weapon: 'spear', mount: 'horse', horse: '#8a5a3a', cape: true }, quote: 'My uncle leads. I bring the rest of the family.' },
  { id: 'kuaiyue', name: 'Kuai Yue', zh: '蒯越', war: 36, lead: 68, int: 88, troops: ['archer', 'shield'], special: { name: 'Counsel of Jing', zh: '荊襄之謀', kind: 'tornado', power: 0.95 }, look: { body: 'male', skin: '#e3b48c', armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c', plume: '#e8a0d0', helm: 'scholar', hair: '#3a3028', beard: 'long', weapon: 'fan', mount: 'none', horse: '#6b4a2e', cape: true }, quote: 'Govern with kindness in peace, and with cunning in war.' },
  // ───────── more of the house of Sun, and the men it met on the way up the river ─────────
  G('chenwu', 'Chen Wu', '陳武', 82, 68, 40, ['sword', 'shield'], ['Yellow Face, Red Eyes', '黃臉赤睛', 'sweep', 1.05], { ...WU, body: 'big', helm: 'bandana', weapon: 'sword', beard: 'full', mount: 'none' }, 'You gave me ten riders, my lord. I have brought you fifty heads.'),
  G('zhangying', 'Zhang Ying', '張英', 68, 62, 38, ['archer', 'spear'], ['The Granary at Niuzhu', '牛渚屯糧', 'arrows', 0.95], { armor: '#6a7a9a', trim: '#b0bcd8', cloth: '#3a4460', helm: 'plume', weapon: 'spear', beard: 'full' }, 'Let young Sun Ce come. I have the river, the wall, and all the rice.'),
  // ───────── the Yellow Turbans, and those who marched against them ─────────
  G('zoujing', 'Zou Jing', '鄒靖', 66, 70, 58, ['spear', 'archer'], ['Colonel of You', '幽州校尉', 'rally', 0.85], { armor: '#5a6f9a', trim: '#c0c8d8', cloth: '#2f3f5e', helm: 'cap', weapon: 'spear', beard: 'none' }, 'I have three thousand men and fifty thousand rebels. Who are you three?'),
  G('chengyuanzhi', 'Cheng Yuanzhi', '程遠志', 72, 64, 30, ['sword', 'spear'], ['The Yellow Sky Rises', '黃天當立', 'sweep', 1.0], { armor: '#8a6a2a', trim: '#e8c040', cloth: '#c89a1c', helm: 'bandana', weapon: 'sword', beard: 'goatee' }, 'The blue sky is dead! Fifty thousand of us say so!'),
  G('dengmao', 'Deng Mao', '鄧茂', 68, 58, 24, ['spear', 'sword'], ['Yellow Scarf Rush', '黃巾突陣', 'pierce', 0.95], { armor: '#8a6a2a', trim: '#e8c040', cloth: '#c89a1c', body: 'old', helm: 'bandana', weapon: 'spear', hair: '#9a9a9a', beard: 'full' }, 'Ha! Who let the pig seller out of the market?'),
  // ───────── the five passes, and the man who came after ─────────
  G('kongxiu', 'Kong Xiu', '孔秀', 66, 62, 48, ['spear', 'shield'], ['Papers, at Dongling', '東嶺盤關', 'pierce', 0.95], { ...WEI, helm: 'cap', weapon: 'spear', beard: 'goatee' }, 'No paper, no pass. Leave the ladies here, and go and fetch one.'),
  G('hanfu2', 'Han Fu', '韓福', 58, 68, 60, ['archer', 'shield'], ['A Bow Behind the Gate', '洛陽暗箭', 'arrows', 1.0], { ...WEI, helm: 'topknot', weapon: 'bow', beard: 'goatee' }, 'If he comes with a letter, open. If he comes without one, aim for the arm.'),
  G('mengtan', 'Meng Tan', '孟坦', 70, 58, 44, ['cavalry', 'sword'], ['Bait and Turn', '詐敗引敵', 'sweep', 0.95], { ...WEI, helm: 'plume', weapon: 'sword', beard: 'none', plume: '#3a6ad0' }, 'I run, he chases, you shoot. What could be plainer?'),
  G('bianxi', 'Bian Xi', '卞喜', 72, 60, 50, ['sword', 'shield'], ['Two Hundred Axes at Dinner', '鎮國寺伏兵', 'quake', 1.0], { armor: '#6a5a2a', trim: '#d8b040', cloth: '#8a6a1c', helm: 'bandana', weapon: 'mace', beard: 'goatee' }, 'A cup of wine in the temple, General. The hangings? They are only hangings.'),
  G('wangzhi', 'Wang Zhi', '王植', 56, 64, 58, ['archer', 'spear'], ['A Torch for Every Man', '滎陽縱火', 'fire', 1.0], { ...WEI, helm: 'topknot', weapon: 'sword', beard: 'goatee' }, 'Give our guests the best house, and stack the firewood quietly.'),
  G('qinqi', 'Qin Qi', '秦琪', 74, 60, 32, ['cavalry', 'spear'], ['No Boats Today', '黃河渡口', 'pierce', 1.0], { armor: '#8a6a2a', trim: '#e0b850', cloth: '#6a4a14', body: 'big', helm: 'horned', weapon: 'halberd', beard: 'full' }, 'The men you met on this road could not fight. My uncle Cai Yang taught me how. Try me.'),
  G('caiyang', 'Cai Yang', '蔡陽', 78, 72, 42, ['cavalry', 'sword'], ['An Uncle\'s Quarrel', '尋仇古城', 'sweep', 1.05], { ...WEI, body: 'old', helm: 'cap', weapon: 'glaive', hair: '#b8b8b8', beard: 'short' }, "Guan Yu killed my sister's only son. He may beat his drum as long as he likes. I will not go home."),
  // ───────── the last generation of Shu ─────────
  G('wuyi', 'Wu Yi', '吳懿', 76, 78, 66, ['spear', 'cavalry'], ['Riders of Yangxi', '陽谿奇襲', 'stampede', 1.05], { ...SHU, helm: 'horned', weapon: 'spear', beard: 'goatee' }, 'I have served two lords in this valley. The valley did not move either time.'),
  G('liyan', 'Li Yan', '李嚴', 82, 80, 78, ['spear', 'cavalry'], ['Scales Under the Skin', '腹有鱗甲', 'sweep', 1.05], { ...SHU, helm: 'plume', weapon: 'halberd', beard: 'goatee', plume: '#c8a040' }, 'They say that I have scales on my belly. I say that they should not have got so close.'),
  G('huangquan', 'Huang Quan', '黃權', 66, 78, 84, ['shield', 'archer'], ['Shut the Passes', '閉境固守', 'quake', 1.0], { ...SHU, body: 'slim', helm: 'scholar', weapon: 'sword', beard: 'goatee' }, 'I told Liu Zhang not to let you in, my lord. Now I shall tell you the truth as well. It is the same duty.'),
  G('wuban', 'Wu Ban', '吳班', 74, 72, 54, ['sword', 'spear'], ['Stripped to the Waist', '解甲誘敵', 'sweep', 1.0], { ...SHU, helm: 'plume', weapon: 'sword', beard: 'none', plume: '#2a2a30' }, 'Take your armour off, lads, and lie down. It is not laziness. It is bait.'),
  G('fengxi', 'Feng Xi', '馮習', 72, 72, 48, ['spear', 'shield'], ['Forty Camps in the Shade', '連營林蔭', 'rally', 0.9], { ...SHU, helm: 'bandana', weapon: 'bow', beard: 'goatee' }, 'It is cool in the trees, and the water is near. The men have earned that.'),
  G('zhangnan', 'Zhang Nan', '張南', 73, 68, 46, ['cavalry', 'spear'], ['Vanguard of the Gorges', '峽口先鋒', 'pierce', 1.0], { ...SHU, helm: 'plume', weapon: 'spear', beard: 'none', plume: '#2f9a4a' }, 'Yiling is a small town with a boy in it. Give me ten days.'),
  G('chengji', 'Cheng Ji', '程畿', 70, 66, 74, ['spear', 'archer'], ['I Have Never Learned to Run', '江上死戰', 'pierce', 1.1], { ...SHU, body: 'old', helm: 'plume', weapon: 'halberd', hair: '#c0c0c0', beard: 'full', mount: 'none', plume: '#2f9a4a' }, 'In all my years with the army, I was never once taught how to run away.'),
  G('zhangni', 'Zhang Ni', '張嶷', 79, 78, 68, ['spear', 'archer'], ['Friend of the Southern Tribes', '蕩寇撫夷', 'sweep', 1.0], { ...SHU, helm: 'cap', weapon: 'spear', beard: 'short' }, 'Fifteen years I kept the south, and the south wept when I left. Few generals can say it.'),
  G('xiangchong', 'Xiang Chong', '向寵', 68, 80, 70, ['shield', 'spear'], ['The Camp That Did Not Burn', '營寨獨全', 'rally', 0.95], { ...SHU, helm: 'plume', weapon: 'spear', beard: 'none', plume: '#2a2a30' }, 'Everyone ran at Yiling. My camp walked.'),
  // ───────── Wei against Zhuge Liang ─────────
  G('xiahouba', 'Xiahou Ba', '夏侯霸', 82, 76, 58, ['cavalry', 'spear'], ['My Father\'s Mountain', '定軍舊恨', 'stampede', 1.1], { ...WEI, helm: 'plume', weapon: 'spear', beard: 'short', plume: '#3a3aa0' }, 'My father fell at Mount Dingjun. I know which way every road there runs.'),
  G('wangshuang', 'Wang Shuang', '王雙', 87, 66, 28, ['cavalry', 'shield'], ['Three Meteor Hammers', '流星錘', 'quake', 1.15], { ...WEI, armor: '#4a5a7a', body: 'big', helm: 'horned', weapon: 'glaive', beard: 'full' }, 'Sixty catties of blade, and three hammers in the sleeve. Which would you like first?'),
  G('simashi', 'Sima Shi', '司馬師', 72, 82, 84, ['cavalry', 'sword'], ['Three Thousand in the Alleys', '陰養死士', 'sweep', 1.05], { ...WEI, armor: '#6a4a8a', trim: '#d8c890', cloth: '#3a2a50', body: 'slim', helm: 'crown', weapon: 'sword', beard: 'none' }, 'My father taught me to wait. He did not say how long.'),
  G('simazhao', 'Sima Zhao', '司馬昭', 70, 80, 84, ['cavalry', 'archer'], ['A Heart Known in the Street', '路人皆知', 'arrows', 1.05], { ...WEI, armor: '#6a4a8a', trim: '#d8c890', cloth: '#3a2a50', helm: 'topknot', weapon: 'sword', beard: 'goatee' }, 'Every man in the road knows what I want. That saves a good deal of explaining.'),
];
export const CAST = Object.fromEntries(L.map((o) => [o.id, o]));

// People who speak and do not fight. A chapter lists those it needs: npcs: [who('sunquan_boy', 'sun')].
const N = {
  sunquan: ['Sun Quan', '孫權', { body: 'male', skin: '#e8bc94', hair: '#6a2a1a', beard: 'full', helm: 'crown', ...WU }],
  sunquan_boy: ['Sun Quan', '孫權', { body: 'slim', skin: '#e8bc94', hair: '#6a2a1a', beard: 'none', helm: 'topknot', ...WU }],
  huanjie: ['Huan Jie', '桓階', { body: 'slim', helm: 'scholar', beard: 'goatee' }],
  kuailiang: ['Kuai Liang', '蒯良', { body: 'slim', helm: 'scholar', beard: 'long', armor: '#8a3f72', trim: '#e0c080', cloth: '#4a1f3c' }],
  wuguotai: ['Lady Wu', '吳夫人', { body: 'female', helm: 'tiara', hair: '#7a7a7a', ...WU }],
  qiaoguolao: ['Elder Qiao', '喬國老', { body: 'old', helm: 'topknot', hair: '#c8c8c8', beard: 'long' }],
  xuke: ['Xu Gong\'s retainer', '許貢門客', { helm: 'bandana', beard: 'none' }],
  tongzi: ['The gate boy', '童子', { body: 'slim', skin: '#e8bc94', beard: 'none', helm: 'topknot' }],
  mifuren: ['Lady Mi', '糜夫人', { body: 'female', helm: 'tiara', ...SHU }],
  ganfuren: ['Lady Gan', '甘夫人', { body: 'female', helm: 'tiara', ...SHU }],
  jianyong: ['Jian Yong', '簡雍', { helm: 'scholar', beard: 'goatee', ...SHU }],
  liushan: ['Liu Shan', '劉禪', { body: 'big', helm: 'crown', beard: 'none', ...SHU }],
  luzhi: ['Lu Zhi', '盧植', { body: 'old', helm: 'scholar', beard: 'long' }],
  wangyun: ['Wang Yun', '王允', { body: 'old', helm: 'scholar', hair: '#e0e0e0', beard: 'long' }],
  xiandi: ['The Son of Heaven', '漢獻帝', { body: 'slim', helm: 'crown', beard: 'none' }],
  boshe: ['Lü Boshe', '呂伯奢', { body: 'old', helm: 'hood', hair: '#c8c8c8', beard: 'long' }],
  miheng: ['Mi Heng', '禰衡', { body: 'slim', helm: 'topknot', beard: 'none' }],
  kongrong: ['Kong Rong', '孔融', { helm: 'scholar', beard: 'full' }],
  dongcheng: ['Dong Cheng', '董承', { helm: 'scholar', beard: 'goatee' }],
  fanqiang: ['Fan Qiang', '范彊', { helm: 'plume', beard: 'goatee' }],
  huatuo: ['Hua Tuo', '華佗', { body: 'old', helm: 'topknot', hair: '#e8e8e8', beard: 'long', armor: '#7a8a6a', cloth: '#4a5a40' }],
  lvfan: ['Lü Fan', '呂範', { body: 'slim', helm: 'scholar', beard: 'goatee', ...WU }],
  xugong: ['Xu Gong', '許貢', { helm: 'scholar', beard: 'long' }],
  liuyan: ['Liu Yan', '劉焉', { body: 'old', helm: 'scholar', beard: 'long', ...SHU }],
  duyou: ['The inspector', '督郵', { body: 'big', helm: 'crown', beard: 'goatee' }],
  zhangshiping: ['Zhang Shiping', '張世平', { body: 'big', helm: 'scholar', beard: 'goatee' }],
  simahui: ['Sima Hui', '水鏡先生', { body: 'old', helm: 'topknot', hair: '#e0e0e0', beard: 'long' }],
  huangchengyan: ['Huang Chengyan', '黃承彥', { body: 'old', helm: 'hood', hair: '#c8c8c8', beard: 'long' }],
  puqing: ['The monk Pujing', '普淨', { body: 'big', helm: 'none', beard: 'none' }],
  huban: ['Hu Ban', '胡班', { helm: 'bandana', beard: 'none', ...WEI }],
  zhaofan: ['Zhao Fan', '趙範', { body: 'big', helm: 'scholar', beard: 'goatee' }],
  zhangsong: ['Zhang Song', '張松', { body: 'slim', helm: 'scholar', beard: 'none', armor: '#8a7a3a', trim: '#d8c070', cloth: '#4a3f1c' }],
  lihui: ['Li Hui', '李恢', { body: 'slim', helm: 'topknot', beard: 'goatee', ...SHU }],
  yangyi: ['Yang Yi', '楊儀', { body: 'slim', helm: 'scholar', beard: 'goatee', ...SHU }],
  feiyi: ['Fei Yi', '費禕', { body: 'slim', helm: 'scholar', beard: 'none', ...SHU }],
  jiangwan: ['Jiang Wan', '蔣琬', { helm: 'scholar', beard: 'goatee', ...SHU }],
  dongyun: ['Dong Yun', '董允', { body: 'slim', helm: 'topknot', beard: 'none', ...SHU }],
};
export const who = (id, faction = null, name = null) => ({ id, name: name || N[id][0], zh: N[id][1], faction, look: N[id][2] });

// Treasures that more than one chapter carries and js/data.js does not list. A chapter puts them in its `items`.
export const TREASURE = {
  gudingdao: { id: 'gudingdao', name: 'Guding Blade', zh: '古錠刀', stat: 'war', bonus: 6, desc: 'The Sun family\'s broad old blade, older than the dynasty it serves.' },
};
