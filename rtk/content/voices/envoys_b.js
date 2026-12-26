// What the officers of voices_b.js say on an errand to another house (docs/VOICES.md): by night, to win somebody over,
// and by day, before a lord who may become an ally. English and Chinese together.
export default {
  // ───────── A harp goes through any gate ─────────
  caiwenji: {
    spyGo: ["They will not open a gate at night for a general, my lord. They will for a harp. {who} shall hear me before seeing me.|夜裡叫不開的城門，一張琴叫得開。主公放心，{who}未見其人，必先聞其聲。"],
    spyAsk: [
      "You were humming as I came up the stairs, {who}, and you ended on the wrong note. One does, when one is unhappy.|妾上樓時，聽見{who}在哼曲，末一音卻落錯了。人心裡不痛快，便會如此。",
      "@vslord:dongzhuo My father was summoned to this same house, {who}, and told what would become of his family if he was ill that day. May I sit?|家父當年也是被這一家召來的，若敢稱病，便要滅族。{who}，妾可以坐下說麼？",
      "@vslord:caocao,year>=208 Lord Cao paid gold and white jade to bring me home, {who}. I do not come against his house lightly. I still came.|曹公以金璧贖妾歸漢，妾不敢忘。{who}，與他為敵，非同小可。可妾還是來了。",
      "@vs:kongrong,year>=193 They say that a guardsman of yours has my father's face, and that you seat him beside you at wine. I came to thank you.|聽說孔公帳下有名衛士，容貌極似先父，每逢飲酒，必引他同坐。妾今夜，是來道謝的。",
    ],
    spyHear: [
      "The boards in the passage creak, {who}. They have been silent since you crossed them. You may go on, quietly.|廊下木板，有人踩便響。{who}過來之後，還沒有響過。請說吧，小聲些。",
      "@vslord:caocao,year>=208 So Lord Cao has sent for me again. Is there a whole caravan this time, {who}, or only you?|曹公又遣人來接妾了。{who}，這回是整隊車馬，還是只有你一人？",
      "@vslord:dongzhuo When a kind word comes from that house, {who}, we of the Cai family count our heads. Say what you came to say.|那一家的好話，我蔡家接到過。一接到，便先點一點家中人口。{who}，有話請講。",
      "@vs:zhouyu You have not brought your harp, Lord Zhou. Then it must be serious.|周郎今夜沒有帶琴。那必是正經事了。",
    ],
    spyPitch: [
      "Listen to this house, {who}. A watchman, a bolt, a watchman. Nobody laughs anywhere. One should not grow old inside such a sound.|{who}，你聽這府裡：一聲更鼓，一聲落鎖，又一聲更鼓，沒有一處笑聲。人不該在這樣的聲音裡老去。",
      "@mate {friend} is with us, {who}, and sets out one bowl too many every evening. It is a small sound, a bowl. I have learnt to listen for it.|{friend}在我們那邊，每晚總多擺一副碗筷。{who}，落碗之聲極輕，妾如今夜夜聽着。",
      "@virtue My father taught me to judge a string by how it dies away, {who}. Judge a lord so: by what is said when he has left the room.|家父教妾聽琴，要聽餘音。{who}，看一位主公也當如此：他走出門後，人們怎麼說他。",
      "@year>=208 I have lived among strangers, {who}. It is never the palace that one misses. Ask yourself what you would miss of this place.|妾在異鄉住過多年。夢裡想的，從來不是宮室。{who}不妨想想，此處有什麼，會教你夢見？",
      "@lord:caocao My father and my lord were friends, {who}. They never talked of war. One can still find that man, if one asks him about a book.|家父與曹公是舊交，二人從不談兵。{who}，如今你拿一卷書去問他，那個人還在。",
    ],
    spyJoin: [
      "Yes. Carry that small chest, please. It is only paper. Towns are lost and won back. Nobody has ever won back a burnt book.|好。請替妾提那口小箱，裡頭只是紙。城丟了還可奪回，書燒了，卻從沒人奪回過。",
      "@year>=208 The last time that I left a house by night, someone had me by the wrist. How strange, to be asked. Yes.|上一回夜裡離家，是教人拽着手腕走的。今夜竟有人來問，肯不肯。……妾肯。",
      "@vslord:caocao,year>=208 He once sent across the whole desert for me. I can walk one night for him.|他曾隔着大漠，遣人來接妾。這一夜的路，妾自己走去見他。",
    ],
    spyNo: [
      "I have a pupil here who has only now begun to listen. A teacher does not get up in the middle of a bar.|這裡有個學琴的孩子，如今才剛學會用耳朵聽。一曲未半，做先生的不能起身。",
      "@year>=208 I have wept at every border that I ever crossed. Forgive me. I have not the tears for another.|妾每過一關，便哭一場。請見諒，再過一關的眼淚，妾已經沒有了。",
      "@vslord:dongzhuo They still curse my father for having entered that house. He did it to keep us alive. I have no such excuse.|家父進了那家的門，至今有人罵他。他是為了保全一家老小。妾沒有這樣的緣故。",
      "@lord:caocao,year>=208 I went barefoot through the snow to beg him for a life. He gave it to me, and a pair of shoes. I am staying.|妾曾披髮赤足，雪中向他求一條性命。他給了，還給了妾鞋襪。妾不走。",
    ],
    spyTrap: ["I am sorry, {who}. You walk very softly. But the dog stopped barking all at once, and I went to see why.|對不住，{who}。你腳步極輕。只是那狗忽然不叫了，妾便出來看看緣故。"],
    spyCaught: [
      "Please do not pull at the strings. There is nothing hidden in it but the sound.|請別扯那琴絃。琴腹之中什麼也沒藏，只有聲音。",
      "@year>=208 Again? Then let me fetch my coat. I know how cold these journeys are.|又是這樣？那容妾取件外衣。這樣的路有多冷，妾知道的。",
    ],
    spyCell: [
      "I came to ask somebody a question, {lord}. You may write down that it was asked gently, and in tune.|妾不過是來問人一句話，{lord}。供詞上不妨記明：問得輕聲，也不曾走調。",
      "@vslord:caocao,year>=208 You bought me back from strangers, Lord Cao, and I return as one. I have no defence. Is the harp dry?|曹公當年從異鄉贖回妾身，如今妾倒作了外人。無可辯白。只問一句，琴可淋着雨？",
      "@vslord:dongzhuo My father had to be dragged to you, Lord Dong. I came by myself. I hope that it has saved you some trouble.|家父當年，是教董公逼來的。妾倒是自己來的，省了董公許多事。",
    ],
    spyLetter: [
      "{lord}: the harp in the hall is tuned, and will hold its pitch for about nine days. After that, I beg you to forgive me.|{lord}鈞鑒：堂上那張琴已調好，約莫九日不走音。九日之後，還望見諒。",
      "@lord:caocao,year>=208 You asked me to write down my father's books. There are four hundred on the table, and one more. That one is a farewell.|曹公命妾默錄先父藏書，四百餘篇俱在案上。末尾多了一篇，是妾自己的，題作《別》。",
    ],
    allyGo: ["I shall ask {who} to hear one song before the letter, my lord. Whoever can sit still to the end can keep a treaty.|妾想先請{who}聽一曲，再呈書信。主公，能靜坐到曲終的人，盟約也守得住。"],
    allyAsk: [
      "My lord's letter is short, {who}. He asked me to read it aloud. Ink can be misread. It is harder with a voice.|主公的信不長，{who}。他命妾當面誦讀。墨跡容易看錯，聲音卻難聽錯。",
      "@vs:caocao,year>=208 This time I have come on my own two feet, Lord Cao, and nobody had to pay for the journey.|曹公，這一回妾是自己走來的，不必勞你破費。",
      "@vs:dongzhuo My father used to write your memorials, Lord Dong. I have brought you a letter. You may find that you know the hand.|家父曾為董公撰文。今日妾呈上一封書信，董公看這筆字，或許眼熟。",
      "@vs:liubei They say that you weep easily, Lord Liu. So do I. Shall we agree to keep our eyes dry until the letter has been read?|聽說玄德公易落淚，妾也一樣。可否先約好，讀完這封信之前，誰也不許哭？",
      "@there:zhouyu I am told that General Zhou looks round at every false note, {who}. I shall do my best to speak in tune.|聽說曲有誤，周郎必顧。{who}，他既在座，妾這番話，務必句句不走音才好。",
    ],
    allyPitch: [
      "Tune two strings alike, {who}, and when one is touched the other sounds across the room. That is all my lord is asking for.|兩絃調成同音，撥動這一根，那一根隔着屋子也會應。{who}，我家主公所求，不過如此。",
      "@foe On the road I heard {foe}'s drums, {who}. Your people told me that one gets used to them. It was that which frightened me.|來路上，妾聽見{foe}的戰鼓。{who}，貴處百姓說，聽久便慣了。教妾害怕的，正是這個「慣」字。",
      "@old You and my lord once knew the same songs, {who}. If you will not look at the letter, I was told to hum you one.|{who}與我家主公，從前聽過同一支曲。主公吩咐，你若不肯看信，便叫妾哼給你聽。",
    ],
    allyFor: [
      "People cough before the part that is not true, my lord. {who}'s envoy did not cough once. I would accept.|人將說假話時，總要先清一清嗓子。主公，{who}的來使，從頭到尾不曾清過。妾以為可允。",
      "@vslord:caocao,year>=208 He once paid a fortune for one prisoner, my lord, because of a dead friend and some lost books. He can be faithful. I have seen it.|他曾為一位亡友、幾卷佚書，以重金贖回一個俘虜。主公，曹公也有守信的時候，妾親見的。",
    ],
    allyAgainst: [
      "The words were sweet and the breath was short, my lord. {who} is in a hurry. I should like to know why before we sign.|話說得甜，氣卻短促。主公，{who}是着急了。急的是什麼，總要先弄明白，再談立約。",
      "@vslord:dongzhuo My father said yes to him because he had been told what no would cost. Nobody has threatened us yet, my lord. Why hurry?|家父當年應他，是因不應便有滅族之禍。主公，他還不曾威脅我們，何必先應？",
    ],
  },

  // ───────── The lord who would sooner be cheated than stop trusting ─────────
  liubei: {
    allyHear: [
      "You have ridden far, {who}. Eat first. I never yet heard a proposal that was the better for an empty stomach.|{who}遠來辛苦，先吃飯。備活到今日，沒聽過哪句話是餓着肚子說才好的。",
      "@again You have come back, {who}. I have knocked at doors myself, and been told that the master was out. Come in, come in.|{who}又來了。登門不遇的滋味，備自己也嘗過。快請進，請進。",
      "@vslord:caocao,year>=200 He once warmed plum wine for me, and asked me who the heroes were. What is he asking me this time, {who}?|孟德當年青梅煮酒，問備誰是英雄。他的酒裡總有話。{who}，這一回，他問的是什麼？",
      "@vslord:caocao Mengde is quick, and I am slow. When we find that we agree, {who}, I look round to see what I have missed.|孟德性急，備性緩。{who}，每逢我與他想到一處，備總要回頭看看，是不是漏看了什麼。",
      "@vslord:lubu,year>=196 I lent him Xiaopei to sleep in, and he took the rest of the house. What has changed since then, {who}?|當年備借小沛與他安身，他卻把徐州整個取了去。{who}，請教一句：如今有何不同？",
      "@vslord:sunjian I saw Wentai go first up the wall at Wan, years ago. He does not send envoys out of fear. Why, then, {who}?|當年宛城，備親眼見文台頭一個登上城頭。這樣的人遣使，絕非膽怯。{who}，那是為了什麼？",
      "@vslord:yuanshao,year>=191 Benchu once gave me a chair among the lords, {who}. It was for my ancestor, not for me. I remember both halves of that.|本初曾在諸侯之中賜備一席，為的是先祖，不是為備。{who}，這兩層，備都還記得。",
      "@vslord:zhangjiao I first took up a sword because of him, {who}. The men in yellow had hands as rough as mine. I have never got over it.|備頭一回拿劍，便是為了張角。{who}，對面那些頭裹黃巾的，手與備一樣粗。這事備至今放不下。",
      "@vslord:dongzhuo There are farmers in my kitchen who ran from his horsemen, {who}. Do speak up. I should like them to hear it too.|從他馬蹄下逃出來的農戶，此刻正在備的廚下吃飯。{who}請說大聲些，好讓他們也聽聽。",
      "@vslord:menghuo Your king cannot have heard my name more than twice, {who}, and you crossed all those mountains. What did they tell him?|大王想必只聽過劉備的名字一兩回，{who}卻翻了這許多山來。旁人是怎麼對他說我的？",
    ],
    allyYes: [
      "I have been let down before. I would rather be let down again than give up trusting people. Tell {who} yes.|備被人負過，不止一回。寧可再被負一回，也不願從此不信人。請回覆{who}：備答應了。",
      "@fear:caocao Against Mengde I have always been one thin stick. Two are harder to snap. Tell {who} yes.|對上孟德，備從來是一根細柴。兩根捆在一處，便不好折了。回覆{who}，備應了。",
      "@vslord:caocao Fire and water, he and I. But it takes the pair of them to boil rice. Tell Mengde yes.|備與孟德，水火不相容。可要煮熟一鍋飯，水火缺一不可。告訴孟德，備應了。",
      "@vslord:lubu Everyone says that he can't be trusted. He has heard it all his life. Let one man try it the other way. Tell Fengxian yes.|人人都說奉先信不得。這話他聽了一輩子。總該有一個人，換個法子待他。告訴奉先，備應了。",
      "@vslord:lubu,with:zhangfei Yide will not speak to me for ten days. Yes, all the same. And ask Fengxian not to come in by Yide's gate.|翼德怕要十日不同我說話。備還是應了。再請奉先記着，來時莫走翼德守的那道門。",
      "@vslord:sunjian A river has two banks and one flood. Tell Wentai that I will watch the dyke on my side.|一條大江，兩岸共一場水。回覆文台：這一邊的堤，備守着。",
      "@vslord:yuanshao Benchu has my hand on it. I ask one thing: if I ever send for help, let him decide on the same day.|本初這個朋友，備認下了。只求一事：他日備若告急，請他當天便拿定主意。",
      "@vslord:zhangjiao He wants the poor to eat. So do I. On the day that he wants a throne we must talk again. Until then, yes.|他要教窮人有飯吃，備也是。哪一日他要的是天子之位，再作別論。在那之前，備應了。",
      "@vslord:dongzhuo If the road lies open between his towns and mine, people can walk out along it. For that I will take even his hand.|盟約在，兩家之間的路便通着，想走的百姓就走得出來。為了這個，連他的手，備也肯握。",
      "@vslord:menghuo Tell the King that no man of mine shall cut one tree in his hills without asking. We are neighbours now.|回覆大王：他山中一草一木，我的兵未曾問過，絕不動。往後，便是鄰居了。",
    ],
    allyNo: [
      "I cannot do it, and I would sooner tell you here than let {who} find out in the field. Take some rice for the road.|備不能應。與其教{who}日後在陣上才明白，不如當面說清。路上的米糧，請帶些去。",
      "I have only one coat, friend, and it has been patched for the people behind me. There is not the cloth in it for {who} as well.|備只有這一件舊袍，補了又補，才遮得住身後這些百姓。再要遮{who}，布不夠了。",
      "@vslord:caocao,year>=200 He told me once that there were only two heroes in the realm. He never said that they would be friends.|孟德曾說，天下英雄，唯備與他二人。可他沒說過，這兩個人會是朋友。恕難從命。",
      "@vslord:caocao The people come to me because I am not Cao Cao. If I stood at his side, where would they go?|百姓來投備，正因備不是曹操。我若與他站到一處，他們又往哪裡去？",
      "@vslord:lubu Ding Jianyang called him son. Does nobody remember that? Give Fengxian my good wishes. There will be no oath.|公不記丁建陽之事乎？丁公待他如子。請代備問候奉先。盟約，不立也罷。",
      "@vslord:sunjian Wentai wants the river, and I want what lies beyond it. Let us not swear to what neither of us can keep.|文台要的是江，備要的是江那一頭。你我都守不住的誓，不如不立。",
      "@vslord:yuanshao There is an adviser behind every pillar of that hall, and no two agree. I should never know with which of them I was allied.|袁家堂上謀士如雲，一人一個主意。備若結盟，竟不知是與哪一位結的。",
      "@vslord:zhangjiao He says that the Han is dead. I have sworn to raise it up. One of us is misleading the poor. I pray that it is not I.|他說蒼天已死，備卻立誓扶漢。我二人之中，總有一個誤了窮苦百姓。但願不是備。",
      "@vslord:dongzhuo There is a boy named Liu on the throne, and he is pushed about like a cart. I bear that name too. No.|龍椅上坐着一個姓劉的孩子，任他推來推去，如推車一般。備也姓劉。不必再說了。",
      "@vslord:menghuo I have not yet put my own house in order. What should I be to your king but one more stranger with promises?|備自家的事尚未理清。此刻去見大王，不過又是一個滿口許諾的外人罷了。",
    ],
    allyEnd: [
      "Say that the fault is mine. {who} has been a good neighbour, and I would rather be cursed for this than thanked.|就說錯在備。{who}這個鄰居，做得很好。此事備寧可挨罵，也不願有人替我說好話。",
      "@vslord:caocao We were never going to grow old together, Mengde. I have put my cup down first, that is all.|孟德，你我本不是能一同終老的人。不過是備先放下了酒杯。",
      "@vslord:lubu I was tired of lying awake, Fengxian, and wondering which night it would be you who said it.|奉先，備不想再夜夜睜着眼，猜你哪一天先開這個口了。",
      "@vslord:sunjian Wentai, I have been a guest on your bank. If I come again as something else, you ought to hear it from me first.|文台，備在你岸上做過客。下回再來，若已不是客，總該由備先告訴你。",
      "@vslord:dongzhuo I took his hand so that the road would be open. Those who could walk have walked. Now I want my hand back.|備與他握手，是為了教路通着。走得了的，都走出來了。這隻手，備要收回來。",
      "@vslord:yuanshao Benchu will call a council about this. By the time it has ended, I should like him to have forgiven me.|本初聽了，必召眾人商議。但願議完之時，他已不怪備了。",
    ],
    allyHurt: [
      "No, do not curse {who}. I would sign it again tomorrow. To have friends at all, one must be cheated now and then.|別罵{who}。換了明日，備還是會簽。與人相交，總免不了有被負的時候。",
      "@vslord:lubu,with:zhangfei Well, I was warned. Somebody go and tell Yide. Stand a little way off when you do it.|早有人勸過我的。……誰去告訴翼德一聲？說的時候，站遠些。",
      "@vslord:caocao They told me that he laughed as he signed. I thought that he was pleased. Raise the banner.|聽說孟德落筆時大笑。備還當他是高興。……舉旗吧。",
      "@vslord:sunjian So the tide has turned. Well, Wentai never told me that a river stands still. Everyone to the dyke.|潮水轉了。文台原也沒說過，江水是不動的。都上堤去吧。",
      "@vslord:zhangjiao He has gone back to his heaven, then, and left me with the Han. I hope that he feeds them. I did hope for that.|他回他的黃天去了，留備守着這漢家天下。但願他真教那些人吃飽。這一樣，備是真心盼過的。",
    ],
    spyLost: [
      "Do not send riders. Was {who} unhappy here, and nobody told me? Which of you knew?|別派人去追。{who}在此過得不痛快，竟沒人告訴我？你們之中，誰是知道的？",
      "@vs:zhugeliang A fish knows it when the water goes. Leave his desk as it is. He may have forgotten something, and come back for it.|魚失了水，自己最先知道。孔明的書案別動。說不定他忘了什麼，還要回來取。",
      "@vs:zhaoyun Zilong's heart is iron and stone. If he has gone, then I did something. Let me sit here, and think what it was.|子龍心如鐵石，非富貴所能動搖。他既走了，必是備做錯了事。容我坐着，想想是哪一件。",
      "@vs:xushu Cut down those trees by the road. They are in the way. I can't see Yuanzhi.|把路旁那片林子砍了吧。擋着備的眼睛，望不見元直了。",
      "@vslord:caocao Mengde loves a gifted man as others love a sword. I hope that he is kind to {who} when the polishing is over.|孟德愛才，如旁人愛刀。但願磨亮之後，他還肯善待{who}。",
      "@vslord:lubu To Fengxian? Then {who} must have been more wretched here than I ever knew. Leave the lamp in that window for a while.|去投奉先了？那{who}在此，必是苦到備想不到的地步。窗前那盞燈，先別熄。",
    ],
    spyTrap: [
      "Put up your swords. There is room on this mat, {who}. I know what it is to come to a strange town at night with nowhere to sit down.|都把劍收了。{who}，這張蓆子坐得下兩個人。黑夜裡到了生地方，連坐處也沒有，那滋味備嘗過。",
      "@vslord:sunquan,year>=221 Both my brothers are gone, and Zhongmou sends somebody to whisper in my camp. Take {who} away. I cannot be kind tonight.|二弟三弟都不在了，仲謀卻遣人來我營中說悄悄話。把{who}帶下去。今夜，備做不到以禮相待。",
    ],
  },

  // ───────── He can be quiet. Watch him be quiet ─────────
  zhangfei: {
    spyGo: [
      "Quiet? I can be quiet! WATCH ME BE QUIET! ...All right, all right. I'll start when I'm out of the gate!|悄悄地？俺會！瞧好了，俺這就悄悄地！……好好好，出了城門再悄悄地！",
      "@lord:liubei,with:guanyu Big brother, if I'm not back by dawn, don't send Brother Guan after me! He'd stop to knock!|大哥，天亮俺還沒回來，可別派二哥去找！他還要先敲門！",
    ],
    spyAsk: [
      "PSST! {who}! It's Zhang Yide of Yan! Don't go shouting it about! ...Was that me? That was me.|噓！{who}！俺是燕人張翼德！你可別嚷！……剛才是俺在嚷？是俺。",
      "@vslord:lubu {who}! Still working for that one? What'll you do when he wants a new father, and picks YOU?|{who}！你還跟着呂布？哪天他又缺個爹，挑中了你，可怎麼辦？",
      "@vs:machao,year>=215 Ma Chao! Remember the torches? I've missed you! Come over to us, and we can fight every single night!|馬超！還記得挑燈夜戰麼？俺想死你了！到俺這邊來，咱倆夜夜都能打！",
      "@vslord:caocao,year>=209 {who}! Your Cao Cao still looks round when somebody slams a door, doesn't he? That's me, that is! Come to the loud side!|{who}！你家曹操聽見關門聲，還回頭瞅不？那是俺嚇的！到俺這邊來，熱鬧！",
      "@vs:zhugeliang,year>=208 Master! Last time, I said I'd set fire to the back of your cottage to wake you up! Look! No torch! I'm LEARNING!|先生！上回你睡懶覺，俺說要到屋後放把火！你瞧，今夜俺沒帶火把！俺有長進了！",
      "@vs:weiyan,year>=219 Wei Yan! When they gave you Hanzhong, I sulked for a whole day! Then I heard your speech! I'd have given it to you myself!|魏延！漢中歸了你，俺生了一整天悶氣！後來聽人學你那番話，俺服了！換了俺，也交給你！",
      "@vs:guanyu Brother Guan! What are you doing in there with THEM? Big brother's opened the good wine, and he's cried in it twice!|二哥！你跟他們混在一塊兒幹啥？大哥把好酒都開了，已經往裡頭掉了兩回眼淚！",
    ],
    spyHear: [
      "Who's there?! ...Oh, it's you, {who}. Shut that, the wind's getting in my wine! Well? What do you want?|誰？！……是你啊，{who}。把門帶上，風都灌進俺酒裡了！說吧，什麼事？",
      "@vslord:liubei Big brother sent you?! Why didn't you say so FIRST? Is he cross with me? Tell me to my face!|大哥派你來的？！怎麼不早說！他生俺的氣沒有？你照實說！",
      "@vs:guanyu Brother Guan?! Through the WINDOW? YOU?!|二哥？！你……你居然爬窗？！",
      "@vslord:caocao From Cao Cao? Hah! Say it again, slowly! I want to see you do it with a straight face!|曹操派你來的？哈！再說一遍，慢慢說！俺倒要看你憋不憋得住笑！",
    ],
    spyPitch: [
      "I'm no good at this! Our wine's strong, our lord's all right, and I never flog anybody I like! What more do you want?|俺不會說話！俺們那兒酒夠勁，主公夠意思，俺喜歡的人，俺從來不打！你還要啥？",
      "@gold Here's gold! They taught me something clever to say with it, and I've forgotten what! Catch!|這是金子！臨走還教了俺一句漂亮話，俺給忘了！來，接着！",
      "@mate {friend}'s with us, and never stops talking about you! Come on, {who}, have pity! I want to eat my supper in peace!|{friend}在俺們那兒，天天念叨你！{who}，行行好，快來吧！讓俺吃頓清靜飯！",
      "@virtue,lord:liubei Big brother gives his dinner to beggars! So I give him mine! So I'm always hungry! THAT'S the sort of lord he is!|俺大哥把飯分給叫化子，俺再把飯分給大哥，結果俺天天餓着！他就是這麼個主公！",
      "@unhappy You've a face like a wet saddle, {who}! Did they do that to you here? Come and get angry with me, you'll feel better!|{who}，瞧你這張臉，跟淋了雨的馬鞍似的！是他們氣的？跟俺走，咱倆一塊兒生氣，痛快！",
    ],
    spyJoin: [
      "Hah! I'm in! But we go out by the front gate! I've never left a place quietly in my life!|哈！俺跟你走！不過得走大門！俺這輩子，還沒悄悄離開過哪兒！",
      "@vslord:liubei Where's my spear? Where's my OTHER boot? Never mind the boot! I'm going home!|俺的矛呢？還有一隻靴子呢？不要了！俺要回家！",
    ],
    spyNo: [
      "I said that I'd fight for these people, and I was only half drunk when I said it! That counts! No!|俺答應過替他們打仗！說那話的時候，俺只醉了一半！那就得算數！不去！",
      "No! I ought to wring your neck! ...But it's a long way up, that wall. Have a drink. THEN get out!|不去！俺該擰斷你的脖子！……不過那牆也夠高的。喝一碗吧。喝完再給俺走！",
      "@vslord:caocao,year>=209 I shouted at him from a bridge once! I'm not going to sit next to him and whisper! Out!|俺在橋頭吼過他！如今叫俺挨着他坐，小聲說話？不幹！出去！",
      "@vslord:lubu Lu Bu?! I'd have to call him General! I'd choke on it!|跟呂布？！那俺還得喊他將軍？噎也噎死俺了！",
      "@with:guanyu Brother Guan's next door with his book! If I even THOUGHT of it, he'd shut the book! He never shuts the book!|二哥就在隔壁看書！俺只要動這念頭，他準把書合上！他從來不合書的！",
    ],
    spyTrap: [
      "GOT YOU! Who says I can't hide behind a curtain? ...You could see my feet the whole time, couldn't you?|逮着了！誰說俺躲不了簾子後頭？……你早就看見俺的腳了，是不是？",
      "@vslord:lubu,year>=196 Lu Bu's lot! You always come when I've had a drop! Well, I've only had SIX tonight! Grab {who}!|呂布的人！專挑俺喝了酒的時候來！告訴你，俺今夜才喝了六碗！把{who}給俺拿下！",
    ],
    spyCaught: ["Was it the shouting? It was the shouting! I TOLD them to send somebody thin!|是俺嗓門大了？準是！俺早說過，該派個瘦的來！"],
    spyCell: [
      "I came to see a friend, {lord}! In the middle of the night! Over the wall! With a jar of wine! What's odd about that?|俺是來看朋友的，{lord}！半夜來！翻牆來！還扛着一罈酒！這有啥稀奇？",
      "@vslord:liubei Big brother, it's ME! I came over your wall to steal somebody! ...That sounded better on the way here.|大哥，是俺！俺翻你的牆，來偷你的人！……這話在路上想的時候，還挺像樣的。",
    ],
    spyLetter: ["{lord}! I'm off! It wasn't the food! And yes, I wrote this myself. I've a good hand. Everybody's always so surprised!|{lord}！俺走了！不是嫌飯菜！還有，這筆字是俺自己寫的，寫得不賴吧。回回都有人不信！"],
    allyGo: ["Me? To {who}? To be NICE? Somebody write down how it goes, and I'll learn it on the horse!|派俺去見{who}？好好說話？……誰把怎麼說寫下來，俺在馬上背！"],
    allyAsk: [
      "{who}! My lord says no more fighting! I said, what, none at all? He said, none at all! So here I am!|{who}！俺主公說，別打了！俺問，一場都不打？他說，一場都不打！得，俺就來了！",
      "@vs:lubu Lu Bu! They made me promise not to say it! So I'm not saying it! I'm only THINKING it! Here's the letter!|呂布！他們要俺發誓，不許說那句話！俺不說！俺只在心裡想！信在這兒！",
      "@vs:caocao,year>=209 Cao Cao! I'm using my small voice today! They said that you'd like it better! Can you hear me at the back?|曹操！俺今日使的是小嗓門！他們說，這樣你舒坦些！後頭的聽得見不？",
    ],
    allyPitch: [
      "I yelled at your gate, {who}, and your lads never budged! I like that! I want them next to me, not in front of me!|{who}，俺在你城門口吼了一嗓子，你的兵動都沒動！俺喜歡！這種人該站俺旁邊，別站俺對面！",
      "@foe {foe}'s coming to thump us both! So let's go and thump {foe} first! That's the whole plan! Not bad, is it?|{foe}早晚要來揍咱兩家！那咱兩家先去揍他！就這主意，不賴吧？",
    ],
  },

  // ───────── He has saved you the ink ─────────
  zhugeliang: {
    spyGo: [
      "I fancy that {who} has not slept for three nights. It would be unkind to make it four.|亮料想，{who}已有三夜未眠。再拖一夜，未免不近人情。",
      "@lord:liubei Have them keep supper for two, my lord. I am not sure of {who}. I am tolerably sure of the hour.|主公且叫廚下留兩人的飯。{who}來不來，亮未敢斷言。幾時回來，倒有幾分把握。",
    ],
    spyAsk: [
      "Pray do not get up, {who}. You have been trying half the night to write to somebody. I thought that I might save you the ink.|{who}不必起身。足下枯坐半夜，是有封信不知該寫給誰。亮來了，省你一點墨。",
      "@vs:pangtong Shiyuan. The old man said that either of us would be enough. He never said what to do with one on each side.|士元。水鏡先生說，臥龍鳳雛，得一可安天下。他可沒說，兩家各得一個，該怎麼辦。",
      "@vs:xushu,year>=208 Yuanzhi. You once turned your horse round to give a man my name. I have come to return the courtesy.|元直，當年你走馬折返，把亮的姓名告訴了一個人。今夜，亮來還這份情。",
      "@vs:zhouyu Do not be angry, Gongjin. ...Ah, you are not, yet. Then I have come too early.|公瑾息怒。……哦，尚未動怒？那是亮來早了。",
      "@vs:jiangwei,year>=228 You read my plan at Tianshui, Boyue, and sent me home without my supper. I have been looking for you ever since.|伯約在天水識破亮的計策，教我軍空手而回。自那日起，亮便一直在尋你。",
      "@vslord:hanxuan Governor Han is quick to anger, {who}, and the dishes were late again tonight. You might like to be somewhere else.|韓太守性急，輕於殺戮。今夜的菜，又上遲了。{who}，足下或許願去別處坐坐。",
      "@vslord:lubu Tell me, {who}: when you give the General good advice, how long does he look at his horse?|請教{who}：你向溫侯獻上良策之時，他要看着那匹馬，看上多久？",
    ],
    spyHear: [
      "You came by the east stairs, {who}, and stopped twice. I put the tea on after the first.|{who}從東梯上來，中途停了兩回。頭一回停步時，亮便把茶煮上了。",
      "@vslord:caocao,year>=208 Lord Cao once sent me five catties of cloves, with a very short letter. I am still wondering what he meant, {who}.|曹公曾寄亮雞舌香五斤，附信只有兩句。{who}，那是何意，亮至今還在琢磨。",
      "@vslord:liubei,year>=208 Is this the first visit, {who}, or the third? I ask because he keeps count, and so do I.|{who}，這算是頭一回，還是第三回？劉皇叔是會數的。亮也會。",
      "@vs:pangtong Shiyuan, you have climbed a wall. Sober? Then it is graver than I thought. Sit, and get your breath.|士元，你竟翻了牆。沒喝酒？那此事比亮想的還要緊。坐，先歇口氣。",
    ],
    spyPitch: [
      "Suppose that nothing happens, {who}. No war, no treason. In ten years you are sitting in that same chair. How does it feel?|{who}，不妨假定什麼事也沒有：無戰，無叛。十年之後，你仍坐在這把椅子上。滋味如何？",
      "@lord:liubei,year>=208 He stood in my yard three visits running, {who}. The third time I was awake. I wished to see how long he would stand.|他三顧草廬，立在階下等亮睡醒。{who}，其實那一回，亮早醒了。只想看看，他肯站多久。",
      "@grudge You wrote down what {their} did to you, {who}, and burnt it, and wrote it down again. There is ash on your sleeve.|{their}待你如何，你寫下來，燒了，又寫了一遍。{who}，紙灰還沾在你袖口上。",
      "@mate {friend} begged me not to mention a certain letter, {who}, and then left it open on my desk for two days. Here it is.|{friend}再三叮囑，有封信萬萬不可提。說完，便攤在亮案上，放了兩日。{who}，請看。",
      "@fall One town, {who}. I looked at the granary from the hill: nineteen days. On the twentieth, nobody will be asking what you would like.|只剩一城了。亮在山上望過倉廩，還有十九日的糧。{who}，到了第二十日，便沒有人再問你意下如何。",
    ],
    spyJoin: [
      "Very well. There is oil in the lamp until the third watch, and the man outside believes that I read late. Shall we?|也好。燈油燃得到三更，門外那位，只道亮還在夜讀。請。",
      "@vslord:liubei There is a path through the bamboo that I have swept every morning since autumn. I never asked myself why. ...Come.|竹林裡有條小徑，入秋以來，亮日日清掃，從沒問過自己為何。……走吧。",
      "@lord:dongzhuo/lubu I had a theory that a crooked house may be straightened from within. One ought to test these things. It is not so.|亮原以為，屋子歪了，或可從裡頭扶正。既有此說，總該試上一試。試過了，不成。",
    ],
    spyNo: [
      "I must decline. But I have enjoyed this. Take the west stair, {who}: the other has been watched since you came up it.|恕難從命。不過今夜談得甚歡。{who}請走西梯。另一邊，自你上來之後，便有人看着了。",
      "The house you describe is a pleasant one. I notice only that you have not once looked me in the eye while describing the owner.|足下說的那一家，處處都好。亮只留意到，說起那位主公時，足下一直看着別處。",
      "@lord:liubei My lord asked me once, and I answered once. To give another answer I should have to be another man.|主公問過一回，亮答過一回。要換個答法，除非亮換個人做。",
      "@lord:liubei,year>=208 We have eaten at one table and quarrelled over every map in the realm. I should only go on quarrelling with him in my head.|亮與主公食則同桌，寢則同榻，天下地圖，張張都爭過。亮若走了，心裡也還是在與他爭。",
      "@vslord:caocao,there:xushu Lord Cao has Yuanzhi on a shelf already, and has never had one plan out of him. I should not like to make a pair.|曹公把元直供在那裡，至今一計未得。亮若也去，豈不是湊成一雙？",
    ],
    spyTrap: ["You are exactly on time, {who}. I mean it as praise. Those who come about this are nearly always early.|{who}來得正是時候。這是誇獎。為這種事來的人，多半沉不住氣，總是來早了。"],
    spyCaught: ["The lamp in the east window. It was lit last night too. Yes. I ought to have asked myself why.|東窗那盞燈，昨夜也亮着。是了，亮本該問一問緣故。"],
    spyCell: ["I have been counting, {lord}. You change the guard too soon, and the cook waters the rice. Otherwise it is a well-run prison.|亮數過了，{lord}。換崗換得太早，廚子又往飯裡兌水。除此以外，這牢獄辦得甚好。"],
    spyLetter: ["{lord}: eleven matters want your attention, and are listed below in order of haste. I regret to add a twelfth. I have left.|{lord}鈞鑒：待辦之事十一件，按緩急開列於後。第十二件，實在抱歉：亮走了。"],
    allyGo: ["If {who} loses his temper, one evening will do. If he is polite, three days. Let us hope for bad temper.|{who}若動怒，一夜便成。若以禮相待，怕要三日。但願他脾氣不好。"],
    allyAsk: [
      "I had prepared a speech, {who}. But I met your advisers in the passage, one after another, and it is all used up. May I just ask?|亮本備了一篇話，{who}。不料在廊下遇見貴處諸位先生，一位一位問過來，都說完了。可否直說？",
      "@vs:caocao,year>=209 Lord Cao. I believe that I still have a hundred thousand arrows of yours. I ought to say at once that I have not brought them.|曹公。算來，亮手中還有你十萬枝箭。先說明白：今日，沒有帶來。",
      "@vs:sunjian/sunquan I have been told on the way in, by several people, that this house means to bow its head. I came to see for myself.|方才一路進來，聽好幾位說，江東有意低頭。亮不信，特來親眼看看。",
      "@vs:lubu I had expected to be shown the halberd first, General. No? Then we have already made some progress.|亮原以為，溫侯會先請我看那枝畫戟。不看？那今日已算談成一半了。",
      "@vs:menghuo Great King, I come once, and with one letter. Should it have to be seven times, I am told that I am patient.|大王，亮頭一回來，只帶一封信。縱要來上七回，亮也自問有這份耐性。",
    ],
    allyPitch: [
      "You need not trust us, {who}. Only be clear about what we want, which is not to be fighting you. Few friends can promise so much.|{who}不必信得過我們，只須看清我們所求：不與你為敵。能許下這一句的朋友，已經不多。",
      "@foe If you mean to bow to {foe}, {who}, go today; it will cost more next month. If you do not, what are we still discussing?|{who}若有意向{foe}低頭，何不今日便去？下月只會更苛。若無此意，你我還在議什麼？",
      "@near You keep two thousand men on that hill to watch our two thousand, {who}. I hear that they have begun to play chess across it.|{who}在那山上放兩千人，看着我們的兩千人。聽說，他們已隔着崗哨下起棋來了。",
      "@treasure This is {item}, {who}. It has been fought for. I should like it to be known, for once, as something that was given.|這是{item}。{who}，為它動過刀兵的人不少。亮想教它換個名聲：這一回，是送出去的。",
    ],
    allyFor: [
      "@!ruler Accept, my lord. {who} will keep to it until the autumn, and by the autumn we shall no longer mind.|主公可允。{who}守約，守得到秋天。到了秋天，我們便不怕他不守了。",
      "@lord:liubei,vslord:sunjian Peace with the Suns, my lord, and you need only ever look one way. I drew this map for you once before.|東和孫氏，主公便只須防着一面。這幅圖，亮從前替主公畫過，今日還是這一幅。",
    ],
    allyAgainst: [
      "@!ruler Three kinds of lord ask for peace: the tired, the wise, and the busy. {who} is busy, my lord. Let us find out with what.|求和之主有三等：力竭者，明理者，騰不出手者。{who}是第三等。主公且先查明，他忙的是什麼。",
      "@!ruler,vslord:caocao Lord Cao will keep every word of this, my lord. So there is one word that he has left out. I have not found it yet.|曹公必會一字不差，守此盟約。主公，可見其中少了一個字。是哪一個，亮還沒有找着。",
    ],
  },

  // ───────── She mended your lock on the way in ─────────
  yueying: {
    spyGo: ["If anybody stops me I'll say that I've come to mend the pump. I shall probably mend it.|誰若攔我，就說是來修水車的。多半，也真會順手把它修好。"],
    spyAsk: [
      "I let myself in, {who}. That lock was a disgrace. I've put it back better than I found it. May we talk?|我自己開鎖進來的，{who}。那把鎖做得太馬虎，我順手改好了。可以談談麼？",
      "@vs:zhugeliang You left without your winter coat, husband. I've brought it. I've brought an offer as well, but try on the coat first.|夫君，你走時冬衣沒帶，我送來了。還帶了一句話來。先試試衣裳。",
      "@there:zhugeliang,!vs:zhugeliang Is it true that his lamp is lit until dawn over here? That isn't why I've come, {who}. It isn't the only reason.|聽說孔明在你們這裡，燈總亮到天明？……我不是為這個來的，{who}。不只為這個。",
      "@vs:pangtong You laughed at my wooden ox, Shiyuan, and then you sat up all night drawing its knees. Come and see the new one. It kneels.|士元，你笑過我的木牛，笑完，又通宵替它畫膝蓋。來看看新的這頭吧，會跪了。",
      "@vs:zhurong I've copied that flying knife of yours, my lady, and mine always pulls to the left. Will you come and show me what I did wrong?|夫人的飛刀，我照樣打過一把，總往左偏。可願過來，教教我錯在哪裡？",
    ],
    spyHear: [
      "Mind where you step, {who}, the floor's all springs. The little ones. I made every one of them. Now, what is it?|{who}，當心腳下，地上都是簧片。小的那種，一片一片都是我打的。……說吧，什麼事？",
      "@vs:zhugeliang You came yourself? You can't climb. Kongming, if this is one of your plans, I want to see all the pages.|你親自來的？你又不會爬牆。孔明，這若是你的計策，有幾頁紙，我都要看。",
      "@there:zhugeliang,!vs:zhugeliang He drew you a map to my window, didn't he, {who}? That's his hand. He's even marked the loose tile.|到我窗下的路，是他畫給{who}的吧？瞧這筆跡。連哪片瓦鬆了，都標上了。",
      "@vslord:caocao It's about the ox, isn't it? Everybody who comes from Lord Cao asks to see the drawings first. Go on, {who}. Surprise me.|是為木牛來的吧？曹公的人一來，開口便要看圖樣。……說吧，{who}，換個新鮮的。",
    ],
    spyPitch: [
      "This whole place is resting on you, {who}. I know a bearing post when I see one. Nobody ever thinks to paint those, do they?|這地方全靠你撐着，{who}。哪根是承重的柱子，我一看便知。可從來沒人想起給它上漆，對不對？",
      "@unhappy When a wheel cries out, one oils it, {who}, or one changes it. All they've done here is move their chairs further off.|輪子一叫，總得上油，要不就換掉。{who}，這裡的人，不過是把椅子挪遠了些。",
      "@treasure This is {item}. I took it to pieces on the road and put it together again. There's nothing false in it, {who}. Nor in the offer.|這是{item}。路上我拆開看過，又裝了回去，沒有半點假。{who}，這番話也一樣。",
      "@great I've tried a good many workshops, {who}. You can tell in a day where people are allowed to be wrong. We are. It's lovely.|作坊我見得多了。{who}，哪裡許人做錯，待上一天便知道。我們那裡就許。舒心極了。",
    ],
    spyJoin: [
      "All right. Let me finish this one joint. ...There. Nobody can say that I left it half done. Which way?|好吧。容我把這個榫頭做完。……行了。這下誰也不能說我半途而廢。往哪邊走？",
      "@there:zhugeliang,!vs:zhugeliang Is my workbench where I left it? And is he? Then take the other end of this box.|我那張工案還在原處麼？他也還在？那就搭把手，抬箱子那一頭。",
      "@vs:zhugeliang You forgot the coat on purpose, didn't you? So that I should have to bring it. Yes, all right. Yes.|夫君走時忘帶冬衣，是存心的吧？好教我送去。……好，好。我跟你走。",
      "@vslord:liubei They say that he used to weave mats for his living. At last, somebody who'll look at how an edge is finished! Yes.|聽說他從前靠織席過活。總算有個人，會去看東西的邊收得好不好了。……我去。",
    ],
    spyNo: [
      "I can't. Half the town eats from that mill, and I'm the only person who knows why it squeaks.|不行。半城人都靠那座磨坊吃飯，它為什麼吱吱響，只有我知道。",
      "It's a beautifully made offer. I've been turning it over to find the crack, and here it is: I like it where I am.|這番話做工極好。我翻來覆去找裂縫，總算找着了：我喜歡待在這裡。",
      "@with:zhugeliang And who'd tell my husband to go to bed? You've no idea how much of this war depends on that.|我走了，誰叫孔明去睡覺？這場仗，有多少繫在這件事上，你是不知道。",
      "@vslord:caocao,year>=209 He chained a whole fleet together, and never once asked a carpenter. I can't work for somebody who doesn't ask the carpenter.|他把滿江的船鎖在一處，竟沒問過一個木匠。不問木匠的人，我沒法替他做事。",
      "@vslord:dongzhuo,year>=191 He melted down the bronze men of Luoyang for small change. They were beautifully cast. I'll never forgive it. No.|洛陽那幾尊銅人，鑄得多好，他拿去熔了，鑄成小錢。這件事，我一輩子不原諒他。",
    ],
    spyTrap: ["That floorboard is mine, {who}. There's a wire on it, and a bell by my pillow. You're only the third to try it out. Thank you!|{who}，那塊地板是我做的，底下有根線，連着我枕邊的鈴。連你在內，才試過三回。多謝！"],
    spyCaught: ["Careful with that bag! No, it isn't dangerous. It's delicate!|那個袋子輕點拿！不是怕它傷了你，是怕你傷了它！"],
    spyCell: ["I've a spoon, {lord}, and a bucket with two iron hoops, and nothing to do. I thought it polite to tell you before I begin.|我手邊有一把勺，一只木桶，桶上兩道鐵箍，又閒着無事。{lord}，動手之前，理當知會你一聲。"],
    spyLetter: ["{lord}: oil the pump on the first of the month. Never pull the red handle. I've gone, and I'm sorry. The rest is labelled.|{lord}：水車每月初一上油。紅色那根桿，千萬別拉。我走了，對不住。其餘的，都貼了字條。"],
    allyGo: ["I'll take {who} the little wooden ox that walks. It's very hard to be fierce with a thing on such short legs.|我帶那頭會走的小木牛去給{who}看。腿那麼短，誰對着它，都兇不起來。"],
    allyAsk: [
      "This is your land and ours, {who}, in pear wood. Lift your end, please. There. You see how ours comes up with it?|這是你我兩家的地形，{who}，梨木雕的。請抬起你那一邊。……瞧，我們這邊也跟着起來了。",
      "I'm no speaker, {who}. I mend things. This border has been broken for some time, and I've brought my tools.|我不善言辭，{who}，只會修東西。這道邊界壞了許久，工具我帶來了。",
      "@vs:menghuo I bought one of your rattan shields, Great King, to find out why it floats. I had to meet the people who made it.|大王，我買過一面你們的藤牌，想弄明白它為何能浮水。做得真好。能做出它的人，我非來見見不可。",
      "@vs:sunjian/sunquan I looked over your ships on my way in, {who}. The third one leaks at the stern. I thought that you'd like to be told that first.|進來時，我看了看貴處的船。第三艘，船尾滲水。{who}，別的事不急，這個先告訴你。",
    ],
    allyPitch: [
      "One beam by itself must be very thick, {who}. Two that lean on each other can be quite thin, and carry a roof.|獨木要撐住屋頂，非得極粗不可。{who}，兩根斜着互相靠住，細些也撐得起。",
      "@near Twenty li of palisade on your side, {who}, and twenty on ours. I've worked out how many ploughs that is.|{who}那邊二十里木柵，我們這邊也是二十里。拆下來能做多少張犁，我算過了。",
      "@foe {foe} is building something behind that hill, {who}. Long timber goes in, and only chips come out. It isn't a barn.|{foe}在山後頭造東西。{who}，進去的是長木料，出來的只有刨花。那可不是在蓋穀倉。",
    ],
    allyFor: [
      "I looked at {who}'s seal, my lord. It's cut deep, by somebody who took his time. I'd trust a thing made like that.|{who}的印我看過了，主公。刻得深，下刀不急。這樣做出來的東西，我信得過。",
      "@vslord:liubei Look at the cord on this letter, my lord. It's a mat weaver's knot, and he tied it himself. Those don't slip.|主公請看信上這根繩結，是織席人的結法，他親手打的。這種結，不會鬆。",
    ],
    allyAgainst: ["It fits too well, my lord. If a joint slides in without one tap, it will slide out again the same way.|太合適了，主公。榫頭若一下都不用敲就滑進去，日後也會一聲不響滑出來。"],
  },

  // ───────── He uses the door ─────────
  guanyu: {
    spyGo: [
      "I do not climb through windows. Let {who} be told that a guest is coming to the door.|關某不爬窗。煩人知會{who}一聲：有客登門。",
      "@lord:caocao,year>=200 I will speak to {who}. That is one more kindness repaid. The Chancellor keeps no count of them. I do.|{who}那裡，關某去說。又還了一分情。丞相待人從不記數，關某卻一筆一筆記着。",
    ],
    spyAsk: [
      "I came alone, {who}, and the blade is with my horse. I ask you for as long as it takes to drink one cup.|關某獨自前來，刀留在馬旁。{who}，只借一杯酒的工夫。",
      "@lord:caocao,vslord:yuanshao,year>=200 First, {who}: is there a man in your camp with long arms and a gentle voice? ...Let it pass. To business.|{who}，先問一句：貴營之中，可有一位雙手過膝、言語溫和之人？……罷了。談正事。",
      "@vs:zhangliao,year>=200 Wenyuan. On the hill at Xiapi it was you who climbed up to reason with me. Tonight I have done the climbing.|文遠。當年下邳土山之上，是你上來勸我。今夜，換關某上來了。",
      "@vs:xuhuang Gongming. When you and I drank together, we never spoke of whom we served. Tonight I must.|公明，你我從前對飲，但敘平生，不提各為其主。今夜，不得不提了。",
      "@vs:huangzhong,year>=209 You aimed at the tassel once, old general, and not at the man. I never thanked you. I have come to.|老將軍當日那一箭，只射盔纓，不射關某。一直未曾言謝。今夜，特為此來。",
      "@vs:zhangfei Third brother. Put down the jar, and listen. ...Put it down.|三弟。放下酒罈，聽我說。……放下。",
    ],
    spyHear: [
      "You have until I reach the foot of this page, {who}. I read slowly.|{who}，容你說到關某讀完這一頁。某讀書甚慢。",
      "@vslord:caocao,year>=200 The Chancellor never did know how to stop giving. What is it this time, {who}? Not another robe, I hope.|丞相贈人之物，總也贈不完。{who}，這回是什麼？莫又是一領錦袍。",
      "@vslord:liubei You have news of my brother? Speak, {who}. You need not lower your voice.|可是兄長有消息？快說，{who}。不必壓低聲音。",
      "@vs:zhangliao If you come as a friend, Wenyuan, there is wine. If you come as an envoy, there is wine, and afterwards I shall listen.|文遠，你若以故人而來，有酒。若以使者而來，也先飲酒，再聽你說。",
    ],
    spyPitch: [
      "The Spring and Autumn has a line for each man who served badly and knew it, {who}. Every one of them had his reasons.|《春秋》之中，明知其非而事之者，各記一筆。{who}，那些人當年，個個都有苦衷。",
      "@lord:liubei,year>=201 I was offered gold, and a marquis's seal, {who}. I left them in a room, and rode a thousand li to a man who had neither.|有人贈關某黃金，封關某為侯。{who}，某都留在屋裡，千里單騎，去尋一位一無所有的兄長。",
      "@debt You were let go once, {who}, and nobody named a price. I know what that weighs. There is one way to put it down.|當日放你回去，不曾要你一文。{who}，這份情有多重，關某最知道。要放下它，只有一條路。",
      "@gold I was told to set this in front of you, {who}. It is set. I should think the better of you if you did not look at it first.|有人託關某把此物擺在你面前。擺下了。{who}若不先看它，關某便更敬你三分。",
      "@fall Your lord has one town left, {who}. To leave him now is hard. I would not ask it of a man I did not think could bear it.|你家主公只剩一城。此時離去，最是難堪。{who}，換作擔不起的人，關某不會來問。",
    ],
    spyJoin: [
      "I will come. But first the treasury is sealed, the seal is hung from the beam, and a letter is written. I do not leave in debt.|某願往。但先要封了府庫，把印懸在樑上，留書一封。關某不做欠債而去的人。",
      "@vslord:liubei A thousand li, or one. It is all the same road. Saddle the horse.|千里也罷，一里也罷，都是同一條路。備馬。",
    ],
    spyNo: [
      "I gave my word by daylight, in front of witnesses. You have come at night, and there are none. No.|關某許諾，是在白日，當着眾人。足下此來，是在黑夜，四下無人。不必說了。",
      "You took off your shoes, so as not to wake the house. A man who came with a good errand would have let it wake.|足下脫了鞋上樓，是怕驚醒眾人。若來意光明，何懼人醒？請回。",
      "@vslord:caocao,year>=209 I once turned my horse aside for him, and it was the last thing I had to give. Tell the Chancellor so. Tell him kindly.|關某曾為他勒馬讓路。能給的，那一回都給盡了。請轉告丞相。話，說得和緩些。",
      "@vs:zhangliao You knew what I should say before you were up the stairs, Wenyuan. Drink that, my friend, and go safely.|文遠，你還沒上樓，便知關某要說什麼。飲了這杯，故人，路上小心。",
      "@vslord:dongzhuo/lubu That house has no lack of weapons. What it lacks is shame. I cannot lend it mine.|那一家不缺兵刃，缺的是羞恥。這個，關某借不出。",
    ],
    spyTrap: ["Sit still, {who}. I have been standing here since the watch was changed. You had not finished, and I do not interrupt.|{who}，坐着別動。關某自換崗時便站在這裡。你話沒說完，某不便打斷。"],
    spyCaught: ["It does not need twelve of you. I came in by the front door. I shall go out by it.|不必來十二個人。關某從正門進來，也從正門出去。"],
    spyCell: [
      "I spoke plainly to one of your officers, {lord}. If that is spying, write it down. And write the name correctly.|關某與你帳下之人，說了幾句明白話。{lord}若說這是奸細，只管記上。名字，莫寫錯。",
      "@vslord:caocao You are pleased to see me, Lord Cao. I would rather that you were angry. It is easier to bear.|丞相見了關某，竟是歡喜。某寧願你動怒。動怒，倒好受些。",
    ],
    spyLetter: [
      "{lord}: the gold is under seal, and the accounts are true. I was treated well here. That is why I write, and do not merely go.|{lord}鈞鑒：金已封存，帳目無差。在此多蒙厚待，故不敢不辭而別，留書為謝。",
      "@vslord:liubei {lord}: I said on the first day that when I learnt where my brother was, I should go to him. I have learnt it. Guan Yu.|{lord}鈞鑒：某初來便說過，一知兄長去向，便當辭去。今已知之。關羽拜別。",
    ],
    allyGo: ["I do not flatter. If {who} wants flattery, send another. If {who} wants an answer, I shall be home in ten days.|關某不會奉承。{who}若愛聽好話，請另派旁人。若肯說句準話，某旬日便回。"],
    allyAsk: [
      "One servant, {who}, and one blade. The blade was for the road. Now we may talk.|關某此來，一個從人，一口刀。刀，是路上用的。{who}，可以談了。",
      "@vs:caocao,year>=191 You poured my wine before Sishui, Lord Cao, when others were laughing. I remember who poured, and who laughed.|汜水關前，眾人發笑，只有曹公為關某斟酒。誰斟的酒，誰在笑，某都記得。",
      "@vs:yuanshao,year>=191 The last time that I stood in your tent, Lord Yuan, you asked my rank before my name. Ask in what order you like today.|上回在袁公帳前，公先問關某官職，後問姓名。今日，隨你先問哪一樣。",
    ],
    allyPitch: [
      "An oath is not ink, {who}. I know of three men who made theirs with only peach blossom for a witness. It holds.|盟誓不在筆墨。{who}，關某認得三個人，立誓時只有滿園桃花作證。至今未改。",
      "@foe {foe} will come, {who}. I do not say it to frighten you. I shall be there, and I wish to know who stands on my left.|{foe}必來。{who}，關某並非嚇你。到那一日，某必在陣前，只想先知道，左邊站的是誰。",
      "@old You and he were friends, {who}, before there were banners. I have an old friend in another camp myself. One should write while one can.|{who}與他相識，還在各舉旗號之前。關某也有故人在別家營中。能通信時，當通信。",
    ],
    allyFor: [
      "The envoy met my eye, and few do. Give {who} your hand. If it is misused, there is this one.|來使敢與關某對視，這樣的人不多。便與{who}握手。若遭辜負，還有關某這隻手。",
      "@vslord:caocao,year>=201 He could have stopped me at the gate once, and he sent me a robe for the journey. That counts for something. Hear him.|當年他本可攔住關某，卻送來一領錦袍，叫我路上穿。這一節，不能不算。且聽他一言。",
    ],
    allyAgainst: [
      "{who} speaks of friendship, and looks at the towns. I was taught to mistrust a guest who measures the door.|{who}口稱交好，眼睛卻看着城池。客人進門先量門框，關某信不過。",
      "@vslord:lubu No man living handles a halberd better, and he has never yet asked himself what for. I would not stand beside it.|論畫戟，天下無出其右。只是他從未問過自己，為誰而使。與他並肩，關某不願。",
    ],
  },

  // ───────── Everybody expects it of him, so he won't ─────────
  weiyan: {
    spyGo: [
      "One man, no flag, and nobody at my elbow saying 'careful'. At last. {who} will be here by morning.|一個人，不打旗，身邊也沒人念叨「小心」。早該如此了。天亮前，某把{who}帶回來。",
      "@lord:zhugeliang You've three sealed letters ready, in case I make a mess of it. Haven't you, Chancellor? Keep them. I won't.|丞相又備了三個錦囊，怕某把事辦砸了吧？留着吧。用不上。",
      "@with:huangzhong If the old general wants to come too, my lord, hold on to him. He'd only race me to the top of the wall.|老將軍若也要跟來，主公可得攔住他。不然，到了牆根，他準跟某搶着先上。",
    ],
    spyAsk: [
      "There's one sentry on your stretch of wall, {who}, and he's asleep. You deserve a better wall. Come and hold ours.|{who}，你這段牆上只有一個哨兵，還睡着了。你該守一道更像樣的牆。來守我們的。",
      "@year>=209 I once opened a town to the right lord with my own hands, {who}. They've been calling me names ever since. I slept like a child.|為了投對主公，某親手開過一座城門。{who}，人家罵到今日。可那一夜，某睡得極香。",
      "@vs:huangzhong,year>=209 Old Huang! I got you out from under the axe once. Here I am again, and nobody's even sharpened it yet.|老將軍！某曾從刀下救過你一回。今夜又來了，這回連刀都還沒磨呢。",
      "@lord:zhugeliang,vslord:menghuo I hear that we mean to catch your king and let him go, {who}, over and over. Come across now, and save us both the walking.|聽說丞相要把你家大王捉了又放，放了又捉。{who}，你現下就過來，大家少走些冤枉路。",
      "@lord:zhugeliang,vslord:simayi The Chancellor wanted twenty days to arrange this, {who}. I told him, it's one man and one door. Good evening.|丞相說，此事要籌劃二十日。某說，不過一人一門罷了。……{who}，幸會。",
      "@vs:wenpin,year>=208 You and I fought from morning until past noon in that gateway, Wen Pin. I've come to finish it, with my hands empty.|文聘！當年在襄陽城門，你我從巳時殺到未時，也沒分出高下。今夜某空着手來，把話說完。",
    ],
    spyHear: [
      "You were sent to me? By name? Not to 'whoever is free'? ...Go on, {who}.|是指名來找某的？不是「誰閒着便找誰」？……{who}，往下說。",
      "@year>=209 They must have told your lord about the bone at the back of my skull, {who}. And he sent you all the same?|某腦後這塊骨頭，你家主公總聽人說過吧？聽說過，還是派了{who}來？",
      "@vslord:liubei,year>=208 I let down the bridge of Xiangyang for him once, and he turned his horse away. Is it his turn to knock, {who}?|當年襄陽，某砍了門卒，放下吊橋迎他，他卻撥馬走了。{who}，這回輪到他來敲某的門？",
      "@there:madai Is Ma Dai at your place, {who}? ...No reason. The back of my neck itches whenever he's about.|馬岱在你們那邊？……沒什麼，{who}。他一站到某身後，某這後頸便發癢。",
    ],
    spyPitch: [
      "How long do you mean to stand there until they think of you, {who}? I've done that sort of standing. Nobody comes.|{who}，你還要站在那裡，等他們想起你來，等到幾時？這種站法，某站過。沒有人會來的。",
      "@unhappy You brought them a plan, {who}, and they called it bold. I know that word. It means no.|你獻過一計，他們說你「膽大」。{who}，這兩個字某最懂。意思就是不准。",
      "@treasure {item}. I asked for it myself, and got a speech. Then they sent me here to give it to you. I'm keeping my temper, {who}.|{item}。某討過，討來一番教訓。如今卻派某拿來送你。{who}，某正忍着呢。",
      "@fall One town left, and they're still quarrelling over who sits where! Come on, {who}, while there's a wall to climb down.|只剩一座城了，他們還在爭座次！{who}，趁還有牆可翻，走吧。",
    ],
    spyJoin: [
      "The van? For me? Swear it. ...Good. Never mind the ladder, I'll open the gate. I know how that's done.|讓某打先鋒？你起個誓。……好。梯子不必了，城門某來開。這事某熟。",
      "@vslord:liubei,year>=208 Tell the Imperial Uncle to stay on his horse. This time I'm bringing the men out to him.|叫皇叔不必下馬，也不必撥馬。這一回，某自己帶着人馬出來投他。",
      "@vslord:caocao I'm told that he never asks what people say of a man, only what he can do. Then he and I have a great deal to talk about.|聽說他用人，不問名聲，只問本事。那某與他，可有得談了。走。",
    ],
    spyNo: [
      "I know why you picked me. Everybody thinks that I'll be the one to go. That's exactly why I'm not going.|為何挑中某，某心裡明白。人人都以為，要走必是魏延先走。所以，某偏不走。",
      "It's taken me years to get used to being angry with these people. I'm not starting again with new ones.|這幫人成日惹某生氣，某氣了好些年，才氣慣了。不想換一幫新的，從頭氣起。",
      "@lord:liubei,year>=219 He gave me Hanzhong over all their heads, and asked me in front of everybody how I'd hold it. He asked ME. No.|主公越過眾將，把漢中交給了某，還當眾問某如何去守。他問的是某！不去。",
      "@vslord:caocao,year>=219 I shot him in the mouth once. He'd be charming about it at every meal. I couldn't stand it.|某射過他一箭，正中人中。往後頓頓飯，他都要笑着提起。這種日子，某受不了。",
    ],
    spyTrap: [
      "Two people whispering after midnight, and one of them in wet boots. {who}, I've been suspected all my life. I know what it looks like.|三更半夜，兩人低聲說話，一個靴子還是濕的。{who}，某被人疑了一輩子，這種事，一看便知。",
      "@vslord:liubei,year>=208 The Imperial Uncle sent you? I opened a gate for him once, and he wouldn't come in. Tonight I'm the one who shuts it.|皇叔派來的？當年某替他開過城門，他不肯進。今夜這道門，是某來關。",
    ],
    spyCaught: ["Two ways out! I said that there must be two ways out! And who listened?|要留兩條退路！某早說過，要留兩條！可有人聽過？"],
    spyCell: ["Go on, {lord}, say that Wei Yan can't be trusted. This time I was here on my own lord's orders. You didn't expect that.|{lord}只管說：魏延信不得。可這一回，某是奉自家主公之命來的。沒料到吧？"],
    spyLetter: ["{lord}: I asked you for five thousand men. You gave me advice. I have gone where they have men.|{lord}：某要的是五千兵，你給的是一番勸告。某到有兵的地方去了。"],
    allyAsk: [
      "I'm the one who says what he thinks, {who}, and they've sent me to you. That ought to show you how badly they want this.|某說話向來得罪人，{who}，他們竟派了某來。你想想，他們有多想談成。",
      "@vs:liubei,year>=208 I shouted to you from a drawbridge once, Imperial Uncle, and you rode away. You can't today. I'm standing in the door.|當年某在吊橋邊喊你，皇叔撥馬走了。今日可走不成，某就站在門口。",
      "@vs:caocao,year>=219 I believe that I owe you two front teeth, Lord Cao. I've brought a letter instead.|某還欠着曹公兩顆門牙。牙是還不了了，帶來一封信。",
    ],
    allyPitch: [
      "You've somebody on your staff whom nobody listens to, {who}. Ask him tonight about this alliance. I'll wager he's been saying it for a year.|{who}帳下，必有一個說話沒人聽的。今夜去問問他。某敢打賭，這盟約他勸了你一年了。",
      "@strong There's a path round the back of your town, {who}. I've walked it. I'd sooner use it to bring you grain.|貴城後山有條小路，{who}，某親自走過。那條路，某寧願用來給你送糧。",
    ],
  },

  // ───────── He practised it all the way here ─────────
  guanping: {
    spyGo: [
      "If {who} asks me something that I can't answer, I'll say that I can't. Is that all right? I think that it's better than guessing.|{who}若問起我答不上來的事，我便說答不上來。這樣可好？總比亂說強。",
      "@with:guanyu Father told me two things. Knock first. And don't touch the sword while I'm talking.|父親囑咐了兩件事：先敲門。說話時，手別碰劍。",
    ],
    spyAsk: [
      "I'm Guan Ping, {who}. I haven't come to fight. I practised this the whole way here, and now I've lost the beginning.|在下關平，{who}。我不是來動手的。這番話我練了一路，如今偏把開頭忘了。",
      "@vs:guanyu Father, it's only me. They've sent me to persuade you. I haven't the least idea how that's done.|父親，是孩兒。他們叫我來勸您。可您該怎麼勸，孩兒真的不知道。",
      "@vs:xingcai Xingcai. I saw your light, and I thought, she'll be counting something. May I come in? It matters.|星彩。我見你窗裡有燈，想你必是又在數什麼。可以進來麼？有要緊事。",
      "@vslord:hanxuan,with:guanyu My father says that the men south of the river are better than the one who leads them, {who}. I rode all night to meet one.|家父常說，荊南的人不差，差的是領頭那一位。{who}，我連夜趕來，就是想見一見你。",
      "@vs:zhangfei Third Uncle, it's Ping. I've come to... no, no wine, please. If I drink with you, I'll never remember what I came to say.|三叔，是平兒。我是來……不，酒先別倒。跟您一喝，我準忘了來做什麼。",
      "@vs:pangde,year>=219 We fought thirty bouts, General Pang, and you never once called me a boy. I've wanted to thank you for that.|龐將軍，你我戰過三十合，你一次也沒喚我作「小兒」。這件事，我一直想道謝。",
    ],
    spyHear: [
      "I'm on watch, {who}. I ought to shout. Talk quickly, please, while I'm still deciding.|今夜是我當值，{who}。照理，我該喊人的。……請快些說，我還沒想好喊不喊。",
      "@there:guanyu Did my father send you? Did he say anything about me, {who}? Anything at all?|是家父叫你來的？他可說起過我，{who}？隨便什麼話都行。",
      "@vslord:liubei My uncle Liu sent you? Then I ought to be on my feet, {who}. Wait. Let me find my belt.|是伯父派你來的？那我該站着聽，{who}。稍等，容我把腰帶繫好。",
    ],
    spyPitch: [
      "My father says, see whom the soldiers run to when there's trouble. I watched yours at the gate, {who}. They ran to you, not to him.|家父說，遇事時看士卒往誰身邊跑。{who}，我在城門口看過，他們跑向你，不是跑向他。",
      "@virtue I was a farmer's boy, {who}, and somebody stopped at our gate and asked whether I'd like to come. He asked. It's still like that with us.|我本是莊戶子弟。{who}，那日有人停在我家門口，問我願不願同行。他是問的。我們那邊，至今如此。",
      "@friend I haven't any grand reasons, {who}. It's just that when something good happens over there, I turn round to tell you.|我沒有什麼大道理，{who}。只是那邊每逢有好事，我總回過頭想告訴你，你卻不在。",
    ],
    spyJoin: [
      "Yes. I'll come. Only let me hand over the watch properly. The man after me is new to it.|好，我走。只容我把崗哨交代清楚。接班的那個，是頭一回當值。",
      "@there:guanyu Does he still read until the oil runs out? Then somebody ought to be there to fill the lamp. I'll get my horse.|家父夜裡還是讀書讀到油盡麼？那總得有人替他添燈油。……我去牽馬。",
    ],
    spyNo: [
      "I can't. And please go now, because I'm no good at pretending. They'll only have to look at me in the morning.|我不能去。請你快些走吧。我不會裝樣子，明早他們看我一眼，便都明白了。",
      "@with:guanyu My father's asleep two doors along. If I so much as thought about it, he'd wake up.|家父就睡在隔壁第二間。這念頭我只要動一動，他便會醒。",
      "@with:guanyu,vslord:caocao,year>=201 You offered my father more than this once, in Xuchang. He left it all in a room, with a seal on the door. I'm his son.|當年在許都，你們給家父的，比這多得多。他封存在屋裡，分文未動。我是他兒子。",
      "I'd be somebody who had done it, then. Every day, afterwards. I don't think that I could carry that and a sword as well.|從此往後，日日都得記着：這事我做過。又要背着它，又要提刀，我背不動。",
      "@vslord:sunjian/sunquan,with:guanyu,year>=219 Your lord once sent to ask for my sister's hand. Were you there when Father answered? Then you know my answer too.|貴主曾遣人來，為世子求娶舍妹。家父當時怎麼答的，你可聽說過？……那我怎麼答，你也該知道了。",
    ],
    spyTrap: ["Please don't run, {who}. I should have to chase you, and I'm rather fast, and it would be embarrassing for both of us.|請別跑，{who}。你一跑，我就得追。我跑得又不慢，到頭來，彼此都難為情。"],
    spyCaught: ["It's my own fault. The talking was all done, and I stayed behind to say thank you.|怪我自己。話早就說完了，我還留下來道謝。"],
    spyCell: [
      "Must you write to my father, {lord}? ...No, do. He would sooner know than wonder.|{lord}，非得寫信告訴家父麼？……不，還是寫吧。與其教他惦記，不如讓他知道。",
      "@vslord:caocao,year>=201 You gave my father a new robe, Lord Cao, and he wore the old one over it. I only thought of it because it's cold in here.|曹公送過家父一領新袍，家父把舊袍罩在外頭。……沒什麼，只是此處有些冷，我便想起來了。",
    ],
    spyLetter: ["{lord}: the horses are fed, and the east gate has a new hinge. I tried to say this to your face, and my nerve failed me. Guan Ping.|{lord}：馬都餵過了，東門換了新門樞。本想當面說的，走到門前，又不敢進去。關平頓首。"],
  },

  // ───────── He leaves the postern on the latch ─────────
  zhaoyun: {
    spyGo: [
      "Leave the postern on the latch until dawn, my lord. I've brought people home by worse roads than that one.|主公，請把便門留到天亮。比這更難走的路，末將也帶人回來過。",
      "@lord:zhugeliang,year>=225 Let the old man go, Chancellor. My horse knows the way home from most places by now.|丞相，讓老夫去吧。如今無論從哪裡，這匹馬都認得回家的路。",
    ],
    spyAsk: [
      "Zhao Zilong, {who}. I rode past your pickets four times tonight, to see if anyone would stop me. I wish that they had, for your sake.|{who}，我是趙子龍。今夜我從貴軍哨前過了四趟，看有沒有人攔。竟沒有。我真替你不平。",
      "@vslord:yuanshao I served in this house myself, {who}, when I was young. I left it one morning. Let me tell you why.|這一家，我年少時也投過。{who}，後來有一日清早，我走了。容我說說緣故。",
      "@vslord:gongsunzan I've ridden in this stable too, {who}. White horses, all of them. It was never the horses that were wrong.|{who}，白馬義從，我也曾在列。馬，匹匹都是好馬。當年要走，原不是因為馬。",
      "@vs:jiangwei,year>=228 I'm past seventy, Boyue, and you drove me back. I asked your name that night. I've come to say it to your face.|伯約，老夫年過七十，竟被你殺退。那一夜，我四處打聽你的姓名。今夜，當面來叫一聲。",
      "@lord:liubei,vslord:hanxuan We came into your commandery by the main road, {who}, and paid for the rice. The farmers noticed. I hoped that you had.|我軍走大路入境，吃的米都付了錢。{who}，百姓都看見了。但盼你也看見了。",
      "@vs:zhangfei,year>=208 Yide. You told the whole army once that I'd gone over. I hadn't. Tonight I'm asking you to. I know how it sounds.|翼德。當年你逢人便說，趙雲投了別家。那回並沒有。今夜倒是我來勸你。我知道，這話聽着古怪。",
    ],
    spyHear: [
      "You're out of breath, {who}. Sit down. Nobody will come up while I'm here. How I shall answer is another matter.|{who}喘成這樣，先坐。有我在，沒人上得來。至於我怎麼答，另當別論。",
      "@vslord:liubei,year>=192 When he and I last parted, neither would let go of the other's sleeve. I think that I've been expecting you, {who}.|當年與玄德公分別，執手垂淚，誰也不肯先放手。{who}，我心裡總覺得，會有這一夜。",
      "@vslord:caocao,year>=209 He gave an order at Changban, I'm told, that I was to be taken alive. Is this still the same order, {who}?|聽說長坂坡上，曹公有令，要活捉趙雲。{who}，今夜這一趟，可還是那道軍令？",
    ],
    spyPitch: [
      "Don't answer me as a general, {who}. Think of the first day that you ever picked up a weapon. What did you want it for?|{who}，別拿將軍的身分答我。想想你頭一回拿起兵器的那日。那時候，你是為了什麼？",
      "@lord:liubei I left two lords before I found the right one, {who}. It isn't treason to go on looking. It's only tiring.|我離開過兩位主公，才尋着對的那一位。{who}，接着尋，算不得背叛。只是累人。",
      "@virtue The first thing my lord will ask is how many you've brought, {who}. He won't mean soldiers. He'll mean the families.|我家主公見了你，頭一句必問：帶了多少人來？{who}，他問的不是兵，是家小。",
      "@fall You have four hundred who would follow you into the river, {who}. With one town left, that's where the road goes. Turn them round.|{who}，肯隨你跳江的弟兄，總有四百。只剩一座城了，再走，前頭便是江。帶他們掉頭吧。",
    ],
    spyJoin: [
      "I don't turn my horse without a reason. I've had this one for a long time. After you.|趙雲從不無故撥轉馬頭。這個緣故，存在心裡很久了。請。",
      "@vslord:liubei,year>=192 He wept, and I told him that we should meet again. I've been longer about it than I meant to be. Let's not lose the dark.|當年他落了淚，我說後會有期。這一拖，拖了太久。趁天還沒亮，走吧。",
      "@lord:dongzhuo/lubu I told myself that I was guarding the gate, and not the man behind it. One can't guard them apart. I'll come.|我總對自己說，守的是這道門，不是門裡的人。可這兩樣，原是分不開的。我跟你走。",
    ],
    spyNo: [
      "No. I'll walk you past the outer pickets, so that nobody shoots. After that we haven't met.|不去。我送你出外哨，免得有人放箭。過了那裡，你我便不曾見過。",
      "If it were only for myself, I might. But some of them left their fields to follow me, and I'd told them where we were going.|若只為我自己，或許肯。可有些弟兄丟下田地跟我來，去哪裡，我早對他們說定了。",
      "@lord:liubei,year>=208 I carried his son through an army, inside my coat. One doesn't go back to being a hired sword after that.|我曾懷抱幼主，殺透重圍。走過那一趟，便再也做不回一個只圖俸祿的人了。",
      "@vslord:caocao Lord Cao is very good to those whom he hasn't got yet. I've seen that he forgets, afterwards. Thank him for me.|曹公待他得不到的人，極好。得到之後，便漸漸忘了。這樣的事，我見過。替我謝過他。",
    ],
    spyTrap: [
      "Stay there, {who}. You can't leave. You've nothing else to fear. Is somebody out there with your horse? Let him come in and eat.|{who}請留步。你走不了，旁的不必怕。外頭可有人替你牽馬？叫他也進來吃口熱的。",
      "@vslord:yuanshao I know that house, {who}. Eight advisers will have given you eight sets of orders. Sit down, and we'll see which one you're on.|袁家的規矩，我知道。{who}臨行時，八位謀士必有八樣吩咐。坐，看看你辦的是哪一樣。",
    ],
    spyCaught: ["Nine of you, and I can see a way through. No. Somebody would be hurt who is only on duty. Here is my sword.|九個人，有一處空隙，衝得過去。……罷了。傷着當差的弟兄，不值。劍給你們。"],
    spyCell: [
      "I went alone, {lord}, and what I said was my own. The officer I went to said not one word that you couldn't have stood and heard.|趙雲獨自前往，話也是我自己要說的。{lord}，我去見的那一位，沒說過半句不能讓你聽的話。",
      "@vslord:caocao,year>=209 You gave an order at Changban that I was to be taken alive, Lord Cao. It's been carried out. It only took a little time.|長坂坡上，曹公下令要活捉趙雲。這道令，如今辦到了。只是遲了些。",
    ],
    spyLetter: ["{lord}: I came with one horse, and I've taken one horse. My pay is with the quartermaster. Please give it to the widows. Zhao Yun.|{lord}：趙雲來時一匹馬，去時一匹馬。餉銀存在軍需處，請分給陣亡弟兄的家小。"],
    allyGo: ["I'm no speaker, my lord. I'll tell {who} what we are going to do, and after that we shall have to do it.|末將不善言辭。我只把我們要做的事告訴{who}。主公，說了，往後就得做到。"],
    allyAsk: [
      "My lord has sent you a soldier, {who}, so that it might be plain. Our men are tired of being killed over that border. So are yours.|我家主公特遣一個當兵的來，{who}，為的是把話說明白：為了那道邊界，我們的人死夠了，你們的也是。",
      "@vs:yuanshao I once served a season in your camp, Lord Yuan. You won't remember it. I had one order in all that time. It was to wait.|袁公，當年趙雲曾在貴營效力數月。公想必不記得了。那數月之間，我只得過一道令：「候命」。",
      "@vs:caocao,year>=209 You sent to ask my name once, Lord Cao, from the top of a hill. I was busy, and gave it in haste. I've come to give it properly.|曹公當年在山上遣人問我姓名。那日陣上匆忙，答得草率。今日特來，好好報一回。",
      "@vs:liubei,year>=192 We parted once on a road, Lord Xuande, and you held my sleeve. Look at my face first, if you will, and at the seal after.|當年路口一別，玄德公拉着我的衣袖。今日我是替別家來的。請先看我這張臉，再看那方印。",
    ],
    allyPitch: [
      "I won't praise my lord to you, {who}. I'll only say that I've never yet had to explain an order of his to my own men.|我不在{who}面前誇耀主公。只說一句：他下的令，我從來不必替他向弟兄們解釋。",
      "@near Your sentries know ours by name, {who}. When they're told to shoot, both sides aim high. The men have made peace already.|{who}的哨兵，叫得出我軍哨兵的名字。奉令放箭時，兩邊都往高處射。下頭的人，早就講和了。",
      "@foe {foe} will come by night, {who}, and to whichever of us stands alone. I've done the same to others. That's how I know.|{foe}若來，必在夜裡，必先打落單的那一家。{who}，我也這樣打過別人，所以知道。",
    ],
    allyFor: [
      "I've camped across from {who}'s men, my lord. After the fight they buried ours beside their own. I'd trust that.|末將曾與{who}的兵對過營。主公，打完那一仗，他們把我軍亡者與自家的葬在一處。這樣的人，信得過。",
      "@vslord:liubei,year>=192 I rode with him for a season, my lord. When the wells were low, he drank after the horses. Sign.|末將與他同行過一季。主公，井水不夠時，他讓馬先喝，自己最後。可以簽。",
    ],
    allyAgainst: [
      "If we mean to keep it, sign it, my lord. If we only want to get our breath back, don't. By spring the men will have made friends.|若真要守約，便簽。若只想歇口氣，主公，不如不簽。到了開春，兩邊弟兄都交上朋友了。",
      "@vslord:dongzhuo I once rode through a village after his men had been there, my lord. Give me that border. I'll hold it by myself.|末將曾路過一處村子，他的兵剛走。主公，那道邊界交給末將，一人去守也罷。",
    ],
  },

  // ───────── They gave him a cushion ─────────
  huangzhong: {
    spyGo: [
      "Night work, my lord? At my age I'm up four times before dawn as it is. I may as well look in on {who}.|夜裡辦差？主公，老夫這年紀，一夜本就要起來四回。順道去會會{who}便是。",
      "@with:zhugeliang Kongming says that I'm too old for it. He always says so when he wants a thing done by morning. Where's my bow?|孔明說老夫太老，去不得。他每回這麼說，都是要老夫天亮前辦妥。弓呢？",
    ],
    spyAsk: [
      "Don't get up for an old man, {who}. ...No, do get up. You have your chair on my foot.|見了老人家，不必起身，{who}。……不，還是起來吧。你的椅子壓着老夫的腳了。",
      "@vs:weiyan,year>=209 Wenchang! You cut my ropes once, when I'd finished saying my goodbyes. I've been wanting to do something for you ever since.|文長！當年老夫遺言都說完了，是你衝上來砍斷繩索。這份情，今夜來還。",
      "@vs:guanyu,year>=209 We each let the other go once, General Guan. Nobody's counting. But it does make it easier to knock.|關將軍，你我各饒過對方一回。帳是不必算的，只是來敲這扇門，便好意思些。",
      "@vs:zhaoyun,year>=219 You cut your way through a whole army at the Han River to fetch me out, Zilong. Tonight I'm fetching you. I used the stairs.|子龍，漢水邊上，你殺透重圍把老夫接出來。今夜換老夫來接你。老夫走的是樓梯。",
      "@vs:zhanghe,year>=218 You asked me before two armies whether I wasn't ashamed, at my age. I've thought it over, Zhang Junyi. No. Now, to business.|張儁乂，當日陣前，你問老夫這把年紀羞不羞。老夫回去想過了，不羞。好，說正事。",
    ],
    spyHear: [
      "Speak up, {who}! ...No, don't, they'll hear you. Come round to this side. That's the good ear.|大聲些，{who}！……不，別大聲，有人聽見。坐到這邊來，這隻耳朵還好使。",
      "@vslord:liubei The one who weeps? A man who weeps as easily as that is either very false or very tired. Which is it, {who}?|是那位愛落淚的玄德公？動不動便落淚的人，不是極假，便是極累。{who}，他是哪一種？",
      "@there:guanyu,year>=209 There's a man at your camp who let me get up, once, when my horse had fallen. Is he well, {who}? I like to ask.|當年老夫馬失前蹄，有個人不肯趁勢下手，叫老夫換馬再戰。他在你們營中。{who}，他可好？",
    ],
    spyPitch: [
      "I was past sixty before anybody asked me what I could do, {who}. Don't wait for it as I did. It's very bad for the knees.|老夫等到六十開外，才有人來問老夫能做什麼。{who}，你可別學老夫這樣等。傷膝蓋。",
      "@unhappy First they don't call you for the hunt, {who}. Then they don't call you for the council. I know every step of that staircase.|先是打獵不叫你，再是議事不叫你。{who}，這道梯子一級一級往下走，老夫每一級都熟。",
      "@gold That would buy a hill with a view, {who}. I tried sitting on one once. I was bored by noon. Come for the work, and bring the gold.|這些金子，夠買一座好山頭。{who}，老夫試過，坐到晌午就悶了。人為正事來，金子順手帶上。",
      "@great Our lord was told I was too old, {who}. He said, too old for what? Nobody could answer. I'd follow that question a long way.|旁人對我家主公說，老夫太老了。他問：老到不能做什麼？沒人答得上。{who}，為這一問，老夫跟定他了。",
    ],
    spyJoin: [
      "They gave me a cushion last week. For my back. ...Fetch my bow. I'm coming.|前幾日，他們送了老夫一個靠墊，說是養腰。……取弓來。老夫跟你走。",
      "@vslord:liubei,year>=209 I once shut my door and said I was ill, and he came himself, and never asked what of. Yes. Give me your arm down these steps.|當年老夫稱病閉門，是他親自登門來請，也不問是什麼病。……好。扶老夫下樓。",
      "@vslord:caocao,year>=207 He wrote a line about an old horse in the stable, who still dreams of a thousand li. I thought, why, he's met me. Yes.|「老驥伏櫪，志在千里」，是他寫的吧？有人唸給老夫聽，老夫心想：這人認得我。……去！",
    ],
    spyNo: [
      "No. I've shot at people from this wall, and been shot at. One grows fond of a wall.|不去。老夫在這牆上射過人，也挨過箭。日子久了，牆也處出交情來。",
      "They say that an old horse knows the road. So he does. He knows which end of it his stable is, too. Good night.|都說老馬識途。不錯。哪一頭是自家馬廄，老馬也識得。請回吧。",
      "@lord:liubei,year>=219 He put me among his five Tigers, beside Guan Yunchang, and never asked if I'd live long enough to enjoy it. No.|主公封老夫為五虎大將，與關雲長同列，也不問老夫享不享得到。不去。",
    ],
    spyTrap: [
      "Old men don't sleep, {who}. You might have asked somebody. Don't move, now: I've an arrow on that lantern of yours.|上了年紀的人睡不着，{who}。來之前，也不打聽打聽。別動，老夫的箭正對着你那盞燈籠。",
      "@vslord:liubei I was told that Liu Xuande's people won't steal so much as a chicken. Nobody mentioned officers. Sit down, {who}.|聽說劉玄德的人，連隻雞都不偷。可沒人告訴老夫，他們偷將領。坐下，{who}。",
    ],
    spyCaught: ["Don't hold me up! I can stand! I only sat down because your ladder was badly made!|不必攙！老夫站得住！方才坐在地上，是你們那梯子做得不牢！"],
    spyCell: [
      "You'd put ropes on a man of my years, {lord}? Good! They usually ask me to promise not to run. It's an insult.|這把年紀，{lord}還肯綁老夫？好！旁人多半只叫老夫答應不跑。那才是瞧不起人。",
      "@vslord:caocao,year>=219 You'll want to hear about Mount Dingjun, Lord Cao. Good! My own side won't let me tell it any more.|曹公必要問定軍山的事。好！老夫自家營中，已沒人肯再聽老夫講了。",
    ],
    spyLetter: ["{lord}: I've gone for a walk. It may be a long one. Kindly give the cushion to somebody who needs it. Huang Zhong.|{lord}：老夫出門走走，或許走得遠些。那個靠墊，留給用得着的人吧。黃忠。"],
    allyAsk: [
      "I've fought beside men whom I had just been shooting at, {who}, more times than you've had birthdays. It can be done.|昨日還在對射，今日便並肩，這種事老夫經過的，比{who}過的生辰還多。做得到的。",
      "@vs:liubei,year>=209 You came and stood at my door once, Lord Liu, until I opened it. Now I'm standing at yours. It's harder than it looks.|當年玄德公站在老夫門外，站到老夫開門。今日換老夫站在這裡。原來，腿真會酸。",
    ],
    allyPitch: ["Look at me, {who}. I've time for one more war, perhaps, and I'd like it not to be with you. You keep such a good table.|看看老夫，{who}。剩下的日子，怕只夠再打一場大仗。但願不是同你打。你家飯菜，實在不錯。"],
  },

  // ───────── Give her the heavier bag ─────────
  xingcai: {
    spyGo: [
      "I'll leave the shield here, my lord. I've never left it anywhere before. Would you keep it somewhere dry?|盾就留在這裡，主公。我從沒把它留在哪裡過。請放在乾爽的地方。",
      "@with:zhangfei If I'm not back in three days, somebody should sit with my father. He won't say that he's worried. He'll break things.|三日未歸，請找個人陪着家父。他不會說擔心。他只會摔東西。",
    ],
    spyAsk: [
      "There's nobody behind me, {who}. I looked twice. I'd like to say something, and then I'd like you to think. That's all.|{who}，後頭沒有人，我看過兩回。我想說幾句話，說完，請你想一想。就這樣。",
      "@vs:zhangfei Father. ...Sit down. No, you sit. How many jars is that tonight?|父親。……坐下。不，您坐着。今夜，這是第幾罈了？",
      "@vs:guanping You've left your window open again, Guan Ping. Anybody could climb in. I've just done it.|關平，你窗子又沒關。誰都爬得進來。我剛剛就爬進來了。",
      "@vs:zhaoyun You let me hold your spear when I was small, General Zhao, and stood behind me so that I shouldn't fall. I've come to do the same.|小時候，趙將軍讓我握您的槍，自己站在後頭，怕我跌倒。今夜，換我站在您後頭。",
    ],
    spyHear: [
      "Keep your hands on the table, {who}. Thank you. You may have the chair. I'd rather stand by the door.|手放在桌上，{who}。多謝。椅子你坐。我站門邊。",
      "@there:zhangfei Is my father at your camp, {who}? Is anybody counting for him? ...The jars, I mean. Tell me that first.|家父在你們營中，{who}？可有人替他數着？……我是說酒罈子。先告訴我這個。",
    ],
    spyPitch: [
      "Whom do you stand in front of, {who}? I ask everybody. The ones who have to think about it generally come with me.|你平日擋在誰身前，{who}？這話我逢人便問。要想一想才答的，多半都跟我走了。",
      "@unhappy This is your own hall, {who}, and you've sat down with your back to the wall. Nobody should have to do that at home.|這是你自己的廳堂，{who}，你卻背靠着牆坐。在家裡，人不該這麼坐。",
      "@mate {friend} can't cover both sides alone, {who}. I've watched. There's a gap on the left. It's just your size.|{friend}一個人護不住兩邊，{who}。我看過了。左邊空着一塊，正是你的位置。",
      "@with:zhangfei My father will hit you on the back to say welcome, {who}. It hurts. I'll stand in between, for the first few days.|家父見了你，必在你背上拍一掌，算是歡迎。{who}，挺疼的。頭幾日，我替你擋着。",
    ],
    spyJoin: [
      "Yes. Give me the heavier bag.|好。重的那個袋子給我。",
      "@there:zhangfei Then he's been left without anyone to walk him home. ...Yes. I'll come.|那就是說，喝醉了也沒人扶他回去。……好，我去。",
    ],
    spyNo: [
      "No. When I put a shield down, somebody gets hit. That's how I decide most things.|不去。我的盾一放下，總有人挨打。凡事，我都照這個想。",
      "There are fourteen people asleep along this passage. I know all their names. You're standing closer to them than I like.|這條廊上睡着十四個人，我都叫得出名字。你站得離他們太近了。",
      "@with:zhangfei Then I'd have to tell my father, and I'd want you in the room. ...I thought not. Good night.|那我得去告訴家父，還得請你一同在場。……我想也是。請回吧。",
      "@vslord:lubu My father shouts that man's name in his sleep. It isn't friendly. No.|家父夢裡都喊着你家主公的名字。不是什麼好話。不去。",
    ],
    spyTrap: ["That's far enough, {who}. The way out is behind me, and I don't move. People find that out sooner or later.|到此為止，{who}。出路在我身後，我不會讓開。這一點，人人遲早都會明白。"],
    spyCaught: ["All right. I'll walk. You needn't push. It doesn't do anything.|好，我自己走。不必推。推了也沒用。"],
    spyCell: [
      "Nobody let me in, {lord}, so don't question the servants. I broke the latch on the garden door. I'll pay for it.|沒有人替我開門，{lord}不必盤問下人。園門的門閂是我弄斷的。我賠。",
      "@vslord:caocao,year>=209 Yes, I'm Zhang Fei's daughter. No, I'm not going to shout. You can all sit down again, {lord}.|不錯，張飛是我父親。放心，我不喊。{lord}，叫大家都坐下吧。",
    ],
    spyLetter: ["{lord}: the night watch is short of two cloaks. I kept meaning to say. I'm sorry that it's in this letter.|{lord}：守夜的弟兄還缺兩件斗篷。一直想說，卻寫在了這封信裡。對不住。"],
  },

  // ───────── He has a page on everyone ─────────
  fazheng: {
    spyGo: ["I have a page on {who}, my lord. A full one. I've turned down the corner at the line that we shall need.|{who}那一頁，我記得甚滿，主公。用得着的那一行，已折了角。"],
    spyAsk: [
      "Years ago you held a door for a man whom nobody would greet, {who}. You've forgotten it. I wrote it down.|多年前，有個無人理睬的人，{who}替他扶過一扇門。你忘了。我記下了。",
      "@vs:zhugeliang,year>=215 They came to you once with a list of the people I had paid back, Kongming, and you spoke up for me. That's on the good page.|孔明，當年有人告我睚眥必報，是你替我說了話。這一筆，我記在恩那一頁。",
      "@vs:machao,year>=214 You have changed lords by night before now, General Ma. I don't say that it's a debt. I only say that I have the date.|馬將軍，你自己也曾連夜另投明主。我不說這是欠帳。只說日子我這裡記着。",
      "@vs:huangzhong,year>=219 I held up a red flag on the next hill once, General Huang, and you came down like a landslide. I've no flag tonight. Come anyway.|老將軍，定軍山上，我在對山舉起紅旗，你便如山崩一般殺下去。今夜我沒帶旗。你也下來吧。",
      "@vs:jiaxu I have a page on you, Master Jia, and there's nothing on it. That has never happened to me before. I came to ask how it's done.|賈先生那一頁，我這裡是空白的。這種事從沒有過。我特來請教，是怎麼做到的。",
      "@vslord:lubu/dongzhuo I've been reading up your lord, {who}. A thick volume, and not one good entry. I looked for your name. It isn't in there yet.|{who}，你家主公那一冊，我翻完了。厚厚一本，沒有一筆是好的。我找過你的名字。眼下還沒有。",
    ],
    spyHear: [
      "Who else knows that you're here, {who}? Good. Sit. And whom did your lord think of before he thought of me?|還有誰知道你來，{who}？……好，坐。你家主公想到我之前，先想到的是哪一位？",
      "@vslord:liubei,year>=211 I first went to him as somebody's errand boy, {who}, and he got up to meet me. Nobody gets up for me. What does he want?|頭一回去見他，我不過是替人跑腿，他竟起身相迎。從沒人為我起身。{who}，他要什麼？",
      "@vslord:caocao,year>=219 He said that Liu Bei could never have thought of it alone, didn't he, and asked who had taught him? I've waited for this visit, {who}.|他說過，劉備想不出那條計，必有人教他，是不是？……{who}，我等你來，等了許久。",
      "@vs:zhugeliang You, Kongming? You have never cared for my methods. You must need them very badly.|孔明？你向來看不慣我的手段。今夜親自來，想必是非用不可了。",
    ],
    spyPitch: [
      "I keep two books, {who}. In one are the people who helped my lord when he was small. The other is thicker. You may choose.|我有兩本帳，{who}。一本記的，是主公勢微時幫過他的人。另一本，厚得多。記在哪一本，由你挑。",
      "@grudge What {their} did to you in front of them all, {who}: I have the day, the place, and who laughed. Shall we collect?|{their}當眾待你如何，{who}，哪一日，在何處，誰在旁邊笑，我這裡都有。這筆帳，收不收？",
      "@debt You owe my lord your life, {who}. He'd never mention it. That's why he keeps me.|你欠我家主公一條命，{who}。他是決不會提的。所以，他身邊才要有個我。",
      "@unhappy They ask what you think last of all, {who}, when everybody's looking for his shoes. I had that seat for years. Come and speak first.|議事總是末了才問你，{who}，那時人人都在找鞋了。那個座位我坐過多年。到我們那邊，頭一個開口。",
      "@lord:liubei My lord can't refuse a friend, {who}, and he can't do a hard thing before breakfast. He keeps me for both. I could use some help.|我家主公，朋友開口他推不掉，狠事他下不了手。兩樣都歸我辦。{who}，我一個人忙不過來。",
    ],
    spyJoin: [
      "Yes. Let me make one call on the way out. Nothing violent. I owe a washerwoman four coppers.|好。臨走容我去一個地方。放心，不動刀。我還欠一位洗衣婦四文錢。",
      "@year>=211 I sold a poor lord to a good one once before. The hard part is the first letter. After that it's only packing.|替庸主另尋明主，這事我做過一回。難的是頭一封信。往後，不過收拾行李。",
      "@vslord:liubei,year>=211 He asked me the way into Shu, and listened to the whole of the answer. You don't know how rare that is. I'll come.|他向我問過入蜀的路，還把答話從頭聽到尾。你不知道，這有多難得。……我去。",
      "@vslord:caocao,year>=219 He complained that he had collected every clever man in the realm but one. I have looked into it. The one was me. Very well.|他曾抱怨，天下的能人都收盡了，獨缺一位。我查過，缺的就是我。……好吧，替他湊齊。",
    ],
    spyNo: [
      "I'm tempted. But I'm owed for a dozen separate things in this town, and one can't collect from outside the wall.|動心是動心。可這城裡還有十幾筆帳沒收。出了城，便收不着了。",
      "No. Somebody here was decent to me when it wasn't convenient. I've only paid back half.|不行。這裡有個人，在不便的時候仍待我不錯。我才還了一半。",
      "@lord:liubei,year>=219 He wouldn't leave the field, so I stood in front of him, in the arrows. Then he left. One isn't given two lords like that.|當日箭如雨下，他死不肯退，我便站到他身前去。他見是我，才退了。這樣的主公，遇不上第二位。",
      "@with:zhugeliang When I go too far, Kongming says nothing. He only looks at me. I find that I've grown used to being looked at. No.|我做得過了頭，孔明從不說什麼，只是看着我。日子久了，沒人那樣看着我，反倒不自在。不去。",
    ],
    spyTrap: [
      "Do go on, {who}. You had just got to the price. I should like to write it down correctly.|{who}請接着說。方才正說到價錢，我得記準了。",
      "@vslord:caocao Lord Cao's people always begin with gold, {who}, and you haven't said a word about it. Is he so short? That's worth knowing. Guards.|曹公的人，向來先說金子。{who}說了半日，一字未提。他手頭已緊到這般了？倒要記下。來人。",
    ],
    spyCaught: ["I have made eight mistakes this year, and written down every one. This is the ninth. Has anybody a brush?|今年我錯了八回，回回都記下了。這是第九回。哪位有筆？"],
    spyCell: [
      "Two meals a day, {lord}, and a roof that keeps the rain off. I make a note of such things. I have also made a note of the rat.|一日兩餐，屋頂不漏。{lord}，這些我都記着。那隻老鼠，我也記着。",
      "@vslord:liubei,year>=211 You stood up for me once, Lord Liu, when I was nobody. Don't get up today. I'm the one who came in by the window.|當年我不過是個跑腿的，玄德公起身相迎。今日不必起身了。我是爬窗進來的。",
    ],
    spyLetter: ["{lord}: what I owed you is in the box, in full. What you owed me is listed below. I have let it go. It is a curious feeling.|{lord}：所欠於君，都在匣中，一文不少。君欠我的，開列於後，我不收了。這滋味，倒也新鮮。"],
    allyGo: ["I'll find out to whom {who} owes money, my lord, before I say whom we're afraid of. Nobody signs so fast as a man in debt.|開口之前，我先去打聽{who}欠着誰的。主公，欠着債的人，落筆最快。"],
    allyAsk: [
      "I've been through every letter that ever passed between our houses, {who}. We come out about even. It's rarer than you'd think.|兩家歷來的書信，我全翻過了，{who}。恩怨相抵，幾乎不差。這可比你想的難得。",
      "You kept me in the outer hall for two hours, {who}. I didn't mind at all. One learns a house by its draughts.|{who}讓我在外廳等了兩個時辰。無妨。一家人哪裡漏風，坐久了便知道。",
      "@vs:liubei,year>=211 The last time I brought you a letter, Lord Liu, it was from a man I despised. This one is from a man I respect. It's a pity.|上回替人送信給玄德公，寫信的人，我瞧不上。這回寫信的人，我倒敬重。說來可惜。",
      "@vs:yuanshao I made a list of the good advice you've been given, Lord Yuan. It is very long. The list of what you took is shorter. I've brought both.|旁人給袁公獻過的良策，我列了一份，長得很。袁公採納過的，也列了一份，短些。兩份都帶來了。",
    ],
    allyPitch: [
      "My lord forgets an injury, {who}. I don't. Think how useful it would be to have the two of us on your side.|我家主公不記仇，{who}。我記。這兩樣人都站在你這一邊，豈不合用？",
      "@foe {foe} has wronged you four times, {who}, and us five. I've brought the list. Shall we add them together?|{foe}虧欠你四樁，虧欠我們五樁。單子在此，{who}。兩家合起來算，如何？",
      "@gold This isn't a gift, {who}. A gift has to be returned some day. Call it our half of what a war would have cost.|這不是禮，{who}。禮是要還的。若真打起來，兩家各要花多少，我算過。這是我們那一半。",
    ],
    allyFor: ["{who} pays, my lord. Late, and with a long face. But I went back ten years, and it was always paid. I should sign.|{who}欠了是還的，主公。還得遲，臉色也難看。可我往前查了十年，筆筆都還了。可以簽。"],
    allyAgainst: [
      "This is a very warm letter, my lord. I've found that the ones who mean to pay write a short note.|這封信寫得真熱絡，主公。依我看，真心還債的人，字條都寫得短。",
      "@broke I asked {who}'s last ally for a reference, my lord. He was quite unable to stop talking.|主公，我向{who}上一位盟友打聽過他。那位一開口，便停不下來了。",
      "@vslord:lubu He has a page to himself, my lord. It's a list of the people who were good to him. There's a date of death beside each.|他獨佔一頁，主公。記的都是待他好過的人。每個名字旁邊，都有一個忌日。",
      "@vslord:liubei,year>=214 I once asked him into Shu as a guest, my lord. I'm very fond of him. But I shouldn't lend him a spare room.|當年請他入蜀作客的，正是我。主公，這個人我敬重得很。可要借屋子給他住，還請三思。",
    ],
  },

  // ───────── Three plans, and a jar ─────────
  pangtong: {
    spyGo: ["I'll go as a drunkard, my lord. I shan't need a costume, and nobody has ever yet looked inside the jar.|我扮個醉漢去，主公。連衣裳都不用換，也從來沒人搜過酒葫蘆。"],
    spyAsk: [
      "Don't get up, {who}. I'm the ugly one that they warned you of. Didn't they? How odd. People are usually warned.|{who}別起身。我便是那個醜的。沒人提醒過你？怪了，通常都會提醒一聲。",
      "@vs:zhugeliang Kongming! Thinner, and still laying your brushes out by length. Put the water on. I've come to steal you.|孔明！瘦了，筆還是照長短排。燒水去吧。我是來偷你的。",
      "@vs:xushu Stop watching the door, Yuanzhi. Old Shuijing isn't going to walk in and ask what we've been reading.|元直，別老看着門。水鏡先生不會進來，問你我讀了什麼書。",
      "@vslord:caocao,year>=209 Are you fond of boats, {who}? Your lord was. He had a wonderful idea about them once. It was mine.|{who}可喜歡船？你家丞相從前喜歡。他在船上用過一條妙計。那條計，是我的。",
      "@vs:zhangfei,year>=210 You came to shout at me about my papers once, Yide, and you stayed for the wine. Now I've come to see yours. Pour.|翼德，當年你來罵我積壓公文，罵到後來，坐下跟我喝酒。今夜輪到我上門了。倒酒。",
      "@vs:zhouyu,year>=209 The chains were mine, Gongjin, and the fire was yours, and nobody asked me to the feast. I've brought my own cup.|公瑾，那年鐵鍊是我獻的，火是你放的，慶功酒卻沒人叫我。今夜，杯子我自己帶來了。",
    ],
    spyHear: [
      "You're the first to come up those stairs and not look at my nose, {who}. That's either manners or cunning. Have some wine.|上樓來沒先看我鼻子的，{who}是頭一個。不是有禮，便是有詐。先喝一杯。",
      "@vslord:liubei,year>=210 The last time, he gave me a county the size of a hat. How big is it now, {who}?|上一回，他給了我一個帽子大的縣。{who}，如今多大了？",
      "@vs:zhugeliang You've walked all this way without your chair? Then sit on that jar, Kongming. No, not that one. That one's full.|你竟沒坐車來？坐那罈子上吧，孔明。……不，不是那只。那只還滿着。",
      "@vslord:caocao,year>=209 After that business with the chains? He has a very bad memory, {who}, or else a very good one. Which is it?|獻過連環計之後，他還派人來找我？{who}，他不是記性太壞，便是記性太好。到底是哪樣？",
    ],
    spyPitch: [
      "I have three plans, {who}. The best is to come tonight. The middling, next month. The bad one is to say that you'll think about it.|上中下三策，{who}。上策，今夜便走。中策，下月再走。下策，說你要想一想。",
      "@unhappy They bring you out on feast days, {who}, and say how clever, and then it's back in the cupboard. I know that cupboard.|逢年過節才請出來，人人誇一句高才，誇完又收回櫃裡。{who}，那口櫃子，我也住過。",
      "@treasure {item}? That's only to hold the door open, {who}. The real present is that somebody means to use you.|{item}？那不過是拿來抵門的，{who}。真正的禮，是總算有人想用你了。",
      "@fall One town, {who}, and the ring round it is closed. I ought to know. Linking things together is my line of work.|只剩一座城，外頭已經環環扣上了。{who}，別的我不敢說，扣環這種事，我是行家。",
    ],
    spyJoin: [
      "I had two hundred papers on that desk, and I've judged them all. There's nothing left to do here but grow handsome. Let's go.|案上兩百件公文，我都斷完了。留在這裡，除了等自己變好看，再沒事可做。走。",
      "@there:zhugeliang,!vs:zhugeliang So the Dragon has sent for the Phoenix, and couldn't be troubled to come. I'll complain to him myself. Bring the jar.|臥龍請鳳雛，自己倒不肯來。罷了，我當面去怪他。帶上那罈酒。",
      "@vs:zhugeliang You climbed a wall for me? In that white robe? I shall be telling people about this for years. Lead on, Kongming.|為了我，你竟穿着這身白袍爬牆？這件事，夠我說上好些年了。帶路吧，孔明。",
      "@vslord:liubei,year>=210 He sent his angriest brother to scold me, and the brother went home and praised me. One can work with such people. Come.|他派脾氣最壞的兄弟來罵我，那位罵完，回去卻把我誇了一通。這樣的人家，待得住。走。",
    ],
    spyNo: [
      "No. They've only now stopped staring at me here. I can't go through all that again somewhere else.|不去。他們瞧了我大半年，總算瞧膩了。換個地方，又得教人從頭瞧起。",
      "It's a sound plan with one hole in it. You should have brought it before I made friends with the cook.|此計甚好，只漏了一處：該趁我還沒跟這裡的廚子交上朋友時來。",
      "@lord:liubei,year>=210 He said that he was sorry about the county. Nobody ever told me they were sorry before. I don't know where one would go after that.|他為那個小縣，向我賠了不是。從來沒人向我賠過不是。往後，我還能到哪裡去？",
      "@vslord:caocao,year>=209 I've given Lord Cao one piece of advice already. I doubt that he could afford another.|我已獻過曹公一計。再來一計，只怕他賠不起了。",
      "@with:zhugeliang Kongming and I have a wager on. The first to be surprised by the other pays for the wine. If I left now, I should have lost.|孔明與我打着賭：誰先教對方嚇一跳，酒錢便歸另一個出。我這時走了，豈不是認輸？",
    ],
    spyTrap: ["I bet three jars that it would be you, {who}, and by that window. The whole guardroom is furious with you.|我拿三罈酒打賭，來的必是{who}，必走那扇窗。這下可好，滿屋衛卒都在怨你。"],
    spyCaught: ["There was a better way out of here. But I was sitting so comfortably.|脫身的上策，本是有的。只怪我坐得太舒服了。"],
    spyCell: [
      "Your officer hadn't said yes, {lord}. Half a jar more, and it would have been done. Now do you see that you need me?|你那部下還沒點頭，{lord}。再喝半罈，就成了。這樣的本事，你缺不缺？",
      "@vslord:caocao,year>=209 I've been aboard your ships, Lord Cao, and now I'm in your cellar. I notice that nothing here is chained to anything. You do learn.|曹公的船我上過，如今又來坐曹公的牢。我看此處沒有一樣東西是連環鎖着的。果然長進了。",
    ],
    spyLetter: ["{lord}: I was here for a hundred days, and you asked me two questions. One of them was whether I had always looked like this.|{lord}：我來了百日，你只問過我兩句話。其中一句是：「先生生來便是這副模樣？」"],
    allyGo: ["I hope that {who} jumps when I come in, my lord. People are ashamed afterwards, and I get wonderful terms.|但願我一進門，{who}便嚇一跳。主公，人嚇過之後，總覺得欠了我的，條件就好談了。"],
    allyAsk: [
      "Three houses in one lane, {who}, and one's on fire. I've come to ask whether you would like to lend a bucket or to borrow one.|一條巷裡三戶人家，{who}，有一戶着了火。我來問問，你是想借桶給人，還是跟人借桶？",
      "@vs:caocao,year>=209 I hope that you are over your seasickness, Lord Cao. No? Then I'll keep to matters of dry land.|曹公暈船可好些了？還沒好？那今日，只談岸上的事。",
      "@vs:yuanshao I thank you for the seat by the door, Lord Yuan. I had time to count your advisers as they came in. Shall I wait for them to agree?|多謝袁公賜我門邊之座，正好把貴府謀士數了一遍。可要等他們商量妥了，我再開口？",
      "@vs:zhangjiao Great Teacher, I hear that your holy water cures everything. ...No, nothing. I was thinking of my nose. Let us talk about the alliance.|大賢良師，聽說你的符水能治百病。……沒什麼，我是在想自己這個鼻子。還是談盟約吧。",
    ],
    allyPitch: [
      "A chain wants two ends, {who}, and we've brought ours. It isn't a marriage. Hook on, and we'll see how the wind blows.|鐵鍊總有兩頭，{who}。我們這頭帶來了。又不是結親，先扣上，看看風往哪邊吹再說。",
      "@foe {foe} would like to receive us one at a time, {who}. Such good manners. Let us be rude, and arrive together.|{foe}想把你我兩家，一個一個請去。{who}，真有禮數。我們不妨失禮一回，一道上門。",
      "@strong We're a good deal bigger than you, {who}. I never could hide a face. So take the hand while it's still open.|我們勢大，{who}。我這張臉都藏不住，這話也不藏。趁伸過來的手還是張開的，握了吧。",
    ],
    allyFor: ["At worst we gain a season, my lord. At best, a friend. And in either case there has to be a dinner.|往壞裡說，賺一季太平，主公。往好裡說，賺個朋友。不管哪一樣，總得擺一頓酒。"],
    allyAgainst: [
      "It's a very handsome offer, my lord. I've learnt to look twice at anything handsome.|這條件真體面，主公。凡是體面的東西，我都學會了多看一眼。",
      "@vslord:caocao,year>=209 He would like to be tied to us, my lord, hull to hull. I sold him that very idea once. I know how it burns.|他想與我們船船相連，綁在一處。主公，這個主意我當年賣給過他，燒起來是什麼樣，我知道。",
    ],
  },

  // ───────── He knows how to get into a town that is looking for him ─────────
  xushu: {
    spyGo: ["I've got into towns that were looking for me, my lord. This one doesn't even know that it ought to be.|滿城張榜捉我的時候，我都進得去。主公，這座城，還不知道該捉誰呢。"],
    spyAsk: [
      "Put the bar across, {who}, if you please. It's an old habit. I was a wanted man before I was a scholar.|{who}，請把門閂上。在下的老習慣了。讀書之前，我原是官府要捉的人。",
      "@vs:zhugeliang,year>=208 The last time I recommended you to somebody, Kongming, you walked out of the room. I've done it again. Do sit down.|孔明，上回我薦了你，你拂袖便進屋去了。今夜，又是同樣的事。先別拂袖。",
      "@vslord:caocao,year>=208 How did he come by you, {who}? Was there a letter? There was in my case. The hand was very like.|曹公是如何請到你的，{who}？可是憑一封書信？請我那一回便是。字，仿得極像。",
      "@vs:pangtong,year>=209 I caught you at your trick with the chains, Shiyuan, and you still showed me the way out of the fire. My turn tonight.|當年江邊，你獻連環計教我撞破，反指了我一條脫身之路。士元，今夜，換我來指。",
      "@vs:zhaoyun,year>=208 Zilong. I told you once which gate to go in by, and which to come out by. You never asked me why. May I tell you again?|子龍，當年破那座陣，我說從哪道門進，從哪道門出，你問也不問便去了。今夜，可否再聽我一回？",
    ],
    spyHear: [
      "Is it about my mother? No? Then I can hear you calmly, {who}. Go on.|可是家母有事？……不是？那我便能靜心聽了。{who}請講。",
      "@vslord:caocao,year>=208 If you have brought a letter from my mother, {who}, don't take it out. I should have to see her hold the brush.|{who}若帶了家母的書信，不必拿出來。除非親眼見她執筆，我不看。",
      "@vslord:liubei,year>=208 He saw me off for ten li, {who}, and then for ten more. I didn't look round, or I'd never have gone. What does he say?|當日他送我十里，又送十里。{who}，我沒敢回頭，一回頭，便走不成了。他有什麼話？",
      "@there:zhugeliang,!vs:zhugeliang,year>=208 Is Kongming over there with you, {who}? He was cross with me, the last time. He asked if I took him for an offering.|孔明在你們那邊？{who}，上回他惱了我，問我是不是拿他當祭桌上的供品。如今可消氣了？",
    ],
    spyPitch: [
      "I've run away a good many times, {who}. One learns to tell running from something and walking to something. The feet sound different.|在下這一生，逃過許多回。{who}，逃離一處，與奔赴一處，腳步聲是不一樣的。",
      "@mate {friend} never asked me to come, {who}. {friend} only goes quiet when your name is spoken. I've been missed like that. Come.|{friend}沒有託我來。只是一提起{who}，那人便不說話了。被人這樣惦記，我也有過。",
      "@virtue Some lords weep when a man rides away, {who}, and some have his saddlebags filled. I know of only one who does both.|送人遠行，有的主公會落淚，有的主公會備乾糧。{who}，兩樣都做的，我只認得一位。",
      "@grudge In my wild days I'd have settled this for you with a sword, {who}. It settles nothing. Walk out. That hurts them longer.|若在當年，這口氣我提劍便替你出了。{who}，那樣什麼也了結不了。你走，他才痛得久。",
      "@lord:liubei,year>=208 There was a wood by the road when I left him, {who}. He wanted it cut down, so as to see me a little longer. Have you a lord like that?|當日我走，路旁有片林子擋着，他要叫人砍了，只為多望我幾眼。{who}，這樣的主公，你可有？",
    ],
    spyJoin: [
      "Yes. There has been a bag behind my door for twenty years. It's good to be taking it out for once with a light heart.|好。門後那個包袱，我備了二十年。難得這一回，是高高興興提着走。",
      "@vslord:liubei,year>=208 I told him that I left my heart with him, and only took the rest. It's no way to live, in two places. Let's go.|當年我說，人走了，心還留在他那裡。一個人分作兩處，實在不是辦法。走吧。",
      "@lord:caocao,year>=208 I haven't given him one plan in all this time. He can hardly say that he'll miss them.|這些年，我一計未獻。曹公總不好說，捨不得我的計策。",
    ],
    spyNo: [
      "My mother told me that one may change one's name, one's trade, and one's coat, but not one's word. I've changed the other three.|家母教過我：姓名可改，行當可改，衣裳可改，說過的話不可改。前三樣，我都改過了。",
      "@year>=208,!lord:liubei,!vslord:liubei I left a good man once before, and for a better reason than this. I still hear him calling after me.|我曾離開過一位明主，那時的緣故，比這重得多。至今，還聽得見他在身後喊我。",
      "@year>=208 I'm flattered. But I know somebody who'd suit you ten times better. ...No. I shan't say where he lives. I did that once.|承蒙看重。其實有個人，比我合適十倍。……不，他住哪裡，我不說。這種事，我做過一回了。",
      "There's a crowd of runaways in this town who sleep at night because I'm the one who checks the lists. No. Good luck to you.|這城裡有不少逃亡之人。名冊歸我查，他們夜裡才睡得着。……不去了。路上保重。",
      "@lord:caocao,year>=208 I swore that I would never give him a plan. I didn't swear to give anybody else one of his captains. No.|我立過誓，終身不為他設一謀。可也沒說過，要幫旁人來算計他。這兩樣，得分清楚。不去。",
      "@with:zhugeliang,year>=208 I got him into this, and then I rode off and left him to do the work. I shan't do that to him twice.|當初是我把他薦出山的，薦完，自己卻走了，擔子全撂給他。這種事，我不做兩回。",
    ],
    spyTrap: [
      "You tried the window before the door, {who}. So should I have done. That's why I was sitting under the window.|{who}先試窗，後試門。換作是我，也是這樣。所以，我就坐在窗底下。",
      "@vslord:caocao,year>=208 Let me see the letter, {who}. There's always a letter. ...Yes. He has got better at the brushwork.|信呢，{who}？那一家的人來，總帶着信。……果然有。這回的字，仿得更像了。",
    ],
    spyCaught: ["I was tied to a cart once, in the market, and they beat a drum and asked who knew me. Nobody spoke. Please don't ask it here.|從前我被縛在車上，鳴鼓過市，問誰認得此人，滿街沒有一人作聲。今夜，也請別問了。"],
    spyCell: [
      "I shan't tell you who let me in, {lord}. I held my tongue for a friend once, through worse than this. One doesn't lose the knack.|是誰放我進來的，{lord}，恕不能說。從前為了朋友，更難熬的日子，我也一字不漏地熬過來了。",
      "@vslord:caocao,year>=208 You'll ask me questions, Lord Cao, and I shall say nothing. We ought to be good at it by now, you and I.|曹公只管問，我只管不答。這件事，你我都練了許多年了。",
      "@vslord:liubei,year>=208 I said that I should come back to you, Lord Xuande. I did think that there would be fewer ropes.|我說過，總有一日會回到使君身邊。只是沒想到，是綁着回來的。",
    ],
    spyLetter: [
      "{lord}: if anyone asks after me, say that I went the other way. If it is my mother, say that I'm eating well.|{lord}：若有人打聽我，就說往另一頭去了。若是家母，請告訴她，我吃得很好。",
      "@year>=208 {lord}: I was never any good at farewells. The last time, I got twenty li down the road, and turned back to add something.|{lord}鈞鑒：在下不善辭別。上一回，走出二十里，又折回去，補了一句話。",
    ],
    allyGo: ["Somebody over there may know me by another name, my lord. If {who} laughs when I'm announced, that will be why.|那邊或許有人認得我，認的是另一個名字。主公，{who}聽了通報若發笑，便是這個緣故。"],
    allyAsk: [
      "I used to carry a sword, {who}, and now I carry letters. The letters are heavier. This is a good one.|在下從前帶劍，如今帶信。{who}，信比劍重。這一封，是好信。",
      "@vs:caocao,year>=208 You'll remember that I had nothing to say to you, Lord Cao, for years. I have something today. Make the most of it.|曹公想必記得，徐庶終身不為你設一謀。今日破例開口。請珍惜。",
      "@vs:liubei,year>=208 I've turned my horse round again, Lord Xuande, as I did that day. There was something that I'd forgotten to say. It's in here.|使君，我又撥馬折回來了，同那天一樣。還有一句話忘了說。都寫在這裡。",
    ],
    allyPitch: [
      "When I was hiding, {who}, I found out which doors open after dark. Never the great ones. One plain friend is worth a wall.|逃亡那幾年，我才知道夜裡肯開的是哪些門，從來不是高門大戶。{who}，一個真朋友，抵得上一道城牆。",
      "@foe I've walked all round {foe}'s camp, {who}. It has gates on two sides. One faces us. I came to tell you about the other.|{foe}的營盤，我繞着看過一圈，兩面有門。{who}，一面對着我們。另一面對着誰，我特來相告。",
      "@near There are families on that border with sons in both our armies, {who}. I lodged with one. She lays two bowls, and asks no questions.|{who}，邊界上有人家，兩個兒子各在一邊當兵。我借宿過。那位老母擺兩副碗筷，什麼也不問。",
    ],
    allyFor: [
      "{who}'s envoy begged the doorkeeper's pardon for the mud, my lord. I always look at how they treat the doorkeeper. Accept.|{who}的來使，為鞋上的泥，向門房賠過禮。主公，看一家人如何，先看他們怎麼待門房。可以應允。",
      "@vslord:liubei,year>=208 There was a way to keep me once, my lord. It would have cost my mother's life. He wouldn't listen to it. You may sign.|當年有人教過他一個法子，能留住我，只是要搭上家母的性命。他不肯聽。主公，可以簽。",
    ],
    allyAgainst: [
      "If {who} meant peace, the pickets would know it. I went out last night to look, my lord. They're sharpening things.|{who}若真要和，前哨總該知道。主公，昨夜我出城看過。他們在磨刀。",
      "@year>=208 It's a fine letter, my lord. I once had a finer, in a hand that I'd have sworn to. Find somebody who has seen {who} write.|信寫得好，主公。我收過更好的，那筆跡，當時我敢拿性命擔保。先找個見過{who}寫字的人來認認。",
    ],
  },

  // ───────── The lamp that burns all night on the north side ─────────
  jiangwei: {
    spyGo: ["I've drawn the town from memory, my lord, and walked through it in my head until dawn. I only get lost on the stairs.|那座城，我憑記憶畫了圖，在心裡走到天亮。主公，只有樓梯那一段，還會走錯。"],
    spyAsk: [
      "I've studied every battle that you ever fought, {who}. There's one that you ought to have won. I came to ask who stopped you.|{who}打過的仗，我一場一場都讀過。其中有一場，本該贏的。我來問問，是誰攔了你？",
      "@vs:zhugeliang,year>=228 I've had only half of what you know, sir. Come back, and teach me the other half.|先生平生所學，學生才得了一半。請先生回來，把另一半教完。",
      "@vs:machao You and I are both from the west, General Ma. Tell me. Has anybody here ever once cooked mutton properly?|馬將軍，你我都是西邊人。請教一句：這裡可曾有人，把羊肉煮對過一回？",
      "@vs:zhaoyun,year>=228 You stopped in the middle of a fight, General Zhao, to ask who had taught me the spear. Nobody had ever asked. Come with us.|趙老將軍，那日陣上，您竟停下來問我，槍法是誰教的。從沒人問過我這個。請隨我走。",
      "@vs:simayi You never come out when you're called, General Sima. So I've come in.|司馬將軍，在外頭怎麼喊，您都不肯出來。所以，我進來了。",
    ],
    spyHear: [
      "You didn't wake me, {who}. Nobody ever does. Take your lamp off the map, please, and tell me why you've come.|沒有吵醒我，{who}。從來沒人吵醒過我。請把燈從地圖上挪開，再說來意。",
      "@vslord:zhugeliang,year>=225 I saw through his plan at Tianshui, {who}. I've wondered ever since whether he meant me to.|天水那一計，是我識破的。{who}，事後我一直在想：莫非，是他容我識破？",
      "@vslord:zhugeliang My own governor has stopped trusting me, {who}, and it's the enemy who sends to ask how I am. Sit. I'm still listening.|自家太守疑心我，倒是敵國遣人來問我好不好。{who}，坐。我聽着。",
      "@vs:zhugeliang You came yourself, sir? Up those stairs, at this hour? Then it's true what they say. You don't leave anything to anybody.|先生親自來了？這個時辰，這樣的樓梯？……看來傳言不假，您是什麼事都不肯交給旁人。",
    ],
    spyPitch: [
      "I can't offer you rest, {who}. I can offer you something that's worth being tired for. I was a long time finding it.|安逸，我給不了你。{who}，我能給的，是一件值得為它勞累的事。這樣的事，我也找了很久。",
      "@unhappy Your lamp has been lit every night, {who}, and nobody has asked what you're working on. What is it? May I see?|你的燈夜夜亮着，{who}，卻沒有人問過你在忙什麼。那是什麼？能給我看看麼？",
      "@fall I've counted your days of grain from outside, {who}. Now you count the years that you have left. Don't spend the one on the other.|城裡的糧還有幾日，{who}，我在城外替你數過了。你再數數，自己還有幾年。別拿後一樣，去填前一樣。",
      "@great They'll give you a wall to stand on, here, {who}. My lord will give you a road. I couldn't have borne the wall much longer myself.|留在此處，他們給你一道牆守着。{who}，我家主公給的，是一條路。換作我，那道牆早守不住了。",
    ],
    spyJoin: [
      "Yes. Bring the maps. No, all of them. The bedding can stay.|好。地圖都帶上。不，一張也別落下。鋪蓋就不要了。",
      "@vslord:zhugeliang All my life they've told me that I read too much. He sent to ask me what I was reading. I'll come.|從小到大，人人都嫌我書讀得太多。只有他遣人來問，我讀的是什麼。……我去。",
      "@vs:zhugeliang Then the lesson isn't over? ...I kept my place in the book, sir. I'll fetch it.|這堂課，原來還沒有下？……學生讀到哪裡，一直留着記號。我這就去取書。",
    ],
    spyNo: [
      "I've begun something here. They tell me that it's my worst fault. I can't leave a thing until it's done.|這裡有件事，我才起了頭。人都說我最大的毛病，便是事情沒做完，走不開。",
      "@vslord:zhugeliang My mother is in Jicheng, and this is where I was born. Tell him that I'm honoured. And that I shall go on looking for his mistakes.|家母在冀城，此地是我故土。請回覆丞相：維深感榮幸。他的錯處，我也會接着找。",
      "@vslord:zhugeliang If he is as wise as they say, he'll think less of me for coming. If he isn't, why should I come? There's no way out of that one.|他若真那般高明，見我背主，必看輕我。他若沒那麼高明，我又何必去？這是個死結。",
      "@with:zhugeliang,year>=228 He teaches me every evening when the papers are done, and we have only reached the third scroll. No.|每晚公文批完，先生便教我讀書，如今才講到第三卷。不去。",
      "You've worked hard at this. Your third argument was the best one; you ought to have begun with it. But no.|足下這番話，下過苦功。第三條理由最好，該放在最前頭。可是，不去。",
      "@vslord:caocao He has a thousand advisers. I should be the thousand and first, and have to wait for my turn to speak. I don't wait well.|他帳下謀士上千，我去了，是第一千零一個，說話還得排在後頭。我最不會等。不去。",
    ],
    spyTrap: [
      "You came by the goat path, {who}. I should have used the drain. I've had a man at each of them since the new moon.|{who}走的是那條羊腸小路。換作我，會鑽水溝。兩處，月初我便都派了人。",
      "@there:zhugeliang He never sends only one, {who}. So I came up here to hold you, and my men are looking for the other. ...That's him now, I think.|那位先生派人，從來不只派一個。{who}，我在這裡陪你，弟兄們找另一個去了。……聽，找着了。",
    ],
    spyCaught: ["What gave me away? ...No, please, I'm really asking. I should like to do it better next time.|我哪裡露了破綻？……不，我是真心請教。下回好改。"],
    spyCell: ["I've been over it again and again in here, {lord}. The hour was wrong, and the road, and the shoes. Not the errand.|在此處，我反覆想過了，{lord}。時辰不對，路線不對，鞋也不對。唯有這趟差事，沒有不對。"],
    spyLetter: ["{lord}: here are three ways to hold this town. The third is best. I've marked the hole in it. I should have come in by it myself.|{lord}：案上有守城之策三條，第三條最好。漏洞在何處，我已標明。換作是我，必從那裡攻進來。"],
    allyGo: [
      "Nine days, my lord. Eight, if {who} is sensible. I'll look at the passes along the way. It would be a waste not to.|九日便回，主公。{who}若明事理，八日。沿途關隘，我順道都看一看。不看可惜。",
      "@with:zhugeliang He has written out what {who} will say, my lord, and what I'm to answer. I've learnt both. I'm hoping for something he left out.|{who}會怎麼說，我該怎麼答，先生都寫好了。主公，兩邊的話我全背熟了。倒盼着有一句，是他沒寫到的。",
    ],
    allyAsk: [
      "I'm no courtier, {who}. I have a map, a proposal, and one evening. Might some of these cups be moved?|維不善應酬，{who}。只有一張圖，一條計議，一個晚上。這些酒杯，可否挪一挪？",
      "@vs:menghuo,year>=226 My master often spoke of you, Great King. He said that the rarest thing in the world is a man who will say that he isn't convinced.|大王，先生常提起你。他說世上最難得的，便是肯當面說一聲「不服」的人。",
      "@vs:liubei,year>=208 I've read that you went to one door three times, Lord Liu. I rode nine days to yours. I'm hoping to be let in at the first try.|玄德公三顧一扇柴門，我在書上讀過。我騎了九日的馬才到貴府，但願一回便能進門。",
      "@vs:dongzhuo I'm from Tianshui, Lord Dong, next door to where you grew up. So we can leave out the compliments. Nobody there ever believes them.|董公，我是天水人，與您算是同鄉。客套話就免了吧。隴上的人，從來不信那一套。",
    ],
    allyPitch: [
      "Everybody asks for a peace that lasts for ever, {who}. I'm asking for three years. Think what you could build in three years.|人人都要萬世太平。{who}，我只求三年。三年之內，你能建起多少東西，不妨想想。",
      "@foe {foe} is hollow on this side, {who}. Neither of us can reach it alone. See: you push here, on the day that I push there.|{foe}的虛處在這一側。{who}，你我單憑一家，都夠不着。請看：你推這裡，我推那裡，同一日動手。",
      "@gold This is for your ditches, {who}, not for you. The upper one is silted. I saw it as I rode in. I'd like you to have a good harvest.|{who}，這筆錢不是送你的，是給你修渠的。上頭那條淤了，我來時看見了。但願貴處今年豐收。",
    ],
    allyFor: ["One front instead of two, my lord. I've waited a long time to say those words. Agree, before {who} thinks better of it.|兩面受敵，從此變作一面。主公，這句話，我等了許久才說得出口。趁{who}還沒反悔，允了吧。"],
    allyAgainst: [
      "We march, my lord, and {who} rests. Then in the tenth month he comes in behind us, along this road. I would.|我們出兵，{who}歇着。主公，等到十月，他便從這條路抄我們後方。換作是我，就這麼做。",
      "@vslord:caocao He makes friends with the neighbour he means to fight last. I should like to know who comes before us, my lord, and how long they'll keep.|他總是先與最後才打的那一家交好。主公，排在我們前頭的是誰，撐得了多久，得先問明白。",
    ],
  },

  // ───────── They made him wear black ─────────
  machao: {
    spyGo: ["Must I wear black? Black clothes, black night, and somebody else's horse. {who} had better be worth all this.|非穿黑衣不可？黑衣，黑夜，還得騎別人的馬。{who}最好值得這一趟。"],
    spyAsk: [
      "There's a good mare in your stable, {who}, and nobody's let her run for a week. I know how she feels. I think that you do.|你廄裡有匹好馬，站了七八日，沒人放牠跑。{who}，牠什麼滋味，我知道。你也知道吧。",
      "@vs:hansui,year>=212 Uncle. Tell me now, there's nobody else here. Was there ever anything in that letter, or did he only want me to ask?|叔父，如今沒有旁人，你告訴我：那封信裡，到底有沒有事？還是他只要我開口來問？",
      "@vs:pangde Pang De. My horses have been badly combed ever since you went. So have I. Come home.|龐德。你走之後，我那些馬，再沒人刷得乾淨。我這身甲也是。回來吧。",
      "@vs:zhangfei,year>=215 Put those torches out, Zhang Fei, I've come to talk. ...Oh, very well. One bout first.|張飛，把火把滅了，我是來說話的。……好吧好吧，先打一場。",
      "@vslord:caocao,year>=212,!with:mateng You eat at his table, {who}. My father was asked to dinner there too. Let me tell you how it ended.|{who}，你在曹操席上吃飯。家父當年，也是他請去的客。那頓飯怎麼收場的，我說給你聽。",
      "@vs:xuchu,year>=211 You may leave your shirt on, Xu Chu. I didn't come for that. ...Unless you'd like to.|許褚，衣裳穿着吧，我不是來打架的。……你若想打，另說。",
      "@vs:madai Ma Dai. Don't say it. I know exactly what you're going to say. Just get your saddle.|馬岱。別說話。你要說什麼，我全知道。去備鞍。",
    ],
    spyHear: [
      "There's a sword in this box, {who}, and it's newly ground. Speak. If the words are no good, we'll try the edge on them.|吾匣中寶劍新磨。{who}試言之，其言不通，便請試劍！",
      "@vslord:caocao,year>=212,!with:mateng Either you're very brave, {who}, or nobody told you that my name is Ma.|{who}，你若不是膽子極大，便是沒人告訴過你，我姓馬。",
      "@vslord:liubei The one with the big ears and the good horse? I don't trust a man's face. I look at his stable. How are his stables, {who}?|是騎的盧的那位皇叔？我看人不看臉，看他的馬廄。{who}，他家的馬，養得如何？",
      "@vs:pangde Pang De? You're wearing their colours. ...Sit down. Sit down, before I make up my mind to be angry.|龐德？你竟穿着那一家的衣甲。……坐下。趁我還沒想好要不要發火，先坐下。",
      "@vs:hansui,year>=212 You, Uncle? By night, with something to say to me in private? Somebody told me once that I should be afraid of that.|叔父？深夜到此，有話要私下同我說？……當年有人教過我，這種事，最該疑心。",
    ],
    spyPitch: [
      "Look out of there. Roofs! You can't see one li. Come where there's open ground in front of you, {who}, and nobody to say 'mind the plants'.|你往窗外看，滿眼屋頂，望不出一里地。{who}，去個眼前有曠野的地方，跑馬也沒人喊「當心菜畦」。",
      "@treasure This is {item}. It ought to belong to somebody who gets looked at, {who}. Who's going to see you in this town?|這是{item}。這樣的東西，得配一個走出去有人看的人。{who}，待在這座城裡，誰看得見你？",
      "@grudge,year>=214 I had a score to settle too, {who}, and I let them tell me to wait. I rode in circles for years. Don't you do it.|我也有過一筆血債，人人都勸我等。{who}，我騎着馬，白白兜了好幾年圈子。你別學我。",
      "@great I only rode in to have a look at {lord}, {who}. I'd kept the horse saddled, to be off by evening. In the end I took the saddle off.|我當初不過想去看{lord}一眼，連馬鞍都沒卸，打算天黑便走。{who}，後來，是我自己把鞍卸了。",
      "@lord:liubei,year>=214 I came to him with a tired horse and a bad name, {who}. He rode out past the gate to meet me. Past the gate! Nobody does that.|我去投他時，只剩一匹乏馬，一個壞名聲。{who}，他竟出城來迎我。出城！誰肯這麼做？",
    ],
    spyJoin: [
      "Good! Then open the stables. All of them! If I go, every horse in the place will want to come.|好！那就把馬廄打開。全打開！我一走，滿廄的馬都要跟來的。",
      "@year>=212 I've no country and no kin left, and nobody dares to say so to my face. You dared. Lead on.|如今四海難容，一身無主，沒人敢當面對我說破。你敢。……好，帶路。",
      "@there:madai Ma Dai's with you? And he hasn't once said 'I told you so'? He'll be saving it up. Let's get it over with.|馬岱在你們那邊？他竟沒說過一句「我早說過」？準是攢着呢。走，早些去聽完了事。",
      "@vslord:liubei,year>=214 When he heard that I was coming, he said, now the west is mine. They told me so. I'd like to hear him say it again. Let's ride.|當年他聽說我要來，說了一句：「益州到手了。」我想聽他當面再說一遍。走！",
    ],
    spyNo: [
      "Should I have to leave the horses? ...Then what are we talking about? Good night.|馬得留下？……那還有什麼好談的。請回。",
      "If I came over, they would all say that Ma Chao had got tired. I'm not tired. Tell them so.|我若過去，旁人必說，馬超累了。我不累。你去告訴他們。",
      "@year>=212 I've listened to clever talk at night before now. It cost me an uncle and an army. I don't do it any more.|深夜的巧話，我聽過一回。賠進去一位叔父，一支大軍。往後，再也不聽了。",
      "@vslord:caocao,year>=212,!with:mateng Tell Cao Cao that he needn't invite me. I'm coming. I know the road.|回去告訴曹操，用不着他來請。我自會去見他。路，我認得。",
      "@with:mateng I had my temper from my father, and my horse. If I went over to you, he'd want them both back. No.|我這脾氣，這匹馬，都是家父給的。我若投了你們，他準要我一樣一樣還回去。不去。",
    ],
    spyTrap: [
      "That's a Xiliang horse that you left in the lane, {who}. It's lame, and you rode it. We'll come to the spying in a moment.|{who}，你拴在巷裡的是匹西涼馬，腳都跛了，你還騎牠來。當奸細的事，待會兒再說。",
      "@vslord:caocao,year>=212 First he writes letters, and now he sends visitors. Does Cao Cao do nothing by daylight? Tie {who} up.|先是寫信，如今又派人。曹操就沒有一件事，是白日裡做的？把{who}綁了。",
    ],
    spyCaught: ["On my own horse I'd have been over the river by now! They wouldn't let me bring him. They said that people would look.|若騎的是我自己那匹馬，此刻早過河了！偏不許我騎。說是太惹眼。"],
    spyCell: [
      "I hear that you strip the armour off a spy before you deal with him, {lord}. Do as you like with me. The lion helmet stays on.|聽說處置奸細，要先剝去衣甲。{lord}，別的都隨你。那頂獅盔，我要戴着。",
      "@vslord:caocao,year>=212,!with:mateng I'm your guest, Cao Cao. That was the word you used to my father, too.|曹操，如今我是你的座上客了。當年，你對家父也是這麼說的。",
    ],
    spyLetter: ["{lord}: I've left you the black. He bites, and he's worth it. Don't put a heavy man on him. That's all.|{lord}：那匹黑馬留給你。牠咬人，但值得。別讓胖子騎牠。就這樣。"],
    allyAsk: [
      "Ma Mengqi of Xiliang. I don't often bring letters, {who}. I bring horsemen. You may tell me which you like better.|西涼馬孟起。{who}，我平日不大送信，平日帶的是鐵騎。你看，哪一樣合意些？",
      "@vs:caocao,year>=212,!with:mateng I gave my word that I'd put this letter into your hand, Cao Cao. I've done it. That's as far as my word went. I'll be outside.|我答應過，把這封信親手交給曹操。交到了。我答應的，只有這一件。我在外頭等。",
    ],
    allyPitch: [
      "Put two horses in one yoke, {who}, and they fight for a day. After that they won't feed apart. My father used to say it.|家父常說，兩匹馬同駕一轅，頭一日準打架。{who}，過了那一日，分槽便都不肯吃了。",
      "@fear:caocao,year>=212,!with:mateng If it's Cao Cao, {who}, you needn't pay me, or feed the horses. You needn't even ask. Only tell me which day.|對手若是曹操，{who}，不必給我錢糧，也不必請我。只要告訴我，是哪一日。",
    ],
  },

  // ───────── She has done this before ─────────
  wangyi: {
    spyGo: [
      "No escort, my lord. A woman with a basket can walk through any gate. It never occurs to them to ask what's in it.|不必派人護送，主公。提籃子的婦人，哪道城門都進得去。從沒人想過要問，籃裡是什麼。",
      "@year>=214 I once ate at an enemy's table every day, my lord, and made a friend of his wife. One evening with {who} is nothing.|我曾日日在仇人家中吃飯，與他夫人姊妹相稱。主公，去會{who}，不過一個晚上罷了。",
      "@with:machao,year>=213 Do send me, my lord. It's better that I should be out at night, now that Ma Chao's tent is next to ours.|請派我去吧，主公。馬超的營帳如今就在隔壁。夜裡，我還是出門的好。",
    ],
    spyAsk: [
      "I told your doorkeeper that I had come about a marriage, {who}, and he let me straight up. It wasn't quite a lie.|我對門房說，是來替{who}說親的，他便放我上來了。細想起來，也不全是謊話。",
      "@vs:machao,year>=214 You still don't look up when a woman brings the tea, Ma Chao. ...Drink it. Tonight it's only tea.|婦人端茶進來，你還是不抬頭看一眼，馬超。……喝吧。今夜，只是茶。",
      "@vs:madai,year>=213 When your people held Jicheng you ate at our table, Ma Dai, and you thanked the cook. Nobody else did. So I've come to you.|當年冀城落在你們手裡，馬岱，你在我家吃飯，還謝過廚娘。旁人都沒有。所以今夜，我來找你。",
      "@vs:jiangwei,year>=213 You're a Jicheng boy, Boyue. It's a long time since I heard anybody talk as we did at home. May I sit down?|伯約，你是冀城的孩子。我許久沒聽過鄉音了。可以坐下，同你說幾句麼？",
    ],
    spyHear: [
      "You've knocked at the right door, {who}, or else at the very worst. I haven't decided. Speak low. The child's asleep.|{who}，你敲對了門，也可能敲錯了。是哪樣，我還沒拿定主意。小聲些，孩子睡着。",
      "@year>=214 I've sat where you're sitting, {who}, and smiled as you're smiling. Let us both stop it, and talk.|{who}，你坐的那種位子我坐過，你臉上的笑，我也笑過。都收起來吧，好好說話。",
      "@there:machao,year>=213 Before you begin, {who}. There's a man at your camp. You know which. Does he sleep well?|{who}，開口之前，我先問一句。你們營中有一個人，你知道是誰。他夜裡，睡得可好？",
      "@vslord:dongzhuo We're from the west, my husband and I. When that house sent riders, we hid the girls in the cellar. Say it, {who}, and be quick.|外子與我都是隴西那邊的人。那一家的馬隊一來，我們便把女孩兒藏進地窖。……{who}，有話快說。",
    ],
    spyPitch: [
      "They'll tell you to weigh it up, {who}. I've weighed things for years. In the end, one gets up from the table, or one doesn't.|人都勸你好好權衡。{who}，我權衡過許多年。到頭來，無非是站起身，或是不站。",
      "@grudge You smile at {their} every morning, {who}. I know what that costs, and I know how many mornings a person has in them.|你每日早晨對着{their}笑。{who}，那要費多大力氣，我知道。人能這樣笑多少個早晨，我也知道。",
      "@gold When a wall needs men I give away my bracelets, {who}, and after that my hairpins. It's only gold. It's for getting things done.|城上缺人手時，我把鐲子分出去，再把簪子也分出去。{who}，金子而已，本就是拿來成事的。",
      "@year>=213 You're thinking of your children, {who}. I put mine in the scale once. I was right. I'd give anything not to have been. Bring yours.|你在想孩子，{who}。我把自己的孩子放上過秤。我沒有做錯。可我情願錯了。你的，一起帶走。",
    ],
    spyJoin: [
      "Good. You go down first, and complain about the price of cloth. I'll come after you, and complain about you.|好。你先下樓，抱怨布價太貴。我隨後出來，抱怨你。",
      "@!there:machao,year>=213 One promise first. When a certain day comes, nobody stands between me and a certain man. ...Then what are we waiting for?|先許我一件事：到了某一日，我與某個人之間，誰也別攔着。……好。那還等什麼？",
    ],
    spyNo: [
      "No. My little girl has just learnt the names of everyone in this lane. I won't have her begin again on a cart.|不去。小女剛把這條巷子的鄰居都認全了。我不想教她在車上，從頭認起。",
      "You've been very careful to tell me what I should gain. When somebody does that, I always ask who loses. Go home.|你說來說去，說的都是我能得什麼。每逢有人這樣說話，我總要問，是誰要失去。……回去吧。",
      "@there:machao,year>=213 At the same table as him? I could do it. That's what ought to frighten you. No.|與他同席？我做得到。你該害怕的，正是我做得到。……不去。",
      "@year>=214 I know how these evenings end. I've arranged a few of them. No, thank you.|這樣的晚上會怎麼收場，我清楚。我自己就安排過。多謝，不去。",
    ],
    spyTrap: [
      "You praised the supper, {who}. The cook is ill, and it was cold millet. Nobody praises cold millet without a reason.|{who}誇晚飯做得好。可廚子病了，端上來的是冷粟飯。沒有緣故，誰會誇冷粟飯？",
      "@there:machao,year>=213 From HIS camp? Don't run, {who}. I'm not angry with you. I've waited years for somebody to carry back a message.|從他營裡來的？{who}，別跑，我不怨你。我等了許多年，就等一個能替我捎話回去的人。",
    ],
    spyCaught: ["There's a paper sewn into my left sleeve. It's a recipe for pickled greens. Do read all of it. It would worry me if you didn't.|我左邊袖口縫着一張紙，是醃菜的方子。務必從頭讀到尾。你們不讀，我倒不放心。"],
    spyCell: ["You've put me in with the washing women, {lord}. How kind. Nobody in this town knows so much, and nobody ever asks them.|{lord}把我關在洗衣婦人那一處，多謝。這城裡的事，沒人比她們知道得多，也從沒人問過她們。"],
    spyLetter: ["{lord}: the keys are here, and the accounts, and the medicine for the gatekeeper's cough. I have taken nothing but my reasons.|{lord}：鑰匙、帳冊，還有門房治咳嗽的藥，都在這裡。我帶走的，只有要走的緣故。"],
    allyGo: ["I'll see the ladies of the house first, my lord. By the time I reach {who} I shall know the answer. I dare say that he will too.|我先去見內宅的女眷，主公。等見到{who}時，答覆我已知道了。他多半也知道了。"],
    allyAsk: [
      "They'll have told you that it's odd to send a woman, {who}. My husband thought so once. Now he asks me first.|派個婦人來，旁人想必都說奇怪，{who}。外子從前也這麼想。如今，凡事他先來問我。",
      "It's a fine hall, {who}. I've seen a fine hall on the morning after the wall came down. That's why I am here.|好一座廳堂，{who}。城破之後的早晨，這樣的廳堂是什麼光景，我見過。所以我來了。",
      "@there:machao,year>=213 I see that Ma Chao stands on your left, {who}. I'll stand on the right, if I may. ...No, it's nothing. Here is the letter.|原來馬超站在{who}左邊。那我站右邊吧。……沒什麼。這是書信。",
    ],
    allyPitch: [
      "An ally is somebody you can turn your back on, {who}. I've had to live without. One sleeps in one's clothes.|盟友，便是可以把背朝着他的人。{who}，沒有這樣一個人的日子，我過過。夜裡，得和衣而睡。",
      "@foe You hate {foe} so loudly, {who}. I should like to teach you to do it quietly, and with us, and with a date in mind.|你恨{foe}，恨得太響了，{who}。不如同我們一起，小聲些恨，再定個日子。",
    ],
    allyFor: ["I looked in the envoy's baggage, my lord. There are toys in it. One doesn't bring toys to a house that one means to burn.|來使的行李我看過了，主公。裡頭有給孩子的玩具。存心要燒的人家，沒人費這個心。"],
    allyAgainst: [
      "Nobody is so fond of a neighbour all at once, my lord, unless the fence is in the way. What does {who} want on our side of it?|無端對鄰居親熱起來，多半是嫌籬笆礙事。主公，籬笆這一邊，{who}看中的是什麼？",
      "@year>=214 I was once charming to a man whom I meant to ruin, my lord. It looked exactly like this.|我也曾對着一個決意要毀掉的人，笑臉相迎。主公，那樣子，和今日一模一樣。",
    ],
  },

  // ───────── There is soup, whatever he answers ─────────
  caozhen: {
    spyHear: [
      "@vslord:sunquan From over the river, {who}? You're wet to the skin. There's soup in that pot. Have some, whatever I'm going to answer.|從江對岸來的，{who}？渾身都濕透了。鍋裡有湯。不管我怎麼答，你先喝一碗。",
      "@vslord:zhugeliang When Kongming writes to me, {who}, I can't eat for two days. At least you can sit down and be given a cushion.|孔明的信，我讀一封，兩日吃不下飯。{who}，你來倒好，至少能坐下，慢慢說。",
    ],
    spyJoin: ["The pay is four months behind, and I've sold everything except the bed. Can your lord feed them all? ...Then I'll wake them.|弟兄們欠餉四個月，我家裡除了那張床，全賣了。你家主公養得起他們？……那我去叫醒他們。"],
    spyNo: [
      "@year>=200 My father told some riders that he was Cao Cao, so that they would kill him instead. That's how I came by this name. No.|先父當年對追兵說，他就是曹公，替曹公死了。我這個「曹」字，是這麼來的。不去。",
      "@vslord:sunquan I hear that your perch is the best in the realm, and I'm tempted. But three thousand of us eat together here, and they can't stand fish.|江東的鱸魚天下第一，我是真動心。可我這裡三千人同吃一鍋，他們偏受不了魚腥。",
      "@vslord:zhugeliang He's up all night, and he lives on a bowl of rice. I couldn't work for such a man. I'd starve, out of politeness.|聽說他通宵理事，一日只吃一小碗飯。這種人手下，我待不住。陪着他，非餓死不可。",
      "@vslord:zhugeliang I buried the fathers of half these men. And you'd like me to march them past the graves, and over to him?|這些弟兄，有一半人的父親是我葬的。你要我領着他們，從墳前走過去投他？",
    ],
    spyTrap: ["Sit, sit, {who}. You were whispering, and I came by with a chicken leg, and now we can none of us pretend. Guard!|坐，坐，{who}。你在說悄悄話，我啃着雞腿路過，這下誰也裝不成了。來人！"],
  },

  // ───────── One ladder too many ─────────
  haozhao: {
    spyTrap: [
      "Every ladder in this town has a number, {who}. I count them at dusk. Tonight there is one too many.|城裡的梯子，每一架都編了號。{who}，我黃昏時點過。今夜，多出來一架。",
      "@vslord:zhugeliang If you had stood beyond the ditch and shouted, {who}, I'd have answered you and let you go home. But you are inside.|{who}，你若站在壕外喊話，我回你一句，便放你走。可你如今，是在城裡。",
    ],
  },

  // ───────── What is happening on the other side of town? ─────────
  guohuai: {
    spyHear: ["@vslord:zhugeliang If he has sent you to this room, {who}, then he wants me in this room. What is happening on the other side of the town?|他派{who}到這間屋裡來，便是要我留在這間屋裡。那麼，城的另一頭，此刻在出什麼事？"],
    spyJoin: ["@vslord:zhugeliang For years I've lain awake, guessing what he'd do next. How restful it would be to be told. ...Yes.|這些年，我夜夜猜他下一步怎麼走。往後能直接聽他說，倒也省心。……好。"],
    spyNo: [
      "@vslord:zhugeliang He gains by this in three ways, and he has told you of one. I don't walk into a plan that I haven't read to the end.|他圖的有三層，只對你說了一層。一條計，我還沒讀到底，怎能走進去？",
      "@vslord:zhugeliang You came by the north road, which I was sure to be watching. He wanted you seen. Go and tell him that I saw.|你走的是北路，正是我必派人看着的那條。他有意教你露面。回去告訴他，我看見了。",
    ],
  },

  // ───────── Four stairs at a time ─────────
  xiahouba: {
    spyTrap: [
      "Got you! I took the stairs four at a time! Who were you after, {who}? Not me, I hope! ...WAS it me?|逮着了！樓梯我四級一跨上來的！{who}，你是來找誰的？別說是找我！……真是找我？",
      "@vslord:zhugeliang,year>=220 From Shu? My father's lying under a hill, thanks to Shu! And you walk up MY stairs, {who}? Take that lamp away!|蜀營來的？家父埋在定軍山下，拜誰所賜？{who}，你還敢上我的樓！把燈給我奪了！",
    ],
  },

  // ───────── He had you let in ─────────
  simashi: {
    spyHear: ["@vslord:zhugeliang You were seen at the well, {who}, and at the corner, and on the stairs. I told them to let you come. Well?|{who}在井邊，在巷口，在樓梯上，都有人看見。是我吩咐放你上來的。說吧。"],
    spyJoin: ["@vslord:zhugeliang I shall be ready as soon as the lamp is out. Do not wake my father. He will have understood it before I've reached the gate.|熄了這盞燈，我便動身。不必驚動家父。我還沒走到城門，他便想明白了。"],
    spyNo: [
      "@vslord:zhugeliang He asks a son to leave his father for a stranger. And I had been told that the Chancellor was so careful of good manners.|叫人棄父而投外人。我還一直聽說，諸葛丞相最講禮數。",
      "@vslord:zhugeliang,with:simazhao You have been talking to me, and my brother has been talking to your groom. I think that he had the better evening. No.|你在樓上與我說話，舍弟在樓下與你的馬伕說話。今夜，還是他聽到的多。……不必再說了。",
    ],
  },

  // ───────── It was only a sigh ─────────
  simazhao: {
    spyHear: ["@vslord:zhugeliang Is it as plain as all that, {who}? I only sighed at supper. Well, now you're here, what is he offering?|竟這麼明顯麼，{who}？我不過席間嘆了口氣。罷了，既然來了，他出什麼價？"],
    spyJoin: ["@vslord:zhugeliang They'll all say that they had seen it coming. With me they always do. Very well. Which of us is to tell my brother?|人人都要說，早就看出來了。對我，他們總是這一句。好吧。家兄那裡，誰去說？"],
    spyNo: [
      "@vslord:zhugeliang Work for an honest man who is up before dawn? He'd have found me out in three days. No.|去跟一位天不亮就起身的正人君子？不出三日，我就露餡了。不去。",
      "@vslord:zhugeliang My father says that we need only go to bed early, and live long. It's dull. But one can't say that it is hard work.|家父說，我們只要早睡，活得久些便成。悶是悶了點。可也算不得什麼苦差。",
    ],
  },

  // ───────── How it is done on the mountain ─────────
  zangba: {
    spyAsk: ["Evening, {who}. I counted your guards on my way in. It's how I was brought up. Only four? You're worth more than that.|{who}，進門時，我順手數了數你的衛士。從小落下的毛病。才四個？你可不止值這個數。"],
    spyHear: [
      "That was a hill man's whistle, {who}. You had it nearly right. Who taught you? ...Come in out of the wind.|{who}，方才那聲口哨是山裡的暗號，差一點就對了。誰教你的？……進來吧，外頭風大。",
      "@vslord:sunquan Over the lake, by night, against the wind? You'd have made a fair bandit, {who}. Say your piece.|夜裡過巢湖，還頂着風？{who}，你該去落草。有話說吧。",
      "@vslord:lubu The General sent somebody? He never sends. He just sits there and wonders where they've all gone. What does he want, {who}?|溫侯派人來了？他從不派人請誰，只會坐在那裡納悶，人都上哪去了。{who}，他要什麼？",
    ],
    spyPitch: [
      "Bring your whole lot, {who}. Cooks, uncles, the one who only plays the flute. Nobody's left on the road. I'd not ask, else.|把你的人都帶上，{who}。伙夫，叔伯，還有只會吹笛子的那個，一個不落。不然，我也不開這個口。",
      "@gold It's good gold, {who}. I bit it. And it's yours before you answer. That's the custom where I come from. After, it'd be wages.|金子是真的，{who}，我咬過了。你還沒答，它就是你的。我們那裡的規矩：答了再給，那叫工錢。",
    ],
    spyJoin: [
      "Here's how we do it on the mountain. One bowl, one oath, and nobody mentions last year. Pour.|山上的規矩：一碗酒，一句誓，去年的事誰也不提。倒酒。",
      "@vslord:sunquan I've had three lords, and I've never once changed my friends. You'll get the same from me. Send boats. Big ones.|主公我換過三位，朋友一個也沒換過。對你們，也是這樣。派船來吧。要大的。",
    ],
    spyNo: [
      "I was eighteen when they put my old dad in a cage, and thirty friends helped me to get him out. They live here now. No.|十八歲那年，家父被官府押走，三十來個朋友陪我劫了囚車。如今他們都住在這城裡。不去。",
      "@vslord:sunquan,lord:caocao Cao Cao gave me half of two provinces, and he's never asked how many men I have. Would yours? ...There you are.|曹公把青徐二州託給我，從沒問過我有多少兵。換了你家主公，問不問？……你看。",
      "@vslord:sunquan My lads get ill crossing a duck pond. They'd mutiny before you had the anchor up. No. But thanks for asking.|我那些弟兄，過個鴨塘都暈。你們錨還沒起，他們就譁變了。不去。多謝你跑這一趟。",
    ],
    spyTrap: ["You've tied your horse just where I would have, {who}. Twenty years ago I'd have stood you a drink. But I've got a post now.|{who}，你拴馬的地方，正是我當年會拴的地方。早二十年，我請你喝酒。如今，我有官職在身。"],
    spyCaught: ["Take your time, lads. I've been caught by experts. ...You've forgotten my left hand, by the way.|弟兄們，慢慢來。捉過我的，都是行家。……對了，左手你們忘了綁。"],
    spyCell: ["On the mountain we'd have eaten together by now, {lord}, and settled the ransom. You'll have to tell me how it goes down here.|若在山上，{lord}，這會兒飯都吃過了，贖金也談妥了。你們山下是怎麼個辦法，得教教我。"],
    spyLetter: ["{lord}: we took what we came with, and one goat. The goat was a misunderstanding. I've left the price of it on the wall.|{lord}：我們來時帶的，都帶走了，外加一頭羊。羊是誤會。羊錢壓在牆頭磚下。"],
  },

  // ───────── Sign for the keys ─────────
  mifang: {
    spyGo: ["Must it be me? The arrows haven't been counted. ...Oh, very well. Here are the keys, both sets. Would you sign for them?|非我去不可？今晚的箭還沒點呢。……唉，好吧。鑰匙在此，兩副都在。請主公畫個押。"],
    spyAsk: ["Don't shout, {who}! It's only Mi Fang. I keep the stores at Jiangling. I've never done this before. Do you begin, or do I?|{who}別喊！我是糜芳，在江陵管倉庫的。這種事我頭一回做。是你先說，還是我先說？"],
    spyPitch: [
      "It isn't hard, {who}. One puts down one bunch of keys, and picks up another. ...I've thought about it. For other people, I mean.|其實不難，{who}。放下一串鑰匙，拿起另一串罷了。……我細想過。我是說，替旁人想過。",
      "@unhappy,with:guanyu Does yours say 'I'll deal with you when I come back', {who}? Ours does. One can't sleep. ...The rice is good, though.|你家主將可也說「待我回來再治你罪」，{who}？我們那位說過。夜裡真睡不着。……不過，我們米好。",
    ],
    spyCaught: ["Put down that I came quietly. And put down the hour. And this cloak is borrowed, I do have to give it back!|請記上：糜芳束手就擒。時辰也記上。還有，這件斗篷是借的，我真得還人家！"],
  },

  // ───────── He was told that you would come ─────────
  liugui: {
    spyTrap: ["I was told that somebody would come tonight, {who}. By an old man on a hill. I did so hope that he'd be wrong about something.|早有人說，今夜必有人來。{who}，是山上一位老人說的。我多盼着，他也有說錯的時候。"],
  },

  // ───────── Mud from below the dyke ─────────
  lengbao: {
    spyTrap: ["There's mud on your shoes, {who}, and it's from below the dyke. Nobody goes there at night. Except me. I'm planning something.|{who}鞋上有泥，是堤下的泥。夜裡沒人會到堤下去。除了我。我正有打算。"],
  },

  // ───────── He was asleep ─────────
  dengxian: {
    spyTrap: ["I was asleep. For once, I was properly asleep. And then your lantern goes by my window. Do you people never go to bed, {who}?|我剛睡着。難得睡熟一回，你那盞燈籠就從窗前晃過。{who}，你們的人，夜裡都不睡覺的？"],
  },
};
