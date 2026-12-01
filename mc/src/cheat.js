// The cheat sheet: three pages to read once before you walk in, on screen or on paper.
// Nothing here is new. The frameworks come from the recall cards, the cases from their own pages,
// and the lines about you from the playbook and Q&A. Names of people come from your Panel notes,
// which stay in this browser.
import { CARDS } from "./content/cards.js";
import { CASES, countWord } from "./content/cases.js";
import { AUDIT, CASE_PICKS, FACTS, FRAMES, LINES, MOVES, NUMBERS, OTHER_LINES, QA_CUES } from "./content/cheat.js";
import { MINE, RULES } from "./content/mine.js";
import { DAY } from "./content/plan.js";
import { add, clear, h, icon } from "./dom.js";
import { ARC, ASK, BOARD, DEPLOY, DO, DONT, GAPS, INTRO, LENSES, STUCK, THREE, ZONES } from "./playbook.js";
import { panelTime, S } from "./store.js";
import { jump } from "./ui.js";

const card = (id) => CARDS.find((c) => c.id === id);
const flat = (a) => (Array.isArray(a) ? a.join(" ") : a);
const sentences = (text) => text.match(/[^.?]+[.?]+/g).map((s) => s.trim());
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const lastSentence = (text) => sentences(text).pop();

// A titled block that never splits across two columns.
const block = (title, ...kids) => h("div", { class: "cs-block" }, h("h3", { class: "cs-h" }, title), kids);
// The same, starting at the top of a column on paper.
const blockTop = (title, ...kids) => h("div", { class: "cs-block cs-top" }, h("h3", { class: "cs-h" }, title), kids);
// Rows of a term and its text.
const kv = (rows, cls = "") => h("dl", { class: "cs-kv " + cls }, rows.filter(Boolean).map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))));
const ul = (items) => h("ul", { class: "cs-ul" }, items.map((t) => h("li", null, t)));
const quote = (text) => h("p", { class: "cs-say" }, text);
const note = (text) => h("p", { class: "cs-note" }, text);

function sheet(id, n, title, ...blocks) {
  return h("section", { class: "sheet", id: "s-" + id }, h("h2", { class: "sheet-title" }, h("span", { class: "sheet-n" }, n), title), h("div", { class: "cs-cols" }, blocks));
}

// The boxes of a drawing, in the order you draw them.
function boxes(d) {
  return Object.values(d.spec.nodes)
    .map((nd, i) => ({ nd, i }))
    .sort((a, b) => a.nd.at - b.nd.at || a.i - b.i)
    .map(({ nd }) => nd.t)
    .join(" · ");
}

function planCase(c) {
  const pick = CASE_PICKS[c.id];
  const key = sentences(c.insight.text);
  // the numbers of a case: its picked figures, then a talk point, then the bar under one of its drawings
  const nums = [
    ...pick.nums.map((k) => c.numbers.find((x) => x.k === k)).map((x) => `${x.k}: ${x.v}.`),
    ...(pick.point ? [c.talk.flatMap((t) => t.points).find((x) => x.startsWith(pick.point))] : []),
    ...(pick.bar ? [c.diagrams.find((d) => d.spec.id === pick.bar).spec.base[0].t] : []),
  ].join(" ");
  return h(
    "div",
    { class: "cs-block cs-case" },
    h("h3", { class: "cs-h" }, `Case ${c.n}. ${c.title}`),
    quote(c.first),
    kv([
      ["Pick", c.options.find((o) => o.pick).name],
      ["Key line", pick.line.map((i) => key[i]).join(" ")],
      ...c.diagrams.slice(0, pick.draw || c.diagrams.length).map((d, i) => [i ? "Then draw" : "Draw", boxes(d)]),
      ["Numbers", nums],
      ["Measure", `Value: ${pick.value}. Bodyguard: ${pick.guard}.`],
      ["First ask", lastSentence(c.summary)],
    ]),
  );
}

function otherCase(c) {
  const key = sentences(c.insight.text).slice(0, OTHER_LINES[c.id]).join(" ");
  return [`${c.n}. ${c.title}`, `${key} Pick: ${lower(c.options.find((o) => o.pick).name.replace(/^[A-C]\.\s*/, ""))}.`];
}

export function cheatView(root) {
  const page = h("div", { class: "page cheat" });
  clear(root).append(page);

  const when = panelTime().toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Singapore" });
  const people = S().panel.filter((p) => p.name.trim());
  const planned = CASES.filter((c) => !c.extra);
  const others = CASES.filter((c) => c.extra);

  add(
    page,
    h(
      "div",
      { class: "cheat-head" },
      h(
        "div",
        null,
        h("h1", { class: "display" }, "Cheat sheet"),
        h("p", { class: "hero-sub" }, "Three pages to read once before you walk in. Nothing here is new: every line comes from the rest of the site."),
        h("p", { class: "cheat-when" }, h("span", { class: "cheat-date" }, when), h("span", { class: "cheat-where" }, " Singapore time. 120 minutes, six people.")),
      ),
      h("div", { class: "cheat-actions btn-row" }, h("button", { class: "btn btn-go", type: "button", onclick: () => window.print() }, icon("file"), "Print, or save as a PDF")),
    ),
    jump([
      ["room", "Run the room"],
      ["cases", "The cases"],
      ["you", "You"],
    ]),

    sheet(
      "room",
      1,
      "Run the room",
      block("If you remember three things", h("ol", { class: "cs-ul cs-ol" }, THREE.map((t) => h("li", null, t)))),
      block("Your introduction, in 60 seconds", quote(INTRO)),
      block(
        "The 120 minutes",
        kv(
          ARC.map((p) => [`${p.l} · ${p.from} to ${p.to}`, [h("b", null, p.name + ". "), p.brief]]),
          "cs-arc",
        ),
      ),
      block("Clarify, with DEPLOY", kv(DEPLOY.map(([, name, q]) => [name, q]))),
      blockTop("A case answer, in ten parts", h("ol", { class: "cs-ul cs-ol" }, MOVES.map(([name, what]) => h("li", null, h("b", null, name + ". "), what)))),
      block(
        "Your frameworks",
        kv(FRAMES.map(([name, id, withNote]) => [name, flat(card(id).a) + (withNote && card(id).note ? " " + card(id).note : "")])),
        note("Use them, and don't announce them. An acronym said aloud sounds rehearsed."),
      ),
      blockTop("As the boss they would want", ul(DO)),
      block("And what to avoid", ul(DONT)),
      block("When it goes wrong", kv(STUCK, "cs-plain")),
      block("The board", ul(["Five zones: " + ZONES, BOARD[0], BOARD[3]])),
    ),

    sheet(
      "cases",
      2,
      "The cases",
      planned.map(planCase),
      block(`${countWord(others.length)} other kinds of case`, kv(others.map(otherCase))),
      block("Lines that carry weight", ul(LINES)),
      block("Facts to have right", kv(FACTS.map(([label, id, withNote]) => [label, flat(card(id).a) + (withNote && card(id).note ? " " + card(id).note : "")]))),
    ),

    sheet(
      "you",
      3,
      "You",
      block("Your numbers", kv(NUMBERS, "cs-nums"), note(AUDIT)),
      block(
        "A case of your own",
        quote(RULES[0]),
        kv(MINE.map((m) => [m.short, [m.headline, " ", h("span", { class: "cs-when" }, "Lead with it when " + lower(m.leadWhen))]])),
        ul([RULES[2], RULES[4], RULES[7]]),
      ),
      block("Questions about you", kv(QA_CUES.map(([, label, cue]) => [label, cue]))),
      block("At the edge of what you know", kv(GAPS.slice(2))),
      people.length
        ? block("The six people", kv(people.map((p) => [p.name, [p.role ? p.role + ". " : "", p.bg]])), h("p", { class: "cs-note" }, "From your Panel notes.", h("span", { class: "cs-private" }, " They stay in this browser.")))
        : h("div", { class: "cs-block cs-private" }, h("h3", { class: "cs-h" }, "The six people"), h("p", { class: "cs-note" }, "Names stay on your device. ", h("a", { href: "#/panel" }, "Add the six people in the Panel page"), ", and they show here.")),
      block("Four lenses in the room", kv(LENSES.map((x) => [x.name, `They listen for ${lower(x.listen)} Ask: ${x.ask}`]))),
      block("Your questions for them", h("ol", { class: "cs-ul cs-ol" }, ASK.map((q) => h("li", null, q))), note("Pick three. Write the answers down in front of them.")),
      block("On the day", ul(DAY.map((d) => d.text))),
    ),
  );
  return () => {};
}
