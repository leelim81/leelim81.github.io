"""Tasks whose answer is one table, and sometimes a chart.

The exploratory analysis tasks (ex_eda.py) and the querying tasks (ex_query.py) use this factory. The checks compare
the saved table with the reference output: file, index column, columns, one row per key, whole numbers, every value
(hidden, as on the real platform), the row order when the task asks for one, and the chart when there is one.

Every task lists wrong solutions. The factory runs each one and records which checks catch it, and stops the build
when a wrong solution passes every check.
"""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

from common import code, cols, csv_text, html

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "py"))
import ninety_check  # noqa: E402

GRADER = code('''
    import numpy as np
    import pandas as pd

    OUT = __OUT__
    COLUMNS = __COLUMNS__
    KEY = __KEY__
    DECIMALS = __DECIMALS__
    INTS = __INTS__
    ORDER_HINT = __ORDER_HINT__
    CHART = __CHART__
    N = __NAMES__
    FEWER, MORE, VALUES_HINT = __HINTS__


    def chart(c):
        p = c.work / CHART
        if not p.is_file():
            return c.check(N['chart'], False, f'There is no file named {CHART}.',
                           'Save the figure with plt.savefig(' + repr(CHART) + ') before the script ends.')
        data = p.read_bytes()
        if data[:8] != b'\\x89PNG\\r\\n\\x1a\\n':
            return c.check(N['chart'], False, f'{CHART} is not a PNG image.',
                           'plt.savefig picks the format from the file name, so end the name with .png.')
        w, h = int.from_bytes(data[16:20], 'big'), int.from_bytes(data[20:24], 'big')
        c.check(N['chart'], w >= 200 and h >= 150 and len(data) > 4000,
                f'{CHART} is {w} by {h} pixels and {len(data):,} bytes, which looks empty.',
                'Draw the data on the axes before you save the figure.')


    def grade(c):
        plan = [f'{OUT} is saved in the task folder', f'{OUT} has no index column', N['cols'], N['rows']]
        if INTS:
            plan.append(N['ints'])
        plan.append((N['values'], True))
        if ORDER_HINT:
            plan.append(N['order'])
        if CHART:
            plan.append(N['chart'])
        c.plan(*plan)
        got = c.output(OUT)
        if got is not None and c.columns(N['cols'], got, COLUMNS):
            exp = c.expected(OUT)
            aligned = c.rows(N['rows'], got, exp, KEY, fewer=FEWER, more=MORE, what=N['what'])
            if aligned is not None:
                if INTS:
                    c.integers(N['ints'], got, INTS)
                c.values(N['values'], [(OUT, aligned, exp)], [x for x in COLUMNS if x not in KEY],
                         key=KEY, decimals=DECIMALS, hint=VALUES_HINT)
                if ORDER_HINT:
                    c.order(N['order'], got, exp, KEY, ORDER_HINT)
        if CHART:
            chart(c)
''')


def _run(source, folder, strict=False):
    """Run a script the way dev/build.py does: a warning stops it, which is an error for the reference solution."""
    old = os.getcwd()
    os.chdir(folder)
    try:
        with contextlib.redirect_stdout(io.StringIO()), warnings.catch_warnings():
            warnings.simplefilter("error")
            warnings.filterwarnings("ignore", category=ResourceWarning)
            try:
                exec(compile(source, "script.py", "exec"), {"__name__": "__main__"})
            except Warning:
                if strict:
                    raise
    finally:
        os.chdir(old)
        if "matplotlib.pyplot" in sys.modules:
            sys.modules["matplotlib.pyplot"].close("all")


def _write(folder, files):
    for rel, text in files.items():
        p = Path(folder) / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)


def _fails(ex):
    """Run the reference and every wrong solution, and record the checks that catch each wrong one."""
    tmp = Path(tempfile.mkdtemp(prefix="ninety-wrong-"))
    try:
        ref, hidden = tmp / "ref", tmp / "hidden"
        for d in (ref, hidden):
            d.mkdir()
        _write(ref, ex["inputs"])
        _run(ex["solution"], ref, strict=True)
        _write(hidden, {f"expected/{rel}": (ref / rel).read_text() for rel in ex["expect"]})
        good = json.loads(ninety_check.run_grader(ex["grader"], str(ref), str(hidden)))
        assert all(i["status"] == "pass" for i in good["items"]), (ex["id"], good["items"])
        for v in ex["variants"]:
            work = tmp / v["name"]
            work.mkdir()
            _write(work, ex["inputs"])
            _run(v["code"], work)
            res = json.loads(ninety_check.run_grader(ex["grader"], str(work), str(hidden)))
            v["fails"] = [i["name"] for i in res["items"] if i["status"] == "fail"]
            assert v["fails"], f"{ex['id']}: the wrong solution {v['name']!r} passes every check"
            v["caught_by"] = v["fails"][0]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def spec(rows, order, rounding="", chart=""):
    """The output table: (column, type, meaning) rows, then the sort order, rounding, and chart sentences."""
    body = "".join(f"<tr><td><code>{n}</code></td><td>{t}</td><td>{m}</td></tr>" for n, t, m in rows)
    table = ('<table class="schema"><thead><tr><th>Column</th><th>Type</th><th>Meaning</th></tr></thead>'
             f"<tbody>{body}</tbody></table>")
    extra = "".join(f"<p>{s}</p>" for s in (order, rounding, chart) if s)
    return table + extra


def table_task(*, id, module, title, story, minutes, inputs, output, columns, key, solution, oracle, desc, hints, wrong,
               decimals=None, ints=(), order_hint="", chart=None, names=None, what="row", fewer="", more="",
               values_hint="", notes="", starter="import pandas as pd\n\n", oracle_texts=False):
    """inputs: {file name: DataFrame or text}. key: the column or columns that name a row.
    order_hint: set when the rows must follow the expected order; it is the hint shown when they don't.
    chart: the PNG file the task also asks for. wrong: [(name, code)].
    oracle gets {name without .csv: DataFrame}, or with oracle_texts the files as text, for files that pandas can't read as they are."""
    keys = [key] if isinstance(key, str) else list(key)
    n = {"cols": "Columns match the spec, in order", "rows": f"One {what} per {' and '.join(keys)}" if what == "row" else f"One row per {what}",
         "ints": f"{', '.join(ints)} {'is a whole number' if len(ints) == 1 else 'are whole numbers'}",
         "values": "Every value is right", "order": "Rows are in the requested order", "chart": f"{chart} is saved as a chart",
         "what": what}
    n.update(names or {})
    grader = GRADER
    for k, v in (("__OUT__", output), ("__COLUMNS__", list(columns)), ("__KEY__", keys), ("__DECIMALS__", decimals or {}),
                 ("__INTS__", list(ints)), ("__ORDER_HINT__", order_hint), ("__CHART__", chart), ("__NAMES__", n),
                 ("__HINTS__", (fewer, more, values_hint))):
        grader = grader.replace(k, repr(v))
    files = {name: (df if isinstance(df, str) else csv_text(df)) for name, df in inputs.items()}
    assert len(hints) == 3, id
    ex = dict(id=id, module=module, title=title, story=story, minutes=minutes, inputs=files, outputs=[output] + ([chart] if chart else []),
              hidden={}, expect=[output], align=keys, desc=html(desc), starter=starter, solution=code(solution), grader=grader,
              hints=list(hints), variants=[dict(name=nm, hint="", code=code(src)) for nm, src in wrong],
              oracle=(lambda texts, f=oracle: {output: f(texts)}) if oracle_texts else
                     (lambda texts, f=oracle: {output: f({k[:-4]: pd.read_csv(io.StringIO(v)) for k, v in texts.items() if k.endswith(".csv")})}),
              oracle_decimals=decimals or {}, notes=notes)
    _fails(ex)
    return ex


__all__ = ["table_task", "spec", "cols", "csv_text", "np", "pd"]


FRAMES_GRADER = code('''
    OUTS = __OUTS__
    COLUMNS = __COLUMNS__
    KEY = __KEY__
    DECIMALS = __DECIMALS__
    INTS = __INTS__
    N = __NAMES__
    VALUES_HINT = __VALUES_HINT__


    def grade(c):
        plan = []
        for rel in OUTS:
            plan += [f'{rel} is saved in the task folder', f'{rel} has no index column']
        plan += [N['cols'], N['rows']]
        if INTS:
            plan.append(N['ints'])
        plan += [(N['train'], True), (N['test'], True)]
        c.plan(*plan)
        pairs = c.frames(OUTS, N['cols'], N['rows'], KEY)
        if pairs is None:
            return
        if INTS:
            c.integers(N['ints'], pairs[0][1], INTS) and c.integers(N['ints'], pairs[1][1], INTS)
        cols = [x for x in COLUMNS if x != KEY]
        c.values(N['train'], pairs[:1], cols, key=KEY, decimals=DECIMALS, hint=VALUES_HINT)
        c.values(N['test'], pairs[1:], cols, key=KEY, decimals=DECIMALS, hint=VALUES_HINT)
''')


def frames_task(*, id, module, title, story, minutes, inputs, outputs, columns, key, solution, oracle, desc, hints, wrong,
                decimals=None, ints=(), names=None, values_hint="", notes="", starter="import pandas as pd\n\n"):
    """A processing task: train and test go in, both come out with the same rows in the same order.
    outputs: [train file, test file]. key: the id column that keeps the row order. oracle gets {path: DataFrame} and returns
    {output: DataFrame}."""
    n = {"cols": "Columns match the spec, in order", "rows": "Rows and row order are unchanged",
         "ints": f"{', '.join(ints)} {'is a whole number' if len(ints) == 1 else 'are whole numbers'}",
         "train": "Every value in the train file is right", "test": "Every value in the test file uses train statistics"}
    n.update(names or {})
    grader = FRAMES_GRADER
    for k, v in (("__OUTS__", list(outputs)), ("__COLUMNS__", list(columns)), ("__KEY__", key), ("__DECIMALS__", decimals or {}),
                 ("__INTS__", list(ints)), ("__NAMES__", n), ("__VALUES_HINT__", values_hint)):
        grader = grader.replace(k, repr(v))
    files = {name: (df if isinstance(df, str) else csv_text(df)) for name, df in inputs.items()}
    assert len(hints) == 3, id
    ex = dict(id=id, module=module, title=title, story=story, minutes=minutes, inputs=files, outputs=list(outputs),
              hidden={}, expect=list(outputs), align=None, desc=html(desc), starter=starter, solution=code(solution), grader=grader,
              hints=list(hints), variants=[dict(name=nm, hint="", code=code(src)) for nm, src in wrong],
              oracle=lambda texts, f=oracle: f({k: pd.read_csv(io.StringIO(v)) for k, v in texts.items() if k.endswith(".csv")}),
              oracle_decimals=decimals or {}, notes=notes)
    _fails(ex)
    return ex
