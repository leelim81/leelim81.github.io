// The dial: the minutes of a case as a ring, one arc per move, sized by its time budget.
const NS = "http://www.w3.org/2000/svg";
const R = 78;
const GAP = 2.4; // degrees between arcs

function el(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  return node;
}

function point(deg, radius = R) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [100 + radius * Math.cos(rad), 100 + radius * Math.sin(rad)];
}

function arc(from, to) {
  const [x0, y0] = point(from);
  const [x1, y1] = point(to);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

export function dial({ moves, onPick = null, letters = true, label = "Time budget for the case" }) {
  const total = moves.reduce((s, m) => s + m.minutes, 0);
  const svg = el("svg", { viewBox: "0 0 200 200", class: "dial", role: onPick ? "group" : "img", "aria-label": label });
  const segs = {};
  let at = 0;
  moves.forEach((m) => {
    const from = (at / total) * 360 + GAP / 2;
    const to = ((at + m.minutes) / total) * 360 - GAP / 2;
    const mid = (from + to) / 2;
    const g = el("g", { class: "seg", "data-key": m.key });
    g.append(el("path", { d: arc(from, to) }));
    if (letters) {
      const [tx, ty] = point(mid);
      const t = el("text", { x: tx.toFixed(2), y: (ty + 4.6).toFixed(2), "text-anchor": "middle" });
      t.textContent = m.key;
      g.append(t);
    }
    if (onPick) {
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${m.name}, ${m.minutes} minutes`);
      g.addEventListener("click", () => onPick(m.key));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(m.key);
        }
      });
    }
    svg.append(g);
    segs[m.key] = { g, start: at, end: at + m.minutes };
    at += m.minutes;
  });
  // A short needle on the inside of the ring shows the time used.
  const hand = el("line", { class: "hand", x1: 100, y1: 100 - R + 13, x2: 100, y2: 100 - R + 27, hidden: "" });
  const big = el("text", { class: "big", x: 100, y: 104, "text-anchor": "middle" });
  const small = el("text", { class: "small", x: 100, y: 124, "text-anchor": "middle" });
  svg.append(big, small, hand);

  function update({ elapsed = null, active = null, text = null, sub = null } = {}) {
    for (const [key, s] of Object.entries(segs)) {
      s.g.classList.toggle("on", key === active);
      s.g.classList.toggle("done", elapsed !== null && elapsed / 60 >= s.end);
      if (onPick) s.g.setAttribute("aria-pressed", key === active ? "true" : "false");
    }
    if (elapsed !== null) {
      const deg = Math.min(elapsed / 60 / total, 1) * 360;
      hand.removeAttribute("hidden");
      hand.setAttribute("transform", `rotate(${deg.toFixed(2)} 100 100)`);
    }
    if (text !== null) big.textContent = text;
    if (sub !== null) small.textContent = sub;
  }
  return { el: svg, update, total };
}

// Budgets for a case of a given length. The method is written for 40 minutes and scales down.
const THIRTY = { C: 2, R: 3, A: 4.5, F: 4.5, T: 4.5, E: 4.5, D: 4.5, S: 2.5 };

export function scaled(moves, minutes) {
  if (minutes === 30) return moves.map((m) => ({ ...m, minutes: THIRTY[m.key] }));
  const total = moves.reduce((s, m) => s + m.minutes, 0);
  return moves.map((m) => ({ ...m, minutes: (m.minutes * minutes) / total }));
}
