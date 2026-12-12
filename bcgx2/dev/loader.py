"""The starting notebook of a task with its files loaded: one cell with the imports, a read of every file in the task
folder into a short name, and a look at the first two rows of each; then 6 empty cells for the work; then a last cell
that saves the answer under the file names the task asks for.

A task's starter is its imports. This module adds the rest, so that a notebook opens with every file already in a data
frame, the typing starts at the question, and the output names are already right. customers.csv is c, shown with
display(c.head(2)). The last cell saves out, or tr and te for processed_train.csv and processed_test.csv, a chart from
fig, and a text answer from best. train and test are tr
and te, the two names that keep two letters. When two other files start with the same letter, the later one takes the
next free letter of its name: customers is c and churn is h. Numbered files keep their number: deliveries_1.csv to
deliveries_4.csv are d1 to d4.

Each file is read with the default options. A read gets an option only when the file would not land in columns without
it: a separator that is not a comma, or one JSON record on each line. Nested JSON is loaded as Python lists and dicts,
because how to flatten it is part of the question.

The cells travel as one string with a "# %%" line between them, the marker that Jupytext and VS Code use. The site
splits the string into notebook cells, empty ones included.

Nothing here is taken on trust. The build runs each first cell in the task folder, with warnings as errors, and checks
that every name is bound to what its read promises: a data frame with the columns of the file's header, or the nested data.
It then runs the last cell on stand-in answers and checks that it writes every output file, and nothing else.
"""
import ast
import builtins
import csv
import io
import json
import keyword
import re
from pathlib import PurePosixPath

HEAD = "# The files in the task folder."      # the comment of the earlier single-cell layout, kept for legacy_cell
CELL = "# %%"                                  # the line between two cells
RESERVED = {"f"}                               # the file handle of a nested JSON read
FIXED = {"train": "tr", "test": "te"}          # names that keep two letters, in every task
EMPTY = 6                                      # empty cells between the first cell and the last


def imported(starter):
    """The names that the imports of a starter bind: pd, np, train_test_split, and so on."""
    names = set()
    for node in ast.walk(ast.parse(starter)):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            names |= {(a.asname or a.name).split(".")[0] for a in node.names}
    return names


def series(inputs):
    """Numbered files that belong together: deliveries_1 to deliveries_4, sensor_2025_07 to sensor_2025_09.
    Returns {rel: (letter, number)} for every file whose name minus its last number is shared with another file."""
    groups = {}
    for rel in inputs:
        m = re.fullmatch(r"(.*?)(\d+)", PurePosixPath(rel).stem)
        if m and re.search(r"[a-z]", m.group(1).lower()):
            groups.setdefault(m.group(1).lower(), []).append((rel, int(m.group(2))))
    out = {}
    for base, members in groups.items():
        if len(members) > 1:
            letter = re.search(r"[a-z]", base).group()
            out.update({rel: (letter, n) for rel, n in members})
    return out


def letter_of(rel, taken, numbered, fixed=FIXED):
    """customers.csv is c, train.csv is tr, and test.csv is te. On a clash, the first letters of the later words, then the
    next letters of the name: order_items is i after orders, churn is h after customers. Numbered files are d1, d2."""
    stem = PurePosixPath(rel).stem.lower()
    if stem in fixed:
        assert fixed[stem] not in taken, f"{rel}: {fixed[stem]} is taken"
        return fixed[stem]
    if rel in numbered:
        letter, n = numbered[rel]
        name = f"{letter}{n}"
        assert name not in taken, f"{rel}: {name} is taken"
        return name
    words = [w for w in re.split(r"[^a-z]+", PurePosixPath(rel).stem.lower()) if w]
    assert words, f"{rel}: no letters to name this file by"
    cands = [words[0][0]] + [w[0] for w in words[1:]] + [ch for w in words[1:] for ch in w] + list(words[0]) + list("abcdeghijkmnpqrsuvwxyz")
    for ch in cands:
        if ch not in taken and ch not in RESERVED:
            return ch
    raise AssertionError(f"{rel}: no free letter")


def name_of(rel, taken):
    """The earlier layout's names: bookings.csv is bookings, data/train.csv is train. A name that would hide something
    else gets _df. Kept so that a notebook opened with that layout, and left untouched, is still known as a starter."""
    name = re.sub(r"\W", "_", PurePosixPath(rel).stem)
    if name[0].isdigit():
        name = "df_" + name
    if keyword.iskeyword(name) or hasattr(builtins, name) or name in taken:
        name += "_df"
    assert name.isidentifier() and name not in taken, f"{rel}: no free name for this file"
    return name


def separator(text):
    head = text.splitlines()[0]
    best = max(",;\t|", key=head.count)
    return best if head.count(best) else ","


def flat(text):
    """Is this JSON a list of records with plain values? Then pandas reads it straight into a data frame."""
    data = json.loads(text)
    return isinstance(data, list) and bool(data) and all(isinstance(r, dict) and not any(isinstance(v, (list, dict)) for v in r.values()) for r in data)


def plan(starter, inputs, short=True, fixed=FIXED):
    """One entry for each file: the name it is bound to, the lines that read it, and what the build expects to find."""
    taken = imported(starter) | RESERVED
    numbered = series(inputs)
    out = []
    for rel, text in inputs.items():
        ext = PurePosixPath(rel).suffix.lower()
        assert "'" not in rel and "\\" not in rel, f"{rel}: this path can't go inside quotes"
        var = letter_of(rel, taken, numbered, fixed) if short else name_of(rel, taken)
        taken.add(var)
        if ext == ".csv":
            sep = separator(text)
            columns = next(csv.reader(io.StringIO(text), delimiter=sep))
            lines = [f"{var} = pd.read_csv('{rel}')" if sep == "," else f"{var} = pd.read_csv('{rel}', sep={sep!r})"]
            out.append(dict(rel=rel, var=var, lines=lines, columns=columns))
        elif ext == ".jsonl":
            columns = list(json.loads(text.splitlines()[0]))
            out.append(dict(rel=rel, var=var, lines=[f"{var} = pd.read_json('{rel}', lines=True)"], columns=columns))
        elif ext == ".json" and flat(text):
            out.append(dict(rel=rel, var=var, lines=[f"{var} = pd.read_json('{rel}')"], columns=list(json.loads(text)[0])))
        elif ext == ".json":
            lines = [f"# {PurePosixPath(rel).name} is nested: lists and dicts.", f"with open('{rel}') as f:", f"    {var} = json.load(f)"]
            if short:
                lines[0] = "# nested: lists and dicts"
            out.append(dict(rel=rel, var=var, lines=lines, columns=None, kind=type(json.loads(text)).__name__))
        else:
            raise AssertionError(f"{rel}: no read for a {ext or 'file without an extension'}")
    return out


def imports_of(starter, files):
    imports = starter.strip()
    assert all(ln.startswith(("import ", "from ")) or not ln.strip() for ln in imports.splitlines()), "a starter is imports and nothing else"
    names = imported(imports)
    if "pd" not in names:
        imports = (imports + "\nimport pandas as pd").strip()
    if any(f["columns"] is None for f in files) and "json" not in names:
        imports = "import json\n\n" + imports
    return imports


def peek(f):
    """The cell after a read: the first two rows, or the first two items of nested data."""
    if f["columns"] is not None:
        return f"{f['var']}.head(2)"
    return f"{f['var']}[:2]" if f["kind"] == "list" else f"list({f['var']}.items())[:2]"


def first_cells(starter, inputs, fixed=FIXED):
    """The imports, then a read cell and a head(2) cell for each file, as one string with CELL lines between the cells.
    Returns the code and the plan it was built from."""
    files = plan(starter, inputs, fixed=fixed)
    cells = [imports_of(starter, files)]
    for f in files:
        cells += ["\n".join(f["lines"]), peek(f)]
    return f"\n{CELL}\n".join(cells) + "\n", files


def first_cell(starter, files):
    """The imports, every read, and a look at every file, in one cell."""
    reads = "\n".join(ln for f in files for ln in f["lines"])
    looks = "\n".join(f"display({peek(f)})" for f in files)
    return imports_of(starter, files) + "\n\n" + reads + "\n\n" + looks


def saver(outputs, files):
    """The last cell: one line, or block, for each output file, in the order the task lists them. A CSV of a split
    saves the frame that split was read into (processed_train.csv saves tr); any other CSV saves out, a chart saves fig,
    and a text file writes best."""
    by_split = {PurePosixPath(f["rel"]).stem.lower(): f["var"] for f in files}
    lines, names = [], set()
    for out in outputs:
        ext = PurePosixPath(out).suffix.lower()
        assert "'" not in out, f"{out}: this name can't go inside quotes"
        if ext == ".csv":
            split = next((s for s in ("train", "val", "test") if PurePosixPath(out).stem.lower() == f"processed_{s}"), None)
            var = by_split.get(split, "out") if split else "out"
            lines.append(f"{var}.to_csv('{out}', index=False)")
            names.add(var)
        elif ext == ".png":
            lines.append(f"fig.savefig('{out}')")
            names.add("fig")
        elif ext == ".txt":
            lines += [f"with open('{out}', 'w') as f:", "    f.write(best)"]
            names.add("best")
        else:
            raise AssertionError(f"{out}: no save line for {ext} files")
    return "\n".join(lines), names


def notebook(starter, inputs, outputs):
    """The starting notebook: the first cell, EMPTY empty cells, and the saving cell, as one string with CELL lines
    between the cells. Returns the code, the plan, and the saving cell with the names it saves."""
    files = plan(starter, inputs)
    save, names = saver(outputs, files)
    cells = [first_cell(starter, files)] + [""] * EMPTY + [save]
    return f"\n{CELL}\n".join(cells) + "\n", files, save, names


def stand_ins(names):
    """Code that binds every name the saving cell needs, to something it can save."""
    out = []
    if "out" in names:
        out.append("out = pd.DataFrame({'answer': [1]})")
    if "fig" in names:
        out += ["import matplotlib", "matplotlib.use('Agg')", "import matplotlib.pyplot as plt", "fig = plt.figure()"]
    if "best" in names:
        out.append("best = 'model'")
    return "\n".join(out) + "\n"


def legacy(starter, inputs, outputs):
    """The starting code of every earlier layout, word for word, so that the site still knows an untouched notebook
    opened with one of them as a starter, and replaces it: the single cell with full names (10 December), the
    one-letter cells with train as t and test as e (11 December), and the cells with tr and te and a head(2) cell after
    each read (11 December). Layouts that match today's, or each other, are left out."""
    files = plan(starter, inputs, short=False)
    one_cell = imports_of(starter, files) + "\n\n" + HEAD + "\n" + "\n".join(ln for f in files for ln in f["lines"]) + "\n\n"
    now = notebook(starter, inputs, outputs)[0]
    out = []
    for code in (one_cell, first_cells(starter, inputs, fixed={})[0], first_cells(starter, inputs)[0]):
        if code != now and code not in out:
            out.append(code)
    return out


def proof(files):
    """Code for the build to run after the first cell: every name holds what the read promised."""
    out = []
    for f in files:
        if f["columns"] is None:
            out.append(f"assert type({f['var']}).__name__ == {f['kind']!r} and len({f['var']}) > 0, {f['var']!r}")
        else:
            out.append(f"assert isinstance({f['var']}, pd.DataFrame) and len({f['var']}) > 0 and list({f['var']}.columns) == {f['columns']!r}, {f['var']!r}")
    return "\n".join(out) + "\n"
