// A mock test: one clock, no hints, and scoring by your best submission on each question.
// Four linked coding questions on one story in 90 minutes, one for each skill on the invite, as on the real test.
import { partAt, runBar } from "./bar.js";
import { B, X, nextLink, payload, starterOf } from "./content.js";
import { ask, clear, clock, h, icon, plural } from "./dom.js";
import { highlight } from "./editor.js";
import { workspace } from "./ide.js";
import { notebookChanged } from "./notebook.js";
import { startRuntime } from "./runtime.js";
import { notice, themeButton } from "./shell.js";
import { S, dropCode, getCode, logDay, save, saveNow, setCode, task } from "./store.js";
import { POINTS } from "./unittests.js";

const draftKey = (mockId, exId) => `mock:${mockId}:${exId}`;
const GAP = 90; // a gap this long between clock ticks means the computer slept, so it is not counted

export function mockView(root, id) {
  const mock = X.mock[id];
  if (!mock) return notice(root, "That mock test is not here", "The link may be old.");
  const rec = (S().mocks[id] ||= { status: "new" });
  const total = mock.minutes * 60;
  const items = mock.questions.map((qid) => ({ kind: "code", id: qid, ex: X.ex[qid], module: X.ex[qid].module }));
  // The report is split by question. Each question has the budget of its module.
  const groups = items.map((it, i) => ({ key: it.id, n: i + 1, name: it.ex.title, minutes: it.ex.minutes, module: it.module, items: [it] }));
  const rest = mock.minutes - groups.reduce((n, g) => n + g.minutes, 0); // minutes left for a last check
  let cleanup = null;
  let here = true;

  function show() {
    if (!here) return;
    cleanup?.();
    cleanup = null;
    clear(root);
    document.body.classList.toggle("focus", rec.status === "running");
    if (rec.status === "running") cleanup = running();
    else if (rec.status === "done") report();
    else intro();
    window.scrollTo(0, 0);
  }

  // ---- before -------------------------------------------------------------------------------
  function intro() {
    startRuntime();
    items.forEach((it) => payload(it.id).catch(() => {}));
    const bar = runBar({ parts: groups, rest });
    root.append(
      h(
        "div",
        { class: "mock-intro" },
        h("a", { class: "back", href: "#/" }, icon("back"), "Plan"),
        h("h1", { class: "display" }, mock.title),
        h("p", { class: "hero-sub" }, `${mock.story}. ${items.length} questions, ${mock.minutes} minutes, one sitting.`),
        mock.note ? h("p", { class: "mock-note" }, mock.note) : null,
        bar,
        h(
          "ul",
          { class: "rules" },
          h("li", null, "Four coding questions on one story, one for each skill on the invite: an analysis, then querying, cleaning, and a model. There is no quiz."),
          h("li", null, "There are no hints and no solutions. As on the real test, you may look up syntax in the official pandas, scikit-learn, and matplotlib documentation, in one other tab, and nothing else."),
          h("li", null, "Each question opens in a Jupyter notebook, as on the real platform. Run your cells so that they save the files the question asks for. Move between questions in any order: Back to questions lists them, and the menu at the top jumps to one."),
          h("li", null, "Run Tests runs the sample tests and shows why each one fails. Submit runs every test and records a score out of 300. Your best submission on each question counts, so submit early and again after each fix."),
          h("li", null, "A question you never submit scores nothing, as on the real platform."),
          h("li", null, "The clock stops if you close this page, so a dropped connection costs nothing. The real test does not stop."),
        ),
        h("p", { class: "muted" }, `A good order: take the questions as they come, and read each one's output spec before its story. Submit a working answer before you improve it, and keep ${groups.at(-1).minutes} minutes for the model.`),
        h(
          "button",
          {
            class: "btn btn-go btn-big",
            type: "button",
            onclick: () => {
              Object.assign(rec, { status: "running", started: Date.now(), remaining: total, at: 0, answers: {}, time: {}, submitted: {}, best: {} });
              save();
              show();
            },
          },
          `Start the ${mock.minutes} minutes`,
        ),
      ),
    );
  }

  // ---- during -------------------------------------------------------------------------------
  function running() {
    startRuntime();
    items.forEach((it) => payload(it.id).catch(() => {}));
    rec.best ||= {};
    rec.submitted ||= {};
    rec.time ||= {};
    let child = null;
    let last = Date.now();
    let ticks = 0;
    let finishing = false;
    const stage = h("div", { class: "mock-stage is-ide" });
    const clockEl = h("span", { class: "mock-clock", role: "timer" });
    let menuEl = null;

    const bestOf = (it) => rec.best[it.id]?.score.points ?? null;
    const state = (it) => (rec.submitted[it.id] ? "submitted" : notebookChanged(getCode(draftKey(id, it.id)), it.ex.starter, it.ex.loaded, ...(it.ex.legacy || [])) ? "started" : "open");
    const stateLabel = (it) => ({ submitted: `Submitted, ${bestOf(it)}/${POINTS}`, started: "Not submitted", open: "Not started" })[state(it)];

    function paintClock() {
      const left = Math.ceil(rec.remaining);
      clockEl.replaceChildren(icon("clock"), `${Math.ceil(left / 60)}m left`);
      clockEl.title = `${clock(left)} left on the clock`;
      clockEl.classList.toggle("is-late", left <= 300);
    }

    function closeMenu() {
      menuEl?.remove();
      menuEl = null;
    }

    function questionMenu(btn) {
      if (menuEl) return closeMenu();
      const r = btn.getBoundingClientRect();
      menuEl = h(
        "div",
        { class: "lab-menu mock-qmenu", role: "menu" },
        items.map((it, i) =>
          h(
            "button",
            { class: "lab-menu-item", type: "button", role: "menuitem", onclick: () => (closeMenu(), open(i)) },
            h("span", { class: "lab-menu-check" }, i === rec.at ? "✓" : ""),
            h("span", { class: "lab-menu-label" }, `Question ${i + 1}: ${it.ex.title}`),
            h("span", { class: "lab-menu-key" }, stateLabel(it)),
          ),
        ),
        h("div", { class: "lab-menu-sep" }),
        h("button", { class: "lab-menu-item", type: "button", role: "menuitem", onclick: () => (closeMenu(), list()) }, h("span", { class: "lab-menu-check" }), h("span", { class: "lab-menu-label" }, "Back to questions"), h("span")),
      );
      document.body.append(menuEl);
      menuEl.style.left = Math.max(4, Math.min(window.innerWidth - menuEl.offsetWidth - 4, r.left)) + "px";
      menuEl.style.top = r.bottom + 4 + "px";
      menuEl.querySelector("button")?.focus();
      setTimeout(() => document.addEventListener("mousedown", away, true), 0);
    }
    const away = (e) => {
      if (menuEl && !menuEl.contains(e.target) && !e.target.closest(".mock-qbtn")) {
        closeMenu();
        document.removeEventListener("mousedown", away, true);
      }
    };

    // the question list: where Back to questions goes, and where you finish the test
    function list() {
      child?.destroy();
      child = null;
      rec.at = -1;
      save();
      clear(stage);
      stage.className = "mock-stage is-list";
      const bar = runBar({ parts: groups, rest, size: "slim" });
      bar.setNeedle?.((total - rec.remaining) / total);
      const part = partAt(groups, total - rec.remaining);
      stage.append(
        h(
          "div",
          { class: "mock-list" },
          h("div", { class: "mock-list-head" }, h("h1", { class: "display-2" }, mock.title), h("span", { class: "mock-list-clock" }, clockEl), themeButton()),
          h("p", { class: "muted" }, part ? `By the clock, you would be on question ${part.n}: ${X.mod[part.module].short.toLowerCase()}.` : "By the clock, this is time for a last check."),
          bar,
          h(
            "ol",
            { class: "mock-qs" },
            items.map((it, i) =>
              h(
                "li",
                null,
                h(
                  "button",
                  { class: "mock-q is-" + state(it), type: "button", onclick: () => open(i) },
                  h("span", { class: "mock-q-n" }, i + 1),
                  h("span", { class: "mock-q-body" }, h("span", { class: "mock-q-title" }, it.ex.title), h("span", { class: "mock-q-meta" }, `${X.mod[it.module].name}, about ${it.ex.minutes} minutes`)),
                  h("span", { class: "mock-q-state" }, stateLabel(it)),
                ),
              ),
            ),
          ),
          h("div", { class: "mock-list-actions" }, h("button", { class: "btn btn-go", type: "button", onclick: () => open(0) }, "Go to question 1"), h("button", { class: "btn", type: "button", onclick: confirmFinish }, "Finish the test")),
        ),
      );
    }

    function open(i) {
      closeMenu();
      child?.destroy();
      child = null;
      rec.at = i;
      save();
      clear(stage);
      stage.className = "mock-stage is-ide";
      const it = items[i];
      const qbtn = h("button", { class: "mock-qbtn", type: "button", "aria-haspopup": "menu", onclick: (e) => questionMenu(e.currentTarget) }, `Question ${i + 1} of ${items.length}`, rec.submitted[it.id] ? h("span", { class: "mock-qsub" }, " Submitted") : null, icon("caret"));
      child = workspace({
        ex: it.ex,
        key: draftKey(id, it.id),
        mode: "mock",
        heading: `Question ${i + 1} of ${items.length}`,
        progress: { hints: 0, peeked: false, solved: false },
        onProgress() {},
        best: bestOf(it),
        header: { back: { label: "Back to questions", onClick: () => list() }, title: it.ex.title, center: qbtn, extras: [h("button", { class: "ide-btn mock-finish", type: "button", onclick: confirmFinish }, "Finish test")] },
        clock: clockEl,
        onSkip: () => open((i + 1) % items.length),
        onSubmit: (sub) => {
          rec.submitted[it.id] = sub.at;
          const prev = rec.best[it.id];
          if (!prev || sub.score.points >= prev.score.points) rec.best[it.id] = { score: sub.score, items: sub.items, notes: sub.notes, at: sub.at };
          save();
          if (!qbtn.querySelector(".mock-qsub")) qbtn.insertBefore(h("span", { class: "mock-qsub" }, " Submitted"), qbtn.lastChild);
        },
      });
      stage.append(child.el);
    }

    async function confirmFinish() {
      closeMenu();
      const unsent = items.filter((it) => !rec.submitted[it.id]).length;
      const yes = await ask({
        title: "Finish the test?",
        body: h("p", null, unsent ? `${plural(unsent, "question")} ${unsent === 1 ? "has" : "have"} no submission and will score 0. ` : "", `You have ${clock(rec.remaining)} left, and you can't change anything after this.`),
        actions: [{ label: "Keep working", value: false, focus: true }, { label: "Finish and see my results", value: true, kind: "btn-go" }],
      });
      if (yes) finish(false);
    }

    function finish(timeUp) {
      if (finishing) return;
      finishing = true;
      clearInterval(iv);
      child?.destroy();
      child = null;
      closeMenu();
      document.querySelectorAll("dialog.dlg:not(.dlg-lock)").forEach((d) => {
        d.close();
        d.remove();
      });
      const rep = { ts: Date.now(), used: Math.round(total - rec.remaining), timeUp, code: {}, modules: {}, points: 0, outOf: 100 };
      for (const it of items) rep.code[it.id] = scored(it);
      tally(rep);
      Object.assign(rec, { status: "done", report: rep });
      credit(rep);
      saveNow();
      show();
    }

    root.append(h("div", { class: "mock-page" }, stage));

    const iv = setInterval(() => {
      const now = Date.now();
      const dt = (now - last) / 1000;
      last = now;
      if (finishing) return;
      if (dt > 0 && dt < GAP) {
        rec.remaining = Math.max(0, rec.remaining - dt);
        const cur = items[rec.at]?.id;
        if (cur) rec.time[cur] = (rec.time[cur] || 0) + dt;
      }
      paintClock();
      if (++ticks % 5 === 0) logDay({ s: 5 });
      if (rec.remaining <= 0) finish(true);
    }, 1000);

    paintClock();
    if (rec.at === -1) list();
    else open(Math.max(0, Math.min(rec.at || 0, items.length - 1)));
    return () => {
      clearInterval(iv);
      closeMenu();
      document.removeEventListener("mousedown", away, true);
      child?.destroy();
      save();
    };
  }

  // ---- scoring: the best submission of each question ----------------------------------------
  function scored(it) {
    const b = rec.best?.[it.id];
    if (!b) return { passed: 0, total: it.ex.checks.length, points: 0, items: [], notes: [], ok: false, submitted: false };
    return { passed: b.score.passed, total: b.score.total, points: b.score.points, scoredTests: b.score.scored, items: b.items, notes: b.notes || [], ok: b.score.all, submitted: true };
  }

  function tally(rep) {
    let sum = 0;
    for (const g of groups) {
      const r = rep.code[g.key];
      rep.modules[g.key] = { got: r.passed, of: r.total, points: r.points, frac: r.points / POINTS, seconds: Math.round(rec.time?.[g.key] || 0) };
      sum += r.points;
    }
    rep.sum = sum;
    rep.max = POINTS * groups.length;
    rep.points = Math.round((sum / rep.max) * 100);
  }

  // A question that passes every test in the mock counts as solved everywhere else too.
  function credit(rep) {
    let solved = 0;
    for (const [exId, r] of Object.entries(rep.code)) {
      if (!r.ok) continue;
      const t = task(exId);
      if (!t.passed) solved++;
      t.started ||= rec.started;
      t.passed ||= Date.now();
      t.solved = true;
      t.seconds = Math.round(rec.time?.[exId] || 0);
      t.best = t.best ? Math.min(t.best, t.seconds) : t.seconds;
      t.submits ||= 1;
      t.checks = { passed: r.passed, total: r.total };
      t.points = Math.max(t.points || 0, r.points);
      if (getCode(exId) == null) setCode(exId, getCode(draftKey(id, exId)) ?? starterOf(X.ex[exId]));
    }
    if (solved) logDay({ t: solved });
  }

  // ---- after --------------------------------------------------------------------------------
  function report() {
    const rep = rec.report;
    const code = items;
    const clean = code.filter((it) => rep.code[it.id].ok).length;
    const longest = Math.max(...groups.map((g) => Math.max(g.minutes * 60, rep.modules[g.key].seconds)));
    const sum = rep.sum ?? Math.round((rep.points / 100) * POINTS * groups.length);
    const max = rep.max ?? POINTS * groups.length;

    const rows = groups.map((g) => {
      const r = rep.modules[g.key];
      const c = rep.code[g.key];
      const over = r.seconds - g.minutes * 60;
      return h(
        "tr",
        null,
        h("th", { scope: "row" }, h("span", { class: "nb-n" }, g.n), g.name),
        h("td", null, c.submitted === false ? "Not submitted" : `${r.points ?? Math.round(r.frac * POINTS)}/${POINTS}, ${r.got} of ${r.of} tests`),
        h("td", { class: "num" }, `${clock(r.seconds)} of ${g.minutes} min`),
        h("td", { class: "mod-time" }, h("span", { class: "tbar", "aria-hidden": "true" }, h("span", { class: "tbar-budget", vars: { "--w": (g.minutes * 60) / longest } }), h("span", { class: "tbar-used", vars: { "--w": r.seconds / longest } })), over > 60 ? h("span", { class: "muted" }, `${Math.round(over / 60)} min over`) : null),
      );
    });

    const weak = groups
      .filter((g) => rep.modules[g.key].frac < 1)
      .sort((a, b) => rep.modules[a.key].frac - rep.modules[b.key].frac)
      .slice(0, 2);
    const advice = weak.map((g) => {
      const tasks = B().exercises.filter((e) => e.module === g.module && !e.mock && !e.drill).slice(0, 3);
      const drills = B().exercises.filter((e) => e.module === g.module && e.drill).length;
      return h("li", null, `${g.name}: open the failed tests below, then redo `, tasks.flatMap((e, i) => [i ? ", " : "", h("a", { href: `#/task/${e.id}` }, e.title)]), " from a blank notebook. For speed, work through its ", h("a", { href: "#/drills" }, `${drills} drills`), ". If the syntax held you up, a round of ", h("a", { href: "#/learn/recall" }, "code recall"), " takes 4 minutes.");
    });

    const list = h("ol", { class: "res-list" });
    items.forEach((it) => {
      const r = rep.code[it.id];
      const checks = h("ul", { class: "chk-list" });
      r.items.forEach((c) =>
        checks.append(
          h(
            "li",
            { class: "chk is-" + c.status },
            h("span", { class: "chk-mark" }, icon(c.status === "pass" ? "check" : c.status === "fail" ? "cross" : "ring")),
            h("div", { class: "chk-body" }, h("div", { class: "chk-name" }, c.name, h("span", { class: "muted" }, c.hidden ? " (scored)" : " (sample)")), c.status !== "pass" && c.msg ? h("div", { class: "chk-msg" }, c.msg) : null, c.status === "fail" && c.hint ? h("div", { class: "chk-hint" }, h("b", null, "Try this: "), c.hint) : null),
          ),
        ),
      );
      list.append(
        h(
          "li",
          { class: r.ok ? "is-hit" : "is-miss" },
          h(
            "details",
            null,
            h("summary", null, h("span", { class: "res-mark" }, icon(r.ok ? "check" : "cross", r.ok ? "Every test passes" : "Some tests fail")), h("span", { class: "res-title" }, it.ex.title), h("span", { class: "res-ans muted" }, r.submitted === false ? "not submitted" : `${r.points ?? 0}/${POINTS}, ${r.passed} of ${r.total} tests`)),
            h(
              "div",
              { class: "res-code" },
              r.submitted === false ? h("p", { class: "muted" }, "You did not submit this question, so it scored 0. On the real platform, an answer counts only once you press Submit.") : h("p", { class: "muted" }, "From your best submission."),
              (r.notes || []).map((n) => h("p", { class: "chk-note" }, n)),
              checks,
              h("p", null, h("a", { href: `#/task/${it.id}` }, "Open this task in practice mode"), " to fix it with hints and every reason shown."),
              h("details", { class: "ref" }, h("summary", null, "Reference solution"), h("pre", { class: "code" }, h("code", { html: highlight(it.ex.solution) }))),
            ),
          ),
        ),
      );
    });

    const next = nextLink();
    root.append(
      h(
        "div",
        { class: "quiz quiz-results mock-report" },
        h("header", { class: "quiz-head" }, h("a", { class: "back", href: "#/" }, icon("back"), "Plan"), h("h1", { class: "quiz-title" }, `${mock.title}: results`)),
        h("h2", { class: "display" }, `${sum.toLocaleString("en")} of ${max.toLocaleString("en")} points`),
        h("p", { class: "res-line" }, `${clean} of ${code.length} questions pass every test. Time used: ${clock(rep.used)} of ${mock.minutes} minutes.`),
        h("p", { class: "muted" }, `Each question scores up to ${POINTS} points from its scored tests, and your best submission counts. The real test reports its own score and does not publish the formula, so read this as a measure of what to fix, not a prediction.`),
        h(
          "div",
          { class: "res-actions" },
          h("a", { class: "btn btn-go", href: next.href }, next.label),
          h(
            "button",
            {
              class: "btn",
              type: "button",
              onclick: async () => {
                const yes = await ask({
                  title: "Take this mock again?",
                  body: h("p", null, "Your answers, code, and results for this mock are cleared. Everything else stays."),
                  actions: [{ label: "Keep my results", value: false, focus: true }, { label: "Clear and restart", value: true, kind: "btn-danger" }],
                });
                if (!yes) return;
                code.forEach((it) => dropCode(draftKey(id, it.id)));
                for (const k of Object.keys(rec)) delete rec[k];
                rec.status = "new";
                save();
                show();
              },
            },
            "Take this mock again",
          ),
        ),
        h("h3", { class: "h-sec" }, "By question"),
        h("table", { class: "mods" }, h("thead", null, h("tr", null, h("th", null, "Question"), h("th", null, "Result"), h("th", null, "Time"), h("th", null, h("span", { class: "vh" }, "Time against budget")))), h("tbody", null, rows)),
        advice.length ? [h("h3", { class: "h-sec" }, "Where the next points are"), h("ul", { class: "advice" }, advice)] : h("p", { class: "res-line" }, "A full score. Keep the routine and rest before the test."),
        h("h3", { class: "h-sec" }, "Question by question"),
        h("p", { class: "muted sec-note" }, "Open a row for the failed tests and the reference solution."),
        list,
      ),
    );
  }

  show();
  return () => {
    here = false;
    cleanup?.();
  };
}
