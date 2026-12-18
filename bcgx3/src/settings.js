// Settings: the interview date, how cases run, the look, and the progress file.
import { ask, clear, h, toast } from "./dom.js";
import { applyTheme } from "./shell.js";
import { state, save, reset, exportData, importData } from "./store.js";

function seg(name, options, current, onPick) {
  const el = h("div", { class: "seg", role: "radiogroup" });
  for (const [value, label] of options) {
    const input = h("input", { type: "radio", name, value });
    input.checked = String(current) === String(value);
    input.addEventListener("change", () => onPick(value));
    el.append(h("label", null, input, h("span", null, label)));
  }
  return el;
}

const field = (label, control, help) => h("div", { class: "field" }, h("div", { class: "field-label" }, label), h("div", null, control, help ? h("p", { class: "muted field-help" }, help) : null));

export function settingsView(root) {
  const date = h("input", { type: "date", "aria-label": "Interview date", value: state.settings.date || "" });
  date.addEventListener("change", () => {
    state.settings.date = date.value;
    save();
  });
  const speak = h("input", { type: "checkbox" });
  speak.checked = Boolean(state.settings.speak);
  speak.addEventListener("change", () => {
    state.settings.speak = speak.checked;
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

  clear(root).append(h("div", { class: "settings" },
    h("h1", { class: "display" }, "Settings"),
    h("h2", { class: "h-sec" }, "Your interview"),
    field("Interview date", date, "The plan page counts down to this day. The sessions are not tied to dates, so nothing breaks if it moves."),
    h("h2", { class: "h-sec" }, "Cases"),
    field("Case length", seg("minutes", [[40, "40 minutes"], [30, "30 minutes"]], state.settings.minutes, (v) => {
      state.settings.minutes = Number(v);
      save();
    }), "40 minutes is the case in the first interview. 30 minutes is the pace of the final rounds. The budget for each move scales with it."),
    field("Questions", h("label", { class: "check" }, speak, "Read each question aloud when it appears"), "Uses the voice built into this browser. Every question also has a Listen button."),
    h("h2", { class: "h-sec" }, "Look"),
    field("Theme", seg("theme", [["system", "Match my device"], ["light", "Light"], ["dark", "Dark"]], state.settings.theme, (v) => {
      state.settings.theme = v;
      save();
      applyTheme();
    })),
    h("h2", { class: "h-sec" }, "Your progress"),
    field("Backup", h("div", { class: "btn-row" },
      h("button", { class: "btn", type: "button", onclick: () => {
        const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }));
        const a = h("a", { href: url, download: "forty-progress.json" });
        document.body.append(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } }, "Save a progress file"),
      h("button", { class: "btn", type: "button", onclick: () => file.click() }, "Load a progress file"), file),
    "Progress is saved in this browser only. To move it to another device, save a file here and load it there."),
    field("Start over", h("button", { class: "btn btn-danger", type: "button", onclick: async () => {
      const yes = await ask({
        title: "Erase all progress?",
        body: h("p", null, "This removes every run, drill result, and story note on this device. It cannot be undone."),
        actions: [{ label: "Keep my progress", value: false }, { label: "Erase it", value: true, kind: "btn-danger" }],
      });
      if (yes) {
        reset();
        applyTheme();
        toast("Progress erased.");
        location.hash = "#/";
      }
    } }, "Erase progress"), "Removes runs, drill results, and notes from this browser."),
    h("h2", { class: "h-sec" }, "About"),
    h("div", { class: "about" },
      h("p", null, "Forty is a personal practice tool for technical case interviews. The format notes come from public candidate reports and interview guides. Every client, case, and number on this site is invented, and nothing here comes from a real interview."),
      h("p", { style: "margin-top: 10px" }, "It looks and works like Ninety, the practice site for the coding test, and the live coding sprints open their tasks there."))));
  return () => save();
}
