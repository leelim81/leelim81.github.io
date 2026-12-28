// What an officer remembers of a lord, kept lord by lord. With several people on one map "you" is whoever is seated, so
// a memory that names nobody blames the wrong player (reported December 28: Liu Bei had Xiahou Dun put to death, and
// Xiahou Yuan told Lu Bu that the blood was on his hands).
//   st.blood   { side: officer }   whom, dear to this officer, that side's lord put to death (the last of them)
//   st.caught  { side: n }         how many times that side has taken this officer prisoner
//   st.spared  { side: n }         how many times it has set them free
// A debt (`owes`), a broken oath (`betrayed`), and a gift (`given`) hold one side's name. Nothing else about a lord may be
// kept on an officer without it: tools/credit-check.mjs plays two lords against each other and checks every word.
import { closeTo } from './persona.js';

/** Whom side `f` put to death who was dear to this officer, or null. */
export const bloodOf = (st, f) => (f && st?.blood?.[f]) || null;
export const caughtBy = (st, f) => (f && st?.caught?.[f]) || 0;
export const sparedBy = (st, f) => (f && st?.spared?.[f]) || 0;
/** Once more: `kind` is 'caught' or 'spared'. */
export const oneMore = (st, kind, f) => { if (f) (st[kind] ||= {})[f] = (st[kind][f] || 0) + 1; };

/** Side `f` has had `id` put to death: everybody dear to them remembers whose order it was. Returns who they are. */
export function mourn(gens, id, f) {
  const l = closeTo(id).filter((x) => gens[x] && gens[x].status !== 'dead');
  for (const x of l) {
    (gens[x].blood ||= {})[f] = id;
    if (gens[x].owes === f) delete gens[x].owes; // (what they owe another lord stands)
  }
  return l;
}

/** A game saved before the names were kept. One player: it was they. Several: the only one who has had anybody put to
 *  death; where that says nothing, the memory is let go, for a wrong name is worse than none. */
export function nameThem(s) {
  const lords = s.lords ? s.lords.map((L, i) => ({ f: L.fac, rep: i === s.seat ? s.rep : L.rep })) : [{ f: s.player, rep: s.rep }];
  const one = lords.length === 1 ? lords[0].f : null, axes = lords.filter((L) => L.rep?.executed > 0), axe = one || (axes.length === 1 ? axes[0].f : null);
  for (const st of Object.values(s.gens)) {
    if (typeof st.blood === 'string') { if (axe) st.blood = { [axe]: st.blood }; else delete st.blood; }
    for (const k of ['caught', 'spared']) if (typeof st[k] === 'number') { if (one) st[k] = { [one]: st[k] }; else delete st[k]; }
  }
}
