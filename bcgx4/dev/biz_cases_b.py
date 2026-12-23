"""Business cases 6 to 10: three on investing in AI, and two open conversations with a senior client. Fictional clients and numbers."""
from common import P, stage, part, table, bars, waterfall, n, sgd, mil, pct, near


def portfolio():
    ideas = [  # name, cost, value a year, chance, data ready, business owner
        ("A. Sort incoming claims", 4, 6.0, 0.70, "Yes", "Yes"), ("B. Detect claims fraud", 5, 7.5, 0.60, "Partly", "Yes"),
        ("C. Summarise calls", 2, 2.4, 0.90, "Yes", "Yes"), ("D. Assistant for underwriters", 6, 9.0, 0.50, "No", "Yes"),
        ("E. Refresh the pricing model", 3, 5.0, 0.80, "Yes", "Yes"), ("F. Chatbot for staff questions", 1, 0.3, 0.90, "Yes", "No"),
        ("G. Read incoming documents", 4, 5.0, 0.80, "Yes", "Yes"), ("H. Personalised app", 7, 10.0, 0.30, "No", "No")]
    adj = {i[0][0]: i[2] * i[3] for i in ideas}
    near(adj["A"], 4.2), near(adj["B"], 4.5), near(adj["C"], 2.16), near(adj["E"], 4.0), near(adj["G"], 4.0), near(adj["D"], 4.5), near(adj["H"], 3.0)
    pick = "ABCEG"
    cost = sum(i[1] for i in ideas if i[0][0] in pick)
    val = sum(adj[k] for k in pick)
    near(cost, 18), near(val, 18.86)
    ratio = {i[0][0]: i[2] * i[3] / i[1] for i in ideas}
    assert ratio["E"] > ratio["C"] > ratio["A"] > ratio["G"] > ratio["B"] > ratio["D"] > ratio["H"] > ratio["F"]
    return {
        "id": "portfolio", "title": "Twenty million, eight ideas", "client": "Orrisdale Insurance",
        "group": "Invest in AI", "kind": "Choosing where to invest",
        "tests": ["Criteria before scores", "Value adjusted for risk", "Dependencies and capacity", "Killing a favourite", "Funding in stages"],
        "blurb": "Eight AI ideas, SGD 32 million of requests, and 20 million to spend. The chief executive has a favourite.",
        "prompt": (
            "Orrisdale Insurance has set aside SGD 20 million for AI over the next two years. Eight ideas have come in from the business, and together they ask for more than 30 million. "
            "The chief executive likes the personalised customer app. The investment committee meets next week. How should it choose?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you ask?", [
                P("Ask what the money is for.", "Profit: SGD 15 million a year by the end of year three."),
                P("Ask whether all 20 million must be spent.", "No. Anything unspent goes back."),
                P("Ask how many projects the company can run at once.", "Four teams. Each can run one project at a time, for about nine months."),
                P("Ask how the values were estimated.", "By the people who proposed them. Finance has not checked."),
                P("Ask about earlier AI projects.", "Three were tried. One is in use."),
            ]),
            stage("O", "Outline your approach", "How would you choose?", [
                P("Agree on the criteria before anyone sees a ranking: value, chance of success, cost, and readiness."),
                P("Adjust value for the chance that it works, and compare it with cost."),
                P("Then look at what the numbers miss: which ones depend on each other, and which share data or skills."),
                P("Then fit them to four teams over two years."),
                P("Release the money in stages, with a test at each stage."),
            ], probe=("Why not let the committee vote? They know the business.",
                      "They should decide, and I want their knowledge in the scores. But a vote before the facts rewards the best presenter and the most senior voice. I would have each member score alone first, show the spread, and discuss only the ideas where they disagree.")),
            stage("L", "Read the list", "Here are the eight ideas. What do you see first?", [
                P("D and H have no data ready. Money given to them now would mostly pay for waiting."),
                P("F and H have no business owner. That is a reason to stop on its own."),
                P("H has the largest value and the lowest chance: 10 million x 30% = 3 million, for a cost of 7."),
                P("F is cheap and worth almost nothing. Small projects still take up a team."),
                P("The values come from the people asking for money. Treat them as an upper limit until finance has checked them."),
            ], exhibit=table("The eight ideas", ["Idea", "Cost", "Value a year", "Chance of success", "Data ready", "Owner"], [[a, str(c), f"{v:.1f}", pct(p), d, o] for a, c, v, p, d, o in ideas], note="Cost and value in SGD million. Value is the proposer's estimate at full use.")),
            stage("L", "Rank them", "Rank them by value for money. Which make the cut?", [
                P("Value x chance, divided by cost: E 1.33, C 1.08, A 1.05, G 1.00, B 0.90, D 0.75, H 0.43, F 0.27."),
                P("The first five cost 3 + 2 + 4 + 4 + 5 = SGD 18 million, inside the budget."),
                P(f"Their expected value is 4.0 + 2.16 + 4.2 + 4.0 + 4.5 = {val:.2f} million a year. That clears the 15 million goal."),
                P("Keep the last 2 million back. Do not stretch to fill the budget."),
                P("The order is sensitive at the edge: if B's chance falls to 50%, it ties with D."),
            ], calc={"prompt": "Work out the expected yearly value of ideas A, B, C, E, and G together. Then find the expected value for each dollar of cost for idea H.",
                     "parts": [part("Expected value of the five, SGD million", val, "SGD million", "4.2 + 4.5 + 2.16 + 4.0 + 4.0", d=2, tol=0.02), part("Idea H, value for each dollar of cost", ratio["H"], "SGD", "10 x 30% / 7", d=2, tol=0.03)]}),
            stage("V", "Test the value", "Finance now says that only half of the time saved will turn into cash. What does that do to your list?", [
                P("Ask which ideas rest on time saved: A, C, and G. B and E make money directly, through less fraud and better prices."),
                P("Halve the three: A 2.1, C 1.08, G 2.0. The total falls from 18.86 to 13.68 million."),
                P("That is below the goal of 15 million. Say so. Do not adjust the other numbers to get back."),
                P("The ranking changes too: E stays first and B moves to second. D moves up on paper, and still has no data ready."),
                P("So the plan needs a way to turn time into cash: more claims for each handler, or fewer hires. Name who commits to it."),
            ], calc={"prompt": "Halve the expected value of A, C, and G. What is the new total for the five ideas?", "parts": [part("New total, SGD million", 2.1 + 4.5 + 1.08 + 4.0 + 2.0, "SGD million", "2.1 + 4.5 + 1.08 + 4.0 + 2.0", d=2, tol=0.02)]},
               probe=("You have missed the goal. Do you add the customer app to get back over 15?",
                      "On paper it adds 3 million. It also takes the total to SGD 25 million, over the budget, and it has no data, no owner, and a 30% chance. I would rather tell the committee that we expect about 14 million and show what would lift it: a commitment from the claims director to handle growth without new hires.")),
            stage("E", "Settle the order", "Four teams, nine months for each project. What goes first?", [
                P("Start with E, C, G, and A. They are ready, and E pays back fastest."),
                P("G comes before D: the underwriters' assistant needs the documents that G reads. That is why D scores badly now and may score well in a year."),
                P("B starts when the first team is free, after its data gap is closed."),
                P("Offer the chief executive a real answer on H: SGD 0.3 million from the reserve to test whether customers want it. If the test works, it comes back."),
                P("Turn down F. Staff questions can be handled by a tool that the company already pays for."),
            ], probe=("The chief executive wants the app. It is his company.",
                      "It is, and he can choose it. My job is to make the price clear. Funding H means dropping two projects that are ready, for a 30% chance. I would tell him so alone, before the meeting, and offer the small test. Most people prefer that to being surprised in front of a committee.")),
            stage("I", "Implement it", "How do you keep this on track for two years?", [
                P("Release a fifth of each budget at the start. The rest follows when the first version beats today's process on real data."),
                P("One page every quarter: spent, value confirmed by finance, and a decision on each project. Stopping one is a normal result."),
                P("Each project has a business owner whose own budget changes when the value arrives."),
                P("Build the shared parts once: access to data, testing, and monitoring. Fund them from the first three projects."),
                P("Review the full list every six months. Ideas D and H can come back."),
            ]),
            stage("T", "Tell the committee", "Give them your recommendation.", [
                P("Fund five, for SGD 18 million, and keep 2 million back."),
                P("The number, stated with honesty: 19 million a year if time saved becomes cash, and 14 million if half of it does."),
                P("The two that are not funded, and why."),
                P("The commitment you need from the claims director."),
                P("How the money is released."),
            ], model=("Fund five of the eight: pricing, call summaries, claims sorting, document reading, and fraud. They cost SGD 18 million, and I would hold the other 2 million back. We expect between 14 and 19 million a year. The difference is whether time saved becomes cash, so I need the claims director to commit to growing without new hires. "
                      "The underwriters' assistant comes back in a year, once documents can be read. The customer app gets a small test, not 7 million, because it has no data and no owner today. We release a fifth of each budget now, and the rest when a project beats the current process.")),
        ],
        "traps": ["Ranking by total value.", "Spending the whole budget because it is there.", "Missing that one project needs another.", "Accepting the proposers' numbers.", "Embarrassing the chief executive in the meeting."],
    }


def pilots():
    near(60 - 22 - 19 - 15, 4)
    idle = 42 - 5
    freed = idle * 180_000
    visits = 900_000 * 0.12 * 85
    near(freed, 6.66e6), near(visits, 9.18e6)
    usable = visits * 0.6
    near(usable, 5.508e6)
    return {
        "id": "pilots", "title": "Forty-two pilots and no profit", "client": "Brannoch Telecom",
        "group": "Invest in AI", "kind": "Turning AI pilots into results",
        "tests": ["Claimed value against real value", "Why pilots stall", "People and process", "Focus", "Hard choices for the leadership"],
        "blurb": "Two years, SGD 28 million, and 42 pilots. The AI team reports SGD 60 million of value. Finance can find four.",
        "prompt": (
            "Brannoch Telecom has run 42 AI pilots in two years and spent SGD 28 million. The AI team reports SGD 60 million a year of value. The finance director can find four. "
            "The chief executive is asked about it at every board meeting. She wants to know what is going wrong and what to do about it. How would you help her?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you ask her?", [
                P("Ask what she needs.", "A plan that finance believes, with SGD 20 million a year in the accounts within 18 months."),
                P("Ask how many pilots are in daily use.", "Five."),
                P("Ask who chooses the pilots.", "The AI team, from ideas sent in by staff."),
                P("Ask who owns the result.", "The AI team reports it. No business unit has it in its budget."),
                P("Ask how the money was spent.", "Mostly on data scientists and technology. Little on training or changes to the work."),
            ]),
            stage("O", "Outline your approach", "Where would you look?", [
                P("Three questions: how much of the 60 million is real, why the rest is not, and what to do more and less of."),
                P("For each pilot: is it used, does it change a cost or a sale, and does someone in the business own that number?"),
                P("Then look at how pilots are chosen, funded, and stopped."),
                P("Then the way forward: a few areas done properly, not 42 done lightly."),
                P("First guess: the technology works. What is missing is a changed way of working and an owner."),
            ]),
            stage("L", "Find the real value", "Finance and the AI team went through the claims together. What does this show?", [
                P("22 million was counted twice: several pilots claimed the same saving."),
                P("19 million is time saved that never became money. People are less busy, and the cost is the same."),
                P("15 million comes from pilots that nobody uses."),
                P("That leaves four million. The finance director is right."),
                P("The 19 million is the most interesting bar. The work has been done, and the gain can still be collected."),
            ], exhibit=waterfall("From claimed value to value in the accounts", [["Claimed", 60, "total"], ["Counted twice", -22, "step"], ["Time saved, not turned into cash", -19, "step"], ["Pilots not in use", -15, "step"], ["In the accounts", 4, "total"]], unit="SGD million a year")),
            stage("L", "Find the cause", "This is how the SGD 28 million was spent. What do you make of it?", [
                P("85% went to models and technology, and 15% to people and process."),
                P("A published rule of thumb suggests the reverse: about 10% on algorithms, 20% on data and technology, and 70% on people and process."),
                P("That fits the evidence: tools were built, and the work around them did not change."),
                P("The mix is a sign and not the cause. The cause is that nobody in the business asked for these pilots or gave up anything for them."),
                P("Check with the five that are used: do they have an owner in the business? If they do, that proves the point better than any benchmark."),
            ], exhibit=bars("Share of spending, and a published rule of thumb", ["Brannoch", "Rule of thumb"], [["Algorithms", 45, 10], ["Data and technology", 40, 20], ["People and process", 15, 70]], unit="Percent"),
               probe=("Is that 70% rule real, or a line from a consultant's slide?",
                      "It is a rule of thumb from consulting surveys, so I would not lean on it. Your own numbers are better evidence. Five of 42 pilots are in use. If those five had an owner and training, and the other 37 did not, we do not need anyone's rule.")),
            stage("V", "Size a better plan", "Each idle pilot costs SGD 180,000 a year to keep. Field engineers make 900,000 visits a year at SGD 85, and 12% are avoidable. What are these worth?", [
                P(f"Stopping {idle} idle pilots frees {idle} x 180,000 = {mil(freed)} a year."),
                P(f"Avoidable visits cost 900,000 x 12% x 85 = {mil(visits)} a year."),
                P(f"Assume 60% can be avoided in practice: about {mil(usable)}."),
                P("Two more areas of that size, call handling and network energy use, would take the total past 20 million with the freed money."),
                P("Say what is a calculation and what is a guess. The first two are calculated. The other two need two weeks of work."),
            ], calc={"prompt": "Work out the money freed each year by stopping the 37 pilots that are not in use, and the yearly cost of avoidable visits.",
                     "parts": [part("Freed each year, SGD million", freed / 1e6, "SGD million", "37 x 180,000", d=2, tol=0.02), part("Avoidable visits, SGD million", visits / 1e6, "SGD million", "900,000 x 12% x 85", d=2, tol=0.02)]}),
            stage("E", "Choose what to do", "What would you change?", [
                P("Stop: close at least 30 of the 37 in one month. Keep a few that a business unit agrees to pay for."),
                P("Focus: choose three areas where the whole process can change, such as field visits from booking to repair."),
                P("Move the ownership: the head of field operations owns the visit target, and the AI team works for him."),
                P("Change the measure: only what finance confirms counts."),
                P("Collect the 19 million: go back to where time was saved and decide with each manager what it is used for."),
            ], probe=("The head of AI says you are killing innovation.",
                      "I would keep a small budget for experiments, say a tenth, with a limit of 12 weeks each. What has to stop is an experiment that never ends. I would also want him with us: he has five successes, and he knows better than anyone why the others stalled. I would ask him to help choose what to close.")),
            stage("I", "Implement it", "What do the first 100 days look like?", [
                P("Days 1 to 30: close the idle pilots, agree the counting rules with finance, and name three business owners."),
                P("Days 31 to 60: redesign the field visit process with engineers in the room, then see where AI helps."),
                P("Days 61 to 100: one region live, with a comparison region, and training for every engineer and planner in it."),
                P("Move money and people: half of the AI team joins the three areas. Put as much into training and process as into models."),
                P("The chief executive reviews the three areas each month. That signal matters more than the plan."),
            ]),
            stage("T", "Tell the chief executive", "She has the board tomorrow. What should she say?", [
                P("Answer first: the real number is 4 million, and we know why."),
                P("The reason in one sentence: we built tools and did not change the work."),
                P("The plan: from 42 pilots to three areas, each with an owner in the business."),
                P("The goal: 20 million in the accounts in 18 months, counted by finance."),
                P("What the board will see next, and when."),
            ], model=("Tell the board the real number: SGD 4 million, not 60. It will cost you one hard meeting, and it buys back your credibility. Then say why. We built 42 tools and did not change how people work, and nobody in the business owned the result. "
                      "We are closing more than 30 pilots this month, which frees about SGD 5 million a year. We are putting the money into three areas, starting with field visits, where 12% of trips are avoidable. Each has a business leader who owns the number, and only finance counts it. The goal is 20 million in 18 months. The first region reports in 100 days.")),
        ],
        "traps": ["Defending the 60 million.", "Blaming the technology.", "Adding a platform or a new committee.", "Keeping all the pilots alive with less money.", "Quoting a rule of thumb as proof."],
    }


def buildbuy():
    bids, cost, margin = 1_200, 9_000, 90_000
    base = bids * cost
    buy_y = base * 0.25 - 0.4e6
    buy3 = buy_y * 3 - 0.3e6
    build_y = base * 0.35 - 0.7e6
    build3 = build_y * 2 - 2.4e6
    weak = 300
    weak_net = weak * 0.06 * margin - weak * cost
    near(base, 10.8e6), near(buy_y, 2.3e6), near(buy3, 6.6e6), near(build_y, 3.08e6), near(build3, 3.76e6), near(weak_net, -1.08e6)
    wins = bids * 0.22
    near(wins, 264)
    near((264 - 18) / 900, 0.27333, 1e-3)
    return {
        "id": "buildbuy", "title": "Build, buy, or bid less", "client": "Tarnholt Engineering, a building services contractor",
        "group": "Invest in AI", "kind": "Build or buy, and the option nobody asked for",
        "tests": ["Comparing options over time", "Value of speed", "The lever without technology", "Vendor risk", "Changing the question politely"],
        "blurb": "Engineers spend months writing tenders. The board is choosing between building an AI writer and buying one.",
        "prompt": (
            f"Tarnholt answers {n(bids)} tenders a year. Each takes about two weeks of engineers' time and costs SGD 9,000. It wins 22% of them. "
            "The board wants AI to write the first draft and has two proposals: buy a product, or build its own with a technology partner. The directors are split. Which would you choose?"
        ),
        "stages": [
            stage("S", "Set the goal", "What do you ask?", [
                P("Ask what the board wants to improve.", "Profit. Engineers complain about the time, and good tenders are sometimes missed."),
                P("Ask what a win is worth.", "About SGD 90,000 of margin on an average job."),
                P("Ask how they choose what to bid for.", "They answer almost everything that arrives."),
                P("Ask what the two proposals cost.", "Buy: 0.3 million to set up and 0.4 million a year. Build: 2.4 million and 0.7 million a year, ready after 12 months."),
                P("Ask what the engineers would do with the time.", "Deliver projects. The company turns work away for lack of engineers."),
            ]),
            stage("O", "Outline your approach", "How would you compare them?", [
                P("Value of a tender process = tenders x (win rate x margin - cost of a bid). AI acts mainly on the cost of a bid."),
                P("So compare three things: which tenders to answer, how well, and how cheaply."),
                P("For build and buy, compare the total over three years, and include the year lost while building."),
                P("Then risk: quality, client data in a vendor's hands, and the skill to maintain what they build."),
                P("First guess: buying wins on time, and bidding for fewer tenders beats both."),
            ]),
            stage("L", "Look at the tenders", "Here are last year's tenders by type. What stands out?", [
                P("The weakest quarter wins 6%: 300 bids for 18 jobs."),
                P(f"Those jobs earn 18 x 90,000 = 1.62 million, and the bids cost 2.7 million. That is a loss of {mil(-weak_net, 2)} a year."),
                P("Repeat clients win at 45%. Each of those bids earns 40,500 for a cost of 9,000."),
                P("A faster way to write the weak bids makes a loss smaller. Not writing them removes it."),
                P("Ask why they are so weak: size, distance, or unknown clients. A simple rule may be enough to screen them."),
            ], exhibit=table("Tenders last year", ["Type", "Tenders", "Win rate", "Jobs won"], [["Repeat clients", "240", "45%", "108"], ["New clients, core work", "660", "21%", "138"], ["Far away or outside core work", "300", "6%", "18"]]),
               calc={"prompt": "What did the 300 weakest tenders earn, after the cost of bidding? Use a minus sign for a loss.", "parts": [part("Net result, SGD million", weak_net / 1e6, "SGD million", "300 x 6% x 90,000 - 300 x 9,000", d=2, tol=0.02)]},
               probe=("We answer everything because you never know which one leads to a big client.",
                      "Then let us look. Of the 300 last year, how many of the 18 wins led to a second job? If that is five, those clients are worth more than I counted, and I will change my view. If it is none, we are paying a million a year for hope.")),
            stage("L", "Look at the work", "Where do the two weeks go?", [
                P("Writing text is 30% of the effort, and finding past answers is 15%. Both proposals act on those two."),
                P("Pricing and checking drawings take 45%, and neither proposal touches them."),
                P("So a promise of 60% less effort cannot be right. Writing and searching are 45% together, and a tool takes out a part of that."),
                P("Search over old tenders is the cheapest and safest use of AI here. Whatever the board chooses, start with that."),
                P("Ask how each vendor arrived at its number, before you compare the two."),
            ], exhibit=bars("Effort on one tender", ["Share"], [["Pricing", 28], ["Checking drawings", 17], ["Writing text", 30], ["Finding past answers", 15], ["Review and sign-off", 10]], unit="Percent of the hours")),
            stage("V", "Compare build and buy", "Buying saves 25% of the bid cost from the first year. Building saves 35%, from the second year. Compare them over three years, on today's 1,200 tenders.", [
                P(f"The base is 1,200 x 9,000 = {mil(base)} a year."),
                P(f"Buy: 25% is 2.7 million, less 0.4 = 2.3 million a year. Three years less 0.3 million of setup = {mil(buy3)}."),
                P(f"Build: 35% is 3.78 million, less 0.7 = 3.08 million. Two years less 2.4 million = {mil(build3, 2)}."),
                P("Buying is ahead by almost 3 million over three years. The lost year costs more than the extra ten points bring."),
                P("Building overtakes later: it earns 0.78 million more each year, so it needs almost four more years to catch up. Products will have moved on by then."),
            ], calc={"prompt": "Total gain over three years for each option, without discounting.", "parts": [part("Buy, SGD million", buy3 / 1e6, "SGD million", "3 x (2.7 - 0.4) - 0.3", d=1, tol=0.02), part("Build, SGD million", build3 / 1e6, "SGD million", "2 x (3.78 - 0.7) - 2.4", d=2, tol=0.02)]}),
            stage("E", "Bring in the third option", "So you would buy?", [
                P("Yes, and I would first stop answering the 300 weak tenders. That is worth about SGD 1.1 million a year, at no cost, from next month."),
                P("It also frees 300 x two weeks of engineers' time in a company that turns work away. That may be the largest gain of all."),
                P("Then buy for the remaining 900, and spend some of the freed time on better bids for repeat clients."),
                P("Buying a common tool is fine here. The way Tarnholt writes a tender is not what makes it different."),
                P("What should stay in-house: the library of past answers and prices. That is the asset."),
            ], probe=("The technology director says that our data would train a competitor's bids.",
                      "A fair concern, and it can be settled in the contract: no training on our data, storage in our own area, and deletion when we leave. If the vendor will not sign that, we choose another. I would also keep prices out of the tool until we have checked how it handles access.")),
            stage("I", "Implement it", "How would you roll it out?", [
                P("Week 1: a go or no-go rule for tenders, owned by the sales director. Review exceptions every Friday."),
                P("Weeks 2 to 8: two products tested on 20 old tenders, scored by the engineers who wrote the originals."),
                P("Months 3 to 5: one office live. Measure hours for each bid and the win rate, against the other offices."),
                P("Every draft is checked and signed by an engineer. A wrong promise in a tender becomes a contract."),
                P("Contract for one year, with the right to leave and take the library along."),
            ]),
            stage("T", "Tell the board", "The board is split. Settle it.", [
                P("Buy, do not build, and first bid for less."),
                P("The numbers: 6.6 million against 3.8 million over three years, and 1.1 million a year from saying no."),
                P("The reason: speed, and this is not where you are special."),
                P("What would change your mind."),
                P("The next step on Monday."),
            ], model=("Buy it, and before that, stop answering a quarter of your tenders. Last year 300 bids outside your core work won 18 jobs and lost you SGD 1.1 million. A rule to turn those down costs nothing and starts on Monday. "
                      "For the rest, buying gives you SGD 6.6 million over three years, and building gives 3.8, because you lose a year. Writing tenders is not what makes you different. Your engineers and your prices are, so keep that library in-house. I would change my mind if no vendor accepted your terms on data. Test two products on 20 old tenders by the end of next month.")),
        ],
        "traps": ["Answering the question as asked and missing the better one.", "Comparing yearly savings and forgetting the lost year.", "Believing a saving larger than the task it acts on.", "Treating the winning vendor as a partner for life."],
    }


def ceo():
    rev = 3.2e9
    gap = rev * 0.02
    promo = rev * 0.08 * 0.05
    waste = rev * 0.025 * 0.15
    admin = rev * 0.03 * 0.10 * 0.5
    tot = promo + waste + admin
    near(gap, 64e6), near(promo, 12.8e6), near(waste, 12e6), near(admin, 4.8e6), near(tot, 29.6e6), near(tot / gap, 0.4625)
    return {
        "id": "ceo", "title": "What should we do about AI?", "client": "Osterhollow Foods, a consumer goods company",
        "group": "Partner conversation", "kind": "An open question from a chief executive",
        "tests": ["Structure with no prompt", "Business first", "An honest number", "A point of view", "Creating the next step"],
        "blurb": "No exhibit, no brief. A chief executive has a board meeting in two weeks and one question.",
        "prompt": (
            "You are at dinner with the chief executive of Osterhollow Foods. It makes snacks and drinks, and sells SGD 3.2 billion a year in nine countries. She says: 'My board meets in two weeks. "
            "Every director has read about AI, and they will all ask me the same thing. What should we do about AI?' What do you say?"
        ),
        "stages": [
            stage("S", "Turn it into a question", "Your first reply?", [
                P("Do not answer with a list of uses. Ask what the board is worried about.", "Falling behind. Two competitors have made announcements."),
                P("Ask how the business is doing.", "Sales are flat. Operating margin is 9%, and the best competitors make 11%."),
                P("Ask what she most wants to fix in the next two years, with or without AI.", "The two points of margin. She has promised it to investors."),
                P("Ask what is already going on.", "A few teams use AI tools for text and images. Nothing in the main processes."),
                P("Ask what a good board meeting looks like.", "The board leaves with a clear view and does not ask for a strategy paper."),
            ], probe=("She says: give me three use cases I can show them.",
                      "I can, and they would sound like everyone else's. I would rather give you one sentence that is yours: we have a two-point margin gap, AI can close about half of it, and here is where. Then the three uses follow from your business, and the board can hold you to a number.")),
            stage("O", "Offer a frame", "How would you think about it with her?", [
                P("Start with the margin gap, because that is the promise she has made. Ask where AI can help to close it."),
                P("Three kinds of use: help people with everyday work, rebuild a few core processes, and offer something new to customers."),
                P("The first is quick and small. The second is where the money is. The third is for later, or for a different company."),
                P("Then ask what it takes: data, people, and her own time."),
                P("Say your view: choose two processes and do them properly, and give everyone the basic tools."),
            ]),
            stage("L", "Find where it matters", "Here is where each dollar of sales goes. Where would you look?", [
                P("The two points are small beside the 62 cents of production and materials. A little better planning there is worth a lot."),
                P("Trade promotions are eight cents, inside marketing and sales. In this industry, many promotions lose money, and few companies measure them well."),
                P("Waste and unsold stock are 2.5 cents. Better forecasts reduce them."),
                P("Administration is three cents. Even a large improvement there is small."),
                P("So: promotions and planning first. That is not where most of the headlines are."),
            ], exhibit=bars("Where one dollar of sales goes", ["Osterhollow"], [["Production and materials", 62], ["Marketing and sales", 17], ["Logistics", 9], ["Administration", 3], ["Operating profit", 9]], unit="Cents", note="Marketing and sales includes 8 cents of trade promotions. Production includes 2.5 cents of waste and unsold stock.")),
            stage("L", "Check the readiness", "What would worry you about this company?", [
                P("Nine countries with nine ways of planning. A model needs one way of recording a promotion."),
                P("Country managers own promotions and are judged on volume. A tool that says 'do not run this' will be ignored."),
                P("No one below her has AI in their goals."),
                P("The small tools already in use without rules are a risk: recipes and prices may be going into public systems."),
                P("None of these is about models. Each is something that only she can change."),
            ], probe=("Do I need a chief AI officer?",
                      "Not yet. You need the person who runs commercial and the person who runs supply to each own one result. An AI lead can support them. If you appoint an AI officer first, those two will feel that it is someone else's job.")),
            stage("V", "Put a number on it", "She asks: how much of my two points can this give me?", [
                P(f"The gap is 2% of 3.2 billion = {mil(gap, 0)}."),
                P(f"Promotions: 8% of sales is 256 million. Making them 5% more effective is {mil(promo)}."),
                P(f"Waste: 2.5% is 80 million. Cutting it by 15% is {mil(waste, 0)}."),
                P(f"Administration: 3% is 96 million. 10% less effort, with half of it turned into cash, is {mil(admin)}."),
                P(f"Total: {mil(tot)}, or about {pct(tot / gap)} of the gap. Say 'about half', and say that the other half has to come from elsewhere."),
                P("These are first estimates from a dinner table. Offer to firm them up in three weeks."),
            ], calc={"prompt": "Estimate the total yearly gain from the three areas, and the share of the two-point gap that it closes.",
                     "parts": [part("Total gain, SGD million", tot / 1e6, "SGD million", "12.8 + 12 + 4.8", d=1, tol=0.04), part("Share of the gap, %", tot / gap * 100, "%", "29.6 / 64", d=0, tol=0.05)]},
               probe=("Only half? My competitor told the market that AI will add three points.",
                      "He may be right about his company, and he may be talking to his investors. I would not promise the market a number that rests on a technology. Promise the two points, say that AI brings about one of them, and be the company that delivers it.")),
            stage("E", "Give a point of view", "What should she not do?", [
                P("Do not start with a company-wide platform. It takes a year and answers no question that the board asked."),
                P("Do not run 30 pilots in nine countries."),
                P("Do not put it all into a customer app because it is visible."),
                P("Do: two processes in two countries first, and basic tools with clear rules for everyone."),
                P("Do: say in public only what is already working."),
            ]),
            stage("I", "Shape the next step", "She is interested. What do you propose?", [
                P("Something small and useful before the board: a two-page note with the frame, the number, and the two choices."),
                P("Then four weeks in two countries on promotions: last year's data, which ones lost money, and what that is worth."),
                P("One senior person from commercial and one from supply join for half of their time."),
                P("Be open about your interest: you would like to do the work, and the note is useful to her either way."),
                P("Ask who else on her team needs to be convinced, and offer to meet them first."),
            ], probe=("Why should we do this with you and not alone?",
                      "You can do a good part of it alone, and the running of it should be yours within a year. Where we help is speed on the first two, and a view from outside when a country manager says that his promotions are different. If you would rather start alone, take the note, and call me when it gets stuck.")),
            stage("T", "Give her the line for the board", "Give her one paragraph that she can say to the board.", [
                P("It is in her voice, not a consultant's."),
                P("It starts with the business goal, not with AI."),
                P("It has one number and is honest about its limits."),
                P("It names two choices and what they will not do."),
                P("It says when the board will hear more."),
            ], model=("Here is what I would say in your place. 'We have promised two points of margin. AI can bring about one of them, and it comes from two places: which promotions we run, and how much we throw away. We will do those two properly, in two countries first, each led by the person who owns the result. Everyone gets the basic tools, with clear rules on our recipes and prices. "
                      "We will not build a platform or launch 30 experiments. In the next quarter I will bring you the first results from our own data.' If that sounds right, I will send you two pages by Friday.")),
        ],
        "traps": ["Listing use cases.", "Talking about models at dinner.", "Promising a number that you cannot explain.", "Forgetting to propose a next step, or pushing for a large one."],
    }


def diligence():
    arr = 40.0
    now = 0.3 * 118 + 0.7 * 96
    later = 0.6 * 118 + 0.4 * 96
    near(now, 102.6), near(later, 109.2)
    value = 0.3 * arr * 10 + 0.7 * arr * 6
    near(value, 288)
    gm = 0.3 * 62 + 0.7 * 81
    gm2 = 0.6 * 62 + 0.4 * 81
    near(gm, 75.3), near(gm2, 69.6)
    return {
        "id": "diligence", "title": "Is the AI worth the price?", "client": "Saltmere Partners, a private equity fund",
        "group": "Partner conversation", "kind": "Due diligence on an AI company",
        "tests": ["Testing a claim of advantage", "Retention by group", "The margin cost of AI", "Turning risk into price", "A firm view in little time"],
        "blurb": "A fund has ten days to decide on a software company that calls itself an AI leader. The price assumes that it is one.",
        "prompt": (
            "Saltmere Partners wants to buy Luminel, which sells contract review software to legal teams. Luminel has SGD 40 million of yearly recurring revenue, grew 35% last year, and asks for SGD 400 million, ten times revenue. "
            "Similar software without AI sells for six times. The partner calls you: 'They say that their AI makes them special. I have ten days. Is it worth the price?'"
        ),
        "stages": [
            stage("S", "Set the question", "What do you ask on that call?", [
                P("Ask what the decision is.", "Bid or walk away, and at what price. The seller wants an answer in ten days."),
                P("Ask what the fund's plan depends on.", "Growth of 25% a year for four years, driven by the AI module."),
                P("Ask how many customers use the AI module.", "30% of revenue comes from customers who have it."),
                P("Ask what access you get.", "The data room, two calls with management, and five customer calls. No code."),
                P("Ask what worries him most.", "That a large AI company releases the same thing next year."),
            ]),
            stage("O", "Outline your approach", "Ten days. What do you look at?", [
                P("Three questions: does the AI work for customers, can others copy it, and what is it worth in money?"),
                P("Works: use, retention, and what customers say when Luminel is not on the call."),
                P("Copy: what is theirs. Data rights, place in the daily work, and cost of switching count for more than the model."),
                P("Worth: the growth and margin of customers with AI against those without."),
                P("Leave out what will not change the price: a full code review can wait until after the offer."),
            ]),
            stage("L", "Read the retention", "Here is what customers do after a year, with and without the AI module. What do you conclude?", [
                P("Customers with AI spend 18% more a year later. Customers without it spend 4% less."),
                P(f"Blended: 0.3 x 118 + 0.7 x 96 = {now:.1f}%. So nearly all of the 35% growth came from new customers, and that costs money."),
                P("Be careful with cause: perhaps the best customers bought the AI module. Compare them before they had it."),
                P(f"If the share with AI doubles to 60%, the blend rises to {later:.1f}%. That is the seller's story in one number."),
                P("Ask for the same table by year of purchase. Early users may differ from the next ones."),
            ], exhibit=table("Customers after one year", ["Group", "Share of revenue", "Revenue kept and added", "Gross margin"], [["With the AI module", "30%", "118%", "62%"], ["Without it", "70%", "96%", "81%"]]),
               calc={"prompt": "Work out the blended figure for revenue kept and added today, and at a 60% share with AI.", "parts": [part("Today, %", now, "%", "0.3 x 118 + 0.7 x 96", d=1, tol=0.01), part("At 60% with AI, %", later, "%", "0.6 x 118 + 0.4 x 96", d=1, tol=0.01)]},
               probe=("Could the AI group be better customers to start with?",
                      "Quite possibly, and it is the first thing I would test. I would take customers of the same size and age, and compare their growth in the year before they bought the module. If they were already growing by 15%, the module adds three points, not 22.")),
            stage("L", "Test the advantage", "What makes it hard to copy?", [
                P("The model itself: probably nothing. They use a model that anyone can rent."),
                P("Data: 11 million reviewed clauses are valuable, if their contracts with customers allow them to learn from these. Read the terms."),
                P("Place in the work: lawyers mark up contracts inside Luminel. That is the strongest point, and it was true before AI."),
                P("Evidence: run 100 contracts through Luminel and through a general AI tool, and let two lawyers judge them blind. Three days."),
                P("Ask customers: 'If this module disappeared tomorrow, what would you do?'"),
            ], exhibit=table("What the seller claims, and how to test it", ["Claim", "Test inside ten days"], [["Our model is better", "Blind comparison on 100 contracts"], ["Our data cannot be copied", "Read the data terms in the 20 largest contracts"], ["Customers depend on us", "Five customer calls, and daily use for each lawyer"], ["AI drives our growth", "Growth before and after purchase, for similar customers"]])),
            stage("V", "Turn it into a price", "Suppose the AI part deserves ten times revenue and the rest six. What is the company worth? And what does AI do to the margin?", [
                P(f"30% of 40 million is 12 million x 10 = 120. The other 28 million x 6 = 168. Together {mil(value * 1e6, 0)}."),
                P("The asking price is 400 million. The gap of 112 million is a bet that the rest of the customers will move to AI."),
                P(f"Margin moves the other way: {gm:.1f}% today and {gm2:.1f}% if 60% of revenue has AI, because each use costs money."),
                P("So growth improves and margin falls. The seller shows only the first."),
                P("Check the model cost for each customer. If it halves in two years, most of that margin comes back."),
            ], calc={"prompt": "Value the company at ten times revenue for the AI part and six times for the rest. Then find the gross margin if 60% of revenue comes from customers with AI.",
                     "parts": [part("Value, SGD million", value, "SGD million", "12 x 10 + 28 x 6", d=0, tol=0.02), part("Gross margin at 60%, %", gm2, "%", "0.6 x 62 + 0.4 x 81", d=1, tol=0.02)]}),
            stage("E", "Give him a view", "He wants a yes or a no.", [
                P("Yes to the company, no to the price."),
                P("Offer about 290 million now, and more later if the share of customers with AI reaches an agreed level."),
                P("That moves the risk of the claim to the person who makes it."),
                P("Walk away if the blind test shows no difference from a general tool, or if the contracts forbid learning from customer data."),
                P("Say how sure you are: confident about the value of the base, less so about the AI, because ten days cannot settle it."),
            ], probe=("Another bidder will pay the full 400. Do we lose it?",
                      "Perhaps. At 400 you pay as if every customer already had the AI module, with no loss of margin and no strong rival. If you believe that, you can pay it. I would want you to choose that bet with open eyes. I would not raise my number because somebody else did.")),
            stage("I", "Plan the ten days and after", "How do you run it, and what happens if he wins?", [
                P("Days 1 to 3: data room, contract terms, and the start of the blind test."),
                P("Days 4 to 7: customer calls, retention by group, and model cost for each customer."),
                P("Day 8: a first view by phone. Do not wait for day ten if the answer is no."),
                P("Team: you, one data scientist, one consultant, and two lawyers for the test."),
                P("If he buys: in the first 100 days move the best 50 customers to the AI module, renegotiate the model contract, and set prices by use."),
            ]),
            stage("T", "Call the partner", "It is day ten. You have one minute.", [
                P("Answer first: buy it, at about 290 million, with an extra payment tied to AI use."),
                P("The reason: the business is good because lawyers work in it every day. The AI is an addition, not the core."),
                P("The number behind it."),
                P("What the seller left out: margin falls as AI grows."),
                P("What would make you walk away."),
            ], model=("Buy it, but not at 400. I would pay about SGD 290 million now, and more if the AI module reaches 60% of revenue in three years. It is a good company because lawyers work in it all day, and that was true before the AI. "
                      "Customers with the module do grow 18%, but they are only 30% of revenue, and each of them costs more to serve. If everyone moves, gross margin falls from 75% to about 70%. The seller did not mention that. I would walk away in two cases: if the blind test shows that a general tool does the same job, or if the seller refuses a payment tied to AI use. That refusal would tell you what he believes.")),
        ],
        "traps": ["Reviewing the technology and forgetting the price.", "Reading retention as proof of cause.", "Missing that AI lowers the margin.", "Refusing to give a view because ten days is short."],
    }
