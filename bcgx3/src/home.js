// The plan page: what is next, how well each move is covered, and the sessions.
import { fortyBar } from "./bar.js";
import { FILES } from "./build.js";
import { CONTENT } from "./content.js";
import { clear, dateLabel, h, hours, icon, plural } from "./dom.js";
import { CASES, lessonProgress, moveProgress, nextUp, sessionViews } from "./plan.js";
import { row } from "./shell.js";
import { state, dayKey, daysUntil, probeKnown } from "./store.js";

function headline(days) {
  if (days === null) return "Forty minutes, eight moves";
  if (days > 1) return `${days} days to your interview`;
  if (days === 1) return "Your interview is tomorrow";
  if (days === 0) return "Your interview is today";
  return "Your interview date has passed";
}

function pacing(days, left) {
  if (left === 0) return "You have finished the plan. Redo any case as a timed mock, or run one with an AI interviewer.";
  if (days === null) return `${plural(left, "session")} left. One a day is a steady pace.`;
  if (days < 0) return `${plural(left, "session")} of the plan are still open. If the interview moved, set the new date in Settings.`;
  if (days === 0) return "Read the cheatsheet once, say your introduction aloud, then stop. You have done the work.";
  if (left < days) return `${plural(left, "session")} left. One a day gets you there with ${plural(days - left, "day")} to spare.`;
  if (left === days) return `${plural(left, "session")} left. One a day gets you there on time.`;
  return `${plural(left, "session")} left in ${plural(days, "day")}. Two shorter sessions on one day closes the gap.`;
}

function nextCard(up, sessions) {
  const live = state.current && CASES[state.current.id];
  if (live) {
    const debrief = state.current.phase === "debrief";
    return h("section", { class: "next" },
      h("p", { class: "next-where" }, "In progress"),
      h("h2", { class: "next-title" }, live.title),
      h("p", { class: "next-meta" }, debrief ? "The case is finished. The debrief is waiting." : `You stopped at question ${state.current.i + 1} of ${live.stages.length}. Your notes are kept.`),
      h("a", { class: "btn btn-go", href: debrief ? `#/case/${live.id}/debrief` : `#/case/${live.id}/run` }, debrief ? "Open the debrief" : "Resume the case"));
  }
  if (!up) {
    return h("section", { class: "next" },
      h("p", { class: "next-where" }, "The plan is done"),
      h("h2", { class: "next-title" }, "Every session is ticked off"),
      h("p", { class: "next-meta" }, "Redo your weakest case as a timed mock, or paste an interviewer brief into an AI assistant for a spoken run."),
      h("a", { class: "btn btn-go", href: "#/cases" }, "Open the cases"));
  }
  const v = up.view;
  return h("section", { class: "next" },
    h("p", { class: "next-where" }, `Next up, session ${up.index + 1} of ${sessions.length}: ${up.sess.title}`),
    h("h2", { class: "next-title" }, v.title),
    h("p", { class: "next-meta" }, v.meta),
    h("a", { class: "btn btn-go", href: v.href }, v.verb),
    h("p", { class: "next-hint" }, "Only ten minutes? Do a round of ", h("a", { href: "#/drills/probes" }, "follow-up questions"), "."));
}

function practiceDays() {
  const today = new Date();
  const keys = Object.keys(state.days).filter((k) => state.days[k] > 0).sort();
  const date = state.settings.date;
  let end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (date) {
    const [y, m, d] = date.split("-").map(Number);
    const target = new Date(y, m - 1, d);
    if (target > end) end = target;
  }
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
    const on = state.days[k] > 0;
    const cls = "pd" + (on ? " is-on" : "") + (k === dayKey(today) ? " is-today" : "") + (k === date ? " is-test" : "");
    dots.push(h("li", { class: cls, title: dateLabel(k) + (k === date ? ", interview day" : "") }, h("span", { class: "vh" }, `${dateLabel(k)}: ${on ? "practised" : "no practice"}`)));
  }
  return { dots, count: keys.length };
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

function build() {
  const sessions = sessionViews();
  const up = nextUp(sessions);
  const date = state.settings.date;
  const days = daysUntil(date);
  const left = sessions.filter((s) => !s.complete).length;
  const today = state.days[dayKey()] || 0;
  const pd = practiceDays();
  const course = lessonProgress();
  const known = CONTENT.probes.filter((p) => probeKnown(p.id)).length;
  const sums = CONTENT.numbers.filter((x) => state.numbers[x.id]?.ok).length;
  const reads = CONTENT.bugs.filter((b) => state.bugs[b.id]).length;

  const list = h("ol", { class: "sessions" });
  for (const s of sessions) {
    const current = up && up.index === s.index;
    list.append(h("li", { class: "sess" + (s.complete ? " is-done" : "") + (current ? " is-current" : "") },
      h("details", { open: current },
        h("summary", { class: "sess-head" },
          h("span", { class: "sess-n" }, s.complete ? icon("check", "Done") : s.index + 1),
          h("span", { class: "sess-main" }, h("span", { class: "sess-title" }, s.sess.title), h("span", { class: "sess-goal" }, s.sess.goal)),
          h("span", { class: "sess-count" }, `${s.done} of ${s.total}`),
          h("span", { class: "sess-min" }, hours(s.minutes))),
        h("ul", { class: "items" }, s.items.map(row)))));
  }

  const sub = date
    ? [dateLabel(date, { weekday: "long", day: "numeric", month: "long" }) + ". ", pacing(days, left), " ", h("a", { href: "#/settings" }, "Change the date")]
    : ["A technical case is a client problem you solve aloud: the goal, the data, a model, proof, money, and rollout. ", pacing(days, left), " ", h("a", { href: "#/settings" }, "Set your interview date")];

  return h("div", { class: "home" },
    h("section", { class: "hero" },
      h("div", { class: "hero-when" }, h("h1", { class: "display" }, headline(days)), h("p", { class: "hero-sub" }, sub)),
      nextCard(up, sessions)),
    h("section", { class: "minutes" },
      h("h2", { class: "h-sec" }, "The case, minute by minute"),
      h("p", { class: "muted sec-note" }, `Eight moves, the same in every case. Each block is as wide as the move's share of the ${state.settings.minutes} minutes. The letters spell CRAFTED, and S is the close. The yellow is the share of each move's points you covered in your best runs.`),
      fortyBar({ minutes: state.settings.minutes, progress: moveProgress() })),
    h("div", { class: "home-cols" },
      h("section", { class: "plan" },
        h("h2", { class: "h-sec" }, `${WORDS[sessions.length] || sessions.length} sessions`),
        h("p", { class: "muted sec-note" }, "Do them in order, one a day. Everything saves as you go, so you can stop anywhere and pick up later."),
        list),
      h("aside", { class: "margin" },
        h("section", null, h("h2", { class: "h-note" }, "Today"), h("p", null, today ? `${plural(today, "item")} finished.` : "Nothing yet. One lesson or one round is enough to count.")),
        h("section", null, h("h2", { class: "h-note" }, "Practice days"), h("ol", { class: "pds" }, pd.dots), h("p", null, pd.count ? `${plural(pd.count, "day")} so far.` : "Your first one starts with the next item.")),
        h("section", null,
          h("h2", { class: "h-note" }, "On the day"),
          h("p", null, "The first interview is about an hour: a short introduction, about 15 minutes of live coding, then a case of 30 to 40 minutes with no code."),
          h("p", null, "The final rounds are two more technical cases and a business case, 45 to 60 minutes each, and each opens with your background."),
          h("p", null, `From public candidate reports, read on ${CONTENT.format.checked}. Formats differ by office and level, so confirm yours with your recruiter.`)),
        h("section", null,
          h("h2", { class: "h-note" }, "Method"),
          !course.done
            ? h("p", null, `${course.total} short lessons: how the interview runs, the eight moves, and live coding. `, h("a", { href: "#/method" }, "Open the method"), ".")
            : course.next
              ? h("p", null, `${course.done} of ${course.total} lessons read. `, h("a", { href: `#/method/${course.next.id}` }, `Next: ${course.next.title}`), ".")
              : h("p", null, `All ${course.total} lessons read. `, h("a", { href: "#/method" }, "Reread one"), ".")),
        h("section", null,
          h("h2", { class: "h-note" }, "Drills"),
          h("p", null, `${known} of ${CONTENT.probes.length} follow-up questions known, ${sums} of ${CONTENT.numbers.length} sums right, and ${reads} of ${CONTENT.bugs.length} code reads done. `, h("a", { href: "#/drills" }, "Open the drills"), ".")),
        h("section", null, h("h2", { class: "h-note" }, "Cheatsheet"), h("p", null, h("a", { href: FILES.pdf, target: "_blank", rel: "noopener" }, "Open the PDF"), ". Keep it beside you in session 1, then put it away.")),
        h("section", null,
          h("h2", { class: "h-note" }, "A spoken mock"),
          h("p", null, "Every case page has a button that copies an interviewer brief. Paste it into an AI assistant in voice mode, and it runs the case, pushes back, and scores you.")),
        h("section", null,
          h("h2", { class: "h-note" }, "How it works"),
          h("p", null, "The first visit saves the whole site on this device, so later visits work without a connection."),
          h("p", null, "Progress is saved in this browser only. ", h("a", { href: "#/settings" }, "Settings"), " has a backup file if you switch devices.")))));
}

export function homeView(root) {
  clear(root).append(build());
  return () => {};
}
