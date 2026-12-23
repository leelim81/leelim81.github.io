// What the content means for you: which items are done, what comes next, and how well each move is covered.
import { CONTENT } from "./content.js";
import { state, bestRun } from "./store.js";

const index = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const CASES = index(CONTENT.cases);
export const LESSONS = index(CONTENT.lessons);
export const BUGS = index(CONTENT.bugs);
export const STORIES = index(CONTENT.stories);
export const SPRINTS = index(CONTENT.sprints);
export const SHEETS = index(CONTENT.sheets.flatMap((g) => g.items));
export const VIDEOS = index(CONTENT.videos.flatMap((g) => g.items));
export const MOVES = Object.fromEntries(CONTENT.moves.map((m) => [m.key, m]));

export const pctText = (x) => `${Math.round(x * 100)}%`;

// One row of a session: what it is, where it goes, and whether it is done.
function itemView(it, ordinal) {
  const M = CONTENT.minutes;
  if (it.kind === "lesson") {
    const les = LESSONS[it.id];
    return { title: les.title, meta: `Method, ${les.minutes} min`, minutes: les.minutes, href: `#/method/${les.id}`, verb: "Read the lesson", state: state.lessons[les.id] ? "done" : "todo", detail: "" };
  }
  if (it.kind === "case" || it.kind === "mock" || it.kind === "open") {
    const c = CASES[it.id];
    const timed = it.kind !== "case";
    const best = bestRun(c.id, timed ? it.kind : null);
    const live = state.current?.id === c.id;
    return {
      title: c.title, meta: `${it.kind === "open" ? "A case you lead" : timed ? "Timed mock" : "Guided case"}, ${state.settings.minutes} min`, minutes: state.settings.minutes, href: `#/case/${c.id}`,
      verb: timed ? "Open the mock" : "Open the case", state: best ? "done" : live ? "doing" : "todo", detail: best ? `Best ${pctText(best.coverage)}` : live ? "In progress" : "",
    };
  }
  if (it.kind === "probes") {
    return { title: "Ten follow-up questions", meta: `Drill, ${M.probes} min`, minutes: M.probes, href: "#/drills/probes", verb: "Start the round", state: state.rounds.probes >= ordinal ? "done" : "todo", detail: "" };
  }
  if (it.kind === "sums") {
    return { title: "Six sums", meta: `Drill, ${M.sums} min`, minutes: M.sums, href: "#/drills/numbers", verb: "Start the round", state: state.rounds.numbers >= ordinal ? "done" : "todo", detail: "" };
  }
  if (it.kind === "code") {
    const b = BUGS[it.id];
    const rec = state.bugs[b.id];
    return { title: b.title, meta: `Code read, ${M.code} min`, minutes: M.code, href: `#/drills/code/${b.id}`, verb: "Open the code", state: rec ? "done" : "todo", detail: rec ? `${rec.best} of ${rec.of} found` : "" };
  }
  if (it.kind === "sprint") {
    const s = SPRINTS[it.id];
    return { title: `Live coding: ${s.title}`, meta: `Sprint, ${s.minutes} min`, minutes: s.minutes, href: `#/drills/sprint/${s.id}`, verb: "Open the sprint", state: state.sprints[s.id] ? "done" : "todo", detail: "" };
  }
  if (it.kind === "sheet") {
    const s = SHEETS[it.id];
    const rec = state.sheets[s.id];
    return { title: s.title, meta: `Exercise, ${s.minutes} min`, minutes: s.minutes, href: `#/drills/sheet/${s.id}`, verb: "Open the exercise", state: rec ? "done" : "todo", detail: rec ? `${rec.best} of ${rec.of} points` : "" };
  }
  if (it.kind === "video") {
    const v = VIDEOS[it.id];
    return { title: v.title, meta: `Video${v.len ? `, ${v.len}` : ""}`, minutes: v.minutes, href: `#/videos/${v.id}`, verb: "Open the video", state: state.videos[v.id] ? "done" : "todo", detail: state.videos[v.id] ? "Watched" : "" };
  }
  const s = STORIES[it.id];
  return { title: s.title, meta: `Story, ${M.story} min`, minutes: M.story, href: `#/stories/${s.id}`, verb: "Draft the story", state: (state.stories[s.id] || "").trim() ? "done" : "todo", detail: "" };
}

export function sessionViews() {
  const count = { probes: 0, sums: 0 };
  return CONTENT.plan.map((sess, i) => {
    const items = sess.items.map((it) => {
      if (it.kind in count) count[it.kind] += 1;
      return itemView(it, count[it.kind]);
    });
    const done = items.filter((v) => v.state === "done").length;
    return { index: i, sess, items, done, total: items.length, minutes: items.reduce((n, v) => n + v.minutes, 0), complete: done === items.length };
  });
}

export function nextUp(sessions = sessionViews()) {
  for (const s of sessions) {
    const view = s.items.find((v) => v.state !== "done");
    if (view) return { index: s.index, sess: s.sess, view };
  }
  return null;
}

// For each move: the share of its points you covered, over your best run of each case.
export function moveProgress() {
  const out = Object.fromEntries(CONTENT.moves.map((m) => [m.key, { got: 0, all: 0, cases: 0, frac: 0 }]));
  for (const c of CONTENT.cases) {
    const runs = (state.cases[c.id]?.runs || []).filter((r) => r.moves);
    if (!runs.length) continue;
    const best = runs.reduce((a, b) => (b.coverage > a.coverage ? b : a));
    for (const [k, [got, all]] of Object.entries(best.moves)) {
      out[k].got += got;
      out[k].all += all;
      out[k].cases += 1;
    }
  }
  for (const p of Object.values(out)) p.frac = p.all ? p.got / p.all : 0;
  return out;
}

export function lessonProgress() {
  const all = CONTENT.lessons;
  const done = all.filter((l) => state.lessons[l.id]).length;
  return { total: all.length, done, next: all.find((l) => !state.lessons[l.id]) || null };
}
