// The method: short lessons on how the interview runs, the eight moves, and live coding. Ninety's refresher format.
import { CONTENT } from "./content.js";
import { add, clear, h, icon } from "./dom.js";
import { LESSONS, lessonProgress } from "./plan.js";
import { notice } from "./shell.js";
import { state, save, markDay, daysUntil } from "./store.js";

function nextCard(prog) {
  const les = prog.next;
  if (les) {
    return h("section", { class: "next" },
      h("p", { class: "next-where" }, `${prog.done ? "Next lesson" : "Start here"}, lesson ${les.n} of ${prog.total}`),
      h("h2", { class: "next-title" }, les.title),
      h("p", { class: "next-meta" }, `About ${les.minutes} minutes, with the lines to keep at the end.`),
      h("a", { class: "btn btn-go", href: `#/method/${les.id}` }, "Start the lesson"));
  }
  return h("section", { class: "next" },
    h("p", { class: "next-where" }, "The method is done"),
    h("h2", { class: "next-title" }, `All ${prog.total} lessons are read`),
    h("p", { class: "next-meta" }, "Reread any lesson below, or put it to work in a case."),
    h("a", { class: "btn btn-go", href: "#/cases" }, "Open the cases"));
}

export function methodView(root) {
  const prog = lessonProgress();
  const minutes = CONTENT.lessons.reduce((n, l) => n + l.minutes, 0);
  const days = daysUntil(state.settings.date);
  const left = prog.total - prog.done;
  const pace = left && days > 0 ? `${left} lessons left and ${days} days to your interview: ${Math.ceil(left / days)} a day finishes the method in time.` : null;
  const page = h("div", { class: "learn" },
    h("section", { class: "hero" },
      h("div", { class: "hero-text" },
        h("h1", { class: "display" }, "Method"),
        h("p", { class: "hero-sub" }, `${prog.total} short lessons, about ${minutes} minutes in all: how the interview runs, one route through any technical case, and the live coding that comes before it. Each one ends with the lines to keep.`),
        pace ? h("p", { class: "hero-sub" }, pace) : null,
        h("p", { class: "hero-sub" }, "The whole method fits on the ", h("a", { href: "#/cheatsheet" }, "cheatsheet"), ".")),
      nextCard(prog)));

  for (const part of CONTENT.parts) {
    const mine = CONTENT.lessons.filter((l) => l.part === part.id);
    const list = h("ol", { class: "lessons" });
    for (const les of mine) {
      const done = Boolean(state.lessons[les.id]);
      list.append(h("li", { class: "les" + (done ? " is-done" : "") + (prog.next === les ? " is-current" : "") },
        h("a", { class: "les-row", href: `#/method/${les.id}` },
          h("span", { class: "les-n" }, done ? icon("check", `Lesson ${les.n}, read`) : les.n),
          h("span", { class: "les-main" }, h("span", { class: "les-title" }, les.move ? `${les.move}: ${les.title}` : les.title), h("span", { class: "les-meta" }, `${les.minutes} min, ${les.keys.length} lines to keep`)),
          h("span", { class: "les-end" }, done ? "Read" : ""))));
    }
    add(page, h("section", { class: "learn-part" },
      h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, part.id), part.title),
      h("p", { class: "muted sec-note" }, `${part.blurb} About ${mine.reduce((n, l) => n + l.minutes, 0)} minutes.`),
      list));
  }
  clear(root).append(page);
  return () => {};
}

function table(t) {
  return h("div", { class: "table-scroll" }, h("table", null,
    h("thead", null, h("tr", null, t.head.map((x) => h("th", { scope: "col" }, x)))),
    h("tbody", null, t.rows.map((r) => h("tr", null, r.map((x, i) => h(i ? "td" : "th", i ? null : { scope: "row" }, x)))))));
}

function block(b) {
  if (b.h) return h("h2", null, b.h);
  if (b.p) return h("p", null, b.p);
  if (b.ul) return h("ul", null, b.ul.map((x) => h("li", null, x)));
  if (b.ex) return h("div", { class: "ex" }, h("p", null, b.ex));
  if (b.trap) return h("div", { class: "trap" }, h("p", null, b.trap));
  if (b.table) return table(b.table);
  return null;
}

export function lessonView(root, id) {
  const les = LESSONS[id];
  if (!les) return notice(root, "That lesson is not here", "It may have been renamed.", "#/method", "Back to the method");
  const all = CONTENT.lessons;
  const next = all[all.indexOf(les) + 1];
  const foot = h("footer", { class: "lesson-foot" });
  const step = h("li");
  const paint = () => {
    const done = Boolean(state.lessons[les.id]);
    step.className = done ? "is-hit" : "is-now";
    step.replaceChildren(done ? icon("check", "Read") : h("span", { class: "vh" }, "Not read yet"));
    clear(foot);
    const onward = next ? h("a", { class: "btn" + (done ? " btn-go" : ""), href: `#/method/${next.id}` }, `Next lesson: ${next.title}`) : h("a", { class: "btn" + (done ? " btn-go" : ""), href: "#/" }, "Back to the plan");
    add(foot, h("div", { class: "res-actions" },
      done ? null : h("button", { class: "btn btn-go", type: "button", onclick: () => {
        state.lessons[les.id] = Date.now();
        save();
        markDay();
        if (next) location.hash = `#/method/${next.id}`;
        else paint();
      } }, next ? "Mark as read and go on" : "Mark as read"),
      onward,
      h("a", { class: "btn", href: "#/method" }, "All lessons")));
  };
  paint();
  clear(root).append(h("div", { class: "lesson" },
    h("header", { class: "quiz-head" }, h("a", { class: "back", href: "#/method" }, icon("back"), "Method"), h("p", { class: "quiz-title" }, `Lesson ${les.n} of ${all.length}`), h("ol", { class: "quiz-steps" }, step)),
    h("h1", { class: "display-2 lesson-title" }, les.move ? `${les.move}: ${les.title}` : les.title),
    h("p", { class: "lesson-intro" }, les.intro),
    h("p", { class: "muted lesson-meta" }, `About ${les.minutes} minutes.`),
    h("div", { class: "lesson-body" },
      h("div", { class: "prose lesson-text" }, les.blocks.map(block)),
      h("section", { class: "keys" }, h("h2", { class: "keys-title" }, "Keep these lines"), h("ul", null, les.keys.map((t) => h("li", null, t))))),
    foot));
  return () => {};
}
