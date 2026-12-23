// Videos: hand-picked, each with something to do while it plays. They open on YouTube, so nothing loads from there until you tap.
import { CONTENT } from "./content.js";
import { add, clear, h, icon, reveal, swap } from "./dom.js";
import { VIDEOS } from "./plan.js";
import { state, save, markDay } from "./store.js";

export function videosView(root, openId) {
  const all = Object.values(VIDEOS);
  const watched = () => all.filter((v) => state.videos[v.id]).length;
  const top = h("div", { class: "drills-top" });
  const paintTop = () => {
    const next = all.find((v) => v.first && !state.videos[v.id]) || all.find((v) => !state.videos[v.id]);
    swap(top, h("p", { class: "muted" }, `${watched()} of ${all.length} watched.`), next ? h("a", { class: "btn btn-go", href: `#/videos/${next.id}` }, `Next: ${next.short}`) : null);
  };
  paintTop();
  const page = h("div", { class: "library videos" },
    h("h1", { class: "display" }, "Videos"),
    h("p", { class: "hero-sub" }, CONTENT.site.videosIntro),
    top);

  CONTENT.videos.forEach((group, g) => {
    const list = h("ol", { class: "sessions" });
    for (const v of group.items) {
      const mark = h("span", { class: "sess-n vid-n" });
      const btn = h("button", { class: "btn", type: "button" });
      const paint = () => {
        swap(mark, state.videos[v.id] ? icon("check", "Watched") : icon("play", "Not watched yet"));
        btn.textContent = state.videos[v.id] ? "Mark as not watched" : "Mark as watched";
      };
      btn.addEventListener("click", () => {
        if (state.videos[v.id]) delete state.videos[v.id];
        else {
          state.videos[v.id] = Date.now();
          markDay();
        }
        save();
        paint();
        paintTop();
      });
      paint();
      list.append(h("li", { class: "sess" + (v.id === openId ? " is-current" : "") }, h("details", { open: v.id === openId, id: `video-${v.id}` },
        h("summary", { class: "sess-head" }, mark,
          h("span", { class: "sess-main" }, h("span", { class: "sess-title" }, v.title), h("span", { class: "sess-goal" }, [v.len, v.channel, v.age].filter(Boolean).join(", "))),
          h("span", { class: "sess-count" }, v.first ? "Start here" : "")),
        h("div", { class: "story-body" },
          h("div", null, h("h3", { class: "h-note" }, "Why it is here"), h("p", null, v.why)),
          h("div", null, h("h3", { class: "h-note" }, "Do this while you watch"), h("p", null, v.task)),
          v.then ? h("p", null, "Then practise it: ", h("a", { href: v.then[0] }, v.then[1]), ".") : null,
          h("div", { class: "btn-row" }, h("a", { class: "btn btn-go", href: `https://www.youtube.com/watch?v=${v.id}`, target: "_blank", rel: "noopener" }, "Watch on YouTube", icon("external")), btn)))));
    }
    add(page, h("section", { class: "lib-mod" }, h("h2", { class: "h-sec" }, h("span", { class: "nb-n" }, g + 1), group.title), h("p", { class: "muted sec-note" }, group.note), list));
  });
  add(page, h("p", { class: "muted sec-note vid-foot" }, CONTENT.site.videosNote));
  clear(root).append(page);
  if (openId) reveal(document.getElementById(`video-${openId}`));
  return () => {};
}
