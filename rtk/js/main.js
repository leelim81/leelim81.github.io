import { loadPortraits } from './portraits.js';
import { Engine, Gestures } from './engine.js';
import { MapScene } from './mapscene.js';
import { BattleScene } from './battle.js';
import { Audio } from './audio.js';
import { App } from './app.js';
import { onlineOn, onlineScreen, roomInvite } from './onlineui.js';
import { loadLibrary, CharRig } from './chars.js';
import { loadEnvironment, rebuildEnvironment, Env, triplanar } from './materials.js';
import { setCastleTextures } from './models.js';
import { setRigFactory } from './models.js';
import { game, indexContent } from './game.js';
import { useScenario } from './content.js';
import { DEFAULT_SCENARIO } from '../content/index.js';
import { sleep } from './util.js';
import { setLang, startLang, langRow, currentLang } from './lang.js';
import { installTips } from './tips.js';
import { onePress } from './onepress.js';
import { bringSaves } from './handover.js';
import { installUiScale } from './uiscale.js';
import { installKeys, screenKey } from './keys.js';
import { appKey, topOf, watchHints, hintKeys } from './appkeys.js';
import { GLYPHS } from './glyphs.js';
import { loadVoices } from './voices.js';

// text and controls grow on large screens (foldables, tablets, desktop) before anything is drawn
installUiScale();
onePress();

const bootEl = document.getElementById('boot');
const bar = bootEl.querySelector('.boot-bar i');
const msg = bootEl.querySelector('.boot-msg');
const progress = (p, m) => {
  bar.style.width = `${Math.round(p * 100)}%`;
  bootEl.dataset.t = Date.now(); // the watchdog in index.html offers a retry if this stops moving
  if (m) msg.textContent = m;
};
// The boot's words stay hidden until their fonts are in, so the logo never swaps from a fallback font
// (index.html shows them anyway after a few seconds if a font cannot load).
const fontsIn = () => bootEl.classList.add('fonts');
// Every Latin weight is here: one left out changes font on the screen the first time a line needs it (500 Cinzel is the story cards').
const FONT_FACES = ['64px "Ma Shan Zheng"', '64px "Brush More"', ...[500, 700, 900].map((w) => `${w} 22px Cinzel`), ...[400, 500, 600, 700].map((w) => `${w} 16px "Barlow Condensed"`)];
function loadFonts() {
  const fonts = document.fonts;
  if (!fonts?.load) return Promise.resolve();
  const boot = Promise.all(FONT_FACES.map((f) => fonts.load(f, /Ma Shan|Brush/.test(f) ? '三國天下魏蜀吳虎牢關' : 'THREE KINGDOMS FORCE Tap to begin'))).catch(() => {});
  return Promise.race([boot, sleep(3000)]);
}
// After the boot, fetch the brush-font glyphs for every Chinese character the game can show, in the
// background, so a name or a seal never appears in a fallback font first.
function warmGlyphs() {
  // (the brush font lacks some traditional characters, such as 關 and 戰: those come from Brush More, tools/fonts.py)
  const go = () => { try { for (const f of ['32px "Ma Shan Zheng"', '32px "Brush More"', '32px "Brush Hant More"']) document.fonts?.load?.(f, GLYPHS).catch(() => {}); } catch (e) { /* no font loading */ } };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
  setTimeout(loadVoices, 2500); // what every officer has to say: wanted at the first battle or affair, not before
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

// The name of the game in the language chosen (index.html holds it in English).
const MARK = bootEl.querySelector('.wordmark'), MARK_EN = MARK.innerHTML;
const wordmark = () => { MARK.innerHTML = MARK_EN; };
// (the row of languages marks the one in use)
const redoRow = () => bootEl.querySelectorAll('.boot-lang button').forEach((b) => { const on = b.dataset.lang === currentLang(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });

async function main() {
  if (!hasWebGL()) {
    fontsIn();
    msg.textContent = 'This device does not support WebGL.';
    return;
  }
  // the language first: from here on every word enters the page in it (js/lang.js)
  const fontsReady = loadFonts();
  await setLang(startLang(), { keep: false }).catch((e) => console.warn('language', e)); // (the book did not arrive: English)
  if (await bringSaves()) return; // (from the game's old address: the page loads again with them)
  wordmark();
  fontsReady.then(fontsIn);
  progress(0.02, 'Grinding ink…');
  const portraitsReady = loadPortraits();
  useScenario(DEFAULT_SCENARIO);
  indexContent();
  game.newGame(DEFAULT_SCENARIO.player);
  const canvas = document.getElementById('gl');
  const ui = document.getElementById('ui');
  Engine.init(canvas);
  progress(0.04, 'Painting the sky…');
  if (await loadEnvironment(Engine.renderer, (p) => progress(0.04 + p * 0.08))) {
    Engine.envMap = Env.hdr.golden || Env.hdr.day;
    Engine.restoreHooks.push((swap, r) => rebuildEnvironment(r, swap));
    setCastleTextures((b) => ({
      stone: triplanar(b.stone, Env.tex.wall, 0.9, '#c9b8a0'),
      top: triplanar(b.top, Env.tex.wall, 0.9, '#d8cbb4'),
      roof: triplanar(b.roof, Env.tex.roof, 1.4, '#9aa6b8'),
      wood: triplanar(b.wood, Env.tex.wood, 1.2, '#ffffff'),
      plaster: triplanar(b.plaster, Env.tex.plaster, 1.0, '#f2ead8'),
    }));
  }
  const map = new MapScene(ui);
  await map.build((p, m) => progress(0.12 + p * 0.63, m));
  progress(0.78, 'Mustering officers…');
  const ok = await loadLibrary((p) => progress(0.78 + p * 0.18));
  if (ok) setRigFactory((gen, fac, opts) => new CharRig(gen, fac, opts));
  progress(0.97, 'Sharpening blades…');
  await sleep(0);
  const battle = new BattleScene(ui);
  Engine.covered = true;
  Engine.setScene(map);
  map.cinematic = true;
  map.setLabelsVisible(false);
  const app = new App({ ui, map, battle });
  installTips(ui);
  window.__rtk = { app, map, battle, Engine, game };
  new Gestures(canvas, {
    tap: (x, y) => { if (Engine.current === map) app.tapAt(x, y); else if (Engine.current === battle) battle.onTap(x, y); },
    // (in battle a one-finger drag may be a path being drawn: js/pathdraw.js; n = fingers on the screen)
    down: (x, y) => { if (Engine.current === battle) battle.onDown(x, y); },
    up: () => { if (Engine.current === battle) battle.onUp(); },
    drag: (dx, dy, x, y, n) => { Engine.current?.onDrag?.(dx, dy, x, y, n); if (Engine.current === map) app.tutorial.signal('pan'); },
    pinch: (s) => { Engine.current?.onPinch?.(s); if (Engine.current === map) app.tutorial.signal('pan'); },
  });
  let seen = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons || performance.now() - seen < 60) return;
    seen = performance.now(); canvas.style.cursor = Engine.current === map && app.overAt(e.clientX, e.clientY) ? 'pointer' : '';
  });
  // a PC also takes shortcut keys in battle (js/keys.js); the battle says what each one does
  // a battle on the screen has the keys; otherwise the screen showing may have claimed some (js/keys.js: screenKeys)
  // (and outside the battle the map, the story, and the panels take what is left: js/appkeys.js)
  installKeys((code, e) => {
    // (a panel over a screen with keys of its own, such as a Versus screen, takes its keys first)
    const panel = topOf(app)?.kind === 'modal';
    const used = (Engine.current === battle && !Engine.covered ? battle.onKey(code) : !panel && screenKey(code)) || appKey(app, code, e);
    hintKeys(app); // (the first key pressed on a tablet brings the hints out)
    return used;
  });
  watchHints(app);
  await fontsReady;
  await Promise.race([portraitsReady, sleep(1200)]);
  progress(1, '');
  bootEl.classList.add('ready');
  warmGlyphs();
  // Keep the first gesture for the audio unlock on iOS. Also accept keyboard activation.
  const enter = () => { msg.innerHTML = '<button type="button" class="tap">Enter the realm</button>'; msg.firstChild.focus({ preventScroll: true }); }; // (Enter on a PC goes in)
  enter();
  msg.after(langRow(() => { wordmark(); enter(); redoRow(); }, 'boot-lang'));
  const invite = roomInvite();
  await new Promise((res) => bootEl.addEventListener('click', res, { once: true }));
  Audio.init();
  // Recorded score (CC0 / CC-BY, see assets/credits.json); the synth score stays as fallback.
  Audio.useMusic({
    title: 'title.mp3', map: 'map.mp3', domestic: 'domestic.mp3', intro: 'intro.mp3',
    battle: 'battle.mp3', siege: 'siege.mp3', duel: 'duel.mp3', climax: 'climax.mp3', victory: 'victory.mp3', defeat: 'defeat.mp3',
  }, new URL('../assets/audio/music/', import.meta.url).href);
  // Recorded CC0 one-shots (assets/audio/sfx/index.json lists the variations per sound name).
  Audio.loadSfxIndex(new URL('../assets/audio/sfx/', import.meta.url).href);
  bootEl.classList.add('done');
  setTimeout(() => bootEl.remove(), 900);
  app.title();
  // (a friend's link into their room: js/onlineui.js)
  if (invite && onlineOn()) onlineScreen(app, () => app.title(), invite);
}

main().catch((e) => {
  console.error(e);
  fontsIn();
  if (window.__bootFail) window.__bootFail('Something went wrong while loading: ' + e.message);
  else msg.textContent = 'Something went wrong while loading: ' + e.message;
});
