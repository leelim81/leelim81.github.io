// Online play over the game's own relay (server/relay.mjs): a WebSocket, a line of JSON each way.
//
//   out  { i, op: 'hello', key }            who this device is: the relay answers with its uid
//        { i, op: 'up', v: { path: value } }   { i, op: 'get', p }   { i, op: 'gone', v }
//        { i, op: 'watch', s, p }   { i, op: 'feed', s, p, after }   { i, op: 'off', s }
//   in   { i, ok, v } or { i, err }         the answer to line i
//        { s, v }                           a watched place has a new value
//        { s, k, v }                        a list being fed has an entry
//
// When the line drops it is made again by itself, more slowly each time; what was being watched is taken up where it
// was, and what had not been answered is sent again (every write names its own place, so twice is the same as once).
const KEY = 'rtk.online.key';
const WAIT = [400, 800, 1500, 3000, 5000];

function myKey() {
  const make = () => [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, '0')).join('');
  try {
    let k = localStorage.getItem(KEY);
    if (!/^[0-9a-f]{48}$/.test(k || '')) { k = make(); localStorage.setItem(KEY, k); }
    return k;
  } catch (e) { return make(); } // (private mode: a new player each visit)
}

export function open(cfg) {
  const key = myKey(), subs = new Map(), asks = new Map(), links = new Set();
  let ws = null, n = 0, uid = null, skew = 0, tries = 0, shut = false, up = false, gone = null, timer = 0, beat = 0, heard = 0;
  const send = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
  const ask = (o) => new Promise((res, rej) => { const i = ++n; asks.set(i, { o: { i, ...o }, res, rej }); if (up) send({ i, ...o }); });
  const state = (on) => { if (up === on) return; up = on; for (const f of [...links]) f(on); };

  return new Promise((ready, fail) => {
    const giveUp = setTimeout(() => { if (!uid) { shut = true; try { ws?.close(); } catch (e) { /* never opened */ } fail(new Error('No answer from the online service.')); } }, 12000);
    const dial = () => {
      if (shut) return;
      let s;
      try { s = new WebSocket(cfg.relay); } catch (e) { clearTimeout(giveUp); shut = true; fail(e); return; }
      ws = s;
      s.onopen = () => { heard = performance.now(); s.send(JSON.stringify({ i: 0, op: 'hello', key })); };
      s.onmessage = (ev) => {
        if (s !== ws) return;
        heard = performance.now();
        let m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.i === 0) { // hello answered
          if (m.err) { shut = true; clearTimeout(giveUp); fail(new Error(m.err)); return; }
          uid = m.v.uid; skew = m.v.now - Date.now(); tries = 0;
          if (gone) send({ i: -1, op: 'gone', v: gone });
          for (const [id, S] of subs) send({ i: -1, op: S.feed ? 'feed' : 'watch', s: id, p: S.p, ...(S.last ? { after: S.last } : {}) });
          for (const a of asks.values()) send(a.o);
          clearTimeout(giveUp);
          state(true);
          ready(api);
          return;
        }
        if (m.i !== undefined) {
          const a = asks.get(m.i);
          if (!a) return;
          asks.delete(m.i);
          if (m.err) a.rej(new Error(m.err)); else a.res(m.v ?? null);
          return;
        }
        const S = subs.get(m.s);
        if (!S) return;
        if (S.feed) { if (S.last && !(m.k > S.last) ) return; S.last = m.k; S.fn(m.v, m.k); } else S.fn(m.v ?? null);
      };
      s.onclose = () => {
        if (s !== ws || shut) return;
        state(false);
        timer = setTimeout(dial, WAIT[Math.min(tries++, WAIT.length - 1)]);
      };
      s.onerror = () => {};
    };
    // a phone that slept wakes with a line that looks open and is dead: ask, and dial again when nothing answers
    const probe = () => {
      if (shut || !uid) return;
      if (ws?.readyState === 1) {
        const t = performance.now();
        send({ i: -1, op: 'ping' });
        setTimeout(() => { if (!shut && heard < t && ws?.readyState === 1) { const old = ws; ws = null; try { old.close(); } catch (e) { /* gone */ } state(false); clearTimeout(timer); dial(); } }, 4000);
      } else { clearTimeout(timer); if (ws?.readyState !== 0) dial(); }
    };
    const awake = () => { if (!document.hidden) probe(); };
    const online = () => probe();
    document.addEventListener('visibilitychange', awake);
    window.addEventListener('online', online);
    beat = setInterval(() => { if (up && performance.now() - heard > 15000) probe(); }, 5000);

    const sub = (p, fn, feed) => { const id = ++n; subs.set(id, { p, fn, feed, last: '' }); if (up) send({ i: -1, op: feed ? 'feed' : 'watch', s: id, p }); return () => { if (subs.delete(id) && up) send({ i: -1, op: 'off', s: id }); }; };
    const api = {
      driver: 'relay',
      get uid() { return uid; },
      now: () => Date.now() + skew,
      up: (v) => ask({ op: 'up', v }),
      get: (p) => ask({ op: 'get', p }),
      watch: (p, fn) => sub(p, fn, false),
      feed: (p, fn) => sub(p, fn, true),
      gone: (v) => { gone = v; return ask({ op: 'gone', v }); },
      link: (fn) => { links.add(fn); fn(up); return () => links.delete(fn); },
      close: () => { shut = true; clearTimeout(timer); clearInterval(beat); document.removeEventListener('visibilitychange', awake); window.removeEventListener('online', online); try { ws?.close(1000); } catch (e) { /* gone */ } subs.clear(); asks.clear(); links.clear(); },
      /** For tests: lose the line as a tunnel would. */
      drop: () => { try { ws?.close(); } catch (e) { /* gone */ } },
    };
    dial();
  });
}
