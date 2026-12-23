// Drills: follow-up questions, case arithmetic, live coding sprints, and code reads. Ninety's quiz format.
import { CONTENT } from "./content.js";
import { add, clear, clock, fmt, h, icon, plural, reveal, shuffle, slug, swap, unit } from "./dom.js";
import { fmtNum, numRight, parseNum, tickList } from "./cases.js";
import { exhibitView } from "./exhibit.js";
import { listenButton, recorder, stopSpeaking } from "./media.js";
import { BUGS, SHEETS, SPRINTS } from "./plan.js";
import { notice, row } from "./shell.js";
import { state, save, markDay, probeKnown } from "./store.js";

const TOPICS = [...new Set(CONTENT.probes.map((p) => p.topic))];
const KINDS = [...new Set(CONTENT.numbers.map((x) => x.kind))];

export function drillsView(root) {
  const known = CONTENT.probes.filter((p) => probeKnown(p.id)).length;
  const page = h("div", { class: "library drills" },
    h("h1", { class: "display" }, "Drills"),
    h("p", { class: "hero-sub" }, CONTENT.site.drillsIntro),
    h("div", { class: "drills-top" },
      h("p", { class: "muted" }, `${known} of ${CONTENT.probes.length} follow-up questions known.`),
      h("a", { class: "btn btn-go", href: "#/drills/probes" }, "Start ten follow-up questions")));

  let count = 0;
  const section = (title, note, list) => add(page, h("section", { class: "lib-mod" }, h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, (count += 1)), title), h("p", { class: "muted sec-note" }, note), list));

  const probes = h("ul", { class: "items" });
  probes.append(row({ href: "#/drills/probes", state: state.rounds.probes ? "done" : "todo", title: "A mixed round", meta: "Ten questions from all topics, 8 min", detail: state.rounds.probes ? `${plural(state.rounds.probes, "round")} done` : "" }));
  for (const t of TOPICS) {
    const mine = CONTENT.probes.filter((p) => p.topic === t);
    const k = mine.filter((p) => probeKnown(p.id)).length;
    probes.append(row({ href: `#/drills/probes/${slug(t)}`, state: k === mine.length ? "done" : k ? "doing" : "todo", title: t, meta: `${mine.length} questions`, detail: `${k} of ${mine.length} known` }));
  }
  section("Follow-up questions", "The interviewer asks why. Answer aloud in under a minute, then compare. A question counts as known after you have it twice in a row.", probes);

  const sums = h("ul", { class: "items" });
  sums.append(row({ href: "#/drills/numbers", state: state.rounds.numbers ? "done" : "todo", title: "A mixed round", meta: "Six sums, one of each kind, 6 min", detail: state.rounds.numbers ? `${plural(state.rounds.numbers, "round")} done` : "" }));
  for (const kind of KINDS) {
    const mine = CONTENT.numbers.filter((x) => x.kind === kind);
    const k = mine.filter((x) => state.numbers[x.id]?.ok).length;
    sums.append(row({ href: `#/drills/numbers/${slug(kind)}`, state: k === mine.length ? "done" : k ? "doing" : "todo", title: kind, meta: `${mine.length} sums`, detail: `${k} of ${mine.length} right` }));
  }
  section("Case arithmetic", CONTENT.site.sumsNote, sums);

  for (const g of CONTENT.sheets) {
    section(g.title, g.note, h("ul", { class: "items" }, g.items.map((x) => {
      const rec = state.sheets[x.id];
      return row({ href: `#/drills/sheet/${x.id}`, state: rec ? "done" : "todo", title: x.title, meta: `${x.meta}. ${x.minutes} min`, detail: rec ? `${rec.best} of ${rec.of} points` : "" });
    })));
  }

  const sprints = h("ul", { class: "items" });
  for (const s of CONTENT.sprints) {
    sprints.append(row({ href: `#/drills/sprint/${s.id}`, state: state.sprints[s.id] ? "done" : "todo", title: s.title, meta: `${s.tasks.map((t) => t.title).join(", then ")}. ${s.minutes} min`, detail: state.sprints[s.id] ? "Done" : "" }));
  }
  if (CONTENT.sprints.length) section("Live coding sprints", "Two hands-on tasks in a real notebook against a 15-minute clock, as at the start of the first interview. The tasks open in Ninety, where Python runs in the browser.", sprints);

  const reads = h("ul", { class: "items" });
  for (const b of CONTENT.bugs) {
    const rec = state.bugs[b.id];
    reads.append(row({ href: `#/drills/code/${b.id}`, state: rec ? "done" : "todo", title: b.title, meta: `${b.code.length} lines, ${b.bugs.length} bugs, 4 min`, detail: rec ? `${rec.best} of ${rec.of} found` : "" }));
  }
  if (CONTENT.bugs.length) section("Code reads", "Pandas and scikit-learn code with two or three bugs. Tap the lines you think are wrong, then explain each bug aloud as if the interviewer were listening.", reads);
  clear(root).append(page);
  return () => {};
}

function steps(n) {
  const list = h("ol", { class: "quiz-steps" });
  const items = Array.from({ length: n }, () => h("li"));
  add(list, items);
  // marks: for each finished question "hit", "half", or "miss"
  list.paint = (marks, now) => items.forEach((li, i) => {
    const m = marks[i];
    li.className = m === "hit" ? "is-hit" : m === "miss" ? "is-miss" : m === "half" ? "is-hit" : i === now ? "is-now" : "";
    swap(li, m ? icon(m === "hit" ? "check" : m === "half" ? "half" : "cross", `Question ${i + 1}: ${m === "hit" ? "right" : m === "half" ? "partly" : "missed"}`) : h("span", { class: "vh" }, `Question ${i + 1}`));
  });
  return list;
}

function head(title, list, time) {
  return h("header", { class: "quiz-head" }, h("a", { class: "back", href: "#/drills" }, icon("back"), "Drills"), h("p", { class: "quiz-title" }, title), list, time);
}

/* ---- follow-up questions ---- */

export function probesView(root, topicSlug) {
  const topic = topicSlug ? TOPICS.find((t) => slug(t) === topicSlug) : null;
  if (topicSlug && !topic) return notice(root, "That topic is not here", "Pick a round from the list.", "#/drills", "Back to the drills");
  let round = null;
  let timer = 0;

  function pick() {
    const pool = CONTENT.probes.filter((p) => !topic || p.topic === topic);
    return shuffle(pool).sort((a, b) => {
      const pa = state.probes[a.id] || { box: 0, seen: 0 };
      const pb = state.probes[b.id] || { box: 0, seen: 0 };
      return pa.box - pb.box || pa.seen - pb.seen;
    }).slice(0, 10);
  }

  function begin() {
    round = { list: pick(), k: 0, marks: [] };
    card();
  }

  function card() {
    stopSpeaking();
    clearInterval(timer);
    const p = round.list[round.k];
    if (!p) return results();
    let secs = 0;
    const time = h("span", { class: "quiz-time", role: "timer" }, "00:00");
    timer = setInterval(() => {
      secs += 1;
      time.textContent = clock(secs);
    }, 1000);
    const dots = steps(round.list.length);
    dots.paint(round.marks, round.k);
    const feedback = h("div", { class: "q-feedback", hidden: true });
    const actions = h("div", { class: "q-actions" });
    const grade = (level) => () => {
      const rec = (state.probes[p.id] ||= { box: 0, seen: 0 });
      rec.box = level === 2 ? Math.min(rec.box + 1, 3) : level === 1 ? Math.min(rec.box, 1) : 0;
      rec.seen = Date.now();
      save();
      round.marks.push(level === 2 ? "hit" : level === 1 ? "half" : "miss");
      round.k += 1;
      card();
      window.scrollTo(0, 0);
    };
    add(actions, h("button", { class: "btn btn-go", type: "button", onclick: () => {
      clearInterval(timer);
      actions.hidden = true;
      feedback.hidden = false;
      reveal(feedback, "nearest");
    } }, "Show a strong answer"));
    add(feedback,
      h("div", { class: "q-explain" }, h("h2", { class: "h-note" }, "A strong answer"), h("p", { class: "model" }, p.a)),
      h("div", { class: "grade" }, h("p", { class: "muted" }, "How close were you?"),
        h("button", { class: "btn", type: "button", onclick: grade(0) }, "Missed"),
        h("button", { class: "btn", type: "button", onclick: grade(1) }, "Partly"),
        h("button", { class: "btn btn-go", type: "button", onclick: grade(2) }, "Had it")));
    clear(root).append(h("div", { class: "quiz" },
      head(topic || "Follow-up questions", dots, time),
      h("div", { class: "q" },
        h("p", { class: "q-count" }, `Question ${round.k + 1} of ${round.list.length}: ${p.topic}`, h("span", { class: "q-budget" }, "Aim for under a minute")),
        h("h1", { class: "q-title" }, p.q),
        h("div", { class: "q-tools" }, listenButton(p.q)),
        actions, feedback)));
    return undefined;
  }

  function results() {
    clearInterval(timer);
    const had = round.marks.filter((m) => m === "hit").length;
    const partly = round.marks.filter((m) => m === "half").length;
    state.rounds.probes += 1;
    save();
    markDay();
    const list = h("ol", { class: "res-list" });
    round.list.forEach((p, i) => {
      const m = round.marks[i];
      list.append(h("li", null, h("details", null,
        h("summary", null, icon(m === "hit" ? "check" : m === "half" ? "half" : "cross", m === "hit" ? "Had it" : m === "half" ? "Partly" : "Missed"), h("span", { class: "res-title" }, p.q), h("span", { class: "res-ans muted" }, p.topic)),
        h("div", { class: "q" }, h("div", { class: "q-explain" }, h("p", null, p.a))))));
    });
    clear(root).append(h("div", { class: "quiz quiz-results" },
      head(topic || "Follow-up questions", null, null),
      h("h1", { class: "display" }, `${had} of ${round.list.length}`),
      h("p", { class: "res-line" }, `You had ${had}, were partly there on ${partly}, and missed ${round.list.length - had - partly}.`),
      h("p", { class: "res-line muted" }, "Missed questions come back first in the next round."),
      h("div", { class: "res-actions" }, h("button", { class: "btn btn-go", type: "button", onclick: begin }, "Another round"), h("a", { class: "btn", href: "#/drills" }, "All drills")),
      list));
  }

  begin();
  return () => {
    clearInterval(timer);
    stopSpeaking();
  };
}

/* ---- case arithmetic ---- */

export function numbersView(root, kindSlug) {
  const kind = kindSlug ? KINDS.find((k) => slug(k) === kindSlug) : null;
  if (kindSlug && !kind) return notice(root, "That kind of sum is not here", "Pick a round from the list.", "#/drills", "Back to the drills");
  let round = null;
  let timer = 0;

  function pick() {
    if (kind) return shuffle(CONTENT.numbers.filter((x) => x.kind === kind));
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

  function begin() {
    round = { list: pick(), k: 0, marks: [], secs: [] };
    card();
  }

  function card() {
    clearInterval(timer);
    const x = round.list[round.k];
    if (!x) return results();
    let secs = 0;
    const time = h("span", { class: "quiz-time", role: "timer" }, "00:00");
    timer = setInterval(() => {
      secs += 1;
      time.textContent = clock(secs);
    }, 1000);
    const dots = steps(round.list.length);
    dots.paint(round.marks, round.k);
    const input = h("input", { class: "q-input", id: "sum-answer", type: "text", inputmode: "decimal", autocomplete: "off" });
    const check = h("button", { class: "btn btn-go", type: "submit" }, "Check");
    const actions = h("div", { class: "q-actions" }, check);
    const feedback = h("div", { class: "q-feedback" });
    const form = h("form", { class: "q-form" }, h("div", { class: "q-num" }, h("label", { for: "sum-answer" }, `Your answer, in ${x.unit === "%" ? "percent" : x.unit}`), input), actions);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (input.value.trim() === "") return;
      clearInterval(timer);
      const ok = numRight(parseNum(input.value), x.answer, x.tol);
      const rec = (state.numbers[x.id] ||= { ok: false, tries: 0 });
      rec.tries += 1;
      rec.ok = ok || rec.ok;
      save();
      round.marks.push(ok ? "hit" : "miss");
      round.secs.push(secs);
      dots.paint(round.marks, -1);
      input.disabled = true;
      actions.hidden = true;
      const lastOne = round.k === round.list.length - 1;
      add(feedback,
        h("p", { class: `verdict ${ok ? "is-hit" : "is-miss"}` }, icon(ok ? "check" : "cross"), ok ? "Right" : `Not yet. The answer is ${unit(fmtNum(x.answer, x.d), x.unit)}`),
        h("div", { class: "q-explain prose" }, h("ol", null, x.steps.map((s) => h("li", null, s)))),
        h("div", { class: "quiz-next" }, h("button", { class: "btn btn-go", type: "button", onclick: () => {
          round.k += 1;
          card();
          window.scrollTo(0, 0);
        } }, lastOne ? "See the round" : "Next sum")));
      reveal(feedback, "nearest");
    });
    clear(root).append(h("div", { class: "quiz" },
      head(kind || "Case arithmetic", dots, time),
      h("div", { class: "q" },
        h("p", { class: "q-count" }, `Sum ${round.k + 1} of ${round.list.length}: ${x.kind}`),
        h("p", { class: "q-stem" }, x.prompt),
        form, feedback)));
    input.focus({ preventScroll: true });
    return undefined;
  }

  function results() {
    clearInterval(timer);
    const right = round.marks.filter((m) => m === "hit").length;
    const secs = round.secs.reduce((a, b) => a + b, 0);
    if (!kind) state.rounds.numbers += 1;
    save();
    markDay();
    const list = h("ol", { class: "res-list" });
    round.list.forEach((x, i) => {
      list.append(h("li", null, h("details", null,
        h("summary", null, icon(round.marks[i] === "hit" ? "check" : "cross", round.marks[i] === "hit" ? "Right" : "Missed"), h("span", { class: "res-title" }, x.kind), h("span", { class: "res-ans muted" }, `${unit(fmtNum(x.answer, x.d), x.unit)}, ${clock(round.secs[i])}`)),
        h("div", { class: "q" }, h("p", { class: "q-stem" }, x.prompt), h("div", { class: "q-explain prose" }, h("ol", null, x.steps.map((s) => h("li", null, s))))))));
    });
    clear(root).append(h("div", { class: "quiz quiz-results" },
      head(kind || "Case arithmetic", null, null),
      h("h1", { class: "display" }, `${right} of ${round.list.length}`),
      h("p", { class: "res-line" }, `${clock(secs / Math.max(1, round.list.length))} a sum, on average.`),
      h("p", { class: "res-line muted" }, "In an interview, say each step aloud and keep the unit with every number."),
      h("div", { class: "res-actions" }, h("button", { class: "btn btn-go", type: "button", onclick: begin }, "Another round"), h("a", { class: "btn", href: "#/drills" }, "All drills")),
      list));
  }

  begin();
  return () => clearInterval(timer);
}

/* ---- worked exercises: a prompt, your answer aloud, then a strong answer to tick against ---- */

export function sheetView(root, id) {
  const x = SHEETS[id];
  if (!x) return notice(root, "That exercise is not here", "Pick one from the list.", "#/drills", "Back to the drills");
  const group = CONTENT.sheets.find((g) => g.items.includes(x));
  const n = group.items.indexOf(x);
  const nxt = group.items[n + 1];
  let secs = 0;
  const time = h("span", { class: "quiz-time", role: "timer" }, "00:00");
  const timer = setInterval(() => {
    secs += 1;
    time.textContent = clock(secs);
  }, 1000);
  const pad = h("textarea", { class: "notes", rows: 6, placeholder: "Sketch it here or on paper, then say it aloud.", "aria-label": "Your notes" });
  const rec = recorder();
  const feedback = h("div", { class: "q-feedback" });
  const actions = h("div", { class: "q-actions" });
  add(actions, h("button", { class: "btn btn-go", type: "button", onclick: () => {
    clearInterval(timer);
    actions.hidden = true;
    const ticks = x.points.map(() => false);
    const count = h("span", { class: "strong-count" }, `0 of ${x.points.length}`);
    const first = state.sheets[id] ? state.sheets[id].best : 0;
    state.sheets[id] = { best: first, of: x.points.length };
    save();
    markDay();
    add(feedback,
      h("div", { class: "strong-head" }, h("h2", { class: "h-note" }, "A strong answer covers"), count),
      h("p", { class: "muted strong-tip" }, "Tick what you said."),
      tickList(x, ticks, () => {
        const got = ticks.filter(Boolean).length;
        count.textContent = `${got} of ${x.points.length}`;
        state.sheets[id].best = Math.max(first, got);
        save();
      }),
      x.model ? h("div", { class: "q-explain" }, h("h2", { class: "h-note" }, "One way to say it"), h("p", { class: "model" }, x.model)) : null,
      h("div", { class: "quiz-next" }, nxt ? h("a", { class: "btn btn-go", href: `#/drills/sheet/${nxt.id}` }, `Next: ${nxt.title}`) : null, h("a", { class: "btn", href: "#/drills" }, "All drills")));
    reveal(feedback);
  } }, "Show a strong answer"));
  clear(root).append(h("div", { class: "quiz" },
    head(`${group.title}, ${n + 1} of ${group.items.length}`, null, time),
    h("div", { class: "q" },
      h("p", { class: "q-count" }, x.meta, h("span", { class: "q-budget" }, `Aim for ${x.minutes} min`)),
      h("h1", { class: "q-title" }, x.title),
      h("p", { class: "q-stem" }, x.ask),
      h("div", { class: "q-tools" }, listenButton(x.ask)),
      x.exhibit ? exhibitView(x.exhibit) : null,
      h("div", { class: "q-form" }, h("p", { class: "q-who" }, "You"), pad, rec),
      actions, feedback)));
  return () => {
    clearInterval(timer);
    stopSpeaking();
    rec?.cleanup?.();
  };
}

/* ---- code reads ---- */

export function codeView(root, id) {
  const b = BUGS[id];
  if (!b) return notice(root, "That code read is not here", "Pick one from the list.", "#/drills", "Back to the drills");
  const n = CONTENT.bugs.indexOf(b);
  const nxt = CONTENT.bugs[n + 1];
  const picked = new Set();
  const bugLines = new Set(b.bugs.map((x) => x.line));
  const rows = [];
  const code = h("div", { class: "codeview", role: "group", "aria-label": "Code. Tap the lines with bugs." });
  b.code.forEach((text, k) => {
    const ln = k + 1;
    const blank = text.trim() === "";
    const line = h(blank ? "div" : "button", { class: "cl", type: blank ? null : "button", "aria-pressed": blank ? null : "false" }, h("span", { class: "cl-n" }, ln), h("span", { class: "cl-src" }, text || " "));
    if (!blank) {
      line.addEventListener("click", () => {
        if (code.classList.contains("is-checked")) return;
        if (picked.has(ln)) picked.delete(ln);
        else picked.add(ln);
        line.setAttribute("aria-pressed", String(picked.has(ln)));
      });
    }
    rows.push(line);
    code.append(line);
  });
  const feedback = h("div", { class: "q-feedback" });
  const actions = h("div", { class: "q-actions" });
  add(actions, h("button", { class: "btn btn-go", type: "button", onclick: () => {
    code.classList.add("is-checked");
    let found = 0;
    rows.forEach((line, k) => {
      const ln = k + 1;
      if (bugLines.has(ln) && picked.has(ln)) {
        line.classList.add("is-hit");
        found += 1;
      } else if (bugLines.has(ln)) line.classList.add("is-miss");
      else if (picked.has(ln)) line.classList.add("is-false");
    });
    const wrong = [...picked].filter((ln) => !bugLines.has(ln)).length;
    const prev = state.bugs[b.id];
    if (!prev || found > prev.best) state.bugs[b.id] = { best: found, of: b.bugs.length };
    save();
    markDay();
    actions.hidden = true;
    const clean = found === b.bugs.length && !wrong;
    add(feedback,
      h("p", { class: `verdict ${clean ? "is-hit" : "is-miss"}` }, icon(clean ? "check" : "cross"),
        `${found} of ${b.bugs.length} bugs found` + (wrong ? `, and ${wrong} ${wrong === 1 ? "line" : "lines"} flagged that ${wrong === 1 ? "was" : "were"} fine` : "")),
      h("div", { class: "q-explain" }, h("h2", { class: "h-note" }, "The bugs"),
        h("ul", { class: "bug-list" }, b.bugs.map((x) => h("li", null, h("b", null, `Line ${x.line}. `), fmt(x.what), h("span", { class: "bug-fix" }, "Fix: ", fmt(x.fix)))))),
      h("h2", { class: "h-sec" }, "Also worth saying"),
      h("ul", { class: "advice" }, b.also.map((x) => h("li", null, fmt(x)))),
      h("h2", { class: "h-sec" }, "One way to fix it"),
      h("pre", { class: "code wrap", style: "margin-top: 10px" }, h("code", null, b.fixed.join("\n"))),
      h("div", { class: "quiz-next" }, nxt ? h("a", { class: "btn btn-go", href: `#/drills/code/${nxt.id}` }, `Next: ${nxt.title}`) : null, h("a", { class: "btn", href: "#/drills" }, "All drills")));
    reveal(feedback);
  } }, "Check"));

  clear(root).append(h("div", { class: "quiz" },
    head(`Code read ${n + 1} of ${CONTENT.bugs.length}`, null, null),
    h("div", { class: "q" },
      h("h1", { class: "q-title" }, b.title),
      h("p", { class: "q-stem" }, fmt(b.context)),
      h("p", { class: "muted", style: "margin-top: 10px" }, `Tap the lines you think are wrong. There are ${b.bugs.length}.`),
      code, actions, feedback)));
  return () => {};
}

/* ---- live coding sprints ---- */

export function sprintView(root, id) {
  const s = SPRINTS[id];
  if (!s) return notice(root, "That sprint is not here", "Pick one from the list.", "#/drills", "Back to the drills");
  let left = s.minutes * 60;
  let timer = 0;
  const time = h("span", { class: "mock-clock", role: "timer" }, clock(left));
  const go = h("button", { class: "btn btn-small", type: "button" }, icon("play"), "Start the clock");
  go.addEventListener("click", () => {
    if (timer) {
      clearInterval(timer);
      timer = 0;
      swap(go, icon("play"), "Start the clock");
      return;
    }
    if (left <= 0) left = s.minutes * 60;
    swap(go, icon("stop"), "Stop the clock");
    timer = setInterval(() => {
      left -= 1;
      time.textContent = left >= 0 ? clock(left) : `${clock(-left)} over`;
      time.classList.toggle("is-late", left <= 0);
    }, 1000);
  });
  const done = h("div", { class: "btn-row" });
  const paint = () => swap(done, state.sprints[s.id]
    ? [h("p", { class: "muted" }, icon("check"), " Marked as done. Run it again whenever you want the pace back."), h("a", { class: "btn", href: "#/drills" }, "All drills")]
    : [h("button", { class: "btn btn-go", type: "button", onclick: () => {
      state.sprints[s.id] = Date.now();
      save();
      markDay();
      paint();
    } }, "Mark the sprint as done"), h("a", { class: "btn", href: "#/drills" }, "All drills")]);
  paint();
  clear(root).append(h("div", { class: "mock-intro" },
    h("a", { class: "back", href: "#/drills" }, icon("back"), "Drills"),
    h("h1", { class: "display-2" }, `Live coding: ${s.title}`),
    h("p", { class: "mock-note" }, `Two tasks in ${s.minutes} minutes, as at the start of the first interview. Each task opens in Ninety in a new tab, with a notebook and real Python. Talk through your work aloud the whole time, as if the interviewer were watching your screen.`),
    h("div", { class: "clock-row" }, time, go),
    h("ol", { class: "sprint-tasks" }, s.tasks.map((t, i) => h("li", null, h("a", { class: "btn", href: `../bcgx2/#/task/${t.id}`, target: "_blank", rel: "noopener" }, h("span", null, `Task ${i + 1}: ${t.title}`), icon("external"))))),
    h("h2", { class: "h-note" }, "While you work"),
    h("ol", { class: "rules" }, CONTENT.live.steps.map(([name, text]) => h("li", null, h("b", null, `${name}. `), text))),
    done));
  return () => clearInterval(timer);
}
