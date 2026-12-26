// On an errand to another house (docs/VOICES.md): the house of Sun, and the men of Shu and the south.
export default {
  sunjian: {
    allyHear: [
      "They call me the Tiger of the East River, {who}, and most lords would sooner see me caged. Why does yours want me for a friend?|人稱我江東猛虎，{who}，諸侯多半想把我關進籠子。你家主公怎麼倒要跟我做朋友？",
      "@year>=191,!vslord:yuanshu My last ally was Yuan Shu, {who}. He held back the grain, and my men starved at the front. How do I know your lord won't?|上回跟袁術結盟，他扣住糧草不發，我的弟兄在前線挨餓。{who}，你家主公會不會也來這一手？",
      "@again Your lord again, {who}? I told him no last time, and I said it loudly. What has changed since?|{who}，又是你家主公？上回我一口回絕，嗓門還不小。如今有什麼不同？",
      "@weak Your lord has few men and little land, {who}, and he wants me for an ally. I began with less. Go on, I'm listening.|{who}，你主公兵少地小，倒敢來找我結盟。我起家時還不如他。說吧，我聽着。",
      "@vslord:dongzhuo Years ago I begged my commander to behead Dong Zhuo, and he didn't dare. I'm still angry about it, {who}. Talk fast.|當年我勸上官斬了董卓，他不敢。這口氣我憋到今天。{who}，有話快講。",
      "@vslord:dongzhuo,year>=191 Dong Zhuo once offered his daughter to my son, and I threw the matchmaker out. What is he offering this time, {who}?|董卓上回要把女兒許給我兒子，媒人叫我轟了出去。{who}，這回他又拿什麼來？",
      "@vslord:yuanshao Yuan Shao loves to sit at the head of an alliance, {who}, and leaves the fighting to others. When I fight, will he come himself?|袁本初愛當盟主，打仗卻叫別人去。{who}，我上陣的時候，他肯不肯親自來？",
      "@vslord:liubei Liu Bei and I fought the Yellow Turbans together at Wan, when nobody knew our names. I liked him then, {who}. What does he want?|當年打黃巾，我和劉玄德同在宛城，那時誰也不認得我們。{who}，這人我喜歡。他要什麼？",
      "@vslord:zhangjiao I fought your Yellow Turbans at Wan, {who}, and I was first over the wall. Your people were brave. Why should we be friends now?|當年我打黃巾，頭一個登上宛城。{who}，你們的人是硬骨頭。可昔日的對頭，怎麼做盟友？",
      "@vslord:caocao,year>=191 When the lords rose against Dong Zhuo, only Cao Cao and I gave chase, {who}. For that, I'll hear you to the end. Go on.|諸侯討董卓，真肯追上去打的，只有我和曹孟德。{who}，衝着這個，我聽你說完。",
      "@vslord:lubu Ding Yuan took Lu Bu in as a son, and Lu Bu killed him. If that is how he treats a father, {who}, how will he treat an ally?|丁原收呂布作義子，死在呂布手裡。{who}，他待義父尚且如此，待盟友又會怎樣？",
      "@vslord:menghuo They say your king never admits that he is beaten, {who}. I'm the same, and I think I'd like him. What does he want from me?|聽說你們大王吃了敗仗也不認輸。{who}，這脾氣像我，我喜歡。他找我做什麼？",
    ],
    allyYes: [
      "Agreed. If anybody marches on {who}, I'll be there before the messenger has his boots off.|好，這盟我結。誰敢打{who}，報信的靴子還沒脫，我的兵就到了。",
      "Done. I don't care for fine words on silk. When {who} has to fight, I'll be there, and in front.|成。盟書寫得再漂亮也沒用。{who}要打仗，我一定到，而且打頭陣。",
      "@vslord:liubei Tell Liu Bei yes. My sons would sooner meet his two sworn brothers than the Emperor himself.|告訴玄德，成。我家那幾個小子，寧可見他兩個義弟，也不想見天子。",
      "@vslord:caocao Agreed. Cao Cao thinks fast and I ride fast. Heaven help our enemies.|成。孟德主意快，我馬快。咱們的對頭，自求多福吧。",
      "@vslord:yuanshao Very well. Let Yuan Shao have the high seat and the title. I only ask that when I charge, he follows.|行。盟主讓袁本初當，我不稀罕。只有一樣：我衝上去的時候，他得跟上。",
      "@vslord:lubu Yes. But Lu Bu rides beside me, never behind me. I want him where I can see him.|行。不過呂布得跟我並排走，不許走在我後頭。這個人，我要看得見。",
      "@vslord:zhangjiao Yes. Hunger made your Yellow Turbans, and greedy officials made the hunger. I'll march beside such men. Not behind them.|成。黃巾是餓出來的，餓他們的是貪官。這樣的隊伍，我肯並肩走，但不跟在後頭。",
      "@vslord:dongzhuo I swore to see Dong Zhuo's head on a pole. ...That must wait. Tell him yes, and tell him that I haven't forgotten.|我發過誓，要看董卓懸首示眾。……這筆帳先記着。告訴他，盟我結了，誓我沒忘。",
      "@vslord:menghuo Your king fights in front, and so do I. We shall need a wider road. Yes!|你們大王打仗走最前頭，我也是。那這路得開寬些。成！",
    ],
    allyNo: [
      "No. I fight on my own. A tiger that hunts with the pack ends up waiting for his share.|不成，我向來自己打自己的。虎跟着狼群打獵，到頭來得等狼分肉。",
      "Tell {who} that I read the whole letter. A great deal about friendship, and not a word about who fights in front. No.|告訴{who}，信我從頭讀到尾。滿紙交情，就沒提誰打頭陣。不成。",
      "@year>=191 No. I trusted an ally once, and he let my men starve. Go home by daylight. Nobody will touch you.|不成。從前我信過一個盟友，他斷了糧草，餓壞了我的弟兄。趁天亮回去，沒人動你。",
      "@vslord:dongzhuo Join hands with Dong Zhuo, who bullies the Emperor? I shan't cut your head off. Go, and go quickly!|董卓蕩覆王室，我豈肯與他聯手！吾不斬汝，汝當速去！",
      "@vslord:yuanshao,year>=191 No. Yuan Shao called me a thief over the Imperial Seal, with his hand on his sword. I sign nothing with such a man.|不成。為了傳國玉璽，袁紹按着劍指我作賊。跟這樣的人，有什麼盟好結？",
      "@vslord:lubu No. Lu Bu sold his own foster father for a horse. As his ally, I'd lie awake wondering what I would fetch.|不成。呂布為了一匹馬，賣了自己的義父。跟他結盟，我夜裡總要想，我值幾匹。",
      "@vslord:liubei No. I like Liu Bei too well. He is always in trouble, and I'd have to go back and save him every time.|不成。我太喜歡玄德了。他一出事，我非回頭去救不可，那我自己的仗還打不打？",
      "@vslord:caocao When Cao Cao explains what is good for me, I put my hand on my purse. No.|曹孟德一替人着想，我就先摸摸錢袋。不成。",
      "@vslord:zhangjiao No. At Wan I buried my own men, killed by your Yellow Turbans. I can't ask the ones who lived to call you friends.|不成。宛城一戰，我埋了多少弟兄，都死在黃巾手裡。叫活着的跟你們稱兄道弟，我開不了口。",
      "@vslord:menghuo No. It's a month's march from your king's forests to my river. My war would be over before he came. Thank him, though.|不成。從你們大王的林子到我的大江，要走一個月。等他到，仗早打完了。替我謝他。",
    ],
    allyEnd: [
      "The alliance is over. Tell {who} to arm. I don't stab a friend in the back, so I say it first, and then I'm coming.|盟約到此為止。叫{who}把甲披上。我不在背後捅人，先把話說明，然後就來。",
      "It's over with {who}. My ancestor Sun Tzu would have struck first and written after. I'd sooner write first.|跟{who}的盟，到此為止。先祖孫武說兵者詭道，該先打再說。我不幹，我先把話說了。",
      "@vslord:yuanshao Tell Yuan Shao it's over. He gave us banquet after banquet, and never once drew his sword beside me.|告訴袁本初，盟約作罷。酒宴他擺了一回又一回，刀卻從沒為我拔過一次。",
      "@vslord:dongzhuo I should never have sworn to Dong Zhuo. He wronged the whole land, and I looked away. No longer! Sharpen everything.|我本不該跟董卓立盟。他禍害天下，我竟裝作沒看見。到此為止！刀槍，全都磨上。",
      "@vslord:lubu The pact with Lu Bu is over. He turns on everybody in the end. I'd sooner say it to him than wait for him to do it to me.|跟呂布的盟，不要了。誰跟他在一起，遲早要被他反咬。與其等他，不如我先開口。",
      "@vslord:liubei Tell Liu Bei that it's over. His road and mine part here. I've never hated writing a letter so much.|告訴玄德，盟約到頭了。他走他的路，我走我的。這輩子寫信，沒有比這封更難下筆的。",
      "@vslord:caocao Write to Cao Cao that it's over. This land isn't big enough for us both. He'll arm at once. Good! I want a real fight.|給曹孟德下書，盟約作罷。這天下容不下我們兩個。他必定馬上備戰。好！我就要痛快打一場。",
    ],
    allyHurt: [
      "So {who} has broken faith with me. A tiger turns his back on a friend like that only once. Saddle my horse!|{who}竟背了盟！虎把後背交給這種朋友，也就這一回。備馬！",
      "{who} has left us, but at least I was told before I was struck. I've had worse allies. Now sound the horns.|{who}要走，好歹先說了一聲，沒從背後下手。比這更壞的盟友我都有過。好了，吹角！",
      "@with:sunce I left that border unguarded, because {who} was my ally. My eldest son warned me. He was right, and I owe him a horse.|那邊的邊境我沒設防，只因{who}是盟友。我家老大勸過我，我沒聽。是他對了，欠他一匹馬。",
      "@vslord:yuanshao Four generations of Yuans held the highest offices, and not one taught him to keep a promise. Bring my armour!|袁家四世三公，竟沒一代教過他守信。取我的甲來！",
      "@vslord:lubu What did I expect? Lu Bu has betrayed everyone who ever trusted him. This time it was my turn.|我還指望什麼？信過呂布的，個個叫他賣了。這回輪到我罷了。",
      "@vslord:dongzhuo Good! I've been ashamed ever since I swore friendship to Dong Zhuo. Now I can fight him. Which road is the shortest?|好！跟董卓立了盟，我一直沒臉見人。如今可以打他了。說，哪條路最近？",
      "@vslord:caocao Cao Cao never breaks his word without a reason. He must be afraid of us. Good. Bring the map.|曹孟德從不無故翻臉。他翻了，就是怕我們了。好，拿地圖來。",
      "@vslord:liubei Liu Bei, of all men? Then somebody has lied to him, or to me. We'll fight, but I mean to find out who it was.|連玄德也背盟？必是有人對他或對我說了謊。仗照打，那個人，我也要找出來。",
    ],
    spyLost: [
      "{who} has gone to {their}, and by night, too! If I'd been told, I'd have given a horse for the road.|{who}投{their}去了，還是夜裡偷偷走的？跟我說一聲，我還送匹馬上路。",
      "Don't give chase. {who} will lie awake for a month, listening for my horse. That is punishment enough.|別追。往後這一個月，{who}夜夜都要豎着耳朵，聽有沒有我的馬蹄聲。這就夠受了。",
      "Put {who}'s cup away. Don't break it. I want it back on this table one day, and {who} behind it.|把{who}的杯子收起來，別砸。哪天我要它回到席上，人也一起回來。",
      "@vslord:dongzhuo {who} has gone to Dong Zhuo? Of all the doors in the world! Nobody comes out of that one with clean hands.|{who}投董卓去了？天下那麼多扇門，偏走進那一扇！進去的人，誰能乾乾淨淨出來？",
      "@vs:huanggai Huang Gai? He followed me before anybody knew my name. ...Go, all of you. Leave me alone for a while.|黃公覆？我還沒闖出名號的時候，他就跟着我了。……都出去，讓我一個人待會兒。",
      "@vs:zhouyu,with:sunce Zhou Yu is my son Ce's sworn brother. ...Nobody is to tell Ce. I'll do that myself.|周瑜是策兒結義的兄弟。……誰也別去說。策兒那邊，我自己開口。",
    ],
    spyTrap: [
      "I came down to look at the horses, and I find {their}'s envoy instead. You're caught, {who}. Sit, and put your sword on the table.|我夜裡下來看馬，倒撞見{their}的人。{who}，你跑不掉了。坐下，把劍擱在桌上。",
    ],
  },

  sunce: {
    spyGo: [
      "Quietly? I can do it quietly! ...Stop laughing, {lord}. I'll have {who} here for breakfast.|悄悄地去？我會悄悄的！……{lord}，別笑。明早我帶{who}回來吃早飯。",
      "@lord:sunjian Don't wait up, Father. If I'm not back by noon, {who} and I are still wrestling over it.|父親別等門。到晌午還沒回來，就是我跟{who}還沒摔出輸贏。",
    ],
    spyAsk: [
      "Don't shout, {who}! I climbed over your wall, I've no sword, and your dog likes me. I only want to talk!|{who}，別喊！我翻牆進來的，沒帶劍，你家的狗還挺喜歡我。我就想跟你說幾句話！",
      "@vs:taishici Ziyi! Turn up the lamp, and put that halberd down. And the other one! I've only come to talk!|子義！把燈挑亮，把短戟放下。另一支也放下！今晚我可是專程來說話的！",
      "@vs:zhouyu Gongjin! It's a lovely tune, but why are you playing it for another lord? I climbed over the wall to ask you!|公瑾！曲子是好曲子，怎麼彈給別家主公聽？我翻牆進來，就為問你這一句！",
      "@vs:ganning Xingba! The whole town was asleep, but I could hear the bells on your belt. I just followed them up the stairs!|興霸！全城都睡了，就你腰上的鈴還響。我跟着鈴聲就上樓來了！",
      "@vs:sunquan Little brother! You've got thin. No, don't call anybody. I've come to take you hunting, and we're not coming back.|二弟！你瘦了。別叫人。我來帶你去打獵，去了就不回來了。",
    ],
    spyHear: [
      "You walked in past my guards? {who}, I like you already! Go on, what's the rest of it?|你就這麼從我衛兵面前走進來了？{who}，有意思！說下去，後頭呢？",
      "@there:zhouyu Did Zhou Yu send you? He wouldn't dare to come himself. He knows I'd never let him go home! Sit down and talk.|是公瑾叫你來的？他自己不敢來，來了我準不放他回去！坐，有話快說。",
      "@vs:taishici Ziyi! Is it a visit or a fight? I'm free for either. Sit down and tell me which!|子義！你這是做客，還是來打架？兩樣我都有空。坐下說，是哪一樣！",
      "@vslord:caocao,year>=197 I hear that Cao Cao calls me a lion's cub. So what does he want with me, {who}? To keep me on a chain?|聽說曹操管我叫獅兒。{who}，他派你來，是想把這頭獅子拴起來養？",
    ],
    spyPitch: [
      "Here's what I have: a fast horse, bad manners, and friends who'd die for me. I'd like you to be one. That's it!|我就這些：一匹快馬，一身壞規矩，一群肯為我死的朋友。我想多你一個。說完了！",
      "@treasure This is {item}. I nearly kept it for myself! But we want you more than we want treasure. Come and join us!|這是{item}。我差點自己留下！可比起寶貝，我們更想要你。跟我走吧！",
      "@unhappy Your lord keeps you here like a hawk tied to a perch. When did he last let you fight? Come with me, and you'll fly!|你家主公把你當架上的鷹，拴着不用。他多久沒讓你上陣了？跟我走，讓你飛個痛快！",
      "@friend We know each other, so I shan't flatter you. I'll just sit here being a nuisance until you come.|咱倆誰跟誰，好話我就免了。你不來，我就坐這兒煩你，煩到你來。",
      "@mate {friend} bet me ten jars of wine that you wouldn't come. I want that wine, and {friend} is hoping to lose!|{friend}跟我賭十罈酒，賭你不來。酒我要定了，{friend}也巴不得輸，就盼着見你。",
      "@vs:taishici Think it over tonight, Ziyi. Say that you'll come by noon tomorrow, and I'll believe you. You never break your word.|子義，你今夜好好想想。只要你說一句明日正午到，我就信。你說過的話，從沒有不算的。",
    ],
    spyJoin: [
      "Yes! Nobody else ever climbed a wall just to ask me. I like that! Come on, let's go by the roof!|好，我去！為了請我，敢翻牆進來的，你是頭一個！走，咱們從屋頂上走！",
      "@there:zhouyu Zhou Yu is with your lord? Then why are we still sitting here? You should have said so first! I'm coming!|公瑾在你們那邊？怎麼不早說！白費了半盞燈油。走走走，我這就去！",
      "@vslord:sunjian Father sent you? Is he angry? ...Shouting, or not saying a word? Quick, my boots. I'm going home!|是父親叫你來的？他生氣了？……是大吼，還是不出聲？快，靴子給我，我回家！",
    ],
    spyNo: [
      "No! My friends are all here. But have a drink first, and tell me how you got past the dogs!|不去！我的弟兄都在這裡。先喝一杯，跟我說說，你是怎麼瞞過那幾條狗的？",
      "No! When I whistle, people here come running. How could I tell them that I'd left them for a better offer?|不去！這裡的弟兄，我一聲口哨就跟着我跑。我哪有臉跟他們說，別家出的價錢更高？",
      "@with:zhouyu No! And don't look now, but Zhou Yu is behind that screen. ...Ha, you looked! I'd never go anywhere without him.|不去！別回頭，公瑾就在屏風後頭。……哈，騙你的，你回頭了吧！沒有他，我哪兒也不去。",
      "@vslord:dongzhuo,year>=191 No! Your lord wanted to marry into my family once, and my father threw his matchmaker out. Shall I show you how?|不去！當年你家主公來提親，我父親把媒人轟了出去。要不要我照樣轟你一回？",
      "@vslord:liubei They say that your lord weeps, and everybody follows him. I'd be sure to laugh in the wrong place. No!|聽說你家主公一落淚，人人都跟着他走。我去了，準在不該笑的時候笑出來。不成！",
      "@vslord:yuanshao Four generations of dukes, and I'd have to bow to every portrait! I'd die of it by the third. No!|四世三公，進門得挨個給畫像磕頭！磕到第三幅我就悶死了。不去！",
    ],
    spyTrap: [
      "A spy! Don't run! ...No, do run! I haven't chased anybody all week! I'll give you ten paces!|有細作！別跑！……算了，還是跑吧！我好幾天沒追過人了，讓你十步！",
    ],
    spyCaught: [
      "Ha! Well caught! I ought to have come on a worse horse. Nobody ever forgets that horse.|哈！捉得漂亮！早知道騎匹劣馬來。我那匹馬，誰見過都忘不了。",
    ],
    spyCell: [
      "It was my own idea, {lord}, so don't shout at your guards. They were good! One of them bites!|是我自己要來的，{lord}，別罵你的衛兵。他們有本事！有一個還咬人！",
      "@with:zhouyu Gongjin, don't look at me like that. ...{lord}, make him stop looking at me like that.|公瑾，別那樣看我。……{lord}，你叫他別那樣看我。",
    ],
    spyLetter: [
      "{lord}, I've gone. You did me no wrong, but I was born to ride, and here I only sat and waited. Don't shout at the guards!|{lord}：我走了。你沒虧待我，只是我生來要騎馬打仗，在這兒卻只能乾坐着。別罵守門的。策。",
    ],
    allyGo: [
      "I'll come home with an alliance with {who}, or else with a very good story. Can I take the fast boat?|不是帶着{who}的盟約回來，就是帶着一段好故事回來。快船借我？",
    ],
    allyAsk: [
      "Good day, {who}! I looked at your stables on the way in. Anybody who feeds horses so well ought to be our ally!|{who}，有禮了！我先去看了馬棚。馬餵得這樣好的人，該跟我們結盟！",
      "@vs:liubei Lord Liu! I have a sworn brother too, so I know what an oath is worth. I've come to swear one with you. An alliance!|劉使君！我也有個結義兄弟，知道盟誓的分量。今天來，就是想跟你也立一個。結盟如何？",
      "@vs:caocao Lord Cao! They say you make verses on horseback. I can't, so I'll just say it plainly. Let's be allies!|曹公！聽說你能在馬上作詩。我不會，只好直說了：咱們兩家結盟吧！",
      "@vs:dongzhuo,lord:sunjian My father told me to trust nothing here, not even the food. So I'll be quick. He wants an alliance. Do you?|父親囑咐過，在這兒什麼都別信，連飯也別吃。那我長話短說：他想結盟，你肯不肯？",
    ],
    allyPitch: [
      "If we fight, we both lose men, and some third fellow walks in and takes the land. I can't bear third fellows. Can you?|你我打起來，兩邊都折人馬，地盤倒便宜了第三家。我最見不得別人撿便宜。你見得？",
      "@near I could ride from my gate to yours before lunch. That's a very good neighbour or a very bad one. You pick!|從我家城門到你家城門，一頓飯前就跑到了。不是頂好的鄰居，就是頂壞的。你挑！",
      "@foe {foe}'s coming for one of us, and then the other. I'd sooner ride out and meet him. Come along! It'll be fun!|{foe}打完一個，就來打另一個。不如咱們一起迎上去。來吧，痛快得很！",
      "@strong You're thinking that we could simply take this place. We could! I'd much rather have you riding beside me.|你在想，我們要拿你這地方也拿得下。拿得下！可我寧願你騎馬走在我旁邊。",
    ],
    allyFor: [
      "Say yes to {who}! If it goes wrong, then we fight them. We were going to do that anyway!|答應{who}吧！鬧翻了，再打就是。本來不也要打嗎？",
    ],
    allyAgainst: [
      "An alliance with {who}? Say no! I've had my eye on that land for ages. How am I to take it from an ally?|跟{who}結盟？別答應！那片地我看中好久了，結了盟，我還怎麼打？",
    ],
  },

  zhouyu: {
    spyGo: [
      "Give me a small boat, my zither, and nobody's advice. I know what {who} longs to hear, and I shall play it well.|給我一葉小舟、一張琴，旁的主意就不必了。{who}愛聽什麼，我心裡有數。",
    ],
    spyAsk: [
      "Your guards change at midnight, {who}, and for a moment nobody watches the gate. I walked in. May I tell you why?|{who}，你城裡半夜換崗，城門有片刻沒人看，我就是那時進來的。容我說說來意？",
      "@vs:sunce Bofu. I have crossed two rivers and a ditch, and there is mud on this robe. You are going to hear me out.|伯符。我過了兩條江、一道溝，這件袍子都濺了泥。你總得聽我說完。",
      "@vs:zhugeliang Put the water on, Kongming. You knew three days ago that I would come, so let us neither of us look surprised.|孔明，煮水吧。我要來，你三日前就算到了。你我都不必裝作吃驚。",
      "@vs:huanggai Gongfu, they have given you the seat by the door, like a servant. With us, you would sit beside our lord. I came to say so.|公覆，他們竟讓你坐在門邊，像個下人。換了我們，必請你上座。我來，就為說這個。",
    ],
    spyHear: [
      "You have come a hard road over rivers and lakes, {who}. Has your lord sent you to talk me round?|{who}良苦，遠涉江湖，莫非是替你家主公作說客來了？",
      "Sit. I shall play the zither while you talk, so that the guard outside hears nothing else. What does your lord want?|坐。我撫琴，你說話，門外的衛兵就聽不見了。說吧，你家主公要什麼？",
      "@vs:zhugeliang Kongming. Only you would bring a fan to climb a wall. Go on. I am listening to whatever you leave out.|孔明。夜裡翻牆還帶扇子的，也只有你。說吧，你沒說出口的那些，我也聽着。",
      "@there:xiaoqiao How is my wife? ...No, give me your lord's message first, {who}. I should not hear a word of it afterwards.|內子可好？……不，{who}，先說你主公的話。聽了她的消息，別的我就聽不進了。",
      "@vslord:caocao Cao Cao collects talented men as others collect fine zithers, {who}. Does he play them, or only hang them on the wall?|曹孟德收羅人才，像旁人收羅名琴。{who}，他是真彈，還是掛在牆上？",
    ],
    spyPitch: [
      "Your lord has many officers, {who}, and does not know what he has in you. Mine does, and that is why I am here.|你家主公手下人多，卻不知道你的分量。{who}，我家主公知道，所以派我來。",
      "@unhappy You give them good advice, and nobody listens. It is like playing the zither to an ox. My lord would listen.|你出的主意，他們一句也聽不進，真是對牛彈琴。我家主公聽得懂，跟我走吧。",
      "@treasure This is {item}, and it is yours. My lord asked what you would like best. Has your own lord ever asked?|這是{item}，送給你。我家主公問過你喜歡什麼，才選的它。你自己的主公，可曾問過一句？",
      "@great To meet one lord who knows your mind is the luck of a lifetime. I have met mine. It seems selfish not to share him.|大丈夫一生遇一位知己之主，便是大幸。我遇上了，不敢獨享。",
      "@mate {friend} asks after you at every banquet. I am tired of the refrain. Do come and answer it yourself.|每回宴上，{friend}都問起你。這一句我都聽熟了。你自己來應吧。",
      "@vs:sunce We swore to share whatever we had, Bofu. We were boys, but I meant it. Now we serve two houses. Come over to mine.|伯符，當年說好有無通共。那時年少，我卻是當真的。如今你我各事一主，算什麼？跟我走。",
    ],
    spyJoin: [
      "Yes. Your lord understands what I could do, and here nobody ever has. I shall bring my zither and nothing else.|好，我去。我有多少本事，你家主公懂，這裡沒人懂。旁的都不帶，只帶這張琴。",
      "@there:sunce Sun Ce is my sworn brother, and there has been a river between us for too long. Say no more. I am coming.|孫伯符是我結義的兄長，我們隔着一條江，隔得太久了。不必多說，我去。",
      "@vslord:sunjian Sun Jian's eldest son was my first friend, and I gave that family my own house to live in. Of course I shall come.|孫家長子是我頭一個朋友，當年我把自家宅子讓給他們住。孫將軍相召，我自然去。",
    ],
    spyNo: [
      "No. The greatest talkers of old could rise from the grave and not move me. You did well, {who}, but I know whom I serve.|不去。便是蘇秦、張儀復生，也說不動我。{who}，你說得不錯，可我知道自己事奉的是誰。",
      "@lord:sunjian No. In name Sun Jian is my lord. In my heart his family is my own flesh and blood. Nobody can buy that.|不去。外託君臣之義，內結骨肉之恩，我與孫家便是如此。這樣的情分，誰也買不走。",
      "@there:zhugeliang No. You have Zhuge Liang already. I should lie awake each night, wondering which of us two was the cleverer.|不去。你們那邊已有諸葛亮。與他同席，我夜夜都要睡不着，想着究竟誰高誰低。",
      "@vslord:caocao No. Whatever Cao Cao offers me, he will want me on my knees for it. I would sooner burn his ships. Good night.|不去。曹操許我什麼，都要我先跪下來接。我寧可放把火，燒了他的船。請回。",
      "@with:xiaoqiao No. Finish your wine, and I'll have you seen out. My wife is behind the door, and I'd never hear the end of it.|不去。喝完這杯，我叫人送你出城。內子就在門後聽着，我若答應，這輩子別想耳根清靜。",
    ],
    spyTrap: [
      "You are dressed as a pedlar, {who}, but when I played a wrong note, you turned your head. No pedlar has such ears. Guards!|{who}，你扮成貨郎，可我彈錯一個音，你就回頭了。貨郎沒有這樣的耳朵。來人！",
      "@vslord:liubei,there:zhugeliang You are caught, {who}. Was this Zhuge Liang's plan, or your own? ...His. I thought so. Tell him that I saw through it.|{who}，你走不脫了。這是孔明的主意，還是你的？……是他的。這手筆，我一看就認得。",
    ],
    spyCaught: [
      "I counted every patrol, and one of them came early. You have me. ...My compliments. Mind the sleeve, please.|你的巡哨我都數過，沒料到有一隊來早了。……我認輸，佩服。當心我的袖子。",
    ],
    spyCell: [
      "You will find no letter on me, {lord}. It is all in my head, and there it stays. Now, may I see where I am to sleep?|{lord}，我身上搜不出書信。話都記在心裡，問也問不出來。不如先帶我看看，今夜睡哪兒？",
    ],
    spyLetter: [
      "{lord}, I have gone to a lord who hears me. The plans of your walls are in the left drawer, complete. I bear you no ill will.|{lord}：瑜已另投知己之主。城防圖在左邊抽屜，一筆不缺。瑜非負氣而去，望勿誤會。",
    ],
    allyGo: [
      "An alliance with {who}? Leave it to me. I shall let {who} do the talking, and say yes to whatever suits us.|去跟{who}結盟？交給我。我先讓{who}開口，哪句合我們的意，我就應哪句。",
    ],
    allyAsk: [
      "What a fine hall, {who}. Music would sound well in it, and so would an oath. My lord proposes an alliance.|{who}，好一座廳堂，撫琴必定動聽，立誓也是。我家主公有意結盟，特命在下前來。",
      "@vs:caocao Lord Cao, you and I both know how to burn a camp. I propose that we never burn each other's. My lord offers an alliance.|曹公，你我都是用火的行家。在下此來，是想兩家結盟，免得哪天燒到彼此頭上。",
      "@vs:liubei Lord Liu, your officers have been counting my guards since I landed. They may stop. I have come for an alliance, not a fight.|劉使君，我一上岸，貴部就在數我的衛兵。不必數了，我是來結盟的，不是來打仗的。",
    ],
    allyPitch: [
      "We need not like each other. Two zithers out of tune can still drown out a third. Together, nobody will dare to attack us.|兩家未必合得來。可兩張琴一齊響，總壓得過第三張。你我聯手，便沒人敢來犯。",
      "@foe {foe} has numbers, and he has one weakness: nobody has ever made him look two ways at once.|{foe}兵多勢大，只有一樣短處：從來沒人逼着他，同時看兩邊。",
      "@near We share a border. Each time your drums sound the alarm, ours must too, and nobody sleeps. An alliance would end it.|兩家接壤，你那邊一擂鼓，我這邊就得起來應，將士都睡不安穩。結了盟，大家睡個好覺。",
      "@treasure My lord sends {item} first, as a prelude. The rest is better: his troops at your side whenever you need them.|我家主公先送上{item}，權當序曲。後頭還有更好的：你若有難，他的兵馬隨時來援。",
    ],
    allyFor: [
      "Accept. {who} may be our rival one day, but not yet. Until then, we are both safer as friends.|應下吧。{who}日後或許是對手，眼下還不是。在那之前，兩家做朋友，彼此都安穩。",
    ],
    allyAgainst: [
      "Decline. {who}'s letter says what we must give, and never says what we shall get. I notice what is left out.|回絕吧。{who}信上寫了要我們出什麼，卻沒寫我們能得什麼。沒寫的，才是要緊的。",
      "@vslord:liubei Liu Bei is a dragon in a pond. Give him cloud and rain, and the pond will not hold him long. Refuse.|劉備梟雄也。蛟龍得雲雨，終非池中物。這盟不可結。",
    ],
  },

  xiaoqiao: {
    spyGo: [
      "I'll go and win over {who}, {lord}. Nobody ever suspects me. They think I've come about the flowers! It's a little bit rude.|我去勸{who}過來，{lord}。從來沒人疑心我，都當我是來賞花的。真好用，也真有點氣人。",
    ],
    spyAsk: [
      "Hello, {who}! I told your guard that I'd lost a duck, and he's out looking for it. We can talk until he finds one.|{who}，你好呀！我跟衛兵說丟了隻鴨子，他正找着呢。他找着之前，咱們有話快說。",
      "@vs:daqiao Sister! Don't scream, it's only me. You're thinner. Don't they feed you here? Move over, I've something to tell you.|姐姐！別叫，是我。你瘦了。這邊不給你吃飯嗎？坐過去些，我有話跟你說。",
      "@vs:zhouyu Gongjin, there's something out of tune in this house, and it's you. You oughtn't to be here. I've come to say so.|公瑾，這屋裡有個音不對。就是你，你不該在這兒。我是專程來告訴你的。",
      "@vs:zhangfei General Zhang, please, please don't roar. I've only just got in, and I'm really not supposed to be here.|張將軍，求您千萬別吼。我才剛溜進來，我是真不該在這兒的。",
    ],
    spyHear: [
      "Oh! I thought you were the cat. ...You may stay, {who}, but tell me what you want, and why there are leaves in your hair.|呀！我還當是貓。……{who}，留下可以，先說說你來做什麼，頭上又怎麼有樹葉。",
      "@there:daqiao You come from my sister's side! Did she tell you to make me eat more and be careful? She always does. Go on, {who}.|你是從我姐姐那邊來的！她準囑咐了你，叫我多吃飯、多小心。她老這樣。{who}，說吧。",
      "@there:zhouyu Did my husband send you? Then there's something that he told you not to tell me. Start with that, please.|我夫君叫你來的？那他一定有什麼囑咐你別告訴我。就從那個說起吧。",
      "@vslord:caocao,year>=208 Did Cao Cao send for me, or for my sister too? He always says 'the two Qiaos', as if we were a pair of vases.|曹公是請我，還是連我姐姐也請？他老說「二喬」，好像我們是一對花瓶。",
    ],
    spyPitch: [
      "On our side, we laugh at supper. That's my whole reason, I'm afraid. But when did anybody last laugh in this house?|我們那邊，吃晚飯時大家有說有笑。我的道理就這一條。可你這兒，多久沒人笑過了？",
      "@unhappy You're unhappy here. I saw it as soon as I came in, and your lord hasn't seen it in all this time. Do come with me.|你在這兒不開心。我一進門就看出來了，你家主公這麼久都沒看出來。跟我走吧。",
      "@mate {friend} drew me the map to your door. There's a blot on it, and I think it's a tear. You're missed. Please come!|{friend}給我畫了張圖，好找你的門。上頭有個印子，我看是眼淚。人家想你呢，你就來吧！",
      "@gold This is terribly heavy, so please say that you'll take it. I'd have brought cakes, but they told me that gold is politer.|這個好沉，你快說你肯收。換我就送糕點，可他們說，還是金子體面些。",
      "@virtue My lord is kind. He lets everybody drink at his own well, even the prisoners. Wouldn't you like to serve somebody like that?|我家主公心腸好。他自家的井誰都能喝，連犯人也能。這樣的主公，你不想跟着嗎？",
    ],
    spyJoin: [
      "All right, I'll come. Nobody ever asked me what I wanted before. I'll leave the lamp lit, so that they don't worry till morning.|好吧，我跟你走。從來沒人問過我想要什麼，你是頭一個。燈就點着，省得他們夜裡着急。",
      "@there:zhouyu My husband is with you! I had my shoes on before you'd finished saying so. Quick, before I cry. It makes my nose go red.|我夫君在你們那兒呀！你話沒說完，我鞋都穿好了。快走，趁我還沒哭，哭了鼻子會紅。",
      "@there:daqiao Where my sister is, that's home. This was only a very long visit. I'll thank the cook, and then we'll go.|姐姐在哪兒，哪兒就是家。這裡嘛，算是做客做久了。我去謝一聲廚子就走。",
    ],
    spyNo: [
      "No, thank you. I've only just taught this town to say good morning. I can't leave it half done.|不了，謝謝你。我才剛教會這城裡的人互道早安，哪能教一半就走。",
      "I'm happy here, so it's no. But you did climb all that way! Go left at the jasmine. If you go right, that's the guardhouse.|我在這兒過得好，不去。不過難為你爬這麼高。出去在茉莉花那兒往左，往右就是衛兵房了。",
      "@with:zhouyu No. My husband's in the next room, tuning his zither. He hears everything, except when he's called to supper.|不去。我夫君就在隔壁調琴。除了叫他吃飯，他什麼都聽得見。",
      "@with:daqiao No! If I went, my sister would get the big room. I couldn't allow that. Good night!|不去！我一走，那間大屋子就歸姐姐了。那可不行。慢走！",
      "@vslord:dongzhuo No. I've heard about your lord's palace. Girls go in, and they never come out again. Look, I'm not even smiling.|不去。你家主公那府第我聽說過，姑娘家進去了，就再沒出來。你看，我都不笑了。",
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
      "Dear {lord}, I've gone where I think I'll be happier. The cat is yours now. She likes the blue cushion. I did cry a little.|{lord}：我去一個會讓我開心的地方了。貓歸你，牠愛睡那個藍墊子。走的時候，我還是哭了。",
    ],
    allyGo: [
      "I'm to be charming to {who}, and I'm not to touch anything. I can do the first one all day long, {lord}.|要討{who}喜歡，還不許亂碰東西。{lord}，頭一樣，我能做一整天。",
    ],
    allyAsk: [
      "Good morning, {who}! This letter is about an alliance, and these are peaches. Please read the letter first. The peaches always win.|{who}早安！這封信是談結盟的，這籃是桃子。請先看信，不然大家光顧着吃桃子了。",
      "@vs:lubu General Lu, is it true that the horse has his own cook? ...I beg your pardon. An alliance! I came about an alliance.|呂將軍，聽說赤兔馬有自己的廚子，是真的嗎？……對不住，說正事：我是來談結盟的。",
      "@vs:caocao,year>=208 Good morning, Lord Cao. I'm the younger of the two Qiaos. I've come about an alliance, and not about your poem!|曹公早安，我是二喬裡小的那個，您詩裡寫過的。今天我來談結盟，不談詩！",
    ],
    allyPitch: [
      "Our friends get asked to dinner. Our enemies get asked to surrender. I've been to both, and the dinners are much nicer.|做朋友，我們請吃飯；做敵人，我們請投降。兩樣我都見過，吃飯有意思多了。",
      "@near The children on the border throw stones at each other, and then they share their lunch. They're well ahead of us.|邊境上兩家的孩子，先扔石頭，後來就分着吃乾糧。他們比咱們有出息多了。",
      "@foe {foe} frightens me. I expect that he frightens you, too, only it's awkward to say so. Frightened people can hold hands.|我怕{foe}。您大概也怕，只是不好意思說。害怕的人，可以手牽着手呀。",
      "@gold The gold is from my lord, and the ribbon is from me. He means to be a good ally, and I mean to come and visit!|金子是我家主公送的，絲帶是我繫的。主公真心想跟您結盟，我呢，真心想常來玩。",
    ],
    allyFor: [
      "Look, in the letter {who} crossed out 'require' and wrote 'ask'. I'd say yes to somebody who does that.|您看這信，{who}把「要」字塗掉，改成了「請」。肯這樣改的人，我就答應他。",
    ],
    allyAgainst: [
      "It's a lovely letter. But the envoy who read it out kept looking at the door. I don't trust it. I'd say no, {lord}.|信寫得真好。可那位使者唸着唸着，老往門口看。{lord}，我信不過，還是別答應吧。",
    ],
  },

  sunquan: {
    spyGo: [
      "I asked three people how to talk to {who}, and got three answers. I think I had better listen to {who} instead.|怎麼跟{who}開口，我問了三個人，三個說法。到時候，我還是先聽{who}說吧。",
    ],
    spyAsk: [
      "Don't get up, {who}. Yes, my eyes are blue, and people always stare. Look as long as you like, and then hear what I came to say.|{who}，不必起身。我這雙碧眼，頭一回見的人都要看。儘管看，看完了，聽我說幾句話。",
      "@vs:zhoutai Youping. You still sleep facing the door. I came in on that side on purpose, so that you'd see who it was.|幼平，你還是朝着門睡。我特意從這邊進來，好叫你看清是我。",
      "@vs:lumeng Ziming, you have a book open. Good. Finish the page, I'll wait. Then let us talk about whom you ought to serve.|子明，案上攤着書呢。好，先讀完這一頁，我等。讀完了，咱們談談你往後跟誰。",
      "@vs:sunshangxiang Little sister. I did knock. Would you tell your maids to put their swords away? Say that I'm family.|小妹，我敲過門的。叫你的侍女把刀收起來好不好？就說是自家人。",
      "@vs:zhouyu Gongjin. My brother always told me: when there's trouble outside the house, ask Gongjin. Now you are outside it. I've come to ask you home.|公瑾，兄長總說，外事不決，便問公瑾。如今你自己倒在外頭，我只好來請你回家。",
    ],
    spyHear: [
      "Speak slowly, {who}, and I'll think before I answer. My father and my brother never did. Somebody in the family has to.|{who}，慢慢說，我想好了才答。我父親和兄長都是急性子，家裡總得有個人慢一點。",
      "@there:sunshangxiang Did my sister send me a letter? No? Then she's cross with me, and in good health. Go on, {who}.|舍妹託你帶信沒有？沒有？那就是還在生我的氣，身子也好。{who}，往下說。",
      "@there:sunce Is my brother looking after himself? ...No, that was a silly question. Sit down, {who}. Tell me the rest.|家兄可知道保重？……不會的，算我多問。{who}，坐下說吧。",
      "@vslord:liubei,year>=210 Liu Bei is my brother-in-law, and he still owes me Jing Province, {who}. Are you here to give it back, or to borrow more?|{who}，妹夫借了我的荊州，至今沒還。這回夜裡遣你來，是要還，還是又要借？",
      "@vslord:caocao,year>=208 Cao Cao once wrote that he'd bring eight hundred thousand men, and go hunting with me. Tonight he has sent only you, {who}. Go on.|你主公曾來信，說要領八十萬大軍與我會獵。{who}，今夜只來了你一個。說吧。",
    ],
    spyPitch: [
      "{lord} asks his people what they think before he decides. When did your lord last ask you? That's all I came to say.|{lord}拿主意之前，總要先問問底下人。你家主公，上回問你是什麼時候？我要說的就是這個。",
      "@grudge Your lord wronged you, and you've had to swallow it. I was a younger brother, I know the look. Come to us, and say it aloud.|你家主公虧待過你，這口氣你嚥了很久。我做慣弟弟，看得出來。到我們那邊，儘可大聲說出來。",
      "@great {lord} isn't the loudest of them. But when he is wrong, he says so. How many lords have you seen do that?|天下諸侯，{lord}未必最響亮。可他錯了，自己肯認。這樣的主公，你見過幾個？",
      "@debt You owe {lord} your life, and he has never spoken of it. I do, because I want you to remember what sort of man he is.|你這條命是{lord}留下的，他從不提起。我提一句，只盼你記得，他是怎樣的人。",
      "@treasure This is {item}, from {lord}. I had a fine speech ready, but it's simple enough. He wants you, and he hasn't counted the cost.|這是{item}，{lord}送你的。我本備了一大篇話，其實簡單得很：他想要你，花多少都捨得。",
      "@vs:zhoutai,year>=197 Youping, you once took twelve wounds to save my life, and I had nothing to give you for it. Now I have. Come with me.|幼平，當年你為救我，身中十二槍，我什麼也給不了你。如今給得起了。跟我走吧。",
    ],
    spyJoin: [
      "Yes. While you talked, I looked for one good reason to stay, and I couldn't find it. Let us go before I look again.|好。你說話時，我一直在找一個留下的理由，找來找去，一個也沒有。走吧，免得我又猶豫。",
      "@vslord:sunjian Tell my father that I'm coming home. ...No, don't. He'd ride out to meet us, all by himself, in the dark.|回去告訴父親，我這就回家。……別，先別說。他準會摸黑一個人衝出來接。",
      "@there:sunce My brother would have said yes before you'd shut the door. I took longer. It is the same yes.|換作家兄，你門還沒關，他就答應了。我慢一些。答應是一樣的。",
    ],
    spyNo: [
      "You argue well. So well that I had better stop listening. My answer is no, and it will still be no by daylight.|你說得有理，再聽下去我怕要動心。所以就到這裡。不去，天亮了也還是不去。",
      "People think that I'm silent because I can't decide. Sometimes I am only waiting for a guest to leave. No, {who}.|人家當我久久不答，是拿不定主意。有時候，我只是在等客人告辭。{who}，我不去。",
      "@year>=208 When they told me to kneel to Cao Cao, I cut the corner off my desk, and said that the next to speak would lose his head. No, {who}.|當年有人勸我降曹，我一刀砍下桌案一角，說誰敢再提，與此案同。{who}，我不去。",
      "@vslord:caocao,year>=213 No. Cao Cao once said that he wished for a son like me. Tell him that sons are born. One can't send out for them at night.|不去。曹操說過，生子當如孫仲謀。告訴他，兒子是生出來的，不是夜裡派人請來的。",
      "@with:sunce My brother would laugh, and forgive me, and never take me hunting again. I could bear the first two. No.|家兄會大笑，會原諒我，只是再也不帶我打獵了。前兩樣我還受得住。不去。",
      "@vslord:dongzhuo No. My father said that Dong Zhuo deserved to lose his head, and my father was seldom wrong about people. Good night, {who}.|不去。家父說過，董卓該殺。家父看人，很少看錯。{who}，請回吧。",
    ],
    spyTrap: [
      "You're no merchant, {who}. Everybody told me that you were, so I asked them one at a time. The cook wasn't sure, and I believe the cook.|{who}，你不是商人。人人都說你是，我就一個個單獨再問，只有廚子說不準。我信廚子。",
      "@vslord:liubei,year>=210 You're caught, {who}. My brother-in-law's people usually come in by the front door, and borrow something. Why the window?|{who}，你走不了了。我那妹夫的人，向來走大門進來借東西，你怎麼改走窗子？",
    ],
    spyCaught: [
      "I ought to have waited another night. I never hurry, and the one time I did, you caught me. ...I shan't run.|該再等一夜的。我從來不急，偏偏急了這一回，就落在你們手裡。……我不跑，走吧。",
    ],
    spyCell: [
      "They'd have sent somebody else, {lord}. I asked to come. I don't like to hear about a thing that I haven't seen.|本來要派旁人的，{lord}，是我自己要來。沒親眼見過的事，我不愛只聽人說。",
    ],
    spyLetter: [
      "{lord}, I have written this four times. The long ones were kinder. This one is true: I am of no more use here.|{lord}：這封信我寫了四遍。長的那幾封，話好聽些。這封是實話：權留在此，已無益處。",
    ],
    allyGo: [
      "{who} won't like to hear the word 'alliance'. I shall let the shouting last for two cups of wine, and then begin to talk.|一提結盟，{who}準要發脾氣。我先聽着，等兩杯酒過後，再慢慢說。",
    ],
    allyAsk: [
      "We argued about this alliance at home for a month, {who}. That is why I come late, and why I mean every word of it.|結盟這件事，我們自家先爭了一個月，{who}。所以我來得晚，可一來，便是真心。",
      "@vs:caocao Lord Cao, we could fight over one river till we are old men, and leave the war to our sons. I'd rather be allies now.|曹公，你我為一條江，可以打到兩個人都老了，再留給兒子接着打。我寧可現在就結盟。",
      "@vs:liubei Lord Liu, you have sold mats, and my forefathers sold melons. Two such houses can surely agree on an alliance.|劉使君，您賣過蓆，我家先人賣過瓜。兩戶做過小買賣的人家，一樁盟約總談得攏。",
    ],
    allyPitch: [
      "You needn't trust me. Only trust that I have counted what a war with you would cost, and that I hate to waste things.|你不必信我的為人。只請信我算過，跟你打一仗要花多少。我這人，捨不得。",
      "@old Our two houses were friends once. I'd like my children to hear how we made it up again, and not how we fought.|你我兩家本是舊交。我想講給孩子聽的，是兩家怎樣和好，不是怎樣打起來的。",
      "@foe {foe} sleeps well, because you and I lie awake watching each other. Let us take turns, and give him the bad nights.|你我整夜互相盯着，{foe}才睡得安穩。不如你我輪着睡，叫他睜眼到天亮。",
      "@strong Yes, we are the stronger. We might have sent an army. We sent me with a letter, because we'd sooner have you for a friend.|不錯，我們兵多。本來可以派大軍來，卻派了我帶着書信來，因為我們寧願多一個朋友。",
    ],
    allyFor: [
      "I let them argue till midnight, {lord}. However we count it, a war with {who} costs us more than a friendship. Accept.|{lord}，我讓大家爭到半夜。怎麼算，跟{who}打仗都比結盟吃虧。應了吧。",
    ],
    allyAgainst: [
      "{who} is in a hurry. When somebody comes to my door at a run, I like to ask what is behind them before I open it.|{who}催得急。人家跑着來敲門，我總要先問問，後頭追着什麼，再決定開不開。",
    ],
    allyHear: [
      "@ruler,vslord:caocao I asked for Guan Yu's daughter for my son, and he called my son a dog's child. That is why I'm willing to hear you, {who}.|孤替兒子求親，關羽竟說，虎女安肯嫁犬子。所以你的話，孤願意聽。{who}，請講。",
      "@ruler,vslord:caocao Your lord once threatened to come hunting in my land, {who}. Now he asks me to hunt beside him. And whom are we to hunt?|{who}，你主公當年來信，說要與孤會獵於吳。如今又要與孤並肩打獵。這回，獵的是誰？",
      "@ruler,vslord:caocao Guan Yu is sworn brother to my own brother-in-law, {who}, and he holds a province of mine. I've borne it so far. Why strike now?|關羽是孤妹夫的義弟，又佔着孤的荊州。孤忍到了今天。{who}，憑什麼要現在動手？",
      "@ruler,vs:simayi They tell me that you once took to your bed for years, to keep out of office, Sima Yi. You look well. Whose idea was this?|仲達，聽說你當年為了不做官，在床上裝病好些年。今日氣色倒好。這趟差事，是誰的主意？",
      "@ruler,vs:caopi Your father has generals enough, Zihuan, and he sends a son. Is that to honour me, or are you to count my guards?|子桓，令尊帳下多的是大將，偏派兒子來。這是看重孤，還是叫你來數數孤的衛兵？",
      "@ruler,vslord:zhugeliang The last envoy from Zhuge Liang walked past a cauldron of boiling oil to reach me, and never looked at it. Are you as brave, {who}?|上回丞相派來的使者，殿前擺着滾油鼎，他看也不看就走過來。{who}，你也有這樣的膽量嗎？",
      "@ruler,vslord:zhugeliang Say that together we destroy Wei, {who}. There can't be two suns in one sky. What does your Chancellor mean to do with me then?|若是真滅了魏呢？天無二日。{who}，你說實話：到那時，你家丞相打算拿孤怎麼辦？",
      "@ruler,vslord:zhugeliang Zhuge Liang's own brother serves me, and has never once spoken for him in this hall. Should that comfort me, {who}, or warn me?|丞相的兄長在孤這裡多年，從沒替弟弟說過一句話。{who}，孤是該放心，還是該當心？",
    ],
    allyYes: [
      "@ruler,vslord:caocao Agreed, but keep it secret. If Guan Yu hears of it, he'll come back from Fan Castle. I want Jing Province while he's away.|成，但務必機密。關羽若聽見風聲，就會從樊城回兵。孤要趁他不在，取他的荊州。",
      "@ruler,vslord:caocao Agreed. Jing Province comes to me, and so does Guan Yu, who insulted my son. You may keep Fan Castle. Write that down.|成。荊州歸孤，罵孤兒子是犬子的關羽，也歸孤。樊城你們留着。就照這樣寫。",
      "@ruler,vslord:caocao Tell {who} yes. My father and my brother would never have struck an ally from behind. I know that. ...Tell him yes.|回覆{who}：成。從背後打盟友的事，換作父兄，必不肯做。孤知道。……回覆他：成。",
      "@ruler,vslord:zhugeliang Tell {who} yes. I shall attack Wei at Hefei. I've been beaten there every time so far, but then I never had help before.|告訴{who}：成。合肥那邊交給孤。孤在合肥回回吃虧，不過從前可沒人幫忙。",
      "@ruler,vslord:zhugeliang Yes. Each of our houses has killed men of the other's. If {who} will forget it, so will I. The real enemy is Wei.|成。你我兩家都死過人，都記着帳。{who}肯一筆勾銷，孤也肯。真正的對頭，是魏。",
      "@ruler,vslord:zhugeliang Agreed. {who} marches from the west, and I come up the river from the east. Let Wei grow a second head to watch us both.|一言為定。{who}從西邊出山，孤從東邊過江，叫魏國多長個腦袋來顧兩頭。",
    ],
    allyNo: [
      "@ruler,vslord:caocao No. If I help to destroy Guan Yu, nobody is left standing between me and {who}. And then it will be my turn.|不成。孤幫着除掉關羽，孤與{who}之間就再沒人擋着了。下一個，便輪到孤。",
      "@ruler,vslord:caocao Liu Bei owes me a province, and Guan Yu owes me an apology. I shall collect them both by myself. No.|劉備欠孤一州，關羽欠孤一句賠禮。兩筆帳，孤自己去收。不必聯手。",
      "@ruler,vslord:caocao No. At Red Cliffs I fought beside Liu Bei, and burned your fleet. I'm angry with him now, but not angry enough to join you.|不成。赤壁那年，孤與劉備並肩，燒的是你們的船。孤如今氣他是真，還沒氣到跟你們聯手。",
      "@ruler,vslord:zhugeliang No. {who} is safe behind the mountains, and I am safe behind my river. I'm not marching for anybody this year.|不成。{who}有崇山，孤有大江，各守各的，睡得正好。今年，孤不為誰出兵。",
      "@ruler,vslord:zhugeliang No. My generals have marched for me since I was nineteen, and I've promised them a winter at home. Tell {who} that I'm sorry.|不成。孤十九歲掌事，諸將替孤奔波到如今。這一冬，孤許他們在家過。替孤向{who}道個歉。",
      "@ruler,vslord:zhugeliang No. There's nobody living whom I admire more than {who}. So much, that I'm sure he can beat Wei without me.|不成。當世之人，孤最敬{who}。敬到覺得，伐魏這件事，他一個人就辦得了。",
    ],
  },

  lumeng: {
    spyGo: [
      "My mother asks why I run into danger. I tell her: nobody gets a tiger's cub without going into the den. I'll bring {who} back.|我娘常問，何苦往險地裡鑽。我說：不探虎穴，安得虎子。今夜，我去把{who}帶回來。",
      "@lord:sunquan You told me to read, my lord, so I've read what Sun Tzu says about spies. Now I'll try it on {who}.|主公叫我讀書，《孫子》論用間那一篇，我讀熟了。今夜就拿{who}試一試。",
    ],
    spyAsk: [
      "Forgive the smell, {who}. I came through the gate as a fish seller, because nobody looks twice at one. I want to talk to you.|{who}，氣味包涵。我扮成挑魚的混進城，賣魚的沒人會多看一眼。我來，是想跟你說幾句話。",
      "@vs:guanyu You read with your back to the door, General. I've stood here for a whole page of it. May I say something?|關將軍讀書，背對着門。我站在這裡，看你翻過一頁了。可否容我說句話？",
      "@vs:luxun Boyan. You're not even surprised. How long have you known that I was in the garden?|伯言，你一點也不吃驚。我在院裡站了多久，你早數着了吧？",
      "@vs:zhuguang,lord:sunquan You've laid out good rice fields here, Zhu Guang. I wanted to see them before an army has to walk over them.|朱光，你這片稻田開得好。趁大軍還沒踩過去，我先來看看。",
      "@vs:zhangliao,lord:sunquan,year>=215 General Zhang, in our villages your name will stop a child from crying. I've come to see what it is they're afraid of.|張將軍，我們那邊小兒夜哭，一提你的名字就不哭了。我來看看，孩子們怕的究竟是什麼。",
    ],
    spyHear: [
      "Shut the door, {who}. My books say that a guest who comes after dark wants what can't be asked for by day. So what is it?|把門帶上。{who}，書上說，夜裡來的客人，求的都是白天不好開口的事。你求什麼？",
      "@vs:luxun Boyan. You don't go anywhere for nothing by day, let alone by night. Well?|伯言。你白天都不白走一趟，何況夜裡。說吧？",
      "@there:sunquan How is Sun Quan? Does he make you all read, too? ...A page a night? That's how it started with me. Go on, {who}.|孫仲謀還好嗎？也逼着你們讀書了？……一夜一頁？我當初也是這樣開頭的。{who}，說吧。",
      "@there:zhouyu Zhou Yu knows that you're here? Then he has thought of what I'd say. Do tell me. It would save time.|周瑜知道你來？那我會怎麼答，他必定早料到了。不如你告訴我，省些工夫。",
    ],
    spyPitch: [
      "I joined up half starved, with a borrowed sword. Where I am, nobody brings it up. They only ask what I can do next.|我投軍時餓着肚子，刀還是借的。我們那邊沒人提這個，只問我下一步能做什麼。",
      "@unhappy They made up their minds about you here long ago, and never looked again. I know how that is. Come where they do.|這裡的人，早就看定了你是什麼樣，再沒看第二眼。這滋味我知道。到肯刮目相看的地方來吧。",
      "@gold This is gold. People who say that money doesn't matter never had to feed soldiers on credit. I have. Take it.|這是金子。說錢財無用的人，都沒替手下賒過軍糧。我賒過。收下吧。",
      "@fall Your lord has one town left. I've read enough history to know how that ends, and it never names the ones who stayed. Come away.|你家主公只剩這一座城了。這樣的事，史書上多得是，守到最後的人，連名字都沒記。走吧。",
      "@mate {friend} lent me a book for the road, and said to give it to you. You can only return it in person. That's the trick.|{friend}借我一卷書路上讀，叫我轉交給你。只是這書，得你親自去還。圈套就在這兒。",
      "@vslord:caocao,lord:sunquan Cao Cao's men get sick on the water, and he wants them to fight us on a river. Come over to the side that can swim.|曹操的兵一上船就吐，他還要跟我們在江上打。過來吧，到會水的這一邊。",
    ],
    spyJoin: [
      "Yes. Here I'm still the rough boy who came with nothing, and you've taken a second look. Let me fetch my books. There are eleven.|好，我去。這裡的人還當我是當年那個粗漢，你們卻肯多看一眼。容我收拾書，不多，十一卷。",
      "@there:sunquan Yes. Sun Quan once told me that a sword isn't enough, and that I ought to read. I'd like him to hear how far I've got.|好，我去。孫仲謀對我說過，光會使刀不夠，要讀書。我想讓他聽聽，我讀到哪裡了。",
    ],
    spyNo: [
      "No. My mother tells the whole lane what an honest boy I am. It would take me years to put that right.|不去。我娘跟整條巷子都說我為人老實。真跟你走了，這話我幾年也圓不回來。",
      "I've read the book you're reciting from, {who}. You've left out the page where the man says no.|{who}，你照着唸的那本書，我也讀過。說客碰釘子的那一頁，你跳過去了。",
      "@vslord:caocao Your lord made his own notes on Sun Tzu. I've read them. They're very good. He might have read them again before he sent you.|你主公注過《孫子》，我讀過，注得真好。派你來之前，他該自己再讀一遍。",
      "@there:guanyu No. You have Guan Yu, and he looks straight over the heads of men like me. I've had enough of that in my life, {who}.|不去。關羽在你們那邊，他眼裡從來沒有我這樣的人。{who}，被人小看的日子，我過夠了。",
      "@with:luxun Lu Xun is asleep in the next room. He'd tell you 'not yet', and leave you hoping. I'm a plain soldier. I say no.|陸伯言就睡在隔壁。你去問他，他會說「還不是時候」，叫你白白盼着。我是粗人，我只說：不去。",
    ],
    spyTrap: [
      "You signed the gate book as a fishmonger, {who}, in a very fine hand. People forget that I can read.|{who}，進城簿上你寫的是魚販，字卻寫得太好。旁人老忘了我識字。",
    ],
    spyCaught: [
      "You have me. And I was so sure of my clothes, and of the way I talked! It seems that I still have a lot to learn.|算你捉住我了。衣裳對，口音也對，我還當萬無一失。看來，我還有得學。",
    ],
    spyCell: [
      "Questions? Gladly, {lord}. Might I have a lamp? If it's to be all night, I can get some reading done in between.|要審我？好。{lord}，賞盞燈行不行？反正是一夜，問話的空當，我還能讀幾行。",
    ],
    spyLetter: [
      "{lord}, this is the first letter I ever wrote without help, and I'm sorry that it's this one. I've gone to a lord who will teach me.|{lord}：蒙平生頭一回自己寫信，不想寫的是這一封。有位主公肯教我，也肯用我，我隨他去了。",
    ],
    allyGo: [
      "I'll ask {who} for the alliance, and cough a good deal. Nobody guards his tongue in front of a sick envoy. I'll hear everything.|我去跟{who}談結盟，一路裝病。誰也不防一個咳嗽的使者，他們有什麼打算，我都聽得見。",
    ],
    allyAsk: [
      "I'm a rough soldier, {who}, and I've brought a letter about an alliance. May I read it to you? I practised all the way here.|{who}，我是個粗人，帶來一封結盟的信。我唸給您聽好不好？路上練過好幾遍了。",
      "@vs:liubei,year>=194 You've lived under a good many other men's roofs, Lord Liu. You know what a quiet neighbour is worth. We offer to be one.|劉使君寄居過好幾家，一個清靜的鄰居值多少，您最清楚。我們願與您結盟，做這個鄰居。",
      "@vs:caocao Lord Cao, I've read your notes on Sun Tzu. The best victory is the one won without a battle. So let us not fight. Let us be allies.|曹公，您注的《孫子》我讀過。不戰而屈人之兵，善之善者也。那咱們就不打，結盟如何？",
    ],
    allyPitch: [
      "I've read about the old states, one after another. The ones that kept their treaties lasted. The ones that broke them were swallowed.|列國的舊事，我一樁一樁讀過。守得住盟約的，都活得長；背盟的，沒多久就讓人吞了。",
      "@near From my post I can see your washing, and you can see mine. We know each other's patches. What are the spears for?|我這邊看得見你家晾的衣裳，你也看得見我的。連補丁都看熟了，何必還隔着槍。",
      "@foe {foe} has read the same books as you and I. The page that he's on says: eat them one at a time.|{foe}讀的書，跟你我一樣。他正讀到那一頁：各個擊破。",
    ],
    allyFor: [
      "Say yes to {who}, {lord}, and man the beacons all the same. With a friend on that border, half our men can go elsewhere.|應了{who}吧，{lord}，烽火臺照樣留人守着。那邊有了盟友，我們能抽出一半人馬。",
    ],
    allyAgainst: [
      "How humbly {who} writes, {lord}. I could write a letter like that myself, the night before I attacked. Say no.|{who}信寫得這樣謙卑。{lord}，這種信我也會寫，寫完第二天就發兵。別答應。",
    ],
  },

  sunshangxiang: {
    spyGo: [
      "I'm off to fetch {who}, with six maids, and they have six swords. Don't make that face, {lord}. The swords are only for the road.|我去接{who}，帶六個侍女，她們帶六把刀。{lord}別那副臉色，刀是路上用的。",
    ],
    spyAsk: [
      "Your sentry whistled at me, {who}. He's up a tree now. I've come to offer you better company.|{who}，你那哨兵衝我吹口哨，如今掛在樹上。我來，是請你換一群像樣的夥伴。",
      "@vs:sunquan Sit down, brother. No, I'm not here to shout. I've found you a way out of this house, and you're going to take it.|二哥，坐下。我不是來吵架的。我給你找了條出路，你非走不可。",
      "@vs:zhaoyun,year>=212 General Zhao, you once took Liu Bei's son out of my arms on a boat, and you bowed first. I forgave you the boy, but never the bow.|趙將軍，那年在船上你從我懷裡奪走阿斗，還先行了禮。奪人我不怪你，那個禮，我氣到今天。",
      "@vs:huangzhong I'd have shot out your lamp from the wall, General. They told me that you'd shoot back before it went dark, so I came in to talk.|老將軍，我本想從牆頭射滅你的燈。人家說，燈沒滅你的箭就到了。我只好進來跟你說話。",
    ],
    spyHear: [
      "Talk while I string my bow, {who}. When it's strung, I shall want something to aim at.|{who}，趁我給弓上絃，你說。絃上好了，我總得找個東西瞄一瞄。",
      "@there:sunquan Was this my brother's idea? Then first tell me what he wants, and after that tell me what he said that he wants.|是我二哥的主意？那先說他想要什麼，再說他嘴上說想要什麼。",
      "@vslord:liubei,year>=210 Did Liu Bei send you to fetch me, {who}? Did he ask like a husband, or like a lord? ...Never mind. Sit.|{who}，是劉備叫你來接我的？他說起我，像個丈夫，還是像個主公？……算了，坐吧。",
      "@vslord:sunjian Father's sent you? He might have come himself. ...He's outside, isn't he? He's outside, pretending to look at the horses.|父親叫你來的？他怎麼不自己來？……他就在外頭，是不是？在外頭裝作看馬。",
    ],
    spyPitch: [
      "Everybody told me to go home and sew. My lord gave me soldiers to lead. Think what he would give to you, {who}.|旁人都叫我回家做針線，我家主公卻給了我一支兵。{who}，你想想，他會給你什麼？",
      "@unhappy Somebody here keeps holding you back. I can see it. I had years of being told to be careful. Come away, and do what you're good at.|這裡準是有人老壓着你，我看得出來。人家叫我「小心」，我聽了好多年。走吧，去做你拿手的事。",
      "@friend I hate asking. You know how much I hate it. So you know what it means, that I've climbed up here to ask.|我最恨求人。你知道我有多恨。所以我爬上來求你，是什麼意思，你也該知道。",
      "@treasure This is {item}. I tried it first, of course, and it's splendid. That's what we think you're worth. Are you coming?|這是{item}。我當然先試過了，好得很。在我們眼裡，你就值這個。來不來？",
    ],
    spyJoin: [
      "Yes. I'm tired of being kept indoors. My maids are ready, too. They've been standing behind you with their swords since you came in.|行，關在這兒，我早悶壞了。侍女也不必叫，你一進門，她們就握着刀站在你後頭了。",
      "@vslord:liubei,year>=212 I left Liu Bei once, because a letter said that my mother was ill. Nobody asked what I wanted. This time I choose, and I'm coming.|那回來信說母親病重，我就離開了玄德，沒人問過我願不願意。這一回是我自己選的，我跟你走。",
      "@vslord:sunjian Father wants me back? To fight? ...He used the word 'fight'? You ought to have begun with that!|父親要我回去？回去打仗？……他說的是「打仗」二字？這話你該頭一句就說！走！",
    ],
    spyNo: [
      "No. You've looked at my hands four times, to see if I've got a knife. I've got two. Good night.|不去。你看了我的手四回，想看有沒有刀。有兩把。走好。",
      "Does your lord's letter use my name, or does it say 'the Sun girl'? ...I thought so. No.|你主公信上寫的是我的名字，還是「孫家那丫頭」？……我就知道。不去。",
      "@year>=210 They married me off across a river once, to seal somebody else's treaty. Now I go only where I choose. No.|當年為了旁人的盟約，把我嫁過了江。如今，只有我自己想去的地方我才去。不去。",
      "@lord:liubei,year>=210 No. Liu Bei is older than I am, he cries, and he was afraid of the swords in my bedroom. But he's my husband, and he's mine. Go away.|不去。他年紀大我一截，動不動就哭，連我房裡掛的刀都怕。可他是我夫君。出去。",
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
      "I'm the envoy, {who}. Not the envoy's wife, and not a bride to seal the treaty. I've come to talk about an alliance. Shall we begin?|{who}，我就是使者。不是使者的夫人，也不是送來和親的。我來談結盟，開始吧？",
      "@vs:liubei,year>=210 Husband, today I'm an envoy. You're not to cry until I have finished.|夫君，今日我是使者。話沒說完之前，不許哭。",
      "@vs:lubu They say that you can shoot the blade of a halberd at a hundred and fifty paces, General. Win, and I'll go home. Lose, and we're allies.|聽說將軍一百五十步外能射中戟枝。跟我比一場。你贏，我就回去。你輸，咱們便結盟。",
    ],
  },

  zhoutai: {
    spyGo: [
      "...I'll go. I don't talk much. {who} might like that.|……我去。我話少。{who}興許喜歡。",
    ],
    spyAsk: [
      "...{who}. I came over the wall, and nobody stopped me. ...They guard you badly here. Let me talk.|……{who}。我翻牆進來的，沒人攔。……他們護不住你。聽我說幾句。",
      "@vs:sunquan ...My lord. It's me. ...Stand behind me. We're going home.|……主公。是我。……站我後頭。咱們回家。",
      "@vs:ganning ...Xingba. We were both river pirates. ...You still leave the water gate open. I came in by it.|……興霸。你我都是水賊出身。……水門你還是不關，我就從那兒進來的。",
    ],
    spyHear: [
      "...Hands on the table. ...Good. Now talk.|……手放桌上。……好。說。",
      "@there:sunquan ...Is Sun Quan well? ...Who guards him now? ...Any good?|……孫將軍他好嗎？……如今是誰護着他？……靠得住嗎？",
      "@there:ganning ...Gan Ning's with you? ...He still owes me for a boat. ...Go on.|……甘寧在你們那兒？……他還欠我一條船錢。……說吧。",
    ],
    spyPitch: [
      "...You eat alone here. The guard eats alone. ...We eat together. ...That's my speech.|……在這兒，你一個人吃飯，衛兵也一個人吃飯。……我們一塊兒吃。……我說完了。",
      "@unhappy ...Nobody here stands up for you. ...I looked. ...With us, I would.|……這兒沒人替你撐腰。……我看過了。……到我們那邊，我給你撐。",
      "@mate ...{friend} misses you, and asked me to bring you. ...I said I would. ...So come.|……{friend}惦着你，叫我帶你回去。……我答應了。……走吧。",
      "@lord:sunquan,year>=198 ...I've twelve scars. My lord knows where I got each one. ...He asks if they hurt. ...Does yours ask?|……我身上十二處傷，哪一處怎麼來的，主公都記得。……還問疼不疼。……你的主公問過嗎？",
    ],
    spyJoin: [
      "...All right. You climbed a wall for me. Nobody here would. ...Walk behind me. It's safer.|……行。你為我翻了一道牆，這兒沒人肯。……走我後頭，穩當些。",
      "@there:sunquan ...Sun Quan's over there? ...Then I'm guarding the wrong door. Let's go.|……孫將軍在那邊？……那我守錯門了。走。",
    ],
    spyNo: [
      "...No. ...My lord's asleep behind this door. I'm the one who guards it.|……不去。……主公睡在這道門後頭。守門的是我。",
      "...No. ...In the hungry year, my lord still paid me. ...He'd nothing to eat himself.|……不去。……荒年裡，主公還給我發餉。……那年他自己也餓着。",
      "@with:sunquan ...No. ...It's nine steps from my post to Sun Quan's bed. ...I don't go further off than that.|……不去。……從我站的地方，到孫將軍床前，九步。……再遠一步，我也不去。",
      "@vslord:dongzhuo ...I was a robber once. ...There are more robbers in your lord's house than I ever met on the river. ...No.|……我從前是做水賊的。……你主公府裡的賊，比江上的還多。……不去。",
    ],
    spyTrap: [
      "...You stepped on the board that creaks. ...People who live here step over it. ...Don't move.|……你踩了會響的那塊板。……住這兒的人，都跨過去。……別動。",
      "@lord:sunquan ...My lord's asleep. ...So we'll do this quietly. Put the knife down.|……主公睡着了。……所以，咱們輕點。把刀放下。",
    ],
    spyCaught: [
      "...Fifteen of you, for one of me. ...Fair. ...I won't fight.|……來了十五個，抓我一個。……公道。……我不打了。",
    ],
    spyCell: [
      "...I was told to ask somebody to come with me. ...I asked. You came in before the answer. ...That's all of it, {lord}.|……叫我來勸個人跟我走。……勸了，還沒等到答話，就給你們拿了。……{lord}，就這些。",
    ],
    spyLetter: [
      "{lord}. I've gone where I'm needed more. You're one short for the night watch. Put old Wu on the stairs. He doesn't nod. ...Zhou Tai.|{lord}：我走了，那邊更缺人守夜。樓梯口換老吳站，他不打瞌睡。……周泰。",
    ],
    allyAsk: [
      "...{who}. I was told to say one word: alliance. ...Alliance. ...I've done enough fighting. This is better.|……{who}。叫我來說兩個字：結盟。……結盟吧。……打仗我打得多了，這樣好些。",
    ],
  },

  zhoucang: {
    spyGo: [
      "I'll run there and I'll run back, {lord}. If {who} says yes and can't keep up, I'll do the carrying.|俺跑着去，跑着回，{lord}。{who}要是答應了又跟不上，俺就背回來。",
    ],
    spyAsk: [
      "Evening, {who}! Don't mind the door, I'll mend it after. I only meant to knock. I've come to have a word with you!|{who}，還沒睡吧！門你別管，回頭俺修，俺本來只想敲敲的。俺來，是有話跟你說！",
      "@vs:guanyu General! It's me, Zhou Cang! I ran for two days to find you! Who carries your blade here? He's holding it upside down!|將軍！是俺，周倉！俺跑了兩天來找您！這兒是誰給您扛刀？他拿倒了！",
      "@vs:liaohua Liao Hua! We wore the same yellow scarf, and look at you now, with a roof, and a chair, and a cup that matches the other cup!|廖化！當年裹的是一樣的黃巾，如今你倒好，有屋頂，有椅子，杯子還是成對的！",
      "@vs:peiyuanshao Old Pei! Still sitting on a hill, waiting for somebody to rob? Come down! There's dinner, and nobody chases you for it!|老裴！還蹲在山上等人來搶？下來吧！有飯吃，吃完也沒人追！",
    ],
    spyHear: [
      "How'd you get up here? I was sitting on the stairs! ...Well, you're here now, {who}. What is it?|你咋上來的？俺就坐在樓梯上！……來都來了，{who}，啥事？",
      "@there:guanyu You come from where Guan Yu is? ...Say his name again. No, wait. Let me stand up first.|你打關將軍那兒來？……你再說一遍他的名字。等等。讓俺先站起來。",
      "@lord:zhangjiao Keep it short, {who}. The Teacher says that a new heaven's coming, and I'm to be up early for it.|{who}，揀短的說。大賢良師說新天就要到了，叫俺明兒起早些。",
    ],
    spyPitch: [
      "First night I was there, they gave me a bowl and a blanket, and nobody counted the spoons after. It's that sort of place.|頭一夜到那邊，他們給俺一碗飯、一床被，也沒人回頭數勺子。就是這麼個地方。",
      "@with:guanyu Guan Yu is on our side! I run behind his horse all day, and I've never once got tired. You ought to see the back of him!|關將軍就在俺們那邊！俺跟在他馬後頭跑，從沒覺着累。光那個背影，你就該去看看！",
      "@unhappy You're carrying something heavy inside, and it isn't getting you anywhere. I know about loads. Put it down, and come with me.|你心裡扛着東西呢，扛了半天，哪兒也沒走到。扛東西俺在行。撂下吧，跟俺走。",
      "@virtue Where I am, the prisoners get fed first, and us after. I grumbled about it for a day. Then I went and helped carry.|俺們那邊，先給俘虜開飯，再給俺們開。俺嘀咕了一天。後來就幫着端了。",
      "@fall Your lord's got one town left! I've lived on hills with more doors than that! Get on my back, we'll go over the wall.|你主公就剩這一座城！俺住過的山頭，門都比這兒多！來，趴俺背上，咱翻牆走。",
    ],
    spyJoin: [
      "Right, I'm coming! You asked me nicely, and nobody here ever does. What do we take? I can carry the table!|中，俺去！這兒沒人這麼好聲好氣跟俺說過話。帶啥走？桌子俺扛得動！",
      "@there:guanyu Guan Yu's there? I'd go to him barefoot! ...I am barefoot! Which way is he? Just point, I'll find him!|關將軍在那兒？光着腳俺也去！……俺本來就光着腳！他在哪邊？你指一下，俺找得着！",
      "@lord:zhangjiao I've worn the yellow scarf a long time, and I'm still hungry. All right, I'll come. I'll leave the scarf, somebody will want it.|裹了這麼久黃巾，肚子還是餓。行，俺跟你走。頭巾留下，總有人用得着。",
    ],
    spyNo: [
      "Can't. I gave my lord my word. I'd got my mouth full of his bread when I said it, but I said it.|不中。俺答應過跟着主公。那會兒嘴裡還塞着他給的餅，可答應了就是答應了。",
      "No. You've got thin arms, {who}, and it's a high wall. Shall I lift you over?|不去。{who}，你胳膊細，這牆又高。要不俺托你一把？",
      "@with:guanyu Leave Guan Yu? My feet wouldn't do it. I'd tell them to go, and they'd just stand there.|離了關將軍？俺這雙腳不肯。俺叫它走，它就杵在那兒。",
      "@with:guanyu Go and ask Guan Yu. If he goes, I go. ...No, don't ask him! He'd reach for his blade. It's no. You'd better run.|你去問關將軍。他去俺就去。……算了，別問！他聽了準要拔刀。俺不去，你快走吧。",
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
      "{lord}. I can't write, so the innkeeper's doing it. I've gone to {their}. I'm sorry, truly. Zhou Cang. That's my footprint.|{lord}：俺不會寫字，這是店家代筆。俺投{their}去了，對不住您，是真的。周倉，腳印為憑。",
    ],
    allyAsk: [
      "{who}! 'Let there be no more war between our two houses.' There! I ran nine hundred li saying that, so as not to drop it!|{who}！「願兩家永息干戈」！好了！俺跑了九百里，唸了九百里，就怕掉了一個字！",
    ],
  },

  madai: {
    spyGo: [
      "I'll go and see {who}. Nobody ever remembers whether I was in the room, {lord}. For once, that ought to be useful.|{who}那裡我去。我在不在屋裡，從來沒人記得。{lord}，總算有一回用得上。",
    ],
    spyAsk: [
      "There are two horses outside, {who}. One is mine, and I brought the other for you. May I tell you why?|{who}，外頭有兩匹馬。一匹是我的，一匹是給你牽來的。容我說說為什麼。",
      "@vs:machao Cousin. Don't get up. I came through the stable, and your horse knew me before you did.|兄長，不必起身。我從馬廄那邊進來的。你還沒認出我，你的馬先認出來了。",
      "@vs:pangde Pang De. Who shoes your horse here? He's doing it badly. ...Sit down. I've come for you, not for the horse.|龐德，這兒是誰給你修馬蹄？修得不好。……坐吧。我是為你來的，不是為馬。",
      "@vs:jiangwei,lord:zhugeliang You study late, Jiang Wei. The Chancellor saw your lamp from his camp, and asked whose it was. Then he sent me to talk to you.|姜維，丞相在營裡望見你這盞燈，問是誰深夜還在用功。聽說是你，便叫我來了。",
    ],
    spyHear: [
      "I saw you come in, {who}. You walked round the yard twice. The horses didn't mind you, so I'll listen.|{who}，你進來時我就看見了，在院裡走了兩圈。馬沒嫌你，那我就聽聽。",
      "@vslord:caocao,year>=211 My uncle Ma Teng had a letter from your lord, too. He went to see him, and he never came home. Now, what do you want?|我伯父馬騰也收過你主公的信，去了，就再沒回來。如今你又來，想說什麼？",
      "@there:machao Did Ma Chao send you? No, my cousin would have come himself, and shouted. So he doesn't know. Go on, {who}.|是馬超派你來的？不對，我兄長會自己來，還會大喊。那就是他不知道。{who}，說吧。",
    ],
    spyPitch: [
      "I won't say that it's grander with us. But my lord looks back now and then, to see that nobody has been left behind.|我不敢說我們那邊更風光。只是主公走在前頭，時常回頭看看，有沒有人落下。",
      "@unhappy A horse that's been badly treated stops pulling at the rope, and only stands. You look like that. I've come to untie you.|馬給人虧待久了，就不再掙韁繩，只是站着。你如今就是這樣。我是來給你解韁繩的。",
      "@fall Your lord has this one town left. I counted the horses that went out of it tonight. Not one came back. Come away, too.|你主公只剩這一座城了。今夜出城的馬，我數過，沒有一匹往回走。你也走吧。",
      "@mate {friend} told me to look at your face before I gave you the message. I've looked. The message is: come home.|{friend}叫我先看看你的氣色，再傳話。看過了。話是：回家吧。",
      "@lord:zhugeliang,vslord:menghuo Your men whom the Chancellor set free all came home well fed. When did your king last feed them like that? Come and see.|你們的弟兄，丞相放回來的，個個吃得飽飽的。你們大王幾時讓他們吃得這樣飽？來看看吧。",
    ],
    spyJoin: [
      "Yes. I've stood at the back here for years, and you came looking for me. Let me feed the horses. I know a quiet track round the hill.|好。我在這裡站了多年後排，難得有人專程來找我。等我餵完馬就走，山後有條小道。",
      "@there:machao My cousin's there? He only ever rides forward, and somebody has to shut the gates behind him. It had better be me. Which road?|兄長在那邊？他只管往前衝，總得有人跟在後頭關門。還是我來吧。走哪條路？",
      "@lord:machao,vslord:caocao,year>=211 I shan't forgive your lord. But my cousin will ride the whole clan into the ground for it, and there are children. ...Yes.|你主公的仇，我忘不了。可兄長要拿全族去拼，族裡還有孩子。……我跟你走。",
    ],
    spyNo: [
      "No. I don't change stables. But I shan't say that you were here. Keep to the left of the road. It's soft, they won't hear the hooves.|不了，我不是換廄的馬。你來過的事，我不說。走路的左邊，土軟，聽不見蹄聲。",
      "@year>=211 No. The night my uncle's family was killed, I was the one who got away to tell it. I won't bring such a night on this house.|不去。伯父一家遇害那夜，只有我逃出來報信。我不想叫這一家也有那麼一夜。",
      "@lord:machao No. My cousin Ma Chao never looks behind him. I do that for him. If I went, who would warn him?|不去。我兄長馬超從不往後看，都是我替他看着。我走了，誰來提醒他？",
      "@vslord:caocao,year>=211 No. Your lord killed two hundred of my family. And now he sends somebody by night, to ask for me as well?|不去。你主公殺了我馬家二百多口人。如今夜裡派一個來，連我也想要？",
    ],
    spyTrap: [
      "You're caught, {who}. You tied up your horse where mine could smell him, and mine was restless all evening. So I came to look.|{who}，別走了。你把馬拴在上風頭，我那匹聞見了，鬧了一晚上，我就過來看看。",
    ],
    spyCaught: [
      "All right, I'll come quietly. There's a mule tied by the back wall. Would one of you let him loose? He had no part in this.|好，我跟你們走。後牆下拴了頭騾子，勞駕哪位給牠鬆開？這事牠不知情。",
    ],
    spyCell: [
      "You didn't know my name until they told you, {lord}. That's all right. It was going very well up to then.|要不是旁人說，{lord}也不曉得我是誰。不要緊。在那之前，一向順當得很。",
    ],
    spyLetter: [
      "{lord}, I've gone. You did me no harm, but you never could remember my name. The bay horse has a cough. Warm his water. Ma Dai.|{lord}：我走了。您沒虧待我，只是總記不住我的名字。那匹棗紅馬有些咳，飲溫水。馬岱。",
    ],
    allyGo: [
      "@lord:zhugeliang When my uncle was killed, I fled home dressed as a pedlar. This time I go openly, Chancellor, as an envoy with a flag. I'll manage.|伯父遇害那年，我扮作貨郎逃回西涼。這回堂堂正正，打着旗號去做使者。丞相放心。",
    ],
    allyAsk: [
      "@lord:zhugeliang I'm no speaker, {who}. The Chancellor said, take good horses, and tell the truth. The truth is that we need an ally.|{who}，我不會說話。丞相吩咐：帶幾匹好馬，說實話。馬在外頭。實話是，我們想結盟。",
    ],
    allyPitch: [
      "@lord:zhugeliang If we attack Wei from two sides, its horses get no rest, and grow thin. I've seen an army end that way. Will you take the other side?|兩家一東一西夾攻，魏人的馬沒得歇，就要掉膘。一支大軍就這樣垮掉，我見過。另一頭，要靠您。",
    ],
  },

  sunqian: {
    spyGo: [
      "@lord:liubei,year>=208 I've knocked at Yuan Shao's gate for you, my lord, and at Liu Biao's, and I came home each time. Tonight I'll knock at {who}'s.|主公，袁紹的門，劉表的門，我都替您敲過，回回都回來了。今夜，我去敲{who}的門。",
    ],
    spyAsk: [
      "Do forgive the hour, {who}. I generally write first. In your case, I was afraid that somebody else would read it.|{who}，深夜打擾，恕罪。平日我總先寫信。這一封，怕被旁人先看了。",
    ],
    spyPitch: [
      "I have been in every great hall in the land, {who}, and most of them asked me to stay. I always went home to my own lord. Ask me why.|天下的大廳堂我都進過，多半還留過我，我卻總要回自家主公身邊去。{who}，你不想知道為什麼？",
      "@gold This is gold. One is supposed to bring it out last. I think it kinder to show it first, and then talk as if it weren't there.|這是金子。照規矩該最後拿出來。我倒覺得先擺上桌，再當它不在，說話才痛快。",
    ],
    spyCaught: [
      "I have been shown out of a great many houses. I was never shown in so firmly before.|我被許多人家請出來過。這樣用力請進去的，還是頭一回。",
    ],
  },

  jianyong: {
    spyGo: [
      "Somebody has to go and talk to {who}, and I'm told that it can be done sitting down. I'll go, {lord}.|總得有人去跟{who}聊聊，聽說坐着聊就行。{lord}，我去吧。",
    ],
    spyAsk: [
      "Evening, {who}. No, don't get up. I've come for a quiet talk, and I've already made myself comfortable on your couch.|{who}，不必起來。我是來跟你說幾句悄悄話的，你這張榻，我已經先躺上了。",
    ],
    spyPitch: [
      "Any lord will give you a town. Mine lets me lie on his couch and tell him that he's wrong, and he never minds. That's rarer.|肯賞你一座城的主公有的是。我那位，我躺在榻上說他錯了，他也不惱。這樣的才少。",
      "@unhappy You can't bear your lord, and he can't bear you, and you both get up at dawn to do it. What a waste of a good bed! Come with me.|你看不慣你主公，他也看不慣你，還天天起個大早互相看。白白糟蹋了好被窩！跟我走吧。",
      "@gold They gave me this gold to carry, and it's shockingly heavy. If you don't take it, I shall have to lift it again. Have pity.|他們叫我帶上這些金子，沉得要命。你若不收，我還得再搬回去。可憐可憐我吧。",
    ],
    spyCaught: [
      "Is it far, this prison of yours? ...Down a stair? Then please write down that I was perfectly willing to stay on the couch.|你們那牢房遠不遠？……還得下樓梯？那請記上一筆：我本來是很願意躺在榻上不動的。",
    ],
  },

  mengda: {
    spyGo: [
      "I'll talk to {who}, my lord. One should always know what other lords are paying. ...So that we can offer more, I mean. Of course.|末將去見{who}，主公。別家主公出什麼價，總要打聽清楚。……末將是說，好出得比他們高。",
    ],
    spyAsk: [
      "I saw your lamp still burning, {who}. People who can't sleep have something on their minds. Is it your lord?|{who}，我見你屋裡還亮着燈。夜裡睡不着的人，多半有心事。你的心事，可跟你家主公有關？",
    ],
    spyPitch: [
      "{who}, a clever bird looks for the best tree. I look round every year, and I'm still where I am. So this must be the best.|{who}，良禽擇木而棲。哪棵樹好，我年年都在打聽。眼下我還待在這兒，可見這棵不差。",
      "@unhappy Your lord has stopped sending for you. I know what that means. First they forget you, and then they blame you. Leave before that.|你家主公好久沒召見你了吧。這意思我懂：先是忘了你，往後就該怪罪你了。趁早走。",
    ],
    spyCaught: [
      "I can explain. I can explain it in two quite different ways. Which of you is in charge?|我可以解釋。其實有兩種截然不同的解釋。你們哪位主事？",
    ],
  },

  liufeng: {
    spyGo: [
      "@lord:liubei Send me, Father. I know that there's nobody else to send. But say that you chose me, if you don't mind.|父親，派我去吧。我知道是沒有旁人可派了。可您能不能說，是特意選了我？",
    ],
    spyAsk: [
      "@!vs:liubei I'm Liu Feng, {who}, Liu Bei's adopted son. ...No, there's no likeness. I came secretly, to ask you something.|{who}，我是劉封，劉備的義子。……長得不像，那是自然。我悄悄來，是有話問你。",
    ],
    spyPitch: [
      "@lord:liubei I'm not his own son. He took me in, and gave me his name. He'd make a place for you, too. He does it for everybody.|我本是外姓，家父收我作義子，給了我劉姓。你去了，他也會給你一個位子。他待誰都這樣。",
      "@grudge Your lord blamed you for what wasn't your fault. I know how that feels. Come to us. You needn't bear it any longer.|不是你的錯，你家主公卻怪在你頭上。這滋味我知道。到我們這邊來，不必再受他的氣。",
    ],
    spyCaught: [
      "@lord:liubei If there's talk of a ransom, don't ask my father. ...Just don't. I'd sooner not know what he would say.|若說起贖金，別去問我父親。……別問就是了。他會怎麼答，我寧可不知道。",
    ],
  },

  maliang: {
    spyGo: [
      "I've drawn the way to {who}'s house, my lord. There is a dog at the gate. I have written down what he's called.|去{who}家的路，我畫好了，主公。門口有條狗。牠叫什麼，我也寫上了。",
    ],
    spyAsk: [
      "Good evening, {who}. I came quietly, through your fields, because I'd like to talk. One of your ditches is blocked, by the way.|{who}，叨擾了。我是從田裡悄悄走過來的，想跟你談談。順便說一句，你們有條水溝堵了。",
    ],
    spyPitch: [
      "Before my lord digs a well, he asks the people who carry the water. A lord who listens like that would listen to you, {who}.|我家主公要打井，先去問挑水的人。{who}，這樣肯聽人說話的主公，也會聽你的。",
      "@virtue On our roads, nobody hides when the soldiers come by. The people bring out soup. That is the sort of lord I serve.|在我們那邊，兵過路時百姓不躲，還端湯出來。我事奉的，就是這樣一位主公。",
    ],
    spyCaught: [
      "I'm taken, then. Please be careful of that map. It isn't of your walls, it's of your wells. Two of them have gone bad.|看來我走不了了。請當心那張圖，畫的不是城牆，是水井。你們有兩口井，水壞了。",
    ],
    spyHear: [
      "There's reed smoke on your cloak, {who}, so you've come from the other bank. Do sit down. I shan't call anybody yet.|{who}，你衣上有蘆葦煙的味道，可見是從對岸來的。坐吧，我先不叫人。",
    ],
    spyJoin: [
      "@year>=222 I warned them that these dry woods would burn, and our camps with them. Nobody listened. ...I'll come, if you spare the men.|我勸過，營寨紮在乾林子裡，一把火就完了，沒人肯聽。……你們若肯饒過營裡的弟兄，我就去。",
    ],
    spyNo: [
      "@year>=221 No. The hill tribes came down to fight for us because I gave them my word. I can't slip away and leave them here.|不去。五溪的人，是信我一句話才下山助戰的。我怎能丟下他們，自己溜走？",
      "@vslord:sunquan No, {who}, I'm sorry. When our two houses fought Cao Cao together, I was so proud. I want that peace again, not a new lord.|不去，{who}，對不住。當年兩家同抗曹操，我最是得意。我盼的是兩家和好，不是換個主公。",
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
      "Han Xin left Xiang Yu for a better lord, and won him the empire. Those who stayed lost everything. The books are quite clear on it.|韓信離了項羽，替漢高祖打下天下。留在項羽身邊的，什麼都沒了。史書上寫得明明白白。",
      "@great My lord will be in the history books, {who}. Better one line in a great book than a chapter in one that nobody reads.|{who}，我家主公必定名垂青史。與其在沒人讀的書裡佔一篇，不如在青史上留一行。",
    ],
    spyCaught: [
      "But it doesn't go like this! There ought to have been weeping here, and then a horse! It's all written down!|不該是這樣的！寫到這裡，該有人落淚，然後備馬！白紙黑字，都寫着呢！",
    ],
    allyGo: [
      "I shall need a carriage with a shelf in it, Chancellor. One can't quote {who}'s own words at him without the books.|丞相，請給我一輛有書架的車。拿{who}自己的話去說服{who}，手邊沒書可不行。",
    ],
    allyAsk: [
      "I have three arguments for an alliance, {who}, in three parts each. ...The Chancellor said to begin with 'good morning'. Good morning.|{who}，結盟之事，在下有三條理由，每條分三節。……丞相吩咐，要先道一聲安。{who}安好。",
    ],
    allyPitch: [
      "When the lips are gone, the teeth are cold. If we fall, {who}, you stand alone. The state of Yu learned that too late. There is no Yu now.|唇亡則齒寒。我們若亡了，{who}便獨力難支。虞國當年不信這話，如今還有虞國嗎？",
    ],
  },

  wangping: {
    spyGo: [
      "I'll go, Chancellor. No letter. I couldn't read it to {who} if I had one. I'll just say it.|我去，丞相。信就不帶了，帶了我也不會唸。我當面跟{who}說。",
    ],
    spyAsk: [
      "{who}. I've only short words. I came to talk, not to fight. May I come in by the window?|{who}，我只會說短話。不打架，來談談的。我從窗子進來，行嗎？",
    ],
    spyPitch: [
      "I fought for Wei once, and changed sides at the Han River. Nobody here ever threw it in my face. They won't do it to you.|我從前替魏打仗，在漢水投了過來。這麼多年，沒人拿這事說過我。你來，也不會有人說你。",
      "@unhappy You told them the truth here, and nobody listened. Come with me. My lord listens, even to a man who can't read.|你在這兒說過實話，沒人聽。跟我走。我家主公肯聽，連我這個不識字的，他也聽。",
    ],
    spyCaught: [
      "Hm. You've got me. ...Don't read me the paper. I couldn't tell if you read it wrong. Just say where I'm to go.|嗯。給你們拿住了。……那張紙不必唸給我聽，唸錯了我也不知道。說吧，往哪兒走？",
    ],
    allyGo: [
      "To ask {who} for an alliance? ...Good. I can say that in one breath. If there's a paper to sign, I can write my name.|去跟{who}談結盟？……好，一口氣就說得完。若要簽名，我的名字，我會寫。",
    ],
    allyAsk: [
      "{who}. This is the Chancellor's letter about an alliance. They say it's a good one. I brought one line of my own: let's not fight.|{who}，這是丞相談結盟的信，聽說寫得好。我自己只帶了一句：兩家別打了。",
    ],
    allyPitch: [
      "If one army comes, Wei knows where to stand. If two come, from two sides, it can't sleep. We're one. You be the other.|只來一路兵，魏人知道往哪兒擋。兩路一齊來，他們就睡不成了。我們是一路，您來做另一路。",
    ],
  },

  guanxing: {
    spyGo: [
      "I'll go, Chancellor. When people hear whose son I am, they stare, and look for my father's great beard. That gives me time to speak.|我去，丞相。人家聽說我是誰的兒子，總要先找家父那把長鬍子。趁這工夫，我就把話說了。",
    ],
    spyAsk: [
      "@!vs:guanyu My name is Guan Xing, {who}. Yes, Guan Yu was my father. Please don't get up. I didn't come to fight. I came to ask for something.|{who}，在下關興。不錯，關羽是我父親。請別起身，我不是來打架的，是來求你一件事。",
    ],
    spyPitch: [
      "My father once left a lord who had given him everything. He locked it all up and left the key. It's no shame to go, if you go like that.|家父當年離開曹公，賞賜全數封存，鑰匙留下才走。走並不丟人，要看怎麼走。",
      "@friend I wouldn't ask, if you were a stranger. I'd only fight you. It's because I know you that I'm so bad at this.|若是生人，我就不勸了，打一場便是。正因為認得你，我才說得這樣笨。",
    ],
    spyCaught: [
      "You've caught me. Please don't tell anybody whose son I am. ...Oh. You've recognised my father's blade.|給你們捉住了。請別跟人說我是誰的兒子。……啊。家父的刀，你們認出來了。",
    ],
    spyTrap: [
      "@vslord:sunquan You're from Wu. Your people killed my father. ...Would somebody else take {who} away? It had better not be me, just now.|你是吳人。家父就死在你們手裡。……來個人，把{who}帶走。這會兒，最好別由我動手。",
      "@vslord:sunquan The men who killed my father came disguised as merchants. I look twice at every stranger now. You're caught, {who}.|當年害我父親的人，就是扮成商人來的。從那以後，生面孔我都要多看兩眼。{who}，你跑不了。",
      "Don't run. This is my father's blade, and it is longer than people think. ...Thank you. Do sit down.|別跑。這是家父的刀，比人家想的要長。……多謝。請坐吧。",
    ],
    allyGo: [
      "@lord:zhugeliang To Wu, that killed my father? ...Yes, Chancellor. I'll go. We need them. And his grave is on the way. I'll sweep it.|去東吳？……是，丞相。殺父之仇我記得，可我們少不了這個盟友。家父的墳，我順路去掃一掃。",
    ],
    allyAsk: [
      "@lord:zhugeliang You know how my father died, {who}. I've left all that at your gate, with my sword. The Chancellor asks you for an alliance.|{who}知道我父親是怎麼死的。這筆帳連同佩刀，我都留在門外了。丞相派我來，是求結盟。",
    ],
    allyPitch: [
      "@lord:zhugeliang Your people killed my father, {who}, and still I sit here and ask for peace. If I can do it, so can you. Wei is the real enemy.|家父死在貴國手裡，今日我照樣坐在這裡求和。{who}，我做得到，您也做得到。真正的敵人是魏。",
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
      "@fall Your lord's got one town left! I could knock the gate down by sneezing! Come out first, so that nothing falls on you!|你主公就剩這一座城了！那城門，我打個噴嚏都能震塌！你先出來，別砸着！",
    ],
    spyCaught: [
      "What gave me away? ...My voice? The whole town heard me? Through TWO walls? HA! Really?|俺是怎麼露的餡？……俺這嗓門？全城都聽見了？隔着兩道牆？哈！當真？",
    ],
    spyTrap: [
      "A SPY! Sorry, everybody. I know it's the middle of the night. But it IS a spy!|有奸細！對不住啊各位，我知道是半夜。可真的是奸細啊！",
      "@vslord:sunquan My father was murdered in the night, and the two who did it ran off to Wu. And you're from Wu, {who}. ...Put your hands up.|我爹夜裡叫人害了，那兩個兇手就逃去了東吳。{who}，你也是東吳來的。……手舉起來。",
    ],
    allyGo: [
      "@lord:zhugeliang To Wu? That's where they ran to, the two who killed my father. ...I'll go. I'll keep my hands up my sleeves the whole time.|去東吳？害我爹的那兩個，當年就是往那兒跑的。……我去。兩隻手，我從頭到尾揣在袖子裡。",
    ],
    allyAsk: [
      "{who}! They told me to count up to ten before I say anything! ...Nine. Ten. Right! Let's be allies!|{who}！他們叫我開口之前，先數到十！……九，十。好了！咱們結盟吧！",
    ],
    allyPitch: [
      "I've wanted to fight you for years! Some mornings I still do! But there's Wei as well, and there's only one of me!|我想跟你們打，想了好些年！有幾天早上起來還想！可還有個魏呢，我就一個人，打不過來！",
    ],
  },

  liuzhang: {
    spyTrap: [
      "Oh! I beg your pardon, I thought that this was the pantry. ...Are you a spy, {who}? You'd better have some duck.|哎呀！對不住，我當這是廚房。……{who}，你是奸細嗎？那，先吃點鴨子吧。",
      "@vslord:liubei Did my cousin Liu Bei send you? He might simply have asked me. I'd have said yes, and been sorry later. ...Now I must arrest you.|是我宗兄劉備叫你來的？他問我一聲就好了，我準會答應，再後悔一整夜。……現在只好抓你了。",
    ],
  },

  zhangren: {
    spyTrap: [
      "Stand still, {who}. Four archers are aiming at you, and they have followed you since you came in at the gate.|{who}，別動。四張弓正對着你，從你進城門起，就一路跟着了。",
    ],
  },

  yanyan: {
    spyTrap: [
      "Sit down. You're caught. At my age one doesn't sleep, and you'd be surprised how much there is to see in the middle of the night.|坐下吧，你跑不了。我這把年紀，夜裡睡不着，四更天能看見多少東西，說了你都不信。",
    ],
  },

  wuyi: {
    spyGo: [
      "The road to {who} takes two days in the dry, and four in the wet. I'll tell you five, Chancellor, and be early.|去{who}那裡，晴天兩日，雨天四日。丞相，我報五日，好早到。",
    ],
    spyAsk: [
      "Forgive me, {who}. I had a speech ready, and your stairs knocked it out of me. In short, I came secretly, and I'd like to talk.|{who}，見諒。我備了一篇話，爬完你這樓梯，全忘了。總之，我是悄悄來的，想跟你談談。",
    ],
    spyPitch: [
      "@lord:zhugeliang I held a pass for Liu Zhang till holding it did nobody any good. Then I came over. The market was open again next day. Do the same.|我替劉璋守過關，守到再守對誰都沒好處，才歸順過來。第二天，集市照開。你也不妨如此。",
      "@fall Your lord's last town is like a house in a flood. The water won't stop out of politeness. Come up to our side. It's higher.|你家主公就剩這座城，好比大水淹到門口了，別指望它跟你客氣。上我們這邊來，地勢高些。",
    ],
    spyCaught: [
      "I saw them shut the gate behind me, and I thought, that will make it a long way home. And so it has.|進來時，我看見城門在後頭關上了。心想，這下回家的路遠了。果然。",
    ],
    spyTrap: [
      "I saw you come over the wall, {who}, and I let you walk the whole length of it. I thought that you'd be too tired to run by now.|{who}，你一翻牆我就看見了，讓你把整圈城牆走完。我想，這會兒你也該跑不動了。",
    ],
    allyGo: [
      "I'll go down through the gorges to {who}, Chancellor. Going is quick. Coming back against the stream is slow. Don't worry if I'm late.|我順峽而下去見{who}，去時快，回來逆流，慢。丞相，我若回得遲，不必擔心。",
    ],
    allyAsk: [
      "There's a river between us, {who}, and we have fought each other on it. That is over now. I've come to ask for an alliance.|{who}，你我隔着一條江，江上打過仗，也燒過火。那些事過去了，我是來求結盟的。",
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
      "You're wasted here, {who}. I can find you a better post on our side, and nobody will ask any questions. I'm good at arrangements.|{who}，你在這裡是大材小用。到我們那邊，好職位我替你安排，辦得乾乾淨淨，沒人會多問。",
      "@gold There's no name on this gold, and no date. If anybody asks, it was always yours. I have a paper that says so.|這些金子上沒有名字，也沒有日子。有人問起，它本來就是你的。文書我都備好了。",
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
      "I have two copies of the treaty, {who}. In one of them, the alliance was all your idea. I thought that you might care to keep that one.|{who}，盟書我帶了兩份。有一份寫明，結盟全是您的主意。我想，您或許願意留那一份。",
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
      "You came past my sleeping sentries, {who}? They were only pretending! Everybody falls for it! Sit, have some melon, and talk.|{who}，你從我那些睡着的哨兵中間過來的？他們是裝睡！人人都上當！坐，吃瓜，說說你來做什麼。",
    ],
    spyJoin: [
      "My men have lain in the sun for months, pretending to sleep, and nobody tells us why. ...If they can come too, yes. I'll wake them.|弟兄們躺着裝睡幾個月了，也沒人說是為了什麼。……他們也能一起去的話，行，我這就叫他們起來。",
    ],
    spyNo: [
      "No! I've lain in this grass for months, to lure your side out to fight. I'm not getting up now, just to join you!|不去！我在這草地上躺了幾個月，就為引你們出來打。倒叫我爬起來，投到你們那邊去？",
      "@there:luxun No! If Lu Xun wants me, he can come out here and fight for me. I've been shouting at him for weeks!|不去！陸遜想要我，自己出營來打。我朝他喊了多少天了，他理都不理！",
    ],
  },

  zhangni: {
    spyGo: [
      "I'll go round by the villages, Chancellor. {who} will hear that I'm coming before I've left, and that's good manners.|我從寨子裡繞過去，丞相。人還沒動身，{who}就聽說我要來了。這才叫有禮數。",
    ],
    spyAsk: [
      "I brought your sentry a scarf from his mother, {who}. I know her well. That's how I got in. Now, may I have a word with you?|{who}，你那哨兵的娘託我捎條圍巾給他，我就是這麼進來的。現在，可以跟你說幾句話嗎？",
    ],
    spyPitch: [
      "I've never broken a promise to the hill villages. Ask them. So you may believe me, when I say that my lord will treat you well.|我答應山寨的事，沒有一件沒辦到，你儘可去問。所以我說主公會厚待你，你也信得過。",
      "@mate {friend} sent you half of a notched stick, {who}. It means: I've kept the other half, and I'm waiting for you to bring this one.|{who}，{friend}託我帶來半截刻了記號的木頭。意思是：另外半截還收着，等你來合上。",
    ],
    spyCaught: [
      "Might we take the stairs slowly? It's the knee. You have my word that I won't run. I couldn't.|下樓梯能不能慢些？我這膝蓋不行。我保證不跑。想跑也跑不了。",
    ],
    allyGo: [
      "I'll go, Chancellor. I'll bring you an answer from {who}, and whatever they take down there for the knees.|我去，丞相。{who}的回話我帶回來，順便再討帖治膝蓋的藥。",
    ],
    allyAsk: [
      "In the south we seal an alliance with a notched stick, {who}. We split it, and each side keeps a half. I've brought one. Will you?|{who}，我們南中結盟，在木頭上刻個記號，劈成兩半，各執一半。木頭我帶來了。您可願意？",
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
      "You'll be wondering how I got in, {who}. I walked. If a man looks tired enough, nobody stops him. May I sit down and talk?|{who}，你想問我怎麼進來的？走進來的。一個人看着夠累，就沒人攔。我坐下說幾句，行嗎？",
      "@vs:zhoucang It's me, Zhou Cang. We wore the yellow scarf together, until we found somebody better to follow. I've come to talk about that.|周倉，是我。當年咱倆一起裹黃巾，後來才找着更值得跟的人。我來，就是想跟你說說這個。",
      "@vs:guanyu,year>=200 I offered to follow you once, General, and you thanked me, and rode on. I've come to offer again.|將軍，當年我說要跟您走，您謝過我，騎馬走了。我再來說一回。",
    ],
    spyHear: [
      "Sit down. I've walked a long way to ask for something, too, once or twice. I know what your feet feel like.|坐吧。為求人一件事走遠路，我也走過。你的腳是什麼滋味，我知道。",
      "@there:guanyu From Guan Yu's side? Does he still read this late, and let nobody trim the lamp? ...Go on, {who}. I'm in no hurry.|從關將軍那邊來的？他還是讀書讀到這麼晚，不許人剪燈花？……{who}，說吧，我不急。",
      "@lord:zhangjiao Lower, {who}. They pray next door until the third watch. ...Some of them still believe it, you know.|{who}，再小聲些。隔壁禱告要到三更。……他們有些人，到現在還是真信的。",
    ],
    spyPitch: [
      "You can be on the wrong road for years, and still walk back. I did it. It only looks long until you start.|走錯了好些年，照樣走得回來。我就是。路看着長，那是還沒動腳。",
      "@vslord:zhangjiao I wore the yellow scarf, too. The hunger was real, but the new heaven never came. Come to us, and have something to eat.|黃巾我也裹過。餓是真的，那個新天，卻從沒來過。到我們這邊來吧，先吃頓飯。",
      "@fall Your lord has one town left. It isn't courage that you need now. It's somebody outside who will come for you. Well. I've come.|只剩一座城的時候，要的不是膽量，是外頭有個肯來的人。你看，我來了。",
      "@unhappy I've known people stay unhappy for years, because leaving looked hard. It is hard, but only for a day. Come on.|有人在不痛快的地方一待好些年，就因為走出去難。難是難，也就難那麼一天。走吧。",
    ],
    spyJoin: [
      "I changed sides once, and I swore that it was the last time. ...But there's nothing left for me here. Lead on.|我換過一回主，發誓那是最後一回。……可這裡，也沒什麼值得我留了。帶路吧。",
      "@there:guanyu Guan Yu is there? I'd walk any distance to hold that man's stirrup. Let me lace my boots.|關將軍在那邊？為了替他牽馬鐙，再遠我也走。等我把靴子繫好。",
      "@lord:zhangjiao We were promised a new heaven. I'd settle for an old roof, and an officer who doesn't steal the rice. Yes.|他們許過我們一個新天。我只要一片舊屋頂，一個不貪軍糧的上官。行，我跟你去。",
    ],
    spyNo: [
      "No. I'm the one who's still there in the morning. It isn't much, but they've got used to it.|不了。天亮時還在的那個人，總是我。這算不得什麼，可大家都習慣了。",
      "No, {who}. Save your breath for the road home. I've walked away from a good many places in my life. Not from this one.|不走，{who}，省口氣趕路吧。我這輩子從許多地方走開過。這一處，我不走了。",
      "@year>=220 No. I broke out through a ring of spears once, to fetch help for my own side. I shan't stroll out by an open gate to leave them.|不去。為了替自己人搬救兵，我從重圍裡殺出去過。如今門開着，叫我丟下他們走，我做不來。",
      "@vslord:zhangjiao You had me once. I was young, and I hadn't eaten. I've had my supper tonight. No.|我跟過你們一回。那時年輕，肚子又空。今晚我吃過飯了。不去。",
    ],
    spyTrap: [
      "I was up on the roof over your heads, mending a leak. I heard every word, {who}. Better come quietly.|我正在你們頭頂上補漏，{who}，你們的話我全聽見了。別動手，跟我走吧。",
    ],
    spyCaught: [
      "I walked in, so I'll walk down. Is there soup? There's generally soup.|我走着進來的，也走着下去。有湯沒有？一般都有湯。",
    ],
    spyCell: [
      "I've been in cells with a worse draught than this, {lord}. Ask what you like. I've nowhere to be.|比這更漏風的牢，我也住過。{lord}，想問什麼就問，我又沒別處要去。",
    ],
    spyLetter: [
      "{lord}. I've mended the east roof, and now I'm going. I'm not angry. I've only found a road that I like better. Liao Hua.|{lord}：東邊屋頂補好了，我也走了。不是賭氣，只是找着一條更想走的路。廖化。",
    ],
    allyGo: [
      "@lord:zhugeliang I went to fetch help for Guan Yu once, Chancellor, and came back with none. This time I mean to bring an ally home.|丞相，當年我替關將軍搬救兵，空着手回來。這回去求盟友，我一定要求成。",
    ],
    allyAsk: [
      "@lord:zhugeliang I was at Maicheng, {who}, when your people killed Guan Yu. I haven't come about that. I've come to ask for an alliance.|{who}，貴國在麥城害了關將軍，那年我就在城裡。今日不談這個。我來，是求結盟。",
    ],
    allyPitch: [
      "@lord:zhugeliang When our two houses last stood together, we burned Cao Cao's whole fleet at Red Cliffs. I remember it. We could do it again.|當年兩家聯手，在赤壁燒了曹操的大船隊。還記得的人不多了，我記得。再聯手，就能再勝一回。",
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
      "@vslord:liubei,there:zhangfei,!vs:zhangfei From Liu Bei? Has he still got Zhang Fei, the one with the voice? ...Speak freely, {who}! From over there!|劉備派你來的？那個大嗓門的張飛還在他那兒嗎？……{who}，有話儘管說！站那邊說！",
    ],
    spyJoin: [
      "I'll come over tonight, and I'll bring you the whole TOWN! Two towns! How many have you got room for?|我今夜就投過去，把整座城也獻上！兩座！你們那兒放得下幾座？",
      "@vslord:liubei Tell Liu Bei that he's got TEN THOUSAND more men! One of them's me! ...So are the rest!|告訴劉備，他今夜添了一萬兵馬！頭一個是我！……剩下的，也是我！",
    ],
    spyNo: [
      "Buy XING DAORONG? There isn't that much money in the world! ...How much were you going to say? ...No! There ISN'T!|想收買我邢道榮？天下沒有那麼多錢！……你本來打算說多少？……不行！就是沒有那麼多！",
      "@vslord:liubei No! I'm not afraid of Liu Bei! Or of Zhuge Liang and his fan! But if Zhang Fei asks... then I was out!|不去！劉備我不怕，諸葛亮搖他的扇子，我也不怕！要是張飛問起……就說我不在家！",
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
      "This whole camp is short of water, {who}, and you aren't even thirsty. You've come from the enemy's side. Guards!|滿營都缺水，人人嘴唇乾裂，就你不渴。{who}，你是從敵營那邊過來的吧。來人！",
    ],
  },

  zhangnan: {
    spyTrap: [
      "I told them that there'd be a spy within ten days. This is the twelfth day, {who}. You might have hurried.|我跟他們說，十天之內必有奸細。{who}，今天都第十二天了。你也不早點來。",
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
      "All right, I'm coming. I've hunted everything there is on these hills. Can I bring my fork? ...Then that's me packed.|行，我去。這一帶的獵物都打完了，待着也悶。飛叉能帶着嗎？……那我收拾好了。",
      "@there:zhaoyun Zhao Zilong's with you? I'd sooner stand behind that man than in front of him. I've thought it over for some time. Yes.|趙子龍在你們那邊？那個人，我寧可站他後頭，也別站他前頭。這事我想過好些天了。行。",
    ],
    spyNo: [
      "No. The hunting's too good here just now. Ask me again when the hares have all gone to ground.|不去。這陣子獵物正肥，捨不得走。等兔子都鑽了洞，你再來問我。",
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
      "Right, I'll come. I've shut gates for other people all my life. ...There, the keys are on the hook. Funny, how light one feels.|好，我去。替別人關了一輩子門，也該自己出一回門了。……鑰匙掛好了，人一下子輕了，怪得很。",
    ],
    spyNo: [
      "You want me to go out? After lock-up? And who'd let me back in? No.|叫我出城？落了鎖還出城？回頭誰給我開門？不去。",
    ],
    spyTrap: [
      "Forty people came in at the gate today, and forty-one went to supper. I'll trouble you to stand up, {who}.|今日進城四十人，吃晚飯的有四十一個。{who}，勞駕站起來。",
    ],
    spyCaught: [
      "Caught by a door! Your side gate sticks. I got it open, and then it wouldn't shut behind me. You want to see to that.|竟栽在一扇門上！你們那扇側門不靈，推得開，關不回去，才叫人瞧見了。該修修了。",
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
      "Nobody opens a gate for me here. On your side, would they do it? ...They would? Then I'll take my seal, and come.|在這裡，我回城都沒人肯開門。到了那邊，他們肯嗎？……肯？那我拿上官印，跟你走。",
    ],
    spyNo: [
      "I've told everybody that I'd never give in. If I did it now, they'd all have been right about me. No.|我跟人人都說了，決不投降。如今一降，豈不是他們都看準我了？不去。",
      "@vslord:liubei No. I'm a governor of the Han, and your lord says that he's a man of the Han. So why does he bring an army to my wall?|不去。我是漢室的太守，你主公也說自己是漢室的人。那他帶兵到我城下來做什麼？",
    ],
    spyTrap: [
      "I heard whispering. I always think that it's about me. ...It's only a spy? Oh, thank heaven.|我聽見有人嘀咕，總疑心是在說我。……只是個奸細？謝天謝地。",
    ],
    spyCaught: [
      "Of course I'm caught. The one night in my life when I did something bold! I ought to have stayed at home.|果然給捉住了。這輩子難得大膽一回，早知道就該待在家裡。",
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
      "Well, since you ask so kindly, yes. I'll just leave a note, to say that I'm sorry. ...Would you mind if my son came, too?|您說得這樣客氣，那好吧。我留張字條，賠個不是。……犬子也一道去，您不介意吧？",
    ],
    spyNo: [
      "I'd like to say yes. I always like to say yes. That's how I know that I had better not. I'm so sorry.|我是想答應的。誰來，我都想答應。所以我才知道，這回不能。實在對不住。",
      "@with:xingdaorong,vslord:liubei No, thank you. General Xing says that he'll beat you all tomorrow. I doubt it, but it would be rude to go before he has tried.|不去了。邢將軍說，明日便能大勝你們。我也不大信，可他還沒打我就走，未免失禮。",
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
