// An officer who has walked out on his lord, in his own words, and the famous advisers who must judge such a guest (docs/VOICES.md).
export default {
  // ───────── those who changed sides ─────────

  // Proud and blunt. No lord was ever great enough for him, and he says so.
  lubu: {
    leave: [
      "@!grief,!fall {lord}: Lu Bu has gone. You gave me work that any captain could do. I am going to a lord who knows what I am worth. Lu Bu.|{lord}：呂布走了。你派給我的差使，隨便哪個校尉都做得。我去投識貨的主公。呂布。",
    ],
    plea: [
      "@!grief,!fall {lord} was afraid of me. No lord sleeps well who fears his own general. You do not look afraid. Give Lu Bu a place.|{lord}怕我。主公提防着自己的大將，夜裡誰也睡不安穩。看你不像怕我的樣子，便收下呂布罷。",
      "@turncoat You have heard that I change lords. It is true. Not one of them knew how to use me, and {lord} did not either. Do you?|你定是聽說過，呂布愛換主公。不錯。他們沒有一個懂得怎麼用我，{lord}也一樣。你懂不懂？",
    ],
    bring: [
      "@bare I bring no gift. I am the gift. Put me in front of your army with a halberd, and see how many come out to fight you.|禮物沒有，呂布這個人便是禮物。讓我提戟立在你陣前，你且看看，對面還有幾個敢出營。",
      "@own,item:redhare This is Red Hare, the fastest horse alive. They say: among men, Lu Bu, among horses, Red Hare. You may have both of us.|這便是赤兔馬。世人都說，人中有呂布，馬中有赤兔。今日兩樣一道歸你。",
      "@stole,!horse This is {item}. {lord} kept it locked in a chest, and nobody there was strong enough to deserve it. I give it to you.|這是{item}。{lord}把它鎖在箱子裡，那裡也沒人配用。我拿來了，送給你。",
    ],
    taken: ["Good! Send Lu Bu wherever the fighting is worst, and send nobody along to advise me. You will have your victory before dark.|好！哪裡的仗最難打，便派呂布去哪裡，別叫人跟着囉嗦。天黑之前，自有捷報。"],
    sentOff: ["You turn Lu Bu away? Then remember my face. When you see it next, I shall be on a horse, with an army behind me.|你不收呂布？那好，記住我這張臉。下回再見，我是騎在馬上來的，後頭還跟着大軍。"],
    lastWord: ["I came in with empty hands, and it still takes ten men to hold me. If I had my halberd, you would not dare to give this order.|我空着手進來，尚且要十個人才按得住。若有戟在手，這道令，你敢下麼？"],
  },

  // A soldier's soldier. He speaks of the men, and never complains for himself.
  zhangliao: {
    leave: [
      "@!grief,!fall {lord}: I have left you. My men ask me what they are dying for, and I can no longer give them an honest answer. Zhang Liao.|{lord}：遼去矣。弟兄們問我，這命究竟是為什麼拚的，我再也答不出一句實話。張遼。",
    ],
    plea: [
      "@!grief,!fall I did my duty by {lord}. But I saw too many good soldiers die for a lord who never learnt their names. I ask to serve you.|我盡本分跟隨{lord}。眼看多少好兒郎送了命，他卻連名字也叫不出一個。遼願投明公帳下。",
      "@lord:lubu,!grief,!fall Lu Bu is the bravest man alive, but he will not listen to those who care for him. I cannot watch him ruin himself. Let me serve you.|呂奉先之勇，天下無雙，偏偏真心待他的人，話一句也聽不進。我不忍看他自尋絕路，特來相投。",
      "@there:guanyu,!lord:guanyu Guan Yu serves you, and he would never bow to a small man. I needed no other proof. I have left {lord}. Let me serve beside him.|雲長在明公帳下。能教他低頭的，決不是小人物。我已辭了{lord}，願與他並肩效力。",
    ],
    bring: ["@bare I have no treasure. But I know how to make eight hundred men stand firm when ten thousand come at them. I can teach yours.|寶物沒有。八百人對上一萬人，怎樣才能不散，這個我懂，也能教給明公的兵。"],
    taken: ["Thank you, my lord. Tonight I shall eat with your soldiers and learn their names. When you need them to stand, they will, and so shall I.|謝主公。今夜我便與弟兄們同鍋吃飯，先把名字記熟。到了要緊關頭，他們站得住，我也站得住。"],
    sentOff: ["You have given me a plain answer, and that is more than {lord} ever did. I bear you no grudge. I shall leave at once.|明公答得乾脆，{lord}從不曾這樣痛快。遼並無怨言，這就告辭。"],
    lastWord: ["So be it. I have ordered many men to their deaths, and none of them begged me for mercy. I should be ashamed to beg now.|也罷。我派過許多人去赴死，沒有一個向我求饒。今日輪到我，也不求饒。"],
  },

  // Careful, steady, exact. He scouts the ground before he fights on it.
  xuhuang: {
    leave: [
      "@!grief,!fall {lord}: You send men into battle without scouts, and call it courage. I have buried too many of them. I leave your service. Xu Huang.|{lord}：不派斥候，便催人出戰，你說這叫膽氣。我替你埋的人太多了，不願再埋。就此辭去。徐晃。",
    ],
    plea: [
      "@!grief,!fall {lord} called me slow, because I study the ground before I fight on it. I ask to serve a lord who would rather win than hurry.|{lord}嫌我慢，只因開戰之前，我總要先看地勢。明公若是寧可打勝仗，也不圖一時痛快，晃願效力。",
      "@great A wise bird chooses its tree, they say, and a good officer his lord. I was slow to see it. I have left {lord}, and I choose you.|良禽擇木而棲，賢臣擇主而事。這個道理，晃醒悟得遲。今棄{lord}，來投明公。",
    ],
    bring: ["@bare I bring an axe, and the habit of checking every sentry twice a night. You will find the second worth more than the first.|晃只帶來一把大斧，還有一夜查兩回哨的習慣。對明公而言，後一樣更值錢。"],
    taken: ["I am grateful, my lord. You will have a report from me every evening. If the news is bad, it will say so in the first line.|謝主公收留。往後每晚必有軍報呈上。若是壞消息，晃寫在頭一行，決不遮掩。"],
    sentOff: ["You owe me no reasons. I shall be outside your lines before the next watch, and your sentries may come with me to make sure.|明公不必說明緣故。下一更之前，我便走出營界。若不放心，教哨兵跟着便是。"],
    lastWord: ["An army must have its laws. If this is yours, I shall not plead against it. Do it in good order, and let nobody jeer.|軍中不可無法。這若是明公的法度，晃不求情。只請行刑時肅靜，不要教人起鬨。"],
  },

  // An elegant tactician. He reads the ground, and people do not listen to him.
  zhanghe: {
    leave: [
      "@!grief,!fall {lord}: I showed you where our line would break. You thanked me, and did nothing. I shall not stay to watch it happen. Zhang He.|{lord}：我軍陣線會斷在哪裡，我早已指給你看。你道聲辛苦，便沒有下文。我不留下來看它斷。張郃。",
      "@lord:yuanshao,year>=201,!grief My lord: I begged you to save our grain at Wuchao, and you sent me to attack a camp instead. We lost both. I have gone. Zhang He.|主公：我苦勸先救烏巢的糧草，你偏派我去攻曹營。糧沒了，營也沒攻下。我走了。張郃。",
    ],
    plea: [
      "@!grief,!fall In {lord}'s council a smooth tongue counted for more than a sound plan. I ask to serve a lord who reads the map before he decides.|在{lord}那裡，計策好不如嘴巴巧。郃來相投，只求一位先看地圖、再下決斷的主公。",
      "@lord:yuanshao,year>=201,!grief Guo Tu's bad plan lost us the battle, so he told Yuan Shao that I was glad we had lost. I left before they could come for my head.|郭圖獻計失策，害我軍大敗，反向袁紹進讒，說我幸災樂禍。再不走，便輪到我人頭落地。",
    ],
    bring: ["@bare I have walked every road from here to {lord}'s gate, and I remember each hill. Give me a brush, and I will draw it all for you.|從這裡到{lord}城下，條條路我都走過，座座山我都記得。取筆來，我當場畫給明公看。"],
    taken: ["May I see your map, my lord? ...Ah. What you do here in five moves can be done in two. I am going to enjoy serving you.|可否借主公地圖一觀？……請看，這裡五步才走到的，兩步便夠。在主公帳下做事，想必痛快。"],
    sentOff: ["It is a pity. Your town stands on beautiful ground, and as I came in I was already planning how to defend it for you. Good day.|可惜。此城地勢極好，方才進門時，我已在盤算怎麼替明公守它。告辭。"],
    lastWord: ["I weighed every danger on the road here, and I thought that you were the smallest. I never made a worse mistake.|一路上種種凶險，我都盤算過，唯獨以為明公這裡最穩當。我平生失算，數這一回最大。"],
  },

  // A tired professional, who is always blamed for what others did.
  gaolan: {
    leave: [
      "@!grief,!fall {lord}: I did as I was ordered, and when it failed, I got the blame. I've gone. Find somebody else to blame next time. Gao Lan.|{lord}：我奉令行事，事敗了，罪名卻總落在我頭上。我走了，下回另找個人頂罪罷。高覽。",
      "@lord:yuanshao,year>=201,!grief My lord: You sent for me to be punished, for a battle that Zhang He and I had warned you not to fight. I am not coming back. Gao Lan.|主公：那一仗，張郃與我早勸你打不得。如今敗了，你卻召我回去問罪。我不回去了。高覽。",
    ],
    plea: [
      "@!grief,!fall I'm not a famous man. I did my job for {lord}, and other people's mistakes were laid at my door. I'd like to do the same job here.|我沒什麼名氣。在{lord}那裡，我做好了自己的事，別人的過錯卻都算在我頭上。我想換到這裡來做。",
      "@there:zhanghe,!lord:zhanghe Zhang He serves you now, and we have fought side by side for years. He has better judgement than I have. If he chose you, so do I.|張郃如今在明公這裡，我與他並肩打過多年的仗。論眼光，他比我強。他選了明公，我也跟着選。",
    ],
    bring: ["@bare One spear, two good legs, and no secrets. If I'd known any secrets, {lord} would never have let me out of the gate.|一桿槍，兩條腿，機密是沒有的。我若知道什麼機密，{lord}哪會放我走出城門。"],
    taken: ["That's a weight off my back. Give me a wall or a grain cart to guard, my lord, and you'll never need to worry about it again.|心上這塊石頭落地了。主公派我守牆也好，押糧也好，交給我，便不用再惦記。"],
    sentOff: ["I thought as much, and I don't blame you. Would somebody please tell the men at the gate, so that they let me out again?|我也料到了，不怪明公。煩請跟守門的說一聲，放我進來容易，放我出去也別為難。"],
    lastWord: ["I ran away from one lord so that I shouldn't be killed for nothing. And now this. ...Well, I tried. Be quick, please.|我逃出來，就是不想死得不明不白，誰知還是這樣。……罷了，好歹試過一回。手腳快些。"],
  },

  // Brilliant, greedy, boastful, and an old friend of everybody great.
  xuyou: {
    leave: [
      "@!grief,!fall {lord}: I gave you a plan to win the whole realm, and you asked who had paid me for it. I am taking it to somebody else. Xu You.|{lord}：我獻的計，能替你取天下，你卻問我收了誰的錢。好，這條計，我拿去獻給別人。許攸。",
    ],
    plea: [
      "@!grief,!fall {lord} had the cleverest man in the realm at his table, and never took his advice. I mean myself, of course. Will you do better?|{lord}座上有天下第一聰明人，卻從不聽他的話。那人自然就是我。明公可會高明些？",
      "@vslord:caocao I knew you when we were boys, and everybody called you A-man. I've left {lord}. You need an old friend who dares to tell you the truth.|你還叫阿瞞的時候，我們便一道在街上胡鬧了。我已離了{lord}。你身邊，正缺個敢說實話的老朋友。",
    ],
    bring: [
      "@bare,!fall I know where {lord} keeps his grain, how few men guard it, and how much their captain drinks. Now, are you glad that I came?|{lord}的糧草囤在哪裡，守兵多麼少，守將多麼貪杯，我全知道。怎麼樣，我來得好不好？",
      "@stole This is {item}. {lord} will tell you that I stole it. I say that he owed me at least that much for all my good advice.|這是{item}。{lord}定說是我偷的。依我說，他白聽了我那麼多計策，這一件只算酬勞。",
    ],
    taken: ["You won't regret it! I want a good house, good pay, and the seat next to yours. In return you will win, and I'll remind you why.|包你不後悔！我只要一座好宅子，一份厚俸，一個緊挨着你的座位。往後你打了勝仗，我自會提醒你是誰的功勞。"],
    sentOff: ["You're sending ME away? Write down today's date. In a year's time you'll want to know on which day you lost the realm.|你竟打發我走？把今天的日子記下來。過一年，你會想知道，天下是哪一天丟的。"],
    lastWord: ["Wait, wait! You haven't heard my plan yet! ...No? Then it dies with me, and you'll never know how easily you could have won.|慢着，慢着！我的計你還沒聽呢！……不聽？那它便隨我入土，你一輩子也不會知道，原來贏得那樣容易。"],
  },

  // He has survived every lord he served, and means to go on surviving.
  jiaxu: {
    leave: [
      "@!grief,!fall {lord}: I am leaving while we are still on good terms. Soon you would have begun to suspect me, and I know how that ends. Jia Xu.|{lord}：趁着彼此還客氣，我先走了。再過些時日，你便要對我起疑。起疑之後的事，我見過。賈詡。",
    ],
    plea: [
      "@!grief,!fall I have left {lord}, because his house will not stand for long, and I do not care to be inside when it falls. Yours looks solid.|我已離了{lord}。那座房子撐不了多久，塌的時候，我不想還在裡頭。明公這裡，看着結實。",
      "@turncoat I have served several lords, as you will have heard. Each was better off for as long as he took my advice. I offer you the same.|明公想必聽說過，我侍奉過好幾位主公。他們肯聽我話的時候，日子都過得不錯。今日，我來替明公效勞。",
    ],
    bring: ["@bare Only advice, my lord, and here is a first taste of it: do not trust me with anything important for a year. You see? It is good advice.|只帶來幾句忠告。明公先聽一句，看看成色：頭一年，要緊的事不要交給我。如何，這話可有道理？"],
    taken: ["You are kind, my lord. I shall speak when I am asked, and keep no secret company. You will never need to wonder about me.|主公厚意，詡記下了。問到我，我才開口；回到家，便閉門謝客。主公用我，儘可放心。"],
    sentOff: ["Very sensible. If you had been able to ask me, I should have advised the same. I shall go now, while there is still light on the road.|明公處置得當。若是早來問我，我也會這樣勸。趁着路上還看得清，我這就走。"],
    lastWord: ["Before you give the order, consider who will advise you tomorrow. ...No? Then I shall not argue. I never do when I am sure to lose.|下令之前，明公不妨想想，明日有事，去問誰。……心意已決？那我不多說了。沒有勝算的話，我從來不講。"],
    guestFor: [
      "Take {who} in, my lord. Nobody works so hard as a guest who is afraid of being sent away again. Such people are a bargain.|收下{who}罷，主公。做事最賣力的，莫過於生怕再被攆走的人。這樣的人，用着最划算。",
      "If you refuse {who}, my lord, somebody else will not. I would sooner have a clever stranger inside our gate than outside it, looking in.|主公不收{who}，自有旁人收。一個聰明的外人，與其教他在牆外往裡看，不如放在牆內。",
      "@stole,!fall Keep {who}, my lord, and write to {their} that we are only looking after {item}. One day it may buy us a truce.|留下{who}，主公。再給{their}去封信，就說{item}暫由我們保管。日後要講和，正用得着。",
    ],
    guestAgainst: [
      "Ask yourself, my lord, what {who} will tell the next lord about us. Some guests take away more than they bring. I should say no.|主公且想想，{who}到了下一家，會怎樣說我們。有些客人，帶走的比帶來的多。依我看，不收為妙。",
      "@stole,!fall,year>=197 I have left several lords, and never took so much as a spoon. That is why nobody came after me. {who} will be followed. Say no.|我離開過好幾位主公，連隻勺子也沒拿，所以從沒人來追。{who}卻必有追兵。主公，不可收。",
      "@able {who} is too good, my lord. Every victory will make your own officers more jealous, and you will have to choose. Spare yourself that.|{who}本事太大，主公。多立一回功，自家將領便多眼紅一分，到頭來你總得得罪一邊。何苦自找麻煩？",
    ],
  },

  // A man of his word: debts, promises, and the hour he said he would come.
  taishici: {
    leave: [
      "@!grief,!fall {lord}: I said that I would stay until I had repaid your kindness. It is repaid. I leave by daylight, by the main gate. Taishi Ci.|{lord}：慈說過，恩情還清之日，便是告辭之時。如今已還清，慈白日出城，走的是正門。太史慈。",
    ],
    plea: [
      "@!grief,!fall A man should take up his sword and do something the world will remember. Under {lord} mine was never drawn. I ask to draw it for you.|大丈夫生於世，當帶三尺劍立不世之功。在{lord}帳下，慈的劍從未出鞘。今願為明公拔劍。",
      "@lord:liuyao,!grief,!fall Liu Yao thought me too young to command, so he used me as a scout. I can do more than count campfires. I ask you for a chance.|劉繇嫌慈年輕，不肯用為大將，只派慈去探路。慈的本領不止於此，請明公給一個機會。",
    ],
    bring: ["@bare I bring a bow that has never missed, and a promise that I have never broken. Give me a task and a day, and I shall not be late.|慈只帶來一張弓、一句話。弓無虛發，話無虛言。明公派一件事，定一個日子，慈決不誤期。"],
    taken: ["You believed me with nobody to vouch for me. Then here is my word: as long as I serve you, no enemy will reach you past Taishi Ci.|不要人作保，主公便信了慈。慈也有一言相報：慈在一日，便沒有敵人能越過慈，到主公跟前。"],
    sentOff: ["I promised myself to accept your answer, whatever it was, and I do. Let me water my horse, and I shall be on my way.|來時慈便想好，成與不成，都聽明公一句話。既然不成，討一桶水餵馬，慈這就上路。"],
    lastWord: ["What I set out to do in this world is still undone. How can I die now? ...Tell them that Taishi Ci came to you openly, and alone.|平生之志未遂，奈何死乎！……請告訴世人，太史慈是孤身一人，光明正大來見你的。"],
  },

  // A swaggering river pirate with bells on his belt.
  ganning: {
    leave: [
      "@!grief,!fall {lord}: I'm off! You kept me tied up at the landing like an old ferry, and I'm a warship. Somebody else will let me sail. Gan Ning.|{lord}：甘某走了！我是條戰船，你偏拿我當破渡船，整日拴在碼頭上。自有人肯放我出江。甘寧。",
    ],
    plea: [
      "@!grief,!fall I'm no good at waiting, and {lord} does nothing else. If you've got boats, put me in the first one. If you haven't, I'll go and take some!|甘某最不會等，{lord}偏偏只會等。你有船，頭一條讓我上。沒有船，我去替你搶幾條來！",
      "@lord:huangzu,year>=204 I saved Huang Zu's life with one arrow. He still called me a river thief, and gave me no command. So I've left him. Will you give me one?|我一箭救了黃祖的命，他倒說：劫江之賊，豈可重用。我便不跟他了。你這兒，敢不敢用我？",
    ],
    bring: [
      "@own,item:jinfanbells Hear that? Those are my bells. The whole river used to get out of the way when it heard them. From now on they ring for you!|聽見沒有？這是我的鈴鐺。從前江上的人一聽見響，都趕緊讓路。往後，它替你響！",
      "@bare Two strong arms, and every sandbank and hidden creek from Shu to the sea. They're on no map. They're all in my head.|兩條好胳膊，外加從巴蜀到海口，每一處淺灘、每一條暗港。圖上都沒有，全在我腦袋裡。",
      "@stole,!horse {lord} told everyone that nobody could break into his strongroom. So of course I had to. Here's {item}. It's yours!|{lord}逢人便誇，他那庫房誰也進不去。這話說得，我能不去麼？這是{item}，歸你了！",
    ],
    taken: ["Ha! You won't be sorry! Give me a hundred riders and a dark night, my lord, and I'll bring you back the enemy's breakfast!|哈！你不會吃虧的！主公給我一百騎、一個黑夜，我把對面的早飯給你端回來！"],
    sentOff: ["No? Fair enough. The river's long, and there's a lord at every bend of it. One of them will have me. Look after your boats!|不收？也成。江那麼長，拐個彎就是一位主公，總有一個肯留我。看好自家的船！"],
    lastWord: ["When I came with a sword and a gang, everybody ran away. Today I come politely, with empty hands, and I lose my head for it!|從前我提着刀，帶着弟兄來，人人都躲。今日規規矩矩，空着手上門，倒把腦袋賠進去了！"],
  },

  // Bold and resentful. He wants the van, five thousand men, and the road that everybody laughs at.
  weiyan: {
    leave: [
      "@!grief,!fall {lord}: In council I told you how to win, and you said that Wei Yan talks too much. You will not hear another word. I have gone. Wei Yan.|{lord}：某在帳中獻策，你說魏延話太多。好，往後一句也聽不到了。某走了。魏延。",
    ],
    plea: [
      "@!grief,!fall {lord} always told me to wait, to be careful, and to stay behind the others. I've had enough. Put me in front, and I'll win for you.|在{lord}那裡，總叫某等着，叫某小心，叫某跟在別人後頭。某受夠了。讓某走在最前頭，某替你打勝仗。",
      "@lord:hanxuan,!grief,!fall Han Xuan is cruel, and he despises anyone better than himself. All Changsha goes in fear of him. I won't guard his wall. Take me in.|韓玄殘暴不仁，輕賢慢士，長沙人人提心吊膽。某不願替這種人守城，請收下魏延。",
    ],
    bring: ["@bare Bring me a map. Everybody says that no army can cross the mountains south of Chang'an. I've found a road. That is my gift to you.|拿張地圖來。長安以南的大山，人人都說大軍過不去，某卻找到了一條路。這條路，便是某的見面禮。"],
    taken: ["Nobody will ever tell you that Wei Yan is easy to live with. But they'll tell you that he was the first man through the gate. I swear it.|不會有人跟主公說，魏延好相處。可必定有人來報，破城時頭一個進去的是魏延。這話，某敢擔保。"],
    sentOff: ["You're afraid that I'd turn against you one day. Then say so! {lord} at least told me so to my face. ...Enough. I'm going.|你是怕某日後反你，怎不明說？{lord}好歹還敢當面講。……罷了，某走！"],
    lastWord: ["Who dares to kill me? ...You do? Then look at me while you give the order. I came here to win battles for you.|誰敢殺我！……你敢？那便看着某的眼睛下令。某來，本是要替你打勝仗的。"],
  },

  // Old, proud of it, and tired of being treated as old.
  huangzhong: {
    leave: [
      "@!grief,!fall {lord}: This morning you asked whether the stairs were too much for me. I ran down them, and out of your gate for good. Huang Zhong.|{lord}：今早你問老夫，爬樓梯吃不吃力。老夫一路跑了下去，跑出城門，不回來了。黃忠。",
    ],
    plea: [
      "@!grief,!fall {lord} put me with the baggage, because of my white beard. Give me that bow on your wall, and choose a target. Then judge me.|{lord}見老夫鬍子白了，便叫老夫去看守輜重。把牆上那張弓取來，明公指個靶子。射完了，再下定論。",
      "@lord:hanxuan,year>=208,!grief,!fall An enemy spared my life, so I would not shoot him, and Han Xuan wanted my head for it. I'll serve no such lord. Will you have an old man?|有人饒過老夫一命，老夫不肯暗箭傷他，韓玄便要砍老夫的頭。這樣的主公，不跟也罷。明公可肯收下老夫？",
    ],
    bring: [
      "@own,item:twostonebow My own bow. It takes two strong men to draw it, or one Huang Zhong. I was hitting the mark with it before your captains were born.|這是老夫自己的弓。旁人要兩條壯漢才拉得開，老夫一人就夠。帳下諸將還沒出世，老夫已用它百發百中。",
      "@bare Sharp eyes, a steady hand, and more battles than all your captains together. And old men sleep little, so I can take the night watch.|一雙好眼，一雙穩手，打過的仗比帳下諸將加起來還多。上了年紀睡得少，夜裡還能多值一班哨。",
    ],
    taken: ["Ha! Send me out with your youngest captain, my lord, and ask him at sundown which of us was out of breath. It won't be Huang Zhong!|哈哈！主公挑個最年輕的將官，同老夫一道出戰，日落時問問他，喘氣的是哪一個。反正不是黃忠！"],
    sentOff: ["Too old, am I? You didn't say it, but I saw you look at my beard. My horse isn't young either. Watch how fast we leave!|嫌老夫老了？你沒說出口，可老夫看見你瞧這把鬍子了。老夫的馬也不年輕，你看牠跑得快不快！"],
    lastWord: ["They all said that I was too old for war, so I meant to die in battle to spite them. I never thought that it would be in a hall.|人人都說老夫老了，上不得陣。老夫偏要死在陣上給他們看，沒想到，竟是死在這廳堂裡。"],
  },

  // He keeps an account of every kindness and every wrong, and pays both.
  fazheng: {
    leave: [
      "@!grief,!fall {lord}: I offered you ten years of good plans, and you had time for one afternoon. I shall take the rest to somebody else. Fa Zheng.|{lord}：我一肚子謀略，夠你用十年，你只肯聽一個下午。剩下的，我帶去給別人用。法正。",
      "@lord:liuzhang,!grief,!fall My lord: You are kind, but you cannot hold this land. Somebody will take it from you, and I mean to choose who. I have gone. Fa Zheng.|主公：你心腸好，可這片基業你守不住，遲早要歸別人。歸誰，不如由我來挑。我走了。法正。",
    ],
    plea: [
      "@!grief,!fall I shall be plain. {lord} is going to lose this war, and I do not care to lose with him out of good manners. You might win it.|我就直說了。這場爭天下的仗，{lord}贏不了，我也不想只為了禮數，陪着他輸。明公倒有幾分贏面。",
    ],
    bring: ["@bare,!fall Here is {lord}'s country, drawn from memory: the roads, the granaries, and the captains who are tired of him. Use it as you please.|這是我憑記憶畫的圖：{lord}境內的道路、糧倉，還有哪些將領對他已經灰心。明公拿去用罷。"],
    taken: ["Then I owe you a kindness, my lord, and I repay those even faster than insults. Send for a map and a lamp. We can begin tonight.|主公肯收留，這份恩情我記下了。我這個人，報恩比報仇還快。請取地圖、掌燈，今夜就開始。"],
    sentOff: ["As you wish. I remember how I am received at every door, the good and the bad. I shall remember this one. Goodbye.|隨明公的意。法正上過誰的門，受過怎樣的招待，好的壞的都記得。這一回，也會記得。告辭。"],
    lastWord: ["All my life I have paid people back in full, the kind and the unkind. You are the first whom I shall not live to repay. It annoys me.|旁人待我好也罷，壞也罷，我向來一一還清。唯獨你這一筆，我來不及還了，真叫人着惱。"],
    guestFor: [
      "Take {who}, my lord. Somebody who has been badly treated, and is then treated well, will work twice as hard to repay it. I am like that.|收下罷，主公。受過虧待的人，忽然有人厚待，必定加倍報答。{who}如此，我也如此。",
      "@vslord:liuzhang,!lord:liuzhang Nobody with a good head stays with Liu Zhang for long, my lord. {who} has left him, and that is recommendation enough. Say yes.|但凡有些頭腦的人，在劉璋那裡都待不久。{who}離了他，單憑這一點便信得過。主公，收下。",
      "@stole,!fall {their} is angry already, my lord, and sending {item} back will not cure that. So let us keep {who}, and get some good out of the anger.|{their}已經恨上我們了，送還{item}也消不了氣。主公不如留下{who}，總算不白挨這場恨。",
    ],
    guestAgainst: [
      "{who} has told us all about {their}'s faults, my lord, and not one of {who}'s own. I do not trust an account with only one side filled in.|{their}的過錯，{who}說了一大篇；自己的，一字不提。帳只記一頭，主公，這種帳我信不過。",
      "@grudge {who} came here over an old wrong, my lord, and I know that sort of memory, for I have it too. One day you will be in it. Say no.|{who}是記着舊怨出走的。這種記性，我也有。早晚有一日，主公也會被記上一筆。別收。",
      "@turncoat I looked into it, my lord. {who} has been well treated before, by more than one lord, and repaid none of them. I would not lend here.|我查過了，主公。厚待過{who}的主公，前後不止一位，一個也沒得到報答。這樣的人，恩情借不得。",
    ],
  },

  // Vain, well dressed, always listening to the wind.
  mengda: {
    leave: [
      "@!grief,!fall {lord}: I leave you with real tears. You never said that I had lost your favour, but your servants have stopped bowing to me. Meng Da.|{lord}：達含淚拜別。你沒有說過冷落我，只是府上的僕人，見了我已不再行禮。孟達。",
      "@lord:liubei,year>=220,!grief My lord: I did not send help to Guan Yu in time, and you will never forgive me. I have gone, while I still have a head. Meng Da.|主公：關將軍兵敗，達未及發兵相救，你必不肯饒我。趁這顆腦袋還在，我先走了。孟達。",
    ],
    plea: [
      "@!grief,!fall {lord} has no use for learning, manners, or good conversation. I am told that you value all three. So I have come to the right door.|學問、禮數、談吐，{lord}一樣也不看重。聽說明公樣樣看重，達便知道，這扇門走對了。",
    ],
    bring: ["@bare,!fall Three of {lord}'s captains are old friends of mine. We dine together, and we write. One word from you, and I shall write to them again.|{lord}手下有三位守將，都是我的酒友，常有書信往來。明公一句話，我便再給他們寫一封。"],
    taken: ["What a relief, my lord! Give me a town to govern, and I shall keep it so beautifully that you will boast of it to your guests.|主公肯收留，我這顆心才算放下！給我一座城，我必治得井井有條，教主公在賓客面前誇個不停。"],
    sentOff: ["Ah. You are saying no, and very gracefully. Please do not get up. I shall find another hall, and speak well of this one.|啊，這便是不收了，話倒說得十分周到。明公不必起身。我另尋去處，也會替這裡說幾句好話。"],
    lastWord: ["I chose the day, I chose the road, and I practised my speech. I forgot to ask what sort of man you were. I am sorry for it now.|日子挑好了，路挑好了，話也背熟了，獨獨忘了打聽明公是怎樣的人。如今後悔，也遲了。"],
  },

  // Young, tireless, always learning, with his mother in his thoughts.
  jiangwei: {
    leave: [
      "@!grief,!fall {lord}: I ask to march, and you tell me to rest. The realm is broken, and resting will not mend it. I have gone. Jiang Wei.|{lord}：維請戰，你總說該休養。天下分裂至此，光歇着是歇不好的。維去了。姜維。",
    ],
    plea: [
      "@!grief,!fall In {lord}'s army, a young officer who asks questions is suspected of plotting. I only want to do something great. Let me try it here.|在{lord}軍中，年輕人多問幾句，便被疑心圖謀不軌。維只是想做一番大事，求明公給個機會。",
      "@there:zhugeliang,!lord:zhugeliang Zhuge Liang serves you, and I've read every page of his that I could find. I've left {lord}. Give me any post that is near him.|諸葛先生在明公帳下。他的文章，凡能找到的維都讀過。維已離了{lord}，只求一個能就近請教他的差使。",
    ],
    bring: ["@bare,!fall I have found nine ways to cross {lord}'s border, and I know how to stop an army on eight of them. Shall we talk about the ninth?|{lord}的邊境，有九條路可以越過，其中八條，維知道該如何防守。明公可想聽聽第九條？"],
    taken: ["Then there is no time to lose, my lord! Give me your worst soldiers for one season. After that they will march wherever you point.|事不宜遲，主公！把最差的一營兵交給維，三個月後，主公指向哪裡，他們便走到哪裡。"],
    sentOff: ["I am disappointed, and I shall not hide it. But I have walked a long way for this chance, and I can walk on to the next one.|維不敢相瞞，心中確是失望。不過為了一個機會，遠路已走了這許多，再走一程也無妨。告辭。"],
    lastWord: ["There is so much to be done in the world, and I have hardly begun. Please let my mother know that I was not afraid.|天下要做的事還那麼多，維才剛起了個頭。煩請轉告家母，孩兒臨死，並不害怕。"],
  },

  // Horseman of the west: open ground, speed, and a family to avenge.
  machao: {
    leave: [
      "@!grief,!fall {lord}: I grew up on horseback, and you have kept me sitting in council for a month. I have gone where there is fighting. Ma Chao.|{lord}：馬超是馬背上長大的，你卻教我在堂上坐了一個月。我找有仗打的地方去了。馬超。",
      "@lord:zhanglu,year>=214,!grief,!fall Lord Zhang: Yang Song took a bribe to say that I was plotting against you, and you believed him. I cannot fight for you now. Ma Chao.|張師君：楊松收了人家的金銀，說我要造反，你竟信了。這仗，我沒法再替你打了。馬超。",
    ],
    plea: [
      "@!grief,!fall {lord} never wanted me, only my name on a banner. I want an enemy to charge, and a lord who lets me. Have you room for Ma Chao?|{lord}要的不是我，是旗上那個「馬」字。我要的是有仗可打，有人放手讓我衝。你這裡容得下馬超麼？",
      "@year>=212,!lord:caocao,!vslord:caocao,!grief,!fall Cao Cao killed my father and my brothers. {lord} would not march against him, so I left. If you mean to fight Cao Cao, put me in front.|曹操殺我父親兄弟，此仇不共戴天。{lord}不肯出兵，我便走了。你若要打曹操，請讓我打頭陣。",
    ],
    bring: [
      "@own,item:lionhelm Every tribe in the west knows this lion helm. When they see it beside your banner, they will come to you with their horses.|這頂獅盔，西涼各部無人不識。他們見它立在你的旗旁，便會趕着馬群來投。",
      "@bare One long spear. And nobody has ever caught me on horseback. Lend me a horse, and I'll show you now, in your own courtyard.|只有一桿長槍。騎馬追得上我的人，至今還沒有。借匹馬來，我就在你這院子裡跑給你看。",
    ],
    taken: [
      "Then I'm nobody's guest any more! I was so tired of that. Tell me who your enemies are, and I'll ride at them tomorrow morning.|好！寄人籬下的日子，我過夠了。從今往後，你的敵人便是我的敵人。是誰？明早我就殺過去。",
      "@vslord:liubei To meet a true lord at last is like seeing the clouds part and the blue sky open. I will follow you, Lord Liu, wherever you ride.|今遇明主，如撥雲霧而見青天！往後使君去哪裡，馬超便跟到哪裡。",
    ],
    sentOff: ["So I must ride on again. I have done it before, alone, and in the snow. Give me back my spear at the gate, and I'll trouble nobody.|又要上路了。孤身一人，風雪裡我也走過。到城門口把槍還我，我不為難誰。"],
    lastWord: ["I have cut my way through whole armies. And now I walk into one quiet hall with empty hands, and this is where I die.|千軍萬馬，我都衝得過去。偏是空着手走進這一間靜悄悄的廳堂，把命送了。"],
  },

  // Plain, grave, and loyal. Leaving anybody shames him.
  pangde: {
    leave: [
      "@!grief,!fall {lord}: I am leaving, and I am not proud of it. I can no longer give you my whole strength, and to give half would be a lie. Pang De.|{lord}：我走了，這不是什麼光彩的事。我再不能為你使出全力，只使一半，便是騙你。龐德。",
    ],
    plea: [
      "@!grief,!fall I do not change lords easily, and I will not speak ill of {lord}. But he stopped trusting me. I cannot fight for a man who is watching me.|我不輕易換主，也不說{lord}的壞話。只是他不再信我了。我在陣前拚命，他在背後防着我，這仗沒法打。",
      "@there:machao,!lord:machao Ma Chao serves you. We rode together in the west when we were young. I have left {lord}. Let me ride beside him again, for you.|馬超在明公帳下。年輕時，我與他在西涼並轡殺敵。我已離了{lord}，求明公讓我再與他並肩，為你出力。",
    ],
    bring: ["@bare Only this: I never leave a battle before it is over. If you doubt it, order me a coffin, and I shall carry it to the field with me.|只有一條：仗不打完，我決不下陣。明公若不信，打口棺材來，我抬着它上陣。"],
    taken: ["Thank you, my lord. I am not good at speeches. When a battle goes badly, look at the worst place in the line. You will find me there.|多謝主公。我不會說話。日後打仗，陣上哪裡最吃緊，主公往哪裡看，我必在那裡。"],
    sentOff: ["I understand. You cannot look into a stranger's heart, and I have no way to show you mine. Thank you for hearing me. I shall go.|我明白。人心隔肚皮，我也沒法剖開給明公看。多謝聽我把話說完，我這就走。"],
    lastWord: ["A brave general does not run from death, and a true man does not buy his life with his honour. I see that I die today. Strike.|勇將不怯死以苟免，壯士不毀節而求生。今日，便是我的死日了。動手罷。"],
  },

  // Ma Chao's quiet cousin. He looks after the horses, the rear, and everybody's children.
  madai: {
    leave: [
      "@!grief,!fall {lord}: I've gone. I think it will be a week before anybody misses me, and that is why I'm going. The oats are in the second shed. Ma Dai.|{lord}：我走了。大概要過好幾天，才有人發覺少了我。走，也正是為此。馬料在第二間棚裡。馬岱。",
    ],
    plea: [
      "@!grief,!fall {lord} liked officers who shout. I look after what they forget: the rear, the horses, the wounded. Every army needs one of me.|{lord}愛用嗓門大的。我管的，是他們顧不上的事：後隊、馬匹、傷兵。哪支軍隊都少不了這麼一個人。",
      "@there:machao,!lord:machao,year>=212 My cousin Ma Chao is here, and there are very few of our family left. I've come away from {lord} to be with him. Please let me stay.|兄長馬超在這裡，我們馬家，已沒剩下幾個人了。我離了{lord}，只為同他在一處。求明公容我留下。",
    ],
    bring: ["@bare I've nothing to show you. But I can hear through a wall if a horse is lame, and none of my patrols has ever been lost.|能擺出來看的東西，沒有。不過馬瘸不瘸，我隔着牆也聽得出。我帶出去的巡哨，也沒丟過一隊。"],
    taken: ["That is good of you, my lord. You needn't find me a great post. Give me the work that nobody else wants, and you'll find it done.|謝主公。不必替我找什麼要職。旁人不願做的事，只管交給我，做完了我來回話。"],
    sentOff: ["It's all right, truly. I'm used to the back of the column. I'll wait on the road for the next caravan, and ride behind that.|不要緊，真的。我走後隊走慣了。到路上等一等，有商隊經過，我便跟在他們後頭走。"],
    lastWord: ["My horse is tied up at your gate. Somebody must feed him. He's shy of strangers, so please talk to him a little first.|我的馬拴在城門邊，得有人餵。牠怕生，請先同牠說幾句話，牠就肯吃了。"],
  },

  // An honest counsellor who never learnt to nod.
  huangquan: {
    leave: [
      "@!grief,!fall {lord}: Three times I told you an unwelcome truth, and each time I was seated further from you. I can do no more good here. Huang Quan.|{lord}：權進了三回逆耳之言，座位便往後挪了三回。再留下去，於你無益。就此拜別。黃權。",
    ],
    plea: [
      "@!grief,!fall I once told {lord} that an officer who always agrees is of no use to him. He prefers that kind. I ask to serve you, and to argue at times.|我對{lord}說過，只會點頭的臣子，留着無用。他偏愛留那一種。權願為明公效力，也免不了要唱反調。",
    ],
    bring: ["@bare,!fall I know which passes into {lord}'s land can be held by a hundred men, and which cannot. I repaired the walls there myself.|通往{lord}地界的隘口，哪幾處百人可守，哪幾處守不住，我一清二楚。那裡的關牆，都是我督修的。"],
    taken: ["In council I shall speak plainly, my lord, and outside it I shall be silent. Nobody will ever hear my doubts before you do.|在堂上，權有話直說；出了堂，一字不提。權若有什麼疑慮，主公必是頭一個聽到。"],
    sentOff: ["A lord who is careful whom he trusts does his people a service, so I cannot complain. I wish you well, and I take my leave.|明公用人謹慎，是百姓之福，權不敢抱怨。願明公珍重，權告辭了。"],
    lastWord: ["Let it be written down as it happened: I came by daylight, and I hid nothing. My family need not be ashamed of me.|請史官照實寫下：黃權白日而來，一事不瞞。家中老小，不必為我羞愧。"],
  },

  // Intense, bitter, too clever to be happy. He tells lords the truth, and leaves them.
  chengong: {
    leave: [
      "@!grief,!fall {lord}: I told you what the enemy would do next, and you preferred to ask your relations. I shall not be here when he does it. Chen Gong.|{lord}：敵人下一步要做什麼，我說了。你不信，去問自家親戚。他動手那日，我不在這裡了。陳宮。",
      "@lord:caocao,year>=190,!grief Mengde: I gave up my office and my family to follow you, because I thought that you would save the realm. I was wrong about you. Chen Gong.|孟德：當年我棄官拋家隨你，只當你能拯救天下。我看錯人了，就此別過。陳宮。",
    ],
    plea: [
      "@!grief,!fall {lord} praised my plans, and never used one of them. I am proud, I am usually right, and I am tired. Let me be of use to somebody.|{lord}誇過我的計，卻一條也沒用過。我性子傲，料事也常料中，如今只覺得累。求明公用一用我。",
      "@lord:lubu,!grief,!fall I would tell Lu Bu how to win, and he would agree. Then he went home to his wife, and came back with a different plan. I have had enough.|我教呂布怎樣取勝，他點頭稱是。回一趟後堂，聽夫人幾句話，便又變了卦。我受夠了。",
    ],
    bring: [
      "@bare,year>=190,!lord:caocao,!vslord:caocao I can tell you what Cao Cao will do before he does it. I travelled with him when he had nothing, and I have watched him ever since.|曹操下一步要做什麼，我能事先告訴你。他一無所有時，我與他同行過一程，此後一直看着他。",
      "@bare My head, and nothing else. {lord} kept it to decorate his council. I should be obliged if you would give it some hard work.|我只帶來這顆腦袋。{lord}拿它擺在議事堂上裝門面。明公若肯用，儘管往苦裡用。",
    ],
    taken: ["Within a month you will be angry with me, my lord, because I shall tell you the truth. I promise that I shall go on telling it.|不出一月，主公必會惱我，因為我只說實話。惱歸惱，我答應你，照樣說下去。"],
    sentOff: ["You are making a mistake. I do not say it out of temper. When I see a mistake, I cannot help pointing it out. I shall go.|你這一步走錯了。我不是賭氣，只是見了錯處，便忍不住要說。告辭。"],
    lastWord: ["When I came in and saw your face, I knew how this would end, and I stayed. I was tired of being the one who always leaves.|進門一看你的臉色，我便知道結局，可我沒走。這一輩子，總是我離開別人，我倦了。"],
    guestFor: [
      "@!fall Nobody walks out for nothing, my lord. Take {who} in, and ask what went wrong there. It will show us where {their} is weak.|沒有人會無緣無故出走，主公。收下{who}，問明那邊出了什麼事，{their}的弱點也就清楚了。",
      "@vslord:caocao,!lord:caocao,year>=190 I left Cao Cao too, my lord. It is not easy, for he is charming. {who} must have a conscience to have done it. Say yes.|主公，我也離開過曹操。此人最會籠絡人，要走並不容易。{who}走得了，必是個有良心的人。收下罷。",
      "@unhappy {who} was never listened to, my lord. I know what that is. Such a person will do anything for the first lord who listens.|{who}的話，從沒有人肯聽。這滋味我知道，主公。誰頭一個肯聽，這樣的人便肯替誰賣命。",
    ],
    guestAgainst: [
      "This is too easy, my lord. Nobody sent for {who}, and here is exactly what we needed. I do not trust such good luck, and nor should you.|來得太容易了，主公。沒人去請，我們正缺什麼，{who}便送上門來。這樣的好運，我信不過，主公也莫信。",
      "@vslord:caocao,!lord:caocao Cao Cao never loses anybody by accident, my lord. Ask yourself what {who} has been told to look for in this house. Send {who} back.|曹操從不會無意間丟了人，主公。他派{who}來這裡，是要看些什麼？把{who}送回去。",
      "@turncoat {who} has done this before, my lord, and was no doubt very sorry each time. I beg you not to be the next lord who believes it.|這種事，{who}不是頭一回做了，想必回回都說得十分懇切。主公，我求你，別做下一個相信的人。",
    ],
  },

  // The White Tiger, bandit king of the southern hills. He bargains about everything.
  yanbaihu: {
    leave: [
      "@!grief,!fall {lord}: I'm off! In my own hills I was a king, and here I have to ask before I eat! The pillow was mine, so I took it. Yan Baihu.|{lord}：俺走了！俺在山裡好歹稱過王，到你這兒，吃頓飯還得先通報！枕頭是俺自己的，帶走。嚴白虎。",
    ],
    plea: [
      "@!grief,!fall I've left {lord}! Too many rules! I'll serve you, and I don't ask much. Shall we split the land in half? ...A third? ...Fine, one bed.|{lord}那兒規矩太多，俺不幹了！俺來投你，要的不多，地盤咱倆平分？……三成？……行，給張床就成。",
    ],
    bring: [
      "@bare I know every robber in the southern hills, and most of them owe me money! One whistle, and you'll have an army. A hungry army.|南邊山裡的好漢，俺個個認得，一大半還欠俺錢！俺吹聲口哨，你就有一支人馬。就是能吃了點。",
      "@stole,!horse,!weapon,!armour Look, {item}! I walked out with it under my coat, and I wished the guard good night. {lord}'s guards are no use at all!|看，{item}！俺揣在懷裡往外走，還跟守門的道了聲晚安。{lord}的守衛，一點用也沒有！",
    ],
    taken: ["You mean it? Then no halves and no thirds, you can have the whole of me! Who's bothering you? The White Tiger will go and roar at him!|當真收下俺？那不平分了，整個人都歸你！誰惹你心煩？指給俺看，俺白虎去吼他一通！"],
    sentOff: ["Not even a corner of the stable? ...All right, I'm going. I've been thrown out of better places! ...No, I haven't. This is the nicest one.|馬棚裡給個角落也不行？……好好好，俺走。更氣派的地方，俺也被人攆過！……沒有。就數你這兒最氣派。"],
    lastWord: ["Can't we agree on something in between? ...No? My brother always said that I'd trust anyone who gave me a good dinner.|就不能各讓一步？……不能？俺兄弟早說過，誰給俺一頓好飯，俺就信誰，早晚要壞事。"],
  },

  // A modest small officer, who once helped a better man to get away.
  sufei: {
    leave: [
      "@!grief,!fall {lord}: I was never important, so you will hardly miss me. I could not go on with this work and still respect myself. Su Fei.|{lord}：蘇飛本是小人物，走了於你無損。只是這差事再做下去，我自己也看不起自己。蘇飛。",
    ],
    plea: [
      "@!grief,!fall I have no great name. I told {lord} about officers who were better than I am, and he used none of them. After that, I could not stay.|我沒有什麼名聲。比我強的人，我向{lord}舉薦過好幾個，他一個也不用。從那以後，我便待不下去了。",
      "@there:ganning,year>=204 Gan Ning serves you. I once helped him to leave a lord who was wasting him, and he told me to come to him if I ever needed a friend.|甘寧在明公帳下。當年他懷才不遇，是我設法放他走的。他說過，日後我若有難處，便來找他。",
    ],
    bring: ["@bare I know the river crossings in {lord}'s country, and I am steady with a boat. It is not much, but none of it is a lie.|{lord}那邊的渡口，我都熟，撐船也還穩當。就這一點本事，可句句是實話。"],
    taken: ["Thank you, my lord. I had made ready for a no, and I have nothing prepared for a yes. I shall look after your boats as if they were mine.|謝主公。我只備好了被回絕該說的話，沒備別的。往後主公的船，我會當成自己的一樣照看。"],
    sentOff: ["Of course. You do not know me, and I should have wondered at a quick yes. I am sorry to have taken up your time. Goodbye.|應當的。素不相識，一口答應下來才奇怪。耽誤明公許多工夫，告辭了。"],
    lastWord: [
      "Nobody ever thought me important enough to kill. I suppose that it is an honour. May I sit down for a moment first?|從沒有人覺得我重要到非殺不可。今日也算抬舉我了。容我先坐一坐，可好？",
      "@there:ganning,year>=204 Gan Ning will come to beg for my life, and he will be too late, and he will weep. Tell him that he owes me nothing.|甘寧必會來替我求情，可惜趕不上了，他定要大哭一場。告訴他，他不欠我什麼。",
    ],
  },

  // Keeper of keys and stores, always afraid of being shouted at.
  mifang: {
    leave: [
      "@!grief,!fall {lord}: I counted the stores, and some of the grain is missing. You would have shouted at me. I can't bear it again, so I've gone. Mi Fang.|{lord}：庫房我點過了，糧食少了些。你知道了必定又要罵我。我實在受不了，只好走了。糜芳。",
      "@with:guanyu,!grief,!fall {lord}: Guan Yu says that he will punish me when he comes back, and you always take his side. I shan't be here. Mi Fang.|{lord}：關將軍說了，回來便要治我的罪，你又總是向着他。我不敢等他回來。糜芳。",
    ],
    plea: [
      "@!grief,!fall I'm not a brave man, sir, but I'm a careful one. {lord} frightened me more than the enemy did. I hope that you are not like that.|明公，我膽子不大，做事倒還仔細。在{lord}手下，我怕他比怕敵人還多。盼明公不是這樣的人。",
    ],
    bring: [
      "@bare,!fall I looked after {lord}'s stores. I know what is really in them, and I know what he thinks is in them. The two lists are not the same.|{lord}的庫房是我管的。裡頭真有什麼，他以為有什麼，我都知道。這兩本帳，對不上。",
      "@stole,!horse I still had the key, so I took {item}. I've felt sick about it all the way here. Please, put it somewhere that I can't see it.|鑰匙還在我手裡，我便把{item}帶出來了。這一路上心裡發慌。求明公快收起來，別讓我再看見它。",
    ],
    taken: ["Oh, thank Heaven! I mean, thank you, my lord. I'll keep your stores in order, and if one sack is missing, I'll tell you myself.|謝天謝地！……不，多謝主公。庫房交給我，必定一絲不亂。哪怕少了一袋米，我也自己來報。"],
    sentOff: ["Yes. Yes, I see. Only, I don't know these roads, and I'm alone... No, no, I'm going. I'm sorry to have troubled you.|是，是，我明白。只是這裡的路我不熟，又是孤身一人……不，不，我這就走。打擾明公了。"],
    lastWord: ["My brother told me never to leave home, and he is usually right. Please don't let him hear of this from a stranger.|家兄勸過我，千萬別離家。他說的話，多半是對的。這件事，別教他從外人口裡聽到。"],
  },

  // A small garrison commander whom nobody ever thanked.
  fushiren: {
    leave: [
      "@!grief,!fall {lord}: I guarded your gate in all weathers, and every letter that I had from you was a complaint. This one is mine. I've left. Fu Shiren.|{lord}：不論寒暑，我替你守門，你的來信卻封封都是責備。這一封，輪到我寫。我走了。傅士仁。",
      "@with:guanyu,year>=219,!grief,!fall {lord}: A fire broke out in my camp, and Guan Yu had me beaten for it in front of my own men. I can't command them after that. Fu Shiren.|{lord}：營中失火，關將軍當着全營打了我一頓軍棍。往後弟兄們哪還聽我的？我走了。傅士仁。",
    ],
    plea: [
      "@!grief,!fall When I did well, {lord} never heard of it. When I did badly, he never forgot it. I'd like to begin again, where nobody knows me.|在{lord}那裡，事做好了，沒人報上去；做壞了，沒人肯忘記。我想找個沒人認得我的地方，從頭來過。",
    ],
    bring: ["@bare,!fall I know {lord}'s gates, and at what time of night the sentry is cold and hungry, and thinks only of his bed. I was that sentry.|{lord}的城門怎麼守，夜裡幾時守兵又冷又餓、只想着被窩，我全知道。那個守兵，就是我。"],
    taken: ["You'll have me? Me? ...Then put me on the smallest gate that you've got, my lord. I'll guard it as if it were the palace.|當真收我？……那請主公把最小的一座城門交給我。我當它是皇宮的門來守。"],
    sentOff: ["No. Of course not. It's never yes, not for me. ...I don't blame you. I'm used to it. Which way is out?|不收，那是自然。輪到我，從來沒有「收」字。……我不怨你，我慣了。從哪邊出去？"],
    lastWord: ["At least write my name down properly. It's Fu Shiren. All my life the clerks have got it wrong, and nobody cared.|名字好歹寫對了，傅士仁。一輩子叫書吏寫錯，也沒人在意。"],
  },

  // Forgetful, simple, good-natured.
  songxian: {
    leave: [
      "@!grief,!fall {lord}: I've gone, because you have forgotten my pay three times. I forget a lot of things myself, but I never forgot that. Song Xian.|{lord}：我走了，因為我的餉，你忘了三回。我也愛忘事，可這件事從來忘不了。宋憲。",
    ],
    plea: [
      "@!grief,!fall {lord} gives one order at breakfast and another at supper, and beats me when I mix them up. I'd like a lord with one order at a time.|{lord}早上一道令，晚上又一道，我弄混了，他便打我。我想跟個一回只下一道令的主公。",
      "@lord:lubu,!grief,!fall Lu Bu cares only for his wife. To him we officers are no more than grass under his feet. I've had enough of being grass.|呂布只戀妻子，視我等如草芥。這根草，我當夠了。",
    ],
    bring: ["@bare I had a present for you. I really did! I put it down at the last well when I stopped to drink. ...Well, you can have me.|我給你備了份禮，真備了！路上在井邊喝水，隨手一放……唉，那就只剩我這個人了，你收着罷。"],
    taken: ["I'm in? I'm in! Tell me where to stand, my lord, and I'll stay there till somebody tells me to stop. I'm very good at that.|收了？真收了！主公叫我站哪兒，我就站哪兒，沒人發話，決不挪窩。這個我最拿手。"],
    sentOff: ["Oh. I practised what to say if you took me. I forgot to practise the other thing. ...Goodbye, then. That's what one says.|哦。你收了我該怎麼說，我路上練過。不收該怎麼說，忘了練。……那，告辭。是這麼說的罷？"],
    lastWord: ["Wait! The man at the gate told me to come in, and I thought that meant it was all right. I never do understand people.|等等！門口的人叫我進來，我還當是沒事了。……旁人的話，我這輩子就沒聽明白過。"],
  },

  // Good with horses, unlucky with lords.
  houcheng: {
    leave: [
      "@!grief,!fall {lord}: I've left. I said that I was sorry, for something that wasn't even my fault, and you shouted at me all the same. Hou Cheng.|{lord}：我走了。那件事本不怪我，我也賠了不是，你還是罵個不停。侯成。",
      "@lord:lubu,year>=198,!grief General: I sent you wine as a present, and you wanted my head for it. The others had to kneel and beg for me. I've gone. Hou Cheng.|將軍：我好心送幾壺酒，你便要砍我的頭，害得弟兄們跪了一地求情。我不敢再待了。侯成。",
    ],
    plea: [
      "@!grief,!fall {lord} hits first, and asks afterwards. I'm a good officer, sir, but I can't watch the enemy when I'm always watching my own lord.|{lord}是先動手，後問話。明公，我當差不差，可成天提防着自家主公，哪還顧得上看敵人？",
    ],
    bring: [
      "@stole I've brought you {item}. I only meant to have a look at it. Then I was outside the gate with it, and it was too late to go back.|我帶來了{item}。本來只想看一眼，看着看着，人已到了城外，回不去了。送給你罷。",
      "@own,horse {item} is my own horse, I swear it. Whenever I ride in on a good one, everybody thinks that I stole it.|{item}是我自己的馬，我敢起誓。我一騎好馬進門，人人都當是偷來的。",
      "@bare No treasure. But I can tell a good horse from a bad one by the way it breathes, and I can cure most of the bad ones.|寶物沒有。不過馬好馬壞，我聽喘氣便知道。十匹病馬，我治得好八九匹。",
    ],
    taken: ["You won't regret it, my lord! Let me look after your horses. By spring they'll be fatter, and there'll be more of them.|你不會後悔的，主公！馬交給我來養。明年開春，匹匹都長膘，數目也只多不少。"],
    sentOff: ["I see. I'll be going, then. Could I ride out by myself, please, and not be marched out by guards? My back is still sore.|明白了，那我走。能不能讓我自己騎馬出去，別叫人押着走？我這背上的傷還疼着呢。"],
    lastWord: ["I ran away from a beating, and got this instead. My mother said that I'd only ever be lucky with horses. She was right.|躲過一頓打，倒把命搭上了。我娘說過，我這輩子，只在馬上頭有運氣。真叫她說中了。"],
  },

  // Sulky and sorry for himself. All he wants is for somebody to notice.
  weixu: {
    leave: [
      "@!grief,!fall {lord}: You'll say that you never noticed I was unhappy. That is exactly why I've gone. Send somebody after me, if you're sorry. Wei Xu.|{lord}：你必說，從沒看出我不痛快。我走，就是為這個。你若後悔，便派人來追。魏續。",
      "@lord:lubu,!grief,!fall General: You gave me Gao Shun's men, and gave them back to him before every battle. Everybody laughed at me. I've gone. Wei Xu.|將軍：你把高順的兵撥給我，一到打仗又還給他帶。人人都笑話我。我走了。魏續。",
    ],
    plea: [
      "@!grief,!fall In all my time with {lord}, nobody ever asked me what I thought. I'd like to serve a lord who asks. Once a year would do.|跟着{lord}這些日子，從沒有人問過我一句：你怎麼想？我想跟個肯問的主公。一年問一回也成。",
    ],
    bring: ["@bare,!fall I know which of {lord}'s captains can't stand each other. I sat between two of them at every dinner, and heard both sides.|{lord}手下哪些將領彼此看不順眼，我最清楚。每回吃飯，我都夾在兩個中間，兩邊的話都聽全了。"],
    taken: ["You said yes at once! Nobody ever does that. ...I'll be useful, my lord. And when I am, would you say so in front of people?|你一口就答應了！從沒有人這樣待我。……我會派得上用場的，主公。到時候，在人前誇我一句，成麼？"],
    sentOff: ["I knew it. On the way here I said to myself: Wei Xu, they won't want you, and you'll have to say thank you. ...Thank you.|我就知道。路上我還對自己說：魏續，人家必定不要你，你還得道聲謝。……多謝。"],
    lastWord: ["Will somebody tell my family? They never thought much of me. Say that I was very calm. They won't believe it, but say it.|會有人給我家裡報信麼？他們向來看不起我。就說我臨死，神色很鎮定。他們不會信，可還是說一聲。"],
  },

  // A blunt hired sword. He says what other turncoats only think.
  haomeng: {
    leave: [
      "@!grief,!fall {lord}: I've gone. I don't think that you can win, and you don't pay on time. I could have put up with one of those. Hao Meng.|{lord}：我走了。照我看，你打不贏，發餉又老是拖。只佔一樣，我還能忍忍。郝萌。",
    ],
    plea: [
      "@!grief,!fall I won't tell you a sad story. {lord} is going to lose, and I don't think that you are. I want to be on the side that lasts the longest.|苦情話我不說了。{lord}遲早要敗，你看着不像。我只想跟着撐得最久的那一邊。",
    ],
    bring: ["@bare One sword and one helmet. I've heard every fine speech that a lord can make, so leave yours out, and just tell me the pay.|一把刀，一頂盔，別的沒有。主公們的豪言壯語，我全聽過了。你那番話不必講，把餉錢說清楚就行。"],
    taken: ["Good. Pay me on time, and I'll stand where you put me, whatever comes at me. That's a plain promise. I keep those.|成。按時發餉，你叫我站哪兒，來什麼我都頂着。這是句大白話，大白話我守得住。"],
    sentOff: ["No bargain, then. You've seen what's for sale, and you don't want it. I'll try the next town. Somebody always needs a sword.|那便是買賣不成了。貨你看過，不想要。我去下一座城問問，總有人缺把刀。"],
    lastWord: ["I always say that a man who walks into a strange hall unarmed is asking to be killed. Today I forgot it. Get on with it.|我一向說，空着手進生人的門，就是找死。今日自己倒忘了。動手罷。"],
  },

  // Keeper of walls. He weeps over what he could not hold.
  wenpin: {
    leave: [
      "@!grief,!fall {lord}: Your wall has kept out every enemy. Twice I shut the gate against danger, and you ordered it opened. I cannot guard it so. Wen Pin.|{lord}：你的城牆，擋住了所有敵人。可我兩回關上城門，你兩回下令打開。這樣，我守不了。文聘。",
    ],
    plea: [
      "@!grief,!fall I am not proud of leaving {lord}, and I shall make no speeches about it. He would not let me do my duty. I ask you for a duty that I can do.|離開{lord}，我並不覺得光彩，也不想多說。他不讓我盡本分。只求明公給我一份盡得了的本分。",
      "@fall I was given {lord}'s border to guard, and I failed, and now it is all gone. I was too ashamed to come to you any sooner.|為人臣而不能使其主保全境土，心實悲慚。{lord}已敗，我無顏早來相見，故而來遲。",
    ],
    bring: ["@bare I know how a town is lost: the gate is opened too soon, or nobody has cleaned the wells. Give me yours, and I shall see to it all.|城是怎樣丟的，我看得多了：有的是門開早了，有的是井沒人淘。明公給我一座城，這些事我件件管好。"],
    taken: ["Forgive me, my lord. I am grateful, and I am grieving, and you can see both. Tomorrow you will see only the first. Where is your border?|主公恕罪。我心裡又感激，又難過，都寫在臉上了。到明日，便只剩感激。主公的邊境在哪裡？"],
    sentOff: ["I left my post, and so you do not trust me with yours. I should have said the same in your place. I shall go quietly.|我離了自己的守地，明公便不放心把守地交給我。換了我，也是這樣說。我自會靜靜地走。"],
    lastWord: ["I should have died on my own wall, with my face to the enemy. That is the only thing I regret. I am ready.|我本該死在自己守的城牆上，面朝着敵人。平生憾事，只此一件。來罷。"],
  },

  // Strict to the letter. He never moved without an order until today.
  yujin: {
    leave: [
      "@!grief,!fall {lord}: By your law I had an old friend put to death. Then your cousin broke the same law, and you let him off. I have left. Yu Jin.|{lord}：奉你的軍法，我斬過自己的故交。你的親戚犯了同一條，你卻放過了。我就此辭去。于禁。",
    ],
    plea: [
      "@!grief,!fall All that I did for {lord}, I did by order. In the end the orders made me ashamed. I ask you for orders that I can carry out with my head up.|我替{lord}做事，件件依令而行。到後來，那些軍令教我抬不起頭。求明公給我些問心無愧的軍令。",
    ],
    bring: ["@bare I bring the standing orders for an army of thirty thousand men, with nothing left out. I wrote them myself, over many years.|我帶來三萬人馬的營規軍令，一條不缺。都是我親手寫的，寫了許多年。"],
    taken: ["Then please have my name entered in the rolls today, my lord, with the date. I like to know exactly when a duty begins.|那請主公今日便把我的名字登入名冊，寫明日子。一份職責從哪天算起，我要記得清清楚楚。"],
    sentOff: ["Understood. I ask for a pass with your seal on it, so that your patrols will let me through. Then all will be in order.|遵命。只求一紙蓋了印的路引，好教沿路巡哨放行。這樣，便都合規矩了。"],
    lastWord: ["Deserters are put to death. I have signed that order many times. I cannot call it a bad law now, because it has come to me.|棄營而逃者斬，這樣的令，我親筆簽過許多回。如今輪到自己，總不能說它不對。"],
  },

  // An adopted son who was never quite a son.
  liufeng: {
    leave: [
      "@!grief,!fall {lord}: You praise me when I win, and forget me when you share out the towns. I am tired of hearing that my turn will come. Liu Feng.|{lord}：打了勝仗你誇我，分封城池便忘了我。「下回輪到你」這句話，我聽夠了。劉封。",
      "@lord:liubei,year>=209,!grief,!fall Father: You adopted me when you had no son. Now you have your own, and I see how you look at him, and at me. I have gone. Liu Feng.|父親：當初你膝下無子，才收了我。如今有了親生的，你看他，看我，眼神不一樣。孩兒走了。劉封。",
    ],
    plea: [
      "@!grief,!fall All my life I've lived in other men's houses, and been told to be grateful for it. {lord} said it too. I want a place that I have earned.|我這輩子都住在別人家裡，人人都要我知恩，{lord}也一樣。這一回，我想憑本事，掙一個自己的位子。",
    ],
    bring: ["@bare Strong arms and a quick temper. There's no treasure. What should have come to me was always given to somebody else.|一身力氣，一副急脾氣。寶物沒有。本該輪到我的東西，向來都給了別人。"],
    taken: ["You never asked me whose son I was! ...Then I'll tell you what I am, my lord. On any wall that you choose, I'm the first man up the ladder.|明公竟沒問我是誰的兒子！……那我便告訴主公，我是怎樣一個人：不論哪道城牆，頭一個爬上去的必是我。"],
    sentOff: ["I'm not surprised. People have found kinder words for it, but they all meant the same as you do. I'm going.|不意外。旁人說得比你好聽些，意思都是一樣的。我走。"],
    lastWord: [
      "Wherever I went, there was somebody standing in front of me. Today at last I come first. ...That was a joke. You may laugh.|從小到大，前頭總站着別人。今日總算輪到我排頭一個了。……說句笑話罷了，明公可以笑。",
      "@lord:liubei,year>=209 Somebody will write to my father Liu Bei. He will weep, and everybody will say how good he is. Nobody will ask why I left.|總會有人寫信告訴我父親劉備。他會大哭一場，人人都誇他仁厚。沒有人會問，我為什麼要走。",
    ],
  },

  // Brave as three, and greedy as four: horses, loot, and tavern debts.
  panzhang: {
    leave: [
      "@!grief,!fall {lord}: I owe money in every tavern in this town, and you won't raise my pay. So I'm moving. Tell them that I've died. Pan Zhang.|{lord}：城裡家家酒店，我都欠着帳，你又不肯加餉，我只好搬家。替我告訴他們，就說我死了。潘璋。",
    ],
    plea: [
      "@!grief,!fall I like good horses, good armour, and good wine, and I fight like three men to get them. {lord} only preached at me. Will you pay me?|好馬、好甲、好酒，我都愛，為了這些，我一個能頂三個打。{lord}只會訓我。你肯不肯出錢養我？",
    ],
    bring: [
      "@bare,!fall Nothing yet! But I've brought two empty saddlebags, and I know which road {lord}'s pay wagons take.|眼下什麼也沒有！不過我帶了兩隻空褡褳，還知道{lord}的餉車走哪條路。",
      "@stole,!horse Look at this: {item}! It was lying there. In a locked box, in a guarded room, I grant you. But it was lying there.|你看，{item}！它就放在那兒。……好罷，是鎖在箱子裡，外頭還有人守着。可它確實就放在那兒嘛。",
    ],
    taken: ["Done, my lord! I'll bring you their flags, and I'll keep whatever falls off their horses. In a year we'll both be rich!|說定了，主公！敵人的旗歸你，從馬上掉下來的歸我。不出一年，咱們兩個都發了財！"],
    sentOff: ["It's your loss! When you hear of a man who robs your enemies and keeps it all, remember that half of it could have been yours.|是你吃虧！往後聽說有人專劫你的對頭，劫來的全歸自己，你就想，那裡頭本該有你一半。"],
    lastWord: ["Leave me my belt, would you? It's silver, and I won it from a general in a fair fight. I'd like to look rich at the end.|腰帶給我留着，成不成？銀的，是跟一位將軍堂堂正正打贏來的。臨走，我想體面些。"],
  },

  // A huge simple fighter. He hates to wait.
  huaxiong: {
    leave: [
      "@!grief,!fall {lord}: You said 'wait' again this morning. I've gone to find a lord who says 'go'. The cook knows. Don't keep my breakfast. Hua Xiong.|{lord}：今早你又說「等」。我去找個肯說「去」的主公。廚子那邊打過招呼了，早飯不必給我留。華雄。",
    ],
    plea: [
      "@!grief,!fall I was the biggest man that {lord} had, and he used me to stand beside doors. Look at me! I'm a fighter. Give me somebody to fight!|{lord}帳下，數我個頭最大，他卻叫我天天站在門邊。你看看我！我是打仗的料，給我個對手！",
    ],
    bring: ["@bare These two hands. Every captain who rode out to meet me is dead or still running. Is somebody bothering you? Where does he live?|就這一雙手。出陣來會我的將官，不是死了，就是還在跑。有誰惹了你？他住哪兒？"],
    taken: ["Ha! That was quick! I like quick! Now you only have to say 'go', my lord, and then listen to them running away!|哈！痛快！我就喜歡痛快的！主公只要再說一個「去」字，就等着聽對面逃命的腳步聲罷！"],
    sentOff: ["No? But... look at the size of me! ...Fine. I'll go and stand on your enemy's side. You'll be able to see me from here.|不要？可是……你看看我這塊頭！……行，那我站到你對頭那邊去。你從這兒就看得見我。"],
    lastWord: ["Nobody has ever beaten me one against one, and you haven't either. When people tell this story, make them say so.|一對一，從沒人贏過我，你也沒有。往後有人說起這件事，叫他把這句也說上。"],
  },

  // Quiet, a night fighter, a stranger from the north-east.
  xurong: {
    leave: [
      "@!grief,!fall {lord}: I have gone. I know that people do not like me. You did not have to like me. You only had to listen once, and you did not. Xu Rong.|{lord}：我走了。我不討人喜歡，自己知道。你不必喜歡我，只須聽我一回，你也沒聽。徐榮。",
    ],
    plea: [
      "@!grief,!fall I talk little, so I shall say it once. {lord}'s officers never trusted a stranger from Liaodong. I want work. I do not need friends.|我話少，只說一遍。我是遼東人，{lord}手下的人始終拿我當外人。我來求差事，不是來交朋友。",
      "@lord:dongzhuo,!vslord:caocao,year>=191,!grief,!fall I defeated Cao Cao for Dong Zhuo, and the reward went to a man from Dong Zhuo's own province. I do not work for such a lord.|我替董卓大敗曹操，賞賜卻給了他的同鄉。這樣的主公，我不跟了。",
    ],
    bring: ["@bare As I came in, I looked at your walls. An army could hide in two places outside them, and you guard neither. That is what I bring.|進城時，我看過你的城防。城外有兩處可以藏兵，你都沒派人守。這便是我的見面禮。"],
    taken: ["Good. For some days you will hear nothing of me, my lord. Then somebody will bring you an enemy flag. That will be my report.|好。往後幾日，主公聽不到我的消息。等有人送來一面敵旗，那便是我的軍報。"],
    sentOff: ["Then forget that I was here. By the time your guards come to see me out, I shall be behind the second hill.|那便當我沒來過。等你的衛兵來送我出城，我已過了第二座山頭。"],
    lastWord: ["Wherever I go, I look for the way out first. Here I did not look, because I trusted you. I have only myself to blame.|每到一處，我總先看好退路。唯獨來你這裡，沒有看，因為我信了你。怪不得別人。"],
  },

  // ───────── those for whom it is unthinkable, and who must have a grave reason ─────────

  // Calm, formal, proud. An oath before Heaven stands behind every word.
  guanyu: {
    leave: [
      "@!lord:liubei,!grief,!fall,!stole {lord}: I leave your gifts behind, and I have kept my promises. But in your house right and wrong are for sale, and I cannot stay. Guan Yu.|{lord}鈞鑒：所賜原物留下，所許均已辦妥。只是貴府之中，是非可以買賣，關某一日不能留。關羽。",
      "@lord:liubei,cruel,!grief Elder brother: We three swore to save the people. Now they hide when they see our banner. I can carry it no longer. Guan Yu.|兄長：桃園結義，誓要拯救百姓。如今百姓見了我們的旗號，都要躲。這面旗，關某舉不下去了。關羽。",
      "@lord:liubei,!cruel,!grief,!fall Elder brother: You no longer ask me what I think, and I am too proud to beg you to listen. My oath stands. I cannot stay. Guan Yu.|兄長：你許久不問我的意見了。關某生來傲氣，不會求你聽。結義之誓不改，只是不能再留。關羽。",
    ],
    plea: [
      "@!lord:liubei,!vslord:liubei,!grief,!fall Nobody has bought me. {lord} ordered me to do what no honest man may do, and I refused. I ask for a lord who will never order it.|莫以為關某是被人買來的。{lord}要某做有虧大義之事，某不肯。今來相投，只求一位不使某為難的主公。",
      "@vslord:liubei Elder brother, it is I. Whatever banner I stood under, my heart was always with you. I have left {lord}. I have come home.|兄長，是關某。不論站在誰家旗下，某的心始終在兄長這裡。今已辭了{lord}，回家來了。",
      "@lord:liubei,!grief,!fall I have parted from my sworn brother. It is a matter of honour between us. I will serve you, but I will never raise my blade against him.|關某與結義兄長分別，是為了一個「義」字。某願為明公效力，只有一條：決不與他刀兵相見。",
    ],
    bring: [
      "@own,item:greendragon This is the Green Dragon Blade. It weighs eighty-two jin, and I am the only man who can use it. We come together.|青龍偃月刀在此，重八十二斤，世上唯有關某使得動。要刀，便連人一併收下。",
    ],
    taken: ["You have been courteous to a man with nothing. I never forget a kindness. I shall repay this one on the field, where all can see it.|某落魄至此，明公以禮相待。關某受人恩惠，從不忘記，必在陣前當着眾人還上。"],
    sentOff: ["You do not want me. Very well. I have never in my life asked twice for anything, and I shall not begin with you. Farewell.|不收便罷。關某平生求人，從不開第二次口，今日也不破例。告辭。"],
    lastWord: ["You may have my head. You will not see me bow it. Let somebody write to my brothers, and tell them that I died standing.|頭可以給你，低頭卻不能。寫信告訴我兄弟，關某是站着死的。"],
  },

  // Loud, fierce, tender. He can shout anything but goodbye to his big brother.
  zhangfei: {
    leave: [
      "@!lord:liubei,!grief,!fall {lord}! You bow to the rich and you shout at the poor, and I can't stand it! I kicked your gate on my way out. Mend it! Zhang Fei!|{lord}！你見了闊人就哈腰，見了窮人就吼，俺看不下去！出門時踹了你的大門一腳，找人修罷！張飛！",
      "@lord:liubei,!grief,!fall Big brother: I can't shout this, so I'm writing it. You've changed, and it breaks my heart. I'm going. But I'll never fight you. Zhang Fei.|大哥：這話俺喊不出口，只好寫。你變了，俺心裡難受。俺走了，可這輩子，俺絕不跟你動手。張飛。",
    ],
    plea: [
      "@!lord:liubei,!vslord:liubei,!grief,!fall I'm Zhang Fei of Yan! {lord} broke his word to me, and I told him so, and the whole town heard it! I won't serve a man who breaks his word!|俺乃燕人張翼德！{lord}說話不算話，俺當面說他，全城都聽見了！說話不算話的人，俺不伺候！",
      "@vslord:liubei Big brother, it's me! I've left {lord}, and I ran half the way here! Don't you ever send me off without you again! ...Is there any wine?|大哥，是俺！俺不跟{lord}了，一路跑來的！往後別再把俺一個人扔在外頭！……有酒沒有？",
      "@lord:liubei,!grief,!fall I've quarrelled with my big brother, and I said things that I can't take back. But if you say one word against him, I'll break your table!|俺跟大哥吵翻了，有些話收不回來了，只好來投你。可你敢說他半句不是，俺就掀了你的桌子！",
      "@grief {lord} killed {dead}! I've cried, and I've broken three doors, and it still hurts! I can't look at him again! Take me in, and give me work!|{lord}殺了{dead}！俺哭也哭了，門也砸了三扇，心裡還是疼！俺再不想見他！收下俺，給俺活幹！",
    ],
    bring: [
      "@own,item:serpentspear This is the Serpent Spear, eighteen feet long, and I'm Zhang Fei, on the other end of it! Who do you think will dare to come near you?|丈八蛇矛在這兒，拿矛的張飛也在這兒！你說說，往後還有誰敢靠近你？",
    ],
    taken: ["Hah! I like you! You point, and I'll hit! And I won't touch a drop of wine till we've won. ...Till we've nearly won!|哈！俺看你順眼！你指誰，俺就揍誰！酒嘛，不打贏一滴也不沾。……快打贏了，就沾一點！"],
    sentOff: ["What? You don't want Zhang Fei? Then I don't want your supper! ...It smells good, that supper. No! I'm going!|什麼？不要俺張飛？那你的飯俺也不吃！……這飯，聞着還挺香。不成，俺走了！"],
    lastWord: ["I walked in here like an honest man, with nothing in my hands! If you want to kill me, do it outside, where the people can see your face!|俺老老實實、空着兩手走進來，你倒要殺俺！要殺，就到外頭去殺，叫百姓都看看你的臉！"],
  },

  // Steady, modest, reliable. He left because of the people, and he says it quietly.
  zhaoyun: {
    leave: [
      "@!lord:liubei,!grief,!fall {lord}: I took up my spear to protect the people. Your soldiers rob them. I reported it twice, and nothing was done. I am leaving. Zhao Yun.|{lord}：趙雲提槍從軍，為的是百姓。你的兵搶掠百姓，我稟報過兩回，不見處置。我走了。趙雲。",
      "@lord:liubei,!grief,!fall My lord: I would still give my life to guard you. But I begged you not to begin this war, and I cannot help you to fight it. Zhao Yun.|主公：要我捨命護你，至今不改。只是這場仗，我苦勸你不可打，如今也不能幫你去打。趙雲。",
    ],
    plea: [
      "@!lord:liubei,!vslord:liubei,!grief,!fall I want to serve a lord who fights so that the wars may end. I hoped that {lord} was such a man. He was not. I hope it of you.|趙雲想跟的，是為了天下太平才打仗的主公。原以為{lord}便是，可惜不是。但願明公是。",
      "@vslord:liubei I have travelled the whole land in search of a lord, and never met one like you. I have left {lord}. Please let me follow you.|雲奔走四方，擇主而事，未有如使君者。今已離了{lord}，願隨使君左右。",
      "@grief {dead} fought beside me, and {lord} put {dead} to death. I closed those eyes with my own hand. After that, I could not salute him again.|{dead}與我並肩作戰，{lord}卻把人殺了。那雙眼睛，是我親手合上的。此後，我再無法向他行禮。",
    ],
    bring: ["@bare Only my spear, and one promise. Whoever you send me to bring out of danger, I shall bring out, or I shall not come back myself.|只有一桿槍，一句話：明公教我去救誰，我必把人帶回來。人帶不回來，我也不回來。"],
    taken: [
      "You have my thanks, my lord. I ask one thing: let the army pay for what it takes from the farms. Then send me wherever you like.|謝主公。雲只求一事：軍中取了農家什麼，照價付錢。主公答應這一件，刀山火海，雲都去得。",
      "@vslord:liubei To follow you is all that I ever wanted from life. Even if it costs me my life one day, I shall have nothing to regret.|今得相隨，大稱平生。雖肝腦塗地，無恨矣！",
    ],
    sentOff: ["You do not know me, and you have your own people to think of. There is nothing to forgive. I wish you and this town peace.|明公不識趙雲，又要顧全部屬，無可責怪。願明公與這一城百姓都平安。雲告辭。"],
    lastWord: ["I came without a weapon, because I trusted you. I was wrong. I am still not sorry that I came as a friend.|我空手而來，是因為信得過明公。我信錯了。不過，以朋友之心登門，我並不後悔。"],
  },

  // Gruff, few words. All he can do is guard a door, and he does it better than anyone.
  dianwei: {
    leave: [
      "@!lord:caocao,!grief,!fall {lord}: You told your guests that I'm only a wall that eats. I was outside the door, and I heard it. I've gone. Dian Wei.|{lord}：你跟客人說，我不過是堵會吃飯的牆。我就在門外，聽見了。我走了。典韋。",
      "@lord:caocao,!grief,!fall My lord: Last night you went out, and you ordered me to stay behind. If I may not come with you, I can't guard you. So I've gone. Dian Wei.|主公：昨夜你出門，不許我跟。不讓我跟，我便護不了你。那我留着也沒用，走了。典韋。",
    ],
    plea: [
      "@!grief,!fall I guarded {lord}'s door. Then he stopped trusting me to stand there. I'm no good at anything else. Have you got a door?|我替{lord}守門，後來他不放心我站在那兒了。別的事我不會。你這兒，有沒有門要守？",
      "@grief {lord}'s men came at night to take {dead}. I was on the door, and I let them in, because they had his seal. I can't guard that door again.|那晚{lord}派人來拿{dead}，門是我守的。他們有令牌，我就放進去了。那扇門，我再也守不下去。",
    ],
    bring: [
      "@own,item:twinhalberds These are my iron halberds. They weigh eighty jin. I sleep with them beside me, and I'd like to do it in front of your door.|這是我的一對鐵戟，八十斤。我夜夜枕着它睡。往後，想枕在你門口。",
      "@bare No present. What I do is stand between you and anybody who wants to kill you. I've done it many times, and I'm still here.|沒帶東西。誰要殺你，我就站在你跟他中間。這事我做過好多回了，人還在。",
    ],
    taken: ["Good. From tonight you can sleep, my lord. If you hear a noise outside your door, it's only me, moving my stool.|行。今晚起，主公只管睡。夜裡聽見門外有響動，那是我在挪凳子。"],
    sentOff: ["All right. But the guard behind your curtain is holding his sword wrong. He'd be too slow to save you. Teach him. I'm going.|好。不過，簾子後頭那個護衛，刀拿得不對，真出了事，他來不及救你。叫人教教他。我走了。"],
    lastWord: ["Only eight guards, for me? You're lucky. I came here to protect this hall, so I won't break it. Get it done.|才八個人押我？算你走運。我是來守這座廳堂的，不是來砸它的，我不動手。來罷。"],
  },

  // Slow speech, a great appetite, a child's honesty.
  xuchu: {
    leave: [
      "@!lord:caocao,!grief,!fall {lord}: A friend is writing this for me. You sent me away from your door for sleeping. I wasn't asleep. I was thinking. Xu Chu.|{lord}：俺口述，旁人代寫。你說俺守門睡着了，不要俺守了。俺沒睡，俺在想事。俺走了。許褚。",
      "@lord:caocao,!grief,!fall My lord: You used to stop at the door at night and talk to me. You don't any more. Mmh. You don't need me, so I've gone. Xu Chu.|主公：從前夜裡，你總在門口停一停，跟俺說兩句話。如今不說了。嗯。你用不着俺，俺就走了。許褚。",
    ],
    plea: [
      "@!grief,!fall Mmh. I walked nine days to get here. The others laughed at me there, and {lord} laughed too, so I left. You haven't laughed yet.|嗯。俺走了九天來的。那邊的人笑話俺，{lord}也跟着笑，俺就走了。你還沒笑。",
      "@grief Mmh. {lord} killed {dead}, who always saved me half a loaf. I've thought about it for a long time, and I can't find a good reason.|嗯。{lord}殺了{dead}。{dead}從前老給俺留半個餅。俺想了好久，想不出為什麼要殺。",
    ],
    bring: ["@bare Mmh. I once pulled an ox backwards by its tail, and a whole band of robbers ran away. I can do that for you. You bring the ox.|嗯。俺拽過牛尾巴，把一頭牛倒着拖走，一夥賊人全嚇跑了。俺也能替你拖。牛你來找。"],
    taken: ["Mmh. Good. Then I'll stand here. Nobody gets past me, my lord, not even the cook. ...Well, the cook can.|嗯。好，那俺就站這兒。主公放心，誰也別想從俺跟前過去，廚子也不行。……廚子可以。"],
    sentOff: ["Oh. ...Mmh. May I finish this bowl first? Your people gave it to me at the gate. They were kind. Then I'll go.|哦。……嗯。這碗飯，容俺先吃完成不成？門口的人給的，他們心好。吃完俺就走。"],
    lastWord: ["Mmh. I came with nothing in my hands, so that you'd see I was friendly. It always works with dogs. I thought it would work with you.|嗯。俺空着兩手來，好叫你曉得俺沒有惡意。跟狗打交道，這法子最靈。俺還當跟你也一樣。"],
  },

  // Blunt, loyal, impatient. He will tell you the truth and then dig your ditch.
  xiahoudun: {
    leave: [
      "@!lord:caocao,!grief,!fall {lord}: You asked my own men to inform on me. One of them was ashamed, and told me so. I will not serve in such a camp. Xiahou Dun.|{lord}：你叫我的部下暗中告我的狀。有人羞愧不過，跟我說了。這樣的軍營，我不待。夏侯惇。",
      "@lord:caocao,!grief,!fall Mengde: We grew up together, and I have never lied to you. What you did this time, I cannot defend even to my own men. I am gone. Yuanrang.|孟德：你我一同長大，我沒騙過你一句。這一回你做的事，我對着自己的兵都說不出口。我走了。元讓。",
    ],
    plea: [
      "@!grief,!fall {lord} wants officers who smile and agree. I do neither. If you can use a man who fights hard and speaks plainly, say so, and give me work.|{lord}愛用會賠笑臉的，我不會。打仗肯拚命、說話不拐彎的人，你若用得着，說一聲，派活給我。",
      "@vslord:caocao Mengde, I served {lord} for long enough to know that he is not you. I am back where I belong. Spare me the speech. Where am I needed?|孟德，跟了{lord}一場，我才知道他比不上你。我回來了。好聽的話免了，哪裡缺人？",
      "@grief {lord} had {dead} put to death. I told him to his face that it was wrong, and then I told him that I was leaving. That is all.|{lord}殺了{dead}。我當面說他錯了，又當面說我要走。這件事，沒有別的可講。",
    ],
    bring: ["@bare No presents. If you want silk, send for a merchant. If you want a wall held until the last man, send for me.|禮物沒有。要綢緞，去叫商人。要人守城守到最後一兵一卒，叫我。"],
    taken: ["Good. When there is a ditch to dig, my lord, I dig with the men. When there is a charge, I am in front of them. Now, where do I start?|好。挖溝修渠，我同弟兄們一道扛土；衝鋒陷陣，我跑在他們前頭。主公說罷，從哪裡做起？"],
    sentOff: ["Fine. You could have said so at the gate, and saved me the walk up your stairs. I am leaving.|行。在城門口就該說，省得我白爬你這些臺階。走了。"],
    lastWord: ["Don't turn your face away. If you give an order like this one, you ought to be able to watch it carried out.|別把臉轉過去。這種令你既然下得出口，就該自己看着。"],
  },

  // Elegant, sure of himself, quick to be hurt. He wants a lord who understands him.
  zhouyu: {
    leave: [
      "@!lord:sunjian/sunce/sunquan,!grief,!fall {lord}: I drew you a plan to win the whole river, and you wrote a guest list on the back. I shall find a lord who can read it. Zhou Yu.|{lord}：瑜為你畫了一張取大江的圖，你拿它的背面寫宴客名單。瑜另尋看得懂的人去了。周瑜。",
      "@lord:sunce,!grief,!fall Bofu: I told you that your rashness would kill you one day, and you only laughed. I cannot stand beside you and wait for that day. Gongjin.|伯符：我說過，你再這樣莽撞，早晚要送命，你只是笑。我不忍守在旁邊，等着看那一天。公瑾。",
      "@lord:sunquan,year>=201,!grief,!fall My lord: Your brother told you, as he lay dying, to ask me about the wars. You ask everybody else. I cannot stay to be ignored. Zhou Yu.|主公：令兄臨終有言，外事不決，可問周瑜。如今你人人都問過，獨獨不問我。瑜不便再留。周瑜。",
    ],
    plea: [
      "@!grief,!fall {lord} kept me as some people keep a fine zither, to show to visitors. I would sooner be played. Give me a fleet, and let me use it.|{lord}留着我，好比留一張名琴，專給客人看。琴是要彈的。求明公一支水師，放手讓瑜去用。",
      "@vslord:sunce Bofu, I have come back. {lord} was very polite to me, and I was never so bored. Give me a boat, and something impossible to do.|伯符，我回來了。{lord}待我十分客氣，客氣得叫人發悶。給我一條船，再給我一件辦不到的事。",
      "@grief {lord} had {dead} killed, and the same evening he asked me for music at dinner. I put down my zither, and I walked out.|{lord}殺了{dead}，當晚還要我在席上彈琴助興。我把琴一放，走了出來。",
    ],
    bring: ["@bare I know how to burn a fleet ten times the size of yours. I should like to explain it over some wine, if you have any that is good.|我有一條火攻之計，能燒掉十倍於你的水師。府上若有好酒，咱們邊飲邊談。"],
    taken: ["When a man finds a lord who understands him, what more can he ask? From today I shall share your fortune, my lord, good or bad.|大丈夫處世，得遇知己之主，夫復何求！從今往後，瑜與主公禍福與共。"],
    sentOff: ["A pity, and more for you than for me. I am not used to being refused. I shall go now, before I say something that I cannot take back.|可惜了，替你可惜。被人回絕，瑜還不大習慣。趁難聽的話還沒出口，先告辭了。"],
    lastWord: ["I came to look for a lord who would understand me, and I was quite wrong about you. Send my zither home. Nobody here is to play it.|我來，本想尋一位知音，不料全然看錯了你。把我的琴送回家去。這裡的人，不配彈它。"],
    guestFor: [
      "@!fall Accept. {who} knows where {their}'s army is posted, and an army cannot be moved in a day. Let us strike before they can change it.|應下罷。{their}的兵馬怎樣布置，{who}全知道。大軍不是十天半月能調動的，我們趁早動手。",
      "@vs:taishici If Taishi Ci says that he will serve, he will. He has never broken his word, not even to an enemy. I would stake my fleet on it.|太史慈說肯效力，便是真肯。此人從不失信，對敵人也一樣。我敢拿水師替他作保。",
      "@vs:ganning Gan Ning knows every bend of the river, and he knows our enemies' harbours better than they do. Accept, and I shall give him ships tomorrow.|大江每一道灣，甘寧都熟；敵人的水寨，他比敵人還清楚。收下他，明日我便撥船給他。",
    ],
    guestAgainst: [
      "I listened to the voice, and not to the words. Something in it was out of tune. I cannot prove it, but I would send {who} away.|我不聽話，只聽聲。{who}的聲音裡，有一處走了調。憑據我拿不出，可依我看，不能收。",
      "@vs:guanyu/zhangfei,!lord:liubei This man swore to live and die with Liu Bei, and he meant it. Feed him as well as you like, he will go home one day. Say no.|此人與劉備誓同生死，句句當真。你待他再厚，他早晚也要回去。不可收留。",
      "@stole,!fall {their} will send an army after {item}. I am glad of any battle, but I want to choose the day for it myself. Refuse.|{their}必會為{item}興兵。打仗我不怕，可哪一日打，要由我來挑。回絕罷。",
    ],
  },

  // The gruff old veteran. A grave old man, a grave reason, and nothing more in his words.
  huanggai: {
    leave: [
      "@!lord:sunjian/sunce/sunquan,!grief,!fall {lord}: I spoke for the old soldiers in your council. The young men laughed, and you laughed too. I have left your service. Huang Gai.|{lord}：老夫在堂上替老兵們說話，年輕人都笑，你也跟着笑。老夫就此辭去了。黃蓋。",
      "@lord:sunjian/sunce/sunquan,!grief,!fall My lord: I have a scar from every war that your family fought. Now I hear that I am in the way. So I have gone. Huang Gai.|主公：孫家哪一仗，老夫身上都留着疤。如今聽說，老夫礙事了。既如此，老夫走便是。黃蓋。",
    ],
    plea: [
      "@!grief,!fall I am old, and I have not come for a title. {lord} no longer hears those who bled for him. I want my last years to be of use to somebody.|老夫一把年紀，不是來求官的。替{lord}流過血的人，說話他已不聽。剩下這幾年，老夫想做點有用的事。",
      "@lord:sunquan,year>=201,!grief,!fall I served his father, and his brother, and then him. Now boys shout me down in his council, and Sun Quan lets them. I have had enough.|老夫侍奉過他父親、他兄長，又侍奉他。如今一班後生在堂上喝斥老夫，孫權也由着他們。老夫受夠了。",
      "@grief I have buried many friends, and it was always the enemy who killed them. {dead} died by {lord}'s own order. I cannot forgive that.|老夫埋過許多老友，都是死在敵人手裡。{dead}卻是{lord}下令殺的。這件事，老夫饒不過去。",
    ],
    bring: [
      "@bare I know the river, the boats, and the weather. Put me on the water, and your young captains will learn how the old ones did it.|大江、戰船、天色，老夫看了一輩子。放老夫下水，教你的年輕將官瞧瞧，老一輩是怎麼打的。",
      "@stole,!horse Good men died to win {item} for {lord}, and he left it in a cupboard. I have brought it to you. Show it more respect than he did.|{item}是多少弟兄拿命換來的，{lord}卻丟在櫃子裡。老夫帶來給你，望你比他看重些。",
    ],
    taken: ["You are good to an old soldier, my lord. Give me your recruits. They will hate me all winter, and then they will come home alive.|主公待一個老兵，真是厚道。新兵交給老夫來練，他們要恨老夫一陣子，可上了陣，回得來。"],
    sentOff: ["You told me to my face, and I respect that. No, I need no cart. These legs brought me here, and they can take me away.|當面說清楚，老夫敬你這一點。車不必備了。這兩條腿送老夫來，也能送老夫走。"],
    lastWord: ["I have more wounds than I can count, and every one of them is in front. Let this last one be in front as well.|老夫身上的傷，數也數不清，沒有一處在背後。這最後一刀，也請從前頭來。"],
  },

  // ───────── the advisers who must judge such a guest ─────────

  // Measured and principled: the Han, the law, the farmers.
  xunyu: {
    guestFor: [
      "There are too few honest officials, my lord, and too many hungry districts. If {who} can govern even one of them well, let us say yes.|能辦事的官太少，挨餓的縣太多。主公，{who}哪怕只治得好一處，也該收下。",
      "@lord:caocao,year>=192 I left another lord to come to you, my lord, and you were as glad as if Heaven had sent me. Please give {who} the same welcome.|在下當年也是離了別家來投，主公大喜，說「吾之子房也」。今日，也請這樣待{who}。",
      "@grief {their} put {dead} to death, my lord, and {who} comes to us in mourning. It would take a hard heart to shut the gate today.|{their}殺了{dead}，{who}是戴着孝來的。主公，這時候關上城門，於心何忍？",
    ],
    guestAgainst: [
      "@!fall If we shelter {who}, my lord, {their} has an excuse to attack us, and the villages on the border will burn first. I must advise against it.|收留{who}，便是給{their}一個興兵的口實，先遭殃的是邊境的村子。主公，在下以為不可。",
      "@stole We teach the people that stealing is wrong, my lord. {who} has robbed {their} of {item}. We cannot thank a robber for robbing.|我們教百姓不可偷盜，{who}卻盜了{their}的{item}。主公，總不能一面禁盜，一面賞盜。",
      "@vs:lubu,year>=190 Ding Yuan took Lu Bu as his own son, my lord, and Lu Bu killed him. A man who does that to a father will do it to a lord. Refuse him.|丁原待呂布如子，呂布卻殺了他。主公，對義父尚且如此，何況對主公？切不可收。",
    ],
  },

  // Quiet. He keeps every secret, and wonders at those who do not.
  xunyou: {
    guestFor: [
      "@vs:zhanghe Zhang He gave good advice, my lord, and it was refused, so he has come to us in anger. What is there to doubt in that? Take him.|張郃計不見用，怒而來投。主公何疑？收下便是。",
      "@!fall I should take {who}, my lord, and say nothing of it outside this hall. {their} will lie awake wondering how much we have been told.|可以收，主公，只是出了這座廳堂，誰也別提。{who}對我們說了多少，讓{their}夜夜去猜。",
      "@able There are perhaps ten officers like {who} in the whole realm, my lord, and this one has come to us without being asked. Say yes today.|像{who}這樣的人才，天下不過十來個，這一個還是自己上門的。主公，今日便該答應。",
    ],
    guestAgainst: [
      "People in real trouble hold something back, my lord. {who} answered every question before I had asked it. I should not take the risk.|真遇了難處的人，說話總有所保留。{who}卻不等我問，便樣樣都答了。主公，這個險不必冒。",
      "@again Another lord has already sent {who} away, my lord. He may know something that we do not. I should write and ask him, and keep the gate shut.|已有一位主公把{who}打發走了，想必他知道些我們不知道的事。先去信問明，城門暫且別開。",
      "@stole,!fall {item} will be missed by now, my lord, and riders are surely on the way. Let them find neither {item} nor {who} in this town.|{item}失竊，那邊想必已經發覺，追兵也在路上了。主公，{who}和寶物，都別教他們在城裡找到。",
    ],
  },

  // Brilliant, cheerful, frail. He reads people, and jokes about his health.
  guojia: {
    guestFor: [
      "Take {who}, my lord. Nobody rides so far to tell a foolish lie. And if it is a clever lie, I shall enjoy finding it out.|收下罷，主公。沒人會為一句蠢謊跑這麼遠的路。{who}說的若是句聰明謊，由我來拆穿，倒也有趣。",
      "@lord:caocao,year>=197 I walked out on Yuan Shao myself, my lord, and you never asked me to be sorry for it. Take {who} in. It turned out well with me.|我當年也是撇下袁紹走的，主公從沒叫我認過錯。收下{who}罷。收下我這一回，主公可沒吃虧。",
      "@vs:liubei Everybody knows that Liu Bei is a hero in trouble, my lord. If you turn him away, no able man will ever knock at your gate again.|劉備素有英雄之名，因困窮來投。主公若拒了他，天下智士，誰還肯上門？",
    ],
    guestAgainst: [
      "I cannot prove anything against {who}, my lord. It is only a doubt, like a small cough. I know about coughs. Do not wait until it is worse.|{who}有什麼不妥，我說不上來，只是心裡有點疑，好比一聲輕咳。咳嗽我最懂，主公，別等重了再治。",
      "@vs:lubu Lu Bu is a hungry tiger, my lord. He will eat from your hand until he is strong again, and then he will want the hand. Send him off.|呂布是頭餓虎。眼下肯在你手裡吃食，等養壯了，便要連手一起吃了。主公，打發他走。",
      "@vslord:yuanshao Anybody with sense sees through Yuan Shao in a month, my lord. {who} needed much longer. We need not hurry to hire such slow eyes.|明眼人跟着袁紹，不出一月便看透了，{who}卻看了這許久。主公，這樣的眼力，不必急着請來。",
    ],
  },

  // Hard, cold, practical. He counts everything, including people.
  chengyu: {
    guestFor: [
      "One more officer costs us a bowl of rice a day, my lord. If {who} wins us a single battle, we have made a profit. Say yes.|添一個人，一天不過多一碗飯。{who}只要替我們打贏一仗，便有賺頭。主公，收下。",
      "@vs:guanyu,!vslord:liubei,!lord:liubei Guan Yu is worth ten thousand men, my lord. He will leave us when he hears from Liu Bei. Take him now, and use him until then.|關羽一人，抵得萬人。一有劉備的音信，他便要走。主公先收下，用得一日是一日。",
      "@stole,!fall Keep both, my lord. A war over {item} would eat a year's grain, and {their} has less than half of that in the barns. I have asked.|人和{item}都留下。為這個打一仗，得費一年的糧，{their}倉裡連一半也沒有。主公，我打聽過。",
    ],
    guestAgainst: [
      "If we say no, my lord, we lose one officer. If we say yes, and are wrong about {who}, we lose a town. That is an easy sum.|不收，不過少一員將。收了，若看錯了{who}，便要丟一座城。主公，這筆帳不難算。",
      "@vs:liubei,!lord:liubei Liu Bei is bold, my lord, and the people love him. He will never stay under another man for long. Be rid of him now, or be sorry later.|劉備有雄才而甚得眾心，終不為人下。主公，不如早圖之，免留後患。",
      "@bare {who} has brought us nothing, my lord, not a horse, not a coin. We should be paying good rice for a promise. I never buy promises.|{who}兩手空空，沒有一匹馬，沒有一文錢。主公，拿實實在在的糧食，去換一句許諾，這買賣做不得。",
    ],
  },

  // Of the imperial house, discreet, never fooled by a false surrender.
  liuye: {
    guestFor: [
      "@!fall When people begin to walk out of {their}'s gate, my lord, the walls inside are already cracked. Take {who}, and others will follow.|{their}那邊有人出走，可見裡頭的牆已經裂了。主公收下{who}，後頭還會有人跟來。",
      "@fall {their}'s house has fallen, my lord, and {who} has nobody left to report to. It is quite safe to say yes.|{their}已經敗亡，{who}便想通風報信，也無處可報。主公，大可放心收下。",
      "@able Give {who} a good post, my lord, where everybody can see it. {their}'s other officers will be watching how we treat this one.|主公不妨把{who}放在顯眼的位子上，好生相待。{their}手下別的能人，都在看着呢。",
    ],
    guestAgainst: [
      "@!fall,!grief People come to us for shelter or for profit, my lord. {who} does not look to me like somebody in need of shelter. I should decline.|來投奔的人，不是求庇護，便是圖好處。我看{who}，不像是求庇護的。主公，還是推辭了罷。",
      "@vs:mengda Meng Da is clever and greedy, my lord, and he will never be grateful to you. Above all, do not give him a town near the border.|孟達有苟得之心，又恃才好術，必不能感恩懷義。主公，邊境的城池，切不可交給他。",
      "@stole,!fall My family is the house of Han, my lord, and we know about treasures. Whoever keeps {item} will be visited by its owner. Send {who} away.|我是漢室宗親，寶物招禍的事見得多了。留下{item}，失主早晚找上門來。主公，把{who}送走。",
    ],
  },

  // Soft, patient, unsettling. He agrees, and then he watches.
  simayi: {
    guestFor: [
      "@!ruler Welcome {who} with a smile, my lord. I shall have somebody pour the wine and listen. In half a year we shall know all that we need to.|主公只管笑臉相迎，收下{who}。臣會派人在旁斟酒，留心聽着。不出半年，該知道的便都知道了。",
      "@!ruler,!fall {who} knows {their}'s house from the inside, my lord: who is tired, who is in debt, who is afraid. That is worth an army to us.|{their}家裡，誰倦了，誰欠了債，誰心裡害怕，{who}都知道。主公，這抵得上一支兵馬。",
      "@!ruler,able There is no hurry to trust {who}, my lord. But there is some hurry to say yes, before somebody else does.|信不信{who}，主公不必着急。收不收，卻要快些，免得教旁人搶了先。",
    ],
    guestAgainst: [
      "@!ruler I looked at {who} for a long time, my lord, and {who} was not at all uneasy. An honest guest would have been. I should not keep this one.|臣盯着{who}看了許久，{who}神色如常，毫不發慌。老實人哪能這樣？主公，此人不宜留。",
      "@!ruler,vs:mengda Meng Da writes to three courts at once, my lord, and swears loyalty to each. I should like him better as an enemy. Refuse him.|孟達一手寫三封信，向三家表忠心。主公，這樣的人，寧可他做敵人。回絕了罷。",
      "@!ruler,grief {who} wants revenge for {dead}, my lord. Revenge makes a person useful for a month, and dangerous for years. I should decline.|{who}要替{dead}報仇。主公，一心報仇的人，好用不過一月，招禍卻要好些年。還是推辭為好。",
    ],
  },

  // Gentle, precise, a little amused. He asks what he already knows.
  zhugeliang: {
    guestFor: [
      "@!ruler,!fall If {who} is honest, my lord, we gain an officer. If not, {their} will hear from {who} whatever we wish {their} to hear. Either way, say yes.|{who}若是真心，我們得一員將；若是假意，正好教{their}聽見我們想說的話。主公，都可收。",
      "@!ruler,cruel Everybody knows how {their} treats people, my lord. Let us do the opposite. Take {who} in, and let the whole realm hear of it.|{their}如何待人，天下皆知。我們偏反其道而行。主公收下{who}，教四海都聽見。",
      "@vs:jiangwei,!ruler,year>=208 Since I left my thatched house, my lord, I have looked for somebody to whom I could teach all that I know. It is Jiang Wei. Please say yes.|亮自出茅廬，遍求賢者，欲傳授平生之學，未得其人。今遇伯約，吾願足矣。請主公收下。",
      "@vs:machao,!ruler Ma Chao is worth a whole army of horsemen, my lord, for the tribes of the west will follow him anywhere. Go out and meet him yourself.|馬超一人，抵得一支鐵騎。西涼各部，無不肯隨他赴湯蹈火。主公當親自出迎。",
    ],
    guestAgainst: [
      "@!ruler,!fall Why has {who} come this month, my lord, and not last month? Something has changed over there, and nobody has told us what. Let us refuse.|主公可曾想過，{who}為何上月不來，偏這個月來？那邊必有變故，我們卻一無所知。不如推辭。",
      "@vs:weiyan,!ruler Wei Yan has a bone at the back of his skull that marks a rebel, my lord. He will fight well for you, and one day turn on you. Refuse him.|吾觀魏延腦後有反骨，久後必反。主公，此人雖勇，不可收留。",
      "@stole,!ruler To eat a lord's rice and then to rob him is neither loyal nor just, my lord. If we reward {who} for it, what do we teach our own officers?|食其祿而盜其物，是不忠不義。主公若收留{who}，教自家將士看了，該學什麼？",
    ],
  },

  // Sharp, untidy, and rude about his own looks.
  pangtong: {
    guestFor: [
      "@!fall Yes, my lord, and pour the wine yourself. By the third cup we'll know what {their} is planning. By the fifth, {who} will be a friend.|收，主公還要親自斟酒。三杯下肚，{their}打什麼主意便清楚了；喝到第五杯，{who}就是朋友了。",
      "@year>=210,!lord:sunquan Sun Quan took one look at my face, my lord, and sent me away. He's been sorry ever since, I hope. Don't make his mistake with {who}.|當年孫權看了我這張臉一眼，便打發我走，但願他如今後悔了。主公待{who}，可別犯同樣的錯。",
      "@vs:weiyan Take him, my lord. Nobody likes Wei Yan's temper, and nobody likes my face. Give us both something hard to do, and then count the towns.|收，主公。魏延的脾氣沒人喜歡，我這張臉也沒人喜歡。派我們倆去做件難事，回頭再數數，得了幾座城。",
    ],
    guestAgainst: [
      "@!grief I don't like it, my lord. {who} tells us of such hardships, in such a clean robe. When I'm in real trouble, I look like this. Say no.|不妥，主公。{who}訴了半天苦，袍子卻乾乾淨淨。人真落了難，該是我這副模樣。別收。",
      "@again We're not {who}'s first choice, my lord. Somebody else has said no already. I've been a second choice myself, and it makes a person bitter.|{who}頭一個投的不是我們，是別家不收才來的。退而求其次的滋味我嘗過，心裡必有怨氣。主公，算了罷。",
      "@stole,!horse Out of a whole treasury {who} picked {item}, my lord. That is a very good eye. I'd not let it look round your house. Send it elsewhere.|滿庫的東西，偏挑中{item}，{who}眼光好得很。主公，這樣的眼光，別讓它在你府裡轉。打發走罷。",
    ],
  },

  // A swordsman turned scholar, a good son, once a hunted man himself.
  xushu: {
    guestFor: [
      "I was hunted once, my lord. I changed my name, and rubbed dirt on my face. Somebody opened a door for me. Please open this one for {who}.|我當年也被人追捕過，改了姓名，臉上塗了灰，幸有人肯開門。主公，也替{who}開這扇門罷。",
      "@grief When {who} says the name of {dead}, my lord, the voice changes. Nobody can do that for show. I believe it. Take {who} in.|{who}一提起{dead}，聲音便變了，那不是裝得出來的。主公，我信。收下罷。",
      "@vs:zhugeliang/pangtong Stand up, my lord, and go to the door yourself! They say that either of two men could win you the realm. This is one of them.|主公快請起身，親自出迎！伏龍、鳳雛，兩人得一，可安天下。門外站着的，正是其中一位！",
    ],
    guestAgainst: [
      "Somebody may be holding {who}'s family, my lord. I know what I would do to save my mother. Find out first, and until then, say no.|說不定有人扣着{who}的家眷，主公。若是為了救我母親，我什麼都做得出來。先查明白，眼下別收。",
      "@stole Anyone who leaves in despair takes a coat and some bread, my lord. {who} took {item}. That was planned. I should not open the door.|傷心出走的人，只顧得帶件衣裳、幾塊餅。{who}帶的卻是{item}，早有打算。主公，這扇門開不得。",
      "@vslord:liubei,!lord:liubei,year>=208 I left Liu Bei myself, my lord, and I weep for it still. Nobody leaves him lightly. Until we know the whole reason, do not take {who}.|劉使君我也離開過，主公，至今想起還要落淚。沒有人會輕易離他而去。{who}的緣故沒說全之前，別收。",
    ],
  },

  // White eyebrows, a soft voice, friends across every border.
  maliang: {
    guestFor: [
      "Say yes, my lord, and seat {who} among our officers at dinner tonight. After people have shared a meal, they find it harder to plot.|收下罷，主公，今晚便請{who}與眾將同席。一處吃過飯的人，要彼此算計，總難開手些。",
      "@unhappy Children laughed at my white eyebrows, my lord, and one kind word meant everything to me. {who} has not had one for a long time. Say yes.|我小時眉毛就白，常教人笑話，有人說句好話，我便記一輩子。{who}許久沒聽過好話了。主公，收下罷。",
      "@stole,!fall Keep {who}, my lord, and let me carry {item} back to {their} with a polite letter. We gain an officer, and lose no neighbour.|{who}可以留下，{item}由我送還{their}，再附一封賠禮的信。得一員將，又不傷鄰好。",
    ],
    guestAgainst: [
      "@!fall I have friends at {their}'s court, my lord, who tell me when trouble is coming. If we take {who}, they will stop writing. Please say no.|{their}那邊有我幾位朋友，要出什麼事，總會來信提醒。收了{who}，信便斷了。主公，婉拒罷。",
      "I am sorry for {who}, my lord, and I would give a horse and food for the road. But our own officers are uneasy about it. Let us say no.|我也可憐{who}，主公，馬匹、乾糧，都可以送些。只是眾將心裡不安，我們總該先顧着他們。別留了。",
      "@turncoat I should like to think well of {who}, my lord. But whoever has moved house so often no longer knows which one is home. Let us decline.|我也願往好處想，主公。只是{who}搬了這許多回家，怕已不知哪裡才算是家了。還是推辭罷。",
    ],
  },

  // Generous and far-sighted. He gives away granaries, and keeps the peace.
  lusu: {
    guestFor: [
      "A friend once needed rice, my lord, and I gave him a whole granary. I have never regretted it. Take {who} in, and do not count the cost.|當年有朋友缺糧，我把一整座糧倉送了他，至今不悔。主公收下{who}，也別算本錢。",
      "@vs:pangtong Don't go by his face, my lord. Pang Tong would be wasted on one small town. Let him plan for a whole province, and he will astonish you.|主公莫以貌取人。龐士元非百里之才，讓他謀劃一州之事，才見得出真本領。",
      "@!fall Take {who} in, my lord, and write to {their} at once, as a friend. We can keep an officer and keep the peace too, if we are polite about it.|收下{who}，主公，隨即給{their}去封信，客客氣氣說明白。禮數周到，人留得住，也傷不了和氣。",
    ],
    guestAgainst: [
      "@!fall One day we shall need {their} as an ally, my lord, and we need that far more than one officer. Send {who} back kindly, and keep the peace.|主公，日後我們還要與{their}結盟，這比一員將要緊得多。好言好語送{who}回去，別傷了和氣。",
      "I am a trusting man, my lord, and people have often made use of it. When even I am uneasy about somebody, you should say no to {who}.|我這人向來輕信，主公，為此沒少吃虧。如今連我都覺得{who}不大妥當，主公便該回絕了。",
      "@stole,lord:sunquan,year>=210 I have asked for Jing Province back so many times, my lord, that I know how long such quarrels last. Do not keep {item}, nor {who}.|荊州我討了多少回，主公是知道的。這種糾葛，一輩子也了結不完。{item}別留，{who}也別留。",
    ],
  },

  // A soldier turned scholar, wry. He quotes the book he has just read.
  lumeng: {
    guestFor: [
      "@year>=210 They said that I would always be a rough soldier, {lord}, and then I learnt to read. Give {who} a chance, and look again in three days.|人人都說我一輩子是個粗人，後來我不也讀了書？{lord}給{who}一個機會，三日之後，當刮目相看。",
      "@!fall {who} can tell us which of {their}'s towns would open its gates for a kind word, {lord}. That is cheaper than climbing walls. Accept.|{their}哪座城，說幾句好話就肯開門，{who}一定知道。{lord}，這比爬城牆划算。收下。",
      "@vs:ganning He is rough, and he breaks rules, and I have shouted at him myself. But fighters like Gan Ning are hard to find, {lord}. Keep him.|甘寧粗野，常犯軍令，我也跟他吵過。可天下未定，這樣的鬥將難得。{lord}該容他。",
    ],
    guestAgainst: [
      "Sun Tzu says: offer the enemy a gain, and lure him in. {who} looks very much like a gain to me, {lord}. I should leave the bait alone.|《孫子》說：「利而誘之。」{who}自己送上門來，正是一份好處。{lord}，這個餌，還是別吞。",
      "@year>=220 I once dressed my soldiers as merchants, {lord}, and took a whole province. Since then I don't trust harmless strangers. Turn {who} away.|當年我教士兵扮成商人，白衣渡江，取了荊州。看着無害的生人，我從此不信。{lord}，別收{who}。",
      "@vs:mifang/fushiren,year>=220 This man opened a gate for me once, {lord}, and I was very glad of it. But I should never let him guard one of ours. Say no.|此人當年替我開過城門，我很領情。可我們自己的城門，決不能交給他守。{lord}，別收。",
    ],
  },

  // Quiet, polite, immovable. People take him for harmless.
  luxun: {
    guestFor: [
      "Give {who} a room, my lord, a small post, and a year. We need not decide today whom to trust. Time will tell us, and it costs little.|主公先給{who}一間屋、一份小差使，看上一年。信不信得過，不必今日就定，日子久了自然明白。",
      "@unhappy {their} overlooked {who}, my lord. People have overlooked me too, because I am quiet. They were mistaken. I should say yes.|{their}看輕了{who}，主公。臣話少，也常教人看輕，看輕臣的人，後來都知道錯了。臣以為可收。",
      "@able Take {who}, my lord, and ask for nothing at first. An officer like this, if nobody hurries them, will do more than we would dare to ask.|收下罷，主公，頭一陣子什麼也別催。{who}這樣的人才，不催，反倒做得比我們敢開口要的還多。",
    ],
    guestAgainst: [
      "@!fall {who} came all this way, my lord, and {their} sent nobody after. When I lose an officer, I send riders. It is strange. I should refuse.|{who}走了這麼遠的路，{their}竟沒派追兵。主公，換了臣，必定派人去追。此事蹊蹺，不可收。",
      "@year>=220 I once wrote very humble letters to Guan Yu, my lord. He believed them, and he lost Jing Province. Let us not believe {who} so easily.|當年臣給關羽寫信，極盡謙卑。他信了，便丟了荊州。主公，{who}的話，不可信得這樣容易。",
      "@stole,!fall Please send {item} back, my lord, and {who} with it. I should like {their} to go on thinking that we are mild and harmless.|{item}請主公送還，{who}也一併送走。臣願{their}繼續以為，我們溫順可欺。",
    ],
  },

  // The stern old scholar: propriety first, and he says so to anybody's face.
  zhangzhao: {
    guestFor: [
      "Give {who} food and a post, my lord, but the lowest post. Anybody who truly means to serve will not mind beginning there.|主公可給{who}一碗飯、一個職位，只是要最低的職位。真心效力的人，不會嫌棄從那裡做起。",
      "@virtue Confucius says that people will come from far away to a good ruler, my lord. {who} has come from far away. Receive this guest properly.|孔子說：「近者說，遠者來。」{who}遠道來投，正是主公有德。老夫以為，當以禮相待。",
      "@mate {friend} already serves you, my lord, and will answer for {who}. Let me have that in writing, with a seal, and I have no objection.|{friend}已在主公帳下，肯替{who}作保。立一張字據，蓋上印，老夫便沒有話說。",
    ],
    guestAgainst: [
      "@!fall Shut your door in my face if you like, my lord, I shall still say it. Whoever deserts a lord forgets what a lord is. Do not take {who}.|主公就是把老夫關在門外，老夫也要說：背棄過舊主的人，早忘了何為君臣。{who}不可收。",
      "@vs:ganning This Gan Ning was a river pirate, my lord, with bells on his belt. Is he now to sit in council beside scholars? I object.|這甘寧本是劫江的水賊，腰裡還掛着鈴鐺。主公要他與讀書人同堂議事麼？老夫不敢苟同。",
      "@stole When I was young, a servant who ran off with the silver was sent home in disgrace. {who} ran off with {item}, my lord. Why be kinder?|老夫年輕時，家僕偷了銀器逃走，是要送回去治罪的。{who}偷的是{item}，主公何必格外寬待？",
    ],
  },

  // Tactful, gentle, never direct. His brother serves another house.
  zhugejin: {
    guestFor: [
      "People have called me a spy because of my family, my lord, and I could not prove them wrong. {who} cannot either. Let us say yes, and wait.|旁人因我的家人，疑我私通外邦，主公，我也無從辯白。{who}也是一樣。且收下，日久自明。",
      "@vs:zhugeliang He is my younger brother, my lord, so my word should not count. I say only this: no lord who had him was ever sorry for it.|諸葛亮是我胞弟，我的話本不該作數。我只說一句，主公：凡用過他的人，沒有一個後悔的。",
      "@grief When there has been a death next door, my lord, one brings food first, and asks questions later. {who} has lost {dead}. Let us do the same.|鄰家有喪，總是先送飯去，過些日子才問話。主公，{who}剛失去了{dead}，我們也該如此。",
    ],
    guestAgainst: [
      "@!fall Let me answer with a question, my lord. If one of ours ran away to {their}, what would you want done? ...Then let us do that with {who}.|容我反問一句，主公：我們的人若逃到{their}那裡，你盼那邊如何處置？……那便照樣處置{who}。",
      "@there:zhugeliang My younger brother serves {their}, my lord. If {who} stays here, people will say that we two arranged it. For your sake, please refuse.|舍弟在{their}帳下。留下{who}，旁人必說是我們兄弟暗中安排的。為主公的名聲計，還是推辭罷。",
      "@stole Without {item}, my lord, I could have said that {who} was only unhappy. With it, I have to call this a theft. I am sorry. We should refuse.|若沒有{item}，我還能說{who}不過是心裡委屈。有了它，便只能說是盜竊了。主公，可惜，收不得。",
    ],
  },

  // Bluntly honest, and doomed for it. "My lord, you must not."
  tianfeng: {
    guestFor: [
      "You have heard me say no so often, my lord, that you must be tired of it. So listen: this time I say yes. Take {who}, and take {who} today.|主公聽我說「不可」，想必早聽膩了。那便聽好：這一回，我說「可」。收下{who}，今日就收。",
      "@unhappy {their} had {who} at hand, my lord, and never saw the worth of it. Do not make the same mistake in front of the whole realm.|{who}就在眼前，{their}竟看不出好處。主公，別當着天下人的面，再犯一回同樣的錯。",
      "@vslord:caocao,!lord:caocao Cao Cao keeps everybody who is useful to him, my lord, so {who} must have had a strong reason to go. Hear it, and use it. Say yes.|但凡有用的人，曹操都留得住。{who}竟走了，必有極大的緣故。主公問明白，拿來對付曹操。收下。",
    ],
    guestAgainst: [
      "@!fall You must not, my lord. You are pleased that somebody has chosen you over {their}. That is vanity, and {who} is counting on it.|主公，不可。有人棄了{their}來投你，你心裡得意。這是虛榮，{who}算準的正是這個。",
      "@stole,!fall,!horse You must send {item} back, my lord, and {who} with it. I can see that you have already chosen a shelf for it. Give it up.|主公必須把{item}送還，連{who}一併送回去。我看得出，擺在哪個架子上你都想好了。捨了罷。",
      "Your advisers quarrel from morning till night, my lord, and nothing is decided. Bring in {who}, and there will be one more quarrel. No.|主公帳下的謀士，從早吵到晚，事情一件也定不下來。再添一個{who}，不過多一場架吵。不可。",
    ],
  },

  // A long view. He thinks in fields, seasons, and years.
  jushou: {
    guestFor: [
      "An officer is like a field, my lord. {their} let this one run wild. Give {who} good work and a season or two, and you will have a harvest.|人才好比田地，主公。{their}把這一塊荒廢了。給{who}合適的差事，過上一兩季，必有收成。",
      "@able,!fall Count it twice, my lord. We gain a fine officer in {who}, and {their} loses one. No battle this year has done as much for us.|這筆帳要算兩回，主公：我們多了{who}，{their}少了一員大將。今年哪一仗也比不上。收下。",
      "@grief {their} killed {dead}, my lord, and so nobody in that house feels safe. More will leave it. Let them see that {who} was welcome here.|{their}殺了{dead}，那邊人人自危，還會有人出走。主公，教他們看見，我們厚待{who}。",
    ],
    guestAgainst: [
      "Time is on our side, my lord. We need only wait, and grow stronger. Why should we take a risk like {who}, when we need not take any?|日子越久，對我們越有利。主公只須等，等着變強。{who}這樣的風險，本不必冒，何苦去冒？",
      "@stole,!fall If you keep {item}, my lord, {their} will raid our border for years to get it back. It is a pretty thing. It is not worth one farm.|留下{item}，{their}年年都要來犯邊討還。東西是好東西，主公，可抵不上一戶農家。別收。",
      "@turncoat {who} has been planted in several houses, my lord, and never took root in one of them. I should not waste good ground on it.|{who}在好幾家待過，沒有一處扎下根來。主公，好地別種這樣的苗。",
    ],
  },

  // Severe, exact, a man of rules and signed papers.
  shenpei: {
    guestFor: [
      "I have no objection, my lord, if it is done properly. {who} must sign for all pay, report every morning, and lodge where I can see the door.|只要照規矩辦，我不反對，主公。{who}領餉要畫押，每日早晨來報到，住處要在我看得見的地方。",
      "@own {who} declared {item} at the gate, my lord, before anybody asked. Some of our own officers would not have done so. You may accept.|守門的還沒問，{who}便自己報明帶了{item}。主公，我們有些老將，還做不到這一步。可以收。",
      "@vslord:caocao,!lord:caocao Let {who} stay, my lord, but all that {who} knows of Cao Cao is to be written down tonight, and signed. I have the paper ready.|可以留下{who}，主公。只是曹操那邊的事，凡{who}知道的，今夜都要寫下來，畫了押。紙我已備好。",
    ],
    guestAgainst: [
      "@!fall {who} deserted a post, my lord. If one of my officers did that, he would be sentenced by noon. I cannot advise you to reward it.|{who}是擅離職守，主公。我的部下若敢如此，不到正午便定了罪。這種事，我不能勸主公獎賞。",
      "@vs:xuyou I know Xu You, my lord. His family took bribes over the grain tax, and he shared the money. I have the papers. Let him go elsewhere.|許攸我最清楚，主公。他家子姪濫收錢糧，他自己也分了一份，案卷都在我手裡。讓他到別處去罷。",
      "@stole The law on theft makes no exception for robbing an enemy, my lord. I read it again this morning, to be sure. {who} must go.|盜竊之律，並沒有「盜敵人之物者免罪」這一條，主公。今早我又查了一遍。{who}非走不可。",
    ],
  },

  // Cold and clever. He says terrible things calmly.
  liru: {
    guestFor: [
      "Say yes, my lord, and say it warmly. It costs nothing. If {who} disappoints us, nobody will ever ask where an exile has gone.|主公只管答應，答應得親熱些，反正不費什麼。{who}若不中用，一個流亡之人去了哪裡，沒有人會問。",
      "@vs:lubu Lu Bu can be bought, my lord. Others call that a fault. I call it convenient. Give him a horse and a title, and never stop paying.|呂布這人買得動。旁人當這是毛病，我看倒是方便。主公給他名馬、官爵，只是往後不能斷。",
      "@!fall Keep {who}, my lord, and send {their} a letter of thanks. {their} will begin to suspect everybody who is left. No army could do more harm.|留下{who}，再寫封信謝謝{their}。往後那邊看誰都像要走的。主公，派大軍去，也沒有這般厲害。",
    ],
    guestAgainst: [
      "@!fall,!grief Nobody leaves a warm house without a price, my lord, and {who} has not told us the price. I distrust a seller who will not name it. No.|好好的屋子不住，跑到這裡來，必有所求。{who}求什麼，卻沒說。不肯開價的買賣，主公，我信不過。",
      "@grief {who} left {their} for love of {dead}, my lord. People who can love like that are hard to command. Find yourself somebody colder.|{who}為了{dead}，連{their}都棄了。這樣重情的人，不好使喚。主公，另找個心冷些的罷。",
      "@turncoat Several lords have believed {who} before you, my lord. I looked at what became of them, and I found it very instructive. Refuse.|信過{who}的主公，前頭已有好幾位。他們後來怎麼樣，我一一看過，很長見識。主公，回絕罷。",
    ],
  },

  // The realist of Jing Province. Quiet, learned, good at waiting things out.
  kuaiyue: {
    guestFor: [
      "The great families will ask what became of {who}, my lord. If they hear that we were generous, their own sons will come to serve you next.|各家大族都會打聽，{who}在這裡過得如何。主公若待得厚，下一回來投的，便是他們自家的子弟。",
      "@lord:liubiao,year>=191 When you first came to Jing Province, my lord, I told you to reward those who came over to us, and more would follow. They did. Take {who}.|主公初到荊州時，我說過，厚賞來歸的人，旁人自會跟來。後來果然如此。今日也該收下{who}。",
      "@stole,!fall {their} will send an angry letter about {item}, my lord. I shall write a very long answer. After five letters, nobody will care. Keep {who}.|{their}必為{item}來信問罪，我便長長回一封。寫到第五封，事便淡了。主公，留下{who}。",
    ],
    guestAgainst: [
      "Such guests first want a roof, my lord. Then they want a gate to guard, and then the whole town. Give {who} food for the road, and no more.|這樣的客人，起初只求一片屋簷，接着要一座城門，末了便要整座城。主公，給{who}些乾糧，送客罷。",
      "@!fall We have peace because we stay out of other people's quarrels, my lord. This is a quarrel between {who} and {their}. Let it pass by our gate.|我們有太平日子過，靠的是不管閒事。這是{who}與{their}的糾葛，主公，讓它打門前過去罷。",
      "@turncoat {who} stays with a lord as long as the luck lasts, my lord, and nobody's luck lasts for ever. I should not wait to see it. Say no.|主公得勢時，{who}自然在；可誰家的運勢，也沒有長盛不衰的。何必等到那一天才看清？別收。",
    ],
  },

  // Zhang Lu's mild and sensible adviser. He wants his house to stay small and alive.
  yanpu: {
    guestFor: [
      "Say yes, my lord, but promise little. A guest who is promised much is soon disappointed. Give {who} a small post, and a kind word with it.|答應罷，主公，只是別許得太多。許多了，轉眼便要失望。給{who}一個小職位，再加一句好話，便夠了。",
      "@lord:zhanglu We put free rice beside the road for any stranger, my lord. How could we refuse {who}, who only asks us for work?|我們在路邊設義舍，誰來都有飯吃。{who}不過是來求個差事，反倒不收，豈不奇怪？師君，應了罷。",
      "@vs:pangde Pang De is the bravest man that I have ever met, my lord, and he never talks about it. Give him good armour, and he will hold any pass.|在下見過的人，數龐德最勇，他自己卻從不提。主公賜他一副好甲，哪道關口他都守得住。",
    ],
    guestAgainst: [
      "If we dare not trust {who} with a gate or a granary, my lord, then we have no use for {who}. It is kinder to say no now than in a year.|城門不敢交給{who}，糧倉也不敢，那留下來做什麼？主公，趁早回絕，總比過一年再趕人厚道。",
      "@vs:machao,year>=212 Ma Chao is a great fighter, my lord. But his father and his whole family died because of his last war. He would spend us in the same way.|馬超勇則勇矣，可上一場仗，把父親和全家都賠了進去。主公，他拿我們去拼，也不會手軟。別收。",
      "@stole,lord:zhanglu Our teaching asks people to confess what they have done, my lord. {who} has stolen {item}, and does not call it stealing. I should say no.|我們教中，有過須當自首。{who}偷了{item}，卻不肯認這是偷。師君，在下以為不可收。",
    ],
  },
};
