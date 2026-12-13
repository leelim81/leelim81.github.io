// Ninety: a practice room for a 90-minute data science test.
import { loadBank } from "./content.js";
import { clear, h } from "./dom.js";
import { homeView } from "./home.js";
import { learnView, lessonView } from "./learn.js";
import { deckView, roundView } from "./recall.js";
import { drillsView } from "./drills.js";
import { libraryView } from "./library.js";
import { mockView } from "./mock.js";
import { cheatsheetView } from "./cheatsheet.js";
import { notebookWindow } from "./nbwindow.js";
import { startOffline } from "./offline.js";
import { startRuntime, startServiceWorker } from "./runtime.js";
import { settingsView } from "./settings.js";
import { applyTheme, renderHeader } from "./shell.js";
import { freeze, load, storageWorks } from "./store.js";
import { taskView } from "./task.js";

const view = document.getElementById("view");
const top = document.getElementById("top");
let cleanup = null;

// The fill-ins and code recall are judged by comparing text, so they need no Python. They are also the pages
// that a phone opens for a quick round, where a 40 MB download and a running Python cost data, battery, and
// memory for nothing. On those pages Python waits. It starts on any other page, or when something runs code.
const needsPython = (hash = location.hash || "#/") => !/^#\/(fill|learn\/recall|cheatsheet)(\/|$)/.test(hash);
let workerReady = false; // the service worker goes first, so that the download of Python lands in its cache

function route() {
  const hash = location.hash || "#/";
  cleanup?.();
  cleanup = null;
  document.body.classList.remove("focus", "tapping");
  if (workerReady && needsPython(hash) && !hash.startsWith("#/nb/")) startRuntime();
  document.querySelectorAll("dialog.dlg:not(.dlg-lock)").forEach((d) => d.remove());
  clear(view);
  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
  let m;
  if ((m = hash.match(/^#\/nb\/([^/]+)\/([^/]+)$/))) cleanup = notebookWindow(view, decodeURIComponent(m[1]), decodeURIComponent(m[2]));
  else if ((m = hash.match(/^#\/task\/([\w@-]+)$/))) cleanup = taskView(view, m[1]);
  else if ((m = hash.match(/^#\/mock\/(\w+)$/))) cleanup = mockView(view, m[1]);
  else if (hash === "#/learn/recall") cleanup = deckView(view, "recall");
  else if (hash === "#/learn/recall/round") cleanup = roundView(view, "recall");
  else if (hash === "#/fill") cleanup = deckView(view, "fill");
  else if (hash === "#/fill/round") cleanup = roundView(view, "fill");
  else if ((m = hash.match(/^#\/learn\/([\w-]+)$/))) cleanup = lessonView(view, m[1]);
  else if (hash === "#/learn") cleanup = learnView(view);
  else if (hash === "#/library") cleanup = libraryView(view);
  else if (hash === "#/drills") cleanup = drillsView(view);
  else if (hash === "#/cheatsheet") cleanup = cheatsheetView(view);
  else if (hash === "#/settings") cleanup = settingsView(view);
  else cleanup = homeView(view);
  renderHeader(top);
  if (!hash.startsWith("#/nb/")) document.title = document.querySelector("#view h1")?.textContent ? `${document.querySelector("#view h1").textContent} | Ninety` : "Ninety";
}

// Only the newest tab saves. An older tab says so and offers to take over.
function oneTab() {
  if (!("BroadcastChannel" in window)) return;
  const channel = new BroadcastChannel("ninety");
  channel.onmessage = (ev) => {
    if (ev.data !== "opened") return;
    freeze();
    channel.close();
    document.querySelectorAll("dialog.dlg").forEach((d) => d.remove());
    const dlg = h(
      "dialog",
      { class: "dlg dlg-lock" },
      h("h2", { class: "dlg-title" }, "Ninety is open in another tab"),
      h("div", { class: "dlg-body" }, h("p", null, "Only the newest tab saves, so your progress stays in one piece. Carry on there, or bring the work back to this tab.")),
      h("div", { class: "dlg-actions" }, h("button", { class: "btn btn-go", type: "button", onclick: () => location.reload() }, "Continue in this tab")),
    );
    dlg.addEventListener("cancel", (e) => e.preventDefault());
    document.body.append(dlg);
    dlg.showModal();
  };
  channel.postMessage("opened");
}

// A notebook window (the Notebook button) belongs to the workspace tab that opened it: it never saves progress,
// never asks the other tabs to stop saving, and runs its cells on that tab's kernel, so it loads no Python.
const notebookOnly = (location.hash || "").startsWith("#/nb/");

async function boot() {
  load();
  applyTheme();
  if (notebookOnly) freeze();
  else oneTab();
  // Python starts loading now, in the background, so it is ready before the first Run.
  // The service worker goes first so that the download lands in its cache.
  // Then the rest of the site is saved for use without a connection.
  startServiceWorker().then(() => {
    if (notebookOnly) return;
    workerReady = true;
    if (needsPython()) startRuntime();
    startOffline();
  });
  try {
    await loadBank();
  } catch (err) {
    clear(view).append(h("div", { class: "notice" }, h("h1", { class: "display-2" }, "The practice room did not load"), h("p", null, `${err.message} Check your connection, then reload.`), h("button", { class: "btn btn-go", type: "button", onclick: () => location.reload() }, "Reload")));
    return;
  }
  if (!storageWorks()) {
    document.body.prepend(h("p", { class: "banner", role: "alert" }, "This browser is not saving progress, which happens in private windows or when site data is blocked. You can practice, but nothing is kept after you close the tab."));
  }
  window.addEventListener("hashchange", route);
  route();
}

boot();
