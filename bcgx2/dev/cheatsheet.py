"""The cheatsheet: everything to remember for the test, as the Cheatsheet tab and as a PDF printed from that tab.

This file is the only source. Run it to check the sheet and write src/cheatsheet-data.js:

    python3 dev/cheatsheet.py

Nothing goes out unchecked. Every code block runs, in a fresh folder, on sample data that looks like the tasks', and then
its own assertions run, so a call that doesn't exist, a wrong argument, or an output of the wrong shape stops the build.
Every number in the prose that comes from arithmetic is recomputed. The text is checked for the house style: no dashes
other than hyphens, no exclamation marks, no dollar signs, and no filler words.

Then build the site (npm run build) and print the PDF from the built tab (python3 dev/cheatsheet_pdf.py).
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "cheatsheet-data.js"

SECTIONS = []


def section(id, title, sub, *cards, page=True):
    """A section starts a new page in the PDF unless page=False."""
    SECTIONS.append(dict(id=id, title=title, sub=sub, cards=list(cards), page=page))


def card(title, *blocks, wide=False):
    return dict(title=title, blocks=list(blocks), wide=wide)


def P(html):
    return dict(kind="p", html=html)


def UL(*items):
    return dict(kind="ul", items=list(items))


def OL(*items):
    return dict(kind="ol", items=list(items))


def TABLE(head, *rows, cls=""):
    return dict(kind="table", head=list(head), rows=[list(r) for r in rows], cls=cls)


def CODE(code, run=None, check="", files=None):
    """run: the sample data to run on (a key of SETUP), or None for code that is not run here (shown as a
    reference only, such as a file read that needs a file the sample data doesn't have). check: assertions that run
    after the code."""
    return dict(kind="code", code=textwrap.dedent(code).strip("\n"), run=run, check=textwrap.dedent(check), files=files or {})


def TRAP(html):
    return dict(kind="trap", html=html)


# ---------------------------------------------------------------------------------------------------------------------
# Sample data. Each setup builds frames under the names the starting notebook uses (b, h, o, c, tr, te, v) and writes
# the files a read in the sheet expects.
# ---------------------------------------------------------------------------------------------------------------------
SETUP = {}

SETUP["q1"] = """
import json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

rng = np.random.default_rng(7)
n = 80
days = pd.date_range('2024-01-01', periods=n, freq='4D')
b = pd.DataFrame({
    'booking_id': [f'B{i:05d}' for i in range(n)],
    'hotel_id': rng.choice(['H01', 'H02', 'H03'], n),
    'channel': rng.choice(['Direct', 'Online agency', 'Corporate'], n),
    'room_type': rng.choice(['Standard', 'Deluxe', 'Suite'], n),
    'status': rng.choice(['Completed', 'Cancelled', 'No-show'], n, p=[0.7, 0.2, 0.1]),
    'nights': rng.integers(1, 15, n),
    'adults': rng.integers(1, 4, n),
    'nightly_rate': [f'SGD {v:,.2f}' for v in rng.uniform(80, 1500, n)],
    'review_score': np.where(rng.random(n) < 0.2, np.nan, rng.integers(1, 11, n)),
    'booked_on': days.strftime('%Y-%m-%d'),
    'check_in': (days + pd.to_timedelta(rng.integers(1, 60, n), unit='D')).strftime('%Y-%m-%d'),
})
h = pd.DataFrame({'hotel_id': ['H01', 'H02', 'H03'], 'city': ['Singapore', 'Kuala Lumpur', 'Bangkok'],
                  'stars': [3, 4, 5], 'rooms': [171, 78, 120]})
# what the first block of the section makes, for the blocks after it
b['rate'] = pd.to_numeric(b['nightly_rate'].str.replace(r'[^0-9.-]', '', regex=True), errors='coerce')
b['month'] = pd.to_datetime(b['check_in']).dt.to_period('M').astype(str)
"""

SETUP["q2"] = """
import json
import numpy as np
import pandas as pd

o = pd.DataFrame({
    'order_id': range(1, 13),
    'cust_id': [1, 1, 2, 2, 2, 5, 3, 1, 3, 2, 1, 4],
    'prod': ['A', 'B', 'A', 'C', 'B', 'A', 'C', 'C', 'A', 'B', 'A', 'B'],
    'order_date': pd.to_datetime(['2024-01-05 09:10', '2024-01-20 12:00', '2024-02-02 08:45', '2024-03-16 00:00',
                                  '2024-03-30 14:20', '2024-04-02 10:00', '2024-04-15 18:30', '2024-04-16 07:15',
                                  '2024-06-01 11:00', '2024-06-12 16:40', '2024-06-20 09:30', '2024-06-25 13:05']),
    'amount': [40.0, 125.5, 60.0, 8.0, 230.0, 75.0, 99.0, 15.0, 310.0, 45.0, 120.0, 5.5],
    'status': ['paid', 'paid', 'shipped', 'paid', 'paid', 'refunded', 'paid', 'shipped', 'paid', 'paid', 'paid', 'paid'],
})
o['ship_date'] = o['order_date'] + pd.to_timedelta([2, 3, 1, 4, 2, 5, 1, 2, 3, 2, 1, 6], unit='D')
c = pd.DataFrame({'cust_id': [1, 2, 3, 4], 'name': ['Aiko', 'Bao', 'Chen', 'Dewi'],
                  'city': [' Singapore', 'singapore', 'KL', 'Bangkok'], 'zip': ['018956', '018957', '50450', '10110']})
p = pd.DataFrame({'sku': ['A', 'B', 'C'], 'name': ['Mug', 'Lamp', 'Desk'], 'price': [8.0, 30.0, 150.0]})
jan = o[o['order_date'] < '2024-02-01'].copy()
feb = o[(o['order_date'] >= '2024-02-01') & (o['order_date'] < '2024-03-01')].copy()
o.to_csv('orders.csv', index=False)
c.to_csv('customers.csv', index=False)
with open('sales_eu.csv', 'w') as f:
    f.write('store_code;units;price\\n0042;3;12,50\\n0107;1;8,00\\n')
with open('targets.jsonl', 'w') as f:
    f.write('{"code": "0042", "target": 40}\\n{"code": "0107", "target": 10}\\n')
with open('stores.json', 'w') as f:
    json.dump([{'region': 'North', 'stores': [{'code': '0042', 'name': 'Harbor'}, {'code': '0107', 'name': 'Hill'}]},
               {'region': 'South', 'stores': [{'code': '0230', 'name': 'Bay'}]}], f)
"""

SETUP["q3"] = """
import numpy as np
import pandas as pd

rng = np.random.default_rng(3)
def make(n, plans, start):
    return pd.DataFrame({
        'member_id': range(start, start + n),
        'age': np.where(rng.random(n) < 0.15, np.nan, rng.integers(18, 70, n)),
        'income': np.where(rng.random(n) < 0.1, np.nan, np.round(rng.lognormal(8.3, 0.5, n), 2)),
        'city': rng.choice([' Singapore', 'singapore', "S'pore", 'SG', 'KL'], n),
        'plan': rng.choice(plans, n),
        'size': rng.choice(['S', 'M', 'L', 'XL'], n),
        'signup': pd.Series(pd.date_range('2023-01-01', periods=n, freq='5D')).dt.strftime('%d/%m/%Y'),
        'churned': rng.integers(0, 2, n),
    })
tr = make(120, ['Basic', 'Plus', 'Max'], 1)
te = make(40, ['Basic', 'Plus', 'Max', 'Family'], 1001)
"""

SETUP["q4c"] = """
import numpy as np
import pandas as pd

rng = np.random.default_rng(11)
def make(n, start, labels=True):
    tenure = rng.integers(1, 72, n)
    calls = rng.poisson(2, n)
    plan = rng.choice(['Basic', 'Plus', 'Max'], n)
    spend = np.where(rng.random(n) < 0.1, np.nan, rng.normal(60, 20, n).round(2))
    risk = -0.04 * tenure + 0.5 * calls + (plan == 'Basic') * 0.8 + rng.normal(0, 1, n)
    d = pd.DataFrame({'customer_id': range(start, start + n), 'tenure': tenure, 'support_calls': calls,
                      'plan': plan, 'monthly_spend': spend})
    if labels:
        d['churned'] = (risk > 0.3).astype(int)
    return d
tr = make(600, 1)
te = make(200, 5001, labels=False)
"""

SETUP["q4r"] = """
import numpy as np
import pandas as pd

rng = np.random.default_rng(5)
def make(n, start, labels=True):
    sqft = rng.integers(400, 3000, n)
    beds = rng.integers(1, 5, n)
    age = rng.integers(0, 60, n)
    d = pd.DataFrame({'house_id': range(start, start + n), 'sqft': sqft, 'bedrooms': beds, 'age': age})
    if labels:
        d['price'] = (sqft * 300 + beds * 20000 - age * 1500 + rng.lognormal(10, 0.6, n)).round(2)
    return d
tr = make(400, 1)
v = make(100, 2001)
te = make(100, 3001, labels=False)
"""

FACTS = []


def fact(value, shown, places=None):
    """A number in the prose, recomputed: shown must appear in the text, and value must round to it."""
    FACTS.append((value, shown, places))


# =====================================================================================================================
# 1. The test
# =====================================================================================================================
section(
    "test", "The test", "What the 90 minutes hold, how to spend them, and what earns the points.",
    card("The format",
         UL("One sitting of 90 minutes, Python only, and one attempt.",
            "Four coding questions on one story, one for each skill: exploratory analysis, querying and retrieval, cleaning and preprocessing, and a model.",
            "Each question is a Jupyter notebook, <code>playground.ipynb</code>, next to the task files. Hidden tests read the files you save.",
            "Camera, microphone, and screen share stay on, on a single screen, after a photo ID check.",
            "One extra browser tab, for syntax in official documentation only. No AI tools, no phone, and no searching for answers. Scratch paper is fine."),
         P("Candidates report that Run checks part of an answer and Submit checks all of it, and that only submitted work is scored. Partial work earns partial credit.")),
    card("The minutes",
         TABLE(["Question", "Budget", "Done by"],
               ["1 Exploratory analysis", "15 min", "75:00 left"],
               ["2 Querying and retrieval", "22 min", "53:00 left"],
               ["3 Cleaning and preprocessing", "18 min", "35:00 left"],
               ["4 Model", "30 min", "5:00 left"],
               ["Check every file", "5 min", "0:00"]),
         UL("Take the questions in order. Each one tends to set up the next.",
            "Save a file in the right format before you improve anything.",
            "Five minutes past a budget: submit what you have and move on.",
            "Start question 4 with at least 30 minutes left. Candidates report running out of time there.")),
    card("Every question, the same five steps",
         OL("Read <b>Your task</b> before the story: the file names, the columns and their order, the types, the rounding, and the row order.",
            "Run the first cell. Read each <code>head(2)</code>, then <code>x.dtypes</code> and <code>x.isna().sum()</code>.",
            "Check the last cell. It already saves <code>out</code>, or <code>tr</code> and <code>te</code>, <code>fig</code>, or <code>best</code> under the right names.",
            "Work in the empty cells, a step at a time. After every filter and every merge, check <code>len()</code>.",
            "Kernel, Restart Kernel and Run All Cells. Then Run Tests. Then Submit.")),
    card("The output contract",
         TABLE(["Check", "Do this"],
               ["File", "The exact name, in the task folder"],
               ["Index", "<code>to_csv(..., index=False)</code>"],
               ["Columns", "The exact names, in the order asked: <code>out = out[cols]</code>"],
               ["Rows", "The order asked, with a tiebreaker in the sort. <code>reset_index(drop=True)</code>"],
               ["Whole numbers", "<code>fillna(0).astype(int)</code>, so 3 doesn't save as 3.0"],
               ["Rounding", "Full precision until the end, then <code>.round(2)</code> once"],
               ["Percent", "0 to 100 when the task says percentage, with no percent sign"],
               ["Processed files", "Every row, in the original order, the same columns in train and test"],
               ["Predictions", "One row per test row, in test order, the column name asked, labels or probabilities as asked"],
               ["Charts", "<code>fig.savefig('name.png')</code>, with the title and axis labels asked for"]),
         wide=True),
    card("Ten traps that cost points",
         OL("<b>Output contract.</b> A wrong name, an extra index column, or a column out of order fails a test.",
            "<b>Rounding.</b> Round once, at the end, to exactly the decimals asked for.",
            "<b>Numbers stored as text.</b> Strip currency and commas, then convert.",
            "<b>Missing values.</b> <code>mean()</code> skips them, <code>fillna(0)</code> first changes the answer.",
            "<b>Inner joins drop rows.</b> Left-join from the base table and compare row counts.",
            "<b>Counts after a join.</b> No match gives NaN. Fill with 0, then cast to int.",
            "<b>Date windows.</b> Timestamps carry a time of day: use <code>&lt;</code> the day after the end.",
            "<b>Leakage.</b> Learn every statistic on train only, then apply it to both files.",
            "<b>Test rows.</b> Never drop, sort, or shuffle the test set.",
            "<b>Polishing too early.</b> A plain model that runs beats a clever one that doesn't finish.")),
    card("Before the timer starts",
         TABLE(["Item", "State"],
               ["Photo ID", "Government-issued, not expired"],
               ["Laptop", "Plugged in, notifications off, other apps closed"],
               ["Browser", "Current Chrome, one monitor"],
               ["Camera and microphone", "Allowed, face well lit"],
               ["Network", "Strong Wi-Fi, phone hotspot ready"],
               ["Room", "Alone, door closed, 2 hours blocked"],
               ["Docs tab", "pandas, scikit-learn, and matplotlib"],
               ["Warm-up", "15 minutes of pandas typing right before"])),
)

# =====================================================================================================================
# 2. Question 1
# =====================================================================================================================
section(
    "q1", "1. Exploratory analysis", "Budget 15 minutes. Convert, filter, and summarize into a small table of exact numbers, sometimes with a chart.",
    card("The pattern",
         P("Convert the types. Filter to the rows the question names. Compute each number at full precision. Put the numbers in the shape asked for. Round last. Save without the index."),
         P("Often the answer is a long table: one row per metric, with a name column and a value column.")),
    card("Load, look, and convert",
         CODE("""
             b.info()               # types and non-null counts
             b.isna().sum()         # missing values per column
             b['status'].value_counts(dropna=False)
             # text such as 'SGD 1,240.50' to the number 1240.5
             txt = b['nightly_rate'].str.replace(r'[^0-9.-]', '',
                                                regex=True)
             b['rate'] = pd.to_numeric(txt, errors='coerce')
             b['check_in'] = pd.to_datetime(b['check_in'],
                                            format='%Y-%m-%d')
             b['month'] = b['check_in'].dt.strftime('%Y-%m')
             """, run="q1", check="""
             assert b['rate'].notna().all() and b['rate'].dtype == float
             assert b['month'].str.fullmatch(r'\\d{4}-\\d{2}').all()
             """)),
    card("A table of metrics",
         CODE("""
             ok = b[b['status'] == 'Completed']
             cancel = b['status'] == 'Cancelled'    # True/False
             res = {
                 'bookings': len(b),
                 'cancel_pct': cancel.mean() * 100,
                 'avg_rate': ok['rate'].mean(),     # skips NaN
                 'revenue': (ok['rate'] * ok['nights']).sum(),
             }
             out = pd.DataFrame({'metric': list(res),
                                 'value': list(res.values())})
             out['value'] = out['value'].round(2)   # round last
             """, run="q1", check="""
             assert list(out.columns) == ['metric', 'value'] and len(out) == 4
             assert 0 < out.loc[1, 'value'] < 100
             """)),
    card("Groups, bands, and shares",
         CODE("""
             g = (b.groupby('room_type', as_index=False)
                   .agg(bookings=('booking_id', 'count'),
                        avg_rate=('rate', 'mean'),
                        median_nights=('nights', 'median')))
             g = g.sort_values(['bookings', 'room_type'], ascending=[False, True])
             labels = ['1 night', '2-3 nights', '4-7 nights', '8+ nights']
             b['band'] = pd.cut(b['nights'], bins=[0, 1, 3, 7, np.inf], labels=labels)
             bands = b.groupby('band', observed=False).size().reset_index(name='n')
             pd.crosstab(b['channel'], b['status'], normalize='index') * 100
             b['channel'].value_counts(normalize=True) * 100
             t = b.pivot_table(index='month', columns='channel', values='rate',
                               aggfunc='mean').reset_index()
             t.columns.name = None
             """, run="q1", check="""
             assert list(g.columns) == ['room_type', 'bookings', 'avg_rate', 'median_nights']
             assert len(bands) == 4 and bands['n'].sum() == len(b)
             assert pd.crosstab(b['channel'], b['status'], normalize='index').sum(axis=1).round(9).eq(1).all()
             """), wide=True),
    card("Outliers and correlation",
         CODE("""
             q1, q3 = b['rate'].quantile([0.25, 0.75])
             iqr = q3 - q1
             lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
             b['outlier'] = (b['rate'] < lo) | (b['rate'] > hi)
             m = b.merge(h, on='hotel_id', how='left')
             cols = ['stars', 'rooms', 'nights', 'adults']
             r = m[cols].corrwith(m['rate'])          # Pearson
             r = r.sort_values(key=abs, ascending=False)
             m['rate'].corr(m['nights'], method='spearman')
             m.corr(numeric_only=True)               # every pair
             """, run="q1", check="""
             assert lo < hi and b['outlier'].dtype == bool
             assert list(r.abs()) == sorted(r.abs(), reverse=True)
             """),
         P("pandas quartiles interpolate: for 10, 12, 13, 15, 18, 20, 22, and 60, Q1 is 12.75 and Q3 is 20.5, so the upper fence is 32.125 and 60 is an outlier. A value on a fence is not outside it."),
         P("Rank correlations by size with <code>key=abs</code>, and keep the sign in the file.")),
    card("A chart",
         CODE("""
             s = b.groupby('room_type').size()
             fig, ax = plt.subplots(figsize=(7, 4))
             ax.bar(s.index, s.values)            # categories
             ax.set_title('Bookings by room type')
             ax.set_xlabel('Room type')
             ax.set_ylabel('Bookings')
             fig.tight_layout()
             fig.savefig('rooms.png')             # the exact name
             # time: ax.plot(x, y, marker='o', label='A')
             #   then ax.legend()
             # spread: ax.hist(b['rate'], bins=30)
             # two numbers: ax.scatter(b['nights'], b['rate'])
             """, run="q1", check="""
             import os
             assert os.path.getsize('rooms.png') > 5000
             assert ax.get_title() == 'Bookings by room type'
             """),
         P("A chart counts only when it is saved. Save from <code>fig</code> before <code>plt.show()</code>, or in a later cell: the figure object keeps the chart.")),
    card("Traps",
         UL("A share is the mean of a True/False column. Times 100 makes it a percentage.",
            "<code>mean</code>, <code>sum</code>, <code>median</code>, <code>count</code>, <code>nunique</code>, and <code>value_counts</code> skip NaN. <code>len</code> and <code>size</code> count it.",
            "pandas <code>std()</code> divides by n - 1. <code>np.std</code> and StandardScaler divide by n.",
            "An average over customers is not an average over orders. Aggregate to the right row first.",
            "<code>value_counts()</code> sorts by count. <code>sort_index()</code> or <code>reindex(order)</code> sets the order back.",
            "<code>pd.cut</code> includes the right edge: 3 falls in (1, 3]. An empty band disappears unless you pass <code>observed=False</code>.",
            "Python's <code>round(2.675, 2)</code> gives 2.67, but pandas' <code>.round(2)</code> gives 2.68. Round a column with pandas.")),
)
fact(12.75, "12.75")
fact(20.5, "20.5")
fact(20.5 + 1.5 * (20.5 - 12.75), "32.125")
fact(15 + 22 + 18 + 30 + 5, "90")
fact(90 - 15, "75:00", places=None)
fact(90 - 15 - 22, "53:00", places=None)
fact(90 - 15 - 22 - 18, "35:00", places=None)
fact(90 - 15 - 22 - 18 - 30, "5:00", places=None)

# =====================================================================================================================
# 3. Question 2
# =====================================================================================================================
section(
    "q2", "2. Querying and retrieval", "Budget 22 minutes. Combine several files into one exact table, with joins, group-bys, and date windows.",
    card("The pattern",
         P("Filter. Aggregate to one row per key. Left-join onto the base table. Fix the missing values, the names, the types, and the column order. Save without the index.")),
    card("Read every file without changing a key",
         CODE("""
             o = pd.read_csv('orders.csv',
                             parse_dates=['order_date'])
             # codes as text keep their leading 0
             c = pd.read_csv('customers.csv', dtype={'zip': str})
             # European numbers: 12,50 is 12.5
             s = pd.read_csv('sales_eu.csv', sep=';', decimal=',',
                             dtype={'store_code': str})
             t = pd.read_json('targets.jsonl', lines=True,
                              dtype={'code': str})
             with open('stores.json') as f:
                 raw = json.load(f)
             st = pd.json_normalize(raw, record_path='stores',
                                    meta=['region'])
             both = pd.concat([jan, feb], ignore_index=True)
             o.columns = o.columns.str.strip().str.lower()
             """, run="q2", check="""
             assert c['zip'].iloc[0] == '018956' and s['price'].iloc[0] == 12.5
             assert t['code'].iloc[0] == '0042' and list(st.columns) == ['code', 'name', 'region'] and len(st) == 3
             assert len(both) == len(jan) + len(feb)
             """)),
    card("Filter (WHERE)",
         CODE("""
             # & | ~, with each condition in ()
             o[(o['amount'] > 100) & (o['status'] == 'paid')]
             o[o['status'].isin(['paid', 'shipped'])]
             o[o['amount'].between(10, 99)]      # both ends in
             c[c['city'].str.contains('sing', case=False, na=False)]
             o.query("amount > 100 and status == 'paid'")
             o.loc[o['amount'] < 0, 'amount'] = 0  # in place
             """, run="q2", check="""
             assert len(o[(o['amount'] > 100) & (o['status'] == 'paid')]) == 4
             assert len(o.query("amount > 100 and status == 'paid'")) == 4
             """)),
    card("Aggregate (GROUP BY, HAVING)",
         CODE("""
             g = o.groupby('cust_id', as_index=False).agg(
                 n_orders=('order_id', 'count'),
                 total=('amount', 'sum'),
                 last=('order_date', 'max'))
             g3 = g[g['n_orders'] >= 3]               # HAVING
             n = o.groupby(['cust_id', 'status']).size()
             n = n.reset_index(name='n')
             # count: values that aren't NaN; size: rows;
             # nunique: distinct values
             """, run="q2", check="""
             assert list(g.columns) == ['cust_id', 'n_orders', 'total', 'last']
             assert sorted(g3['cust_id']) == [1, 2]
             """)),
    card("Join",
         CODE("""
             cg = c.merge(g, on='cust_id', how='left', validate='one_to_one')
             cg['n_orders'] = cg['n_orders'].fillna(0).astype(int)
             m = o.merge(c, on='cust_id', how='left', validate='many_to_one')
             assert len(m) == len(o)                  # no rows lost or doubled
             a = c.merge(o, on='cust_id', how='left', indicator=True)
             a[a['_merge'] == 'left_only']            # anti-join: no orders
             c[c['cust_id'].isin(o['cust_id'])]       # semi-join
             o.merge(p, left_on='prod', right_on='sku', how='left',
                     suffixes=('', '_p'))
             """, run="q2", check="""
             assert list(cg['n_orders']) == [4, 4, 2, 1]
             assert len(a[a['_merge'] == 'left_only']) == 0
             """, files={"prefix": "g = o.groupby('cust_id', as_index=False).agg(n_orders=('order_id', 'count'), total=('amount', 'sum'))"}), wide=True),
    card("Windows and ranks",
         CODE("""
             # sort first: the window steps follow row order
             o = o.sort_values(['cust_id', 'order_date'])
             by = o.groupby('cust_id')['amount']
             o['cust_total'] = by.transform('sum')  # SUM OVER
             o['running'] = by.cumsum()
             o['prev'] = by.shift(1)                # LAG
             o['n'] = o.groupby('cust_id').cumcount() + 1
             o['rnk'] = by.rank(method='dense',
                                ascending=False).astype(int)
             big = o.sort_values('amount', ascending=False)
             top3 = big.groupby('cust_id').head(3)
             latest = (o.sort_values('order_date')
                        .drop_duplicates('cust_id', keep='last'))
             o.nlargest(5, 'amount')
             """, run="q2", check="""
             assert o.loc[o['cust_id'] == 1, 'n'].tolist() == [1, 2, 3, 4]
             assert latest['cust_id'].is_unique and len(latest) == 5
             assert top3.groupby('cust_id').size().max() == 3
             """)),
    card("Ties in a rank",
         TABLE(["Salary", "<code>first</code>", "<code>min</code> (SQL RANK)", "<code>dense</code>"],
               ["900", "1", "1", "1"], ["800", "2", "2", "2"], ["800", "3", "2", "2"], ["700", "4", "4", "3"]),
         P("The top three salary levels are dense ranks 1 to 3. The top three people are first ranks 1 to 3, with a tiebreaker you choose. <code>rank</code> returns floats, so add <code>astype(int)</code>.")),
    card("Dates",
         CODE("""
             d = o['order_date']
             o[(d >= '2024-03-16') & (d < '2024-04-16')]   # 16 Mar to 15 Apr
             d.dt.year, d.dt.month, d.dt.quarter, d.dt.dayofweek  # Monday = 0
             o['month'] = d.dt.to_period('M')
             monthly = o.groupby('month')['amount'].sum()
             full = pd.period_range(monthly.index.min(), monthly.index.max(), freq='M')
             monthly = monthly.reindex(full, fill_value=0)  # months with no orders
             change = monthly.pct_change() * 100           # after the gaps are filled
             cutoff = d.max() - pd.Timedelta(days=30)      # the last 30 days
             (o['ship_date'] - o['order_date']).dt.days
             """, run="q2", check="""
             assert len(o[(d >= '2024-03-16') & (d < '2024-04-16')]) == 4
             assert len(o[(d >= '2024-03-16') & (d <= '2024-04-15')]) == 3
             assert str(monthly.index[4]) == '2024-05' and monthly.iloc[4] == 0
             """), wide=True),
    card("CASE WHEN and reshape",
         CODE("""
             o['size'] = np.where(o['amount'] > 100,
                                  'big', 'small')
             o['band'] = np.select(
                 [o['amount'] < 10, o['amount'] < 100],
                 ['low', 'mid'], default='high')
             o['tier'] = o['status'].map({'paid': 1,
                                          'shipped': 2})  # else NaN
             wide = o.pivot_table(index='cust_id',
                                  columns='status',
                                  values='amount', aggfunc='sum',
                                  fill_value=0)
             long = wide.reset_index().melt(id_vars='cust_id',
                                            value_name='amount')
             """, run="q2", check="""
             assert set(o['band']) == {'low', 'mid', 'high'} and o['tier'].isna().sum() == 1
             assert len(long) == wide.size
             """)),
    card("From SQL to pandas",
         TABLE(["SQL", "pandas"],
               ["<code>WHERE a &gt; 5 AND b = 'x'</code>", "<code>df[(df['a'] &gt; 5) &amp; (df['b'] == 'x')]</code>"],
               ["<code>GROUP BY g HAVING COUNT(*) &gt;= 3</code>", "<code>t = df.groupby('g').size()</code>, then <code>t[t &gt;= 3]</code>"],
               ["<code>ORDER BY a DESC, b</code>", "<code>sort_values(['a', 'b'], ascending=[False, True])</code>"],
               ["<code>LIMIT 5</code>", "<code>head(5)</code>"],
               ["<code>LEFT JOIN</code>", "<code>merge(..., how='left')</code>"],
               ["<code>UNION ALL</code>", "<code>pd.concat([a, b], ignore_index=True)</code>"],
               ["<code>ROW_NUMBER() OVER (PARTITION BY g ORDER BY d)</code>", "Sort by g and d, then <code>groupby('g').cumcount() + 1</code>"],
               ["<code>RANK()</code>, <code>DENSE_RANK()</code>", "<code>rank(method='min')</code>, <code>rank(method='dense')</code>"],
               ["<code>LAG(x)</code>", "Sort, then <code>groupby('g')['x'].shift(1)</code>"],
               ["<code>SUM(x) OVER (PARTITION BY g)</code>", "<code>groupby('g')['x'].transform('sum')</code>"],
               ["<code>CASE WHEN</code>", "<code>np.where</code> or <code>np.select</code>"]),
         wide=True),
    card("Shape and save",
         CODE("""
             cols = ['cust_id', 'name', 'n_orders', 'total']
             out = cg[cols]                     # names, order
             out = out.sort_values(['total', 'cust_id'],
                                   ascending=[False, True])
             out = out.round({'total': 2})
             out.to_csv('result.csv', index=False)
             """, run="q2", check="""
             assert list(out.columns) == ['cust_id', 'name', 'n_orders', 'total']
             assert pd.read_csv('result.csv').shape == (4, 4)
             """, files={"prefix": """
             g = o.groupby('cust_id', as_index=False).agg(n_orders=('order_id', 'count'), total=('amount', 'sum'))
             cg = c.merge(g, on='cust_id', how='left')
             """})),
    card("Traps",
         UL("<code>merge</code> defaults to <code>how='inner'</code>, which drops rows with no match.",
            "A repeated key on the right multiplies rows. Compare <code>len()</code> before and after, or pass <code>validate='many_to_one'</code>.",
            "After a left join, count a column from the right table. <code>size()</code> gives an unmatched row a 1.",
            "One NaN turns an int column into float, so 3 saves as 3.0.",
            "<code>&lt;= '2024-04-15'</code> on a timestamp drops the rest of that day. Use <code>&lt; '2024-04-16'</code>.",
            "<code>read_csv</code> and <code>read_json</code> turn the code 0042 into 42. Pass <code>dtype={'code': str}</code>.",
            "Join keys need the same type and spelling: <code>astype(str)</code>, <code>str.strip().str.lower()</code>.",
            "<code>groupby</code> drops rows whose key is NaN unless you pass <code>dropna=False</code>.",
            "<code>pct_change</code>, <code>diff</code>, and <code>shift</code> compare with the row above. Fill missing months first.",
            "<code>pd.to_datetime</code> takes its layout from the first value, so one value in another layout stops it. Pass <code>format=</code>, or <code>format='mixed'</code> when the layouts differ.")),
)

# =====================================================================================================================
# 4. Question 3
# =====================================================================================================================
section(
    "q3", "3. Cleaning and preprocessing", "Budget 18 minutes. Impute, encode, scale, or bin train and test, with every statistic learned from train.",
    card("The rule",
         P("<mark>Learn every statistic on train. Apply the same numbers to train and test.</mark> The test set only ever gets <code>transform</code>. Keep every row in its original order, and save both files with the same columns."),
         TABLE(["Step", "Learn from train", "Apply to both"],
               ["Impute", "Median, mean, or most frequent", "<code>fillna(value)</code>"],
               ["Standardize", "Mean and std (ddof=0)", "<code>(x - mean) / std</code>"],
               ["Min-max", "Min and max", "<code>(x - min) / (max - min)</code>"],
               ["Cap", "Fences or percentiles", "<code>clip(lo, hi)</code>"],
               ["Bin", "<code>qcut</code> edges", "<code>cut</code> with those edges"],
               ["Encode", "The levels", "The same columns"]),
         P("A test value outside train's range lands below 0 or above 1 after min-max scaling. That is right: don't refit on test.")),
    card("Missing values",
         CODE("""
             for d in (tr, te):                 # flag first
                 d['age_missing'] = d['age'].isna().astype(int)
             med = tr['age'].median()           # train only
             for d in (tr, te):
                 d['age'] = d['age'].fillna(med)
             gm = tr.groupby('plan')['income'].median()
             for d in (tr, te):                 # per group
                 d['income'] = (d['income']
                                .fillna(d['plan'].map(gm))
                                .fillna(tr['income'].median()))
             top = tr['size'].mode()[0]         # most frequent
             """, run="q3", check="""
             assert tr['age'].notna().all() and te['age'].notna().all()
             assert te['income'].notna().all() and tr['age_missing'].sum() > 0
             """)),
    card("Caps, skew, and scaling",
         CODE("""
             from sklearn.preprocessing import (MinMaxScaler,
                                                StandardScaler)

             # fences from train
             lo, hi = tr['income'].quantile([0.01, 0.99])
             for d in (tr, te):
                 d['income'] = d['income'].clip(lo, hi)
                 d['log_income'] = np.log1p(d['income'])
             num = ['age', 'income']
             sc = StandardScaler().fit(tr[num])   # ddof=0
             tr[num] = sc.transform(tr[num])
             te[num] = sc.transform(te[num])
             # by hand: (x - mean) / std(ddof=0), from train
             # MinMaxScaler: test can land outside 0 to 1
             """, run="q3", check="""
             assert abs(tr['age'].mean()) < 1e-9 and abs(tr['age'].std(ddof=0) - 1) < 1e-9
             """, files={"prefix": "tr['income'] = tr['income'].fillna(1000.0); te['income'] = te['income'].fillna(1000.0); tr['age'] = tr['age'].fillna(40.0); te['age'] = te['age'].fillna(40.0)"})),
    card("Text, dates, and bins",
         CODE("""
             for d in (tr, te):
                 d['city'] = (d['city'].str.strip().str.lower()
                              .replace({"s'pore": 'singapore',
                                        'sg': 'singapore'}))
                 d['signup'] = pd.to_datetime(
                     d['signup'], format='%d/%m/%Y',
                     errors='coerce')                 # bad: NaT
             ref = tr['signup'].max()                 # from train
             for d in (tr, te):
                 d['dow'] = d['signup'].dt.dayofweek  # Monday 0
                 d['weekend'] = (d['dow'] >= 5).astype(int)
                 day = d['signup'].dt.normalize()
                 d['days'] = (ref - day).dt.days
             # quartile edges from train, outer edges opened
             _, edges = pd.qcut(tr['age'], q=4, retbins=True)
             edges[0], edges[-1] = -np.inf, np.inf
             for d in (tr, te):
                 d['age_q'] = pd.cut(d['age'], bins=edges,
                                     labels=False)
             """, run="q3", check="""
             assert set(tr['city']) <= {'singapore', 'kl'}
             assert tr['signup'].notna().all() and set(tr['weekend']) <= {0, 1}
             assert set(te['age_q'].dropna()) <= {0, 1, 2, 3}
             """, files={"prefix": "tr['age'] = tr['age'].fillna(40.0); te['age'] = te['age'].fillna(40.0)"})),
    card("Save both files",
         CODE("""
             cols = ['member_id', 'age', 'income',
                     'plan_Basic', 'plan_Max', 'plan_Plus']
             tr[cols].to_csv('processed_train.csv', index=False)
             te[cols].to_csv('processed_test.csv', index=False)
             """, run="q3", check="""
             assert pd.read_csv('processed_test.csv').shape == (40, 6)
             """, files={"prefix": "for d in (tr, te):\n    d[['plan_Basic', 'plan_Max', 'plan_Plus']] = 0"})),
    card("Traps",
         UL("Fit on train, transform test. Never fit on test, and never on both together.",
            "Flag missing values before you fill them, or every flag is 0.",
            "StandardScaler divides by the ddof=0 standard deviation. pandas <code>std()</code> uses ddof=1.",
            "<code>get_dummies</code> gives True and False unless you pass <code>dtype=int</code>, and it orders levels alphabetically.",
            "<code>OrdinalEncoder()</code> on its own sorts the levels alphabetically: L, M, S, XL.",
            "<code>map()</code> turns a level it doesn't know into NaN. Check <code>isna().sum()</code> after.",
            "Strip and lower text before you map variants or look for duplicates.",
            "Change values with <code>df.loc[mask, col] = v</code>. In pandas 3, <code>df[col][mask] = v</code> and <code>df[col].fillna(0, inplace=True)</code> change nothing: assign the result back.")),
    card("Encode",
         CODE("""
             from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

             # one-hot in pandas: test gets train's columns
             a = pd.get_dummies(tr, columns=['plan'], dtype=int)
             b2 = pd.get_dummies(te, columns=['plan'], dtype=int)
             b2 = b2.reindex(columns=a.columns, fill_value=0)
             # one-hot in scikit-learn: an unseen level gets all zeros
             oh = OneHotEncoder(handle_unknown='ignore', sparse_output=False)
             oh.fit(tr[['plan']])
             names = oh.get_feature_names_out(['plan'])    # plan_Basic, ...
             tr[names] = oh.transform(tr[['plan']])
             te[names] = oh.transform(te[['plan']])
             # ordinal: write the order down
             order = ['S', 'M', 'L', 'XL']
             tr['size_code'] = tr['size'].map({v: i for i, v in enumerate(order)})
             oe = OrdinalEncoder(categories=[order]).fit(tr[['size']])
             te['size_code'] = oe.transform(te[['size']]).ravel().astype(int)
             """, run="q3", check="""
             assert list(b2.columns) == list(a.columns) and b2.filter(like='plan_').sum(axis=1).min() == 0
             assert list(names) == ['plan_Basic', 'plan_Max', 'plan_Plus']
             assert te.loc[te['plan'] == 'Family', names].to_numpy().sum() == 0
             assert set(te['size_code']) == {0, 1, 2, 3}
             assert list(OrdinalEncoder().fit(tr[['size']]).categories_[0]) == ['L', 'M', 'S', 'XL']
             """), wide=True),
)

# =====================================================================================================================
# 5. Question 4
# =====================================================================================================================
section(
    "q4", "4. The model", "Budget 30 minutes. Train a model and save predictions. Hidden labels score a metric against a bar.",
    card("The workflow",
         OL("Read the metric, the bar, the target, and the output format.",
            "Save a valid predictions file from a first model within 5 minutes.",
            "Hold out 20% of train (stratified for classes) and compare two or three models.",
            "Match the threshold or the loss to the metric.",
            "Refit the winner on all of train, predict test, save, and check the file.")),
    card("Match the lever to the metric",
         TABLE(["The question scores", "Do this"],
               ["MAE", "<code>loss='absolute_error'</code>; the median is the best constant"],
               ["RMSE, MSE, R squared", "The default squared-error loss"],
               ["Long right tail in y", "Fit on <code>np.log1p(y)</code>, predict with <code>np.expm1</code>"],
               ["Accuracy", "Labels at the 0.5 threshold"],
               ["A precision bar", "Raise the threshold. No class weights"],
               ["A recall bar", "Lower the threshold, or <code>class_weight='balanced'</code>"],
               ["F1", "Scan thresholds on validation, keep the best"],
               ["Macro F1, several classes", "<code>class_weight='balanced'</code>, then labels"],
               ["ROC AUC or log loss", "Save <code>predict_proba</code> scores, not labels"])),
    card("A classifier, start to finish",
         CODE("""
             from sklearn.compose import ColumnTransformer
             from sklearn.ensemble import HistGradientBoostingClassifier
             from sklearn.impute import SimpleImputer
             from sklearn.metrics import f1_score
             from sklearn.model_selection import train_test_split
             from sklearn.pipeline import make_pipeline
             from sklearn.preprocessing import OneHotEncoder

             target = 'churned'
             X = tr.drop(columns=['customer_id', target])
             y = tr[target]
             num = X.select_dtypes('number').columns
             cat = X.columns.difference(num)
             pre = ColumnTransformer([
                 ('num', SimpleImputer(strategy='median'), num),
                 ('cat', make_pipeline(SimpleImputer(strategy='most_frequent'),
                                       OneHotEncoder(handle_unknown='ignore',
                                                     sparse_output=False)), cat)])
             model = make_pipeline(pre, HistGradientBoostingClassifier(random_state=42))

             X_tr, X_va, y_tr, y_va = train_test_split(
                 X, y, test_size=0.2, stratify=y, random_state=42)
             model.fit(X_tr, y_tr)
             p_va = model.predict_proba(X_va)[:, 1]
             for t in [0.3, 0.4, 0.5, 0.6, 0.7]:
                 print(t, round(f1_score(y_va, (p_va >= t).astype(int)), 3))
             t = 0.4                                    # the best on validation

             model.fit(X, y)                            # refit on all of train
             p = model.predict_proba(te[X.columns])[:, 1]
             out = pd.DataFrame({target: (p >= t).astype(int)})
             out.to_csv('predictions.csv', index=False)
             """, run="q4c", check="""
             got = pd.read_csv('predictions.csv')
             assert list(got.columns) == ['churned'] and len(got) == len(te) and set(got['churned']) <= {0, 1}
             assert f1_score(y_va, (p_va >= 0.5).astype(int)) > 0.5
             """), wide=True),
    card("A regressor, three models compared",
         CODE("""
             from sklearn.ensemble import (HistGradientBoostingRegressor,
                                           RandomForestRegressor)
             from sklearn.impute import SimpleImputer
             from sklearn.linear_model import Ridge
             from sklearn.metrics import mean_absolute_error
             from sklearn.pipeline import make_pipeline
             from sklearn.preprocessing import StandardScaler

             target = 'price'
             feats = list(te.columns.drop('house_id'))
             models = {
                 'ridge': make_pipeline(SimpleImputer(), StandardScaler(), Ridge()),
                 'forest': RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1),
                 'boost': HistGradientBoostingRegressor(loss='absolute_error', random_state=42)}
             scores = {}
             for name, m in models.items():
                 m.fit(tr[feats], tr[target])
                 scores[name] = mean_absolute_error(v[target], m.predict(v[feats]))
             best = models[min(scores, key=scores.get)]   # lowest MAE
             full = pd.concat([tr, v], ignore_index=True)
             best.fit(full[feats], full[target])          # train plus validation
             out = pd.DataFrame({target: best.predict(te[feats])})
             out.to_csv('predictions.csv', index=False)
             """, run="q4r", check="""
             got = pd.read_csv('predictions.csv')
             assert list(got.columns) == ['price'] and len(got) == len(te) and got['price'].notna().all()
             """), wide=True),
    card("Cross-validation and tuning",
         CODE("""
             from sklearn.model_selection import (
                 GridSearchCV, StratifiedKFold, cross_val_score)

             cv = StratifiedKFold(n_splits=5, shuffle=True,
                                  random_state=42)
             s = cross_val_score(model, X, y, cv=cv,
                                 scoring='roc_auc')
             s.mean(), s.std()               # NumPy std: ddof=0
             step = 'histgradientboostingclassifier'
             grid = GridSearchCV(model, cv=3, scoring='f1',
                                 n_jobs=-1, param_grid={
                 f'{step}__learning_rate': [0.05, 0.1],
                 f'{step}__max_depth': [3, None]})
             grid.fit(X, y)
             grid.best_params_, grid.best_score_
             best = grid.best_estimator_     # refit on all of X
             """, run="q4c", check="""
             assert len(s) == 5 and 0.5 < s.mean() <= 1
             assert set(grid.best_params_) == {'histgradientboostingclassifier__learning_rate', 'histgradientboostingclassifier__max_depth'}
             """, files={"prefix": """
             from sklearn.compose import ColumnTransformer
             from sklearn.ensemble import HistGradientBoostingClassifier
             from sklearn.impute import SimpleImputer
             from sklearn.pipeline import make_pipeline
             from sklearn.preprocessing import OneHotEncoder
             X = tr.drop(columns=['customer_id', 'churned']); y = tr['churned']
             num = X.select_dtypes('number').columns; cat = X.columns.difference(num)
             pre = ColumnTransformer([('num', SimpleImputer(strategy='median'), num), ('cat', make_pipeline(SimpleImputer(strategy='most_frequent'), OneHotEncoder(handle_unknown='ignore', sparse_output=False)), cat)])
             model = make_pipeline(pre, HistGradientBoostingClassifier(random_state=42))
             """}),
         P("Scoring names: <code>accuracy</code>, <code>precision</code>, <code>recall</code>, <code>f1</code>, <code>f1_macro</code>, <code>roc_auc</code>, <code>r2</code>, <code>neg_mean_absolute_error</code>, and <code>neg_root_mean_squared_error</code>. Splitter for regression: <code>KFold(5, shuffle=True, random_state=42)</code>.")),
    card("Metrics in code",
         CODE("""
             from sklearn.metrics import (
                 accuracy_score, confusion_matrix, f1_score,
                 mean_absolute_error, mean_squared_error,
                 precision_score, r2_score, recall_score,
                 roc_auc_score)

             accuracy_score(y_true, lab)
             precision_score(y_true, lab, zero_division=0)
             recall_score(y_true, lab)
             f1_score(y_true, lab)
             f1_score(y3, lab3, average='macro')  # 3+ classes
             roc_auc_score(y_true, proba)   # scores, not labels
             tn, fp, fn, tp = confusion_matrix(y_true, lab).ravel()
             mean_absolute_error(yr, pr)
             mean_squared_error(yr, pr) ** 0.5    # RMSE
             r2_score(yr, pr)
             """, run="q4c", check="""
             assert tp == 2 and fp == 1 and fn == 1 and tn == 2
             """, files={"prefix": """
             y_true = np.array([1, 1, 1, 0, 0, 0]); lab = np.array([1, 1, 0, 1, 0, 0]); proba = np.array([0.9, 0.8, 0.4, 0.6, 0.2, 0.1])
             y3 = np.array([0, 1, 2, 2]); lab3 = np.array([0, 2, 2, 1]); yr = np.array([1.0, 2.0, 3.0]); pr = np.array([1.5, 2.0, 2.0])
             """})),
    card("Before you save predictions",
         TABLE(["Check", "State"],
               ["Rows", "Same count and order as the test file"],
               ["Header", "The exact column name from the question"],
               ["Index", "Not saved: <code>index=False</code>"],
               ["Values", "No NaN; labels or probabilities as asked"],
               ["Model", "Refit on all of train with the chosen settings"],
               ["Run", "Restart and run all, top to bottom"]),
         P("Short of the bar? Look for useful columns you dropped, and IDs or leaks you kept. Add obvious features (ratios, date parts), then tune depth, learning rate, and tree count on 3 folds: 6 to 12 combinations is enough.")),
)

# =====================================================================================================================
# 6. The machine learning behind question 4
# =====================================================================================================================
section(
    "ml", "The ideas behind the model", "Why a model misses its bar, and what to change.",
    card("Diagnose the fit",
         TABLE(["What you see", "Diagnosis", "What helps"],
               ["Training and validation error both high", "Underfitting (high bias)", "A richer model, better features, less regularization"],
               ["Training error low, validation much higher", "Overfitting (high variance)", "More data, regularization, a simpler model, early stopping, bagging"],
               ["Validation score too good to be true", "Leakage", "Audit the features and the split"]),
         P("More model complexity lowers bias and raises variance. More data lowers variance, not bias. L1 sets coefficients to zero, L2 shrinks them; scale the features first. A larger <code>alpha</code> is stronger regularization, a larger <code>C</code> is weaker.")),
    card("Random forest or boosting",
         TABLE(["", "Random forest", "Gradient boosting"],
               ["Trees", "Deep, built independently", "Shallow, built one at a time on the errors so far"],
               ["Mainly cuts", "Variance", "Bias"],
               ["More trees", "Never overfits; gains flatten", "Can overfit: small learning rate, early stopping"],
               ["Tuning", "Light", "Learning rate, depth, tree count"]),
         P("Trees need no scaling and find interactions. Lower <code>max_depth</code> or raise <code>min_samples_leaf</code> to cut overfitting. Gini impurity is 1 minus the sum of the squared class shares: 0 is pure.")),
    card("Classification metrics",
         TABLE(["Metric", "Formula", "Reads as"],
               ["Precision", "TP / (TP + FP)", "Of the flagged, how many are real"],
               ["Recall", "TP / (TP + FN)", "Of the real, how many you caught"],
               ["Specificity", "TN / (TN + FP)", "Of the negatives, how many you cleared"],
               ["F1", "2PR / (P + R)", "Low if either one is low"],
               ["Accuracy", "(TP + TN) / all", "Misleading when classes are imbalanced"]),
         P("TP 40, FP 10, FN 20, TN 930: accuracy 0.970, precision 0.800, recall 0.667, F1 0.727, and specificity 0.989."),
         UL("A higher threshold lowers recall and usually raises precision.",
            "ROC AUC is the chance that a random positive scores above a random negative: 0.5 is random, 1 is perfect. It measures ranking only.",
            "With rare positives, skip accuracy and read precision, recall, F1, or PR AUC.")),
    card("Regression metrics",
         UL("MAE counts errors in proportion and resists outliers; the best constant guess is the median.",
            "MSE and RMSE square the errors, so large ones dominate; the best constant guess is the mean.",
            "RMSE and MAE are in the units of y, and RMSE is never below MAE. A wide gap means a few large errors.",
            "R squared is the share of variance explained. It can be negative on new data.")),
    card("Validation and leakage",
         UL("Train to fit, validation to choose, test to report once.",
            "k-fold: train on k - 1 parts, validate on the last, rotate, average. Stratified keeps class shares; group keeps one entity together; time order trains on the past.",
            "Leakage: a scaler, imputer, encoder, or feature selector fitted before the split; a feature recorded after the target; the same entity on both sides.",
            "The fix: split first, fit on train only, and put the steps in a Pipeline inside cross-validation.")),
    card("Imbalanced classes",
         UL("Stratify the split, and report precision, recall, F1, or PR AUC.",
            "<code>class_weight='balanced'</code> makes minority errors cost more: more recall, less precision.",
            "Moving the threshold trades precision for recall with no retraining.",
            "Resampling applies to the training rows only. Weights and resampling distort the probabilities.")),
)
fact(40 / 50, "0.800", 3)
fact(40 / 60, "0.667", 3)
fact((40 + 930) / 1000, "0.970", 3)
fact(2 * 0.8 * (40 / 60) / (0.8 + 40 / 60), "0.727", 3)
fact(930 / 940, "0.989", 3)

# =====================================================================================================================
# 7. The notebook and versions
# =====================================================================================================================
section(
    "nb", "The notebook", "Keys, help without leaving the notebook, and code that works across library versions.",
    card("Keys in JupyterLab",
         TABLE(["Keys", "Does"],
               ["Shift+Enter", "Run the cell and move to the next"],
               ["Ctrl+Enter", "Run the cell and stay"],
               ["Alt+Enter", "Run the cell and insert one below"],
               ["Esc, then Enter", "Command mode, then back to editing"],
               ["A, B", "Insert a cell above, below (command mode)"],
               ["D, D", "Delete the cell"],
               ["Z", "Undo the cell operation"],
               ["M, Y", "Markdown cell, code cell"],
               ["Ctrl+Shift+-", "Split the cell at the cursor"],
               ["I, I and 0, 0", "Interrupt, restart the kernel"],
               ["Tab, Shift+Tab", "Complete a name, show a function's arguments"],
               ["Ctrl+/", "Comment or uncomment the lines"],
               ["Ctrl+S", "Save"])),
    card("Help without a search",
         CODE("""
             help(pd.merge)                 # the full docstring
             pd.merge?                      # the same, in Jupyter
             [m for m in dir(pd.Series.str) if not m.startswith('_')]
             pd.__version__, np.__version__
             import sklearn; sklearn.__version__
             """, run=None),
         P("The task folder has <code>main.sh</code>, which runs the sample tests. In the terminal: <code>bash main.sh</code>. The README tab lists the Python and library versions.")),
    card("Code that works in every version",
         UL("<code>pd.get_dummies(df, columns=cols, dtype=int)</code>: 0 and 1, not True and False.",
            "<code>groupby('band', observed=False)</code>: empty bands keep their row.",
            "<code>df.corr(numeric_only=True)</code>: text columns don't raise an error.",
            "<code>OneHotEncoder(sparse_output=False)</code>. Older scikit-learn: <code>sparse=False</code>.",
            "RMSE: <code>mean_squared_error(y, p) ** 0.5</code>.",
            "<code>df.loc[mask, col] = v</code>, never chained assignment.",
            "<code>pd.to_datetime(s, format=...)</code>, so the day and the month don't swap.")),
    card("Fast fixes",
         TABLE(["Error", "Fix"],
               ["<code>KeyError: 'x'</code>", "<code>print(df.columns.tolist())</code>; strip spaces, check the case"],
               ["Merge on int64 and str", "<code>astype(str)</code> on both keys"],
               ["Length mismatch on assign", "Use <code>.values</code>, or <code>merge</code> on a key"],
               ["Could not convert string to float", "<code>pd.to_numeric(..., errors='coerce')</code>, then count the NaN"],
               ["Input contains NaN", "Impute in the pipeline, or use HistGradientBoosting"],
               ["Found unknown categories", "<code>OneHotEncoder(handle_unknown='ignore')</code>"],
               ["A test fails on 3.0 versus 3", "<code>fillna(0).astype(int)</code> before saving"])),
    page=True,
)


# ---------------------------------------------------------------------------------------------------------------------
# Checks
# ---------------------------------------------------------------------------------------------------------------------
DASH = re.compile("[‒–—―−]")
FILLER = re.compile(r"\b(simply|just|please note|obviously|easily|basically)\b", re.I)


def texts():
    for s in SECTIONS:
        yield s["id"], s["title"]
        yield s["id"], s["sub"]
        for c in s["cards"]:
            yield s["id"], c["title"]
            for b in c["blocks"]:
                if b["kind"] in ("p", "trap"):
                    yield s["id"], b["html"]
                elif b["kind"] in ("ul", "ol"):
                    yield from ((s["id"], i) for i in b["items"])
                elif b["kind"] == "table":
                    yield from ((s["id"], x) for row in [b["head"], *b["rows"]] for x in row)
                elif b["kind"] == "code":
                    yield s["id"], "\n".join(ln.split("#", 1)[1] for ln in b["code"].splitlines() if "#" in ln)


def plain(html):
    return re.sub(r"<[^>]+>", "", html).replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")


def run_block(sid, b):
    pre = textwrap.dedent(b["files"].get("prefix", ""))
    source = SETUP[b["run"]] + "\n" + pre + "\n" + b["code"] + "\n" + b["check"] + "\nprint('ok')\n"
    with tempfile.TemporaryDirectory(prefix="ninety-cheat-") as folder:
        path = Path(folder) / "block.py"
        path.write_text(source)
        r = subprocess.run([sys.executable, "-W", "error::FutureWarning", "-W", "error::DeprecationWarning", str(path)],
                           cwd=folder, capture_output=True, text=True, timeout=300)
    if r.returncode != 0 or not r.stdout.rstrip().endswith("ok"):
        first = b["code"].splitlines()[0]
        raise SystemExit(f"cheatsheet {sid}: the block starting {first!r} failed:\n{r.stderr[-3000:]}")


def check():
    problems = []
    all_text = []
    for sid, t in texts():
        p = plain(t)
        all_text.append(p)
        if DASH.search(p):
            problems.append(f"{sid}: a dash other than a hyphen in {p[:60]!r}")
        if "!" in re.sub(r"<code>.*?</code>", "", t):
            problems.append(f"{sid}: an exclamation mark in {p[:60]!r}")
        if "$" in p:
            problems.append(f"{sid}: a dollar sign in {p[:60]!r}")
        if FILLER.search(re.sub(r"<code>.*?</code>", "", t)):
            problems.append(f"{sid}: a filler word in {p[:60]!r}")
    for s in SECTIONS:
        for c in s["cards"]:
            for b in c["blocks"]:
                if b["kind"] == "code":
                    if DASH.search(b["code"]):
                        problems.append(f"{s['id']}: a dash other than a hyphen in code")
                    lim = 100 if c["wide"] else 56   # what fits a card on A4 at 7.3 pt
                    long = [ln for ln in b["code"].splitlines() if len(ln) > lim]
                    if long:
                        problems.append(f"{s['id']}: code lines over {lim} characters in {c['title']!r}: {long}")
                    compile(b["code"].replace("pd.merge?", "pd.merge"), f"<{s['id']}>", "exec")
    joined = "\n".join(all_text)
    for value, shown, places in FACTS:
        if shown not in joined:
            problems.append(f"fact {shown!r} is not in the text")
        if places is not None and f"{value:.{places}f}" != shown:
            problems.append(f"fact {shown!r} is {value:.{places}f}")
        if places is None and ":" not in shown and not re.fullmatch(r"\d+(\.\d+)?", shown):
            problems.append(f"fact {shown!r}: unreadable")
        if places is None and ":" not in shown and float(shown) != round(value, 6):
            problems.append(f"fact {shown!r} is {value}")
        if places is None and ":" in shown and int(shown.split(":")[0]) != value:
            problems.append(f"fact {shown!r} is {value}:00")
    if problems:
        raise SystemExit("cheatsheet:\n  " + "\n  ".join(problems))
    ran = 0
    for s in SECTIONS:
        for c in s["cards"]:
            for b in c["blocks"]:
                if b["kind"] == "code" and b["run"]:
                    run_block(s["id"], b)
                    ran += 1
    return ran


def pandas3_facts():
    """The pandas 3 claims in the sheet, checked against the installed pandas."""
    import warnings

    import pandas as pd
    assert pd.__version__.startswith("3."), "check the pandas 3 claims with pandas 3"
    df = pd.DataFrame({"x": [1.0, None, 3.0]})
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        df["x"].fillna(0, inplace=True)
        df["x"][df["x"] > 1] = 0
    assert df["x"].isna().sum() == 1 and df["x"].iloc[2] == 3.0, "inplace and chained assignment changed the frame"
    assert round(2.675, 2) == 2.67 and pd.Series([2.675]).round(2).iloc[0] == 2.68
    s = pd.read_json(__import__("io").StringIO('{"code": "0042"}\n'), lines=True)["code"]
    assert s.iloc[0] == 42, "read_json keeps 0042"
    try:
        pd.to_datetime(["2024-01-05", "2024-04-15 18:30"])
        raise AssertionError("to_datetime read two layouts without format=")
    except ValueError:
        pass
    assert pd.to_datetime(["2024-01-05", "2024-04-15 18:30"], format="mixed").notna().all()
    q = pd.Series([10, 12, 13, 15, 18, 20, 22, 60]).quantile([0.25, 0.75]).tolist()
    assert q == [12.75, 20.5]


def data():
    pages = []
    for s in SECTIONS:
        pages.append(dict(id=s["id"], title=s["title"], sub=s["sub"], page=s["page"],
                          cards=[dict(title=c["title"], wide=c["wide"],
                                      blocks=[{k: v for k, v in b.items() if k in ("kind", "html", "items", "head", "rows", "cls", "code")} for b in c["blocks"]])
                                 for c in s["cards"]]))
    return dict(title="Cheatsheet", sections=pages)


def main():
    pandas3_facts()
    ran = check()
    d = data()
    body = json.dumps(d, ensure_ascii=False, indent=1)
    OUT.write_text("// Generated by dev/cheatsheet.py from its sections. Edit that file, not this one.\n"
                   f"export const CHEAT = {body};\n")
    cards = sum(len(s["cards"]) for s in SECTIONS)
    print(f"cheatsheet: {len(SECTIONS)} sections, {cards} cards, {ran} code blocks run, {len(FACTS)} numbers checked -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
