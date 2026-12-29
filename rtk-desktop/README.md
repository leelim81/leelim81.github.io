# Three Kingdoms Force — Windows desktop build

Pebbleblack publishes **Three Kingdoms Force** on Steam as a Windows 64-bit Electron app. The live web game in [`../rtk/`](../rtk/) is unchanged and still runs on GitHub Pages.

The game already expects `desktop/main.cjs`, `desktop/preload.cjs`, `window.desktop`, demo edition flags, and Steam achievement hooks. This folder is that wrapper. It bundles the `rtk` files locally and does not load the game from the network.

## Folder structure

```
rtk-desktop/
  desktop/main.cjs          Electron main process
  desktop/preload.cjs       Exposes window.desktop
  desktop/saves.cjs         Persistent saves in userData
  desktop/steam.cjs         steamworks.js init, ownership, achievements
  scripts/pack-game.mjs     Copies ../rtk into ./game (full or demo)
  scripts/build.mjs         electron-builder unpacked win-x64
  scripts/smoke.mjs         Headless launch check
  scripts/verify-demo.mjs   Fails if later-chapter files remain
  steam/*.vdf               SteamPipe app_build / depot_build templates
  config.json               Placeholder App IDs (TBD)
  steam_appid.txt           Full-game placeholder App ID
  steam_appid.demo.txt      Demo placeholder App ID
  ACHIEVEMENTS.md           API names for Steamworks
  game/                     Packed copy of the web game (generated, not committed)
  dist/full/win-unpacked/   SteamPipe content for the full game
  dist/demo/win-unpacked/   SteamPipe content for the demo
```

## Requirements

- Node.js 20 or later
- npm
- For a Windows player build: Windows, or Linux/macOS with electron-builder able to fetch the Windows Electron runtime
- Steam client, for a real ownership check
- steamcmd, to upload

## Install

```bat
cd rtk-desktop
npm install
```

## Placeholder Steam IDs

Until Steamworks assigns real IDs, these placeholders are used:

| Build | App ID | Depot ID |
|---|---|---|
| Full game | `4800000` | `4800001` |
| Demo / playtest | `4800002` | `4800003` |

Replace them in `config.json`, `steam_appid.txt`, `steam_appid.demo.txt`, and `steam/*.vdf` before a store upload. The demo's "View on Steam" button opens the **full** game's store page (`storeAppId`).

## Run locally (dev)

Steam is skipped in dev mode (`--dev` or `RTK_DEV=1`).

Full game:

```bat
npm start
```

Demo (first two Wei chapters plus Quick Battle):

```bat
npm run start:demo
```

Saves live in a stable folder:

- Windows full: `%APPDATA%\Pebbleblack\Three Kingdoms Force\`
- Windows demo: `%APPDATA%\Pebbleblack\Three Kingdoms Force Demo\`

Chromium `localStorage` stays in that userData tree. On each save the wrapper also writes `saves.json` (and `saves.bak.json`). If Chromium storage is empty, missing keys are restored from that file.

Fullscreen: Settings → Display, F11, or Alt+Enter. Title screen has Quit.

The service worker is not registered in desktop mode. There is no auto-updater. Online Warlords stays off (`js/netconfig.js` has an empty driver). Gamepad support is not in this build.

## Build Windows x64 for SteamPipe

Full game (unpacked folder with `ThreeKingdomsForce.exe`):

```bat
npm run build:win
```

Output: `dist/full/win-unpacked/`

Demo / playtest. Later-chapter scenario files, Chinese chapter books, and Shu/Wu/late-Wei chapter art are **removed from the package**, not merely locked:

```bat
npm run build:win:demo
```

Output: `dist/demo/win-unpacked/`

Both:

```bat
npm run build:win:all
```

Point a Steamworks depot at that unpacked folder. `steam_appid.txt` sits next to the exe for local tests; the depot VDF excludes it from the upload (Steam sets the App ID when the game is launched from the library).

## Test the packaged exe

On Windows, with Steam running and the real App ID in place:

```bat
dist\full\win-unpacked\ThreeKingdomsForce.exe
```

Local test without Steam:

```bat
set RTK_DEV=1
dist\full\win-unpacked\ThreeKingdomsForce.exe
```

Headless smoke of the Electron main process (dev skip Steam):

```bat
npm run smoke
node scripts/smoke.mjs --demo
```

## Upload with steamcmd

Do **not** put a Steam password, Steam Guard code, or API key in a script, VDF, or CI log.

1. Replace placeholder App and Depot IDs.
2. Build the edition you are shipping.
3. Edit `steam/app_build_full.vdf` or `steam/app_build_demo.vdf` if paths differ. `setlive` is empty so the build is not forced live.
4. Log in interactively. steamcmd will prompt for the password and Steam Guard:

```bat
steamcmd +login YOUR_STEAM_USERNAME +run_app_build ..\steam\app_build_full.vdf +quit
```

From `rtk-desktop/steam` on Windows, or pass absolute paths. For the demo:

```bat
steamcmd +login YOUR_STEAM_USERNAME +run_app_build ..\steam\app_build_demo.vdf +quit
```

5. In Steamworks, set the new build live on the desired branch after you have checked it.

Use a dedicated build account. Prefer `steamcmd +login` with a cached session on the build machine over typing secrets into files.

## Achievements

See [ACHIEVEMENTS.md](ACHIEVEMENTS.md). Create the same API names on the full-game App ID. The demo App ID only needs the achievements the demo can earn.

## Wine note

The Windows exe launches under Wine. On a machine without a working GL surface, pass Chromium flags such as `--disable-gpu --use-gl=swiftshader`. A normal Windows PC with DirectX does not need those flags.

## What this wrapper does not change

- Gameplay, campaign data, and the GitHub Pages site
- Online play (still off)
- Gamepad support (still absent)
