r"""Fill-ins: the answer to each drill, as a whole snippet with the calls that matter left out.

Code recall asks for one line at a time. A fill-in asks for a whole answer: the read, the work, and the save, with gaps
where the method names, the arguments, and the imports go. It trains the hands for the order of a full answer, and the
drill of the same name is the next step: the same job from a blank notebook.

In the code, {{answer}} marks a gap and {{answer|other}} lists every spelling that is accepted.

On a phone a gap is answered by tap: four choices, one of them right. WRONG lists the wrong ones for each answer.

Nothing here is taken on trust. The build fills each snippet, runs it in the drill's task folder, and puts the result
through the drill's own checks. It does the same for every accepted alternative, one at a time. Then it runs every wrong
choice in its gap and keeps three that fail the checks, so a choice that works is never offered as wrong.
"""
import re

from recall import BLANK, parts

GROUPS = [
    dict(id=1, title="Exploratory analysis", blurb="Shares, group summaries, bands, cross tabs, a profile, a rolling mean, and a chart."),
    dict(id=2, title="Querying and retrieval", blurb="Windows, filters after a groupby, left joins, anti joins, ranks, running totals, and reshaping."),
    dict(id=3, title="Cleaning and preprocessing", blurb="Impute, encode, scale, cap, bin, and tidy text, with every number learned from train."),
    dict(id=4, title="Machine learning", blurb="Split, score, tune, and predict: the imports, the pipeline, and the metric arguments."),
]
WIDE = 8      # a gap is at least this many characters wide
LIMIT = 78    # the widest line a card shows without wrapping, counting each gap at its width on the page
T = []


def shown(code):
    """The code as the card shows it: a gap is as wide as its longest accepted answer plus one character, never
    narrower than WIDE, and its padding takes about two characters more."""
    return BLANK.sub(lambda m: "_" * (max(WIDE, max(map(len, m.group(1).split("|"))) + 1) + 2), code)


def tidy(code):
    """A comment at the end of a line moves to a line of its own when the line would not fit the card."""
    out = []
    for ln in code.strip("\n").splitlines():
        m = re.match(r"^(\s*)(\S.*?)\s{2,}(# .*)$", ln)
        if m and len(shown(ln)) > LIMIT:
            out += [m.group(1) + m.group(3), m.group(1) + m.group(2)]
        else:
            out.append(ln)
    return "\n".join(out)


def fill(task, prompt, code, note):
    T.append(dict(id="f-" + task[2:], task=task, prompt=prompt, code=tidy(code), note=note))


# =====================================================================================================
# Question 1: exploratory analysis
# =====================================================================================================
fill("d-shares",
     "bookings.csv has one row per booking. Save shares.csv with four percentages of all bookings, rounded to 1 decimal: "
     "cancelled, no-show, with at least one child, and 7 nights or more.", r"""
import pandas as pd

b = pd.{{read_csv}}('bookings.csv')

# the mean of a True/False column is the share of True rows
vals = [(b['status'] == 'Cancelled').{{mean}}() * 100,
        (b['status'] == 'No-show').mean() {{* 100}},
        (b['children'] {{>|!=}} 0).mean() * 100,
        (b['nights'] {{>=}} 7).mean() * 100]
names = ['cancelled_pct', 'no_show_pct', 'children_pct', 'long_stay_pct']
out = pd.{{DataFrame}}({'metric': names, 'value': vals})
out['value'] = out['value'].{{round}}(1)
out.{{to_csv}}('shares.csv', {{index}}=False)
""", "A share is the mean of a condition. Times 100 makes it a percentage, and index=False keeps the row numbers out of the file.")

fill("d-text-numbers",
     "nightly_rate in bookings.csv is text such as SGD 1,240.50. Save rates.csv with the lowest, the median, and the highest "
     "rate, rounded to 2 decimals.", r"""
import pandas as pd

b = pd.read_csv('bookings.csv')

# 'SGD 1,240.50' -> 1240.5
text = b['nightly_rate'].{{str}}.{{replace}}('SGD ', '')
rate = text.str.replace(',', '').{{astype}}(float)
vals = [rate.{{min}}(), rate.{{median}}(), rate.max()]
names = ['min_rate', 'median_rate', 'max_rate']
out = pd.DataFrame({'metric': names, 'value': vals}).{{round}}(2)
out.to_csv('rates.csv', {{index=False}})
""", "A number stored as text sorts and sums as text. Drop the prefix and the thousands comma, then convert.")

fill("d-group-agg",
     "From bookings.csv, save channel_summary.csv: one row per channel with the number of bookings, the mean nights, and the "
     "percentage cancelled, sorted by bookings, largest first.", r"""
import pandas as pd

b = pd.read_csv('bookings.csv')

b['cancelled'] = (b['status'] == 'Cancelled') * 100   # 0 or 100: its mean is a percentage
out = b.{{groupby}}('channel').{{agg}}(
    bookings=('booking_id', '{{size|count}}'),
    avg_nights=('nights', '{{mean}}'),
    cancel_pct=('cancelled', 'mean')).{{reset_index}}()
out = out.round({'avg_nights': 2, 'cancel_pct': 1})
out = out.{{sort_values}}('bookings', {{ascending}}=False)
out.to_csv('channel_summary.csv', index=False)
""", "Named aggregation: new_column=(source column, function). reset_index turns the group key back into a column.")

fill("d-bands",
     "Put every booking in a band of nights: 1-2 nights, 3-6 nights, or 7+ nights. Save stay_bands.csv with each band, its "
     "bookings, and its percentage of all bookings, in that order.", r"""
import pandas as pd

b = pd.read_csv('bookings.csv')
labels = ['1-2 nights', '3-6 nights', '7+ nights']

# (0, 2] is 1 or 2 nights: the right edge is in the band
b['band'] = pd.{{cut}}(b['nights'], {{bins}}=[0, 2, 6, 99],
                   {{labels}}=labels)
counts = b['band'].{{value_counts}}().{{reindex}}(labels)   # back to the task's order
out = pd.DataFrame({'band': labels, 'bookings': counts.values})
total = out['bookings'].{{sum}}()
out['share_pct'] = (out['bookings'] / total * 100).round(1)
out.to_csv('stay_bands.csv', index=False)
""", "pd.cut includes the right edge of each bin. value_counts sorts by count, so reindex puts the bands back in order.")

fill("d-crosstab",
     "For each channel in bookings.csv, show how its bookings split across the statuses, as percentages that add up to 100 "
     "per channel. Save status_mix.csv, sorted by channel.", r"""
import pandas as pd

b = pd.read_csv('bookings.csv')

# each row adds up to 1, then to 100
mix = pd.{{crosstab}}(b['channel'], b['status'],
                  {{normalize}}='{{index}}') * 100
mix = mix.{{round}}(1).{{reset_index}}()
mix.to_csv('status_mix.csv', {{index=False}})
""", "normalize='index' divides each row by its total. 'columns' divides each column, and True divides by the grand total.")

fill("d-profile",
     "Profile visits.csv: one row per column with its count of missing values, their percentage, and the number of distinct "
     "values. Save profile.csv, sorted by missing, largest first, then by column.", r"""
import pandas as pd

v = pd.read_csv('visits.csv')

# each of these returns one number per column
out = pd.DataFrame({
    'column': v.{{columns}},
    'missing': v.{{isna|isnull}}().{{sum}}().values,
    'missing_pct': (v.isna().{{mean}}() * 100).round(1).values,
    'distinct': v.{{nunique}}().values,
})
out = out.sort_values(['missing', 'column'], {{ascending}}=[False, True])
out.to_csv('profile.csv', index=False)
""", "isna() marks the missing cells. sum() counts them per column, mean() gives their share, and nunique() skips them.")

fill("d-rolling",
     "daily_visits.csv lists 90 days in no order. Add avg_7d, the mean of visits over each day and the six days before it, "
     "rounded to 2 decimals and empty for the first six days. Save rolling.csv, sorted by date.", r"""
import pandas as pd

d = pd.read_csv('daily_visits.csv')

d = d.{{sort_values}}('{{date}}')            # a rolling window follows the row order
d['avg_7d'] = d['visits'].{{rolling}}({{7}}).{{mean}}().round(2)
d.to_csv('rolling.csv', index=False)
""", "Sort before you roll. A window with fewer than 7 rows gives NaN, which is saved as an empty cell.")

fill("d-chart",
     "Count the bookings in bookings.csv by check-in month, such as 2024-03. Save the table as monthly.csv and a line chart "
     "of it as monthly.png.", r"""
import matplotlib.{{pyplot}} as plt
import pandas as pd

b = pd.read_csv('bookings.csv')

b['month'] = b['check_in'].{{str}}[:7]
out = b.groupby('month').{{size}}().reset_index({{name}}='bookings')
out.to_csv('monthly.csv', index=False)

fig, ax = plt.{{subplots}}(figsize=(8, 4))
ax.{{plot}}(out['month'], out['bookings'], marker='o')
ax.{{set_title}}('Bookings by check-in month')
ax.set_ylabel('Bookings')
fig.tight_layout()
fig.{{savefig}}('monthly.png')         # plt.show() alone saves nothing
""", "The first 7 characters of an ISO date are its month. savefig writes the file, and it has to come before any show.")


# =====================================================================================================
# Question 2: querying and retrieval
# =====================================================================================================
fill("d-window",
     "From orders.csv, find the 5 largest completed orders dated 1 April to 30 June 2024, both days included. Break ties "
     "by order_id, smallest first. Save top_q2.csv.", r"""
import pandas as pd

o = pd.read_csv('orders.csv')

done = o[o['status'] == 'completed']
# dates such as 2024-06-30 compare correctly as text
late = done['order_date'] {{>=}} '2024-04-01'
early = done['order_date'] {{<=}} '2024-06-30'
q2 = done[late {{&}} early]
top = q2.{{sort_values}}(['amount', 'order_id'], {{ascending}}=[False, True])
top = top.{{head}}(5)
cols = ['order_id', 'customer_id', 'order_date', 'amount']
top[cols].to_csv('top_q2.csv', index=False)
""", "Both edges count, so both comparisons include their day. Combine two conditions with &, each in its own brackets or name.")

fill("d-having",
     "From orders.csv, list the customers whose completed orders add up to 500 or more, with their number of orders and "
     "the total. Save big_customers.csv, sorted by total, largest first.", r"""
import pandas as pd

o = pd.read_csv('orders.csv')

done = o[o['status'] == 'completed']
per = done.{{groupby}}('customer_id')['amount'].{{agg}}(
    n_orders='{{size|count}}', total='{{sum}}').{{reset_index}}()
big = per[per['total'] {{>=}} 500].copy()        # filter after the groupby: SQL's HAVING
big['total'] = big['total'].round(2)
big = big.sort_values('total', {{ascending=False}})
big.to_csv('big_customers.csv', index=False)
""", "WHERE is a filter before the groupby. HAVING is a filter on the grouped result.")

fill("d-left-zero",
     "For every customer in customers.csv, count the orders in orders.csv with the status returned. A customer with none "
     "gets 0. Save returns.csv, sorted by customer_id.", r"""
import pandas as pd

c = pd.read_csv('customers.csv')
o = pd.read_csv('orders.csv')

returned = o[o['status'] == 'returned']
counts = returned.{{groupby}}('customer_id').{{size}}()
counts = counts.{{reset_index}}({{name}}='n_returned')
out = c[['customer_id', 'name']].{{merge}}(counts, {{on}}='customer_id',
                                       how='{{left}}')
out['n_returned'] = out['n_returned'].{{fillna}}(0).{{astype}}(int)   # no match is NaN
out.sort_values('customer_id').to_csv('returns.csv', index=False)
""", "Aggregate to one row per key, left-join onto the full list, fill the gaps with 0, and cast back to int.")

fill("d-anti",
     "List every customer in customers.csv with no completed order dated 1 July 2024 or later, including customers who "
     "never ordered. Save quiet.csv, sorted by customer_id.", r"""
import pandas as pd

c = pd.read_csv('customers.csv')
o = pd.read_csv('orders.csv')

done = o['status'] == 'completed'
late = o['order_date'] >= '2024-07-01'
recent = o[done {{&}} late]
active = recent['customer_id'].{{unique|drop_duplicates}}()
quiet = c[{{~}}c['customer_id'].{{isin}}(active)]       # the rows NOT in the set
quiet = quiet[['customer_id', 'name']].{{sort_values}}('customer_id')
quiet.to_csv('quiet.csv', {{index=False}})
""", "An anti join: build the set of keys that match, then keep the rows whose key is not in it.")

fill("d-rank",
     "For each country, find the two customers with the most revenue from completed orders, with a rank of 1 and 2. "
     "Save top_by_country.csv, sorted by country, then rank.", r"""
import pandas as pd

c = pd.read_csv('customers.csv')
o = pd.read_csv('orders.csv')

done = o[o['status'] == 'completed'].{{merge}}(c, {{on}}='customer_id')
rev = done.groupby(['country', 'customer_id'])['amount'].{{sum}}()
rev = rev.reset_index({{name}}='revenue')
rev = rev.{{sort_values}}(['country', 'revenue'], ascending=[True, False])
rev['rank'] = rev.groupby('country').{{cumcount}}() {{+ 1}}    # 1, 2, 3 in each country
top = rev[rev['rank'] {{<=}} 2].copy()
top['revenue'] = top['revenue'].round(2)
top.to_csv('top_by_country.csv', index=False)
""", "Sort so that the best row of each group comes first. cumcount numbers the rows inside a group from 0.")

fill("d-running",
     "List every completed order in orders.csv with its customer's running total and the amount of the customer's previous "
     "completed order. Save history.csv, ordered by customer, date, and order_id.", r"""
import pandas as pd

o = pd.read_csv('orders.csv')

h = o[o['status'] == 'completed']
h = h.{{sort_values}}(['customer_id', 'order_date', 'order_id'])
by_customer = h.{{groupby}}('customer_id')['{{amount}}']
h['running_total'] = by_customer.{{cumsum}}().round(2)    # restarts for each customer
h['prev_amount'] = by_customer.{{shift}}(1)               # the row before, in the customer
cols = ['customer_id', 'order_id', 'order_date', 'amount',
        'running_total', 'prev_amount']
h[cols].to_csv('history.csv', index=False)
""", "Sort first: cumsum and shift follow the row order inside each group. The first row of a group has no row before it.")

fill("d-melt",
     "targets_wide.csv has one row per department and one column per month. Turn it into one row per department and month "
     "that has a target. Save targets_long.csv, sorted by department, then month.", r"""
import pandas as pd

w = pd.read_csv('targets_wide.csv')

long = w.{{melt}}({{id_vars}}='department',
              {{var_name}}='month', {{value_name}}='target')
long = long.{{dropna}}({{subset}}=['target'])        # no target that month: no row
long['target'] = long['target'].{{astype}}(int)   # the gaps made the column float
long = long.sort_values(['department', 'month'])
long.to_csv('targets_long.csv', index=False)
""", "id_vars stay as columns. Every other column becomes rows: its name goes to var_name and its value to value_name.")

fill("d-nested",
     "clinics.json is a list of clinics. Each has a nested address and a list of rooms. Save rooms.csv with one row per "
     "room: clinic_id, city, room, and beds, sorted by clinic_id, then room.", r"""
import json

import pandas as pd

with open('clinics.json') as f:
    data = json.{{load}}(f)

# record_path: the list to unpack. meta: parent fields to repeat on each row.
rooms = pd.{{json_normalize}}(data, {{record_path}}='rooms',
                          {{meta}}=['clinic_id', ['address', 'city']])
rooms = rooms.{{rename}}({{columns}}={'address.city': 'city'})
rooms['clinic_id'] = rooms['clinic_id'].astype(int)    # meta columns are objects
rooms = rooms[['clinic_id', 'city', 'room', 'beds']]
rooms.sort_values(['clinic_id', 'room']).to_csv('rooms.csv', index=False)
""", "A nested field arrives as a column named parent.child. For a small file, a plain loop over the records works as well.")


# =====================================================================================================
# Question 3: cleaning and preprocessing
# =====================================================================================================
fill("d-impute",
     "Fill the missing age with the median age and the missing plan with the most frequent plan. Learn both from train, and "
     "apply them to train and test. Save processed_train.csv and processed_test.csv.", r"""
import pandas as pd

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

median_age = {{tr}}['age'].{{median}}()         # learned on train
top_plan = tr['plan'].{{mode}}(){{[0]|.iloc[0]}}         # mode() returns a Series
for df in (tr, te):
    df['age'] = df['age'].{{fillna}}(median_age)
    df['plan'] = df['plan'].fillna({{top_plan}})
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', {{index=False}})
""", "Every statistic comes from train and goes to both files. A statistic that saw the test rows is a leak.")

fill("d-onehot",
     "One-hot encode plan with the levels of train: one 0-or-1 column per level, named plan_ plus the level. A test level "
     "that train never saw gets 0 in every column. Keep member_id and visits, and save both files.", r"""
import pandas as pd
from sklearn.{{preprocessing}} import OneHotEncoder

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

enc = OneHotEncoder({{handle_unknown}}='{{ignore}}', sparse_output=False,
                    dtype=int)
enc.{{fit}}(tr[['plan']])                        # levels come from train only
names = enc.{{get_feature_names_out}}(['plan'])   # plan_Basic, plan_Max, plan_Plus
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    hot = pd.DataFrame(enc.{{transform}}(df[['plan']]), columns=names,
                       index=df.index)
    both = pd.{{concat}}([df[['member_id', 'visits']], hot], {{axis=1}})
    both.to_csv(out, index=False)
""", "handle_unknown='ignore' gives an unseen level a row of zeros, where the default raises an error.")

fill("d-ordinal",
     "Encode size as a number in its natural order: S is 0, M is 1, L is 2, and XL is 3. Apply it to train and test, and "
     "save both files.", r"""
import pandas as pd

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

order = {'S': 0, 'M': {{1}}, 'L': 2, 'XL': 3}     # the task's order, not the alphabet
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['size'] = df['size'].{{map}}({{order}})
    df.{{to_csv}}(out, {{index=False}})
""", "Write the mapping by hand. An alphabetical encoder would put L before M and S.")

fill("d-standard",
     "Standard-scale income and visits with the mean and standard deviation of train, rounded to 4 decimals. Apply it to "
     "train and test, and save both files.", r"""
import pandas as pd
from sklearn.{{preprocessing}} import {{StandardScaler}}

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

cols = ['income', 'visits']
scaler = StandardScaler().{{fit}}({{tr}}[cols])       # mean and sd of train
tr[cols] = scaler.{{transform|fit_transform}}(tr[cols]).round(4)
te[cols] = scaler.{{transform}}(te[cols]).round(4)   # test only ever gets transform
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', index=False)
""", "fit learns the numbers and transform applies them. The test set gets transform only, never fit.")

fill("d-clip",
     "Cap income at the 1st and 99th percentiles of train. Then min-max scale it with the minimum and maximum of the capped "
     "train column, rounded to 4 decimals. Save both files.", r"""
import pandas as pd

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

lo = tr['income'].{{quantile}}(0.01)              # train's caps
hi = tr['income'].quantile({{0.99|.99}})
tr['income'] = tr['income'].{{clip}}(lo, hi)
te['income'] = te['income'].clip({{lo, hi|lower=lo, upper=hi}})
mn, mx = tr['income'].{{min}}(), tr['income'].max()   # after capping
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['income'] = ((df['income'] - {{mn}}) / ({{mx - mn}})).round(4)
    df.to_csv(out, index=False)
""", "Cap first, then take the minimum and maximum: they are the caps of train, so train runs from 0 to 1.")

fill("d-logbins",
     "Add income_log, the natural log of 1 plus income, and income_band, the quartile of train's income that the row falls "
     "in, from 0 to 3. Save member_id and the two new columns for train and test.", r"""
import numpy as np
import pandas as pd

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

edges = tr['income'].{{quantile}}([0.25, 0.5, 0.75]).tolist()   # train's quartiles
bins = [-np.{{inf}}] + edges + [np.inf]               # open ends catch any test value
for df, out in ((tr, 'processed_train.csv'), (te, 'processed_test.csv')):
    df['income_log'] = np.{{log1p}}(df['income']).round(4)
    df['income_band'] = pd.{{cut}}(df['income'], {{bins}}=bins,
                               {{labels}}=False)
    df[['member_id', 'income_log', 'income_band']].to_csv(out, index=False)
""", "pd.qcut would learn new edges on each file. pd.cut with train's edges keeps test on the same bands.")

fill("d-dedupe",
     "members.csv was exported twice, and a member who changed plan has one row per change. Keep one row per member, the "
     "one with the latest updated_at. Save members_clean.csv, sorted by member_id.", r"""
import pandas as pd

m = pd.read_csv('members.csv')

m = m.{{drop_duplicates}}()                 # exact copies from the double export
# text dates such as 2024-03-05 14:22 sort in time order
m = m.{{sort_values}}('updated_at')
latest = m.drop_duplicates('{{member_id}}', {{keep}}='{{last}}')
latest.sort_values('member_id').to_csv('members_clean.csv', index=False)
""", "Sort by time, then keep the last row of each key. drop_duplicates keeps the first row unless you say keep='last'.")

fill("d-tidy-text",
     "Clean city in signups.csv: strip the spaces, use title case, read SG as Singapore and KL as Kuala Lumpur, and call "
     "empty values Unknown. Save city_counts.csv with the sign-ups per city, largest first.", r"""
import numpy as np
import pandas as pd

s = pd.read_csv('signups.csv')

city = s['city'].str.{{strip}}().str.{{title}}()       # ' kuala lumpur' -> 'Kuala Lumpur'
city = city.{{replace}}({'Sg': 'Singapore', 'Kl': 'Kuala Lumpur'})
city = city.replace('', np.{{nan}}).{{fillna}}('Unknown')   # blanks and empty cells
counts = city.{{value_counts}}().rename_axis('city')
counts = counts.reset_index(name='signups')
counts = counts.sort_values(['signups', 'city'], ascending=[False, True])
counts.to_csv('city_counts.csv', index=False)
""", "Title case turns SG into Sg, so map the short forms after it. A blank is an empty string after strip, not a missing value.")

fill("d-extract",
     "weight in parcels.csv is text such as 2.5 kg, 3.4 KG, or 750 g. Save parcels_clean.csv with parcel_id and weight_kg, "
     "the weight in kilograms rounded to 3 decimals, and empty when there is no weight.", r"""
import pandas as pd

p = pd.read_csv('parcels.csv')

# two groups: the number, then the unit
parts = p['weight'].str.{{lower}}().str.{{extract}}(r'([\d.]+)\s*(kg|g)')
value = parts[{{0}}].{{astype}}(float)
p['weight_kg'] = value.{{where}}(parts[1] == 'kg', value {{/ 1000}}).round(3)
p[['parcel_id', 'weight_kg']].to_csv('parcels_clean.csv', index=False)
""", "extract returns one column per pair of brackets. where keeps the value when the condition holds and takes the other one when it doesn't.")

fill("d-scale-map",
     "satisfaction in survey.csv is a digit from 1 to 5, such as 4 or 4.0, or a label from very dissatisfied to very "
     "satisfied in any case. Save survey_clean.csv with a score from 1 to 5, and 0 for anything else.", r"""
import pandas as pd

s = pd.read_csv('survey.csv')
words = {'very dissatisfied': 1, 'dissatisfied': 2, 'neutral': 3,
         'satisfied': 4, 'very satisfied': 5}

text = s['satisfaction'].str.{{strip}}().str.{{lower}}()
score = pd.{{to_numeric}}(text, {{errors}}='{{coerce}}')   # words and blanks become NaN
score = score.{{fillna}}(text.{{map}}(words))          # the words fill those gaps
score = score.where(score.{{between}}(1, 5), 0)      # off the scale, or still missing
s['score'] = score.astype(int)
s[['response_id', 'score']].to_csv('survey_clean.csv', index=False)
""", "errors='coerce' turns what is not a number into NaN instead of raising. between includes both ends.")

fill("d-robust",
     "Scale income the robust way, with the median and the interquartile range of train, rounded to 4 decimals. Apply it "
     "to train and test, and save both files.", r"""
import pandas as pd
from sklearn.preprocessing import {{RobustScaler}}

tr = pd.read_csv('data/train.csv')
te = pd.read_csv('data/test.csv')

scaler = RobustScaler().{{fit}}(tr[['income']])    # train's median and quartiles
tr['income'] = scaler.{{transform|fit_transform}}(tr[['income']]).{{ravel|flatten}}().round(4)
te['income'] = scaler.transform({{te}}[['income']]).ravel().round(4)
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', index=False)
""", "A scaler takes a table, so pass tr[['income']] with two brackets. ravel turns its one-column result back into a column.")


# =====================================================================================================
# Question 4: machine learning
# =====================================================================================================
fill("d-split",
     "Split train.csv into train and test parts: 25% for test, stratified on churn, with random_state 42. Save split.csv "
     "with the rows and the churn percentage of each part.", r"""
import pandas as pd
from sklearn.{{model_selection}} import {{train_test_split}}

df = pd.read_csv('train.csv')

train, test = train_test_split(df, {{test_size}}=0.25,
                               {{stratify}}=df['churn'], {{random_state}}=42)
out = pd.DataFrame({'part': ['train', 'test'],
                    'rows': [{{len}}(train), len(test)],
                    'churn_pct': [train['churn'].{{mean}}() * 100,
                                  test['churn'].mean() * 100]})
out['churn_pct'] = out['churn_pct'].round(2)
out.to_csv('split.csv', index=False)
""", "stratify keeps the class shares the same in both parts. random_state makes the split the same on every run.")

fill("d-metrics",
     "val_scores.csv has the truth, churn, and a model's probability, score. Label a row 1 when its score is 0.5 or more. "
     "Save metrics.csv with accuracy, precision, recall, F1, and ROC AUC, rounded to 3 decimals.", r"""
import pandas as pd
from sklearn.{{metrics}} import (accuracy_score, f1_score, precision_score,
                             recall_score, roc_auc_score)

v = pd.read_csv('val_scores.csv')
y = v['churn']

pred = (v['score'] {{>=}} 0.5).{{astype}}(int)      # labels at the threshold
vals = [accuracy_score(y, pred), precision_score({{y, pred}}),
        {{recall_score}}(y, pred), f1_score(y, pred),
        {{roc_auc_score}}(y, v['{{score}}'])]      # AUC ranks the scores, not the labels
names = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']
out = pd.DataFrame({'metric': names, 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""", "Every metric takes the truth first. ROC AUC takes the scores, and the other four take the labels.")

fill("d-threshold",
     "From val_scores.csv, find the lowest threshold from 0.05 to 0.95, in steps of 0.05, whose precision is 0.80 or more. "
     "Save threshold.csv with the threshold and its precision and recall.", r"""
import numpy as np
import pandas as pd
from sklearn.metrics import precision_score, recall_score

v = pd.read_csv('val_scores.csv')
grid = np.round(np.{{arange}}(0.05, 0.96, 0.05), 2)

# recall only falls as the threshold rises, so the lowest passing one wins
for t in grid:
    flagged = (v['score'] {{>=}} t).{{astype}}(int)
    if flagged.sum() > 0 and {{precision_score}}(v['churn'], flagged) >= 0.80:
        {{break}}
vals = [t, precision_score(v['churn'], flagged),
        {{recall_score}}(v['churn'], flagged)]
names = ['threshold', 'precision', 'recall']
out = pd.DataFrame({'metric': names, 'value': vals})
out.round(3).to_csv('threshold.csv', index=False)
""", "A higher threshold flags fewer rows: precision tends to rise and recall can only fall. Scan from the low end and stop at the first pass.")

fill("d-cv",
     "Compare a scaled logistic regression and a depth-4 tree on tenure, monthly_fee, and support_calls, with 5-fold "
     "stratified cross-validation scored by ROC AUC. Save cv.csv with each model's mean and standard deviation.", r"""
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.{{model_selection}} import StratifiedKFold, {{cross_val_score}}
from sklearn.{{pipeline}} import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv('train.csv')
X, y = df[['tenure', 'monthly_fee', 'support_calls']], df['churn']
logistic = {{make_pipeline}}(StandardScaler(),
                         LogisticRegression(max_iter=1000))
tree = DecisionTreeClassifier(max_depth=4, random_state=0)

cv = {{StratifiedKFold}}(n_splits=5, {{shuffle}}=True, random_state=0)
rows = []
for name, model in (('logistic', logistic), ('tree', tree)):
    scores = cross_val_score(model, X, y, {{cv}}=cv,
                             {{scoring}}='{{roc_auc}}')
    rows.append([name, round(scores.{{mean}}(), 3), round(scores.std(), 3)])
out = pd.DataFrame(rows, columns=['model', 'mean_auc', 'std_auc'])
out.to_csv('cv.csv', index=False)
""", "One cv object gives both models the same folds. The scaler sits inside the pipeline, so each fold is scaled with its own training rows.")

fill("d-pipeline",
     "Build one pipeline on train.csv: median imputing and scaling for the four numeric columns, most-frequent imputing "
     "and one-hot for plan, then a logistic regression. Save the churn probability of each test row.", r"""
import pandas as pd
from sklearn.{{compose}} import ColumnTransformer
from sklearn.{{impute}} import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train = pd.read_csv('train.csv')
test = pd.read_csv('test.csv')
numeric = ['tenure', 'monthly_fee', 'support_calls', 'age']

prep = {{ColumnTransformer}}([
    ('num', Pipeline([('impute', SimpleImputer({{strategy}}='median')),
                      ('scale', StandardScaler())]), numeric),
    ('cat', Pipeline([('impute', SimpleImputer(strategy='{{most_frequent}}')),
                      ('onehot', OneHotEncoder({{handle_unknown}}='ignore'))]),
     ['plan']),
])
model = Pipeline([('prep', prep),
                  ('model', LogisticRegression(max_iter=1000))])
model.{{fit}}(train.drop(columns=['customer_id', 'churn']), train['churn'])

X_test = test.drop(columns='customer_id')
proba = model.{{predict_proba}}(X_test)[:, {{1}}]
out = pd.DataFrame({'customer_id': test['customer_id'],
                    'churn_probability': proba.round(3)})
out.to_csv('predictions.csv', index=False)
""", "Each branch is (name, transformer, columns). predict_proba returns one column per class, and column 1 is the class 1.")

fill("d-log-target",
     "Rents have a long right tail. Fit Ridge(alpha=1.0) on train.csv to predict the log of 1 plus rent from four columns, "
     "then save the predicted rents for test.csv, back on the original scale.", r"""
import numpy as np
import pandas as pd
from sklearn.{{linear_model}} import Ridge

tr = pd.read_csv('train.csv')
te = pd.read_csv('test.csv')
f = ['size_sqm', 'rooms', 'floor', 'age']

model = Ridge(alpha=1.0).{{fit}}(tr[f], np.{{log1p}}(tr['rent']))   # learn on the log scale
pred = np.{{expm1}}(model.{{predict}}(te[f]))                    # back to rents
out = pd.DataFrame({'unit_id': te['unit_id'], 'rent': pred.{{round}}(1)})
out.to_csv('predictions.csv', index=False)
""", "log1p and expm1 are a pair: one squeezes a long tail, and the other undoes it.")

fill("d-multiclass",
     "val_predictions.csv has the true risk_level and a model's predicted level: 0, 1, or 2. Save metrics.csv with "
     "accuracy, macro F1, weighted F1, and the recall of class 2, rounded to 3 decimals.", r"""
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score, recall_score

v = pd.read_csv('val_predictions.csv')
y, p = v['risk_level'], v['predicted']

vals = [{{accuracy_score}}(y, p),
        f1_score(y, p, {{average}}='{{macro}}'),       # every class counts the same
        f1_score(y, p, average='{{weighted}}'),    # each class counts by its size
        recall_score(y, p, average={{None}}){{[2]|[-1]}}]    # one recall per class, in label order
names = ['accuracy', 'macro_f1', 'weighted_f1', 'recall_high']
out = pd.DataFrame({'metric': names, 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""", "With more than two classes, f1_score needs average. None returns one score per class.")

fill("d-regression-metrics",
     "val_predictions.csv has the true rent and a model's predicted rent. Save metrics.csv with the mean absolute error, "
     "the root mean squared error, and R squared, rounded to 3 decimals.", r"""
import numpy as np
import pandas as pd
from sklearn.{{metrics}} import (mean_absolute_error, mean_squared_error,
                             r2_score)

v = pd.read_csv('val_predictions.csv')
y, p = v['rent'], v['predicted']

vals = [{{mean_absolute_error}}(y, p),
        np.{{sqrt}}({{mean_squared_error}}(y, p)),    # runs on every scikit-learn version
        {{r2_score}}({{y, p}})]                     # truth first: R squared is not symmetric
out = pd.DataFrame({'metric': ['mae', 'rmse', 'r2'], 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""", "Take the square root by hand. squared=False is gone from recent versions, and root_mean_squared_error is missing from old ones.")

fill("d-grid",
     "Tune n_neighbors of a scaled k-nearest-neighbors pipeline over 1, 5, 15, 75, and 399, with a grid search scored by "
     "ROC AUC on 5 stratified folds. Save grid.csv with each value, its mean AUC, and a flag for the best.", r"""
import pandas as pd
from sklearn.model_selection import {{GridSearchCV}}, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv('train.csv')
X, y = df[['tenure', 'monthly_fee', 'support_calls']], df['churn']

pipe = Pipeline([('scale', StandardScaler()),
                 ('knn', KNeighborsClassifier())])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
ks = [1, 5, 15, 75, 399]
# the key: step name, two underscores, parameter name
grid = GridSearchCV(pipe, {'{{knn__n_neighbors}}': ks}, cv=cv,
                    {{scoring}}='roc_auc')
grid.{{fit}}(X, y)

auc = grid.{{cv_results_}}['{{mean_test_score}}'].round(3)   # one entry per setting
res = pd.DataFrame({'n_neighbors': ks, 'mean_auc': auc})
best = grid.{{best_params_}}['knn__n_neighbors']
res['best'] = (res['n_neighbors'] == best).astype(int)
res.to_csv('grid.csv', index=False)
""", "After the search, best_estimator_ is already refit on all the rows and ready to predict.")

fill("d-importance",
     "Fit a random forest of 300 trees, with random_state 0, to predict churn from four columns of train.csv. Save "
     "importance.csv with each feature and its importance, largest first.", r"""
import pandas as pd
from sklearn.{{ensemble}} import {{RandomForestClassifier}}

df = pd.read_csv('train.csv')
features = ['usage_hours', 'late_days', 'tenure_months', 'monthly_fee']

model = RandomForestClassifier({{n_estimators}}=300, {{random_state}}=0)
model.{{fit}}(df[features], df['churn'])

# one number per fitted column, in the same order
imp = model.{{feature_importances_}}.round(2)
out = pd.DataFrame({'feature': features, 'importance': imp})
out = out.sort_values('importance', {{ascending=False}})
out.to_csv('importance.csv', index=False)
""", "The importances line up with the columns you fitted on and add up to 1. They have no sign.")

fill("d-kmeans",
     "Standardize three columns of shoppers.csv and cluster them with KMeans: 3 clusters, 10 starts, random_state 0. "
     "Number the clusters by size, and save segments.csv with each segment's shoppers and mean basket.", r"""
import pandas as pd
from sklearn.{{cluster}} import KMeans
from sklearn.preprocessing import StandardScaler

s = pd.read_csv('shoppers.csv')
cols = ['visits_per_month', 'avg_basket', 'online_share']

z = StandardScaler().{{fit_transform}}(s[cols])    # distances need one scale
km = KMeans({{n_clusters}}=3, {{n_init}}=10, random_state=0)
s['cluster'] = km.{{fit_predict}}(z)

g = s.{{groupby}}('cluster').agg(shoppers=('shopper_id', 'size'),
                             avg_basket=('avg_basket', 'mean'))
g = g.sort_values('shoppers', ascending=False).reset_index({{drop}}=True)
g['segment'] = range(1, 4)                        # number the clusters by size
g['avg_basket'] = g['avg_basket'].round(2)
g[['segment', 'shoppers', 'avg_basket']].to_csv('segments.csv', index=False)
""", "KMeans labels are arbitrary names, so rank the clusters yourself. Describe them on the original columns, not the scaled ones.")

fill("d-tfidf",
     "train.csv has support tickets with their text and category. Fit a TF-IDF vectorizer and a logistic regression in "
     "one pipeline, and save the predicted category of each ticket in test.csv.", r"""
import pandas as pd
from sklearn.{{feature_extraction}}.{{text}} import {{TfidfVectorizer}}
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import {{make_pipeline}}

tr = pd.read_csv('train.csv')
te = pd.read_csv('test.csv')

# the vectorizer takes one column of text, a Series
model = make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=1000))
model.{{fit}}(tr['text'], tr['{{category}}'])

pred = model.{{predict}}(te['text'])
out = pd.DataFrame({'ticket_id': te['ticket_id'], 'category': pred})
out.to_csv('predictions.csv', index=False)
""", "Pass tr['text'], one column. With tr[['text']] the vectorizer reads the column name as its only document.")


# =====================================================================================================
# The choices for answering by tap: wrong answers for each gap, the most tempting first
# =====================================================================================================
# The key is the first accepted answer of a gap. The build tries the candidates in order in the gap's own snippet and
# keeps the first three that fail the drill's checks, so a candidate that happens to be right in some snippet is never
# offered there as a wrong choice. Lists are longer than three where that can happen.
WRONG = {
    # ---- pandas: reading, shaping, saving
    "read_csv": ["load_csv", "read_table", "open_csv"],
    "to_csv": ["write_csv", "save_csv", "to_file"],
    "DataFrame": ["Series", "Frame", "Table"],
    "index": ["header", "columns", "rows", "keep_index"],
    "index=False": ["header=False", "index=True", "no_index=True"],
    "columns": ["index", "names", "keys", "labels"],
    "groupby": ["group_by", "aggregate", "set_index"],
    "agg": ["apply", "summarize", "transform"],
    "size": ["len", "length", "shape"],
    "mean": ["avg", "average", "median"],
    "sum": ["total", "add", "count"],
    "min": ["max", "minimum", "low"],
    "median": ["mean", "mode", "middle"],
    "round": ["floor", "truncate", "ceil"],
    "reset_index": ["reindex", "set_index", "sort_index", "rename", "to_frame"],
    "name": ["names", "columns", "label"],
    "sort_values": ["sort_index", "sort", "order_by"],
    "ascending": ["descending", "reverse", "order"],
    "ascending=False": ["descending=True", "reverse=True", "ascending=True"],
    "head": ["tail", "first", "top"],
    "str": ["string", "text", "dt"],
    "replace": ["map", "sub", "remove", "strip"],
    "astype": ["as_type", "to_type", "cast"],
    "cut": ["qcut", "bin", "bucket"],
    "bins": ["edges", "breaks", "cuts"],
    "labels": ["names", "categories", "values"],
    "value_counts": ["count_values", "unique", "counts"],
    "reindex": ["reset_index", "sort_index", "loc"],
    "crosstab": ["pivot", "cross_tab", "groupby"],
    "normalize": ["percent", "normalise", "margins"],
    "isna": ["isnan", "empty", "missing"],
    "nunique": ["unique", "count", "distinct"],
    "rolling": ["window", "expanding", "shift"],
    "date": ["visits", "avg_7d", "day"],
    "7": ["6", "8", "1"],
    "merge": ["join", "concat", "append"],
    "on": ["by", "key", "using"],
    "left": ["inner", "right", "outer", "full"],
    "fillna": ["dropna", "fill", "isna"],
    "unique": ["nunique", "distinct", "count"],
    "isin": ["contains", "isna", "in"],
    "cumcount": ["cumsum", "rank", "count"],
    "cumsum": ["sum", "cumcount", "expanding"],
    "shift": ["lag", "diff", "prev"],
    "amount": ["order_id", "customer_id", "status"],
    "melt": ["pivot", "stack", "unstack"],
    "id_vars": ["index", "id_cols", "keep"],
    "var_name": ["variable", "name", "col_name"],
    "value_name": ["value", "values", "val_name"],
    "dropna": ["fillna", "drop", "notna"],
    "subset": ["columns", "on", "by"],
    "load": ["loads", "read", "parse"],
    "json_normalize": ["read_json", "DataFrame", "from_records"],
    "record_path": ["path", "records", "explode"],
    "meta": ["meta_cols", "parent", "fields"],
    "rename": ["replace", "rename_axis", "relabel"],
    "concat": ["merge", "join", "append"],
    "axis=1": ["axis=0", "axis='rows'", "how='columns'"],
    "map": ["apply", "transform", "astype", "replace"],
    "drop_duplicates": ["unique", "dedupe", "duplicated"],
    "member_id": ["updated_at", "plan", "index"],
    "keep": ["take", "which", "how"],
    "last": ["first", "latest", "max"],
    "strip": ["trim", "clean", "lstrip"],
    "title": ["capitalize", "upper", "proper"],
    "lower": ["upper", "lowercase", "small"],
    "extract": ["find", "split", "match"],
    "where": ["mask", "filter", "loc"],
    "to_numeric": ["to_number", "as_numeric", "to_float"],
    "errors": ["on_error", "invalid", "how"],
    "coerce": ["ignore", "raise", "nan"],
    "between": ["isin", "within", "clip"],
    "clip": ["cap", "cut", "limit"],
    "quantile": ["percentile", "quartile", "quantiles"],
    "mode": ["max", "top", "most_frequent"],
    "drop": ["inplace", "remove", "keep"],
    # ---- NumPy and plain Python
    "nan": ["null", "NA", "none"],
    "inf": ["nan", "max", "infinity"],
    "log1p": ["log", "log10", "logp1"],
    "expm1": ["exp", "log1p", "exp1m"],
    "sqrt": ["square", "abs", "root"],
    "arange": ["range", "linspace", "arrange"],
    "len": ["count", "size", "length"],
    "break": ["continue", "pass", "return"],
    # ---- operators, numbers, and small expressions
    ">=": [">", "<=", "==", "<"],
    "<=": ["<", ">=", "==", ">"],
    ">": [">=", "==", "<"],
    "&": ["and", "|", "&&"],
    "~": ["not ", "!", "^", "-"],
    "* 100": ["/ 100", "* 10", "+ 100"],
    "+ 1": ["- 1", "+ 0", "* 1"],
    "/ 1000": ["* 1000", "/ 100", "- 1000"],
    "0": ["1", "'0'", "-1"],
    "1": ["0", "2", "-2"],
    "0.99": ["0.9", "99", "0.01"],
    "[0]": ["[1]", ".first", "()"],
    "[2]": ["[0]", "[1]", "[3]"],
    "None": ["'none'", "False", "'all'"],
    "lo, hi": ["hi", "0, 1", "0.01, 0.99", "lo, lo"],
    "mn": ["mx", "hi", "0"],
    "mx - mn": ["mx", "mn - mx", "mx + mn"],
    "y, p": ["p, y", "y", "p, p"],
    "y, pred": ["pred, y", "y", "pred"],
    # ---- names of things in the snippet
    "tr": ["te", "df", "pd"],
    "te": ["tr", "df", "test"],
    "top_plan": ["median_age", "'top_plan'", "tr"],
    "order": ["size", "tr", "'order'"],
    "score": ["churn", "pred", "label"],
    "category": ["text", "ticket_id", "label"],
    # ---- scikit-learn: where things live
    "preprocessing": ["preprocess", "encoders", "feature_selection"],
    "model_selection": ["model", "selection", "cross_validation"],
    "metrics": ["model_selection", "preprocessing", "scoring"],
    "pipeline": ["pipelines", "compose", "model_selection"],
    "compose": ["pipeline", "preprocessing", "transform"],
    "impute": ["preprocessing", "imputer", "missing"],
    "linear_model": ["linear", "models", "regression"],
    "ensemble": ["tree", "forest", "linear_model"],
    "cluster": ["clustering", "kmeans", "neighbors"],
    "feature_extraction": ["feature_selection", "text", "preprocessing"],
    "text": ["texts", "nlp", "vectorizers"],
    "pyplot": ["plot", "plt", "figure"],
    # ---- scikit-learn: classes and functions
    "StandardScaler": ["StandardScaling", "Standardizer", "MinMaxScaler"],
    "RobustScaler": ["StandardScaler", "MinMaxScaler", "RobustScaling"],
    "ColumnTransformer": ["Pipeline", "FeatureUnion", "make_column"],
    "StratifiedKFold": ["KFold", "StratifiedSplit", "GroupKFold"],
    "GridSearchCV": ["GridSearch", "RandomSearchCV", "cross_validate"],
    "RandomForestClassifier": ["RandomForest", "ForestClassifier", "RandomForestRegressor"],
    "TfidfVectorizer": ["TfidfTransformer", "TextVectorizer", "Tfidf"],
    "train_test_split": ["train_test", "split", "test_train_split"],
    "cross_val_score": ["cross_validate_score", "cv_score", "cross_val_predict"],
    "make_pipeline": ["Pipeline", "pipeline", "make_union"],
    "accuracy_score": ["f1_score", "recall_score", "accuracy"],
    "precision_score": ["recall_score", "accuracy_score", "precision"],
    "recall_score": ["precision_score", "f1_score", "accuracy_score", "recall"],
    "roc_auc_score": ["auc", "accuracy_score", "f1_score"],
    "mean_absolute_error": ["mean_squared_error", "r2_score", "mean_abs_error"],
    "mean_squared_error": ["mean_absolute_error", "r2_score", "squared_error"],
    "r2_score": ["r2", "mean_squared_error", "mean_absolute_error"],
    # ---- scikit-learn: methods and attributes
    "fit": ["transform", "predict", "fit_predict"],
    "transform": ["fit_transform", "fit", "predict", "apply"],
    "fit_transform": ["transform", "fit", "scale"],
    "fit_predict": ["predict", "fit", "fit_transform"],
    "predict": ["predict_proba", "transform", "fit"],
    "predict_proba": ["predict", "proba", "decision_function"],
    "get_feature_names_out": ["get_feature_names", "feature_names_", "categories_"],
    "feature_importances_": ["feature_importances", "importances_", "coef_"],
    "cv_results_": ["cv_results", "results_", "scores_"],
    "best_params_": ["best_params", "best_estimator_", "best_score_"],
    "ravel": ["values", "tolist", "unstack"],
    # ---- scikit-learn: arguments and their values
    "handle_unknown": ["unknown", "on_unknown", "handle_missing"],
    "ignore": ["skip", "zero", "error"],
    "strategy": ["method", "how", "fill"],
    "most_frequent": ["mode", "most_common", "frequent"],
    "test_size": ["size", "test", "frac"],
    "stratify": ["stratified", "by", "balance"],
    "random_state": ["seed", "random_seed", "state"],
    "shuffle": ["random", "shuffled", "randomize"],
    "cv": ["folds", "n_splits", "kfold"],
    "scoring": ["metric", "score", "scorer"],
    "roc_auc": ["auc", "roc", "accuracy"],
    "average": ["avg", "mode", "method"],
    "macro": ["micro", "weighted", "mean"],
    "weighted": ["macro", "micro", "balanced"],
    "knn__n_neighbors": ["knn_n_neighbors", "n_neighbors", "knn.n_neighbors"],
    "mean_test_score": ["mean_score", "test_score", "mean_auc"],
    "n_estimators": ["n_trees", "trees", "estimators"],
    "n_clusters": ["k", "clusters", "n_groups"],
    "n_init": ["n_starts", "init", "n_iter"],
    # ---- matplotlib
    "subplots": ["subplot", "figure", "plot"],
    "plot": ["line", "draw", "show"],
    "set_title": ["title", "add_title", "suptitle"],
    "savefig": ["save", "show", "to_png"],
}


def candidates(t):
    """For each gap of a snippet: the wrong answers to try, without any spelling that the gap accepts."""
    out = []
    for p in (x for x in parts(t["code"]) if isinstance(x, dict)):
        assert p["a"][0] in WRONG, f"{t['id']}: no wrong answers listed for {p['a'][0]!r}"
        out.append([w for w in WRONG[p["a"][0]] if w not in p["a"]])
    return out


def choose(passes):
    """Pick three wrong answers per gap. passes(task, source) says whether a filled snippet passes the drill's checks."""
    picked, skipped, short = {}, [], []
    for t in T:
        picked[t["id"]] = []
        for i, cands in enumerate(candidates(t)):
            keep = []
            for w in cands:
                if len(keep) == 3:
                    break
                if passes(t["task"], filled(t, {i: w})):
                    skipped.append(f"{t['id']} gap {i + 1} ({parts_at(t, i)}): {w!r} also works")
                else:
                    keep.append(w)
            if len(keep) < 3:
                short.append(f"{t['id']} gap {i + 1} ({parts_at(t, i)}): only {keep} are wrong, of {cands}")
            picked[t["id"]].append(keep)
    assert not short, "too few wrong answers:\n  " + "\n  ".join(short)
    return picked, skipped


def parts_at(t, i):
    return [p for p in parts(t["code"]) if isinstance(p, dict)][i]["a"][0]


# The order in which new snippets are dealt: every round of five mixes the four questions.
DEAL = """
shares left-zero impute metrics group-agg
window onehot pipeline text-numbers rank
standard split having bands multiclass
anti clip cv crosstab running
tidy-text threshold melt profile regression-metrics
ordinal grid nested rolling log-target
dedupe importance extract chart kmeans
scale-map tfidf logbins robust
""".split()


def filled(t, pick=None):
    """The snippet with an answer in every gap. pick maps a gap's position to the answer to use there."""
    n = -1

    def sub(m):
        nonlocal n
        n += 1
        return (pick or {}).get(n, m.group(1).split("|")[0])
    return BLANK.sub(sub, t["code"])


def cases():
    """Every program the build has to run through the drill's checks: (label, drill id, source)."""
    out = []
    for t in T:
        out.append((t["id"], t["task"], filled(t)))
        for i, p in enumerate(x for x in parts(t["code"]) if isinstance(x, dict)):
            for alt in p["a"][1:]:
                out.append((f"{t['id']} with {alt}", t["task"], filled(t, {i: alt})))
    return out


def build(exercises, choices):
    """exercises: the built tasks by id. A snippet takes its question and its title from its drill.
    choices: three wrong answers for each gap, from choose()."""
    ids = [t["id"] for t in T]
    assert len(ids) == len(set(ids)), "duplicate fill-in id"
    deal = ["f-" + x for x in DEAL]
    assert sorted(deal) == sorted(ids), f"deal order: missing {set(ids) - set(deal)}, unknown {set(deal) - set(ids)}"
    drills = {e["id"] for e in exercises.values() if e.get("drill")}
    assert {t["task"] for t in T} == drills, f"drills without a fill-in: {drills - {t['task'] for t in T}}"
    text = " ".join(t["prompt"] + " " + t["note"] for t in T) + " ".join(g["title"] + " " + g["blurb"] for g in GROUPS)
    for bad, name in (("–", "en dash"), ("—", "em dash"), ("!", "exclamation mark"), ("$", "dollar sign")):
        assert bad not in text, f"{name} in a fill-in: {text[max(0, text.index(bad) - 50):text.index(bad) + 20]!r}"
    for word in ("simply", "just", "please note", "easily", "obviously"):
        assert not re.search(rf"\b{word}\b", text, re.I), f"filler word in a fill-in: {word}"
    cards = []
    for t in T:
        ex = exercises[t["task"]]
        assert t["prompt"].endswith(".") and t["note"].endswith("."), t["id"]
        assert "\t" not in t["code"] and not any(ln != ln.rstrip() for ln in t["code"].splitlines()), t["id"]
        wide = max(shown(t["code"]).splitlines(), key=len)
        assert len(wide) <= LIMIT, f"{t['id']}: a line is {len(wide)} wide on the card: {wide}"
        ps = parts(t["code"])
        gaps = [p for p in ps if isinstance(p, dict)]
        assert 4 <= len(gaps) <= 10, f"{t['id']}: {len(gaps)} gaps"
        for p, wrong in zip(gaps, choices[t["id"]]):
            p["w"] = WIDE
            p["o"] = wrong
        cards.append(dict(id=t["id"], group=ex["module"], deal=deal.index(t["id"]), prompt=t["prompt"], parts=ps, note=t["note"],
                          task=t["task"], title=ex["title"]))
    return dict(groups=GROUPS, cards=cards)
