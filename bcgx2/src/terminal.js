// A terminal tab: a shell for the task folder, with history, Tab completion of file names, and a Python prompt.
// The commands run in the Python worker (see _ninety_shell in py-worker.js).
import { h } from "./dom.js";
import { rt, stopRuntime } from "./runtime.js";

const BANNER = (v) => [`Python ${v || "3"} (main) [Clang] on emscripten`, 'Type "help", "copyright", "credits" or "license" for more information.'];
let termSeq = 0;

// opts: env, name, onTests(term), onChanged(), onExit(term), onBusy(busy)
export function terminalView(opts) {
  const { env } = opts;
  const id = ++termSeq;
  let cwd = env.root;
  let vcwd = "/usercode/FILESYSTEM";
  let mode = "shell"; // or "python"
  let more = false;
  let busy = false;
  const past = [];
  let pastAt = 0;
  let names = [];

  const screen = h("div", { class: "term-screen", role: "log", "aria-label": `${opts.name} output` });
  const promptEl = h("span", { class: "term-prompt" });
  const input = h("input", { class: "term-in", type: "text", spellcheck: false, autocomplete: "off", autocapitalize: "off", "aria-label": `${opts.name} input` });
  const line = h("div", { class: "term-line" }, promptEl, input);
  const el = h("div", { class: "term", onclick: (e) => !window.getSelection()?.toString() && e.target !== input && input.focus() }, screen, line);

  const prompt = () => (mode === "python" ? (more ? "... " : ">>> ") : `root@lab:${vcwd}# `);
  const paintPrompt = () => {
    promptEl.textContent = prompt();
    line.hidden = busy;
  };

  function print(text, cls = "") {
    const stick = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    for (const t of String(text).split("\n")) screen.append(h("div", { class: "term-out " + cls }, t));
    while (screen.childElementCount > 4000) screen.firstElementChild.remove();
    if (stick) el.scrollTop = el.scrollHeight;
  }

  function setBusy(on) {
    busy = on;
    paintPrompt();
    opts.onBusy?.(on);
    if (!on) requestAnimationFrame(() => (el.scrollTop = el.scrollHeight));
  }

  const sink = (m) => {
    if (m.type === "out") for (const [kind, t] of m.lines) print(t, kind === "out" ? "" : "is-err");
    else if (m.type === "waiting") print(m.text + "...", "is-note");
  };

  async function run(src, { echo = true } = {}) {
    if (echo) print(prompt() + src, "is-cmd");
    if (mode === "python") {
      setBusy(true);
      try {
        const res = await env.repl(`term${id}`, cwd, src, sink);
        more = !!res.more;
        if (res.exit) mode = "shell";
      } catch (err) {
        print(err.stopped ? "Python restarted." : err.message, "is-err");
        mode = "shell";
        more = false;
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!src.trim()) return;
    setBusy(true);
    try {
      const res = await env.term(cwd, src, sink);
      cwd = res.cwd;
      vcwd = res.vcwd;
      if (res.action === "clear") screen.replaceChildren();
      else if (res.action === "history") past.forEach((p, i) => print(`${String(i + 1).padStart(5)}  ${p}`));
      else if (res.action === "exit") {
        setBusy(false);
        opts.onExit?.(api);
        return;
      } else if (res.action === "python") {
        mode = "python";
        more = false;
        BANNER(rt.versions?.python).forEach((t) => print(t));
      } else if (res.action === "tests") {
        setBusy(false);
        await opts.onTests?.(api);
      }
    } catch (err) {
      print(err.stopped ? "Python restarted. The shell is back." : err.message, "is-err");
    } finally {
      if (busy) setBusy(false);
      opts.onChanged?.();
    }
  }

  async function complete() {
    const v = input.value;
    const m = /(\S*)$/.exec(v);
    const word = m[1];
    try {
      const tree = await env.tree();
      const rel = cwd === env.root ? "" : cwd.slice(env.root.length + 1);
      const dir = word.includes("/") ? word.slice(0, word.lastIndexOf("/") + 1) : "";
      const base = (rel ? rel + "/" : "") + dir;
      names = tree.filter((t) => t.path.startsWith(base) && !t.path.slice(base.length).includes("/")).map((t) => t.path.slice(base.length) + (t.dir ? "/" : ""));
    } catch {
      names = [];
    }
    const part = word.slice(word.lastIndexOf("/") + 1);
    const hits = names.filter((n) => n.startsWith(part));
    if (hits.length === 1) input.value = v.slice(0, v.length - part.length) + hits[0];
    else if (hits.length > 1) {
      let common = hits[0];
      for (const x of hits) while (!x.startsWith(common)) common = common.slice(0, -1);
      if (common.length > part.length) input.value = v.slice(0, v.length - part.length) + common;
      else {
        print(prompt() + v, "is-cmd");
        print(hits.join("  "));
      }
    }
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const src = input.value;
      input.value = "";
      if (src.trim() && mode === "shell") {
        past.push(src);
        pastAt = past.length;
      }
      run(src);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (pastAt > 0) input.value = past[--pastAt];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (pastAt < past.length) input.value = past[++pastAt] ?? "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (mode === "shell") complete();
      else input.value += "    ";
    } else if (e.key.toLowerCase() === "c" && e.ctrlKey) {
      e.preventDefault();
      print(prompt() + input.value + "^C", "is-cmd");
      input.value = "";
      more = false;
      paintPrompt();
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      screen.replaceChildren();
    } else if (e.key.toLowerCase() === "d" && e.ctrlKey && !input.value) {
      e.preventDefault();
      if (mode === "python") run("exit()");
      else opts.onExit?.(api);
    }
  });
  // Ctrl+C while a command runs: the only way to stop Python here is a restart
  el.addEventListener("keydown", (e) => {
    if (busy && e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      print("^C", "is-cmd");
      stopRuntime();
    }
  });
  el.tabIndex = -1;
  paintPrompt();

  const api = {
    id,
    el,
    get name() {
      return opts.name;
    },
    set name(v) {
      opts.name = v;
    },
    get busy() {
      return busy;
    },
    print,
    focus: () => (busy ? el.focus() : input.focus()),
    run: (src) => run(src),
    // the IDE prints the test output here, as if the command had been typed
    begin(cmd) {
      if (cmd) print(prompt() + cmd, "is-cmd");
      setBusy(true);
    },
    end() {
      setBusy(false);
    },
    reset() {
      cwd = env.root;
      vcwd = "/usercode/FILESYSTEM";
      mode = "shell";
      more = false;
      paintPrompt();
    },
    destroy() {
      env.replEnd(`term${id}`).catch(() => {});
    },
  };
  return api;
}
