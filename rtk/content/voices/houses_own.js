// What the lords themselves say when the last town of a house is taken (docs/VOICES.md). `houseLost`: the fallen lord, a
// prisoner before `{who}`, who took `{city}`, the last town. `houseWon`: the winner, to the hall, of the fallen lord `{who}`
// (`@held`: a prisoner before him; `@!held`: got away, or dead; neither: true both ways).
export default {
  caocao: {
    houseLost: [
      "I have lost many battles, {who}, and laughed after every one. Now {city} is gone, and I have no town left to laugh in. ...Ha! There it is.|我吃一回敗仗，便笑一回，{who}。如今{city}也丟了，再沒有一座城容我笑。……哈！還是笑了。",
      "@vs:yuanshao When we were boys, Yuan Shao, we stole a bride from her wedding, and my trick got us away. My last town is gone, and I have no trick left.|本初，你我年少時搶過人家新娘，是我使計脫的身。如今最後一座城也丟了，我可沒有計了。",
      "@vs:liubei,year>=199 I once told you over wine that there were only two heroes in the realm, you and I. I have lost my last town. I must have counted wrong.|玄德，當年青梅煮酒，我說天下英雄，唯你我二人。如今我基業盡失，看來是多算了一個。",
    ],
    houseWon: [
      "@held You have lost everything, {who}, and you still look me in the eye. I have officers who won battles for me and cannot do that.|{who}，你基業盡失，還敢正眼看我。我帳下打了勝仗的將領，有幾個還不敢呢。",
      "@!held {city} has fallen, and {who}'s house is no more. I tried to write a merry poem about it. It came out sad. They always do.|{city}已破，{who}基業成空。我本想作首痛快的詩，落筆卻盡是悲涼。回回都是如此。",
      "@held,vs:yuanshao You had more soldiers, more land, and more advisers than I had, old friend, and you lost it all. You never could make up your mind.|本初，我的老朋友。你兵多，地廣，謀士如雲，到頭來一座城也沒剩。你缺的，從來只是一個決斷。",
      "@vs:zhangxiu,year>=197,!with:dianwei/caoang,!there:dianwei/caoang My eldest son died at Wancheng, and so did Dian Wei, because of Zhang Xiu. I have taken his last town. It does not bring them back.|宛城一夜，我的長子和典韋，都死在張繡手裡。今日我奪了他最後一座城，可他們誰也回不來了。",
    ],
  },
  liubei: {
    houseLost: [
      "I sold straw sandals before I had a town, {who}. Now {city} is gone, and I have none again. My oath to the Han is not gone.|備本是賣草鞋的，{who}。如今{city}已失，又是一座城也沒有了。可扶漢的誓言，備沒有丟。",
      "@vs:caocao,year>=199 When you said over wine that only you and I were heroes, I dropped my chopsticks. I was afraid of a day like this, with my last town gone.|曹公當年煮酒，說英雄唯你我二人，備嚇得筷子都掉了。怕的便是今日，最後一座城也歸了你。",
      "@vs:lubu,year>=196 I took you in when you had nowhere to go, Lu Bu, and you took Xuzhou from me. Now you have {city} too. I have nothing left to give you.|奉先，當年你無處可去，是備收留了你，你卻奪了徐州。如今連{city}也拿去了，備再沒有什麼可給你了。",
    ],
    houseWon: [
      "@held I have lost my own towns so often, {who}, that I know what you lost at {city}. I cannot be proud of this day.|{who}，備自己丟城的日子多了，知道你今日丟的是什麼。得了{city}，備心裡並不得意。",
      "@!held {who}'s house has fallen. I wept when I heard, and some of you smiled at me. I would sooner be laughed at than grow used to this.|{who}家業已敗。備聽了便落淚，有人還笑備。笑便笑罷，備寧可被笑，也不願對這種事習以為常。",
      "@held,vs:lubu,year>=196 You saved me once with a single arrow, Lu Bu, and once you stole Xuzhou from me. Your last town has fallen, and I remember both.|奉先，當年你轅門射戟，救過備一回；你奪徐州，也有一回。今日你最後一座城破了，這兩件事，備都記得。",
      "@vs:caocao,year>=199 Cao Cao told me once that he and I were the only heroes in the realm. His last town has fallen today. I did not expect to feel so alone.|曹公曾說，天下英雄，唯他與備二人。今日他最後一座城破了。備沒有想到，心裡竟這樣冷清。",
    ],
  },
  sunjian: {
    houseLost: [
      "They call me the Tiger of Jiangdong, {who}. A tiger without a hill is still a tiger. But I grant you, {city} was my last hill.|人稱我江東之虎，{who}。虎沒了山，還是虎。不過我認，{city}是我最後一座山頭了。",
      "@vs:liubiao,year>=191 You barred my road once, Liu Biao, when I was bringing tired men home. I swore I'd make you pay. Instead, you have my last town.|劉景升，當年我帶着疲兵回鄉，你半路截殺。我發誓要討回這筆帳，誰知倒把最後一座城賠給了你。",
    ],
    houseWon: [
      "@held I'm always the first one up the ladder, {who}, so I know walls. Few were defended like {city}. You've lost your house, but not your name.|攻城登梯，我總是頭一個，{who}。像{city}這樣難啃的，沒見過幾座。你家業沒了，名聲可沒丟。",
      "@!held {city} is ours, and {who}'s whole house has come down with it. I've sons of my own. I don't cheer at such things as loudly as I used to.|{city}到手，{who}偌大的家業，一下子全倒了。我也是有兒子的人，見了這種事，歡呼都喊不響了。",
      "@vs:liubiao,year>=191 Liu Biao barred my way home from Luoyang once, and good men died on that road. His last town fell today. I promised them that it would.|當年我自洛陽回鄉，劉表半路截殺，折了我多少弟兄。今日他最後一座城破了。這一天，我答應過他們。",
    ],
  },
  sunce: {
    houseLost: [
      "I won my towns at a gallop, {who}, and you've got the last of them. Ha! Look at me. I hardly know how to stand still.|我的城，都是縱馬打下來的，{who}，如今最後一座也歸了你。哈！你看我，連站着不動都不會了。",
      "@vs:liubiao,!with:sunjian,!there:sunjian,year>=192 My father died fighting you, Liu Biao, and now I've lost our last town to you. Don't say you're sorry. I might believe you.|劉表，先父就死在跟你打的那一仗。如今我家最後一座城也輸給了你。別說什麼惋惜的話，我怕我會信。",
    ],
    houseWon: [
      "@held Ha! {who}! Nobody's ever made me fight as hard for a town as you did for {city}! You've lost your house, but what a fight! I salute you!|哈！{who}！沒有哪座城，像{city}這樣讓我打得吃力！你家業是沒了，可這一仗打得漂亮，我服！",
      "@!held They call me the Little Conqueror, and today I've earned it! {city} is ours, and {who}'s house is down! Who kept up with me? Nobody? Ha!|人家叫我小霸王，今日總算沒白叫！{city}是咱們的，{who}家倒了！剛才誰跟上我了？沒有？哈！",
      "@vs:liubiao,!with:sunjian,!there:sunjian,year>=192 My father went to fight Liu Biao, and never came home. Today Liu Biao's last town is mine. ...Leave me alone for a little, all of you.|先父去打劉表，再沒有回來。今日，劉表最後一座城歸我了。……諸位，讓我一個人靜一會兒。",
    ],
  },
  sunquan: {
    houseLost: [
      "My father and my brother left me all that they had won, {who}. I was only asked to keep it. {city} was the last of it.|父兄打下的基業，都交到我手裡，{who}。他們只要我守住。如今連最後的{city}，我也沒守住。",
      "Half my officers told me to yield, and half told me to fight. I chose to fight. {who}, I am the one to blame for {city}, and nobody else.|眾臣一半勸我降，一半勸我戰。{who}，是我選了戰。{city}之失，罪在我一人，與旁人無關。",
    ],
    houseWon: [
      "@held I was very young when I was given a house to keep, {who}. I have dreamed ever since of standing where you stand now.|{who}，我年紀輕輕便接掌家業。從那時起，便常做一個夢，夢見自己丟了城，站在你如今站的地方。",
      "@!held So {who}'s house is gone. Half of you told me that it could not be done. I'm glad that you said it, and gladder that I didn't listen.|{who}的基業沒了。當初諸位有一半說，這一仗打不得。你們敢說，我很高興。我沒聽，更高興。",
      "@vs:liubiao,!with:sunjian/sunce,!there:sunjian/sunce,year>=200 My father died fighting Liu Biao. My brother swore to finish it. It came down to me, and today Liu Biao's last town has fallen.|先父死於與劉表之戰，兄長立誓要了結此事，最後落到我肩上。今日，劉表最後一座城，破了。",
    ],
  },
  dongzhuo: {
    houseLost: [
      "I came out of the far west with a horse and a bad temper, {who}. You have my last town now. I still have the temper.|我從西涼出來時，只有一匹馬、一副壞脾氣，{who}。如今最後一座城叫你拿了。脾氣還在。",
      "@year>=190 I had an emperor in my fist, {who}, and the court knelt when I coughed. Now {city} is gone, and I am the one who kneels. Enjoy it.|天子在我手裡捏過，{who}。我咳一聲，滿朝都得跪。如今{city}丟了，輪到我跪你。你就樂吧。",
      "@vs:lubu,year>=190 I called you my son, Lu Bu, and you have taken my last town. I ought to have known. You killed the father you had before me.|奉先，我認你做兒子，你倒奪了我最後一座城。我早該料到。你從前那個義父，就是你親手殺的。",
    ],
    houseWon: [
      "@held Look at {who}, all of you! Last month this was a great lord. Think of it, the next time that one of you wants to disagree with me.|都來看看{who}！上個月還是一方諸侯。看清楚了。往後誰想跟我唱反調，先想想這副模樣。",
      "@!held {city} has fallen, and {who}'s house is finished! They used to call me a rough soldier from the west. Why is nobody saying it now?|{city}破了，{who}的家業完了！他們從前說我是西涼來的粗人。如今怎麼沒人說了？",
      "@held,vs:lubu,year>=190 You had the best horse and the strongest arm in the world, my boy, and you lost every town you had. You needed a father after all.|奉先吾兒，你有天下第一的馬，天下第一的武藝，還是把城丟了個精光。看來，你還是缺個義父。",
    ],
  },
  yuanshao: {
    houseLost: [
      "Four generations of my family held the highest offices of the Han, {who}. It ends with me, at {city}. What am I to tell my ancestors?|我袁家四世三公，{who}，到了我手裡，竟斷送在{city}。叫我如何向列祖列宗交代？",
      "My advisers gave me nine plans for saving {city}, {who}. They were all excellent. I was still choosing when your soldiers came in.|謀士們獻了九條計策，條條都能保住{city}，{who}。我還在挑，你的兵就進來了。",
      "@vs:caocao You used to follow me about when we were boys, Cao Cao. Now I stand in your hall, and my last town is yours. When did it turn round?|孟德，小時候是你跟在我後頭。如今我站在你堂下，最後一座城也歸了你。這是幾時顛倒過來的？",
    ],
    houseWon: [
      "@held Your house has fallen, {who}, and I ought to say something fitting. My advisers wrote me three speeches. I like them all.|{who}，你的基業已失，我本該說幾句合宜的話。謀士們擬了三篇，我看篇篇都好，正不知念哪一篇。",
      "@!held The house of {who} is no more. Let my ancestors be told. And let it be written that I decided on it myself, and quickly.|{who}的基業亡了。快去稟告家廟。再記上一筆：此事是我親自決斷的，而且決斷得很快。",
      "@vs:gongsunzan,year>=191 Gongsun Zan's white horses used to frighten the whole north. His last town has fallen, so I may say it now: they frightened me, too.|公孫瓚的白馬，從前嚇得北方人人喪膽。如今他最後一座城也破了，我才敢說一句：當年我也怕過。",
      "@held,vs:caocao Cao Cao! We have known each other since we were boys. You have lost your last town, and you are smiling. I never could see what was funny.|孟德！你我自小相識。如今你最後一座城都丟了，還在笑。到底有什麼好笑，我從來就看不出來。",
    ],
  },
  lubu: {
    houseLost: [
      "One against one, you would never have had {city}, {who}. You know it. Everybody in this hall knows it. See, nobody is laughing.|單打獨鬥，{city}輪不到你，{who}。你心裡清楚，堂上的人也清楚。你看，沒有一個人笑。",
      "@vs:dongzhuo,year>=190 You gave me a horse once, and for that I called you father. Now you have my last town. You always did get the better bargain.|你從前給我一匹馬，我就叫你義父。如今你又得了我最後一座城。每回買賣，都是你佔便宜。",
      "@vs:liubei,year>=196 I hit a halberd with one arrow, Liu Bei, to stop a war and save you. Now you have my last town. I should have missed.|玄德，當年我轅門射戟，一箭退兵，救了你。如今你奪了我最後一座城。那一箭，我該射偏的。",
    ],
    houseWon: [
      "@held Look up, {who}. You fought Lu Bu, and lost your house. Which of my blows was the best? Tell me. I like to hear it.|抬頭，{who}。你跟呂布打，把家業都輸了。說說看，我哪一戟最漂亮？我愛聽。",
      "@!held {who} has no town left. Who did that? Say the name. ...Louder.|{who}一座城也沒有了。是誰打的？說出名字來。……大聲點。",
      "@vs:dongzhuo,year>=192 I called Dong Zhuo father, and he threw a halberd at me. Today his last town is mine. Now we are even.|我叫過董卓義父，他卻拿手戟擲我。今日，他最後一座城歸我了。扯平了。",
    ],
  },
  zhangjiao: {
    houseLost: [
      "You have taken {city}, {who}, and they say that my house is gone. I never had a house. I had people who were hungry. They are everywhere.|{who}，{city}歸你了，人說我基業沒了。我哪有基業，只有一群挨餓的人。這樣的人，到處都是。",
      "I told my people that the Yellow Heaven would come. You came to {city} instead, {who}. I was wrong about the day, not about their suffering.|我對信眾說，黃天必來。{who}，來到{city}的卻是你。日子我說錯了，百姓的苦，我沒有說錯。",
    ],
    houseWon: [
      "@held I used to heal the sick, {who}, and I know that look. To lose a house is an illness, too. I am sorry that I have no herb for it.|{who}，我從前替人治病，認得這種臉色。丟了家業，也是一場大病。可惜，我沒有治這個的藥。",
      "@!held {who} had walls, and soldiers, and a great name. You had yellow scarves and bare feet. {city} is ours. Remember what you can do.|{who}有高牆，有精兵。你們只有黃巾一條，赤腳一雙。如今{city}是我們的了。記住，你們做得到。",
      "@held Nobody in your house told you what the villages were saying, {who}. I came to {city} to tell you. I am sorry that it took an army.|{who}，村裡百姓在說什麼，沒人告訴你。我到{city}來，就是要說給你聽。可惜，非帶着大軍不可。",
    ],
  },
  menghuo: {
    houseLost: [
      "You took {city} with a trick, {who}! I do not know what the trick was! But when I find out, it will NOT count!|你取{city}，一定使了詐，{who}！使的什麼詐，我還不知道！等我想出來，這回就不算！",
      "That was my last town, {who}. My wife will have a great deal to say about it. I would much rather stand here and talk to you.|那是我最後一座城，{who}。這事叫我婆娘知道，夠她念叨的。我寧可站在這裡，跟你多說幾句。",
      `I looked at the map. There is no town left where I can say "next time". All right, {who}. ALL RIGHT. This one counts.|我看過地圖了。再沒有一座城，容我說「下回再打」。好吧，{who}。好吧！這一回，算數。`,
    ],
    houseWon: [
      "@held HA! {who}! You have lost your last town! Say that it does not count! I always say it! ...You will not say it? Oh. Now I feel bad.|哈！{who}！你最後一座城都丟了！快說這回不算啊！我每回都說！……你不說？唉。這下我倒不好受了。",
      "@!held They said that people from the hills could never beat a great house! {who} has no house now! Beat the drums! Wake every parrot in {city}!|他們說，山裡人打不贏大戶人家！如今{who}的家業沒了！敲鼓！把{city}的鸚鵡全給我敲醒！",
      "@held Does the rope itch? It does! I KNOW! I have lost so many times, {who}! Nobody ever told me that it feels this odd to win!|繩子扎人吧？扎吧？我知道！{who}，我輸過好多回，誰也沒告訴我，贏了心裡會這麼怪！",
    ],
  },
  mateng: {
    houseLost: [
      "My ancestor said that a soldier should come home from war wrapped in horsehide. I lost {city}, {who}, and I am still alive. He would frown.|先祖伏波將軍說，男兒當馬革裹屍而還。{who}，我丟了{city}，人卻還活着。實在愧對先祖。",
      "I kept the west quiet for years with some horsemen and a great deal of patience, {who}. You have {city} now. You will need the patience.|這些年，我靠一支騎兵、一肚子耐性，保住西涼太平。{who}，{city}歸你了。這耐性，你也用得着。",
    ],
    houseWon: [
      "@held In Xiliang we fight all day, {who}, and share a fire at night. You have lost your house. You have not lost my respect.|我們西涼人，{who}，白日裡拚殺，夜裡還能圍着一堆火坐。你家業沒了，我照樣敬你。",
      "@!held {who} has no town left. Tell the riders that they may sleep without their armour tonight. Some have worn it since this war began.|{who}一座城也沒有了。叫弟兄們今夜把甲卸了，好好睡一覺。有人從開戰起，就一直穿着。",
      "@!held,!vs:zhangjiao/menghuo I took up arms for the Han, and today I brought down one of its own lords. {city} is ours. I hope that the emperor would understand.|我為漢室起兵，今日卻打垮了漢家一方諸侯。{city}到手了。但願天子能明白我這份心。",
    ],
  },
  machao: {
    houseLost: [
      "When I lose a battle, {who}, I get back on my horse and try again. This time there isn't a town left to ride home to.|打輸一仗，{who}，我上馬再來便是。可這一回，連一座能回去的城都沒有了。",
      "@vs:caocao,year>=212,!with:mateng,!there:mateng You killed my father, Cao Cao, and two hundred of my family. Now you have my last town. There's nothing left that you can take from me.|曹操，你殺我父親，殺我馬家二百餘口，如今又奪了我最後一座城。我再沒有什麼可以給你奪了。",
    ],
    houseWon: [
      "@held You hung on to {city} like a rider on a wild horse, {who}, and it threw you all the same. It's thrown me, too. I know how it hurts.|你守{city}，就像騎一匹野馬，{who}，死不鬆手，還是給摔了下來。我也摔過，知道有多疼。",
      "@!held That was {who}'s last town. My father would know what to say. All I can think of is how well the horses ran today.|{who}最後一座城也拿下了。換了我父親，必能說出一番道理。我只想說，今日這些馬，跑得真好。",
      "@vs:caocao,year>=212,!with:mateng,!there:mateng Father, brothers, all two hundred of you: Cao Cao has no town left. I thought that I'd shout it. I can only say it quietly.|父親，弟弟，馬家二百餘口：曹操一座城也沒有了。我原以為會大聲喊出來，誰知只能輕輕地說。",
    ],
  },
  liubiao: {
    houseLost: [
      "I kept the war away for so long, {who}, that my students thought it was only something in books. And now you have {city}, my last town.|老夫把戰火擋在外頭太久，{who}，學子們都當打仗只在書裡。如今，最後的{city}也歸你了。",
      "@vs:sunjian,year>=191 I barred your road once, Sun Jian, because Yuan Shao wrote and asked me to. It has cost me my last town. That was an expensive letter.|文台，當年半路攔你，是袁本初來信相託。如今賠上了老夫最後一座城。這封信，可真貴。",
      "@vs:sunce,!with:sunjian,!there:sunjian,year>=192 You have your father's eyes, Sun Ce. I never wished him dead. I wished him to go home. I have lost my last town, and I can say so at last.|伯符，你的眼神真像你父親。老夫從不想要他的命，只盼他退兵回家。如今城都丟了，總算能當面說一聲。",
    ],
    houseWon: [
      "@held Forgive me, {who}, I am not used to this. You have lost your house, and I, who never wanted a war, seem to have won one.|見笑了，{who}，老夫實在不慣這種場面。你丟了家業。老夫從沒想過打仗，竟打贏了一場。",
      "@!held They tell me that {who}'s house is finished. I asked whether it was quite necessary. They said that it had already happened.|他們說，{who}的基業已經完了。老夫問，當真非如此不可？他們答，已經如此了。",
      "@vs:sunjian Sun Jian's last town has fallen. Everyone calls him a tiger, and I am only an old scholar with a lamp. How very odd it all is.|孫堅最後一座城破了。人人稱他猛虎，老夫不過是個燈下讀書的老頭子。這世道，真是奇怪。",
    ],
  },
  gongsunzan: {
    houseLost: [
      "My white horses used to sweep the whole frontier, {who}. Now {city} is gone, and I came into your hall on foot. That hurts the most.|從前我的白馬橫掃邊塞，{who}。如今{city}丟了，我是走着進你這大堂的。最難受的，就是這個。",
      "@vs:yuanshao,year>=191 Your men killed my brother, Yuan Shao, and then you took my towns, one by one. You have the last of them. I still have not forgotten him.|本初，你的人殺了我弟弟，你又一座一座奪我的城，今日奪到最後一座。我弟弟的事，我還沒忘。",
    ],
    houseWon: [
      "@held On the frontier we ask one thing, {who}: did you leave your men? You did not. You lost {city} with them. I have nothing to say against you.|邊關上只問一件事，{who}：可曾丟下弟兄？你沒有，{city}是你們一起丟的。我沒有半句話好說你。",
      "@!held {city} is ours, and {who}'s house is down. When people see white horses now, they will not need to ask whose they are.|{city}拿下了，{who}家倒了。往後誰見了白馬，都不必再問是哪家的。",
      "@vs:yuanshao Four generations of great ministers, and Yuan Shao has lost his last town to a servant girl's son. I wish that my mother could see it.|四世三公的袁紹，最後一座城，竟輸給了我這個婢女生的兒子。真想讓我母親看看今日。",
    ],
  },
  yuanshu: {
    houseLost: [
      "I have not LOST {city}, {who}. A Yuan does not lose his last town. I am allowing you to look after it.|{city}丟了？誰說丟了，{who}？我袁家的人，怎會丟掉最後一座城？不過是暫且交給你照看。",
      "@year>=197 I have been Son of Heaven, {who}. I had the robes made, and everything. And now I have not one town. It is very inconsiderate of you.|我可是當過天子的，{who}。龍袍都做好了，如今竟連一座城都沒有。你這人，實在太不體諒了。",
      "@vs:yuanshao So the maid's son has the last town of the true heir. Do not smile like that, Yuan Shao. It is Father's smile, and you have no right to it.|婢女之子，竟奪了袁家正主最後一座城。本初，別那樣笑。你笑起來像父親，可你不配。",
    ],
    houseWon: [
      "@held You ought to be flattered, {who}. Your house was brought down by the Yuans. Most houses are brought down by nobody in particular.|你該覺得榮幸，{who}。你的基業，是敗在我袁家手裡。旁人敗亡，多半敗給了無名之輩。",
      "@!held So {who}'s house is finished. I knew that Heaven would see to it. I had only to sit here and be Yuan Shu.|{who}的基業果然完了。我早知天意如此。我只消坐在這裡，做我的袁公路便是。",
      "@vs:yuanshao Yuan Shao's last town is mine! The Yuan family had two heads, which was one too many. Now everybody can see that I am the true one.|本初最後一座城是我的了！袁家一向有兩個當家人，多了一個。正主是我，如今人人都看清楚了。",
    ],
  },
  zhanglu: {
    houseLost: [
      "I teach that misfortune comes from sins we have not confessed. The night before {city} fell, {who}, I confessed them all. It fell anyway.|我常說，禍事都因有過未悔。{city}城破前夜，我把平生過錯全悔了一遍，{who}。城還是破了。",
      "My grandfather taught people to mend a road when they had done wrong. I have lost his whole house, {who}. It will have to be a long road.|先祖教人，有了過錯便去修路。{who}，我把祖宗基業全丟了。這條路，怕是長得修不完。",
    ],
    houseWon: [
      "@held You have lost your house, {who}, and it was I who took it. I have told Heaven, and earth, and the water. I thought I should tell you.|{who}，你的基業沒了，是我取的。此事我已稟過天，稟過地，稟過水。想來也該當面對你說一聲。",
      "@!held {city} has fallen, and {who}'s house is no more. Please do not cheer yet. Sit down, and think of one person to whom you were unkind.|{city}破了，{who}的基業也沒了。諸位先別歡呼。都坐下，各想一個自己對不住的人。",
      "@!held {who}'s house has fallen. I prayed for {who} every night, and I also prayed that we would win. I hope that Heaven was not confused.|{who}的基業沒了。我夜夜替那一家祈福，也夜夜求我們得勝。但願上天聽了，沒有糊塗。",
    ],
  },
  kongrong: {
    houseLost: [
      "All I ever wanted was a hall full of guests and a full cup, {who}. Now {city} is gone, and I am the guest. Where do I sit?|座上客常滿，樽中酒不空，我平生所願如此，{who}。如今{city}沒了，輪到我做客。我坐哪兒？",
      "When I was four I gave my brothers the biggest pears, and was praised for it. Now you have {city} too, {who}. I have nothing left to give.|我四歲讓梨，人人誇我。{who}，誰知這一讓就是一輩子，今日連{city}也讓了，再沒有可讓的了。",
      "@vs:caocao You will say that my jokes cost me my last town, Cao Cao. They did not. They only cost me your friendship. My generalship cost me the town.|孟德，你必說，我這座城丟在一張嘴上。不然。我這張嘴，只丟了你我的交情。城，是我不會用兵丟的。",
    ],
    houseWon: [
      "@held I do not know what one says, {who}. Confucius left no advice. You have lost your house, and I have won, and I am more surprised than you.|{who}，我竟不知該說什麼，夫子也沒教過。你失了基業，我勝了。你我二人，恐怕是我更吃驚些。",
      "@!held {who}'s house has fallen, and I am the victor? I cannot tell the front of an army from the back! Which of you really did it?|{who}基業已失，勝的竟是我？我連軍陣的頭尾都分不清！諸位，到底是誰打贏的？",
      "@vs:caocao Cao Cao writes better verse than I do, and fights better battles. Yet his last town has fallen to me. I shall never be able to explain it.|曹操詩寫得比我好，仗也打得比我好。他最後一座城，竟落在我手裡。這道理，我對誰都講不清楚。",
    ],
  },
  shixie: {
    houseLost: [
      "I kept out of every war for years, {who}. I answered every letter, and offended nobody. And still you took {city}. What did I forget?|這些年，老夫哪一場仗都沒沾，{who}，來信必回，誰也不得罪。你還是奪了{city}。老夫漏了什麼？",
      "I have read how houses end, in all the histories, {who}. Not one of them says how quiet it is afterwards. {city} was my last.|歷代興亡，老夫在史書上讀得多了，{who}。沒有一本說過，亡了之後竟這樣靜。{city}是最後一座。",
    ],
    houseWon: [
      "@held You must be worn out, {who}, and so am I. I am much too old to be taking away anybody's last town.|你必定累壞了，{who}，老夫也是。這把年紀，還去奪人家最後一座城，真是不像話。",
      "@!held {who}'s house has fallen. The Spring and Autumn Annals tell of fifty-two states that fell. I wrote notes on them. I never meant to add one.|{who}的基業沒了。《春秋》裡頭，亡國五十有二，老夫一一注過。沒想到，自己也添了一個。",
      "@held You have lost your house, {who}, and I never even disliked you. I was told that you would attack me. I expect they told you the same of me.|你失了基業，{who}，老夫其實並不恨你。人家說你要來打我。想來也有人對你說，老夫要去打你。",
    ],
  },
  zhangxiu: {
    houseLost: [
      "I'm a horseman, {who}. I never knew what to do with a town. Now I've lost {city}, my last one, and it turns out I was fond of it.|我是個騎馬打仗的，{who}，從來不懂怎麼管城。如今最後的{city}丟了，才知道自己竟捨不得。",
      "@year>=197 I know how to hand over a town, {who}. I've done it before. One bows, and gives up the keys. You didn't wait for the keys to {city}.|獻城的規矩我懂，{who}，我做過，先下拜，再交鑰匙。{city}你沒等我交鑰匙，就打進來了。",
      "@vs:caocao,year>=197 I surrendered to you once, Lord Cao, and you took my uncle's widow, so I fought you. Now you have my last town. I'd still do it again.|曹公，我降過你一回，你佔了我嬸娘，我才反的。如今我最後一座城也丟了。再來一回，我照樣反。",
    ],
    houseWon: [
      "@held You've lost your last town, {who}. I know how long the walk is from that door to where you're standing. You did it better than I did.|你最後一座城丟了，{who}。從門口走到你那裡，這段路有多長，我知道。你走得比我像樣。",
      "@!held We've taken {who}'s last town. I'm so used to losing that I had the horses saddled for the retreat. Somebody had better feed them.|{who}最後一座城拿下了。我敗慣了，連撤退的馬都備好了鞍。誰去把鞍卸了，餵餵牠們吧。",
      "@vs:caocao,year>=197 Cao Cao accepted my surrender once, and then he took my uncle's widow. Today his last town is mine. I wish that my uncle could know it.|曹操當年受了我的降，又佔了我嬸娘。今日，他最後一座城歸我了。但願叔父地下有知。",
    ],
  },
  hanxuan: {
    houseLost: [
      "I never trusted anybody, {who}! I had them all watched, and I had the watchers watched! And I've STILL lost {city}! How?|我誰都沒信過，{who}！人人都派人盯着，盯人的也派人盯着！{city}還是丟了！怎麼會丟的？",
      "My officers all swear that they did their best! Then how did you get my last town, {who}? One of them is lying! Perhaps all of them!|他們個個都發誓說盡了力！那我最後一座城，怎麼會歸了你，{who}？一定有人說謊！說不定全在說謊！",
    ],
    houseWon: [
      "@held Don't come any closer, {who}! You've lost your house, so you've nothing left to be afraid of! That's the worst kind! Why are you smiling?|別過來，{who}！你家業都沒了，再沒什麼好怕的，這種人最可怕！你笑什麼？",
      "@!held {city} is mine, and {who}'s house is finished! That was too easy! Why was it so easy? Is it a trap? Shut the doors!|{city}是我的了，{who}的家業完了！太容易了！怎麼會這麼容易？莫非是計？快關門！",
      "@held Now you know how it feels, {who}! To look at your own officers, and wonder which of them lost {city} for you! I've felt it for YEARS!|{who}，這下你也嘗到滋味了吧！看着自己的部下，猜是誰害你丟了{city}！這滋味，我嘗了好多年！",
    ],
  },
};
