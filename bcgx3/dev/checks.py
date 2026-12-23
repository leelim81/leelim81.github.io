"""Checks shared by the two case sites: wording, case structure, exercises, videos, and the plan."""
import json
import re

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
        # a video's title and channel are its real name, so the firm-name and filler rules do not apply to them
        named = re.search(r"\.videos\[\d+\]\.items\[\d+\]\.(title|channel)$", path)
        if path.startswith(".cheat"):
            text = re.sub(r"</?(b|mark|code)>", "", text).replace("&gt;", ">").replace("&lt;", "<").replace("&amp;", "&")
        for bad, name in BANNED:
            if bad in text and not (in_code and bad == "!") and not (named and name == "firm name"):
                problems.append(f"{name} at {path}: {text[:80]}")
        if not in_code and not named and FILLER.search(text):
            problems.append(f"filler word at {path}: {text[:80]}")
        if "  " in text and not in_code:
            problems.append(f"double space at {path}: {text[:80]}")
    return problems


def check_exhibit(ex, where):
    kind = ex.get("kind", "table")
    if kind == "table":
        assert all(len(r) == len(ex["cols"]) for r in ex["rows"]), where
    elif kind == "bars":
        assert 1 <= len(ex["series"]) <= 2 and all(len(r) == len(ex["series"]) + 1 for r in ex["rows"]), where
    else:
        assert kind == "waterfall", where
        run = 0
        for label, value, step in ex["rows"]:
            if step == "total":
                assert label == ex["rows"][0][0] or abs(run - value) < 0.051, (where, label, run, value)
                run = value
            else:
                run += value


def check_case(c, groups, moves):
    keys = [m["key"] for m in moves]
    assert c["group"] in groups, c["id"]
    assert 7 <= len(c["stages"]) <= 8, c["id"]
    assert c["stages"][0]["move"] == keys[0] and c["stages"][-1]["move"] == keys[-1], c["id"]
    assert c["stages"][-1].get("model"), c["id"]
    assert any(s.get("calc") for s in c["stages"]), c["id"]
    assert sum(1 for s in c["stages"] if s.get("probe")) >= 2, c["id"]  # a case you lead is interrupted twice
    for s in c["stages"]:
        assert s["move"] in keys, (c["id"], s["move"])
        assert 4 <= len(s["points"]) <= 6, (c["id"], s["title"], len(s["points"]))
        for p in s["points"]:
            assert len(p["t"]) <= 330, (c["id"], p["t"])
        for part in s.get("calc", {}).get("parts", []):
            assert part["answer"] == part["answer"], c["id"]  # not NaN
        if s.get("exhibit"):
            check_exhibit(s["exhibit"], (c["id"], s["title"]))
    assert all(p.get("d") for p in c["stages"][0]["points"]), (c["id"], "every opening question needs a reply")


def check_extras(content):
    ids = [x["id"] for g in content["sheets"] for x in g["items"]]
    assert len(ids) == len(set(ids))
    for g in content["sheets"]:
        for x in g["items"]:
            assert 4 <= len(x["points"]) <= 7, x["id"]
            if x.get("exhibit"):
                check_exhibit(x["exhibit"], x["id"])
    vids = [v for g in content["videos"] for v in g["items"]]
    assert len({v["id"] for v in vids}) == len(vids)
    for v in vids:
        assert re.fullmatch(r"[\w-]{11}", v["id"]), v["id"]


def routes(content):
    """Every address inside the site that a video, a lesson, or the plan may point at."""
    slug = lambda s: re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s.lower()))
    out = {"#/method", "#/cases", "#/drills", "#/drills/probes", "#/drills/numbers", "#/cheatsheet", "#/stories", "#/videos"}
    out |= {f"#/case/{c['id']}" for c in content["cases"]} | {f"#/method/{x['id']}" for x in content["lessons"]}
    out |= {f"#/stories/{s['id']}" for s in content["stories"]} | {f"#/drills/code/{b['id']}" for b in content["bugs"]}
    out |= {f"#/drills/sprint/{s['id']}" for s in content["sprints"]} | {f"#/drills/sheet/{x['id']}" for g in content["sheets"] for x in g["items"]}
    out |= {f"#/drills/probes/{slug(p['topic'])}" for p in content["probes"]} | {f"#/drills/numbers/{slug(x['kind'])}" for x in content["numbers"]}
    return out


def check_links(content):
    ok = routes(content)
    for g in content["videos"]:
        for v in g["items"]:
            assert not v["then"] or v["then"][0] in ok, (v["id"], v["then"])


def check_plan(content):
    ids = {k: {x["id"] for x in content[name]} for k, name in (("lesson", "lessons"), ("code", "bugs"), ("story", "stories"), ("sprint", "sprints"), ("case", "cases"))}
    ids["mock"] = ids["open"] = ids["case"]
    ids["sheet"] = {x["id"] for g in content["sheets"] for x in g["items"]}
    ids["video"] = {v["id"] for g in content["videos"] for v in g["items"]}
    seen = []
    for s in content["plan"]:
        assert 3 <= len(s["items"]) <= 10, (s["title"], len(s["items"]))
        for it in s["items"]:
            if it["kind"] in ids:
                assert it["id"] in ids[it["kind"]], it
                seen.append((it["kind"], it["id"]))
    assert len(seen) == len(set(seen)), "an item is in the plan twice"
    assert {i for k, i in seen if k in ("case", "mock", "open")} == ids["case"], ids["case"] - {i for k, i in seen if k in ("case", "mock", "open")}
    assert {i for k, i in seen if k == "lesson"} == ids["lesson"], ids["lesson"] - {i for k, i in seen if k == "lesson"}
    assert {i for k, i in seen if k == "code"} == ids["code"]


def write(content, out):
    text = json.dumps(content, ensure_ascii=False, separators=(",", ":"))
    out.write_text("// Generated by dev/build.py. Do not edit by hand.\nexport const CONTENT = " + text + ";\n", encoding="utf-8")
    words_n = sum(len(t.split()) for _, t in walk(content))
    cases = content["cases"]
    print(f"cases {len(cases)}, questions {sum(len(c['stages']) for c in cases)}, points {sum(len(s['points']) for c in cases for s in c['stages'])}")
    print(f"follow-ups {len(content['probes'])}, sums {len(content['numbers'])} in {len({x['kind'] for x in content['numbers']})} kinds, exercises {sum(len(g['items']) for g in content['sheets'])}, code reads {len(content['bugs'])}, stories {len(content['stories'])}")
    print(f"lessons {len(content['lessons'])}, sessions {len(content['plan'])}, videos {sum(len(g['items']) for g in content['videos'])}, cheatsheet cards {sum(len(s['cards']) for s in content['cheat']['sections'])}, words {words_n}")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
