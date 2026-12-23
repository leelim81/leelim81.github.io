// Real-time battle banter (陣中の声): battle cries, taunts and asides that generals call out on their own.
// `line(gen, ctx, foe)` picks a line for a context. Named officers have their own voice; everyone else
// draws from pools that fit their temperament (a fierce warrior, a strategist, or a steady commander).

// Fighting temperament, also used by the duel AI (see `duelStyle`).
export function temper(gen) {
  if (SPECIAL[gen.id]?.style) return SPECIAL[gen.id].style;
  if (gen.int >= 85 && gen.war < 80) return 'wise';
  if (gen.war >= 88 && gen.int < 60) return 'fierce';
  return 'steady';
}

// Duel styles: how each temperament weighs Strike / Guard / Break, and how well it reads your habits.
export const DUEL_STYLE = {
  fierce: { name: 'Reckless', zh: '猛', w: { strike: 1.8, guard: 0.6, break: 1.1 }, read: 0.3, note: 'favours Strike' },
  wise: { name: 'Cunning', zh: '智', w: { strike: 0.8, guard: 1.0, break: 1.5 }, read: 1.2, note: 'reads your habits' },
  steady: { name: 'Steady', zh: '穩', w: { strike: 1.0, guard: 1.4, break: 0.9 }, read: 0.7, note: 'favours Guard' },
  proud: { name: 'Overbearing', zh: '傲', w: { strike: 1.5, guard: 0.7, break: 1.5 }, read: 0.6, note: 'never yields ground' },
};
export const duelStyle = (gen) => DUEL_STYLE[temper(gen)] || DUEL_STYLE.steady;

const same = (arr) => ({ fierce: arr, wise: arr, steady: arr });
const POOL = {
  // the enemy's view of the player's reputation (see js/court.js battleMood)
  fear: {
    fierce: ['They say {foe} beheads every captive. Then I\'ll die fighting!', 'I will not be taken alive by {foe}!', 'No surrender! Better death than {foe}\'s axe!'],
    wise: ['{foe} executes prisoners… we cannot afford to lose here.', 'Fight to the last. Capture means death.'],
    steady: ['Men, don\'t let them capture you! You know what {foe} does to prisoners!', 'Stand firm… I\'ve heard what happens to {foe}\'s captives.'],
  },
  respect: same(['They say {foe} spares the defeated… a worthy foe.', '{foe} is an honourable lord. Fight well, but fight fair!', 'Even my men speak well of {foe}…']),
  grateful: same(['{foe}… you once spared my life. I fight you only out of duty.', 'I owe you my life, {foe}. Forgive me for this.', 'Your mercy is not forgotten, {foe}. But my lord commands.']),
  mockFool: same(['Ha! It\'s the lord who trusted me! My thanks for the troops!', 'You fed and armed your own enemy, {foe}. A costly kindness!', 'Look who it is, the lord who believed my oath!', 'Still as trusting as ever, {foe}?']),
  // the player put someone dear to this officer to death (st.blood)
  avenge: {
    fierce: ['{foe}! You killed one dear to me. Today I take your head for it!', 'For the one you took from me, {foe}, I will have justice!', 'I swore over a grave to find you, {foe}!'],
    wise: ['I have waited for this field, {foe}. There is a debt of blood between us.', 'No tricks today. Only what you are owed.'],
    steady: ['For the dead, {foe}! No quarter!', 'You gave an order at your court, {foe}. I am the answer to it.', 'Men! That is the one who killed our comrade. Forward!'],
  },
  // taken by the player before, and back in the field
  again: {
    fierce: ['You again, {foe}! This time I\'m not the one leaving in ropes!', 'I remember your cells. Come and see if you can put me back!'],
    wise: ['We meet again, {foe}. I have had time to study how you fight.', 'I learned a great deal as your guest. Let me show you.'],
    steady: ['We meet again, {foe}. I will not be taken twice.', 'Last time went your way. Not today.'],
  },
  mockGullible: same(['I hear {foe} believes any oath. Ha!', 'Is it true {foe} keeps getting tricked by prisoners?']),
  order_advance: same(['Forward! Engage them!', 'Advance! Keep the line!', 'Push forward!']),
  order_charge: same(['Charge! Break them!', 'All units, CHARGE!', 'Ride them down!', 'At them! Now!']),
  order_hold: same(['Brace! Spears forward!', 'Hold your ground!', 'Stand firm! Let them come!']),
  order_retreat: same(['Fall back! Regroup!', 'Pull back to me!', 'Withdraw and reform!']),
  order_flank: same(['Wings, go wide! Take them from behind!', 'Around their flank, ride!', 'Circle round! Strike their rear!']),
  flanking: same(['Now! Into their backs!', 'They never saw us coming!', 'Their rear is open. Cut them down!']),
  flanked: same(['Behind us?! Turn! TURN!', 'They are in our rear! Hold together!', 'Heavens, we are flanked!']),
  rout: same(['Stand, men! Stand!', 'Come back! Hold the line!', 'The ranks are breaking…!']),
  routing: same(['They break! Run them down!', 'Look at them run! After them!', 'Their line is gone! Finish it!']),
  start: {
    fierce: ['Hah! Who wants to die first?', 'Charge! Leave none standing!', 'Bring me {foe}\'s head!', 'My blade thirsts!'],
    wise: ['Hold the formation. Let them come to us.', 'Every move is already on the board.', 'Patience. The enemy will err.', 'Advance as planned.'],
    steady: ['Forward, men! Keep your ranks!', 'For our lord!', 'Steady… now, advance!', 'Show them our resolve!'],
  },
  idle: {
    fierce: ['Is that all you have?!', 'More! Send me more!', 'Ha ha ha! Too slow!', 'Stand and fight me!', 'Out of my way!', 'Who dares face me?'],
    wise: ['Their left is thinning…', 'As expected.', 'Keep pressure on the centre.', 'A little longer and they will break.', 'Do not chase too far.', 'Mind the flanks!'],
    steady: ['Hold the line!', 'Shields up!', 'Press on, together!', 'Don\'t let them through!', 'Keep formation!', 'We fight as one!'],
  },
  winning: {
    fierce: ['They\'re running! Cut them down!', 'Ha! Like reeds before the wind!', 'Is this the famous {foe}? I expected more!'],
    wise: ['Just as I planned.', 'Their spirit is breaking. Push now!', 'The tide turns in our favour.'],
    steady: ['We have them! Keep pushing!', 'Victory is close, men!', 'Don\'t let up now!'],
  },
  losing: {
    fierce: ['To me! Rally to me!', 'I don\'t retreat! Fight on!', 'Is this all of you? Stand up!'],
    wise: ['A setback. Adjust the lines.', 'We must not lose our heads.', 'Fall back to the second rank!'],
    steady: ['Hold! Reinforce the centre!', 'Regroup on me!', 'Don\'t break! Not yet!'],
  },
  hurt: {
    fierce: ['A scratch! Nothing more!', 'Grr… you\'ll pay for that!', 'That all you\'ve got?!'],
    wise: ['I… miscalculated.', 'Guards! To me!', 'This is… inconvenient.'],
    steady: ['I can still fight!', 'Not yet… not yet!', 'I won\'t fall here!'],
  },
  // his men are all gone, and he fights on
  alone: {
    fierce: ['I need no army! Come on!', 'One of me will do!'],
    wise: ['So it comes down to me.', 'No men left to send. Then I go myself.'],
    steady: ['They did all they could. Now it is my turn.', 'I am still standing!', 'I will not turn back now!'],
  },
  kill: {
    fierce: ['Next!', 'Ha! Another one!', 'Who\'s next?!'],
    wise: ['One fewer.', 'As foreseen.', 'Keep it up.'],
    steady: ['Well fought, men!', 'Keep at it!', 'Forward!'],
  },
  musou: {
    fierce: ['Feel my full strength!', 'RAAAAH!', 'Nothing can stop me now!'],
    wise: ['Now. Unleash it.', 'Heaven, earth and men are aligned!', 'This is the moment.'],
    steady: ['Everything into this blow!', 'For our lord!', 'Now, all together!'],
  },
  duelStart: {
    fierce: ['Finally, a real fight!', 'Face me, {foe}!', 'Come! Let us settle this!'],
    wise: ['A duel? Very well.', 'Let us see your measure, {foe}.', 'I accept. Choose your moves carefully.'],
    steady: ['I accept your challenge!', 'Have at you, {foe}!', 'On my honour, I will not lose!'],
  },
  duelTaunt: {
    fierce: ['Come on!', 'What are you waiting for?!', 'Hah! You tremble!'],
    wise: ['I see through you.', 'Your next move is obvious.', 'Think carefully…'],
    steady: ['Ready yourself!', 'Here I come!', 'Steady…'],
  },
  duelWin: {
    fierce: ['Hah! Felt that, did you?', 'Too weak!', 'Again!'],
    wise: ['Predictable.', 'Exactly as I read it.', 'You left an opening.'],
    steady: ['There!', 'Got you!', 'Yield, {foe}!'],
  },
  duelHit: {
    fierce: ['Argh! Lucky blow!', 'You\'ll regret that!', 'Graaah!'],
    wise: ['Ngh… well struck.', 'I misjudged…', 'Ugh!'],
    steady: ['Ugh! Still standing!', 'Not bad…', 'I won\'t yield!'],
  },
  duelClash: {
    fierce: ['Ha! You can keep up!', 'Strong arm!', 'Again!'],
    wise: ['Even.', 'Interesting…', 'Hm. Matched.'],
    steady: ['Well matched!', 'Hold!', 'Again!'],
  },
  // on the water (js/naval.js)
  board: {
    fierce: ['Grapples! Over the side and at them!', 'Their deck is ours! Jump!', 'Ha! Now they cannot run!'],
    wise: ['Lash the hulls together. Now it is a field like any other.', 'Planks across! Board in good order!'],
    steady: ['Grapples away! Board them!', 'Planks down! Across, men!', 'Hold the rail, then over!'],
  },
  ram: {
    fierce: ['Ram them! Break their hulls!', 'Into them, full speed!'],
    wise: ['Strike them broadside. Their men will go into the river.', 'Now, while they turn: ram!'],
    steady: ['Brace for the blow! Ram!', 'Oars, all together! Ram them!'],
  },
  rammed: {
    fierce: ['Graaah! They dare ram me?!', 'Up! Get up and fight!'],
    wise: ['Fend off! Keep them from our side!', 'We are holed. Keep calm.'],
    steady: ['Hold on to something! Men overboard!', 'Pull them out of the water!'],
  },
  burning: {
    fierce: ['Fire?! Cut the ropes, fight on!', 'Let it burn! I still have my blade!'],
    wise: ['Fire on the water… I should have seen this coming.', 'The wind… the wind has turned against us!'],
    steady: ['Water! Throw water on it!', 'Fire! Get the men off that ship!'],
  },
  fireships: {
    fierce: ['Burn, all of you! Burn!', 'Light them and let them go!'],
    wise: ['The wind is with us. Loose the fire ships.', 'Now the east wind does our fighting.'],
    steady: ['Fire ships away!', 'Set them alight and cut them loose!'],
  },
  seasick: same(['The deck will not stay still…', 'Steady, men… keep your feet!', 'Northern men were not made for boats…']),
  victory: {
    fierce: ['Ha ha ha! Who else?!', 'Too easy!'],
    wise: ['It went as planned.', 'A fine result.'],
    steady: ['Victory is ours!', 'Well fought, everyone!'],
  },
  defeat: {
    fierce: ['Next time, I\'ll have your head!', 'This is not over!'],
    wise: ['Retreat… we will meet again.', 'I underestimated them.'],
    steady: ['Fall back! Save the men!', 'We must withdraw…'],
  },
};

// Named voices (contexts not listed fall back to the temperament pool).
const SPECIAL = {
  lubu: { style: 'proud', start: ['Who in this world can stand before Lu Bu?!', 'Red Hare, let\'s trample them!'], idle: ['None of you can match me!', 'Is there no one worthy?!', 'Ha! Red Hare is bored!'], duelStart: ['Three of you, or one, it makes no difference!', 'You dare face Lu Bu, {foe}?!'], duelWin: ['Kneel before the Flying General!', 'Ha! Too slow, {foe}!'], duelHit: ['Hngh! You… dare?!', 'Impossible!'], musou: ['Witness the strength of Lu Fengxian!'] },
  guanyu: { start: ['I shall cut through them as through bamboo.', 'For the Han, and for my brothers!'], idle: ['Who will be the next to taste my blade?', 'Hmph. Stand aside.'], duelStart: ['I am Guan Yunchang. Prepare yourself, {foe}.'], duelWin: ['Your skill is lacking, {foe}.'], duelHit: ['A worthy blow… but not enough.'], musou: ['Green Dragon, cleave the heavens!'] },
  zhangfei: { start: ['I am Zhang Yide of Yan! Who dares fight me?!', 'Hah! Come and die!'], idle: ['WHO DARES FIGHT ME TO THE DEATH?!', 'Hah! Is that all?!', 'Ha ha! I could do this all day!'], duelStart: ['Hah! Now this is fun!', 'I\'ll skewer you, {foe}!'], duelWin: ['HA! Take that!'], duelHit: ['Raaagh! That tickled!'], musou: ['HRAAAAAAH!'] },
  liubei: { start: ['For the people, and for the Han!', 'Brothers, with me!'], idle: ['Spare those who surrender!', 'Courage, all of you!'], duelStart: ['I would rather not… but so be it.'], hurt: ['I must live… for my brothers.'] },
  zhaoyun: { start: ['I am Zhao Zilong of Changshan!', 'My spear will open the way!'], idle: ['None shall pass!', 'Follow my spear!'], duelStart: ['Zhao Zilong accepts!'], duelWin: ['My spear does not miss.'] },
  caocao: { style: 'wise', start: ['Victory belongs to those who seize it.', 'Advance. Let the world see Wei\'s might.'], idle: ['Interesting. They fight better than I thought.', 'Ha ha! Is that the best they have?'], hurt: ['Heaven will not take me today!'], musou: ['I am the hero of this age!'] , burning: ['The wind! How can the wind blow from the south-east?!', 'Who chained these ships?! Cut them loose!'], seasick: ['My northern men… they cannot even stand on deck.'] },
  dongzhuo: { style: 'proud', start: ['Crush these upstarts!', 'Bring me their heads and I will reward you in gold!'], idle: ['Lu Bu! Where is Lu Bu?!', 'Hurry up and win!'], hurt: ['Guards! GUARDS!'] },
  huaxiong: { style: 'fierce', start: ['Hua Xiong will take every one of your heads!'], idle: ['Ha! Another challenger for my blade!'], duelStart: ['You? Before the wine even cools!'] },
  sunjian: { start: ['Tigers of Jiangdong, attack!', 'Wu fears no one!'], idle: ['Forward, my tigers!'] },
  yuanshao: { style: 'proud', start: ['The House of Yuan leads this alliance!', 'Our numbers will crush them.'], idle: ['Why is this taking so long?!'] },
  zhugeliang: { style: 'wise', start: ['All is going according to plan.'], idle: ['The wind is turning…', 'Just as I foresaw.'], duelStart: ['A strategist duelling? How unusual.'] },
  dianwei: { style: 'fierce', start: ['None will reach my lord!'], idle: ['Stay back from Lord Cao!'] },
  xuchu: { style: 'fierce', start: ['Mmh! Time to fight!'], idle: ['Ha! You\'re strong… but I\'m stronger!'] },
  diaochan: { style: 'wise', start: ['Shall we dance?'], idle: ['Such clumsy men…'] },
  liru: { style: 'wise', start: ['Let them exhaust themselves on our walls.'] },
  // the river men of Red Cliffs and the dyke at Fan
  huanggai: { style: 'fierce', start: ['Old Huang Gai still has his teeth!'], startW: ['Old Huang Gai still has his teeth!', 'Into their fleet! I have a gift for {foe}!'], fireships: ['Light the brushwood! Let the wind carry it!', '{foe}, here is my surrender!'], board: ['Over the side, lads! As in the old days!'] },
  ganning: { style: 'fierce', start: ['Hear the bells? Gan Ning is coming!'], startW: ['Hear the bells? Gan Ning is coming!', 'Oars up! We raid them at their moorings!'], board: ['Hear my bells! Over the side!', 'Their deck, our deck, it is all one now!'], ram: ['Full oars! Hole them!'] },
  zhouyu: { style: 'wise', start: ['Every man to his place. As we drilled.'], startW: ['The river is Wu\'s. Let them learn it.', 'Every ship to its place. As we drilled.'], fireships: ['The east wind has come. Now!', 'Fire, then the fleet behind it.'], idle: ['Watch the wind…'], idleW: ['Watch the wind…', 'The river will be their tomb.'] },
  caimao: { style: 'steady', startW: ['These are Jing\'s ships, and I know this river.', 'Hold the line of hulls! Archers to the towers!'], rammed: ['Fend them off! Do not let them close!'], burning: ['Fire! Cut the chains, cut them!'] },
  pangde: { style: 'fierce', startW: ['I brought my coffin. One of us goes in it today.', '{foe}! Come up the bank, if you dare!'], board: ['Come up out of your boats and fight me!'], rammed: ['The bank still holds! Stand!'], idleW: ['Up to the waist, and still fighting!'] },
  zhoutai: { style: 'steady', start: ['My scars are for my lord. Here are more to earn.'] },
  chengpu: { style: 'steady', startW: ['The old ships know this water. Forward!'] },
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Words said to one's own men: an officer with none left does not say them.
const TO_MEN = /\b(?:men|guards|everyone|together|lads|ranks|all of you|cut (?:them|him) down)\b/i;

/** What `gen` shouts for `ctx` (null: nothing). `water`: on ships. `alone`: he has no men left. */
export function line(gen, ctx, foe, water = false, alone = false) {
  if (alone) {
    if (/^(?:order_|rout$)/.test(ctx)) return null;
    if (/^(?:start|idle|winning|losing)$/.test(ctx)) ctx = 'alone';
  }
  const sp = SPECIAL[gen.id];
  const t = temper(gen);
  const pool = POOL[ctx]?.[t === 'proud' ? 'fierce' : t] || POOL[ctx]?.steady;
  // named officers mostly use their own lines, with the shared pool for variety
  // (on the water an officer may have his own lines for it: `startW`, `idleW`)
  const own = (water && sp?.[ctx + 'W']) || sp?.[ctx];
  let src = own && (Math.random() < 0.7 || !pool) ? own : pool;
  if (alone) src = src?.filter((t) => !TO_MEN.test(t));
  if (!src?.length) return null;
  return pick(src).replace(/\{foe\}/g, foe?.name || 'you');
}
