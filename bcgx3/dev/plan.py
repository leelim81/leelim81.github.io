"""The method as short lessons, the eight-session plan, and the live coding sprints."""
import method
import principal

KEYS = {
    "C": ["Restate the problem and get the goal as a number with a date.", "Ask what happens today before you propose anything.", "Four to six questions, then move."],
    "R": ["Name the decision before the prediction.", "A prediction has a unit, an outcome, a horizon, and a moment.", "Say the route for the rest of the case aloud."],
    "A": ["Ask for four groups of data: the outcome, the drivers, past actions, and costs.", "Define the label exactly, with its date.", "Name the two data problems this case has, and how you would check each."],
    "F": ["Baseline first: today's rule or a simple model.", "Give a reason for every method you name.", "Say what you would not build yet."],
    "T": ["Split the data the way the model will be used.", "Measure where the decision is made, not across everyone.", "Prove the effect with a random holdout."],
    "E": ["Value = volume x rate x improvement x value per unit, minus cost.", "Find the break-even and say it.", "Keep the unit with every number."],
    "D": ["Pilot first, with the rule for scaling fixed in advance.", "The output goes into a tool people already use.", "Name one top risk and its owner."],
    "S": ["Answer first, with one number.", "Three reasons at most.", "The risk, then the next step."],
}

PARTS = [
    dict(id=1, title="The interview", blurb="What the rounds hold, what is scored, and what changes at a senior level."),
    dict(id=2, title="The eight moves", blurb="One route through any technical case. The letters spell CRAFTED, and S is the close."),
    dict(id=3, title="Live coding", blurb="The quarter of an hour of Python on a shared screen that opens the first interview."),
    dict(id=4, title="At principal level", blurb="Leading the case, planning and staffing the work, holding your ground, and depth when asked."),
]


def lessons():
    f = method.FORMAT
    out = [
        dict(id="format", part=1, title="What the interview looks like", minutes=4,
             intro="The technical case is a conversation about a client problem. You write no code in it. You design a data or AI solution and defend it.",
             blocks=[
                 dict(h="First interview, about an hour"),
                 dict(table=dict(head=["Part", "Time", "What happens"], rows=[list(r) for r in f["first"]])),
                 dict(h="Final interviews"),
                 dict(table=dict(head=["Part", "Time", "What happens"], rows=[list(r) for r in f["finals"]])),
                 dict(h="Topics candidates report"),
                 dict(ul=f["topics"]),
                 dict(h="Questions that come up inside the case"),
                 dict(ul=f["followups"]),
                 dict(p=f["genai"]),
                 dict(p=f"These notes come from public candidate reports and interview guides, read on {f['checked']}. {f['caveat']}"),
             ],
             keys=["The case has no code. You design and defend.", "Expect the final rounds to be broader and less technical.", "Ask your recruiter how many interviews there are and whether coding is separate."]),
        dict(id="scored", part=1, title="What is scored", minutes=3,
             intro="Interviewers judge how you reach an answer as much as the answer. Five things come up in every account of what separates candidates.",
             blocks=[
                 dict(h="Five things"),
                 dict(table=dict(head=["Scored", "What it means"], rows=[list(r) for r in f["scored"]])),
                 dict(h="Mistakes that cost candidates"),
                 dict(ul=f["mistakes"]),
                 dict(trap="The most common one: starting with an algorithm. Say the goal, the decision, and the data before you name a model."),
             ],
             keys=["Answer first, then the detail.", "Tie each technical choice to the client's decision.", "An estimate beats 'it depends'."]),
        dict(id="senior", part=1, title="At a senior level", minutes=2,
             intro="The same case is judged differently when the role leads teams and faces senior clients. The interviewer is asking whether they would put you in front of a client alone.",
             blocks=[dict(h="What changes"), dict(ul=method.SENIOR)],
             keys=["Lead: propose the next step yourself.", "Scope a four-week version first.", "Be exact about what you did and what your team did."]),
    ]
    for m in method.MOVES:
        out.append(dict(
            id=f"move-{m['key'].lower()}", part=2, title=m["name"], move=m["key"], minutes=3,
            intro=m["line"],
            blocks=[dict(h="What to do"), dict(ul=m["do"]), dict(h="Sounds like"), dict(ex=m["say"]), dict(trap=f"Avoid: {m['avoid']}")],
            keys=KEYS[m["key"]]))
    live = method.LIVE
    out.append(dict(
        id="live", part=3, title="Fifteen minutes of live coding", minutes=4,
        intro="Two data tasks in Python with pandas, and sometimes a piece of code to read and fix. The interviewer watches how you work as much as what you write.",
        blocks=[
            dict(h="Six steps"),
            dict(table=dict(head=["Step", "What to do"], rows=[list(r) for r in live["steps"]])),
            dict(h="Tasks candidates describe"),
            dict(ul=live["tasks"]),
            dict(p="Practise both halves: the live coding sprints in Drills run two hands-on tasks against a 15-minute clock, and the code reads train you to find bugs in code you did not write."),
        ],
        keys=["Say the plan before you type.", "Check the row count after every step.", "Name one edge case at the end."]))
    out += [dict(les, part=4) for les in principal.LESSONS]
    for n, les in enumerate(out, 1):
        les["n"] = n
    return out


def case(i):
    return dict(kind="case", id=i)


def mock(i):
    return dict(kind="mock", id=i)


def lesson(i):
    return dict(kind="lesson", id=i)


def code(i):
    return dict(kind="code", id=i)


def story(i):
    return dict(kind="story", id=i)


def sprint(i):
    return dict(kind="sprint", id=i)


def lead(i):
    return dict(kind="open", id=i)


def sheet(i):
    return dict(kind="sheet", id=i)


def video(i):
    return dict(kind="video", id=i)


PROBES, SUMS = dict(kind="probes"), dict(kind="sums")

SESSIONS = [
    dict(title="The route", goal="Learn how the interview runs and the first four moves, then walk one case with the answers open.",
         items=[lesson("format"), lesson("scored"), lesson("move-c"), lesson("move-r"), lesson("move-a"), lesson("move-f"), case("churn")]),
    dict(title="Rare events", goal="Finish the moves, then a case where the threshold comes from the cost of each error.",
         items=[lesson("move-t"), lesson("move-e"), lesson("move-d"), lesson("move-s"), case("fraud"), dict(PROBES)]),
    dict(title="Forecast and optimise", goal="Two cases where the output is a quantity or a plan, not a label.",
         items=[case("fresh"), case("terminal"), dict(SUMS)]),
    dict(title="Prove it", goal="An experiment to design and read, and a model that went wrong in production.",
         items=[case("voucher"), case("credit"), dict(PROBES)]),
    dict(title="Generative AI", goal="A retrieval assistant and a document reader, and how to test both.",
         items=[case("assist"), case("claims"), dict(SUMS)]),
    dict(title="Agents and live coding", goal="An agent that takes actions, then the first quarter of an hour of the interview.",
         items=[case("agent"), lesson("live"), sprint("s1"), code("b-month"), code("b-leak"), code("b-join"), story("intro")]),
    dict(title="First timed mocks", goal="Two cases you have not seen, against the clock, with the answers held back.",
         items=[lesson("senior"), mock("trucks"), mock("recs"), sprint("s2"), code("b-rate"), code("b-split"), code("b-filter"), story("project")]),
    dict(title="Final-round pace", goal="A broader case, a repeat at speed, and the stories that open every interview.",
         items=[mock("hospital"), mock("churn"), sprint("s3"), code("b-metric"), code("b-roll"), code("b-latest"), story("why"), story("handson"), dict(PROBES)]),
    dict(title="Scope and staff", goal="The project behind the model: a plan, a team, and a stalled project to take over.",
         items=[lesson("lead"), lesson("scope"), sheet("sc-twelve"), sheet("sc-team"), case("rescue"), video("rGBE-noOcIA"), story("team")]),
    dict(title="Hold the room", goal="Pushback, bad news, and depth two levels down.",
         items=[lesson("room"), lesson("depth"), case("markdown"), sheet("sc-cut"), sheet("sc-slip"), dict(PROBES), story("news"), story("depth")]),
    dict(title="Lead it yourself", goal="Three cases with the prompt alone. You decide what to cover, ask for the data, and close.",
         items=[lead("platform"), lead("credit"), lead("claims"), sheet("sc-meet"), sheet("sc-propose"), video("D7_ipDqhtwk"), story("origin")]),
]

# Pairs of hands-on drills in the notebook site next door, to run against a 15-minute clock.
SPRINTS = [
    dict(id="s1", title="Clean, then count", tasks=[("d-dedupe", "Duplicates and the latest record"), ("d-group-agg", "One row per group")]),
    dict(id="s2", title="Join, then total", tasks=[("d-left-zero", "Keep the customers with none"), ("d-window", "Top 5 inside a date window")]),
    dict(id="s3", title="Rank and running totals", tasks=[("d-rank", "Top 2 inside each group"), ("d-running", "Running totals and the row before")]),
    dict(id="s4", title="Text into numbers", tasks=[("d-text-numbers", "Numbers stored as text"), ("d-shares", "Percentages, not fractions")]),
    dict(id="s5", title="Messy text", tasks=[("d-tidy-text", "Text typed by hand"), ("d-extract", "Numbers inside text")]),
    dict(id="s6", title="A quick model", tasks=[("d-split", "A stratified split"), ("d-metrics", "Metrics from scores")]),
]


def sprints():
    return [dict(id=s["id"], title=s["title"], minutes=15, tasks=[dict(id=t[0], title=t[1]) for t in s["tasks"]]) for s in SPRINTS]
