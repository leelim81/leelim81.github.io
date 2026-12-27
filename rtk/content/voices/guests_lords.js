// The lords' own words when an officer walks out on them (`robbed`), or walks in and asks for a place (`hostHear`, `take`, `turnAway`, `condemn`). docs/VOICES.md, "An officer who changes sides alone".
export default {
  // ---- the great lords ----
  caocao: {
    robbed: [
      "@stole {who} has walked out through my own gate with my {item}! Punish the guards. But what nerve! I wish it had been used on my side.|{who}盜了我的{item}，竟從城門大搖大擺走了出去！守門的該罰。這份膽量若肯替我用，該有多好！",
      "@!stole {who} has left me, and taken nothing. Burn the letter. And do not ask who else is thinking of going. I had rather not know the names.|{who}走了，什麼也沒拿。信燒了罷。還有誰也想走，不必去查。查出名字來，我反倒睡不着。",
      "@vs:guanyu,!stole Guan Yu is gone, and he has left behind every gift that I ever gave him. He comes and goes in the open. Learn from that man, all of you.|雲長走了，我送的金銀錦袍，一件也沒帶。來去明白，真丈夫也！汝等皆當效之。",
      "@vs:xiahoudun/xiahouyuan/caoren,!stole {who} is my own kin, and rode with me from the very first day. Bar no gate tonight. One's own blood may still turn round on the road.|{who}是我自家骨肉，起兵頭一日便跟着我。今夜城門別關。自家人，說不定走到半路便回頭了。",
    ],
    hostHear: [
      "I have officers who drink, {who}, and officers who gamble, and I forgive it. But I must know this: will you still be here next year?|我手下好酒的有，好賭的也有，{who}，我從不計較。我只想弄明白一件：你今日來投我，明年可還在？",
      "@year>=201,!vs:xuyou When Xu You left Yuan Shao, I ran out barefoot to meet him, and his advice won me the war. Can you do as much for me, {who}?|當年許攸離了袁紹來投，我赤着腳跑出去迎，憑他一條計，大破袁軍。{who}，你可也有這樣的本事？",
      "@stole So you took {their}'s {item} as you left, {who}. A fine present. But I own fine things too. Must I have them counted tonight?|這是{their}的{item}，你順手取來的，{who}？好禮。只是我家的寶物，今晚要不要點一遍？",
      "@vslord:liubei People follow Liu Bei when he has neither land nor food, {who}, and yet you left him. Before I trust you, I must understand why.|劉備無地無糧的時候，也有人死心跟着他。{who}，你卻走了。這件事我得先弄明白，才敢用你。",
    ],
    take: [
      "Stay, {who}. I shall not ask what you called me while you served {their}. What I called you was probably worse. You start work tomorrow.|留下罷，{who}。你在{their}那裡罵過我什麼，我不問。我罵你的，多半更難聽。明日便來辦事。",
      "@year>=201 I once found letters that my own officers had sent to the enemy. I burned them unread. Your past goes into the same fire, {who}. Stay.|當年我搜出部下暗通敵營的書信，一封沒看，全燒了。{who}，你的舊事，也一併燒了罷。留下。",
      "@stole You may stay, {who}, and I shall keep the {item}. But I pay for talent, not for theft. Next time, bring me something that you did yourself.|你留下，{who}，{item}我收了。不過我賞的是本事，不是手腳快。下回，拿你自己的功勞來領賞。",
      "@vs:guanyu Yunchang! I have wanted this since the day I first saw you. Stay. And if you ever wish to leave, go by the front gate. Nobody will stop you.|雲長！自初見那日，我便盼着今天。留下罷。他日你若要走，只管走正門，我絕不教人攔你。",
    ],
    turnAway: [
      "No, {who}. I am suspicious by nature. I should have you watched day and night, and we should both be tired of it. Go, while it is light.|不成，{who}。我生性多疑，留下你，便要日夜派人盯着，你累，我也累。趁天還亮，走罷。",
      "@year>=197,!vs:liubei When Liu Bei came to me with nothing, I was told to kill him, and I would not. You may go unharmed too, {who}. But I have no place for you.|當年劉備來投，有人勸我殺他，我沒答應。{who}，我也不害你。只是我這裡沒有你的位子，走罷。",
      "@stole If I took you in, {who}, my whole army would think that theft buys a good post. I will not have it. Take the {item} with you, and go.|我若收了你，{who}，全軍都要學樣，以為偷了{item}便能換個前程。這個頭我不開。帶着它，走罷。",
    ],
    condemn: [
      "I would sooner wrong the world than let the world wrong me. You betrayed {their}, {who}, and I should be next. Behead this traitor!|寧教我負天下人，休教天下人負我。{who}，你今日負了{their}，來日便要負我。推出去，斬！",
      "@stole You stole {their}'s {item}, {who}, and came to me for a reward? Call my officers. Let them all see how a thief ends. Bring the axe.|偷了{their}的{item}，還來我這裡領賞，{who}？叫眾將都來看看，做賊是什麼下場。斬！",
      "@turncoat You have changed lords before, {who}, and you will do it again. If I send you away, somebody else will suffer for it. Behead this one.|你換主公，這不是頭一回了，{who}。放你去下一家，不過再害一個人。到我這裡為止罷。推出去斬了。",
    ],
  },
  liubei: {
    robbed: [
      "@stole Let nobody call {who} a thief in my hearing. I would have given the {item} to a friend who asked. I have lost the friend, and that is worse.|別在備面前罵{who}是賊。那{item}，開口要，備便給了。備丟了一個朋友，這才教人難過。",
      "@!stole {who} has gone, with no food for the road. Somebody ride after, with a horse and a bag of rice. Say goodbye for me, and do not argue.|{who}走了，連乾糧也沒帶。快派人追上去，送一匹馬、一袋米，替備道個別。別攔，也別吵。",
      "@vs:guanyu/zhangfei,!stole {who} and I swore in the peach garden to die on the same day. This must be a mistake. I shall sit up at the gate tonight, and wait for him.|桃園之中，備與{who}立過誓，但願同年同月同日死。這裡頭必有誤會。今夜備不睡，就在城門口等他。",
    ],
    hostHear: [
      "Sit down, {who}, you look worn out. But if I keep you, people will say that I steal other lords' officers. Let me think what is right.|{who}一路辛苦，先坐。只是備若留下你，世人便要說，劉備專挖別家的人。容備想想，怎樣做才對。",
      "@stole The {item} belongs to {their}, {who}. I never asked for it, and I am ashamed to look at it. Did you think I would not see you without it?|{item}是{their}的，{who}，備看一眼都覺得慚愧。你莫非以為，不帶禮來，備便不肯見你？",
      "@grief I am so sorry about {dead}, {who}. That is what drove you here, and you are still grieving. Is it not too soon to choose another lord?|{dead}的事，備聽了很難過，{who}。你為此離家，此刻心還是痛的。這時候另擇主公，會不會太早？",
      "@turncoat,year>=196,!vs:lubu You have served more than one lord, {who}. So have I, whenever I had nowhere to live. But I always longed for a home of my own. Do you?|你跟過不止一位主公，{who}。備也是，走投無路時，東家住住，西家住住。可備一直想有個家。你呢？",
    ],
    take: [
      "Stay with us, {who}. If you still have a good word for {their}, say it freely here. I am slow to trust those who only curse their old lord.|留下吧，{who}。{their}的好處，你若還記着，在這裡儘管說。一來便罵舊主的人，備倒不敢信。",
      "@stole,!fall You may stay, {who}. I shall keep the {item} safe, and not use it. On the day when I make peace with {their}, it goes home.|你留下吧，{who}。這{item}，備代為保管，絕不動用。哪一日同{their}講和了，便送還。",
      "@vs:machao They call you Ma Chao the Splendid, and now I see that it is true! Stay with me, Mengqi. I am so glad that I hardly know what to say.|人言錦馬超，名不虛傳！孟起，你肯來，備歡喜得話都說不好了。留下吧，往後你我同進同退。",
      "@fall Your lord's house has fallen, {who}, and you have nowhere to go. I have walked that road more than once myself. It ends here. Stay with us.|主家敗了，無處可去，這條路，備自己走過不止一回。{who}，不必再往前走了，就在這裡住下吧。",
    ],
    turnAway: [
      "I must refuse you, {who}, and it hurts me. My people live by trusting one another, and they do not trust you yet. Take a horse, and food.|備不能留你，{who}，這話實在難出口。跟着備的人，全憑一個信字，他們還信不過你。馬和糧，請帶上。",
      "@!fall Go back to {their}, {who}, and say there what you have said to me. I cannot keep somebody who left without a proper farewell. Forgive me.|回{their}那裡去吧，{who}，把對備說的話，當面再說一遍。不辭而別的人，備留不得。請見諒。",
      "@stole No, {who}. If I kept you, I should have to look at that {item} every day, and be ashamed. Please take it back to its owner.|恕備不能留你，{who}。留下你，便要日日對着這{item}，日日心中有愧。請把它送還原主吧。",
    ],
    condemn: [
      "I weep for you, {who}, and yet you must die. You broke faith with {their}, and I cannot stake the lives of my people on trusting you.|備為你落淚，{who}，可還是要殺你。你背棄了{their}，備不能拿滿城百姓的性命，來賭你一個人。",
      "@stole If you had stolen from hunger, {who}, I would let you go. But {their} fed you well, and still you stole. The law says death. Forgive me.|若是餓極了才偷，{who}，備便放了你。可{their}待你不薄，你還是偷。依軍法，當斬。莫怪備。",
      "@vs:lubu,year>=193 You called Ding Yuan your father, Lu Bu, and then Dong Zhuo, and you killed them both. I have a city to protect. I dare not spare you.|奉先，你先拜丁原為父，又拜董卓為父，兩個都死在你手裡。備身後還有一城的人，不敢饒你。",
    ],
  },
  sunjian: {
    robbed: [
      "@stole {who} has made off with my {item}! At seventeen I chased a whole gang of pirates by myself. Does one thief think that I've grown slow?|{who}捲走了我的{item}！我十七歲那年，一個人便追散了一夥海賊。如今一個賊，也當我追不上？",
      "@!stole So {who} has left us. Strike the name off the roll, and not another word about it. Nobody marches with me who doesn't want to be here.|{who}走了。名冊上劃掉，誰也別再提。跟着我打仗的，從來都是自己願意，沒有一個是綁來的。",
      "@vs:zumao/chengpu/huanggai/handang,!stole {who} took wounds for me when I had no land and no name. If it has come to this between us, then I am the one who did wrong.|我無名無地的時候，{who}便替我挨過刀箭。如今竟鬧到這一步，錯的必是我，不是他。",
      "@vs:sunce,!stole My eldest boy has walked out on me? I couldn't sit still at his age either. He'll send word as soon as he's won a battle. ...He had better!|策兒自己走了？我像他這麼大時，也在家裡坐不住。等他打了勝仗，自會捎信回來。……他敢不捎！",
    ],
    hostHear: [
      "You walked out on {their}, {who}. In battle you'd be standing right behind me. So I have to know: did you ever leave a comrade on the field?|你丟下{their}走了，{who}。真上了陣，你就在我背後。我得先問明白：你在陣上丟下過弟兄沒有？",
      "@stole You stole {their}'s {item}, {who}? I've taken plenty from my enemies, but by daylight, with my banner up. I'm not sure what to make of you.|{their}的{item}，是你偷的，{who}？我也搶過敵人，可都在大白天。你這一種，我拿不準。",
      "@able The whole realm knows your name, {who}. Half of me wants you in my front line. The other half asks why {their} couldn't keep you.|你的大名誰不知道，{who}。我恨不得明日就叫你打頭陣。可我又想，{their}怎麼竟留不住你？",
      "@vslord:dongzhuo,year>=191 When Dong Zhuo burned Luoyang and dug up the emperors' tombs, {who}, I filled them in with my own hands. And you were serving him then.|董卓火燒洛陽，挖了歷代皇陵，是我親手填回去的，{who}。那時你還跟着他。你說，我該怎麼看你？",
    ],
    take: [
      "You're in, {who}. We've one rule here: when I charge, you charge. Nobody will talk about {their}, unless you bring it up yourself.|收下你了，{who}。規矩只有一條：我往前衝，你就跟着衝。{their}的事，你自己不提，沒人會提。",
      "@stole Stay, {who}. As for the {item}, it goes to whoever is first over the next enemy wall. If you'd like it back, you know what to do!|留下吧，{who}。至於{item}，下回攻城，誰頭一個登上城牆就歸誰。你若捨不得，自己去掙回來！",
      "@vslord:dongzhuo,year>=190 Whoever turns away from Dong Zhuo still has a conscience. Stay, {who}. When I march against that tyrant, you shall show me the way.|肯離開董卓的人，良心還在。留下吧，{who}。哪天我去討伐那國賊，你來給我帶路。",
      "@vs:zhouyu,with:sunce Zhou Yu! My son Ce has told me for years that you'd come to us one day. He's shouting it all over the camp already. Of course you may stay!|周瑜！我家策兒說了好些年，說你早晚會來。這會兒他已嚷得全營都知道了，我還能說不麼？留下！",
    ],
    turnAway: [
      "No, {who}. I fight in the front rank, so whoever rides behind me holds my life. I don't trust you that far. Go. Nobody will touch you.|不成，{who}。我打仗衝在最前頭，跟在後面的人，手裡就捏着我的命。我還信不過你。走吧，沒人動你。",
      "@turncoat {their} wasn't the first lord you left, {who}. My sons will need officers who stay, and you don't. No, then. Let's part without a quarrel.|{their}也不是你丟下的頭一個主公了，{who}。我的兒子，要靠留得住的人。你走吧，好聚好散。",
      "@stole Take the {item}, {who}, and go. My men share out what they win in battle. I won't have them learn that stealing is quicker.|帶上{item}，走吧，{who}。我的兵，分的是陣上拿命換來的東西。我不想教他們知道，偷更快。",
    ],
    condemn: [
      "I've buried good men who kept their word, {who}. You broke yours to {their}. If I let you live, I couldn't face their graves again. Strike!|守信而死的弟兄，我親手埋過多少，{who}。你卻負了{their}。留你活着，我沒臉去上墳。斬！",
      "@!vs:dongzhuo,year>=190 Dong Zhuo once defied our commander, {who}. I said, behead him. The commander wouldn't, and the realm paid for it. I won't make his mistake.|當年董卓抗命，我勸上官斬了他，上官心軟，害苦了天下。{who}，對叛主的人，我不心軟。推出去，斬！",
      "@stole You deserted your lord, {who}, and you robbed him as well! In my camp you'd die for either one. Call out the army. Let them all see it.|背主是一條，偷盜又是一條，{who}。在我營裡，犯哪一條都要掉腦袋，你倒犯齊了。集合全軍，當眾斬！",
    ],
  },
  sunce: {
    robbed: [
      "@stole Ha! {who} walked off with my {item}, and I never noticed! That's really funny. ...No, it isn't. I loved that {item}. Saddle my horse!|哈！{who}摸走了我的{item}，我竟沒發覺！真好笑。……不，不好笑。那是我的心愛之物！備馬！",
      "@!stole {who} has left me? But I thought that we were friends! I've been telling everybody so! ...It seems that I was the only one who thought so.|{who}走了？我還當我們是好朋友呢！逢人便這麼說！……原來只有我一個人這麼想。",
      "@vs:taishici,!stole,year>=196 Taishi Ci is gone? He left me once before, and swore to be back by noon, and at noon he came. Set up a sundial. I'll wait for him again.|子義走了？從前他也走過一回，說好日中必還，果真日中便回來了。去，立竿看日影。這回，我還等他。",
      "@vs:zhouyu,!stole Zhou Yu, gone? We grew up in one house, with one purse between us! He calls my mother his mother! How can he leave me? I'm half of him!|公瑾走了？我們從小住一座宅子，錢一塊兒花，他管我娘也叫娘！他怎麼走得了？我就是半個他呀！",
    ],
    hostHear: [
      "You look me in the eye, {who}, and I like that. But they all say that I trust people too fast, so today I'm going slowly. It's very hard!|你說話時看着我的眼睛，{who}，這我喜歡。可人人都說我信人太快，今天我要慢慢來。……真難熬！",
      "@stole You stole the {item}, {who}, and you tell me so to my face? Most people would've hidden it. Are you honest, or only bold? I can't tell yet!|{item}是偷來的，你竟當面告訴我，{who}？換了旁人，早瞞着了。你是老實，還是膽大？真難說！",
      "@able It's you, {who}? At my own door? I've always wanted to fight you! Now I don't know whether to pour you a drink or to fetch my spear.|是你，{who}？竟到我門上來了？我一直想跟你打一場！這下可好，該請你喝酒，還是該去拿槍？",
      "@vslord:yuanshu,year>=195 You were with Yuan Shu, {who}? So was I, and I couldn't bear it either! But I left him to win land of my own. What do you want?|你原先跟着袁術，{who}？我也跟過，一樣受不了！不過我離開他，是要自己打一片江山。你呢，想要什麼？",
    ],
    take: [
      "Done! You're one of us, {who}! We ride before sunrise, and we laugh all day. If you're ever in trouble, I'll come for you myself. I promise!|成了！{who}，你是自己人了！我們天不亮就出發，一路說說笑笑。哪天你有難，我親自來救，說話算數！",
      "@stole You stay, {who}, and so does the {item}! Only don't steal from me. If you like something, ask! I give most of my things away anyway.|你留下，{who}，{item}也留下！只有一樣，別偷我的。看上什麼，開口就是！我向來見人就送。",
      "@vs:taishici,year>=195 Ziyi! Last time we met, you got my helmet, and I got your halberd. That makes us even! Stay, and we'll never be on different sides again!|子義！上回交手，你摘了我的頭盔，我奪了你的短戟，算扯平了！留下，往後咱倆只站一邊！",
      "@year>=196 There's an officer in my camp who once split my saddle, trying to kill me. We're good friends now. So there's room for you too, {who}!|我營裡有員將，從前要殺我，一刀砍在我馬鞍上，如今是好朋友。{who}，連他我都容得，還容不下你？",
    ],
    turnAway: [
      "Sorry, {who}, but no. I've really thought about it, for once. With you behind me, I'd keep looking back, and I can't ride like that.|對不住，{who}，不成。這回我可是認真想過的。有你在身後，我老得回頭看，這馬就騎不痛快了。",
      "@stole No, {who}. My father's old soldiers are proud men, and they won't sit at table with someone who robbed a lord. Take the {item}, and go.|不成，{who}。父親帶出來的老兵，個個心高氣傲，不肯跟偷過主公的人同席。帶着{item}，走吧。",
    ],
    condemn: [
      "I'm not laughing now, {who}. My friends and I would die for each other. You ran out on {their}. That's a traitor's work, and traitors die!|這回我不笑了，{who}。我和弟兄們，誰都肯替誰送命。你卻丟下{their}跑了。推出去，斬！",
      "@stole,year>=195 They call me the Little Conqueror, {who}, so you thought I'd like a thief? What I want, I win in open battle. Cut off this thief's head!|人稱我小霸王，{who}，你便以為我愛跟賊作伴？我要的東西，都是堂堂正正打下來的。來人，把這賊斬了！",
    ],
  },
  sunquan: {
    robbed: [
      "@stole My {item} is gone, and so is {who}. I'm not going to shout. But I'll remember the day, and the hour, and who was on guard at the gate.|我的{item}不見了，{who}也不見了。我不發火。哪一日，什麼時辰，誰守的門，我都記下了。",
      "@!stole {who} argued with me in council only yesterday, and I enjoyed it. I never asked what lay behind it. I ought to have asked. Next time I will.|昨日議事，{who}還跟孤爭了幾句，孤聽得高興，竟沒問一聲，心裡還有什麼話。該問的。下回，孤要問。",
      "@vs:zhoutai,!stole,year>=197 Zhou Tai has a dozen scars, and he got them all saving my life. If he wants to go, he may go. But nobody here is to speak ill of him.|幼平身上十二處傷，都是為救孤落下的。他要走，便由他走。可誰敢說他一句壞話，孤不答應。",
      "@vs:zhugejin,!stole Zhuge Jin? That report is false. He would no more betray me than I would betray him. Go and ask again, and come back when you're sure.|子瑜走了？必是誤傳。孤不負子瑜，猶子瑜之不負孤也。再去打聽，弄清楚了再來回話。",
    ],
    hostHear: [
      "My father and my brother could always decide in a flash, {who}. I can't. You've left {their} for us. Let me look at that from both sides.|父兄遇事，向來當場便有決斷，{who}，孤做不到。你離了{their}來投孤，容孤把兩面都看一看。",
      "@year>=209,!vs:ganning/lingtong Gan Ning had killed one of my officers before he joined me, {who}. He's worth a fleet, but he brought a feud with him. What do you bring?|甘寧來投之前，殺過孤的部將，{who}。他抵得上一支水師，可也帶來一樁仇怨。你又會帶來什麼？",
      "@stole Never mind the {item}, {who}. I can see what that is worth. What I can't see yet is what you are worth, without it.|{item}先放一邊，{who}。它值多少，孤看得出來。可沒了它，你這個人值多少，孤還看不出來。",
      "@vslord:liubei,year>=211 Liu Bei borrowed a province from me and never gave it back, {who}. If I take his officer too, people will say that I'm collecting interest.|劉備借了孤的荊州，至今不還，{who}。孤若再收下他的人，旁人準要說，孤這是在收利息。",
    ],
    take: [
      "You may stay, {who}. I'll give you work, and see how you do it. In half a year, ask me if I trust you, and I'll give you an honest answer.|留下吧，{who}。先給你差事，做得如何，孤看着。半年之後，你來問孤信不信你，孤必說實話。",
      "@year>=201 My brother told me once that he was better in battle, but that I was better at choosing people and trusting them. I choose you, {who}. Stay.|兄長說過，兩軍陣前，孤不如他；舉賢任能，他不如孤。{who}，今日孤選中你了。留下吧。",
      "@stole Stay, {who}. The {item} will be entered in my books, and your name beside it. I want to remember how it came to us, and so should you.|留下吧，{who}。{item}登記入冊，旁邊寫上你的名字。它是怎麼來的，孤要記着，你也該記着。",
      "@vs:ganning Your coming makes me very happy, Gan Ning. How could I bear you a grudge? Old scores end at my door. From today nobody here may touch you.|興霸來此，大獲我心，豈有記恨之理？舊帳到孤的門口為止。從今日起，誰也不許動你。",
    ],
    turnAway: [
      "I can't, {who}. Most of my officers have served my family for two generations. I won't ask them to move over for a stranger. I'm sorry.|不成，{who}。孤這裡，多是跟了孫家兩代的舊人。要他們給一個生人讓位子，孤開不了口。見諒。",
      "@!fall If I kept you, {who}, {their} would have a good reason to march on me. I like to choose my own wars. A boat will take you across the river.|孤若留你，{who}，{their}便有了出兵的由頭。跟誰打，幾時打，孤要自己挑。備條船，送你過江。",
      "@stole Everybody would ask me where the {item} came from, {who}, and I'd have to say that it was stolen. No. Take it away, and yourself with it.|人人都要問，孤這{item}從何而來，{who}。難道叫孤說，是偷來的？不成。你帶着它，一起走吧。",
    ],
    condemn: [
      "I've turned it over and over, {who}, and it always comes to this: you betrayed {their}. I can't build on people like that. Take {who} out.|孤翻來覆去地想，{who}，總繞不過一件事：你背叛了{their}。這樣的人，孤不敢用。推出去，斬。",
      "@year>=209 See the corner missing from this table, {who}? I cut it off the day I stopped hesitating. I'm not hesitating now. Behead this traitor.|看見這張缺了角的桌案沒有，{who}？那是孤拔劍砍的，從那日起，孤不再猶豫。今日也是。推出去，斬！",
      "@stole You sold out {their} for the {item}, {who}. What would you want for my head? I don't mean to find out. Take this thief to the axe.|為了{item}，你便賣了{their}，{who}。孤這顆頭，你想賣多少？孤不想知道。推出去，斬！",
    ],
  },
  dongzhuo: {
    robbed: [
      "@stole My {item}! Whoever brings it back gets its weight in gold! Bring me {who} as well, and you get a county! Why are you still here? Ride!|我的{item}！誰追得回來，賞一般重的黃金！連{who}一起抓回來，再賞一個縣！還站着幹嗎？上馬！",
      "@!stole {who} left all my gold lying on the table, and ran? Nobody runs away from gold! There is some plot behind this. Shut the city gates!|{who}把我賞的金子全撂在桌上，人跑了？哪有人見了金子還跑的！這裡頭必有陰謀。關城門！",
      "@vs:lubu,!stole Lu Bu has left me? I gave him Red Hare! I called him my son! Bring him home. Tell him that I am not angry. ...Not very angry.|奉先走了？赤兔馬是我給的！我還認他做兒子！去，勸他回來。就說我不生氣。……就說，我不怎麼生氣。",
      "@vs:diaochan,with:lubu,!stole Diaochan has gone? My hall is full of dancing girls, and it looks empty to me. Search every house in the city! ...Begin with Lu Bu's.|貂蟬走了？滿堂歌舞，我看着竟是空的。全城給我挨家挨戶地搜！……先搜奉先家。",
    ],
    hostHear: [
      "Come closer, {who}. People who come to me want gold, or a place to hide, or my head. I have not made out yet which of them you are.|走近些，{who}。來投我的人，有的要錢，有的要躲禍，有的要我的腦袋。你是哪一種，我還沒看出來。",
      "@stole This {item} cost {their} an officer, {who}, and it cost you your good name. It is dear at the price. Now what is it going to cost me?|這{item}，{their}為它賠了一員將，你為它賠了名聲，{who}。這樣貴，又要我賠上什麼？",
      "@bare No gold, no map, no prisoner. You bring me only yourself, {who}, and you want to be paid. Stand still, then. Let me see what I am buying.|金子沒有，地圖沒有，俘虜也沒有，{who}，就帶了你自己，還要我出價。那站好了，讓我先看看貨。",
      "@vslord:yuanshao/yuanshu You were with the Yuans, {who}? They looked down on you, I suppose. They always looked down on me. But that does not make you useful.|你從袁家出來的，{who}？想必他們瞧不起你。他們也瞧不起我大半輩子。不過，光憑這個，還不算你有用。",
    ],
    take: [
      "You are mine now, {who}. You get a house, gold, and good wine. Leave me as you left {their}, and I shall find you, wherever you hide.|你是我的人了，{who}。宅子、金子、好酒，都有。要是像離開{their}那樣跑了，我掘地也找出來。",
      "@stole Ha! You robbed {their} blind! I have not laughed so much all year! I shall have the {item}, {who}, and you shall have the seat beside me!|哈！你偷了{their}？今年我還沒這麼笑過！{item}歸我，{who}，我身邊的座位歸你！",
      "@vs:lubu Lu Bu, my boy! Kill an ox! Open the wine! Horses, robes, gold, whatever the others would not give you, I have it here. Sit by me!|奉先，吾兒！殺牛，開酒！別家捨不得給你的，馬也好，袍也好，金子也好，我這裡全有。來，坐我身邊！",
      "@vslord:caocao/yuanshao/sunjian,year>=191 {their} called me a tyrant, and raised an army against me, and here is {who}, eating at my table! Sit down! I want him to hear of it!|{their}罵我是國賊，還起兵討我。如今{who}倒跑來吃我的飯！坐下！這事得傳到他耳朵裡去！",
    ],
    turnAway: [
      "My hall is full of people who smile at me, {who}, and I dare not turn my back on one of them. I want no more. Get out, while I let you.|滿堂的人個個對我笑，{who}，我一個也不敢拿背對着。用不着再添一個。出去，趁我還沒改主意。",
      "@bare,!able No gold, no name, no soldiers, {who}. Do you take my palace for an inn? There is the door. You are lucky that I dined well today.|沒錢，沒名，也沒兵，{who}。你當我這相府是客棧？門在那邊。算你走運，今天這頓飯我吃得高興。",
    ],
    condemn: [
      "I have bought many traitors, {who}, and I know the price of one. When a traitor comes to me for nothing, I smell a trap. Off with this head.|叛將我買過不少，{who}，什麼價錢我最清楚。白白送上門來的，我反倒不敢收。拖出去，砍了！",
      "@stole Whoever robs one master will rob the next, {who}, and I have far more to steal than {their} had. Cut off this thief's head!|偷過一個主子，就會偷下一個，{who}。我家可偷的東西，比{their}多得多。把這賊拖出去砍了！",
      "@vs:caocao,year>=190 Cao Cao! Last time you knelt there with a jewelled blade, and meant to stab me with it. You got away on my horse. Not today! Cut him down!|曹操！上回你跪在這裡，說是獻刀，其實要刺我，又騎着我的馬跑了。今天可沒有馬給你騎！砍了！",
    ],
  },
  yuanshao: {
    robbed: [
      "@stole {who} has stolen my {item}! Four generations of Yuans, and nobody ever dared! What is the punishment? ...Nobody knows? Go and find out!|{who}竟敢偷袁家的{item}！我家四世三公，從沒人敢！這該治什麼罪？……沒人知道？還不快去查！",
      "@!stole {who} has left me? If I send riders, I look petty. If I send none, I look weak. ...Well, gentlemen? Quickly, or it will be too late!|{who}走了？派人去追，顯得我小氣；不追，又顯得我好欺負。……諸位怎麼看？快說，再不說就追不上了！",
      "@vs:xuyou,!stole Xu You? We have been friends since we were boys! He gave me a plan, and I said that I would think it over. ...I was still thinking it over!|許攸走了？那是我少年時的朋友！他獻了條計，我說容我想想。……我這不是還在想麼！",
      "@vs:yanliang/wenchou,!stole I always told the other lords that with {who} beside me I feared nobody. Now {who} is gone, and they will hear of it. Is it cold in here?|我總對諸侯說，有{who}在，我誰也不怕。如今{who}走了，他們遲早要知道。……這堂上怎麼有點冷？",
    ],
    hostHear: [
      "You come to the house of Yuan, {who}, and that shows judgement. But did you leave {their}, or were you thrown out? People will ask me.|你肯來投袁家，{who}，足見眼光。只是，你是自己離開{their}的，還是給趕出來的？定有人要問。",
      "@!vslord:caocao,!vs:caocao,year>=196 I want to say yes, {who}. I also want to say no. Only do not run off to Cao Cao while I am thinking. People are always doing that to me.|我想答應你，{who}，又想不答應。容我想想。只是別趁我還在想，就跑去投了曹操。他們老是這樣對我。",
      "@stole,!fall The {item} belongs in a great family, {who}, and I am glad to see it here. But what do I say when {their} asks for it back?|這樣好的{item}，本該歸名門所有，{who}，來得正好。只是{their}若來討還，我該怎麼說？",
      "@vslord:caocao,year>=196 You left Cao Cao for me, {who}? People leave me for him. Nobody ever comes the other way. What is wrong with you? ...I mean, do sit down.|你離了曹操來投我，{who}？從來只有我的人往他那裡跑。你是不是哪裡不對？……我是說，請坐。",
    ],
    take: [
      "You may stay, {who}. There, I have decided, and all by myself! Somebody write it down, with the date. Yuan Shao made up his mind at once.|你留下吧，{who}。看，我拿定主意了，還是自己拿的！來人，記下來，連日子一起寫：袁紹當機立斷。",
      "@stole Welcome, {who}. As for the {item}, do not say that it was stolen. Say that it grew tired of {their}, and chose a better family.|歡迎，{who}。至於{item}，別說是偷來的。就說在{their}那裡待膩了，自己投奔名門來了。",
      "@vs:liubei Liu Bei! A kinsman of the Emperor, in the house of Yuan! I ought to have ridden half a day to meet you. Stay as long as you please.|玄德！漢室宗親，肯到我袁家來！早知是你，我該出城三十里相迎。只管住下，愛住多久便住多久。",
      "@able The famous {who}, in my service! Of course you may stay! You shall sit at the front, where every visitor will see you as he comes in.|大名鼎鼎的{who}，投到我門下來了！自然要留！你坐最前頭，好教客人一進門就看見。",
    ],
    turnAway: [
      "I very nearly said yes, {who}. Then I thought of my family's good name. The Yuans do not take in runaways. The gate is over there.|我差一點就答應了，{who}，忽然想到門第。不能教人說，四世三公的袁家收容逃將。大門在那邊，請吧。",
      "Come back next year, {who}, when my advisers have stopped quarrelling about you. You cannot wait so long? Then the answer has to be no.|明年再來吧，{who}，等我那幾位謀士為你的事吵完了。……等不了那麼久？那就只好不收了，請回。",
      "@stole Stolen goods do not come in by our front door, {who}. Take the {item} away with you. And please go out by the side, where nobody will see.|袁家的正門，不進賊贓，{who}。帶着你的{item}走吧。請走側門，別教人看見。",
    ],
    condemn: [
      "For once I am quite certain, {who}. You turned against {their}, and a great house must never reward that. Behead {who} in the market.|難得有這麼一回，我毫不猶豫，{who}。你背棄{their}，名門豈能縱容？押到市口，斬首示眾。",
      "@stole If my servants saw me being kind to a thief, {who}, they would empty the house by morning. So you must die. ...I shall not watch.|家裡的下人若見我厚待一個賊，{who}，明早連個杯子都剩不下。只好殺你了。……動手吧，我不看。",
    ],
  },
  lubu: {
    robbed: [
      "@stole,!item:redhare My {item} is gone? {who} took it? Nobody takes anything from Lu Bu. ...Somebody has. Bring my horse. I will take it back.|我的{item}沒了？{who}拿的？沒人能從呂布手裡拿走東西。……居然有人拿了。牽馬來，我去奪回。",
      "@stole,item:redhare Red Hare! {who} has stolen Red Hare! Take my city, take my armour, I would not care! And how do I chase a thief who is riding Red Hare?|赤兔！{who}把赤兔偷走了！丟了城，丟了甲，我都不在乎！賊騎的是赤兔，叫我拿什麼去追？",
      "@!stole {who} has left me. I know how that is done. I have done it myself. I never knew that it felt like this to be the one who is left.|{who}走了。這種事我懂，我自己也幹過。被丟下的那個人心裡是什麼滋味，我今天才知道。",
      "@vs:chengong,!stole Chen Gong has gone. All his plans were good, and I did not use one of them. Now he will give them to somebody who listens. ...That is bad.|陳宮走了。他的計都是好計，我一條也沒用。如今他要去獻給肯聽的人了。……這下糟了。",
      "@vs:zhangliao/gaoshun,!stole {who} never complained. So I never asked. I thought that everything was good. ...I should have asked.|{who}從來不抱怨。我也就從來沒問。我還當一切都好。……該問一聲的。",
    ],
    hostHear: [
      "Nobody here has left more lords than I have, {who}. So I do not blame you. But when it is my turn to make you angry, what will you do?|換主公，這裡誰也沒有我換得多，{who}。所以我不罵你。我只想知道，哪天惹惱你的是我，你會怎麼做？",
      "@stole Dong Zhuo gave me a horse once, and I went over to him for it. People still laugh. Now you bring me the {item}, {who}. What will they say?|當年董卓給我一匹馬，我就跟了他，叫人笑到今天。{who}，你又帶{item}來投我。他們會怎麼說？",
      "@vs:zhangfei Zhang Fei, you call me names in front of both armies. Now you ask me for a place. I do not know whether to laugh, or to get my halberd.|張飛，每回陣前見面，你都扯着嗓子罵我。今天倒來求我收留。我不知道該笑，還是該去拿戟。",
      "@again,year>=193 Somebody has sent you away already, {who}. I know how that is. After I killed Dong Zhuo, most doors stayed shut to me. Wait. I am thinking.|已經有人趕過你一回了，{who}。這滋味我嘗過。殺了董卓之後，我敲過好些門，多半不開。等着，我想想。",
    ],
    take: [
      "People will tell you that nobody can trust you, {who}. They say the same of me. Then we suit each other. Stay.|旁人會說，你這種人信不得，{who}。他們也這麼說我。那咱們正好作伴。留下。",
      "You ride with Lu Bu now, {who}. If you ever want to run away, remember one thing. I have the fastest horse under heaven. Good. Go and eat.|{who}，從今天起，你跟呂布走。哪天想跑，記住一件事：天下最快的馬在我這裡。好了，去吃飯。",
      "@stole You stay, and the {item} stays. I like it, {who}. When people give me things, they want somebody killed. You do not? Good. That is better.|你留下，{item}也留下，{who}。我喜歡。從前人家送我東西，都是要我殺人。你不要？那更好。",
      "@vs:zhangliao/gaoshun Stand here, at my side, {who}. I always kept this place empty. People asked me who it was for. I did not tell them. Now they can see.|站到我身邊來，{who}。這個位子我一直空着。有人問，是留給誰的，我沒說。現在他們看見了。",
    ],
    turnAway: [
      "No. They say that Lu Bu's officers never stay with him, {who}. If I take in somebody who stays with nobody, they will say it louder. Go.|不收。人人都說呂布留不住部將，{who}。再收一個在哪裡都待不住的，他們更有話說了。走。",
      "@stole No. I have left a lord for a present, {who}. I have never robbed one. That is different. Take the {item}, and go.|不收。人家送我東西，我為此背過主，{who}。可偷主公的東西，我沒幹過。帶着{item}，走。",
    ],
    condemn: [
      "You betrayed {their}. I know what comes next, {who}, because I have done it too. One day you would do it to me. So you die first.|你背叛了{their}。往後會怎樣，我最清楚，{who}，我也幹過。哪天就輪到我了。所以你先死。",
      "@stole You stole from the lord who fed you, {who}. If I let you live, all my officers will be looking at my horse tomorrow. Cut off this head.|你吃主公的，還偷主公的，{who}。饒了你，明天我手下人人都要打我那匹馬的主意。砍了。",
    ],
  },
  zhangjiao: {
    robbed: [
      "@stole,!item:bookofpeace {who} has gone, with the {item}? I would have given it to anybody who asked. I only hope that it is sold to buy bread, and not a sword.|{who}帶着{item}走了？誰開口要，我都會給的。只盼它換來的是糧食，不是刀劍。",
      "@stole,item:bookofpeace {who} has taken the Book of Peace. The old man who gave it to me said that it ruins those who use it for themselves. Go and warn {who}!|{who}拿走了《太平要術》。授書的老仙說過，若萌異心，必獲惡報。快派人追上去，提醒{who}一聲。",
      "@!stole {who} has left us, and taken nothing. People come to us in need, and many leave when they are well again. I am not angry. But I am sad.|{who}走了，什麼也沒拿。人有難處時來找我們，好了便走，本是常事。我不生氣，只是心裡難過。",
      "@vs:zhangbao/zhangliang,!stole {who} is my own brother. We gathered herbs on the same hills as boys. He is angry with me, and not with the poor. He will come home to them.|{who}是我親兄弟，小時候一起上山採藥。他生的是我的氣，不是窮人的氣。為了他們，他會回來的。",
    ],
    hostHear: [
      "I ask everybody who comes here where it hurts. With you, {who}, I think it is anger. Have you come to help the poor, or to hurt {their}?|來找我的人，我都先問哪裡疼。{who}，你這病，我看是怨氣。你是想幫窮人，還是想害{their}？",
      "A pupil of mine once sold our secrets to the court, {who}, and many good people died. I still want to trust strangers. Some days it is hard.|從前我有個弟子，把我們的事向官府告了密，害死許多好人。{who}，我仍願意信生人，只是有時候，很難。",
      "@stole Nobody has to bring me anything, {who}. The poor come to my gate with empty hands, and I let them in. So why did you steal the {item}?|來我這裡，什麼也不必帶，{who}。窮人空着手來，我照樣開門。你又何必去偷{item}？",
      "@cruel People from {their}'s lands come to me with the marks of the whip, {who}, and I wash their backs. Did you ever try to stop it?|從{their}那裡逃來的人，背上都是鞭痕，是我替他們洗的，{who}。你在那邊時，可曾攔過一回？",
    ],
    take: [
      "Then stay, {who}. You will eat millet and sleep on straw, and old women will call you their child. I have no higher rank to give than that.|那就留下吧，{who}。這裡吃小米，睡乾草，老婆婆會管你叫孩子。我能給的，沒有比這更高的官位了。",
      "@stole Stay, {who}. From now on the {item} belongs to all of us, and not to you or to me. I forgive you. But never steal again.|留下吧，{who}。從今往後，{item}歸大家，不歸你，也不歸我。這回我不怪你，可別再有下一回。",
      "@vs:zhoucang/guanhai/peiyuanshao/liaohua/gongdu {who}! You wore the yellow scarf with us once, and I have prayed for you every day since. Come in. This was always your home.|{who}！你從前跟我們一起裹過黃巾，我日日都替你求平安。進來吧，這裡本就是你的家。",
      "The Blue Heaven is dead, {who}, but those who served it need not die with it. Stay. Put on a yellow scarf, and help us to feed the hungry.|蒼天已死，{who}，可替它做過事的人，不必陪着它死。留下吧，裹上黃巾，跟我們去救挨餓的人。",
    ],
    turnAway: [
      "I cannot take you in, {who}. Soldiers robbed the people here, and they tremble when they see armour. I must think of them. Go in peace.|我不能留你，{who}。這裡的人都叫官兵搶過、打過，見了你這身盔甲就發抖。我得先顧着他們。平安去吧。",
      "You want to lead an army, {who}, and I need people who dig wells. There is no shame in that, but you would be unhappy here. So it is no.|你想帶兵打仗，{who}，我這裡缺的是挖井的人。這不丟人，只是你在這裡不會快活。恕我不能留。",
    ],
    condemn: [
      "I am a healer, {who}, and I hate this. But sometimes a healer must cut, to save the rest. You turned on {their}. You must die. Forgive me.|我是治病的人，{who}，最不願殺生。可病根不除，要害一村人。你背叛了{their}，得死。原諒我。",
      "@stole Greed is what made the poor so poor, {who}. You had enough, and still you stole. If I spare you, how can I face them? You must die for it.|窮人受苦，都是叫貪字害的，{who}。你衣食不缺，還要去偷。我若饒你，就沒臉見他們。帶下去，斬。",
    ],
  },
  menghuo: {
    robbed: [
      "@stole {who} has stolen my {item}! Stealing does NOT count! Bring it back, and ask me for it, and I will say yes! THEN it counts!|{who}偷了我的{item}！偷的不算！拿回來，當面跟我要，我說給！那才算！",
      "@!stole {who} is gone? But we sang together only yesterday! And I let {who} beat me at wrestling! I LET it happen! What more can a king do?|{who}走了？昨天還一起唱歌呢！摔跤我還讓{who}贏了一回！是我讓的！做大王做到這份上，還不夠？",
      "@vs:zhurong,!stole My WIFE has left me? Who let her go? ...Who could have STOPPED her? Saddle the elephants! I will say sorry first, and ask her why later!|夫人走了？誰放她走的？……誰又攔得住她！備象！我先去賠不是，賠完了，再問我錯在哪兒！",
      "@vs:dongtuna/ahuinan,!stole,year>=225 {who} has gone? I lost my temper once, and had {who} beaten, and I was WRONG! I never said so! Go after {who}! I want to say it now!|{who}走了？上回我發火，叫人打了{who}，是我不對！我一直沒說！快去追！我要當面認錯！",
    ],
    hostHear: [
      "Sit! Eat! Nobody is insulted at my table! But you will sit by the DOOR, {who}, until I know what you want in my mountains!|坐！吃！在我席上，誰也不許給客人臉色看！不過{who}，沒弄清你到我山裡想幹什麼，你先坐門邊！",
      "You could not stand {their}, {who}! And what if you cannot stand ME? I shout! I snore! Ask anybody here! Have you thought about THAT?|你受不了{their}，{who}！那要是也受不了我呢？我嗓門大！我打呼嚕！不信你問！你想過沒有？",
      "@stole You took the {item} when {their} was not looking? That is not FAIR, {who}! But it is a very good thing to HAVE! Now what am I to think?|你趁{their}沒看見，拿了{item}？這不公平，{who}！可這{item}真好！叫我怎麼想！",
      "@vslord:liubei/zhugeliang,!vs:zhugeliang,year>=226 You were with Zhuge Liang's people, {who}? He caught me seven times, and let me go seven times! Who walks away from a man like THAT?|你是諸葛亮那邊的，{who}？他捉了我七回，放了我七回！這樣的人，你也捨得走？",
    ],
    take: [
      "Good! Stay, {who}! If anybody here calls you a runaway, tell me, and they go into the RIVER! Clothes and all! It is a very COLD river!|好！留下，{who}！誰敢叫你逃兵，告訴我，我把他連人帶衣裳扔進河裡！那條河，可冷得很！",
      "@stole,!fall You stay, {who}, and the {item} stays! If {their} wants it back, we can fight for it! In the open! And whoever wins may keep it!|{who}留下，{item}也留下！{their}要討回去，行，來跟我打一場！當面打！誰贏歸誰！",
      "@vs:zhugeliang,year>=226 It is YOU! You let me go seven times, and now you ask ME for a roof? Did you think that I had forgotten? Stay! Stay a hundred years!|是你！你放過我七回，如今倒來求我收留？你當我忘了？住下！住一百年都行！快，上酒！",
      "@fall,year>=226 Your lord has lost everything? So WHAT? I lost seven times, {who}, and look at me! You have not lost until you say so! Stay here!|你主公家敗了？敗了又怎樣？我敗過七回，{who}，你看我，還不是好好的！自己不認輸，就不算輸！留下！",
    ],
    turnAway: [
      "No, {who}! You ran away from {their} because life there was hard! Here EVERYTHING is hard! Even the beds! You would not last a month! Go!|不行，{who}！在{their}那兒吃點苦你就跑，在這兒更待不住！這兒什麼都苦！連床都是硬的！走！",
      "@stole No! My people never lock their doors, {who}! If I let you in, every house would need a LOCK! Take the {item}, and go!|不行！我們這兒，家家夜裡不關門，{who}！收了你，人人都得去買鎖！帶上{item}，走！",
    ],
    condemn: [
      "I let people go, {who}! Everybody knows it! But they fought me face to FACE! You crept away behind {their}'s back! Cut off this head!|我這人愛放人，{who}，誰都知道！可他們是當面跟我打的！你是背着{their}溜的！拉出去砍了！",
      "@stole In these mountains, {who}, anybody who robs his own chief must die! My grandfather made that law! And I LIKE that law! Take the thief away!|在我們山裡，偷自家大王的東西，要砍頭，{who}！這是我爺爺立的規矩！我也覺得好！把這賊拉出去！",
    ],
  },

  // ---- the lesser lords ----
  yuanshu: {
    robbed: [
      "@stole,!item:imperialseal {who} has taken my {item}! I had not thought of it for a year, and now I can think of nothing else. Have somebody punished. Anybody.|{who}拿走了我的{item}！我一年也沒想起過它一回，如今滿腦子都是它。來人，罰一個。罰誰都行。",
      "@stole,item:imperialseal The Imperial Seal! {who} has stolen it! Heaven itself promised it to me! How am I to be Emperor, with nothing to stamp on my decrees?|傳國玉璽！{who}把它偷走了！那是上天許給我的！沒有這方印，詔書上蓋什麼？我還怎麼做天子？",
      "@!stole {who} has left my service? Nobody leaves a Yuan. One is dismissed. Put it in the records that I dismissed {who} yesterday.|{who}自己走了？從沒有人離開袁家，只有給袁家打發走的。記下來：是我，昨日把{who}打發走的。",
    ],
    hostHear: [
      "You went to {their} first, {who}, and you come to me only now. A Yuan is never second choice. Let me consider whether I am offended.|你先投{their}，如今才想起我，{who}。袁家從來不是人家挑剩的。容我想想，我該不該生氣。",
    ],
    take: [
      "You may stay, {who}, and tell people that Yuan Shu himself took you in. When I drive out, walk behind my carriage. In front, you raise dust.|准你留下，{who}。逢人不妨說，是袁術親自收留你的。我出門時，你跟在車後頭。走前面，會揚起灰來。",
      "@stole How thoughtful! {their} never deserved the {item}, and now Heaven has sent it to me. You may stay, {who}. You have excellent taste.|{their}哪配得上這{item}？如今到我手裡，可見是天意。{who}，你想得真周到，准你留下。",
    ],
    turnAway: [
      "I must decline, {who}. There is only one place free, at the very bottom of the hall, and you would complain of it. Show this person out.|不收，{who}。我這裡只剩最末一個座位，給了你，你又要嫌風大。來人，送客。",
      "@vs:lubu,year>=192 You killed Dong Zhuo, Lu Bu, and so avenged my family. But he was your foster father too! No. I could not sleep with you in the house.|呂布，你殺了董卓，說是替我袁家報仇。可他也是你義父啊！你這人反覆無常，住進來，我夜裡睡不着。不收。",
    ],
    condemn: [
      "Have {who} beheaded, please. I have nothing against you. But when one servant changes masters and does well by it, the rest grow restless.|把{who}拉下去斬了。我同你沒什麼仇。只是一個下人換了主子還過得舒坦，別的下人心就野了。",
    ],
  },
  mateng: {
    robbed: [
      "@stole If {who} had asked me for the {item}, I should very likely have said yes. I taught my sons never to steal. Nobody taught {who}.|{who}若開口要{item}，我多半也就給了。我從小教兒子，不可偷人東西。看來沒人教過{who}。",
      "@!stole {who} has gone, and shut the stable door first, so that my horses should not get out. That was decent. Let nobody here speak ill of {who}.|{who}走了，臨走還替我把馬廄關好，怕馬跑出去。做得厚道。這裡誰也別說{who}的不是。",
      "@vs:hansui,!stole Han Sui and I swore to be brothers. Then we fought, and then we made peace. Now he has left me. I am too old to hate him a second time.|我與韓遂結拜為兄弟，後來打過仗，又和好了。如今他走了。我這把年紀，懶得再恨他一回了。",
    ],
    hostHear: [
      "In the west, {who}, when a strange horse comes in, we look for the owner's brand before we feed it. You still carry {their}'s brand.|在西涼，跑來一匹生馬，總要先看烙印，再給草料。{who}，你身上還烙着{their}的印呢。",
      "@stole You tell me honestly that you stole the {item}, {who}, and I respect that much. The rest of it I do not like at all. Stand there a moment.|{item}是偷來的，你肯照實說，{who}，這一點我敬你。可這件事本身，我很不喜歡。你且站一站。",
    ],
    take: [
      "Come in, {who}. My sons will race you, and wrestle you, and hide your boots. When they do that, you will know that you are family.|進來吧，{who}。我那幾個兒子會找你賽馬、摔跤，還會藏你的靴子。等他們對你沒了規矩，便是一家人了。",
      "@stole You may stay, {who}. I shall look after the {item} myself. Do one brave thing here with clean hands, and then come and ask me for it.|你可以留下，{who}。{item}先由我收着。等你在這裡清清白白立下一樁功勞，再來跟我要。",
    ],
    turnAway: [
      "I cannot keep you, {who}. My sons copy what they see, and they must not learn to break a promise. Take a horse, and water for the road.|不能留你，{who}。大人做什麼，我的兒子便學什麼。我不能教他們說話不算數。馬和水，你帶上。",
    ],
    condemn: [
      "My house has kept faith with the Han for two hundred years, {who}. You broke faith with {their}. In the west, that costs a life. I am sorry.|我家侍奉漢室兩百年，沒有失過信，{who}。你卻失信於{their}。在西涼，這是要償命的。得罪了。",
    ],
  },
  liubiao: {
    robbed: [
      "@stole {who} has gone, and taken the {item}. I had been meaning to put it somewhere safer. I had been meaning to do so since last autumn.|{who}走了，{item}也帶走了。老夫早說要換個穩妥的地方收着，從去年秋天說到如今，總沒有動手。",
      "@!stole {who} has gone. It is a beautiful letter. I corrected two words in it, from habit, and then saw that there was nobody to give it back to.|{who}走了。這封信寫得真好。老夫一時手癢，還改了兩個字。改完才想起，寫信的人已經不在這裡了。",
    ],
    hostHear: [
      "Tell me, {who}, which is worse: to serve a bad lord, or to desert him? The books do not agree about it, and I have read them all.|老夫請教一事，{who}。主公不好，跟着他是錯，背棄他也是錯，哪樣更錯？書上說法不一，老夫全讀過了。",
      "@stole The {item} was stolen, {who}? Oh dear. I have borrowed books here that I never gave back. But that is not quite the same, is it?|這{item}是偷來的，{who}？唉呀。老夫架上也有好些借了沒還的書。……可那總還不大一樣罷？",
    ],
    take: [
      "Stay, {who}. You came because you had nowhere else to go, and a host should be sorry for that, not proud. You shall have a quiet room.|留下罷，{who}。你是無處可去才來的，做主人的該替你難過，不該得意。朝着園子，有間清靜屋子給你。",
      "@vs:liubei,with:caimao Xuande! We are of one family. Do stay. Only, do not sit next to Cai Mao at dinner. He is my wife's brother, and he is jealous.|玄德，你我同宗，你肯來，老夫高興得很。住下罷。只是入席時，別挨着蔡瑁坐。我這內弟，氣量小。",
    ],
    turnAway: [
      "I must say no, {who}. We have peace here because I keep out of other people's quarrels, and yours looks like a large one. Forgive me.|老夫只好說不了，{who}。這一州能太平，全靠不管旁人的恩怨。你這一樁，看着不小。見諒。",
    ],
    condemn: [
      "My officers all read history, {who}. If a deserter lives here in comfort, they will get ideas. So you must die. I shall write the epitaph.|老夫的部下個個讀史，{who}。見背主之人在此安坐，難免動別的念頭。只好殺你。墓誌銘，老夫親自寫。",
    ],
  },
  gongsunzan: {
    robbed: [
      "@stole {who} is gone, and so is my {item}! I never ask who anybody's father was. It seems that I ought to ask whether they steal.|{who}跑了，我的{item}也沒了！我用人，從來不問出身。看來，手腳乾不乾淨，還是該問一句。",
      "@!stole {who} has left me? In the snow, on the frontier, we shared one tent and the last of the wine. I thought that it made us friends.|{who}走了？邊關大雪，我們擠一頂帳篷，最後一口酒也分着喝。我還當這就算朋友了。",
      "@vs:zhaoyun,!stole,year>=191 Zhao Yun told me that he would follow the lord who cared for the people. I laughed, and said that I was the one. ...I was not, it seems.|子龍說過，誰心裡有百姓，他便跟誰。我笑着說，那你找對人了。……如今他走了。看來，找錯了。",
    ],
    hostHear: [
      "The horsemen beyond my border change sides with the wind, {who}. I have fought them half my life. I am trying to see if you are the same.|我邊境外頭的胡騎，風往哪邊吹，便往哪邊倒，{who}，我跟他們打了半輩子。我正在看，你是不是也這樣。",
      "@vslord:yuanshao,!vs:zhaoyun,year>=192 You come from Yuan Shao, {who}? So did Zhao Yun. The whole province was running to the Yuans, so I asked him, why me? I ask you the same.|你從袁紹那裡來，{who}？當年趙雲也是。我問他，人人都去投袁家，你為何偏來找我？今日我也這樣問你。",
    ],
    take: [
      "Stay, {who}! You shall have a troop of riders, and sleep in your boots like the rest of us. If you can live like that, this is your home.|留下，{who}！給你一隊騎兵，往後跟大夥兒一樣，穿着靴子睡覺。這種日子過得慣，這裡便是你家。",
      "@stole You stay, {who}, and the {item} stays too. {their}'s treasure, in a muddy tent on the frontier! I should love to see {their}'s face.|留下，{who}，{item}也留下。那樣的寶貝，住進我的泥帳篷！{their}那張臉，真想瞧瞧。",
    ],
    turnAway: [
      "I will not have you, {who}. I used to take in everybody, and my camp filled up with people who were waiting to see who would win. Ride on.|不收，{who}。從前誰來我都要，結果滿營都是等着看誰贏的人。這種虧我吃夠了。你往別處去吧。",
    ],
    condemn: [
      "The frontier has one law for deserters, {who}, and it is very short. They die. Take {who} behind the stables, and be quick about it.|邊關上，對倒戈的人只有一條軍法，{who}，短得很，就一個字：斬。帶到馬廄後頭去，利落些。",
    ],
  },
  zhanglu: {
    robbed: [
      "@stole {who} has taken the {item}? Oh, but that will make {who} ill! A bad conscience always does. Put some medicine aside. It will be needed.|{who}拿走了{item}？哎呀，那要生病的！做了虧心事，沒有不病的。留幾帖藥，遲早用得上。",
      "@!stole {who} has left us. I ask everybody here to confess their faults to me. I never thought of asking {who} to tell me mine.|{who}走了。我這兒，人人都要對我悔過。我竟從沒想到問問{who}，我自己有什麼過。",
    ],
    hostHear: [
      "Everybody who comes to us writes down their faults, {who}, in three copies. Will you write how you left {their}? Then I can decide.|來我們這兒，都要先寫下過錯，一式三份。{who}，離開{their}的事，你肯寫麼？我好定奪。",
      "@stole That is not your own {item}, {who}, is it? Oh dear. I feel a headache coming on, and I cannot tell if it is your sin or my breakfast.|這{item}不是你自己的，{who}，對不對？唉呀，我頭疼起來了。是因你的罪過，還是早飯沒吃好？",
    ],
    take: [
      "Then stay, {who}. There is free rice at our inns for all who are hungry. If you feel bad about {their}, go and mend a road. It helps.|那就留下吧，{who}。路邊義舍的米，餓了便吃。心裡若對{their}過意不去，去修一段路，很靈的。",
      "@vs:machao Ma Chao! I have heard such stories of you that I am almost afraid to stand so near. Do stay. With you at the pass, we shall sleep better.|馬將軍！聽了你那麼多故事，站得這樣近，我還有點怕呢。請留下吧。有你守關，我們人人都睡得安穩。",
    ],
    turnAway: [
      "I am sorry, {who}. We live quietly here, and I fear that trouble will follow you. The inns along the road give free food. Take plenty.|對不住，{who}。我們這兒清靜慣了，我怕麻煩會跟着你來。沿路的義舍都有吃的，不要錢，多帶些走。",
    ],
    condemn: [
      "I forgive people three times, {who}. But it was {their} whom you wronged, and only {their} can forgive that. You must die. I am so sorry.|我恕人三回，{who}。可你虧負的是{their}，我沒法替人家饒你。只好……斬了。實在對不住。",
    ],
  },
  kongrong: {
    robbed: [
      "@stole At four I gave away the larger pear, and I am praised for it still. But {who} took my {item} before I could offer it. What does one do?|我四歲讓梨，給人誇到如今。可{who}沒等我讓，就把{item}拿走了。這該怎麼辦，書上沒有教。",
      "@!stole {who} has gone, in the middle of our argument! I had just found the perfect answer. ...I would lose the argument to have {who} back.|{who}走了？我們還沒辯完呢！我剛想出一句絕妙的答辭。……只要{who}肯回來，算我輸也行。",
    ],
    hostHear: [
      "At sixteen, {who}, I hid a stranger who was on the run, and my brother died for it. I would do it again. But this time let me look first.|我十六歲時，藏過一個逃亡的人，{who}，兄長為此送了命。換到今日，我還肯開門。只是容我先看清楚。",
      "@stole You bring me the {item}, {who}, and it has cost you your good name. Confucius never took such a gift. But then, nobody offered him one.|你帶來{item}，卻賠上了自己的名聲，{who}。這樣的禮，夫子從沒收過。……不過，也沒人送過他。",
    ],
    take: [
      "A hall that is always full, and cups that are never empty: what more can I want? Come in, {who}! You make one more. Sit down, and stay!|座上客常滿，樽中酒不空，吾無憂矣！{who}，多你一位，更熱鬧。快坐下，不許走了！",
      "@vs:taishici,year>=194 Taishi Ci! When rebels had me surrounded, you broke through alone to fetch help, and asked for nothing. Now ask for anything here. Stay!|子義！當年賊兵圍城，你單騎殺出去替我搬救兵，什麼酬謝也不要。如今這屋裡，你要什麼都行。留下吧！",
    ],
    turnAway: [
      "This house has never refused a guest, {who}. I argued it out with myself, and to my sorrow the answer was no. Do have dinner before you go.|我家從沒回絕過客人，{who}。方才我自己同自己辯了一場，可惜，辯出來的是不留。吃過飯再走吧。",
    ],
    condemn: [
      "I have pleaded for many condemned people, {who}. For you I cannot find a word. {their} trusted you, and you broke that trust. You must die.|我替許多死囚求過情，{who}，輪到你，竟一句也想不出。{their}信你，你卻負了人家。死罪難免。",
    ],
  },
  shixie: {
    robbed: [
      "@stole I send pearls to the great lords every year, so that nobody will rob me. And {who}, who dined with me daily, has gone off with my {item}!|老夫年年給各家諸侯送珍珠，只求沒人來搶。誰料天天同桌吃飯的{who}，倒把老夫的{item}拿走了！",
      "@!stole {who} has left us? People come here to escape the wars. Nobody ever goes back to them. Perhaps I made life too quiet. I meant it kindly.|{who}走了？向來只有人躲戰亂躲到這兒來，沒有人往外走的。想是老夫這裡太清靜了。老夫還當清靜是福。",
    ],
    hostHear: [
      "Hundreds of scholars have fled here from the wars, {who}, and I asked no questions. But they brought books. I fear you bring a quarrel.|來避亂的讀書人，前後幾百位，{who}，老夫從不多問。可他們帶的是書，你帶來的，怕是一樁仇怨。",
      "@stole,!fall This is {their}'s {item}, {who}? Dear me. Armies have marched a long way over smaller things than that. I had so hoped for a quiet year.|這是{their}的{item}，{who}？唉呀。為了更小的事，也有人發過大兵。老夫只圖個清靜啊。",
    ],
    take: [
      "Stay, {who}. You shall have a house by the sea, and nobody will hurry you. Have a good sleep, and then tell me what you are good at.|留下吧，{who}。海邊有座屋子給你住，沒人會催你。先好好睡上幾日，睡夠了，再來告訴老夫你擅長什麼。",
      "@stole,!fall You may stay, {who}. I shall write to {their} most politely, and forget to mention the {item}. Old men are allowed to forget things.|留下吧，{who}。老夫給{their}寫封極客氣的信，{item}就忘了提。人老了，難免忘事。",
    ],
    turnAway: [
      "I am afraid not, {who}. We live in peace because nobody takes any notice of us, and they would notice you. There is a ship at the quay.|不成啊，{who}。我們能過太平日子，全靠沒人留意。收了你，便有人留意了。碼頭上有船，老夫送你。",
    ],
    condemn: [
      "In all the histories, {who}, somebody kind spares a traitor, and is sorry for it later. So you must die. Do it gently, please.|史書上總是這樣，{who}：心軟的饒了叛臣，後來追悔莫及。老夫讀得太多了，只好殺你。……下手輕些。",
    ],
  },
  zhangxiu: {
    robbed: [
      "@stole {who} has stolen my {item}. I am no good at fine words. I trusted {who}, I have been robbed, and I am angry. After the thief!|{who}偷了我的{item}。漂亮話我不會說，就直說了：我信了人，叫人偷了，我很生氣。給我追！",
      "@!stole {who} has gone. My uncle used to say: if one officer leaves, blame the officer, and if three leave, blame yourself. ...How many is it now?|{who}走了。叔父從前說過：走了一個，怪那一個；走了三個，怪你自己。……算上這個，是第幾個了？",
    ],
    hostHear: [
      "Stand there, {who}, and let me look at you. My old riders can tell at a glance who will hold and who will run. I need a little longer.|站那兒，{who}，讓我看看你。誰守得住陣腳，誰會跑，我那班老騎兵一眼便看得出。我得多看一會兒。",
      "@year>=198 I surrendered to a lord once, {who}, and I meant it. A few days later I was fighting him. So I know that meaning it is not enough.|我也歸順過別人，{who}，當時是真心的，沒過幾日又打了起來。所以我知道，光有真心不夠。",
    ],
    take: [
      "You may stay, {who}, and I shall treat you well. If I ever wrong you, tell me to my face. Do not come by night, and burn my camp.|你留下吧，{who}。我會盡力待你好。哪天我對不住你，當面跟我說，別等到夜裡，來燒我的營。",
      "@stole,year>=200 Stay, {who}. I will take the {item}, and I will not preach at you. I once did something far worse than steal, and I was forgiven for it.|留下吧，{who}。{item}我收下，也不來教訓你。比偷東西壞得多的事，我都幹過，人家還是饒了我。",
    ],
    turnAway: [
      "It will not do, {who}. My army is small, and they are all old friends. If I bring in somebody they do not trust, I lose them. I am sorry.|不行，{who}。我隊伍小，弟兄們都是多年的老相識。收進一個他們信不過的人，軍心就散了。對不住。",
    ],
    condemn: [
      "I should like to spare you, {who}. But my own men die if they desert, and I cannot have two laws. Kneel down. It will be quick.|我也想饒你，{who}。可我自己的兵逃了，也是要斬的。軍法不能有兩套。跪下吧，很快的。",
    ],
  },
  hanxuan: {
    robbed: [
      "@stole My {item}! {who} has stolen my {item}! I knew it! I've been saying for years that somebody would! And who helped? Somebody must have helped!|我的{item}！{who}偷了我的{item}！我就知道！早說了有人要偷我！誰是同謀？一定有同謀！",
      "@!stole {who} has gone, and nothing is missing? Nothing at all? That's worse! What is it that I'm not supposed to notice? Count everything again!|{who}走了，東西一樣沒少？一樣都沒少？那更可怕！到底瞞了我什麼？再點一遍！全都再點一遍！",
    ],
    hostHear: [
      "Why me, {who}? There are plenty of bigger lords! Did somebody tell you that I'm easy to cheat? Who was it? Is it somebody in this room?|為什麼偏來投我，{who}？比我大的諸侯多得是！是不是有人跟你說，我好騙？誰說的？是不是就在這屋裡？",
      "@able,with:huangzhong,!vs:huangzhong Everybody admires you, {who}! I have one officer like that already! Do you know how I sleep, with Huang Zhong in the town? I don't!|人人都佩服你，{who}！這種人我已經有一個了！你知道黃忠在城裡，我夜裡怎麼睡的嗎？我不睡！",
    ],
    take: [
      "All right, stay! But I choose your room, {who}, and I keep the key! And cough before you come round a corner! I don't like surprises!|好，留下！不過屋子我來挑，{who}，鑰匙歸我拿！拐彎之前先咳嗽一聲！我最怕有人突然冒出來！",
      "@vs:weiyan You've an angry face, Wei Yan, and it frightens me! But it would frighten me more outside my walls! Stay! And never, never stand behind me!|魏延，你這張臉兇得很，我看着害怕！可放在城外，我更害怕！留下！記住，千萬、千萬別站我背後！",
    ],
    turnAway: [
      "No! Go away, {who}! You smiled at {their}, didn't you, right up to the day you left? Well, you're smiling at me now! Out!|不收！走，{who}！你離開{their}的前一天，是不是還對人家笑？你現在就在對我笑！出去！",
    ],
    condemn: [
      "You stopped before you spoke, {who}! I saw it! You're here to murder me, or to open my gates! Cut off this head, before anything happens!|你開口前頓了一下，{who}！我看見了！你不是來殺我，就是來開我城門的！砍了！快砍，趁還沒出事！",
    ],
  },
  liuzhang: {
    robbed: [
      "@stole {who} took the {item}? Well, I hardly ever used it. I only liked to know that it was there. ...I liked to know that {who} was there, too.|{who}拿走了{item}？我也難得用，只是知道它在，心裡踏實。……知道{who}在，我也踏實的。",
      "@!stole {who} has gone? Oh dear. Everybody says that I have a kind heart. But I never do anything with it until it's too late, do I?|{who}走了？唉。人人都說我心腸好。可這副好心腸，我總是等人走了，才想起來用。",
    ],
    hostHear: [
      "You've come such a long way, {who}, you poor thing! But they always scold me when I let people in. Would you mind if I asked them first?|走了這麼遠的路，{who}，真可憐！可我一放人進來，他們就要說我。我先問問他們，你不介意吧？",
      "@stole The {item}? For me? Oh, how kind of you, {who}! ...You did what? You stole it? Oh dear. Now I don't know whether I may say thank you.|{item}？送給我的？{who}，你太客氣了！……什麼？偷來的？哎呀。那這聲多謝，到底該不該說呢？",
    ],
    take: [
      "Then do stay, {who}! They tell me that I trust everybody. But if nobody trusted anybody, who'd ever get a hot dinner? Sit down, sit down!|那就留下吧，{who}！都說我誰都信。可要是誰也不信誰，哪還有人吃得上一頓熱飯？快坐，快坐！",
      "@vs:liubei Cousin! You needn't ask me for a room, my house is yours! My officers say that you'd take the whole province. They do say such funny things!|宗兄！還用得着求我收留？我家就是你家！他們說，你一住下，便要把益州也拿了去。你聽聽，多會說笑！",
    ],
    turnAway: [
      "I'm so sorry, {who}. I wanted to say yes. Then I thought of all the trouble that would follow you here. I've packed you a basket of food.|真對不住，{who}。我本想答應的，可一想到跟着你來的那些麻煩，我就怕了。路上吃的，我裝了一籃子。",
    ],
    condemn: [
      "I hate this, {who}. My father could do it without looking up from his dinner. But you betrayed your lord, and that means death. I'm sorry.|我最怕這種事，{who}。先父吃着飯，頭也不抬就能辦了。可你背叛了主公，照律是死罪。……對不起。",
    ],
  },
  caopi: {
    robbed: [
      "@stole {who} has taken my {item}. I have a good memory, and a good brush. I shall write this down, and in a thousand years they will still read it.|{who}拿走了我的{item}。我記性好，文筆也好。這件事我會寫下來，教後人讀上一千年。",
      "@!stole {who} has left me, and the letter is very badly written. If I am to be deserted, I should like it to be done with some style.|{who}棄我而去，信卻寫得這樣乏味。要走便走，好歹把文章寫得像樣些。",
    ],
    hostHear: [
      "You told that very simply, {who}, without one fine word. I am a writer. The simplest page is always the one that was rewritten most.|這番話說得樸素，{who}，一個花哨的字也沒有。我是寫文章的人，曉得越是樸素的句子，越是改過許多遍。",
      "@stole My father would ask the price of {item}, {who}. I ask another thing. Did you steal it for its beauty, or only for its price?|換作家父，必先問這{item}值多少。{who}，我問的是另一件：你偷它，是因為它美，還是因為它貴？",
    ],
    take: [
      "You may stay, {who}. Come to the garden this evening. There will be grapes, and bad verses, and nobody will mention {their}.|留下罷，{who}。今晚到園中來，有葡萄，有幾首歪詩。{their}的事，誰也不會提，我已吩咐過了。",
      "@stole The {item} looks better in my house than it ever did in {their}'s, {who}. I think that you will too. You may both stay.|這{item}在我這裡，比在{their}那裡相稱得多，{who}。我看，你也是。都留下罷。",
      "@year>=221 You have left a rebel, {who}, and come to the Son of Heaven. I do not call that treason. I call it loyalty, a little late. You may stay.|捨逆效順，{who}，這不叫背主，這叫歸朝。雖說遲了些，也是忠心。朕准你留下。",
    ],
    turnAway: [
      "No, {who}. You have done nothing wrong. But I have tried to think of one reason to keep you, and none has come. The door is behind you.|不必了，{who}。你沒做錯什麼。只是我想找個留你的緣故，想了這半日，竟一個也沒有。門在你身後。",
    ],
    condemn: [
      "You were false to {their}, {who}, and thought that I would be flattered. Others forget such things. I never do. Take {who} out and end it.|你負了{their}，{who}，還以為我會得意。負心之事，旁人轉眼便忘，我從來不忘。帶下去，斬了。",
    ],
  },
  simayi: {
    robbed: [
      "@stole {who} has gone, with my {item}. Say nothing about it. A thief who believes that nobody has noticed will come back for something else.|{who}帶着我的{item}走了。此事一個字也別聲張。賊若以為無人察覺，早晚會回來再拿一樣。",
      "@!stole {who} has gone. I saw it coming a month ago, and said nothing. I wanted to know whether I still judge people correctly. It seems I do.|{who}走了。一個月前我便看出來了，只是沒作聲。我想看看，自己看人的眼力可還準。……看來還準。",
    ],
    hostHear: [
      "You told me why you left {their}, {who}, and you told it well. I like to hear a story twice. The second time, there is often something new.|你為何離開{their}，說得很動聽，{who}。我向來喜歡聽兩遍。第二遍裡，往往會多出些什麼。",
      "@stole You offer me the {item}, {who}, and all the time you are watching my face. That is wise. I am watching yours. There is no hurry.|你獻上{item}，{who}，眼睛卻一直看着我的臉。這是聰明人。我也正看着你的。不急，慢慢看。",
    ],
    take: [
      "Stay, {who}. I shall give you a small post, and nobody will watch you. ...Very well, two people will. You would have noticed them anyway.|留下罷，{who}。先給你個小差使，沒有人會盯着你。……好罷，有兩個人盯着。橫豎你早晚會發覺。",
      "@stole You may stay, {who}. I shall keep the {item}, and I shall keep the secret of how you got it. Be loyal, and nobody will ever hear of either.|你留下罷，{who}。{item}由我收着，它的來歷，我也替你收着。只要你忠心，外人都不會曉得。",
    ],
    turnAway: [
      "This is a bad time, {who}. You would make people look at my house, and I take great care that nobody does. Please leave by the back door.|此時不便留你，{who}。收了你，人人都要往我家裡看。這些年我費盡心思，才教他們不看。請從後門走罷。",
    ],
    condemn: [
      "I have nothing against you, {who}. But if I trust you wrongly, I lose everything. If I kill you wrongly, I lose one officer. Take {who} out.|我與你無冤無仇，{who}。只是信錯了你，我滿盤皆輸；殺錯了你，不過少一員將。這筆帳好算。帶下去。",
    ],
  },
  zhugeliang: {
    robbed: [
      "@stole {who} asked me yesterday, very politely, where I kept the {item}, and I answered. I have seen through great generals, but not through that.|昨日{who}客客氣氣，問亮{item}放在何處，亮便說了。多少名將的計謀都瞞不過亮，偏漏了這一樁。",
      "@!stole {who} is gone, and I am to blame. For a month I saw an unhappy face, and I always meant to ask about it tomorrow. There was too much work.|{who}之去，錯在亮。一個月來，亮日日見{who}面有愁色，總想明日去問一問。可案上總還有公文。",
    ],
    hostHear: [
      "I have heard what {their} did to you, {who}. Many people bring me complaints. Few can say what they mean to do next. Can you?|{their}待你如何，亮已明白了，{who}。來訴苦的人多，說得出往後打算的卻少。你可說得出？",
      "@vs:weiyan I will be open with you, Wei Yan. Something about you makes me uneasy, and I have no proof of anything. Let me think what would be fair.|文長，亮不瞞你。你身上有什麼教亮不安，亮卻拿不出憑據。你該得個公道的答覆。容亮想一想。",
    ],
    take: [
      "Stay, {who}. From today you will be judged only by what you do, and by the same law as everyone else. That law holds for me too.|留下吧，{who}。從今日起，只看你做了什麼，賞罰一律按軍法，人人相同，亮也不例外。",
      "@stole Stay, {who}. The {item} now belongs to the army, and I shall record exactly how it came to us. A dishonest thing needs an honest record.|留下吧，{who}。{item}從此歸公，來歷亮也會照實入帳。東西來得不正，帳總要記得正。",
    ],
    turnAway: [
      "I cannot keep you, {who}. I should have to check everything you did, and I sleep too little already. That is no insult. It is the truth.|亮不能留你，{who}。留下你，你經手的事，亮件件都得再看一遍，而亮已經睡得太少了。這是實話。",
    ],
    condemn: [
      "To eat a lord's bread and then betray him is disloyal, {who}. If I overlook it once, my laws will never hold. Take {who} out. ...I am sorry.|食其祿而背其主，是不忠也。{who}，此例一開，軍法便再難服人。推出去，斬。……亮心中，也不好受。",
    ],
  },
  machao: {
    robbed: [
      "@stole {who} took my {item}! I'd have lent it! For a whole year, if I'd been asked! Bring me a horse, a fast one! I've a question for {who}!|{who}拿了我的{item}！問我一聲，借一年我都肯！牽馬來，要快的！我非當面問問{who}不可！",
      "@!stole {who} has gone? Which way? On what sort of horse? ...No, let it be. I'd only shout, and nobody ever came back for being shouted at.|{who}走了？往哪邊走的？騎的什麼馬？……算了，不追了。追上了我只會發火，發火可留不住人。",
      "@vs:pangde,!stole Pang De rode with my father, and then with me, and he never left my side in a fight. If he has gone, it's I who have changed, and not he.|龐德先跟家父，後跟我，陣上從沒離開過我身邊。他要是走了，變了的必是我，不是他。",
    ],
    hostHear: [
      "When a horse throws its rider, {who}, it may be the horse's fault, or the rider's. You've thrown {their}. I'm trying to see whose it was.|馬把人摔下來，{who}，有時怪馬，有時怪騎馬的人。你把{their}摔下來了。我正在看，該怪誰。",
      "@year>=213 I've knocked at strange doors too, {who}, with nothing left but a horse and a bad name. The waiting was the worst. So I'll think quickly.|我也敲過生人的門，{who}，只剩一匹馬，一個壞名聲。最難受的是等。所以我不叫你久等，讓我想想。",
    ],
    take: [
      "You'll do, {who}! Stay! We ride hard here, and nobody sulks. If something annoys you, shout about it at supper. That's what I do.|行，{who}！留下！這裡騎馬要快，心裡不許悶着。有什麼不痛快，吃晚飯時嚷出來就是。我就是這樣。",
      "@vslord:caocao,year>=212,!with:mateng You've left Cao Cao? He killed my father, {who}! Anybody who turns against him may share my tent! Stay, and tell me all about his camp!|你離了曹操？他殺了我父親，{who}！肯跟他翻臉的人，我的帳篷分一半！留下，他營裡的事，全說給我聽！",
    ],
    turnAway: [
      "It won't work, {who}. I've a quick temper. The first time you were late, I'd think you'd run, and one of us would get hurt. You'd better go.|不成，{who}。我脾氣急。哪天你回營晚了些，我準當你又跑了，到時候總有一個要見血。你還是走吧。",
    ],
    condemn: [
      "I don't make speeches, {who}. {their} trusted you, and you turned your horse round and rode off. You die for that. I'll see that it's quick.|我不多說，{who}。{their}信你，你掉轉馬頭就走。這是死罪。拉出去，斬。我叫他們下手快些。",
    ],
  },
  taoqian: {
    robbed: [
      "@stole They tell me that {who} has gone, and my {item} too. I was asleep at the time. I'm not cross. At my age one is glad to have less to carry.|聽說{who}走了，老夫的{item}也沒了。老夫那會兒正睡着呢。不生氣。到這年紀，東西少些倒輕快。",
      "@!stole {who} has gone? Very sensible. I'm old and ill, and all my enemies are young. If my knees were better, I'd have asked to come along.|{who}走了？走得對。老夫又老又病，對頭卻個個年輕。若不是這對膝蓋不爭氣，老夫也想跟着走。",
    ],
    hostHear: [
      "You could have gone to somebody young and strong, {who}, and you came to an old man with a cough. Are you kind, or did nobody else want you?|年輕力壯的主公多得是，{who}，你偏來投一個咳嗽的老頭子。是你心腸好，還是別家都不要你？",
      "@year>=194 I took in a rebel once, {who}, and sent him to guard a guest. He killed the guest for his money, and my people paid for it. So let me think.|從前老夫收過一個降將，派他護送客人，他竟謀財害命，連累了滿州百姓。{who}，別怪老夫這回多想一想。",
    ],
    take: [
      "Do stay, {who}. There's more work here than people to do it. You might guard the west gate tonight. The boy there hasn't slept for two days.|留下吧，{who}。這裡差事多，人手少。今晚就請你去守西門吧，守門那孩子，兩天沒合眼了。",
      "@vs:liubei,year>=194 Xuande! You ask me for a place? I've been trying to give you mine for years! Here, hold my seal of office a moment. My hands are tired.|玄德！你來求老夫收留？老夫這個位子，早就想讓給你了！來，這官印你先替老夫拿一拿，手酸了。",
    ],
    turnAway: [
      "I'd like to say yes, {who}, truly. But my people can't bear another war, and I fear that one is following you. Take my warm coat with you.|老夫心裡是肯的，{who}。可這裡的百姓，經不起再打一仗，你身後怕是就跟着一場。這件厚袍子，你穿去。",
    ],
    condemn: [
      "I'm too old to hate anybody, {who}. But children sleep behind these walls, and you've betrayed one lord already. You must die. Forgive me.|老夫這把年紀，誰也恨不動了，{who}。可滿城的孩子還睡着，你又背過主。老夫只能殺你。原諒老頭子吧。",
    ],
  },
};
