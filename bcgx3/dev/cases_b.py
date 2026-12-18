"""Cases 3 to 5: forecasting, maintenance, recommendations. Fictional clients and numbers."""
from common import P, stage, part, table, n, sgd, mil, pct, near


def fresh():
    price, cost = 4.00, 2.40
    under, over = price - cost, cost
    ratio = under / (under + over)
    writeoff, cut = 17_500_000, 0.30
    fresh_sales, sales_lift, margin = 180_000_000, 0.01, 0.40
    waste_saving = writeoff * cut
    sales_gain = fresh_sales * sales_lift * margin
    gross = waste_saving + sales_gain
    build, run = 1_200_000, 600_000
    payback = build / (gross - run) * 12
    near(ratio, 0.4), near(waste_saving, 5_250_000), near(sales_gain, 720_000), near(gross, 5_970_000)
    near(payback, 2.6816, 1e-3)

    return {
        "id": "fresh",
        "title": "Sold out by six",
        "client": "Sunup Mart, a convenience store chain",
        "group": "Forecast and optimise",
        "kind": "Probabilistic forecasting",
        "tests": ["Censored demand", "Quantile targets", "Backtesting", "Store-level trials", "Feedback loops"],
        "blurb": "14% of fresh food is thrown away, yet shelves are empty by evening in busy stores. Managers order by feel.",
        "prompt": (
            "Sunup Mart runs 900 convenience stores. Fresh food, such as sandwiches, rice balls, and salads, has a shelf life of one to two days. "
            "The chain throws away 14% of the fresh food it buys, and at the same time busy stores run out by early evening. Store managers "
            "place the next day's order every afternoon, mostly by feel. The COO asks whether AI can cut waste without losing sales. How would you approach it?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What would you ask me first?", [
                P("Ask for the target and the trade-off.", "Waste down from 14% to under 10% of fresh food bought, with fresh sales flat or growing."),
                P("Ask about scope and rhythm.", "About 120 fresh items in 900 stores. Orders close at 2 pm for delivery the next morning."),
                P("Ask how orders are placed today.", "In a tablet app. The default quantity is last week's order for the same weekday, and managers adjust it."),
                P("Ask what data exists.",
                  "Three years of sales by store, item, and hour, deliveries, write-offs, promotions, store attributes, and weather. Shelf stock during the day is not recorded."),
                P("Ask for the unit economics of a typical item.", f"It sells for {sgd(price, 2)} and costs {sgd(cost, 2)} delivered. Unsold items are written off with no salvage value."),
                P("Ask about constraints.", "Items ship in packs of six, the central kitchen needs orders by 2 pm, and managers can override any suggestion."),
            ]),
            stage("R", "Reframe as a decision", "What exactly is the model's job?", [
                P("The decision is the order quantity for each store, item, and day."),
                P("Predict the distribution of tomorrow's demand, not one number. The order is a chosen point on that distribution."),
                P("Pick that point from the costs: a lost sale costs the margin, an unsold item costs its purchase price.",
                  f"Service point = cost of under-ordering / (cost of under-ordering + cost of over-ordering) = {under:.2f} / ({under:.2f} + {over:.2f}) = {pct(ratio)}."),
                P("Notice what that implies: for this item, ordering slightly below typical demand is the profit-maximising choice."),
                P("Split the work in two: a forecast, and an ordering rule that turns the forecast into packs. Then the manager's override on top."),
            ], probe=(
                "Why forecast a distribution? The manager needs one number.",
                "The manager gets one number, and the distribution decides which one. Waste and lost sales cost different amounts, so the best order "
                "is not the average demand. For an item with a thin margin it sits below the median, and for a high-margin item it sits above.",
            )),
            stage("A", "Assess the data", "What problems do you expect in the data?", [
                P("Sales are not demand. When an item sells out at 5 pm, the evening demand is invisible.",
                  "Find sell-outs from hourly sales, then estimate the missing demand from the usual share of sales after that hour."),
                P("Most series are sparse. 900 stores x 120 items is 108,000 series, and many sell fewer than five units a day."),
                P("List the drivers: weekday, payday, public and school holidays, weather, local events, promotions, and new items that take sales from old ones."),
                P("Use only what is known at 2 pm on the order day. That means the weather forecast, not the weather that happened."),
                P("Check the write-off records. Waste entered late, or theft booked as waste, will distort the target."),
                P("Plan for new items and new stores, which have no history."),
            ], probe=(
                "Sales of the tuna sandwich are zero after 5 pm on most Tuesdays in many stores. Low evening demand?",
                "More likely a sell-out. I would check whether sales stop abruptly after a normal afternoon and whether the same stores sell in the evening "
                "on days with larger deliveries. If it is a sell-out, training on those sales teaches the model to under-order.",
            )),
            stage("F", "First model", "What would you build?", [
                P("Start with the benchmarks: last week's same-day sales, and the average of the last four same weekdays."),
                P("Build one model across all stores and items, gradient-boosted trees with lagged sales, calendar, weather forecast, promotion, store, and item features.",
                  "One global model shares information across sparse series and can score a new item from its attributes."),
                P("Train it for quantiles, or for counts with a Poisson or Tweedie objective, so that it gives the ordering point directly."),
                P("Turn the forecast into an order: the chosen quantile, rounded to packs of six, with a minimum display quantity."),
                P("Say why not 108,000 separate time-series models: they are fragile on sparse data and cannot handle new items."),
                P("Say why not deep learning first: it may match the result, with more build time and less transparency. Test it later on the same backtest."),
            ], probe=(
                "Why one model for everything and not one per store and item?",
                "Most store and item pairs have too little data to learn weekday, weather, and promotion effects alone. A single model learns those effects "
                "once across the whole chain and uses store and item features to adjust the level.",
            )),
            stage("T", "Test it", "How would you test it?", [
                P("Backtest with a rolling origin: for each of the last 26 weeks, train on the past and forecast the next day."),
                P("Use weighted absolute percentage error and bias, by segment. Avoid MAPE, which breaks on zero and small sales.",
                  "For quantiles, check coverage: demand should exceed the 40% point on about 60% of days."),
                P("Replay the ordering rule on history to estimate waste and lost sales. Say that this depends on the estimate of unseen demand."),
                P("Run a store trial: 100 stores get suggestions, 100 matched stores carry on as now, for eight weeks.",
                  "Randomise whole stores. Items within a store affect each other."),
                P("Measure waste, fresh sales, and availability at 6 pm, with manager override rate as a guardrail."),
            ], probe=(
                "Forecast error fell by 20%, yet waste did not move in the trial. What happened?",
                "The forecast is one link in a chain. I would check whether managers overrode the suggestions, whether pack sizes forced larger orders "
                "than the forecast, whether the error fell on big sellers and not on the items that drive waste, and whether the forecast is biased upward.",
            )),
            stage("E", "Economics", "The trial is done. What is this worth?", [
                P(f"Service point for the typical item: {under:.2f} / {price:.2f} = {pct(ratio)}."),
                P(f"Waste: {mil(writeoff)} written off a year x {pct(cut)} = {mil(waste_saving, 2)}."),
                P(f"Sales: {mil(fresh_sales, 0)} x {pct(sales_lift)} x {pct(margin)} margin = {mil(sales_gain, 2)}."),
                P(f"Total benefit: about {mil(gross)} a year."),
                P(f"Payback: {mil(build)} to build / ({mil(gross, 2)} - {mil(run)} to run) = {payback:.1f} months."),
                P("Sense check: the benefit is about a third of today's write-offs, which is plausible for a first version."),
            ], exhibit=table("Trial results and costs", ["Item", "Value"], [
                ["Fresh food written off last year", mil(writeoff)],
                ["Write-offs in trial stores against control stores", "30% lower"],
                ["Fresh sales in trial stores against control stores", "1% higher"],
                ["Fresh sales, whole chain", f"{mil(fresh_sales, 0)} a year"],
                ["Margin on fresh sales", pct(margin)],
                ["Cost to build and roll out", mil(build)],
                ["Cost to run", f"{mil(run)} a year"],
            ]), calc={
                "prompt": "Work out the service point for the typical item, the annual benefit, and the payback period.",
                "parts": [
                    part("Service point for the typical item, %", ratio * 100, "%", "1.60 / (1.60 + 2.40)"),
                    part("Total annual benefit, SGD million", gross / 1e6, "SGD million", "17.5 x 0.30 + 180 x 0.01 x 0.40", d=2),
                    part("Payback, months", payback, "months", "1.2 / (5.97 - 0.6) x 12", d=1, tol=0.05),
                ],
            }, probe=(
                "A 40% service point means the item sells out on six days in ten. Is that acceptable?",
                "On unit economics for this item, yes: an unsold sandwich costs more than a missed sale earns. I would raise the point for items that bring "
                "customers into the store, because a missed sale there loses the whole basket, and agree a minimum availability for those items with the category team.",
            )),
            stage("D", "Deploy", "How does it get used every day?", [
                P("Show the suggestion as the default order in the managers' tablet app before 2 pm, with a one-line reason."),
                P("Log every override, then report which overrides beat the suggestion. Use that to earn trust and to improve the model."),
                P("Monitor weekly: forecast error and bias by segment, waste, and evening availability. Retrain weekly."),
                P("Guard against the under-ordering spiral: order less, sell less, forecast less.",
                  "Keep estimating unseen demand, and deliberately over-stock a small sample of stores to measure true demand."),
                P("Handle holidays and new items with rules or manual factors until data builds up."),
                P("Roll out by region after the trial, with the operations lead as owner."),
            ], probe=(
                "Store managers override 40% of the suggestions. What do you do?",
                "Measure before judging. If overrides improve the outcome, the managers know something the model lacks, such as a local event, and I would add it. "
                "If overrides make it worse, I would show managers that evidence, simplify the screen, and ask for a reason on large changes.",
            )),
            stage("S", "Synthesis", "What is your recommendation to the COO?", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"Yes. A demand forecast with an economics-based ordering rule cut write-offs by {pct(cut)} in the trial and lifted fresh sales by {pct(sales_lift)}. "
                f"That is worth about {mil(gross)} a year and pays back the {mil(build)} build in under three months. Three points. The order should come from each "
                f"item's margin, which for a typical item means ordering slightly under expected demand. Sell-outs hide demand, so the model must correct for them. "
                f"And managers keep the final say, with overrides logged. The main risk is a spiral of under-ordering, which I would watch through evening availability. "
                f"Next step: roll out to one region next month."
            )),
        ],
        "traps": [
            "Treating sales as demand when the shelf was empty.",
            "Forecasting the average when the order should be a quantile.",
            "Using MAPE on items that sell two units a day.",
            "Randomising items instead of stores in the trial.",
        ],
    }


def trucks():
    trucks_n, per_truck = 120, 3
    failures = trucks_n * per_truck
    h_unplanned, h_planned, hour_cost, extra_repair = 36, 10, 4_000, 40_000
    prevent = (h_unplanned - h_planned) * hour_cost + extra_repair
    insp_h, insp_labour = 4, 2_000
    false_alarm = insp_h * hour_cost + insp_labour
    recall, precision = 0.60, 0.40
    caught = failures * recall
    false_n = caught * (1 - precision) / precision
    net = caught * prevent - false_n * false_alarm
    breakeven = false_alarm / (false_alarm + prevent)
    hours_now = failures * h_unplanned
    hours_saved = caught * (h_unplanned - h_planned) - false_n * insp_h
    near(failures, 360), near(prevent, 144_000), near(false_alarm, 18_000), near(caught, 216), near(false_n, 324)
    near(net, 25_272_000), near(breakeven, 1 / 9, 1e-6), near(hours_saved / hours_now, 1 / 3, 1e-6)

    return {
        "id": "trucks",
        "title": "Seven days' notice",
        "client": "Brindle Ridge Mining, an open-pit miner",
        "group": "Predict and act",
        "kind": "Rare-event prediction on sensor data",
        "tests": ["Label construction", "Few positives", "Event-based metrics", "Alert economics", "Labels that vanish"],
        "blurb": "Haul trucks fail without warning and each failure costs a day and a half of lost haulage. Can sensor data give a week's notice?",
        "prompt": (
            "Brindle Ridge Mining runs 120 haul trucks across three open-pit sites. Engines, transmissions, and hydraulics fail without warning about three times "
            "per truck per year, and each failure takes the truck out for a day and a half. Every truck streams sensor data. The head of maintenance asks "
            "whether you can predict failures early enough to plan the repair. How do you think about it?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you want to know?", [
                P("Ask for the target.", "Cut unplanned downtime of the haul fleet by 30% within 12 months."),
                P("Ask which failures matter.", "Engine, transmission, and hydraulics cause 80% of unplanned downtime. Tyres are out of scope."),
                P("Ask how much warning is useful.", "Planners need about seven days to order parts and book a workshop bay."),
                P("Ask what maintenance does today.", "Servicing every 500 engine hours, oil sampling every 250 hours, and manufacturer alarms that fire minutes before a failure."),
                P("Ask what data exists.",
                  "Four years of telemetry, about 200 sensor channels once a second while running, plus work orders, oil laboratory results, payload, and haul-cycle data."),
                P("Ask what a failure costs.", f"{sgd(hour_cost)} for each hour a truck is down. Unplanned repairs take {h_unplanned} hours and planned ones {h_planned}."),
            ]),
            stage("R", "Reframe as a decision", "What would the model predict, exactly?", [
                P("The decision: which trucks to pull in for inspection or planned repair next week."),
                P("The prediction: for each truck and component group, each day, the probability of a failure in the next 30 days.",
                  "An alert only counts if it comes at least seven days before the failure."),
                P("Choose a yes-or-no window over remaining useful life. The decision is binary and there are too few failures to learn a full life curve.",
                  "Parts replaced at service never reach failure, which hides the true life of the part."),
                P("Build one model per component group. Engines and hydraulics fail in different ways."),
                P("Tie the alert volume to what the workshop can inspect each week."),
            ], probe=(
                "Why not predict remaining useful life in hours?",
                "It sounds more precise than the data allows. Most parts are replaced before they fail, so there are few complete run-to-failure histories, "
                "and the planner's decision is whether to pull the truck in this week. A probability of failure within 30 days answers that directly.",
            )),
            stage("A", "Assess the data", "You have four years of one-second data. What is your view of the data?", [
                P("The sample size is the number of failures, not the number of rows: about 1,440 events in four years, roughly 500 per component group."),
                P("Labels come from work orders: separate unplanned from planned work, map free text to components, and fix dates entered days late.",
                  "Use the moment the truck stopped, from telemetry, as the failure time."),
                P("Aggregate sensors to daily features: averages, peaks, variability, trends over 7 and 30 days, and counts of limit breaches."),
                P("Normalise for operating conditions. Exhaust temperature means little without payload, road gradient, and outside temperature."),
                P("Expect gaps: sensor dropouts at remote sites, baselines that shift after a sensor is replaced, and several truck models in one fleet."),
                P("Watch for leakage: a planned work order opened before the event, or readings from the hours when the truck was already limping."),
            ], probe=(
                "That is billions of rows. Is that a lot of data?",
                "For storage, yes. For learning, the scarce resource is failures, and there are about 500 per component group. That calls for simple models, "
                "careful features, and validation by event rather than by row.",
            )),
            stage("F", "First model", "What would you build first?", [
                P("Start from what reliability engineers already trust: limits on a few indicators, such as iron in the oil, and time since the last overhaul."),
                P("Add a survival curve by component age as the statistical benchmark."),
                P("Then gradient-boosted trees on the daily truck and component table, with the label 'fails within 30 days'."),
                P("Add an anomaly score from a model of normal behaviour: predict each sensor from load and conditions, and track the gap.",
                  "This covers failure modes with too few labelled examples."),
                P("Say why not deep learning on raw signals: 500 events cannot support it, and engineers need signals they can inspect."),
                P("Output a ranked list with the risk, the signals behind it, and a suggested inspection."),
            ], probe=(
                "A vendor offers a deep learning model on the raw one-second signals. Your view?",
                "I would test it on the same event-based backtest as the simple model before paying for it. With about 500 failures per component group, "
                "a large network is likely to memorise trucks rather than learn degradation, and a result the engineers cannot inspect will not be acted on.",
            )),
            stage("T", "Test it", "How do you measure whether it works?", [
                P("Split by time: train on years one to three and test on year four. Keep all days of one failure episode on the same side."),
                P("Check that it generalises to trucks it has not seen, by holding out whole trucks."),
                P("Score by event: the share of failures alerted at least seven days ahead, false alerts per truck per month, and median warning time.",
                  "Row-level AUC flatters the model, because each failure contributes 30 positive rows."),
                P("Compare with the engineers' rules at the same number of alerts."),
                P("Replay history week by week: which trucks would have been on the list, and what happened next."),
                P("Run a live trial at one site and record what each inspection finds. That is fast ground truth."),
            ], probe=(
                "Row-level AUC is 0.95. Happy?",
                "Not yet. Days close to a failure are easy to flag and there are 30 of them per event, so the row metric rewards warnings that come too late. "
                "I would report how many failures got an alert at least seven days ahead and how many alerts were false.",
            )),
            stage("E", "Economics", "Here is the backtest. Is the model worth acting on?", [
                P(f"Value of turning an unplanned failure into a planned repair: ({h_unplanned} - {h_planned}) hours x {sgd(hour_cost)} + {sgd(extra_repair)} = {sgd(prevent)}."),
                P(f"Cost of a false alert: {insp_h} hours x {sgd(hour_cost)} + {sgd(insp_labour)} = {sgd(false_alarm)}."),
                P(f"Failures a year: {n(failures)}. Caught at {pct(recall)}: {n(caught)}. False alerts at {pct(precision)} precision: {n(false_n)}."),
                P(f"Net benefit: {n(caught)} x {sgd(prevent)} - {n(false_n)} x {sgd(false_alarm)} = {mil(net)} a year."),
                P(f"Break-even precision: {sgd(false_alarm)} / ({sgd(false_alarm)} + {sgd(prevent)}) = {pct(breakeven, 1)}. Even one true alert in nine pays."),
                P(f"Against the goal: net downtime falls by about a third, which meets the 30% target."),
            ], exhibit=table("Backtest on year four and unit costs", ["Item", "Value"], [
                ["Unplanned failures a year", n(failures)],
                ["Failures alerted at least seven days ahead", pct(recall)],
                ["Alerts that were followed by a failure", pct(precision)],
                ["Downtime, unplanned failure", f"{h_unplanned} hours"],
                ["Downtime, planned repair", f"{h_planned} hours"],
                ["Cost of downtime", f"{sgd(hour_cost)} an hour"],
                ["Extra repair cost when unplanned", sgd(extra_repair)],
                ["Inspection after an alert", f"{insp_h} hours of downtime plus {sgd(insp_labour)} labour"],
            ]), calc={
                "prompt": "Work out the value of one prevented failure, the annual net benefit, and the break-even precision.",
                "parts": [
                    part("Value of one prevented unplanned failure, SGD", prevent, "SGD", "(36 - 10) x 4,000 + 40,000"),
                    part("Net benefit, SGD million a year", net / 1e6, "SGD million", "216 x 144,000 - 324 x 18,000", d=1),
                    part("Break-even precision, %", breakeven * 100, "%", "18,000 / (18,000 + 144,000)", d=1, tol=0.05),
                ],
            }, probe=(
                "If one true alert in nine pays, why not alert on everything that looks slightly odd?",
                "Two limits. The workshop can only inspect so many trucks a week, and every inspection takes a truck off the road for four hours. "
                "And crews stop trusting a list that is usually wrong. I would set the alert volume to workshop capacity and rank by expected value.",
            )),
            stage("D", "Deploy", "How would you put this into the maintenance routine?", [
                P("Pilot at one site with 40 trucks for three months, starting with engines, where there is most data."),
                P("Send alerts into the maintenance planning system as inspection work orders, with the evidence attached."),
                P("Record the finding of every inspection: defect found or not. These become the labels.",
                  "Once alerts prevent failures, failures stop appearing in the data, and the model would otherwise starve."),
                P("Cap alerts at workshop capacity and review missed failures every month with the reliability engineers."),
                P("Monitor sensor health and drift after overhauls and when new truck models join the fleet."),
                P("Name the risks: alert fatigue, data gaps at remote sites, and rights to the manufacturer's data. Never suppress the manufacturer's safety alarms."),
            ], probe=(
                "Six months in, failures are down and so is the model's precision. Is the model getting worse?",
                "Probably not. When an alert leads to a repair, the failure never happens, so it is not recorded as a hit. Precision measured against failures falls "
                "as the programme succeeds. Measuring against inspection findings fixes that.",
            )),
            stage("S", "Synthesis", "Sum up for the head of maintenance.", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"Yes, the data can give a week's notice on most failures. In the backtest the model flagged {pct(recall)} of failures at least seven days ahead, "
                f"which is worth about {mil(net, 0)} a year and cuts unplanned downtime by a third. Three points. The alerts pay even when most are false, because "
                f"a prevented failure is worth {sgd(prevent)} and an inspection costs {sgd(false_alarm)}. Alert volume should match workshop capacity. "
                f"And every inspection result must be recorded, because that becomes the training data. The main risk is alert fatigue, which I would manage by ranking "
                f"alerts and reviewing misses monthly. Next step: a three-month pilot on engines at one site."
            )),
        ],
        "traps": [
            "Counting rows instead of failures when judging how much data there is.",
            "Reporting row-level AUC instead of failures caught with enough warning.",
            "Promising remaining useful life when most parts never run to failure.",
            "Forgetting that prevented failures disappear from the labels.",
        ],
    }


def recs():
    visitors, conv, aov, take = 1_200_000, 0.04, 120, 0.12
    lift = 0.05
    delta = conv * lift
    n_arm = 16 * conv * (1 - conv) / delta ** 2
    weekly_orders = visitors * conv
    extra_orders = weekly_orders * lift
    annual = extra_orders * aov * take * 52
    weeks_10 = n_arm / (visitors * 0.10)
    near(n_arm, 153_600), near(weekly_orders, 48_000), near(extra_orders, 2_400), near(annual, 1_797_120), near(weeks_10, 1.28)

    return {
        "id": "recs",
        "title": "Recommended for you",
        "client": "Hearthly, an online marketplace for the home",
        "group": "Predict and act",
        "kind": "Recommendation and online testing",
        "tests": ["Objective choice", "Two-stage design", "Cold start", "Offline against online", "A/B sizing"],
        "blurb": "The home page shows the same best-sellers to everyone. The product chief wants personal recommendations that lift orders.",
        "prompt": (
            "Hearthly is an online marketplace for furniture and homeware, with 400,000 products from 6,000 sellers and 1.2 million visitors a week. "
            "The home page has a row of 12 recommended items, and today it shows the same best-sellers to everyone. The chief product officer wants "
            "to personalise it to lift orders. How would you design it, and how would you prove that it works?"
        ),
        "stages": [
            stage("C", "Clarify the goal", "What do you need to know before designing anything?", [
                P("Ask what the business wants to maximise.", "Orders per visitor, without more returns. Commission is what reaches the P&L."),
                P("Ask where recommendations appear.", "The home page row first. Product pages and email come later."),
                P("Ask how the current row performs.", "8% of home page visitors click it."),
                P("Ask who the visitors are.", "55% are logged in. 30% are on their first visit."),
                P("Ask what data exists.",
                  "Two years of views, searches, cart adds, orders, and returns, plus a catalogue with titles, images, attributes, price, and seller. Impression logs go back six months."),
                P("Ask about constraints.", "The page must render in 300 milliseconds, and sponsored listings keep their slots."),
            ]),
            stage("R", "Reframe as a decision", "How do you frame it?", [
                P("The decision: which 12 items to show, in which order, for each visitor at page load."),
                P("The score: the probability that this visitor buys this item, weighted by commission and by the chance it is not returned."),
                P("Use two stages: pick a few hundred candidates from 400,000 products, then rank them. Apply business rules last."),
                P("Split the problem into three populations: known visitors, new or logged-out visitors, and new products."),
                P("Define success as an online result: orders per visitor in an A/B test, with returns, latency, and seller concentration as guardrails."),
            ], probe=(
                "Why not optimise click-through rate? It is easy to measure.",
                "Because clicks are not the goal. A model trained for clicks learns to show eye-catching items that people open and do not buy. "
                "I would train on purchases and cart adds and judge the system on orders per visitor.",
            )),
            stage("A", "Assess the data", "What about the data should we worry about?", [
                P("Feedback is implicit. A view, a cart add, and an order signal different strengths, and there are no explicit dislikes."),
                P("Impressions matter: without knowing what was shown and ignored, the model cannot tell disinterest from never seen."),
                P("Clicks are biased by position. The first slot gets clicked more whatever is in it, so log the position and correct for it."),
                P("The logs reflect the old row. A model trained on them will favour what the old row already showed, so reserve some traffic for exploration."),
                P("Purchases are rare per person. Furniture is bought seldom, so category interest and the current session carry most of the signal."),
                P("Use content: titles, images, and attributes give new products a starting point. Filter out items that are out of stock or cannot ship to the visitor."),
            ], probe=(
                "You only have six months of impression logs. Does that matter?",
                "It limits the ranker, not the whole system. Candidate generation can learn from two years of views and orders. The ranker needs examples of items "
                "shown and not chosen, and six months is enough to start. I would begin logging impressions and positions properly from day one.",
            )),
            stage("F", "First model", "What is your first version?", [
                P("Ship a simple baseline within weeks: recently viewed items plus items often viewed or bought together with them."),
                P("Candidates: item-to-item collaborative filtering or matrix factorisation, plus content similarity for new products, plus what is trending."),
                P("Ranker: gradient-boosted trees on visitor, item, and context features, trained on purchases and cart adds."),
                P("Cold start: for a new visitor use the session, the search query, and what is popular nearby. For a new product use content similarity and one or two exploration slots."),
                P("Rules after ranking: variety across categories and sellers, nothing already bought, and the sponsored slots."),
                P("Serve it fast: compute candidates nightly, rank in real time with session features, and fall back to best-sellers if the ranker is slow."),
            ], probe=(
                "How do you recommend to someone on their first visit?",
                "With whatever the session gives: the page they landed on, the search they typed, their location and device, and what similar sessions went on to buy. "
                "After two or three clicks the session itself is a strong signal. Until then, popular items in the relevant category are a fair start.",
            )),
            stage("T", "Test it", "How will you prove it works?", [
                P("Offline first: train on data up to a date and test on the following week, with recall at k for candidates and NDCG for ranking."),
                P("Treat offline results as a filter, not as proof. The logs only cover what the old system chose to show."),
                P("Decide with an A/B test. Randomise by visitor, not by session, so that one person has one experience."),
                P("Primary metric: orders per visitor. Guardrails: return rate, page latency, sponsored revenue, and seller concentration."),
                P("Run for at least two full weeks to cover the weekly cycle and let novelty wear off. Fix the metric and the duration in advance."),
                P("Remember that returns arrive up to 30 days later, so the returns guardrail needs a longer read."),
            ], probe=(
                "Offline NDCG improved by 15% and the A/B test is flat. Why?",
                "Offline scores measure how well the model predicts the old system's logs. The new model may be better at predicting purchases that would have happened anyway, "
                "it may be showing items people would have found through search, or latency may have cost conversions. I would check incremental orders by segment and the page speed in each arm.",
            )),
            stage("E", "Economics", "Let us size the test and the prize.", [
                P(f"A 5% relative lift moves weekly conversion from {pct(conv, 1)} to {pct(conv * 1.05, 1)}, a difference of {delta * 100:.1f} percentage points."),
                P(f"Sample per arm: 16 x p x (1 - p) / difference squared = 16 x 0.04 x 0.96 / 0.002 squared = {n(n_arm)} visitors.",
                  "The factor 16 is the rule of thumb for 80% power at 5% significance."),
                P(f"With 10% of traffic in the test arm, that takes {weeks_10:.2f} weeks, so plan for two full weeks."),
                P(f"Prize: {n(weekly_orders)} orders a week x 5% = {n(extra_orders)} more orders x {sgd(aov)} x {pct(take)} x 52 = {mil(annual)} a year in commission."),
                P("Say what is missing: the cost of returns, and the cost of the team and infrastructure."),
            ], exhibit=table("Home page economics", ["Item", "Value"], [
                ["Visitors a week", n(visitors)],
                ["Visitors who order within the week", pct(conv, 1)],
                ["Average order value", sgd(aov)],
                ["Commission on an order", pct(take)],
                ["Lift the product chief hopes for", "5% more orders per visitor"],
            ]), calc={
                "prompt": "Work out the sample size for each arm, how long the test takes with 10% of visitors in the test arm, and the annual commission from a 5% lift.",
                "parts": [
                    part("Visitors needed in each arm", n_arm, "visitors", "16 x 0.04 x 0.96 / 0.002^2", tol=0.05),
                    part("Weeks to fill a 10% test arm", weeks_10, "weeks", "153,600 / 120,000", d=2, tol=0.05),
                    part("Extra commission, SGD million a year", annual / 1e6, "SGD million", "2,400 x 120 x 0.12 x 52", d=1, tol=0.03),
                ],
            }, probe=(
                "After three days the test shows +5%. Can we ship?",
                "Not yet. Three days does not cover a weekly cycle, new features often get a novelty bump that fades, and stopping when the number looks good inflates false positives. "
                "I would hold to the two weeks agreed in advance and check that returns have not risen.",
            )),
            stage("D", "Deploy", "How do you run this in production?", [
                P("Phase it: the simple baseline into an A/B test in three weeks, the two-stage model by week ten, then product pages and email."),
                P("Design for failure: if the ranking service is slow or down, the page shows cached best-sellers. Set a latency target and alert on it."),
                P("Monitor orders per visitor by segment, the share of the catalogue that gets shown, data freshness, and pipeline health."),
                P("Retrain often, daily or weekly, because the catalogue and tastes move."),
                P("Protect the marketplace: keep an exploration budget so that new sellers and products get exposure."),
                P("Respect consent for personalisation and explain suggestions in plain words, such as 'because you viewed'."),
            ], probe=(
                "How do you keep the page up when the model service is down?",
                "The page never waits for the model. It requests recommendations with a short timeout and falls back to a cached list of best-sellers. "
                "Candidates are precomputed, the ranker runs on several instances, and an alert fires when the fallback rate rises.",
            )),
            stage("S", "Synthesis", "What would you tell the chief product officer?", [
                P("Lead with the answer and one number."),
                P("Give three supporting points at most."),
                P("Name the main risk and how you would watch it."),
                P("End with the next step."),
            ], model=(
                f"Personalise the row in two steps and let an A/B test decide. A 5% lift in orders per visitor is worth about {mil(annual)} a year in commission, "
                f"and a test of {n(n_arm)} visitors per arm can detect it in two weeks. First, launch a simple 'viewed together' version in three weeks to set a benchmark. "
                f"Second, build the two-stage system with separate handling for new visitors and new products. Third, judge it on orders per visitor with returns as a guardrail, "
                f"not on clicks. The main risk is optimising for attention instead of purchases. Next step: turn on impression logging this week."
            )),
        ],
        "traps": [
            "Optimising clicks when the business wants orders.",
            "Trusting offline metrics computed on logs the old system produced.",
            "Randomising by session, so one visitor sees both versions.",
            "Stopping the test early because the number looks good.",
        ],
    }
