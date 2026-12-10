"""The first cell of a notebook with the task files loaded: the imports, then one read for every file in the task folder.

A task's starter is its imports. This module adds the reads, so that a notebook opens with bookings, customers, train, and
test already in data frames, and the typing starts at the question. Each file is read with the default options. A read
gets an option only when the file would not land in columns without it: a separator that is not a comma, or one JSON
record on each line. Nested JSON is loaded as Python lists and dicts, because how to flatten it is part of the question.

Nothing here is taken on trust. The build runs each first cell in the task folder, with warnings as errors, and checks
that every name is bound to what its read promises: a data frame with the columns of the file's header, or the nested data.
"""
import ast
import builtins
import csv
import io
import json
import keyword
import re
from pathlib import PurePosixPath

HEAD = "# The files in the task folder."      # short, like every line here: a cell in the notebook is narrow


def imported(starter):
    """The names that the imports of a starter bind: pd, np, train_test_split, and so on."""
    names = set()
    for node in ast.walk(ast.parse(starter)):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            names |= {(a.asname or a.name).split(".")[0] for a in node.names}
    return names


def name_of(rel, taken):
    """bookings.csv is bookings, data/train.csv is train. A name that would hide something else gets _df."""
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


def plan(starter, inputs):
    """One entry for each file: the name it is bound to, the lines that read it, and what the build expects to find."""
    taken = imported(starter) | {"f"}
    out = []
    for rel, text in inputs.items():
        ext = PurePosixPath(rel).suffix.lower()
        assert "'" not in rel and "\\" not in rel, f"{rel}: this path can't go inside quotes"
        var = name_of(rel, taken)
        taken.add(var)
        if ext == ".csv":
            sep = separator(text)
            columns = next(csv.reader(io.StringIO(text), delimiter=sep))
            lines = [f"{var} = pd.read_csv('{rel}')" if sep == "," else f"{var} = pd.read_csv('{rel}', sep={sep!r})"]
            out.append(dict(var=var, lines=lines, columns=columns))
        elif ext == ".jsonl":
            columns = list(json.loads(text.splitlines()[0]))
            out.append(dict(var=var, lines=[f"{var} = pd.read_json('{rel}', lines=True)"], columns=columns))
        elif ext == ".json" and flat(text):
            out.append(dict(var=var, lines=[f"{var} = pd.read_json('{rel}')"], columns=list(json.loads(text)[0])))
        elif ext == ".json":
            lines = [f"# {PurePosixPath(rel).name} is nested: lists and dicts.", f"with open('{rel}') as f:", f"    {var} = json.load(f)"]
            out.append(dict(var=var, lines=lines, columns=None, kind=type(json.loads(text)).__name__))
        else:
            raise AssertionError(f"{rel}: no read for a {ext or 'file without an extension'}")
    return out


def first_cell(starter, inputs):
    """The imports of the task, then the reads. Returns the code and the plan it was built from."""
    files = plan(starter, inputs)
    imports = starter.strip()
    assert all(ln.startswith(("import ", "from ")) or not ln.strip() for ln in imports.splitlines()), "a starter is imports and nothing else"
    names = imported(imports)
    if "pd" not in names:
        imports = (imports + "\nimport pandas as pd").strip()
    if any(f["columns"] is None for f in files) and "json" not in names:
        imports = "import json\n\n" + imports
    code = imports + "\n\n" + HEAD + "\n" + "\n".join(ln for f in files for ln in f["lines"]) + "\n\n"
    return code, files


def proof(files):
    """Code for the build to run after the first cell: every name holds what the read promised."""
    out = []
    for f in files:
        if f["columns"] is None:
            out.append(f"assert type({f['var']}).__name__ == {f['kind']!r} and len({f['var']}) > 0, {f['var']!r}")
        else:
            out.append(f"assert isinstance({f['var']}, pd.DataFrame) and len({f['var']}) > 0 and list({f['var']}.columns) == {f['columns']!r}, {f['var']!r}")
    return "\n".join(out) + "\n"
