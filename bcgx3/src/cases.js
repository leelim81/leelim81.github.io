// The case library, the case page, the player, and the debrief.
import { runBar, scaled, mins } from "./bar.js";
import { CONTENT } from "./content.js";
import { add, clear, clock, fmt, h, icon, reveal, swap, toast } from "./dom.js";
import { copyText, listenButton, recorder, speak, stopSpeaking } from "./media.js";
import { CASES, MOVES, pctText } from "./plan.js";
import { notice, row } from "./shell.js";
import { state, save, bestRun, markDay } from "./store.js";

const RATINGS = ["Structure", "Technical depth", "Business judgment", "Numbers", "Communication"];
const LEVELS = ["Missed", "Shaky", "Solid", "Strong"];
const GROUP_NOTES = {
  "Predict and act": "A score per customer, transfer, or machine, and an action that follows it.",
  "Forecast and optimise": "The output is a quantity or a plan, and the economics decide where to aim.",
  "Prove it": "Did it work, and why did a model that passed validation go wrong?",
  "Generative AI": "Language models that answer, read, and act, and how to test and contain them.",
  "Final-round altitude": "Broader and less technical: find where the money went before proposing a model.",
};

export const fmtNum = (x, d = 0) => Number(x).toLocaleString("en-SG", { minimumFractionDigits: d, maximumFractionDigits: d });

export function parseNum(text) {
  const cleaned = String(text).replace(/sgd|million|,|%|\s/gi, "").replace(/\u2212/g, "-");
  if (cleaned === "" || cleaned === "-") return NaN;
  return Number(cleaned);
}

export function numRight(value, answer, tol) {
  if (!Number.isFinite(value)) return false;
  return Math.abs(value - answer) <= Math.max(tol * Math.abs(answer), 1e-9);
}

function budgets(c, minutes) {
  const byKey = Object.fromEntries(scaled(minutes).map((m) => [m.key, m.minutes]));
  return c.stages.map((s) => byKey[s.move]);
}

const facts = (c) => c.stages[0].points.filter((p) => p.d).map((p) => p.d);

function coverage(c, run) {
  let got = 0;
  let all = 0;
  c.stages.forEach((s, i) => {
    all += s.points.length;
    got += (run.ticks[i] || []).filter(Boolean).length;
  });
  return all ? got / all : 0;
}

function byMove(c, run) {
  const out = {};
  c.stages.forEach((s, i) => {
    const cur = (out[s.move] ||= [0, 0]);
    cur[0] += (run.ticks[i] || []).filter(Boolean).length;
    cur[1] += s.points.length;
  });
  return out;
}

function calcScore(c, run) {
  let right = 0;
  let total = 0;
  c.stages.forEach((s, i) => {
    (s.calc?.parts || []).forEach((p, j) => {
      total += 1;
      if (numRight(parseNum(run.calc[i]?.[j] ?? ""), p.answer, p.tol)) right += 1;
    });
  });
  return { right, total };
}

/* ---- the library ---- */

export function casesView(root) {
  const all = CONTENT.cases;
  const run = all.filter((c) => bestRun(c.id)).length;
  const next = all.find((c) => !bestRun(c.id));
  const page = h("div", { class: "library" },
    h("h1", { class: "display" }, "Cases"),
    h("p", { class: "hero-sub" }, "Twelve cases led by an interviewer, eight questions each. Answer each question aloud, then compare with a strong answer and tick the points you covered. Guided shows the answer after each question. A timed mock holds the answers back until the end."),
    h("div", { class: "drills-top" },
      h("p", { class: "muted" }, run === all.length ? `All ${all.length} cases run. Redo the weakest as a timed mock.` : `${run} of ${all.length} run.`),
      next ? h("a", { class: "btn btn-go", href: `#/case/${next.id}` }, run ? `Next: ${next.title}` : "Open the first case") : null));
  CONTENT.groups.forEach((group, g) => {
    const mine = all.filter((c) => c.group === group);
    const list = h("ul", { class: "items" });
    for (const c of mine) {
      const best = bestRun(c.id);
      const live = state.current?.id === c.id;
      list.append(row({ href: `#/case/${c.id}`, state: best ? "done" : live ? "doing" : "todo", title: c.title, meta: `${c.client}. ${c.kind}.`, detail: best ? `Best ${pctText(best.coverage)}` : live ? "In progress" : "" }));
    }
    add(page, h("section", { class: "lib-mod" }, h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, g + 1), group), h("p", { class: "muted sec-note" }, GROUP_NOTES[group]), list));
  });
  clear(root).append(page);
  return () => {};
}

/* ---- the case page ---- */

function briefText(c, minutes) {
  const lines = [
    "You are a senior interviewer at a consulting firm's technology build unit. Run a technical case interview with me as the candidate. The role is a senior, client-facing AI scientist.",
    "",
    "How to run it",
    "- Speak only as the interviewer. Ask one question at a time, then wait for my answer.",
    "- Open with the case prompt. Answer my clarifying questions from the case facts. If I ask for a fact that is not listed, invent a sensible one and stay consistent.",
    "- Follow the question sequence, and react to what I say. Push back on weak reasoning. Ask 'why' and 'what else did you consider' often. Use the follow-up questions.",
    "- When a question has an exhibit or numbers, give them to me as a small table and let me do the arithmetic aloud.",
    `- Keep time. The case should take about ${minutes} minutes. Tell me when half the time has gone.`,
    "- Do not show me the answer notes while the case is running.",
    "- At the end, ask for my recommendation in 60 seconds. Then give feedback: a score from 1 to 4 on structure, technical depth, business judgment, numbers, and communication, each with one example from my answers. List the three most important points I missed, and name one thing to practise next. Be candid.",
    "",
    `Case: ${c.title} (${c.client})`,
    "",
    "Case prompt",
    c.prompt,
    "",
    "Case facts, to give when I ask",
    ...facts(c).map((f) => `- ${f}`),
    "",
    "Question sequence and answer notes",
  ];
  c.stages.forEach((s, i) => {
    lines.push("", `${i + 1}. ${s.title}`, `Ask: ${s.ask}`);
    if (s.exhibit) {
      lines.push(`Exhibit: ${s.exhibit.title}`, s.exhibit.cols.join(" | "), ...s.exhibit.rows.map((r) => r.join(" | ")));
      if (s.exhibit.note) lines.push(`Note: ${s.exhibit.note}`);
    }
    if (s.calc) lines.push(`Calculation: ${s.calc.prompt}`, ...s.calc.parts.map((p) => `- ${p.label}: ${fmtNum(p.answer, p.d)} (${p.how})`));
    lines.push("A strong answer covers:", ...s.points.map((p) => `- ${p.t}${p.d && i > 0 ? ` ${p.d}` : ""}`));
    if (s.probe) lines.push(`Follow-up: ${s.probe.q}`, `Strong reply: ${s.probe.a}`);
    if (s.model) lines.push(`A strong close: ${s.model}`);
  });
  return lines.join("\n");
}

function start(c, mode) {
  state.current = { id: c.id, mode, minutes: state.settings.minutes, i: 0, phase: "ask", times: c.stages.map(() => 0), ticks: {}, calc: {}, notes: {}, checked: {}, startedAt: Date.now() };
  save();
  location.hash = `#/case/${c.id}/run`;
}

function caseParts(c, minutes) {
  const b = budgets(c, minutes);
  return c.stages.map((s, i) => ({ n: s.move, name: s.title, minutes: b[i] }));
}

export function caseView(root, id) {
  const c = CASES[id];
  if (!c) return notice(root, "That case is not here", "It may have been renamed.", "#/cases", "Back to the cases");
  const runs = state.cases[id]?.runs || [];
  const live = state.current?.id === id ? state.current : null;
  const barBox = h("div", { style: "width: 100%" });
  const paintBar = () => swap(barBox, runBar({ parts: caseParts(c, state.settings.minutes) }));
  paintBar();

  const length = h("div", { class: "seg", role: "radiogroup", "aria-label": "Case length" });
  [[40, "40 minutes"], [30, "30 minutes"]].forEach(([m, label]) => {
    const input = h("input", { type: "radio", name: "len", value: m });
    input.checked = state.settings.minutes === m;
    input.addEventListener("change", () => {
      state.settings.minutes = m;
      save();
      paintBar();
    });
    length.append(h("label", null, input, h("span", null, label)));
  });

  const actions = h("div", { class: "btn-row" });
  if (live) {
    add(actions,
      h("a", { class: "btn btn-go", href: live.phase === "debrief" ? `#/case/${id}/debrief` : `#/case/${id}/run` }, live.phase === "debrief" ? "Open the debrief" : "Resume where you stopped"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "guided") }, "Start again, guided"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "mock") }, "Start again, timed"));
  } else {
    add(actions,
      h("button", { class: "btn btn-go", type: "button", onclick: () => start(c, "guided") }, "Start guided"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "mock") }, "Start timed mock"));
  }

  const page = h("div", { class: "mock-intro" },
    h("a", { class: "back", href: "#/cases" }, icon("back"), "Cases"),
    h("h1", { class: "display-2" }, c.title),
    h("p", { class: "muted" }, `${c.client}. ${c.kind}.`),
    h("div", { class: "said" }, h("p", null, c.prompt)),
    listenButton(c.prompt),
    h("h2", { class: "h-note" }, "What this case tests"),
    h("ul", { class: "rules" }, c.tests.map((t) => h("li", null, t))),
    h("h2", { class: "h-note" }, "Eight questions, minute by minute"),
    barBox,
    length,
    h("p", { class: "muted mock-note" }, "40 minutes is the case in the first interview. 30 minutes is the pace of the final rounds."),
    actions,
    h("p", { class: "muted mock-note" }, "Guided shows a strong answer after each question. A timed mock runs the clock, holds the answers back, and debriefs at the end."),
    h("h2", { class: "h-note" }, "A spoken mock with an AI interviewer"),
    h("p", { class: "mock-note" }, "For a live back-and-forth, copy the interviewer brief and paste it into a new chat with an AI assistant. Voice mode works well. The brief holds the case, the follow-up questions, and the marking notes, so do not read it first."),
    h("button", { class: "btn", type: "button", onclick: async () => {
      const ok = await copyText(briefText(c, state.settings.minutes));
      toast(ok ? "Brief copied. Paste it into a new chat." : "Copying failed. Try another browser.");
    } }, icon("copy"), "Copy the interviewer brief"));

  if (runs.length) {
    add(page,
      h("h2", { class: "h-note" }, "Your runs"),
      h("table", { class: "mods" },
        h("thead", null, h("tr", null, ["Date", "Mode", "Covered", "Numbers", "Time"].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", null, runs.slice().reverse().map((r) => h("tr", null,
          h("td", null, new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })),
          h("td", null, r.mode === "mock" ? `Timed, ${r.minutes} min` : "Guided"),
          h("td", { class: "num" }, pctText(r.coverage)),
          h("td", { class: "num" }, r.calc.total ? `${r.calc.right} of ${r.calc.total}` : ""),
          h("td", { class: "num" }, clock(r.seconds)))))),
      h("h2", { class: "h-note" }, "Traps in this case"),
      h("ul", { class: "advice" }, c.traps.map((t) => h("li", null, t))));
  }
  clear(root).append(page);
  return () => stopSpeaking();
}

/* ---- pieces shared by the player and the debrief ---- */

function exhibitTable(ex) {
  return h("figure", { class: "exhibit" },
    h("figcaption", { class: "h-note" }, ex.title),
    h("div", { class: "prose" }, h("div", { class: "table-scroll" }, h("table", null,
      h("thead", null, h("tr", null, ex.cols.map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", null, ex.rows.map((r) => h("tr", null, r.map((x) => h("td", null, x)))))))),
    ex.note ? h("p", { class: "muted exhibit-note" }, ex.note) : null);
}

// The points of a strong answer, to tick. A ticked point gets the highlighter, as everything that is yours does.
function tickList(stage, ticks, onChange) {
  const first = stage.move === "C";
  const set = h("fieldset", { class: "q-options" }, h("legend", { class: "vh" }, "Tick what you said"));
  stage.points.forEach((p, j) => {
    const box = h("input", { type: "checkbox" });
    box.checked = Boolean(ticks[j]);
    box.addEventListener("change", () => {
      ticks[j] = box.checked;
      onChange();
    });
    set.append(h("label", { class: "opt" }, box, h("span", { class: "opt-text" }, fmt(p.t), p.d ? h("span", { class: "opt-why" }, first ? h("b", null, "Interviewer: ") : null, fmt(p.d)) : null)));
  });
  return set;
}

function sumsBlock(stage, values, { live, checked, onInput, onCheck }) {
  const wrap = h("section", { class: "sums" }, h("p", { class: "sum-ask" }, stage.calc.prompt));
  stage.calc.parts.forEach((p, j) => {
    const input = h("input", { class: "q-input", type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": p.label, value: values[j] ?? "" });
    input.addEventListener("input", () => {
      values[j] = input.value;
      onInput();
    });
    const line = h("div", { class: "sum-row" }, h("label", null, p.label), input);
    if (checked) {
      const ok = numRight(parseNum(values[j] ?? ""), p.answer, p.tol);
      line.classList.add(ok ? "is-hit" : "is-miss");
      line.append(h("p", { class: "sum-fb" }, icon(ok ? "check" : "cross", ok ? "Right" : "Not yet"), h("span", null, h("b", null, `${fmtNum(p.answer, p.d)}${p.unit === "%" ? "%" : ""}`), h("span", { class: "muted" }, ` = ${p.how}`))));
    }
    wrap.append(line);
  });
  if (live && !checked) wrap.append(h("div", { class: "q-tools" }, h("button", { class: "btn btn-small", type: "button", onclick: onCheck }, "Check my numbers")));
  return wrap;
}

function briefDetails(c) {
  return h("details", { class: "ref" }, h("summary", null, "Case brief and facts"), h("div", { class: "said" }, h("p", null, c.prompt)), h("ul", { class: "rules" }, facts(c).map((f) => h("li", null, f))));
}

function strongHead(stage, count) {
  const label = stage.move === "C" ? "Good questions, and the replies" : stage.move === "S" ? "A strong close has" : "A strong answer covers";
  return [h("div", { class: "strong-head" }, h("h2", { class: "h-note" }, label), count), h("p", { class: "muted strong-tip" }, "Tick what you said.")];
}

/* ---- the player ---- */

export function runView(root, id) {
  const c = CASES[id];
  const run = state.current;
  if (!c) return notice(root, "That case is not here", "It may have been renamed.", "#/cases", "Back to the cases");
  if (!run || run.id !== id) {
    location.replace(`#/case/${id}`);
    return () => {};
  }
  if (run.phase === "debrief") {
    location.replace(`#/case/${id}/debrief`);
    return () => {};
  }
  const mock = run.mode === "mock";
  const budget = budgets(c, run.minutes);
  const total = run.minutes * 60;
  let rec = null;
  document.body.classList.add("in-run");

  const clockEl = h("span", { class: "mock-clock", role: "timer" });
  const pace = h("span", { class: "mock-pace" });
  const pills = c.stages.map((s) => h("span", { class: "mock-pill", title: s.title }, s.move));
  const bar = runBar({ parts: caseParts(c, run.minutes), size: "slim" });
  const stage = h("div", { class: "q" });
  clear(root).append(h("div", { class: "quiz" },
    h("header", { class: "run-top" },
      h("div", { class: "run-row" }, h("a", { class: "back", href: `#/case/${id}`, "aria-label": "Leave the case. Your place is kept." }, icon("back"), "Leave"), h("p", { class: "quiz-title" }, c.title), clockEl),
      h("div", { class: "run-pills" }, h("ol", { class: "mock-nav", "aria-label": "Questions" }, pills.map((p) => h("li", null, p))), pace),
      bar),
    stage));

  const used = () => run.times.reduce((a, b) => a + b, 0);

  function paintClock() {
    const b = budget[run.i] * 60;
    const t = run.times[run.i];
    if (mock) {
      const leftover = total - used();
      clockEl.textContent = `${clock(Math.max(0, leftover))} left`;
      clockEl.classList.toggle("is-late", leftover <= 0);
      pace.textContent = `This question: ${clock(t)} of ${clock(b)}`;
      bar.setNeedle(used() / total);
    } else {
      clockEl.textContent = `${clock(t)} of ${clock(b)}`;
      clockEl.classList.toggle("is-late", t > b);
      pace.textContent = `Question ${run.i + 1} of ${c.stages.length}`;
    }
    bar.setUsed(run.times);
    pills.forEach((p, k) => {
      p.classList.toggle("is-answered", k < run.i);
      if (k === run.i) p.setAttribute("aria-current", "true");
      else p.removeAttribute("aria-current");
    });
  }

  const timer = setInterval(() => {
    if (run.phase === "ask" || (mock && run.phase === "follow")) {
      run.times[run.i] += 1;
      if (run.times[run.i] % 5 === 0) save();
    }
    paintClock();
  }, 1000);

  function go(next) {
    stopSpeaking();
    rec?.cleanup?.();
    if (next >= c.stages.length) {
      run.phase = "debrief";
      save();
      location.hash = `#/case/${id}/debrief`;
      return;
    }
    run.i = next;
    run.phase = "ask";
    save();
    draw();
    window.scrollTo(0, 0);
  }

  function draw() {
    const i = run.i;
    const s = c.stages[i];
    const last = i === c.stages.length - 1;
    run.ticks[i] ||= s.points.map(() => false);
    run.calc[i] ||= [];
    const asked = i === 0 ? `${c.prompt} ${s.ask}` : s.ask;
    clear(stage);

    add(stage,
      h("p", { class: "q-count" }, `Question ${i + 1} of ${c.stages.length}: ${MOVES[s.move].name}`, h("span", { class: "q-budget" }, `Budget ${mins(budget[i])} min`)),
      i === 0 ? h("div", { class: "said" }, h("p", null, c.prompt)) : null,
      h("p", { class: "q-who" }, "Interviewer"),
      h("p", { class: "q-stem" }, s.ask),
      h("div", { class: "q-tools" }, listenButton(asked)),
      i > 0 ? briefDetails(c) : null,
      s.exhibit ? exhibitTable(s.exhibit) : null,
      s.calc ? sumsBlock(s, run.calc[i], {
        live: !mock, checked: Boolean(run.checked[i]), onInput: save,
        onCheck: () => {
          run.checked[i] = true;
          save();
          draw();
        },
      }) : null);

    const pad = h("textarea", { class: "notes", rows: 4, placeholder: "Notes, if you want them. Say the answer aloud.", "aria-label": "Your notes" });
    pad.value = run.notes[i] || "";
    pad.addEventListener("input", () => {
      run.notes[i] = pad.value;
    });
    pad.addEventListener("change", save);
    rec = recorder();
    add(stage, h("div", { class: "q-form" }, h("p", { class: "q-who" }, "You"), pad, rec));

    if (run.phase === "ask") {
      const label = mock ? (last ? "Finish and debrief" : "I have answered") : "Show a strong answer";
      add(stage, h("div", { class: "quiz-next" }, h("button", { class: "btn btn-go", type: "button", onclick: () => {
        stopSpeaking();
        if (mock) {
          if (!(i === 0 || s.probe)) return go(i + 1);
          run.phase = "follow";
        } else {
          run.phase = "shown";
          if (s.calc) run.checked[i] = true;
        }
        save();
        draw();
        reveal(document.getElementById("after"));
        return undefined;
      } }, label)));
    } else if (run.phase === "follow") {
      const after = h("div", { id: "after", class: "q-feedback" });
      if (i === 0) add(after, h("p", { class: "q-who" }, "Interviewer, answering your questions"), h("ul", { class: "rules" }, facts(c).map((f) => h("li", null, f))));
      if (s.probe) add(after, h("section", { class: "lcheck is-open" }, h("p", { class: "lcheck-label" }, "Follow-up"), h("p", { class: "q-stem" }, s.probe.q), h("div", { class: "q-tools" }, listenButton(s.probe.q))));
      add(after, h("div", { class: "quiz-next" }, h("button", { class: "btn btn-go", type: "button", onclick: () => go(i + 1) }, last ? "Finish and debrief" : "Next question")));
      stage.append(after);
    } else {
      const after = h("div", { id: "after", class: "q-feedback" });
      const count = h("span", { class: "strong-count" });
      const paintCount = () => {
        count.textContent = `${run.ticks[i].filter(Boolean).length} of ${s.points.length}`;
      };
      paintCount();
      add(after, strongHead(s, count), tickList(s, run.ticks[i], () => {
        paintCount();
        save();
      }));
      if (s.model) add(after, h("div", { class: "q-explain" }, h("h2", { class: "h-note" }, "One way to say it"), h("p", { class: "model" }, s.model)));
      if (s.probe) {
        const answer = h("div", { class: "q-explain", hidden: true }, h("p", null, s.probe.a));
        const show = h("button", { class: "link-btn", type: "button", onclick: () => {
          answer.hidden = false;
          show.remove();
        } }, "Show a strong reply");
        add(after, h("section", { class: "lcheck is-open" }, h("p", { class: "lcheck-label" }, "Follow-up"), h("p", { class: "q-stem" }, s.probe.q), h("div", { class: "q-tools" }, listenButton(s.probe.q)), show, answer));
      }
      add(after, h("div", { class: "quiz-next" },
        i > 0 ? h("button", { class: "btn", type: "button", onclick: () => go(i - 1) }, "Back") : null,
        h("button", { class: "btn btn-go", type: "button", onclick: () => go(i + 1) }, last ? "Finish and debrief" : "Next question")));
      stage.append(after);
    }
    paintClock();
    if (state.settings.speak && run.phase === "ask") speak(asked);
  }

  draw();
  return () => {
    clearInterval(timer);
    stopSpeaking();
    rec?.cleanup?.();
    document.body.classList.remove("in-run");
    save();
  };
}

/* ---- the debrief ---- */

export function debriefView(root, id) {
  const c = CASES[id];
  const run = state.current;
  if (!c) return notice(root, "That case is not here", "It may have been renamed.", "#/cases", "Back to the cases");
  if (!run || run.id !== id) {
    location.replace(`#/case/${id}`);
    return () => {};
  }
  const mock = run.mode === "mock";
  const budget = budgets(c, run.minutes);
  const seconds = run.times.reduce((a, b) => a + b, 0);
  const ratings = (run.ratings ||= {});
  c.stages.forEach((s, i) => {
    run.ticks[i] ||= s.points.map(() => false);
    run.calc[i] ||= [];
  });
  const cs = calcScore(c, run);
  const title = h("h1", { class: "display" });
  const paint = () => {
    title.textContent = `${pctText(coverage(c, run))} of the points covered`;
  };
  paint();

  const list = h("ol", { class: "res-list" });
  c.stages.forEach((s, i) => {
    const t = run.times[i];
    const b = budget[i] * 60;
    const mark = h("span", { class: "res-mark" });
    const ans = h("span", { class: "res-ans muted" });
    const paintRow = () => {
      const got = run.ticks[i].filter(Boolean).length;
      swap(mark, got >= s.points.length * 0.6 ? icon("check", "Most points covered") : got ? icon("half", "Some points covered") : icon("ring", "No points ticked"));
      ans.textContent = `${got} of ${s.points.length} points, ${clock(t)} of ${clock(b)}`;
    };
    paintRow();
    list.append(h("li", null, h("details", { open: mock },
      h("summary", null, mark, h("span", { class: "res-title" }, `${i + 1}. ${s.title}`), ans),
      h("div", { class: "q" },
        h("p", { class: "q-who" }, "Interviewer"),
        h("p", { class: "q-stem" }, s.ask),
        s.calc ? sumsBlock(s, run.calc[i], { live: false, checked: true, onInput: () => {}, onCheck: () => {} }) : null,
        h("div", { class: "q-feedback" },
          strongHead(s, null),
          tickList(s, run.ticks[i], () => {
            paintRow();
            paint();
            save();
          }),
          s.model ? h("div", { class: "q-explain" }, h("h2", { class: "h-note" }, "One way to say it"), h("p", { class: "model" }, s.model)) : null,
          s.probe ? h("section", { class: "lcheck" }, h("p", { class: "lcheck-label" }, "Follow-up"), h("p", { class: "q-stem" }, s.probe.q), h("div", { class: "q-explain" }, h("p", null, s.probe.a))) : null,
          run.notes[i] ? [h("p", { class: "q-who", style: "margin-top: 16px" }, "Your notes"), h("p", { class: "notes-static" }, run.notes[i])] : null)))));
  });

  const rate = h("div", { class: "rate" });
  RATINGS.forEach((name, r) => {
    const seg = h("div", { class: "seg", role: "radiogroup", "aria-label": name });
    LEVELS.forEach((level, k) => {
      const input = h("input", { type: "radio", name: `rate-${r}`, value: k + 1 });
      input.checked = ratings[name] === k + 1;
      input.addEventListener("change", () => {
        ratings[name] = k + 1;
        save();
      });
      seg.append(h("label", null, input, h("span", null, h("b", null, k + 1), level)));
    });
    rate.append(h("div", { class: "field" }, h("div", { class: "field-label" }, name), h("div", null, seg)));
  });
  const fix = h("input", { class: "text-input", type: "text", placeholder: "One thing to do differently next time", "aria-label": "One thing to do differently next time", value: run.fix || "" });
  fix.addEventListener("input", () => {
    run.fix = fix.value;
  });
  rate.append(h("div", { class: "field" }, h("div", { class: "field-label" }, "Next time"), h("div", null, fix)));

  clear(root).append(h("div", { class: "quiz quiz-results" },
    h("header", { class: "quiz-head" }, h("a", { class: "back", href: `#/case/${id}` }, icon("back"), "Case"), h("p", { class: "quiz-title" }, `Debrief: ${c.title}`)),
    title,
    h("p", { class: "res-line" }, mock ? `Timed mock, ${run.minutes} minutes. You used ${clock(seconds)}.` : `Guided run. ${clock(seconds)} of answering time.`, cs.total ? ` Numbers: ${cs.right} of ${cs.total} right.` : ""),
    h("p", { class: "res-line muted" }, mock ? "Go through each question, tick what you said, and read what you missed." : "Open any question to change a tick or reread the answer."),
    list,
    h("h2", { class: "h-sec" }, "Traps in this case"),
    h("ul", { class: "advice" }, c.traps.map((x) => h("li", null, x))),
    h("h2", { class: "h-sec" }, "Rate yourself"),
    h("p", { class: "muted sec-note" }, "Be strict. A 3 means an interviewer would have had no concerns."),
    rate,
    h("div", { class: "res-actions" }, h("button", { class: "btn btn-go", type: "button", onclick: () => {
      const entry = (state.cases[id] ||= { runs: [] });
      entry.runs.push({ at: new Date().toISOString(), mode: run.mode, minutes: run.minutes, coverage: coverage(c, run), seconds, calc: calcScore(c, run), moves: byMove(c, run), ratings: { ...ratings }, fix: run.fix || "" });
      state.current = null;
      save();
      markDay();
      toast("Saved.");
      location.hash = `#/case/${id}`;
    } }, "Save and finish"))));
  return () => save();
}
