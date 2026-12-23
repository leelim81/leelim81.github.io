"""Drills for the business case: follow-up questions, sums, structures, and exhibits."""
from common import bars, waterfall, table, n, sgd, pct, near

A, B, C, D, E, F = "Structure and hypothesis", "Numbers and exhibits", "Where AI fits", "Value and funding", "People and change", "Client and commercial"

PROBES = [
    (A, "You have been talking for three minutes. What is your answer?",
     "Give one, and label it. 'My best guess today is that price is the cause, because volume grew and profit fell. If the segment data shows otherwise, I will change it.' A labelled guess is useful. 'I need more data' is not."),
    (A, "Why is that branch in your structure?",
     "Because of something about this client. 'Half of its profit comes from spare parts, so I need to see what the new service does to parts.' If you cannot give a reason that belongs to this client, drop the branch and say so."),
    (A, "What have you left out?",
     "Name one thing and why. 'I left out regulation, because nothing you told me suggests a change in the rules. If there is one, it goes first.' It shows that you made a choice and did not forget."),
    (A, "Your first guess was wrong. What now?",
     "Say it plainly and move. 'So it is not price. That leaves cost for each parcel, and the last mile is the largest part. Can we look there?' Interviewers plant a wrong turn to see how you recover."),
    (A, "The client has five problems. Which one do you take first?",
     "The one that is large, that we can change, and that others wait for. I would size all five roughly in one minute and choose. I say what I am leaving for later, so that nobody thinks I missed it."),
    (A, "I do not have that data. What do you do?",
     "Estimate it, or find another way in. 'Then let me estimate it from the number of staff.' Or: 'If we do not have margin by customer, do we have price and distance by customer? That will get us close.'"),
    (A, "How do you know when you have done enough analysis?",
     "When more of it would not change the recommendation. If price is worth twice as much as the next lever, I do not need the third decimal. I would rather use the time to test whether the price rise would hold."),
    (B, "Your number looks too high. Are you sure?",
     "Check it against something known. 'It is 7.5 million on a cost base of 25, so 30%. That is large, but it is what the test showed.' If the check fails, find the error aloud. Correcting yourself costs little. Defending a wrong number costs a lot."),
    (B, "What does this chart tell you?",
     "Four sentences: what it shows, what stands out, what it means for the client, and what you want to see next. The third is the one that is scored."),
    (B, "The average looks fine. Why are you still digging?",
     "Averages hide groups that move in opposite directions. Two segments can each improve while the total falls, if the weaker one grows faster. One split by customer or product tells me whether the average is safe."),
    (B, "Is that cause, or only a link?",
     "Only a link so far. Customers with the AI module may have been better customers before they bought it. I would compare similar customers before and after. If that is impossible, I use the number with a warning and size the downside."),
    (B, "Which assumption worries you most?",
     "Name one and test it. 'The take-up of 20%. At 10% the profit is gone.' Then say how you would find out cheaply: 'Fifty signed customers would settle it.'"),
    (B, "Give me the number without the calculation.",
     "'About SGD 20 million a year.' Then stop. Senior people ask for the calculation when they want it. Have it ready in one line."),
    (B, "You rounded a lot. Does it matter?",
     "Only if it could change the decision. Price is worth 14 and the system 6, so an error of 10% changes nothing. If two options were within 10% of each other, I would do it again with exact numbers."),
    (C, "Everyone is using AI. Why are you not recommending it?",
     "I am, second. The first lever is larger, faster, and needs no technology. If we start with AI, the client waits nine months for a third of the value. I would rather bring AI in when the easy money has paid for it."),
    (C, "Would a simple rule not do the same?",
     "Often it does most of it, and then I would use the rule. I would run both on last year's data. If the model beats the rule by more than it costs to run, it earns its place. If not, we have saved a year."),
    (C, "What happens when the AI is wrong?",
     "It depends on who notices and what it costs. For a draft that a person checks, little. For a payment to a customer, a lot. So I put a person where a mistake is expensive or cannot be undone, and I put the cost of errors in the business case."),
    (C, "Our competitor has announced an AI assistant. Should we follow?",
     "First find out whether their customers use it and what it does for them. An announcement is not a result. If it takes customers from you, act. If it does not, spend the money on the thing that your own customers complain about."),
    (C, "Can generative AI replace this team?",
     "It can take over some tasks. A job is a set of tasks, and the hard ones usually stay. I would list the tasks, see which ones a tool does well enough on real examples, and then ask what the team could do with the time. That gives a number, and it is rarely the whole team."),
    (C, "Why would your AI project work when most do not?",
     "Because it starts from a decision that a named person makes every day, and that person helped to design it. Most fail because nobody needed them. The first test is not the model. It is whether that person changes what they do."),
    (C, "Is our data good enough?",
     "For this one decision, probably. I would not judge 'our data' as a whole. I would take the ten fields that this decision needs, look at a thousand records, and tell you in a week. Cleaning everything first is how two years go by."),
    (D, "You say it saves 10 minutes a day for each person. So what?",
     "So nothing, until someone decides what happens with it. Ten minutes for 500 people is about ten full-time jobs. It becomes money if you hire ten fewer people, or handle more work with the same team. I would ask who commits to which."),
    (D, "What is the payback?",
     "Investment divided by the yearly gain after running cost. 'Two million to build, three a year in gains, one to run: one year.' Then say what the gain depends on."),
    (D, "The finance director does not believe your benefits.",
     "Good, I want her to own the count. I would sit with her and agree on which line in the accounts will move, by how much, and by when. I would rather start with 5 million that she signs than 20 that she doubts."),
    (D, "We can afford one of the three. Which one?",
     "The one that pays soonest and makes the others easier. If the document reader is needed for the underwriting assistant, it goes first even if it is worth a little less. Then I would show when the second could start, paid for by the first."),
    (D, "Why should I fund this in stages? It sounds like hesitation.",
     "It is how you buy certainty cheaply. A fifth of the money answers the largest doubt in ten weeks. If the answer is good, you go faster, because nobody is arguing any more. If it is bad, you have kept four fifths."),
    (D, "What if we do nothing?",
     "Always worth a number. 'If nothing changes, profit falls by about 4 million a year, because the loss-making contracts are growing fastest.' Doing nothing has a cost, and it is the honest benchmark for every option."),
    (D, "How would you value the benefit that you cannot measure?",
     "I would name it, keep it out of the payback, and say how large it would need to be to matter. 'If better service keeps 1% more customers, that is another 2 million. I have not counted it.'"),
    (E, "People will resist this. What do you do?",
     "Find out what they would lose. Usually it is status, control, or a bonus, and it is reasonable. Then change that: put two of them on the design team, keep the final say with them where it matters, and fix the bonus before the launch."),
    (E, "Who should own this in our company?",
     "The person whose result changes. For prices, the commercial director, and not IT or the AI team. If that person does not want it, that is the first problem to solve, and it may be a reason to choose another project."),
    (E, "Our managers are paid on volume, and you want margin.",
     "Then they will deliver volume. Change the measure first, or run both for a quarter so that people see the difference in their own pay. It is the cheapest and most uncomfortable part of the plan, so I would raise it early."),
    (E, "Will people lose their jobs?",
     "Answer it before the project starts. 'In this plan, no. About 28% of the team leaves each year, and we stop replacing them.' If the honest answer is yes, say how many, when, and what you will offer. Vague answers do the most damage."),
    (E, "How do you get 22 local managers to follow one approach?",
     "Start with the ones who want it, and let their results speak. Give each manager control over limits, and publish the comparison. After two quarters, the rest usually ask. Then it becomes the standard."),
    (E, "The union is against it.",
     "I would meet them before the announcement, with the facts on jobs and monitoring. Their questions are often the right ones: who sees the data on my work, and who decides when the system is wrong? I would write the answers down."),
    (E, "How will we know that people really use it?",
     "Look at the work and not at logins. Do prices follow the suggestion? How often do people override it, and are they right when they do? If half of the suggestions are ignored after eight weeks, I would go and sit with the people who ignore them."),
    (F, "How would you run the first two weeks?",
     "Week one: agree on the goal, the owner, and the data, and talk to eight people who do the work. Week two: a first answer on one page, with the numbers that I have. I would show it to the client then, rough, because it is easier to correct in week two than in week six."),
    (F, "The client wants the answer that he already has in mind.",
     "I would take his answer as a serious option and test it with the others. If it wins, he has evidence. If it does not, I tell him alone, before the meeting, with the number that decided it. I would not hide it in an appendix."),
    (F, "What would you sell this client next?",
     "I would not start from what I can sell. In this work we saw that quotes take nine days, and that loses customers. If the first project pays, I would show him what that costs. He can decide whether it is worth looking at."),
    (F, "The client's team feels threatened by us.",
     "They often have a reason. I would make their expert the presenter of the first result, and ask what they have proposed before that was ignored. There is usually a good idea in the drawer, and it should get their name on it."),
    (F, "You disagree with the partner in front of the client. What do you do?",
     "In the room, I support the direction and add the fact that worries me as a question: 'Should we check the contract terms before we fix the date?' Then I talk to the partner directly afterwards. If the client is about to decide on something wrong, I say it in the room."),
    (F, "We only have budget for four weeks of your time.",
     "Then we answer one question well. 'Which contracts lose money, and what would it take to fix the ten worst?' You will have a decision and a list. I would not try to squeeze twelve weeks into four, because you would get a thin version of everything."),
    (F, "Why should I listen to a technology person about my business?",
     "You should not, on trust alone. Look at the number. If the large retailers cost you 17 million, it does not matter who found it. What I bring is that I can also tell you which of the technology promises you hear are real."),
]


def item(kind, prompt, answer, unit, steps, d=0, tol=0.02):
    return dict(kind=kind, prompt=prompt, answer=round(answer, 6), unit=unit, steps=steps, d=d, tol=tol)


def sums():
    out = []
    for fixed, price, var in [(600_000, 50, 30), (2_400_000, 120, 72), (900_000, 7.5, 4.5)]:
        q = fixed / (price - var)
        out.append(item("Break-even volume", f"A new service has fixed costs of {sgd(fixed)} a year. It sells for SGD {price:g} and costs SGD {var:g} for each unit. How many units a year does it need to break even?",
                        q, "units", [f"Margin for each unit: {price:g} - {var:g} = {price - var:g}.", f"{n(fixed)} / {price - var:g} = {n(q)} units."]))
    for rev, margin, drop in [(200e6, 0.10, 0.02), (80e6, 0.15, 0.03), (1_500e6, 0.08, 0.01)]:
        v = rev * drop
        out.append(item("Points of margin", f"A company has revenue of SGD {rev / 1e6:,.0f} million and an operating margin of {pct(margin)}. The margin falls by {drop * 100:.0f} point{'s' if drop > 0.01 else ''}. By what share does profit fall? Answer in %.",
                        drop / margin * 100, "%", [f"Profit before: {rev / 1e6:,.0f} x {pct(margin)} = {rev * margin / 1e6:,.0f} million.", f"Loss: {rev / 1e6:,.0f} x {pct(drop)} = {v / 1e6:,.1f} million.", f"{v / 1e6:,.1f} / {rev * margin / 1e6:,.0f} = {pct(drop / margin, 1)}."], d=1))
    for pop, share, times, price in [(6e6, 0.40, 12, 15), (3e6, 0.25, 4, 60), (10e6, 0.10, 50, 6)]:
        v = pop * share * times * price
        out.append(item("Market size", f"A country has {pop / 1e6:g} million adults. {pct(share)} of them use a service {times} times a year and pay SGD {price} each time. How large is the market a year? Answer in SGD million.",
                        v / 1e6, "SGD million", [f"Users: {pop / 1e6:g} million x {pct(share)} = {pop * share / 1e6:g} million.", f"Uses: x {times} = {pop * share * times / 1e6:g} million.", f"Value: x {price} = SGD {v / 1e6:,.0f} million."], tol=0.03))
    for up, margin in [(0.05, 0.20), (0.10, 0.40), (0.04, 0.12)]:
        loss = up / (margin + up)
        out.append(item("Price rise against lost volume", f"A product has a margin of {pct(margin)} of the price. You raise the price by {pct(up)}. What share of volume can you lose before profit falls? Answer in %.",
                        loss * 100, "%", [f"Margin before: {margin * 100:.0f} on a price of 100. After: {(margin + up) * 100:.0f}.", f"Same profit when volume = {margin * 100:.0f} / {(margin + up) * 100:.0f} = {pct(1 - loss, 1)}.", f"So you can lose {pct(loss, 1)}."], d=1, tol=0.03))
    for calls, mins_, hours_ in [(1_200_000, 6, 1_500), (400_000, 9, 1_600), (3_000_000, 4, 1_600)]:
        v = calls * mins_ / 60 / hours_
        out.append(item("Staff needed", f"A team handles {n(calls)} calls a year. Each takes {mins_} minutes. One person has {n(hours_)} hours of talking time a year. How many people does it need?",
                        v, "people", [f"Hours: {n(calls)} x {mins_} / 60 = {n(calls * mins_ / 60)}.", f"{n(calls * mins_ / 60)} / {n(hours_)} = {v:.0f} people."], tol=0.03))
    for people, saved, cost, real in [(500, 10, 60_000, 0.5), (2_000, 15, 80_000, 0.4), (800, 24, 50_000, 0.25)]:
        jobs = people * saved / 480
        v = jobs * cost * real
        out.append(item("Time saved to cash", f"A tool saves {saved} minutes a day for each of {n(people)} people. A working day is 480 minutes, and a person costs {sgd(cost)} a year. Only {pct(real)} of the time turns into cash. What is it worth a year? Answer in SGD thousand.",
                        v / 1e3, "SGD thousand", [f"Full-time jobs: {n(people)} x {saved} / 480 = {jobs:.1f}.", f"Full value: {jobs:.1f} x {n(cost)} = {n(jobs * cost)}.", f"In cash: x {pct(real)} = {sgd(v)}."], tol=0.03))
    for inv, gain, run in [(2e6, 3e6, 1e6), (4.5e6, 4e6, 1e6), (0.9e6, 1.5e6, 0.3e6)]:
        m = inv / (gain - run) * 12
        out.append(item("Payback", f"A project costs SGD {inv / 1e6:g} million. It brings SGD {gain / 1e6:g} million a year and costs SGD {run / 1e6:g} million a year to run. What is the payback in months?",
                        m, "months", [f"Net gain: {gain / 1e6:g} - {run / 1e6:g} = {(gain - run) / 1e6:g} million a year.", f"{inv / 1e6:g} / {(gain - run) / 1e6:g} x 12 = {m:.0f} months."], tol=0.04))
    for start, rate, years in [(100, 0.10, 3), (50, 0.20, 4), (400, 0.05, 5)]:
        v = start * (1 + rate) ** years
        out.append(item("Growth over years", f"Revenue is SGD {start} million and grows by {pct(rate)} a year. What is it after {years} years? Answer in SGD million.",
                        v, "SGD million", [f"{start} x {1 + rate:g} to the power of {years} = {v:.1f} million.", "A quick check: add the rate for each year, then a little more for growth on growth."], d=1, tol=0.03))
    for a, wa, b, wb in [(40, 0.3, 20, 0.7), (12, 0.6, 4, 0.4), (118, 0.3, 96, 0.7)]:
        v = a * wa + b * wb
        out.append(item("Blended average", f"One group is {pct(wa)} of sales with a figure of {a}%. The other is {pct(wb)} with {b}%. What is the blended figure? Answer in %.",
                        v, "%", [f"{wa:g} x {a} = {wa * a:.1f}.", f"{wb:g} x {b} = {wb * b:.1f}.", f"Total: {v:.1f}%."], d=1, tol=0.015))
    for val, p, cost in [(10, 0.3, 2), (6, 0.7, 3), (15, 0.4, 5)]:
        v = val * p - cost
        out.append(item("Expected value", f"A project costs SGD {cost} million. It has a {pct(p)} chance of bringing SGD {val} million, and otherwise brings nothing. What is the expected gain after cost? Answer in SGD million.",
                        v, "SGD million", [f"Expected value: {val} x {pct(p)} = {val * p:g} million.", f"Less the cost: {val * p:g} - {cost} = {v:g} million."], d=1, tol=0.03))
    for tasks, run, check, share, human in [(500_000, 0.20, 1.50, 0.20, 4.00), (1_000_000, 0.10, 2.00, 0.10, 1.50), (200_000, 0.50, 5.00, 0.30, 9.00)]:
        ai = run + check * share
        v = tasks * (human - ai)
        out.append(item("AI cost against people", f"People do {n(tasks)} tasks a year at SGD {human:.2f} each. An AI system costs SGD {run:.2f} a task, and {pct(share)} of tasks need a check by a person at SGD {check:.2f}. What is saved a year? Answer in SGD thousand.",
                        v / 1e3, "SGD thousand", [f"AI cost for each task: {run:.2f} + {pct(share)} x {check:.2f} = {ai:.2f}.", f"Saved for each task: {human:.2f} - {ai:.2f} = {human - ai:.2f}.", f"x {n(tasks)} = {sgd(v)}."], tol=0.03))
    for m, churn, cac in [(300, 0.20, 400), (1_200, 0.10, 3_000), (90, 0.25, 160)]:
        v = m / churn - cac
        out.append(item("Value of a customer", f"A customer brings {sgd(m)} of margin a year. {pct(churn)} of customers leave each year. It costs {sgd(cac)} to win one. What is a new customer worth, after the cost of winning them? Answer in SGD.",
                        v, "SGD", [f"Average stay: 1 / {pct(churn)} = {1 / churn:g} years.", f"Margin over that time: {n(m)} x {1 / churn:g} = {n(m / churn)}.", f"Less the cost: {n(m / churn)} - {n(cac)} = {n(v)}."]))
    for goal, got in [(64, 29.6), (24, 21), (15, 13.7)]:
        out.append(item("Share of the gap", f"The goal is SGD {goal} million a year. Your levers add up to SGD {got:g} million. What share of the goal is that? Answer in %.",
                        got / goal * 100, "%", [f"{got:g} / {goal} = {pct(got / goal)}.", "Say it in words as well: about half, almost all, a little short."], tol=0.03))
    for new, up in [(132, 0.10), (90, 0.20), (690, 0.15)]:
        v = new / (1 + up)
        out.append(item("Work back to last year", f"Sales are SGD {new} million this year, up {pct(up)}. What were they last year? Answer in SGD million.",
                        v, "SGD million", [f"This year = last year x {1 + up:g}.", f"{new} / {1 + up:g} = {v:.0f} million. Taking {pct(up)} off this year is the usual mistake."], tol=0.015))
    for i, x in enumerate(out, 1):
        x["id"] = f"n{i:02d}"
    return out


def sheet(i, title, meta, minutes, ask, points, model=None, exhibit=None):
    d = dict(id=i, title=title, meta=meta, minutes=minutes, ask=ask, points=[dict(t=t) for t in points])
    if exhibit:
        d["exhibit"] = exhibit
    if model:
        d["model"] = model
    return d


def sheets():
    near(0.3 * 41 + 0.7 * 21, 27), near((-18 - 15 + 2 - 16 + 4) / 5, -8.6), near(100 + 12 + 9 + 14 - 5, 130)
    structures = [
        sheet("st-profit", "Profit is down, sales are up", "Structure, profit", 3, "A chain of gyms has 8% more members than last year and 15% less profit. The owner asks why. Give your structure and your first guess in two minutes.",
              ["Profit = members x (income for each member - cost for each member) - fixed cost. Members are up, so the cause is in the other three.",
               "Income for each member: discounts, cheaper plans, fewer extras such as personal training.",
               "Cost: staff, rent, energy, and any new sites that are not full yet.",
               "Split by site first: new sites against old ones.",
               "A first guess: growth came from discounted plans or new sites. Say how you would check."],
              "Members are up and profit is down, so each member brings in less or costs more, or fixed costs have grown. I would start by site, because new gyms cost money for a year before they fill up. My first guess is that old gyms are fine and new ones are losing money, or that the new members came in on discounts. Do we have income and cost by site?"),
        sheet("st-enter", "Enter a new country", "Structure, market entry", 3, "A maker of electric bicycles sells in three countries and is thinking about a fourth. How would you help it decide?",
              ["The market: people who could buy, price level, growth, and what drives demand there, such as bike lanes and subsidies.",
               "Competition: who is there, at what price, and how they reach customers.",
               "Can this company win: product fit, brand, service network, and cost to land a bike.",
               "The money: investment, break-even volume, and time to get there.",
               "How to enter: online first, a distributor, or buying a local brand. And what this distracts from at home."],
              ),
        sheet("st-ai", "Where should we use AI?", "Structure, AI strategy", 3, "The head of a hospital group asks where AI would help the most. You have two minutes to give a structure that is not a list of tools.",
              ["Start with her goals: shorter waits, lower cost, better outcomes, or staff who stay. Ask which matters most this year.",
               "Follow the patient: booking, arrival, diagnosis, treatment, discharge. Ask where time and money are lost.",
               "For each step: is the problem a decision made often, a pile of documents, or a shortage of people?",
               "Filter by value, risk to patients, data, and an owner who wants it.",
               "Choose two, and say what you would not touch yet, such as diagnosis without a doctor."],
              "I would not start with AI. I would start with what you most need to fix this year. If it is waiting time, I would follow a patient from booking to discharge and find where hours are lost. Then I ask of each step whether it is a repeated decision, paperwork, or a shortage of people, because AI helps with the first two. I would pick two steps with low risk to patients and a leader who wants them."),
        sheet("st-size", "Size it without data", "Structure, estimation", 4, "How many robot vacuum cleaners are sold each year in a city of 5 million people? Lay out the steps, then make the estimate.",
              ["Work from households: 5 million people at 2.5 to a home is 2 million homes.",
               "Homes that own one: perhaps 15%, so 300,000 machines in use. Say why you chose 15%.",
               "Replacement: they last about five years, so 60,000 a year.",
               "New owners: if ownership grows by two points a year, that is 40,000 more.",
               "Total about 100,000 a year. Check it: one sale for every 20 homes.",
               "Name the weakest assumption and how you would check it."],
              ),
        sheet("st-price", "Raise the price?", "Structure, pricing", 3, "A software company has not raised its price in four years. The chief executive wants 10% more from January. What do you need to know?",
              ["What customers get from it in money, and what the alternatives cost.",
               "How hard it is to leave: data, training, and contracts.",
               "Which customers are cheap today and which already pay too much. One rise for all is rarely right.",
               "The arithmetic: how many customers can leave before the rise loses money.",
               "How to do it: new customers first, notice for old ones, something added in return, and a test in one segment."],
              ),
        sheet("st-cost", "Take out 15%", "Structure, cost", 3, "A public transport company must cut its operating cost by 15% in three years without cutting services. How do you break it down?",
              ["Start with where the money is: staff, energy, vehicles and maintenance, property, and administration.",
               "For each: do less of it, do it better, or pay less for it.",
               "Compare depots with each other before you compare with other companies. The best depot is proof that it can be done.",
               "Separate what is fixed by contract or law from what can move.",
               "Look for a few large items: maintenance timing, drivers' schedules, and energy. AI may help with the first two.",
               "Protect safety and punctuality, and say how you would watch them."],
              ),
        sheet("st-growth", "Growth has stopped", "Structure, growth", 3, "An online shop for pet food grew by 40% a year and is now flat. What would you look at?",
              ["Split growth: new customers, customers who come back, and spend for each order.",
               "New customers: cost to win one, channels, and whether the easy ones are used up.",
               "Coming back: orders by group of customers over time. Are newer groups worse?",
               "The market: has it slowed, or has someone taken share?",
               "A first guess, and the one chart that would test it."],
              "Growth is new customers, plus those who stay, times what they spend. I would look first at whether newer customers come back less than older ones. If so, the company has been buying growth from people who never needed it. One table settles it: orders by month since the first purchase, by year of joining."),
        sheet("st-buy", "Buy a competitor?", "Structure, acquisition", 3, "Two mid-sized logistics companies are talking about a merger. Your client would pay SGD 120 million. How do you decide whether it is a good idea?",
              ["Why do it: which goal does it serve that the client cannot reach alone?",
               "The target on its own: profit, customers, contracts, and what is wrong with it.",
               "Together: savings in depots, buying, and systems. Sales gains, counted with care. Customers who may leave.",
               "Price: value alone plus savings, less the cost of joining. How much of it goes to the seller?",
               "Can they do it: leaders, culture, systems, and what happens to daily work for a year."],
              ),
        sheet("st-public", "A ministry with a backlog", "Structure, public sector", 3, "A ministry takes 90 days to decide on building permits. The minister wants 30. She has heard that AI can read plans. Where do you start?",
              ["Find where the 90 days go: work time against waiting time. It is often 5 days of work and 85 of waiting.",
               "Look at the files: how many arrive incomplete and go back?",
               "Split simple from complex. Simple ones could be decided in a week by a rule.",
               "Then where AI fits: checking that a file is complete, and comparing plans with rules, with an officer who decides.",
               "Law and trust: who is responsible, reasons for a refusal, and equal treatment.",
               "Staff: what they gain, and what the union will ask."],
              ),
        sheet("st-fail", "The product that nobody uses", "Structure, diagnosis", 3, "A bank built an AI assistant for its advisers. It cost SGD 5 million, and one adviser in ten uses it. The head of the division wants to know whether to stop. How do you find out?",
              ["Separate three causes: they do not know it, they do not need it, or it is not good enough.",
               "Look at what those who tried it did next, and at those who use it every day.",
               "Check quality: 100 real questions, judged by good advisers.",
               "Check the work: does it save time at a moment that matters, and in the tool they already have open?",
               "Compare the cost to go on with the value at a use rate that is realistic. The 5 million is gone.",
               "Set a stop date and a use rate in advance."],
              ),
    ]
    exhibits = [
        sheet("ex-mix", "Everything improves, and the total falls", "Exhibit, mix", 3, "Margin improved in both product lines, and the company's margin fell. The chief executive thinks that finance made a mistake. Explain.",
              ["Finance is right. Last year: 0.5 x 40 + 0.5 x 20 = 30%. This year: 0.3 x 41 + 0.7 x 21 = 27%.", "Both lines gained one point. The company moved towards the line with half of the margin.",
               "So what: growth is coming from the weaker product. Better margins inside each line will not fix it.", "What next: is Premium shrinking, or is Standard growing? Those are different problems.",
               "Ask what the sales team is paid for."],
              "Finance is right. Each product earns a little more, but you now sell mostly the one that earns half as much. In a year, Standard went from half of your sales to 70%. I would like to know whether Premium customers are leaving, or whether Standard is bringing in new ones. The first is a problem. The second may be fine.",
              table("Margin and share of sales", ["Product", "Margin last year", "Margin now", "Share last year", "Share now"], [["Premium", "40%", "41%", "50%", "30%"], ["Standard", "20%", "21%", "50%", "70%"]])),
        sheet("ex-funnel", "Where applicants give up", "Exhibit, funnel", 3, "This is what happens to 100 people who start a loan application online. What do you tell the head of lending?",
              ["The largest loss is at the document step: 62 people arrive and 24 finish. More than 60% give up there.", "The first step loses 38, which is common. Many people are only looking.",
               "After the documents, almost everyone goes on. So the approval rules are not the problem.", "So what: the bank loses willing customers because it asks them to find paperwork.",
               "What next: which documents, and on which device? First remove what the bank already has. Then let people take a photo, and have software read it."],
              None, bars("People left at each step", ["People"], [["Started", 100], ["Entered details", 62], ["Uploaded documents", 24], ["Submitted", 21], ["Approved", 15]], unit="Out of 100 who started")),
        sheet("ex-walk", "What drove the cost", "Exhibit, bridge", 3, "Operating cost rose by 30% in a year. The operations director says that it is because of volume. Is he right?",
              ["Partly. Volume explains 12 of the 30.", "Overtime is the largest item, at 14, and wages add 9.", "Overtime and volume belong together: the company grew without hiring, and paid for it at overtime rates.",
               "Better productivity saved 5, so the teams are not the problem.", "So what: hire. Ask how much overtime would remain with full teams, and compare that with the cost of new staff."],
              "He is right about 12 of the 30. The larger item is overtime. My reading is that volume grew, nobody hired, and the gap was filled at overtime rates. That is a planning problem, and it can be fixed. How many hours of overtime is that, and what would the same hours cost with new staff?",
              waterfall("Operating cost, last year to this year", [["Last year", 100, "total"], ["Volume", 12, "step"], ["Wage rates", 9, "step"], ["Overtime", 14, "step"], ["Productivity", -5, "step"], ["This year", 130, "total"]], unit="Index, last year = 100")),
        sheet("ex-cohort", "Growth that hides a problem", "Exhibit, retention", 3, "A software company grows by 30% a year. The founder is proud of it. What does this table say?",
              ["Each row is a year of joining. Read across: older customers spend more every year.", "Read down the first column: 104, 98, 91. Each new group is worse after a year than the one before.",
               "So what: growth now depends on finding new customers, because the recent ones shrink.", "Possible causes: new kinds of customer, discounts, a weaker product, or a new competitor.",
               "What next: split the 2025 group by type of customer and by channel."],
              None, table("Revenue compared with the first year, by year of joining", ["Joined in", "After 1 year", "After 2 years", "After 3 years"], [["2023", "104%", "108%", "112%"], ["2024", "98%", "99%", ""], ["2025", "91%", "", ""]])),
        sheet("ex-price", "Who gets the discount", "Exhibit, pricing", 3, "This shows the list price and what customers pay, by size of customer. What stands out, and what would you do?",
              ["Discounts should grow with size. They do, until the very large customers, who pay more than the large ones.", "Large customers get 29% off, and very large ones 26%. Someone is negotiating well, or someone is giving it away.",
               "So what: there is no discount rule. Each salesperson decides.", "Size of the prize: moving Large from 71 to 80 is 13% more income from that group.",
               "What next: discounts by salesperson and by contract date. Then a rule with limits, and approval above them."],
              None, bars("List price and price paid", ["List", "Paid"], [["Small", 100, 96], ["Medium", 100, 88], ["Large", 100, 71], ["Very large", 100, 74]], unit="Index, list price = 100")),
        sheet("ex-pilot", "Did the pilot work?", "Exhibit, pilot result", 3, "An AI helper was tested in five branches. The average handling time fell by 9%. The sponsor wants to roll it out to all 80. What do you say?",
              ["The average hides two groups. Three branches improved by 15% to 18%. Two got slightly worse.", "So the question is what differs in branches C and E. Ask before you roll out.",
               "Likely reasons: training, a manager who did not support it, or a different kind of customer.", "There is no comparison group. Ask what happened in branches without the helper over the same weeks.",
               "So what: it can be worth 15% or more where it works. Fix C and E first, then go to ten branches, not 80."],
              "It works in three branches and not in two. An average of 9% describes none of them. Before 80 branches, I want to know what was different in C and E. If it is training, we fix it and the gain is closer to 16%. If it is the type of customer, we should only use it where it fits. Give me two weeks in those two branches.",
              bars("Change in handling time after eight weeks", ["Change"], [["Branch A", -18], ["Branch B", -15], ["Branch C", 2], ["Branch D", -16], ["Branch E", 4]], unit="Percent. Lower is better.")),
        sheet("ex-capacity", "The step that holds everything", "Exhibit, bottleneck", 3, "75 invoices arrive each day. The team wants an AI tool for the 'check' step, where most people work. What does the chart say?",
              ["The narrowest step is approval, at 60 a day. Checking can handle 90.", "75 arrive and 60 leave, so the pile grows by 15 a day.", "So what: a faster check only makes the pile in front of approval larger.",
               "The fix is in approval: who has to sign, and for which amounts. Letting small invoices through by rule may be enough.", "What next: the size of the invoices. If half are below SGD 500, a limit solves it in a week."],
              None, bars("Invoices each step can handle", ["Capacity"], [["Receive", 120], ["Check", 90], ["Approve", 60], ["Pay", 110]], unit="Invoices a day. 75 arrive each day.")),
        sheet("ex-survey", "What they say and what they do", "Exhibit, survey", 3, "A product team wants to invest in an AI summary because customers asked for it. Here is a survey and the usage data. What do you advise?",
              ["71% say that they want the AI summary, and 12% of those who have it use it.", "Export is the opposite: 35% call it important, and 64% use it every month.", "So what: what people say predicts poorly what they do. Decide on behaviour.",
               "Ask why the summary is not used: people cannot find it, do not trust it, or do not need it.", "What next: watch ten customers work. Before you invest more in the summary, see whether export has a problem, because many people depend on it."],
              None, bars("What customers say and what they use", ["Say it is important", "Use it each month"], [["AI summary", 71, 12], ["Mobile app", 66, 22], ["Search", 58, 61], ["Export", 35, 64]], unit="Percent of customers who have the feature")),
    ]
    return [dict(title="Structures", note="A prompt, two minutes to think, and your outline aloud. This is the part that sets the tone of the interview.", items=structures),
            dict(title="Exhibits", note="One chart or table each. Say four sentences: what it shows, what stands out, so what, and what next.", items=exhibits)]
