// Ninety: the Python runtime.
//
// One worker serves the whole visit. It loads Pyodide once, keeps pandas and scikit-learn in memory,
// and then runs code, checks, and console lines for every task. Nothing is reloaded between tasks.
// The page can't interrupt Python, so "Stop" ends this worker and starts a new one.

const CDN = "https://cdn.jsdelivr.net/pyodide/v314.0.7/full/";
const HERE = new URL(".", self.location.href);
const QS = self.location.search; // ?v=<build>, passed on to same-origin files

// scikit-learn parts to import ahead of time, one group at a time so a waiting pandas-only run can go first
const WARM = [
  "sklearn",
  "sklearn.preprocessing, sklearn.impute",
  "sklearn.compose, sklearn.pipeline",
  "sklearn.model_selection",
  "sklearn.linear_model",
  "sklearn.tree, sklearn.ensemble",
  "sklearn.metrics",
];

const BOOT = String.raw`
import builtins, json, linecache, os, re, shutil, sys, time, traceback
sys.path.insert(0, "/ninety")
os.environ["MPLBACKEND"] = "Agg"  # charts are saved to files: a worker has no page to draw on
import warnings
# noise from this build of matplotlib, and plt.show(), which has no window to open here
warnings.filterwarnings("ignore", message=r"The [xy] parameter as float was deprecated")
warnings.filterwarnings("ignore", message=r"FigureCanvasAgg is non-interactive")
import numpy as np
import pandas as pd

pd.set_option("display.width", 160)
pd.set_option("display.max_columns", 30)

_HEAVY = ("sklearn", "scipy", "joblib", "threadpoolctl")
_NS = {}


def _ninety_needs(code):
    import importlib.util
    from pyodide.code import find_imports
    code = "\n".join("" if l.lstrip().startswith(("%", "!")) or re.match(r"^\s*\w+\s*=\s*!", l) else l for l in code.split("\n"))
    try:
        names = list(find_imports(code))
    except Exception:
        names = []
    missing = []
    for n in names:
        if n in sys.stdlib_module_names or n in _HEAVY:
            continue
        try:
            if importlib.util.find_spec(n) is None:
                missing.append(n)
        except Exception:
            missing.append(n)
    return json.dumps({"heavy": any(n in _HEAVY for n in names), "missing": missing})


def _ninety_clean(folder):
    os.chdir("/")
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(folder, exist_ok=True)


def _ninety_files(folder):
    out = []
    for root, dirs, names in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d != "__pycache__")
        for n in sorted(names):
            p = os.path.join(root, n)
            out.append({"path": os.path.relpath(p, folder), "bytes": os.path.getsize(p)})
    return out


def _ninety_error(e, path, folder):
    tb = e.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != path:
        tb = tb.tb_next
    line = None
    if tb is None:
        text = "".join(traceback.format_exception_only(type(e), e))
        if isinstance(e, SyntaxError) and e.filename == path:
            line = e.lineno
    else:
        text = "".join(traceback.format_exception(type(e), e, tb))
        t = tb
        while t is not None:
            if t.tb_frame.f_code.co_filename == path:
                line = t.tb_lineno
            t = t.tb_next
    last = "".join(traceback.format_exception_only(type(e), e)).strip().splitlines()
    return {"text": text.replace(folder + "/", ""), "line": line, "summary": (last[-1] if last else type(e).__name__)[:400]}


def _ninety_run(slot, folder, code):
    path = folder + "/solution.py"
    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    linecache.cache.pop(path, None)
    os.chdir(folder)
    ns = {"__name__": "__main__", "__file__": path}
    _NS[slot] = ns
    sys.path.insert(0, folder)
    err = None
    t0 = time.perf_counter()
    try:
        exec(compile(code, path, "exec"), ns)
    except SystemExit:
        pass
    except BaseException as e:
        err = _ninety_error(e, path, folder)
    finally:
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
        if folder in sys.path:
            sys.path.remove(folder)
    return json.dumps({"error": err, "seconds": round(time.perf_counter() - t0, 3), "files": _ninety_files(folder)})


def _ninety_grade(source, folder, hidden):
    import ninety_check
    os.chdir(folder)
    t0 = time.perf_counter()
    out = json.loads(ninety_check.run_grader(source, folder, hidden))
    out["seconds"] = round(time.perf_counter() - t0, 3)
    return json.dumps(out)


def _ninety_console(slot, folder, src):
    ns = _NS.get(slot)
    if ns is None:
        ns = _NS[slot] = {"__name__": "__console__"}
        if slot == "calc":
            exec("from math import *\nfrom statistics import NormalDist", ns)
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    err = None
    try:
        try:
            code = compile(src, "<console>", "single")
        except SyntaxError:
            code = compile(src, "<console>", "exec")
        exec(code, ns)
    except SystemExit:
        pass
    except BaseException as e:
        tb = e.__traceback__.tb_next if e.__traceback__ is not None else None
        if tb is None:
            err = "".join(traceback.format_exception_only(type(e), e))
        else:
            err = "".join(traceback.format_exception(type(e), e, tb))
    finally:
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
    return json.dumps({"error": err})


def _ninety_versions():
    import scipy, sklearn
    return json.dumps({"python": sys.version.split()[0], "numpy": np.__version__, "pandas": pd.__version__,
                       "sklearn": sklearn.__version__, "scipy": scipy.__version__})
`;


const KERNEL = String.raw`
import ast, base64, codeop, fnmatch, gc, io, re, shlex, stat
from datetime import datetime

# ---- notebook kernel: one namespace and one working folder per task --------------------------
_KNS = {}
_KCWD = {}
_REPL = {}
_SHOWN = set()


def _ninety_new_ns():
    ns = {"__name__": "__main__", "__builtins__": builtins}
    ns["In"] = [""]
    ns["Out"] = {}
    return ns


def _ninety_fig_png(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def _ninety_bundle(obj):
    data = {}
    try:
        import matplotlib.figure as _mf
        if isinstance(obj, _mf.Figure):
            data["image/png"] = _ninety_fig_png(obj)
            data["text/plain"] = f"<Figure size {obj.get_figwidth() * obj.dpi:g}x{obj.get_figheight() * obj.dpi:g} with {len(obj.axes)} Axes>"
            _SHOWN.add(id(obj))
            return data
    except ImportError:
        pass
    try:
        text = repr(obj)
    except Exception as e:  # noqa: BLE001
        text = f"<repr failed: {type(e).__name__}: {e}>"
    data["text/plain"] = text
    if isinstance(obj, pd.DataFrame) or type(obj).__name__ in ("HTML", "Styler"):
        try:
            html = obj._repr_html_()
            if html:
                data["text/html"] = html
        except Exception:  # noqa: BLE001
            pass
    md = getattr(obj, "_repr_markdown_", None)
    if callable(md):
        try:
            data["text/markdown"] = md()
        except Exception:  # noqa: BLE001
            pass
    png = getattr(obj, "_repr_png_", None)
    if callable(png):
        try:
            raw = png()
            if raw:
                data["image/png"] = base64.b64encode(raw).decode("ascii") if isinstance(raw, bytes) else raw
        except Exception:  # noqa: BLE001
            pass
    return data


def _ninety_flush():
    try:
        sys.stdout.flush()
        sys.stderr.flush()
    except Exception:  # noqa: BLE001
        pass


def _ninety_display(*objs, **kw):
    for o in objs:
        _ninety_flush()
        _ninety_post("display", json.dumps(_ninety_bundle(o)))


builtins.display = _ninety_display


def _ninety_figures():
    if "matplotlib.pyplot" not in sys.modules:
        return
    plt = sys.modules["matplotlib.pyplot"]
    for num in plt.get_fignums():
        fig = plt.figure(num)
        if id(fig) in _SHOWN:
            continue
        try:
            _ninety_post("display", json.dumps({"image/png": _ninety_fig_png(fig), "text/plain": f"<Figure size {fig.get_figwidth() * fig.dpi:g}x{fig.get_figheight() * fig.dpi:g} with {len(fig.axes)} Axes>"}))
        except Exception as e:  # noqa: BLE001
            _ninety_post("stream", json.dumps({"name": "stderr", "text": f"The chart could not be drawn: {type(e).__name__}: {e}\n"}))
    plt.close("all")
    _SHOWN.clear()


# ---- tracebacks, in the notebook's style -----------------------------------------------------
_RULE = "-" * 75


def _ninety_cellname(fname):
    m = re.match(r"<cell-(\d+)>$", fname or "")
    return m and int(m.group(1))


def _ninety_context(fname, lineno, arrow):
    lines = linecache.getlines(fname)
    if not lines:
        return []
    out = []
    lo = max(1, lineno - 2)
    hi = min(len(lines), lineno + (2 if _ninety_cellname(fname) else 0))
    width = len(str(hi))
    for n in range(lo, hi + 1):
        text = lines[n - 1].rstrip("\n")
        if n == lineno:
            out.append(f"{arrow} {n:>{width}} {text}")
        else:
            out.append(f"{' ' * len(arrow)} {n:>{width}} {text}")
    return out


def _ninety_tb(e):
    ename = type(e).__name__
    evalue = str(e)
    if isinstance(e, SyntaxError) and _ninety_cellname(e.filename):
        n = _ninety_cellname(e.filename)
        head = f"  Cell In[{n}], line {e.lineno}" if n else f'  File "{e.filename}", line {e.lineno}'
        body = traceback.format_exception_only(type(e), e)
        body = [b for b in body if not b.lstrip().startswith("File ")]
        text = head + "\n" + "".join(body).rstrip("\n")
        return {"ename": ename, "evalue": evalue, "traceback": text}
    frames = [(fr, ln) for fr, ln in traceback.walk_tb(e.__traceback__) if fr.f_code.co_filename not in ("<exec>", "<string>") and not fr.f_code.co_filename.endswith("pyodide/_base.py")]
    parts = [_RULE, f"{ename:<42}Traceback (most recent call last)"]
    for fr, ln in frames:
        code = fr.f_code
        n = _ninety_cellname(code.co_filename)
        if n:
            parts.append(f"Cell In[{n}], line {ln}")
            parts.extend(_ninety_context(code.co_filename, ln, "---->"))
        else:
            args = ", ".join(code.co_varnames[: code.co_argcount + code.co_kwonlyargcount])
            parts.append(f"File {code.co_filename}:{ln}, in {getattr(code, 'co_qualname', code.co_name)}({args})")
            parts.extend(_ninety_context(code.co_filename, ln, "->"))
        parts.append("")
    tail = "".join(traceback.format_exception_only(type(e), e)).rstrip("\n")
    parts.append(tail)
    return {"ename": ename, "evalue": evalue, "traceback": "\n".join(parts)}


# ---- magics and shell lines --------------------------------------------------------------------
_TIMEIT = re.compile(r"^(\s*)%timeit\s+(.*)$")


def _ninety_magics(code):
    """Rewrite % and ! lines into plain Python, one line for one line, so line numbers still match."""
    lines = code.split("\n")
    cell = None
    if lines and lines[0].startswith("%%"):
        cell = lines[0][2:].split()
        lines[0] = ""
    out = []
    for line in lines:
        m = re.match(r"^(\s*)(\w+)\s*=\s*!(.*)$", line)
        if m:
            out.append(f"{m.group(1)}{m.group(2)} = _ninety_bang({m.group(3)!r}, capture=True)")
            continue
        m = re.match(r"^(\s*)!(.*)$", line)
        if m:
            out.append(f"{m.group(1)}_ninety_bang({m.group(2)!r})")
            continue
        m = re.match(r"^(\s*)%(\w+)\s*(.*)$", line)
        if m:
            out.append(f"{m.group(1)}_ninety_line_magic({m.group(2)!r}, {m.group(3)!r}, globals())")
            continue
        out.append(line)
    return "\n".join(out), cell


class UsageError(Exception):
    pass


def _ninety_line_magic(name, arg, ns):
    import time as _t
    if name == "matplotlib":
        return None
    if name in ("pip", "conda"):
        return _ninety_bang("pip " + arg)
    if name in ("ls", "pwd", "cat", "head", "tail", "wc"):
        return _ninety_bang(f"{name} {arg}")
    if name == "cd":
        target = os.path.expanduser(arg.strip() or _KROOT.get("root", "/"))
        os.chdir(target)
        print(os.getcwd())
        return None
    if name == "time":
        t0 = _t.perf_counter()
        try:
            code = compile(arg, "<timed exec>", "eval")
            value = eval(code, ns)
        except SyntaxError:
            exec(compile(arg, "<timed exec>", "exec"), ns)
            value = None
        print(f"Wall time: {_ninety_dur(_t.perf_counter() - t0)}")
        return value
    if name == "timeit":
        code = compile(arg, "<timeit>", "exec")
        loops, runs = 1, []
        t0 = _t.perf_counter()
        exec(code, ns)
        one = max(_t.perf_counter() - t0, 1e-7)
        loops = max(1, min(1000, int(0.05 / one)))
        for _ in range(7):
            t0 = _t.perf_counter()
            for _ in range(loops):
                exec(code, ns)
            runs.append((_t.perf_counter() - t0) / loops)
            if sum(runs) * loops > 3:
                break
        mean = sum(runs) / len(runs)
        sd = (sum((r - mean) ** 2 for r in runs) / len(runs)) ** 0.5
        print(f"{_ninety_dur(mean)} ± {_ninety_dur(sd)} per loop (mean ± std. dev. of {len(runs)} runs, {loops} loop{'s' if loops != 1 else ''} each)")
        return None
    if name in ("who", "whos"):
        names = sorted(k for k in ns if not k.startswith("_") and k not in ("In", "Out", "exit", "quit", "get_ipython", "display", "UsageError"))
        print("  ".join(names) if names else "Interactive namespace is empty.")
        return None
    if name == "reset":
        for k in [k for k in ns if not k.startswith("_") and k not in ("In", "Out")]:
            del ns[k]
        return None
    raise UsageError(f"Line magic function {chr(96)}%{name}{chr(96)} not found.")


def _ninety_dur(s):
    if s >= 1:
        return f"{s:.2f} s"
    if s >= 1e-3:
        return f"{s * 1e3:.2f} ms"
    if s >= 1e-6:
        return f"{s * 1e6:.2f} µs"
    return f"{s * 1e9:.0f} ns"


_KROOT = {}


def _ninety_bang(cmd, capture=False):
    cwd = os.getcwd()
    root = _KROOT.get("root", cwd)
    buf = io.StringIO()
    res = _ninety_shell(root, cwd, cmd, out=buf)
    text = buf.getvalue()
    if capture:
        return text.splitlines()
    if text:
        print(text, end="" if text.endswith("\n") else "\n")
    if res.get("note"):
        print(res["note"], file=sys.stderr)
    return None


# ---- running a cell -----------------------------------------------------------------------------
builtins._ninety_line_magic = _ninety_line_magic
builtins._ninety_bang = _ninety_bang


def _ninety_cell(slot, folder, code, count):
    import time as _t
    ns = _KNS.get(slot)
    if ns is None:
        ns = _KNS[slot] = _ninety_new_ns()
    _KROOT["root"] = folder
    try:
        os.chdir(_KCWD.get(slot, folder))
    except OSError:
        os.chdir(folder)
    fname = f"<cell-{count}>"
    status = "ok"
    try:
        src, cell = _ninety_magics(code)
        linecache.cache[fname] = (len(code), None, [l + "\n" for l in code.split("\n")], fname)
        ns["In"].append(code)
        if cell and cell[0] not in ("time", "capture"):
            raise UsageError(f"Cell magic {chr(96)}%%{cell[0]}{chr(96)} not found.")
        t0 = _t.perf_counter()
        tree = ast.parse(src, fname, "exec")
        last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr) and not code.rstrip().endswith(";"):
            last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, fname, "exec"), ns)
        if last is not None:
            value = eval(compile(last, fname, "eval"), ns)
            if value is not None:
                ns["_"] = value
                ns["Out"][count] = value
                _ninety_flush()
                _ninety_post("result", json.dumps(_ninety_bundle(value)))
        if cell and cell[0] == "time":
            _ninety_flush()
            print(f"Wall time: {_ninety_dur(_t.perf_counter() - t0)}")
    except SystemExit:
        pass
    except UsageError as e:
        status = "error"
        _ninety_flush()
        _ninety_post("error", json.dumps({"ename": "UsageError", "evalue": str(e), "traceback": f"UsageError: {e}"}))
    except BaseException as e:  # noqa: BLE001
        status = "error"
        _ninety_flush()
        _ninety_post("error", json.dumps(_ninety_tb(e)))
    finally:
        _ninety_flush()
        try:
            _ninety_figures()
        except Exception:  # noqa: BLE001
            pass
        try:
            _KCWD[slot] = os.getcwd()
        except OSError:
            _KCWD[slot] = folder
    return json.dumps({"status": status})


def _ninety_kreset(slot):
    _KNS.pop(slot, None)
    _KCWD.pop(slot, None)
    if "matplotlib.pyplot" in sys.modules:
        sys.modules["matplotlib.pyplot"].close("all")
    gc.collect()
    return "{}"


def _ninety_complete(slot, folder, text):
    """Names for Tab completion: attributes after a dot, else names in the kernel and builtins."""
    ns = _KNS.get(slot) or {}
    m = re.search(r"([A-Za-z_][\w.]*)$", text)
    if not m:
        return json.dumps([])
    word = m.group(1)
    if "." in word:
        base, _, part = word.rpartition(".")
        try:
            obj = eval(base, dict(ns))
        except Exception:  # noqa: BLE001
            return json.dumps([])
        names = [n for n in dir(obj) if n.startswith(part) and (part.startswith("_") or not n.startswith("_"))]
    else:
        part = word
        pool = set(ns) | set(dir(builtins)) | set(__import__("keyword").kwlist)
        names = [n for n in pool if n.startswith(part) and not n.startswith("_ninety")]
    return json.dumps(sorted(names)[:200])


# ---- files ------------------------------------------------------------------------------------
_SKIP = {"__pycache__", ".ipynb_checkpoints"}


def _ninety_tree(folder):
    out = []
    for root, dirs, names in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d not in _SKIP)
        rel = os.path.relpath(root, folder)
        for d in dirs:
            p = os.path.join(root, d)
            out.append({"path": os.path.normpath(os.path.join(rel, d)), "dir": True, "bytes": 0, "mtime": os.stat(p).st_mtime})
        for n in sorted(names):
            p = os.path.join(root, n)
            st = os.stat(p)
            out.append({"path": os.path.normpath(os.path.join(rel, n)), "dir": False, "bytes": st.st_size, "mtime": st.st_mtime})
    return json.dumps(out)


def _ninety_fsop(folder, op, path, to=""):
    full = os.path.normpath(os.path.join(folder, path))
    if not (full == folder or full.startswith(folder + "/")):
        raise ValueError("That path is outside the task folder.")
    if op == "mkdir":
        os.makedirs(full, exist_ok=False)
    elif op == "rm":
        shutil.rmtree(full) if os.path.isdir(full) else os.remove(full)
    elif op == "rename":
        dest = os.path.normpath(os.path.join(folder, to))
        if not dest.startswith(folder + "/"):
            raise ValueError("That path is outside the task folder.")
        if os.path.exists(dest):
            raise FileExistsError(f"{to} already exists.")
        os.rename(full, dest)
    elif op == "touch":
        if os.path.exists(full):
            raise FileExistsError(f"{path} already exists.")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "a").close()
    return "{}"


# ---- the terminal ------------------------------------------------------------------------------
_VROOT = "/usercode/FILESYSTEM"


def _ninety_vpath(root, real):
    if real == root:
        return _VROOT
    if real.startswith(root + "/"):
        return _VROOT + real[len(root):]
    return real


def _ninety_real(root, cwd, p):
    p = os.path.expanduser(p) if p.startswith("~") else p
    if p in ("~", "/", ""):
        return root
    if p.startswith(_VROOT):
        p = root + p[len(_VROOT):]
    elif p.startswith("/") and not p.startswith(root):
        p = root + p
    full = os.path.normpath(p if p.startswith("/") else os.path.join(cwd, p))
    if not (full == root or full.startswith(root + "/")):
        full = root
    return full


def _ninety_human(n):
    for unit in ("", "K", "M", "G"):
        if n < 1024:
            return f"{n:.0f}{unit}" if unit == "" or n >= 10 else f"{n:.1f}{unit}"
        n /= 1024
    return f"{n:.1f}T"


class _Fail(Exception):
    pass


def _ninety_cmd(root, cwd, argv, stdin, state):
    name, args = argv[0], argv[1:]
    say = []

    def rp(p):
        return _ninety_real(root, cwd, p)

    def need(p):
        full = rp(p)
        if not os.path.exists(full):
            raise _Fail(f"{name}: {p}: No such file or directory")
        return full

    def read_text(p):
        full = need(p)
        if os.path.isdir(full):
            raise _Fail(f"{name}: {p}: Is a directory")
        with open(full, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read()

    def inputs():
        files = [a for a in args if not a.startswith("-")]
        return "".join(read_text(f) for f in files) if files else (stdin or "")

    def count_opt(default=10):
        n = default
        for i, a in enumerate(args):
            if a == "-n" and i + 1 < len(args):
                n = int(args[i + 1])
            elif re.match(r"^-n?\d+$", a):
                n = int(a.lstrip("-n"))
        return n

    if name == "pwd":
        return _ninety_vpath(root, cwd) + "\n"
    if name == "cd":
        target = rp(args[0]) if args else root
        if not os.path.isdir(target):
            raise _Fail(f"cd: {args[0]}: No such file or directory")
        state["cwd"] = target
        return ""
    if name == "ls":
        flags = "".join(a[1:] for a in args if a.startswith("-"))
        paths = [a for a in args if not a.startswith("-")] or ["."]
        out = []
        for p in paths:
            full = need(p)
            if os.path.isdir(full):
                names = sorted(os.listdir(full))
                if "a" not in flags:
                    names = [n for n in names if not n.startswith(".")]
                else:
                    names = [".", ".."] + names
                if len(paths) > 1:
                    out.append(f"{p}:")
            else:
                names = [os.path.basename(full)]
                full = os.path.dirname(full)
            if "l" in flags:
                total = 0
                rows = []
                for n in names:
                    q = os.path.join(full, n)
                    st = os.stat(q)
                    total += st.st_size
                    mode = stat.filemode(st.st_mode)
                    size = _ninety_human(st.st_size) if "h" in flags else str(st.st_size)
                    when = datetime.fromtimestamp(st.st_mtime).strftime("%b %d %H:%M")
                    rows.append(f"{mode} 1 root root {size:>8} {when} {n}")
                out.append(f"total {total // 1024}")
                out.extend(rows)
            else:
                out.append("  ".join(names))
        return "\n".join(o for o in out if o != "") + "\n" if any(out) else ""
    if name == "cat":
        return inputs()
    if name in ("head", "tail"):
        n = count_opt()
        args = [a for i, a in enumerate(args) if not (a == "-n" or (i > 0 and args[i - 1] == "-n") or re.match(r"^-n?\d+$", a))]
        lines = inputs().splitlines(True)
        part = lines[:n] if name == "head" else lines[-n:] if n else []
        return "".join(part)
    if name == "wc":
        files = [a for a in args if not a.startswith("-")]
        flags = "".join(a[1:] for a in args if a.startswith("-")) or "lwc"
        rows = []
        for label, text in ([(f, read_text(f)) for f in files] if files else [("", stdin or "")]):
            parts = []
            if "l" in flags:
                parts.append(str(text.count("\n")))
            if "w" in flags:
                parts.append(str(len(text.split())))
            if "c" in flags:
                parts.append(str(len(text.encode())))
            rows.append(" ".join(f"{x:>7}" for x in parts) + (f" {label}" if label else ""))
        return "\n".join(rows) + "\n"
    if name == "echo":
        return " ".join(a for a in args if a != "-n") + ("" if "-n" in args else "\n")
    if name == "mkdir":
        for p in [a for a in args if not a.startswith("-")]:
            os.makedirs(rp(p), exist_ok="-p" in args)
        return ""
    if name == "touch":
        for p in args:
            full = rp(p)
            if os.path.exists(full):
                os.utime(full)
            else:
                open(full, "a").close()
        return ""
    if name in ("rm", "rmdir"):
        rec = any(a.startswith("-") and ("r" in a or "R" in a) for a in args)
        for p in [a for a in args if not a.startswith("-")]:
            full = rp(p)
            if full == root:
                raise _Fail(f"{name}: refusing to remove '{p}'")
            if not os.path.exists(full):
                if "-f" in args or "-rf" in args:
                    continue
                raise _Fail(f"{name}: cannot remove '{p}': No such file or directory")
            if os.path.isdir(full):
                if name == "rmdir":
                    os.rmdir(full)
                elif rec:
                    shutil.rmtree(full)
                else:
                    raise _Fail(f"rm: cannot remove '{p}': Is a directory")
            else:
                os.remove(full)
        return ""
    if name in ("cp", "mv"):
        files = [a for a in args if not a.startswith("-")]
        if len(files) < 2:
            raise _Fail(f"{name}: missing destination file operand")
        dest = rp(files[-1])
        for p in files[:-1]:
            src = need(p)
            target = os.path.join(dest, os.path.basename(src)) if os.path.isdir(dest) else dest
            if name == "mv":
                shutil.move(src, target)
            elif os.path.isdir(src):
                shutil.copytree(src, target)
            else:
                shutil.copyfile(src, target)
        return ""
    if name == "grep":
        flags = "".join(a[1:] for a in args if a.startswith("-"))
        rest = [a for a in args if not a.startswith("-")]
        if not rest:
            raise _Fail("Usage: grep [OPTION]... PATTERNS [FILE]...")
        pat = re.compile(rest[0], re.I if "i" in flags else 0)
        files = rest[1:]
        out = []
        sources = [(f, read_text(f)) for f in files] if files else [("", stdin or "")]
        for label, text in sources:
            hits = [l for l in text.splitlines() if bool(pat.search(l)) != ("v" in flags)]
            if "c" in flags:
                out.append((f"{label}:" if len(sources) > 1 else "") + str(len(hits)))
            else:
                for i, l in enumerate(text.splitlines(), 1):
                    if bool(pat.search(l)) != ("v" in flags):
                        out.append((f"{label}:" if len(sources) > 1 else "") + (f"{i}:" if "n" in flags else "") + l)
        return "\n".join(out) + ("\n" if out else "")
    if name == "sort":
        lines = inputs().splitlines()
        lines.sort(reverse="-r" in args)
        return "\n".join(lines) + ("\n" if lines else "")
    if name == "uniq":
        out, prev = [], object()
        for l in inputs().splitlines():
            if l != prev:
                out.append(l)
            prev = l
        return "\n".join(out) + ("\n" if out else "")
    if name == "find":
        start = [a for a in args if not a.startswith("-")][:1] or ["."]
        pattern = args[args.index("-name") + 1] if "-name" in args and args.index("-name") + 1 < len(args) else "*"
        base = need(start[0])
        out = []
        for r, ds, fs in os.walk(base):
            ds[:] = sorted(d for d in ds if d not in _SKIP)
            for n in sorted(ds + fs):
                if fnmatch.fnmatch(n, pattern):
                    out.append(os.path.join(start[0], os.path.relpath(os.path.join(r, n), base)))
        return "\n".join(out) + ("\n" if out else "")
    if name == "du":
        total = 0
        for r, ds, fs in os.walk(cwd):
            for f in fs:
                total += os.path.getsize(os.path.join(r, f))
        return (_ninety_human(total) if "-h" in "".join(args) or "-sh" in args else str(total // 1024)) + "\t.\n"
    if name == "which":
        known = {"python": "/usr/local/bin/python", "python3": "/usr/local/bin/python3", "pip": "/usr/local/bin/pip", "bash": "/bin/bash", "ls": "/bin/ls"}
        return "".join(known[a] + "\n" for a in args if a in known)
    if name == "whoami":
        return "root\n"
    if name == "date":
        return datetime.now().strftime("%a %b %d %H:%M:%S %Y") + "\n"
    if name in ("true", "sleep", ":"):
        return ""
    if name == "false":
        raise _Fail("")
    if name in ("python", "python3"):
        if not args:
            state["action"] = "python"
            return ""
        if args[0] == "--version" or args[0] == "-V":
            return f"Python {sys.version.split()[0]}\n"
        if args[0] == "-m" and len(args) > 1:
            if args[1] in ("unittest", "pytest"):
                state["action"] = "tests"
                return ""
            if args[1] == "pip":
                return _ninety_cmd(root, cwd, ["pip"] + args[2:], stdin, state)
            raise _Fail(f"/usr/local/bin/python: No module named {args[1]}")
        if args[0] == "-c":
            code, path, argv0 = (args[1] if len(args) > 1 else ""), "<string>", "-c"
        else:
            path = need(args[0])
            if os.path.relpath(path, root).split(os.sep)[0] == "tests":
                state["action"] = "tests"
                return ""
            code = read_text(args[0])
            argv0 = args[0]
        old = sys.argv
        sys.argv = [argv0] + args[1:]
        here = os.getcwd()
        os.chdir(cwd)
        _ninety_flush()
        try:
            g = {"__name__": "__main__", "__file__": path}
            exec(compile(code, path, "exec"), g)
        except SystemExit as e:
            if e.code not in (None, 0):
                state["code"] = 1
        except BaseException as e:  # noqa: BLE001
            state["code"] = 1
            print("".join(traceback.format_exception(type(e), e, e.__traceback__.tb_next if e.__traceback__ else None)), end="", file=sys.stderr)
        finally:
            _ninety_flush()
            sys.argv = old
            try:
                os.chdir(here)
            except OSError:
                pass
        return ""
    if name in ("pip", "pip3"):
        sub = args[0] if args else ""
        if sub in ("list", "freeze"):
            from importlib import metadata
            rows = sorted({(d.metadata["Name"], d.version) for d in metadata.distributions() if d.metadata["Name"]}, key=lambda x: x[0].lower())
            if sub == "freeze":
                return "".join(f"{n}=={v}\n" for n, v in rows)
            w = max(len(n) for n, _ in rows)
            return f"{'Package':<{w}} Version\n{'-' * w} -------\n" + "".join(f"{n:<{w}} {v}\n" for n, v in rows)
        if sub == "show" and len(args) > 1:
            from importlib import metadata
            try:
                d = metadata.distribution(args[1])
            except Exception:  # noqa: BLE001
                raise _Fail(f"WARNING: Package(s) not found: {args[1]}")
            return f"Name: {d.metadata['Name']}\nVersion: {d.version}\nSummary: {d.metadata.get('Summary', '')}\n"
        if sub == "install":
            state["action"] = "pip"
            state["packages"] = [a for a in args[1:] if not a.startswith("-")]
            return ""
        if sub in ("--version", "-V"):
            return "pip 24.0 from /usr/local/lib/python3/site-packages/pip\n"
        return "Usage: pip <command> [options]\n\nCommands: install, list, freeze, show\n"
    if name in ("bash", "sh", "./main.sh") or name.endswith(".sh"):
        script = name if name.endswith(".sh") else (args[0] if args else "")
        if not script:
            raise _Fail(f"{name}: interactive shells are not available here. Run a command, or a script such as main.sh")
        if os.path.basename(script) == "main.sh":
            state["action"] = "tests"
            return ""
        text = read_text(script)
        out = io.StringIO()
        for line in text.splitlines():
            if line.strip() and not line.lstrip().startswith("#"):
                res = _ninety_shell(root, cwd, line, out=out)
                cwd = res["cwd"]
        return out.getvalue()
    if name in ("clear", "exit", "history", "reset"):
        state["action"] = "clear" if name == "reset" else name
        return ""
    if name == "help":
        return ("Commands: ls, cd, pwd, cat, head, tail, wc, grep, sort, uniq, find, du, echo, mkdir, touch, cp, mv, rm,\n"
                "python [file.py | -c code | -m unittest], pip [list | install | show], bash main.sh, clear, history, exit.\n"
                "Pipes (|), redirects (> and >>), and && work for these commands.\n")
    raise _Fail(f"bash: {name}: command not found")


def _ninety_shell(root, cwd, line, out=None):
    """Run one command line: commands joined by && or ;, each a pipeline with an optional > or >> redirect."""
    state = {"cwd": cwd, "action": None, "code": 0}
    write = (out.write if out is not None else sys.stdout.write)
    try:
        lex = shlex.shlex(line, posix=True, punctuation_chars=";&|<>")
        lex.whitespace_split = True
        tokens = list(lex)
    except ValueError as e:
        print(f"bash: syntax error: {e}", file=sys.stderr)
        return {"cwd": cwd, "code": 2}
    groups, cur = [], []
    for t in tokens:
        if t in (";", "&&"):
            groups.append((cur, t))
            cur = []
        else:
            cur.append(t)
    groups.append((cur, None))
    for tokens, sep in groups:
        if not tokens:
            continue
        state["code"] = 0
        redirect = None
        if ">" in tokens or ">>" in tokens:
            i = tokens.index(">>") if ">>" in tokens else tokens.index(">")
            redirect = (tokens[i], tokens[i + 1] if i + 1 < len(tokens) else "")
            tokens = tokens[:i]
        stages = [[]]
        for t in tokens:
            if t == "|":
                stages.append([])
            else:
                stages[-1].append(t)
        data = None
        try:
            for st in stages:
                if not st:
                    raise _Fail("bash: syntax error near unexpected token " + chr(96) + "|'")
                piped = redirect is not None or st is not stages[-1]
                if piped and st[0] in ("python", "python3"):
                    buf = io.StringIO()
                    old = sys.stdout
                    sys.stdout = buf
                    try:
                        _ninety_cmd(root, state["cwd"], st, data, state)
                    finally:
                        sys.stdout = old
                    data = buf.getvalue()
                else:
                    data = _ninety_cmd(root, state["cwd"], st, data, state)
            if redirect:
                target = _ninety_real(root, state["cwd"], redirect[1])
                with open(target, "a" if redirect[0] == ">>" else "w", encoding="utf-8") as fh:
                    fh.write(data or "")
            elif data:
                write(data)
        except _Fail as e:
            if str(e):
                print(str(e), file=sys.stderr)
            state["code"] = 1
        except FileExistsError as e:
            print(f"{tokens[0]}: {e.filename or e}: File exists", file=sys.stderr)
            state["code"] = 1
        except OSError as e:
            print(f"{tokens[0]}: {e.strerror or e}", file=sys.stderr)
            state["code"] = 1
        except Exception as e:  # noqa: BLE001
            print(f"{tokens[0]}: {type(e).__name__}: {e}", file=sys.stderr)
            state["code"] = 1
        if state["action"] in ("tests", "python", "pip", "clear", "exit", "history"):
            break
        if sep == "&&" and state["code"] != 0:
            break
    return state


def _ninety_term(root, cwd, line):
    os.makedirs(root, exist_ok=True)
    if not os.path.isdir(cwd):
        cwd = root
    _ninety_flush()
    state = _ninety_shell(root, cwd, line)
    _ninety_flush()
    return json.dumps({"cwd": state["cwd"], "vcwd": _ninety_vpath(root, state["cwd"]), "action": state.get("action"), "packages": state.get("packages", []), "code": state.get("code", 0)})


def _ninety_repl(key, cwd, src):
    """One line typed at the terminal's >>> prompt. more: true means Python waits for the rest of a block."""
    ns, buf = _REPL.get(key, (None, []))
    if ns is None:
        ns = {"__name__": "__main__"}
    buf.append(src)
    _REPL[key] = (ns, buf)
    source = "\n".join(buf)
    try:
        code = codeop.compile_command(source, "<stdin>", "single")
    except (SyntaxError, OverflowError, ValueError) as e:
        _REPL[key] = (ns, [])
        print("".join(traceback.format_exception_only(type(e), e)), end="", file=sys.stderr)
        return json.dumps({"more": False})
    if code is None:
        return json.dumps({"more": True})
    _REPL[key] = (ns, [])
    here = os.getcwd()
    try:
        os.chdir(cwd)
        exec(code, ns)
    except SystemExit:
        _REPL.pop(key, None)
        return json.dumps({"more": False, "exit": True})
    except BaseException as e:  # noqa: BLE001
        print("".join(traceback.format_exception(type(e), e, e.__traceback__.tb_next if e.__traceback__ else None)), end="", file=sys.stderr)
    finally:
        _ninety_flush()
        try:
            os.chdir(here)
        except OSError:
            pass
    return json.dumps({"more": False})


def _ninety_repl_end(key):
    _REPL.pop(key, None)
    return "{}"
`;

// Lets "from IPython.display import display" work in a cell. The notebook supplies display() itself.
const IPYTHON = {
  "__init__.py": "from .display import display\n\n\ndef get_ipython():\n    return None\n",
  "display.py": String.raw`import builtins


def display(*objs, **kw):
    builtins.display(*objs, **kw)


class HTML:
    def __init__(self, data=""):
        self.data = data

    def _repr_html_(self):
        return self.data

    def __repr__(self):
        return "<IPython.core.display.HTML object>"


class Markdown:
    def __init__(self, data=""):
        self.data = data

    def _repr_markdown_(self):
        return self.data

    def __repr__(self):
        return "<IPython.core.display.Markdown object>"


class Image:
    def __init__(self, data=None, filename=None, url=None, **kw):
        if filename:
            with open(filename, "rb") as fh:
                data = fh.read()
        self.data = data

    def _repr_png_(self):
        return self.data

    def __repr__(self):
        return "<IPython.core.display.Image object>"


def clear_output(wait=False):
    pass
`,
};

let py = null;
let fn = {}; // Python helpers, by short name
const slots = new Map(); // slot -> input files of the task
let chain = Promise.resolve(); // runs, checks, and console lines go one at a time

const post = (m) => self.postMessage(m);
const status = (state, text, extra = {}) => post({ type: "status", state, text, ...extra });
const tick = () => new Promise((r) => setTimeout(r, 0));

// ---- output: batched, capped, and silent while the checks run -----------------------------
let outRun = 0;
let outBuf = [];
let outChars = 0;
let outCapped = false;
let outFlushed = 0;
let muted = false;
const OUT_LIMIT = 400000;

// Raw writes from Python, cut into lines. A part line waits for the rest, or for flush().
const partial = { out: "", err: "" };
const decoders = { out: new TextDecoder(), err: new TextDecoder() };
function writer(kind) {
  return (buf) => {
    const text = partial[kind] + decoders[kind].decode(buf, { stream: true });
    const lines = text.split("\n");
    partial[kind] = lines.pop();
    for (const l of lines) out(kind, l);
    return buf.length;
  };
}

function flush() {
  for (const kind of ["out", "err"]) {
    if (partial[kind]) {
      const t = partial[kind];
      partial[kind] = "";
      out(kind, t);
    }
  }
  if (outBuf.length && outRun) post({ type: "out", run: outRun, lines: outBuf });
  outBuf = [];
  outFlushed = performance.now();
}

function out(kind, line) {
  if (!outRun || muted || outCapped) return;
  outChars += line.length + 1;
  if (outChars > OUT_LIMIT) {
    outCapped = true;
    outBuf.push(["note", "Output cut off here. Print less to see the rest."]);
    flush();
    return;
  }
  outBuf.push([kind, line]);
  if (outBuf.length >= 200 || performance.now() - outFlushed > 120) flush();
}

function beginOutput(run) {
  flush();
  outRun = run;
  outChars = 0;
  outCapped = false;
  muted = false;
}

function endOutput() {
  flush();
  outRun = 0;
}

// ---- start-up ---------------------------------------------------------------------------
const t0 = performance.now();

async function bootA() {
  status("loading", "Starting Python", { step: 1 });
  const { loadPyodide } = await import(CDN + "pyodide.mjs");
  py = await loadPyodide({ indexURL: CDN, stdout: (s) => out("out", s), stderr: (s) => out("err", s) });
  // Unbuffered output: a line that does not end yet still shows when a cell or a command finishes.
  try {
    // isatty keeps Python's line buffering, so output still streams while a long cell runs
    py.setStdout({ write: writer("out"), isatty: true });
    py.setStderr({ write: writer("err"), isatty: true });
  } catch {
    // older interface: whole lines only, which is still correct for print()
  }
  status("loading", "Loading pandas", { step: 2 });
  await py.loadPackage(["numpy", "pandas"], { messageCallback: () => {}, errorCallback: (m) => console.warn(m) });
  const res = await fetch(new URL("py/ninety_check.py" + QS, HERE));
  if (!res.ok) throw new Error("The checks file did not load.");
  py.FS.mkdirTree("/ninety");
  py.FS.writeFile("/ninety/ninety_check.py", await res.text());
  py.FS.mkdirTree("/work");
  py.FS.mkdirTree("/hidden");
  py.runPython(BOOT);
  py.globals.set("_ninety_post", (kind, data) => {
    flush();
    if (outRun) post({ type: "display", run: outRun, kind, data });
  });
  py.runPython(KERNEL);
  py.FS.mkdirTree("/ninety/IPython");
  for (const [name, text] of Object.entries(IPYTHON)) py.FS.writeFile("/ninety/IPython/" + name, text);
  for (const name of ["needs", "clean", "run", "grade", "console", "versions", "cell", "kreset", "complete", "tree", "fsop", "term", "repl", "repl_end"]) fn[name] = py.globals.get("_ninety_" + name);
  status("pandas", "pandas is ready. Loading scikit-learn", { step: 3, ms: Math.round(performance.now() - t0) });
}

async function bootB() {
  await py.loadPackage(["scipy", "scikit-learn"], { messageCallback: () => {}, errorCallback: (m) => console.warn(m) });
  status("pandas", "pandas is ready. Warming up scikit-learn", { step: 4 });
  for (const group of WARM) {
    await tick();
    py.runPython("import " + group);
  }
  let files = [];
  try {
    const lock = await (await fetch(CDN + "pyodide-lock.json")).json();
    // matplotlib loads on first use, but its files go into the offline copy now, so that charts work without a connection
    const names = new Set(Object.keys(py.loadedPackages));
    const add = (n) => {
      if (!lock.packages[n] || names.has(n)) return;
      names.add(n);
      lock.packages[n].depends.forEach(add);
    };
    add("matplotlib");
    const wheels = [...names].map((n) => lock.packages[n]?.file_name).filter(Boolean);
    files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json", ...wheels].map((f) => CDN + f);
  } catch {
    // the list only feeds the offline copy, so a miss here is harmless
  }
  status("ready", "Python is ready", { step: 5, ms: Math.round(performance.now() - t0), versions: JSON.parse(fn.versions()), files });
}

const readyA = bootA();
const readyB = readyA.then(bootB);
readyB.catch((err) => {
  const detail = String(err?.message || err);
  const text = /fetch|import|network|load/i.test(detail) ? "Python did not download. Check your connection, then try again" : "Python did not start";
  status("error", text, { detail });
});

// ---- files ------------------------------------------------------------------------------
function writeTree(root, files) {
  for (const [rel, text] of Object.entries(files)) {
    const full = root + "/" + rel;
    py.FS.mkdirTree(full.slice(0, full.lastIndexOf("/")));
    py.FS.writeFile(full, text);
  }
}

const folderOf = (slot) => "/work/" + slot;

function base64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// ---- operations -------------------------------------------------------------------------
const ops = {
  // Keep a task's input files, and write its hidden check data once.
  async prepare({ slot, files, hidden }) {
    await readyA;
    slots.set(slot, files);
    fn.clean("/hidden/" + slot);
    writeTree("/hidden/" + slot, hidden || {});
    return {};
  },

  // Run code in a fresh copy of the task folder. With a grader, run the checks afterwards.
  async run({ slot, code, grader, run }) {
    await readyA;
    const files = slots.get(slot);
    if (!files) return { missing: true };
    const needs = JSON.parse(fn.needs(code));
    const heavy = needs.heavy || (grader ? JSON.parse(fn.needs(grader)).heavy : false);
    if (heavy) {
      post({ type: "waiting", run, text: "Waiting for scikit-learn to finish loading" });
      await readyB;
    }
    if (needs.missing.length) {
      try {
        await py.loadPackagesFromImports(code, { messageCallback: () => {}, errorCallback: () => {} });
      } catch {
        // an import that can't be loaded fails in the run, with a normal Python error
      }
    }
    const folder = folderOf(slot);
    fn.clean(folder);
    writeTree(folder, files);
    beginOutput(run);
    post({ type: "started", run });
    let res;
    let result = null;
    try {
      res = JSON.parse(fn.run(slot, folder, code));
      flush();
      if (grader && !res.error) {
        post({ type: "checking", run });
        muted = true;
        result = JSON.parse(fn.grade(grader, folder, "/hidden/" + slot));
      }
    } finally {
      endOutput();
    }
    const inputs = new Set(Object.keys(files));
    res.files = res.files.filter((f) => f.path !== "solution.py").map((f) => ({ ...f, input: inputs.has(f.path) }));
    return { ...res, result };
  },

  // One console line, in the namespace of the last run.
  async console({ slot, src, run }) {
    await readyA;
    const needs = JSON.parse(fn.needs(src));
    if (needs.heavy) await readyB;
    beginOutput(run);
    try {
      return JSON.parse(fn.console(slot, folderOf(slot), src));
    } finally {
      endOutput();
    }
  },

  // ---- the notebook workspace: a folder that persists for the visit, and a kernel per folder ----
  // Write the task's files once per visit, or again on reset. The hidden check data is written every time.
  async setup({ slot, files, hidden, extra, reset }) {
    await readyA;
    const folder = folderOf(slot);
    const fresh = !!reset || !py.FS.analyzePath(folder).exists;
    if (fresh) {
      fn.clean(folder);
      writeTree(folder, files);
      writeTree(folder, extra || {});
    }
    if (reset) fn.kreset(slot);
    slots.set(slot, files);
    fn.clean("/hidden/" + slot);
    writeTree("/hidden/" + slot, hidden || {});
    py.runPython("import os; os.chdir('/')");
    return { fresh, tree: JSON.parse(fn.tree(folder)) };
  },

  // One notebook cell. Output streams back as "out" and "display" messages, in order.
  async cell({ slot, kid, code, count, run }) {
    await readyA;
    const needs = JSON.parse(fn.needs(code));
    if (needs.heavy) {
      post({ type: "waiting", run, text: "Waiting for scikit-learn to finish loading" });
      await readyB;
    }
    if (needs.missing.length) {
      try {
        await py.loadPackagesFromImports(code.split("\n").filter((l) => !/^\s*[%!]/.test(l)).join("\n"), { messageCallback: () => {}, errorCallback: () => {} });
      } catch {
        // an import that can't be loaded fails in the cell, with a normal Python error
      }
    }
    beginOutput(run);
    post({ type: "started", run });
    try {
      return JSON.parse(fn.cell(kid || slot, folderOf(slot), code, count));
    } finally {
      endOutput();
    }
  },

  async kreset({ slot, kid }) {
    await readyA;
    return JSON.parse(fn.kreset(kid || slot));
  },

  async complete({ slot, kid, text }) {
    await readyA;
    return JSON.parse(fn.complete(kid || slot, folderOf(slot), text));
  },

  // Run the checks against the folder as it is now: nothing is run first.
  async grade({ slot, grader }) {
    await readyA;
    if (JSON.parse(fn.needs(grader)).heavy) await readyB;
    const folder = folderOf(slot);
    if (!py.FS.analyzePath(folder).exists) return { missing: true };
    muted = true;
    try {
      return JSON.parse(fn.grade(grader, folder, "/hidden/" + slot));
    } finally {
      muted = false;
      py.runPython("import os; os.chdir('/')");
    }
  },

  async tree({ slot }) {
    await readyA;
    const folder = folderOf(slot);
    return py.FS.analyzePath(folder).exists ? JSON.parse(fn.tree(folder)) : [];
  },

  async write({ slot, path, text, b64 }) {
    await readyA;
    if (!path || path.split("/").includes("..")) throw new Error("That path is outside the task folder.");
    const full = folderOf(slot) + "/" + path;
    py.FS.mkdirTree(full.slice(0, full.lastIndexOf("/")));
    py.FS.writeFile(full, b64 != null ? Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) : text);
    return {};
  },

  // action: mkdir, touch, rm, or rename (with to). Not "op": that names the operation itself.
  async fsop({ slot, action, path, to }) {
    await readyA;
    return JSON.parse(fn.fsop(folderOf(slot), action, path, to || ""));
  },

  // One terminal line. pip install and the tests need this side's help, so they come back as an action.
  async term({ slot, cwd, line, run }) {
    await readyA;
    if (/\bpython/.test(line)) await readyB;
    const root = folderOf(slot);
    py.FS.mkdirTree(root);
    beginOutput(run);
    try {
      const res = JSON.parse(fn.term(root, cwd || root, line));
      if (res.action === "pip") {
        for (const name of res.packages) {
          const key = name.toLowerCase().replace(/_/g, "-");
          const have = Object.keys(py.loadedPackages).find((p) => p.toLowerCase() === key || (key === "sklearn" && p === "scikit-learn"));
          if (have) {
            out("out", `Requirement already satisfied: ${name}`);
            continue;
          }
          out("out", `Collecting ${name}`);
          flush();
          try {
            await py.loadPackage([key === "sklearn" ? "scikit-learn" : key], { messageCallback: () => {}, errorCallback: () => {} });
            if (!Object.keys(py.loadedPackages).some((p) => p.toLowerCase() === key)) throw new Error("not found");
            out("out", `Successfully installed ${name}`);
          } catch {
            out("err", `ERROR: Could not find a version that satisfies the requirement ${name}`);
            res.code = 1;
          }
        }
        res.action = null;
      }
      return res;
    } finally {
      endOutput();
    }
  },

  async repl({ key, cwd, src, run }) {
    await readyA;
    if (/import|sklearn/.test(src)) await readyB;
    beginOutput(run);
    try {
      return JSON.parse(fn.repl(key, cwd, src));
    } finally {
      endOutput();
    }
  },

  async replEnd({ key }) {
    await readyA;
    return JSON.parse(fn.repl_end(key));
  },

  // Read a file from a task folder, for the preview.
  async read({ slot, path, max = 400000 }) {
    await readyA;
    if (path.split("/").includes("..")) throw new Error("That path is outside the task folder.");
    const data = py.FS.readFile(folderOf(slot) + "/" + path);
    const head = data.subarray(0, max);
    const binary = head.subarray(0, 2000).includes(0);
    // a chart comes back as a picture for the preview
    const kind = /\.png$/i.test(path) ? "image/png" : /\.jpe?g$/i.test(path) ? "image/jpeg" : "";
    const image = kind && data.length <= 8e6 ? `data:${kind};base64,${base64(data)}` : "";
    return { text: binary ? "" : new TextDecoder().decode(head), bytes: data.length, truncated: data.length > max, binary, image };
  },
};

self.onmessage = (ev) => {
  const m = ev.data;
  chain = chain.then(async () => {
    try {
      const data = await ops[m.op](m);
      post({ type: "reply", id: m.id, ok: true, data });
    } catch (err) {
      const text = String(err?.message || err);
      post({ type: "reply", id: m.id, ok: false, error: text, fatal: /fatal|out of memory/i.test(text) });
    }
  });
};
