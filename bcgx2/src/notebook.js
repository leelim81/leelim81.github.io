// A Jupyter notebook: code, Markdown, and raw cells, command and edit modes, the usual shortcuts,
// and a kernel in the Python worker that keeps its names between cells.
import { ask, clear, h, icon, toast } from "./dom.js";
import { createCellEditor, highlight } from "./editor.js";
import { markdown } from "./markdown.js";
import { rt } from "./runtime.js";

// ---- the file format: nbformat 4 ------------------------------------------------------------
let seq = 0;
const newId = () => (++seq).toString(36) + Math.random().toString(36).slice(2, 8);
const KERNELSPEC = { display_name: "Python 3 (ipykernel)", language: "python", name: "python3" };
const text = (v) => (Array.isArray(v) ? v.join("") : v || "");

// A starter is one or more cells, with a "# %%" line between two cells (the marker Jupytext and VS Code use).
// Empty cells in the middle are kept: a starter can leave room for the work before a last cell that saves it.
export const starterCells = (starter) =>
  (starter || "")
    .replace(/\s+$/, "")
    .split(/^# %%[^\n]*$/m)
    .map((c) => c.replace(/^\n+/, "").replace(/\s+$/, ""));

// A starter with no empty cell of its own gets one at the end, to start typing in.
export function starterNotebook(starter) {
  const code = (src) => ({ id: newId(), type: "code", source: src, outputs: [], count: null });
  const cells = starterCells(starter);
  return { cells: [...cells, ...(cells.some((c) => !c) ? [] : [""])].map(code) };
}

// A draft saved before notebooks was one script: it becomes the first cell.
export function parseNotebook(raw, starter) {
  if (raw == null || raw === "") return starterNotebook(starter);
  if (raw.trimStart().startsWith("{")) {
    try {
      const j = JSON.parse(raw);
      if (Array.isArray(j.cells)) {
        const cells = j.cells.map((c) => ({
          id: c.id || newId(),
          type: c.cell_type === "markdown" ? "markdown" : c.cell_type === "raw" ? "raw" : "code",
          source: text(c.source),
          outputs: Array.isArray(c.outputs) ? c.outputs : [],
          count: c.execution_count ?? null,
        }));
        return { cells: cells.length ? cells : starterNotebook(starter).cells };
      }
    } catch {
      // not a notebook after all: treat it as a script
    }
  }
  return starterNotebook(raw);
}

const BIG = 60000;
function trimOutput(o) {
  if (o.output_type === "stream") return { ...o, text: text(o.text).slice(0, BIG) };
  if (o.output_type === "error") return { ...o, traceback: (o.traceback || []).slice(0, 200) };
  const data = { ...o.data };
  for (const k of Object.keys(data)) if (typeof data[k] === "string" && data[k].length > BIG) delete data[k];
  if (!data["text/plain"]) data["text/plain"] = o.data?.["text/plain"]?.slice(0, BIG) || "";
  return { ...o, data };
}

export function serialize(nb, { trim = false } = {}) {
  return JSON.stringify({
    cells: nb.cells.map((c) =>
      c.type === "code"
        ? { cell_type: "code", execution_count: c.count ?? null, id: c.id, metadata: {}, outputs: trim ? c.outputs.map(trimOutput) : c.outputs, source: c.source }
        : { cell_type: c.type, id: c.id, metadata: {}, source: c.source },
    ),
    metadata: { kernelspec: KERNELSPEC, language_info: { name: "python" } },
    nbformat: 4,
    nbformat_minor: 5,
  });
}

// Has the draft changed from the starter? The mock uses this to mark a question as started. A task has more than one
// starter (with and without the reads of its files, and the reads in an earlier layout), and a draft that is still any
// one of them is unchanged.
export function notebookChanged(raw, ...starters) {
  if (raw == null) return false;
  const flat = (cells) => cells.map((c) => c.trim()).filter(Boolean).join("\n");
  const code = flat(parseNotebook(raw, starters[0]).cells.map((c) => c.source));
  return !starters.some((s) => s != null && code === flat(starterCells(s)));
}

// ---- outputs ----------------------------------------------------------------------------------
const OK_TAGS = new Set("table thead tbody tfoot tr th td caption div span p b strong i em br code pre ul ol li h1 h2 h3 h4 h5 h6 small sup sub hr a img".split(" "));
const OK_ATTR = new Set(["colspan", "rowspan", "href", "src", "alt", "title", "class"]);

// HTML from pandas, cleaned: tables and text only, no scripts, no styles, no handlers.
export function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) {
        const tag = child.tagName.toLowerCase();
        if (tag === "script" || tag === "style") {
          child.remove();
          continue;
        }
        if (!OK_TAGS.has(tag)) {
          walk(child);
          child.replaceWith(...child.childNodes);
          continue;
        }
        for (const a of [...child.attributes]) {
          const v = a.value.trim().toLowerCase();
          if (!OK_ATTR.has(a.name) || (a.name === "href" && !/^https?:/.test(v)) || (a.name === "src" && !v.startsWith("data:image/"))) child.removeAttribute(a.name);
        }
        if (tag === "a") Object.assign(child, { target: "_blank", rel: "noopener noreferrer" });
        walk(child);
      }
    }
  };
  const root = doc.body.firstElementChild;
  walk(root);
  return root.innerHTML;
}

function renderData(data) {
  if (data["image/png"]) return h("div", { class: "jp-out-image" }, h("img", { src: "data:image/png;base64," + data["image/png"], alt: data["text/plain"] || "Chart" }));
  if (data["text/html"]) return h("div", { class: "jp-out-html", html: cleanHtml(data["text/html"]) });
  if (data["text/markdown"]) return h("div", { class: "jp-out-md jp-md", html: markdown(data["text/markdown"]) });
  return h("pre", { class: "jp-out-text" }, data["text/plain"] || "");
}

function renderOutput(o) {
  const prompt = o.output_type === "execute_result" ? `[${o.execution_count ?? " "}]:` : "";
  let body;
  if (o.output_type === "stream") body = h("pre", { class: "jp-out-text" + (o.name === "stderr" ? " is-stderr" : "") }, text(o.text));
  else if (o.output_type === "error") {
    const tb = text(Array.isArray(o.traceback) ? o.traceback.join("\n") : o.traceback);
    body = h("pre", { class: "jp-out-text is-error" }, tb);
  } else body = renderData(o.data || {});
  return h("div", { class: "jp-output is-" + o.output_type }, h("div", { class: "jp-out-prompt" }, prompt), h("div", { class: "jp-out-body" }, body));
}

// ---- the view -----------------------------------------------------------------------------------
// opts: env (the task folder), kid (this notebook's kernel), initial ({ cells }), settings, onSave(json),
// onStatus(kernelState), onMode(mode), onCursor(ln, col), onExecuted(), onInterrupt(), onDirty(dirty), onActivate().
// Real-time sync with a notebook window in another tab: onSync(delta) sends changes, applyRemote(delta) takes them.
// remote: { run(ids), kernel(cmd) } makes this a window on a kernel in another tab: it runs nothing itself.
export function notebookView(opts) {
  const { env, kid, settings } = opts;
  const cells = [];
  let active = 0;
  let anchor = 0;
  let mode = "command";
  let count = 0;
  let kgen = rt.gen;
  let state = "idle"; // idle, busy, restarting, dead
  let queue = [];
  let pumping = false;
  let clip = [];
  const undo = [];
  let lastKey = "";
  let lastKeyAt = 0;
  let saveTimer = 0;
  let dirty = false;
  let alive = true;
  let applying = false; // a change from the other window is being applied: don't send it back
  let locked = false; // a window whose workspace tab is gone can't change anything
  const remote = opts.remote || null;
  const sentSig = new Map();
  let sentOrder = "";
  let syncTimer = 0;

  const list = h("div", { class: "jp-cells" });
  const scroller = h("div", { class: "jp-nb-scroll", tabIndex: -1 }, list, h("div", { class: "jp-nb-end", onclick: () => select(cells.length - 1) }));

  // ---- toolbar ----
  const typeSel = h("select", { class: "jp-celltype", "aria-label": "Cell type", onchange: () => setType(typeSel.value) }, h("option", { value: "code" }, "Code"), h("option", { value: "markdown" }, "Markdown"), h("option", { value: "raw" }, "Raw"));
  const kname = h("button", { class: "jp-kname", type: "button", title: "The kernel this notebook runs on", onclick: () => toast("This notebook runs on Python 3 (ipykernel). There is no other kernel to switch to.") }, "Python 3 (ipykernel)");
  const kdot = h("span", { class: "jp-kdot", role: "img", "aria-label": "Kernel idle" });
  const tb = (name, title, fn, cls = "") => h("button", { class: "jp-tbtn " + cls, type: "button", title, "aria-label": title, onmousedown: (e) => e.preventDefault(), onclick: fn }, icon(name));
  const toolbar = h(
    "div",
    { class: "jp-nb-toolbar", role: "toolbar", "aria-label": "Notebook actions" },
    tb("save", "Save and create checkpoint (Ctrl+S)", () => save(true)),
    tb("plus", "Insert a cell below (B)", () => insert(active + 1, "code", "", true)),
    tb("cut", "Cut the selected cells (X)", () => cut()),
    tb("copy", "Copy the selected cells (C)", () => copy()),
    tb("paste", "Paste cells from the clipboard (V)", () => paste(1)),
    tb("play", "Run this cell and advance (Shift+Enter)", () => runSelected("advance")),
    tb("stop", "Interrupt the kernel (I, I)", () => interrupt()),
    tb("refresh", "Restart the kernel (0, 0)", () => restart()),
    tb("ffwd", "Restart the kernel and run all cells", () => restart({ runAll: true })),
    typeSel,
    h("span", { class: "jp-spacer" }),
    h("button", { class: "jp-tbtn jp-tlabel", type: "button", title: "Open this notebook on its own: hides the other panels", onclick: () => opts.onExpand?.() }, "Notebook", icon("external")),
    tb("bug", "Enable the debugger", () => toast("The debugger is not available in this practice room. Use print() or the Terminal.")),
    kname,
    kdot,
    tb("more", "More actions", (e) => opts.onMore?.(e.currentTarget)),
  );
  const el = h("div", { class: "jp-notebook", "data-mode": "command" }, toolbar, scroller);

  // ---- cells ----
  function makeCell(c) {
    const cell = { id: c.id || newId(), type: c.type, outputs: c.outputs || [], count: c.count ?? null, queued: false, rendered: c.type === "markdown" && !!c.source, collapsedIn: false, collapsedOut: false };
    const prompt = h("div", { class: "jp-prompt" });
    const host = h("div", { class: "jp-editor" });
    const md = h("div", { class: "jp-md jp-md-cell", ondblclick: () => editMarkdown(cell) });
    const outArea = h("div", { class: "jp-out-area", role: "log" });
    const inCollapse = h("div", { class: "jp-collapser jp-in-collapser", title: "Click to collapse the input", onclick: (e) => (e.stopPropagation(), toggleIn(cell)) });
    const outCollapse = h("div", { class: "jp-collapser jp-out-collapser", title: "Click to collapse the output", onclick: (e) => (e.stopPropagation(), toggleOut(cell)) });
    const inStub = h("div", { class: "jp-stub", onclick: () => toggleIn(cell) }, "…");
    const outStub = h("div", { class: "jp-stub", onclick: () => toggleOut(cell) }, "…");
    const ctb = h(
      "div",
      { class: "jp-cell-toolbar" },
      tb("dup", "Duplicate this cell", () => duplicate(cell)),
      tb("up", "Move this cell up", () => move(cell, -1)),
      tb("down", "Move this cell down", () => move(cell, 1)),
      tb("addAbove", "Insert a cell above", () => insert(cells.indexOf(cell), "code", "", true)),
      tb("addBelow", "Insert a cell below", () => insert(cells.indexOf(cell) + 1, "code", "", true)),
      tb("trash", "Delete this cell", () => remove([cell])),
    );
    cell.el = h(
      "div",
      { class: "jp-cell is-" + c.type, "data-id": cell.id },
      ctb,
      h("div", { class: "jp-input" }, inCollapse, prompt, h("div", { class: "jp-input-body" }, host, md, inStub)),
      h("div", { class: "jp-outputs" }, outCollapse, h("div", { class: "jp-outputs-body" }, outArea, outStub)),
    );
    Object.assign(cell, { prompt, host, md, outArea, inStub, outStub });
    cell.editor = createCellEditor({
      parent: host,
      doc: c.source || "",
      lang: c.type === "code" ? "python" : "text",
      lineNumbers: !!settings.nbLines,
      autocomplete: !!settings.autocomplete,
      complete: env ? (before) => env.complete(kid, before) : null,
      label: `Cell ${cells.length + 1}, ${c.type}`,
      onChange: () => (applying ? changed({ quiet: true }) : changed()),
      onFocus: () => {
        const i = cells.indexOf(cell);
        if (i >= 0 && (i !== active || mode !== "edit")) {
          active = anchor = i;
          setMode("edit");
          paintSelection();
        } else if (mode !== "edit") setMode("edit");
      },
      onCursor: (ln, col) => cells[active] === cell && opts.onCursor?.(ln, col),
      keys: {
        run: () => (runSelected("advance"), true),
        runInPlace: () => (runSelected("stay"), true),
        runInsert: () => (runSelected("insert"), true),
        escape: () => (commandMode(), true),
        save: () => (save(true), true),
        split: () => (split(cell), true),
        up: () => {
          const i = cells.indexOf(cell);
          if (i <= 0) return false;
          editCell(i - 1, "end");
          return true;
        },
        down: () => {
          const i = cells.indexOf(cell);
          if (i >= cells.length - 1) return false;
          editCell(i + 1, "start");
          return true;
        },
      },
    });
    cell.el.addEventListener("mousedown", (e) => {
      if (e.target.closest(".jp-cell-toolbar, .jp-collapser")) return;
      const i = cells.indexOf(cell);
      if (e.shiftKey && i >= 0) {
        active = i;
        paintSelection();
        e.preventDefault();
        scroller.focus({ preventScroll: true });
        return;
      }
      if (!host.contains(e.target)) {
        active = anchor = i;
        if (mode === "edit") commandMode(false);
        paintSelection();
        if (!e.target.closest(".jp-out-area, .jp-md")) {
          e.preventDefault();
          scroller.focus({ preventScroll: true });
        }
      }
    });
    cell.el.addEventListener("click", (e) => {
      if (host.contains(e.target) || e.target.closest(".jp-cell-toolbar, .jp-collapser, a")) return;
      if (!window.getSelection()?.toString()) scroller.focus({ preventScroll: true });
    });
    paintCell(cell);
    renderOutputs(cell);
    return cell;
  }

  function paintCell(cell) {
    notify();
    cell.el.className = `jp-cell is-${cell.type}` + (cell.rendered ? " is-rendered" : "") + (cell.collapsedIn ? " is-in-collapsed" : "") + (cell.collapsedOut ? " is-out-collapsed" : "") + (cell.type === "code" && cell.outputs.length ? " has-output" : "");
    cell.prompt.textContent = cell.type === "code" ? (cell.queued ? "[*]:" : `[${cell.count ?? " "}]:`) : "";
    cell.host.hidden = cell.type === "markdown" && cell.rendered;
    cell.md.hidden = !(cell.type === "markdown" && cell.rendered);
    if (cell.type === "markdown" && cell.rendered) cell.md.innerHTML = cell.editor.value.trim() ? markdown(cell.editor.value) : '<p class="jp-md-empty">Type Markdown and LaTeX: α²</p>';
    paintSelection();
  }

  function renderOutputs(cell) {
    clear(cell.outArea);
    if (cell.type !== "code") return;
    // a stream that comes in pieces shows as one block, as in Jupyter
    const merged = [];
    for (const o of cell.outputs) {
      const prev = merged.at(-1);
      if (o.output_type === "stream" && prev?.output_type === "stream" && prev.name === o.name) prev.text = text(prev.text) + text(o.text);
      else merged.push(o.output_type === "stream" ? { ...o, text: text(o.text) } : o);
    }
    cell.outputs = merged;
    for (const o of merged) cell.outArea.append(renderOutput(o));
    cell.el.classList.toggle("has-output", merged.length > 0);
  }

  function addOutput(cell, o) {
    notify();
    const prev = cell.outputs.at(-1);
    if (o.output_type === "stream" && prev?.output_type === "stream" && prev.name === o.name) {
      prev.text = text(prev.text) + o.text;
      const pre = cell.outArea.lastElementChild?.querySelector("pre");
      if (pre) pre.textContent = prev.text;
    } else {
      cell.outputs.push(o);
      cell.outArea.append(renderOutput(o));
    }
    cell.el.classList.add("has-output");
  }

  function paintSelection() {
    const lo = Math.min(active, anchor);
    const hi = Math.max(active, anchor);
    cells.forEach((c, i) => {
      c.el.classList.toggle("is-active", i === active);
      c.el.classList.toggle("is-selected", i >= lo && i <= hi && lo !== hi);
      c.el.classList.toggle("is-editing", i === active && mode === "edit");
    });
    const cur = cells[active];
    if (cur) typeSel.value = cur.type;
  }

  function selected() {
    const lo = Math.min(active, anchor);
    const hi = Math.max(active, anchor);
    return cells.slice(lo, hi + 1);
  }

  function setMode(m) {
    mode = m;
    el.dataset.mode = m;
    paintSelection();
    opts.onMode?.(m);
  }

  function commandMode(focus = true) {
    const cur = cells[active];
    if (cur?.type === "markdown" && !cur.rendered && mode === "edit") {
      // Escape leaves a Markdown cell as it is; running it renders it
    }
    setMode("command");
    cur?.editor.blur();
    if (focus) scroller.focus({ preventScroll: true });
  }

  function editCell(i, where) {
    if (i < 0 || i >= cells.length) return;
    active = anchor = i;
    const c = cells[i];
    if (c.type === "markdown" && c.rendered) {
      c.rendered = false;
      paintCell(c);
    }
    if (c.collapsedIn) toggleIn(c);
    setMode("edit");
    c.editor.focus(where);
    reveal(c);
  }

  function editMarkdown(cell) {
    editCell(cells.indexOf(cell), "end");
  }

  function select(i, extend = false) {
    if (!cells.length) return;
    i = Math.max(0, Math.min(cells.length - 1, i));
    active = i;
    if (!extend) anchor = i;
    if (mode === "edit") commandMode();
    paintSelection();
    reveal(cells[i]);
    opts.onCursor?.(1, 1);
  }

  function reveal(cell) {
    const box = scroller.getBoundingClientRect();
    const r = cell.el.getBoundingClientRect();
    if (r.top < box.top + 4) scroller.scrollTop += r.top - box.top - 8;
    else if (r.top > box.bottom - 40) scroller.scrollTop += Math.min(r.top - box.top - 40, r.bottom - box.bottom + 16);
  }

  // ---- structure ----
  function insert(i, type, source = "", edit = false) {
    const c = makeCell({ type, source, outputs: [] });
    if (type === "markdown") c.rendered = false;
    i = Math.max(0, Math.min(cells.length, i));
    cells.splice(i, 0, c);
    list.insertBefore(c.el, list.children[i] || null);
    paintCell(c);
    active = anchor = i;
    changed();
    if (edit) editCell(i, "start");
    else select(i);
    return c;
  }

  function remove(list_) {
    const targets = list_ || selected();
    if (!targets.length) return;
    const first = cells.indexOf(targets[0]);
    undo.push({ at: first, cells: targets.map(snapshot) });
    for (const c of targets) {
      c.editor.destroy();
      c.el.remove();
      cells.splice(cells.indexOf(c), 1);
    }
    if (!cells.length) insert(0, "code");
    select(Math.min(first, cells.length - 1));
    changed();
  }

  function snapshot(c) {
    return { type: c.type, source: c.editor.value, outputs: JSON.parse(JSON.stringify(c.outputs)), count: c.count };
  }

  function restoreAt(i, snaps) {
    snaps.forEach((s, k) => {
      const c = makeCell(s);
      cells.splice(i + k, 0, c);
      list.insertBefore(c.el, list.children[i + k] || null);
      paintCell(c);
    });
    active = anchor = i;
    paintSelection();
    changed();
  }

  function copy() {
    clip = selected().map(snapshot);
    toast(clip.length === 1 ? "Copied 1 cell" : `Copied ${clip.length} cells`);
  }

  function cut() {
    clip = selected().map(snapshot);
    remove();
  }

  function paste(where) {
    if (!clip.length) return;
    const at = where > 0 ? Math.max(active, anchor) + 1 : Math.min(active, anchor);
    restoreAt(at, clip);
    select(at + clip.length - 1);
  }

  function duplicate(cell) {
    restoreAt(cells.indexOf(cell) + 1, [snapshot(cell)]);
  }

  function move(cell, dir) {
    const i = cells.indexOf(cell);
    const j = i + dir;
    if (j < 0 || j >= cells.length) return;
    cells.splice(i, 1);
    cells.splice(j, 0, cell);
    if (dir < 0) list.insertBefore(cell.el, cells[j + 1].el);
    else list.insertBefore(cell.el, cells[j - 1].el.nextSibling);
    active = anchor = j;
    paintSelection();
    changed();
  }

  function moveSelected(dir) {
    const sel = selected();
    if (dir < 0 && cells.indexOf(sel[0]) === 0) return;
    if (dir > 0 && cells.indexOf(sel.at(-1)) === cells.length - 1) return;
    const keep = [active, anchor].map((i) => i + dir);
    for (const c of dir < 0 ? sel : [...sel].reverse()) move(c, dir);
    [active, anchor] = keep;
    paintSelection();
  }

  function split(cell) {
    const i = cells.indexOf(cell);
    const [a, b] = cell.editor.split();
    cell.editor.set(a.replace(/\s+$/, ""));
    const c = makeCell({ type: cell.type, source: b.replace(/^\s*\n/, ""), outputs: [] });
    cells.splice(i + 1, 0, c);
    list.insertBefore(c.el, cell.el.nextSibling);
    paintCell(c);
    editCell(i + 1, "start");
    changed();
  }

  function merge() {
    let sel = selected();
    if (sel.length === 1) {
      const i = cells.indexOf(sel[0]);
      if (i >= cells.length - 1) return;
      sel = [sel[0], cells[i + 1]];
    }
    const first = sel[0];
    first.editor.set(sel.map((c) => c.editor.value).join("\n\n"));
    first.outputs = [];
    renderOutputs(first);
    for (const c of sel.slice(1)) {
      c.editor.destroy();
      c.el.remove();
      cells.splice(cells.indexOf(c), 1);
    }
    select(cells.indexOf(first));
    changed();
  }

  function setType(type) {
    for (const c of selected()) {
      if (c.type === type) continue;
      c.type = type;
      c.outputs = [];
      c.count = null;
      c.rendered = false;
      c.editor.setLang(type === "code" ? "python" : "text");
      renderOutputs(c);
      paintCell(c);
    }
    changed();
  }

  function toggleIn(cell) {
    cell.collapsedIn = !cell.collapsedIn;
    paintCell(cell);
  }

  function toggleOut(cell) {
    cell.collapsedOut = !cell.collapsedOut;
    paintCell(cell);
  }

  function clearOutputs(targets) {
    for (const c of targets) {
      if (c.type !== "code") continue;
      c.outputs = [];
      c.count = null;
      renderOutputs(c);
      paintCell(c);
    }
    changed();
  }

  // ---- running ----
  function setState(s, detail = "") {
    state = s;
    const busy = s === "busy" || s === "restarting";
    kdot.classList.toggle("is-busy", busy);
    kdot.setAttribute("aria-label", "Kernel " + s);
    kdot.title = s === "dead" ? "No kernel" : `Kernel ${s}` + (detail ? `: ${detail}` : "");
    opts.onStatus?.(s, detail);
  }

  function runSelected(how) {
    const sel = selected();
    const last = cells.indexOf(sel.at(-1));
    for (const c of sel) execute(c);
    if (how === "advance") {
      if (last === cells.length - 1) insert(last + 1, "code", "", true);
      else select(last + 1);
    } else if (how === "insert") insert(last + 1, "code", "", true);
    else select(last);
  }

  function execute(cell) {
    if (locked) return;
    if (cell.type === "markdown") {
      cell.rendered = true;
      paintCell(cell);
      return;
    }
    if (cell.type !== "code") return;
    if (!cell.editor.value.trim()) {
      cell.outputs = [];
      cell.count = null;
      renderOutputs(cell);
      paintCell(cell);
      return;
    }
    if (remote) {
      flushSync();
      remote.run([cell.id]);
      return;
    }
    if (queue.includes(cell)) return;
    cell.queued = true;
    paintCell(cell);
    queue.push(cell);
    pump();
  }

  async function pump() {
    if (pumping) return;
    pumping = true;
    while (queue.length && alive) {
      const cell = queue[0];
      if (!cells.includes(cell)) {
        queue.shift();
        continue;
      }
      if (kgen !== rt.gen) {
        // Python restarted since the last cell, so this is a new kernel
        kgen = rt.gen;
        count = 0;
      }
      const code = cell.editor.value;
      cell.outputs = [];
      renderOutputs(cell);
      const n = ++count;
      setState("busy", rt.state === "ready" ? "" : rt.text || "Starting Python");
      let status = "ok";
      try {
        const res = await env.exec(kid, code, n, (m) => {
          if (!cells.includes(cell)) return;
          if (m.type === "out") {
            for (const [kind, line] of m.lines) addOutput(cell, { output_type: "stream", name: kind === "out" ? "stdout" : "stderr", text: line + "\n" });
          } else if (m.type === "display") {
            const data = JSON.parse(m.data);
            if (m.kind === "result") addOutput(cell, { output_type: "execute_result", execution_count: n, data, metadata: {} });
            else if (m.kind === "display") addOutput(cell, { output_type: "display_data", data, metadata: {} });
            else if (m.kind === "error") addOutput(cell, { output_type: "error", ename: data.ename, evalue: data.evalue, traceback: data.traceback.split("\n") });
            else if (m.kind === "stream") addOutput(cell, { output_type: "stream", name: data.name, text: data.text });
          } else if (m.type === "waiting") setState("busy", m.text);
          else if (m.type === "started") setState("busy");
        });
        status = res.status;
      } catch (err) {
        status = "error";
        if (err.stopped) {
          addOutput(cell, {
            output_type: "error",
            ename: "KeyboardInterrupt",
            evalue: "",
            traceback: ["KeyboardInterrupt: the kernel stopped.", "", "In this practice room, stopping Python restarts it: variables are cleared, and files your code wrote", "since the page opened are gone. The task files are back. Run the cells again."],
          });
          kgen = rt.gen;
          count = 0;
        } else addOutput(cell, { output_type: "error", ename: "Error", evalue: err.message, traceback: [err.message] });
      }
      queue.shift();
      if (!alive) break;
      cell.queued = false;
      cell.count = n;
      paintCell(cell);
      if (status === "error") {
        // as in Jupyter: an error cancels the cells waiting behind it
        for (const c of queue) {
          c.queued = false;
          paintCell(c);
        }
        queue = [];
      }
      changed();
      opts.onExecuted?.();
    }
    pumping = false;
    if (alive && state !== "dead") setState("idle");
  }

  function interrupt() {
    if (remote) return remote.kernel("interrupt");
    if (!queue.length) {
      toast("Nothing is running.");
      return;
    }
    opts.onInterrupt?.();
  }

  async function restart({ runAll = false, clearAll = false, confirm = true, shutdown = false } = {}) {
    if (confirm) {
      const busy = remote ? cells.some((c) => c.queued) : queue.length > 0;
      const yes = await ask({
        title: shutdown ? "Shut down the kernel?" : runAll ? "Restart the kernel and run all cells?" : clearAll ? "Restart the kernel and clear all outputs?" : "Restart the kernel?",
        body: h("p", null, shutdown ? "Its variables are cleared. Running a cell starts a new kernel." : "Do you want to restart the current kernel? All variables will be lost.", busy ? " A cell is running, so Python itself restarts: files your code wrote since the page opened are cleared too." : ""),
        actions: [{ label: "Cancel", value: false, focus: true }, { label: shutdown ? "Shut Down" : "Restart", value: true, kind: "btn-danger" }],
      });
      if (!yes) return false;
    }
    if (remote) {
      flushSync();
      remote.kernel(shutdown ? "shutdown" : runAll ? "restartRunAll" : clearAll ? "restartClear" : "restart");
      return true;
    }
    setState("restarting");
    if (queue.length) {
      for (const c of queue) {
        c.queued = false;
        paintCell(c);
      }
      queue = queue.slice(0, 1);
      opts.onInterrupt?.();
      while (pumping) await new Promise((r) => setTimeout(r, 50));
    } else {
      try {
        await env.restart(kid);
      } catch {
        // a fresh worker has a fresh kernel anyway
      }
    }
    count = 0;
    kgen = rt.gen;
    if (clearAll) clearOutputs(cells);
    setState(shutdown ? "dead" : "idle");
    if (!shutdown) toast("Kernel restarted");
    if (runAll) runAllCells();
    return true;
  }

  function runAllCells(from = 0, to = cells.length) {
    for (const c of cells.slice(from, to)) execute(c);
  }

  // ---- keyboard: command mode ----
  scroller.addEventListener("keydown", (e) => {
    if (mode !== "command" || e.target !== scroller) return;
    if (locked && !/^Arrow|^Home$|^End$|^[jk]$/.test(e.key)) return;
    const k = e.key;
    const mod = e.ctrlKey || e.metaKey;
    const twice = (key) => {
      const hit = lastKey === key && Date.now() - lastKeyAt < 800;
      lastKey = hit ? "" : key;
      lastKeyAt = Date.now();
      return hit;
    };
    let done = true;
    if (k === "Enter" && e.shiftKey) runSelected("advance");
    else if (k === "Enter" && mod) runSelected("stay");
    else if (k === "Enter" && e.altKey) runSelected("insert");
    else if (k === "Enter") editCell(active, "end");
    else if (mod && k.toLowerCase() === "s") save(true);
    else if (mod && k.toLowerCase() === "a") {
      anchor = 0;
      active = cells.length - 1;
      paintSelection();
    } else if (mod) done = false;
    else if ((k === "ArrowUp" || k === "k") && e.shiftKey) select(active - 1, true);
    else if ((k === "ArrowDown" || k === "j") && e.shiftKey) select(active + 1, true);
    else if (k === "ArrowUp" || k === "k") select(active - 1);
    else if (k === "ArrowDown" || k === "j") select(active + 1);
    else if (k === "a") insert(Math.min(active, anchor), "code");
    else if (k === "b") insert(Math.max(active, anchor) + 1, "code");
    else if (k === "d") {
      if (twice("d")) remove();
    } else if (k === "x") cut();
    else if (k === "c") copy();
    else if (k === "v") paste(1);
    else if (k === "V") paste(-1);
    else if (k === "z") {
      const u = undo.pop();
      if (u) restoreAt(Math.min(u.at, cells.length), u.cells);
    } else if (k === "m") setType("markdown");
    else if (k === "y") setType("code");
    else if (k === "r") setType("raw");
    else if (k === "M") merge();
    else if (k === "L") setLines(!settings.nbLines);
    else if (k === "o") toggleOut(cells[active]);
    else if (k === "0") {
      if (twice("0")) restart();
    } else if (k === "i") {
      if (twice("i")) interrupt();
    } else if (k === "Home") select(0);
    else if (k === "End") select(cells.length - 1);
    else done = false;
    if (done) e.preventDefault();
  });
  scroller.addEventListener("focus", () => {
    if (mode !== "command") setMode("command");
    opts.onActivate?.();
  });
  el.addEventListener("focusin", () => opts.onActivate?.());

  // ---- sync with another window ----
  const cellData = (c) => ({ type: c.type, source: c.editor.value, outputs: c.outputs, count: c.count, queued: !!c.queued });
  const sigOf = (d) => JSON.stringify([d.type, d.source, d.outputs, d.count, d.queued]);

  function notify() {
    if (!opts.onSync || applying || !alive) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => flushSync(), 60);
  }

  function flushSync(full = false) {
    clearTimeout(syncTimer);
    if (!opts.onSync || !alive) return;
    const order = cells.map((c) => c.id);
    const delta = {};
    let any = false;
    for (const c of cells) {
      const d = cellData(c);
      const sig = sigOf(d);
      if (full || sentSig.get(c.id) !== sig) {
        sentSig.set(c.id, sig);
        delta[c.id] = d;
        any = true;
      }
    }
    const os = order.join(",");
    if (!any && os === sentOrder && !full) return;
    sentOrder = os;
    opts.onSync({ order, cells: delta, full });
  }

  function patchSource(editor, text) {
    const cur = editor.value;
    if (cur === text) return;
    let a = 0;
    while (a < cur.length && a < text.length && cur[a] === text[a]) a++;
    let b = 0;
    while (b < cur.length - a && b < text.length - a && cur[cur.length - 1 - b] === text[text.length - 1 - b]) b++;
    editor.view.dispatch({ changes: { from: a, to: cur.length - b, insert: text.slice(a, text.length - b) } });
  }

  // Changes typed or run in the other window: same cells by id, in its order. Cursors stay where they are.
  function applyRemote({ order, cells: delta }) {
    if (!alive) return;
    applying = true;
    try {
      const byId = new Map(cells.map((c) => [c.id, c]));
      for (const [id, d] of Object.entries(delta)) {
        let c = byId.get(id);
        if (!c) {
          c = makeCell({ id, type: d.type, source: d.source, outputs: d.outputs, count: d.count });
          c.rendered = false;
          byId.set(id, c);
        } else {
          if (c.type !== d.type) {
            c.type = d.type;
            c.rendered = false;
            c.editor.setLang(d.type === "code" ? "python" : "text");
          }
          patchSource(c.editor, d.source);
          if (JSON.stringify(c.outputs) !== JSON.stringify(d.outputs)) {
            c.outputs = d.outputs;
            renderOutputs(c);
          }
        }
        c.count = d.count;
        c.queued = !!d.queued;
        sentSig.set(id, sigOf(d));
        paintCell(c);
      }
      const want = order.map((id) => byId.get(id)).filter(Boolean);
      for (const c of cells) {
        if (!order.includes(c.id)) {
          c.editor.destroy();
          c.el.remove();
        }
      }
      const curActive = cells[active];
      const same = want.length === cells.length && want.every((c, i) => cells[i] === c);
      cells.splice(0, cells.length, ...want);
      if (!same) want.forEach((c) => list.append(c.el));
      sentOrder = order.join(",");
      const ai = cells.indexOf(curActive);
      active = anchor = ai >= 0 ? ai : Math.min(active, cells.length - 1);
      paintSelection();
    } finally {
      applying = false;
    }
    if (!remote) changed({ quiet: true });
  }

  function setLocked(on) {
    locked = on;
    el.classList.toggle("is-locked", on);
    for (const c of cells) c.editor.setReadOnly?.(on);
  }

  function setLines(on) {
    settings.nbLines = on;
    for (const c of cells) c.editor.setLineNumbers(on);
    opts.onSettings?.();
  }

  // ---- saving ----
  function model() {
    return { cells: cells.map((c) => ({ id: c.id, type: c.type, source: c.editor.value, outputs: c.outputs, count: c.count })) };
  }

  function changed({ quiet = false } = {}) {
    if (!alive) return;
    if (!quiet) notify();
    if (!dirty) {
      dirty = true;
      opts.onDirty?.(true);
    }
    clearTimeout(saveTimer);
    if (settings.autosave !== false) saveTimer = setTimeout(() => save(false), 1200);
  }

  function save(now) {
    clearTimeout(saveTimer);
    const ok = opts.onSave?.(model());
    dirty = false;
    opts.onDirty?.(false);
    if (now && ok === false) toast("Not saved: this browser is blocking storage");
    else if (now) toast("Saved");
    return ok;
  }

  function load(nb) {
    for (const c of cells) {
      c.editor.destroy();
      c.el.remove();
    }
    cells.length = 0;
    queue = [];
    for (const c of nb.cells) {
      const cell = makeCell(c);
      cells.push(cell);
      list.append(cell.el);
      paintCell(cell);
    }
    if (!cells.length) insert(0, "code");
    active = anchor = 0;
    paintSelection();
  }

  load(opts.initial);
  setState(rt.state === "ready" ? "idle" : "idle");

  return {
    el,
    get mode() {
      return mode;
    },
    get state() {
      return state;
    },
    get busy() {
      return queue.length > 0;
    },
    get dirty() {
      return dirty;
    },
    model,
    save,
    load(nb) {
      load(nb);
      changed();
    },
    focus() {
      const c = cells[active];
      if (mode === "edit" && c) c.editor.focus();
      else scroller.focus({ preventScroll: true });
    },
    editCell: (i) => editCell(i ?? active, "end"),
    commandMode: () => commandMode(),
    // menu commands
    cmd: {
      runSelected: () => runSelected("advance"),
      runInPlace: () => runSelected("stay"),
      runInsert: () => runSelected("insert"),
      runAll: () => runAllCells(),
      runAbove: () => runAllCells(0, active),
      runBelow: () => runAllCells(active),
      restart: () => restart(),
      restartClear: () => restart({ clearAll: true }),
      restartRunAll: () => restart({ runAll: true }),
      shutdown: () => restart({ shutdown: true }),
      interrupt,
      cut,
      copy,
      pasteBelow: () => paste(1),
      pasteAbove: () => paste(-1),
      remove: () => remove(),
      undo: () => {
        const u = undo.pop();
        if (u) restoreAt(Math.min(u.at, cells.length), u.cells);
      },
      selectAll: () => {
        anchor = 0;
        active = cells.length - 1;
        paintSelection();
      },
      moveUp: () => moveSelected(-1),
      moveDown: () => moveSelected(1),
      split: () => cells[active] && split(cells[active]),
      merge,
      insertAbove: () => insert(Math.min(active, anchor), "code", "", true),
      insertBelow: () => insert(Math.max(active, anchor) + 1, "code", "", true),
      clearCell: () => clearOutputs(selected()),
      clearAll: () => clearOutputs(cells),
      toCode: () => setType("code"),
      toMarkdown: () => setType("markdown"),
      toRaw: () => setType("raw"),
      collapseIn: () => selected().forEach((c) => !c.collapsedIn && toggleIn(c)),
      collapseOut: () => selected().forEach((c) => !c.collapsedOut && toggleOut(c)),
      expandAll: () => cells.forEach((c) => (c.collapsedIn || c.collapsedOut) && ((c.collapsedIn = c.collapsedOut = false), paintCell(c))),
      lines: () => setLines(!settings.nbLines),
    },
    setAutocomplete(on) {
      for (const c of cells) c.editor.setAutocomplete(on);
    },
    // sync
    applyRemote,
    syncFull: () => {
      const order = cells.map((c) => c.id);
      const all = {};
      for (const c of cells) all[c.id] = cellData(c);
      return { order, cells: all };
    },
    flushSync: () => flushSync(),
    setLocked,
    // a window on this notebook asked to run cells, or to work the kernel
    runIds(ids) {
      for (const id of ids) {
        const c = cells.find((x) => x.id === id);
        if (c) execute(c);
      }
    },
    kernelCmd(cmd) {
      if (cmd === "interrupt") return interrupt();
      const o = { confirm: false };
      if (cmd === "restartClear") o.clearAll = true;
      if (cmd === "restartRunAll") o.runAll = true;
      if (cmd === "shutdown") o.shutdown = true;
      return restart(o);
    },
    setRemoteState(s, detail) {
      setState(s, detail);
    },
    setLines,
    destroy() {
      alive = false;
      clearTimeout(saveTimer);
      clearTimeout(syncTimer);
      for (const c of cells) c.editor.destroy();
    },
  };
}

export { highlight };
