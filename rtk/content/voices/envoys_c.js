// On an errand to another house (docs/VOICES.md): the house of Sun, and the men of Shu and the south.
export default {
  sunjian: {
    allyHear: [
      "You ask a tiger to lie down beside you, {who}. He may. First he wants to know where you mean to put your feet.|{who}，你請虎臥在榻邊，臥也臥得。先說說，你的腳打算往哪裡放？",
      "@year>=191 I have had allies, {who}. One of them counted my rice while my men starved. What does your lord count?|{who}，盟友我有過。我的弟兄挨餓，他在後頭數我的糧。你主公數的是什麼？",
      "@again You again, {who}? I thought my last no was a good loud one. What has changed since?|{who}，又是你？上回那聲「不」，我說得夠響了。如今有什麼不同？",
      "@weak Your lord has one gate and a bold face, {who}. I began with less. Go on, I'm listening.|{who}，你主公只有一道城門，臉色倒硬。我起家時還不如他。說吧，我聽着。",
      "@vslord:dongzhuo I had his neck within reach once, and my commander was too polite. I'm still cross about it, {who}. Talk fast.|當年我勸上官斬了他，上官下不了手。這口氣我憋到今天。{who}，有話快講。",
      "@vslord:dongzhuo,year>=191 He offered my son a bride once. The matchmaker went home at a run. Whom has he got left, {who}? A niece?|上回他要把女兒許給我兒子，媒人是跑着回去的。{who}，這回又輪到誰？姪女？",
      "@vslord:yuanshao Benchu likes the head of the table, {who}. Does he mean to ride this time, or only to pour?|本初愛坐上席。{who}，這回他是真要上馬，還是又要主持酒宴？",
      "@vslord:liubei Xuande and I were at Wan together, when nobody knew either of us. Does he still give up his horse to the wounded, {who}?|當年打宛城，我和玄德都在，那時誰也不認得我們。{who}，他如今還把馬讓給傷兵騎嗎？",
      "@vslord:zhangjiao I went up the wall at Wan with your arrows in my shield, {who}. Your people stood. I've never told one of you so.|當年我登宛城，盾上插滿黃巾的箭。{who}，你們的人站得住。這話，我從沒對你們說過。",
      "@vslord:caocao,year>=191 Of all those lords, only Mengde and I ever went after Dong Zhuo, {who}. For that, I'll hear you to the end. Go on.|十八路諸侯，真去追董卓的，除了我就是孟德。{who}，衝着這個，我聽你說完。",
      "@vslord:lubu Ding Yuan took him for a son, {who}, and where is Ding Yuan? What am I to be, an uncle?|丁原收他作義子，丁原如今何在？{who}，輪到我了，是要我做他叔父嗎？",
      "@vslord:menghuo They tell me your king never counts a defeat that he didn't agree to, {who}. I think I'd like him. Is it true?|聽說你們大王，自己不認輸，便不算輸。{who}，這人合我脾胃。可是真的？",
    ],
    allyYes: [
      "Good. Whoever marches on {who}, I'll be there before the messenger has his boots off.|好。誰去打{who}，報信的靴子還沒脫，我的兵就到了。",
      "Done. I don't put my word on silk. I put it on a horse, in front, where {who} can see it.|成。我的信義不寫在絹上。它騎在馬上，走在最前頭，請{who}自己看。",
      "@vslord:liubei Tell Xuande yes. My boys would sooner meet his two brothers than the Emperor.|告訴玄德，成。我家那幾個小子，寧可見他兩個義弟，也不想見天子。",
      "@vslord:caocao Agreed. Mengde thinks fast and I ride fast. Heaven help whoever has a slow horse.|成。孟德腦子快，我馬快。誰家的馬慢，誰自求多福吧。",
      "@vslord:yuanshao Very well. Let Benchu keep the high seat. I only ever wanted somebody up there to say 'charge'.|行。上席讓本初坐去。那把椅子我不稀罕，我只等上頭有人說一個「衝」字。",
      "@vslord:lubu Yes. Let him ride on my left. I like that horse where I can see it, and the man on it, too.|行。叫他走我左邊。那匹馬，我要看得見。馬上那個人，也一樣。",
      "@vslord:zhangjiao Hungry men made you, and thieves in silk made them hungry. I can march beside that. Not behind it.|黃巾是餓出來的，餓他們的是穿綢緞的賊。這樣的隊伍，我肯並肩走，但不跟在後頭。",
      "@vslord:dongzhuo I swore that I'd see his head on a pole. ...It will keep. Tell him that. It will keep.|我發過誓，要看他懸首示眾。……先記着吧。你就這樣回他：先記着。",
      "@vslord:menghuo Your king fights in front, and so do I. We shall need a wider road. Yes!|你們大王打仗走最前頭，我也是。那這路得開寬些。成！",
    ],
    allyNo: [
      "No. A tiger that hunts with the pack ends up waiting for his share.|不成。虎跟着狼群打獵，到頭來得等人分肉。",
      "Tell {who} that I read it to the end. There was a great deal about friendship, and nothing about who goes first. No.|告訴{who}，信我從頭讀到尾。滿紙交情，就沒提誰打頭陣。不成。",
      "@year>=191 No. I've only the one back, and I showed it to an ally before. Go home by daylight. Nobody will touch you.|不成。我只有一個後背，從前交給過盟友，夠了。趁天亮回去，沒人動你。",
      "@vslord:dongzhuo Join hands with the man who shook the throne? You may keep your head. Go, and go quickly!|他蕩覆王室，我豈肯與他聯手！吾不斬汝，汝當速去！",
      "@vslord:yuanshao,year>=191 He called me a thief over a piece of jade, with his hand on his sword. Let him make his treaty with the jade.|為了一塊玉，他按着劍指我作賊。叫他找那塊玉結盟去。",
      "@vslord:lubu No. I should sleep badly beside a man who looks at my horse like that.|不成。他那樣盯着我的馬看，睡在他旁邊，我合不上眼。",
      "@vslord:liubei I like Xuande too well. An ally I can afford to lose. Him I should have to go back for. No.|我太喜歡玄德了。盟友折得起，他，我非得回頭去救不可。不成。",
      "@vslord:caocao When Mengde explains what is good for me, I put my hand on my purse. No.|孟德把我的好處說得這樣明白。他一替人着想，我就先摸摸錢袋。不成。",
      "@vslord:zhangjiao At Wan I buried men who had been farmers a year before, yours and mine. I can't ask the rest to drink to it.|宛城下我埋過兩邊的人，頭一年都還在種田。叫活着的去敬這杯酒，我開不了口。",
      "@vslord:menghuo From your king's forest to my river is a month's march. By then I'd have won it, or lost it. Thank him, though.|從你們大王的林子到我的大江，要走一個月。等他到，我早打完了。替我謝他。",
    ],
    allyEnd: [
      "Tell {who} to put his armour on. I am coming from the front, by the big road, and I am always early.|告訴{who}，把甲披上。我從正面來，走大路，而且向來早到。",
      "My ancestor says that war is deceit. I say, send {who} a letter first. The old man never had sons looking on.|先祖說兵者詭道。我說，先給{who}下書。老人家當年寫書，可沒有兒子在旁邊看着。",
      "@vslord:yuanshao All those banquets, and nobody drew a sword at one of them. Tell Benchu that I am leaving the table.|酒宴吃了那麼多回，刀一次也沒拔過。告訴本初，我離席了。",
      "@vslord:dongzhuo There is an old score that I let lie, and it has lain there stinking. Sharpen everything.|有筆舊帳我擱下沒算，擱得都發臭了。刀槍，全都磨上。",
      "@vslord:lubu Better that I say it to him than he to me. When he changes his mind, he doesn't use words.|與其等他開口，不如我先說。他翻臉，是不用嘴的。",
      "@vslord:liubei This is the worst letter I ever wrote. When you read it to Xuande, have him sit down first.|這是我寫過最難的一封信。唸給玄德聽的時候，請他先坐下。",
      "@vslord:caocao Write to Mengde that it's over. He'll be up on his walls before the ink dries. Good! I want him ready.|給孟德下書，到此為止。墨還沒乾，他必已上了城頭。好！我就要他備好。",
    ],
    allyHurt: [
      "So the tiger went to sleep with his back to the door. Once. Saddle my horse.|虎也有背着門睡覺的時候。就這一回。備馬。",
      "{who} let me hear it before he let me feel it. There are worse. Now sound the horns.|先叫我知道，再叫我吃疼，{who}還不算最壞的。好了，吹角。",
      "@with:sunce I left that side open because {who} was on it. My eldest told me not to. I owe that boy a horse.|那一邊沒設防，因為那邊是{who}。老大勸過我，我沒聽。欠這小子一匹馬。",
      "@vslord:yuanshao Four generations of high office, and not one of them taught him to keep a promise. Fetch my red hood.|四世三公，竟沒一代教過他守信。把我的赤幘拿來。",
      "@vslord:lubu What did I expect? I shook hands with Fengxian and never counted my fingers after.|我還指望什麼？跟奉先握過手，也不數數指頭還剩幾根。",
      "@vslord:dongzhuo Good! I have felt unwashed ever since I swore to it. Which road is the shortest?|好！立了那個盟，我總覺得身上沒洗乾淨。說，哪條路最近？",
      "@vslord:caocao Mengde never does this without a reason. So he is afraid of us. Good. Bring the map.|孟德從不無故翻臉。他翻了，就是怕我們了。好，拿地圖來。",
      "@vslord:liubei If it's Xuande, then somebody has lied to one of us. We'll fight. But I want to know who it was.|若是玄德，必是有人對他或對我說了謊。仗照打，那個人，我也要找出來。",
    ],
    spyLost: [
      "By night? There's a gate, and there's daylight. If {who} had only said it, I'd have given a horse for the road.|夜裡走的？城門開着，天也亮過。{who}說一聲，我還送匹馬上路。",
      "Don't chase. Nobody leaves a tiger without being frightened for a week first. {who} has paid for it.|別追了。敢離開虎身邊的，總要提心吊膽好些天。{who}已經付過帳了。",
      "Put {who}'s cup away. Don't break it. I want it back on this table one day, and {who} behind it.|把{who}的杯子收起來，別砸。哪天我要它回到席上，人也一起回來。",
      "@vslord:dongzhuo To him? Of all the doors in the world! Could {who} not smell it from the road?|投他去了？天下那麼多扇門！{who}在路上，就沒聞見那股味？",
      "@vs:huanggai Gongfu? He came to me before I had a name worth coming to. ...No. Leave me alone for a while.|公覆？我還沒闖出名號的時候，他就跟着我了。……別說了。讓我一個人待會兒。",
      "@vs:zhouyu,with:sunce That is Ce's sworn brother. ...Nobody is to tell him. I'll do that myself.|那是策兒結義的兄弟。……誰也別去說。策兒那邊，我自己開口。",
    ],
    spyTrap: [
      "I come down at night to look at the horses, and you would be surprised at what I meet. Sit, {who}. No, that's my chair.|我夜裡下來看馬，什麼都碰得上。{who}，坐。……那把不行，那是我的。",
    ],
  },

  sunce: {
    spyGo: [
      "Quietly? I can do it quietly! ...Stop laughing, {lord}. I'll have {who} here for breakfast.|悄悄地去？我會悄悄的！……{lord}，別笑。明早我帶{who}回來吃早飯。",
      "@lord:sunjian Don't wait up, Father. If I'm not back by noon, {who} and I are still wrestling over it.|父親別等門。到晌午還沒回來，就是我跟{who}還沒摔出輸贏。",
    ],
    spyAsk: [
      "No guard, no sword, and your dog likes me! May I sit in the window, {who}, while I say this?|沒帶護衛，沒帶劍，你家的狗還挺喜歡我！{who}，容我坐在窗台上說話？",
      "@vs:taishici Ziyi! Turn up the lamp, and put that halberd down. And the other one! I've only come to talk!|子義！把燈挑亮，把短戟放下。另一支也放下！今晚我可是專程來說話的！",
      "@vs:zhouyu Gongjin! It's a lovely tune, but why on earth are you playing it in somebody else's house?|公瑾！曲子是好曲子，怎麼彈到別人家裡來了？",
      "@vs:ganning Xingba! The whole town was asleep, bar one set of bells. I just followed them up the stairs!|興霸！全城都睡了，就你腰上的鈴還響。我跟着鈴聲就上樓來了！",
      "@vs:sunquan Little brother! You've got thin. No, don't call anybody. I've come to take you hunting, and we're not coming back.|二弟！你瘦了。別叫人。我來帶你去打獵，去了就不回來了。",
    ],
    spyHear: [
      "You walked in past my guards? {who}, I like you already! Go on, what's the rest of it?|你就這麼從我衛兵面前走進來了？{who}，有意思！說下去，後頭呢？",
      "@there:zhouyu Did Gongjin put you up to this? He'd be afraid to come. He knows I'd keep him! Sit, sit.|是公瑾叫你來的？他自己不敢來，來了我準把他扣下！坐，坐。",
      "@vs:taishici Ziyi! Is it a visit or a fight? I'm free for either. Sit down and tell me which!|子義！你這是做客，還是來打架？兩樣我都有空。坐下說，是哪一樣！",
      "@vslord:caocao,year>=197 I hear that Mengde calls me a lion's cub. Does he want to pat me, {who}, or buy me?|聽說孟德叫我獅兒。{who}，他是想摸摸，還是想買？",
    ],
    spyPitch: [
      "Here's what I have: a fast horse, bad manners, and friends who'd die for me. I'd like you to be one. That's it!|我就這些：一匹快馬，一身壞規矩，一群肯為我死的朋友。我想多你一個。說完了！",
      "@treasure It's {item}. I put it in the bag and took it out again twice. That's how much we want you. I nearly kept it!|這是{item}。我裝進囊裡，又拿出來兩回，差點自己留下！你說我們有多想要你？",
      "@unhappy They keep you here like a hawk tied to a perch, and nobody's even thrown you a rabbit! Come hunting!|你在這兒，就像拴在架上的鷹，連隻兔子都沒人給你放！走，跟我打獵去！",
      "@friend We know each other, so I shan't flatter you. I'll just sit here being a nuisance until you come.|咱倆誰跟誰，好話我就免了。你不來，我就坐這兒煩你，煩到你來。",
      "@mate {friend} bet me ten jars that you wouldn't come. I want those jars, and {friend} would love to lose.|{friend}跟我賭十罈酒，賭你不來。酒我要定了。{friend}呢，巴不得輸給我。",
      "@vs:taishici Go home and think, if you like. I'll stand a pole in my yard and watch the shadow. Noon tomorrow, Ziyi. You'll come.|子義，你儘管回去想。我在院裡立根竿子，看着日影等你。明日正午，你必定來。",
    ],
    spyJoin: [
      "Yes! Can we go by the roof? I've lived here all this time, and I've never tried the roof!|好！走屋頂行不行？住了這麼久，屋頂我還沒走過！",
      "@there:zhouyu Gongjin's over there? Then why are we sitting here? You've wasted half a lamp of oil!|公瑾在那邊？那咱們還坐着幹什麼！白費了半盞燈油！",
      "@vslord:sunjian Father sent you? Is he angry? ...Shouting angry, or quiet angry? Quick, give me my boots.|是父親叫你來的？他生氣了？……是大吼，還是不出聲？快，把靴子遞給我。",
    ],
    spyNo: [
      "No! But have a drink first, and tell me how you got past the dogs. I always said that it could be done!|不去！先喝一杯，說說你怎麼過的狗。我早說有人過得來，他們偏不信！",
      "I whistle here, and people come running. What would I tell them, that somebody whistled louder? No!|這裡的人，我一吹口哨就跟着我跑。叫我怎麼跟他們說？說別人的哨子更響？不去！",
      "@with:zhouyu Better ask Gongjin. He's behind that screen. ...No, he isn't. But you did look round! My answer's no.|你問公瑾吧，他就在屏風後頭。……沒有，騙你的。你回頭了吧！我不去。",
      "@vslord:dongzhuo,year>=191 My father shouted your lord's matchmaker all the way down the road. I've got his voice. Want to hear it?|當年我父親一路把你主公的媒人吼出門去。我嗓門隨他。你要不要聽聽？",
      "@vslord:liubei They say that your lord weeps, and everybody follows him. I'd be sure to laugh in the wrong place. No!|聽說你家主公一落淚，人人都跟着他走。我去了，準在不該笑的時候笑出來。不成！",
      "@vslord:yuanshao Four generations of dukes, and I'd have to bow to every portrait! I'd die of it by the third. No!|四世三公，進門得挨個給畫像磕頭！磕到第三幅我就悶死了。不去！",
    ],
    spyTrap: [
      "Don't run! ...No, do run! I haven't chased anybody all week! I'll give you ten paces!|別跑！……算了，還是跑吧！我好幾天沒追過人了！讓你十步！",
    ],
    spyCaught: [
      "Ha! Well caught! I ought to have come on a worse horse. Nobody ever forgets that horse.|哈！捉得漂亮！早知道騎匹劣馬來。我那匹馬，誰見過都忘不了。",
    ],
    spyCell: [
      "It was my own idea, {lord}, so don't shout at your guards. They were good! One of them bites!|是我自己要來的，{lord}，別罵你的衛兵。他們有本事！有一個還咬人！",
      "@with:zhouyu Gongjin, don't look at me like that. ...{lord}, make him stop looking at me like that.|公瑾，別那樣看我。……{lord}，你叫他別那樣看我。",
    ],
    spyLetter: [
      "{lord}, I've gone. I meant to say it to your face, but you were asleep, and I was already on the horse.|{lord}：我走了。本想當面說，可你睡着了，我又已經上了馬。策。",
    ],
    allyGo: [
      "I'll come home with {who}'s hand on it, or else with a very good story. Can I take the fast boat?|不是帶着{who}的盟約回來，就是帶着一段好故事回來。快船借我？",
    ],
    allyAsk: [
      "Good day, {who}! I looked at your stables first. Anybody who feeds a horse like that is worth having for a friend.|{who}，有禮了！我先去看過馬棚。馬餵得那樣好的人，值得交個朋友。",
      "@vs:liubei You're the one with the two brothers! I've got one like that. Let's be quick, or they'll start arm-wrestling!|你就是有兩位義弟的那位！我也有個結義的。快談吧，不然他們要掰起手腕來了！",
      "@vs:caocao Lord Cao! They say you make verses on horseback. I fall off if I so much as hum. Shall we talk peace instead?|曹公！聽說你能在馬上作詩。我哼支曲子都要摔下來。咱們還是談講和吧？",
      "@vs:dongzhuo,lord:sunjian My father told me not to eat anything here, so let's be quick, while I'm only hungry. Peace?|父親囑咐過，在這兒什麼也別吃。趁我還只是肚子餓，咱們快點說。講和吧？",
    ],
    allyPitch: [
      "We'd win some and you'd win some, and then some third fellow gets the land. I can't bear third fellows. Can you?|你我打起來，各有輸贏，最後地歸了第三個人。我最討厭那第三個人。你不討厭？",
      "@near I could ride from my gate to yours before lunch. That's a very good neighbour or a very bad one. You pick!|從我家城門到你家城門，一頓飯前就跑到了。不是頂好的鄰居，就是頂壞的。你挑！",
      "@foe {foe}'s coming for one of us, and then the other. I'd sooner ride out and meet him. Come along! It'll be fun!|{foe}打完一個，就來打另一個。不如咱們一起迎上去。來吧，痛快得很！",
      "@strong You're thinking that we could simply take this place. We could! I'd much rather have you on the next horse.|你在想，我們要拿你這地方也拿得下。拿得下！可我寧願你騎馬走在我旁邊。",
    ],
    allyFor: [
      "Say yes to {who}! If it goes wrong, then we fight them. We were going to do that anyway!|答應{who}吧！鬧翻了，再打就是。本來不也要打嗎？",
    ],
    allyAgainst: [
      "An alliance? With {who}? Then where am I supposed to ride to? I've had my eye on those hills for ages!|跟{who}結盟？那我往哪兒打去？那幾座山，我都看中好久了！",
    ],
  },

  zhouyu: {
    spyGo: [
      "I want a zither, a small boat, and nobody's advice. {who} will come. I have already chosen the tune.|給我一張琴、一葉小舟，旁的主意就不必了。{who}會來的，曲子我都選好了。",
    ],
    spyAsk: [
      "Your night watch beats four where there ought to be five, {who}. I came in by the one they missed. Shall I say why?|{who}，你城裡的更鼓少敲了一下，我就是從那一下裡進來的。容我說說來意？",
      "@vs:sunce Bofu. I have crossed two rivers and a ditch, and there is mud on this robe. You are going to hear me out.|伯符。我過了兩條江、一道溝，這件袍子都濺了泥。你總得聽我說完。",
      "@vs:zhugeliang Put the water on, Kongming. You knew three days ago that I would come, so let us neither of us look surprised.|孔明，煮水吧。我要來，你三日前就算到了。你我都不必裝作吃驚。",
      "@vs:huanggai They have seated you by the door, Gongfu. I noticed it as I came in. I should never have done that.|公覆，他們竟讓你坐在門邊。我一進門就看見了。換了我，斷不會如此。",
    ],
    spyHear: [
      "What a hard road over rivers and lakes, {who}. Would you be here as somebody's persuader?|{who}良苦，遠涉江湖，可是替人作說客來了？",
      "Sit. I shall play while you talk. There is a guard outside, but he has no ear for either.|坐。我撫琴，你說話。門外有衛兵，不過琴聲人聲，他都聽不出好歹。",
      "@vs:zhugeliang Kongming. Only you would bring a fan to climb a wall. Go on. I am listening to whatever you leave out.|孔明。夜裡翻牆還帶扇子的，也只有你。說吧，你沒說出口的那些，我也聽着。",
      "@there:xiaoqiao How is my wife? ...No, give me your lord's message first, {who}. I should not hear a word of it afterwards.|內子可好？……不，{who}，先說你主公的話。聽了她的消息，別的我就聽不進了。",
      "@vslord:caocao Mengde collects talent as other men collect zithers, {who}. Does he play them, or hang them on the wall?|孟德收羅人才，像旁人收羅名琴。{who}，他是真彈，還是掛在牆上？",
    ],
    spyPitch: [
      "Some people help to fill a hall, {who}, and for some a hall is built. You have been sitting in the wrong kind.|{who}，有人是去填滿廳堂的，有的廳堂是專為一人而建。你坐錯了地方。",
      "@unhappy They have you beating time for people who cannot keep it. It must be as hard on the ear as it is on the heart.|他們叫你給不合拍的人打拍子。這滋味，傷心不說，還傷耳朵。",
      "@treasure {item}. I did not choose it because it is dear. I chose it because nobody in this town would have thought of it.|{item}。選它，不為貴重，只為這城裡沒有一個人想得到，該送你這個。",
      "@great To meet one lord who knows your mind is the luck of a lifetime. I have met mine. It seems selfish not to share him.|大丈夫一生遇一位知己之主，便是大幸。我遇上了，不敢獨享。",
      "@mate {friend} asks after you at every banquet. I am tired of the refrain. Do come and answer it yourself.|每回宴上，{friend}都問起你。這一句我都聽熟了。你自己來應吧。",
      "@vs:sunce We said that we would share whatever we had, Bofu. We were boys, but I meant it. One of us is on the wrong bank.|伯符，當年說好有無通共。那時年少，我卻是當真的。如今你我，總有一個站錯了岸。",
    ],
    spyJoin: [
      "Yes. Bring nothing but the zither. As for the rest of this house, I was only passing through it.|好。別的都不必帶，抱上那張琴就走。這宅子，我不過是路過。",
      "@there:sunce He is my brother by oath, and there has been a river between us for too long. You need not go on. I am coming.|他是我結義的兄長，隔着一條江，隔得太久了。不必往下說。我去。",
      "@vslord:sunjian I gave that family a house once, and they gave me my first friend. I had the better of it. Let us go.|我送過孫家一座宅子，孫家給了我頭一個朋友。算來還是我佔了便宜。走吧。",
    ],
    spyNo: [
      "If Zhang Yi himself rose from the grave to make that speech, I should mend his grammar and wish him a good night.|便是張儀復生，拿這番話來，我也只替他改幾個字，再送他出門。",
      "@lord:sunjian Outwardly he is my lord. Inwardly we are one flesh and bone. You have come to buy a finger off a living hand.|外託君臣之義，內結骨肉之恩。你這是想從活人手上，買一根指頭。",
      "@there:zhugeliang Sit beside Kongming? I should lie awake each night, wondering which of us had thought of it first. No.|叫我去與孔明同席？那我夜夜都睡不着，總要想，這主意究竟是誰先有的。不去。",
      "@vslord:caocao Whatever Mengde offers me, towers or ships, it will be made of wood. And I am fond of fire. Good night.|孟德許我的，高臺也好，大船也好，都是木頭做的。而我，喜歡火。請回。",
      "@with:xiaoqiao Finish that, and I'll have you seen to the gate. My wife is behind the door. If I said yes, I'd never hear the end of it.|喝完這杯，我叫人送你出城。內子就在門後聽着。我若答應，這輩子別想耳根清靜。",
    ],
    spyTrap: [
      "I played one wrong note just now, and you turned your head. A pedlar would not have. Good evening, {who}.|方才我彈錯一個音，你回頭了。貨郎是不會回頭的。{who}，幸會。",
      "@vslord:liubei,there:zhugeliang Was this Kongming's idea, {who}, or yours? ...His. I thought that I knew the hand.|{who}，這是孔明的主意，還是你的？……是他的。這手筆，我認得。",
    ],
    spyCaught: [
      "I counted every patrol. I did not think that one would be half a beat early. ...My compliments. Mind the sleeve.|你的巡哨我都數過，沒料到有一隊早了半拍。……佩服。當心袖子。",
    ],
    spyCell: [
      "You will find no letter on me, {lord}. I learn my parts by heart. Do we go on, or may I see where I am to sleep?|{lord}，我身上搜不出書信。曲譜我向來記在心裡。接着問，還是先看看我睡哪兒？",
    ],
    spyLetter: [
      "{lord}, the plans for your walls are in the left drawer, and they are correct. Pray do not think that I left in a temper.|{lord}：城防圖在左邊抽屜，一筆不錯。瑜非負氣而去，望勿誤會。",
    ],
    allyGo: [
      "I shall let {who} talk first. It is surprising what people will agree to, once they have heard themselves.|先讓{who}開口。人聽過自己說話之後，什麼都肯答應，妙得很。",
    ],
    allyAsk: [
      "What a fine hall for sound, {who}. If a treaty were ever torn in here, everybody would hear it. Shall we see that it isn't?|{who}，這廳堂聚音極好。若有人在此撕毀盟書，滿堂都聽得見。但願永遠聽不見。",
      "@vs:caocao Lord Cao, you and I both know something about fire. I have come to propose a winter without any.|曹公，你我都是用火的行家。在下此來，是想商量一個不點火的冬天。",
      "@vs:liubei Lord Liu, your people have been pacing out my camp since I landed. Do tell them: forty paces, and we come as friends.|劉使君，我一上岸，貴部就在步量我的營盤。請告訴他們：四十步，而且是來交朋友的。",
    ],
    allyPitch: [
      "Two instruments may be out of tune with each other, and still drown a third. I ask for no more than that.|兩件樂器，調未必合，合起來，聲音卻壓得過第三件。在下所求，不過如此。",
      "@foe {foe} has numbers, and he has one weakness: nobody has ever made him look two ways at once.|{foe}兵多勢大，只有一樣短處：從來沒人逼着他，同時看兩邊。",
      "@near Your border sounds a drum, and ours has to answer it. It is a dull piece, and both of us are sick of playing it.|你邊境上敲一聲鼓，我這邊就得應一聲。這支曲子乏味得很，兩家卻敲個沒完。",
      "@treasure {item} comes first, as a prelude does. One should not judge the whole piece by it, but it is a fair sign.|{item}先行，權當序曲。一曲好壞不在序曲，但多半也聽得出來。",
    ],
    allyFor: [
      "Accept. I have played out every way that this can end. In all but one, {who}'s hand is better where we can see it.|應下吧。種種結局我都推演過，除了一種，都是把{who}的手留在看得見的地方更好。",
    ],
    allyAgainst: [
      "{who} has sent us a song with the last verse missing. I can supply it, and I don't care for it. Decline.|{who}送來的這支曲子，缺了末段。末段我補得出來，不好聽。回絕吧。",
      "@vslord:liubei Liu Bei is a dragon in a pond. Give him cloud and rain, and the pond will not hold him long. Refuse.|劉備梟雄也。蛟龍得雲雨，終非池中物。這盟不可結。",
    ],
  },

  xiaoqiao: {
    spyGo: [
      "Nobody ever suspects me, {lord}. They all think I've come about the flowers. It's very useful, and a little bit rude.|從來沒人疑心我，{lord}。都當我是來賞花的。真好用，也真有點氣人。",
    ],
    spyAsk: [
      "Hello, {who}! I told your guard that I'd lost a duck. He's out looking for it. We've got until he finds one.|{who}，你好呀！我跟衛兵說丟了隻鴨子，他正找着呢。他找着之前，咱們有話快說。",
      "@vs:daqiao Sister! Don't scream, it's only me. You're thinner. Don't they feed you here? Move over, I've something to tell you.|姐姐！別叫，是我。你瘦了。這邊不給你吃飯嗎？坐過去些，我有話跟你說。",
      "@vs:zhouyu Gongjin, there's something out of tune in this house, and it's you. You oughtn't to be here.|公瑾，這屋裡有個音不對。就是你，你不該在這兒。",
      "@vs:zhangfei General Zhang, please, please don't roar. I've only just got in, and I'm really not supposed to be here.|張將軍，求您千萬別吼。我才剛溜進來，我是真不該在這兒的。",
    ],
    spyHear: [
      "Oh! I thought you were the cat. ...You may stay, {who}, but do tell me why there are leaves in your hair.|呀！我還當是貓。……{who}，留下可以，先說說你頭上怎麼有樹葉。",
      "@there:daqiao You've seen my sister! I can tell. She told you to tell me to be careful, and you're wondering when to say it. Go on, {who}.|你見着我姐姐了！一看就知道。她囑咐你叫我小心些，你正想着幾時開口呢。{who}，說吧。",
      "@there:zhouyu Did my husband send you? Then there's something that he told you not to tell me. Start with that, please.|我夫君叫你來的？那他一定有什麼囑咐你別告訴我。就從那個說起吧。",
      "@vslord:caocao,year>=208 Is it for me, or for both of us? Your lord always says 'the two Qiaos', as if we came in a box.|是請我，還是請我們兩個？你家主公老說「二喬」，好像我們是一對花瓶，裝在一個匣子裡。",
    ],
    spyPitch: [
      "We laugh at supper. That's my whole argument. It isn't in any of the books, I know. But do they, here?|我們那邊，吃晚飯時會笑。我的道理就這一條。我知道書上沒寫。可這兒的人，會笑嗎？",
      "@unhappy Somebody ought to have noticed that you've stopped eating. I noticed, and I've only been here as long as the soup.|你都不怎麼吃東西了，總該有人看出來。我就看出來了，我才坐了一碗湯的工夫。",
      "@mate {friend} drew me a map to your door. There's a blot on it. It's either a tear or gravy, and I didn't like to ask.|{friend}給我畫了張圖，好找你的門。上頭有個印子，不是眼淚就是肉汁，我沒好意思問。",
      "@gold This is terribly heavy, so please say that you'll take it. I'd have brought cakes, but they told me that gold is politer.|這個好沉，你快說你肯收。換我就送糕點，可他們說，還是金子體面些。",
      "@virtue There's a well in our town that anybody may use, even the prisoners. My lord saw to it himself. I thought you'd like that.|我們城裡有口井，誰都能喝，犯人也能。是主公親口吩咐的。我想，你會喜歡這件事。",
    ],
    spyJoin: [
      "All right. I'll leave the lamp lit, so that nobody worries till morning. Would it be rude to take the cakes?|好吧。燈就點着，省得他們夜裡着急。糕點帶走，會不會失禮？",
      "@there:zhouyu My shoes have been on since you said his name. Quick, before I cry. It makes my nose go red.|你一提他的名字，我鞋就穿好了。快走，趁我還沒哭。哭了鼻子會紅。",
      "@there:daqiao Where my sister is, that's home. So this was only a very long visit. I'll just thank the cook.|姐姐在哪兒，哪兒就是家。這裡嘛，算是做客做久了。我去謝一聲廚子就走。",
    ],
    spyNo: [
      "No, thank you. I've only just taught this town to say good morning. I can't leave it half done.|不了，謝謝你。我才剛教會這城裡的人互道早安，哪能教一半就走。",
      "It's a no, but you did climb all that way. Go left at the jasmine. If you go right, that's the guardhouse.|我不去。不過難為你爬這麼高。出去在茉莉花那兒往左，往右就是衛兵房了。",
      "@with:zhouyu My husband's in the next room, tuning. He hears everything, except when he's called to supper. No.|我夫君就在隔壁調琴。除了叫他吃飯，他什麼都聽得見。不去。",
      "@with:daqiao If I went, my sister would get the big room. I couldn't allow that. Good night!|我一走，那間大屋子就歸姐姐了。那可不行。慢走！",
      "@vslord:dongzhuo I've heard about the doors in your lord's house. They only open from the outside. No. Look, I'm not smiling.|你家主公那府第我聽說過，門只能從外頭開。不去。你看，我可沒在笑。",
    ],
    spyTrap: [
      "Oh dear. I only came back for my fan. ...I'm afraid that I do have to shout now, {who}. I'm so sorry!|哎呀，我不過是回來拿扇子的。……{who}，我現在非喊人不可了。真對不住！",
    ],
    spyCaught: [
      "All right, all right, I'm coming. Would somebody bring my basket? You may each have a cake. No, lock me up first. Fair's fair.|好啦好啦，我跟你們走。誰幫我提一下籃子？裡頭的糕點一人一塊。不急，先把我關好再吃。",
    ],
    spyCell: [
      "I came in without asking, {lord}. That was rude, and I'm sorry for it. The rest I'd do again tomorrow.|沒打招呼就進來，是我失禮，{lord}，我賠個不是。別的嘛，明天我還這麼做。",
    ],
    spyLetter: [
      "Dear {lord}, the cat is yours now. She likes the blue cushion. I've drawn my own face here, so that you'd know I was crying.|{lord}：貓歸你了，牠愛睡那個藍墊子。我在這兒畫了自己的臉，好叫你知道，我是哭着走的。",
    ],
    allyGo: [
      "I'm to be charming to {who}, and I'm not to touch anything. I can do the first one all day long, {lord}.|要討{who}喜歡，還不許亂碰東西。{lord}，頭一樣，我能做一整天。",
    ],
    allyAsk: [
      "Good morning, {who}! Here's a letter, and here are some peaches. Please read the letter first. The peaches always win.|{who}早安！這是信，這是桃子。請先看信。桃子放在一起，誰也不看信了。",
      "@vs:lubu General Lu, is it true that the horse has his own cook? ...I beg your pardon. Peace! I came about peace.|呂將軍，聽說赤兔馬有自己的廚子，是真的嗎？……對不住。講和！我是來講和的。",
      "@vs:caocao,year>=208 Good morning, Lord Cao. I'm the younger one. I thought I'd come as an envoy before you wrote any more poems.|曹公早安，我是小的那個喬。您再作詩之前，先見見做使者的我吧。",
    ],
    allyPitch: [
      "Our friends get asked to dinner. Our enemies get asked to surrender. I've been to both, and the dinners are much nicer.|做朋友，我們請吃飯；做敵人，我們請投降。兩樣我都見過，吃飯有意思多了。",
      "@near The children on the border throw stones at each other, and then they share their lunch. They're well ahead of us.|邊境上兩家的孩子，先扔石頭，後來就分着吃乾糧。他們比咱們有出息多了。",
      "@foe {foe} frightens me. I expect that he frightens you, too, only it's awkward to say so. Frightened people can hold hands.|我怕{foe}。您大概也怕，只是不好意思說。害怕的人，可以手牽着手呀。",
      "@gold This is the gold. And this is the ribbon that I put on it. My lord only knows about the gold.|這是金子，這是我繫上去的絲帶。主公只知道有金子。",
    ],
    allyFor: [
      "Look, {who} crossed out 'require' and wrote 'ask' over the top. I'd say yes to somebody who does that.|您看，{who}把「要」字塗掉，改成了「請」。肯這樣改的人，我就答應他。",
    ],
    allyAgainst: [
      "It's a lovely letter. But the one who read it out kept looking at the door. I wouldn't, {lord}.|信寫得真好。可那位使者唸着唸着，老往門口看。{lord}，我看不要。",
    ],
  },

  sunquan: {
    spyGo: [
      "I asked three people how to talk to {who}, and got three answers. I think I had better listen to {who} instead.|怎麼跟{who}開口，我問了三個人，三個說法。到時候，我還是先聽{who}說吧。",
    ],
    spyAsk: [
      "Don't get up, {who}. Everybody looks at my eyes the first time. Take as long as you like, and then I've a question.|{who}，不必起身。頭一回見我的人，都要看看這雙碧眼。儘管看，看完了，我有句話問你。",
      "@vs:zhoutai Youping. You still sleep facing the door. I came in on that side on purpose, so that you'd see who it was.|幼平，你還是朝着門睡。我特意從這邊進來，好叫你看清是我。",
      "@vs:lumeng Ziming, you have a book open. Good. Finish the page, I'll wait. I've come about the next chapter.|子明，案上攤着書呢。好，先讀完這一頁，我等。我來，是想談談下一章。",
      "@vs:sunshangxiang Little sister. I did knock. Would you tell your maids to put those away? Say that I'm family.|小妹，我敲過門的。叫你的侍女把刀收起來好不好？就說是自家人。",
      "@vs:zhouyu Gongjin. My brother told me, when the trouble is outside the house, ask Gongjin. So I've come outside, to ask.|公瑾，兄長說過，外事不決，便問公瑾。我這就出門問你來了。",
    ],
    spyHear: [
      "Speak slowly, {who}. I answer slowly. It isn't rudeness. Somebody in my family has to.|{who}，慢慢說。我答得也慢。不是怠慢，我家總得有個人慢一點。",
      "@there:sunshangxiang Did my sister send me a letter? No? Then she's cross with me, and in good health. Go on, {who}.|舍妹託你帶信沒有？沒有？那就是還在生我的氣，身子也好。{who}，往下說。",
      "@there:sunce Is my brother looking after himself? ...No, that was a silly question. Sit down, {who}. Tell me the rest.|家兄可知道保重？……不會的，算我多問。{who}，坐下說吧。",
      "@vslord:liubei,year>=210 My brother-in-law sends for me at night, {who}? Is he bringing something back, or has he come to borrow again?|妹夫夜裡遣人來找我？{who}，他這回是要還什麼，還是又要借什麼？",
      "@vslord:caocao,year>=208 Your lord once wrote that he'd like to hunt with me, {who}. This is a better hour for it than most. Go on.|{who}，你主公曾來信，說要與我會獵。夜裡打獵，倒也合適。說吧。",
    ],
    spyPitch: [
      "I shan't tell you what you'd be given. Ask any of our people what they were asked. We do ask. That's the difference.|你會得什麼，我不多說。你去打聽打聽，我們那邊，事事都先問過底下人。差別就在一個「問」字。",
      "@grudge You've been swallowing something here for a long time. I was a younger brother, I know the look. Come and say it aloud.|你有口氣嚥了很久。我做慣弟弟，看得出來。到我們那邊，儘可大聲說出來。",
      "@great {lord} isn't the loudest of them. But when he is wrong, he says so. How many lords have you seen do that?|天下諸侯，{lord}未必最響亮。可他錯了，自己肯認。這樣的主公，你見過幾個？",
      "@debt You owe us nothing for that day. I mean it. I only ask you to remember who it was that opened the door.|那日的事，你不欠我們什麼。這是真話。只請你記得，門是誰開的。",
      "@treasure I had a speech ready about {item}. Then I thought, give it, and be quiet. ...There. I'm being quiet.|本想為{item}說上一大篇。後來想想，給就給，少囉嗦。……喏。我不說了。",
      "@vs:zhoutai,year>=197 You stood in front of me once, when I had nothing to give you. I have now. Let me stand in front of you.|當年你擋在我前頭時，我什麼也給不了你。如今給得起了。這回，讓我擋在你前頭。",
    ],
    spyJoin: [
      "I've turned it over since you sat down. Yes. Let me write out why, or I'll have argued myself out of it by dawn.|你坐下之後，我反覆想過了。好。容我把緣由寫下來，免得天亮前自己又駁倒自己。",
      "@vslord:sunjian Tell my father that I'm coming home. ...No, don't. He'd ride out to meet us, all by himself, in the dark.|回去告訴父親，我這就回家。……別，先別說。他準會摸黑一個人衝出來接。",
      "@there:sunce My brother would have said yes before you'd shut the door. I took longer. It is the same yes.|換作家兄，你門還沒關，他就答應了。我慢一些。答應是一樣的。",
    ],
    spyNo: [
      "You argued it well. I very nearly thanked you, and that's how I know that I ought to stop listening. No.|你說得有理，我險些要謝你。所以我知道，不能再聽了。不去。",
      "People think that I'm silent because I can't decide. Sometimes I am only waiting for a guest to leave. No, {who}.|人家當我久久不答，是拿不定主意。有時候，我只是在等客人告辭。{who}，我不去。",
      "@year>=208 There's a corner gone from my desk at home, {who}. Somebody had asked me a question very like yours.|{who}，我家有張桌案缺了一角。那回有人問我的話，跟你這句差不多。",
      "@vslord:caocao,year>=213 He said once that he wished for a son like me. Tell him that sons are born. One can't send out for them at night.|他說過，生子當如孫仲謀。回去告訴他，兒子是生出來的，不是夜裡派人請來的。",
      "@with:sunce My brother would laugh, and forgive me, and never take me hunting again. I could bear the first two. No.|家兄會大笑，會原諒我，只是再也不帶我打獵了。前兩樣我還受得住。不去。",
      "@vslord:dongzhuo My father had one rule about your lord: don't sit down in his house. I have never found a reason to change it.|家父對你主公只有一條規矩：不進他家坐。我到今天，也沒找出理由改它。",
    ],
    spyTrap: [
      "They all said that you were a merchant. So I asked them again, one at a time, and the cook wasn't sure. ...I believe the cook.|人人都說你是商人。我又一個個單獨問了一遍，只有廚子說不準。……我信廚子。",
      "@vslord:liubei,year>=210 My brother-in-law's people usually come in by the front door, {who}, and borrow something. Why the window?|我那妹夫的人，向來走大門進來借東西。{who}，你怎麼改走窗子了？",
    ],
    spyCaught: [
      "I said that it must be tonight or not at all. I see now that 'not at all' was the better half of that. Shall we go?|臨行我說，不是今夜，就是作罷。如今看來，該選作罷的。走吧？",
    ],
    spyCell: [
      "They'd have sent somebody else, {lord}. I asked to come. I don't like to hear about a thing that I haven't seen.|本來要派旁人的，{lord}，是我自己要來。沒親眼見過的事，我不愛只聽人說。",
    ],
    spyLetter: [
      "{lord}, I have written this four times. The long ones were kinder. This one is true: I am of no more use here.|{lord}：這封信我寫了四遍。長的那幾封，話好聽些。這封是實話：權留在此，已無益處。",
    ],
    allyGo: [
      "I shall let {who} be angry first. It takes about two cups. After that, people generally begin to hear you.|先讓{who}發完脾氣，大約兩杯酒的工夫。過後，話就聽得進了。",
    ],
    allyAsk: [
      "I've come the way my family does everything, {who}: late, after a long argument, and meaning it.|{who}，我家行事一向如此：爭論許久，來得晚些，但來了便是真心。",
      "@vs:caocao Lord Cao, we could fight for one river till we were both old men, and leave it to our sons. I'd rather ask you now.|曹公，你我為一條江，可以打到兩個人都老了，再留給兒子接着打。我寧可現在就來問一聲。",
      "@vs:liubei Lord Liu, you have sold mats, and my forefathers sold melons. Two such houses ought to be able to agree on a price.|劉使君，您賣過蓆，我家先人賣過瓜。兩戶做過小買賣的人家，價錢總談得攏。",
    ],
    allyPitch: [
      "You needn't trust me. Only trust that I have counted what a war with you would cost, and that I hate to waste things.|你不必信我的為人。只請信我算過，跟你打一仗要花多少。我這人，捨不得。",
      "@old Our houses have eaten at one table. That is the story I'd like the children to hear, and not the one after it.|你我兩家同席吃過飯。我想讓孩子們聽見的是這一段，不是後頭那一段。",
      "@foe {foe} sleeps well, because you and I lie awake watching each other. Let us take turns, and give him the bad nights.|你我整夜互相盯着，{foe}才睡得安穩。不如你我輪着睡，叫他睜眼到天亮。",
      "@strong Yes, ours is the larger house. That is why I came myself, and with a letter. We might have sent something else.|不錯，我們家業大些。正因如此，才親自帶着書信登門。本來也可以派別的東西來。",
    ],
    allyFor: [
      "I let them all argue until the lamps had been filled twice, {lord}. It came out the same each time. Accept {who}.|{lord}，我讓大家爭到燈油添了兩回，算來算去，都是一個答案。應了{who}吧。",
    ],
    allyAgainst: [
      "{who} is in a hurry. When somebody comes to my door at a run, I like to ask what is behind them before I open it.|{who}催得急。人家跑着來敲門，我總要先問問，後頭追着什麼，再決定開不開。",
    ],
    allyHear: [
      "@ruler,vslord:caocao I asked for Guan Yu's daughter for my son. He called my son a dog's child. I've had time to think about that. Go on.|孤替犬子求親，關羽說，虎女安肯嫁犬子。這句話，孤想了很久了。請講。",
      "@ruler,vslord:caocao The King of Wei once wrote that he'd like to hunt with me, {who}. And now I'm to hunt beside him. Who is the deer?|{who}，魏王當年來信，說要與孤會獵於吳。如今又要與孤並肩打獵。這回，鹿是誰？",
      "@ruler,vslord:caocao Guan Yu is my brother-in-law's brother, and he sits in my province. I've put up with both. What do you know that I don't?|關羽是孤妹夫的義弟，又佔着孤的荊州。兩樣孤都忍了。你還知道什麼孤不知道的？",
      "@ruler,vs:simayi They tell me that you once took to your bed for years, to keep out of office, Sima Yi. You look well. Whose idea was this?|仲達，聽說你當年為了不做官，在床上裝病好些年。今日氣色倒好。這趟差事，是誰的主意？",
      "@ruler,vs:caopi Your father has generals enough, Zihuan, and he sends a son. Is that to honour me, or are you to count my guards?|子桓，令尊帳下多的是大將，偏派兒子來。這是看重孤，還是叫你來數數孤的衛兵？",
      "@ruler,vslord:zhugeliang The last man that the Chancellor sent me walked past a cauldron of boiling oil and never looked at it. Do they still talk of him?|上回丞相派來的使者，殿前擺着滾油鼎，他看也不看就走過來。你們那邊，還提起他嗎？",
      "@ruler,vslord:zhugeliang And if we beat Wei, {who}? There can't be two suns in one sky. The last envoy laughed, and told me the truth. Will you?|若是真滅了魏呢？天無二日。上回那位使者大笑，對孤說了實話。{who}，你敢說嗎？",
      "@ruler,vslord:zhugeliang His elder brother has served me all these years, and never asked me one favour for him. Is this the first, {who}?|他兄長在孤這裡多年，從沒替弟弟求過一回情。{who}，這算不算頭一回？",
    ],
    allyYes: [
      "@ruler,vslord:caocao Agreed, and it must be kept secret. If Guan Yu hears, he'll look round. I want him to go on looking at Fan.|成。但務必機密。關羽若聽見風聲，就會回頭。孤要他一直盯着樊城。",
      "@ruler,vslord:caocao Jing is mine, and so is the man who called my son a dog. Fan you may keep. Write it down in that order.|荊州歸孤，罵孤兒子是犬子的那個人，也歸孤。樊城你們留着。就照這個次序寫。",
      "@ruler,vslord:caocao Tell {who} yes. My father and my brother never needed anybody's hand for this sort of thing. I know. Tell him yes.|回覆{who}：成。這種事，父兄當年從不靠旁人伸手。孤知道。回覆他：成。",
      "@ruler,vslord:zhugeliang Tell {who} that I shall see to Hefei. I generally come home from Hefei wet. This time, we'll see.|告訴{who}，合肥那邊交給孤。孤每回去，每回濕着回來。這次且看。",
      "@ruler,vslord:zhugeliang Yes. Each of our houses has buried somebody on the other's account. I have stopped sending the bill. Tell {who} that.|成。你我兩家，都為對方埋過人。這筆帳，孤不再寄了。你告訴{who}。",
      "@ruler,vslord:zhugeliang He comes out of his mountains, I come up from my river, and Wei may grow a second head to watch us both. Agreed.|他出他的山，孤出孤的江，叫魏人多長個腦袋來顧兩頭。一言為定。",
    ],
    allyNo: [
      "@ruler,vslord:caocao Three can sit in one boat. Take Guan Yu out of it, and I am alone in there with {who}. No.|三個人同坐一條船，還算穩當。把關羽扔下去，船上就剩孤與{who}兩個。不成。",
      "@ruler,vslord:caocao Liu Bei owes me a province, and Guan Yu owes me an apology. I shall collect them both by myself. No.|劉備欠孤一州，關羽欠孤一句賠禮。兩筆帳，孤自己去收。不必聯手。",
      "@ruler,vslord:caocao At Red Cliffs I stood beside his house, and burned your boats. I am very angry with them now. Not yet as angry as that.|赤壁那年，孤與劉家並肩，燒的是你們的船。孤如今氣他們是真，還沒氣到這個地步。",
      "@ruler,vslord:zhugeliang He has his mountains, and I have my river, and each of us sleeps behind them. I am marching for nobody this year.|他有崇山，孤有大江，各自守着，睡得正好。今年，孤不為誰出兵。",
      "@ruler,vslord:zhugeliang My generals have marched for me since I was nineteen. I promised them a winter at home. Tell {who} that I'm sorry.|孤十九歲掌事，諸將替孤奔波到如今。這一冬，孤許他們在家過了。替孤向{who}道個歉。",
      "@ruler,vslord:zhugeliang There is nobody living whom I admire more than {who}. So I should like to sit here, and watch him win it by himself.|當世之人，孤最敬{who}。所以想坐在這裡，看他一個人贏。",
    ],
  },

  lumeng: {
    spyGo: [
      "My mother once asked me why I run into such places. I told her: no one gets a tiger's cub without going into the den.|當年我娘問我，何苦往險地裡鑽。我說：不探虎穴，安得虎子。今夜也是一樣。",
      "@lord:sunquan You told me to read, my lord. Sun Tzu keeps his chapter on spies for the end. I dare say few people get that far.|主公叫我讀書。《孫子》把用間放在末一篇，大約沒幾個人讀到那裡。",
    ],
    spyAsk: [
      "I came in with the fish, {who}. Forgive the smell. Nobody looks twice at a man who is carrying fish.|{who}，我是挑着魚進城的，氣味包涵。挑魚的人，沒人會多看一眼。",
      "@vs:guanyu You read with your back to the door, General. I've stood here for a whole page of it. May I say something?|關將軍讀書，背對着門。我站在這裡，看你翻過一頁了。可否容我說句話？",
      "@vs:luxun Boyan. You're not even surprised. How long have you known that I was in the garden?|伯言，你一點也不吃驚。我在院裡站了多久，你早數着了吧？",
      "@vs:zhuguang,lord:sunquan You've laid out good rice fields here, Zhu Guang. I wanted to see them before an army has to walk over them.|朱光，你這片稻田開得好。趁大軍還沒踩過去，我先來看看。",
      "@vs:zhangliao,lord:sunquan,year>=215 General Zhang, in our villages your name will stop a child from crying. I've come to see what it is they're afraid of.|張將軍，我們那邊小兒夜哭，一提你的名字就不哭了。我來看看，孩子們怕的究竟是什麼。",
    ],
    spyHear: [
      "Shut the door. I've just read a saying about guests who come after dark, {who}, and I'd like to know if it's true.|把門帶上。{who}，我剛讀到一句講夜客的話，正想看看準不準。",
      "@vs:luxun Boyan. You don't go anywhere for nothing by day, let alone by night. Well?|伯言。你白天都不白走一趟，何況夜裡。說吧？",
      "@there:sunquan How is he? Has he set the rest of you to reading, too? ...One page a night? That's how it starts. Go on, {who}.|他還好嗎？也逼着你們讀書了？……一夜一頁？起頭都是這樣的。{who}，說吧。",
      "@there:zhouyu Zhou Yu knows that you're here? Then he has thought of what I'd say. Do tell me. It would save time.|周瑜知道你來？那我會怎麼答，他必定早料到了。不如你告訴我，省些工夫。",
    ],
    spyPitch: [
      "I joined up half starved, with a borrowed sword. Where I am, nobody brings it up. They only ask what I can do next.|我投軍時餓着肚子，刀還是借的。我們那邊沒人提這個，只問我下一步能做什麼。",
      "@unhappy They made up their minds about you here long ago, and never looked again. I know how that is. Come where they do.|這裡的人，早就看定了你是什麼樣，再沒看第二眼。這滋味我知道。到肯刮目相看的地方來吧。",
      "@gold People who say that money doesn't matter never bought their men's leggings on credit. I have. Take it.|說錢財無用的人，都沒替手下賒過綁腿。我賒過。收下吧。",
      "@fall I've read how this chapter goes. It's a short one. The ones who stay on the wall don't even get their names in it.|這一章怎麼收場，我在書上讀過，很短。留在城頭上的人，連名字都沒記。",
      "@mate {friend} lent me a book for the road, and said to give it to you. You can only return it in person. That's the trick.|{friend}借我一卷書路上讀，叫我轉交給你。只是這書，得你親自去還。圈套就在這兒。",
      "@vslord:caocao,lord:sunquan You were never on a boat in your life, and yet he has you guarding a river. Come over to the side that the river is on.|你這輩子沒坐過幾回船，他倒叫你守江。過來吧，到大江站着的那一邊。",
    ],
    spyJoin: [
      "I started from nothing once. I can start again at the bottom of your list. Let me get my books. There are eleven.|我從無到有，也走過一回。再從末位排起就是。容我收拾書，不多，十一卷。",
      "@there:sunquan He told me once that I'd need more than a sword. I'd like him to hear how far I've got. Yes.|他對我說過，光會使刀不夠。我想讓他聽聽，我讀到哪裡了。好，我去。",
    ],
    spyNo: [
      "No. My mother tells the whole lane what an honest boy I am. It would take me years to put that right.|不去。我娘跟整條巷子都說我為人老實。真跟你走了，這話我幾年也圓不回來。",
      "I've read the book you're reciting from, {who}. You've left out the page where the man says no.|{who}，你照着唸的那本書，我也讀過。說客碰釘子的那一頁，你跳過去了。",
      "@vslord:caocao Your lord made his own notes on Sun Tzu. I've read them. They're very good. He might have read them again before he sent you.|你主公注過《孫子》，我讀過，注得真好。派你來之前，他該自己再讀一遍。",
      "@there:guanyu Stand behind that man, and have him look over my head? I've had enough of being looked over. No, {who}.|叫我站在那一位後頭，任他從我頭頂上看過去？{who}，被人小看的日子，我過夠了。不去。",
      "@with:luxun Boyan is asleep in the next room. If you'd asked him, he'd have said 'not yet'. I'm a plain soldier. I say no.|伯言就睡在隔壁。你去問他，他會說「還不是時候」。我是粗人，我只說：不去。",
    ],
    spyTrap: [
      "You signed the gate book as a fishmonger, {who}, in a very fine hand. People forget that I can read.|{who}，進城簿上你寫的是魚販，字卻寫得太好。旁人老忘了我識字。",
    ],
    spyCaught: [
      "The coat was right, and the basket, and the way of talking. What was it? ...The shoes. It's always the shoes.|衣裳對，擔子對，口音也對。哪裡露了餡？……鞋。又是鞋。",
    ],
    spyCell: [
      "Questions? Gladly, {lord}. Might I have a lamp? If it's to be all night, I can get some reading done in between.|要審我？好。{lord}，賞盞燈行不行？反正是一夜，問話的空當，我還能讀幾行。",
    ],
    spyLetter: [
      "{lord}, this is the first letter I ever wrote with nobody to help me. I'm sorry that it's this one. My accounts are square.|{lord}：蒙平生頭一回沒人幫着寫信，不想寫的是這一封。帳目都清了。",
    ],
    allyGo: [
      "I'll go as a sick man. Nobody guards his tongue in front of an envoy who coughs, and {who} likes to talk.|我裝個病人去。誰也不防一個咳嗽的使者。等{who}說漏了嘴，我就好了。",
    ],
    allyAsk: [
      "A rough soldier with a letter, {who}. I can read it to you, or you can read it for yourself. I'm told that's safer.|{who}，粗人一個，帶了封信來。我唸給您聽，還是您自己看？旁人說，自己看穩當些。",
      "@vs:liubei,year>=194 You've lived in a good many other people's houses, Lord Liu. So you know what a quiet neighbour is worth.|劉使君寄居過好幾家，一個清靜的鄰居值多少，您最清楚。",
      "@vs:caocao Lord Cao, I have read your notes on Sun Tzu. The best war is the one that isn't fought. Did you mean it?|曹公，您注的《孫子》我讀過。不戰而屈人之兵，善之善者也。這一句，您是當真的吧？",
    ],
    allyPitch: [
      "I've read the old states' treaties, one after another. The ones who lived longest were the ones who kept the dull promises.|列國的盟約，我一樁一樁讀過。活得最久的，都是守得住平淡之約的那些。",
      "@near From my post I can see your washing, and you can see mine. We know each other's patches. What are the spears for?|我這邊看得見你家晾的衣裳，你也看得見我的。連補丁都看熟了，何必還隔着槍。",
      "@foe {foe} has read the same books as you and I. The page that he's on says: eat them one at a time.|{foe}讀的書，跟你我一樣。他正讀到那一頁：各個擊破。",
    ],
    allyFor: [
      "Shake {who}'s hand, {lord}, and keep the beacons lit. The books allow both. It's only the songs that don't.|跟{who}握手，烽火照點。{lord}，兵書上兩樣都許，只有歌謠裡不許。",
    ],
    allyAgainst: [
      "How humbly {who} writes, {lord}. I could write a letter like that. I'd have the boats ready before the ink was dry.|{who}信寫得這樣謙卑。{lord}，這種信我也會寫。墨還沒乾，船就該備好了。",
    ],
  },

  sunshangxiang: {
    spyGo: [
      "I'm taking six maids, and they're taking six swords. Don't make that face, {lord}. The swords are only for the road.|我帶六個侍女，她們帶六把刀。{lord}別那副臉色，刀是路上用的。",
    ],
    spyAsk: [
      "Your sentry whistled at me, {who}. He's up a tree now. I've come to offer you better company.|{who}，你那哨兵衝我吹口哨，如今掛在樹上。我來，是請你換一群像樣的夥伴。",
      "@vs:sunquan Sit down, brother. No, I'm not here to shout. I've found you a way out of this house, and you're going to take it.|二哥，坐下。我不是來吵架的。我給你找了條出路，你非走不可。",
      "@vs:zhaoyun,year>=212 You took a child from me on a boat once, General Zhao, and you bowed first. I still don't know which I minded more.|趙將軍，那年在船上你奪走孩子，還先行了禮。哪一樣更惹我生氣，我到今天也沒想明白。",
      "@vs:huangzhong I'd have shot out your lamp from the wall, General. They told me that you'd shoot back before it went dark.|老將軍，我本想從牆頭射滅你的燈。人家說，燈還沒滅，你的箭就先到了。",
    ],
    spyHear: [
      "Talk while I string this, {who}. When it's strung, I shall want something to aim at.|{who}，趁我上絃，你說。絃上好了，我總得找個東西瞄一瞄。",
      "@there:sunquan Was this my brother's idea? Then first tell me what he wants, and after that tell me what he said that he wants.|是我二哥的主意？那先說他想要什麼，再說他嘴上說想要什麼。",
      "@vslord:liubei,year>=210 Did he ask you to come, {who}? Or did you see his face, and come by yourself? ...Never mind. Sit.|{who}，是他叫你來的，還是你看他那臉色，自己來的？……算了，坐吧。",
      "@vslord:sunjian Father's sent you? He might have come himself. ...He's outside, isn't he? He's outside, pretending to look at the horses.|父親叫你來的？他怎麼不自己來？……他就在外頭，是不是？在外頭裝作看馬。",
    ],
    spyPitch: [
      "I was given a command. Not a garden: a command, with horses. Think what they'd give to somebody they had to ask for.|主公給了我一支兵。不是花園，是兵，有馬的。你想想，要專程來請的人，他會給什麼？",
      "@unhappy Somebody keeps telling you to be careful. I can see it. I had years of that. It's a slow way to be buried.|準是有人老叫你「小心」，我看得出來。這話我聽了多年。那是慢慢把人埋了。",
      "@friend I hate asking. You know how much I hate it. So you know what it means, that I've climbed up here to ask.|我最恨求人。你知道我有多恨。所以我爬上來求你，是什麼意思，你也該知道。",
      "@treasure It's {item}. I tried it first, of course. If it had been no good, I'd have thrown it at you from the wall.|這是{item}。我當然先試過了，好用。要是不好用，我在牆頭就朝你扔過來了。",
    ],
    spyJoin: [
      "Yes. I'd wake my maids, but they've been standing behind you since you came in. They were hoping that you'd be rude.|行。本想去叫醒侍女，可你一進門她們就站在你後頭了。正盼着你出言不遜呢。",
      "@vslord:liubei,year>=212 I left him once, because a letter said that my mother was ill. Nobody asked me that time. This time I choose.|那回來信說母親病重，我就離開了他。沒人問過我願不願意。這一回，是我自己選的。",
      "@vslord:sunjian Father wants me back? To fight? ...He used the word 'fight'? You ought to have begun with that!|父親要我回去？回去打仗？……他說的是「打仗」二字？這話你該頭一句就說！走！",
    ],
    spyNo: [
      "No. You've looked at my hands four times, to see if I've got a knife. I've got two. Good night.|不去。你看了我的手四回，想看有沒有刀。有兩把。走好。",
      "Does your lord's letter use my name, or does it say 'the Sun girl'? ...I thought so. No.|你主公信上寫的是我的名字，還是「孫家那丫頭」？……我就知道。不去。",
      "@year>=210 I was carried over a river once, for the sake of somebody else's treaty. Now I go only where I walk. No.|為了旁人的盟約，我給送過一回江。如今，只有自己走得去的地方我才去。不去。",
      "@lord:liubei,year>=210 He's older than I am, he cries, and he is afraid of my bedroom. He's mine. Go away.|他年紀大我一截，動不動就哭，連我的臥房都怕。可他是我的人。出去。",
      "@with:sunquan My brother is quite unbearable. I may say so. You may not. The wall's behind you.|二哥是夠氣人的。這話我說得，你說不得。牆在你後頭，請吧。",
    ],
    spyTrap: [
      "Hands up. The bow in front of you is mine. The one behind you is my maid's, and she hasn't shot anything all day.|手舉起來。你面前這張弓是我的，背後那張是我侍女的。她今天還沒開過張呢。",
    ],
    spyCaught: [
      "Fine. But write it down properly: I came in by the front window, not through the kitchen, and nobody noticed until now.|行。不過要記清楚：我走的是正面的窗，不是後廚。還有，你們到這會兒才發覺。",
    ],
    spyCell: [
      "My brothers are going to say 'we told you so', {lord}. Whatever you have planned for me, it can't be worse than that.|哥哥們準要說「早告訴過你」。{lord}，你打算怎麼處置我都行，反正難聽不過那一句。",
    ],
    spyLetter: [
      "{lord}, you have asked me to dinner eleven times, and to the front once. I've gone to find somebody who can count.|{lord}：你請我赴宴十一回，請我上陣一回。我去找個會算數的主公。",
    ],
    allyAsk: [
      "I'm the envoy, {who}. Not the envoy's wife, and not the gift. The envoy. Shall we begin?|{who}，我是使者。不是使者的夫人，也不是禮物，是使者。開始吧？",
      "@vs:liubei,year>=210 Husband, today I'm an envoy. You're not to cry until I have finished.|夫君，今日我是使者。話沒說完之前，不許哭。",
      "@vs:lubu They say that you can shoot the blade of a halberd at a hundred and fifty paces, General. Win, and I'll go home. Lose, and we're allies.|聽說將軍一百五十步外能射中戟枝。跟我比一場。你贏，我就回去。你輸，咱們便結盟。",
    ],
  },

  zhoutai: {
    spyGo: [
      "...I'll go. I don't talk much. {who} might like that.|……我去。我話少。{who}興許喜歡。",
    ],
    spyAsk: [
      "...{who}. I came over the wall. Nobody stopped me. ...That's the first thing that's wrong here.|……{who}。我翻牆進來的，沒人攔。……這地方，頭一樣不對的，就是這個。",
      "@vs:sunquan ...My lord. It's me. ...Stand behind me. We're going home.|……主公。是我。……站我後頭。咱們回家。",
      "@vs:ganning ...Xingba. Old trade. You still leave the water gate open. ...So I used it.|……興霸。老本行了。水門你還是不關。……我就從那兒進來的。",
    ],
    spyHear: [
      "...Hands on the table. ...Good. Now talk.|……手放桌上。……好。說。",
      "@there:sunquan ...Is he well? Who walks in front of him now? ...Who?|……他好嗎？如今是誰走在他前頭？……誰？",
      "@there:ganning ...Xingba's with you? ...He still owes me for a boat. Go on.|……興霸在你們那兒？……他還欠我一條船錢。說吧。",
    ],
    spyPitch: [
      "...You eat alone here. The guard eats alone. ...We eat together. ...That's my speech.|……在這兒，你一個人吃飯，衛兵也一個人吃飯。……我們一塊兒吃。……我說完了。",
      "@unhappy ...Nobody stands behind you here. ...I looked. ...I would.|……這兒沒人站在你背後。……我看過了。……換我，我站。",
      "@mate ...{friend} said, bring my friend home. ...I said I would. So.|……{friend}說，把朋友帶回來。……我說好。就這樣。",
      "@lord:sunquan,year>=198 ...I've twelve scars. My lord knows where I got each one. ...He asks if they hurt. ...Does yours ask?|……我身上十二處傷，哪一處怎麼來的，主公都記得。……還問疼不疼。……你的主公問過嗎？",
    ],
    spyJoin: [
      "...All right. Walk behind me. ...No, I know that you came to fetch me. Behind me.|……行。走我後頭。……我知道是你來接我的。走後頭。",
      "@there:sunquan ...He's over there? ...Then I'm guarding the wrong door. Let's go.|……他在那邊？……那我守錯門了。走。",
    ],
    spyNo: [
      "...No. ...Somebody's asleep behind this door.|……不。……這道門後頭，有人睡着。",
      "...He paid me in the bad year. ...It was a bad year for him, too. No.|……荒年裡，他還給我發過餉。……那年他自己也難。不去。",
      "@with:sunquan ...It's nine steps from where I stand to where he sleeps. ...I'm not making it ten.|……從我站的地方，到他睡的地方，九步。……我不要它變成十步。",
      "@vslord:dongzhuo ...I was a robber once. ...I've seen your lord's gate. ...Too many robbers. No.|……我從前是做賊的。……你主公那府門，我見過。……賊太多。不去。",
    ],
    spyTrap: [
      "...You stepped on the third board. ...People who live here step over it.|……你踩了第三塊板。……住這兒的人，都跨過去。",
      "@lord:sunquan ...My lord's asleep. ...So we'll do this quietly. Put it down.|……主公睡着了。……所以，咱們輕點。放下。",
    ],
    spyCaught: [
      "...Fifteen of you. ...Fair.|……來了十五個。……公道。",
    ],
    spyCell: [
      "...I was told to ask somebody a question. ...I asked. There was no answer yet. ...That's all of it, {lord}.|……叫我去問人一句話。……問了，還沒答。……{lord}，就這些。",
    ],
    spyLetter: [
      "{lord}. The night watch is one short now. Put old Wu on the stairs. He doesn't nod. ...Zhou Tai.|{lord}：夜哨少了一個人。樓梯口換老吳站，他不打瞌睡。……周泰。",
    ],
    allyAsk: [
      "...{who}. I was told: say peace. ...Peace. ...I've done a lot of the other thing. This is better.|……{who}。叫我來說兩個字：講和。……講和吧。……另一樣我做得多了。這樣好些。",
    ],
  },

  zhoucang: {
    spyGo: [
      "I'll run there and I'll run back, {lord}. If {who} says yes and can't keep up, I'll do the carrying.|俺跑着去，跑着回，{lord}。{who}要是答應了又跟不上，俺就背回來。",
    ],
    spyAsk: [
      "Evening, {who}! Don't mind the door, I'll mend it after. I only meant to knock.|{who}，還沒睡吧！門你別管，回頭俺修。俺本來只想敲敲的。",
      "@vs:guanyu General! It's me, Zhou Cang! I've been running for two days! Who's got your blade here? He's holding it upside down!|將軍！是俺，周倉！俺跑了兩天！這兒是誰給您扛刀？他拿倒了！",
      "@vs:liaohua Liao Hua! We wore the same scarf, and look at you now, with a roof, and a chair, and a cup that matches the other cup!|廖化！當年裹的是一樣的黃巾，如今你倒好，有屋頂，有椅子，杯子還是成對的！",
      "@vs:peiyuanshao Old Pei! Still sitting on a hill, waiting for somebody to rob? Come down! There's dinner, and nobody chases you for it!|老裴！還蹲在山上等人來搶？下來吧！有飯吃，吃完也沒人追！",
    ],
    spyHear: [
      "How'd you get up here? I was sitting on the stairs! ...Well, you're here now, {who}. What is it?|你咋上來的？俺就坐在樓梯上！……來都來了，{who}，啥事？",
      "@there:guanyu You come from where the General is? ...Say his name again. No, wait. Let me stand up first.|你打將軍那兒來？……你再說一遍他的名字。等等。讓俺先站起來。",
      "@lord:zhangjiao Keep it short, {who}. The Teacher says that a new heaven's coming, and I'm to be up early for it.|{who}，揀短的說。大賢良師說新天就要到了，叫俺明兒起早些。",
    ],
    spyPitch: [
      "First night I was there, they gave me a bowl and a blanket, and nobody counted the spoons after. It's that sort of place.|頭一夜到那邊，他們給俺一碗飯、一床被，也沒人回頭數勺子。就是這麼個地方。",
      "@with:guanyu There's a man there that I run behind, and I've never once got tired. You ought to see the back of him!|那邊有個人，俺跟在他馬後頭跑，從沒覺着累。光那個背影，你就該去看看！",
      "@unhappy When I'm low, I go and carry something. You're carrying something, too. Only it isn't getting you anywhere.|俺心裡悶，就去扛東西。你心裡也扛着東西呢。就是扛了半天，哪兒也沒走到。",
      "@virtue Where I am, the prisoners get fed first, and us after. I grumbled about it for a day. Then I went and helped carry.|俺們那邊，先給俘虜開飯，再給俺們開。俺嘀咕了一天。後來就幫着端了。",
      "@fall One town! I've lived on hills with more doors than that! Come on, get on my back, we'll go over the wall.|就剩一座城！俺住過的山頭，門都比這兒多！來，趴俺背上，咱翻牆走。",
    ],
    spyJoin: [
      "Right! What do we take? The table? I can manage the table.|中！帶啥走？桌子要不要？桌子俺扛得動。",
      "@there:guanyu I'd go to him barefoot! ...I am barefoot! Which way is he? Just point, I'll find it!|光着腳俺也去！……俺本來就光着腳！他在哪邊？你指一下就行，俺找得着！",
      "@lord:zhangjiao I've been yellow a long time, and I'm still hungry. All right. I'll leave the scarf, somebody will want it.|裹了這麼久黃巾，肚子還是餓。行，俺跟你走。頭巾留下，總有人用得着。",
    ],
    spyNo: [
      "Can't. I'd got my mouth full when I gave them my word, but I gave it.|不中。答應人家那會兒，俺嘴裡還塞着餅。可答應了就是答應了。",
      "No. You've got thin arms, {who}, and it's a high wall. Shall I lift you over?|不去。{who}，你胳膊細，這牆又高。要不俺托你一把？",
      "@with:guanyu Leave him? My feet wouldn't do it. I'd tell them to go, and they'd just stand there.|離了他？俺這雙腳不肯。俺叫它走，它就杵在那兒。",
      "@with:guanyu Go and ask the General. If he goes, I go. ...No, I don't think that you'd better ask the General.|你去問將軍。他去俺就去。……算了，俺看你還是別去問將軍。",
    ],
    spyTrap: [
      "Got you by the foot! Sorry! It was the only bit sticking out!|逮着腳了！對不住！就這一截露在外頭！",
    ],
    spyCaught: [
      "Mind your backs, lads, I'm heavy. No, not the arms, take the feet. It's the feet that weigh.|兄弟們當心腰，俺沉。別抬胳膊，抬腳。沉的是腳。",
    ],
    spyCell: [
      "I'd tell you the plan, {lord}, only they never tell me the plan. They just tell me how far.|俺倒想說是啥計策，{lord}，可他們從不告訴俺計策，只告訴俺多遠。",
    ],
    spyLetter: [
      "{lord}. I can't write, so the innkeeper's doing it. He's put that I'm sorry. I am. Zhou Cang. This is my foot.|{lord}：俺不會寫字，這是店家代筆。他寫了俺對不住您。是真的。周倉，腳印為憑。",
    ],
    allyAsk: [
      "{who}! 'Let there be no more war between our two houses.' There! I ran nine hundred li saying that, so as not to drop it!|{who}！「願兩家永息干戈」！好了！俺跑了九百里，唸了九百里，就怕掉了一個字！",
    ],
  },

  madai: {
    spyGo: [
      "Nobody ever remembers whether I was in the room, {lord}. For once, that ought to be useful.|我在不在屋裡，從來沒人記得。{lord}，總算有一回用得上。",
    ],
    spyAsk: [
      "There are two horses outside, {who}. I only need one. Let me say why I brought the other.|{who}，外頭有兩匹馬，我只騎得了一匹。容我說說，另一匹為什麼牽來。",
      "@vs:machao Cousin. Don't get up. I came through the stable, and your horse knew me before you did.|兄長，不必起身。我從馬廄那邊進來的。你還沒認出我，你的馬先認出來了。",
      "@vs:pangde Pang De. Who shoes your horse here? He's doing it badly. Sit down. It isn't really about the horse.|龐德，這兒是誰給你修馬蹄？修得不好。坐吧。其實不是為馬來的。",
      "@vs:jiangwei,lord:zhugeliang You read by a poor lamp, Jiang Wei. The Chancellor noticed it from his camp. He notices that sort of thing.|姜維，你這盞燈太暗，傷眼。丞相在營裡望見了。這種事，他最留心。",
    ],
    spyHear: [
      "I saw you come in, {who}. You walked round the yard twice. The horses didn't mind you, so I'll listen.|{who}，你進來時我就看見了，在院裡走了兩圈。馬沒嫌你，那我就聽聽。",
      "@vslord:caocao,year>=211 My uncle had a letter from your lord, too. He put on his good coat, and went. ...I'm listening. I shan't change my coat.|我伯父也收過你主公的信，換了身好衣裳就去了。……說吧，我聽着。衣裳我就不換了。",
      "@there:machao Did my cousin send you? He'd have come himself, and shouted. So he doesn't know. Go on, {who}.|是兄長派你來的？他會自己來，還會大喊。那就是他不知道。{who}，說吧。",
    ],
    spyPitch: [
      "I won't say that it's grander. The grass is good, and whoever rides in front looks back now and then. That does for me.|我不敢說那邊更風光。草好，走在前頭的人，也肯回頭看看。對我，這就夠了。",
      "@unhappy A horse that's been badly ridden stops pulling at the rope. It only stands. I've been watching you stand.|馬給騎傷了，就不再掙韁繩，只是站着。我看你站了好一會兒了。",
      "@fall There's one gate left to you here. I counted the horses that went out by it tonight. None came back.|這裡只剩一座城了。今夜出城的馬，我數過。沒有一匹往回走。",
      "@mate {friend} told me to look at your face before I gave you the message. I've looked. The message is: come home.|{friend}叫我先看看你的氣色，再傳話。看過了。話是：回家吧。",
      "@lord:zhugeliang,vslord:menghuo Your people who came home from our camp all came home fed. You must have wondered about it. Come and see the kitchen.|你們從我們營裡放回來的人，個個是吃飽了回來的。你心裡也納悶吧。來看看那口灶。",
    ],
    spyJoin: [
      "Wait till the horses have been fed. ...There. I know a goat track round the hill. Nobody will hear us go.|等我餵完馬。……好了。山後有條羊腸小道，走那裡，沒人聽得見。",
      "@there:machao Somebody has to ride behind him and shut the gates. It had better be me. Which road?|總得有人跟在他後頭關門。還是我來吧。走哪條路？",
      "@lord:machao,vslord:caocao,year>=211 I shan't forgive your lord. But my cousin will ride the whole clan into the ground for it, and there are children. ...Yes.|你主公的仇，我忘不了。可兄長要拿全族去拼，族裡還有孩子。……我跟你走。",
    ],
    spyNo: [
      "No. I shan't say that you were here. Keep to the left of the road. The ground's softer, they won't hear the hooves.|不了。你來過的事，我不說。走路的左邊，土軟，聽不見蹄聲。",
      "@year>=211 There is always one who gets home to tell the rest. I was him once. I won't give this house a night like that. No.|家裡出了事，總有一個人活着回去報信。我做過那個人。不想叫這一家也有那麼一夜。不去。",
      "@lord:machao He never looks behind him. I'm what's behind him. If I went, who would there be to tell him?|兄長從不往後看。後頭就是我。我走了，連個告訴他的人都沒有。",
      "@vslord:caocao,year>=211 Your lord owes my family two hundred people. And he sends one, at night, to ask for me as well? No.|你主公欠我馬家二百多口人。如今夜裡派一個來，連我也想要？不去。",
    ],
    spyTrap: [
      "You tied up your horse where mine could smell him, {who}. He's been telling me about it all evening.|{who}，你把馬拴在上風頭，我那匹聞見了，跟我唸叨了一晚上。",
    ],
    spyCaught: [
      "There's a mule tied by the back wall. Would one of you let him loose? He doesn't know anything about it.|後牆下拴了頭騾子。勞駕哪位給牠鬆開？這事牠不知情。",
    ],
    spyCell: [
      "You didn't know my name until they told you, {lord}. That's all right. It was going very well up to then.|要不是旁人說，{lord}也不曉得我是誰。不要緊。在那之前，一向順當得很。",
    ],
    spyLetter: [
      "{lord}, the bay has a cough. Warm water, and keep him out of the wind. I've taken no horse but my own. Ma Dai.|{lord}：那匹棗紅馬有些咳，飲溫水，別吹風。我只騎走了自己的馬。馬岱。",
    ],
    allyGo: [
      "@lord:zhugeliang I went half across the country as a pedlar once, with bad news. This time I may carry a flag, Chancellor. I'll manage.|從前我扮作貨郎走過半個天下，帶的是凶信。這回還許我打旗號。丞相放心。",
    ],
    allyAsk: [
      "@lord:zhugeliang I'm no speaker, {who}. The Chancellor said, take good horses, and tell the truth. The horses are outside.|{who}，我不會說話。丞相吩咐：帶幾匹好馬，說實話。馬在外頭。",
    ],
    allyPitch: [
      "@lord:zhugeliang Make Wei guard two gates, and the grooms don't sleep, and the horses go thin. I've seen an army end that way.|叫魏人守兩頭，馬夫沒得睡，馬就掉膘。一支大軍就這樣垮掉，我見過。",
    ],
  },

  sunqian: {
    spyGo: [
      "@lord:liubei,year>=208 I have knocked at Yuan Shao's gate for you, my lord, and at Liu Biao's. {who}'s is only a small one. I'll wear the old shoes.|主公，袁紹的門，劉表的門，我都替您敲過。{who}家門不大，穿那雙舊鞋去就行。",
    ],
    spyAsk: [
      "Do forgive the hour, {who}. I generally write first. In your case, I was afraid that somebody else would read it.|{who}，深夜打擾，恕罪。平日我總先寫信。這一封，怕被旁人先看了。",
    ],
    spyPitch: [
      "I have been in every great hall in the land, and most of them asked me to stay. Look at these shoes, and ask me why I didn't.|天下的大廳堂我都進過，多半還留過我。你看看我這雙鞋，再問我為何不留。",
      "@gold One is supposed to bring this out last. I think it kinder to put it on the table first, and then talk as if it weren't there.|照規矩，這個該最後拿出來。我倒覺得先擺上桌，再當它不在，說話才痛快。",
    ],
    spyCaught: [
      "I have been shown out of a great many houses. I was never shown in so firmly before.|我被許多人家請出來過。這樣用力請進去的，還是頭一回。",
    ],
  },

  jianyong: {
    spyGo: [
      "Somebody has to go and talk to {who}, and I'm told that it can be done sitting down. I'll go, Xuande.|總得有人去跟{who}聊聊，聽說坐着聊就行。玄德，我去吧。",
    ],
    spyAsk: [
      "Evening, {who}. No, don't get up. One of us ought to be comfortable, and I seem to have got the couch.|{who}，不必起來。總得有一個人舒坦些，這張榻，我已經先躺上了。",
    ],
    spyPitch: [
      "Any lord will give you a town. I've known mine since we were six, and he has never once told me to sit up. That's rarer.|肯賞你一座城的主公有的是。我那位，六歲就認得，從沒叫我坐直過。這樣的才少。",
      "@unhappy You can't bear him, and he can't bear you, and you both get up at dawn to do it. What a waste of a good bed!|你看不慣他，他看不慣你，還天天起個大早互相看。白白糟蹋了好被窩！",
      "@gold They gave me this to carry, and it's shockingly heavy. If you don't take it, I shall have to lift it again. Have pity.|他們叫我帶上這個，沉得要命。你若不收，我還得再搬一回。可憐可憐我吧。",
    ],
    spyCaught: [
      "Is it far? ...Down a stair? Then I should like it put on record that I was perfectly willing to stay where I was.|遠不遠？……還得下樓梯？那請記上一筆：我本來是很願意留在這屋裡的。",
    ],
  },

  mengda: {
    spyGo: [
      "I'll talk to {who}, my lord. One should always know what is being offered. ...To them. I mean, to them.|末將去見{who}，主公。行情總要摸清楚。……他們那邊的行情。末將說的是他們那邊。",
    ],
    spyAsk: [
      "I saw your lamp, {who}. I thought, there's somebody else who reads their letters after everyone has gone to bed.|{who}，我見你屋裡還亮着燈，心想：原來也有人愛等大家睡了才看信。",
    ],
    spyPitch: [
      "I changed lords once, {who}, and nobody died of it, and I threw in a province. You'd only have to bring yourself.|{who}，我換過一回主，誰也沒死，還附送了一州。你呢，只消把自己帶來。",
      "@unhappy When they stop writing to you, that is a letter, too. I learned to read that sort very early.|他們不再給你寫信，那也是一封信。這種信，我很早就學會讀了。",
    ],
    spyCaught: [
      "I can explain. I can explain it in two quite different ways. Which of you is in charge?|我可以解釋。其實有兩種截然不同的解釋。你們哪位主事？",
    ],
  },

  liufeng: {
    spyGo: [
      "Send me, Father. Don't say that it's because there is nobody else. Say it some other way, if you don't mind.|父親，派我去吧。別說是因為沒有旁人。換個說法，行嗎？",
    ],
    spyAsk: [
      "I'm Liu Feng, {who}. His son. ...There's no likeness, you needn't look for it. I've come about something else.|{who}，我是劉封，他的兒子。……長得不像，不必找了。我來是為別的事。",
    ],
    spyPitch: [
      "I wasn't born in that house, either. He gave me a name, and a seat at the table. He'd find you one. He's always finding them.|我也不是生在那個家裡的。他給了我一個姓，一個座位。你去了，他也會給你找一個。他總在給人找座位。",
      "@grudge I know what it is to be blamed by somebody who wasn't there. Come and be blamed for something worth doing.|被不在場的人怪罪，是什麼滋味，我知道。來吧，要挨怪，也為一件值得的事。",
    ],
    spyCaught: [
      "If there is talk of a ransom, don't ask my father. ...Just don't. I'd sooner not find out.|若說起贖金，別去問我父親。……別問就是了。有些事，我寧可不知道。",
    ],
  },

  maliang: {
    spyGo: [
      "I've drawn the way to {who}'s house, my lord. There is a dog at the gate. I have written down what he's called.|去{who}家的路，我畫好了，主公。門口有條狗。牠叫什麼，我也寫上了。",
    ],
    spyAsk: [
      "Good evening, {who}. I walked here through your fields, and the third ditch is blocked. May I come in?|{who}，叨擾了。我從你們田裡走過來，第三條溝堵了。可以進來坐坐嗎？",
    ],
    spyPitch: [
      "Before my lord digs a well, he asks the people who carry the water. Here's a map of our council. I've marked a place for you.|我主公要打井，先去問挑水的人。這是我們議事堂的圖，你的位子，我已經標上了。",
      "@virtue On our roads nobody hides when the soldiers come by. They bring out soup. I had to draw the road wider, for the soup.|在我們那邊，兵過路時沒人躲，都端湯出來。我那張圖上，路都因此畫寬了些。",
    ],
    spyCaught: [
      "Please be careful of the map. It isn't of your walls, it's of your wells. Two of them have gone bad.|請當心那張圖。畫的不是城牆，是水井。你們有兩口井，水壞了。",
    ],
    spyHear: [
      "There's reed smoke on your cloak, {who}, and we burn pine on this bank. Do sit down. I shan't call anybody yet.|{who}，你衣上是蘆葦煙的味道，我們這邊燒的是松枝。坐吧，我先不叫人。",
    ],
    spyJoin: [
      "@year>=222 I drew all these camps, in a dry wood, in summer, and showed the drawing. Nobody looked up. ...Will your people spare the men?|林子乾，天又熱，這些營寨我一座座畫出來呈上去，沒人抬頭看。……你們肯饒過營裡的人嗎？",
    ],
    spyNo: [
      "@year>=221 The hill people came down to fight for us because I gave them my word. I can't slip out by the door that I showed them in at.|五溪的寨子，是信我一句話才下山的。我領他們進的門，怎好自己從這門溜走？不去。",
      "@vslord:sunquan There was fire once, {who}, when our two houses had one enemy. I was so proud of that map. No. I'm sorry.|{who}，當年兩家同抗一個敵人，江上燒過一場大火。那張圖，我畫得最得意。不去。對不住。",
    ],
  },

  masu: {
    spyGo: [
      "I have written out the whole conversation, Chancellor, both parts. {who} runs out of answers in the fourth exchange.|丞相，我與{who}的對答都寫好了，兩邊的詞都有。到第四輪，{who}就沒話說了。",
    ],
    spyAsk: [
      "You are about to ask who let me in, {who}. Quite so. And now I believe that you offer me a seat.|{who}，你正要問「誰放你進來的」。不錯。接下來，該是你請我坐了。",
    ],
    spyPitch: [
      "Chen Ping left Xiang Yu, and so did Han Xin. Can you name one man who stayed? I ask purely as a matter of scholarship.|陳平離了項羽，韓信也離了項羽。留下的都有誰，你說得出一個嗎？我這純是做學問。",
      "@great One would rather be a footnote to a great book, surely, than a chapter in one that nobody finishes. Take my own case.|與其在沒人讀完的書裡佔一整篇，不如在傳世之作裡做一條註。就拿我自己來說吧。",
    ],
    spyCaught: [
      "But it doesn't go like this! There ought to have been weeping here, and then a horse! It's all written down!|不該是這樣的！寫到這裡，該有人落淚，然後備馬！白紙黑字，都寫着呢！",
    ],
    allyGo: [
      "I shall need a carriage with a shelf in it, Chancellor. One can't quote {who}'s own words at him without the books.|丞相，請給我一輛有書架的車。拿{who}自己的話去說服{who}，手邊沒書可不行。",
    ],
    allyAsk: [
      "I have three arguments, {who}, each in three parts. ...The Chancellor said that I was to begin with 'good morning'. Good morning.|{who}，在下有三條，每條分三節。……丞相吩咐，要先道一聲安。{who}安好。",
    ],
    allyPitch: [
      "When the lips are gone, the teeth are cold. You've heard it before. So had the state of Yu, and I can show you where it used to be.|唇亡則齒寒。這話您聽過。虞國當年也聽過。它原先在哪兒，我可以在圖上指給您看。",
    ],
  },

  wangping: {
    spyGo: [
      "I'll go, Chancellor. No letter. I couldn't read it to {who} if I had one. I'll just say it.|我去，丞相。信就不帶了，帶了我也不會唸。我當面跟{who}說。",
    ],
    spyAsk: [
      "{who}. I've only short words. There's a man at your window. It's me. He'd like to come in.|{who}，我只會說短話。你窗邊有個人。是我。想進來。",
    ],
    spyPitch: [
      "I fought for Wei as far as the Han River. I came over with my boots full. Nobody has ever said a word about the boots.|我從前替魏打仗，打到漢水為止。過來那天，靴子裡全是水。這麼多年，沒人提過那雙靴子。",
      "@unhappy You've told them the truth here, and they wrote it down, and nobody read it. I know that one. I can't even read.|你在這兒說過實話，有人記下了，沒人看。這種事我懂。我連字都不認得。",
    ],
    spyCaught: [
      "Hm. ...No, don't read me the paper. If you say that's what it says, then that's what it says.|嗯。……那張紙不必唸給我聽。你說寫的是什麼，就是什麼。",
    ],
    allyGo: [
      "By river? ...Good. I understand rivers. If {who} wants a name signed, I can do mine.|走水路？……好，水我懂。{who}若要人簽名，我的名字，我會寫。",
    ],
    allyAsk: [
      "{who}. This is the Chancellor's letter. They say it's a good one. I brought one line of my own: let's not fight.|{who}，這是丞相的信，聽說寫得好。我自己只帶了一句：兩家別打了。",
    ],
    allyPitch: [
      "One drum, and they know where you are. Two drums, a day's march apart, and they don't sleep. You be the other drum.|一面鼓響，人家知道你在哪兒。兩面鼓，隔着一天路，他們就睡不成。你來做另一面鼓。",
    ],
  },

  guanxing: {
    spyGo: [
      "I'll go, Chancellor. They always look for the beard first, and that gives me time to speak.|我去，丞相。人家見了我，總要先找鬍子。趁這工夫，我就把話說了。",
    ],
    spyAsk: [
      "My name is Guan Xing, {who}. People stand up when they've thought about the surname. Please don't. I've come to ask you for something.|{who}，在下關興。旁人想起這個姓，多半要站起來。請別。我是來求人的。",
    ],
    spyPitch: [
      "My father once left a lord who had given him everything. He locked it all up and left the key. It's no shame to go, if you go like that.|家父當年離開曹公，賞賜全數封存，鑰匙留下才走。走並不丟人，要看怎麼走。",
      "@friend I wouldn't ask, if you were a stranger. I'd only fight you. It's because I know you that I'm so bad at this.|若是生人，我就不勸了，打一場便是。正因為認得你，我才說得這樣笨。",
    ],
    spyCaught: [
      "Please don't tell anybody whose son I am. ...Oh. You've seen the blade.|請別跟人說我是誰的兒子。……啊。刀，你們已經看見了。",
    ],
    spyTrap: [
      "@vslord:sunquan You're from Wu. I can hear it. ...Would somebody take {who} outside? I'd rather that it weren't me, just now.|你是吳人，聽口音就知道。……來個人，把{who}帶出去。這會兒，最好別由我來。",
      "@vslord:sunquan The men who came up the river for my father wore white coats. I look at everybody's coat now. Take yours off.|當年溯江去害我父親的，穿的是白衣。如今誰的衣裳我都要看。脫下來。",
      "Don't run. This is my father's blade, and it is longer than people think. ...Thank you. Do sit down.|別跑。這是家父的刀，比人家想的要長。……多謝。請坐吧。",
    ],
    allyGo: [
      "@lord:zhugeliang To Wu, Chancellor? ...Yes. I'll go. My father's grave is on the way. I should like to sweep it.|去東吳？……是，丞相。我去。家父的墳就在路上，正好掃一掃。",
    ],
    allyAsk: [
      "@lord:zhugeliang You know my surname, {who}, and I know what lies between us. I've left it at your gate, with my sword. I'm here for the Chancellor.|{who}知道我姓什麼，我也知道你我隔着什麼。這些連同佩刀，都留在門外了。我為丞相而來。",
    ],
    allyPitch: [
      "@lord:zhugeliang If I can sit down at this table, {who}, then anybody can. I think that's why he sent me.|{who}，我若能在這張席上坐下，天下就沒有誰坐不得。我想，丞相派我來，就是這個意思。",
    ],
  },

  zhangbao2: {
    spyGo: [
      "Leave {who} to me, Chancellor! If saying it doesn't work, I'll say it LOUDER!|{who}包在我身上，丞相！好好說不行，我就大聲說！",
      "@with:guanxing Guan Xing's written my part for me, Chancellor! It's four words long, and two of them are 'keep quiet'!|關興替我把詞寫好了，丞相！一共四個字，頭兩個是「小聲」！",
    ],
    spyAsk: [
      "{who}! Psst! ...I said PSST! Right, that's the whole street awake. I'll have to be quick!|{who}！噓！……我說，噓！好了，整條街都醒了。我得長話短說！",
    ],
    spyPitch: [
      "Nobody shouts at you here! That's how you can tell that they don't care! Come with us, and get shouted at every day!|這兒都沒人吼你！沒人吼，就是沒人疼！跟我們走，天天有人吼你！",
      "@fall They've got one gate left! I could knock it down by sneezing! Come out first, so that nothing falls on you!|他們就剩一座城門了！我打個噴嚏都能震塌！你先出來，別砸着！",
    ],
    spyCaught: [
      "How did you find me? ...The whole town heard me? Through TWO walls? HA! Really?|你們怎麼找着我的？……全城都聽見了？隔着兩道牆？哈！真的？",
    ],
    spyTrap: [
      "A SPY! Sorry, everybody. I know it's the middle of the night. But it IS a spy!|有奸細！對不住啊各位，我知道是半夜。可真的是奸細啊！",
      "@vslord:sunquan Two men went into my father's tent one night, and went to Wu after. I've not slept much since. ...Put your hands up.|有兩個人，夜裡進了我爹的帳，出來就投了東吳。從那以後我睡得少。……手舉起來。",
    ],
    allyGo: [
      "@lord:zhugeliang To Wu? That's where they ran to, the two who killed my father. ...I'll go. I'll keep my hands up my sleeves the whole time.|去東吳？害我爹的那兩個，當年就是往那兒跑的。……我去。兩隻手，我從頭到尾揣在袖子裡。",
    ],
    allyAsk: [
      "{who}! They told me to count up to ten before I say anything! ...Nine. Ten. Right! Let's be friends!|{who}！他們叫我開口之前，先數到十！……九，十。好了！咱們和好吧！",
    ],
    allyPitch: [
      "I've wanted to fight you for years! Some mornings I still do! But there's Wei as well, and there's only one of me!|我想跟你們打，想了好些年！有幾天早上起來還想！可還有個魏呢，我就一個人，打不過來！",
    ],
  },

  liuzhang: {
    spyTrap: [
      "Oh! I beg your pardon, I thought that this was the pantry. ...Are you a spy, {who}? You'd better have some duck.|哎呀！對不住，我當這是廚房。……{who}，你是奸細嗎？那，先吃點鴨子吧。",
      "@vslord:liubei Did my cousin send you? He need only have asked me. I'd have said yes, and then lain awake about it.|是我宗兄叫你來的？他問我一聲就好了。我會答應的，答應完了，再整夜睡不着。",
    ],
  },

  zhangren: {
    spyTrap: [
      "Stand still, {who}. There are four bows on you now. You walked past five.|{who}，別動。眼下有四張弓對着你。你一路走來，經過了五張。",
    ],
  },

  yanyan: {
    spyTrap: [
      "Sit down, my lad. At my age one doesn't sleep. You'd be surprised how much there is to see at the fourth watch.|坐下吧，後生。我這把年紀，夜裡睡不着。四更天能看見多少東西，說了你都不信。",
    ],
  },

  wuyi: {
    spyGo: [
      "The road to {who} takes two days in the dry, and four in the wet. I'll tell you five, Chancellor, and be early.|去{who}那裡，晴天兩日，雨天四日。丞相，我報五日，好早到。",
    ],
    spyAsk: [
      "It's a long stair, {who}. I had one thing to say for each step, and I've dropped most of them on the way up.|{who}，你這樓梯真長。我一級備了一句話，走到這兒，多半都掉在路上了。",
    ],
    spyPitch: [
      "@lord:zhugeliang I held a pass for Liu Zhang till holding it did nobody any good. Then I opened the gate. The market was on again by morning.|我替劉璋守過關，守到再守對誰都沒好處，才開了門。第二天早上，集市照常開。",
      "@fall The water's up to the last step here. I shouldn't wait for it to be polite. Come up our side, it's higher.|水都漲到最後一級了。別指望它跟你客氣。上我們這邊來，地勢高些。",
    ],
    spyCaught: [
      "I saw them shut the gate behind me, and I thought, that will make it a long way home. And so it has.|進來時，我看見城門在後頭關上了。心想，這下回家的路遠了。果然。",
    ],
    spyTrap: [
      "I let you walk the whole wall first, {who}. It's long. I thought that you'd be tired by the time you got to me.|{who}，我先讓你把城牆走完。這牆長。我想，等你走到我這兒，也該累了。",
    ],
    allyGo: [
      "Down through the gorges, and up them again. Going is the quick part, Chancellor. Don't look out for me too soon.|順峽而下，再逆流回來。去時快，回來慢。丞相，別太早盼我。",
    ],
    allyAsk: [
      "There's a river between us, {who}, and there has been a fire on it. But rivers go down. I've come to see how low it is.|{who}，你我之間有條江，江上燒過一場火。水漲了總會退。我來看看，退到哪兒了。",
    ],
    allyPitch: [
      "Mountains don't march, and nor do rivers. Put yours beside ours, and it is Wei that has to do all the walking.|山不會走，江也不會走。你家的江，挨着我家的山，走路的就全是魏人了。",
    ],
  },

  liyan: {
    spyGo: [
      "I'll go to {who}, Chancellor. I only ask to have it in writing that I was sent.|丞相，{who}那裡我去。只求您寫個字據，寫明是您派我去的。",
    ],
    spyAsk: [
      "Nobody saw me come in, {who}. I have three people who'll swear that I was elsewhere. You see how careful I am of my friends.|{who}，沒人看見我進來。我備了三個人證，說我今夜在別處。你看，我待朋友有多周到。",
    ],
    spyPitch: [
      "The realm is a storehouse, {who}, and somebody has put you on the wrong shelf. I can move you. It won't show in the books.|{who}，天下不過是座倉庫，有人把你擺錯了架子。我替你挪一挪，帳上看不出來。",
      "@gold There's no name on this, and no date. If anybody asks, it was always yours. I have a paper that says so.|上頭沒有名字，也沒有日子。有人問起，它本來就是你的。文書我都備好了。",
    ],
    spyCaught: [
      "This is plainly the fault of whoever told me that the gate was safe. I'll give you his name. I'll give you several.|這分明是那個說城門穩妥的人的過失。我把他的名字告訴你。多告訴你幾個也行。",
    ],
    spyTrap: [
      "On the third of the month, by the east gate, with one mule. I have it all here, {who}. You may sign at the bottom.|初三，東門，騾子一頭。{who}，我都記着呢。來，在底下畫個押。",
    ],
    allyGo: [
      "You may count on {who}, Chancellor. I'll see to it. And if it shouldn't come off, then it rained on the road.|丞相放心，{who}那裡我包辦。萬一不成，那就是路上下了雨。",
    ],
    allyAsk: [
      "I have two copies, {who}. In one of them, the whole thing was your idea. I thought that you might care to keep that one.|{who}，文書我帶了兩份。有一份寫明，這全是您的主意。我想，您或許願意留那一份。",
    ],
    allyPitch: [
      "If we win, then you were our ally. If we lose, then you were only out hunting near Hefei. I can write it up either way.|我們勝了，您是盟友。我們敗了，您不過是到合肥打了趟獵。兩種寫法，我都會。",
    ],
  },

  huangquan: {
    spyTrap: [
      "I advised them to shut this gate at dusk, and they laughed. I'm obliged to you, {who}. I shall bring it up tomorrow.|我勸過，黃昏就該關這道門，他們都笑。{who}，多虧你來了。明日，我就有話說了。",
    ],
  },

  wuban: {
    spyHear: [
      "You came in through my sleeping sentries, {who}? They weren't asleep! Those are my best! Sit down. Have some melon.|{who}，你從我那些睡着的哨兵中間過來的？他們可沒睡！那是我最能裝的一批！坐，吃瓜。",
    ],
    spyJoin: [
      "Those lads have lain about in the sun for months, and nobody's told them what for. ...If they can come too, I'll get them up.|弟兄們躺着曬了幾個月，也沒人說是為了什麼。……他們也能去的話，我這就叫他們起來。",
    ],
    spyNo: [
      "You want me to go and lie down on your side of the river? No! I've only just got this grass the way I like it.|叫我換到江那邊去躺？不去！這片草，我好不容易才躺服帖。",
      "@there:luxun Tell Lu Xun that if he wants me, he can come out here and ask. I've been shouting to him for weeks!|回去告訴陸遜，想要我，自己出營來請。我朝他喊了多少天了，他理都不理！",
    ],
  },

  zhangni: {
    spyGo: [
      "I'll go round by the villages, Chancellor. {who} will hear that I'm coming before I've left, and that's good manners.|我從寨子裡繞過去，丞相。人還沒動身，{who}就聽說我要來了。這才叫有禮數。",
    ],
    spyAsk: [
      "I brought your sentry a scarf from his mother, {who}. I know his mother. That's how I got in. How's yours?|{who}，你那哨兵的娘託我捎條圍巾給他。他娘我認得，我就是這麼進來的。令堂可好？",
    ],
    spyPitch: [
      "I've never yet broken a promise to a hill village, and they have long memories up there. Ask them what my word is worth. I'll wait.|我答應山寨的事，還沒有一件沒辦到。他們記性好得很。去問問我的話值多少，我在這兒等。",
      "@mate {friend} sent you half of a stick, {who}, with a notch in it. Down here that means: I've still got the other half.|{who}，{friend}託我帶來半截刻了記號的木頭。你懂的：另外半截，還好好收着呢。",
    ],
    spyCaught: [
      "Might we take the stairs slowly? It's the knee. You have my word that I won't run. I couldn't.|下樓梯能不能慢些？我這膝蓋不行。我保證不跑。想跑也跑不了。",
    ],
    allyGo: [
      "I'll go, Chancellor. I'll bring you an answer from {who}, and whatever they take down there for the knees.|我去，丞相。{who}的回話我帶回來，順便再討帖治膝蓋的藥。",
    ],
    allyAsk: [
      "In the south we cut a notch in a stick, {who}, and split it, and each side keeps a half. I've brought the stick. Will you look?|{who}，我們南中結盟，在木頭上刻個記號，劈成兩半，各執一半。木頭我帶來了，您看看？",
    ],
    allyPitch: [
      "I've made peace with people who had good reason to eat me alive. Somebody has to come first, with salt. That's all I am, today.|有理由把我生吞了的人，我也講和過。總得有一個先帶着鹽上門。今日，我就是那個帶鹽的。",
    ],
  },

  liaohua: {
    spyGo: [
      "I'll go. It's a long walk, and I've a habit of coming back from those.|我去。路是遠了點。走遠路再走回來，我慣了。",
    ],
    spyAsk: [
      "You'll be wondering how I got in, {who}. I walked. If a man looks tired enough, nobody stops him.|{who}，你想問我怎麼進來的。走進來的。一個人看着夠累，就沒什麼人攔。",
      "@vs:zhoucang It's me, Zhou Cang. Don't lift anything. ...Have you still got your scarf? I burned mine. I kept the ashes, though.|周倉，是我。什麼都別扛，坐着。……你那條頭巾還在嗎？我的燒了，灰倒還留着。",
      "@vs:guanyu,year>=200 I offered to follow you once, General, and you thanked me, and rode on. I've come to offer again.|將軍，當年我說要跟您走，您謝過我，騎馬走了。我再來說一回。",
    ],
    spyHear: [
      "Sit down. I've walked a long way to ask for something, too, once or twice. I know what your feet feel like.|坐吧。為求人一件事走遠路，我也走過。你的腳是什麼滋味，我知道。",
      "@there:guanyu From the General's side? Does he still read this late, and let nobody trim the lamp? ...Go on, {who}. I'm in no hurry.|從將軍那邊來的？他還是讀書讀到這麼晚，不許人剪燈花？……{who}，說吧，我不急。",
      "@lord:zhangjiao Lower, {who}. They pray next door until the third watch. ...Some of them still believe it, you know.|{who}，再小聲些。隔壁禱告要到三更。……他們有些人，到現在還是真信的。",
    ],
    spyPitch: [
      "You can be on the wrong road for years, and still walk back. I did it. It only looks long until you start.|走錯了好些年，照樣走得回來。我就是。路看着長，那是還沒動腳。",
      "@vslord:zhangjiao I wore the yellow, too. The hunger was true. All the rest of it was weather. Come and have something to eat.|黃巾我也裹過。餓是真的，別的，不過是一陣風雨。來吧，先吃頓飯。",
      "@fall When you're down to one gate, it isn't courage that you want. It's somebody outside who will come. Well. I've come.|只剩一座城的時候，要的不是膽量，是外頭有個肯來的人。你看，我來了。",
      "@unhappy I've known people stay where they were for years, because the road out looked wet. It is wet. One dries.|有人一待好些年，就因為出去那條路看着濕。是濕。人會乾的。",
    ],
    spyJoin: [
      "I changed over once, and I told myself, that's the last time. ...Well. I've told myself a good many things. Lead on.|我換過一回主，跟自己說，這是最後一回了。……罷了，我跟自己說過的話多了。帶路吧。",
      "@there:guanyu I'd walk farther than that to hold his stirrup. Let me lace my boots.|為了替他牽馬鐙，再遠我也走。等我把靴子繫好。",
      "@lord:zhangjiao We were promised a new heaven. I'd settle for an old roof, and an officer who doesn't steal the rice. Yes.|他們許過我們一個新天。我只要一片舊屋頂，一個不貪軍糧的上官。行，我跟你去。",
    ],
    spyNo: [
      "No. I'm the one who's still there in the morning. It isn't much, but they've got used to it.|不了。天亮時還在的那個人，總是我。這算不得什麼，可大家都習慣了。",
      "Keep your breath for the hill, {who}. It's worse going down than coming up. I'm staying.|{who}，省口氣下山用。下山比上山難走。我不走。",
      "@year>=220 I crawled out through a ring of spears once, to fetch help for my own side. I shan't stroll out by an open gate to leave them.|為了替自己人搬救兵，我從槍林裡爬出去過。如今門開着，叫我大搖大擺丟下他們，我做不來。",
      "@vslord:zhangjiao You had me once. I was young, and I hadn't eaten. I've had my supper tonight. No.|我跟過你們一回。那時年輕，肚子又空。今晚我吃過飯了。不去。",
    ],
    spyTrap: [
      "I was up on the roof over your heads, mending a leak. One hears a good deal from a roof, {who}.|我正在你們頭頂上補漏。{who}，人在屋頂上，能聽見不少話。",
    ],
    spyCaught: [
      "I walked in, so I'll walk down. Is there soup? There's generally soup.|我走着進來的，也走着下去。有湯沒有？一般都有湯。",
    ],
    spyCell: [
      "I've been in cells with a worse draught than this, {lord}. Ask what you like. I've nowhere to be.|比這更漏風的牢，我也住過。{lord}，想問什麼就問，我又沒別處要去。",
    ],
    spyLetter: [
      "{lord}. The east roof is mended. The spare boots are for the boy on the gate. I shall be a long way off by the time it rains.|{lord}：東邊屋頂補好了。多的那雙靴子，給守門的孩子。等下雨時，我已經走遠了。",
    ],
    allyGo: [
      "@lord:zhugeliang I went for help once, Chancellor, and came back with none. I should like to do that walk again, and do it right.|丞相，我去搬過一回救兵，空着手回來的。那條路，讓我再走一次。這回要走成。",
    ],
    allyAsk: [
      "@lord:zhugeliang I was at Maicheng, {who}. ...I'm not here about Maicheng. I only want you to know who it is that's asking.|{who}，麥城那年，我在。……今日不談麥城。只是想讓您知道，來求您的是誰。",
    ],
    allyPitch: [
      "@lord:zhugeliang There aren't many left who remember the winter when we were on one side. It was a good winter. There was a lot of smoke.|兩家並肩的那個冬天，還記得的人不多了。那是個好冬天，就是煙大了些。",
    ],
  },

  hanxuan: {
    spyAsk: [
      "Shh! Were you followed? Was I? ...{who}, somebody here is plotting against you! I don't know who! Somebody always is!|噓！有人跟着你嗎？有人跟着我嗎？……{who}，這裡有人要害你！我不知道是誰，反正總有人！",
    ],
    spyHear: [
      "Who sent you? Who knows that you're here? Who knows that they know? ...Stand in the light, {who}, and say it slowly.|誰派你來的？誰知道你在這兒？誰知道他們知道？……{who}，站到亮處來，慢慢說。",
    ],
    spyJoin: [
      "I knew that they were going to turn on me! So I'll turn first! Ha! ...Quickly! Which of them saw my face just now?|我就知道他們要對我下手！我先下手！哈！……快走！剛才是誰看見我的臉色了？",
    ],
    spyNo: [
      "This is a test! {lord} sent you, to see what I'd say! Well, it's no! Tell him how fast I said it!|這是試探！是{lord}叫你來試我的！我說不去！回去告訴{lord}，我答得有多快！",
    ],
    spyTrap: [
      "I knew that there was one! They all said, 'No, Governor, there's nobody.' There's always one! And here you are!|我就說有！他們都說「太守多慮了，沒人」。總會有一個！你看，這不就是！",
    ],
    spyCaught: [
      "You're not surprised to see me! Why is nobody surprised? ...They sold me before I left home, didn't they?|你們見了我，怎麼一個都不吃驚？為什麼？……我還沒出門，他們就把我賣了，是不是？",
    ],
    spyCell: [
      "Let me tell you who is disloyal to you here, {lord}. I've been in your town for one night, and I've counted six.|{lord}，你這裡誰有二心，我說給你聽。我才來一夜，已經數出六個了。",
    ],
  },

  xingdaorong: {
    spyAsk: [
      "IT IS I! ...Too loud? It is I. Xing Daorong. The great general! I have come here by STEALTH, {who}!|是我！……太響了？是我。上將軍邢道榮。{who}，我這可是偷偷來的！",
    ],
    spyHear: [
      "They sent for ME? Naturally! ...Is it because of the axe? Say that it's because of the axe!|請我？當然要請我！……是不是因為我這把斧子？快說，是因為斧子！",
      "@vs:zhangfei/zhaoyun You came YOURSELF? ...No, no, don't get up! I'll get up! Is that chair hard? Have my cushion!|您親自來了？……別別，您別起身！我起身！那椅子硬不硬？墊子給您！",
      "@vslord:liubei,there:zhangfei,!vs:zhangfei From Liu Bei? Has he still got that one with the voice? ...Speak freely, {who}! From over there!|劉備派你來的？那個大嗓門還在他那兒嗎？……{who}，有話儘管說！站那邊說！",
    ],
    spyJoin: [
      "I'll come over tonight, and I'll bring you the whole TOWN! Two towns! How many have you got room for?|我今夜就投過去，把整座城也獻上！兩座！你們那兒放得下幾座？",
      "@vslord:liubei Tell Liu Bei that he's got TEN THOUSAND more men! One of them's me! ...So are the rest!|告訴劉備，他今夜添了一萬兵馬！頭一個是我！……剩下的，也是我！",
    ],
    spyNo: [
      "Buy XING DAORONG? There isn't that much money in the world! ...How much were you going to say? ...No! There ISN'T!|想收買我邢道榮？天下沒有那麼多錢！……你本來打算說多少？……不行！就是沒有那麼多！",
      "@vslord:liubei Go back and say that I'm not afraid of his little cart! Or the fan! If Zhang Fei asks... then I was out!|回去說，那小車我不怕！扇子也不怕！要是張飛問起……就說我不在家！",
    ],
    spyTrap: [
      "HALT! I, Xing Daorong, have caught ten thousand spies! ...One! But look at the SIZE of the man who caught him!|站住！我邢道榮，一舉擒獲奸細一萬！……一個！可你看看，擒他的人有多大！",
    ],
    spyCaught: [
      "I wasn't HIDING! A man of my size doesn't hide! I was standing behind that curtain, on PURPOSE!|我沒躲！我這樣的個頭，用得着躲？我是堂堂正正，站在那簾子後頭的！",
    ],
    spyCell: [
      "I'll show you their camp, {lord}! I'll open you the gate! ...What else do people generally say at this point?|{lord}，他們營寨在哪兒，我說！城門，我開！……別人到這一步，一般還說些什麼？",
    ],
  },

  fengxi: {
    spyTrap: [
      "Everybody in this camp has dry lips but you, {who}. Which stream did you come by?|滿營的人嘴唇都裂了，就你不裂。{who}，你是從哪條溪邊過來的？",
    ],
  },

  zhangnan: {
    spyTrap: [
      "I told them that there'd be a spy within ten days. It's the twelfth, {who}. You might have hurried.|我跟他們說，十天之內必有奸細。{who}，今天都第十二天了。你也不早點來。",
    ],
  },

  chengji: {
    spyTrap: [
      "I have kept the rolls for thirty years, and yours is not a name I ever wrote. Kindly stand still, {who}. I shall do the same.|名冊我管了三十年，你這名字，我從沒寫過。{who}，請站着別動。我也不動。",
    ],
  },

  chenying: {
    spyHear: [
      "Shh! There was a hare on that wall! ...It's gone. This had better be worth a hare, {who}.|噓！牆上剛有隻兔子！……跑了。{who}，你要說的事，最好抵得過一隻兔子。",
    ],
    spyJoin: [
      "All right. Can I bring the fork? ...Then that's me packed.|行。叉能帶着嗎？……那我收拾好了。",
      "@there:zhaoyun Zhao Zilong's with you? I'd sooner stand behind that man than in front of him. I've thought it over for some time. Yes.|趙子龍在你們那邊？那個人，我寧可站他後頭，也別站他前頭。這事我想過好些天了。行。",
    ],
    spyNo: [
      "I would, only the hunting's so good here just now. Try me when they've all gone to ground.|我倒想去，可這陣子獵物正肥。等兔子都鑽了洞，你再來問我。",
      "@vslord:liubei You talk so softly, {who}. That's how I walk up to a hare. No, thank you.|{who}，你們劉使君的人，話都說得這麼輕。我逮兔子，腳步也是這麼輕的。不去。",
    ],
  },

  yangling: {
    spyAsk: [
      "I've left my own gate with my deputy tonight, {who}, and he has only got the spare keys. So, quickly: will you come over?|{who}，今夜我把城門交給副手，他手上只有備用鑰匙。所以長話短說：你肯不肯過來？",
    ],
    spyHear: [
      "How did you get in? I locked that. ...I locked it twice! {who}, before you say anything else, show me how.|你怎麼進來的？那門我鎖了。……我鎖了兩遍！{who}，別的先不說，做給我看看。",
    ],
    spyJoin: [
      "Right. Keys on the hook, labels facing out. ...I haven't got any keys now. Funny, how light one feels.|好。鑰匙掛回鈎上，牌子朝外。……身上沒鑰匙了。人一下子輕了，怪得很。",
    ],
    spyNo: [
      "You want me to go out? After lock-up? And who'd let me back in? No.|叫我出城？落了鎖還出城？回頭誰給我開門？不去。",
    ],
    spyTrap: [
      "Forty people came in at the gate today, and forty-one went to supper. I'll trouble you to stand up, {who}.|今日進城四十人，吃晚飯的有四十一個。{who}，勞駕站起來。",
    ],
    spyCaught: [
      "Your side door sticks. I got it open, and then it wouldn't shut behind me. You want to see to that.|你們那扇側門不靈。推開了，卻關不回去。該修修了。",
    ],
    spyCell: [
      "All my life I've been on the other side of these doors, {lord}. I will say, it's a good solid lock.|{lord}，我守了一輩子牢門，頭一回站在裡面這邊。說句公道話，這鎖真結實。",
    ],
  },

  jinxuan: {
    spyAsk: [
      "I'm to tell you that everybody wants you over there, {who}. ...I'd be glad of the company myself. That part isn't in the orders.|{who}，他們叫我說，那邊人人都盼着你去。……我自己也想有個伴。這句不是奉命說的。",
    ],
    spyHear: [
      "Somebody wants to see me? Me? ...Is it the wrong house, {who}? You can say so. I'm used to it.|有人要見我？見我？……{who}，是不是走錯門了？直說無妨，我慣了。",
      "@lord:hanxuan,vslord:liubei My secretary let you in, didn't he? He would. He never once held a door for me.|是從事放你進來的吧？準是他。他可從沒替我開過一扇門。",
    ],
    spyJoin: [
      "Over there, when I came back to the town, would they open the gate for me? ...They would? I'll fetch my seal.|到了那邊，我回城時，他們肯替我開門嗎？……肯？那我去拿印。",
    ],
    spyNo: [
      "I've told everybody that I'd never give in. If I did it now, they'd all have been right about me. No.|我跟人人都說了，決不投降。如今一降，豈不是他們都看準我了？不去。",
      "@vslord:liubei I'm a governor of the Han, and your lord says that he is a man of the Han. So why does he bring a ladder?|我是漢室的太守，你主公也說自己是漢室的人。那他帶梯子來做什麼？",
    ],
    spyTrap: [
      "I heard whispering. I always think that it's about me. ...It's only a spy? Oh, thank heaven.|我聽見有人嘀咕，總疑心是在說我。……只是個奸細？謝天謝地。",
    ],
    spyCaught: [
      "Of course. The one night in my life when I went out by my own gate, and nobody had pushed me.|果然。這輩子難得有一夜，我走出自家城門，不是被人推出去的。",
    ],
    spyCell: [
      "I have a seal of office here, {lord}. ...They took it? Did they read what it says, at least?|{lord}，我有官印為憑。……搜走了？搜走時，好歹看過上面的字沒有？",
    ],
  },

  liudu: {
    spyAsk: [
      "I do beg your pardon, {who}. I knocked, but very softly, because of the hour. I'm to ask if you would care to join us.|{who}，實在對不住。我敲過門，只是夜深了，敲得輕。我是來請教，您可願意到我們那邊去？",
    ],
    spyHear: [
      "Oh dear, and I've nothing in the house but a few pears. Do sit down, {who}. Is it about my son? What has he said now?|哎呀，家裡只剩幾個梨了。{who}請坐。是為犬子的事嗎？他又說了什麼？",
    ],
    spyJoin: [
      "I'll just leave a note, to say that I'm sorry, and where the good rice is. ...Would you mind if my son came, too?|我留張字條，賠個不是，再寫明好米放在哪兒。……犬子也一道去，您不介意吧？",
    ],
    spyNo: [
      "I'd like to say yes. I always like to say yes. That's how I know that I had better not. I'm so sorry.|我是想答應的。誰來，我都想答應。所以我才知道，這回不能。實在對不住。",
      "@with:xingdaorong,vslord:liubei General Xing says that he'll beat you all tomorrow. I doubt it, too. But it would be rude to go before he has tried.|邢將軍說，明日便能大勝你們。我也不大信。可他還沒打，我就走，未免失禮。",
    ],
    spyTrap: [
      "Forgive me. I'm afraid that you're under arrest. ...Is that how one says it? Under arrest?|得罪了。恐怕……您被捕了。是這麼說的吧？被捕了？",
    ],
    spyCaught: [
      "You're quite right. I shouldn't have come. I said so at home. Shall I hold out my hands? It's easier for you.|捉得對。我本不該來，在家就說過了。我把手伸出來吧？您綁着省事些。",
    ],
    spyCell: [
      "To come to your town, {lord}, and not bring so much as a basket for your mother! I don't know what you must think of me.|到{lord}貴地來，竟沒給老夫人帶籃果子！真不知您要怎麼看我。",
    ],
  },
};
