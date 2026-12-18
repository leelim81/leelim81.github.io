// Router and page shell.
import { h, icon } from "./dom.js";
import { homeView } from "./home.js";
import { casesView, caseView, runView, debriefView } from "./cases.js";
import { drillsView, probesView, numbersView, codeListView, codeView } from "./drills.js";
import { methodView } from "./method.js";
import { youView } from "./you.js";

const NAV = [
  ["#/", "Today", "home"],
  ["#/cases", "Cases", "cases"],
  ["#/drills", "Drills", "drills"],
  ["#/method", "Method", "method"],
  ["#/you", "You", "you"],
];

const view = document.getElementById("view");
const nav = document.getElementById("nav");
let cleanup = null;

NAV.forEach(([href, label, name]) => nav.append(h("a", { href, "data-section": name }, icon(name, 22), h("span", null, label))));

function sectionOf(hash) {
  if (hash.startsWith("#/case")) return "cases";
  if (hash.startsWith("#/drills")) return "drills";
  if (hash.startsWith("#/method")) return "method";
  if (hash.startsWith("#/you")) return "you";
  return "home";
}

function route() {
  if (typeof cleanup === "function") cleanup();
  cleanup = null;
  const hash = location.hash || "#/";
  view.replaceChildren();
  view.className = "";
  let m;
  if ((m = hash.match(/^#\/case\/([\w-]+)\/run$/))) cleanup = runView(view, m[1]);
  else if ((m = hash.match(/^#\/case\/([\w-]+)\/debrief$/))) cleanup = debriefView(view, m[1]);
  else if ((m = hash.match(/^#\/case\/([\w-]+)$/))) cleanup = caseView(view, m[1]);
  else if (hash === "#/cases") cleanup = casesView(view);
  else if (hash === "#/drills") cleanup = drillsView(view);
  else if (hash === "#/drills/probes") cleanup = probesView(view);
  else if (hash === "#/drills/numbers") cleanup = numbersView(view);
  else if (hash === "#/drills/code") cleanup = codeListView(view);
  else if ((m = hash.match(/^#\/drills\/code\/([\w-]+)$/))) cleanup = codeView(view, m[1]);
  else if (hash === "#/method") cleanup = methodView(view);
  else if (hash === "#/you") cleanup = youView(view);
  else cleanup = homeView(view);

  const section = sectionOf(hash);
  nav.querySelectorAll("a").forEach((a) => {
    if (a.dataset.section === section) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const title = view.querySelector("h1")?.textContent;
  document.title = title && section !== "home" ? `${title} | Forty` : "Forty: technical case practice";
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
