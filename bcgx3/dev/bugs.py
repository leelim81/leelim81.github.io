"""Code-reading drills. The code shown on the site is the code that runs here: each drill executes its
buggy and its fixed version on a small fixture, and a check confirms that the bug is real and the fix works."""
import textwrap
import warnings

import numpy as np
import pandas as pd


def D(s):
    return textwrap.dedent(s).strip("\n")


BUGS = []


def bug(**kw):
    kw["code"], kw["fixed"], kw["setup"] = D(kw["code"]), D(kw["fixed"]), D(kw["setup"])
    BUGS.append(kw)


bug(
    id="b-month", title="Spend per customer per month",
    context="`tx` has one row per order line: order_id, customer_id, date, amount. The function should return each customer's total spend in each calendar month.",
    setup="""
        tx = pd.DataFrame({
            "order_id": [1, 2, 3, 4],
            "customer_id": ["a", "a", "a", "a"],
            "date": ["2025-01-10", "2025-01-20", "2026-01-05", "2026-02-01"],
            "amount": [100.0, 50.0, 70.0, 30.0],
        })
    """,
    code="""
        def monthly_spend(tx):
            tx = tx.drop_duplicates()
            tx["date"] = pd.to_datetime(tx["date"])
            tx = tx[tx["amount"] > 0]
            tx["month"] = tx["date"].dt.month
            out = tx.groupby(["customer_id", "month"])["amount"].mean()
            return out.reset_index()

        result = monthly_spend(tx)
    """,
    fixed="""
        def monthly_spend(tx):
            tx = tx.drop_duplicates().copy()
            tx["date"] = pd.to_datetime(tx["date"])
            tx = tx[tx["amount"] > 0].copy()
            tx["month"] = tx["date"].dt.to_period("M")
            out = tx.groupby(["customer_id", "month"])["amount"].sum()
            return out.reset_index()

        result = monthly_spend(tx)
    """,
    bugs=[
        dict(has='dt.month', what="`.dt.month` is the month number, so January 2025 and January 2026 land in the same group.",
             fix='Use `tx["date"].dt.to_period("M")`, which keeps the year.'),
        dict(has='.mean()', what="The task asks for total spend. `.mean()` returns the average order line.", fix="Use `.sum()`."),
    ],
    also=["`drop_duplicates()` with no columns only removes rows that match on every column. Ask whether a repeated order_id is a duplicate.",
          "The function writes to a slice of the caller's frame. Add `.copy()`.",
          "Ask what a negative amount means before dropping it. It may be a refund that belongs in the total."],
    check=lambda b, f: (len(b["result"]) == 2 and len(f["result"]) == 3 and f["result"]["amount"].tolist() == [150.0, 70.0, 30.0]),
)

bug(
    id="b-leak", title="A churn model that scores too well",
    context="`df` has one row per customer: tenure, monthly_fee, complaints, cancel_reason_code (filled in when a customer cancels, otherwise 0), and churned. The code should train a model and report how well it predicts churn for new customers.",
    setup="""
        rng = np.random.default_rng(0)
        k = 600
        churned = (rng.random(k) < 0.2).astype(int)
        df = pd.DataFrame({
            "tenure": rng.integers(1, 60, k),
            "monthly_fee": rng.normal(50, 10, k),
            "complaints": rng.poisson(1, k) + churned,
            "cancel_reason_code": churned * rng.integers(1, 5, k),
            "churned": churned,
        })
        from sklearn.model_selection import train_test_split
        from sklearn.preprocessing import StandardScaler
        from sklearn.linear_model import LogisticRegression
    """,
    code="""
        X = df.drop(columns=["churned"])
        y = df["churned"]
        X_scaled = StandardScaler().fit_transform(X)
        X_tr, X_te, y_tr, y_te = train_test_split(X_scaled, y, test_size=0.2, random_state=0)
        model = LogisticRegression().fit(X_tr, y_tr)
        score = model.score(X_tr, y_tr)
    """,
    fixed="""
        X = df.drop(columns=["churned", "cancel_reason_code"])
        y = df["churned"]
        X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
        scaler = StandardScaler().fit(X_tr)
        model = LogisticRegression().fit(scaler.transform(X_tr), y_tr)
        score = model.score(scaler.transform(X_te), y_te)
    """,
    bugs=[
        dict(has='X = df.drop(columns=["churned"])', what="`cancel_reason_code` is only filled in after a customer cancels. It gives the answer away and will not exist for a customer you are trying to predict.",
             fix="Drop it from the features."),
        dict(has="fit_transform(X)", what="The scaler is fitted on all rows before the split, so the test rows shape the training data.",
             fix="Split first. Fit the scaler on the training rows and apply it to the test rows."),
        dict(has="model.score(X_tr, y_tr)", what="The score is computed on the rows the model was trained on.", fix="Score on the test rows."),
    ],
    also=["Accuracy is a weak metric when 20% of customers churn. Report precision and recall as well.",
          "Add `stratify=y` so that both sides keep the same churn rate."],
    check=lambda b, f: b["score"] > 0.99 and f["score"] < 0.95,
)

bug(
    id="b-join", title="Top ten customers by revenue",
    context="`orders` has one row per order: order_id, customer_id, amount. `items` has one row per product in an order: order_id, product_id, qty. The code should find the ten customers with the highest revenue.",
    setup="""
        orders = pd.DataFrame({"order_id": range(1, 13), "customer_id": list("abcdefghijkl"),
                               "amount": [500, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110]})
        items = pd.DataFrame({"order_id": [2, 2, 2, 2, 2] + list(range(1, 13)),
                              "product_id": range(17), "qty": 1})
    """,
    code="""
        m = orders.merge(items, on="order_id")
        rev = m.groupby("customer_id")["amount"].sum()
        top = rev.sort_values().head(10)
    """,
    fixed="""
        rev = orders.groupby("customer_id")["amount"].sum()
        top = rev.sort_values(ascending=False).head(10)
    """,
    bugs=[
        dict(has='["amount"].sum()', what="After the merge there is one row per item, so an order's amount is counted once for every item in it.",
             fix="Sum revenue from `orders` alone, or drop duplicate order_ids before summing."),
        dict(has="sort_values().head(10)", what="`sort_values()` sorts from smallest to largest, so this returns the ten lowest.",
             fix="Use `sort_values(ascending=False)` or `nlargest(10)`."),
    ],
    also=["An inner merge also drops orders that have no item rows.",
          "Check the row count before and after a merge. `validate=\"one_to_many\"` makes pandas check the relationship for you."],
    check=lambda b, f: b["rev"]["b"] == 60 and f["rev"]["b"] == 10 and f["top"].index[0] == "a" and "a" not in b["top"].index[:1],
)

bug(
    id="b-rate", title="Conversion rate by channel",
    context="`df` has one row per day and channel, with visits and orders. The function should return each channel's conversion rate over the whole period, in percent.",
    setup="""
        df = pd.DataFrame({"channel": ["web", "web", "app", "app"],
                           "visits": [1000, 20, 400, 600],
                           "orders": [30, 5, 14, 21]})
    """,
    code="""
        def conversion_by_channel(df):
            df["rate"] = df["orders"] / df["visits"]
            out = df.groupby("channel")["rate"].mean()
            return out.round(2) * 100

        result = conversion_by_channel(df)
    """,
    fixed="""
        def conversion_by_channel(df):
            totals = df.groupby("channel")[["orders", "visits"]].sum()
            out = totals["orders"] / totals["visits"] * 100
            return out.round(2)

        result = conversion_by_channel(df)
    """,
    bugs=[
        dict(has='["rate"].mean()', what="This averages the daily rates, so a day with 10 visits counts as much as a day with 1,000.",
             fix="Divide total orders by total visits for each channel."),
        dict(has="out.round(2) * 100", what="Rounding before multiplying keeps only whole percentages: 0.0347 becomes 0.03 and then 3.0.",
             fix="Multiply by 100 first, then round."),
    ],
    also=["A day with zero visits gives a division by zero and an infinite or missing rate.",
          "The function adds a column to the caller's frame. Work on a copy or avoid the new column."],
    check=lambda b, f: abs(b["result"]["web"] - 14.0) < 1e-9 and abs(f["result"]["web"] - 3.43) < 1e-9
    and abs(b["result"]["app"] - 3.5) > 0.4 and abs(f["result"]["app"] - 3.5) < 1e-9,
)

bug(
    id="b-split", title="Features for a sales forecast",
    context="`df` has one row per store and day: store, date, sales. The code should prepare training and test sets for a model that forecasts future sales, with each store's average sales as a feature.",
    setup="""
        dates = pd.date_range("2026-01-01", periods=50)
        df = pd.DataFrame({"store": ["s1"] * 50 + ["s2"] * 50, "date": list(dates) * 2,
                           "sales": list(range(50)) + list(range(100, 150))})
    """,
    code="""
        df = df.sample(frac=1, random_state=0)
        cut = int(len(df) * 0.8)
        train, test = df.iloc[:cut].copy(), df.iloc[cut:].copy()
        means = df.groupby("store")["sales"].mean()
        train["store_avg"] = train["store"].map(means)
        test["store_avg"] = test["store"].map(means)
    """,
    fixed="""
        df = df.sort_values("date")
        cut_date = df["date"].quantile(0.8)
        train, test = df[df["date"] <= cut_date].copy(), df[df["date"] > cut_date].copy()
        means = train.groupby("store")["sales"].mean()
        train["store_avg"] = train["store"].map(means)
        test["store_avg"] = test["store"].map(means).fillna(train["sales"].mean())
    """,
    bugs=[
        dict(has="df.sample(frac=1", what="Shuffling before the split puts future days in the training set. The model is tested on days that lie between its training days.",
             fix="Sort by date and split at a date: train on the past, test on the days after."),
        dict(has='means = df.groupby("store")', what="The store averages are computed on all rows, including the test rows, so the feature carries test-period sales.",
             fix="Compute the averages on the training rows only."),
    ],
    also=["A store that appears only in the test set gets a missing average. Fill it with the overall training mean.",
          "A plain store average ignores trend. A lagged or rolling average is usually a better feature for a forecast."],
    check=lambda b, f: b["train"]["date"].max() > b["test"]["date"].min() and f["train"]["date"].max() < f["test"]["date"].min()
    and abs(b["test"]["store_avg"].iloc[0] - f["test"]["store_avg"].iloc[0]) > 1,
)

bug(
    id="b-filter", title="Adults in Singapore, by age band",
    context="`df` has one row per customer: age (some missing) and country. The code should fill missing ages with the median, keep customers aged 18 or over in Singapore, and add an age band.",
    setup="""
        df = pd.DataFrame({"age": [18.0, 25.0, None, 40.0, 17.0, 60.0],
                           "country": ["SG", "SG", "SG", "MY", "SG", "SG"]})
    """,
    code="""
        df = df.drop_duplicates()
        df["age"].fillna(df["age"].median())
        adults = df[df["age"] >= 18 & df["country"] == "SG"]
        adults["band"] = pd.cut(adults["age"], bins=[18, 30, 50, 100])
        counts = adults["band"].value_counts()
    """,
    fixed="""
        df = df.drop_duplicates().copy()
        df["age"] = df["age"].fillna(df["age"].median())
        adults = df[(df["age"] >= 18) & (df["country"] == "SG")].copy()
        adults["band"] = pd.cut(adults["age"], bins=[18, 30, 50, 100], right=False)
        counts = adults["band"].value_counts()
    """,
    bugs=[
        dict(has='df["age"].fillna(', what="`fillna` returns a new column. The result is never stored, so the missing ages stay missing.",
             fix='Assign it back: `df["age"] = df["age"].fillna(...)`.'),
        dict(has=">= 18 & df", what="`&` binds more tightly than `>=` and `==`, so Python evaluates `18 & df[\"country\"]` first and the line fails.",
             fix="Put each condition in parentheses."),
        dict(has="bins=[18, 30, 50, 100])", what="By default the bins are open on the left: (18, 30]. A customer aged exactly 18 falls outside every band.",
             fix="Use `right=False` for bands such as [18, 30), or `include_lowest=True`."),
    ],
    also=["`adults` is a slice of `df`. Add `.copy()` before adding a column.",
          "Say how you would check the result: count rows before and after the filter, and count missing bands."],
    check=lambda b, f: b.get("error") is not None and len(f["adults"]) == 4 and f["adults"]["band"].isna().sum() == 0 and f["counts"].sum() == 4,
)

bug(
    id="b-metric", title="Precision and recall on the test set",
    context="`model` is a fitted binary classifier and `X_te`, `y_te` are the test set. Class 1 is fraud. The code should report precision and recall for fraud at a threshold of 0.5.",
    setup="""
        from sklearn.linear_model import LogisticRegression
        from sklearn.metrics import precision_score, recall_score
        rng = np.random.default_rng(1)
        X = rng.normal(size=(2000, 2))
        y = ((X[:, 0] + rng.normal(scale=1.2, size=2000)) > 1.6).astype(int)
        model = LogisticRegression(class_weight="balanced").fit(X[:1500], y[:1500])
        X_te, y_te = X[1500:], y[1500:]
    """,
    code="""
        proba = model.predict_proba(X_te)[:, 0]
        pred = (proba > 0.5).astype(int)
        precision = precision_score(pred, y_te)
        recall = recall_score(y_te, pred)
    """,
    fixed="""
        proba = model.predict_proba(X_te)[:, 1]
        pred = (proba > 0.5).astype(int)
        precision = precision_score(y_te, pred)
        recall = recall_score(y_te, pred)
    """,
    bugs=[
        dict(has="[:, 0]", what="Column 0 of `predict_proba` is the probability of class 0. The code flags the transactions the model thinks are safe.",
             fix="Use column 1, the probability of fraud."),
        dict(has="precision_score(pred, y_te)", what="scikit-learn expects the true labels first. With the arguments swapped, this number is the recall.",
             fix="Call `precision_score(y_te, pred)`."),
    ],
    also=["A threshold of 0.5 is arbitrary for a rare class. Choose it from the cost of each error or from review capacity.",
          "Print the confusion matrix. It makes swapped classes and swapped arguments easy to see."],
    check=lambda b, f: b["recall"] < 0.3 and f["recall"] > 0.6 and f["precision"] != f["recall"],
)

bug(
    id="b-roll", title="Lag features for a forecast",
    context="`df` has one row per store and day: store, date, sales. The code should add two features for predicting each day's sales: the average of the previous seven days and the previous day's sales.",
    setup="""
        dates = pd.date_range("2026-01-01", periods=10)
        df = pd.DataFrame({"store": ["s1"] * 10 + ["s2"] * 10, "date": list(dates) * 2,
                           "sales": [10.0] * 10 + [1000.0] * 10})
        df.loc[9, "sales"] = 80.0
    """,
    code="""
        df = df.sort_values(["store", "date"])
        df["avg_7d"] = df.groupby("store")["sales"].rolling(7).mean().values
        df["lag_1"] = df["sales"].shift(1)
    """,
    fixed="""
        df = df.sort_values(["store", "date"])
        prev = df.groupby("store")["sales"].shift(1)
        df["avg_7d"] = prev.groupby(df["store"]).rolling(7).mean().values
        df["lag_1"] = prev
    """,
    bugs=[
        dict(has="rolling(7).mean()", what="The seven-day window includes the current day, which is the value the model must predict.",
             fix="Shift by one day within each store first, then take the rolling mean."),
        dict(has='df["sales"].shift(1)', what="The shift is not grouped by store, so the first day of one store gets the last day of the store before it.",
             fix='Use `df.groupby("store")["sales"].shift(1)`.'),
    ],
    also=["The first days of each store have no full window and come out missing. Decide whether to drop them or use `min_periods`.",
          "`.values` relies on the frame being sorted the same way as the grouped result. Say that you would check the alignment."],
    check=lambda b, f: b["df"]["lag_1"].iloc[10] == 80.0 and pd.isna(f["df"]["lag_1"].iloc[10]) and b["df"]["avg_7d"].iloc[9] == 20.0 and f["df"]["avg_7d"].iloc[9] == 10.0,
)

bug(
    id="b-latest", title="Latest balance per customer",
    context="`df` has one row per customer and statement: customer_id, date as text in day/month/year order, and balance. The function should return each customer's most recent balance.",
    setup="""
        df = pd.DataFrame({"customer_id": ["a", "a", "b", "b"],
                           "date": ["05/03/2026", "04/04/2026", "02/01/2026", "01/02/2026"],
                           "balance": [100, 200, 300, 400]})
        df = df.iloc[[1, 0, 3, 2]].reset_index(drop=True)
    """,
    code="""
        def latest_balance(df):
            df["date"] = pd.to_datetime(df["date"])
            latest = df.drop_duplicates("customer_id", keep="last")
            return latest.set_index("customer_id")["balance"]

        result = latest_balance(df)
    """,
    fixed="""
        def latest_balance(df):
            df = df.copy()
            df["date"] = pd.to_datetime(df["date"], format="%d/%m/%Y")
            latest = df.sort_values("date").drop_duplicates("customer_id", keep="last")
            return latest.set_index("customer_id")["balance"]

        result = latest_balance(df)
    """,
    bugs=[
        dict(has='pd.to_datetime(df["date"])', what="With no format, pandas reads 05/03/2026 as 3 May. The dates are day first, so it should be 5 March.",
             fix='Pass the format: `format="%d/%m/%Y"`.'),
        dict(has='drop_duplicates("customer_id", keep="last")', what="`keep=\"last\"` keeps the last row in the frame's current order, which is not sorted by date.",
             fix='Sort by date first: `df.sort_values("date").drop_duplicates(...)`.'),
    ],
    also=["If some dates have a day above 12, the unformatted parse fails instead of going wrong quietly. Either way, state the format.",
          "The function changes the caller's `date` column. Work on a copy."],
    check=lambda b, f: b["result"].to_dict() == {"a": 100, "b": 300} and f["result"].to_dict() == {"a": 200, "b": 400},
)


def run(code, setup):
    ns = {"pd": pd, "np": np}
    exec(setup, ns)
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            exec(code, ns)
    except Exception as e:  # a bug that makes the line fail is still a bug to find
        ns["error"] = e
    return ns


def bugs():
    out = []
    for b in BUGS:
        lines = b["code"].split("\n")
        found = []
        for item in b["bugs"]:
            hits = [i + 1 for i, ln in enumerate(lines) if item["has"] in ln]
            assert len(hits) == 1, (b["id"], item["has"], hits)
            found.append({"line": hits[0], "what": item["what"], "fix": item["fix"]})
        assert len({f["line"] for f in found}) == len(found), b["id"]
        buggy, fixed = run(b["code"], b["setup"]), run(b["fixed"], b["setup"])
        assert fixed.get("error") is None, (b["id"], fixed.get("error"))
        assert b["check"](buggy, fixed), b["id"]
        out.append({"id": b["id"], "title": b["title"], "context": b["context"], "code": lines,
                    "bugs": found, "also": b["also"], "fixed": b["fixed"].split("\n")})
    return out


if __name__ == "__main__":
    for b in bugs():
        print(b["id"], [x["line"] for x in b["bugs"]])
