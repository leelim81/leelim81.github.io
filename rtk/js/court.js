// The court (朝廷): how a lord treats captives, and how the land remembers it.
// Two reputation scores follow the player, 仁 Virtue (mercy, honour) and 威 Dread (fear). What a captive says and
// does depends on three things: their nature (js/persona.js), what lies between them and the player (a debt, a
// false oath, a friend in the player's camp, blood), and the player's reputation.
import { nature, bond, face, isTyrant } from './persona.js';
import { voice, hasOwn } from './voices.js';
import { bloodOf, caughtBy } from './grudge.js';

// Charisma (魅力) is not in the base officer data; key figures are set by hand, everyone else is derived.
const CHA = {
  liubei: 99, caocao: 92, sunjian: 86, sunce: 90, sunquan: 88, yuanshao: 84, yuanshu: 55, dongzhuo: 40, lubu: 52,
  zhugeliang: 92, zhouyu: 90, guanyu: 88, zhaoyun: 85, zhangfei: 45, liubiao: 70, gongsunzan: 72, machao: 80,
  mateng: 78, diaochan: 95, simayi: 70, xunyu: 85, zhangjiao: 90, kongrong: 82, taoqian: 74, liuzhang: 58,
};
export const charisma = (g) => CHA[g.id] ?? Math.round(Math.min(95, 35 + g.lead * 0.35 + g.int * 0.25));

export const REP0 = { virtue: 20, dread: 0, executed: 0, released: 0, fooled: 0 };

export function repTitle(rep) {
  const { virtue: v, dread: d } = rep;
  if (d >= 100) return { zh: '獨夫', en: 'Enemy of All', note: 'You stand against the world, and stand alone.' };
  if (d >= 80) return { zh: '暴君', en: 'Tyrant', note: 'Feared and hated. Captives prefer death; few serve you sincerely.' };
  if (d >= 60 && v < 30) return { zh: '冷血', en: 'Ruthless Lord', note: 'Nobody expects mercy from you, and few serve you gladly.' };
  if (d >= 35 && v >= 45) return { zh: '霸王', en: 'Iron-Willed Hegemon', note: 'Respected and feared in equal measure.' };
  if (d >= 35) return { zh: '梟雄', en: 'Feared Warlord', note: 'Enemies waver before you, but captives may fight to the death.' };
  if (v >= 80) return { zh: '歸心', en: 'Beloved of All', note: 'Hearts turn to you from every corner of the realm. Some foes surrender.' };
  if (v >= 60) return { zh: '仁君', en: 'Benevolent Lord', note: 'Your mercy is famed. Officers trust you; some foes surrender.' };
  if (v >= 40) return { zh: '明主', en: 'Just Ruler', note: 'Known as fair. Talent is drawn to you.' };
  return { zh: '新興', en: 'Rising Lord', note: 'The realm has yet to take your measure.' };
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const fill = (s, n) => s.replace(/\{(\w+)\}/g, (_, k) => n?.[k] ?? '');
const famous = (g) => g.war >= 88 || g.lead >= 88 || g.int >= 90;

// ================= the lines =================
// Each table is keyed by nature, then by the face the realm sees: plain, virtue or dread. A missing face falls
// back to plain. Names in braces come from the court context: {name} the captive, {old} their side, {lord} the
// player's lord, {friend} someone dear to them in the player's camp ({fw}: what they call that person), {bound}
// the one they follow, {dead} someone dear the player put to death, {by} the officer who took them.

// What the captive says when brought in (shown on the court card).
const MOOD = {
  righteous: {
    plain: ['Ask what you will. My answer was given the day I swore my oath.', 'I lost the field. I did not lose my honour.'],
    virtue: ['They say you treat prisoners as guests. I see it is true. It changes nothing, but I thank you.'],
    dread: ['I know what happens in this hall. Spare me the speeches.'],
  },
  fierce: {
    plain: ['Ropes! You need ropes to talk to me? Cut them and say that again!', 'Hah! One lucky day and you think you own me.'],
    virtue: ['Soft hands, soft words. Is this a court or a nursery?'],
    dread: ['Go on, then. Fetch your axe. I will face it with my eyes open.'],
  },
  proud: {
    plain: ['You may have my sword. You do not have leave to use my name so freely.', 'I am no common prisoner. See that your men remember it.'],
    virtue: ['A courteous gaoler is still a gaoler.'],
    dread: ['So this is the slaughterhouse. I expected it to smell worse.'],
  },
  cunning: {
    plain: ['Let us skip the theatre. You want something. So do I.', 'An interesting position. Yours, I mean, not mine.'],
    virtue: ['A name for mercy is a useful thing. I wonder what it costs you.'],
    dread: ['Fear is a fine tool, until it is the only one you have left.'],
  },
  fickle: {
    plain: ['No hard feelings, I hope? A soldier fights for whoever pays.', 'Well! Here we are. Shall we talk terms?'],
    virtue: ['They say you are generous, my lord. I have always admired generosity.'],
    dread: ['My lord! Let us not be hasty. I am worth far more alive!'],
  },
  craven: {
    plain: ['P-please… I only followed orders.', 'I never wanted to fight you. They made me!'],
    virtue: ['They said you were merciful… they did say that… didn\'t they?'],
    dread: ["Please, don't hang my head on your gate! I'll tell you anything!"],
  },
  steady: {
    plain: ['I did my duty. Do yours.', 'My men fought well. Treat them fairly; I ask nothing for myself.'],
    virtue: ['Your people fed my wounded before they asked a single question. I saw that.'],
    dread: ['I have seen the heads on your gate. I am ready.'],
  },
  kind: {
    plain: ['Enough blood was spilt today. What happens now is in your hands.'],
    virtue: ['If I must be a prisoner, I am glad to be yours.'],
    dread: ['How many widows did you make this season, I wonder?'],
  },
};

const REFUSE = {
  righteous: {
    plain: ['I swore an oath to {old}. I will not break it.', 'I cannot. Forgive me: my honour forbids it.', 'If I could change lords this easily, my sword would be no use to you either.'],
    virtue: ['You are a better lord than I was told. I am sorry. My word was already given.'],
    dread: ['I have seen your gate. I will not help you fill it.'],
  },
  fierce: {
    plain: ['Hah! I\'d rather die than serve you!', 'Untie me and I\'ll show you what I think of your offer!', 'Never. Do what you will.'],
    virtue: ['You talk nicely. Beat me a few more times and maybe I\'ll listen.'],
    dread: ['Threats? I eat threats for breakfast. NO.'],
  },
  proud: {
    plain: ['Kneel? To you? I think not.', 'I was born to command, not to change banners when the wind shifts.'],
    virtue: ['Your courtesy does you credit. It does not make you my better.'],
    dread: ['You ask me to carry your headsman\'s blade? No.'],
  },
  cunning: {
    plain: ['A clever offer. But I know where my interest lies.', 'Ask me again when the realm has decided. Not before.', 'A good offer. Not yet good enough.'],
    virtue: ['You argue well. I am almost persuaded. Almost.'],
    dread: ['Serve a lord who kills what he cannot use? I can count, my lord. Sooner or later I would be of no use.'],
  },
  fickle: {
    plain: ['Tempting… but {old} is not finished yet. Ask me when the wind has turned.', 'What are you offering? …Is that all? No.'],
    virtue: ['You are kind, my lord, truly. But kindness does not pay for my stables.'],
    dread: ['I… would rather take my chances in the cell, if it is all the same to you.'],
  },
  craven: {
    plain: ['I c-can\'t! They would kill my family if I turned!', 'Please don\'t ask me that. {old} has eyes everywhere!'],
    virtue: ['You have been so kind… but I am more afraid of {old} than of you. Forgive me.'],
    dread: ['I… I… no. No! If I serve you I die later instead of now, that is all!'],
  },
  steady: {
    plain: ['I swore an oath to {old}. I will not break it.', 'My answer is no.', 'A soldier does not choose his lord twice.'],
    virtue: ['You have treated me fairly, and I thank you. My answer is still no.'],
    dread: ['Serve the lord who beheads helpless prisoners? Never.'],
  },
  kind: {
    plain: ['I cannot leave those who trusted me.', 'Too many would suffer for my turning. No.'],
    virtue: ['I believe you mean well. But there are people behind me I cannot abandon.'],
    dread: ['There is blood on every step of this hall. I will not add my name to it.'],
  },
};

const JOIN = {
  righteous: { plain: ['I do not give my word lightly. You have it now, until death.', 'Then I swear it before Heaven: your enemies are mine.'], virtue: ['I have watched how you treat the beaten. That is a lord worth an oath. You have mine.'] },
  fierce: { plain: ['Hmph. You fight well. I\'ll fight for you. For now.', 'Ha! Fine! Point me at your enemies!'], virtue: ['You\'re too soft by half. But your men would die for you, and that I understand. I\'m in.'] },
  proud: { plain: ['I will serve as your general, not your servant. Remember the difference.', 'Very well. Give me a command worthy of my name.'], virtue: ['There is no shame in serving a lord the whole realm speaks well of. I accept.'] },
  cunning: { plain: ['I have weighed it. You are the better wager.', 'A wise lord deserves wise counsel. I accept.'], virtue: ['Mercy that wins officers without a battle… I should like to study that from the inside. I accept.'] },
  fickle: { plain: ['A wise choice, my lord. Mine, I mean! You won\'t regret it.', 'Done! When do I get my troops back?'], virtue: ['A generous lord and a winning side. What more could one ask? I\'m yours.'] },
  craven: { plain: ['Yes! Yes, of course. Whatever my lord commands.', 'I\'ll serve! I was never happy over there, truly.'], virtue: ['You won\'t hurt me? Then… then yes. I would rather serve a kind lord than a cruel one.'] },
  steady: { plain: ['You have treated me fairly. I will serve you with all I have.', 'Then my spear is yours, my lord.'], virtue: ['My men speak well of you, and soldiers do not lie about such things. I am yours.'] },
  kind: { plain: ['If your road leads to peace, I will walk it with you.'], virtue: ['I have looked a long time for a lord who spares the beaten. Let me help you.'] },
  dread: ['…Yes. I will serve. Please. There is no need for the axe.', 'I yield. You have made the other choice very clear.'],
};

// A false oath. Each nature gives itself away differently: a careful player can learn the tells.
const FEIGN = {
  righteous: ['Yes. I swear it.', '…You have my word.'],
  fierce: ['Fine. FINE! I\'ll serve. Now get these ropes off me.', 'Yes, yes, your enemies are mine. Where\'s my horse?'],
  proud: ['…Very well. I kneel.', 'I accept. Let us say no more about it.'],
  cunning: ['It would be an honour. I have long thought our aims were the same.', 'I accept. You will find me… very useful.'],
  fickle: ['Of course, of course! I have always admired you, my lord! I will serve you loyally. Truly!', 'You are the greatest of all lords! I am honoured beyond words, truly!'],
  craven: ['Yes! Yes, I swear it! Loyal to the death! Command me, my lord, and I obey!', 'Anything! I swear on my ancestors, all of them, twice!'],
  steady: ['I will serve you loyally, my lord. Truly.', 'My spear is yours. You need not doubt it.'],
  kind: ['If it will end the fighting sooner… yes. I swear.'],
};

// home from the prison of a house that has fallen
const HOME = {
  righteous: ['They asked me every day to kneel. My knees are stiff now, but not from kneeling.', 'I counted the days on the wall, my lord. I never once counted you out.'],
  fierce: ['Who has my horse? Somebody tell me who has my horse!', 'I shouted at them for weeks. I have no voice left. Give me a spear instead.'],
  proud: ['Say nothing of how I was taken. I shall repay it on the field.', 'The bread was poor and the company was worse. Where do you want me?'],
  cunning: ['Guards talk, my lord. I have had weeks with nothing to do but listen.', 'A prison is a quiet place to think. I have thought of several things.'],
  fickle: ['I told them you would come. I told them so every day! Well, most days.', 'They offered me a good post, you know. I said no. More or less at once.'],
  craven: ['Is that real soup? May I sit nearer the fire?', 'If it is all the same to you, my lord, I should like to guard something indoors for a while.'],
  steady: ['The gate stood open, so I walked home. What needs doing?', 'I am thinner, my lord, and otherwise the same. Put me to work.'],
  kind: ['There were others in those cells, my lord. I have brought them with me. They are hungry.', 'One of the guards had a sick child. He let me write a letter. It never reached you, then?'],
};
export const homeLine = (g) => pick(HOME[nature(g)] || HOME.steady);

const LAST = {
  righteous: {
    plain: ['I die loyal. Tell {old}… I did not kneel.', 'My body you may take. My loyalty, never.', 'I have no regrets. Strike true.'],
    virtue: ['I thought better of you. So did the realm.'],
    dread: ['One more head for your gate. It will not make the others love you.'],
  },
  fierce: {
    plain: ['Do it! I go to my death laughing!', 'Strike, then! My ghost will haunt your camp!', 'Make it a clean stroke, or I\'ll laugh at your headsman!'],
    dread: ['Is that the famous axe? I\'ve had worse from a tavern keeper!'],
  },
  proud: {
    plain: ['You are not worthy to take my head. Send someone better.', 'Look well. This is how one of my blood dies.'],
    virtue: ['So the mask slips. I confess I am almost relieved.'],
    dread: ['Hurry up. Your company is the worse punishment.'],
  },
  cunning: {
    plain: ['History will judge you for this.', 'You lose more than I do today. Every officer in this hall is watching, and thinking.'],
    virtue: ['So the merciful lord kills when it suits him. A pity that I shall not live to tell anybody.'],
    dread: ['So this is the kind of lord you are. I pity your officers.'],
  },
  fickle: { plain: ['No, wait. WAIT! I said I\'d serve!', 'This is a mistake! I could have been useful to you!'] },
  craven: { plain: ['Mercy! Please, my lord, I have a family!', 'No no no no… not like this!'] },
  steady: {
    plain: ['I have no regrets. Strike true.', 'I die loyal. That is enough.'],
    virtue: ['I was told you were fair. I see I was told wrong.'],
    dread: ['I knew how this would end when they bound my hands.'],
  },
  kind: { plain: ['I forgive you. I am not sure Heaven will.', 'Let mine be the last blood, at least. Promise me that.'], dread: ['Poor lord. You no longer know any other way, do you?'] },
};

// The stroke is ordered and the captive breaks.
const PLEA = {
  craven: ['W-wait! I\'ll serve you! Anything! I know the roads, the passwords, the stores, everything!', 'Mercy! I yield, I yield! I\'ll hold your stirrup if you ask it!'],
  fickle: ['My lord, think! A dead officer wins you nothing. A live one could open {old}\'s gates. Let me kneel!', 'Wait! I never said no, did I? Not truly! I\'ll swear whatever you like!'],
  other: ['Stop. Stop! …I yield. I will swear whatever you ask.', 'Wait. I have changed my mind. Let me live, and I am yours.'],
};

// Set free.
const THANKS = {
  righteous: {
    plain: ['You have shown me honour. One day I shall repay this debt.', 'I will not forget. Whatever comes between us, I owe you a life.'],
    virtue: ['The stories are true, then. I will repay this, on my honour.'],
    dread: ['You? Mercy? …I do not understand you. But a debt is a debt, and I pay mine.'],
  },
  fierce: {
    plain: ['Letting me go? Hah! You\'ll regret it. Next time I\'ll have your head!', 'You\'re a strange one. Don\'t expect me to go easy on you for this!'],
    virtue: ['Hmph. Strange lord. …Next time we fight, I\'ll make it quick for you. That\'s my thanks.'],
    dread: ['What\'s the trick? …No trick? Then the headsman has learned mercy.'],
  },
  proud: {
    plain: ['I did not ask for your pity, and I will not thank you for it.', 'Keep your charity. I will take my freedom as my due.'],
    virtue: ['A gracious gesture. I will remember it, as one remembers a courtesy between equals.'],
    dread: ['Am I not worth killing? You insult me twice.'],
  },
  cunning: {
    plain: ['Generous… or calculating. Either way, I am in your debt.'],
    virtue: ['You free me so that I will carry the tale of your mercy. Clever. I shall tell it. It happens to be true.'],
    dread: ['The tiger opens the cage. Whatever game this is, I shall be thinking about it for a long time.'],
  },
  fickle: {
    plain: ['Most generous, my lord! I shall never forget it. Never!', 'Free? Ha! I always said you were the reasonable one.'],
    virtue: ['Truly the kindest of lords! If {old} ever falls on hard times, I know whose door to knock on.'],
    dread: ['Free? Just like that? …I\'m going. I\'m going now, before you change your mind.'],
  },
  craven: {
    plain: ['Thank you, thank you, thank you! I\'ll never raise a spear against you again, I swear it!'],
    dread: ['It\'s a trick. I\'ll get an arrow in the back at the gate… won\'t I? …No? Oh, bless you, my lord!'],
  },
  steady: {
    plain: ['You spare me? …I will remember your mercy, my lord.'],
    virtue: ['My men said you were fair. I will tell them they were right.'],
    dread: ['I expected the block. I do not know what to say. …Thank you.'],
  },
  kind: {
    plain: ['There is too little of this in the world. Thank you.'],
    virtue: ['May Heaven keep you as you are. The realm needs it.'],
    dread: ['Then the tales of you are not the whole truth. I am glad of it.'],
  },
};

// Spared for the third time, the captive will not leave.
const YIELD = {
  righteous: ['Three times spared. If I walk out of that gate again, I am the one without honour. Let me serve you instead.'],
  fierce: ['Enough! Three times you\'ve had my neck under your boot, and three times you\'ve lifted it. I\'m no beast that can\'t learn. I\'m staying. Point me at your enemies!'],
  proud: ['Three times. Even my pride can count. …I would be honoured to serve under your banner.'],
  steady: ['Three times you could have killed me. I have run out of reasons to fight you, my lord. Let me stay.'],
  kind: ['I cannot keep taking your mercy and giving back war. Let me stay, and help you end it.'],
  other: ['Again? …No. I am not leaving this time. Three lives I owe you. Let me pay them back in your service.'],
};

// Lines that come from what lies between captive and player. Checked in order; the first that fits is used.
const REL = {
  mood: [
    [(c) => c.blood, ['You killed {dead}. There is nothing you can say that I will hear.', '{dead}\'s blood is on your hands. Look at me when I say it.']],
    [(c) => c.traitor, ['Ha… caught again. Surely you are not still sore about last time?', 'Yes, I lied to you. In your place I would be angry too.']],
    [(c) => c.grudge, ['{lord}. I prayed to meet you sword in hand, not like this.']],
    [(c) => c.friend, ['Is it true {friend} serves under your banner? …Let me see my {fw}.', 'I heard {friend} is with you. Is my {fw} well?']],
    [(c) => c.caught >= 3, ['Again. I begin to think Heaven is trying to tell me something.', 'Do you keep a cell with my name on it by now?']],
    [(c) => c.owes, ['So we meet again. I had not found a way to repay you, and now I owe you a second time.', 'You again. I have not forgotten what I owe.']],
    [(c) => c.by && ['fierce', 'steady', 'righteous'].includes(c.nature) && c.face !== 'dread', ['{by} fights well. Give that officer my respects.', 'It took {by} to bring me down. I can live with that.']],
  ],
  refuse: [
    [(c) => c.blood, ['Serve the hand that killed {dead}? I would sooner lie in the grave beside {dead}.', 'There is blood between us, {lord}. No oath washes it out.']],
    [(c) => c.grudge, ['I have hated you too long to stop now.', 'You know what you did. Do not ask me to forget it.']],
    [(c) => c.bound && !c.boundHere && !['craven', 'fickle'].includes(c.nature), ['{bound} still lives and still fights. While that is so, I am not free to answer you.', 'Where {bound} goes, I go. Ask me nothing more.']],
    [(c) => c.bound && c.boundHere && !['craven', 'fickle'].includes(c.nature), ['Ask {bound} first. My answer is whatever {bound}\'s is.']],
    [(c) => c.unworthy, ['Kneel to you? I have never once heard your name spoken with respect.', 'Come back when you command something worth joining.']],
  ],
  join: [
    [(c) => c.yields, ['Three times you have beaten me, and each time treated me better than I deserved. Even a stone would yield. I am yours, truly.']],
    [(c) => c.friend, ['If {friend} trusts you, that is enough for me. I am yours.', 'To stand beside my {fw} again… yes. I will serve.']],
    [(c) => c.owes, ['You gave me my life once. It was already yours. Take the rest.', 'I told you I pay my debts. Here is the first payment: my oath.']],
    [(c) => !c.oldAlive, ['My lord is gone, and my oath went with him. I will give you a new one.', 'There is nothing left to go back to. Let me help you build something better.']],
    [(c) => c.oldTyrant && ['righteous', 'kind', 'steady'].includes(c.nature), ['I served a tyrant because I had sworn to. Let me serve a better cause.', 'I have wanted to leave {old} for a long time. I never thought the door would look like this.']],
  ],
  last: [
    [(c) => c.blood, ['Good. I go to {dead}. We will wait for you together.']],
    [(c) => c.traitor, ['Heh. I fooled you once, at least. That will have to be enough.', 'A false oath, a sharp axe. Fair enough.']],
    [(c) => c.owes, ['You gave me this life once. Take it back. We are even.']],
    [(c) => c.friend, ['Tell {friend}… no. Tell {friend} nothing. Let my {fw} remember me standing.']],
    [(c) => c.bound && !c.boundHere && !['craven', 'fickle', 'kind'].includes(c.nature), ['{bound} will come for you. I only wish I could watch.']],
  ],
  thanks: [
    [(c) => c.blood, ['You kill {dead} and then play at mercy? Keep your gift. I owe you a blade and nothing else.']],
    [(c) => c.traitor, ['You\'re letting me go? After last time? Ha! You never learn. Not that I\'m complaining.']],
    [(c) => c.spared >= 1 && c.nature !== 'fickle', ['Twice now. A person could grow ashamed of being forgiven so often.', 'Again you let me go. I am running out of ways to hate you.']],
    [(c) => c.friend, ['Tell {friend} I am well. And… thank you.']],
  ],
};

// Officers and pairs with a voice of their own. Keys: an officer id, or 'lord>captive' for one lord and one captive.
const SPEC = {
  guanyu: { refuse: ['My oath of the Peach Garden binds me to Liu Bei. Not you, not any lord, can change that.'], last: ['My body you may take. My loyalty, never.'], thanks: ['You have shown me honour. One day I shall repay this debt.'] },
  zhangfei: { refuse: ['Serve YOU?! I\'d sooner eat dirt! Untie me and fight me!'], last: ['Do it, then! Zhang Fei fears nothing!'], thanks: ['You\'re letting me go?! …Bah! Don\'t think this makes us friends!'] },
  lubu: {
    mood: ['These ropes are too tight. Loosen them. …Please.', 'You have caught the tiger. Now, do you know what to do with one?'],
    join: ['Ha! Now this is wisdom. With me as your vanguard, the realm is yours!'], last: ['W-wait! With me as your general, the realm would be yours! Spare me!'],
    refuse: ['Untie these ropes first, and then we will talk.'], plea: ['Wait! You on foot and I on Red Hare, and who under heaven could stand against us? Let me serve you!'],
    thanks: ['Free? Ha ha ha! You will not regret it. Lu Bu remembers his friends… for as long as it suits him.'],
  },
  huaxiong: { refuse: ['Hua Xiong serves the Grand Tutor. Spare me your words.'], last: ['Tell the Grand Tutor that Hua Xiong held the pass as long as he had breath!'] },
  zhaoyun: { refuse: ['I already serve a lord worth dying for.'], thanks: ['You are a rare lord. I will remember this.'] },
  zhangliao: { join: ['I have seen how you lead. Very well. Zhang Liao is yours.'], last: ['I am only sorry to die for so little. Strike.'] },
  gaoshun: { refuse: ['…'], last: ['…I have nothing to say. Do it.'], mood: ['…'] },
  dongzhuo: { mood: ['Do you know who I am?! Unbind me this instant!'], last: ['You dare?! I am the Grand Tutor! Guards! GUARDS!'], plea: ['Gold! I have gold, more than you have ever seen! Half of it. All of it! Only put down that axe!'] },
  liru: { mood: ['Well played. In your place, I would have shown even less mercy.'], last: ['I counselled worse than this for lesser reasons. I have no complaint.'] },
  lijue: { plea: ['Wait, wait! I know where the Grand Tutor keeps his treasure! Let me live and it\'s yours!'] },
  chengong: { last: ['Send me out. A man who errs in his choice of lord has only himself to blame.'] },
  'caocao>guanyu': { ask: ['Yunchang. I would trade ten cities for one officer like you. Name your terms.'] },
  'caocao>zhangliao': { ask: ['Wenyuan, I have watched you fight. A man like you should not die for another\'s mistakes. Ride with me.'] },
  'caocao>chengong': { ask: ['Gongtai. You left me once. Come back, and I will forget it.'], refuse: ['I left you because I saw your heart, Mengde. Nothing in this hall has changed my mind.'] },
  'caocao>lubu': { ask: ['Lu Bu. First Ding Yuan, then Dong Zhuo. Tell me: why should I wish to be the third?'], release: ['Go, then. And when you think of betraying your next master, remember who let you walk out of here.'] },
  'caocao>dianwei': { ask: ['I saw you lift that standard with one hand. I have a place for a man who can do that: at my side.'] },
  'caocao>xurong': { ask: ['You read a battlefield better than most of my own staff, Xu Rong. That talent is wasted guarding a tyrant.'] },
  'liubei>zhaoyun': { ask: ['Zilong. Since the day we met I have hoped we might ride together. Will you?'] },
};

// ---- what the lord says ----
const ASK = {
  face: {
    virtue: ['Your talent is wasted on {old}. Join me, and together we will bring peace to the realm.', 'I hold no grudge for the battlefield. Serve with me. The people need officers like you.', 'You fought bravely, {name}. I would rather call you comrade than enemy.'],
    dread: ['Kneel and serve me, or join the heads on my gate. Choose.', 'I have little patience. Swear to me now, and live.', 'Others refused me. You saw what became of them.'],
    plain: ['{name}, {old} has lost this war. Serve me instead.', 'Your skill would be valued here. Will you join me?', 'There is no shame in serving a new lord. What say you?'],
  },
  lord: {
    cunning: ['I collect talent the way others collect jade, {name}. You are wasted where you are.', 'I do not ask where an officer comes from, only what that officer can do. What can you do for me?'],
    kind: ['The people suffer while we fight, {name}. Help me end it sooner.', 'I have no great army and no great name. I have a cause. Will you share it?'],
    fierce: ['You fight well. I like that. Fight for me.'],
    proud: ['My house has commanded for generations. There is no shame in serving it.'],
  },
  rel: [
    [(c) => c.friend, ['{friend} speaks well of you, {name}, and I trust {friend}\'s eye. Stand beside your {fw} again.']],
    [(c) => c.owes, ['We meet again, {name}. I asked nothing of you last time. Today I ask.']],
    [(c) => !c.oldAlive, ['{old} is finished, {name}. You owe the dead nothing more. Serve the living.']],
    [(c) => c.caught >= 2, ['Once more, {name}. How many times must we do this?']],
    [(c) => c.oldTyrant && c.face !== 'dread' && Math.random() < 0.4, ['You know what your master is, {name}. You have seen what he does. Why die for that?']],
  ],
};
const LORD = {
  execute: {
    rel: [
      [(c) => c.traitor, ['You swore to me and spat on the oath, {name}. There is one wage for that.']],
      [(c) => c.tyrant, ['For Luoyang, and for every village you burned.', 'The realm has waited a long time for this.']],
      [(c) => c.owes, ['I spared you once, {name}. I do not make the same gift twice.']],
    ],
    lord: { kind: ['I take no joy in this. Forgive me, {name}.', 'If there were another way, {name}, I would take it.'], cunning: ['I cannot use you, and I cannot leave you to my enemies. You understand.', 'A pity. I would have paid a great deal for your service, {name}.', 'I would rather wrong the world than have the world wrong me. Take {name} away.'], fierce: ['You chose the sword, {name}. So be it.'], proud: ['You refuse my house? Then you are of no further interest to me.'] },
    face: { dread: ['Take {name} out. I want that head on the gate by dusk.', 'Enough words. Executioner!'], plain: ['You leave me no choice. Take {name} away.', 'Your loyalty is admirable. It is also your death sentence.'], virtue: ['I have spared many. I cannot spare you. Take {name} away.'] },
  },
  release: {
    rel: [
      [(c) => c.traitor, ['You lied to me once. Go anyway. I want you to remember which of us was the better.']],
      [(c) => c.spared >= 1, ['Go, {name}. Again. One day you will run out of reasons to leave.']],
      [(c) => c.friend, ['{friend} would never forgive me otherwise. Go, {name}.']],
    ],
    lord: { cunning: ['Go back to {old}, and let them wonder why I let you.'], kind: ['Go home, {name}. There are people waiting for you.'] },
    face: {
      dread: ['Go. Tell them what you saw here, and that I chose to let you leave.', 'Today I am in a generous mood. Do not test how long it lasts.'],
      plain: ['You fought with honour. Go. You are free.', 'Go. Perhaps next time we meet, it will be as friends.'],
      virtue: ['I have no use for a cage. Return to your lord, and tell him of my mercy.', 'You fought with honour. Go. You are free.'],
    },
  },
  accept: { face: { plain: ['Then rise. From today, you serve under my banner.', 'Welcome, {name}. Prove your oath on the battlefield.'], dread: ['Rise. And remember what you saw today, should your oath ever feel heavy.'] } },
  acceptPlea: { face: { plain: ['…Untie {name}. An oath sworn under the axe is still an oath. See that you keep it.'] } },
  denyPlea: { face: { plain: ['You had your chance to kneel.', 'Too late.'] } },
  heed: { face: { plain: ['…For your sake, then. {name} lives. See that I do not regret it.', 'Enough. I will not spend your loyalty to buy one head. Take {name} back to the cells.'] } },
  deny: { face: { plain: ['My mind is made up. Stand aside.', 'You ask too much. Stand aside.'] } },
  yield: { face: { plain: ['Then rise, {name}. I have waited a long time to hear that.', 'Three times I opened the gate hoping you would choose to stay. Welcome.'] } },
  betrayed: { face: { plain: ['Betrayed! I trusted that oath…', 'Heavens! How did I not see?!'] } },
};

function fromRel(list, c) {
  for (const [when, lines] of list || []) if (when(c)) return lines;
  return null;
}
const byFace = (t, c) => t?.[c.face] || t?.plain || null;

// What a captive's or a lord's own words may depend on (js/voices.js, docs/VOICES.md): the lord he fought for, the captor.
const OWN_WORDS = new Set(['mood', 'refuse', 'join', 'last', 'plea', 'thanks']);
const LORD_WORDS = { ask: 'ask', release: 'free', execute: 'doom', accept: 'welcome' };
const atCourt = (c) => ({ lord: c.oldLord || (c.lordOfOld ? c.id : null), ruler: c.lordOfOld, vs: c.lord?.id, vslord: c.lord?.id, year: c.talk?.year, with: c.talk?.with, holes: { lord: c.n?.lord, old: c.n?.old, name: c.n?.name } });

// A line for the captive. kind: mood | refuse | join | feign | last | plea | thanks | yield | betray
export function captiveLine(kind, c) {
  const g = c.g;
  let src = null;
  // his own words to this very captor come before all else; his own in general, when nothing lies between the two
  const x = atCourt(c), own = OWN_WORDS.has(kind);
  if (kind === 'mood' && c.spy) { const t = voice(g, 'spyCell', x); if (t) return t; } // (taken by night, not on the field)
  if (own && hasOwn(g, kind, x)) return voice(g, kind, x, { only: 'own' });
  const sp = SPEC[`${c.lord?.id}>${g.id}`]?.[kind] || SPEC[g.id]?.[kind];
  if (sp && Math.random() < (own && hasOwn(g, kind, x, 0) ? 0.4 : 0.8)) src = sp;
  if (!src && Math.random() < 0.8) src = fromRel(REL[kind], c);
  if (!src && own && Math.random() < 0.8) { const t = voice(g, kind, x, { only: 'own' }); if (t) return t; }
  if (!src) {
    const n = c.nature;
    if (kind === 'mood') src = byFace(MOOD[n], c);
    else if (kind === 'refuse') src = byFace(REFUSE[n], c);
    else if (kind === 'join') src = c.face === 'dread' && !['proud', 'fierce', 'righteous'].includes(n) && Math.random() < 0.6 ? JOIN.dread : JOIN[n][c.face] || JOIN[n].plain;
    else if (kind === 'feign') src = FEIGN[n];
    else if (kind === 'last') src = byFace(LAST[n], c);
    else if (kind === 'plea') src = PLEA[n] || PLEA.other;
    else if (kind === 'thanks') src = byFace(THANKS[n], c);
    else if (kind === 'yield') src = YIELD[n] || YIELD.other;
    else if (kind === 'betray') src = BETRAY;
  }
  return fill(pick(src || ['…']), c.n);
}

// A line for the player's lord. kind: ask | execute | release | accept | acceptPlea | denyPlea | heed | deny | yield | betrayed
export function lordLine(kind, c) {
  const sp = SPEC[`${c.lord?.id}>${c.g?.id}`]?.[kind];
  if (sp && Math.random() < 0.6) return fill(pick(sp), c.n);
  const say = LORD_WORDS[kind];
  if (say && c.lord && Math.random() < (c.face === 'dread' ? 0.35 : 0.75)) {
    const t = voice(c.lord, say, { lord: c.lord.id, ruler: true, vs: c.g?.id, year: c.talk?.year, with: c.talk?.with, holes: { ...c.n } }, { only: 'own' });
    if (t) return t;
  }
  const T = kind === 'ask' ? ASK : LORD[kind];
  let src = Math.random() < 0.75 ? fromRel(T.rel, c) : null;
  if (!src && T.lord?.[c.lordNature] && c.face !== 'dread' && Math.random() < 0.45) src = T.lord[c.lordNature];
  if (!src) src = byFace(T.face, c);
  return fill(pick(src), c.n);
}

// the false officer, on the way out
const BETRAY = [
  'Ha ha ha! Did you really think I\'d serve you? Farewell, my lord!',
  'My thanks for the troops, my lord. I\'m going home!',
  'You actually believed me? Ha ha ha!',
  'A lord who can\'t tell a lie from an oath deserves to lose!',
];
const BETRAY_N = {
  cunning: ['You were so pleased with yourself that day. I almost felt sorry for you. Almost.', 'I told you I would be useful. I did not say to whom.'],
  craven: ['I\'m sorry! I\'m sorry! They said they\'d kill me if I stayed! Don\'t come after me!'],
  proud: ['Did you truly think I would kneel to you and mean it?'],
};
export const betrayLine = (g) => pick(BETRAY_N[nature(g)] && Math.random() < 0.7 ? BETRAY_N[nature(g)] : BETRAY);
// spoken by a captive-turned-officer who simply walks away when faith runs out
const DESERT = {
  blood: ['You killed {dead}. I stayed this long only to be sure I had not dreamed it. Farewell.', 'I cannot serve the hand that killed {dead}. Do not look for me.'],
  righteous: ['I gave you my word and you gave me nothing to keep it for. I release myself. Farewell.'],
  fickle: ['Nothing personal, my lord. The wind has changed, that is all.'],
  craven: ['You\'re going to lose, and I don\'t want to be here when you do!'],
  other: ['I gave you a chance. You gave me nothing to believe in. Farewell.', 'This is no lord worth dying for. I\'m leaving.'],
};
export const desertLine = (g, why, n) => fill(pick(DESERT[why] || (g && DESERT[nature(g)]) || DESERT.other), n);

// ---- your own officers ----
// Someone dear to the captive steps between the block and the axe.
const INTERCEDE = {
  sworn: ['My lord! {name} and I swore to die on the same day. If that blade falls, it falls on us both. I beg you, spare my sworn brother!'],
  kin: ['My lord, {name} is my own blood. Give me this one life and I will repay it with a hundred victories.'],
  friend: ['My lord, a word! I have known {name} for years, and there is no truer heart. Let me vouch for this one with my own head.'],
  retainer: ['My lord, {name} followed me through fire and never once asked why. Do not make me watch this.'],
  liege: ['My lord, I served {name} before I served you. I cannot stand silent now. Mercy, I beg you.'],
};
export const intercedeLine = (pleader, c) => fill(pick(INTERCEDE[bond(pleader.id, c.g.id)] || INTERCEDE.friend), c.n);
const AFTER = {
  heeded: ['Thank you, my lord. I will not forget this day.', 'You have my life for this, my lord, whenever you need it.'],
  denied: ['…So be it. I will see to the burial myself.', 'You asked for my loyalty, my lord. Today you spent a great deal of it.'],
};
export const afterPleaLine = (heeded) => pick(heeded ? AFTER.heeded : AFTER.denied);

// Counsel from your sharpest officer, before the deed. Returns null when there is nothing worth saying.
export function counselLine(advisor, act, c) {
  const an = nature(advisor), g = c.g;
  const L = [];
  if (act === 'execute') {
    if (c.traitor) L.push('A false oath answered. Good. Every officer in camp needed to see what one costs.');
    else if (c.tyrant) L.push('Do it, my lord. The people will sing of this day.');
    else if (famous(g) && an !== 'fierce') L.push(`Think twice, my lord. An officer like ${g.name} comes once in a generation, and the dead serve no one.`);
    else if (['righteous', 'kind'].includes(an) && ['righteous', 'steady', 'kind'].includes(c.nature)) L.push(`${g.name} only kept faith, my lord. If we kill officers for that, what are we teaching our own?`);
    else if (an === 'cunning' && ['fickle', 'cunning'].includes(c.nature)) L.push(`${g.name} would sell us at the first good offer. Better a quiet grave than a knife in the dark.`);
  } else if (act === 'release') {
    if (c.traitor) L.push(`${g.name} has lied to you once already, my lord. The whole camp is watching to see what a false oath costs.`);
    else if (c.nature === 'fickle' && g.war >= 88) L.push(`My lord, remember what became of ${g.name}'s other masters. A tiger let out of the pit remembers only that it was in one.`);
    else if (c.blood) L.push(`There is blood between you and ${g.name}, my lord. Mercy will not buy it back.`);
    else if (an === 'cunning' && famous(g)) L.push(`Let ${g.name} go and we shall meet that blade again within the month. …But the tale of it will travel, I grant you.`);
    else if (['righteous', 'kind'].includes(an) && c.keepsDebt) L.push(`${g.name} is the kind who remembers a kindness, my lord. This will be repaid.`);
  }
  return L.length ? L[0] : null;
}

// One of your officers speaks after an execution. kind: grief | justice | approve | troubled | waste | honour | scorn | fear | fawn | accept
const REACT = {
  grief: ['You killed {name}. …I have nothing to say to you today, my lord.', '{name} deserved better from us. From you.'],
  justice: ['Well done, my lord. That head was owed.', 'The realm is cleaner for it.', 'No one will mourn that one.'],
  oathbreaker: ['A false oath, answered. Good.', 'So ends a liar. The camp will sleep easier.', 'Let every officer remember what an oath is worth.'],
  approve: ['Well done, my lord. Let the realm know the price of defiance.', 'Ha! That\'s how you deal with enemies!', 'A lesson the others will not forget.'],
  troubled: ['My lord… was that truly necessary?', '{name} was a brave warrior. This sits ill with me.', 'Each head on the gate costs us a dozen hearts.'],
  waste: ['A talent wasted. We could have used {name}.', 'Dead officers win no battles, my lord. A pity.'],
  honour: ['{name} deserved to die sword in hand, not on a block.', 'There was no glory in that, my lord.'],
  scorn: ['Killing a man on his knees. Hmph. Give me a real fight instead.'],
  fear: ['I… I shall be sure never to give my lord cause for displeasure. Never.', 'Y-yes. Quite right, my lord. Quite right.'],
  fawn: ['A wise decision, my lord. Very wise. I always said so.'],
  accept: ['It is my lord\'s right.', 'War is war. Let us move on.'],
};
// How officer o takes the death of the captive in context c. opts.begged: the captive pleaded and was refused.
export function reaction(o, c, opts = {}) {
  const n = nature(o), g = c.g;
  const b = bond(o.id, g.id);
  let kind, d;
  if (['sworn', 'kin', 'friend', 'liege', 'retainer'].includes(b)) { kind = 'grief'; d = b === 'friend' ? -15 : -25; }
  else if (c.traitor || c.tyrant) { kind = c.traitor ? 'oathbreaker' : 'justice'; d = 2; }
  else if (n === 'craven') { kind = 'fear'; d = 3; }
  else if (n === 'fickle') { kind = 'fawn'; d = 0; }
  else if (n === 'fierce') { [kind, d] = opts.begged ? ['scorn', -2] : ['approve', 2]; }
  else if (n === 'cunning') { [kind, d] = g.war >= 85 || ['fickle', 'cunning'].includes(c.nature) ? ['approve', 2] : ['waste', -2]; }
  else if (n === 'proud') { [kind, d] = ['fickle', 'craven'].includes(c.nature) ? ['approve', 1] : ['honour', -3]; }
  else if (n === 'steady') { [kind, d] = ['righteous', 'steady', 'kind'].includes(c.nature) || opts.begged ? ['troubled', -4] : ['accept', 0]; }
  else { kind = 'troubled'; d = ['righteous', 'kind'].includes(c.nature) || opts.begged ? -8 : -5; }
  return { kind, approve: d > 0, d, line: fill(pick(REACT[kind]), c.n) };
}

// ---- your sharpest advisor smells a lie (or a false alarm) ----
export const warnLine = (name) => pick([
  `My lord, a word… ${name}'s eyes do not match those words. I fear a trick.`,
  `Be careful, my lord. That oath came far too easily.`,
  `I do not trust ${name}. Those who swear so quickly forget just as quickly.`,
]);

// ---- persuasion ----
// The chance a captive agrees, the chance that agreement is a lie, and the reasons behind both. `why` lists
// what helps and what stands in the way, in the player's words, for the court card.
export function persuadeOdds(c, plain = false) {
  const { g, st, lord, rep, nature: n } = c;
  const cha = charisma(lord);
  const why = [];
  const add = (d, text) => { p += d; if (text) why.push({ d, text }); };
  let p = 0.22 + (cha - 60) / 110 + rep.virtue * 0.003 + rep.dread * 0.004 - (st.loyalty - 50) / 120;
  let f = 0.32 - (cha - 60) / 160 - rep.virtue * 0.0025 + rep.dread * 0.004 + (st.loyalty > 70 ? 0.12 : 0);
  if (!c.oldAlive) add(0.25, 'Their old lord has fallen.');
  if (c.owes) { add(0.2, 'Owes you a debt: you spared them once.'); f -= 0.15; }
  if (c.spared >= 1 && n !== 'fickle') add(Math.min(3, c.spared) * 0.07);
  if (c.friend) add(c.friendBond === 'liege' ? 0.32 : ['sworn', 'kin'].includes(c.friendBond) ? 0.25 : 0.18, `${c.n.friend}, their ${c.n.fw}, serves you.`);
  if (c.vouched) add(0.12, `${c.n.vouch} has vouched for them.`);
  if (c.bound) add(c.boundHere ? -0.15 : -0.25, c.boundHere ? `Follows ${c.n.bound}, who is also your captive.` : `Devoted to ${c.n.bound}, who still fights against you.`);
  if (c.grudge) add(-0.4, 'Bears you an old grudge.');
  if (c.traitor) { add(0.2, 'Swore falsely to you once before.'); f += 0.3; }
  // nature
  // fear moves the weak, not the brave: for these natures the pull of Dread is taken back out
  if (['righteous', 'fierce', 'steady'].includes(n) && rep.dread > 0) add(-rep.dread * (n === 'steady' ? 0.002 : 0.004), rep.dread >= 35 ? 'Does not bend to fear.' : '');
  if (n === 'righteous') { if (c.oldAlive) add(-0.12, 'Honour-bound: slow to leave a living lord.'); else if (rep.virtue >= 40) add(0.1); if (rep.virtue >= 50) add(0.08, 'Respects your name for mercy.'); f *= 0.15; }
  else if (n === 'proud') {
    if (c.face === 'dread') add(-0.2, 'Too proud to kneel to a lord known for the axe.');
    else if (cha >= 88 || rep.virtue >= 60) add(0.08, 'Your name is one a proud officer can serve.');
    else add(-0.06);
  } else if (n === 'fickle') { add(0.18, 'An opportunist: joins easily, and may not mean it.'); f += 0.15; }
  else if (n === 'craven') { add(0.1 + rep.dread * 0.003, 'Faint-hearted: fear will do your arguing.'); f -= 0.1; }
  else if (n === 'cunning') f += 0.08;
  else if (n === 'kind') { const d = rep.virtue * 0.003 - rep.dread * 0.006; add(d, d >= 0.08 ? 'Drawn to a merciful lord.' : d <= -0.08 ? 'Sickened by your cruelty.' : ''); }
  else if (n === 'fierce' && c.caught >= 2) add(0.08, 'Respects the one who keeps winning.');
  else if (n === 'steady' && !c.oldAlive) add(0.05);
  if (g.id === 'guanyu') p -= 0.5;
  if (g.id === 'lubu') { p += 0.12; f += 0.1; }
  if (c.storyOdds) add(c.storyOdds, c.storyOdds > 0 ? 'Remembers how you treated them before.' : 'Remembers a wrong you did them.');
  p = Math.max(0.05, Math.min(0.9, p));
  f = Math.max(0.03, Math.min(0.7, f));
  if (c.blood) { p = 0; why.unshift({ d: -1, text: `You put ${c.n.dead} to death. This one will never serve you.` }); }
  // a chapter may mark an officer `steadfast`: he swears to no one while his own lord's banner still flies
  // (Gao Shun, Zhang Liao and Chen Gong at Xiapi, whose story is settled at White Gate Tower)
  const steadfast = !!g.steadfast && c.oldAlive;
  if (steadfast) { p = 0; why.unshift({ d: -1, text: `Will swear to no one while ${c.n.old} still holds a city.` }); }
  // taken a third time after two releases: the captive gives in for good (see YIELD)
  const yields = !c.blood && !steadfast && !c.lordOfOld && c.spared >= 2 && !['fickle', 'cunning', 'craven'].includes(n);
  if (yields) { p = 0.95; f = 0; why.unshift({ d: 1, text: 'Spared twice already: ready to yield.' }); }
  // what each side of the player's name is worth here: the chance without it, taken away (a new lord starts at Virtue 20)
  const sans = (k, v) => { const rep2 = { ...rep, [k]: v }; return p - persuadeOdds({ ...c, rep: rep2, face: face(rep2) }, true).p; };
  const parts = plain || !p || yields ? { virtue: 0, dread: 0 } : { virtue: sans('virtue', REP0.virtue), dread: sans('dread', 0) };
  return { p, feign: f, cha, why, yields, parts };
}
export const oddsWord = (p) => (p >= 0.7 ? 'Likely to agree' : p >= 0.45 ? 'Might agree' : p >= 0.25 ? 'Unlikely' : p > 0 ? 'Almost certainly refuses' : 'Will never serve you');

// Will this captive beg when the axe is raised?
export function begs(c) {
  if (c.blood || c.lordOfOld && c.g.id !== 'dongzhuo') return false;
  if (SPEC[c.g.id]?.plea) return true;
  if (c.nature === 'craven') return true;
  if (c.nature === 'fickle') return Math.random() < 0.75;
  if (['righteous', 'proud', 'fierce'].includes(c.nature)) return false;
  return c.face === 'dread' && Math.random() < 0.3;
}
// Is a release remembered as a debt?
export function keepsDebt(c) {
  if (c.blood) return false;
  switch (c.nature) {
    case 'fickle': return false;
    case 'fierce': return c.spared >= 1; // scorns mercy the first time
    case 'proud': return c.face === 'virtue' || c.admired;
    default: return true;
  }
}
// What a release does to the player's name.
export function releaseRep(c) {
  let virtue = 6, dread = -2;
  if (famous(c.g)) virtue += 2;
  if (c.nature === 'cunning') virtue += 2; // carries the tale
  if (c.traitor) { virtue = 3; dread = -4; }
  return { virtue, dread };
}
// What an execution does to the player's name. opts.begged: the captive pleaded and was refused.
export function executeRep(c, opts = {}) {
  let virtue = -6, dread = 12;
  if (c.traitor) { virtue = 0; dread = 8; }
  else if (c.tyrant) { virtue = 4; dread = 6; }
  else {
    if (['righteous', 'kind'].includes(c.nature)) virtue = -10;
    if (opts.begged) { virtue -= 3; dread += 2; }
    if (famous(c.g)) dread += 3;
  }
  return { virtue, dread };
}

// Reputation for the battle banter of an enemy officer facing the player.
export function battleMood(rep, st, playerFac) {
  if (bloodOf(st, playerFac)) return 'avenge';
  if (st?.betrayed === playerFac) return 'mockFool';
  if (st?.owes === playerFac) return 'grateful';
  if (rep.dread >= 40 && rep.dread >= rep.virtue - 10) return 'fear';
  if (caughtBy(st, playerFac)) return 'again';
  if (rep.virtue >= 45) return 'respect';
  if (rep.fooled >= 2) return 'mockGullible';
  return null;
}
export { face, isTyrant };
