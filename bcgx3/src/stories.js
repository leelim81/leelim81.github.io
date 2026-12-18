// Stories: the background part of every interview. Notes stay in this browser.
import { CONTENT } from "./content.js";
import { clear, clock, h, icon, reveal, swap } from "./dom.js";
import { recorder } from "./media.js";
import { state, save, markDay } from "./store.js";

export function storiesView(root, openId) {
  const cleanups = [];
  const drafted = () => CONTENT.stories.filter((s) => (state.stories[s.id] || "").trim()).length;
  const count = h("p", { class: "muted" });
  const paintCount = () => {
    count.textContent = `${drafted()} of ${CONTENT.stories.length} drafted.`;
  };
  paintCount();
  const list = h("ol", { class: "sessions" });
  CONTENT.stories.forEach((s, i) => {
    const had = Boolean((state.stories[s.id] || "").trim());
    const mark = h("span", { class: "sess-n" });
    const end = h("span", { class: "sess-count" });
    const paint = () => {
      const now = Boolean((state.stories[s.id] || "").trim());
      swap(mark, now ? icon("check", "Drafted") : i + 1);
      end.textContent = now ? "Drafted" : "";
    };
    paint();
    const area = h("textarea", { class: "notes", rows: 6, placeholder: "Key points, not a script.", "aria-label": `Notes for: ${s.title}` });
    area.value = state.stories[s.id] || "";
    area.addEventListener("input", () => {
      state.stories[s.id] = area.value;
    });
    area.addEventListener("change", () => {
      save();
      if (!had && area.value.trim()) markDay();
      paint();
      paintCount();
    });
    let secs = 0;
    let timer = 0;
    const time = h("span", { class: "mock-clock", role: "timer" }, "00:00");
    const go = h("button", { class: "btn btn-small", type: "button" }, icon("play"), "Start the clock");
    go.addEventListener("click", () => {
      if (timer) {
        clearInterval(timer);
        timer = 0;
        swap(go, icon("play"), "Start the clock");
        return;
      }
      secs = 0;
      time.textContent = "00:00";
      time.classList.remove("is-late");
      swap(go, icon("stop"), "Stop the clock");
      timer = setInterval(() => {
        secs += 1;
        time.textContent = clock(secs);
        time.classList.toggle("is-late", secs > 120);
      }, 1000);
    });
    const rec = recorder();
    cleanups.push(() => {
      clearInterval(timer);
      rec?.cleanup?.();
    });
    const details = h("details", { open: s.id === openId, id: `story-${s.id}` },
      h("summary", { class: "sess-head" }, mark, h("span", { class: "sess-main" }, h("span", { class: "sess-title" }, s.title), h("span", { class: "sess-goal" }, s.ask)), end, h("span", { class: "sess-min" }, "2 min aloud")),
      h("div", { class: "story-body" },
        h("div", null, h("h3", { class: "h-note" }, "A shape that works"), h("ol", { class: "steps" }, s.shape.map((x) => h("li", null, x)))),
        h("p", { class: "muted story-tip" }, s.tip),
        h("div", null, h("h3", { class: "h-note" }, "Your notes"), area),
        h("div", { class: "clock-row" }, go, time),
        rec));
    list.append(h("li", { class: "sess" + (s.id === openId ? " is-current" : "") }, details));
  });
  clear(root).append(h("div", { class: "library" },
    h("h1", { class: "display" }, "Stories"),
    h("p", { class: "hero-sub" }, "Every interview opens with your background, and the final rounds ask about past work. Draft each answer as key points, then say it aloud against the clock until it runs to about two minutes."),
    h("div", { class: "drills-top" }, count),
    h("h2", { class: "h-sec" }, "Eight questions to have an answer for"),
    h("p", { class: "muted sec-note" }, "Your notes are saved in this browser only. A recording stays in memory and is dropped when you leave the page."),
    list));
  if (openId) reveal(document.getElementById(`story-${openId}`));
  return () => {
    cleanups.forEach((fn) => fn());
    save();
  };
}
