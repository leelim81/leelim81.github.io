// The lesser treasures of the realm, where each is likely to turn up, and what is told when it is found (docs/GDD.md 9.3).
// The twenty great ones are in js/data.js ITEMS. Every one of these is from the histories, the novel, or the books on old
// swords and armour. `kind` is what an officer sees when it is put into their hands (js/gear.js kindOf: the words they say
// go by it), `mark` the character on its seal, `home` the towns of the Conquest map it belongs to.
// js/finds.js puts them into the towns; the Chinese is in content/zh/ui.js.
const T = (id, name, zh, mark, kind, stat, bonus, home, desc, tale) => ({ id, name, zh, mark, kind, stat, bonus, home: home.split(' '), desc, tale, lesser: true });

export const LESSER = [
  // ───────── blades and bows ─────────
  T('purplelightning', 'Purple Lightning', '紫電劍', '劍', 'weapon', 'war', 4, 'jianye wu', 'One of the six famous swords of the house of Sun.', 'It lay under a net in a fishing boat. The fisherman had been cutting bait with it.'),
  T('whiterainbow', 'White Rainbow', '白虹劍', '劍', 'weapon', 'war', 3, 'kuaiji wu', 'The second of the six swords of Sun. It is so bright that it is hard to look at.', 'A widow kept it wrapped in silk for thirty years. She wants it to be used again.'),
  T('hundredforge', 'Hundredfold Blade', '百辟刀', '刀', 'weapon', 'war', 4, 'ye xuchang', 'Steel folded a hundred times. Cao Cao had five of these made for his sons.', 'A smith says it took him three years, and that he will not make another.'),
  T('puyuan', 'Blade of Pu Yuan', '蒲元刀', '刀', 'weapon', 'war', 4, 'hanzhong jiange chengdu', 'Pu Yuan forged it. It cuts through a bamboo tube filled with iron beads.', 'The smith filled a bamboo tube with iron beads and cut it in half, to show what the blade can do.'),
  T('horsecutter', 'Horse-Cutting Sword', '斬馬劍', '劍', 'weapon', 'war', 3, 'luoyang changan hulao', 'A long sword from the palace workshops, made to bring down a horse and its rider.', 'It hung over the door of an old palace guard, who has nobody to leave it to.'),
  T('threepoint', 'Three-Pointed Blade', '三尖刀', '刀', 'weapon', 'war', 4, 'shouchun runan', 'Ji Ling fought Guan Yu for thirty rounds with this heavy three-pointed blade.', 'Your agents found it in an empty camp. It took two of them to carry it home.'),
  T('carvedbow', 'Carved Bow', '寶雕弓', '弓', 'weapon', 'war', 3, 'xuchang luoyang', "The emperor's hunting bow. Cao Cao once borrowed it, and did not give it back.", 'A servant carried it out of the palace the night the stables burned.'),
  T('twostonebow', 'Two-Stone Bow', '二石弓', '弓', 'weapon', 'war', 3, 'changsha guiyang', 'It takes the strength of two men to draw. Huang Zhong draws it alone.', 'It hung in a market with a prize for whoever could draw it. Nobody had, for years.'),
  T('thornmace', 'Iron Thorn Mace', '鐵蒺藜骨朵', '錘', 'weapon', 'war', 3, 'wuling lingling', 'A spiked iron club from the hills of Wuling, made for a giant.', 'A chief of the hill people gave it to your agents as a gift between friends.'),
  T('mountainaxe', 'Mountain Splitter', '開山大斧', '斧', 'weapon', 'war', 3, 'lingling guiyang runan', 'A great axe. Whoever carries it says that it is worth ten thousand men.', 'It was holding a farm gate shut. The farmer took a new gate for it, and was happy.'),
  T('flyingknives', 'Flying Knives', '飛刀', '刀', 'weapon', 'war', 3, 'jianning zangke yunnan', 'Five short knives on a belt. The riders of the south throw them, and do not miss.', 'An old woman of the south put all five into the same tree, and then sold them.'),
  // ───────── horses ─────────
  T('ferghana', 'Ferghana Bay', '大宛馬', '馬', 'horse', 'speed', 0.12, 'wuwei tianshui', 'A tall bay horse from the far west, where the best horses in the world are bred.', 'A caravan from the west had one horse that was not for sale, until they heard your name.'),
  T('flyinglightning', 'Flying Lightning', '爪黃飛電', '馬', 'horse', 'speed', 0.14, 'xuchang chenliu', 'White all over, with yellow hooves. Cao Cao rode it on parade.', 'It threw three grooms in one morning, and then ate an apple out of your agent\'s hand.'),
  T('jadelion', 'Jade Lion', '照夜玉獅子', '馬', 'horse', 'speed', 0.14, 'ji beiping', 'White from nose to tail. At night it looks like moonlight running.', 'Herdsmen had seen a white horse by the river at night. It took your agents six nights to catch it.'),
  T('steppehorse', 'Steppe Runner', '匈奴馬', '馬', 'horse', 'speed', 0.1, 'jinyang shangdang beiping', 'Small, rough-haired, and never tired. It was born on the northern plains.', 'A trader from the north lost it in a race, and laughed, because he had bet against himself.'),
  T('hillpony', 'Hill Horse of Dian', '滇馬', '馬', 'horse', 'speed', 0.08, 'yunnan jianning', 'A small horse from the southern hills. It keeps its feet where others fall.', 'It walked down a cliff path with a sack of salt on its back, and never slipped.'),
  // ───────── armour ─────────
  T('brightarmor', 'Bright Armour', '明光鎧', '甲', 'armour', 'hp', 70, 'ye luoyang', "Its polished plates throw the sun back into an enemy's eyes.", 'Children had found it in a dry well, and were using it as a mirror.'),
  T('blackarmor', 'Black Light Armour', '黑光鎧', '甲', 'armour', 'hp', 60, 'puyang shangdang', 'Black lacquer over good iron. By night nobody sees who wears it.', 'It stood in a temple, and people had been burning incense to it.'),
  T('ringmail', 'Ring Mail', '環鎖鎧', '甲', 'armour', 'hp', 50, 'tianshui changan', 'Thousands of small iron rings from the western road. A sword slides off them.', 'A trader from the west swore that it weighed no more than a shirt. It weighs as much as four.'),
  T('doubleplate', 'Double Plate', '兩當鎧', '甲', 'armour', 'hp', 40, 'nanpi wan runan', 'One plate in front, one behind, and nothing to slow the arms.', 'A retired captain sold it. The dent over the heart, he says, is why he lived to retire.'),
  T('sleevearmor', 'Sleeved Armour', '筒袖鎧', '甲', 'armour', 'hp', 60, 'chengdu zitong', 'Armour with sleeves of small iron plates. A strong crossbow cannot pierce it.', 'An armourer asked your agents to shoot at it. They did, and then they bought it.'),
  T('lionhelm', 'Lion Helm', '獅子盔', '盔', 'armour', 'hp', 40, 'wuwei tianshui', "A silver helmet in the shape of a lion's head, as the riders of Xiliang wear it.", 'It rolled out of a hay cart. Nobody in the village would say whose it was.'),
  // ───────── wine and medicine ─────────
  T('greenbag', 'Green Bag Book', '青囊書', '書', 'medicine', 'hp', 60, 'qiao guangling', 'The notes of the physician Hua Tuo on how to close a wound.', "A jailer's wife had saved it from the fire. She will take nothing for it but a promise to use it."),
  T('coldfever', 'Treatise on Cold Fever', '傷寒論', '書', 'medicine', 'hp', 40, 'changsha wan', 'Zhang Zhongjing wrote it after a fever took most of his family.', 'One village had lost nobody to the fever. This book was why, and they let your agents copy it.'),
  T('dukang', 'Du Kang Wine', '杜康酒', '酒', 'medicine', 'hp', 40, 'luoyang', 'Cao Cao wrote that nothing takes away sorrow except this wine.', 'Your agents tested one jar with great care. There are eleven left.'),
  T('ginseng', 'Liaodong Ginseng', '遼東人參', '參', 'medicine', 'hp', 40, 'beiping ji nanpi', 'A root from the cold forests of the far north-east. It puts strength back into tired bodies.', 'The digger had walked for forty days with it inside his coat, to keep it from the frost.'),
  // ───────── books ─────────
  T('threestrategies', 'Three Strategies', '三略', '書', 'book', 'int', 4, 'xiapi xiaopei', 'An old man on a bridge gave it to Zhang Liang, who won an empire for the house of Han.', 'An old man dropped his shoe in the road. An agent picked it up for him, and got this for his manners.'),
  T('sixsecrets', 'Six Secret Teachings', '六韜', '書', 'book', 'lead', 4, 'linzi beihai', 'What the old fisherman Jiang Ziya taught a king about winning a war.', 'A schoolmaster had taught children to read from it, and never told them it was about war.'),
  T('masterwu', 'Book of Master Wu', '吳子', '書', 'book', 'lead', 4, 'jiangling jinyang', 'Wu Qi ate the same food as his soldiers, and never lost a battle. He wrote down how.', "It was found in a soldier's grave, inside a clay jar, as dry as the day it was put there."),
  T('huainanzi', 'Book of Huainan', '淮南子', '書', 'book', 'int', 3, 'shouchun lujiang', 'A prince of Huainan kept many scholars at his table, and this is what they wrote.', 'It was in twenty-one rolls, in twenty-one houses. Your agents knocked on every door.'),
  T('zuoannals', 'Annals of Zuo', '左氏春秋', '書', 'book', 'int', 3, 'langya runan', 'The old history that Guan Yu reads at night, until the candle has burnt out.', 'A scholar lent it to your agents, and told them to take their time with it.'),
  T('hiddenstems', 'Hidden Stems Scroll', '遁甲天書', '書', 'book', 'int', 5, 'jiangzhou zitong', 'It came out of a stone wall on Mount Emei. It is said to teach how to walk on clouds.', 'A rock split in a storm, and this was inside. The monks were glad to see it go.'),
  T('starchart', 'Star Chart of Zhang Heng', '靈憲圖', '圖', 'book', 'int', 4, 'wan luoyang', 'Zhang Heng counted two and a half thousand stars, and drew each one of them.', 'It covered a hole in a roof. The farmer said the stars were better inside than out.'),
  T('whitefan', 'White Feather Fan', '白羽扇', '扇', 'token', 'int', 3, 'xiangyang', 'A fan of white crane feathers. The one who holds it seems to know something you do not.', 'A hermit put it down on the table, and said that he was going to be busy for some years.'),
  T('burnttail', 'Burnt-Tail Zither', '焦尾琴', '琴', 'token', 'int', 3, 'chenliu', "Cai Yong heard good wood singing in a cook's fire, and pulled it out in time.", 'One end of it is burnt black. The cook who sold it was still angry about the fire.'),
  T('ninestaff', 'Nine-Knot Staff', '九節杖', '杖', 'token', 'int', 3, 'julu', 'Zhang Jiao held it when he healed the sick, and half the country followed him.', 'An old believer had hidden it in his roof. He no longer believes, but he kept it dry.'),
  T('xianger', 'Book of the Heavenly Master', '老子想爾注', '書', 'book', 'int', 3, 'hanzhong', 'The holy book of the Five Pecks of Rice. It tells a ruler to be honest and to give food away.', 'A roadside inn had it on the wall, beside free rice for anyone who was hungry.'),
  T('parrotpoem', 'Rhapsody on a Parrot', '鸚鵡賦', '賦', 'book', 'int', 2, 'jiangxia', 'Mi Heng wrote it at a feast without lifting his brush. Soon after, he insulted his host.', 'A tavern used it to wrap fish. Only the last line smells of it.'),
  // ───────── what an army follows ─────────
  T('bronzesparrow', 'Bronze Sparrow', '銅雀', '雀', 'token', 'lead', 3, 'ye', 'It lay in the ground at Ye, and a light stood over the place at night.', 'Your agents dug where a light had been seen at night, and found this small bird.'),
  T('jadebelt', 'Jade Belt', '白玉帶', '帶', 'token', 'lead', 3, 'xuchang changan', 'A gift from an emperor. Somebody has opened the lining, and sewn it up again.', 'A tailor had it. He swore, twice, that he had never read what was sewn into the lining.'),
  T('bronzedrum', 'Bronze Drum', '銅鼓', '鼓', 'token', 'lead', 4, 'yunnan zangke jianning', 'When it is struck, the men of three valleys take up their spears.', 'Your agents struck it once to hear the sound, and had to explain themselves to three villages.'),
  T('brocaderobe', 'Shu Brocade Robe', '蜀錦袍', '袍', 'token', 'lead', 3, 'chengdu jiangzhou', 'A war robe of red brocade from the looms of Chengdu. Every soldier can see where it is.', 'The weaver had made it for a general who never came back to pay for it.'),
  T('southpearls', 'Pearls of the South Sea', '南海明珠', '珠', 'token', 'lead', 2, 'jiaozhi nanhai', 'Pearls that shine in the dark. The south has sent them to every court it wished to please.', 'A diver had kept the best of forty years, in a jar of rice.'),
  T('chenlinscroll', 'Call to Arms of Chen Lin', '討曹檄文', '檄', 'token', 'lead', 3, 'guangling nanpi', 'Chen Lin wrote it against Cao Cao, whose headache was gone by the time he had read it.', 'It was still nailed to a town gate, and people still stopped to read it.'),
];

// What the great ones are, and what is told when one is found.
export const GREAT = {
  redhare: ['horse', 'It was red from head to tail, and it had already bitten four buyers.'],
  dilu: ['horse', 'It was cheap. The seller said that its last two owners had bad luck, and would say no more.'],
  shadowrunner: ['horse', 'Your agents saw it cross a field, and then saw its shadow follow.'],
  skypiercer: ['weapon', 'It stood in the corner of a tavern. Nobody had ever been able to throw it out.'],
  greendragon: ['weapon', 'A smith had made it for a traveller with a very long beard, who never came back for it.'],
  serpentspear: ['weapon', 'A cook had been using it to reach the hooks on his ceiling.'],
  qinggang: ['weapon', 'It was in a rusty sheath. Your agent tried the edge on a rock, and now there are two rocks.'],
  yitian: ['weapon', 'It was sold as a plain old sword, by a man who was in a hurry to leave town.'],
  sevenstar: ['weapon', 'Seven stones shine in the handle. The seller had scratched at one of them, to see if it was glass.'],
  hexmark: ['weapon', 'It hummed in its box all the way home, and nobody slept near it.'],
  twinswords: ['weapon', 'Two swords in one sheath. The owner would not sell one without the other.'],
  artofwar: ['book', 'It was under the short leg of a table. The table has been given a brick.'],
  imperialseal: ['token', 'It lay at the bottom of a well, in a box, and one corner had been mended with gold.'],
  tigertally: ['token', 'Half a bronze tiger, bought from a child for a wooden one.'],
  mengde: ['book', 'Every page has notes in the margin, and some of the notes are about dinner.'],
  bookofpeace: ['book', 'An old man in a yellow scarf handed it over, and seemed to feel lighter without it.'],
  baguamirror: ['token', 'Whoever looks into it sees what is behind them.'],
  wineofvalor: ['medicine', 'The cup was poured for a hero, and it was still warm when he came back for it.'],
  rattanarmor: ['armour', 'It floated down a river. Arrows had bounced off it all the way.'],
  goldenarmor: ['armour', 'It had been made for a lord who grew too wide for it.'],
};
// what the chapters' own treasures are (content/scenarios)
export const KINDS = { gudingdao: 'weapon', twinhalberds: 'weapon', sunceshalberd: 'weapon', commandsword: 'weapon', coffin: 'token', taishicihelm: 'armour', jinfanbells: 'token', twocups: 'medicine', parasol: 'token' };

// The chapters' own treasures that are in Warlords as well (content/scenarios has them for the chapters).
export const FAMED = [
  { id: 'gudingdao', name: 'Guding Blade', zh: '古錠刀', stat: 'war', bonus: 6, desc: "Sun Jian's blade. He was the first over the wall with it in his hand." },
  { id: 'twinhalberds', name: 'Twin Iron Halberds', zh: '雙鐵戟', stat: 'war', bonus: 6, desc: 'Eighty jin of iron. Dian Wei swings one in each hand.' },
  { id: 'sunceshalberd', name: 'Short Halberd of Sun Ce', zh: '伯符短戟', stat: 'war', bonus: 4, desc: 'Sun Ce carries it on his back, and draws it when an enemy thinks that he has nothing left.' },
  { id: 'taishicihelm', name: 'Helmet of Taishi Ci', zh: '子義兜鍪', stat: 'lead', bonus: 4, desc: 'A plain iron helmet. Taishi Ci rode through a siege in it, twice in one day.' },
  { id: 'jinfanbells', name: 'Brocade Sail Bells', zh: '錦帆鈴', stat: 'war', bonus: 5, desc: 'The bells of Gan Ning. The whole river knew what it meant to hear them.' },
];
// In a chapter these belong to a man or a scene of the story: they stay with it, and no battle or search moves them.
export const STAYS = new Set(['redhare', 'dilu', 'shadowrunner', 'skypiercer', 'greendragon', 'serpentspear', 'qinggang', 'yitian', 'twinswords', 'imperialseal', 'bookofpeace', 'coffin']);

// ───────── Warlords ─────────
// Who begins with what. (The great names have what they are known for, and the houses come out about even: docs/GDD.md 9.3.)
export const HELD = {
  lubu: ['redhare', 'skypiercer'], guanyu: ['greendragon'], zhangfei: ['serpentspear'], liubei: ['twinswords'], zhugeliang: ['whitefan'],
  caocao: ['yitian'], dianwei: ['twinhalberds'], sunjian: ['gudingdao'], sunce: ['sunceshalberd'], ganning: ['jinfanbells'],
  dongzhuo: ['sevenstar'], yuanshao: ['goldenarmor'], zhangjiao: ['bookofpeace', 'ninestaff'], wutugu: ['rattanarmor'], zhurong: ['flyingknives'],
  yuanshu: ['imperialseal'], jiling: ['threepoint'], machao: ['lionhelm'], liubiao: ['dilu'], huangzhong: ['twostonebow'], xingdaorong: ['mountainaxe'],
  zhanglu: ['xianger'], taishici: ['taishicihelm'], zuoci: ['hiddenstems'], caiwenji: ['burnttail'],
};
