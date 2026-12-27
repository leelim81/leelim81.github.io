// Online Warlords on the screen: the way in (a user name, a new room or a code), the lobby, the talk box that stays
// from the lobby to the last week, and the line that says who is being waited for. The room itself is js/room.js, and
// the game played in it js/online.js.
import { Audio } from './audio.js';
import { el, esc, sealHTML } from './util.js';
import { asTyped, tr } from './lang.js';
import { portrait } from './portraits.js';
import { keysOn, keyName, screenKeys } from './keys.js';
import { netConfig, connect } from './net.js';
import { NAME_MAX, CHAT_MAX, CODE_LEN, cleanName, nameTrouble, readCode } from './netstate.js';
import { ROOM_MAX, myName, claimName, createRoom, joinRoom, lastRoom } from './room.js';
import { LORD_SEATS, LORD_WEEKS, LORD_CLOCKS, lordsRules, edgeTag, edgeLine } from './lords.js';
import { MAP_SIZES, sized, chooseMap } from './warmap.js';
import { Online } from './online.js';
import * as FULL from './data.js';
import { DEMO } from './edition.js';

const kbd = (code) => (keysOn() ? ` <kbd>${keyName(code)}</kbd>` : '');
const majors = () => Object.values(FULL.FACTIONS).filter((F) => F.major);
const rulerOf = (f) => FULL.GENERALS.find((g) => g.id === FULL.FACTIONS[f]?.ruler);
const seatStyle = (i) => `--fc:${LORD_SEATS[i].color};--fc2:${LORD_SEATS[i].color2}`;
const QUICK = ['Hello', 'One moment', 'Your move', 'Truce?', 'Well fought', 'Good game'];
const CFG = { weeks: 12, clock: 240, ai: 0, size: 'auto' };
const CFG_STORE = 'rtk.online.cfg';
const saved = () => { try { return { ...CFG, ...JSON.parse(localStorage.getItem(CFG_STORE) || '{}') }; } catch (e) { return { ...CFG }; } };

/** Is there a service to play online with? (js/netconfig.js) */
export const onlineOn = () => !DEMO && !!netConfig();
/** The address that brings a friend into the room. */
export function roomLink(code) {
  const u = new URL(location.href);
  if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) u.search = '';
  u.searchParams.set('room', code);
  u.hash = '';
  return u.href;
}
/** The room named in the address this page was opened at (taken out of the address as it is read), or ''. */
export function roomInvite() {
  try {
    const u = new URL(location.href), code = readCode(u.searchParams.get('room') || '');
    if (u.searchParams.has('room')) { u.searchParams.delete('room'); history.replaceState(null, '', u.href); }
    return code || '';
  } catch (e) { return ''; }
}

function show(app, node, keys) {
  app.clearLayer();
  app.mode = 'versus';
  app.layer.appendChild(node);
  screenKeys(node, keys || {});
  return node;
}

// ---- the talk box -------------------------------------------------------------------------------------------------
class Talk {
  constructor(room) {
    this.room = room; this.open = false; this.unread = 0; this.muted = new Set(); this.offs = [];
    const ui = document.getElementById('ui');
    this.btn = el('button', 'ochat-btn', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1.6 1.6 0 0 1 1.6 1.6v9.8A1.6 1.6 0 0 1 20 17h-8.4L6.6 21.2V17H4a1.6 1.6 0 0 1-1.6-1.6V5.6A1.6 1.6 0 0 1 4 4z"/></svg><i class="n" hidden></i>${kbd('KeyT')}`);
    this.btn.type = 'button';
    this.btn.setAttribute('aria-label', 'Chat');
    this.btn.title = 'Chat';
    this.peek = el('button', 'ochat-peek');
    this.peek.type = 'button';
    this.peek.hidden = true;
    this.box = el('section', 'ochat', `<header><b><span class="zh">語</span>Chat</b><button type="button" class="x" aria-label="Close the chat" title="Close the chat">×</button></header>
      <div class="ochat-list scroll" role="log" aria-live="polite"></div>
      <div class="ochat-quick scroll">${QUICK.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <form autocomplete="off"><input type="text" maxlength="${CHAT_MAX}" placeholder="Say something" aria-label="Say something" enterkeyhint="send"><button class="btn" type="submit">Send</button></form>`);
    this.list = this.box.querySelector('.ochat-list');
    this.input = this.box.querySelector('input');
    ui.append(this.btn, this.peek, this.box);
    this.btn.addEventListener('click', () => { Audio.sfx('click'); this.toggle(!this.open); });
    this.peek.addEventListener('click', () => this.toggle(true));
    this.box.querySelector('.x').addEventListener('click', () => { Audio.sfx('click'); this.toggle(false); });
    this.box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); this.say(this.input.value); });
    this.box.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => this.say(b.dataset.q)));
    // (what is typed is not a shortcut of the game's, and a drag over the words does not turn the map)
    for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'wheel', 'touchstart', 'touchmove']) this.box.addEventListener(ev, (e) => {
      if (ev === 'keydown' && e.key === 'Escape') { this.input.blur(); if (!this.docked) this.toggle(false); }
      e.stopPropagation();
    }, { passive: true });
    const key = (e) => {
      if (e.code !== 'KeyT' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || '')) return;
      e.preventDefault(); e.stopPropagation();
      if (this.docked) this.input.focus(); else this.toggle(!this.open);
    };
    addEventListener('keydown', key, true);
    this.offs.push(() => removeEventListener('keydown', key, true));
    // a phone's keyboard takes half the screen: the box keeps to what is left
    const vv = globalThis.visualViewport;
    if (vv) { const fit = () => this.box.style.setProperty('--vvh', `${Math.round(vv.height)}px`); fit(); vv.addEventListener('resize', fit); this.offs.push(() => vv.removeEventListener('resize', fit)); }
    for (const m of room.chat) this.line(m, true);
    this.offs.push(room.on('chat', (m) => this.line(m, m.at < room.cameAt)), room.on('who', (now, was) => this.whoLines(now, was)));
    this.mount(null);
  }
  /** Set the box into a screen (the lobby's column), or let it float over the game again. */
  mount(parent) {
    this.docked = !!parent;
    this.box.classList.toggle('dock', this.docked);
    (parent || document.getElementById('ui')).appendChild(this.box);
    this.btn.hidden = this.docked;
    this.toggle(this.docked, true);
  }
  toggle(on, quiet = false) {
    this.open = on;
    this.box.hidden = !on;
    this.btn.classList.toggle('on', on);
    if (!on) { if (!quiet) this.input.blur(); return; }
    this.unread = 0; this.count();
    this.peek.hidden = true;
    this.list.scrollTop = this.list.scrollHeight;
    if (!quiet && keysOn()) this.input.focus(); // (on a phone the keyboard waits for a tap: it would cover the game)
  }
  count() { const n = this.btn.querySelector('.n'); n.hidden = !this.unread; n.textContent = this.unread > 9 ? '9+' : String(this.unread); }
  async say(t) {
    if (!t.trim()) return;
    try { if (await this.room.say(t)) { this.input.value = ''; Audio.sfx('click'); } } catch (e) { this.note('That was not sent. Check your connection.'); }
  }
  seat(u) { const i = this.room.meta?.seats?.length ? this.room.meta.seats.findIndex((s) => s.u === u) : this.room.people().findIndex((p) => p.u === u); return i < 0 ? 0 : i; }
  // a quick phrase is shown in the reader's language, anything else as it was typed
  words(node, t) { if (QUICK.includes(t)) node.textContent = t; else asTyped(node, t); return node; }
  line(m, old = false) {
    if (this.muted.has(m.u)) return;
    const mine = m.u === this.room.me, row = el('p', `ochat-m${mine ? ' me' : ''}`);
    const n = el(mine ? 'b' : 'button', 'who');
    n.setAttribute('style', seatStyle(this.seat(m.u)));
    asTyped(n, m.n);
    if (!mine) { n.type = 'button'; n.title = 'Mute this player'; n.addEventListener('click', () => this.mute(m.u, m.n)); }
    row.append(n, this.words(el('span'), m.t));
    this.push(row);
    if (old || mine || this.open) return;
    this.unread++; this.count();
    Audio.sfx('select');
    this.peek.replaceChildren(asTyped(el('b'), m.n), this.words(el('span'), m.t));
    this.peek.hidden = false;
    clearTimeout(this.peekT);
    this.peekT = setTimeout(() => { this.peek.hidden = true; }, 6000);
  }
  note(t) { this.push(el('p', 'ochat-m sys', esc(t))); }
  push(row) {
    const L = this.list, end = L.scrollHeight - L.scrollTop - L.clientHeight < 40;
    L.appendChild(row);
    while (L.children.length > 80) L.firstChild.remove();
    if (end || row.classList.contains('me')) L.scrollTop = L.scrollHeight;
  }
  mute(u, name) {
    if (this.muted.delete(u)) this.note(`You hear ${name} again.`);
    else { this.muted.add(u); this.note(`${name} is muted. Press their name to hear them again.`); }
  }
  whoLines(now, was) {
    for (const [u, w] of Object.entries(now)) {
      if (u === this.room.me) continue;
      const b = was?.[u];
      if (!b) this.note(`${w.name} has joined.`);
      else if (w.left && !b.left) this.note(`${w.name} has left.`);
      else if (w.on && !b.on) this.note(`${w.name} is back.`);
      else if (!w.on && b.on && !w.left) this.note(`${w.name} has lost the connection.`);
    }
    for (const [u, w] of Object.entries(was || {})) if (!now[u] && u !== this.room.me) this.note(`${w.name} has left.`);
  }
  end() { for (const f of this.offs) f(); clearTimeout(this.peekT); this.btn.remove(); this.peek.remove(); this.box.remove(); }
}

// ---- everything online that is on the screen -------------------------------------------------------------------------
const UI = {
  app: null, home: null, room: null, talk: null, game: null, offs: [], stripNode: null, stripWas: '',

  // the line at the foot of the screen (js/online.js strip): `html`, or null to take it away
  strip(html, buttons = [], warn = false) {
    const was = html === null ? '' : `${warn}|${html}|${buttons.map((b) => b.label).join('|')}`;
    if (was === this.stripWas) return;
    this.stripWas = was;
    this.stripNode?.remove(); this.stripNode = null;
    if (html === null) return;
    const n = el('div', `ostrip${warn ? ' warn' : ''}`, `<span>${html}</span>${buttons.map((b, i) => `<button class="btn" data-i="${i}">${b.label}</button>`).join('')}`);
    n.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { Audio.sfx('confirm'); buttons[+b.dataset.i].fn(); }));
    document.getElementById('ui').appendChild(n);
    this.stripNode = n;
  },
  unlisten() { for (const f of this.offs.splice(0)) f(); },
  /** Nothing online is on the screen any more. */
  end() { this.unlisten(); this.strip(null); this.talk?.end(); this.talk = null; this.game = null; this.room = null; },
  told(why) {
    const t = { ended: ['The room is closed', 'The host has closed the room.'], out: ['You are out of the room', 'The host has taken you out of the room.'], tab: ['Open in another tab', 'This room is open in another tab of this browser. Play there, or close it and come back in here.'] }[why] || ['The room is closed', 'The connection to the room was lost.'];
    this.app.ask(t[0], `<p>${t[1]}</p>`, [{ label: 'Close', v: 1, cls: 'primary' }]);
  },
  /** Come into `room`: its lobby, or the game being played in it. */
  enter(room) {
    if (this.room !== room) { this.end(); this.room = room; this.talk = new Talk(room); }
    if (room.meta.phase === 'play' && room.meta.seats?.some((s) => s.u === room.me)) this.follow(room);
    else this.lobby(room);
  },
  follow(room) {
    this.unlisten();
    room.inLobby = false;
    screenKeys(null);
    this.talk.mount(null);
    const app = this.app;
    app.clearLayer();
    app.layer.appendChild(el('div', 'vsetup oload', '<p><span class="zh">群雄</span>Taking up the game</p>'));
    this.game = new Online(app, room, this);
    this.game.start();
  },

  lobby(room) {
    const app = this.app;
    this.unlisten();
    this.strip(null);
    this.game = null;
    app.abandon();
    app.map.cinematic = true;
    if (room.shut) { this.end(); app.title(); return; }
    room.inLobby = true;
    const m = el('div', 'vsetup vdraft vlords vlobby', `
      <div class="vsu-top">
        <button class="btn ghost back">Leave${kbd('Escape')}</button>
        <h1><span class="zh">群雄</span>Warlords online</h1>
        <div class="olb-code"><small>Room code</small><b class="olb-c"></b><button class="btn ghost" data-a="copy">Copy link</button>${navigator.share ? '<button class="btn ghost" data-a="share">Share</button>' : ''}</div>
      </div>
      <div class="olb-body">
        <div class="olb-who"></div>
        <div class="olb-mid">
          <p class="vlo-how"></p>
          <div class="vsu-grid"></div>
          <div class="vlo-len">
            <span class="vlo-opt"><b>Computer lords</b><div class="seg" role="group" aria-label="Computer lords">${[0, 1, 2, 3].map((k) => `<button data-n="${k}">${k}</button>`).join('')}</div></span>
            <span class="vlo-opt"><b>Map</b><div class="seg"><button class="vlo-map" data-map></button></div></span>
            <span class="vlo-opt"><b>Weeks</b><div class="seg" role="group" aria-label="Length">${LORD_WEEKS.map((w) => `<button data-w="${w}" aria-label="${w ? `${w} weeks` : 'No limit'}">${w || 'No limit'}</button>`).join('')}</div></span>
            <span class="vlo-opt"><b>Council timer</b><div class="seg" role="group" aria-label="Council timer">${LORD_CLOCKS.map((c) => `<button data-c="${c}" aria-label="${c ? `${c / 60} minutes for each council` : 'No timer'}">${c ? `${c / 60} min` : 'Off'}</button>`).join('')}</div></span>
          </div>
          <div class="olb-steps">${[['n', 'Computer lords'], ['w', 'Weeks'], ['c', 'Council timer']].map(([k, t]) => `<button type="button" data-step="${k}"><small>${t}</small><b></b></button>`).join('')}<button type="button" class="vlo-map" data-map><small>Map</small><b></b></button></div>
          <div class="vsu-foot"><span class="vsu-rules"></span><button class="btn primary vsu-go"><span class="zh">戰</span> Begin${kbd('Enter')}</button></div>
        </div>
        <div class="olb-chat"></div>
      </div>`);
    asTyped(m.querySelector('.olb-c'), room.code);
    const grid = m.querySelector('.vsu-grid'), go = m.querySelector('.vsu-go'), whoBox = m.querySelector('.olb-who');
    grid.innerHTML = majors().map((F) => {
      const g = rulerOf(F.id);
      return `<button class="ocard vsu-card vlo-card" data-f="${F.id}" style="--fc:${F.color};background-image:url(${portrait(g, F)})" aria-label="${esc(g.name)}, ${esc(F.name)}">${sealHTML(F.zh, F.color)}<span class="tag"></span><span class="nm"><i class="zh">${esc(g.zh || '')}</i>${esc(g.name)}${edgeTag(F.id)}</span></button>`;
    }).join('');
    // who has which lord: of two who chose the same, the one who came first has him
    const table = () => {
      const held = new Set();
      return room.people().filter((p) => !p.left).slice(0, ROOM_MAX).map((p) => { const fac = FULL.FACTIONS[p.fac]?.major && !held.has(p.fac) ? p.fac : null; if (fac) held.add(fac); return { ...p, fac }; });
    };
    const cfg = () => {
      const c = room.meta?.cfg || {}, n = table().length;
      const ai = Math.max(n < 2 ? 1 : 0, Math.min(ROOM_MAX - n, c.ai | 0));
      return { weeks: LORD_WEEKS.includes(c.weeks) ? c.weeks : CFG.weeks, clock: LORD_CLOCKS.includes(c.clock) ? c.clock : CFG.clock, ai, size: MAP_SIZES.includes(c.size) ? c.size : CFG.size };
    };
    let told = '', look = null;
    const draw = () => {
      if (!m.isConnected || room.shut) return;
      const T = table(), c = cfg(), host = room.iHost, n = T.length + c.ai, mine = T.find((p) => p.u === room.me), open = room.meta?.phase === 'lobby';
      whoBox.innerHTML = T.map((p, i) => {
        const g = p.fac && rulerOf(p.fac), F = p.fac && FULL.FACTIONS[p.fac];
        const state = !p.on ? 'Connection lost' : p.away ? 'Away' : p.fac ? (p.u === room.host ? 'Host' : 'Ready') : 'Choosing a lord';
        return `<div class="olb-p${p.fac ? '' : ' none'}${p.on && !p.away ? '' : ' off'}${p.u === room.me ? ' me' : ''}" style="${seatStyle(i)}">
          <span class="por"${g ? ` style="background-image:url(${portrait(g, F)})"` : ''}>${g ? '' : '<i class="zh">？</i>'}</span>
          <span class="tx"><b data-name="${i}"></b><small>${g ? `<span class="zh">${esc(g.zh || '')}</span>${esc(g.name)}` : ''}</small><em>${state}</em></span>
          ${host && p.u !== room.me ? `<button class="kick" data-k="${esc(p.u)}" aria-label="Take this player out of the room" title="Take this player out of the room">×</button>` : ''}</div>`;
      }).join('') + Array.from({ length: ROOM_MAX - T.length }, (_, i) => (i < c.ai
        ? `<div class="olb-p cpu"><span class="por"><i class="zh">策</i></span><span class="tx"><b>Computer</b><em>A lord drawn by lot</em></span></div>`
        : '<div class="olb-p free"><span class="tx"><em>Open seat</em></span></div>')).join('');
      whoBox.querySelectorAll('[data-name]').forEach((b) => { const p = T[+b.dataset.name]; asTyped(b, p.name); });
      whoBox.querySelectorAll('.kick').forEach((b) => b.addEventListener('click', async () => {
        const p = T.find((x) => x.u === b.dataset.k);
        if (p && await app.ask('Take this player out?', `<p><b>${esc(p.name)}</b> will not be able to come back into this room.</p>`, [{ label: 'Take them out', v: true, cls: 'ghost' }, { label: 'Keep them', v: false, cls: 'primary' }])) room.kick(p.u).catch(() => {});
      }));
      grid.querySelectorAll('.vsu-card').forEach((b) => {
        const s = T.findIndex((p) => p.fac === b.dataset.f);
        for (let i = 0; i < ROOM_MAX; i++) b.classList.toggle(`p${i + 1}`, s === i);
        b.disabled = !open || (s >= 0 && T[s] !== mine);
        b.setAttribute('aria-pressed', String(s >= 0 && T[s] === mine));
        asTyped(b.querySelector('.tag'), s < 0 ? '' : T[s].name);
      });
      const on = (q, v) => m.querySelectorAll(`[data-${q}]`).forEach((b) => { const x = +b.dataset[q] === v; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); b.disabled = !host || (q === 'n' && (+b.dataset.n > ROOM_MAX - T.length || +b.dataset.n + T.length < 2)); });
      on('n', c.ai); on('w', c.weeks); on('c', c.clock);
      // (a phone has one button for each of them, which steps through the same choices)
      for (const [k, v] of [['n', c.ai], ['w', c.weeks], ['c', c.clock]]) {
        const b = m.querySelector(`[data-step=${k}]`), t = m.querySelector(`[data-${k}="${v}"]`).textContent;
        b.disabled = !host;
        if (b._t !== t) { b._t = t; b.querySelector('b').textContent = t; }
      }
      const wait = T.filter((p) => !p.fac), facs = T.map((p) => p.fac).filter(Boolean), { towns } = sized({ lords: facs, n, size: c.size });
      m.querySelectorAll('.vlo-map').forEach((b) => {
        b.disabled = !host;
        const x = b.querySelector('b') || b, t = `${towns} towns`;
        if (b._t !== t) { b._t = t; x.textContent = t; b.setAttribute('aria-label', `The map: ${towns} towns. Press to choose its size.`); }
      });
      go.hidden = !host;
      go.disabled = !open || !!wait.length || n < 2 || !room.linked;
      const how = m.querySelector('.vlo-how'), words1 = !mine?.fac ? 'Choose your lord.' : T.length < 2 ? 'Send the link or the room code to your friends. They join from any phone or computer.' : 'All give their orders at the same time each week. When two players\' armies meet, both fight it out live.';
      const seen1 = look || mine?.fac, now1 = `${seen1}|${words1}`; // (the lord chosen, or the one under the mouse: what they are better at)
      if (how._t !== now1) { how._t = now1; how.classList.toggle('edges', !!seen1); how.innerHTML = `${seen1 ? `<span>${edgeLine(seen1)}</span> ` : ''}<span>${esc(words1)}</span>`; }
      const line = !room.linked ? 'The connection was lost. Trying to get it back.' : !open ? 'Waiting for the host to open the next game.' : wait.length ? `Waiting for ${wait.length === 1 ? wait[0].name : `${wait.length} players`} to choose a lord.` : !host ? `Waiting for ${room.who[room.host]?.name || 'the host'} to begin.`
        : `${lordsRules(n, c.weeks, T.length)} The map holds ${towns} towns.`;
      if (line !== told) { told = line; m.querySelector('.vsu-rules').textContent = line; }
      m.classList.toggle('host', host);
    };
    const set = (o) => { if (!room.iHost) return; const c = { ...cfg(), ...o }; try { localStorage.setItem(CFG_STORE, JSON.stringify(c)); } catch (e) { /* private mode */ } Audio.sfx('click'); room.up({ 'meta/cfg': c }).catch(() => {}); };
    grid.querySelectorAll('.vsu-card').forEach((b) => b.addEventListener('click', () => { Audio.sfx('confirm'); room.up({ [`who/${room.me}/fac`]: b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.f }).catch(() => {}); }));
    grid.querySelectorAll('.vsu-card').forEach((b) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { look = b.dataset.f; draw(); } }); b.addEventListener('pointerleave', () => { if (look) { look = null; draw(); } }); });
    m.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => set({ ai: +b.dataset.n })));
    m.querySelectorAll('.vlo-map').forEach((b) => b.addEventListener('click', () => {
      const T = table(), c = cfg();
      chooseMap(app, { lords: T.map((p) => p.fac).filter(Boolean), n: T.length + c.ai, size: c.size, lot: c.ai > 0, pick: (size) => set({ size }) });
    }));
    m.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => set({ weeks: +b.dataset.w })));
    m.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => set({ clock: +b.dataset.c })));
    m.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const all = [...m.querySelectorAll(`[data-${b.dataset.step}]:not(:disabled)`)], i = all.findIndex((x) => x.classList.contains('on'));
      all[(i + 1) % all.length]?.click();
    }));
    const link = roomLink(room.code);
    m.querySelector('[data-a=copy]').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(link); Audio.sfx('confirm'); b.textContent = 'Copied'; setTimeout(() => { if (b.isConnected) b.textContent = 'Copy link'; }, 1800); } catch (err) {
        app.modal('<h2>The link to your room</h2><input class="olb-link" readonly><p>Hold the link to copy it.</p>', '', { dismiss: true }).querySelector('input').value = link;
      }
    });
    m.querySelector('[data-a=share]')?.addEventListener('click', () => navigator.share({ title: tr('Three Kingdoms Force'), text: tr(`Join my game of Warlords. Room code: ${room.code}`), url: link }).catch(() => {}));
    const leave = async () => {
      Audio.sfx('cancel');
      if (room.people().length > 1 && !(await app.ask('Leave the room?', '<p>You can come back with the same code while the room is open.</p>', [{ label: 'Leave', v: true, cls: 'ghost' }, { label: 'Stay', v: false, cls: 'primary' }]))) return;
      this.end();
      this.home?.();
      room.leave();
    };
    const begin = () => {
      if (go.hidden || go.disabled) return;
      const T = table(), c = cfg(), facs = T.map((p) => p.fac), free = majors().map((F) => F.id).filter((f) => !facs.includes(f));
      const rivals = Array.from({ length: c.ai }, () => free.splice(Math.floor(Math.random() * free.length), 1)[0]);
      Audio.sfx('confirm');
      const seats = T.map((p) => ({ u: p.u, name: p.name, fac: p.fac }));
      room.up({ snap: null, pub: null, in: null, ord: null, bt: null, 'meta/seats': seats, 'meta/facs': [...facs, ...rivals], 'meta/game': (room.meta.game | 0) + 1, 'meta/phase': 'play', ...Object.fromEntries(T.map((p) => [`who/${p.u}/ready`, false])) }).then(() => {
        if (this.room !== room || room.shut) return;
        this.unlisten();
        room.inLobby = false;
        screenKeys(null);
        this.talk.mount(null);
        this.game = new Online(app, room, this);
        this.game.start({ facs, weeks: c.weeks, clock: c.clock, rivals, size: c.size });
      }).catch((e) => app.toast(words(e)));
    };
    m.querySelector('.back').addEventListener('click', leave);
    go.addEventListener('click', begin);
    show(app, m, { Escape: leave, Enter: begin, NumpadEnter: begin });
    this.talk.mount(m.querySelector('.olb-chat'));
    this.offs.push(
      room.on('who', draw), room.on('link', draw),
      room.on('meta', (meta) => { if (meta.phase === 'play' && !room.iHost && meta.seats?.some((s) => s.u === room.me)) this.follow(room); else draw(); }),
      room.on('host', (mineNow) => { if (mineNow) reopen(); draw(); }),
      room.on('closed', (why) => { this.end(); app.title(); this.told(why); }),
    );
    // the host opens the lobby again after a game
    const reopen = () => { if (room.iHost && room.meta.phase === 'over') room.up({ 'meta/phase': 'lobby', 'meta/seats': null, snap: null, pub: null, ord: null, bt: null, in: null }).catch(() => {}); };
    reopen();
    draw();
    if (room.meta.phase === 'play' && !room.iHost && room.meta.seats?.some((s) => s.u === room.me)) this.follow(room);
  },
};
// what went wrong, in words for the player
function words(e) {
  const t = String(e?.message || '');
  if (/^(Someone already|No room has|Your game and|That game has|That room is|The host has)/.test(t)) return t;
  console.warn('online', e);
  return 'The online service did not answer. Check your connection, then try again.';
}

/** The way in: a user name, then a room of one's own or a friend's. `code`: the room an invitation names. */
export function onlineScreen(app, back, code = '') {
  UI.app = app;
  UI.home = () => onlineScreen(app, back);
  const name = myName();
  const m = el('div', 'vsetup vonline', `
    <div class="vsu-top">
      <button class="btn ghost back">Back${kbd('Escape')}</button>
      <h1><span class="zh">群雄</span>Warlords online</h1>
      <span class="vsu-end"></span>
    </div>
    <div class="oin scroll">
      <p class="oin-again" hidden></p>
      <label class="oin-name"><b>Your user name</b><input type="text" maxlength="${NAME_MAX}" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Your user name"><small>The other players see this name.</small></label>
      <div class="oin-row">
        <section class="oin-card"><h2><span class="zh">開</span>Create a room</h2><p>You are the host. You get a room code and a link to send to up to three friends.</p><button class="btn primary" data-a="new">Create a room</button></section>
        <section class="oin-card"><h2><span class="zh">入</span>Join a room</h2><p>Enter the room code a friend sent you.</p><form class="oin-code" autocomplete="off"><input type="text" maxlength="${CODE_LEN + 3}" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="Room code" aria-label="Room code"><button class="btn primary" type="submit" data-a="join">Join</button></form></section>
      </div>
      <p class="oin-say" role="status"></p>
    </div>`);
  const nameIn = m.querySelector('.oin-name input'), codeIn = m.querySelector('.oin-code input'), say = m.querySelector('.oin-say');
  nameIn.value = name; codeIn.value = code;
  let busy = false;
  const tell = (t, bad = false) => { say.textContent = t; say.classList.toggle('bad', bad); };
  const act = async (how) => {
    if (busy) return;
    const n = cleanName(nameIn.value), bad = nameTrouble(nameIn.value), c = readCode(codeIn.value);
    if (bad) { tell(bad, true); nameIn.focus(); Audio.sfx('cancel'); return; }
    if (how === 'join' && !c) { tell(`A room code has ${CODE_LEN} letters and digits.`, true); codeIn.focus(); Audio.sfx('cancel'); return; }
    busy = true; m.classList.add('busy'); Audio.sfx('confirm');
    tell(how === 'new' ? 'Creating your room.' : 'Joining the room.');
    try {
      await claimName(n);
      const room = how === 'new' ? await createRoom(n, saved()) : await joinRoom(c, n);
      if (!m.isConnected) { room.leave(); return; }
      UI.enter(room);
    } catch (e) {
      if (!m.isConnected) return;
      tell(words(e), true);
      Audio.sfx('cancel');
    } finally { busy = false; m.classList.remove('busy'); }
  };
  const leave = () => { Audio.sfx('cancel'); back(); };
  m.querySelector('.back').addEventListener('click', leave);
  m.querySelector('[data-a=new]').addEventListener('click', () => act('new'));
  m.querySelector('.oin-code').addEventListener('submit', (e) => { e.preventDefault(); act('join'); });
  nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { nameIn.blur(); if (readCode(codeIn.value)) act('join'); } });
  codeIn.addEventListener('input', () => { codeIn.value = codeIn.value.toUpperCase(); });
  show(app, m, { Escape: leave });
  if (code) { if (name) act('join'); else { tell(`You are invited to room ${code}. Choose a user name, then press Join.`); nameIn.focus(); } return; }
  // the room this device was in, when it is still there
  connect().then(lastRoom).then((r) => {
    const p = m.querySelector('.oin-again');
    if (!r || !m.isConnected || busy) return;
    p.innerHTML = `<span>${r.phase === 'play' ? 'Your game is still going on.' : 'Your room is still open.'}</span><button class="btn primary">Return to room ${esc(r.code)}</button>`;
    p.hidden = false;
    p.querySelector('button').addEventListener('click', () => { codeIn.value = r.code; act('join'); });
  }).catch((e) => { if (m.isConnected && !busy) tell(words(e), true); });
}
