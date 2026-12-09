"""Module 2, data querying and retrieval: more patterns that need a step beyond filter, join, and group.

First row per group, change from the row before, share of a total, date arithmetic, runs of days in a row, cohorts,
ranks with ties, conditional counts, and the latest row per key. The test is Python only, so each task is pandas.
Each reference answer is checked against an SQL query run in SQLite, an independent implementation.
"""
import sqlite3

import numpy as np
import pandas as pd

from common import file_list
from tabletask import spec, table_task

FIRST = ["Aiko", "Bao", "Chen", "Dewi", "Elan", "Farah", "Gita", "Hana", "Imran", "Jia", "Kiri", "Linh", "Mei", "Nadia", "Omar",
         "Putri", "Quang", "Ravi", "Siti", "Tran", "Uma", "Vinh", "Wei", "Xin", "Yusuf", "Zara", "Arun", "Budi", "Cara", "Dao"]
LAST = "ABCDEFGHJKLMNPRSTW"


def _names(rng, n):
    seen, out = set(), []
    while len(out) < n:
        name = f"{rng.choice(FIRST)} {rng.choice(list(LAST))}."
        if name not in seen:
            seen.add(name)
            out.append(name)
    return out


def _dates(rng, start, end, n):
    days = (pd.Timestamp(end) - pd.Timestamp(start)).days
    return (pd.Timestamp(start) + pd.to_timedelta(rng.integers(0, days + 1, n), unit="D")).strftime("%Y-%m-%d")


def bookstore():
    """Order ids follow the order dates."""
    rng = np.random.default_rng(91001)
    n = 60
    customers = pd.DataFrame({
        "customer_id": np.arange(101, 101 + n), "name": _names(rng, n),
        "country": rng.choice(["Singapore", "Malaysia", "Vietnam", "Thailand", "Indonesia"], n, p=[.3, .22, .2, .15, .13]),
        "segment": rng.choice(["Retail", "School", "Library"], n, p=[.6, .25, .15]),
        "signup_date": _dates(rng, "2023-06-01", "2023-12-31", n)})
    idle = set(rng.choice(customers["customer_id"], 6, replace=False).tolist())
    head = []
    for cid in customers["customer_id"]:
        if cid in idle:
            continue
        for d in _dates(rng, "2024-01-01", "2024-12-31", int(rng.poisson(rng.choice([3, 6, 11])))):
            head.append((int(cid), d, str(rng.choice(["completed", "cancelled", "returned"], p=[.82, .1, .08])), float(rng.random())))
    orders = pd.DataFrame(head, columns=["customer_id", "order_date", "status", "u"]).sort_values(["order_date", "u"]).reset_index(drop=True)
    orders.insert(0, "order_id", np.arange(5001, 5001 + len(orders)))
    orders["amount"] = np.round(rng.lognormal(3.6, .55, len(orders)), 2)
    return {"customers.csv": customers, "orders.csv": orders.drop(columns="u").sample(frac=1, random_state=7).reset_index(drop=True)}


def contracts():
    rng = np.random.default_rng(91002)
    n = 360
    start = pd.to_datetime(_dates(rng, "2023-07-01", "2024-12-31", n))
    length = rng.integers(20, 400, n)
    return {"contracts.csv": pd.DataFrame({
        "contract_id": np.arange(7001, 7001 + n), "client_id": rng.integers(1, 61, n),
        "start_date": start.strftime("%Y-%m-%d"), "end_date": (start + pd.to_timedelta(length, unit="D")).strftime("%Y-%m-%d"),
        "value": (np.round(rng.lognormal(12.1, 0.7, n), -3)).astype(int)}).sort_values(["start_date", "contract_id"]).reset_index(drop=True)}


def daily_sales():
    rng = np.random.default_rng(91003)
    days = pd.date_range("2024-03-01", periods=120).strftime("%Y-%m-%d")
    rows = []
    for store in range(1, 13):
        base, x = rng.uniform(1500, 6000), 0.0
        for d in days:
            x = 0.8 * x + rng.normal(0, 0.12)
            rows.append((store, d, round(float(base * (1 + x)), 2)))
    df = pd.DataFrame(rows, columns=["store_id", "sale_date", "revenue"])
    return {"daily_sales.csv": df.sample(frac=1, random_state=4).reset_index(drop=True)}


def purchases():
    rng = np.random.default_rng(91004)
    rows = []
    for user in range(1, 701):
        first = pd.Timestamp("2024-01-01") + pd.Timedelta(days=int(rng.integers(0, 366)))
        rows.append((user, first))
        keen = rng.beta(2, 4)
        if rng.random() < 0.15:                                                 # a second purchase in the first month
            last = first + pd.offsets.MonthEnd(0)
            rows.append((user, first + pd.Timedelta(days=int(rng.integers(0, (last - first).days + 1)))))
        month = first + pd.offsets.MonthBegin(1)
        while month <= pd.Timestamp("2024-12-01"):
            if rng.random() < keen:
                rows.append((user, month + pd.Timedelta(days=int(rng.integers(0, month.days_in_month)))))
            month += pd.offsets.MonthBegin(1)
    df = pd.DataFrame(rows, columns=["user_id", "purchase_date"]).sort_values(["purchase_date", "user_id"]).reset_index(drop=True)
    df.insert(0, "purchase_id", np.arange(30001, 30001 + len(df)))
    df["purchase_date"] = df["purchase_date"].dt.strftime("%Y-%m-%d")
    return {"purchases.csv": df}


def employees():
    rng = np.random.default_rng(91005)
    n = 84
    return {"employees.csv": pd.DataFrame({
        "employee_id": np.arange(1, n + 1), "name": _names(rng, n),
        "department": rng.choice(["Analytics", "Engineering", "Finance", "Marketing", "Operations", "Sales"], n),
        "salary": rng.choice(np.arange(3500, 12001, 500), n),
        "hire_date": _dates(rng, "2015-01-01", "2024-06-30", n)})}


def events():
    rng = np.random.default_rng(91006)
    rate = {"Email": (.42, .50), "Search": (.35, .42), "Social": (.22, .30), "Referral": (.48, .58), "Display": (.15, .25)}
    rows = []
    for user in range(1, 1201):
        channel = str(rng.choice(list(rate)))
        cart, buy = rate[channel]
        t = pd.Timestamp("2024-09-01") + pd.Timedelta(minutes=int(rng.integers(0, 60 * 24 * 30)))
        kinds = ["visit"] * int(rng.integers(1, 4))
        if rng.random() < cart:
            kinds += ["cart"] * int(rng.integers(1, 3))
            if rng.random() < buy:
                kinds += ["purchase"] * int(rng.choice([1, 1, 1, 2]))
        for k in kinds:
            t += pd.Timedelta(minutes=int(rng.integers(1, 600)))
            rows.append((user, channel, k, t))
    df = pd.DataFrame(rows, columns=["user_id", "channel", "event_type", "event_time"]).sort_values(["event_time", "user_id"]).reset_index(drop=True)
    df.insert(0, "event_id", np.arange(1, len(df) + 1))
    df["event_time"] = df["event_time"].dt.strftime("%Y-%m-%d %H:%M:%S")
    return {"events.csv": df}


def ticket_updates():
    rng = np.random.default_rng(91007)
    rows = []
    for ticket in range(1, 421):
        priority = str(rng.choice(["low", "medium", "high", "urgent"], p=[.35, .35, .2, .1]))
        t = pd.Timestamp("2024-10-01") + pd.Timedelta(minutes=int(rng.integers(0, 60 * 24 * 40)))
        status = "open"
        rows.append((ticket, priority, status, t))
        for _ in range(int(rng.integers(0, 5))):
            t += pd.Timedelta(minutes=int(rng.choice([0, 30, 240, 1440, 4000])))      # 0 minutes: two updates in one moment
            status = str(rng.choice({"open": ["in_progress", "waiting", "closed"], "in_progress": ["waiting", "closed", "closed"],
                                     "waiting": ["in_progress", "closed"], "closed": ["open", "closed"]}[status]))
            rows.append((ticket, priority, status, t))
    df = pd.DataFrame(rows, columns=["ticket_id", "priority", "status", "updated_at"])
    order = df.sort_values("updated_at", kind="stable").index
    df.loc[order, "update_id"] = np.arange(1, len(df) + 1)
    df["update_id"] = df["update_id"].astype(int)
    df["updated_at"] = df["updated_at"].dt.strftime("%Y-%m-%d %H:%M:%S")
    return {"ticket_updates.csv": df[["update_id", "ticket_id", "priority", "status", "updated_at"]].sample(frac=1, random_state=2).reset_index(drop=True)}


def sql(query):
    """An oracle: the same answer from SQLite."""
    def run(frames):
        con = sqlite3.connect(":memory:")
        for name, df in frames.items():
            df.to_sql(name, con, index=False)
        out = pd.read_sql_query(query, con)
        con.close()
        return out
    return run


def files(*items):
    return "<h3>Files</h3>" + file_list(*items)


SHOP = bookstore()
CUSTOMERS = ("customers.csv", ["customer_id", "name", "country", "segment", "signup_date"], "One row per customer.")
ORDERS = ("orders.csv", ["order_id", "customer_id", "order_date", "status", "amount"],
          "One row per order in 2024, in no particular order. <code>status</code> is <code>completed</code>, <code>cancelled</code>, or <code>returned</code>. "
          "Order ids rise with the order date.")
BOOKS = "<p>An online bookstore sells to shops, schools, and libraries in five countries.</p>"

# ================================================================ first row per group
T_FIRST = table_task(
    id="q-first", module=2, title="Each customer's first order", story="Bookstore", minutes=8,
    inputs={"orders.csv": SHOP["orders.csv"]}, output="first_orders.csv", columns=["customer_id", "order_id", "order_date"],
    key="customer_id", ints=["customer_id", "order_id"], what="customer", order_hint="Sort by customer_id, smallest first.",
    values_hint="Sort by order_date, then order_id, before you keep the first row of each customer, and keep every status.",
    desc=f"""{BOOKS}
    <p>Sales wants to know when each customer first ordered, and which order it was.</p>
    {files(ORDERS)}
    <h3>Your task</h3>
    <p>For each customer with at least one order, of any status, keep the order with the earliest <code>order_date</code>. If a customer has two orders on that date, keep the one with the smaller <code>order_id</code>.</p>
    {spec([("customer_id", "whole number", "The customer"), ("order_id", "whole number", "Their first order"),
           ("order_date", "text", "Its date, as in the file")], "Sort by <code>customer_id</code>, smallest first.")}
    <p>Save the table as <code>first_orders.csv</code>.</p>""",
    solution="""
import pandas as pd

orders = pd.read_csv('orders.csv')

# Sort so that each customer's first order comes first, then keep that row.
first = (orders.sort_values(['customer_id', 'order_date', 'order_id'])
               .drop_duplicates('customer_id', keep='first'))
first[['customer_id', 'order_id', 'order_date']].to_csv('first_orders.csv', index=False)
""",
    oracle=sql("""
        WITH r AS (SELECT customer_id, order_id, order_date,
                          ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS rn FROM orders)
        SELECT customer_id, order_id, order_date FROM r WHERE rn = 1 ORDER BY customer_id"""),
    hints=["The file is in no particular order. Sort by customer_id, order_date, and order_id first.",
           "After sorting, drop_duplicates('customer_id') keeps the first row of each customer. groupby('customer_id').head(1) does the same.",
           "Keep the three columns in the order of the spec, and save with index=False."],
    wrong=[("latest", "import pandas as pd\no = pd.read_csv('orders.csv')\nf = o.sort_values(['customer_id', 'order_date', 'order_id']).drop_duplicates('customer_id', keep='last')\nf[['customer_id', 'order_id', 'order_date']].to_csv('first_orders.csv', index=False)\n"),
           ("unsorted_file", "import pandas as pd\no = pd.read_csv('orders.csv')\nf = o.drop_duplicates('customer_id')\nf[['customer_id', 'order_id', 'order_date']].sort_values('customer_id').to_csv('first_orders.csv', index=False)\n"),
           ("completed_only", "import pandas as pd\no = pd.read_csv('orders.csv')\no = o[o['status'] == 'completed']\nf = o.sort_values(['customer_id', 'order_date', 'order_id']).drop_duplicates('customer_id')\nf[['customer_id', 'order_id', 'order_date']].to_csv('first_orders.csv', index=False)\n"),
           ("min_each", "import pandas as pd\no = pd.read_csv('orders.csv')\nf = o.groupby('customer_id').agg(order_id=('order_id', 'max'), order_date=('order_date', 'min')).reset_index()\nf.to_csv('first_orders.csv', index=False)\n")],
)

# ================================================================ change from the row before
CHANGE_HEAD = "import pandas as pd\no = pd.read_csv('orders.csv')\no = o[o['status'] == 'completed']\nm = o.groupby(o['order_date'].str[:7])['amount'].sum().rename('revenue').reset_index().rename(columns={'order_date': 'month'})\n"

T_CHANGE = table_task(
    id="q-change", module=2, title="Revenue against the month before", story="Bookstore", minutes=8,
    inputs={"orders.csv": SHOP["orders.csv"]}, output="monthly_change.csv", columns=["month", "revenue", "prev_revenue", "change"],
    key="month", decimals={"revenue": 2, "prev_revenue": 2, "change": 2}, what="month", order_hint="Sort by month, January first.",
    values_hint="Sort the months first, then shift(1) reads the row before. January has no month before it, so leave it empty.",
    desc=f"""{BOOKS}
    <p>Finance reports each month's revenue next to the month before.</p>
    {files(ORDERS)}
    <h3>Your task</h3>
    <p>Sum the <code>amount</code> of the <code>completed</code> orders for each month of 2024. Next to each month, show the revenue of the month before and the change.</p>
    {spec([("month", "text", "The month, in the form <code>2024-03</code>"), ("revenue", "number", "The revenue that month"),
           ("prev_revenue", "number", "The revenue of the month before. Empty for January."),
           ("change", "number", "<code>revenue</code> minus <code>prev_revenue</code>. Empty for January.")],
          "Sort by <code>month</code>, January first.", "Round the three numbers to 2 decimals.")}
    <p>Save the table as <code>monthly_change.csv</code>.</p>""",
    solution="""
import pandas as pd

orders = pd.read_csv('orders.csv')
completed = orders[orders['status'] == 'completed'].copy()
completed['month'] = completed['order_date'].str[:7]

monthly = completed.groupby('month')['amount'].sum().reset_index(name='revenue').sort_values('month')
# shift(1) moves each value down one row, so every month sees the month before. January gets NaN.
monthly['prev_revenue'] = monthly['revenue'].shift(1)
monthly['change'] = monthly['revenue'] - monthly['prev_revenue']
monthly = monthly.round({'revenue': 2, 'prev_revenue': 2, 'change': 2})
monthly.to_csv('monthly_change.csv', index=False)
""",
    oracle=sql("""
        WITH m AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue FROM orders WHERE status = 'completed' GROUP BY month)
        SELECT month, ROUND(revenue, 2) AS revenue, ROUND(LAG(revenue) OVER (ORDER BY month), 2) AS prev_revenue,
               ROUND(revenue - LAG(revenue) OVER (ORDER BY month), 2) AS change FROM m ORDER BY month"""),
    hints=["The month is the first seven characters of order_date. Group the completed orders by it and sum amount.",
           "Sort by month, then monthly['revenue'].shift(1) gives the month before. diff() gives the change in one step.",
           "Leave January's two empty cells empty. Filling them with 0 would claim a month of zero revenue."],
    wrong=[("next_month", CHANGE_HEAD + "m['prev_revenue'] = m['revenue'].shift(-1)\nm['change'] = m['revenue'] - m['prev_revenue']\nm.round(2).to_csv('monthly_change.csv', index=False)\n"),
           ("zero_fill", CHANGE_HEAD + "m['prev_revenue'] = m['revenue'].shift(1).fillna(0)\nm['change'] = m['revenue'] - m['prev_revenue']\nm.round(2).to_csv('monthly_change.csv', index=False)\n"),
           ("every_status", "import pandas as pd\no = pd.read_csv('orders.csv')\nm = o.groupby(o['order_date'].str[:7])['amount'].sum().rename('revenue').reset_index().rename(columns={'order_date': 'month'})\nm['prev_revenue'] = m['revenue'].shift(1)\nm['change'] = m['revenue'].diff()\nm.round(2).to_csv('monthly_change.csv', index=False)\n")],
)

# ================================================================ share of a total
T_SHARE = table_task(
    id="q-share", module=2, title="Each country's share of revenue", story="Bookstore", minutes=8,
    inputs={"customers.csv": SHOP["customers.csv"], "orders.csv": SHOP["orders.csv"]}, output="country_share.csv",
    columns=["country", "revenue", "share_pct"], key="country", decimals={"revenue": 2, "share_pct": 1}, what="country",
    order_hint="Sort by revenue, largest first.",
    values_hint="Divide by the total of the completed orders, and multiply by 100 for a percentage.",
    desc=f"""{BOOKS}
    <p>The regional heads want each country's revenue and its share of the total.</p>
    {files(CUSTOMERS, ORDERS)}
    <h3>Your task</h3>
    <p>Join the <code>completed</code> orders to their customers, sum <code>amount</code> by <code>country</code>, and show each country's share of the total.</p>
    {spec([("country", "text", "The customer's country"), ("revenue", "number", "The completed revenue from that country"),
           ("share_pct", "number", "Its percentage of the completed revenue of all countries")],
          "Sort by <code>revenue</code>, largest first.", "Round <code>revenue</code> to 2 decimals and <code>share_pct</code> to 1 decimal.")}
    <p>Save the table as <code>country_share.csv</code>.</p>""",
    solution="""
import pandas as pd

customers = pd.read_csv('customers.csv')
orders = pd.read_csv('orders.csv')

completed = orders[orders['status'] == 'completed'].merge(customers, on='customer_id', how='left')
out = completed.groupby('country')['amount'].sum().reset_index(name='revenue')
out['share_pct'] = out['revenue'] / out['revenue'].sum() * 100      # the total of the grouped column
out = out.sort_values('revenue', ascending=False).round({'revenue': 2, 'share_pct': 1})
out.to_csv('country_share.csv', index=False)
""",
    oracle=sql("""
        SELECT c.country, ROUND(SUM(o.amount), 2) AS revenue, ROUND(100.0 * SUM(o.amount) / SUM(SUM(o.amount)) OVER (), 1) AS share_pct
        FROM orders o JOIN customers c ON c.customer_id = o.customer_id WHERE o.status = 'completed'
        GROUP BY c.country ORDER BY revenue DESC"""),
    hints=["Keep the completed orders, then merge with customers on customer_id to get the country.",
           "After the groupby, out['revenue'].sum() is the total. Inside a larger frame, groupby(...).transform('sum') puts a group total on every row.",
           "Multiply by 100 for a percentage, sort by revenue descending, then round."],
    wrong=[("total_of_all", "import pandas as pd\nc = pd.read_csv('customers.csv')\no = pd.read_csv('orders.csv')\nt = o['amount'].sum()\nd = o[o['status'] == 'completed'].merge(c, on='customer_id')\nr = d.groupby('country')['amount'].sum().reset_index(name='revenue')\nr['share_pct'] = r['revenue'] / t * 100\nr.sort_values('revenue', ascending=False).round({'revenue': 2, 'share_pct': 1}).to_csv('country_share.csv', index=False)\n"),
           ("fraction", "import pandas as pd\nc = pd.read_csv('customers.csv')\no = pd.read_csv('orders.csv')\nd = o[o['status'] == 'completed'].merge(c, on='customer_id')\nr = d.groupby('country')['amount'].sum().reset_index(name='revenue')\nr['share_pct'] = r['revenue'] / r['revenue'].sum()\nr.sort_values('revenue', ascending=False).round({'revenue': 2, 'share_pct': 1}).to_csv('country_share.csv', index=False)\n"),
           ("by_name", "import pandas as pd\nc = pd.read_csv('customers.csv')\no = pd.read_csv('orders.csv')\nd = o[o['status'] == 'completed'].merge(c, on='customer_id')\nr = d.groupby('country')['amount'].sum().reset_index(name='revenue')\nr['share_pct'] = r['revenue'] / r['revenue'].sum() * 100\nr.round({'revenue': 2, 'share_pct': 1}).to_csv('country_share.csv', index=False)\n")],
)

# ================================================================ dates and quarters
CONTRACTS = ("contracts.csv", ["contract_id", "client_id", "start_date", "end_date", "value"],
             "One row per contract. A client can have several. Dates are text in the form <code>2024-03-15</code>.")
QUARTER_HEAD = "import pandas as pd\nc = pd.read_csv('contracts.csv', parse_dates=['start_date', 'end_date'])\n"

T_QUARTERS = table_task(
    id="q-quarters", module=2, title="Large contracts by quarter", story="Consulting", minutes=10,
    inputs=contracts(), output="quarters.csv", columns=["quarter", "n_clients"], key="quarter", ints=["quarter", "n_clients"],
    what="quarter", order_hint="Sort by quarter, 1 first.",
    values_hint="Count each client once per quarter, keep only contracts that start in 2024, and keep a length of more than 90 days.",
    desc=f"""<p>A consulting firm wants to know how many clients started a large, long contract in each quarter of 2024.</p>
    {files(CONTRACTS)}
    <h3>Your task</h3>
    <p>Count, for each quarter of 2024, the different clients with at least one contract that starts in that quarter, is worth 250,000 or more, and runs for more than 90 days from <code>start_date</code> to <code>end_date</code>.</p>
    {spec([("quarter", "whole number", "The quarter of 2024, from 1 to 4"), ("n_clients", "whole number", "The number of different clients")],
          "Sort by <code>quarter</code>, 1 first.")}
    <p>Save the table as <code>quarters.csv</code>.</p>""",
    solution="""
import pandas as pd

contracts = pd.read_csv('contracts.csv', parse_dates=['start_date', 'end_date'])

days = (contracts['end_date'] - contracts['start_date']).dt.days
keep = contracts[(contracts['start_date'].dt.year == 2024) & (contracts['value'] >= 250000) & (days > 90)].copy()
keep['quarter'] = keep['start_date'].dt.quarter

# nunique counts each client once per quarter, however many contracts they started
out = keep.groupby('quarter')['client_id'].nunique().reset_index(name='n_clients')
out.to_csv('quarters.csv', index=False)
""",
    oracle=sql("""
        SELECT (CAST(strftime('%m', start_date) AS INTEGER) + 2) / 3 AS quarter, COUNT(DISTINCT client_id) AS n_clients
        FROM contracts WHERE start_date >= '2024-01-01' AND start_date < '2025-01-01' AND value >= 250000
          AND julianday(end_date) - julianday(start_date) > 90
        GROUP BY quarter ORDER BY quarter"""),
    hints=["Read the dates with parse_dates so that you can subtract them. (end - start).dt.days is the length in days.",
           "Filter on three things at once: start_date.dt.year == 2024, value >= 250000, and days > 90.",
           "start_date.dt.quarter gives the quarter. groupby('quarter')['client_id'].nunique() counts each client once."],
    wrong=[("count_contracts", QUARTER_HEAD + "d = (c['end_date'] - c['start_date']).dt.days\nk = c[(c['start_date'].dt.year == 2024) & (c['value'] >= 250000) & (d > 90)].copy()\nk['quarter'] = k['start_date'].dt.quarter\nk.groupby('quarter').size().reset_index(name='n_clients').to_csv('quarters.csv', index=False)\n"),
           ("both_years", QUARTER_HEAD + "d = (c['end_date'] - c['start_date']).dt.days\nk = c[(c['value'] >= 250000) & (d > 90)].copy()\nk['quarter'] = k['start_date'].dt.quarter\nk.groupby('quarter')['client_id'].nunique().reset_index(name='n_clients').to_csv('quarters.csv', index=False)\n"),
           ("no_length", QUARTER_HEAD + "k = c[(c['start_date'].dt.year == 2024) & (c['value'] >= 250000)].copy()\nk['quarter'] = k['start_date'].dt.quarter\nk.groupby('quarter')['client_id'].nunique().reset_index(name='n_clients').to_csv('quarters.csv', index=False)\n")],
)

# ================================================================ runs of days in a row
SALES = ("daily_sales.csv", ["store_id", "sale_date", "revenue"], "One row per store per day, for 12 stores and 120 days in a row. No day is missing. The rows are in no particular order.")
STREAK_SOLUTION = """
import pandas as pd

sales = pd.read_csv('daily_sales.csv', parse_dates=['sale_date'])
sales = sales.sort_values(['store_id', 'sale_date'])

# 1. a good day beats the store's own average
sales['good'] = sales['revenue'] > sales.groupby('store_id')['revenue'].transform('mean')
# 2. a new run starts whenever good changes, or the store changes
change = (sales['good'] != sales['good'].shift()) | (sales['store_id'] != sales['store_id'].shift())
sales['run'] = change.cumsum()
# 3. describe each run of good days, and keep the long ones
runs = (sales[sales['good']].groupby(['store_id', 'run'])
        .agg(run_start=('sale_date', 'min'), run_end=('sale_date', 'max'), days=('sale_date', 'size'))
        .reset_index())
runs = runs[runs['days'] >= 5].sort_values(['store_id', 'run_start'])
runs['run_start'] = runs['run_start'].dt.strftime('%Y-%m-%d')
runs['run_end'] = runs['run_end'].dt.strftime('%Y-%m-%d')
runs[['store_id', 'run_start', 'run_end', 'days']].to_csv('streaks.csv', index=False)
"""
_STREAK = "import pandas as pd\ns = pd.read_csv('daily_sales.csv', parse_dates=['sale_date']).sort_values(['store_id', 'sale_date'])\n"
_STREAK_RUNS = "ch = (s['good'] != s['good'].shift()) | (s['store_id'] != s['store_id'].shift())\ns['run'] = ch.cumsum()\nr = s[s['good']].groupby(['store_id', 'run']).agg(run_start=('sale_date', 'min'), run_end=('sale_date', 'max'), days=('sale_date', 'size')).reset_index()\n"
_STREAK_SAVE = "r = r.sort_values(['store_id', 'run_start'])\nr['run_start'] = r['run_start'].dt.strftime('%Y-%m-%d')\nr['run_end'] = r['run_end'].dt.strftime('%Y-%m-%d')\nr[['store_id', 'run_start', 'run_end', 'days']].to_csv('streaks.csv', index=False)\n"

T_STREAK = table_task(
    id="q-streak", module=2, title="Five days above average in a row", story="Retail", minutes=14,
    inputs=daily_sales(), output="streaks.csv", columns=["store_id", "run_start", "run_end", "days"], key=["store_id", "run_start"],
    ints=["store_id", "days"], what="run", order_hint="Sort by store_id, then run_start.",
    fewer="Compare each day with the average of its own store, and keep runs of 5 days or more.",
    more="A run ends on the first day that is not above average. Days that are good but not in a row are separate runs.",
    values_hint="Sort by store and date before you look for runs, so that the rows of a run sit next to each other.",
    desc=f"""<p>A retailer looks for hot streaks. A store has a good day when its revenue is above that store's own average over the whole period.</p>
    {files(SALES)}
    <h3>Your task</h3>
    <p>Find every run of 5 or more good days in a row, for every store. A store can have several runs.</p>
    {spec([("store_id", "whole number", "The store"), ("run_start", "text", "The first date of the run, in the form <code>2024-03-15</code>"),
           ("run_end", "text", "The last date of the run"), ("days", "whole number", "The length of the run, in days")],
          "Sort by <code>store_id</code>, then <code>run_start</code>.")}
    <p>Save the table as <code>streaks.csv</code>.</p>""",
    solution=STREAK_SOLUTION,
    oracle=sql("""
        WITH f AS (SELECT store_id, sale_date, revenue > AVG(revenue) OVER (PARTITION BY store_id) AS good FROM daily_sales),
             i AS (SELECT store_id, sale_date, julianday(sale_date) - ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY sale_date) AS island
                   FROM f WHERE good = 1)
        SELECT store_id, MIN(sale_date) AS run_start, MAX(sale_date) AS run_end, COUNT(*) AS days
        FROM i GROUP BY store_id, island HAVING COUNT(*) >= 5 ORDER BY store_id, run_start"""),
    hints=["Sort by store_id and sale_date. groupby('store_id')['revenue'].transform('mean') puts each store's average on every row.",
           "The key idea: a new run starts on every row where good differs from the row above, or the store changes. The cumsum() of that true-or-false column numbers the runs.",
           "Keep the good rows, group by store_id and run number, take min and max of the date and the size, then keep days >= 5."],
    wrong=[("overall_average", _STREAK + "s['good'] = s['revenue'] > s['revenue'].mean()\n" + _STREAK_RUNS + "r = r[r['days'] >= 5]\n" + _STREAK_SAVE),
           ("more_than_five", _STREAK + "s['good'] = s['revenue'] > s.groupby('store_id')['revenue'].transform('mean')\n" + _STREAK_RUNS + "r = r[r['days'] > 5]\n" + _STREAK_SAVE),
           ("no_store_break", _STREAK + "s['good'] = s['revenue'] > s.groupby('store_id')['revenue'].transform('mean')\ns['run'] = (s['good'] != s['good'].shift()).cumsum()\nr = s[s['good']].groupby('run').agg(store_id=('store_id', 'first'), run_start=('sale_date', 'min'), run_end=('sale_date', 'max'), days=('sale_date', 'size')).reset_index()\nr = r[r['days'] >= 5]\n" + _STREAK_SAVE),
           ("file_order", "import pandas as pd\ns = pd.read_csv('daily_sales.csv', parse_dates=['sale_date'])\ns['good'] = s['revenue'] > s.groupby('store_id')['revenue'].transform('mean')\n" + _STREAK_RUNS + "r = r[r['days'] >= 5]\n" + _STREAK_SAVE)],
    notes="<p>This pattern is called gaps and islands. It finds any run of consecutive rows: days in a row, login streaks, or a machine's time above a threshold.</p>",
)

# ================================================================ cohorts
PURCHASES = ("purchases.csv", ["purchase_id", "user_id", "purchase_date"], "One row per purchase in 2024. A user can buy several times, also within one month.")
_RET = "import pandas as pd\np = pd.read_csv('purchases.csv', parse_dates=['purchase_date'])\np['month'] = p['purchase_date'].dt.to_period('M')\nf = p.groupby('user_id')['month'].min().rename('cohort')\np = p.join(f, on='user_id')\n"
_RET_SAVE = "u = f.reset_index()\nu = u[u['cohort'] < pd.Period('2024-12', 'M')]\nu['kept'] = u['user_id'].isin(back)\nr = u.groupby('cohort').agg(n_users=('user_id', 'size'), n_retained=('kept', 'sum')).reset_index()\nr['retention_pct'] = (r['n_retained'] / r['n_users'] * 100).round(1)\nr['cohort_month'] = r['cohort'].astype(str)\nr[['cohort_month', 'n_users', 'n_retained', 'retention_pct']].to_csv('retention.csv', index=False)\n"

T_RETENTION = table_task(
    id="q-retention", module=2, title="Back the next month", story="Shop", minutes=14,
    inputs=purchases(), output="retention.csv", columns=["cohort_month", "n_users", "n_retained", "retention_pct"], key="cohort_month",
    decimals={"retention_pct": 1}, ints=["n_users", "n_retained"], what="cohort", order_hint="Sort by cohort_month, January first.",
    values_hint="A user is retained only by a purchase in the calendar month right after their first one. Count each user once.",
    desc=f"""<p>A shop measures retention by cohort. A user's cohort is the month of their first purchase. A user is retained if they buy again in the calendar month right after it.</p>
    {files(PURCHASES)}
    <h3>Your task</h3>
    <p>Report the cohorts from January to November 2024. December is left out, because the month after it is not in the data.</p>
    {spec([("cohort_month", "text", "The month of the first purchase, in the form <code>2024-03</code>"),
           ("n_users", "whole number", "The users in the cohort"), ("n_retained", "whole number", "Those who bought again the month after"),
           ("retention_pct", "number", "<code>n_retained</code> as a percentage of <code>n_users</code>")],
          "Sort by <code>cohort_month</code>, January first.", "Round <code>retention_pct</code> to 1 decimal.")}
    <p>Save the table as <code>retention.csv</code>.</p>""",
    solution="""
import pandas as pd

purchases = pd.read_csv('purchases.csv', parse_dates=['purchase_date'])
purchases['month'] = purchases['purchase_date'].dt.to_period('M')    # a month you can add 1 to

cohort = purchases.groupby('user_id')['month'].min().rename('cohort')
purchases = purchases.join(cohort, on='user_id')
back = set(purchases.loc[purchases['month'] == purchases['cohort'] + 1, 'user_id'])

users = cohort.reset_index()
users = users[users['cohort'] < pd.Period('2024-12', 'M')]
users['retained'] = users['user_id'].isin(back)
out = users.groupby('cohort').agg(n_users=('user_id', 'size'), n_retained=('retained', 'sum')).reset_index()
out['retention_pct'] = (out['n_retained'] / out['n_users'] * 100).round(1)
out['cohort_month'] = out['cohort'].astype(str)
out[['cohort_month', 'n_users', 'n_retained', 'retention_pct']].to_csv('retention.csv', index=False)
""",
    oracle=sql("""
        WITH f AS (SELECT user_id, MIN(purchase_date) AS first_date FROM purchases GROUP BY user_id),
             b AS (SELECT DISTINCT f.user_id FROM f JOIN purchases p ON p.user_id = f.user_id
                   AND strftime('%Y-%m', p.purchase_date) = strftime('%Y-%m', date(f.first_date, 'start of month', '+1 month')))
        SELECT strftime('%Y-%m', f.first_date) AS cohort_month, COUNT(*) AS n_users, COUNT(b.user_id) AS n_retained,
               ROUND(100.0 * COUNT(b.user_id) / COUNT(*), 1) AS retention_pct
        FROM f LEFT JOIN b ON b.user_id = f.user_id WHERE f.first_date < '2024-12-01' GROUP BY cohort_month ORDER BY cohort_month"""),
    hints=["purchase_date.dt.to_period('M') turns a date into a month. A Period plus 1 is the next month.",
           "The cohort is each user's earliest month: groupby('user_id')['month'].min(). Join it back, then collect the users with a purchase in cohort + 1.",
           "Group the users by cohort: size() is n_users and the sum of a true-or-false retained column is n_retained. Leave out the 2024-12 cohort."],
    wrong=[("any_later", _RET + "back = set(p.loc[p['month'] > p['cohort'], 'user_id'])\n" + _RET_SAVE),
           ("second_purchase", _RET + "n = p.groupby('user_id').size()\nback = set(n[n > 1].index)\n" + _RET_SAVE),
           ("with_december", _RET + "back = set(p.loc[p['month'] == p['cohort'] + 1, 'user_id'])\n" + _RET_SAVE.replace("u = u[u['cohort'] < pd.Period('2024-12', 'M')]\n", ""))],
)

# ================================================================ ranks with ties
EMPLOYEES = ("employees.csv", ["employee_id", "name", "department", "salary", "hire_date"], "One row per employee.")
_RANK = "import pandas as pd\ne = pd.read_csv('employees.csv')\n"
_RANK_SAVE = "t = e[e['salary_rank'] <= 3].sort_values(['department', 'salary_rank', 'name'])\nt[['department', 'name', 'salary', 'salary_rank']].to_csv('top_salaries.csv', index=False)\n"

T_SALARY = table_task(
    id="q-salary", module=2, title="Top three salary levels", story="People", minutes=8,
    inputs=employees(), output="top_salaries.csv", columns=["department", "name", "salary", "salary_rank"], key=["department", "name"],
    ints=["salary", "salary_rank"], what="employee", order_hint="Sort by department, then salary_rank, then name.",
    fewer="Ties share a rank, so a department can have more than three people in its top three levels.",
    more="Rank inside each department, and keep ranks 1 to 3.",
    values_hint="Equal salaries share a rank, and the next lower salary takes the next rank with no gap: method='dense'.",
    desc=f"""<p>HR reviews pay at the top of each department.</p>
    {files(EMPLOYEES)}
    <h3>Your task</h3>
    <p>For each department, list the employees who earn one of the three highest salary levels of that department. Employees with the same salary share a rank, and the next lower salary gets the next rank, with no gap.</p>
    {spec([("department", "text", "The department"), ("name", "text", "The employee"), ("salary", "whole number", "Their salary"),
           ("salary_rank", "whole number", "1 for the highest salary level of the department, 2 for the next, and 3")],
          "Sort by <code>department</code>, then <code>salary_rank</code>, then <code>name</code>.")}
    <p>Save the table as <code>top_salaries.csv</code>.</p>""",
    solution="""
import pandas as pd

employees = pd.read_csv('employees.csv')

# dense: ties share a rank, and the next level follows with no gap (1, 1, 2)
employees['salary_rank'] = (employees.groupby('department')['salary']
                                     .rank(method='dense', ascending=False).astype(int))
top = employees[employees['salary_rank'] <= 3].sort_values(['department', 'salary_rank', 'name'])
top[['department', 'name', 'salary', 'salary_rank']].to_csv('top_salaries.csv', index=False)
""",
    oracle=sql("""
        WITH r AS (SELECT department, name, salary, DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank FROM employees)
        SELECT department, name, salary, salary_rank FROM r WHERE salary_rank <= 3 ORDER BY department, salary_rank, name"""),
    hints=["groupby('department')['salary'].rank(...) ranks inside each department. ascending=False puts the highest salary at 1.",
           "method='dense' gives 1, 1, 2. method='min' gives 1, 1, 3, and method='first' breaks ties by row order.",
           "rank returns floats, so cast to int before you save. Then keep ranks up to 3 and sort."],
    wrong=[("first", _RANK + "e['salary_rank'] = e.groupby('department')['salary'].rank(method='first', ascending=False).astype(int)\n" + _RANK_SAVE),
           ("min", _RANK + "e['salary_rank'] = e.groupby('department')['salary'].rank(method='min', ascending=False).astype(int)\n" + _RANK_SAVE),
           ("company_wide", _RANK + "e['salary_rank'] = e['salary'].rank(method='dense', ascending=False).astype(int)\n" + _RANK_SAVE),
           ("float_rank", _RANK + "e['salary_rank'] = e.groupby('department')['salary'].rank(method='dense', ascending=False)\n" + _RANK_SAVE)],
)

# ================================================================ conditional counts
EVENTS = ("events.csv", ["event_id", "user_id", "channel", "event_type", "event_time"],
          "One row per event. <code>event_type</code> is <code>visit</code>, <code>cart</code>, or <code>purchase</code>. A user can have several events of one type. Each user belongs to one channel.")
_FUN = "import pandas as pd\nev = pd.read_csv('events.csv')\n"

T_FUNNEL = table_task(
    id="q-funnel", module=2, title="Conversion by channel", story="Web shop", minutes=10,
    inputs=events(), output="funnel.csv", columns=["channel", "visitors", "buyers", "conversion_pct"], key="channel",
    decimals={"conversion_pct": 1}, ints=["visitors", "buyers"], what="channel", order_hint="Sort by conversion_pct, highest first.",
    values_hint="Count users, not events: nunique() on user_id after you filter to one event type.",
    desc=f"""<p>A web shop logs every visit, every cart, and every purchase. Compare the marketing channels by conversion: the share of visiting users who made at least one purchase.</p>
    {files(EVENTS)}
    <h3>Your task</h3>
    {spec([("channel", "text", "The channel"), ("visitors", "whole number", "The users with at least one visit"),
           ("buyers", "whole number", "The users with at least one purchase"),
           ("conversion_pct", "number", "<code>buyers</code> per 100 <code>visitors</code>")],
          "Sort by <code>conversion_pct</code>, highest first.", "Round <code>conversion_pct</code> to 1 decimal.")}
    <p>Save the table as <code>funnel.csv</code>.</p>""",
    solution="""
import pandas as pd

events = pd.read_csv('events.csv')

# nunique counts each user once, however many events of that type they have
visitors = events[events['event_type'] == 'visit'].groupby('channel')['user_id'].nunique()
buyers = events[events['event_type'] == 'purchase'].groupby('channel')['user_id'].nunique()

out = pd.DataFrame({'visitors': visitors, 'buyers': buyers}).fillna(0).astype(int).reset_index()
out['conversion_pct'] = (out['buyers'] / out['visitors'] * 100).round(1)
out = out.sort_values('conversion_pct', ascending=False)
out.to_csv('funnel.csv', index=False)
""",
    oracle=sql("""
        SELECT channel, COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN user_id END) AS visitors,
               COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN user_id END) AS buyers,
               ROUND(100.0 * COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN user_id END)
                     / COUNT(DISTINCT CASE WHEN event_type = 'visit' THEN user_id END), 1) AS conversion_pct
        FROM events GROUP BY channel ORDER BY conversion_pct DESC"""),
    hints=["Filter to one event type at a time, then groupby('channel')['user_id'].nunique().",
           "Put the two counts side by side in one frame: pd.DataFrame({'visitors': visitors, 'buyers': buyers}) lines them up by channel.",
           "Divide, multiply by 100, round to 1 decimal, and sort by conversion_pct descending."],
    wrong=[("count_events", _FUN + "v = ev[ev['event_type'] == 'visit'].groupby('channel').size()\nb = ev[ev['event_type'] == 'purchase'].groupby('channel').size()\no = pd.DataFrame({'visitors': v, 'buyers': b}).reset_index()\no['conversion_pct'] = (o['buyers'] / o['visitors'] * 100).round(1)\no.sort_values('conversion_pct', ascending=False).to_csv('funnel.csv', index=False)\n"),
           ("cart_rate", _FUN + "v = ev[ev['event_type'] == 'visit'].groupby('channel')['user_id'].nunique()\nb = ev[ev['event_type'] == 'cart'].groupby('channel')['user_id'].nunique()\no = pd.DataFrame({'visitors': v, 'buyers': b}).reset_index()\no['conversion_pct'] = (o['buyers'] / o['visitors'] * 100).round(1)\no.sort_values('conversion_pct', ascending=False).to_csv('funnel.csv', index=False)\n"),
           ("all_users", _FUN + "v = ev.groupby('channel')['user_id'].nunique()\nb = ev[ev['event_type'] == 'purchase'].groupby('channel')['user_id'].nunique()\no = pd.DataFrame({'visitors': v, 'buyers': b}).reset_index()\no['conversion_pct'] = (o['buyers'] / o['visitors'] * 100).round(2)\no.sort_values('conversion_pct', ascending=False).to_csv('funnel.csv', index=False)\n")],
)

# ================================================================ latest row per key
TICKETS = ("ticket_updates.csv", ["update_id", "ticket_id", "priority", "status", "updated_at"],
           "One row per status change of a support ticket, in no particular order. <code>status</code> is <code>open</code>, <code>in_progress</code>, <code>waiting</code>, or <code>closed</code>. "
           "A ticket keeps one priority. Two updates of a ticket can share a timestamp, and then the larger <code>update_id</code> is the later one.")
_LATEST = "import pandas as pd\nt = pd.read_csv('ticket_updates.csv')\n"
_LATEST_SAVE = "o = last[last['status'] == 'closed']\no = last.drop(o.index).groupby('priority').size().reset_index(name='open_tickets')\no.sort_values(['open_tickets', 'priority'], ascending=[False, True]).to_csv('open_tickets.csv', index=False)\n"

T_LATEST = table_task(
    id="q-latest", module=2, title="Tickets that are still open", story="Support", minutes=10,
    inputs=ticket_updates(), output="open_tickets.csv", columns=["priority", "open_tickets"], key="priority", ints=["open_tickets"],
    what="priority", order_hint="Sort by open_tickets, largest first, then by priority, A to Z.",
    values_hint="Reduce the table to one row per ticket first: its latest update, with update_id as the tie-break.",
    desc=f"""<p>A support team logs every status change of a ticket. The current status of a ticket is the status of its latest update.</p>
    {files(TICKETS)}
    <h3>Your task</h3>
    <p>Count the tickets whose current status is not <code>closed</code>, for each priority.</p>
    {spec([("priority", "text", "The priority"), ("open_tickets", "whole number", "The tickets of that priority whose latest status is not closed")],
          "Sort by <code>open_tickets</code>, largest first, then by <code>priority</code>, A to Z.")}
    <p>Save the table as <code>open_tickets.csv</code>.</p>""",
    solution="""
import pandas as pd

updates = pd.read_csv('ticket_updates.csv')

# The latest update of each ticket: sort by time, with update_id breaking ties, and keep the last row.
latest = updates.sort_values(['ticket_id', 'updated_at', 'update_id']).drop_duplicates('ticket_id', keep='last')
still_open = latest[latest['status'] != 'closed']
out = still_open.groupby('priority').size().reset_index(name='open_tickets')
out = out.sort_values(['open_tickets', 'priority'], ascending=[False, True])
out.to_csv('open_tickets.csv', index=False)
""",
    oracle=sql("""
        WITH l AS (SELECT ticket_id, priority, status, ROW_NUMBER() OVER (PARTITION BY ticket_id ORDER BY updated_at DESC, update_id DESC) AS rn
                   FROM ticket_updates)
        SELECT priority, COUNT(*) AS open_tickets FROM l WHERE rn = 1 AND status <> 'closed'
        GROUP BY priority ORDER BY open_tickets DESC, priority"""),
    hints=["The file is in no particular order, and each ticket has several rows. Find each ticket's latest row before you count anything.",
           "sort_values(['ticket_id', 'updated_at', 'update_id']).drop_duplicates('ticket_id', keep='last') keeps the latest update. The timestamps are text in a sortable form.",
           "Drop the closed tickets, then groupby('priority').size(). Sort by the count descending and the priority ascending."],
    wrong=[("ever_open", _LATEST + "o = t[t['status'] != 'closed'].groupby('priority')['ticket_id'].nunique().reset_index(name='open_tickets')\no.sort_values(['open_tickets', 'priority'], ascending=[False, True]).to_csv('open_tickets.csv', index=False)\n"),
           ("first_update", _LATEST + "last = t.sort_values(['ticket_id', 'updated_at', 'update_id']).drop_duplicates('ticket_id', keep='first')\n" + _LATEST_SAVE),
           ("no_tie_break", _LATEST + "last = t.sort_values(['ticket_id', 'updated_at', 'update_id'], ascending=[True, True, False]).drop_duplicates('ticket_id', keep='last')\n" + _LATEST_SAVE),
           ("file_order", _LATEST + "last = t.drop_duplicates('ticket_id', keep='last')\n" + _LATEST_SAVE)],
)


def exercises():
    return [T_FIRST, T_CHANGE, T_SHARE, T_QUARTERS, T_STREAK, T_RETENTION, T_SALARY, T_FUNNEL, T_LATEST]
