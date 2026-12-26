// What the officers of Wu and of Jing say on an errand to another house (js/envoys.js, docs/VOICES.md): the same officers
// as in voices_d.js. Those who are only sent out in a story chapter have the words that chapter needs.
export default {
  // ───────── Huang Gai: he carried firewood for a living, and once let himself be beaten for a lie ─────────
  huanggai: {
    spyGo: [
      "I shall go to {who} as a woodcutter, my lord. I was one. Nobody looks twice at an old man under a load of sticks.|老夫扮個樵夫去見{who}。本就是樵夫出身，背捆柴的老頭子，誰也懶得看一眼。",
      "@there:caocao,year>=209 The last time I sent Cao Cao's people a tale, they believed it. This time it is the truth. I expect trouble.|上回老夫給曹營編了個謊，他們信了。這回說的是真話，只怕反倒難辦。",
    ],
    spyAsk: [
      "Take the firewood first, {who}. It is a cold night, and I carried it up all your stairs. Then I have a thing to ask you.|{who}，先把柴接過去。夜裡冷，老夫是一級一級扛上來的。接了柴，老夫有話問你。",
      "@vs:zhangliao,year>=209 You put an arrow in this shoulder at Red Cliffs, General Zhang. It aches when it rains. I have come to talk, all the same.|張將軍，赤壁那一箭，至今還在老夫肩上，逢雨便疼。疼歸疼，老夫還是來同你說說話。",
      "@vs:zhouyu,year>=209 You owe me fifty strokes, Gongjin. You said so in front of everybody. I will let you off, if you sit and hear me out.|公瑾，你還欠老夫五十棍，當着諸將記下的。你坐下聽老夫把話說完，這筆帳就免了。",
      "@vs:sunce/sunquan/sunshangxiang Do not shout. It is only old Huang. I carried you over a ford once, and you were sick down my back.|別嚷，是老黃蓋。當年老夫背你過河，你還吐了老夫一背。",
      "@with:lusu I had a speech from Zijing, and I lost it on your wall. The short of it is: come and eat with us instead.|子敬教了老夫一套話，翻牆時全忘了。說到底就一句：過來，跟我們一鍋吃飯。",
    ],
    spyHear: [
      "Over my wall, at this hour, to talk to a man with white hair? You are very brave, or you have the wrong room.|三更半夜翻牆，就為找個白頭老漢說話？你是膽子大，還是走錯了房？",
      "@lord:sunjian I have followed the Tiger since he had one boat, {who}. Say your piece. I shall listen as one listens to rain.|{who}，老夫跟着猛虎的時候，他只有一條船。你說你的，老夫只當是聽雨。",
      "@vslord:caocao From Cao Cao? Sit there, where I can see your hands. He is the one man alive who thinks of more tricks than we do.|曹操那兒來的？坐那邊，手放在老夫看得見的地方。論花樣，天下也只有他比我們多。",
      "@there:zhouyu Gongjin is over there with you. Then there is something underneath this. With that boy there always is. ...Well?|公瑾在你們那邊。那這話底下必定還壓着一層，那小子向來如此。……說罷。",
      "@vslord:sunjian/sunce/sunquan From home, are you? Do not tell me how they are. Tell me what you came for, and then tell me how they are.|從老家來的？先別說他們可好。先說你來做什麼，然後再說他們可好。",
    ],
    spyPitch: [
      "I have served men who beat you and men who feed you, {who}. Mine feeds. A soldier need know no more than that.|{who}，老夫跟過打人的上官，也跟過管飯的。我家主公管飯。當兵的，知道這個就夠了。",
      "@unhappy They have quartered you on the damp side of the town, and your men's shoes have holes. I looked at the shoes first. I always do.|他們把你安置在城裡最潮的一頭，你弟兄的鞋也破了。老夫進城先看鞋，向來如此。",
      "@gold It is only gold. But count the dark huts in your lines tonight, and think what this would buy in oil and meat.|不過是金子。可你去數數，今夜營裡有幾間棚子沒點燈。這點金子能換多少油、多少肉？",
      "@fall I have carried water to a burning house, {who}. There comes a bucket that saves nothing but one's own good name. Put it down.|老夫提水救過火，{who}。提到後來，有一桶什麼也救不了，只救得了自己的名聲。放下罷。",
      "@mate {friend} sits at my fire of an evening, and leaves a place on the bench. I asked who it was for. So I came.|{friend}每晚到老夫火邊來坐，長凳上總留個空位。老夫問是留給誰的，所以就來了。",
      "@great My lord walks the lines before he eats. I do not say that it wins wars, {who}. I say that nobody has ever left him over it.|我家主公總要先巡了營才吃飯。{who}，老夫不敢說這能打勝仗，只是從沒有人為這事離開他。",
      "@lord:sunjian Our cart was stuck in the mud, {who}, and my lord was the first one down to push it. That is why I followed him. He still gets down.|當年車陷在泥裡，頭一個跳下來推的便是我家主公，老夫這才跟定了他。{who}，他至今還是頭一個下車。",
    ],
    spyJoin: [
      "I have changed my coat twice in my life, both times because the old one was past mending. Very well. This makes three.|老夫這輩子換過兩回袍子，都是補無可補才換。罷了，這是第三回。",
      "@vslord:caocao,year>=209 Tell Cao Cao that it is not a ruse this time. ...No, he will never believe it. I shall come without a boat.|告訴曹操，這回不是苦肉計。……算了，他哪裡肯信。老夫這回不坐船去便是。",
      "@!lord:sunjian/sunce/sunquan,vslord:sunjian/sunce/sunquan You might have said that it was the Suns who were asking, and saved your breath. I know that road in the dark.|早說是孫家來請，就省得你費這番口舌。那條路，老夫摸黑也認得。",
      "@lord:sunjian I shall leave my whip on his table. ...Walk in front, would you? I had rather that nobody saw my face.|這條鐵鞭，老夫留在他案上。……你走前頭罷。老夫這張臉，不想叫人看見。",
    ],
    spyNo: [
      "A young man who changes sides has his reasons. An old one is only tired. I am not tired yet, {who}. Mind the third stair.|年輕人換主，總有緣故。老頭子換主，只是累了。老夫還沒累，{who}。第三級樓梯，當心。",
      "@lord:sunjian There were four of us behind him when he began: Cheng, Han, Zu, and I. One does not get up early from a table like that.|他起兵時，身後有四個人：程、韓、祖，還有老夫。這樣的一席酒，哪有先離席的道理。",
      "@vslord:caocao,year>=209 Cao Cao took me at my word once, and it cost him a fleet. Go home, {who}, before I am tempted to say yes.|曹操信過老夫一回，賠了一支水師。{who}，趁老夫還沒動心答應你，快回去罷。",
      "@gold I used to get one copper for a load of wood. I know what it is that a man has to carry for as much gold as this.|老夫當年背一捆柴，得一文錢。給這麼多金子，要背的是什麼，老夫心裡有數。",
      "@there:zhouyu,year>=209 If Gongjin wants me, let him come and beat me himself. ...That is a joke, {who}. He would understand it. No.|公瑾若要老夫，叫他親自來打一頓。……這是句玩笑話，{who}，他聽得懂。不去。",
      "@with:sunce/sunquan/sunshangxiang I promised their father that I would see those children grown. They are grown. Nobody has told me to stop.|老夫答應過他們父親，要看着那幾個孩子長大。如今都長大了，可也沒人叫老夫罷手。",
    ],
    spyTrap: [
      "I split wood at this hour, {who}. One hears a great deal, splitting wood. Put down the lamp, there is a good soul.|老夫愛在這時辰劈柴，{who}。劈柴的時候，什麼動靜都聽得見。好了，把燈放下。",
      "@vslord:caocao You people always come by night, {who}, and you never look to see which way the wind is blowing. Take hold of the arms, lads.|曹營的人總愛夜裡來，{who}，又從不看看風向。弟兄們，拿下。",
    ],
    spyCaught: [
      "Not so high with the rope, boy. Round the elbows. That is how one ties a bundle that one means to carry.|繩子別勒那麼高，小子。繞着肘彎走。要扛得動的捆子，得這麼打。",
      "@year>=209 Hit me, if it makes you feel better. I have been beaten by my own Commander, and he was a musician. He kept time.|要打便打。老夫挨過自家都督的軍棍，人家通音律，棍棍都在拍子上。",
    ],
    spyCell: [
      "I was not beaten in the field, {lord}. I came in through the kitchen. It is the kitchen that I am ashamed of, not the rope.|{lord}，老夫不是陣上敗的，是鑽廚房進來的。捆着不丟人，鑽廚房才丟人。",
      "@vslord:caocao,year>=209 You look at me as if I had fire up my sleeve, Cao Cao. Search me. This time it is only an old man.|曹操，你這樣看老夫，倒像我袖裡還藏着火。只管搜。這回真的只是個老漢。",
    ],
    spyLetter: [
      "{lord}: the cooks are paid, and the men know nothing. Put the blame on the old man. He has a broad back. Huang Gai.|{lord}：伙夫的錢已付清，弟兄們並不知情。要怪就怪老漢，老漢背寬。黃蓋。",
      "@lord:sunjian My lord: they will tell you that I was bought. Let them. It is a better story than an old man who could not bear to say it to you.|主公：旁人會說老夫是叫人買去的。由他們說罷，總好過說老夫當面開不了口。",
    ],
    allyGo: [
      "I have no fine words, my lord. That is why {who} may listen. Nobody suspects a man who cannot find the end of his sentence.|老夫不會說漂亮話，主公。{who}或許倒肯聽。話都說不圓的人，誰會疑心？",
    ],
    allyAsk: [
      "One man cannot carry a roof beam, {who}. Two can, and they need not even like each other. My lord asks you to take the other end.|{who}，一根屋樑，一個人扛不動，兩個人就行，還不必彼此喜歡。我主請你扛那一頭。",
      "@vs:caocao,year>=209 You will want to look at the boat that I came in, Cao Cao. Do. There is no straw in it, and I am staying to dinner.|曹操，老夫坐來的那條船，你定要派人去看。看罷，沒裝乾草。老夫還要留下吃飯呢。",
      "@vs:liubei Lord Liu, you sold sandals and I sold sticks. I dare say we can settle this without a scholar in the room.|劉使君，你賣過草鞋，我賣過柴。這樁事，咱們不找讀書人也談得攏。",
    ],
    allyPitch: [
      "I have buried men from both sides of this quarrel, {who}, and I could not have told you which was which. Nor could the spade.|兩家的陣亡弟兄，老夫都埋過，{who}。哪個是哪家的，老夫分不出，鐵鍬也分不出。",
      "@near My pickets know when your cooks light their fires, {who}. Send half of them home to plough. We shall do the same.|{who}，你那邊幾時生火做飯，我的哨兵都背熟了。各放一半人回去種地，如何？",
      "@foe While you and we stand here measuring each other, {foe} is cutting wood for ladders. I know that sound, {who}.|你我還在這裡互相打量，{foe}那邊已在砍木頭造雲梯了。{who}，這聲音老夫聽得出來。",
    ],
    allyFor: [
      "Say yes to {who}, my lord. With old men and boys I can hold you one gate. I cannot hold you two.|答應{who}罷，主公。憑這些老的小的，老夫替你守得住一道門，守不住兩道。",
    ],
    allyAgainst: [
      "I can find nothing wrong with this letter of {who}'s, my lord. It is beautifully written. That is what is wrong with it.|{who}這封信，老夫挑不出毛病。寫得太好了。毛病就在這裡。",
    ],
  },

  // ───────── Lu Xun: nobody has heard of him, and he is in no hurry that they should ─────────
  luxun: {
    spyGo: [
      "Let me go, my lord. {who} will not have heard of me. It is an advantage, and I shall not have it for ever.|請讓遜去，主公。{who}想必沒聽過在下的名字。這點便宜，往後未必還有。",
    ],
    spyAsk: [
      "Please do not get up, {who}. I ought to have written first. But letters go astray, I find, and the honest ones most of all.|{who}請勿起身。本該先修書的，只是信這東西容易丟，越是老實話越容易丟。",
      "@vs:guanyu,year>=220 I wrote you a very humble letter once, General Guan, and you were good enough to believe it. This is not that letter.|關將軍，在下曾寫過一封極謙卑的信，承蒙將軍信了。今夜這番話，不是那封信。",
      "@vs:zhugeliang You left the door on the latch, Master Zhuge, and there are two cups on the table. So I need not explain why I have come?|孔明先生，門沒上閂，案上擺着兩隻杯子。這麼說，在下的來意就不必講了？",
      "@vs:lumeng,year>=219 I was the only one who saw that you were not ill, Ziming. I have come to say that you do not look well now.|子明，當年你稱病，只有我看出你沒病。今夜我來，是想說你如今的氣色才真不好。",
      "@vs:machao You are always in front, General Ma, and nobody ever tells you what is behind you. May I? I walked past it on the way in.|馬將軍總在陣前，身後的事卻從沒人告訴你。在下方才一路走過來，都看見了。可願一聽？",
    ],
    spyHear: [
      "It is rather late for a visit. Do sit down. I was only waiting for something, and one can do that in company.|這時辰來訪，稍嫌晚了。請坐。在下不過是在等，有人作伴等也一樣。",
      "@vslord:liubei From Lord Liu? He feels things so very strongly, I am told. I should like to know what he feels about me.|劉使君那邊來的？聽說使君最重情義。不知他對在下，懷的是哪一份情？",
      "@with:huanggai General Huang thinks that I was given this post by mistake, {who}. Have you come all this way to agree with him?|黃老將軍總覺得，這差事是錯派給在下的。{who}遠道而來，莫非也是這個意思？",
      "@vslord:caocao Your lord sends for so many people. Is there a list? I should be interested to hear who comes just above me.|貴主公求賢之廣，天下皆知。可有名冊？在下倒想知道，排在我前頭的是哪一位。",
      "@again You came before, {who}, and I said nothing useful. I am sorry that you had the walk. What has changed?|{who}，上回你來，在下沒說一句有用的話，害你白跑。這回，是什麼變了？",
      "@there:zhouyu/lumeng They have clever people over there. If they sent you by night, {who}, they expect something of you by day. What is it?|你們那邊多有智謀之士。肯叫{who}夜裡來，白日裡必定另有安排。是什麼呢？",
    ],
    spyPitch: [
      "I shall not press you, {who}. I only mention that the tide is going out, and that your boat is standing on sand.|{who}，在下並不催促。只是提一句：潮水正在退，你的船已經擱在沙上了。",
      "@unhappy You asked for grain in spring, for men in summer, and for leave in autumn. Nobody replied. I read old papers. It is a bad habit.|春日請糧，夏日請兵，秋日請歸，一封也沒人批覆。在下有個壞毛病，愛翻舊文書。",
      "@great My lord listens to people whom nobody has heard of. I am rather the proof of it.|我家主公肯聽無名之人說話。在下坐在這裡，便是憑證。",
      "@grudge You have been angry for a long time, {who}, and very quietly. I know something about patience. One is allowed to stop.|{who}，你心裡有氣，忍了很久，也忍得很靜。忍耐這回事，在下略知一二。忍到了頭，是可以不忍的。",
      "@mate {friend} says that you will tell me no, walk about until dawn, and then say yes. I have brought a book.|{friend}說你會先回絕，踱步到天亮，然後才答應。在下帶了本書來。",
      "@fall I have been counting the carts that come in at your gate, {who}. I stopped today. There was no longer anything to count.|進你城門的糧車，在下一直數着，{who}。今日不數了，已經沒什麼可數的。",
      "@vslord:yuanshao Your lord has the best advisers in the realm, {who}, and he agrees with whichever leaves last. It must be tiring always to be last.|貴主公帳下謀士如雲，{who}，可他只聽最後告退的那一個。天天搶着最後一個走，不累麼？",
      "@vslord:lubu You serve a very brave man, {who}. I counted the people he has listened to. I did not need the other hand.|貴主公勇冠天下，{who}。他聽過幾個人的勸，在下屈指算了算，一隻手都沒用完。",
    ],
    spyJoin: [
      "I make it a rule to move when the other side is tired. It seems that the other side was me. Shall we go?|在下用兵，總等對方疲了才動。如今才發覺，疲了的那一方是我自己。走罷。",
      "@vslord:sunjian/sunce/sunquan Then I shall be going home. Do the ferrymen still sing so badly? ...No, let me hear it for myself.|那便是回江東了。渡口的船夫，唱歌還是那麼難聽麼？……別說，讓我自己去聽。",
      "@with:huanggai Softly past General Huang's door, please. He had only just begun to think that I might be of some use.|過黃老將軍門口時，請腳步輕些。他才剛開始覺得，在下或許還有點用處。",
      "@vslord:liubei I shall give your lord one piece of advice when I arrive: not to be angry in hot weather. Then I shall have earned my rice.|見了使君，在下先進一言：天熱時切莫動怒。只這一句，便不算白吃他的飯。",
    ],
    spyNo: [
      "Not yet. ...No, that was only manners. I mean no.|還不到時候。……不，方才那是客氣。在下的意思是：不去。",
      "@again This is a long way to come twice, {who}. I do admire patience. It is only that I have more of it.|{who}，這麼遠的路，竟又跑了一回。在下敬佩有耐性的人。只可惜，我的耐性還更長些。",
      "@unhappy You have noticed that they do not listen to me here. It is quite true. But they will, and I should like to be in the room.|你看出來了，這裡沒人聽我的。確是如此。不過總有一日會聽的，那時我想在場。",
      "@vslord:yuanshu,year>=194 My uncle, who was six, once hid your lord's oranges in his sleeve for his mother. It is all that we shall ever want of him.|我有位小叔，六歲時在貴主公席上藏了橘子，帶回去給母親。陸家要他的東西，到此為止。",
      "@vslord:liubei Give Lord Liu my respects. I should be sorry if he came to fetch me himself. It gets so very hot in summer, along the river.|請代在下向使君致意。但願他別親自來請。沿江一帶，到了夏天熱得很。",
      "@treasure {item} would make people look at me, {who}. I have gone to a great deal of trouble for them not to.|帶上{item}，人人都要看我了，{who}。在下費了多少工夫，才叫人不往我這邊看。",
    ],
    spyTrap: [
      "Do finish the sentence, {who}. I was enjoying it. I have been behind the screen since you came over the wall.|{who}，請把話說完，在下正聽得有趣。你翻牆進來時，我就在屏風後頭了。",
      "@vs:xushu/pangtong/guojia/jiaxu On any other night I should not have caught you, {who}. You were in a hurry. It is what I wait for.|{who}，換了別的晚上，在下捉不住你。今夜你着急了。我平日等的，就是這個。",
    ],
    spyCaught: [
      "Ah. You let me get as far as the lamp. That was well judged. I should have waited until I had sat down.|啊，容在下走到燈下才動手，拿捏得好。換了我，會等人坐定了再說。",
      "@vs:zhugeliang The road was too quiet, Master Zhuge. I noticed, and I came on. One does so want to see how it is done.|路上太靜了，孔明先生。在下看出來了，還是走了進來。實在想見識一回，是怎麼個擺法。",
    ],
    spyCell: [
      "I make a poor spy, {lord}. I stopped to count your granaries. You have three, and the one by the river wants a new roof.|在下做探子實在不成，{lord}，只顧着數糧倉，誤了時辰。共三座，靠江那座該換屋頂了。",
      "@vslord:liubei You are angry, Lord Liu, and it does you credit. May I suggest that you decide about me when it is cooler?|使君動怒，足見是性情中人。在下只請使君，等天涼些再發落我。",
    ],
    spyLetter: [
      "{lord}: the plan for the north wall is in the green box. It was a good plan. I am sorry that nobody asked to see it.|{lord}：北牆的方略在青匣裡，是個好方略。可惜一直沒有人要看。",
    ],
    allyGo: [
      "I shall be so very modest that {who} will offer to pay for my dinner. Pray do not laugh, my lord, when they tell you what I said.|在下會謙卑到連{who}都想請我吃飯。日後有人學給主公聽，請主公莫笑。",
    ],
    allyAsk: [
      "I have only one thing to propose to {who}: that nothing should happen. It is a good deal harder to arrange than a war.|在下只有一事與{who}相商：從此兩家無事。要做到無事，可比打一仗難多了。",
      "@vs:liubei Lord Liu, you and my lord have one enemy who sleeps well at night, because the two of us do not. I should like to wake him.|使君，你我兩家夜夜睡不安穩，便有一人夜夜好睡。在下想去吵醒他。",
      "@vs:caocao You will be wondering who I am, Lord Cao, and why they did not send somebody better known. Do go on wondering. I have a letter.|曹公想必在想，此人是誰，為何不派個有名望的來。請慢慢想。在下這裡有封信。",
      "@vs:yuanshao I have looked up all four generations before coming, Lord Yuan. My lord hopes that the fifth may care for some company.|來之前，袁公四世三公的事蹟，在下都讀過了。我主只盼這一世，袁公願意有個伴。",
    ],
    allyPitch: [
      "There is no need to answer today, {who}. I would only say that whoever answers last has usually fewer men to answer for.|{who}不必今日答覆。在下只說一句：答得最晚的那個，手下的兵往往也最少。",
      "@near I have sown beans on our side of the border, {who}, right up to the ditch. One does not sow beans where one means to fight.|邊境我們這一側，在下種了豆子，一直種到溝邊。{who}，要打仗的地方，誰會去種豆？",
      "@foe {foe} is waiting for one of us to lose patience, {who}. I am told that I am slow at it. Let us be slow together.|{foe}正等着你我哪一個先沉不住氣。人說在下最沉得住。{who}，不如兩家一起沉住氣。",
      "@strong We could cross your border, {who}. We both know it. I would so much rather not have to finish that sentence.|我們要越過邊界，並非辦不到，{who}，你我都清楚。這話在下實在不想說完。",
    ],
    allyFor: [
      "I have looked for the trick in it, my lord, and there is none. {who} is simply afraid of the same people as we are.|臣找過其中的詐，主公，沒有找到。{who}不過是與我們怕着同一家罷了。",
      "@there:lumeng/zhouyu There are clever people behind {who}, my lord. If they meant us harm, the letter would have been a great deal warmer.|{who}那邊有的是聰明人，主公。真要害我們，這封信會寫得熱絡得多。",
    ],
    allyAgainst: [
      "Not yet, my lord. An honest offer from {who} will still be there when the leaves are down. The other sort goes bad in the heat.|還不到時候，主公。{who}若是真心，葉子落盡了，這話還在。若不是真心，天一熱便壞了。",
    ],
  },

  // ───────── Da Qiao: the lamp in the window, and a husband who was never once on time ─────────
  daqiao: {
    spyGo: [
      "Sentries look very hard at a man with a sword, my lord, and not at all at a woman with a basket. Let me talk to {who}.|主公，帶劍的人，哨兵盯得緊；提籃子的女子，沒人多看。{who}那邊，讓我去說罷。",
    ],
    spyAsk: [
      "Forgive the hour, {who}. Yours was the only lamp still lit, and I thought: there is somebody else who waits up.|{who}，夜深打擾了。滿城只剩你這盞燈還亮着，我便想，原來還有人同我一樣睡不着。",
      "@vs:sunce It is only me, Bofu. Put the sword down, and shut that window. You never do shut the window.|是我，伯符。把劍放下，把窗關上。你這個人，從來不記得關窗。",
      "@vs:zhouyu You were playing too loudly, Gongjin. You do, when you are unhappy. I could hear it from the street.|公瑾，你今夜的琴彈得太響了。你心裡不痛快便是這樣，我在街上就聽見了。",
      "@vs:diaochan They stare at us both and never ask us anything, my lady. So I have come to ask. Are you happy here?|旁人只顧看你我，從不問你我什麼。所以我來問一句：姑娘在這裡，可還好麼？",
      "@vs:zhurong I could not bring you anything grander than plums, my lady. They tell me that you say what you think. I hoped you would.|夫人，我只帶了些梅子來，不成敬意。聽說夫人向來有話直說，我正盼着如此。",
    ],
    spyHear: [
      "Somebody has sent you a long way to say a difficult thing. Go on, then. I shall not call out until you have finished.|有人叫你走這麼遠，來說一句不好開口的話。說罷，你沒說完，我不會喊人。",
      "@with:sunce My husband will be back at any moment. He is always late, so you have about as long as that candle.|我夫君隨時會回來。他向來遲到，所以這支蠟燭點完之前，你都還有工夫。",
      "@vslord:caocao From Lord Cao? Then you were told to look at me well, and to describe it. I would rather that you looked at the lamp.|曹公派來的？那必定囑你仔細看看我，回去好形容。請你還是看着燈說話罷。",
      "@there:xiaoqiao That is my sister's incense on your sleeve. ...Is she well? Tell me that first, and the rest afterwards.|你袖上有我妹妹的薰香。……她可好？先告訴我這個，別的慢慢再說。",
      "@there:zhouyu Gongjin chose you, then. He would choose somebody who speaks softly. He is not often wrong. What is it?|是公瑾挑你來的罷。他挑的人，說話總是輕聲細氣。他很少看錯。……什麼事？",
    ],
    spyPitch: [
      "I know very little about war, {who}. I know what a house sounds like when nobody in it is afraid. I should like you to hear ours.|{who}，打仗的事我不懂。我只知道，一家人都不害怕的時候，屋裡是什麼聲音。想請你來聽聽。",
      "@unhappy You mended that sleeve yourself, {who}, in a bad light. Is there nobody here who would have noticed?|{who}，這袖子是你自己補的罷，燈還不夠亮。這裡就沒有一個人留意到麼？",
      "@mate {friend} talks about you when it rains. I do not know why it should be the rain. I thought that perhaps you would.|一下雨，{friend}便說起你來。我也不知為什麼偏是下雨天。我想，你大概知道。",
      "@virtue When my lord takes a town, I go and see whether the market opens in the morning. It is all I look at now. It opens, {who}.|主公每得一城，我只去看第二天集市開不開。如今我只看這個。{who}，都開了的。",
      "@treasure This is {item}. My lord came out three times to look at it, and then he told me to hurry, before he thought better of it.|這是{item}。主公出來看了三回，末了催我快走，說再看下去就捨不得了。",
      "@fall It is only the one town now, and such a small light in it. Come out while it is still you who chooses the hour.|如今只剩這一座城了，燈火也稀了。趁幾時出門還由你自己定，出來罷。",
      "@friend I shall not argue with you, {who}. I only wanted to say that your place by the window is as you left it. I have not let anyone sit there.|我不跟你辯，{who}。只想告訴你，窗邊你坐慣的那個位子，還照原樣留着，我沒讓別人坐過。",
      "@vslord:dongzhuo Somebody was crying in this house as I came up, {who}. Everyone on the stairs pretended not to hear. You had left your door open.|我上樓時，聽見這宅子裡有人在哭，{who}。樓梯上的人都裝作沒聽見。只有你，房門是開着的。",
      "@vslord:lubu They tell me that your lord has called more than one man Father, {who}, and fell out with them. What does he call you?|聽說溫侯認過義父，還不止一位，後來都鬧翻了。{who}，他平日喚你什麼呢？",
    ],
    spyJoin: [
      "Then I shall leave the lamp burning. They will think that I am only late, and nobody will be frightened until the morning.|那我把燈留着，不吹。他們只當我回來得晚，天亮之前，誰也不必害怕。",
      "@there:sunce He sent you, and did not come himself, because he would have sung all the way. ...Yes. Of course it is yes.|他派你來，自己卻不來，準是怕一路忍不住要唱。……好。自然是好。",
      "@there:xiaoqiao,!there:sunce She cried, I suppose, and then told you that she had not. Give me a moment. I must bring her ribbon.|她準是哭了，又跟你說沒哭。等我一等，她那條絲帶，我得帶上。",
      "@unhappy I have been polite in this house for a long time. Nobody noticed that it was all I was. Which way did you come in?|在這屋裡，我客客氣氣地過了許久，竟沒人看出，我也只剩下客氣了。你是從哪邊進來的？",
    ],
    spyNo: [
      "No. I am the one who stays up with the lamp. If I went with you, somebody would come home to a dark house.|不了。我是守着燈的那個人。我若跟你走了，回來的人就要摸黑進門。",
      "@with:sunce He never asks me where I have been. It has never crossed his mind that I could be anywhere else. I cannot teach him that now.|他從不問我去了哪裡，壓根沒想過我會去別處。事到如今，我怎麼忍心教他去想？",
      "@with:xiaoqiao My sister is behind that door, pretending to be asleep. No, thank you, {who}. ...And good night, little one.|我妹妹就在那扇門後裝睡。多謝{who}，我不去。……你也該睡了，小妹。",
      "@vslord:caocao,year>=210 They say that he has built a terrace above the river, and that there are two empty places on it. Let them stay empty.|聽說曹公在漳水邊築了座高臺，臺上空着兩個位子。就讓它們空着罷。",
      "@gold The lame porter let you in, I expect. Give him this, and tell him that I am not cross. My answer is no.|是跛腳的門房放你進來的罷。這金子給他，告訴他我不怪他。至於我，不去。",
      "@there:zhouyu Tell Gongjin that he may write to me about anything else, as he always has. He will know what I said by how soon you are back.|告訴公瑾，別的事儘管照舊寫信來。至於這一樁，他看你回去得多快，就知道我答了什麼。",
    ],
    spyTrap: [
      "Oh, {who}. I did so hope that it was only the cat. Come away from the window. They have bows out there, and I have asked them to wait.|哎，{who}，我還盼着只是貓。快離開窗邊，外頭有弓手，是我叫他們先等一等的。",
      "@vslord:caocao Did he tell you to bring back a drawing of the place, {who}? You may keep that. The other paper I must ask you for.|{who}，他可是叫你畫張圖帶回去？那張你留着。另外那張紙，請交給我。",
    ],
    spyCaught: [
      "Please do not scold the girl who let me in. I asked her for water. She has been very well brought up.|請別責罵放我進來的那個丫頭。我說要討口水喝，她不過是家教太好了。",
      "@vs:zhouyu Gongjin. You knew my step, I suppose, before I was past the gate. You might have played something, and let me turn back.|公瑾。我還沒進大門，你就聽出是我的腳步了罷。怎麼不彈支曲子，也好叫我回頭。",
    ],
    spyCell: [
      "I can wait, {lord}, for as long as you need to think. I married a man who was never once on time. One learns.|{lord}要想多久，我都等得。我嫁的那個人，從沒準時過一回。日子久了，也就會等了。",
      "@vslord:caocao You are wondering which of the two I am, Lord Cao. The elder. And you will not hear from me where the other is.|曹公在猜，我是哪一個。我是姐姐。至於妹妹在哪裡，您從我這裡是聽不到的。",
    ],
    spyLetter: [
      "{lord}: the keys are on the hook. Please do not be hard on the guard. He was asleep, and I did not like to wake him.|{lord}：鑰匙掛在鉤子上。請別為難守夜的，他睡着了，我沒忍心叫醒他。",
    ],
    allyGo: [
      "I shall take a few plums as well, my lord. I have never seen anyone declare war with his mouth full. I do not think that {who} could.|主公，我再帶些梅子去。還沒見過誰嘴裡塞着東西宣戰的，{who}想必也不成。",
    ],
    allyAsk: [
      "I was told to speak of borders, {who}. But I came by the road, and what I saw was two rows of new graves. May I begin with those?|他們囑我談邊界，{who}。可我一路走來，看見的是兩排新墳。容我先說這個，可好？",
      "@vs:caocao You have looked at the door behind me twice, Lord Cao. My sister is not with me. There is only me, and a letter.|曹公往我身後的門看了兩回。舍妹沒有同來。只有我，和一封信。",
      "@vs:liubei Lord Liu, they say that you will not leave people behind on a road. I have come to talk about the people on ours.|聽說使君逃難時也不肯丟下百姓。我來，正是要說說你我兩家路上的百姓。",
      "@vs:lubu General Lu, everybody told me to be frightened of you. I married a man who wrestles his guests. Shall we sit?|人人都叫我怕溫侯。可我嫁的那個人，見了客人就要同人家摔跤。……咱們坐下說罷？",
    ],
    allyPitch: [
      "I have nothing clever to say, {who}. Only that if you both stopped, a great many people I shall never meet would be home for supper.|{who}，我說不出高明的道理。只知道兩家若都住手，便有許多我不認得的人，能趕上家裡的晚飯。",
      "@foe You have not been sleeping, {who}. Nor has my lord. It is {foe} who keeps the pair of you awake. You might at least take turns.|{who}，你這些日子沒睡好，我主公也沒有。叫你們睡不着的都是{foe}。兩家輪着守夜，總好些罷。",
      "@old My lord still tells how it was when you were both young, {who}. You sound quite splendid in it. It seems a pity to waste.|{who}，我主公至今還愛說你們年輕時的事，把你說得可神氣了。這份情，丟了怪可惜的。",
      "@treasure My lord could not look at me when he gave me {item} for you, {who}. I should not think of it as a small thing.|主公把{item}交給我時，臉一直朝着牆，{who}。這份禮，可不輕。",
    ],
    allyFor: [
      "If {who} is a mistake, my lord, it is at least one that nobody has to be carried home from. I should say yes.|主公，就算信{who}信錯了，也是個不必抬人回家的錯。依我看，應了罷。",
    ],
    allyAgainst: [
      "They were charming, my lord. But I took apples out to the horses, and all of them have been shod for a long march. I am sorry.|來使很會說話，主公。可我去給馬餵果子，見匹匹都新釘了掌，是要走遠路的。……我也不願這樣說。",
    ],
  },

  // ───────── Liu Biao: he can see eleven sides to every question ─────────
  liubiao: {
    spyGo: [
      "I shall go to {who} myself. Somebody may talk me out of it on the way, but I do not see that it can be helped.|老夫親自去見{who}罷。只怕半路上又叫人勸回來，那也是沒法子的事。",
    ],
    spyAsk: [
      "I came myself, {who}. A letter would have been better written. But one cannot argue with a letter, and I do so like to be argued with.|{who}，老夫親自來了。寫封信，文章自然好些，可信不會同人辯，老夫偏愛有人來辯。",
      "@vs:caimao Brother-in-law. Do sit down. For once you have not settled it all before I came in, so let us both enjoy this.|內弟，坐。難得有一回，不是老夫還沒進門，你就把事情全定了。你我都好好受用一番。",
      "@vs:wenpin You were always the last to leave a gate, and you never told me that it hurt. I ought to have asked. I am asking now.|你守門，總是最後一個走，心裡難受也從不跟老夫說。老夫當年就該問的。如今來問一聲。",
    ],
    spyHear: [
      "Come in, and mind the scrolls. I like to have a thing put to me at night. One need not decide until the morning.|進來罷，當心腳下的書卷。老夫就喜歡夜裡聽人說事，橫豎不到天亮，不必決斷。",
      "@vslord:liubei,year>=207 From Xuande? He used to sit where you are sitting, and grieve that he was getting fat. Is he thinner? Go on.|玄德那兒來的？他從前就坐你這個位子，嘆髀肉復生。如今可瘦下來了？……你說罷。",
      "@vslord:sunjian/sunce/sunquan From that family? I thought that they had nothing to say to me that did not have a feather on the end.|孫家來的？老夫還當他家同我說話，句句都是帶翎毛的。",
    ],
    spyPitch: [
      "There is a library, {who}. I know that soldiers laugh. But nobody ever burned a house while he was in the middle of a chapter.|{who}，那邊有座書樓。行伍中人聽了要笑，可老夫沒見過誰書讀到一半，起身去燒房子的。",
      "@fall I lost a province one town at a time, {who}, and I kept thinking that the last one would be different. It is not. Come away.|老夫丟掉一州，是一城一城丟的，{who}。總以為到最後一座便會不同。其實並無不同。走罷。",
    ],
    spyJoin: [
      "I have looked at it from every side, and there are eleven. ...Oh, very well. Yes. Quickly, before I look at it again.|這事老夫從各面都想過，一共十一面。……也罷，去。快走，趁老夫還沒從頭再想一遍。",
      "@vslord:liubei,year>=207 I offered him my province once, and he said no, to be polite. I shall say yes, to be polite. One of us should.|老夫當年以荊州相讓，他客氣，推辭了。如今老夫也客氣一回，答應了罷。總得有一個肯答應。",
    ],
    spyNo: [
      "On the one hand, yes. On the other hand, no. And it is the other hand that I write with.|左思，似乎可行。右想，又似乎不可行。老夫寫字，用的偏是右手。",
      "@again You asked me this before, {who}, and I said that I should think it over. I am still on the first page.|{who}，上回你問過，老夫說要細細想。如今才想到第一頁。",
      "@with:caimao My wife's brother would know of it before I had my shoes on. He always does. It is a great saving of trouble. No.|老夫鞋還沒穿好，內弟就會知道了。向來如此，倒也省事。……罷了，不去。",
    ],
    spyTrap: [
      "Dear me. {who}. I only came down for a lamp. Now I suppose that I must call somebody. Would you mind waiting, while I do?|哎呀，是{who}。老夫不過下來取盞燈。這下只好叫人了。煩你稍候片刻，可好？",
    ],
    spyCaught: [
      "I did say that a man of my age would not go through that window. Nobody ever writes these things down.|老夫早說過，這把年紀鑽不過那扇窗。這種話，偏偏從沒人記下來。",
    ],
    spyCell: [
      "I once governed nine commanderies, {lord}, and I have been found in a laundry basket. I hope for kind historians. I taught several.|老夫也曾坐領荊襄九郡，{lord}，今日卻叫人從衣簍裡翻了出來。但願史官筆下留情，有幾位是我的學生。",
      "@vslord:sunjian I kept a clean room for you at Xiangyang all that time, Wentai, in case it should go the other way. I see that you did not trouble.|文台，老夫在襄陽，一直給你留着間乾淨屋子，以防哪日是你進來。看來你倒沒費這個心。",
    ],
    spyLetter: [
      "{lord}: I meant to explain this at length, and I have used up the paper on the greeting. In short, I have gone.|{lord}：本欲詳陳始末，不料寒暄便寫滿了一紙。長話短說：老夫走了。",
    ],
    allyFor: [
      "@!ruler Both courses are ruinous, my lord. But I have noticed that one is ruined a good deal more slowly in company.|兩條路都是死路，主公。不過依老夫看，有人作伴，死得慢些。",
    ],
    allyAgainst: [
      "@!ruler I have written letters like this one of {who}'s, my lord. I meant every word, and I never sent a man. I should be careful.|{who}這樣的信，老夫也寫過，主公。字字出自真心，卻一個兵也沒發。還是當心些罷。",
    ],
  },

  // ───────── Gan Ning: the brocade sails, the bells, and other people's silver ─────────
  ganning: {
    spyGo: [
      "A hundred riders, my lord, for one {who}? I'll go by myself. ...Yes, yes. I'll leave the bells at home.|主公，請個{who}，何用一百騎？甘某一個人去。……知道，知道，鈴鐺留在家裡。",
      "@lord:sunquan,year>=221 The physician says bed, my lord. The physician has never been bored. I'll be back with {who} before he looks in.|主公，郎中叫我躺着。郎中哪裡懂得什麼叫悶！趁他還沒來查，我把{who}帶回來。",
    ],
    spyAsk: [
      "You didn't hear the bells, {who}? I stuffed them with wool. It nearly broke my heart, so you had better listen.|{who}，沒聽見鈴聲吧？我拿絲綿塞住了，心疼得要命。所以你可得好好聽我說。",
      "@vs:huangzu Evening, Governor. I stood about in your yard for three years, and you never asked me one question. I've come to ask you one.|黃太守，甘某在你院子裡站了三年，你一句話也沒問過我。今夜換我來問你一句。",
      "@lord:sunquan,year>=221 I ought to be in bed, {who}. So it must be a good offer, mustn't it, if I got up for it?|{who}，我本該在床上躺着養病的。你想想，能叫我爬起來跑這一趟，這價碼能差麼？",
      "@vslord:caocao,year>=213 I came right through the middle of your lord's camp, {who}, and nobody so much as coughed. Is that where you want to be?|{who}，我從你家主公營裡穿堂過來，連個咳嗽的都沒有。這種地方，你還待得住？",
      "@vs:wenpin Still minding the gate, Wen Pin? You used to let me through without a word. I always thought that you knew something.|文聘，還在守門哪？當年我進進出出，你從不多問。我總覺着，你心裡明白得很。",
      "@vs:taishici I hear that you've never been late in your life, Ziyi. I've never been invited. Between us, we'd make one decent guest.|子義，聽說你一輩子沒遲到過。我呢，一輩子沒人請過。咱倆湊一塊兒，倒像個體面客人。",
    ],
    spyHear: [
      "You came over the wall in THOSE boots? I've been into better houses than this in softer ones. Go on. What are you selling?|你穿這種靴子翻牆？比這闊氣的宅子我都進過，靴子可比你的輕軟。說罷，賣什麼的？",
      "@with:huangzu Not so loud. The old man doesn't know that I exist, and tonight that's an advantage. Well?|小聲點。老頭子壓根不知道有我這個人，今夜倒是件好事。……說罷。",
      "@vslord:sunjian/sunce/sunquan From Jiangdong? What did you come in? ...Three masts! Go on, go on. I'm only asking about the boat.|江東來的？坐什麼船來的？……三桅！說下去，說下去。我只是打聽打聽船。",
      "@vslord:caocao From Cao Cao? They say that he draws his sword in his sleep. I'd like to see that. All right, sit down. Amuse me.|曹操那兒來的？聽說他睡着了還會拔劍，我真想見識見識。行，坐。說來給我解解悶。",
      "@there:huangzu You've got old Huang over there! Does he still shoot at whoever is winning? ...Never mind. You had something to say.|黃老頭在你們那邊？他還是見誰贏了就射誰？……不管他。你有什麼話，說。",
    ],
    spyPitch: [
      "I've worked for people who locked up the silver when I came in. Mine threw me the key, {who}. That's it. That's the whole speech.|{who}，從前我一進門，人家就鎖銀櫃。我家主公呢，把鑰匙丟給了我。完了，要說的就這些。",
      "@unhappy I know that face, {who}. I've worn it. You go out and win, and they ask you who gave you leave to go.|{who}，你這臉色我認得，我自己也擺過。出去打了勝仗，回來人家問：誰准你去的？",
      "@gold Here, catch! Heavy, isn't it? I used to have to hit people for that much. All you need to do is put your boots on.|接着！沉罷？從前我要弄這麼多，得動手打人。你只要把靴子穿上就成。",
      "@treasure {item}! I'll be honest, {who}, I wanted it myself. I've been good the whole way here. Take it before I stop.|{item}！實話說，{who}，我自己都想要。這一路上我規矩得很。快拿走，再晚就難說了。",
      "@fall This boat's going down, {who}. I know about boats. I passed the rats this morning. They were swimming nicely.|{who}，這條船要沉了。船的事我懂。今早我路上碰見那群耗子，游得可好了。",
      "@mate {friend} bet me that you'd throw me out. Ten jars! Come on, {who}, you wouldn't let {friend} have ten jars.|{friend}跟我打賭，說你準轟我出去，賭十罈酒！{who}，你忍心便宜了{friend}？",
    ],
    spyJoin: [
      "Done! Now give me back one bell. ONE. A man can't change sides in dead silence. It isn't decent.|成了！還我一隻鈴鐺。就一隻。換主這麼大的事，一聲不響的，不像話。",
      "@with:huangzu Leave a note for old Huang? He wouldn't know who it was from. Come on, the boat's this way.|給黃老頭留個條子？他都不曉得是誰寫的。走，船在這邊。",
      "@vslord:sunjian/sunce/sunquan,lord:liubiao I've put holes in your sails for years, and you still came to ask. That's a better house than this one. Cast off!|這些年，你們的帆叫我射穿了多少，還肯來請我。這等人家，強過這裡。解纜！",
      "@unhappy They count the spoons when I've been to dinner here. ...I never took one! I was so hurt that I nearly did.|在這兒，我吃完飯，他們要數一遍勺子。……我一隻沒拿！氣得我差點真拿了。",
      "@gold,!unhappy It isn't the gold, understand. ...It's partly the gold. It's mostly that somebody walked all this way to ask. Let's go!|話說清楚，不是為了金子。……也有一點為了金子。主要是有人肯大老遠來請。走！",
    ],
    spyNo: [
      "If I ever go over, it'll be at noon, with the sails up and every bell I own. Nobody creeps off with Gan Xingba in a sack!|真要投別家，甘某也要挑正午，掛滿帆，響着鈴鐺去！誰也別想把我甘興霸裝進麻袋偷走！",
      "@vslord:caocao Tell him I'll come and see him myself. A hundred riders, some night when he's asleep. He needn't get up.|回去告訴他，改日我自己去拜訪。帶一百騎，挑個他睡熟的晚上。叫他不用起身。",
      "@gold I've thrown more than this off the stern, because it was slowing me down. Nice box, though.|比這多的，我都往船尾扔過，嫌它墜得船慢。匣子倒是不錯。",
      "@there:huangzu Go and work for old Huang again? He'd put me back on the gate! I'd sooner row out to sea in a soup bowl!|再去跟黃老頭？他又得叫我守門！我寧可坐隻湯碗，划到海裡去！",
      "@unhappy Yes, they treat me like a pirate here. I WAS a pirate. ...Off with you, {who}. I'll sulk until morning, and then go raiding.|不錯，這兒的人拿我當水賊看。我本來就是水賊。……走罷，{who}。我生會兒悶氣，天亮就去劫營。",
      "@lord:sunquan,year>=215 He tells people that Mengde has Zhang Liao, and he has me. Out loud! At dinner! You can't buy that, {who}.|他逢人便說，孟德有張遼，孤有興霸。當着滿席的人說！{who}，這個你買不走。",
    ],
    spyTrap: [
      "Evening, {who}! One burglar to another: oil the hinge first, and never, never stop for the silver.|{who}，好興致啊！同行說句實話：先給門軸上油，還有，千萬千萬別停下來拿銀器。",
      "@vslord:liubei Did you hear any bells, {who}? No? That's because I took them off. I can do quiet. Nobody ever believes it.|{who}，聽見鈴鐺響了沒有？沒有？那是我摘了。甘某也會悄悄的，就是沒人信。",
    ],
    spyCaught: [
      "All right, all right! Mind the bells! ...I'd put them on again for the way home. I always do that too early.|行了行了！輕點，別碰壞鈴鐺！……本想着要回家了，剛繫上去。我老是繫得太早。",
      "@vs:zhangliao Oh, it's YOU. Then I don't mind so much. Is there any wine in this town? You look as if you could do with it.|喲，是你啊！那我就不窩囊了。這城裡有酒沒有？瞧你的樣子，也該喝一杯。",
    ],
    spyCell: [
      "No need to search me, {lord}. The spoons are in the left boot. It's only habit. I'd have sent them back.|{lord}，不用搜了，勺子在左邊靴筒裡。手上慣了，日後會還的。",
      "@vslord:caocao So that's you! I've been meaning to call on you some night. I had a feather picked out for it and everything.|原來你就是曹操！我早想挑個晚上去拜訪你，連那天要插的白翎都選好了。",
    ],
    spyLetter: [
      "{lord}: gone. Took the small boat, two hams, and nobody's money. I did count it. You want a better lock. Gan Ning.|{lord}：走了。拿了小船一條，臘腿兩隻，銀錢一文沒動，只數了數。鎖該換了。甘寧。",
      "@lord:liubiao {lord}: you have read every book in Jing, and never once the list of your own captains. I was on it. Gan Ning.|{lord}：荊州的書你都讀遍了，就是沒讀過自己的將校名冊。上頭有我。甘寧。",
    ],
    allyGo: [
      "Me? Polite? To {who}? ...I'll wear the brocade and say nothing. It's what the clever ones do.|我？去跟{who}客客氣氣？……行，我穿上錦袍，一聲不吭。聰明人都是這麼幹的。",
    ],
    allyAsk: [
      "I'm Gan Ning, {who}. You'll have heard. My lord says: let's not, for a while. And I'm to say it nicely.|在下甘寧。{who}想必聽說過。我主公說：這陣子先別打了。還囑咐我好好說話。",
      "@vs:caopi,year>=218 Your father saw me once, Majesty, by night, for about as long as it takes to sneeze. I had feathers on.|陛下，令尊見過我一面。是在夜裡，也就打個噴嚏的工夫。那晚我頭上插着白翎。",
      "@vs:liubei,year>=207 Lord Liu! I hear that you once jumped a river on a horse to get away from dinner. I'd like to be on that man's side.|劉使君！聽說你為了逃一席酒，騎馬跳過一條溪。這樣的人，甘某想跟他做一邊的。",
    ],
    allyPitch: [
      "I've raided you, {who}, and been raided by you. Put us both on one bank, and I'd be sorry for everybody else.|我劫過你，{who}，也挨過你的劫。咱倆要是站到同一邊岸上，我都替旁人發愁。",
      "@foe Every time you and we have a scrap, {who}, it's {foe} who goes home with the pots. I hate that. That was MY trade.|{who}，咱兩家每打一回，撿便宜的都是{foe}。我最恨這個。那本是我的行當！",
    ],
  },

  // ───────── Taishi Ci: a man of his word, and of the hour that he gave with it ─────────
  taishici: {
    spyGo: [
      "Give me a day to be back by, my lord. I ride better with a day. I shall bring you {who}, or {who}'s answer.|請主公定個歸期，有了日子，慈走得快些。到那日，不是帶{who}回來，便是帶{who}的答覆回來。",
    ],
    spyAsk: [
      "I am Taishi Ci. I give you my name first, {who}, so that you may know the rest is true as well. We want you with us.|在下太史慈。先報上名來，{who}便知後面的話也是真的。我們想請你過來。",
      "@vs:kongrong My mother sends you her respects, Minister Kong. She has not forgotten the rice that you sent her, and nor have I.|孔北海，家母命慈向您問安。當年您屢次送糧接濟，她老人家沒忘，慈也沒忘。",
      "@vs:sunce,year>=196 You still have my halberd, Bofu. I have come for it. ...No. I have come for you. You may bring the halberd.|伯符，慈那支短戟還在你手裡，今夜特來取回。……不，慈是來請你的。短戟，你順便帶上。",
      "@vs:guanyu/zhangfei,year>=194 I rode to your elder brother once for three thousand men, and he did not keep me waiting. I shall not keep you long.|慈曾向令兄借兵三千，他一刻也沒叫慈等。今夜慈也不多耽擱將軍。",
      "@vs:ganning They hear your bells coming, and you still get in. I came to your door and knocked. Which of us is the odder, Xingba?|你響着鈴鐺，人家都聽見了，還是叫你進了門。慈是敲門來的。興霸，你我哪個更怪些？",
    ],
    spyHear: [
      "You came alone, {who}, and you did not lie about why. Then I shall hear you to the end. It is what I should want.|你孤身前來，{who}，也沒瞞着來意。那慈就聽你說完。換了慈，也只求如此。",
      "@vslord:liubei,year>=194 Lord Liu lent me three thousand men once, for a town that was nothing to him. For that, I will hear you.|劉使君曾借慈三千兵，去救一座與他毫不相干的城。看在這份情上，請講。",
      "@there:sunce,year>=196 Did Bofu tell you to come at midnight? He would have said noon. ...Then I know whose thought this is. Go on.|是伯符叫你半夜來的？他要約，必定約在日中。……那這是誰的主意，慈也猜到了。說罷。",
      "@there:kongrong Is Minister Kong well? He fed my mother while I was over the sea. Whatever you say next, remember that I have not forgotten it.|孔北海可安好？慈避居遼東那幾年，家母全仗他接濟。你往下說罷，只是別忘了，這事慈記着。",
      "@lord:sunjian Nobody in this house bars his door tonight, because the watch is mine. Say it, {who}. But say it quickly.|今夜孫家無人閂門，因為當值的是太史慈。{who}，要說就說，只是快些。",
    ],
    spyPitch: [
      "I cannot promise you rank, {who}. I can promise that what my lord promises you will happen, and on the day. I have tried him.|{who}，官職慈不敢許你。慈只敢說，我家主公許了什麼，到日子必定兌現。慈試過他。",
      "@unhappy What were you promised when you came here, {who}? And for which day? ...You remember the day. So should I.|{who}，你當初來投，他許了你什麼？說的是哪一日？……日子你還記得。換了慈，也忘不掉。",
      "@fall You swore to hold it for as long as it could be held. I have ridden round the walls, {who}. That was until yesterday.|你立誓要守到守不住為止。{who}，慈繞城看過一圈。能守的日子，到昨日已經完了。",
      "@debt You owe my lord a life, {who}. I would not speak of it, but that I have owed one myself. It is lighter when it is paid.|{who}，你欠我家主公一條命。慈本不該提，只是慈也欠過。還了，身上就輕了。",
      "@mate {friend} asked me to bring you home, and I said that I would try. I do not often say 'try'.|{friend}託慈帶你回去，慈說，試試看。「試試看」這三個字，慈平日是不說的。",
      "@treasure I have had {item} in my charge for three days, {who}. Nothing is missing, and nothing is scratched. Judge the rest of us by that.|{item}由慈照看了三日，{who}請驗，分毫無損。我們那邊的人如何，憑這個看便是。",
      "@with:sunce,year>=196 He took me prisoner, {who}, and untied my hands himself, and asked me what he should do next. No one had asked me before.|當日慈為他所擒，{who}，他親手替慈解了縛，便問慈下一步該怎麼打。從前，沒有人問過慈。",
    ],
    spyJoin: [
      "Then go to the ford, and wait. The keys must be given into a man's own hand. I shall be there before cockcrow. I am never late.|那你先去渡口等着。鑰匙總得當面交到人手上。雞鳴之前，慈必到。慈從不遲到。",
      "@there:sunce,year>=196 Tell him that I am bringing back his helmet. ...No. He will want to hear that from me.|告訴伯符，他那頂頭盔，慈給他帶回去。……不必了，這話該由慈當面說。",
      "@unhappy An oath has two ends. I have held up mine and waited for a long time. A man may stop waiting. Which gate?|誓約有兩頭。慈這一頭舉了許久，也等了許久。等夠了，便可以不等。走哪道門？",
      "@vslord:liubei,year>=194 I have owed Lord Liu three thousand men for a long time. He may have one now, and I will see about the rest.|慈欠劉使君三千人馬，欠了許久。今日先還他一個，其餘的，慈再去招。",
    ],
    spyNo: [
      "I have said no. I have also said that you shall go home safely, {who}. So go now, and do not let a sentry make a liar of me.|慈說了不去，也說了保你平安回去。{who}，快走罷，別叫哪個哨兵害慈失信。",
      "@with:sunce,year>=196 He sat under a pole until noon, because I had said that I would come. Everyone told him I would not. You see that I cannot.|人人都說慈不會回來，他偏在竿影底下坐到日中。你說，慈怎麼走得了。",
      "@treasure {item} is worth more than I am, {who}. I should never be able to pay it back, and I pay things back.|{item}比太史慈值錢，{who}。收了便還不起。慈欠了人的，向來是要還的。",
      "@vslord:liubei,year>=194 I would rather owe Lord Liu than refuse him, and now I must do both. Tell him I have not forgotten the three thousand.|慈寧可欠着劉使君，也不願推辭他，如今卻只好兩樣都做。請轉告他，那三千人馬，慈沒忘。",
      "@vslord:caocao They say that your lord sends a man a box of herbs, and leaves him to guess the meaning. Mine is one word, and needs no box. No.|聽說你家主公愛寄一味藥給人，叫人自己去猜。慈只回一個字，不必裝匣，也不必猜：不。",
    ],
    spyTrap: [
      "I was to relieve the guard at the third watch, {who}. I am early. I generally am.|慈本該三更換崗，{who}。今夜來早了。慈向來來得早。",
      "@vs:ganning I heard you at the crossroads, Xingba. You have taken off the bells, and you still walk in time to them.|興霸，你走到路口，慈就聽見了。鈴鐺是摘了，可你走路，還踩着鈴聲的拍子。",
    ],
    spyCaught: [
      "I told them that I should be home by morning. Would one of you be so good as to send word that I am prevented?|慈說過，天亮前回去。哪位行個方便，替我捎句話：被事情絆住了。",
      "@vs:sunce,year>=196 You again, Bofu. Do I have until noon this time as well?|又是你，伯符。這一回，也容慈到日中麼？",
    ],
    spyCell: [
      "Name a day for whatever you mean to do with me, {lord}, and I shall be ready on it. I ask only not to be left to guess.|{lord}要如何處置，定個日子，到時慈自會收拾停當。慈只求一樣，別叫人猜。",
      "@vslord:liubei,year>=194 I came to you by daylight the last time, Lord Liu, and by the front gate. I am sorry that it was a window tonight.|上回慈來見使君，是白日裡，走的正門。今夜卻翻了窗，慈心中有愧。",
    ],
    spyLetter: [
      "{lord}: I said that I would serve you until I could not. I have kept both halves of it. The gate keys are with your steward. Taishi Ci.|{lord}：慈說過，事奉到不能事奉為止。前後兩半，都不曾失信。鑰匙已交總管。太史慈。",
    ],
    allyGo: [
      "When I ask {who} for help, my lord, I had better not dress it up. Tell me what we need, and by when.|主公，慈去見{who}，求助便說求助，不必拐彎。請只交代兩件事：要什麼，幾時要。",
    ],
    allyAsk: [
      "Taishi Ci of Donglai, {who}. I came through two lines of pickets to say this to your face. My lord offers you his word.|東萊太史慈，見過{who}。慈穿過兩道崗哨，只為當面說一句：我主願以一諾相許。",
      "@vs:liubei,year>=194 I came to you once, Lord Liu, to ask help for another man's town. You did not ask me why. You asked how many.|劉使君，慈曾為別人的城來向您求援。那時您沒問緣故，只問要多少人。",
    ],
    allyPitch: [
      "Ask anybody what my word has been worth, {who}. I should not lend it to a promise that I thought would be broken.|太史慈的話值幾何，{who}儘可去問人。若料定要毀約，慈絕不肯拿自己的話來作保。",
      "@foe When {foe} comes, {who}, one of us will be shut in a town, looking out for riders. Let us settle now that they will come.|{who}，{foe}一到，你我總有一家要困在城裡，天天望着援兵。不如現在就說定，援兵必到。",
    ],
  },

  // ───────── Cai Mao: eighty farms, a well-married sister, and a list of who owes him ─────────
  caimao: {
    spyGo: [
      "Leave {who} to me, my lord. I have sat on both sides of that conversation.|{who}包在我身上，主公。這種談話，兩邊的位子我都坐過。",
    ],
    spyAsk: [
      "{who}, my dear friend! We have never met. But I have always spoken well of you, in case there should be an evening like this.|{who}，我的好朋友！你我素未謀面，可我在人前總是誇你，為的就是萬一有今夜這樣的時候。",
      "@vs:wenpin You always kept such a careful gate, Wen Pin. I used to tell everybody that it was my idea. Come and keep one for us.|文聘，你守門一向仔細，我從前逢人便說，是我教的。來，替我們也守一道。",
    ],
    spyHear: [
      "Speak up. No, speak down. All my servants are loyal, and I know exactly what each one of them costs.|大聲些。不，小聲些。我府裡下人個個忠心，每人是什麼價錢，我都清楚。",
      "@vslord:caocao From Mengde? We stole plums together as boys. He ate them, and I was whipped. What am I to be whipped for this time?|孟德派來的？小時候我倆一道偷梅子，他吃了，我挨打。這回又要我替他挨什麼？",
      "@vslord:liubei,year>=207 From Lord Liu? The gentleman who leaves a dinner by way of the river? I kept his fish warm for hours. Well, go on.|劉使君派來的？就是那位吃到一半，騎馬跳溪走了的貴客？那條魚我替他熱了好久。……說罷。",
    ],
    spyPitch: [
      "Everybody changes sides, {who}. Vulgar people do it after the battle. People of family do it before, and are given the better house.|{who}，換主是人人都會做的。俗人等打完了才換，世家子弟搶在前頭換，分到的宅子也好些。",
      "@gold The large box is from my lord. The small box is from me. And this is a list of what you will owe me for the small one.|大的這箱是主公送的，小的這匣是我送的。這張單子，記着你收了小匣要還我些什麼。",
    ],
    spyJoin: [
      "I shall want it in writing that I was forced. Two witnesses, please. You will do for one, and the lamp for the other.|要立個字據，寫明我是被迫的。須得兩個人證。你算一個，那盞燈算一個。",
      "@vslord:caocao Mengde has never understood boats. He will be so glad of somebody who does. One is always safe where one is needed.|孟德從來不懂船，得了個懂船的，不知該多高興。人家用得着你，你的腦袋便最穩當。",
    ],
    spyNo: [
      "I have eighty farms, {who}, and you have brought one horse. You do see the difficulty.|我有八十處田莊，{who}，你只牽來一匹馬。難處在哪裡，你看得出來罷。",
      "@lord:liubiao My sister is married to this province. One does not run away from one's own family. Not for so little, at any rate.|這荊州，是舍妹嫁過來的。自家人，哪有私奔的道理。這麼點東西，就更沒道理了。",
      "@gold I shall keep the gold, as a token of my having refused it. And I shall tell everybody how sternly I did so.|金子我留下，好作我嚴詞拒絕的憑據。怎麼個嚴詞法，我會說給大家聽的。",
      "@vslord:liubei To Lord Liu? They say that he weeps, and gives away his dinner. With eighty farms of mine to give away, he would never be done weeping.|投劉使君？聽說他動不動就落淚，飯也分給人家吃。我那八十處田莊到了他手裡，他得哭到幾時！",
    ],
    spyTrap: [
      "{who}! In my own town, and nobody told me? I am hurt. Do sit down. Dinner is on its way up, and so are the guards.|{who}！到了我的地方，竟沒人來報一聲？太見外了。快請坐，酒菜就來，衛兵也就來。",
    ],
    spyCaught: [
      "This is a mistake. I was on my way to betray them to YOU. ...Yes, now that you ask me, tonight. Why not?|誤會，誤會。我正要去把他們出賣給你們。……是啊，你這一問，就今晚罷，有何不可？",
    ],
    spyCell: [
      "I could tell you who sent me, {lord}, and what he had for breakfast, and where he keeps his boats. I am a very open sort of man.|誰派我來的，早飯吃了什麼，船泊在哪裡，{lord}想聽，我都說。我這個人，最是坦誠。",
      "@vslord:caocao Mengde! We were boys together! You are surely not the man to take off an old friend's head over a letter?|孟德！你我可是總角之交！總不至於為了一封信，便要老朋友的腦袋罷？",
    ],
    spyLetter: [
      "{lord}: if this makes you angry, it was all my wife's idea. If you are ever beaten, remember that I spoke well of you here.|{lord}：你若生氣，這都是拙荊的主意。你若兵敗，別忘了我在這邊替你說過好話。",
    ],
  },

  // ───────── Wen Pin: he came late to the new lord, with wet eyes ─────────
  wenpin: {
    spyGo: [
      "If I am not back, my lord, the bar on the west gate sticks. One has to lift it first, and then push. I will ask {who}.|末將這就去請{who}。主公，萬一我沒回來，西門的門閂有些澀，要先往上提，再推。",
    ],
    spyAsk: [
      "I have walked round your wall three times today, {who}. It is a good wall. It is only the house behind it that leaks.|{who}，今日我繞着你的城牆走了三圈。牆是好牆。只是牆後頭那一家，漏雨。",
      "@vs:ganning I used to hear your bells go out past my gate, Xingba, and I never wrote it down. I am only going to ask you once.|興霸，從前你那鈴聲出我的城門，我一回也沒往上報。今夜的話，我也只問一遍。",
      "@vs:liubiao You wrote to me once that I need only keep the one gate. I have thought of it as yours ever since. Come and see it.|您當年來信，說我只須守好一道門。這些年，我總當那門是替您守的。過來看看罷。",
    ],
    spyHear: [
      "I am slow, {who}. You will have to say it twice. And I had rather that you did not say it once.|我是個遲鈍人，{who}。你得說兩遍才成。其實，我寧願你一遍也別說。",
      "@vslord:liubei,year>=208 Your lord shamed me once at Changban, in the dark, with one sentence, and I let him by. What does he say tonight?|當年長坂夜裡，你家主公一句話，說得我無地自容，便放他過去了。今夜他又有什麼話？",
      "@there:liubiao Is Lord Liu eating? He forgets, when he has a new book. ...I ask your pardon. You came to say something.|劉荊州近來飲食如何？他一得了新書，便忘了吃飯。……失禮了。你是有話要說的。",
    ],
    spyPitch: [
      "My lord gave me a town, {who}, and has never once come to see whether I was doing it right. You cannot think what a rest it is.|我家主公給了我一座城，{who}，從沒來查過我守得對不對。那份清靜，你想不出來的。",
      "@fall I have gone on guarding a gate when there was nothing left behind it. They call that loyal. One only feels late, {who}.|門後頭什麼都沒了，那道門我還守過。旁人說這叫忠。{who}，自己心裡，只覺得是遲了。",
    ],
    spyJoin: [
      "I will come. Please do not tell me that it is right. I shall grieve for a day or two, and then I shall keep your gate for thirty years.|我去。只求你別說這是對的。容我難過一兩日，往後，替你們守三十年的城門。",
    ],
    spyNo: [
      "This wall was given to me to look after. Nobody has told me that they want it back.|這道牆，是人家託付給我的。至今沒人說過要收回去。",
      "@lord:liubiao Lord Liu is slow to make up his mind, and so am I. We suit each other. He will want me at the gate in the morning. No.|劉荊州遇事遲疑，我也遲疑，正好相配。明早他還要用我開城門。不去。",
      "@lord:caocao,year>=208 I went to him the last of them all, with my eyes red, and he did not laugh at me. I shall not do that a second time.|當年荊州諸將，我去見他最晚，眼睛還是紅的，他卻沒有笑我。這種事，我不做第二回。",
      "@vslord:sunjian/sunce/sunquan Tell them that the rain has had my south wall down, and nobody is mending it. ...It is not so. I only wonder what they would do.|回去告訴他們，南牆叫雨沖塌了，也沒人修。……不是真的。我只想看看，他們聽了會怎樣。",
    ],
    spyTrap: [
      "I try this door every night, {who}. In all these years there has been nothing behind it. I am almost sorry.|這扇門我夜夜都要推一推，{who}。這麼多年，後頭從沒有過人。今夜有了，我倒有些過意不去。",
    ],
    spyCaught: [
      "It is a fair capture. The post of your north gate is rotten at the foot, by the way. I pushed it. Somebody ought to see to it.|捉得好，我沒話說。對了，你們北門那根門柱，腳下已經朽了，我推過。該叫人去修修。",
    ],
    spyCell: [
      "Ask me about anything but my lord's walls, {lord}. I know how thick every one of them is. So it is no use asking.|{lord}問什麼都行，別問我家的城牆。每一道有多厚，我都清楚，所以問也是白問。",
    ],
    spyLetter: [
      "{lord}: I have had the loose stones on the east side set again. Please look at them after rain. I am ashamed. Wen Pin.|{lord}：東面鬆了的牆石已重新砌過，雨後請再看一看。末將無顏面辭。文聘。",
    ],
  },

  // ───────── Huang Zu: he is the governor, and he cannot be expected to remember everybody ─────────
  huangzu: {
    spyGo: [
      "I shall go in person. One look at me and {who} will come. If not, I shall want to know the reason, and the name of whoever is to blame.|老夫親自去。{who}見了老夫，自然肯來。若是不肯，老夫倒要問問緣故，再問問該怪誰。",
    ],
    spyAsk: [
      "You, there. {who}, is it? Stand up straight. I have come in person, and through a hedge. This had better be the right house.|喂，你就是{who}？站直了。老夫親自來的，還鑽了一道樹籬。最好別是走錯了門。",
      "@vs:ganning I am told that you used to work for me, young man. Nobody mentioned it at the time. You may do so again.|聽說你從前在老夫手下當過差，當時怎麼也沒人提起？年輕人，如今准你再來。",
    ],
    spyHear: [
      "Do you know what hour it is? I have a man for callers. He does mornings. ...Oh, go on, now that you have woken me.|知道什麼時辰了麼？見客有專人，只管早上。……罷了，既把老夫吵醒了，說罷。",
      "@vslord:sunjian/sunce/sunquan From the Suns? To ME? What is it, have they run short of arrows? I sent them a great many.|孫家來的？找老夫？怎麼，他家缺箭了？老夫送過去的可不少。",
      "@there:ganning You have the noisy one over there, with the bells? I believe he used to be about the place. One cannot remember everybody.|那個響叮噹的在你們那兒？從前好像在老夫府裡待過。人那麼多，哪能個個記得。",
    ],
    spyPitch: [
      "You would be serving under me, {who}. I cannot put it better than that. I have tried.|{who}，你來了，便在老夫手下當差。好處全在這一句裡。老夫想過，再沒有更動聽的說法了。",
      "@gold They tell me that one should open with something friendly. There is gold in the box. It is heavy, and my man is tired. Say yes.|他們教老夫，開口先說幾句親熱話。箱子裡是金子，很沉，扛箱子的也累了。答應罷。",
    ],
    spyJoin: [
      "I am not being disloyal. I am being appreciated. It is quite a different thing. Careful with that couch, it is coming too.|老夫這不叫背主，叫得遇知音。兩回事。……那張坐榻輕些搬，也要帶走的。",
      "@unhappy Not one person here has asked after my knee since the spring. You have not either, but I expect that you were about to.|自開春到如今，這裡沒一個人問過老夫的膝蓋。你也沒問，不過老夫看你正要開口。",
    ],
    spyNo: [
      "Certainly not. I have never heard of you. If your lord wants Huang Zu, let him send somebody whom I have been told to remember.|不行。老夫從沒聽說過你。你家主公真要請黃祖，叫他派個老夫記得住的人來。",
      "@vslord:sunjian/sunce/sunquan Serve in a house where every one of them wants to shoot me? I am old, {who}. I am not confused.|到那一家去，讓他們一家老小排着隊射老夫？{who}，老夫是老了，還沒糊塗。",
      "@gold This would not pay my archers. ...I do not pay my archers. But it is the principle of the thing.|這點錢，還不夠給弓手發餉。……老夫是沒給他們發餉。可理是這麼個理。",
    ],
    spyTrap: [
      "Is THAT what was making the noise, {who}? I sent down for soup! Archers! ...And the soup!|鬧了半天，是你在響，{who}？老夫叫的是湯！弓手！……還有湯！",
    ],
    spyCaught: [
      "Take your hands off! I am a governor! I am here by mistake, and I shall be leaving by the front!|把手拿開！老夫是太守！走錯了門而已，老夫這就從正門出去！",
    ],
    spyCell: [
      "I must ask for a better cell, {lord}. The last person in this one has drawn boats all over the wall. I cannot abide boats.|{lord}，給老夫換間牢房。前頭住的那個，畫了滿牆的船。老夫最見不得船。",
      "@vslord:sunjian/sunce/sunquan You Suns always look at me like that, {lord}. One shoots at a family once or twice, and one never hears the end of it.|你們姓孫的，看老夫總是這副臉色。{lord}，不過射過你家一兩回，竟沒完沒了。",
    ],
    spyLetter: [
      "{lord}: I am leaving because nobody here listens. I would explain, but I have explained four times, and nobody was listening.|{lord}：老夫走了，因為這裡沒人聽老夫說話。緣故說過四遍，也沒人聽，就不說第五遍了。",
    ],
  },

  // ───────── Lianshi: nobody in particular, who counts the cups ─────────
  lianshi: {
    spyGo: [
      "I had better be the one to go, my lord. If you sent somebody important, {who} would have to stand up.|還是我去罷，主公。若派個要緊的人物，{who}還得起身相迎。",
    ],
    spyAsk: [
      "I am nobody in particular, {who}. That is how I came past your guards. But I have been asked to bring you something, and it is an offer.|我不是什麼要緊人，{who}，所以衛兵沒攔我。只是有人託我帶一樣東西來，是一句相請的話。",
      "@vs:sunquan You are still up. I told the kitchen that you would be. Eat this first, and then I have something serious to say.|您果然還沒睡，我同廚下就是這麼說的。先把這碗吃了，然後我有正經話要說。",
      "@vs:sunshangxiang You would have shot at anybody else, my lady, so they sent me. Would you unstring that, while we talk?|換了旁人，郡主早放箭了，所以他們才派我來。咱們說話，您先把弦卸了可好？",
      "@vs:daqiao I saw your lamp, my lady, and I thought that somebody ought to ask how you are, before anybody asked you for anything.|望見夫人的燈，我就想，在求夫人什麼之前，總該有人先問一聲：您還好麼？",
      "@vs:caiwenji,year>=207 They say that you walked home from the far north with nothing but your songs. I should like to walk you a little further.|聽說您從塞外一路走回來，隨身只有幾支曲子。我想陪您再多走一程。",
    ],
    spyHear: [
      "Softly, or you will wake the children. ...They are not mine. They came in with the last carts. Tell me quietly.|小聲些，別吵醒孩子。……不是我的，是隨前頭那批逃難的車來的。輕輕說罷。",
      "@with:sunquan There is somebody in this house who cannot sleep if he hears voices. Come out on the steps, and tell me there.|這屋裡有個人，一聽見說話聲便睡不着。到臺階上來，在那兒說。",
      "@there:sunquan Before you begin. Is he sleeping, over there? Has anyone thought to put the lamp where he cannot reach it? ...Go on.|先容我問一句，他在那邊睡得可好？有沒有人記得把燈擱遠些，叫他搆不着？……您說罷。",
      "@vslord:liubei From Lord Liu? I have fed a good many who walked behind him. They were very hungry, and they never blamed him. Go on.|您是劉使君的人？跟着他走的百姓，我給他們盛過不少飯。餓成那樣，也沒一個怨他。……您說。",
      "@vslord:caocao,year>=194 From Lord Cao? Then you came by the Xu road. Is anyone living along it yet? ...I only ask. My mother and I used to.|曹公那邊來的？那是走徐州那條道罷。沿途可又有人家了？……隨口問問。我和母親從前就住在那兒。",
    ],
    spyPitch: [
      "@!dread I look at a lord, {who}, and I ask whether he would stop his cart for a stranger. I have been the stranger. Mine stopped.|{who}，我看一位主公，只問他肯不肯為個生人停下車來。我當過那個生人。我家主公停了車。",
      "@unhappy You thank the girl who brings your tea, {who}. Nobody here thanks you. I notice such things. As a rule, I am the one with the tea.|{who}，丫頭給您端茶，您會道謝。這裡卻沒人謝過您。我留意得到，因為端茶的往往是我。",
      "@mate {friend} never says your name. There is only a little stop, just before it, like a stair that is not there. I thought you should know.|{friend}從不提您的名字。只是說到跟前，會頓一頓，像踩空了一級臺階。我想該叫您知道。",
      "@fall Everybody here has asked me for a place in the cart, {who}, for somebody else. There is one left. I have been keeping it.|這城裡，人人都來問我車上還有沒有座位，都是替別人問的。{who}，還剩一個，我一直替您留着。",
      "@treasure They were going to send {item} with a speech. I said that you had been standing all day, and would rather have it without.|他們本想送{item}時再附一篇話。我說，您站了一整天，不如只送東西，免了那篇話。",
      "@virtue I used to take water to my lord's prisoners, {who}. He told me to use the good cups, and not to say that it was he.|{who}，我給我家主公的俘虜送過水。他吩咐用好杯子盛，還囑我別說是他的意思。",
      "@with:sunquan There is somebody over there who writes every kindness down in a book, {who}, to be sure of returning it. He would begin a page for you.|那邊有個人，誰待他好，他都記在簿子上，怕忘了還。{who}，他準會替您也開一頁。",
    ],
    spyJoin: [
      "Then let me bank up the fire, and say where the rice is. One should not leave a house as though it had done one harm.|那容我先把火封好，再寫明米放在哪兒。離開一戶人家，不該走得像結了仇似的。",
      "@there:sunquan Never mind what they told you to say. Is he eating? ...I see. Then I am coming. Bring that lamp.|他們教您說什麼，都先別管。他肯吃飯麼？……我曉得了。那我這就走。把燈帶上。",
      "@unhappy They will not notice until nobody has lit the lamps. I think that is my reason, really. I had not said it aloud before.|要等到沒人點燈，他們才會發覺我不在。想來這便是緣故了。這話，我還是頭一回說出口。",
    ],
    spyNo: [
      "There is an old woman in this street whom nobody remembers but me, and she has her medicine at dawn. No. But thank you for asking me.|這條街上有位老婆婆，除了我沒人記得她。天一亮，她要吃藥。不了。難為您還想到我。",
      "@with:sunquan He says that he could manage very well without me. He says it while he is looking for his seal. No, {who}.|他說沒有我他也過得好好的。說這話時，他正滿屋子找自己的印。{who}，我不去。",
      "@treasure It is lovely. Give {item} to whoever has been holding your horse. That is the one who is cold tonight.|真好看。{item}就送給替您牽馬的那一位罷。今夜受凍的是人家。",
      "@again You have come twice now, and you are thinner than you were. Take some cakes for the road. It is still no.|您這是再度登門了，人也瘦了。帶幾塊餅路上吃。至於那件事，還是不成。",
      "@vslord:caocao I have seen what the roads look like after your lord has been along them, {who}. I was sweeping them. No.|貴主公的兵馬走過的路是什麼樣子，我見過，{who}。那路是我掃的。不去。",
    ],
    spyTrap: [
      "I counted the cups, {who}. I always do. There is one too many. ...Was it hot, at least?|我數了數杯子，{who}。我總要數一遍的。今夜多出一隻。……那碗湯，總還是熱的罷？",
    ],
    spyCaught: [
      "I shall walk by myself, thank you. You might hold the lamp, if you would like something to do.|多謝，我自己走。您若想找點事做，就替我掌着燈罷。",
    ],
    spyCell: [
      "Your guards have had no supper, {lord}, and I am in no hurry. I would rather be questioned by people who have eaten.|{lord}的衛士還沒吃晚飯呢。我不急。等他們吃過了，再來審我不遲。",
      "@vslord:caocao You have given me a cell with a window, Lord Cao. That was kind. The woman next to me has none. Might we change?|曹公給我一間有窗的牢房，多謝費心。隔壁那位大嫂那間沒有窗。可否讓我們換一換？",
    ],
    spyLetter: [
      "{lord}: the winter coats are counted and marked. I was happy here on a good many days. Nobody asked me, so I am writing it down.|{lord}：冬衣都點過數，寫了記號。我在這裡，有好些日子過得很快活。沒人問過，所以寫下來。",
    ],
    allyGo: [
      "Might the gift go in something plain, my lord? {who} ought to be able to say no without being ashamed of it.|主公，禮物可否用素淨些的匣子裝？{who}若想推辭，也不至於難為情。",
    ],
    allyAsk: [
      "My lord offers you an alliance, {who}. I was to say so at the end. But you looked worried, and it is good news.|{who}，我家主公願與您結盟。這話本該留到最後說，可我看您神色不安，想先叫您知道是好消息。",
      "@vs:liubei They say that you ask a caller whether he has eaten, Lord Liu, before you ask why he came. I have, thank you. So I may begin.|人說使君見了來客，先問吃過飯沒有，再問來意。多謝，我吃過了，這就說來意罷。",
      "@vs:dongzhuo You need not frown at me, Chancellor. I have carried soup to angrier men. My lord has sent you an offer, and it is a civil one.|相國不必瞪我。比您火氣更大的人，我也給他們端過湯。我家主公有句話相商，是客氣話。",
    ],
    allyPitch: [
      "I sit with the widows on our side, {who}. I am told that yours say the same things. They even use the same words.|我常陪我們這邊的寡婦坐坐，{who}。聽說您那邊的，說的也是一樣的話，連字眼都一樣。",
      "@near Along the border they marry one another, {who}, and they share a well. It is only the two of you who have not been told.|邊境上，兩家的人早就結了親，還共用一口井。{who}，只有您二位沒人告訴。",
      "@foe My lord is afraid of {foe}, {who}. He would not like me to have said it. I thought that one of us had better be the first.|{who}，我家主公怕{foe}。這話他不會願意我說的。只是我想，你我兩家，總得有一個先說出來。",
    ],
    allyFor: [
      "If you say yes to {who}, my lord, I can send four hundred of the wall guard home for the harvest. I have made out the list.|主公若應了{who}，我便能讓四百名守城的弟兄回家收秋。名冊已經抄好了。",
    ],
    allyAgainst: [
      "They did not thank the boy who took the horses, my lord. It is a small thing. But it is on small things that people practise.|來使沒向牽馬的孩子道一聲謝，主公。是件小事。可人的心性，都是在小事上練出來的。",
    ],
  },

  // ═════════ sent out, or on watch, in the chapters of the story ═════════

  // ───────── Lu Su: he gives things away ─────────
  lusu: {
    spyGo: [
      "I shall take {who} something to eat, my lord. I have never yet been murdered before the fish.|主公，我帶些酒菜去見{who}。還沒上魚就動手殺客的，我至今沒遇見過。",
    ],
    spyAsk: [
      "Lu Su, {who}. I give things away. It is a weakness of mine. Tonight I should like to give you a way out of here.|在下魯肅。{who}，我這人有個毛病，愛送東西。今夜想送你一條出路。",
      "@vs:zhuguang That is very fine rice of yours, Governor Zhu. We can see it from the river. It would be a pity if it ripened without you.|朱太守，你種的好稻子，我們在江上都望得見。等稻子熟了，你卻不在，那多可惜。",
      "@vs:manchong You sat down on the ground with Xu Huang one night, and he got up yours. I have come to see how it feels from the other mat.|當年你夜訪徐晃，坐着談了一席話，他便跟你走了。今夜你我換換位子，如何？",
    ],
    spyPitch: [
      "@lord:sunquan I once gave half my rice to a stranger at the gate, {who}, and he was Zhou Yu. I have believed in strangers at the gate ever since.|當年有個生人登門借糧，我分了他一半，他便是周瑜。{who}，從此我最信登門的生人。你也信一回。",
      "@gold I ought to speak of my lord's high regard for you, {who}. Really it is only that I cannot bear to see anybody so badly paid.|照理，該說一番主公如何敬重你的話，{who}。其實不過是我見不得有人本事這樣好，俸祿這樣薄。",
      "@unhappy You have been counting on your fingers since I came in, {who}. Years, is it? Mine never made me count.|我進門到現在，你一直在掐指頭，{who}。算的是年頭罷？在我家主公那裡，我從沒算過。",
    ],
    spyCaught: [
      "Quite right, quite right. Only, would somebody tell Ziming? He will have to do the worrying now. It has always been my part.|應當的，應當的。只勞哪位告訴子明一聲：往後該他操心了。這差事，一向是我的。",
    ],
    spyTrap: [
      "{who}! You might have knocked. I would have laid a place for you. ...I have laid one. The guards will show you where.|是{who}！怎麼不敲門呢？我也好替你擺副碗筷。……已經擺了。衛士會帶你去的。",
      "@vslord:liubei And I go about telling everybody that we are allies, {who}! You do make it hard for me. Gently, there. This is a friend.|{who}，我天天逢人便說兩家是盟友，你這不是叫我為難麼！……手輕些，這是朋友。",
    ],
  },

  // ───────── Zhang Zhao: he disapproves, in good order ─────────
  zhangzhao: {
    spyGo: [
      "I disapprove of this, my lord. I shall go myself, so that {who} may at least hear it said in proper sentences.|此事老臣不贊成。老臣親自去，至少叫{who}聽到幾句合體統的話。",
    ],
    spyAsk: [
      "You may stay seated, {who}. I am an old man, and I have climbed your stairs in the dark to tell you that you are making a mistake.|{who}，你坐着罷。老夫這把年紀，摸黑爬上你這樓來，就為告訴你：你錯了。",
      "@vslord:caocao I once told my lord to yield to yours, {who}. I have been reproached for it ever since. I was wrong. I shall not say so twice.|老夫勸過自家主公降你家主公，{who}，至今還受人埋怨。是老夫錯了。這話，老夫不說第二遍。",
    ],
    spyPitch: [
      "My lord shouts at me, and slams the door, and in the morning he comes and asks me what I think. Does yours do the last part, {who}?|我家主公同老夫吵，摔門而去，第二天一早又來問老夫的意思。{who}，你家主公，可有這後半截？",
      "@unhappy You have sent up three memorials, {who}, and they were sound. There was a wrong character in the last. Nobody there noticed even that.|你上過三道書，{who}，道理都對。末一道寫錯了一個字。那邊竟連這個，也沒有人看出來。",
      "@great I have scolded that young man since he was eighteen, {who}. I do not take such trouble over people who are not worth it.|那位主公，老夫從他十八歲罵到如今。{who}，不值得的人，老夫是不費這個力氣的。",
    ],
    spyCaught: [
      "Take your hand off my sleeve, young man. There is a form for this. You read me the charge first, and then you take the sleeve.|年輕人，把手從老夫袖子上拿開。拿人有拿人的禮數：先宣罪狀，後扯袖子。",
    ],
  },

  // ───────── Ling Tong: his father's company, and the man who sits at the other end of the table ─────────
  lingtong: {
    spyGo: [
      "I shall go by myself, my lord. My three hundred count heads, and I do not want them to worry. Tell them that I am with {who}.|我一個人去，主公。我那三百弟兄愛點人頭，別叫他們擔心。就說我在{who}那兒。",
    ],
    spyAsk: [
      "I do not talk much, {who}. I could just sit here for a while. ...You could come over to us. That is what I was sent to say.|我話不多，{who}。要不，我先坐一會兒。……你可以到我們那邊去。他們叫我來，說的就是這個。",
      "@vs:lidian You eat beside a man who rode with Lu Bu, after what became of your uncle, Li Dian. I know about dinners like that. May I sit?|李典，你叔父死在呂布的人手裡，你卻與呂布的舊將同席吃飯。那種飯，我也吃着。我能坐下麼？",
    ],
    spyPitch: [
      "I was fifteen when they gave me my father's men, and nobody laughed. I kept waiting for it. Nobody ever has, {who}.|我十五歲接下我爹的兵，沒有一個人笑我。我一直等着有人笑。{who}，等到今日也沒有。",
      "@with:ganning Nobody there will tell you to forgive anybody, {who}. I dine with the man who shot my father. They seat us at opposite ends.|那邊沒人會勸你原諒誰，{who}。射死我爹的人，我天天與他同席。他們只是讓我倆各坐一頭。",
      "@year>=216 When I came up out of the river he was still on the bank. They had all told him to ride. That is what I know about lords, {who}.|那日我從河裡爬上來，他還站在岸上，人人都勸他先走。{who}，說到主公，我只知道這一件事。",
    ],
    spyCaught: [
      "All right. ...I have been in deeper water than this. You need not hold the arm. I am not going to run and leave the horse.|好罷。……比這更深的水，我也蹚過。胳膊不用抓着。馬還在這兒，我不會丟下牠跑。",
    ],
  },

  // ───────── Cheng Pu: three lords of one family ─────────
  chengpu: {
    spyGo: [
      "I have served three of your family, my lord, and this is the first time that any of you has sent me in by a window. Where is {who}?|老臣事奉過府上三位主公，叫老臣鑽窗戶的，您還是頭一位。{who}住哪一間？",
    ],
    spyAsk: [
      "I have no tricks, {who}. I have a bad knee, a true word, and about as long as it takes your sentry to walk round.|老夫不會使詐，{who}。只有一條壞腿，一句實話，還有你那哨兵繞城一圈的工夫。",
      "@vs:zhangliao You rode behind Lu Bu when we fought him before Luoyang, General Zhang. You were a boy, and I was across the field. We are few now.|當年洛陽城外，將軍還是少年，騎馬跟在呂布身後，老夫就在對面陣中。還記得那日的人，不多了。",
    ],
    spyPitch: [
      "@lord:sunquan I was rude to Zhou Yu for a year, {who}, and he never answered me back. In the end I was ashamed. One improves, over there.|老夫曾給了周瑜一整年的臉色，{who}，他一句也不計較，到頭來是老夫羞愧。在我們那邊，人會長進的。",
      "@unhappy How many winters have you given them, {who}? And who is it that sits above you? ...Yes. Mine at least was worth moving down for.|{who}，你給他們賣了多少年命？如今坐你上首的是誰？……是了。當年坐老夫上首的，至少值得老夫讓座。",
    ],
    spyCaught: [
      "Steady. My spear is with the horse, and somebody must dry it. See to that, and then you may do as you like with me.|慢來。老夫的矛還在馬上，得有人擦乾。先把這事辦了，老夫隨你們處置。",
    ],
  },

  // ───────── Jiang Qin: a river pirate who took up reading ─────────
  jiangqin: {
    spyGo: [
      "@with:zhoutai If you sent Zhou Tai, my lord, he would have twelve new wounds before he got to {who}. I'll go. I am the one who looks for the key.|主公若派周泰，還沒見着{who}，身上先添十二處傷。還是我去罷，我是會找鑰匙的那個。",
    ],
    spyAsk: [
      "I used to come into houses this way for a living, {who}. It is the first time that I have brought anything in.|{who}，我從前靠這樣進人家的門過活。往裡頭帶東西，這還是頭一回。",
      "@vs:zangba You were robbing a hill while I was robbing a river, Zang Ba. Then somebody asked each of us in to dinner. How is yours?|臧霸，你在山上做買賣的時候，我在江上做。後來各有人請我們進門吃飯。你那一家，飯菜如何？",
    ],
    spyPitch: [
      "My lord looked in at my house once, and saw my wife's homespun. Next day there was silk for all of us, and no word sent with it.|主公有一回到我家，看見拙荊穿的是粗布。第二天，全家的綢緞都送到了，一句話也沒附。",
      "@unhappy When they first sat me down among them, {who}, I hid my hands. They've had you standing by the door for years, and called it trust.|{who}，頭一回被請入席，我把兩隻手都藏在袖裡。他們叫你在門邊站了這些年，倒說是信得過你。",
    ],
    spyCaught: [
      "Ten years ago I should have been out of that window before you drew. It is all this reading. It makes a man stop and think.|早十年，你刀還沒拔，我就從窗口出去了。都怪讀書。書一讀，人遇事就要先想一想。",
    ],
  },

  // ───────── Dong Xi: large, and brief ─────────
  dongxi: {
    spyGo: [
      "I shall ask {who}. If it is no, I shall ask again, slower.|我去問{who}。要是不肯，我再問一遍，說慢些。",
    ],
    spyAsk: [
      "You are coming with me, {who}. ...No. I was told to ask. Are you coming with me?|{who}，跟我走。……不對，他們叫我用問的。{who}，你跟不跟我走？",
      "@vs:yuejin You are the short one who is always first over a wall. I am the tall one. Come over this wall. I'll give you a leg up.|你就是那個矮個子，回回頭一個上牆。我是高個子那個。今夜翻這道牆罷，我托你一把。",
    ],
    spyPitch: [
      "They gave me three reasons to tell you. I have forgotten two. The other one is: it is good there.|他們教了我三條道理，忘了兩條。剩下那條是：那邊好。",
      "@gold This is for you. I carried it in one hand. They tell me that most people want the cart.|這個給你。我一隻手拎來的。聽說旁人得用車拉。",
    ],
    spyCaught: [
      "They said: quietly. So I am coming quietly. ...Who is going to carry the door?|他們囑咐過，別出聲。所以我不出聲，跟你們走。……這扇門板，誰來扛？",
    ],
  },

  // ───────── Xu Sheng: two hundred men, and towers of cloth ─────────
  xusheng: {
    spyGo: [
      "@lord:sunquan Two hundred men were enough for a whole fleet of Huang Zu's, my lord. For {who} I shall not need the two hundred.|當年擋黃祖那支水軍，兩百人就夠了。見{who}一個，這兩百人也不必帶，主公。",
    ],
    spyAsk: [
      "Your wall has eleven towers, {who}, and three of them are painted cloth. If I had come to fight, I would not have mentioned it.|{who}，你城上十一座望樓，有三座是布畫的。我若是來打仗的，就不會說破了。",
      "@vs:zhuling Your lord sent Yu Jin with thirty riders to take your camp from you, General Zhu, and you gave it up. I should have liked to be asked why.|朱將軍，貴主公遣于禁帶三十騎，便收了你的兵營，你一聲不響交了。換了我，倒盼有人問一句。",
    ],
    spyPitch: [
      "They gave me two hundred men, and a town that everybody else had handed back. My lord never asked why I was still there. He sent rice.|當年給我二百人，一座旁人都不肯守的城。主公從沒問我怎麼還守着，只管送糧來。",
      "@unhappy They will give you the next wall that is falling down, {who}, and then blame you for the dust.|下一道快塌的牆，他們還會派你去守，{who}。塌了，再怪你揚起了灰。",
    ],
    spyCaught: [
      "The sentry by the well is the one who saw me. He never looked away once. You ought to pay him more than you do.|看見我的，是井邊那個哨兵，他一眼也沒挪開過。該給他加餉。",
    ],
    spyTrap: [
      "The wall that you climbed was real, {who}. The gap beside it was not. I left it there for somebody like you.|你翻的那道牆是真的，{who}。旁邊那個缺口是假的，專給你這樣的人留的。",
    ],
    allyGo: [
      "I had rather be sent to fight {who}, my lord. ...I shall go. And I shall keep my face still.|末將寧願是去跟{who}打仗，主公。……我去便是。臉上也不會露出什麼來。",
    ],
    allyAsk: [
      "I have come without an army, {who}. It is easier to hear me that way. My lord offers you peace, and I am here to carry it.|{who}，這回我沒帶兵來，說話也聽得清楚些。我主願與貴國修好，差我送這句話。",
      "@vs:caopi When your envoy would not get down from his carriage at our gate, I wept, and out loud. My lord sent me all the same. He means it.|當日貴使到我國門前，不肯下車，我當眾哭出聲來。主公偏偏還是差了我來。可見是真心。",
    ],
    allyPitch: [
      "Reckon what it would cost you to take our bank of the river, {who}. I have spent my life putting up the price. Peace is cheaper.|{who}不妨算算，拿下我們這邊江岸要折多少人馬。這價錢，我抬了一輩子。還是和好便宜些。",
      "@foe I have enough wall for one enemy, {who}, and so have you. If {foe} comes at either of us while we are at it, there will not be enough.|{who}，你我的牆，各擋得住一家。兩家正打着，{foe}再來，誰的牆也不夠用。",
    ],
  },

  // ───────── Ding Feng: three knives, and not many words ─────────
  dingfeng: {
    spyGo: [
      "I'll take just the one knife, my lord. It's a friendly visit. {who} won't mind one.|我只帶一把刀去，主公。是去做客的。一把，{who}不會見怪。",
    ],
    spyAsk: [
      "It's a foul night, {who}. That's why nobody saw me. Come over to us. We could be gone before they finish their wine.|{who}，外頭天氣壞，所以沒人看見我。跟我們走罷。他們那壺酒喝完之前，咱們就出城了。",
      "@vs:caozhen You learned to fight by hunting tigers, they say. I learned by being cold. Come and learn it our way, General Cao.|聽說曹將軍的本事是打老虎練的，我的本事是挨凍練的。過來，跟我們練練這一路。",
    ],
    spyPitch: [
      "I came up from the ranks, {who}. With us they look at what you did, and write it down, and pay you. I never found out what else one wants.|我是小卒出身，{who}。在我們那邊，你立了什麼功，有人看，有人記，有人賞。別的我也想不出還要什麼。",
      "@unhappy A man gets perhaps three days in his life to make his name, {who}. They have you counting sacks on yours.|{who}，一個人一輩子，能成名的日子也就那麼兩三天。他們卻叫你在那幾天裡數麻袋。",
    ],
    spyCaught: [
      "Careful. There's another knife in the boot. Somebody always cuts himself on it, and then they blame me.|當心，靴筒裡還有一把。每回都有人割着手，末了還怪我。",
    ],
    spyTrap: [
      "I was warm, {who}. I was in bed. Now I'm neither. So let's not make this long.|我本來暖暖和和的，{who}，躺在被窩裡。如今兩樣都沒了。所以，咱們快着點。",
    ],
    allyGo: [
      "I'll learn the words on the road, my lord. How many of them are there? ...Does {who} know that I'm not good at it?|那套話我路上背，主公。一共多少句？……{who}知不知道我不會說話？",
    ],
    allyAsk: [
      "My lord wants an alliance, {who}. There was more. It was about lips, and teeth, and being cold. ...He wants an alliance.|{who}，我主公想結盟。本來還有一段，說什麼嘴唇，牙齒，會冷。……總之，他想結盟。",
    ],
    allyPitch: [
      "I've fought your people hand to hand, {who}, and they don't run. I'd sooner have them on my left than in front. Is that polite enough?|{who}，我跟你的人貼身打過，他們不跑。我寧願他們在我左邊，不願在我對面。這麼說，夠客氣了罷？",
    ],
  },

  // ───────── Zhuge Jin: a long face, and a clever brother on the other side ─────────
  zhugejin: {
    spyGo: [
      "I shall not argue with {who}, my lord. I never do. I shall talk of something else, until we find that we agree.|臣不同{who}爭辯，主公，臣從不與人爭辯。只聊些別的，聊着聊着，便聊到一處去了。",
    ],
    spyAsk: [
      "The last time I tried this, {who}, it was on my own brother, and by the end he had very nearly talked me over. So I come without much hope.|上回我這樣勸人，{who}，勸的是舍弟，末了險些反被他勸走。所以今夜，我不敢存太大指望。",
      "@vs:sunguan You are a Sun as well, General. My lord says that he cannot be a cousin to everyone of the name, but he would like to be one to you.|聽說將軍也姓孫。我家主公說，天下姓孫的，他攀不過來。不過將軍這門親，他倒想攀一攀。",
    ],
    spyPitch: [
      "Every month somebody tells my lord that I must be in league with my brother. He says that he had as soon doubt himself. Would yours, {who}?|月月都有人說我與舍弟暗通。我家主公說，疑子瑜，不如疑他自己。{who}，換了你家主公，肯這麼說麼？",
      "@mate {friend} asked me not to say who was behind this. I have such an honest face, {who}, that I thought you had better hear it at once.|{friend}囑我別說是誰的主意。可我這張臉藏不住事，{who}，不如一進門就告訴你。",
    ],
    spyCaught: [
      "Of course. You are only doing what you ought. If they want a likeness of me, tell them to begin at the chin, and to bring more paper.|自然，自然，你也是盡職。若要畫我的影圖，叫畫師先從下巴畫起，多備幾張紙。",
    ],
    spyTrap: [
      "I had so much rather have come in later, {who}, when you had gone. But I was told that you were here, and now I have seen you.|{who}，我真寧願晚來一步，等你走了再說。可人家報了你在這裡，如今我又看見了。",
      "@vslord:liubei Is my brother well? ...No, do not answer. This is business now. I am so sorry, {who}. The guards are behind you.|舍弟可好？……不，別答，眼下是公事。對不住了，{who}，衛士就在你身後。",
    ],
  },

  // ───────── Pan Zhang: he will pay when he is rich ─────────
  panzhang: {
    spyGo: [
      "What becomes of the present, my lord, if {who} says no? ...I only ask. Somebody would have to look after it.|{who}要是不肯收，主公，那份禮歸誰？……我就問問。總得有個人保管。",
    ],
    spyAsk: [
      "Buy me a drink, {who}, or I'll buy you one. ...No, you had better buy it. And then there's a thing that I have to ask you.|{who}，請我喝一杯，要不我請你。……還是你請罷。喝完了，我有件事要問你。",
      "@vs:xieqi That granary of yours, Xie Qi. Whose is it, when all's said? I mean, if you left tonight, and forgot to lock it?|謝奇，你管的那座糧倉，說到底算誰的？我是說，萬一你今夜走了，又忘了上鎖呢？",
    ],
    spyPitch: [
      "I owed every wine shop in the district, {who}, and my lord laughed, and gave me men to lead. Has anybody ever laid a bet like that on you?|當年滿街酒肆我都欠着錢，{who}，主公聽了大笑，還給我兵帶。可有人在你身上下過這樣的注？",
      "@gold It's all there. I counted it three times on the way, in the dark, by myself. ...It's nearly all there.|一兩不少。路上黑燈瞎火，就我一個人，我數了三遍。……差不多一兩不少。",
    ],
    spyCaught: [
      "Half of what's in the bag for each of you, and I was never here. ...Captain, you've the look of a man with debts.|袋裡的東西，你們一人一半，就當沒見過我。……這位隊長，我看你也是個欠着債的人。",
    ],
    spyTrap: [
      "Stay where you are, {who}. First the purse, then the boots, then the hands. They tell me that's the wrong order. It works.|別動，{who}。先交錢袋，再脫靴子，然後綁手。人家說次序錯了，可我覺得好使。",
    ],
    allyGo: [
      "What sort of horses does {who} keep? I only ask, my lord, so as to know what to admire.|{who}養的都是什麼馬？我就問問，主公，到了那兒，也好知道該誇哪一匹。",
    ],
    allyAsk: [
      "Pan Zhang, {who}. My lord says: friends. And friends don't go through each other's baggage on the way out, do they?|在下潘璋。{who}，我主公說，交個朋友。既是朋友，出門時就不翻人家行李了罷？",
    ],
    allyPitch: [
      "War's dear, {who}. I should know. I'm the one who has to find the horses. Let's both keep what we have, and go and look at other people's.|{who}，打仗費錢。我最清楚，馬都是我去弄的。不如各守各的，要拿，咱們一道去拿別人的。",
    ],
  },

  // ───────── Zhu Ran: the drum, every morning ─────────
  zhuran: {
    spyGo: [
      "I shall be back for the morning drum, my lord. If {who} keeps me, have somebody else beat it. Nobody need know.|早鼓之前我便回來。若叫{who}留住了，主公找個人替我擂鼓就是，不必聲張。",
    ],
    spyAsk: [
      "You change your guard at the same moment every night, {who}. I like that in a man. We should get on. Come and see.|{who}，你這裡換崗，夜夜都是同一時刻。我就喜歡這樣的人。咱們合得來，過來看看罷。",
      "@vs:zhuling/zhuguang You are a Zhu, General, and so am I. It is not much of a reason. I mention it first, and I shall go through the rest in order.|將軍姓朱，我也姓朱。這算不上什麼理由，先提一句。其餘的，我按次序說。",
    ],
    spyPitch: [
      "I learned to write at the same desk as my lord, {who}. He copied from me, and owned up to it. I have never needed to know more.|{who}，我跟我家主公同一張書案上學的字。他抄我的，抄完自己認了。別的，我就不必再打聽了。",
      "@unhappy When did your pay last come, {who}? Ours comes on the first of the month. It is not exciting. You would be surprised how one enjoys it.|{who}，你上回領餉是幾時？我們是每月初一。沒什麼稀奇的。可你不知道，那滋味有多好。",
    ],
    spyCaught: [
      "What hour is it? ...Then they are beating the drum at home about now. Good.|什麼時辰了？……那家裡這會兒該擂鼓了。好。",
    ],
    spyTrap: [
      "I walk down this passage at this hour every night, {who}. You might have asked anybody.|這條廊子，我夜夜這個時辰走一趟，{who}。隨便問誰，誰都會告訴你。",
    ],
    allyGo: [
      "Is there a form of words for it, my lord? Then I shall say that. If {who} does not hear, I shall say it again.|主公，可有現成的說辭？有，我就照着說。{who}若沒聽清，我再照着說一遍。",
    ],
    allyAsk: [
      "My lord offers {who} an alliance. He has thought about it every day for a month, at the same hour. So you see that it is not a whim.|我主願與{who}結盟。這事他想了一個月，天天都在同一時辰想。可見不是一時興起。",
    ],
    allyPitch: [
      "We shall be there tomorrow, {who}, and the day after, the same as today. How many of your friends can promise you that?|明日我們還在，後日也還在，跟今日一樣。{who}的朋友裡，有幾個敢這麼說？",
      "@near I have looked at your camp every morning for years, {who}. If it were not there I should wonder what was wrong. Let us leave it so.|{who}，你那座營盤，我天天早上都要看一眼。哪天不見了，我反倒要擔心。不如就這樣放着。",
    ],
  },

  // ───────── Sun Huan: the youngest of the name ─────────
  sunhuan: {
    spyGo: [
      "I am the youngest, my lord, so nobody will think that I matter. I have been practising how to look lost. {who} may even help me.|我年紀最小，主公，誰也不會當我是要緊人。迷路的樣子我都練好了，說不定{who}還會來領我。",
    ],
    spyAsk: [
      "I am Sun Huan, {who}. Yes, one of those. I thought that if you meant to refuse us, you might like to have one of the family to refuse.|在下孫桓。……不錯，正是那個孫家。我想，{who}若要回絕，不如當面回絕一個姓孫的。",
    ],
    spyPitch: [
      "There are a great many of us, {who}, and we quarrel over dinner. But if one is in trouble, they all put down their chopsticks.|我們家人多，{who}，飯桌上總吵。可只要有一個出了事，滿桌人都會放下筷子。",
      "@year>=222 I was shut in at Yidao, {who}, and they sent me word to wait, and not to be afraid. It was true. I can only tell you what I know.|我被圍在夷道時，{who}，他們只捎來一句：且等着，不必怕。後來果然如此。我只說我自己經過的。",
    ],
    spyCaught: [
      "If you are writing to my family, would you say that I was caught going forward?|若要寫信給我家裡，可否寫明，我是往前走的時候被捉的？",
    ],
    spyTrap: [
      "I shut this gate myself tonight, {who}, and you are on the wrong side of it. It shuts very well. I had just been admiring it.|今夜這門是我親手關的，{who}，偏偏把你關在了裡頭。這門關得真嚴，我方才還在得意呢。",
    ],
    allyGo: [
      "Tell me which parts of the letter are true, my lord. I should like to be looking at {who} when I say those.|主公，請告訴我信裡哪幾句是真話。說到那幾句時，我想看着{who}說。",
    ],
    allyAsk: [
      "My lord might have sent you an older man, {who}. He sent one with his own name, so that you would know whom to blame.|{who}，我主本可派個年長的來。他派了個同姓的，日後若有差池，您也知道該找誰。",
      "@vs:caopi Your father looked at our ships once, and wished for a son like my lord. ...I am so sorry. I shall begin again.|當年令尊望見我軍船隊，曾說，生子當如孫……啊，失言了。容我從頭說起。",
    ],
    allyPitch: [
      "I am five and twenty, {who}. If I am lucky I shall keep this border for forty years. I should like to begin with something that lasts.|我今年二十五，{who}。運氣好，這條邊界我要守四十年。我想拿件長久的事來開個頭。",
    ],
  },

  // ───────── Han Dang: by the door, listening ─────────
  handang: {
    spyGo: [
      "I'll listen at the door first, my lord. One learns nearly everything at the door. Then I'll see {who}.|我先在門外聽聽，主公。站在門外，十成能聽出九成。聽完了，再見{who}。",
    ],
    spyAsk: [
      "No lamp, please, {who}. It makes a mark of us both. ...I am from over the river. We should like to have you.|別點燈，{who}，點了咱倆就是活靶子。……我從江那邊來。我們想請你過去。",
      "@vs:zhangliao You're from the north, General. So am I, from Liaoxi. In thirty years I've had nobody to talk to about snow.|將軍是北地人。我也是，遼西來的。三十年了，沒人能同我說說雪。",
    ],
    spyPitch: [
      "I have kept the door for three lords of that house, {who}. Not one of them ever went out by the back.|那一家三代主公，門都是我守的，{who}。沒有哪一位，從後門走過。",
      "@unhappy That bow of yours still has last year's string on it, {who}. Nobody who is looked after lets the string go.|{who}，你那張弓，掛的還是去年的弦。有人看重的人，不會由着弦朽掉。",
    ],
    spyCaught: [
      "Fourteen steps, one dog, and a loose tile. It was the tile.|十四級臺階，一條狗，一片鬆瓦。壞在那片瓦上。",
    ],
    spyTrap: [
      "Your left foot drags a little, {who}. I have been listening to it since you passed the stables.|你左腳有點拖，{who}。你一過馬廄，我就聽着了。",
    ],
    allyGo: [
      "I don't talk, my lord. {who} will have to do it. They tell you a good deal more that way.|我不愛說話，主公。那就只好讓{who}說。這樣，反倒聽得多些。",
    ],
    allyAsk: [
      "My lord asks {who} for an alliance. ...I'll wait.|我主想與{who}結盟。……我等着。",
    ],
    allyPitch: [
      "I have stood across from your pickets for years, {who}. Some of them have gone grey. So have I. Nobody has gained a field by it.|跟你們的哨兵，我對面站了好些年，{who}。他們有的頭髮白了，我也白了。誰也沒多佔一塊田。",
    ],
  },

  // ───────── on watch in the gorges ─────────
  liyi: {
    spyTrap: [
      "This passage is one man wide, {who}, and I am the man. You might have asked about that.|這條過道只容一個人，{who}。那個人就是我。你來之前該打聽打聽的。",
    ],
  },
  xiejing: {
    spyTrap: [
      "Is there only one of you, {who}? I have told them ten. You will not mind if we say that there were ten?|就你一個，{who}？我都跟他們說有十個了。要不，咱們就說是十個，你不介意罷？",
    ],
  },
};
