// "Play offline": a small button on the title, a row in Settings, and the panel both open (js/offline.js does the
// work). The title's button goes away once the whole game is here; Settings keeps the row, where it can be removed.
import { Audio } from './audio.js';
import { offline, watchOffline, download, stopDownload, removeOffline, installed } from './offline.js';

const mb = (n) => Math.max(1, Math.round(n / 1e6));
const share = () => (offline.of ? Math.floor((offline.got / offline.of) * 100) : 0);
// an iPhone or iPad with the game in a browser tab: the tab's files are cleared after a time, the icon's are not
const appleTab = () => { const n = globalThis.navigator; return !installed() && (/iPhone|iPad|iPod/.test(n?.userAgent || '') || (/Macintosh/.test(n?.userAgent || '') && n.maxTouchPoints > 1)); };

// draws `paint(el)` now and at every change, for as long as the element is in the page
function live(el, paint) {
  paint(el);
  const off = watchOffline(() => { if (el.isConnected) paint(el); else if (el._shown) off(); });
  requestAnimationFrame(() => { el._shown = true; });
  return el;
}
const word = () => ({ busy: `${share()}%`, ready: 'Ready', stopping: 'Stopping…' })[offline.state] || 'Download';

export function offlinePanel(app) {
  const m = app.modal('<h2><span class="zh">離線</span>Play offline</h2><div class="body off-body" role="status"></div><div class="row off-row"></div>', 'offline', { dismiss: true });
  const body = m.querySelector('.off-body'), row = m.querySelector('.off-row');
  const btn = (label, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`; b.innerHTML = label; b.addEventListener('click', () => { Audio.sfx('click'); fn(); }); row.appendChild(b); };
  let shown = '';
  live(body, () => {
    const st = offline.state;
    if (st === shown) { // (only the numbers move)
      if (st === 'busy') { body.querySelector('.off-bar i').style.width = `${share()}%`; body.querySelector('.off-n').innerHTML = `${mb(offline.got)} of ${mb(offline.of)} MB`; }
      return;
    }
    shown = st; row.innerHTML = '';
    if (st === 'busy') {
      body.innerHTML = `<p>The whole game is coming to this device. You can play while it does.</p><div class="off-bar"><i style="width:${share()}%"></i></div><p class="off-n">${mb(offline.got)} of ${mb(offline.of)} MB</p>`;
      btn('Stop', stopDownload); btn('Close', () => m.close(), 'primary');
    } else if (st === 'stopping') {
      body.innerHTML = '<p>Stopping…</p>';
      btn('Close', () => m.close(), 'primary');
    } else if (st === 'ready') {
      body.innerHTML = '<p>The whole game is on this device. You can play it offline.</p>';
      btn('Remove', removeOffline); btn('Done', () => m.close(), 'primary');
    } else if (st === 'net' || st === 'space') {
      body.innerHTML = st === 'net' ? '<p>The download stopped. Check the connection, and it goes on from where it was.</p>' : '<p>There is not enough space on this device for the whole game.</p>';
      btn('Close', () => m.close()); btn('Try again', download, 'primary');
    } else {
      body.innerHTML = `<p>Keep the whole game on this device, and play it with no connection. The download is ${mb(offline.left)} MB.</p>${appleTab() ? '<p class="off-tip">On an iPhone or iPad, first tap Share, then Add to Home Screen, and start the game from its icon. It keeps the download there, and saves of its own.</p>' : ''}`;
      btn('Close', () => m.close()); btn('Download', download, 'primary');
    }
  });
  return m;
}

// the title's button: nothing where the game cannot be kept, or once it all is
export function offlineChip(app) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'off-chip'; b.dataset.a = 'offline';
  b.addEventListener('click', () => { Audio.sfx('click'); offlinePanel(app); });
  return live(b, () => { b.hidden = !offline.on || offline.state === 'ready'; b.innerHTML = `<i aria-hidden="true"></i>${offline.state === 'busy' ? `Downloading ${share()}%` : 'Play offline'}`; });
}
// the row in Settings
export function offlineRow(app) {
  const r = document.createElement('div');
  r.className = 'set-row off-set'; r.innerHTML = 'Play offline<button type="button" class="guide-link"></button>';
  r.querySelector('button').addEventListener('click', () => { Audio.sfx('click'); offlinePanel(app); });
  return live(r, () => { r.hidden = !offline.on; r.querySelector('button').innerHTML = word(); });
}
