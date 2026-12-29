# Steam achievements for Three Kingdoms Force

Enter these in Steamworks → App Admin → Achievements. API names must match exactly: the game calls `window.desktop.achieve(id)` with these strings (`js/edition.js`, `js/record.js`).

Display names and descriptions below are the player-facing English text. Hidden: no, unless noted.

## Chapter clears

| API name | Display name | Description |
|---|---|---|
| `CHAPTER_1` | The Coalition at Hulao Gate | Clear Path of Wei, chapter 1. |
| `CHAPTER_2` | Flames of Puyang | Clear Path of Wei, chapter 2. |
| `CHAPTER_3` | Night Raid at Wancheng | Clear Path of Wei, chapter 3. |
| `CHAPTER_4` | The Flood of Xiapi | Clear Path of Wei, chapter 4. |
| `CHAPTER_5` | Battle of Guandu | Clear Path of Wei, chapter 5. |
| `CHAPTER_6` | Battle of Chibi | Clear Path of Wei, chapter 6. |
| `CHAPTER_7` | Tong Pass | Clear Path of Wei, chapter 7. |
| `CHAPTER_8` | Eight Hundred Men | Clear Path of Wei, chapter 8. |
| `CHAPTER_9` | The Flood at Fan Castle | Clear Path of Wei, chapter 9. |
| `SHU_1` | Shu chapter 1 | Clear Path of Shu, chapter 1. |
| `SHU_2` | Shu chapter 2 | Clear Path of Shu, chapter 2. |
| `SHU_3` | Shu chapter 3 | Clear Path of Shu, chapter 3. |
| `SHU_4` | Shu chapter 4 | Clear Path of Shu, chapter 4. |
| `SHU_5` | Shu chapter 5 | Clear Path of Shu, chapter 5. |
| `SHU_6` | Shu chapter 6 | Clear Path of Shu, chapter 6. |
| `SHU_7` | Shu chapter 7 | Clear Path of Shu, chapter 7. |
| `SHU_8` | Shu chapter 8 | Clear Path of Shu, chapter 8. |
| `WU_1` | Wu chapter 1 | Clear Path of Wu, chapter 1. |
| `WU_2` | Wu chapter 2 | Clear Path of Wu, chapter 2. |
| `WU_3` | Wu chapter 3 | Clear Path of Wu, chapter 3. |
| `WU_4` | Wu chapter 4 | Clear Path of Wu, chapter 4. |
| `WU_5` | Wu chapter 5 | Clear Path of Wu, chapter 5. |
| `WU_6` | Wu chapter 6 | Clear Path of Wu, chapter 6. |
| `WU_7` | Wu chapter 7 | Clear Path of Wu, chapter 7. |
| `WU_8` | Wu chapter 8 | Clear Path of Wu, chapter 8. |
| `PATH_OF_WEI` | Path of Wei | Finish the Path of Wei. |
| `PATH_OF_SHU` | Path of Shu | Finish the Path of Shu. |
| `PATH_OF_WU` | Path of Wu | Finish the Path of Wu. |

Wei chapter 8 uses scenario id `wei_08_xiaoyao` (chapter number 8). Fan Castle keeps id `wei_08_fancheng` and chapter number 9, so its Steam id is `CHAPTER_9`.

The demo can earn `CHAPTER_1`, `CHAPTER_2`, and any badge that those two chapters or Quick Battle can grant. Later chapter and path achievements belong on the full-game App ID.

## Awards (`BADGE_*`)

The game reports each in-game award as `BADGE_` plus the badge id in capitals.

| API name | Display name | Description |
|---|---|---|
| `BADGE_WINE` | The wine is still warm | Guan Yu beats Hua Xiong before the wine cools. Path of Wei, chapter 1. |
| `BADGE_GATE` | The gate held | Bring Dian Wei out of Wancheng alive. Path of Wei, chapter 3. |
| `BADGE_WENTBACK` | He went back in | Zhang Liao goes back for the men who called to him. Path of Wei, chapter 8. |
| `BADGE_DRUMS` | Before the third drum | Guan Yu answers Zhang Fei at Gucheng. Path of Shu, chapter 3. |
| `BADGE_COTTAGE` | The third visit | Wait in the yard until Zhuge Liang wakes. Path of Shu, chapter 3. |
| `BADGE_CARTS` | At the pace of the carts | Refuse to leave the people behind. Path of Shu, chapter 4. |
| `BADGE_BOY` | The boy who asked | Sun Quan brings his father home from Xiangyang. Path of Wu, chapter 2. |
| `BADGE_NOON` | Back at noon | Let Taishi Ci go on his word. Path of Wu, chapter 3. |
| `BADGE_CUPS` | Two cups | Ling Tong and Gan Ning end their feud. Path of Wu, chapter 6. |
| `BADGE_PATHWEI` | The Wei banner | Finish the Path of Wei. |
| `BADGE_PATHSHU` | The Shu banner | Finish the Path of Shu. |
| `BADGE_PATHWU` | The Wu banner | Finish the Path of Wu. |
| `BADGE_THREE` | Three banners | Finish all three paths. |
| `BADGE_SEALS10` | Ten seals | Earn 10 chapter seals. |
| `BADGE_SEALS40` | Forty seals | Earn 40 chapter seals. |
| `BADGE_SEALS100` | Every seal | Earn all four seals of all 25 chapters. |
| `BADGE_PERFECT` | Nothing left to win | Hold all four seals of one chapter. |
| `BADGE_HARD` | Against the current | Win a chapter on Hard. |
| `BADGE_AGAIN` | Rise again | Win a chapter that beat you before. |
| `BADGE_STEADFAST` | Backs to the river | Win a chapter of five battles or more and never retreat. |
| `BADGE_INTACT` | Nobody left behind | Win a chapter of five battles or more with no officer taken or slain in battle. |
| `BADGE_TOWNS10` | Ten towns | Take 10 towns. |
| `BADGE_TOWNS60` | Sixty towns | Take 60 towns. |
| `BADGE_OLD` | The old guard | Lead one officer to five veteran stars. |
| `BADGE_FIRST` | First victory | Win a battle on the field. |
| `BADGE_KO100` | A hundred down | Defeat 100 enemies in one battle. |
| `BADGE_KO1000` | A thousand down | Defeat 1,000 enemies in all. |
| `BADGE_KO10000` | A match for ten thousand | Defeat 10,000 enemies in all. |
| `BADGE_FEW` | The few against the many | Win a battle against half as many men again as yours. |
| `BADGE_WALL` | Not one step | Defend a town and win on the field. |
| `BADGE_CLEAN` | Everyone came home | Win on the field and lose no more than a tenth of your men. |
| `BADGE_WATER` | Fair wind | Win a battle on the water. |
| `BADGE_MATCH` | Know the enemy | Win 10 battles with the stronger troop type. |
| `BADGE_MUSOU10` | Ten Musou | Unleash a Musou 10 times. |
| `BADGE_MUSOU100` | A hundred Musou | Unleash a Musou 100 times. |
| `BADGE_FINISH` | The last word | Defeat 5 enemy commanders with a Musou. |
| `BADGE_WHOLE1` | Untouched | Win a battle with your officer at full HP. |
| `BADGE_WHOLE10` | Jade without a flaw | Win 10 battles with your officer at full HP. |
| `BADGE_DUEL1` | Man to man | Win a duel. |
| `BADGE_DUEL10` | Ten duels | Win 10 duels. |
| `BADGE_FLAWLESS` | Not a scratch | Win a duel without taking a wound. |
| `BADGE_HOUSE1` | End of a house | Take the last town of another lord. |
| `BADGE_HOUSE10` | Ten houses | Take the last town of 10 lords. |
| `BADGE_RECRUIT5` | Silver tongue | Win over 5 captured officers. |
| `BADGE_FOUND5` | Seeker of talent | Bring 5 wandering officers into your service. |
| `BADGE_AWAKEN1` | First awakening | One of your officers awakens at level 20. |
| `BADGE_AWAKEN10` | Ten awakenings | Ten awakenings among your officers. |
| `BADGE_TALK10` | By candlelight | Hear 10 Night Talks. |
| `BADGE_TREASURE` | Treasure hunter | Find 3 treasures by searching towns. |
| `BADGE_MET50` | Fifty faces | Meet 50 officers. |
| `BADGE_MET150` | A hall of heroes | Meet 150 officers. |
| `BADGE_MET250` | Known to all the realm | Meet 250 officers. |
| `BADGE_COUNSEL` | A wise head | Be served by an adviser with INT 95 or more. |
| `BADGE_DEFIED` | Against advice | Win a battle your adviser gave you little hope of. |
| `BADGE_SPY1` | A word by night | Win over an enemy officer by sending an envoy. |
| `BADGE_SPY5` | Borrowed timber | Win over 5 enemy officers by sending envoys. |
| `BADGE_SPYFREE` | Words alone | Win over an enemy officer without a gift. |
| `BADGE_SPYODDS` | One chance in five | Win over an enemy officer when the chance was 20% or less. |
| `BADGE_SPYGREAT` | The bird picks its tree | Win over an enemy officer with WAR or INT of 90 or more. |
| `BADGE_TRAP1` | Lamps at midnight | Catch an envoy who came by night to win over one of your officers. |
| `BADGE_FACES` | Old acquaintances | Send an envoy to somebody from their own past, and hear the two talk. |
| `BADGE_ALLY1` | Sworn allies | Make an alliance with another lord in Warlords. |
| `BADGE_ALLYHOME` | The jade comes home | Bring an officer home from prison by making an alliance in Warlords. |
| `BADGE_ALLYLONG` | A word kept | Stay allied with the same lord for 8 weeks in Warlords. |
| `BADGE_REPAID` | Paid in full | In Warlords, take a town from a lord who broke your alliance, before they can march on you. |
| `BADGE_ALLY3` | Friends on every side | Make alliances with 5 different lords in Warlords. |
| `BADGE_VERSUS1` | A worthy rival | Finish a Versus battle against a friend. |
| `BADGE_COOP1` | Side by side | Win a campaign battle with a second player. |
| `BADGE_LORDS1` | Lord of the realm | Play a game of Warlords to its end. |

On launch the desktop app re-sends every chapter already cleared and every award already earned (`tellSteam` in `js/record.js`), so a win recorded while Steam was closed still reaches the player's Steam page.
