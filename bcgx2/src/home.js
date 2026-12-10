// The plan page: what is next, how ready you are for each of the four questions, and the sessions.
import { ninetyBar } from "./bar.js";
import { FILES } from "./build.js";
import { B, X, courseProgress, drillList, nextUp, recallProgress, sessionView, taskPassed } from "./content.js";
import { clear, clock, dateLabel, h, icon, plural } from "./dom.js";
import { S, dayKey, daysUntil, isPracticeDay, save, streak, subscribe } from "./store.js";

function headline(days) {
  if (days > 1) return `${days} days to your test`;
  if (days === 1) return "Your test is tomorrow";
  if (days === 0) return "Your test is today";
  return "Your test date has passed";
}

function pacing(days, left) {
  if (left === 0) return "You have finished the plan. The Library has every task if you want another pass.";
  if (days < 0) return `${plural(left, "session")} of the plan are still open. If the test moved, set the new date in Settings.`;
  if (days === 0) return "Warm up for 15 minutes, then stop. You have done the work.";
  if (left < days) return `${plural(left, "session")} left. One a day gets you there with ${plural(days - left, "day")} to spare.`;
  if (left === days) return `${plural(left, "session")} left. One a day gets you there on time.`;
  return `${plural(left, "session")} left in ${plural(days, "day")}. Two shorter sessions on one day closes the gap.`;
}

function stateMark(state) {
  if (state === "done") return icon("check", "Done");
  if (state === "doing") return icon("half", "In progress");
  return icon("ring", "Not started");
}

function tick(id) {
  const st = S();
  if (st.todos[id]) delete st.todos[id];
  else st.todos[id] = Date.now();
  save();
}

function itemRow(v) {
  const main = [h("span", { class: "it-title" }, v.title), v.tag ? h("span", { class: "it-tag" }, v.tag) : null, v.meta ? h("span", { class: "it-meta" }, v.meta) : null];
  const end = h("span", { class: "it-end" }, v.detail);
  if (v.todo) {
    return h("li", { class: "it is-" + v.state }, h("label", { class: "it-row it-check" }, h("input", { type: "checkbox", checked: v.state === "done", onchange: () => tick(v.todo) }), h("span", { class: "it-main" }, main), end));
  }
  return h("li", { class: "it is-" + v.state }, h("a", { class: "it-row", href: v.href }, h("span", { class: "it-mark" }, stateMark(v.state)), h("span", { class: "it-main" }, main), end));
}

function nextCard(up, sessions) {
  const live = B().mocks.find((m) => S().mocks[m.id]?.status === "running");
  if (live) {
    return h(
      "section",
      { class: "next" },
      h("p", { class: "next-where" }, "In progress"),
      h("h2", { class: "next-title" }, live.title),
      h("p", { class: "next-meta" }, `The clock is stopped at ${clock(S().mocks[live.id].remaining)} left. It starts again when you go back in.`),
      h("a", { class: "btn btn-go", href: `#/mock/${live.id}` }, "Resume the test"),
    );
  }
  if (!up) {
    return h(
      "section",
      { class: "next" },
      h("p", { class: "next-where" }, "The plan is done"),
      h("h2", { class: "next-title" }, "Every session is ticked off"),
      h("p", { class: "next-meta" }, "Run the drills, redo any task from a blank notebook, or take a mock again."),
      h("a", { class: "btn btn-go", href: "#/library" }, "Open the library"),
    );
  }
  const v = up.view;
  const where = `Next up, session ${up.index + 1} of ${sessions.length}: ${up.sess.title}`;
  const action = v.todo
    ? h("button", { class: "btn btn-go", type: "button", onclick: () => tick(v.todo) }, "Tick it off")
    : h("a", { class: "btn btn-go", href: v.href }, v.verb);
  // a coding task goes faster when its lines come without a lookup: point at the drill until they are known
  const lines = up.item.kind === "code" ? recallProgress(X.ex[up.item.id].module) : null;
  return h(
    "section",
    { class: "next" },
    h("p", { class: "next-where" }, where),
    h("h2", { class: "next-title" }, v.title),
    h("p", { class: "next-meta" }, [v.tag, v.meta, v.detail].filter(Boolean).join(". ") || up.sess.goal),
    action,
    lines && lines.known < lines.total ? h("p", { class: "next-hint" }, "Blank on the syntax? Warm up with a 4-minute round of ", h("a", { href: "#/learn/recall" }, "code recall"), ".") : null,
  );
}

function practiceDays(st) {
  const today = new Date();
  const keys = Object.keys(st.days).filter((k) => isPracticeDay(st.days[k])).sort();
  const [ty, tm, td] = st.settings.testDate.split("-").map(Number);
  let end = new Date(ty, tm - 1, td);
  if (end < today) end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (keys.length) {
    const [y, m, d] = keys[0].split("-").map(Number);
    start = new Date(Math.min(start, new Date(y, m - 1, d)));
  }
  const span = Math.round((end - start) / 86400000) + 1;
  if (span > 16) start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 15);
  const dots = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const k = dayKey(d);
    const cls = "pd" + (isPracticeDay(st.days[k]) ? " is-on" : "") + (k === dayKey(today) ? " is-today" : "") + (k === st.settings.testDate ? " is-test" : "");
    dots.push(h("li", { class: cls, title: dateLabel(k) + (k === st.settings.testDate ? ", test day" : "") }, h("span", { class: "vh" }, `${dateLabel(k)}: ${isPracticeDay(st.days[k]) ? "practiced" : "no practice"}`)));
  }
  return { dots, count: keys.length };
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

// The mocks, with a result once each is taken.
function mockNotes(st) {
  return h(
    "section",
    null,
    h("h2", { class: "h-note" }, "Mock tests"),
    h(
      "ul",
      { class: "mock-notes" },
      B().mocks.map((m) => {
        const rec = st.mocks[m.id];
        const link = h("a", { href: `#/mock/${m.id}` }, m.title);
        if (rec?.status === "done") return h("li", null, link, `: ${rec.report.points} of 100 points.`);
        if (rec?.status === "running") return h("li", null, link, `: stopped at ${clock(rec.remaining)} left.`);
        return h("li", null, link, `: ${m.story}, not taken yet.`);
      }),
    ),
  );
}

function build() {
  const st = S();
  const sessions = B().plan.map(sessionView);
  const up = nextUp();
  const days = daysUntil(st.settings.testDate);
  const left = sessions.filter((s) => !s.complete).length;
  const today = st.days[dayKey()];
  const pd = practiceDays(st);
  const run = streak();
  const course = courseProgress();
  const lines = recallProgress();
  const fills = recallProgress(null, "fill");
  const drills = drillList();
  const drilled = drills.filter((e) => taskPassed(e.id)).length;

  const list = h("ol", { class: "sessions" });
  for (const s of sessions) {
    const current = up && up.index === s.index;
    list.append(
      h(
        "li",
        { class: "sess" + (s.complete ? " is-done" : "") + (current ? " is-current" : "") },
        h(
          "details",
          { open: current },
          h(
            "summary",
            { class: "sess-head" },
            h("span", { class: "sess-n" }, s.complete ? icon("check", "Done") : s.index + 1),
            h("span", { class: "sess-main" }, h("span", { class: "sess-title" }, s.sess.title), h("span", { class: "sess-goal" }, s.sess.goal)),
            h("span", { class: "sess-count" }, `${s.done} of ${s.total}`),
            h("span", { class: "sess-min" }, s.minutes >= 60 ? `${Math.floor(s.minutes / 60)} h ${s.minutes % 60 ? (s.minutes % 60) + " min" : ""}` : `${s.minutes} min`),
          ),
          h("ul", { class: "items" }, s.items.map(itemRow)),
        ),
      ),
    );
  }

  const todayText = today && (today.t || today.a || today.s >= 60)
    ? [today.t ? plural(today.t, "task") + " solved" : null, today.a ? `${today.c} of ${plural(today.a, "answer")} right` : null, `${Math.max(1, Math.round(today.s / 60))} min of practice`].filter(Boolean).join(", ") + "."
    : "Nothing yet. One task is enough to count.";

  return h(
    "div",
    { class: "home" },
    h(
      "section",
      { class: "hero" },
      h("div", { class: "hero-when" }, h("h1", { class: "display" }, headline(days)), h("p", { class: "hero-sub" }, dateLabel(st.settings.testDate, { weekday: "long", day: "numeric", month: "long" }) + ". ", pacing(days, left), " ", h("a", { href: "#/settings" }, "Change the date"))),
      nextCard(up, sessions),
    ),
    h("section", { class: "minutes" }, h("h2", { class: "h-sec" }, "The test, minute by minute"), h("p", { class: "muted sec-note" }, "Four coding questions on one story, one for each skill on your invite. Each block is as wide as the question's share of the 90 minutes. The yellow is your practice so far."), ninetyBar()),
    h(
      "div",
      { class: "home-cols" },
      h("section", { class: "plan" }, h("h2", { class: "h-sec" }, `${WORDS[sessions.length] || sessions.length} sessions`), h("p", { class: "muted sec-note" }, "Do them in order, one a day. Everything saves as you go, so you can stop anywhere and pick up later."), list),
      h(
        "aside",
        { class: "margin" },
        h("section", null, h("h2", { class: "h-note" }, "Today"), h("p", null, todayText)),
        h("section", null, h("h2", { class: "h-note" }, "Practice days"), h("ol", { class: "pds" }, pd.dots), h("p", null, pd.count ? `${plural(pd.count, "day")} so far.` + (run >= 2 ? ` ${run} in a row.` : "") : "Your first one starts with the next task.")),
        mockNotes(st),
        h(
          "section",
          null,
          h("h2", { class: "h-note" }, "On the day"),
          h("p", null, "From the invite: one sitting of 90 minutes, Python only, and one attempt. Camera, microphone, and screen share stay on, on a single screen, after a photo ID check."),
          h("p", null, "One extra browser tab is allowed, for syntax reference only. No AI tools, no phone, and no searching for answers. Scratch paper is fine."),
          h("p", null, "Candidates report that Run checks part of an answer and Submit checks all of it, and that only submitted work is scored. Submit each question before you move on."),
          h("p", null, "The invite says the test was updated. Mocks 1 to 3 follow the question set that candidates described. ", h("a", { href: "#/mock/m4" }, "Mock 4"), " and the newer ", h("a", { href: "#/drills" }, "drills"), " cover the rest of each skill."),
        ),
        h(
          "section",
          null,
          h("h2", { class: "h-note" }, "Refresher"),
          !course.done
            ? h("p", null, `${course.total} short lessons across the four questions: exact summaries, files and joins, cleaning without leakage, and models that clear their bar. `, h("a", { href: "#/learn" }, "Open the refresher"), ".")
            : course.next
              ? h("p", null, `${course.done} of ${course.total} lessons done. `, h("a", { href: `#/learn/${course.next.id}` }, `Next: ${course.next.title}`), ".")
              : h("p", null, `All ${course.total} lessons done. `, h("a", { href: "#/learn" }, "Reread one"), "."),
          lines.total === lines.new
            ? h("p", null, h("a", { href: "#/learn/recall" }, "Code recall"), ` covers the imports and arguments for the four questions, ${lines.total} lines in 4-minute rounds.`)
            : h("p", null, h("a", { href: "#/learn/recall" }, "Code recall"), `: ${lines.known} of ${lines.total} lines known.`),
        ),
        h(
          "section",
          null,
          h("h2", { class: "h-note" }, "Fill-ins"),
          fills.known
            ? h("p", null, h("a", { href: "#/fill" }, "Fill-ins"), `: ${fills.known} of ${fills.total} snippets known.`)
            : h("p", null, `${fills.total} whole answers with gaps, one for each drill. On a phone, you tap the calls, the arguments, and the imports: 5 snippets a round, about 3 minutes. `, h("a", { href: "#/fill" }, "Open the fill-ins"), "."),
        ),
        h(
          "section",
          null,
          h("h2", { class: "h-note" }, "Drills"),
          h("p", null, drilled ? `${drilled} of ${drills.length} drills solved. ` : `${drills.length} short tasks, one pattern each, 3 to 6 minutes. Good for a warm-up or a weak question type. `, h("a", { href: "#/drills" }, "Open the drills"), "."),
        ),
        h("section", null, h("h2", { class: "h-note" }, "Cheatsheet"), h("p", null, h("a", { href: FILES.pdf, target: "_blank", rel: "noopener" }, "Open the 6-page PDF"), ". Keep it open in session 1, then close it.")),
        h(
          "section",
          null,
          h("h2", { class: "h-note" }, "How it works"),
          h("p", null, "Code runs in real Python inside this tab. The first visit downloads it once, then it starts from this device."),
          h("p", null, "The first visit also saves the whole site here, so later visits work without a connection. ", h("a", { href: "#/settings" }, "Settings"), " shows what is saved."),
          h("p", null, "Progress is saved in this browser only. Settings has a backup file if you switch devices."),
        ),
      ),
    ),
  );
}

export function homeView(root) {
  let queued = 0;
  const render = () => {
    queued = 0;
    const open = [...root.querySelectorAll(".sess details")].map((d) => d.open);
    clear(root).append(build());
    if (open.length) root.querySelectorAll(".sess details").forEach((d, i) => (d.open = d.open || open[i]));
  };
  const off = subscribe(() => {
    if (!queued) queued = requestAnimationFrame(render);
  });
  render();
  return () => {
    off();
    cancelAnimationFrame(queued);
  };
}
