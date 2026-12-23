"""The cheatsheet: the method, the pattern sheet, and the sums on one page. The Cheatsheet tab and the PDF both come from this.

Blocks hold small pieces of HTML written here: <b>, <mark>, and <code> only. Every example number is computed below."""
import html

import method
import plan
import principal


def e(s):
    return html.escape(str(s), quote=False)


def p(text, mark=False):
    return {"kind": "p", "html": f"<mark>{e(text)}</mark>" if mark else e(text)}


def raw(h):
    return {"kind": "p", "html": h}


def trap(text):
    return {"kind": "trap", "html": e(text)}


def ul(items, kind="ul"):
    return {"kind": kind, "items": [i if i.startswith("<b>") else e(i) for i in items]}


def table(head, rows):
    return {"kind": "table", "head": [e(x) for x in head], "rows": [[c if isinstance(c, str) and c.startswith("<") else e(c) for c in r] for r in rows]}


def card(title, *blocks, wide=False):
    return {"title": title, "blocks": list(blocks), "wide": wide}


def mins(x):
    return str(int(x)) if float(x).is_integer() else f"{x:.1f}"


THIRTY = method.SHORT

ONE_LINERS = [
    ("Why not accuracy?", "With a rare outcome, always saying no is accurate and useless. Use precision and recall where the decision is made."),
    ("How do you split the data?", "The way the model will be used: by time for forecasts, by customer when one customer has many rows."),
    ("Precision or recall?", "Whichever error costs more decides. Put a number on each and find the break-even."),
    ("How do you choose the threshold?", "From costs: act when probability x value of a hit is more than the cost of acting. Or from capacity."),
    ("Why not deep learning?", "On tabular data, boosted trees match it at lower cost and explain better. Test both on the same backtest."),
    ("What is leakage?", "Information in training that would not exist at the moment of prediction."),
    ("How do you know it worked?", "A random holdout that differs only in not getting the action."),
    ("What do you monitor?", "The data, the model, the decision people take, and the business outcome, each with an owner."),
]

GENAI = [
    "Start with the task and the user, not with the model.",
    "Ground answers in approved sources and show the source.",
    "Retrieval first. Fine-tune only for a gap you have measured.",
    "Build a test set of real questions before you build the system.",
    "Test retrieval and answers separately. Check any judge model against people.",
    "A fixed workflow where the steps are known. An agent only where the path varies.",
    "Safety sits in tool permissions and limits, not in the prompt.",
    "Model usage is usually a small cost beside labour. Adoption decides the value.",
]

ALOUD = [
    "Say the formula in words first, then put the numbers in.",
    "Round the numbers and say that you are rounding.",
    "Keep the unit with every number: a month, per call, per ship.",
    "Check the size against something known, such as the total cost in that area.",
    "Name the assumption the answer is most sensitive to.",
]


def formulas():
    be_list = 19.5 / (0.25 * 720)
    be_alert = 18_000 / (18_000 + 144_000)
    thr = 5.5 / 404
    base = (0.001 * 0.9) / (0.001 * 0.9 + 0.999 * 0.01)
    size = 16 * 0.04 * 0.96 / 0.002 ** 2
    service = 1.6 / (1.6 + 2.4)
    payback = 1.2 / (5.97 - 0.6) * 12
    annual = 1 - 0.98 ** 12
    compound = 0.98 ** 8
    tokens = 2_000_000 * (3_000 * 3 + 500 * 15) / 1e6
    assert abs(be_list - 0.10833) < 1e-4 and abs(be_alert - 1 / 9) < 1e-9 and abs(size - 153_600) < 1e-6 and abs(tokens - 33_000) < 1e-6
    return [
        ["Value of an initiative", "volume x rate x improvement x value per unit - cost", "30,000 calls x 18% x 25% x 720 - 585,000 = 387,000 a month"],
        ["Break-even list quality", "cost per contact / (save rate x value of a save)", f"19.50 / (0.25 x 720) = {be_list * 100:.1f}%"],
        ["Break-even precision", "cost of a false alert / (that cost + value of a hit)", f"18,000 / (18,000 + 144,000) = {be_alert * 100:.1f}%"],
        ["Threshold from costs", "act when p x value of a hit > cost of acting", f"hold a transfer of 400 when p > 5.50 / 404 = {thr * 100:.1f}%"],
        ["Cost of an operating point", "missed x loss + flagged x review cost + false flags x friction", "18,000 x 400 + 360,000 x 1.50 + 348,000 x 4 = 9.13 million"],
        ["Lift", "share of positives captured / share of population contacted", "35% of responders in the top 10% = 3.5"],
        ["Precision, recall", "TP / (TP + FP), TP / (TP + FN)", "80 real of 200 alerts, 20 missed: 40% and 80%"],
        ["Base rates", "prevalence x recall / all flagged", f"0.1% fraud, 90% caught, 1% of good flagged: {base * 100:.1f}% precision"],
        ["Sample size per group", "16 x p x (1 - p) / difference squared", f"4.0% against 4.2%: {size:,.0f}"],
        ["Difference in differences", "change in treated - change in comparison", "-4% - (+3%) = -7 points"],
        ["Forecast error", "sum of absolute errors / sum of actuals. Bias: (forecast - actual) / actual", "errors of 30 on sales of 200 = 15%"],
        ["Service point for an order", "margin lost if short / (that margin + cost if left over)", f"1.60 / (1.60 + 2.40) = {service * 100:.0f}%"],
        ["Payback in months", "build cost / (annual benefit - annual running cost) x 12", f"1.2 / (5.97 - 0.6) x 12 = {payback:.1f}"],
        ["Monthly to annual", "1 - (1 - monthly rate) to the power of 12", f"2% a month = {annual * 100:.1f}% a year"],
        ["Compound accuracy", "field accuracy to the power of the number of fields", f"0.98 to the power of 8 = {compound * 100:.0f}%"],
        ["Model usage cost", "queries x (tokens in x price in + tokens out x price out)", f"2 million x (3,000 x 3 + 500 x 15) per million = {tokens:,.0f} a month"],
    ]


def build():
    f = method.FORMAT
    interview = dict(id="interview", title="The interview", sub="What the rounds hold and what earns the marks.", cards=[
        card("First interview, about an hour", table(["Part", "Time", "What happens"], [list(r) for r in f["first"]])),
        card("Final interviews", table(["Part", "Time", "What happens"], [list(r) for r in f["finals"]]), p(f["caveat"])),
        card("What is scored", ul([f"<b>{e(n)}.</b> {e(t)}" for n, t in f["scored"]]), p("Answer first, then the detail.", mark=True)),
        card("Mistakes that cost candidates", ul(f["mistakes"])),
        card("At a senior level", ul(method.SENIOR)),
        card("Topics candidates report", ul(f["topics"])),
    ])

    moves = dict(id="moves", title="The eight moves", sub="One route through any technical case. The letters spell CRAFTED, and S is the close. Say which move you are on.", page=True, cards=[
        card("The time budget", table(["Move", "What it settles", "40 min", "30 min"],
                                      [[f"{m['key']}. {m['name']}", m["line"], mins(m["minutes"]), mins(THIRTY[m["key"]])] for m in method.MOVES]),
             p("The order can change. Follow the interviewer, and say which move you are on."), wide=True),
    ] + [
        card(f"{m['key']}. {m['name']}, {mins(m['minutes'])} min", ul(m["do"]), raw(f"<b>Say:</b> {e(m['say'])}"), trap(f"Avoid: {m['avoid']}"), p(plan.KEYS[m["key"]][0], mark=True))
        for m in method.MOVES
    ])

    patterns = dict(id="patterns", title="Pattern sheet", sub="Ten kinds of case. Name the kind, and the target, the first model, and the test follow.", page=True, cards=[
        card(f"{name}: {eg.lower()}",
             ul([f"<b>Predict:</b> {e(pr)}", f"<b>Start with:</b> {e(st)}", f"<b>Judge by:</b> {e(ju)}"]), trap(f"Watch for: {wa}"))
        for name, eg, pr, st, ju, wa in method.PATTERNS
    ])

    sums = dict(id="sums", title="Numbers to have ready", sub="The sums that come up when the interviewer asks what it is worth.", page=True, cards=[
        card("Sixteen sums", table(["Sum", "Formula", "Example"], formulas()), wide=True),
        card("Doing sums aloud", ul(ALOUD), p("Keep the unit with every number.", mark=True)),
        card("When asked what it is worth", ul([
            "Write the value as one line before you calculate.",
            "Give the answer, then the break-even.",
            "Subtract what would have happened anyway, and the cost of acting.",
            "Compare with the goal the client gave you at the start.",
        ])),
    ])

    more = dict(id="followups", title="Follow-ups, generative AI, and live coding", sub="Short answers for the second question, and the rules that hold in any generative AI case.", page=True, cards=[
        card("Questions inside any case", ul(f["followups"])),
        card("One-line answers", ul([f"<b>{e(q)}</b> {e(a)}" for q, a in ONE_LINERS])),
        card("Generative AI cases", ul(GENAI), p("Build the test set before the system.", mark=True)),
        card("Live coding, six steps", ul([f"<b>{e(n)}.</b> {e(t)}" for n, t in method.LIVE["steps"]], kind="ol")),
    ])
    c = principal.CHEAT
    scope, room, depth = principal.LESSONS[1], principal.LESSONS[2], principal.LESSONS[3]
    tables = [b["table"] for b in scope["blocks"] if "table" in b]
    level = dict(id="principal", title="At principal level", sub="A looser prompt, harder pushback, and questions about the project as well as the model.", page=True, cards=[
        card("The first two minutes of a case you lead", ul(c["open"], kind="ol"), p("Close each part with one sentence. Close the case unasked.", mark=True)),
        card("Taking pushback", ul(["Take the point.", "Answer in one sentence.", "One piece of evidence or one number.", "The next step, or what would change your mind."], kind="ol"),
             ul([f"<b>{e(q)}</b> {e(a)}" for q, a in c["push"]])),
        card("Twelve weeks to a pilot", table(tables[0]["head"], tables[0]["rows"]), p("Integration starts in week one. Set a stop point in the first third.", mark=True), wide=True),
        card("A team of six", table(tables[1]["head"], tables[1]["rows"])),
        card("Agents by risk", table(["The agent", "What it needs"], c["tiers"]), p("Permissions sit in the tools, not in the prompt.", mark=True)),
        card("Two levels deeper", table(["Area", "Then they ask"], [[r[0], r[2]] for r in [b for b in depth["blocks"] if "table" in b][0]["table"]["rows"]]), wide=True),
        card("When you do not know", ul(["I have not run that at scale.", "My reasoning would be this.", "Here is the test I would run in the first week."])),
        card("Bad news to a client", ul(["Tell them the day you know.", "The fact and the new date first.", "Own your part.", "Two options, one recommendation.", "What changes so that it does not repeat."])),
    ])
    return {"sections": [interview, moves, patterns, sums, more, level]}
