// Small DOM helpers. No framework: views are functions that build elements.

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "for") el.htmlFor = v;
      else if (k === "vars") for (const [name, val] of Object.entries(v)) el.style.setProperty(name, val);
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k in el && !k.includes("-")) el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
  }
  add(el, kids);
  return el;
}

export function add(el, ...kids) {
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false || kid === "") continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export function clear(el) {
  el.replaceChildren();
  return el;
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const ICONS = {
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  cross: '<path d="M4 4l8 8M12 4l-8 8"/>',
  dot: '<circle cx="8" cy="8" r="3" fill="currentColor" stroke="none"/>',
  ring: '<circle cx="8" cy="8" r="4.5"/>',
  half: '<circle cx="8" cy="8" r="4.5"/><path d="M8 3.5a4.5 4.5 0 010 9z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/>',
  play: '<path d="M5 3.5v9l7.5-4.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>',
  back: '<path d="M9.5 3.5L5 8l4.5 4.5"/>',
  next: '<path d="M6.5 3.5L11 8l-4.5 4.5"/>',
  file: '<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3"/>',
  table: '<rect x="2.5" y="3" width="11" height="10" rx="1"/><path d="M2.5 6.5h11M6.5 3v10"/>',
  code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  moon: '<path d="M13 9.5A5.5 5.5 0 016.5 3 5.5 5.5 0 1013 9.5z"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  hint: '<path d="M6 12h4M6.5 14h3M5.5 10a4 4 0 115 0c-.5.5-.5 1-.5 2h-4c0-1 0-1.5-.5-2z"/>',
  redo: '<path d="M12.5 8a4.5 4.5 0 11-1.3-3.2"/><path d="M12.5 3v2.5H10"/>',
  x: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  calc: '<rect x="3.5" y="2" width="9" height="12" rx="1"/><path d="M5.5 5h5M5.5 8h1M9.5 8h1M5.5 11h1M9.5 11h1"/>',
  // the coding workspace
  folder: '<path d="M1.5 4.5v8h13v-6.5H7.5L6 4.5z"/>',
  nbfile: '<rect x="3" y="2" width="10" height="12" rx="1"/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3"/>',
  pyfile: '<path d="M4 2h5l3 3v9H4z"/><path d="M6 9.5l1.5-1.5L6 6.5M8.5 10.5h1.5"/>',
  image: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M2.5 11l3.5-3.5 3 3 2-2 2.5 2.5"/><circle cx="10.5" cy="6" r="1"/>',
  term: '<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><path d="M4 6l2.5 2L4 10M8 10.5h4"/>',
  gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.2v4M8 4.8v.2"/>',
  help: '<circle cx="8" cy="8" r="6"/><path d="M6.3 6.2a1.8 1.8 0 113 1.4c-.8.5-1.3.9-1.3 1.8M8 11.4v.2"/>',
  doc: '<path d="M4 1.5h5.5l2.5 2.5v10.5H4z"/><path d="M6 7h4M6 9.5h4M6 12h2.5"/>',
  upload: '<path d="M8 11V3M5 6l3-3 3 3M3 13h10"/>',
  newfolder: '<path d="M1.5 4.5v8h13v-6.5H7.5L6 4.5z"/><path d="M10 7.5v3M8.5 9h3"/>',
  refresh: '<path d="M13 8a5 5 0 11-1.5-3.5"/><path d="M13 2.5v3h-3"/>',
  reset: '<path d="M3 8a5 5 0 101.5-3.5"/><path d="M3 2.5v3h3"/>',
  filter: '<path d="M2 3h12l-4.5 5.5V13l-3 1.5V8.5z"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  save: '<path d="M2.5 2.5h9l2 2v9h-11z"/><path d="M5 2.5v3.5h5V2.5M5 13.5v-4h6v4"/>',
  cut: '<circle cx="4.5" cy="11.5" r="2"/><circle cx="11.5" cy="11.5" r="2"/><path d="M6 10l6-8M10 10L4 2"/>',
  copy: '<rect x="5" y="5" width="8.5" height="9" rx="1"/><path d="M3 11V2.5h7.5"/>',
  paste: '<rect x="3" y="3" width="10" height="11.5" rx="1"/><path d="M6 3V1.8h4V3M5.5 7.5h5M5.5 10h5"/>',
  ffwd: '<path d="M2 3.5v9L7.5 8zM8 3.5v9L13.5 8z" fill="currentColor" stroke="none"/>',
  bug: '<rect x="5" y="5" width="6" height="8" rx="3"/><path d="M6 5a2 2 0 014 0M2.5 8h2.5M11 8h2.5M3 4.5l2 1.5M13 4.5l-2 1.5M3 12l2-1.5M13 12l-2-1.5"/>',
  more: '<circle cx="3.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none"/>',
  external: '<path d="M9 2.5h4.5V7M13.5 2.5L7.5 8.5M11.5 9.5v4h-9v-9h4"/>',
  caret: '<path d="M5 6.5l3 3 3-3"/>',
  caretR: '<path d="M6.5 5l3 3-3 3"/>',
  warn: '<path d="M8 2L1.5 13.5h13z"/><path d="M8 6.5v3.5M8 11.8v.2"/>',
  collapse: '<path d="M8 4L4 8l4 4M12 4L8 8l4 4"/>',
  dup: '<rect x="2" y="2" width="8.5" height="8.5" rx="1"/><path d="M5.5 13.5h8v-8"/>',
  up: '<path d="M8 13V3M4 7l4-4 4 4"/>',
  down: '<path d="M8 3v10M4 9l4 4 4-4"/>',
  addAbove: '<path d="M2.5 9.5h11v4h-11zM8 1.5v5M5.5 4h5"/>',
  addBelow: '<path d="M2.5 2.5h11v4h-11zM8 9.5v5M5.5 12h5"/>',
  trash: '<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 10h6.6L12 4M6.5 6.5v5M9.5 6.5v5"/>',
  running: '<circle cx="8" cy="8" r="6"/><rect x="5.8" y="5.8" width="4.4" height="4.4" fill="currentColor" stroke="none"/>',
  users: '<circle cx="5.5" cy="5.5" r="2"/><circle cx="11" cy="6" r="1.7"/><path d="M1.5 13c.5-2.5 2-3.5 4-3.5s3.5 1 4 3.5M10 9.5c1.8 0 3.2.8 3.8 3"/>',
  toc: '<path d="M2 4h1M5 4h9M2 8h1M5 8h9M2 12h1M5 12h9"/>',
  puzzle: '<path d="M3 5h3a1.5 1.5 0 113 0h3v3a1.5 1.5 0 110 3v3H3v-3a1.5 1.5 0 100-3z"/>',
  bell: '<path d="M4 11V7.5a4 4 0 018 0V11l1.2 1.5H2.8zM6.5 13.5a1.5 1.5 0 003 0"/>',
  shield: '<path d="M8 1.5l5.5 2v4c0 3.4-2.4 5.9-5.5 7-3.1-1.1-5.5-3.6-5.5-7v-4z"/>',
  history: '<path d="M2.5 8a5.5 5.5 0 105.5-5.5A5.5 5.5 0 004 4.3"/><path d="M3.8 1.8v2.7h2.7M8 5v3l2 1.5"/>',
  props: '<circle cx="5" cy="5.5" r="1.8"/><circle cx="11" cy="10.5" r="1.8"/><path d="M5 1.5v2.2M5 7.3v7.2M11 1.5v7.2M11 12.3v2.2"/>',
  launcher: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
  md: '<rect x="1.5" y="3.5" width="13" height="9" rx="1"/><path d="M4 10.5v-5l2 2.5 2-2.5v5M11 5.5v5M9.5 9l1.5 1.5L12.5 9"/>',
  textfile: '<path d="M4 2h5l3 3v9H4z"/><path d="M6 8h4M6 10.5h4"/>',
  submit: '<path d="M3.5 8.5l3 3 6-7"/>',
  lab: '<circle cx="8" cy="8" r="5.6"/><path d="M3.2 6.3c2.5 1.6 7.1 1.6 9.6 0M3.2 9.7c2.5-1.6 7.1-1.6 9.6 0"/>',
};

export function icon(name, label) {
  const span = document.createElement("span");
  span.className = "ico ico-" + name;
  span.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${ICONS[name] || ""}</svg>`;
  return span;
}

// 754 -> "12:34", 3725 -> "1:02:05"
export function clock(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  const hh = Math.floor(sec / 3600);
  const mm = Math.floor((sec % 3600) / 60);
  const ss = String(sec % 60).padStart(2, "0");
  return hh ? `${hh}:${String(mm).padStart(2, "0")}:${ss}` : `${String(mm).padStart(2, "0")}:${ss}`;
}

export const plural = (n, one, many = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

export function bytes(n) {
  if (n < 1000) return `${n} B`;
  if (n < 1e6) return `${Math.round(n / 1000)} KB`;
  return `${(n / 1e6).toFixed(1)} MB`;
}

export function dateLabel(iso, opts = { weekday: "short", day: "numeric", month: "short" }) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", opts);
}

// A modal dialog. Resolves with the value of the button that closed it, or null.
export function ask({ title, body, actions, wide }) {
  return new Promise((resolve) => {
    const dlg = h("dialog", { class: "dlg" + (wide ? " dlg-wide" : "") });
    const close = (value) => {
      dlg.close();
      dlg.remove();
      resolve(value);
    };
    add(
      dlg,
      h("h2", { class: "dlg-title" }, title),
      h("div", { class: "dlg-body" }, body),
      h(
        "div",
        { class: "dlg-actions" },
        actions.map((a) => h("button", { class: "btn " + (a.kind || ""), type: "button", autofocus: a.focus, onclick: () => close(a.value) }, a.label)),
      ),
    );
    dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      close(null);
    });
    document.body.append(dlg);
    dlg.showModal();
  });
}

let toastTimer = 0;
export function toast(text) {
  let el = document.getElementById("toast");
  if (!el) {
    el = h("div", { id: "toast", class: "toast", role: "status" });
    document.body.append(el);
  }
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 2600);
}

// Seeded shuffle, so a question shows the same option order until it is answered.
export function shuffled(n, seed) {
  let x = 0;
  for (const ch of String(seed)) x = (Math.imul(x, 31) + ch.charCodeAt(0)) | 0;
  const rnd = () => {
    x = (Math.imul(x ^ (x >>> 15), 2246822507) + 0x9e3779b9) | 0;
    return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
  };
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
