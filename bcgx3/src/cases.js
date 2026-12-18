// The case library, the case player, and the debrief.
import { CONTENT } from "./content.js";
import { h, fmt, clock, icon, toast, reveal, put, swap } from "./dom.js";
import { state, save, bestRun } from "./store.js";
import { dial, scaled } from "./dial.js";
import { listenButton, recorder, copyText, stopSpeaking, speak } from "./media.js";

const CASES = Object.fromEntries(CONTENT.cases.map((c) => [c.id, c]));
const MOVES = Object.fromEntries(CONTENT.moves.map((m) => [m.key, m]));
const RATINGS = ["Structure", "Technical depth", "Business judgment", "Numbers", "Communication"];
const LEVELS = ["Missed", "Shaky", "Solid", "Strong"];

export const fmtNum = (x, d = 0) => Number(x).toLocaleString("en-SG", { minimumFractionDigits: d, maximumFractionDigits: d });
export const pctText = (x) => `${Math.round(x * 100)}%`;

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
  const byKey = Object.fromEntries(scaled(CONTENT.moves, minutes).map((m) => [m.key, m.minutes]));
  return c.stages.map((s) => byKey[s.move]);
}

function facts(c) {
  return c.stages[0].points.filter((p) => p.d).map((p) => p.d);
}

function coverage(c, run) {
  let got = 0;
  let all = 0;
  c.stages.forEach((s, i) => {
    all += s.points.length;
    got += (run.ticks[i] || []).filter(Boolean).length;
  });
  return all ? got / all : 0;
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

/* ---------- Library ---------- */

export function casesView(view) {
  put(view, 
    h("h1", null, "Cases"),
    h("p", { class: "lede" }, "Twelve cases led by an interviewer. Answer each question aloud, then compare with a strong answer and tick what you covered."),
  );
  for (const group of CONTENT.groups) {
    const list = CONTENT.cases.filter((c) => c.group === group);
    if (!list.length) continue;
    put(view, h("h2", { class: "group" }, group));
    const ul = h("ul", { class: "case-list" });
    for (const c of list) {
      const best = bestRun(c.id);
      const live = state.current?.id === c.id;
      ul.append(h("li", null, h("a", { class: "case-row", href: `#/case/${c.id}` },
        h("div", { class: "case-main" },
          h("h3", null, c.title),
          h("p", { class: "case-meta" }, `${c.client}. ${c.kind}.`),
          h("p", { class: "case-blurb" }, c.blurb)),
        h("div", { class: `case-state ${best ? "has" : ""}` },
          live ? h("span", { class: "pill live" }, "In progress") : best ? [h("strong", null, pctText(best.coverage)), h("span", null, "covered")] : h("span", { class: "pill" }, "New")))));
    }
    put(view, ul);
  }
}

/* ---------- Case page ---------- */

function briefText(c, minutes) {
  const lines = [];
  lines.push(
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
  );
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

function lengthToggle(onChange) {
  const wrap = h("div", { class: "segmented", role: "group", "aria-label": "Case length" });
  [[40, "40 minutes", "First interview"], [30, "30 minutes", "Final rounds"]].forEach(([m, label, sub]) => {
    const b = h("button", { type: "button", "aria-pressed": String(state.settings.minutes === m) }, h("strong", null, label), h("span", null, sub));
    b.addEventListener("click", () => {
      state.settings.minutes = m;
      save();
      wrap.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      onChange?.(m);
    });
    wrap.append(b);
  });
  return wrap;
}

function start(c, mode) {
  state.current = {
    id: c.id, mode, minutes: state.settings.minutes, i: 0, phase: "ask",
    times: c.stages.map(() => 0), ticks: {}, calc: {}, notes: {}, checked: {}, startedAt: Date.now(),
  };
  save();
  location.hash = `#/case/${c.id}/run`;
}

export function caseView(view, id) {
  const c = CASES[id];
  if (!c) return notFound(view);
  const runs = state.cases[id]?.runs || [];
  const live = state.current?.id === id ? state.current : null;

  put(view, 
    h("a", { class: "back", href: "#/cases" }, icon("back", 18), "Cases"),
    h("h1", null, c.title),
    h("p", { class: "lede" }, `${c.client}. ${c.kind}.`),
    h("section", { class: "says" },
      h("p", { class: "who" }, "Interviewer"),
      h("p", { class: "ask" }, c.prompt),
      listenButton(c.prompt)),
    h("h2", null, "What this case tests"),
    h("ul", { class: "chips" }, c.tests.map((t) => h("li", null, t))),
    h("h2", null, "Run it"),
    lengthToggle(),
  );

  const actions = h("div", { class: "actions" });
  if (live) {
    actions.append(
      h("a", { class: "button primary", href: live.phase === "debrief" ? `#/case/${id}/debrief` : `#/case/${id}/run` }, "Resume where you stopped"),
      h("button", { class: "button", type: "button", onClick: () => start(c, "guided") }, "Start again, guided"),
      h("button", { class: "button", type: "button", onClick: () => start(c, "mock") }, "Start again, timed"));
  } else {
    actions.append(
      h("button", { class: "button primary", type: "button", onClick: () => start(c, "guided") }, "Start guided"),
      h("button", { class: "button", type: "button", onClick: () => start(c, "mock") }, "Start timed mock"));
  }
  put(view, actions,
    h("p", { class: "hint" }, "Guided shows a strong answer after each question. A timed mock runs the clock, holds the answers back, and debriefs at the end."));

  put(view, 
    h("h2", null, "Practise with an AI interviewer"),
    h("p", null, "For a live back-and-forth, copy the interviewer brief and paste it into a new chat with an AI assistant. Voice mode works well. The brief holds the case, the follow-up questions, and the marking notes, so do not read it yourself first."),
    h("div", { class: "actions" }, h("button", { class: "button", type: "button", onClick: async () => {
      const ok = await copyText(briefText(c, state.settings.minutes));
      toast(ok ? "Brief copied. Paste it into a new chat." : "Copying failed. Try another browser.");
    } }, icon("copy", 18), "Copy the interviewer brief")),
  );

  if (runs.length) {
    put(view, h("h2", null, "Your runs"));
    const table = h("table", { class: "runs" }, h("thead", null, h("tr", null, ["Date", "Mode", "Covered", "Numbers", "Time"].map((x) => h("th", null, x)))));
    const body = h("tbody");
    runs.slice().reverse().forEach((r) => put(body, h("tr", null,
      h("td", null, new Date(r.at).toLocaleDateString("en-SG", { day: "numeric", month: "short" })),
      h("td", null, r.mode === "mock" ? `Timed, ${r.minutes} min` : "Guided"),
      h("td", null, pctText(r.coverage)),
      h("td", null, r.calc.total ? `${r.calc.right} of ${r.calc.total}` : ""),
      h("td", null, clock(r.seconds)))));
    table.append(body);
    put(view, h("div", { class: "scroll-x" }, table), h("h2", null, "Traps in this case"), h("ul", { class: "plain" }, c.traps.map((t) => h("li", null, t))));
  }
}

/* ---------- Shared pieces ---------- */

function exhibitTable(ex) {
  const table = h("table", null,
    h("thead", null, h("tr", null, ex.cols.map((x) => h("th", null, x)))),
    h("tbody", null, ex.rows.map((r) => h("tr", null, r.map((x) => h("td", null, x))))));
  return h("figure", { class: "exhibit" },
    h("figcaption", null, ex.title),
    h("div", { class: "scroll-x" }, table),
    ex.note ? h("p", { class: "note" }, ex.note) : null);
}

function tickList(stage, ticks, onChange) {
  const first = stage.move === "C";
  const ul = h("ul", { class: "ticks" });
  stage.points.forEach((p, j) => {
    const box = h("input", { type: "checkbox", id: `t${Math.random().toString(36).slice(2)}` });
    box.checked = Boolean(ticks[j]);
    box.addEventListener("change", () => {
      ticks[j] = box.checked;
      onChange();
    });
    ul.append(h("li", null, box, h("label", { for: box.id },
      h("span", { class: "pt" }, fmt(p.t)),
      p.d ? h("span", { class: "pd" }, first ? h("b", null, "Interviewer: ") : null, fmt(p.d)) : null)));
  });
  return ul;
}

function calcBlock(stage, values, { live, checked, onInput, onCheck }) {
  const wrap = h("section", { class: "calc" }, h("p", { class: "calc-ask" }, stage.calc.prompt));
  stage.calc.parts.forEach((p, j) => {
    const input = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": p.label, value: values[j] ?? "" });
    input.addEventListener("input", () => {
      values[j] = input.value;
      onInput();
    });
    const row = h("div", { class: "calc-row" }, h("label", null, p.label), input);
    if (checked) {
      const ok = numRight(parseNum(values[j] ?? ""), p.answer, p.tol);
      row.classList.add(ok ? "right" : "wrong");
      row.append(h("p", { class: "calc-fb" }, h("b", null, ok ? "Right. " : "Not yet. "), `${fmtNum(p.answer, p.d)}${p.unit === "%" ? "%" : ""}`, h("span", null, ` = ${p.how}`)));
    }
    wrap.append(row);
  });
  if (live && !checked) wrap.append(h("button", { class: "button small", type: "button", onClick: onCheck }, "Check my numbers"));
  return wrap;
}

function briefDetails(c) {
  return h("details", { class: "brief" },
    h("summary", null, "Case brief and facts"),
    h("p", null, c.prompt),
    h("ul", { class: "plain" }, facts(c).map((f) => h("li", null, f))));
}

function notFound(view) {
  put(view, h("h1", null, "That case is not here"), h("p", null, h("a", { href: "#/cases" }, "Back to the cases")));
}

/* ---------- Player ---------- */

export function runView(view, id) {
  const c = CASES[id];
  const run = state.current;
  if (!c) return notFound(view);
  if (!run || run.id !== id) {
    location.replace(`#/case/${id}`);
    return undefined;
  }
  if (run.phase === "debrief") {
    location.replace(`#/case/${id}/debrief`);
    return undefined;
  }
  const mock = run.mode === "mock";
  const budget = budgets(c, run.minutes);
  const total = run.minutes * 60;
  let rec = null;

  document.body.classList.add("in-run");
  const ring = dial({ moves: scaled(CONTENT.moves, run.minutes), letters: false, label: "Time used" });
  const stageLabel = h("p", { class: "run-stage" });
  const stageClock = h("p", { class: "run-clock" });
  const bar = h("header", { class: "runbar" },
    h("div", { class: "run-dial" }, ring.el),
    h("div", { class: "run-text" }, stageLabel, stageClock),
    h("a", { class: "ghost small", href: `#/case/${id}`, "aria-label": "Leave the case. Your place is kept." }, "Leave"));
  const body = h("div", { class: "run-body" });
  put(view, bar, body);

  const used = () => run.times.reduce((a, b) => a + b, 0);

  function paintClock() {
    const s = c.stages[run.i];
    const b = budget[run.i] * 60;
    const t = run.times[run.i];
    stageLabel.textContent = `${run.i + 1} of ${c.stages.length}. ${MOVES[s.move].name}`;
    swap(stageClock, 
      h("span", { class: t > b ? "over" : "" }, `${clock(t)} of ${clock(b)}`),
      mock ? h("span", { class: used() > total ? "over total" : "total" }, `${clock(Math.max(0, total - used()))} left`) : null);
    ring.update({ elapsed: mock ? used() : null, active: s.move });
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
    run.ticks[i] ||= s.points.map(() => false);
    run.calc[i] ||= [];
    const asked = i === 0 ? `${c.prompt} ${s.ask}` : s.ask;
    body.replaceChildren();

    put(body, h("section", { class: "says" },
      h("p", { class: "who" }, "Interviewer"),
      i === 0 ? h("p", { class: "ask lead-in" }, c.prompt) : null,
      h("p", { class: "ask" }, s.ask),
      listenButton(asked)));
    if (i > 0) put(body, briefDetails(c));
    if (s.exhibit) put(body, exhibitTable(s.exhibit));
    if (s.calc) {
      put(body, calcBlock(s, run.calc[i], {
        live: !mock, checked: Boolean(run.checked[i]), onInput: save,
        onCheck: () => {
          run.checked[i] = true;
          save();
          draw();
        },
      }));
    }

    const pad = h("textarea", { class: "pad", rows: 4, placeholder: "Notes, if you want them. Say the answer aloud.", "aria-label": "Your notes" });
    pad.value = run.notes[i] || "";
    pad.addEventListener("input", () => {
      run.notes[i] = pad.value;
    });
    pad.addEventListener("change", save);
    rec = recorder();
    put(body, h("section", { class: "yours" }, h("p", { class: "who" }, "You"), pad, rec));

    if (run.phase === "ask") {
      const label = mock ? (i === c.stages.length - 1 ? "Finish and debrief" : "I have answered") : "Show a strong answer";
      put(body, h("div", { class: "actions sticky" }, h("button", { class: "button primary", type: "button", onClick: () => {
        stopSpeaking();
        if (mock) {
          const hasFollow = i === 0 || s.probe;
          if (!hasFollow) return go(i + 1);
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
      const after = h("div", { id: "after" });
      if (i === 0) {
        put(after, h("section", { class: "says" }, h("p", { class: "who" }, "Interviewer, answering your questions"),
          h("ul", { class: "plain" }, facts(c).map((f) => h("li", null, f)))));
      }
      if (s.probe) put(after, h("section", { class: "says push" }, h("p", { class: "who" }, "Follow-up"), h("p", { class: "ask" }, s.probe.q), listenButton(s.probe.q)));
      put(after, h("div", { class: "actions sticky" }, h("button", { class: "button primary", type: "button", onClick: () => go(i + 1) },
        i === c.stages.length - 1 ? "Finish and debrief" : "Next question")));
      put(body, after);
    } else {
      const after = h("div", { id: "after" });
      const count = h("span", { class: "count" });
      const paintCount = () => {
        count.textContent = `${run.ticks[i].filter(Boolean).length} of ${s.points.length}`;
      };
      paintCount();
      put(after, h("section", { class: "strong" },
        h("p", { class: "who" }, s.move === "C" ? "Good questions, and the replies" : s.move === "S" ? "A strong close has" : "A strong answer covers", count),
        h("p", { class: "hint" }, "Tick what you said."),
        tickList(s, run.ticks[i], () => {
          paintCount();
          save();
        }),
        s.model ? [h("p", { class: "who" }, "One way to say it"), h("p", { class: "model" }, s.model)] : null));
      if (s.probe) {
        const answer = h("p", { class: "probe-a", hidden: true }, s.probe.a);
        const reveal = h("button", { class: "button small", type: "button", onClick: () => {
          answer.hidden = false;
          reveal.remove();
        } }, "Show a strong reply");
        put(after, h("section", { class: "says push" }, h("p", { class: "who" }, "Follow-up"), h("p", { class: "ask" }, s.probe.q), listenButton(s.probe.q), reveal, answer));
      }
      put(after, h("div", { class: "actions sticky" },
        i > 0 ? h("button", { class: "button", type: "button", onClick: () => go(i - 1) }, "Back") : null,
        h("button", { class: "button primary", type: "button", onClick: () => go(i + 1) }, i === c.stages.length - 1 ? "Finish and debrief" : "Next question")));
      put(body, after);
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

/* ---------- Debrief ---------- */

export function debriefView(view, id) {
  const c = CASES[id];
  const run = state.current;
  if (!c) return notFound(view);
  if (!run || run.id !== id) {
    location.replace(`#/case/${id}`);
    return undefined;
  }
  const mock = run.mode === "mock";
  const budget = budgets(c, run.minutes);
  const seconds = run.times.reduce((a, b) => a + b, 0);
  const ratings = (run.ratings ||= {});
  c.stages.forEach((s, i) => {
    run.ticks[i] ||= s.points.map(() => false);
    run.calc[i] ||= [];
  });

  const cov = h("strong");
  const paint = () => {
    cov.textContent = pctText(coverage(c, run));
  };
  paint();
  const cs = calcScore(c, run);

  put(view, 
    h("h1", null, "Debrief"),
    h("p", { class: "lede" }, `${c.title}. ${mock ? `Timed mock, ${run.minutes} minutes.` : "Guided run."}`),
    h("div", { class: "stats" },
      h("div", null, cov, h("span", null, "of the points covered")),
      h("div", null, h("strong", null, cs.total ? `${cs.right} of ${cs.total}` : "None"), h("span", null, "numbers right")),
      h("div", null, h("strong", { class: mock && seconds > run.minutes * 60 ? "over" : "" }, clock(seconds)), h("span", null, mock ? `used of ${run.minutes}:00` : "answering time"))),
    mock ? h("p", { class: "hint" }, "Go through each question, tick what you said, and read what you missed.") : null,
  );

  c.stages.forEach((s, i) => {
    const t = run.times[i];
    const b = budget[i] * 60;
    const count = h("span", { class: "count" });
    const paintCount = () => {
      count.textContent = `${run.ticks[i].filter(Boolean).length} of ${s.points.length}`;
    };
    paintCount();
    const d = h("details", { class: "stage", open: mock },
      h("summary", null,
        h("span", { class: "st-title" }, `${i + 1}. ${s.title}`),
        h("span", { class: `st-time ${t > b * 1.25 ? "over" : ""}` }, `${clock(t)} of ${clock(b)}`),
        count),
      h("p", { class: "st-ask" }, s.ask),
      s.calc ? calcBlock(s, run.calc[i], { live: false, checked: true, onInput: () => {}, onCheck: () => {} }) : null,
      tickList(s, run.ticks[i], () => {
        paintCount();
        paint();
        save();
      }),
      s.model ? [h("p", { class: "who" }, "One way to say it"), h("p", { class: "model" }, s.model)] : null,
      s.probe ? h("div", { class: "says push" }, h("p", { class: "who" }, "Follow-up"), h("p", { class: "ask" }, s.probe.q), h("p", { class: "probe-a" }, s.probe.a)) : null,
      run.notes[i] ? h("div", { class: "yours" }, h("p", { class: "who" }, "Your notes"), h("p", { class: "pad static" }, run.notes[i])) : null);
    put(view, d);
  });

  put(view, h("h2", null, "Traps in this case"), h("ul", { class: "plain" }, c.traps.map((x) => h("li", null, x))));

  put(view, h("h2", null, "Rate yourself"), h("p", { class: "hint" }, "Be strict. A 3 means an interviewer would have had no concerns."));
  const rate = h("div", { class: "rate" });
  RATINGS.forEach((name) => {
    const row = h("div", { class: "rate-row", role: "group", "aria-label": name }, h("span", null, name));
    const buttons = h("div", { class: "rate-buttons" });
    LEVELS.forEach((level, k) => {
      const btn = h("button", { type: "button", "aria-pressed": String(ratings[name] === k + 1) }, h("b", null, String(k + 1)), h("span", null, level));
      btn.addEventListener("click", () => {
        ratings[name] = k + 1;
        buttons.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === btn)));
        save();
      });
      buttons.append(btn);
    });
    row.append(buttons);
    rate.append(row);
  });
  const fix = h("input", { type: "text", placeholder: "One thing to do differently next time", "aria-label": "One thing to do differently next time", value: run.fix || "" });
  fix.addEventListener("input", () => {
    run.fix = fix.value;
  });
  put(view, rate, h("div", { class: "field" }, fix),
    h("div", { class: "actions" }, h("button", { class: "button primary", type: "button", onClick: () => {
      const entry = (state.cases[id] ||= { runs: [] });
      entry.runs.push({ at: new Date().toISOString(), mode: run.mode, minutes: run.minutes, coverage: coverage(c, run), seconds, calc: calcScore(c, run), ratings: { ...ratings }, fix: run.fix || "" });
      state.current = null;
      save();
      toast("Saved.");
      location.hash = `#/case/${id}`;
    } }, "Save and finish")));
  return () => save();
}
