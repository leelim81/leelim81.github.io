// Small DOM helpers, after the ones in Ninety. No framework: views are functions that build elements.

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "vars") for (const [name, val] of Object.entries(v)) el.style.setProperty(name, val);
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
  }
  add(el, kids);
  return el;
}

// Append children. Null, false, and empty strings are skipped instead of printed.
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

export function swap(el, ...kids) {
  return add(clear(el), kids);
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Text with `code` spans. Everything else is plain text.
export function fmt(text) {
  const frag = document.createDocumentFragment();
  String(text).split(/(`[^`]+`)/).forEach((piece) => {
    if (piece.startsWith("`") && piece.endsWith("`") && piece.length > 2) frag.append(h("code", null, piece.slice(1, -1)));
    else if (piece) frag.append(piece);
  });
  return frag;
}

const ICONS = {
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  cross: '<path d="M4 4l8 8M12 4l-8 8"/>',
  ring: '<circle cx="8" cy="8" r="4.5"/>',
  half: '<circle cx="8" cy="8" r="4.5"/><path d="M8 3.5a4.5 4.5 0 010 9z" fill="currentColor" stroke="none"/>',
  play: '<path d="M5 3.5v9l7.5-4.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>',
  back: '<path d="M9.5 3.5L5 8l4.5 4.5"/>',
  next: '<path d="M6.5 3.5L11 8l-4.5 4.5"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  moon: '<path d="M13 9.5A5.5 5.5 0 016.5 3 5.5 5.5 0 1013 9.5z"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
  copy: '<rect x="5" y="5" width="8.5" height="9" rx="1"/><path d="M3 11V2.5h7.5"/>',
  external: '<path d="M9 2.5h4.5V7M13.5 2.5L7.5 8.5M11.5 9.5v4h-9v-9h4"/>',
  mic: '<rect x="6" y="2" width="4" height="7.5" rx="2"/><path d="M3.5 7.5a4.5 4.5 0 009 0M8 12v2"/>',
  speak: '<path d="M2.5 6.5v3H5l3 2.5v-8L5 6.5z"/><path d="M10.5 6a3 3 0 010 4M12.3 4.2a5.5 5.5 0 010 7.6"/>',
};

export function icon(name, label) {
  const span = document.createElement("span");
  span.className = "ico ico-" + name;
  span.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${ICONS[name] || ""}</svg>`;
  return span;
}

// 754 -> "12:34"
export function clock(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

export const plural = (n, one, many = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

export function hours(minutes) {
  minutes = Math.round(minutes);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
}

export function dateLabel(iso, opts = { weekday: "short", day: "numeric", month: "short" }) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", opts);
}

export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function reveal(el, block = "start") {
  if (!el) return;
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block });
}

export function unit(value, name) {
  return name === "%" ? `${value}%` : `${value} ${name}`;
}

export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// A modal dialog. Resolves with the value of the button that closed it, or null.
export function ask({ title, body, actions }) {
  return new Promise((resolve) => {
    const dlg = h("dialog", { class: "dlg" });
    const close = (value) => {
      dlg.close();
      dlg.remove();
      resolve(value);
    };
    add(
      dlg,
      h("h2", { class: "dlg-title" }, title),
      h("div", { class: "dlg-body" }, body),
      h("div", { class: "dlg-actions" }, actions.map((a) => h("button", { class: "btn " + (a.kind || ""), type: "button", onclick: () => close(a.value) }, a.label))),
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
