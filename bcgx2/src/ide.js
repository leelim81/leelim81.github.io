// The coding workspace, laid out like the assessment platform: the question on the left, a JupyterLab notebook
// on the right, Unit Tests, Results, and Terminal tabs below it, and the score, the clock, and Submit at the bottom.
// The task page and the mock test both use it.
import { payload } from "./content.js";
import { parseCSV } from "./csv.js";
import { add, ask, bytes, clear, h, icon, plural, toast } from "./dom.js";
import { createFileEditor, highlight } from "./editor.js";
import { taskEnv } from "./kernel.js";
import { notebookView, parseNotebook, serialize, starterNotebook } from "./notebook.js";
import { onRuntime, rt, stopRuntime } from "./runtime.js";
import { applyTheme } from "./shell.js";
import { S, getCode, save as saveState, setCode } from "./store.js";
import { terminalView } from "./terminal.js";
import { POINTS, rawText, resultsView, scoreOf, structured, testPlan } from "./unittests.js";

const NOTEBOOK = "playground.ipynb";
const MOD = /Mac|iPhone|iPad/.test(navigator.platform || "") ? "Cmd" : "Ctrl";

function ideSettings() {
  const s = S().settings;
  s.ide = { panel: 34, panelOpen: true, rail: "desc", side: 230, sideOpen: true, consoleH: 34, consoleOpen: true, runFormat: "In Terminal", nbLines: false, autosave: true, simple: false, statusBar: true, font: 13, suggest: false, ...(s.ide || {}) };
  return s.ide;
}

export function ago(ms) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 5) return "now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const kindOf = (path, dir) => (dir ? "folder" : /\.ipynb$/i.test(path) ? "notebook" : /\.csv$|\.tsv$/i.test(path) ? "csv" : /\.(png|jpe?g|gif)$/i.test(path) ? "image" : /\.py$/i.test(path) ? "python" : /\.md$/i.test(path) ? "markdown" : "text");
const ICON_OF = { folder: "folder", notebook: "nbfile", csv: "table", image: "image", python: "pyfile", markdown: "md", text: "textfile" };
const base = (p) => p.slice(p.lastIndexOf("/") + 1);
const dirOf = (p) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "");
const join = (d, n) => (d ? d + "/" + n : n);

// opts: ex, key (where the notebook is saved), mode ("practice" or "mock"), heading, progress, onProgress,
// header { back: { label, href | onClick }, title, sub, center, extras }, clock (an element), best (points so far),
// onSubmit(sub), onSkip(), submittedLabel ("Submitted" in the question menu).
export function workspace(opts) {
  const { ex, key, mode, progress } = opts;
  const practice = mode === "practice";
  const set = ideSettings();
  const slot = "nb_" + key.replace(/[^\w-]/g, "_");
  const plan = testPlan(ex);
  let data = null;
  const dataP = payload(ex.id).then((d) => (data = d));
  const env = taskEnv({ slot, data: () => dataP, extra: () => ({ [plan.file]: plan.source, "tests/checks.py": CHECKS_PY, "main.sh": plan.main, [NOTEBOOK]: serialize(nbModel(), { trim: true }) }) });
  let alive = true;
  let best = opts.best ?? null;
  let lastSub = null;
  let running = false; // tests or a submit in progress
  const cleanups = [];

  // ---- the notebook draft ----------------------------------------------------------------------
  const initial = parseNotebook(getCode(key), ex.starter);
  let mainNb = null;
  const nbModel = () => (mainNb ? mainNb.model() : initial);
  // If the browser's storage is full, keep the code and drop the outputs: the code is the part you can't rerun.
  let warned = false;
  function storeMain(model) {
    const json = serialize(model, { trim: true });
    let ok = setCode(key, json);
    if (!ok) {
      ok = setCode(key, serialize({ cells: model.cells.map((c) => ({ ...c, outputs: [] })) }));
      if (ok && !warned) {
        warned = true;
        toast("Storage is nearly full, so outputs are not saved. Your code is.");
      }
    }
    env.write(NOTEBOOK, json).then(() => browser.refresh(), () => {});
    return ok;
  }

  // ==== left: rail and panel ======================================================================
  const railDefs = [
    ["desc", "doc", "Description"],
    ["readme", "info", "README"],
    ["settings", "gear", "Settings"],
    ...(practice ? [["hints", "hint", "Hints"], ["solution", "code", "Solution"]] : []),
  ];
  const railBtns = {};
  const rail = h("nav", { class: "ide-rail", "aria-label": "Question panels" });
  for (const [id, ic, label] of railDefs) {
    railBtns[id] = h("button", { class: "ide-rail-btn", type: "button", title: label, "aria-label": label, onclick: () => openPanel(id, true) }, icon(ic), h("span", null, label));
    rail.append(railBtns[id]);
  }
  const panelTitle = h("h2", { class: "ide-panel-title" });
  const panelBody = h("div", { class: "ide-panel-body" });
  const panel = h(
    "aside",
    { class: "ide-panel" },
    h("div", { class: "ide-panel-head" }, panelTitle, h("button", { class: "ide-icon-btn", type: "button", title: "Collapse the panel", "aria-label": "Collapse the panel", onclick: () => closePanel() }, icon("collapse"))),
    panelBody,
  );

  function openPanel(id, toggle = false) {
    if (toggle && set.panelOpen && set.rail === id && root.dataset.pane !== "task") return closePanel();
    set.rail = id;
    set.panelOpen = true;
    root.classList.remove("is-panel-closed");
    if (root.classList.contains("is-expanded")) toggleExpand(false);
    for (const [k, b] of Object.entries(railBtns)) b.setAttribute("aria-pressed", String(k === id));
    renderPanel();
    saveState();
  }

  function closePanel() {
    set.panelOpen = false;
    root.classList.add("is-panel-closed");
    for (const b of Object.values(railBtns)) b.setAttribute("aria-pressed", "false");
    saveState();
  }

  function renderPanel() {
    const id = set.rail;
    panelTitle.textContent = railDefs.find((r) => r[0] === id)?.[2] || "";
    clear(panelBody);
    panelBody.scrollTop = 0;
    if (id === "desc") {
      const env1 = h(
        "details",
        { class: "ide-env", open: true, ontoggle: (e) => (envSum.lastChild.textContent = e.target.open ? " (click here to hide)" : " (click here to show)") },
        null,
      );
      const envSum = h("summary", null, h("b", null, "Environment details"), h("span", { class: "muted" }, " (click here to hide)"));
      add(
        env1,
        envSum,
        h("h4", null, "IDE"),
        h("p", null, "The README tab on the left lists the language version and the libraries. The Settings tab changes the editor and lists the shortcuts."),
        h("h4", null, "Files"),
        h("p", null, `Your work goes in ${NOTEBOOK}. The task data is in the task folder, the sample tests are in `, h("code", null, plan.file), ", and ", h("code", null, "main.sh"), " runs them."),
        h("h4", null, "Tests"),
        h("p", null, "Run Tests runs the sample tests against the files your code saved and shows why each one fails. Submit runs every test, sample and scored, and records your score. Your highest scoring submission counts, so submit as often as you like."),
      );
      add(panelBody, h("div", { class: "ide-desc prose" }, opts.heading ? h("p", { class: "ide-q" }, opts.heading) : null, h("h3", { class: "ide-instr" }, "Instructions"), h("div", { class: "task-text", html: ex.desc }), env1));
    } else if (id === "readme") {
      const v = rt.versions;
      const lib = (name, ver) => h("li", null, h("code", null, name), ver ? ` ${ver}` : "");
      add(
        panelBody,
        h(
          "div",
          { class: "prose ide-readme" },
          h("h3", null, "Language and libraries"),
          h("ul", null, lib("Python", v?.python || "3, loading"), lib("pandas", v?.pandas), lib("numpy", v?.numpy), lib("scikit-learn", v?.sklearn), lib("scipy", v?.scipy), lib("matplotlib", "loads the first time you import it")),
          h("p", null, "Python runs in your browser here. The real platform runs it on a server, with its own versions, so check a method in the documentation when an older version might lack it."),
          h("h3", null, "The task folder"),
          h("ul", null, h("li", null, h("code", null, NOTEBOOK), ": your notebook. It saves as you type."), h("li", null, "The data files the task names."), h("li", null, h("code", null, plan.file), ": the sample tests."), h("li", null, h("code", null, "main.sh"), ": runs the sample tests, the same as Run Tests in the In Terminal format.")),
          h("h3", null, "How the tests work"),
          h("p", null, "The tests read the files your code saved. They do not run your notebook, so run your cells first. Before you submit, Kernel > Restart Kernel and Run All Cells shows that the notebook still builds every file from scratch."),
          h("p", null, `Each question is worth ${POINTS} points, from the scored tests. The sample tests are unscored.`),
          h("h3", null, "Differences from the real platform"),
          h("ul", null, h("li", null, "Interrupting or stopping a running cell restarts Python: variables and the files your code wrote are cleared, and the task files come back."), h("li", null, "The terminal runs common commands (ls, cat, head, python, pip, bash main.sh, and more), not a full Linux shell."), h("li", null, "Files your code wrote last for this visit. After a reload, run the notebook again.")),
        ),
      );
    } else if (id === "settings") renderSettings();
    else if (id === "hints") renderHints();
    else if (id === "solution") renderSolution();
  }

  function renderSettings() {
    const s = S().settings;
    const radio = (name, value, label, now, fn) => h("label", { class: "ide-opt" }, h("input", { type: "radio", name, value, checked: now === value, onchange: () => fn(value) }), label);
    const check = (label, now, fn) => h("label", { class: "ide-opt" }, h("input", { type: "checkbox", checked: !!now, onchange: (e) => fn(e.target.checked) }), label);
    const keys = [
      ["Shift+Enter", "Run the cell and select the next one"],
      [`${MOD}+Enter`, "Run the cell and stay"],
      ["Alt+Enter", "Run the cell and insert one below"],
      ["Esc / Enter", "Command mode / edit mode"],
      ["A / B", "Insert a cell above / below (command mode)"],
      ["D, D", "Delete the cell"],
      ["M / Y / R", "Markdown / code / raw cell"],
      ["X / C / V", "Cut / copy / paste cells"],
      ["Z", "Undo a cell deletion"],
      ["Shift+M", "Merge cells"],
      [`${MOD}+Shift+-`, "Split the cell at the cursor"],
      ["Shift+L", "Line numbers"],
      ["0, 0 / I, I", "Restart / interrupt the kernel"],
      ["Tab", "Complete a name, or indent"],
      [`${MOD}+S`, "Save"],
      [`${MOD}+B`, "Show or hide the file browser"],
    ];
    add(
      panelBody,
      h(
        "div",
        { class: "ide-settings" },
        h("h3", null, "Theme"),
        h("div", { class: "ide-opts" }, ["system", "light", "dark"].map((v) => radio("theme", v, v === "system" ? "Match the system" : v === "light" ? "Light" : "Dark", s.theme, (x) => ((s.theme = x), applyTheme(), saveState())))),
        h("h3", null, "Editor"),
        h(
          "label",
          { class: "ide-opt" },
          "Code font size ",
          h(
            "select",
            { onchange: (e) => ((set.font = Number(e.target.value)), paintVars(), saveState()) },
            [11, 12, 13, 14, 15, 16, 18].map((n) => h("option", { value: n, selected: set.font === n }, `${n} px`)),
          ),
        ),
        check("Suggest names as you type (Tab always completes)", set.suggest, (on) => ((set.suggest = on), notebooks().forEach((n) => n.view.setAutocomplete(on)), saveState())),
        check("Line numbers in cells", set.nbLines, (on) => (notebooks().forEach((n) => n.view.setLines(on)), (set.nbLines = on), saveState())),
        check("Save automatically", set.autosave, (on) => ((set.autosave = on), saveState())),
        h("h3", null, "Unit tests"),
        h("div", { class: "ide-opts" }, ["Structured", "In Terminal"].map((v) => radio("fmt", v, v, set.runFormat, (x) => ((set.runFormat = x), (fmtSel.value = x), saveState())))),
        h("h3", null, "Shortcuts"),
        h("table", { class: "ide-keys" }, h("tbody", null, keys.map(([k, d]) => h("tr", null, h("td", null, h("kbd", null, k)), h("td", null, d))))),
      ),
    );
  }

  function renderHints() {
    const list = h("ol", { class: "hints" });
    ex.hints.slice(0, progress.hints).forEach((t) => list.append(h("li", null, t)));
    add(panelBody, h("div", { class: "prose" }, h("p", null, "Three hints, from a nudge to the key step. The real test has none, so read the failing test first."), list));
    if (progress.hints < ex.hints.length) panelBody.append(h("button", { class: "btn", type: "button", onclick: () => (opts.onProgress({ hints: progress.hints + 1 }), renderPanel()) }, icon("hint"), `Show hint ${progress.hints + 1} of ${ex.hints.length}`));
    else panelBody.append(h("p", { class: "muted" }, "That is every hint. The Solution tab has a full reference answer."));
  }

  function renderSolution() {
    if (progress.peeked || progress.solved) {
      add(
        panelBody,
        h("div", { class: "prose" }, h("p", null, progress.solved ? "You solved it. Compare your code with the reference: look for steps it does in fewer lines." : "Read it, close it, then write it again from memory."), ex.notes ? h("p", { html: ex.notes }) : null),
        h("pre", { class: "code" }, h("code", { html: highlight(ex.solution) })),
        h("button", { class: "btn btn-small", type: "button", onclick: () => insertSolution() }, "Paste it into a new cell"),
      );
    } else {
      add(
        panelBody,
        h("div", { class: "prose" }, h("p", null, "The reference solution passes every test. Looking is fine. If you do, come back to this task tomorrow and write it from a blank notebook.")),
        h("button", { class: "btn", type: "button", onclick: () => (opts.onProgress({ peeked: true }), renderPanel()) }, "Show the reference solution"),
      );
    }
  }

  function insertSolution() {
    openNotebook(NOTEBOOK);
    const view = mainNb;
    view.load({ cells: [...view.model().cells, { type: "code", source: ex.solution.trim(), outputs: [] }] });
    toast("Added as the last cell");
  }

  // ==== the Lab ==================================================================================
  // ---- documents in the main area ----
  const docs = []; // { id, title, kind, path, el, view?, close(), dirty }
  let activeDoc = null;
  const tabBar = h("div", { class: "lab-tabs", role: "tablist" });
  const docHost = h("div", { class: "lab-docs" });
  const addTab = h("button", { class: "lab-tab-add", type: "button", title: "New Launcher", "aria-label": "New Launcher", onclick: () => openLauncher() }, icon("plus"));

  function paintTabs() {
    clear(tabBar);
    for (const d of docs) {
      tabBar.append(
        h(
          "div",
          { class: "lab-tab" + (d === activeDoc ? " is-active" : "") + (d.dirty ? " is-dirty" : ""), role: "tab", "aria-selected": String(d === activeDoc), title: d.path || d.title, onmousedown: (e) => e.button === 1 && (e.preventDefault(), closeDoc(d)), onclick: () => activate(d) },
          h("span", { class: "lab-tab-ico ico-k-" + d.kind }, icon(ICON_OF[d.kind] || (d.kind === "launcher" ? "launcher" : "textfile"))),
          h("span", { class: "lab-tab-name" }, d.title),
          h("button", { class: "lab-tab-x", type: "button", title: `Close ${d.title}`, "aria-label": `Close ${d.title}`, onclick: (e) => (e.stopPropagation(), closeDoc(d)) }, icon("x")),
        ),
      );
    }
    tabBar.append(addTab);
    paintStatus();
  }

  function activate(d) {
    activeDoc = d;
    for (const x of docs) x.el.hidden = x !== d;
    paintTabs();
    d.onShow?.();
    browser.mark();
  }

  function addDoc(d) {
    docs.push(d);
    docHost.append(d.el);
    activate(d);
    return d;
  }

  async function closeDoc(d) {
    if (d.dirty && d.kind !== "notebook") {
      const yes = await ask({ title: "Close without saving?", body: h("p", null, `${d.title} has unsaved changes.`), actions: [{ label: "Cancel", value: false, focus: true }, { label: "Discard", value: true, kind: "btn-danger" }] });
      if (!yes) return;
    }
    if (d.kind === "notebook") d.view.save(false);
    d.destroy?.();
    d.el.remove();
    const i = docs.indexOf(d);
    docs.splice(i, 1);
    if (d === mainDoc) mainDoc = null;
    if (activeDoc === d) {
      activeDoc = null;
      if (docs.length) activate(docs[Math.min(i, docs.length - 1)]);
      else paintTabs();
    } else paintTabs();
    browser.mark();
  }

  const notebooks = () => docs.filter((d) => d.kind === "notebook");

  // ---- notebooks ----
  let mainDoc = null;
  function openNotebook(path, content) {
    const open = docs.find((d) => d.path === path);
    if (open) return activate(open);
    const isMain = path === NOTEBOOK;
    const view = notebookView({
      env,
      kid: isMain ? slot : `${slot}::${path}`,
      settings: {
        get nbLines() {
          return set.nbLines;
        },
        set nbLines(v) {
          set.nbLines = v;
        },
        get autosave() {
          return set.autosave;
        },
        get autocomplete() {
          return set.suggest;
        },
      },
      initial: isMain ? (mainNb ? mainNb.model() : initial) : parseNotebook(content, ""),
      onSave: (model) => (isMain ? storeMain(model) : env.write(path, serialize(model)).then(() => browser.refresh(), () => {}) && true),
      onStatus: () => paintStatus(),
      onMode: () => paintStatus(),
      onCursor: (ln, col) => ((cursor = [ln, col]), paintStatus()),
      onExecuted: () => browser.refresh(),
      onInterrupt: () => stopRuntime(),
      onDirty: (dirty) => {
        doc.dirty = dirty;
        paintTabs();
      },
      onActivate: () => activeDoc !== doc && activate(doc),
      onExpand: () => toggleExpand(),
      onMore: (anchor) => openMenu(anchor, kernelMenu()),
      onSettings: () => saveState(),
    });
    const doc = { id: path, title: base(path), kind: "notebook", path, el: h("div", { class: "lab-doc" }, view.el), view, destroy: () => view.destroy(), onShow: () => requestAnimationFrame(() => view.focus()) };
    if (isMain) {
      mainNb = view;
      mainDoc = doc;
    }
    return addDoc(doc);
  }

  // ---- files: CSV, images, and text ----
  async function openFile(path) {
    const open = docs.find((d) => d.path === path);
    if (open) return activate(open);
    const kind = kindOf(path);
    if (kind === "notebook") {
      if (path === NOTEBOOK) return openNotebook(path);
      try {
        const res = await env.read(path);
        return openNotebook(path, res.text);
      } catch (err) {
        return toast(err.message);
      }
    }
    const body = h("div", { class: "lab-file" }, h("p", { class: "lab-loading" }, "Loading"));
    const doc = addDoc({ id: path, title: base(path), kind, path, el: h("div", { class: "lab-doc" }, body) });
    let res;
    try {
      res = await env.read(path);
    } catch (err) {
      clear(body).append(h("p", { class: "lab-loading" }, err.message));
      return;
    }
    clear(body);
    if (kind === "image" && res.image) {
      body.append(h("div", { class: "lab-image" }, h("img", { src: res.image, alt: base(path) })));
      return;
    }
    if (res.binary) {
      body.append(h("p", { class: "lab-loading" }, "This is a binary file, so it can't be shown."));
      return;
    }
    if (kind === "csv") {
      let delim = "";
      const grid = h("div", { class: "lab-grid-wrap", tabIndex: 0 });
      const note = h("span", { class: "lab-csv-note" });
      const draw = () => {
        const t = parseCSV(res.text, 2000, delim);
        clear(grid).append(
          h(
            "table",
            { class: "lab-grid" },
            h("thead", null, h("tr", null, h("th", { class: "lab-grid-n" }, ""), t.header.map((c) => h("th", null, c)))),
            h("tbody", null, t.rows.map((r, i) => h("tr", null, h("td", { class: "lab-grid-n" }, i + 1), r.map((c) => h("td", null, c))))),
          ),
        );
        note.textContent = `${plural(t.total, "row")}` + (t.total > t.rows.length ? `, showing the first ${t.rows.length.toLocaleString("en")}` : "") + (res.truncated ? ` of the first ${bytes(res.text.length)}` : "");
      };
      const sel = h(
        "select",
        { "aria-label": "Delimiter", onchange: (e) => ((delim = e.target.value), draw()) },
        h("option", { value: "" }, "Detect"),
        h("option", { value: "," }, ","),
        h("option", { value: ";" }, ";"),
        h("option", { value: "\t" }, "\\t"),
        h("option", { value: "|" }, "|"),
      );
      add(body, h("div", { class: "lab-csv-bar" }, h("label", null, "Delimiter: ", sel), note), grid);
      draw();
      return;
    }
    const host = h("div", { class: "lab-text-host" });
    body.append(host);
    const saveFile = async () => {
      try {
        await env.write(doc.path, ed.value);
        doc.dirty = false;
        paintTabs();
        browser.refresh();
        toast(`Saved ${base(doc.path)}`);
      } catch (err) {
        toast(err.message);
      }
    };
    const ed = createFileEditor({
      parent: host,
      doc: res.text,
      lang: kind === "python" ? "python" : "text",
      onChange: () => {
        doc.dirty = true;
        paintTabs();
      },
      onSave: saveFile,
      onCursor: (ln, col) => ((cursor = [ln, col]), paintStatus()),
    });
    doc.view = ed;
    doc.saveFile = saveFile;
    doc.destroy = () => ed.destroy();
    doc.onShow = () => ed.focus();
    if (res.truncated) body.prepend(h("p", { class: "lab-loading" }, `This file is large: showing the first ${bytes(res.text.length)}. Saving keeps only that part.`));
  }

  // ---- launcher ----
  function openLauncher() {
    const open = docs.find((d) => d.kind === "launcher");
    if (open) return activate(open);
    const card = (ic, label, fn) => h("button", { class: "lab-card", type: "button", onclick: fn }, h("span", { class: "lab-card-ico" }, icon(ic)), h("span", null, label));
    const el = h(
      "div",
      { class: "lab-doc lab-launcher" },
      h("h3", null, icon("nbfile"), "Notebook"),
      h("div", { class: "lab-cards" }, card("lab", "Python 3 (ipykernel)", () => newFile("notebook"))),
      h("h3", null, icon("term"), "Other"),
      h("div", { class: "lab-cards" }, card("term", "Terminal", () => newTerminal(true)), card("textfile", "Text File", () => newFile("text")), card("md", "Markdown File", () => newFile("markdown")), card("pyfile", "Python File", () => newFile("python"))),
    );
    addDoc({ id: "launcher", title: "Launcher", kind: "launcher", el });
  }

  async function newFile(kind) {
    const ext = { notebook: ".ipynb", text: ".txt", markdown: ".md", python: ".py" }[kind];
    const tree = await env.tree().catch(() => []);
    const have = new Set(tree.map((t) => t.path));
    let name;
    for (let i = 0; ; i++) {
      name = join(browser.cwd, `${kind === "notebook" ? "Untitled" : "untitled"}${i || ""}${ext}`);
      if (!have.has(name)) break;
    }
    const content = kind === "notebook" ? serialize({ cells: [{ type: "code", source: "", outputs: [], count: null }] }) : "";
    await env.write(name, content);
    const launcher = docs.find((d) => d.kind === "launcher");
    if (launcher) closeDoc(launcher);
    await browser.refresh();
    openFile(name);
  }

  // ---- the file browser ----
  const browser = fileBrowser();

  function fileBrowser() {
    let tree = [];
    let cwd = "";
    let sort = { key: "name", dir: 1 };
    let selectedPath = "";
    let filter = "";
    let timer = 0;
    const crumbs = h("div", { class: "lab-crumbs" });
    const filterIn = h("input", { class: "lab-filter", type: "search", placeholder: "Filter files by name", "aria-label": "Filter files by name", hidden: true, oninput: (e) => ((filter = e.target.value.toLowerCase()), paint()) });
    const upload = h("input", { type: "file", multiple: true, hidden: true, onchange: (e) => uploadFiles(e.target.files) });
    const rows = h("div", { class: "lab-fb-rows", role: "listbox", tabIndex: 0, "aria-label": "Files" });
    const head = h("div", { class: "lab-fb-head" });
    const tbtn = (ic, title, fn, cls = "") => h("button", { class: "lab-fb-btn " + cls, type: "button", title, "aria-label": title, onclick: fn }, icon(ic));
    const el = h(
      "div",
      { class: "lab-fb" },
      h(
        "div",
        { class: "lab-fb-bar" },
        h("button", { class: "lab-fb-new", type: "button", title: "New Launcher", "aria-label": "New Launcher", onclick: () => openLauncher() }, icon("plus")),
        tbtn("newfolder", "New Folder", () => newFolder()),
        tbtn("upload", "Upload Files", () => upload.click()),
        tbtn("refresh", "Refresh the File List", () => refresh()),
        tbtn("filter", "Toggle the file filter", () => {
          filterIn.hidden = !filterIn.hidden;
          if (!filterIn.hidden) filterIn.focus();
          else {
            filter = "";
            filterIn.value = "";
            paint();
          }
        }),
        upload,
      ),
      filterIn,
      crumbs,
      head,
      rows,
    );

    function paintHead() {
      const col = (k, label) => h("button", { class: "lab-fb-col lab-fb-col-" + k + (sort.key === k ? " is-sorted" : ""), type: "button", onclick: () => ((sort = { key: k, dir: sort.key === k ? -sort.dir : 1 }), paint()) }, label, sort.key === k ? h("span", { class: "lab-sort" }, sort.dir > 0 ? "▴" : "▾") : null);
      clear(head).append(col("name", "Name"), col("mtime", "Modified"));
    }

    function paint() {
      paintHead();
      clear(crumbs).append(h("button", { class: "lab-crumb", type: "button", title: "/usercode/FILESYSTEM", onclick: () => go("") }, icon("folder")), h("span", null, " / "));
      if (cwd) {
        let acc = "";
        cwd.split("/").forEach((part) => {
          acc = join(acc, part);
          const to = acc;
          crumbs.append(h("button", { class: "lab-crumb", type: "button", onclick: () => go(to) }, part), h("span", null, " / "));
        });
      }
      const here = tree.filter((t) => dirOf(t.path) === cwd && (!filter || base(t.path).toLowerCase().includes(filter)));
      here.sort((a, b) => (a.dir !== b.dir ? (a.dir ? -1 : 1) : sort.key === "mtime" ? (a.mtime - b.mtime) * sort.dir : base(a.path).localeCompare(base(b.path)) * sort.dir));
      clear(rows);
      const open = new Set(notebooks().map((d) => d.path));
      for (const t of here) {
        const kind = kindOf(t.path, t.dir);
        rows.append(
          h(
            "div",
            {
              class: "lab-fb-row" + (t.path === selectedPath ? " is-selected" : ""),
              role: "option",
              "aria-selected": String(t.path === selectedPath),
              "data-path": t.path,
              title: `Name: ${base(t.path)}\nSize: ${t.dir ? "folder" : bytes(t.bytes)}\nPath: /usercode/FILESYSTEM/${t.path}\nModified: ${new Date(t.mtime * 1000).toLocaleString("en-GB")}`,
              onclick: () => ((selectedPath = t.path), paint()),
              ondblclick: () => (t.dir ? go(t.path) : openFile(t.path)),
              oncontextmenu: (e) => {
                e.preventDefault();
                selectedPath = t.path;
                paint();
                openMenu({ x: e.clientX, y: e.clientY }, fileMenu(t));
              },
            },
            h("span", { class: "lab-fb-run" }, open.has(t.path) ? "●" : ""),
            h("span", { class: "lab-fb-ico ico-k-" + kind }, icon(ICON_OF[kind])),
            h("span", { class: "lab-fb-name" }, base(t.path)),
            h("span", { class: "lab-fb-time" }, ago(t.mtime * 1000)),
          ),
        );
      }
      if (!here.length) rows.append(h("p", { class: "lab-fb-empty" }, filter ? "No files match." : "This folder is empty."));
    }

    function go(dir) {
      cwd = dir;
      selectedPath = "";
      paint();
    }

    async function refresh() {
      try {
        tree = await env.tree();
      } catch {
        return;
      }
      if (cwd && !tree.some((t) => t.dir && t.path === cwd)) cwd = "";
      paint();
    }

    async function newFolder() {
      const have = new Set(tree.map((t) => t.path));
      let name;
      for (let i = 0; ; i++) {
        name = join(cwd, `Untitled Folder${i ? " " + i : ""}`);
        if (!have.has(name)) break;
      }
      try {
        await env.fsop("mkdir", name);
        await refresh();
        rename({ path: name, dir: true });
      } catch (err) {
        toast(err.message);
      }
    }

    async function rename(t) {
      const row = rows.querySelector(`[data-path="${CSS.escape(t.path)}"] .lab-fb-name`);
      if (!row) return;
      const input = h("input", { class: "lab-fb-rename", value: base(t.path), "aria-label": "New name" });
      row.replaceChildren(input);
      input.focus();
      input.select();
      let done = false;
      const finish = async (ok) => {
        if (done) return;
        done = true;
        const name = input.value.trim();
        if (ok && name && name !== base(t.path)) {
          if (name.includes("/")) {
            toast("A name can't contain /");
          } else {
            const to = join(dirOf(t.path), name);
            try {
              if (t.path === NOTEBOOK) throw new Error(`${NOTEBOOK} is the notebook the platform saves. Keep its name.`);
              await env.fsop("rename", t.path, to);
              const d = docs.find((x) => x.path === t.path);
              if (d) {
                d.path = d.id = to;
                d.title = base(to);
                paintTabs();
              }
              selectedPath = to;
            } catch (err) {
              toast(err.message);
            }
          }
        }
        refresh();
      };
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") finish(true);
        else if (e.key === "Escape") finish(false);
      });
      input.addEventListener("blur", () => finish(true));
    }

    async function remove(t) {
      if (t.path === NOTEBOOK) return toast(`${NOTEBOOK} is your answer notebook, so it can't be deleted. Clear its cells instead.`);
      const yes = await ask({ title: "Delete", body: h("p", null, `Are you sure you want to permanently delete: ${base(t.path)}?`), actions: [{ label: "Cancel", value: false, focus: true }, { label: "Delete", value: true, kind: "btn-danger" }] });
      if (!yes) return;
      try {
        await env.fsop("rm", t.path);
        const d = docs.find((x) => x.path === t.path);
        if (d) closeDoc(d);
      } catch (err) {
        toast(err.message);
      }
      refresh();
    }

    async function download(t) {
      try {
        const res = await env.read(t.path);
        const blob = res.image ? await (await fetch(res.image)).blob() : new Blob([res.text], { type: "text/plain" });
        const a = h("a", { href: URL.createObjectURL(blob), download: base(t.path) });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } catch (err) {
        toast(err.message);
      }
    }

    async function duplicate(t) {
      const have = new Set(tree.map((x) => x.path));
      const dot = base(t.path).lastIndexOf(".");
      const stem = dot > 0 ? base(t.path).slice(0, dot) : base(t.path);
      const ext = dot > 0 ? base(t.path).slice(dot) : "";
      let name;
      for (let i = 1; ; i++) {
        name = join(dirOf(t.path), `${stem}-Copy${i}${ext}`);
        if (!have.has(name)) break;
      }
      try {
        await env.term(env.root, `cp "${t.path}" "${name}"`);
        refresh();
      } catch (err) {
        toast(err.message);
      }
    }

    function fileMenu(t) {
      return [
        { label: "Open", run: () => (t.dir ? go(t.path) : openFile(t.path)) },
        "-",
        { label: "Rename", shortcut: "F2", run: () => rename(t) },
        { label: "Delete", shortcut: "Del", run: () => remove(t) },
        { label: "Duplicate", enabled: () => !t.dir, run: () => duplicate(t) },
        { label: "Download", enabled: () => !t.dir, run: () => download(t) },
        { label: "Copy Path", run: () => navigator.clipboard?.writeText(t.path).then(() => toast("Path copied"), () => toast(t.path)) },
        "-",
        { label: "New Folder", run: () => newFolder() },
        { label: "New Notebook", run: () => newFile("notebook") },
        { label: "New File", run: () => newFile("text") },
      ];
    }

    async function uploadFiles(files) {
      for (const f of files) {
        const buf = new Uint8Array(await f.arrayBuffer());
        let s = "";
        for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        try {
          await env.writeBytes(join(cwd, f.name), btoa(s));
        } catch (err) {
          toast(err.message);
        }
      }
      upload.value = "";
      refresh();
    }

    rows.addEventListener("keydown", (e) => {
      const here = [...rows.querySelectorAll(".lab-fb-row")].map((r) => r.dataset.path);
      const i = here.indexOf(selectedPath);
      const t = tree.find((x) => x.path === selectedPath);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        selectedPath = here[Math.max(0, Math.min(here.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))] || "";
        paint();
      } else if (e.key === "Enter" && t) t.dir ? go(t.path) : openFile(t.path);
      else if (e.key === "F2" && t) rename(t);
      else if (e.key === "Delete" && t) remove(t);
      else if (e.key === "Backspace" && cwd) go(dirOf(cwd));
    });
    rows.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".lab-fb-row")) return;
      e.preventDefault();
      openMenu({ x: e.clientX, y: e.clientY }, [{ label: "New Folder", run: () => newFolder() }, { label: "New Notebook", run: () => newFile("notebook") }, { label: "New File", run: () => newFile("text") }, { label: "Refresh", run: () => refresh() }]);
    });
    // Modified times move on, and the terminal may change files: look again every few seconds
    timer = setInterval(() => document.visibilityState === "visible" && refresh(), 8000);
    cleanups.push(() => clearInterval(timer));
    paint();
    return {
      el,
      refresh,
      mark: () => paint(),
      get cwd() {
        return cwd;
      },
      get count() {
        return tree.length;
      },
    };
  }

  // ---- other sidebars: running sessions, contents, collaboration, extensions ----
  function sideRunning() {
    const terms = consoleTabs.filter((t) => t.kind === "terminal");
    return h(
      "div",
      { class: "lab-side-panel" },
      h("h3", null, "Open Tabs"),
      h("ul", null, docs.map((d) => h("li", null, h("button", { type: "button", class: "link-btn", onclick: () => activate(d) }, d.title)))),
      h("h3", null, "Kernels"),
      h("ul", null, notebooks().map((d) => h("li", null, `${d.title}: Python 3 (ipykernel), ${d.view.state}`, " ", h("button", { type: "button", class: "link-btn", onclick: () => d.view.cmd.shutdown() }, "Shut Down")))),
      h("h3", null, "Terminals"),
      h("ul", null, terms.map((t) => h("li", null, t.title, " ", h("button", { type: "button", class: "link-btn", onclick: () => closeConsoleTab(t) }, "Shut Down")))),
    );
  }

  function sideToc() {
    const d = activeDoc?.kind === "notebook" ? activeDoc : null;
    const heads = d ? d.view.model().cells.filter((c) => c.type === "markdown").flatMap((c) => c.source.split("\n").filter((l) => /^#{1,6}\s/.test(l))) : [];
    return h("div", { class: "lab-side-panel" }, h("h3", null, "Table of Contents"), heads.length ? h("ul", { class: "lab-toc" }, heads.map((l) => h("li", { vars: { "--lvl": l.indexOf(" ") } }, l.replace(/^#+\s*/, "")))) : h("p", { class: "muted" }, d ? "Add Markdown headings to this notebook and they appear here." : "Open a notebook to see its headings."));
  }

  const sides = {
    files: { icon: "folder", title: "File Browser", body: () => browser.el },
    running: { icon: "running", title: "Running Terminals and Kernels", body: sideRunning },
    users: { icon: "users", title: "Collaboration", body: () => h("div", { class: "lab-side-panel" }, h("h3", null, "Collaborators"), h("p", { class: "muted" }, "Only you are in this session.")) },
    toc: { icon: "toc", title: "Table of Contents", body: sideToc },
    ext: { icon: "puzzle", title: "Extension Manager", body: () => h("div", { class: "lab-side-panel" }, h("h3", null, "Extensions"), h("p", { class: "muted" }, "No extensions are installed, and none can be added here.")) },
  };
  let sideNow = "files";
  const sideHost = h("div", { class: "lab-side" });
  const activity = h("div", { class: "lab-activity", role: "tablist", "aria-orientation": "vertical" });
  const actBtns = {};
  for (const [id, s] of Object.entries(sides)) {
    actBtns[id] = h("button", { class: "lab-act", type: "button", title: s.title, "aria-label": s.title, onclick: () => toggleSide(id) }, icon(s.icon));
    activity.append(actBtns[id]);
  }
  function toggleSide(id, force) {
    const open = force ?? (lab.classList.contains("is-side-closed") || sideNow !== id);
    sideNow = id;
    // a phone's choice is not saved, so the desktop layout stays as you left it
    if (window.innerWidth >= 760) set.sideOpen = open;
    lab.classList.toggle("is-side-closed", !open);
    for (const [k, b] of Object.entries(actBtns)) b.classList.toggle("is-active", open && k === id);
    if (open) clear(sideHost).append(sides[id].body());
    saveState();
  }

  const rightPanel = h("div", { class: "lab-right-panel", hidden: true });
  let rightNow = "";
  const rightBtn = (id, ic, title, body) =>
    h(
      "button",
      {
        class: "lab-act",
        type: "button",
        title,
        "aria-label": title,
        onclick: (e) => {
          const open = rightNow !== id;
          rightNow = open ? id : "";
          rightPanel.hidden = !open;
          [...e.currentTarget.parentElement.children].forEach((b) => b.classList.toggle("is-active", b === e.currentTarget && open));
          if (open) clear(rightPanel).append(h("div", { class: "lab-side-panel" }, h("h3", null, title), h("p", { class: "muted" }, body)));
        },
      },
      icon(ic),
    );
  const rightBar = h("div", { class: "lab-activity lab-activity-right" }, rightBtn("props", "props", "Property Inspector", "No properties to inspect."), rightBtn("debug", "bug", "Debugger", "The debugger is not available in this practice room. Use print(), or the Python prompt in a terminal."));

  // ---- menus ----
  let menuEl = null;
  function closeMenu() {
    menuEl?.remove();
    menuEl = null;
    menubar.querySelectorAll(".lab-menu-btn").forEach((b) => b.classList.remove("is-open"));
  }
  function openMenu(anchor, items, btn) {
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
  const onDocDown = (e) => {
    if (menuEl && !menuEl.contains(e.target) && !e.target.closest(".lab-menu-btn")) closeMenu();
  };
  document.addEventListener("mousedown", onDocDown, true);
  cleanups.push(() => document.removeEventListener("mousedown", onDocDown, true), () => closeMenu());

  const nbOn = () => activeDoc?.kind === "notebook";
  const nbCmd = (name) => () => nbOn() && activeDoc.view.cmd[name]();
  const nbItem = (label, name, shortcut) => ({ label, shortcut, enabled: nbOn, run: nbCmd(name) });
  function kernelMenu() {
    return [nbItem("Interrupt Kernel", "interrupt", "I, I"), nbItem("Restart Kernel…", "restart", "0, 0"), nbItem("Restart Kernel and Clear Outputs of All Cells…", "restartClear"), nbItem("Restart Kernel and Run All Cells…", "restartRunAll"), "-", nbItem("Shut Down Kernel", "shutdown")];
  }
  const MENUS = {
    File: () => [
      { label: "New Launcher", shortcut: `${MOD}+Shift+L`, run: openLauncher },
      { label: "New Notebook", run: () => newFile("notebook") },
      { label: "New Terminal", run: () => newTerminal(true) },
      { label: "New Text File", run: () => newFile("text") },
      { label: "New Python File", run: () => newFile("python") },
      { label: "New Markdown File", run: () => newFile("markdown") },
      "-",
      { label: "Save", shortcut: `${MOD}+S`, enabled: () => !!activeDoc && ["notebook", "text", "python", "markdown"].includes(activeDoc.kind), run: () => saveActive() },
      { label: "Save All", run: () => saveAll(true) },
      "-",
      { label: "Close Tab", shortcut: "Alt+W", enabled: () => !!activeDoc, run: () => closeDoc(activeDoc) },
      { label: "Close All Tabs", enabled: () => docs.length > 0, run: () => [...docs].forEach((d) => closeDoc(d)) },
      "-",
      { label: "Download", enabled: () => !!activeDoc?.path, run: () => downloadActive() },
    ],
    Edit: () => [
      nbItem("Undo Cell Operation", "undo", "Z"),
      "-",
      nbItem("Cut Cell", "cut", "X"),
      nbItem("Copy Cell", "copy", "C"),
      nbItem("Paste Cell Below", "pasteBelow", "V"),
      nbItem("Paste Cell Above", "pasteAbove", "Shift+V"),
      nbItem("Delete Cell", "remove", "D, D"),
      "-",
      nbItem("Select All Cells", "selectAll", `${MOD}+A`),
      nbItem("Move Cell Up", "moveUp"),
      nbItem("Move Cell Down", "moveDown"),
      nbItem("Split Cell", "split", `${MOD}+Shift+-`),
      nbItem("Merge Selected Cells", "merge", "Shift+M"),
      "-",
      nbItem("Clear Cell Output", "clearCell"),
      nbItem("Clear Outputs of All Cells", "clearAll"),
    ],
    View: () => [
      { label: "Show Left Sidebar", shortcut: `${MOD}+B`, checked: () => !lab.classList.contains("is-side-closed"), run: () => toggleSide(sideNow) },
      { label: "Show Status Bar", checked: () => set.statusBar, run: () => ((set.statusBar = !set.statusBar), paintVars(), saveState()) },
      { label: "Simple Interface", shortcut: `${MOD}+Shift+D`, checked: () => set.simple, run: () => toggleSimple() },
      { label: "Expand the Editor", checked: () => root.classList.contains("is-expanded"), run: () => toggleExpand() },
      "-",
      { label: "Show Line Numbers", shortcut: "Shift+L", checked: () => set.nbLines, enabled: nbOn, run: nbCmd("lines") },
      nbItem("Collapse Selected Code", "collapseIn"),
      nbItem("Collapse Selected Outputs", "collapseOut"),
      nbItem("Expand All Code and Outputs", "expandAll"),
    ],
    Run: () => [
      nbItem("Run Selected Cell", "runSelected", "Shift+Enter"),
      nbItem("Run Selected Cell and Insert Below", "runInsert", "Alt+Enter"),
      nbItem("Run Selected Cell and Do not Advance", "runInPlace", `${MOD}+Enter`),
      "-",
      nbItem("Run All Above Selected Cell", "runAbove"),
      nbItem("Run Selected Cell and All Below", "runBelow"),
      nbItem("Run All Cells", "runAll"),
      nbItem("Restart Kernel and Run All Cells…", "restartRunAll"),
      "-",
      { label: "Run Unit Tests", run: () => runTests() },
    ],
    Kernel: kernelMenu,
    Tabs: () => [
      { label: "Activate Next Tab", shortcut: `${MOD}+Shift+]`, enabled: () => docs.length > 1, run: () => cycle(1) },
      { label: "Activate Previous Tab", shortcut: `${MOD}+Shift+[`, enabled: () => docs.length > 1, run: () => cycle(-1) },
      ...(docs.length ? ["-"] : []),
      ...docs.map((d) => ({ label: d.title, checked: () => d === activeDoc, run: () => activate(d) })),
    ],
    Settings: () => [
      { label: "Theme: Light", checked: () => document.documentElement.dataset.theme === "light", run: () => ((S().settings.theme = "light"), applyTheme(), saveState()) },
      { label: "Theme: Dark", checked: () => document.documentElement.dataset.theme === "dark", run: () => ((S().settings.theme = "dark"), applyTheme(), saveState()) },
      "-",
      { label: "Autosave Documents", checked: () => set.autosave, run: () => ((set.autosave = !set.autosave), saveState()) },
      { label: "Suggest Names While Typing", checked: () => !!set.suggest, run: () => ((set.suggest = !set.suggest), notebooks().forEach((n) => n.view.setAutocomplete(set.suggest)), saveState()) },
      { label: "Increase Code Font Size", run: () => ((set.font = Math.min(18, set.font + 1)), paintVars(), saveState()) },
      { label: "Decrease Code Font Size", run: () => ((set.font = Math.max(11, set.font - 1)), paintVars(), saveState()) },
      "-",
      { label: "Open the Settings Panel", run: () => openPanel("settings") },
    ],
    Help: () => [
      { label: "Show Keyboard Shortcuts", run: () => openPanel("settings") },
      { label: "How This Workspace Works", run: () => showHelp() },
      { label: "Reset the Layout", run: () => resetLayout() },
    ],
  };
  const menubar = h("div", { class: "lab-menubar", role: "menubar" }, h("span", { class: "lab-logo", title: "JupyterLab" }, icon("lab")));
  for (const name of Object.keys(MENUS)) {
    const b = h("button", { class: "lab-menu-btn", type: "button", role: "menuitem", "aria-haspopup": "true", onclick: (e) => (menuEl && b.classList.contains("is-open") ? closeMenu() : openMenu(e.currentTarget, MENUS[name](), b)), onmouseenter: () => menuEl && !b.classList.contains("is-open") && menubar.querySelector(".is-open") && openMenu(b, MENUS[name](), b) }, name);
    menubar.append(b);
  }
  menubar.append(h("span", { class: "lab-spacer" }), h("button", { class: "lab-act lab-share", type: "button", title: "Share", "aria-label": "Share", onclick: () => toast("Sharing is off in a test session.") }, icon("external")), h("span", { class: "lab-avatar", title: "You" }, "AC"));

  function cycle(dir) {
    const i = docs.indexOf(activeDoc);
    activate(docs[(i + dir + docs.length) % docs.length]);
  }

  function saveActive() {
    if (activeDoc?.kind === "notebook") activeDoc.view.save(true);
    else activeDoc?.saveFile?.();
  }

  function saveAll(say) {
    for (const d of notebooks()) d.view.save(false);
    if (say) toast("Saved");
  }

  async function downloadActive() {
    const d = activeDoc;
    if (!d?.path) return;
    if (d.kind === "notebook") d.view.save(false);
    const text = d.kind === "notebook" ? serialize(d.view.model()) : d.view?.value;
    if (text != null) {
      const a = h("a", { href: URL.createObjectURL(new Blob([text], { type: "text/plain" })), download: base(d.path) });
      document.body.append(a);
      a.click();
      a.remove();
    }
  }

  // ---- status bar ----
  let cursor = [1, 1];
  const simpleSw = h("button", { class: "lab-switch", type: "button", role: "switch", "aria-checked": "false", title: "Simple Interface", onclick: () => toggleSimple() }, h("span", { class: "lab-switch-track" }, h("span", { class: "lab-switch-thumb" })));
  const sTerms = h("button", { class: "lab-stat-btn", type: "button", title: "Running terminals", onclick: () => toggleSide("running", true) });
  const sKernels = h("button", { class: "lab-stat-btn", type: "button", title: "Running kernels", onclick: () => toggleSide("running", true) });
  const sKernel = h("span", { class: "lab-stat-kernel" });
  const sMode = h("span", { class: "lab-stat" });
  const sPos = h("span", { class: "lab-stat" });
  const sFile = h("span", { class: "lab-stat lab-stat-file" });
  const status = h(
    "div",
    { class: "lab-status" },
    h("span", { class: "lab-stat" }, "Simple", simpleSw),
    sTerms,
    sKernels,
    sKernel,
    h("span", { class: "lab-stat lab-stat-ico", title: "Last checkpoint" }, icon("history")),
    sMode,
    h("span", { class: "lab-stat lab-stat-ico", title: "Notebook trusted" }, icon("shield")),
    h("span", { class: "lab-spacer" }),
    sPos,
    sFile,
    h("button", { class: "lab-stat-btn", type: "button", title: "Notifications", onclick: () => toast("No notifications") }, "0", icon("bell")),
  );

  function paintStatus() {
    if (!alive) return;
    const nb = activeDoc?.kind === "notebook" ? activeDoc.view : null;
    const terms = consoleTabs.filter((t) => t.kind === "terminal").length;
    sTerms.replaceChildren(String(terms), icon("term"));
    sKernels.replaceChildren(String(notebooks().length), icon("gear"));
    const kstate = !nb ? "" : rt.state === "error" ? "Disconnected" : rt.state !== "ready" && rt.state !== "pandas" ? "Starting" : { idle: "Idle", busy: "Busy", restarting: "Restarting", dead: "No Kernel" }[nb.state] || "Idle";
    sKernel.textContent = nb ? `Python 3 (ipykernel) | ${kstate}` : "";
    sKernel.title = rt.state !== "ready" ? rt.text || "" : "";
    sMode.textContent = nb ? `Mode: ${nb.mode === "edit" ? "Edit" : "Command"}` : "";
    sPos.textContent = activeDoc && activeDoc.kind !== "launcher" && activeDoc.kind !== "csv" && activeDoc.kind !== "image" ? `Ln ${cursor[0]}, Col ${cursor[1]}` : "";
    sFile.textContent = activeDoc?.path || activeDoc?.title || "";
    simpleSw.setAttribute("aria-checked", String(!!set.simple));
  }
  cleanups.push(onRuntime(() => paintStatus()));

  function toggleSimple() {
    set.simple = !set.simple;
    lab.classList.toggle("is-simple", set.simple);
    paintStatus();
    saveState();
  }

  // ---- the preview bar and the Lab frame ----
  const sideSplit = h("div", { class: "lab-split", role: "separator", "aria-orientation": "vertical", "aria-label": "Resize the file browser", tabIndex: 0 });
  const lab = h(
    "div",
    { class: "jlab" + (set.simple ? " is-simple" : "") },
    menubar,
    h("div", { class: "lab-body" }, activity, sideHost, sideSplit, h("div", { class: "lab-dock" }, h("div", { class: "lab-tabbar" }, tabBar), docHost), rightPanel, rightBar),
    status,
  );
  const preview = h(
    "div",
    { class: "ide-preview" },
    h("button", { class: "ide-icon-btn", type: "button", title: "Reload the notebook interface", "aria-label": "Reload the notebook interface", onclick: () => reloadLab() }, icon("refresh")),
    h("div", { class: "ide-url", title: "The notebook server for this question" }, "http://localhost:8888/lab/tree/" + NOTEBOOK),
    h("button", { class: "ide-icon-btn", type: "button", title: "Expand the editor", "aria-label": "Expand the editor", onclick: () => toggleExpand() }, icon("external")),
  );

  function reloadLab() {
    browser.refresh();
    for (const d of docs) if (d.kind === "notebook") d.view.save(false);
    lab.classList.add("is-reloading");
    setTimeout(() => lab.classList.remove("is-reloading"), 300);
  }

  function toggleExpand(on) {
    const now = on ?? !root.classList.contains("is-expanded");
    root.classList.toggle("is-expanded", now);
  }

  // ==== bottom: Unit Tests, Results, Terminals ===================================================
  const consoleTabs = []; // { id, title, kind: "tests" | "results" | "terminal", el, term? }
  let activeCon = null;
  const conTabBar = h("div", { class: "ide-con-tabs", role: "tablist" });
  const conBody = h("div", { class: "ide-con-body" });
  const fmtSel = h(
    "select",
    { class: "ide-fmt", "aria-label": "How Run Tests shows the results", title: "Structured shows each test and its error. In Terminal shows the raw output.", onchange: (e) => ((set.runFormat = e.target.value), saveState()) },
    h("option", { value: "Structured" }, "Structured"),
    h("option", { value: "In Terminal" }, "In Terminal"),
  );
  fmtSel.value = set.runFormat;
  const runTestsBtn = h("button", { class: "ide-btn ide-btn-blue", type: "button", onclick: () => runTests() }, icon("play"), "Run Tests");
  const testsEl = h("div", { class: "ide-tests" });
  const resultsEl = h("div", { class: "ide-tests" });
  const conHandle = h("div", { class: "ide-split-y", role: "separator", "aria-orientation": "horizontal", "aria-label": "Resize the test panel. Double-click to collapse it.", tabIndex: 0 }, h("span", { class: "ide-pill" }));
  const consoleEl = h("section", { class: "ide-console" }, h("div", { class: "ide-con-bar" }, conTabBar, h("span", { class: "ide-con-end" }, fmtSel, runTestsBtn)), conBody);

  function paintConTabs() {
    clear(conTabBar);
    for (const t of consoleTabs) {
      conTabBar.append(
        h(
          "div",
          { class: "ide-con-tab" + (t === activeCon ? " is-active" : ""), role: "tab", "aria-selected": String(t === activeCon), onclick: () => showCon(t), ondblclick: () => !set.consoleOpen && toggleConsole(true) },
          t.title,
          t.kind === "terminal" ? h("button", { class: "ide-con-x", type: "button", title: `Close ${t.title}`, "aria-label": `Close ${t.title}`, onclick: (e) => (e.stopPropagation(), closeConsoleTab(t)) }, icon("x")) : null,
        ),
      );
    }
    conTabBar.append(h("button", { class: "ide-con-add", type: "button", title: "New Terminal", "aria-label": "New Terminal", onclick: () => newTerminal(true) }, icon("plus")));
    paintStatus();
  }

  function showCon(t) {
    activeCon = t;
    for (const x of consoleTabs) x.el.hidden = x !== t;
    if (!set.consoleOpen) toggleConsole(true);
    paintConTabs();
    if (t.kind === "terminal") requestAnimationFrame(() => t.term.focus());
    if (root.dataset.pane === "lab" && window.innerWidth < 760) setPane("tests");
  }

  function addConTab(t, at = consoleTabs.length) {
    consoleTabs.splice(at, 0, t);
    conBody.append(t.el);
    t.el.hidden = true;
    return t;
  }

  let termNo = 0;
  function newTerminal(show) {
    const n = ++termNo;
    const t = { id: "term" + n, title: n === 1 ? "Terminal" : `Terminal ${n}`, kind: "terminal" };
    t.term = terminalView({ env, name: t.title, onTests: (term) => runTestsIn(term), onChanged: () => browser.refresh(), onExit: () => closeConsoleTab(t), onBusy: () => {} });
    t.el = h("div", { class: "ide-con-pane" }, t.term.el);
    addConTab(t);
    if (show) showCon(t);
    else paintConTabs();
    return t;
  }

  function closeConsoleTab(t) {
    t.term?.destroy();
    t.el.remove();
    const i = consoleTabs.indexOf(t);
    consoleTabs.splice(i, 1);
    if (activeCon === t) showCon(consoleTabs[Math.max(0, i - 1)]);
    else paintConTabs();
  }

  const testsTab = addConTab({ id: "tests", title: "Unit Tests", kind: "tests", el: h("div", { class: "ide-con-pane" }, testsEl) });
  let resultsTab = null;
  function ensureResults() {
    if (!resultsTab) resultsTab = addConTab({ id: "results", title: "Results", kind: "results", el: h("div", { class: "ide-con-pane" }, resultsEl) }, 1);
    return resultsTab;
  }

  function paintTestsIdle() {
    clear(testsEl).append(h("p", { class: "ut-idle" }, "Run Tests runs the sample tests in ", h("code", null, plan.file), " against the files in the task folder. Submit runs them with the scored tests and records your score."));
  }

  function toggleConsole(open) {
    set.consoleOpen = open ?? !set.consoleOpen;
    root.classList.toggle("is-console-closed", !set.consoleOpen);
    saveState();
  }

  // ---- tests and submit ----
  function setRunning(on) {
    running = on;
    runTestsBtn.disabled = submitBtn.disabled = on;
  }

  async function grade() {
    saveAll(false);
    if (mainNb) await env.write(NOTEBOOK, serialize(mainNb.model(), { trim: true })).catch(() => {});
    const t0 = performance.now();
    const res = await env.grade(ex.grader);
    return { items: res.items || [], notes: res.notes || [], seconds: (performance.now() - t0) / 1000 };
  }

  async function runTests() {
    if (running || !alive) return;
    if (set.runFormat === "In Terminal") {
      let t = activeCon?.kind === "terminal" && !activeCon.term.busy ? activeCon : consoleTabs.find((x) => x.kind === "terminal" && !x.term.busy);
      if (!t) t = newTerminal(false);
      showCon(t);
      return runTestsIn(t.term, true);
    }
    setRunning(true);
    showCon(testsTab);
    clear(testsEl).append(h("p", { class: "ut-idle" }, rt.state === "ready" ? "Running the sample tests" : "Waiting for Python to start, then running the sample tests"));
    try {
      const r = await grade();
      if (!alive) return;
      clear(testsEl).append(structured(plan, r.items, { hints: practice }));
    } catch (err) {
      if (alive) clear(testsEl).append(h("p", { class: "ut-idle is-err" }, err.stopped ? "Python restarted before the tests ran. Run them again." : err.message));
    } finally {
      if (alive) setRunning(false);
    }
  }

  async function runTestsIn(term, echo = false) {
    if (running || !alive) return;
    setRunning(true);
    if (echo) term.begin(`python -m unittest -v ${plan.file}`);
    else term.begin("");
    try {
      const r = await grade();
      if (!alive) return;
      term.print(rawText(plan, r.items, r.seconds));
    } catch (err) {
      term.print(err.stopped ? "Python restarted before the tests ran. Run them again." : err.message, "is-err");
    } finally {
      term.end();
      if (alive) setRunning(false);
    }
  }

  async function submit() {
    if (running || !alive) return;
    setRunning(true);
    const rt0 = ensureResults();
    showCon(rt0);
    clear(resultsEl).append(h("p", { class: "ut-idle" }, rt.state === "ready" ? "Submitting: running every test" : "Waiting for Python to start, then running every test"));
    try {
      const r = await grade();
      if (!alive) return;
      const score = scoreOf(plan, r.items);
      const sub = { items: r.items, notes: r.notes, score, at: Date.now() };
      if (best == null || score.points > best) best = score.points;
      sub.note = best > score.points ? `Your best submission so far scored ${best}/${POINTS}, and it is the one that counts.` : "";
      lastSub = sub;
      clear(resultsEl).append(resultsView(plan, sub, { practice }));
      paintScore();
      opts.onSubmit?.(sub);
    } catch (err) {
      if (alive) clear(resultsEl).append(h("p", { class: "ut-idle is-err" }, err.stopped ? "Python restarted before the tests ran. Submit again." : err.message));
    } finally {
      if (alive) setRunning(false);
    }
  }

  // ==== header and footer ========================================================================
  const hd = opts.header || {};
  const back = hd.back ? (hd.back.href ? h("a", { class: "ide-back", href: hd.back.href }, icon("back"), h("span", null, hd.back.label)) : h("button", { class: "ide-back", type: "button", onclick: hd.back.onClick }, icon("back"), h("span", null, hd.back.label))) : null;
  const header = h(
    "header",
    { class: "ide-head" },
    back,
    h("div", { class: "ide-title" }, h("h1", null, hd.title || ex.title), hd.sub ? h("span", { class: "ide-sub" }, hd.sub) : null),
    hd.center ? h("div", { class: "ide-center" }, hd.center) : null,
    h(
      "div",
      { class: "ide-head-end" },
      h("span", { class: "ide-lang" }, "Python 3 / unittest"),
      ...(hd.extras || []),
      h("button", { class: "ide-icon-btn", type: "button", title: "Reset the question", "aria-label": "Reset the question", onclick: () => resetAll() }, icon("reset")),
      h("button", { class: "ide-icon-btn", type: "button", title: "How this workspace works", "aria-label": "How this workspace works", onclick: () => showHelp() }, icon("help")),
    ),
  );

  const scoreEl = h("span", { class: "ide-score", title: "Your best score on this question" });
  const submitBtn = h("button", { class: "ide-btn ide-btn-blue ide-submit", type: "button", onclick: () => submit() }, icon("submit"), "Submit");
  const footer = h("footer", { class: "ide-foot" }, h("span", { class: "ide-foot-start" }), scoreEl, opts.clock ? h("span", { class: "ide-clock" }, opts.clock) : null, submitBtn, opts.onSkip ? h("button", { class: "ide-btn", type: "button", onclick: () => opts.onSkip() }, "Skip") : null);

  function paintScore() {
    scoreEl.textContent = `${best ?? 0}/${POINTS}`;
  }

  // ---- phone panes ----
  const paneTabs = h("div", { class: "ide-panes", role: "tablist" });
  const PANES = [
    ["task", "Question"],
    ["lab", "Notebook"],
    ["tests", "Tests"],
  ];
  function setPane(id) {
    root.dataset.pane = id;
    clear(paneTabs);
    for (const [k, label] of PANES) paneTabs.append(h("button", { class: "ide-pane-btn", type: "button", role: "tab", "aria-selected": String(k === id), onclick: () => setPane(k) }, label));
    if (id === "task" && !set.panelOpen) openPanel(set.rail);
  }

  // ---- layout ----
  const panelSplit = h("div", { class: "ide-split-x", role: "separator", "aria-orientation": "vertical", "aria-label": "Resize the question panel", tabIndex: 0 });
  const mainEl = h("main", { class: "ide-main" }, preview, lab, conHandle, consoleEl);
  const root = h("div", { class: "ide" }, header, paneTabs, h("div", { class: "ide-body" }, rail, panel, panelSplit, mainEl), footer);

  function paintVars() {
    root.style.setProperty("--panel", set.panel + "%");
    root.style.setProperty("--side", set.side + "px");
    root.style.setProperty("--con", set.consoleH + "%");
    root.style.setProperty("--nb-code-size", set.font + "px");
    lab.classList.toggle("is-nostatus", !set.statusBar);
  }

  function drag(handle, apply, { axis, onDouble } = {}) {
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      root.classList.add("is-dragging", "is-dragging-" + axis);
      const move = (ev) => apply(ev);
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        root.classList.remove("is-dragging", "is-dragging-" + axis);
        saveState();
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
    if (onDouble) handle.addEventListener("dblclick", onDouble);
  }

  drag(
    panelSplit,
    (ev) => {
      const box = root.querySelector(".ide-body").getBoundingClientRect();
      const railW = rail.getBoundingClientRect().width;
      set.panel = Math.round(Math.max(16, Math.min(70, ((ev.clientX - box.left - railW) / (box.width - railW)) * 100)));
      paintVars();
    },
    { axis: "x" },
  );
  drag(
    sideSplit,
    (ev) => {
      const box = sideHost.getBoundingClientRect();
      set.side = Math.round(Math.max(150, Math.min(520, ev.clientX - box.left)));
      paintVars();
    },
    { axis: "x" },
  );
  drag(
    conHandle,
    (ev) => {
      const box = mainEl.getBoundingClientRect();
      const pct = ((box.bottom - ev.clientY) / box.height) * 100;
      if (pct < 8) {
        if (set.consoleOpen) toggleConsole(false);
        return;
      }
      if (!set.consoleOpen) toggleConsole(true);
      set.consoleH = Math.round(Math.max(12, Math.min(80, pct)));
      paintVars();
    },
    { axis: "y", onDouble: () => toggleConsole() },
  );
  const keyResize = (handle, fn) =>
    handle.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -2, ArrowRight: 2, ArrowUp: 2, ArrowDown: -2 }[e.key];
      if (!d) return;
      e.preventDefault();
      fn(d);
      paintVars();
      saveState();
    });
  keyResize(panelSplit, (d) => (set.panel = Math.max(16, Math.min(70, set.panel + d))));
  keyResize(sideSplit, (d) => (set.side = Math.max(150, Math.min(520, set.side + d * 5))));
  keyResize(conHandle, (d) => {
    if (!set.consoleOpen) toggleConsole(true);
    set.consoleH = Math.max(12, Math.min(80, set.consoleH + d));
  });

  // ---- keys that work anywhere in the workspace ----
  const onKey = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (activeDoc?.kind === "notebook") activeDoc.view.save(true);
      else if (!e.target.closest?.(".cm-editor")) saveAll(true);
    } else if (mod && e.key.toLowerCase() === "b" && !e.target.closest?.(".cm-editor")) {
      e.preventDefault();
      toggleSide(sideNow);
    } else if (mod && e.shiftKey && e.key.toLowerCase() === "d") {
      e.preventDefault();
      toggleSimple();
    } else if (mod && e.shiftKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      openLauncher();
    } else if (e.altKey && e.key.toLowerCase() === "w" && activeDoc) {
      e.preventDefault();
      closeDoc(activeDoc);
    } else if (mod && e.shiftKey && (e.key === "]" || e.key === "}")) {
      e.preventDefault();
      if (docs.length > 1) cycle(1);
    } else if (mod && e.shiftKey && (e.key === "[" || e.key === "{")) {
      e.preventDefault();
      if (docs.length > 1) cycle(-1);
    }
  };
  root.addEventListener("keydown", onKey);

  // ---- help, reset ----
  function showHelp() {
    ask({
      title: "How this workspace works",
      wide: true,
      body: h(
        "ol",
        { class: "ide-help" },
        h("li", null, `Write your code in ${NOTEBOOK}, the Jupyter notebook on the right. Make room by collapsing the question panel (the arrows at its top, or its icon on the left), by dragging the borders, or with the expand button above the notebook.`),
        h("li", null, "The Terminal tab under the notebook runs commands in the task folder: ls, head, python, pip, bash main.sh, and more. The + adds another terminal."),
        h("li", null, "Run Tests runs the sample tests. Structured lists each test and why it fails. In Terminal prints the raw unittest output in a terminal."),
        h("li", null, `Submit saves your work and runs every test, sample and scored. Only your highest scoring submission counts, so you can submit as often as you like. Each question is worth ${POINTS} points.`),
      ),
      actions: [{ label: "Got it", value: true, kind: "btn-go", focus: true }],
    });
  }

  async function resetAll(confirm = true) {
    if (confirm) {
      const yes = await ask({
        title: "Reset this question?",
        body: h("p", null, `Your notebook goes back to the starter code, the task folder goes back to its original files, and the kernel restarts.` + (best ? ` Your best score, ${best}/${POINTS}, is kept.` : "")),
        actions: [{ label: "Cancel", value: false, focus: true }, { label: "Reset", value: true, kind: "btn-danger" }],
      });
      if (!yes) return false;
    }
    for (const d of [...docs]) if (d !== mainDoc) await closeDoc(d);
    if (!mainDoc) openNotebook(NOTEBOOK);
    mainNb.load(starterNotebook(ex.starter));
    mainNb.save(false);
    try {
      if (mainNb.busy) stopRuntime();
      await env.reset();
      await env.restart(slot).catch(() => {});
    } catch (err) {
      toast(err.message);
    }
    for (const t of consoleTabs.filter((x) => x.kind === "terminal")) t.term.reset();
    paintTestsIdle();
    browser.refresh();
    toast("The question is back to its starting state");
    return true;
  }

  function resetLayout() {
    Object.assign(set, { panel: 34, panelOpen: true, rail: "desc", side: 230, sideOpen: true, consoleH: 34, consoleOpen: true, simple: false, statusBar: true });
    lab.classList.remove("is-simple");
    root.classList.remove("is-console-closed", "is-panel-closed", "is-expanded");
    toggleSide("files", true);
    openPanel("desc");
    paintVars();
    saveState();
  }

  // ---- start ----
  paintVars();
  paintScore();
  paintTestsIdle();
  if (set.panelOpen) openPanel(set.rail in railBtns ? set.rail : "desc");
  else closePanel();
  // on a phone the file browser covers the notebook, so it starts closed there
  toggleSide("files", window.innerWidth < 760 ? false : set.sideOpen);
  if (!set.consoleOpen) root.classList.add("is-console-closed");
  openNotebook(NOTEBOOK);
  const firstTerm = newTerminal(false);
  showCon(set.runFormat === "In Terminal" ? firstTerm : testsTab);
  if (set.consoleOpen === false) root.classList.add("is-console-closed");
  setPane("lab");
  env.ensure().then(() => alive && browser.refresh(), () => {});
  cleanups.push(env.onFresh(() => alive && browser.refresh()));
  cleanups.push(onRuntime((r) => alive && set.rail === "readme" && set.panelOpen && r.versions && !panelBody.dataset.v && ((panelBody.dataset.v = "1"), renderPanel())));
  const onHide = () => saveAll(false);
  window.addEventListener("pagehide", onHide);
  document.addEventListener("visibilitychange", onHide);
  cleanups.push(() => window.removeEventListener("pagehide", onHide), () => document.removeEventListener("visibilitychange", onHide));

  return {
    el: root,
    get code() {
      return mainNb ? mainNb.model().cells.map((c) => c.source).join("\n\n") : "";
    },
    get lastSubmit() {
      return lastSub;
    },
    flush: () => saveAll(false),
    focus: () => mainNb?.focus(),
    showSolution: () => openPanel("solution"),
    refreshSide: () => ["solution", "hints"].includes(set.rail) && set.panelOpen && renderPanel(),
    reset: (confirm) => resetAll(confirm),
    setBest(points) {
      best = points;
      paintScore();
    },
    destroy() {
      saveAll(false);
      alive = false;
      for (const fn of cleanups) fn();
      for (const d of docs) d.destroy?.();
      for (const t of consoleTabs) t.term?.destroy();
      root.removeEventListener("keydown", onKey);
    },
  };
}

// tests/checks.py: lets the sample tests import. The real checks run in the page, so running the file is redirected.
const CHECKS_PY = `"""Helper for the sample tests. Run Tests and bash main.sh run them for you."""


def check(case, name):
    raise RuntimeError("Use Run Tests, or bash main.sh in a terminal, to run the tests.")
`;
