// Playing without a connection. This service worker stands between the page and the network for the game's own folder.
//
//   - Every file is kept under its path and the first eight digits of its SHA-1 (the stamps of tools/stamp.mjs), and
//     only if the bytes have that hash. A file that has not changed is never fetched again, and a new build fetches
//     only what is new.
//   - offline.json lists every file of a build. index.html names it: <meta name="offline" content="offline.json?v=...">.
//   - With a connection the page itself always comes from the network, so a deploy shows at the next start.
//   - Without one (or after WAIT ms of nothing) the page comes from what was kept: the last build that is here in
//     full ("ready"), or, if none is, the last one seen ("latest"), with whatever of it has been played.
//
// js/offline.js registers this file, asks what is missing, and asks for the files one by one.
// To take it off every device: ship a sw.js that deletes the "rtk-" caches and calls registration.unregister().
const SCOPE = new URL('./', self.location.href).href;
const FILES = 'rtk-files', META = 'rtk-meta';
const WAIT = 6000;
const HEX = /^[0-9a-f]{8}$/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));

// ---------- what is kept ----------
const metaKey = (name) => `${SCOPE}__offline/${name}`;
const putMeta = async (name, text) => (await caches.open(META)).put(metaKey(name), new Response(text));
const getMeta = async (name) => { const r = await (await caches.open(META)).match(metaKey(name)); return r ? r.text() : null; };
const fileKey = (path, hash) => `${SCOPE}${path}?v=${hash}`;

async function sha(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-1', buf));
  return [...d.subarray(0, 4)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Build lists: { build, bytes, files: { path: [hash, bytes] } }
const readList = async (slot) => { try { return JSON.parse(await getMeta(`list-${slot}`)); } catch (e) { return null; } };
let inUse = null; // the list of the page now running (promise)
const current = () => (inUse ||= (async () => readList(await getMeta('use') || 'latest'))());

// The page has come from the network: note it, and the list of its files.
async function learn(html) {
  const build = /<meta name="offline" content="offline\.json\?v=([0-9a-f]{8})"/.exec(html)?.[1];
  if (!build) return null;
  let list = await readList('latest');
  if (list?.build !== build) {
    const r = await fetch(`${SCOPE}offline.json?v=${build}`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`offline.json ${r.status}`);
    const buf = await r.arrayBuffer();
    if (await sha(buf) !== build) throw new Error('offline.json is of another build');
    list = { ...JSON.parse(new TextDecoder().decode(buf)), build };
    await putMeta('list-latest', JSON.stringify(list));
  }
  await putMeta('page-latest', html);
  if ((await readList('ready'))?.build === build) await putMeta('page-ready', html); // (index.html alone may have changed)
  await putMeta('use', 'latest');
  return list;
}

// Fetch one file of a list, check it, and keep it. A copy the browser or a server held too long is asked for once more.
async function keep(path, hash) {
  const files = await caches.open(FILES), key = fileKey(path, hash);
  if (await files.match(key)) return true;
  const url = /^(js|content|css)\//.test(path) ? key : SCOPE + path;
  for (const cache of ['default', 'reload']) {
    const r = await fetch(url, { cache });
    if (!r.ok) throw new Error(`${path} ${r.status}`);
    if (await store(files, key, hash, r)) return true;
  }
  throw new Error(`${path} is of another build`);
}
async function store(files, key, hash, r) {
  const type = r.headers.get('content-type') || 'application/octet-stream', buf = await r.arrayBuffer();
  if (await sha(buf) !== hash) return false;
  await files.put(key, new Response(buf, { headers: { 'content-type': type, 'content-length': String(buf.byteLength) } }));
  return true;
}
async function missing(list) {
  const have = new Set((await (await caches.open(FILES)).keys()).map((r) => r.url));
  return Object.entries(list.files).filter(([p, [h]]) => !have.has(fileKey(p, h))).map(([p, [h, n]]) => [p, h, n]);
}
// Everything of the latest build is here: it is the one to start without a connection, and older files can go.
async function finish() {
  const list = await readList('latest'), html = await getMeta('page-latest');
  if (!list || !html || (await missing(list)).length) return false;
  if ((await readList('ready'))?.build !== list.build) {
    await putMeta('page-ready', html);
    await putMeta('list-ready', JSON.stringify(list));
  }
  const files = await caches.open(FILES), wanted = new Set(Object.entries(list.files).map(([p, [h]]) => fileKey(p, h)));
  for (const r of await files.keys()) if (!wanted.has(r.url)) await files.delete(r);
  return true;
}

// ---------- requests ----------
self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const url = new URL(req.url), path = decodeURIComponent(url.href.slice(SCOPE.length).replace(/[?#].*$/, ''));
  if (path === 'sw.js' || path === 'offline.json' || path.startsWith('trailer/')) return;
  if (req.mode === 'navigate' && (path === '' || path === 'index.html')) ev.respondWith(page(ev));
  else ev.respondWith(file(ev, path, url.searchParams.get('v')));
});

async function page(ev) {
  const saved = await getMeta('page-ready') || await getMeta('page-latest');
  let r = null;
  try {
    const net = fetch(ev.request.url, { cache: 'no-cache', credentials: 'same-origin' });
    r = saved ? await Promise.race([net, new Promise((_, no) => { setTimeout(() => no(new Error('slow')), WAIT); })]) : await net;
  } catch (e) {
    if (!saved) throw e;
  }
  if (r && (r.ok || !saved || r.status < 500)) {
    if (!r.ok) return r;
    const html = await r.text(), headers = new Headers(r.headers);
    headers.delete('content-encoding'); headers.delete('content-length');
    // (the files the page asks for next wait for its list)
    inUse = learn(html).catch(() => null);
    ev.waitUntil(inUse);
    return new Response(html, { headers });
  }
  const slot = await getMeta('page-ready') ? 'ready' : 'latest';
  inUse = readList(slot);
  await putMeta('use', slot).catch(() => {});
  return new Response(await getMeta(`page-${slot}`), { headers: { 'content-type': 'text/html; charset=utf-8' } });
}

async function file(ev, path, v) {
  const req = ev.request, list = await current().catch(() => null);
  const hash = v && HEX.test(v) ? v : list?.files[path]?.[0];
  const files = await caches.open(FILES), key = hash && fileKey(path, hash);
  const hit = key && await files.match(key);
  if (hit) return part(req, hit);
  let r = null;
  try { r = await fetch(req); } catch (e) { /* no connection */ }
  if (r?.ok) {
    // (music arrives in pieces, status 206: only a whole file can be checked and kept)
    if (key && r.status === 200) ev.waitUntil(store(files, key, hash, r.clone()).catch(() => {}));
    return r;
  }
  // another build's copy is better than a hole in the page
  const other = await files.match(SCOPE + path, { ignoreSearch: true });
  return other ? part(req, other) : r || Response.error();
}

// Sound and film are asked for in ranges, and Safari plays them from nothing else.
async function part(req, r) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return r;
  const blob = await r.blob(), size = blob.size;
  const from = m[1] ? +m[1] : Math.max(0, size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  return new Response(blob.slice(from, to + 1), { status: 206, headers: {
    'content-type': r.headers.get('content-type'), 'content-length': String(to - from + 1),
    'content-range': `bytes ${from}-${to}/${size}`, 'accept-ranges': 'bytes' } });
}

// ---------- the page's questions (js/offline.js) ----------
const answers = {
  // what of the latest build is not here yet
  async status() {
    let list = await readList('latest');
    if (!list) { const r = await fetch(SCOPE, { cache: 'no-cache' }); list = r.ok ? await learn(await r.text()) : null; inUse = null; } // (the first visit began before this worker)
    if (!list) return null;
    const ready = await readList('ready');
    return { build: list.build, bytes: list.bytes, missing: await missing(list), ready: ready?.build === list.build, older: !!ready };
  },
  keep: ({ path, hash }) => keep(path, hash),
  finish,
  async remove() {
    await caches.delete(FILES);
    const m = await caches.open(META);
    for (const k of ['page-ready', 'list-ready']) await m.delete(metaKey(k));
    return true;
  },
};
self.addEventListener('message', (ev) => {
  const port = ev.ports[0], ask = answers[ev.data?.ask];
  if (!port || !ask) return;
  ev.waitUntil(ask(ev.data).then((value) => port.postMessage({ value }), (e) => port.postMessage({ error: e?.name === 'QuotaExceededError' ? 'space' : 'net', text: String(e?.message || e) })));
});
