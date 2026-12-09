// The code editor (CodeMirror 6) and a static highlighter for read-only code.
import { acceptCompletion, autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap, completionStatus, startCompletion } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentLess, indentMore, indentWithTab } from "@codemirror/commands";
import { localCompletionSource, python, pythonLanguage } from "@codemirror/lang-python";
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { classHighlighter, highlightTree } from "@lezer/highlight";
import { esc } from "./dom.js";

const look = EditorView.theme({
  "&": { height: "100%", fontSize: "var(--code-size)", color: "var(--ink)", backgroundColor: "var(--paper)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.6" },
  ".cm-content": { padding: "10px 0", caretColor: "var(--ink)" },
  ".cm-line": { padding: "0 14px 0 10px" },
  ".cm-gutters": { backgroundColor: "var(--paper)", color: "var(--faint)", border: "none", borderRight: "1px solid var(--rule)" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 14px", minWidth: "2.2em" },
  ".cm-activeLine": { backgroundColor: "var(--line)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--line)", color: "var(--ink)" },
  ".cm-cursor": { borderLeftColor: "var(--ink)", borderLeftWidth: "2px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "var(--select)" },
  ".cm-selectionMatch": { backgroundColor: "var(--match)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "var(--match)", outline: "1px solid var(--rule-strong)" },
  ".cm-errline": { backgroundColor: "var(--fail-wash)" },
  ".cm-tooltip": { backgroundColor: "var(--paper)", color: "var(--ink)", border: "1px solid var(--ink)", borderRadius: "3px" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul": { fontFamily: "var(--mono)", fontSize: "0.92em" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--marker)", color: "var(--marker-ink)" },
  ".cm-panels": { backgroundColor: "var(--desk)", color: "var(--ink)", borderTop: "1px solid var(--rule)" },
  ".cm-textfield": { backgroundColor: "var(--paper)", color: "var(--ink)", border: "1px solid var(--rule-strong)", borderRadius: "3px" },
  ".cm-button": { backgroundImage: "none", backgroundColor: "var(--paper)", color: "var(--ink)", border: "1px solid var(--rule-strong)", borderRadius: "3px" },
});

// Tab accepts a suggestion. Enter always starts a new line, so a suggestion never swallows it.
const completeKeys = [...completionKeymap.filter((k) => k.key !== "Enter"), { key: "Tab", run: acceptCompletion }];
const suggest = () => autocompletion({ defaultKeymap: false });

const markLine = StateEffect.define();
const errorLine = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    let next = tr.docChanged ? Decoration.none : deco;
    for (const e of tr.effects) {
      if (!e.is(markLine)) continue;
      const n = e.value;
      next = n && n >= 1 && n <= tr.state.doc.lines ? Decoration.set([Decoration.line({ class: "cm-errline" }).range(tr.state.doc.line(n).from)]) : Decoration.none;
    }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

export function createEditor({ parent, doc, onChange, onRun, onTest, onSave, autocomplete = true, label = "solution.py, code editor" }) {
  const complete = new Compartment();
  const run = (fn) => () => {
    fn?.();
    return true;
  };
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        Prec.highest(
          keymap.of([
            { key: "Mod-Enter", run: run(onRun) },
            { key: "Shift-Mod-Enter", run: run(onTest) },
            { key: "Mod-s", run: run(onSave) },
          ]),
        ),
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        highlightSelectionMatches(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        python(),
        syntaxHighlighting(classHighlighter),
        complete.of(autocomplete ? suggest() : []),
        errorLine,
        look,
        keymap.of([...closeBracketsKeymap, ...completeKeys, ...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab]),
        EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false", autocapitalize: "off" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange?.(u.state.doc.toString());
        }),
      ],
    }),
  });
  return {
    get value() {
      return view.state.doc.toString();
    },
    set(text) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
    },
    focus: () => view.focus(),
    markError(line) {
      view.dispatch({ effects: markLine.of(line || 0) });
    },
    goTo(line) {
      if (!line || line < 1 || line > view.state.doc.lines) return;
      const at = view.state.doc.line(line).from;
      view.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: "center" }) });
      view.focus();
    },
    setAutocomplete(on) {
      view.dispatch({ effects: complete.reconfigure(on ? suggest() : []) });
    },
    destroy: () => view.destroy(),
  };
}

// Where the syntax colors go in a piece of Python: [from, to, class] for each colored stretch.
export function tokenRanges(code) {
  const out = [];
  highlightTree(pythonLanguage.parser.parse(code), classHighlighter, (from, to, cls) => out.push([from, to, cls]));
  return out;
}

// Python source as highlighted HTML, for the reference solutions.
export function highlight(code) {
  let html = "";
  let at = 0;
  highlightTree(pythonLanguage.parser.parse(code), classHighlighter, (from, to, cls) => {
    html += esc(code.slice(at, from)) + `<span class="${cls}">${esc(code.slice(from, to))}</span>`;
    at = to;
  });
  return html + esc(code.slice(at));
}


// ---- notebook cells -------------------------------------------------------------------------
const cellLook = EditorView.theme({
  "&": { fontSize: "var(--nb-code-size, 13px)", color: "var(--j-ink)", backgroundColor: "transparent" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.45", overflowX: "auto" },
  ".cm-content": { padding: "4px 0", caretColor: "var(--j-ink)" },
  ".cm-line": { padding: "0 6px 0 4px" },
  ".cm-gutters": { backgroundColor: "transparent", color: "var(--j-faint)", border: "none" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 6px 0 4px", minWidth: "2em" },
  ".cm-cursor": { borderLeftColor: "var(--j-ink)", borderLeftWidth: "1.5px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "var(--j-select)" },
  ".cm-selectionMatch": { backgroundColor: "var(--j-match)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "var(--j-match)" },
  ".cm-tooltip": { backgroundColor: "var(--j-panel)", color: "var(--j-ink)", border: "1px solid var(--j-border)", borderRadius: "2px", boxShadow: "0 2px 6px rgba(0,0,0,.18)" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul": { fontFamily: "var(--mono)", fontSize: "12px", maxHeight: "14em" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--j-brand)", color: "#fff" },
  ".cm-panels": { backgroundColor: "var(--j-panel)", color: "var(--j-ink)" },
});

// The notebook asks the kernel for names: what is defined, and the attributes after a dot.
function kernelSource(complete) {
  return async (ctx) => {
    const word = ctx.matchBefore(/[\w.]*$/);
    if (!word || (word.from === word.to && !ctx.explicit)) return null;
    const line = ctx.state.doc.lineAt(ctx.pos);
    const before = ctx.state.sliceDoc(line.from, ctx.pos);
    let names = [];
    try {
      names = await complete(before);
    } catch {
      names = [];
    }
    if (ctx.aborted) return null;
    const dot = word.text.lastIndexOf(".");
    const from = dot >= 0 ? word.from + dot + 1 : word.from;
    const local = dot >= 0 ? null : localCompletionSource(ctx);
    const seen = new Set(names);
    const options = names.map((label) => ({ label, type: "variable" }));
    for (const o of local?.options || []) if (!seen.has(o.label)) options.push(o);
    return options.length ? { from, options, validFor: /^\w*$/ } : null;
  };
}

// One cell's editor. keys: { run, runInPlace, runInsert, escape, up, down, save, split } return true when handled.
export function createCellEditor({ parent, doc, lang = "python", onChange, onFocus, onCursor, keys = {}, lineNumbers: numbers = false, autocomplete = false, complete, label = "Cell editor" }) {
  const nums = new Compartment();
  const auto = new Compartment();
  const language = new Compartment();
  const ro = new Compartment();
  const call = (fn) => (view) => (fn ? fn(view) !== false : false);
  const completion = () =>
    lang === "python" && complete ? autocompletion({ override: [kernelSource(complete)], activateOnTyping: autocomplete, defaultKeymap: false }) : autocompletion({ activateOnTyping: false, defaultKeymap: false });
  const tab = (view) => {
    if (completionStatus(view.state) === "active") return acceptCompletion(view);
    const { from, to } = view.state.selection.main;
    const before = view.state.sliceDoc(view.state.doc.lineAt(from).from, from);
    if (from === to && /[\w.]$/.test(before) && lang === "python") return startCompletion(view);
    return indentMore(view);
  };
  const atEdge = (view, dir) => {
    const sel = view.state.selection.main;
    if (!sel.empty) return false;
    const line = view.state.doc.lineAt(sel.head);
    return dir < 0 ? line.number === 1 : line.number === view.state.doc.lines;
  };
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        Prec.highest(
          keymap.of([
            { key: "Shift-Enter", run: call(keys.run) },
            { key: "Mod-Enter", run: call(keys.runInPlace) },
            { key: "Alt-Enter", run: call(keys.runInsert) },
            { key: "Escape", run: (v) => (completionStatus(v.state) ? false : call(keys.escape)(v)) },
            { key: "Mod-s", run: call(keys.save) },
            { key: "Mod-Shift--", run: call(keys.split) },
            { key: "Mod-Shift-_", run: call(keys.split) },
            { key: "Mod-_", run: call(keys.split) },
            { key: "ArrowUp", run: (v) => (completionStatus(v.state) === "active" ? false : atEdge(v, -1) ? call(keys.up)(v) : false) },
            { key: "ArrowDown", run: (v) => (completionStatus(v.state) === "active" ? false : atEdge(v, 1) ? call(keys.down)(v) : false) },
            { key: "Tab", run: tab },
            { key: "Shift-Tab", run: indentLess },
          ]),
        ),
        nums.of(numbers ? lineNumbers() : []),
        ro.of([]),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        highlightSelectionMatches(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        language.of(lang === "python" ? python() : []),
        syntaxHighlighting(classHighlighter),
        auto.of(completion()),
        cellLook,
        keymap.of([...closeBracketsKeymap, ...completeKeys.filter((k) => k.key !== "Tab"), ...defaultKeymap, ...historyKeymap, ...searchKeymap]),
        EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false", autocapitalize: "off", autocorrect: "off" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange?.(u.state.doc.toString());
          if (u.focusChanged && u.view.hasFocus) onFocus?.();
          if (u.selectionSet || u.focusChanged) {
            const head = u.state.selection.main.head;
            const line = u.state.doc.lineAt(head);
            onCursor?.(line.number, head - line.from + 1);
          }
        }),
      ],
    }),
  });
  return {
    view,
    get value() {
      return view.state.doc.toString();
    },
    set(text) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
    },
    focus(where) {
      view.focus();
      if (where === "start") view.dispatch({ selection: { anchor: 0 } });
      else if (where === "end") view.dispatch({ selection: { anchor: view.state.doc.length } });
    },
    blur: () => view.contentDOM.blur(),
    cursor() {
      return view.state.selection.main.head;
    },
    split() {
      const at = view.state.selection.main.head;
      return [view.state.sliceDoc(0, at), view.state.sliceDoc(at)];
    },
    setLineNumbers(on) {
      view.dispatch({ effects: nums.reconfigure(on ? lineNumbers() : []) });
    },
    setAutocomplete(on) {
      autocomplete = on;
      view.dispatch({ effects: auto.reconfigure(completion()) });
    },
    setReadOnly(on) {
      view.dispatch({ effects: ro.reconfigure(on ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : []) });
    },
    setLang(next) {
      lang = next;
      view.dispatch({ effects: [language.reconfigure(next === "python" ? python() : []), auto.reconfigure(completion())] });
    },
    destroy: () => view.destroy(),
  };
}

// A plain file editor for the Lab's text tabs: Python, shell, Markdown, and text.
export function createFileEditor({ parent, doc, lang, onChange, onSave, onCursor, lineNumbers: numbers = true }) {
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-s", run: () => (onSave?.(), true) }])),
        numbers ? lineNumbers() : [],
        highlightActiveLine(),
        highlightActiveLineGutter(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        lang === "python" ? python() : [],
        syntaxHighlighting(classHighlighter),
        cellLook,
        EditorView.theme({ "&": { height: "100%" }, ".cm-scroller": { overflow: "auto" } }),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab]),
        EditorView.contentAttributes.of({ spellcheck: "false", autocapitalize: "off" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange?.(u.state.doc.toString());
          if (u.selectionSet || u.focusChanged) {
            const head = u.state.selection.main.head;
            const line = u.state.doc.lineAt(head);
            onCursor?.(line.number, head - line.from + 1);
          }
        }),
      ],
    }),
  });
  return {
    view,
    get value() {
      return view.state.doc.toString();
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}
