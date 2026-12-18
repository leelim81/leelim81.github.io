// Small DOM helpers. No framework.

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === "dataset") Object.assign(el.dataset, v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    }
  }
  add(el, kids);
  return el;
}

function add(el, kids) {
  for (const kid of kids) {
    if (kid === null || kid === undefined || kid === false) continue;
    if (Array.isArray(kid)) add(el, kid);
    else el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
}

// Like append and replaceChildren, but null and false children are skipped instead of printed.
export function put(parent, ...kids) {
  add(parent, kids);
  return parent;
}

export function swap(parent, ...kids) {
  parent.replaceChildren();
  add(parent, kids);
  return parent;
}

// Text with `code` spans. Everything else is plain text.
export function fmt(text) {
  const frag = document.createDocumentFragment();
  String(text).split(/(`[^`]+`)/).forEach((piece) => {
    if (piece.startsWith("`") && piece.endsWith("`") && piece.length > 2) frag.append(h("code", null, piece.slice(1, -1)));
    else if (piece) frag.append(piece);
  });
  return frag;
}

export function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function minutesLabel(m) {
  return Number.isInteger(m) ? `${m} min` : `${m.toFixed(1)} min`;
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

let toastTimer = null;
export function toast(message) {
  let el = document.getElementById("toast");
  if (!el) {
    el = h("div", { id: "toast", role: "status", "aria-live": "polite" });
    document.body.append(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

const ICONS = {
  home: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  cases: '<path d="M4 6.5h6l2 2h8v10H4z"/><path d="M4 11h16"/>',
  drills: '<path d="M13 3 5 13.5h6L10 21l9-11h-6z"/>',
  method: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  you: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.4-5.5 7-5.5s6.200 1.900 7 5.500"/>',
  play: '<path d="M8 5.500v13l10-6.500z"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.500"/>',
  mic: '<rect x="9" y="3.500" width="6" height="10" rx="3"/><path d="M6 11.500a6 6 0 0 0 12 0M12 17.500V21"/>',
  speak: '<path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M5 15.500v-9a2 2 0 0 1 2-2h9"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
  next: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>',
};

export function icon(name, size = 20) {
  const span = h("span", { class: "icon", "aria-hidden": "true" });
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
  return span;
}
