"""Gap drills: patterns that the four skills on the invite cover and that the first 26 drills leave out.

The first drills follow the question set that candidates described in 2026. The invite of December 2026 says the
assessment was updated, so these cover the rest of each skill as CodeSignal's own courses teach it: a data-quality profile
and a rolling mean for analysis; reshaping and nested JSON for retrieval; numbers inside text, mixed answer scales, and
robust scaling for cleaning; and, for modeling, three-class and regression metrics, a grid search, feature importance,
clustering, and text features.

Each answer is exact or has a wide bar, and none depends on the random stream of a tree or a solver, so the checks
give the same verdict in the browser's Python as in the build.
"""
import csv
import io
import json
import re

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import ex_drills
from common import code, cols, csv_text, file_list, html
from ex_drills import GLOAD, GSTORY, LEAK, OUTS, SAVE2, both, files, gym_files, gym_inputs, long_save, metric_rows
from tabletask import frames_task, spec, table_task

DRILLS = []


def drill(maker, **kw):
    ex = maker(**kw)
    ex["drill"] = True
    DRILLS.append(ex)
    return ex


# =====================================================================================================
# Question 1: exploratory analysis, on a clinic's visits
# =====================================================================================================
def visits():
    rng = np.random.default_rng(95001)
    n = 600
    df = pd.DataFrame({
        "visit_id": np.arange(30001, 30001 + n),
        "patient_id": rng.integers(7001, 7260, n),
        "visit_date": (pd.Timestamp("2025-03-01") + pd.to_timedelta(rng.integers(0, 120, n), unit="D")).strftime("%Y-%m-%d"),
        "department": rng.choice(["Cardiology", "Dermatology", "General", "Orthopedics", "Pediatrics"], n, p=[.15, .15, .4, .15, .15]),
        "wait_minutes": rng.integers(2, 95, n).astype(float),
        "satisfaction": rng.integers(1, 6, n).astype(float),
        "fee": np.round(rng.gamma(4, 22, n), 2),
    })
    df.loc[rng.random(n) < .09, "wait_minutes"] = np.nan
    df.loc[rng.random(n) < .41, "satisfaction"] = np.nan
    df.loc[rng.random(n) < .03, "fee"] = np.nan
    df.loc[rng.random(n) < .09, "department"] = np.nan
    return df


VISITS = visits()
VSTORY = "<p>A clinic exports its visit log before an analysis. Nobody has checked the file yet.</p>"
VFILE = ("visits.csv", ["visit_id", "patient_id", "visit_date", "department", "wait_minutes", "satisfaction", "fee"], "Empty cells are missing values.")
VLOAD = "import pandas as pd\n\nv = pd.read_csv('visits.csv')\n"
assert VISITS["wait_minutes"].isna().sum() != VISITS["department"].isna().sum()        # no tie on the first sort key near the top


def o_profile(texts):
    """Plain Python: an empty cell is a missing value."""
    rows = list(csv.DictReader(io.StringIO(texts["visits.csv"])))
    out = []
    for col in rows[0]:
        vals = [r[col] for r in rows]
        miss = sum(v == "" for v in vals)
        distinct = len({float(v) if col in ("wait_minutes", "satisfaction", "fee") else v for v in vals if v != ""})
        out.append((col, miss, round(100 * miss / len(rows), 1), distinct))
    out.sort(key=lambda r: (-r[1], r[0]))
    return pd.DataFrame(out, columns=["column", "missing", "missing_pct", "distinct"])


PROFILE_SAVE = "out.sort_values(['missing', 'column'], ascending=[False, True]).to_csv('profile.csv', index=False)\n"
drill(table_task, id="d-profile", module=1, title="A data-quality profile", story="Clinic", minutes=5,
      inputs={"visits.csv": VISITS}, output="profile.csv", columns=["column", "missing", "missing_pct", "distinct"], key="column",
      decimals={"missing_pct": 1}, ints=["missing", "distinct"], what="column of visits.csv",
      order_hint="Sort by missing, largest first, then by column, A to Z.",
      values_hint="isna().sum() counts the missing values of each column, isna().mean() * 100 is their percentage, and nunique() counts distinct values without the missing ones.",
      desc=f"""{VSTORY}{files(VFILE)}
      <h3>Your task</h3>
      <p>Profile the file: one row for each of its seven columns.</p>
      {spec([("column", "text", "The column's name"), ("missing", "whole number", "The number of missing values in the column"),
             ("missing_pct", "number", "The percentage of the column's values that are missing"),
             ("distinct", "whole number", "The number of distinct values, not counting the missing ones")],
            "Sort by <code>missing</code>, largest first. Break ties by <code>column</code>, A to Z.", "Round <code>missing_pct</code> to 1 decimal.")}
      <p>Save the table as <code>profile.csv</code>.</p>""",
      solution=VLOAD + """
# Each of these returns one number per column, in the order of the columns
out = pd.DataFrame({
    'column': v.columns,
    'missing': v.isna().sum().values,
    'missing_pct': (v.isna().mean() * 100).round(1).values,
    'distinct': v.nunique().values,              # nunique() leaves the missing values out
})
out = out.sort_values(['missing', 'column'], ascending=[False, True])
out.to_csv('profile.csv', index=False)
""",
      oracle=o_profile, oracle_texts=True,
      hints=["v.isna() is a table of True and False. Its sum() counts the missing values of each column, and its mean() is their share.",
             "v.nunique() counts the distinct values of each column and skips the missing ones.",
             "Put the three results in one frame next to v.columns, with .values so that they line up by position. Then sort by two keys with ascending=[False, True]."],
      wrong=[("present", VLOAD + "out = pd.DataFrame({'column': v.columns, 'missing': v.count().values, 'missing_pct': (v.isna().mean() * 100).round(1).values, 'distinct': v.nunique().values})\n" + PROFILE_SAVE),
             ("fraction", VLOAD + "out = pd.DataFrame({'column': v.columns, 'missing': v.isna().sum().values, 'missing_pct': v.isna().mean().round(1).values, 'distinct': v.nunique().values})\n" + PROFILE_SAVE),
             ("missing_is_a_value", VLOAD + "out = pd.DataFrame({'column': v.columns, 'missing': v.isna().sum().values, 'missing_pct': (v.isna().mean() * 100).round(1).values, 'distinct': v.nunique(dropna=False).values})\n" + PROFILE_SAVE),
             ("file_order", VLOAD + "out = pd.DataFrame({'column': v.columns, 'missing': v.isna().sum().values, 'missing_pct': (v.isna().mean() * 100).round(1).values, 'distinct': v.nunique().values})\nout.to_csv('profile.csv', index=False)\n")],
      notes="<p>A profile like this is the first cell of any analysis question: it shows which columns need care before a mean or a join. <code>v.info()</code> and <code>v.describe(include='all')</code> print much of the same.</p>")


# ---- a rolling mean ------------------------------------------------------------------------------
def daily():
    rng = np.random.default_rng(95002)
    days = pd.date_range("2025-03-01", periods=90, freq="D")
    base = 60 + 12 * np.sin(np.arange(90) / 7 * 2 * np.pi) + np.arange(90) * 0.25
    df = pd.DataFrame({"date": days.strftime("%Y-%m-%d"), "visits": np.round(base + rng.normal(0, 9, 90)).astype(int)})
    return df.sample(frac=1, random_state=3).reset_index(drop=True)          # exported in no order


DAILY = daily()
RLOAD = "import pandas as pd\n\nd = pd.read_csv('daily_visits.csv')\n"
RSAVE = "d.sort_values('date')[['date', 'visits', 'avg_7d']].to_csv('rolling.csv', index=False)\n"


def o_rolling(d):
    rows = sorted(zip(d["daily_visits"]["date"], d["daily_visits"]["visits"]))
    vals = [v for _, v in rows]
    avg = [np.nan if i < 6 else round(sum(vals[i - 6:i + 1]) / 7, 2) for i in range(len(vals))]
    return pd.DataFrame({"date": [x for x, _ in rows], "visits": vals, "avg_7d": avg})


drill(table_task, id="d-rolling", module=1, title="A 7-day rolling mean", story="Clinic", minutes=5,
      inputs={"daily_visits.csv": DAILY}, output="rolling.csv", columns=["date", "visits", "avg_7d"], key="date",
      decimals={"avg_7d": 2}, ints=["visits"], what="day", order_hint="Sort by date, earliest first.",
      values_hint="Sort by date before you roll: the window takes the 7 rows above it, whatever their dates. The first 6 days have no full window, so they stay empty.",
      desc=f"""<p>A clinic counts its visits each day. The export lists the 90 days in no particular order.</p>{files(("daily_visits.csv", ["date", "visits"], "One row per day, with no day missing."))}
      <h3>Your task</h3>
      {spec([("date", "text", "The day, as in the file"), ("visits", "whole number", "The visits that day"),
             ("avg_7d", "number", "The mean of <code>visits</code> over that day and the six days before it. Empty for the first six days, which have no full week behind them")],
            "Sort by <code>date</code>, earliest first.", "Round <code>avg_7d</code> to 2 decimals.")}
      <p>Save the table as <code>rolling.csv</code>.</p>""",
      solution=RLOAD + """
d = d.sort_values('date')                             # a rolling window follows the row order, so sort first
d['avg_7d'] = d['visits'].rolling(7).mean().round(2)   # 7 rows: this day and the six before. Fewer than 7 gives NaN.
d.to_csv('rolling.csv', index=False)
""",
      oracle=o_rolling,
      hints=["Dates written as 2025-03-01 sort correctly as text. Sort the rows by date first.",
             "d['visits'].rolling(7).mean() averages each row with the six rows above it.",
             "The first six rows have no full window and come out as NaN, which is saved as an empty cell. Leave them that way."],
      wrong=[("unsorted", RLOAD + "d['avg_7d'] = d['visits'].rolling(7).mean().round(2)\n" + RSAVE),
             ("partial_windows", RLOAD + "d = d.sort_values('date')\nd['avg_7d'] = d['visits'].rolling(7, min_periods=1).mean().round(2)\n" + RSAVE),
             ("centered", RLOAD + "d = d.sort_values('date')\nd['avg_7d'] = d['visits'].rolling(7, center=True).mean().round(2)\n" + RSAVE),
             ("six_days_before", RLOAD + "d = d.sort_values('date')\nd['avg_7d'] = d['visits'].shift(1).rolling(6).mean().round(2)\n" + RSAVE)],
      notes="<p>The same idea gives growth from one period to the next: <code>s.pct_change() * 100</code> on a sorted series. For sums over calendar months, group by <code>date.str[:7]</code> or by <code>dt.to_period('M')</code>, which reads the same way on every pandas version.</p>")


# =====================================================================================================
# Question 2: querying and retrieval
# =====================================================================================================
def wide():
    rng = np.random.default_rng(95003)
    deps = ["Cardiology", "Dermatology", "General", "Orthopedics", "Pediatrics", "Radiology"]
    months = [f"2025-{m:02d}" for m in range(1, 7)]
    df = pd.DataFrame({"department": deps})
    for m in months:
        df[m] = rng.integers(8, 60, len(deps)) * 10.0
    for dep, m in (("Radiology", "2025-01"), ("Radiology", "2025-02"), ("Dermatology", "2025-04"), ("Pediatrics", "2025-06")):
        df.loc[df["department"] == dep, m] = np.nan                   # no target set for that month
    for m in months:
        df[m] = df[m].astype("Int64")
    return df.sample(frac=1, random_state=5).reset_index(drop=True)


WIDE = wide()
WLOAD = "import pandas as pd\n\nw = pd.read_csv('targets_wide.csv')\n"


def o_melt(texts):
    rows = list(csv.DictReader(io.StringIO(texts["targets_wide.csv"])))
    out = [(r["department"], m, int(float(r[m]))) for r in rows for m in r if m != "department" and r[m] != ""]
    return pd.DataFrame(sorted(out), columns=["department", "month", "target"])


drill(table_task, id="d-melt", module=2, title="From wide to long", story="Clinic", minutes=4,
      inputs={"targets_wide.csv": WIDE}, output="targets_long.csv", columns=["department", "month", "target"], key=["department", "month"],
      ints=["target"], what="department and month with a target", order_hint="Sort by department, A to Z, then by month.",
      fewer="Every month column becomes rows. Check that melt got all six of them.",
      more="A department with no target for a month has an empty cell there. Drop those rows after the melt.",
      desc=f"""<p>A clinic keeps its monthly visit targets in a wide sheet: one row per department, one column per month.</p>{files(("targets_wide.csv", ["department", "2025-01", "2025-02", "...", "2025-06"], "A cell is empty when the department had no target that month."))}
      <h3>Your task</h3>
      <p>Turn the sheet into a long table, the shape that joins and group-bys need.</p>
      {spec([("department", "text", "The department"), ("month", "text", "The month, as in the column name, such as 2025-03"),
             ("target", "whole number", "The target for that department and month")],
            "One row for each department and month that has a target. Sort by <code>department</code>, A to Z, then by <code>month</code>.")}
      <p>Save the table as <code>targets_long.csv</code>.</p>""",
      solution=WLOAD + """
# id_vars stay as they are. Every other column becomes one row per cell: its name goes to month, its value to target.
long = w.melt(id_vars='department', var_name='month', value_name='target')
long = long.dropna(subset=['target'])                 # no target that month: no row
long['target'] = long['target'].astype(int)           # the gaps made the column float
long.sort_values(['department', 'month']).to_csv('targets_long.csv', index=False)
""",
      oracle=o_melt, oracle_texts=True,
      hints=["w.melt(id_vars='department', var_name='month', value_name='target') stacks the six month columns into two.",
             "The empty cells come through as missing targets. Drop those rows with dropna(subset=['target']).",
             "A column that held a missing value is float, so cast target to int after the drop. Then sort by department and month."],
      wrong=[("gaps_kept", WLOAD + "long = w.melt(id_vars='department', var_name='month', value_name='target')\nlong.sort_values(['department', 'month']).to_csv('targets_long.csv', index=False)\n"),
             ("default_names", WLOAD + "long = w.melt(id_vars='department').dropna()\nlong.sort_values(['department', 'variable']).to_csv('targets_long.csv', index=False)\n"),
             ("melt_order", WLOAD + "long = w.melt(id_vars='department', var_name='month', value_name='target').dropna(subset=['target'])\nlong['target'] = long['target'].astype(int)\nlong.to_csv('targets_long.csv', index=False)\n"),
             ("float_targets", WLOAD + "long = w.melt(id_vars='department', var_name='month', value_name='target').dropna(subset=['target'])\nlong['target'] = long['target'].astype(float)\nlong.sort_values(['department', 'month']).to_csv('targets_long.csv', index=False)\n")],
      notes="<p>The reverse trip is <code>long.pivot(index='department', columns='month', values='target')</code>, or <code>pivot_table</code> when several rows share a cell and need an aggregate.</p>")


# ---- nested JSON with a list inside each record --------------------------------------------------
def clinics():
    rng = np.random.default_rng(95004)
    cities = [("Singapore", "Singapore"), ("Johor Bahru", "Malaysia"), ("Penang", "Malaysia"), ("Batam", "Indonesia"),
              ("Bangkok", "Thailand"), ("Hanoi", "Vietnam"), ("Da Nang", "Vietnam")]
    kinds = ["Consult", "Imaging", "Minor surgery", "Recovery", "Triage"]
    out = []
    for i, (city, country) in enumerate(cities):
        n = int(rng.integers(0, 5)) if i != 2 else 0                 # one clinic has no rooms yet
        rooms = [{"room": f"{kinds[int(rng.integers(0, len(kinds)))]} {k + 1}", "beds": int(rng.integers(0, 7))} for k in range(n)]
        out.append({"clinic_id": 501 + i, "name": f"{city} Clinic", "address": {"city": city, "country": country}, "rooms": rooms})
    return json.dumps(out, indent=1)


CLINICS = clinics()
JLOAD = "import json\n\nimport pandas as pd\n\nwith open('clinics.json') as f:\n    data = json.load(f)\n"
assert sum(len(c["rooms"]) for c in json.loads(CLINICS)) >= 12 and any(not c["rooms"] for c in json.loads(CLINICS))


def o_rooms(texts):
    out = [(c["clinic_id"], c["address"]["city"], r["room"], r["beds"]) for c in json.loads(texts["clinics.json"]) for r in c["rooms"]]
    return pd.DataFrame(sorted(out), columns=["clinic_id", "city", "room", "beds"])


drill(table_task, id="d-nested", module=2, title="A list inside each JSON record", story="Clinic", minutes=6,
      inputs={"clinics.json": CLINICS}, output="rooms.csv", columns=["clinic_id", "city", "room", "beds"], key=["clinic_id", "room"],
      ints=["clinic_id", "beds"], what="room", order_hint="Sort by clinic_id, then by room, A to Z.",
      fewer="Each clinic holds a list of rooms. The table needs one row per room, not one per clinic.",
      more="A clinic with an empty rooms list adds no row.",
      desc=f"""<p>A clinic group describes its sites in one JSON file. Each clinic has a nested address and a list of rooms.</p>{files(("clinics.json", ["clinic_id", "name", "address", "rooms"], "<code>address</code> is an object with <code>city</code> and <code>country</code>. <code>rooms</code> is a list of objects with <code>room</code> and <code>beds</code>, and it can be empty."))}
      <h3>Your task</h3>
      {spec([("clinic_id", "whole number", "The clinic the room belongs to"), ("city", "text", "The clinic's city, from its address"),
             ("room", "text", "The room's name"), ("beds", "whole number", "The beds in the room")],
            "One row per room. Sort by <code>clinic_id</code>, then by <code>room</code>, A to Z.")}
      <p>Save the table as <code>rooms.csv</code>.</p>""",
      solution=JLOAD + """
# record_path names the list to unpack into rows. meta names the fields of the parent to repeat on each row.
rooms = pd.json_normalize(data, record_path='rooms', meta=['clinic_id', ['address', 'city']])
rooms = rooms.rename(columns={'address.city': 'city'})
rooms['clinic_id'] = rooms['clinic_id'].astype(int)          # meta columns come back as objects
rooms = rooms[['clinic_id', 'city', 'room', 'beds']].sort_values(['clinic_id', 'room'])
rooms.to_csv('rooms.csv', index=False)
""",
      oracle=o_rooms, oracle_texts=True,
      hints=["json.load gives a list of dictionaries. A plain loop works: for each clinic, for each room in clinic['rooms'], append one row.",
             "pd.json_normalize(data, record_path='rooms', meta=['clinic_id', ['address', 'city']]) does the same in one call. The nested field arrives as a column named address.city.",
             "Rename address.city to city, put the four columns in order, and sort by clinic_id and room."],
      wrong=[("one_row_per_clinic", JLOAD + "c = pd.json_normalize(data)\nc['room'] = c['rooms'].str[0].str['room']\nc['beds'] = c['rooms'].str[0].str['beds']\nc = c.dropna(subset=['room']).rename(columns={'address.city': 'city'})\nc['beds'] = c['beds'].astype(int)\nc[['clinic_id', 'city', 'room', 'beds']].sort_values(['clinic_id', 'room']).to_csv('rooms.csv', index=False)\n"),
             ("country", JLOAD + "r = pd.json_normalize(data, record_path='rooms', meta=['clinic_id', ['address', 'country']]).rename(columns={'address.country': 'city'})\nr['clinic_id'] = r['clinic_id'].astype(int)\nr[['clinic_id', 'city', 'room', 'beds']].sort_values(['clinic_id', 'room']).to_csv('rooms.csv', index=False)\n"),
             ("file_order", JLOAD + "r = pd.json_normalize(data, record_path='rooms', meta=['clinic_id', ['address', 'city']]).rename(columns={'address.city': 'city'})\nr['clinic_id'] = r['clinic_id'].astype(int)\nr[['clinic_id', 'city', 'room', 'beds']].sort_values(['clinic_id', 'beds'], ascending=[False, True]).to_csv('rooms.csv', index=False)\n")],
      notes="<p>When a file is small, the loop is as good as <code>json_normalize</code> and easier to get right under time pressure: build a list of dictionaries, then <code>pd.DataFrame(rows)</code>.</p>")


# =====================================================================================================
# Question 3: cleaning and preprocessing
# =====================================================================================================
def parcels():
    rng = np.random.default_rng(95005)
    n = 240
    kg = np.round(rng.gamma(2.0, 1.6, n) + 0.05, 2)
    text = []
    for w in kg:
        u = rng.random()
        if u < .40:
            text.append(f"{w} kg")
        elif u < .55:
            text.append(f"{w}kg")
        elif u < .65:
            text.append(f" {w} KG")
        elif u < .85:
            text.append(f"{int(round(w * 1000))} g")
        elif u < .93:
            text.append(f"{int(round(w * 1000))}g")
        elif u < .97:
            text.append("unknown")
        else:
            text.append("")
    return pd.DataFrame({"parcel_id": np.arange(88001, 88001 + n), "weight": text})


PARCELS = parcels()
PLOAD = "import pandas as pd\n\np = pd.read_csv('parcels.csv')\n"
PSAVE = "p[['parcel_id', 'weight_kg']].to_csv('parcels_clean.csv', index=False)\n"
PAT = r"([\d.]+)\s*(kg|g)"


def o_parcels(texts):
    out = []
    for r in csv.DictReader(io.StringIO(texts["parcels.csv"])):
        m = re.search(r"([0-9.]+)\s*(kg|g)\b", r["weight"].lower())
        out.append((int(r["parcel_id"]), np.nan if not m else round(float(m.group(1)) / (1 if m.group(2) == "kg" else 1000), 3)))
    return pd.DataFrame(out, columns=["parcel_id", "weight_kg"])


drill(table_task, id="d-extract", module=3, title="Numbers inside text", story="Parcels", minutes=6,
      inputs={"parcels.csv": PARCELS}, output="parcels_clean.csv", columns=["parcel_id", "weight_kg"], key="parcel_id",
      decimals={"weight_kg": 3}, ints=["parcel_id"], what="parcel", order_hint="Keep the rows in the order of parcels.csv.",
      values_hint="Pull the number and the unit apart with str.extract, on the lower-cased text. Divide by 1000 only where the unit is g.",
      desc=f"""<p>A courier weighs each parcel at the counter, and the staff type the weight as they like.</p>{files(("parcels.csv", ["parcel_id", "weight"], "<code>weight</code> is text such as <code>2.5 kg</code>, <code>1.2kg</code>, <code>3.4 KG</code>, <code>750 g</code>, or <code>450g</code>. Some rows say <code>unknown</code> or are empty."))}
      <h3>Your task</h3>
      {spec([("parcel_id", "whole number", "As in the file"),
             ("weight_kg", "number", "The weight in kilograms. A weight in grams is divided by 1000. Empty when the text holds no weight")],
            "Keep every row, in the order of the file.", "Round <code>weight_kg</code> to 3 decimals.")}
      <p>Save the table as <code>parcels_clean.csv</code>.</p>""",
      solution=PLOAD + r"""
# Two groups: the number, then the unit. Rows that don't match get NaN in both.
parts = p['weight'].str.lower().str.extract(r'([\d.]+)\s*(kg|g)')
value = parts[0].astype(float)
p['weight_kg'] = value.where(parts[1] == 'kg', value / 1000).round(3)      # grams become kilograms
p[['parcel_id', 'weight_kg']].to_csv('parcels_clean.csv', index=False)
""",
      oracle=o_parcels, oracle_texts=True,
      hints=["Lower-case the text first, so that KG and kg are one unit.",
             r"p['weight'].str.lower().str.extract(r'([\d.]+)\s*(kg|g)') returns two columns: the number as text, and the unit.",
             "Convert the number with astype(float), and divide by 1000 where the unit is g: value.where(unit == 'kg', value / 1000). Rows with no weight stay missing."],
      wrong=[("all_kilograms", PLOAD + "parts = p['weight'].str.lower().str.extract(r'" + PAT + "')\np['weight_kg'] = parts[0].astype(float).round(3)\n" + PSAVE),
             ("case_missed", PLOAD + "parts = p['weight'].str.extract(r'" + PAT + "')\nv = parts[0].astype(float)\np['weight_kg'] = v.where(parts[1] == 'kg', v / 1000).round(3)\n" + PSAVE),
             ("grams_multiplied", PLOAD + "parts = p['weight'].str.lower().str.extract(r'" + PAT + "')\nv = parts[0].astype(float)\np['weight_kg'] = v.where(parts[1] == 'kg', v * 1000).round(3)\n" + PSAVE),
             ("zero_for_unknown", PLOAD + "parts = p['weight'].str.lower().str.extract(r'" + PAT + "')\nv = parts[0].astype(float)\np['weight_kg'] = v.where(parts[1] == 'kg', v / 1000).round(3).fillna(0)\n" + PSAVE)],
      notes="<p><code>str.extract</code> returns one column per pair of brackets in the pattern. For a single number, such as the 12 in <code>12 months</code>, the pattern is <code>r'(\\d+)'</code>, followed by <code>astype(float)</code>.</p>")


# ---- one scale from mixed answers ---------------------------------------------------------------
WORDS = {"very dissatisfied": 1, "dissatisfied": 2, "neutral": 3, "satisfied": 4, "very satisfied": 5}


def survey():
    rng = np.random.default_rng(95006)
    n = 260
    score = rng.choice([1, 2, 3, 4, 5], n, p=[.08, .14, .25, .33, .2])
    names = {v: k for k, v in WORDS.items()}
    text = []
    for s in score:
        u = rng.random()
        if u < .34:
            text.append(str(s))
        elif u < .42:
            text.append(f"{s}.0")
        elif u < .50:
            text.append(f" {s} ")
        elif u < .70:
            text.append(names[s])
        elif u < .82:
            text.append(names[s].capitalize())
        elif u < .88:
            text.append(names[s].upper() + " ")
        elif u < .92:
            text.append("7")
        elif u < .95:
            text.append("0")
        elif u < .98:
            text.append("not sure")
        else:
            text.append("")
    return pd.DataFrame({"response_id": np.arange(4001, 4001 + n), "satisfaction": text})


SURVEY = survey()
SLOAD = "import pandas as pd\n\ns = pd.read_csv('survey.csv')\nwords = {'very dissatisfied': 1, 'dissatisfied': 2, 'neutral': 3, 'satisfied': 4, 'very satisfied': 5}\n"
SSAVE = "s[['response_id', 'score']].to_csv('survey_clean.csv', index=False)\n"


def o_survey(texts):
    out = []
    for r in csv.DictReader(io.StringIO(texts["survey.csv"])):
        t = r["satisfaction"].strip().lower()
        try:
            v = float(t)
        except ValueError:
            v = WORDS.get(t, 0)
        out.append((int(r["response_id"]), int(v) if 1 <= v <= 5 else 0))
    return pd.DataFrame(out, columns=["response_id", "score"])


drill(table_task, id="d-scale-map", module=3, title="One scale from mixed answers", story="Survey", minutes=6,
      inputs={"survey.csv": SURVEY}, output="survey_clean.csv", columns=["response_id", "score"], key="response_id",
      ints=["response_id", "score"], what="response", order_hint="Keep the rows in the order of survey.csv.",
      values_hint="Two kinds of answer need two steps: pd.to_numeric(errors='coerce') reads the digits, and a mapping reads the words. Anything outside 1 to 5 becomes 0.",
      desc=f"""<p>A satisfaction survey was collected on paper, by phone, and online, and each channel wrote the answer its own way.</p>{files(("survey.csv", ["response_id", "satisfaction"], "<code>satisfaction</code> is a digit from 1 to 5, sometimes written as <code>4.0</code> or with spaces around it, or one of the labels <code>very dissatisfied</code>, <code>dissatisfied</code>, <code>neutral</code>, <code>satisfied</code>, and <code>very satisfied</code> in any case. Some answers are empty or off the scale."))}
      <h3>Your task</h3>
      {spec([("response_id", "whole number", "As in the file"),
             ("score", "whole number", "The answer on one scale: very dissatisfied is 1, dissatisfied 2, neutral 3, satisfied 4, and very satisfied 5. 0 when the answer is empty or is not on the scale")],
            "Keep every row, in the order of the file.")}
      <p>Save the table as <code>survey_clean.csv</code>.</p>""",
      solution=SLOAD + """
text = s['satisfaction'].str.strip().str.lower()
score = pd.to_numeric(text, errors='coerce')            # '4', '4.0' become numbers; words and blanks become NaN
score = score.fillna(text.map(words))                   # the words fill those gaps
score = score.where(score.between(1, 5), 0)             # off the scale, or still missing: 0
s['score'] = score.astype(int)
s[['response_id', 'score']].to_csv('survey_clean.csv', index=False)
""",
      oracle=o_survey, oracle_texts=True,
      hints=["Strip and lower-case the text first. Then every label has one spelling.",
             "pd.to_numeric(text, errors='coerce') turns '4' and '4.0' into 4.0 and everything else into NaN. Fill those NaN with text.map(words).",
             "score.where(score.between(1, 5), 0) keeps the answers on the scale and sets the rest to 0, the missing ones included. Then cast to int."],
      wrong=[("labels_only", SLOAD + "text = s['satisfaction'].str.strip().str.lower()\ns['score'] = text.map(words).fillna(0).astype(int)\n" + SSAVE),
             ("digits_only", SLOAD + "text = s['satisfaction'].str.strip().str.lower()\nsc = pd.to_numeric(text, errors='coerce')\ns['score'] = sc.where(sc.between(1, 5), 0).astype(int)\n" + SSAVE),
             ("off_scale_kept", SLOAD + "text = s['satisfaction'].str.strip().str.lower()\nsc = pd.to_numeric(text, errors='coerce')\ns['score'] = sc.fillna(text.map(words)).fillna(0).astype(int)\n" + SSAVE),
             ("case_missed", SLOAD + "text = s['satisfaction'].str.strip()\nsc = pd.to_numeric(text, errors='coerce').fillna(text.map(words))\ns['score'] = sc.where(sc.between(1, 5), 0).astype(int)\n" + SSAVE)],
      notes="<p>The order of the two steps doesn't matter, because no answer is both a number and a label. What matters is the last line: decide what an answer off the scale becomes, and check the count of each score with <code>value_counts()</code> before you save.</p>")


# ---- robust scaling -------------------------------------------------------------------------------
ROB_COLS = ["member_id", "income", "visits"]


def f_robust(x, tr):
    q1, q2, q3 = np.percentile(tr["income"].to_numpy(dtype=float), [25, 50, 75])
    return x.assign(income=((x["income"] - q2) / (q3 - q1)).round(4))


ROB_SAVE = SAVE2.replace("COLS", repr(ROB_COLS))
drill(frames_task, id="d-robust", module=3, title="Robust scaling", story="Gym", minutes=4,
      inputs=gym_inputs(ROB_COLS), outputs=OUTS, columns=ROB_COLS, key="member_id", decimals={"income": 4}, ints=["member_id", "visits"],
      values_hint="Subtract train's median and divide by train's interquartile range: the 75th percentile minus the 25th.",
      desc=f"""{GSTORY}{gym_files(ROB_COLS, "A few incomes are far above the rest.")}
      <h3>Your task</h3>
      <p>Scale <code>income</code> the robust way: subtract train's median, then divide by train's interquartile range, the 75th percentile minus the 25th. This is what scikit-learn's <code>RobustScaler</code> does. Round to 4 decimals. Leave <code>visits</code> as it is.</p>
      {LEAK}<p>Save <code>processed_train.csv</code> and <code>processed_test.csv</code> with the same columns as the input.</p>""",
      solution=GLOAD + """
from sklearn.preprocessing import RobustScaler

scaler = RobustScaler().fit(tr[['income']])          # the median and the quartiles of train
tr['income'] = scaler.transform(tr[['income']]).ravel().round(4)
te['income'] = scaler.transform(te[['income']]).ravel().round(4)
tr.to_csv('processed_train.csv', index=False)
te.to_csv('processed_test.csv', index=False)
""",
      oracle=both(f_robust), starter="import pandas as pd\nfrom sklearn.preprocessing import RobustScaler\n\n",
      hints=["A few huge incomes pull the mean and the standard deviation. The median and the quartiles barely move, which is why this scaler suits skewed columns.",
             "In pandas: m = tr['income'].median(), and iqr = tr['income'].quantile(0.75) - tr['income'].quantile(0.25).",
             "Apply (x - m) / iqr to both files with train's two numbers, then round to 4 decimals."],
      wrong=[("standard", GLOAD + "m, sd = tr['income'].mean(), tr['income'].std(ddof=0)\ntr['income'] = ((tr['income'] - m) / sd).round(4)\nte['income'] = ((te['income'] - m) / sd).round(4)\n" + ROB_SAVE),
             ("fit_test", GLOAD + "f = lambda d: ((d['income'] - d['income'].median()) / (d['income'].quantile(.75) - d['income'].quantile(.25))).round(4)\ntr['income'], te['income'] = f(tr), f(te)\n" + ROB_SAVE),
             ("fit_all", GLOAD + "a = pd.concat([tr, te])['income']\nm, iqr = a.median(), a.quantile(.75) - a.quantile(.25)\ntr['income'] = ((tr['income'] - m) / iqr).round(4)\nte['income'] = ((te['income'] - m) / iqr).round(4)\n" + ROB_SAVE),
             ("range_not_iqr", GLOAD + "m, r = tr['income'].median(), tr['income'].max() - tr['income'].min()\ntr['income'] = ((tr['income'] - m) / r).round(4)\nte['income'] = ((te['income'] - m) / r).round(4)\n" + ROB_SAVE)])


# =====================================================================================================
# Question 4: machine learning
# =====================================================================================================
def risk_predictions():
    rng = np.random.default_rng(95007)
    n = 420
    y = rng.choice([0, 1, 2], n, p=[.56, .29, .15])
    confuse = {0: [.86, .12, .02], 1: [.2, .66, .14], 2: [.05, .27, .68]}
    pred = np.array([rng.choice([0, 1, 2], p=confuse[int(k)]) for k in y])
    return pd.DataFrame({"machine_id": np.arange(52001, 52001 + n), "risk_level": y, "predicted": pred})


RP = risk_predictions()
RP_FILE = ("val_predictions.csv", ["machine_id", "risk_level", "predicted"],
           "<code>risk_level</code> is the truth and <code>predicted</code> is a model's answer. Both are 0 for Low, 1 for Medium, and 2 for High. About half of the machines are Low.")
MC = ["accuracy", "macro_f1", "weighted_f1", "recall_high"]
MCH = ("import pandas as pd\nfrom sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score\n\n"
       "v = pd.read_csv('val_predictions.csv')\ny, p = v['risk_level'], v['predicted']\n")
MCS = long_save(MC, 3).replace("OUT", "'metrics.csv'")


def o_multiclass(d):
    v = d["val_predictions"]
    y, p = v["risk_level"].to_numpy(), v["predicted"].to_numpy()
    f1, rec, n = [], [], []
    for k in (0, 1, 2):
        tp = ((p == k) & (y == k)).sum()
        prec, r = tp / (p == k).sum(), tp / (y == k).sum()
        f1.append(2 * prec * r / (prec + r))
        rec.append(r)
        n.append((y == k).sum())
    vals = [(y == p).mean(), np.mean(f1), np.average(f1, weights=n), rec[2]]
    return pd.DataFrame({"metric": MC, "value": np.round(vals, 3)})


drill(table_task, id="d-multiclass", module=4, title="Metrics for three classes", story="Machines", minutes=5,
      inputs={"val_predictions.csv": RP}, output="metrics.csv", columns=["metric", "value"], key="metric", decimals={"value": 3}, what="metric",
      values_hint="With more than two classes, f1_score needs average=: 'macro' gives every class the same weight, and 'weighted' weighs each class by its number of rows.",
      desc=f"""<p>A model sorts machines into three risk levels. You have its predictions on a validation set.</p>{files(RP_FILE)}
      <h3>Your task</h3>
      <p>Save <code>metrics.csv</code> with two columns, <code>metric</code> and <code>value</code>, and these rows, rounded to 3 decimals:</p>
      {metric_rows([("accuracy", "The share of machines with the right level, as a fraction"),
                    ("macro_f1", "The F1 score of each of the three classes, averaged with equal weight"),
                    ("weighted_f1", "The F1 score of each class, averaged with the class's number of machines as its weight"),
                    ("recall_high", "The recall of the High class: of the machines that are High, the fraction predicted as High")])}""",
      solution=MCH + """
vals = [accuracy_score(y, p),
        f1_score(y, p, average='macro'),              # every class counts the same, however small
        f1_score(y, p, average='weighted'),           # each class counts by its size
        recall_score(y, p, average=None)[2]]          # average=None returns one recall per class, in label order
out = pd.DataFrame({'metric': ['accuracy', 'macro_f1', 'weighted_f1', 'recall_high'], 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""",
      oracle=o_multiclass, starter="import pandas as pd\nfrom sklearn.metrics import accuracy_score, f1_score, recall_score\n\n",
      hints=["f1_score(y, p) alone raises an error here: with three classes it has to be told how to average. Pass average='macro' or average='weighted'.",
             "recall_score(y, p, average=None) returns an array with one recall per class, in the order 0, 1, 2. High is the last one.",
             "Macro F1 comes out lower than weighted F1 when the small classes are the weak ones, which is the usual case."],
      wrong=[("micro", MCH + "vals = [accuracy_score(y, p), f1_score(y, p, average='micro'), f1_score(y, p, average='weighted'), recall_score(y, p, average=None)[2]]\n" + MCS),
             ("macro_twice", MCH + "vals = [accuracy_score(y, p), f1_score(y, p, average='macro'), f1_score(y, p, average='macro'), recall_score(y, p, average=None)[2]]\n" + MCS),
             ("precision_high", MCH + "vals = [accuracy_score(y, p), f1_score(y, p, average='macro'), f1_score(y, p, average='weighted'), precision_score(y, p, average=None)[2]]\n" + MCS),
             ("macro_recall", MCH + "vals = [accuracy_score(y, p), f1_score(y, p, average='macro'), f1_score(y, p, average='weighted'), recall_score(y, p, average='macro')]\n" + MCS)],
      notes="<p><code>classification_report(y, p, digits=3)</code> prints all of this at once: precision, recall, and F1 for each class, then the macro and weighted averages. Print it on the validation set before you tune a three-class model.</p>")


# ---- regression metrics ------------------------------------------------------------------------------
def rent_predictions():
    rng = np.random.default_rng(95008)
    n = 300
    rent = np.round(rng.lognormal(7.6, 0.35, n), 0)
    pred = np.round(rent * np.exp(rng.normal(0.02, 0.16, n)) + rng.normal(0, 60, n), 1)
    return pd.DataFrame({"unit_id": np.arange(61001, 61001 + n), "rent": rent, "predicted": pred})


RENT = rent_predictions()
RM = ["mae", "rmse", "r2"]
RMH = ("import numpy as np\nimport pandas as pd\nfrom sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score\n\n"
       "v = pd.read_csv('val_predictions.csv')\ny, p = v['rent'], v['predicted']\n")
RMS = long_save(RM, 3).replace("OUT", "'metrics.csv'")


def o_regression(d):
    v = d["val_predictions"]
    e = (v["rent"] - v["predicted"]).to_numpy(dtype=float)
    y = v["rent"].to_numpy(dtype=float)
    vals = [np.abs(e).mean(), (e ** 2).mean() ** 0.5, 1 - (e ** 2).sum() / ((y - y.mean()) ** 2).sum()]
    return pd.DataFrame({"metric": RM, "value": np.round(vals, 3)})


drill(table_task, id="d-regression-metrics", module=4, title="MAE, RMSE, and R squared", story="Rents", minutes=4,
      inputs={"val_predictions.csv": RENT}, output="metrics.csv", columns=["metric", "value"], key="metric", decimals={"value": 3}, what="metric",
      values_hint="RMSE is the square root of the mean squared error. Every metric takes the truth first and the prediction second, and R squared changes when you swap them.",
      desc=f"""<p>A model predicts monthly rents. You have its predictions on a validation set.</p>{files(("val_predictions.csv", ["unit_id", "rent", "predicted"], "<code>rent</code> is the truth and <code>predicted</code> is the model's answer."))}
      <h3>Your task</h3>
      <p>Save <code>metrics.csv</code> with two columns, <code>metric</code> and <code>value</code>, and these rows, rounded to 3 decimals:</p>
      {metric_rows([("mae", "The mean absolute error"), ("rmse", "The root mean squared error"), ("r2", "R squared, the coefficient of determination")])}""",
      solution=RMH + """
vals = [mean_absolute_error(y, p),
        np.sqrt(mean_squared_error(y, p)),       # the square root by hand: this line runs on every scikit-learn version
        r2_score(y, p)]                          # truth first: R squared is not symmetric
out = pd.DataFrame({'metric': ['mae', 'rmse', 'r2'], 'value': vals}).round(3)
out.to_csv('metrics.csv', index=False)
""",
      oracle=o_regression, starter="import numpy as np\nimport pandas as pd\nfrom sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score\n\n",
      hints=["mean_absolute_error(y, p) and r2_score(y, p) are one call each, with the truth first.",
             "For RMSE, take np.sqrt(mean_squared_error(y, p)).",
             "RMSE is never below MAE, and it grows faster when a few predictions miss by a lot. Use that as a check on your numbers."],
      wrong=[("mse", RMH + "vals = [mean_absolute_error(y, p), mean_squared_error(y, p), r2_score(y, p)]\n" + RMS),
             ("swapped", RMH + "vals = [mean_absolute_error(y, p), np.sqrt(mean_squared_error(y, p)), r2_score(p, y)]\n" + RMS),
             ("signed_error", RMH + "vals = [(p - y).mean(), np.sqrt(mean_squared_error(y, p)), r2_score(y, p)]\n" + RMS),
             ("correlation_squared", RMH + "vals = [mean_absolute_error(y, p), np.sqrt(mean_squared_error(y, p)), np.corrcoef(y, p)[0, 1] ** 2]\n" + RMS)],
      notes="<p>You can't see the platform's scikit-learn version before the test. <code>np.sqrt(mean_squared_error(y, p))</code> works on all of them. The argument <code>squared=False</code> is gone from recent versions, and <code>root_mean_squared_error</code> is missing from old ones.</p>")


# ---- a grid search --------------------------------------------------------------------------------------
GTRAIN = ex_drills.TRAIN
GNUM = ["tenure", "monthly_fee", "support_calls"]
KS = [1, 5, 15, 75, 399]


def o_grid(d):
    df = d["train"]
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
    auc = [cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k)), df[GNUM], df["churn"], cv=cv, scoring="roc_auc").mean()
           for k in KS]
    top = sorted(auc, reverse=True)
    assert top[0] - top[1] >= 0.003, "d-grid needs a clear winner"      # so that the best row is the same on every version
    return pd.DataFrame({"n_neighbors": KS, "mean_auc": np.round(auc, 3), "best": [int(a == top[0]) for a in auc]})


GH = ("import pandas as pd\nfrom sklearn.model_selection import GridSearchCV, StratifiedKFold\nfrom sklearn.neighbors import KNeighborsClassifier\n"
      "from sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\n\n"
      "df = pd.read_csv('train.csv')\nX, y = df[['tenure', 'monthly_fee', 'support_calls']], df['churn']\n")
GRUN = ("grid = GridSearchCV(__PIPE__, {'knn__n_neighbors': [1, 5, 15, 75, 399]}, cv=__FOLDS__, scoring=__SCORING__).fit(X, y)\n"
        "res = pd.DataFrame({'n_neighbors': [1, 5, 15, 75, 399], 'mean_auc': grid.cv_results_['mean_test_score'].round(3)})\n"
        "res['best'] = (res['n_neighbors'] == grid.best_params_['knn__n_neighbors']).astype(int)\nres.to_csv('grid.csv', index=False)\n")
G_PIPE = "Pipeline([('scale', StandardScaler()), ('knn', KNeighborsClassifier())])"
G_CV = "StratifiedKFold(n_splits=5, shuffle=True, random_state=0)"


def g_variant(pipe=G_PIPE, cv=G_CV, scoring="'roc_auc'"):
    return GH + GRUN.replace("__PIPE__", pipe).replace("__FOLDS__", cv).replace("__SCORING__", scoring)


drill(table_task, id="d-grid", module=4, title="Tune one setting with a grid search", story="Churn", minutes=6,
      inputs={"train.csv": GTRAIN}, output="grid.csv", columns=["n_neighbors", "mean_auc", "best"], key="n_neighbors",
      decimals={"mean_auc": 3}, ints=["n_neighbors", "best"], what="value of n_neighbors", order_hint="Keep the five values in the order of the grid.",
      values_hint="The scaler belongs inside the pipeline, the scoring is roc_auc, and the folds come from the StratifiedKFold the task gives.",
      desc=f"""{ex_drills.CSTORY}{files(ex_drills.CH_FILE)}
      <h3>Your task</h3>
      <p>Tune a k-nearest-neighbors model on the columns <code>tenure</code>, <code>monthly_fee</code>, and <code>support_calls</code>.</p>
      <ul><li>The model: a pipeline of <code>StandardScaler()</code> and <code>KNeighborsClassifier()</code>.</li>
      <li>The grid: <code>n_neighbors</code> of 1, 5, 15, 75, and 399.</li>
      <li>The search: <code>GridSearchCV</code> with <code>scoring='roc_auc'</code> and <code>cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=0)</code>.</li></ul>
      {spec([("n_neighbors", "whole number", "The value tried"), ("mean_auc", "number", "The mean ROC AUC over the five folds"),
             ("best", "whole number", "1 for the value the search picked, otherwise 0")],
            "Five rows, in the order of the grid.", "Round <code>mean_auc</code> to 3 decimals.")}
      <p>Save the table as <code>grid.csv</code>.</p>""",
      solution=GH + """
# Name the steps, so that the grid can reach a setting inside one: step name, two underscores, parameter name
pipe = Pipeline([('scale', StandardScaler()), ('knn', KNeighborsClassifier())])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
grid = GridSearchCV(pipe, {'knn__n_neighbors': [1, 5, 15, 75, 399]}, cv=cv, scoring='roc_auc').fit(X, y)

# cv_results_ holds one entry per setting, in the order of the grid
res = pd.DataFrame({'n_neighbors': [1, 5, 15, 75, 399], 'mean_auc': grid.cv_results_['mean_test_score'].round(3)})
res['best'] = (res['n_neighbors'] == grid.best_params_['knn__n_neighbors']).astype(int)
res.to_csv('grid.csv', index=False)
""",
      oracle=o_grid,
      starter="import pandas as pd\nfrom sklearn.model_selection import GridSearchCV, StratifiedKFold\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\n\n",
      hints=["Build the pipeline with named steps: Pipeline([('scale', StandardScaler()), ('knn', KNeighborsClassifier())]). The grid key is then 'knn__n_neighbors'.",
             "After grid.fit(X, y), grid.cv_results_['mean_test_score'] holds the mean score of each setting, in grid order, and grid.best_params_ holds the winner.",
             "The scaler sits inside the pipeline so that each fold is scaled with its own training rows. Scaling X once before the search leaks the validation rows into the scaler."],
      wrong=[("no_scaler", g_variant(pipe="Pipeline([('knn', KNeighborsClassifier())])")),
             ("accuracy", g_variant(scoring="'accuracy'")),
             ("default_folds", g_variant(cv="5"))],
      notes="<p>The same pattern tunes any model: <code>RandomForestClassifier</code> with <code>{'max_depth': [4, 8, None]}</code>, or a pipeline step with <code>{'step__parameter': [...]}</code>. After the search, <code>grid.best_estimator_</code> is already refit on all the rows, ready for <code>predict</code>.</p>")


# ---- feature importance ---------------------------------------------------------------------------------
IMP_F = ["usage_hours", "late_days", "tenure_months", "monthly_fee"]


def usage_churn():
    rng = np.random.default_rng(95012)
    n = 1500
    usage = np.round(rng.gamma(3, 6, n), 1)
    late = np.round(rng.gamma(2, 5, n), 1)
    tenure = np.round(rng.uniform(1, 72, n), 1)
    fee = np.round(rng.uniform(15, 110, n), 2)
    z = -0.1 - 0.22 * (usage - 18) + 0.12 * (late - 10) - 0.045 * (tenure - 36) + rng.normal(0, 0.5, n)
    y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    return pd.DataFrame({"customer_id": np.arange(70001, 70001 + n), "usage_hours": usage, "late_days": late,
                         "tenure_months": tenure, "monthly_fee": fee, "churn": y})


UC = usage_churn()


def o_importance(d):
    df = d["train"]
    runs = np.array([RandomForestClassifier(n_estimators=300, random_state=r).fit(df[IMP_F], df["churn"]).feature_importances_ for r in range(4)])
    imp = runs[0]
    order = np.argsort(-imp)
    assert np.abs(runs - imp).max() < 0.006, "d-importance: the importances move too much from one random stream to the next"
    assert (-np.diff(imp[order])).min() > 0.03, "d-importance: two features are too close to rank"
    return pd.DataFrame({"feature": [IMP_F[i] for i in order], "importance": np.round(imp[order], 2)})


IH = ("import pandas as pd\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.linear_model import LogisticRegression\n\n"
      "df = pd.read_csv('train.csv')\nfeatures = ['usage_hours', 'late_days', 'tenure_months', 'monthly_fee']\n")
IRUN = "m = RandomForestClassifier(n_estimators=300, random_state=0).fit(df[FEATS], df['churn'])\nout = pd.DataFrame({'feature': FEATS, 'importance': m.feature_importances_.round(2)})\n"
drill(table_task, id="d-importance", module=4, title="Which features matter", story="Churn", minutes=5,
      inputs={"train.csv": UC}, output="importance.csv", columns=["feature", "importance"], key="feature", decimals={"importance": 2},
      what="feature", order_hint="Sort by importance, largest first.",
      fewer="One row for each of the four features.", more="customer_id is an identifier, not a feature. Leave it out of the model.",
      values_hint="Fit the forest on the four feature columns only, and read feature_importances_, which lines up with the columns you fitted on.",
      desc=f"""<p>A streaming service wants to know what drives churn before it builds anything bigger.</p>{files(("train.csv", ["customer_id", "usage_hours", "late_days", "tenure_months", "monthly_fee", "churn"], "<code>churn</code> is 1 for a customer who left."))}
      <h3>Your task</h3>
      <p>Fit <code>RandomForestClassifier(n_estimators=300, random_state=0)</code> to predict <code>churn</code> from the four columns <code>usage_hours</code>, <code>late_days</code>, <code>tenure_months</code>, and <code>monthly_fee</code>. Then report the forest's importance of each feature.</p>
      {spec([("feature", "text", "The column's name"), ("importance", "number", "Its importance in the fitted forest")],
            "Sort by <code>importance</code>, largest first.", "Round <code>importance</code> to 2 decimals.")}
      <p>Save the table as <code>importance.csv</code>.</p>""",
      solution=IH.replace("from sklearn.linear_model import LogisticRegression\n", "") + """
model = RandomForestClassifier(n_estimators=300, random_state=0).fit(df[features], df['churn'])

# feature_importances_ has one number per fitted column, in the same order, and the numbers add up to 1
out = pd.DataFrame({'feature': features, 'importance': model.feature_importances_.round(2)})
out.sort_values('importance', ascending=False).to_csv('importance.csv', index=False)
""",
      oracle=o_importance, starter="import pandas as pd\nfrom sklearn.ensemble import RandomForestClassifier\n\n",
      hints=["Fit the forest on df[features] with the four names in a list. customer_id stays out.",
             "model.feature_importances_ is an array in the order of the columns you fitted on. Pair it with the list of names in a DataFrame.",
             "Round to 2 decimals and sort with ascending=False."],
      wrong=[("with_id", IH + "FEATS = ['customer_id'] + features\n" + IRUN + "out.sort_values('importance', ascending=False).to_csv('importance.csv', index=False)\n"),
             ("smallest_first", IH + "FEATS = features\n" + IRUN + "out.sort_values('importance').to_csv('importance.csv', index=False)\n"),
             ("percent", IH + "FEATS = features\n" + IRUN + "out['importance'] = (out['importance'] * 100).round(2)\nout.sort_values('importance', ascending=False).to_csv('importance.csv', index=False)\n"),
             ("coefficients", IH + "m = LogisticRegression(max_iter=5000).fit(df[features], df['churn'])\nout = pd.DataFrame({'feature': features, 'importance': abs(m.coef_[0]).round(2)})\nout.sort_values('importance', ascending=False).to_csv('importance.csv', index=False)\n")],
      notes="<p>A forest's importance says how much a column helped the splits. It has no sign, so it doesn't say whether more usage means more churn or less. "
            "A column that the target does not depend on, <code>monthly_fee</code> here, still gets a share, because a deep tree splits on noise too. "
            "For a linear model, the same question is answered by the coefficients of standardized features: <code>model.coef_</code>.</p>")


# ---- clustering -------------------------------------------------------------------------------------------
def shoppers():
    rng = np.random.default_rng(95020)
    groups = [(260, 3.0, 0.8, 62, 22, 0.15, 0.06), (170, 9.5, 1.3, 48, 20, 0.30, 0.08), (90, 4.0, 1.0, 55, 21, 0.82, 0.07)]
    parts = []
    for n, vm, vs, bm, bs, om, osd in groups:
        parts.append(pd.DataFrame({"visits_per_month": np.round(np.clip(rng.normal(vm, vs, n), 0.2, None), 1),
                                   "avg_basket": np.round(np.clip(rng.normal(bm, bs, n), 5, None), 2),
                                   "online_share": np.round(np.clip(rng.normal(om, osd, n), 0, 1), 2)}))
    df = pd.concat(parts, ignore_index=True).sample(frac=1, random_state=1).reset_index(drop=True)
    df.insert(0, "shopper_id", np.arange(9001, 9001 + len(df)))
    return df


SHOP = shoppers()
SF = ["visits_per_month", "avg_basket", "online_share"]


def o_segments(d):
    """A different start for the centers has to find the same three groups, or the answer would depend on the random stream."""
    df = d["shoppers"]
    z = (df[SF] - df[SF].mean()) / df[SF].std(ddof=0)
    found = []
    for rs in (3, 11, 29):
        lab = KMeans(n_clusters=3, n_init=10, random_state=rs).fit_predict(z)
        g = df.assign(lab=lab).groupby("lab").agg(shoppers=("shopper_id", "size"), avg_basket=("avg_basket", "mean"))
        g = g.sort_values("shoppers", ascending=False).reset_index(drop=True)
        found.append(g)
    assert all(found[0]["shoppers"].tolist() == f["shoppers"].tolist() for f in found), "d-kmeans: the clusters depend on the start"
    assert found[0]["shoppers"].diff().abs().min() > 20, "d-kmeans: two clusters are too close in size to rank"
    g = found[0]
    return pd.DataFrame({"segment": [1, 2, 3], "shoppers": g["shoppers"], "avg_basket": g["avg_basket"].round(2)})


KH = ("import pandas as pd\nfrom sklearn.cluster import KMeans\nfrom sklearn.preprocessing import StandardScaler\n\n"
      "s = pd.read_csv('shoppers.csv')\ncols = ['visits_per_month', 'avg_basket', 'online_share']\n")
KSAVE = ("g = s.groupby('cluster').agg(shoppers=('shopper_id', 'size'), avg_basket=(BASKET, 'mean')).sort_values('shoppers', ascending=False).reset_index()\n"
         "g['segment'] = SEGMENT\ng['avg_basket'] = g['avg_basket'].round(2)\ng.sort_values('segment')[['segment', 'shoppers', 'avg_basket']].to_csv('segments.csv', index=False)\n")
K_OK = KSAVE.replace("BASKET", "'avg_basket'").replace("SEGMENT", "range(1, 4)")
drill(table_task, id="d-kmeans", module=4, title="Cluster, then describe", story="Shoppers", minutes=6,
      inputs={"shoppers.csv": SHOP}, output="segments.csv", columns=["segment", "shoppers", "avg_basket"], key="segment",
      decimals={"avg_basket": 2}, ints=["segment", "shoppers"], what="segment", order_hint="Sort by segment, 1 first.",
      values_hint="Scale the three columns before KMeans, or the column with the largest numbers decides the clusters. Number the segments by size, not by the label KMeans gave.",
      desc=f"""<p>A grocer wants to split its shoppers into three groups by how they shop. There is no target column: the groups have to come from the data.</p>{files(("shoppers.csv", ["shopper_id", "visits_per_month", "avg_basket", "online_share"], "<code>online_share</code> is the fraction of the shopper's orders placed online."))}
      <h3>Your task</h3>
      <ol><li>Standardize <code>visits_per_month</code>, <code>avg_basket</code>, and <code>online_share</code> with <code>StandardScaler</code>.</li>
      <li>Cluster the scaled columns with <code>KMeans(n_clusters=3, n_init=10, random_state=0)</code>.</li>
      <li>Describe each cluster. The labels that KMeans gives are arbitrary, so number the clusters by size: segment 1 is the largest.</li></ol>
      {spec([("segment", "whole number", "1 for the largest cluster, 2 for the next, 3 for the smallest"), ("shoppers", "whole number", "The shoppers in the cluster"),
             ("avg_basket", "number", "The mean of the original, unscaled <code>avg_basket</code> in the cluster")],
            "Three rows, sorted by <code>segment</code>.", "Round <code>avg_basket</code> to 2 decimals.")}
      <p>Save the table as <code>segments.csv</code>.</p>""",
      solution=KH + """
# KMeans measures distances, so a column in tens (the basket) would outweigh a column between 0 and 1. Scale first.
z = StandardScaler().fit_transform(s[cols])
s['cluster'] = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(z)

# Describe the clusters on the original columns, then number them by size
g = s.groupby('cluster').agg(shoppers=('shopper_id', 'size'), avg_basket=('avg_basket', 'mean'))
g = g.sort_values('shoppers', ascending=False).reset_index(drop=True)
g['segment'] = range(1, 4)
g['avg_basket'] = g['avg_basket'].round(2)
g[['segment', 'shoppers', 'avg_basket']].to_csv('segments.csv', index=False)
""",
      oracle=o_segments, starter="import pandas as pd\nfrom sklearn.cluster import KMeans\nfrom sklearn.preprocessing import StandardScaler\n\n",
      hints=["z = StandardScaler().fit_transform(s[cols]) gives the scaled columns. There is no train and test here, so fit_transform on all rows is right.",
             "KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(z) returns a label of 0, 1, or 2 for each shopper. Store it as a column.",
             "Group by the label, count the shoppers, and average the original avg_basket. Sort by the count, largest first, and number the rows 1 to 3."],
      wrong=[("not_scaled", KH + "s['cluster'] = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(s[cols])\n" + K_OK),
             ("label_as_segment", KH + "s['cluster'] = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(StandardScaler().fit_transform(s[cols]))\n"
              + KSAVE.replace("BASKET", "'avg_basket'").replace("SEGMENT", "g['cluster'] + 1")),
             ("scaled_basket", KH + "z = StandardScaler().fit_transform(s[cols])\ns['cluster'] = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(z)\ns['zb'] = z[:, 1]\n"
              + KSAVE.replace("BASKET", "'zb'").replace("SEGMENT", "range(1, 4)")),
             ("four_clusters", KH + "s['cluster'] = KMeans(n_clusters=4, n_init=10, random_state=0).fit_predict(StandardScaler().fit_transform(s[cols]))\n"
              + KSAVE.replace("BASKET", "'avg_basket'").replace("SEGMENT", "range(1, 5)"))],
      notes="<p>Pass <code>n_init</code> yourself. Its default changed between scikit-learn versions, and the old one prints a warning. "
            "To choose the number of clusters when the task doesn't give it, compare <code>silhouette_score(z, labels)</code> from <code>sklearn.metrics</code> for a few values and keep the highest.</p>")


# ---- text features ------------------------------------------------------------------------------------------
PHRASES = {
    "billing": ["I was charged twice for my subscription", "the invoice shows the wrong price", "please refund the payment on my card",
                "my discount was not applied at renewal", "there is an extra fee on my statement", "I need a receipt for the last payment",
                "the renewal price went up without notice", "my card was billed after I cancelled", "the refund has not reached my bank",
                "why is there a second charge this month"],
    "delivery": ["the parcel has not arrived", "tracking says delivered but nothing is at my door", "the courier left the package at the wrong address",
                 "the box arrived damaged", "shipping is a week late", "the driver never came", "one item is missing from the package",
                 "can you change the delivery address", "the package is stuck at the depot", "I paid for express shipping and it came late"],
    "technical": ["the app crashes when I open it", "I get an error on the login screen", "the page keeps loading and then freezes",
                  "the update broke the sync", "the password reset link does not work", "the browser shows a blank screen",
                  "the install fails with an error code", "the app is very slow since the update", "notifications stopped working on my phone",
                  "the video player shows a black screen"],
    "account": ["please change the email on my profile", "I want to close my account", "how do I delete my data",
                "I cannot verify my phone number", "my username is wrong in the settings", "please merge my two accounts",
                "update the name on my profile", "where are the privacy settings", "someone else is using my account",
                "I want to change my username"],
}
SMALL_TALK = ["hello team", "thanks for your help", "this is the second time I am writing", "I have been a customer for years", "please reply soon",
              "it happened again yesterday", "I already tried twice", "can someone call me", "this is urgent", "I am not happy about this",
              "my order was placed last week", "the app told me to contact support"]
CATS = list(PHRASES)
T_BAR = 0.80


def tickets(seed=95030, n=700):
    rng = np.random.default_rng(seed)
    rows = []
    for i in range(n):
        c = CATS[rng.choice(4, p=[.34, .28, .22, .16])]
        bits = [PHRASES[c][int(rng.integers(0, 10))]]
        if rng.random() < 0.35:
            bits.append(PHRASES[c][int(rng.integers(0, 10))])
        if rng.random() < 0.45:                                       # a sentence about something else: tickets wander
            bits.append(PHRASES[CATS[int(rng.integers(0, 4))]][int(rng.integers(0, 10))])
        for _ in range(int(rng.integers(0, 3))):
            bits.append(SMALL_TALK[int(rng.integers(0, len(SMALL_TALK)))])
        order = rng.permutation(len(bits))
        rows.append((81001 + i, ". ".join(bits[j][0].upper() + bits[j][1:] for j in order) + ".", c))
    return pd.DataFrame(rows, columns=["ticket_id", "text", "category"])


TICKETS = tickets()
T_TRAIN, T_TEST = TICKETS.iloc[:560].reset_index(drop=True), TICKETS.iloc[560:].reset_index(drop=True)
T_ACC = f"Accuracy on the hidden test labels is at least {T_BAR:.2f}"
T_ROWS = "One row per test ticket, in the order of test.csv"
T_KNOWN = "Every category is one of the four names"

TFIDF_GRADER = code(f"""
    import numpy as np
    import pandas as pd

    BAR = {T_BAR}
    ACC, ROWS, KNOWN = {T_ACC!r}, {T_ROWS!r}, {T_KNOWN!r}
    NAMES = {CATS!r}


    def grade(c):
        c.plan('predictions.csv is saved in the task folder',
               'predictions.csv has no index column',
               'Columns are ticket_id and category, in that order',
               ROWS,
               KNOWN,
               (ACC, True))
        got = c.output('predictions.csv')
        if got is None:
            return
        if not c.columns('Columns are ticket_id and category, in that order', got, ['ticket_id', 'category']):
            return
        truth = c.secret('truth.csv')
        same = len(got) == len(truth) and bool((pd.to_numeric(got['ticket_id'], errors='coerce').to_numpy() == truth['ticket_id'].to_numpy()).all())
        if not c.check(ROWS, same, f'test.csv has {{len(truth):,}} tickets and predictions.csv has {{len(got):,}} rows, or the ticket_id values are out of order.',
                       "Predict on test.csv and keep its rows as they are."):
            return
        odd = sorted(set(map(str, got['category'])) - set(NAMES))
        if not c.check(KNOWN, not odd, 'These values are not category names: ' + ', '.join(odd[:4]) + '.',
                       'Save the names that the model predicts, as they are spelled in train.csv.'):
            return
        acc = float((got['category'].astype(str).to_numpy() == truth['category'].to_numpy()).mean())
        c.note(f'Accuracy {{acc:.3f}} (bar {{BAR:.2f}}).')
        c.check(ACC, acc >= BAR, f'Accuracy is {{acc:.3f}}.',
                'Turn the text into word weights with TfidfVectorizer and fit a LogisticRegression on them, both inside one pipeline.')
""")

TH = "import pandas as pd\n\ntr = pd.read_csv('train.csv')\nte = pd.read_csv('test.csv')\n"
DRILLS.append(dict(
    id="d-tfidf", module=4, title="Words as features", story="Support tickets", minutes=6, drill=True,
    inputs={"train.csv": csv_text(T_TRAIN), "test.csv": csv_text(T_TEST[["ticket_id", "text"]])},
    outputs=["predictions.csv"], hidden={"truth.csv": csv_text(T_TEST[["ticket_id", "category"]])}, expect=[], align=None,
    desc=html(f"""<p>A support desk wants to route each new ticket to the right team. The only feature is the text of the ticket.</p>
    {files(("train.csv", ["ticket_id", "text", "category"], "<code>category</code> is billing, delivery, technical, or account."),
           ("test.csv", ["ticket_id", "text"]))}
    <h3>Your task</h3>
    <p>Predict <code>category</code> for every ticket in <code>test.csv</code>. A model can't read text, so turn it into numbers first: <code>TfidfVectorizer</code> from <code>sklearn.feature_extraction.text</code> makes one column per word. Any classifier can follow it.</p>
    <p>The bar is an accuracy of at least {T_BAR:.2f} on the test tickets.</p>
    <p>Save <code>predictions.csv</code> with the columns {cols("ticket_id", "category")}, one row per test ticket, in the order of <code>test.csv</code>.</p>"""),
    starter="import pandas as pd\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import make_pipeline\n\n",
    solution=code("""
        import pandas as pd
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.linear_model import LogisticRegression
        from sklearn.pipeline import make_pipeline

        tr = pd.read_csv('train.csv')
        te = pd.read_csv('test.csv')

        # The vectorizer learns its vocabulary from train only, because it sits inside the pipeline.
        # It takes one column of text, a Series, not a DataFrame.
        model = make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=1000))
        model.fit(tr['text'], tr['category'])

        out = pd.DataFrame({'ticket_id': te['ticket_id'], 'category': model.predict(te['text'])})
        out.to_csv('predictions.csv', index=False)
    """),
    grader=TFIDF_GRADER,
    hints=["make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=1000)) is the whole model.",
           "Fit it on tr['text'], a single column. Passing tr[['text']], a DataFrame, makes the vectorizer read the column name as the only document.",
           "model.predict(te['text']) returns the category names. Put them next to te['ticket_id'] and save with index=False."],
    variants=[
        dict(name="most_common", hint="", fails=[T_ACC], code=code(TH + "pd.DataFrame({'ticket_id': te['ticket_id'], 'category': tr['category'].mode()[0]}).to_csv('predictions.csv', index=False)\n")),
        dict(name="text_length", hint="", fails=[T_ACC], code=TH + code("""
            from sklearn.tree import DecisionTreeClassifier
            m = DecisionTreeClassifier(max_depth=4, random_state=0).fit(tr['text'].str.len().to_frame(), tr['category'])
            pd.DataFrame({'ticket_id': te['ticket_id'], 'category': m.predict(te['text'].str.len().to_frame())}).to_csv('predictions.csv', index=False)
        """)),
        dict(name="codes", hint="", fails=[T_KNOWN], code=TH + code("""
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.linear_model import LogisticRegression
            from sklearn.pipeline import make_pipeline
            y = tr['category'].astype('category').cat.codes
            m = make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=1000)).fit(tr['text'], y)
            pd.DataFrame({'ticket_id': te['ticket_id'], 'category': m.predict(te['text'])}).to_csv('predictions.csv', index=False)
        """)),
        dict(name="shuffled", hint="", fails=[T_ROWS], code=TH + code("""
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.linear_model import LogisticRegression
            from sklearn.pipeline import make_pipeline
            m = make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=1000)).fit(tr['text'], tr['category'])
            te = te.sort_values('text')
            pd.DataFrame({'ticket_id': te['ticket_id'], 'category': m.predict(te['text'])}).to_csv('predictions.csv', index=False)
        """)),
        dict(name="no_id", hint="", fails=["Columns are ticket_id and category, in that order"], code=code(TH + "pd.DataFrame({'category': ['billing'] * len(te)}).to_csv('predictions.csv', index=False)\n")),
    ],
    oracle=None,
    notes=("<p>When a table has a text column next to numeric ones, give the text its own branch of a <code>ColumnTransformer</code>: "
           "<code>('text', TfidfVectorizer(), 'notes')</code>, with the column name as a plain string, not a list. "
           "<code>CountVectorizer</code> works the same way with raw counts, and <code>TfidfVectorizer(ngram_range=(1, 2))</code> adds pairs of words.</p>")))


def exercises():
    return DRILLS
