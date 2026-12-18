// The cheatsheet: the method, the pattern sheet, and the sums on one page, with the same page as a PDF.
// The content comes from dev/cheat.py. The layout is Ninety's cheatsheet.
import { FILES } from "./build.js";
import { CONTENT } from "./content.js";
import { h, reveal } from "./dom.js";

function block(b) {
  if (b.kind === "p") return h("p", { html: b.html });
  if (b.kind === "trap") return h("p", { class: "cs-trap", html: b.html });
  if (b.kind === "ul" || b.kind === "ol") return h(b.kind, null, b.items.map((it) => h("li", { html: it })));
  if (b.kind === "table") {
    return h("div", { class: "cs-table" }, h("table", null,
      h("thead", null, h("tr", null, b.head.map((x) => h("th", { scope: "col", html: x })))),
      h("tbody", null, b.rows.map((r) => h("tr", null, r.map((x) => h("td", { html: x })))))));
  }
  return null;
}

// Cards flow in two columns; a wide card breaks the flow and takes the full width.
function cardRuns(cards) {
  const out = [];
  let run = [];
  const flush = () => run.length && (out.push(h("div", { class: "cs-cards" }, run)), (run = []));
  for (const c of cards) {
    const el = h("article", { class: "cs-card" + (c.wide ? " is-wide" : "") }, h("h3", null, c.title), c.blocks.map(block));
    if (c.wide) {
      flush();
      out.push(el);
    } else run.push(el);
  }
  flush();
  return out;
}

export function cheatsheetView(root) {
  const secs = CONTENT.cheat.sections;
  const jump = (e, id) => {
    // the route is the hash, so the section links scroll instead of navigating
    e.preventDefault();
    reveal(document.getElementById(`cs-${id}`));
  };
  root.replaceChildren(h("div", { class: "cheat" },
    h("header", { class: "cs-head" },
      h("h1", { class: "display" }, "Cheatsheet"),
      h("p", { class: "hero-sub" }, "What to remember for a technical case: how the interview runs, the eight moves and their minutes, the ten kinds of case, the sums, and short answers for the follow-up questions."),
      h("div", { class: "btn-row cs-actions" },
        h("a", { class: "btn btn-go", href: FILES.pdf, download: "technical-case-cheatsheet.pdf" }, "Download the PDF"),
        h("a", { class: "btn", href: FILES.pdf, target: "_blank", rel: "noopener" }, "Open the PDF")),
      h("p", { class: "muted cs-pdf-note" }, "The PDF is this page on A4, one section to a page, for printing or for a second screen before the interview."),
      h("nav", { class: "cs-jump", "aria-label": "Sections" }, h("ol", null, secs.map((s) => h("li", null, h("a", { href: "#/cheatsheet", onclick: (e) => jump(e, s.id) }, s.title)))))),
    secs.map((s, i) => h("section", { class: "cs-sec" + (s.page && i ? " cs-newpage" : ""), id: `cs-${s.id}`, "aria-labelledby": `cs-${s.id}-h` },
      h("div", { class: "cs-sec-head" }, h("h2", { id: `cs-${s.id}-h` }, s.title), h("p", { class: "cs-sub" }, s.sub)),
      cardRuns(s.cards))),
    h("p", { class: "cs-foot muted" }, `Format notes from public candidate reports, read on ${CONTENT.format.checked}. Formats change, so trust your recruiter over this page.`)));
  return () => {};
}
