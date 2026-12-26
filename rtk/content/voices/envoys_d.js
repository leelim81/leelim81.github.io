// What the officers of Wu and of Jing say on an errand to another house (js/envoys.js, docs/VOICES.md): the same officers
// as in voices_d.js. Those who are only sent out in a story chapter have the words that chapter needs.
export default {
  // ───────── Huang Gai: he carried firewood for a living, and once let himself be beaten for a lie ─────────
  huanggai: {
    spyGo: [
      "I shall go to {who} as a woodcutter, my lord. I was one. Nobody looks twice at an old man under a load of sticks.|老夫扮個樵夫去見{who}。本就是樵夫出身，背捆柴的老頭子，誰也懶得看一眼。",
      "@there:caocao,year>=209 I lied to Cao Cao once, and he believed me, and lost his fleet. Now I go to tell one of his people the truth. That is harder.|上回老夫詐降，曹操信了，賠了一支水師。這回去見曹營的人，說的是真話，只怕反倒沒人信。",
    ],
    spyAsk: [
      "Take the firewood first, {who}. It is a cold night, and I carried it up all your stairs. Then I have a thing to ask you.|{who}，先把柴接過去。夜裡冷，老夫是一級一級扛上來的。接了柴，老夫有話問你。",
      "@vs:zhangliao,year>=209 You put an arrow in this shoulder at Red Cliffs, General Zhang. It aches when it rains. I have come to talk, all the same.|張將軍，赤壁那一箭，至今還在老夫肩上，逢雨便疼。疼歸疼，老夫還是來同你說說話。",
      "@vs:zhouyu,year>=209 Gongjin, you had me beaten in front of the whole camp, to deceive Cao Cao. You owe me for that. So sit, and hear me out.|公瑾，當年為了騙曹操，你當眾打了老夫五十軍棍。你坐下聽老夫把話說完，這筆帳就免了。",
      "@vs:sunce/sunquan/sunshangxiang Do not shout. It is only old Huang. I carried you over a ford once, and you were sick down my back.|別嚷，是老黃蓋。當年老夫背你過河，你還吐了老夫一背。",
      "@with:lusu Lu Su taught me a fine speech, and I lost it climbing your wall. The short of it is: come and eat with us instead.|魯子敬教了老夫一套話，翻牆時全忘了。說到底就一句：過來，跟我們一鍋吃飯。",
    ],
    spyHear: [
      "Over my wall, at this hour, to talk to a man with white hair? You are very brave, or you have the wrong room.|三更半夜翻牆，就為找個白頭老漢說話？你是膽子大，還是走錯了房？",
      "@lord:sunjian I have followed Sun Jian since he had one boat, {who}. Say your piece. I shall listen, as one listens to rain on a roof.|孫將軍只有一條船的時候，老夫就跟着他了。{who}，你說你的，老夫只當是聽雨。",
      "@vslord:caocao From Cao Cao? Sit there, where I can see your hands. He is the one man alive who thinks of more tricks than we do.|曹操那兒來的？坐那邊，手放在老夫看得見的地方。論花樣，天下也只有他比我們多。",
      "@there:zhouyu So Zhou Yu is on your side. Then there is a second plan hidden under this one. With that boy there always is. ...Well?|周公瑾在你們那邊。那這話底下必定還藏着一計，那小子向來如此。……說罷。",
      "@vslord:sunjian/sunce/sunquan From home, are you? Do not tell me how they are. Tell me what you came for, and then tell me how they are.|從老家來的？先別說他們可好。先說你來做什麼，然後再說他們可好。",
    ],
    spyPitch: [
      "I have served men who beat you and men who feed you, {who}. Mine feeds. A soldier need know no more than that.|{who}，老夫跟過打人的上官，也跟過管飯的。我家主公管飯。當兵的，知道這個就夠了。",
      "@unhappy Your men's shoes have holes in them, and nobody has seen to it. A lord who valued you would not allow it. Mine does not.|你弟兄的鞋都破了，也沒人管。你家主公若看重你，斷不會如此。我家主公就不會。",
      "@gold It is only gold. But count the dark huts in your lines tonight, and think what this would buy in oil and meat.|不過是金子。可你去數數，今夜營裡有幾間棚子沒點燈。這點金子能換多少油、多少肉？",
      "@fall Your lord's house is on fire, {who}, and one more bucket will not save it. You have done enough. Come out before the roof falls.|你家主公這座屋子已經燒着了，{who}，再提一桶水也救不回來。你盡力了。趁屋頂沒塌，走罷。",
      "@mate {friend} sits at my fire of an evening, and leaves a place on the bench. I asked who it was for. So I came.|{friend}每晚到老夫火邊來坐，長凳上總留個空位。老夫問是留給誰的，所以就來了。",
      "@great My lord walks the lines before he eats. I do not say that it wins wars, {who}. I say that nobody has ever left him over it.|我家主公總要先巡了營才吃飯。{who}，老夫不敢說這能打勝仗，只是從沒有人為這事離開他。",
      "@lord:sunjian Our cart was stuck in the mud, {who}, and my lord was the first one down to push it. That is why I followed him. He still gets down.|當年車陷在泥裡，頭一個跳下來推的便是我家主公，老夫這才跟定了他。{who}，他至今還是頭一個下車。",
    ],
    spyJoin: [
      "At my age one does not change lords lightly. But yours sent somebody by night to ask for an old man. Very well. I am coming.|老夫這把年紀，本不該再換主。可你家主公肯派人連夜來請一個老頭子，這份情，老夫領了。走罷。",
      "@vslord:caocao,year>=209 I pretended to go over to Cao Cao once, and burned his fleet. This time I mean it. Tell him so. ...He will never believe it.|告訴曹操，老夫這回是真降。……算了，上回詐降，燒了他一支水師，他哪裡肯信。先走再說。",
      "@!lord:sunjian/sunce/sunquan,vslord:sunjian/sunce/sunquan You might have said that it was the Suns who were asking, and saved your breath. I know that road in the dark.|早說是孫家來請，就省得你費這番口舌。那條路，老夫摸黑也認得。",
      "@lord:sunjian Yes. I never thought that I would leave him. My whip shall stay on his table. ...Walk in front. I want nobody to see my face.|走罷。老夫從沒想過有離開他的一天。這條鐵鞭，留在他案上。……你走前頭，別回頭看老夫的臉。",
    ],
    spyNo: [
      "A young man who changes sides has his reasons. An old one is only tired. I am not tired yet, {who}. Mind the third stair.|年輕人換主，總有緣故。老頭子換主，只是累了。老夫還沒累，{who}。第三級樓梯，當心。",
      "@lord:sunjian No. There were four of us behind Sun Jian when he began, and I was one. Nobody gets up early from a table like that.|不去。孫將軍起兵時，身後有四個人：程普、韓當、祖茂，還有老夫。這樣的席，哪有先離的道理。",
      "@vslord:caocao,year>=209 Cao Cao took me at my word once, and it cost him a fleet. Go home, {who}, before I am tempted to say yes.|曹操信過老夫一回，賠了一支水師。{who}，趁老夫還沒動心答應你，快回去罷。",
      "@gold No. I used to get one copper for a load of wood. If you pay this much gold, I know what sort of load you want carried.|不去。老夫當年背一捆柴，得一文錢。你給這麼多金子，要背的是什麼，老夫心裡有數。",
      "@there:zhouyu,year>=209 No. When Zhou Yu last had a plan for me, he gave me fifty strokes in front of the whole camp. It was a good plan. Once is enough.|不去。上回跟周公瑾合計，老夫當眾挨了五十軍棍。計是好計，一回就夠了。",
      "@with:sunce/sunquan/sunshangxiang No. I promised their father that I would see those children grown. They are grown, but nobody has told me to stop.|不去。老夫答應過他們父親，要看着那幾個孩子長大。如今都長大了，可也沒人叫老夫罷手。",
    ],
    spyTrap: [
      "I split wood at this hour, {who}, and I heard you from the yard. You are caught. Put down that lamp, before you set fire to something.|老夫愛在這時辰劈柴，{who}，你一進院子我就聽見了。跑不掉了。把燈放下，別燒了屋子。",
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
      "{lord}: I am old, and I want to see one more war won. I have gone to {their}. The men knew nothing. Blame only me. Huang Gai.|{lord}：老夫老了，還想再打一場勝仗，投{their}去了。弟兄們不知情，只怪老夫。黃蓋。",
      "@lord:sunjian My lord: they will tell you that I was bought. Let them. It is a better story than an old man who could not bear to say it to you.|主公：旁人會說老夫是叫人買去的。由他們說罷，總好過說老夫當面開不了口。",
    ],
    allyGo: [
      "I have no fine words, my lord. That is why {who} may listen. Nobody suspects a man who cannot find the end of his sentence.|老夫不會說漂亮話，主公。{who}或許倒肯聽。話都說不圓的人，誰會疑心？",
    ],
    allyAsk: [
      "One man cannot carry a roof beam, {who}. Two can, and they need not even like each other. My lord asks you to take the other end.|{who}，一根屋樑，一個人扛不動，兩個人就行，還不必彼此喜歡。我主請你扛那一頭。",
      "@vs:caocao,year>=209 You will want my boat searched, Cao Cao. Last time I filled one with straw, and burned your fleet. This time I bring an alliance.|曹操，老夫的船，你定要派人去搜。搜罷，上回裝的是乾草，燒了你的水師。這回裝的是盟書。",
      "@vs:liubei Lord Liu, you sold sandals and I sold sticks. I dare say we can agree on an alliance without a scholar in the room.|劉使君，你賣過草鞋，我賣過柴。結盟這樁事，咱們不找讀書人也談得攏。",
    ],
    allyPitch: [
      "I have buried men from both our houses, {who}, and I could not tell which was which. Let us stop digging, and be allies.|兩家的陣亡弟兄，老夫都埋過，{who}，哪個是哪家的，分也分不出。別再挖坑了，結盟罷。",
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
      "Please do not get up, {who}. I ought to have written first, but a letter may be read by the wrong person. So I came to say it myself.|{who}請勿起身。本該先修書的，又怕信落到旁人手裡，只好夜裡親自來說。",
      "@vs:guanyu,year>=220 I wrote you a very humble letter once, General Guan, and you were good enough to believe it. This is not that letter.|關將軍，在下曾寫過一封極謙卑的信，承蒙將軍信了。今夜這番話，不是那封信。",
      "@vs:zhugeliang You left the door on the latch, Master Zhuge, and there are two cups on the table. So I need not explain why I have come?|孔明先生，門沒上閂，案上擺着兩隻杯子。這麼說，在下的來意就不必講了？",
      "@vs:lumeng,year>=219 When you pretended to be ill, Ziming, only I saw through it. Tonight you are pretending to be content here. May I speak?|子明，當年你裝病，只有我看得出來。今夜你裝作在這裡過得好，我也看得出來。容我說幾句？",
      "@vs:machao You are always in front, General Ma, and nobody ever tells you what is behind you. May I? I walked past it on the way in.|馬將軍總在陣前，身後的事卻從沒人告訴你。在下方才一路走過來，都看見了。可願一聽？",
    ],
    spyHear: [
      "It is rather late for a visit, {who}. Do sit down. I shall listen, and not tell you what I think until you have quite finished.|{who}這時辰來訪，稍嫌晚了。請坐。在下只管聽，等你說完了，再說我怎麼想。",
      "@vslord:liubei From Lord Liu? He feels things so very strongly, I am told. I should like to know what he feels about me.|劉使君那邊來的？聽說使君最重情義。不知他對在下，懷的是哪一份情？",
      "@with:huanggai General Huang thinks that I was given this post by mistake, {who}. Have you come all this way to agree with him?|黃老將軍總覺得，這差事是錯派給在下的。{who}遠道而來，莫非也是這個意思？",
      "@vslord:caocao Your lord sends for so many people. Is there a list? I should be interested to hear who comes just above me.|貴主公求賢之廣，天下皆知。可有名冊？在下倒想知道，排在我前頭的是哪一位。",
      "@again Your lord has asked me once before, {who}, and I said no. I am sorry that you have had the walk. What has changed?|{who}，貴主公上回遣人來過，在下推辭了。這麼遠的路，又勞你跑一趟。這回，是什麼變了？",
      "@there:zhouyu/lumeng There are clever people on your side, {who}. They would not have sent you unless they thought that I might say yes. Why do they think so?|你們那邊多有智謀之士，{who}。既肯派你來，必是料定在下會動心。他們憑什麼這樣想？",
    ],
    spyPitch: [
      "I shall not press you, {who}. Only ask yourself where you will be in five years, if you stay here. Then ask the same of us.|{who}，在下並不催促。你只管想想：留在這裡，五年後會是什麼光景？到我們那邊，又是什麼光景？",
      "@unhappy You asked for grain in spring, for men in summer, and for leave in autumn. Nobody replied. I read old papers. It is a bad habit.|春日請糧，夏日請兵，秋日請歸，一封也沒人批覆。在下有個壞毛病，愛翻舊文書。",
      "@great My lord listens to people whom nobody has heard of. I am rather the proof of it.|我家主公肯聽無名之人說話。在下坐在這裡，便是憑證。",
      "@grudge Your lord wronged you, {who}, and you have been angry very quietly, for a long time. I know about patience. It need not last for ever.|你家主公虧待過你，{who}，你一直忍着，不露聲色。忍耐這回事，在下略知一二：不必忍一輩子。",
      "@mate {friend} says that you will tell me no, walk about until dawn, and then say yes. I have brought a book.|{friend}說你會先回絕，踱步到天亮，然後才答應。在下帶了本書來。",
      "@fall I have been counting the carts that come in at your gate, {who}. I stopped today. There was no longer anything to count.|進你城門的糧車，在下一直數着，{who}。今日不數了，已經沒什麼可數的。",
      "@vslord:yuanshao Your lord has the best advisers in the realm, {who}, and he agrees with whichever leaves last. It must be tiring always to be last.|貴主公帳下謀士如雲，{who}，可他只聽最後告退的那一個。天天搶着最後一個走，不累麼？",
      "@vslord:lubu You serve a very brave man, {who}. I counted on my fingers how often he has taken advice. I did not need the other hand.|貴主公勇冠天下，{who}。他聽過幾回人勸，在下屈指算了算，一隻手都沒用完。",
    ],
    spyJoin: [
      "Yes. I never move until the other side is tired. Tonight I find that it is I who am tired, and of this place. Shall we go?|好。在下用兵，總等對方疲了才動。如今才發覺，疲了的是我自己。這裡，我待夠了。走罷。",
      "@vslord:sunjian/sunce/sunquan Then I shall be going home. Do the ferrymen still sing so badly? ...No, let me hear it for myself.|那便是回江東了。渡口的船夫，唱歌還是那麼難聽麼？……別說，讓我自己去聽。",
      "@with:huanggai Yes. But softly past General Huang's door, please. He had only just begun to think that I might be of some use.|好，走罷。過黃老將軍門口時，請腳步輕些。他才剛開始覺得，在下或許還有點用處。",
      "@vslord:liubei I shall come. My first advice to Lord Liu will be never to go to war in anger. If he takes it, I shall have earned my rice.|在下願往。見了使君，先進一言：切莫因怒興兵。他若肯聽，我便不算白吃他的飯。",
    ],
    spyNo: [
      "Not yet. ...No, that was only manners. I mean no.|還不到時候。……不，方才那是客氣。在下的意思是：不去。",
      "@again No. Your lord has asked me twice now, {who}. I do admire patience. It is only that I have more of it.|不去。{who}，貴主公這是第二回遣人來了。在下敬佩有耐性的人，只可惜，我的耐性還更長些。",
      "@unhappy No. It is quite true that they do not listen to me here. But one day they will, and I should like to be in the room.|不去。這裡沒人聽我的，確是如此。不過總有一日會聽的，那時我想在場。",
      "@vslord:yuanshu,year>=194 No. My uncle, when he was six, hid some of your lord's oranges in his sleeve for his mother. That is all our family ever wanted of him.|不去。我有位小叔，六歲時在貴主公席上藏了橘子，帶回去給母親。陸家要他的東西，到此為止。",
      "@vslord:liubei No. Give Lord Liu my respects. If he comes to fetch me with an army, I shall sit behind my walls until it is tired.|不去。請代在下向使君致意。他若領兵來請，在下便守着不出，等他的兵自己累倒。",
      "@treasure No, thank you. {item} would make people look at me, {who}. I have gone to a great deal of trouble for them not to.|多謝，不去。帶上{item}，人人都要看我了，{who}。在下費了多少工夫，才叫人不往我這邊看。",
    ],
    spyTrap: [
      "Do finish the sentence, {who}. I was enjoying it. I have been behind the screen since you came over the wall.|{who}，請把話說完，在下正聽得有趣。你翻牆進來時，我就在屏風後頭了。",
      "@vs:xushu/pangtong/guojia/jiaxu On any other night I should not have caught you, {who}. You were in a hurry. It is what I wait for.|{who}，換了別的晚上，在下捉不住你。今夜你着急了。我平日等的，就是這個。",
    ],
    spyCaught: [
      "Ah. So you saw me at the gate, and let me come all the way in. That was well judged. I should have done the same.|啊，原來我一進城你就看見了，故意放我走到這裡。拿捏得好。換了我，也會這麼做。",
      "@vs:zhugeliang The road was too quiet, Master Zhuge. I noticed, and I came on. One does so want to see how it is done.|路上太靜了，孔明先生。在下看出來了，還是走了進來。實在想見識一回，是怎麼個擺法。",
    ],
    spyCell: [
      "I make a poor spy, {lord}. I stopped to count your granaries. You have three, and the one by the river wants a new roof.|在下做探子實在不成，{lord}，只顧着數糧倉，誤了時辰。共三座，靠江那座該換屋頂了。",
      "@vslord:liubei You are angry, Lord Liu, and it does you credit. May I suggest that you decide what to do with me when you are calm?|使君動怒，足見是性情中人。在下只請使君，等氣消了再發落我。",
    ],
    spyLetter: [
      "{lord}: the plan for the north wall is in the green box. It was a good plan. I am sorry that nobody asked to see it.|{lord}：北牆的方略在青匣裡，是個好方略。可惜一直沒有人要看。",
    ],
    allyGo: [
      "I shall be so very humble that {who} will pity us, and sign. Pray do not laugh, my lord, when they tell you what I said.|在下會把話說得謙卑至極，叫{who}一時心軟，便肯結盟。日後有人學給主公聽，請主公莫笑。",
    ],
    allyAsk: [
      "I have only one thing to propose to {who}: that there should be no war between us. It is a good deal harder to arrange than a war.|在下只有一事與{who}相商：從此兩家不起戰事。這可比打一仗難辦多了。",
      "@vs:liubei Lord Liu, they say that you keep your word even when it costs you dear. I came to find just such an ally.|使君，人說您寧可自己吃虧，也不肯失信。在下遠道而來，要找的就是這樣的盟友。",
      "@vs:caocao You will be wondering who I am, Lord Cao, and why they did not send somebody better known. Do go on. I have a treaty to show you.|曹公想必在想，此人是誰，為何不派個有名望的來。請慢慢想。在下這裡有封結盟的信。",
      "@vs:yuanshao I have read about all four generations of your family, Lord Yuan. My lord hopes that you, the greatest of them, will be his ally.|來之前，袁公四世三公的事蹟，在下都讀過了。我主只盼，袁公願意添一個盟友。",
    ],
    allyPitch: [
      "There is no need to answer today, {who}. I would only say that two houses which stand together are seldom attacked. One alone often is.|{who}不必今日答覆。在下只說一句：兩家站在一處，少有人敢來犯；一家獨立，人人都想來試試。",
      "@near I have sown beans on our side of the border, {who}, right up to the ditch. One does not sow beans where one means to fight.|邊境我們這一側，在下種了豆子，一直種到溝邊。{who}，要打仗的地方，誰會去種豆？",
      "@foe {foe} is waiting for you and me to fight each other, {who}, and tire ourselves out. Let us keep him waiting. I am very good at it.|{foe}正等着你我兩家打起來，兩敗俱傷，{who}。不如叫他空等一場。論耐性，在下奉陪到底。",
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
      "Forgive the hour, {who}. Yours was the only lamp still lit. I came alone, and I only want to talk. May I sit down?|{who}，夜深打擾了。滿城只剩你這盞燈還亮着。我獨自來的，只想說說話，可以坐下麼？",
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
      "@there:zhouyu Zhou Yu chose you, then. He would choose somebody who speaks softly. He is not often wrong. What is it?|是公瑾挑你來的罷。他挑的人，說話總是輕聲細氣。他很少看錯。……什麼事？",
    ],
    spyPitch: [
      "I know very little about war, {who}. But on our side nobody is afraid of our own lord. Can you say that here?|{who}，打仗的事我不懂。我只知道，我們那邊沒有人怕自家主公。你們這裡，也是這樣麼？",
      "@unhappy You look worn out, {who}, and nobody in this house has asked you why. I am asking. And then I should like you to come with me.|{who}，你累成這樣，這裡竟沒有一個人問你怎麼了。我來問。問完了，我想請你跟我走。",
      "@mate {friend} speaks of you whenever it rains, and then falls silent. I think that you are missed. Will you not come and see?|一下雨，{friend}便說起你來，說着說着就不出聲了。我想，是記掛你。你何不自己來看看？",
      "@virtue When my lord takes a town, I go to see whether the market opens next morning. Frightened people stay at home. It always opens, {who}.|主公每得一城，我都去看第二天集市開不開。百姓若是害怕，便不敢出門。{who}，每回都開了的。",
      "@treasure This is {item}. My lord came out three times to look at it, and then he told me to hurry, before he thought better of it.|這是{item}。主公出來看了三回，末了催我快走，說再看下去就捨不得了。",
      "@fall Your lord has only this one town now, {who}. Come out while you can still choose the hour, and not when they drag you.|如今只剩這一座城了，{who}。趁幾時出門還由你自己定，出來罷，別等到叫人拖出去。",
      "@friend I shall not argue with you, {who}. I only wanted to say that your place by the window is as you left it. I have not let anyone sit there.|我不跟你辯，{who}。只想告訴你，窗邊你坐慣的那個位子，還照原樣留着，我沒讓別人坐過。",
      "@vslord:dongzhuo I heard somebody crying as I came through this town, {who}, and nobody dared to ask why. Your lord has taught them that. Come away.|我一路進城，聽見有人在哭，旁人都裝作沒聽見，連問都不敢問。{who}，這便是你家主公治下。走罷。",
      "@vslord:lubu I asked the servants here about your lord, {who}. They praised his horse, and begged me not to wake him. Are you happy with such a lord?|我向這裡的下人打聽溫侯，{who}，人人只誇他的馬，又求我別吵醒他。跟着這樣的主公，你安心麼？",
    ],
    spyJoin: [
      "Yes. I think that I should be less lonely with you. I shall leave the lamp burning, so that nobody is frightened before the morning.|好，我去。到了你們那邊，我大約不會這樣孤單。燈留着不吹，天亮之前，誰也不必害怕。",
      "@there:sunce My husband sent you, and did not come himself, because he would have sung all the way. ...Yes. Of course it is yes.|是伯符叫你來的？他自己不來，準是怕一路忍不住要唱。……好。自然是好。",
      "@there:xiaoqiao,!there:sunce My sister sent you? She cried, I suppose, and then told you that she had not. I am coming. Only let me bring her ribbon.|是我妹妹叫你來的？她準是哭了，又跟你說沒哭。我這就去。等我一等，她那條絲帶，我得帶上。",
      "@unhappy Yes. I have been polite in this house for a long time, and nobody saw that I was unhappy. You saw it at once. How did you get in?|好。在這宅子裡，我客客氣氣過了許久，沒人看出我不快活。你一來就看出來了。你是從哪邊進來的？",
    ],
    spyNo: [
      "No. I am the one who stays up with the lamp. If I went with you, somebody would come home to a dark house.|不了。我是守着燈的那個人。我若跟你走了，回來的人就要摸黑進門。",
      "@with:sunce No. My husband never asks where I have been. It has never crossed his mind that I could leave him. I cannot teach him that now.|不去。我夫君從不問我去了哪裡，壓根沒想過我會離開。事到如今，我怎麼忍心教他去想？",
      "@with:xiaoqiao My sister is behind that door, pretending to be asleep. No, thank you, {who}. ...And good night, little one.|我妹妹就在那扇門後裝睡。多謝{who}，我不去。……你也該睡了，小妹。",
      "@vslord:caocao,year>=210 No. They say that Lord Cao has built a terrace by the river, with two rooms on it for my sister and me. Let them stay empty.|不去。聽說曹公在漳水邊築了座高臺，想把我們姊妹兩個安置在上頭。就讓它空着罷。",
      "@gold No, thank you. Give the gold to the old porter who let you in. He will need it, when they find out. Tell him that I am not cross.|多謝，我不去。這金子，給放你進來的老門房罷。事情傳開，他少不了要用錢。告訴他，我不怪他。",
      "@there:zhouyu No. Tell Zhou Yu that he may write to me about anything else, as he always has. Only this one thing I cannot do for him.|不去。告訴公瑾，旁的事儘管照舊寫信來。只有這一樁，我不能答應他。",
    ],
    spyTrap: [
      "Oh, {who}. I did so hope that it was only the cat. Come away from the window. They have bows out there, and I have asked them to wait.|哎，{who}，我還盼着只是貓。快離開窗邊，外頭有弓手，是我叫他們先等一等的。",
      "@vslord:caocao You are caught, {who}. Did Lord Cao ask for a picture of me? You may keep that. The other papers I must ask you for.|{who}，你走不了了。曹公可是叫你畫張我的像帶回去？畫像你留着，別的紙，請交給我。",
    ],
    spyCaught: [
      "Please do not scold the girl who let me in. I asked her for water. She has been very well brought up.|請別責罵放我進來的那個丫頭。我說要討口水喝，她不過是家教太好了。",
      "@vs:zhouyu Gongjin. You knew my step, I suppose, before I was past the gate. You might have played something, and let me turn back.|公瑾。我還沒進大門，你就聽出是我的腳步了罷。怎麼不彈支曲子，也好叫我回頭。",
    ],
    spyCell: [
      "I can wait, {lord}, for as long as you need to think. I married a man who was never once on time. One learns.|{lord}要想多久，我都等得。我嫁的那個人，從沒準時過一回。日子久了，也就會等了。",
      "@vslord:caocao You are wondering which of the two Qiaos I am, Lord Cao. The elder. And you will not hear from me where the other is.|曹公在猜，我是二喬裡的哪一個。我是姐姐。至於妹妹在哪裡，您從我這裡是聽不到的。",
    ],
    spyLetter: [
      "{lord}: I was not happy here, and it was nobody's fault. The keys are on the hook. Do not be hard on the guard. He was asleep.|{lord}：我在這裡不快活，卻也怪不得誰。鑰匙掛在鉤子上。請別為難守夜的，他睡着了，我沒忍心叫醒。",
    ],
    allyGo: [
      "I shall take a few plums as well, my lord. I have never seen anyone declare war with his mouth full. I do not think that {who} could.|主公，我再帶些梅子去。還沒見過誰嘴裡塞着東西宣戰的，{who}想必也不成。",
    ],
    allyAsk: [
      "They told me to speak of borders, {who}. But on the road I saw two rows of new graves. I ask for an alliance, so that there is no third.|他們囑我談邊界，{who}。可我一路走來，看見兩排新墳。我來求盟，是不想再看見第三排。",
      "@vs:caocao You have looked at the door behind me twice, Lord Cao. My sister is not with me. There is only me, and an offer of alliance.|曹公往我身後的門看了兩回。舍妹沒有同來。只有我，和我主公結盟的誠意。",
      "@vs:liubei Lord Liu, they say that you will not leave people behind on a road. I have come to talk about the people on ours.|聽說使君逃難時也不肯丟下百姓。我來，正是要說說你我兩家路上的百姓。",
      "@vs:lubu General Lu, everybody told me to be frightened of you. But I married a man who wrestles his guests. Shall we sit, and talk of an alliance?|人人都叫我怕溫侯。可我嫁的那個人，見了客人就要同人家摔跤。……咱們坐下，談談結盟罷？",
    ],
    allyPitch: [
      "I have nothing clever to say, {who}. Only that if you both stopped, a great many people I shall never meet would be home for supper.|{who}，我說不出高明的道理。只知道兩家若都住手，便有許多我不認得的人，能趕上家裡的晚飯。",
      "@foe {foe} is coming, {who}. My lord is worried, and so, I think, are you. It is easier to be brave when there are two.|{foe}就要打來了，{who}。我主公憂心，我看你也一樣。兩家在一處，膽子總要大些。",
      "@old My lord still tells how it was when you were both young, {who}. You sound quite splendid in it. It would be a pity to end as enemies.|{who}，我主公至今還愛說你們年輕時的事，把你說得可神氣了。若到頭來成了仇敵，多可惜。",
      "@treasure This is {item}, {who}. My lord loves it so much that he could not watch me carry it off. He wants you for a friend even more.|這是{item}，{who}。主公最愛它，我拿走時，他都不忍心看。可他更想要的，是你這個盟友。",
    ],
    allyFor: [
      "I should say yes, my lord. If we trust {who} and are wrong, we lose a sheet of paper. If we fight, we lose people.|依我看，應了罷，主公。信錯了{who}，不過廢一紙盟書；打起來，可是要死人的。",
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
      "@vslord:liubei,year>=207 From Liu Bei? He used to sit where you are sitting, and weep that he had grown fat for want of riding. Does he ride again? Go on.|玄德那兒來的？他從前就坐你這個位子，嘆久不騎馬，髀肉復生。如今又騎上馬了？……你說罷。",
      "@vslord:sunjian/sunce/sunquan From the Suns? For years that family has only ever sent me arrows. I did not know that they could talk. Do go on.|孫家來的？這些年，他家只拿箭同老夫說話，老夫還不知道他們也會好好開口。……講罷。",
    ],
    spyPitch: [
      "{lord}'s lands are quiet, {who}. One can read a book there from end to end, and nobody burns the house down. Is it so here?|{lord}治下太平，{who}，一卷書能安安靜靜從頭讀到尾，沒人來燒房子。你這裡，辦得到麼？",
      "@fall I lost a province one town at a time, {who}, and I kept thinking that the last one would be different. It is not. Come away.|老夫丟掉一州，是一城一城丟的，{who}。總以為到最後一座便會不同。其實並無不同。走罷。",
    ],
    spyJoin: [
      "I have looked at it from every side, and there are eleven. ...Oh, very well. Yes. Quickly, before I look at it again.|這事老夫從各面都想過，一共十一面。……也罷，去。快走，趁老夫還沒從頭再想一遍。",
      "@vslord:liubei,year>=207 I offered him my province once, and he said no, to be polite. I shall say yes, to be polite. One of us should.|老夫當年以荊州相讓，他客氣，推辭了。如今老夫也客氣一回，答應了罷。總得有一個肯答應。",
    ],
    spyNo: [
      "On the one hand, yes. On the other hand, no. I have weighed the two all evening, {who}, and the no is a little heavier. I am sorry.|左思，似乎可行。右想，又似乎不可行。老夫掂量了一晚上，還是不可行重些。{who}，對不住，不去了。",
      "@again Your lord asked me this before, {who}, and I said that I should think it over. I am still thinking. Pray take that for a no.|{who}，貴主公上回問過，老夫說要細細想。如今還沒想完。你就當是不去罷。",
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
      "@vslord:sunjian We were at war for years, Wentai, and I always kept a clean room ready, in case I caught you. I see that you did not trouble.|文台，你我打了這些年，老夫一直留着間乾淨屋子，預備哪日捉到你時用。看來你倒沒費這個心。",
    ],
    spyLetter: [
      "{lord}: I meant to explain this at length, and I have used up the paper on the greeting. In short, I have gone.|{lord}：本欲詳陳始末，不料寒暄便寫滿了一紙。長話短說：老夫走了。",
    ],
    allyFor: [
      "@!ruler Sign it, my lord. We are in danger alone, and in danger with {who}. But I have noticed that two houses fall more slowly than one.|應了罷，主公。獨守是險，同{who}結盟也是險。不過依老夫看，兩家在一處，總倒得慢些。",
    ],
    allyAgainst: [
      "@!ruler I have written letters like this one of {who}'s myself, my lord. I promised help, and I never sent a man. Do not sign.|{who}這樣的信，老夫也寫過，主公。滿紙都說來援，到頭來一個兵也沒發。這盟，別結。",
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
      "@vs:huangzu Evening, Governor. I served you for three years, and you never asked me one question. I've come to ask you one.|黃太守，甘某替你賣命三年，你一句話也沒問過我。今夜換我來問你一句。",
      "@lord:sunquan,year>=221 I ought to be in bed, {who}. So it must be a good offer, mustn't it, if I got up for it?|{who}，我本該在床上躺着養病的。你想想，能叫我爬起來跑這一趟，這價碼能差麼？",
      "@vslord:caocao,year>=213 I came right through the middle of your lord's camp, {who}, and nobody so much as coughed. Is that where you want to be?|{who}，我從你家主公營裡穿堂過來，連個咳嗽的都沒有。這種地方，你還待得住？",
      "@vs:wenpin Still minding the gate, Wen Pin? You used to let me through without a word. I always thought that you knew something.|文聘，還在守門哪？當年我進進出出，你從不多問。我總覺着，你心裡明白得很。",
      "@vs:taishici I hear that you've never been late in your life, Ziyi. I've never been invited. Between us, we'd make one decent guest.|子義，聽說你一輩子沒遲到過。我呢，一輩子沒人請過。咱倆湊一塊兒，倒像個體面客人。",
    ],
    spyHear: [
      "You came over the wall in THOSE boots? I've been into better houses than this in softer ones. Go on. What are you selling?|你穿這種靴子翻牆？比這闊氣的宅子我都進過，靴子可比你的輕軟。說罷，賣什麼的？",
      "@with:huangzu Not so loud. Old Huang Zu hardly knows that I exist, and tonight that's an advantage. Well?|小聲點。黃祖那老頭子壓根不知道有我這個人，今夜倒是件好事。……說罷。",
      "@vslord:sunjian/sunce/sunquan From Jiangdong? What did you come in? ...Three masts! Go on, go on. I'm only asking about the boat.|江東來的？坐什麼船來的？……三桅！說下去，說下去。我只是打聽打聽船。",
      "@vslord:caocao From Cao Cao? They say that he draws his sword in his sleep. I'd like to see that. All right, sit down. Amuse me.|曹操那兒來的？聽說他睡着了還會拔劍，我真想見識見識。行，坐。說來給我解解悶。",
      "@there:huangzu You've got old Huang Zu over there? I saved his life once, and he never even thanked me. ...Never mind. You had something to say.|黃祖老頭在你們那邊？我救過他的命，他連聲謝都沒有。……不管他。你有什麼話，說。",
    ],
    spyPitch: [
      "I've worked for people who locked up the silver when I came in. Mine threw me the key, {who}. That's it. That's the whole speech.|{who}，從前我一進門，人家就鎖銀櫃。我家主公呢，把鑰匙丟給了我。完了，要說的就這些。",
      "@unhappy I know that face, {who}. I've worn it. You go out and win, and they ask you who gave you leave to go.|{who}，你這臉色我認得，我自己也擺過。出去打了勝仗，回來人家問：誰准你去的？",
      "@gold Here, catch! Heavy, isn't it? I used to have to hit people for that much. All you need to do is put your boots on.|接着！沉罷？從前我要弄這麼多，得動手打人。你只要把靴子穿上就成。",
      "@treasure {item}! I'll be honest, {who}, I wanted it myself. I've been good the whole way here. Take it before I stop.|{item}！實話說，{who}，我自己都想要。這一路上我規矩得很。快拿走，再晚就難說了。",
      "@fall This boat's going down, {who}. I know about boats. I passed the rats this morning. They were swimming nicely.|{who}，這條船要沉了。船的事我懂。今早我路上碰見那群耗子，游得可好了。",
      "@mate {friend} wanted to come and fetch you, {who}, but I'm quicker over a wall. So hurry up, or I'll never hear the end of it.|{friend}本想自己來接你，我說不行，翻牆還是我快。{who}，快走罷，別叫我回去沒法交代。",
    ],
    spyJoin: [
      "Done! Now give me back one bell. ONE. A man can't change sides in dead silence. It isn't decent.|成了！還我一隻鈴鐺。就一隻。換主這麼大的事，一聲不響的，不像話。",
      "@with:huangzu I'm coming! Leave a note for old Huang Zu? Three years, and he wouldn't know who it was from. The boat's this way.|走！給黃祖留個條子？我待了三年，他都不曉得是誰寫的。船在這邊。",
      "@vslord:sunjian/sunce/sunquan,lord:liubiao I've put holes in your sails for years, and you still came to ask. That's a better house than this one. Cast off!|這些年，你們的帆叫我射穿了多少，還肯來請我。這等人家，強過這裡。解纜！",
      "@unhappy I win their battles for them, and they still call me 'the pirate' when they think that I can't hear. ...I can hear. Let's go!|我替他們打了多少勝仗，背後還管我叫「水賊」，當我聽不見。……我聽得見。走！",
      "@gold,!unhappy It isn't the gold, understand. ...It's partly the gold. It's mostly that somebody walked all this way to ask. Let's go!|話說清楚，不是為了金子。……也有一點為了金子。主要是有人肯大老遠來請。走！",
    ],
    spyNo: [
      "If I ever go over, it'll be at noon, with the sails up and every bell I own. Nobody creeps off with Gan Xingba in a sack!|真要投別家，甘某也要挑正午，掛滿帆，響着鈴鐺去！誰也別想把我甘興霸裝進麻袋偷走！",
      "@vslord:caocao Tell him I'll come and see him myself. A hundred riders, some night when he's asleep. He needn't get up.|回去告訴他，改日我自己去拜訪。帶一百騎，挑個他睡熟的晚上。叫他不用起身。",
      "@gold No. I've thrown more gold than this off the stern, because it was slowing me down. Nice box, though.|不去。比這多的金子，我都往船尾扔過，嫌它墜得船慢。匣子倒是不錯。",
      "@there:huangzu Go and work for old Huang Zu again? He'd put me back on the gate! I'd sooner row out to sea in a soup bowl!|再去跟黃祖那老頭？他又得叫我守門！我寧可坐隻湯碗，划到海裡去！",
      "@unhappy No. They treat me like a pirate here, it's true. I WAS a pirate. ...Off with you, {who}. I'll sulk until morning, and then go raiding.|不去。不錯，這兒的人拿我當水賊看。我本來就是水賊。……走罷，{who}。我生會兒悶氣，天亮就去劫營。",
      "@lord:sunquan,year>=215 My lord tells everybody that Cao Cao has Zhang Liao, and he has me. Out loud! At dinner! You can't buy that, {who}.|主公逢人便說，孟德有張遼，孤有興霸。當着滿席的人說！{who}，這個你買不走。",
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
      "@vslord:caocao So you're Cao Cao! I always meant to raid your camp some night, with a hundred riders. And I end up in your prison first!|原來你就是曹操！我早想挑個晚上，帶一百騎去劫你的營。沒想到，倒先進了你的大牢！",
    ],
    spyLetter: [
      "{lord}: gone. It was too quiet here. Took the small boat, two hams, and nobody's money. You want a better lock. Gan Ning.|{lord}：走了，這兒太悶。拿了小船一條，臘腿兩隻，銀錢一文沒動。鎖該換了。甘寧。",
      "@lord:liubiao {lord}: you have read every book in Jing Province, and never once the list of your own captains. I was on it. Gan Ning.|{lord}：荊州的書你都讀遍了，就是沒讀過自己的將校名冊。上頭有我。甘寧。",
    ],
    allyGo: [
      "Me? Polite? To {who}? ...I'll wear the brocade and say nothing. It's what the clever ones do.|我？去跟{who}客客氣氣？……行，我穿上錦袍，一聲不吭。聰明人都是這麼幹的。",
    ],
    allyAsk: [
      "I'm Gan Ning, {who}. You'll have heard. My lord says: let's be allies, and stop hitting each other. And I'm to say it nicely.|在下甘寧。{who}想必聽說過。我主公說：咱們結盟，先別打了。還囑咐我好好說話。",
      "@vs:caopi,year>=220 I raided your father's camp once, Majesty, with a hundred riders, and lost nobody. So if I ask for peace, it isn't out of fear.|陛下，甘某曾帶一百騎，夜劫令尊大營，一個人也沒折。所以今日來求和，可不是怕了您。",
      "@vs:liubei,year>=207 Lord Liu! I hear that you once jumped a river on a horse to get away from a dinner. I want that man for an ally. So does my lord.|劉使君！聽說你為了逃一席酒，騎馬跳過一條溪。這樣的人，我想跟他結盟。我家主公也想。",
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
      "@vs:sunce,year>=196 You took my halberd when we fought, Bofu, and you have it still. I have come for it. ...No. I have come for you. You may bring it along.|伯符，當年一戰，你奪了慈的短戟，今夜特來取回。……不，慈是來請你的。短戟，你順便帶上。",
      "@vs:guanyu/zhangfei,year>=194 Your brother Liu Bei once lent me three thousand men, General, and did not keep me waiting an hour. I shall not keep you long.|慈曾向令兄劉使君借兵三千，他一刻也沒叫慈等。今夜慈也不多耽擱將軍。",
      "@vs:ganning You go about with bells on, Xingba, and I knock at the door. Neither of us is much of a spy. ...Come over to us. That is all.|興霸，你走路響鈴鐺，慈上門先敲門。你我都不是做細作的料。……慈來，只為請你過去。",
    ],
    spyHear: [
      "You came alone, {who}, and you did not lie about why. Then I shall hear you to the end. It is what I should want.|你孤身前來，{who}，也沒瞞着來意。那慈就聽你說完。換了慈，也只求如此。",
      "@vslord:liubei,year>=194 Lord Liu lent me three thousand men once, for a town that was nothing to him. For that, I will hear you.|劉使君曾借慈三千兵，去救一座與他毫不相干的城。看在這份情上，請講。",
      "@there:sunce,year>=196 Is Bofu well? When he took me prisoner, he let me go on my bare word that I would come back. For his sake, I will hear you.|伯符可好？當年他擒了慈，只憑慈一句話便放慈走，信慈必回。看在他份上，你說。",
      "@there:kongrong Is Minister Kong well? He fed my mother while I was over the sea. Whatever you say next, remember that I have not forgotten it.|孔北海可安好？慈避居遼東那幾年，家母全仗他接濟。你往下說罷，只是別忘了，這事慈記着。",
      "@lord:sunjian Nobody in this house bars his door tonight, because the watch is mine. Say it, {who}. But say it quickly.|今夜孫家無人閂門，因為當值的是太史慈。{who}，要說就說，只是快些。",
    ],
    spyPitch: [
      "I cannot promise you rank, {who}. I can promise that what my lord promises you will happen, and on the day. I have tried him.|{who}，官職慈不敢許你。慈只敢說，我家主公許了什麼，到日子必定兌現。慈試過他。",
      "@unhappy What were you promised when you came here, {who}? And for which day? ...You remember the day. So should I.|{who}，你當初來投，他許了你什麼？說的是哪一日？……日子你還記得。換了慈，也忘不掉。",
      "@fall You swore to hold this town for as long as it could be held. I rode round the walls, {who}. It can't be held. You have kept your word.|你立誓守這座城，守到守不住為止。{who}，慈繞城看過一圈，守不住了。你沒有失信，走罷。",
      "@debt You owe my lord a life, {who}. I would not speak of it, but that I have owed one myself. It is lighter when it is paid.|{who}，你欠我家主公一條命。慈本不該提，只是慈也欠過。還了，身上就輕了。",
      "@mate {friend} asked me to bring you home, and I said that I would try. I do not often say 'try'.|{friend}託慈帶你回去，慈說，試試看。「試試看」這三個字，慈平日是不說的。",
      "@treasure I have had {item} in my charge for three days, {who}. Nothing is missing, and nothing is scratched. Judge the rest of us by that.|{item}由慈照看了三日，{who}請驗，分毫無損。我們那邊的人如何，憑這個看便是。",
      "@with:sunce,year>=196 Sun Ce took me prisoner once, {who}, and untied my hands himself, and asked me what he ought to do next. No lord had asked me before.|當日孫伯符擒了慈，{who}，親手替慈解了縛，便問慈下一步該怎麼打。從前，沒有哪位主公問過慈。",
    ],
    spyJoin: [
      "Yes. You came alone and told the truth, and I think that your lord does the same. Wait at the ford. I shall be there before cockcrow.|好。你孤身前來，句句是實，貴主公想必也是守信之人。先去渡口等着，雞鳴之前，慈必到。",
      "@there:sunce,year>=196 Sun Ce and I fought a whole afternoon once, and I went home with his helmet. Tell him that I am bringing it back. By noon.|當年與伯符大戰一場，慈奪了他的頭盔。告訴他，慈這就給他送回去，日中必到。",
      "@unhappy Yes. An oath has two ends, and I have held mine up for years. Nobody here has held the other. Which gate do we take?|好。誓約有兩頭，慈這一頭舉了多年，那一頭始終沒人來接。走哪道門？",
      "@vslord:liubei,year>=194 I have owed Lord Liu three thousand men for a long time. He may have one now, and I will see about the rest.|慈欠劉使君三千人馬，欠了許久。今日先還他一個，其餘的，慈再去招。",
    ],
    spyNo: [
      "I have said no. I have also said that you shall go home safely, {who}. So go now, and do not let a sentry make a liar of me.|慈說了不去，也說了保你平安回去。{who}，快走罷，別叫哪個哨兵害慈失信。",
      "@with:sunce,year>=196 No. Sun Ce once let me go until noon on my word alone, and sat watching the shadow of a pole till I came. I cannot leave such a man.|不去。當年慈說日中必回，人人都不信，孫伯符偏立了竿子，看着日影等慈。這樣的人，慈走不了。",
      "@treasure No. {item} is worth more than I am, {who}. I should never be able to pay it back, and I pay things back.|不去。{item}比太史慈值錢，{who}。收了便還不起。慈欠了人的，向來是要還的。",
      "@vslord:liubei,year>=194 I would rather owe Lord Liu than refuse him, and now I must do both. Tell him I have not forgotten the three thousand.|慈寧可欠着劉使君，也不願推辭他，如今卻只好兩樣都做。請轉告他，那三千人馬，慈沒忘。",
      "@vslord:caocao No. They say that your lord sends people a box of angelica, the herb called 'come home'. Tell him that I am at home already.|不去。聽說你家主公愛寄一匣當歸給人，勸人歸附。告訴他，慈已經在家了。",
    ],
    spyTrap: [
      "I was to relieve the guard at the third watch, {who}. I came early, as I always do, and I find you here. Stand still.|慈本該三更換崗，{who}。慈向來早到，今夜便撞見了你。站住罷。",
      "@vs:ganning I heard you at the crossroads, Xingba. You have taken off the bells, and you still walk in time to them.|興霸，你走到路口，慈就聽見了。鈴鐺是摘了，可你走路，還踩着鈴聲的拍子。",
    ],
    spyCaught: [
      "I told them that I should be home by morning. Would one of you be so good as to send word that I am prevented?|慈說過，天亮前回去。哪位行個方便，替我捎句話：被事情絆住了。",
      "@vs:sunce,year>=196 That is twice that you have caught me, Bofu. The first time, you let me go until noon, on my word. Will you trust it again?|伯符，這是你第二回擒住慈了。頭一回，你信慈日中必回，放了慈。這一回，還信麼？",
    ],
    spyCell: [
      "Name a day for whatever you mean to do with me, {lord}, and I shall be ready on it. I ask only not to be left to guess.|{lord}要如何處置，定個日子，到時慈自會收拾停當。慈只求一樣，別叫人猜。",
      "@vslord:liubei,year>=194 I came to you by daylight the last time, Lord Liu, and by the front gate. I am sorry that it was a window tonight.|上回慈來見使君，是白日裡，走的正門。今夜卻翻了窗，慈心中有愧。",
    ],
    spyLetter: [
      "{lord}: I promised to serve you as long as I believed in you, and I did, to the last day. Your steward has the gate keys. Taishi Ci.|{lord}：慈說過，信你一日，便事奉一日，直到最後一日，不曾失信。城門鑰匙已交總管。太史慈。",
    ],
    allyGo: [
      "When I ask {who} for help, my lord, I had better not dress it up. Tell me what we need, and by when.|主公，慈去見{who}，求助便說求助，不必拐彎。請只交代兩件事：要什麼，幾時要。",
    ],
    allyAsk: [
      "Taishi Ci of Donglai, {who}. I came through two lines of guards to say this to your face. My lord offers you an alliance, and his word.|東萊太史慈，見過{who}。慈穿過兩道崗哨，只為當面說一句：我主願與您結盟，一諾為憑。",
      "@vs:liubei,year>=194 I came to you once, Lord Liu, to ask help for another man's town, and you only asked how many men. Now I come to ask for an alliance.|劉使君，慈曾為別人的城來求援，您沒問緣故，只問要多少人。今日慈又來了，為的是結盟。",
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
      "@vslord:caocao From Cao Cao? We stole plums together as boys. He ate them, and I was whipped. What am I to be whipped for this time?|孟德派來的？小時候我倆一道偷梅子，他吃了，我挨打。這回又要我替他挨什麼？",
      "@vslord:liubei,year>=207 From Liu Bei? The guest who fled from my dinner, and jumped a river on his horse? And I had only meant to kill him. Well, go on.|劉使君派來的？就是那位吃到一半，騎馬跳溪逃走的貴客？我不過是想殺他罷了。……說罷。",
    ],
    spyPitch: [
      "Everybody changes sides, {who}. Vulgar people do it after the battle. People of family do it before, and are given the better house.|{who}，換主是人人都會做的。俗人等打完了才換，世家子弟搶在前頭換，分到的宅子也好些。",
      "@gold The large box is from my lord. The small box is from me. And this is a list of what you will owe me for the small one.|大的這箱是主公送的，小的這匣是我送的。這張單子，記着你收了小匣要還我些什麼。",
    ],
    spyJoin: [
      "Yes. But I shall want it in writing that I was forced. Two witnesses, please. You will do for one, and the lamp for the other.|行。不過要立個字據，寫明我是被迫的。須得兩個人證。你算一個，那盞燈算一個。",
      "@vslord:caocao Yes. Cao Cao has never understood boats, and he will be glad of somebody who does. One is always safe where one is needed.|行。孟德從來不懂船，得了個懂船的，不知該多高興。人家用得着你，你的腦袋便最穩當。",
    ],
    spyNo: [
      "No. I have eighty farms here, {who}, and you have brought one horse. How am I to take them with me?|不去。我在這裡有八十處田莊，{who}，你只牽來一匹馬，哪裡馱得走？",
      "@lord:liubiao No. My sister is married to Liu Biao, and I run his whole province for him. One doesn't give that up. Not for so little, at any rate.|不去。舍妹嫁給了劉荊州，這一州的事，都是我替他管着。這麼點東西，就想叫我走？",
      "@gold I shall keep the gold, as a token of my having refused it. And I shall tell everybody how sternly I did so.|金子我留下，好作我嚴詞拒絕的憑據。怎麼個嚴詞法，我會說給大家聽的。",
      "@vslord:liubei No. They say that Lord Liu weeps, and gives away his dinner. If he had my eighty farms to give away, he would never be done weeping.|不去。聽說劉使君動不動就落淚，飯也分給人家吃。我那八十處田莊到了他手裡，他得哭到幾時！",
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
      "I have walked round your wall three times today, {who}. It is good work. The lord behind it does not deserve it. May I say why?|{who}，今日我繞着你的城牆走了三圈，守得真好。只是牆後頭那位主公，配不上它。容我說幾句？",
      "@vs:ganning I used to hear your bells go out past my gate at night, Xingba, and I never reported it. Now do me a kindness, and hear me out.|興霸，從前你那鈴聲夜裡出我的城門，我一回也沒往上報。今夜你還我個人情，聽我說完。",
      "@vs:liubiao You gave me my first gate to keep, Lord Liu. I have thought of every gate since as yours. My lord would welcome you. Come with me.|我守的頭一道門，是您給的。這些年，守哪道門都當是替您守。我家主公必定厚待您，跟我走罷。",
    ],
    spyHear: [
      "I am slow, {who}. You will have to say it twice. And I had rather that you did not say it once.|我是個遲鈍人，{who}。你得說兩遍才成。其實，我寧願你一遍也別說。",
      "@vslord:liubei,year>=208 Your lord shamed me once at Changban, in the dark, with one sentence, and I let him by. What does he say tonight?|當年長坂夜裡，你家主公一句話，說得我無地自容，便放他過去了。今夜他又有什麼話？",
      "@there:liubiao Is Liu Biao eating? He forgets, when he has a new book. ...I ask your pardon. You came to say something.|劉荊州近來飲食如何？他一得了新書，便忘了吃飯。……失禮了。你是有話要說的。",
    ],
    spyPitch: [
      "My lord gave me a town, {who}, and has never once come to see whether I was doing it right. You cannot think what a rest it is.|我家主公給了我一座城，{who}，從沒來查過我守得對不對。那份清靜，你想不出來的。",
      "@fall I once went on guarding a gate when the lord behind it was gone, {who}. They called it loyal. I only felt too late. Come away in time.|主公都不在了，那道門我還守過。旁人說這叫忠，{who}，我自己只覺得遲了。你別等到那一日。",
    ],
    spyJoin: [
      "I will come. Please do not tell me that it is right. I shall grieve for a day or two, and then I shall keep your gate for thirty years.|我去。只求你別說這是對的。容我難過一兩日，往後，替你們守三十年的城門。",
    ],
    spyNo: [
      "No. This wall was given to me to look after, and nobody has told me that they want it back.|不去。這道牆，是人家託付給我的。至今沒人說過要收回去。",
      "@lord:liubiao No. Liu Biao is slow to make up his mind, and so am I. We suit each other. He will want me at the gate in the morning.|不去。劉荊州遇事遲疑，我也遲疑，正好相配。明早他還要用我開城門。",
      "@lord:caocao,year>=208 No. When Jing Province fell, I came to Cao Cao last of all, and in tears, and he did not laugh at me. I shan't change lords again.|不去。荊州易主時，我去見曹公最晚，眼睛還是紅的，他卻沒有笑我。換主這種事，我不做第二回。",
      "@vslord:sunjian/sunce/sunquan No. You may tell the Suns that the rain has broken my south wall, and I am asleep. ...I should like to see whether they dare to come.|不去。回去告訴孫家，南牆叫雨沖塌了，我正在睡覺。……我倒要看看，他們敢不敢來。",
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
      "{lord}: I can no longer guard this wall with a whole heart, so I must not guard it at all. The loose stones are mended. Wen Pin.|{lord}：末將心已不在此，不敢再佔着這道城牆。東面鬆了的牆石，已重新砌好。無顏面辭。文聘。",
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
      "@there:ganning You have Gan Ning over there, the noisy one with the bells? I believe he used to work for me. One cannot remember everybody.|那個響叮噹的甘寧，在你們那兒？從前好像在老夫手下待過。人那麼多，哪能個個記得。",
    ],
    spyPitch: [
      "You would be serving under me, {who}. I cannot put it better than that. I have tried.|{who}，你來了，便在老夫手下當差。好處全在這一句裡。老夫想過，再沒有更動聽的說法了。",
      "@gold They tell me that one should open with something friendly. There is gold in the box. It is heavy, and my man is tired. Say yes.|他們教老夫，開口先說幾句親熱話。箱子裡是金子，很沉，扛箱子的也累了。答應罷。",
    ],
    spyJoin: [
      "I am not being disloyal. I am being appreciated. It is quite a different thing. Careful with that couch, it is coming too.|老夫這不叫背主，叫得遇知音。兩回事。……那張坐榻輕些搬，也要帶走的。",
      "@unhappy Yes, I shall come. Nobody here has asked after my knee since the spring. You have not either, but I expect that you were about to.|去。自開春到如今，這裡沒一個人問過老夫的膝蓋。你也沒問，不過老夫看你正要開口。",
    ],
    spyNo: [
      "Certainly not. I have never heard of you. If your lord wants Huang Zu, let him send somebody whom I have been told to remember.|不行。老夫從沒聽說過你。你家主公真要請黃祖，叫他派個老夫記得住的人來。",
      "@vslord:sunjian/sunce/sunquan No. Serve in a house where every one of them wants to shoot me? I am old, {who}. I am not confused.|不去。到那一家去，讓他們一家老小排着隊射老夫？{who}，老夫是老了，還沒糊塗。",
      "@gold No. This would not pay my archers. ...I do not pay my archers. But it is the principle of the thing.|不去。這點錢，還不夠給弓手發餉。……老夫是沒給他們發餉。可理是這麼個理。",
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
      "I am nobody in particular, {who}. That is how I came past your guards. But I bring you a message. We should like you to join us.|我不是什麼要緊人，{who}，所以衛兵沒攔我。只是我帶了句話來：我家主公想請您過去。",
      "@vs:sunquan You are still up. I told the kitchen that you would be. Eat this first, and then I have something serious to say.|您果然還沒睡，我同廚下就是這麼說的。先把這碗吃了，然後我有正經話要說。",
      "@vs:sunshangxiang You would have shot at anybody else, my lady, so they sent me. Would you unstring that, while we talk?|換了旁人，郡主早放箭了，所以他們才派我來。咱們說話，您先把弦卸了可好？",
      "@vs:daqiao I saw your lamp, my lady, and I thought that somebody ought to ask how you are, before anybody asked you for anything.|望見夫人的燈，我就想，在求夫人什麼之前，總該有人先問一聲：您還好麼？",
      "@vs:caiwenji,year>=207 They say that you walked home from the far north with nothing but your songs. I should like to walk you a little further.|聽說您從塞外一路走回來，隨身只有幾支曲子。我想陪您再多走一程。",
    ],
    spyHear: [
      "Softly, or you will wake the children. ...They are not mine. They came in with the last carts. Tell me quietly.|小聲些，別吵醒孩子。……不是我的，是隨前頭那批逃難的車來的。輕輕說罷。",
      "@with:sunquan There is somebody in this house who cannot sleep if he hears voices. Come out on the steps, and tell me there.|這屋裡有個人，一聽見說話聲便睡不着。到臺階上來，在那兒說。",
      "@there:sunquan Before you begin. Is Sun Quan sleeping, over there? Does somebody take the lamp away, or does he read until morning? ...Go on.|先容我問一句，仲謀在那邊睡得可好？夜裡可有人把燈拿走？不然他要看書到天亮的。……您說罷。",
      "@vslord:liubei From Lord Liu? I have fed a good many who walked behind him. They were very hungry, and they never blamed him. Go on.|您是劉使君的人？跟着他走的百姓，我給他們盛過不少飯。餓成那樣，也沒一個怨他。……您說。",
      "@vslord:caocao,year>=194 From Lord Cao? Then you came through Xu Province. Does anyone live along that road yet? ...I only ask. My mother and I used to.|曹公那邊來的？那是走徐州那條道罷。沿途可又有人家了？……隨口問問。我和母親從前就住在那兒。",
    ],
    spyPitch: [
      "@!dread I look at a lord, {who}, and I ask whether he would stop his cart for a stranger. I have been the stranger. Mine stopped.|{who}，我看一位主公，只問他肯不肯為個生人停下車來。我當過那個生人。我家主公停了車。",
      "@unhappy You thank the girl who brings your tea, {who}. Nobody here thanks you. I notice such things. As a rule, I am the one with the tea.|{who}，丫頭給您端茶，您會道謝。這裡卻沒人謝過您。我留意得到，因為端茶的往往是我。",
      "@mate {friend} never says your name, {who}, but always stops for a breath just before it. That is how I know that you are missed.|{friend}從不提您的名字，只是話到嘴邊，總要頓一頓。{who}，我看得出來，是想您了。",
      "@fall My cart takes people out of this town tonight, {who}. They have all begged a place in it for somebody else. I kept one for you.|{who}，今夜我的車要接人出城。人人都來求我留個座位，都是替別人求的。還有一個，我替您留着。",
      "@treasure This is {item}. They were going to send a speech with it. I said that you had been on your feet all day, and would rather rest.|這是{item}。他們本想再附一大篇話，我說您站了一整天，不如免了。心意都在這裡，您收下罷。",
      "@virtue I used to take water to my lord's prisoners, {who}. He told me to use the good cups, and not to say that it was he.|{who}，我給我家主公的俘虜送過水。他吩咐用好杯子盛，還囑我別說是他的意思。",
      "@with:sunquan Sun Quan writes every kindness down in a book, {who}, to be sure of returning it. If you came, he would begin a page for you.|孫仲謀有個簿子，誰待他好，他都記上，怕忘了還。{who}，您若肯來，他準會替您也開一頁。",
    ],
    spyJoin: [
      "Yes, I will come. You say that I am needed there, and I never could refuse that. Let me bank up the fire, and say where the rice is.|好，我跟您走。您說那邊用得着我，這樣的話，我向來推不掉。容我先把火封好，寫明米放在哪兒。",
      "@there:sunquan Never mind what they told you to say. Is Sun Quan eating? ...I see. Then I am coming. Bring that lamp.|他們教您說什麼，都先別管。仲謀肯吃飯麼？……我曉得了。那我這就走。把燈帶上。",
      "@unhappy Yes. Nobody here will notice that I have gone, until the lamps are not lit. I think that is my reason. I never said it aloud before.|好，我走。要等到沒人點燈，他們才會發覺我不在。想來這便是緣故了。這話，我還是頭一回說出口。",
    ],
    spyNo: [
      "There is an old woman in this street whom nobody remembers but me, and she has her medicine at dawn. No. But thank you for asking me.|這條街上有位老婆婆，除了我沒人記得她。天一亮，她要吃藥。不了。難為您還想到我。",
      "@with:sunquan No, {who}. Sun Quan says that he could manage very well without me. He says it while he is looking for his seal.|{who}，我不去。仲謀說沒有我他也過得好好的。說這話時，他正滿屋子找自己的印。",
      "@treasure It is lovely, but no. Give {item} to whoever has been holding your horse. That is the one who is cold tonight.|真好看，可我不能收。{item}就送給替您牽馬的那一位罷。今夜受凍的是人家。",
      "@again That is twice now that they have sent somebody all this way. You must be hungry. Take some cakes for the road. It is still no.|你們那邊這是第二回來人了。路這樣遠，您也餓了罷，帶幾塊餅路上吃。至於那件事，還是不成。",
      "@vslord:caocao,year>=194 No, {who}. I lived in Xu Province when your lord's army came through it. I saw what it left behind.|不去，{who}。貴主公的大軍過徐州時，我就住在那裡。大軍過後是什麼樣子，我親眼見過。",
    ],
    spyTrap: [
      "I count the supper bowls every night, {who}, and there was one too many. So I knew that we had a spy. ...Was the soup hot, at least?|我夜夜都要數碗，{who}。今晚多用了一隻，我便知道來了細作。……那碗湯，總還是熱的罷？",
    ],
    spyCaught: [
      "I shall walk by myself, thank you. You might hold the lamp, if you would like something to do.|多謝，我自己走。您若想找點事做，就替我掌着燈罷。",
    ],
    spyCell: [
      "Your guards have had no supper, {lord}, and I am in no hurry. I would rather be questioned by people who have eaten.|{lord}的衛士還沒吃晚飯呢。我不急。等他們吃過了，再來審我不遲。",
      "@vslord:caocao You have given me a cell with a window, Lord Cao. That was kind. The woman next to me has none. Might we change?|曹公給我一間有窗的牢房，多謝費心。隔壁那位大嫂那間沒有窗。可否讓我們換一換？",
    ],
    spyLetter: [
      "{lord}: I was happy here on many days. Nobody ever asked, so I write it down. But I am needed elsewhere. The winter coats are counted.|{lord}：我在這裡，有好些日子過得很快活，只是那邊更用得着我。冬衣都點過數，寫了記號。",
    ],
    allyGo: [
      "Might the gift go in something plain, my lord? {who} ought to be able to say no without being ashamed of it.|主公，禮物可否用素淨些的匣子裝？{who}若想推辭，也不至於難為情。",
    ],
    allyAsk: [
      "My lord offers you an alliance, {who}. I was to say so at the end. But you looked worried, and it is good news.|{who}，我家主公願與您結盟。這話本該留到最後說，可我看您神色不安，想先叫您知道是好消息。",
      "@vs:liubei They say that you ask a caller whether he has eaten, Lord Liu, before you ask why he came. I have, thank you. I came about an alliance.|人說使君見了來客，先問吃過飯沒有，再問來意。多謝，我吃過了。我是為結盟來的。",
      "@vs:dongzhuo You need not frown at me, Chancellor. I have carried soup to angrier men. My lord offers you an alliance, and quite politely.|相國不必瞪我。比您火氣更大的人，我也給他們端過湯。我家主公想與您結盟，是一番好意。",
    ],
    allyPitch: [
      "I sit with the widows on our side, {who}. I am told that yours say the very same things. If we were allies, there would be fewer of them.|我常陪我們這邊的寡婦坐坐，{who}。聽說您那邊的，說的也是一樣的話。結了盟，這樣的人就能少些。",
      "@near Along the border they marry one another, {who}, and they share a well. It is only the two of you who have not been told.|邊境上，兩家的人早就結了親，還共用一口井。{who}，只有您二位沒人告訴。",
      "@foe My lord is afraid of {foe}, {who}. He would not like me to have said it. I thought that one of us had better be the first.|{who}，我家主公怕{foe}。這話他不會願意我說的。只是我想，你我兩家，總得有一個先說出來。",
    ],
    allyFor: [
      "If you say yes to {who}, my lord, I can send four hundred of the wall guard home for the harvest. I have made out the list.|主公若應了{who}，我便能讓四百名守城的弟兄回家收秋。名冊已經抄好了。",
    ],
    allyAgainst: [
      "They never thanked the boy who held their horses, my lord. People who forget small thanks forget promises too. I would not.|主公，來使沒向牽馬的孩子道一聲謝。小事上不記得人家的好，大事上也未必記得守約。我看不要答應。",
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
      "@vs:manchong You once crept into Xu Huang's camp by night, and talked him into changing sides. Tonight it is your turn to listen. Do you mind?|當年你夜訪徐晃，一席話便勸得他跟你走了。今夜換我來勸你。聽一聽，如何？",
    ],
    spyPitch: [
      "@lord:sunquan I once gave half my rice to a stranger at the gate, {who}, and he was Zhou Yu. I have believed in strangers at the gate ever since.|當年有個生人登門借糧，我分了他一半，他便是周瑜。{who}，從此我最信登門的生人。你也信一回。",
      "@gold I ought to speak of my lord's high regard for you, {who}. Really it is only that I cannot bear to see anybody so badly paid.|照理，該說一番主公如何敬重你的話，{who}。其實不過是我見不得有人本事這樣好，俸祿這樣薄。",
      "@unhappy You have been counting on your fingers since I came in, {who}. Is it the years they have kept you waiting? My lord never kept me waiting.|我進門到現在，你一直在掐指頭，{who}。算的是人家叫你等了多少年罷？我家主公，從沒叫我等過。",
    ],
    spyCaught: [
      "Quite right, quite right. I am your prisoner. Would somebody tell them at home to do their own worrying now? It was always my part.|應當的，應當的，我跟你們走。只勞哪位給我家裡捎句話：往後得換旁人操心了。這差事，一向是我的。",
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
      "@vslord:caocao,year>=208 I once told my lord to surrender to yours, {who}. I was wrong, and I am still reproached for it. Tonight I shall tell you why.|老夫勸過自家主公降你家主公，{who}，至今還受人埋怨。是老夫看錯了人。今夜就說說，錯在哪裡。",
    ],
    spyPitch: [
      "My lord shouts at me, and slams the door, and in the morning he comes and asks me what I think. Does yours do the last part, {who}?|我家主公同老夫吵，摔門而去，第二天一早又來問老夫的意思。{who}，你家主公，可有這後半截？",
      "@unhappy You have sent up three memorials, {who}, and they were sound. There was a wrong character in the last. Nobody there noticed even that.|你上過三道書，{who}，道理都對。末一道寫錯了一個字。那邊竟連這個，也沒有人看出來。",
      "@great,lord:sunquan I have scolded my lord since he was eighteen, {who}. I do not take such trouble over people who are not worth it.|我家主公，老夫從他十八歲罵到如今。{who}，不值得的人，老夫是不費這個力氣的。",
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
      "@vs:lidian Lu Bu's men killed your uncle, Li Dian, and now you dine with one of them. I know what such dinners are like. May I sit?|李典，呂布的人殺了你叔父，你卻天天與呂布舊將同席。那種飯是什麼滋味，我懂。我能坐下麼？",
    ],
    spyPitch: [
      "I was fifteen when my father was killed. They gave me his men to lead, and never once treated me as a child. Come and see, {who}.|我爹戰死時，我才十五歲。人家把我爹的兵交給我帶，從沒當我是孩子。{who}，你來看看就知道。",
      "@with:ganning Nobody there will tell you to forgive anybody, {who}. I dine with the man who shot my father. They seat us at opposite ends.|那邊沒人會勸你原諒誰，{who}。射死我爹的人，我天天與他同席。他們只是讓我倆各坐一頭。",
      "@lord:sunquan,year>=216 When I crawled out of the river at Hefei, {who}, my lord was still on the bank, waiting for me. That is why I serve him.|合肥那一仗，我從河裡爬上來，主公還站在岸上等我，人人都勸他先走。{who}，所以我跟定了他。",
    ],
    spyCaught: [
      "All right. ...I have been in deeper water than this. You need not hold the arm. I am not going to run and leave the horse.|好罷。……比這更深的水，我也蹚過。胳膊不用抓着。馬還在這兒，我不會丟下牠跑。",
    ],
  },

  // ───────── Cheng Pu: three lords of one family ─────────
  chengpu: {
    spyGo: [
      "I have fought all my life, my lord, and this is the first time that anybody has sent me in by a window. Where is {who}?|老臣打了一輩子仗，主公，叫老臣鑽窗戶的，您還是頭一位。{who}住哪一間？",
    ],
    spyAsk: [
      "I have no tricks, {who}, only a bad knee and a plain question. Will you come over to us, before your sentry comes round again?|老夫不會使詐，{who}。只有一條壞腿，一句直話：趁哨兵還沒繞回來，你肯不肯到我們這邊來？",
      "@vs:zhangliao You were a boy behind Lu Bu when I fought him before Luoyang, General Zhang. Few of us are left from that day. Come and join me.|當年洛陽城外，將軍還是少年，跟在呂布身後，老夫就在對面陣中。那日的人，不多了。過來做個伴罷。",
    ],
    spyPitch: [
      "@lord:sunquan I was rude to Zhou Yu for a year, {who}, and he never answered me back. In the end I was ashamed. One improves, over there.|老夫曾給了周瑜一整年的臉色，{who}，他一句也不計較，到頭來是老夫羞愧。在我們那邊，人會長進的。",
      "@unhappy You have served here for years, {who}, and they seat a younger man above you. It happened to me, but mine was worth it. Is yours?|{who}，你在這裡賣了多少年命，坐你上首的卻是個後生。老夫也遇過，不過那一位當得起。你這一位呢？",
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
      "I used to come into houses this way for a living, {who}. It is the first time that I have brought anything in. I bring you an offer.|{who}，我從前靠這樣進人家的門過活。往裡頭帶東西，這還是頭一回：我給你帶來一條出路。",
      "@vs:zangba You were robbing a hill while I was robbing a river, Zang Ba. Then somebody asked each of us in to dinner. How is yours?|臧霸，你在山上做買賣的時候，我在江上做。後來各有人請我們進門吃飯。你那一家，飯菜如何？",
    ],
    spyPitch: [
      "My lord looked in at my house once, and saw my wife's homespun. Next day there was silk for all of us, and no word sent with it.|主公有一回到我家，看見拙荊穿的是粗布。第二天，全家的綢緞都送到了，一句話也沒附。",
      "@unhappy When I first dined with them, {who}, they knew that I had been a robber, and poured my wine all the same. Here you stand by the door.|{who}，我頭一回入席，人人都知道我做過水賊，照樣給我斟酒。這裡呢，叫你在門邊一站好些年。",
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
      "They said: quietly. So I am coming quietly. ...I am sorry about the door.|他們囑咐過，別出聲。所以我不出聲，跟你們走。……那扇門是我撞壞的，對不住。",
    ],
  },

  // ───────── Xu Sheng: two hundred men, and towers of cloth ─────────
  xusheng: {
    spyGo: [
      "@lord:sunquan Two hundred men were enough for a whole fleet of Huang Zu's, my lord. For {who} I shall not need the two hundred.|當年擋黃祖那支水軍，兩百人就夠了。見{who}一個，這兩百人也不必帶，主公。",
    ],
    spyAsk: [
      "Your wall has eleven towers, {who}, and three of them are painted cloth. I told nobody. I would sooner have you with us than beat you.|{who}，你城上十一座望樓，有三座是布畫的。我沒告訴旁人。與其破你的城，不如請你過來。",
      "@vs:zhuling Your lord sent Yu Jin with thirty riders to take your army from you, General Zhu. What had you done wrong? I came to ask.|朱將軍，貴主公遣于禁帶三十騎，便收了你的兵營。你究竟做錯了什麼？我來，就是想問這一句。",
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
      "I have come without an army, {who}. It is easier to hear me that way. My lord offers you an alliance, and sent me to say so.|{who}，這回我沒帶兵來，說話也聽得清楚些。我主願與貴國結盟，差我送這句話。",
      "@vs:caopi Your envoy would not get down from his carriage for us, and I wept with anger. Now my lord sends me to ask for an alliance. He means it.|當日貴使到我國門前，不肯下車，我當眾氣哭了。主公偏差我來求盟。可見是真心。",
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
      "@vs:caozhen They say that you once shot a tiger from the saddle, General Cao. We could use such an arm. Will you hear me, before you shoot?|聽說曹將軍年少時，在馬上射死過猛虎。這樣的身手，我們正用得着。先聽我說幾句，再放箭，成不成？",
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
      "The last man I tried to win over, {who}, was my own brother, and he very nearly won me instead. So I ask without much hope. Will you come?|上回我這樣勸人，{who}，勸的是舍弟，末了險些反被他勸走。所以今夜不敢存太大指望。你肯不肯來？",
      "@vs:sunguan You are a Sun as well, General. My lord says that he cannot be a cousin to everyone of the name, but he would like to be one to you.|聽說將軍也姓孫。我家主公說，天下姓孫的，他攀不過來。不過將軍這門親，他倒想攀一攀。",
    ],
    spyPitch: [
      "@!with:zhugeliang Every month somebody tells my lord that I must be in league with my brother. He says that he had as soon doubt himself. Would yours, {who}?|月月都有人說我與舍弟暗通。我家主公說，疑子瑜，不如疑他自己。{who}，換了你家主公，肯這麼說麼？",
      "@mate {friend} asked me not to say who was behind this. I have such an honest face, {who}, that I thought you had better hear it at once.|{friend}囑我別說是誰的主意。可我這張臉藏不住事，{who}，不如一進門就告訴你。",
    ],
    spyCaught: [
      "Of course. You are only doing what you ought. If they want a likeness of me, say that it is a long face, and to bring more paper.|自然，自然，你也是盡職。若要畫我的影圖，先告訴畫師，我這張臉長，多備幾張紙。",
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
      "@gold It's gold, and it's all there. I counted it three times on the way, in the dark, by myself. ...It's nearly all there.|這是金子，一兩不少。路上黑燈瞎火，就我一個人，我數了三遍。……差不多一兩不少。",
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
      "Pan Zhang, {who}. My lord wants an alliance. That makes us friends. And friends don't search each other's baggage on the way out, do they?|在下潘璋。{who}，我主公想結盟，那咱們就是朋友。既是朋友，出門時就不翻人家行李了罷？",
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
      "@lord:sunquan I learned to write at the same desk as my lord, {who}. He copied from me, and owned up to it. I have never needed to know more.|{who}，我跟我家主公同一張書案上學的字。他抄我的，抄完自己認了。別的，我就不必再打聽了。",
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
      "I am Sun Huan, {who}. If you mean to refuse the Suns, I thought that you might like to have one of the family here to refuse.|在下孫桓，{who}，正是孫家的人。我想，你若要回絕，不如當面回絕一個姓孫的。",
    ],
    spyPitch: [
      "There are a great many of us, {who}, and we quarrel over dinner. But if one is in trouble, they all put down their chopsticks.|我們家人多，{who}，飯桌上總吵。可只要有一個出了事，滿桌人都會放下筷子。",
      "@year>=222 I was shut in at Yidao, {who}, and my side sent me word to wait, and not to be afraid. And then they came. I know nothing better of anyone.|我被圍在夷道時，{who}，他們捎來一句：且等着，不必怕。後來，果然來了。這樣的人，我信得過。",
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
      "My lord might have sent an older man to ask for this alliance, {who}. He sent one with his own name, so that you know whom to blame.|{who}，求盟這件事，我主本可派個年長的來。他派了個同姓的，日後若有差池，您也知道該找誰。",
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
      "@vs:zhangliao You're from the north, General, and so am I. In thirty years I've had nobody to talk to about snow. Come over to us.|將軍是北地人，我也是。三十年了，沒人能同我說說雪。到我們這邊來罷。",
    ],
    spyPitch: [
      "I have served the Suns since I was young, {who}. I never yet saw one of them run, and leave his men behind. That is all I know.|我從年輕時就跟着孫家，{who}，從沒見過哪一位丟下弟兄自己先跑。我就知道這個。",
      "@unhappy That bow of yours still has last year's string on it, {who}. If your lord cared what became of you, somebody would have changed it.|{who}，你那張弓，掛的還是去年的弦。主公若真看重你，早有人替你換了。",
    ],
    spyCaught: [
      "I got past the gate, and past the dog, and then I trod on a loose tile. ...My own fault. I'll come.|城門過了，狗也過了，偏偏踩着一片鬆瓦。……怪我自己。走罷。",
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
