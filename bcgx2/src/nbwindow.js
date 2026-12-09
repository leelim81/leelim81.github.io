// The notebook on its own, in a tab of its own, as the Notebook button opens it. It edits the same notebook as the
// workspace tab, in real time both ways, and runs its cells on that tab's kernel: this tab starts no Python.
import { ask, h, icon, toast } from "./dom.js";
import { syncChannel } from "./ide.js";
import { closeMenu, menuButtons, openMenu } from "./menu.js";
import { notebookView, parseNotebook, serialize, starterNotebook } from "./notebook.js";
import { applyTheme } from "./shell.js";
import { S, getCode } from "./store.js";

const MOD = /Mac|iPhone|iPad/.test(navigator.platform || "") ? "Cmd" : "Ctrl";

function ago(ms) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return s < 5 ? "a few seconds ago" : `${s} seconds ago`;
  if (s < 3600) return `${Math.floor(s / 60)} minute${s < 120 ? "" : "s"} ago`;
  return `${Math.floor(s / 3600)} hour${s < 7200 ? "" : "s"} ago`;
}

export function notebookWindow(root, key, path) {
  document.body.classList.add("focus");
  const set = S().settings.ide || {};
  const name = path.replace(/\.ipynb$/i, "");
  document.title = `${name} - Notebook`;
  const ch = "BroadcastChannel" in window ? new BroadcastChannel(syncChannel(key, path)) : null;
  let connected = false;
  let saved = 0;
  let alive = true;
  const post = (m) => {
    try {
      ch?.postMessage(m);
    } catch {
      // the workspace tab is gone
    }
  };

  const ckpt = h("span", { class: "nbw-ckpt" });
  const banner = h("div", { class: "nbw-banner", role: "status" });
  const status = h("span", { class: "nbw-status" });
  const fallback = path === "playground.ipynb" ? parseNotebook(getCode(key), "") : starterNotebook("");

  const view = notebookView({
    env: null,
    kid: null,
    settings: {
      get nbLines() {
        return !!set.nbLines;
      },
      set nbLines(v) {
        set.nbLines = v;
      },
      autosave: false,
      autocomplete: false,
    },
    initial: fallback,
    remote: { run: (ids) => post({ t: "run", ids }), kernel: (cmd) => post({ t: "kernel", cmd }) },
    onSync: (delta) => connected && post({ t: "delta", delta }),
    onSave: () => {
      post({ t: "save" });
      return connected;
    },
    onMode: (m) => (status.textContent = `Mode: ${m === "edit" ? "Edit" : "Command"}`),
    onCursor: () => {},
    onExpand: () => toast("This is the notebook on its own already. The workspace tab has the question, the tests, and Submit."),
    onMore: (anchor) => openMenu(anchor, kernelItems()),
  });
  view.setLocked(true);

  function paintCkpt() {
    ckpt.textContent = saved ? `Last Checkpoint: ${ago(saved)}` : "";
  }

  function setBanner(text) {
    banner.textContent = text;
    banner.hidden = !text;
  }

  ch &&
    (ch.onmessage = (ev) => {
      const m = ev.data;
      if (!m || !alive) return;
      if (m.t === "state") {
        connected = true;
        view.setLocked(false);
        view.applyRemote({ ...m.full, cells: m.full.cells });
        view.setRemoteState(stateOf(m.label), m.label);
        saved = m.saved || saved;
        paintCkpt();
        setBanner("");
      } else if (m.t === "delta" && connected) view.applyRemote(m.delta);
      else if (m.t === "kstate") view.setRemoteState(stateOf(m.label), m.label);
      else if (m.t === "saved") {
        saved = m.at;
        paintCkpt();
      } else if (m.t === "bye") {
        connected = false;
        view.setLocked(true);
        setBanner("The workspace tab for this question closed or moved on. Open the question there again and this window reconnects. Until then it can't change or run anything.");
      }
    });

  const stateOf = (label) => ({ Busy: "busy", Restarting: "restarting", "No Kernel": "dead" })[label] || "idle";

  // ---- menus: the notebook's own commands, with the kernel on the workspace tab ----
  const on = () => connected;
  const item = (label, cmd, shortcut) => ({ label, shortcut, enabled: on, run: () => view.cmd[cmd]() });
  function kernelItems() {
    return [item("Interrupt Kernel", "interrupt", "I, I"), item("Restart Kernel…", "restart", "0, 0"), item("Restart Kernel and Clear Outputs of All Cells…", "restartClear"), item("Restart Kernel and Run All Cells…", "restartRunAll"), "-", item("Shut Down Kernel", "shutdown")];
  }
  const MENUS = {
    File: () => [
      { label: "Save and Create Checkpoint", shortcut: `${MOD}+S`, enabled: on, run: () => view.save(true) },
      { label: "Download", run: () => download() },
      "-",
      { label: "Close and Shut Down Notebook", run: () => window.close() },
    ],
    Edit: () => [
      item("Undo Cell Operation", "undo", "Z"),
      "-",
      item("Cut Cell", "cut", "X"),
      item("Copy Cell", "copy", "C"),
      item("Paste Cell Below", "pasteBelow", "V"),
      item("Paste Cell Above", "pasteAbove", "Shift+V"),
      item("Delete Cell", "remove", "D, D"),
      "-",
      item("Select All Cells", "selectAll", `${MOD}+A`),
      item("Move Cell Up", "moveUp"),
      item("Move Cell Down", "moveDown"),
      item("Split Cell", "split", `${MOD}+Shift+-`),
      item("Merge Selected Cells", "merge", "Shift+M"),
      "-",
      item("Clear Cell Output", "clearCell"),
      item("Clear Outputs of All Cells", "clearAll"),
    ],
    View: () => [
      { label: "Show Line Numbers", shortcut: "Shift+L", checked: () => !!set.nbLines, run: () => view.cmd.lines() },
      item("Collapse Selected Code", "collapseIn"),
      item("Collapse Selected Outputs", "collapseOut"),
      item("Expand All Code and Outputs", "expandAll"),
    ],
    Run: () => [item("Run Selected Cell", "runSelected", "Shift+Enter"), item("Run Selected Cell and Insert Below", "runInsert", "Alt+Enter"), item("Run Selected Cell and Do not Advance", "runInPlace", `${MOD}+Enter`), "-", item("Run All Above Selected Cell", "runAbove"), item("Run Selected Cell and All Below", "runBelow"), item("Run All Cells", "runAll"), item("Restart Kernel and Run All Cells…", "restartRunAll")],
    Kernel: kernelItems,
    Settings: () => [
      { label: "Theme: Light", checked: () => document.documentElement.dataset.theme === "light", run: () => ((S().settings.theme = "light"), applyTheme()) },
      { label: "Theme: Dark", checked: () => document.documentElement.dataset.theme === "dark", run: () => ((S().settings.theme = "dark"), applyTheme()) },
    ],
    Help: () => [{ label: "About This Window", run: () => about() }],
  };

  function download() {
    const a = h("a", { href: URL.createObjectURL(new Blob([serialize(view.model())], { type: "application/json" })), download: path });
    document.body.append(a);
    a.click();
    a.remove();
  }

  function about() {
    ask({
      title: "The notebook in its own tab",
      body: h(
        "div",
        { class: "prose" },
        h("p", null, "This window and the workspace tab show the same notebook. What you type in one appears in the other as you type, and cells run on the workspace tab's kernel, so both see the same variables and files."),
        h("p", null, "The question, the tests, and Submit stay in the workspace tab. Saving happens there too."),
      ),
      actions: [{ label: "Got it", value: true, kind: "btn-go", focus: true }],
    });
  }

  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (connected) view.save(true);
    }
  };
  document.addEventListener("keydown", onKey);

  root.append(
    h(
      "div",
      { class: "nbw ide" },
      h("header", { class: "nbw-top" }, h("span", { class: "nbw-logo", title: "Jupyter" }, icon("lab"), h("span", null, "Jupyter")), h("span", { class: "nbw-name" }, name), ckpt, h("span", { class: "lab-spacer" }), h("span", { class: "lab-avatar", title: "You" }, "AC")),
      menuButtons(h("div", { class: "lab-menubar nbw-menubar", role: "menubar" }), MENUS),
      banner,
      h("div", { class: "nbw-body" }, view.el),
      h("footer", { class: "nbw-foot" }, status, h("span", { class: "lab-spacer" }), h("span", null, path)),
    ),
  );
  setBanner("Connecting to the workspace tab");
  post({ t: "hello" });
  // no answer means the workspace tab is not open on this question
  const waiting = setTimeout(() => {
    if (!connected) setBanner("Open this question in the workspace tab to edit and run cells here. This window shows the notebook as it was last saved, and it connects as soon as the question is open.");
  }, 1500);
  const tick = setInterval(paintCkpt, 10000);
  status.textContent = "Mode: Command";

  return () => {
    alive = false;
    clearTimeout(waiting);
    clearInterval(tick);
    closeMenu();
    document.removeEventListener("keydown", onKey);
    view.destroy();
    ch?.close();
  };
}
