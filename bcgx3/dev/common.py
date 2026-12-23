"""Helpers shared by the content files. Every number shown in a case is computed here or in
the case function, so the text and the arithmetic cannot drift apart."""


def n(x, d=0):
    return f"{x:,.{d}f}"


def sgd(x, d=0):
    return f"SGD {x:,.{d}f}"


def mil(x, d=1):
    """SGD amount in millions, as words."""
    return f"SGD {x / 1e6:,.{d}f} million"


def pct(x, d=0):
    return f"{x * 100:.{d}f}%"


def P(text, detail=None):
    """One point of a strong answer. `detail` is the extra line shown under it."""
    return {"t": text, "d": detail} if detail else {"t": text}


def stage(move, title, ask, points, probe=None, exhibit=None, calc=None, model=None):
    s = {"move": move, "title": title, "ask": ask, "points": points}
    if probe:
        s["probe"] = {"q": probe[0], "a": probe[1]}
    if exhibit:
        s["exhibit"] = exhibit
    if calc:
        s["calc"] = calc
    if model:
        s["model"] = model
    return s


def part(label, answer, unit, how, d=0, tol=0.02):
    """One numeric answer of a calculation. `tol` is the relative error accepted."""
    return {"label": label, "answer": round(answer, 6), "unit": unit, "how": how, "d": d, "tol": tol}


def bars(title, series, rows, unit=None, d=0, note=None):
    """A bar chart with one or two series. rows: [label, value, value]."""
    ex = {"kind": "bars", "title": title, "series": series, "rows": rows, "d": d}
    return {**ex, **({"unit": unit} if unit else {}), **({"note": note} if note else {})}


def waterfall(title, rows, unit=None, d=0, note=None):
    """rows: [label, value, "total" or "step"]."""
    ex = {"kind": "waterfall", "title": title, "rows": rows, "d": d}
    return {**ex, **({"unit": unit} if unit else {}), **({"note": note} if note else {})}


def table(title, cols, rows, note=None):
    t = {"title": title, "cols": cols, "rows": rows}
    if note:
        t["note"] = note
    return t


def near(a, b, tol=1e-6):
    assert abs(a - b) <= tol * max(1, abs(b)), (a, b)
