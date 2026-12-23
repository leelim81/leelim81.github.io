// The case library, the case page, the player, and the debrief.
import { runBar, scaled, mins } from "./bar.js";
import { CONTENT } from "./content.js";
import { add, clear, clock, fmt, h, icon, reveal, swap, toast } from "./dom.js";
import { exhibitText, exhibitView } from "./exhibit.js";
import { copyText, listenButton, recorder, speak, stopSpeaking } from "./media.js";
import { CASES, MOVES, pctText } from "./plan.js";
import { notice, row } from "./shell.js";
import { state, save, bestRun, markDay } from "./store.js";

const RATINGS = CONTENT.format.scored.map(([name]) => name);
const LEVELS = ["Missed", "Shaky", "Solid", "Strong"];
const FIRST = CONTENT.moves[0].key;
const LAST = CONTENT.moves[CONTENT.moves.length - 1].key;
const MODE = { guided: "Guided", mock: "Timed", open: "Led by you" };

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
  const uses = {}; // two questions on the same move share its minutes
  for (const s of c.stages) uses[s.move] = (uses[s.move] || 0) + 1;
  return c.stages.map((s) => byKey[s.move] / uses[s.move]);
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
  if (run.mode === "open") return { right, total }; // the sums are not asked one by one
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
    h("p", { class: "hero-sub" }, CONTENT.site.casesIntro),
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
    add(page, h("section", { class: "lib-mod" }, h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, g + 1), group), h("p", { class: "muted sec-note" }, CONTENT.site.groupNotes[group]), list));
  });
  clear(root).append(page);
  return () => {};
}

/* ---- the case page ---- */

// led: the candidate drives, and the interviewer gives nothing until asked.
function briefText(c, minutes, led = false) {
  const lines = [
    CONTENT.site.brief,
    "",
    "How to run it",
    "- Speak only as the interviewer.",
    ...(led ? [
      "- Give me the case prompt, then stop talking. I lead this case. Do not offer the next question or a hint about what to cover.",
      "- Answer my questions from the case facts. If I ask for a fact that is not listed, invent a sensible one and stay consistent.",
      "- Give me an exhibit only when I ask for that kind of data. Read it as a small table and let me do the arithmetic aloud.",
      "- Interrupt me twice, at a third and at two thirds of the time, with one of the follow-up questions or a sharp objection from a skeptical client executive.",
      "- If I go silent for long or drift, say only: 'Where are you in your structure?'",
    ] : [
      "- Ask one question at a time, then wait for my answer.",
      "- Open with the case prompt. Answer my clarifying questions from the case facts. If I ask for a fact that is not listed, invent a sensible one and stay consistent.",
      "- Follow the question sequence, and react to what I say. Push back on weak reasoning. Ask 'why' and 'what else did you consider' often. Use the follow-up questions.",
      "- When a question has an exhibit or numbers, give them to me as a small table and let me do the arithmetic aloud.",
    ]),
    `- Keep time. The case should take about ${minutes} minutes. Tell me when half the time has gone.`,
    "- Do not show me the answer notes while the case is running.",
    `- At the end, ask for my recommendation in 60 seconds. Then give feedback: a score from 1 to 4 on ${RATINGS.map((r) => r.toLowerCase()).join(", ")}, each with one example from my answers. List the three most important points I missed, and name one thing to practise next. Be candid.`,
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
    if (s.exhibit) lines.push(...exhibitText(s.exhibit));
    if (s.calc) lines.push(`Calculation: ${s.calc.prompt}`, ...s.calc.parts.map((p) => `- ${p.label}: ${fmtNum(p.answer, p.d)} (${p.how})`));
    lines.push("A strong answer covers:", ...s.points.map((p) => `- ${p.t}${p.d && i > 0 ? ` ${p.d}` : ""}`));
    if (s.probe) lines.push(`Follow-up: ${s.probe.q}`, `Strong reply: ${s.probe.a}`);
    if (s.model) lines.push(`A strong close: ${s.model}`);
  });
  return lines.join("\n");
}

function start(c, mode) {
  state.current = { id: c.id, mode, minutes: state.settings.minutes, i: 0, phase: "ask", times: c.stages.map(() => 0), ticks: {}, calc: {}, notes: {}, checked: {}, startedAt: Date.now() };
  if (mode === "open") {
    // two interruptions, from different halves of the case
    const asks = c.stages.map((s, i) => (s.probe ? i : -1)).filter((i) => i > 0);
    const half = Math.ceil(asks.length / 2);
    const any = (list) => list[Math.floor(Math.random() * list.length)];
    state.current.cuts = [any(asks.slice(0, half)), any(asks.slice(half))].filter((i) => i != null);
  }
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
  CONTENT.site.lengths.forEach(([m, label]) => {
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
      h("button", { class: "btn", type: "button", onclick: () => start(c, "mock") }, "Start again, timed"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "open") }, "Start again, you lead"));
  } else {
    add(actions,
      h("button", { class: "btn btn-go", type: "button", onclick: () => start(c, "guided") }, "Start guided"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "mock") }, "Start timed mock"),
      h("button", { class: "btn", type: "button", onclick: () => start(c, "open") }, "Lead it yourself"));
  }

  const page = h("div", { class: "mock-intro" },
    h("a", { class: "back", href: "#/cases" }, icon("back"), "Cases"),
    h("h1", { class: "display-2" }, c.title),
    h("p", { class: "muted" }, `${c.client}. ${c.kind}.`),
    h("div", { class: "said" }, h("p", null, c.prompt)),
    listenButton(c.prompt),
    h("h2", { class: "h-note" }, "What this case tests"),
    h("ul", { class: "rules" }, c.tests.map((t) => h("li", null, t))),
    h("h2", { class: "h-note" }, "The questions, minute by minute"),
    barBox,
    length,
    h("p", { class: "muted mock-note" }, CONTENT.site.lengthNote),
    actions,
    h("p", { class: "muted mock-note" }, "Guided shows a strong answer after each question. A timed mock runs the clock, holds the answers back, and debriefs at the end. Lead it yourself gives you the prompt and nothing else: you decide what to cover, ask for the data you want, and get interrupted twice. Senior interviews run closer to that."),
    h("h2", { class: "h-note" }, "A spoken mock with an AI interviewer"),
    h("p", { class: "mock-note" }, "For a live back-and-forth, copy the interviewer brief and paste it into a new chat with an AI assistant. Voice mode works well. The brief holds the case, the follow-up questions, and the marking notes, so do not read it first."),
    h("div", { class: "btn-row" }, [[false, "Copy the interviewer brief"], [true, "Copy the brief for a case you lead"]].map(([led, label]) => h("button", { class: "btn", type: "button", onclick: async () => {
      const ok = await copyText(briefText(c, state.settings.minutes, led));
      toast(ok ? "Brief copied. Paste it into a new chat." : "Copying failed. Try another browser.");
    } }, icon("copy"), label))));

  if (runs.length) {
    add(page,
      h("h2", { class: "h-note" }, "Your runs"),
      h("table", { class: "mods" },
        h("thead", null, h("tr", null, ["Date", "Mode", "Covered", "Numbers", "Time"].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", null, runs.slice().reverse().map((r) => h("tr", null,
          h("td", null, new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })),
          h("td", null, r.mode === "guided" ? "Guided" : `${MODE[r.mode]}, ${r.minutes} min`),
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

// The points of a strong answer, to tick. A ticked point gets the highlighter, as everything that is yours does.
export function tickList(stage, ticks, onChange) {
  const first = stage.move === FIRST;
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

// The sums of a question, worked out. Used after a case you led, where nobody asked you for them one by one.
function workedSums(stage) {
  return h("section", { class: "sums" }, h("p", { class: "sum-ask" }, stage.calc.prompt),
    h("ul", { class: "rules" }, stage.calc.parts.map((p) => h("li", null, `${p.label}: `, h("b", null, `${fmtNum(p.answer, p.d)}${p.unit === "%" ? "%" : ""}`), h("span", { class: "muted" }, ` = ${p.how}`)))));
}

function briefDetails(c) {
  return h("details", { class: "ref" }, h("summary", null, "Case brief and facts"), h("div", { class: "said" }, h("p", null, c.prompt)), h("ul", { class: "rules" }, facts(c).map((f) => h("li", null, f))));
}

function strongHead(stage, count) {
  const label = stage.move === FIRST ? "Good questions, and the replies" : stage.move === LAST ? "A strong close has" : "A strong answer covers";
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
  if (run.mode === "open") return openRun(root, c, run);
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
      s.exhibit ? exhibitView(s.exhibit) : null,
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

/* ---- a case you lead: the prompt, the clock, data on request, and two interruptions ---- */

function openRun(root, c, run) {
  const total = run.minutes * 60;
  const budget = budgets(c, run.minutes);
  run.seen ||= {};
  document.body.classList.add("in-run");
  const used = () => run.times.reduce((a, b) => a + b, 0);
  const clockEl = h("span", { class: "mock-clock", role: "timer" });
  const pace = h("span", { class: "mock-pace" });
  const bar = runBar({ parts: caseParts(c, run.minutes), size: "slim" });
  // the pills carry the move's letter only: naming the question would give the structure away
  const pills = c.stages.map((s, i) => h("button", { class: "mock-pill", type: "button", "aria-label": `I am on ${MOVES[s.move].name}`, title: MOVES[s.move].name, onclick: () => {
    run.i = i;
    save();
    paint();
  } }, s.move));
  const cutBox = h("div", { class: "cuts" });

  function paintCuts() {
    clear(cutBox);
    (run.cuts || []).forEach((k, n) => {
      if (used() < total * (n ? 0.66 : 0.33)) return;
      const q = c.stages[k].probe.q;
      add(cutBox, h("section", { class: "lcheck is-open" }, h("p", { class: "lcheck-label" }, `The interviewer interrupts, ${n ? "again" : "a third of the way in"}`), h("p", { class: "q-stem" }, q), h("div", { class: "q-tools" }, listenButton(q)), h("p", { class: "muted" }, "Answer in two or three sentences, then say where you are going next.")));
    });
  }
  let shown = -1;
  function paint() {
    const left = total - used();
    clockEl.textContent = `${clock(Math.max(0, left))} left`;
    clockEl.classList.toggle("is-late", left <= 0);
    pace.textContent = `${MOVES[c.stages[run.i].move].name}: ${clock(run.times[run.i])} of ${clock(budget[run.i] * 60)}`;
    bar.setNeedle(used() / total);
    bar.setUsed(run.times);
    pills.forEach((p, k) => {
      p.classList.toggle("is-answered", run.times[k] > 0 && k !== run.i);
      if (k === run.i) p.setAttribute("aria-current", "true");
      else p.removeAttribute("aria-current");
    });
    const due = (run.cuts || []).filter((_, n) => used() >= total * (n ? 0.66 : 0.33)).length;
    if (due !== shown) {
      shown = due;
      paintCuts();
    }
  }
  const timer = setInterval(() => {
    run.times[run.i] += 1;
    if (run.times[run.i] % 5 === 0) save();
    paint();
  }, 1000);

  const data = h("div", { class: "asks" });
  c.stages.forEach((s, i) => {
    if (!s.exhibit) return;
    const box = h("div");
    const show = h("button", { class: "btn btn-small", type: "button", onclick: () => {
      run.seen[i] = true;
      save();
      draw();
    } }, `Ask for: ${s.exhibit.title}`);
    const draw = () => swap(box, run.seen[i] ? exhibitView(s.exhibit) : show);
    draw();
    data.append(box);
  });
  const pad = h("textarea", { class: "notes", rows: 10, placeholder: "Your structure, the numbers, and what you would say.", "aria-label": "Your notes" });
  pad.value = run.notes.open || "";
  pad.addEventListener("input", () => {
    run.notes.open = pad.value;
  });
  pad.addEventListener("change", save);
  const rec = recorder();
  clear(root).append(h("div", { class: "quiz" },
    h("header", { class: "run-top" },
      h("div", { class: "run-row" }, h("a", { class: "back", href: `#/case/${c.id}`, "aria-label": "Leave the case. Your place is kept." }, icon("back"), "Leave"), h("p", { class: "quiz-title" }, c.title), clockEl),
      h("div", { class: "run-pills" }, h("ol", { class: "mock-nav", "aria-label": "The move you are on" }, pills.map((p) => h("li", null, p))), pace),
      bar),
    h("div", { class: "q" },
      h("p", { class: "q-count" }, "You lead this case"),
      h("div", { class: "said" }, h("p", null, c.prompt)),
      h("div", { class: "q-tools" }, listenButton(c.prompt)),
      h("p", { class: "muted" }, "Run the whole case aloud: open, structure, work, and close. Tap a letter when you change moves, so the debrief can show where the time went."),
      cutBox,
      h("div", { class: "q-form" }, h("p", { class: "q-who" }, "You"), pad, rec),
      h("h2", { class: "h-note" }, "Data the interviewer has"),
      data,
      h("details", { class: "ref" }, h("summary", null, "Replies to your opening questions. Ask first, then look."), h("ul", { class: "rules" }, facts(c).map((f) => h("li", null, f)))),
      h("div", { class: "quiz-next" }, h("button", { class: "btn btn-go", type: "button", onclick: () => {
        run.phase = "debrief";
        save();
        location.hash = `#/case/${c.id}/debrief`;
      } }, "I have closed the case")))));
  paint();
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
  const mock = run.mode !== "guided";
  const open = run.mode === "open";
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
        s.exhibit && open ? exhibitView(s.exhibit) : null,
        s.calc && open ? workedSums(s) : s.calc ? sumsBlock(s, run.calc[i], { live: false, checked: true, onInput: () => {}, onCheck: () => {} }) : null,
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
    h("p", { class: "res-line" }, open ? `A case you led, ${run.minutes} minutes. You used ${clock(seconds)}.` : mock ? `Timed mock, ${run.minutes} minutes. You used ${clock(seconds)}.` : `Guided run. ${clock(seconds)} of answering time.`, cs.total ? ` Numbers: ${cs.right} of ${cs.total} right.` : ""),
    h("p", { class: "res-line muted" }, open ? "These are the questions a strong candidate raises without being asked. Tick what you covered on your own, and note what you never reached." : mock ? "Go through each question, tick what you said, and read what you missed." : "Open any question to change a tick or reread the answer."),
    open && run.notes.open ? h("details", { class: "ref" }, h("summary", null, "Your notes from the case"), h("p", { class: "notes-static" }, run.notes.open)) : null,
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
