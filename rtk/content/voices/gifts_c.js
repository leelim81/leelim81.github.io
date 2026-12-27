// What each officer says when the lord gives him a treasure: `awe` as he sees it, `bestow` his thanks (docs/VOICES.md): Dong Zhuo, Lu Bu, Yuan Shao, and the lesser lords, with their officers.
export default {
  // ───────── Dong Zhuo's people ─────────
  dongzhuo: {
    awe: [
      "Do you know what this is worth? A whole province! I have had men killed for a tenth of it.|你們可知它值多少？值一整個州！為了比它差十倍的東西，我都殺過人。",
      "@item:sevenstar,!lord:caocao,year>=190 Cao Cao drew this very sword behind my back, then knelt and called it a gift. See how sharp he wanted it!|當年曹操在我背後拔的就是這口刀，被我撞見，才跪下說是獻寶。看，他磨得多利！",
    ],
    bestow: ["@!ruler People bring me gifts because they fear me, {lord}. You did it without being afraid. I shall remember that.|旁人送我東西，是因為怕我。{lord}，你不怕我，還是給了。這份情，我記下了。"],
  },
  liru: {
    awe: [
      "Extraordinary. With this for a bribe, I could have the gate of any city in the realm opened from inside.|了不得。拿它去行賄，天下哪座城，我都能叫人從裡頭把門打開。",
      "@medicine Whoever knows what heals a man also knows what kills him. Until today I had studied only the second half.|懂得什麼能救人，也就懂得什麼能殺人。在今日之前，我只學過後一半。",
    ],
    bestow: ["Others have used my plans and been ashamed of me. You honour me before the whole hall, my lord. I shall earn it.|別人用我的計，又嫌我這個人。主公卻當着滿堂的人厚待我。這份恩，我必報答。"],
  },
  huaxiong: {
    awe: [
      "I've gone through the baggage of every man I ever beat. Not one of them had anything as good as this!|我打敗過那麼多將領，行李都翻過，沒有一個拿得出這麼好的東西！",
      "@weapon Open the gate and find me an enemy! I can't hold a weapon like this and stand still!|快開關門，給我找個敵將來！手裡拿着這樣的兵器，叫我怎麼站得住！",
      "@item:wineofvalor They poured this for the man who'd bring them my head, and he never came back. I'll drink it for him!|這杯酒，原是斟給來取我首級的人。他沒能回去，我替他喝了！",
    ],
    bestow: ["Put me in front tomorrow, my lord, right in front! You'll see that you gave this to the right man!|主公，明日讓我打頭陣，走最前頭！叫你看看，這東西沒有給錯人！"],
  },
  // ───────── Lu Bu's people ─────────
  lubu: {
    awe: [
      "Something like this belongs to the greatest man alive. Well, here I am.|這等寶物，只配歸天下第一的人。好，我在這裡。",
      "@item:redhare Red Hare! A thousand li in a day, and he lets nobody ride him but me. Look, he has seen me.|赤兔！日行千里，除了我，誰也別想騎牠。看，牠瞧見我了。",
      "@item:skypiercer Can you hold this out level with one hand? No? I can. Nobody else alive can fight with this halberd.|你單手能把它平舉起來麼？不能？我能。天下使得動這桿畫戟的，只有呂布。",
    ],
    bestow: ["@!ruler Others promised me everything, and gave me words. You put this before me and promised nothing. Lu Bu is grateful.|旁人什麼都許給我，到頭來全是空話。主公一句沒許，東西先給了。呂布感激。"],
  },
  diaochan: {
    awe: [
      "How odd. For once, nobody in the hall is looking at me. They are all looking at this. And so am I.|真稀奇。滿堂的人，頭一回沒在看妾身，都在看它。妾身自己也在看。",
      "@item:sevenstar,!lord:dongzhuo/caocao,year>=190 This sword was my foster father's. He sent a man to kill Dong Zhuo with it, and the man failed. So he turned to me.|這口刀是義父家傳的。他託人拿它去刺董卓，那人沒有成事。義父這才來求妾身。",
    ],
    bestow: ["You did not ask me to smile for it, my lord, or to dance. From now on, whatever I hear, you shall hear.|主公沒叫妾身笑，也沒叫妾身跳舞，就把它給了妾身。往後妾身聽見什麼，都告訴主公。"],
  },
  chengong: {
    awe: [
      "Wait. Let me look at it properly. I have read about this, and I always thought that the writers exaggerated.|且慢，讓我看個仔細。書上早就讀到過，我一直當是古人誇大其詞。",
      "@item:mengde,!lord:caocao Cao Cao wrote this? It is good. It is very good. ...I had so hoped that it would be bad.|這是曹孟德寫的？好。寫得真好。……我多盼着它寫得不好。",
    ],
  },
  lulingqi: {
    awe: [
      "Oh! May I touch it? ...Nobody talk to me. I want to remember for ever what it looks like today.|呀！我能摸摸麼？……誰都別跟我說話。它今天是什麼樣子，我要記一輩子。",
      "@item:skypiercer My father's halberd! When I was six I couldn't get it off the floor. Look at me now! I'm holding it up!|是父親的畫戟！六歲那年，我連抬都抬不起來。你們看！我舉起來了！",
      `@item:redhare Red Hare! I'm really allowed to ride him? Father always said, "When you are older"!|赤兔！我真的可以騎了？父親總是說：「等你長大再說！」`,
    ],
    bestow: ["Thank you, my lord! Thank you! I had a very dignified answer ready, and now I've forgotten all of it.|謝主公！謝謝主公！我本來想好了一番體面話，這下全忘光了。"],
  },
  gaoshun: {
    awe: [
      "I have been a soldier all my life. I have never stood this close to such a thing.|我當了一輩子兵，從沒離這樣的寶物這麼近。",
      "@item:masterwu Wu Qi ate what his soldiers ate, and never lost a battle. I have tried to live by that one line.|吳起與士卒同食，一生未嘗敗績。我帶兵，學的就是這一句。",
      "@armour This would stop any arrow. It is one coat. I have seven hundred men.|這副甲，什麼箭都擋得住。可惜只有一副。我有七百人。",
    ],
  },
  // ───────── Yuan Shao's people ─────────
  yuanshao: {
    awe: [
      "Magnificent! My grandfather was a duke, and even he would have got up from his chair to look at this.|了不起！家祖位列三公，見了它，也要離座起身來看。",
      "@item:goldenarmor Gold from the collar to the knee! The whole army will see me from ten li away, and so they should.|從領口到膝下，全是金鱗！十里之外，三軍都望得見我。正該如此！",
    ],
    bestow: ["@!ruler My family is given things every day, my lord, and forgets them. I shall write to all my kinsmen about this one.|我袁家天天有人送禮，轉頭便忘了。唯獨主公這一件，我要寫信告訴全族。"],
  },
  yanliang: {
    awe: [
      "At last, something in this camp that is as famous as I am.|軍中總算有一樣東西，名氣跟我一般大了。",
      "@weapon Write to the best fighter they have, and tell him what I am holding. It is only fair to warn him.|寫信給敵軍最能打的那一位，告訴他我手裡拿的是什麼。先知會一聲，才算公道。",
    ],
  },
  tianfeng: {
    awe: [
      "My eyes are wet. It is nothing. When an old man sees something without a flaw, he may weep once.|眼睛濕了，不礙事。老頭子見了這樣十全十美的東西，總可以流一回淚吧。",
      "@item:artofwar Sun Tzu says that a ruler must never go to war in anger. I have said so for twenty years! Read it, all of you!|孫子有言，主不可以怒而興師。這話我說了二十年！你們都來讀一讀！",
    ],
  },
  wenchou: {
    awe: [
      "Quiet, everybody, I'm looking at it! ...It's so good I could cry! I'm NOT crying!|都別吵，我在看呢！……好得我都想哭了！我沒哭！",
      "@with:yanliang Yan Liang! Come and see! It's mine! You can look at it, but you can't touch it!|顏良！快來看！是我的！看可以，摸不行！",
      "@horse Will this one carry me all day at a gallop? The last three lay down halfway!|這匹馱着我，能一口氣跑上一整天？前頭那三匹，跑到半路全趴下了！",
    ],
    bestow: ["Who do you want beaten, my lord? Tell me his name and I'll go now! Never mind dinner, I'll go NOW!|主公，你想收拾誰？說個名字，我這就去！飯不吃了，這就去！"],
  },
  shenpei: {
    awe: ["Who has handled this before me? I want every name. ...No. For once, let me only look at it.|在我之前，有誰經手過它？名字都給我報上來。……不。這一回，先讓我好好看看。"],
    bestow: ["I have never kept a coin that was not mine, my lord. This I shall keep, and answer for it with my life.|主公，不是我的，我一文錢也沒留過。這一件，我收下。人在，它就在。"],
  },
  yuanshang: {
    awe: ["Don't I look wonderful, standing next to it? Somebody bring me a mirror!|我站在它旁邊，是不是好看極了？快，拿面鏡子來！"],
    bestow: ["Wait till my brother hears that it's mine! ...Oh, and thank you. Mother says one must always say thank you.|等我大哥知道它歸了我，看他怎麼說！……對了，多謝。母親說，收了禮要道謝。"],
  },
  yuantan: {
    awe: ["This is what a father leaves to his eldest son. ...I'd stopped hoping that I would ever have such a thing.|這樣的東西，本該是父親傳給長子的。……我早就不指望了。"],
    bestow: ["You could have chosen anyone, and you chose me. I've waited half my life for that. You won't be sorry.|那麼多人，偏偏選了我。這一天，我等了半輩子。絕不叫你後悔。"],
  },
  jushou: {
    awe: ["I tell everybody to wait and think first. And look at me: my hand went out to it before I had thought at all.|我總勸人先想一想，等一等。可你們看，我一見它，還沒想，手就先伸出去了。"],
    bestow: ["When the enemy has eaten his last sack of grain, my lord, your soldiers will still have hot food. I promise you that.|主公放心。等到敵軍吃完最後一袋糧，我軍灶上還有熱飯。我用這個報答主公。"],
  },
  gaolan: {
    awe: ["I once stood guard outside a treasury for two years. So that's the kind of thing I was guarding!|從前我在庫房門外守過兩年。原來我守的，就是這樣的東西！"],
    bestow: ["I've fought for years, and hardly anyone knows my name. You do, my lord. Put me where it's worst, and I'll hold.|我打了這麼多年仗，沒幾個人知道我姓名。主公知道。哪裡最險，就派我去，我守得住。"],
  },
  gaogan: {
    awe: ["I wouldn't change that for a whole province! ...A big province? No. Not even for a big one.|拿一個州來換，我也不換！……要是個大州呢？不，大州也不換。"],
    bestow: ["I always keep a horse saddled, my lord, in case I need to leave. I've just told them to take the saddle off.|主公，末將一向備着匹鞍馬，好隨時走人。方才，已經叫人把鞍子卸了。"],
  },
  guotu: {
    awe: ["Do look at the faces of those who hoped to have it. I hardly know which is the finer sight, they or this.|瞧瞧那些眼巴巴盼着它的人，是什麼臉色。真不知哪一樣更好看，是他們，還是它。"],
    bestow: ["I say unkind things about nearly everybody, my lord. I find that I have nothing to say of you but thank you.|主公，我這個人，說起誰來都沒幾句好話。唯獨說到主公，我只有「多謝」二字。"],
  },
  fengji: {
    awe: ["But this is famous! Then I shall be famous too, for having it! Let me stand where they can all see us.|這可是天下聞名的寶貝！有了它，我也要跟着出名了！讓我站到人人看得見的地方去。"],
    bestow: ["I used to give you my second-best plan, my lord, and keep the best one back. From today you shall have both!|主公，從前我獻的都是第二好的計，最好的那條自己留着。從今天起，兩條都給你！"],
  },
  xuyou: {
    awe: [
      "I can tell you the price of anything under heaven, to the last coin. ...But not of this. This has no price.|天下的東西，我看一眼，就知道值幾文錢。……這一件，我說不出來。它是無價的。",
      "@item:mengde,!lord:caocao Cao Cao wrote this? Little Cao Cao? When we were boys, I used to do his lessons for him!|這是曹操寫的？那個小阿瞞？小時候，他的功課還是我替他做的呢！",
    ],
    bestow: ["A lord who knows what a friend is worth! I'm really touched. My next piece of advice is free, my lord.|總算有位主公，曉得朋友值什麼價！我是真感動。主公，下一條計，我分文不收。"],
  },
  hanmeng: {
    awe: ["What a treasure! And I never look to either side, so I must have walked past it every day!|好寶貝！我走路從不看兩邊，這些日子，怕是天天打它旁邊走過！"],
    bestow: ["I cannot think what I did to earn it, my lord. But show me a road, and I will thank you at the far end of it.|主公，我想不出自己立過什麼功。你指條路，前頭有什麼我都闖過去，拿這個謝你！"],
  },
  jiangqi: {
    awe: ["I have been on the road for ten years, and I never once stopped to look at anything. I am stopping now.|我趕了十年的路，從沒為什麼東西停下來看過。今天，我停下來了。"],
    bestow: ["I shall remember this, my lord. If you are ever surrounded, I shall be on the road before your letter reaches me.|今日之恩，末將記住了。主公哪天若是被圍，求援的信還沒送到，末將已經在路上了。"],
  },
  chunyuqiong: {
    awe: [
      "I am quite sober, and I can still see it. So it must really be there. Well, well!|我這會兒清醒得很，它還在眼前。這麼說，是真的了。好，好！",
      "@item:dukang/wineofvalor Nobody move. Nobody sneeze. I have waited my whole life to smell this wine.|誰都別動，誰也別打噴嚏。這酒的香味，我等了一輩子。",
    ],
    bestow: ["I shall drink to you tonight, my lord. I should have been drinking anyway, but tonight I shall mean it.|今晚我要敬主公。酒嘛，本來也是要喝的，不過今晚這一杯，是真心實意。"],
  },
  // ───────── the riders and bandits of Dong Zhuo and Lu Bu ─────────
  niufu: {
    awe: ["Which way was it facing when they found it? East? East is lucky! ...Oh, it's so beautiful, I don't care which way!|找到它的時候，它朝着哪一邊？東邊？東邊吉利！……哎，真好看，朝哪邊都行！"],
    bestow: ["My diviner promised me good luck today, and for once he was right! Thank you, my lord! Thank you!|卜者說我今天有大喜，這回總算說中了！謝主公！謝主公！"],
  },
  lijue: {
    awe: [
      "If this were in another man's house, I would burn the house down to get it. And it is mine already!|這東西若在別人家裡，我燒了他的房子也要弄到手。如今倒好，已經是我的了！",
      "@item:imperialseal,year>=195 The imperial seal? I kept the emperor in my camp for months, and nobody told me that this was missing!|這就是傳國玉璽？天子在我營裡住了好幾個月，怎麼沒人告訴我玉璽丟了！",
    ],
    bestow: ["Nobody ever gave me anything, my lord. All I own, I took. ...Thank you. That is what one says, isn't it?|從來沒人給過我東西，我有的，都是搶來的。……謝主公。這時候，是該這麼說吧？"],
  },
  guosi: {
    awe: ["I was going to steal this! I'd counted the guards and everything. I never dreamt that it would be this good!|我本來打算偷它的！守衛有幾個，都數好了。真沒想到，它有這麼好！"],
    bestow: ["If you handed me a cup of wine now, my lord, I'd drink it and not ask what's in it. I say that to nobody.|主公，如今你遞杯酒來，我接過就喝，不問裡頭有什麼。這話，我沒對別人說過。"],
  },
  zhangji: {
    awe: ["That would buy food for five thousand men all winter. And I could not bring myself to sell it. It is too fine.|拿它去換糧，夠五千人吃一個冬天。可我竟捨不得換。實在太好了。"],
    bestow: ["My men have followed me hungry all over the west, my lord. When they hear how you treat us, they will cheer you.|弟兄們跟着我，餓着肚子走遍了西邊。聽說主公這樣待我們，他們準要齊聲喝采。"],
  },
  huzhen: {
    awe: ["Stand up straight, all of you! Don't you know what you're looking at? That is the finest thing in this camp!|都給我站直了！知不知道你們看的是什麼？這是全軍上下最好的寶貝！"],
    bestow: ["Did everybody hear? My lord gave it to ME! ...I mean, thank you, my lord. Nobody will laugh at me now.|都聽見沒有？主公給的是我！……我是說，多謝主公。往後再沒人敢笑我了。"],
  },
  xurong: {
    awe: ["When I was a boy in Liaodong, we heard about this. It seemed as far away as the moon.|小時候在遼東，就聽人說起過它。那時候覺得，它跟月亮一樣遠。"],
    bestow: ["I am no speaker, my lord. The next army that walks into my trap will be my way of thanking you.|末將不會說話。主公且等着，下一支踏進我埋伏的敵軍，就是我的謝禮。"],
  },
  fanchou: {
    awe: ["Is that the one from the stories? The real one? Pinch me, somebody! ...OW! It's the real one!|這就是故事裡講的那個？是真的？誰來掐我一把！……哎喲！是真的！"],
    bestow: ["You're a true friend, my lord! I say that to everybody, but this time I've thought about it!|主公真夠朋友！這話我見人就說，可這一回，我是想過才說的！"],
  },
  weixu: {
    awe: ["Are you sure it isn't meant for one of the great generals? I've never been let near anything so good.|這不是要給哪位大將的吧？這麼好的東西，從來沒人讓我挨近過。"],
    bestow: ["For years everybody looked straight past me, my lord. You didn't. Whoever wants to hurt you must get past me first.|這些年，誰的眼裡都沒有我，主公卻有。往後誰想動主公，先過我這一關。"],
  },
  houcheng: {
    awe: [
      "All my life I've looked after fine things for other people. I never thought that I'd have one of my own.|好東西，我替別人照看了一輩子。沒想過，自己也會有一件。",
      "@item:redhare Red Hare! I used to watch him run, and forget to breathe. And now it's me who holds the reins?|是赤兔！從前看牠跑，我連氣都忘了喘。如今，韁繩竟在我手裡？",
    ],
    bestow: [
      "I'll brew you a jar of my very best, my lord. I'm not good with words, but you'll taste how grateful I am.|我給主公釀一罈最好的酒。我嘴笨，不會說話，有多感激，主公一嚐就知道。",
      "@!lord:lubu,year>=199 I once took Lu Bu a present of wine, and he had me flogged. You give ME a present. I'll never forget it, my lord.|從前我給呂布送酒，反挨了一頓板子。主公倒給我送禮。這份恩情，我怎麼忘得了。",
    ],
  },
  songxian: { awe: ["Quick, let me see! Move over, you're in the way! ...Oh. I'd have waited a whole year for that.|快，讓我看看！過去點，你擋着我了！……哎呀。為了它，等上一年我也肯。"] },
  caoxing: {
    awe: [
      "My eyes are trained to stay on the target, and on nothing else. Today they will not leave this.|我這雙眼練了多年，向來只盯着靶子。今天，竟離不開它了。",
      "@item:carvedbow/twostonebow Hush, and listen to the string. ...With this bow I could hit a swallow in the eye at two hundred paces.|別說話，聽這弦聲。……有這張弓，兩百步外，連燕子的眼睛我也射得中。",
    ],
    bestow: ["Which enemy officer troubles you most, my lord? In return for this, I will stop him with a single arrow.|主公最頭疼的敵將是哪一個？為謝這份厚賜，我只用一箭，叫他再也不來煩主公。"],
  },
  haomeng: {
    awe: ["So this is what the strong keep for themselves! I've served several of them, and not one ever showed me.|原來強主手裡藏的，是這樣的東西！我跟過好幾位，沒有一位肯讓我看一眼。"],
    bestow: ["I've always gone where I was paid best, my lord. I don't hide it. After this, nobody is going to pay me better.|哪邊給得多，我就往哪邊去，這我不瞞主公。有了今天，誰也開不出更高的價了。"],
  },
  chenglian: {
    awe: ["It's really here! Somebody ride round the camp and shout the news! No, I'll go myself! Where's my horse?|它真的來了！誰騎馬繞營一圈，喊給大夥聽聽！……算了，我自己去！我的馬呢？"],
    bestow: ["Come up on the wall tomorrow, my lord, and watch us! The first charge of the day will be for you!|主公明天請到城頭上來看！頭一陣，是我專為主公衝的！"],
  },
  wudun: {
    awe: ["I don't talk much. But there's nothing like that where I come from. All we've got in the hills is rocks.|我話不多。可這樣的東西，我們山裡沒有。山裡只有石頭。"],
    bestow: ["I've three good friends in the hills. They'll ask me what sort of lord does a thing like this. I'll say: mine.|山裡我有三個好兄弟。他們準要問，什麼樣的主公肯這麼待人。我就說，是我的主公。"],
  },
  sunguan: {
    awe: ["If a merchant had come up our mountain road with that, we'd have been too amazed to rob him!|要是哪個客商帶着它打我們山下過，我們準看傻了眼，連搶都忘了搶！"],
    bestow: ["When I walk in, most people hide what they've got. You gave me the best of yours, my lord. I'm with you for good.|別人見我進門，都忙着藏東西。主公倒把最好的給了我。這輩子，我跟定主公了。"],
  },
  zhangxian: {
    awe: ["Do not tell me what it cost! I should have to be careful with it, and I have never been careful in my life!|別告訴我它值多少錢！知道了，我就得小心伺候。我這輩子，還沒小心過！"],
    bestow: ["I had rather charge a city wall than make a speech, my lord. Find me a wall, and I will thank you properly!|叫我說謝恩的話，不如叫我去衝城牆。主公給我找座城牆，我好好謝你！"],
  },
  leixu: {
    awe: [
      "Do you hear that beat? It is my heart. I could march a whole army to it!|聽見這鼓點沒有？是我的心在跳。這麼響，一支兵馬都能踩着它走！",
      "@item:bronzedrum This is no drum for a feast. Strike it, and men are on their feet before they know why. Let me hear it!|這可不是宴席上的鼓。一敲，人還沒回過神，腳已經站起來了。快讓我聽聽！",
    ],
    bestow: ["If you hear drums outside the wall at night, my lord, sleep well. It is I, keeping your enemies awake.|主公夜裡若聽見城外鼓響，儘管安睡。那是我在擂鼓，叫主公的敵人睡不着。"],
  },
  yangding: {
    awe: ["I keep a list of everything that others were given and I was not. This is better than the whole list!|別人得了、我沒得的東西，我一樣樣都記着。這一件，比那些加起來還好！"],
    bestow: ["I came here with eleven grudges, my lord. For your sake I have just forgiven ten of them.|主公，我來的時候，心裡記着十一筆仇。看在主公份上，方才消了十筆。"],
  },
  duanwei: {
    awe: ["The finest thing I ever saw was a field of ripe wheat, with no soldiers in it. This comes very close.|我見過最好的東西，是一片熟透的麥子，田裡一個兵也沒有。這個，也差不多了。"],
    bestow: ["Every autumn, my lord, the first sack of my harvest is yours. Other men had to threaten me for it.|往後每年秋收，頭一袋麥子都歸主公。別人想要，可得拿刀來逼我。"],
  },
  zhaocen: {
    awe: ["Which door shall I lock it behind? I have forty keys here, and not one of the locks is good enough for it.|該把它鎖在哪扇門後頭？我這裡有四十把鑰匙，沒有一把鎖配得上它。"],
    bestow: ["Thank you, my lord! The key to it goes round my neck, not on my belt with the others. Nobody shall take it from me.|多謝主公！它的鑰匙，我要掛在脖子上，不跟別的一起掛在腰間。誰也休想從我這裡拿走。"],
  },
  // ───────── those who serve in the middle country and the south-east ─────────
  sufei: {
    awe: ["Is this the one that the boatmen talk about at night? I always thought that they had made it up.|船家夜裡常說起的，就是它？我一直當是他們編來解悶的。"],
    bestow: ["Thank you, my lord. I am not famous, and you thought of me. I shall look after it as I would a friend's child.|多謝主公。我沒什麼名氣，難得主公想着我。我會好好照看它，就像照看好友的孩子。"],
  },
  kuaiyue: {
    awe: ["Lords have gone to war for less than this. I could name you four such wars, and tell you who lost them.|為了不如它的東西，諸侯們也開過戰。我能說出四場來，還能說出是誰輸的。"],
    bestow: ["A gift like this can buy a man, my lord. I say so openly, because I have never been bought so gladly.|主公，這樣的厚禮，是能把人買下的。我不怕明說：給人買下，我還從沒這麼樂意過。"],
  },
  liuyao: {
    awe: ["Good heavens. At court one hears of such things, but one is never allowed to go near them.|天哪。這等寶物，在朝中只聽人說起，從不許人走近。"],
    bestow: ["@!ruler Thank you, my lord. People will say that I do not deserve it. I should so like to prove them wrong, for once.|多謝主公。旁人準要說我不配。這一回，我真想爭口氣，叫他們看看。"],
  },
  yanbaihu: {
    awe: ["That's worth more than my whole hill! And that's counting the cows!|這一件，比俺整座山還值錢！連山上的牛都算進去，也比不過！"],
    bestow: ["@!ruler All of it? You don't want half back? ...Nobody ever gave me a whole one before! I'm your tiger now!|全給俺？不用分你一半？……從沒有人給過俺一整份！往後，俺就是你的老虎！"],
  },
  wanglang: {
    awe: ["I have written eleven poems in praise of this, and had never seen it. I shall have to correct all eleven.|老夫寫過十一首詩詠它，卻從沒親眼見過。如今一看，十一首都得改。"],
    bestow: ["@!ruler I have talked for sixty years, my lord, and nobody could ever stop me. You have done it. Thank you.|老夫說了六十年的話，誰也攔不住。今日主公這份厚賜，倒叫老夫說不出話來。多謝。"],
  },
  yuji: {
    awe: [
      "Bring this to a house full of sick people, and they would all sit up to look. That is half a cure already.|把它帶到病人跟前，個個都會坐起來看。這病啊，就先好了一半。",
      "@item:bookofpeace This book was meant to teach men how to heal. One man read it, and raised an army. What a pity.|這部書，本是教人治病救人的。有人讀了，卻拿它去起兵。可惜，可惜。",
    ],
    bestow: ["Every morning I shall pray for you, {lord}, and every afternoon I shall see to your sick. I have no other thanks.|貧道每日早上為你祈福，{lord}，下午替你的人看病。貧道能拿來道謝的，就這些了。"],
  },
  zhoushan: {
    awe: ["Twenty years a smuggler, and I have never had anything so precious on my boat. Cover it up, quick!|跑了二十年私貨，船上從沒載過這麼貴重的東西。快，拿布蓋上！"],
    bestow: ["Thank you, my lord. If there is anything you want that is behind a guarded gate, tell me. It will be here by morning.|多謝主公。主公想要什麼，隔着幾道關卡也不怕。告訴我一聲，天亮前就送到。"],
  },
  lugong: {
    awe: ["Put this on top of a hill, and a whole army would climb up after it, straight into a trap. I should climb, too.|把它擺在山頂上，敵人準會全軍爬上來搶，一頭栽進埋伏。換了我，我也爬。"],
    bestow: ["You need no bait to lead me, my lord. I would have followed you for nothing. But I thank you with all my heart.|主公用不着拿餌來引我，我本來就跟定了主公。不過這份厚賜，我打心底裡感激。"],
  },
  zhangying: {
    awe: ["Where shall I keep it? Not near a lamp! I've lost a whole storehouse to one lamp, and this is worth ten!|放哪兒好呢？可別靠近燈火！我有座倉庫，就是一盞燈燒掉的。這一件，抵得上十座！"],
    bestow: ["You trust me with this, my lord? I'm not brave, but I'm grateful. I'll sleep beside it every night!|主公信得過我？我膽子不大，可我知道感恩。我要夜夜守着它睡！"],
  },
  shixie: {
    awe: [
      "Ships from every sea have put in at my harbour, and none of them ever brought me a thing like this.|四海的船，都在老夫的港裡停過，沒有一艘帶來過這樣的寶貝。",
      "@item:zuoannals The Annals of Zuo, and such an old copy! Forgive me. I shall be no use to anyone until I have read it through.|《左氏春秋》，還是這麼老的本子！諸位見諒，沒讀完之前，老夫什麼事也辦不了。",
    ],
    bestow: ["@!ruler I have been polite to a great many lords. To you, my lord, I am truly grateful. I had forgotten how that feels.|老夫對哪位諸侯都客客氣氣。對主公，卻是真心感激。這種滋味，老夫都快忘了。"],
  },
  shihui: {
    awe: ["My father used to send things like this to great lords, to keep them friendly. I never saw one come to us.|這樣的寶物，家父向來是送去討諸侯歡心的。我還沒見過，有人往我們家送。"],
    bestow: [
      "@!lord:shixie This is not to make me feel safe before something happens? ...No? Then thank you, my lord. I do feel safe.|這不是先叫我安心，過後再動手吧？……不是？那就多謝主公。我真的安心了。",
      "@lord:shixie You did not send it to some great lord, Father? You kept it for me? Then I shall take good care of it, and of you.|父親沒拿去送給哪位諸侯，倒留給了我？那我一定好好看護它，也看護您。",
    ],
  },
  // ───────── Gongsun Zan's people ─────────
  gongsunzan: {
    awe: [
      "The great families keep things like this locked up in the capital. I never thought that one would reach the frontier.|京裡那些世家，把這樣的寶物都鎖在屋裡。沒想到，邊塞上也能見到一件。",
      "@item:jadelion/flyinglightning A white horse, and what a white horse! All three thousand of mine together are not worth this one.|白馬！好一匹白馬！某那三千匹加在一起，也抵不上這一匹。",
    ],
    bestow: ["@!ruler Great families looked down on me, my lord, because my mother was a servant. You never have. Send me anywhere you like.|某的母親出身低微，世家都瞧不起某。主公卻從不如此。往後刀山火海，某也替主公去。"],
  },
  gongsunxu: {
    awe: [
      "Things like this are given to men like my father. I keep turning round to see whether he is behind me.|這樣的寶物，都是給家父那種人的。我老想回頭看看，他是不是站在我身後。",
      "@horse,!item:jadelion/flyinglightning A horse that is not white! My father never let me have one. Oh, what a beautiful colour!|不是白馬！家父從來只許我騎白的。哎，這毛色真好看！",
    ],
    bestow: ["When I am afraid in battle, I shall remember that you thought me worth this. I promise you that I will not run.|打起仗來，我會怕。可一想到您這樣看重我，我就站得住了。我答應您，絕不逃跑。"],
  },
  tiankai: {
    awe: ["After so many years of war, all I see is burnt fields. I had forgotten that there were still beautiful things.|打了這麼多年仗，眼裡只有燒焦的田地。我都忘了，世上還有這麼好看的東西。"],
    bestow: ["I have held bad ground for lords who never asked how I was. For you, my lord, I would hold it gladly.|從前我替人死守荒地，沒有一位主公問過我好不好。換了主公，再苦的地方我也守得甘心。"],
  },
  yangang: {
    awe: ["Let the whole vanguard see this before we ride! They would charge anywhere for a sight of it!|出發之前，讓先鋒營都來看一眼！看過了它，叫他們往哪兒衝都肯！"],
    bestow: ["I always ride in front, my lord, so I never see who is watching me. It was you. Thank you.|末將打仗總在最前頭，不知道後面有誰在看。原來是主公。多謝主公。"],
  },
  // ───────── Yuan Shu's people ─────────
  yuanshu: {
    awe: [
      "Do you know, I believe that this is good enough for me. I have never said that of anything before.|嗯，我看這一件，倒還配得上我。我對什麼東西，都沒說過這話。",
      `@item:imperialseal "Heaven gives the mandate: long life, and a reign without end." It is carved in the jade. Whom can it mean but me?|「受命於天，既壽永昌。」玉上刻得明明白白。說的不是我，還能是誰？`,
    ],
    bestow: ["@!ruler One has servants to say thank you. ...No, for this I shall do it myself. Thank you, my lord. There.|道謝這種事，我向來叫下人去說。……不，這一回我自己來。多謝主公。好了，說了。"],
  },
  jiling: {
    awe: [
      "I lift a blade of fifty jin all day long, and my hands never shake. Look at them now!|五十斤的大刀，我天天舉着，手從來不抖。你們看，這會兒抖成什麼樣了！",
      "@item:threepoint My own three-pointed blade! It weighs fifty jin, and my shoulder has felt empty without it.|是我那口三尖刀！足足五十斤。不扛着它，我這肩膀老覺得空落落的。",
    ],
    bestow: ["I have carried out orders all my life, my lord, and seldom been thanked. Send me anywhere. I shall go gladly.|末將向來只管聽差辦事，難得有人說聲辛苦。主公派我去哪兒，我都去得高興。"],
  },
  leibo: {
    awe: ["This ought to be guarded by ten men I can trust! ...I only know four men I can trust.|這得找十個信得過的人來守着！……可我信得過的，只有四個。"],
    bestow: ["I have run away from other lords, my lord, with my bags full. From you I shall not run. You have my word.|別的主公，我跑過，還揣得滿滿的才跑。主公你這裡，我不跑。說話算話。"],
  },
  zhangxun: {
    awe: ["A thing like this ought to be given to somebody brave. ...I am not going to argue. It is magnificent!|這等寶物，該給個勇將才是。……我可不推辭。真是氣派！"],
    bestow: ["Thank you, my lord! If you are ever in danger, come to me. I know all the safe places. The best one is yours.|多謝主公！主公若遇危難，只管來找末將。哪裡最穩當，末將全知道，最好的那處留給主公。"],
  },
  chenlan: {
    awe: ["This belongs on the top of a mountain, so that people would have to climb for three days to see it.|這該供在高山頂上。誰想看它一眼，就得爬上三天山。"],
    bestow: ["I used to serve whoever left my mountain alone. Now I serve you, my lord, on the mountain or off it.|從前誰不來動我的山，我就聽誰的。如今不管山上山下，我都聽主公的。"],
  },
  // ───────── Zhang Xiu ─────────
  zhangxiu: {
    awe: [
      "This must have had a great many masters. So have I. We shall understand each other.|這樣的寶物，想必換過不少主人。我也一樣。我跟它，合得來。",
      "@armour,year>=197 My uncle died of one arrow. If he had been wearing this, he would be sitting here with us.|叔父當年中了一箭，就這麼去了。若是穿着這副甲，他如今還坐在這裡。",
    ],
  },
  hucheer: {
    awe: [
      "What does it weigh? ...I do not care what it weighs. I have never said that before. It must be very good.|它有多重？……多重都行。這話我從沒說過。可見，是真的好。",
      "@item:twinhalberds,year>=198 Dian Wei's halberds! I stole them once, in the dark, and ran. Now I can look at them in daylight.|是典韋的雙戟！當年我摸黑偷了就跑。這回，總算能在大白天好好看看。",
    ],
    bestow: ["You gave it to me. I did not have to take it. ...So this is how that feels. I like it. Thank you.|是你給我的，不是我偷來的。……原來是這種滋味。我喜歡。多謝。"],
  },
  // ───────── the Yellow Turbans ─────────
  zhangjiao: {
    awe: [
      "How beautiful it is. I wish that every poor man in the country could stand here and look at it for one day.|真美啊。但願天下的窮苦人，都能站到這裡來，看它一天。",
      "@item:bookofpeace An old man in the hills gave me this book, and told me to save the people with it. I have tried. I am still trying.|當年山中一位老人把這部書給了老朽，叫我拿它普救世人。我盡力了，如今還在盡力。",
      "@item:ninestaff My old staff! I cut a mark in it for every village where the fever stopped. See, there is no room left.|是我的舊杖！哪個村子的瘟疫停了，我就刻上一道。看，都刻滿了。",
    ],
    bestow: ["@!ruler I shall tell everyone who comes to me sick or hungry that {lord} was kind to a poor schoolmaster.|凡是來找老朽求醫求食的，我都會告訴他們：{lord}厚待過一個窮教書匠。"],
  },
  zhangbao: {
    awe: ["I have made whole armies see wonders that were not there. This one is there! I have touched it twice.|我叫千軍萬馬看見過許多奇物，全是假的。這一件是真的！我摸了兩回。"],
    bestow: ["At home we thank Heaven for everything, my lord. But Heaven only ever sent me hail. Today I thank you.|在家鄉，樣樣都謝老天。可老天給我的，從來只有冰雹。主公，今天我謝你。"],
  },
  zhangliang: {
    awe: [
      "My father worked for fifty years, and never owned one thing that a neighbour would come to look at. And now this!|我爹苦了五十年，家裡沒一樣東西值得鄰居來看一眼。如今，竟有了這個！",
      "@item:ninestaff My eldest brother's staff! When he lifted it, ten thousand people fell silent. And it is only bamboo!|是大哥的手杖！他一舉起來，上萬人都不作聲。說到底，不過是根竹子！",
    ],
    bestow: ["@!ruler You gave this to a farmer, {lord}. Other lords sent us only the tax collector. I will guard you like my own field.|你把它給了一個種田的，{lord}。別的主公，只派過稅吏來。往後我護着你，像護自家的田。"],
  },
  peiyuanshao: {
    awe: [
      "On our hill we used to talk about what we would steal, if we could steal anything. It was always this!|從前在山上，大夥常說，要是什麼都搶得到，頭一個搶什麼。說來說去，就是它！",
      "@horse A horse! My own horse! And better than I ever dared to dream! What does it eat? Does it like me?|馬！是我自己的馬！比我做夢想的還要好！牠愛吃什麼？牠喜不喜歡我？",
    ],
  },
  guanhai: {
    awe: ["Can a thing like this really belong to one man? In my village, forty families shared one ox!|這樣的東西，真能歸一個人所有？在我們村裡，四十戶人家合用一頭牛！"],
    bestow: ["@!ruler I have nothing to give you back but a strong pair of shoulders. Whatever is heavy, my lord, give it to me.|我沒什麼好還的，就這一副肩膀。主公有什麼重的，儘管叫我來扛。"],
  },
  zhangmancheng: {
    awe: ["For years I have asked Heaven for a sign. I never thought that it would send one as beautiful as this.|這些年，我一直求上天給個兆頭。沒想到，它給的竟是這麼美的。"],
    bestow: ["I have carried Heaven's messages for years, my lord. Today I have one of my own, and it is only this: thank you.|主公，我替天傳了這麼多年的話。今日有一句是我自己的，只有兩個字：多謝。"],
  },
  gongdu: {
    awe: ["Nobody is going to believe that I came by it honestly! ...Oh, but it is grand, is it not?|說它是光明正大得來的，誰肯信哪！……哎，可它真是氣派，是不是？"],
    bestow: ["@!ruler My wife told me never to join another army, my lord. Now she will tell me never to leave yours. Thank you!|主公，我婆娘叫我別再替人打仗。這下，她要叫我一輩子別離開主公了。多謝，多謝！"],
  },
  heyi: {
    awe: ["Shut the door! If they hear outside that we have this, they will all come in! ...Oh, how lovely it is.|快關門！叫外頭的人知道了，全都要擠進來！……哎呀，真好看。"],
    bestow: ["@!ruler For you I will stand in the front row, my lord. Once. ...No, for this, every time!|為了主公，我去站最前頭。就站一回。……不，衝着這份恩，回回都站！"],
  },
  bocai: {
    awe: ["My hands are all mud and straw! Bring me some water! I am not touching a thing like that until they are clean!|我一手的泥巴草屑！快打盆水來！這樣的寶貝，手沒洗乾淨，我可不敢碰！"],
    bestow: ["You are so good to me, my lord! Does your roof leak? I will mend it, and then go and take the roof off your enemies!|主公待我真好！屋頂漏不漏？我去補！補好了，再去把主公敵人的屋頂給掀了！"],
  },
  // ───────── the west and Hanzhong ─────────
  mateng: {
    awe: [
      "When I was young I cut firewood for my bread. I should have laughed at anyone who told me that I would see this.|年輕時，我靠砍柴餬口。那時若有人說，我有一天能見到它，我準當是笑話。",
      "@item:jadebelt,year>=200 The Emperor hid a letter in this belt, written in his own blood. He begged to be saved, and I swore to do it.|天子用自己的血寫下密詔，藏在這條玉帶裡，求人相救。當年立誓救駕的人裡，就有我。",
      "@horse None of my sons is to ride him before I do. I shall take him out only once. ...Twice.|我那幾個兒子，誰也別想搶在我前頭騎牠。我就騎一回。……兩回。",
    ],
    bestow: ["@!ruler You treat an old man of the frontier like your own kin, my lord. My sons shall hear of it, and their sons too.|主公待我這個邊塞老兵，像待自家人一樣。這份恩情，我要講給兒子聽，也叫他們講給孫子聽。"],
  },
  hansui: {
    awe: [
      "I have dined with every chief in the west, and each of them swore to me that he had this at home.|西涼的頭領，老夫跟誰都吃過飯。個個對我賭咒發誓，說這寶貝在他家裡。",
      "@horse Look at his ears! He listens to everybody and trusts nobody. What a wise horse!|看牠那對耳朵！誰說話都聽，誰的話也不信。好聰明的馬！",
    ],
    bestow: ["@!ruler Whoever gave me a present before wanted a friend betrayed. You ask me for nothing, my lord. I am moved.|從前送老夫東西的人，都是要我賣友。主公卻什麼也沒要。老夫真是感動。"],
  },
  yanxing: {
    awe: ["Famous things are seldom half as good as people say. I have looked this one over very carefully. It is better.|名氣大的東西，多半不及傳說的一半好。這一件我仔細看過了，比傳說的還要好。"],
    bestow: ["I keep count of what a lord gives and what he takes. Today I am in your debt, my lord, and I pay my debts.|主公給我的，向我要的，我心裡都有本帳。今天，是我欠了主公。我欠的，一定還。"],
  },
  chengyi: {
    awe: ["My neighbours will walk ten li to see this. I shall have to borrow some stools for them.|帶回家去，十里內的鄉親都要走來看。我還得去借幾張凳子。"],
    bestow: ["I had meant to go home before the snow, my lord. I shall stay until you are safe. The dog can wait for me.|本想趕在下雪前回家。如今不急了，先把主公護周全再說。家裡的狗，等等我無妨。"],
  },
  liangxing: {
    awe: ["I beat men by striking before they can think. This has done it to me. I cannot think at all.|我打仗，專趁人家還沒回過神就動手。今天倒過來了，是它叫我回不過神。"],
    bestow: ["If you must ever cross a river in a hurry, my lord, send for me. After today, I would hold the ford for you alone.|主公哪天要急着渡河，只管叫我。衝着今日這份恩情，就剩我一個，渡口我也守住。"],
  },
  yangqiu: {
    awe: ["I always stand near the door, in case I have to leave. To see this, I have walked right into the middle of the room.|我向來站在門邊，好隨時走人。為了看它，竟不知不覺走到了屋子當中。"],
    bestow: ["I like to keep one foot on each side, my lord. From today you may count both of them on yours.|主公，末將向來是一腳踏一邊。從今天起，兩隻腳都站在主公這邊。"],
  },
  zhanglu: {
    awe: [
      "People walk for days to visit our temple, and I am always sorry that there is so little to see. Now there is this!|常有人走上好幾天來我們觀裡，我總過意不去，沒什麼可看的。這下有了！",
      "@item:xianger My grandfather taught from this book. It says that a ruler must be honest and feed the hungry. That is all I know.|先祖父傳道，用的就是這部書。它說，為君的要誠實，要讓百姓吃飽。我會的，就這些。",
    ],
    bestow: ["@!ruler You have made me so happy, my lord! May I mend the road to your gate? I should like to do something for you.|主公真叫我歡喜！主公門前那條路，讓我來修一修好麼？我總想替你做點什麼。"],
  },
  yanpu: {
    awe: ["I came here with three sound objections. I have taken one look at it, and I cannot remember any of them.|來之前，我備好了三條勸諫的話，條條在理。只看了它一眼，一條也想不起來了。"],
    bestow: ["There is one danger in this gift, my lord. I shall be so grateful that I may forget to disagree with you.|主公，這份厚禮只有一樣不好：我心裡太感激，往後怕是要忘了頂撞你。"],
  },
  zhangwei: {
    awe: ["If I had this behind my gate, nobody would get in. Ten thousand men would not get in. My own mother would have to knock.|它若在我把守的關裡，誰也別想進來。來一萬人也不行。我親娘來了，也得先敲門。"],
    bestow: ["I say no to everybody, my lord. It is my trade. If you ever ask me for anything, I shall say yes.|主公，我對誰都說「不行」，我就是幹這個的。往後主公有什麼吩咐，我只說「行」。"],
  },
  yangren: {
    awe: ["I always tell my men not to go outside the gate, whatever they see. To look at this, I would have gone out myself.|我總吩咐部下，不管看見什麼，都別出寨門。為了看它一眼，我自己就肯出去。"],
    bestow: ["Others laugh at me for being careful, my lord, and you reward me. I shall be twice as careful of you.|別人笑末將太小心，主公卻賞末將。看護主公，末將要再加一倍小心。"],
  },
  doumao: {
    awe: ["I always said that nothing under heaven was as fine as our mountain. Do not tell the mountain what I think now.|我一直說，天下沒有比我們那座山更好看的。如今我怎麼想，可別告訴那座山。"],
    bestow: ["@!ruler I swore never to pay tax to anybody. For this I will pay you once, and I will even smile.|我發過誓，誰來收稅都不給。衝着這份禮，我給你納一回，還笑着納。"],
  },
  // ───────── the south ─────────
  menghuo: {
    awe: [
      "HA! Are there any more of these in the world? No? Only this ONE? And I have got it?|哈！天下還有沒有第二個？沒有？就這一個？在我這兒？",
      "@item:bronzedrum A war drum of the south! My grandfather had one. One beat, and three valleys come running with their spears!|是我們南方的戰鼓！我爺爺就有一面。一敲，三個山谷的人都拿着矛跑來！",
      "@book It is full of little black marks! Somebody read it to me. Slowly! ...Oh! Oh, that is CLEVER!|裡頭全是小黑道道！誰來唸給我聽。慢點唸！……哦！哎呀，這主意真高明！",
    ],
  },
  zhurong: {
    awe: [
      "In my country we would take this round every village, and the children would stay awake all night to see it.|在我們南中，得帶着它走遍各個寨子。孩子們整夜不睡，也要等着看。",
      "@item:flyingknives My throwing knives, all five of them! Will somebody stand by that tree? No? Then get away from the tree.|是我的飛刀，五口都在！誰去站到那棵樹前頭？沒人肯？那就都離樹遠些。",
    ],
    bestow: [
      "@!lord:menghuo My husband once gave me flowers, and they were weeds. You choose better than he does, my lord. Thank you.|夫君送過我一回花，摘來的全是野草。主公，你可比他會挑。多謝了。",
      "@lord:menghuo Husband, you have never chosen anything half so good. Who helped you? ...Never mind. I am very pleased with you.|夫君，你從沒挑過這麼好的東西。誰幫你挑的？……算了。我很歡喜。",
    ],
  },
  duosi: {
    awe: ["The whole south is afraid of my four poisoned springs. I would give all four of them for this.|我那四口毒泉，南方人人都怕。要是拿它們來換這個，我四口都換。"],
    bestow: ["You have been good to me, so I will tell you a secret: which spring in my valley is safe to drink. Nobody else knows.|你待我這麼好，有件事我只告訴你一個人：我那山谷裡，哪一口泉是能喝的。"],
  },
  mengyou: {
    awe: ["I have carried pearls and ivory to a great many people as presents. Nothing I ever carried was as good as this!|珍珠啊，象牙啊，我替人送過不少禮。經我手送出去的，沒有一樣比得上這個！"],
    bestow: ["I gave my word that I would stop at three cups. Tonight I am drinking to you, so it will have to be four!|我答應過，喝酒只喝三杯。今晚我要敬你，那就只好喝四杯了！"],
  },
  mulu: {
    awe: [
      "Hush. My tiger has lain down in front of it, and she is not even hungry. She only wants to look.|小聲些。我的老虎在它跟前趴下了。牠不餓，牠就是想看。",
      "@horse He is not afraid of my tiger! See, they are touching noses. I have never seen a horse do that.|牠不怕我的老虎！看，鼻子碰鼻子呢。哪匹馬敢這樣，我從沒見過。",
    ],
    bestow: ["When my white elephant meets you, she will kneel. I did not teach her to. She always knows who has been good to me.|我那頭白象見了你，會跪下來。不是我教的。誰待我好，牠心裡都明白。"],
  },
  wutugu: {
    awe: [
      "Oh. ...I will stand over here. I break things. I do not want to break this one.|哦。……我站遠些。我老是碰壞東西。這個，我不想碰壞。",
      "@item:rattanarmor Rattan. A year in oil. My own people made this. It smells of home.|是藤甲，在油裡泡了一年。這是我們族人做的。有家鄉的味道。",
    ],
    bestow: ["You are good to me. So I stand in front of you. If arrows come, they hit me first.|你待我好。我就站在你前頭。箭來了，先射我。"],
  },
  dailaidongzhu: {
    awe: ["When my sister sees this, she will say that it ought to be hers. ...Nobody is to tell my sister.|姐姐見了它，準說該歸她。……這事，誰也別告訴我姐姐。"],
    bestow: ["You have made a friend, and I have friends behind every hill in the south. From today they are your friends too.|你交了我這個朋友。南中座座山後頭，都有我的朋友。從今天起，他們也是你的朋友。"],
  },
  dongtuna: {
    awe: ["My grandmother said that a man needs only what he can carry over a river. For this I would swim it twice.|我阿婆說，過河時帶得走的東西，就夠用了。為了它，多游一趟我也肯。"],
    bestow: ["I am a small chief from the wet hills. You need not have been so kind. When you want me, I shall come.|我不過是濕山溝裡一個小頭人，你本不必待我這麼好。哪天用得着我，我一定來。"],
  },
  ahuinan: {
    awe: ["My son always asks me what there is beyond the hills, and I never know what to say. Tonight I shall tell him about this.|我兒子總問我，山外頭有什麼，我總答不上來。今晚，我要把它講給他聽。"],
    bestow: ["Before the next battle, my son shall paint your name on my face. Everyone will see who was good to me.|下回打仗之前，我叫兒子把你的名字畫在我臉上。人人都會看見，是誰待我好。"],
  },
  jinhuansanjie: {
    awe: ["In my cave we say that gold is the best thing there is. I have said it all my life, and I was wrong.|我們洞裡的人都說，天下最好的東西是金子。我也說了一輩子。原來說錯了。"],
    bestow: ["I wear one gold ring for my cave, one for my tribe, and one for myself. I shall have a fourth one made, for you.|我戴三個金環：一個為洞，一個為族，一個為自己。我要再打第四個，為你。"],
  },
  shamoke: {
    awe: [
      "The old men of our hills say that there is nothing down here worth the climb. I shall tell them that I have seen it.|我們山裡的老人說，山下沒有一樣東西值得走一趟。我要回去說，我見着了一樣。",
      "@item:thornmace The iron club of our hills, with all its thorns! No lowlander could swing it. See how well it sits in my hand!|是我們山裡的鐵蒺藜骨朵！山下的人，掄都掄不動。看，我握着多順手！",
    ],
    bestow: ["@!ruler In our hills, a gift like this makes us family. Your enemies are now mine, and my mother is now yours.|在我們山裡，收了這樣的禮，就是一家人。你的仇人就是我的仇人，我的娘也是你的娘。"],
  },
  // ───────── Kong Rong's people, and those outside every house ─────────
  kongrong: {
    awe: [
      "When I was ten, I talked my way into a great man's house to look at his treasures. He had none as fine as this!|我十歲那年，全憑一張嘴混進名士家門，就為看看他家的寶物。沒有一件比得上這個！",
      "@item:parrotpoem My friend Mi Heng wrote this at one sitting, without changing a word. I would give all my books to have written it!|這是我好友禰衡寫的，一揮而就，一字未改。要是我寫得出來，拿滿屋藏書去換也肯！",
      "@item:burnttail My friend Cai Yong heard this wood cry out in a cook's fire, and saved it. Hush, everyone, and let me hear it.|好友蔡邕聽見灶火裡木頭作響，搶出來做成了這張琴。諸位靜一靜，讓我聽聽。",
    ],
    bestow: ["@!ruler I shall give a dinner in your honour, my lord, and tell every guest what you gave me. I may even finish by dawn.|我要為主公設宴，把這份厚賜說給每一位客人聽。天亮之前，興許說得完。"],
  },
  wuanguo: {
    awe: ["I am a smith, and I always see something that I would have done better. Not here. I would not change a thing.|我是打鐵的，看什麼都覺得還能改一改。這個不用。一點都不用改。"],
    bestow: ["I will make something for you, my lord. It will not be as fine as this, but it will never break.|主公，我也給你打一件東西。比不上這個好看，可保管用不壞。"],
  },
  zongbao: {
    awe: ["How old is it? Who had it before? Is it really the only one? Oh, I have so many questions!|它有多少年了？從前是誰的？天下真的就這一件？哎呀，我有一肚子話要問！"],
    bestow: ["My knees always shake before a battle, my lord. They are shaking now, but this time it is because I am happy!|主公，我上陣之前，腿總要抖。這會兒也在抖，不過這一回，是高興的！"],
  },
  zuoci: {
    awe: [
      "Dear me. I gave up wanting things a hundred years ago, and now I want this.|哎呀。貧道一百年前就什麼都不想要了，怎麼一見它，又想要了。",
      "@item:hiddenstems I know this book! It fell out of a cliff on Mount Emei, and hit me on the head. That is how I learned my tricks.|這書貧道認得！當年峨眉山石壁裂開，它掉出來，正砸在貧道頭上。貧道的本事，就是這麼學來的。",
    ],
  },
  liudai: {
    awe: ["All my life I have pretended to own things like this. I know exactly how to stand beside it!|這樣的寶物，我假裝家裡有，裝了一輩子。該怎麼站在它旁邊，我熟得很！"],
    bestow: ["I was about to say that we have several of these at home, my lord. We have not. We never had one. Thank you.|主公，我本想說，這種東西我家裡有好幾件。其實一件也沒有，從來沒有過。多謝主公。"],
  },
};
