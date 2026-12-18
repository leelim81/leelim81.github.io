// The method page: the eight moves, the pattern sheet, and what the interview looks like.
import { CONTENT } from "./content.js";
import { h, reveal, put } from "./dom.js";
import { state } from "./store.js";
import { scaled } from "./dial.js";
import { movePanel } from "./home.js";

const mins = (m) => (m % 1 ? m.toFixed(1) : String(m));

export function methodView(view) {
  const forty = scaled(CONTENT.moves, 40);
  const thirty = scaled(CONTENT.moves, 30);
  const mine = state.settings.minutes === 30 ? thirty : forty;
  const f = CONTENT.format;

  put(view, 
    h("h1", null, "Method"),
    h("p", { class: "lede" }, "One route through any technical case. Learn it until you can say where you are at any minute, then bend it to the case in front of you."),
    h("nav", { class: "toc", "aria-label": "On this page" },
      [["moves", "The eight moves"], ["patterns", "Pattern sheet"], ["format", "The interview"], ["scored", "What is scored"], ["senior", "At a senior level"]]
        .map(([id, label]) => h("a", { href: `#/method`, onClick: (e) => {
          e.preventDefault();
          reveal(document.getElementById(id));
        } }, label))),

    h("h2", { id: "moves" }, "The eight moves"),
    h("div", { class: "scroll-x" }, h("table", { class: "budget" },
      h("thead", null, h("tr", null, h("th", null, "Move"), h("th", null, "What it settles"), h("th", { class: "num" }, "40 min"), h("th", { class: "num" }, "30 min"))),
      h("tbody", null, forty.map((m, k) => h("tr", null,
        h("td", null, h("span", { class: "key" }, m.key), m.name), h("td", null, m.line),
        h("td", { class: "num" }, mins(m.minutes)), h("td", { class: "num" }, mins(thirty[k].minutes))))))),
    h("p", { class: "hint" }, "The order can change. An interviewer may ask for the numbers early or skip a move. Follow them, and say which move you are on."),
    mine.map((m) => h("details", { class: "stage" }, h("summary", null, h("span", { class: "st-title" }, h("span", { class: "key" }, m.key), m.name), h("span", { class: "st-time" }, `${mins(m.minutes)} min`)), movePanel(m))),

    h("h2", { id: "patterns" }, "Pattern sheet"),
    h("p", null, "Most cases are one of ten problems. Recognise which one you are in, and the target, the first model, and the test follow."),
    h("div", { class: "patterns" }, CONTENT.patterns.map((p) => h("article", null,
      h("h3", null, p.name), h("p", { class: "eg" }, p.eg),
      h("dl", null,
        h("dt", null, "Predict"), h("dd", null, p.predict),
        h("dt", null, "Start with"), h("dd", null, p.start),
        h("dt", null, "Judge by"), h("dd", null, p.judge),
        h("dt", null, "Watch for"), h("dd", null, p.watch))))),

    h("h2", { id: "format" }, "The interview"),
    h("h3", { class: "sub" }, "First interview, about an hour"),
    h("ol", { class: "track" }, f.first.map(([n, t, note]) => h("li", null, h("b", null, n), h("span", { class: "time" }, t), h("span", { class: "note" }, note)))),
    h("h3", { class: "sub" }, "Final interviews"),
    h("ol", { class: "track" }, f.finals.map(([n, t, note]) => h("li", null, h("b", null, n), h("span", { class: "time" }, t), h("span", { class: "note" }, note)))),
    h("h3", { class: "sub" }, "Case topics candidates report"),
    h("ul", { class: "chips" }, f.topics.map((t) => h("li", null, t))),
    h("h3", { class: "sub" }, "Questions that come up inside the case"),
    h("ul", { class: "chips" }, f.followups.map((t) => h("li", null, t))),
    h("p", null, f.genai),
    h("p", { class: "hint" }, `From public candidate reports and interview guides, read on ${f.checked}. ${f.caveat}`),

    h("h2", { id: "scored" }, "What is scored"),
    h("dl", { class: "scored" }, f.scored.map(([n, t]) => [h("dt", null, n), h("dd", null, t)])),
    h("h3", { class: "sub" }, "Mistakes that cost candidates"),
    h("ul", { class: "plain" }, f.mistakes.map((t) => h("li", null, t))),

    h("h2", { id: "senior" }, "At a senior level"),
    h("ul", { class: "plain" }, CONTENT.senior.map((t) => h("li", null, t))),
  );
}
