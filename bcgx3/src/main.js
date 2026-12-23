// Router and page shell.
import { casesView, caseView, debriefView, runView } from "./cases.js";
import { cheatsheetView } from "./cheatsheet.js";
import { CONTENT } from "./content.js";
import { codeView, drillsView, numbersView, probesView, sheetView, sprintView } from "./drills.js";
import { homeView } from "./home.js";
import { lessonView, methodView } from "./method.js";
import { settingsView } from "./settings.js";
import { applyTheme, renderHeader } from "./shell.js";
import { storiesView } from "./stories.js";
import { videosView } from "./videos.js";

const view = document.getElementById("view");
const top = document.getElementById("top");
let cleanup = null;

const ROUTES = [
  [/^#\/case\/([\w-]+)\/run$/, runView],
  [/^#\/case\/([\w-]+)\/debrief$/, debriefView],
  [/^#\/case\/([\w-]+)$/, caseView],
  [/^#\/cases$/, casesView],
  [/^#\/method\/([\w-]+)$/, lessonView],
  [/^#\/method$/, methodView],
  [/^#\/drills\/probes(?:\/([\w-]+))?$/, probesView],
  [/^#\/drills\/numbers(?:\/([\w-]+))?$/, numbersView],
  [/^#\/drills\/code\/([\w-]+)$/, codeView],
  [/^#\/drills\/sheet\/([\w-]+)$/, sheetView],
  [/^#\/drills\/sprint\/([\w-]+)$/, sprintView],
  [/^#\/drills(?:\/code)?$/, drillsView],
  [/^#\/cheatsheet$/, cheatsheetView],
  [/^#\/stories(?:\/([\w-]+))?$/, storiesView],
  [/^#\/videos(?:\/([\w-]+))?$/, videosView],
  [/^#\/settings$/, settingsView],
  [/^#\/you$/, storiesView],
];

function route() {
  if (typeof cleanup === "function") cleanup();
  cleanup = null;
  const hash = location.hash || "#/";
  view.replaceChildren();
  let found = false;
  for (const [re, fn] of ROUTES) {
    const m = hash.match(re);
    if (m) {
      cleanup = fn(view, m[1]);
      found = true;
      break;
    }
  }
  if (!found) cleanup = homeView(view);
  renderHeader(top);
  const title = view.querySelector("h1")?.textContent;
  document.title = title && found ? `${title} | ${CONTENT.site.name}` : CONTENT.site.name;
  window.scrollTo(0, 0);
}

applyTheme();
window.addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
