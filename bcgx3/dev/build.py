"""Assemble the content, check it, and write src/content.js.

Run from the bcgx3 folder:  python3 dev/build.py
Every case computes its own numbers and asserts them. This script adds checks on structure and wording."""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))

import bugs as bugs_mod  # noqa: E402
import cases_a, cases_b, cases_c, cases_d  # noqa: E402
import casemath  # noqa: E402
import cheat  # noqa: E402
import method  # noqa: E402
import plan  # noqa: E402
import probes as probes_mod  # noqa: E402

ORDER = [cases_a.churn, cases_a.fraud, cases_b.fresh, cases_b.trucks, cases_b.recs, cases_c.voucher,
         cases_c.credit, cases_c.terminal, cases_d.assist, cases_d.claims, cases_d.agent, cases_d.hospital]
GROUPS = ["Predict and act", "Forecast and optimise", "Prove it", "Generative AI", "Final-round altitude"]
MOVE_KEYS = [m["key"] for m in method.MOVES]

BANNED = [("\u2014", "em dash"), ("\u2013", "en dash"), ("$", "dollar sign"), ("!", "exclamation mark"),
          ("BCG", "firm name"), ("CodeSignal", "platform name")]
FILLER = re.compile(r"\b(simply|just|please note|basically|obviously|of course)\b", re.I)


def walk(node, path=""):
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for k, v in node.items():
            yield from walk(v, f"{path}.{k}")
    elif isinstance(node, (list, tuple)):
        for i, v in enumerate(node):
            yield from walk(v, f"{path}[{i}]")


def lint(content):
    problems = []
    for path, text in walk(content):
        in_code = re.search(r"\.bugs\[\d+\]\.(code|fixed)\[", path)
        if path.startswith(".cheat"):
            text = re.sub(r"</?(b|mark|code)>", "", text).replace("&gt;", ">").replace("&lt;", "<").replace("&amp;", "&")
        for bad, name in BANNED:
            if bad in text and not (in_code and bad == "!"):
                problems.append(f"{name} at {path}: {text[:80]}")
        if not in_code and FILLER.search(text):
            problems.append(f"filler word at {path}: {text[:80]}")
        if "  " in text and not in_code:
            problems.append(f"double space at {path}: {text[:80]}")
    return problems


def check_case(c):
    assert c["group"] in GROUPS, c["id"]
    assert 7 <= len(c["stages"]) <= 8, c["id"]
    assert c["stages"][0]["move"] == "C" and c["stages"][-1]["move"] == "S", c["id"]
    assert c["stages"][-1].get("model"), c["id"]
    assert any(s.get("calc") for s in c["stages"]), c["id"]
    for s in c["stages"]:
        assert s["move"] in MOVE_KEYS, (c["id"], s["move"])
        assert 4 <= len(s["points"]) <= 6, (c["id"], s["title"], len(s["points"]))
        for p in s["points"]:
            assert len(p["t"]) <= 330, (c["id"], p["t"])
        if s.get("calc"):
            for part in s["calc"]["parts"]:
                assert part["answer"] == part["answer"], c["id"]  # not NaN
        if s.get("exhibit"):
            width = len(s["exhibit"]["cols"])
            assert all(len(r) == width for r in s["exhibit"]["rows"]), (c["id"], s["title"])


MINUTES = {"probes": 8, "sums": 6, "code": 4, "story": 10, "sprint": 15, "case": 40, "mock": 40}


def check_plan(sessions, cases, lessons, bugs, stories, sprints):
    ids = {"case": {c["id"] for c in cases}, "mock": {c["id"] for c in cases}, "lesson": {x["id"] for x in lessons},
           "code": {b["id"] for b in bugs}, "story": {x["id"] for x in stories}, "sprint": {x["id"] for x in sprints}}
    seen = []
    for s in sessions:
        assert 3 <= len(s["items"]) <= 10, s["title"]
        for it in s["items"]:
            if it["kind"] in ids:
                assert it["id"] in ids[it["kind"]], it
                seen.append((it["kind"], it["id"]))
    assert len(seen) == len(set(seen)), "an item is in the plan twice"
    planned = {i for k, i in seen if k in ("case", "mock")}
    assert planned == ids["case"], ids["case"] - planned
    assert {i for k, i in seen if k == "lesson"} == ids["lesson"]
    assert {i for k, i in seen if k == "code"} == ids["code"]


def main():
    cases = [f() for f in ORDER]
    ids = [c["id"] for c in cases]
    assert len(set(ids)) == len(ids)
    for c in cases:
        check_case(c)
    total = sum(m["minutes"] for m in method.MOVES)
    assert total == 40, total

    probes = probes_mod.probes()
    assert len({p["q"] for p in probes}) == len(probes)
    numbers = casemath.build()
    bug_list = bugs_mod.bugs()

    lessons = plan.lessons()
    sprints = plan.sprints()
    assert len({x["id"] for x in lessons}) == len(lessons)
    check_plan(plan.SESSIONS, cases, lessons, bug_list, method.STORIES, sprints)
    sheet = cheat.build()

    content = {
        "parts": plan.PARTS,
        "lessons": lessons,
        "plan": plan.SESSIONS,
        "minutes": MINUTES,
        "sprints": sprints,
        "cheat": sheet,
        "moves": method.MOVES,
        "patterns": [dict(zip(["name", "eg", "predict", "start", "judge", "watch"], row)) for row in method.PATTERNS],
        "format": method.FORMAT,
        "senior": method.SENIOR,
        "live": method.LIVE,
        "stories": method.STORIES,
        "groups": GROUPS,
        "cases": cases,
        "probes": probes,
        "numbers": numbers,
        "bugs": bug_list,
    }
    problems = lint(content)
    if problems:
        print("\n".join(problems))
        sys.exit(1)

    out = HERE.parent / "src" / "content.js"
    out.write_text("// Generated by dev/build.py. Do not edit by hand.\nexport const CONTENT = "
                   + json.dumps(content, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    words = sum(len(t.split()) for _, t in walk(content))
    kinds = sorted({x["kind"] for x in numbers})
    print(f"cases {len(cases)}, stages {sum(len(c['stages']) for c in cases)}, points {sum(len(s['points']) for c in cases for s in c['stages'])}")
    print(f"probes {len(probes)}, number drills {len(numbers)} in {len(kinds)} kinds, code drills {len(bug_list)}, words {words}")
    print(f"lessons {len(lessons)}, sessions {len(plan.SESSIONS)}, sprints {len(sprints)}, cheatsheet cards {sum(len(x['cards']) for x in sheet['sections'])}")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
