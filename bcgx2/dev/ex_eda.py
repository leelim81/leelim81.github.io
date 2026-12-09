"""Module 1, exploratory data analysis: summarize a data set into exact numbers, and chart them.
It also holds clean-dates, a module 3 task on the same hotel data: date features without leakage.

One hotel group's bookings for 2024. The nightly rate is text such as "SGD 1,240.50", so most tasks start with a
numeric conversion, as the analysis task of the real test tends to.
"""
import numpy as np
import pandas as pd
from scipy import stats

from common import cols, file_list
from tabletask import frames_task, spec, table_task

CITIES = ["Singapore", "Kuala Lumpur", "Bangkok", "Ho Chi Minh City", "Jakarta", "Manila"]
CHANNELS = ["Corporate", "Direct", "Online agency"]
MEMBER_EFFECT = .13
ROOMS = ["Standard", "Deluxe", "Suite"]


def make_hotels():
    rng = np.random.default_rng(92001)
    hotels = pd.DataFrame({
        "hotel_id": [f"H{i:02d}" for i in range(1, 13)],
        "city": [c for c in CITIES for _ in range(2)],
        "stars": [3, 4, 4, 5, 3, 5, 4, 3, 5, 4, 3, 4],
        "rooms": rng.integers(60, 420, 12),
    })
    n_guests = 1200
    guests = pd.DataFrame({
        "guest_id": [f"G{i:04d}" for i in range(1, n_guests + 1)],
        "country": rng.choice(["Singapore", "Malaysia", "Australia", "China", "Japan", "India", "United States"], n_guests,
                              p=[.26, .16, .14, .14, .1, .1, .1]),
        "loyalty_member": rng.choice(["Yes", "No"], n_guests, p=[.36, .64]),
        "age": rng.integers(21, 72, n_guests),
    })
    n = 3200
    h = rng.integers(0, 12, n)
    g = rng.integers(0, n_guests, n)
    channel = rng.choice(CHANNELS, n, p=[.2, .35, .45])
    room = rng.choice(ROOMS, n, p=[.55, .32, .13])
    season = np.array([.7, .7, .9, .9, 1, .9, 1.2, 1.2, .9, .9, 1, 1.5])
    month = rng.choice(12, n, p=season / season.sum())
    first = pd.to_datetime([f"2024-{m + 1:02d}-01" for m in month])
    check_in = first + pd.to_timedelta((rng.random(n) * first.days_in_month).astype(int), unit="D")
    lead = np.minimum(rng.geometric(1 / 32, n) - 1, 240)
    booked_on = check_in - pd.to_timedelta(lead, unit="D")
    nights = rng.choice(np.arange(1, 15), n, p=np.array([24, 20, 16, 11, 8, 6, 5, 3, 2, 1.5, 1.2, 1, .8, .5]) / 100)
    adults = rng.choice([1, 2, 3], n, p=[.32, .58, .1])
    children = rng.choice([0, 1, 2], n, p=[.72, .18, .1])
    stars = hotels["stars"].to_numpy()[h]
    city_f = np.array([1.35, 1.35, .85, .85, 1, 1, .8, .8, .9, .9, .95, .95])[h]
    base = np.select([stars == 3, stars == 4], [88, 145], 255) * city_f
    room_f = np.select([room == "Standard", room == "Deluxe"], [1, 1.45], 2.35)
    rate = base * room_f * (1 - .0011 * lead) * (1 - .012 * nights) * (1 + .05 * adults) * rng.lognormal(0, .16, n)
    odd = rng.random(n)
    rate = np.where(odd < .015, rate * 2.6, np.where(odd > .99, rate * .1, rate))  # a few keyed in with an extra or a missing digit
    rate = np.round(rate, 2)
    p_cancel = np.select([channel == "Online agency", channel == "Direct"], [.24, .11], .07) + .0009 * lead + .03 * (month == 11)
    u = rng.random(n)
    status = np.where(u < p_cancel, "Cancelled", np.where(u < p_cancel + .03, "No-show", "Completed"))
    member = guests["loyalty_member"].to_numpy()[g] == "Yes"
    score = np.clip(np.round(rng.normal(6.9 + .45 * (stars - 4) + MEMBER_EFFECT * member, 1.35, n), 1), 1, 10)
    has_score = (status == "Completed") & (rng.random(n) < .8)
    bookings = pd.DataFrame({
        "booking_id": [f"B{10001 + i}" for i in range(n)],
        "hotel_id": hotels["hotel_id"].to_numpy()[h],
        "guest_id": guests["guest_id"].to_numpy()[g],
        "channel": channel, "room_type": room,
        "booked_on": booked_on.strftime("%Y-%m-%d"), "check_in": check_in.strftime("%Y-%m-%d"),
        "nights": nights, "adults": adults, "children": children,
        "nightly_rate": [f"SGD {x:,.2f}" for x in rate],
        "status": status,
        "review_score": np.where(has_score, score, np.nan),
    })
    bookings = bookings.sort_values(["booked_on", "booking_id"]).reset_index(drop=True)
    return {"bookings.csv": bookings, "hotels.csv": hotels, "guests.csv": guests}


H = make_hotels()
RATE = "Strip the text with <code>.str.replace('SGD ', '').str.replace(',', '')</code>, then convert with <code>astype(float)</code>."


def rate_of(b):
    return b["nightly_rate"].str.replace("SGD ", "", regex=False).str.replace(",", "", regex=False).astype(float)


def done(d):
    b = d["bookings"]
    return b[b["status"] == "Completed"].assign(rate=rate_of(b[b["status"] == "Completed"]))


BOOKINGS = ("bookings.csv", ["booking_id", "hotel_id", "guest_id", "channel", "room_type", "booked_on", "check_in", "nights",
                             "adults", "children", "nightly_rate", "status", "review_score"],
            "One row per booking with a check-in date in 2024. <code>nightly_rate</code> is text such as <code>SGD 1,240.50</code>. "
            "<code>status</code> is <code>Completed</code>, <code>Cancelled</code>, or <code>No-show</code>. "
            "<code>review_score</code> runs from 1 to 10 and is empty when the guest left no review.")
HOTELS = ("hotels.csv", ["hotel_id", "city", "stars", "rooms"], "One row per hotel. <code>rooms</code> is the number of rooms.")
GUESTS = ("guests.csv", ["guest_id", "country", "loyalty_member", "age"], "One row per guest. <code>loyalty_member</code> is <code>Yes</code> or <code>No</code>.")
STORY = "<p>A hotel group with 12 hotels in six cities shares its bookings for 2024.</p>"


def files(*items):
    return "<h3>Files</h3>" + file_list(*items)


def pick(*names):
    return {n: H[n] for n in names}


LOAD = "import pandas as pd\n\nbookings = pd.read_csv('bookings.csv')\nbookings['rate'] = (bookings['nightly_rate'].str.replace('SGD ', '', regex=False)\n                    .str.replace(',', '', regex=False).astype(float))\n"

# ================================================================ 1. headline numbers
METRICS = ["total_bookings", "cancellation_rate", "avg_nightly_rate", "avg_review_score", "children_share", "completed_revenue"]


def oracle_metrics(d):
    b = d["bookings"]
    c = done(d)
    vals = [len(b), 100 * (b["status"] == "Cancelled").mean(), c["rate"].mean(), b["review_score"].mean(),
            100 * (b["children"] > 0).mean(), (c["rate"] * c["nights"]).sum()]
    return pd.DataFrame({"metric": METRICS, "value": [round(float(v), 2) for v in vals]})


T_METRICS = table_task(
    id="eda-metrics", module=1, title="Six headline numbers", story="Hotels", minutes=12,
    inputs=pick("bookings.csv"), output="headline.csv", columns=["metric", "value"], key="metric",
    decimals={"value": 2}, what="metric", fewer="Each of the six metrics needs its own row.",
    more="Write each metric once, with the names spelled as in the task.",
    values_hint="Read the definition of each metric again: which rows it counts, and whether it is a percentage.",
    desc=f"""{STORY}
    <p>Before any deeper work, the head of revenue wants six headline numbers.</p>
    {files(BOOKINGS)}
    <h3>Your task</h3>
    <p>Save <code>headline.csv</code> in the task folder, with two columns, <code>metric</code> and <code>value</code>, and one row for each metric:</p>
    <table class="schema"><thead><tr><th>metric</th><th>value</th></tr></thead><tbody>
    <tr><td><code>total_bookings</code></td><td>The number of bookings</td></tr>
    <tr><td><code>cancellation_rate</code></td><td>The percentage of bookings with the status <code>Cancelled</code></td></tr>
    <tr><td><code>avg_nightly_rate</code></td><td>The mean nightly rate of the <code>Completed</code> bookings</td></tr>
    <tr><td><code>avg_review_score</code></td><td>The mean review score of the bookings that have one</td></tr>
    <tr><td><code>children_share</code></td><td>The percentage of bookings with at least one child</td></tr>
    <tr><td><code>completed_revenue</code></td><td>The sum of nights times the nightly rate, over the <code>Completed</code> bookings</td></tr>
    </tbody></table>
    <p>Round every value to 2 decimals. A percentage is a number from 0 to 100, with no percent sign. The rows can be in any order.</p>""",
    solution=LOAD + """
completed = bookings[bookings['status'] == 'Completed']

# A share is the mean of a true-or-false column. mean() skips empty review scores by itself.
results = {
    'total_bookings': len(bookings),
    'cancellation_rate': (bookings['status'] == 'Cancelled').mean() * 100,
    'avg_nightly_rate': completed['rate'].mean(),
    'avg_review_score': bookings['review_score'].mean(),
    'children_share': (bookings['children'] > 0).mean() * 100,
    'completed_revenue': (completed['nights'] * completed['rate']).sum(),
}
out = pd.DataFrame({'metric': list(results), 'value': list(results.values())})
out['value'] = out['value'].round(2)
out.to_csv('headline.csv', index=False)
""",
    oracle=oracle_metrics,
    hints=["Convert nightly_rate to a number first: remove the SGD prefix and the thousands commas, then astype(float).",
           "A percentage of rows is (condition).mean() * 100. Keep the Completed rows in their own frame for the rate and the revenue.",
           "Build a dict of metric name to number, turn it into a two-column frame, round value to 2 decimals, and save with index=False."],
    wrong=[("fraction", LOAD + "c = bookings[bookings['status'] == 'Completed']\nr = {'total_bookings': len(bookings), 'cancellation_rate': (bookings['status'] == 'Cancelled').mean(), 'avg_nightly_rate': c['rate'].mean(), 'avg_review_score': bookings['review_score'].mean(), 'children_share': (bookings['children'] > 0).mean() * 100, 'completed_revenue': (c['nights'] * c['rate']).sum()}\npd.DataFrame({'metric': list(r), 'value': [round(v, 2) for v in r.values()]}).to_csv('headline.csv', index=False)\n"),
           ("all_rates", LOAD + "c = bookings[bookings['status'] == 'Completed']\nr = {'total_bookings': len(bookings), 'cancellation_rate': (bookings['status'] == 'Cancelled').mean() * 100, 'avg_nightly_rate': bookings['rate'].mean(), 'avg_review_score': bookings['review_score'].mean(), 'children_share': (bookings['children'] > 0).mean() * 100, 'completed_revenue': (c['nights'] * c['rate']).sum()}\npd.DataFrame({'metric': list(r), 'value': [round(v, 2) for v in r.values()]}).to_csv('headline.csv', index=False)\n"),
           ("zero_scores", LOAD + "c = bookings[bookings['status'] == 'Completed']\nr = {'total_bookings': len(bookings), 'cancellation_rate': (bookings['status'] == 'Cancelled').mean() * 100, 'avg_nightly_rate': c['rate'].mean(), 'avg_review_score': bookings['review_score'].fillna(0).mean(), 'children_share': (bookings['children'] > 0).mean() * 100, 'completed_revenue': (c['nights'] * c['rate']).sum()}\npd.DataFrame({'metric': list(r), 'value': [round(v, 2) for v in r.values()]}).to_csv('headline.csv', index=False)\n"),
           ("one_night", LOAD + "c = bookings[bookings['status'] == 'Completed']\nr = {'total_bookings': len(bookings), 'cancellation_rate': (bookings['status'] == 'Cancelled').mean() * 100, 'avg_nightly_rate': c['rate'].mean(), 'avg_review_score': bookings['review_score'].mean(), 'children_share': (bookings['children'] > 0).mean() * 100, 'completed_revenue': c['rate'].sum()}\npd.DataFrame({'metric': list(r), 'value': [round(v, 2) for v in r.values()]}).to_csv('headline.csv', index=False)\n"),
           ("unrounded", LOAD + "c = bookings[bookings['status'] == 'Completed']\nr = {'total_bookings': len(bookings), 'cancellation_rate': (bookings['status'] == 'Cancelled').mean() * 100, 'avg_nightly_rate': c['rate'].mean(), 'avg_review_score': bookings['review_score'].mean(), 'children_share': (bookings['children'] > 0).mean() * 100, 'completed_revenue': (c['nights'] * c['rate']).sum()}\npd.DataFrame({'metric': list(r), 'value': list(r.values())}).to_csv('headline.csv', index=False)\n")],
)

# ================================================================ 2. describe
def oracle_describe(d):
    c = done(d)
    g = c.groupby("room_type")["rate"]
    out = pd.DataFrame({"bookings": g.size(), "mean": g.mean(), "median": g.median(), "std": g.std(), "min": g.min(), "max": g.max()})
    return out.round(2).reset_index().sort_values("mean", ascending=False)


T_DESCRIBE = table_task(
    id="eda-describe", module=1, title="Describe the rates by room type", story="Hotels", minutes=10,
    inputs=pick("bookings.csv"), output="rate_summary.csv", columns=["room_type", "bookings", "mean", "median", "std", "min", "max"],
    key="room_type", decimals={c: 2 for c in ["mean", "median", "std", "min", "max"]}, ints=["bookings"],
    what="room type", order_hint="Sort by mean, highest first.",
    values_hint="Keep only the Completed bookings, and use the sample standard deviation, which is what pandas gives by default.",
    desc=f"""{STORY}
    <p>The pricing team wants a summary of the nightly rate for each room type, over the stays that happened.</p>
    {files(BOOKINGS)}
    <h3>Your task</h3>
    <p>Keep the <code>Completed</code> bookings. For each room type, describe the nightly rate, and save the result as <code>rate_summary.csv</code>.</p>
    {spec([("room_type", "text", "The room type"), ("bookings", "whole number", "The number of Completed bookings"),
           ("mean", "number", "The mean nightly rate"), ("median", "number", "The median nightly rate"),
           ("std", "number", "The sample standard deviation of the nightly rate"), ("min", "number", "The lowest nightly rate"),
           ("max", "number", "The highest nightly rate")],
          "Sort the rows by <code>mean</code>, highest first.", "Round every rate column to 2 decimals.")}""",
    solution=LOAD + """
completed = bookings[bookings['status'] == 'Completed']

# Named aggregation: one call, one column per statistic, in the order of the spec.
summary = completed.groupby('room_type')['rate'].agg(
    bookings='size', mean='mean', median='median', std='std', min='min', max='max').reset_index()
summary[['mean', 'median', 'std', 'min', 'max']] = summary[['mean', 'median', 'std', 'min', 'max']].round(2)
summary = summary.sort_values('mean', ascending=False)
summary.to_csv('rate_summary.csv', index=False)
""",
    oracle=oracle_describe,
    hints=["Convert the rate to a number, then keep the rows where status is Completed.",
           "groupby('room_type')['rate'].agg(bookings='size', mean='mean', median='median', std='std', min='min', max='max') builds the whole table.",
           "Series.std() is the sample standard deviation (ddof=1). numpy's np.std is the population one (ddof=0), so it gives a different number."],
    wrong=[("population_std", LOAD + "c = bookings[bookings['status'] == 'Completed']\ns = c.groupby('room_type')['rate'].agg(bookings='size', mean='mean', median='median', std=lambda x: x.std(ddof=0), min='min', max='max').round(2).reset_index()\ns.sort_values('mean', ascending=False).to_csv('rate_summary.csv', index=False)\n"),
           ("every_status", LOAD + "s = bookings.groupby('room_type')['rate'].agg(bookings='size', mean='mean', median='median', std='std', min='min', max='max').round(2).reset_index()\ns.sort_values('mean', ascending=False).to_csv('rate_summary.csv', index=False)\n"),
           ("unsorted", LOAD + "c = bookings[bookings['status'] == 'Completed']\ns = c.groupby('room_type')['rate'].agg(bookings='size', mean='mean', median='median', std='std', min='min', max='max').round(2).reset_index()\ns.to_csv('rate_summary.csv', index=False)\n"),
           ("unrounded", LOAD + "c = bookings[bookings['status'] == 'Completed']\ns = c.groupby('room_type')['rate'].agg(bookings='size', mean='mean', median='median', std='std', min='min', max='max').reset_index()\ns.sort_values('mean', ascending=False).to_csv('rate_summary.csv', index=False)\n")],
)

# ================================================================ 3. stay lengths, with a bar chart
BANDS = ["1 night", "2-3 nights", "4-7 nights", "8+ nights"]


def oracle_stays(d):
    n = d["bookings"]["nights"]
    band = pd.Series(np.select([n == 1, n <= 3, n <= 7], BANDS[:3], BANDS[3]))
    counts = band.value_counts().reindex(BANDS)
    return pd.DataFrame({"band": BANDS, "bookings": counts.to_numpy(), "share_pct": (100 * counts / counts.sum()).round(1).to_numpy()})


STAY_SOLUTION = """
import matplotlib.pyplot as plt
import pandas as pd

bookings = pd.read_csv('bookings.csv')

# Right edges are included: (0, 1] is one night, (1, 3] is two or three, and so on.
labels = ['1 night', '2-3 nights', '4-7 nights', '8+ nights']
bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, float('inf')], labels=labels)

counts = bookings['band'].value_counts().reindex(labels)
out = pd.DataFrame({'band': labels, 'bookings': counts.values})
out['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)
out.to_csv('stay_lengths.csv', index=False)

fig, ax = plt.subplots(figsize=(7, 4))
ax.bar(out['band'], out['bookings'], color='#4c72b0')
ax.set_title('Bookings by length of stay')
ax.set_xlabel('Length of stay')
ax.set_ylabel('Bookings')
fig.tight_layout()
fig.savefig('stay_lengths.png')
"""
_STAY_HEAD = "import matplotlib.pyplot as plt\nimport pandas as pd\n\nbookings = pd.read_csv('bookings.csv')\nlabels = ['1 night', '2-3 nights', '4-7 nights', '8+ nights']\n"
_STAY_PLOT = "fig, ax = plt.subplots()\nax.bar(out['band'], out['bookings'])\nfig.savefig('stay_lengths.png')\n"

T_STAYS = table_task(
    id="eda-stays", module=1, title="How long guests stay, with a chart", story="Hotels", minutes=12,
    inputs=pick("bookings.csv"), output="stay_lengths.csv", columns=["band", "bookings", "share_pct"], key="band",
    decimals={"share_pct": 1}, ints=["bookings"], what="band", chart="stay_lengths.png",
    order_hint="Keep the bands in the order of the task, from the shortest stay to the longest.",
    values_hint="Check the edges of each band: 3 nights belongs to 2-3 nights, and 7 nights to 4-7 nights.",
    desc=f"""{STORY}
    <p>Operations plans housekeeping around the length of stay. It wants to know how the bookings spread over four bands, and a chart for the weekly meeting.</p>
    {files(BOOKINGS)}
    <h3>Your task</h3>
    <p>Count every booking, whatever its status, in one of four bands of <code>nights</code>: <code>1 night</code>, <code>2-3 nights</code>, <code>4-7 nights</code>, and <code>8+ nights</code>. Both ends of each band are included.</p>
    {spec([("band", "text", "The band, spelled as above"), ("bookings", "whole number", "The number of bookings in the band"),
           ("share_pct", "number", "The band's share of all bookings, as a percentage")],
          "Keep the bands in the order above, from the shortest stay to the longest.", "Round <code>share_pct</code> to 1 decimal.",
          "Also save a bar chart of <code>bookings</code> by band as <code>stay_lengths.png</code>.")}
    <p>Save the table as <code>stay_lengths.csv</code>.</p>""",
    solution=STAY_SOLUTION, oracle=oracle_stays,
    starter="import matplotlib.pyplot as plt\nimport pandas as pd\n\n",
    hints=["pd.cut(bookings['nights'], bins=[0, 1, 3, 7, float('inf')], labels=labels) puts each stay in a band. By default the right edge is in the band.",
           "value_counts() sorts by count. reindex(labels) puts the bands back in the order of the task.",
           "fig, ax = plt.subplots(), then ax.bar(x, heights), then fig.savefig('stay_lengths.png'). Save before the script ends."],
    wrong=[("left_edges", _STAY_HEAD + "bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, 99], labels=labels, right=False)\nc = bookings['band'].value_counts().reindex(labels)\nout = pd.DataFrame({'band': labels, 'bookings': c.values})\nout['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)\nout.to_csv('stay_lengths.csv', index=False)\n" + _STAY_PLOT),
           ("fraction", _STAY_HEAD + "bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, 99], labels=labels)\nc = bookings['band'].value_counts().reindex(labels)\nout = pd.DataFrame({'band': labels, 'bookings': c.values})\nout['share_pct'] = (out['bookings'] / out['bookings'].sum()).round(1)\nout.to_csv('stay_lengths.csv', index=False)\n" + _STAY_PLOT),
           ("by_count", _STAY_HEAD + "bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, 99], labels=labels)\nc = bookings['band'].value_counts()\nout = pd.DataFrame({'band': c.index.astype(str), 'bookings': c.values})\nout['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)\nout.to_csv('stay_lengths.csv', index=False)\n" + _STAY_PLOT),
           ("no_chart", _STAY_HEAD + "bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, 99], labels=labels)\nc = bookings['band'].value_counts().reindex(labels)\nout = pd.DataFrame({'band': labels, 'bookings': c.values})\nout['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)\nout.to_csv('stay_lengths.csv', index=False)\n"),
           ("blank_chart", _STAY_HEAD + "bookings['band'] = pd.cut(bookings['nights'], bins=[0, 1, 3, 7, 99], labels=labels)\nc = bookings['band'].value_counts().reindex(labels)\nout = pd.DataFrame({'band': labels, 'bookings': c.values})\nout['share_pct'] = (out['bookings'] / out['bookings'].sum() * 100).round(1)\nout.to_csv('stay_lengths.csv', index=False)\nplt.figure(figsize=(1, 1))\nplt.savefig('stay_lengths.png')\n")],
)

# ================================================================ 4. correlations
FEATURES = ["stars", "rooms", "lead_days", "nights", "adults", "children"]


def oracle_corr(d):
    c = done(d).merge(d["hotels"], on="hotel_id")
    c["lead_days"] = (pd.to_datetime(c["check_in"]) - pd.to_datetime(c["booked_on"])).dt.days
    r = [c["rate"].corr(c[f]) for f in FEATURES]
    out = pd.DataFrame({"feature": FEATURES, "correlation": np.round(r, 3)})
    return out.iloc[np.argsort(-np.abs(np.array(r)), kind="stable")]


CORR_HEAD = LOAD + "hotels = pd.read_csv('hotels.csv')\n"

T_CORR = table_task(
    id="eda-correlation", module=1, title="What moves the nightly rate", story="Hotels", minutes=12,
    inputs=pick("bookings.csv", "hotels.csv"), output="rate_correlations.csv", columns=["feature", "correlation"], key="feature",
    decimals={"correlation": 3}, what="feature", order_hint="Sort by the size of the correlation, ignoring its sign: largest first.",
    values_hint="Use the Pearson correlation, which is what Series.corr gives by default, over the Completed bookings only.",
    desc=f"""{STORY}
    <p>The pricing team asks which numbers move with the nightly rate.</p>
    {files(BOOKINGS, HOTELS)}
    <h3>Your task</h3>
    <p>Keep the <code>Completed</code> bookings and join each one to its hotel. Add <code>lead_days</code>, the number of days from <code>booked_on</code> to <code>check_in</code>. Then compute the Pearson correlation between the nightly rate and each of six columns: <code>stars</code>, <code>rooms</code>, <code>lead_days</code>, <code>nights</code>, <code>adults</code>, and <code>children</code>.</p>
    {spec([("feature", "text", "The name of the column, as above"), ("correlation", "number", "Its Pearson correlation with the nightly rate")],
          "Sort by the absolute value of <code>correlation</code>, largest first, so that a strong negative correlation comes before a weak positive one.",
          "Round <code>correlation</code> to 3 decimals.")}
    <p>Save the table as <code>rate_correlations.csv</code>.</p>""",
    solution=LOAD + """
hotels = pd.read_csv('hotels.csv')

completed = bookings[bookings['status'] == 'Completed'].merge(hotels, on='hotel_id', how='left')
completed['lead_days'] = (pd.to_datetime(completed['check_in']) - pd.to_datetime(completed['booked_on'])).dt.days

features = ['stars', 'rooms', 'lead_days', 'nights', 'adults', 'children']
out = pd.DataFrame({'feature': features, 'correlation': [completed['rate'].corr(completed[f]) for f in features]})
# key=abs sorts by size while the saved numbers keep their sign
out = out.sort_values('correlation', key=abs, ascending=False)
out['correlation'] = out['correlation'].round(3)
out.to_csv('rate_correlations.csv', index=False)
""",
    oracle=oracle_corr,
    hints=["Join bookings to hotels on hotel_id, after you keep the Completed rows and convert the rate.",
           "(pd.to_datetime(check_in) - pd.to_datetime(booked_on)).dt.days gives lead_days. completed['rate'].corr(completed[col]) is the Pearson correlation.",
           "sort_values('correlation', key=abs, ascending=False) sorts by size and keeps the sign in the saved numbers."],
    wrong=[("spearman", CORR_HEAD + "c = bookings[bookings['status'] == 'Completed'].merge(hotels, on='hotel_id')\nc['lead_days'] = (pd.to_datetime(c['check_in']) - pd.to_datetime(c['booked_on'])).dt.days\nf = ['stars', 'rooms', 'lead_days', 'nights', 'adults', 'children']\no = pd.DataFrame({'feature': f, 'correlation': [c['rate'].corr(c[x], method='spearman') for x in f]})\no = o.sort_values('correlation', key=abs, ascending=False)\no['correlation'] = o['correlation'].round(3)\no.to_csv('rate_correlations.csv', index=False)\n"),
           ("signed_sort", CORR_HEAD + "c = bookings[bookings['status'] == 'Completed'].merge(hotels, on='hotel_id')\nc['lead_days'] = (pd.to_datetime(c['check_in']) - pd.to_datetime(c['booked_on'])).dt.days\nf = ['stars', 'rooms', 'lead_days', 'nights', 'adults', 'children']\no = pd.DataFrame({'feature': f, 'correlation': [c['rate'].corr(c[x]) for x in f]})\no = o.sort_values('correlation', ascending=False)\no['correlation'] = o['correlation'].round(3)\no.to_csv('rate_correlations.csv', index=False)\n"),
           ("every_status", CORR_HEAD + "c = bookings.merge(hotels, on='hotel_id')\nc['lead_days'] = (pd.to_datetime(c['check_in']) - pd.to_datetime(c['booked_on'])).dt.days\nf = ['stars', 'rooms', 'lead_days', 'nights', 'adults', 'children']\no = pd.DataFrame({'feature': f, 'correlation': [c['rate'].corr(c[x]) for x in f]})\no = o.sort_values('correlation', key=abs, ascending=False)\no['correlation'] = o['correlation'].round(3)\no.to_csv('rate_correlations.csv', index=False)\n")],
)

# ================================================================ 5. outliers
def oracle_outliers(d):
    rows = []
    for room, g in done(d).groupby("room_type"):
        q1, q3 = g["rate"].quantile(.25), g["rate"].quantile(.75)
        iqr = q3 - q1
        lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        rows.append([room, q1, q3, iqr, lo, hi, int(((g["rate"] < lo) | (g["rate"] > hi)).sum())])
    out = pd.DataFrame(rows, columns=["room_type", "q1", "q3", "iqr", "lower", "upper", "outliers"])
    out[["q1", "q3", "iqr", "lower", "upper"]] = out[["q1", "q3", "iqr", "lower", "upper"]].round(2)
    return out


OUT_HEAD = LOAD + "c = bookings[bookings['status'] == 'Completed']\n"

T_OUTLIERS = table_task(
    id="eda-outliers", module=1, title="Flag unusual rates", story="Hotels", minutes=12,
    inputs=pick("bookings.csv"), output="rate_outliers.csv", columns=["room_type", "q1", "q3", "iqr", "lower", "upper", "outliers"],
    key="room_type", decimals={c: 2 for c in ["q1", "q3", "iqr", "lower", "upper"]}, ints=["outliers"], what="room type",
    order_hint="Sort by room_type, A to Z.",
    values_hint="Compute the quartiles inside each room type, on the Completed bookings, with the 1.5 times IQR fences.",
    desc=f"""{STORY}
    <p>Finance suspects some nightly rates were keyed in wrong. Flag them with the interquartile range rule, room type by room type, because a Suite rate would look extreme next to a Standard one.</p>
    {files(BOOKINGS)}
    <h3>Your task</h3>
    <p>Keep the <code>Completed</code> bookings. For each room type, find the first and third quartiles of the nightly rate, and the fences 1.5 times the interquartile range below the first quartile and above the third. Count the rates outside the fences.</p>
    {spec([("room_type", "text", "The room type"), ("q1", "number", "The 25th percentile of the nightly rate"),
           ("q3", "number", "The 75th percentile"), ("iqr", "number", "q3 minus q1"),
           ("lower", "number", "q1 minus 1.5 times iqr"), ("upper", "number", "q3 plus 1.5 times iqr"),
           ("outliers", "whole number", "The number of rates below lower or above upper")],
          "Sort by <code>room_type</code>, A to Z.", "Round every number except <code>outliers</code> to 2 decimals, after you count. Use the default quantile method of pandas.")}
    <p>Save the table as <code>rate_outliers.csv</code>.</p>""",
    solution=LOAD + """
completed = bookings[bookings['status'] == 'Completed']

rows = []
for room, group in completed.groupby('room_type'):
    q1 = group['rate'].quantile(0.25)
    q3 = group['rate'].quantile(0.75)
    iqr = q3 - q1
    lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    # count with the exact fences, then round for the report
    outliers = ((group['rate'] < lower) | (group['rate'] > upper)).sum()
    rows.append([room, q1, q3, iqr, lower, upper, outliers])

out = pd.DataFrame(rows, columns=['room_type', 'q1', 'q3', 'iqr', 'lower', 'upper', 'outliers'])
out[['q1', 'q3', 'iqr', 'lower', 'upper']] = out[['q1', 'q3', 'iqr', 'lower', 'upper']].round(2)
out.to_csv('rate_outliers.csv', index=False)
""",
    oracle=oracle_outliers,
    hints=["Work inside a loop over completed.groupby('room_type'), or with groupby(...)['rate'].quantile(0.25) and quantile(0.75).",
           "The fences are q1 - 1.5 * iqr and q3 + 1.5 * iqr. A rate is an outlier when it is below the lower fence or above the upper one.",
           "Count with the exact fences, then round the report columns to 2 decimals."],
    wrong=[("pooled", OUT_HEAD + "q1, q3 = c['rate'].quantile(0.25), c['rate'].quantile(0.75)\ni = q3 - q1\nrows = [[r, q1, q3, i, q1 - 1.5 * i, q3 + 1.5 * i, int(((g['rate'] < q1 - 1.5 * i) | (g['rate'] > q3 + 1.5 * i)).sum())] for r, g in c.groupby('room_type')]\no = pd.DataFrame(rows, columns=['room_type', 'q1', 'q3', 'iqr', 'lower', 'upper', 'outliers']).round(2)\no.to_csv('rate_outliers.csv', index=False)\n"),
           ("three_iqr", OUT_HEAD + "rows = []\nfor r, g in c.groupby('room_type'):\n    q1, q3 = g['rate'].quantile(0.25), g['rate'].quantile(0.75)\n    i = q3 - q1\n    rows.append([r, q1, q3, i, q1 - 3 * i, q3 + 3 * i, int(((g['rate'] < q1 - 3 * i) | (g['rate'] > q3 + 3 * i)).sum())])\no = pd.DataFrame(rows, columns=['room_type', 'q1', 'q3', 'iqr', 'lower', 'upper', 'outliers']).round(2)\no.to_csv('rate_outliers.csv', index=False)\n"),
           ("every_status", LOAD + "rows = []\nfor r, g in bookings.groupby('room_type'):\n    q1, q3 = g['rate'].quantile(0.25), g['rate'].quantile(0.75)\n    i = q3 - q1\n    rows.append([r, q1, q3, i, q1 - 1.5 * i, q3 + 1.5 * i, int(((g['rate'] < q1 - 1.5 * i) | (g['rate'] > q3 + 1.5 * i)).sum())])\no = pd.DataFrame(rows, columns=['room_type', 'q1', 'q3', 'iqr', 'lower', 'upper', 'outliers']).round(2)\no.to_csv('rate_outliers.csv', index=False)\n")],
)

# ================================================================ 6. a monthly trend, with a line chart
def oracle_trend(d):
    b = d["bookings"].assign(month=d["bookings"]["check_in"].str[:7], cancelled=(d["bookings"]["status"] == "Cancelled") * 100.0)
    t = b.pivot_table(index="month", columns="channel", values="cancelled", aggfunc="mean").round(1)
    return t.reset_index()[["month"] + CHANNELS]


TREND_SOLUTION = """
import matplotlib.pyplot as plt
import pandas as pd

bookings = pd.read_csv('bookings.csv')
bookings['month'] = bookings['check_in'].str[:7]          # 2024-03-15 becomes 2024-03
bookings['cancelled'] = (bookings['status'] == 'Cancelled') * 100

# The mean of a 0-or-100 column is a percentage. One row per month, one column per channel.
rates = bookings.pivot_table(index='month', columns='channel', values='cancelled', aggfunc='mean').round(1)
rates = rates.reset_index()
rates.columns.name = None
rates.to_csv('cancel_rates.csv', index=False)

fig, ax = plt.subplots(figsize=(8, 4))
for channel in ['Corporate', 'Direct', 'Online agency']:
    ax.plot(rates['month'], rates[channel], marker='o', label=channel)
ax.set_title('Cancellation rate by check-in month')
ax.set_ylabel('Cancelled, % of bookings')
ax.tick_params(axis='x', rotation=45)
ax.legend()
fig.tight_layout()
fig.savefig('cancel_rates.png')
"""
_TREND_HEAD = "import matplotlib.pyplot as plt\nimport pandas as pd\n\nb = pd.read_csv('bookings.csv')\nb['cancelled'] = (b['status'] == 'Cancelled') * 100\n"
_TREND_PLOT = "fig, ax = plt.subplots()\nfor ch in ['Corporate', 'Direct', 'Online agency']:\n    ax.plot(r['month'], r[ch], label=ch)\nax.legend()\nfig.savefig('cancel_rates.png')\n"

T_TREND = table_task(
    id="eda-trend", module=1, title="Cancellations by month and channel, with a chart", story="Hotels", minutes=14,
    inputs=pick("bookings.csv"), output="cancel_rates.csv", columns=["month"] + CHANNELS, key="month",
    decimals={c: 1 for c in CHANNELS}, what="month", chart="cancel_rates.png", order_hint="Sort by month, January first.",
    values_hint="Divide the cancelled bookings by all bookings of the same channel and check-in month.",
    desc=f"""{STORY}
    <p>The distribution team wants to see whether cancellations rise through the year, and whether one channel drives them.</p>
    {files(BOOKINGS)}
    <h3>Your task</h3>
    <p>For each check-in month and channel, compute the cancellation rate: the percentage of that channel's bookings in that month with the status <code>Cancelled</code>. Lay the result out wide, with one row per month and one column per channel.</p>
    {spec([("month", "text", "The check-in month, in the form <code>2024-03</code>"),
           ("Corporate", "number", "The cancellation rate of Corporate bookings that month"),
           ("Direct", "number", "The same for Direct bookings"), ("Online agency", "number", "The same for Online agency bookings")],
          "Sort by <code>month</code>, January first.", "Round the rates to 1 decimal.",
          "Also save a line chart with one line per channel as <code>cancel_rates.png</code>.")}
    <p>Save the table as <code>cancel_rates.csv</code>.</p>""",
    solution=TREND_SOLUTION, oracle=oracle_trend, starter="import matplotlib.pyplot as plt\nimport pandas as pd\n\n",
    hints=["The month is the first seven characters of check_in: bookings['check_in'].str[:7].",
           "A 0-or-100 column for cancelled turns the rate into a mean. pivot_table(index='month', columns='channel', values='cancelled', aggfunc='mean') lays it out wide.",
           "reset_index() makes month a column again. For the chart, call ax.plot once per channel, then ax.legend() and fig.savefig('cancel_rates.png')."],
    wrong=[("booked_month", _TREND_HEAD + "b['month'] = b['booked_on'].str[:7]\nr = b.pivot_table(index='month', columns='channel', values='cancelled', aggfunc='mean').round(1).reset_index()\nr.columns.name = None\nr.to_csv('cancel_rates.csv', index=False)\n" + _TREND_PLOT),
           ("share_of_month", _TREND_HEAD + "b['month'] = b['check_in'].str[:7]\nn = b.groupby('month').size()\nr = b[b['status'] == 'Cancelled'].pivot_table(index='month', columns='channel', values='booking_id', aggfunc='count').div(n, axis=0).mul(100).round(1).reset_index()\nr.columns.name = None\nr.to_csv('cancel_rates.csv', index=False)\n" + _TREND_PLOT),
           ("long_table", _TREND_HEAD + "b['month'] = b['check_in'].str[:7]\nr = b.groupby(['month', 'channel'])['cancelled'].mean().round(1).reset_index()\nr.to_csv('cancel_rates.csv', index=False)\n"),
           ("no_chart", _TREND_HEAD + "b['month'] = b['check_in'].str[:7]\nr = b.pivot_table(index='month', columns='channel', values='cancelled', aggfunc='mean').round(1).reset_index()\nr.columns.name = None\nr.to_csv('cancel_rates.csv', index=False)\n")],
)

# ================================================================ 7. a hypothesis test
TEST_ROWS = ["members_n", "members_mean", "others_n", "others_mean", "difference", "t_statistic", "p_value"]


def oracle_ttest(d):
    s = d["bookings"].dropna(subset=["review_score"]).merge(d["guests"], on="guest_id")
    a = s.loc[s["loyalty_member"] == "Yes", "review_score"]
    b = s.loc[s["loyalty_member"] == "No", "review_score"]
    t = stats.ttest_ind(a, b, equal_var=False)
    vals = [len(a), a.mean(), len(b), b.mean(), a.mean() - b.mean(), t.statistic, t.pvalue]
    return pd.DataFrame({"metric": TEST_ROWS, "value": [round(float(v), 4) for v in vals]})


TTEST_HEAD = "import pandas as pd\nfrom scipy import stats\n\nbookings = pd.read_csv('bookings.csv')\nguests = pd.read_csv('guests.csv')\n"
TTEST_SAVE = "vals = [len(a), a.mean(), len(b), b.mean(), a.mean() - b.mean(), t.statistic, t.pvalue]\npd.DataFrame({'metric': ['members_n', 'members_mean', 'others_n', 'others_mean', 'difference', 't_statistic', 'p_value'], 'value': [round(float(v), 4) for v in vals]}).to_csv('loyalty_test.csv', index=False)\n"

T_TTEST = table_task(
    id="eda-ttest", module=1, title="Do loyalty members score higher", story="Hotels", minutes=12,
    inputs=pick("bookings.csv", "guests.csv"), output="loyalty_test.csv", columns=["metric", "value"], key="metric",
    decimals={"value": 4}, what="metric", fewer="Each of the seven rows needs its own row.",
    values_hint="Compare review scores, not bookings: drop the rows with no score. Use Welch's test, equal_var=False, and subtract in the order members minus others.",
    desc=f"""{STORY}
    <p>Marketing claims that loyalty members rate their stays higher. Test the claim on the reviews.</p>
    {files(BOOKINGS, GUESTS)}
    <h3>Your task</h3>
    <p>Take the bookings that have a review score and join each one to its guest. Compare the scores of loyalty members with the scores of everyone else, using Welch's two-sample t-test, which does not assume equal variances. In SciPy that is <code>scipy.stats.ttest_ind(members, others, equal_var=False)</code>.</p>
    <p>Save <code>loyalty_test.csv</code> with two columns, <code>metric</code> and <code>value</code>, and these rows:</p>
    <table class="schema"><thead><tr><th>metric</th><th>value</th></tr></thead><tbody>
    <tr><td><code>members_n</code></td><td>The number of scores from loyalty members</td></tr>
    <tr><td><code>members_mean</code></td><td>Their mean score</td></tr>
    <tr><td><code>others_n</code></td><td>The number of scores from the other guests</td></tr>
    <tr><td><code>others_mean</code></td><td>Their mean score</td></tr>
    <tr><td><code>difference</code></td><td><code>members_mean</code> minus <code>others_mean</code></td></tr>
    <tr><td><code>t_statistic</code></td><td>The t statistic, with members as the first sample</td></tr>
    <tr><td><code>p_value</code></td><td>The two-sided p-value</td></tr>
    </tbody></table>
    <p>Round every value to 4 decimals. The rows can be in any order.</p>""",
    solution="""
import pandas as pd
from scipy import stats

bookings = pd.read_csv('bookings.csv')
guests = pd.read_csv('guests.csv')

scored = bookings.dropna(subset=['review_score']).merge(guests, on='guest_id', how='left')
members = scored.loc[scored['loyalty_member'] == 'Yes', 'review_score']
others = scored.loc[scored['loyalty_member'] == 'No', 'review_score']

# Welch's test: equal_var=False. The first sample sets the sign of the statistic.
test = stats.ttest_ind(members, others, equal_var=False)

results = {
    'members_n': len(members), 'members_mean': members.mean(),
    'others_n': len(others), 'others_mean': others.mean(),
    'difference': members.mean() - others.mean(),
    't_statistic': test.statistic, 'p_value': test.pvalue,
}
out = pd.DataFrame({'metric': list(results), 'value': [round(float(v), 4) for v in results.values()]})
out.to_csv('loyalty_test.csv', index=False)
""",
    oracle=oracle_ttest, starter="import pandas as pd\nfrom scipy import stats\n\n",
    hints=["Drop the rows without a review_score, then merge with guests on guest_id to get loyalty_member.",
           "Split the scores into two Series with .loc[mask, 'review_score']. stats.ttest_ind(members, others, equal_var=False) returns the statistic and the p-value.",
           "Put the seven numbers in a dict in the order of the task, then save a two-column frame rounded to 4 decimals."],
    wrong=[("student", TTEST_HEAD + "s = bookings.dropna(subset=['review_score']).merge(guests, on='guest_id')\na = s.loc[s['loyalty_member'] == 'Yes', 'review_score']\nb = s.loc[s['loyalty_member'] == 'No', 'review_score']\nt = stats.ttest_ind(a, b)\n" + TTEST_SAVE),
           ("reversed", TTEST_HEAD + "s = bookings.dropna(subset=['review_score']).merge(guests, on='guest_id')\nb = s.loc[s['loyalty_member'] == 'Yes', 'review_score']\na = s.loc[s['loyalty_member'] == 'No', 'review_score']\nt = stats.ttest_ind(a, b, equal_var=False)\n" + TTEST_SAVE),
           ("zero_scores", TTEST_HEAD + "s = bookings.fillna({'review_score': 0}).merge(guests, on='guest_id')\na = s.loc[s['loyalty_member'] == 'Yes', 'review_score']\nb = s.loc[s['loyalty_member'] == 'No', 'review_score']\nt = stats.ttest_ind(a, b, equal_var=False)\n" + TTEST_SAVE)],
    notes="<p>The p-value is the chance of a difference at least this large if members and others scored the same on average. Below 0.05 is the usual bar to call it significant. With thousands of reviews, even a small difference clears that bar, so report the difference itself too.</p>",
)


# ================================================================ module 3: date features, without leakage
def make_dates():
    rng = np.random.default_rng(92002)
    b = H["bookings.csv"].sample(1400, random_state=5).reset_index(drop=True)
    stamp = pd.to_datetime(b["booked_on"]) + pd.to_timedelta(rng.integers(0, 24 * 60, len(b)), unit="min")
    rate = rate_of(b).where(rng.random(len(b)) > .08)
    d = pd.DataFrame({"booking_id": b["booking_id"], "booked_at": stamp.dt.strftime("%Y-%m-%d %H:%M"), "check_in": b["check_in"],
                      "nights": b["nights"], "rate": rate.round(2), "cancelled": (b["status"] == "Cancelled").astype(int)})
    d = d.sample(frac=1, random_state=6).reset_index(drop=True)
    return {"data/train.csv": d.iloc[:1000].reset_index(drop=True), "data/test.csv": d.iloc[1000:].reset_index(drop=True)}


DATE_COLS = ["booking_id", "booking_hour", "booked_weekday", "checkin_month", "checkin_weekend", "lead_days", "nights", "rate", "cancelled"]


def oracle_dates(d):
    med = d["data/train.csv"]["rate"].median()
    out = {}
    for split in ("train", "test"):
        x = d[f"data/{split}.csv"].copy()
        t, ci = pd.to_datetime(x["booked_at"]), pd.to_datetime(x["check_in"])
        x["booking_hour"] = t.dt.hour
        x["booked_weekday"] = t.dt.weekday
        x["checkin_month"] = ci.dt.month
        x["checkin_weekend"] = (ci.dt.weekday >= 5).astype(int)
        x["lead_days"] = (ci - t.dt.normalize()).dt.days
        x["rate"] = x["rate"].fillna(med)
        out[f"processed_{split}.csv"] = x[DATE_COLS]
    return out


DATES_HEAD = "import pandas as pd\ntr = pd.read_csv('data/train.csv')\nte = pd.read_csv('data/test.csv')\nmed = tr['rate'].median()\n"
DATES_BODY = ("def prep(x, med):\n    x = x.copy()\n    t, ci = pd.to_datetime(x['booked_at']), pd.to_datetime(x['check_in'])\n"
              "    x['booking_hour'] = t.dt.hour\n    x['booked_weekday'] = WEEKDAY\n    x['checkin_month'] = ci.dt.month\n"
              "    x['checkin_weekend'] = (ci.dt.weekday >= 5).astype(int)\n    x['lead_days'] = LEAD\n    x['rate'] = x['rate'].fillna(med)\n"
              "    return x[['booking_id', 'booking_hour', 'booked_weekday', 'checkin_month', 'checkin_weekend', 'lead_days', 'nights', 'rate', 'cancelled']]\n"
              "prep(tr, MED_TR).to_csv('processed_train.csv', index=False)\nprep(te, MED_TE).to_csv('processed_test.csv', index=False)\n")


def dates_variant(weekday="t.dt.weekday", lead="(ci - t.dt.normalize()).dt.days", med_tr="med", med_te="med", head=DATES_HEAD):
    return head + DATES_BODY.replace("WEEKDAY", weekday).replace("LEAD", lead).replace("MED_TR", med_tr).replace("MED_TE", med_te)


T_DATES = frames_task(
    id="clean-dates", module=3, title="Date features without leakage", story="Hotels", minutes=15,
    inputs=make_dates(), outputs=["processed_train.csv", "processed_test.csv"], columns=DATE_COLS, key="booking_id",
    ints=["booking_hour", "booked_weekday", "checkin_month", "checkin_weekend", "lead_days"], decimals={"rate": 2},
    values_hint="Weekdays count from Monday as 0. lead_days counts calendar days, so drop the time of day first. The median comes from train.",
    desc=f"""{STORY}
    <p>A model will predict cancellations. Before that, turn the two date columns into numbers a model can use. The data is split into a train set and a test set.</p>
    <h3>Files</h3>
    {file_list(("data/train.csv", ["booking_id", "booked_at", "check_in", "nights", "rate", "cancelled"],
                "<code>booked_at</code> is a date and time such as <code>2024-03-04 21:45</code>. <code>check_in</code> is a date. <code>rate</code> is a number, missing for some rows. <code>cancelled</code> is 1 or 0."),
               ("data/test.csv", ["the same columns"]))}
    <h3>Your task</h3>
    <p>Apply these steps to both files:</p>
    <ol>
      <li><code>booking_hour</code>: the hour of <code>booked_at</code>, from 0 to 23.</li>
      <li><code>booked_weekday</code>: the weekday of <code>booked_at</code>, with Monday as 0 and Sunday as 6.</li>
      <li><code>checkin_month</code>: the month of <code>check_in</code>, from 1 to 12.</li>
      <li><code>checkin_weekend</code>: 1 if <code>check_in</code> is a Saturday or a Sunday, otherwise 0.</li>
      <li><code>lead_days</code>: the number of calendar days from the date of <code>booked_at</code> to <code>check_in</code>. A booking made at 23:30 the day before check-in has a <code>lead_days</code> of 1.</li>
      <li>Fill the missing values of <code>rate</code> with the median <code>rate</code>.</li>
    </ol>
    <p>Don't let information from the test set leak into the train set. Keep every row and the row order. Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with these columns, in this order: {cols(*DATE_COLS)}. The two original date columns are left out.</p>""",
    solution="""
import pandas as pd

train = pd.read_csv('data/train.csv')
test = pd.read_csv('data/test.csv')
median_rate = train['rate'].median()        # learned on train only

def prepare(df):
    df = df.copy()
    booked = pd.to_datetime(df['booked_at'])
    check_in = pd.to_datetime(df['check_in'])
    df['booking_hour'] = booked.dt.hour
    df['booked_weekday'] = booked.dt.weekday            # Monday is 0
    df['checkin_month'] = check_in.dt.month
    df['checkin_weekend'] = (check_in.dt.weekday >= 5).astype(int)
    # normalize() drops the time of day, so the difference counts calendar days
    df['lead_days'] = (check_in - booked.dt.normalize()).dt.days
    df['rate'] = df['rate'].fillna(median_rate)
    return df[['booking_id', 'booking_hour', 'booked_weekday', 'checkin_month', 'checkin_weekend',
               'lead_days', 'nights', 'rate', 'cancelled']]

prepare(train).to_csv('processed_train.csv', index=False)
prepare(test).to_csv('processed_test.csv', index=False)
""",
    oracle=oracle_dates,
    hints=["pd.to_datetime turns both columns into datetimes. Then .dt.hour, .dt.weekday, and .dt.month give the parts.",
           "For calendar days, take .dt.normalize() of booked_at before you subtract, then .dt.days. Without it, a booking at 23:30 counts 0 days to the next morning.",
           "Compute the median on train, and fill both files with that one number. Write one function and call it on each file."],
    wrong=[("sunday_first", dates_variant(weekday="t.dt.dayofweek.add(1) % 7")),
           ("time_of_day", dates_variant(lead="(ci - t).dt.days")),
           ("test_median", dates_variant(med_te="te['rate'].median()")),
           ("isoweekday", dates_variant(weekday="t.dt.isocalendar().day.astype(int)"))],
)


def exercises():
    return [T_METRICS, T_DESCRIBE, T_STAYS, T_CORR, T_OUTLIERS, T_TREND, T_TTEST, T_DATES]
