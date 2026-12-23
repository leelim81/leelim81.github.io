"""Cases 13 to 15: principal level. Broader prompts where you also scope the work, staff it, and face a skeptical executive.
Fictional clients and numbers."""
from common import P, stage, part, table, n, sgd, mil, pct, near


def rescue():
    techs, invited, active = 1_800, 240, 34
    rate_now = active / invited
    ok, missed, old, wrong = 78, 78, 30, 14
    total = ok + missed + old + wrong
    near(total, 200)
    given_doc = ok / (ok + wrong)
    fixed = (missed + old) * 0.8
    new_rate = (ok + fixed * given_doc) / total
    near(new_rate, 0.756261, 1e-4)
    per_full = techs * 10 * 220 / 60 * 45  # value a year if every technician used it
    run, finish = 500_000, 1_100_000
    be = run / per_full
    half = per_full * 0.5
    today = per_full * 0.14
    net = half - run
    pay = finish / net * 12
    near(per_full, 2_970_000), near(half, 1_485_000), near(today, 415_800), near(be, 0.16835, 1e-3), near(net, 985_000)
    return {
        "id": "rescue", "title": "Nine months in, nobody uses it", "client": "Norvane Grid, an electricity network operator",
        "group": "Principal level", "kind": "Taking over a stalled generative AI project",
        "tests": ["Diagnosis before design", "Retrieval against generation", "Adoption economics", "A 90-day plan and team", "Resetting a sponsor"],
        "blurb": "An assistant for field technicians has cost SGD 3.2 million and 14% of the pilot group use it. You take over on Monday.",
        "prompt": (
            f"Norvane Grid has {n(techs)} field technicians who look up procedures in manuals and past job reports. Nine months ago it started building an assistant that answers their questions. "
            f"It has spent SGD 3.2 million. {invited} technicians were invited to the pilot and {pct(rate_now)} of them use it in a given week. The sponsor who started it has left. "
            "The new chief operating officer meets you in three weeks to decide what happens next, and you take over the team on Monday. How do you approach it?"
        ),
        "stages": [
            stage("C", "Clarify the mandate", "What do you want to know before you start?", [
                P("Ask what the decision in three weeks is.", "Stop it, fix it, or restart it. The chief operating officer has no attachment to the project."),
                P("Ask what the project was meant to improve.", "Time spent searching. A survey said 35 minutes a day for each technician. No target was written down."),
                P("Ask who owns it on the business side.", "Nobody since the sponsor left. The head of field operations was never asked to sign off."),
                P("Ask what the team looks like.", "Six people: four engineers, one data scientist, and a project manager. No one from the field."),
                P("Ask what has been measured.", "Logins. There is no test set and no record of whether answers were right."),
                P("Ask what limits apply.", "Safety procedures must come from the approved version. Technicians often work with a weak signal."),
            ]),
            stage("R", "Reframe the decision", "How would you frame the next three weeks?", [
                P("The SGD 3.2 million is spent. The decision is whether the next dollar earns more than it costs."),
                P("Split the question in two: is the need real, and is the product good enough to meet it? Low use can come from either."),
                P("Set the decision for the meeting: stop, fix with a budget and a date, or restart with a smaller scope."),
                P("Say what would make you recommend stopping, before you look at the data. That is what makes the review credible."),
                P("Promise evidence in three weeks, not a repaired product."),
            ], probe=("The chief operating officer says: you are the third team to tell me it needs more time. Why should I listen?",
                      "I am not asking for more time today. In three weeks you get one page: how often the assistant is right, why it fails, what fixing it costs, and the use rate it needs to pay back. If it cannot clear that bar, I will recommend that you stop.")),
            stage("A", "Gather the evidence", "What do you do in the first two weeks, and what does this funnel tell you?", [
                P("Ride along with technicians for two or three days. Watch what they look up, when, and what they do when the assistant fails."),
                P("Sample 200 real questions from the logs and have two experienced technicians mark each answer. That is the first measure of quality this project has had."),
                P("The funnel says trial was not the problem: 88% tried it. Two thirds of those had stopped by week four. People came, and it did not help them."),
                P("Compare the loyal users with those who left: role, site, signal, and the kind of question they ask."),
                P("Check the documents: how many are current, how many versions exist, and who owns them."),
            ], exhibit=table("Pilot funnel, technicians", ["Step", "Technicians", "Share of invited"], [
                ["Invited", "240", "100%"], ["Used it at least once", "211", "88%"], ["Still using it in week 4", "74", "31%"], ["Use it in a given week now", "34", "14%"]]),
               probe=("Usage is low because technicians dislike new technology. That is what the last team told us.",
                      "The funnel argues against it: 88% tried it without being forced. They left after using it. I would look at answer quality and at how the tool fits a job in the field before I blame attitude.")),
            stage("F", "Find the cause and the fix", "You marked 200 questions. Where is the problem, and what would you fix first?", [
                P(f"Only {pct(ok / total)} of answers were right. In {pct((missed + old) / total)} of cases the right, current document never reached the model. That is retrieval and document control, not the language model."),
                P(f"When the right document was there, the answer was right {pct(given_doc)} of the time. Changing the model works on the smallest slice."),
                P("Fix in order: remove superseded versions and tag the approved one, index by equipment type and task, then combine keyword and embedding search, because technicians search by part number."),
                P(f"If that fixes 80% of the retrieval failures, about {pct(new_rate)} of answers are right. Say that this is an estimate and that the same 200 questions will test it."),
                P("Cut the scope: start with the two equipment families that make up most questions, and refuse politely outside them."),
            ], exhibit=table("200 real questions, marked by two senior technicians", ["Outcome", "Questions"], [
                ["Right answer", str(ok)], ["Right document not found", str(missed)], ["Found an out-of-date version", str(old)], ["Right document, wrong answer", str(wrong)]]),
               calc={"prompt": "Work out how often the answer is right when the right document is found. Then estimate the share of right answers if 80% of the retrieval and version failures are fixed.",
                     "parts": [part("Right when the document is found, %", given_doc * 100, "%", "78 / (78 + 14)", d=1),
                               part("Share right after the fix, %", new_rate * 100, "%", "(78 + 108 x 0.8 x 84.8%) / 200", d=1, tol=0.03)]},
               probe=("The team wants to fine-tune a larger model. What do you say?",
                      "The error table says no. Fourteen of 200 questions fail with the right document in hand. A better model can win back at most 7%. Retrieval and document control can win back up to half. We do that first and measure again.")),
            stage("T", "Set the bar", "How will you know that it is ready to go back to technicians?", [
                P("Turn the 200 questions into a fixed test set, add 100 more for safety procedures, and give it an owner in field operations."),
                P("Set the gate before the work starts: for example 80% right overall, no wrong answers on safety procedures, and a clear refusal when the source is missing."),
                P("Test in two layers on every change: did the right passage come back, and was the answer correct and supported?"),
                P("Run it live with two depots and compare search time and repeat visits with two similar depots that do not have it."),
                P("Track use among people who were shown it properly. A fair target is half of them using it every week by week eight."),
            ], probe=("Zero wrong answers on safety is impossible with a language model. Are you serious?",
                      "Yes, by design and not by hope. For safety procedures the assistant shows the approved page and does not write its own summary. The model finds the page. The document gives the instruction.")),
            stage("E", "Economics", "Is it worth finishing?", [
                P(f"Value if everyone used it: {n(techs)} technicians x 10 minutes a day x 220 days x SGD 45 an hour = {mil(per_full, 2)} a year."),
                P(f"At today's 14% use, that is about {sgd(today)} against {sgd(run)} to run. It loses money as it stands."),
                P(f"Break-even use: {sgd(run)} / {mil(per_full, 2)} = {pct(be, 1)}."),
                P(f"At half the workforce: {mil(half, 2)} - {mil(run, 1)} = {sgd(net)} a year. The {mil(finish)} to finish pays back in about {pay:.0f} months."),
                P("Say what is soft: ten minutes saved has to turn into more jobs in a day. Check that with the depots before anyone counts it as cash."),
            ], calc={"prompt": f"Each active technician saves 10 minutes a day, 220 days a year, at SGD 45 an hour. Running cost is {sgd(run)} a year and finishing costs {mil(finish)}. Find the break-even share of technicians, and the payback in months at 50% use.",
                     "parts": [part("Break-even use, %", be * 100, "%", "500,000 / 2,970,000", d=1, tol=0.03), part("Payback at 50% use, months", pay, "months", "1.1 / (1.485 - 0.5) x 12", d=1, tol=0.04)]},
               probe=("You have spent SGD 3.2 million already. How is that not in your payback?",
                      "Because no decision can bring it back. I will report it openly, so the total cost of the lesson is clear. The choice in front of you is about the next SGD 1.1 million, and that has to stand on its own.")),
            stage("D", "Plan and team", "Suppose the answer is to fix it. Give me the 90 days and the team.", [
                P("Weeks 1 to 4: document control and retrieval for two equipment families. Exit: 80% right on the test set. If we miss it, we stop."),
                P("Weeks 5 to 8: two depots live, with a comparison pair, and one of the team on site every week."),
                P("Weeks 9 to 12: read the result, train depot leads, and bring a scale decision with numbers."),
                P("Change the team: a respected field supervisor as product owner for half her time, a document controller, a search engineer. Release two of the four engineers. Keep the project manager only if there is a real role."),
                P("Name the owner of the benefit: the head of field operations signs the target, and presents it with you."),
                P("Tell the team the truth in week one: what you found, what stays, and who is moving on."),
            ], probe=("Your best engineer built the current version and takes this as an attack. What do you do?",
                      "I talk to him before the meeting, not after. I show him the error table first and ask him to explain it, because he knows the system best. I give him the retrieval fix to lead. If he still defends the old design against the evidence, I move him to other work.")),
            stage("S", "Brief the chief operating officer", "You have two minutes with the chief operating officer. Go.", [
                P("Recommendation first: fund a 90-day fix with a stop point at week four."),
                P("The reason in one number: the assistant is right 39% of the time, and more than half of all questions fail because the right document is not found."),
                P("What success looks like: 80% right by week four, and half the technicians in two depots by week twelve."),
                P("What it needs: SGD 1.1 million, an owner in field operations, and one decision from the chief operating officer on who controls the documents."),
                P("The risk, and what you will do if it fails."),
            ], model=(f"I recommend one more 90-day phase, with a stop point in week four. The need is real: 88% of technicians tried the assistant. They left because it is right only 39% of the time, and in 54% of cases the right document never reached the model. "
                      f"That is a document and search problem, and it is fixable. It costs SGD 1.1 million and needs {pct(be)} of technicians to cover its running cost. At half the workforce it pays back in about {pay:.0f} months. "
                      "I need one thing from you: an owner in field operations who controls which manuals are current. If we are not at 80% right in week four, I will come back and tell you to stop.")),
        ],
        "traps": ["Defending the money already spent.", "Blaming the users before reading the logs.", "Changing the model when retrieval is the cause.", "A plan with no stop point.", "Leaving the business owner's seat empty."],
    }


def markdown():
    full, salvage, stock, weeks, base = 60, 8, 10_000, 6, 600
    def value(cut, e=-2.0):
        week = base * (1 - cut) ** e
        sold = min(stock, week * weeks)
        return week, sold, sold * full * (1 - cut) + (stock - sold) * salvage
    w0, s0, v0 = value(0)
    w3, s3, v3 = value(0.3)
    w5, s5, v5 = value(0.5)
    near(v0, 267_200), near(w3, 1224.4898, 1e-4), near(v3, 329_795.9, 1e-4), near(v5, 300_000)
    out_weeks = stock / w5
    gain, run, build = 90e6 * 0.05, 900_000, 1_400_000
    pay = build / (gain - run) * 12
    near(gain, 4.5e6), near(pay, 4.6667, 1e-3)
    return {
        "id": "markdown", "title": "The end-of-season sale", "client": "Tessolane, a fashion chain",
        "group": "Principal level", "kind": "Price response and optimisation",
        "tests": ["Biased price history", "Elasticity", "Optimising under a stock limit", "A test by store", "Working with buyers"],
        "blurb": "Buyers cut prices by habit. The chief executive wants a model to set them. The history says that discounts barely work.",
        "prompt": (
            "Tessolane sells seasonal clothing in 180 stores. At the end of each season, buyers cut prices to clear what is left, usually 30% and then 50%. Clearance brings in SGD 90 million a year. "
            "What does not sell goes to a wholesaler for a few dollars a piece. The chief executive thinks the cuts are too deep and too late, and wants a model that sets them. How would you approach it?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you want to ask?", [
                P("Ask what the goal is: cash, margin, or empty shelves.", "Total money from the remaining stock by a fixed date. The space is needed for the new season."),
                P("Ask how prices are set today.", "Each of 14 buyers decides for their own category, by experience, once a week."),
                P("Ask how often prices can change and where.", "Weekly. By region, not by store, because of printed tickets."),
                P("Ask what happens to unsold items.", "A wholesaler takes them at about SGD 8 each."),
                P("Ask what data exists.", "Three years of weekly sales, prices, and stock by item and store. No record of why a price was cut."),
                P("Ask about limits.", "Prices can only go down in a season, and never below SGD 15 for the brand's sake."),
            ]),
            stage("R", "Reframe as a decision", "State the problem as something we can solve.", [
                P("The decision: for each item and region, each week, what discount to set, given the stock left and the weeks left."),
                P("It has two parts: a forecast of how demand responds to price, and a choice of prices that makes the most money from fixed stock."),
                P("The cost of the item is already spent. What matters is revenue from now on, plus what the wholesaler pays."),
                P("Price response is a causal question. A good forecast of sales is not enough: it has to be right about prices we have not tried."),
                P("Buyers stay in the loop: the output is a recommendation with a reason, not an automatic price."),
            ]),
            stage("A", "Assess the data", "An analyst ran a regression on the history and found that a 10% cut lifts sales by 4%. Do you believe it?", [
                P("No. Buyers cut the price of items that were not selling, so low prices go with weak demand in the data. That hides the true effect."),
                P("Timing adds to it: deep cuts come late in the season, when demand is falling anyway."),
                P("Sales are capped by stock. A size that has sold out looks like no demand."),
                P("Look for cuts that had nothing to do with demand: chain-wide events, regional price errors, or a rule that changed all items on one date."),
                P("Pool similar items. One dress has six weeks of history. A family of dresses has three years."),
            ], probe=("So the history is useless?", "No. It gives the seasonal shape, the store differences, and the ranking of items. It cannot be trusted for the size of the price effect. For that I would use the few natural experiments in it, and then run a test.")),
            stage("F", "Model and optimise", "Take one item. There are 10,000 left and six weeks to go. What price would you set?", [
                P(f"No cut: {n(base)} a week for six weeks sells {n(s0)} at SGD 60. With the rest at SGD 8, that is {sgd(v0)}."),
                P(f"30% off: demand is {n(base)} x 0.7 to the power of -2 = {n(w3)} a week. It sells {n(s3)} at SGD 42, and the total is {sgd(v3)}."),
                P(f"50% off: demand is {n(w5)} a week, so the stock is gone in {out_weeks:.1f} weeks. All 10,000 at SGD 30 is {sgd(v5)}."),
                P(f"So 30% is best here, by about {sgd(round(v3 - v5, -3))}. The 50% cut sells out early, and the last sales could have been made at a better price."),
                P("In general: solve for a price path week by week, holding stock to its limit, and solve again each week with the real sales."),
                P("Start simple: one response per product family, and four allowed discount levels. Buyers can follow that."),
            ], exhibit=table("One item, end of season", ["Fact", "Value"], [
                ["Stock left", "10,000"], ["Weeks left", "6"], ["Full price", "SGD 60"], ["Weekly sales at full price", "600"], ["Wholesaler pays", "SGD 8"], ["Price elasticity", "-2.0"]],
                note="Elasticity of -2.0: demand scales with (price / full price) to the power of -2."),
               calc={"prompt": "Work out the total money from the stock at 30% off and at 50% off. Remember the stock limit and the wholesaler.",
                     "parts": [part("Total at 30% off, SGD", v3, "SGD", "7,347 x 42 + 2,653 x 8", tol=0.02), part("Total at 50% off, SGD", v5, "SGD", "10,000 x 30", tol=0.01)]},
               probe=("What if customers are less responsive than you think?",
                      f"Then 30% leaves more stock behind, and the deeper cut can win. At an elasticity of -1.5 the 30% price earns about {sgd(round(value(0.3, -1.5)[2], -3))} and 50% earns {sgd(value(0.5, -1.5)[2])}. "
                      "The best price depends on the one number we know least, and that is the case for a test.")),
            stage("T", "Test it", "How would you prove that the model beats the buyers?", [
                P("Randomise by region, since prices are set by region. Pair similar regions, and give one of each pair the model's prices."),
                P("Measure total money per unit of starting stock, wholesaler included. Revenue alone would reward holding prices too long."),
                P("Run one full clearance season. Six weeks is the length of the decision, and a shorter test would flatter late cuts."),
                P("Add a small set of deliberate price differences inside the model regions. They teach the model the response that history cannot."),
                P("Guardrails: sales of new-season items, returns, and the price image that customers report."),
            ], probe=("There are only eight regions. Is that enough?", "It is thin for a test between regions. I would pair them, use each region's own past seasons as a baseline, and treat every item family inside a region as a repeated measure. If the interval is still wide, I run a second season before I claim a number.")),
            stage("E", "Economics", "What is it worth?", [
                P(f"If the test shows 5% more money from clearance: SGD 90 million x 5% = {mil(gain)} a year."),
                P(f"Less {sgd(run)} a year to run it, that is {mil(gain - run)}."),
                P(f"With {mil(build)} to build, payback is about {pay:.0f} months, so most of it lands within the first full year."),
                P("Break-even: the running cost alone needs a gain of 1%. That is a comfortable margin for error."),
                P("The bigger prize sits upstream: buying less of what ends up in clearance. Mention it, and leave it for phase two."),
            ], calc={"prompt": f"Clearance revenue is SGD 90 million a year. The model adds 5%. It costs {mil(build)} to build and {sgd(run)} a year to run. What is the payback in months?",
                     "parts": [part("Payback, months", pay, "months", "1.4 / (4.5 - 0.9) x 12", d=1, tol=0.04)]}),
            stage("D", "Deploy with the buyers", "Fourteen buyers have set prices for twenty years. How do you get them to use it?", [
                P("Put two respected buyers on the team from week one, and let them set the limits the model has to obey."),
                P("Show each recommendation with its reason: stock left, weeks left, expected sales at each price."),
                P("Let buyers override, and record it with a reason. Review overrides every month: some will teach the model, and some will show the cost of habit."),
                P("Change what buyers are measured on: total money from the stock they bought, not the average discount."),
                P("Monitor forecast error by family, the override rate, and stock left at the end. Refit the response every season."),
            ], probe=("The head of buying tells you this is an attempt to replace her team.",
                      "I would take that seriously and answer it plainly. The model does the weekly arithmetic on 6,000 items. Her team decides the range, the limits, and the exceptions. Then I would ask her to pick the first two categories, so that the first result is hers.")),
            stage("S", "Close", "The chief executive walks in. Is she right that cuts are too deep and too late?", [
                P("Answer her question first: too deep on items that would sell out anyway, and for the rest we do not know yet, because the history is biased."),
                P("One number: SGD 4.5 million a year if we gain 5%."),
                P("The plan: one season, half the regions, two categories led by buyers."),
                P("The risk: price response is the weakest input, so the test is built to learn it."),
            ], model=(f"You are partly right. On items that would sell out anyway, a 50% cut gives money away. In the example we worked, 30% earns about SGD {round((v3 - v5) / 1000):.0f},000 more on 10,000 pieces. For the rest, your history cannot tell us, because buyers cut the prices of items that were already failing. "
                      f"I recommend a test in half the regions this season, on two categories that your buyers choose. A 5% gain is worth {mil(gain)} a year and pays back in about {pay:.0f} months. The main risk is that customers respond less than we expect. The test is designed to find that out before you scale.")),
        ],
        "traps": ["Trusting a price effect from history without asking why prices were cut.", "Ignoring the stock limit, which makes the deepest cut look best.", "Counting the purchase cost, which is already spent.", "Measuring revenue and leaving out unsold stock.", "Treating the buyers as an obstacle."],
    }


def platform():
    tiers = [("Act for customers or move money", 4, 12), ("Read customer data", 14, 5), ("Internal help, no customer data", 22, 1)]
    agents = sum(t[1] for t in tiers)
    days = sum(t[1] * t[2] for t in tiers)
    near(agents, 40), near(days, 140)
    months = days / (4 * 15)
    five = 0.97 ** 5
    new, each, share, run, build = 30, 250_000, 0.35, 700_000, 1_800_000
    save = new * each * share
    pay = build / (save - run) * 12
    be = run / (each * share)
    near(save, 2_625_000), near(pay, 11.2208, 1e-3), near(five, 0.858734, 1e-4), near(be, 8.0)
    return {
        "id": "platform", "title": "Forty agents and nobody in charge", "client": "Vasterholm Bank",
        "group": "Principal level", "kind": "Agent architecture and governance",
        "tests": ["Tiering by risk", "What to share and what to leave", "Evaluation at scale", "Platform economics", "An operating model people accept"],
        "blurb": "Eleven teams have built forty agents in a year. Risk wants a freeze. The business wants forty more.",
        "prompt": (
            "Over the past year, eleven teams at Vasterholm Bank have built forty AI agents. Some answer staff questions. A few change customer records. Each team chose its own tools. "
            "Last month an agent sent 600 customers the wrong fee letter, and it took two days to find out which team owned it. The head of risk wants to freeze all agents. The chief information officer wants a plan that lets the bank keep building. What do you recommend?"
        ),
        "stages": [
            stage("C", "Clarify the situation", "What do you want to ask first?", [
                P("Ask what has to be decided and by when.", "Whether to freeze, and what replaces the current way of working. The risk committee meets in four weeks."),
                P("Ask what the agents do and what they can touch.", "Nobody has a full list. Building one is the first task."),
                P("Ask what went wrong with the letters.", "A wrong fee table, no human check, no limit on volume, and no alert."),
                P("Ask what controls exist.", "The bank has model risk rules written for credit models. They take four months for each model."),
                P("Ask what the business plans.", "About thirty new agents next year, at roughly SGD 250,000 each to build."),
                P("Ask who can say no today.", "In theory, risk. In practice, no one is asked."),
            ]),
            stage("R", "Reframe the choice", "Freeze or carry on. Which side are you on?", [
                P("Neither. The risk is not spread evenly, so one rule for all forty is wrong in both directions."),
                P("The decision is which agents need which level of control, and what the bank should build once instead of eleven times."),
                P("Tier by what an agent can do: act on customers or money, read customer data, or neither."),
                P("Pause only the top tier until each one has an owner, a limit, and a way to switch it off. Let the rest run while the list is completed."),
                P("The aim: a safe agent should be faster to build on the shared platform than outside it. If it is not, teams will go around it."),
            ], probe=("The head of risk says a partial freeze is a half measure. Convince me.",
                      "Twenty-two of the forty never touch customer data. Freezing them protects no one and tells eleven teams to hide what they build. Four agents can harm a customer today. I would stop those four this afternoon and spend our attention there.")),
            stage("A", "Take stock", "Here is the inventory after two weeks. What do you see?", [
                P(f"Only 9 of {agents} have a test set, and 6 have a named owner. The gap is basic hygiene, not advanced tooling."),
                P("All four agents in the top tier can act without a person, and only one can be switched off quickly. That is this week's problem."),
                P(f"Work out the review load: 4 x 12 + 14 x 5 + 22 x 1 = {days} person-days. Four reviewers with 15 productive days a month need {months:.1f} months."),
                P("So review the top tier first, which takes 48 days of effort, and let the low tier certify itself against a checklist."),
                P("Ask what is not on the list. Agents built with office tools by individuals will not show up in a survey of teams."),
            ], exhibit=table("Inventory of agents", ["Tier", "Agents", "Named owner", "Test set", "Off switch", "Review days each"], [
                ["Act for customers or move money", "4", "2", "1", "1", "12"], ["Read customer data", "14", "3", "5", "1", "5"], ["Internal, no customer data", "22", "1", "3", "1", "1"]]),
               calc={"prompt": "Work out the total review effort in person-days, and how many months it takes four reviewers with 15 productive days a month each.",
                     "parts": [part("Review effort, person-days", days, "days", "4 x 12 + 14 x 5 + 22 x 1"), part("Months for four reviewers", months, "months", "140 / 60", d=1, tol=0.03)]}),
            stage("F", "Design what is shared", "What would you build once, and what stays with the teams?", [
                P("Shared: identity for each agent, a registry of approved tools with permissions, a policy layer that checks every action, and full traces of what each agent did."),
                P("Shared: a gateway to the models, so that cost, versions, and data rules are set in one place."),
                P("Shared: a test harness and a library of test cases, so that a team can prove quality in days."),
                P("With the teams: the task, the prompts, the domain test cases, and the result. They know the work."),
                P("Permissions live in the tool layer, not in the prompt. The letter agent should have been unable to send 600 letters, whatever it was told."),
                P("Build the thin version first: registry, traces, and off switch. Do not start with a portal."),
            ], probe=("Why not buy a platform?",
                      "I expect to buy most of it: the gateway, the tracing, and perhaps the test harness. I would build the policy layer, because it encodes this bank's rules, and the connections to core systems. The test for each part is whether it makes us different, and whether we could leave the vendor in six months.")),
            stage("T", "Prove quality", "An agent handles a request in five steps and each step is right 97% of the time. Is that good enough?", [
                P(f"0.97 to the power of 5 = {pct(five)}. About one request in seven goes wrong somewhere. For a customer-facing action, that is not good enough."),
                P("Raise it by design: fewer steps, checks between steps, and a person who approves anything that cannot be undone."),
                P("Test at three levels: each tool call, the full task, and repeated runs of the same task to see how stable it is."),
                P("Set the bar by tier. The top tier needs measured task success, a wrongful-action rate, and attack tests for injected instructions. The low tier needs ten example questions and an owner."),
                P("Use a model to grade at scale only after checking it against people on a sample, and repeat that check when either model changes."),
            ], calc={"prompt": "Each of five steps is right 97% of the time, and errors are independent. How often is the whole task right? Answer in %.",
                     "parts": [part("Whole task right, %", five * 100, "%", "0.97 to the power of 5", d=1)]},
               probe=("The vendor changes the model under you next month. What happens?",
                      "The gateway pins the version, so nothing changes until we choose. When we want to move, every agent in the top two tiers runs its test set on the new version, and only those that pass are switched. That is one reason the test sets come before the platform features.")),
            stage("E", "Economics", "The chief financial officer asks why a control project needs SGD 1.8 million.", [
                P(f"Because it also makes agents cheaper to build. {new} agents a year at {sgd(each)} with {pct(share)} saved on shared parts is {mil(save, 2)} a year."),
                P(f"Less {sgd(run)} to run it: {mil(save - run, 2)} a year. Payback is about {pay:.0f} months."),
                P(f"Break-even is {be:.0f} new agents a year. If the bank plans fewer than that, buy a lighter tool and keep the controls."),
                P("Avoided harm is real and hard to size. State one example, the cost of the letters, and leave it out of the payback."),
                P("Fund it in two steps: controls now, and the shared build parts once five teams have signed up."),
            ], calc={"prompt": f"The platform costs {mil(build)} to build and {sgd(run)} a year to run. It saves {pct(share)} of the {sgd(each)} build cost on {new} new agents a year. Find the payback in months, and the number of new agents a year that covers the running cost.",
                     "parts": [part("Payback, months", pay, "months", "1.8 / (2.625 - 0.7) x 12", d=1, tol=0.04), part("Agents a year to cover running cost", be, "agents", "700,000 / (250,000 x 35%)")]}),
            stage("D", "Make it run", "Who runs this, and how do you stop it becoming the department of no?", [
                P("A small central team of about eight owns the platform and the standards. Business teams own their agents and the results."),
                P("Give it a service promise: low tier in two days, middle tier in two weeks, top tier in six. Publish how often it is met."),
                P("Risk sits in the design of the tiers and signs the top tier. It does not review all forty."),
                P("Move agents across when they next change, not all at once. The top tier moves first."),
                P("First 90 days: stop the four, finish the list, ship registry, traces, and off switch, then take three volunteer teams through it."),
                P("Measure two things together: time to approve a safe agent, and incidents. Either one alone will push the team the wrong way."),
            ], probe=("Two of the eleven teams refuse to move to your platform.",
                      "I would ask what it lacks for them, because they may be right. If the gap is real, it goes on the plan. If it is preference, the rule is simple for the top two tiers: no registration, no access to customer data. The data owners enforce that, so it does not depend on goodwill.")),
            stage("S", "Close to both sides", "The head of risk and the chief information officer are both in the room. Give them your recommendation.", [
                P("One recommendation that both can sign: stop four, tier the rest, build the shared controls once."),
                P("The number for each of them: 4 agents carry the customer risk, and the platform pays back in under a year."),
                P("What each has to give: risk accepts lighter rules for the low tier, and technology accepts that no agent runs without an owner."),
                P("The next step with a date."),
            ], model=("I recommend that we stop four agents today and keep the other thirty-six running. Those four can act on customers, and only one of them has an off switch. In four weeks, every agent will have an owner and a tier, and no agent will reach customer data without being registered. "
                      f"Then we build the shared parts once: identity, permissions, traces, and testing. It costs SGD 1.8 million, saves about {mil(save)} a year on the thirty agents you plan, and pays back in about {pay:.0f} months. "
                      "For risk, this means lighter rules for the low tier. For technology, it means no owner, no agent. If you both agree, I will bring the tier list to the committee in four weeks.")),
        ],
        "traps": ["Treating all agents as equally risky.", "Designing a platform before finding out what exists.", "Putting safety in the prompt.", "Counting avoided disasters in the payback.", "A central team with no service promise."],
    }
