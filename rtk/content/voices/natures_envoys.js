// What is said when an officer is sent to another house (js/envoys.js, docs/VOICES.md): by nature. As in the other files
// of natures, many people say these, so they name nobody but the one in front of them, `{who}`.
export default {
  // by night, in the enemy's town: the envoy to the officer he has come to win over
  spyAsk: {
    righteous: [
      "I came alone and I will not lie to you, {who}. There is a better cause than this one.|我孤身前來，不說一句假話。{who}，天下有比這更正的旗號。",
      "I ask nothing shameful, {who}. Only that you look at whom you serve, and then at mine.|{who}，我不勸你做虧心事。只請看看你的主公，再看看我的主公。",
    ],
    fierce: [
      "Don't shout, {who}! I'm bad at whispering as it is! Come over to us!|{who}，別嚷！我本就不會小聲說話！到我們這邊來！",
      "{who}! I climbed your wall in the dark to say this, so listen! You're on the wrong side of it!|{who}！我摸黑翻牆，就為說一句：你站錯了牆這一邊！",
    ],
    proud: [
      "I do not climb walls for everybody, {who}. Consider what that says of you.|{who}，能讓我翻牆來見的人不多。你想想這是什麼分量。",
      "You are wasted here, {who}. I dislike waste. Come where you will be noticed.|{who}，你在這裡是大材小用。我看不過眼。去個識貨的地方吧。",
    ],
    cunning: [
      "Suppose, {who}, that the wall fell next month. Suppose you had known a month before.|{who}，假如下月城破，又假如你早一個月就知道了呢？",
      "Go on pouring the wine, {who}, and smile. We are old friends talking of the harvest.|{who}，酒照斟，笑照笑。你我不過是老友閒話收成。",
    ],
    fickle: [
      "I changed sides myself once, {who}. It hurts for a day. The pay is better for years.|{who}，我自己也換過主。難受一天，俸祿卻厚上好幾年。",
      "How long since anyone here gave you anything, {who}? You need not answer. I brought something.|{who}，這裡有多久沒人賞過你了？不必答。我帶了些東西來。",
    ],
    craven: [
      "Is that door shut? Is it really? ...{who}, my side would like you. Please say yes fast.|門關了嗎？真關了？……{who}，我們那邊想請你。快點頭吧。",
      "I drew the short straw, {who}, so let me say it quickly. Come with me. Tonight. Now, if you can.|{who}，抽籤抽中了我，我長話短說。跟我走。今晚。最好現在。",
    ],
    steady: [
      "I'll say it once, {who}, and go. There's a place for you with us. It's a good place.|{who}，我說一遍就走。我們那邊給你留了位置，是個好位置。",
      "You hold this town well, {who}. I'd sooner have you beside me than across from me.|{who}，這城你守得好。我寧願你在我身邊，也不願你在我對面。",
    ],
    kind: [
      "You look tired, {who}. When did anyone last ask how your men were fed?|{who}，你臉色不好。上回有人問你的弟兄吃飽沒有，是什麼時候？",
      "I would rather talk to you tonight, {who}, than bury you in the spring.|{who}，我寧願今夜與你說話，也不願開春替你收葬。",
    ],
  },
  // the one spoken to agrees, and leaves with the envoy
  spyJoin: {
    righteous: [
      "I have asked myself this every night for a year. Tonight someone else asked. I will come.|這一問，我夜夜自問，已有一年。今夜總算有人來問我。我去。",
      "I will leave my seal and my accounts on the table. I go over with clean hands or not at all.|印信帳冊，我都留在案上。要走，就清清白白地走。",
      "A lord who will not listen has already sent me away. Lead on.|主公既不聽勸，便是早已趕我走了。帶路吧。",
    ],
    fierce: [
      "Ha! I've been sitting on this wall till I grew moss! Let's go!|哈！我在這牆頭坐得都長青苔了！走！",
      "Finally! I was about to pick a fight with my own cook! Wait, let me fetch my men!|總算來了！我都快跟自家伙夫打起來了！等着，我去叫弟兄！",
      "You had me at the first word! Which way over the wall?|頭一句話我就依了！從哪邊翻牆？",
    ],
    proud: [
      "Your lord sends someone to my door. Mine sends for me. I have noted the difference.|你主公遣人登門，我主公隨口傳喚。這高下，我記着呢。",
      "I shall come. Let it be said that I was asked, and asked properly.|我去。日後說起，要說我是被人恭恭敬敬請去的。",
      "They will find out in the morning what I was worth. By then I shall be having breakfast with you.|明早他們就知道我值多少了。那時我已在你處用早飯。",
    ],
    cunning: [
      "I packed three weeks ago. I was wondering which of you would come.|二十天前我就收拾好了。只是在猜，哪一家會先來。",
      "Yes. And bring the good lamp: I have some maps of this town that you will enjoy.|行。把那盞亮燈帶上，我有幾張本城的圖，你們會喜歡的。",
      "I weighed it before you sat down. Leave by the east gate. The guard there owes me money.|你還沒坐下，我就掂量過了。走東門，那裡的門卒欠我錢。",
    ],
    fickle: [
      "I thought you would never ask. Is that the whole gift, or the first half of it?|就等你開口呢。這是全部的禮，還是先付一半？",
      "I was loyal here for as long as it was comfortable. Shall we?|在這裡舒坦一日，我便忠心一日。走吧？",
      "My things are in the cart already. I like to be ready.|行李早就上車了。我這人向來有備。",
    ],
    craven: [
      "Is your side winning? It is? Then what are we standing here for?|你們那邊贏面大？當真？那還站在這裡做什麼？",
      "I'll come, I'll come! Only you go first. And then you again. Then me.|我去，我去！你走前頭。再前頭也是你。我跟在後面。",
      "Nobody here will miss me until supper. Quickly, before supper!|晚飯前沒人會發覺我不見了。快，趕在晚飯前！",
    ],
    steady: [
      "Give me an hour. I want to leave the gate properly locked behind me.|容我一個時辰。走之前，城門我要好好鎖上。",
      "I've thought it through. I'll come, and I won't do this twice in my life.|我想清楚了。跟你走。這種事，我一輩子只做這一回。",
      "Half my men will follow. I asked them last week, in case.|弟兄有一半肯跟來。前幾日我就問過了，以防萬一。",
    ],
    kind: [
      "I am so tired of guarding a town that is afraid of its own lord. Take me with you.|守着一座連自家主公都怕的城，我實在累了。帶我走吧。",
      "I will come. Let me only wake those who have nobody else to look after them.|我跟你去。只容我叫醒那幾個，他們沒別人照看。",
      "You are the first in this town to speak to me gently since the winter. Yes.|入冬以來，在這城裡你是頭一個同我好好說話的。好。",
    ],
  },
  // the one spoken to says no, and lets the envoy go
  spyNo: {
    righteous: [
      "I gave my word before I knew what it would cost. That is what makes it worth anything. No.|我立誓時，並不知要付多少代價。誓言貴重，正在於此。恕不從命。",
      "I did not hear this. Go home before I remember that I did.|這些話我沒聽見。趁我還沒想起來，回去吧。",
      "You are honest, so I will be. If you come again I must call the guard.|你以誠相待，我也直說。你若再來，我只好叫人了。",
    ],
    fierce: [
      "Me? Change sides? I'd have to learn all new names! No! Out!|我？換邊？那麼多新名字怎麼記得住！不幹！出去！",
      "Say that again in the daylight, with a spear in your hand! Now get off my wall!|有膽白天拿着槍再說一遍！現在給我下牆去！",
      "No! And take the back stairs, the front ones creak!|不去！從後梯走，前梯吱呀響！",
    ],
    proud: [
      "I do not go over to people. People come over to me. Good night.|向來是旁人投我，沒有我投旁人的。請回。",
      "Is that what they think I cost? Tell them to do the sum again.|他們以為我就值這些？叫他們重新算過。",
      "Leave the gift, or take it, it is nothing to me. The answer is the same.|禮留下也罷，拿走也罷，與我無干。話就是這句話。",
    ],
    cunning: [
      "Not today. But do write. I should like to know how things go with you.|今日不成。不過信可以常來，我很想知道你們那邊的情形。",
      "If I said yes at once, you would never trust me. So let us call this a no.|我若一口答應，你們反倒信不過我。那就當我沒答應吧。",
      "You have shown me how much your lord needs men. Thank you. Mind the step.|承你告訴我，你主公有多缺人。多謝。當心臺階。",
    ],
    fickle: [
      "I'm quite happy here this month. Ask me again when the granary is lower.|這個月我在這裡還挺好。等倉裡見底了，再來問我。",
      "So little? I'll say no, then, and tell my lord how loyal I was. He pays for that.|就這麼點？那我不去了。回頭稟告主公我多忠心，他會賞的。",
      "Tempting. But I have only just learned which of these people to be nice to.|我倒是動心。只是我才剛弄清楚，這裡該巴結誰。",
    ],
    craven: [
      "Do you know what they would do to me?! No! Go away! Did anybody see you?|你知道他們會怎麼處置我嗎？！不行！快走！有人看見你沒有？",
      "I can't. The walls here are very thick. Are yours thick? ...No, no. I can't.|不成。這裡的牆很厚。你們的厚不厚？……不，不，還是不成。",
      "I'd have to go past the sentries. In the dark. Past the dogs. No, thank you.|那得摸黑過崗哨，還得過狗。不了，多謝。",
    ],
    steady: [
      "No. I've men on that wall who think I'll be here in the morning. I will be.|不行。牆上那些弟兄信我明早還在。我明早就在。",
      "I took this post. I'll give it back when I'm told to. Mind how you go.|這差事是我接下的，要交，也得有人叫我交。路上小心。",
      "I heard you out. It's no. I'll give you till the drum to be gone.|話我聽完了。不成。更鼓響之前，你走遠些。",
    ],
    kind: [
      "I believe you mean it well. But who would look after them if I went? No.|我信你是一片好意。可我一走，誰來照看他們？不了。",
      "Go home safely. I shall say that a pedlar came, and I bought nothing.|平安回去吧。我就說來了個貨郎，我什麼也沒買。",
      "My lord is not a bad man. He is only frightened. I cannot leave him like that.|我主公不是壞人，只是害怕。我不能這樣丟下他。",
    ],
  },
  // the envoy, taken in the act
  spyCaught: {
    righteous: [
      "I came to speak, not to steal. Write that down first.|我來說話，不是來偷盜。先把這句記下。",
      "Do not punish the one I came to see. The answer was no. The fault is mine.|別為難我來見的人，那邊沒有答應。罪過在我一人。",
    ],
    fierce: [
      "Six of you! For me! I'm touched! Mind the arm!|六個人抓我一個！真給面子！當心我的胳膊！",
      "I knew I should have come through the front gate with a drum!|早知如此，還不如敲着鼓從大門進來！",
    ],
    proud: [
      "I was not caught. I was recognised. It happens to well-known people.|我不是被捉，是被認出來了。名氣大的人難免如此。",
      "Take your hands off. I know the way to a cell. It is always down.|把手拿開。牢房怎麼走我知道，往下就是。",
    ],
    cunning: [
      "Ah. So the kitchen boy was yours. That was good. I should have liked to think of that.|哦，原來那廚下小廝是你的人。高明。可惜不是我想出來的。",
      "You could hang me. Or you could ask me what I know. I know which I would do.|你可以殺我，也可以問問我知道些什麼。換了我，我曉得怎麼選。",
    ],
    fickle: [
      "Before anyone does anything hasty: are you looking for officers?|諸位先別動手，請問，貴處還缺不缺將領？",
      "I was only the messenger. I can carry messages the other way, too.|我不過是個送信的。反過來送，我也會。",
    ],
    craven: [
      "I said this would happen! I said so when they gave me the lantern!|我就說會這樣！他們把燈籠塞給我的時候我就說了！",
      "I'm lost! I'm a pedlar! I'm a lost pedlar! ...What do you mean, where is my cart?|我迷路了！我是貨郎！迷路的貨郎！……什麼，問我擔子在哪？",
    ],
    steady: [
      "Well. That's that. Is there a blanket down there?|罷了，就這樣吧。底下有被子沒有？",
      "I'd have done the same if I'd caught you. No hard feelings.|換了我捉到你，也是一樣。不怪你。",
    ],
    kind: [
      "Do not be rough with the innkeeper. He did not know who I was.|別為難店家，他不知道我是誰。",
      "You are only doing your work. Could someone send word that I am alive?|你們也是當差。可否替我捎個信，說我還活着？",
    ],
  },
  // the one who caught him
  spyTrap: {
    righteous: [
      "You came to buy what is not for sale. You will be treated fairly, and watched.|你來買不賣的東西。我們不會虧待你，也不會放鬆你。",
      "I am sorry it is you. I am not sorry that I looked.|竟然是你，我很遺憾。多看了一眼，我不後悔。",
    ],
    fierce: [
      "Got you! I heard that boot on the gravel from across the yard!|逮着了！隔着院子我就聽見你踩石子的聲響！",
      "Sit down! Talk! ...No, not you two! The one with mud on his knees!|坐下！說！……不是你們兩個！是膝上有泥的那個！",
    ],
    proud: [
      "In my town, a stranger buys two cups of wine and drinks neither. Did you think I would miss it?|在我的城裡，生人買兩杯酒，一杯也不喝。你當我看不出？",
      "They might have sent someone better. I shall try not to take it personally.|他們本可派個更好的來。我儘量不往心裡去。",
    ],
    cunning: [
      "I left that gate open for nine nights. I was beginning to feel neglected.|那扇門我留了九夜。再沒人來，我都要覺得受冷落了。",
      "Thank you for coming. Now I know which of our people your lord thinks is unhappy.|多謝光臨。如今我知道，你主公以為我們這裡誰不痛快了。",
    ],
    fickle: [
      "How much had you left for the next man? Purely for the record.|剩下那份，本是要給下一位多少？我只是記個帳。",
      "Pity. If you had come to me first, we might all have been spared this.|可惜。你若先來找我，何至於鬧到這一步。",
    ],
    craven: [
      "I only came down because I heard a noise! ...I caught a spy? I caught a spy! Did everybody see?|我不過聽見響動才下來看看！……我捉到奸細了？我捉到奸細了！大家看見沒有？",
      "Tie that knot tighter. No, tighter. Is anybody looking at me?|繩結再綁緊些。不，再緊些。是不是有人在瞪我？",
    ],
    steady: [
      "I walk the wall twice every night. Most nights it's a waste of shoes.|城牆我每夜走兩遍。多半是白費鞋。",
      "Nothing personal. You'll get the same food as the guard.|不是衝着你。飯食和守卒一樣，少不了你的。",
    ],
    kind: [
      "You are shivering. Bring a coat first. We can ask questions afterwards.|你在發抖。先拿件衣裳來，話回頭再問。",
      "I would rather it had been a thief. Sit by the fire. I have to keep you.|我倒寧願來的是個賊。坐到火邊來吧，我得留下你了。",
    ],
  },
  // the envoy before another lord, `{who}`, with an offer of alliance
  allyAsk: {
    righteous: [
      "My lord offers {who} his hand, and I offer my own name as surety for it.|我主願與{who}攜手，在下以自己的名聲作保。",
      "No tricks and nothing left unsaid, {who}. While you keep it, we shall keep it.|{who}，沒有花巧，也沒有暗話。你守一日，我們便守一日。",
    ],
    fierce: [
      "{who}! Why are we hitting each other when there are so many others to hit?|{who}！要打的人那麼多，咱們兩家打什麼？",
      "I was told to be polite, {who}, so: good day! Stand with us! Good day again!|{who}，臨行囑咐我要有禮，所以：有禮了！結盟吧！再有禮了！",
    ],
    proud: [
      "My lord could have sent anyone, {who}. He sent me. You may read the letter as well.|{who}，我主誰都可以派，派的是我。信你也不妨看看。",
      "Two great houses need not trip over one another. That is for small ones.|兩家大族，何必互相絆腳？那是小門小戶的事。",
    ],
    cunning: [
      "Look at the map, {who}, and cover our two houses with your hand. See who is left smiling?|{who}，請看地圖，把你我兩家用手遮住。剩下誰在笑？",
      "I do not ask you to like us, {who}. Only to count your borders, and then count them without ours.|{who}，不必喜歡我們。只請數數邊境，再除去我們這一段數一遍。",
    ],
    fickle: [
      "Friends for as long as it pays, {who}. I find those are the friendships that last.|{who}，有利一日，便好一日。依我看，這種交情最長久。",
      "Say yes, {who}, and the present is yours. Say no, and I have to carry it all the way back.|{who}，答應了，這禮就是你的。不答應，我還得一路扛回去。",
    ],
    craven: [
      "I come in peace! Very much in peace! {who}, could the guards stand a little further off?|我是來講和的！千真萬確！{who}，衛士可否站遠些？",
      "If we were allies, {who}, nobody would have to fight anybody. Think how nice that would be.|{who}，兩家結了盟，誰也不用打誰。你想想，多好。",
    ],
    steady: [
      "Your men and ours are both tired, {who}. We could each take one wall off the list.|{who}，你我兩家的兵都累了。不如各自少守一面牆。",
      "It's a plain offer, {who}. You don't march on us, we don't march on you.|{who}，話很簡單：你不打我們，我們不打你。",
    ],
    kind: [
      "There are villages between us that have been burned by both sides, {who}. Let us spare them.|{who}，你我之間有些村子，兩邊都燒過。饒了它們吧。",
      "My lord asks after your health, {who}. Only then does he ask after the war.|{who}，我主先問你安好，再談兵事。",
    ],
  },
  // a lord accepts the hand held out by `{who}`
  allyYes: {
    righteous: [
      "Then it is sworn. If I break it, let everyone here say so to my face.|那便立誓。我若背盟，在座諸位儘可當面指着我說。",
      "I give my word once. Tell {who} it has been given.|我許諾只許一次。告訴{who}，我許下了。",
    ],
    fierce: [
      "Done! Bring wine! And show me on the map whom we hit first!|成了！拿酒來！在圖上指給我看，先打哪一個！",
      "I like {who}! Hits hard! Better beside me than in front of me!|{who}我喜歡！下手重！站我身邊好過站我對面！",
    ],
    proud: [
      "I accept. {who} has the good sense to ask first. I shall remember it kindly.|我應允了。{who}曉得先來開口，是個明白人，我會記着這份情。",
      "Very well. Together we make a sight worth looking at.|也好。你我兩家並立，倒也是一番氣象。",
    ],
    cunning: [
      "We need the same thing for a little while. That is as firm a ground as any. Agreed.|眼下你我所求相同。論根基，這就夠牢靠了。成交。",
      "Agreed. My soldiers on that border have been wishing to stand somewhere else.|一言為定。守在那邊境的兵，我早就想挪個地方了。",
    ],
    fickle: [
      "Allies! I have always admired {who}. Since this morning, in fact.|結盟！我一向敬佩{who}。說來就是從今早起。",
      "Agreed, agreed. Is there another box, or is it only the one?|好說，好說。還有一箱沒有，還是只此一箱？",
    ],
    craven: [
      "Yes! Sign it! Sign it before anybody marches anywhere!|好！快簽！趁誰都還沒出兵，快簽！",
      "And if someone attacks me, {who} comes? Quickly? Good. Good.|若有人打我，{who}會來？來得快？好，好。",
    ],
    steady: [
      "Good. That's one gate I can leave on the latch. My thanks to {who}.|好。這下有一扇門不必上重閂了。替我謝過{who}。",
      "I'll keep to it. I won't make a song about it.|我會守約，也不必到處去說。",
    ],
    kind: [
      "I have not slept through a night on that border for a year. Thank {who} for me.|那邊境，我一年沒睡過整夜覺了。替我謝謝{who}。",
      "Let the ferries run again between us, and the markets open. That first.|先讓兩家之間的渡船再開起來，集市也開起來。這個最要緊。",
    ],
  },
  // a lord turns it down
  allyNo: {
    righteous: [
      "I cannot swear to a thing I might have to break. Take that as respect.|將來也許守不住的誓，我不能立。這是敬重，不是輕慢。",
      "Not while there is so much between us. I will not pretend otherwise.|你我之間隔着這許多事，現在不行。我不說假話。",
    ],
    fierce: [
      "An alliance? I was looking forward to that war! No!|結盟？這一仗我盼了好久了！不行！",
      "Tell {who} I'd sooner shake his hand after I've beaten him!|告訴{who}，等我打贏了，再同他握手不遲！",
    ],
    proud: [
      "I do not need a hand to hold. Tell {who} to look to his own feet.|我用不着人攙扶。叫{who}留心自己腳下吧。",
      "{who} sends me this, and thinks it is an offer. I think it is a plea.|{who}送這個來，自以為是商議。依我看，是求告。",
    ],
    cunning: [
      "And whom would it help more? Quite so. My regards to {who}.|這盟約，對誰的好處多些？正是如此。替我問候{who}。",
      "Not yet. When {who} is a little weaker, the terms will be better.|不急。等{who}再弱一分，條件自然更好。",
    ],
    fickle: [
      "I should love to. But someone else might ask me next week.|我很樂意。只是保不準過幾日還有別家來請。",
      "Is this all {who} thinks of me? I had hoped to be tempted.|在{who}眼裡我就值這些？我還指望動動心呢。",
    ],
    craven: [
      "What if the others hear of it? They would all come here! No, no.|別家知道了怎麼辦？都衝着我來！不行，不行。",
      "I'd like to, truly. But then I should be in it, shouldn't I?|我是真想答應。可答應了，我不就捲進去了嗎？",
    ],
    steady: [
      "No. I've stood alone this long. I know where everyone is.|不必了。我獨自守到今日，誰在哪裡，我心裡有數。",
      "I don't sign things I don't need. Safe road home.|用不着的約，我不簽。一路平安。",
    ],
    kind: [
      "I wish that I could. Too many of my people have lost someone to yours.|我也盼着能答應。可我的百姓，有太多親人死在你們手上。",
      "Forgive me. If I said yes today I should only grieve you later.|請見諒。今日若答應，日後反倒要傷你們的心。",
    ],
  },
  // a lord breaks the alliance with `{who}`
  allyEnd: {
    righteous: [
      "I give {who} fair warning. I will not strike from behind a treaty.|我先知會{who}一聲。躲在盟約後頭動手的事，我不做。",
      "It grieves me, but I cannot walk that road beside {who} any longer.|心中雖痛，但這條路，我不能再與{who}同行了。",
    ],
    fierce: [
      "Tell {who} it's off! And tell him to be ready, I want a proper fight!|告訴{who}，盟約作罷！叫他備好，要打就好好打一場！",
      "I've kept my hands in my sleeves long enough!|我這雙手，在袖子裡揣得夠久了！",
    ],
    proud: [
      "{who} was useful to stand beside. I have grown taller since.|與{who}並肩，從前還有些用處。如今我長高了。",
      "There is room for one at the top. I was too polite to say so before.|頂上只容得下一個人。先前客氣，沒有說破。",
    ],
    cunning: [
      "Nothing has changed between {who} and me, except the map.|我與{who}之間什麼都沒變，變的只是地圖。",
      "An alliance is a bridge. One does not stand on it for ever.|盟約不過是座橋。沒有人一輩子站在橋上。",
    ],
    fickle: [
      "It was lovely while it lasted. I never said how long that was.|這些日子處得很好。至於能好多久，我可沒說過。",
      "{who} will understand. In my place, {who} would have done it sooner.|{who}會明白的。換了是{who}，只怕更早。",
    ],
    craven: [
      "I'd rather end it before {who} does. You see that, don't you?|與其等{who}先反悔，不如我先。你說是不是？",
      "Send the letter. And then shut the gates. No, shut the gates first!|把信送去。然後關城門。不，先關城門！",
    ],
    steady: [
      "It's done its work. I'll say so openly, and he'll have time to arm.|這盟約該做的都做了。我明說出來，也讓他有工夫備戰。",
      "I don't like doing this. I'd like it less if he heard it from someone else.|這事我不樂意做。可讓他從旁人口裡聽說，更不像話。",
    ],
    kind: [
      "I have put this letter off for ten days. {who} deserves to have it from me.|這封信我拖了十天。該由我親口告訴{who}。",
      "Let the ferries cross once more, both ways. Then close them.|讓渡船兩邊再各過一趟，然後封渡吧。",
    ],
  },
  // and the one it is broken with
  allyHurt: {
    righteous: [
      "So that is what {who}'s oath weighs. Very well. Mine is over too.|原來{who}的誓言就這點分量。罷了，我的也到此為止。",
      "I kept my side of it. Let that be known, and sound the drums.|我這邊沒有負約。此事要叫天下知道。擂鼓。",
    ],
    fierce: [
      "WHAT?! After I shared my wine?! Saddle the horses!|什麼？！我的酒他都喝了！備馬！",
      "Good! I was getting fat on all this friendship! We ride first!|好！天天交好，我都養胖了！咱們先動手！",
    ],
    proud: [
      "{who} has just made the smallest name in the realm a little smaller.|{who}那點名聲，如今又小了一圈。",
      "I am not angry. I am choosing which of his towns to begin with.|我沒有動怒。我在挑，先從他哪一座城下手。",
    ],
    cunning: [
      "Three weeks later than I expected. Open the other box, the plans are in there.|比我料的還晚了二十天。打開另一隻匣子，方略都在裡面。",
      "How thoughtful of {who} to tell me first. That is a week I did not have yesterday.|{who}先來知會我，真是體貼。昨日我可還沒有這七日工夫。",
    ],
    fickle: [
      "The nerve! ...I was going to do it on the new moon.|豈有此理！……我本打算下月初一先開口的。",
      "Send back the present. No, wait. Send back the box.|把禮退回去。慢着，把匣子退回去就行。",
    ],
    craven: [
      "But we had wine! There was a toast! Does this mean he is coming here?|可我們喝過酒的！還祝過酒的！這是說他要打過來了？",
      "I knew it. I knew it when he smiled. Who is on the north wall?|我就知道。他一笑我就知道。北牆上是誰在守？",
    ],
    steady: [
      "Right. Put the men back on that wall. We've done it before.|知道了。把人調回那面牆上。又不是沒守過。",
      "I'm not surprised. I'm only sorry. Call the officers.|不意外，只是可惜。召諸將來。",
    ],
    kind: [
      "I had begun to call {who} a friend in front of my children.|在孩子們面前，我都開口稱{who}作朋友了。",
      "Get the farmers in from the border tonight. We can be angry tomorrow.|今夜先把邊境的農戶接進城來。要生氣，明日再說。",
    ],
  },
};
