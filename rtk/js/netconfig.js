// Where online Warlords meets (js/net.js). Two services can carry a room, and the game speaks to either:
//
//   driver: 'firebase'   Google's Firebase Realtime Database, on its free plan. `firebase` is the web app's own config,
//                        as the Firebase console shows it. It is not a secret: every visitor's browser is sent it, and
//                        what a player may read and write is settled by the rules (server/firebase/database.rules.json).
//   driver: 'relay'      the game's own small relay (server/relay.mjs) on a computer of ours. `relay` is its address,
//                        such as 'wss://play.example.com/relay'. This is the one to use for players in mainland China,
//                        where Google's services do not answer.
//
// With `driver` empty there is no online play, and the game does not offer it. docs/ONLINE.md says how to set each up.
export const NET = {
  driver: '',
  firebase: null,
  relay: '',
};
