// The first page: the dial, what to do next, and where you stand.
import { CONTENT } from "./content.js";
import { h, icon, put, swap } from "./dom.js";
import { state, bestRun, probeKnown } from "./store.js";
import { dial, scaled } from "./dial.js";
import { pctText } from "./cases.js";

export function movePanel(m, compact = false) {
  return h("div", { class: "move" },
    h("h3", null, h("span", { class: "key" }, m.key), m.name, h("span", { class: "mins" }, `${m.minutes % 1 ? m.minutes.toFixed(1) : m.minutes} min`)),
    h("p", { class: "move-line" }, m.line),
    compact ? null : h("ul", { class: "plain" }, m.do.map((x) => h("li", null, x))),
    h("p", { class: "who" }, "Sounds like"),
    h("p", { class: "model" }, m.say),
    compact ? h("p", { class: "hint" }, h("a", { href: "#/method" }, "What to cover in each move")) : h("p", { class: "avoid" }, h("b", null, "Avoid: "), m.avoid));
}

export function dialBlock(minutes) {
  const moves = scaled(CONTENT.moves, minutes);
  const panel = h("div", { class: "move-wrap", "aria-live": "polite" });
  let picked = moves[0].key;
  const ring = dial({ moves, onPick: (key) => {
    picked = key;
    paint();
  } });
  function paint() {
    const m = moves.find((x) => x.key === picked);
    ring.update({ active: picked, text: `${minutes}:00`, sub: "tap a move" });
    swap(panel, movePanel(m, true));
  }
  paint();
  return h("div", { class: "dial-block" }, h("div", { class: "dial-wrap" }, ring.el), panel);
}

function daysLeft() {
  if (!state.settings.date) return null;
  const target = new Date(`${state.settings.date}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function nextUp() {
  const items = [];
  const live = state.current && CONTENT.cases.find((c) => c.id === state.current.id);
  if (live) {
    items.push({ href: state.current.phase === "debrief" ? `#/case/${live.id}/debrief` : `#/case/${live.id}/run`, title: `Resume: ${live.title}`, sub: "You stopped part-way through this case." });
  }
  const fresh = CONTENT.cases.find((c) => !bestRun(c.id) && c.id !== state.current?.id);
  if (fresh) items.push({ href: `#/case/${fresh.id}`, title: `Case: ${fresh.title}`, sub: `${fresh.kind}. About ${state.settings.minutes} minutes.` });
  else {
    const weakest = CONTENT.cases.map((c) => [c, bestRun(c.id)]).sort((a, b) => a[1].coverage - b[1].coverage)[0];
    items.push({ href: `#/case/${weakest[0].id}`, title: `Redo: ${weakest[0].title}`, sub: `Your best run covered ${pctText(weakest[1].coverage)}. Try it as a timed mock.` });
  }
  const unknown = CONTENT.probes.filter((p) => !probeKnown(p.id)).length;
  if (unknown) items.push({ href: "#/drills/probes", title: "Ten follow-up questions", sub: `${unknown} of ${CONTENT.probes.length} still to learn. About 8 minutes.` });
  const unsolved = CONTENT.numbers.filter((x) => !state.numbers[x.id]?.ok).length;
  if (unsolved) items.push({ href: "#/drills/numbers", title: "Six sums", sub: `${unsolved} of ${CONTENT.numbers.length} still to get right. About 6 minutes.` });
  return items.slice(0, 4);
}

function progress() {
  const done = CONTENT.cases.filter((c) => bestRun(c.id));
  const avg = done.length ? done.reduce((s, c) => s + bestRun(c.id).coverage, 0) / done.length : 0;
  const known = CONTENT.probes.filter((p) => probeKnown(p.id)).length;
  const sums = CONTENT.numbers.filter((x) => state.numbers[x.id]?.ok).length;
  const code = CONTENT.bugs.filter((b) => state.bugs[b.id]).length;
  return h("div", { class: "stats four" },
    h("div", null, h("strong", null, `${done.length} of ${CONTENT.cases.length}`), h("span", null, done.length ? `cases run, ${pctText(avg)} covered at best` : "cases run")),
    h("div", null, h("strong", null, `${known} of ${CONTENT.probes.length}`), h("span", null, "follow-ups known")),
    h("div", null, h("strong", null, `${sums} of ${CONTENT.numbers.length}`), h("span", null, "sums right")),
    h("div", null, h("strong", null, `${code} of ${CONTENT.bugs.length}`), h("span", null, "code reads done")));
}

function track(parts) {
  return h("ol", { class: "track" }, parts.map(([name, time, note]) => h("li", null, h("b", null, name), h("span", { class: "time" }, time), h("span", { class: "note" }, note))));
}

export function homeView(view) {
  const days = daysLeft();
  put(view, 
    h("h1", { class: "hero" }, `${state.settings.minutes} minutes, eight moves`),
    h("p", { class: "lede" }, "A technical case is a client problem you solve aloud: the goal, the data, a model, proof, money, and rollout. The ring is your time budget. The letters spell CRAFTED, and S is the close."),
    days !== null && days >= 0 ? h("p", { class: "countdown" }, h("strong", null, days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"}`), days === 0 ? " is the interview." : " to the interview.") : null,
    dialBlock(state.settings.minutes),
    h("h2", null, "Next up"),
    h("ul", { class: "next" }, nextUp().map((x) => h("li", null, h("a", { href: x.href }, h("span", null, h("b", null, x.title), h("span", null, x.sub)), icon("next", 20))))),
    h("h2", null, "Where you stand"),
    progress(),
    h("h2", null, "What the rounds look like"),
    h("h3", { class: "sub" }, "First interview, about an hour"),
    track(CONTENT.format.first),
    h("h3", { class: "sub" }, "Final interviews"),
    track(CONTENT.format.finals),
    h("p", { class: "hint" }, `From public candidate reports and interview guides, read on ${CONTENT.format.checked}. ${CONTENT.format.caveat} `, h("a", { href: "#/method" }, "More in Method.")),
  );
}
