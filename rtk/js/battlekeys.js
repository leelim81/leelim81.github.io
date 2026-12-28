// Which key does what in a battle, for one player and for two at one keyboard.
//
// Each hand stays in one place, and every order is one press away:
//
//   Player 1, left hand                     Player 2, right hand
//     1 2 3 4 5   the officer's orders        6 7 8 9 0   the officer's orders
//       W E       Advance, Charge               I O P     Advance, Charge, Duel
//     A S D F     Flank, Fall Back,           J K L       Flank, Fall Back, Hold
//                 Hold, Duel
//     Z X C       a team's officers           B N M       a team's officers
//     Space       Musou                       Enter       Musou
//
// The four keys round the middle finger are the ones every player of games knows: W (or I) goes forward and S (or K)
// comes back, D is for Defend, A goes round the side, and E beside W is the harder way forward. In a duel the three
// under the fingers are Strike, Guard, and Break. Player 2 may use the arrows (and / beside them) or the number pad for
// the same orders in the same places. One player alone has Player 1's keys (js/battle.js onKey).
// The orders are listed as they stand in ORDERS (js/battle.js): Advance, Charge, Flank, Hold, Fall Back; the officer's as
// in CMDS (js/command.js): their own judgement, hunt the officer, break the ranks, stand firm, pull back.
export const PLAYER_KEYS = [
  { ord: ['KeyW', 'KeyE', 'KeyA', 'KeyD', 'KeyS'], cmd: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'], cmdAll: '1-5', open: 'KeyG', musou: 'Space', duel: 'KeyF', moves: ['KeyA', 'KeyS', 'KeyD'], team: ['KeyZ', 'KeyX', 'KeyC'] },
  { ord: ['KeyI', 'KeyO', 'KeyJ', 'KeyL', 'KeyK'], cmd: ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'], cmdAll: '6-0', open: 'KeyH', musou: 'Enter', duel: 'KeyP', moves: ['KeyJ', 'KeyK', 'KeyL'], team: ['KeyB', 'KeyN', 'KeyM'],
    also: {
      ord: { ArrowUp: 0, Slash: 1, ArrowLeft: 2, ArrowRight: 3, ArrowDown: 4, Numpad8: 0, Numpad9: 1, Numpad4: 2, Numpad6: 3, Numpad5: 4 },
      cmd: { Numpad7: 0, Numpad1: 1, Numpad2: 2, Numpad3: 3, Numpad0: 4 },
      moves: { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, Numpad4: 0, Numpad5: 1, Numpad6: 2 },
      musou: { NumpadEnter: 1 }, duel: { NumpadAdd: 1 },
    } },
];
/** Which of a player's keys of one kind (`ord`, `cmd`, `moves`, `team`) this is, or -1. */
export function keyIndex(K, kind, code) {
  const i = K[kind].indexOf(code);
  return i >= 0 ? i : K.also?.[kind]?.[code] ?? -1;
}
/** Is this the player's key for one thing (`musou`, `duel`, `open`)? */
export const keyIs = (K, kind, code) => K[kind] === code || !!K.also?.[kind]?.[code];
