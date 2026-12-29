'use strict';

const fs = require('fs');
const path = require('path');

function readAppId(root, edition, config) {
  const block = edition === 'demo' ? config.demo : config.full;
  const file = path.join(root, block.steamAppIdFile || 'steam_appid.txt');
  try {
    const n = parseInt(String(fs.readFileSync(file, 'utf8')).trim(), 10);
    if (Number.isFinite(n) && n > 0) return n;
  } catch (e) { /* fall through to config */ }
  return block.appId;
}

function skipSteam(argv, env, config) {
  if (config.devSkipSteam) return true;
  if (env.RTK_DEV === '1' || env.RTK_DEV === 'true') return true;
  if (argv.includes('--dev') || argv.includes('--skip-steam')) return true;
  if (env.RTK_SMOKE === '1') return true;
  return false;
}

function loadSteamworks() {
  try {
    return require('steamworks.js');
  } catch (e) {
    return { error: e };
  }
}

/**
 * Init Steam and check ownership.
 * Returns { ok, skip, client, appId, storeAppId, message }.
 * On failure, message is a friendly player-facing sentence.
 */
function initSteam({ root, edition, config, argv, env }) {
  const appId = readAppId(root, edition, config);
  const storeAppId = edition === 'demo' ? (config.demo.storeAppId || config.full.appId) : appId;
  if (skipSteam(argv, env, config)) {
    return { ok: true, skip: true, client: null, appId, storeAppId, message: '' };
  }

  const steamworks = loadSteamworks();
  if (!steamworks || steamworks.error) {
    return {
      ok: false, skip: false, client: null, appId, storeAppId,
      message: 'Three Kingdoms Force could not load Steam. Please start the game from Steam.',
    };
  }

  try {
    if (typeof steamworks.restartAppIfNecessary === 'function' && steamworks.restartAppIfNecessary(appId)) {
      return { ok: false, skip: false, client: null, appId, storeAppId, restart: true, message: '' };
    }
  } catch (e) { /* Steam not present: handled by init below */ }

  let client;
  try {
    client = steamworks.init(appId);
  } catch (e) {
    return {
      ok: false, skip: false, client: null, appId, storeAppId,
      message: 'Steam is not running. Start Steam, then launch Three Kingdoms Force from your library.',
    };
  }

  try {
    const owns = typeof client.apps?.isSubscribed === 'function'
      ? client.apps.isSubscribed()
      : client.apps.isSubscribedApp(appId);
    if (!owns) {
      return {
        ok: false, skip: false, client, appId, storeAppId,
        message: 'This Steam account does not own Three Kingdoms Force. Purchase or install the game in Steam, then try again.',
      };
    }
  } catch (e) {
    return {
      ok: false, skip: false, client, appId, storeAppId,
      message: 'Steam could not confirm that this account owns Three Kingdoms Force. Start Steam and try again.',
    };
  }

  try { steamworks.electronEnableSteamOverlay(); } catch (e) { /* overlay is optional */ }

  return { ok: true, skip: false, client, appId, storeAppId, steamworks, message: '' };
}

function activateAchievement(client, id) {
  if (!client || !id) return false;
  try {
    if (client.achievement.isActivated(id)) return true;
    return !!client.achievement.activate(id);
  } catch (e) {
    console.warn('steam achievement', id, e);
    return false;
  }
}

module.exports = { initSteam, activateAchievement, readAppId, skipSteam };
