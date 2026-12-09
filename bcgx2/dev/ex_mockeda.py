"""The first question of mocks 1 and 2: a short analysis of the raw files, saved as a two-column table.

Mock 3 has its own (ex_mock3.py). These two use the same raw files as each mock's collection question, the way the
four questions of the real test share one story.
"""
import csv
import io
import json

import ex_mock1
import ex_mock2
from common import file_list
from tabletask import table_task

SPEC_END = "<p>Round every value to 2 decimals. A percentage is a number from 0 to 100, with no percent sign. The rows can be in any order.</p>"


def rows_table(rows):
    body = "".join(f"<tr><td><code>{n}</code></td><td>{m}</td></tr>" for n, m in rows)
    return f'<table class="schema"><thead><tr><th>insight_type</th><th>value</th></tr></thead><tbody>{body}</tbody></table>'


def save(names):
    return (f"out = pd.DataFrame({{'insight_type': {names!r}, 'value': values}})\n"
            "out['value'] = out['value'].round(2)\nout.to_csv('analysis_results.csv', index=False)\n")


def long_table(names, values):
    import pandas as pd
    return pd.DataFrame({"insight_type": names, "value": [round(float(v), 2) for v in values]})


# ================================================================ mock 1: telecom
TEL = ex_mock1.make_collect()
TEL_NAMES = ["churn_rate", "avg_monthly_fee", "highest_region_churn", "unresolved_ticket_share", "june_avg_minutes"]


def oracle_tel(texts):
    """Plain Python, no pandas."""
    rd = lambda name: list(csv.DictReader(io.StringIO(texts[name])))
    customers, plans, usage, churn = rd("customers.csv"), rd("plans.csv"), rd("usage.csv"), rd("churn.csv")
    tickets = [json.loads(line) for line in texts["tickets.jsonl"].splitlines() if line.strip()]
    fee = {p["plan_id"]: float(p["monthly_fee"]) for p in plans}
    left = {c["customer_id"]: int(c["churned"]) for c in churn}
    by_region = {}
    for c in customers:
        by_region.setdefault(c["region"], []).append(left[c["customer_id"]])
    june = [float(u["call_minutes"]) for u in usage if u["month"] == "2024-06"]
    values = [100 * sum(left.values()) / len(left),
              sum(fee[c["plan_id"]] for c in customers) / len(customers),
              max(100 * sum(v) / len(v) for v in by_region.values()),
              100 * sum(not t["resolved"] for t in tickets) / len(tickets),
              sum(june) / len(june)]
    return long_table(TEL_NAMES, values)


TEL_HEAD = ("import pandas as pd\n\ncustomers = pd.read_csv('customers.csv')\nplans = pd.read_csv('plans.csv')\n"
            "usage = pd.read_csv('usage.csv')\nchurn = pd.read_csv('churn.csv')\ntickets = pd.read_json('tickets.jsonl', lines=True)\n"
            "c = customers.merge(plans, on='plan_id', how='left').merge(churn, on='customer_id', how='left')\n")
TEL_OK = ["c['churned'].mean() * 100", "c['monthly_fee'].mean()", "c.groupby('region')['churned'].mean().max() * 100",
          "(~tickets['resolved']).mean() * 100", "usage.loc[usage['month'] == '2024-06', 'call_minutes'].mean()"]


def tel_variant(i, wrong):
    vals = list(TEL_OK)
    vals[i] = wrong
    return TEL_HEAD + "values = [" + ", ".join(vals) + "]\n" + save(TEL_NAMES)


M1_ANALYZE = table_task(
    id="m1-analyze", module=1, title="Summarize the customer data", story="Telecom", minutes=15,
    inputs=TEL, output="analysis_results.csv", columns=["insight_type", "value"], key="insight_type",
    decimals={"value": 2}, what="insight", fewer="Each of the five insights needs its own row.",
    more="Write each insight once, with the names spelled as in the task.",
    values_hint="Read the definition of each insight again: which file and which rows it counts, and whether it is a percentage.",
    desc=f"""<p>A mobile operator wants to understand churn before it builds a model. You have its raw files, with data up to 30 June 2024. Start with a short analysis.</p>
    <h3>Files</h3>
    {file_list(("customers.csv", ["customer_id", "signup_date", "region", "plan_id"]),
               ("plans.csv", ["plan_id", "plan_name", "monthly_fee", "data_gb"]),
               ("usage.csv", ["customer_id", "month", "data_used_gb", "call_minutes"], "One row per customer and month, with <code>month</code> as YYYY-MM. Some months are missing."),
               ("tickets.jsonl", ["ticket_id", "customer_id", "opened_at", "category", "resolved"], "Support tickets, one JSON object per line. <code>resolved</code> is true or false."),
               ("churn.csv", ["customer_id", "churned"], "<code>churned</code> is 1 for a customer who left, otherwise 0."))}
    <h3>Your task</h3>
    <p>Save <code>analysis_results.csv</code> in the task folder. It has two columns, <code>insight_type</code> and <code>value</code>, and one row for each of these insights:</p>
    {rows_table([("churn_rate", "The percentage of customers who churned"),
                 ("avg_monthly_fee", "The mean monthly fee over the customers, each customer counted once"),
                 ("highest_region_churn", "The churn rate of the region where it is highest, as a percentage"),
                 ("unresolved_ticket_share", "The percentage of tickets that are not resolved"),
                 ("june_avg_minutes", "The mean <code>call_minutes</code> over the usage rows for June 2024")])}
    {SPEC_END}""",
    solution=TEL_HEAD + """
# one row per customer, with the plan's fee and the churn flag
results = {
    'churn_rate': c['churned'].mean() * 100,
    'avg_monthly_fee': c['monthly_fee'].mean(),
    'highest_region_churn': c.groupby('region')['churned'].mean().max() * 100,
    'unresolved_ticket_share': (~tickets['resolved']).mean() * 100,
    'june_avg_minutes': usage.loc[usage['month'] == '2024-06', 'call_minutes'].mean(),
}
out = pd.DataFrame({'insight_type': list(results), 'value': list(results.values())})
out['value'] = out['value'].round(2)
out.to_csv('analysis_results.csv', index=False)
""",
    oracle=oracle_tel, oracle_texts=True,
    hints=["Join customers to plans on plan_id and to churn on customer_id, so that one frame has a row per customer. pd.read_json('tickets.jsonl', lines=True) reads the tickets.",
           "A percentage of rows is the mean of a 0-or-1 or true-or-false column, times 100. groupby('region')['churned'].mean() gives each region's churn rate.",
           "Collect the five numbers in a dict, build a two-column frame, round value to 2 decimals, and save with index=False."],
    wrong=[("plan_mean", tel_variant(1, "plans['monthly_fee'].mean()")),
           ("fraction", tel_variant(0, "c['churned'].mean()")),
           ("overall_churn", tel_variant(2, "c['churned'].mean() * 100")),
           ("resolved_share", tel_variant(3, "tickets['resolved'].mean() * 100")),
           ("all_months", tel_variant(4, "usage['call_minutes'].mean()"))],
)

# ================================================================ mock 2: loans
LOANS = ex_mock2.make_collect()
LOAN_NAMES = ["avg_amount", "avg_interest_rate", "grade_d_share", "busiest_city_loans", "late_share"]


def oracle_loans(texts):
    rd = lambda name, sep=",": list(csv.DictReader(io.StringIO(texts[name]), delimiter=sep))
    loans, apps, branches, pays = rd("loans.csv"), rd("applicants.csv"), rd("branches.csv", ";"), rd("payments.csv")
    grade = {a["applicant_id"]: a["grade"] for a in apps}
    city = {b["branch_id"]: b["city"] for b in branches}
    per_city = {}
    for ln in loans:
        per_city[city[ln["branch_id"]]] = per_city.get(city[ln["branch_id"]], 0) + 1
    due = [p for p in pays if p["due_date"] <= "2024-12-31"]
    late = [p for p in due if not p["paid_date"] or p["paid_date"] > p["due_date"]]
    values = [sum(float(ln["amount"]) for ln in loans) / len(loans),
              sum(float(ln["interest_rate"]) for ln in loans) / len(loans),
              100 * sum(grade[ln["applicant_id"]] == "D" for ln in loans) / len(loans),
              max(per_city.values()),
              100 * len(late) / len(due)]
    return long_table(LOAN_NAMES, values)


LOAN_HEAD = ("import pandas as pd\n\nloans = pd.read_csv('loans.csv')\napplicants = pd.read_csv('applicants.csv')\n"
             "branches = pd.read_csv('branches.csv', sep=';')\npayments = pd.read_csv('payments.csv')\n"
             "l = loans.merge(applicants, on='applicant_id', how='left').merge(branches, on='branch_id', how='left')\n"
             "due = payments[payments['due_date'] <= '2024-12-31']\n")
LOAN_OK = ["l['amount'].mean()", "l['interest_rate'].mean()", "(l['grade'] == 'D').mean() * 100", "l['city'].value_counts().max()",
           "(due['paid_date'].isna() | (due['paid_date'] > due['due_date'])).mean() * 100"]


def loan_variant(i, wrong):
    vals = list(LOAN_OK)
    vals[i] = wrong
    return LOAN_HEAD + "values = [" + ", ".join(vals) + "]\n" + save(LOAN_NAMES)


M2_ANALYZE = table_task(
    id="m2-analyze", module=1, title="Summarize the loan data", story="Loans", minutes=15,
    inputs=LOANS, output="analysis_results.csv", columns=["insight_type", "value"], key="insight_type",
    decimals={"value": 2}, what="insight", fewer="Each of the five insights needs its own row.",
    more="Write each insight once, with the names spelled as in the task.",
    values_hint="Read the definition of each insight again: which file and which rows it counts, and whether it is a percentage.",
    desc=f"""<p>A lender wants to understand its book before it predicts defaults. You have a snapshot of its records taken on 31 December 2024. Start with a short analysis.</p>
    <h3>Files</h3>
    {file_list(("loans.csv", ["loan_id", "applicant_id", "branch_id", "amount", "term_months", "interest_rate", "start_date"]),
               ("applicants.csv", ["applicant_id", "age", "income", "employment_years", "grade"]),
               ("branches.csv", ["branch_id", "branch_name", "city"], "This file uses semicolons as separators."),
               ("payments.csv", ["payment_id", "loan_id", "due_date", "paid_date", "amount_due", "amount_paid"],
                "The instalment schedule. <code>paid_date</code> is empty while an instalment is unpaid. The schedule includes instalments that fall due after the snapshot."))}
    <h3>Your task</h3>
    <p>Save <code>analysis_results.csv</code> in the task folder. It has two columns, <code>insight_type</code> and <code>value</code>, and one row for each of these insights:</p>
    {rows_table([("avg_amount", "The mean loan amount"),
                 ("avg_interest_rate", "The mean interest rate of the loans"),
                 ("grade_d_share", "The percentage of loans whose applicant has grade D"),
                 ("busiest_city_loans", "The largest number of loans that one city's branches have made"),
                 ("late_share", "Of the instalments due on or before 31 December 2024, the percentage that were paid after their due date or are still unpaid")])}
    {SPEC_END}""",
    solution=LOAN_HEAD + """
late = due['paid_date'].isna() | (due['paid_date'] > due['due_date'])    # dates in this form compare as text
results = {
    'avg_amount': l['amount'].mean(),
    'avg_interest_rate': l['interest_rate'].mean(),
    'grade_d_share': (l['grade'] == 'D').mean() * 100,
    'busiest_city_loans': l['city'].value_counts().max(),
    'late_share': late.mean() * 100,
}
out = pd.DataFrame({'insight_type': list(results), 'value': list(results.values())})
out['value'] = out['value'].round(2)
out.to_csv('analysis_results.csv', index=False)
""",
    oracle=oracle_loans, oracle_texts=True,
    hints=["Read branches.csv with sep=';'. Join loans to applicants on applicant_id and to branches on branch_id.",
           "Count loans per city with value_counts() and take the max. For late_share, keep the instalments due on or before 2024-12-31 first.",
           "An instalment is late when paid_date is empty or later than due_date. The mean of that true-or-false column, times 100, is the percentage."],
    wrong=[("applicant_grades", loan_variant(2, "(applicants['grade'] == 'D').mean() * 100")),
           ("every_instalment", loan_variant(4, "(payments['paid_date'].isna() | (payments['paid_date'] > payments['due_date'])).mean() * 100")),
           ("unpaid_only", loan_variant(4, "due['paid_date'].isna().mean() * 100")),
           ("branch_count", loan_variant(3, "l['branch_id'].value_counts().min()"))],
)


def exercises():
    return [M1_ANALYZE, M2_ANALYZE]
