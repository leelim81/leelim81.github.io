// Drills: short tasks, one pattern each, grouped by the four questions. Outside the plan and the module targets.
import { B, drillList, taskPassed } from "./content.js";
import { add, clear, clock, h } from "./dom.js";
import { row } from "./library.js";
import { S } from "./store.js";

export function drillsView(root) {
  const st = S();
  const all = drillList();
  const solved = all.filter((e) => taskPassed(e.id)).length;
  const next = all.find((e) => !taskPassed(e.id));
  const page = h(
    "div",
    { class: "library drills" },
    h("h1", { class: "display" }, "Drills"),
    h(
      "p",
      { class: "hero-sub" },
      "Short tasks, one pattern each, for the four questions. Each takes 3 to 6 minutes on a small file and has the same checks as a full task: the file, the columns, the rows, and every value. Use them as a warm-up, or to speed up a question type that cost you time in a mock.",
    ),
    h("p", { class: "hero-sub" }, "To get the syntax into your hands first, ", h("a", { href: "#/fill" }, "the fill-ins"), " have the answer to each drill with gaps to fill in, by tap on a phone or by typing."),
    h(
      "div",
      { class: "drills-top" },
      h("p", { class: "muted" }, solved === all.length ? `All ${all.length} drills solved. Redo any of them to keep the patterns quick.` : `${solved} of ${all.length} solved.`),
      next ? h("a", { class: "btn btn-go", href: `#/task/${next.id}` }, solved ? `Next: ${next.title}` : "Start the first drill") : null,
    ),
  );

  for (const m of B().modules) {
    const mine = all.filter((e) => e.module === m.id);
    const note = B().drills.find((d) => d.module === m.id)?.note || "";
    const list = h("ul", { class: "items" });
    for (const e of mine) {
      const t = st.tasks[e.id];
      list.append(
        row({
          href: `#/task/${e.id}`,
          state: t?.passed ? "done" : t?.started ? "doing" : "todo",
          title: e.title,
          meta: `${e.story}, ${e.minutes} min`,
          detail: t?.passed ? `Best ${clock(t.best)}` : t?.started ? `${clock(t.seconds)} so far` : "",
        }),
      );
    }
    const minutes = mine.reduce((n, e) => n + e.minutes, 0);
    add(page, h("section", { class: "lib-mod" }, h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, m.id), m.name), h("p", { class: "muted sec-note" }, `${note} ${mine.length} drills, about ${minutes} minutes in all.`), list));
  }
  clear(root).append(page);
  return () => {};
}
