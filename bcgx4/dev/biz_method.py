"""The business case method: seven moves, the format notes, the lessons, the stories, and the eight sessions."""

LONG = {"S": 4, "O": 5, "L": 10, "V": 7, "E": 7, "I": 5, "T": 2}  # the 40-minute budget
MOVES = [
    dict(key="S", name="Set the goal", minutes=3, line="Agree on what the client has to decide, and what success is worth.",
         do=["Restate the problem in one sentence.", "Get the goal as a number with a date.", "Ask how the company makes money, if you do not know.", "Ask what has been tried, and what is off the table.", "If a solution came with the question, ask where it came from."],
         say="So the goal is SGD 18 million more profit within two years, and the routing system is one idea for getting there. Is that right? And may I ask how you charge customers?",
         avoid="Accepting the client's solution as the question."),
    dict(key="O", name="Outline your approach", minutes=4, line="Three or four branches that fit this client, with a first guess.",
         do=["Take a moment to write. Say that you are doing it.", "Build the branches from how this business works, not from a memorised list.", "Say why each branch matters here.", "Give a first guess, and say what would prove it wrong.", "Say where you will start."],
         say="I would look at price, mix, and cost per parcel, then at the levers. My first guess is that growth has come from customers who do not cover their cost, so I would start with profit by customer type.",
         avoid="A general framework with the client's name added."),
    dict(key="L", name="Locate the problem", minutes=7, line="Read the data, find what drives it, and say what it means.",
         do=["Say what the exhibit shows before you interpret it: axes, units, period.", "Look for the biggest number, the biggest change, and the odd one out.", "Say 'so what' for the client in one sentence.", "Ask for the next cut: by segment, by step, by time.", "Tie the numbers back to the total."],
         say="Half of the parcels lose money. The large retailers pay 4.10 and cost 4.35. So the growth he is proud of is the cause of the fall. Do we have this by contract?",
         avoid="Reading the chart aloud, bar by bar."),
    dict(key="V", name="Value it", minutes=5, line="Put a number on the levers, and compare them.",
         do=["Say the formula in words, then put the numbers in.", "Round, and say that you are rounding.", "Compare the result with the goal.", "Subtract the running cost, and ask whether time saved becomes cash.", "Name the assumption that matters most."],
         say="100 million parcels, 14% fail, SGD 1.80 each: about 25 million. Cutting that by 30% saves 7.5 million. The price rise is worth twice as much and costs nothing.",
         avoid="Stopping at the number without saying what it means."),
    dict(key="E", name="Evaluate the options", minutes=5, line="Choose, and say where AI earns its place and where it does not.",
         do=["List two or three real options, with the one that needs no technology among them.", "Judge them on value, speed, risk, and fit.", "Say what AI adds over a simple rule.", "Choose one, and say what you give up.", "Say what would change your mind."],
         say="Three options: price, failed deliveries, and routing. I would do price first because it is fastest and largest. AI helps with the second. Routing needs a test before I would pay for it.",
         avoid="Putting AI in every option, or refusing to choose."),
    dict(key="I", name="Implement it", minutes=4, line="Who does what, in what order, and what could stop it.",
         do=["Three steps with dates.", "Name the owner in the client's organisation.", "Say what has to change for people: goals, bonus, daily work.", "One pilot, with a comparison and a stop rule.", "The main risk, and how you would see it early."],
         say="The commercial director owns the price talks, starting with the three worst contracts. If the sales team is paid on volume, we change that first.",
         avoid="A plan with no names in it."),
    dict(key="T", name="Tell them", minutes=2, line="Answer first, as if they had one minute.",
         do=["The recommendation in one sentence.", "One or two numbers.", "The reason, in the client's words.", "The main risk.", "What you need from them this week."],
         say="Your vans are full of parcels that lose money. Raise prices for the large retailers, then cut failed deliveries. That brings back about SGD 20 million. This week I need the contract list.",
         avoid="Retelling the case in the order you solved it."),
]
for _m in MOVES:
    _m["mins"] = {"30": _m["minutes"], "40": LONG[_m["key"]]}

KEYS = {
    "S": ["Restate, then get the goal as a number with a date.", "The client's idea is an option, not the question.", "Ask how they make money."],
    "O": ["Build the branches from this client's business.", "Say your first guess and where you will start.", "Four branches at most."],
    "L": ["What it shows, what stands out, so what.", "Always ask for the next cut.", "Tie the numbers back to the total."],
    "V": ["The formula in words first.", "Compare with the goal.", "Time saved is not money saved."],
    "E": ["Include the option that needs no technology.", "Say what AI adds over a simple rule.", "Choose, and say what you give up."],
    "I": ["Names, dates, and one stop rule.", "Look at what people are paid for.", "Say how you would see trouble early."],
    "T": ["Recommendation, number, reason, risk, next step.", "Under a minute.", "End with what you need from them."],
}

FORMAT = {
    "checked": "23 December 2026",
    "round": [
        ("Background", "10 to 15 minutes", "Your introduction, why this role, and one or two stories in depth."),
        ("Business case", "25 to 35 minutes", "A client's business problem: structure, numbers, a chart or two, and a recommendation. You drive."),
        ("Your questions", "5 minutes", "Have two that show you understand the work."),
    ],
    "facts": [
        "It is one of the final interviews for full-time roles, beside two technical cases. Each lasts 45 to 60 minutes.",
        "It is a consulting case about the client's business. Reported topics are profit, growth, and entering a market. Some have a digital angle.",
        "It is no less important than a technical case. One coach reports that a weak business case is not made up for by two strong technical ones.",
        "You are expected to lead: say what you will look at next, and ask for the data.",
        "A guide to the process notes that not every candidate gets a dedicated business case, so ask your recruiter.",
    ],
    "senior": [
        "The case may have no exhibits at all. Coaches describe partner-level cases as a discussion of a client situation, with sharper pushback.",
        "Expect 'how would you run this?': workstreams, team, client contacts, and the first weeks.",
        "Expect questions on winning work, difficult clients, and people you have developed.",
        "The bar for judgment is higher. The arithmetic is the same.",
        "Coaches disagree on how often senior candidates get a full case, so prepare for both kinds.",
    ],
    "scored": [
        ("Structure", "A breakdown that fits this client, said aloud, with a reason for where you start."),
        ("Numbers", "Right within reason, with units, and checked against something known."),
        ("Business judgment", "You see what matters, weigh real options, and choose."),
        ("Leading the case", "You propose the next step, ask for data, and keep the time."),
        ("Communication", "Answer first, in words a chief executive uses."),
    ],
    "mistakes": [
        "Treating it as a technical case. The model is one line in the answer.",
        "Reaching for AI because of the role you are interviewing for.",
        "A memorised framework that does not fit.",
        "Describing a chart without saying what it means.",
        "Counting time saved as cash.",
        "Waiting for the interviewer to ask the next question.",
        "Listing options and not choosing.",
        "A plan that leaves out the people who have to change.",
    ],
    "ai": [
        ("Is there a cause to remove?", "If a message, a price, or a rule fixes it, say so. That earns more trust than a model."),
        ("Is there a decision made often?", "AI pays where the same judgment is made thousands of times: which customer, which price, which claim."),
        ("Does a better decision change money?", "Follow it to a cost or a sale. If nobody can name the line in the accounts, stop."),
        ("Is the data there, and is it theirs?", "Data that exists today, and the right to use it."),
        ("Who has to work differently?", "Most of the effort is here. Name the person and what they stop doing."),
        ("What does it cost to run and to be wrong?", "Usage cost for each task, checking by people, and the price of a bad error."),
    ],
}

PARTS = [
    dict(id=1, title="The interview", blurb="What the business case is, what is scored, and what changes at principal level."),
    dict(id=2, title="The seven moves", blurb="One route through any business case. The letters spell SOLVE IT."),
    dict(id=3, title="Your edge", blurb="Where AI belongs in a business case, how to read an exhibit fast, and how to talk with a partner."),
]


def lessons():
    f = FORMAT
    out = [
        dict(id="format", part=1, title="What the business case is", minutes=4,
             intro="A client has a business problem. You find out what is going on, put numbers on it, and say what to do. Your technical skill is a tool here, not the subject.",
             blocks=[dict(h="What candidates and coaches report"), dict(ul=f["facts"]),
                     dict(h="The interview"), dict(table=dict(head=["Part", "Time", "What happens"], rows=[list(r) for r in f["round"]])),
                     dict(h="How it differs from the technical case"),
                     dict(table=dict(head=["", "Technical case", "Business case"], rows=[
                         ["The question", "How would you build it?", "What should the client do?"], ["You are judged on", "Data, model, test, rollout", "Diagnosis, numbers, choice"],
                         ["AI is", "The answer", "One option among several"], ["The close", "A pilot with a holdout", "A decision with a number"]])),
                     dict(p=f"These notes come from public candidate reports and interview guides, read on {f['checked']}. Nothing here was confirmed by the firm. The split of minutes is an estimate from the reported total.")],
             keys=["The question is what the client should do.", "You lead.", "Ask your recruiter whether your process has a business case, and how long it is."]),
        dict(id="scored", part=1, title="What is scored", minutes=3,
             intro="No firm publishes its score sheet. These five come up in most accounts.",
             blocks=[dict(h="Five things"), dict(table=dict(head=["Scored", "What it means"], rows=[list(r) for r in f["scored"]])),
                     dict(h="Mistakes that cost technical people"), dict(ul=f["mistakes"]),
                     dict(trap="The most common one for you: turning a business problem into a model in the first two minutes.")],
             keys=["Judgment beats completeness.", "Choose. A clear wrong turn that you correct is better than no choice.", "Answer first."]),
        dict(id="principal", part=1, title="At principal level", minutes=4,
             intro="The interviewer is asking three things: would a client trust you, could you run the work, and would you help create the next piece of it?",
             blocks=[dict(h="What changes"), dict(ul=f["senior"]),
                     dict(h="How to show it"),
                     dict(ul=["Use your own experience as evidence, in one sentence: 'I have seen this. The model was fine, and nobody changed the process.'",
                              "Say what the client's people will feel about the change, and what you would do about it.",
                              "Bring in the commercial side: what a first phase would cover, and what the client buys with it.",
                              "Disagree with the client's idea politely, with a number, and offer a test."]),
                     dict(ex="I would tell him so before the meeting, alone. Most people prefer that to being surprised in front of a committee."),
                     dict(trap="Avoid: long stories about your career inside the case. One sentence is evidence. Three are a detour.")],
             keys=["Trust, delivery, and the next piece of work.", "One sentence of experience at a time.", "Disagree with a number and a test."]),
    ]
    for m in MOVES:
        out.append(dict(id=f"move-{m['key'].lower()}", part=2, title=m["name"], move=m["key"], minutes=3, intro=m["line"],
                        blocks=[dict(h="What to do"), dict(ul=m["do"]), dict(h="Sounds like"), dict(ex=m["say"]), dict(trap=f"Avoid: {m['avoid']}")], keys=KEYS[m["key"]]))
    out += [
        dict(id="ai", part=3, title="Where AI belongs in a business case", minutes=4,
             intro="You will be tempted to see AI everywhere, and the interviewer knows it. Your edge is to know exactly when it is worth it.",
             blocks=[dict(h="Six questions, in this order"), dict(table=dict(head=["Ask", "Why"], rows=[list(r) for r in f["ai"]])),
                     dict(h="Sounds like"), dict(ex="Before a model, I would try a rule: raise the price by 15% once a night is 80% booked. That may give us most of the gain. If it does, the model has to earn the rest."),
                     dict(p="A published rule of thumb from consulting surveys puts about 10% of the effort of an AI programme into algorithms, 20% into data and technology, and 70% into people and process. Use it as a reminder to talk about people. Do not use it as proof."),
                     dict(trap="Avoid: 'we could use AI for that' with no decision, no number, and no owner.")],
             keys=["Remove the cause before you automate it.", "AI pays where a decision repeats.", "A simple rule is the benchmark."]),
        dict(id="exhibits", part=3, title="Read an exhibit in a minute", minutes=3,
             intro="You read charts every day. In an interview, the skill is to say it in the right order.",
             blocks=[dict(h="Four sentences"),
                     dict(table=dict(head=["Sentence", "Example"], rows=[
                         ["What it shows", "This is profit per parcel by customer type, in SGD."], ["What stands out", "Large retailers are the only group below zero."],
                         ["So what", "Half of our volume makes the company poorer."], ["What next", "I would like to see it by contract."]])),
                     dict(h="Before you speak, check"), dict(ul=["The unit, and whether it is a share or an amount.", "The period, and whether it is one year or a change.", "Whether the parts add up to the total.", "What is missing. The missing column is often the point."]),
                     dict(trap="Avoid: starting with the first row and working down.")],
             keys=["Shows, stands out, so what, next.", "Check the unit first.", "Ask what is missing."]),
        dict(id="partner", part=3, title="The conversation with a partner", minutes=4,
             intro="No exhibits, no clear prompt, and someone who has done this for 20 years. It feels like a chat. It is still a case.",
             blocks=[dict(h="Keep the case alive inside the conversation"),
                     dict(ul=["Turn the topic into a question: 'The question for her is what to tell the board.'", "Offer a frame of three parts, in one breath.", "Make your own numbers, and say that they are estimates.", "Take a position early. Partners test positions, not questions.", "Close with a next step, even if nobody asks."]),
                     dict(h="When they push"),
                     dict(ul=["If they add a fact, use it: 'That changes the second point.'", "If they only push, hold: 'I would still start with price, for this reason.'", "If they jump ahead, go with them and come back: 'Can I return to the cost side for a moment?'"]),
                     dict(ex="My view is that AI closes about half of the gap. I would rather promise you one point that I can explain than three that I cannot."),
                     dict(trap="Avoid: answering a chief executive with a framework name.")],
             keys=["Turn the chat into a question.", "Take a position early.", "Make your own numbers and label them."]),
    ]
    for i, les in enumerate(out, 1):
        les["n"] = i
    return out


STORIES = [
    dict(id="intro", title="Your two-minute introduction", ask="Tell me about yourself.",
         shape=["Now: your role, and what it is worth to the business.", "Proof: two results in money or time.", "Before: one line on the path.", "Next: why this role, at this level."],
         tip="For the business case interviewer, lead with outcomes and leave the technology for later."),
    dict(id="why", title="Why consulting, and why now", ask="You have a senior role. Why move into client work at this stage?",
         shape=["What you want more of: variety, pace, harder problems.", "What you bring that a career consultant does not.", "What you would find hard, and how you will handle it.", "Why this firm."],
         tip="Name one thing that you would have to learn. A senior candidate with nothing to learn worries people."),
    dict(id="impact", title="A result the business felt", ask="Tell me about something you did that changed a number the business cares about.",
         shape=["The number, before and after.", "What was in the way.", "Your decision, and what others wanted instead.", "Who had to change how they work.", "Whether it lasted."],
         tip="Say how the number was measured and who agreed with it."),
    dict(id="client", title="A client who trusted you", ask="Tell me about a client or executive relationship that you built over time.",
         shape=["How it started, and what they needed.", "The moment that built trust. Often it was a no.", "A disagreement, and how you handled it.", "What they asked you for afterwards."],
         tip="The best evidence is that they came back, or that they sent you to someone else."),
    dict(id="sell", title="Work that you brought in", ask="Tell me about a project or a budget that you won.",
         shape=["Who had the problem, and how you heard about it.", "How you shaped it into something they could buy.", "What nearly stopped it.", "The size, and what followed."],
         tip="Internal funding counts. Say what the sponsor was buying, not what you were building."),
    dict(id="hard", title="Hard news to someone senior", ask="Tell me about telling a senior person something they did not want to hear.",
         shape=["What you knew and when.", "How you told them.", "The options that you brought.", "How it ended."],
         tip="Do not make them the villain."),
    dict(id="people", title="Someone you developed", ask="Tell me about a person who grew because of you.",
         shape=["Where they started.", "What you saw in them.", "What you did, week by week.", "What they do now."],
         tip="Be specific about what you did. 'I gave him space' is not an action."),
    dict(id="fail", title="A business judgment that was wrong", ask="Tell me about a decision that you got wrong.",
         shape=["The decision, and why it looked right.", "What happened.", "What you missed.", "How you decide differently now, with an example."],
         tip="Choose a judgment, not an accident."),
]


def it(kind, i):
    return dict(kind=kind, id=i)


P, S = dict(kind="probes"), dict(kind="sums")
SESSIONS = [
    dict(title="The route", goal="What the business case is, the first moves, and one case with the answers open.",
         items=[it("lesson", "format"), it("lesson", "scored"), it("lesson", "move-s"), it("lesson", "move-o"), it("lesson", "move-l"), it("case", "courier")]),
    dict(title="Numbers and choices", goal="The rest of the moves, then a case where the cheapest fix is a text message.",
         items=[it("lesson", "move-v"), it("lesson", "move-e"), it("lesson", "move-i"), it("lesson", "move-t"), it("case", "service"), dict(S)]),
    dict(title="Structure without a framework", goal="Outlines at speed, and the video of a full case.",
         items=[it("sheet", "st-profit"), it("sheet", "st-enter"), it("sheet", "st-ai"), it("video", "M0-c7rXzhwk"), it("case", "compressor")]),
    dict(title="Exhibits", goal="Four sentences for any chart, then a case with two of them.",
         items=[it("lesson", "exhibits"), it("sheet", "ex-mix"), it("sheet", "ex-funnel"), it("sheet", "ex-walk"), it("case", "hotel"), dict(S)]),
    dict(title="Sizing and saying no", goal="A market to estimate, and an AI product that should not be built.",
         items=[it("lesson", "ai"), it("mock", "scribe"), it("sheet", "st-size"), it("story", "intro"), it("story", "why"), dict(P)]),
    dict(title="Investing in AI", goal="Choosing between ideas, and rescuing a programme with nothing to show.",
         items=[it("mock", "portfolio"), it("mock", "pilots"), it("video", "zYzjGCjemVI"), it("story", "impact"), dict(S)]),
    dict(title="Principal level", goal="Pushback, partner conversations, and the stories behind them.",
         items=[it("lesson", "principal"), it("lesson", "partner"), it("open", "ceo"), dict(P), it("story", "client"), it("story", "sell")]),
    dict(title="Dress rehearsal", goal="Three cases that you lead with the prompt alone.",
         items=[it("open", "diligence"), it("open", "buildbuy"), it("open", "courier"), it("story", "hard"), it("story", "people"), it("story", "fail"), dict(P)]),
]
