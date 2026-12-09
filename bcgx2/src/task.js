// One coding task in practice mode: the workspace, a clock against the module budget, and the pass moment.
import { ninetyBar } from "./bar.js";
import { X, moduleProgress, nextDrill, nextLink, sessionClosedBy, splitKey, unlocked } from "./content.js";
import { ask, clock, h, icon } from "./dom.js";
import { workspace } from "./ide.js";
import { notice } from "./shell.js";
import { logDay, save, task } from "./store.js";

const IDLE_MS = 5 * 60 * 1000;

export function taskView(root, key) {
  const { id, pass } = splitKey(key);
  const ex = X.ex[id];
  if (!ex || pass > 2) return notice(root, "That task is not here", "The link may be old. The library lists every task.", "#/library", "Open the library");
  if (!unlocked(ex)) return notice(root, "This task is part of a mock test", `It opens for practice after you finish ${X.mock[ex.mock].title}, so the test stays unseen.`, `#/mock/${ex.mock}`, `Go to ${X.mock[ex.mock].title}`);

  document.body.classList.add("focus");
  const mod = X.mod[ex.module];
  const rec = task(key);
  if (!rec.started) {
    rec.started = Date.now();
    save();
  }

  const timer = h("span", { class: "ws-timer", role: "timer" });
  const redo = h("button", { class: "ide-btn", type: "button", onclick: startOver }, icon("redo"), "Redo from a blank notebook");
  let lastTouch = Date.now();
  let ticks = 0;

  // The clock counts down the module's budget, as the real test's clock counts down, and pauses when you are away.
  function paintTimer() {
    redo.hidden = !rec.solved;
    if (rec.solved) {
      timer.replaceChildren(icon("check"), `Solved in ${clock(rec.seconds)}`);
      timer.title = `Your best time on this task is ${clock(rec.best)}.`;
      timer.classList.remove("is-over");
      return;
    }
    const idle = Date.now() - lastTouch > IDLE_MS;
    const left = ex.minutes * 60 - rec.seconds;
    timer.replaceChildren(icon("clock"), left >= 0 ? `${Math.ceil(left / 60)}m left` : `${Math.ceil(-left / 60)}m over`, idle ? " (paused)" : "");
    timer.classList.toggle("is-over", left < 0);
    timer.title =
      `${clock(rec.seconds)} so far. ` +
      (ex.drill ? `Aim for ${ex.minutes} minutes on this drill.` : `On the test, ${mod.name.toLowerCase()} gets about ${ex.minutes} minutes.`) +
      " The clock pauses when you leave the tab or stop for 5 minutes.";
  }

  const ws = workspace({
    ex,
    key,
    mode: "practice",
    progress: rec,
    best: rec.points ?? null,
    clock: timer,
    header: {
      back: ex.drill ? { label: "Drills", href: "#/drills" } : { label: "Plan", href: "#/" },
      title: ex.title,
      sub: `${ex.drill ? "Drill, module" : "Module"} ${mod.id}, ${mod.name}` + (pass === 2 ? ". Second pass" : ""),
      extras: [redo],
    },
    onProgress: (patch) => {
      Object.assign(rec, patch);
      save();
    },
    onSubmit: (sub) => {
      rec.points = Math.max(rec.points || 0, sub.score.points);
      if (rec.solved) {
        save();
        return;
      }
      rec.submits++;
      rec.checks = { passed: sub.score.passed, total: sub.score.total };
      if (!sub.score.all) {
        save();
        return;
      }
      const before = moduleProgress();
      const prevBest = rec.best;
      rec.solved = true;
      rec.passed ||= Date.now();
      rec.best = rec.best ? Math.min(rec.best, rec.seconds) : rec.seconds;
      logDay({ t: 1 });
      paintTimer();
      ws.refreshSide();
      celebrate(before, prevBest);
    },
  });

  async function celebrate(before, prevBest) {
    if (ex.drill) return celebrateDrill(prevBest);
    const after = moduleProgress();
    const bar = ninetyBar({ progress: before, size: "slim" });
    const spare = ex.minutes * 60 - rec.seconds;
    const lines = [
      spare >= 0
        ? `Your time: ${clock(rec.seconds)}. The budget is ${ex.minutes} minutes, so you had ${clock(spare)} in hand.`
        : `Your time: ${clock(rec.seconds)}. The budget is ${ex.minutes} minutes. Speed comes on the second pass, now that you know the steps.`,
      rec.submits === 1 ? "Every test passed on your first submit." : `Solved on submit ${rec.submits}.`,
    ];
    if (prevBest && rec.seconds < prevBest) lines.push(`That is ${clock(prevBest - rec.seconds)} faster than your last run.`);
    if (rec.peeked) lines.push("You read the reference solution on the way. Plan one more pass from a blank notebook.");
    const closed = sessionClosedBy("code", key);
    if (closed) lines.push(closed);
    const p = after[ex.module];
    const next = nextLink();
    setTimeout(() => bar.update(after), 450);
    const pick = await ask({
      title: `All ${rec.checks.total} tests pass`,
      body: [
        h("ul", { class: "pass-lines" }, lines.map((t) => h("li", null, t))),
        bar,
        h("p", { class: "muted pass-mod" }, `${mod.name}: ${p.done} solved` + (p.done >= p.target ? ", target met." : `, aim for ${p.target}.`)),
      ],
      actions: [
        { label: "Stay here", value: "stay" },
        { label: "Compare with the reference", value: "compare" },
        { label: next.label, value: "next", kind: "btn-go", focus: true },
      ],
      wide: true,
    });
    if (pick === "next") location.hash = next.href;
    else if (pick === "compare") ws.showSolution();
  }

  // A drill counts toward nothing but itself: the time, and the way to the next drill.
  async function celebrateDrill(prevBest) {
    const spare = ex.minutes * 60 - rec.seconds;
    const lines = [
      spare >= 0 ? `Your time: ${clock(rec.seconds)}, inside the ${ex.minutes} minutes.` : `Your time: ${clock(rec.seconds)}. The aim is ${ex.minutes} minutes, so run it again tomorrow from a blank notebook.`,
      rec.submits === 1 ? "Every test passed on your first submit." : `Solved on submit ${rec.submits}.`,
    ];
    if (prevBest && rec.seconds < prevBest) lines.push(`That is ${clock(prevBest - rec.seconds)} faster than your last run.`);
    if (rec.peeked) lines.push("You read the reference solution on the way. Redo it from a blank notebook before you move on.");
    const next = nextDrill(id);
    if (!next) lines.push("That was the last unsolved drill.");
    const pick = await ask({
      title: `All ${rec.checks.total} tests pass`,
      body: h("ul", { class: "pass-lines" }, lines.map((t) => h("li", null, t))),
      actions: [
        { label: "Stay here", value: "stay" },
        { label: "Compare with the reference", value: "compare" },
        next ? { label: `Next drill: ${next.title}`, value: "next", kind: "btn-go", focus: true } : { label: "Back to the drills", value: "next", kind: "btn-go", focus: true },
      ],
      wide: true,
    });
    if (pick === "next") location.hash = next ? `#/task/${next.id}` : "#/drills";
    else if (pick === "compare") ws.showSolution();
  }

  async function startOver() {
    const yes = await ask({
      title: "Redo from a blank notebook?",
      body: h("p", null, `Your notebook goes back to the starter code and the clock restarts. The ${ex.drill ? "drill stays solved" : "task stays solved in your plan"}, and your best time of ${clock(rec.best)} is kept.`),
      actions: [{ label: "Keep my code", value: false, focus: true }, { label: "Start again", value: true, kind: "btn-go" }],
    });
    if (!yes) return;
    Object.assign(rec, { seconds: 0, submits: 0, hints: 0, peeked: false, solved: false, checks: null, started: Date.now() });
    save();
    await ws.reset(false);
    ws.refreshSide();
    paintTimer();
  }

  root.append(h("div", { class: "ws-page" }, ws.el));
  paintTimer();

  const touch = () => {
    lastTouch = Date.now();
  };
  window.addEventListener("keydown", touch, true);
  window.addEventListener("pointerdown", touch, true);
  window.addEventListener("pointermove", touch, { capture: true, passive: true });
  const iv = setInterval(() => {
    if (rec.solved) return;
    if (document.visibilityState === "visible" && Date.now() - lastTouch <= IDLE_MS) {
      rec.seconds++;
      if (++ticks % 5 === 0) logDay({ s: 5 });
    }
    paintTimer();
  }, 1000);

  return () => {
    clearInterval(iv);
    window.removeEventListener("keydown", touch, true);
    window.removeEventListener("pointerdown", touch, true);
    window.removeEventListener("pointermove", touch, { capture: true });
    ws.destroy();
    save();
  };
}
