"""Drills: short tasks that each practice one pattern the four questions lean on.

They sit on their own page, outside the plan and the Library. Each is 3 to 6 minutes, on a small data set, with the
same checks as a full task: the file, the columns, one row per key, whole numbers, every value, and the row order.
"""
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

import ex_eda
import ex_query
from common import cols, file_list
from tabletask import frames_task, spec, table_task

DRILLS = []


def drill(maker, **kw):
    ex = maker(**kw)
    ex["drill"] = True
    DRILLS.append(ex)
    return ex


def files(*items):
    return "<h3>Files</h3>" + file_list(*items)


# =====================================================================================================
# Question 1: exploratory analysis, on the hotel bookings
# =====================================================================================================
HOTEL = {"bookings.csv": ex_eda.H["bookings.csv"].sample(1200, random_state=93).sort_index().reset_index(drop=True)}     # a smaller file: drills load fast
BOOK = ex_eda.BOOKINGS
HSTORY = "<p>A hotel group shares its bookings for 2024.</p>"
LOAD = "import pandas as pd\n\nb = pd.read_csv('bookings.csv')\n"
RATE = "b['rate'] = b['nightly_rate'].str.replace('SGD ', '').str.replace(',', '').astype(float)\n"


def long_save(names, decimals):
    return (f"pd.DataFrame({{'metric': {names!r}, 'value': [round(float(v), {decimals}) for v in vals]}})"
            ".to_csv(OUT, index=False)\n")


def metric_rows(rows):
    body = "".join(f"<tr><td><code>{n}</code></td><td>{m}</td></tr>" for n, m in rows)
    return f'<table class="schema"><thead><tr><th>metric</th><th>value</th></tr></thead><tbody>{body}</tbody></table>'


# ---- shares ----------------------------------------------------------------------------------------
SHARE_NAMES = ["cancelled_pct", "no_show_pct", "children_pct", "long_stay_pct"]


def o_shares(d):
    b = d["bookings"]
    v = [100 * (b["status"] == "Cancelled").mean(), 100 * (b["status"] == "No-show").mean(), 100 * (b["children"] > 0).mean(),
         100 * (b["nights"] >= 7).mean()]
    return pd.DataFrame({"metric": SHARE_NAMES, "value": np.round(v, 1)})


def v_shares(c, k, s):
    return LOAD + f"vals = [(b['status'] == 'Cancelled').mean() * {c}, (b['status'] == 'No-show').mean() * {c}, {k}, {s}]\n" + long_save(SHARE_NAMES, 1).replace("OUT", "'shares.csv'")


drill(table_task, id="d-shares", module=1, title="Percentages, not fractions", story="Hotels", minutes=4,
      inputs=HOTEL, output="shares.csv", columns=["metric", "value"], key="metric", decimals={"value": 1}, what="metric",
      values_hint="A share is the mean of a True/False column. Multiply by 100 for a percentage.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      <p>Save <code>shares.csv</code> with two columns, <code>metric</code> and <code>value</code>, and these four rows. Each value is a percentage of all bookings, from 0 to 100, rounded to 1 decimal.</p>
      {metric_rows([("cancelled_pct", "Bookings with the status <code>Cancelled</code>"), ("no_show_pct", "Bookings with the status <code>No-show</code>"),
                    ("children_pct", "Bookings with at least one child"), ("long_stay_pct", "Bookings of 7 nights or more")])}""",
      solution=LOAD + """
# The mean of a True/False column is the share of True rows.
vals = [(b['status'] == 'Cancelled').mean() * 100,
        (b['status'] == 'No-show').mean() * 100,
        (b['children'] > 0).mean() * 100,
        (b['nights'] >= 7).mean() * 100]
out = pd.DataFrame({'metric': ['cancelled_pct', 'no_show_pct', 'children_pct', 'long_stay_pct'], 'value': vals})
out['value'] = out['value'].round(1)
out.to_csv('shares.csv', index=False)
""",
      oracle=o_shares,
      hints=["(b['status'] == 'Cancelled') is a True/False column. Its mean() is the share of cancelled bookings.",
             "Multiply each share by 100. 7 nights or more is b['nights'] >= 7.",
             "Build a two-column frame with the four names in metric, round value to 1 decimal, and save with index=False."],
      wrong=[("fraction", v_shares(1, "(b['children'] > 0).mean()", "(b['nights'] >= 7).mean()")),
             ("child_count", v_shares(100, "b['children'].mean() * 100", "(b['nights'] >= 7).mean() * 100")),
             ("more_than_seven", v_shares(100, "(b['children'] > 0).mean() * 100", "(b['nights'] > 7).mean() * 100"))])

# ---- numbers stored as text ---------------------------------------------------------------------
RATE_NAMES = ["min_rate", "median_rate", "max_rate"]


def o_rates(d):
    r = ex_eda.rate_of(d["bookings"])
    return pd.DataFrame({"metric": RATE_NAMES, "value": np.round([r.min(), r.median(), r.max()], 2)})


drill(table_task, id="d-text-numbers", module=1, title="Numbers stored as text", story="Hotels", minutes=4,
      inputs=HOTEL, output="rates.csv", columns=["metric", "value"], key="metric", decimals={"value": 2}, what="metric",
      values_hint="Convert nightly_rate to numbers first. The largest text is not the largest number: 'SGD 999.00' sorts after 'SGD 1,240.50'.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      <p>Over all bookings, find the lowest, the median, and the highest nightly rate. Save <code>rates.csv</code> with two columns, <code>metric</code> and <code>value</code>, and the rows <code>min_rate</code>, <code>median_rate</code>, and <code>max_rate</code>, rounded to 2 decimals.</p>""",
      solution=LOAD + """
# 'SGD 1,240.50' -> 1240.5: drop the prefix and the thousands comma, then convert
rate = b['nightly_rate'].str.replace('SGD ', '').str.replace(',', '').astype(float)
vals = [rate.min(), rate.median(), rate.max()]
out = pd.DataFrame({'metric': ['min_rate', 'median_rate', 'max_rate'], 'value': vals}).round(2)
out.to_csv('rates.csv', index=False)
""",
      oracle=o_rates,
      hints=["nightly_rate is text. min() and max() of text compare letter by letter, so the answer looks right and isn't.",
             "Chain .str.replace('SGD ', '') and .str.replace(',', ''), then .astype(float).",
             "min(), median(), and max() of the numeric column, then a two-column frame rounded to 2 decimals."],
      wrong=[("text_max", LOAD + RATE + "t = b['nightly_rate'].str.replace('SGD ', '').str.replace(',', '')\nvals = [b['rate'].min(), b['rate'].median(), float(t.max())]\n" + long_save(RATE_NAMES, 2).replace("OUT", "'rates.csv'")),
             ("completed_only", LOAD + RATE + "c = b[b['status'] == 'Completed']\nvals = [c['rate'].min(), c['rate'].median(), c['rate'].max()]\n" + long_save(RATE_NAMES, 2).replace("OUT", "'rates.csv'")),
             ("mean_for_median", LOAD + RATE + "vals = [b['rate'].min(), b['rate'].mean(), b['rate'].max()]\n" + long_save(RATE_NAMES, 2).replace("OUT", "'rates.csv'"))])

# ---- one row per group ----------------------------------------------------------------------------
def o_channels(d):
    b = d["bookings"]
    g = b.groupby("channel").agg(bookings=("booking_id", "size"), avg_nights=("nights", "mean"),
                                 cancel_pct=("status", lambda s: 100 * (s == "Cancelled").mean())).reset_index()
    return g.round({"avg_nights": 2, "cancel_pct": 1}).sort_values("bookings", ascending=False)


CH_HEAD = LOAD + "b['cancelled'] = (b['status'] == 'Cancelled') * 100\n"
drill(table_task, id="d-group-agg", module=1, title="One row per group", story="Hotels", minutes=5,
      inputs=HOTEL, output="channel_summary.csv", columns=["channel", "bookings", "avg_nights", "cancel_pct"], key="channel",
      decimals={"avg_nights": 2, "cancel_pct": 1}, ints=["bookings"], what="channel", order_hint="Sort by bookings, largest first.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      {spec([("channel", "text", "The booking channel"), ("bookings", "whole number", "The number of bookings"),
             ("avg_nights", "number", "The mean of <code>nights</code>"), ("cancel_pct", "number", "The percentage of the channel's bookings with the status <code>Cancelled</code>")],
            "Sort by <code>bookings</code>, largest first.", "Round <code>avg_nights</code> to 2 decimals and <code>cancel_pct</code> to 1.")}
      <p>Save the table as <code>channel_summary.csv</code>.</p>""",
      solution=LOAD + """
b['cancelled'] = (b['status'] == 'Cancelled') * 100     # 0 or 100, so its mean is a percentage
out = b.groupby('channel').agg(bookings=('booking_id', 'size'),
                               avg_nights=('nights', 'mean'),
                               cancel_pct=('cancelled', 'mean')).reset_index()
out = out.round({'avg_nights': 2, 'cancel_pct': 1}).sort_values('bookings', ascending=False)
out.to_csv('channel_summary.csv', index=False)
""",
      oracle=o_channels,
      hints=["Named aggregation builds the table in one call: .agg(bookings=('booking_id', 'size'), ...).",
             "A 0-or-100 column turns the cancellation rate into a mean.",
             "reset_index() brings channel back as a column. Then round and sort by bookings descending."],
      wrong=[("cancel_count", CH_HEAD + "o = b.groupby('channel').agg(bookings=('booking_id', 'size'), avg_nights=('nights', 'mean'), cancel_pct=('cancelled', 'sum')).reset_index()\no.round({'avg_nights': 2, 'cancel_pct': 1}).sort_values('bookings', ascending=False).to_csv('channel_summary.csv', index=False)\n"),
             ("unsorted", CH_HEAD + "o = b.groupby('channel').agg(bookings=('booking_id', 'size'), avg_nights=('nights', 'mean'), cancel_pct=('cancelled', 'mean')).reset_index()\no.round({'avg_nights': 2, 'cancel_pct': 1}).to_csv('channel_summary.csv', index=False)\n"),
             ("index_saved", CH_HEAD + "o = b.groupby('channel').agg(bookings=('booking_id', 'size'), avg_nights=('nights', 'mean'), cancel_pct=('cancelled', 'mean'))\no.round({'avg_nights': 2, 'cancel_pct': 1}).sort_values('bookings', ascending=False).reset_index().to_csv('channel_summary.csv')\n")])

# ---- bands ----------------------------------------------------------------------------------------
STAYS = ["1-2 nights", "3-6 nights", "7+ nights"]


def o_bands(d):
    n = d["bookings"]["nights"]
    band = np.select([n <= 2, n <= 6], STAYS[:2], STAYS[2])
    c = pd.Series(band).value_counts().reindex(STAYS)
    return pd.DataFrame({"band": STAYS, "bookings": c.to_numpy(), "share_pct": np.round(100 * c.to_numpy() / c.sum(), 1)})


BAND_SAVE = "c = b['band'].value_counts().reindex(labels)\no = pd.DataFrame({'band': labels, 'bookings': c.values})\no['share_pct'] = (o['bookings'] / o['bookings'].sum() * 100).round(1)\no.to_csv('stay_bands.csv', index=False)\n"
BAND_HEAD = LOAD + "labels = ['1-2 nights', '3-6 nights', '7+ nights']\n"
drill(table_task, id="d-bands", module=1, title="Bands with pd.cut", story="Hotels", minutes=5,
      inputs=HOTEL, output="stay_bands.csv", columns=["band", "bookings", "share_pct"], key="band", decimals={"share_pct": 1},
      ints=["bookings"], what="band", order_hint="Keep the bands in the order of the task.",
      values_hint="Check the edges: by default pd.cut includes the right edge, so bins=[0, 2, 6, 99] gives 1-2, 3-6, and 7 or more.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      <p>Put every booking in one of three bands of <code>nights</code>: <code>1-2 nights</code>, <code>3-6 nights</code>, and <code>7+ nights</code>.</p>
      {spec([("band", "text", "The band, spelled as above"), ("bookings", "whole number", "The bookings in the band"),
             ("share_pct", "number", "The band's percentage of all bookings")],
            "Keep the bands in the order above.", "Round <code>share_pct</code> to 1 decimal.")}
      <p>Save the table as <code>stay_bands.csv</code>.</p>""",
      solution=BAND_HEAD + """
# (0, 2] is 1 or 2 nights, (2, 6] is 3 to 6, and (6, 99] is 7 or more: the right edge is in the band
b['band'] = pd.cut(b['nights'], bins=[0, 2, 6, 99], labels=labels)
counts = b['band'].value_counts().reindex(labels)      # back to the order of the task
out = pd.DataFrame({'band': labels, 'bookings': counts.values})
out['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)
out.to_csv('stay_bands.csv', index=False)
""",
      oracle=o_bands,
      hints=["pd.cut(b['nights'], bins=[0, 2, 6, 99], labels=labels) assigns each row a band.",
             "value_counts() sorts by count. reindex(labels) puts the bands back in order.",
             "The share is bookings divided by the total, times 100, rounded to 1 decimal."],
      wrong=[("left_edges", BAND_HEAD + "b['band'] = pd.cut(b['nights'], bins=[0, 2, 6, 99], labels=labels, right=False)\n" + BAND_SAVE),
             ("first_edge", BAND_HEAD + "b['band'] = pd.cut(b['nights'], bins=[1, 2, 6, 99], labels=labels)\n" + BAND_SAVE),
             ("fraction", BAND_HEAD + "b['band'] = pd.cut(b['nights'], bins=[0, 2, 6, 99], labels=labels)\n" + BAND_SAVE.replace(" * 100).round(1)", ").round(1)"))])

# ---- shares inside each group -------------------------------------------------------------------
STATUSES = ["Cancelled", "Completed", "No-show"]


def o_mix(d):
    t = pd.crosstab(d["bookings"]["channel"], d["bookings"]["status"], normalize="index").mul(100).round(1)
    return t.reset_index()[["channel"] + STATUSES]


MIX = LOAD + "t = (T).mul(100).round(1).reset_index()\nt.columns.name = None\nt.to_csv('status_mix.csv', index=False)\n"
drill(table_task, id="d-crosstab", module=1, title="Shares inside each group", story="Hotels", minutes=5,
      inputs=HOTEL, output="status_mix.csv", columns=["channel"] + STATUSES, key="channel", decimals={s: 1 for s in STATUSES},
      what="channel", order_hint="Sort by channel, A to Z.",
      values_hint="Each row is one channel and adds up to 100: normalize='index'.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      <p>For each channel, show how its bookings split across the three statuses, as percentages of that channel's bookings. Each row adds up to 100.</p>
      {spec([("channel", "text", "The channel"), ("Cancelled", "number", "The percentage of the channel's bookings that were cancelled"),
             ("Completed", "number", "The same for Completed"), ("No-show", "number", "The same for No-show")],
            "Sort by <code>channel</code>, A to Z.", "Round to 1 decimal.")}
      <p>Save the table as <code>status_mix.csv</code>.</p>""",
      solution=LOAD + """
# normalize='index' makes each row add up to 1
mix = pd.crosstab(b['channel'], b['status'], normalize='index') * 100
mix = mix.round(1).reset_index()
mix.columns.name = None
mix.to_csv('status_mix.csv', index=False)
""",
      oracle=o_mix,
      hints=["pd.crosstab(b['channel'], b['status']) counts each pair.",
             "normalize='index' divides each row by its total. normalize='columns' divides each column instead.",
             "Multiply by 100, round to 1 decimal, and reset_index() so that channel is a column."],
      wrong=[("by_column", MIX.replace("T", "pd.crosstab(b['channel'], b['status'], normalize='columns')")),
             ("whole_table", MIX.replace("T", "pd.crosstab(b['channel'], b['status'], normalize=True)")),
             ("counts", MIX.replace("(T).mul(100)", "pd.crosstab(b['channel'], b['status'])"))])

# ---- a chart ------------------------------------------------------------------------------------
def o_monthly(d):
    m = d["bookings"]["check_in"].str[:7].value_counts().sort_index()
    return pd.DataFrame({"month": m.index, "bookings": m.to_numpy()})


MON_HEAD = "import matplotlib.pyplot as plt\nimport pandas as pd\n\nb = pd.read_csv('bookings.csv')\n"
drill(table_task, id="d-chart", module=1, title="Save a chart", story="Hotels", minutes=5,
      inputs=HOTEL, output="monthly.csv", columns=["month", "bookings"], key="month", ints=["bookings"], what="month",
      chart="monthly.png", order_hint="Sort by month, January first.", starter="import matplotlib.pyplot as plt\nimport pandas as pd\n\n",
      values_hint="Count the bookings by check-in month: the first seven characters of check_in.",
      desc=f"""{HSTORY}{files(BOOK)}
      <h3>Your task</h3>
      {spec([("month", "text", "The check-in month, in the form <code>2024-03</code>"), ("bookings", "whole number", "The bookings that check in that month")],
            "Sort by <code>month</code>, January first.", "", "Also save a line chart of <code>bookings</code> by month as <code>monthly.png</code>.")}
      <p>Save the table as <code>monthly.csv</code>.</p>""",
      solution=MON_HEAD + """
b['month'] = b['check_in'].str[:7]
out = b.groupby('month').size().reset_index(name='bookings')    # groupby sorts by month
out.to_csv('monthly.csv', index=False)

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(out['month'], out['bookings'], marker='o')
ax.set_title('Bookings by check-in month')
ax.set_ylabel('Bookings')
ax.tick_params(axis='x', rotation=45)
fig.tight_layout()
fig.savefig('monthly.png')      # plt.show() alone saves nothing
""",
      oracle=o_monthly,
      hints=["The month is b['check_in'].str[:7]. groupby('month').size() counts the rows and sorts by month.",
             "reset_index(name='bookings') turns the counts into a two-column frame.",
             "fig, ax = plt.subplots(), then ax.plot(x, y), then fig.savefig('monthly.png')."],
      wrong=[("booked_month", MON_HEAD + "b['month'] = b['booked_on'].str[:7]\no = b.groupby('month').size().reset_index(name='bookings')\no.to_csv('monthly.csv', index=False)\nfig, ax = plt.subplots()\nax.plot(o['month'], o['bookings'])\nfig.savefig('monthly.png')\n"),
             ("show_only", MON_HEAD + "b['month'] = b['check_in'].str[:7]\no = b.groupby('month').size().reset_index(name='bookings')\no.to_csv('monthly.csv', index=False)\nfig, ax = plt.subplots()\nax.plot(o['month'], o['bookings'])\n"),
             ("by_count", MON_HEAD + "b['month'] = b['check_in'].str[:7]\nc = b['month'].value_counts()\no = pd.DataFrame({'month': c.index, 'bookings': c.values})\no.to_csv('monthly.csv', index=False)\nfig, ax = plt.subplots()\nax.plot(o['month'], o['bookings'])\nfig.savefig('monthly.png')\n")])

# =====================================================================================================
# Question 2: querying and retrieval, on the bookstore
# =====================================================================================================
SHOP = ex_query.SHOP
BSTORY = "<p>An online bookstore sells to shops, schools, and libraries in five countries.</p>"
CUST, ORD = ex_query.CUSTOMERS, ex_query.ORDERS
QLOAD = "import pandas as pd\n\no = pd.read_csv('orders.csv')\n"
QLOAD2 = "import pandas as pd\n\nc = pd.read_csv('customers.csv')\no = pd.read_csv('orders.csv')\n"


def done_orders(d):
    o = d["orders"]
    return o[o["status"] == "completed"]


# ---- a date window ---------------------------------------------------------------------------------
def o_topq2(d):
    o = done_orders(d)
    o = o[(o["order_date"] >= "2024-04-01") & (o["order_date"] <= "2024-06-30")]
    return o.sort_values(["amount", "order_id"], ascending=[False, True]).head(5)[["order_id", "customer_id", "order_date", "amount"]]


TOP_SAVE = "w.sort_values(['amount', 'order_id'], ascending=[False, True]).head(5)[['order_id', 'customer_id', 'order_date', 'amount']].to_csv('top_q2.csv', index=False)\n"
drill(table_task, id="d-window", module=2, title="Top 5 inside a date window", story="Bookstore", minutes=4,
      inputs=SHOP, output="top_q2.csv", columns=["order_id", "customer_id", "order_date", "amount"], key="order_id",
      ints=["order_id", "customer_id"], what="order", order_hint="Sort by amount, largest first, then order_id, smallest first.",
      values_hint="Both ends of the window are included, and only completed orders count.",
      desc=f"""{BSTORY}{files(ORD)}
      <h3>Your task</h3>
      <p>Find the 5 largest <code>completed</code> orders dated from 1 April to 30 June 2024, both days included.</p>
      {spec([("order_id", "whole number", "The order"), ("customer_id", "whole number", "Its customer"), ("order_date", "text", "Its date, as in the file"),
             ("amount", "number", "Its amount")], "Sort by <code>amount</code>, largest first. Break ties by <code>order_id</code>, smallest first.")}
      <p>Save the table as <code>top_q2.csv</code>.</p>""",
      solution=QLOAD + """
completed = o[o['status'] == 'completed']
# Dates in the form 2024-06-30 compare correctly as text. <= keeps the last day.
window = completed[(completed['order_date'] >= '2024-04-01') & (completed['order_date'] <= '2024-06-30')]
top = window.sort_values(['amount', 'order_id'], ascending=[False, True]).head(5)
top[['order_id', 'customer_id', 'order_date', 'amount']].to_csv('top_q2.csv', index=False)
""",
      oracle=ex_query.sql("""SELECT order_id, customer_id, order_date, amount FROM orders WHERE status = 'completed'
                             AND order_date BETWEEN '2024-04-01' AND '2024-06-30' ORDER BY amount DESC, order_id LIMIT 5"""),
      hints=["Filter on status first, then on order_date with >= and <=.",
             "sort_values(['amount', 'order_id'], ascending=[False, True]) sorts and breaks ties.",
             "head(5) keeps the first five rows. Keep the four columns of the spec."],
      wrong=[("any_status", QLOAD + "w = o[(o['order_date'] >= '2024-04-01') & (o['order_date'] <= '2024-06-30')]\n" + TOP_SAVE),
             ("whole_year", QLOAD + "w = o[o['status'] == 'completed']\n" + TOP_SAVE),
             ("smallest", QLOAD + "w = o[(o['status'] == 'completed') & (o['order_date'] >= '2024-04-01') & (o['order_date'] <= '2024-06-30')]\nw.sort_values(['amount', 'order_id']).head(5)[['order_id', 'customer_id', 'order_date', 'amount']].to_csv('top_q2.csv', index=False)\n")])

# ---- groups above a bar ----------------------------------------------------------------------------
def o_big(d):
    g = done_orders(d).groupby("customer_id")["amount"].agg(n_orders="size", total="sum").reset_index()
    g = g[g["total"] >= 500].copy()
    g["total"] = g["total"].round(2)
    return g.sort_values("total", ascending=False)


BIG_SAVE = "g = g[g['total'] >= 500]\ng.assign(total=g['total'].round(2)).sort_values('total', ascending=False).to_csv('big_customers.csv', index=False)\n"
drill(table_task, id="d-having", module=2, title="Groups above a bar", story="Bookstore", minutes=4,
      inputs=SHOP, output="big_customers.csv", columns=["customer_id", "n_orders", "total"], key="customer_id",
      decimals={"total": 2}, ints=["customer_id", "n_orders"], what="customer", order_hint="Sort by total, largest first.",
      fewer="Sum each customer's completed orders first, then keep the totals of 500 or more.",
      more="Count only completed orders, and keep only the customers whose total reaches 500.",
      desc=f"""{BSTORY}{files(ORD)}
      <h3>Your task</h3>
      <p>List the customers whose <code>completed</code> orders add up to 500 or more.</p>
      {spec([("customer_id", "whole number", "The customer"), ("n_orders", "whole number", "Their completed orders"), ("total", "number", "The sum of their amounts")],
            "Sort by <code>total</code>, largest first.", "Round <code>total</code> to 2 decimals.")}
      <p>Save the table as <code>big_customers.csv</code>.</p>""",
      solution=QLOAD + """
completed = o[o['status'] == 'completed']
per_customer = completed.groupby('customer_id')['amount'].agg(n_orders='size', total='sum').reset_index()
big = per_customer[per_customer['total'] >= 500].copy()      # filter after the groupby: SQL's HAVING
big['total'] = big['total'].round(2)
big.sort_values('total', ascending=False).to_csv('big_customers.csv', index=False)
""",
      oracle=o_big,
      hints=["Group the completed orders by customer_id, with .agg(n_orders='size', total='sum') on amount.",
             "Filter the grouped table, not the orders: a filter on single orders asks a different question.",
             "Round total to 2 decimals and sort it descending."],
      wrong=[("any_status", QLOAD + "g = o.groupby('customer_id')['amount'].agg(n_orders='size', total='sum').reset_index()\n" + BIG_SAVE),
             ("order_filter", QLOAD + "w = o[(o['status'] == 'completed') & (o['amount'] >= 500)]\ng = w.groupby('customer_id')['amount'].agg(n_orders='size', total='sum').reset_index()\ng.assign(total=g['total'].round(2)).sort_values('total', ascending=False).to_csv('big_customers.csv', index=False)\n"),
             ("over", QLOAD + "g = o[o['status'] == 'completed'].groupby('customer_id')['amount'].agg(n_orders='size', total='sum').reset_index()\ng = g[g['total'] > 700]\ng.assign(total=g['total'].round(2)).sort_values('total', ascending=False).to_csv('big_customers.csv', index=False)\n")])

# ---- keep the zeros ---------------------------------------------------------------------------------
def o_returns(d):
    c = d["customers"]
    n = d["orders"][d["orders"]["status"] == "returned"].groupby("customer_id").size()
    return c[["customer_id", "name"]].assign(n_returned=c["customer_id"].map(n).fillna(0).astype(int))


drill(table_task, id="d-left-zero", module=2, title="Keep the customers with none", story="Bookstore", minutes=5,
      inputs=SHOP, output="returns.csv", columns=["customer_id", "name", "n_returned"], key="customer_id",
      ints=["customer_id", "n_returned"], what="customer", order_hint="Sort by customer_id, smallest first.",
      fewer="Start from customers.csv and left-join the counts, so that customers with no returns stay.",
      desc=f"""{BSTORY}{files(CUST, ORD)}
      <h3>Your task</h3>
      <p>For every customer in <code>customers.csv</code>, count the orders with the status <code>returned</code>. A customer with none gets 0.</p>
      {spec([("customer_id", "whole number", "The customer"), ("name", "text", "Their name"), ("n_returned", "whole number", "Their returned orders")],
            "Sort by <code>customer_id</code>, smallest first.")}
      <p>Save the table as <code>returns.csv</code>.</p>""",
      solution=QLOAD2 + """
counts = o[o['status'] == 'returned'].groupby('customer_id').size().reset_index(name='n_returned')
out = c[['customer_id', 'name']].merge(counts, on='customer_id', how='left')    # every customer stays
out['n_returned'] = out['n_returned'].fillna(0).astype(int)                     # no match is NaN: make it 0
out.sort_values('customer_id').to_csv('returns.csv', index=False)
""",
      oracle=o_returns,
      hints=["Count the returned orders per customer_id first.",
             "Merge onto customers with how='left'. The default inner join drops the customers with no returns.",
             "A customer with no match gets NaN, which makes the column float. fillna(0) and then astype(int)."],
      wrong=[("inner", QLOAD2 + "n = o[o['status'] == 'returned'].groupby('customer_id').size().reset_index(name='n_returned')\nc[['customer_id', 'name']].merge(n, on='customer_id').sort_values('customer_id').to_csv('returns.csv', index=False)\n"),
             ("float_count", QLOAD2 + "n = o[o['status'] == 'returned'].groupby('customer_id').size().reset_index(name='n_returned')\nr = c[['customer_id', 'name']].merge(n, on='customer_id', how='left')\nr['n_returned'] = r['n_returned'].fillna(0)\nr.sort_values('customer_id').to_csv('returns.csv', index=False)\n"),
             ("all_orders", QLOAD2 + "n = o.groupby('customer_id').size().reset_index(name='n_returned')\nr = c[['customer_id', 'name']].merge(n, on='customer_id', how='left')\nr['n_returned'] = r['n_returned'].fillna(0).astype(int)\nr.sort_values('customer_id').to_csv('returns.csv', index=False)\n")])

# ---- rows with no match ---------------------------------------------------------------------------
def o_quiet(d):
    o = done_orders(d)
    active = set(o.loc[o["order_date"] >= "2024-07-01", "customer_id"])
    c = d["customers"]
    return c[~c["customer_id"].isin(active)][["customer_id", "name"]].sort_values("customer_id")


drill(table_task, id="d-anti", module=2, title="No order in the second half", story="Bookstore", minutes=4,
      inputs=SHOP, output="quiet.csv", columns=["customer_id", "name"], key="customer_id", ints=["customer_id"], what="customer",
      order_hint="Sort by customer_id, smallest first.",
      fewer="Customers who never ordered at all belong in the list too. Start from customers.csv.",
      more="A customer with a completed order on or after 1 July 2024 is active, so leave them out.",
      desc=f"""{BSTORY}{files(CUST, ORD)}
      <h3>Your task</h3>
      <p>Marketing wants to win back quiet customers. List every customer with no <code>completed</code> order dated 1 July 2024 or later, including customers who never ordered.</p>
      {spec([("customer_id", "whole number", "The customer"), ("name", "text", "Their name")], "Sort by <code>customer_id</code>, smallest first.")}
      <p>Save the table as <code>quiet.csv</code>.</p>""",
      solution=QLOAD2 + """
recent = o[(o['status'] == 'completed') & (o['order_date'] >= '2024-07-01')]
active = recent['customer_id'].unique()
quiet = c[~c['customer_id'].isin(active)]            # ~ keeps the rows NOT in the set
quiet[['customer_id', 'name']].sort_values('customer_id').to_csv('quiet.csv', index=False)
""",
      oracle=o_quiet,
      hints=["First collect the customer_id values of the active customers: completed orders from 2024-07-01 on.",
             "~c['customer_id'].isin(active) keeps everyone else, including customers with no orders at all.",
             "A left join with indicator=True and a filter on '_merge' == 'left_only' does the same."],
      wrong=[("never_ordered", QLOAD2 + "q = c[~c['customer_id'].isin(o['customer_id'])]\nq[['customer_id', 'name']].sort_values('customer_id').to_csv('quiet.csv', index=False)\n"),
             ("any_status", QLOAD2 + "a = o.loc[o['order_date'] >= '2024-07-01', 'customer_id']\nq = c[~c['customer_id'].isin(a)]\nq[['customer_id', 'name']].sort_values('customer_id').to_csv('quiet.csv', index=False)\n"),
             ("from_orders", QLOAD2 + "d = o[o['status'] == 'completed']\nlast = d.groupby('customer_id')['order_date'].max()\nq = last[last < '2024-07-01'].index\nc[c['customer_id'].isin(q)][['customer_id', 'name']].sort_values('customer_id').to_csv('quiet.csv', index=False)\n")])

# ---- top 2 inside each group ----------------------------------------------------------------------
def o_country(d):
    r = done_orders(d).merge(d["customers"], on="customer_id").groupby(["country", "customer_id"])["amount"].sum().reset_index(name="revenue")
    r = r.sort_values(["country", "revenue"], ascending=[True, False])
    r["rank"] = r.groupby("country").cumcount() + 1
    r = r[r["rank"] <= 2].copy()
    r["revenue"] = r["revenue"].round(2)
    return r


CTRY = QLOAD2 + "r = o[o['status'] == 'completed'].merge(c, on='customer_id').groupby(['country', 'customer_id'])['amount'].sum().reset_index(name='revenue')\n"
CTRY_SAVE = "r = r[r['rank'] <= 2].sort_values(['country', 'rank'])\nr.assign(revenue=r['revenue'].round(2)).to_csv('top_by_country.csv', index=False)\n"
drill(table_task, id="d-rank", module=2, title="Top 2 inside each group", story="Bookstore", minutes=5,
      inputs=SHOP, output="top_by_country.csv", columns=["country", "customer_id", "revenue", "rank"], key=["country", "rank"],
      decimals={"revenue": 2}, ints=["customer_id", "rank"], what="row", order_hint="Sort by country, then rank.",
      values_hint="Rank inside each country, from the largest revenue down.",
      desc=f"""{BSTORY}{files(CUST, ORD)}
      <h3>Your task</h3>
      <p>For each country, find the two customers with the most revenue from <code>completed</code> orders.</p>
      {spec([("country", "text", "The country"), ("customer_id", "whole number", "The customer"), ("revenue", "number", "Their completed revenue"),
             ("rank", "whole number", "1 for the top customer of the country, 2 for the next")],
            "Sort by <code>country</code>, then <code>rank</code>.", "Round <code>revenue</code> to 2 decimals.")}
      <p>Save the table as <code>top_by_country.csv</code>.</p>""",
      solution=QLOAD2 + """
completed = o[o['status'] == 'completed'].merge(c, on='customer_id')
rev = completed.groupby(['country', 'customer_id'])['amount'].sum().reset_index(name='revenue')
rev = rev.sort_values(['country', 'revenue'], ascending=[True, False])
rev['rank'] = rev.groupby('country').cumcount() + 1          # 1, 2, 3 inside each country
top = rev[rev['rank'] <= 2].copy()
top['revenue'] = top['revenue'].round(2)
top.to_csv('top_by_country.csv', index=False)
""",
      oracle=o_country,
      hints=["Join the completed orders to customers for the country, then sum amount by country and customer_id.",
             "Sort by country and revenue descending. groupby('country').cumcount() + 1 numbers the rows inside each country.",
             "groupby('country')['revenue'].rank(ascending=False, method='first') also works. Keep rank <= 2."],
      wrong=[("global_rank", CTRY + "r['rank'] = r['revenue'].rank(ascending=False, method='first').astype(int)\n" + CTRY_SAVE),
             ("smallest", CTRY + "r = r.sort_values(['country', 'revenue'])\nr['rank'] = r.groupby('country').cumcount() + 1\n" + CTRY_SAVE),
             ("any_status", QLOAD2 + "r = o.merge(c, on='customer_id').groupby(['country', 'customer_id'])['amount'].sum().reset_index(name='revenue').sort_values(['country', 'revenue'], ascending=[True, False])\nr['rank'] = r.groupby('country').cumcount() + 1\n" + CTRY_SAVE)])

# ---- running total and the row before -------------------------------------------------------------
def o_history(d):
    h = done_orders(d).sort_values(["customer_id", "order_date", "order_id"]).copy()
    g = h.groupby("customer_id")["amount"]
    h["running_total"] = g.cumsum().round(2)
    h["prev_amount"] = g.shift(1)
    return h[["customer_id", "order_id", "order_date", "amount", "running_total", "prev_amount"]]


HIST = QLOAD + "h = o[o['status'] == 'completed']\n"
HIST_SAVE = "h[['customer_id', 'order_id', 'order_date', 'amount', 'running_total', 'prev_amount']].to_csv('history.csv', index=False)\n"
drill(table_task, id="d-running", module=2, title="Running totals and the row before", story="Bookstore", minutes=5,
      inputs=SHOP, output="history.csv", columns=["customer_id", "order_id", "order_date", "amount", "running_total", "prev_amount"],
      key="order_id", decimals={"running_total": 2, "prev_amount": 2}, ints=["customer_id", "order_id"], what="order",
      order_hint="Sort by customer_id, then order_date, then order_id.",
      values_hint="Sort first, then compute inside each customer with groupby: cumsum() for the running total and shift(1) for the order before.",
      desc=f"""{BSTORY}{files(ORD)}
      <h3>Your task</h3>
      <p>List every <code>completed</code> order with each customer's running total and the amount of their previous completed order. The file is in no particular order.</p>
      {spec([("customer_id", "whole number", "The customer"), ("order_id", "whole number", "The order"), ("order_date", "text", "Its date"),
             ("amount", "number", "Its amount"), ("running_total", "number", "The customer's completed amounts up to and including this order"),
             ("prev_amount", "number", "The amount of the customer's previous completed order. Empty for their first.")],
            "Sort by <code>customer_id</code>, then <code>order_date</code>, then <code>order_id</code>.", "Round the two new columns to 2 decimals.")}
      <p>Save the table as <code>history.csv</code>.</p>""",
      solution=QLOAD + """
h = o[o['status'] == 'completed'].sort_values(['customer_id', 'order_date', 'order_id'])
by_customer = h.groupby('customer_id')['amount']
h['running_total'] = by_customer.cumsum().round(2)      # restarts for each customer
h['prev_amount'] = by_customer.shift(1)                 # the row before, inside the customer
h[['customer_id', 'order_id', 'order_date', 'amount', 'running_total', 'prev_amount']].to_csv('history.csv', index=False)
""",
      oracle=o_history,
      hints=["Sort by customer_id, order_date, and order_id before anything else.",
             "h.groupby('customer_id')['amount'].cumsum() restarts the total for each customer.",
             "groupby(...).shift(1) reads the previous row of the same customer. The first one is NaN, and stays empty in the file."],
      wrong=[("unsorted", HIST + "g = h.groupby('customer_id')['amount']\nh = h.assign(running_total=g.cumsum().round(2), prev_amount=g.shift(1)).sort_values(['customer_id', 'order_date', 'order_id'])\n" + HIST_SAVE),
             ("one_total", HIST + "h = h.sort_values(['customer_id', 'order_date', 'order_id'])\nh['running_total'] = h['amount'].cumsum().round(2)\nh['prev_amount'] = h.groupby('customer_id')['amount'].shift(1)\n" + HIST_SAVE),
             ("next_order", HIST + "h = h.sort_values(['customer_id', 'order_date', 'order_id'])\ng = h.groupby('customer_id')['amount']\nh['running_total'] = g.cumsum().round(2)\nh['prev_amount'] = g.shift(-1)\n" + HIST_SAVE)])

# =====================================================================================================
# Question 3: cleaning and preprocessing, on a gym's members
# =====================================================================================================
def gym():
    rng = np.random.default_rng(93001)
    n = 400
    df = pd.DataFrame({
        "member_id": np.arange(1001, 1001 + n),
        "age": rng.integers(18, 75, n).astype(float),
        "income": np.round(rng.lognormal(8.2, 0.45, n), 0),
        "plan": rng.choice(["Basic", "Plus", "Max"], n, p=[.5, .3, .2]),
        "size": rng.choice(["S", "M", "L", "XL"], n, p=[.2, .35, .3, .15]),
        "visits": rng.poisson(6, n),
    })
    df.loc[rng.random(n) < .1, "age"] = np.nan
    big = rng.random(n) < .03
    df.loc[big, "income"] = df.loc[big, "income"] * 8
    tr, te = df.iloc[:300].reset_index(drop=True), df.iloc[300:].reset_index(drop=True)
    te.loc[te.index[::17], "plan"] = "Family"                      # a plan that train never saw
    return tr, te


GTR, GTE = gym()
GSTORY = "<p>A gym chain prepares member data for a churn model. The data is split into a train set and a test set.</p>"
OUTS = ["processed_train.csv", "processed_test.csv"]
LEAK = "<p>Learn every statistic on train, and apply it to both files. Keep every row and the row order.</p>"
GLOAD = "import pandas as pd\n\ntr = pd.read_csv('data/train.csv')\nte = pd.read_csv('data/test.csv')\n"
SAVE2 = "tr[COLS].to_csv('processed_train.csv', index=False)\nte[COLS].to_csv('processed_test.csv', index=False)\n"


def gym_files(columns, note=""):
    return files(("data/train.csv", columns, note), ("data/test.csv", ["the same columns"]))


def gym_inputs(columns, plan_missing=False):
    tr, te = GTR[columns].copy(), GTE[columns].copy()
    if plan_missing:
        rng = np.random.default_rng(93002)
        tr.loc[rng.random(len(tr)) < .07, "plan"] = np.nan
        te = te.copy()
        te["plan"] = te["plan"].replace("Family", "Basic")
        te.loc[rng.random(len(te)) < .07, "plan"] = np.nan
    return {"data/train.csv": tr, "data/test.csv": te}


def both(f):
    """An oracle that applies f(split, train) to both files."""
    def run(d):
        tr = d["data/train.csv"]
        return {OUTS[0]: f(tr.copy(), tr), OUTS[1]: f(d["data/test.csv"].copy(), tr)}
    return run


# ---- impute --------------------------------------------------------------------------------------
IMP_COLS = ["member_id", "age", "plan", "visits"]


def f_impute(x, tr):
    return x.assign(age=x["age"].fillna(tr["age"].median()), plan=x["plan"].fillna(tr["plan"].mode()[0]))


IMP_SAVE = SAVE2.replace("COLS", repr(IMP_COLS))


def v_impute(age_te, plan_te):
    return (GLOAD + "m, p = tr['age'].median(), tr['plan'].mode()[0]\ntr['age'] = tr['age'].fillna(m)\ntr['plan'] = tr['plan'].fillna(p)\n"
            f"te['age'] = te['age'].fillna({age_te})\nte['plan'] = te['plan'].fillna({plan_te})\n" + IMP_SAVE)


drill(frames_task, id="d-impute", module=3, title="Fill with train statistics", story="Gym", minutes=4,
      inputs=gym_inputs(IMP_COLS, plan_missing=True), outputs=OUTS, columns=IMP_COLS, key="member_id", decimals={"age": 2},
      ints=["member_id", "visits"], values_hint="Both fill values come from train: the median age and the most frequent plan.",
      desc=f"""{GSTORY}{gym_files(IMP_COLS, "<code>age</code> and <code>plan</code> have missing values.")}
      <h3>Your task</h3>
      <ol><li>Fill the missing <code>age</code> values with the median age.</li><li>Fill the missing <code>plan</code> values with the most frequent plan.</li></ol>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with the same columns as the input.</p>""",
      solution=GLOAD + """
median_age = tr['age'].median()                  # learned on train
top_plan = tr['plan'].mode()[0]                  # mode() returns a Series: take the first value
for df in (tr, te):
    df['age'] = df['age'].fillna(median_age)
    df['plan'] = df['plan'].fillna(top_plan)
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', index=False)
""",
      oracle=both(f_impute),
      hints=["Compute the two fill values on train before you touch test.",
             "tr['plan'].mode()[0] is the most frequent value. mode() can return several, so take the first.",
             "fillna on each file with the same two values, then save both without the index."],
      wrong=[("test_median", v_impute("te['age'].median()", "p")),
             ("mean", GLOAD + "m, p = tr['age'].mean(), tr['plan'].mode()[0]\nfor d in (tr, te):\n    d['age'] = d['age'].fillna(m)\n    d['plan'] = d['plan'].fillna(p)\n" + IMP_SAVE),
             ("mode_series", GLOAD + "m, p = tr['age'].median(), tr['plan'].mode()\nfor d in (tr, te):\n    d['age'] = d['age'].fillna(m)\n    d['plan'] = d['plan'].fillna(p)\n" + IMP_SAVE)])

# ---- one-hot with train's levels -------------------------------------------------------------------
HOT_IN = ["member_id", "plan", "visits"]
HOT_OUT = ["member_id", "visits", "plan_Basic", "plan_Max", "plan_Plus"]


def f_onehot(x, tr):
    out = x[["member_id", "visits"]].copy()
    for lv in sorted(tr["plan"].unique()):
        out[f"plan_{lv}"] = (x["plan"] == lv).astype(int)
    return out


drill(frames_task, id="d-onehot", module=3, title="One-hot with train's levels", story="Gym", minutes=5,
      inputs=gym_inputs(HOT_IN), outputs=OUTS, columns=HOT_OUT, key="member_id", ints=HOT_OUT,
      names={"cols": "Columns match the spec, in order, in both files"},
      values_hint="A plan that train never saw gets 0 in every plan column.",
      desc=f"""{GSTORY}{gym_files(HOT_IN, "<code>plan</code> is <code>Basic</code>, <code>Plus</code>, or <code>Max</code> in train. Test also has <code>Family</code>, which train never saw.")}
      <h3>Your task</h3>
      <p>One-hot encode <code>plan</code> with the levels of train: one 0-or-1 column per level, named <code>plan_</code> plus the level, in alphabetical order. A test row with a level that train never saw gets 0 in every plan column. Drop the original <code>plan</code> column.</p>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with these columns, in this order: {cols(*HOT_OUT)}.</p>""",
      solution=GLOAD + """
from sklearn.preprocessing import OneHotEncoder

enc = OneHotEncoder(handle_unknown='ignore', sparse_output=False, dtype=int)
enc.fit(tr[['plan']])                                  # levels come from train only
names = enc.get_feature_names_out(['plan'])            # plan_Basic, plan_Max, plan_Plus
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    hot = pd.DataFrame(enc.transform(df[['plan']]), columns=names, index=df.index)
    pd.concat([df[['member_id', 'visits']], hot], axis=1).to_csv(out, index=False)
""",
      oracle=both(f_onehot), starter="import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\n\n",
      hints=["Fit the encoder on train only: OneHotEncoder(handle_unknown='ignore', sparse_output=False).",
             "get_feature_names_out(['plan']) gives plan_Basic, plan_Max, and plan_Plus, in alphabetical order.",
             "In pandas: pd.get_dummies(te['plan'], prefix='plan').reindex(columns=train_columns, fill_value=0) aligns test to train."],
      wrong=[("dummies_each", GLOAD + "for d, f in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):\n    pd.concat([d[['member_id', 'visits']], pd.get_dummies(d['plan'], prefix='plan', dtype=int)], axis=1).to_csv(f, index=False)\n"),
             ("fit_all", GLOAD + "lv = sorted(pd.concat([tr, te])['plan'].unique())\nfor d, f in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):\n    o = d[['member_id', 'visits']].copy()\n    for v in lv:\n        o['plan_' + v] = (d['plan'] == v).astype(int)\n    o.to_csv(f, index=False)\n"),
             ("unseen_basic", GLOAD + "te['plan'] = te['plan'].replace('Family', 'Basic')\nfor d, f in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):\n    o = d[['member_id', 'visits']].copy()\n    for v in ['Basic', 'Max', 'Plus']:\n        o['plan_' + v] = (d['plan'] == v).astype(int)\n    o.to_csv(f, index=False)\n")])

# ---- an ordinal mapping ------------------------------------------------------------------------------
ORD_COLS = ["member_id", "size", "visits"]
SIZES = {"S": 0, "M": 1, "L": 2, "XL": 3}
drill(frames_task, id="d-ordinal", module=3, title="Sizes in their order", story="Gym", minutes=3,
      inputs=gym_inputs(ORD_COLS), outputs=OUTS, columns=ORD_COLS, key="member_id", ints=ORD_COLS,
      values_hint="S is 0, M is 1, L is 2, and XL is 3. scikit-learn's default order is alphabetical, which puts L first.",
      desc=f"""{GSTORY}{gym_files(ORD_COLS, "<code>size</code> is the shirt size on file: <code>S</code>, <code>M</code>, <code>L</code>, or <code>XL</code>.")}
      <h3>Your task</h3>
      <p>Encode <code>size</code> as a number in its natural order: <code>S</code> is 0, <code>M</code> is 1, <code>L</code> is 2, and <code>XL</code> is 3.</p>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with the same columns as the input.</p>""",
      solution=GLOAD + """
order = {'S': 0, 'M': 1, 'L': 2, 'XL': 3}      # the order the task gives, not the alphabet
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['size'] = df['size'].map(order)
    df.to_csv(out, index=False)
""",
      oracle=both(lambda x, tr: x.assign(size=x["size"].map(SIZES))),
      hints=["A dict and Series.map() encode in any order you choose.",
             "OrdinalEncoder(categories=[['S', 'M', 'L', 'XL']]) does the same in scikit-learn.",
             "Without categories, OrdinalEncoder sorts the levels as text: L, M, S, XL."],
      wrong=[("alphabetical", GLOAD + "from sklearn.preprocessing import OrdinalEncoder\ne = OrdinalEncoder(dtype=int).fit(tr[['size']])\nfor d, f in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):\n    d['size'] = e.transform(d[['size']])[:, 0]\n    d.to_csv(f, index=False)\n"),
             ("one_based", GLOAD + "m = {'S': 1, 'M': 2, 'L': 3, 'XL': 4}\nfor d, f in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):\n    d['size'] = d['size'].map(m)\n    d.to_csv(f, index=False)\n")])

# ---- standard scaling --------------------------------------------------------------------------------
STD_COLS = ["member_id", "income", "visits"]


def f_std(x, tr):
    out = x.copy()
    for c in ["income", "visits"]:
        out[c] = ((x[c] - tr[c].mean()) / tr[c].std(ddof=0)).round(4)
    return out


STD_HEAD = GLOAD + "c2 = ['income', 'visits']\n"
drill(frames_task, id="d-standard", module=3, title="Standard scaling", story="Gym", minutes=4,
      inputs=gym_inputs(STD_COLS), outputs=OUTS, columns=STD_COLS, key="member_id", decimals={"income": 4, "visits": 4},
      ints=["member_id"], values_hint="Use train's mean and its population standard deviation (ddof=0), which is what StandardScaler uses.",
      desc=f"""{GSTORY}{gym_files(STD_COLS)}
      <h3>Your task</h3>
      <p>Standard-scale <code>income</code> and <code>visits</code>: subtract train's mean and divide by train's standard deviation, as scikit-learn's <code>StandardScaler</code> does. Round both to 4 decimals.</p>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with the same columns as the input.</p>""",
      solution=GLOAD + """
from sklearn.preprocessing import StandardScaler

cols = ['income', 'visits']
scaler = StandardScaler().fit(tr[cols])          # mean and population sd of train
tr[cols] = scaler.transform(tr[cols]).round(4)
te[cols] = scaler.transform(te[cols]).round(4)   # the test set only ever gets transform
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', index=False)
""",
      oracle=both(f_std), starter="import pandas as pd\nfrom sklearn.preprocessing import StandardScaler\n\n",
      hints=["Fit the scaler on train, then transform both files with it.",
             "StandardScaler divides by the population standard deviation, ddof=0. pandas' std() uses ddof=1.",
             "Assign the result back to the same two columns, round to 4 decimals, and save."],
      wrong=[("sample_sd", STD_HEAD + "m, s = tr[c2].mean(), tr[c2].std()\ntr[c2] = ((tr[c2] - m) / s).round(4)\nte[c2] = ((te[c2] - m) / s).round(4)\n" + SAVE2.replace("COLS", repr(STD_COLS))),
             ("fit_test", STD_HEAD + "from sklearn.preprocessing import StandardScaler\ntr[c2] = StandardScaler().fit_transform(tr[c2]).round(4)\nte[c2] = StandardScaler().fit_transform(te[c2]).round(4)\n" + SAVE2.replace("COLS", repr(STD_COLS))),
             ("fit_all", STD_HEAD + "a = pd.concat([tr, te])\nm, s = a[c2].mean(), a[c2].std(ddof=0)\ntr[c2] = ((tr[c2] - m) / s).round(4)\nte[c2] = ((te[c2] - m) / s).round(4)\n" + SAVE2.replace("COLS", repr(STD_COLS)))])

# ---- cap outliers, then min-max --------------------------------------------------------------------
CLIP_COLS = ["member_id", "income"]


def f_clip(x, tr):
    lo, hi = tr["income"].quantile(.01), tr["income"].quantile(.99)
    c, ct = x["income"].clip(lo, hi), tr["income"].clip(lo, hi)
    return x.assign(income=((c - ct.min()) / (ct.max() - ct.min())).round(4))


CLIP_HEAD = GLOAD + "lo, hi = tr['income'].quantile(0.01), tr['income'].quantile(0.99)\n"
CLIP_SAVE = SAVE2.replace("COLS", repr(CLIP_COLS))
drill(frames_task, id="d-clip", module=3, title="Cap outliers, then min-max", story="Gym", minutes=5,
      inputs=gym_inputs(CLIP_COLS), outputs=OUTS, columns=CLIP_COLS, key="member_id", decimals={"income": 4}, ints=["member_id"],
      values_hint="Cap first, at train's 1st and 99th percentiles. Then scale with the minimum and maximum of the capped train column.",
      desc=f"""{GSTORY}{gym_files(CLIP_COLS, "A few incomes are extreme.")}
      <h3>Your task</h3>
      <ol><li>Cap <code>income</code> at the 1st and 99th percentiles of train: lower values become the 1st percentile, higher values the 99th.</li>
      <li>Min-max scale the capped <code>income</code> with the minimum and maximum of the capped train column, so train runs from 0 to 1.</li></ol>
      <p>Use pandas' default quantile method. Round to 4 decimals. {LEAK[3:-4]}</p>
      <p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with the same columns as the input.</p>""",
      solution=GLOAD + """
lo, hi = tr['income'].quantile(0.01), tr['income'].quantile(0.99)      # train's caps
tr['income'] = tr['income'].clip(lo, hi)
te['income'] = te['income'].clip(lo, hi)
mn, mx = tr['income'].min(), tr['income'].max()                         # after capping
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['income'] = ((df['income'] - mn) / (mx - mn)).round(4)
    df.to_csv(out, index=False)
""",
      oracle=both(f_clip),
      hints=["quantile(0.01) and quantile(0.99) of train's income are the caps. Series.clip(lower, upper) applies them.",
             "Take the minimum and maximum after capping, from train.",
             "(x - min) / (max - min) with train's numbers, on both files. Test values can fall outside 0 to 1."],
      wrong=[("test_caps", GLOAD + "for d in (tr, te):\n    d['income'] = d['income'].clip(d['income'].quantile(0.01), d['income'].quantile(0.99))\nmn, mx = tr['income'].min(), tr['income'].max()\nfor d in (tr, te):\n    d['income'] = ((d['income'] - mn) / (mx - mn)).round(4)\n" + CLIP_SAVE),
             ("scale_first", CLIP_HEAD + "mn, mx = tr['income'].min(), tr['income'].max()\nfor d in (tr, te):\n    d['income'] = ((d['income'].clip(lo, hi) - mn) / (mx - mn)).round(4)\n" + CLIP_SAVE),
             ("no_cap", GLOAD + "mn, mx = tr['income'].min(), tr['income'].max()\nfor d in (tr, te):\n    d['income'] = ((d['income'] - mn) / (mx - mn)).round(4)\n" + CLIP_SAVE)])

# ---- log and quartile bands ------------------------------------------------------------------------
LOG_IN = ["member_id", "income"]
LOG_OUT = ["member_id", "income_log", "income_band"]


def f_log(x, tr):
    edges = tr["income"].quantile([.25, .5, .75]).tolist()
    band = pd.cut(x["income"], [-np.inf] + edges + [np.inf], labels=False).astype(int)
    return pd.DataFrame({"member_id": x["member_id"], "income_log": np.log1p(x["income"]).round(4), "income_band": band})


LOG_SAVE = SAVE2.replace("COLS", repr(LOG_OUT))
drill(frames_task, id="d-logbins", module=3, title="Log and quartile bands", story="Gym", minutes=5,
      inputs=gym_inputs(LOG_IN), outputs=OUTS, columns=LOG_OUT, key="member_id", decimals={"income_log": 4},
      ints=["member_id", "income_band"], values_hint="The band edges are train's quartiles, used for both files. qcut on test would learn new edges.",
      desc=f"""{GSTORY}{gym_files(LOG_IN)}
      <h3>Your task</h3>
      <ol><li><code>income_log</code>: the natural log of 1 plus <code>income</code>, rounded to 4 decimals.</li>
      <li><code>income_band</code>: 0, 1, 2, or 3, the quartile of train's <code>income</code> that the row falls in. The edges are train's 25th, 50th, and 75th percentiles, and a value on an edge goes in the lower band. Values below or above train's range go in band 0 or band 3.</li></ol>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with these columns, in this order: {cols(*LOG_OUT)}.</p>""",
      solution=GLOAD + """
import numpy as np

edges = tr['income'].quantile([0.25, 0.5, 0.75]).tolist()        # train's quartiles
bins = [-np.inf] + edges + [np.inf]                              # open ends catch any test value
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['income_log'] = np.log1p(df['income']).round(4)
    df['income_band'] = pd.cut(df['income'], bins=bins, labels=False)   # right edge included
    df[['member_id', 'income_log', 'income_band']].to_csv(out, index=False)
""",
      oracle=both(f_log), starter="import numpy as np\nimport pandas as pd\n\n",
      hints=["np.log1p(x) is log(1 + x), and it handles 0.",
             "Take the three edges from train with quantile([0.25, 0.5, 0.75]), and add -np.inf and np.inf at the ends.",
             "pd.cut(..., bins=bins, labels=False) returns 0 to 3. Use the same bins for train and test."],
      wrong=[("qcut_each", GLOAD + "import numpy as np\nfor d in (tr, te):\n    d['income_log'] = np.log1p(d['income']).round(4)\n    d['income_band'] = pd.qcut(d['income'], 4, labels=False)\n" + LOG_SAVE),
             ("plain_log", GLOAD + "import numpy as np\ne = [-np.inf] + tr['income'].quantile([0.25, 0.5, 0.75]).tolist() + [np.inf]\nfor d in (tr, te):\n    d['income_log'] = np.log(d['income']).round(4)\n    d['income_band'] = pd.cut(d['income'], e, labels=False)\n" + LOG_SAVE),
             ("edges_from_all", GLOAD + "import numpy as np\na = pd.concat([tr, te])\ne = [-np.inf] + a['income'].quantile([0.25, 0.5, 0.75]).tolist() + [np.inf]\nfor d in (tr, te):\n    d['income_log'] = np.log1p(d['income']).round(4)\n    d['income_band'] = pd.cut(d['income'], e, labels=False)\n" + LOG_SAVE)])

# ---- duplicates and the latest record -------------------------------------------------------------
def members():
    rng = np.random.default_rng(93003)
    n = 150
    day = pd.Timestamp("2024-01-01")
    base = pd.DataFrame({"member_id": np.arange(2001, 2001 + n), "plan": rng.choice(["Basic", "Plus", "Max"], n, p=[.5, .3, .2]),
                         "updated_at": [day + pd.Timedelta(minutes=int(m)) for m in rng.integers(0, 120 * 24 * 60, n)]})
    upd = base.sample(40, random_state=1).copy()
    upd["plan"] = upd["plan"].map({"Basic": "Plus", "Plus": "Max", "Max": "Basic"})
    upd["updated_at"] = upd["updated_at"] + pd.to_timedelta(rng.integers(1, 60 * 24 * 60, len(upd)), unit="min")
    dup = pd.concat([base.sample(20, random_state=2), upd.sample(5, random_state=3)])
    df = pd.concat([base, upd, dup]).sample(frac=1, random_state=4).reset_index(drop=True)
    df["updated_at"] = df["updated_at"].dt.strftime("%Y-%m-%d %H:%M")
    return df


MEM = members()
DSTORY = "<p>A gym chain exported its member records twice by mistake, and members who changed plan have one row per change.</p>"
DLOAD = "import pandas as pd\n\nm = pd.read_csv('members.csv')\n"
DSAVE = "x.sort_values('member_id').to_csv('members_clean.csv', index=False)\n"


def o_dedupe(d):
    best = {}
    for r in d["members"].itertuples(index=False):
        if r.member_id not in best or r.updated_at > best[r.member_id].updated_at:
            best[r.member_id] = r
    return pd.DataFrame([best[k] for k in sorted(best)])


drill(table_task, id="d-dedupe", module=3, title="Duplicates and the latest record", story="Gym", minutes=4,
      inputs={"members.csv": MEM}, output="members_clean.csv", columns=["member_id", "plan", "updated_at"], key="member_id",
      ints=["member_id"], what="member", order_hint="Sort by member_id, smallest first.",
      more="Keep one row per member: the one with the latest updated_at. drop_duplicates() alone only removes rows that match in every column.",
      values_hint="Keep each member's latest row, by updated_at. The file is in no particular order, so sort before you keep the last one.",
      desc=f"""{DSTORY}{files(("members.csv", ["member_id", "plan", "updated_at"], "Some rows appear twice. <code>updated_at</code> is text such as <code>2024-03-05 14:22</code>. The rows are in no particular order."))}
      <h3>Your task</h3>
      <p>Keep one row per member: the row with the latest <code>updated_at</code>. Save it as <code>members_clean.csv</code> with the same three columns, sorted by <code>member_id</code>, smallest first.</p>""",
      solution=DLOAD + """
m = m.drop_duplicates()                                          # exact copies from the double export
# Text dates in the form 2024-03-05 14:22 sort in time order. Sort, then keep each member's last row.
latest = m.sort_values('updated_at').drop_duplicates('member_id', keep='last')
latest.sort_values('member_id').to_csv('members_clean.csv', index=False)
""",
      oracle=o_dedupe,
      hints=["drop_duplicates() removes rows that match in every column. A member who changed plan still has two different rows.",
             "Sort by updated_at, then drop_duplicates('member_id', keep='last') keeps each member's latest row.",
             "m.loc[m.groupby('member_id')['updated_at'].idxmax()] does the same once updated_at is a datetime."],
      wrong=[("exact_only", DLOAD + "x = m.drop_duplicates()\n" + DSAVE),
             ("file_order", DLOAD + "x = m.drop_duplicates('member_id', keep='last')\n" + DSAVE),
             ("oldest", DLOAD + "x = m.sort_values('updated_at').drop_duplicates('member_id', keep='first')\n" + DSAVE)])

# ---- text typed by hand -------------------------------------------------------------------------------
def signups():
    rng = np.random.default_rng(93004)
    forms = {"Singapore": ["Singapore", "singapore", "SINGAPORE", " Singapore", "Singapore ", "SG", "sg"],
             "Kuala Lumpur": ["Kuala Lumpur", "kuala lumpur", "KUALA LUMPUR", "Kuala lumpur ", "KL", " kl"],
             "Bangkok": ["Bangkok", "bangkok", " BANGKOK", "Bangkok  "],
             "Jakarta": ["Jakarta", "jakarta", "JAKARTA ", " Jakarta"]}
    cities = rng.choice(list(forms), 260, p=[.4, .25, .2, .15])
    typed = [str(rng.choice(forms[c])) for c in cities]
    df = pd.DataFrame({"signup_id": np.arange(301, 301 + len(typed)), "city": typed})
    df.loc[rng.choice(len(df), 9, replace=False), "city"] = "   "
    df.loc[rng.choice(len(df), 7, replace=False), "city"] = np.nan
    return df


SIGN = signups()
TLOAD = "import numpy as np\nimport pandas as pd\n\ns = pd.read_csv('signups.csv')\n"
TSAVE = "c = city.value_counts().rename_axis('city').reset_index(name='signups')\nc.sort_values(['signups', 'city'], ascending=[False, True]).to_csv('city_counts.csv', index=False)\n"


def o_tidy(d):
    n = {}
    for v in d["signups"]["city"]:
        t = v.strip().lower() if isinstance(v, str) else ""
        t = {"sg": "singapore", "kl": "kuala lumpur", "": "unknown"}.get(t, t)
        name = " ".join(w.capitalize() for w in t.split())
        n[name] = n.get(name, 0) + 1
    rows = sorted(n.items(), key=lambda kv: (-kv[1], kv[0]))
    return pd.DataFrame(rows, columns=["city", "signups"])


drill(table_task, id="d-tidy-text", module=3, title="Text typed by hand", story="Signups", minutes=5,
      inputs={"signups.csv": SIGN}, output="city_counts.csv", columns=["city", "signups"], key="city", ints=["signups"], what="city",
      order_hint="Sort by signups, largest first, then city, A to Z.",
      more="Each city should appear once. Strip the spaces, fix the case, and map the short forms before you count.",
      fewer="Keep an Unknown row for the empty and blank cities.",
      desc=f"""<p>A sign-up form lets people type their city, and they type it every which way.</p>
      {files(("signups.csv", ["signup_id", "city"], "<code>city</code> has stray spaces, mixed case, the short forms <code>SG</code> and <code>KL</code> in any case, blanks, and empty cells."))}
      <h3>Your task</h3>
      <ol><li>Clean <code>city</code>: strip the spaces and write each name in title case, such as <code>Kuala Lumpur</code>.</li>
      <li>Map the short forms: <code>SG</code> is <code>Singapore</code> and <code>KL</code> is <code>Kuala Lumpur</code>, in any case.</li>
      <li>Empty and blank cities become <code>Unknown</code>.</li></ol>
      {spec([("city", "text", "The cleaned city"), ("signups", "whole number", "The sign-ups from that city")],
            "Sort by <code>signups</code>, largest first. Break ties by <code>city</code>, A to Z.")}
      <p>Save the table as <code>city_counts.csv</code>.</p>""",
      solution=TLOAD + """
city = s['city'].str.strip().str.title()                          # ' kuala lumpur' -> 'Kuala Lumpur'
city = city.replace({'Sg': 'Singapore', 'Kl': 'Kuala Lumpur'})    # title case turned SG into Sg
city = city.replace('', np.nan).fillna('Unknown')                 # blanks are '' after strip, empty cells are NaN
counts = city.value_counts().rename_axis('city').reset_index(name='signups')
counts.sort_values(['signups', 'city'], ascending=[False, True]).to_csv('city_counts.csv', index=False)
""",
      oracle=o_tidy, starter="import numpy as np\nimport pandas as pd\n\n",
      hints=["Chain .str.strip() and .str.title() on the column. Missing cells stay NaN.",
             "After title case, SG is Sg and KL is Kl, so map those spellings with replace().",
             "A blank city is '' after strip. Turn it into NaN with replace('', np.nan), then fillna('Unknown')."],
      wrong=[("no_strip", TLOAD + "city = s['city'].str.title().replace({'Sg': 'Singapore', 'Kl': 'Kuala Lumpur'}).replace('', np.nan).fillna('Unknown')\n" + TSAVE),
             ("upper_map", TLOAD + "city = s['city'].str.strip().str.title().replace({'SG': 'Singapore', 'KL': 'Kuala Lumpur'}).replace('', np.nan).fillna('Unknown')\n" + TSAVE),
             ("blanks_kept", TLOAD + "city = s['city'].str.strip().str.title().replace({'Sg': 'Singapore', 'Kl': 'Kuala Lumpur'}).fillna('Unknown')\n" + TSAVE)])


# =====================================================================================================
# Question 4: machine learning, on a churn data set. Every answer here is exact, so the checks can compare numbers.
# =====================================================================================================
def churn():
    rng = np.random.default_rng(94001)
    n = 1000
    tenure = rng.integers(1, 72, n)
    fee = np.round(rng.uniform(15, 110, n), 2)
    calls = rng.poisson(1.5, n)
    plan = rng.choice(["Basic", "Plus", "Max"], n, p=[.45, .35, .2])
    age = rng.integers(18, 80, n).astype(float)
    z = -1.2 - 0.05 * tenure + 0.018 * fee + 0.55 * calls + 0.4 * (plan == "Basic") + rng.normal(0, 1, n)
    y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    df = pd.DataFrame({"customer_id": np.arange(50001, 50001 + n), "tenure": tenure, "monthly_fee": fee, "support_calls": calls,
                       "plan": plan, "age": age, "churn": y})
    df.loc[rng.random(n) < .06, "age"] = np.nan
    df.loc[rng.random(n) < .04, "plan"] = np.nan
    return df


CH = churn()
TRAIN, TEST = CH.iloc[:800].reset_index(drop=True), CH.iloc[800:].reset_index(drop=True)
CSTORY = "<p>A subscription business wants to predict which customers leave (<code>churn</code> is 1).</p>"
CH_FILE = ("train.csv", ["customer_id", "tenure", "monthly_fee", "support_calls", "plan", "age", "churn"],
           "<code>plan</code> and <code>age</code> have missing values. <code>churn</code> is 1 for a customer who left.")

# ---- a stratified split ------------------------------------------------------------------------------
def o_split(d):
    df = d["train"]
    a, b = train_test_split(df, test_size=0.25, stratify=df["churn"], random_state=42)
    return pd.DataFrame({"part": ["train", "test"], "rows": [len(a), len(b)], "churn_pct": np.round([100 * a["churn"].mean(), 100 * b["churn"].mean()], 2)})


SPLIT = "import pandas as pd\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv('train.csv')\n"
SPLIT_SAVE = "pd.DataFrame({'part': ['train', 'test'], 'rows': [len(a), len(b)], 'churn_pct': [round(a['churn'].mean() * 100, 2), round(b['churn'].mean() * 100, 2)]}).to_csv('split.csv', index=False)\n"
drill(table_task, id="d-split", module=4, title="A stratified split", story="Churn", minutes=4,
      inputs={"train.csv": TRAIN}, output="split.csv", columns=["part", "rows", "churn_pct"], key="part", decimals={"churn_pct": 2},
      ints=["rows"], what="part", order_hint="Keep the rows in the order train, test.",
      values_hint="test_size=0.25, stratify on churn, random_state=42. Stratifying keeps the churn rate the same in both parts.",
      desc=f"""{CSTORY}{files(CH_FILE)}
      <h3>Your task</h3>
      <p>Split <code>train.csv</code> into a training part and a test part with scikit-learn's <code>train_test_split</code>: 25% for test, stratified on <code>churn</code>, with <code>random_state=42</code>.</p>
      {spec([("part", "text", "<code>train</code> or <code>test</code>"), ("rows", "whole number", "The rows in the part"),
             ("churn_pct", "number", "The percentage of the part's rows with churn 1")], "Two rows: train first, then test.", "Round <code>churn_pct</code> to 2 decimals.")}
      <p>Save the table as <code>split.csv</code>.</p>""",
      solution=SPLIT + """
train, test = train_test_split(df, test_size=0.25, stratify=df['churn'], random_state=42)
out = pd.DataFrame({'part': ['train', 'test'],
                    'rows': [len(train), len(test)],
                    'churn_pct': [train['churn'].mean() * 100, test['churn'].mean() * 100]})
out['churn_pct'] = out['churn_pct'].round(2)
out.to_csv('split.csv', index=False)
""",
      oracle=o_split, starter="import pandas as pd\nfrom sklearn.model_selection import train_test_split\n\n",
      hints=["train_test_split(df, test_size=0.25, stratify=df['churn'], random_state=42) returns two frames.",
             "stratify keeps the share of churners the same in both parts. Without it, the shares drift apart.",
             "The churn rate is the mean of the 0-or-1 column, times 100."],
      wrong=[("no_stratify", SPLIT + "a, b = train_test_split(df, test_size=0.25, random_state=42)\n" + SPLIT_SAVE),
             ("twenty_pct", SPLIT + "a, b = train_test_split(df, test_size=0.2, stratify=df['churn'], random_state=42)\n" + SPLIT_SAVE)])

# ---- metrics from scores --------------------------------------------------------------------------------
def val_scores():
    rng = np.random.default_rng(94002)
    n = 500
    y = (rng.random(n) < .3).astype(int)
    p = np.clip(np.round(rng.beta(2, 5, n) + .35 * y, 2), 0, 1)
    return pd.DataFrame({"customer_id": np.arange(60001, 60001 + n), "churn": y, "score": p})


VS = val_scores()
VS_FILE = ("val_scores.csv", ["customer_id", "churn", "score"], "<code>churn</code> is the truth. <code>score</code> is a model's probability of churn, rounded to 2 decimals, so some scores are exactly 0.5.")
MET = ["accuracy", "precision", "recall", "f1", "roc_auc"]


def o_metrics(d):
    v = d["val_scores"]
    pred = (v["score"] >= 0.5).astype(int)
    vals = [accuracy_score(v["churn"], pred), precision_score(v["churn"], pred), recall_score(v["churn"], pred), f1_score(v["churn"], pred),
            roc_auc_score(v["churn"], v["score"])]
    return pd.DataFrame({"metric": MET, "value": np.round(vals, 3)})


METH = "import pandas as pd\nfrom sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score\n\nv = pd.read_csv('val_scores.csv')\ny = v['churn']\n"
METS = "vals = [accuracy_score(y, p), precision_score(y, p), recall_score(y, p), f1_score(y, p), roc_auc_score(y, AUC)]\n" + long_save(MET, 3).replace("OUT", "'metrics.csv'")
assert ((VS["score"] == .5).sum() > 0)
drill(table_task, id="d-metrics", module=4, title="Metrics from scores", story="Churn", minutes=4,
      inputs={"val_scores.csv": VS}, output="metrics.csv", columns=["metric", "value"], key="metric", decimals={"value": 3}, what="metric",
      values_hint="Predict 1 when score >= 0.5. Accuracy to F1 use those labels. ROC AUC uses the scores themselves.",
      desc=f"""{CSTORY}{files(VS_FILE)}
      <h3>Your task</h3>
      <p>Turn the scores into labels: 1 when <code>score</code> is 0.5 or more, otherwise 0. Save <code>metrics.csv</code> with two columns, <code>metric</code> and <code>value</code>, and these rows, rounded to 3 decimals:</p>
      {metric_rows([("accuracy", "Accuracy of the labels"), ("precision", "Precision of the labels, for churn 1"), ("recall", "Recall of the labels"),
                    ("f1", "F1 of the labels"), ("roc_auc", "ROC AUC of the scores")])}""",
      solution=METH + """
pred = (v['score'] >= 0.5).astype(int)          # labels at the threshold, 0.5 included
vals = [accuracy_score(y, pred), precision_score(y, pred), recall_score(y, pred), f1_score(y, pred),
        roc_auc_score(y, v['score'])]           # AUC ranks the scores, so it takes them, not the labels
out = pd.DataFrame({'metric': ['accuracy', 'precision', 'recall', 'f1', 'roc_auc'], 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""",
      oracle=o_metrics, starter="import pandas as pd\nfrom sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score\n\n",
      hints=["(v['score'] >= 0.5).astype(int) gives the labels.",
             "Each metric takes (y_true, y_pred) in that order. Swapping them swaps precision and recall.",
             "roc_auc_score(y_true, scores) needs the scores. With labels it measures one threshold only."],
      wrong=[("strict", METH + "p = (v['score'] > 0.5).astype(int)\n" + METS.replace("AUC", "v['score']")),
             ("auc_labels", METH + "p = (v['score'] >= 0.5).astype(int)\n" + METS.replace("AUC", "p")),
             ("swapped", METH + "p = (v['score'] >= 0.5).astype(int)\nvals = [accuracy_score(y, p), precision_score(p, y), recall_score(p, y), f1_score(y, p), roc_auc_score(y, v['score'])]\n" + long_save(MET, 3).replace("OUT", "'metrics.csv'"))])

# ---- the lowest threshold for a precision bar -------------------------------------------------------
GRID = np.round(np.arange(0.05, 0.96, 0.05), 2)


def o_threshold(d):
    v = d["val_scores"]
    for t in GRID:
        pred = (v["score"] >= t).astype(int)
        if pred.sum() and precision_score(v["churn"], pred) >= 0.8:
            return pd.DataFrame({"metric": ["threshold", "precision", "recall"],
                                 "value": np.round([t, precision_score(v["churn"], pred), recall_score(v["churn"], pred)], 3)})


THR = "import numpy as np\nimport pandas as pd\nfrom sklearn.metrics import f1_score, precision_score, recall_score\n\nv = pd.read_csv('val_scores.csv')\ngrid = np.round(np.arange(0.05, 0.96, 0.05), 2)\n"
THR_SAVE = "p = (v['score'] >= t).astype(int)\nvals = [t, precision_score(v['churn'], p), recall_score(v['churn'], p)]\n" + long_save(["threshold", "precision", "recall"], 3).replace("OUT", "'threshold.csv'")
drill(table_task, id="d-threshold", module=4, title="The lowest threshold for a precision bar", story="Churn", minutes=5,
      inputs={"val_scores.csv": VS}, output="threshold.csv", columns=["metric", "value"], key="metric", decimals={"value": 3}, what="metric",
      values_hint="Scan from the lowest threshold up, and stop at the first one whose precision reaches 0.8. Lower thresholds keep more recall.",
      desc=f"""{CSTORY}{files(VS_FILE)}
      <h3>Your task</h3>
      <p>The model must flag churners with a precision of at least 0.80, and catch as many as it can. Try the thresholds 0.05, 0.10, and so on up to 0.95. A row is flagged when its score is at or above the threshold. Pick the <b>lowest</b> threshold whose precision is 0.80 or more.</p>
      <p>Save <code>threshold.csv</code> with two columns, <code>metric</code> and <code>value</code>, and the rows <code>threshold</code>, <code>precision</code>, and <code>recall</code> at that threshold, rounded to 3 decimals.</p>""",
      solution=THR + """
# Recall can only fall as the threshold rises, so the lowest threshold that clears the bar keeps the most recall.
for t in grid:
    flagged = (v['score'] >= t).astype(int)
    if flagged.sum() > 0 and precision_score(v['churn'], flagged) >= 0.80:
        break
vals = [t, precision_score(v['churn'], flagged), recall_score(v['churn'], flagged)]
out = pd.DataFrame({'metric': ['threshold', 'precision', 'recall'], 'value': vals}).round(3)
out.to_csv('threshold.csv', index=False)
""",
      oracle=o_threshold, starter="import numpy as np\nimport pandas as pd\nfrom sklearn.metrics import precision_score, recall_score\n\n",
      hints=["np.round(np.arange(0.05, 0.96, 0.05), 2) is the grid. Rounding avoids values like 0.15000000000000002.",
             "Loop from low to high, and break at the first threshold where precision_score(y, flagged) >= 0.80.",
             "Save the threshold you stopped at, with the precision and recall it gives."],
      wrong=[("highest", THR + "ok = [t for t in grid if (v['score'] >= t).sum() and precision_score(v['churn'], (v['score'] >= t).astype(int)) >= 0.8]\nt = ok[-1]\n" + THR_SAVE),
             ("best_f1", THR + "t = max(grid, key=lambda t: f1_score(v['churn'], (v['score'] >= t).astype(int)))\n" + THR_SAVE),
             ("default", THR + "t = 0.5\n" + THR_SAVE)])

# ---- cross-validate two models ---------------------------------------------------------------------
NUM = ["tenure", "monthly_fee", "support_calls"]


def o_cv(d):
    df = d["train"]
    X, y = df[NUM], df["churn"]
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
    rows = []
    for name, m in (("logistic", make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))),
                    ("tree", DecisionTreeClassifier(max_depth=4, random_state=0))):
        s = cross_val_score(m, X, y, cv=cv, scoring="roc_auc")
        rows.append([name, round(s.mean(), 3), round(s.std(), 3)])
    return pd.DataFrame(rows, columns=["model", "mean_auc", "std_auc"])


CVH = ("import pandas as pd\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import KFold, StratifiedKFold, cross_val_score\n"
       "from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.tree import DecisionTreeClassifier\n\n"
       "df = pd.read_csv('train.csv')\nX, y = df[['tenure', 'monthly_fee', 'support_calls']], df['churn']\n"
       "models = [('logistic', make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))), ('tree', DecisionTreeClassifier(max_depth=4, random_state=0))]\n")
CVS = "rows = []\nfor n, m in models:\n    s = cross_val_score(m, X, y, cv=CV, scoring='roc_auc')\n    rows.append([n, round(s.mean(), 3), round(STD, 3)])\npd.DataFrame(rows, columns=['model', 'mean_auc', 'std_auc']).to_csv('cv.csv', index=False)\n"
drill(table_task, id="d-cv", module=4, title="Cross-validate two models", story="Churn", minutes=6,
      inputs={"train.csv": TRAIN}, output="cv.csv", columns=["model", "mean_auc", "std_auc"], key="model", decimals={"mean_auc": 3, "std_auc": 3},
      what="model", order_hint="Keep the rows in the order logistic, tree.",
      values_hint="StratifiedKFold(n_splits=5, shuffle=True, random_state=0), scoring='roc_auc', and NumPy's std, which is the population one.",
      desc=f"""{CSTORY}{files(CH_FILE)}
      <h3>Your task</h3>
      <p>Compare two models on the columns <code>tenure</code>, <code>monthly_fee</code>, and <code>support_calls</code>, with 5-fold cross-validation scored by ROC AUC. Use <code>StratifiedKFold(n_splits=5, shuffle=True, random_state=0)</code>.</p>
      <ul><li><code>logistic</code>: a pipeline of <code>StandardScaler()</code> and <code>LogisticRegression(max_iter=1000)</code>.</li>
      <li><code>tree</code>: <code>DecisionTreeClassifier(max_depth=4, random_state=0)</code>.</li></ul>
      {spec([("model", "text", "<code>logistic</code> or <code>tree</code>"), ("mean_auc", "number", "The mean of the five fold scores"),
             ("std_auc", "number", "Their standard deviation, as NumPy's <code>std()</code> computes it")], "Two rows: logistic first, then tree.", "Round both numbers to 3 decimals.")}
      <p>Save the table as <code>cv.csv</code>.</p>""",
      solution=CVH + """
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)      # the same folds for both models
rows = []
for name, model in models:
    scores = cross_val_score(model, X, y, cv=cv, scoring='roc_auc')   # a NumPy array of 5 scores
    rows.append([name, round(scores.mean(), 3), round(scores.std(), 3)])
pd.DataFrame(rows, columns=['model', 'mean_auc', 'std_auc']).to_csv('cv.csv', index=False)
""",
      oracle=o_cv, starter=CVH.split("df = ")[0],
      hints=["Build the splitter once and pass it as cv=, so that both models see the same folds.",
             "cross_val_score(model, X, y, cv=cv, scoring='roc_auc') returns five scores.",
             "scores.std() on a NumPy array uses ddof=0. pd.Series(scores).std() would use ddof=1."],
      wrong=[("plain_kfold", CVH + CVS.replace("CV", "KFold(n_splits=5)").replace("STD", "s.std()")),
             ("sample_std", CVH + CVS.replace("CV", "StratifiedKFold(n_splits=5, shuffle=True, random_state=0)").replace("STD", "s.std(ddof=1)")),
             ("accuracy", CVH + CVS.replace("CV", "StratifiedKFold(n_splits=5, shuffle=True, random_state=0)").replace("STD", "s.std()").replace("'roc_auc'", "'accuracy'"))])

# ---- one pipeline for mixed columns -----------------------------------------------------------------
PIPE_FILES = {"train.csv": TRAIN, "test.csv": TEST.drop(columns="churn")}


def pipe_model():
    from sklearn.compose import ColumnTransformer
    from sklearn.impute import SimpleImputer
    from sklearn.preprocessing import OneHotEncoder
    from sklearn.pipeline import Pipeline
    prep = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), ["tenure", "monthly_fee", "support_calls", "age"]),
                              ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("hot", OneHotEncoder(handle_unknown="ignore"))]), ["plan"])])
    return Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000))])


def o_pipe(d):
    tr, te = d["train"], d["test"]
    m = pipe_model().fit(tr.drop(columns=["customer_id", "churn"]), tr["churn"])
    return pd.DataFrame({"customer_id": te["customer_id"], "churn_probability": np.round(m.predict_proba(te.drop(columns="customer_id"))[:, 1], 3)})


PIPE = ("import pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\n"
        "from sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n\n")
PIPE_RUN = ("tr = pd.read_csv('train.csv')\nte = pd.read_csv('test.csv')\nnum = ['tenure', 'monthly_fee', 'support_calls', 'age']\n"
            "prep = ColumnTransformer([('num', NUMPIPE, num), ('cat', Pipeline([('imp', SimpleImputer(strategy='most_frequent')), ('hot', OneHotEncoder(handle_unknown='ignore'))]), ['plan'])])\n"
            "m = Pipeline([('prep', prep), ('model', LogisticRegression(max_iter=1000))]).fit(tr.drop(columns=['customer_id', 'churn']), tr['churn'])\n"
            "pd.DataFrame({'customer_id': te['customer_id'], 'churn_probability': m.predict_proba(te.drop(columns='customer_id'))[:, 1].round(3)}).to_csv('predictions.csv', index=False)\n")
drill(table_task, id="d-pipeline", module=4, title="One pipeline for mixed columns", story="Churn", minutes=6,
      inputs=PIPE_FILES, output="predictions.csv", columns=["customer_id", "churn_probability"], key="customer_id",
      decimals={"churn_probability": 3}, ints=["customer_id"], what="test customer", order_hint="Keep the rows in the order of test.csv.",
      values_hint="Impute numbers with the median and scale them; impute plan with the most frequent value and one-hot it. Fit on train only.",
      desc=f"""{CSTORY}{files(CH_FILE, ("test.csv", ["customer_id", "tenure", "monthly_fee", "support_calls", "plan", "age"], "No churn column."))}
      <h3>Your task</h3>
      <p>Build one scikit-learn pipeline and fit it on train:</p>
      <ul><li>For <code>tenure</code>, <code>monthly_fee</code>, <code>support_calls</code>, and <code>age</code>: <code>SimpleImputer(strategy='median')</code>, then <code>StandardScaler()</code>.</li>
      <li>For <code>plan</code>: <code>SimpleImputer(strategy='most_frequent')</code>, then <code>OneHotEncoder(handle_unknown='ignore')</code>.</li>
      <li>Then <code>LogisticRegression(max_iter=1000)</code>.</li></ul>
      <p>Predict the probability of churn for each row of <code>test.csv</code>.</p>
      {spec([("customer_id", "whole number", "As in test.csv"), ("churn_probability", "number", "The model's probability that churn is 1")],
            "Keep the rows in the order of test.csv.", "Round to 3 decimals.")}
      <p>Save the table as <code>predictions.csv</code>.</p>""",
      solution=PIPE + """
train = pd.read_csv('train.csv')
test = pd.read_csv('test.csv')
numeric = ['tenure', 'monthly_fee', 'support_calls', 'age']

prep = ColumnTransformer([
    ('num', Pipeline([('impute', SimpleImputer(strategy='median')), ('scale', StandardScaler())]), numeric),
    ('cat', Pipeline([('impute', SimpleImputer(strategy='most_frequent')),
                      ('onehot', OneHotEncoder(handle_unknown='ignore'))]), ['plan']),
])
model = Pipeline([('prep', prep), ('model', LogisticRegression(max_iter=1000))])
model.fit(train.drop(columns=['customer_id', 'churn']), train['churn'])     # every step learns from train only

proba = model.predict_proba(test.drop(columns='customer_id'))[:, 1]         # column 1 is the class 1
pd.DataFrame({'customer_id': test['customer_id'], 'churn_probability': proba.round(3)}).to_csv('predictions.csv', index=False)
""",
      oracle=o_pipe, starter=PIPE,
      hints=["A ColumnTransformer sends each list of columns through its own small pipeline.",
             "Put the ColumnTransformer and the model in one Pipeline, then fit it on train without customer_id and churn.",
             "predict_proba returns one column per class. [:, 1] is the probability of churn 1."],
      wrong=[("no_scaling", PIPE + PIPE_RUN.replace("NUMPIPE", "SimpleImputer(strategy='median')")),
             ("class_zero", PIPE + PIPE_RUN.replace("NUMPIPE", "Pipeline([('imp', SimpleImputer(strategy='median')), ('sc', StandardScaler())])").replace("[:, 1]", "[:, 0]")),
             ("labels", PIPE + PIPE_RUN.replace("NUMPIPE", "Pipeline([('imp', SimpleImputer(strategy='median')), ('sc', StandardScaler())])").replace("m.predict_proba(te.drop(columns='customer_id'))[:, 1].round(3)", "m.predict(te.drop(columns='customer_id'))"))])

# ---- a skewed target ---------------------------------------------------------------------------------
def rents():
    rng = np.random.default_rng(94003)
    n = 700
    size = rng.integers(25, 160, n)
    rooms = np.clip(size // 30 + rng.integers(0, 2, n), 1, 6)
    floor = rng.integers(1, 30, n)
    age = rng.integers(0, 60, n)
    rent = np.exp(6.2 + 0.011 * size + 0.05 * rooms + 0.006 * floor - 0.004 * age + rng.normal(0, .18, n))
    df = pd.DataFrame({"unit_id": np.arange(7001, 7001 + n), "size_sqm": size, "rooms": rooms, "floor": floor, "age": age, "rent": np.round(rent, 0)})
    return df.iloc[:550].reset_index(drop=True), df.iloc[550:].drop(columns="rent").reset_index(drop=True)


RTR, RTE = rents()
RFEAT = ["size_sqm", "rooms", "floor", "age"]


def o_rent(d):
    m = Ridge(alpha=1.0).fit(d["train"][RFEAT], np.log1p(d["train"]["rent"]))
    return pd.DataFrame({"unit_id": d["test"]["unit_id"], "rent": np.round(np.expm1(m.predict(d["test"][RFEAT])), 1)})


RH = "import numpy as np\nimport pandas as pd\nfrom sklearn.linear_model import Ridge\n\ntr = pd.read_csv('train.csv')\nte = pd.read_csv('test.csv')\nf = ['size_sqm', 'rooms', 'floor', 'age']\n"
drill(table_task, id="d-log-target", module=4, title="Predict a skewed target", story="Rents", minutes=5,
      inputs={"train.csv": RTR, "test.csv": RTE}, output="predictions.csv", columns=["unit_id", "rent"], key="unit_id", decimals={"rent": 1},
      ints=["unit_id"], what="test unit", order_hint="Keep the rows in the order of test.csv.",
      values_hint="Fit on np.log1p(rent), then turn the predictions back with np.expm1.",
      desc=f"""<p>A landlord predicts monthly rents, which have a long right tail.</p>
      {files(("train.csv", ["unit_id", "size_sqm", "rooms", "floor", "age", "rent"]), ("test.csv", ["the same columns, without rent"]))}
      <h3>Your task</h3>
      <p>Fit <code>Ridge(alpha=1.0)</code> on train with the columns <code>size_sqm</code>, <code>rooms</code>, <code>floor</code>, and <code>age</code>, to predict <code>np.log1p(rent)</code>. Then predict test and turn the predictions back into rents with <code>np.expm1</code>.</p>
      {spec([("unit_id", "whole number", "As in test.csv"), ("rent", "number", "The predicted rent")], "Keep the rows in the order of test.csv.", "Round to 1 decimal.")}
      <p>Save the table as <code>predictions.csv</code>.</p>""",
      solution=RH + """
model = Ridge(alpha=1.0).fit(tr[f], np.log1p(tr['rent']))     # learn on the log scale
pred = np.expm1(model.predict(te[f]))                          # back to rents
pd.DataFrame({'unit_id': te['unit_id'], 'rent': pred.round(1)}).to_csv('predictions.csv', index=False)
""",
      oracle=o_rent, starter="import numpy as np\nimport pandas as pd\nfrom sklearn.linear_model import Ridge\n\n",
      hints=["np.log1p(y) pulls in the long tail, so a few large rents don't dominate the fit.",
             "Fit Ridge(alpha=1.0) on the four columns against np.log1p(tr['rent']).",
             "The model predicts logs. np.expm1 turns them back into rents before you save."],
      wrong=[("no_back", RH + "m = Ridge(alpha=1.0).fit(tr[f], np.log1p(tr['rent']))\npd.DataFrame({'unit_id': te['unit_id'], 'rent': m.predict(te[f]).round(1)}).to_csv('predictions.csv', index=False)\n"),
             ("raw_target", RH + "m = Ridge(alpha=1.0).fit(tr[f], tr['rent'])\npd.DataFrame({'unit_id': te['unit_id'], 'rent': m.predict(te[f]).round(1)}).to_csv('predictions.csv', index=False)\n"),
             ("exp", RH + "m = Ridge(alpha=1.0).fit(tr[f], np.log(tr['rent']))\npd.DataFrame({'unit_id': te['unit_id'], 'rent': np.exp(m.predict(te[f])).round(1)}).to_csv('predictions.csv', index=False)\n")])


def exercises():
    return DRILLS
