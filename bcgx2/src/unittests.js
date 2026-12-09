// The checks of a task, presented as a unittest suite: sample tests in tests/, scored tests on Submit.
// Run Tests shows the sample tests with their reasons. Submit runs every test and shows only the counts.
import { esc, h, icon } from "./dom.js";

export const POINTS = 300;

const SUITES = { 1: "exploratory_analysis_tests", 2: "data_retrieval_tests", 3: "data_processing_tests", 4: "model_tests" };
const camel = (s) =>
  s
    .replace(/\.[a-z]+$/i, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");

function methodFor(name) {
  let m;
  if ((m = /^(\S+)\s+is saved in the task folder/.exec(name))) return `test${camel(m[1].replace(/\.\w+$/, ""))}Saved`;
  if ((m = /^(\S+)\s+has no index column/.exec(name))) return `test${camel(m[1].replace(/\.\w+$/, ""))}HasNoIndex`;
  if ((m = /^(\S+)\s+is saved as a chart/.exec(name))) return `test${camel(m[1].replace(/\.\w+$/, ""))}IsAChart`;
  if (/^Columns\b|^One column, named/.test(name)) return "testColumnsCorrect";
  if (/^Rows are (sorted|in)\b/.test(name)) return "testRowOrder";
  if (/^(One row|One prediction|Rows and row order|Three rows|Four rows)/.test(name)) return "testRowsCorrect";
  if (/whole number/.test(name)) return "testDataTypes";
  if ((m = /^Every value in the (\w+) file/.exec(name))) return `test${camel(m[1])}ValuesCorrect`;
  if (/^Every value is right/.test(name)) return "testValuesCorrect";
  const words = name.replace(/[^A-Za-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean).slice(0, 5).join(" ");
  return "test" + camel(words);
}

// The suite for a task: names, the file in tests/, and the line of each test's assertion in that file.
export function testPlan(ex) {
  const suite = SUITES[ex.module] || "task_tests";
  const cls = camel(suite.replace(/_tests$/, "")) + "Tests";
  const used = new Map();
  const tests = ex.checks.map((c) => {
    let m = methodFor(c.name);
    const n = (used.get(m) || 0) + 1;
    used.set(m, n);
    if (n > 1) m += n;
    return { name: c.name, method: m, hidden: c.hidden };
  });
  const sample = tests.filter((t) => !t.hidden);
  const lines = [
    '"""Sample tests for this question.',
    "",
    "Run Tests runs the tests in this file and shows why each one fails.",
    "Submit runs them again together with the scored tests, which are not in this folder.",
    "The tests read the files in the task folder. They do not run your notebook.",
    '"""',
    "import unittest",
    "",
    "from checks import check",
    "",
    "",
    `class ${cls}(unittest.TestCase):`,
  ];
  for (const t of sample) {
    lines.push(`    def ${t.method}(self):`, `        """${t.name}"""`);
    t.line = lines.length + 1;
    lines.push(`        check(self, ${JSON.stringify(t.name)})`, "");
  }
  lines.push("", 'if __name__ == "__main__":', "    unittest.main()", "");
  const file = `tests/${suite}.py`;
  const main = ["#!/bin/bash", "# Runs the sample tests in tests/. Submit also runs the scored tests.", `python -m unittest -v tests/${suite}.py`, ""].join("\n");
  return { suite, cls, file, tests, source: lines.join("\n"), main };
}

// Pair each test with its result. A check the grader reports that is not in the plan becomes a test too.
function results(plan, items, scope) {
  const byName = new Map(items.map((i) => [i.name, i]));
  const rows = plan.tests.filter((t) => scope === "all" || !t.hidden).map((t) => ({ ...t, r: byName.get(t.name) || { status: "skip", msg: "Not run." } }));
  for (const i of items) if (!plan.tests.some((t) => t.name === i.name)) rows.push({ name: i.name, method: "testChecksRanToTheEnd", hidden: false, line: 0, r: i });
  return rows;
}

export function scoreOf(plan, items) {
  const rows = results(plan, items, "all");
  const scored = rows.filter((t) => t.hidden);
  const unscored = rows.filter((t) => !t.hidden);
  const pass = (list) => list.filter((t) => t.r.status === "pass").length;
  const sp = pass(scored);
  return {
    scored: [sp, scored.length],
    unscored: [pass(unscored), unscored.length],
    passed: pass(rows),
    total: rows.length,
    points: scored.length ? Math.round((POINTS * sp) / scored.length) : 0,
    all: rows.length > 0 && pass(rows) === rows.length,
  };
}

const failText = (plan, t) => {
  const msg = t.r.msg || "The check did not pass.";
  return [
    "Traceback (most recent call last):",
    `  File "/usercode/FILESYSTEM/${plan.file}", line ${t.line || 1}, in ${t.method}`,
    `    check(self, ${JSON.stringify(t.name)})`,
    `AssertionError: ${msg}`,
  ].join("\n");
};

// What "python -m unittest -v" prints for the sample tests.
export function rawText(plan, items, seconds = 0) {
  const rows = results(plan, items, "sample");
  const out = [];
  const where = `${plan.suite}.${plan.cls}`;
  for (const t of rows) {
    const verdict = t.r.status === "pass" ? "ok" : t.r.status === "skip" ? `skipped '${t.r.msg || "Fix the earlier tests first."}'` : "FAIL";
    out.push(`${t.method} (${where}.${t.method})`, `${t.name} ... ${verdict}`);
  }
  const fails = rows.filter((t) => t.r.status === "fail");
  for (const t of fails) out.push("", "=".repeat(70), `FAIL: ${t.method} (${where}.${t.method})`, t.name, "-".repeat(70), failText(plan, t));
  const skipped = rows.filter((t) => t.r.status === "skip").length;
  out.push("", "-".repeat(70), `Ran ${rows.length} test${rows.length === 1 ? "" : "s"} in ${seconds.toFixed(3)}s`, "");
  const extra = [fails.length ? `failures=${fails.length}` : "", skipped ? `skipped=${skipped}` : ""].filter(Boolean).join(", ");
  out.push(fails.length ? `FAILED (${extra})` : skipped ? `OK (${extra})` : "OK");
  return out.join("\n");
}

const mark = (status) => (status === "pass" ? h("span", { class: "ut-mark is-pass" }, icon("check", "Passed")) : status === "skip" ? h("span", { class: "ut-mark is-skip" }, icon("ring", "Skipped")) : h("span", { class: "ut-mark is-fail" }, icon("warn", "Failed")));

// The Structured view of the sample tests.
export function structured(plan, items, { hints = false } = {}) {
  const rows = results(plan, items, "sample");
  const passed = rows.filter((t) => t.r.status === "pass").length;
  const all = passed === rows.length;
  const list = h("div", { class: "ut-tests" });
  for (const t of rows) {
    const failing = t.r.status === "fail";
    const detail = failing
      ? h("div", { class: "ut-detail" }, h("pre", { class: "ut-tb" }, failText(plan, t)), hints && t.r.hint ? h("p", { class: "ut-hint" }, h("b", null, "Hint: "), t.r.hint) : null)
      : t.r.status === "skip"
        ? h("div", { class: "ut-detail" }, h("p", { class: "ut-skipnote" }, t.r.msg || "Skipped."))
        : null;
    const row = h(
      "details",
      { class: "ut-test is-" + t.r.status, open: failing && !list.querySelector(".ut-test.is-fail") ? true : null },
      h("summary", null, h("span", { class: "ut-caret", "aria-hidden": "true" }), h("span", { class: "ut-name" }, t.method), h("span", { class: "ut-doc" }, t.name), mark(t.r.status)),
      detail,
    );
    if (!detail) row.classList.add("is-leaf");
    list.append(row);
  }
  return h(
    "div",
    { class: "ut" },
    h("p", { class: "ut-sum " + (all ? "is-pass" : "is-fail") }, all ? icon("check") : icon("warn"), `${passed}/${rows.length} tests passed.`),
    h("details", { class: "ut-suite", open: true }, h("summary", null, h("span", { class: "ut-caret", "aria-hidden": "true" }), h("span", { class: "ut-name" }, plan.suite), mark(all ? "pass" : "fail")), list),
  );
}

// The Results tab after a submit: counts only, as on the real platform.
export function resultsView(plan, sub, { practice = false } = {}) {
  const sc = sub.score;
  const all = sc.all;
  const hidden = practice ? results(plan, sub.items, "all").filter((t) => t.hidden && t.r.status !== "pass") : [];
  return h(
    "div",
    { class: "ut ut-results" },
    h("p", { class: "ut-sum " + (all ? "is-pass" : "is-fail") }, all ? icon("check") : icon("warn"), `Tests passed: ${sc.passed}/${sc.total}.`),
    h("p", { class: "ut-info" }, icon("info"), 'Use Run Tests to see the output and the reason each sample test fails. Submit hides that detail, so a solution can’t be fitted to the scored tests.'),
    h(
      "dl",
      { class: "ut-score" },
      h("dt", null, "Scored tests:"),
      h("dd", null, `${sc.scored[0]}/${sc.scored[1]}`),
      h("dt", null, "Unscored tests:"),
      h("dd", null, `${sc.unscored[0]}/${sc.unscored[1]}`),
      h("dt", null, "Score:"),
      h("dd", null, `${sc.points}/${POINTS}`),
    ),
    sub.note ? h("p", { class: "ut-note" }, sub.note) : null,
    hidden.length
      ? h(
          "details",
          { class: "ut-reveal" },
          h("summary", null, "Practice room only: which scored tests failed"),
          h("ul", null, hidden.map((t) => h("li", null, h("code", null, t.method), ` ${t.name}. `, h("span", { class: "muted" }, t.r.msg || ""), t.r.hint ? h("span", { class: "ut-hint" }, ` Hint: ${t.r.hint}`) : null))),
        )
      : null,
  );
}

export const escText = esc;
