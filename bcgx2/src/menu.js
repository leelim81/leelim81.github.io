// Drop-down menus for the Lab's menu bar and context menus. One menu is open at a time.
import { h } from "./dom.js";

let menuEl = null;

export const menuOpen = () => !!menuEl;

export function closeMenu() {
  menuEl?.remove();
  menuEl = null;
  document.querySelectorAll(".lab-menu-btn.is-open").forEach((b) => b.classList.remove("is-open"));
}

// items: { label, shortcut, run, enabled(), checked() } or "-" for a separator. anchor: an element or { x, y }.
export function openMenu(anchor, items, btn) {
  closeMenu();
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, bottom: anchor.y, top: anchor.y };
  menuEl = h("div", { class: "lab-menu", role: "menu" });
  for (const it of items) {
    if (it === "-") {
      menuEl.append(h("div", { class: "lab-menu-sep", role: "separator" }));
      continue;
    }
    const on = it.enabled ? it.enabled() : true;
    menuEl.append(
      h(
        "button",
        {
          class: "lab-menu-item" + (it.checked?.() ? " is-checked" : ""),
          type: "button",
          role: "menuitem",
          disabled: !on,
          onclick: () => {
            closeMenu();
            it.run();
          },
        },
        h("span", { class: "lab-menu-check" }, it.checked?.() ? "✓" : ""),
        h("span", { class: "lab-menu-label" }, it.label),
        h("span", { class: "lab-menu-key" }, it.shortcut || ""),
      ),
    );
  }
  document.body.append(menuEl);
  const w = menuEl.offsetWidth;
  const hgt = menuEl.offsetHeight;
  menuEl.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, r.left)) + "px";
  menuEl.style.top = Math.max(4, Math.min(window.innerHeight - hgt - 4, r.bottom)) + "px";
  btn?.classList.add("is-open");
  menuEl.querySelector(".lab-menu-item:not(:disabled)")?.focus();
  menuEl.addEventListener("keydown", (e) => {
    const list = [...menuEl.querySelectorAll(".lab-menu-item:not(:disabled)")];
    const i = list.indexOf(document.activeElement);
    if (e.key === "ArrowDown") list[(i + 1) % list.length]?.focus();
    else if (e.key === "ArrowUp") list[(i - 1 + list.length) % list.length]?.focus();
    else if (e.key === "Escape") closeMenu();
    else return;
    e.preventDefault();
  });
}

document.addEventListener(
  "mousedown",
  (e) => {
    if (menuEl && !menuEl.contains(e.target) && !e.target.closest(".lab-menu-btn")) closeMenu();
  },
  true,
);

// A menu bar: menus is { name: () => items }. Hovering moves between open menus, as in JupyterLab.
export function menuButtons(bar, menus) {
  for (const name of Object.keys(menus)) {
    const b = h(
      "button",
      {
        class: "lab-menu-btn",
        type: "button",
        role: "menuitem",
        "aria-haspopup": "true",
        onclick: (e) => (menuOpen() && b.classList.contains("is-open") ? closeMenu() : openMenu(e.currentTarget, menus[name](), b)),
        onmouseenter: () => menuOpen() && !b.classList.contains("is-open") && bar.querySelector(".is-open") && openMenu(b, menus[name](), b),
      },
      name,
    );
    bar.append(b);
  }
  return bar;
}
