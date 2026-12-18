// Short drills: follow-up questions, case arithmetic, and reading code.
import { CONTENT } from "./content.js";
import { h, fmt, clock, icon, shuffle, reveal, unit, put, swap } from "./dom.js";
import { state, save, probeKnown } from "./store.js";
import { listenButton, stopSpeaking } from "./media.js";
import { parseNum, numRight, fmtNum } from "./cases.js";

const back = () => h("a", { class: "back", href: "#/drills" }, icon("back", 18), "Drills");

export function drillsView(view) {
  const known = CONTENT.probes.filter((p) => probeKnown(p.id)).length;
  const sums = CONTENT.numbers.filter((x) => state.numbers[x.id]?.ok).length;
  const code = CONTENT.bugs.filter((b) => state.bugs[b.id]).length;
  const row = (href, title, sub, status) => h("li", null, h("a", { class: "case-row", href },
    h("div", { class: "case-main" }, h("h3", null, title), h("p", { class: "case-blurb" }, sub)),
    h("div", { class: "case-state has" }, h("strong", null, status[0]), h("span", null, status[1]))));
  put(view, 
    h("h1", null, "Drills"),
    h("p", { class: "lede" }, "Short sets for the parts of a case that go wrong under pressure: the second question, the arithmetic, and code on a shared screen."),
    h("ul", { class: "case-list" },
      row("#/drills/probes", "Follow-up questions", "The interviewer asks why. You have a minute. Ten questions a round.", [`${known} of ${CONTENT.probes.length}`, "known"]),
      row("#/drills/numbers", "Case arithmetic", "Break-evens, sample sizes, paybacks, and units. Six sums a round, against the clock.", [`${sums} of ${CONTENT.numbers.length}`, "right"]),
      row("#/drills/code", "Live coding and reading code", "How to handle the 15 minutes of live coding, and nine pieces of code with bugs to find.", [`${code} of ${CONTENT.bugs.length}`, "done"])),
  );
}

/* ---------- Follow-up questions ---------- */

export function probesView(view) {
  const topics = [...new Set(CONTENT.probes.map((p) => p.topic))];
  let chosen = new Set();
  let round = null;
  let timer = null;

  function pick() {
    const pool = CONTENT.probes.filter((p) => !chosen.size || chosen.has(p.topic));
    const ranked = shuffle(pool).sort((a, b) => {
      const pa = state.probes[a.id] || { box: 0, seen: 0 };
      const pb = state.probes[b.id] || { box: 0, seen: 0 };
      return pa.box - pb.box || pa.seen - pb.seen;
    });
    return ranked.slice(0, 10);
  }

  function menu() {
    clearInterval(timer);
    swap(view, back(), h("h1", null, "Follow-up questions"),
      h("p", { class: "lede" }, "Answer aloud in under a minute, then compare. A question counts as known after you have it twice in a row."));
    const chips = h("div", { class: "chips pick", role: "group", "aria-label": "Topics" });
    topics.forEach((t) => {
      const all = CONTENT.probes.filter((p) => p.topic === t);
      const b = h("button", { type: "button", "aria-pressed": "false" }, t, h("span", null, `${all.filter((p) => probeKnown(p.id)).length}/${all.length}`));
      b.addEventListener("click", () => {
        if (chosen.has(t)) chosen.delete(t);
        else chosen.add(t);
        b.setAttribute("aria-pressed", String(chosen.has(t)));
      });
      chips.append(b);
    });
    put(view, h("h2", null, "Topics"), h("p", { class: "hint" }, "Pick some, or leave all unpicked for a mix."), chips,
      h("div", { class: "actions" }, h("button", { class: "button primary", type: "button", onClick: () => {
        round = { list: pick(), k: 0, marks: [] };
        card();
      } }, "Start ten questions")));
  }

  function card() {
    stopSpeaking();
    clearInterval(timer);
    const p = round.list[round.k];
    if (!p) return summary();
    let secs = 0;
    const time = h("span", { class: "run-clock solo" }, "0:00");
    timer = setInterval(() => {
      secs += 1;
      time.textContent = clock(secs);
      time.classList.toggle("over", secs > 60);
    }, 1000);
    const after = h("div", { hidden: true });
    const show = h("button", { class: "button primary", type: "button", onClick: () => {
      clearInterval(timer);
      after.hidden = false;
      show.parentElement.remove();
      reveal(after, "nearest");
    } }, "Show a strong answer");
    const mark = (level) => () => {
      const rec = (state.probes[p.id] ||= { box: 0, seen: 0 });
      rec.box = level === 2 ? Math.min(rec.box + 1, 3) : level === 1 ? Math.min(rec.box, 1) : 0;
      rec.seen = Date.now();
      save();
      round.marks.push(level);
      round.k += 1;
      card();
      window.scrollTo(0, 0);
    };
    put(after, 
      h("section", { class: "strong" }, h("p", { class: "who" }, "A strong answer"), h("p", { class: "model" }, p.a)),
      h("p", { class: "hint" }, "How close were you?"),
      h("div", { class: "actions three" },
        h("button", { class: "button", type: "button", onClick: mark(0) }, "Missed"),
        h("button", { class: "button", type: "button", onClick: mark(1) }, "Partly"),
        h("button", { class: "button primary", type: "button", onClick: mark(2) }, "Had it")));
    swap(view, 
      h("div", { class: "round-head" }, h("span", null, `${round.k + 1} of ${round.list.length}`), h("span", null, p.topic), time),
      h("section", { class: "says push" }, h("p", { class: "who" }, "Interviewer"), h("p", { class: "ask big" }, p.q), listenButton(p.q)),
      h("div", { class: "actions sticky" }, show),
      after);
    return undefined;
  }

  function summary() {
    const had = round.marks.filter((m) => m === 2).length;
    const partly = round.marks.filter((m) => m === 1).length;
    swap(view, back(), h("h1", null, "Round done"),
      h("div", { class: "stats" },
        h("div", null, h("strong", null, String(had)), h("span", null, "had it")),
        h("div", null, h("strong", null, String(partly)), h("span", null, "partly")),
        h("div", null, h("strong", null, String(round.marks.length - had - partly)), h("span", null, "missed"))),
      h("p", null, "Missed questions come back first in the next round."),
      h("div", { class: "actions" },
        h("button", { class: "button primary", type: "button", onClick: () => {
          round = { list: pick(), k: 0, marks: [] };
          card();
        } }, "Another ten"),
        h("button", { class: "button", type: "button", onClick: menu }, "Change topics")));
  }

  menu();
  return () => {
    clearInterval(timer);
    stopSpeaking();
  };
}

/* ---------- Case arithmetic ---------- */

export function numbersView(view) {
  let round = null;
  let timer = null;

  function pick() {
    const todo = shuffle(CONTENT.numbers.filter((x) => !state.numbers[x.id]?.ok));
    const done = shuffle(CONTENT.numbers.filter((x) => state.numbers[x.id]?.ok));
    const list = [];
    const kinds = new Set();
    for (const x of [...todo, ...done]) {
      if (list.length === 6) break;
      if (kinds.has(x.kind)) continue;
      kinds.add(x.kind);
      list.push(x);
    }
    return list;
  }

  function card() {
    clearInterval(timer);
    const x = round.list[round.k];
    if (!x) return summary();
    let secs = 0;
    const time = h("span", { class: "run-clock solo" }, "0:00");
    timer = setInterval(() => {
      secs += 1;
      time.textContent = clock(secs);
    }, 1000);
    const input = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": `Your answer in ${x.unit}` });
    const after = h("div");
    const check = h("button", { class: "button primary", type: "submit" }, "Check");
    const form = h("form", { class: "sum-form" }, h("div", { class: "sum-input" }, input, h("span", null, x.unit)), check);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (input.value.trim() === "") return;
      clearInterval(timer);
      const ok = numRight(parseNum(input.value), x.answer, x.tol);
      const rec = (state.numbers[x.id] ||= { ok: false, tries: 0 });
      rec.tries += 1;
      rec.ok = ok || rec.ok;
      save();
      round.marks.push({ ok, secs });
      input.disabled = true;
      check.remove();
      swap(after, 
        h("section", { class: `strong ${ok ? "" : "wrong"}` },
          h("p", { class: "who" }, ok ? "Right" : "Not yet", h("span", { class: "count" }, unit(fmtNum(x.answer, x.d), x.unit))),
          h("ol", { class: "steps" }, x.steps.map((s) => h("li", null, s)))),
        h("div", { class: "actions sticky" }, h("button", { class: "button primary", type: "button", onClick: () => {
          round.k += 1;
          card();
          window.scrollTo(0, 0);
        } }, round.k === round.list.length - 1 ? "See the round" : "Next sum")));
      reveal(after, "nearest");
    });
    swap(view, 
      h("div", { class: "round-head" }, h("span", null, `${round.k + 1} of ${round.list.length}`), h("span", null, x.kind), time),
      h("section", { class: "says" }, h("p", { class: "who" }, "Interviewer"), h("p", { class: "ask" }, x.prompt)),
      form, after);
    input.focus({ preventScroll: true });
    return undefined;
  }

  function summary() {
    const right = round.marks.filter((m) => m.ok).length;
    const secs = round.marks.reduce((s, m) => s + m.secs, 0);
    swap(view, back(), h("h1", null, "Round done"),
      h("div", { class: "stats" },
        h("div", null, h("strong", null, `${right} of ${round.marks.length}`), h("span", null, "right")),
        h("div", null, h("strong", null, clock(secs / Math.max(1, round.marks.length))), h("span", null, "a sum, on average"))),
      h("p", null, "In an interview, say each step aloud and keep the units with every number."),
      h("div", { class: "actions" }, h("button", { class: "button primary", type: "button", onClick: begin }, "Another six")));
  }

  function begin() {
    round = { list: pick(), k: 0, marks: [] };
    card();
  }

  put(view, back(), h("h1", null, "Case arithmetic"),
    h("p", { class: "lede" }, "Six sums a round, one of each kind. Work on paper as you would in the interview, and say the steps aloud. Answers within about 2% count as right."),
    h("div", { class: "actions" }, h("button", { class: "button primary", type: "button", onClick: begin }, "Start six sums")));
  return () => clearInterval(timer);
}

/* ---------- Code ---------- */

export function codeListView(view) {
  put(view, back(), h("h1", null, "Live coding and reading code"),
    h("p", { class: "lede" }, "The first interview usually opens with about 15 minutes of Python on a shared screen: two data tasks, and sometimes a piece of code to read and fix."),
    h("h2", null, "How to handle the 15 minutes"),
    h("ol", { class: "protocol" }, CONTENT.live.steps.map(([name, text]) => h("li", null, h("b", null, name), h("span", null, text)))),
    h("h2", null, "Tasks candidates describe"),
    h("ul", { class: "plain" }, CONTENT.live.tasks.map((t) => h("li", null, t))),
    h("p", null, "For hands-on practice with a notebook, use the drills in ", h("a", { href: "../bcgx2/#/drills" }, "Ninety"), ". Give yourself 7 minutes a drill and talk through it aloud."),
    h("h2", null, "Find the bugs"),
    h("p", { class: "hint" }, "Each piece has two or three bugs. Tap the lines you think are wrong, then check. Explain each bug aloud as if the interviewer were listening."));
  const ul = h("ul", { class: "case-list" });
  CONTENT.bugs.forEach((b) => {
    const rec = state.bugs[b.id];
    ul.append(h("li", null, h("a", { class: "case-row", href: `#/drills/code/${b.id}` },
      h("div", { class: "case-main" }, h("h3", null, b.title), h("p", { class: "case-blurb" }, `${b.code.length} lines, ${b.bugs.length} bugs.`)),
      h("div", { class: `case-state ${rec ? "has" : ""}` }, rec ? [h("strong", null, `${rec.best} of ${rec.of}`), h("span", null, "found")] : h("span", { class: "pill" }, "New")))));
  });
  put(view, ul);
}

export function codeView(view, id) {
  const b = CONTENT.bugs.find((x) => x.id === id);
  if (!b) {
    put(view, h("h1", null, "That drill is not here"), h("p", null, h("a", { href: "#/drills/code" }, "Back to the list")));
    return;
  }
  const picked = new Set();
  const bugLines = new Set(b.bugs.map((x) => x.line));
  const rows = [];
  const code = h("div", { class: "code", role: "group", "aria-label": "Code. Tap the lines with bugs." });
  b.code.forEach((text, k) => {
    const n = k + 1;
    const blank = text.trim() === "";
    const row = h(blank ? "div" : "button", { class: `line ${blank ? "blank" : ""}`, type: blank ? null : "button", "aria-pressed": blank ? null : "false" },
      h("span", { class: "ln" }, String(n)), h("span", { class: "src" }, text || " "));
    if (!blank) {
      row.addEventListener("click", () => {
        if (code.classList.contains("checked")) return;
        if (picked.has(n)) picked.delete(n);
        else picked.add(n);
        row.setAttribute("aria-pressed", String(picked.has(n)));
      });
    }
    rows.push(row);
    code.append(row);
  });
  const after = h("div");
  const check = h("button", { class: "button primary", type: "button", onClick: () => {
    code.classList.add("checked");
    let found = 0;
    rows.forEach((row, k) => {
      const n = k + 1;
      if (bugLines.has(n) && picked.has(n)) {
        row.classList.add("hit");
        found += 1;
      } else if (bugLines.has(n)) row.classList.add("miss");
      else if (picked.has(n)) row.classList.add("false");
    });
    const wrong = [...picked].filter((n) => !bugLines.has(n)).length;
    const prev = state.bugs[b.id];
    if (!prev || found > prev.best) state.bugs[b.id] = { best: found, of: b.bugs.length };
    save();
    check.parentElement.remove();
    put(after, 
      h("div", { class: "stats" },
        h("div", null, h("strong", null, `${found} of ${b.bugs.length}`), h("span", null, "bugs found")),
        h("div", null, h("strong", null, String(wrong)), h("span", null, wrong === 1 ? "line flagged that was fine" : "lines flagged that were fine"))),
      h("section", { class: "strong" }, h("p", { class: "who" }, "The bugs"),
        h("ul", { class: "bugs" }, b.bugs.map((x) => h("li", null, h("b", null, `Line ${x.line}. `), fmt(x.what), h("span", { class: "pd" }, h("b", null, "Fix: "), fmt(x.fix)))))),
      h("h2", null, "Also worth saying"),
      h("ul", { class: "plain" }, b.also.map((x) => h("li", null, fmt(x)))),
      h("h2", null, "One way to fix it"),
      h("pre", { class: "fixed" }, h("code", null, b.fixed.join("\n"))),
      h("div", { class: "actions" }, h("a", { class: "button", href: "#/drills/code" }, "Back to the list"), nextLink()));
    reveal(after);
  } }, "Check");

  function nextLink() {
    const k = CONTENT.bugs.indexOf(b);
    const nxt = CONTENT.bugs[k + 1];
    return nxt ? h("a", { class: "button primary", href: `#/drills/code/${nxt.id}` }, "Next piece") : null;
  }

  put(view, 
    h("a", { class: "back", href: "#/drills/code" }, icon("back", 18), "Code"),
    h("h1", null, b.title),
    h("p", { class: "lede" }, fmt(b.context)),
    h("p", { class: "hint" }, `Tap the lines you think are wrong. There are ${b.bugs.length}.`),
    h("div", { class: "scroll-x" }, code),
    h("div", { class: "actions sticky" }, check),
    after);
}
