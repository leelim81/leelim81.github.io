// 斬使 What is said when a lord has the messenger put to death who came to offer an alliance (js/envoys.js `slay`,
// docs/VOICES.md), by nature. `slayWarn`: the lord's adviser, who is against it, of the messenger `{who}` sent by `{their}`.
// `slayOrder`: the lord, to the messenger `{who}`. `slayWord`: the messenger, last words, to the lord `{who}`; `{lord}` is
// the one who sent him. `slayHear`: that lord, when he learns what `{who}` has done to `{envoy}`.
export default {
  slayWarn: {
    righteous: [
      "My lord, even in the worst wars nobody harms a messenger. If you give this order, it can never be taken back.|主公，仗打得再兇，也沒有人傷害使者。這道令一下，再也收不回來。",
      "Send {who} home with a hard answer, my lord, if you must. But send {who} home.|主公若要回絕，話說得再硬也無妨。可{who}的人，請放回去。",
      "I have followed you gladly until today, my lord. I beg you not to make it harder.|我追隨主公，向來心甘情願。只求主公，別叫我往後為難。",
    ],
    fierce: [
      "My lord! I'd fight {their}'s whole army for you! But not somebody who came with a letter!|主公！叫我去打{their}全軍都行！可來人手裡，只有一封信啊！",
      "In a battle, my lord, I'd cheer you on! But not like this!|主公，若在戰場上，我給您吶喊助威！可這樣不行！",
      "This isn't a fight, my lord! There's no glory in it! Let {who} go, and then let's have a real war!|主公，這算什麼打仗！半點光彩也沒有！放了{who}，咱們堂堂正正打一場！",
    ],
    proud: [
      "It is beneath you, my lord. Strong lords send the messenger home. They want the story told.|主公，這有失身份。真正的強者會放使者回去，好叫人把話傳開。",
      "If we do this, my lord, we shall be talked about for a hundred years. I had hoped for a better reason.|此事一做，要被人說上一百年。主公，我原想留名，卻不是為了這個。",
      "Nobody will dare to come near us again, my lord. That includes everybody who might have been useful.|主公，往後沒人敢走近我們了。連有用的人，也不敢來了。",
    ],
    cunning: [
      "You will be feared, my lord, and fear is useful. But frightened lords join hands. Can we fight all of them at once?|主公會叫人害怕，這自有用處。可諸侯一怕，就會聯起手來。我們能同時打他們所有人嗎？",
      "One good thing would come of it, my lord. Nobody would ever lie to us about wanting peace. Nobody would offer it.|此事倒有一樣好處，主公：往後再沒人假意來求和了。因為根本沒有人會來。",
      "Think of it as a price, my lord. We pay with every friend that we might have had. What exactly are we buying?|主公，且當一筆買賣來看。付出去的，是往後所有的朋友。買回來的，到底是什麼？",
    ],
    fickle: [
      "I go on errands too, my lord. I should hate this to become the fashion.|主公，我也常替您出門辦事。這種風氣，可千萬別開。",
      "@gold/treasure Couldn't we just keep the present, my lord, and lose the letter? That would be rude enough.|主公，禮收下，信弄丟，不就行了嗎？這已經夠失禮的了。",
      "You may change your mind tomorrow, my lord. I often do. But {who} won't be able to come back.|主公，明日您也許就改主意了，我就常改。可{who}回不來了。",
    ],
    craven: [
      "They'll all come here, my lord! Every one of them! I've counted our walls, and we haven't got enough!|主公，他們會一齊打過來的！一個也不少！咱們的城牆我數過，不夠用！",
      "Oh, please don't, my lord! What if you send me next time, and somebody remembers this?|主公，求您別這樣！下回若派我出使，人家想起這件事，可怎麼辦？",
      "I don't like it, my lord. I don't like it at all. May I wait in the other room?|主公，我怕，我真的怕。我能不能到隔壁去等着？",
    ],
    steady: [
      "I'd not do it, my lord. You can end a war with {their} one day. You can't undo this.|換了我，我不做，主公。跟{their}的仗，總有打完的一天。這件事卻挽不回來。",
      "The men will obey you, my lord. But they won't sing on the march tomorrow.|主公，令，弟兄們會照辦。可明日行軍，沒有人會唱歌了。",
      "Sleep on it, my lord. {who} will still be here in the morning.|主公，睡一夜再定。到了明早，{who}還在這裡。",
    ],
    kind: [
      "Look at {who}, my lord. Somebody at home is counting the days. I beg you to let {who} go.|主公，您看看{who}。家裡也有人數着日子等。求您放{who}回去罷。",
      "You have never been cruel to anybody who trusted you, my lord. {who} trusted you, and walked in.|主公從不虧待信任您的人。{who}正是信得過您，才走進來的。",
      "I will say it only once, my lord, and then I will be quiet. This is wrong.|主公，這話我只說一遍，說完便不再開口。這件事，不對。",
    ],
  },
  slayOrder: {
    righteous: [
      "I know the rule about messengers, {who}. I set it aside today, and I shall answer for it myself. Guards!|不斬來使，這規矩我知道，{who}。今日由我破了，後果我自己擔。來人！",
      "There can be no oath between {their} and me. You carried the offer, {who}, and you must carry the answer. I take no pleasure in it.|我與{their}之間，立不得誓。話是你帶來的，{who}，答覆也只好由你來受。我並不痛快。",
      "Write down that I gave this order, and that {who} did nothing wrong. My quarrel is with {their}. Now carry it out.|記下來：令是我下的，{who}並無過錯，我的仇在{their}。行刑罷。",
    ],
    fierce: [
      "Friends with {their}?! HERE is my answer! Guards! Take {who} away!|跟{their}做朋友？！這就是我的回話！來人！把{who}拖下去！",
      "No alliance! No letter! And no messenger either! Do it, and sound the war drums!|不結盟！不回信！使者也不留！動手，擂戰鼓！",
      "You've got courage, {who}, walking in here with an offer like that! I'll give you that much! Guards!|{who}，帶這種話也敢走進來，膽量不小！這一條我認！來人！",
      "{their} wanted an answer from me! They'll hear this one all the way to the border! Guards!|{their}不是要我回話嗎？這一句，叫他在邊境上都聽得見！來人！",
    ],
    proud: [
      "{their} thinks that I need a friend. I need {their} to be afraid. Take {who} away, and do it where everybody can see.|{their}以為我缺朋友。我缺的，是他怕我。把{who}帶下去，當眾行刑。",
      "The law of envoys was written for people who have to be careful. I am not one of them. Guards.|不斬來使，那是給凡事都要小心的人立的規矩。我不在其中。來人。",
      "You spoke well, {who}. It makes no difference. I do not answer {their} with words.|{who}，話說得不錯，可惜沒有分別。我回{their}的話，用不着嘴。",
      "{their} offers me an alliance, as if the two of us were equals? There is only one reply to that. Guards.|{their}要同我結盟，當我與他平起平坐？這種話，只有一個回法。來人。",
    ],
    cunning: [
      "It is nothing that you said, {who}. But if you never go home, everybody will believe that I fear nobody. That is worth more than an ally.|{who}，不是你說錯了什麼。只是你若回不去，天下便都信我誰也不怕。這比一個盟友值錢。",
      "An alliance might last a year. A fright lasts much longer. I am sorry, {who}. Guards.|盟約頂多管一年，一場驚嚇卻管得久。對不住了，{who}。來人。",
      "{who} has seen my hall, my maps, and which of my chairs are empty. No, I do not think that {who} can go home.|我這大堂，我的地圖，哪幾張椅子空着，{who}都看見了。不成，{who}不能回去。",
      "Let {their} wonder for a few days why nobody comes back. People who are wondering make mistakes. Guards.|讓{their}猜上幾天，人怎麼還沒回來。一個人只顧着猜，就要出錯。來人。",
    ],
    fickle: [
      "Yesterday I might have said yes, {who}. This morning I woke up in another mood. Take {who} away.|{who}，換了昨日，我興許就答應了。今早醒來，心情變了。帶下去。",
      "Everybody tells me that it's never done. Then nobody will be expecting it! Guards!|人人都說從來沒有這樣的事。那就誰也料不到了！來人！",
      "I was going to say yes. Then I asked myself which of the two people would talk about for longer. Guards!|我本來要答應的。轉念一想，哪一樣更叫人議論個沒完？來人！",
    ],
    craven: [
      "What if it's a trap? What if {their} sent you to look at my gates? No, no, I can't let you go home! Guards!|萬一是計呢？萬一{their}是派你來看我城門的呢？不行，不行，不能放你回去！來人！",
      "If they're afraid of me, they won't come here! That's how it works, isn't it? Do it quickly! I won't look!|他們怕了我，就不會來了！是這個道理吧？快動手！我不看！",
      "You keep looking at the door, {who}! Why do you keep looking at the door? Guards! GUARDS!|{who}，你老看着門口！你老看着門口做什麼？來人！快來人！",
    ],
    steady: [
      "I've thought it over. There'll be no peace between {their} and me, and it's best that {their} knows it. Guards.|我想過了。我跟{their}之間沒有太平可言，叫他早些明白也好。來人。",
      "I don't give many orders like this one. I'm giving it now. Make it quick, and see that {who} is buried properly.|這樣的令，我不常下。今日下了。手腳利落些，再把{who}好好安葬。",
      "You did your job, {who}, and it's nothing against you. But my answer is no, and {their} has to believe it. Guards.|{who}，你差事辦得好，這不是衝你來的。可我的答覆是不，還得叫{their}相信。來人。",
    ],
    kind: [
      "Forgive me, {who}. I looked for another way all night, and I did not find one. ...Take {who} away, and be gentle.|{who}，原諒我。我想了一夜，也沒想出別的法子。……帶下去罷，手輕些。",
      "I used to believe that I could never give this order. The war has changed me, and I do not like it. Guards.|從前我以為，這樣的令我永遠下不了。打了這些年仗，人變了，我自己也不喜歡。來人。",
      "Is there a family, {who}? They will want for nothing as long as I live. That is all that I can offer you now.|{who}，家裡還有人嗎？有我在一日，必不叫他們缺衣少食。如今我能給你的，只有這一句了。",
    ],
  },
  slayWord: {
    righteous: [
      "I came in by the front gate, with no sword. Remember that, {who}, when you cannot sleep.|我從正門進來，身上沒有帶刀。{who}，夜裡睡不着時，想想這一條。",
      "I was sent here to ask for peace, and I asked for it. Whatever is done today, I did not do it.|我奉命來求和，也求了。今日之事，不論史書怎麼寫，錯不在我。",
      "@!ruler Tell {lord} that I delivered every word. That is all that I want anybody to say of me.|告訴{lord}，要傳的話，我一字不漏都傳到了。旁人提起我，有這一句就夠。",
    ],
    fierce: [
      "You'd kill somebody who has no sword?! Give me one! Give me one, and THEN we'll see!|對着手無寸鐵的人動手？！給我一把刀！給了刀，咱們再看！",
      "@!ruler {lord} will come for you! I'm only sorry that I won't be there to watch!|{lord}會來找你算賬！那一日我看不着，真不甘心！",
      "Ten of you, for one messenger?! Well! At least somebody here knows what I'm worth!|對付一個使者，要來十個人？！好！算你們當中還有識貨的！",
    ],
    proud: [
      "So this is how {who} answers a question. I shall be remembered for coming here. You will be remembered for this.|{who}原來是這樣回話的。世人會記得我來過，也會記得你做了什麼。",
      "Do not hold my arms. I walked in here by myself, and I can walk out by myself.|別架着我。我是自己走進來的，也能自己走出去。",
      "I have stood before greater lords than you, {who}, and they offered me a chair.|比你體面的主公，我見過不少，{who}。人家都會請我坐下。",
    ],
    cunning: [
      "You have just made {lord}'s war very easy to explain, {who}. I could not have done it better myself.|從此{lord}出兵，連理由都不必找了。{who}，換我來辦，也辦不得這麼好。",
      "Think, {who}. Who will ever bring you an offer again? ...No? Then I have told you for nothing.|{who}，你想想，往後還有誰肯來給你帶話？……不聽？那算我白說了。",
      "I knew that this could happen, {who}. I put it at the bottom of my list. I was wrong about you.|這一步，我來之前也料過，排在最末一條。{who}，是我看錯了你。",
    ],
    fickle: [
      "Wait! What if I didn't go home? What if I worked for you? ...You aren't even going to think about it?|慢着！我不回去了，行不行？我替你辦事，行不行？……你連想都不想一下？",
      "I told them to send somebody else. I said that I had a cold. I should have said that it was the plague.|我早說叫別人來。我說我着涼了。早知道，該說染了瘟疫。",
      "It was a good offer, you know. I'd have taken it myself.|其實，這條件真不壞。換了我，早答應了。",
    ],
    craven: [
      "But I'm only the messenger! I didn't even write it! You can't! Nobody does this!|我只是個送信的！信也不是我寫的！不能這樣！從來沒有人這樣！",
      "Can't I just go home? I'll say that you were out! I'll say that I never found the house!|讓我回去不行嗎？我就說你不在家！我就說沒找着地方！",
      "My mother said that it was a safe job. She said that nobody hurts a messenger.|我娘說，這差事最穩當。她說，誰也不會為難送信的。",
    ],
    steady: [
      "Well. Somebody had to come. Give my horse some water, will you? It's been a long road.|罷了，總得有人來。給我的馬喝口水吧，牠走了遠路。",
      "I've carried messages for years, and nobody ever laid a hand on me. You'll be sorry for this, {who}. Not today, but you will.|我送了許多年的信，沒人動過我一根指頭。{who}，你會後悔的。不在今日，總有一日。",
      "I won't beg. Just send my letters home. They're in the left saddlebag.|我不求你。只請把我的家書送回去，在左邊的鞍袋裡。",
    ],
    kind: [
      "I am not angry with you, {who}. I am sorry for everybody who will have to fight, because of this.|{who}，我不怪你。我只替那些人難過。為了今日這件事，他們又要上陣了。",
      "The guards who brought me in were kind to me. I beg you, do not make them do it.|帶我進來的那幾位兄弟，待我很和氣。求你，別叫他們動手。",
      "There might have been peace by the spring. I had begun to look forward to it.|本來到了春天，興許就不必再打了。我都已經盼上了。",
    ],
  },
  slayHear: {
    righteous: [
      "{envoy} went there without a sword, because I said that it was safe. That is my debt now, and {who} will pay it.|{envoy}是空着手去的，因為我說過不會有事。這筆債如今在我身上，要{who}來還。",
      "There is one law that even enemies keep, and {who} has broken it. There will be no more letters.|有一條規矩，連敵人之間也守，{who}卻破了。往後，不必再寫信了。",
      "Leave an empty place at my table for {envoy}. It stays empty until {who} has answered for this.|席上給{envoy}留個空位。{who}一日不償此債，那位子便空一日。",
    ],
    fierce: [
      "{who} did WHAT?! To a MESSENGER?! Get my horse! Get EVERYBODY's horse!|{who}幹了什麼？！殺了使者？！備馬！把所有人的馬都備上！",
      "{envoy} owed me a drink! And now {who} owes me a great deal more than that!|{envoy}還欠我一頓酒！現在{who}欠我的，可不止一頓酒了！",
      "No more talking! Ever! {who} wants a war, so let's go and bring one!|不談了！永遠不談了！{who}想打仗，咱們就把仗給他送去！",
    ],
    proud: [
      "{who} was not aiming at {envoy}. This was meant for me, and done to somebody who could not strike back.|{who}這一刀不是衝着{envoy}，是衝着我。偏還挑了個不能還手的。",
      "I offered {who} my hand, and I do not do that twice. Next time I shall bring an army.|我向{who}伸過手，這種事我不做第二回。下回帶去的，是大軍。",
      "So {who} wishes to be feared. I am not afraid. I am only keeping count.|{who}想叫人怕他。我不怕，我只是記着賬。",
    ],
    cunning: [
      "{who} thinks that this frightens us. It has done something far more useful. Now nobody will stand beside {who}.|{who}以為能嚇住我們，其實倒幫了大忙：從今往後，沒有人肯站在{who}那邊了。",
      "Let every lord in the land hear how {envoy} died. I want them to think of it whenever a letter comes from {who}.|把{envoy}怎麼死的，說給天下諸侯聽。往後{who}再給誰寫信，叫他們都想一想。",
      "I asked {who} a question, and I have my answer. I only wish that it had not cost me {envoy}.|我問了{who}一句話，如今有了答覆。只恨，賠上了{envoy}。",
    ],
    fickle: [
      "I was only being friendly! Well, I can be unfriendly, too. Ask anybody!|我可是一番好意！好，翻臉我也會。不信去問問別人！",
      "And to think that I nearly went myself! ...Somebody bring me a chair. And then an army.|想想我險些自己去了！……給我搬張椅子來。再給我點兵。",
      "I never liked {who}. I said so before the offer. Didn't I say so? Somebody must have heard me.|我從來就不喜歡{who}。派人去之前我就說過。我說過吧？總有人聽見吧？",
    ],
    craven: [
      "{who} killed {envoy}? But {envoy} was so polite! What would {who} do to ME?|{who}把{envoy}殺了？{envoy}那麼有禮數！那要是換了我，還得了？",
      "Shut the gates! Open no letters! If anybody comes from {who}, I'm not at home!|關城門！信一封也別拆！{who}那邊來人，就說我不在家！",
      "I'm frightened, yes. But do you know, I think that I'm more angry than frightened. How strange. Send for the generals.|我怕，我是怕。可說來也怪，這回我的火氣，比害怕還大。去把將軍們叫來。",
    ],
    steady: [
      "Tell {envoy}'s family that I'll come to see them myself. Then tell the captains to get ready.|告訴{envoy}家裡，我親自去一趟。再告訴諸將，預備出兵。",
      "I won't shout about it. I just won't forget it.|我不會大呼小叫。我只是忘不了。",
      "All right. Now we know what {who} is. That makes the next part simpler.|好。{who}是什麼樣的人，如今清楚了。往後的事，反倒好辦。",
    ],
    kind: [
      "I sent {envoy} there to stop people dying. ...Leave me alone for a little while.|我派{envoy}去，是為了不再死人。……讓我一個人待一會兒。",
      "Who has told the family? ...No, let me do it. I was the one who said that it was safe.|家裡人知道了嗎？……不，我去說。當初是我說不會有事的。",
      "I would still make peace with everybody else in the land. With {who}, I no longer see how.|天下旁人，我仍願與他們講和。至於{who}，我想不出怎麼講了。",
    ],
  },
};
