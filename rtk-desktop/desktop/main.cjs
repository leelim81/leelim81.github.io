'use strict';

// Electron main process for Three Kingdoms Force (Pebbleblack).
// The game already talks to window.desktop (js/edition.js, js/deskwin.js, js/game.js).
// This file is the desktop/main.cjs those comments name.

const { app, BrowserWindow, dialog, ipcMain, protocol, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { createSaveStore } = require('./saves.cjs');
const { initSteam, activateAchievement } = require('./steam.cjs');

const ROOT = path.join(__dirname, '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const ARGV = process.argv.slice(1);
const EDITION = ARGV.includes('--demo') || process.env.RTK_EDITION === 'demo' ? 'demo' : 'full';
const SMOKE = process.env.RTK_SMOKE === '1';
const PRODUCT = EDITION === 'demo' ? CONFIG.demoProductName : CONFIG.productName;

protocol.registerSchemesAsPrivileged([{
  scheme: 'rtk',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true },
}]);

function userDataDir() {
  const base = process.env.RTK_USER_DATA
    || (process.platform === 'win32' && process.env.APPDATA)
    || app.getPath('appData');
  return path.join(base, CONFIG.publisher, PRODUCT);
}

app.setPath('userData', userDataDir());
app.setName(PRODUCT);
if (process.platform === 'win32') app.setAppUserModelId(EDITION === 'demo' ? 'com.pebbleblack.threekingdomsforce.demo' : 'com.pebbleblack.threekingdomsforce');

// Steam overlay needs these before app ready.
app.commandLine.appendSwitch('in-process-gpu');
app.commandLine.appendSwitch('disable-direct-composition');
app.commandLine.appendSwitch('disable-features', 'OverlayScrollbar,HardwareMediaKeyHandling');

let mainWindow = null;
let steamState = null;
let saves = null;
let quitting = false;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.map': 'application/json',
};

function gameRoot() {
  const packed = path.join(process.resourcesPath || '', 'game');
  if (fs.existsSync(path.join(packed, 'index.html'))) return packed;
  return path.join(ROOT, 'game');
}

function safeGamePath(urlPath) {
  const root = gameRoot();
  const decoded = decodeURIComponent((urlPath || '/').split('?')[0].split('#')[0]);
  const rel = decoded.replace(/^\/+/, '') || 'index.html';
  const full = path.normalize(path.join(root, rel));
  if (!full.startsWith(path.normalize(root + path.sep)) && full !== path.normalize(root)) return null;
  return full;
}

function registerGameProtocol() {
  protocol.handle('rtk', async (request) => {
    const u = new URL(request.url);
    let file = safeGamePath(u.pathname);
    if (!file) return new Response('Forbidden', { status: 403 });
    try {
      const st = fs.statSync(file);
      if (st.isDirectory()) file = path.join(file, 'index.html');
    } catch (e) {
      return new Response('Not found', { status: 404 });
    }
    if (!fs.existsSync(file)) return new Response('Not found', { status: 404 });
    const ext = path.extname(file).toLowerCase();
    const body = fs.readFileSync(file);
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': MIME[ext] || 'application/octet-stream',
        'cache-control': 'no-cache',
      },
    });
  });
}

function windowState() {
  if (!mainWindow) return { focused: false, fullscreen: false };
  return { focused: mainWindow.isFocused(), fullscreen: mainWindow.isFullScreen() };
}

function sendWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('desktop:window', windowState());
}

function persistFromRenderer() {
  if (!mainWindow || mainWindow.isDestroyed() || !saves) return;
  mainWindow.webContents.executeJavaScript(`(() => {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) out[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  })()`, true).then((map) => { if (map) saves.save(map); }).catch(() => {});
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#0e0b09',
    autoHideMenuBar: true,
    fullscreen: true,
    show: !SMOKE,
    title: PRODUCT,
    icon: path.join(ROOT, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      navigateOnDragDrop: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('rtk://')) return { action: 'allow' };
    if (/^https:\/\/(store\.steampowered\.com|steamcommunity\.com)\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('rtk://')) e.preventDefault();
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const altEnter = input.key === 'Enter' && input.alt;
    if (input.key === 'F11' || altEnter) {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  for (const ev of ['focus', 'blur', 'enter-full-screen', 'leave-full-screen', 'maximize', 'unmaximize']) {
    mainWindow.on(ev, sendWindow);
  }

  mainWindow.on('close', (e) => {
    if (quitting) return;
    e.preventDefault();
    persistFromRenderer();
    quitting = true;
    setTimeout(() => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.destroy(); }, 80);
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    console.error('renderer gone', details);
    if (!SMOKE && mainWindow && !mainWindow.isDestroyed()) mainWindow.reload();
  });

  mainWindow.loadURL('rtk://game/index.html');

  if (SMOKE) {
    mainWindow.webContents.on('did-finish-load', async () => {
      try {
        const info = await mainWindow.webContents.executeJavaScript(`(async () => {
          const start = Date.now();
          while (Date.now() - start < 35000) {
            const boot = document.getElementById('boot');
            const fail = boot && boot.querySelector('.boot-retry');
            if (fail) return { failed: fail.textContent || 'boot failed', title: document.title };
            if (!boot || boot.classList.contains('ready') || boot.classList.contains('done')) break;
            await new Promise((r) => setTimeout(r, 200));
          }
          const boot = document.getElementById('boot');
          return {
            title: document.title,
            desktop: !!window.desktop,
            edition: window.desktop && window.desktop.edition,
            boot: !!boot,
            ready: !boot || boot.classList.contains('ready') || boot.classList.contains('done'),
            canvas: !!document.getElementById('gl'),
            sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
            failed: null
          };
        })()`, true);
        const result = {
          ok: !info.failed && info.desktop && info.canvas && info.ready && info.edition === EDITION && !info.sw,
          info,
          edition: EDITION,
        };
        const out = process.env.RTK_SMOKE_OUT || path.join(ROOT, 'smoke-result.json');
        fs.writeFileSync(out, JSON.stringify(result, null, 2));
        console.log('SMOKE', JSON.stringify(result));
        app.exit(result.ok ? 0 : 2);
      } catch (e) {
        console.error('SMOKE failed', e);
        app.exit(3);
      }
    });
    mainWindow.webContents.on('did-fail-load', (_e, code, desc) => {
      console.error('SMOKE load failed', code, desc);
      app.exit(4);
    });
    setTimeout(() => { console.error('SMOKE timeout'); app.exit(5); }, 45000);
  }
}

function wireIpc() {
  ipcMain.on('desktop:edition', (e) => { e.returnValue = EDITION; });
  ipcMain.on('desktop:has-store', (e) => { e.returnValue = true; });
  ipcMain.on('saves:load', (e) => { e.returnValue = saves.load(); });
  ipcMain.on('saves:flush', (e, map) => { e.returnValue = saves.save(map || {}); });
  ipcMain.on('desktop:quit', () => { app.quit(); });
  ipcMain.on('desktop:is-fullscreen', (e) => { e.returnValue = !!(mainWindow && mainWindow.isFullScreen()); });
  ipcMain.on('desktop:set-fullscreen', (_e, on) => { if (mainWindow) mainWindow.setFullScreen(!!on); });
  ipcMain.on('steam:achieve', (_e, id) => { activateAchievement(steamState?.client, id); });
  ipcMain.on('steam:open-store', () => {
    const id = steamState?.storeAppId || CONFIG.full.appId;
    shell.openExternal(`https://store.steampowered.com/app/${id}`);
  });
}

function disableServiceWorkers() {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_wc, permission, cb) => {
    if (permission === 'fullscreen' || permission === 'pointerLock') return cb(true);
    cb(false);
  });
  ses.webRequest.onBeforeRequest((details, cb) => {
    const url = details.url || '';
    if (url.startsWith('rtk://') || url.startsWith('devtools://') || url.startsWith('chrome-extension://')
      || url.startsWith('blob:') || url.startsWith('data:')) {
      return cb({});
    }
    // Offline desktop build: nothing is loaded from the web.
    cb({ cancel: true });
  });
  ses.clearStorageData({ storages: ['serviceworkers', 'cachestorage'] }).catch(() => {});
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    saves = createSaveStore(app.getPath('userData'));
    steamState = initSteam({
      root: ROOT,
      edition: EDITION,
      config: CONFIG,
      argv: ARGV,
      env: process.env,
    });

    if (steamState.restart) {
      app.quit();
      return;
    }
    if (!steamState.ok) {
      dialog.showErrorBox(PRODUCT, steamState.message);
      app.quit();
      return;
    }

    registerGameProtocol();
    disableServiceWorkers();
    wireIpc();
    createWindow();
  });

  app.on('before-quit', () => {
    quitting = true;
    persistFromRenderer();
  });

  app.on('window-all-closed', () => { app.quit(); });
}
