"""The four modules, the mocks, and the plan. build.py calls assemble().

The test is CodeSignal's Data Science Assessment as BCG X sends it in late 2026: 90 minutes, Python only, and four
coding questions on one story, one for each skill on the invite. There is no quiz.

Mocks 1 to 3 follow the question set that candidates described in 2026. The invite of December 2026 says the assessment
was updated, so mock 4 (ex_mock4.py) and the gap drills (ex_gaps.py) keep the four skills and change the recipes.
"""
import re

import latex2mathml.converter as l2m

import course
import recall

# The four skills on the invite, in the order the questions come. minutes is the budget for each question;
# the five minutes left over are for a last check.
MODULES = [
    dict(id=1, name="Exploratory data analysis", short="Analysis", topic="exploratory analysis", minutes=15, target=5, unit="tasks solved",
         kind="code", blurb="1 coding question. Summarize the data into exact numbers, sometimes with a chart."),
    dict(id=2, name="Data querying and retrieval", short="Querying", topic="data querying", minutes=22, target=6, unit="tasks solved",
         kind="code", blurb="1 coding question. Combine several files into one exact table."),
    dict(id=3, name="Data cleaning and preprocessing", short="Cleaning", topic="data cleaning", minutes=18, target=4, unit="tasks solved",
         kind="code", blurb="1 coding question. Impute, encode, and scale, with no leakage."),
    dict(id=4, name="Machine learning and predictive modeling", short="Model", topic="machine learning", minutes=30, target=3, unit="tasks solved",
         kind="code", blurb="1 coding question. Train, predict, and clear a metric bar."),
]
REVIEW_MINUTES = 90 - sum(m["minutes"] for m in MODULES)

MOCKS = [
    dict(id="m1", title="Mock test 1", story="Telecom churn", minutes=90, format="coding",
         questions=["m1-analyze", "m1-collect", "m1-process", "m1-model"]),
    dict(id="m2", title="Mock test 2", story="Loan defaults", minutes=90, format="coding",
         questions=["m2-analyze", "m2-collect", "m2-process", "m2-model"]),
    dict(id="m3", title="Mock test 3", story="Couriers", minutes=90, format="coding",
         questions=["m3-analyze", "m3-collect", "m3-process", "m3-model"]),
    dict(id="m4", title="Mock test 4", story="Machines, a fresh question set", minutes=90, format="coding",
         questions=["m4-analyze", "m4-collect", "m4-process", "m4-model"]),
]


def C(id, again=False):
    return dict(kind="code", id=id, again=again)


PLAN = [
    dict(id="s1", title="Open-book run", goal="Meet all four question types once, with the cheatsheet open.",
         items=[C("eda-metrics"), C("houses-collect"), C("houses-process"), C("houses-model")]),
    dict(id="s2", title="Exploratory analysis", goal="Convert, summarize, and chart, with exact numbers and no lookups.",
         items=[C("eda-describe"), C("eda-stays"), C("eda-correlation"), C("eda-outliers")]),
    dict(id="s3", title="Querying from memory", goal="Filter, join, aggregate, rank, and save. Repeat until it is automatic.",
         items=[C("shop-top3"), C("shop-inactive"), C("shop-monthly"), C("q-first"), C("q-change")]),
    dict(id="s4", title="Cleaning and model templates", goal="Fit on train, transform both. Then clear a metric bar.",
         items=[C("cars-onehot"), C("cars-bins"), C("cars-scale"), C("clean-dates"), C("fraud-precision")]),
    dict(id="s5", title="Mock test 1", goal="Ninety minutes, four questions, in one sitting, with only the official docs.",
         items=[dict(kind="mock", id="m1"), dict(kind="todo", id="review-m1", text="Read the mock report and note your two weakest questions", minutes=10)]),
    dict(id="s6", title="Close the gaps", goal="Trends, tests, streaks, cohorts, and cross-validation.",
         items=[C("eda-trend"), C("eda-ttest"), C("q-streak"), C("q-retention"), C("cv-report")]),
    dict(id="s7", title="Mock test 2", goal="Test conditions: one sitting, no notes, no breaks.",
         items=[dict(kind="mock", id="m2"),
                dict(kind="todo", id="kit-check", text="Check your photo ID, camera, microphone, charger, and the rules on your invite", minutes=10)]),
    dict(id="s8", title="Mock test 3", goal="The last full run. Then redo your weakest question type from a blank notebook.",
         items=[dict(kind="mock", id="m3"), C("shop-running"), C("q-latest")]),
    dict(id="s9", title="Mock test 4, a fresh question set",
         goal="The same four skills with a new recipe in each: medians and correlations, timestamps and gaps, text typed by hand, and three classes.",
         items=[dict(kind="mock", id="m4"),
                dict(kind="todo", id="review-m4", text="Note the recipe that cost you the most time, and run its drills", minutes=10)]),
    dict(id="s10", title="Test day", goal="Warm up for 15 minutes, then sit the test rested.",
         items=[C("eda-metrics", True), C("shop-top3", True),
                dict(kind="todo", id="sit-test", text="Sit the test. Take the four questions in order, and save a file before you improve it", minutes=90)]),
]

# Drills: short tasks, one pattern each, on their own page. What each module's drills practice.
DRILL_NOTES = {
    1: "Shares, numbers stored as text, group summaries, bands, cross tabs, and a saved chart. Then a data-quality profile and a rolling mean.",
    2: "Date windows, filters after a groupby, left joins that keep the zeros, anti joins, ranks inside groups, and running totals. Then wide to long, and nested JSON.",
    3: "Imputing, encoding, scaling, capping, and binning with train statistics, then duplicates and text typed by hand. Then numbers inside text, mixed answer scales, and robust scaling.",
    4: "Stratified splits, metrics from scores, thresholds, cross-validation, pipelines, and a log target. Then three-class and regression metrics, a grid search, feature importance, clustering, and text features.",
}

MATH = re.compile(r"\\\((.+?)\\\)", re.S)


def render(html):
    """Turn \\( ... \\) into MathML."""
    return MATH.sub(lambda m: l2m.convert(m.group(1).strip()), html)


def assemble(exercises):
    ex = {e["id"]: e for e in exercises}
    assert len(ex) == len(exercises), "duplicate task id"
    assert sorted(m["id"] for m in MODULES) == [1, 2, 3, 4]
    for e in exercises:
        assert e["module"] in (1, 2, 3, 4), (e["id"], e["module"])
    for m in MOCKS:
        assert m.get("format") == "coding", m["id"]
        kinds = [ex[i]["module"] for i in m["questions"]]
        assert kinds == [1, 2, 3, 4], (m["id"], kinds)
        assert [ex[i]["minutes"] for i in m["questions"]] == [mod["minutes"] for mod in MODULES], m["id"]
        assert m["minutes"] == 90
    in_mocks = {i for m in MOCKS for i in m["questions"]}
    drills = [e for e in exercises if e.get("drill")]
    for e in drills:
        assert e["id"].startswith("d-") and e["id"] not in in_mocks and e["minutes"] <= 6, e["id"]
    for m in MODULES:
        assert sum(e["module"] == m["id"] for e in drills) >= 5, f"module {m['id']} needs at least 5 drills"
    in_plan = {it["id"] for sess in PLAN for it in sess["items"] if it["kind"] == "code"}
    assert not in_plan & {e["id"] for e in drills}, "drills stay out of the plan"
    for sess in PLAN:
        for it in sess["items"]:
            assert it["kind"] in ("code", "mock", "todo"), it
            if it["kind"] == "code":
                assert it["id"] in ex and it["id"] not in in_mocks, it
            if it["kind"] == "mock":
                assert it["id"] in {m["id"] for m in MOCKS}, it
    text = " ".join(e["desc"] + " ".join(e["hints"]) + e["title"] + e.get("notes", "") for e in exercises) + " ".join(
        m["title"] + m["story"] + m.get("note", "") for m in MOCKS) + " ".join(
        m["name"] + m["blurb"] for m in MODULES) + " ".join(DRILL_NOTES.values()) + " ".join(
        s["title"] + s["goal"] + " ".join(i.get("text", "") for i in s["items"]) for s in PLAN)
    for bad, name in (("–", "en dash"), ("—", "em dash"), ("!", "exclamation mark"), ("$", "dollar sign")):
        assert bad not in text, f"{name} found in content near: {text[max(0, text.index(bad) - 60):text.index(bad) + 20]!r}"
    for word in ("simply", "just", "please note", "easily", "obviously"):
        assert not re.search(rf"\b{word}\b", re.sub(r"<[^>]+>", " ", text), re.I), f"filler word: {word}"
    assert "BCG" not in text, "the site keeps the company name out of the tasks"
    return dict(version=4, modules=MODULES, review=REVIEW_MINUTES, questions=[], sets=[], mocks=MOCKS, plan=PLAN, exercises=exercises,
                drills=[dict(module=k, note=v) for k, v in sorted(DRILL_NOTES.items())],
                course=course.build(render), recall=recall.build())
