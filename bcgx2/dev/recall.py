"""Code recall: the imports and arguments the four coding questions lean on, as fill-in cards.

A card is a short job, a few lines of code with one or more blanks, and one line on why it matters.
In the code, {{answer}} marks a blank and {{answer|other}} lists every spelling that is accepted.

Nothing here is taken on trust. The build runs each card with its answers filled in and checks the
result, runs every accepted alternative the same way, and confirms that the listed wrong answers fail.
"""
import re

GROUPS = [
    dict(id=1, title="Exploratory analysis", blurb="Convert, summarize, correlate, test, and chart, with exact numbers."),
    dict(id=2, title="Querying and retrieval", blurb="Read the files, join them, summarize, and save one exact table."),
    dict(id=3, title="Cleaning and preprocessing", blurb="Impute, encode, scale, and bin, with every number learned from train."),
    dict(id=4, title="Machine learning", blurb="Import, split, fit, predict, and score without a lookup."),
]

# ---- what each group's cards can assume: files on disk and tables in memory -------------------
COMMON = '''
import json
import numpy as np
import pandas as pd
'''

SETUP = {
    1: COMMON + '''
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import stats
df = pd.DataFrame({
    "channel": ["Direct", "Online", "Direct", "Online", "Corporate", "Online"],
    "room": ["Standard", "Suite", "Standard", "Deluxe", "Suite", "Standard"],
    "status": ["Completed", "Cancelled", "Completed", "Cancelled", "Completed", "Cancelled"],
    "rate": ["SGD 120.00", "SGD 1,240.50", "SGD 98.20", "SGD 310.00", "SGD 980.00", "SGD 101.30"],
    "nights": [1, 3, 2, 7, 4, 9],
    "month": ["2024-01", "2024-01", "2024-02", "2024-02", "2024-03", "2024-03"],
})
df["price"] = [120.0, 1240.5, 98.2, 310.0, 980.0, 101.3]
df["cancelled"] = (df["status"] == "Cancelled") * 100
corrs = pd.DataFrame({"feature": ["stars", "nights", "adults"], "r": [0.59, -0.74, 0.05]})
a = pd.Series([7.1, 6.8, 7.9, 8.2, 6.5, 7.7, 8.0])
b = pd.Series([6.2, 7.0, 6.9, 5.8, 6.4, 7.2, 6.0, 6.6, 6.1])
names = ["1 night", "2-3 nights", "4-7 nights", "8+ nights"]
''',
    2: COMMON + '''
with open("orders.csv", "w") as f:
    f.write("order_id,customer_id,order_date,amount,status\\n"
            "1,10,2023-03-01,20.0,shipped\\n2,10,2023-03-15,35.5,delivered\\n"
            "3,11,2023-04-02,12.0,cancelled\\n4,12,2023-04-20,50.0,shipped\\n5,99,2023-05-05,8.0,shipped\\n")
with open("prices.csv", "w") as f:
    f.write("sku;price\\nA1;3,50\\nB2;10,00\\n")
with open("stores.csv", "w") as f:
    f.write("store_id,city\\n00412,Lyon\\n00007,Turin\\n")
with open("events.jsonl", "w") as f:
    f.write('{"user": 1, "event": "view"}\\n{"user": 2, "event": "buy"}\\n')
with open("config.json", "w") as f:
    json.dump({"shop": "north", "orders": [{"id": 1, "total": 20.0}, {"id": 2, "total": 12.0}]}, f)
orders = pd.read_csv("orders.csv", parse_dates=["order_date"])
customers = pd.DataFrame({"customer_id": [10, 11, 12, 13], "name": ["Ana", "Ben", "Cy", "Di"]})
people = customers.rename(columns={"customer_id": "id"})
jan, feb, mar = orders.iloc[:2], orders.iloc[2:4], orders.iloc[4:]
counts = orders.groupby("customer_id").size().reset_index(name="n_orders")
joined = customers.merge(counts, on="customer_id", how="left")
raw = pd.Series(["2023-03-01", "not a date", "2023-04-15"])
''',
    3: COMMON + '''
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler
train = pd.DataFrame({
    "age": [22.0, 35.0, None, 51.0, 44.0, 29.0],
    "income": [1800.0, 3200.0, 2500.0, 9100.0, 4000.0, 2700.0],
    "city": ["Lyon", "Turin", "Lyon", np.nan, "Lyon", "Turin"],
    "size": ["S", "M", "L", "M", "S", "M"],
    "condition": ["poor", "good", "fair", "good", "poor", "fair"],
})
test = pd.DataFrame({
    "age": [None, 61.0, 19.0],
    "income": [2100.0, 15000.0, 900.0],
    "city": ["Oslo", "Lyon", np.nan],
    "size": ["M", "XL", "S"],
    "condition": ["fair", "good", "poor"],
})
cols = ["age", "income"]
''',
    4: COMMON + '''
from sklearn.compose import ColumnTransformer
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GridSearchCV, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
_X, _y = make_classification(n_samples=300, n_features=6, n_informative=4, weights=[0.75], random_state=0)
train = pd.DataFrame(_X, columns=[f"f{i}" for i in range(6)])
train["plan"] = np.where(train["f0"] > 0, "pro", "basic")
train["churn"] = _y
num_cols, cat_cols = [f"f{i}" for i in range(6)], ["plan"]
X, y = train.drop(columns=["churn"]), train["churn"]
X_tr, X_va, y_tr, y_va = train_test_split(X[num_cols], y, test_size=0.2, random_state=42, stratify=y)
model = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
p = model.predict_proba(X_va)[:, 1]
pred = (p >= 0.5).astype(int)
''',
}

CARDS = []
BLANK = re.compile(r"\{\{(.+?)\}\}")
WIDE = 12  # every blank is at least this many characters wide, so its size gives nothing away


def card(id, group, prompt, code, note, check, setup="", wrong=None, any_case=False, width=WIDE):
    """wrong maps a blank's position to answers that must NOT pass (they raise, or they fail the check)."""
    code = code.strip("\n")
    assert BLANK.search(code), id
    CARDS.append(dict(id=id, group=group, prompt=prompt, code=code, note=note, check=check, setup=setup.strip("\n"),
                      wrong=wrong or {}, any_case=any_case, width=width))


# ---- exploratory analysis -----------------------------------------------------------------------
card("num-convert", 1, "rate holds text such as SGD 1,240.50. Turn it into numbers.", '''
text = df["rate"].str.replace("SGD ", "").str.replace(",", "")
rates = text.{{astype}}(float)
''', "A number stored as text sorts and sums as text. Strip the prefix and the thousands commas first.",
     'rates.tolist() == df["price"].tolist()')

card("share-mean", 1, "The percentage of bookings that were cancelled.",
     'pct = (df["status"] == "Cancelled").{{mean}}() * 100',
     "The mean of a true-or-false column is the share of true rows. sum() would give the count.",
     "pct == 50.0", wrong={0: ["sum"]})

card("named-agg", 1, "One row per room type, with the number of bookings and the mean price.",
     'out = df.groupby("room")["price"].agg(n="{{size|count}}", m="{{mean}}")',
     "Named aggregation gives each statistic its own column name in one call.",
     'out.loc["Standard", "n"] == 3 and abs(out.loc["Suite", "m"] - 1110.25) < 1e-9')

card("describe", 1, "Count, mean, spread, and quartiles of price in one call.",
     's = df["price"].{{describe}}()',
     "describe gives count, mean, std, min, the three quartiles, and max. Its std is the sample one.",
     '"50%" in s.index and s["count"] == 6')

card("vc-normalize", 1, "The share of bookings from each channel, as fractions that add up to 1.",
     'shares = df["channel"].value_counts({{normalize}}=True)',
     "Multiply by 100 for percentages. Without normalize you get counts.",
     'abs(shares.sum() - 1) < 1e-9 and shares["Online"] == 0.5')

card("quantile", 1, "The first quartile of price.",
     'q1 = df["price"].{{quantile}}(0.25)',
     "The IQR fences are q1 - 1.5 * iqr and q3 + 1.5 * iqr, with iqr = q3 - q1.",
     'q1 == df["price"].describe()["25%"]')

card("corr", 1, "The Pearson correlation of price with nights.",
     'r = df["price"].{{corr}}(df["nights"])',
     "Series.corr is Pearson by default. method='spearman' ranks the values first.",
     'abs(r - np.corrcoef(df["price"], df["nights"])[0, 1]) < 1e-12')

card("sort-abs", 1, "Sort correlations by size, largest first, and keep their signs.",
     'out = corrs.sort_values("r", {{key}}=abs, ascending=False)',
     "key transforms the values only for sorting. The saved numbers keep their sign.",
     'out["feature"].tolist() == ["nights", "stars", "adults"]')

card("crosstab", 1, "For each channel, the share of each status, with every row adding up to 1.",
     't = pd.crosstab(df["channel"], df["status"], {{normalize}}="{{index}}")',
     'normalize="columns" makes each column add up to 1 instead, and normalize=True the whole table.',
     "np.allclose(t.sum(axis=1), 1)", wrong={1: ["columns"]})

card("pivot", 1, "One row per month, one column per channel, holding the mean of cancelled.", '''
t = df.pivot_table(index="month", {{columns}}="channel",
                   values="cancelled", aggfunc="mean")
''', "pivot_table aggregates while it reshapes. reset_index() then makes month a column again.",
     "t.shape == (3, 3)")

card("cut-labels", 1, "Put nights into the four bands of names, with right edges included.",
     'bands = pd.cut(df["nights"], bins=[0, 1, 3, 7, 99], {{labels}}=names)',
     "By default the right edge is in the band, so 3 falls in (1, 3]. right=False flips that.",
     'bands.astype(str).tolist() == ["1 night", "2-3 nights", "2-3 nights", "4-7 nights", "4-7 nights", "8+ nights"]')

card("ttest", 1, "Welch's t-test of a against b, without assuming equal variances.",
     'res = stats.ttest_ind(a, b, {{equal_var}}=False)',
     "res.statistic is positive when the first sample has the larger mean. res.pvalue is two-sided.",
     "abs(res.statistic - (a.mean() - b.mean()) / np.sqrt(a.var() / len(a) + b.var() / len(b))) < 1e-9")

card("subplots", 1, "Start a figure with one set of axes, 7 by 4 inches.",
     'fig, ax = plt.{{subplots}}(figsize=(7, 4))',
     "Draw on ax with ax.bar, ax.plot, or ax.hist, then label it with ax.set_title.",
     'hasattr(ax, "bar") and tuple(fig.get_size_inches()) == (7.0, 4.0)')

card("savefig", 1, "Save the chart as a PNG file in the task folder.",
     'fig.{{savefig}}("chart.png")',
     "The file name sets the format. In a test, plt.show() saves nothing, so save before the script ends.",
     'os.path.getsize("chart.png") > 1000', setup='''
import os
fig, ax = plt.subplots()
ax.bar(["a", "b"], [3, 1])
''')

# ---- data collection ----------------------------------------------------------------------------
card("read-dates", 2, "Read orders.csv so that order_date holds real dates, not text.",
     'orders = pd.read_csv("orders.csv", {{parse_dates}}=["order_date"])',
     "Without it the column stays text, and comparing dates compares strings.",
     'str(orders["order_date"].dtype).startswith("datetime64")')

card("read-sep", 2, "prices.csv puts semicolons between its columns.",
     'prices = pd.read_csv("prices.csv", {{sep|delimiter}}=";")',
     'sep="\\t" reads tab-separated files, and decimal="," reads 3,50 as a number.',
     'list(prices.columns) == ["sku", "price"]')

card("read-dtype", 2, "Keep the leading zeros of store_id, such as 00412.",
     'stores = pd.read_csv("stores.csv", {{dtype|converters}}={"store_id": str})',
     "pandas reads 00412 as the number 412 unless you say that the column is text.",
     'stores["store_id"].tolist() == ["00412", "00007"]')

card("read-jsonl", 2, "Each line of events.jsonl is one JSON record.",
     'events = pd.read_json("events.jsonl", {{lines}}=True)',
     "Without lines=True, pandas expects one JSON document and stops with a trailing data error.",
     "events.shape == (2, 2)")

card("json-load", 2, "Read a JSON file into Python dictionaries and lists.", '''
with open("config.json") as f:
    data = json.{{load}}(f)
''', "json.load reads from an open file. json.loads reads from a string.",
     'data["shop"] == "north"', wrong={0: ["loads"]})

card("merge-left", 2, "Add the customer name to every order. Keep the orders that have no matching customer.",
     'out = orders.merge(customers, on="customer_id", how="{{left}}")',
     'The default is how="inner", which drops unmatched rows without a word.',
     'len(out) == len(orders) and out["name"].isna().sum() == 1', wrong={0: ["inner", "outer", "right"]})

card("merge-keys", 2, "The key is called customer_id in orders and id in people.", '''
out = orders.merge(
    people, {{left_on}}="customer_id", {{right_on}}="id", how="left")
''', "Both key columns stay in the result. Drop the one you don't need.",
     'len(out) == 5 and "name" in out.columns')

card("merge-indicator", 2, "Find the customers who have no orders at all.", '''
m = customers.merge(
    orders, on="customer_id", how="left", {{indicator}}=True)
no_orders = m[m["_merge"] == "left_only"]
''', "indicator=True adds a _merge column that says left_only, right_only, or both.",
     'no_orders["customer_id"].tolist() == [13]')

card("concat", 2, "Stack three monthly tables into one, with a clean index from 0.",
     "all_orders = pd.concat([jan, feb, mar], {{ignore_index}}=True)",
     "concat takes a list of tables. DataFrame.append was removed in pandas 2.",
     "all_orders.index.tolist() == [0, 1, 2, 3, 4]")

card("groupby-agg", 2, "One row per customer, with the number of orders and the total amount. Keep customer_id as a normal column.", '''
by = orders.groupby("customer_id", {{as_index}}=False)
per_customer = by.{{agg|aggregate}}(
    n_orders=("order_id", "count"),
    total=("amount", "sum"),
)
''', "Each new column is written as name=(source column, function).",
     'list(per_customer.columns) == ["customer_id", "n_orders", "total"]')

card("reset-index", 2, "Count the orders of each customer, as a table with a column called n_orders.", '''
counts = (orders.groupby("customer_id").size()
          .{{reset_index}}({{name}}="n_orders"))
''', "size counts rows. reset_index moves the group key back into a column, and name labels the counts.",
     'list(counts.columns) == ["customer_id", "n_orders"]')

card("fillna-astype", 2, "After a left join, n_orders has gaps and has turned into floats. Make the gaps 0 and the column whole numbers.",
     'joined["n_orders"] = joined["n_orders"].{{fillna}}(0).{{astype}}(int)',
     "One NaN turns an integer column into floats, so 3 would be saved as 3.0.",
     'joined["n_orders"].tolist() == [2, 1, 1, 0] and joined["n_orders"].dtype.kind == "i"')

card("sort-desc", 2, "Sort the orders by amount, largest first.",
     'top = orders.sort_values("amount", {{ascending}}=False)',
     'To break ties, pass lists: sort_values(["amount", "order_id"], ascending=[False, True]).',
     'top["amount"].tolist() == sorted(orders["amount"], reverse=True)')

card("to-csv", 2, "Save the table without the extra index column.",
     'orders.to_csv("result.csv", {{index}}=False)',
     "The default writes the index as an unnamed first column, and an exact-match check then fails.",
     'pd.read_csv("result.csv").columns[0] == "order_id"')

card("to-datetime", 2, "Convert text to dates. A bad value should become missing, not raise an error.",
     'dates = pd.to_datetime(raw, {{errors}}="coerce")',
     "The same argument works in pd.to_numeric.",
     "dates.isna().sum() == 1")

card("strftime", 2, "Label each order with its month, written like 2023-03.",
     'orders["month"] = orders["order_date"].dt.{{strftime}}("{{%Y-%m}}")',
     "%Y is the 4-digit year, %m the month, and %d the day.",
     'orders["month"].tolist()[:3] == ["2023-03", "2023-03", "2023-04"]', wrong={1: ["%y-%m", "%Y-%M"]})

card("drop-duplicates", 2, "Keep only the latest order of each customer.", '''
latest = (orders.sort_values("order_date")
          .drop_duplicates("customer_id", {{keep}}="last"))
''', "The default keeps the first row of each group, so sort before you drop.",
     'len(latest) == 4 and latest.set_index("customer_id").loc[10, "order_id"] == 2')

card("rename", 2, "Rename the column amount to amount_eur.",
     'orders = orders.rename({{columns}}={"amount": "amount_eur"})',
     "rename returns a new table. Assign it, or nothing changes.",
     '"amount_eur" in orders.columns and "amount" not in orders.columns', wrong={0: ["index"]})

# ---- data processing ----------------------------------------------------------------------------
card("impute-train", 3, "Fill the missing ages in test with a median. Which table does the median come from?",
     'test["age"] = test["age"].fillna({{train}}["age"].median())',
     "Every statistic comes from train and is then applied to test. Taking it from test is leakage.",
     'test["age"].iloc[0] == 35.0', wrong={0: ["test"]})

card("import-impute", 3, "Import the imputer.",
     "from sklearn.{{impute}} import SimpleImputer",
     "Imputers have a module of their own. They are not in sklearn.preprocessing.",
     'SimpleImputer.__name__ == "SimpleImputer"', wrong={0: ["preprocessing", "imputer"]})

card("imputer-strategy", 3, "Fill the gaps in a text column with its most common value.", '''
imp = SimpleImputer({{strategy}}="{{most_frequent}}")
train[["city"]] = imp.fit_transform(train[["city"]])
''', "The other strategies are mean, median, and constant. The default is mean.",
     'train["city"].tolist()[3] == "Lyon"', wrong={1: ["mode", "most_common"]})

card("import-preprocessing", 3, "Import the scaler and the one-hot encoder.",
     "from sklearn.{{preprocessing}} import StandardScaler, OneHotEncoder",
     "Scalers and encoders live together in sklearn.preprocessing.",
     'StandardScaler.__name__ == "StandardScaler"', wrong={0: ["preprocess", "processing"]})

card("fit-transform", 3, "Learn the scaling from train, then apply the same scaling to test.", '''
sc = StandardScaler()
train[cols] = sc.{{fit_transform}}(train[cols])
test[cols] = sc.{{transform}}(test[cols])
''', "fit_transform on test would rescale it with its own mean and spread. That is leakage.",
     'abs(train["income"].mean()) < 1e-9 and abs(test["income"].mean()) > 0.01', wrong={1: ["fit_transform"]})

card("onehot-unknown", 3, "The size XL appears only in test. Encoding it must not raise an error.", '''
enc = OneHotEncoder({{handle_unknown}}="ignore")
enc.fit(train[["size"]])
coded = enc.transform(test[["size"]])
''', "The unseen value becomes a row of zeros. The result is a sparse matrix, and .toarray() shows it.",
     "coded.shape == (3, 3) and coded.toarray()[1].sum() == 0")

card("feature-names", 3, "Get the names of the columns that the encoder made.",
     "names = enc.{{get_feature_names_out}}()",
     "Use them as the column names when you put the encoded values back into a table.",
     'list(names) == ["size_L", "size_M", "size_S"]',
     setup='enc = OneHotEncoder(handle_unknown="ignore").fit(train[["size"]])')

card("dummies-reindex", 3, "One-hot encode test with get_dummies so that it has exactly the training columns.", '''
tr = pd.get_dummies(train, columns=["size"])
te = pd.get_dummies(test, columns=["size"]).{{reindex}}(
    columns=tr.columns, {{fill_value}}=0)
''', "get_dummies only sees the values in the table you give it, so train and test can come out with different columns.",
     'list(te.columns) == list(tr.columns) and te["size_L"].tolist() == [0, 0, 0]')

card("ordinal-categories", 3, "Encode poor, fair, good as 0, 1, 2, in that order.", '''
enc = OrdinalEncoder({{categories}}=[["poor", "fair", "good"]])
codes = enc.fit_transform(train[["condition"]])
''', "Without it the order is alphabetical: fair, good, poor.",
     "codes.ravel().tolist() == [0.0, 2.0, 1.0, 2.0, 0.0, 1.0]")

card("cut", 3, "Cut age into fixed bands: under 30, 30 to 49, and 50 or more.", '''
train["band"] = pd.cut(
    train["age"],
    {{bins}}=[0, 30, 50, np.inf],
    {{labels}}=["young", "mid", "senior"],
    right=False,
)
''', "right=False makes each band include its left edge: [0, 30), [30, 50), [50, inf).",
     'train["band"].dropna().tolist() == ["young", "mid", "senior", "mid", "young"] and train["band"].isna().sum() == 1')

card("qcut", 3, "Split income into 3 groups with the same number of rows in each.", '''
train["tier"] = pd.{{qcut}}(
    train["income"], 3, labels=["low", "mid", "high"])
''', "cut uses edges of equal width. qcut uses quantiles, so the groups are equal in size.",
     'train["tier"].value_counts().tolist() == [2, 2, 2]', wrong={0: ["cut"]})

card("clip-quantile", 3, "Cap the incomes in test at the 5th and 95th percentiles of train.", '''
lo, hi = train["income"].{{quantile}}([0.05, 0.95])
test["income"] = test["income"].{{clip}}(lo, hi)
''', "The limits come from train, and the same limits are used on test.",
     'test["income"].max() == hi and test["income"].min() == lo and 1800 < lo < hi < 9100')

card("log1p", 3, "Shrink a long right tail with a log that is safe at zero.",
     'train["income_log"] = np.{{log1p}}(train["income"])',
     "log1p(x) is log(1 + x), so 0 stays 0. np.expm1 turns a prediction back.",
     'abs(train["income_log"].iloc[0] - np.log(1801.0)) < 1e-9', wrong={0: ["log", "log10"]})

card("map", 3, "Turn S, M, L into 1, 2, 3 with a dictionary. Any other value becomes missing.",
     'test["size_num"] = test["size"].{{map}}({"S": 1, "M": 2, "L": 3})',
     "map returns NaN for a value that is not in the dictionary. replace leaves it as it was.",
     'test["size_num"].isna().tolist() == [False, True, False]', wrong={0: ["replace"]})

card("mode", 3, "Get the most common city in train, as a single value.",
     'top_city = train["city"].{{mode}}()[0]',
     "mode returns a Series, because there can be a tie. [0] takes the first.",
     'top_city == "Lyon"')

# ---- model development --------------------------------------------------------------------------
card("import-split", 4, "Import the function that splits rows into a training part and a validation part.",
     "from sklearn.{{model_selection}} import train_test_split",
     "cross_val_score, StratifiedKFold, and GridSearchCV are in the same module.",
     "callable(train_test_split)", wrong={0: ["model", "selection", "cross_validation"]})

card("import-linear", 4, "Import logistic regression.",
     "from sklearn.{{linear_model}} import LogisticRegression",
     "LinearRegression, Ridge, and Lasso are in the same module.",
     'LogisticRegression.__name__ == "LogisticRegression"', wrong={0: ["linear", "linear_models"]})

card("import-ensemble", 4, "Import the random forest.",
     "from sklearn.{{ensemble}} import RandomForestClassifier",
     "The boosting models are there too: GradientBoostingClassifier and HistGradientBoostingClassifier.",
     'RandomForestClassifier.__name__ == "RandomForestClassifier"', wrong={0: ["tree", "ensembles"]})

card("import-metrics", 4, "Import two scoring functions.",
     "from sklearn.{{metrics}} import f1_score, roc_auc_score",
     "Both take the truth first, then the prediction: f1_score(y_va, pred).",
     "callable(f1_score) and callable(roc_auc_score)", wrong={0: ["metric", "model_selection"]})

card("import-pipeline", 4, "Import the helper that chains steps into one model.",
     "from sklearn.{{pipeline}} import make_pipeline",
     "make_pipeline names each step after its class, in lowercase: randomforestclassifier.",
     "callable(make_pipeline)", wrong={0: ["pipelines", "compose"]})

card("import-compose", 4, "Import the class that sends different columns to different steps.",
     "from sklearn.{{compose}} import ColumnTransformer",
     "It is in sklearn.compose, not in sklearn.pipeline or sklearn.preprocessing.",
     'ColumnTransformer.__name__ == "ColumnTransformer"', wrong={0: ["pipeline", "preprocessing"]})

card("xy-drop", 4, "Split the table into the features X and the target y.", '''
X = train.{{drop}}({{columns}}=["churn"])
y = train["churn"]
''', "drop returns a new table and leaves train as it was.",
     '"churn" not in X.columns and X.shape[1] == train.shape[1] - 1')

card("split", 4, "Hold out 20% for validation, and keep the class shares the same in both parts.", '''
X_tr, X_va, y_tr, y_va = train_test_split(
    X, y, {{test_size}}=0.2, random_state=42, {{stratify}}=y)
''', "The four results come in this order: X train, X validation, y train, y validation.",
     "len(X_va) == 60 and abs(y_va.mean() - y.mean()) < 0.01")

card("max-iter", 4, "Logistic regression stops with a convergence warning. Give the solver more steps.",
     "model = LogisticRegression({{max_iter}}=1000)",
     "Scaling the features first is the other fix, and often the better one.",
     "model.max_iter == 1000")

card("forest-args", 4, "Build a forest of 300 trees that uses every CPU core.", '''
model = RandomForestClassifier(
    {{n_estimators}}=300, random_state=42, {{n_jobs}}=-1)
''', "random_state makes the result the same on every run.",
     "model.n_estimators == 300 and model.n_jobs == -1")

card("class-weight", 4, "Positives are rare. Make each one count for more during training.",
     'model = LogisticRegression(max_iter=1000, {{class_weight}}="{{balanced}}")',
     "It usually raises recall and lowers precision. RandomForestClassifier takes the same argument.",
     'model.fit(X_tr, y_tr).class_weight == "balanced"', wrong={1: ["balance", "auto"]})

card("predict-proba", 4, "Get the probability of the positive class for each validation row.",
     "p = model.{{predict_proba}}(X_va)[:, {{1|-1}}]",
     "predict_proba returns one column per class. Column 1 is the positive class.",
     "p.shape == (len(X_va),) and np.allclose(p, 1 - model.predict_proba(X_va)[:, 0])", wrong={0: ["predict"], 1: ["0"]})

card("threshold", 4, "Turn the probabilities p into 0 and 1 labels, with a threshold of 0.7.",
     "pred = (p >= 0.7).{{astype}}(int)",
     "A higher threshold trades recall for precision.",
     'pred.dtype.kind == "i" and set(np.unique(pred)) <= {0, 1}')

card("auc-scores", 4, "p holds probabilities and pred holds 0 and 1 labels. Which one does ROC AUC need?",
     "auc = roc_auc_score(y_va, {{p}})",
     "AUC ranks the rows, so it needs scores. With labels it still runs, with no warning, and usually gives a lower number.",
     "auc == roc_auc_score(y_va, model.predict_proba(X_va)[:, 1])", wrong={0: ["pred"]})

card("metric-order", 4, "y_va is the truth and pred is the prediction. Put them in the right order.",
     "precision = precision_score({{y_va}}, {{pred}})",
     "Swap them and precision turns into recall, with no error.",
     "precision == precision_score(y_true=y_va, y_pred=pred) and precision != recall_score(y_true=y_va, y_pred=pred)",
     wrong={0: ["pred"], 1: ["y_va"]})

card("cross-val", 4, "Score the model with 5-fold cross-validation on F1.", '''
scores = cross_val_score(
    model, X_tr, y_tr, {{cv}}=5, {{scoring}}="f1")
''', "Report scores.mean(). Other scoring names: accuracy, precision, recall, roc_auc, r2.",
     "len(scores) == 5")

card("scoring-neg", 4, "The scoring name for mean absolute error is missing its first part.", '''
scores = cross_val_score(
    Ridge(), X_tr, y_tr, cv=5,
    scoring="{{neg}}_mean_absolute_error")
''', "scikit-learn always maximizes a score, so errors are negated. Flip the sign to report them.",
     "len(scores) == 5 and (scores < 0).all()")

card("column-transformer", 4, "Scale the numeric columns and one-hot encode the text column, in one object.", '''
pre = {{ColumnTransformer}}([
    ("num", StandardScaler(), num_cols),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
])
''', 'Each entry is (name, step, columns). Columns you leave out are dropped unless you pass remainder="passthrough".',
     "pre.fit_transform(X).shape == (len(X), 8)")

card("make-pipeline", 4, "Chain the preprocessing and the model, so that cross-validation refits both inside each fold.", '''
clf = {{make_pipeline}}(
    pre, RandomForestClassifier(n_estimators=50, random_state=42))
''', "A pipeline is the simplest protection against leakage.",
     "clf.fit(X, y).score(X, y) > 0.9",
     setup='pre = ColumnTransformer([("num", StandardScaler(), num_cols), ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols)])',
     wrong={0: ["Pipeline"]})

card("grid-search", 4, "Tune the depth of the forest inside the pipeline clf. Name the argument, and join the step to its parameter.", '''
grid = GridSearchCV(clf, {{param_grid}}={
    "randomforestclassifier{{__}}max_depth": [3, None],
}, cv=3, scoring="f1")
''', "The key is the step name, two underscores, then the parameter name.",
     'grid.fit(X, y).best_params_.keys() == {"randomforestclassifier__max_depth"}',
     setup="clf = make_pipeline(StandardScaler(), RandomForestClassifier(n_estimators=30, random_state=42))\nX = X[num_cols]",
     wrong={1: ["_", "."]})

card("best-params", 4, "After the search: read the winning settings, and take the model refit with them.", '''
print(grid.{{best_params_}})
best = grid.{{best_estimator_}}
''', "Fitted attributes end with an underscore. best_estimator_ is already refit on all the rows you passed.",
     'hasattr(best, "predict")',
     setup='grid = GridSearchCV(LogisticRegression(max_iter=1000), {"C": [0.1, 1]}, cv=3).fit(X_tr, y_tr)',
     wrong={0: ["best_params"], 1: ["best_estimator", "best_model_"]})

card("confusion-order", 4, "Unpack the four cells of a binary confusion matrix, in the order scikit-learn returns them.",
     "{{tn}}, {{fp}}, {{fn}}, {{tp}} = confusion_matrix(y_va, pred).ravel()",
     "Rows are the truth and columns the prediction, with 0 first. So it reads tn, fp, fn, tp.",
     "tp == ((pred == 1) & (y_va == 1)).sum() and fp == ((pred == 1) & (y_va == 0)).sum() and tn + fp + fn + tp == len(y_va)",
     any_case=True, width=4)

# ---- the rest of each skill: patterns a fresh question set can ask for -------------------------------
card("isna-sum", 1, "Count the missing values in each column of t.",
     "missing = t.{{isna|isnull}}().sum()",
     "isna() marks every missing cell, and sum() counts the marks per column. mean() * 100 gives the percentage.",
     'missing["gap"] == 2 and missing["room"] == 0',
     setup='t = df.assign(gap=[1, None, 3, None, 5, 6])', wrong={0: ["notna", "count"]})

card("rolling", 1, "The mean of price over each row and the two rows before it.",
     'avg = df["price"].{{rolling}}(3).mean()',
     "The window follows the row order, so sort by date first. The first two rows have no full window and stay empty.",
     'avg.isna().sum() == 2 and round(avg.iloc[-1], 2) == round(df["price"].iloc[-3:].mean(), 2)',
     wrong={0: ["expanding"]})

card("melt", 2, "wide has one column per month. Turn those columns into rows.", """
long = wide.{{melt}}(
    {{id_vars}}="dept", var_name="month", value_name="target")
""", "id_vars stay as columns. Every other column becomes one row per cell, with its name in month and its value in target.",
     'long.shape == (4, 3) and list(long.columns) == ["dept", "month", "target"]',
     setup='wide = pd.DataFrame({"dept": ["A", "B"], "2025-01": [10, 20], "2025-02": [30, 40]})')

card("json-normalize", 2, "recs is a list of nested records. Flatten it, so that location.city becomes a column.",
     "flat = pd.{{json_normalize}}(recs)",
     "A nested object turns into columns named parent.child. pd.DataFrame(recs) would leave a column of dictionaries.",
     'list(flat.columns) == ["id", "location.city"]',
     setup='recs = [{"id": 1, "location": {"city": "Lyon"}}, {"id": 2, "location": {"city": "Turin"}}]',
     wrong={0: ["DataFrame"]})

card("read-sql", 2, "The data sits in a SQLite database instead of CSV files. Run a query into a DataFrame.", """
big = pd.{{read_sql_query|read_sql}}(
    "SELECT * FROM orders WHERE amount > 15", con)
""", 'For a file, the connection is sqlite3.connect("shop.db"). The module is part of Python, so there is nothing to install.',
     "len(big) == 3",
     setup='import sqlite3\ncon = sqlite3.connect(":memory:")\norders.assign(order_date=orders["order_date"].astype(str)).to_sql("orders", con, index=False)')

card("str-extract", 3, "w holds text such as 2.5 kg. Pull the number out of each value.",
     'num = w.str.{{extract}}(r"([\\d.]+)")[0].astype(float)',
     "extract returns one column per pair of brackets in the pattern. A value with no match becomes missing.",
     "num.tolist()[:2] == [2.5, 750.0] and num.isna().sum() == 1",
     setup='w = pd.Series(["2.5 kg", "750 g", "unknown"])', wrong={0: ["findall", "contains"]})

card("robust-scaler", 3, "Scale income by the median and the interquartile range of train.", """
from sklearn.preprocessing import {{RobustScaler}}
sc = RobustScaler().fit(train[["income"]])
z = sc.{{transform}}(test[["income"]])
""", "A few huge values barely move the median and the quartiles, so this scaler suits skewed columns.",
     'round(float(z[0, 0]), 4) == round((2100 - train["income"].median()) / (train["income"].quantile(.75) - train["income"].quantile(.25)), 4)',
     wrong={1: ["fit_transform"]})

card("f1-macro", 4, "Three classes: average the F1 of each class with equal weight.",
     'score = f1_score(y3, p3, {{average}}="{{macro}}")',
     "With more than two classes, f1_score needs average. weighted weighs each class by its size, and micro equals accuracy.",
     "round(score, 3) == 0.656",
     setup="y3 = [0, 0, 0, 1, 1, 2]\np3 = [0, 0, 1, 1, 2, 2]", wrong={1: ["micro", "weighted", "binary"]})

card("rmse", 4, "Root mean squared error, written so that it runs on every scikit-learn version.",
     "rmse = np.{{sqrt}}({{mean_squared_error}}(yt, yp))",
     "squared=False is gone from recent versions and root_mean_squared_error is missing from old ones. The square root by hand always works.",
     "round(float(rmse), 4) == 1.8257",
     setup="from sklearn.metrics import mean_absolute_error, mean_squared_error\nyt = np.array([3.0, 5.0, 8.0])\nyp = np.array([2.0, 5.0, 11.0])",
     wrong={1: ["mean_absolute_error"]})

card("kmeans", 4, "Put the points into three clusters, with ten starts and a fixed seed.", """
km = KMeans({{n_clusters}}=3, {{n_init}}=10, random_state=0)
labels = km.{{fit_predict}}(pts)
""", "Scale the columns first when they have different units. The labels 0, 1, and 2 are arbitrary names, not an order.",
     "len(set(labels)) == 3 and labels[0] == labels[1] and labels[2] == labels[3]",
     setup="from sklearn.cluster import KMeans\npts = np.array([[0, 0], [0, 1], [5, 5], [5, 6], [10, 0], [10, 1]], dtype=float)",
     wrong={2: ["fit", "predict"]})

card("importances", 4, "After fitting a forest: read how much each feature column helped.",
     "imp = pd.Series(forest.{{feature_importances_}}, index=num_cols)",
     "One number per fitted column, in the same order, adding up to 1. Sort with sort_values(ascending=False).",
     "abs(imp.sum() - 1) < 1e-9 and len(imp) == 6",
     setup="forest = RandomForestClassifier(n_estimators=30, random_state=0).fit(X[num_cols], y)",
     wrong={0: ["feature_importances", "coef_"]})

card("tfidf", 4, "Turn a column of text into word weights, then classify.", """
clf = make_pipeline({{TfidfVectorizer}}(), LogisticRegression())
clf.fit(texts, labels)
""", "The vectorizer takes one column of text, a Series. It comes from sklearn.feature_extraction.text.",
     'clf.predict(pd.Series(["late parcel"]))[0] == "delivery"',
     setup='from sklearn.feature_extraction.text import TfidfVectorizer\ntexts = pd.Series(["refund my card", "parcel is late", "card charged twice", "parcel not delivered"])\nlabels = ["billing", "delivery", "billing", "delivery"]',
     wrong={0: ["StandardScaler"]})

# The order in which new cards are dealt: every round mixes the four questions. The analysis cards are new, so they go first.
DEAL = """
num-convert share-mean named-agg savefig subplots pivot corr sort-abs quantile vc-normalize crosstab cut-labels ttest describe
import-split merge-left import-preprocessing to-csv predict-proba import-ensemble fit-transform read-dates import-metrics split
import-impute groupby-agg import-linear onehot-unknown fillna-astype auc-scores impute-train forest-args cross-val reset-index
import-pipeline read-sep imputer-strategy xy-drop merge-keys import-compose dummies-reindex sort-desc column-transformer rename
make-pipeline concat ordinal-categories max-iter read-jsonl threshold cut drop-duplicates grid-search json-load
class-weight clip-quantile to-datetime metric-order map read-dtype mode best-params strftime qcut
scoring-neg merge-indicator feature-names confusion-order log1p
f1-macro isna-sum str-extract melt rmse json-normalize rolling importances robust-scaler kmeans read-sql tfidf
""".split()


def parts(code):
    """Split code into literal text and blanks."""
    out, at = [], 0
    for m in BLANK.finditer(code):
        if m.start() > at:
            out.append(code[at:m.start()])
        out.append(dict(a=m.group(1).split("|")))
        at = m.end()
    if at < len(code):
        out.append(code[at:])
    return out


def filled(c, pick=None):
    """The card's code with an answer in every blank. pick maps a blank's position to the answer to use there."""
    n = -1

    def sub(m):
        nonlocal n
        n += 1
        return (pick or {}).get(n, m.group(1).split("|")[0])
    return BLANK.sub(sub, c["code"])


def script(c, pick=None):
    """A complete program for one card: the group's setup, the card's own setup, its code, and its check."""
    return "\n".join([SETUP[c["group"]], c["setup"], filled(c, pick), f"assert ({c['check']}), 'the check failed'", ""])


def cases():
    """Every program the build has to run: (label, source, should it pass)."""
    out = []
    for c in CARDS:
        out.append((c["id"], script(c), True))
        for i, p in enumerate(x for x in parts(c["code"]) if isinstance(x, dict)):
            for alt in p["a"][1:]:
                out.append((f"{c['id']} with {alt}", script(c, {i: alt}), True))
            for bad in c["wrong"].get(i, []):
                out.append((f"{c['id']} with {bad}", script(c, {i: bad}), False))
    return out


def build():
    ids = [c["id"] for c in CARDS]
    assert len(ids) == len(set(ids)), "duplicate card id"
    assert sorted(DEAL) == sorted(ids), f"deal order: missing {set(ids) - set(DEAL)}, unknown {set(DEAL) - set(ids)}"
    assert "recall" not in ids
    text = " ".join(c["prompt"] + " " + c["note"] for c in CARDS) + " ".join(g["title"] + " " + g["blurb"] for g in GROUPS)
    for bad, name in (("–", "en dash"), ("—", "em dash"), ("!", "exclamation mark"), ("$", "dollar sign")):
        assert bad not in text, f"{name} in a card: {text[max(0, text.index(bad) - 50):text.index(bad) + 20]!r}"
    for word in ("simply", "just", "please note", "easily", "obviously"):
        assert not re.search(rf"\b{word}\b", text, re.I), f"filler word in a card: {word}"
    cards = []
    for c in CARDS:
        assert c["prompt"].endswith((".", "?")) and c["note"].endswith("."), c["id"]
        # on the page a gap is as wide as its longest accepted answer plus one character, and never narrower than width
        shown = BLANK.sub(lambda m: "_" * max(c["width"], max(map(len, m.group(1).split("|"))) + 1), c["code"])
        assert max(len(ln) for ln in shown.splitlines()) <= 74, f"{c['id']}: a line is too wide for the card"
        assert "\t" not in c["code"] and not any(ln != ln.rstrip() for ln in c["code"].splitlines()), c["id"]
        ps = parts(c["code"])
        blanks = [p for p in ps if isinstance(p, dict)]
        assert 1 <= len(blanks) <= 4, c["id"]
        for i in c["wrong"]:
            assert 0 <= i < len(blanks), c["id"]
        for p in blanks:
            if c["any_case"]:
                p["ci"] = 1
            if c["width"] != WIDE:
                p["w"] = c["width"]
        cards.append(dict(id=c["id"], group=c["group"], deal=DEAL.index(c["id"]), prompt=c["prompt"], parts=ps, note=c["note"]))
    return dict(groups=GROUPS, cards=cards)


if __name__ == "__main__":
    import json
    import sys
    if "--cases" in sys.argv:   # for a test in the browser's Python: every program, and whether it should pass
        json.dump([dict(label=label, source=src, ok=ok) for label, src, ok in cases()], sys.stdout)
    else:
        data = build()
        print(len(data["cards"]), "cards,", sum(1 for c in data["cards"] for p in c["parts"] if isinstance(p, dict)), "blanks,", len(cases()), "programs to run")
