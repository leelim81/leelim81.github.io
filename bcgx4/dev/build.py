"""Assemble the business case content, check it, and write src/content.js.

Run from the bcgx4 folder:  python3 dev/build.py
Helpers and checks are shared with the technical case site in ../bcgx3/dev."""
import sys
from pathlib import Path

HERE = Path(__file__).parent
SHARED = HERE.parent.parent / "bcgx3" / "dev"
sys.path[:0] = [str(HERE), str(SHARED)]

import biz_cases_a as a  # noqa: E402
import biz_cases_b as b  # noqa: E402
import biz_cheat  # noqa: E402
import biz_drills  # noqa: E402
import biz_method as method  # noqa: E402
import biz_videos  # noqa: E402
import biz_words  # noqa: E402
import checks  # noqa: E402

ORDER = [a.courier, a.service, a.compressor, a.hotel, a.scribe, b.portfolio, b.pilots, b.buildbuy, b.ceo, b.diligence]
GROUPS = ["Fix the profit", "Grow", "Invest in AI", "Partner conversation"]


def main():
    cases = [f() for f in ORDER]
    assert len({c["id"] for c in cases}) == len(cases) == 10
    for c in cases:
        checks.check_case(c, GROUPS, method.MOVES)
        assert [s["move"] for s in c["stages"]] == list("SOLLVEIT"), c["id"]
    assert sum(m["minutes"] for m in method.MOVES) == 30 and sum(method.LONG.values()) == 40
    vids = [v for g in biz_videos.VIDEOS for v in g["items"]]
    assert len(vids) == 19 and sum(v["first"] for v in vids) == 6  # numbers written out in biz_words.py
    probes = [dict(id=f"q{i:02d}", topic=t, q=q, a=x) for i, (t, q, x) in enumerate(biz_drills.PROBES, 1)]
    assert len({p["q"] for p in probes}) == len(probes)
    content = {
        "site": biz_words.SITE,
        "parts": method.PARTS,
        "lessons": method.lessons(),
        "plan": method.SESSIONS,
        "minutes": {"probes": 8, "sums": 6, "code": 4, "story": 10, "sprint": 15},
        "sprints": [],
        "sheets": biz_drills.sheets(),
        "videos": biz_videos.VIDEOS,
        "cheat": biz_cheat.build(),
        "moves": method.MOVES,
        "format": method.FORMAT,
        "live": {"steps": []},
        "stories": method.STORIES,
        "groups": GROUPS,
        "cases": cases,
        "probes": probes,
        "numbers": biz_drills.sums(),
        "bugs": [],
    }
    assert set(biz_words.SITE["groupNotes"]) == set(GROUPS)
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
