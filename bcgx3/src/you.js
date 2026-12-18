// Your stories, your settings, and what this site is.
import { CONTENT } from "./content.js";
import { h, clock, toast, put } from "./dom.js";
import { state, save, reset, exportData, importData } from "./store.js";
import { recorder } from "./media.js";

export function youView(view) {
  const cleanups = [];
  put(view, 
    h("h1", null, "You"),
    h("p", { class: "lede" }, "Every interview starts with your background, and the final rounds ask about past work. Draft your answers here and practise them aloud. Your notes stay in this browser."),
    h("h2", null, "Stories"),
  );

  CONTENT.stories.forEach((s) => {
    const area = h("textarea", { class: "pad", rows: 6, placeholder: "Key points, not a script.", "aria-label": `Notes for: ${s.title}` });
    area.value = state.stories[s.id] || "";
    area.addEventListener("input", () => {
      state.stories[s.id] = area.value;
    });
    area.addEventListener("change", save);
    let secs = 0;
    let timer = null;
    const time = h("span", { class: "run-clock solo" }, "0:00");
    const go = h("button", { class: "ghost small", type: "button" }, "Start the clock");
    go.addEventListener("click", () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        go.textContent = "Start the clock";
        return;
      }
      secs = 0;
      time.textContent = "0:00";
      time.classList.remove("over");
      go.textContent = "Stop";
      timer = setInterval(() => {
        secs += 1;
        time.textContent = clock(secs);
        time.classList.toggle("over", secs > 120);
      }, 1000);
    });
    const rec = recorder();
    cleanups.push(() => {
      clearInterval(timer);
      rec?.cleanup?.();
    });
    put(view, h("details", { class: "stage" },
      h("summary", null, h("span", { class: "st-title" }, s.title), state.stories[s.id] ? h("span", { class: "count" }, "Drafted") : null),
      h("section", { class: "says" }, h("p", { class: "who" }, "Interviewer"), h("p", { class: "ask" }, s.ask)),
      h("p", { class: "who" }, "A shape that works"),
      h("ol", { class: "steps" }, s.shape.map((x) => h("li", null, x))),
      h("p", { class: "tip" }, h("b", null, "Tip: "), s.tip),
      h("section", { class: "yours" }, h("p", { class: "who" }, "You"), area, h("div", { class: "row" }, go, time), rec)));
  });

  // Settings
  const date = h("input", { type: "date", id: "set-date", value: state.settings.date || "" });
  date.addEventListener("change", () => {
    state.settings.date = date.value;
    save();
  });
  const speak = h("input", { type: "checkbox", id: "set-speak" });
  speak.checked = Boolean(state.settings.speak);
  speak.addEventListener("change", () => {
    state.settings.speak = speak.checked;
    save();
  });
  const length = h("select", { id: "set-min" }, h("option", { value: "40" }, "40 minutes, as in the first interview"), h("option", { value: "30" }, "30 minutes, as in the final rounds"));
  length.value = String(state.settings.minutes);
  length.addEventListener("change", () => {
    state.settings.minutes = Number(length.value);
    save();
  });
  const file = h("input", { type: "file", accept: "application/json", hidden: true });
  file.addEventListener("change", async () => {
    try {
      importData(await file.files[0].text());
      toast("Progress loaded.");
      location.reload();
    } catch (e) {
      toast(e.message || "That file could not be read.");
    }
  });

  put(view, 
    h("h2", null, "Settings"),
    h("div", { class: "field" }, h("label", { for: "set-date" }, "Interview date"), date),
    h("div", { class: "field" }, h("label", { for: "set-min" }, "Case length"), length),
    h("div", { class: "field check" }, speak, h("label", { for: "set-speak" }, "Read each question aloud when it appears")),
    h("h2", null, "Your progress"),
    h("p", null, "Progress is saved in this browser only. To move it to another device, save a file here and load it there."),
    h("div", { class: "actions" },
      h("button", { class: "button", type: "button", onClick: () => {
        const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }));
        const a = h("a", { href: url, download: "forty-progress.json" });
        document.put(body, a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } }, "Save a progress file"),
      h("button", { class: "button", type: "button", onClick: () => file.click() }, "Load a progress file"),
      file,
      h("button", { class: "button danger", type: "button", onClick: () => {
        if (window.confirm("Erase all progress and notes on this device? This cannot be undone.")) {
          reset();
          toast("Progress erased.");
          location.hash = "#/";
        }
      } }, "Erase progress")),
    h("h2", null, "About"),
    h("p", null, "Forty is a personal practice tool for technical case interviews. The format notes come from public candidate reports and interview guides. Every client, case, and number on this site is invented, and nothing here comes from a real interview."),
    h("p", null, "It is not affiliated with or endorsed by any employer or test provider. Recordings stay in memory and are discarded when you leave the page."),
  );
  return () => {
    cleanups.forEach((fn) => fn());
    save();
  };
}
