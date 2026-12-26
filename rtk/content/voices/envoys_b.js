// What the officers of voices_b.js say on an errand to another house (docs/VOICES.md): by night, to win somebody over,
// and by day, before a lord who may become an ally. English and Chinese together.
export default {
  // ───────── A harp goes through any gate ─────────
  caiwenji: {
    spyGo: ["No gate opens at night for a general, my lord, but one may open for a woman with a harp. I shall play for {who}, and then I shall speak.|夜裡叫不開的城門，一張琴或許叫得開。主公，妾先為{who}彈一曲，再替你說話。"],
    spyAsk: [
      "I heard you humming as I came up the stairs, {who}. It was a sad tune for so late an hour. Will you tell me why you are unhappy here?|妾上樓時，聽見{who}在哼曲。夜這樣深，曲子又這樣悲。你在這裡不快活，可願說給妾聽？",
      "@vslord:dongzhuo,year>=190 Dong Zhuo told my father to serve him or see his family killed, {who}. So he served. How did he get you? May I sit, and hear it?|董卓當年對家父說：不肯出仕，便滅你全族。家父只得去了。{who}，你又是怎麼來的？容妾坐下，聽你說。",
      "@vslord:caocao,year>=208 Cao Cao paid gold to bring me home from the desert, {who}, and I owe him my life here. Yet tonight I have come to take you from him.|曹公以重金贖妾歸漢，此恩妾不曾忘。{who}，可今夜，妾卻是來勸你離開他的。",
      "@vs:kongrong,year>=193 They say that you have a guardsman with my dead father's face, and that you ask him to sit and drink with you. I came to thank you for that.|聽說孔公帳下有名衛士，容貌極似先父，孔公每飲酒，必邀他同坐。妾今夜來，先為此事道謝。",
    ],
    spyHear: [
      "That passage creaks whenever anybody walks on it, {who}, and you crossed it without a sound. You must be in great danger. Speak softly.|廊下木板，有人踩便響，{who}走過來，卻一聲也沒有。想必是擔着性命來的。請說吧，小聲些。",
      "@vslord:caocao,year>=208 Cao Cao once sent to the far north to fetch me home, {who}. Now he has sent for me a second time. What does he want of me?|曹公當年遣人到北地，接妾還鄉。{who}，今夜他又遣你來。這一回，他要妾做什麼？",
      "@vslord:dongzhuo,year>=190 Dong Zhuo's kind words killed my father in the end, {who}. I am afraid of them. But you look honest. Say what you came to say.|董卓也曾好言好語待家父，家父終究為此送了命。{who}，這樣的好話，妾聽了便怕。你且說說看。",
      "@vs:zhouyu You have come without your harp, General Zhou, so this is not a visit between two musicians. What is it, then?|周郎今夜沒有帶琴，可見不是來與妾論琴的。那是為了何事？",
    ],
    spyPitch: [
      "Listen to this house, {who}. A bolt, a watchman, and then nothing. I have not heard anyone laugh. Do not grow old in such a place.|{who}，你聽這府裡：落了鎖，敲了更，便再沒有聲響，連一聲笑也沒有。人不該在這樣的地方老去。",
      "@mate {friend} is with us, {who}, and sets out a bowl for you every evening. When you do not come, it is put away again. I hear it each night.|{friend}在我們那邊，每晚替{who}多擺一隻碗，等你不來，再收起去。那落碗之聲，妾夜夜聽見。",
      "@virtue Listen to what people say about a lord when he has left the room, {who}. They speak well of mine even then. Can you say that of yours?|看一位主公，要聽他走出門後，人們怎麼說他。我家主公走了，人還是誇他。{who}，你家的呢？",
      "@year>=208 I was a prisoner in a strange land for twelve years, {who}. I did not dream of palaces, only of friends. Have you one friend in this place?|妾在異鄉做了十二年俘虜，夜裡夢見的，不是宮室，是故人。{who}，你在此地，可有一個故人？",
      "@lord:caocao My father was my lord's friend, {who}, and they talked of books, never of war. Come and ask him about a book. You will meet a different man.|家父與我主公是舊交，二人只談書，不談兵。{who}，你來同他談一卷書，便會見到另一個人。",
    ],
    spyJoin: [
      "Yes, I will come. Only help me with this chest. It is full of my father's books. A lost town can be won back, but a burnt book is gone.|好，妾跟你走。請替妾抬這口箱子，裡頭是家父的書。城丟了還可奪回，書燒了，便再沒有了。",
      "@year>=208 Yes. The last time I left a home by night, soldiers dragged me out by the wrist. This time somebody has asked me first. I will come.|好。上一回夜裡離家，妾是教亂兵拽着手腕拖走的。今夜竟有人先問一聲，肯不肯。妾肯。",
      "@vslord:caocao,year>=208 Yes. Cao Cao sent men across a desert to bring me home, {who}. The least that I can do is to walk one night to him.|好。曹公曾隔着大漠，遣人接妾還鄉。{who}，如今換妾走一夜的路去見他，也是應當的。",
    ],
    spyNo: [
      "No. I have a pupil here, {who}, a child who has only now learnt to hear the difference between two notes. I cannot leave her halfway.|妾不能去。這裡有個學琴的孩子，{who}，如今才剛分得清宮商。教到一半，妾不忍丟下她。",
      "@year>=208 No. I have crossed the border three times in my life, {who}, and each time I left somebody behind. I cannot do that again.|妾不去。這一生過了幾回關，{who}，每過一關，便丟下幾個親人。這樣的事，妾做不得第二遍了。",
      "@vslord:dongzhuo,year>=190 No. My father entered Dong Zhuo's house to save our lives, {who}, and people cursed him for it. If I went now, I should have no excuse.|妾不去。家父進董卓的門，是為了保全一家性命，尚且有人罵他。{who}，妾若去，連這個緣故也沒有。",
      "@lord:caocao,year>=208 No. I once ran barefoot through the snow to beg my lord for my husband's life, {who}. He gave it to me, and shoes as well. I am staying.|妾不去。妾曾赤足踏雪，求主公饒我夫君一命。{who}，他饒了，還教人給妾拿來鞋襪。妾不走。",
    ],
    spyTrap: ["I am sorry, {who}. You walked so softly that I heard nothing. But the dog stopped barking all at once, and I knew that somebody had fed it.|對不住，{who}。你腳步輕，妾沒有聽見。只是那狗忽然不叫了，妾便曉得，有人拿吃的哄住了牠。"],
    spyCaught: [
      "I will not run. But please be gentle with the harp. There is no letter hidden in it. It was my father's, and it is all I have of him.|妾不逃。只求各位手輕些，別摔了那張琴。裡頭沒有藏信。那是家父的遺物，只剩這一件了。",
      "@year>=208 A prisoner again. Then let me fetch my warm coat first, please. I have made this kind of journey before, and I know how cold it is.|又做了俘虜。那容妾先取件厚衣裳。這樣的路，妾從前走過，知道有多冷。",
    ],
    spyCell: [
      "I came to ask one of your officers to leave you, {lord}, and I asked very politely. I am not ashamed of it. You may do as you like.|妾是來勸你一位將官離開你的，{lord}。話說得很客氣，妾也不覺得羞愧。如何處置，聽憑尊意。",
      "@vslord:caocao,year>=208 You paid gold to make me free, Lord Cao, and I came back as your enemy. I have no excuse. May I ask you to keep my harp out of the rain?|曹公當年以金璧贖妾，妾卻與你為敵。無可辯白。只求一事：那張琴，別教它淋着雨。",
      "@vslord:dongzhuo,year>=190 You had to threaten my father before he would come to you, Lord Dong. I came of my own accord, to steal an officer. I am sorry I failed.|家父當年，是教董公逼來的。妾倒是自己來的，來挖你一員將。只可惜，沒有挖成。",
    ],
    spyLetter: [
      "{lord}: I have gone to another house. I tuned your harp before I left. When it goes out of tune, I hope you will forgive me. Cai Wenji.|{lord}鈞鑒：妾另投別家去了。臨行前，堂上的琴已替你調好。待它走音時，還望你已不怪妾了。蔡文姬。",
      "@lord:caocao,year>=208 My lord: You asked me to write down my father's lost books. I have left four hundred on your table. This page is my farewell. Cai Wenji.|主公：你命妾默寫先父佚書，四百餘篇，俱在案上。最上頭這一頁，是妾的辭別。蔡文姬。",
    ],
    allyGo: ["I shall ask {who} to hear one song before I speak of the alliance, my lord. Whoever can sit still to the end can keep a promise.|妾想先請{who}聽一曲，再提結盟的事。主公，能靜坐到曲終的人，許下的話也守得住。"],
    allyAsk: [
      "My lord offers you an alliance, {who}, and he asked me to read his letter aloud. A pen can hide what a man feels. A voice cannot.|我家主公願與{who}結盟，命妾當面誦讀此信。筆墨藏得住人心，聲音卻藏不住。請聽。",
      "@vs:caocao,year>=208 You once paid gold to bring me before you, Lord Cao. This time I have come on my own feet, and it is I who bring a gift: an alliance.|當年曹公以金璧接妾到此。這一回，妾是自己走來的，也給曹公帶了件禮：我家主公願與你結盟。",
      "@vs:dongzhuo,year>=190 You forced my father to serve you, Lord Dong, but you did listen to him. Will you listen to me? I have come about an alliance.|董公當年強召家父，卻也肯聽他說話。今日可肯聽妾說？妾是來議盟的。",
      "@vs:liubei They say that you weep easily, Lord Liu. So do I. Let us both keep our eyes dry until we have talked about this alliance.|聽說玄德公易落淚，妾也一樣。不如先約好，談完結盟這件事之前，誰也不許哭。",
      "@there:zhouyu,!vs:zhouyu They say that Zhou Yu looks round at every false note, {who}. So I shall say nothing false in front of him. I have come about an alliance.|聽說曲有誤，周郎必顧。{who}，他既在座，妾一句虛言也不敢有。妾是來議盟的。",
    ],
    allyPitch: [
      "Tune two harps alike, {who}, and when one is played, the other answers by itself. My lord asks for that: if one is struck, both speak.|兩張琴調成同音，彈這一張，那一張自會應和。{who}，我家主公所求便是如此：一家有難，兩家同聲。",
      "@foe I heard {foe}'s war drums on my way here, {who}. Your people told me that they no longer notice them. That is what frightened me most.|來路上，妾聽見{foe}的戰鼓。{who}，貴處百姓說，日日聽，早不覺得了。最教妾害怕的，正是這句。",
      "@old You and my lord sang the same songs when you were young, {who}. If you will not read his letter, he asked me to sing you one.|{who}與我家主公，年少時同唱過一支曲。主公說了，你若不肯看信，便教妾唱給你聽。",
    ],
    allyFor: [
      "I listened to {who}'s envoy with my eyes shut, my lord. A liar's voice goes up a little. This one never did. I would accept.|妾閉着眼聽{who}的來使說話。說謊的人，聲音會不覺提高，這位從頭到尾沒有。主公，妾以為可允。",
      "@vslord:caocao,year>=208 Cao Cao once paid a fortune to bring me home, my lord, only because he had been my father's friend. He can be faithful. I would accept.|曹公當年以重金贖妾，只因與先父有舊。主公，他也有念情守信的時候，妾親身受過。妾以為可允。",
    ],
    allyAgainst: [
      "The words were sweet, my lord, but {who}'s envoy was short of breath. They are afraid of something. Learn what it is before you sign.|話說得甜，氣卻短促。主公，{who}那邊必是怕着什麼。先弄明白怕的是什麼，再談立約。",
      "@vslord:dongzhuo,year>=190 My father said yes to Dong Zhuo because he would have been killed for saying no. Nobody has threatened you yet, my lord. Say no in time.|家父當年應了董卓，是因不應便要滅族。主公，如今還沒有人威脅你。趁還能說不，便說不罷。",
    ],
  },

  // ───────── The lord who would sooner be cheated than stop trusting ─────────
  liubei: {
    allyHear: [
      "You have come a long way, {who}, and you look tired. Eat first. Then tell me what your lord wants, and what he wants it for.|{who}遠來辛苦，先吃飯。吃過了，再說說你家主公要什麼，又為什麼要。備慢慢聽。",
      "@again You have come back, {who}, though I sent you away. I have been turned from doors myself, and I went back too. Come in, and try me again.|{who}又來了，上回備還沒有答應。登門不遇的滋味，備自己也嘗過，也是去了又去。請進，再說一遍。",
      "@vslord:caocao,year>=200 Cao Cao once gave me wine, {who}, and told me that he and I were the only heroes alive. I was never so frightened. What does he want now?|當年青梅煮酒，曹公對備說，天下英雄只有你我二人。備從沒那樣怕過。{who}，這一回，他要什麼？",
      "@vslord:caocao Cao Cao and I have never agreed about anything, {who}. If he is asking for my friendship, I must have missed something. What is it?|備與曹公，從沒有一件事想到一處。{who}，如今他要同備做朋友，備想必漏看了什麼。是什麼呢？",
      "@vslord:lubu,year>=196 I once gave Lu Bu shelter when nobody else would, {who}, and he took my province while I was away. Why should I trust him this time?|當年呂布無處可去，備收留了他，他卻趁備不在，奪了徐州。{who}，如今備為何還要信他？",
      "@vslord:sunjian I once saw Sun Jian climb an enemy wall ahead of all his men, {who}. Such a man does not ask for help out of fear. Then why does he ask?|備見過孫文台身先士卒，頭一個登上敵城。{who}，這樣的人求盟，絕不是因為怕。那是為了什麼？",
      "@vslord:yuanshao,year>=191 Yuan Shao once gave me a seat among the great lords, {who}, but only for my ancestor's sake. Does he want me now, or only my name?|袁本初曾在諸侯之中賜備一席，為的是先祖，不是為備。{who}，如今他要的是備，還是劉家這個姓？",
      "@vslord:zhangjiao I first fought against the men in yellow scarves, {who}. They were hungry farmers, and I have never forgotten their hands. What do they ask?|備頭一回上陣，打的便是黃巾。{who}，那些人都是捱餓的農夫，手與備一樣粗，備至今難忘。你們求什麼？",
      "@vslord:dongzhuo,year>=190 There are farmers eating in my kitchen who ran from Dong Zhuo's soldiers, {who}. Speak up, please. I should like them to hear his offer too.|從董卓兵馬手裡逃出來的農戶，此刻正在備的廚下吃飯。{who}請說大聲些，好讓他們也聽聽。",
      "@vslord:menghuo Your king lives beyond a hundred mountains, {who}, and I am nobody to him. What has he heard, that he wants me for a friend?|大王住在千山之外，與備素不相識。{who}，他聽人說了什麼，竟肯與備結交？",
    ],
    allyYes: [
      "People have broken their word to me before. I would sooner have that happen again than stop trusting people. Tell {who} yes.|備被人負過，不止一回。寧可再被負一回，也不願從此不信人。請回覆{who}：備答應了。",
      "@fear:caocao,!vs:caocao I have stood alone against Cao Cao, and one thin stick is soon broken. Two together are harder to break. Tell {who} yes.|備獨自對着曹操，好比一根細柴，一折便斷。兩根捆在一處，就不好折了。請回覆{who}：備應了。",
      "@vslord:caocao Cao Cao and I are like water and fire. But it takes both of them to cook a pot of rice, and people are hungry. Tell him yes.|備與曹公，好比水火。可要煮熟一鍋飯，水火缺一不可，百姓正餓着呢。請告訴他：備應了。",
      "@vslord:lubu Everyone says that Lu Bu cannot be trusted. He has heard it all his life. Perhaps somebody ought to try trusting him. Tell him yes.|人人都說呂布信不得，這話他聽了一輩子。總該有個人試着信他一回。請告訴他：備應了。",
      "@vslord:lubu,with:zhangfei Zhang Fei hates Lu Bu so much that he will not speak to me for ten days. Yes, all the same. But tell Lu Bu to keep out of his way.|張飛恨透了呂布，此事怕要十日不同備說話。備還是應了。只是請告訴呂布，見了張飛，繞着些走。",
      "@vslord:sunjian A river has two banks, and a flood drowns both. Tell Sun Jian yes. I shall look after my side of it, if he looks after his.|一條江有兩岸，大水一來，兩岸都淹。請告訴孫文台：備應了。這一邊備守着，那一邊便託付給他。",
      "@vslord:yuanshao Tell Yuan Shao yes. I ask for one thing only. If I ever send to him for help, let him make up his mind on the same day.|請告訴袁本初：備應了。只求一事：他日備若告急，請他當天便拿定主意。",
      "@vslord:zhangjiao Zhang Jiao wants the poor to eat, and so do I. On the day when he wants a throne, this is over. Until then, yes.|張角要教窮人有飯吃，備也是。哪一日他要的是天子之位，這約便作罷。在那之前，備應了。",
      "@vslord:dongzhuo,year>=190 I hate this. But if there is peace, the roads are open, and his people can walk away to mine. For their sake, tell Dong Zhuo yes.|備實在不願。可兩家罷了兵，路便通了，那邊的百姓就逃得出來。為了他們，請告訴董卓：備應了。",
      "@vslord:menghuo Tell your king yes. And tell him that my soldiers will not cut down one tree in his hills without asking him. We are neighbours now.|請告訴大王：備應了。他山裡一草一木，我的兵沒有問過，絕不動。往後，便是鄰居了。",
    ],
    allyNo: [
      "I cannot do it. I would sooner tell you so today than let {who} find it out on the battlefield. Please take some rice for the road.|備不能應。與其教{who}日後在陣上才明白，不如今日當面說清。路上的米糧，請帶些去。",
      "I must refuse. I have barely enough soldiers to protect the people who follow me. If I promised them to {who}, I should be promising twice.|恕備不能應。這點兵馬，護着跟我的百姓尚且不夠。再許給{who}，便是一件東西許了兩家。",
      "@vslord:caocao,year>=200 Cao Cao told me once that there were only two heroes in the realm, himself and me. He did not say that there was room for both. No.|曹公說過，天下英雄，只有他與備二人。可他沒說過，這天下容得下兩個。恕備不能應。",
      "@vslord:caocao People come to me because I am not Cao Cao. If I stood beside him, they would have nowhere left to go. I must say no.|百姓來投備，正因備不是曹操。備若與他站到一處，他們又往哪裡去？恕備不能應。",
      "@vslord:lubu,year>=190 Lu Bu called Ding Yuan his father, and killed him for a horse. Give him my good wishes. But I will not sign.|呂布拜丁原為義父，後來為一匹馬，把他殺了。請代備問候他。盟約，不立也罷。",
      "@vslord:sunjian Sun Jian and I want the same land. If we swore friendship today, one of us would have to break his oath. Better not to swear. No.|孫文台要的地方，備也想要。今日立了誓，來日總有一個要背誓。不如不立。恕備不能應。",
      "@vslord:yuanshao There is an adviser behind every pillar of Yuan Shao's hall, and no two of them agree. With which one should I be allied? No.|袁本初堂上謀士如雲，一人一個主意。備若結盟，竟不知是與哪一位結的。恕備不能應。",
      "@vslord:zhangjiao Zhang Jiao tells the poor that the Han is finished. I have sworn to save it. We cannot both be right, and I will not sign.|張角對百姓說，漢家氣數已盡。備卻立誓要扶漢。兩邊總有一個錯了，這盟約，備不能簽。",
      "@vslord:dongzhuo,year>=190 The Emperor is a child, and Dong Zhuo pushes him about like a cart. His name is Liu, and so is mine. No.|天子還是個孩子，董卓拿他推來推去，如推車一般。天子姓劉，備也姓劉。不必再說了。",
      "@vslord:menghuo I have not yet put my own house in order. To your king I should be one more stranger with fine promises. Not now. I am sorry.|備自家的事尚未理清。此刻與大王立約，不過又是一個滿口許諾的外人罷了。如今不成，請見諒。",
    ],
    allyEnd: [
      "I must end our alliance with {who}. Say that the fault is mine. They have been good to us, and I would rather be cursed than make excuses.|與{who}的盟約，備要解了。就說錯在備。人家待我們不薄，備寧可挨罵，也不找藉口。",
      "@vslord:caocao This alliance is over, Mengde. We both knew that it would not last. I would sooner say so now than wait for you to say it with an army.|孟德，盟約到此為止。你我心裡都明白，這約長不了。與其等你帶兵來說，不如備先開口。",
      "@vslord:lubu I am ending this alliance, Fengxian. Every night I lay awake and wondered whether you would break it. Now at least I can sleep.|奉先，盟約到此為止。備夜夜睜着眼，猜你哪一天會反。如今，總算可以睡了。",
      "@vslord:sunjian Our alliance is over, Wentai. You have fed me at your table. If I come again with soldiers, you ought to hear it from me first.|文台，盟約到此為止。備在你家吃過飯。下回若是帶兵來，這話總該由備自己先告訴你。",
      "@vslord:dongzhuo,year>=190 I made peace with Dong Zhuo so that people could escape while the roads were open. They are safe here now. The alliance is over.|備與董卓罷兵，是為了趁路通，教百姓逃出來。逃得出的，如今都到了這裡。這盟約，到此為止。",
      "@vslord:yuanshao Our alliance with Yuan Shao is over. He will call a council about it. By the time they have finished, I hope that he will have forgiven me.|與袁本初的盟約，到此為止。他聽了，必召眾人商議。但願議完之時，他已不怪備了。",
    ],
    allyHurt: [
      "{who} has left us. No, do not curse them. I would sign it again tomorrow. Those who trust nobody are never betrayed, and have no friends.|{who}背了盟。別罵了。換了明日，備還是會簽。誰也不信的人，自然不會被負，可也沒有朋友。",
      "@vslord:lubu,with:zhangfei Lu Bu has broken his word. Well, I was warned. Will somebody tell Zhang Fei? And stand a little way off when you do.|呂布背了盟。早有人勸過備的。……誰去告訴張飛一聲？說的時候，站遠些。",
      "@vslord:caocao They told me that Cao Cao laughed as he signed. I thought that he was pleased to be my friend. Raise the banners. We must be ready for him.|聽說曹公落筆時大笑，備還當他是高興。原來如此。……舉旗罷。他就要來了。",
      "@vslord:sunjian So Sun Jian has left us. I am sorry for it, because I liked him. Now put a watch on the river. He never does anything slowly.|孫文台背了盟。備心裡難過，因為備喜歡這個人。派人守住江邊罷。他做事，從來不慢。",
      "@vslord:zhangjiao So Zhang Jiao has left us. I hoped that his people would be fed, and that nobody would have to fight for it. I did hope for that.|張角背了盟。備原指望，他手下那些窮人從此有飯吃，也不必再打仗了。這一樣，備是真心盼過的。",
    ],
    spyLost: [
      "Do not send riders after {who}. Somebody was unhappy in my house, and nobody told me. Which of you knew?|別派人去追。{who}在此過得不痛快，竟沒人告訴備。你們之中，誰是知道的？",
      "@vs:zhugeliang I was a fish, and Zhuge Liang was my water. Leave his desk as it is. He may have forgotten something, and come back for it.|備之有孔明，如魚之有水。如今水去了。他的書案別動。說不定他忘了什麼，還要回來取。",
      "@vs:zhaoyun Zhao Yun would never leave me for money. If he has gone, it is because of something I did. Leave me alone, and let me think what it was.|子龍絕不是為了富貴才走的。他既走了，必是備做錯了事。都退下罷，容備想想，是哪一件。",
      "@vs:xushu Xu Shu is gone, and those trees are hiding the road. Cut them down, please. I want to see him for as long as I can.|元直走了。那片林子擋着路，備望不見他。替我砍了罷，好讓備多望他一會兒。",
      "@vslord:caocao Cao Cao collects gifted people as others collect swords. I hope that he will be kind to {who}, and not only put them to use.|曹公愛才，如旁人愛刀。但願他善待{who}，不只是拿來用。",
      "@vslord:lubu {who} has gone to Lu Bu? To him? Then I have made somebody more wretched here than I ever knew. Leave a lamp in the window.|{who}竟去投了呂布？那在備這裡，必是苦到備想不到的地步了。窗前留一盞燈罷。",
    ],
    spyTrap: [
      "Put away your swords, all of you. We have caught you, {who}, but nobody will hurt you. You must be cold. Come in, and sit by the fire.|都把劍收了。{who}，你是走不脫了，可這裡沒有人會傷你。夜裡涼，先過來烤烤火。",
      "@vslord:sunquan,year>=221 Both my brothers are dead, {who}, and Sun Quan sends you to steal my officers in the night. Take the spy away. I cannot be kind tonight.|二弟三弟都不在了，{who}，孫權還遣你夜裡來挖我的人。帶下去。今夜，備做不到以禮相待。",
    ],
  },

  // ───────── He can be quiet. Watch him be quiet ─────────
  zhangfei: {
    spyGo: [
      "Go and talk to {who}? Quietly? I can be quiet! WATCH ME BE QUIET! ...All right, all right. I'll start when I'm out of the gate!|去勸{who}？還得悄悄地？俺會！瞧好了，俺這就悄悄地！……好好好，出了城門再悄悄地！",
      "@lord:liubei,with:guanyu Big brother, if I'm not back with {who} by dawn, don't send Guan Yu after me! He'd knock at the front gate, and say who he was!|大哥，天亮俺還沒把{who}帶回來，可別派二哥去找！他準去敲正門，還要自報姓名！",
    ],
    spyAsk: [
      "PSST! {who}! It's Zhang Fei! I've come in secret, so don't go shouting about it! ...Was that me? That was me. Can we talk?|噓！{who}！俺是張翼德！俺是偷偷來的，你可別嚷！……剛才是俺在嚷？是俺。咱倆說幾句？",
      "@vslord:lubu,year>=190 {who}! Still working for Lu Bu? He called a man Father once, and then he killed him! What'll he do to YOU? Let's talk!|{who}！你還跟着呂布？他管人叫爹，叫完把爹都殺了！你又不是他爹，他能饒了你？咱倆說說！",
      "@vs:machao,year>=215 Ma Chao! Remember how we fought all day, and sent for torches, and fought all night? I've missed you! I've come to get you!|馬超！還記得咱倆白天打不夠，點上火把夜裡接着打麼？俺想死你了！俺是來接你的！",
      "@vslord:caocao,year>=209 {who}! I shouted at Cao Cao from a bridge once, and he turned his horse and ran! And you're still working for him? Let's talk!|{who}！俺在橋上吼過曹操一嗓子，他撥馬就跑！這樣的人，你還替他賣命？咱倆說說！",
      "@vs:zhugeliang,year>=208 Master! Once you wouldn't wake up, and I said I'd set fire to your cottage! Look! No torch tonight! I'm LEARNING! Can we talk?|先生！當年你睡着不起，俺說要到屋後放把火！你瞧，今夜俺沒帶火把！俺有長進了！咱說幾句？",
      "@vs:weiyan,year>=219 Wei Yan! When big brother gave Hanzhong to you, and not me, I sulked all day! But you're good at it! That's why I've come for you!|魏延！大哥把漢中給了你，沒給俺，俺生了一整天悶氣！可你守得真好！所以俺來找你！",
      "@vs:guanyu Second brother! What are you doing in there with THEM? Big brother's opened the good wine for you, and he's cried in it twice!|二哥！你跟他們混在一塊兒幹啥？大哥替你把好酒都開了，已經往裡頭掉了兩回眼淚！",
    ],
    spyHear: [
      "Who's there?! ...Oh, it's you, {who}. Shut that, the wind's getting in my wine! Well? You didn't come here at midnight to say hello!|誰？！……是你啊，{who}。把門帶上，風都灌進俺酒裡了！說吧，半夜跑來，總不是來問好的！",
      "@vslord:liubei Big brother sent you, {who}?! Why didn't you say so FIRST? Is he angry with me? What does he want? Come on, tell me!|大哥派你來的，{who}？！怎麼不早說！他生俺的氣沒有？他要俺幹啥？快說！",
      "@vs:guanyu Second brother?! You came in by the WINDOW? YOU?! Then it must be serious! What's happened?|二哥？！你……你居然爬窗進來？！那準是出大事了！快說，怎麼了？",
      "@vslord:caocao Cao Cao wants ME?! Hah! Say it again, {who}, slowly! I want to see whether you can do it without laughing!|曹操要俺過去？！哈！{who}，再說一遍，慢慢說！俺倒要看你憋不憋得住笑！",
    ],
    spyPitch: [
      "I'm no good at speeches, {who}! The wine's strong, my lord's a good man, and I'd have you next to me in a fight! What more do you want?|俺不會說話，{who}！俺們那兒酒夠勁，主公夠意思，打起仗來，俺跟你肩並肩！你還要啥？",
      "@gold Here's gold, {who}! It's from my lord! They taught me something clever to say with it, and I've forgotten what! Catch!|這是金子，{who}，俺主公給你的！臨走還教了俺一句漂亮話，俺給忘了！來，接着！",
      "@mate {friend}'s with us, {who}, and never stops talking about you! Have pity on me, and come over! I want to eat my supper in peace!|{friend}在俺們那兒，天天念叨你！{who}，行行好，快過來吧！讓俺吃頓清靜飯！",
      "@virtue,lord:liubei Big brother gives his dinner to beggars, {who}! So I give him mine! So I'm always hungry! THAT'S the sort of lord he is! Come on!|俺大哥把飯分給叫化子，俺再把飯分給大哥，結果俺天天餓着！{who}，他就是這麼個主公！來吧！",
      "@unhappy You look miserable, {who}! Did they do that to you here? Come with me, and we'll be angry about it together! You'll feel better!|{who}，瞧你這張臉，愁成這樣！是他們氣的？跟俺走，咱倆一塊兒罵他們，罵完就痛快了！",
    ],
    spyJoin: [
      "Hah! Yes! I'm coming with you! But we go out by the front gate, {who}! I've never left a place quietly in my life!|哈！俺跟你走！不過得走大門，{who}！俺這輩子，還沒悄悄離開過哪兒！",
      "@vslord:liubei Yes! I'm going home to big brother! Where's my spear? Where's my OTHER boot? Never mind the boot! Come on!|去！俺要回大哥那兒去！俺的矛呢？還有一隻靴子呢？不要了！快走！",
    ],
    spyNo: [
      "No! I promised to fight for these people, {who}! I was half drunk when I promised it, but only half! So it counts!|不去！俺答應過替他們打仗，{who}！說那話的時候，俺是醉了，可只醉了一半！那就得算數！",
      "No! I ought to wring your neck for asking! ...But it's a high wall, and you climbed it. Have a drink. THEN get out!|不去！敢問這種話，俺該擰斷你的脖子！……不過那牆挺高，難為你爬上來。喝一碗，再給俺走！",
      "@vslord:caocao,year>=209 No! I shouted at Cao Cao from a bridge once, {who}, and ten thousand men heard me! I can't sit next to him now and be polite! Out!|不去！俺在橋頭吼過曹操，千軍萬馬都聽見了，{who}！如今叫俺挨着他坐，客客氣氣？不幹！出去！",
      "@vslord:lubu Serve Lu Bu?! No! I've sworn to beat that man, {who}, and I haven't managed it yet! If I called him my lord, I'd choke on it!|跟呂布？！不去！俺發過誓要打趴他，{who}，還沒打成呢！叫俺喊他主公？噎也噎死俺了！",
      "@with:guanyu No! Guan Yu's reading next door, {who}! If I even THOUGHT of going, he'd shut his book and look at me! I couldn't bear it!|不去！二哥就在隔壁看書，{who}！俺只要動一動這念頭，他準合上書看着俺！那俺可受不了！",
    ],
    spyTrap: [
      "GOT YOU! Nobody but a spy walks on tiptoe, {who}! I've tried it myself, and I'm no good at it either! Guards! Come and look!|逮着你了！踮着腳走路的準是細作，{who}！俺自己也踮過，跟你一樣，走不好！來人，都來瞧瞧！",
      "@vslord:lubu,year>=196 Lu Bu's sent a spy! He took a town from me once, when I was drunk! Well, I've only had SIX bowls tonight! Grab {who}!|呂布派細作來了！當年他趁俺喝醉，奪了俺一座城！告訴你，俺今夜才喝了六碗！把{who}拿下！",
    ],
    spyCaught: ["How did you know I was here? Was it the shouting? It was the shouting! I TOLD them to send somebody else!|你們怎麼知道俺在這兒？是俺嗓門大了？準是！俺早說過，該派別人來！"],
    spyCell: [
      "I came to see a friend, {lord}! In the middle of the night! Over the wall! With a jar of wine! What's odd about that?|俺是來看朋友的，{lord}！半夜來！翻牆來！還扛着一罈酒！這有啥稀奇？",
      "@vslord:liubei Big brother, it's ME! I climbed your wall to steal one of your officers! ...I practised that on the way, and it sounded better.|大哥，是俺！俺翻你的牆，來偷你的將！……這話在路上想的時候，還挺像樣的。",
    ],
    spyLetter: ["{lord}! I'm leaving you! You told me to be quiet once too often! And yes, I wrote this myself. I've a good hand! Zhang Fei!|{lord}！俺走了！你叫俺小聲些，叫得太多回了！還有，這筆字是俺自己寫的，寫得不賴吧！張飛！"],
    allyGo: ["You want ME to go to {who}, and be NICE? Somebody write down what an alliance is, and I'll learn it on the horse!|派俺去見{who}？還得好好說話？……誰把結盟該怎麼說寫下來，俺在馬上背！"],
    allyAsk: [
      "{who}! My lord wants an alliance! No more fighting! I said, what, none at all? He said, none at all! So here I am!|{who}！俺主公要跟你結盟，不打了！俺問，一場都不打？他說，一場都不打！得，俺就來了！",
      "@vs:lubu Lu Bu! They made me promise not to call you names today! So I won't! I'm only THINKING them! My lord wants an alliance! Here!|呂布！他們要俺發誓，今天不許罵你！俺不罵！俺只在心裡罵！俺主公要跟你結盟，信在這兒！",
      "@vs:caocao,year>=209 Cao Cao! It's me, from the bridge! I'm using my small voice today, because I've come about an alliance! Can you hear me at the back?|曹操！俺就是橋上吼你那個！今日俺是來結盟的，使的是小嗓門！後頭的聽得見不？",
    ],
    allyPitch: [
      "I yelled at your gate, {who}, and your lads never budged! I like that! I want them next to me, not in front of me!|{who}，俺在你城門口吼了一嗓子，你的兵動都沒動！俺喜歡！這種人該站俺旁邊，別站俺對面！",
      "@foe {foe}'s coming to thump us both! So let's go and thump {foe} first! That's the whole plan! Not bad, is it?|{foe}早晚要來揍咱兩家！那咱兩家先去揍他！就這主意，不賴吧？",
    ],
  },

  // ───────── He has saved you the ink ─────────
  zhugeliang: {
    spyGo: [
      "{who} has not slept for three nights, for wondering whether to leave. It would be unkind to make it four. I shall go tonight.|亮料想，{who}去留難決，已有三夜未眠。再拖一夜，未免不近人情。亮今夜便去。",
      "@lord:liubei Please have the kitchen keep supper for two, my lord. I hope to bring {who} back with me. If I fail, I shall eat both.|主公且叫廚下留兩人的飯。亮要把{who}一同帶回來。若是帶不回來，那兩份都歸亮吃。",
    ],
    spyAsk: [
      "Pray do not get up, {who}. You have sat half the night over an empty page. You wish to write to us, I think. I came to save you the ink.|{who}不必起身。足下枯坐半夜，是想給我們寫封信，又不敢落筆。亮親自來了，省你一點墨。",
      "@vs:pangtong Shiyuan, our teacher said that whoever had either of us could win the realm. He never said what happens if each side has one. Shall we talk?|士元，水鏡先生說，臥龍鳳雛，得一可安天下。他可沒說，兩家各得一個，該怎麼辦。你我談談？",
      "@vs:xushu,year>=208 You once turned your horse round to tell Liu Bei my name, Yuanzhi, and it changed my life. Tonight I have come to change yours.|元直，當年你走馬折返，把亮薦給玄德公，亮這一生便從此不同。今夜，換亮來勸你了。",
      "@vs:zhouyu Do not be angry, Gongjin. I have not come to outwit you tonight. I came to ask you to join us. ...You are angry already? Then hear the rest.|公瑾息怒。今夜亮不是來與你鬥智的，是來請你過去。……已經動怒了？那不妨索性聽完。",
      "@vs:jiangwei,year>=228 You saw through my plan at Tianshui, Boyue. Nobody so young had ever beaten me. I have wanted to talk to you ever since.|伯約在天水識破了亮的計策。這樣年輕便勝過亮的，從前沒有。自那日起，亮便一直想與你談談。",
      "@vslord:hanxuan Governor Han Xuan has people killed when he is in a bad temper, {who}, and I hear that he is in one tonight. Shall we talk about leaving?|韓太守一動怒便要殺人，{who}，聽說他今夜又動怒了。趁他還沒想到你，談談去處可好？",
      "@vslord:lubu When you give Lu Bu good advice, {who}, does he look at you, or at his horse? I thought so. Then let me give some advice to you.|請教{who}：你向呂布獻上良策之時，他看的是你，還是他那匹馬？……果然。那容亮也獻你一策。",
    ],
    spyHear: [
      "You stopped twice on the stairs, {who}, so I knew that it was something serious, and I put the tea on. Sit down, and tell me.|{who}上樓時，中途停了兩回，可見是件難開口的事。亮便先把茶煮上了。坐，慢慢說。",
      "@vslord:caocao,year>=208 Cao Cao once sent me cloves, {who}. His courtiers chew them, so as to have sweet breath when they speak to him. Is this the same invitation?|曹公曾寄亮五斤雞舌香。{who}，那是朝臣面君時含在口中的。今夜你來，可還是那個意思？",
      "@vslord:liubei,year>=208 Liu Bei called at my cottage three times before I would see him, {who}. Is this the first call, or the third? I should like to be polite.|劉皇叔當年來訪，到第三回，亮才見他。{who}，今夜這算頭一回，還是第三回？亮好知道該如何應對。",
      "@vs:pangtong You have climbed a wall, Shiyuan, and you are sober. Then it must be graver than I thought. Sit down, get your breath, and tell me.|士元，你竟翻了牆，還沒喝酒？那此事比亮想的還要緊。坐，先歇口氣，再慢慢說。",
    ],
    spyPitch: [
      "Suppose you stay, {who}, and nothing goes wrong. In ten years you will sit in that same chair, still waiting to be asked. Will you like it?|{who}，不妨假定你留下，一切太平。十年之後，你仍坐在這把椅子上，仍等着人來問你。滋味如何？",
      "@lord:liubei,year>=208 My lord once stood for hours in my yard, {who}, until I woke. I was awake. I wanted to see how long he would wait. Come and meet him.|當年我主公立在階下，等亮睡醒，一等半日。{who}，其實亮早醒了，只想看他肯等多久。來見見他吧。",
      "@grudge You wrote down what {their} did to you, {who}, and burnt it. There is ash on your sleeve. Why serve somebody whom you cannot forgive?|{their}待你如何，你寫了下來，又燒了。{who}，紙灰還沾在袖口上。既不能原諒，何苦還侍奉他？",
      "@mate {friend} begged me not to show you this letter, {who}, and then left it on my desk for two days. I think I was meant to. Please read it.|{friend}再三叮囑，這封信不可給{who}看。說完，便攤在亮案上，放了兩日。亮想，還是該給你。",
      "@fall You have one town left, {who}. I looked at your granary: food for nineteen days. On the twentieth, nobody will ask you what you want.|只剩一城了，{who}。亮望過你們的倉廩，還有十九日的糧。到了第二十日，便沒有人再問你意下如何。",
    ],
    spyJoin: [
      "Very well, I will come. Leave the lamp burning, {who}. My guard believes that I read late, and he will watch over it faithfully till dawn.|好，亮隨你去。{who}，燈且留着。門外的衛士只道亮在夜讀，他會盡忠職守，替我們守這盞燈到天明。",
      "@vslord:liubei Yes. I have swept the path to my gate every morning since autumn, {who}, and never knew whom I expected. It was Liu Bei. Let us go.|好。入秋以來，亮日日清掃門前小徑，{who}，卻不知在等誰。原來等的是玄德公。走吧。",
      "@lord:dongzhuo/lubu Yes. I thought that a bad lord might be made better by good advice, {who}, if one stayed beside him. I tried it, and he cannot. I will come.|好。亮原以為，主公縱有不是，在旁規勸，總能扶正。{who}，試過了，扶不正。亮隨你去。",
    ],
    spyNo: [
      "No, {who}, though I have enjoyed our talk. Do not go down the way you came. There has been a guard on those stairs since you climbed them.|恕亮不能去。不過今夜談得甚歡，{who}。別走原路。你上來之後，那道樓梯便有人看着了。",
      "No. You have praised your lord very finely, {who}. But you looked at the floor the whole time, and never once at me. I am sorry for you.|恕亮不能去。{who}把那位主公誇得樣樣都好。只是說這些話時，足下一直看着地，沒敢看亮一眼。",
      "@lord:liubei No. My lord asked me once whether I would serve him, {who}, and I said yes. He has not changed since then, and neither have I.|亮不去。主公問過一回，亮願不願出山，亮說願。{who}，自那時起，他沒有變，亮也沒有變。",
      "@lord:liubei,year>=208 No. My lord and I eat at one table, {who}, and quarrel over every map. If I left him, I should only go on quarrelling with him in my head.|亮不去。亮與主公同桌吃飯，為一張地圖也要爭上半夜。{who}，亮若走了，心裡也還是在與他爭。",
      "@vslord:caocao,there:xushu No. Cao Cao already has my friend Xu Shu, {who}, and has never had one word of advice from him. He does not need two of us to say nothing.|亮不去。亮的朋友徐元直已在曹公那裡，至今一計不獻。{who}，曹公何必再添一個不開口的？",
    ],
    spyTrap: ["I expected somebody from your lord tonight, {who}, and asked the guards to stay awake for you. I am sorry to spoil such a good plan.|亮料到你家主公今夜必遣人來，{who}，便請衛士們晚些睡。這樣好的計策，教亮攪了，實在抱歉。"],
    spyCaught: ["There was a lamp in the east window last night, and again tonight. I saw it, and did not ask myself why. The fault is mine. I am caught.|東窗那盞燈，昨夜亮着，今夜又亮着。亮看見了，卻沒問一問緣故。這是亮的疏忽。被擒，無話可說。"],
    spyCell: ["I have studied your prison, {lord}. You change the guard too early, and the cook steals the rice. Otherwise it is very well run.|亮細看過你這牢獄，{lord}。換崗換得太早，廚子又偷米。除此以外，管得甚好。"],
    spyLetter: ["{lord}: Eleven matters need your attention. My advice on each is below. You will not take it, as before, and so I have gone. Zhuge Liang.|{lord}鈞鑒：待辦之事十一件，各附拙見於後。想來你照舊不會採納，所以亮走了。諸葛亮。"],
    allyGo: ["If {who} shouts at me, we shall have our alliance in one evening. If I am treated politely, it will take three days. I hope for shouting.|{who}若對亮動怒，一夜便可談成。若以禮相待，怕要三日。但願他脾氣不好。"],
    allyAsk: [
      "I had a fine speech ready, {who}, but your advisers stopped me in the passage, and I used it all on them. So, plainly: will you be our ally?|亮本備了一篇話，{who}，不料在廊下遇見貴處諸位先生，都說完了。只好直說：可願與我們結盟？",
      "@vs:caocao,year>=209 You once shot a hundred thousand arrows at my boats in a fog, Lord Cao, and I kept them all. Today I bring you something: an alliance.|當年大霧之中，曹公射了十萬枝箭到亮的船上，亮都收下了。今日特來還禮：我家主公願與你結盟。",
      "@vs:sunjian/sunquan Several of your advisers told me on the way in that you mean to surrender, {who}. I did not believe it. I came to offer you an ally instead.|方才一路進來，好幾位先生說，{who}有意歸降別家。亮不信。亮是來送你一個盟友的，何必歸降？",
      "@vs:lubu I expected you to threaten me with your halberd before I could speak, General. You have not. Then our alliance is half made already.|亮原以為，還沒開口，溫侯便要拿畫戟嚇亮。竟沒有？那你我兩家結盟之事，已算談成一半了。",
      "@vs:menghuo Great King, I have come to ask for an alliance. If you say no, I shall come again, seven times if I must. I am told that I am very patient.|大王，亮是來求盟的。你若不肯，亮再來便是，來上七回也無妨。旁人都說，亮很有耐性。",
    ],
    allyPitch: [
      "You need not trust us, {who}. Only ask what we gain. We gain one border on which nobody dies, and so do you. That is reason enough.|{who}不必信得過我們，只須看我們得什麼好處：從此有一道邊界不必死人。你得的也是一樣。這還不夠麼？",
      "@foe If you mean to give in to {foe}, {who}, do it today. Next month it will cost you more. If you do not mean to, then you need us. Which is it?|{who}若有意向{foe}低頭，不如今日便去，下月只會更苛。若無此意，你便用得着我們。是哪一樣？",
      "@near You keep two thousand men on that hill to watch our two thousand, {who}, and they have begun to play chess together. Let us send them home.|{who}在那山上放兩千人，看着我們的兩千人。聽說他們已坐到一處下棋了。不如都教他們回家罷。",
      "@treasure This is {item}, {who}. Many people have fought over it. We should like it to be known, for once, as a gift from one friend to another.|這是{item}，{who}。為了爭它，死過不少人。我們想教它換個名聲：這一回，是朋友送朋友的。",
    ],
    allyFor: [
      "@!ruler Sign it, my lord. {who} will keep the promise until autumn. By then our harvest will be in, and we shall not mind if it is broken.|主公可簽。{who}守約，守得到秋天。那時我們的糧食也收齊了，他便是不守，也不怕了。",
      "@lord:liubei,vslord:sunjian Sign it, my lord. If we have peace with Sun Jian in the east, you need guard only the north. One cannot win a war on two sides.|主公可簽。東邊與孫堅講和，主公便只須防着北邊。兩面都打，沒有能打贏的。",
    ],
    allyAgainst: [
      "@!ruler Do not sign, my lord. {who} asks for peace only because their army is busy somewhere else. When it is free, they will come for us.|主公不可簽。{who}求和，只因兵馬正忙着別處。等那邊事了，便輪到我們了。",
      "@!ruler,vslord:caocao Do not sign, my lord. Cao Cao will keep every word of this treaty. So there must be a word missing, and I have not found it yet.|主公不可簽。這約上寫的，曹公必會一字不差照辦。可見有一條他故意沒寫。是哪一條，亮還沒找着。",
    ],
  },

  // ───────── She mended your lock on the way in ─────────
  yueying: {
    spyGo: ["If anybody stops me on the way to {who}, I'll say that I've come to mend the water wheel. I'll probably mend it, too.|去見{who}的路上，誰若攔我，就說是來修水車的。多半，也真會順手把它修好。"],
    spyAsk: [
      "I let myself in, {who}. That lock was a disgrace, so I mended it while I was there. I've come to ask you something. May we talk?|我自己開鎖進來的，{who}。那把鎖做得太馬虎，我順手修好了。有件事想問問你，可以談談麼？",
      "@vs:zhugeliang You left without your winter coat, husband, so I've brought it. I've also been sent to ask you to change sides. Try the coat on first.|夫君，你走時冬衣沒帶，我送來了。還有，他們差我來勸你過去。先試試衣裳，再談。",
      "@there:zhugeliang,!vs:zhugeliang Does my husband still sit up working until dawn over here, {who}? ...That isn't why I came. It isn't the only reason. May I sit down?|孔明在你們這裡，還是夜夜忙到天亮麼，{who}？……我不是為這個來的。不只為這個。可以坐下談談麼？",
      "@vs:pangtong You laughed at my wooden ox, Shiyuan, and then you sat up all night helping me with its knees. Come and see the new one. It kneels now.|士元，你笑過我的木牛，笑完，又通宵幫我改牠的膝蓋。來看看新的這頭吧，如今會跪了。",
      "@vs:zhurong I've made a flying knife like yours, my lady, but mine always pulls to the left. Will you come over to us, and show me what I did wrong?|夫人的飛刀，我照樣打過一把，總往左偏。可願到我們那邊去，教教我錯在哪裡？",
    ],
    spyHear: [
      "Mind where you step, {who}. I've put little springs under the floor, to tell me when somebody comes in. Now, what is it that can't wait?|{who}，當心腳下，地板底下裝了簧片，有人進來我便知道。……說吧，什麼事，等不到天亮？",
      "@vs:zhugeliang You came yourself, husband? But you can't climb! If this is one of your plans, I want to hear all of it, and not only the clever part.|夫君親自來的？你又不會爬牆。這若是你的計策，就從頭說給我聽，別光挑得意的說。",
      "@there:zhugeliang,!vs:zhugeliang My husband drew you a map to my window, didn't he, {who}? He's even marked the loose tile. Did he send any message for me?|到我窗下的路，是孔明畫給{who}的吧？連哪片瓦鬆了，都標上了。他可有話帶給我？",
      "@vslord:caocao You've come about my wooden ox, haven't you, {who}? Everybody from Cao Cao asks to see the drawings. Or does he want something else?|是為木牛來的吧，{who}？曹公的人一來，開口便要看圖樣。還是說，這回他要的是別的？",
    ],
    spyPitch: [
      "You're the post that holds up this whole house, {who}, and nobody here has noticed. Nobody ever does, until the post is gone. Come with us.|這一家全靠你撐着，{who}，好比樑下那根柱子。可沒人留意過你，要等柱子沒了，才會知道。跟我走吧。",
      "@unhappy When a wheel squeaks, you oil it, {who}. You've told them that you're unhappy, and all they did was sit further away. Come with me.|輪子叫了，就該上油，{who}。你說過你不痛快，他們卻只把椅子挪遠了些。跟我走吧。",
      "@treasure This is {item}. I took it to pieces on the road and put it together again. There's nothing false in it, {who}. Nor in the offer.|這是{item}。路上我拆開看過，又裝了回去，沒有半點假。{who}，這番話也一樣。",
      "@great A good workshop is one where people dare to make mistakes, {who}. In my lord's house we do, and nobody's punished for it. Come and see.|一間作坊好不好，就看人敢不敢做錯。{who}，在我主公那裡，做錯了沒人罰，重做便是。你來看看。",
    ],
    spyJoin: [
      "All right, I'll come. Only let me finish this one joint, {who}. ...There. Nobody can say that I left it half done. Which way?|好，我跟你走。容我把這個榫頭做完，{who}。……行了。這下誰也不能說我半途而廢。往哪邊走？",
      "@there:zhugeliang,!vs:zhugeliang Is my workbench still where I left it, {who}? And is my husband? Then yes, I'm coming home. Take the other end of this box.|我那張工案還在原處麼，{who}？孔明也還在？那好，我回家。搭把手，抬箱子那一頭。",
      "@vs:zhugeliang You left your winter coat behind on purpose, didn't you, husband, so that I should have to come after you? ...Yes, all right. Yes.|夫君走時忘帶冬衣，是存心的吧？好教我追着送去。……好，好。我跟你走。",
      "@vslord:liubei Yes. They say that Liu Bei used to weave mats for his living, {who}. I should like to serve somebody who has made things with his own hands.|好，我去。聽說玄德公從前靠織席過活，{who}。親手做過東西的人，我願意跟他。",
    ],
    spyNo: [
      "No. Half this town eats bread from my mill, {who}, and I'm the only person who can mend it. I can't leave them hungry.|我不能去。半城人都靠我那座磨坊吃飯，{who}，壞了只有我會修。我不能教他們餓着。",
      "No. It was a beautifully made offer, {who}, and I turned it over and over to find the crack. Here it is: I like living here.|不去。這番話做工極好，{who}，我翻來覆去找裂縫，總算找着一道：我喜歡待在這裡。",
      "@with:zhugeliang No. If I left, who would tell my husband to go to bed, {who}? He'd work himself to death, and then you'd all be sorry.|不去。我走了，誰催孔明去睡覺，{who}？他能把自己累垮。那時節，你們哪一家都要後悔的。",
      "@vslord:caocao,year>=209 No. Cao Cao chained a whole fleet together, {who}, and never asked a carpenter what would happen in a fire. I couldn't work for him.|不去。曹公把滿江的船鎖在一處，竟沒問過一個木匠：着了火怎麼辦？{who}，我沒法替這種人做事。",
      "@vslord:dongzhuo,year>=191 No. Dong Zhuo melted down the great bronze statues of Luoyang to make bad coins, {who}. I make things. I'll never forgive him for it.|不去。洛陽那幾尊大銅人，鑄得多好，董卓拿去熔了鑄小錢。{who}，我是做東西的人，一輩子不原諒他。",
    ],
    spyTrap: ["I built this floor, {who}. When you stepped on that board, it rang a bell by my pillow. You're the first spy to test it for me. Thank you!|{who}，這地板是我做的。你一踩那塊板，我枕邊的鈴便響了。頭一個替我試它的細作就是你，多謝！"],
    spyCaught: ["All right, you've caught me. But be careful with that bag! No, it won't hurt you. It's delicate, and it took me a month to make!|好吧，你們捉住我了。那個袋子可輕點拿！不是怕它傷了你，是怕你弄壞它，我做了整整一個月！"],
    spyCell: ["I've a spoon, {lord}, and a bucket with iron hoops, and nothing to do all day. You had better know that I can make a key out of those.|我手邊有一把勺，一只箍鐵的木桶，又成日閒着，{lord}。不妨先告訴你：這些東西，夠我打把鑰匙了。"],
    spyLetter: ["{lord}: I've left you. I'm needed elsewhere. Oil the water wheel every month, and never pull the red handle. I'm sorry. Huang Yueying.|{lord}：我走了，別處更用得着我。水車每月上一回油，紅色那根桿，千萬別拉。對不住。黃月英。"],
    allyGo: ["I'll take {who} the little wooden ox that walks. Nobody can stay angry in front of that, my lord. Then I'll talk about the alliance.|我帶那頭會走的小木牛去給{who}看。誰見了牠，都板不住臉。主公，等人笑了，我再提結盟的事。"],
    allyAsk: [
      "I've carved your land and ours in one piece of wood, {who}. Lift your end. You see? Ours comes up too. That's why we want an alliance.|這是你我兩家的地形，{who}，一整塊木頭雕的。請抬起你那邊。……瞧，我們這邊也跟着起來了。結盟吧。",
      "I'm no speaker, {who}. I mend things. There's something broken between your house and ours, and I've come to see if it can be mended.|我不善言辭，{who}，只會修東西。你我兩家之間壞了許久，我是來看看，還修不修得好。",
      "@vs:menghuo I took one of your rattan shields to pieces, Great King, to learn why it floats. It's lovely work. I want its makers for our allies.|大王，你們的藤牌，我拆開看過，想弄明白它為何能浮水。做得真好。我是來請做它的人，與我們結盟的。",
      "@vs:sunjian/sunquan I've come about an alliance, {who}. But I looked at your ships on the way in, and the third one leaks at the stern. See to that first.|我是來議盟的，{who}。不過進來時看了看貴處的船，第三艘船尾滲水。結盟不急，先把船補上。",
    ],
    allyPitch: [
      "One beam must be very thick to hold up a roof by itself, {who}. Two thin ones can do it, if they lean on each other. So could we.|獨木要撐住屋頂，非得極粗不可。{who}，兩根細的，互相靠着也撐得起。你我兩家，正是這樣。",
      "@near There are twenty li of fence on your side of the border, {who}, and twenty on ours. Think how many ploughs we could make out of all that!|邊界上，{who}那邊二十里木柵，我們這邊也是二十里。若都拆下來，能做多少張犁！你想想看。",
      "@foe {foe} is building something behind the hill, {who}. I saw the long timber going in. That isn't for a barn. They're making siege ladders.|{foe}在山後頭造東西，{who}。我看見長木料一車一車運進去。那不是蓋穀倉，是在造攻城的雲梯。",
    ],
    allyFor: [
      "Sign it, my lord. I looked at {who}'s seal. It's cut deep, by somebody who took his time. People like that keep their promises.|簽了吧，主公。{who}的印我看過了，刻得深，下刀不急。肯這樣花工夫的人家，說話算話。",
      "@vslord:liubei Sign it, my lord. Liu Bei tied the cord on this letter himself, with a mat weaver's knot. I know that knot. It doesn't slip.|簽了吧，主公。信上這根繩是玄德公親手打的結，織席人的結法。這種結我認得，不會鬆。",
    ],
    allyAgainst: ["Don't sign it, my lord. {who} has agreed to everything we asked, without one question. When a joint slides in as easily as that, it's loose.|別簽，主公。我們提什麼，{who}便應什麼，問也不問一句。榫頭若一推就進去，那是鬆的。"],
  },

  // ───────── He uses the door ─────────
  guanyu: {
    spyGo: [
      "I do not climb through windows. I shall go to {who} by the front door, and give my name. If the answer is no, let it be said to my face.|關某不爬窗。去見{who}，自當走正門，報姓名。他若不肯，便當面對關某說。",
      "@lord:caocao,year>=200 I will speak to {who}, my lord. You have been generous to me, and it troubles me. This will repay a little of what I owe.|{who}那裡，關某去說。丞相待某甚厚，某心中不安。辦成此事，也算還了一分情。",
    ],
    spyAsk: [
      "I came alone, {who}, and I left my blade with my horse. I have something to ask you, and it will not take long. May I sit?|關某獨自前來，刀留在馬旁。{who}，某有一事相問，只借一杯酒的工夫。可容某坐下？",
      "@lord:caocao,vslord:yuanshao,year>=200 First, {who}: is a man named Liu Bei in your camp? He is my brother, and I have lost him. ...No? Then I will say what I was sent to say.|{who}，先問一句：貴營之中，可有一位劉備？他是某的兄長，如今下落不明。……沒有？那便談正事。",
      "@vs:zhangliao,year>=200 When I was surrounded at Xiapi, Wenyuan, you climbed the hill alone, and talked me out of dying. Tonight I have come to talk to you.|文遠，當年關某被困下邳土山，是你獨自上山，勸某莫要輕生。今夜，換關某來勸你了。",
      "@vs:xuhuang We have drunk together many times, Gongming, and never spoke of the lords we serve. Tonight I must. I want you to come over to ours.|公明，你我對飲多回，只敘平生，從不提各為其主。今夜不得不提了。關某想請你過來。",
      "@vs:huangzhong,year>=209 At Changsha you could have killed me, old general, and you shot off my helmet's tassel instead. I came to thank you, and to ask for more.|長沙陣前，老將軍本可取關某性命，卻只射落盔纓。今夜某特來道謝，也另有一事相求。",
      "@vs:zhangfei Third brother, put down the jar, and listen. I have come to bring you home with me. ...Put it down. You cannot hear me while you drink.|三弟，放下酒罈，聽我說。二哥是來帶你回去的。……放下。你喝着酒，聽不見話。",
    ],
    spyHear: [
      "You have come at an hour when only thieves are awake, {who}. I am reading. You may speak until I reach the end of this page.|這樣的時辰，醒着的只有盜賊，{who}。關某正在讀書。容你說到這一頁讀完為止。",
      "@vslord:caocao,year>=200 Cao Cao gave me gold, a horse and a title, {who}, and I left him all the same. What does he hope to give me now?|曹公贈過關某黃金、名馬、官爵，某還是走了。{who}，如今他還想給某什麼？",
      "@vslord:liubei You come from Liu Bei, {who}? From my brother? Is he well? Speak up. I do not care who hears us.|{who}是從劉玄德處來的？是某的兄長？他可安好？快說。給人聽見，也不要緊。",
      "@vs:zhangliao You are always welcome to my wine, Wenyuan. But if you came as an envoy, and not as my friend, then say so before we drink.|文遠，關某的酒，你幾時來喝都有。只是今夜你若為公事而來，不為敘舊，便先說明白，再飲不遲。",
    ],
    spyPitch: [
      "I have read many histories, {who}. They name everyone who served a bad lord and knew that he was bad. Do not let them name you.|關某讀史，見那些明知主公不義，仍替他效力的人，姓名都記在上頭。{who}，莫教史書也記你一筆。",
      "@lord:liubei,year>=201 Cao Cao offered me gold and a marquis's seal, {who}. I left them behind, and rode a thousand li to my lord, who had nothing. I was right.|曹公贈關某黃金，封關某為侯。{who}，某都留下了，千里單騎，去尋一無所有的兄長。至今不悔。",
      "@debt,!ruler My lord spared your life, {who}, and asked for nothing. I once owed such a debt myself. It lies heavy until it is paid. Come and pay it.|我主饒過你性命，不求回報。{who}，這樣的情，關某也欠過，不還，心裡便一直壓着。來還了它罷。",
      "@gold,!ruler My lord told me to give you this gold, {who}. There it is. But I should think better of you if you came without looking at it.|主公命關某把這些金子送你，{who}。放在這裡了。你若看也不看，便肯跟某走，某更敬你三分。",
      "@fall Your lord has one town left, {who}, and to leave him now is a hard thing. I ask it because his war is lost, and your soldiers need not be.|你家主公只剩一城，{who}，此時離去，最是難堪。可這仗已輸定了，你手下那些兵，不必陪着送命。",
    ],
    spyJoin: [
      "I will come. But first I must seal the treasury, hang up my seal of office, and write a letter. I do not leave like a thief, {who}.|某願往。但先要封了府庫，掛印樑上，留書辭行。{who}，關某要走，也不做偷偷摸摸的人。",
      "@vslord:liubei Liu Bei is my brother, {who}. I swore to live and die with him. If he is waiting for me, I need no other reason. Saddle my horse.|玄德公是某的兄長，{who}，某與他立過誓，同生共死。他既在等某，何須旁的緣故？備馬。",
    ],
    spyNo: [
      "No. I gave my word in this house by daylight, before witnesses. You come in the dark, {who}, and ask me to break it. I will not.|不去。關某在此許諾，是在白日，當着眾人。{who}，你趁黑夜而來，勸某背約。此事休提。",
      "No. You took off your shoes on the stairs, so that nobody should wake, {who}. An honest errand does not need to go barefoot.|不去。{who}上樓時脫了鞋，是怕驚醒眾人。來意若光明正大，又何必如此？請回。",
      "@vslord:caocao,year>=209 No. I owed Cao Cao a debt, {who}, and I paid it when I let him escape at Huarong. I have nothing more to give him. Tell him so kindly.|不去。關某欠曹公的情，華容道上放他過去，便已還清。{who}，某再無可給的了。話，請說得和緩些。",
      "@vs:zhangliao No. You knew that before you came, Wenyuan, and you came all the same, because you were ordered to. Finish your wine. We are still friends.|不去。文遠，你未來時便知某會怎麼答，只因奉命，不得不來。把酒喝了吧。你我仍是朋友。",
      "@vslord:dongzhuo/lubu No. There are plenty of brave men in that house, {who}, and not one who is ashamed of what it does. I will not make one more.|不去。那一家勇士不少，{who}，卻沒有一個為所作所為羞愧的。關某不去湊這個數。",
    ],
    spyTrap: ["Sit still, {who}. I have heard enough, and I know who sent you. You spoke boldly, and I respect that. But you are my prisoner.|{who}，坐着別動。你說的話，關某都聽見了，也知是誰遣你來。你膽色不差，某敬你三分，但你走不脫了。"],
    spyCaught: ["There is no need for twelve of you. I came to speak to one of your officers, and I did not hide my name. I shall not run from you now.|不必來十二個人。關某來見你們一位將官，連姓名都不曾隱瞞，如今自然也不會逃。"],
    spyCell: [
      "I asked one of your officers to leave you, {lord}, because you do not deserve such a one. I would say it again. Do as you like with me.|關某勸你帳下一人離開你，{lord}，只因你不配有這樣的人。再問一遍，某還是這句話。要殺要放，隨你。",
      "@vslord:caocao You are glad to see me here, Lord Cao, and that is hard to bear. I came to rob you of an officer. You ought to be angry.|曹公見了關某，竟是歡喜，這教某更難受。某是來挖你一員將的。你該動怒才是。",
    ],
    spyLetter: [
      "{lord}: I have left you. Your gifts are under seal, and none is missing. You were good to me, so I will not go without a word. Guan Yu.|{lord}鈞鑒：某今辭去。所賜之物封存庫中，分毫未動。多蒙厚待，不敢不告而別。關羽。",
      "@vslord:liubei {lord}: I told you on the first day that I would go to my brother Liu Bei as soon as I found him. I have found him. Farewell. Guan Yu.|{lord}鈞鑒：某初來便說過，一知兄長劉玄德去向，便當辭去。今已知之，就此拜別。關羽。",
    ],
    allyGo: ["I do not flatter anyone. I shall tell {who} what we want, and what we give for it, and ask for a yes or a no. I shall not be long.|關某不會奉承。見了{who}，只說我們要什麼，肯給什麼，要他答一個字：肯，或不肯。某去去便回。"],
    allyAsk: [
      "I have come with one servant, {who}, as one goes to a friend's house. We wish for an alliance. I give you my word on it, and I keep my word.|關某只帶一個從人，如到朋友家中。{who}，我們有意與你結盟。此事由關某擔保，某說話，從來算數。",
      "@vs:caocao,year>=191 When everyone laughed at me, Lord Cao, you poured me a cup of wine. I have not forgotten it. So I came myself, to ask you for an alliance.|關某無名之時，人人發笑，只有曹公斟了杯熱酒。此事某一直記得，所以今日親自前來，商議結盟。",
      "@vs:yuanshao,year>=191 Your people once laughed at me in your tent, Lord Yuan, because I was only an archer. Today I speak for a lord. We offer you an alliance.|當年在袁公帳前，因關某只是個弓手，眾人便笑。今日，某是代一方之主來的。我們有意與袁公結盟。",
    ],
    allyPitch: [
      "An oath is not kept by ink, {who}. I swore one with two friends in a peach garden. Nobody wrote it down, and it has never been broken.|守誓不靠筆墨，{who}。關某與兩位兄弟在桃園立誓，一個字也沒寫，至今不曾違背。我們結盟，也是如此。",
      "@foe {foe} will come, {who}. I do not say it to frighten you. I shall be there to meet them, and I wish to know if you will stand beside me.|{foe}必來，{who}。關某並非嚇你。到那一日，某必在陣前，只想先知道，你可願與某並肩。",
      "@old,!ruler You and my lord were friends, {who}, before either of you had an army. An old friendship is worth more than a border. Take his hand again.|{who}與我家主公，還沒有一兵一卒時，便已相識。幾十里邊界，抵不過這份交情。再與他握一回手罷。",
    ],
    allyFor: [
      "I would accept. {who}'s envoy looked me in the eye, and few people can. If they ever break the oath, I will go and ask them why.|某以為可允。{who}的來使敢與關某對視，這樣的人不多。日後他家若背盟，關某親自去問個明白。",
      "@vslord:caocao,year>=201 I would accept. Cao Cao could have kept me by force once, and he let me go, because he had promised. I have seen him keep his word.|某以為可允。當年曹公本可強留關某，只因有約在先，便放某走了。他守信，某親眼見過。",
    ],
    allyAgainst: [
      "I would refuse. {who} talks of friendship, and the envoy asks how many men we keep in each town. Friends do not ask that.|某以為不可。{who}口稱交好，來使卻句句打聽我們各城有多少兵。做朋友的，不問這個。",
      "@vslord:lubu I would refuse. Lu Bu fights better than any man alive, and has never asked himself what for. I will not stand beside him.|某以為不可。論武藝，天下無人勝過呂布，只是他從未問過自己，為何而戰。關某不願與他並肩。",
    ],
  },

  // ───────── Everybody expects it of him, so he won't ─────────
  weiyan: {
    spyGo: [
      "Let me do it by myself, my lord. One man, no flag, and nobody at my elbow telling me to be careful. You'll have {who} by morning.|這事讓某一個人去，主公。不打旗，身邊也沒人念叨「小心」。天亮之前，某把{who}給你帶回來。",
      "@lord:zhugeliang You've written me three letters to open if it goes wrong, haven't you, Chancellor? Keep them. I'll bring {who} back without them.|丞相又備了三個錦囊，怕某把事辦砸了吧？留着吧。沒有錦囊，某照樣把{who}帶回來。",
      "@with:huangzhong I'll fetch {who}, my lord. But don't tell Huang Zhong. He'd want to come too, at his age, and he'd race me to the top of the wall.|某去帶{who}回來，主公。只是別告訴黃老將軍。他一把年紀，準要跟來，還要跟某搶着先上牆。",
    ],
    spyAsk: [
      "There's only one sentry on your wall, {who}, and he's asleep. Nobody here cares whether you live or die. My lord would. Shall we talk?|{who}，你這段牆上只有一個哨兵，還睡着了。你是死是活，這裡沒人放在心上。我主公會。咱們談談？",
      "@year>=209 I once opened a town gate to the lord I had chosen, {who}. They still call me a traitor for it, and I sleep very well. Shall we talk?|某當年開了城門，投奔想投的主公，{who}。人家罵某反賊，罵到今日，某卻睡得極香。咱們談談？",
      "@vs:huangzhong,year>=209 Old Huang! They had you kneeling under the axe at Changsha, and I got you out. I've come to get you out again. This lord's no better.|老將軍！當年在長沙，刀都架到你脖子上了，是某救你出來的。今夜某又來救你。這個主公，也好不到哪去。",
      "@lord:zhugeliang,vslord:menghuo The Chancellor means to catch your king and let him go, {who}, as many times as it takes. Come over now, and save us all the walking.|丞相說了，要把你家大王捉了又放，放了又捉，捉到他服為止。{who}，你現下就過來，大家少走些路。",
      "@lord:zhugeliang,vslord:simayi The Chancellor said that it would take twenty days to reach you, {who}. I said, it's one man and one door. So here I am. Can we talk?|丞相說，要見到{who}，得籌劃二十日。某說，不過一個人，一扇門罷了。這不，某來了。談談？",
      "@vs:wenpin,year>=208 You and I fought all morning in the gate of Xiangyang, Wen Pin, and neither of us won. I liked you for it. I've come to talk this time.|文聘！當年在襄陽城門，你我殺了一上午，不分勝負。某就服你這樣的。今夜某不是來打的，是來談的。",
    ],
    spyHear: [
      "Your lord asked for me, {who}? For me, by name? Not for anybody who might be discontented? ...Go on. I'm listening.|你家主公是指名要某的，{who}？不是「誰有怨氣便找誰」？……往下說，某聽着。",
      "@year>=209 People say that I was born with a traitor's skull, {who}. Your lord must have heard it. And he sent you to me all the same? Why?|人家說某腦後長着反骨，{who}，你家主公總聽人說過吧。聽說過，還是派了你來找某？為什麼？",
      "@vslord:liubei,year>=208 I once opened the gate of Xiangyang to Liu Bei, {who}, and he rode away without coming in. So why does he want me now?|當年在襄陽，某開了城門迎劉皇叔，{who}，他卻撥馬走了，沒有進來。如今他怎麼又想起某了？",
      "@there:madai Is Ma Dai on your side now, {who}? ...No reason. He's always polite to me, and it makes the back of my neck itch. What do you want?|馬岱如今在你們那邊，{who}？……沒什麼。他待某客氣得很，可他一站到某身後，某後頸便發癢。說正事。",
    ],
    spyPitch: [
      "You're waiting for them to notice what you can do, {who}. I've waited like that. They never notice. Go to somebody who asks. Mine does.|你在等他們看出你的本事，{who}。某也這樣等過。他們看不出來的。去找肯來問你的人。我主公便肯。",
      "@unhappy You brought them a plan, {who}, and they told you that it was very bold. I know what that means. It means no. Bring it to us.|你獻過一計，他們說你膽大，{who}。這話某聽得多了，意思就是不准。把你那條計，拿到我們這邊來用。",
      "@treasure This is {item}, {who}. I asked for it myself, and was told no. Then they sent me to give it to you. That's how much they want you.|這是{item}，{who}。某討過，沒討着。如今他們卻派某拿來送你。你想想，他們有多想要你。",
      "@fall They've one town left, {who}, and they're still quarrelling over who sits next to whom! Come away with me, before the gates are shut!|只剩一座城了，{who}，他們還在爭誰坐上首！趁城門還沒給圍死，跟某走吧！",
    ],
    spyJoin: [
      "You'll let me lead the vanguard, {who}? Swear it. ...Good. Then I'll come. Never mind your ladder. I'll open the gate for you.|讓某打先鋒，{who}？你起個誓。……好，某跟你走。梯子不必了，某去開城門。這事某熟。",
      "@vslord:liubei,year>=208 Yes. I opened a gate for Liu Bei once, {who}, and he rode away from it. This time I won't wait for him to come in. I'll go out to him.|去。某曾替劉皇叔開過城門，{who}，他卻撥馬走了。這一回，某不等他進來了，某自己出去投他。",
      "@vslord:caocao Yes. They say that Cao Cao never asks if a man is liked, only what he can do. Nobody likes me, {who}. I should do very well there.|去。聽說曹公用人，不問人緣，只問本事。{who}，某的人緣是差到底了。到了那邊，正合適。",
    ],
    spyNo: [
      "No. Everybody here says that Wei Yan will be the first to turn traitor, {who}. I won't give them the pleasure of being right.|不去。這裡人人都說，要反必是魏延先反，{who}。某偏不走，教他們一個也猜不中。",
      "No. The people here make me angry every single day, {who}, but I'm used to them. I can't start being angry with a whole new set.|不去。這幫人天天惹某生氣，{who}，可某已經氣慣了。換一幫新的，又得從頭氣起，某沒那個力氣。",
      "@lord:liubei,year>=219 No. My lord gave me Hanzhong, {who}, when everybody expected Zhang Fei to get it. Nobody else ever trusted me like that. I'm staying.|不去。人人都以為漢中會交給張飛，{who}，主公卻交給了某。從沒人這樣信過某。某不走。",
      "@vslord:caocao,year>=219 No. I shot Cao Cao in the mouth with an arrow once, {who}. He'd be charming about it at every meal, and I couldn't stand it.|不去。某一箭射掉過曹公兩顆門牙，{who}。往後頓頓飯，他都要笑着提起。這種日子，某受不了。",
    ],
    spyTrap: [
      "It's past midnight, {who}, and you've mud on your boots. People have suspected me all my life. I know a guilty face when I see one.|三更半夜，靴子上還帶着泥，{who}。某給人疑了一輩子，誰心裡有鬼，某一眼就看得出來。拿下！",
      "@vslord:liubei,year>=208 Liu Bei sent you, {who}? I opened a gate for him once, and he wouldn't come in. Tonight somebody did come in. I've shut the gate.|是劉皇叔派來的，{who}？當年某替他開過城門，他不肯進。今夜倒有人進來了。門，某已經關上了。",
    ],
    spyCaught: ["I asked for two ways out, and they told me that one was enough! And now I'm caught! Will anybody listen to me next time?|某說過，要留兩條退路。他們說，一條就夠了！瞧，這不給人捉了？下回可有人肯聽某的？"],
    spyCell: ["You think that Wei Yan is always a traitor, {lord}. But I came here on my own lord's orders, and I'll tell you nothing about him. Surprised?|{lord}必以為，魏延總是要反的。可這一回，某是奉主公之命來的。他的事，某半句也不會說。沒料到吧？"],
    spyLetter: ["{lord}: I asked you for five thousand men, and you gave me a lecture. I've gone to somebody who has given me the men. Wei Yan.|{lord}：某向你要五千兵，你給了某一頓教訓。如今有人給某兵了，某便到他那裡去了。魏延。"],
    allyAsk: [
      "I'm the one who quarrels with everybody, {who}, and they've sent me to make friends. We must want this alliance very badly. Shall we begin?|某見誰都要吵架，{who}，他們卻派某來結交你。可見我們有多想結這個盟。開始談吧？",
      "@vs:liubei,year>=208 I opened the gate of Xiangyang for you once, Lord Liu, and you rode away. This time I've come to your gate. My lord wants an alliance.|當年某在襄陽開門迎劉皇叔，皇叔撥馬走了。這回換某來登皇叔的門。我家主公有意結盟。",
      "@vs:caocao,year>=219 I once shot out two of your front teeth, Lord Cao, and I can't give those back. But I've brought you an offer of alliance. Will that do?|某射掉過曹公兩顆門牙，牙是還不了了。今日帶來的，是一紙盟約。拿它來抵，可使得？",
    ],
    allyPitch: [
      "You've somebody here whom nobody listens to, {who}. Ask him about this alliance tonight. He's been telling you for a year that you need one.|{who}帳下，必有一個說話沒人聽的。今夜去問問他。你缺個盟友，他怕是勸了你一年了。",
      "@strong There's a path round the back of your town, {who}. I've walked it. I could bring an army up it. I'd rather bring you grain, as a friend.|貴城後山有條小路，{who}，某親自走過，足夠帶一支兵上來。某寧願用它替你送糧，當個朋友。",
    ],
  },

  // ───────── He practised it all the way here ─────────
  guanping: {
    spyGo: [
      "I'll tell {who} the truth. If I'm asked something that I don't know, I'll say that I don't know. Will that do? I'm no good at the other way.|見了{who}，我有什麼說什麼。問起我不曉得的事，我便說不曉得。這樣可好？騙人，我實在不會。",
      "@with:guanyu Father told me two things before I go to {who}. Knock before you walk in. And don't touch your sword while you're asking for something.|去見{who}之前，父親囑咐了兩件事：先敲門，再進屋；求人的時候，手別碰劍。",
    ],
    spyAsk: [
      "I'm Guan Ping, {who}. I haven't come to fight. I had a speech ready, and I've forgotten how it begins. May I just tell you why I'm here?|在下關平，{who}。我不是來動手的。原本備了一番話，如今偏把開頭忘了。我直說來意，可好？",
      "@vs:guanyu Father, it's only me. They've sent me to ask you to come over to our side. I told them that nobody could persuade you. May I try?|父親，是孩兒。他們差我來勸您過去。我說過，誰也勸不動您的。……容孩兒試一試，可好？",
      "@vs:xingcai Xingcai, I saw your light. I knew that you'd be awake, and counting something. May I come in? I want to ask you to leave with me.|星彩，我見你窗裡有燈，想你必是沒睡，又在數什麼。可以進來麼？我想請你跟我一起走。",
      "@vslord:hanxuan,!vs:hanxuan My father says that Han Xuan's officers are much better than Han Xuan, {who}. I rode all night, because I wanted to meet one. May I sit?|家父常說，韓玄手下的人，個個比韓玄強。{who}，我連夜趕來，就是想見一見你。可容我坐下？",
      "@vs:zhangfei Third Uncle, it's Ping. I've come to ask you... no, no wine, please! If I drink with you, I'll never remember what I came to ask.|三叔，是平兒。我來是想求您……不，酒先別倒！跟您一喝，我準忘了來求什麼。",
      "@vs:pangde,lord:liubei/guanyu,year>=219 We fought thirty bouts at Fan, General Pang, and you never once laughed at me for being young. I liked you for it. So I've come to talk.|龐將軍，樊城陣前，你我戰過三十合，你一次也沒笑我年輕。我心裡敬你，所以有句話想來問你。",
    ],
    spyHear: [
      "I'm on watch tonight, {who}, and I ought to shout for the guard. Please say it quickly, before I've made up my mind to do it.|今夜是我當值，{who}。照理，見了你，我該喊人的。……請快些說，趁我還沒打定主意。",
      "@there:guanyu,!vs:guanyu My father is on your side, {who}. Did he send you to me? Did he say anything about me? Anything at all? ...Please go on.|家父在你們那邊，{who}。是他叫你來的？他可說起過我？隨便什麼話都行。……請往下說。",
      "@vslord:liubei My uncle Liu Bei sent you to me, {who}? Then I ought to be standing up. Wait, let me find my belt. ...Now. What did he say?|是劉伯父派你來找我的，{who}？那我該站着聽。稍等，容我把腰帶繫好。……好了。他說了什麼？",
    ],
    spyPitch: [
      "When there was trouble at the gate, {who}, your soldiers ran to you, and not to your lord. They know who looks after them. Come with me.|方才城門口出了點亂子，{who}，士卒都往你身邊跑，沒一個去找你主公。誰待他們好，他們明白。跟我走。",
      "@virtue I was a farmer's son, {who}, and somebody asked whether I'd like to join them. Nobody ordered me. My lord's asking you, in the same way.|我本是莊戶子弟，{who}，當年有人問我，願不願同行。是問，不是下令。如今我主公也是這樣來問你。",
      "@friend I haven't any grand reasons, {who}. But whenever something good happens over there, I turn round to tell you, and you aren't there.|我沒有什麼大道理，{who}。只是那邊每逢有好事，我總回過頭想告訴你，你卻不在。",
    ],
    spyJoin: [
      "Yes, I'll come. Only let me hand over the watch first, {who}. The man after me is new, and I don't want him to be punished for it.|好，我跟你走。只容我先把崗哨交代清楚，{who}。接班的那個是新來的，別教他替我受罰。",
      "@there:guanyu Yes. My father's over there, {who}, and he reads until the oil runs out. Somebody ought to be there to fill his lamp. I'll get my horse.|好。家父在你們那邊，{who}，他夜裡總要讀書讀到油盡。那總得有人替他添燈油。……我去牽馬。",
    ],
    spyNo: [
      "No, I can't. And please go now, {who}. I'm no good at pretending. If I hear any more, they'll see it in my face tomorrow.|我不能去。請你快些走吧，{who}。我不會裝樣子，再聽下去，明早他們看我一眼，便都明白了。",
      "@with:guanyu No. My father's asleep two doors away, {who}. I've never done anything that I couldn't tell him about, and I couldn't tell him this.|不去。家父就睡在隔壁第二間，{who}。我做的事，從沒有不能對他說的。這一件，我說不出口。",
      "@with:guanyu,vslord:caocao,year>=201 No. Cao Cao once offered my father gold, and a title, {who}, and he left it all behind and went back to his brother. I'm his son.|不去。當年曹公贈家父黃金，又封他為侯，{who}，他都留下，回去找他的兄長。我是他兒子。",
      "No. I should have to remember every day that I'd broken my word, {who}. I don't think that I could carry that, and a sword as well.|不去。往後日日都得記着，我是個食言的人，{who}。又要背着這個，又要提刀，我背不動。",
      "@vslord:sunjian/sunquan,with:guanyu,year>=219 No. Your lord's family once asked for my sister in marriage, {who}, and my father shouted at the envoy. I'm answering you more politely.|不去。孫家曾來為世子求娶舍妹，{who}，家父把來使罵了回去。我已經答得比他客氣多了。",
    ],
    spyTrap: ["Please don't run, {who}. I know why you're here, and I should have to chase you. I'm rather fast, and it would embarrass us both.|請別跑，{who}。你為何而來，我都曉得了。你一跑，我就得追，我跑得又不慢，彼此都難為情。"],
    spyCaught: ["I could have got away. But I stopped to say thank you for the tea, and then the guards came. Father always said good manners cost something.|本來走得脫的。偏我又停下來道了聲謝，謝人家的茶，衛士便到了。唉，怪我自己。"],
    spyCell: [
      "Must you write to my father that I'm your prisoner, {lord}? ...No, please do. It's worse for him not to know where I am.|{lord}，我被擒的事，非得寫信告訴家父麼？……不，還是寫吧。不知我在哪裡，他更難受。",
      "@vslord:caocao,year>=201 You gave my father a new robe once, Lord Cao, and he wore his old one on top of it. ...I only thought of it because it's cold in this cell.|曹公送過家父一領新袍，家父偏把舊袍罩在外頭。……沒什麼，只是這牢裡有些冷，我便想起來了。",
    ],
    spyLetter: ["{lord}: I've left you. I came to your door to say so, and I hadn't the courage to knock. The horses are fed. Forgive me. Guan Ping.|{lord}：我走了。本想當面說的，走到門前，又不敢敲。馬都餵過了。對不住。關平頓首。"],
  },

  // ───────── He leaves the postern on the latch ─────────
  zhaoyun: {
    spyGo: [
      "I'll go to {who}, my lord. Please leave the side gate unlocked until dawn. I've brought people home by worse roads than that one.|{who}那裡，末將去。主公，請把便門留到天亮。比這更難走的路，末將也帶人回來過。",
      "@lord:zhugeliang,year>=225 Let the old man go to {who}, Chancellor. I'm over sixty, I know, but my horse can find his way home from anywhere by now.|丞相，{who}那裡，讓老夫去吧。老夫是上了年紀，可這匹馬，如今無論在哪裡，都認得回家的路。",
    ],
    spyAsk: [
      "I'm Zhao Yun, {who}. I rode past your sentries four times tonight, and nobody stopped me. This place isn't safe for you. May we talk?|{who}，我是趙子龍。今夜我從貴軍哨前過了四趟，沒有一個人攔。你待在這裡，不穩當。可以談談麼？",
      "@vslord:yuanshao,!vs:yuanshao I served Yuan Shao myself, {who}, when I was young. He took no care of the people, and I left him. I came to ask whether you're content.|袁紹，我年少時也投過，{who}。他心裡沒有百姓，我便走了。今夜來，是想問你一句：你待得安心麼？",
      "@vslord:gongsunzan,!vs:gongsunzan I rode with Gongsun Zan's white horses too, {who}. They're fine horses. But he only ever thought of beating Yuan Shao, never of the people.|{who}，公孫瓚的白馬義從，我也曾在列。馬都是好馬。只是他一心要勝袁紹，從沒想過百姓。你看呢？",
      "@vs:jiangwei,year>=228 I'm past seventy, Jiang Wei, and you beat me back with your spear. I was never so pleased. I came to ask you to fight on our side.|伯約，老夫年過七十，竟被你一桿槍殺退。老夫不惱，反倒高興。今夜來，是想請你到我們這邊來。",
      "@lord:liubei,vslord:hanxuan,!vs:hanxuan We paid the farmers for every bowl of rice when we marched into your land, {who}. Has Han Xuan ever done that? Then let us talk.|我軍入境，吃百姓一碗飯，便付一碗飯的錢。{who}，韓玄可曾這樣做過？若不曾，咱們談談。",
      "@vs:zhangfei,year>=208 You told everyone once that I had changed sides, Yide, and I hadn't. Tonight it's I who ask you to change yours. I know how it sounds.|翼德，當年你逢人便說，趙雲投了別家。那回並沒有。今夜倒是我來勸你換一家。我知道，這話聽着古怪。",
    ],
    spyHear: [
      "You're out of breath, {who}. Sit down. Nobody will come in while I'm here. I don't promise to say yes, but I'll hear all of it.|{who}喘成這樣，先坐。有我在，沒人進得來。答不答應，我不敢說，話我一定聽完。",
      "@vslord:liubei,year>=192 When Liu Bei and I parted, {who}, he wept, and held on to my sleeve. I've been expecting him to send for me ever since. What does he say?|當年與玄德公分別，他拉着我的手落淚。{who}，自那日起，我總覺得他會遣人來找我。他怎麼說？",
      "@vslord:caocao,year>=209 At Changban, Cao Cao ordered his men to take me alive, {who}. Now he sends you, all alone, with good manners. What does he want with me?|當年長坂坡上，曹公下令要活捉我。{who}，今夜他只派你一人，還這般客氣。他究竟要我做什麼？",
    ],
    spyPitch: [
      "Think of the day when you first picked up a weapon, {who}. You wanted to protect somebody. Can you still do that here? If not, come with me.|{who}，想想你頭一回拿起兵器的那日，你是想護着什麼人的。在這裡，你還護得了他麼？若不能，跟我走。",
      "@lord:liubei I left two lords before I found the right one, {who}. It isn't treason to go on looking. It's only tiring. You can stop looking now.|我離開過兩位主公，才尋着對的那一位，{who}。接着尋，算不得背叛，只是累人。你如今不必再尋了。",
      "@virtue The first thing my lord will ask is how many you've brought with you, {who}. He won't mean soldiers. He'll mean your family. Bring them.|我家主公見了你，頭一句必問：帶了多少人來？{who}，他問的不是兵，是你的家小。都帶上，一起走。",
      "@fall Your lord has one town left, {who}, and you have four hundred men who'd die for you. Don't let them do it here for nothing. Bring them away.|只剩一座城了，{who}，你手下還有四百弟兄，肯替你送命。別教他們白白死在這裡。帶他們走吧。",
    ],
    spyJoin: [
      "I don't change sides without a reason, {who}. I've had this one for a long time, and nobody to tell it to. I'll come. After you.|好，我跟你走。{who}，趙雲從不無故撥轉馬頭。這個緣故存在心裡很久了，只是無人可說。請。",
      "@vslord:liubei,year>=192 Yes. When I last parted from Liu Bei, {who}, he wept, and I told him that we'd meet again. I've kept him waiting for years. Let's go.|好。當年與玄德公分別，他落了淚，我說後會有期。{who}，我教他等了這許多年。走吧。",
      "@lord:dongzhuo/lubu Yes. I told myself that I was guarding the people here, {who}, and not my lord. But I was only guarding him from them. I'll come.|好。我總對自己說，守的是這裡的百姓，不是主公。{who}，如今才明白，我是在替他防着百姓。我跟你走。",
    ],
    spyNo: [
      "No. But I'll walk with you past our last sentries, {who}, so that nobody shoots at you. After that, I never saw you.|不去。不過我送你出最外頭那道哨，{who}，免得有人放箭。過了那裡，便當我沒見過你。",
      "No. Some of these men left their farms to follow me, {who}, and I told them whom we were fighting for. I can't tell them now that I lied.|不去。這些弟兄丟下田地跟我來，{who}，為誰而戰，我早對他們說過。如今怎能說，那話不算數了？",
      "@lord:liubei,year>=208 No. I once carried my lord's baby son through a whole army, inside my coat, {who}. I'm not a hired sword. I'm one of the family.|不去。我曾把主公的幼子揣在懷裡，殺透重圍。{who}，我不是領餉賣命的人。在這裡，我是自家人。",
      "@vslord:caocao No. Cao Cao is very kind to people whom he hasn't won yet, {who}. I've seen how he treats them afterwards. Thank him for me.|不去。曹公待他還沒得到的人，極好，{who}。得到之後如何，我也見過。替我謝過他。",
    ],
    spyTrap: [
      "Stay there, {who}. I can't let you leave, but nobody will hurt you. Is there someone outside with your horse? Let him come in and eat.|{who}請留步。我不能放你走，可也沒人會傷你。外頭可有人替你牽馬？叫他也進來吃口熱的。",
      "@vslord:yuanshao I served Yuan Shao once, {who}. Each of his advisers gave you different orders, didn't he? I'm sorry for you. But you're our prisoner now.|袁紹那裡，我待過。{who}臨行時，謀士們一人一樣吩咐，是不是？真難為你了。只是如今，你走不脫了。",
    ],
    spyCaught: ["There are nine of you, and I could fight my way out. But somebody would be killed who's only doing his duty. Here's my sword.|你們九個人，我衝得出去。……罷了。各位不過是當差，為這個送命，不值。劍給你們。"],
    spyCell: [
      "I came alone, {lord}, and nobody here helped me. The officer I spoke to said nothing disloyal. Punish me, if you must, and nobody else.|趙雲獨自前來，這裡沒有人幫過我，{lord}。我去見的那位，也沒說過半句不忠的話。要罰，罰我一人。",
      "@vslord:caocao,year>=209 You once ordered a whole army to take me alive, Lord Cao. Well, now you've done it. It has taken you a few years. What did you want me for?|當年曹公下令全軍，要活捉趙雲。如今總算捉到了，只是遲了幾年。敢問一句，究竟要我做什麼？",
    ],
    spyLetter: ["{lord}: I've left you, for I no longer believe in this war. My pay is with the quartermaster. Give it to the soldiers' widows. Zhao Yun.|{lord}：我走了。這場仗，我不再信它是對的。餉銀存在軍需處，請分給陣亡弟兄的家小。趙雲。"],
    allyGo: ["I'm no speaker, my lord. I'll tell {who} exactly what we promise to do. But then we shall have to do it, every word.|末將不善言辭，主公。我們許下什麼，末將便對{who}照實說什麼。只是說了，往後樣樣都得做到。"],
    allyAsk: [
      "I'm a soldier, {who}, so I'll be plain. Our men are tired of dying on that border, and so are yours. My lord wants an alliance.|我是個當兵的，{who}，有話直說。為了那道邊界，我們的人死夠了，你們的也是。我家主公想與你結盟。",
      "@vs:yuanshao I served in your camp for some months when I was young, Lord Yuan. You never gave me one thing to do. I've come to offer you an alliance.|袁公，趙雲年少時，在貴營待過數月，一件差使也沒領着。公想必不記得了。今日來，是來議盟的。",
      "@vs:caocao,year>=209 You sent a man to ask my name at Changban, Lord Cao, and I was too busy to talk. I'm Zhao Yun. I've come about an alliance.|長坂坡上，曹公遣人問我姓名，那日實在抽不出工夫多說。在下趙雲，今日是來議盟的。",
      "@vs:liubei,!lord:liubei,year>=192 You held my sleeve and wept when we parted, Lord Xuande. I've come back, but for another lord. He asks you for an alliance.|當年分別，玄德公拉着我的衣袖落淚。如今我來了，卻是替別家來的。我家主公想與玄德公結盟。",
    ],
    allyPitch: [
      "I won't boast about my lord, {who}. But when he gives an order, I never have to explain it to my men. They can see why. You can trust him.|我不在{who}面前誇耀主公。只說一句：他下的令，我從來不必替他向弟兄們解釋。這樣的人，你信得過。",
      "@near Your sentries know ours by name, {who}. When they're ordered to shoot, both sides aim at the sky. The men have made peace already.|{who}的哨兵，叫得出我軍哨兵的名字。奉令放箭時，兩邊都往天上射。下頭的人，早就講和了。",
      "@foe {foe} will attack whichever of us stands alone, {who}, and by night. It's what I should do myself. So let neither of us stand alone.|{foe}若來，必先打落單的那一家，{who}，而且必在夜裡。換了我也會這樣打。所以，誰也別落單。",
    ],
    allyFor: [
      "Sign it, my lord. After our last battle, {who}'s men buried our dead beside their own. I'd trust people who do that.|簽了罷，主公。上回打完仗，{who}的兵把我軍亡者與自家的葬在一處。這樣的人，信得過。",
      "@vslord:liubei,!lord:liubei,year>=192 Sign it, my lord. I rode with Liu Bei for a season. When the wells were low, he drank last, after the horses. I'd trust him.|簽了罷，主公。末將與劉玄德同行過一季。井水不夠時，他讓馬先喝，自己最後。這人信得過。",
    ],
    allyAgainst: [
      "Don't sign it, my lord, if you only want time to rest. Our men will make friends with {who}'s men, and then you'll order them to fight.|若只想歇口氣，主公，不如不簽。弟兄們同{who}的兵交上了朋友，到時又要動手，教他們如何下得去？",
      "@vslord:dongzhuo,year>=190 Don't sign it, my lord. I once rode through a village after Dong Zhuo's men had been there. I'd rather hold that border by myself.|別簽，主公。末將曾路過一處村子，董卓的兵剛走。……那道邊界交給末將，一人去守也罷。",
    ],
  },

  // ───────── They gave him a cushion ─────────
  huangzhong: {
    spyGo: [
      "Night work, my lord? At my age I'm up four times before dawn as it is. I may as well call on {who} while I'm about it.|夜裡辦差？主公，老夫這年紀，一夜本就要起來四回。順道去會會{who}便是。",
      "@with:zhugeliang,!lord:zhugeliang Zhuge Liang says that I'm too old to go to {who}. He says that whenever he wants a thing done by morning. Where's my bow?|孔明說老夫太老，去不得{who}那裡。他每回這麼激老夫，都是要老夫天亮前辦妥。弓呢？",
    ],
    spyAsk: [
      "Don't get up for an old man, {who}. ...No, do get up. Your chair's on my foot. I climbed a wall to talk to you, and that hurt less.|見了老人家，不必起身，{who}。……不，還是起來吧，椅子壓着老夫的腳了。翻牆來見你，都沒這麼疼。",
      "@vs:weiyan,year>=209 You cut my ropes at Changsha, Wei Yan, when the axe was over my neck. I've come to do as much for you. Get out of this place with me.|文長！當年在長沙，刀都架在老夫脖子上了，是你衝上來砍斷繩索。這份情，老夫今夜來還。跟我離開這裡！",
      "@vs:guanyu,year>=209 We each spared the other's life once, General Guan. So I thought that you might not kill me for knocking at your door. May I come in?|關將軍，你我陣前各饒過對方一回。所以老夫想，今夜來敲這扇門，你總不至於殺了老夫。可以進來麼？",
      "@vs:zhaoyun,year>=219 You cut your way through an army to save me at the Han River, Zilong. Tonight I've come to save you. It was only one wall, thank heaven.|子龍，漢水邊上，你殺透重圍把老夫救出來。今夜換老夫來救你。好在只有一道牆，不是一支大軍。",
      "@vs:zhanghe,year>=218 You asked me in front of two armies if I wasn't ashamed to fight at my age, Zhang He. I've thought it over. No. Now, to business.|張儁乂，當日陣前，你問老夫這把年紀還上陣，羞也不羞。老夫回去想過了，不羞。好，說正事。",
    ],
    spyHear: [
      "Speak up, {who}! ...No, don't, they'll hear you. Come round to this side, and say it into my good ear. What have you come for?|大聲些，{who}！……不，別大聲，有人聽見。坐到這邊來，這隻耳朵還好使。說吧，你來做什麼？",
      "@vslord:liubei Liu Bei sent you, {who}? The one who weeps? A man who weeps so easily is either very false or very tired. Which is it?|是劉玄德派你來的，{who}？那位愛落淚的？動不動便落淚的人，不是極假，便是極累。他是哪一種？",
      "@there:guanyu,!vs:guanyu,year>=209 Guan Yu's on your side, {who}. My horse fell in front of him once, and he let me get up. Is he well? ...Good. Now, what is it?|關雲長在你們那邊，{who}。當年老夫落馬，他不肯趁勢下手，叫老夫換馬再戰。他可好？……那就好。說。",
    ],
    spyPitch: [
      "I was past sixty before anybody asked me what I could do, {who}. Don't wait as long as I did. My lord's asking you now.|老夫等到六十開外，才有人來問老夫能做什麼。{who}，你可別學老夫這樣等。我家主公，如今就在問你。",
      "@unhappy First they stop asking you to the hunt, {who}, and then to the council. I know. Next they give you a cushion for your back. Come away.|先是打獵不叫你，再是議事不叫你，{who}，老夫都經過。接下來便要送你靠墊，教你回家養腰了。快走罷。",
      "@gold You could buy a farm with this gold, {who}, and sit in the sun. I tried it once, and I was bored by noon. Come and work instead.|這些金子，夠你買座莊子曬太陽了，{who}。老夫試過，坐到晌午就悶了。金子收下，人來做事，那才有趣。",
      "@great They told my lord that I was too old, {who}. He said, too old to do what? Nobody could answer him. Come and serve somebody like that.|旁人對我家主公說，老夫太老了。{who}，他問：老到不能做什麼？沒人答得上。這樣的主公，你不想見見？",
    ],
    spyJoin: [
      "Yes. Last week they gave me a cushion, {who}, for my back. A cushion! ...Fetch my bow. I'm coming with you.|好。前幾日，他們送了老夫一個靠墊，{who}，說是養腰。靠墊！……取弓來。老夫跟你走。",
      "@vslord:liubei,year>=209 Yes. I once shut my door on Liu Bei and said I was ill, {who}, and he came to my house himself. Give me your arm down these steps.|好。當年老夫稱病閉門，劉玄德親自登門來請。{who}，這樣的人，老夫願意跟。來，扶老夫下樓。",
      "@vslord:caocao,year>=207 Yes. Cao Cao once wrote about an old horse in its stable, {who}, still dreaming of a gallop. I thought, that's me! I'll go to him.|去！「老驥伏櫪，志在千里」，是曹公寫的吧，{who}？有人唸給老夫聽，老夫心想：這說的不就是我麼！",
    ],
    spyNo: [
      "No. I've shot at people from this wall, {who}, and been shot at, for so long that I've grown fond of it. Go home, and mind the stairs.|不去。老夫在這牆上射過人，也挨過箭，{who}，日子久了，牆也處出交情來。你回去罷，下樓當心。",
      "No. An old horse can find his way home in the dark, {who}, and this is my home. I'm too old to learn another stable. Good night.|不去。都說老馬識途，{who}，老馬識的，是回自家馬廄的路。這裡便是老夫的家。請回吧。",
      "@lord:liubei,year>=219 No. My lord named me one of his five Tiger Generals, {who}, at my age, beside Guan Yu himself. I'll die before I leave him.|不去。主公封老夫為五虎大將，與關雲長同列，{who}，也不嫌老夫這把年紀。老夫這條命，便是他的了。",
    ],
    spyTrap: [
      "Old men don't sleep, {who}. You ought to have asked somebody before you came. Don't move. I can still hit that lantern in your hand.|上了年紀的人睡不着，{who}。來之前，也不打聽打聽。別動。你手上那盞燈籠，老夫一箭還射得中。",
      "@vslord:liubei They say that Liu Bei's soldiers won't steal so much as a chicken, {who}. Nobody told me that they steal officers! You're caught.|聽說劉玄德的兵，連隻雞都不偷，{who}。可沒人告訴老夫，他們偷將領！你給拿住了，坐下。",
    ],
    spyCaught: ["Don't hold me up! I can stand! You only caught me because my knee gave way on your wretched stairs. Mend them!|不必攙！老夫站得住！要不是你們那樓梯教老夫閃了膝蓋，你們哪裡捉得住我？趕緊修修！"],
    spyCell: [
      "You've tied me up, {lord}, at my age? Good! Most people only ask me to promise not to run away. I find that insulting.|這把年紀，{lord}還肯綁老夫？好！旁人多半只叫老夫答應不跑。那才是瞧不起人。",
      "@vslord:caocao,year>=219 I killed your general Xiahou Yuan at Mount Dingjun, Lord Cao, and you've caught me at last. Do you want to hear how I did it?|定軍山上，斬夏侯淵的便是老夫。曹公，你總算捉到我了。想不想聽聽，那一仗老夫是怎麼打的？",
    ],
    spyLetter: ["{lord}: I've gone to somebody who wants me to fight. Please give that cushion to an old man. I couldn't find one here. Huang Zhong.|{lord}：老夫走了，有人請老夫去打仗。那個靠墊，留給老人家用吧。這裡，老夫沒瞧見有老人家。黃忠。"],
    allyAsk: [
      "I've often fought beside men who were shooting at me the day before, {who}. It isn't so hard. My lord wants an alliance with you.|昨日還在對射，今日便並肩，這種事老夫經過多回，{who}，不難的。我家主公想與你結盟。",
      "@vs:liubei,!lord:liubei,year>=209 You once came to my door yourself, Lord Liu, and asked me to serve you. Now I've come to yours, to ask for an alliance. Is there a chair?|當年玄德公親自到老夫門上來請。今日換老夫登門，來求盟了。玄德公，可有椅子？",
    ],
    allyPitch: ["I've time for one more war, {who}, perhaps, and I'd rather that it wasn't against you. You keep such a good table. Sign, and let's eat.|剩下的日子，老夫怕只夠再打一場大仗，{who}。但願不是同你打，你家飯菜實在不錯。簽了罷，咱們吃飯。"],
  },

  // ───────── Give her the heavier bag ─────────
  xingcai: {
    spyGo: [
      "I'll leave my shield with you, my lord. {who} won't listen if I look ready for a fight. Please keep it somewhere dry.|盾就留在這裡，主公。我若像是來打架的，{who}便不肯聽了。請放在乾爽的地方。",
      "@with:zhangfei If I'm not back from {who} in three days, please ask somebody to sit with my father. He won't say that he's worried. He'll break things.|我去見{who}。三日未歸，請找個人陪着家父。他不會說擔心，他只會摔東西。",
    ],
    spyAsk: [
      "Nobody followed me, {who}. I looked twice. I want to say something to you, and then I want you to think about it. That's all.|{who}，後頭沒有人跟來，我看過兩回。我想說幾句話，說完，請你想一想。就這樣。",
      "@vs:zhangfei Father, it's me. I've come to take you home. ...Sit down. No, you sit. First tell me how many jars you've had tonight.|父親，是我。我來接您回去。……坐下。不，您坐着。先告訴我，今夜喝了幾罈？",
      "@vs:guanping You've left your window open again, Guan Ping. Any enemy could climb in. One just has. I've come to ask you to leave with me.|關平，你窗子又沒關。哪個敵人都爬得進來。眼前便有一個。我是來找你一起走的。",
      "@vs:zhaoyun You let me hold your spear when I was small, General Zhao, and stood behind me so that I shouldn't fall. Tonight I've come to help you.|小時候，趙將軍讓我握您的槍，自己站在後頭，怕我跌倒。今夜，換我來扶您一把。",
    ],
    spyHear: [
      "Keep both hands on the table, {who}, where I can see them. Thank you. Now you can tell me why you're here. I'll stand by the door.|兩手放在桌上，{who}，讓我看得見。多謝。現在可以說了，你為何而來？我站門邊聽。",
      "@there:zhangfei,!vs:zhangfei My father's on your side, {who}. Is anybody counting how much he drinks? ...Tell me that first. Then you can say what you came for.|家父在你們那邊，{who}。他喝了多少，可有人替他數着？……先告訴我這個，再說你的來意。",
    ],
    spyPitch: [
      "Whom do you protect here, {who}? I ask everybody that. If you have to think about it, you're in the wrong place. Come with me.|你在這裡，護着的是誰，{who}？這話我逢人便問。要想一想才答得出，那便是待錯了地方。跟我走。",
      "@unhappy You're in your own house, {who}, and you sit with your back to the wall. You're afraid of your own side. Nobody should live like that.|這是你自己家，{who}，你卻背靠着牆坐。你怕的是自己人。人不該這樣過日子。",
      "@mate {friend} is on our side, {who}, and fights with nobody at the left hand. I've watched. It's your place, and it's been kept for you.|{friend}在我們這邊，{who}，上陣時左邊總空着一塊，沒人補上。我看過了，那是留給你的。",
      "@with:zhangfei My father will hit you on the back to say welcome, {who}, and it hurts. But he only does it to people whom he'd die for. Come with me.|家父見了你，必在你背上拍一掌，{who}，挺疼的。可他只拍那些他肯拿命去護的人。跟我走。",
    ],
    spyJoin: [
      "Yes. I've made up my mind. Is that all you've brought, {who}? Then give me the heavier bag, and let's go.|好，我去。{who}，你就帶了這些？重的那個袋子給我，走吧。",
      "@there:zhangfei Yes. If my father's over there without me, {who}, then nobody's walking him home at night. I'll come. Is it far?|好，我去。家父在那邊，我又不在，{who}，那他喝醉了，便沒人扶他回去。……路遠麼？",
    ],
    spyNo: [
      "No. When I put down my shield, somebody behind me gets hurt, {who}. I decide most things that way. I've decided this.|不去。我的盾一放下，身後便有人受傷，{who}。凡事我都這麼想。這件事，也想好了。",
      "No. There are fourteen people asleep along this passage, {who}, and I look after them. You're standing too close to them. Please go.|不去。這條廊上睡着十四個人，{who}，都歸我看顧。你站得離他們太近了。請回。",
      "@with:zhangfei No. If I went, I should have to tell my father, {who}, and I'd make you come with me when I did. ...I thought not. Good night.|不去。要走，我得先去告訴家父，{who}，還要請你一同在場。……我想你也不敢。請回吧。",
      "@vslord:lubu No. My father shouts Lu Bu's name in his sleep, {who}, and then he hits the wall. I know who mends the wall. I'm not going to him.|不去。家父夢裡都喊着呂布的名字，{who}，喊完便捶牆。牆是我補的。這個人，我不去投。",
    ],
    spyTrap: ["That's far enough, {who}. The only way out is past me, and nobody has ever got past me yet. Please put your hands on the table.|到此為止，{who}。要出去，只有從我這裡過，至今還沒人過得去。請把手放在桌上。"],
    spyCaught: ["All right, you've caught me. I'll walk. You needn't push. People have tried pushing me before, and it doesn't work.|好，算你們捉住我了。我自己走，不必推。從前也有人推過我，推不動的。"],
    spyCell: [
      "Nobody let me in, {lord}, so don't blame your servants. I broke the bolt on the garden door to get to your officer. I'll pay for it.|沒有人替我開門，{lord}不必責罰下人。園門的門閂是我弄斷的，為了進來見你的將官。我賠。",
      "@vslord:caocao,year>=209 Yes, I'm Zhang Fei's daughter, Lord Cao. No, I'm not going to shout. You can tell your guards to take their hands off their ears.|不錯，張飛是我父親，曹公。放心，我不喊。叫各位把捂着耳朵的手放下吧。",
    ],
    spyLetter: ["{lord}: I've left you. I asked for warm cloaks for the night watch three times, and nobody heard me. Please give them some. Zhang Xingcai.|{lord}：我走了。守夜的弟兄缺斗篷，我說過三回，沒人聽見。請給他們吧。張星彩。"],
  },

  // ───────── He has a page on everyone ─────────
  fazheng: {
    spyGo: ["I write down what everyone has done to everyone else, my lord. I have a full page on {who}, and I know what they want. I shall offer it.|誰對誰做過什麼，我都有帳，主公。{who}那一頁，記得滿滿的，想要什麼，我也清楚。我便拿這個去勸。"],
    spyAsk: [
      "Years ago a poor student was left standing in the rain, {who}, and you let him in. You've forgotten it. I haven't. May I repay you?|多年前，有個窮書生站在雨裡，沒人理睬，是{who}替他開了門。你忘了，我沒忘。今夜特來還這份情。",
      "@vs:zhugeliang,year>=215 People complained of me once, Kongming, because I punished my old enemies. You spoke up for me. I repay kindness too. I've come to do it.|孔明，當年有人告我睚眥必報，是你替我說了話。仇我報，恩我也報。今夜，便是來報這份恩的。",
      "@vs:machao,year>=214 You left a bad lord once before, General Ma, and rode off by night to find a better. I wrote down the date. I think it's time for another.|馬將軍，你從前也曾連夜離開一位庸主，另投明主。日子我這裡記着。依我看，如今又到時候了。",
      "@vs:huangzhong,year>=219 At Mount Dingjun I raised a red flag, General Huang, and you came down like a landslide. I've no flag tonight. I came to ask you to join me.|老將軍，定軍山上，我舉起紅旗，你便如山崩一般殺下去。今夜我沒帶旗，只帶了一句話：到我們這邊來。",
      "@vs:jiaxu I keep a page on everyone, Master Jia, and yours is empty. Nobody can say what you've done, or why. I'd like to work beside such a man.|人人在我帳上都有一頁，賈先生，獨你那頁是空白的。誰也說不出你做過什麼。這樣的人，我很想與他共事。",
      "@vslord:lubu/dongzhuo I've written down all that your lord has done, {who}. It fills a book, and there's not one good deed in it. I'd be sorry to add your name.|你家主公做過的事，我都記下了，{who}。厚厚一本，沒有一件是好的。若再添上你的名字，我會覺得可惜。",
    ],
    spyHear: [
      "Does anybody else know that you're here, {who}? No? Good. Sit down. And tell me why your lord wants me. Few people ever have.|還有誰知道你來，{who}？……沒有？好，坐。你家主公為什麼看中我，先說明白。看得中我的人，可不多。",
      "@vslord:liubei,year>=211 The first time I met Liu Bei, {who}, I was only a messenger, and he stood up to greet me. Nobody had ever done that. What does he want?|頭一回見劉玄德，{who}，我不過是替人送信的，他竟起身相迎。從沒人為我起身。他要我做什麼？",
      "@vslord:caocao,year>=219 I made the plan that beat Cao Cao at Hanzhong, {who}, and I hear that he asked who had thought of it. Now he knows. What does he offer?|漢中那一仗，計是我出的，{who}。聽說曹公輸了，頭一句便問是誰的主意。如今他曉得了。他出什麼價？",
      "@vs:zhugeliang You, Kongming? You've always thought me too hard on people. If you've come to me at midnight, then you must need somebody hard. Go on.|孔明？你向來嫌我手段太狠。半夜來找我，想必是非用狠人不可了。說罷。",
    ],
    spyPitch: [
      "My lord never forgets a friend who came to him early, {who}. I keep the list. Come tonight, and I'll write your name at the top of it.|雪中送炭的朋友，我家主公從不會忘，{who}。名冊在我手裡。你今夜便來，我把你的名字寫在頭一行。",
      "@grudge I know what {their} did to you, {who}. I know the day, and the room, and who was laughing. Come over to us, and make them sorry for it.|{their}待你如何，我都知道，{who}。哪一日，在哪間屋，誰在旁邊笑。到我們這邊，教他們後悔。",
      "@debt You owe my lord your life, {who}. He's too kind to say so, and that's why he sent me. I'm not so kind. Come and pay him.|你欠我家主公一條命，{who}。他心軟，這話說不出口，所以才派我來。我心不軟。該還了。",
      "@unhappy They only ask what you think when the meeting's over, {who}, and everyone is looking for his shoes. With us you'd be asked first. Come.|議事總要等到散場，人人都在找鞋了，才想起來問你，{who}。到我們那邊，頭一個便問你。來罷。",
      "@lord:liubei My lord is so kind that he can't bear to hurt anybody, {who}. So all the hard work comes to me. I need help, and I've chosen you.|我家主公心軟，狠事他下不了手，{who}，全落在我頭上。我一個人忙不過來，想找個幫手，便想到了你。",
    ],
    spyJoin: [
      "Yes, I'll come. But I must stop at one house on the way, {who}. No, it isn't revenge. I owe my washerwoman four coppers.|好，我跟你走。只是臨走要先去一戶人家，{who}。放心，不是報仇。我還欠洗衣婦四文錢。",
      "@year>=211 Yes. I left one weak lord for a good one before, {who}. The first letter is hard to write. After that, it's only packing.|好。離開庸主，另尋明主，這事我做過一回，{who}。難的是頭一封信。往後，不過收拾行李。",
      "@vslord:liubei,year>=211 Yes. Liu Bei once asked me a question, {who}, and listened until I'd finished the answer. You don't know how rare that is. I'll come.|好。劉玄德問過我一件事，{who}，然後把我的答話從頭聽到尾。你不知道，這有多難得。我去。",
      "@vslord:caocao,year>=219 Yes. Cao Cao said that he had every clever man in the realm but one, {who}. I looked into it. He meant me. I'd hate to spoil his set.|好。曹公說，天下的能人他都收盡了，獨缺一位，{who}。我查過，缺的就是我。那便替他湊齊罷。",
    ],
    spyNo: [
      "No. I'm tempted, {who}, but a dozen people in this town have insulted me, and I haven't paid them back yet. I can't do it from outside.|不去。動心是動心，{who}。可這城裡，還有十幾個得罪過我的人，我沒一一報完。出了城，便報不成了。",
      "No. Somebody here was kind to me when it was dangerous to be kind, {who}. I always pay such debts, and I've only paid half of this one.|不去。這裡有個人，在我落難時幫過我，{who}，那時幫我是要擔干係的。恩我必報，這一件，才報了一半。",
      "@lord:liubei,year>=219 No. When my lord wouldn't leave a battle, {who}, I stood in front of him, among the arrows. He left at once, to save me. I stay with him.|不去。當日箭如雨下，主公不肯退，我便擋到他身前，{who}。他怕傷了我，立刻退了。這樣的人，我不負。",
      "@with:zhugeliang,!lord:zhugeliang No. When I'm too cruel, {who}, Zhuge Liang doesn't scold me. He only looks at me. I need somebody to look at me like that.|不去。我手段太狠時，{who}，孔明從不罵我，只是看着我。沒有人這樣看着我，我怕自己收不住手。",
    ],
    spyTrap: [
      "Do finish what you were saying, {who}. I've written down every word, with your name at the top. The guards will wait until you've done.|{who}請把話說完。方才那些，我一字不漏都記下了，姓名寫在頭一行。衛士們等你說完，再動手。",
      "@vslord:caocao Cao Cao's spies always begin by offering gold, {who}, and you never spoke of any. Is he so short of money? That's worth knowing. Guards!|曹公的細作，向來先說金子，{who}，你卻一字不提。他手頭已緊到這般了？多謝相告。來人，拿下！",
    ],
    spyCaught: ["I've made eight mistakes this year, and written down each one, so as not to make it again. This is the ninth. May I have a brush?|今年我錯了八回，回回都記下，免得再犯。教你們捉住，是第九回。哪位借我一枝筆？"],
    spyCell: [
      "I write down how people treat me, {lord}. So far I have two meals a day, a dry roof, and a rat. Do try to improve the last one.|旁人待我如何，我都記着，{lord}。到今日為止：一日兩餐，屋頂不漏，老鼠一隻。末一項，還請改一改。",
      "@vslord:liubei,year>=211 You once stood up to greet me, Lord Liu, when I was a nobody. Please stay in your seat today. I came to steal one of your officers.|當年我不過是個送信的，玄德公竟起身相迎。今日請坐着罷。我是來挖你的人的，當不起。",
    ],
    spyLetter: ["{lord}: I've left you. You did me nine wrongs, and I had meant to repay them all. I find that I don't want to. Goodbye. Fa Zheng.|{lord}：我走了。你虧待過我九回，帳上記着，本想一一奉還。臨走一想，算了。就此別過。法正。"],
    allyGo: ["I'll find out first whom {who} owes money to, my lord. A lord who's in debt is always glad of a friend, and signs quickly.|去見{who}，開口之前，我先打聽他欠着誰的，主公。欠着債的人最想交朋友，落筆也最快。"],
    allyAsk: [
      "I've read every letter that our houses ever sent each other, {who}. We've wronged you as often as you've wronged us. So let's be friends.|兩家歷來的書信，我全翻過，{who}。你們虧欠我們的，我們虧欠你們的，一樣多。不如一筆勾銷，結個盟。",
      "You kept me waiting for two hours, {who}, so I talked to your servants. They're worried about the war. That's why I bring you an alliance.|{who}讓我等了兩個時辰，我便同府上的下人聊了聊。他們個個怕打仗。我帶來的，正是一紙盟約。",
      "@vs:liubei,!lord:liubei,year>=211 The last lord who sent me to you was weak, Lord Liu, and I told you so. This one isn't. He wants an alliance, and I advise you to take it.|上回差我來見玄德公的，是位庸主，我當時便直說了。這回這一位不是。他想與玄德公結盟，我也勸你應下。",
      "@vs:yuanshao I made a list of all the good advice that you've been given, Lord Yuan, and of what you took. The second list is short. Take this advice.|旁人給袁公獻過的良策，我列了一份，長得很。袁公採納過的，也列了一份，短得很。今日這一條，請採納。",
    ],
    allyPitch: [
      "My lord forgets every injury, {who}, and I remember them all. Whoever hurts you will have to deal with us both. Wouldn't that be useful?|我家主公從不記仇，{who}，我卻件件記得。日後誰傷了你，得同我們兩個算帳。你說，合用不合用？",
      "@foe {foe} has wronged you four times, {who}, and us five times. I've brought the list. Let us put them together, and send one army to collect.|{foe}虧欠你四樁，虧欠我們五樁，{who}，單子在此。不如兩家合成一本帳，一道出兵去討。",
      "@gold This gold isn't a present, {who}. I worked out what a war between us would cost. Here's our half of it. I'd sooner give it to you.|這些金子不是禮，{who}。你我兩家若打起來要花多少，我算過，這是我們那一半。與其打掉，不如給你。",
    ],
    allyFor: ["Sign it, my lord. {who} always pays what is owed. It comes late, and with a sour face. But I looked back ten years, and it always came.|簽罷，主公。{who}欠了是還的。還得遲，臉色也難看。可我往前查了十年，筆筆都還了。"],
    allyAgainst: [
      "Don't sign it, my lord. This letter is much too friendly. When people really mean to pay a debt, they don't write you a poem about it.|別簽，主公。這封信寫得太親熱了。真心要還債的人，不會先寫首詩來誇你。",
      "@broke Don't sign it, my lord. I talked to the last ally whom {who} deserted. He was still telling me about it when the candles went out.|別簽，主公。{who}上回背棄的那位盟友，我去打聽過。他從黃昏說到燭盡，還沒說完。",
      "@vslord:lubu,year>=190 Don't sign it, my lord. I have a list of those who trusted Lu Bu. The first is the man whom he called Father. He's dead.|別簽，主公。信過呂布的人，我列了一份名單。頭一個，便是他叫過義父的那位。如今墳上都長草了。",
      "@vslord:liubei,year>=214 Don't sign it, my lord. I once helped to invite Liu Bei into Shu as a guest, and he ended by owning it. I like him. But count your rooms.|別簽，主公。當年請劉玄德入蜀作客的，正是我，後來整個蜀地都姓了劉。我敬重他，可這扇門，開不得。",
    ],
  },

  // ───────── Three plans, and a jar ─────────
  pangtong: {
    spyGo: ["I'll go to {who} as a drunkard, my lord. I shan't need a disguise. And nobody ever searches the wine jar for a letter.|我扮個醉漢去見{who}，主公。連衣裳都不用換。信就藏在酒葫蘆裡，從來沒人搜那個。"],
    spyAsk: [
      "Don't be frightened, {who}. My face always looks like this. I'm Pang Tong, and I've come to talk to you about leaving here. May I sit?|{who}莫怕，我生來便是這副模樣。在下龐統，今夜來，是想勸你離開此地。可容我坐下？",
      "@vs:zhugeliang Kongming! You're thinner, and you still line up your brushes by length. Put the kettle on. I've come to steal you for my side.|孔明！你瘦了，筆還是照長短排。快去燒水。我是來把你偷到我們那邊去的。",
      "@vs:xushu Stop watching the door, Yuanzhi. Our old teacher won't walk in and ask us what we've read. It's only me, and I want you on our side.|元直，別老看着門。水鏡先生不會進來考你我的功課。來的只有我，我是來拉你過去的。",
      "@vslord:caocao,year>=209 I once advised Cao Cao to chain his ships together, {who}, and he thanked me. They burnt very well. Do you want to serve such a man?|我曾勸曹公把戰船鎖在一處，{who}，他還謝了我。後來那些船，燒得好極了。這樣的主公，你還跟他？",
      "@vs:zhangfei,year>=210 You came to shout at me once, Yide, because I drank and did no work. Then you stayed and drank with me. Now I've come for you. Pour.|翼德，當年你來罵我只喝酒不辦事，罵到後來，坐下跟我喝。今夜輪到我上門，是來拉你過去的。倒酒！",
      "@vs:zhouyu,year>=209 I chained up Cao Cao's ships, Gongjin, and you burnt them, and nobody asked me to the feast. I've brought my own cup. Shall we do it again?|公瑾，當年鐵鍊是我獻的，火是你放的，慶功酒卻沒人叫我。今夜我自帶杯子來了。你我再聯手一回，如何？",
    ],
    spyHear: [
      "You came in and didn't stare at my face, {who}. That's either good manners or cunning, and I like both. Have some wine, and tell me.|{who}進門來，竟沒盯着我這張臉瞧。不是有禮，便是有詐，兩樣我都喜歡。先喝一杯，再說來意。",
      "@vslord:liubei,year>=210 When I first went to Liu Bei, {who}, he gave me one tiny county to govern, because he didn't like my face. What will he give me now?|當初我去投劉玄德，{who}，他嫌我貌醜，只給了個小縣教我管。如今，他肯給我什麼？",
      "@vs:zhugeliang You walked here, Kongming, without your little carriage? Then it must be serious. Sit on that jar. No, not that one, it's full.|孔明，你竟沒坐車，自己走來的？那必是大事。坐那罈子上罷。……不，不是那只，那只還滿着。",
      "@vslord:caocao,year>=209 I advised Cao Cao to chain up his ships, {who}, and he lost them all. And he still wants my advice? Either he's forgotten, or he hasn't.|我勸曹公把船鎖在一處，{who}，結果燒得一條不剩。他還肯請教我？他不是忘了，便是一直記着。是哪樣？",
    ],
    spyPitch: [
      "I see three plans for you, {who}. The best is to come tonight. The next best is to come tomorrow. The worst is to think about it.|我替你想了上中下三策，{who}。上策，今夜便跟我走。中策，明日走。下策，再想一想。",
      "@unhappy They show you to their guests, {who}, and say how clever you are, and then they forget you till the next feast. I know. Come away with me.|有客來，他們便請你出來，誇一句高才，誇完就忘，到下回擺酒才又想起，{who}。我也這樣過來的。走罷。",
      "@treasure This is {item}, {who}. But it's only a present. What I'm really offering you is somebody who means to use your brains. Come with me.|這是{item}，{who}，不過是件禮物罷了。我真正要送你的，是一位肯用你這副腦筋的主公。跟我走。",
      "@fall You've one town left, {who}, and there's a ring of enemies round it. I know about rings and chains. There's one gap, and I came in by it.|只剩一座城，外頭又圍成一圈了，{who}。扣環扣鍊，我是行家。如今還有一處缺口，我便是打那裡進來的。",
    ],
    spyJoin: [
      "Yes. They gave me a hundred days' work, {who}, and I finished it in one. There's nothing left to do here but grow handsome. Let's go.|好，我去。他們給我一百日的公文，{who}，我一日便斷完了。留在這裡，除了等自己變好看，再沒事可做。",
      "@there:zhugeliang,!vs:zhugeliang Yes. So Kongming wants me, {who}, and he couldn't be troubled to come himself? I'll go with you, and complain to his face. Bring the wine.|好，我去。孔明請我，{who}，自己倒不肯來？我得跟你過去，當面怪他一場。把酒帶上。",
      "@vs:zhugeliang Yes. You climbed a wall for me, Kongming? In that white robe? I'll tell that story for the rest of my life. Of course I'm coming.|好。孔明，為了我，你竟穿着這身白袍爬牆？這件事，夠我說上一輩子了。我怎能不去？帶路罷。",
      "@vslord:liubei,year>=210 Yes. Liu Bei once sent Zhang Fei to punish me, {who}, and Zhang Fei went home and praised me. I like a house where that can happen.|好。當年劉玄德派張飛來治我的罪，{who}，張飛回去，反把我誇了一通。這樣的人家，我待得住。走。",
    ],
    spyNo: [
      "No. It took people here half a year to stop staring at me, {who}. If I went to your side, I'd have to begin all over again.|不去。這裡的人瞧我瞧了大半年，{who}，總算瞧膩了。到你們那邊，又得教人從頭瞧起。",
      "No. It's a good plan, {who}, but you've come too late. I've made friends with the cook here, and he keeps back the best dishes for me.|不去。計是好計，{who}，只是來遲了。這裡的廚子同我交上了朋友，好菜都替我留着呢。",
      "@lord:liubei,year>=210 No. My lord misjudged me once, because of my face, {who}, and then he begged my pardon. Nobody else ever did. I'll stay with him.|不去。主公從前以貌取人，看輕過我，{who}，後來卻親自向我賠了不是。從來沒人這樣待我。我跟定他了。",
      "@vslord:caocao,year>=209 No. I gave Cao Cao one piece of advice, {who}, and it cost him a whole fleet. I don't think that he can afford another.|不去。我給曹公獻過一計，{who}，那一計，賠掉他滿江的戰船。再來一計，只怕他賠不起了。",
      "@with:zhugeliang,!lord:zhugeliang No. Zhuge Liang and I are always trying to prove which of us is the cleverer, {who}. If I left now, he'd say that he had won.|不去。孔明與我一直在比，究竟誰更聰明，{who}。我這時走了，他準說是他贏了。",
    ],
    spyTrap: ["I bet three jars of wine that a spy would come here tonight, {who}, and you've won them for me. I'd share them, but you'll be in prison.|我拿三罈酒打賭，今夜必有細作來，{who}，是你替我贏的。本該分你一罈，可惜牢裡不許喝酒。拿下。"],
    spyCaught: ["I had a clever way out of here all ready. But the wine was good, and I stayed for one more cup. It serves me right.|脫身的妙計，我早備好了。只怪這裡的酒好，我多留了一杯。活該。"],
    spyCell: [
      "Your officer hadn't said yes to me yet, {lord}. One more cup, and he would have done. I'm very good at this. Wouldn't you like to hire me?|你那部下還沒點頭，{lord}。再喝一杯，就成了。這種事我拿手得很。要不，你把我請了去？",
      "@vslord:caocao,year>=209 I came aboard your ships once, Lord Cao, and told you to chain them together. I notice that this prison has no chains. You've learnt.|曹公的船我上過，還勸你把船都鎖起來。如今坐在曹公的牢裡，竟連一條鐵鍊也沒瞧見。果然長進了。",
    ],
    spyLetter: ["{lord}: I've left you. In a hundred days you asked me two questions, and one of them was about my nose. Pang Tong.|{lord}：我走了。來了一百日，你只問過我兩句話，其中一句，問的還是我的鼻子。龐統。"],
    allyGo: ["I hope that {who} is startled by my face, my lord. People feel ashamed of it afterwards, and then they agree to almost anything.|但願{who}見了我這張臉，先嚇一跳，主公。人嚇過之後，心裡過意不去，條件便好談了。"],
    allyAsk: [
      "If the house next door is on fire, {who}, you don't ask whether you like your neighbour. You take his bucket. We want an alliance.|隔壁着了火，{who}，誰還去想這鄰居討不討喜？先接過他的水桶再說。我們想與你結盟，便是這個道理。",
      "@vs:caocao,year>=209 The last time we met, Lord Cao, I gave you advice about ships. This time it's about an alliance, and nothing will catch fire. I promise.|上回見曹公，我勸的是把船鎖起來。這回勸的是結盟，絕不會着火。我敢擔保。",
      "@vs:yuanshao Your advisers have argued for an hour about whether to let me in, Lord Yuan. Meanwhile, here I am. My lord offers you an alliance.|為了放不放我進門，袁公的謀士爭了半個時辰。他們還在爭，我已經進來了。我家主公想與袁公結盟。",
      "@vs:zhangjiao Great Teacher, they say that your holy water cures everything. Would it do anything for my face? ...No? Then let's talk about an alliance.|大賢良師，聽說你的符水能治百病。我這張臉，可有得治？……沒有？那咱們談談結盟罷。",
    ],
    allyPitch: [
      "Nobody's asking you to love us, {who}. An alliance is only a chain between two boats in bad weather. You can undo it when the storm's over.|又不是結親，{who}，不必你喜歡我們。所謂結盟，不過是風浪大時，兩條船扣在一處。風停了，解開便是。",
      "@foe {foe} would like to fight us one at a time, {who}. It would be so much more convenient. Let's be rude, and both come at once.|{foe}想把你我兩家，一個一個收拾，{who}，那樣他省事得多。咱們偏不教他省事，一起上。",
      "@strong We're a good deal stronger than you, {who}. It would be silly to pretend otherwise. We offer you an open hand. Take it before it closes.|我們比你強得多，{who}，裝作不是，未免可笑。如今我們伸過手來，手還是張開的。趁早握了罷。",
    ],
    allyFor: ["Sign it, my lord. At the worst, we gain a few quiet months. At the best, we gain a friend. And either way, there will be a dinner.|簽罷，主公。往壞裡說，得幾個月太平。往好裡說，得個朋友。不管哪一樣，總有一頓酒喝。"],
    allyAgainst: [
      "Don't sign it, my lord. The offer is very handsome. I've had this face all my life, and I've learnt never to judge by looks.|別簽，主公。這條件，看着體面得很。我頂着這張臉活到今日，學會了一件事：凡事不能光看外表。",
      "@vslord:caocao,year>=209 Don't sign it, my lord. Cao Cao wants to be tied to us, like two ships. I once told him to do that with his own. I know how it ends.|別簽，主公。曹公想與我們綁在一處，好比兩條船。這主意，我當年也勸他用過。後來怎麼樣，天下都看見了。",
    ],
  },

  // ───────── He knows how to get into a town that is looking for him ─────────
  xushu: {
    spyGo: ["In my wild days the law was looking for me, my lord, and I walked in and out of towns all the same. I can get to {who}.|我年少時闖過禍，主公，滿城張榜捉我，我照樣進進出出。要見{who}，不難。"],
    spyAsk: [
      "Would you bolt the door, {who}? I was once a hunted man, and I still like it shut. I've come in secret, to ask you something.|{who}，請把門閂上。在下從前給官府追捕過，至今見不得門開着。今夜悄悄來，是有件事想問你。",
      "@vs:zhugeliang,year>=208 The last time that I recommended you to somebody, Kongming, you were cross with me. I've done it again. Sit down before you're angry.|孔明，上回我把你薦給別人，你惱了我。今夜，我又薦了你一回。先坐下，再惱不遲。",
      "@vslord:caocao,year>=208 Cao Cao got me by a forged letter from my mother, {who}. How did he get you? If it was by a trick, then you owe him nothing. Let's talk.|當年曹公假造家母書信，把我騙了去，{who}。你又是怎麼來的？若也是受騙，便不欠他什麼。咱們談談。",
      "@vs:pangtong,year>=209 At Red Cliffs I knew your secret, Shiyuan, and you told me how to get away from the fire. Tonight I've come to get you away from here.|士元，赤壁那年，我識破你的連環計，你反指了我一條脫身之路。今夜，換我來帶你脫身。",
      "@vs:zhaoyun,year>=208 I told you once how to break into an enemy's ranks, Zilong, and you went without asking me why. I've come to ask you to trust me again.|子龍，當年破那座敵陣，我說怎麼打，你問也不問便去了。今夜，想請你再信我一回。",
    ],
    spyHear: [
      "Is it about my mother, {who}? No? Then I can listen to you calmly. I was tricked once by a letter from her. Go on.|可是家母有事，{who}？……不是？那我便能靜心聽了。從前有人拿家母的信騙過我。請講。",
      "@vslord:caocao,year>=208 If Cao Cao has sent another letter from my mother, {who}, don't take it out. The last one was forged. Tell me what he wants, and I'll judge.|曹公若又託你帶來家母的書信，{who}，不必拿出來了。上回那封，便是假的。他要什麼，你直說罷。",
      "@vslord:liubei,year>=208 When I left Liu Bei, {who}, he rode a long way with me, and wept. I didn't dare to look back, or I'd never have gone. What does he say now?|當年我辭別劉使君，{who}，他送了一程又一程，直落淚。我不敢回頭，一回頭便走不成了。他有什麼話？",
      "@there:zhugeliang,!vs:zhugeliang,year>=208 Kongming's on your side, {who}. The last time we met, he was cross because I'd told somebody where he lived. Has he forgiven me? ...Go on.|孔明在你們那邊，{who}。當年我把他的住處告訴了人，他惱了我一場。如今可消氣了？……請往下說。",
    ],
    spyPitch: [
      "I've run away many times, {who}, and it always felt like running. The day when I went to a good lord, it felt like going home. Come and see.|在下這一生，逃過許多回，{who}，回回都是逃命。唯獨投奔明主那一日，倒像是回家。你也來試試。",
      "@mate {friend} didn't ask me to come, {who}. But whenever somebody says your name, {friend} goes quiet. I've been missed like that. Come back.|{friend}沒託我來，{who}。只是一有人提起你，那人便不說話。這樣的惦記，我也受過。回去罷。",
      "@virtue Some lords weep when a friend leaves them, {who}. Some give him food for the road. My lord does both, and never asks why. Come and meet him.|朋友要走，有的主公會落淚，有的主公會備乾糧。{who}，我家主公兩樣都做，還不問緣故。你來見見他。",
      "@grudge When I was young, {who}, I'd have killed {their} for what was done to you. It helps nobody. Walk out instead. That will hurt far longer.|若在當年，{who}，{their}這樣待你，我提劍便替你討去。如今才明白，那無用。你走，他痛得久。",
      "@lord:liubei,year>=208 When I left my lord, {who}, he wanted to cut down a whole wood, so as to see me a little longer. Would yours do so much for you?|當日我辭別主公，{who}，有片林子擋着路，他竟要叫人砍了，只為多望我幾眼。你家主公，可會這樣待你？",
    ],
    spyJoin: [
      "Yes. I've kept a bag packed behind my door for twenty years, {who}, in case I had to run. This time I'm glad to pick it up. Let's go.|好。門後那個包袱，{who}，我備了二十年，為的是隨時逃命。難得這一回，是高高興興提着走。",
      "@vslord:liubei,year>=208 Yes. When I left Liu Bei, I told him that my heart would stay with him, {who}. It did. I've come for it at last. Let's go.|好。當年辭別劉使君，我說，人走了，心留在他那裡，{who}。這話不假。如今，總算可以去取了。走罷。",
      "@lord:caocao,year>=208 Yes. I swore never to give Cao Cao one word of advice, {who}, and I never have. He can hardly say that he'll miss it. I'll come.|好，我去。我立過誓，終身不為曹公設一謀，{who}，果然一計未獻。他總不好說，捨不得我罷。",
    ],
    spyNo: [
      "No. I've changed my name, {who}, and my trade, and my coat. My mother told me that there was one thing I must never change: my word.|不去。姓名我改過，行當改過，衣裳也改過，{who}。家母說，唯有說過的話，改不得。",
      "@year>=208,!lord:liubei,!vslord:liubei No. I left a good lord once before, {who}, and for a far better reason than yours. I still hear him calling after me. I won't do it again.|不去。我曾離開過一位明主，{who}，緣故比這重得多。至今還聽得見他在身後喊我。不敢再有第二回。",
      "@year>=208 No. But I know somebody who'd suit you ten times better, {who}. ...No, I shan't tell you his name. I did that once, and he was cross.|不去。其實有個人，比我合適十倍，{who}。……不，姓名我不說。這種事我做過一回，惹得人家惱了。",
      "No. There are runaways living in this town, {who}, as I once did, and I'm the one who checks the lists. If I go, who will look away?|不去。這城裡有些逃亡之人，{who}，同我當年一樣。名冊歸我查，我總裝作沒看見。我走了，誰替他們裝？",
      "@lord:caocao,year>=208 No. I swore never to help Cao Cao with one word of advice, {who}. I didn't swear to help his enemies. I'll do neither. Please go.|不去。我立過誓，終身不為曹公設一謀，{who}。可我也沒說過，要幫旁人來對付他。兩樣我都不做。請回。",
      "@with:zhugeliang,!lord:zhugeliang,year>=208 No. I talked Zhuge Liang into leaving his farm, {who}, and then I went away and left all the work to him. I won't do that to him twice.|不去。當初是我把孔明薦出山的，{who}，薦完自己卻走了，擔子全落在他肩上。這種事，我不做第二回。",
    ],
    spyTrap: [
      "I was a hunted man once, {who}, and I know how one gets into a house by night. So I knew where to put my guards. I'm sorry for it.|在下從前也給人追捕過，{who}，夜裡怎麼潛進一戶人家，我最清楚。該在哪裡布人，自然也清楚。得罪了。",
      "@vslord:caocao,year>=208 Cao Cao's people always bring a letter, {who}, and it's always forged. Give it to me. ...Yes. The handwriting is getting better. Guards!|曹公那邊的人來，總帶着一封假信，{who}。拿來我看。……果然有。這回的字，仿得更像了。來人！",
    ],
    spyCaught: ["I was taken once before, and led through the market, and they asked everyone who I was. Nobody would tell them. I shan't tell you, either.|從前我也給人捉過，綁在車上遊街，問誰認得此人，滿街沒有一人肯說。今夜你們來問，我也不說。"],
    spyCell: [
      "I shan't tell you who let me in, {lord}. I was beaten once to make me betray a friend, and I said nothing. You may spare yourself that.|是誰放我進來的，{lord}，恕不能說。從前有人拷打我，逼我供出朋友，我一字未吐。你不必費事了。",
      "@vslord:caocao,year>=208 You kept me for years, Lord Cao, and never got one word of advice from me. You won't get one now. But the food was good then. Is it still?|當年曹公留我多年，沒聽我獻過一計。如今再關幾年，也是一樣。不過從前的飯菜不錯，如今可還那樣？",
      "@vslord:liubei,year>=208 I promised to come back to you one day, Lord Liu. I did think that I should be walking in, and not tied up. Are you well?|我說過，總有一日會回到使君身邊。只是沒想到，是給人綁着送回來的。……使君可好？",
    ],
    spyLetter: [
      "{lord}: I've gone where I can sleep at night. If anybody asks, I went the other way. If it's my mother who asks, I'm well. Xu Shu.|{lord}：我走了，去一處夜裡睡得着的地方。有人追問，就說不知去向。若是家母，請說我都好。徐庶。",
      "@year>=208 {lord}: I'm bad at goodbyes. The last time, I rode twenty li, and then came back to say one thing more. So this time I write. Xu Shu.|{lord}鈞鑒：在下不善辭別。上一回走出二十里，又折回去補了一句話。這回索性寫信。我走了。徐庶。",
    ],
    allyGo: ["I lived under a false name for years, my lord. If somebody at {who}'s court calls me by it, don't be alarmed. It'll only be an old friend.|在下隱姓埋名過好些年，主公。到了{who}那裡，若有人拿從前的假名喚我，莫要見怪，那是遇上故人了。"],
    allyAsk: [
      "I used to carry a sword, {who}, and settle everything with it. Now I carry letters. This one's from my lord. He asks you for an alliance.|在下從前帶劍，{who}，凡事拿劍了結。如今改帶信了。這一封是我家主公寫的，他想與你結盟。",
      "@vs:caocao,year>=208 I swore never to give you one word of advice, Lord Cao. I'm not breaking it. This is only a message: my lord offers you an alliance.|我立過誓，終身不為曹公設一謀，今日也不算破誓。這不是計策，只是傳話：我家主公願與你結盟。",
      "@vs:liubei,!lord:liubei,year>=208 I've turned my horse round and come back, Lord Liu, as I did on the day I left you. I bring you a friend: my lord asks for an alliance.|當年辭別，我又撥馬折回來見使君。如今，我又折回來了。這回替使君帶了個朋友：我家主公想與你結盟。",
    ],
    allyPitch: [
      "When I was hiding from the law, {who}, no great house would open its door to me. One poor friend did. I learnt what a friend is worth.|逃亡那幾年，{who}，高門大戶沒一家肯開門，肯開的，是一個窮朋友。一個真朋友有多要緊，我最知道。",
      "@foe I've walked all round {foe}'s camp, {who}. It has two gates. One faces us, and one faces you. {foe} means to use them both.|{foe}的營盤，我繞着看過一圈，{who}。有兩道門，一道對着我們，一道對着你。兩道，他都打算用。",
      "@near I stayed with a widow on our border, {who}. She has one son in your army, and one in ours. She asked me which side I hoped would win.|邊界上，我借宿過一位寡母家，{who}。她兩個兒子，一個在你軍中，一個在我軍中。她問我，盼着哪邊贏。",
    ],
    allyFor: [
      "Sign it, my lord. {who}'s envoy begged the doorkeeper's pardon for his muddy boots. People who do that don't break treaties lightly.|簽罷，主公。{who}的來使靴上有泥，竟向門房賠了禮。待門房尚且如此的人家，不會輕易背盟。",
      "@vslord:liubei,!lord:liubei,year>=208 Sign it, my lord. Somebody once told Liu Bei how to keep me. It would have cost my mother's life, and he refused. You can trust such a man.|簽罷，主公。當年有人教劉使君一個法子，能留住我，只是要賠上家母的性命。他不肯。這樣的人，信得過。",
    ],
    allyAgainst: [
      "Don't sign it, my lord. I went out last night to look at {who}'s sentries. If they expected peace, they wouldn't be sharpening their swords.|別簽，主公。昨夜我出城，看過{who}的前哨。若真要講和，他們何必連夜磨刀？",
      "@year>=208 Don't sign it yet, my lord. I once believed a letter, because I knew the handwriting, and it was forged. Let somebody check {who}'s.|先別簽，主公。我曾信了一封信，只因認得那筆跡，結果是假的。先找個見過{who}寫字的人來認一認。",
    ],
  },

  // ───────── The lamp that burns all night on the north side ─────────
  jiangwei: {
    spyGo: ["I've drawn {who}'s town from memory, my lord, and gone through it in my head all night. I know every street. I still get lost on the stairs.|{who}那座城，我憑記憶畫了圖，在心裡走了一夜。主公，條條街都熟了，只有樓梯那一段，還會走錯。"],
    spyAsk: [
      "I've studied every battle that you ever fought, {who}. One of them you ought to have won. Who gave the order that lost it? Was it your lord?|{who}打過的仗，我一場一場都讀過。其中有一場，本該贏的。壞事的那道軍令，是誰下的？可是你家主公？",
      "@vs:zhugeliang,year>=228 You had only taught me half of what you know, sir, and then we were on two sides. I've come to ask you back, for the other half.|先生平生所學，學生才得了一半，便與先生分在兩邊。今夜學生來請先生回去，把另一半教完。",
      "@vs:machao You and I are both from the west, General Ma. Has anybody in this place ever once cooked mutton properly? No? Then come over to us.|馬將軍，你我都是西邊人。請教一句：這裡可曾有人，把羊肉煮對過一回？沒有？那不如到我們這邊來。",
      "@vs:zhaoyun,year>=228 You stopped in the middle of our fight, General Zhao, to ask who had taught me the spear. You were kind to an enemy. May I speak to you?|趙老將軍，那日陣上，您竟停下手來，問我槍法是誰教的。待敵人尚且如此和氣。今夜，可容我說幾句？",
      "@vs:simayi However loudly we shout outside, General Sima, you never come out to talk. So I've come in. Will you hear me, now that I'm here?|司馬將軍，我們在外頭怎麼喊，您都不肯出來。所以我進來了。既已到了跟前，可願聽我說幾句？",
    ],
    spyHear: [
      "You didn't wake me, {who}. I was working. Take your lamp off my map, please, before it burns, and tell me why you've come.|沒有吵醒我，{who}，我還在做事。請把燈從地圖上挪開，別燒着了。說吧，為何而來？",
      "@vslord:zhugeliang,!vs:zhugeliang,year>=228 I saw through Zhuge Liang's plan at Tianshui, {who}, and I was proud of it. Now I wonder whether he let me. What does he want of me?|天水那一計，是我識破的，我得意了好一陣。{who}，如今我倒疑心，莫非是他容我識破？他要我做什麼？",
      "@vslord:zhugeliang,!vs:zhugeliang Nobody on my own side ever asks how I am, {who}. And now the enemy's Chancellor sends somebody to ask it. Sit down. I'm listening.|自己人從沒問過我好不好，{who}，倒是敵國的丞相遣人來問。坐吧，我聽着。",
      "@vs:zhugeliang You came yourself, sir? Up those stairs, at this hour? Then it's true that you never leave anything to anybody else. Please sit down.|先生親自來了？這個時辰，這樣陡的樓梯？……看來傳言不假，您什麼事都不肯交給旁人。先生請坐。",
    ],
    spyPitch: [
      "I can't promise you rest, {who}. I can promise you work worth being tired for. I looked for years before I found it. Come and share it.|安逸，我給不了你，{who}。我能給的，是一件值得為它勞累的事。我找了許多年才找着。來，一起做。",
      "@unhappy Your lamp burns all night, {who}, and nobody here has ever asked what you're working on. I'm asking. Bring it with you, and show us.|你的燈夜夜亮到天明，{who}，這裡卻沒人問過你在忙什麼。我來問。帶上它，到我們那邊，說給我們聽。",
      "@fall There are only a few days' grain left here, {who}, and you've years of life left. Don't throw away the one for the other. Come with me.|城裡的糧，只剩幾日了，{who}，你的日子，卻還有許多年。別為前一樣，賠上後一樣。跟我走。",
      "@great If you stay here, {who}, you'll guard one wall until you're old. My lord means to win back the whole realm. Which would you rather do?|留在此處，你要守着一道牆，守到老，{who}。我家主公要做的，是平定天下。這輩子，你想做的是哪一件？",
    ],
    spyJoin: [
      "Yes, I'll come. Help me with these maps, {who}. No, all of them, please. I don't need the bedding. I never use it.|好，我跟你走。{who}，幫我收拾地圖。不，一張也別落下。鋪蓋不要了，反正我從來不睡。",
      "@vslord:zhugeliang,!vs:zhugeliang Yes. Everyone has always told me that I read too much, {who}. Zhuge Liang is the first who ever asked me what I was reading. I'll come.|好，我去。從小到大，人人都嫌我書讀得太多，{who}。頭一個問我讀的是什麼的，便是諸葛先生。",
      "@vs:zhugeliang Yes, sir. I've kept the book just as we left it, with a marker at the page where you stopped teaching me. I'll fetch it, and come.|學生願隨先生去。先生那日講到哪一頁，學生一直夾着記號，從沒動過。這就去取書。",
    ],
    spyNo: [
      "No. I've begun a piece of work here, {who}, and I've never been able to leave a thing half done. They tell me it's my worst fault.|不去。這裡有件事，我才起了頭，{who}。事情做了一半便丟下，我辦不到。人都說，這是我最大的毛病。",
      "@vslord:zhugeliang,!vs:zhugeliang No. My mother is here, {who}, and so is my home. Tell Zhuge Liang that I'm honoured, and that I shall go on looking for his mistakes.|不去。家母在此，我的家也在此，{who}。請回覆諸葛先生，維深感榮幸。他的錯處，我也會接着找。",
      "@vslord:zhugeliang,!vs:zhugeliang No. If Zhuge Liang is as wise as they say, {who}, he'd think less of me for deserting. If he isn't, why should I go to him?|不去。諸葛先生若真那般高明，見我背主，必看輕我，{who}。他若沒那麼高明，我又何必去投他？",
      "@with:zhugeliang,!lord:zhugeliang,year>=228 No. Zhuge Liang teaches me every evening, when his work is done, {who}, and we've only reached the third book. I can't leave now.|不去。每晚公文批完，諸葛先生便教我讀書，{who}，如今才講到第三卷。這時候，我怎能走？",
      "No. But you've worked hard at this, {who}, and I respect that. Your last argument was the best. Next time, begin with it.|不去。不過這番話，{who}下過苦功，我很佩服。末了那條理由最好。下回，該放在最前頭。",
      "@vslord:caocao No. Cao Cao already has a thousand advisers, {who}, and I should have to wait my turn to speak. I've never been able to wait.|不去。曹公帳下謀士上千，{who}，我去了，說句話也得排在後頭。等，我是最不會的。",
    ],
    spyTrap: [
      "You came in by the goat path, {who}. I should have used the drain myself. So I put men at both, and they followed you here.|{who}走的是那條羊腸小路。換作我，會鑽水溝。兩處我都派了人，他們一路跟着你到了這裡。",
      "@there:zhugeliang,!vs:zhugeliang Zhuge Liang never sends only one spy, {who}. My men are looking for the other one now. ...Listen. That's their whistle. They've found him.|諸葛先生派人，從來不只派一個，{who}。我的人正在找另一個。……聽，哨聲響了。找着了。",
    ],
    spyCaught: ["You've caught me, and I should like to know how. What did I do wrong? ...No, I'm really asking. I want to do it better next time.|你們捉住我了。敢問一句，我哪裡露了破綻？……不，我是真心請教。下回好改。"],
    spyCell: ["I've gone over it again and again in this cell, {lord}. I chose the wrong hour, and the wrong road. I still think it was right to come.|在這牢裡，我反覆想過了，{lord}。時辰選錯了，路也選錯了。可這一趟，我至今覺得，該來。"],
    spyLetter: ["{lord}: I've left you. Here is how to defend this town, and here is its weak point. Nobody would listen when I told them. Jiang Wei.|{lord}：我走了。守城之策留在案上，哪裡是漏洞，也標明了。從前我說過多回，沒人肯聽。姜維。"],
    allyGo: [
      "I shall be back from {who} in nine days, my lord. I mean to look at every pass on the way. If they say no, we shall need to know them.|去見{who}，九日便回，主公。沿途關隘，我順道都看一看。他若不肯結盟，這些遲早用得着。",
      "@with:zhugeliang,!lord:zhugeliang Zhuge Liang has written down everything that {who} will say, my lord, and all my answers. I almost hope for one thing that he left out.|{who}會怎麼說，我該怎麼答，諸葛先生都寫好了，主公。我倒有些盼着，能有一句是他沒料到的。",
    ],
    allyAsk: [
      "I'm no courtier, {who}. I've brought a map and a plan for an alliance, and I need this table. May we move the wine cups?|維不善應酬，{who}。我帶了一張圖，一份盟約，得借這張桌子一用。這些酒杯，可否挪一挪？",
      "@vs:menghuo,year>=226 My teacher often spoke of you, Great King. He said that nobody else ever told him so plainly that he was wrong. I've come about an alliance.|大王，先生常提起你。他說，肯當面對他說一聲「不服」的，世上只有你一個。我是來議盟的。",
      "@vs:liubei,year>=208 You called at one man's cottage three times, Lord Liu. I've ridden nine days to ask for an alliance. I hope to be let in at the first try.|玄德公三顧草廬，我在書上讀過。我騎了九日的馬來求盟，但願頭一回便能進門。",
      "@vs:dongzhuo I'm from Tianshui, Lord Dong, close to where you grew up. We don't trust compliments there, so I'll pay you none. We want an alliance.|董公，我是天水人，與您算是同鄉。隴上的人不信客套，我便不說了。我家主公想與您結盟。",
    ],
    allyPitch: [
      "Everybody promises you peace for ever, {who}, and nobody keeps it. I ask for three years. Think what you could build in three years.|人人都許你萬世太平，{who}，卻沒一個守得住。我只求三年。三年之內能建起多少東西，你不妨想想。",
      "@foe Neither of us can beat {foe} alone, {who}. But look at this map. If we attack here on the same day as you attack there, {foe} must lose.|單憑一家，誰也打不過{foe}，{who}。可請看這圖：同一日，你攻這裡，我攻那裡，{foe}必敗。",
      "@gold This gold isn't for you, {who}. It's for your farmers' ditches. The upper one is choked with mud. My lord wants a neighbour who eats well.|這筆錢不是送你的，{who}，是給你修水渠的。上頭那條淤了，我來時看見了。鄰家有飯吃，兩家才太平。",
    ],
    allyFor: ["Accept it, my lord. We've had to fight on two sides for years. With {who} as a friend, there's only one. I've waited so long to say that.|允了吧，主公。多年來，我們兩面受敵。有{who}做朋友，便只剩一面了。這句話，我等了許久才說得出口。"],
    allyAgainst: [
      "Don't accept it, my lord. As soon as we march out, {who} will come in behind us, by this road. It's what I should do myself.|不可允，主公。我們一出兵，{who}便會從這條路抄我們後方。換作是我，就這麼做。",
      "@vslord:caocao Don't accept it, my lord. Cao Cao makes friends with the neighbour whom he means to attack last. It only means that we aren't the next.|不可允，主公。曹公想留到最後才打的，便先與他交好。這盟約，不過是說，還沒輪到我們罷了。",
    ],
  },

  // ───────── They made him wear black ─────────
  machao: {
    spyGo: ["Black clothes, on a black night, on somebody else's horse? I've never sneaked anywhere in my life. {who} had better be worth it.|黑衣，黑夜，還得騎別人的馬？我這輩子，還沒偷偷摸摸去過哪裡。{who}最好值得這一趟。"],
    spyAsk: [
      "You've a good mare in your stable, {who}, and nobody's let her run for a week. You look to me just like her. Let's talk.|你廄裡有匹好馬，站了七八日，沒人放牠跑。{who}，我看你在這裡，也同牠一樣。咱們談談。",
      "@vs:hansui,year>=212 Uncle, there's nobody else here now, so tell me the truth. When Cao Cao wrote to you, did you mean to betray me? ...Then come back.|叔父，如今沒有旁人，你說實話：當年曹操給你寫信，你可真想過害我？……沒有？那就回來吧。",
      "@vs:pangde Pang De, nobody has looked after my horses properly since you left, and nobody has told me when I'm wrong. I've come to fetch you home.|龐德，你走之後，我那些馬再沒人刷得乾淨，我做錯了事，也沒人肯說我。我是來接你回去的。",
      "@vs:zhangfei,year>=215 Put out those torches, Zhang Fei. I haven't come to fight you all night again. I've come to talk. ...Oh, very well. One bout first.|張飛，把火把滅了，我不是來同你再打一夜的。我是來說話的。……好吧好吧，先打一場。",
      "@vslord:caocao,year>=212,!with:mateng You eat at Cao Cao's table, {who}. He once invited my father to the capital as a guest, and killed him. Hear me, before it's your turn.|{who}，你在曹操席上吃飯。家父當年，也是他請進京的客，一去便給他殺了。聽我說，趁還沒輪到你。",
      "@vs:xuchu,year>=211 You may keep your shirt on this time, Xu Chu. I didn't come for another duel. I came to ask you to join us. ...Unless you'd like one?|許褚，這回不必脫衣裳，我不是來打架的，是來請你過去的。……你若想先打一場，也行。",
      "@vs:madai Ma Dai, I know what you're going to say. You told me so, and I didn't listen. Now I've said it for you. Get your saddle, and come home.|馬岱，你要說什麼，我全知道。你早勸過我，我沒聽。好，我替你說了。去備鞍，跟我回家。",
    ],
    spyHear: [
      "I've a sword here, {who}, and I sharpened it this morning. So speak. If you say anything that I don't like, we'll see how sharp it is.|吾匣中寶劍新磨，{who}。有話便說。說得不中聽，便請你試試這劍利不利！",
      "@vslord:caocao,year>=212,!with:mateng Cao Cao killed my father and my brothers, {who}, and he sends you to me? Either you're very brave, or nobody told you. Speak.|曹操殺了我父親，殺了我弟弟，{who}，竟還派你來找我？你若不是膽子極大，便是沒人告訴過你。說！",
      "@vslord:liubei Liu Bei sent you, {who}? I never judge a man by his face. I judge him by his horses. How does he feed his? ...Good. Then go on.|是劉備派你來的，{who}？我看人不看臉，看他的馬養得如何。他家的馬，吃得飽麼？……好。那你往下說。",
      "@vs:pangde Pang De? And you're wearing the enemy's armour. You were like a brother to me. ...Sit down, and explain it, before I lose my temper.|龐德？你竟穿着敵人的衣甲。你我從前，情同手足。……坐下，說明白。趁我還沒發火。",
      "@vs:hansui,year>=212 You, Uncle, at midnight, with something private to tell me? The last time we had secrets from each other, we lost an army. Speak plainly.|叔父，半夜到此，有話要私下同我說？上回你我互相瞞着，瞞掉了一支大軍。這回，明明白白地說。",
    ],
    spyPitch: [
      "There's nothing to see from this window but roofs, {who}. How can you breathe? Come to us, where you can ride all day and meet nobody.|你這窗子望出去，全是屋頂，{who}，怎麼透得過氣？到我們那邊去，跑一整日馬，也撞不見一個人。",
      "@treasure This is {item}, {who}. It ought to belong to somebody famous. You could be, but not while you're hidden away in this town. Come with me.|這是{item}，{who}。這樣的東西，得配天下聞名的人。你本該是，偏給埋沒在這座城裡。跟我走。",
      "@grudge,year>=214 I had a father to avenge, {who}, and people told me to wait. I waited for years, and I regret it. You've been wronged too. Don't wait.|我也有過殺父之仇，{who}，人人都勸我等。一等便是許多年，至今後悔。你也受了委屈。別等了。",
      "@great,!ruler I only meant to stay with my lord for one afternoon, {who}, and I kept my horse saddled. That was long ago. Come and see why I stayed.|當初投我主公，我只打算坐半日，馬鞍都沒卸，{who}。如今，早不記得多少日子了。你來看看，便知緣故。",
      "@lord:liubei,year>=214 When I came to my lord, I'd lost everything, {who}, even my good name. He rode out of the gate to meet me. He'd do the same for you.|我去投主公時，什麼都沒了，{who}，名聲也壞了。他竟親自出城來迎。你若來，他也會這樣待你。",
    ],
    spyJoin: [
      "Yes, I'm coming! Open the stables, {who}! All of them! If I go, every horse in the place will want to come with me.|好，我跟你走！{who}，把馬廄打開！全打開！我一走，滿廄的馬都要跟來的。",
      "@year>=212 Yes. I've lost my land and my family, {who}, and nobody dares to say so to my face. You did. I can trust somebody like that. Lead on.|好。家沒了，親人也沒了，{who}，從沒人敢當面對我說破。你敢。這樣的人，我信得過。帶路！",
      "@there:madai Yes, I'll come. Is Ma Dai with you, {who}? He warned me not to come here, and he'll never let me forget it. Let's get it over with.|好，我去。馬岱在你們那邊吧，{who}？當初他勸我別來這裡，這回準要唸叨個沒完。走，早些去聽完了事。",
      "@vslord:liubei,year>=214 Yes. They say that Liu Bei clapped his hands when he heard I was coming, {who}. Nobody else was ever so glad of me. Let's ride.|好。聽說當年我要去投劉備，他高興得直拍手，{who}。從沒人這樣盼過我。走，上馬！",
    ],
    spyNo: [
      "You mean that I'd have to leave my horses behind, {who}? ...Then the answer is no. You might have told me that at the beginning.|你是說，我的馬得留下，{who}？……那便不去。這話，你一開頭就該說。",
      "No. If I went over to you, {who}, everybody would say that Ma Chao had grown tired of fighting. I'm not tired. Tell them so.|不去。我若過去，{who}，旁人必說，馬超打累了，服軟了。我不累。你回去告訴他們。",
      "@year>=212 No. Cao Cao once talked to me and my uncle, {who}, until each of us thought that the other was a traitor. I don't listen to clever talk now.|不去。當年曹操幾句巧話，{who}，便教我與韓叔父彼此猜疑，賠進去一支大軍。巧話，我再也不聽了。",
      "@vslord:caocao,year>=212,!with:mateng No. Tell Cao Cao that he needn't invite me, {who}. I'm coming to see him, with an army, to talk about my father. I know the road.|不去。告訴曹操，用不着他來請，{who}。我自會帶着兵去見他，問問家父的事。路，我認得。",
      "@with:mateng No. My father gave me my horse and my bad temper, {who}. If I left him for you, he'd come after us both. I shouldn't like to be you.|不去。我這匹馬，這副壞脾氣，都是家父給的，{who}。我若跟你走，他準提着刀追來。到時候，你可慘了。",
    ],
    spyTrap: [
      "Your horse is in the lane, {who}. It's lame, and you rode it here all the same. I could forgive a spy. I can't forgive that. Seize him!|{who}，你拴在巷裡的馬，腳都跛了，你還騎牠來。做細作，我還能饒你。這件事，饒不得。拿下！",
      "@vslord:caocao,year>=212 Cao Cao beat me once with a letter, {who}, and now he tries it with a spy. Does he do nothing by daylight? Tie up our guest.|當年曹操用一封信勝了我，{who}，如今又派個細作來。他就沒有一件事，是光明正大做的？綁了！",
    ],
    spyCaught: ["If I'd been on my own horse, you'd never have caught me! They wouldn't let me bring him. They said that people would notice.|若騎的是我自己那匹馬，你們休想捉得住我！偏不許我騎來，說是太惹眼。"],
    spyCell: [
      "I came for one of your officers, {lord}. I don't deny it. Take my armour, and my sword. My father gave me the lion helmet. It stays on.|我是來勸你一員將的，{lord}，我不抵賴。甲拿去，劍也拿去。那頂獅盔是家父給的，我要戴着。",
      "@vslord:caocao,year>=212,!with:mateng So I'm your guest, Cao Cao. That was what you called my father, before you killed him. Well? I'm not afraid of you either.|曹操，如今我是你的座上客了。當年你對家父也是這麼說的，說完便殺了他。來吧，他不怕你，我也不怕。",
    ],
    spyLetter: ["{lord}: I've left. I can't breathe in this town. The black horse is for you. He bites, but he's worth it. Ma Chao.|{lord}：我走了。這座城，悶得我透不過氣。那匹黑馬留給你。牠咬人，但值得。馬超。"],
    allyAsk: [
      "I'm Ma Chao, from the west. I don't often bring letters, {who}. I bring horsemen. But we want an alliance, so today it's a letter.|西涼馬超。{who}，我平日上門，帶的是鐵騎，不是書信。如今我們想與你結盟，所以今日帶的是信。",
      "@vs:caocao,year>=212,!with:mateng You killed my father, Cao Cao, and I've been sent to offer you an alliance. I promised to bring the letter. There. I'll wait outside.|曹操，你殺了我父親，他們卻派我來與你結盟。我答應過把信送到。信在這裡。我在外頭等。",
    ],
    allyPitch: [
      "Harness two strange horses together, {who}, and they fight for a day. After that you can't part them. My father taught me so. Shall we try?|兩匹生馬同駕一車，頭一日準打架，{who}。過了那一日，拆也拆不開。這是家父教我的。咱們試試？",
      "@fear:caocao,year>=212,!with:mateng If it's Cao Cao whom you're afraid of, {who}, you needn't pay me to fight him. You needn't even ask me nicely. Only tell me the day.|你怕的若是曹操，{who}，不必給我錢糧，我也肯去打他。連好話都不必說。只要告訴我，是哪一日。",
    ],
  },

  // ───────── She has done this before ─────────
  wangyi: {
    spyGo: [
      "I'll need no escort, my lord. Nobody stops a woman with a basket, and nobody asks what's in it. {who} will hear me before midnight.|不必派人護送，主公。提籃子的婦人，哪道城門都進得去，沒人問籃裡是什麼。半夜前，我便見到{who}了。",
      "@year>=214 I once ate at my enemy's table every day, my lord, and smiled at his wife, until I could destroy him. One evening with {who} is nothing.|我曾日日在仇人家中吃飯，對着他夫人笑，直笑到能扳倒他那天。主公，去會{who}，不過一個晚上罷了。",
      "@with:machao,year>=213 Do send me to {who}, my lord. Ma Chao sleeps in the next house now, and I can't forget what he did to us. I'm better out at night.|請派我去見{who}吧，主公。馬超如今就住在隔壁。他對我家做過什麼，我忘不了。夜裡，我還是出門的好。",
    ],
    spyAsk: [
      "I told your doorkeeper that I'd come to find you a wife, {who}, and he let me straight in. I've come to find you a better lord. May I sit?|我對門房說，是來替{who}說親的，他便放我進來了。其實，我是來替你另說一位主公的。可以坐下麼？",
      "@vs:machao,year>=214 You never look up when a woman brings the tea, Ma Chao. You ought to. It's Wang Yi. ...Drink it. I've come to talk, not to kill you.|婦人端茶進來，你還是不抬頭看一眼，馬超。該看看的。我是王異。……喝吧，今夜我來說話，不是來殺你。",
      "@vs:madai,year>=213 When Ma Chao held our town, Ma Dai, you were the only one who ever thanked my cook. I haven't forgotten. So I've come to you, not to him.|當年馬超占了冀城，馬岱，你們那許多人裡，謝過我家廚娘的，只有你。我一直記得。所以今夜，我來找你。",
      "@vs:jiangwei,year>=213 You grew up in Jicheng, Boyue, and so did my children. It's good to hear somebody talk as we did at home. May I sit down with you?|伯約，你在冀城長大，我的孩子也是。許久沒聽過鄉音了。可以坐下，同你說幾句麼？",
    ],
    spyHear: [
      "If my lord hears that you've been here, {who}, we shall both die for it. So speak low, and be quick. My daughter's asleep in the next room.|若教主公知道你來過，{who}，你我都活不成。小聲些，快些說。小女就睡在隔壁。",
      "@year>=214 I've sat where you are sitting, {who}, and smiled that same smile at somebody whom I meant to trick. Stop smiling, and tell me the truth.|你坐的那種位子，我坐過，{who}。你臉上的笑，我也對要騙的人笑過。收起來吧，說實話。",
      "@there:machao,year>=214 Before you begin, {who}: Ma Chao is on your side, and he killed my son. Does he sleep well at night? ...Now say what you came to say.|開口之前，{who}，我先問一句。馬超在你們那邊，我兒子是他殺的。他夜裡，睡得可好？……好，你說吧。",
      "@vslord:dongzhuo When Dong Zhuo's horsemen rode through our country, {who}, we hid our daughters in the cellar. You come from him. Say it quickly, and go.|董卓的馬隊過境時，我們把女孩兒都藏進地窖，{who}。你從他那裡來。有話快說，說完快走。",
    ],
    spyPitch: [
      "They'll all tell you to think it over, {who}. I've known people to think it over until it was too late to go. Get up now, and come.|人人都會勸你再想想，{who}。我見過有人想了又想，想到走不成了。現在就站起來，跟我走。",
      "@grudge You smile at {their} every morning, {who}, and hate them. I did that once, and it nearly killed me. You needn't do it any longer.|你恨{their}，卻日日對着他笑，{who}。這樣的日子我也熬過，差點把自己熬死。你不必再熬了。",
      "@gold When our town was attacked I gave my bracelets to the soldiers, {who}, and then my hairpins. Gold is only for getting things done. Take it.|當年城池被圍，我把鐲子分給士卒，又把簪子也分了，{who}。金子，本就是拿來成事的。收下，辦事去。",
      "@year>=213 You're thinking of your children, {who}. I lost a son because I did my duty and left him behind. Don't do what I did. Bring yours with you.|你在想孩子，{who}。我當年盡了忠義，卻把兒子丟在後頭，再沒見着。別學我。你的孩子，一起帶走。",
    ],
    spyJoin: [
      "Yes, I'll come. Go down first, {who}, and complain loudly about the price of my cloth. I'll come after you, and complain about you.|好，我跟你走。{who}，你先下樓，大聲抱怨我家布價太貴。我隨後追出來罵你。誰也不會起疑。",
      "@!there:machao,year>=213 Yes, but promise me one thing first, {who}. On the day when I meet Ma Chao, nobody is to stand between us. ...Good. Then let's go.|好，只是先許我一件事，{who}：到了我與馬超相見那日，誰也別攔在中間。……好。那就走吧。",
    ],
    spyNo: [
      "No. My little girl has just learnt the names of everyone in this lane, {who}. I won't make her begin again among strangers.|不去。小女剛把這條巷子的鄰居都認全了，{who}。我不想教她到生人堆裡，從頭認起。",
      "No. You've told me everything that I should gain by it, {who}, and not one word of who would suffer for it. I noticed that. Go home.|不去。我能得什麼，你說得明明白白，{who}。誰會因此受苦，你一句也沒提。我聽出來了。請回。",
      "@there:machao,year>=214 No. Ma Chao is on your side, {who}. I'd have to eat at the same table as the man who killed my son. I could do it. That's what frightens me.|不去。馬超在你們那邊，{who}。要我與殺子仇人同席吃飯，我做得到。怕就怕在，我真做得到。",
      "@year>=214 No. I've sat with people at night, {who}, and promised them things, and shut the gates on them in the morning. I know how this ends.|多謝，不去。{who}，夜裡陪人說話，許他好處，天一亮便關上城門，這樣的事，我自己就做過。",
    ],
    spyTrap: [
      "The gatekeeper told me that a cloth seller came in at dusk, {who}, and brought no cloth. I've been looking for you ever since. Guards!|守門的說，黃昏時進來一個賣布的，身上卻沒有布，{who}。從那時起，我便在找你了。來人，拿下！",
      "@there:machao,!vs:machao,year>=214 You come from Ma Chao's side, {who}. He killed my son. I can't reach him tonight, but I can stop you. Take the spy away.|你是馬超那邊來的，{who}。我兒子，是他殺的。今夜我夠不着他，卻攔得住你。帶下去。",
    ],
    spyCaught: ["There's a letter sewn into my left sleeve. No, it isn't a plot. It's to my daughter, in case I was caught. Please see that she gets it.|我左邊袖口縫着一封信。不，不是什麼密謀。是寫給小女的，怕的就是今日。煩請交到她手裡。"],
    spyCell: ["You've locked me up with the washing women, {lord}. They know everything about your house, and nobody ever asks them. I did. Thank you.|{lord}把我同洗衣婦人關在一處。你家大小事情，她們無一不知，只是從沒人問過。我問了。多謝。"],
    spyLetter: ["{lord}: The keys are here, and the accounts. You never asked me why I was unhappy, so I shall not trouble you with it now. Wang Yi.|{lord}：鑰匙和帳冊都在這裡。我為何不痛快，你從沒問過，如今也不必說了。我走了。王異。"],
    allyGo: ["I'll drink tea with {who}'s ladies before I ask for the alliance, my lord. By the time that I go into the hall, I'll know the answer.|我先同{who}家的女眷喝杯茶，主公，再上堂提結盟的事。等我走進大堂，答覆早已知道了。"],
    allyAsk: [
      "You're wondering why my lord has sent a woman, {who}. It's because I don't come back without an answer. We want an alliance. Shall we begin?|你在納悶，為何派個婦人來，{who}。只因我不拿到答覆，是不回去的。我們想與你結盟。開始談吧？",
      "This is a fine hall, {who}. I had a fine house too, until the enemy broke in. I want an alliance, so that it needn't happen to you.|好一座廳堂，{who}。我家從前也有，後來敵兵破了城，什麼都沒了。我來議盟，便是不想教此處也那樣。",
      "@there:machao,year>=214 Ma Chao is standing beside you, {who}. He killed my son, so I shan't look at him. My lord offers you an alliance. Here's his letter.|馬超就站在你身旁，{who}，我兒子是他殺的。我不去看他。今日我是奉主公之命來議盟的。這是書信。",
    ],
    allyPitch: [
      "An ally is somebody whom you can turn your back on, {who}. I've lived without one, and I slept in my clothes every night. Don't choose that.|盟友，便是可以把背朝着他的人，{who}。沒有盟友的日子，我過過，夜夜和衣而睡。你別選那一種。",
      "@foe You hate {foe}, {who}, and everyone can hear it, {foe} too. Hate more quietly, and join us. Then we'll choose a day, and act together.|你恨{foe}，恨得人人都聽見了，{who}，他也聽見了。小聲些恨，與我們結盟，再挑個日子一起動手。",
    ],
    allyFor: ["I had {who}'s envoy watched, my lord, and he bought toys for his children in our market. A man who expects war goes home in a hurry. Sign.|{who}的來使，我派人看着了，主公。他在市集上給孩子挑了半日玩具。心裡有鬼的人，沒這份閒心。簽吧。"],
    allyAgainst: [
      "Don't sign it, my lord. A neighbour who is suddenly so friendly wants something of ours. Let {who} tell us what it is first.|別簽，主公。鄰居忽然這般親熱，必是看中了我們家什麼東西。先請{who}說明白，看中的是哪一樣。",
      "@year>=214 Don't sign it, my lord. I was once very charming to a man whom I meant to ruin. I smiled just as {who}'s envoy is smiling now.|別簽，主公。我也曾對着一個決意要扳倒的人，笑臉相迎。那時的笑，便同{who}的來使今日一模一樣。",
    ],
  },

  // ───────── There is soup, whatever he answers ─────────
  caozhen: {
    spyHear: [
      "@vslord:sunquan You've crossed the river from Sun Quan, {who}, and you're wet to the skin! Have some soup first. Whatever I answer, you'll need it.|從孫權那邊渡江來的，{who}？渾身都濕透了！鍋裡有湯，先喝一碗。不管我怎麼答，你都用得着。",
      "@vslord:zhugeliang,!vs:zhugeliang Whenever I get a letter from Zhuge Liang, {who}, I'm so angry that I can't eat for two days. You're much better. Sit down, and tell me.|諸葛亮的信，我讀一封，便氣得兩日吃不下飯，{who}。你來倒好得多。坐，慢慢說。",
    ],
    spyJoin: ["My men haven't been paid for four months, {who}, and I've sold all but my bed to feed them. Can your lord pay them? ...Then I'll come.|弟兄們欠餉四個月，{who}，我家裡除了一張床，全賣了給他們買米。你家主公養得起他們？……那我去。"],
    spyNo: [
      "@year>=200 No. My father once told the enemy that he was Cao Cao, {who}, so that they'd kill him instead. I was named after what he did. I'm staying.|不去。先父當年對追兵說，他就是曹公，替曹公死了，{who}。我這個「曹」字，是這麼來的。我不走。",
      "@vslord:sunquan No. They say that Sun Quan serves the best fish in the realm, {who}, and I'm tempted. But my three thousand men can't stand fish.|不去。聽說孫權那裡的鱸魚天下第一，{who}，我是真動心。可我手下三千弟兄，偏聞不得魚腥。",
      "@vslord:zhugeliang No. They say that Zhuge Liang works all night, {who}, on one small bowl of rice. I'd have to do the same, to be polite. I'd starve.|不去。聽說諸葛亮通宵理事，一日只吃一小碗飯，{who}。我在旁邊，怎好意思多吃？非餓死不可。",
      "@vslord:zhugeliang No. Half of my men lost their fathers fighting against Shu, {who}, and I buried them. How could I lead the sons over to that side?|不去。我手下的弟兄，有一半人的父親死在蜀軍手裡，{who}，都是我葬的。我怎能領着他們投那邊去？",
    ],
    spyTrap: ["I'm sorry, {who}, but you'll have to go to prison. Have you had supper? No? Guards, take our spy away, and give him mine.|對不住，{who}，只好請你進大牢了。晚飯吃過沒有？沒有？來人，把細作帶下去，把我那份飯也給他。"],
  },

  // ───────── One ladder too many ─────────
  haozhao: {
    spyTrap: [
      "Every ladder in this town has a number, {who}, and I count them at dusk. Tonight there was one too many. So I knew that you were here.|城裡的梯子，每一架都編了號，{who}，我黃昏時必點一遍。今夜多出一架。我便曉得，有人進來了。",
      "@vslord:zhugeliang If you'd stood outside my wall and shouted, {who}, I'd have said no, and let you go home. But you came inside. So now you must stay.|{who}，你若站在城外喊話，我回你一句不降，便放你走。可你進了城。進來了，便走不得了。",
    ],
  },

  // ───────── What is happening on the other side of town? ─────────
  guohuai: {
    spyHear: ["@vslord:zhugeliang,!vs:zhugeliang Zhuge Liang always does two things at once, {who}. If you're here to talk to me, what is he doing at the other gate? Well? Go on.|諸葛亮做事，總是聲東擊西，{who}。你在這裡絆住我，那麼城的另一頭，此刻在出什麼事？……你先說吧。"],
    spyJoin: ["@vslord:zhugeliang,!vs:zhugeliang Yes. For years I've lain awake, guessing what Zhuge Liang would do next, {who}. How restful it will be to have him tell me.|好，我去。這些年，我夜夜猜諸葛亮下一步怎麼走，{who}。往後能聽他親口說，總算可以睡個好覺了。"],
    spyNo: [
      "@vslord:zhugeliang,!vs:zhugeliang No. Zhuge Liang wants something more by this, {who}, and he hasn't told even you. I won't join a plan that I can't see the end of.|不去。諸葛亮這一着，另有所圖，{who}，只怕連你也不知道。一條計，我還沒看到底，怎能走進去？",
      "@vslord:zhugeliang,!vs:zhugeliang No. He sent you by the one road that I always watch, {who}. He wanted my lord to hear of it, and to suspect me. I'll tell my lord myself.|不去。他偏教你走我必派人看着的那條路，{who}，是想教主公知道，疑心我。我自己去稟明主公便是。",
    ],
  },

  // ───────── Four stairs at a time ─────────
  xiahouba: {
    spyTrap: [
      "Got you! A real spy! I've waited all year to catch one, {who}, and my brothers said I never should! Guards! Hold the lamp up! Let me look!|逮着了！真是細作！{who}，我等了一整年，弟弟們還說我準逮不着！來人，把燈舉高，讓我瞧瞧！",
      "@vslord:zhugeliang,year>=220 You come from Shu, {who}? The men of Shu killed my father at Mount Dingjun! And you dare to walk into this house? Tie the spy up!|你是蜀國來的，{who}？家父就是在定軍山，教你們蜀人殺的！你還敢走進這道門？給我綁了！",
    ],
  },

  // ───────── He had you let in ─────────
  simashi: {
    spyHear: ["@vslord:zhugeliang My men saw you at the well, {who}, and at the corner, and on the stairs. I told them to let you come. I was curious. Speak.|{who}在井邊，在巷口，在樓梯上，都有人看見。是我吩咐放你上來的。我想聽聽，你要說什麼。"],
    spyJoin: ["@vslord:zhugeliang,with:simayi Yes. I made up my mind some time ago. We must not wake my father, {who}. He would only need to look at me, and he would know.|好。此事我早有打算。莫驚動家父，{who}。他只要看我一眼，便什麼都明白了。"],
    spyNo: [
      "@vslord:zhugeliang,!vs:zhugeliang,with:simayi No. Zhuge Liang asks a son to desert his father, {who}. I had always heard that he was so careful of what is right. I am disappointed.|不去。諸葛亮竟叫人棄父而去，{who}。我還一直聽說，他最講忠孝。真教人失望。",
      "@vslord:zhugeliang,with:simazhao No. While you were talking to me up here, {who}, my brother was talking to your groom downstairs. We know everything now. Good night.|不去。你在樓上與我說話，{who}，舍弟在樓下與你的馬伕說話。該知道的，我們都知道了。請回。",
    ],
  },

  // ───────── It was only a sigh ─────────
  simazhao: {
    spyHear: ["@vslord:zhugeliang I only sighed once at supper, {who}, and already the enemy has sent somebody to me? Is it so easy to see? Well, what is he offering?|我不過席間嘆了口氣，{who}，敵國便派人來了？就這麼明顯麼？罷了，說說看，他出什麼價？"],
    spyJoin: ["@vslord:zhugeliang Yes. They'll all say that they saw it coming, {who}. With me they always do. Now, which of us is going to tell my brother?|好，我去。人人都要說，早就看出來了，{who}。對我，他們總是這一句。那麼，家兄那裡，誰去說？"],
    spyNo: [
      "@vslord:zhugeliang,!vs:zhugeliang No. Zhuge Liang is honest, {who}, and he gets up before dawn. He'd find out what I'm like in three days. I'd rather stay here.|不去。諸葛亮為人方正，天不亮就起身，{who}。我是什麼人，不出三日他便看穿了。還是待在這裡好。",
      "@vslord:zhugeliang,!vs:zhugeliang,with:simayi No. My father says that Zhuge Liang is working himself to death, {who}, and that we need only wait. It's dull, but it isn't hard.|不去。家父說，諸葛亮這樣勞累，活不長的，{who}，我們只要等着便成。悶是悶了點，倒也不費力氣。",
    ],
  },

  // ───────── How it is done on the mountain ─────────
  zangba: {
    spyAsk: ["Evening, {who}. I used to be a bandit, so I counted your guards on my way in. Only four? Your lord can't think much of you. Mine would.|{who}，我落過草，進門時順手數了數你的衛士。才四個？可見你主公沒把你當回事。我主公不會這樣。"],
    spyHear: [
      "That was a mountain bandit's whistle, {who}. You had it nearly right, so I came down to look. What do you want with an old bandit?|{who}，方才那聲口哨是我們山上的暗號，你差一點就吹對了。我便出來看看。找我這個老山賊，做什麼？",
      "@vslord:sunquan You crossed the lake by night, against the wind, {who}, for Sun Quan? You'd have made a good bandit. Sit down, and say your piece.|夜裡過湖，還頂着風，{who}，就為替孫權捎句話？你該去落草。坐，有話說吧。",
      "@vslord:lubu,!vs:lubu Lu Bu's sent for me, {who}? He never sends for anybody. He only wonders afterwards where they've all gone. What does he want?|呂布派人來請我，{who}？他從來不請誰，只會事後納悶，人都上哪去了。他要我做什麼？",
    ],
    spyPitch: [
      "Bring everyone who follows you, {who}: your uncles, your cooks, the lad who only plays the flute. We leave nobody behind. My word on it.|跟着你的人，都帶上，{who}。叔伯，伙夫，還有只會吹笛子的那個，一個不落。這話我敢擔保。",
      "@gold It's good gold, {who}. I bit it. Keep it, even if you say no. We bandits had a rule: a gift comes first, or else it's only wages.|金子是真的，{who}，我咬過了。你不答應，也歸你。我們山上的規矩：答應了才給，那叫工錢，不叫禮。",
    ],
    spyJoin: [
      "Yes. Now we'll do it as we did on the mountain, {who}. One bowl, one oath, and nobody mentions which side we were on. Pour.|好，我跟你走。就照山上的規矩辦，{who}：一碗酒，一句誓，從前各跟哪一邊，誰也不提。倒酒！",
      "@vslord:sunquan Yes. I've changed lords before, {who}, but I've never left a friend behind. They're all coming too. Tell Sun Quan to send boats. Big ones.|好，我去。主公我換過，{who}，朋友卻一個也沒丟下過。他們都要一起走。告訴孫權，派船來，要大的。",
    ],
    spyNo: [
      "No. When I was eighteen, they put my father in a cage, {who}, and thirty friends helped me to get him out. They all live here now.|不去。十八歲那年，家父被關進囚車，{who}，三十來個朋友陪我劫了出來。如今，他們都住在這城裡。",
      "@vslord:sunquan,lord:caocao No. Cao Cao gave me two provinces to look after, {who}, and he's never asked how many men I keep. Would Sun Quan ask? ...There you are.|不去。曹公把青徐二州託給我，{who}，從沒問過我手下有多少兵。換了孫權，問不問？……你看。",
      "@vslord:sunquan No. My lads get ill crossing a duck pond, {who}. If I put them on Sun Quan's ships, they'd mutiny. But thank you for asking.|不去。我那些弟兄，過個鴨塘都暈，{who}。上了孫權的船，準要造反。不過，多謝你跑這一趟。",
    ],
    spyTrap: ["You've tied your horse just where I should have, {who}, when I was a bandit. In those days I'd have bought you a drink. Now I'm the law.|{who}，你拴馬的地方，正是我當山賊時會拴的地方。早二十年，我請你喝酒。如今，我是官，你是賊了。"],
    spyCaught: ["Take your time, lads. I've been caught before, by better men than you. By the way, you've forgotten to tie my left hand.|弟兄們，慢慢來。從前捉過我的，比你們老練多了。對了，我左手你們忘了綁。"],
    spyCell: ["When I was a bandit and caught somebody, {lord}, we had dinner first, and then talked about the ransom. What do you do here?|我當山賊那時，捉了人，先請他吃頓飯，再談贖金，{lord}。你們這裡，是怎麼個辦法？"],
    spyLetter: ["{lord}: We've left you. My friends weren't happy here. We took nothing of yours but one goat, and the money for it is on the wall. Zang Ba.|{lord}：我們走了，弟兄們在這裡過不慣。你的東西，只牽走一頭羊，羊錢壓在牆頭磚下。臧霸。"],
  },

  // ───────── Sign for the keys ─────────
  mifang: {
    spyGo: ["Must it be me, my lord? What if {who} shouts for the guard? ...Oh, very well. Here are the keys to the stores. Would you sign for them?|非我去不可麼，主公？{who}若喊起人來，怎麼辦？……唉，好吧。這是庫房的鑰匙，請主公先畫個押。"],
    spyAsk: ["Don't shout, {who}! It's only Mi Fang. I look after the stores. I've never tried to win anybody over before. Do you begin, or do I?|{who}，別喊！是我，糜芳，管倉庫的。勸人過來這種事，我頭一回做。是你先說，還是我先說？"],
    spyPitch: [
      "It isn't difficult to change sides, {who}. You hand in one bunch of keys, and somebody gives you another. ...I've only thought about it.|換一邊，其實不難，{who}。交出一串鑰匙，再領一串罷了。……我只是想過，沒做過。",
      "@unhappy,with:guanyu Does your general say that he'll punish you when he comes back, {who}? Guan Yu says it to me. I can't sleep. ...Our rice is good, though.|你家主將可也說過，回來再治你的罪，{who}？關將軍對我說過，我夜裡睡不着。……不過，我們這裡米好。",
    ],
    spyCaught: ["Please write down that I came quietly! And please be careful with this cloak. It's borrowed, and I promised to give it back!|請記上：糜芳束手就擒，沒有反抗！還有，這件斗篷當心些，是借來的，我答應過要還人家！"],
  },

  // ───────── He was told that you would come ─────────
  liugui: {
    spyTrap: ["An old fortune-teller told me that a spy would come tonight, {who}. He is never wrong. I did so hope that he would be, just this once.|有位算命的老人早對我說，今夜必有細作來，{who}。他從沒算錯過。我多盼着，他也有錯的一回。"],
  },

  // ───────── Mud from below the dyke ─────────
  lengbao: {
    spyTrap: ["That's river mud on your shoes, {who}. Nobody goes down to the dyke at night but me. I'm planning a flood. ...Now I can't let you go.|{who}，你鞋上是堤下的泥。夜裡會到堤下去的，只有我，我打算放水。……哎呀，這下更不能放你走了。"],
  },

  // ───────── He was asleep ─────────
  dengxian: {
    spyTrap: ["I was asleep, {who}. For once in my life I was properly asleep, and then a spy comes and wakes me up! Take the spy away. And do it quietly.|我本來睡着了，{who}。難得睡熟一回，偏來了個細作，把我吵醒！帶下去。輕些，我還要睡。"],
  },
};
