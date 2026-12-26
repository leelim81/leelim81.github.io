// The Chinese version, the part without a page: how a string of the game is cut into pieces that can be translated,
// and how a piece is looked up. js/lang.js puts it to work where text enters the page; tools/lang.mjs uses the same
// cutting to list what there is to translate, so the two always agree on the keys.
//
// A key is the English as it stands in the source, with
//   {0} {1} …      a value filled in by the game (`${name} fled to ${city}.` is "{0} fled to {1}.")
//   <0>…</0>       an inline tag (<b>, <span> …), numbered in order, when a sentence runs through it
// and its translation holds the same marks, in whatever order Chinese wants them. A mark that has no place in the
// Chinese (the "s" of a plural) is left out.

const HOLE = '\uE000';
export const HOLE_CHAR = HOLE;
const LATIN = /[A-Za-z]/, HAN = /[\u3400-\u9fff\uf900-\ufaff]/;
export const isHan = (s) => HAN.test(s);
export const isLatin = (s) => LATIN.test(s);
const INLINE = new Set(['b', 'i', 'em', 'strong', 'small', 'span', 'kbd', 'u', 's', 'a', 'sup', 'sub', 'mark']);
const VOID = new Set(['br', 'img', 'input', 'hr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use', 'stop', 'wbr', 'source']);
const DARK = new Set(['svg', 'style', 'script', 'canvas']); // nothing to read in there
const ATTR = /\b(title|aria-label|placeholder|alt|data-tip)=("([^"]*)"|'([^']*)')/g;
const TAGS = /<!--[\s\S]*?-->|<\/?[a-zA-Z][\w-]*(?:"[^"]*"|'[^']*'|[^'">])*>/g;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0', times: '×', middot: '·', hellip: '…', rarr: '→', larr: '←', ensp: ' ', emsp: ' ' };
export const decode = (s) => (s.includes('&') ? s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : NAMED[e] ?? m)) : s);
export const encode = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

// The markup as a small tree: { v } a piece of text, { open, close, name, kids } a tag.
export function parse(html) {
  const root = { kids: [] }, stack = [root];
  let at = 0;
  const text = (v) => { if (v) stack[stack.length - 1].kids.push({ v }); };
  for (const m of html.matchAll(TAGS)) {
    text(html.slice(at, m.index));
    at = m.index + m[0].length;
    const tag = m[0];
    if (tag[1] === '!') { stack[stack.length - 1].kids.push({ open: tag, close: '', name: '!', kids: [] }); continue; }
    const name = /^<\/?([a-zA-Z][\w-]*)/.exec(tag)[1].toLowerCase();
    if (tag[1] === '/') {
      let i = stack.length - 1;
      while (i > 0 && stack[i].name !== name) i--;
      if (i > 0) { stack[i].close = tag; stack.length = i; } else stack[stack.length - 1].kids.push({ open: tag, close: '', name: '!', kids: [] }); // (a closing tag whose opening is in another string)
      continue;
    }
    const node = { open: tag, close: '', name, kids: [] };
    stack[stack.length - 1].kids.push(node);
    if (!VOID.has(name) && !tag.endsWith('/>')) stack.push(node);
  }
  text(html.slice(at));
  return root;
}
const inner = (n) => (n.v !== undefined ? n.v : n.kids.map(inner).join(''));
const build = (n) => (n.v !== undefined ? n.v : (n.open || '') + n.kids.map(build).join('') + (n.close || ''));

// Goes through a piece of markup unit by unit. `one(key, tags, try)` gets the key of a unit (whitespace drawn together,
// entities read, holes as HOLE) and returns its translation, or null to leave it be (`try`: this is a sentence with
// tags in it, and with null its parts are offered one by one).
export function eachUnit(html, one, listing = false) {
  if (!html.includes('<')) return unitText(html, one);
  const root = parse(html);
  kids(root, one, listing);
  return build(root);
}
export function unitText(raw, one, html = true) {
  const lead = /^\s*/.exec(raw)[0], tail = raw.length > lead.length ? /\s*$/.exec(raw)[0] : '';
  const body = raw.slice(lead.length, raw.length - tail.length);
  if (!body) return raw;
  const key = (html ? decode(body) : body).replace(/\s+/g, ' ');
  const out = one(key, null, false);
  return out == null ? raw : lead + (html ? encode(out) : out) + tail;
}
function kids(node, one, listing) {
  if (node.open) node.open = node.open.replace(ATTR, (m, a, q, x, y) => { const v = x ?? y ?? ''; if (!v.trim()) return m; const o = one(decode(v).replace(/\s+/g, ' ').trim(), null, false, a); return o == null ? m : `${a}="${encode(o).replace(/"/g, '&quot;')}"`; });
  if (DARK.has(node.name)) return;
  let run = [];
  const flush = () => { if (run.length) sentence(run, one, listing); run = []; };
  for (const k of node.kids) {
    if (k.v !== undefined || (INLINE.has(k.name) && !blockIn(k))) run.push(k);
    else { flush(); kids(k, one, listing); }
  }
  flush();
}
const blockIn = (n) => n.kids?.some((k) => k.v === undefined && (!INLINE.has(k.name) || blockIn(k)));
const speaks = (s) => { const t = decode(s); return LATIN.test(t); };
// A run of text and inline tags. In a listing a Chinese ornament beside a word (<span class="zh">設定</span>Settings) is
// not part of a sentence; on the page the whole run is tried first either way, since a name in it may be Chinese already.
function sentence(run, one, listing) {
  const direct = run.filter((k) => k.v !== undefined && speaks(k.v));
  const tagged = run.filter((k) => k.v === undefined && inner(k).trim());
  if (direct.length && tagged.length && (!listing || tagged.some((k) => { const t = decode(inner(k)); return LATIN.test(t) || t.includes(HOLE) || !HAN.test(t); }))) {
    const tags = [];
    const flat = (k) => { if (k.v !== undefined) return decode(k.v); const n = tags.length; tags.push([k.open, k.close]); const s = k.kids.map(flat).join(''); return `<${n}>${s}</${n}>`; };
    const raw = run.map(flat).join(''), lead = /^\s*/.exec(raw)[0], tail = /\s*$/.exec(raw)[0];
    const out = one(raw.trim().replace(/\s+/g, ' '), tags, true);
    if (out != null) {
      const v = lead + encode(out).replace(/&lt;(\/?)(\d+)&gt;/g, (m, c, n) => (tags[n] ? tags[n][c ? 1 : 0] : '')) + tail;
      run[0].v = v; run[0].kids = undefined; run[0].open = run[0].close = undefined;
      for (const k of run.slice(1)) { k.v = ''; k.kids = undefined; }
      return;
    }
  }
  for (const k of run) { if (k.v !== undefined) k.v = unitText(k.v, one); else kids(k, one, listing); }
}

// ───────── the book: what is known in Chinese ─────────
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const layer = () => ({ words: new Map(), low: new Map(), pats: [] });
export class Book {
  constructor() { this.own = new Set(); this.all = {}; this.order = []; this.memo = new Map(); this.part = new Map(); this.steps = 0; this.missing = null; }
  // one dictionary (`ui`, or a chapter's id): English to Chinese
  add(id, dict) {
    const L = (this.all[id] ||= layer());
    for (const k in dict) {
      const v = dict[k];
      if (v == null) continue;
      if (/\{\w+\}/.test(k)) { const p = pattern(k, v); if (p) L.pats.push(p); }
      if (!/\{\w+\}/.test(k)) { L.words.set(k, v); const l = k.toLowerCase(); if (!L.low.has(l)) L.low.set(l, v); }
    }
    L.pats.sort((a, b) => b.weight - a.weight || b.k.length - a.k.length); // (of two alike, the one that says more)
    this.memo.clear();
  }
  // One line more, as it stands (js/lang.js spoke). Nothing else that is known depends on it.
  teach(en, zh) { const L = (this.all.ui ||= layer()); L.words.set(en, zh); L.low.set(en.toLowerCase(), zh); this.memo.delete(en); this.memo.delete('\u0001' + en); }
  // The chapter on the table is asked first, then the interface, then the other chapters (the annals and the hall
  // quote them): one spelling can be two people, such as Zhang Bao.
  use(id) {
    const rest = Object.keys(this.all).filter((k) => k !== id && k !== 'ui');
    this.order = [id, 'ui', ...rest].map((k) => this.all[k]).filter(Boolean);
    this.memo.clear();
  }
  // The Chinese of one key, or null when the book does not have it (and `missing`, if it is set, hears of it).
  // `whole`: a run with tags in it, which must be known as it stands (its parts are asked for next).
  find(s, whole = false) {
    if (!LATIN.test(s)) return s;
    const at = whole ? '\u0001' + s : s, m = this.memo.get(at);
    if (m !== undefined) return m;
    this.half = null; this.part.clear(); this.steps = 0;
    let r = whole ? this.known(s, 0, 2) ?? this.sentences(s, 0) ?? this.known(s, 0, 1) ?? this.known(s, 0) : this.look(s, 0);
    if (r === null && this.half && (!whole || this.half.weight > 8)) { r = this.half.out; for (const x of this.half.lost) this.missing?.(x, s); }
    else if (r === null && !whole) this.missing?.(s);
    if (this.memo.size > 8000) this.memo.clear();
    this.memo.set(at, r);
    return r;
  }
  // words that stand as they are: the names people chose for themselves (one called March is not told to march)
  keep(words) { const n = this.own.size; for (const w of words) this.own.add(w); if (this.own.size !== n) this.memo.clear(); }
  word(s) {
    if (this.own.size && this.own.has(s)) return s;
    for (const L of this.order) { const v = L.words.get(s); if (v !== undefined) return v; }
    const l = s.toLowerCase();
    for (const L of this.order) { const v = L.low.get(l); if (v !== undefined) return v; }
    const t = /^(.*?)([.:,;!?…]+)$/.exec(s);
    if (t && t[1]) { const v = this.word(t[1]); if (v !== undefined) return /[。！？：，；…]$/.test(v) ? v : v + punct(t[2]); }
    return undefined;
  }
  // exactly in the book, or a sentence of the book with its holes filled
  // `strict`: a hole may not hold the end of a sentence or a dot between items (1), nor a comma (2)
  known(s, depth, strict = 0) {
    const w = this.word(s);
    if (w !== undefined) return w;
    if (KEEP.test(s)) return s;
    if (depth > 5) return null;
    // each part is looked through once, and a text of a hundred parts is given up (it would hold up the game)
    const at = depth ? `${depth}${strict}${s}` : null, had = at && this.part.get(at);
    if (had !== undefined && at) return had;
    if (++this.steps > STEPS) return null;
    const r = this.scan(s, depth, strict);
    if (at) this.part.set(at, r);
    return r;
  }
  scan(s, depth, strict) {
    for (const L of this.order) {
      for (const p of L.pats) {
        if (p.lit && !s.includes(p.lit)) continue;
        let m = p.re.exec(s);
        if (!m) continue;
        let got, lost, ok;
        // (two holes side by side can be filled in more than one way: "Cao Cao Lv5" is not "Cao" and "Cao Lv5")
        for (const re of p.order.length > 1 ? [p.re, p.greedy] : [p.re]) {
          m = re.exec(s); got = {}; lost = []; ok = true;
          for (let i = 0; i < p.order.length; i++) {
            const h = p.order[i], raw = m[i + 1];
            if (!closed(raw)) { ok = false; break; } // ("41 Spearmen under Cheng Pu)": the bracket belongs to the sentence round it)
            if (strict && (OVER.test(raw.replace(/^ · /, '')) || (strict > 1 && raw.includes(', ')))) { ok = false; break; }
            // (a hole the Chinese has no use for holds a plural s, or a name that another hole brings; never a word that would be lost)
            if (!p.has.has(h)) { if (/[a-z]{4}/i.test(raw) && !p.order.some((o, j) => p.has.has(o) && m[j + 1] === raw)) { ok = false; break; } continue; }
            const v = this.arg(raw, depth + 1);
            if (v == null) lost.push(raw);
            got[h] = v ?? raw;
          }
          if (ok && !lost.length) break;
        }
        if (!ok) continue;
        const out = tidy(p.out.replace(/\{(\w+)\}/g, (_, h) => got[h] ?? ''));
        if (!lost.length) return out;
        if (lost.some((x) => x.split(' ').length > 5)) continue; // (half a sentence each way reads worse than either)
        if (depth === 0 && (!this.half || p.weight - lost.join('').length > this.half.weight)) this.half = { out, lost, weight: p.weight - lost.join('').length };
      }
    }
    return null;
  }
  // several sentences of the book, one after another
  sentences(s, depth) {
    const bits = s.split(/(?<=[.!?…](?:<\/\d+>)?)\s+/);
    if (bits.length < 2 || bits.length > 14 || depth > 3) return null;
    const out = [];
    for (let i = 0; i < bits.length;) {
      let j = bits.length - (i === 0 ? 1 : 0), v = null;
      for (; j > i; j--) { const x = bits.slice(i, j).join(' '); v = this.shifted(x, depth + 1, 2) ?? this.shifted(x, depth + 1, 1); if (v != null) break; }
      if (v == null) return null;
      out.push(v); i = j;
    }
    return tidy(out.join(''));
  }
  // (the tags of a later sentence count from 0 in the book)
  shifted(s, depth, strict = 0) {
    const n = Math.min(...(s.match(/<(\d+)>/g) || ['<0>']).map((t) => +t.slice(1, -1)));
    if (!n) return this.known(s, depth, strict);
    const v = this.known(s.replace(/<(\/?)(\d+)>/g, (_, c, k) => `<${c}${k - n}>`), depth, strict);
    return v == null ? null : v.replace(/<(\/?)(\d+)>/g, (_, c, k) => `<${c}${+k + n}>`);
  }
  look(s, depth) {
    if (!LATIN.test(s)) return s;
    let v = this.known(s, depth, 2) ?? this.sentences(s, depth);
    if (v != null || depth > 5) return v;
    // Chinese and English side by side ("行軍 Manual", "Zhao Yun 趙雲")
    if (HAN.test(s)) {
      const parts = s.split(/([\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]+)/);
      const out = parts.map((x) => (HAN.test(x) || !LATIN.test(x) ? x : this.arg(x, depth + 1)));
      if (out.every((x) => x != null)) return tidy(out.join('').replace(/([\u3400-\u9fff]{1,8})([\s·]+)\1(?![\u3400-\u9fff])/g, '$1').replace(/(^|[^\u3400-\u9fff])([\u3400-\u9fff])[\s·]+(?=\2[\u3400-\u9fff])/g, '$1')); // (and the one glyph of a word before the word: 槍 槍兵)
    }
    // a name and what its bearer does, each in the book ("Yu Jin" and "gives the order! Defence up!")
    const act = /^((?:[A-Z][\w'’-]*\s){1,3})([a-z][\s\S]*)$/.exec(s);
    if (act) { const a = this.word(act[1].trim()), z = a === undefined ? a : this.word(act[2]); if (z !== undefined) return tidy(a + z); }
    // a name with a level or a health behind it ("Cao Cao Lv5")
    const lv = /^([\s\S]*?[A-Za-z][\s\S]*?)([\s·,(]+(?:Lv|HP|KO)\s?\d[\s\S]*)$/.exec(s);
    if (lv) { const a = this.arg(lv[1], depth + 1), z = this.arg(lv[2], depth + 1); if (a != null && z != null) return tidy(a + z); }
    // a name and what is said of it ("Archers: Speed 4.2 · …", "Ironclad: On foot behind a great shield …")
    const of = /^([A-Z][^:.!?\n]{1,40}): (\S[\s\S]*)$/.exec(s);
    if (of) { const a = this.known(of[1], depth + 1), z = a == null ? null : this.known(of[2], depth + 1, 1) ?? this.arg(of[2], depth + 1); if (z != null) return tidy(`${a}：${z}`); }
    // (and who said it stands before the colon, in a tag of its own: the plates that open a battle)
    const told = /^:\s+(“[\s\S]*”)$/.exec(s);
    if (told) { const a = this.look(told[1], depth + 1); if (a != null) return `：${a}`; }
    // something said, in quotation marks
    const q = /^(“|")([\s\S]*)(”|")([.,;:!?]?)$/.exec(s);
    if (q) { const a = this.arg(q[2], depth + 1); if (a != null) return tidy(`「${a}」${punct(q[4])}`); }
    // a dot that joins it to what stands beside it ("Week 8 ·" before a number of its own)
    const dot = /^([·•|/]\s+)?([\s\S]*?)(\s+[·•|/])?$/.exec(s);
    if (dot[1] || dot[3]) { const a = this.arg(dot[2], depth + 1); if (a != null) return (dot[1] || '') + a + (dot[3] || ''); }
    // a sign or a number before it or behind it ("+3 Virtue", "(captured)")
    const m = /^([^A-Za-z]*)([\s\S]*?)([^A-Za-z]*)$/.exec(s);
    const signed = (loose) => {
      for (const [a, z] of [[m[1], ''], ['', m[3]], [m[1], m[3]]]) {
        if (!a && !z) continue;
        const mid = s.slice(a.length, s.length - z.length);
        if (!mid || (!loose && mid.includes(', '))) continue;
        v = this.known(mid, depth + 1) ?? this.sentences(mid, depth + 1);
        if (v != null) return tidy((HAN.test(v[0]) ? a.replace(/(\d) $/, '$1') : a) + v + (/^[.:,;!?…]+$/.test(z.trim()) ? punct(z.trim()) : z));
      }
      return null;
    };
    v = signed(false);
    if (v != null) return v;
    for (const [sep, zh] of [[' · ', ' · '], ['; ', '；'], [': ', '：'], [', ', '、'], [' / ', ' / '], [' & ', '與'], [' and ', '與'], [' + ', ' + '], [' (', ' ('], [' vs ', ' vs '], ['\n', '\n']]) {
      if (!s.includes(sep)) continue;
      if (sep === ' (' && (v = this.known(s, depth, 1)) != null) return v;
      const cut = s.split(sep);
      if (sep !== ' (' && !cut.every(closed)) continue; // (not in the middle of a bracket)
      const bits = cut.map((x) => this.arg(x, depth + 1));
      if (bits.every((x) => x != null)) return tidy(bits.join(zh));
    }
    return signed(true) ?? this.known(s, depth, 1) ?? this.known(s, depth);
  }
  // what fills a hole: a word, a number, a phrase, or a phrase with tags of its own
  arg(raw, depth) {
    if (!LATIN.test(raw)) return raw;
    const lead = /^\s*/.exec(raw)[0], tail = /\s*$/.exec(raw)[0], s = raw.trim();
    if (/<\/?\d+>/.test(s)) {
      const whole = this.shifted(s, depth, 2) ?? this.shifted(s, depth);
      if (whole != null) return lead + whole + tail;
      const bits = s.split(/(<\/?\d+>)/).map((x) => (/^<\/?\d+>$/.test(x) ? x : /^,? and $/.test(x) ? '與' : x === ', ' ? '、' : this.arg(x, depth)));
      return bits.every((x) => x != null) ? lead + bits.join('') + tail : null;
    }
    const v = this.look(s, depth);
    return v == null ? null : lead + v + tail;
  }
}
const STEPS = 1500;
const closed = (s) => s.split('(').length === s.split(')').length;
const OVER = /[.!?…]\s+\S|\s·(?:\s|$)|[.!?]$/;
// a hole named {d} or {d2} holds a number and nothing else
function pattern(k, out) {
  const parts = k.split(/\{(\w+)\}/); // text, hole, text, hole, … text
  const lits = parts.filter((_, i) => i % 2 === 0), order = parts.filter((_, i) => i % 2 === 1);
  const weight = lits.join('').replace(/<\/?\d+>|[^A-Za-z]/g, '').length;
  if (weight < 1) return null;
  const fill = (any) => new RegExp('^' + lits.map((t, i) => escRe(t) + (i < order.length ? (/^d\d?$/.test(order[i]) ? '(\\d[\\d.,]*)' : any) : '')).join('') + '$');
  const lit = lits.slice().sort((a, b) => b.length - a.length)[0];
  return { k, out, order, lit, weight, has: new Set((out.match(/\{\w+\}/g) || []).map((h) => h.slice(1, -1))), re: fill('([\\s\\S]*?)'), greedy: fill('([\\s\\S]*)') };
}
// what stays as it is in a Chinese sentence: units, keys of the keyboard, roman numerals
const KEEP = /^(?:[\d\s.,:×x+\-−/%()·]*(?:Lv|HP|VS|vs|AI|PC|OK|FPS|PDF|CC0|CC BY|Esc|Enter|Space|Tab|Shift|WASD|I{1,3}|IV|VI{0,3}|IX|x\d|[A-Z])(?![A-Za-z])[\d\s.,:×+\-−/%()·]*)+$/;
const punct = (p) => p.replace(/\.{3}/g, '……').replace(/\./g, '。').replace(/:/g, '：').replace(/,/g, '，').replace(/;/g, '；').replace(/!/g, '！').replace(/\?/g, '？').replace(/…+/g, '……');
// no space between two Chinese characters, or beside Chinese punctuation
const tidy = (s) => s.replace(/([\u3400-\u9fff\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f」』）](?:<\/?\d+>)*) +(?=(?:<\/?\d+>)*[\u3400-\u9fff「『（])/g, '$1').replace(/ +(?=[\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f])/g, '').replace(/([\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f]) +/g, '$1').replace(/([。！？])[。.]+/g, '$1').replace(/玩家([1-4])/g, (_, n) => '玩家' + '一二三四'[n - 1]);

// Traditional to simplified, character by character (the pairs in use are listed by tools/lang.mjs).
// `keep`: words whose characters stay (乾坤 is not 干坤). `swap`: words the mainland says otherwise (a screen has two names).
export const converter = (trad, simp, keep = [], swap = []) => {
  const say = (s) => { for (const [a, b] of swap) if (s.includes(a)) s = s.replaceAll(a, b); return s; };
  const T = [...trad], S = [...simp], map = new Map(T.map((c, i) => [c, S[i]]));
  const one = (s) => { let out = ''; for (const c of s) out += map.get(c) ?? c; return out; };
  const re = keep.length ? new RegExp(`(${keep.join('|')})`) : null;
  return (t) => { if (!HAN.test(t)) return t; const s = say(t); return !re || !re.test(s) ? one(s) : s.split(re).map((x, i) => (i % 2 ? x : one(x))).join(''); };
};
