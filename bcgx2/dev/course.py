"""The refresher: short lessons for each of the four questions, from exact summaries to models that clear their bar.

Each lesson is a list of blocks: text, a check question, a Python snippet to run, and the lines to keep.
bank.assemble() calls build(), which checks every stated number before it writes the lessons.
"""
import re
from math import comb, exp, log, perm, sqrt

PARTS = [
    dict(id=1, title="Exploratory analysis",
         blurb="Exact summary numbers: clean types, missing values, bands and shares, outliers, and a chart the tests can find."),
    dict(id=2, title="Querying and retrieval",
         blurb="Read each file without changing a key, join without losing or doubling rows, and write SQL logic in pandas."),
    dict(id=3, title="Cleaning and preprocessing",
         blurb="Learn every number from the training rows, encode categories the same way twice, and tidy text, dates, and duplicates."),
    dict(id=4, title="Machine learning for the model question",
         blurb="Why a model misses its bar, and what to change: fit, model choice, the metric and its threshold, and leakage."),
]

LESSONS = []
ROUND = "Round your answer to three decimal places."


def lesson(id, part, title, minutes, intro):
    LESSONS.append(dict(id=id, part=part, title=title, minutes=minutes, intro=intro, blocks=[], facts=[]))


def _cur():
    return LESSONS[-1]


def text(html):
    _cur()["blocks"].append(dict(kind="text", html=html.strip()))


def fact(value, shown):
    """A number that the lesson states. build() checks the arithmetic and that the text shows it."""
    _cur()["facts"].append((float(value), shown))


def _check_id():
    return f"{_cur()['id']}-c{sum(1 for b in _cur()['blocks'] if b['kind'] == 'check') + 1}"


def num(stem, exact, explain, decimals=3, tail=True):
    q = dict(id=_check_id(), module=_cur()["part"], type="numeric", title="", lesson=_cur()["id"],
             stem=f"<p>{stem}{' ' + ROUND if tail else ''}</p>", exact=float(exact),
             answer=f"{round(float(exact) + 1e-12, decimals):.{decimals}f}", decimals=decimals, explain=explain, ref="", minutes=0)
    _cur()["blocks"].append(dict(kind="check", q=q))


def pick(stem, options, explain):
    """options: (text, is_correct, why). One correct option makes it single choice."""
    n_true = sum(1 for _, ok, _ in options if ok)
    assert n_true >= 1 and len(options) >= 4, _check_id()
    q = dict(id=_check_id(), module=_cur()["part"], type="single" if n_true == 1 else "multi", title="", lesson=_cur()["id"],
             stem=f"<p>{stem}</p>", options=[dict(text=t, correct=bool(ok), why=w) for t, ok, w in options],
             explain=explain, ref="", minutes=0)
    _cur()["blocks"].append(dict(kind="check", q=q))


def lab(title, code, note):
    _cur()["blocks"].append(dict(kind="lab", title=title, code=code.strip() + "\n", note=note))


def keys(*items):
    _cur()["blocks"].append(dict(kind="keys", items=list(items)))


# =====================================================================================================
# Question 1: exploratory analysis
# =====================================================================================================
lesson("ea-numbers", 1, "Clean numbers, then summarize", 9,
       "Most points lost in the analysis question come from a number stored as text, a missing value counted the wrong way, "
       "or a fraction where a percentage was asked for. Fix the types first, then summarize.")

text(r"""
<h3>Fix the types first</h3>
<p>Run <code>df.dtypes</code> before you summarize anything. A column of prices stored as text shows as <code>str</code>, or <code>object</code> in older pandas, and you can't average it.</p>
<pre class="code"><code>clean = df["nightly_rate"].str.replace(r"[^0-9.]", "", regex=True)
df["rate"] = pd.to_numeric(clean, errors="coerce")
df["rate"].isna().sum()   # how many values didn't parse</code></pre>
<ul><li>The pattern <code>[^0-9.]</code> removes every character that is not a digit or a point, so <code>SGD 1,240.50</code> becomes <code>1240.50</code>.</li>
<li><code>errors="coerce"</code> turns anything that is still not a number into NaN. Count the NaN values before and after, so you know whether you lost real data.</li>
<li>To keep the sign of negative amounts, keep the minus sign too: <code>[^0-9.-]</code>.</li></ul>
<h3>Missing values in a summary</h3>
<table><thead><tr><th>You call</th><th>Missing values are</th></tr></thead><tbody>
<tr><td><code>mean()</code>, <code>sum()</code>, <code>median()</code>, <code>std()</code></td><td>Skipped</td></tr>
<tr><td><code>count()</code></td><td>Not counted</td></tr>
<tr><td><code>len(s)</code>, <code>s.size</code>, <code>groupby(...).size()</code></td><td>Counted</td></tr>
<tr><td><code>nunique()</code>, <code>value_counts()</code></td><td>Left out, unless you pass <code>dropna=False</code></td></tr>
<tr><td><code>groupby("key")</code></td><td>Rows with a missing key are dropped, unless you pass <code>dropna=False</code></td></tr>
</tbody></table>
<div class="ex"><p><b>Worked example.</b> Four bookings have review scores of 8, 6, missing, and 10. The mean is 24 / 3 = 8.0, <code>count()</code> is 3, and <code>len()</code> is 4. The share of bookings with a review is 3 / 4, which is 75%.</p></div>
""")
fact(24 / 3, "8.0")
fact(100 * 3 / 4, "75")

num('Of 8 bookings, 2 have no review score, and the other 6 scores add up to 45. What does <code>df["review_score"].mean()</code> return?',
    45 / 6,
    "<p>The mean skips the 2 missing values and divides by 6: 45 / 6 = 7.5. Dividing by all 8 rows gives 5.625, which treats a missing score as a 0.</p>")

text(r"""
<h3>Two standard deviations</h3>
<p>pandas and NumPy divide by different counts.</p>
<table><thead><tr><th>Call</th><th>Divides by</th><th>Name</th></tr></thead><tbody>
<tr><td><code>s.std()</code>, <code>describe()</code></td><td>\(n - 1\)</td><td>Sample, <code>ddof=1</code></td></tr>
<tr><td><code>np.std(x)</code>, <code>s.std(ddof=0)</code>, <code>StandardScaler</code></td><td>\(n\)</td><td>Population, <code>ddof=0</code></td></tr>
</tbody></table>
<div class="ex"><p><b>Worked example.</b> For 2, 4, 4, 4, 5, 5, 7, and 9, the mean is 5. The population standard deviation is 2.000, and the sample standard deviation is 2.138.</p></div>
<p>Use the pandas default unless the task names the other one.</p>
<h3>Percentages and rounding</h3>
<ul><li>A share is a fraction from 0 to 1. A percentage is 100 times the share. A column named <code>share_pct</code> wants the percentage.</li>
<li><code>value_counts(normalize=True)</code> and the mean of a True/False column both give fractions.</li>
<li><mark>Round once, at the end</mark>, to the places the task asks for. Rounding the parts before you add them makes the total drift.</li></ul>
<div class="trap"><p><b>Watch for.</b> Python's <code>round(2.675, 2)</code> gives 2.67, but pandas' <code>.round(2)</code> on the same value gives 2.68. Python rounds the stored value, which is a hair below 2.675, while pandas multiplies by 100 first. Round a whole column with pandas' <code>.round()</code>, and don't mix the two.</p></div>
""")
fact(sqrt(sum((x - 5) ** 2 for x in [2, 4, 4, 4, 5, 5, 7, 9]) / 8), "2.000")
fact(sqrt(32 / 7), "2.138")

pick('No booking is missing its channel. The task asks for <code>share_pct</code>, each channel\'s share of all bookings. Select every line that gives it.',
     [('<code>df["channel"].value_counts(normalize=True) * 100</code>', True, "normalize=True gives fractions, and 100 times a fraction is the percentage."),
      ('<code>df["channel"].value_counts() / len(df) * 100</code>', True, "With no missing channel, len(df) is the number of bookings, so this gives the same numbers."),
      ('<code>df["channel"].value_counts(normalize=True)</code>', False, "That is the fraction. A share_pct of 0.25 should be 25."),
      ('<code>df.groupby("channel").size() / df["channel"].nunique() * 100</code>', False, "nunique() is the number of channels, not the number of bookings.")],
     '<p>Divide by the number of bookings, then multiply by 100. If some channels were missing, the two right answers would differ, because <code>normalize=True</code> divides only by the bookings that have a channel.</p>')

lab("Clean a price column", """
import pandas as pd

df = pd.DataFrame({
    "room": ["Std", "Std", "Deluxe", "Suite", "Deluxe", "Std"],
    "nightly_rate": ["SGD 180.00", "SGD 195.50", "SGD 1,240.50", None,
                     "SGD 320.00", "n/a"],
})
print(df.dtypes, "\\n")

clean = df["nightly_rate"].str.replace(r"[^0-9.]", "", regex=True)
df["rate"] = pd.to_numeric(clean, errors="coerce")
print(df, "\\n")

print("rows:", len(df), " rates:", df["rate"].count())
print("mean of the rates:", round(df["rate"].mean(), 2))
print("pandas std, ddof=1:", round(df["rate"].std(), 2))
print("population std, ddof=0:", round(df["rate"].std(ddof=0), 2))
print(df["room"].value_counts(normalize=True).mul(100).round(1))
""", "The prices arrive as text. After the strip and to_numeric, four of the six rows have a rate: the missing one and the n/a become NaN. The mean, 484.0, divides by those 4. The two standard deviations differ because the sample one divides by n - 1. The last table is normalize=True times 100: the room shares as percentages.")

keys("Check df.dtypes first. A number stored as text can't be summarized.",
     "Strip labels and commas, then pd.to_numeric(..., errors='coerce'). Count the NaN values it made.",
     "mean, sum, median, count, nunique, and value_counts skip missing values. len and size don't.",
     "pandas std() uses ddof=1. np.std and StandardScaler use ddof=0.",
     "A percentage is 100 times the fraction. Round once, at the end, with .round().")

# -----------------------------------------------------------------------------------------------------
lesson("ea-groups", 1, "Groups, bands, and shares", 10,
       "Most analysis tasks end in a small table: one row per group or band, in a set order, with counts and shares. "
       "Three tools build it: groupby, pd.cut, and crosstab.")

text(r"""
<h3>One row per group</h3>
<pre class="code"><code>out = (df.groupby("room_type", as_index=False)
         .agg(bookings=("booking_id", "count"),
              avg_rate=("rate", "mean")))</code></pre>
<ul><li>Named aggregation, <code>new_name=(column, function)</code>, gives the columns the names the task asks for in one step.</li>
<li><code>as_index=False</code> keeps <code>room_type</code> as a column, so <code>to_csv(index=False)</code> still writes it. <code>reset_index()</code> does the same afterward.</li>
<li><code>"count"</code> counts the values that aren't missing in that column. <code>"size"</code> counts rows.</li>
<li>Groups come out sorted by the key. For any other order, sort with a tiebreaker so that equal values land in a fixed order: <code>sort_values(["bookings", "room_type"], ascending=[False, True])</code>.</li></ul>
<h3>Bands with pd.cut</h3>
<pre class="code"><code>edges = [0, 1, 3, 7, np.inf]
labels = ["1 night", "2-3 nights", "4-7 nights", "8+ nights"]
df["band"] = pd.cut(df["nights"], bins=edges, labels=labels)</code></pre>
<p>By default each band includes its right edge and leaves out its left edge: (0, 1], (1, 3], (3, 7], and (7, inf). For whole nights, (1, 3] holds 2 and 3, which matches its label.</p>
<ul><li><code>right=False</code> flips this to [0, 1), [1, 3), and so on.</li>
<li><code>include_lowest=True</code> puts a value equal to the first edge into the first band.</li>
<li>A value outside every band becomes NaN. Check <code>df["band"].isna().sum()</code> after you cut.</li></ul>
<div class="trap"><p><b>Watch for.</b> An empty band disappears. <code>pd.cut</code> returns a category, and in pandas 3, <code>groupby</code> on a category keeps only the bands that occur. Pass <code>observed=False</code>, or <code>reindex(labels, fill_value=0)</code>, so that an empty band still gets its row with a 0. <code>value_counts()</code> lists every band but sorts by count, so add <code>sort=False</code> to keep the band order.</p></div>
""")

num("Stays last 1, 1, 2, 3, 3, 3, 5, 7, 8, and 14 nights. You cut them with <code>bins=[0, 1, 3, 7, np.inf]</code> and the default <code>right=True</code>. How many stays land in the band (3, 7]?",
    2,
    "<p>(3, 7] leaves out 3 and includes 7, so it holds 5 and 7: 2 stays. The three stays of 3 nights are in (1, 3].</p>",
    decimals=0, tail=False)

text(r"""
<h3>Shares inside each group</h3>
<pre class="code"><code>pd.crosstab(df["month"], df["status"], normalize="index") * 100</code></pre>
<table><thead><tr><th><code>normalize=</code></th><th>What adds up to 100%</th><th>It reads as</th></tr></thead><tbody>
<tr><td><code>"index"</code></td><td>Each row</td><td>The share of each status within a month</td></tr>
<tr><td><code>"columns"</code></td><td>Each column</td><td>The share of each month within a status</td></tr>
<tr><td><code>"all"</code></td><td>The whole table</td><td>The share of all bookings</td></tr>
</tbody></table>
<p>For a True/False or 0/1 column, the mean is the share of True. <code>df.groupby("channel")["cancelled"].mean() * 100</code> is each channel's cancellation rate.</p>
""")

pick("<code>cancelled</code> is True or False. You need each channel's cancellation rate, as a percentage. Select every line that gives it.",
     [('<code>df.groupby("channel")["cancelled"].mean() * 100</code>', True, "The mean of a True/False column is the share of True within each channel."),
      ('<code>pd.crosstab(df["channel"], df["cancelled"], normalize="index")[True] * 100</code>', True, "Each row adds up to 1, so the True column is the share cancelled within the channel."),
      ('<code>pd.crosstab(df["channel"], df["cancelled"], normalize="columns")[True] * 100</code>', False, "That is each channel's share of all cancellations, a different number."),
      ('<code>df.groupby("channel")["cancelled"].sum() / len(df) * 100</code>', False, "It divides by every booking in the file, not by the bookings in the channel."),
      ('<code>df.groupby("channel")["cancelled"].count() * 100</code>', False, "count() counts the rows in each channel, cancelled or not.")],
     "<p>A rate inside a group divides by the size of that group. Read <code>normalize</code> as the direction that adds up to 100%.</p>")

lab("Bands that keep their empty rows", """
import numpy as np
import pandas as pd

df = pd.DataFrame({
    "room": ["Std"] * 6 + ["Suite"] * 4,
    "nights": [1, 1, 2, 3, 5, 9, 3, 4, 7, 12],
    "cancelled": [0, 1, 0, 0, 1, 0, 1, 0, 0, 0],
})
edges = [0, 1, 3, 7, np.inf]
labels = ["1 night", "2-3 nights", "4-7 nights", "8+ nights"]
df["band"] = pd.cut(df["nights"], bins=edges, labels=labels)

suites = df[df["room"] == "Suite"]
print(suites.groupby("band").size(), "\\n")
print(suites.groupby("band", observed=False).size(), "\\n")

out = suites.groupby("band", observed=False).size().reset_index(name="bookings")
out["share_pct"] = (100 * out["bookings"] / out["bookings"].sum()).round(1)
print(out, "\\n")

print(df.groupby("room")["cancelled"].mean().mul(100).round(1))
""", "Suites have no 1-night stay. The plain groupby leaves that band out, and observed=False brings it back with a 0, so the table has all four bands in their order. The last lines are cancellation rates: the mean of a 0/1 column, times 100.")

keys("groupby(...).agg(name=(column, function)) names the columns in one step. as_index=False keeps the key.",
     "pd.cut bands include their right edge: (1, 3] is 2 and 3. right=False flips it.",
     "An empty band vanishes from groupby on a category. Use observed=False, or reindex with fill_value=0.",
     "normalize='index' makes each row add up to 100%. The mean of a True/False column is a share.",
     "Sort with a tiebreaker, so the row order is the one the task asks for.")

# -----------------------------------------------------------------------------------------------------
lesson("ea-spread", 1, "Outliers, correlation, and charts", 9,
       "Flagging unusual values, finding what moves a number, and saving a chart are the other common analysis steps. "
       "Each has a default that quietly changes the result.")

text(r"""
<h3>Quartiles and the IQR rule</h3>
<pre class="code"><code>q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
flagged = (s &lt; low) | (s &gt; high)</code></pre>
<p>pandas finds a quartile by interpolating between the two nearest values. With \(n\) sorted values, the quartile for \(p\) sits at position \((n - 1) \times p\), counting from 0.</p>
<div class="ex"><p><b>Worked example.</b> For 10, 12, 13, 15, 18, 20, 22, and 60, Q1 sits at position 1.75, three quarters of the way from 12 to 13, so Q1 = 12.75. Q3 sits at position 5.25, so Q3 = 20.5. The IQR is 7.75, and the upper fence is 20.5 + 1.5 × 7.75 = 32.125, so 60 is flagged. The lower fence is 1.125.</p></div>
<ul><li>A value equal to a fence is not outside it. Use <code>&lt;</code> and <code>&gt;</code> unless the task says otherwise.</li>
<li><code>s.between(low, high)</code> includes both ends, so its opposite is the outside rule.</li></ul>
""")
fact(12.75, "12.75")
fact(20.5, "20.5")
fact(7.75, "7.75")
fact(20.5 + 1.5 * 7.75, "32.125")
fact(12.75 - 1.5 * 7.75, "1.125")

num("Nightly rates are 100, 110, 120, 130, 140, 150, 160, and 400. With the pandas default quantiles, what is the upper fence, Q3 + 1.5 × IQR?",
    152.5 + 1.5 * (152.5 - 117.5),
    "<p>Q1 sits at position 1.75: 110 + 0.75 × 10 = 117.5. Q3 sits at position 5.25: 150 + 0.25 × 10 = 152.5. The IQR is 35, so the upper fence is 152.5 + 52.5 = 205. Only 400 is above it.</p>")

text(r"""
<h3>Correlation</h3>
<ul><li><code>df.corr(numeric_only=True)</code> gives Pearson correlations between every pair of number columns. Without <code>numeric_only=True</code>, a text column raises an error.</li>
<li>Pearson measures a straight-line relationship, from -1 to 1. One extreme row can move it a lot.</li>
<li><code>method="spearman"</code> correlates the ranks instead. It catches any relationship that only goes one way, and one extreme value moves it less.</li>
<li>To find the strongest relationship whatever its direction, sort by the absolute value, and report the signed value: <code>corr["rate"].drop("rate").abs().sort_values(ascending=False)</code>.</li></ul>
""")

pick("You need the feature most strongly related to <code>nightly_rate</code>, in either direction. Its correlations are adults 0.42, lead_days -0.61, nights 0.18, and review_score 0.05. Which feature is it?",
     [("lead_days", True, "Its absolute value, 0.61, is the largest. The minus sign only says that the rate falls as lead_days rises."),
      ("adults", False, "0.42 is the largest positive value, but 0.61 is a stronger relationship."),
      ("review_score", False, "0.05 is close to no linear relationship at all."),
      ("nights", False, "0.18 is weak in either direction.")],
     "<p>Strength is the absolute value. The sign is the direction. Sort by <code>abs()</code> to choose, and keep the sign when you report it.</p>")

text(r"""
<h3>Charts the tests can find</h3>
<pre class="code"><code>fig, ax = plt.subplots(figsize=(8, 4))
monthly.plot(kind="bar", ax=ax)
ax.set_title("Cancellations by month")
ax.set_xlabel("Month")
ax.set_ylabel("Cancellations")
fig.tight_layout()
fig.savefig("cancellations.png")
plt.close(fig)</code></pre>
<ul><li>Save to the exact file name the task gives, in the working folder.</li>
<li><mark>Save before you show.</mark> In a notebook, <code>plt.show()</code> hands the figure off, and a <code>savefig</code> after it can write an empty image.</li>
<li>Set the title and the axis labels as the task words them. A test can read them back.</li>
<li><code>plt.close(fig)</code> keeps the next chart from drawing on top of this one.</li>
<li>Use a line chart for a value over time, and a bar chart for a value per category.</li></ul>
""")

lab("Flag, correlate, and save a chart", """
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

df = pd.DataFrame({"rate": [100, 110, 120, 130, 140, 150, 160, 400],
                   "lead_days": [90, 80, 70, 65, 40, 30, 20, 5]})
s = df["rate"]
q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("Q1", q1, " Q3", q3, " IQR", iqr, " fences", low, "and", high)
print("flagged:", s[(s < low) | (s > high)].tolist(), "\\n")

print("pearson: ", round(s.corr(df["lead_days"]), 3))
print("spearman:", round(s.corr(df["lead_days"], method="spearman"), 3), "\\n")

fig, ax = plt.subplots(figsize=(6, 3))
ax.bar(range(len(s)), s)
ax.set_title("Nightly rates")
ax.set_xlabel("Booking")
ax.set_ylabel("Rate")
fig.tight_layout()
fig.savefig("rates.png")
plt.close(fig)
print("rates.png saved:", os.path.exists("rates.png"))
print("title:", ax.get_title(), "| y label:", ax.get_ylabel())
""", "Only 400 is outside the fences of 65 and 205. The rate falls as lead_days rises, so both correlations are negative. Spearman is exactly -1, because the order is perfectly reversed. Pearson is weaker, because the one extreme rate breaks the straight line. The chart is saved and closed, and its title and label read back as they were set.")

keys("IQR = Q3 - Q1. Flag below Q1 - 1.5 IQR or above Q3 + 1.5 IQR. pandas quantiles interpolate.",
     "A value on a fence is not outside it. between() includes both ends.",
     "corr(numeric_only=True) is Pearson. Choose by the absolute value, and report the sign.",
     "fig, ax = plt.subplots(), set the title and labels, savefig with the exact name, then close.",
     "savefig before show, never after.")

# =====================================================================================================
# Question 2: querying and retrieval
# =====================================================================================================
lesson("qr-read", 2, "Read every file without changing a key", 9,
       "The retrieval question hands you several files in different shapes. Each format has a reading default that can change a key "
       "or a number before you join anything.")

text(r"""
<h3>One reader for each shape</h3>
<table><thead><tr><th>File</th><th>Read it with</th><th>Watch for</th></tr></thead><tbody>
<tr><td>CSV</td><td><code>pd.read_csv("orders.csv")</code></td><td>Codes with leading zeros: <code>dtype={"store_code": str}</code></td></tr>
<tr><td>CSV with European numbers</td><td><code>pd.read_csv(path, sep=";", decimal=",")</code></td><td>Without them, <code>12,50</code> stays text</td></tr>
<tr><td>JSON Lines, one object per line</td><td><code>pd.read_json(path, lines=True)</code></td><td>Without <code>lines=True</code>, the read fails</td></tr>
<tr><td>Nested JSON</td><td><code>json.load</code>, then <code>pd.json_normalize(data, record_path="stores", meta=["region"])</code></td><td>One row per inner record, with the outer fields repeated</td></tr>
</tbody></table>
<div class="trap"><p><b>Watch for.</b> Both readers guess types. <code>read_csv</code> turns <code>0042</code> into the number 42, and <code>read_json</code> does the same to the JSON string <code>"0042"</code>. Pass <code>dtype={"store_code": str}</code> to both, so the key keeps its zeros.</p></div>
""")

pick("orders.csv has a <code>store_code</code> column with values such as 0042. You read it with a plain <code>pd.read_csv</code> and merge it with a stores table whose <code>store_code</code> is the text \"0042\". What happens?",
     [('pandas reads <code>store_code</code> as the number 42, and the merge stops with an error about int64 and str keys. Read it with <code>dtype={"store_code": str}</code>.', True, "read_csv guesses that a column of digits is a number, and the leading zeros go."),
      ("The merge works, because pandas compares both keys as text.", False, "pandas won't merge a number key with a text key. It raises a ValueError."),
      ("read_csv keeps 0042 as text, because of the leading zero.", False, "It doesn't. A column of digits becomes int64, and 0042 becomes 42."),
      ("The merge works once both frames are sorted by store_code.", False, "Sorting doesn't change the types, and the types are the problem.")],
     "<p>Read every ID and code as text unless you need arithmetic on it. A key with leading zeros is a label, not a number.</p>")

text(r"""
<h3>Make the files match before you stack or join</h3>
<ul><li><b>Names.</b> Rename to one set of names: <code>rename(columns={"id": "store_id"})</code>. To tidy every header, <code>df.columns = df.columns.str.strip().str.lower()</code>.</li>
<li><b>Types.</b> The same key needs the same type in every file. Convert with <code>astype(str)</code> or <code>astype(int)</code>.</li>
<li><b>Dates.</b> <code>pd.to_datetime(s, format="%Y-%m-%d")</code>. With a format, a date in another layout fails loudly instead of being guessed. If two files write dates differently, parse each with its own format before you stack them.</li>
<li><b>Stacking.</b> <code>pd.concat([jan, feb], ignore_index=True)</code> lines the columns up by name. A column missing from one file fills with NaN, so a misspelled header shows up as an extra column.</li></ul>
<p><mark>Check the shape after every read and every stack.</mark> <code>df.shape</code>, <code>df.dtypes</code>, and <code>df.duplicated().sum()</code> take a second and catch most reading mistakes.</p>
""")

num("jan.csv has 120 rows and feb.csv has 95. Neither file repeats a row of its own, but 3 rows of feb.csv repeat rows of jan.csv exactly. How many rows are left after <code>pd.concat([jan, feb], ignore_index=True).drop_duplicates()</code>?",
    120 + 95 - 3,
    "<p>Stacking gives 120 + 95 = 215 rows. <code>drop_duplicates()</code> keeps the first copy of each repeated row and drops the other 3: 212 rows.</p>",
    decimals=0, tail=False)

lab("Read three shapes into one table", """
import io
import json

import pandas as pd

sales_text = "store_code;units;price\\n0042;3;12,50\\n0107;1;8,00\\n0230;2;4,75\\n"
print(pd.read_csv(io.StringIO(sales_text)).columns.tolist(), "\\n")
sales = pd.read_csv(io.StringIO(sales_text), sep=";", decimal=",",
                    dtype={"store_code": str})
print(sales.dtypes, "\\n")

lines = ('{"store_code": "0042", "target": 40}\\n'
         '{"store_code": "0107", "target": 10}\\n')
print(pd.read_json(io.StringIO(lines), lines=True)["store_code"].tolist())
targets = pd.read_json(io.StringIO(lines), lines=True, dtype={"store_code": str})
print(targets["store_code"].tolist(), "\\n")

regions = json.loads('''[
  {"region": "North", "stores": [{"code": "0042", "name": "Harbor"},
                                 {"code": "0107", "name": "Hill"}]},
  {"region": "South", "stores": [{"code": "0230", "name": "Bay"}]}]''')
stores = pd.json_normalize(regions, record_path="stores", meta=["region"])
stores = stores.rename(columns={"code": "store_code"})
print(stores, "\\n")

out = (sales.merge(stores, on="store_code", how="left")
            .merge(targets, on="store_code", how="left"))
out["revenue"] = out["units"] * out["price"]
print(out)
""", "Without sep=';', the whole header lands in one column. With sep, decimal, and dtype, the codes keep their zeros and the prices are numbers. The plain read_json turns the code 0042 into 42, and dtype fixes it. The left joins keep all three stores. Store 0230 has no target, so its target is NaN.")

keys("Read IDs and codes as text: dtype={'code': str}, in read_csv and in read_json.",
     "European numbers: sep=';' and decimal=','. JSON Lines: lines=True.",
     "Nested JSON: json_normalize with record_path for the rows and meta for the outer fields.",
     "Same names and the same types in every file before you stack or join.",
     "Check shape, dtypes, and duplicates after every read and every stack.")

# -----------------------------------------------------------------------------------------------------
lesson("qr-joins", 2, "Joins that keep the right rows", 10,
       "A join that drops rows or doubles them still returns a table that looks fine. "
       "Count the rows on both sides of every merge, and choose the join from the rows the answer needs.")

text(r"""
<h3>SQL joins in pandas</h3>
<table><thead><tr><th>SQL</th><th>pandas</th><th>Keeps</th></tr></thead><tbody>
<tr><td><code>INNER JOIN</code></td><td><code>a.merge(b, on="id")</code></td><td>Rows with a match on both sides</td></tr>
<tr><td><code>LEFT JOIN</code></td><td><code>a.merge(b, on="id", how="left")</code></td><td>Every row of a, with NaN where b has no match</td></tr>
<tr><td><code>FULL OUTER JOIN</code></td><td><code>a.merge(b, on="id", how="outer")</code></td><td>Every row of both</td></tr>
<tr><td>Rows of a with no match (anti-join)</td><td><code>merge(..., how="left", indicator=True)</code>, then keep <code>_merge == "left_only"</code></td><td>Customers with no order, for example</td></tr>
<tr><td>Rows of a with a match (semi-join)</td><td><code>a[a["id"].isin(b["id"])]</code></td><td>Each row of a once, however many matches it has</td></tr>
</tbody></table>
<div class="ex"><p><b>Worked example.</b> Customers 101, 102, 103, and 104. Orders: three for 101, one for 102, and two for 105, a customer who isn't in the list. An inner join gives 4 rows. A left join gives 3 + 1 + 1 + 1 = 6 rows: 103 and 104 get one row each, with NaN in the order columns. An outer join gives 8 rows.</p></div>
""")
fact(3 + 1, "4")
fact(3 + 1 + 1 + 1, "6")
fact(3 + 1 + 1 + 1 + 2, "8")

num("customers has 50 rows, one per customer_id. orders has 180 rows: 170 belong to 40 of those customers, and 10 belong to customer_ids that aren't in customers. How many rows does <code>customers.merge(orders, on=\"customer_id\", how=\"left\")</code> have?",
    170 + 10,
    "<p>The 40 customers with orders give their 170 matched rows. The other 10 customers have no order, and each keeps one row with NaN: 170 + 10 = 180. The 10 orders with an unknown customer are dropped. The count happens to equal the number of orders, so check which rows you have, not only how many.</p>",
    decimals=0, tail=False)

text(r"""
<h3>A repeated key multiplies rows</h3>
<p>If the right-hand table has a key twice, every matching left row comes out twice, and a total computed afterward counts it twice.</p>
<pre class="code"><code>n = len(orders)
m = orders.merge(tiers, on="customer_id", how="left", validate="many_to_one")
assert len(m) == n</code></pre>
<ul><li><code>validate="many_to_one"</code> raises a <code>MergeError</code> when the right-hand keys are not unique, instead of returning extra rows.</li>
<li>A left join on a unique right-hand key keeps the row count exactly. Check <code>len()</code> before and after.</li>
<li>To fix it, make the lookup table one row per key first: <code>drop_duplicates("customer_id")</code>, or aggregate it.</li></ul>
<h3>Counting after a left join</h3>
<p>A customer with no orders still has one row after a left join, with NaN in the order columns. <code>size()</code> counts that row as 1. <code>count()</code> on an order column skips the NaN and gives 0. Another way: aggregate the orders first, merge the totals onto the customers, then <code>fillna(0).astype(int)</code>.</p>
""")

pick("After <code>m = customers.merge(orders, on=\"customer_id\", how=\"left\")</code>, you count orders per customer. Customer 103 has none. Select every line that gives 103 a count of 0.",
     [('<code>m.groupby("customer_id")["order_id"].count()</code>', True, "count() skips the NaN in order_id, so 103 gets 0."),
      ('<code>m.groupby("customer_id")["order_id"].nunique()</code>', True, "nunique() also skips NaN, and each order_id is distinct, so it counts the orders."),
      ('<code>m.groupby("customer_id").size()</code>', False, "size() counts rows, and 103 has one row filled with NaN."),
      ('<code>m["customer_id"].value_counts()</code>', False, "It counts rows per customer, so 103 gets 1.")],
     "<p>After a left join, count a column from the right-hand table. Counting rows gives every unmatched customer a 1.</p>")

lab("Watch the row counts", """
import pandas as pd

customers = pd.DataFrame({"customer_id": [101, 102, 103, 104],
                          "name": ["Aiko", "Bao", "Chen", "Dewi"]})
orders = pd.DataFrame({"order_id": [1, 2, 3, 4, 5, 6],
                       "customer_id": [101, 101, 101, 102, 105, 105],
                       "amount": [20, 35, 15, 50, 40, 10]})

for how in ["inner", "left", "outer"]:
    print(how, len(customers.merge(orders, on="customer_id", how=how)))

m = customers.merge(orders, on="customer_id", how="left", indicator=True)
print("\\nsize: ", m.groupby("customer_id").size().tolist())
print("count:", m.groupby("customer_id")["order_id"].count().tolist())
print("no orders:", m.loc[m["_merge"] == "left_only", "name"].tolist())
print("semi-join:", customers[customers["customer_id"].isin(orders["customer_id"])]
      ["name"].tolist())

tiers = pd.DataFrame({"customer_id": [101, 101, 102],
                      "tier": ["Gold", "Gold", "Blue"]})
print("\\norders:", len(orders), " after the merge:",
      len(orders.merge(tiers, on="customer_id", how="left")))
try:
    orders.merge(tiers, on="customer_id", how="left", validate="many_to_one")
except pd.errors.MergeError as err:
    print("validate stopped it with a", type(err).__name__)
""", "Inner, left, and outer give 4, 6, and 8 rows, as in the worked example. size() gives Chen and Dewi a 1, and count() gives them the 0 they should have. The tier table repeats customer 101, so the merge turns 6 orders into 9 rows, and validate stops it.")

keys("how='left' keeps every left row. Rows with no match get NaN.",
     "Anti-join: indicator=True, then keep '_merge' == 'left_only'. Semi-join: isin.",
     "A repeated key on the right multiplies rows. validate='many_to_one' stops it.",
     "Check len() before and after every merge.",
     "After a left join, count a right-hand column, not rows. Then fillna(0).")

# -----------------------------------------------------------------------------------------------------
lesson("qr-sql", 2, "SQL patterns in pandas", 11,
       "Retrieval tasks are SQL questions answered in pandas: filter, group, rank, compare with the row before, and keep a running total. "
       "Each SQL clause has a pandas line, and the window functions all start with a sort.")

text(r"""
<h3>From SQL to pandas</h3>
<table><thead><tr><th>SQL</th><th>pandas</th></tr></thead><tbody>
<tr><td><code>WHERE a &gt; 5 AND b = 'x'</code></td><td><code>df[(df["a"] &gt; 5) &amp; (df["b"] == "x")]</code>, with each condition in parentheses</td></tr>
<tr><td><code>GROUP BY g HAVING COUNT(*) &gt;= 3</code></td><td><code>t = df.groupby("g").size()</code>, then <code>t[t &gt;= 3]</code></td></tr>
<tr><td><code>ORDER BY a DESC, b</code></td><td><code>sort_values(["a", "b"], ascending=[False, True])</code></td></tr>
<tr><td><code>LIMIT 5</code></td><td><code>head(5)</code></td></tr>
<tr><td><code>ROW_NUMBER() OVER (PARTITION BY g ORDER BY d)</code></td><td>Sort by g and d, then <code>groupby("g").cumcount() + 1</code></td></tr>
<tr><td><code>RANK()</code>, <code>DENSE_RANK()</code></td><td><code>groupby("g")["x"].rank(method="min")</code>, or <code>method="dense"</code></td></tr>
<tr><td><code>LAG(x)</code></td><td>Sort, then <code>groupby("g")["x"].shift(1)</code></td></tr>
<tr><td><code>SUM(x) OVER (PARTITION BY g ORDER BY d)</code></td><td>Sort, then <code>groupby("g")["x"].cumsum()</code></td></tr>
<tr><td>The first row in each group</td><td>Sort, then <code>groupby("g").head(1)</code> or <code>drop_duplicates("g")</code></td></tr>
</tbody></table>
<p><mark>Sort before every window step.</mark> <code>cumsum</code>, <code>shift</code>, and <code>cumcount</code> follow the rows in their current order.</p>
<h3>Ranks and ties</h3>
<p>Rank 900, 800, 800, and 700 from the highest, with <code>ascending=False</code>:</p>
<table><thead><tr><th>Salary</th><th><code>method="first"</code></th><th><code>method="min"</code></th><th><code>method="dense"</code></th></tr></thead><tbody>
<tr><td>900</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>800</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>800</td><td>3</td><td>2</td><td>2</td></tr>
<tr><td>700</td><td>4</td><td>4</td><td>3</td></tr>
</tbody></table>
<p>"The top three salary levels" means dense ranks 1 to 3. "The top three people" means first ranks 1 to 3, with a tiebreaker you choose. <code>rank</code> returns floats, so add <code>astype(int)</code> before you save.</p>
""")

num('Salaries in one team are 950, 900, 900, 850, 800, 800, and 780. How many rows have <code>rank(method="dense", ascending=False) &lt;= 3</code>?',
    4,
    "<p>The dense ranks are 950: 1, 900: 2, 850: 3, 800: 4, and 780: 5. Ranks 1 to 3 cover 950, both rows at 900, and 850: 4 rows. With <code>method=\"min\"</code>, 850 would be rank 4, and only 3 rows would qualify.</p>",
    decimals=0, tail=False)

text(r"""
<h3>Months with no gaps, and the month before</h3>
<pre class="code"><code>month = df["order_date"].dt.to_period("M")
monthly = df.groupby(month)["amount"].sum()
full = pd.period_range("2024-01", "2024-12", freq="M")
monthly = monthly.reindex(full, fill_value=0)
change = monthly.diff()             # or monthly.pct_change() * 100</code></pre>
<ul><li>A month with no orders has no row after a groupby. <code>reindex</code> over the full range gives it a row with 0.</li>
<li><code>diff</code>, <code>shift</code>, and <code>pct_change</code> compare each row with the row above it. They don't know that a month is missing.</li>
<li>For a date window, use a half-open range: <code>(d &gt;= "2024-04-01") &amp; (d &lt; "2024-07-01")</code>. It keeps every time on the last day, and the windows never overlap.</li></ul>
""")

pick("Monthly revenue has no row for March, because nothing sold. You compute <code>pct_change()</code> first and fill in March afterward. What goes wrong?",
     [("April's change is measured against February.", True, "Without a March row, the row before April is February."),
      ("March gets a change of -100%.", False, "March has no row when pct_change runs, so it gets no change at all."),
      ("pandas raises an error about the missing month.", False, "pct_change works row by row. Nothing tells it that a month is missing."),
      ("Nothing. pct_change skips missing months.", False, "It compares each row with the row above it, whatever the dates are.")],
     "<p>Fill the gaps first, with <code>reindex</code> over the full range of months and <code>fill_value=0</code>. Then compare each month with the one before.</p>")

lab("Window functions with groupby", """
import pandas as pd

orders = pd.DataFrame({
    "customer_id": [2, 1, 2, 1, 3, 2],
    "order_date": pd.to_datetime(["2024-02-02", "2024-01-05", "2024-01-20",
                                  "2024-04-11", "2024-02-14", "2024-04-30"]),
    "amount": [30, 40, 60, 25, 80, 45],
})
orders = orders.sort_values(["customer_id", "order_date"])
g = orders.groupby("customer_id")
orders["n"] = g.cumcount() + 1
orders["running"] = g["amount"].cumsum()
orders["previous"] = g["amount"].shift(1)
print(orders, "\\n")
first = orders[orders["n"] == 1]
print("first orders:", first["order_date"].dt.strftime("%Y-%m-%d").tolist(), "\\n")

month = orders["order_date"].dt.to_period("M")
monthly = orders.groupby(month)["amount"].sum()
print(monthly, "\\n")
full = pd.period_range("2024-01", "2024-04", freq="M")
monthly = monthly.reindex(full, fill_value=0)
print(pd.DataFrame({"revenue": monthly, "change": monthly.diff()}), "\\n")

pay = pd.Series([950, 900, 900, 850, 800], name="salary")
ranks = {m: pay.rank(method=m, ascending=False).astype(int)
         for m in ["first", "min", "dense"]}
print(pd.DataFrame({"salary": pay, **ranks}))
""", "The rows are sorted by customer and date first, so n, running, and previous run inside each customer, in time order. The first monthly table has no March row. After reindex, March shows 0, and April's change is measured against March. In the ranks, the two 900s share 2 under min and dense, and 850 is 4 under min but 3 under dense.")

keys("Each condition in parentheses, joined with & or |.",
     "Window steps: sort first, then groupby(g) with cumcount, cumsum, shift, or rank.",
     "dense: salary levels. min: SQL RANK. first: a row number.",
     "Fill missing months with reindex before diff, shift, or pct_change.",
     "Date windows: >= the start and < the end.")

# =====================================================================================================
# Question 3: cleaning and preprocessing
# =====================================================================================================
lesson("cp-train", 3, "Learn from train, apply to both", 10,
       "The cleaning question checks the numbers in both output files. Every statistic you use, such as a median, a mean, a minimum, "
       "or a fence, comes from the training rows, and the same numbers transform the test rows.")

text(r"""
<h3>Learn once, apply twice</h3>
<pre class="code"><code>med = train["age"].median()          # learned on train only
train["age"] = train["age"].fillna(med)
test["age"] = test["age"].fillna(med)  # the same number</code></pre>
<table><thead><tr><th>Step</th><th>Learn from train</th><th>Apply to both</th></tr></thead><tbody>
<tr><td>Impute</td><td>The median, mean, or most frequent value</td><td><code>fillna(value)</code></td></tr>
<tr><td>Standardize</td><td>The mean and the standard deviation</td><td>\((x - \text{mean}) / \text{std}\)</td></tr>
<tr><td>Min-max</td><td>The minimum and the maximum</td><td>\((x - \min) / (\max - \min)\)</td></tr>
<tr><td>Cap outliers</td><td>The fences or percentiles</td><td><code>clip(lower, upper)</code></td></tr>
<tr><td>Quartile bins</td><td>The edges from <code>qcut</code></td><td><code>cut</code> with those edges</td></tr>
</tbody></table>
<p>A test value outside the training range lands below 0 or above 1 after min-max scaling. That is correct: don't refit on the test rows to squeeze it back in.</p>
<div class="trap"><p><b>Watch for.</b> <code>StandardScaler</code> divides by the population standard deviation (<code>ddof=0</code>), but <code>train["age"].std()</code> uses <code>ddof=1</code>. Follow the task: if it names StandardScaler or the population standard deviation, use <code>std(ddof=0)</code>.</p></div>
<div class="ex"><p><b>Worked example.</b> Train has 10, 20, 30, and 40, with a mean of 25. The standard deviation is 11.180 with <code>ddof=0</code> and 12.910 with <code>ddof=1</code>. A test value of 50 standardizes to 2.236 with the first and 1.936 with the second.</p></div>
""")
fact(sqrt(125), "11.180")
fact(sqrt(500 / 3), "12.910")
fact(25 / sqrt(125), "2.236")
fact(25 / sqrt(500 / 3), "1.936")

num("Train has ages 20, 30, 40, and 50. A test row has an age of 65. After min-max scaling learned from train, what is its scaled age?",
    (65 - 20) / (50 - 20),
    "<p>\\((65 - 20) / (50 - 20) = 45 / 30 = 1.5\\). The value is above 1 because the test row is older than anyone in train, and that is the right result.</p>")

pick("The task asks for <code>age_missing</code>, a 0/1 flag, and for <code>age</code> filled with the train median. In what order do you do it?",
     [("Make the flag first, then fill the missing ages.", True, "The flag has to see the gaps before fillna removes them."),
      ("Fill the missing ages first, then make the flag.", False, "After fillna there are no missing values left, so every flag is 0."),
      ("Make the flag on train only, because flags are learned from train.", False, "A flag reads each row's own value. Both files need it."),
      ("Fill with the median of train and test together, then flag.", False, "The median must come from train alone, and flagging after the fill finds nothing.")],
     "<p>A missing flag records what the raw data looked like, so it comes before any step that changes the raw data.</p>")

text(r"""
<h3>Change values the pandas 3 way</h3>
<ul><li><code>df.loc[mask, "age"] = 0</code> changes <code>df</code>. A chained assignment such as <code>df["age"][mask] = 0</code> changes nothing in pandas 3, and only warns.</li>
<li>When a frame comes from a slice of another, such as <code>train = df[df["split"] == "train"]</code>, add <code>.copy()</code> so the changes you make are clearly your own.</li>
<li>Put the steps in one function and call it on train and on test, with the learned numbers passed in. The two files then can't drift apart.</li></ul>
""")

lab("Fit on train, transform test", """
import pandas as pd
from sklearn.preprocessing import MinMaxScaler, StandardScaler

train = pd.DataFrame({"age": [10.0, 20.0, None, 40.0, 30.0]})
test = pd.DataFrame({"age": [None, 50.0, 5.0]})

for df in (train, test):
    df["age_missing"] = df["age"].isna().astype(int)
med = train["age"].median()
train["age"] = train["age"].fillna(med)
test["age"] = test["age"].fillna(med)
print("train median:", med)

mean, sd = train["age"].mean(), train["age"].std(ddof=0)
lo, hi = train["age"].min(), train["age"].max()
test["age_z"] = (test["age"] - mean) / sd
test["age_mm"] = (test["age"] - lo) / (hi - lo)
print("mean", mean, " std", sd, " min", lo, " max", hi)
print(test.round(3), "\\n")

z = StandardScaler().fit(train[["age"]]).transform(test[["age"]])
mm = MinMaxScaler().fit(train[["age"]]).transform(test[["age"]])
print("StandardScaler:", z.ravel().round(3))
print("MinMaxScaler:  ", mm.ravel().round(3))
""", "The train median is 25, and it also fills the missing test age, which was flagged first. Train's standard deviation with ddof=0 is 10, so a test age of 50 is 2.5 standard deviations above the mean. A test age of 5 is below train's minimum, so its min-max value is negative. scikit-learn gives the same numbers, because both fit on train only.")

keys("Every statistic comes from train. The same numbers transform train and test.",
     "Flag missing values before you fill them.",
     "StandardScaler uses the ddof=0 standard deviation. pandas std() uses ddof=1.",
     "Test values can fall outside 0 to 1 after min-max scaling. That is correct.",
     "Change values with df.loc[mask, col] = value. Chained assignment does nothing in pandas 3.")

# -----------------------------------------------------------------------------------------------------
lesson("cp-encode", 3, "Encode categories the same way twice", 9,
       "Train and test rarely hold the same set of categories. The encoding has to come out with the same columns, "
       "in the same order, for both files.")

text(r"""
<h3>One-hot encoding</h3>
<pre class="code"><code>tr = pd.get_dummies(train, columns=["color"], dtype=int)
te = pd.get_dummies(test, columns=["color"], dtype=int)
te = te.reindex(columns=tr.columns, fill_value=0)</code></pre>
<ul><li><code>dtype=int</code> gives 0 and 1. Without it, pandas gives True and False.</li>
<li>The new columns are named <code>color_red</code>, <code>color_blue</code>, and so on, in alphabetical order of the levels, after the other columns.</li>
<li><code>reindex</code> to train's columns adds a level that test lacks as a column of 0, and drops a level that only test has.</li>
<li>In scikit-learn, <code>OneHotEncoder(handle_unknown="ignore", sparse_output=False)</code> fitted on train does the same: an unseen level becomes all zeros. <code>get_feature_names_out()</code> gives the column names.</li>
<li>Drop a level (<code>drop_first=True</code>, or <code>drop="first"</code>) only when the task asks.</li></ul>
""")

pick("Train has the colors blue, green, and red. Test has blue, red, and violet. You one-hot encode each file with <code>get_dummies</code>, then reindex the test columns to train's columns with <code>fill_value=0</code>. Select what is true of the encoded test file.",
     [("It has color_blue, color_green, and color_red, in train's order.", True, "reindex makes the columns exactly train's columns."),
      ("Every value in color_green is 0.", True, "Test has no green rows, so the added column is all 0."),
      ("A violet row has 0 in all three color columns.", True, "color_violet is dropped, and violet is none of the other three."),
      ("It has a color_violet column.", False, "reindex keeps only train's columns, so color_violet is dropped."),
      ("It has no color_green column, so a model trained on train fails on it.", False, "reindex adds color_green, filled with 0.")],
     "<p>The column list belongs to train. Test gets exactly those columns, whatever levels it has.</p>")

text(r"""
<h3>Ordinal encoding</h3>
<p>For ranked levels such as S, M, L, and XL, write the order down yourself.</p>
<pre class="code"><code>order = ["S", "M", "L", "XL"]
df["size_code"] = df["size"].map({s: i for i, s in enumerate(order)})</code></pre>
<ul><li><code>map</code> turns a level that isn't in the mapping into NaN. Check <code>isna().sum()</code> after mapping, and clean the text first if it is typed by hand.</li>
<li>In scikit-learn, pass the order: <code>OrdinalEncoder(categories=[order])</code>.</li></ul>
<div class="trap"><p><b>Watch for.</b> <code>OrdinalEncoder()</code> with no categories sorts the levels alphabetically, which is rarely their real order.</p></div>
""")

num("You fit <code>OrdinalEncoder()</code>, with no arguments, on the sizes S, M, L, and XL. What code does it give S?",
    2,
    "<p>It sorts the levels alphabetically: L is 0, M is 1, S is 2, and XL is 3. So S gets 2, although it is the smallest size.</p>",
    decimals=0, tail=False)

lab("Encode train and test alike", """
import pandas as pd
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

train = pd.DataFrame({"color": ["red", "blue", "green", "blue"],
                      "size": ["M", "S", "XL", "L"]})
test = pd.DataFrame({"color": ["blue", "violet"], "size": ["S", "XL"]})

tr = pd.get_dummies(train, columns=["color"], dtype=int)
te = pd.get_dummies(test, columns=["color"], dtype=int)
print(te.columns.tolist())
te = te.reindex(columns=tr.columns, fill_value=0)
print(tr, "\\n")
print(te, "\\n")

enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
enc.fit(train[["color"]])
print(enc.get_feature_names_out())
print(enc.transform(test[["color"]]), "\\n")

order = ["S", "M", "L", "XL"]
print("map:", test["size"].map({s: i for i, s in enumerate(order)}).tolist())
alpha = OrdinalEncoder().fit(train[["size"]])
print("alphabetical:", alpha.categories_[0].tolist())
ordered = OrdinalEncoder(categories=[order]).fit(train[["size"]])
print("in order:", ordered.transform(test[["size"]]).ravel().tolist())
""", "Test on its own makes color_violet, and no color_green or color_red. After the reindex it has train's three columns, and the violet row is all zeros, which is how OneHotEncoder with handle_unknown='ignore' encodes it too. The alphabetical OrdinalEncoder puts L first, and the explicit order gives S a 0 and XL a 3.")

keys("get_dummies(..., dtype=int), then reindex test to train's columns with fill_value=0.",
     "OneHotEncoder(handle_unknown='ignore') gives an unseen level all zeros.",
     "Ranked levels need an explicit order. OrdinalEncoder() on its own sorts alphabetically.",
     "map() turns a level it doesn't know into NaN. Check after mapping.",
     "Name and order the columns the way the task asks.")

# -----------------------------------------------------------------------------------------------------
lesson("cp-tidy", 3, "Text, dates, duplicates, and skew", 10,
       "Hand-typed text, dates in odd layouts, repeated records, and long-tailed amounts make up the rest of the cleaning question. "
       "Each has a short fix, and an order to do it in.")

text(r"""
<h3>Text typed by hand</h3>
<pre class="code"><code>city = df["city"].str.strip().str.lower()
city = city.replace("", np.nan)
df["city"] = city.replace({"s'pore": "singapore", "sg": "singapore"})</code></pre>
<ul><li>Strip the spaces and fix the case first, then map the variants that are left. <code>value_counts()</code> before and after shows what changed.</li>
<li><code>str.replace(" +", " ", regex=True)</code> turns runs of spaces into one.</li>
<li>An empty string is not missing to pandas. Replace it with NaN if the task treats it as missing.</li></ul>
<h3>Dates</h3>
<pre class="code"><code>d = pd.to_datetime(df["updated"], format="%d/%m/%Y", errors="coerce")</code></pre>
<ul><li>With <code>format</code>, 03/01/2024 is 3 January. Without it, pandas may guess 1 March. <code>errors="coerce"</code> turns a date that doesn't parse into NaT, so count them.</li>
<li><code>.dt.year</code>, <code>.dt.month</code>, <code>.dt.hour</code>, and <code>.dt.dayofweek</code> give the parts. <mark>Monday is 0 and Sunday is 6</mark>, so <code>dayofweek &gt;= 5</code> is the weekend.</li>
<li>Subtracting two dates gives a duration, and <code>.dt.days</code> counts its whole days. For calendar days, drop the time of day first with <code>.dt.normalize()</code>.</li></ul>
""")

num("A booking was made at 2024-05-01 23:30, and the check-in is 2024-05-03. What does <code>(check_in - booked_at).dt.days</code> return?",
    1,
    "<p>The gap is 1 day and 30 minutes, and <code>.dt.days</code> counts whole days: 1. The calendar dates are 2 days apart, which <code>(check_in - booked_at.dt.normalize()).dt.days</code> gives.</p>",
    decimals=0, tail=False)

text(r"""
<h3>Duplicates and the latest record</h3>
<ul><li><code>df.duplicated().sum()</code> counts exact repeats, and <code>drop_duplicates()</code> keeps the first of each.</li>
<li>Clean the text before you look for duplicates, or "Aiko " and "aiko" stay apart.</li>
<li>For the latest row per key, sort by time and keep the last: <code>df.sort_values("updated").drop_duplicates("customer", keep="last")</code>.</li></ul>
""")

pick("<code>updates</code> has several rows per <code>customer_id</code>, each with an <code>updated_at</code> time. You want each customer's latest row. Select every line that gives it.",
     [('<code>updates.sort_values("updated_at").drop_duplicates("customer_id", keep="last")</code>', True, "After the sort, the last row of each customer is the latest."),
      ('<code>updates.loc[updates.groupby("customer_id")["updated_at"].idxmax()]</code>', True, "idxmax gives the label of each customer's latest row, and loc picks those rows."),
      ('<code>updates.drop_duplicates("customer_id")</code>', False, "It keeps the first row of each customer in file order, which may not be the latest."),
      ('<code>updates.sort_values("updated_at").groupby("customer_id").head(1)</code>', False, "After an ascending sort, head(1) is the earliest row."),
      ("<code>updates.drop_duplicates()</code>", False, "It removes only rows that repeat in every column.")],
     "<p>\"Latest\" needs an order by time. Sort first, or ask for the maximum time directly.</p>")

text(r"""
<h3>Skew, caps, and bins</h3>
<ul><li><code>np.log1p(x)</code> is \(\log(1 + x)\). It pulls in a long right tail and still works at 0.</li>
<li><code>s.clip(low, high)</code> caps values at fences learned on train.</li>
<li>For quartile bins, learn the edges on train with <code>pd.qcut(train["income"], q=4, retbins=True)</code>. Open the outer edges with <code>edges[0], edges[-1] = -np.inf, np.inf</code>, then <code>pd.cut</code> both files with them, so a test value outside train's range still gets a band.</li></ul>
""")

lab("Tidy a customer file", """
import numpy as np
import pandas as pd

df = pd.DataFrame({
    "customer": ["Aiko ", "aiko", "Bao", "Chen", "Chen", "Dewi"],
    "city": [" Singapore", "singapore", "S'pore", "KL", "kuala lumpur", ""],
    "updated": ["03/01/2024", "15/02/2024", "09/03/2024", "31/01/2024",
                "29/02/2024", "not a date"],
    "income": [4200, 4300, 0, 15500, 16000, 88000],
})
df["customer"] = df["customer"].str.strip().str.title()
city = df["city"].str.strip().str.lower().replace("", np.nan)
df["city"] = city.replace({"s'pore": "singapore", "kl": "kuala lumpur"})
df["updated"] = pd.to_datetime(df["updated"], format="%d/%m/%Y", errors="coerce")
df["weekday"] = df["updated"].dt.dayofweek
print(df, "\\n")
print("dates that didn't parse:", df["updated"].isna().sum())

latest = df.sort_values("updated").drop_duplicates("customer", keep="last")
latest = latest.sort_values("customer").reset_index(drop=True)
latest["log_income"] = np.log1p(latest["income"]).round(3)
print(latest, "\\n")

_, edges = pd.qcut(latest["income"], q=4, retbins=True)
edges[0], edges[-1] = -np.inf, np.inf
print("edges:", edges.round(1).tolist())
print(pd.cut(pd.Series([-5, 4250, 99000]), bins=edges, labels=False).tolist())
""", "After the strip and the title case, the two Aiko rows match, and the city variants collapse into two cities. 'not a date' becomes NaT, and the empty city becomes NaN. 2024-03-09 is a Saturday, so its weekday is 5, and the column holds floats because of the NaN. Keeping each customer's latest row leaves four customers. The bin edges come from their incomes with the outer edges opened, so -5 and 99000 still get a band.")

keys("Strip and lower text before you map variants or look for duplicates.",
     "to_datetime with format= and errors='coerce'. Count the NaT.",
     "dayofweek: Monday is 0 and Sunday is 6. normalize() before you count calendar days.",
     "Latest per key: sort by time, then drop_duplicates(key, keep='last').",
     "log1p for a right skew. Bin edges come from train, with the outer edges opened.")

# =====================================================================================================
# Machine learning, for the model question
# =====================================================================================================
lesson("ml-fit", 4, "Overfitting, underfitting, and regularization", 9,
       "When a model misses its bar, compare its training score with its validation score before you change anything. "
       "Two numbers lead to one of two diagnoses.")

text(r"""
<h3>Read the two scores</h3>
<table><thead><tr><th>Training score</th><th>Validation score</th><th>Diagnosis</th></tr></thead><tbody>
<tr><td>Good</td><td>Much worse</td><td><b>Overfitting</b> (high variance). The model memorized noise in the training data.</td></tr>
<tr><td>Poor</td><td>About as poor</td><td><b>Underfitting</b> (high bias). The model is too simple for the pattern.</td></tr>
<tr><td>Good</td><td>About as good</td><td>A sound fit.</td></tr>
</tbody></table>
<p>The two errors trade off. A more complex model has less bias and more variance. The best model sits where the validation error is lowest.</p>
<h3>What helps</h3>
<table><thead><tr><th>Overfitting: reduce variance</th><th>Underfitting: reduce bias</th></tr></thead><tbody>
<tr><td>More training data</td><td>A more flexible model</td></tr>
<tr><td>A simpler model: shallower trees, fewer features</td><td>Better features, interactions, polynomial terms</td></tr>
<tr><td>Stronger regularization</td><td>Weaker regularization</td></tr>
<tr><td>Early stopping, dropout</td><td>Longer training</td></tr>
<tr><td>Averaging many models (bagging)</td><td>Boosting</td></tr>
</tbody></table>
<p><mark>More data helps overfitting. It does not help underfitting.</mark></p>
""")

pick("A decision tree scores 100% on the training set and 71% on the validation set. Select what is likely to help.",
     [("Limit the depth of the tree.", True, "A shallower tree can't isolate single rows."),
      ("Add more training rows.", True, "More data makes noise harder to memorize."),
      ("Let the tree grow deeper.", False, "It already fits the training data perfectly. More depth adds nothing but variance."),
      ("Replace it with a random forest.", True, "Averaging many different trees cuts variance."),
      ("Add polynomial features.", False, "More features give the tree more ways to memorize. That is a fix for underfitting.")],
     "<p>A perfect training score with a much lower validation score is overfitting. Every fix makes the model simpler, averages it, or gives it more data.</p>")

text(r"""
<h3>Regularization</h3>
<p>Regularization adds a penalty for large coefficients to the loss, so the model pays for complexity.</p>
<table><thead><tr><th></th><th>L1 (lasso)</th><th>L2 (ridge)</th></tr></thead><tbody>
<tr><td>Penalty</td><td>The sum of \(|w|\)</td><td>The sum of \(w^{2}\)</td></tr>
<tr><td>Effect</td><td>Sets some coefficients to exactly zero</td><td>Shrinks every coefficient, none to zero</td></tr>
<tr><td>Use it for</td><td>Feature selection, sparse models</td><td>Stability, correlated features</td></tr>
</tbody></table>
<p>A stronger penalty means smaller coefficients, more bias, and less variance. Standardize the features first, because the penalty treats every coefficient alike.</p>
<div class="trap"><p><b>Watch for.</b> scikit-learn names the strength in two ways. In Ridge and Lasso, a larger <code>alpha</code> is stronger. In LogisticRegression and SVC, a larger <code>C</code> is <em>weaker</em>, because C is 1 divided by the strength.</p></div>
<p>Limits on tree depth, early stopping, dropout, and row subsampling do the same job for other models.</p>
""")

pick("You change C from 0.1 to 100 in a LogisticRegression and refit. What do you expect?",
     [("Weaker regularization: the coefficients can grow, and the risk of overfitting rises.", True, "C is the inverse of the strength, so a larger C is a weaker penalty."),
      ("Stronger regularization: the coefficients shrink toward zero.", False, "That is what a smaller C does."),
      ("More coefficients become exactly zero.", False, "Exact zeros come from an L1 penalty, and from making it stronger."),
      ("The optimizer takes larger steps.", False, "C is not a learning rate.")],
     '<p>Read C as "how much the model is allowed to fit". Read alpha as "how much the model is held back".</p>')

pick("As you add training rows, the training error rises a little and the validation error falls. The two curves meet at a high error and stay flat. What does this show?",
     [("High bias. More data will not help much: the model needs more capacity or better features.", True, "The curves have already met, so there is no gap left for more data to close."),
      ("High variance. More data will close the gap.", False, "High variance shows as a wide gap between the curves, and here there is none."),
      ("Data leakage.", False, "Leakage shows as a validation score that is too good, not as a high error."),
      ("A learning rate that is too high.", False, "That shows as a loss that jumps around or grows during training.")],
     '<p>A learning curve answers the question "would more data help". A wide gap says yes. Two curves stuck together at a high error say no.</p>')

lab("Watch a tree overfit", """
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=600, n_features=20, n_informative=4,
                           flip_y=0.25, random_state=4)
X_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.3, random_state=4)

print("depth  train  validation")
for depth in [1, 2, 3, 5, 8, None]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=4).fit(X_tr, y_tr)
    train, valid = tree.score(X_tr, y_tr), tree.score(X_va, y_va)
    print(f"{str(depth):>5}  {train:.2f}   {valid:.2f}")
""", "Training accuracy climbs to 1.00 as the tree gets deeper. Validation accuracy peaks at a depth of 2 or 3 and then falls. The gap between the two columns is overfitting. The labels here are noisy on purpose (flip_y), which is what a deep tree ends up memorizing.")

keys("Good on training, poor on validation: overfitting. Poor on both: underfitting.",
     "Overfitting: more data, a simpler model, more regularization, early stopping, averaging.",
     "Underfitting: a richer model or better features, less regularization.",
     "L1 sets coefficients to zero. L2 shrinks them. Scale the features first.",
     "A larger alpha is stronger. A larger C is weaker.")

# -----------------------------------------------------------------------------------------------------
lesson("ml-trees", 4, "Trees, forests, and boosting", 9,
       "Tree models do most of the work in the model question. Knowing how a random forest differs from gradient boosting tells you which one to try next.")

text(r"""
<h3>One tree</h3>
<p>A tree splits the data on one feature at a time, and it picks the split that makes the two groups purest. A leaf predicts its majority class, or its mean for regression.</p>
<p>Purity for classes is usually measured by Gini impurity: <mark>\(1 - \sum p_{i}^{2}\)</mark>, where \(p_{i}\) is the share of each class in the node. A pure node scores 0, and an even two-class split scores 0.5.</p>
<div class="ex"><p><b>Worked example.</b> A node is 80% positive and 20% negative. Its Gini impurity is \(1 - (0.8^{2} + 0.2^{2}) = 0.32\).</p></div>
<ul><li>It needs no scaling: a split depends only on the order of the values.</li>
<li>It captures non-linear effects and interactions without help.</li>
<li>It can't extrapolate: outside the training range, the prediction is flat.</li>
<li>A deep tree memorizes the training data, and a small change in the data can change the whole tree.</li></ul>
<p>Control it with <code>max_depth</code>, <code>min_samples_leaf</code>, and <code>min_samples_split</code>.</p>
""")
fact(1 - (0.8 ** 2 + 0.2 ** 2), "0.32")

num("A node holds 30 positive and 10 negative cases. What is its Gini impurity?",
    1 - (0.75 ** 2 + 0.25 ** 2),
    r"<p>The shares are 0.75 and 0.25. \(1 - (0.75^{2} + 0.25^{2}) = 1 - 0.625 = 0.375\).</p>")

text(r"""
<h3>Random forest and gradient boosting</h3>
<p>Both combine many trees. They do it in opposite ways.</p>
<table><thead><tr><th></th><th>Random forest</th><th>Gradient boosting</th></tr></thead><tbody>
<tr><td>How the trees are built</td><td>Independently, so in parallel. Each sees a bootstrap sample of the rows, and a random subset of the features at each split.</td><td>One after another. Each new tree fits the errors of the trees so far.</td></tr>
<tr><td>Each tree is</td><td>Deep, with low bias</td><td>Shallow and weak</td></tr>
<tr><td>Mainly reduces</td><td>Variance, by averaging</td><td>Bias, step by step</td></tr>
<tr><td>Adding trees</td><td>Safe. The gain flattens out.</td><td>Can overfit. Stop when validation stops improving.</td></tr>
<tr><td>Noisy labels</td><td>Robust</td><td>Sensitive, because it keeps chasing the errors</td></tr>
<tr><td>Main settings</td><td><code>n_estimators</code>, <code>max_features</code>, <code>min_samples_leaf</code></td><td><code>learning_rate</code>, <code>n_estimators</code>, <code>max_depth</code></td></tr>
</tbody></table>
<p>In boosting, the learning rate scales each tree's contribution. <mark>A smaller learning rate needs more trees</mark>, and it usually generalizes better. In a forest, the rows a tree did not see (its out-of-bag rows) give a free validation score.</p>
""")

pick("A gradient boosting model's validation loss falls for the first 300 trees and rises after that. Its training loss is still falling at 1,000 trees. What should you do?",
     [("Keep about 300 trees, which is early stopping.", True, "Past that point the new trees fit noise in the training data."),
      ("Add trees until the training loss stops falling.", False, "Training loss keeps falling as the model memorizes. Validation loss is the one to watch."),
      ("Raise the learning rate.", False, "Larger steps reach the overfitting point sooner."),
      ("Make each tree deeper.", False, "Deeper trees add capacity, which makes the overfitting worse.")],
     "<p>Boosting can overfit because every new tree chases what is left of the training error. A validation set tells you where to stop.</p>")

pick("Which change makes the trees in a random forest less alike, so that averaging them helps more?",
     [("Consider fewer features at each split.", True, "Each tree is pushed toward different splits, so their errors are less correlated."),
      ("Train every tree on the same rows.", False, "Identical data gives near-identical trees, and averaging copies changes nothing."),
      ("Standardize the features.", False, "Scaling doesn't change the splits a tree picks."),
      ("Grow fewer trees.", False, "The number of trees doesn't change how alike they are.")],
     "<p>Averaging only helps when the models disagree. A forest forces disagreement with random rows and random features.</p>")

text(r"""
<h3>Feature importance</h3>
<p>Impurity-based importance is quick, but it is measured on the training data and it favors features with many distinct values. Permutation importance on validation data is more trustworthy. Correlated features split their importance between them.</p>
""")

lab("One tree, a forest, and boosting", """
from sklearn.datasets import make_classification
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=800, n_features=20, n_informative=10,
                           flip_y=0.1, random_state=5)
X_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.3, random_state=5)

models = {
    "one deep tree": DecisionTreeClassifier(random_state=5),
    "random forest": RandomForestClassifier(n_estimators=100, random_state=5),
    "boosting": GradientBoostingClassifier(n_estimators=100, random_state=5),
}
print("model           train  validation")
for name, model in models.items():
    model.fit(X_tr, y_tr)
    train, valid = model.score(X_tr, y_tr), model.score(X_va, y_va)
    print(f"{name:<15} {train:.2f}   {valid:.2f}")
""", "The single tree and the forest both fit the training data perfectly, but the forest scores much better on validation, because it averages 100 different trees. Set n_estimators=5 for the forest and run it again to see part of that gain disappear.")

keys("A tree needs no scaling, finds interactions, and overfits when deep.",
     "Gini = 1 minus the sum of the squared class shares. Zero is pure.",
     "Forest: deep trees on random rows and features, averaged. Cuts variance. Parallel.",
     "Boosting: shallow trees in sequence, each fixing the errors so far. Cuts bias. Can overfit.",
     "A smaller learning rate needs more trees. Stop when validation stops improving.")

# -----------------------------------------------------------------------------------------------------
lesson("ml-metrics", 4, "Metrics and thresholds", 11,
       "The model question is scored on one metric, often at a bar for precision, recall, or F1. Reading it right decides your threshold. Everything starts from four counts.")

text(r"""
<h3>Four counts</h3>
<table><thead><tr><th></th><th>Predicted positive</th><th>Predicted negative</th></tr></thead><tbody>
<tr><th>Actually positive</th><td>True positive (TP)</td><td>False negative (FN)</td></tr>
<tr><th>Actually negative</th><td>False positive (FP)</td><td>True negative (TN)</td></tr>
</tbody></table>
<table><thead><tr><th>Metric</th><th>Formula</th><th>In words</th></tr></thead><tbody>
<tr><td>Precision</td><td>\(\frac{TP}{TP + FP}\)</td><td>Of the cases you flagged, how many are real</td></tr>
<tr><td>Recall (sensitivity)</td><td>\(\frac{TP}{TP + FN}\)</td><td>Of the real cases, how many you caught</td></tr>
<tr><td>False positive rate</td><td>\(\frac{FP}{FP + TN}\)</td><td>Of the negatives, how many you flagged</td></tr>
<tr><td>F1</td><td>\(\frac{2 \times P \times R}{P + R}\)</td><td>One number that is high only when both are</td></tr>
<tr><td>Accuracy</td><td>\(\frac{TP + TN}{\text{all}}\)</td><td>The share of all cases you got right</td></tr>
</tbody></table>
<div class="ex"><p><b>Worked example.</b> Out of 1,000 cases: TP = 40, FP = 20, FN = 10, and TN = 930.</p>
<p>Precision = 40 / 60 = 0.667. Recall = 40 / 50 = 0.800. F1 = \(\frac{2 \times 0.667 \times 0.800}{0.667 + 0.800} = 0.727\). Accuracy = 0.970. False positive rate = 20 / 950 = 0.021.</p></div>
""")
fact(40 / 60, "0.667")
fact(2 * 40 / (2 * 40 + 20 + 10), "0.727")
fact(20 / 950, "0.021")
fact((40 + 930) / 1000, "0.970")

num("A model produces 72 true positives, 18 false positives, and 48 false negatives. What is its F1 score?",
    2 * 72 / (2 * 72 + 18 + 48),
    r"<p>Precision is \(72 / 90 = 0.8\), and recall is \(72 / 120 = 0.6\).</p>"
    r"<p>\(F1 = \frac{2 \times 0.8 \times 0.6}{0.8 + 0.6} = \frac{0.96}{1.4} = 0.686\)</p>"
    "<p>F1 sits below the plain average of 0.7, because the harmonic mean leans toward the lower number.</p>")

text(r"""
<h3>The threshold</h3>
<p>A classifier outputs a score, and the threshold turns the score into a label. Moving the threshold trades one error for the other.</p>
<ul><li><mark>Raise it:</mark> fewer cases are flagged. Recall falls or stays the same, and precision usually rises.</li>
<li><mark>Lower it:</mark> more cases are flagged. Recall rises or stays the same, and precision usually falls.</li></ul>
<p>Choose it from the costs. If a miss is expensive, as in screening for a disease, favor recall. If a false alarm is expensive, as in blocking a customer's card, favor precision.</p>
<h3>ROC AUC</h3>
<p>The ROC curve plots recall against the false positive rate at every threshold. The area under it, AUC, is <mark>the chance that a random positive gets a higher score than a random negative</mark>. 0.5 is random, and 1 is perfect.</p>
<ul><li>It needs no threshold, and it doesn't change if you rescale the scores without reordering them.</li>
<li>It measures ranking. It says nothing about whether the probabilities are right.</li>
<li>With rare positives it can look strong while precision is poor. Look at the precision-recall curve as well.</li></ul>
<h3>Imbalanced classes</h3>
<p>With 1% positives, a model that always says "negative" is 99% accurate and useless. Report precision, recall, F1, or the area under the precision-recall curve. To do better, use class weights, resample the training rows only, tune the threshold, and stratify the splits.</p>
""")

pick("A fraud model catches too few frauds. The business can afford more manual reviews. Select the sensible moves.",
     [("Lower the decision threshold.", True, "More cases are flagged, so more frauds are caught, at the price of more reviews."),
      ("Use recall as the main metric.", True, "Recall is the share of frauds that are caught, which is the stated problem."),
      ("Raise the decision threshold.", False, "That flags fewer cases, so even fewer frauds are caught."),
      ("Use class weights so that a missed fraud costs more in training.", True, "The model then pays more attention to the rare class."),
      ("Judge the model on accuracy.", False, "With rare fraud, accuracy is high even when every fraud is missed.")],
     '<p>"Catches too few" is a recall problem. The business has said that false alarms are affordable, so trade precision for recall.</p>')

pick("In a dataset with 1% positives, a model has a ROC AUC of 0.95. Which statement is safe?",
     [("It ranks positives above negatives well, but its precision at a useful recall may still be low.", True, "With 99 negatives for each positive, even a small false positive rate yields many false alarms."),
      ("About 95% of the cases it flags are positive.", False, "That would be precision. AUC doesn't give it."),
      ("It classifies 95% of cases correctly.", False, "That would be accuracy, and accuracy depends on the threshold."),
      ("Its predicted probabilities are well calibrated.", False, "AUC only looks at the order of the scores.")],
     "<p>AUC is about ranking. To know what happens at a working threshold, compute precision and recall there.</p>")

lab("Move the threshold", """
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=4000, weights=[0.9], flip_y=0.02,
                           random_state=5)
X_tr, X_va, y_tr, y_va = train_test_split(X, y, stratify=y, random_state=5)

proba = LogisticRegression(max_iter=1000).fit(X_tr, y_tr).predict_proba(X_va)[:, 1]
auc = roc_auc_score(y_va, proba)
print("ROC AUC:", round(auc, 3), "(one number for every threshold)")

print("threshold  flagged  precision  recall")
for t in [0.1, 0.3, 0.5, 0.7, 0.9]:
    pred = (proba >= t).astype(int)
    p = precision_score(y_va, pred, zero_division=0)
    r = recall_score(y_va, pred)
    print(f"   {t:.1f}      {pred.sum():4d}     {p:.2f}      {r:.2f}")
""", "As the threshold rises, fewer cases are flagged, recall falls, and precision climbs. This loop is also the tool for the model task when it sets a precision bar: pick the lowest threshold that clears the bar on validation data.")

keys("Precision: of the flagged, how many are real. Recall: of the real, how many you caught.",
     "F1 = 2PR / (P + R).",
     "A higher threshold lowers recall and usually raises precision.",
     "ROC AUC measures ranking. It has no threshold and says nothing about calibration.",
     "With rare positives, skip accuracy.")

# -----------------------------------------------------------------------------------------------------
lesson("ml-validation", 4, "Validation, leakage, and feature preparation", 12,
       "These ideas decide whether a score can be trusted. They are the whole point of the cleaning and preprocessing question, and they keep your model score honest.")

text(r"""
<h3>Three jobs for your data</h3>
<ul><li><b>Training set:</b> fit the model.</li>
<li><b>Validation set:</b> choose between models and settings.</li>
<li><b>Test set:</b> report the result once, at the end. If you tune on it, its score turns optimistic.</li></ul>
<p>Cross-validation reuses the training data. Split it into \(k\) folds, validate on each fold in turn while you train on the rest, and average the scores. Every row is used for validation exactly once.</p>
<table><thead><tr><th>Situation</th><th>Split to use</th></tr></thead><tbody>
<tr><td>Imbalanced classes</td><td>Stratified k-fold, which keeps the class shares in every fold</td></tr>
<tr><td>Several rows per customer, patient, or device</td><td>Group k-fold, which keeps each group in one fold</td></tr>
<tr><td>Data ordered in time</td><td>Train on the past, validate on the future</td></tr>
<tr><td>Tuning and reporting from the same data</td><td>Nested cross-validation</td></tr>
</tbody></table>
<p>Grid search tries every combination of settings. Random search samples them, which covers a large space with fewer fits. <code>GridSearchCV</code> refits the best settings on all the training data when it finishes.</p>
""")

pick("You have three years of daily sales and want to forecast next month. Which validation fits?",
     [("Train on earlier dates and validate on later dates.", True, "It matches how the model will be used: predicting a future that it has not seen."),
      ("Shuffled 5-fold cross-validation.", False, "Shuffling puts future days in the training folds, so the model learns from the future."),
      ("Stratified 5-fold on the sales figure.", False, "Stratifying balances classes. It does nothing about the order in time."),
      ("Leave-one-out cross-validation.", False, "Each held-out day would be surrounded by its neighbors in the training data.")],
     "<p>Split the way the model will be used. For a forecast, that means the validation data comes after the training data.</p>")

text(r"""
<h3>Leakage</h3>
<p>Leakage means the model learned from something it won't have when it predicts for real. The score looks great and then collapses in use. It has three common forms:</p>
<ul><li><b>Preprocessing fitted on all the rows.</b> A scaler, imputer, encoder, feature selector, or PCA fitted before the split has seen the test rows.</li>
<li><b>Features from the future or from the target.</b> "Refund issued" can't be used to predict whether an order is returned.</li>
<li><b>The same entity on both sides.</b> Duplicate rows, or one customer's rows split between train and test.</li></ul>
<p><mark>Split first. Fit every transformer on the training rows only. Then transform both sets with it.</mark></p>
<pre class="code"><code>scaler = StandardScaler().fit(X_train)   # learn from the training rows
X_train_s = scaler.transform(X_train)
X_test_s = scaler.transform(X_test)      # reuse it, never refit</code></pre>
<p>A scikit-learn <code>Pipeline</code> inside cross-validation does this for every fold.</p>
""")

pick("Select the steps that leak.",
     [("Picking the 20 features most correlated with the target on all the rows, then cross-validating a model on those features.", True, "The selection has already seen the validation rows of every fold."),
      ("Using a customer's total spend over the whole year to predict whether they churn in March.", True, "Spend after March is information from the future."),
      ("Fitting a one-hot encoder on the training rows and applying it to the test rows.", False, "That is the correct order: fit on train, transform test."),
      ("Filling missing values in the test set with the median from the training set.", False, "The statistic comes from the training rows only, as it should."),
      ("Removing exact duplicate rows before you split.", False, "That prevents leakage: a duplicate can no longer land on both sides.")],
     "<p>Ask of every step: did anything here use rows, or facts, that the model won't have at prediction time?</p>")

text(r"""
<h3>Feature preparation facts</h3>
<table><thead><tr><th>Step</th><th>What to remember</th></tr></thead><tbody>
<tr><td>Missing values</td><td>Median for skewed numbers, most frequent value for categories. Add a 0/1 "was missing" flag when the gap itself may carry signal.</td></tr>
<tr><td>Encoding</td><td>One-hot for categories with no order. Ordinal for ranks such as low, medium, high. For a category that first appears at prediction time, <code>handle_unknown="ignore"</code> gives all zeros.</td></tr>
<tr><td>Scaling</td><td>Standardize to mean 0 and standard deviation 1, or min-max to the range 0 to 1.</td></tr>
<tr><td>Outliers and skew</td><td>Cap at fences such as Q1 - 1.5 IQR and Q3 + 1.5 IQR. Log-transform right-skewed amounts.</td></tr>
</tbody></table>
<p>Every median, mean, category list, and fence comes from the training rows.</p>
""")

pick("Income is strongly right-skewed, with a few very large values. You are fitting a linear model. What is the usual first step for this feature?",
     [("Log-transform it, for example with log1p.", True, "The log pulls in the long right tail, so a few huge incomes no longer dominate the fit."),
      ("One-hot encode it.", False, "One-hot encoding is for categories. Income is a number."),
      ("Leave it, because linear models are not affected by skew.", False, "A few extreme values can dominate a least-squares fit."),
      ("Min-max scale it with the minimum and maximum of the test set.", False, "The statistics for a transform must come from the training rows.")],
     "<p>For right-skewed amounts such as income, price, or counts, a log transform is the standard move. Trees don't need it, but linear and distance-based models benefit.</p>")

lab("A leak you can measure", """
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(5)
X = rng.normal(size=(100, 2000))      # 2,000 features of pure noise
y = rng.integers(0, 2, size=100)      # labels that have nothing to do with X

# wrong: pick the best 20 features using every row, then cross-validate
X_leaky = SelectKBest(f_classif, k=20).fit_transform(X, y)
leaky = cross_val_score(LogisticRegression(), X_leaky, y, cv=5).mean()

# right: the selection is inside the pipeline, so each fold picks its own features
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
honest = cross_val_score(pipe, X, y, cv=5).mean()

print("selection outside cross-validation:", round(leaky, 2))
print("selection inside the pipeline:     ", round(honest, 2))
""", "The data is noise, so an honest score is close to 0.5. Selecting the features on all the rows first makes noise look like signal. Change the seed in default_rng and run it again: the honest score wobbles around 0.5, and the leaky one stays high.")

keys("Train to fit, validation to choose, test to report once.",
     "Split first. Fit every transformer on the training rows only.",
     "A Pipeline inside cross-validation keeps each fold clean.",
     "Grouped rows: group k-fold. Time order: train on the past.",
     "A score that looks too good is a leak until you have ruled it out.")

# -----------------------------------------------------------------------------------------------------
# =====================================================================================================
# Which lesson to reread for each quiz question: none, since the test has no quiz
# =====================================================================================================
SEE = {}  # the quiz is gone, so no question links to a lesson

MATH = re.compile(r"\\\((.+?)\\\)", re.S)
TAGS = re.compile(r"<[^>]+>")


def _texts(les):
    """Every piece of prose in a lesson, for the checks below."""
    out = [les["title"], les["intro"]]
    for b in les["blocks"]:
        if b["kind"] == "text":
            out.append(b["html"])
        elif b["kind"] == "check":
            q = b["q"]
            out += [q["stem"], q["explain"]] + [o["text"] + " " + o["why"] for o in q.get("options", [])]
        elif b["kind"] == "lab":
            out += [b["title"], b["note"]]
        else:
            out += b["items"]
    return out


def build(render):
    """Check the lessons and return them with the math rendered. render turns \\( ... \\) into MathML."""
    ids = [les["id"] for les in LESSONS]
    assert len(ids) == len(set(ids)), "duplicate lesson id"
    assert set(SEE.values()) <= set(ids), set(SEE.values()) - set(ids)
    lessons = []
    for les in LESSONS:
        prose = " ".join(_texts(les))
        # every stated number is right, and the text shows it
        for value, shown in les["facts"]:
            places = len(shown.split(".")[1]) if "." in shown else 0
            assert f"{value:.{places}f}" == shown, f"{les['id']}: {value} is not {shown}"
            assert shown in prose, f"{les['id']}: {shown} is not in the text"
        plain = MATH.sub(" ", prose)
        for bad, name in (("–", "en dash"), ("—", "em dash"), ("$", "dollar sign")):
            assert bad not in prose, f"{les['id']}: {name} near {prose[max(0, prose.index(bad) - 50):prose.index(bad) + 20]!r}"
        assert "!" not in plain, f"{les['id']}: exclamation mark near {plain[max(0, plain.index('!') - 50):plain.index('!') + 20]!r}"
        for word in ("simply", " just ", "please note", "easily", "obviously"):
            assert word not in plain.lower(), f"{les['id']}: filler word {word!r}"
        blocks = []
        n_checks = 0
        for b in les["blocks"]:
            b = dict(b)
            if b["kind"] == "text":
                b["html"] = render(b["html"])
                assert "\\" not in b["html"], f"{les['id']}: a backslash is left in the text"
            elif b["kind"] == "check":
                n_checks += 1
                q = dict(b["q"])
                if q["type"] == "numeric":
                    assert abs(float(q["answer"]) - q["exact"]) <= 0.5 * 10 ** -q["decimals"] + 1e-12, q["id"]
                    shown = q["answer"].rstrip("0").rstrip(".")
                    assert shown in q["explain"], f"{q['id']}: answer {q['answer']} is not shown in the explanation"
                else:
                    assert all(o["why"] for o in q["options"]), q["id"]
                q["stem"] = render(q["stem"])
                q["explain"] = render(q["explain"])
                assert "\\" not in q["stem"] + q["explain"], f"{q['id']}: a backslash is left in the text"
                b["q"] = q
            elif b["kind"] == "lab":
                compile(b["code"], les["id"], "exec")
                long = [ln for ln in b["code"].splitlines() if len(ln) > 84]  # what fits in the card without scrolling
                assert not long, f"{les['id']}: snippet line too long: {long[0]!r}"
            blocks.append(b)
        assert n_checks >= 2 and blocks[-1]["kind"] == "keys", les["id"]
        assert sum(1 for b in blocks if b["kind"] == "lab") == 1, les["id"]
        lessons.append(dict(id=les["id"], part=les["part"], title=les["title"], minutes=les["minutes"], intro=les["intro"], blocks=blocks))
    return dict(parts=PARTS, lessons=lessons)
