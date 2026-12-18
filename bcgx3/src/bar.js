// The 40-minute bar: the eight moves of a case drawn to scale, filled in as practice adds up.
// It is Ninety's 90-minute bar with moves in place of questions.
import { CONTENT } from "./content.js";
import { h, icon } from "./dom.js";
import { pctText } from "./plan.js";

const THIRTY = { C: 2, R: 3, A: 4.5, F: 4.5, T: 4.5, E: 4.5, D: 4.5, S: 2.5 };
export const TARGET = 0.8;

// Budgets for a case of a given length. The method is written for 40 minutes.
export function scaled(minutes) {
  return CONTENT.moves.map((m) => ({ ...m, minutes: minutes === 30 ? THIRTY[m.key] : m.minutes }));
}

export const mins = (m) => (m % 1 ? m.toFixed(1) : String(m));

function gotText(p) {
  if (!p.cases) return "Not practised yet";
  return p.frac >= TARGET ? `${pctText(p.frac)} of points covered, target met` : `${pctText(p.frac)} of points covered, aim for ${pctText(TARGET)}`;
}

// size "full" has the legend. size "slim" is the track only.
export function fortyBar({ minutes, progress, size = "full" }) {
  const moves = scaled(minutes);
  const track = h("div", { class: "nb-track", "aria-hidden": "true" });
  const legend = h("ol", { class: "nb-legend" });
  moves.forEach((m, i) => {
    const p = progress[m.key];
    const last = i === moves.length - 1;
    track.append(h("div", { class: "nb-seg" + (last ? " nb-end" : "") + (p.frac >= 1 ? " is-full" : ""), vars: { "--w": m.minutes, "--fill": Math.min(1, p.frac) } }, h("span", { class: "nb-fill" }), h("span", { class: "nb-num" }, m.key)));
    legend.append(h("li", { class: "nb-key", vars: { "--w": m.minutes } },
      h("span", { class: "nb-name" }, h("span", { class: "nb-n" }, m.key), m.name),
      h("span", { class: "nb-min" }, `${mins(m.minutes)} min`),
      h("span", { class: "nb-got" }, p.cases && p.frac >= TARGET ? icon("check") : null, gotText(p))));
  });
  return h("div", { class: "nb nb-eight nb-" + size }, track, size === "full" ? legend : null);
}

// The same drawing for one case: a block per question, as wide as its minutes. parts: [{ n, name, minutes }].
export function runBar({ parts, size = "full", needle = null }) {
  const track = h("div", { class: "nb-track", "aria-hidden": "true" });
  parts.forEach((p, i) => track.append(h("div", { class: "nb-seg" + (i === parts.length - 1 ? " nb-end" : ""), vars: { "--w": p.minutes } }, h("span", { class: "nb-fill" }), h("span", { class: "nb-num" }, p.n))));
  const pin = h("div", { class: "nb-needle", hidden: true });
  track.append(pin);
  const legend = h("ol", { class: "nb-legend" });
  for (const p of parts) legend.append(h("li", { class: "nb-key", vars: { "--w": p.minutes } }, h("span", { class: "nb-name" }, h("span", { class: "nb-n" }, p.n), p.name), h("span", { class: "nb-min" }, `${mins(p.minutes)} min`)));
  const el = h("div", { class: "nb nb-" + size }, track, size === "full" ? legend : null);
  el.setNeedle = (frac) => {
    pin.hidden = frac == null;
    if (frac != null) pin.style.setProperty("--at", Math.max(0, Math.min(1, frac)));
  };
  // seconds: the time used on each part. A part's block fills as its budget is used.
  el.setUsed = (seconds) => {
    [...track.querySelectorAll(".nb-seg")].forEach((seg, i) => {
      const frac = Math.min(1, (seconds[i] || 0) / (parts[i].minutes * 60));
      seg.style.setProperty("--fill", frac);
      seg.classList.toggle("is-full", frac >= 1);
    });
  };
  el.setNeedle(needle);
  return el;
}
