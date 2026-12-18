"""Cases 6 to 8: experiments, a model that went wrong, and optimisation. Fictional clients and numbers."""
from common import P, stage, part, table, n, sgd, mil, pct, near


def voucher():
    margin, face = 0.65, 2.0
    segs = [  # name, members in test arm (thousands), control spend, treatment spend, redemptions
        ("Lapsing, 0 to 1 visits in the last 4 weeks", 20, 2.00, 3.50, 0.30),
        ("Regular, 2 to 7 visits", 50, 10.00, 10.60, 0.60),
        ("Daily, 8 or more visits", 30, 24.00, 24.00, 0.80),
    ]
    tot = sum(s[1] for s in segs)
    ctrl = sum(s[1] * s[2] for s in segs) / tot
    treat = sum(s[1] * s[3] for s in segs) / tot
    red = sum(s[1] * s[4] for s in segs) / tot
    near(ctrl, 12.60), near(treat, 13.20), near(red, 0.60)
    inc = treat - ctrl
    net = inc * margin - red * face
    members = 300_000
    annual = net * members * 52
    seg_net = [(s[3] - s[2]) * margin - s[4] * face for s in segs]
    near(net, -0.81), near(annual, -12_636_000), near(seg_net[0], 0.375), near(seg_net[1], -0.81), near(seg_net[2], -1.60)
    lapsing_members = members * segs[0][1] / tot
    lapsing_annual = seg_net[0] * lapsing_members * 52
    near(lapsing_annual, 1_170_000)
    # price change, difference in differences
    did = (9_600 / 10_000 - 1) - (10_300 / 10_000 - 1)
    near(did, -0.07)

    return {
        "id": "voucher",
        "title": "Two dollars off",
        "client": "Brewline, a cafe chain with a loyalty app",
        "group": "Prove it",
        "kind": "Experiment design and causal inference",
        "tests": ["Selection bias", "Randomised holdouts", "Incremental margin", "Uplift targeting", "Difference in differences"],
        "blurb": "Marketing says members who get the weekly voucher spend 18% more. The CFO wants to know whether the vouchers pay.",
        "prompt": (
            "Brewline has 220 cafes and a loyalty app with 900,000 members. Every week, marketing sends a voucher for SGD 2 off any drink to 300,000 members, "
            "chosen as the most engaged. Marketing reports that members who receive the voucher spend 18% more per week than members who do not. "
            "The CFO is not convinced and asks you whether the voucher programme is worth its cost. How would you find out?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you want to ask?", [
                P("Ask what the CFO needs to decide.", "Whether to keep, change, or stop the weekly voucher."),
                P("Ask how recipients are chosen.", "Marketing picks the 300,000 members with the most visits in the last month."),
                P("Ask what a voucher costs the chain.", "SGD 2 of revenue each time one is redeemed. Sending is close to free."),
                P("Ask for the margin.", "Gross margin on drinks and food is 65% of list price."),
                P("Ask whether there has ever been a control group.", "No. Every targeted member gets the voucher every week."),
                P("Ask what data exists.", "Member-level transactions through the app, voucher sends and redemptions, and store attributes."),
            ]),
            stage("R", "Reframe as a decision", "Marketing says recipients spend 18% more. What do you make of that number?", [
                P("It compares two different groups. Recipients were chosen because they visit most, so they would spend more with or without a voucher."),
                P("The question is causal: what would these same members have spent without the voucher?"),
                P("Define the quantity to estimate: incremental margin per member per week, net of the voucher's cost.",
                  "Incremental spend x margin, minus redemptions x SGD 2."),
                P("Expect three kinds of member: some buy more because of the voucher, some would have bought anyway and take the discount, and some shift a purchase from next week."),
                P("The clean way to answer is a randomised holdout inside the targeted group."),
            ], probe=(
                "Could you fix the comparison by adjusting for visit frequency in a regression?",
                "It would shrink the bias and not remove it. Marketing may have used signals I cannot see, and members differ in ways that are not in the data. "
                "Randomisation is cheap here, since the chain controls who gets a voucher, so I would run the test rather than argue about the adjustment.",
            )),
            stage("T", "Design the test", "Design the experiment.", [
                P("Unit: the member. Randomly split the 300,000 targeted members into voucher and no voucher."),
                P("Primary metric, fixed in advance: net margin per member per week, with spend and redemptions as supporting metrics."),
                P("Size and length: with 100,000 members per arm, even a small difference in spend is detectable. Run four weeks to cover pay cycles."),
                P("Keep measuring for two to four weeks after the test to catch purchases pulled forward."),
                P("Stratify the split by visit frequency so that the arms are balanced, and so that you can read segments you chose beforehand."),
                P("Watch for spill-over: vouchers shared within a household or screenshots passed around."),
            ], probe=(
                "Marketing objects: withholding vouchers from 100,000 good customers will cost sales.",
                "Only if the vouchers work, which is the thing we do not know. Four weeks of holdout risks a small amount of sales against a programme that gives away "
                "about SGD 19 million a year. A smaller holdout over a longer period would also answer the question if they prefer.",
            )),
            stage("E", "Read the result", "The test has run for four weeks. Here are the results. What do they say?", [
                P(f"Incremental spend: {sgd(treat, 2)} - {sgd(ctrl, 2)} = {sgd(inc, 2)} per member per week, a lift of 4.8%, not 18%."),
                P(f"Incremental margin: {sgd(inc, 2)} x {pct(margin)} = {sgd(inc * margin, 2)}."),
                P(f"Voucher cost: {red:.2f} redemptions x {sgd(face)} = {sgd(red * face, 2)}."),
                P(f"Net: {sgd(inc * margin, 2)} - {sgd(red * face, 2)} = {net:.2f} SGD per member per week. The voucher loses money."),
                P(f"Across 300,000 members and 52 weeks: {mil(annual)} a year."),
                P("Check the weeks after the test before finalising. If spend dips afterwards, the true effect is smaller still."),
            ], exhibit=table("Randomised test, four weeks, 100,000 members per arm", ["Group", "Spend per member per week", "Redemptions per member per week"], [
                ["Voucher", sgd(treat, 2), f"{red:.2f}"],
                ["No voucher", sgd(ctrl, 2), "0"],
            ], note="Spend is at list price, before the voucher discount. Gross margin is 65% of list price. Each redemption costs SGD 2."),
               calc={
                "prompt": "Work out the net margin effect per member per week, and the annual effect of the programme for 300,000 members. Use a minus sign for a loss.",
                "parts": [
                    part("Net margin effect per member per week, SGD", net, "SGD", "0.60 x 0.65 - 0.60 x 2", d=2),
                    part("Annual effect for 300,000 members, SGD million", annual / 1e6, "SGD million", "-0.81 x 300,000 x 52", d=1, tol=0.03),
                ],
            }, probe=(
                "Sales went up and you say it loses money. Explain that to the head of marketing.",
                f"Each member spent {sgd(inc, 2)} more, which earns {sgd(inc * margin, 2)} of margin. To get that, we gave away {sgd(red * face, 2)} in vouchers, "
                "mostly on drinks they were going to buy anyway. The voucher works on behaviour and fails on profit.",
            )),
            stage("F", "Target better", "Here is the same test cut by how often members visited before it started. What would you do with this?", [
                P(f"Lapsing members: +{sgd(1.50, 2)} of spend, margin {sgd(1.50 * margin, 3)}, vouchers {sgd(0.60, 2)}, net +{seg_net[0]:.3f} SGD. The voucher pays here."),
                P(f"Regular members: net {seg_net[1]:.2f} SGD. Daily members: no extra spend and net {seg_net[2]:.2f} SGD. They take the discount and change nothing."),
                P("The current targeting is upside down: it sends vouchers to the members least likely to change."),
                P(f"Targeting only lapsing members among the 300,000 would earn about {mil(lapsing_annual, 2)} a year, against a loss of {mil(abs(annual))} today."),
                P("Go further with an uplift model: predict the difference the voucher makes for each member, trained on this randomised data."),
                P("Be careful with segment cuts. These three were defined before the test. Cuts found afterwards need a fresh test to confirm."),
            ], exhibit=table("Same test by prior visit frequency", ["Segment", "Members per arm", "Spend, no voucher", "Spend, voucher", "Redemptions"],
                             [[s[0], n(s[1] * 1000), sgd(s[2], 2), sgd(s[3], 2), f"{s[4]:.2f}"] for s in segs]),
               calc={
                "prompt": "Work out the net margin effect per member per week for lapsing members.",
                "parts": [part("Net effect for lapsing members, SGD per member per week", seg_net[0], "SGD", "1.50 x 0.65 - 0.30 x 2", d=3, tol=0.03)],
            }, probe=(
                "How does an uplift model differ from a model that predicts who will buy?",
                "A purchase model finds members likely to buy, and those are the daily visitors who need no voucher. An uplift model predicts the change in behaviour "
                "caused by the voucher. It needs randomised data to train, and it is evaluated by checking that members ranked highest show the largest gap between voucher and no voucher.",
            )),
            stage("A", "When you cannot randomise", "Separate question. Last quarter the chain raised prices by 5% in 40 cafes, chosen by the regional managers. Weekly units in those cafes went from 10,000 to 9,600. In 40 similar cafes with no price change they went from 10,000 to 10,300. Did the price rise hurt?", [
                P("A before-and-after comparison says -4%. That ignores what would have happened anyway."),
                P(f"Use the other cafes as the counterfactual: -4% minus +3% = {did * 100:.0f}% volume because of the price rise.",
                  "This is difference in differences."),
                P("It rests on one assumption: both groups would have moved in parallel without the change. Check their trends in the months before."),
                P("Revenue: price up 5%, volume down 7%, so 1.05 x 0.93 = 0.977. Revenue fell by about 2.3%."),
                P("Profit is about flat: unit margin rose from 0.65 to 0.70 of the old price, and 0.70 x 0.93 = 0.651."),
                P("Name the weakness: managers chose the cafes, perhaps the strongest ones. Next time, randomise which cafes get the change."),
            ], probe=(
                "The two groups had different sales trends before the price change. Now what?",
                "Then the simple comparison is not valid. I would build a better comparison group, for example a weighted mix of untouched cafes that tracked the 40 closely beforehand, "
                "which is a synthetic control, and I would report a range rather than a single number.",
            )),
            stage("D", "Deploy", "How should the chain run vouchers from now on?", [
                P("Stop the blanket weekly voucher for regular and daily members now."),
                P("Send vouchers to lapsing members, and test the amount and timing in the same way."),
                P("Keep a permanent random holdout of 5% to 10% from every campaign. That makes every campaign measurable."),
                P("Report incremental margin per campaign, not redemption rate or the spend of recipients."),
                P("Build the uplift model once two or three randomised campaigns have run, and validate it on a new one."),
                P("Bring marketing along: the finding redirects their budget to where it works. It does not cut it."),
            ], probe=(
                "Marketing's bonus is tied to redemption rate. Does that matter?",
                "It matters a great deal. Redemption rate is highest among daily visitors, the members for whom the voucher changes nothing. "
                "The metric rewards the targeting that loses money. I would propose incremental margin, measured against the holdout, as the shared measure.",
            )),
            stage("S", "Synthesis", "What do you tell the CFO?", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"The weekly voucher loses about {mil(abs(annual))} a year as it is run today. A randomised test shows that recipients spend {sgd(inc, 2)} more per week, "
                f"not 18% more, and the voucher costs {sgd(red * face, 2)} to earn {sgd(inc * margin, 2)} of margin. Three points. The 18% figure came from comparing "
                f"heavy users with everyone else. The voucher does pay for lapsing members, at about {mil(lapsing_annual, 2)} a year. And every future campaign should keep "
                f"a random holdout so its effect is measured, not assumed. The risk is reading too much into segment cuts, so the new targeting should be confirmed in one more test. "
                f"Next step: redirect next week's send to lapsing members with a 10% holdout."
            )),
        ],
        "traps": [
            "Accepting a comparison between recipients and everyone else.",
            "Stopping at incremental sales without subtracting the discount.",
            "Mining segments after the test and treating each cut as proven.",
            "Forgetting purchases pulled forward from later weeks.",
        ],
    }


def credit():
    ch = [("Relationship managers", 3000, 0.028, 0.030), ("Bank website", 2000, 0.031, 0.034), ("Accounting-software partner", 3000, 0.031, 0.110)]
    loans = sum(c[1] for c in ch)
    obs = sum(c[1] * c[3] for c in ch) / loans
    pred = sum(c[1] * c[2] for c in ch) / loans
    near(obs, 0.061), near(pred, 0.029875)
    exposure, lgd = 150_000, 0.60
    excess = ch[2][1] * (ch[2][3] - ch[2][2])
    excess_loss = excess * exposure * lgd
    partner_defaults = ch[2][1] * ch[2][3]
    kept_loans = ch[2][1] * 0.6
    kept_defaults = partner_defaults * 0.3
    new_rate = kept_defaults / kept_loans
    near(excess, 237), near(excess_loss, 21_330_000), near(partner_defaults, 330), near(new_rate, 0.055)

    return {
        "id": "credit",
        "title": "Twice the defaults",
        "client": "Halden Bank, small-business lending",
        "group": "Prove it",
        "kind": "Diagnosing a model in production",
        "tests": ["Hypothesis trees", "Population shift", "Training and serving skew", "Calibration by segment", "Containment before rebuild"],
        "blurb": "A credit model predicted 3% defaults. Nine months after launch, the loans it approved are defaulting at twice that rate.",
        "prompt": (
            "Halden Bank launched a machine learning model nine months ago to approve small-business loans online. The model predicted that about 3% of approved loans "
            "would default within 12 months. The loans booked since launch are tracking at about 6%. The chief risk officer wants to know what went wrong and what to do. "
            "The model passed validation before launch. Where do you start?"
        ),
        "stages": [
            stage("C", "Clarify the problem", "What do you ask first?", [
                P("Ask how the 6% is measured. Are young loans being compared with a 12-month prediction?",
                  "The bank annualises early defaults. Loans are between one and nine months old."),
                P("Ask what counts as default, and whether that changed.", "90 days past due, the same definition as in training."),
                P("Ask what changed since the model was trained.", "A new sales channel through an accounting-software partner opened at launch."),
                P("Ask how the decision works.", "The model scores each application. Loans above a cut-off are approved automatically, and credit officers can override."),
                P("Ask about the size of the book.", "8,000 loans booked since launch, average exposure SGD 150,000."),
                P("Ask what data and logs exist.", "Training data, every live application with its features and score, repayments, and override records."),
            ]),
            stage("R", "Structure the diagnosis", "How would you structure the search for the cause?", [
                P("Measurement: is the gap real? Compare loans of the same age, and confirm the default definition."),
                P("Population shift: are the applicants different from the training population? New channels, sectors, or loan sizes."),
                P("World shift: did the link between features and default change? Interest rates, a sector downturn."),
                P("Pipeline: do live features match training features? Missing values, changed sources, units, or timing."),
                P("Model: was it flawed from the start? Leakage or overfitting that validation missed."),
                P("Process: overrides, a changed cut-off, or fraud in applications."),
            ], probe=(
                "Which of those would you check first, and why?",
                "Measurement first, because it takes an hour and decides whether there is a problem at all. Then I would cut observed against predicted default by segment. "
                "If the gap sits in one segment, that points to population or pipeline. If it is everywhere, it points to the economy or the model itself.",
            )),
            stage("A", "Choose the analyses", "What analyses would you run, with which data?", [
                P("Default curves by month of booking, against the same curves from the training period. This settles the measurement question."),
                P("Calibration by segment: predicted against observed default by channel, sector, loan size, and score band."),
                P("Stability of inputs: compare each feature's distribution in live applications with training, using a population stability index."),
                P("Missing-value rates per feature, live against training. A feature that is suddenly empty is a strong lead."),
                P("A replay: push training-era applications through the live pipeline and check that the scores match the original ones."),
                P("Overrides and approvals near the cut-off, and sector default trends from outside the bank."),
            ], probe=(
                "What is a population stability index, in one sentence?",
                "It is a single number for how far a variable's distribution has moved between two samples, computed by comparing the share of cases in each bin. "
                "By convention, below 0.1 is stable and above 0.25 is a large shift that needs a look.",
            )),
            stage("T", "Read the evidence", "Here is default by channel. What do you conclude?", [
                P("The gap is almost entirely in the partner channel: 11.0% observed against 3.1% predicted. The other two channels are close to prediction."),
                P("So the model is not broken everywhere. It is mis-scoring a population it never saw in training."),
                P("Ask the next question: what is different about partner applicants?",
                  "They are younger firms with no account history at the bank. The strongest features, such as 24 months of account turnover, are empty for them and were filled with average values."),
                P("That is two faults at once: a new population, and a pipeline that makes thin-file firms look average."),
                P("Consider adverse selection as well: a new channel can attract firms that other lenders turned down."),
                P("Confirm with the missing-value rates and with calibration inside the partner channel by score band."),
            ], exhibit=table("Loans booked since launch, by channel", ["Channel", "Loans", "Predicted default", "Observed default, annualised"],
                             [[c[0], n(c[1]), pct(c[2], 1), pct(c[3], 1)] for c in ch] + [["All channels", n(loans), pct(pred, 1), pct(obs, 1)]]),
               probe=(
                "The model has never seen these firms. Why did it not flag that it was unsure?",
                "Because nothing asked it to. A tree model gives a confident score for any input, and filling gaps with averages hides the fact that the data is missing. "
                "Production needs explicit checks: reject or refer applications whose key features are absent, and monitor how far inputs drift from training.",
            )),
            stage("E", "Size it", "How much is this costing, and what would a quick fix achieve?", [
                P(f"Excess defaults in the partner channel: {n(ch[2][1])} x ({pct(ch[2][3], 1)} - {pct(ch[2][2], 1)}) = {n(excess)} a year."),
                P(f"Loss per default: {sgd(exposure)} x {pct(lgd)} loss given default = {sgd(exposure * lgd)}."),
                P(f"Excess loss: {n(excess)} x {sgd(exposure * lgd)} = {mil(excess_loss)} a year."),
                P(f"Overlay: of {n(ch[2][1])} partner loans and {n(partner_defaults)} defaults, keep {n(kept_loans)} loans and {n(kept_defaults)} defaults."),
                P(f"Default rate after the overlay: {n(kept_defaults)} / {n(kept_loans)} = {pct(new_rate, 1)}. Better, and still above the 3% the bank priced for."),
                P("So the overlay contains the damage. It does not make the channel healthy. Pricing or a rebuilt model has to close the rest."),
            ], exhibit=table("Inputs", ["Item", "Value"], [
                ["Average exposure at default", sgd(exposure)],
                ["Loss given default", pct(lgd)],
                ["Proposed overlay for partner applications", "Require 12 months of bank statements and a tighter cut-off"],
                ["Effect of the overlay on history", "Would have declined 40% of partner loans, which carried 70% of partner defaults"],
            ]), calc={
                "prompt": "Work out the excess defaults and excess loss in the partner channel, and the partner default rate after the overlay.",
                "parts": [
                    part("Excess defaults a year in the partner channel", excess, "loans", "3,000 x (11.0% - 3.1%)", tol=0.03),
                    part("Excess loss, SGD million a year", excess_loss / 1e6, "SGD million", "237 x 150,000 x 0.60", d=1, tol=0.03),
                    part("Partner default rate after the overlay, %", new_rate * 100, "%", "(330 x 0.3) / (3,000 x 0.6)", d=1, tol=0.03),
                ],
            }),
            stage("F", "Fix it", "What do you recommend, now and later?", [
                P("This week: apply the overlay to the partner channel, cap its exposure, and refer thin-file applications to a credit officer."),
                P("Fix the pipeline: stop filling missing account history with averages. Carry 'missing' as its own signal."),
                P("Rebuild for thin-file firms with data that exists for them: statements shared through open banking, invoices and receivables from the accounting software, and tax filings."),
                P("Decide between one model with a channel feature and a separate model for thin-file firms. Test both on the same data."),
                P("Deal with selection: the bank only sees repayment for loans it approved. Use reject inference or a small set of test approvals to learn about the rest."),
                P("Recalibrate, so that a predicted 3% means 3% in each segment."),
            ], probe=(
                "Why not retrain the current model on the last nine months and move on?",
                "Three reasons. Loans that young have not had 12 months to default, so the labels are incomplete. The data only covers firms the faulty model approved. "
                "And the features that would describe partner applicants are still missing. A retrain without new data repeats the mistake.",
            )),
            stage("D", "Prevent a repeat", "How do you make sure this does not happen again?", [
                P("Validate the rebuild on later bookings, by channel, and check calibration as well as ranking."),
                P("Use early signals. A 12-month default takes a year to observe, so track 30-day arrears by booking month as a leading indicator."),
                P("Monitor inputs daily: drift indices, missing-value rates, and the share of applications from each channel."),
                P("Set triggers with owners: who is told, and what happens, when calibration or drift crosses a threshold."),
                P("Add a rule for change: a new channel or product goes through a model review before it launches, with a capped pilot."),
                P("Run the new model as a challenger on a small share of applications before it replaces the old one."),
            ], probe=(
                "The partner brings in a third of new loans. The head of sales wants no change. What do you say?",
                f"That the channel is losing about {mil(excess_loss, 0)} a year more than planned, so its growth is destroying value at today's terms. "
                "The aim is to keep the channel and lend well in it: use the partner's own data to score these firms properly, price for the risk, and grow again once the numbers hold.",
            )),
            stage("S", "Synthesis", "Sum up for the chief risk officer.", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"The model is sound for the customers it was trained on and wrong for a new channel. Loans from the accounting-software partner default at {pct(ch[2][3], 0)} "
                f"against a predicted 3%, which costs about {mil(excess_loss, 0)} a year. Three points. These firms have no account history, and the pipeline filled the gaps with averages, "
                f"so they looked safe. A tighter policy for the channel takes its default rate to about {pct(new_rate, 1)} this week. And a rebuild with open-banking and accounting data should "
                f"close the rest within a quarter. The risk is waiting 12 months to see whether the fix worked, so I would track 30-day arrears by booking month. "
                f"Next step: put the overlay live and start the monitoring."
            )),
        ],
        "traps": [
            "Proposing a retrain before finding the cause.",
            "Looking only at overall metrics, which hide a segment problem.",
            "Forgetting that young loans have not had time to default.",
            "Ignoring how missing values are handled in the live pipeline.",
        ],
    }


def terminal():
    moves, cranes, rate, prod_now, prod_new = 2_160, 3, 30, 0.60, 0.72
    h_now = moves / (cranes * rate * prod_now)
    h_new = moves / (cranes * rate * prod_new)
    berths, occ = 2, 0.80
    berth_hours = berths * 8_760 * occ
    calls_now, calls_new = berth_hours / h_now, berth_hours / h_new
    extra = calls_new - calls_now
    fee = 110
    revenue = round(extra) * moves * fee
    near(h_now, 40), near(h_new, 33.3333, 1e-4), near(berth_hours, 14_016), near(calls_now, 350.4), near(calls_new, 420.48)
    near(round(extra), 70), near(revenue, 16_632_000)

    return {
        "id": "terminal",
        "title": "The fifth crane",
        "client": "Eastpoint Terminal, a container terminal",
        "group": "Forecast and optimise",
        "kind": "Optimisation with rates and units",
        "tests": ["Units under pressure", "Time decomposition", "Decision variables and constraints", "Simulation", "Switchback tests"],
        "blurb": "Ships wait 14 hours for a berth. Before spending SGD 18 million on another crane, the COO asks what AI can do with the four she has.",
        "prompt": (
            "Eastpoint Terminal is a container terminal with two berths and four quay cranes. Ships wait at anchor for 14 hours on average before they get a berth. "
            "The operations team wants to buy a fifth crane for SGD 18 million. The COO asks whether AI could get more out of the existing equipment first. "
            "How would you assess that?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you ask?", [
                P("Ask what the COO is really after.", "Shorter turnaround for ships and more calls a year, before committing capital."),
                P("Ask how a ship is worked today.", "A typical ship needs 2,160 container moves and is worked by three cranes. Planners assign cranes, trucks, and yard space by experience."),
                P("Ask how the terminal earns money.", "About SGD 110 per container move."),
                P("Ask whether demand exists for more capacity.", "Shipping lines are queuing, and two have asked for extra weekly calls."),
                P("Ask what data exists.",
                  "The terminal operating system logs every move with a timestamp. Cranes log their state each second, yard trucks carry GPS, and ship arrival estimates come from the lines."),
                P("Ask about constraints.", "Safety rules, fixed shift patterns, and a workforce that is unionised."),
            ]),
            stage("E", "Do the numbers", "Before any AI: a crane makes 30 moves an hour while it is working, and cranes are working only 60% of the time a ship is at the berth. How long is a typical ship at the berth, and what is an improvement worth?", [
                P(f"Effective rate: {cranes} cranes x {rate} moves an hour x {pct(prod_now)} = {cranes * rate * prod_now:.0f} moves an hour."),
                P(f"Time at berth: {n(moves)} moves / {cranes * rate * prod_now:.0f} = {h_now:.0f} hours."),
                P(f"If working time rises to {pct(prod_new)}: {n(moves)} / {cranes * rate * prod_new:.1f} = {h_new:.1f} hours."),
                P(f"Berth hours a year: {berths} berths x 8,760 hours x {pct(occ)} occupancy = {n(berth_hours)}."),
                P(f"Calls a year: {n(berth_hours)} / {h_now:.0f} = {calls_now:.0f} today, {n(berth_hours)} / {h_new:.1f} = {calls_new:.0f} after. About {round(extra)} more."),
                P(f"Revenue: {round(extra)} calls x {n(moves)} moves x {sgd(fee)} = {mil(revenue)} a year, close to the price of the crane, with no capital."),
            ], calc={
                "prompt": "Work out the hours at berth today, the extra ship calls a year if cranes work 72% of the time (berths occupied 80% of the year), and the revenue from those calls at SGD 110 a move.",
                "parts": [
                    part("Hours at berth for a typical ship today", h_now, "hours", "2,160 / (3 x 30 x 0.60)"),
                    part("Extra calls a year at 72% working time", round(extra), "calls", "14,016 / 33.3 - 14,016 / 40", tol=0.03),
                    part("Revenue from the extra calls, SGD million a year", revenue / 1e6, "SGD million", "70 x 2,160 x 110", d=1, tol=0.03),
                ],
            }, probe=(
                "You assumed berths stay 80% occupied. What if the extra ships do not come?",
                "Then the gain shows up as shorter waits and not as revenue, which is still worth something in contract renewals. The COO said lines are queuing and two want more calls, "
                "so I would treat the revenue as likely and have sales confirm those two requests before counting it.",
            )),
            stage("R", "Reframe as a decision", "Cranes stand idle 40% of the time. How do you turn that into something AI can work on?", [
                P("First find where the idle time goes: waiting for a truck, waiting for yard space, breakdowns, shift changes."),
                P("Each cause maps to a decision someone makes many times a day.",
                  "Which truck serves which crane, where each container is stacked, which crane works which bay, which ship gets which berth."),
                P("These are optimisation problems. Each needs an objective, decision variables, and constraints."),
                P("Prediction feeds the optimiser: when a ship will arrive, how long a move will take, when a container will be collected."),
                P("Rank the levers by idle time addressed and by how easy they are to change."),
            ], exhibit=table("Crane time while a ship is at the berth", ["State", "Share of time"], [
                ["Working", "60%"], ["Waiting for a yard truck", "20%"], ["Waiting because the yard block is congested", "8%"],
                ["Breakdowns", "5%"], ["Shift changes and other", "7%"],
            ]), probe=(
                "Which lever would you pull first?",
                "Truck dispatch. Waiting for trucks is half of the idle time, the decision repeats every few seconds, the data already exists, and a change can be tried on one shift "
                "without moving any steel. Yard stacking is second, and breakdowns third.",
            )),
            stage("A", "Assess the data", "What data do you need for truck dispatch, and what might be wrong with it?", [
                P("Move events from the operating system: container, crane, truck, start and end times."),
                P("Crane state logs, to split idle time by cause. This builds the baseline and later proves the gain."),
                P("Truck GPS, for travel times between quay and yard blocks at different congestion levels."),
                P("Check timestamps. Events keyed in by hand are often rounded or entered in batches, which hides the waits you want to measure."),
                P("Check for GPS gaps under cranes and between stacks, and for clocks that disagree across systems."),
                P("Record the current dispatch rule, even if it is informal. It is the benchmark."),
            ]),
            stage("F", "First design", "How would you design the dispatch optimiser?", [
                P("Objective: minimise crane waiting time, with empty truck travel as a secondary cost."),
                P("Decisions: which truck takes which job next. Constraints: one container per truck, traffic rules, driver breaks, and jobs in the crane's sequence."),
                P("Start by pooling. Today each truck is tied to one crane. A shared pool that sends the nearest free truck is a strong, simple first step."),
                P("Then solve an assignment problem every 30 seconds over the next few minutes of jobs, and re-plan as things change."),
                P("Feed it predictions: travel time by route and hour, and time per move by container type."),
                P("Say why not reinforcement learning first: it needs a trusted simulator and long training, and planners cannot inspect what it learned. A solver is transparent."),
            ], probe=(
                "The optimiser sends a truck past an idle crane to serve one further away. The dispatcher overrides it. Who is right?",
                "Possibly the optimiser, if the further crane's job is on the critical path for the ship. But the dispatcher may know something the model lacks, such as a blocked lane. "
                "I would show the reason for each instruction, log overrides, and review them weekly.",
            )),
            stage("T", "Test it", "There is one terminal. You cannot run an A/B test on ships. How do you prove this works?", [
                P("Build a discrete-event simulation of quay, trucks, and yard, calibrated on the logs. Check that it reproduces last month's actual performance."),
                P("Compare dispatch rules in the simulation: current, pooled nearest-truck, and optimised."),
                P("Test live with a switchback: alternate the new and old dispatch by shift or by day, in a random order, for several weeks.",
                  "The same terminal acts as its own control, and random alternation averages out ship mix and weather."),
                P("Measure crane working share, moves per crane hour, truck empty distance, and ship turnaround."),
                P("Guard safety: near-miss reports, truck speeds, and congestion in the yard."),
                P("Leave a gap between switches, since the state of the yard carries over from one period to the next."),
            ], probe=(
                "How do you know the simulation can be trusted?",
                "By testing it against history before using it to predict. If it is fed last month's ships and the current dispatch rule, it should reproduce last month's crane "
                "productivity and turnaround within a few percent. If it cannot, it is not ready to compare options.",
            )),
            stage("D", "Deploy", "How do you bring this into a live terminal?", [
                P("Start as decision support: the system suggests, dispatchers decide. Move to automatic dispatch once overrides are rare and results hold."),
                P("Integrate with the operating system and the trucks' cab screens, with manual dispatch as the fallback at any time."),
                P("Involve dispatchers, drivers, and the union early. Pooling changes how drivers work and how their performance is measured."),
                P("Track the idle-time breakdown weekly. It shows the gain and points to the next lever."),
                P("Sequence the roadmap: dispatch in three months, yard stacking next, berth and crane planning after that."),
                P("Revisit the crane purchase with real data once the software gains are measured."),
            ]),
            stage("S", "Synthesis", "What is your advice on the fifth crane?", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"Hold the purchase for six months. The cranes work only {pct(prod_now)} of the time a ship is at the berth, and lifting that to {pct(prod_new)} cuts a typical call "
                f"from {h_now:.0f} to {h_new:.0f} hours. That makes room for about {round(extra)} more calls a year, worth roughly {mil(revenue, 0)}, without new steel. Three points. "
                f"Half of the idle time is cranes waiting for trucks, which better dispatch can address. Pooling trucks is a quick first step, with an optimiser to follow. "
                f"And a switchback test by shift will show the real gain within weeks. The main risk is adoption on the quay, so dispatchers and the union need to be in the design from the start. "
                f"Next step: build the idle-time baseline from the logs this month."
            )),
        ],
        "traps": [
            "Losing track of units: moves, hours, working share, calls.",
            "Proposing a model before finding where the idle time goes.",
            "Reaching for reinforcement learning when a solver would do.",
            "Forgetting that one terminal cannot be split into test and control.",
        ],
    }
