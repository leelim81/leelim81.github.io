"""Business cases 1 to 5: two on profit, three on growth. Fictional clients and numbers. Every figure is computed or asserted here."""
from common import P, stage, part, table, bars, waterfall, n, sgd, mil, pct, near


def courier():
    seg = [("Business customers", 40, 5.20, 4.30), ("Large online retailers", 70, 4.10, 4.35), ("Small online sellers", 30, 5.60, 4.60)]
    con = [v * (p - c) for _, v, p, c in seg]
    near(con[0], 36), near(con[1], -17.5), near(con[2], 30), near(sum(con) - 18.5, 30)
    failed = 100e6 * 0.14 * 1.80
    ai = failed * 0.30
    price = 70e6 * 4.10 * 0.05
    near(failed, 25.2e6), near(ai, 7.56e6), near(price, 14.35e6)
    both = ai - 1.5e6 + price
    near(48 + 22 - 14 - 21 - 5, 30)
    return {
        "id": "courier", "title": "Full vans, falling profit", "client": "Pellwick Couriers, a parcel company",
        "group": "Fix the profit", "kind": "Profitability, with an AI proposal on the table",
        "tests": ["A profit tree that fits the business", "Reading a bridge", "Segment economics", "Saying that AI is the second lever", "A clear close"],
        "blurb": "Volume is at a record and profit is down by more than a third. The chief executive wants an AI routing system.",
        "prompt": (
            "Pellwick Couriers delivers 140 million parcels a year. Volume has grown for five years, and the vans are full. Yet operating profit fell from SGD 48 million to SGD 30 million in two years. "
            "The chief executive has seen a demonstration of an AI routing system and thinks it will fix the problem. He asks for your view on how to get profit back to SGD 48 million. How would you approach it?"
        ),
        "stages": [
            stage("S", "Set the goal", "Where do you start?", [
                P("Restate the goal and test it.", "Yes: back to SGD 48 million of operating profit within two years."),
                P("Ask how the company makes money.", "A price per parcel, set by contract. Costs are sorting, line haul, and the last mile, plus central costs."),
                P("Ask who the customers are.", "Business customers, large online retailers, and small online sellers. The retailers have grown fastest."),
                P("Ask whether competitors see the same thing.", "Volumes are up for everyone. Two competitors have kept their margins."),
                P("Ask what the AI proposal is.", "A routing system. The vendor promises 8% shorter routes. Nobody has checked it against Pellwick's routes."),
            ]),
            stage("O", "Outline your approach", "How would you structure this?", [
                P("Split profit into price, mix, volume, and cost per parcel. Volume is up, so the fall has to come from price, mix, or cost."),
                P("Look by customer type, because the retailers have grown fastest and probably pay the least."),
                P("Look at cost by step: sorting, line haul, last mile, and failed deliveries."),
                P("Then the levers: contracts, operations, and technology, with the routing system as one option among several."),
                P("Give a first guess: growth has come from customers who do not cover their cost. Start there."),
            ], probe=("Why not start with routing? That is what he asked about.",
                      "Because he asked for SGD 18 million of profit, and routing is a guess at the answer. If the loss sits in pricing, shorter routes will not fix it. I will come back to routing with a number, so that he can compare it with the other levers.")),
            stage("L", "Read the bridge", "Here is the profit bridge. What does it tell you?", [
                P("Volume added SGD 22 million, so growth itself is not the problem."),
                P("Price and mix took away 14 million and last-mile cost took away 21 million. Those two explain almost all of the fall."),
                P("The last mile is the biggest single item. Home deliveries cost more than business deliveries, so mix may be driving cost as well as price."),
                P("Fuel and other costs are only 5 million. Do not spend time there."),
                P("Next question: which customers sit behind the price and last-mile bars?"),
            ], exhibit=waterfall("Operating profit, two years ago to now", [["Two years ago", 48, "total"], ["Volume", 22, "step"], ["Price and mix", -14, "step"], ["Last-mile cost", -21, "step"], ["Fuel and other", -5, "step"], ["Now", 30, "total"]], unit="SGD million")),
            stage("L", "Find the segment", "Now by customer type. Which customers make money?", [
                P(f"Business customers earn 0.90 a parcel, or {con[0]:.0f} million. Small sellers earn 1.00 a parcel, or {con[2]:.0f} million."),
                P(f"Large retailers lose 0.25 a parcel on 70 million parcels: a loss of {-con[1]:.1f} million a year."),
                P("Half of all parcels lose money before central costs. That is the answer to 'full vans, falling profit'."),
                P(f"Check the total: 36 - 17.5 + 30 = {sum(con):.1f} million, less 18.5 million of central cost = 30 million. It ties to the bridge."),
                P("Be careful: some last-mile cost is fixed in the short term, so dropping the retailers would not save all of 4.35 a parcel."),
            ], exhibit=table("Economics per parcel", ["Customer type", "Parcels a year", "Price", "Cost before central cost"], [[a, f"{v} million", f"{p:.2f}", f"{c:.2f}"] for a, v, p, c in seg], note="SGD per parcel. Central cost is SGD 18.5 million a year."),
               calc={"prompt": "What do the large online retailers contribute in total, before central cost? Use a minus sign for a loss.",
                     "parts": [part("Contribution of large retailers, SGD million", con[1], "SGD million", "70 x (4.10 - 4.35)", d=1, tol=0.02)]},
               probe=("So would you drop the large retailers?",
                      "Not yet. They fill the vans and carry part of the fixed cost. I would first try to make them pay: a price rise, a charge for a second attempt, or delivery to pick-up points. If a contract still loses money after that, I would let it go when it expires.")),
            stage("V", "Size the levers", f"14% of the 100 million home parcels need a second attempt, at SGD 1.80 each. A system that predicts when people are home could cut failures by 30%. Compare that with a 5% price rise for large retailers.", [
                P(f"Second attempts cost 100 million x 14% x 1.80 = {mil(failed)} a year."),
                P(f"Cutting them by 30% saves {mil(ai, 2)}. Running the system costs about 1.5 million, so call it 6 million."),
                P(f"A 5% rise is 0.205 a parcel x 70 million = {mil(price, 2)}, with no investment."),
                P(f"Together they are worth about {mil(both)}. That is more than the 18 million he needs."),
                P("Price is twice as big and faster. The AI system is worth doing, second."),
                P("Test the price: even if some retailers leave, they lose money today, so the downside is small."),
            ], calc={"prompt": "Work out the yearly saving from cutting failed deliveries by 30%, before running costs. Then work out the gain from a 5% price rise for large retailers, with no loss of volume.",
                     "parts": [part("Saving from fewer failures, SGD million", ai / 1e6, "SGD million", "100 x 14% x 1.80 x 30%", d=2, tol=0.03), part("Gain from the price rise, SGD million", price / 1e6, "SGD million", "70 x 4.10 x 5%", d=2, tol=0.03)]},
               probe=("A retailer with 20 million parcels says it will leave if you raise prices.",
                      "On average those parcels lose 0.25 each, which is SGD 5 million a year. If they leave and we can take out the variable cost, profit goes up. I would check how much of the cost really goes away. If most of it is drivers and vans on short contracts, I would hold the price.")),
            stage("E", "Weigh the options", "What about the routing system he asked for?", [
                P("Take the claim seriously and test it: 8% shorter routes only saves money if a van can do more stops or a route can be dropped."),
                P("Routes here are dense and full. The time goes on stops and failed attempts, not on driving. Expect less than the vendor says."),
                P("Compare on value, speed, and risk: price first, failed deliveries second, routing third."),
                P("Offer a cheap test: run the system on two depots for six weeks against two similar depots."),
                P("Name what would change your mind: if drivers spend more than half of their day between stops, routing moves up."),
            ]),
            stage("I", "Implement it", "How do you make this happen?", [
                P("Months 1 to 3: rank retailer contracts by loss per parcel and expiry date. Start with the three worst."),
                P("Give the sales team a floor price and a reason to hold it. If they are paid on volume, change that first."),
                P("Months 2 to 6: pilot the delivery-time prediction in one city, with a control area."),
                P("Name owners: the commercial director for price, the operations director for the pilot."),
                P("Main risk: retailers move together. Stagger the talks and keep pick-up points ready as the cheaper choice."),
            ]),
            stage("T", "Tell the chief executive", "He has one minute before his next meeting. What do you tell him?", [
                P("Answer first: the problem is price, not routes."),
                P("The number: half of your parcels lose money, and that costs SGD 17.5 million a year."),
                P("The plan: raise prices for large retailers, then cut failed deliveries. Together about 20 million."),
                P("Deal with his idea openly: test routing in two depots."),
                P("The next step this week."),
            ], model=("Your vans are full of parcels that lose money. Large online retailers are half of your volume and cost you SGD 17.5 million a year. I would do two things. First, raise their prices by 5% as contracts come up, which is worth about 14 million. "
                      "Second, use a prediction of when people are home to cut failed deliveries, which is worth about 6 million after costs. That takes you past SGD 48 million. Routing may help, so test it in two depots before you buy it. This week I need the list of retailer contracts by expiry date.")),
        ],
        "traps": ["Accepting AI routing as the question.", "Looking at average cost per parcel, which hides the loss.", "Saying 'drop the customer' without asking which costs go away.", "Leaving out what the sales team is paid for."],
    }


def service():
    calls, cost = 6.0e6, 6.50
    base = calls * cost
    text = 1.1e6 * 0.8 * cost - 0.3e6
    voice = 2.7e6 * 0.45 * (cost - 0.90) - 1.5e6
    tot = text + voice
    near(base, 39e6), near(text, 5.42e6), near(voice, 5.304e6), near(tot / base, 0.27497, 1e-3)
    gone = (1.1e6 * 0.8 + 2.7e6 * 0.45) / calls
    near(gone, 0.34917, 1e-3)
    return {
        "id": "service", "title": "Twenty percent out of the call centre", "client": "Halvane Bank, a retail bank",
        "group": "Fix the profit", "kind": "Cost reduction with a voice agent",
        "tests": ["Demand before automation", "A fair value for an AI agent", "Turning time into cash", "Staff and customer risk"],
        "blurb": "The chief operating officer wants a voice agent to cut service cost by 20%. The cheapest saving is a text message.",
        "prompt": (
            "Halvane Bank's call centre handles 6 million calls a year at an average cost of SGD 6.50. The chief operating officer has promised the board a 20% cut in the cost of service within 18 months. "
            "She plans to buy an AI voice agent to do it, and asks you to help choose the vendor. What would you advise?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you ask first?", [
                P("Confirm the target in money.", "SGD 39 million a year today, so 20% is SGD 7.8 million, as a yearly rate in 18 months."),
                P("Ask what must not get worse.", "Customer satisfaction, complaints, and fraud losses."),
                P("Ask how many people work there and how many leave each year.", "600 agents. About 28% leave each year."),
                P("Ask whether job cuts are acceptable.", "No forced cuts. Not replacing people who leave is fine."),
                P("Ask why a voice agent.", "A competitor announced one. No analysis of the calls has been done."),
            ]),
            stage("O", "Outline your approach", "How will you break this down?", [
                P("Cost of service = calls x time per call x cost per minute. AI is one way to act on the first two."),
                P("Ask of each kind of call: should it exist, can the customer do it alone, can a machine do it, or does it need a person?"),
                P("That order matters. Removing the cause of a call costs less than automating it."),
                P("Then size each lever, check it against what must not get worse, and plan the change in staffing."),
                P("First guess: a good share of calls come from something the bank failed to tell customers."),
            ], probe=("She asked for a vendor choice, not a study.",
                      "She promised a number to the board. I would give her the vendor view in three weeks and use the first week to see which calls a voice agent can take. Without that she would sign a contract sized on the wrong calls.")),
            stage("L", "Read the calls", "Here are the reasons people call. What stands out?", [
                P("Card and PIN problems plus balance questions are 2.7 million calls, or 45%. They are simple and need a security check. A voice agent fits."),
                P("1.1 million people call to ask where their application is. The bank creates those calls by staying silent."),
                P("Fee disputes and advice are 1.6 million calls. They need judgment, and handling them badly costs customers."),
                P("Ask for time per call by reason. A share of calls is not a share of cost."),
                P("So there are three different answers here: remove, automate, and protect."),
            ], exhibit=bars("Calls a year by reason", ["Calls"], [["Card and PIN problems", 1.5], ["Balance and payments", 1.2], ["Where is my application", 1.1], ["Advice and complex cases", 0.9], ["Fee disputes", 0.7], ["Other", 0.6]], unit="Millions", d=1)),
            stage("L", "Find the cause", "Why do 1.1 million people call about an application?", [
                P("Give possible causes in a sensible order: no confirmation, no progress updates, slow decisions, or missing documents."),
                P("The data says that 80% of these calls come after day three, and that the bank sends nothing between the form and the decision."),
                P("So the fix is a message at each step, plus a page that shows progress. It is not an AI problem."),
                P("Check the deeper cause: why a decision takes nine days. Shortening that may be worth more than the calls."),
                P("Say what you would verify: listen to 50 calls before you spend anything."),
            ], exhibit=table("Calls about applications", ["Day after applying", "Share of these calls", "What the bank has sent by then"], [["1 to 3", "20%", "A receipt"], ["4 to 6", "45%", "Nothing more"], ["7 to 9", "35%", "Nothing more"]])),
            stage("V", "Size both", "Messages would stop 80% of application calls and cost SGD 0.3 million a year. A voice agent resolves 45% of card and balance calls at 0.90 a call and costs SGD 1.5 million a year to run. What is each worth?", [
                P(f"Messages: 1.1 million x 80% x 6.50 = 5.72 million, less 0.3 million = {mil(text, 2)}."),
                P(f"Voice agent: 2.7 million x 45% = 1.215 million calls x (6.50 - 0.90) = 6.8 million, less 1.5 million = {mil(voice, 1)}."),
                P(f"Together: {mil(tot)}, or {pct(tot / base)} of the cost base. The target is 20%."),
                P("The messages alone deliver 14%, in weeks and at low risk."),
                P("The 6.50 is an average cost. It turns into cash only when fewer people are needed."),
            ], calc={"prompt": "Work out the yearly net saving of each lever.",
                     "parts": [part("Messages, SGD million", text / 1e6, "SGD million", "1.1 x 80% x 6.50 - 0.3", d=2, tol=0.03), part("Voice agent, SGD million", voice / 1e6, "SGD million", "2.7 x 45% x 5.60 - 1.5", d=2, tol=0.03)]},
               probe=("Where does the 45% come from? The vendor says 70%.",
                      "Vendors often count calls that end without a person, and that includes people who gave up. I count problems solved with no second call in seven days. I would write that definition into the contract and pay on it. If the vendor is right, we both gain.")),
            stage("E", "Weigh the options", "Which would you do, and in what order?", [
                P("Messages first: fast, cheap, and customers like them."),
                P("Voice agent second, for card and balance calls only, with a clear way to reach a person at any moment."),
                P("A helper for agents on complex calls third: it finds the answer and writes the notes. Lower risk, smaller saving."),
                P("Leave fee disputes and advice with people for now. The cost of a wrong answer is a lost customer or a complaint to the regulator."),
                P("On vendors: compare them on 500 of your own recorded calls, with your definition of solved."),
            ], probe=("What if customers hate it?",
                      "Then we stop. I would route 10% of card calls to it first, and compare satisfaction, repeat calls, and complaints with the other 90%. The rule is set before launch: if repeat calls rise by more than two points, it does not expand.")),
            stage("I", "Implement it", "How do the savings turn into money without job cuts?", [
                P(f"About {pct(gone)} of calls would go away. With 28% of agents leaving each year, not replacing leavers gets there in about 15 months."),
                P("Freeze hiring from the day the messages go live, or the saving will not appear."),
                P("Move experienced agents to disputes and advice, and train them for it."),
                P("Tell staff the plan before the vendor is announced. If they hear 'AI' first, the good ones leave first."),
                P("Fraud is the special risk: a voice agent must not reset a PIN without strong checks. Bring the fraud team in from the start."),
            ]),
            stage("T", "Tell the chief operating officer", "Close it.", [
                P("Answer first: you can beat the 20%, and the voice agent is the second step."),
                P("The numbers: 14% from messages, and another 14% from the agent on two kinds of call."),
                P("How it becomes cash: hiring stops while people leave naturally."),
                P("The risk: customers and fraud, with a 10% trial and a stop rule."),
                P("What you need from her now."),
            ], model=(f"You can get to 27%, not 20%, and the first half does not need AI. 1.1 million customers call to ask where their application is, because nobody tells them. A message at each step costs SGD 0.3 million and saves about 5.4 million a year. "
                      "Then a voice agent for card and balance calls adds about 5.3 million. The savings become cash if you stop hiring now, because 28% of the team leaves each year. I would test the agent on 10% of card calls with a stop rule. Can we start the messages this month?")),
        ],
        "traps": ["Starting with the vendor choice.", "Counting every automated call as solved.", "Reporting time saved as money saved.", "Forgetting the calls that the bank itself creates.", "Ignoring fraud on PIN resets."],
    }


def compressor():
    base, big, reach, take = 24_000, 0.60, 0.70, 0.20
    addr = base * big * reach
    con = addr * take
    price, cost, parts_lost, fixed, invest = 6_000, 3_800, 900, 2.5e6, 6e6
    rev = con * price
    gross = con * (price - cost)
    lost = con * parts_lost
    net = gross - lost - fixed
    price2 = 7_500
    net2 = con * (price2 - cost - parts_lost) - fixed
    near(addr, 10_080), near(con, 2_016), near(gross, 4_435_200), near(lost, 1_814_400), near(net, 120_800), near(net2, 3_144_800)
    worth = 8_000 * 4 * 0.30 + 3_000
    near(worth, 12_600)
    return {
        "id": "compressor", "title": "Selling uptime", "client": "Dunmarrow Compressors, an industrial manufacturer",
        "group": "Grow", "kind": "Entering a new business",
        "tests": ["Sizing from an installed base", "Cannibalisation", "Pricing from customer value", "Capability gaps", "A staged entry"],
        "blurb": "A machine maker wants to sell uptime contracts with predictive maintenance. The first plan makes almost nothing.",
        "prompt": (
            "Dunmarrow makes industrial air compressors. It sells machines and spare parts, and growth has stopped. The chief executive wants to sell 'uptime': for a yearly fee, Dunmarrow monitors a customer's compressor, predicts failures, and fixes it before it stops. "
            "Should Dunmarrow enter this business, and how?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you want to know first?", [
                P("Ask what success looks like.", "SGD 3 million of extra profit a year by year three, for an investment of about SGD 6 million."),
                P("Ask what the company sells today.", "24,000 machines are in use. Half of its profit comes from spare parts."),
                P("Ask who maintains the machines now.", "Customers' own staff, or local service firms. Dunmarrow has 40 engineers for warranty work."),
                P("Ask what it has already.", "Sensors on the newest models. No software team and no remote monitoring."),
                P("Ask who else offers this.", "One large competitor does, for its biggest customers only."),
            ]),
            stage("O", "Outline your approach", "How would you decide?", [
                P("Four questions: is there a market, can we win in it, does it pay, and how would we enter?"),
                P("Market: how many machines, what downtime costs the customer, and what they pay today."),
                P("Win: data, engineers, software, and trust, compared with local service firms."),
                P("Pays: price, cost to serve, and what happens to spare parts, since those are half of the profit."),
                P("First guess: the market is real, and the danger is that we eat our own parts business."),
            ]),
            stage("L", "Size the market", "How many contracts could they sell by year three?", [
                P("Start from the installed base, not from the whole market: 24,000 machines."),
                P("60% are large enough for downtime to matter, and 70% of those can take a sensor."),
                P(f"That gives {n(base)} x 60% x 70% = {n(addr)} machines."),
                P(f"If one in five signs up by year three, that is {n(con)} contracts, or {mil(rev)} of revenue at SGD 6,000 each."),
                P("Check the pace: about 13 new contracts a week. With no service sales team today, that is a stretch."),
            ], exhibit=table("The installed base", ["Fact", "Value"], [["Machines in use", n(base)], ["Large enough for downtime to matter", "60%"], ["Of those, can take a sensor", "70%"], ["Take-up by year three, from a customer survey", "20%"], ["Planned price a year", "SGD 6,000"]]),
               calc={"prompt": "How many contracts by year three, and how much revenue a year?", "parts": [part("Contracts", con, "contracts", "24,000 x 60% x 70% x 20%"), part("Revenue, SGD million", rev / 1e6, "SGD million", "2,016 x 6,000", d=1, tol=0.03)]},
               probe=("Your survey says 20% would sign. Do you believe it?",
                      "Less than that. People say yes to a survey and no to an invoice. I would plan on 10% until 50 real customers have signed, and check whether the business still works at that level.")),
            stage("L", "Look at what it replaces", "What happens to the rest of the business?", [
                P("Better maintenance means fewer failures, and fewer failures mean fewer emergency parts."),
                P(f"Each contract loses about SGD 900 of parts margin: {n(con)} x 900 = {mil(lost)} a year."),
                P("The gain in parts is smaller than it looks as well: planned parts are bought in advance, at a discount."),
                P("On the other side, a contract keeps local service firms and their copied parts out."),
                P("Say it plainly: half of today's profit depends on machines breaking down. The sales team knows this and may resist."),
            ], exhibit=bars("Profit per machine a year", ["Today", "With an uptime contract"], [["Parts margin", 1_500, 600], ["Service margin", 100, 2_200]], unit="SGD per machine")),
            stage("V", "Does it pay?", "A contract costs SGD 3,800 a year to serve, and the unit has fixed costs of SGD 2.5 million. What is the profit in year three at SGD 6,000? And at SGD 7,500?", [
                P(f"At 6,000: 2,200 margin less 900 of lost parts = 1,300 x {n(con)} = 2.62 million. Less 2.5 million fixed = {mil(net)}. Almost nothing."),
                P(f"At 7,500: 2,800 x {n(con)} = 5.64 million, less 2.5 million = {mil(net2)}. That meets the goal."),
                P(f"Can the customer pay it? Four days of downtime a year at SGD 8,000, cut by 30%, is 9,600. Add 3,000 of maintenance they no longer buy: {n(worth)} of value."),
                P("At 7,500 the customer keeps 40% of the value. That is a fair offer."),
                P("The answer turns on price. So test the price before you build anything."),
            ], calc={"prompt": "Yearly profit in year three at each price, after lost parts margin of SGD 900 a contract and SGD 2.5 million of fixed cost. Use 2,016 contracts.",
                     "parts": [part("At SGD 6,000, SGD million", net / 1e6, "SGD million", "2,016 x (6,000 - 3,800 - 900) - 2.5 million", d=2, tol=0.1), part("At SGD 7,500, SGD million", net2 / 1e6, "SGD million", "2,016 x (7,500 - 3,800 - 900) - 2.5 million", d=2, tol=0.03)]},
               probe=("The head of sales says customers will never pay 7,500.",
                      "She may be right about some of them. For a plant where a stopped compressor costs 8,000 a day, 7,500 is one day. For a small workshop it is too much. I would sell first to the plants with the highest cost of downtime, and offer the workshop a monitoring-only plan.")),
            stage("E", "Choose how to enter", "Build it, buy it, or partner?", [
                P("The software is not special. Partner for the monitoring platform, and keep the rights to the data."),
                P("The failure prediction is special, because only Dunmarrow has 20 years of repair records. Build that, with help."),
                P("Field service is the real gap: 40 engineers cannot cover 2,000 contracts. Sign up the better local service firms as partners."),
                P("Start simple: alerts from temperature and vibration limits. Add a learned model when there is failure data to learn from."),
                P("Buying a service company is an option for later, once the demand is proven."),
            ], probe=("How good does the prediction have to be?",
                      "Good enough to beat the calendar. If we visit on every alert, false alerts cost an engineer's visit, about SGD 600. A missed failure costs us the repair and the customer's trust. I would start with a wide safety margin and tighten it as the data grows.")),
            stage("I", "Implement in stages", "Lay out the first year.", [
                P("Months 1 to 3: sell 50 contracts at 7,500 to customers with a high cost of downtime, before the product is finished."),
                P("Months 4 to 9: run them with simple alerts and partner engineers. Measure downtime against similar machines without a contract."),
                P("Month 10: decide. Go on if 50 customers signed, downtime fell by 20% or more, and cost to serve is below 4,000."),
                P("Give it a leader outside the parts division, who reports to the chief executive."),
                P("Pay the sales team for contract value, or they will protect parts."),
            ]),
            stage("T", "Tell the chief executive", "Should they do it?", [
                P("Yes, at the right price and in stages."),
                P("One number: at 6,000 it makes almost nothing. At 7,500 it makes about SGD 3 million a year."),
                P("Why: it takes away from parts, so the price has to reflect the value of uptime."),
                P("The first step: 50 paying customers before the main investment."),
                P("The risk: field service capacity and an unwilling sales team."),
            ], model=("Yes, but not with the current plan. At SGD 6,000 a contract you make almost nothing, because every contract costs you SGD 900 of parts margin. At 7,500 you make about SGD 3 million a year by year three, and the customer still keeps 40% of the value. "
                      "So the first thing to prove is the price, not the technology. Sell 50 contracts at 7,500 to plants where a stopped machine costs the most. Use a partner's platform and simple alerts. If they sign and downtime falls by a fifth, invest the rest of the 6 million.")),
        ],
        "traps": ["Sizing the whole market instead of the installed base.", "Forgetting the lost parts margin.", "Setting the price from cost.", "Building the platform before selling a contract."],
    }


def hotel():
    rooms, occ, adr, pocc, padr = 4_400, 0.84, 180, 0.78, 215
    rp, prp = occ * adr, pocc * padr
    gap = (prp - rp) * rooms * 365
    room_rev = rooms * 365 * occ * adr
    full = 0.35 * 365 * rooms * 30
    shift = room_rev * 0.10 * 0.18
    near(rp, 151.2), near(prp, 167.7), near(gap, 26_499_000), near(room_rev, 242_827_200), near(full, 16_863_000), near(shift, 4_370_889.6)
    return {
        "id": "hotel", "title": "Fully booked and flat", "client": "Aldercourt Hotels, a chain of city hotels",
        "group": "Grow", "kind": "Revenue growth and pricing",
        "tests": ["Rate against occupancy", "Benchmarking fairly", "A simple rule against a model", "Channel cost", "Trust of hotel managers"],
        "blurb": "Occupancy is the best in the market. Revenue per room is not. The owner wants to open more hotels.",
        "prompt": (
            f"Aldercourt runs 22 city hotels with {n(rooms)} rooms. Its occupancy is the highest in its market, and the chief executive is proud of it. Revenue has not grown for two years. "
            "The board is about to approve three new hotels to restart growth. Before it does, the chairman asks you where growth should come from. How do you think about it?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you clarify?", [
                P("Ask what growth the board wants.", "10% more revenue in two years, about SGD 24 million, without a loss of margin."),
                P("Ask what the new hotels would cost.", "SGD 150 million, and they would open in three years."),
                P("Ask how prices are set.", "Each hotel manager sets a seasonal rate card twice a year, with small weekly changes."),
                P("Ask how guests book.", "Travel sites, the company's own site, and corporate contracts."),
                P("Ask what managers are paid on.", "Occupancy and guest rating."),
            ]),
            stage("O", "Outline your approach", "How would you structure growth?", [
                P("Growth from existing rooms, from other services in the hotels, or from new hotels. Take them in that order, because the first is fastest and cheapest."),
                P("For existing rooms: revenue = rooms x occupancy x rate, less the cost of the booking channel."),
                P("Compare each part with peers, then look inside: by night, by guest type, by channel."),
                P("Then test the new hotels against what the existing ones could earn."),
                P("First guess: with occupancy this high, prices are too low on busy nights."),
            ]),
            stage("L", "Compare with peers", "How does Aldercourt compare?", [
                P(f"Revenue per available room: 84% x 180 = {rp:.0f} against 78% x 215 = {prp:.0f} for peers. They earn 11% more with emptier hotels."),
                P(f"The gap is worth {prp - rp:.1f} x {n(rooms)} rooms x 365 nights = {mil(gap)} a year. That is the whole growth target."),
                P("High occupancy is a sign of low prices here, not of strength."),
                P("Check that the peers are alike: location, star rating, and age of the hotels. Part of the gap may be quality."),
                P("The managers are paid on occupancy, so they are doing what they were asked to do."),
            ], exhibit=table("Aldercourt and similar hotels", ["Measure", "Aldercourt", "Peers"], [["Occupancy", "84%", "78%"], ["Average rate a night", "SGD 180", "SGD 215"], ["Share booked through travel sites", "52%", "35%"], ["Guest rating", "8.4", "8.5"]]),
               calc={"prompt": "What is the gap in revenue per available room, and what is it worth in a year across all 4,400 rooms?", "parts": [part("Gap per room per night, SGD", prp - rp, "SGD", "0.78 x 215 - 0.84 x 180", d=1, tol=0.03), part("Worth a year, SGD million", gap / 1e6, "SGD million", "16.5 x 4,400 x 365", d=1, tol=0.03)]}),
            stage("L", "Look by night", "Here is occupancy by day of the week. What do you notice?", [
                P("Tuesday to Thursday are full, or close to it. The hotels turn guests away on those nights at a normal price."),
                P("Peers charge 30% more on those nights and still fill close to 90% of their rooms."),
                P("On Sunday the hotels are half empty at almost the same rate."),
                P("So one price for every night is wrong in both directions."),
                P("Ask how early the busy nights fill. If they sell out three weeks ahead, the price was too low from the start."),
            ], exhibit=bars("Average rate by day of the week", ["Aldercourt", "Peers"], [["Sunday", 172, 150], ["Monday", 180, 205], ["Tuesday to Thursday", 184, 240], ["Friday", 180, 200], ["Saturday", 180, 205]], unit="SGD a night", note="Aldercourt's occupancy: Sunday 52%, Monday 82%, Tuesday to Thursday 97%, Friday 84%, Saturday 80%."),
               probe=("Business guests will complain about higher prices.",
                      "Some will. Corporate contracts have fixed rates, so regular business guests are protected. The increase falls on people who book late for a busy night, and they already pay it at other hotels. I would track rebooking by corporate guests as the warning sign.")),
            stage("V", "Size it", "On 35% of nights the hotels are full. What are SGD 30 more on those nights worth? And what if 10 points of bookings moved from travel sites, at 18% commission, to their own site?", [
                P(f"Full nights: 35% x 365 = 128 nights x {n(rooms)} rooms x 30 = {mil(full)} a year, almost all of it profit."),
                P(f"Room revenue is about {mil(room_rev, 0)}. Ten points is 24 million, and 18% of that is {mil(shift)}."),
                P(f"Together about {mil(full + shift, 0)}, against a target of 24 million."),
                P("Lower Sunday prices could close much of the rest."),
                P("Compare with the new hotels: SGD 150 million and three years for the same growth."),
            ], calc={"prompt": "Work out the yearly value of each lever. Room revenue is SGD 243 million a year.", "parts": [part("SGD 30 more on full nights, SGD million", full / 1e6, "SGD million", "0.35 x 365 x 4,400 x 30", d=1, tol=0.03), part("Ten points moved to own site, SGD million", shift / 1e6, "SGD million", "243 x 10% x 18%", d=1, tol=0.03)]}),
            stage("E", "Choose the tool", "Does this need AI?", [
                P("Not to start. A simple rule, such as raising the rate by 15% once a night is 80% booked three weeks ahead, captures a large part of it."),
                P("A model earns its place later: it forecasts demand by night and suggests a price, including for events and slow days."),
                P("Revenue management systems exist and can be bought. This is not where Aldercourt should build."),
                P("Compare the two on the same hotels: rule against system. Pay for the system only if it beats the rule by more than it costs."),
                P("The larger obstacle is the manager's bonus, not the forecast."),
            ], probe=("The vendor promises 7% more revenue. Would you sign?",
                      "I would sign a test. Seven percent of 243 million is 17 million, and a simple rule may give us 10 of that for free. Six hotels get the system, six get the rule, and six carry on as now, for three months. We pay for the difference between the first two.")),
            stage("I", "Implement it", "How do you get 22 managers to raise their prices?", [
                P("Change the measure first: revenue per available room, in place of occupancy."),
                P("Start with six hotels whose managers volunteer. Let them set the upper and lower limits."),
                P("Show each manager the nights they sold out and what they left behind."),
                P("Months 1 to 3: the rule in six hotels. Months 4 to 6: the rest, and the system test."),
                P("Watch guest rating, corporate renewals, and complaints. Agree on the level at which you would step back."),
            ]),
            stage("T", "Tell the chairman", "Should the board approve the new hotels?", [
                P("Not yet. Fix the price of the rooms you have."),
                P("The number: about SGD 21 million a year from the current hotels, close to the full target."),
                P("Why: you are full on the best nights at a price a quarter below peers."),
                P("What it takes: a new bonus for managers and a simple rule, within three months."),
                P("Come back to the new hotels in a year, with better numbers to judge them."),
            ], model=("Hold the new hotels for a year. The growth you want is in the rooms you already have. You are full on the busiest nights at SGD 184, and similar hotels charge 240. SGD 30 more on full nights is worth about 17 million a year, and moving some bookings off travel sites adds 4 million. "
                      "That is close to your target, with no building. It needs one hard decision: pay managers on revenue per room, not on occupancy. Start with six hotels next month. The risk is losing corporate guests, so we will watch their renewals from the first week.")),
        ],
        "traps": ["Praising the high occupancy.", "Jumping to a pricing model when a rule would do.", "Ignoring what managers are paid on.", "Discussing new hotels before the existing ones."],
    }


def scribe():
    pop, visits, per_day, days = 6.0e6, 5, 30, 250
    total = pop * visits
    docs = total / (per_day * days)
    price = 1_800
    market = docs * price
    won = docs * 0.35
    rev = won * price
    gm = won * (price - 0.10 * per_day * days)
    net = gm - 1.6e6
    near(docs, 4_000), near(market, 7.2e6), near(rev, 2.52e6), near(gm, 1.47e6), near(net, -130_000)
    core = 300 * 3_600
    partner = won * 500 - 0.25e6
    near(core, 1.08e6), near(partner, 450_000)
    return {
        "id": "scribe", "title": "The note-taker", "client": "Quillmere, a maker of clinic software",
        "group": "Grow", "kind": "Market sizing and a build decision",
        "tests": ["Sizing from the demand side", "Unit cost of an AI product", "Offence and defence", "Saying no to a build"],
        "blurb": "Family doctors spend their evenings on notes. An AI note-taker looks like an easy win. The market is smaller than it feels.",
        "prompt": (
            "Quillmere sells appointment and records software to family doctors in a country of 6 million people. The founder wants to build an AI tool that listens to a consultation and writes the notes. "
            "Three start-ups already offer one. She asks: how big is this market, and should we build it?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you ask?", [
                P("Ask what she wants from it.", "Either SGD 1 million of profit a year by year three, or a good reason to do it anyway."),
                P("Ask about the company today.", "2,000 doctors pay SGD 3,600 a year each. 60 staff, and 8 of them are developers."),
                P("Ask who the customer is.", "Family doctors only. Hospitals buy from other vendors."),
                P("Ask what the start-ups charge.", "About SGD 150 a month for each doctor."),
                P("Ask about limits on health data.", "Recordings must stay in the country, and the patient has to agree."),
            ]),
            stage("O", "Outline your approach", "How will you answer her two questions?", [
                P("First the size: number of doctors x price x the share that would pay."),
                P("Then whether it pays for us: price less the cost of running the model, less the fixed cost of building and supporting it."),
                P("Then the other reason: does not having it put today's customers at risk?"),
                P("Then the choices: build, partner, or leave it."),
                P("First guess: too small to stand alone, and too important to ignore."),
            ]),
            stage("L", "Size the market", "How many family doctors are there? You do not have the number, so estimate it.", [
                P("Work from demand: 6 million people x 5 visits a year = 30 million visits."),
                P("A doctor sees about 30 patients a day on 250 days: 7,500 visits a year."),
                P(f"30 million / 7,500 = {n(docs)} doctors."),
                P(f"At SGD 1,800 a year, the whole market is {mil(market)} a year."),
                P("Check it: 4,000 doctors for 6 million people is one for every 1,500. That is a believable number."),
                P("State the soft spot: visits per person. At four visits, the market is a fifth smaller."),
            ], calc={"prompt": "Estimate the number of family doctors from 6 million people, 5 visits a year each, 30 visits a day, and 250 working days. Then find the market at SGD 1,800 a doctor a year.",
                     "parts": [part("Family doctors", docs, "doctors", "6 million x 5 / (30 x 250)"), part("Market a year, SGD million", market / 1e6, "SGD million", "4,000 x 1,800", d=1, tol=0.03)]},
               probe=("Is that all? Everyone says that AI in health is huge.",
                      "It is, across hospitals and countries. For family doctors here, at today's price, it is SGD 7 million a year, and four companies want it. To make this large, you would have to sell to hospitals or abroad. Those are different decisions, and I would not hide them inside this one.")),
            stage("L", "Look at the unit cost", "What does it cost to serve one doctor, and what does that mean?", [
                P("Listening and writing costs about SGD 0.10 a visit. With 7,500 visits, that is SGD 750 a doctor a year."),
                P("So 1,800 of price leaves 1,050, a margin of 58%. The current software earns 85%."),
                P("Heavy users cost more, at the same price. Think about a limit or a price by use."),
                P("The model cost will probably fall. So will the price, with four sellers."),
                P("Support is the hidden cost. Wrong notes create calls, and a doctor has to check every note."),
            ], exhibit=bars("Yearly price and running cost for each doctor", ["Price", "Running cost"], [["Clinic software", 3_600, 540], ["AI note-taker", 1_800, 750]], unit="SGD per doctor a year")),
            stage("V", "Does it pay?", "Suppose they win 35% of all family doctors by year three, with fixed costs of SGD 1.6 million a year. What is the profit?", [
                P(f"35% x 4,000 = {n(won)} doctors x 1,050 = {mil(gm, 2)} of margin."),
                P("Less 1.6 million of fixed cost: a loss of SGD 0.13 million a year, at a share that is already hopeful."),
                P("To earn 1 million they would need about 2,500 doctors, or 62% of the market."),
                P(f"Now the defence: if 15% of today's customers leave for a rival that has it, that is 300 x 3,600 = {mil(core, 2)} of revenue a year."),
                P("So the value is in keeping customers, not in selling notes."),
            ], calc={"prompt": "Work out the yearly profit of the note-taker at 1,400 doctors, and the software revenue lost if 15% of the 2,000 current customers leave. Use a minus sign for a loss.",
                     "parts": [part("Profit of the note-taker, SGD million", net / 1e6, "SGD million", "1,400 x (1,800 - 750) - 1.6 million", d=2, tol=0.08), part("Revenue at risk, SGD million", core / 1e6, "SGD million", "2,000 x 15% x 3,600", d=2, tol=0.03)]}),
            stage("E", "Choose", "Build, partner, or leave it?", [
                P("Build: eight developers would spend a year on something that three funded rivals already have. The core product would stand still."),
                P(f"Partner: connect one start-up's tool inside Quillmere's records and take SGD 500 a doctor a year. At 1,400 doctors and 0.25 million of support, that is about {mil(partner, 2)} of profit, and it defends the core."),
                P("Leave it: free today, and about a million of revenue at risk."),
                P("Partner wins. The strength Quillmere has is the record system, where the note has to end up."),
                P("Protect yourself: no exclusive deal, the notes stay in your system, and you can change partner."),
            ], probe=("Then the start-up owns the interesting part and squeezes you later.",
                      "That is the real risk. Two things limit it. The note is only useful once it is in the patient record, and that is ours. And I would connect a second start-up within a year, so that a doctor can switch without leaving us.")),
            stage("I", "Implement it", "What do the next six months look like?", [
                P("Month 1: talk to 20 doctors and score the three start-ups on accuracy, local data storage, and willingness to connect."),
                P("Months 2 to 4: a trial with 40 doctors. Measure minutes saved each day, and errors found in the notes."),
                P("Months 5 to 6: launch to current customers first, because they are the ones at risk."),
                P("Two developers for the connection. The other six stay on the core product."),
                P("Settle who is responsible for a wrong note before launch. The doctor signs, and the screen has to make checking easy."),
            ]),
            stage("T", "Tell the founder", "Answer her two questions.", [
                P("Size: about SGD 7 million a year in this country."),
                P("Build: no. Partner: yes."),
                P("Why: even at a third of the market a build loses money. What matters is keeping the 2,000 doctors you have."),
                P("Next step: trial with 40 doctors in month two."),
                P("What would change your mind: a plan to sell to hospitals or abroad."),
            ], model=("The market is about SGD 7 million a year, and I would not build it. Even if you won a third of the country's family doctors, you would lose a little money each year, because three others are already there. "
                      "But you cannot ignore it either. If 15% of your doctors leave for a rival that has it, you lose over SGD 1 million a year. So partner: put a start-up's note-taker inside your records system, take a share, and keep the notes. Two developers can do it. Start a trial with 40 doctors in month two. If you decide to sell to hospitals, ask me again.")),
        ],
        "traps": ["Quoting a global market size.", "Leaving out the cost of running the model.", "Missing the defensive value.", "Wanting to build because it is interesting."],
    }
