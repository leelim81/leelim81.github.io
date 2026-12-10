// The bank, the task files, and everything derived from them: plan state and module progress.
import { BUILD, FILES } from "./build.js";
import { clock } from "./dom.js";
import { S, migrate } from "./store.js";

let bank = null;
export const X = { ex: {}, mock: {}, mod: {}, lesson: {}, card: {} };
const payloads = new Map();

export async function loadBank() {
  const res = await fetch(`content/bank.json?v=${BUILD}`);
  if (!res.ok) throw new Error(`The practice content did not load (status ${res.status}).`);
  bank = await res.json();
  for (const e of bank.exercises) X.ex[e.id] = e;
  for (const m of bank.mocks) X.mock[m.id] = m;
  for (const m of bank.modules) X.mod[m.id] = m;
  for (const m of bank.mocks) for (const id of m.questions) X.ex[id].mock = m.id;
  bank.course.lessons.forEach((les, i) => {
    les.n = i + 1;
    les.checks = les.blocks.filter((b) => b.kind === "check").map((b) => b.q);
    X.lesson[les.id] = les;
  });
  // two decks of fill-in cards: code recall, one line at a time, and the fill-ins, one whole answer at a time
  for (const deck of ["recall", "fill"]) {
    for (const card of bank[deck].cards) {
      card.deck = deck;
      // a gap knows the text on either side of it, so that typing a neighbor again is not a miss
      card.gaps = [];
      card.parts.forEach((p, i) => {
        if (typeof p === "string") return;
        const side = (x) => (typeof x === "string" ? x : "");
        card.gaps.push({ ...p, before: side(card.parts[i - 1]), after: side(card.parts[i + 1]) });
      });
      X.card[card.id] = card;
    }
  }
  migrate(bank);
  return bank;
}

export const B = () => bank;

// The first cell of a new notebook. A task has two: its imports, and its imports followed by a read for every
// file in the task folder. The second one is the default, and Settings can turn it off.
export const starterOf = (ex) => (S().settings.loadFiles === false ? ex.starter : ex.loaded || ex.starter);

// Where a task's data lives. The version is a hash of the file, so an unchanged task keeps its saved copy across builds.
export const taskUrl = (id) => `content/ex/${id}.json?v=${FILES.data[id] || BUILD}`;

// Input files and hidden check data for one task. Fetched once per visit.
export function payload(id) {
  if (!payloads.has(id)) {
    const p = fetch(taskUrl(id)).then((r) => {
      if (!r.ok) throw new Error(`The task files did not load (status ${r.status}).`);
      return r.json();
    });
    p.catch(() => payloads.delete(id));
    payloads.set(id, p);
  }
  return payloads.get(id);
}

// "houses-collect@2" is the second pass at houses-collect: same task, separate draft and record.
export function splitKey(key) {
  const [id, pass] = key.split("@");
  return { id, pass: Number(pass || 1) };
}

export const taskPassed = (id) => !!(S().tasks[id]?.passed || S().tasks[id + "@2"]?.passed);

// Tasks inside a mock stay out of sight until that mock is finished.
export const unlocked = (thing) => !thing.mock || S().mocks[thing.mock]?.status === "done";

export function moduleProgress() {
  const out = {};
  for (const m of bank.modules) {
    let done = 0;
    for (const e of bank.exercises) if (e.module === m.id && !e.drill && taskPassed(e.id)) done++;
    out[m.id] = { done, target: m.target, frac: Math.min(1, done / m.target) };
  }
  return out;
}

// ---- drills: short tasks outside the plan and the module targets ----------------------------
export const drillList = () => bank.exercises.filter((e) => e.drill);

// The next unsolved drill after this one, in page order, wrapping round. null when every drill is solved.
export function nextDrill(id) {
  const list = drillList();
  const i = list.findIndex((e) => e.id === id);
  return [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))].find((e) => !taskPassed(e.id)) || null;
}

// ---- the refresher ------------------------------------------------------------------------
// A lesson is done once every check in it has had an answer, right or wrong. Trying a check again doesn't undo that.
export function lessonState(les) {
  const rec = S().course[les.id];
  const answered = les.checks.filter((q) => rec?.answers?.[q.id]).length;
  const right = les.checks.filter((q) => rec?.answers?.[q.id]?.correct).length;
  return { answered, right, total: les.checks.length, done: !!rec?.done, started: !!rec?.opened };
}

export function courseProgress() {
  const lessons = bank.course.lessons;
  const done = lessons.filter((les) => lessonState(les).done).length;
  return { done, total: lessons.length, next: lessons.find((les) => !lessonState(les).done) || null };
}

// ---- code recall --------------------------------------------------------------------------
// Only the first try at a card in a round counts. "new": never tried. "missed": the last first try was wrong.
// "once": the last first try was right. "known": the last two were.
export function cardState(card) {
  const rec = S()[card.deck || "recall"]?.cards?.[card.id];
  if (!rec?.seen) return "new";
  return rec.streak >= 2 ? "known" : rec.streak === 1 ? "once" : "missed";
}

export function recallProgress(group, deck = "recall") {
  const cards = bank[deck].cards.filter((c) => !group || c.group === group);
  const n = { total: cards.length, new: 0, missed: 0, once: 0, known: 0 };
  for (const c of cards) n[cardState(c)]++;
  return n;
}

// ---- the plan -----------------------------------------------------------------------------
// What the plan shows for one item: where it leads and how far along it is.
export function itemView(item) {
  const st = S();
  if (item.kind === "code") {
    const e = X.ex[item.id];
    const key = item.again ? item.id + "@2" : item.id;
    const t = st.tasks[key];
    return {
      title: e.title,
      tag: item.again ? "Second pass, from a blank notebook" : "",
      meta: `${X.mod[e.module].short}, ${e.minutes} min`,
      minutes: e.minutes,
      href: `#/task/${key}`,
      state: t?.passed ? "done" : t?.started ? "doing" : "todo",
      detail: t?.passed ? `Solved in ${clock(t.best)}` : t?.started ? `${clock(t.seconds)} so far` : "",
      verb: t?.started && !t?.passed ? "Resume" : "Start",
    };
  }
  if (item.kind === "mock") {
    const m = X.mock[item.id];
    const rec = st.mocks[item.id];
    return {
      title: m.title,
      tag: "",
      meta: `${m.questions.length} questions, ${m.minutes} min, closed book`,
      minutes: m.minutes,
      href: `#/mock/${m.id}`,
      state: rec?.status === "done" ? "done" : rec?.status === "running" ? "doing" : "todo",
      detail: rec?.status === "done" ? `${rec.report.points} of ${rec.report.outOf} points` : rec?.status === "running" ? `${clock(rec.remaining)} left on the clock` : "",
      verb: rec?.status === "running" ? "Resume" : "Start",
    };
  }
  return {
    title: item.text,
    tag: "",
    meta: "",
    minutes: item.minutes || 0,
    todo: item.id,
    state: st.todos[item.id] ? "done" : "todo",
    detail: "",
    verb: "Tick off",
  };
}

export function sessionView(sess, index) {
  const items = sess.items.map((item) => ({ item, ...itemView(item) }));
  const done = items.filter((v) => v.state === "done").length;
  return { sess, index, items, done, total: items.length, minutes: items.reduce((n, v) => n + v.minutes, 0), complete: done === items.length };
}

// If finishing this item completed its session, say which one. kind is "code" or "mock".
export function sessionClosedBy(kind, id) {
  for (const [index, sess] of bank.plan.entries()) {
    const mine = sess.items.some((it) => it.kind === kind && (kind === "code" ? it.id + (it.again ? "@2" : "") : it.id) === id);
    if (mine && sessionView(sess, index).complete) return `That completes session ${index + 1} of ${bank.plan.length}: ${sess.title.toLowerCase()}.`;
  }
  return "";
}

// The first thing in the plan that is not done yet.
export function nextUp() {
  for (const [index, sess] of bank.plan.entries()) {
    for (const item of sess.items) {
      const view = itemView(item);
      if (view.state !== "done") return { sess, index, item, view };
    }
  }
  return null;
}

// Where to go after finishing something: the next plan step, or home when the plan is done.
export function nextLink() {
  const up = nextUp();
  if (!up) return { href: "#/", label: "Back to the plan" };
  if (up.view.todo) return { href: "#/", label: "Back to the plan" };
  return { href: up.view.href, label: `Next: ${up.view.title}` };
}
