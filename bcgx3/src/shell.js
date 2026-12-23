// The page header and the theme.
import { CONTENT } from "./content.js";
import { add, clear, h, icon } from "./dom.js";
import { state, save } from "./store.js";

const dark = window.matchMedia("(prefers-color-scheme: dark)");

export function applyTheme() {
  const pick = state.settings.theme;
  const theme = pick === "system" ? (dark.matches ? "dark" : "light") : pick;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#14161a" : "#f3f4f1");
  return theme;
}
dark.addEventListener("change", () => applyTheme());

export function themeButton() {
  const btn = h("button", { class: "icon-btn", type: "button" });
  const paint = () => {
    const now = applyTheme();
    btn.replaceChildren(icon(now === "dark" ? "sun" : "moon"));
    btn.setAttribute("aria-label", now === "dark" ? "Switch to the light theme" : "Switch to the dark theme");
    btn.title = btn.getAttribute("aria-label");
  };
  btn.addEventListener("click", () => {
    state.settings.theme = applyTheme() === "dark" ? "light" : "dark";
    save();
    paint();
  });
  paint();
  return btn;
}

const TABS = [["#/", "Plan"], ["#/method", "Method"], ["#/cases", "Cases"], ["#/drills", "Drills"], ["#/cheatsheet", "Cheatsheet"], ["#/videos", "Videos"], ["#/stories", "Stories"], ["#/settings", "Settings"]];

export function renderHeader(el) {
  const here = location.hash || "#/";
  const on = (href) => here === href || (href !== "#/" && here.startsWith(href + "/")) || (href === "#/cases" && here.startsWith("#/case/"));
  clear(el);
  add(
    el,
    h("a", { class: "brand", href: "#/", "aria-label": `${CONTENT.site.name}, home` }, h("span", { class: "brand-mark" }, CONTENT.site.name)),
    h("nav", { class: "nav", "aria-label": "Main" }, TABS.map(([href, text]) => h("a", { href, class: "nav-link", "aria-current": on(href) ? "page" : null }, text))),
    h("div", { class: "top-end" }, themeButton()),
  );
  // on a phone the tabs scroll sideways: bring the current one into view
  const nav = el.querySelector(".nav");
  const cur = nav.querySelector('[aria-current="page"]');
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2);
}

// A plain message page, for things that are missing.
export function notice(root, title, text, href = "#/", label = "Back to the plan") {
  clear(root).append(h("div", { class: "notice" }, h("h1", { class: "display-2" }, title), h("p", null, text), h("a", { class: "btn btn-go", href }, label)));
  return () => {};
}

// A list row with a state mark, as in Ninety's library.
export function row({ href, state: st, title, meta, detail }) {
  const mark = st === "done" ? icon("check", "Done") : st === "doing" ? icon("half", "In progress") : icon("ring", "Not started");
  return h("li", { class: `it is-${st}` }, h("a", { class: "it-row", href },
    h("span", { class: "it-mark" }, mark), h("span", { class: "it-main" }, h("span", { class: "it-title" }, title), meta ? h("span", { class: "it-meta" }, meta) : null), h("span", { class: "it-end" }, detail)));
}
