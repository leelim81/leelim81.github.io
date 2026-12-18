"""Cases 1 to 4: predict and act. Fictional clients and numbers."""
from common import P, stage, part, table, n, sgd, mil, pct, near


def churn():
    base, calls = 1_200_000, 30_000
    p_model, p_rule, save = 0.18, 0.06, 0.25
    margin_m, months = 30, 24
    ltv = margin_m * months
    call_cost, offer_rate, offer_cost = 6, 0.15, 90
    per_call = call_cost + offer_rate * offer_cost

    def net(p):
        return calls * (p * save * ltv - per_call)

    net_model, net_rule = net(p_model), net(p_rule)
    breakeven = per_call / (save * ltv)
    saves = calls * p_model * save
    points = saves / base * 100
    near(ltv, 720), near(per_call, 19.5), near(net_model, 387_000), near(net_rule, -261_000)
    near(breakeven, 0.108333, 1e-4), near(saves, 1350), near(points, 0.1125)
    swing = net_model - net_rule

    return {
        "id": "churn",
        "title": "Keeping the line",
        "client": "Telvane Fibre, a home broadband provider",
        "group": "Predict and act",
        "kind": "Classification, then uplift",
        "tests": ["Target definition", "Leakage", "Out-of-time validation", "Uplift and holdouts", "Break-even targeting"],
        "blurb": "Monthly churn has risen from 1.5% to 2.1%. The retention team calls customers whose contracts are ending. Can AI do better?",
        "prompt": (
            "Our client is Telvane Fibre, a home broadband provider with 1.2 million subscribers. Monthly churn has risen "
            "from 1.5% to 2.1% in 18 months, since two competitors launched fibre plans. A retention team of 60 agents calls "
            "customers and makes offers. Today they call everyone whose contract ends within 60 days. The COO wants to know "
            "whether AI can reduce churn, and how she would know that it worked. How would you approach this?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "Before you structure anything: what would you like to ask me?", [
                P("Ask what success means and how it is measured.",
                  "The COO wants monthly churn down by 0.3 percentage points within a year, without giving away more margin than is saved."),
                P("Ask how churn is defined and which churn is in scope.",
                  "Voluntary disconnections, about 80% of churn. Non-payment is handled by collections and is out of scope."),
                P("Ask what the retention team can do, and how much of it.",
                  "An outbound call with a 20% discount for 12 months, a speed upgrade, or a new router. Capacity is about 30,000 calls a month."),
                P("Ask how well today's calls work.", "Nobody has measured it. There has never been a control group."),
                P("Ask what data exists and how far back.",
                  "Three years of billing, contracts, usage, network quality by line, contact-centre calls, complaints, and past offers."),
                P("Ask about constraints on contacting customers.", "Marketing calls need consent. 70% of subscribers have given it."),
            ]),
            stage("R", "Reframe as a decision", "How do you turn this into a data science problem?", [
                P("Name the decision first: each month, which customers get a retention contact, and with which offer."),
                P("State the prediction: the probability that an active, consented subscriber asks to disconnect in the next 90 days, scored monthly.",
                  "Exclude customers who have already given notice. It is too late to act on them."),
                P("Say that risk is not enough. The value sits with customers who stay because of the call.",
                  "Expected value of a call = P(churn) x P(save if called) x remaining margin, minus the cost of the call and the offer."),
                P("Plan two steps: a risk model now, and an uplift model once a randomised test has produced treatment data."),
                P("Signpost the rest: data, a first model, how to test it, the economics, then rollout."),
            ], probe=(
                "Why not predict who will churn and call all of them?",
                "Because a high risk score does not mean the call changes anything. Some customers leave whatever you offer, and some "
                "stay anyway and take the discount. Calls and discounts cost money, so you rank by expected incremental margin, not by risk alone.",
            )),
            stage("A", "Assess the data", "What data would you ask the client for, and what worries you about it?", [
                P("Ask for one row per customer per month, built as of the scoring date.",
                  "Plan, price, tenure, months left on contract, bill changes, usage trend, outage minutes, speed tests, technician visits, complaints, payment behaviour, competitor coverage at the address."),
                P("Fix the label: use the date of the disconnection request, not the date the line went dead, and drop involuntary churn."),
                P("Call out leakage: fields written after the customer gave notice.",
                  "Examples: a retention offer logged on the notice call, a final bill flag, a downgrade recorded during the save attempt."),
                P("Flag that past offer outcomes are biased. The team chose whom to call, so history cannot tell you who responds to a call."),
                P("Check the unit: customer, line, or household. Renewals and moves can split one customer across several IDs."),
                P("Weight recent months. The competitor launches changed behaviour, so data from three years ago describes a different market."),
            ], probe=(
                "The history has thousands of past retention calls with outcomes. Why can't you learn who responds from that?",
                "Because the calls were not random. They went to customers near contract end, and agents chose which offer to make. "
                "Any difference between called and uncalled customers mixes the effect of the call with the reasons they were picked. "
                "You need a randomised holdout to measure the effect of a call.",
            )),
            stage("F", "First model", "What would you build first, and why that?", [
                P("Start with two baselines: today's rule (contract ends within 60 days) and a logistic regression on about ten features.",
                  "The baselines give you a benchmark and a first view of the drivers that the client can read."),
                P("Step up to gradient-boosted trees on the customer-month table.",
                  "Tabular data, non-linear effects, missing values handled, quick to train, and strong on this kind of problem."),
                P("Build features as levels, trends, and recent events.",
                  "Usage in the last 3 months against the last 12, days since the last complaint, a price rise in the last 60 days."),
                P("Say why not deep learning first: the data is tabular and a few million rows. The gain would be small and the model harder to explain."),
                P("Give agents reason codes with each score, for example from SHAP values, and a suggested offer."),
                P("Class balance is manageable. About 5% of customers churn in 90 days, so no resampling is needed."),
            ], probe=(
                "Why not feed raw usage sequences into a neural network?",
                "It could be tested later on the same backtest. As a first build it costs more and explains less: the signal here is mostly "
                "in a few trends and events that hand-built features capture, and agents need a reason they can say to the customer.",
            )),
            stage("T", "Test it", "How do you know the model is good enough to use?", [
                P("Split by time. Train on earlier months and validate on later months the model has never seen.",
                  "A random split puts the same customer in train and test and hides drift."),
                P("Measure where the decision is made: churn rate, recall, and lift in the top 30,000, because that is the call capacity."),
                P("Check calibration, since the probabilities feed the value calculation."),
                P("Say why not accuracy: about 98% of customers stay each month, so a model that predicts no churn at all is 98% accurate."),
                P("Run a live test with a random holdout: inside the model's top list, leave a random 20% uncalled and compare churn after 90 days.",
                  "This measures saves caused by the call, which no offline metric can show."),
                P("Add guardrails: offer cost per save, complaints about calls, and discounts taken by customers who were not leaving."),
            ], probe=(
                "AUC went from 0.71 to 0.83. Is that enough to launch?",
                "Not on its own. AUC describes ranking across all customers, and the team only calls the top 2.5%. I would look at the churn "
                "rate in that top slice against today's list, check calibration, and then run the holdout test, because a better ranking does not prove that calls save customers.",
            )),
            stage("E", "Economics", "Here are the pilot results. Is this worth doing?", [
                P(f"Value of a save: {sgd(margin_m)} a month for {months} months = {sgd(ltv)}."),
                P(f"Cost per call, all in: {sgd(call_cost)} + {pct(offer_rate)} x {sgd(offer_cost)} = {sgd(per_call, 2)}."),
                P(f"Model list: {n(calls)} x ({pct(p_model)} x {pct(save)} x {sgd(ltv)} - {sgd(per_call, 2)}) = {sgd(net_model)} a month."),
                P(f"Today's list: the same sum at {pct(p_rule)} churners = {sgd(net_rule)} a month. The current programme loses money."),
                P(f"Break-even: a list needs {pct(breakeven, 1)} churners to pay for itself. Call only customers above that risk."),
                P(f"Sanity check against the goal: {n(saves)} saves a month is about {points:.2f} points of monthly churn, roughly a third of the 0.3-point target."),
            ], exhibit=table("Pilot results and unit costs", ["Item", "Value"], [
                ["Calls the team can make each month", n(calls)],
                ["Churn within 90 days, model's top list", pct(p_model)],
                ["Churn within 90 days, today's list", pct(p_rule)],
                ["Churners who stay when called (random holdout)", pct(save)],
                ["Margin from a retained customer", f"{sgd(margin_m)} a month for {months} months"],
                ["Cost of a call", sgd(call_cost)],
                ["Called customers who take the discount", pct(offer_rate)],
                ["Cost of the discount when taken", sgd(offer_cost)],
            ]), calc={
                "prompt": "Work out the monthly net value of each list, and the churn rate a list needs to break even. Use a minus sign for a loss.",
                "parts": [
                    part("Net value of the model's list, SGD a month", net_model, "SGD", f"{n(calls)} x (0.18 x 0.25 x 720 - 19.50)"),
                    part("Net value of today's list, SGD a month", net_rule, "SGD", f"{n(calls)} x (0.06 x 0.25 x 720 - 19.50)"),
                    part("Break-even churn rate in the list, %", breakeven * 100, "%", "19.50 / (0.25 x 720)", d=1),
                ],
            }, probe=(
                "The head of marketing says the discount is the problem, not the list. Is she right?",
                f"Partly. The discount is the largest cost: {pct(offer_rate)} of called customers take it and most of them were staying anyway. "
                "A better list raises the share of real churners, and an uplift model goes further by offering the discount only where it changes the outcome. "
                "I would test a cheaper offer, such as the speed upgrade, in the same pilot.",
            )),
            stage("D", "Deploy", "The COO agrees. How do you roll it out, and what could go wrong?", [
                P("Run a three-month pilot with the random 20% holdout, then decide on a threshold stated in advance."),
                P("Deliver a monthly scored list into the dialler and CRM, with reason codes and a suggested offer for each customer."),
                P("Monitor inputs and outcomes: score distribution, churn by score decile, save rate, and offer cost per save.",
                  "Retrain every quarter, or sooner when calibration drifts after a price change or a competitor move."),
                P("Fix the incentives. If agents are paid per save, they will pick easy customers who were staying anyway."),
                P("Name the risks: customers learn to threaten to leave, consent rules, and unequal treatment of customer groups."),
                P("Keep a permanent small holdout so the programme's effect stays measurable."),
            ], probe=(
                "After three months, churn among called customers is lower than in the rest of the base. Is that proof?",
                "No. The called group was selected by the model, so it differs from the rest of the base in many ways. The only fair comparison "
                "is called customers against the random holdout from the same list.",
            )),
            stage("S", "Synthesis", "We have two minutes left. What do you tell the COO?", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step and its date."),
            ], model=(
                f"Yes, AI can reduce churn, and the money is in precision rather than in more calls. Today's list is {pct(p_rule)} churners and loses about "
                f"{sgd(abs(net_rule))} a month. The model's list is {pct(p_model)} churners and earns about {sgd(net_model)}, a swing of {sgd(swing)} a month. "
                f"First, build the risk model on customer-months and validate it on later months. Second, run a three-month pilot with a random 20% holdout "
                f"to measure real saves. Third, use the pilot data to target the discount only where it changes the outcome. The main risk is discount "
                f"leakage, so I would track offer cost per save every week. One caution: calls alone deliver about a third of the 0.3-point goal. "
                f"The model's drivers should also feed fixes to network quality and pricing."
            )),
        ],
        "traps": [
            "Jumping to the model before defining the decision and the churn label.",
            "Treating a risk score as proof that a call works.",
            "Reporting accuracy or AUC instead of results in the top list the team can call.",
            "Forgetting the cost of discounts taken by customers who were staying.",
        ],
    }


def fraud():
    transfers, fraud_rate, loss = 60_000_000, 0.0005, 400
    frauds = transfers * fraud_rate
    review, friction = 1.5, 4.0
    options = [("Rules today", 360_000, 12_000), ("Model, same review volume", 360_000, 21_000), ("Model, fewer reviews", 150_000, 16_500)]

    def cost(flags, caught):
        missed = frauds - caught
        return missed * loss + flags * review + (flags - caught) * friction

    c_rules, c_same, c_tight = (cost(f, c) for _, f, c in options)
    near(frauds, 30_000), near(c_rules, 9_132_000), near(c_same, 5_496_000), near(c_tight, 6_159_000)
    saving = c_rules - c_same
    threshold = (review + friction) / (loss + friction)
    near(threshold, 0.013614, 1e-3)

    return {
        "id": "fraud",
        "title": "Hold or release",
        "client": "Zuvo Pay, a mobile wallet",
        "group": "Predict and act",
        "kind": "Real-time classification",
        "tests": ["Delayed labels", "Extreme imbalance", "Cost-based thresholds", "Shadow mode", "Adversaries"],
        "blurb": "A rules engine catches 40% of fraudulent transfers and holds many good ones. Should machine learning replace it?",
        "prompt": (
            "Zuvo Pay is a mobile wallet with 8 million users and 60 million transfers a month. Fraud is growing: stolen accounts, and "
            "customers tricked into sending money to mule accounts. A rules engine holds suspicious transfers for an analyst to review. "
            "It catches about 40% of fraud and holds a large number of legitimate transfers. The chief risk officer asks whether machine "
            "learning can do better, and how to introduce it safely. Where do you start?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you need to know first?", [
                P("Ask what the objective is in money terms.",
                  "Minimise the total cost of fraud: losses, review cost, and friction for good customers. Not the number of blocks."),
                P("Ask which fraud types are in scope.", "Account takeover and scam transfers to mule accounts. Card top-ups are out of scope."),
                P("Ask what happens to a flagged transfer.", "It is held. One of 250 analysts reviews it within 15 minutes and may call the customer."),
                P("Ask how fast the decision must be.", "The score is needed within 200 milliseconds, before the transfer completes."),
                P("Ask how and when fraud is confirmed.", "Mostly when a customer reports it, between 1 and 30 days later. Analysts also mark held transfers."),
                P("Ask what data exists.",
                  "18 months of transfers with amount, time, sender, receiver, device, IP address, app session events, account age, rule outcomes, and fraud reports."),
            ]),
            stage("R", "Reframe as a decision", "How would you frame the problem?", [
                P("The decision is made per transfer, in real time: allow, add friction, or hold for review."),
                P("The prediction is the probability that this transfer is later confirmed as fraud, using only what is known at that moment."),
                P("It is a cost problem, not an accuracy problem: hold when expected loss is larger than the cost of holding.",
                  "Expected loss = probability of fraud x amount at risk."),
                P("Complement the rules, do not replace them on day one. Keep hard rules for known patterns and legal limits."),
                P("Use a middle action for the grey zone: an in-app warning, a cooling-off delay, or a biometric check."),
            ], probe=(
                "Should the model replace the rules?",
                "Not at first. Rules are transparent, quick to change when a new scam appears, and some are legal requirements. I would run the model beside "
                "them, let it take over the grey zone where it is measurably better, and retire individual rules only when the data shows they add nothing.",
            )),
            stage("A", "Assess the data", "Tell me about the data. What could mislead you?", [
                P("Labels arrive late. Train only on transfers old enough for reports to have come in, for example 45 days or more.",
                  "Recent weeks always look cleaner than they are."),
                P("Held transfers have no true outcome. The rules decided which transfers you never got to observe.",
                  "Use analyst decisions and customer confirmations as labels for those, and treat them with care."),
                P("Build features in families: the transfer, the sender's behaviour, the device and session, and the receiver.",
                  "New payee, amount against the sender's usual, transfers in the last hour, new device, receiver account age, money arriving from many senders and leaving fast."),
                P("Compute every aggregate as of the transfer time. An account that was later closed for fraud is leakage."),
                P("Fraud is 0.05% of transfers, yet there are about 30,000 cases a month. That is enough positives to learn from."),
                P("Add graph features later: links between receivers, devices, and known mule accounts."),
            ], probe=(
                "Last month's data shows fraud fell by 40%. Good news?",
                "Probably not yet. Reports take up to 30 days or more to arrive, so the latest month is missing most of its fraud labels. "
                "I would compare months at the same age, for example fraud reported within 14 days of the transfer.",
            )),
            stage("F", "First model", "What model would you build, and how would it run in production?", [
                P("Benchmark first: the current rules, and a small model on about 30 features."),
                P("Use gradient-boosted trees on velocity, device, and receiver features. They score in a few milliseconds."),
                P("Handle imbalance by down-sampling legitimate transfers for training, then recalibrate the probabilities on untouched data.",
                  "The threshold uses the probability, so calibration matters."),
                P("Serve it with an online feature store that keeps the running aggregates, and fall back to rules if the model does not answer in time."),
                P("Return reason codes with the score, so analysts see why a transfer was held."),
                P("Say why not deep learning first: latency, explainability for analysts and the regulator, and tabular features carry most of the signal."),
            ], probe=(
                "With a 0.05% fraud rate, would you use SMOTE?",
                "No. I would down-sample the majority class or use class weights, then recalibrate. Synthetic minority examples add little for tree models "
                "and distort features such as device IDs and categories. With 30,000 real fraud cases a month, positives are not scarce.",
            )),
            stage("T", "Test it", "How would you validate it before it touches a real transfer?", [
                P("Validate out of time: train on the first 12 months, test on later months whose labels have matured."),
                P("Use metrics at the operating point: fraud caught by count and by value at the review volume analysts can handle, and precision of holds."),
                P("Prefer precision-recall measures to ROC AUC. At 0.05% prevalence, ROC AUC looks excellent for models that are useless."),
                P("Compare against the rules on the same months at equal hold volume, and look at the overlap."),
                P("Run in shadow mode for four to six weeks: the model scores live traffic and takes no action."),
                P("Then run champion and challenger on a random share of traffic, and check slices: new users, large transfers, takeover against scams."),
            ], probe=(
                "The model is 99.9% accurate. Impressive?",
                "No. 99.95% of transfers are legitimate, so a model that never flags anything is 99.95% accurate. What matters is how much fraud "
                "it catches at a hold volume the analysts can review.",
            )),
            stage("E", "Economics", "Here is the backtest. Which option would you choose?", [
                P(f"Fraud is {n(frauds)} transfers a month at {sgd(loss)} each."),
                P("Cost of an option = missed fraud x 400 + holds x 1.50 + false holds x 4."),
                P(f"Rules today: {n(18_000)} missed x 400 + {n(360_000)} x 1.50 + {n(348_000)} x 4 = {mil(c_rules, 2)} a month."),
                P(f"Model at the same volume: {mil(c_same, 2)}. Model with fewer reviews: {mil(c_tight, 2)}."),
                P(f"Choose the same-volume option. It saves {mil(saving, 2)} a month, because missed fraud dominates the cost."),
                P(f"Threshold: hold when p x 400 > 1.50 + (1 - p) x 4, so when p is above {pct(threshold, 1)}. Larger transfers justify a lower threshold."),
            ], exhibit=table("Backtest on three matured months, monthly averages", ["Option", "Transfers held", "Fraud caught"],
                             [[name, n(f), n(c)] for name, f, c in options],
                             note=f"Fraudulent transfers: {n(frauds)} a month, average loss {sgd(loss)}. A review costs {sgd(review, 2)}. Holding a good transfer costs {sgd(friction)} in complaints and lost customers."),
               calc={
                "prompt": "Work out the monthly cost of the rules, the saving from the model at the same review volume, and the break-even fraud probability for a SGD 400 transfer.",
                "parts": [
                    part("Total cost of the rules today, SGD million a month", c_rules / 1e6, "SGD million", "18,000 x 400 + 360,000 x 1.50 + 348,000 x 4", d=2),
                    part("Saving from the model at the same volume, SGD million a month", saving / 1e6, "SGD million", "9.132 - 5.496", d=2),
                    part("Hold when fraud probability is above, %", threshold * 100, "%", "(1.50 + 4) / (400 + 4)", d=1, tol=0.05),
                ],
            }, probe=(
                "Why did the option with more holds win? Customers hate being held.",
                f"Because a missed fraud costs {sgd(loss)} and a hold costs at most {sgd(review + friction, 2)}. It pays to hold a transfer when the chance "
                f"of fraud is above about {pct(threshold, 1)}. The friction is real, so I would soften it with a lighter middle action for medium scores, and I would test how sensitive the answer is to the SGD 4 friction estimate.",
            )),
            stage("D", "Deploy", "How do you introduce this safely?", [
                P("Phase it: shadow mode, then 10% of traffic, then full traffic. Rules stay on as a backstop."),
                P("Use risk bands with amount-aware thresholds: allow, add friction, hold."),
                P("Rank the analyst queue by expected loss and capture every analyst decision as a label."),
                P("Monitor daily: hold rate, precision of holds, matured fraud by cohort, feature drift, and 99th-percentile latency."),
                P("Plan for adversaries. Fraudsters adapt within days, so retrain monthly and keep rules for fast patches."),
                P("Cover governance: model risk sign-off, explanations for decisions, false-hold rates across customer groups, and an appeal path."),
            ], probe=(
                "A new scam script spreads overnight and the model misses it. What do you do?",
                "Patch with a rule the same day, because rules change in hours and models in days. Then label the new cases, add features that describe "
                "the pattern, retrain, and check why monitoring did not raise it sooner.",
            )),
            stage("S", "Synthesis", "Sum it up for the chief risk officer.", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"Use machine learning beside the rules, not instead of them. At today's review volume the model catches {n(21_000)} of {n(frauds)} fraudulent "
                f"transfers a month instead of {n(12_000)}, which cuts the total cost of fraud from {mil(c_rules, 1)} to {mil(c_same, 1)} a month. "
                f"Three steps: run it in shadow mode for six weeks, set holds by expected loss so that larger transfers get a lower threshold, and move traffic "
                f"over in phases with the rules as fallback. The main risks are late fraud labels and fraudsters adapting, so I would monitor matured fraud by cohort and retrain monthly."
            )),
        ],
        "traps": [
            "Quoting accuracy at a 0.05% fraud rate.",
            "Training on recent weeks whose fraud reports have not arrived.",
            "Ignoring transfers the rules held, which have no true outcome.",
            "Picking the threshold by feel instead of from the cost of each error.",
        ],
    }
