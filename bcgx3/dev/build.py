"""Assemble the content, check it, and write src/content.js.

Run from the bcgx3 folder:  python3 dev/build.py
Every case computes its own numbers and asserts them. checks.py adds rules on structure and wording."""
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))

import bugs as bugs_mod  # noqa: E402
import cases_a, cases_b, cases_c, cases_d, cases_e  # noqa: E402
import casemath  # noqa: E402
import cheat  # noqa: E402
import checks  # noqa: E402
import method  # noqa: E402
import plan  # noqa: E402
import principal  # noqa: E402
import probes as probes_mod  # noqa: E402
import videos  # noqa: E402
import words  # noqa: E402

ORDER = [cases_a.churn, cases_a.fraud, cases_b.fresh, cases_b.trucks, cases_b.recs, cases_c.voucher,
         cases_c.credit, cases_c.terminal, cases_d.assist, cases_d.claims, cases_d.agent, cases_d.hospital,
         cases_e.rescue, cases_e.markdown, cases_e.platform]
GROUPS = ["Predict and act", "Forecast and optimise", "Prove it", "Generative AI", "Final-round altitude", "Principal level"]
MINUTES = {"probes": 8, "sums": 6, "code": 4, "story": 10, "sprint": 15}


def main():
    cases = [f() for f in ORDER]
    assert len({c["id"] for c in cases}) == len(cases)
    for c in cases:
        checks.check_case(c, GROUPS, method.MOVES)
    assert sum(m["minutes"] for m in method.MOVES) == 40 and sum(method.SHORT.values()) == 30

    probes = probes_mod.probes()
    n = len(probes)
    probes += [dict(id=f"p{i:02d}", topic=t, q=q, a=a) for i, (t, q, a) in enumerate(principal.PROBES, n + 1)]
    assert len({p["q"] for p in probes}) == len(probes)
    lessons = plan.lessons()
    assert len({x["id"] for x in lessons}) == len(lessons)

    content = {
        "site": words.SITE,
        "parts": plan.PARTS,
        "lessons": lessons,
        "plan": plan.SESSIONS,
        "minutes": MINUTES,
        "sprints": plan.sprints(),
        "sheets": principal.SHEETS,
        "videos": videos.VIDEOS,
        "cheat": cheat.build(),
        "moves": method.MOVES,
        "format": method.FORMAT,
        "live": method.LIVE,
        "stories": method.STORIES + principal.STORIES,
        "groups": GROUPS,
        "cases": cases,
        "probes": probes,
        "numbers": casemath.build(),
        "bugs": bugs_mod.bugs(),
    }
    assert set(words.SITE["groupNotes"]) == set(GROUPS)
    assert sum(v["first"] for g in videos.VIDEOS for v in g["items"]) == 6 and sum(len(g["items"]) for g in videos.VIDEOS) == 25 and len(cases) == 15  # numbers written out in words.py
    checks.check_extras(content)
    checks.check_links(content)
    checks.check_plan(content)
    problems = checks.lint(content)
    if problems:
        print("\n".join(problems))
        sys.exit(1)
    checks.write(content, HERE.parent / "src" / "content.js")


if __name__ == "__main__":
    main()
