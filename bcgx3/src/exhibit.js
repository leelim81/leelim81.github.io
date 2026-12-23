// Exhibits: a table, a bar chart, or a waterfall. Charts are ink on paper with every value printed, so nothing is read from color.
import { add, h } from "./dom.js";

const num = (x, d = 0) => Number(x).toLocaleString("en-SG", { minimumFractionDigits: d, maximumFractionDigits: d });

function frame(ex, body) {
  return h("figure", { class: "exhibit" }, h("figcaption", { class: "h-note" }, ex.title), ex.unit ? h("p", { class: "muted exhibit-note" }, ex.unit) : null, body, ex.note ? h("p", { class: "muted exhibit-note" }, ex.note) : null);
}

function table(ex) {
  return frame(ex, h("div", { class: "prose" }, h("div", { class: "table-scroll" }, h("table", null,
    h("thead", null, h("tr", null, ex.cols.map((x) => h("th", { scope: "col" }, x)))),
    h("tbody", null, ex.rows.map((r) => h("tr", null, r.map((x) => h("td", null, x)))))))));
}

// rows: [label, value, value]. series: names, one or two of them.
function bars(ex) {
  const all = ex.rows.flatMap((r) => r.slice(1));
  const top = Math.max(...all, 0);
  const low = Math.min(...all, 0);
  const span = top - low || 1;
  const at = (v) => ((v - low) / span) * 100;
  const chart = h("div", { class: "bars" });
  if (ex.series.length > 1) add(chart, h("p", { class: "bar-key" }, ex.series.map((name, i) => h("span", null, h("span", { class: `bar-sw s${i + 1}` }), name))));
  for (const [label, ...vals] of ex.rows) {
    add(chart, h("div", { class: "bar-row" }, h("span", { class: "bar-label" }, label), h("div", { class: "bar-lines" }, vals.map((v, i) => {
      const a = at(Math.min(0, v));
      const b = at(Math.max(0, v));
      return h("div", { class: "bar-line", title: `${label}, ${ex.series[i]}: ${num(v, ex.d)}` },
        h("div", { class: "bar-track" }, low < 0 ? h("span", { class: "bar-zero", vars: { "--a": `${at(0)}%` } }) : null, h("span", { class: `bar-fill s${i + 1}${v < 0 ? " is-neg" : ""}`, vars: { "--a": `${a}%`, "--w": `${Math.max(b - a, 0.6)}%` } })),
        h("span", { class: "bar-val" }, num(v, ex.d)));
    }))));
  }
  return frame(ex, chart);
}

// rows: [label, value, "total" or "step"]. Steps start where the last one ended.
function waterfall(ex) {
  let run = 0;
  const parts = ex.rows.map(([label, v, kind]) => {
    const from = kind === "total" ? 0 : run;
    run = kind === "total" ? v : run + v;
    return { label, v, kind, lo: Math.min(from, run), hi: Math.max(from, run) };
  });
  const top = Math.max(...parts.map((p) => p.hi), 0);
  const low = Math.min(...parts.map((p) => p.lo), 0);
  const at = (v) => ((v - low) / (top - low || 1)) * 100;
  return frame(ex, h("div", { class: "bars" }, parts.map((p) => h("div", { class: "bar-row" + (p.kind === "total" ? " is-total" : "") }, h("span", { class: "bar-label" }, p.label),
    h("div", { class: "bar-lines" }, h("div", { class: "bar-line", title: `${p.label}: ${num(p.v, ex.d)}` },
      h("div", { class: "bar-track" }, h("span", { class: `bar-fill ${p.kind === "total" ? "s1" : p.v < 0 ? "s3" : "s2"}`, vars: { "--a": `${at(p.lo)}%`, "--w": `${Math.max(at(p.hi) - at(p.lo), 0.6)}%` } })),
      h("span", { class: "bar-val" }, p.kind === "total" ? num(p.v, ex.d) : `${p.v < 0 ? "-" : "+"}${num(Math.abs(p.v), ex.d)}`)))))));
}

export function exhibitView(ex) {
  return ex.kind === "bars" ? bars(ex) : ex.kind === "waterfall" ? waterfall(ex) : table(ex);
}

export function exhibitText(ex) {
  const head = ex.kind === "bars" ? ["", ...ex.series] : ex.kind === "waterfall" ? ["Step", "Value"] : ex.cols;
  const rows = ex.kind === "waterfall" ? ex.rows.map((r) => r.slice(0, 2)) : ex.rows;
  return [`Exhibit: ${ex.title}${ex.unit ? ` (${ex.unit})` : ""}`, head.join(" | "), ...rows.map((r) => r.join(" | ")), ...(ex.note ? [`Note: ${ex.note}`] : [])];
}
