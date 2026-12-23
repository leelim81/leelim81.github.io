"""The business case cheatsheet: the same page as the PDF. Blocks hold <b> and <mark> only."""
import biz_method as method
from cheat import card, e, mins, p, raw, table, trap, ul

PATTERNS = [
    ("Profit is down", "Price, mix, volume, cost for each unit, fixed cost", "Split by customer or product first", "Growth in the group that loses money"),
    ("Grow", "Existing customers, new customers, new products, new places", "Existing first: fastest and cheapest", "A high occupancy or share that hides a low price"),
    ("Enter a market", "Size, competition, can we win, does it pay, how to enter", "Size from what the client can reach", "Losing sales in the old business"),
    ("Cut cost", "Do less, do it better, pay less", "The two or three largest lines", "Time saved that nobody turns into cash"),
    ("Set a price", "Value to the customer, alternatives, cost, how to roll out", "What it is worth to them in money", "One price for everyone"),
    ("Choose AI projects", "Value x chance / cost, then data, owner, and order", "Agree on the criteria first", "A favourite without an owner"),
    ("Rescue an AI programme", "Real value, reasons, stop, focus", "Which ones are used", "Blaming the technology"),
    ("Build, buy, or partner", "Total over three years, speed, risk, what makes us different", "Is this where the client is special?", "The option without technology"),
    ("Buy a company", "Alone, together, price, can they do it", "What has to be true at this price", "Taking a link for a cause"),
    ("A chief executive's open question", "The goal, a frame of three, a number, a next step", "What is she worried about?", "A list of use cases"),
]


def formulas():
    pr = 0.05 / 0.25
    assert abs(pr - 0.2) < 1e-9 and abs(500 * 10 / 480 - 10.4167) < 1e-3 and abs(0.3 * 41 + 0.7 * 21 - 27) < 1e-9
    return [
        ["Profit", "volume x (price - cost for each unit) - fixed cost", "70 million x (4.10 - 4.35) = -17.5 million"],
        ["Break-even volume", "fixed cost / (price - cost for each unit)", "600,000 / (50 - 30) = 30,000 units"],
        ["Volume you can lose after a price rise", "rise / (old margin + rise)", f"5% on a 20% margin: 5 / 25 = {pr * 100:.0f}%"],
        ["Points of margin", "points lost / old margin", "2 points on 10% = profit down 20%"],
        ["Market from demand", "people x share x times a year x price", "6 million x 40% x 12 x 15 = 432 million"],
        ["Number of suppliers", "total demand / what one can handle", "30 million visits / 7,500 = 4,000 doctors"],
        ["Staff needed", "tasks x minutes / 60 / hours for each person", "1.2 million x 6 / 60 / 1,500 = 80 people"],
        ["Time saved to jobs", "people x minutes saved / 480", "500 x 10 / 480 = about 10 jobs"],
        ["Payback in months", "investment / (yearly gain - running cost) x 12", "2 / (3 - 1) x 12 = 12"],
        ["Blended average", "share x figure, added up", "0.3 x 41% + 0.7 x 21% = 27%"],
        ["Expected value", "value x chance - cost", "10 x 30% - 2 = 1 million"],
        ["AI cost for each task", "usage + share checked x cost of a check", "0.20 + 20% x 1.50 = 0.50"],
        ["Value of a customer", "margin a year / share leaving - cost to win", "300 / 20% - 400 = 1,100"],
        ["Last year from this year", "this year / (1 + growth)", "132 / 1.10 = 120"],
    ]


def build():
    f = method.FORMAT
    interview = dict(id="interview", title="The interview", sub="What the business case is and what earns the marks.", cards=[
        card("What is reported", ul(f["facts"])),
        card("The hour", table(["Part", "Time", "What happens"], [list(r) for r in f["round"]]), p("The question is what the client should do.", mark=True)),
        card("What is scored", ul([f"<b>{e(a)}.</b> {e(b)}" for a, b in f["scored"]])),
        card("Mistakes that cost technical people", ul(f["mistakes"])),
        card("At principal level", ul(f["senior"]), wide=True),
    ])
    moves = dict(id="moves", title="The seven moves", sub="One route through any business case. The letters spell SOLVE IT. You lead, so say which move you are on.", page=True, cards=[
        card("The time budget", table(["Move", "What it settles", "30 min", "40 min"], [[f"{m['key']}. {m['name']}", m["line"], mins(m["mins"]["30"]), mins(m["mins"]["40"])] for m in method.MOVES]), wide=True),
    ] + [card(f"{m['key']}. {m['name']}, {mins(m['minutes'])} min", ul(m["do"]), raw(f"<b>Say:</b> {e(m['say'])}"), trap(f"Avoid: {m['avoid']}"), p(method.KEYS[m["key"]][0], mark=True)) for m in method.MOVES])
    patterns = dict(id="patterns", title="Ten kinds of case", sub="A starting point for your structure. Change it to fit the client.", page=True, cards=[
        card(a, ul([f"<b>Look at:</b> {e(b)}", f"<b>Start with:</b> {e(c)}"]), trap(f"Watch for: {d[0].lower() + d[1:]}")) for a, b, c, d in PATTERNS])
    sums = dict(id="sums", title="Numbers to have ready", sub="Say the formula in words first, then put the numbers in.", page=True, cards=[
        card("Fourteen sums", table(["Sum", "Formula", "Example"], formulas()), wide=True),
        card("Doing sums aloud", ul(["Round, and say that you are rounding.", "Keep the unit with every number.", "Check the size against something known.", "Compare the result with the client's goal.", "Name the assumption that matters most."])),
        card("Four sentences for an exhibit", ul(["<b>Shows:</b> what is measured, in which unit, over which period.", "<b>Stands out:</b> the largest, the change, or the odd one out.", "<b>So what:</b> what it means for the client.", "<b>Next:</b> the cut you want to see."], kind="ol")),
    ])
    edge = dict(id="edge", title="AI, pushback, and the close", sub="Where your background helps, and how to end.", page=True, cards=[
        card("Where AI belongs", ul([f"<b>{e(a)}</b> {e(b)}" for a, b in f["ai"]], kind="ol"), p("Remove the cause before you automate it.", mark=True)),
        card("When they push", ul([
            "<b>What is your answer?</b> Give your best guess and what would change it.", "<b>Your number is wrong.</b> Take theirs, redo it, say what changes.", "<b>Why not AI?</b> It is second. The first lever is larger and faster.",
            "<b>What if we do nothing?</b> Give it a number.", "<b>People will resist.</b> Find what they lose, and change that first.", "<b>Why you?</b> Look at the number, not at who found it."])),
        card("The close, under a minute", ul(["The recommendation in one sentence.", "One or two numbers.", "The reason, in the client's words.", "The main risk.", "What you need from them this week."], kind="ol"), p("Answer first.", mark=True)),
        card("A conversation with a partner", ul(["Turn the topic into a question.", "Offer a frame of three parts.", "Make your own numbers and call them estimates.", "Take a position early.", "Close with a next step, even if nobody asks."])),
        card("Making the plan real", ul(["An owner in the client's organisation, by name.", "What that person's team is paid for.", "One pilot, a comparison, and a stop rule.", "How time saved becomes cash.", "A fifth of the money first. The rest when it works."])),
        card("Lines worth having", ul(["My best guess today is this. Here is what would change it.", "Can I take 30 seconds to structure this?", "So what this means for the client is...", "That changes my second point, not my first.", "I have not counted that. If it happens, it is extra."])),
    ])
    return {"sections": [interview, moves, patterns, sums, edge]}
