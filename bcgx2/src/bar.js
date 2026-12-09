// The 90-minute bar: the test's four questions drawn to scale, filled in as practice adds up.
import { B, moduleProgress } from "./content.js";
import { h, icon } from "./dom.js";

function progressText(m, p) {
  return p.done >= p.target ? `${p.done} solved, target met` : `${p.done} solved, aim for ${p.target}`;
}

// size "full" has the legend. size "slim" is the track only. needle is a fraction of the 90 minutes.
export function ninetyBar({ progress = moduleProgress(), size = "full", needle = null } = {}) {
  const mods = B().modules;
  const segs = {};
  const texts = {};
  const track = h("div", { class: "nb-track", "aria-hidden": "true" });
  for (const m of mods) {
    segs[m.id] = h("div", { class: "nb-seg", vars: { "--w": m.minutes } }, h("span", { class: "nb-fill" }), h("span", { class: "nb-num" }, m.id));
    track.append(segs[m.id]);
  }
  const rest = B().review;
  track.append(h("div", { class: "nb-seg nb-rest", vars: { "--w": rest } }));
  const pin = h("div", { class: "nb-needle", hidden: true });
  track.append(pin);

  const legend = h("ol", { class: "nb-legend" });
  for (const m of mods) {
    texts[m.id] = h("span", { class: "nb-got" });
    legend.append(
      h("li", { class: "nb-key", vars: { "--w": m.minutes } }, h("span", { class: "nb-name" }, h("span", { class: "nb-n" }, m.id), m.short), h("span", { class: "nb-min" }, `${m.minutes} min`), texts[m.id]),
    );
  }
  legend.append(h("li", { class: "nb-key nb-key-rest", vars: { "--w": rest } }, h("span", { class: "nb-name" }, "Check"), h("span", { class: "nb-min" }, `${rest} min`)));

  const el = h("div", { class: "nb nb-" + size }, track, size === "full" ? legend : null);
  el.update = (prog) => {
    for (const m of mods) {
      const p = prog[m.id];
      segs[m.id].style.setProperty("--fill", p.frac);
      segs[m.id].classList.toggle("is-full", p.frac >= 1);
      texts[m.id].replaceChildren(p.frac >= 1 ? icon("check") : "", progressText(m, p));
    }
  };
  el.setNeedle = (frac) => {
    pin.hidden = frac == null;
    if (frac != null) pin.style.setProperty("--at", Math.max(0, Math.min(1, frac)));
  };
  el.update(progress);
  el.setNeedle(needle);
  return el;
}

// The same drawing for a mock: one block per question, as wide as its minutes, then the minutes left for a last check.
// parts: [{ n, name, minutes }].
export function runBar({ parts, rest = 0, size = "full", needle = null }) {
  const track = h("div", { class: "nb-track", "aria-hidden": "true" });
  parts.forEach((p, i) => track.append(h("div", { class: "nb-seg" + (i === parts.length - 1 && !rest ? " nb-end" : ""), vars: { "--w": p.minutes } }, h("span", { class: "nb-num" }, p.n))));
  if (rest) track.append(h("div", { class: "nb-seg nb-rest", vars: { "--w": rest } }));
  const pin = h("div", { class: "nb-needle", hidden: true });
  track.append(pin);
  const legend = h("ol", { class: "nb-legend" });
  for (const p of parts) legend.append(h("li", { class: "nb-key", vars: { "--w": p.minutes } }, h("span", { class: "nb-name" }, h("span", { class: "nb-n" }, p.n), p.name), h("span", { class: "nb-min" }, `${p.minutes} min`)));
  if (rest) legend.append(h("li", { class: "nb-key nb-key-rest", vars: { "--w": rest } }, h("span", { class: "nb-name" }, "Check"), h("span", { class: "nb-min" }, `${rest} min`)));
  const el = h("div", { class: "nb nb-" + size }, track, size === "full" ? legend : null);
  el.setNeedle = (frac) => {
    pin.hidden = frac == null;
    if (frac != null) pin.style.setProperty("--at", Math.max(0, Math.min(1, frac)));
  };
  el.setNeedle(needle);
  return el;
}

// Which part of such a run the clock says you should be in.
export function partAt(parts, seconds) {
  let end = 0;
  for (const p of parts) {
    end += p.minutes * 60;
    if (seconds < end) return p;
  }
  return null;
}
