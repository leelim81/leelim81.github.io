// Lines officers speak during domestic affairs (reward, training, banquets, gifts, being found).
// What is said depends on the officer's nature (js/persona.js), and where it matters on the player's reputation
// and on what lies between the two of them. `x` is optional context: { rep, st, why }.
import { temper } from './banter.js';
import { nature, face } from './persona.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const T = (g) => { const t = temper(g); return t === 'proud' ? 'fierce' : t; };

// by fighting temper: the fallback for every kind
const LINES = {
  reward: {
    fierce: ['Ha! A medal! Give me more troops and I\'ll bring you more heads!', 'I\'ll wear this into battle so they know who they face!'],
    wise: ['An honour, my lord. I will repay it with victories.', 'You reward merit. That is how great houses are built.'],
    steady: ['I… am not worthy of this. But I will try to be.', 'My lord\'s trust is the greatest reward. I will not fail you.'],
  },
  envy: ['Hmph. And what of my service, my lord?', 'Another medal for someone else… I see.', 'Some of us bled just as much.'],
  train: {
    fierce: ['Again! AGAIN! Faster, you dogs!', 'Ha! Now they hit like real soldiers!'],
    wise: ['Formation drills until they can do it in their sleep.', 'Discipline wins more battles than courage.'],
    steady: ['Shields up! Hold the line! Once more!', 'Good. The men are ready, my lord.'],
  },
  levelup: ['I can feel it. My strength grows!', 'My blade is sharper than ever!', 'I have learned much, my lord.'],
  banquet: {
    fierce: ['Wine! More wine! To our lord!', 'Ha ha! A feast fit for heroes!'],
    wise: ['A fine banquet. The officers\' hearts are warmed.', 'To the lord who shares his table with his men.'],
    steady: ['A toast: to our lord, and to victory!', 'I will remember this night, my lord.'],
  },
  bestow: {
    fierce: ['Now THIS is a weapon! Let them come!', 'With this, no one can stand before me!'],
    wise: ['A treasure of great worth. I will use it well.', 'You honour me with this gift, my lord.'],
    steady: ['I will guard it with my life.', 'Thank you, my lord. It will serve you through me.'],
  },
  found: ['Who goes there? …You seek me? Interesting.', 'I have heard of you. What brings you to my door?', 'So the lord himself comes searching. Speak.'],
  foundJoin: ['Very well. I will lend you my strength.', 'At last, a lord worth serving!', 'Then let us change the realm together.'],
  foundRefuse: ['Not yet. Prove yourself first.', 'I am content where I am. Perhaps another time.', 'The road has not shown me your banner yet.'],
};

// by nature: used most of the time when the kind has an entry
const NAT = {
  reward: {
    righteous: ['I did only what I swore to do. But I will wear this with pride.', 'An honour I will try to deserve.'],
    proud: ['It is good to be recognised at last.', 'Deserved, I think. Thank you, my lord.'],
    cunning: ['A medal is cheap and loyalty is dear. A sound trade, my lord, for both of us.'],
    fickle: ['Gold would have done as well, my lord. But I\'ll not say no!', 'Ha! I chose the right banner after all.'],
    craven: ['F-for me? I only stood where I was told!', 'Oh! I thought I was being summoned for something else entirely.'],
    kind: ['Give it to the soldiers, my lord; they earned it. …Well. If you insist.'],
  },
  envy: {
    proud: ['And my name was not called. I shall remember that, my lord.'],
    fickle: ['Medals for some. I wonder what the other side is paying.'],
    righteous: ['It is well earned. …Though I had hoped my own service was seen.'],
    craven: ['Not me, then. No, no, of course not. Quite right.'],
  },
  train: {
    craven: ['Must I stand so near the archery butts, my lord?', 'They are… very fierce today. Well done, everyone. From over here.'],
    proud: ['Watch closely. I will show you once how it is done.'],
    kind: ['Enough for today. A soldier who can still stand tomorrow is worth two who cannot.'],
    cunning: ['Again, but this time the left wing pretends to break. Let us see who chases.'],
  },
  banquet: {
    righteous: ['To our lord, and to those who cannot be at this table tonight.'],
    proud: ['A worthy table. I have sat at few better.'],
    cunning: ['Wine loosens tongues, my lord. I shall listen carefully tonight, on your behalf.'],
    fickle: ['Now THIS is why I serve you, my lord! Is there more of the duck?'],
    craven: ['A toast! To our lord\'s long life, and, er, to everyone\'s.'],
    kind: ['Send what is left to the camp, my lord. The men will taste it for a week.'],
  },
  bestow: {
    righteous: ['I will carry it as I carry my oath.'],
    proud: ['A gift worthy of its bearer. I accept.'],
    fickle: ['For me?! Ha! You will not find a more loyal officer in the whole realm. Today.'],
    craven: ['It looks very sharp. I shall be careful with it. Very careful.'],
  },
  found: {
    fierce: ['You there! If you have come to fight, I am ready. If you have come to talk, be quick.'],
    cunning: ['You took your time finding me. I was beginning to think your agents as dull as the rest.'],
    craven: ['Wh-who\'s there? I have paid my taxes!'],
    proud: ['You may come in. Wipe your boots.'],
  },
  foundJoin: {
    righteous: ['I have waited for a lord I could swear to without shame. You have my oath.'],
    fierce: ['Ha! Finally, someone with a war worth fighting. I\'m in!'],
    proud: ['You came yourself. That is as it should be. I accept.'],
    cunning: ['I have watched your campaigns. Few mistakes. I can help you make fewer.'],
    fickle: ['What does it pay? …That will do. I\'m your man!'],
    craven: ['You will keep me somewhere safe? Then… yes. Yes, I will serve.'],
    kind: ['If you mean to end this war rather than win it, I will help you.'],
  },
};

// by the face the realm sees: what a stranger has heard of the player
const FACE = {
  found: {
    virtue: ['I know your name. They say you let beaten enemies walk free. I wanted to see such a lord for myself.', 'The lord who spares prisoners. The road-singers have a song about you already.'],
    dread: ['I know your name. I have seen what hangs on your gates. Why have you come to my door?', 'So it is you. Forgive me if I do not bow. I am not sure my neck is safe that close to you.'],
  },
  foundJoin: {
    virtue: ['A lord who spares the beaten will not waste the willing. I am yours.'],
    dread: ['…One does not say no to you, I hear. Very well. I will serve.'],
  },
  banquet: {
    virtue: ['They say the common soldiers ate before we did tonight. To the lord who ordered it!'],
    dread: ['To our lord\'s health! …And may we all keep ours.'],
  },
};
// why a found officer says no (see game.inviteOdds)
const REFUSE = {
  dread: ['I will not serve a lord whose name is used to frighten children.', 'I have seen your gates. No. Not for any price.'],
  blood: ['You have the blood of someone dear to me on your hands. Leave, before I forget my manners.'],
  proud: ['When your name is worth the weight of mine, come again.'],
};

export function affairLine(kind, g, x = {}) {
  const n = nature(g), f = x.rep ? face(x.rep) : 'plain';
  if (kind === 'foundRefuse' && REFUSE[x.why]) return pick(REFUSE[x.why]);
  if (kind === 'reward' && ['captive', 'yield'].includes(x.st?.joined) && Math.random() < 0.5) return pick(['Not long ago I stood before you in ropes. Now this. I will not forget either day.', 'You honour a former enemy as you would your own kin. I see why your officers stay.']);
  if (FACE[kind]?.[f] && Math.random() < 0.55) return pick(FACE[kind][f]);
  if (NAT[kind]?.[n] && Math.random() < 0.75) return pick(NAT[kind][n]);
  const L = LINES[kind];
  return pick(Array.isArray(L) ? L : L[T(g)] || L.steady);
}

// The lord's invitation to an officer found by a search.
export function inviteLine(rep) {
  const f = face(rep);
  return pick(f === 'dread' ? ['I have need of you. Name your price, and do not make me ask twice.', 'Serve me. You will find I am generous to those who do.']
    : f === 'virtue' ? ['The realm bleeds, and talent like yours sits idle. Will you help me mend it?', 'Your talents are wasted here. Will you serve with me?']
      : ['Your talents are wasted here. Will you serve with me?', 'I have room at my table for one more good officer. Will you come?']);
}
