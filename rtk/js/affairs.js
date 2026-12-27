// What officers say in domestic affairs. The words are in content/voices (docs/VOICES.md): an officer's own first, then
// his nature's. Here is what they depend on (the town, the season, the treasury), who in a town speaks for it, and the
// few lines that turn on the player's name in the realm.
import { temper } from './banter.js';
import { face } from './persona.js';
import { voice, exchange } from './voices.js';
import { game, GEN, CITY, ITEM, ADJ } from './game.js';
import { kindOf, isRare } from './finds.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const T = (g) => { const t = temper(g); return t === 'proud' ? 'fierce' : t; };

// said only while the voices have not been fetched yet
const LINES = {
  reward: {
    fierce: ['Ha! A medal! Give me more troops and I\'ll bring you more heads!', 'I\'ll wear this into battle so they know who they face!'],
    wise: ['An honour, my lord. I will repay it with victories.', 'You reward merit. That is how great houses are built.'],
    steady: ['I… am not worthy of this. But I will try to be.', 'My lord\'s trust is the greatest reward. I will not fail you.'],
  },
  envy: ['Hmph. And what of my service, my lord?', 'Another medal for someone else… I see.', 'Some of us bled just as much.'],
  train: {
    fierce: ['Again! AGAIN! Faster, men!', 'Ha! Now they hit like real soldiers!'],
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
  foundRefuse: ['Not yet. Prove yourself first.', 'I am content where I am. Perhaps another time.', 'I do not know enough about you yet, and I will not serve a stranger.'],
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
const EX_CAPTIVE = ['Not long ago I stood before you in ropes. Now this. I will not forget either day.', 'You honour a former enemy as you would your own kin. I see why your officers stay.'];
const REFUSE = {
  dread: ['I will not serve a lord whose name is used to frighten children.', 'I have seen your gates. No. Not for any price.'],
  blood: ['You have the blood of someone dear to me on your hands. Leave, before I forget my manners.'],
  proud: ['When your name is worth the weight of mine, come again.'],
};

/** The moment an affair happens in: what the lines of content/voices may ask about. */
export function affairMoment(game, { city = null, who = null, item = null, rep = null } = {}) {
  const s = game.s, p = s.player, lord = game.lord(p), is = new Set([game.date().season.toLowerCase()]);
  if (city && s.cities[city]) {
    if (ADJ[city].some((n) => s.cities[n]?.owner && !game.friendly(s.cities[n].owner, p))) is.add('front');
    if (s.cut?.[city]) is.add('cut');
    if (!s.cities[city].fort) is.add('open');
  }
  const ec = game.economy();
  if (s.gold < 120 && ec.gold < 60) is.add('poor');
  if (ec.net < 0 && s.food < -ec.net * 3) is.add('hungry');
  return {
    lord: lord?.id || null, year: s.year, is, rep,
    with: (x) => s.gens[x]?.status === 'active' && s.gens[x].faction === p,
    holes: { lord: lord?.name, city: CITY[city]?.name, who: GEN[who]?.name, item: ITEM[item]?.name },
  };
}
/** Who speaks for a town: of the officers in it, one of those who know the work best (the lord only if he is alone). */
export function steward(game, city, kind = 'report') {
  const soldier = kind === 'fort' || kind === 'levy';
  const worth = (id) => (soldier ? GEN[id].lead * 1.4 + GEN[id].war * 0.4 : GEN[id].int * 1.2 + GEN[id].lead * 0.6);
  const here = game.gensIn(city, game.s.player), men = here.filter((id) => !game.isRuler(id)).sort((a, b) => worth(b) - worth(a));
  return men.length ? pick(men.slice(0, kind === 'report' ? 1 : 3)) : here[0] || null;
}

/** An officer is given a treasure out of the treasury (`r` from Game.equip): what strikes him about it, and his thanks. */
export function giftWords(r) {
  const g = GEN[r.id], x = affairMoment(game, { item: r.item }), rep = game.s.rep;
  x.is.add(kindOf(r.item)); x.is.add(`item:${r.item}`);
  if (isRare(r.item)) x.is.add('rare');
  if (r.again) x.is.add('again');
  if (r.was >= 80) x.is.add('loyal'); else if (r.was < 50) x.is.add('unhappy');
  if (rep.virtue >= 40 && rep.virtue > rep.dread + 10) x.is.add('virtue'); else if (rep.dread >= 40 && rep.dread > rep.virtue) x.is.add('dread');
  x.item = r.item;
  return [affairLine('awe', g, x), affairLine('bestow', g, x)].filter(Boolean);
}

export function affairLine(kind, g, x = {}) {
  const f = x.rep ? face(x.rep) : 'plain';
  if (kind === 'foundRefuse' && REFUSE[x.why]) return pick(REFUSE[x.why]);
  if (kind === 'reward' && ['captive', 'yield'].includes(x.st?.joined) && Math.random() < 0.4) return pick(EX_CAPTIVE);
  if (FACE[kind]?.[f] && Math.random() < 0.35) return pick(FACE[kind][f]);
  const v = voice(g, kind, { ...x, ruler: !!x.lord && x.lord === g.id });
  if (v) return v;
  const L = LINES[kind];
  return !L ? null : pick(Array.isArray(L) ? L : L[T(g)] || L.steady);
}
/** At a banquet two who know each other may drink together: [{ id, text }, …], or null. */
export function cups(ids, x) {
  const pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]);
  for (const [a, b] of pairs.sort(() => Math.random() - 0.5)) {
    const t = exchange(GEN[a], GEN[b], 'cup', { ...x, ruler: x.lord === a }, { ...x, ruler: x.lord === b });
    if (t) return t.map((l) => ({ id: l.by ? b : a, text: l.text }));
  }
  return null;
}

// The lord's invitation to an officer found by a search.
export function inviteLine(rep, lord = null, x = {}, found = null) {
  const own = lord && Math.random() < 0.8 && voice(lord, 'invite', { ...x, ruler: true, vs: found?.id, holes: { ...x.holes, name: found?.name } }, { only: 'own' });
  if (own) return own;
  const f = face(rep);
  return pick(f === 'dread' ? ['I have need of you. Name your price, and do not make me ask twice.', 'Serve me. You will find I am generous to those who do.']
    : f === 'virtue' ? ['The realm bleeds, and talent like yours sits idle. Will you help me mend it?', 'Your talents are wasted here. Will you serve with me?']
      : ['Your talents are wasted here. Will you serve with me?', 'I have room at my table for one more good officer. Will you come?']);
}
