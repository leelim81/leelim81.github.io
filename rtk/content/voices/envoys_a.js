// What the officers of Wei say on an errand to another house, by night and by day (js/envoys.js; format and rules: docs/VOICES.md).
export default {
  caocao: {
    allyHear: [
      "@vslord:yuanshao Yuan Shao and I were friends as boys. He always made the plans, and I was always the one who got caught. What does he want this time?|我與袁紹自小相識。從前總是他出主意，闖了禍總是我挨罰。這回他又要什麼？",
      "@vslord:liubei Liu Bei tells everyone that he is poor and harmless. I have never met a more dangerous man. What is he after now, {who}?|劉備逢人便說自己勢單力薄，與世無爭。論危險，我見過的人誰也不及他。{who}，他這回圖什麼？",
      "@vslord:liubei,!vs:guanyu/zhangfei Did Liu Bei weep when he sent you, {who}? Tell me the truth. His tears have won him more towns than both his brothers' swords.|{who}，劉備差你來時，可曾落淚？從實說。他的眼淚，比他兩個兄弟的刀矛取下的城還多。",
      "@vslord:sunjian Sun Jian always charges first and thinks afterwards. I like that in a neighbour, so long as he is not charging at me. What does he want?|孫堅向來先衝進去，再想為什麼。只要衝的不是我，這樣的鄰居我倒喜歡。他要什麼？",
      "@vslord:sunjian,year>=191 When the lords joined against Dong Zhuo, most of them only feasted. Sun Jian and I went out and fought. For his sake I will listen.|當年諸侯會盟討董卓，旁人天天飲宴，出戰的只有我和孫堅。看他的面子，我聽你說。",
      "@vslord:dongzhuo,year>=190 I once went to Dong Zhuo's bedside with a knife, to kill him, and I only just got away. Now he wants to be my ally? This I must hear.|當年我懷刀到董卓榻前，要取他性命，險些走不脫。如今他倒要與我結盟？這話我得聽聽。",
      "@vslord:lubu,year>=190 Lu Bu swore to be a son to Ding Yuan, and then he killed him. Now he offers to swear friendship to me. What is his oath worth, {who}?|呂布拜丁原為義父，後來親手殺了他。如今又要與我立誓。{who}，他的誓言值多少？",
      "@vslord:zhangjiao I have fought your Yellow Turbans, {who}, and I found that most of them were hungry farmers. I have not forgotten it. Speak.|我與黃巾交過手，{who}。陣上一看，多是餓着肚子的農夫。這事我一直記着。你說罷。",
      "@vslord:menghuo My maps stop at the southern mountains, {who}, and your king lives beyond them. Tell me about his country first, and then what he wants.|我的地圖只畫到南方群山，{who}，你家大王住在山的那一頭。先說說那邊的風土，再說他要什麼。",
      "Every envoy tells me how honest his lord is, {who}. Tell me instead what yours is short of. Then we can talk about an alliance.|來使個個誇自家主公誠實。{who}，你只說你家主公眼下缺什麼，我們才好談結盟。",
      "My head is splitting, {who}. A really good speech has been known to cure it. Let us see whether yours is good enough.|我頭風又犯了，{who}。聽見精彩的話，往往便不痛了。看看你這番話，有沒有這個本事。",
    ],
    allyYes: [
      "@vslord:liubei Yes. Liu Bei as a friend is a worry, but at least I shall know where he is. As an enemy, he could be anywhere.|應了。與劉備做朋友，固然要提防，好歹曉得他人在哪裡。做了敵人，他便神出鬼沒了。",
      "@vslord:yuanshao Agreed. Yuan Shao may ride in front with the big banner, and tell everybody that he leads. I only want his army on my side.|好。袁紹愛打着大旗走在前頭，就讓他對人說，領頭的是他。我只要他的兵站在我這邊。",
      "@vslord:sunjian Sun Jian and I on the same side? Every other lord in the land will sleep badly tonight. Yes!|孫堅與我並肩？今夜天下諸侯都要睡不着了。好，就這麼定！",
      "@vslord:lubu,year>=190 Yes, I agree. Lu Bu may call me brother, if he likes, but not father. He has already killed one man whom he called father.|好，我應了。呂布叫我一聲兄弟便是，義父就免了。認他做義子的人，已有一個死在他手裡。",
      "@vslord:dongzhuo,year>=190 Agreed. Tell Dong Zhuo that I shall come to him with empty hands this time. Last time I brought a knife, and we both remember it.|行。告訴董卓，這回我空着兩手去見他。上回我帶了一把刀，彼此都還記得。",
      "@vslord:zhangjiao Agreed. Zhang Jiao may keep his Yellow Heaven. I only want to find land for the hungry men who follow him. A fed man does not rebel.|行。黃天之說，由他去講。我只要給跟着他挨餓的人找田種。人吃飽了，便不會造反。",
      "@vslord:menghuo Agreed. Tell Meng Huo that I shall never march into his forests. Half my men would fall ill before they saw an enemy. Let us be friends.|行。告訴孟獲，我絕不進他的山林。我的兵沒見着敵人，先要病倒一半。做朋友最好。",
      "@foe Yes. {who} and I may not agree on much, but we both have {foe} to deal with, and that is reason enough. Go home and say so.|應了。我與{who}未必事事合得來，可眼前都有{foe}要對付，這便夠了。回去照說罷。",
      "Yes. And write it short. In the long treaties, somebody was looking for the way out before the ink was dry.|應了。盟書寫短些。寫得長的，多半是落筆時便在找退路。",
    ],
    allyNo: [
      "@vslord:liubei No. I know Liu Bei. One day he is your guest, and has nothing. The next day he is gone, and so are your soldiers.|不成。劉備這人我清楚：今日兩手空空來你家做客，明日人走了，連你的兵也帶走了。",
      "@vslord:yuanshao No. Yuan Shao loves to make plans, and he can never choose one. The war would be lost before he had made up his mind to fight it.|不成。袁紹好謀無斷。等他打定主意出兵，仗早已輸了。",
      "@vslord:dongzhuo,year>=190 I sold everything that I had to raise an army against Dong Zhuo. I did not do it in order to shake his hand. No.|當年我散盡家財，招兵買馬，為的便是討伐董卓，不是為了同他握手言和。不成。",
      "@vslord:lubu No. Lu Bu is like a hunting hawk. While he is hungry, he serves you. Once he has eaten, he flies away. I will not feed him.|不成。呂布好比獵鷹，餓着才聽人使喚，餵飽了便飛走。我不餵他。",
      "@vslord:sunjian,year>=191 No. Sun Jian found the Imperial Seal in a well at Luoyang, and then swore to us all that he had not. I do not trust such a man's oath.|不成。孫堅在洛陽井中得了傳國玉璽，卻當眾發誓說沒有。這樣的人立的誓，我不信。",
      "@vslord:zhangjiao Zhang Jiao says that his charm water cures every illness. I had some brought to me, and drank it. It was water. No alliance.|張角說他的符水能治百病。我教人取來喝過，不過是清水。結盟一事，不成。",
      "@vslord:menghuo No. His land is forty days' march from mine. While I was away helping him, somebody would walk into my own cities.|不成。他那裡離我四十日路程。等我去幫了他再趕回來，自家城池早教人取了。",
      "@broke No. {who} has broken one alliance already. I have read that treaty too, and the fine promises in it are the same, word for word.|不成。{who}已毀過一回盟約。那份盟書我也看過，上頭的許諾，與這份一字不差。",
      "No. If I refuse today, {who} will be angry for a month. If I agreed, and broke my word later, {who} would hate me for life.|不成。今日我回絕，{who}不過氣上一月。今日應了，日後再反悔，便要記恨我一世。",
    ],
    allyEnd: [
      "@vslord:yuanshao Yuan Shao and I have been friends since we were boys. But only one of us can rule the north. Our alliance is over.|我與袁紹自小是朋友。可北方只容得下一個主人。盟約到此為止。",
      "@vslord:liubei My alliance with Liu Bei is over. Send him the letter by our fastest horse. I want to attack before he has dried his tears.|與劉備的盟約到此為止。挑最快的馬送信去。不等他擦乾眼淚，我的兵就要到了。",
      "@vslord:lubu My alliance with Lu Bu is over. He was going to turn on me sooner or later, and I do not care to wait for the knife.|與呂布的盟約就此作罷。他遲早要翻臉，我可不願等着他動刀。",
      "@vslord:sunjian Tell Sun Jian to his face, and in daylight, that our alliance is over. He is a brave man. I will not attack him in his sleep.|光天化日，當面去告訴孫堅：盟約作廢。他是條好漢，我不趁他睡着動手。",
      "@vslord:dongzhuo I have slept badly ever since I made friends with Dong Zhuo. People had begun to say that I was like him. The alliance is over.|自從與董卓結盟，我夜夜睡不好。外頭已有人說，我同他是一路人。這盟約，作廢罷。",
      "Better that I betray {who} than that {who} betrays me. I said such a thing once, and people have never forgiven it. Tear up the treaty.|寧教我負{who}，休教{who}負我。這類話我說過一回，至今有人罵。把盟約撕了。",
    ],
    allyHurt: [
      "@vslord:yuanshao So Yuan Shao has left our alliance? For once in his life he has made up his mind. Saddle the horses, before he changes it.|袁紹背盟了？他這輩子總算拿定了一回主意。快備馬，別等他又改了。",
      "@vslord:liubei Liu Bei says that it breaks his heart to leave our alliance. I believe him. It always breaks his heart, and he always does it. My horse!|劉備說，背盟一事，他心如刀割。我信。他回回心如刀割，回回照做不誤。備馬！",
      "@vslord:lubu Lu Bu has broken his word already? I had wagered that he would keep it until the harvest. I have lost my money. Saddle the horses!|呂布這就背盟了？我還同人打賭，說他撐得到秋收。這下輸了。備馬！",
      "@vslord:sunjian Sun Jian sent a man to tell me to my face that our alliance is over. I respect him for that. I shall still burn his boats.|孫堅教人當面告訴我：盟約作罷。衝這一點，我敬他。他的船，我還是要燒。",
      "Ha! So {who} has broken our treaty! Good. Turn the thing over, somebody. I can draw my plan of attack on the back of it.|哈！{who}背盟了？好！把那盟書翻過來，背面正好給我畫進兵的圖。",
    ],
    spyLost: [
      "@vs:xunyu Xun Yu has left me. He never wanted gold. He wanted me to serve the Han, and I kept him waiting for years. Touch nothing on his desk.|荀彧走了。他不圖金銀，只盼我一心扶漢，我卻教他空等了這些年。他的書案，誰也別動。",
      "@vs:dianwei Dian Wei did not leave me for money. He stood at my door all night in the snow, and never asked for anything. What did I do to him?|典韋不是為了錢走的。大雪天裡，他替我守門守到天亮，從沒要過什麼。我究竟哪裡虧待了他？",
      "@vs:guojia Guo Jia has gone over to {their}? Then {their} will know my plans for next month before I have thought of them myself.|郭嘉投了{their}？我下個月打什麼主意，我自己還沒想出來，{their}便先曉得了。",
      "@vs:xuchu Xu Chu has left me too? I always thought that I was brave. I see now that I had Xu Chu standing behind me.|許褚也走了？這些年我自以為膽子大。如今才曉得，是因為有他站在我身後。",
      "@vslord:liubei {who} has gone to Liu Bei! I offer men rank and gold. He offers them his tears and a bowl of rice, and they go to him. How does he do it?|{who}投了劉備！我給的是官爵金銀，他給的是一碗飯、兩行淚，人偏往他那裡跑。他究竟憑什麼？",
      "@vslord:yuanshao So Yuan Shao has taken {who} from me. He was the same as a boy. He wants whatever I have, and never knows what to do with it.|{who}教袁紹挖走了。他從小便是這樣，見我有什麼好的，就要弄了去，弄去了又不會用。",
      "Let nobody give chase. Each to his own lord. ...How did {their} know that {who} was unhappy, and not I?|誰也別追，人各有主。……{who}心裡不痛快，{their}曉得，我怎麼不曉得？",
    ],
    spyTrap: [
      "@vslord:sunquan,year>=213 So Sun Quan sends his people by night now! He is learning. Pour {who} a cup of wine, and then bring the ropes.|孫權也學會夜裡派人來了！有長進。給{who}斟杯酒，再拿繩子來綁上。",
      "I have told everyone that I kill men in my sleep, so that nobody comes near me. You are lucky, {who}. I was awake. Tie up our guest.|我早放話說夢中好殺人，好教人夜裡別靠近。{who}，算你走運，我今夜還沒睡。綁了。",
    ],
  },

  xiahoudun: {
    spyGo: [
      "@lord:caocao You want me to go and whisper, Mengde? Me? Very well, I shall talk to {who}. If all {city} wakes up, you will know that I tried.|孟德，你教我去說悄悄話？我？……好罷，我去勸{who}。若把{city}滿城都吵醒了，也算我盡了力。",
      "I am to win {who} over with words, my lord, and not with my fists. I shall remember. I only hope that nobody makes me angry.|對{who}只動口，不動手。記下了，主公。只盼到時別惹我發火。",
    ],
    spyAsk: [
      "I am no good at creeping about, {who}. I knocked over a jar in your yard, and nobody came to look. Sit down. I want to talk to you.|我這人不會躡手躡腳，{who}。在你院裡踢翻了一個罈子，居然沒人來看。坐下，我有話同你說。",
      "@vs:guanyu They told me to be civil to you, Yunchang. I practised on my horse all the way here. Sit down, and hear me out.|雲長，他們教我對你客氣些，我一路上對着馬練過了。坐下，聽我把話說完。",
      "@vslord:lubu You are wasted on Lu Bu, {who}. He listens to nobody, and one day you will die for it. I have come to offer you a better lord.|{who}，你一身本事，跟着呂布是糟蹋了。他誰的話也不聽，早晚連累你送命。我來請你換個主公。",
    ],
    spyHear: [
      "My teacher told me to let a man finish before I lose my temper. So finish quickly, {who}. I can feel it going already.|先生教過我，先聽人把話說完，再發脾氣。{who}，你快說，我這火已經上來了。",
      "@year>=195 Once some men came to surrender to me, and then held a knife to my throat. Keep your hands where I can see them, {who}, and talk.|從前有人來向我詐降，一轉眼刀便架在我脖子上。{who}，手放在我看得見的地方，說罷。",
      "@vslord:caocao Cao Cao and I are cousins, and now we stand on different sides. What has he told you to say to me, {who}?|曹操與我是同族兄弟，如今卻各為其主。{who}，他教你來同我說什麼？",
      "You have until I finish this cup of wine, {who}. It is a small cup, and I am thirsty. Say why you came.|{who}，等我喝完這杯酒，你就得說完。杯子小，我又渴。快說，來做什麼？",
    ],
    spyPitch: [
      "I can't make speeches. With us, the officers eat what the men eat, and go in first, and nobody is left behind. That's why you should come.|我不會說漂亮話。我們那邊，將官與士卒吃一鍋飯，衝鋒在前，受傷的一個不丟下。你該來。",
      "@lord:caocao I was covered in mud from the road, and my lord still made me sit beside him in his own carriage. Would {their} do that for you?|我一身泥水，主公照樣拉我上他的車，並肩同坐。換了{their}，肯這樣待你麼？",
      "@unhappy They are wasting you here, {who}. They have not given you one thing worth doing this year. With us you would be too busy to be unhappy.|他們在這裡白白閒着你，{who}，今年一件像樣的差使也沒給過你。跟我走，包你忙得沒空生悶氣。",
      "@great When my lord walks through the camp, every man stands up, and nobody has to tell him to. Have you ever seen that here, {who}?|我主公走進營裡，不用人喊，個個都站起來。{who}，你在這裡可見過這樣的事？",
    ],
    spyJoin: [
      "@vslord:caocao Cao Cao has sent for me at last? He took his time. Come. I know the way to him, even in the dark.|孟德總算派人來叫我了？教我好等。走，去他那裡的路，我摸黑也認得。",
      "I have heard enough, {who}. You talk straight, and nobody here does. I am coming with you. Now walk in front, and keep quiet.|夠了，{who}。你說話直，這裡沒人這樣。我跟你們走。你在前頭帶路，別出聲。",
    ],
    spyNo: [
      "When I was fourteen, a man insulted my teacher, and I killed him for it. You ask me to betray my lord, {who}? No. Go, while I let you.|我十四歲那年，有人辱我老師，我一刀殺了他。{who}，你竟教我背主？不成。趁我沒動手，走罷。",
      "@vslord:caocao Not even for Cao Cao. I gave my word to the lord I serve here. If I broke it, Cao Cao himself would never trust me again.|孟德也不成。我既許了這裡的主公，若是毀諾，往後連孟德也不會信我。",
      "@vslord:lubu,year>=190 Lu Bu killed the man he called father, for the sake of a famous horse. I will not serve a man like that, {who}. No.|呂布為了一匹好馬，殺了自己的義父。這樣的人，我不侍奉。{who}，不成。",
      "@vslord:lubu,year>=195 Lu Bu's men once pretended to surrender to me, and then put a knife to my throat. I learned my lesson, {who}. No. There is the door.|呂布的人從前向我詐降，刀都架到我脖子上了。這虧我吃過一回。{who}，不成，門在那邊。",
      "@vslord:dongzhuo Serve Dong Zhuo? I have seen what his soldiers leave of a village, {who}. I would rather starve. No.|侍奉董卓？他的兵過處，村子剩下什麼樣，我見過。{who}，我寧可餓死也不去。",
    ],
    spyTrap: [
      "I knew that you would come, {who}, so I slept all afternoon. You are tired, and I am not. Do not try to run.|我料到你要來，{who}，特意睡了一下午。你乏了，我可精神得很。別想跑。",
      "@vslord:sunquan,year>=213 Your boots are wet with river water, {who}, and nobody in this town has been near the river. You are Sun Quan's spy. Sit down.|{who}，你靴子上全是江水，城裡今日可沒人下過江。你是孫權的細作。坐下。",
    ],
    spyCaught: ["All right, you have me. Let go of my arms. I came here on my own feet, and I can walk to your prison on them too.|行，算你們拿住我了。鬆手。我是自己走來的，牢裡也自己走去。"],
    spyCell: ["I said that I was no good at secret work, {lord}, and now you have seen it too. Lock the door. I have nothing to tell you.|我早說過，這種暗地裡的差使我做不來。{lord}，如今你也看見了。關門罷，我沒什麼可說的。"],
    spyLetter: ["{lord}: I have gone to serve another. My pay is in the box, every coin of it. I could not bring myself to tell you to your face. Xiahou Dun.|{lord}：我另投他人了。俸祿都在匣裡，一文沒動。這話當面我說不出口，只好留信。夏侯惇。"],
    allyGo: ["@lord:caocao,vslord:sunquan,year>=219 You want me to ask Sun Quan for help, my lord? I have fought him across that river for ten years. Very well. I shall try not to shout.|要我去求孫權相助？主公，我隔着江同他打了十年。……好罷，我儘量不嚷。"],
    allyAsk: ["@vs:sunquan,year>=219 You know me, Lord Sun. I have camped across the river from you for years, waiting to fight you. Today I have come to ask for an alliance.|吳侯認得我。這些年我在江對岸紮營，等着與你開戰。今日過江來，卻是為了結盟。"],
    allyPitch: ["@vs:sunquan,year>=219 You asked Guan Yu for his daughter, to marry your son, and he called the boy a dog. I would not forgive that, Lord Sun. Fight him with us.|吳侯替兒子向關羽求親，他竟罵令郎是犬子。換了我，絕嚥不下這口氣。與我們一道打他罷。"],
  },

  dianwei: {
    spyGo: [
      "You want me to go and talk to {who}, my lord? I'll go. But tell me who guards your door while I'm away, or I don't move.|主公要我去勸{who}？我去。可我不在時誰給你守門？說出個名字來，不然我不走。",
      "@with:xuchu Xu Chu will guard your door while I'm gone, my lord. I left him two suppers, so he'll stay awake. Now I'll go and talk to {who}.|我不在，主公的門由許褚守。我給他留了兩份飯，他吃着就不會睡。我這就去勸{who}。",
    ],
    spyAsk: [
      "I'm Dian Wei. I'm not going to hit anybody. I was told to say that first.|我是典韋。我不打人。他們教我先說這一句。",
      "I left my halberds with your guard, {who}, so you'd know I came to talk. He can't lift them. He's still trying. Can I sit?|雙戟我交給你的衛士了，{who}，好教你曉得我是來說話的。他抬不動，還在抬。我能坐麼？",
      "@vs:xuchu Big man. You guard a good door, but it's the wrong one. Come and guard my lord's door with me. There's room for two.|大個子，你門守得好，可惜守錯了人家。來跟我一道守我主公的門，站得下兩個。",
      "@vslord:lubu You guard Lu Bu's back, {who}, and he still doesn't trust you. He keeps looking round. I've come to tell you about a lord who doesn't.|你替呂布守着後背，{who}，他還信不過你，老是回頭看。我來跟你說一個不回頭看的主公。",
      "@vslord:dongzhuo Dong Zhuo needs three hundred guards at his door, {who}, because everybody hates him. My lord only needs me. Come and see why.|董卓門口要站三百衛士，{who}，因為人人恨他。我主公門口只要我一個。你來看看，就懂了。",
    ],
    spyHear: [
      "Stop there. Say it from there. ...You can come one step nearer if it's good.|站住，就站那兒說。……說得好，許你近一步。",
      "@vslord:caocao Cao Cao sent you? Who guards his door when he sleeps? ...Is he any good? ...All right. Say what you came to say.|曹公差你來的？他睡了，誰給他守門？……那人行不行？……好，有話你說。",
      "@lord:caocao My lord's asleep, two rooms off. So you talk quiet, {who}, and I'll listen quiet.|主公睡了，隔着兩間屋。你小聲說，{who}，我也小聲聽。",
    ],
    spyPitch: [
      "I don't know about great matters. But my lord knows every one of us by name, and what we like to eat. Does yours know that about you?|天下大事我不懂。我主公叫得出我們每個人的名字，連愛吃什麼都記得。你主公記得麼？",
      "@lord:caocao When we lose a battle, my lord laughs, and then he counts us, to see who's missing. If you came, he'd count you too. That's why I stay.|打了敗仗，主公照樣笑。笑完了，便一個一個數我們，看少了誰。你來了，他也會數你。",
      "@mate {friend} is with us now, and sleeps well at night. I know, because I'm the one on guard. You'd sleep well with us too.|{friend}如今在我們那邊，夜裡睡得踏實。我曉得，因為守夜的是我。你來了，也睡得踏實。",
      "@fall This is your lord's last town, {who}. When it falls, you'll die in the gate, and it won't save anybody. Don't do that. Come with me.|你主公就剩這一座城了，{who}。城一破，你死在門口，誰也救不了。別這樣，跟我走。",
    ],
    spyJoin: [
      "@vslord:caocao Cao Cao asked for me by name? Nobody here ever did. I'll come. Get on my back. I walk faster than you.|曹公點名要我？這裡從沒人點過我的名。我去。上來，我背你走，快些。",
      "@unhappy I asked my lord if I could guard his door. He said he had dogs for that. So I'm coming with you. Does your lord need a guard?|我說要替主公守門，他說守門有狗就夠了。我跟你走。你家主公缺不缺守門的？",
      "All right, I'll come. But I won't leave my lord's door open behind me. Let me bolt it first, and then I'm your man.|行，我跟你們走。可我不能走了讓主公的門敞着。容我先把門閂好，回來就是你們的人。",
    ],
    spyNo: [
      "@lord:caocao No. My lord has bad dreams. He wakes up and asks who's there, and somebody has to say, it's me, Dian Wei, go back to sleep.|不去。主公夜裡常做惡夢，醒來便問：誰在那兒？總得有個人應他：是我，典韋，睡罷。",
      "@gold No. I don't guard my lord for gold. And you've put it down in the doorway, where I stand. Take it away.|不去。我替主公守門，不是為了金子。你還把它擱在門口，那是我站的地方。拿走。",
      "@there:hucheer No. You've got Hu Che'er over there, and he keeps looking at my halberds. I don't trust a man who looks like that at another man's weapons.|不去。胡車兒在你們那邊，他老盯着我的雙戟看。盯着別人兵器看的人，我信不過。",
      "No. You want a man who'd leave his lord in the middle of the night. If I did that, how would you ever trust me at your door?|不去。你們要我半夜丟下主公走人。這種事我做得出來，你們還敢教我守門麼？",
      "@vslord:dongzhuo No. When Dong Zhuo is angry, he throws things at his own guards. If he threw one at me, I'd throw it back.|不去。董卓一發火，就拿東西砸自己的衛士。他敢砸我，我就砸回去。",
    ],
    spyTrap: [
      "I was at the door all night, {who}, and you didn't come past me. So you climbed in. Friends don't climb in. Don't move.|我在門口守了一夜，{who}，沒見你進來。那你是翻牆進來的。翻牆的不是朋友。別動。",
      "@vs:xuchu Caught you, big man. Sit down. There's pork, and there's rope. You can eat first. Then I have to tie you up.|逮着你了，大個子。坐下。有豬肉，也有繩子。你先吃，吃完了我得綁你。",
      "@vslord:liubei,!vs:guanyu/zhangfei Got you, {who}. Now where are Liu Bei's two brothers? If he sends one man, those two are never far away. I'll look behind the door.|逮着了，{who}。劉備那兩個兄弟呢？他派了你來，那兩個多半也在左近。我看看門後頭。",
    ],
    spyCaught: ["You've got me. Somebody tell my lord I'm not hurt. He'll ask that first, before he asks if it worked.|算你們拿住我了。給主公捎句話，說我沒傷着。成不成他不急，頭一句準問這個。"],
    spyCell: [
      "They taught me ten words to say, {lord}. I'd said them all when your men came in. So I've nothing left to tell you.|他們教了我十來個字的話，{lord}。你的人進來時，我剛好說完。再問，我也沒有了。",
      "@vs:caocao I'm your prisoner, Lord Cao, and I'm all right. But that guard on your left has gone to sleep. Don't let him do that.|曹公，我如今是你的犯人，我好得很。可你左邊那個衛士睡着了。這可不行。",
    ],
    spyLetter: [
      "@lord:caocao,with:xuchu My lord: I have gone. Xu Chu will guard your door now. Feed him at midnight. I couldn't say this to your face. Dian Wei.|主公：我走了。往後由許褚給你守門，半夜要給他添頓飯。這話我當面說不出口。典韋。",
      "{lord}: I've gone to another lord. Your north window doesn't shut, so put a man there. I can't guard you any more. Dian Wei.|{lord}：我投別人去了。你北面那扇窗關不嚴，派個人守着。往後我護不了你了。典韋。",
    ],
    allyAsk: [
      "My lord wants an alliance with you, {who}. If you say yes, good. If you trick him, I'll come back here by myself. That's all.|我主公想同你結盟，{who}。你答應，最好。你若是騙他，我一個人再來一趟。說完了。",
      "@vs:caocao You're shorter than I thought, Lord Cao. That's good. Your guards can see over you. ...Oh. My lord wants an alliance.|曹公，你比我想的矮。……挺好，衛士站在後頭，看得見前面。……對了，我主公要同你結盟。",
    ],
  },

  caopi: {
    spyGo: [
      "@lord:caocao When you want a poem, Father, you send for my brother. When you want somebody bought, you send for me. Very well. I shall bring you {who}.|要作詩，父親便叫弟弟；要收買人，便叫孩兒。也好，孩兒去把{who}帶回來。",
      "I shall go to {who} in a plain robe, and say my name only at the right moment. Anybody is flattered when Cao Pi comes in person.|我穿一身布衣去見{who}，到緊要處才報出姓名。曹丕親自登門，誰不受寵若驚？",
    ],
    spyAsk: [
      "I came up by the servants' stair, {who}, for the first time in my life. You will see from that how much we want you. May I sit down?|我平生頭一回走下人的樓梯，{who}。單憑這個，你便該曉得我們多麼看重你。容我坐下說？",
      "Put out two of those lamps, {who}. The whole street can see that you have a visitor, and I should like us both to live through the night.|熄掉兩盞燈，{who}。燈火這樣亮，滿街都看得見你有客。我還想你我都活過今夜。",
      "@vs:zhenji I had a fine speech ready when I climbed your wall. Then I saw you by this lamp, and forgot all but the last line. Come away with me.|翻牆之時，我備好了一篇說辭。燈下見了你，全忘了，只記得最後一句：跟我走罷。",
      "@vs:simayi I hear that you are ill again, Zhongda. You are always ill when you dislike your work. Would a better post, on our side, cure you?|仲達，聽說你又病了。差使不合心意，你便生病。到我們那邊換個好差使，病可會好？",
    ],
    spyHear: [
      "I was in the middle of a poem, {who}, and you have driven the last line out of my head. What you have to say had better be worth it.|{who}，我一首詩正寫到末句，教你一攪，全忘了。你要說的話，最好抵得過它。",
      "@vslord:caocao My father sent you, {who}? He never could tell me to my face that he wanted me at his side. He always sends somebody. Well, go on.|{who}，是父親教你來的？他想要我在身邊，從來不肯當面對我講，總是差人來說。罷了，你說。",
      "@there:zhenji Lady Zhen is on your side now, {who}. Is she well? Does she still play in the evenings? ...Never mind. Say what you came to say.|甄氏如今在你們那邊，{who}。她可好？晚上還撫琴麼？……不說這個。你的來意，說罷。",
    ],
    spyPitch: [
      "Life is short, {who}, and rank ends at the grave. Only what is written lasts. Serve with us, and I shall write your story myself.|年壽有時而盡，榮樂止乎其身，唯文章傳之不朽。{who}，來我們這邊，我親筆為你作傳。",
      "@great Say the name of {lord} in any inn, {who}, and they bring out the best wine. Then say {their}, and see what they pour you.|{who}，隨便走進哪家酒肆，提起{lord}，店家便捧上好酒。再提{their}，看他倒什麼給你。",
      "@grudge I know how it is to smile at a table and forgive nothing. {their} has wronged you, {who}. Why go on dining with the one who did it?|席上陪着笑，心裡一件也沒忘，這滋味我懂。{their}虧待過你，{who}，何必還與仇人同席？",
      "@gold Do count the gold, {who}. People always say that they need not, and do it when I look away. There will be as much again when you join us.|金子只管點，{who}。人人都說不必，我一轉頭便數起來了。你過來之後，還有一份。",
    ],
    spyJoin: [
      "@vslord:caocao I will come. But this is not treason, {who}. I am going home to my father. If he asks, say that you had to beg me half the night.|我跟你走。可這不叫背主，{who}，這叫回家。父親若問起，就說你苦勸了我大半夜。",
      "@there:zhenji I have written four poems this week, {who}, and Lady Zhen is in every one of them. She is on your side. So I am coming with you.|這幾日我寫了四首詩，{who}，首首都是寫甄氏。她在你們那邊，那我便跟你走。",
      "Very well, I will come. Nobody listens to me here. They will remember me when they find my desk empty. Let me fetch my books.|也罷，我跟你走。我的話這裡從沒人聽，等他們見書案空了，才會想起我。容我取幾卷書。",
    ],
    spyNo: [
      "@gold Gold, {who}? I have had gold all my life. If you had brought me a basket of grapes, I might at least have been sorry to refuse. No.|金子？{who}，我自小便不缺這個。你若帶一籃葡萄來，我回絕時，倒還會有些捨不得。不去。",
      "@vslord:caocao No. My father taught me never to accept a first offer, {who}. Tell him that I remembered. He will be furious, and a little proud.|不去。頭一回開的價不可應，這是父親教我的。{who}，告訴他我還記得。他必定發怒，也必定有幾分得意。",
      "@vslord:liubei No. Your lord wove mats for a living, {who}, and I was born in a great house. I have tried to picture myself bowing to him. I cannot.|不去。{who}，你主公早年織席為生，我生在公侯之家。教我向他下拜，我拜不下去。",
      "No. You offer me a high place, {who}, and I was born to one. What I want is the highest of all, and your lord cannot give me that.|不去。你許我高位，{who}，我生來便有。我要的是天下至高的那個位子，你主公給不起。",
    ],
    spyTrap: ["Do finish your speech, {who}. It is the best that I have ever heard from a spy. Then my guards will take you away.|把話說完罷，{who}。細作的說辭，我聽過不少，數你這篇最好。等你說完，衛士再帶你走。"],
    spyCaught: ["So I am caught. What a waste of a good speech! I wrote it out three times. Lead on, then. I shall not struggle.|這便被擒了。可惜了那篇說辭，我足足改了三稿。……罷了，前面帶路，我不掙扎。"],
    spyCell: ["If I am to be your prisoner, {lord}, send me good ink. The world will want to know how you treated Cao Pi, and I mean to write it down.|既要關我，{lord}，就送些好墨來。你如何待曹丕，天下人總要知道，我打算一筆一筆寫下來。"],
    spyLetter: ["{lord}: I have gone where I shall be heard. All my time here, you gave me a damp room, and you never asked me what I thought. Cao Pi.|{lord}：我另投一處肯聽我說話的人家去了。這些日子，你只給了我一間潮房，一句話也沒問過我。曹丕。"],
    allyGo: [
      "I am to go to {who} and ask for an alliance? At last! I grew up listening to great men bargain. I shall not come home without it.|去向{who}求盟？總算輪到我了！大人物如何討價還價，我自小聽慣了。盟約不到手，我不回來。",
      "@lord:caocao,vslord:sunquan,year>=219 Sun Quan wants to be called a king, Father. I shall not promise it. I shall let him hope. Then he will help us against Guan Yu.|父親，孫權一心想稱王。孩兒不許諾，只教他存個指望。他便肯助我們對付關羽了。",
    ],
    allyAsk: [
      "@vs:sunquan,lord:caocao,year>=219 My father could have sent you a letter, Lord Sun. He has sent you his son and heir. That is how much he wants this alliance.|家父原可以寄一封信來，吳侯，他卻派了自己的世子。這盟約他看得多重，由此可知。",
      "@vs:yuanshao Lord Yuan, your family has given the Han three dukes in four generations. We all know it by heart. May we go straight to the alliance?|袁公家世，四世三公，天下誰不背得出來？這一段就算說過了。咱們直接談結盟，可好？",
      "I have read your proclamations, {who}. They are strong, and badly written. Be our ally, and I will write the next one for you.|{who}的檄文，我都拜讀過，氣勢有餘，文采不足。你我若結了盟，下一篇我來替你寫。",
    ],
    allyPitch: [
      "Nobody remembers the lords who fell one by one, {who}. They remember the ones who stood together and won. Which would you rather be?|一個一個給人滅掉的諸侯，後世沒人記得，{who}。記得的，是並肩取勝的那幾位。你想做哪一種？",
      "@foe {foe} means to take all our cities, {who}, one after another. I do not know whether yours or ours come first. I had rather not find out.|{foe}要把我們的城池一座座取了去，{who}。先輪到你，還是先輪到我們，我不曉得，也不想曉得。",
      "@treasure I am sorry to give you {item}, {who}. I wanted to keep it myself. You may judge from that how much we want your friendship.|{item}送給你，{who}，我着實捨不得，原想自己留下的。可見你這份交情，我們看得多重。",
      "@vs:sunquan,lord:caocao,year>=219 My father forgets nothing, Lord Sun, and he is old. I forget nothing, and I am young. Help us now, and we shall both be in your debt.|家父不忘事，只是老了。我也不忘事，卻還年輕。吳侯今日幫這一把，父子兩代都領情。",
    ],
    allyFor: ["@!ruler Accept, my lord. As an enemy, {who} can only be watched from the top of a wall. A friend can be watched from across the table.|應下罷，主公。與{who}為敵，只能站在城頭上望；做了朋友，便可坐在一張桌上細看。"],
    allyAgainst: ["@!ruler Decline, my lord. The world judges you by your friends. I should not like to see your name written beside that of {who}.|辭了罷，主公。世人看你，先看你與誰為友。你的名字，不該與{who}寫在一處。"],
    allyHear: [
      "@vslord:sunquan,year>=221 An envoy from Wu once told me that your country has clever men by the cartload. Are you one of them, {who}? Then tell me what he wants.|江東曾有使者對朕誇口，說那邊的人才車載斗量。{who}，你可是其中一個？說說孫權要什麼。",
      "@vslord:sunquan,year>=221 I asked Sun Quan for pearls and peacocks, and he sent them all without a question. A man so obliging wants something. What is it?|朕向孫權要明珠、孔雀，他樣樣送來，一句也不問。這樣順從，必有所求。他求什麼？",
      "@vslord:sunquan,year>=221 Whenever Liu Bei marches against him, Sun Quan remembers that he is my friend. I am touched. Go on, {who}.|劉備一發兵，孫權便想起他是朕的朋友了。朕心甚慰。{who}，接着說。",
    ],
    allyYes: [
      "@vslord:sunquan,year>=221 Granted. And the son whom Sun Quan promised to send to my court? Ill again? I thought so. Never mind. He may have his alliance.|朕允了。孫權答應送來的那位公子呢？又病了？……朕就知道。也罷，這盟約還是給他。",
      "@vslord:sunquan,year>=221 Granted. He may tell his enemies that Wei is his friend. I shall sit here and watch the war, and see who is left at the end.|朕允了。教他只管對敵人說，大魏是他的朋友。朕坐在這裡看着，看打到最後還剩下誰。",
      "@vslord:sunquan,year>=221 Let it be so. Sun Quan keeps his side of the river, and I keep mine. When his other wars have tired him out, we shall talk again.|便依他。他守他的江南，朕守朕的江北。等他同別人打累了，朕再與他說話。",
    ],
    allyNo: [
      "@vslord:sunquan,year>=221 No. Half my court begs me to attack Sun Quan while he is busy. I have not done so. That is all the kindness he will get from me.|不允。朝中一半人勸朕，趁孫權分身乏術，渡江攻他。朕沒有答應。這便是恩典，再多沒有了。",
      "@vslord:sunquan,year>=221 No. I am the Son of Heaven, and I do not make alliances. Sun Quan may obey me, or he may fight me. Go and ask him which it is to be.|不允。朕是天子，天子不與人結盟。孫權要麼從命，要麼開戰。你回去問他，選哪一樣。",
      "@vslord:sunquan,year>=221 No. When two tigers fight on one mountain, a wise man waits until one is dead and the other is hurt. Sun Quan may fight without me.|不允。兩虎相鬥，聰明人總要等到一死一傷，才肯上山。孫權的仗，教他自己去打。",
    ],
  },

  xiahouyuan: {
    spyGo: [
      "I'll ride there, talk to {who}, and be back before my supper is cold, my lord. Don't even bolt the gate behind me.|我騎馬去勸{who}，主公，飯菜沒涼便回來。城門都不必上閂。",
      "@lord:caocao {city} is three days there and back, Mengde. Give me two. {who} will say yes just to hear how I did it.|{city}來回要三天，孟德。給我兩天。{who}就算只想聽聽我是怎麼趕到的，也得答應。",
    ],
    spyAsk: [
      "{who}! When you sat down to supper, I was still at home. I rode all this way to talk to you. Don't tell me to come back tomorrow.|{who}！你坐下吃晚飯時，我還在家裡。一口氣跑來，就為同你說話。可別教我明日再來。",
      "I can't stay long, {who}. My horse is outside, and your guards change soon. So I'll ask you quickly. Are you happy here?|{who}，我坐不久。馬在外頭，你的守衛就要換班了。我長話短說：你在這裡，過得痛快麼？",
      "@vslord:yuanshao I was here once before, {who}, and Yuan Shao was packing for a campaign. Now I'm back, and he's still packing. How can you stand it?|我上回來時，{who}，袁紹正收拾着要出征。這回再來，他還在收拾。你怎麼受得了？",
      "@vslord:machao,year>=211 Ma Chao fights like a man riding blindfold, {who}. One day he'll hit a wall. Get down before he does. I've come to fetch you.|馬超打仗，好比蒙着眼縱馬，{who}，遲早一頭撞在牆上。趁還沒撞，快下來。我來接你。",
      "@vslord:dongzhuo It takes six men to lift Dong Zhuo onto a horse, {who}. When the enemy comes, he won't get away, and neither will you. Leave now, with me.|董卓上馬，要六個人托，{who}。敵兵殺來，他跑不掉，你也跟着跑不掉。趁現在同我走。",
    ],
    spyHear: [
      "I never could sit still, {who}. You talk, and I'll walk round the table. If I stop walking, it means that I'm listening.|我從來坐不住，{who}。你說你的，我繞着桌子走。我若停下來，那便是聽進去了。",
      "You came by the hill road, {who}? That's four days. Either you want me badly, or you don't know the short way. Go on.|你走山路來的，{who}？那要四天。要麼是急着找我，要麼是不認得近路。說罷。",
      "@vslord:caocao I once went to prison in Cao Cao's place, {who}, for something that he had done. I never regretted it. What does he want from me now?|我曾替曹操頂罪坐牢，{who}，從沒後悔過。如今他又要我做什麼？",
      "@vslord:yuanshao Yuan Shao has made up his mind to send for me? When, last year? For him that's quick, {who}. I'm almost flattered. Go on.|袁紹打定主意來請我了？幾時打定的，去年？在他，這算快的了，{who}。我倒有些受寵若驚。說罷。",
      "@vs:xiahoudun You've sat down, Yuanrang. You only sit when it's bad. Tell me, before I start walking about.|元讓，你坐下了。你只在出大事時才坐。快說，趁我還沒走動起來。",
    ],
    spyPitch: [
      "Don't say that you'll sleep on it, {who}. Another year here, and you'll only be a year older. With us, good people rise fast. Come now.|別說睡一覺再想，{who}。在這裡再待一年，不過老了一歲。我們那邊，有本事的升得快。這就走罷。",
      "@lord:caocao When I'm reckless, my lord scolds me to my face, {who}, because he wants me back alive. Has {their} ever cared enough to scold you?|我一莽撞，主公便當面數落我，{who}，因為他要我活着回來。{their}可曾為你的性命罵過你一句？",
      "@fall {their} has only this one town left, {who}. I rode all the way round it while I waited for you. It didn't take long. Come out with me.|{their}只剩這一座城了，{who}。等你的時候，我騎馬繞城一圈，沒花多少工夫。跟我出去罷。",
      "@friend We've always got on, {who}. I'm always the first man over the wall. One day it'll be your wall, and I don't want to find you on it.|你我向來合得來，{who}。攻城我總是頭一個上牆。哪天上的是你守的牆，我可不想撞見你。",
    ],
    spyJoin: [
      "Done! I'm with you. What are you staring at? I made up my mind as you came in at the door. It needn't take all night.|成！我跟你走。你愣什麼？你一進門，我便想好了。這種事用不着說到天亮。",
      "@vslord:caocao To Cao Cao? Yes! I've wanted to go for months. I know a short cut. It's a bit steep. ...Well, it's a cliff. Hold on to my belt.|去孟德那裡？去！我早想去了。我曉得一條近路，陡些。……就是道懸崖。抓緊我腰帶。",
      "@unhappy They took me off my horse and gave me a chair, {who}. Me, in a chair, counting sacks of rice! I'm coming with you. Where are the horses?|他們不讓我騎馬，派我坐着數米袋，{who}。教我坐着！我跟你走。馬拴在哪兒？",
    ],
    spyNo: [
      "No! There, you won't get a quicker answer in this town. Go now, {who}, and you'll be out of the gate before the guard changes.|不去！你瞧，滿城找不出比這更快的回話。快走，{who}，趁守兵沒換班，你還出得了城。",
      "No. I'd ride three days without sleep for the lord I've sworn to. But I won't turn round half way. I've never done that in my life.|不去。為我認下的主公，連跑三天不睡也成。可半路掉頭的事，我這輩子沒幹過。",
      "@vslord:caocao No, not even for Cao Cao. If I changed sides as fast as I ride, {who}, he'd lie awake at night wondering when I'd do it again.|孟德也不成。{who}，我若換主公也像騎馬一樣快，他夜裡便要睡不着，琢磨我幾時又換。",
      "@vslord:liubei,year>=208 No. Liu Bei stops his whole army so that the old people can keep up, {who}. It's a fine thing to do. It would drive me mad.|不去。為了等走不動的老人家，劉備能教全軍停下來，{who}。是好事，可我會急瘋的。",
      "@vslord:lubu No. Lu Bu has the fastest horse in the land, {who}, and he still comes too late for everything. I couldn't bear to ride behind him.|不去。呂布騎着天下第一快馬，{who}，卻回回誤事。跟在他後頭跑，我受不了。",
      "@there:huangzhong No. You have Huang Zhong over there, {who}. People say that the old man is a match for me. I want to fight him, not to dine with him.|不去。黃忠在你們那邊，{who}。人人都說，那老將敵得過我。我要同他交手，不想同他喝酒。",
    ],
    spyTrap: [
      "Don't try to run, {who}. I've been running after people all my life, and nobody has got away from me yet. You're my prisoner.|別想跑，{who}。追人我追了一輩子，還沒有一個跑得掉。你已是我的俘虜。",
      "@vslord:liubei Liu Bei's people never hurry, {who}. My men saw you at the outer gate, I finished my supper, and you still hadn't gone. Now you're caught.|劉備的人從來不着急，{who}。你在外門便有人看見了。我吃完晚飯過來，你還沒走。這下逮着了。",
    ],
    spyCaught: ["You caught me? Me? Nobody has ever been quick enough to do that before. Well done. All right, I'll come quietly.|捉住我了？我？從來沒人快得過我。好本事。行，我不鬧，跟你走。"],
    spyCell: [
      "I went to prison once before, {lord}, in another man's place. This time it's my own doing. I can't sit still, so forgive the pacing.|牢我坐過一回，{lord}，那回是替人頂罪，這回是自己做下的。我坐不住，在牢裡來回走，你別見怪。",
      "@vs:yuanshao When will you decide what to do with me, Lord Yuan? I can't sit still. I'll have worn out your floor before you make up your mind.|怎麼發落我，袁公幾時能定？我閒不住，在牢裡來回走。等你定下來，地磚都要磨穿了。",
    ],
    spyLetter: [
      "{lord}: I've left your service. By the time you read this I'm over the river. Don't send riders after me. They won't catch me. Xiahou Yuan.|{lord}：我走了，另投別家去了。你讀到這信，我早已過河。別派人追，追不上的。夏侯淵。",
      "@lord:caocao Mengde: I've gone. You always say that I'm in too much of a hurry. I'd have stayed to argue, but there wasn't time. Yuan.|孟德：我走了。你總說我性子急。本想留下來同你爭一爭，來不及了。淵。",
    ],
  },

  xuchu: {
    spyGo: [
      "Mmh. I go to {who}, and I say that you want {who}. And then what? ...Nobody ever tells me what to say after that.|嗯。俺去見{who}，說主公有請。然後呢？……後頭該說啥，從來沒人教俺。",
      "@lord:caocao Mmh. I'll go. But stay in your room till I'm back, my lord. When I'm not at your door, I don't like you walking about.|嗯，俺去。可俺回來之前，主公待在屋裡別出去。俺不在門口，你到處走，俺不放心。",
    ],
    spyAsk: [
      "My lord wants you to come over to us, {who}. He taught me a long speech to say. I've forgotten it. But that's what it meant.|俺主公想請你過來，{who}。他教了俺老長一段話，俺忘了。意思就是這個。",
      "Mmh. {who}. I've brought a chicken, so you'd know I'm not here to fight. We can eat first, and talk after.|嗯，{who}。俺帶了隻雞，好教你曉得俺不是來打架的。先吃，吃完再說。",
      "@vs:dianwei Big man. When I hit other people, they fall down, and it's over. You don't fall down. I want you on our side. Can we talk?|大個子，別人挨俺一下就倒了，你不倒。俺想你到俺們這邊來。咱們說說話？",
      "@vs:machao,year>=211 We fought all day once, Ma Chao. I got so hot that I took my shirt off. You're good. I'd sooner have you next to me. Can we talk?|馬超，上回咱倆打了一整天，俺熱得把衣裳都脫了。你真能打。俺想跟你站一邊。能說兩句麼？",
      "@vslord:dongzhuo They say Dong Zhuo's even bigger than me, {who}. But he eats while his people go hungry. That's not right. I came to tell you so.|聽說董卓塊頭比俺還大，{who}。可他自己吃，教百姓餓着。這不對。俺就是來說這個的。",
      "@there:dianwei Dian Wei's asleep next door, {who}. I know that snore. So let's whisper. He hits people who wake him up.|典韋就睡在隔壁，{who}，這鼾聲俺認得。咱們小聲些。誰吵醒他，他打誰。",
    ],
    spyHear: [
      "I keep a stone by my bed for people who come in at night. ...I haven't thrown it yet, {who}. So say what you want.|夜裡進來的人，俺床頭備着塊石頭。……俺還沒扔呢，{who}。有話快說。",
      "Mmh. You smell of roast duck, {who}, so I wasn't listening. Say it all again. This time I'll think about you, and not the duck.|嗯。{who}，你身上有烤鴨味，方才俺沒聽進去。再說一遍，這回俺想你的話，不想鴨子。",
      "@vslord:caocao Cao Cao sent you? Did he say something about me? What was it? ...Say it again. Slower.|曹公差你來的？他提起俺了？說啥？……再說一遍，慢些。",
    ],
    spyPitch: [
      "I'm no good at this, {who}. But with my lord nobody goes hungry, and nobody laughs at you for being slow. That's why I stay.|俺嘴笨，{who}。可跟着俺主公，沒人挨餓，想事慢也沒人笑話。俺就是為這個不走。",
      "@gold You can't eat gold. I tried, when I was small. But that much buys beef for the rest of your life, {who}. It's yours, if you come.|金子不能吃，俺小時候啃過。可這麼多金子，夠你吃一輩子牛肉，{who}。你來，就是你的。",
      "@unhappy You've got thin, {who}, and nobody here has even noticed. Come to us. My lord asks me every day if I've eaten.|你瘦了，{who}，這兒的人竟沒一個瞧出來。到俺們那邊去罷，俺主公天天問俺吃飽沒有。",
      "@lord:caocao My lord laughs at everybody, {who}, but never at the men who guard him. He says that I'm worth an army. He'd be good to you too.|俺主公誰都笑話，{who}，就是不笑給他守門的人。他說俺一個頂一支兵馬。他也會待你好的。",
    ],
    spyJoin: [
      "Mmh. All the time you were talking, I was thinking. It takes me a while. I've finished now. Yes. I'll come with you.|嗯。你說話的工夫，俺一直在想。俺想事慢。這下想好了：俺跟你走。",
      "@vslord:caocao They say that Cao Cao lets his guards eat till they're full, {who}. And he asked for me himself. Mmh. Let's go.|聽說曹公管衛士吃飽，{who}，還親口點名要俺。嗯。走罷。",
      "@unhappy They count the cakes here, {who}. When I take one, somebody says the number out loud. ...Mmh. I'm coming with you. I'll get my shoes.|這兒吃個餅都有人數，{who}。俺拿一個，他們就大聲報個數。……嗯。俺跟你走，俺去穿鞋。",
    ],
    spyNo: [
      "No. I've eaten my lord's rice. It's inside me now, and I can't give it back. So I can't go.|不去。俺吃了主公的飯。飯在俺肚裡，還不回去了。所以俺不能走。",
      "@lord:caocao No. My lord only sleeps well when I'm outside his door. If I went, he'd lie awake. So I'm staying.|不去。有俺守在門外，主公才睡得着。俺一走，他就睡不好了。俺不走。",
      "@treasure {item}? Mmh. That's nice. Take it away, {who}, before I start to like it. I'm not going with you. ...Take it quickly.|{item}？嗯，好東西。快拿回去，{who}，再看俺就捨不得了。俺不跟你走。……快些拿。",
      "@there:dianwei No. Dian Wei's with you, isn't he? Tell him that I've saved him half a pig. But he has to come over here to eat it.|不去。典韋在你們那邊罷？告訴他，俺給他留着半口豬，可得他過來吃。",
      "@vslord:liubei,!vs:guanyu/zhangfei No. Liu Bei's got Guan Yu and Zhang Fei already, and they're his brothers. I'd only be the one who sits at the end of the table.|不去。劉備有關羽、張飛了，人家是兄弟。俺去了，只好坐在桌子角上。",
      "@vslord:menghuo Real elephants? You've got elephants there? ...Mmh. No. I pull oxen by the tail. I'd want to try it on an elephant, and it'd be sad.|象？你們那兒真有象？……嗯，不去。俺拽慣了牛尾巴，見了象準想拽一拽，象怪可憐的。",
    ],
    spyTrap: [
      "Mmh. You trod on me in the dark, {who}. I was lying there on purpose, to catch you. Now you're caught.|嗯。{who}，黑地裡你踩着俺了。俺是特意躺那兒等你的。這下逮着了。",
      "@vslord:sunquan,year>=213 You swam across the river in the dark, {who}? That's a long swim for nothing. I've caught you. Mmh. Come and get dry first.|{who}，你摸黑游過江來的？游那麼遠，白游了。俺逮着你了。嗯。先來烤乾罷。",
      "@vslord:caocao I like Cao Cao, {who}. But he sent you here in secret, and I've been told to stop people like that. Mmh. So I've got to sit on you.|俺喜歡曹公，{who}。可你是他偷偷派來的，這樣的人俺見了就得拿下。嗯。俺只好坐在你身上了。",
    ],
    spyCaught: [
      "Mmh. There's too many of you. All right, you've got me. When's supper, in your prison?|嗯。你們人太多。行，俺教你們逮着了。牢裡幾時開飯？",
      "@vslord:yuanshao Mmh. You've got me. But when you all jumped on me, I sat on one of your officers. His fine hat's gone flat. Tell him I'm sorry.|嗯，逮着俺了。你們一擁上來，俺坐倒了一個當官的，他那頂好帽子坐扁了。替俺說聲對不住。",
    ],
    spyCell: [
      "I said it wrong the first time, {lord}, so I said it again, louder. That's how your men heard me. I'm no good at secrets.|頭一遍俺說錯了，{lord}，便又大聲說了一遍，你的人就聽見了。俺做不來這種偷偷摸摸的事。",
      "@vs:caocao You laughed when they brought me in, Lord Cao. I didn't mind. ...I'm your prisoner, so where do I sit? Not there. That one's small.|他們押俺進來，曹公你笑了。俺不惱。……俺是你的犯人，該坐哪兒？那個不成，那個小。",
    ],
    spyLetter: [
      "{lord}: I can't write, so I've drawn it. The big one is me, going. The round one is a cake. I left you half. Xu Chu.|{lord}：俺不會寫字，畫的。大的是俺，走了。圓的是餅，給你留了一半。許褚。",
      "@lord:caocao My lord: I've gone. I didn't say goodbye. You'd have laughed, and then I'd have stayed. Bolt your door at night. Xu Chu.|主公：俺走了。沒來道別，你一笑，俺就走不了了。夜裡記得閂門。許褚。",
    ],
    allyAsk: ["Mmh. {who}. My lord says that we should be friends, and stop fighting. He said a lot more, but that was the main part.|嗯，{who}。俺主公說，咱們結個盟，別打了。後頭還說了好多，要緊的就這句。"],
  },

  xunyu: {
    spyGo: [
      "I wrote down what I meant to say to {who}, my lord, and struck out everything that was not quite true. It is a very short speech now.|要對{who}說的話，在下先寫了一遍，主公，不盡不實的都勾去了。如今短得很。",
      "@lord:caocao,with:guojia The grain accounts are on my desk, my lord, all in order. While I am away with {who}, please do not let Guo Jia touch them.|糧冊都在案上，主公，已整理好了。在下去見{who}這幾日，千萬別讓郭嘉碰它們。",
    ],
    spyAsk: [
      "I came through your garden like a thief, {who}, and I am ashamed of it. Let me at least be honest now that I am here.|在下像賊一樣穿園而來，{who}，心中有愧。人既到了，話總要說得光明些。",
      "@vslord:yuanshao,year>=191 I served Yuan Shao once, {who}, and I left him. He asked for my advice most politely, and never once took it. Does he treat you any better?|在下從前也在袁紹門下，{who}，後來走了。他問計問得極客氣，卻一次也沒採納。他待你可好些？",
      "@vs:simayi I have recommended you to many people, Zhongda, and they all ask whether you can be trusted. Tonight I have come to ask you myself.|仲達，在下向許多人薦過你，人人都問：此人信得過麼？今夜我來，便是想聽你親口說。",
      "@vslord:lubu Lu Bu is very brave, {who}, but he never thinks further than tomorrow. I have come to talk to you about next year, and the year after.|呂布極勇，{who}，卻從不想明日以後的事。在下來，想同你談談明年，還有後年。",
    ],
    spyHear: [
      "Set the lamp between us, {who}, where I can see your face. I will hear you. But say nothing that you could not say by daylight.|把燈放在你我中間，{who}，教我看得見你的臉。話可以聽，白日裡說不出口的，就不必說了。",
      "@vslord:caocao When Cao Cao sent you, {who}, did he speak of the Emperor? Think before you answer. It is the only part of this that I shall weigh.|{who}，曹公差你來時，可曾提起天子？想清楚再答。在下要掂量的，只有這一句。",
      "@vslord:liubei Your lord says that he is of the imperial family, {who}. I have looked for his name in the records. I should like to believe it. Go on.|你家主公自稱漢室宗親，{who}。在下去查過譜牒，也很願意相信。請說。",
    ],
    spyPitch: [
      "I have recommended many people to my lord, {who}, and he has found a use for them all. Tonight I should like to give him your name.|在下向主公薦過許多人，{who}，他個個都肯重用。今夜，我想把你的名字也報上去。",
      "@lord:caocao Every lord swears by the Emperor, {who}, and nobody feeds him, or mends his roof. My lord would. That is why I serve him.|諸侯個個拿天子起誓，{who}，卻沒人管他吃飯，替他修屋頂。我主公肯管。在下便是為此追隨他。",
      "@vslord:dongzhuo Your lord keeps the Emperor like a prisoner, {who}, and feeds him when he remembers to. I do not believe that you can sleep. Come away.|你主公把天子當囚犯關着，{who}，想起來才給飯吃。在下不信你睡得安穩。走罷。",
      "@fall Your dying here will not save this town, {who}. But if you open the gate, and nobody fights in the streets, the people in it may live.|{who}，你死在這裡，救不了這座城。你若開了城門，免去巷戰，城裡的百姓便能活下來。",
      "@virtue Ask the farmers on our side whether they have enough to eat, {who}, and then ask the farmers here. I know no better way to judge a lord.|{who}，去問問我們那邊的農夫，吃不吃得飽，再問問這裡的。看一位主公，在下別無更好的法子。",
    ],
    spyJoin: [
      "I will come. But I shall not steal away without a word, {who}. Let me write down my reasons for {lord}, honestly, before we leave.|我跟你走。可在下不能不告而別，{who}。容我把緣由老老實實寫下來，留給{lord}再走。",
      "@lord:caocao My lord takes my advice in everything but one, {who}. He will not honour the Emperor, and that is all I came to him for. I will go with you.|他事事肯聽我，{who}，唯獨尊奉天子這一件不聽。我當初投他，為的偏是這一件。……我跟你走。",
      "@vslord:caocao When we first met, Cao Cao said that I would be his greatest minister. I took it for flattery, and I have missed it since. Yes, I will come.|初見那日，曹公說我是他的張良。我只當是客套，這些年卻常常想起。……好，我去。",
    ],
    spyNo: [
      "No. If the honest ones leave whenever it is hard to stay, {who}, nobody will be left here to say that a thing is wrong.|恕不從命。正直的人一遇難處便走，{who}，往後堂上還有誰來說一聲不對？",
      "@lord:caocao No. I know what my lord may become, {who}. I saw it before you did. That is why I must stay beside him, and hold him back.|恕不從命。我主公日後會變成什麼樣，{who}，在下比你先看出來。正因如此，才要守在旁邊勸住他。",
      "@vslord:yuanshao,year>=191 No. Yuan Shao collects clever men as others collect old bronzes, {who}, and he never uses one of them. I left him once. I shall not go back.|恕不從命。袁紹招攬謀士，好比收藏古鼎，只擺着，不用，{who}。在下離開過他一回，不會再回去。",
      "@vslord:dongzhuo,year>=190 No. Dong Zhuo threw one Emperor off the throne, and put a child in his place. I would not write him so much as a letter, {who}.|恕不從命。董卓廢了一個天子，另立了一個孩子。這樣的人，{who}，在下連一封信都不願寫給他。",
      "@bare No. But I thank you for bringing no gift, {who}. You knew that I could not be bought, and you came to talk to me all the same.|恕不從命。可你沒有帶禮來，{who}，在下要多謝你。你曉得我收買不了，還是肯來同我說話。",
    ],
    spyTrap: [
      "I know everyone who comes and goes here, {who}, and nobody else smells of horse at midnight. You have ridden far, and you are caught.|這裡進出的人我都認得，{who}，沒有誰半夜還一身馬汗。你趕了遠路來，可惜走不脫了。",
      "@vslord:caocao The pass that you showed at the gate was written in Cao Cao's own ink, {who}. I know it well. It was still wet. You are his spy.|你給門上看的那張文書，{who}，用的是曹公的墨。那墨我認得，還沒乾透。你是他的細作。",
    ],
    spyCaught: ["I am caught, and I shall not deny why I came. There is a letter in my sleeve. Read it. It holds nothing that I am ashamed of.|既已被擒，來意我不抵賴。袖中有一封信，請看罷。裡頭沒有一句見不得人的。"],
    spyCell: [
      "You may ask me what I said last night, {lord}. I said it quietly, but there is not a word of it that I would not repeat here.|{lord}儘管問我昨夜說了什麼。話是低聲說的，卻沒有一句不能當堂再說一遍。",
      "@vs:yuanshao,year>=191 I left your service once, Lord Yuan, and now I am back, in ropes. Your house is finer than ever, and still nobody in it tells you the truth.|袁公，在下當年離你而去，如今綁着回來了。府第比從前更氣派，卻還是沒人對你說真話。",
    ],
    spyLetter: [
      "@lord:caocao My lord: I served you so that you would serve the Han. You no longer speak of the Han, and so I must go. Forgive me. Xun Yu.|主公：我侍奉你，是盼你扶助漢室。如今你絕口不提漢室，我只好走了。望你見諒。荀彧。",
      "{lord}: I have left your service. The accounts are complete up to last night. I told you the truth, and you stopped listening. Xun Yu.|{lord}：我就此告辭。帳冊已結到昨夜。我句句實話勸你，你後來卻不肯聽了。荀彧。",
    ],
    allyGo: ["I shall offer {who} an honest peace, my lord, good for both sides. If only one side gains by it, it will be broken within the year.|在下去見{who}，主公，談的是兩家都有好處的和約。只便宜一家的，不出一年便要毀掉。"],
    allyAsk: [
      "I have come to ask for an alliance, {who}, and I bring no threats. If anything I say sounds like one, tell me, and I will take it back.|在下是來求盟的，{who}，沒帶半句恐嚇的話。若有哪一句聽着像，請指出來，在下收回便是。",
      "@vs:caocao You once told me always to say what I thought, Lord Cao. I think that our two houses should be allies. I have come a long way to say so.|曹公從前許我有話直說，今日便直說了：你我兩家應當結盟。走了這麼遠的路，就為這一句。",
      "@vs:liubei The common people love you, Lord Liu, and nobody pays them to do it. I know of no other lord like that. We want you for an ally.|劉公，百姓真心愛戴你，分文不取。這樣的主公，在下沒見過第二個。我們願與你結盟。",
      "@vs:dongzhuo,year>=190 I do not approve of what you have done, Chancellor, and you know it. But an alliance would save lives, and so I have come to ask for one.|相國的所作所為，在下並不認同，你也明白。可兩家結盟，總能少死些人，所以我還是來了。",
    ],
    allyPitch: [
      "A hundred years from now, {who}, nobody will ask which of you gave way. They will ask how many were alive at the end.|百年之後，{who}，沒人會問當初是誰讓了一步，只會問，還剩多少人活着。",
      "@near The farmers on our border lose half of every harvest to our soldiers, {who}, and the other half to yours. Let us both call them home.|邊境上的農夫，一半收成教我們的兵吃了，{who}，另一半教你們的兵吃了。兩家都把兵撤回去罷。",
      "@foe While our two houses watch each other, {foe} is watching us both, {who}. If we do not stand together, we shall fall one at a time.|你我兩家互相提防，{foe}正把兩家一併算計進去，{who}。不站到一處，便要一個一個給人滅掉。",
      "@vs:yuanshao You have asked all of your advisers, Lord Yuan, and they have told you five different things. I say one thing only. Make peace with us.|袁公問遍了謀士，聽來五種說法。在下只有一句：與我們講和。",
    ],
    allyFor: [
      "Say yes, my lord. We can find an enemy in any year. But if the farmers are all at war, nobody sows the fields, and then we starve.|應了罷，主公。敵人哪一年都找得到。可農夫都去打仗，田便沒人種，大家都要挨餓。",
      "@!winter Take it, my lord. I do not say that {who} is good. I say that the harvest is not in yet, and an alliance would save it.|應下罷，主公。我不敢說{who}是善人。我只說，莊稼還在地裡，應了，便保得住。",
      "@vs:liubei The common people have been cheated by everyone, my lord, and they still trust Liu Bei. I would sign a treaty with him.|百姓教人騙過多少回了，主公，卻還肯信劉備。這個盟約，可以簽。",
    ],
    allyAgainst: [
      "I would not sign it, my lord. There is not one word in it about the Emperor. {who} left that out on purpose, and I can guess why.|不可簽，主公。這裡頭一字不提天子。{who}是有意不寫的，在下猜得出緣故。",
      "@vs:dongzhuo,!ruler,year>=190 Do not touch that letter, my lord. The man who sent it keeps the Emperor as a prisoner. If we take his hand, we become his jailers too.|這信碰不得，主公。寫信的人把天子當囚徒。我們若握了他的手，便也成了獄卒。",
    ],
  },

  simayi: {
    spyGo: [
      "@!ruler I shall go to {who} tonight, my lord. I am in no hurry. Somebody who is frightened into joining us would only leave us again.|今夜我去見{who}，主公。此事急不得。嚇過來的人，遲早還會走。",
      "@lord:caocao You have never quite trusted me, Lord Cao, and yet you send me to win the trust of {who}. I am honoured. I shall not fail.|曹公從未真信過我，如今卻差我去教{who}信你。承蒙看重，我必盡力。",
    ],
    spyAsk: [
      "I waited until your guards were asleep, {who}. A lord who gives you guards like those does not think much of you.|等守衛都睡熟了，我才進來，{who}。拿這樣的守衛護你，你家主公沒把你放在心上。",
      "I told your sentries that I was a sick man looking for a doctor, {who}, and they let me in. May I sit down, and tell you the truth?|我同守卒說，我是個尋醫的病人，他們便放我進來了。{who}，容我坐下，把實話說給你聽？",
      "@vs:zhugeliang Still working at this hour, Kongming? You do everything here yourself. I came alone, to ask how long you think you can go on.|這麼晚了還在批公文，孔明？這裡樁樁件件都要你親手做。我獨自前來，只想問你，還撐得了多久？",
      "@vslord:yuanshao Yuan Shao has a house full of clever advisers, {who}, and he listens to none of them. I have come a long way to listen to you.|袁紹帳下謀士如雲，{who}，他卻一個也不聽。我遠道而來，便是要聽聽你的。",
      "@vslord:liubei,!vs:guanyu/zhangfei Liu Bei has his sworn brothers, {who}, and they will always come first. I have come to ask where that leaves you.|劉備有兩個結義兄弟，{who}，凡事總以他們為先。我來是想問一句：你又排在哪裡？",
    ],
    spyHear: [
      "I have told everyone that I am ill, {who}, so nobody will disturb us. Sit down, and tell me what {their} wants of me.|我對外只說有病，{who}，不會有人來打擾。坐罷，說說{their}要我做什麼。",
      "@vslord:caocao Cao Cao once sent a man by night to see whether I was truly ill, {who}. I lay quite still for him. What does he want this time?|曹公從前疑我裝病，夜裡差人來看過，我躺着沒動。{who}，他這回又要什麼？",
      "@there:zhugeliang Did Kongming send you, {who}, or does he not know? With him I must always ask, because there is usually a trap behind it. Go on.|是孔明教你來的，還是他不知情？{who}，他做的事，背後多半有圈套，我不能不問。你說罷。",
    ],
    spyPitch: [
      "There is no hurry, {who}. But those who come to us early are remembered, and those who come last are only counted. I would come early.|不必着急，{who}。只是早來的人，我們記在心上；晚來的，不過湊個人數。換了我，寧可早些。",
      "@grudge I know that {their} has wronged you, {who}. You smile and hide it. I have worn that smile for years. Among us you may put it away.|{their}虧待過你，我曉得，{who}。你面上帶笑，我也這樣笑過許多年。到我們那邊，就不必裝了。",
      "@gold Take the gold, {who}. Nobody will ask you what it was for. When your lord next forgets to reward you, remember who did not.|金子你收下，{who}，沒人會問來路。日後你家主公忘了賞你，請記得，還有人不曾忘。",
      "@debt {lord} once held your life in hand, {who}, and gave it back to you. Nobody has ever asked you to repay it. I am asking now.|{lord}曾握着你的性命，{who}，又還了給你。這筆恩情，從沒人向你討過。今夜我來討。",
    ],
    spyJoin: [
      "Very well, {who}. I shall be ill tonight, and by morning my bed will be empty. Nobody looks closely at a sick man. Let us go.|好罷，{who}。今夜我只說舊病復發，等他們想起來看，床早空了。這就走。",
      "@vslord:caocao I will come. Cao Cao does not trust me, {who}, and he will keep me where he can watch me. That means that I can watch him too.|我去。曹公信不過我，必把我放在眼前看着。{who}，他看得見我，我自然也看得見他。",
      "@unhappy Nobody here has asked for my advice in a long while, {who}. I can wait for most things, but not for that. I will come with you.|這裡許久沒人問過我的主意了，{who}。旁的事我都等得，唯獨這件等不下去。我跟你走。",
    ],
    spyNo: [
      "No, {who}. It took me a long time to make the people here stop fearing me. I do not want to begin again somewhere else.|不去，{who}。我花了許多工夫，才教這裡的人不提防我。換個地方，又得從頭來過。",
      "@lord:caocao No, {who}. Cao Cao dreamed of three horses at one trough, and took it for a warning against my family. If I left, I should prove him right.|不去，{who}。曹公夢見三馬同槽，疑心應在我司馬一家。我這一走，豈不坐實了他的猜疑？",
      "@there:zhugeliang No, {who}. Kongming is on your side. He is the only opponent who has ever made me think, and I shall not give him up.|不去，{who}。孔明在你們那邊。能教我費心思的對手，天下只他一個，我捨不得。",
      "@vslord:lubu No, {who}. Lu Bu is the strongest man alive, and he trusts nothing but his own strength. Such men fall. I shall wait here until he does.|不去，{who}。呂布天下無敵，可他只信自己的力氣。這樣的人遲早要倒，我在這裡等着便是。",
      "@vslord:liubei No, {who}. Liu Bei wins men with his tears. I never know whether he means them, and I cannot serve a man whom I cannot read.|不去，{who}。劉備憑眼淚收服人心。那眼淚是真是假，我看不透。看不透的人，我不敢侍奉。",
      "@vslord:yuanshao No, {who}. Yuan Shao cannot even decide which of his sons is to follow him. When he dies, they will tear his house apart. I can wait.|不去，{who}。袁紹連立哪個兒子都拿不定主意。他一死，家中必有一場爭鬥。我等着看便是。",
    ],
    spyTrap: [
      "You may stop there, {who}. I expected you tonight. I have heard all that I need, and my guards are outside the door.|說到這裡就夠了，{who}。我料定你今夜要來。要聽的都聽見了，門外全是我的人。",
      "@vslord:zhugeliang,year>=225 Sit down, {who}. You are my prisoner, but I shall only ask one thing. Does Zhuge Liang still work all night, and eat almost nothing?|坐下，{who}。你走不了了，我也只問一件事。你家丞相是不是仍舊徹夜辦事，吃得極少？",
      "@vslord:caocao Cao Cao used to send men by night to see whether I was really ill, {who}. I have slept lightly ever since. You are caught.|從前曹公夜裡差人來看我是真病假病，{who}，從那以後我便睡得極淺。你走不脫了。",
    ],
    spyCaught: [
      "You have caught me fairly, {who}. I never forget a name, and I shall not be a prisoner for ever.|今日栽在你手裡，{who}，我認。只是我記性好，誰的名字都忘不了，也不會給關上一輩子。",
      "@there:zhugeliang So Kongming expected me. Tell him that he has won tonight, and that I am not angry. There will be other nights.|原來孔明早料到我會來。請轉告他，今夜是他贏了，我不惱。來日方長。",
    ],
    spyCell: [
      "One more spy in your prison means little to you, {lord}. To me it only means some waiting, and waiting is what I do best.|{lord}，牢裡多關一個細作，於你不算什麼。於我，也不過是多等些日子。我最會的就是等。",
      "@vs:caocao,year>=201 You once sent for me, Lord Cao, and said that if I made excuses I was to be tied up and brought to you. Well, here I am, tied up.|當年曹公召我，吩咐道：他若推託，便綁了來。如今我果然是綁着來的。",
    ],
    spyLetter: ["{lord}: When they tell you that I am ill, I shall already be well, and serving somebody else. You never asked what I thought. Sima Yi.|{lord}：你聽說我病倒之時，我已好端端在別家任職了。我有何見識，你從未問過。司馬懿。"],
    allyGo: [
      "@!ruler I shall ask {who} for an alliance, my lord, and I shall be very humble about it. People sign quickly when they are flattered.|我去向{who}求盟，主公，姿態必放得極低。人一受奉承，落筆便快。",
      "@lord:caocao,vslord:sunquan,year>=219 Sun Quan calls himself Liu Bei's friend, my lord, but nobody fears Guan Yu's victories more than he does. Let me go. He will join us.|孫權名為劉備盟友，主公，心裡卻比誰都怕關羽得勝。我去一趟，他必肯與我們聯手。",
    ],
    allyAsk: [
      "I am nobody important, {who}, so you may speak freely to me. {lord} wants an alliance, and I have come to ask what you want.|我不是什麼要緊人物，{who}，在我面前不妨直說。{lord}願與你結盟。我來是想問，你要的是什麼？",
      "@vs:caocao You trust nobody, Lord Cao, and you are quite right. I have come about an alliance. You need not trust us. You need only find us useful.|曹公誰也不信，這是對的。今日我來議盟，也不求你信我們，只求你覺得我們有用。",
      "@vs:sunquan,lord:caocao,year>=219 All the land is talking of Guan Yu, Lord Sun, and he is your neighbour. Does that let you sleep? I have come to offer you an alliance.|關羽威震華夏，吳侯，他的地盤就在你旁邊。你夜裡可睡得安穩？我來，是想同你議個盟約。",
      "@vs:liubei,year>=199 You once planted vegetables, Lord Liu, so that the powerful would think you harmless. I admired that. Now let us speak of an alliance.|當年劉公閉門種菜，好教朝中權貴放心。那份耐性，我佩服得很。今日我來，是為結盟一事。",
    ],
    allyPitch: [
      "Take as long as you like, {who}. But if you refuse, {lord} will ask your neighbour next, and then there will be two of them against you.|{who}只管慢慢斟酌。只是你若不應，{lord}便去找你的鄰家，到時你要對付的就是兩家了。",
      "@foe {foe} is stronger than either of us, {who}. We need not win quickly. We need only stand together until {foe} grows tired.|{foe}比你我哪一家都強，{who}。我們不必急着取勝，只要並肩撐着，撐到{foe}先累倒。",
      "@near I came along your border with us, {who}. The men on both sides are worn out with watching each other. An alliance would let them go home.|我沿着兩家邊界走來，{who}。兩邊的兵日夜提防，都累壞了。結了盟，他們便可回家。",
      "@vs:sunquan,lord:caocao,year>=219 Guan Yu has marched his garrisons north to Fan, Lord Sun. I counted the men he left behind. They are very few. His cities are open to you.|關羽把守軍都調去了樊城，吳侯。留下多少人，我數過，少得很。荊州此刻，正等你去取。",
    ],
    allyFor: ["@!ruler Sign it, my lord. An alliance with {who} costs us nothing, and it gives us time. I have always known what to do with time.|簽了罷，主公。與{who}結盟，不費什麼，卻能換來時日。有了時日，我自有用處。"],
    allyAgainst: [
      "@!ruler I would not sign, my lord. The letter is much too friendly. When {who} is suddenly so kind to us, we must be standing in the way.|依我看，主公不可簽。這信寫得太親熱了。{who}忽然待我們這樣好，必是嫌我們擋了路。",
      "@vs:caocao,!ruler Cao Cao wrote this himself, my lord, and he is never so polite as when he means to break his word. I would not sign it.|這是曹操親筆，主公。他寫信越是客氣，越是存心毀約。依我看，不可簽。",
    ],
  },

  caoren: {
    spyGo: [
      "@!ruler I have spent my life keeping people out of towns, my lord. Tonight I must climb into one, and talk to {who}. I shall be careful.|我守了一輩子城，主公，從來只管不教人進來。今夜卻要翻進別人的牆，去勸{who}。我會小心。",
      "@lord:caocao You know how I shut a gate, Mengde. Tonight you want me to get {who} to open one. Give me until dawn. I never hurry.|我怎麼關城門，孟德你是知道的。今夜你卻要我去教{who}開門。給我到天亮，我向來不着急。",
    ],
    spyAsk: [
      "I have walked round your wall, {who}. The south corner will not stand a siege. Better that you hear it from me tonight than from our army.|你這城牆我繞着看了一圈，{who}。南角經不起圍攻。與其等我們大軍來告訴你，不如我先來說一聲。",
      "I never leave my post at night, {who}, and people laugh at me for it. Tonight I have left it, because I want to talk to you.|我夜裡從不離崗，{who}，為這個還有人笑我。今夜我離了，因為有話要同你說。",
      "@vslord:yuanshao Yuan Shao boasts of how many men he has, {who}. I have had charge of granaries, and I ask how long he can feed them. Have you asked him?|袁紹愛誇兵多，{who}。我管過糧倉，只問一句：這麼多人，他養得起幾日？你問過他沒有？",
      "@vslord:lubu Lu Bu never stays behind his wall, {who}. He rides out to fight, and loses the town behind him. One day you will be in it. Let us talk.|呂布守不住城，{who}。他總要衝出去打，城便在背後丟了。哪天陷在城裡的就是你。咱們談談罷。",
      "@vslord:liubei Liu Bei has lost more towns than I have ever held, {who}. I do not say that he is a bad man. I say that he cannot keep a roof over you.|劉備丟過的城，比我守過的還多，{who}。我不說他人不好，只說他連個安身之處也給不了你。",
    ],
    spyHear: [
      "Bolt the door behind you, {who}. No, properly. I want to hear it. ...Good. Now nobody can walk in on us. What do you want?|把門閂上，{who}。……不對，要閂牢，我得聽見一聲響。好了，沒人闖得進來了。說罷，什麼事？",
      "Many people have asked me to open a gate, {who}. I always hear them out. There is not much else to do in a siege. Go on.|勸我開城門的人多了，{who}，每一個我都聽他說完。守城的日子長，閒着也是閒着。說罷。",
      "@vslord:caocao Cao Cao is my cousin. If he wants me, he can ask me by daylight. What is it that he had to send you here by night to say, {who}?|曹操是我堂兄。他要找我，大可白天來請。{who}，是什麼話，非要教你摸黑來說？",
      "@there:guanyu Guan Yu is on your side, {who}. So before I listen, tell me one thing. Is he outside my walls tonight, while you keep me talking?|關羽在你們那邊，{who}。聽你說之前，我先問一句：你在這裡同我說話，他是不是正在城外？",
    ],
    spyPitch: [
      "A town can live through any siege if it knows that help is coming, {who}. Who would come to help you? We would. We do not leave our own.|被圍的城，只要曉得有人來救，便守得住。{who}，你若被圍，誰會來救？我們會，我們從不丟下自己人。",
      "@unhappy You paid for the new nails in your gate out of your own pocket, {who}. I asked about it. With us, nobody has to do that.|城門上的新釘子，是你自己掏錢買的，{who}，我打聽過。在我們那裡，修城的錢歸主公出。",
      "@lord:caocao I was surrounded once, {who}, and my lord did not send somebody to save me. He came himself, at the head of his horsemen. Would yours?|有一回我給圍住了，{who}，主公不是派人來救，是他親自領着騎兵來的。你家主公肯麼？",
      "@great Yours is a good wall, {who}, and I never ask anybody to leave a good wall. But {their} is not worth guarding, and {lord} is.|你這牆是好牆，{who}。牆好，我本不勸人出來。可{their}不值得你守，{lord}才值得。",
    ],
    spyJoin: [
      "I will hold any place for as long as there is a reason to, {who}. You are right, there is none left here. I have drawn the bolt. Let us go.|有理由守，我便守到底，{who}。你說得對，這裡早沒有理由了。門閂我已抽了，走罷。",
      "@vslord:caocao I was only waiting for my cousin to ask me first. Tell Cao Cao that he took his time. Here are the keys, {who}. I am coming.|到底是一家人，我就等着他先開口。告訴孟德，他可真沉得住氣。……{who}，鑰匙拿去，我跟你走。",
    ],
    spyNo: [
      "No. Nobody has ever talked me out from behind a wall, {who}, and some of them waited for a year. Tell your lord not to wait.|不成。從來沒人能把我從牆後頭勸出來，{who}，有人在城外等過一年。告訴你主公，不必等了。",
      "@vslord:caocao No. If I opened the gate because my cousin knocked, {who}, he could never trust me with a gate of his own. He taught me that himself.|不成。堂兄一敲門我便開，{who}，往後他還敢把城門交給我守麼？這道理正是他教的。",
      "@there:zhouyu No. This is Zhou Yu's idea, {who}. He has always wanted to get me out from behind my walls. Tell him that it has not worked.|不成。這是周瑜的主意，{who}，我看得出來。他一向想引我出城。告訴他，這回也不靈。",
      "@vslord:sunjian No. Sun Jian takes towns with ladders and with fire, {who}. This is the first time that he has tried kind words. My answer is the same.|不成。孫堅攻城，不是爬梯便是放火，{who}，登門說好話倒是頭一回。可我的回話都一樣。",
      "@vslord:dongzhuo,year>=191 No. Dong Zhuo has built a wall as high as the capital's, {who}, to protect himself and his grain. A wall ought to protect the people.|不成。董卓砌了一道同京城一般高的牆，{who}，裡頭只護着他自己和他的糧食。牆是用來護百姓的。",
    ],
    spyTrap: [
      "You came in by the back gate, {who}. I had it nailed shut, and I sat and listened while you drew the nails. My men are all round you.|你是從後門進來的，{who}。那扇門我早教人釘死了。你一顆顆起釘子，我都聽着呢。如今四面都是我的人。",
      "@vslord:liubei,there:guanyu,year>=219 Guan Yu kept me looking at my front gate all day, {who}. So I knew that somebody would try the back one. Here you are.|關羽整日在我前門外擺陣，{who}，我便曉得後門必定有人來。果然等着了你。",
      "@vslord:sunquan,year>=213 People from across the river always come when the water is low, {who}. I keep a man who watches the mud. He found your footprints.|江那邊的人，總挑水淺時來，{who}。我派了一個人專看那片泥灘。他尋着腳印，便尋着了你。",
      "@vslord:caocao My cousin Cao Cao knows how I guard a town, {who}. He ought to have warned you. Anybody can get in. Nobody gets out.|我怎麼守城，我堂兄曹操最清楚，{who}，他該先提醒你。進來容易，出去，一個也不成。",
    ],
    spyCaught: ["I walked straight past your third sentry, and never saw him. That was well done. I am your prisoner. Who trained these men?|你第三個暗哨，我打他身邊走過，竟沒瞧見。布置得好，我認輸。……這些兵是誰帶出來的？"],
    spyCell: ["I looked at your walls from outside for two days, {lord}, and thought them good. Now that I am locked up inside them, I am sure of it.|{lord}，你這城牆，我在外頭看了兩天，覺得好。如今給關在裡頭，更曉得是真好。"],
    spyLetter: ["{lord}: I am leaving your service. I never lost you a gate. I locked the last one behind me. The key is under the third stone. Cao Ren.|{lord}：我走了，另投別家。你的城門，我一座沒丟過。最後這座也鎖好了，鑰匙在石階底下。曹仁。"],
    allyGo: ["@!ruler I know how to keep an enemy outside, my lord. I have never yet asked one to come in and be a friend. I shall try it on {who}.|把敵人擋在城外，我拿手，主公。請敵人進來做朋友，我沒做過。這回就拿{who}試試。"],
    allyAsk: [
      "This is a drawing of the wall that we are building against you, {who}. You may keep it. We would sooner be your allies, and stop building.|這張圖，{who}，是我們為防你正在砌的牆，送給你。我們更願與你結盟，這牆就不砌了。",
      "@vs:sunquan,lord:caocao,year>=219 We have fought over each other's walls for years, Lord Sun, and never once talked. I have come because we now have the same enemy. Guan Yu.|你我為彼此的城牆打了多年，吳侯，卻從沒坐下說過話。今日我來，是因為如今我們有同一個對頭：關羽。",
      "@vs:sunjian They say that you are always first up the ladder, Lord Sun. I am always the man at the top. I would sooner be your ally than meet you there.|聽說孫將軍攻城，總是頭一個上梯子。我呢，總是守在梯子頂上的那個。不如結個盟，免得在那裡碰面。",
    ],
    allyPitch: [
      "@near I put four hundred men on the wall between us every night, {who}, and so do you. Make peace with us, and we can both use them elsewhere.|你我之間那道牆，我一夜要站四百人，{who}，你也一樣。兩家講和，這些人便都能調去別處。",
      "@vs:sunquan,lord:caocao,year>=219 Guan Yu is looking at my gate, Lord Sun, and at nothing else. I can hold it for months. Meanwhile his own cities stand open behind him.|關羽眼裡只有我那座城門，吳侯，我守得住幾個月。這工夫，他自家的城池在背後全空着。",
      "I do not make promises quickly, {who}. Before I lean on a wall, I look for the crack in it. I looked for one in this treaty, and found none.|我許諾不快，{who}。一道牆，我總要先找找哪裡有裂縫，才敢靠上去。這份盟約我找過了，沒有。",
    ],
    allyFor: ["@!ruler Sign it, my lord. I can hold our walls against one enemy. Against two, I must choose which gate to lose. With {who} beside us, there is one.|簽了罷，主公。來一路敵人，城我守得住。來兩路，我便得挑一座門去丟。與{who}結盟，就少一路。"],
    allyAgainst: [
      "@!ruler I would not, my lord. An ally walks in and out of our gates, and sees which of them are weak. I do not trust {who} as far as that.|不可，主公。盟友進進出出，我們哪座門不結實，都看在眼裡。{who}我還信不到這個地步。",
      "@vs:liubei,!ruler Refuse, my lord. If Liu Bei comes in, the people of half a province come in behind him. He never leaves them. We cannot feed them all.|不可，主公。劉備一進門，後頭便跟着半州的百姓，他從來不肯丟下。那麼多張嘴，我們養不起。",
    ],
  },

  xuhuang: {
    spyGo: [
      "@lord:caocao,year>=196 A friend came to my tent one night, and talked me into joining you, my lord. I remember all that he said. I shall say it to {who}.|當年有位故人夜入我帳中，勸得我來投主公。他說過的話，末將都記得。今夜便照樣說給{who}聽。",
      "I have learned the way in, my lord, and the way out. If I do this well, {who} will be walking beside me when I come back.|進城的路、出城的路，主公，末將都探明了。若是辦成，回來時身旁便多一個{who}。",
    ],
    spyAsk: [
      "I carry no blade, {who}, and there is nobody outside. You may call your guard whenever you please. I ask to be heard first.|我身上無刃，{who}，門外也無人。你要喊衛士，隨時可喊。只求先聽我說完。",
      "@vs:guanyu We are both from Hedong, Yunchang, and we were friends before we were enemies. I was sent to persuade you. First, tell me how you are.|雲長，你我同是河東人，先是朋友，後來才各為其主。今夜我奉命來勸你。勸你之前，先問一聲：可好？",
      "@vslord:zhangjiao I have served beside men who once wore the yellow scarf, {who}. They told me that nobody there ever gave a clear order. Is it still so?|我與從前裹過黃巾的人同營當過差，{who}。他們說，那邊從來沒人下得明白軍令。如今還是這樣麼？",
      "@vslord:machao/hansui,year>=211 I have found a place where the Wei River can be forded, {who}, and our army will soon be across. I wanted to speak to you before it comes.|渭水何處能渡，我已探明，{who}，我們大軍不日便到。趁還沒開戰，我想先同你說幾句。",
    ],
    spyHear: [
      "My men sleep in their armour when I am away from the line, {who}. For their sake, be brief.|我一離開陣前，弟兄們便和甲而睡，{who}。看在他們份上，請長話短說。",
      "@there:guanyu Did Guan Yu send you? ...No. He is my friend. He would have come himself, and by the front gate. Say what you have to say, {who}.|是雲長教你來的？……不是。他是我故人，若是他，定會親自來，還走正門。{who}，你說罷。",
      "@vslord:caocao They say that Cao Cao only sends by night for the people whom he truly wants, {who}. I did not think that I was one of them. Go on.|聽說曹公真看重誰，才派人夜裡去請，{who}。沒想到，我也算一個。說罷。",
      "@vs:guanyu We have never lied to each other, Yunchang, so let us not begin tonight. I can guess why you have come. Sit down, and say it.|雲長，你我從不說假話，今夜也不必。你為何而來，我猜得到。坐下，直說罷。",
    ],
    spyPitch: [
      "I promise only what I can prove, {who}. A post, a company of your own, and fair orders. Here it is in writing, with the seal on it.|我只許拿得出憑據的東西，{who}：一個職位，一隊人馬，賞罰分明。白紙黑字在此，蓋了印的。",
      "@unhappy,year>=196 A good bird chooses its tree, {who}, and a good officer chooses his lord. A friend told me that, on a night like this, and I went with him.|良禽擇木而棲，賢臣擇主而事，{who}。當年也是這樣一個夜裡，故人說給我聽，我便跟他走了。",
      "@debt You owe my lord your life, {who}, and he has never asked for it back. I was brought up to pay what I owe. I think that you were too.|{who}，你欠我主公一條命，他從沒開口討過。我自小便知道，欠了的要還。想來你也一樣。",
      "@mate {friend} serves beside me now, {who}, and often speaks of you. There is an empty place next to us in the line. I have kept it for you.|{friend}如今與我同營，{who}，時常提起你。列隊時，我們身旁空着一個位置，是替你留的。",
    ],
    spyJoin: [
      "I will come. But I will not hurt {lord}, nor take anything that is not mine. If your lord wants more than that, {who}, go home without me.|我去。但我不傷{lord}分毫，也不帶走一件別人的東西。你家主公若還要別的，{who}，就請自便。",
      "@unhappy I gave my lord honest advice three times, {who}, and he has not answered once. I take that for his answer. I will come with you.|我向主公進諫了三回，{who}，他一回也沒答。不答，便是答了。我跟你走。",
      "@vslord:caocao I once watched Cao Cao's army march past, {who}. Ten thousand men, and not one of them broke the line. I want to serve in such an army. Yes.|曹公行軍，我在道旁看過，{who}。一萬人走過去，沒有一個亂了行列。我就想在這樣的軍中效力。走罷。",
    ],
    spyNo: [
      "No. I answer for every watch on this wall tonight, {who}. My men believe that I shall be here in the morning, and I shall be.|不成。今夜牆上每一班哨都由我擔着，{who}。弟兄們信我天亮時還在這裡，我便在這裡。",
      "@vs:guanyu No, Yunchang. You are my friend, and you always will be. But that is between you and me, and this is my duty to my lord.|不成，雲長。你是我朋友，一輩子都是。可那是你我的私情，這是我對主公的本分。",
      "@there:guanyu No. But greet Guan Yu for me, {who}. Tell him that I am still his friend, and that I still serve my own lord.|不成。可替我問候雲長，{who}。就說我還當他是朋友，也還侍奉我自己的主公。",
      "@lord:caocao No. When a battle is nearly lost, my lord calls for me, {who}, because he knows that I will still be there. I shall not fail him.|不成。仗打到最難的時候，主公便叫我，{who}，因為他曉得我必定還在。我不能教他叫空。",
      "@vslord:dongzhuo No. Dong Zhuo's army keeps no list of its dead, {who}. I asked. I will not lead men for somebody who does not count them.|不成。董卓軍中，連陣亡的名冊都沒有，{who}，我問過。死了多少人都不數的主公，我不替他帶兵。",
    ],
    spyTrap: ["I change the password every evening, {who}. The one that you gave my sentry was yesterday's. You are surrounded.|口令我每日黃昏必換，{who}。你答我哨兵的，是昨日那個。你已經給圍住了。"],
    spyCaught: ["You have me, and the fault is my own. I studied your gate for two days, and never thought of the men whom you had hidden by the well.|我被擒，過錯在我。城門我探了兩日，卻沒想到你在井邊伏了人。"],
    spyCell: ["I hurt nobody, {lord}, and I broke no lock. Somebody in this town opened the door for me. You may ask all day. I will not say who.|我沒有傷人，{lord}，也沒有撬鎖。門是城裡有人替我開的。是誰，你問上一天，我也不說。"],
    spyLetter: [
      "{lord}: I have gone to serve another lord. I return your seal, and the list of my men. They are all here but one. Xu Huang.|{lord}：末將另投他處了。印信、名冊一併奉還。全軍點過，個個都在，只缺我一人。徐晃。",
      "@lord:caocao My lord: You once praised the good order of my camp. I leave it as you saw it. I can serve you no longer, and I will not pretend. Xu Huang.|主公：你曾稱讚我治營齊整。營盤我照原樣留下了。末將不能再侍奉你，也不願假裝。徐晃。",
    ],
    allyGo: ["@lord:caocao,vslord:sunquan,year>=219 You want me to win Sun Quan over, my lord, so that he will attack Guan Yu. Guan Yu is my friend. But this is my duty. I leave at dawn.|主公要我去說動孫權，合攻關羽。雲長是我故人。可這是公事，末將天明便動身。"],
    allyAsk: [
      "@vs:sunquan,lord:caocao,year>=219 In nine days I march against Guan Yu, Lord Sun, whether you help us or not. I have come to ask you to attack him on the same day.|九日之後，我便出兵攻打關羽，吳侯，你幫不幫都一樣。我來，是想請你同一日動手。",
      "I have three things to say, {who}. We do not wish to fight you. We wish for an alliance. And what we promise, we shall do. That is all.|要說的有三件，{who}：我們不想同你打；我們想同你結盟；許下的事，我們必定做到。說完了。",
    ],
    allyPitch: [
      "@vs:sunquan,year>=219 Guan Yu is kind to his soldiers, Lord Sun, and he looks down on great lords. He does not think you dangerous. He has forgotten to watch you.|雲長待士卒寬厚，卻看不起諸侯，吳侯。他不把你放在眼裡，背後竟忘了防你。",
      "Every word that I have said to you, {who}, I shall repeat to my own lord. Send somebody with me to hear it. We have nothing to hide.|方才同你說的，{who}，末將回去當着主公，一字不改再說一遍。你可派人同去聽。我們沒什麼要瞞的。",
    ],
    allyFor: ["Accept it, my lord. I read it as I would read an order. It says plainly what {who} will do, and on what day. I could plan a war on it.|可以應，主公。末將把它當軍令讀了一遍，{who}幾時做什麼，寫得明明白白。憑這個，仗便好打。"],
    allyAgainst: [
      "Refuse it, my lord. It is full of friendship, and it never says what {who} will do, or when. I could not march on a promise like that.|不可應，主公。通篇說的是交情，{who}幾時出兵，出多少，一字沒提。憑這個，末將動不了身。",
      "@vs:lubu Refuse, my lord. Lu Bu means every promise when he makes it. Then he meets somebody else, and makes another. We could not rely on him.|不可應，主公。呂布許諾時倒是真心的，可一轉頭，又許給別人了。這樣的盟友，倚靠不得。",
    ],
  },

  zhenji: {
    spyGo: [
      "Soldiers are searched at every gate, my lord. Nobody searches a woman with a zither. I shall reach {who} before any of your generals could.|過關的兵，門門要搜，主公。抱琴的女子，沒人搜。要見{who}，我比你帳下哪位將軍都快。",
      "@with:caopi Please do not tell my husband where I have gone, my lord. He would write a poem about it, and then all of {city} would know.|主公，別告訴夫君我去了哪裡。他必要寫成詩，到時{city}滿城都曉得了。",
    ],
    spyAsk: [
      "I played my zither under your wall until the sentry wept and let me in, {who}. It was a trick, and I am sorry for it. I had to see you.|我在牆下撫琴，守卒聽哭了，便放我進來，{who}。這是騙人的法子，我過意不去。可我非見你不可。",
      "You sit up late alone, {who}. I know what that is. I did it for years, in a house where nobody talked to me. May I sit with you a little?|你獨自坐到這樣晚，{who}。這滋味我懂。從前在一個沒人理我的家裡，我也坐過許多年。陪你坐坐可好？",
      "@vs:caopi It is a long time since you looked at me like that, Zihuan. But I did not come for a poem. I came to ask you to come home with me.|子桓，你許久沒這樣看過我了。可我今夜不是來聽詩的，是來求你同我回家。",
      "@vslord:yuanshao When I was a girl, everyone told me that Yuan Shao's was the happiest house in the north, {who}. Tell me, are you happy in it?|我做女兒時，人人都說袁家是河北最有福的人家，{who}。你同我說實話，你在這裡，可快活麼？",
      "@vslord:caocao,year>=204 In Cao Cao's house they write poems about me, {who}, and nobody asks me what I think. Do they ask you? That is why I have come to see you.|曹家人愛寫詩，寫我像雲，像雁，{who}，卻從沒問過我想什麼。他們可曾問過你？今夜我就為這個來的。",
      "@vslord:dongzhuo I came through this whole house in the dark, {who}, and I heard nobody sing, and nobody laugh. I have come to ask you to leave it.|這座府第我一路走進來，{who}，沒聽見一個人唱，也沒聽見一個人笑。我是來勸你離開的。",
    ],
    spyHear: [
      "Please speak low, {who}. My maid sleeps behind that screen. If she hears you, she must either betray me or lie for me. What is it?|請低聲些，{who}。丫鬟睡在屏風後頭，她若聽見，不是要告發我，便是要替我說謊。有什麼事？",
      "@vs:caopi You came yourself, Zihuan? You always write to me, and you never come. What has happened?|你親自來了，子桓？你一向只寄信，人總是不來。出了什麼事？",
      "@vslord:caocao Cao Cao collects singers, and books, and generals, {who}. Which of them does he want me to be? ...I had better know. Go on.|曹公收歌伎，收藏書，也收名將。{who}，他要我去做哪一種？……我總得問問明白。你說罷。",
      "@there:caopi,year>=204 Is my husband well, {who}? Does he still sit up at night, writing with the window open? He will catch cold. ...Forgive me. Go on.|夫君可好，{who}？夜裡寫詩，窗子還開着麼？會着涼的。……對不住，你說罷。",
    ],
    spyPitch: [
      "I cannot tell you that you will be safe with us, {who}. I can tell you that if you are unhappy, somebody will see it, and ask you why.|我不敢說在我們那裡一定平安，{who}。我只敢說，你若是不快活，會有人瞧見，會來問你。",
      "@unhappy When I was unhappy, I dressed my hair so finely that nobody looked at my face. You hide it well too, {who}. Come where you need not hide it.|我不快活時，便把頭髮梳得極好看，教人不看我的臉。你也藏得很好，{who}。到不必藏的地方來罷。",
      "@virtue In a famine, when I was a girl, I had to beg my mother to open our barns to the poor. Nobody has to beg my lord, {who}. He does it unasked.|我小時候鬧饑荒，是我求母親開倉濟貧的。{who}，我主公開倉，從來不必人求。",
      "@mate {friend} sets a cup for you at supper, {who}, and puts it away again when you do not come. I have seen it. Come and drink from it.|{friend}每晚開飯，總替你擺一隻杯子，{who}，等你不來，再收起去。我親眼見的。來喝一杯罷。",
    ],
    spyJoin: [
      "Yes, I will come. The jade and the silk that they gave me can stay here. I shall take only my own comb. Lead the way, {who}.|好，我跟你走。他們給的玉器綢緞，都留在這裡，我只帶自己的那把梳子。{who}，帶路罷。",
      "@vs:caopi Yes, I will come home with you, Zihuan. Hold the ladder steady. And promise me that you will not write a poem about tonight.|好，子桓，我同你回家。把梯子扶穩。還有，答應我，今夜的事不許寫進詩裡。",
      "@vslord:liubei Yes. People follow Liu Bei because they want to, {who}. I have always been taken from one house to another. For once I should like to walk.|好。聽說百姓是自願跟着劉公走的，{who}。我總是教人從這家帶到那家。這一回，我想自己走。",
    ],
    spyNo: [
      "No. If I went with you, {who}, people would say that you had stolen something pretty. I am staying. For once, I have chosen for myself.|不去。我若跟你走，{who}，人家只會說，你偷走了一件好看的東西。我留下。總算有一回，是我自己選的。",
      "No, {who}. I have only just begun to feel at home here. I know which stair creaks, and who sings in the kitchen. I cannot start again.|不去，{who}。這裡我剛住慣，哪一級樓梯會響，廚下是誰在唱曲，我都曉得了。教我再從頭來過，我不忍。",
      "@vs:caopi No, Zihuan. You have told me how lonely you are, and you told it beautifully. You have not once asked whether I am. Go home.|不，子桓。你說自己如何寂寞，說得極美。可你一句也沒問過，我寂不寂寞。回去罷。",
      "@vslord:dongzhuo No. I have heard what becomes of the women in Dong Zhuo's palace, {who}, and so have you. How can you ask me to go there?|不去。董卓府中的女子是什麼下場，我聽說過，{who}，你也聽說過。這話你怎麼問得出口？",
      "@with:caopi No. My husband is not an easy man, {who}. But every night he leaves a lamp lit for me in the passage, and he thinks that I do not know it.|我不走。夫君不好相與，{who}。可他每夜都在廊下替我留一盞燈，還當我不知道是他。",
      "@vslord:yuanshao No. In Yuan Shao's house the sons sit at one table and hate one another, {who}, and the wives must smile at them all. I could not bear it.|不去。袁家的兒子同席吃飯，個個彼此記恨，{who}，做媳婦的還得對誰都笑。這日子我過不了。",
      "@vslord:liubei No. Each time that Liu Bei loses a battle, his wives are left behind, {who}. I do not say that he means it. But I cannot run fast.|不去。劉備每打一回敗仗，夫人便落在後頭，{who}。我不說他有心。只是我跑不快。",
    ],
    spyTrap: [
      "I am sorry, {who}. My people told me of a guest whom nobody had invited, and I had to call the guards. They will not hurt you.|對不住，{who}。手下人說，今夜來了位沒人請的客，我只好叫了衛士。他們不會傷你。",
      "@vs:caopi You stood outside so long, Zihuan, thinking of the right words, that the guards had time to come. I am sorry. You cannot leave now.|子桓，你在門外站了那樣久，想頭一句該怎麼說，衛士便趕到了。對不住，你走不脫了。",
    ],
    spyCaught: ["I knew that I might be caught, and I was more afraid of not coming at all. I am your prisoner. I shall be no trouble to you.|來之前我便想過，也許會給捉住。可不來，我更怕自己後悔。我聽憑處置，不教你們為難。"],
    spyCell: [
      "Do not be gentle with me because I am a woman, {lord}. I lied to your sentry, and I came to steal one of your officers. Judge me for that.|{lord}不必因我是女子，便手下留情。我騙了你的守卒，來挖你的人。該怎麼判，便怎麼判。",
      "@vs:caocao You came down to the prison yourself, Lord Cao? A clerk could have questioned me. Then you did not come to ask. You came to look.|曹公親自到牢裡來？審問犯人，差個小吏便夠了。想來你不是來問話的，是來看人的。",
    ],
    spyLetter: [
      "{lord}: I have gone. I leave you my zither, in tune. When I was lonely here, it was all I had to talk to. Let somebody play it. Zhen.|{lord}：我走了。琴留給你，弦已調好。在這裡寂寞時，我只有它可以說話。請教人常彈一彈。甄氏。",
      "@lord:caocao,with:caopi My lord: I have gone. Please give your son back his poems. He wrote so many about me, and he hardly ever came to see me. Zhen.|主公：我走了。請把令郎的詩稿還給他。他寫了我那麼多首，人卻難得來看我一回。甄氏。",
    ],
    allyGo: ["A general would go to {who} and count the guards, my lord. I shall ask to see the garden. People say far more when they show you flowers.|換個將軍去見{who}，必定數衛士，主公。我只請主人帶我看看園子。人在花間，話便多了。"],
    allyAsk: [
      "Other lords begin by telling me how strong they are, {who}. You began by offering me a chair. So I dare to ask you for an alliance.|旁的諸侯，開口先說自己多強，{who}。你卻先讓我坐。所以我敢開口，求你與我們結盟。",
      "@vs:caocao You love songs, Lord Cao, and you never have one peaceful evening to hear them in. I have come to offer you peace, and an ally.|曹公愛聽曲，卻從沒有一個太平的晚上好好聽。我來，是想送你一份太平，與你結盟。",
      "@vs:yuanshao When I was a girl, your horsemen rode past our house, Lord Yuan. My sisters ran to look at them. Now I have come to ask you for an alliance.|我小時候，袁公的兵馬打門前過，姊姊們都跑去看。如今輪到我親自登門，求你結盟。",
      "@vs:liubei An old man on the road told me that you once carried his bundle for him, Lord Liu. So I was glad to be sent to you, to ask for an alliance.|劉公，路上有位老人說，你替他背過包袱。所以派我來同你議盟，我心裡是高興的。",
    ],
    allyPitch: [
      "If we go on fighting, {who}, both our houses will hold funerals before the year is out. An alliance costs one sheet of paper. Please sign.|再打下去，{who}，不出今年，你我兩家都要辦喪事。結盟，不過費一張紙。我求你簽了它。",
      "@old My lord has kept all your old letters, {who}. I have seen the box, and there is no dust on it. Nobody does that for an enemy.|你從前寫的信，我主公都收着，{who}。那匣子我見過，一點灰也沒有。對仇人，沒有誰會這樣。",
    ],
    allyFor: ["Please agree to it, my lord. There are women near that border who have fled from home four times this year. This would let them stay.|求主公應下。邊境上有些婦人，今年逃難已逃了四回。結了盟，她們便可安心住下了。"],
    allyAgainst: [
      "I would not, my lord. The letter praises your hall, and your health, and you. There is not one promise in it that {who} would have to keep.|主公，我看不可應。這信誇了廳堂，誇了氣色，也誇了主公。{who}要守的諾，卻一條也沒寫。",
      "@vs:dongzhuo,year>=191 Please do not sign it, my lord. Dong Zhuo burned Luoyang, the capital itself. How long would our own home be safe with such a friend?|求主公莫要應。董卓連京城洛陽都燒了。交上這樣的朋友，我們的家又保得住幾時？",
    ],
  },

  yuejin: {
    spyGo: [
      "First over the wall. I know that part, my lord. But I've always had an army behind me, and tonight there's only me. I'll find {who}.|頭一個翻牆，這個我會，主公。可往常身後總有一支兵，今夜就我一個。放心，{who}我找得到。",
      "@lord:caocao I'm no talker, my lord. Give me a wall, and I'll climb it. ...Very well. I'll climb the wall first, and then I'll talk to {who}.|我不會說話，主公。給我一面牆，我倒爬得上去。……好罷，我先爬牆，爬完了再同{who}說。",
    ],
    spyAsk: [
      "I came over the wall, {who}. Yes, I saw that there was a gate. It's habit. Don't shout. I only want to talk.|我翻牆進來的，{who}。是，我瞧見有門了，慣了。別喊，我只想說幾句話。",
      "You know me, {who}. I'm the short one who's always first up the ladder. You used to throw rocks at me. Tonight I've only come to talk.|你該認得我，{who}。攻城時頭一個上雲梯的矮個子，便是我。往常你拿石頭砸我，今夜我是來說話的。",
      "@vslord:yuanshao I've climbed over many of Yuan Shao's walls, {who}, and I never once met him on top of one. He lets others die for him. Let's talk.|袁紹的牆，我翻過不少，{who}，沒有一回在牆頭遇見他。他只教旁人替他送命。咱們談談。",
      "@vslord:lubu One day somebody will shut Lu Bu up in a town, {who}, and his fine horses won't help him. I know how sieges end. Let's talk before then.|哪天有人把呂布圍在城裡，{who}，他的好馬便沒用了。圍城是什麼下場，我清楚。趁早，咱們談談。",
    ],
    spyHear: [
      "You got over my wall in this wind, {who}? I know what that takes. Sit down. You've earned a hearing. I promise nothing more.|這麼大的風，你翻過了我的城牆，{who}？這可不容易，我是內行。坐罷，話我聽，旁的不敢許你。",
      "@vslord:caocao I was only Cao Cao's clerk when I began, {who}. I carried his ink. I thought that he'd forgotten me. What does he want with me now?|我起初不過是曹公帳下一個小吏，{who}，替他捧墨的。我還當他早忘了我。如今找我做什麼？",
      "@vslord:sunquan,year>=213 I've sat in Hefei for years, watching Sun Quan's sails, {who}. He usually sends an army. Why has he sent you?|我在合肥看孫權的船帆，看了許多年，{who}。往常他來的是大軍。這回怎麼派了你？",
    ],
    spyPitch: [
      "Somebody has to be first, {who}. I go up a wall, and then the others dare to. Come now, and you lead. Wait, and you'll only follow.|總得有人當頭一個，{who}。我一上牆，旁人便都敢爬了。今夜來，你是領頭的；再等，便只好跟在人後頭。",
      "@great When did {their} last go near a battle, {who}? My lord stands at the foot of the wall, and holds the ladder for me. Come and see.|{their}上回親臨戰陣，是什麼時候，{who}？我攻城時，我主公就在牆根下替我扶梯子。你來看看。",
      "@gold They'd pay you this much for taking a whole wall, {who}, with rocks coming down on you. Tonight you only have to walk out of the door.|打下一整面牆，頂着滾石，才賞得這麼多，{who}。今夜你只消走出這扇門。",
    ],
    spyJoin: [
      "I've made up my mind. I'm coming. Where's your rope? I'll go first, {who}, I always do. You keep behind me, and don't look down.|想定了，我去。繩子在哪兒？我走前頭，{who}，向來如此。你跟着我，別往下看。",
      "@vslord:caocao I'll come. Cao Cao gave me my first post. Here they never let me go in first. Let's go, {who}. The wall's this way.|我去。頭一份差使就是曹公給的，這裡卻從不教我打頭陣。走罷，{who}，牆在這邊。",
      "@vslord:sunquan,with:zhangliao,year>=213 There are three generals in Hefei, and we've quarrelled every day for years. I've had enough. I'll come, {who}. Where's the boat?|合肥城裡三個將軍，吵了許多年，沒一日消停。我受夠了。我去，{who}。船在哪裡？",
    ],
    spyNo: [
      "No. I've spent my life climbing into towns, {who}. Now that I'm inside one, you want me to climb out. Go home the way you came.|不去。我這輩子都在翻牆往城裡打，{who}。好容易在牆裡頭了，你卻勸我翻出去。原路回罷。",
      "@lord:caocao No. I'm short, and everyone took me for a clerk. Then my lord saw me run at a gate, and gave me soldiers. I won't leave him, {who}.|不去。我個子矮，人人當我只配做小吏。主公見我衝過一回城門，便給了我兵。{who}，我不會離開他。",
      "@vslord:sunquan,with:zhangliao,year>=213 No. Zhang Liao and I can't stand each other, {who}. But if I were surrounded, he'd ride out for me, and I'd do it for him. I'm staying.|不去。張遼與我誰也看不慣誰，{who}。可我若被圍，他必殺出來救。換了他，我也一樣。",
      "@vslord:sunquan,year>=213 No. It's all boats and water over there, {who}, and I climb walls. What would Sun Quan do with me? Send me up a mast?|不去。那邊不是船便是水，{who}。我只會爬牆，孫權要我做什麼？爬桅杆麼？",
      "@vslord:liubei No. People open their gates to Liu Bei because they like him, {who}. I only know how to break in. He'd have no use for me.|不去。劉備得城，靠的是人家喜歡他，自己開門，{who}。我只會硬打進去，他用不上我。",
    ],
    spyTrap: [
      "There's one place where that wall can be climbed, {who}. I've climbed enough of them to know. I've had men waiting there for a month.|那面牆，只有一處翻得過，{who}。我翻了一輩子牆，一看便知。我派人守了一個月，等着你了。",
      "@vslord:sunjian Caught you, {who}. Sun Jian goes first over every wall, the same as I do. I was hoping that he'd come himself. You'll have to do.|逮着你了，{who}。孫堅攻城，同我一樣，總是頭一個上。我還盼他親自來。罷了，是你也成。",
    ],
    spyCaught: ["First over the wall, and first to be caught. It was bound to happen to me one day. All right. Lead the way.|翻牆我頭一個，挨捉也是頭一個。遲早輪到我。行，帶路罷。"],
    spyCell: ["Your east wall's too low, {lord}. I was over it before your sentry turned round. You've caught me, so I may as well tell you. Mend it.|{lord}，你東邊那面牆太矮，守兵還沒轉身，我便過來了。反正已給你捉住，告訴你也罷。修一修。"],
    spyLetter: [
      "{lord}: I've gone to another lord. The men you gave me were good men. I've left you every one of them. Look after them. Yue Jin.|{lord}：我投別家去了。你給我的兵都是好兵，我一個沒帶走，請好好待他們。樂進。",
      "@lord:caocao My lord: Tomorrow you'll look for me in the front rank, and I won't be there. I've gone over. I'm sorry that you'll have to look. Yue Jin.|主公：明日陣前，你定會往最前頭找我，我卻不在了。我已另投他人。對不住，教你白找一回。樂進。",
    ],
  },

  lidian: {
    spyGo: ["I have read a great many stories about an errand like this, my lord. In half of them the envoy dies. I shall be careful with {who}.|這樣的差使，史書裡寫過許多回，主公，一半的使者沒能回來。見了{who}，末將會小心。"],
    spyAsk: [
      "Yours is the only lamp still lit in this street, {who}. So I knew that you could not sleep either. May I tell you why I came?|滿街只剩你這盞燈了，{who}，我便曉得你也睡不着。容我說說，為何而來？",
      "@vslord:yuanshao I have read how great houses fall, {who}. The father favours one son, and the officers begin to take sides. Has it begun in Yuan Shao's?|豪門是怎麼敗的，書上都寫着，{who}：父親偏疼一個兒子，底下便各自站隊。袁紹家裡，開始了沒有？",
    ],
    spyPitch: [
      "In every history somebody sees that the lord will fall, {who}, and stays at his desk, and falls with him. Do not let that be you. Get up.|每部史書裡都有這樣一個人，{who}：早看出主公要敗，卻坐着不動，陪他一起敗。別做那個人。起來罷。",
      "@lord:caocao,with:zhangliao,year>=199 Zhang Liao once rode with the men who killed my uncle, {who}. Now he and I guard one wall together. Think what sort of lord can ask that.|張遼的舊同袍殺了我叔父，{who}，如今我與他守同一面牆。能教我們這樣的，是怎樣一位主公，你想想。",
    ],
    spyCaught: ["I have read about envoys who were caught, many times. Now I am one of them. I only hope that mine is not one of the short chapters.|使者被擒的故事，我讀過許多回，如今輪到自己了。只盼我這一篇，別寫得太短。"],
    spyHear: [
      "@vslord:sunquan,year>=213 You find me reading an old history, {who}, and somebody in it is being talked into treason. Go on. I shall compare the two of you.|{who}，我正讀《左傳》，恰好讀到有人勸人叛主。你說罷，我對照着聽。",
      "@vslord:sunquan,there:lumeng,year>=213 I hear that Lü Meng has taken to books. Did he find this plan in one of them, {who}? ...Then I have probably read it too. Go on.|聽說呂蒙也讀起書來了。{who}，這一計可是他從書裡翻來的？……那本書我多半也讀過。你說罷。",
    ],
    spyJoin: ["@vslord:sunquan,year>=213 I have warned them here for years, {who}. They thank me, and they do not listen. Yes, I will come. But bring a cart. My books come too.|這些年，我句句提醒他們，{who}。人人道謝，沒人聽。好，我去。可得弄輛車來，我的書也要帶走。"],
    spyNo: [
      "@vslord:sunquan,with:zhangliao,year>=213 No. You heard that I do not speak to Zhang Liao, and it is true. But I would sooner die beside him, {who}, than open this gate to you.|不去。你聽說我不同張遼說話，不錯。可要我給你開城門，{who}，我寧可與他死在一處。",
      "@vslord:sunquan,year>=213 No. Whenever a town falls by treason, {who}, the histories remember who opened the gate. They shall not remember me for that.|不去。每逢有人獻城，{who}，史書上必定記着是誰開的門。這樣的名，我不留。",
    ],
  },

  yujin: {
    spyGo: ["I have never entered a camp without a pass, my lord. Tonight I must do it in disguise, to see {who}. I ask for this order in writing.|末將入營，向來要有令牌，主公。今夜卻要改扮了混進去見{who}。此行請賜手令。"],
    spyAsk: ["By our law, an officer who leaves camp at night gets forty strokes, {who}. I have left mine to see you. You may judge that I am in earnest.|依我軍令，夜裡出營者杖四十，{who}。我為見你，出了營。你便曉得，我不是來說笑的。"],
    spyPitch: [
      "With us, a general and a cook are punished by the same law, {who}, and rewarded by it too. Nobody is a favourite. Can you say that here?|在我們那裡，將軍與伙夫守同一條軍法，{who}，賞也一樣，罰也一樣，沒有誰受偏袒。這裡可是這樣？",
      "@vslord:yuanshao,year>=200 I have watched Yuan Shao's camp for a month, {who}. Four men give orders in it, and each cancels the last. You cannot win from such a camp.|袁紹的營盤，我看了一個月，{who}。發令的有四個人，後一個總把前一個的改了。這樣的營，打不了勝仗。",
    ],
    spyCaught: ["I am taken inside your lines, at night, without a pass. My own law allows no excuse for that, and I shall not make one. Proceed.|夜裡無令入營，當場被擒。依我自己的軍法，也無可辯駁。我不辯。照章辦罷。"],
    allyGo: ["I am not liked, my lord. People sign whatever I put before them, so that I shall go away. It may be of use with {who}.|末將不討人喜歡，主公。旁人見了我遞的文書，總是快快簽了，好打發我走。見了{who}，興許用得上。"],
    allyAsk: ["@vs:sunquan,year>=219 I do not pay compliments, Lord Sun. My lord asks you to attack Guan Yu on the same day as we do. Here is the day. Your seal goes there.|末將不會說客套話，吳侯。我主公請你與我們同日出兵，夾攻關羽。日子在此，請你用印。"],
    allyPitch: ["@vs:sunquan,year>=219 Guan Yu has emptied two cities behind him to fill his lines, Lord Sun. It breaks every rule of war. Whoever breaks a rule should pay for it.|關羽抽空背後兩座城，去填前面的營，吳侯。兵法上沒有這樣的道理。壞了規矩便該受罰，請你去罰他。"],
  },

  chengyu: {
    spyGo: ["If I am caught, my lord, you lose one man and one horse. If {who} comes back with me, they lose one of their best. I like that sum.|我若被捉，主公折的不過一人一馬。{who}若肯跟我回來，他們便折一根棟樑。這筆帳划算。"],
    spyAsk: ["I have made two lists, {who}. One is what {their} has tonight. The other is what will be left in a year. It is very short. Read it.|我列了兩張單子，{who}：一張是{their}今夜有的，一張是一年後還剩的。後一張短得很。你看看。"],
    spyPitch: [
      "I do not talk of feelings, {who}. We reckon that you are worth four thousand men. {their} reckons that you are worth your pay.|我不談人情，{who}。在我們眼裡，你抵得四千精兵。在{their}眼裡，你只抵一份俸祿。",
      "@vslord:yuanshao,year>=200 I once held a town with seven hundred men, {who}, and Yuan Shao marched his whole army past it. A lord who misses such a chance loses wars.|我以七百人守過一座小城，{who}，袁紹領着大軍繞城而過，連打也不打。這樣的機會都看不見，他贏不了。",
    ],
    spyCaught: ["I reckoned on two guards, both of them asleep. There were three, and they were awake. The mistake is mine. I am your prisoner.|我算的是兩個守卒，都睡着了。來的是三個，都醒着。是我算錯了，我認。"],
  },

  xunyou: {
    spyGo: ["My wife thinks that I have gone to buy horses, my lord. Only you know that I am going to {who}. I should like it to stay so.|內人只當在下是出門買馬，主公。去見{who}這件事，除了你沒人曉得。還望不要說出去。"],
    spyAsk: ["You have not seen me, {who}, and I was never here. If we are agreed about that, I should like to sit down and tell you something.|你沒見過我，{who}，我也沒來過。這一節若是說定了，我便坐下，同你說一件事。"],
    spyPitch: [
      "I have twelve good reasons why you should come, {who}. Here is one. {their} does not know where you are tonight, and has not asked.|勸你過來的道理，我有十二條，{who}，只說一條：你今夜在哪裡，{their}不曉得，也沒問過。",
      "@vslord:yuanshao,year>=200 Yuan Shao has more men than we have, {who}, and more grain. And yet every night somebody walks from his camp to ours. Ask yourself why.|袁紹兵比我們多，糧也比我們足，{who}。可夜夜有人從他營裡走到我們營裡來。你想想是什麼緣故。",
    ],
    spyCaught: ["You have caught me, but you will learn nothing. I did not tell my plan even to my own lord.|被你拿住了，可你什麼也問不出來。這回的計策，我連主公都沒告訴。"],
  },

  zhangliao: {
    spyGo: [
      "I shall go to {who} alone, my lord, and leave my men at the foot of the hill. People listen better when you have not come to fight.|我一個人去見{who}，主公，兵馬留在山下。人家見你不是來打的，話才聽得進去。",
      "@vs:guanyu Guan Yu will say no, my lord, and I shall be proud of him for it. But he is my friend. He ought to hear this from me. I am going.|雲長多半不肯，主公。他不肯，我還要替他得意。可我們是朋友，這話該由我去說。我去。",
    ],
    spyAsk: [
      "I ate with your sentries tonight, {who}. They took me for one of their own, and they speak well of you. That is why I want you with us.|今夜我混在你的哨兵裡，同他們吃了碗飯，{who}。他們個個說你好。就為這個，我想請你過來。",
      "@vs:guanyu I left my sword at your gate, Yunchang, and carried this wine here myself. Drink with me first, as a friend. Then I will say why I was sent.|雲長，刀我留在你門口了，酒是我自己提來的。你我是朋友，先喝一碗，再聽我說為何而來。",
      "@vslord:dongzhuo,year>=190 I took Dong Zhuo's pay once, {who}. It is good pay, and it is stolen from farmers. I left him. I have come to ask whether you will.|董卓的餉，我也領過，{who}。餉是厚，都是從百姓家裡搶來的。我走了。今夜來，是想問你走不走。",
      "@vslord:lubu,year>=195 I rode behind Lu Bu for years, {who}, and he never once looked back to see who was still alive. Now you ride behind him. So I came.|我跟在溫侯馬後多年，{who}，他從不回頭看看誰還活着。如今跟在他後頭的是你。所以我來了。",
    ],
    spyHear: [
      "My men are asleep on the other side of that wall, {who}. Say nothing to me that you could not say to them. Now, why have you come?|牆那邊睡的是我的弟兄，{who}。不能說給他們聽的話，也不必說給我聽。好，你為何而來？",
      "@vs:guanyu If it were anyone else I should have called the guard, Yunchang. Say what you were sent to say. Then we can talk as friends.|換了旁人，我早喊衛士了，雲長。差你說的話，你先說。說完了，你我再敘舊。",
      "@vslord:caocao They say that Cao Cao most wants the men who have fought him hardest, {who}. I fought him as hard as I could. What does he offer?|聽說誰同曹公打得最狠，他反倒最想要誰。{who}，我可是使了全力打的。他怎麼說？",
      "@vslord:sunquan,year>=215 I have beaten Sun Quan before, {who}, and he has not forgotten it. Does he truly want me, or does he only want me out of his way?|孫權在我手上吃過大虧，{who}，他沒忘。他是真想要我，還是只想把我這塊石頭搬開？",
    ],
    spyPitch: [
      "Do not take my word for my lord, {who}. Ask the men who carry his water. They have been with him for years, and none of them wants to leave.|我主公好不好，別光聽我的，{who}。去問問替他挑水的兵。跟了這些年，沒一個想走。",
      "@lord:caocao On the day I joined him, {who}, my lord asked first what my men were short of. Only after that did he ask me what I could do.|我來投的那天，{who}，主公先問我的弟兄缺什麼，然後才問我會什麼。他待人，便是這樣。",
      "@unhappy You gave your own blankets to your men, {who}, and nobody here has seen that you are cold. My lord would have seen it. Come with me.|你把被子都給了弟兄，{who}，自己受凍，這裡卻沒人看見。換了我主公，必定看得見。跟我走罷。",
      "@mate {friend} and I share a fire in camp, {who}. Some nights we hardly speak. We are both thinking of you, on the other side. Come over to us.|我與{friend}同守一堆火，{who}。有時一夜無話，想的都是你還在對面。過來罷。",
      "@vslord:lubu There is no better fighter alive than Lu Bu, {who}, and I say so to everyone. But his men die for him, and he does not know their names.|論武藝，天下無人及得上溫侯，{who}，這話我見人就說。可弟兄們替他送了命，他連名字也不記得。",
    ],
    spyJoin: [
      "I will come. But I shall ask my men first, {who}, and tell them the truth. Nobody ever asked us whom we wanted to serve.|我去。可走之前，我得先問過弟兄們，{who}，把實話告訴他們。想跟誰，從前沒人問過我們。",
      "@vs:guanyu,bare You bring me no gold, Yunchang, and you make me no promises. You only say that I ought to come. From you, that is enough. I will.|雲長，你沒帶金子，也不許願，只說一句我該去。有你這句話便夠了。我去。",
      "@lord:lubu For years I have waited for Lu Bu to look round at his own men. He never will. I am coming, {who}. Go and wake my company. Softly.|我等溫侯回頭看弟兄們一眼，等了許多年。他不會回頭了。我跟你走，{who}。去叫醒我的人，輕些。",
      "@vslord:sunquan,year>=213 My orders come sealed from the capital, {who}, as if I could not think for myself. I have had enough of it. I will come, and so will my men.|我的軍令從京裡封了口送來，{who}，倒像我自己不會想事。我受夠了。我去，弟兄們也一道去。",
    ],
    spyNo: [
      "No. Tomorrow I must ask my men to follow me into battle, {who}. If I ran away tonight, why should any of them ever follow me again?|不成。明日我還要叫弟兄們跟我上陣，{who}。我今夜自己逃了，往後誰還肯跟着我？",
      "@lord:lubu,year>=190 No. Everyone tells me how Lu Bu betrayed Ding Yuan, {who}. I know. I was there. That is why I will not do the same thing to him.|不成。溫侯負了丁建陽，人人都來說給我聽，{who}。我曉得，我就在場。正因如此，我不會照樣待他。",
      "@there:guanyu No. Guan Yu knows me, {who}. He could have told you what I should answer, and saved you the walk. Give him my greetings.|不成。雲長知道我的為人，{who}。他早該告訴你我會怎麼答，省得你白跑。替我問候他。",
      "@lord:caocao,year>=199 No. When I first came here, everyone called me Lu Bu's man, {who}. My lord called me by my own name. I have not forgotten that.|不成。初來時，人人叫我「呂布的人」，{who}。只有主公叫我文遠。這件事我忘不了。",
      "@vslord:dongzhuo I have camped beside Dong Zhuo's men, {who}. They came home with carts full of other people's goods, and they laughed about it. No.|我同董卓的兵紮過一處營，{who}。他們拉回滿車搶來的東西，還一路說笑。那種地方，我不去。",
      "@vslord:sunquan,year>=213 No. But tell Sun Quan that I shall come and see him soon, {who}, with my horsemen. He will hear us before he sees us.|不成。不過請告訴孫權，過些日子我會去看他，{who}，帶着騎兵去。他會先聽見我們，再看見我們。",
    ],
    spyTrap: [
      "Everyone who has no part in this, sit down. ...Good. Now there is only one person in this room still standing, {who}. Seize the spy.|與此事無干的，都坐下。……好。如今屋裡還站着的，只剩你一個，{who}。拿下。",
      "@vslord:sunquan,year>=213 You walk like a sailor, {who}, with your feet apart. I have told my sentries to look out for it. Sun Quan ought to have sent a landsman.|你走路叉着腳，像站在船上，{who}。我早教哨兵留意這種人。孫權該派個不坐船的來。你走不脫了。",
    ],
    spyCaught: ["You have me. I came alone, so you need not search for anybody else. Let your men go back to bed.|算你們拿住我了。我是一個人來的，不必再搜。教弟兄們回去睡罷。"],
    spyCell: ["Do what your law says, {lord}. I ask one thing only. Do not let my men hear that I am here until it is over. They would come for me.|依你的法度辦便是，{lord}。只求一件：事了之前，別教我的弟兄曉得我在這裡。他們會來救我的。"],
    spyLetter: [
      "@lord:lubu,year>=190 General: You once left a lord for a red horse. I am leaving you, and nobody has paid me. In all these years you never saw me. Zhang Liao.|溫侯：你當年為一匹紅馬，棄了舊主。我今日走，什麼也沒收。只是跟了這許久，你從沒看見過我。張遼。",
      "{lord}: I have gone, and my men have chosen to come with me. We leave you the horses, fed and brushed. I do not go in anger. Zhang Liao.|{lord}：我走了，弟兄們自願隨我同去。你的馬都留下，餵飽了，也刷過了。我走，不是賭氣。張遼。",
    ],
    allyGo: ["I shall tell {who} the truth, my lord, even how many men we have. We have been counted already. Honesty is what nobody will expect.|我打算同{who}說實話，主公，連兵數也照實說。反正早教人家數過了。肯說實話，倒是誰也料不到的。"],
    allyAsk: [
      "At night your men and ours call across the lines, {who}, and ask after each other's villages. They do not want this war. Let us end it.|如今夜裡兩邊的兵隔着陣喊話，{who}，問的都是家鄉的事。他們不想打了。我來，是想同你議和結盟。",
      "@vs:lubu,year>=195 I rode behind you for years, General, and now I stand in front of you. I have come to ask for an alliance. This time, will you hear me?|溫侯，我跟在你馬後多年，如今站到你面前來了。我來求盟。這一回，你肯聽我說麼？",
      "@vs:caocao When we fight, Lord Cao, I give you everything I have, and it costs us both good men. Today I have come to offer you an alliance instead.|曹公，同你交手，我向來使的是全力，兩邊都折了許多好漢。今日我來，是想與你結盟。",
      "@there:guanyu Guan Yu met me at your gate, {who}. We serve different lords, and we are still friends. I have come to ask whether our lords could be too.|進門時遇見雲長，{who}。他與我各為其主，仍是朋友。我來，是想問一句：兩家主公，可也能做朋友？",
    ],
    allyPitch: [
      "I never let my men die for something that could be settled by talking, {who}. This can be. Sign, and no more of them need die, or of yours.|幾句話能了結的事，我從不教弟兄們拿命去填，{who}。這件事便是。簽了盟約，你我的兵都不必再死。",
      "@strong You know how many men we have, {who}. I shall not threaten you with them. I would sooner have them guard your flank, and lead them myself.|我們有多少人，你是曉得的，{who}。我不拿這個壓你。我寧願他們替你守側翼，由我親自帶着。",
      "@foe I passed {foe}'s camp on the way here, {who}, and I counted the fires. Nobody keeps so many men to stay at home. They will come for us.|來的路上，我打{foe}營外過，{who}，數了數灶火。那麼多兵，不是養着看家的，遲早打到你我頭上。",
    ],
    allyFor: ["Take it, my lord. I have buried many men in the war with {who}, and I knew every one of them by name. Let there be no more.|接下罷，主公。同{who}打仗，我埋過許多弟兄，個個叫得出名字。別再添了。"],
    allyAgainst: ["My men are lying in a ditch tonight, facing {who}, my lord. If you sign this, tell them yourself that it was all for nothing. I cannot.|今夜弟兄們還趴在溝裡，對面便是{who}的兵，主公。若要簽，請親自去告訴他們，仗白打了。我說不出口。"],
  },

  guojia: {
    spyGo: [
      "Give me four days for {who}, my lord. If I am not back, somebody clever has caught me, and I should rather like to meet them.|給我四日去勸{who}，主公。若不回來，便是教聰明人捉去了。那人，我倒很想見見。",
      "@with:xunyu I am off to talk to {who}, my lord. If Xun Yu asks, say that I went to bed early. I have never done it in my life, but say it.|我去勸{who}了，主公。荀彧若問起，就說我早早睡了。我從沒早睡過，他必不信，你只管這麼說。",
    ],
    spyAsk: [
      "I told your guard that I was drunk, and looking for a friend's house, {who}. I am not drunk. The part about the friend was true. May I sit?|我對你的守衛說，我喝醉了，來找朋友家。{who}，醉是假的，找朋友卻是真的。容我坐下談談？",
      "@vs:jiaxu The men at the gate swore to me that nobody lived here, Wenhe. So I knew that it was you. Nobody else hides so carefully. Shall we talk?|文和，門上的人賭咒說，這裡沒有住人。我便曉得是你。除了你，誰藏得這樣仔細？咱們談談。",
      "@vslord:yuanshao I went to serve Yuan Shao once, {who}, and left within the month. He loves clever people, and never does what they say. Has he changed?|我從前也投過袁紹，{who}，不出一月便走了。他愛聽聰明人說話，卻從來不照着做。如今可改了？",
      "@vslord:lubu,there:chengong Lu Bu wins his fights and loses his wars, {who}. Chen Gong tells him why, and he does not listen. How long do you mean to wait for him?|呂布仗仗都贏，地盤卻越打越小，{who}。緣故陳宮都同他說了，他不聽。你還打算陪他等多久？",
      "@vslord:dongzhuo I stood under your wall for half the night, {who}, and I did not hear one person laugh. That is no way to live. I have come to get you out.|我在牆外站了半夜，{who}，沒聽見這府裡有一個人笑。這不是人過的日子。我是來接你出去的。",
    ],
    spyHear: [
      "Do not tell me, {who}. You have prepared three arguments, and the second is the best. Leave out the others, and begin with that.|先別說，{who}。你備了三條道理，數第二條最好。旁的都省了，就從那條說起。",
      "@vs:xunyu You came here in secret, Wenruo? At midnight? You, the most respectable man I know? Then it must be serious. Sit down.|半夜三更，偷偷摸摸地來，文若？你是我認得的最規矩的人。那必是大事了。坐。",
      "@vslord:caocao They say that Cao Cao laughs when things go badly. Was he laughing when he sent you, {who}? ...He was? Then he must be worried. Go on.|聽說曹公越是着急，越是要笑。{who}，他差你來時，笑了沒有？……笑了？那他是真着急了。你說罷。",
      "@vslord:liubei Liu Bei is always losing towns, and he never loses a friend. I should like to know how he does it, {who}. Sit down, and tell me.|劉備丟城是常事，朋友卻一個也不丟。他怎麼辦到的，我始終想不透。{who}，坐，說給我聽。",
    ],
    spyPitch: [
      "I have thought of all your reasons for staying, {who}, and they come down to one: habit. Nobody ever won a war by habit. Come and win ours.|你為什麼不走，我替你想過了，{who}，不過是待慣了。待慣了算不得道理。來我們這邊，打幾場勝仗。",
      "@lord:caocao My lord has many faults, {who}. I know, because he asked me for a list of them, and thanked me for it. Has {their} ever asked you for one?|我主公毛病不少，{who}。他親自要我一條條列出來，還謝了我。{their}可曾這樣問過你？",
      "@fall All the way here I tried to find somebody who would bet on this town, {who}. I offered ten to one, and nobody would take it. Come away.|一路上，我找人賭這城守得住，{who}，許他們一賠十，竟沒有一個肯下注。走罷。",
      "@unhappy They have stopped arguing with you here, {who}. That means that they have stopped listening. With us, somebody shouts at me every day. Come.|這裡的人已經不同你爭了，{who}。不爭，便是不聽了。在我們那邊，天天有人衝着我嚷，熱鬧得很。來罷。",
    ],
    spyJoin: [
      "Yes, I will come. I decided halfway through your speech, {who}. I let you finish only because you had plainly practised it so hard.|好，我去。你說到一半，我便定了，{who}。由着你說完，是看你練得辛苦，不忍打斷。",
      "@vslord:caocao Yes. Cao Cao makes great mistakes, {who}, and then he laughs, and learns from them. Nobody here does. I should like to help him make fewer.|好。曹公犯錯也犯得痛快，{who}，笑一場便改了。這裡沒有這樣的人。我去幫他，教他少犯幾個。",
      "@unhappy I told my lord what would go wrong, {who}, and it did. Now he says that I bring bad luck. ...Yes, I am coming. Where did I put my cloak?|會出什麼事，我早同主公說過，{who}，後來真出了。他倒說，是我不吉利。……我跟你走。我的斗篷呢？",
    ],
    spyNo: [
      "No, {who}. I am enjoying myself here. But do stay for a cup of wine. You have come a long way only to be refused.|不去，{who}。我在這裡過得正快活。不過喝一杯再走罷。走這麼遠的路來碰釘子，怪辛苦的。",
      "No. I am not strong, {who}, and I may not have many years. I cannot spend them teaching a new lord to understand me.|不去。我身子不好，{who}，年頭有限，沒工夫從頭教一位新主公懂我。",
      "@lord:caocao No. It took me years to find a lord who argues with me, {who}, and laughs when he loses. I should never find another.|不去。肯同我爭，爭輸了還笑的主公，我找了好些年才找着一個，{who}。不會有第二個了。",
      "@vslord:yuanshao No. Yuan Shao would have to call a council to decide whether he wanted me, {who}. I am not well. I might not live to hear the answer.|不去。用不用我，袁紹得先召人商議，{who}。我這身子，怕等不到他們議完。",
      "@vslord:lubu No. If I gave Lu Bu a plan, {who}, he would shout for joy, and go home, and ask his wife, and that would be the end of it.|不去。我獻一計，呂布必拍案叫好，{who}，然後回家問他夫人。夫人說不好，這計便罷了。",
      "@lord:caocao,with:xunyu No. Xun Yu gave his word for me when I came here, {who}. If I left, he would not scold me. He would only look sad. I could not bear it.|不去。當初是荀彧拿自己的名聲薦了我，{who}。我若走了，他不會罵我，只會難過。那可受不了。",
    ],
    spyTrap: [
      "I guessed that you would come tonight, {who}. I only came to see whether I was right. The guards behind me have come to arrest you.|我猜你今夜必來，{who}，過來看看猜中了沒有。捉你的不是我，是我身後這幾位。",
      "@vslord:yuanshao All of Yuan Shao's advisers must have told him that this would fail, {who}. For once they agreed, and he did not listen. You are caught.|袁紹手下的謀士，必定個個說此計不成，{who}。難得他們說到一處，他偏不聽。你走不脫了。",
      "@vslord:caocao Cao Cao likes to test a wall by throwing somebody at it, {who}. Tonight he threw you, and the wall held. I am sorry. You are our prisoner.|曹公想知道牆結不結實，便拿個人往上扔，{who}。今夜扔的是你，牆沒倒。對不住，你是我們的俘虜了。",
    ],
    spyCaught: ["It was my cough that gave me away, was it not? It always is. Well played, all of you. Is there any hot wine in your prison?|是我的咳嗽漏了底罷？回回都是它。各位好手段，我服了。牢裡可有熱酒？"],
    spyCell: ["Your prison is damp, {lord}, and there is no wine in it. To pass the time, I have planned your next war for you. Shall I tell you who wins?|你這牢裡潮得很，{lord}，又沒有酒。閒着無事，我替你把下一仗想好了。想不想聽是誰贏？"],
    spyLetter: [
      "{lord}: I have left you. I owe nine months at the wine shop by the east gate. Please pay it, and call it my wages. Guo Jia.|{lord}：我走了。東門酒家我欠了九個月的帳，請替我還了，就算在我俸祿裡。郭嘉。",
      "@lord:caocao My lord: I once gave you ten reasons why you would win your wars. One of them was that you had me. There are nine now. Forgive me. Guo Jia.|主公：你必勝的道理，我說過有十條。其中一條，是你身邊有我。如今只剩九條了。見諒。郭嘉。",
    ],
    allyGo: ["I shall let {who} see that we want this alliance, my lord, but not how badly. Otherwise the price will be more than we can pay.|去見{who}，主公，我會教人看出我們想結盟，卻看不出多想。看出來了，這價錢我們便出不起了。"],
    allyAsk: [
      "I had a noble speech ready, {who}, and it fell in the river with my hat. So I will say it plainly. You need an ally, and so do we.|我備了一篇堂皇的說辭，{who}，連帽子一起掉進河裡了。只好直說：你缺個盟友，我們也缺。",
      "@vs:liubei Everybody warned me that I should like you, Lord Liu. I have tried not to, ever since the gate. It has not worked. Let us be allies.|人人都提醒我，見了劉公必定會喜歡。我從城門口便防着，沒防住。不如咱們結個盟罷。",
      "@vs:lubu I have wagered a month's wine that you will let me finish, General. I came to offer you an alliance. ...There, I have won. Shall we talk?|將軍，我同人賭了一個月的酒錢，賭你肯聽我把話說完。我是來求盟的。……好，我贏了。咱們細談。",
    ],
    allyPitch: [
      "You are wondering whether I am lying, {who}. I am not. Both our houses gain by this, and nobody needs to lie about a thing like that.|你在琢磨我是不是說謊，{who}。沒有。這件事兩家都有好處。有好處的事，何必說謊？",
      "@foe {foe} wants our two houses to go on quarrelling, {who}. I know it, because in {foe}'s place I should want it too. Let us stop.|{foe}巴不得你我兩家一直吵下去，{who}。換了我是{foe}，我也巴不得。咱們偏不如他的意。",
    ],
    allyFor: ["Sign it, my lord. {who} will keep the promise for a year, and a year is all that we need. Nobody will have been cheated.|簽了罷，主公。{who}守約，守得住一年。我們要用的，也就是一年。誰也沒騙誰。"],
    allyAgainst: [
      "Wait, my lord. {who} does not look for friends without a reason. Something over there has gone badly wrong. Find out what, before you sign.|且慢，主公。{who}不會無緣無故來交朋友，那邊必是出了大事。先弄清是什麼事，再簽不遲。",
      "@vs:lubu Do not sign, my lord. Lu Bu will keep his word until somebody offers him something better. I give it two weeks.|不可簽，主公。呂布守約，只守到有人開出更好的價錢。依我看，至多半個月。",
    ],
  },

  jiaxu: {
    spyGo: ["If they catch me with {who}, my lord, I shall tell them whatever they want to hear. Do not be hurt by it. Not one word will be true.|我去勸{who}，主公。若是被捉，他們愛聽什麼，我便說什麼。請莫往心裡去，沒有一句是真的。"],
    spyAsk: [
      "I shall stand here in the dark, {who}, so that you can swear that you never saw my face. I have a suggestion for you. May I make it?|我就站在暗處，{who}，日後你也好賭咒說沒見過我的臉。我有句話想勸你，可願聽？",
      "@vslord:dongzhuo,year>=190 I served Dong Zhuo too, {who}. I lived, because I kept my head down and he never noticed me. Has he begun to notice you? Then let us talk.|我也侍奉過董卓，{who}。能活下來，是因為一直低着頭，他沒留意我。他可留意你了？那咱們得談談。",
      "@vslord:yuanshao Yuan Shao's officers are divided into parties, {who}. Join the wrong one, and you die. Do you know yet which is the wrong one?|袁紹手下分作幾派，{who}，站錯一派，便要送命。哪一派是錯的，你看出來了沒有？",
      "@vslord:hansui/machao,!vs:hansui/machao,year>=211 Ma Chao and Han Sui fight side by side, {who}, and neither trusts the other. When they quarrel, people like you will be the first to die.|馬超與韓遂並肩打仗，{who}，彼此卻信不過。等他們翻了臉，先掉腦袋的，是你這樣的人。",
      "@vslord:lubu,year>=190 Lu Bu changes lords whenever somebody offers him more, {who}. So have I, now and then. But he killed the old one. I am worried for you.|呂布誰給得多便跟誰，{who}。換主公，我也換過，可他是殺了舊主才換的。你跟着他，我替你擔心。",
      "@vslord:zhangjiao I have nothing against prayers, {who}. But Zhang Jiao is waiting for Heaven to win his war for him. What will you do if it does not?|拜天求福，我不反對，{who}。可張角打仗，專等上天替他贏。上天若是不肯，你怎麼辦？",
    ],
    spyHear: [
      "Do not step there, {who}. That board creaks. I found out on my first night which ones do, in case I ever had to leave quickly. Now, go on.|別踩那裡，{who}，那塊板會響。哪幾塊會響，我頭一夜便記下了，萬一哪天要走得快些。好，你說罷。",
      "@vslord:caocao Cao Cao usually keeps his promises, {who}, and that is what worries me. A man who has no need to lie must be very strong. Go on.|曹公許下的事，大抵作數，{who}。我擔心的正是這個。用不着騙人的人，必定強得很。你說罷。",
      "@vslord:liubei Liu Bei is an honest man, {who}, so I shall have to be careful. With a liar, I know where I am. What does he want of me?|劉備是個老實人，{who}，所以我得格外小心。同騙子打交道，我倒心裡有數。他要我做什麼？",
      "@vslord:dongzhuo Dong Zhuo knows my name, {who}? I had hoped that he did not. Say what you came to say. And when you go home, please forget me again.|董卓曉得我的姓名，{who}？我原指望他不曉得。來意你說罷。回去之後，煩你把我忘了。",
    ],
    spyPitch: [
      "I have served several lords, {who}, and I am still alive. The secret is to leave a little too early. Tonight is still early. Come with me.|我侍奉過好幾位主公，{who}，至今還活着。訣竅只有一條：寧可走早，不可走晚。今夜走，還算早。",
      "@debt You owe my lord your life, {who}. He is too polite to mention it, but he remembers. Pay him now, and people will call it gratitude.|你欠我主公一條命，{who}。他客氣，不提，可他記得。今夜還了，人家說你知恩；晚了，便不好說了。",
      "@fall Your lord has one town left, {who}, and everyone in it is thinking of leaving. The first one out is called wise. The last is a prisoner.|只剩一座城了，{who}，城裡個個都在想怎麼走。頭一個走的，人稱識時務；末一個走的，叫俘虜。",
      "@great Have you fought against my lord, {who}? So much the better. Everyone praises his mercy, and he must go on showing it. You will be safe.|你同我主公打過仗麼，{who}？那更好。天下都誇他寬厚，他總得時時教人看見。你來，穩當得很。",
      "@lord:caocao,year>=199 I once made plans for an enemy of my lord's, {who}, and they nearly killed him. He took my hand, and gave me a post. Have you done worse?|從前我替他的對頭獻計，險些要了他的命，{who}。後來他握着我的手，給我官做。你總不會比我更壞。",
      "@vslord:dongzhuo One day somebody will kill Dong Zhuo, {who}, and then everyone who dined with him will have to explain why. Leave him before that day.|總有一天會有人殺了董卓，{who}。到那時，吃過他酒席的，都要被問罪。趁那一天還沒到，走罷。",
    ],
    spyJoin: [
      "Yes, I will come. But if anybody asks, {who}, you held a knife to my throat. Would you raise your voice a little, so that they can hear?|好，我去。可若有人問起，{who}，便說是你拿刀逼我的。煩你把嗓門抬高些，好教隔壁聽見。",
      "@unhappy Yes. My lord smiled at me this morning, {who}, for no reason at all. I know what comes after such a smile. I had packed by noon.|好。今早主公無緣無故，衝我笑了一笑，{who}。這樣的笑，後頭是什麼，我清楚。晌午我便把行李收好了。",
      "@lord:zhangxiu,vslord:caocao Yes. Cao Cao has good reason to hate us, {who}, and so he will treat us well. He wants the whole realm to see how he forgives.|好。曹公恨我們，恨得有理，{who}。正因如此，他必厚待我們，好教天下人看見，他不記私仇。",
    ],
    spyNo: [
      "No. Somebody will be punished in the morning for tonight, {who}. If I refuse you, it will not be me. I always think of the morning first.|不去。今夜這事，明早總有一個人要受罰，{who}。我回絕了你，那人便不是我。凡事我先想明早。",
      "@gold No, thank you, {who}. I never own more than I can carry when I run away. So much gold would only slow me down.|多謝，不要，{who}。我的家當，從來只留逃命時拿得動的。這許多金子，只會教我跑不快。",
      "@vslord:yuanshao No. Go home and tell Yuan Shao this, {who}. A man who cannot live in peace with his own brother has no room for the rest of us.|不去。回去告訴袁紹，{who}：自家兄弟尚且容不下，哪裡還容得下天下的國士？",
      "@vslord:liubei No. Liu Bei would be very kind to me, {who}, and people whom he is kind to go and die for him. I have seen it. I intend to live.|不去。劉備必待我極厚，{who}。受了他的厚待，人人都甘願替他捨命。我見得多了。我可還想活着。",
      "@lord:zhangxiu No. My lord treats me as a grandson treats his grandfather, {who}. I have left many lords. I find that I cannot leave this one.|不去。我主公待我，執子孫之禮，{who}。我離開過許多主公，唯獨這一位，我竟走不開。",
      "@vslord:lubu,year>=190 No. Lu Bu once took an older man for his father, {who}, and then he killed him. I am about that age myself. I should not feel safe.|不去。呂布拜過一位長者做義父，{who}，後來把他殺了。我也正是那般年紀，怕不穩當。",
    ],
    spyTrap: [
      "Do not blame yourself, {who}. I only asked what I should do in your place, and set my guards there. You came just as I should have come.|莫要怪自己，{who}。我不過先想一想，換了我會怎麼來，便在那裡布下人。你走的，正是我會走的路。",
      "@vslord:caocao Cao Cao meant you to be caught, {who}. He wanted to learn who keeps watch here at night. ...Oh dear. Now he will know that it is me.|曹公是存心教你被捉的，{who}。他想曉得，這裡夜裡是誰在防備。……哎呀，這下他曉得是我了。",
    ],
    spyCaught: ["Pray write down that I came quietly, that I am old, and that I have already decided to tell you everything.|請記下：我沒有抗拒；我上了年紀；我早已打定主意，全都告訴你們。"],
    spyCell: [
      "I am only a small adviser, {lord}. I have served several great men, and I always left before their troubles began. Do not write that down.|我只是個小小謀士，{lord}。好幾位大人物都用過我，每回他們一出事，我總已不在。……這句別記。",
      "@vs:caocao You are angry, Lord Cao, and you want my head. I only ask you to sleep on it. A dead adviser is no use to you, and a live one may be.|曹公動了氣，想要我的腦袋，理所當然。只求你睡一覺再說。死謀士無用，活的，興許有用。",
    ],
    spyLetter: [
      "{lord}: I have left you. If anybody asks, all my plans were your own ideas. It is safer so for both of us. Burn this. Jia Xu.|{lord}：我走了。若有人問起，條條計策都是你自己的主意，與我無干。你我都安穩。閱後即焚。賈詡。",
      "@lord:zhangxiu General: I have gone. When others give you advice, wait a day before you take it. I always did that waiting for you. Take care. Jia Xu.|將軍：我走了。往後旁人獻計，先等一日再聽。往日這一日，都是我替你等的。保重。賈詡。",
    ],
    allyGo: ["I shall offer {who} less than you told me to, my lord, and then give way little by little. People value what they think they have won.|我先向{who}開個低些的價，主公，再一步步讓到你許的數。自己爭來的東西，人才當寶貝。"],
    allyAsk: [
      "@!old I shall not say that my lord loves you, {who}. He does not. But he needs an ally, and so do you, and that lasts a good deal longer.|{who}，我不說我主公敬愛你，那是假話。可他缺個盟友，你也缺，這比敬愛牢靠得多。",
      "@vs:dongzhuo,year>=190 I served in your army once, Chancellor, and you never noticed me. I was glad of it. Today I ask you to notice me. I bring an alliance.|相國，我從前在你軍中待過，你從沒留意我。那時我慶幸得很。今日卻要請你留意：我是來議盟的。",
      "@vs:yuanshao Half of your advisers will tell you to accept this alliance, Lord Yuan, and half to refuse it. It will save time if you listen only to me.|這盟約，袁公左右必有一半人勸你應，一半人勸你不應，爭起來沒完沒了。這一回，不如只聽我說。",
    ],
    allyPitch: [
      "I ask very little of you, {who}. That is how I know that you will keep your word. People break a treaty when it begins to cost too much.|我們求的很少，{who}，所以我才信你守得住。盟約，都是守着太吃虧了，才有人毀。",
      "@foe I have served people like {foe}, {who}. They swallow their neighbours one by one, and are always polite to the next. Is {foe} polite to you?|像{foe}那樣的人，我侍奉過，{who}。鄰家一個一個吞，對下一個，總是格外客氣。他待你可客氣？",
      "@gold Put the gold away somewhere safe before you answer, {who}. I find that people say yes more easily once they have found a place for it.|先把金子收好，{who}，再答我不遲。我見得多了，東西一有了安放處，人便好說話了。",
    ],
    allyFor: [
      "I am in favour, my lord. But please do not tell anyone that I said so. If it goes wrong, they will look for whoever advised it.|我贊成，主公。只是別說是我勸的。將來若出了差錯，總有人要問，當初是誰出的主意。",
      "@vs:yuanshao Sign it, my lord. Yuan Shao's advisers will argue for a year about what it means. For that year, nobody will attack us.|簽便是，主公。袁紹手下的謀士，光議這約是什麼意思，便要議上一年。這一年，沒人來打我們。",
    ],
    allyAgainst: [
      "I would rather not speak against {who}, my lord. People remember who did. I will only say that in your place I should not sign.|說{who}的不是，我可不敢，主公，這種話有人記着的。我只說一句：換了我，不簽。",
      "@vs:liubei I would not, my lord. Liu Bei is a good man. I know what a greedy man will do. A good man may do anything, if he thinks that it is right.|我看不可，主公。劉備是個好人。貪心的人要做什麼，我猜得到；好人若認定了大義，什麼事都做得出來。",
    ],
  },

  zhanghe: {
    spyGo: ["I have drawn {city} from memory, my lord. There are two ways in, and three ways out. If {who} agrees, we shall leave by the third.|{city}的圖，我憑記性畫好了，主公。進去兩條路，出來三條。{who}若肯，我們便從第三條走。"],
    spyAsk: [
      "Your sentries are well placed, {who}, but they left one gap, and I walked through it. Hear me out, and I will show you where it is.|你的崗哨擺得好，{who}，只漏了一處，我便從那裡進來了。先聽我把話說完，我指給你看漏在哪裡。",
      "@!lord:yuanshao,year>=200 I once told my lord where his line was weak, {who}, and he asked me whose side I was on. So I left him. Does yours listen to you?|我曾告訴舊主，他的陣線哪裡薄弱，{who}，他反問我是哪一邊的人。我便走了。你主公聽你的麼？",
      "@vs:zhaoyun I have watched you fight, Zilong, and you do not waste one movement. I came because I cannot bear to see such skill on the losing side.|子龍，我看過你陣前廝殺，沒有一招是多餘的。這樣的本事，跟着要輸的一方，我看着可惜，所以來了。",
      "@vslord:machao/hansui,year>=211 You have the best horsemen in the land, {who}, and somebody has shut them in a narrow pass where they cannot gallop. Come out to us.|西涼騎兵天下第一，{who}，卻教人關在跑不開馬的隘口裡。到我們那邊去，地方寬得很。",
      "@vslord:lubu Nobody charges better than Lu Bu, {who}. But a war is more than one charge, and he never thinks about the rest. You do. So I came to you.|衝鋒陷陣，沒人勝過呂布，{who}。可打仗不只衝一陣，往後怎麼打，他從不去想。你會想，我便來找你。",
    ],
    spyHear: [
      "You came against the wind, so that the dogs would not smell you. That was well planned, {who}. I will listen to somebody who plans. Go on.|你頂着風來，狗便聞不見你。想得周到，{who}。想事周到的人，他的話我願意聽。說罷。",
      "@lord:yuanshao,vslord:caocao Cao Cao has fewer men than we have, {who}, and he uses them far better. I have said so here, and nobody thanked me. What does he want?|曹公兵比我們少，{who}，卻用得比我們好。這話我在這裡說過，沒人愛聽。他找我，有什麼事？",
      "@vslord:zhugeliang,year>=225 Zhuge Liang always has a second plan behind the first, {who}, and you are the first. Go on. I shall listen, and look for the other one.|諸葛亮用計，總是一計後頭還有一計，{who}。你是頭一計，第二計在哪裡？……你說罷，我一邊聽一邊找。",
    ],
    spyPitch: [
      "In a good army everybody knows his place, {who}, and trusts the next man to be in his. We have such an army. I do not see one here.|好的軍隊，人人曉得自己該站哪裡，也信得過身旁的人，{who}。我們便是這樣的軍隊。這裡，我看不像。",
      "@unhappy I have read the battle orders of this town, {who}. The good ideas in them are yours, and somebody else signed them. Why do you bear it?|這城的軍令我讀過，{who}。好主意都是你的，末尾落的，卻是旁人的名字。這口氣，你何必忍？",
      "@lord:caocao,year>=200 When I came over to my lord, {who}, I thought that he would lock me up. He came out to welcome me, and gave me men to lead. Come and see.|我來投我主公時，只當要給關起來，{who}。他卻親自迎出來，撥兵給我帶。你若來，也是一樣。",
      "@great Everyone who leaves this place goes to my lord, {who}, as water runs downhill. You may hold it back for a while. You cannot turn it round.|離開這裡的人，個個都投了我主公，{who}，好比水往低處流。你擋得住一時，擋不住它往那邊去。",
    ],
    spyJoin: [
      "A line always breaks at its weakest point, {who}, and tonight it seems that the weak point is me. I will come with you. Which way out?|陣線總從最弱處斷，{who}，今夜看來，最弱的便是我了。好，我跟你走。從哪條路出去？",
      "@lord:yuanshao I drew Yuan Shao the whole battle, {who}, and he praised my brushwork. That is enough. I will come. Nobody watches the orchard.|整場仗我都畫給袁紹看了，{who}，他只誇我筆法好。罷了，我跟你走。果園那邊沒人看守。",
      "@vslord:zhugeliang,year>=225 I say, do not pursue, and they pursue. I say, pursue, and they sit still. I am old, {who}. I want to be listened to for once. I will come.|我說莫追，他們偏追；我說該追，他們又坐着不動。{who}，我老了，只想有人聽我一回。我去。",
    ],
    spyNo: [
      "No. It was a pretty move to send you, {who}, but it leaves your lord without you. Go back, before somebody else thinks of that.|不去。派你來，是一步好棋，{who}，可你家主公身邊便少了你。快回去罷，別教旁人想到這一層。",
      "@lord:caocao,year>=200 No. Here, when I say that a road is dangerous, they listen to me, {who}. I once served a lord who did not. I know what it is worth.|不去。在這裡，我說哪條路險，便有人聽，{who}。我侍奉過一個不聽的主公，曉得這有多難得。",
      "@lord:yuanshao No. Our left wing is weak, {who}. When it breaks, somebody will have to stand there, and nobody else has offered. I cannot leave.|不去。我們左翼薄弱，{who}。真垮的時候，總得有人頂上去，旁人都不肯。我走不得。",
      "@vslord:liubei No. Nobody alive retreats more beautifully than Liu Bei, {who}, and I admire it. But I should like to win a battle now and then.|不去。論退兵，天下數劉備退得最好看，{who}，我很佩服。可我還想偶爾打場勝仗。",
      "@vslord:zhugeliang No. Zhuge Liang moves his generals like pieces on a board, {who}. I would sooner sit on the other side of it, and play against him.|不去。諸葛亮用將，好比擺棋子，{who}。我不想給他擺來擺去，寧可坐在他對面，同他下一盤。",
      "@vslord:zhugeliang,year>=225 No. I changed sides once in my life, {who}, and I was right to do it. If I did it twice, nobody would believe that I ever had a reason.|不去。我這輩子改投過一回，{who}，那回是對的。再來一回，便沒人信我有道理了。",
      "@vslord:menghuo No. I have tried to fit elephants into a battle line, {who}, and it cannot be done. They go where they please. I prefer men who stand still.|不去。象兵怎麼排進陣裡，我在紙上試過，{who}，排不進去。牠們愛去哪裡便去哪裡。我只帶站得齊的兵。",
    ],
    spyTrap: [
      "Every town has one place where a clever spy would come in, {who}. I found ours, and put my men there. They followed you to this door.|每座城，總有一處是聰明的細作會挑的，{who}。我們這裡那一處，我早派了人。他們一路跟着你到了門口。",
      "@lord:yuanshao,vslord:caocao I expected Cao Cao's spy to come by the water gate, {who}, and you came through the stables. It makes no difference. I had men there too.|我原以為曹公的細作會走水門，{who}，你卻從馬廄進來。都一樣，那裡我也布了人。",
      "@vslord:sunquan,year>=221 You rowed across without one lamp, {who}, and with cloth round the oars. It was beautifully done. I stood on the bank and watched you.|船上不點燈，槳上裹了布，{who}，這江渡得真漂亮。我就站在岸上，從頭看到了尾。",
    ],
    spyCaught: ["There are two rings of guards round this house, one facing out, and one facing in. I am caught, and I admire it. Who planned it?|這屋外布了兩圈衛士，一圈朝外，一圈朝裡。我被擒了，心服口服。是誰排的？"],
    spyCell: ["I can see your camp from my cell, {lord}, and the tents stand in straight lines. I had taken you for a careless man. That is why I am here.|從牢裡望得見你的營盤，{lord}，帳篷排得筆直。我原當你是個粗心的人。想錯了這一着，才落到這裡。"],
    spyLetter: [
      "{lord}: I have gone. I leave you the battle plan that you did not want. One day you will see that it would have worked. Zhang He.|{lord}：我走了。你不要的那張陣圖，我留下了。日後你便知道，原是行得通的。張郃。",
      "@lord:yuanshao My lord: I have gone. Three of your advisers will say that they always knew I would. Ask them why they never warned you. Zhang He.|主公：我走了。必有三位謀士說，他們早看出來了。請問問他們，為何從沒提醒過你。張郃。",
    ],
    allyGo: ["I shall not begin with the alliance, my lord. I shall praise {who}'s walls first. A proud lord is like a fort. One goes in at the side.|我不會一見{who}便提結盟，主公，先誇誇城牆再說。諸侯好比堡壘，正面攻不得，要從側面進去。"],
    allyAsk: [
      "I have fought your border troops, {who}, and I admire them. I would sooner have them beside me than against me. I bring you an alliance.|你邊境上的兵，我交過手，{who}，很佩服。我寧願他們站在我身旁，不願站在我對面。我是來議盟的。",
      "@vs:yuanshao I see two parties of advisers here, Lord Yuan, who will not look at each other. So I shall speak only to you. I have come about an alliance.|袁公堂上，謀士分站兩邊，誰也不看誰。那我只同你一人說：我是來議盟的。",
      "@vs:caocao I have studied every battle that you have fought, Lord Cao, as others study fine writing. I should like to see the next one as your ally.|曹公打過的仗，我一場一場研習，好比旁人臨帖。下一場，我想以盟友的身分，站在你身邊看。",
    ],
    allyPitch: [
      "Picture two men fighting back to back, {who}. Nobody can strike either of them from behind. That is what an alliance is. We offer it to you.|請想兩個人背靠背禦敵，{who}，誰也沒法從後頭下手。所謂結盟，便是如此。這便是我們要給你的。",
      "@near I have walked the whole of our border, {who}. The ground is so bad that whoever attacks there will lose. Why should we go on guarding it?|你我之間那條邊界，我從頭走到尾，{who}。那地勢，誰先攻誰吃虧。既然都攻不得，何必再彼此提防？",
    ],
    allyFor: ["Sign it, my lord. It makes our left side safe, and it costs one sheet of paper. I have seen three thousand men die for as much.|簽了罷，主公。一張紙，便教我們左翼安穩了。從前為守這一面，我見過死三千人。"],
    allyAgainst: ["Do not sign, my lord. {who} offers to guard every road between us except one. That is the road by which we shall be attacked.|不可簽，主公。{who}說要替我們守路，條條都寫了，只漏了一條。來日打過來，走的便是那一條。"],
  },

  pangde: {
    spyGo: ["I'm too plain a man for a spy, my lord, and everybody knows my white horse. But I'll go to {who}. I'll leave the horse here, and walk.|我是個直人，主公，不是做細作的料，我那匹白馬又人人認得。{who}那裡我去。馬留下，我走着去。"],
    spyAsk: [
      "I'll not flatter you, {who}. I came to say one thing to your face. You're fighting for the wrong lord. Now let me tell you why.|我不會奉承，{who}。只有一句話，要當面說：你跟錯了主公。緣故，聽我慢慢講。",
      "@vslord:dongzhuo Dong Zhuo comes from the west, {who}, and so do I, so I can say it. He has shamed every one of us. Don't you stand behind him.|董卓是西涼人，{who}，我也是，所以這話我說得。西涼人的臉，都教他丟盡了。你別再跟着他。",
      "@vs:madai We rode together for years, Dai, and I never thought to see us on two sides. Come back with me. I've kept your place in the line.|馬岱，你我並馬多年，沒想到會分在兩邊。跟我回去罷，隊伍裡你的位置，我一直替你留着。",
    ],
    spyHear: [
      "I've only ever had one lord at a time, {who}, and people laugh at me for it. But say your piece. I'll not call the guard till you're done.|我只認一個主公，{who}，人家還笑我死心眼。話我倒肯聽。你說完之前，我不喊人。",
      "@there:machao Ma Chao's on your side, {who}. Is he well? Does he still ride into battle without a helmet? ...Go on. I was only asking.|馬超在你們那邊，{who}。他可好？上陣還是不戴盔麼？……你說你的，我只是問問。",
      "@vslord:caocao Cao Cao holds out a gift in one hand, {who}, and keeps the other behind his back. I'm a plain man. What's he got in the other hand?|曹公一隻手遞東西，另一隻手背在身後，{who}。我是直人，只問一句：那隻手裡是什麼？",
    ],
    spyPitch: [
      "In the west we judge a lord by his horses at the end of winter, {who}. If they're thin, so are his men. Come and look at ours.|我們西涼人看一位主公，就看冬天熬到頭，他的馬瘦不瘦，{who}。馬瘦，人必也瘦。你來看看我們的。",
      "@debt My lord could have killed you, {who}, and he let you go home. Where I come from, a man pays for that. Come and thank him yourself.|我主公本可殺你，{who}，卻放你回了家。在我們西涼，受了這樣的恩，是要親自上門去謝的。你也該來。",
      "@friend We never needed many words, you and I, {who}. Here's all of them. Come with me.|你我之間，話從來不用多，{who}。今日也就一句：跟我走。",
    ],
    spyJoin: [
      "I'll come, {who}. But I'll go out by the gate, with my own name on my banner. I won't sneak away. If they stop me, they stop me.|我去，{who}。但我要走城門，打着自己的旗號，絕不偷偷溜走。攔得住，便教他們攔。",
      "@there:machao I've missed Ma Chao every day, {who}. If he's on your side, then I'm on the wrong one. I'll come. Hold the lamp while I find my saddle.|我沒有一日不想馬超，{who}。他在你們那邊，那便是我站錯了。我去。替我掌燈，我取馬鞍。",
    ],
    spyNo: [
      "No. A brave man doesn't run away from death, {who}, and an honest one doesn't live by breaking his word. I gave my word here.|勇將不怯死以苟免，壯士不毀節而求生，{who}。我既在這裡許了諾，便不走。",
      "@there:machao No. Ma Chao's like a brother to me, {who}, and I'd give a lot to see him. But I gave my word here. If we meet, it'll be in battle.|不去。馬超與我情同手足，{who}，我做夢都想見他。可我在這裡許了諾。要見，只好陣前見了。",
      "@lord:mateng No. My lord taught me to ride when I was a boy, {who}. He tied me to the saddle, so I wouldn't fall. I'll not ride away from him now.|不去。我小時候，是主公教我騎的馬，{who}，怕我摔下來，把我綁在鞍上。我不能騎着馬離開他。",
      "@lord:mateng/machao,vslord:caocao No. I've known men from the west go to Cao Cao because he wrote them a kind letter, {who}. I never knew one of them come home.|不去。接了曹公一封好信便去見他的西涼人，我見過，{who}。去了再回來的，沒見過。",
      "@vslord:liubei,year>=214 My own elder brother serves your lord, {who}. I wouldn't cross for him. Will I cross for you? No.|我親哥哥就在你主公帳下，{who}。他來勸，我都不去。你來勸，我便肯了？不去。",
    ],
    spyTrap: [
      "You've mud up to your knees, {who}, and a guard's cap that doesn't fit you. I'm not clever, but I know a spy when I see one.|你泥濺到膝蓋，{who}，頭上那頂守卒的帽子又不合頭。我不聰明，可細作我還認得出來。",
      "@lord:machao,vslord:caocao,year>=211 Cao Cao wrote my old lord a kind letter, {who}, and when he came, he killed him. Now he sends you to us with kind words. Guards!|曹公從前寫了封好信，把我老主公請去，然後殺了他，{who}。今日又差你帶着好話來。來人，拿下！",
    ],
    spyCaught: ["You've caught me. I told them I was no good at this. Don't push. I'll stand up straight, and I'll not beg.|算你們捉住了。我早說過，我不是這塊料。別推。我站得直，也不求饒。"],
    spyCell: ["I came to win over one of your officers, {lord}, and I'd have been glad to do it. I'll not say I'm sorry. It wouldn't be true.|我來，是要勸走你一員將，{lord}。若勸成了，我高興得很。要我賠不是，我說不出口，那是假話。"],
    spyLetter: [
      "{lord}: I've left you. The armour you gave me is on the rack. The horse wouldn't stay behind, so I took him. I'm sorry for that. Pang De.|{lord}：我走了。你賜的鎧甲，掛在架上。那匹馬不肯留，只好帶走。這一件，是我對不住你。龐德。",
      "@lord:mateng My lord: I've left you. I should have told you to your face, and I was ashamed to. My fur coat is for your son Ma Chao. Pang De.|老主公：我走了。本該當面說，我沒臉去。我那件皮襖，留給少將軍馬超，他出門總不帶衣裳。龐德。",
    ],
    allyGo: ["@lord:caocao,year>=219 People tell you not to trust me, my lord, because my brother and my old lord are with Liu Bei. Send me to {who}. I'll show them.|有人勸主公別信我，因為我哥哥和舊主都在劉備那邊。差我去見{who}罷，我教他們看看。"],
    allyAsk: ["@vs:sunquan,lord:caocao,year>=219 I'm Pang De, Lord Sun. I had my coffin carried to Fan, because either Guan Yu dies there or I do. I've come to ask for your help.|我是龐德，吳侯。我抬着棺材去的樊城，不是關羽死，便是我死。今日來，是請你助我們一臂之力。"],
    allyPitch: ["@vs:sunquan,lord:caocao,year>=219 I'll fight Guan Yu face to face, Lord Sun, and he'll look at nobody else. He's made that way. Then you can come at him from behind.|我同關羽當面廝殺，吳侯，他眼裡便不會有旁人，他是這種人。你正好從他背後動手。"],
  },

  manchong: {
    spyGo: ["@year>=196 I have done this before, my lord. I went in dressed as a common soldier, and came out with a general. I shall wear the same coat to {who}.|這差使我辦過一回，主公：扮成小卒進去，帶了一員大將出來。見{who}，我還穿那身衣裳。"],
    spyAsk: ["I have studied your position here, {who}, as I would study a case at law. You are going to lose it. May I read you my reasons?|你在這裡的處境，{who}，我當一樁案子從頭查過。這官司，你要輸。容我把緣由念給你聽？"],
    spyPitch: [
      "I am a man of law, {who}. It is no crime to leave a lord who cannot protect you. I have a full pardon for you here, with the seal on it.|我是講律法的人，{who}。主公護不住你，你離開他，不犯哪一條。赦書我也帶來了，蓋了印的。",
      "@vslord:yuanshao,year>=200 In Yuan Shao's house, justice depends on who is standing nearest to him, {who}. I am a judge. I could not live like that. Can you?|袁紹府上斷事，要看當時誰站得離他最近，{who}。我是問案的，這樣的地方我待不下去。你待得下去？",
    ],
    spyCaught: ["My name is Man Chong. I came to talk, and I carry no weapon. Write that down, please. I like a case to be in order.|在下滿寵，為遊說而來，身上不帶兵器。請把這些記下來。案子要辦，就該辦得清楚。"],
    spyHear: ["@vslord:sunquan,year>=213 You may speak, {who}. But I am a judge, and I remember every word. If one of them is false, I shall stop listening.|你說罷，{who}。不過我是問案的，話說在前頭：每一句我都記得住，有一句不實，我便不往下聽。"],
    spyJoin: ["@vslord:sunquan,year>=213 I have heard both sides, {who}, and I must judge against my own. You are right. I will come. Let me put my papers in order first.|兩邊的道理我都聽了，{who}，該判我自己這邊輸。你說得對，我跟你走。容我先把卷宗理好。"],
    spyNo: [
      "@vslord:sunquan,year>=213 My judgement is no, {who}. But I have seen no spy tonight. There is a back gate, and I shall go on reading until you have used it.|我判定了，{who}：不去。不過今夜我也沒見過什麼細作。後頭有扇門，你走之前，我只管低頭看卷宗。",
      "@lord:caocao,vslord:sunquan,year>=213 No. I once punished a friend of my lord's own cousin, {who}, and my lord praised me for it. Where should I find another lord like that?|不去。我主公堂弟的門客犯法，我照辦不誤，{who}，主公反倒誇我。這樣的主公，哪裡還有？",
    ],
    allyGo: ["A treaty is a contract, my lord. I shall write down for {who} when it ends, and what it costs to break it. People keep that kind.|盟約也是契約，主公。到期幾時，違約怎麼罰，我都替{who}寫明白。寫明白的約，人才肯守。"],
    allyAsk: ["@vs:sunquan,lord:caocao,year>=219 I am a judge, Lord Sun, and I have come to accuse Guan Yu. He sits on your land, and he insulted your family. Join us against him.|我是問案的，吳侯，今日來告關羽：占你的地，又辱你的家人。請你與我們一同治他的罪。"],
    allyPitch: ["@vs:sunquan,year>=219 You lent Jing province to Liu Bei, Lord Sun, and he will not give it back. You have the law on your side, and you have us. Go and take it.|荊州是你借給劉備的，吳侯，他卻賴着不還。道理在你這邊，我們也在你這邊。去取回來罷。"],
  },

  lvchang: {
    allyGo: ["I've sat behind my walls for months, my lord. I'll go to {who} gladly. I'd forgotten that roads have trees on them.|末將關在城裡守了好幾個月，主公，連路邊有樹都忘了。去見{who}，末將求之不得。"],
    allyAsk: ["@vs:sunquan,lord:caocao,year>=219 I'm Lü Chang, Lord Sun, and I hold Xiangyang. Guan Yu has besieged me for weeks, and I haven't opened the gate. I've come to ask for help.|末將呂常，守的是襄陽，吳侯。關羽圍了多日，我至今沒開城門。今日來，是請你出手相助。"],
    allyPitch: ["@vs:sunquan,lord:caocao,year>=219 I count Guan Yu's camp fires from my wall every night, Lord Sun, and there are more each week. He has nobody left to guard his home.|我夜夜在城頭數關羽的營火，吳侯，一旬比一旬多。他把人全帶來了，家裡沒剩幾個。"],
  },

  zhuguang: {
    spyHear: ["@vslord:sunquan,year>=213 You walked through my young rice to get here, {who}. ...Never mind, it was dark. What does Sun Quan want with a man who grows food?|你踩着我的秧苗過來的，{who}。……算了，天黑。我不過是個種糧的，孫權找我做什麼？"],
    spyJoin: ["@vslord:sunquan,year>=213 They want two harvests a year out of this mud, {who}, and nobody ever comes to look. Will your lord let me finish my dyke? ...Then yes.|這片泥地，他們一年要我收兩季，{who}，卻從沒人來看過。你主公肯讓我把堤修完麼？……肯，那我便去。"],
    spyNo: [
      "@vslord:sunquan,year>=213 No. The rice won't be ripe for another month, {who}, and I can't leave it. Ask me in a month, and I'll think of another reason.|不去。稻子還要一個月才熟，{who}，我離不開。一個月後你再來問，我再另想個緣故。",
      "@vslord:sunquan,year>=213 No. It's my granaries that Sun Quan wants, {who}. He only asks for me because I'm standing in front of the door.|不去。孫權要的是我的糧倉，{who}。我不過正好站在倉門口，他才順口問我一聲。",
    ],
  },

  xieqi: {
    spyHear: ["@vslord:sunquan,year>=213 A visitor! Do sit down, {who}. I'm only the captain of some farms. One doesn't get many. What can I do for you?|有客！快請坐，{who}。我不過是個管屯田的，難得有人上門。有什麼事，請說。"],
    spyJoin: ["@vslord:sunquan,year>=213 Nobody has written me one letter since they sent me out here, {who}, and you came in person. ...Yes, I'll come. It's pleasant to be wanted.|派我到這裡以後，再沒人給我寫過一封信，{who}，你卻親自來了。……好，我去。有人惦記，總是高興的。"],
    spyNo: [
      "@vslord:sunquan,there:lumeng,year>=213 No, but it's kind of Lü Meng to think of me, {who}. I've written him a letter to say so. I used my best paper.|不去。不過難為呂蒙還惦記着我，{who}。回絕的信我寫好了，請帶給他，用的是最好的紙。",
      "@vslord:sunquan,year>=213 No, thank you, {who}. I know that nobody at court remembers where I am. But if I leave, nobody will be guarding this place at all.|多謝，不去了，{who}。朝中沒人記得我在這裡，我曉得。可我若走了，這地方便真沒人守了。",
    ],
  },

  zhuling: {
    spyHear: ["@vslord:sunquan,year>=213 Sun Quan has sent you to me, {who}? Nobody ever thinks of me first. How many others have refused him already? ...Well, say it anyway.|孫權派你來找我，{who}？從來沒人頭一個就想到我。前頭已有幾個回絕了？……罷了，你說罷。"],
    spyJoin: ["@lord:caocao,vslord:sunquan,year>=213 I left my old lord to serve Cao Cao, {who}, and he took my soldiers away from me. He has never liked me. ...All right. I'll come.|我丟下舊主來投曹公，{who}，他卻收了我的兵，也從沒喜歡過我。……罷了，我跟你走。"],
    spyNo: [
      "@lord:caocao,vslord:sunquan,year>=213 No. I've seen many lords, {who}, and there is none like Cao Cao. I said so the day I joined him. He has never liked me. It's still true.|不去。我見的主公多了，{who}，沒一個及得上曹公。投他那天我便這麼說。他不喜歡我，這話卻還是真的。",
      "@vslord:sunquan,year>=213 No. My lord has thought for years that I would betray him, {who}. He is wrong, and I mean to go on proving it.|不去。主公疑我要反，疑了好些年，{who}。他疑錯了，我偏要教他一直錯下去。",
    ],
  },

  xiahoucun: {
    spyTrap: [
      "@vslord:liubei,year>=219 Ha! I bet the cook that a spy would come tonight, {who}, and he said tomorrow! You've won me his best pan. Guards, take our guest away!|哈！我跟伙夫賭今夜必有細作來，{who}，他說是明晚！你替我贏了他最好的一口鍋。來人，帶下去！",
      "I bet that you'd come in by the window, {who}, and my man said the roof. ...You used the door? Then nobody wins. Take our spy away.|我賭你爬窗進來，{who}，我手下賭你從屋頂下來。……你走的是門？那誰也沒贏。把細作帶下去！",
    ],
  },

  hande: {
    spyTrap: ["@vslord:zhugeliang,year>=225 Look, my sons, we've caught a spy! Come and see, all of you, but not too near. Ying, hold the lamp up for your brothers.|孩子們，瞧，咱們捉着細作了！都過來看看，別靠太近。瑛兒，把燈舉高些，照給弟弟們看。"],
  },

  hanying: {
    spyTrap: ["@vslord:zhugeliang,year>=225 I told my brothers that a spy would come one night, {who}, and they laughed at me. Now I've caught you, and they'll have to say sorry.|我說夜裡準有細作來，弟弟們還笑我，{who}。如今捉着你了，他們得給我賠不是。"],
  },
};
