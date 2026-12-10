// Two decks of fill-in cards share this page. Code recall: the imports, method names, and arguments the four coding
// questions lean on, one line at a time. Fill-ins: the answer to each drill as a whole snippet with gaps.
// A round is a handful of cards. A card you miss comes back before the round ends, and it counts as known once
// two first tries in a row are right. Answers are judged here by comparing text: the build has already
// run every accepted answer in Python.
// A fill-in is answered in one of two ways. Tap, the way for a phone: one gap at a time, with four choices under
// the code, so a round needs one thumb and no keyboard. Type: every gap is a text box.
import { FILES } from "./build.js";
import { B, X, cardState, recallProgress } from "./content.js";
import { add, clear, h, icon, plural, toast } from "./dom.js";
import { tokenRanges } from "./editor.js";
import { S, deckRec, logDay, save } from "./store.js";

// round: cards in a round. showings: a card appears at most this many times in one round. minutes: about how long a round takes.
const DECKS = {
  recall: {
    key: "recall",
    base: "#/learn/recall",
    name: "Code recall",
    up: ["#/learn", "Refresher"],
    unit: "line",
    round: 10,
    showings: 3,
    minutes: 4,
    first: (n) => `The ${n} lines used most`,
    hero: (total) => [
      `${total} lines that the four coding questions lean on. Each card shows a line with a gap, and you type the missing import, method, or argument.`,
      "Autocomplete can finish a name that you have started. It can't tell you which module or which argument, so that part has to come from memory.",
    ],
  },
  fill: {
    key: "fill",
    base: "#/fill",
    name: "Fill-ins",
    up: ["#/drills", "Drills"],
    unit: "snippet",
    round: 5,
    showings: 2,
    minutes: 8,
    tapMinutes: 3,
    first: (n) => `The first ${n} snippets`,
    hero: (total) => [
      `${total} whole answers, one for each drill, with gaps where the method names, the arguments, and the imports go. You fill them in order, the way you would write the answer.`,
      "Tap a choice for each gap to refresh the syntax on your phone, or type the gaps to train your hands. When a snippet comes back clean twice, write the drill of the same name from a blank notebook.",
    ],
  },
};
let D = DECKS.recall; // the deck on the page
const use = (key) => (D = DECKS[key] || DECKS.recall);
const data = () => B()[D.key];
const progress = (groupId) => recallProgress(groupId, D.key);
const units = (n) => plural(n, D.unit);
// Answer by tapping a choice? Only the fill-ins carry choices, and Type in the round or on the deck page turns it off.
const tapping = () => D.key === "fill" && S().settings.fillMode !== "type";
const minutes = () => (tapping() ? D.tapMinutes : D.minutes);
function setMode(mode) {
  S().settings.fillMode = mode;
  save();
}
const GAP = 12; // a gap is at least this many characters wide, so its size gives little away
const PLAIN = { spellcheck: "false", autocomplete: "off", autocapitalize: "none", autocorrect: "off", enterkeyhint: "done" };
const STATE = { known: ["check", "Known"], once: ["half", "Right once"], missed: ["cross", "Missed last time"], new: ["ring", "Not tried yet"] };

const group = (id) => data().groups.find((g) => g.id === id);
const lower = (s) => s[0].toLowerCase() + s.slice(1);
const series = (items) => (items.length < 3 ? items.join(" and ") : `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`);
const ordinal = (n) => ["first", "second", "third"][n - 1] || `${n}th`;

// The saved rounds name cards by id. Drop any id the deck no longer has.
function record() {
  const rec = deckRec(D.key);
  const keep = (ids) => (ids || []).filter((id) => X.card[id]);
  const r = rec.round;
  if (r) {
    r.ids = keep(r.ids);
    r.queue = keep(r.queue);
    if (r.shown && !X.card[r.shown.id]) r.shown = null;
    if (!r.ids.length) rec.round = null;
  }
  if (rec.last) {
    rec.last.ids = keep(rec.last.ids);
    if (!rec.last.ids.length) rec.last = null;
  }
  return rec;
}

// ---- dealing a round -----------------------------------------------------------------------------
// Up to 5 cards you missed, then new cards in the order the deck deals them, then cards that were right
// once, then the rest. Within a kind, the card you saw longest ago comes first.
function deal(groupId) {
  const rec = deckRec(D.key);
  const pool = data().cards.filter((c) => !groupId || c.group === groupId);
  const by = { missed: [], new: [], once: [], known: [] };
  for (const c of pool) by[cardState(c)].push(c);
  const seen = (c) => rec.cards[c.id]?.last || 0;
  for (const kind of Object.keys(by)) by[kind].sort((a, b) => seen(a) - seen(b) || a.deal - b.deal);
  const size = Math.min(D.round, pool.length);
  const cards = [];
  const mix = { missed: 0, new: 0, once: 0, known: 0 };
  const take = (kind, most) => {
    while (most-- > 0 && cards.length < size && by[kind].length) {
      cards.push(by[kind].shift());
      mix[kind]++;
    }
  };
  take("missed", Math.ceil(D.round / 2));
  take("new", size);
  take("once", size);
  take("missed", size);
  take("known", size);
  return { ids: cards.map((c) => c.id), mix };
}

function begin(groupId) {
  const rec = deckRec(D.key);
  const { ids } = deal(groupId);
  rec.round = { n: rec.rounds + 1, group: groupId || null, ids, queue: [...ids], first: {}, tries: {}, back: {}, shown: null, known0: progress().known, started: Date.now() };
  save();
}

// What the next round holds, in words.
function mixText(mix, n) {
  const size = mix.missed + mix.new + mix.once + mix.known;
  if (mix.new === size) return n === 1 ? D.first(size) : `${plural(size, `new ${D.unit}`)}`;
  if (mix.missed === size) return `${units(size)} you missed`;
  if (mix.once === size) return `${units(size)} to confirm`;
  if (mix.known === size) return `${units(size)} you know, oldest first`;
  return series([mix.missed && `${mix.missed} you missed`, mix.new && `${mix.new} new`, mix.once && `${mix.once} to confirm`, mix.known && `${mix.known} you know`].filter(Boolean));
}

// The page title of a round. The back link beside it already names the deck, so that part is for the tab title.
const roundTitle = (r) => [h("span", { class: "vh" }, `${D.name}: `), `Round ${r.n}` + (r.group ? `: ${lower(group(r.group).title)}` : "")];

// One line about a deck, for the pages that link to it.
export function deckTeaser(key) {
  const was = D;
  use(key);
  const rec = record();
  const prog = progress();
  const n = rec.rounds + 1;
  let title;
  if (rec.round) title = `Round ${rec.round.n} is in progress`;
  else if (prog.known === prog.total) title = `Every ${D.unit} is known`;
  else title = `Round ${n}: ${lower(mixText(deal().mix, n))}`;
  const out = { total: prog.total, known: prog.known, title, meta: `${D.round} cards, about ${minutes()} minutes`, end: standing(prog), current: !!rec.round };
  D = was;
  return out;
}
export const recallTeaser = () => deckTeaser("recall");

// ---- the code on a card ----------------------------------------------------------------------------
// A card's code as lines of pieces. A piece is [text, syntax class], or a gap: { gap, pre, post }.
// pre and post are the punctuation marks that touch the gap (the dot before it, the bracket after it),
// kept with it so that a narrow screen never wraps between them.
// The syntax colors come from the complete line, so a gap inside a string leaves the quotes colored.
function layout(card) {
  if (card.lines) return card.lines;
  let full = "";
  const owner = []; // for each character: the gap whose answer it belongs to, or -1
  let g = 0;
  for (const p of card.parts) {
    const text = typeof p === "string" ? p : p.a[0];
    const who = typeof p === "string" ? -1 : g++;
    for (let i = 0; i < text.length; i++) owner.push(who);
    full += text;
  }
  const cls = new Array(full.length).fill("");
  for (const [from, to, name] of tokenRanges(full)) cls.fill(name, from, to);
  const lines = [[]];
  let at = 0;
  while (at < full.length) {
    if (full[at] === "\n") {
      lines.push([]);
      at++;
      continue;
    }
    let end = at + 1;
    while (end < full.length && full[end] !== "\n" && owner[end] === owner[at] && (owner[at] >= 0 || cls[end] === cls[at])) end++;
    lines.at(-1).push(owner[at] >= 0 ? { gap: owner[at], pre: null, post: null } : [full.slice(at, end), cls[at]]);
    at = end;
  }
  const mark = /[^\w\s]/; // punctuation
  for (const line of lines) {
    line.forEach((piece, i) => {
      if (Array.isArray(piece)) return;
      const prev = line[i - 1];
      const next = line[i + 1];
      if (Array.isArray(prev) && mark.test(prev[0].at(-1) || "")) {
        piece.pre = [prev[0].at(-1), prev[1]];
        prev[0] = prev[0].slice(0, -1);
      }
      if (Array.isArray(next) && mark.test(next[0][0] || "")) {
        piece.post = [next[0][0], next[1]];
        next[0] = next[0].slice(1);
      }
    });
  }
  return (card.lines = lines.map((line) => line.filter((piece) => !Array.isArray(piece) || piece[0])));
}

// Where a line of code may wrap on a narrow screen: before a dot, and after an opening bracket.
function breakable(text) {
  const out = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const cut = text[i] === "." ? i : text[i] === "(" || text[i] === "[" ? i + 1 : 0;
    if (cut > from) {
      out.push(text.slice(from, cut), document.createElement("wbr"));
      from = cut;
    }
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

const SOLID = /tok-(string|number|comment)/; // these stay in one piece when a line wraps

// fill(n) returns what goes in gap n: a text box while you answer, the marked answer afterwards.
function codeBlock(card, fill, extra = "") {
  const el = h("div", { class: "rc-code " + extra });
  for (const line of layout(card)) {
    const row = h("div", { class: "rc-ln" });
    line.forEach((piece, i) => {
      if (!Array.isArray(piece)) {
        const side = (x) => (x ? (x[1] ? h("span", { class: x[1] }, x[0]) : x[0]) : null);
        const filled = fill(piece.gap);
        // the line may wrap before the gap and what is attached to it, but not inside that group
        if (row.childNodes.length && (!piece.pre || piece.pre[0] === ".")) row.append(document.createElement("wbr"));
        if (Array.isArray(filled)) add(row, side(piece.pre), filled, side(piece.post));
        else row.append(h("span", { class: "rc-keep" }, side(piece.pre), filled, side(piece.post)));
        if (piece.post && "([".includes(piece.post[0])) row.append(document.createElement("wbr"));
        return;
      }
      let [text, cls] = piece;
      if (i === 0) {
        // the indent is its own element: a wrapped line continues past it, and a phone draws it at half width
        const indent = text.length - text.trimStart().length;
        row.style.setProperty("--in", indent);
        if (indent) row.append(h("span", { class: "rc-indent" }, text.slice(0, indent)));
        text = text.slice(indent);
        if (!text) return;
      }
      const soft = !SOLID.test(cls);
      if (soft && text[0] === "." && row.childNodes.length) row.append(document.createElement("wbr"));
      const kids = soft ? breakable(text) : [text];
      add(row, cls ? h("span", { class: cls }, kids) : kids);
    });
    el.append(row);
  }
  return el;
}

const gapWidth = (gap) => Math.max(gap.w || GAP, ...gap.a.map((a) => a.length + 1));
// Typed text and code, made comparable: no spaces, one kind of quote, and a plain hyphen.
// A phone keyboard may turn quotes into curly ones and a hyphen into a dash as you type.
const squash = (s) =>
  String(s ?? "")
    .replace(/\s+/g, "")
    .replace(/['\u2018\u2019\u201c\u201d]/g, '"')
    .replace(/[\u2212\u2013\u2014]/g, "-");

// Which accepted answer the typed text is: its position in gap.a, or -1 for none.
// Typing the neighbors again still counts: ".fillna(" for the gap in x.____(0), "left" with its quotes,
// or "sklearn.impute" for the gap in from sklearn.____ import. The answer itself has to be exact.
const NEAR = 30; // how many characters on each side may be typed again
function match(gap, typed) {
  const t = squash(typed);
  if (!t) return -1;
  const fold = (s) => (gap.ci ? s.toLowerCase() : s);
  const pre = squash(gap.before);
  const post = squash(gap.after);
  for (const [i, answer] of gap.a.entries()) {
    for (let b = 0; b <= Math.min(NEAR, pre.length); b++) {
      for (let e = 0; e <= Math.min(NEAR, post.length); e++) {
        if (fold(t) === fold((b ? pre.slice(-b) : "") + squash(answer) + post.slice(0, e))) return i;
      }
    }
  }
  return -1;
}

const onlyCaps = (gap, typed) => gap.a.some((a) => squash(typed) !== squash(a) && squash(typed).toLowerCase() === squash(a).toLowerCase());

// A gap after the check: the answer, marked. If you missed it, what you typed comes first, struck through.
// An empty gap gets a dashed box when the other gaps were filled in, so you can see which one you skipped.
function answerMark(gap, typed, hit, flagEmpty) {
  const mark = h("mark", { class: "rc-ans" }, gap.a[hit >= 0 ? hit : 0]);
  if (hit >= 0) return mark;
  const was = String(typed ?? "").trim();
  if (!was && !flagEmpty) return mark;
  return [
    h("span", { class: "vh" }, was ? " You typed " : " You left this gap empty. "),
    was ? h("del", { class: "rc-was" }, was) : h("span", { class: "rc-was is-empty", "aria-hidden": "true" }),
    h("span", { class: "vh" }, " The answer is "),
    mark,
  ];
}

// ---- answering by tap ------------------------------------------------------------------------------
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// A long name on a choice may wrap after an underscore or before a capital: feature_ importances_, RandomForest Classifier.
function wrappable(text) {
  const out = [];
  let from = 0;
  for (let i = 1; i < text.length; i++) {
    if (text[i - 1] === "_" || (/[a-z]/.test(text[i - 1]) && /[A-Z]/.test(text[i]))) {
      out.push(text.slice(from, i), document.createElement("wbr"));
      from = i;
    }
  }
  out.push(text.slice(from));
  return out;
}

// Bring the gap you are on into view. The first gap of a snippet moves the code as little as it can, so the
// question stays on the screen. A later gap moves only when it has left the middle of the screen.
function reveal(box, el, first) {
  requestAnimationFrame(() => {
    const b = box.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    let top = null;
    if (first) {
      if (e.bottom > b.bottom - 12) top = box.scrollTop + (e.bottom - b.bottom) + 48;
    } else if (e.top < b.top + b.height * 0.12 || e.bottom > b.top + b.height * 0.72) top = box.scrollTop + (e.top - b.top) - b.height * 0.38;
    if (top != null) box.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}

// How far along the deck is, in a few words.
function standing(prog) {
  if (prog.known) return `${prog.known} of ${prog.total} known`;
  return prog.new < prog.total ? `${prog.total - prog.new} of ${prog.total} tried` : "";
}

// A fill-in is the answer to a drill: the same job from a blank notebook is the next step.
const drillLink = (card) => (card.task ? h("p", { class: "rc-item-note rc-then" }, "From a blank notebook: ", h("a", { href: `#/task/${card.task}` }, card.title)) : null);
const fullLine = (card, extra) => codeBlock(card, (n) => h("mark", { class: "rc-ans" }, card.gaps[n].a[0]), extra);
const groupTag = (card) => h("span", { class: "q-budget" }, h("span", { class: "nb-n" }, card.group), group(card.group).title);

// ---- the page that lists the deck --------------------------------------------------------------
function dots(cards) {
  const n = { known: 0, once: 0, missed: 0, new: 0 };
  const el = h("span", { class: "rc-dots", role: "img" });
  for (const c of cards) {
    const st = cardState(c);
    n[st]++;
    el.append(h("i", { class: "rc-dot is-" + st }));
  }
  el.setAttribute("aria-label", `${n.known} known, ${n.once} right once, ${n.missed} missed last time, ${n.new} not tried yet`);
  return el;
}

function refItem(card) {
  const [name, label] = STATE[cardState(card)];
  return h(
    "li",
    { class: "rc-item" },
    h("span", { class: "rc-item-mark" }, icon(name, label)),
    h("div", { class: "rc-item-main" }, h("p", { class: "rc-item-prompt" }, card.prompt), fullLine(card, "is-quiet"), h("p", { class: "rc-item-note muted" }, card.note), drillLink(card)),
  );
}

// Tap or Type, for the fill-ins. The choice is kept with the settings, so the next visit starts the same way.
function modeSwitch(after) {
  if (D.key !== "fill") return null;
  const tap = tapping();
  const choice = (mode, label) => {
    const input = h("input", { type: "radio", name: "fill-mode", value: mode, onchange: () => (setMode(mode), after()) });
    input.checked = tap === (mode === "tap");
    return h("label", null, input, h("span", null, label));
  };
  return h(
    "div",
    { class: "rc-mode" },
    h("div", { class: "seg", role: "radiogroup", "aria-label": "How you answer" }, choice("tap", "Tap"), choice("type", "Type")),
    h("p", { class: "rc-mode-note muted" }, tap ? "Four choices for each gap. It takes one thumb and no keyboard." : "A text box for each gap, and no choices. It is slower, and closer to the test."),
  );
}

export function deckView(root, key = "recall") {
  use(key);
  const deck = data();
  const remode = () => {
    draw();
    root.querySelector(".rc-mode input:checked")?.focus({ preventScroll: true });
  };

  const go = (groupId) => {
    begin(groupId);
    location.hash = D.base + "/round";
  };

  function nextCard(rec, prog) {
    const r = rec.round;
    if (r) {
      const left = r.queue.length;
      return h(
        "section",
        { class: "next" },
        h("p", { class: "next-where" }, `Round ${r.n} is in progress`),
        h("h2", { class: "next-title" }, left ? `${plural(left, "card")} to go` : "Every card is answered"),
        h("p", { class: "next-meta" }, r.group ? `${group(r.group).title} only. Your answers so far are saved.` : "Your answers so far are saved."),
        h("a", { class: "btn btn-go", href: D.base + "/round" }, left ? "Continue the round" : "See your results"),
        left ? modeSwitch(remode) : null,
        h(
          "button",
          {
            class: "link-btn rc-drop",
            type: "button",
            onclick: () => {
              rec.round = null;
              save();
              draw();
              root.querySelector(".next .btn-go")?.focus({ preventScroll: true });
            },
          },
          "Drop this round",
        ),
      );
    }
    const n = rec.rounds + 1;
    const allKnown = prog.known === prog.total;
    const last = rec.last;
    return h(
      "section",
      { class: "next" },
      h("p", { class: "next-where" }, allKnown ? `Every ${D.unit} is known` : n === 1 ? "Start here, round 1" : `Next, round ${n}`),
      h("h2", { class: "next-title" }, allKnown ? `All ${units(prog.total)}, twice in a row` : mixText(deal().mix, n)),
      h("p", { class: "next-meta" }, allKnown ? "A round now and then keeps them warm until the test." : `${Math.min(D.round, prog.total)} cards, about ${minutes()} minutes.`),
      h("button", { class: "btn btn-go", type: "button", onclick: () => go() }, `Start round ${n}`),
      modeSwitch(remode),
      last
        ? h("p", { class: "next-hint" }, `Round ${last.n}: ${last.ids.filter((id) => last.first[id]).length} of ${last.ids.length} right on the first try. `, h("a", { href: D.base + "/round" }, "See it again"))
        : null,
    );
  }

  function draw() {
    const rec = record();
    const prog = progress();
    const page = h(
      "div",
      { class: "learn recall" },
      h(
        "section",
        { class: "hero" },
        h(
          "div",
          { class: "hero-text" },
          h("a", { class: "back", href: D.up[0] }, icon("back"), D.up[1]),
          h("h1", { class: "display" }, D.name),
          D.hero(prog.total).map((text) => h("p", { class: "hero-sub" }, text)),
          D.key === "fill" ? h("p", { class: "hero-sub" }, "For single lines, ", h("a", { href: "#/learn/recall" }, "code recall"), ` has ${B().recall.cards.length} cards in 4-minute rounds.`) : null,
        ),
        nextCard(rec, prog),
      ),
      h(
        "section",
        { class: "rc-deck" },
        h("h2", { class: "h-sec" }, "The deck"),
        h(
          "p",
          { class: "muted sec-note" },
          `${prog.known} of ${units(prog.total)} known${prog.once ? `, and ${prog.once} right once` : ""}. Each dot is a card, and only the first try at a card in a round counts. `,
          D.key === "fill" ? "A snippet counts as right when every gap is right." : ["Pages 2 to 5 of ", h("a", { href: FILES.pdf, target: "_blank", rel: "noopener" }, "the cheatsheet"), " cover the same four questions."],
        ),
        h(
          "p",
          { class: "rc-legend" },
          h("span", null, h("i", { class: "rc-dot is-known" }), "Known: two first tries in a row"),
          h("span", null, h("i", { class: "rc-dot is-once" }), "Right once"),
          h("span", null, h("i", { class: "rc-dot is-missed" }), "Missed last time"),
          h("span", null, h("i", { class: "rc-dot is-new" }), "Not tried yet"),
        ),
      ),
    );
    for (const g of deck.groups) {
      const cards = deck.cards.filter((c) => c.group === g.id);
      const n = progress(g.id);
      const list = h("ol", { class: "rc-list" });
      const ref = h("details", { class: "ref rc-ref" }, h("summary", null, `Read the ${units(cards.length)}`), list);
      ref.addEventListener("toggle", () => {
        if (ref.open && !list.childElementCount) for (const c of cards) list.append(refItem(c));
      });
      add(
        page,
        h(
          "section",
          { class: "rc-group" },
          h("h3", { class: "rc-group-title" }, h("span", { class: "nb-n" }, g.id), g.title),
          h("p", { class: "muted rc-group-note" }, g.blurb),
          h(
            "div",
            { class: "rc-row" },
            dots(cards),
            h("span", { class: "rc-count" }, `${n.known} of ${n.total} known`),
            rec.round ? null : h("button", { class: "btn btn-small", type: "button", onclick: () => go(g.id) }, `Practice ${lower(g.title)}`),
          ),
          ref,
        ),
      );
    }
    clear(root).append(page);
  }

  draw();
  return () => {};
}

// ---- a round ---------------------------------------------------------------------------------------
export function roundView(root, key = "recall") {
  use(key);
  const rec = record();
  if (!rec.round && !rec.last) {
    location.replace(D.base);
    return () => {};
  }
  const title = h("h1", { class: "quiz-title" });
  const steps = h("ol", { class: "quiz-steps" });
  const stage = h("div", { class: "quiz-stage" });
  const live = h("p", { class: "vh", role: "status" });
  const back = () => h("a", { class: "back", href: D.base }, icon("back"), D.name);
  let turn = 0; // goes up each time the stage is drawn again, so a tap that was still settling is dropped
  let keys = null;
  const listen = (fn) => {
    if (keys) document.removeEventListener("keydown", keys);
    keys = fn;
    if (fn) document.addEventListener("keydown", fn);
  };

  function paintSteps(r) {
    const now = r.shown ? r.shown.id : r.queue[0];
    clear(steps);
    r.ids.forEach((id, i) => {
      const first = r.first[id];
      if (first == null) steps.append(h("li", { class: id === now ? "is-now" : "" }, h("span", { class: "vh" }, `Card ${i + 1}`)));
      else steps.append(h("li", { class: (first ? "is-hit" : "is-miss") + (id === now && !r.shown ? " is-back" : "") }, icon(first ? "check" : "cross", `Card ${i + 1}: ${first ? "right" : "missed"} on the first try`)));
    });
  }

  const countLine = (r, card, nth) => h("p", { class: "q-count" }, nth === 1 ? `Card ${r.ids.indexOf(card.id) + 1} of ${r.ids.length}` : `${ordinal(nth).replace(/^./, (c) => c.toUpperCase())} try at a card you missed`, groupTag(card));

  // ---- a card, waiting for an answer ---------------------------------------------------------------
  function ask(r, focus) {
    turn++;
    listen(null);
    if (tapping()) return askTap(r);
    const card = X.card[r.queue[0]];
    const nth = (r.tries[card.id] || 0) + 1;
    const boxes = [];
    let warned = false;
    const problem = h("p", { class: "q-problem", role: "alert", hidden: true });
    const values = () => boxes.map((box) => box.value);
    const say = (text, box) => {
      problem.textContent = text;
      problem.hidden = false;
      box.focus();
    };
    const code = codeBlock(card, (n) => {
      const box = h("input", { class: "rc-gap", type: "text", "aria-label": card.gaps.length > 1 ? `Gap ${n + 1} of ${card.gaps.length}` : "The missing piece", vars: { "--w": gapWidth(card.gaps[n]) } });
      for (const [k, v] of Object.entries(PLAIN)) box.setAttribute(k, v);
      // Enter in a filled gap moves to the next empty one. With nothing left to fill, it checks.
      box.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.isComposing) return;
        const open = boxes.find((x) => !x.value.trim());
        if (box.value.trim() && open) {
          e.preventDefault();
          open.focus();
        }
      });
      box.addEventListener("input", () => {
        problem.hidden = true;
        warned = false;
      });
      boxes.push(box);
      return box;
    });
    const many = boxes.length > 1;
    const form = h(
      "form",
      {
        class: "rc-form",
        onsubmit: (e) => {
          e.preventDefault();
          const open = boxes.filter((box) => !box.value.trim());
          if (open.length === boxes.length) return say(`Type what goes in the ${many ? "gaps" : "gap"}. If nothing comes to mind, use "Show the ${D.unit}".`, boxes[0]);
          // a stray Enter should not cost a first try: ask once before checking with a gap left empty
          if (open.length && !warned) {
            warned = true;
            return say(`${open.length === 1 ? "One gap is" : `${open.length} gaps are`} still empty. Fill ${open.length === 1 ? "it" : "them"} in, or check again to go on without.`, open[0]);
          }
          check(values());
        },
      },
      code,
      problem,
      h(
        "div",
        { class: "q-actions" },
        h("button", { class: "btn btn-go", type: "submit" }, "Check"),
        h("button", { class: "link-btn", type: "button", onclick: () => check(values()) }, `Show the ${D.unit}`),
        h("span", { class: "rc-keys muted" }, many ? "Enter moves to the next gap, then checks." : "Enter checks."),
      ),
    );
    clear(stage);
    add(stage, countLine(r, card, nth), h("h2", { class: "rc-prompt" }, card.prompt), form);
    if (focus) boxes[0].focus({ preventScroll: true });
  }

  // ---- the same card on a phone: one gap at a time, four choices under the code -----------------------
  // The first tap at a gap is the answer that counts. After a wrong tap the right choice is marked, and
  // tapping it moves on, so every gap ends with the right piece under your thumb.
  function askTap(r) {
    const mine = turn;
    const card = X.card[r.queue[0]];
    const nth = (r.tries[card.id] || 0) + 1;
    const gaps = card.gaps;
    const picks = gaps.map(() => null);
    const slots = [];
    const code = codeBlock(card, (n) => (slots[n] = h("span", { class: "tap-gap" })), "tap-code");
    const body = h("div", { class: "tap-body" }, countLine(r, card, nth), h("h2", { class: "tap-prompt" }, card.prompt), code);
    const where = h("p", { class: "tap-ask" });
    const grid = h("div", { class: "tap-choices", role: "group" });
    let at = 0;
    let busy = false;
    let chips = [];
    let opens = 0; // new choices take taps a moment after they appear, so a double tap can't answer the next gap

    function step() {
      const right = gaps[at].a[0];
      let missed = false;
      let answer = null;
      opens = at ? performance.now() + 200 : 0;
      slots[at].classList.add("is-now");
      reveal(body, slots[at], at === 0);
      where.textContent = `Gap ${at + 1} of ${gaps.length}`;
      where.classList.remove("is-miss");
      grid.setAttribute("aria-label", `Choices for gap ${at + 1} of ${gaps.length}`);
      chips = shuffle([right, ...gaps[at].o]).map((text, i) => {
        const chip = h("button", { class: "tap-chip", type: "button" }, h("span", { class: "tap-key", "aria-hidden": "true" }, String(i + 1)), h("span", { class: "tap-word" }, wrappable(text)));
        if (text === right) answer = chip;
        chip.addEventListener("click", () => {
          if (busy || chip.disabled || mine !== turn || performance.now() < opens) return;
          picks[at] ??= text;
          if (text !== right) {
            missed = true;
            chip.disabled = true;
            chip.classList.add("is-wrong");
            answer.classList.add("is-answer");
            where.textContent = "Not that one. Tap the marked answer to go on.";
            where.classList.add("is-miss");
            live.textContent = `Not ${text}. The answer is ${right}.`;
            navigator.vibrate?.(25);
            return;
          }
          busy = true;
          chip.classList.add("is-right");
          slots[at].className = "tap-gap " + (missed ? "is-miss" : "is-hit");
          slots[at].textContent = right;
          setTimeout(
            () => {
              if (mine !== turn) return;
              busy = false;
              if (++at < gaps.length) step();
              else check(picks, picks.map((pick, i) => (pick === gaps[i].a[0] ? 0 : -1)));
            },
            missed ? 380 : 150,
          );
        });
        return chip;
      });
      add(clear(grid), chips);
    }

    clear(stage);
    add(stage, body, h("div", { class: "tap-tray" }, where, grid));
    listen((e) => {
      const n = "1234".indexOf(e.key);
      if (n >= 0 && !e.metaKey && !e.ctrlKey && !e.altKey) chips[n]?.click();
    });
    step();
  }

  // values: what went into each gap. hits: which accepted answer each one is, when the caller already knows.
  function check(values, given) {
    const r = rec.round;
    if (!r || r.shown || !r.queue.length) return;
    const card = X.card[r.queue[0]];
    const hits = given || card.gaps.map((gap, i) => match(gap, values[i]));
    const ok = hits.every((x) => x >= 0);
    const n = (r.tries[card.id] = (r.tries[card.id] || 0) + 1);
    let known = false;
    if (n === 1) {
      // only the first try at a card in a round goes on its record
      r.first[card.id] = ok;
      const c = (rec.cards[card.id] ||= { seen: 0, streak: 0, misses: 0, last: 0 });
      c.seen++;
      c.last = Date.now();
      if (ok) c.streak++;
      else {
        c.streak = 0;
        c.misses++;
      }
      known = ok && c.streak === 2;
      logDay({ a: 1, c: ok ? 1 : 0 });
    } else if (ok) r.back[card.id] = n;
    // the queue moves on now, so reloading the page can't count this answer twice
    r.queue.shift();
    const again = !ok && n < D.showings;
    if (again) r.queue.push(card.id);
    r.shown = { id: card.id, values: values.map((v) => String(v).trim().slice(0, 60)), hits, ok, n, again, known, answered: values.some((v) => String(v).trim()), caps: card.gaps.some((gap, i) => hits[i] < 0 && !gap.ci && onlyCaps(gap, values[i])) };
    save();
    show();
    live.textContent = ok ? "Correct." : r.shown.answered ? `Not this time. The ${D.unit} is shown with the answer marked.` : `No answer. The ${D.unit} is shown with the answer marked.`;
  }

  // ---- the same card, with the answer ---------------------------------------------------------------
  function feedback(r, focus) {
    const s = r.shown;
    const card = X.card[s.id];
    const right = s.hits.filter((x) => x >= 0).length;
    let head;
    if (s.ok) head = h("p", { class: "verdict is-hit" }, icon("check"), s.n === 1 ? "Correct." : `Correct on the ${ordinal(s.n)} try.`);
    else if (!s.answered) head = h("p", { class: "verdict is-miss" }, icon("ring"), `No answer. This is the ${D.unit}.`);
    else head = h("p", { class: "verdict is-miss" }, icon("cross"), card.gaps.length > 1 ? `Not this time. ${right} of ${card.gaps.length} gaps right.` : "Not this time.");
    const after = [];
    if (s.caps) after.push("Check the capitals: case matters in Python.");
    if (s.known) after.push(`That is two first tries in a row, so this ${D.unit} now counts as known.`);
    if (!s.ok) after.push(s.again ? (r.queue.length === 1 ? "This card comes back next." : "This card comes back before the round ends.") : "That was its last showing in this round. It opens the next one.");
    const nextBtn = h("button", { class: "btn btn-go", type: "button", onclick: next }, r.queue.length ? "Next card" : "See your results");
    turn++;
    listen(null);
    clear(stage);
    if (tapping()) {
      // the whole snippet stays in view above, and the verdict and Next sit where the choices were
      add(
        stage,
        h("div", { class: "tap-body" }, countLine(r, card, s.n), h("h2", { class: "tap-prompt" }, card.prompt), codeBlock(card, (n) => answerMark(card.gaps[n], s.values[n], s.hits[n], s.answered), "tap-code")),
        h("div", { class: "tap-tray is-done" }, head, h("p", { class: "tap-note" }, card.note), after.map((t) => h("p", { class: "rc-after muted" }, t)), nextBtn),
      );
      if (focus) nextBtn.focus({ preventScroll: true });
      return;
    }
    add(
      stage,
      countLine(r, card, s.n),
      h("h2", { class: "rc-prompt" }, card.prompt),
      codeBlock(card, (n) => answerMark(card.gaps[n], s.values[n], s.hits[n], s.answered)),
      h("div", { class: "q-feedback" }, head, h("p", { class: "rc-note" }, card.note), after.map((t) => h("p", { class: "rc-after muted" }, t))),
      h("div", { class: "quiz-next" }, nextBtn),
    );
    if (focus) nextBtn.focus({ preventScroll: true });
  }

  function next() {
    rec.round.shown = null;
    save();
    show();
    window.scrollTo(0, 0);
  }

  function finish() {
    const r = rec.round;
    rec.rounds = Math.max(rec.rounds, r.n);
    const prog = progress();
    rec.last = { n: r.n, group: r.group, ids: r.ids, first: r.first, back: r.back, known0: r.known0, known1: prog.known, once1: prog.once, ended: Date.now() };
    rec.round = null;
    save();
    toast(`Round ${r.n} done`);
    results();
  }

  // ---- the round, card by card --------------------------------------------------------------------
  function results() {
    turn++;
    listen(null);
    document.body.classList.remove("tapping");
    const L = rec.last;
    // the deck as it stood when this round ended
    const prog = { total: progress().total, known: L.known1, once: L.once1 || 0 };
    const right = L.ids.filter((id) => L.first[id]).length;
    const missed = L.ids.length - right;
    const fixed = L.ids.filter((id) => !L.first[id] && L.back[id]).length;
    const gained = L.known1 - L.known0;
    const lines = [];
    const u = D.unit;
    if (!missed) lines.push(`A clean round: every ${u} was right on the first try.`);
    else if (missed === 1) lines.push(fixed ? `The ${u} you missed came right when it came back.` : `One ${u} stayed out of reach this time.`);
    else if (fixed === missed) lines.push(`All ${missed} ${u}s you missed came right when they came back.`);
    else if (fixed) lines.push(`${fixed} of the ${missed} ${u}s you missed came right when they came back.`);
    else lines.push(`${missed} ${u}s stayed out of reach this time.`);
    if (missed) lines.push(`Missed ${u}s come back first, so the next round opens with ${missed === 1 ? "it" : "them"}.`);
    const one = prog.once === 1;
    if (prog.known === prog.total) lines.push(`You know all ${prog.total} ${u}s. A round now and then keeps them warm until the test.`);
    else {
      if (prog.known) lines.push(`You know ${prog.known} of ${prog.total} ${u}s` + (gained > 0 ? `, ${gained} more than before this round.` : ".") + (gained < 0 ? ` ${units(-gained)} you knew slipped this time.` : ""));
      if (prog.once) lines.push(prog.known ? `${plural(prog.once, `more ${u}`)} ${one ? "is" : "are"} right once, one first try away from known.` : `${units(prog.once)} ${one ? "is" : "are"} right once. One more right first try and ${one ? "it counts" : "they count"} as known.`);
    }

    const list = h("ol", { class: "res-list" });
    for (const id of L.ids) {
      const card = X.card[id];
      const ok = !!L.first[id];
      list.append(
        h(
          "li",
          { class: ok ? "is-hit" : "is-miss" },
          h(
            "details",
            null,
            h("summary", null, h("span", { class: "res-mark" }, icon(ok ? "check" : "cross", ok ? "Right on the first try" : "Missed on the first try")), h("span", { class: "res-title" }, card.prompt), h("span", { class: "res-ans muted" }, ok ? "" : L.back[id] ? `right on the ${ordinal(L.back[id])} try` : "")),
            h("div", { class: "res-code" }, fullLine(card, "is-quiet"), h("p", { class: "rc-item-note muted" }, card.note), drillLink(card)),
          ),
        ),
      );
    }
    const againLabel = L.group ? `Another ${lower(group(L.group).title)} round` : "Another round";
    clear(root).append(
      h(
        "div",
        { class: "quiz quiz-results" },
        h("header", { class: "quiz-head" }, back(), h("h1", { class: "quiz-title" }, roundTitle(L))),
        h("h2", { class: "display" }, `${right} of ${L.ids.length} right`),
        lines.map((t) => h("p", { class: "res-line" }, t)),
        h("p", { class: "muted rc-rule" }, `The score counts the first try at each card. A ${D.unit} is known when two first tries in a row are right.`),
        h(
          "div",
          { class: "res-actions" },
          h(
            "button",
            {
              class: "btn btn-go",
              type: "button",
              onclick: () => {
                begin(L.group);
                mount();
                show();
                window.scrollTo(0, 0);
              },
            },
            againLabel,
          ),
          h("a", { class: "btn", href: D.base }, `Back to ${lower(D.name)}`),
        ),
        h("h3", { class: "h-sec" }, "Card by card"),
        h("p", { class: "muted sec-note" }, `Open a row to read the ${D.unit} again.`),
        list,
      ),
    );
    // the button that led here is gone, so the keyboard starts again from the top of the page
    root.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // Tap and Type are two pages around the same round. Tap fills the screen: a slim bar, the code, and the
  // choices at the bottom, within reach of a thumb. The site's header is hidden until the round is left.
  function mount() {
    const tap = tapping();
    document.body.classList.toggle("tapping", tap);
    title.className = tap ? "vh" : "quiz-title";
    steps.className = tap ? "tap-steps" : "quiz-steps";
    stage.className = tap ? "tap-stage" : "quiz-stage";
    const swap = (mode, label) =>
      h(
        "button",
        {
          class: tap ? "tap-switch" : "link-btn rc-swap",
          type: "button",
          onclick: () => {
            setMode(mode);
            mount();
            show();
          },
        },
        label,
      );
    if (tap) clear(root).append(h("div", { class: "tap" }, h("header", { class: "tap-bar" }, back(), title, steps, swap("type", "Type")), stage, live));
    else clear(root).append(h("div", { class: "quiz rc-round" }, h("header", { class: "quiz-head" }, back(), title, D.key === "fill" ? swap("tap", "Tap instead") : null, steps), stage, live));
  }

  function show(focus = true) {
    const r = rec.round;
    if (!r) return results();
    add(clear(title), roundTitle(r));
    paintSteps(r);
    if (r.shown) feedback(r, focus);
    else if (r.queue.length) ask(r, focus);
    else finish();
  }

  let seconds = 0;
  const iv = setInterval(() => {
    if (document.visibilityState !== "visible" || !rec.round) return;
    if (++seconds % 5 === 0) logDay({ s: 5 });
  }, 1000);

  if (rec.round) mount();
  show();
  return () => {
    clearInterval(iv);
    turn++;
    listen(null);
    document.body.classList.remove("tapping");
  };
}
