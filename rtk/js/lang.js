// The languages of the game: English, and Chinese in simplified and traditional characters.
//
// The game is written in English, and everything it saves stays in English. In Chinese, each piece of text is
// translated at the door where it enters the page (innerHTML, textContent, a title, a label …), so no other module
// has to know: they go on writing English. In English the doors are untouched. The book (content/zh) is written in
// traditional characters; simplified ones are made from it here. js/langcore.js does the cutting and the looking up,
// and `node tools/lang.mjs check` says what the book lacks.
import { Book, eachUnit, unitText, converter, isHan, isLatin } from './langcore.js';

export const LANGS = [['en', 'English'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文']];
const KEY = 'rtk.lang';
const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
// What the player chose, or else what the device speaks.
export function startLang() {
  const s = stored();
  if (LANGS.some(([k]) => k === s)) return s;
  const n = (globalThis.navigator?.languages?.[0] || globalThis.navigator?.language || 'en').toLowerCase();
  return !n.startsWith('zh') ? 'en' : /hant|tw|hk|mo/.test(n) ? 'zh-Hant' : 'zh-Hans';
}
let lang = 'en', book = null, simp = null, chapter = null;
export const currentLang = () => lang;
export const isChinese = () => lang !== 'en';
// (一騎討 is the Japanese name of a duel, an ornament in the English game; mainland print has quotation marks of its own)
const MARKS = { '「': '“', '」': '”', '『': '‘', '』': '’' };
const native = (s) => (s.includes('一騎討') ? s.replaceAll('一騎討', '單挑') : s);
// Taiwan writes the aspect particle as 著 (看著). The book keeps 着 so Simplified conversion is unchanged:
// 著 is not in the T2S table, and would otherwise leak into Simplified. Apply 著 only on the Traditional path.
const hant = (s) => (s.includes('着') ? s.replaceAll('着', '著') : s);
const fit = (s) => { const t = native(s); return simp ? simp(t).replace(/[「」『』]/g, (c) => MARKS[c]) : hant(t); };

// One string of the game in the language of the player. `html`: it may hold markup.
const seen = new Map();
export function tr(s, html = false) {
  if (lang === 'en' || typeof s !== 'string' || !s) return s;
  if (!isLatin(s)) return fit(s);
  const at = html ? '\u0001' + s : s;
  let v = seen.get(at);
  if (v !== undefined) return v;
  v = fit(html ? markup(s) : unitText(s, (k) => book.find(k), false));
  if (seen.size > 4000) seen.clear();
  seen.set(at, v);
  return v;
}
// In much of the game a Chinese ornament stands beside the English word (設定 Settings). Once both say the same, one of
// them goes: `was` is what the piece before said, and whether it had been English.
function markup(s) {
  let was = '', wasLatin = false;
  return eachUnit(s, (k, tags, whole, attr) => {
    const v = book.find(k, whole);
    if (attr || v == null) { if (!attr && !whole) was = ''; return v; }
    const latin = isLatin(k), twin = !whole && latin !== wasLatin && was && same(v, was);
    // (or it opens with the same word, and says more: 回馬槍, then RETURNING SPEAR! · 2-HIT COMBO)
    const w = was.trim(), opens = !twin && !whole && latin && !wasLatin && isHan(w) && v.startsWith(w) && (w.length > 1 ? /^[\s！!，·：（(]/ : /^，/).test(v.slice(w.length)); // (one character alone may be a badge: 吳 is a town only where a comma follows, 吳，進攻？)
    was = v; wasLatin = latin;
    return twin ? '' : opens ? v.slice(w.length).replace(/^[\s！!，·：]+/, ' ') : v;
  });
}
const bare = (s) => native(s).replace(/[\s，。！？：；、·.,:!?]/g, '');
const same = (a, b) => bare(a) === bare(b) && isHan(a);

// ───────── the doors ─────────
let undo = [];
const ATTRS = new Set(['title', 'aria-label', 'placeholder', 'alt', 'data-tip']);
function doors() {
  if (undo.length || typeof Element === 'undefined') return;
  const set = (proto, name, wrap) => {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (!d?.set) return;
    Object.defineProperty(proto, name, { ...d, set(v) { wrap.call(this, v, d); } });
    undo.push(() => Object.defineProperty(proto, name, d));
  };
  const call = (proto, name, wrap) => {
    const f = proto?.[name];
    if (typeof f !== 'function') return;
    proto[name] = function (...a) { return f.apply(this, wrap.call(this, a)); };
    undo.push(() => { proto[name] = f; });
  };
  const quiet = (el) => el.nodeName === 'STYLE' || el.nodeName === 'SCRIPT';
  set(Element.prototype, 'innerHTML', function (v, d) { d.set.call(this, typeof v === 'string' && !quiet(this) ? tr(v, true) : v); });
  set(Element.prototype, 'outerHTML', function (v, d) { d.set.call(this, typeof v === 'string' ? tr(v, true) : v); }); // (a badge or a button's odds put in the place of the last)
  set(Node.prototype, 'textContent', function (v, d) {
    if (typeof v !== 'string' && typeof v !== 'number') { d.set.call(this, v); return; }
    if (quiet(this)) { d.set.call(this, v); return; }
    const raw = String(v);
    let out = tr(raw);
    if (this.nodeType === 1) {
      const only = this.firstChild;
      if (only && only === this.lastChild && only.nodeType === 3 && only.data === out) return; // (a line of the HUD set again every frame)
      if (out !== raw && out && isLatin(raw)) { const p = this.previousElementSibling; if (p && p.classList.contains('zh') && same(out, p.textContent)) out = ''; }
    }
    d.set.call(this, out);
  });
  for (const n of ['data', 'nodeValue']) set(n === 'data' ? CharacterData.prototype : Node.prototype, n, function (v, d) { d.set.call(this, typeof v === 'string' ? tr(v) : v); });
  set(HTMLElement.prototype, 'title', function (v, d) { d.set.call(this, tr(v)); });
  call(Element.prototype, 'setAttribute', (a) => (ATTRS.has(a[0]) && typeof a[1] === 'string' ? [a[0], tr(a[1])] : a));
  call(Element.prototype, 'insertAdjacentHTML', (a) => [a[0], tr(a[1], true)]);
  call(Document.prototype, 'createTextNode', (a) => [tr(String(a[0]))]);
  for (const n of ['append', 'prepend', 'before', 'after', 'replaceWith', 'replaceChildren']) call(Element.prototype, n, (a) => a.map((x) => (typeof x === 'string' ? tr(x) : x)));
  // (words brushed onto a canvas, such as a banner or the cry of a special move: the brush of the language first)
  if (typeof CanvasRenderingContext2D !== 'undefined') set(CanvasRenderingContext2D.prototype, 'font', function (v, d) { d.set.call(this, typeof v === 'string' ? v.replace(/(["'])Ma Shan Zheng\1/, lang === 'zh-Hans' ? '"Brush Hans", $&' : lang === 'zh-Hant' ? '"Brush Hant", "Brush Hant More", $&' : '$&').replace(/(["'])Noto Serif TC\1/, lang === 'zh-Hans' ? '"Song Hans", $&' : '$&, "Song Hant"') : v); });
  if (typeof CanvasRenderingContext2D !== 'undefined') for (const n of ['fillText', 'strokeText', 'measureText']) call(CanvasRenderingContext2D.prototype, n, (a) => [typeof a[0] === 'string' ? tr(a[0]) : a[0], ...a.slice(1)]);
}

// ───────── turning it on and off ─────────
let loading = null;
const load = () => (loading ||= import('../content/zh/index.js').then((m) => {
  const b = new Book();
  for (const id in m.BOOKS) b.add(id, m.BOOKS[id]);
  b.missing = (s, from) => { if (missed.size < 3000) missed.set(s, from && from !== s ? from : ''); };
  b.t2s = converter(...m.T2S);
  return b;
}).catch((e) => { loading = null; throw e; }));
const missed = new Map(); // what the book did not know, for the tests
// A line that is written in both languages already (js/voices.js): the book learns it as it is said, with the names in
// its holes put into Chinese.
const said = new Map();
const learn = (en, zh, holes) => book.teach(en, zh.replace(/\{(\w+)\}/g, (_, h) => (holes?.[h] ? book.find(holes[h]) ?? holes[h] : '')));
export function spoke(en, zh, holes) {
  if (!zh) return;
  said.delete(en); said.set(en, [zh, holes]);
  if (said.size > 400) said.delete(said.keys().next().value);
  if (book) { learn(en, zh, holes); seen.delete(en); }
}
// The faces Chinese is set in are fetched only when they are needed, and before the first words are shown.
const FACES = { 'zh-Hans': ['600 20px "Song Hans"', '500 16px "Hei Hans"', '30px "Brush Hans"'], 'zh-Hant': ['600 20px "Song Hant"', '500 16px "Hei Hant"', '30px "Brush Hant"', '30px "Brush Hant More"'] };
export async function setLang(to, { keep = true } = {}) {
  if (!LANGS.some(([k]) => k === to)) to = 'en';
  if (to !== 'en') {
    book = await load();
    const f = globalThis.document?.fonts;
    if (f?.load) await Promise.race([Promise.all(FACES[to].map((x) => f.load(x, '三国三國'))).catch(() => {}), new Promise((r) => setTimeout(r, 6000))]);
    book.use(chapter);
    book.keep(own);
    for (const [en, [zh, holes]] of said) learn(en, zh, holes);
  }
  lang = to;
  simp = to === 'zh-Hans' ? book.t2s : null;
  seen.clear();
  if (to === 'en') { for (const f of undo.reverse()) f(); undo = []; } else doors();
  if (globalThis.document) { document.documentElement.lang = to; document.title = to === 'en' ? 'Three Kingdoms Force' : tr('Three Kingdoms Force'); }
  if (keep) try { localStorage.setItem(KEY, to); } catch (e) { /* private window */ }
}
// The names people chose for themselves (js/room.js): they stand as they are in a Chinese sentence.
const own = new Set();
export function ownNames(names) { const n = own.size; for (const x of names) own.add(x); if (book && own.size !== n) { book.keep(own); seen.clear(); } }
// Which chapter's names come first (js/content.js, when a chapter is put on the table).
export function langChapter(id) { if (chapter === id) return; chapter = id; if (book) { book.use(id); seen.clear(); } }

// The row of languages on the opening screen and in Settings. `then(lang)` rebuilds what is showing.
export function langRow(then, cls = '') {
  const row = document.createElement('div');
  row.className = `lang-row ${cls}`.trim();
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Language');
  for (const [k, name] of LANGS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lang' + (k === lang ? ' on' : ''); b.dataset.lang = k; b.lang = k;
    b.setAttribute('aria-pressed', String(k === lang));
    asTyped(b, name); // (each language in its own characters, whatever is showing)
    b.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (k === lang || row.dataset.busy) return;
      row.dataset.busy = '1'; b.classList.add('wait');
      const wait = curtain(k);
      try { await setLang(k); wait.remove(); then?.(k); } catch (err) { console.warn('language', err); wait.sorry(); } finally { delete row.dataset.busy; b.classList.remove('wait'); }
    });
    row.appendChild(b);
  }
  return row;
}
const NATIVE = typeof Node === 'undefined' ? null : Object.getOwnPropertyDescriptor(Node.prototype, 'textContent').set;
/** Put words on the page as they are, in whatever language they were written: what a player typed. */
export const asTyped = (node, text) => { if (NATIVE) NATIVE.call(node, text); else node.textContent = text; return node; };
// The words of a language come over the line the first time (some megabytes with its letters). Until they are here the
// screen is held: whatever was opened meanwhile was swept away when they came, and a scene swept away never ended.
// js/keys.js holds the keys back as well. If they do not come, it says so.
const COMING = { en: 'Loading…', 'zh-Hans': '载入中…', 'zh-Hant': '載入中…' };
const LOST = { 'zh-Hans': '中文文本载入失败，请检查网络。', 'zh-Hant': '中文文本載入失敗，請檢查網路。' };
function curtain(k) {
  const n = document.createElement('div');
  n.className = 'lang-wait';
  n.setAttribute('role', 'status');
  const p = document.createElement('p');
  p.lang = k;
  asTyped(p, COMING[k] || COMING.en);
  n.appendChild(p);
  for (const type of ['click', 'pointerdown']) n.addEventListener(type, (e) => e.stopPropagation());
  document.body?.appendChild(n);
  return {
    remove: () => n.remove(),
    sorry: () => {
      n.classList.add('lost');
      asTyped(p, `${LOST[k] ? `${LOST[k]} ` : ''}The words could not be loaded. Check your connection.`);
      const go = () => n.remove();
      n.addEventListener('click', go);
      setTimeout(go, 5000);
    },
  };
}
if (globalThis.window) window.__lang = { tr, setLang, missed, get lang() { return lang; } };
