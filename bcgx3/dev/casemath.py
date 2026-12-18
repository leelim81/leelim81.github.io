"""Case arithmetic drills. Each drill has several versions with different numbers. Answers are computed here."""
from common import n, sgd, pct


def item(kind, prompt, answer, unit, steps, d=0, tol=0.02):
    return {"kind": kind, "prompt": prompt, "answer": round(answer, 6), "unit": unit, "steps": steps, "d": d, "tol": tol}


def build():
    out = []

    # 1. Break-even list quality for an outbound campaign
    for cost, value, save in [(20, 800, 0.25), (15, 600, 0.20), (30, 1_200, 0.10)]:
        p = cost / (save * value)
        out.append(item("Break-even targeting",
                        f"A retention call costs {sgd(cost)} all in. A saved customer is worth {sgd(value)}. Calls save {pct(save)} of the customers who were going to leave. "
                        "What share of the call list must be leavers for the calls to break even? Answer in %.",
                        p * 100, "%",
                        [f"Value of calling a leaver: {pct(save)} x {sgd(value)} = {sgd(save * value)}.",
                         f"Break-even share: {sgd(cost)} / {sgd(save * value)} = {pct(p, 1)}."], d=1))

    # 2. Break-even precision for alerts
    for false_cost, hit_value in [(2_000, 18_000), (500, 9_500), (12_000, 108_000)]:
        p = false_cost / (false_cost + hit_value)
        out.append(item("Break-even precision",
                        f"A false alert costs {sgd(false_cost)}. A correct alert is worth {sgd(hit_value)} net. What precision makes alerts break even? Answer in %.",
                        p * 100, "%",
                        ["Break-even: p x value of a hit = (1 - p) x cost of a false alert.",
                         f"p = {n(false_cost)} / ({n(false_cost)} + {n(hit_value)}) = {pct(p, 1)}."], d=1))

    # 3. Total cost of an option
    for frauds, caught, flags, loss, review in [(10_000, 6_000, 100_000, 500, 2), (4_000, 3_000, 50_000, 1_000, 4), (20_000, 9_000, 300_000, 250, 1)]:
        cost = (frauds - caught) * loss + flags * review
        out.append(item("Cost of an operating point",
                        f"Each month there are {n(frauds)} fraud cases. A model flags {n(flags)} transactions and catches {n(caught)} of the fraud. "
                        f"A missed fraud costs {sgd(loss)} and a review costs {sgd(review)}. What is the total monthly cost? Answer in SGD million.",
                        cost / 1e6, "SGD million",
                        [f"Missed fraud: ({n(frauds)} - {n(caught)}) x {sgd(loss)} = {sgd((frauds - caught) * loss)}.",
                         f"Reviews: {n(flags)} x {sgd(review)} = {sgd(flags * review)}.",
                         f"Total: {sgd(cost)}."], d=2))

    # 4. Payback
    for build_cost, benefit, run in [(1_500_000, 2_400_000, 600_000), (800_000, 1_000_000, 200_000), (3_000_000, 5_500_000, 1_000_000)]:
        months = build_cost / (benefit - run) * 12
        out.append(item("Payback",
                        f"A solution costs {sgd(build_cost)} to build and {sgd(run)} a year to run. It brings a benefit of {sgd(benefit)} a year. What is the payback period in months?",
                        months, "months",
                        [f"Net benefit: {sgd(benefit)} - {sgd(run)} = {sgd(benefit - run)} a year.",
                         f"Payback: {sgd(build_cost)} / {sgd(benefit - run)} x 12 = {months:.1f} months."], d=1, tol=0.04))

    # 5. Value of a churn reduction
    for cust, churn, cut, margin in [(2_000_000, 0.15, 0.10, 400), (500_000, 0.24, 0.05, 900), (800_000, 0.20, 0.08, 250)]:
        v = cust * churn * cut * margin
        out.append(item("Value of fewer leavers",
                        f"A company has {n(cust)} customers. {pct(churn)} leave each year. A programme cuts the number of leavers by {pct(cut)}. "
                        f"Each retained customer is worth {sgd(margin)} a year. What is the annual value? Answer in SGD million.",
                        v / 1e6, "SGD million",
                        [f"Leavers a year: {n(cust)} x {pct(churn)} = {n(cust * churn)}.",
                         f"Retained: {n(cust * churn)} x {pct(cut)} = {n(cust * churn * cut)}.",
                         f"Value: {n(cust * churn * cut)} x {sgd(margin)} = {sgd(v)}."], d=1, tol=0.03))

    # 6. Lift
    for base, share in [(0.04, 0.35), (0.02, 0.50), (0.10, 0.28)]:
        lift = share / 0.10
        rate = base * lift
        out.append(item("Lift in the top decile",
                        f"{pct(base)} of customers respond. The top 10% of model scores contain {pct(share)} of all responders. What is the response rate inside the top 10%? Answer in %.",
                        rate * 100, "%",
                        [f"Lift: {pct(share)} of responders in 10% of customers = {lift:.1f} times the average.",
                         f"Rate in the top 10%: {pct(base)} x {lift:.1f} = {pct(rate, 1)}."], d=1))

    # 7. Sample size
    for p, rel in [(0.05, 0.10), (0.20, 0.05), (0.02, 0.10)]:
        delta = p * rel
        size = 16 * p * (1 - p) / delta ** 2
        out.append(item("Sample size",
                        f"The conversion rate is {pct(p)}. You want to detect a {pct(rel)} relative lift with 80% power at 5% significance. About how many users does each group need?",
                        size, "users",
                        [f"Difference to detect: {pct(p)} x {pct(rel)} = {delta * 100:.1f} percentage points.",
                         f"Rule of thumb: 16 x p x (1 - p) / difference squared = 16 x {p} x {1 - p:.2f} / {delta:g} squared.",
                         f"About {n(round(size, -2))} per group."], tol=0.06))

    # 8. Difference in differences
    for t0, t1, c0, c1 in [(200, 230, 180, 189), (1_000, 950, 1_000, 1_040), (500, 560, 400, 420)]:
        eff = (t1 / t0 - 1) - (c1 / c0 - 1)
        out.append(item("Difference in differences",
                        f"Stores with the new layout went from {n(t0)} to {n(t1)} sales a week. Comparison stores went from {n(c0)} to {n(c1)}. "
                        "What is the effect of the layout, in percentage points of growth?",
                        eff * 100, "points",
                        [f"Treated change: {n(t1)} / {n(t0)} - 1 = {(t1 / t0 - 1) * 100:+.1f}%.",
                         f"Comparison change: {n(c1)} / {n(c0)} - 1 = {(c1 / c0 - 1) * 100:+.1f}%.",
                         f"Effect: {(t1 / t0 - 1) * 100:+.1f} - ({(c1 / c0 - 1) * 100:+.1f}) = {eff * 100:+.1f} points."], d=1, tol=0.04))

    # 9. Forecast error
    for actual, fc in [((100, 50, 30, 20), (90, 60, 35, 25)), ((200, 80, 20), (220, 60, 26)), ((40, 40, 10, 10), (30, 44, 14, 16))]:
        abs_err = sum(abs(a - f) for a, f in zip(actual, fc))
        wape = abs_err / sum(actual)
        bias = (sum(fc) - sum(actual)) / sum(actual)
        rows = ", ".join(f"{a} against {f}" for a, f in zip(actual, fc))
        out.append(item("Forecast error",
                        f"Actual sales against forecast for {len(actual)} items: {rows}. What is the weighted absolute percentage error? Answer in %.",
                        wape * 100, "%",
                        [f"Absolute errors: {' + '.join(str(abs(a - f)) for a, f in zip(actual, fc))} = {abs_err}.",
                         f"Total actual: {sum(actual)}.",
                         f"Error: {abs_err} / {sum(actual)} = {pct(wape, 1)}. Bias is {bias * 100:+.1f}%: the forecast is {'too high' if bias > 0 else 'too low' if bias < 0 else 'unbiased'} overall."],
                        d=1, tol=0.03))

    # 10. Monthly to annual churn
    for m in [0.02, 0.03, 0.015]:
        annual = 1 - (1 - m) ** 12
        out.append(item("Monthly to annual",
                        f"Monthly churn is {pct(m, 1)}. What share of today's customers will have left after 12 months? Answer in %.",
                        annual * 100, "%",
                        [f"Share that stays each month: {1 - m:.3f}.",
                         f"After 12 months: {1 - m:.3f} to the power of 12 = {(1 - m) ** 12:.3f}.",
                         f"Left: {pct(annual, 1)}. It is a little under 12 x {pct(m, 1)} = {pct(12 * m)}, because the base shrinks."], d=1, tol=0.05))

    # 11. Token cost
    for q, tin, tout, pin, pout in [(2_000_000, 3_000, 500, 3, 15), (500_000, 8_000, 1_000, 2, 10), (10_000_000, 1_500, 200, 1, 5)]:
        cost = q * tin / 1e6 * pin + q * tout / 1e6 * pout
        out.append(item("Model usage cost",
                        f"An assistant answers {n(q)} queries a month. Each uses {n(tin)} input tokens and {n(tout)} output tokens. "
                        f"Assume {sgd(pin)} per million input tokens and {sgd(pout)} per million output tokens. What is the monthly cost in SGD?",
                        cost, "SGD",
                        [f"Input: {n(q * tin / 1e6)} million tokens x {sgd(pin)} = {sgd(q * tin / 1e6 * pin)}.",
                         f"Output: {n(q * tout / 1e6)} million tokens x {sgd(pout)} = {sgd(q * tout / 1e6 * pout)}.",
                         f"Total: {sgd(cost)} a month."]))

    # 12. Base rates
    for prev, recall, fpr in [(0.001, 0.90, 0.01), (0.01, 0.80, 0.05), (0.005, 0.95, 0.02)]:
        tp, fp = prev * recall, (1 - prev) * fpr
        prec = tp / (tp + fp)
        out.append(item("Base rates",
                        f"{pct(prev, 1)} of transactions are fraud. A model catches {pct(recall)} of fraud and flags {pct(fpr)} of legitimate transactions. "
                        "What share of flagged transactions are fraud? Answer in %.",
                        prec * 100, "%",
                        [f"Per 100,000 transactions: {n(prev * 1e5)} fraud, of which {n(tp * 1e5)} are flagged.",
                         f"Legitimate: {n((1 - prev) * 1e5)}, of which {n(fp * 1e5)} are flagged.",
                         f"Precision: {n(tp * 1e5)} / ({n(tp * 1e5)} + {n(fp * 1e5)}) = {pct(prec, 1)}."], d=1, tol=0.04))

    # 13. Rates and units
    for calls, aht, hours, occ in [(12_000, 6, 8, 0.75), (30_000, 4, 7.5, 0.80), (5_000, 9, 8, 0.625)]:
        agents = calls * aht / 60 / (hours * occ)
        out.append(item("Rates and units",
                        f"A contact centre takes {n(calls)} calls a day. A call takes {aht} minutes. An agent works {hours:g} hours a day and is on calls {pct(occ, 1 if occ * 1000 % 10 else 0)} of that time. "
                        "How many agents are needed each day?",
                        agents, "agents",
                        [f"Workload: {n(calls)} x {aht} minutes = {n(calls * aht)} minutes = {n(calls * aht / 60)} hours.",
                         f"One agent handles {hours:g} x {occ:g} = {hours * occ:g} hours of calls a day.",
                         f"Agents: {n(calls * aht / 60)} / {hours * occ:g} = {n(agents)}."], tol=0.02))

    # 14. Service point
    for price, cost, salvage in [(10, 6, 0), (5, 2, 0), (20, 12, 4)]:
        under, over = price - cost, cost - salvage
        r = under / (under + over)
        out.append(item("Service point",
                        f"An item sells for {sgd(price)} and costs {sgd(cost)}. Unsold items are worth {sgd(salvage)}. "
                        "Which point of the demand distribution should the order cover? Answer in %.",
                        r * 100, "%",
                        [f"Cost of being one short: {sgd(price)} - {sgd(cost)} = {sgd(under)}.",
                         f"Cost of one left over: {sgd(cost)} - {sgd(salvage)} = {sgd(over)}.",
                         f"Service point: {under} / ({under} + {over}) = {pct(r, 1)}."], d=1, tol=0.03))

    # 15. Compound accuracy
    for acc, k in [(0.98, 10), (0.95, 5), (0.99, 20)]:
        allright = acc ** k
        out.append(item("Compound accuracy",
                        f"A model extracts {k} fields from a document and gets each one right {pct(acc)} of the time, independently. "
                        "What share of documents have every field right? Answer in %.",
                        allright * 100, "%",
                        [f"All {k} right: {acc} to the power of {k} = {allright:.3f}.",
                         f"About {pct(allright)} of documents. Field accuracy overstates document accuracy."], d=0, tol=0.03))

    # 16. Precision and recall from counts
    for tp, fp, fn in [(80, 120, 20), (450, 50, 150), (30, 270, 10)]:
        prec, rec = tp / (tp + fp), tp / (tp + fn)
        out.append(item("Precision and recall",
                        f"A model raised {tp + fp} alerts. {tp} were real. It missed {fn} real cases. What is the recall? Answer in %.",
                        rec * 100, "%",
                        [f"Recall: real cases caught / all real cases = {tp} / ({tp} + {fn}) = {pct(rec, 1)}.",
                         f"Precision, for contrast: {tp} / {tp + fp} = {pct(prec, 1)}."], d=1, tol=0.02))

    for i, it in enumerate(out, 1):
        it["id"] = f"n{i:02d}"
    return out
