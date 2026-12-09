"""Mock test 4, "the examiner's cut": the four questions a setter would write for a fresh story.

Mocks 1 to 3 follow the shape of the question set that candidates described in 2026. The invite of December 2026 says the
assessment was updated, so this mock keeps the four skills and the output mechanics and changes the recipe inside each one:

1. analysis: a share of entities, a median, a count of missing values, a correlation, and a join before a group maximum;
2. querying: a nested JSON lookup, timestamps inside a date window, the latest record per machine, a count with zeros,
   a sentinel for "never", and a mean that stays empty when there is nothing to average;
3. cleaning: a category typed by hand, a missing flag before the fill, robust scaling, one-hot with train's levels;
4. model: three classes scored by macro F1, with one text column left to encode.

The story, the data, and the wording are this site's own. Nothing here comes from a real test.
"""
import csv
import io
import json

import numpy as np
import pandas as pd

from common import code, cols, csv_text, file_list, html, read_csv_text, schema
from tabletask import table_task

TODAY = "2025-09-30"
MODELS = ["Atlas 300", "Atlas 500", "Boreal X", "Cobalt 2", "Delta Press", "Echo Mill"]
MODEL_P = [.22, .18, .16, .17, .12, .15]
MODEL_KW = dict(zip(MODELS, [30, 30, 45, 45, 60, 60]))                   # two models per power class,
MODEL_EFFECT = dict(zip(MODELS, [-1.6, 1.4, 1.8, -1.2, 2.2, -0.4]))       # with opposite records: power can't stand in for the model
COUNTRIES = ["Indonesia", "Malaysia", "Singapore", "Thailand", "Vietnam"]
COUNTRY_P = [.24, .22, .14, .2, .2]
PLANTS = [("P01", "Batam North", "Indonesia", "Batam", 6), ("P02", "Cikarang", "Indonesia", "Bekasi", 9),
          ("P03", "Surabaya East", "Indonesia", "Surabaya", 4), ("P04", "Penang Bay", "Malaysia", "George Town", 7),
          ("P05", "Johor Works", "Malaysia", "Johor Bahru", 5), ("P06", "Tuas", "Singapore", "Singapore", 8),
          ("P07", "Rayong", "Thailand", "Rayong", 10), ("P08", "Chonburi", "Thailand", "Chonburi", 6),
          ("P09", "Bac Ninh", "Vietnam", "Bac Ninh", 7), ("P10", "Binh Duong", "Vietnam", "Thu Dau Mot", 5),
          ("P11", "Klang Valley", "Malaysia", "Shah Alam", 4)]
CRIT = ["low", "medium", "high"]
RISK = {"Low": 0, "Medium": 1, "High": 2}
COLLECT_COLS = ["machine_id", "plant_country", "model", "power_kw", "age_days", "avg_temp_30d", "max_vibration",
                "last_load_pct", "corrective_orders_90d", "days_since_last_order", "criticality", "risk_level"]
ONEHOT = [f"plant_country_{c}" for c in COUNTRIES]
PROCESSED_COLS = ["machine_id", "model", "power_kw", "age_days", "avg_temp_30d", "max_vibration", "last_load_pct",
                  "corrective_orders_90d", "days_since_last_order", "criticality", "risk_level", "temp_missing"] + ONEHOT
SENSOR_FILES = ["sensor_2025_07.csv", "sensor_2025_08.csv", "sensor_2025_09.csv"]
F1_BASE, F1_BAR = 0.50, 0.75
MODEL_SEED = 84040


def zs(x):
    x = np.asarray(x, dtype=float)
    return (x - x.mean()) / x.std()


def _risk(rng, model, age, temp, vib, load, corrective, crit, noise=0.7, shares=(0.56, 0.29)):
    """Low, Medium, or High, from a score with noise, so no model is perfect. The machine's model matters a lot."""
    cc = np.array([CRIT.index(c) for c in crit])
    me = np.array([MODEL_EFFECT[m] for m in model])
    rough = ((vib > np.quantile(vib, .7)) & (load > 75)).astype(float)
    z = (1.0 * zs(np.log(vib)) + 0.7 * zs(temp) + 0.75 * np.minimum(corrective, 4) + 0.45 * cc + 0.9 * me + 0.35 * zs(age)
         + 1.1 * rough + rng.normal(0, noise, len(age)))
    q1, q2 = np.quantile(z, [shares[0], shares[0] + shares[1]])
    return np.where(z < q1, "Low", np.where(z < q2, "Medium", "High"))


# ================================================================ data
def _table(seed, n, start_id, countries=COUNTRIES, country_p=COUNTRY_P):
    """A machine-level table in the collected format."""
    rng = np.random.default_rng(seed)
    model = rng.choice(MODELS, n, p=MODEL_P)
    power = np.round(np.array([MODEL_KW[m] for m in model]) * np.exp(rng.normal(0, 0.2, n)), 1)
    age = np.clip(np.round(rng.gamma(2.2, 900, n)), 30, 7000).astype(int)
    vib = np.round(np.exp(rng.normal(1.25, 0.38, n) + 0.00006 * age), 2)
    temp = np.round(58 + 5.5 * rng.normal(0, 1, n) + 0.0012 * age + 2.5 * zs(np.log(vib)), 2)       # rough machines run hot
    load = np.round(np.clip(rng.normal(68, 14, n), 20, 100), 1)
    corrective = rng.poisson(np.clip(0.25 + 0.00018 * age + 0.12 * (vib - 3.5), 0.05, None))
    since = np.round(rng.gamma(1.6, 55, n)).astype(int)
    since[rng.random(n) < 0.07] = -1
    crit = rng.choice(CRIT, n, p=[.4, .38, .22])
    risk = _risk(rng, model, age, temp, vib, load, corrective, crit)
    return pd.DataFrame({
        "machine_id": np.arange(start_id, start_id + n), "plant_country": rng.choice(countries, n, p=country_p),
        "model": model, "power_kw": power, "age_days": age, "avg_temp_30d": temp, "max_vibration": vib,
        "last_load_pct": load, "corrective_orders_90d": corrective, "days_since_last_order": since,
        "criticality": crit, "risk_level": risk})


def _raw(seed, n, start_id):
    """machines.csv, plants.json, three monthly sensor files, and work_orders.csv.

    The traps are in the data on purpose: machines listed in no particular order, machines that were taken out of service
    and still have readings and orders, machines with no September temperature, machines with no work order, readings late
    on the last day, and orders on both edges of the 90-day window.
    """
    rng = np.random.default_rng(seed)
    today = pd.Timestamp(TODAY)
    ids = np.arange(start_id, start_id + n)
    gone = np.arange(start_id - 30, start_id - 10)                  # taken out of service: not in machines.csv
    model = rng.choice(MODELS, n, p=MODEL_P)
    power = np.round(np.array([MODEL_KW[m] for m in model]) * np.exp(rng.normal(0, 0.2, n)), 1)
    age = np.clip(np.round(rng.gamma(2.2, 900, n)), 30, 7000).astype(int)
    crit = rng.choice(CRIT, n, p=[.4, .38, .22])
    vib_level = np.exp(rng.normal(1.0, 0.35, n) + 0.00006 * age)
    temp_level = 58 + 5.5 * rng.normal(0, 1, n) + 0.0012 * age + 2.5 * zs(np.log(vib_level))       # rough machines run hot
    fail = np.clip(0.25 + 0.00018 * age + 0.12 * (vib_level * 1.3 - 3.5), 0.05, None)
    load_level = np.clip(rng.normal(68, 9, n), 35, 95)
    risk = _risk(rng, model, age, temp_level, vib_level * 1.3, load_level, rng.poisson(fail), crit)
    plant_ids = [p[0] for p in PLANTS]
    machines = pd.DataFrame({
        "machine_id": ids, "plant_id": rng.choice(plant_ids, n), "model": model,
        "installed_on": (today - pd.to_timedelta(age, unit="D")).strftime("%Y-%m-%d"), "power_kw": power,
        "criticality": crit, "risk_level": risk})
    plants = json.dumps([{"plant_id": p, "name": name, "location": {"country": country, "city": city}, "lines": lines}
                         for p, name, country, city, lines in PLANTS], indent=1)

    # ---- sensor readings: about one reading every four days, at a random time of day
    days = pd.date_range("2025-07-01", TODAY, freq="D")
    sept = days >= pd.Timestamp("2025-09-01")
    picks = rng.choice(n, 44, replace=False)
    offline = set(ids[picks[:8]].tolist())                          # no reading at all in September
    blind = set(ids[picks[8:12]].tolist())                          # September readings, none with a temperature
    last_day = set(ids[picks[12:44]].tolist())                      # a reading on the last day of the data
    rows = []
    levels = {int(i): (temp_level[k], vib_level[k], load_level[k]) for k, i in enumerate(ids)}
    for g in gone:
        levels[int(g)] = (float(rng.normal(64, 5)), float(np.exp(rng.normal(1.2, 0.3))), float(rng.normal(66, 8)))
    for mid, (t0, v0, l0) in levels.items():
        take = rng.random(len(days)) < 0.26
        if mid in offline:
            take &= ~sept
        if mid in last_day:
            take[-1] = True
        if not take.any():
            take[int(rng.integers(0, 60))] = True
        for d in days[take]:
            stamp = d + pd.Timedelta(seconds=int(rng.integers(600, 86000)))
            t = round(float(t0 + rng.normal(0, 2.5)), 1)
            if rng.random() < 0.04 or (mid in blind and d >= pd.Timestamp("2025-09-01")):
                t = np.nan
            rows.append((mid, stamp, t, round(float(v0 * np.exp(rng.normal(0, 0.18))), 2),
                         round(float(np.clip(l0 + rng.normal(0, 11), 20, 100)), 1)))
    s = pd.DataFrame(rows, columns=["machine_id", "read_at", "temperature_c", "vibration_mm_s", "load_pct"])
    s = s.sample(frac=1, random_state=7).reset_index(drop=True)      # in no order: the latest reading is not the last row
    s.insert(0, "reading_id", np.arange(900001, 900001 + len(s)))
    s["month"] = s["read_at"].dt.strftime("%Y_%m")
    s["read_at"] = s["read_at"].dt.strftime("%Y-%m-%d %H:%M:%S")
    files = {f"sensor_{m}.csv": csv_text(s.loc[s["month"] == m].drop(columns="month")) for m in ("2025_07", "2025_08", "2025_09")}

    # ---- work orders over the last two years
    rest = np.setdiff1d(ids, ids[picks])
    quiet = set(rng.choice(rest, 14, replace=False).tolist())        # machines with no work order at all
    orders = []
    rate = dict(zip(ids.tolist(), fail.tolist()))
    for mid in ids.tolist() + gone.tolist():
        if mid in quiet:
            continue
        f = rate.get(mid, 0.6)
        for _ in range(1 + rng.poisson(1.2 + 3.0 * f)):
            back = int(min(720, rng.gamma(1.4, 170)))
            corrective = rng.random() < np.clip(f / (f + 0.9), 0.15, 0.7)
            orders.append((mid, back, "Corrective" if corrective else "Preventive",
                           round(float(rng.gamma(2.0, 6.0 if corrective else 1.5)), 1)))
    edge = [i for i in rest.tolist() if i not in quiet][:9]
    orders += [(edge[0], 89, "Corrective", 7.5), (edge[1], 89, "Corrective", 3.0), (edge[2], 89, "Preventive", 1.5),   # 3 July: inside
               (edge[3], 90, "Corrective", 11.0), (edge[4], 90, "Corrective", 4.5),                                      # 2 July: outside
               (edge[5], 0, "Corrective", 9.0), (edge[6], 0, "Preventive", 2.0), (edge[7], 0, "Corrective", 6.5),       # today
               (edge[8], 0, "Preventive", 1.0)]
    w = pd.DataFrame(orders, columns=["machine_id", "back", "kind", "downtime_hours"])
    w["opened_on"] = (today - pd.to_timedelta(w["back"], unit="D")).dt.strftime("%Y-%m-%d")
    w["cost"] = np.round(w["downtime_hours"] * rng.uniform(80, 240, len(w)) + rng.uniform(50, 400, len(w)), 2)
    w = w.sample(frac=1, random_state=11).reset_index(drop=True)
    w.insert(0, "order_id", np.arange(40001, 40001 + len(w)))
    work = w[["order_id", "machine_id", "opened_on", "kind", "downtime_hours", "cost"]]
    machines = machines.sample(frac=1, random_state=13).reset_index(drop=True)       # no particular order
    return {"machines.csv": csv_text(machines), "plants.json": plants, **files, "work_orders.csv": csv_text(work)}


def make_analyze():
    return _raw(84001, 260, 6001)


def make_collect():
    return _raw(84002, 330, 7001)


SPELL = {"low": ["low", "Low", "LOW", "low "], "medium": ["medium", "Medium", "MEDIUM", " medium", "med", "Med"],
         "high": ["high", "High", "HIGH", " High "]}


def make_process():
    """70/30 split. Temperatures have gaps, criticality is typed by hand, and test holds a country that train never saw."""
    for seed in range(84101, 84500):
        rng = np.random.default_rng(seed)
        t = _table(seed, 1200, 8001)
        t.loc[rng.choice(len(t), 110, replace=False), "avg_temp_30d"] = np.nan
        t["criticality"] = [SPELL[c][int(rng.integers(0, len(SPELL[c])))] for c in t["criticality"]]
        idx = rng.permutation(len(t))
        tr, te = t.iloc[idx[:840]].copy(), t.iloc[idx[840:]].copy()
        te.loc[te.index[rng.choice(len(te), 11, replace=False)], "plant_country"] = "Philippines"
        both = pd.concat([tr, te])
        med = [round(float(d["avg_temp_30d"].median()), 3) for d in (tr, te, both)]
        iqr = [float(d["age_days"].quantile(.75) - d["age_days"].quantile(.25)) for d in (tr, te, both)]
        mid = [float(d["age_days"].median()) for d in (tr, te, both)]
        if len(set(med)) == 3 and len(set(iqr)) == 3 and len(set(mid)) == 3 and te["avg_temp_30d"].isna().sum() >= 25:
            return {"data/train.csv": csv_text(tr), "data/test.csv": csv_text(te)}
    raise AssertionError("no seed separates the train statistics from the test and pooled ones")


def processed(tr, parts):
    """The processing of the third task, in pandas and NumPy only, applied to frames in the collected format."""
    clean = lambda s: s.str.strip().str.lower().replace({"med": "medium"})
    fill = float(np.nanmedian(tr["avg_temp_30d"].to_numpy(dtype=float)))
    q1, q2, q3 = np.percentile(tr["age_days"].to_numpy(dtype=float), [25, 50, 75])
    out = []
    for df in parts:
        d = df.copy()
        d["criticality"] = clean(d["criticality"]).map({c: i for i, c in enumerate(CRIT)}).astype(int)
        d["temp_missing"] = d["avg_temp_30d"].isna().astype(int)
        d["avg_temp_30d"] = d["avg_temp_30d"].fillna(fill)
        d["age_days"] = ((d["age_days"] - q2) / (q3 - q1)).round(4)
        if "risk_level" in d:
            d["risk_level"] = d["risk_level"].map(RISK).astype(int)
        for c in COUNTRIES:
            d[f"plant_country_{c}"] = (d["plant_country"] == c).astype(int)
        out.append(d[[c for c in PROCESSED_COLS if c in d.columns]])
    return out


def make_model(seed=MODEL_SEED, n=8000):
    rng = np.random.default_rng(seed + 1)
    t = _table(seed, n, 50001)
    t.loc[rng.choice(n, int(0.06 * n), replace=False), "avg_temp_30d"] = np.nan
    a, b = int(.70 * n), int(.85 * n)
    tr, va, te = processed(t.iloc[:a], [t.iloc[:a], t.iloc[a:b], t.iloc[b:]])
    inputs = {"data/train.csv": csv_text(tr), "data/val.csv": csv_text(va), "data/test.csv": csv_text(te.drop(columns="risk_level"))}
    hidden = {"truth.csv": csv_text(te[["machine_id", "risk_level"]])}
    return inputs, hidden


RAW_FILES = file_list(
    ("machines.csv", ["machine_id", "plant_id", "model", "installed_on", "power_kw", "criticality", "risk_level"],
     "One row per machine in service, in no particular order. <code>risk_level</code> is Low, Medium, or High."),
    ("plants.json", ["plant_id", "name", "location", "lines"],
     "A list of plants. <code>location</code> is a nested object with <code>country</code> and <code>city</code>."),
    ("sensor_2025_07.csv", ["reading_id", "machine_id", "read_at", "temperature_c", "vibration_mm_s", "load_pct"],
     "Also <code>sensor_2025_08.csv</code> and <code>sensor_2025_09.csv</code>, with the same columns. <code>read_at</code> is a timestamp such as 2025-09-30 14:05:00. Some temperatures are missing. The rows are in no order."),
    ("work_orders.csv", ["order_id", "machine_id", "opened_on", "kind", "downtime_hours", "cost"],
     "<code>kind</code> is Preventive or Corrective."))
RAW_NOTE = "<p>Some readings and work orders belong to machines that were taken out of service. Those machines are not in <code>machines.csv</code>.</p>"


# ================================================================ task 1: the analysis
INSIGHTS = ["machines_with_corrective_share", "median_corrective_downtime", "missing_temperature_readings",
            "temp_vibration_corr", "hottest_plant_avg_temp"]


def rows_table(rows):
    body = "".join(f"<tr><td><code>{n}</code></td><td>{m}</td></tr>" for n, m in rows)
    return f'<table class="schema"><thead><tr><th>insight_type</th><th>value</th></tr></thead><tbody>{body}</tbody></table>'


def oracle_analyze(texts):
    """Plain Python, no pandas."""
    rd = lambda name: list(csv.DictReader(io.StringIO(texts[name])))
    machines, orders = rd("machines.csv"), rd("work_orders.csv")
    readings = [r for name in SENSOR_FILES for r in rd(name)]
    known = {m["machine_id"]: m["plant_id"] for m in machines}
    hit = {o["machine_id"] for o in orders if o["kind"] == "Corrective"} & set(known)
    down = sorted(float(o["downtime_hours"]) for o in orders if o["kind"] == "Corrective")
    half = len(down) // 2
    median = down[half] if len(down) % 2 else (down[half - 1] + down[half]) / 2
    missing = sum(r["temperature_c"] == "" for r in readings)
    both = [(float(r["temperature_c"]), float(r["vibration_mm_s"])) for r in readings if r["temperature_c"] != ""]
    mx, my = sum(a for a, _ in both) / len(both), sum(b for _, b in both) / len(both)
    cov = sum((a - mx) * (b - my) for a, b in both)
    corr = cov / (sum((a - mx) ** 2 for a, _ in both) * sum((b - my) ** 2 for _, b in both)) ** 0.5
    per_plant = {}
    for r in readings:
        if r["machine_id"] in known and r["temperature_c"] != "":
            per_plant.setdefault(known[r["machine_id"]], []).append(float(r["temperature_c"]))
    values = [100 * len(hit) / len(machines), median, missing, corr, max(sum(v) / len(v) for v in per_plant.values())]
    return pd.DataFrame({"insight_type": INSIGHTS, "value": [round(float(v), 2) for v in values]})


A_HEAD = ("import pandas as pd\n\nmachines = pd.read_csv('machines.csv')\norders = pd.read_csv('work_orders.csv')\n"
          "sensors = pd.concat([pd.read_csv(f'sensor_2025_{m}.csv') for m in ('07', '08', '09')], ignore_index=True)\n"
          "one = pd.read_csv('sensor_2025_09.csv')\n"
          "corrective = orders[orders['kind'] == 'Corrective']\n"
          "known = sensors.merge(machines[['machine_id', 'plant_id']], on='machine_id')\n")
A_OK = ["machines['machine_id'].isin(corrective['machine_id']).mean() * 100",
        "corrective['downtime_hours'].median()",
        "sensors['temperature_c'].isna().sum()",
        "sensors['temperature_c'].corr(sensors['vibration_mm_s'])",
        "known.groupby('plant_id')['temperature_c'].mean().max()"]
A_SAVE = ("out = pd.DataFrame({'insight_type': " + repr(INSIGHTS) + ", 'value': values})\n"
          "out['value'] = out['value'].astype(float).round(2)\nout.to_csv('analysis_results.csv', index=False)\n")


def a_variant(i, wrong):
    vals = list(A_OK)
    vals[i] = wrong
    return A_HEAD + "values = [" + ", ".join(vals) + "]\n" + A_SAVE


ANALYZE = table_task(
    id="m4-analyze", module=1, title="Summarize the maintenance data", story="Machines", minutes=15,
    inputs=make_analyze(), output="analysis_results.csv", columns=["insight_type", "value"], key="insight_type",
    decimals={"value": 2}, what="insight", fewer="Each of the five insights needs its own row.",
    more="Write each insight once, with the names spelled as in the task.",
    values_hint="Read the definition of each insight again: which rows it counts, what it divides by, and whether it covers all three sensor files.",
    desc=f"""<p>A manufacturer wants to know which machines are likely to break down. You have its records up to 30 September 2025. Start with a short analysis.</p>
    <h3>Files</h3>
    {RAW_FILES}
    {RAW_NOTE}
    <h3>Your task</h3>
    <p>Save <code>analysis_results.csv</code> in the task folder. It has two columns, <code>insight_type</code> and <code>value</code>, and one row for each of these insights:</p>
    {rows_table([("machines_with_corrective_share", "The percentage of the machines in <code>machines.csv</code> that have at least one Corrective work order"),
                 ("median_corrective_downtime", "The median <code>downtime_hours</code> of the Corrective work orders"),
                 ("missing_temperature_readings", "The number of readings, in all three sensor files together, that have no temperature"),
                 ("temp_vibration_corr", "The Pearson correlation between <code>temperature_c</code> and <code>vibration_mm_s</code>, over the readings in all three files that have both"),
                 ("hottest_plant_avg_temp", "The mean <code>temperature_c</code> of each plant, over the readings of its machines in <code>machines.csv</code>. Report the highest of these plant means")])}
    <p>Round every value to 2 decimals. A percentage is a number from 0 to 100, with no percent sign. The rows can be in any order.</p>""",
    solution=A_HEAD.replace("one = pd.read_csv('sensor_2025_09.csv')\n", "") + """
results = {
    # a share of machines, not of orders: is each listed machine among the ones with a Corrective order?
    'machines_with_corrective_share': machines['machine_id'].isin(corrective['machine_id']).mean() * 100,
    'median_corrective_downtime': corrective['downtime_hours'].median(),
    'missing_temperature_readings': sensors['temperature_c'].isna().sum(),
    # corr() skips the rows where either value is missing
    'temp_vibration_corr': sensors['temperature_c'].corr(sensors['vibration_mm_s']),
    # the inner merge keeps only the readings of machines that are still listed
    'hottest_plant_avg_temp': known.groupby('plant_id')['temperature_c'].mean().max(),
}
out = pd.DataFrame({'insight_type': list(results), 'value': list(results.values())})
out['value'] = out['value'].astype(float).round(2)
out.to_csv('analysis_results.csv', index=False)
""",
    oracle=oracle_analyze, oracle_texts=True,
    hints=["Stack the three sensor files with pd.concat before you count anything about readings. Keep the Corrective orders in their own frame.",
           "The first insight is a share of machines: machines['machine_id'].isin(corrective['machine_id']).mean() * 100. A machine with no orders still counts in the total.",
           "For the plant means, merge the readings with machines.csv on machine_id, group by plant_id, take the mean temperature, then the max. Series.corr skips missing values on its own."],
    wrong=[("share_of_orders", a_variant(0, "(orders['kind'] == 'Corrective').mean() * 100")),
           ("machines_with_orders", a_variant(0, "corrective['machine_id'].nunique() / orders['machine_id'].nunique() * 100")),
           ("unlisted_machines", a_variant(0, "corrective['machine_id'].nunique() / len(machines) * 100")),
           ("mean_downtime", a_variant(1, "corrective['downtime_hours'].mean()")),
           ("all_orders_median", a_variant(1, "orders['downtime_hours'].median()")),
           ("one_file_missing", a_variant(2, "one['temperature_c'].isna().sum()")),
           ("machine_means", a_variant(3, "sensors.groupby('machine_id')['temperature_c'].mean().corr(sensors.groupby('machine_id')['vibration_mm_s'].mean())")),
           ("hottest_machine", a_variant(4, "known.groupby('machine_id')['temperature_c'].mean().max()")),
           ("overall_mean", a_variant(4, "known['temperature_c'].mean()")),
           ("fraction", a_variant(0, "machines['machine_id'].isin(corrective['machine_id']).mean()"))],
    notes=("<p>Five insights, five different tools: a share of entities with <code>isin</code>, a median, a count of missing values, "
           "a correlation, and a merge before a group maximum. The mocks before this one ask mostly for means, shares, and counts. "
           "A fresh question set can ask for any summary statistic, so read each definition for its denominator and its rows.</p>"),
)


# ================================================================ task 2: collection
def oracle_collect(inputs):
    """Plain Python with dates from the standard library."""
    from datetime import date, datetime
    today = date(2025, 9, 30)
    rd = lambda name: list(csv.DictReader(io.StringIO(inputs[name])))
    country = {p["plant_id"]: p["location"]["country"] for p in json.loads(inputs["plants.json"])}
    readings = {}
    for name in SENSOR_FILES:
        for r in rd(name):
            readings.setdefault(r["machine_id"], []).append(r)
    orders = {}
    for o in rd("work_orders.csv"):
        orders.setdefault(o["machine_id"], []).append(o)
    rows = []
    for m in rd("machines.csv"):
        mine = readings.get(m["machine_id"], [])
        sept = [float(r["temperature_c"]) for r in mine if r["read_at"][:7] == "2025-09" and r["temperature_c"] != ""]
        latest = max(mine, key=lambda r: datetime.strptime(r["read_at"], "%Y-%m-%d %H:%M:%S"))
        opened = [date.fromisoformat(o["opened_on"]) for o in orders.get(m["machine_id"], [])]
        recent = [o for o in orders.get(m["machine_id"], [])
                  if o["kind"] == "Corrective" and 0 <= (today - date.fromisoformat(o["opened_on"])).days <= 89]
        rows.append((int(m["machine_id"]), country[m["plant_id"]], m["model"], float(m["power_kw"]),
                     (today - date.fromisoformat(m["installed_on"])).days,
                     round(sum(sept) / len(sept), 2) if sept else np.nan,
                     max(float(r["vibration_mm_s"]) for r in mine), float(latest["load_pct"]), len(recent),
                     (today - max(opened)).days if opened else -1, m["criticality"], m["risk_level"]))
    return {"collected.csv": pd.DataFrame(rows, columns=COLLECT_COLS)}


COLLECT_DESC = html(f"""
<p>The manufacturer wants one table with a row for each machine, built from six files. The data was collected up to 30 September 2025. Treat 30 September 2025 as today when you compute a time feature.</p>
<h3>Files</h3>
{RAW_FILES}
{RAW_NOTE}
<h3>Your task</h3>
<p>Save <code>collected.csv</code> in the task folder. It has one row for each machine in <code>machines.csv</code>, in the same order, and these columns, in this order:</p>
{schema([("machine_id", "int", "Machine identifier"),
         ("plant_country", "str", "Country of the machine's plant, from <code>plants.json</code>"),
         ("model", "str", "Machine model"),
         ("power_kw", "float", "Rated power"),
         ("age_days", "int", "Days from <code>installed_on</code> to today"),
         ("avg_temp_30d", "float", "Mean <code>temperature_c</code> over the machine's readings in the last 30 days of the data: 1 September 2025 to 30 September 2025, both days included. Rounded to 2 decimals. Empty when the machine has no reading with a temperature in that window"),
         ("max_vibration", "float", "Highest <code>vibration_mm_s</code> over all of the machine's readings, in all three files"),
         ("last_load_pct", "float", "<code>load_pct</code> of the machine's latest reading, by <code>read_at</code>"),
         ("corrective_orders_90d", "int", "Corrective work orders opened in the last 90 days: 3 July 2025 to 30 September 2025, both days included. 0 if there are none"),
         ("days_since_last_order", "int", "Days from the machine's most recent work order of any kind to today. -1 if the machine has no work order"),
         ("criticality", "str", "As in <code>machines.csv</code>"),
         ("risk_level", "str", "Low, Medium, or High")])}
<p>Every machine in <code>machines.csv</code> has at least one reading.</p>
""")

COLLECT_SOLUTION = code("""
    import json

    import pandas as pd

    today = pd.Timestamp('2025-09-30')
    machines = pd.read_csv('machines.csv', parse_dates=['installed_on'])
    orders = pd.read_csv('work_orders.csv', parse_dates=['opened_on'])
    sensors = pd.concat([pd.read_csv(f'sensor_2025_{m}.csv', parse_dates=['read_at']) for m in ('07', '08', '09')],
                        ignore_index=True)

    # 1 The lookup: flatten the nested JSON, so that location.country is a column
    with open('plants.json') as f:
        plants = pd.json_normalize(json.load(f))
    plants = plants.rename(columns={'location.country': 'plant_country'})[['plant_id', 'plant_country']]

    # 2 One row per machine from the readings. Compare dates, not timestamps: a reading at 14:05 on the last day counts.
    day = sensors['read_at'].dt.normalize()
    recent = sensors[(day >= '2025-09-01') & (day <= today)]
    avg_temp = recent.groupby('machine_id')['temperature_c'].mean().round(2).rename('avg_temp_30d')
    max_vib = sensors.groupby('machine_id')['vibration_mm_s'].max().rename('max_vibration')
    latest = sensors.sort_values('read_at').groupby('machine_id').tail(1)
    last_load = latest.set_index('machine_id')['load_pct'].rename('last_load_pct')

    # 3 One row per machine from the work orders
    in_90 = orders[(orders['kind'] == 'Corrective') & (orders['opened_on'] >= today - pd.Timedelta(days=89))]
    corrective = in_90.groupby('machine_id').size().rename('corrective_orders_90d')
    since = (today - orders.groupby('machine_id')['opened_on'].max()).dt.days.rename('days_since_last_order')

    # 4 Left-join everything onto machines, which keeps its rows and their order
    out = machines.merge(plants, on='plant_id', how='left')
    for part in (avg_temp, max_vib, last_load, corrective, since):
        out = out.merge(part.reset_index(), on='machine_id', how='left')
    out['age_days'] = (today - out['installed_on']).dt.days
    out['corrective_orders_90d'] = out['corrective_orders_90d'].fillna(0).astype(int)
    out['days_since_last_order'] = out['days_since_last_order'].fillna(-1).astype(int)      # avg_temp_30d stays empty

    cols = ['machine_id', 'plant_country', 'model', 'power_kw', 'age_days', 'avg_temp_30d', 'max_vibration',
            'last_load_pct', 'corrective_orders_90d', 'days_since_last_order', 'criticality', 'risk_level']
    out[cols].to_csv('collected.csv', index=False)
""")

C_INT = "ID, day, and count columns are whole numbers"
C_COUNTRY = "plant_country comes from the nested location in plants.json"
C_AGE = "age_days counts the days from installed_on to 30 September 2025"
C_TEMP = "avg_temp_30d is the mean temperature of 1 to 30 September, and empty when there is none"
C_VIB = "max_vibration is the highest vibration in all three files"
C_LOAD = "last_load_pct is the load of the latest reading"
C_CORR = "corrective_orders_90d counts the Corrective orders from 3 July to 30 September"
C_SINCE = "days_since_last_order counts from the latest order of any kind, with -1 for none"
C_ORDER = "Rows are in the order of machines.csv"
C_ROWS = "One row per machine"

COLLECT_GRADER = code(f"""
    import numpy as np
    import pandas as pd

    COLS = {COLLECT_COLS!r}
    INT, COUNTRY, AGE, TEMP = {C_INT!r}, {C_COUNTRY!r}, {C_AGE!r}, {C_TEMP!r}
    VIB, LOAD, CORR, SINCE, ORDER, ROWS = {C_VIB!r}, {C_LOAD!r}, {C_CORR!r}, {C_SINCE!r}, {C_ORDER!r}, {C_ROWS!r}


    def grade(c):
        c.plan('collected.csv is saved in the task folder',
               'collected.csv has no index column',
               'Columns match the spec, in order',
               ROWS,
               INT,
               (COUNTRY, True),
               (AGE, True),
               (TEMP, True),
               (VIB, True),
               (LOAD, True),
               (CORR, True),
               (SINCE, True),
               ('The machine columns are unchanged', True),
               ORDER)
        raw = c.output('collected.csv')
        if raw is None:
            return
        if not c.columns('Columns match the spec, in order', raw, COLS):
            return
        exp = c.expected('collected.csv')
        got = c.rows(ROWS, raw, exp, 'machine_id', what='machine',
                     fewer='An inner join drops the machines that have no work order or no September reading. Left-join onto machines.',
                     more='Aggregate the readings and the orders to one row per machine first, then left-join onto machines. Some readings belong to machines that are no longer listed.')
        if got is None:
            return
        c.integers(INT, got, ['machine_id', 'age_days', 'corrective_orders_90d', 'days_since_last_order'],
                   hint='A machine with no match has a missing value after the left join, which turns the column into floats. Fill with 0 or -1 as the task says, then cast to int.')
        pairs = [('collected.csv', got, exp)]
        k = 'machine_id'
        c.values(COUNTRY, pairs, ['plant_country'], key=k,
                 hint="pd.json_normalize(json.load(f)) turns the nested object into a column named location.country. Join it on plant_id.")
        c.values(AGE, pairs, ['age_days'], key=k, hint="(pd.Timestamp('2025-09-30') - installed_on).dt.days")
        c.values(TEMP, pairs, ['avg_temp_30d'], key=k, decimals={{'avg_temp_30d': 2}},
                 hint='Keep the readings dated 1 to 30 September, whatever their time of day, and average the temperature per machine. Leave the value empty for a machine with none: do not fill it with 0.')
        c.values(VIB, pairs, ['max_vibration'], key=k, hint='Stack the three sensor files, then take the max per machine.')
        c.values(LOAD, pairs, ['last_load_pct'], key=k,
                 hint='Sort the readings by read_at and keep the last row of each machine. The files are in no order, so the last row of a file is not the latest reading.')
        c.values(CORR, pairs, ['corrective_orders_90d'], key=k,
                 hint='Count only the orders whose kind is Corrective and whose opened_on is 3 July 2025 or later. Machines with none get 0.')
        c.values(SINCE, pairs, ['days_since_last_order'], key=k,
                 hint='Take the latest opened_on per machine over every kind of order, subtract it from today, and give -1 to a machine with no order.')
        c.values('The machine columns are unchanged', pairs, ['model', 'power_kw', 'criticality', 'risk_level'], key=k)
        c.order(ORDER, raw, exp, 'machine_id', hint='Left joins onto machines.csv keep its order. Leave the result unsorted.')
""")


def _collect_variant(files="('07', '08', '09')", window="(day >= '2025-09-01') & (day <= today)", temp_fill="",
                     latest="sensors.sort_values('read_at').groupby('machine_id').tail(1)",
                     kind="(orders['kind'] == 'Corrective') & ", start="today - pd.Timedelta(days=89)", how="left",
                     fill_count=".fillna(0).astype(int)", fill_since=".fillna(-1).astype(int)", today="pd.Timestamp('2025-09-30')",
                     index=", index=False", order="", country="location.country"):
    return code(f"""
import json
import pandas as pd
today = {today}
machines = pd.read_csv('machines.csv', parse_dates=['installed_on'])
orders = pd.read_csv('work_orders.csv', parse_dates=['opened_on'])
sensors = pd.concat([pd.read_csv(f'sensor_2025_{{m}}.csv', parse_dates=['read_at']) for m in {files}], ignore_index=True)
plants = pd.json_normalize(json.load(open('plants.json'))).rename(columns={{'{country}': 'plant_country'}})[['plant_id', 'plant_country']]
day = sensors['read_at'].dt.normalize()
recent = sensors[{window}]
avg_temp = recent.groupby('machine_id')['temperature_c'].mean().round(2).rename('avg_temp_30d')
max_vib = sensors.groupby('machine_id')['vibration_mm_s'].max().rename('max_vibration')
latest = {latest}
last_load = latest.set_index('machine_id')['load_pct'].rename('last_load_pct')
in_90 = orders[{kind}(orders['opened_on'] >= {start})]
corrective = in_90.groupby('machine_id').size().rename('corrective_orders_90d')
since = (today - orders.groupby('machine_id')['opened_on'].max()).dt.days.rename('days_since_last_order')
out = machines.merge(plants, on='plant_id', how='left')
for part in (avg_temp, max_vib, last_load):
    out = out.merge(part.reset_index(), on='machine_id', how='left')
for part in (corrective, since):
    out = out.merge(part.reset_index(), on='machine_id', how='{how}')
out['age_days'] = (today - out['installed_on']).dt.days
out['corrective_orders_90d'] = out['corrective_orders_90d']{fill_count}
out['days_since_last_order'] = out['days_since_last_order']{fill_since}
{temp_fill}
out = out{order}
cols = ['machine_id', 'plant_country', 'model', 'power_kw', 'age_days', 'avg_temp_30d', 'max_vibration',
        'last_load_pct', 'corrective_orders_90d', 'days_since_last_order', 'criticality', 'risk_level']
out[cols].to_csv('collected.csv'{index})
""")


H_STAMP = ("A reading at 14:05 on 30 September is later than the timestamp 2025-09-30 00:00, so comparing read_at with the date drops it. "
           "Compare the date part: read_at.dt.normalize() or read_at.dt.date.")
COLLECT_VARIANTS = [
    dict(name="one_file", hint="You read one of the three sensor files. Stack all three with pd.concat before you aggregate.",
         code=_collect_variant(files="('09',)"), fails=[C_VIB, C_LOAD]),
    dict(name="timestamp_edge", hint=H_STAMP,
         code=_collect_variant(window="(sensors['read_at'] >= '2025-09-01') & (sensors['read_at'] <= today)"), fails=[C_TEMP]),
    dict(name="all_readings", hint="That is the mean over every reading. The task asks for the readings of 1 to 30 September only.",
         code=_collect_variant(window="day <= today"), fails=[C_TEMP]),
    dict(name="temp_zero", hint="A machine with no September temperature keeps an empty value here. Filling with 0 invents a reading of 0 degrees.",
         code=_collect_variant(temp_fill="out['avg_temp_30d'] = out['avg_temp_30d'].fillna(0)"), fails=[C_TEMP]),
    dict(name="highest_load", hint="That is the highest load of the machine. The task asks for the load of its latest reading: sort by read_at, then keep the last row per machine.",
         code=_collect_variant(latest="sensors.sort_values('load_pct').groupby('machine_id').tail(1)"), fails=[C_LOAD]),
    dict(name="file_order", hint="The files are in no order, so the last row of a machine is not its latest reading. Sort by read_at first.",
         code=_collect_variant(latest="sensors.groupby('machine_id').tail(1)"), fails=[C_LOAD]),
    dict(name="any_kind", hint="You counted every kind of work order. Keep the rows where kind is Corrective.",
         code=_collect_variant(kind=""), fails=[C_CORR]),
    dict(name="ninety_one_days", hint="The window starts on 3 July 2025. Both edges count, so the start is today minus 89 days.",
         code=_collect_variant(start="today - pd.Timedelta(days=90)"), fails=[C_CORR]),
    dict(name="no_fill", hint="", code=_collect_variant(fill_count="", fill_since=""), fails=[C_INT, C_CORR, C_SINCE]),
    dict(name="since_zero", hint="A machine with no work order gets -1, not 0. A 0 means that an order was opened today.",
         code=_collect_variant(fill_since=".fillna(0).astype(int)"), fails=[C_SINCE]),
    dict(name="inner_join", hint="", code=_collect_variant(how="inner"), fails=[C_ROWS]),
    dict(name="clock_today", hint="", code=_collect_variant(today="pd.Timestamp.now().normalize()"), fails=[C_AGE, C_CORR, C_SINCE]),
    dict(name="city", hint="That is the plant's city. The task asks for the country.",
         code=_collect_variant(country="location.city"), fails=[C_COUNTRY]),
    dict(name="index_saved", hint="", code=_collect_variant(index=""), fails=["collected.csv has no index column"]),
    dict(name="sorted_by_id", hint="", code=_collect_variant(order=".sort_values('machine_id')"), fails=[C_ORDER]),
]


# ================================================================ task 3: processing
def oracle_process(inputs):
    tr, te = read_csv_text(inputs["data/train.csv"]), read_csv_text(inputs["data/test.csv"])
    a, b = processed(tr, [tr, te])
    return {"processed_train.csv": a, "processed_test.csv": b}


PROCESS_DESC = html(f"""
<p>This dataset has the format of the table you built in the collection task. The values are different, so you can't reuse your earlier answer. It is split into a train set (70%) and a test set (30%).</p>
<p>In this export, <code>criticality</code> was typed by hand. The same level appears in different cases, with stray spaces, and <code>medium</code> is sometimes shortened to <code>med</code>.</p>
<h3>Files</h3>
{file_list(("data/train.csv", COLLECT_COLS), ("data/test.csv", ["the same columns"]))}
<h3>Your task</h3>
<ol>
<li>Clean <code>criticality</code>: remove the spaces around each value, write it in lower case, and read <code>med</code> as <code>medium</code>. Then replace it with an integer by level: low 0, medium 1, high 2.</li>
<li>Add <code>temp_missing</code>: 1 where <code>avg_temp_30d</code> is missing, otherwise 0. Then fill the missing values of <code>avg_temp_30d</code> with the median of the train set.</li>
<li>Scale <code>age_days</code> the robust way: subtract the train median, then divide by the train interquartile range, which is the 75th percentile minus the 25th (pandas default quantiles, as <code>RobustScaler</code> computes them). Round the result to 4 decimals.</li>
<li>One-hot encode <code>plant_country</code>. Learn the levels from the train set. Name the new columns <code>plant_country_&lt;level&gt;</code>, with levels in alphabetical order, holding the integers 0 and 1. A level that the train set never saw gets 0 in every one of these columns. Drop the original column.</li>
<li>Replace <code>risk_level</code> with a number: Low becomes 0, Medium 1, and High 2.</li>
</ol>
<p>The saved files have these columns, in this order: {cols(*PROCESSED_COLS)}.</p>
<p>Don't let information from the test set leak into the train set. Keep every row and the row order. Leave <code>model</code> as text. Save the results in the task folder as <code>processed_train.csv</code> and <code>processed_test.csv</code>.</p>
""")

PROCESS_SOLUTION = code("""
    import pandas as pd

    train = pd.read_csv('data/train.csv')
    test = pd.read_csv('data/test.csv')

    # Every number below is learned from train and used for both files
    temp_fill = train['avg_temp_30d'].median()
    age_mid = train['age_days'].median()
    age_iqr = train['age_days'].quantile(0.75) - train['age_days'].quantile(0.25)
    levels = sorted(train['plant_country'].unique())


    def process(df):
        df = df.copy()
        # 1 Text typed by hand: strip, lower, fix the short form, then map by level
        crit = df['criticality'].str.strip().str.lower().replace({'med': 'medium'})
        df['criticality'] = crit.map({'low': 0, 'medium': 1, 'high': 2}).astype(int)
        # 2 Flag first, then fill. After the fill there is nothing left to flag.
        df['temp_missing'] = df['avg_temp_30d'].isna().astype(int)
        df['avg_temp_30d'] = df['avg_temp_30d'].fillna(temp_fill)
        # 3 Robust scaling
        df['age_days'] = ((df['age_days'] - age_mid) / age_iqr).round(4)
        # 4 One column per level that train has. A level train never saw matches none of them.
        for level in levels:
            df[f'plant_country_{level}'] = (df['plant_country'] == level).astype(int)
        df = df.drop(columns='plant_country')
        # 5 Map the target by hand: an alphabetical encoder would put High first
        df['risk_level'] = df['risk_level'].map({'Low': 0, 'Medium': 1, 'High': 2})
        return df


    process(train).to_csv('processed_train.csv', index=False)
    process(test).to_csv('processed_test.csv', index=False)
""")

P_INT = "criticality, risk_level, temp_missing, and the one-hot columns hold whole numbers"
P_CRIT = "criticality is cleaned and coded low 0, medium 1, high 2"
P_FLAG = "temp_missing marks the rows whose temperature was missing"
P_TEMP = "avg_temp_30d is filled with the train median"
P_AGE = "age_days is scaled with the train median and interquartile range, rounded to 4 decimals"
P_HOT = "plant_country is one-hot encoded with the levels of train"
P_RISK = "risk_level is 0 for Low, 1 for Medium, and 2 for High"
P_COLS = "Columns match the spec, in order"
P_REST = "The other columns are untouched"

PROCESS_GRADER = code(f"""
    import numpy as np
    import pandas as pd

    FILES = ['processed_train.csv', 'processed_test.csv']
    HOT = {ONEHOT!r}
    INT, CRIT, FLAG, TEMP = {P_INT!r}, {P_CRIT!r}, {P_FLAG!r}, {P_TEMP!r}
    AGE, ONEHOT, RISK, COLS, REST = {P_AGE!r}, {P_HOT!r}, {P_RISK!r}, {P_COLS!r}, {P_REST!r}


    def grade(c):
        c.plan('processed_train.csv is saved in the task folder',
               'processed_train.csv has no index column',
               'processed_test.csv is saved in the task folder',
               'processed_test.csv has no index column',
               COLS,
               'Rows and row order are unchanged',
               INT,
               (CRIT, True),
               (FLAG, True),
               (TEMP, True),
               (AGE, True),
               (ONEHOT, True),
               (RISK, True),
               (REST, True))
        pairs = c.frames(FILES, COLS, 'Rows and row order are unchanged', 'machine_id',
                         cols_hint='Drop plant_country, and append temp_missing and then one column per country found in train, in alphabetical order. '
                                   'A country that only the test set has gets no column.')
        if pairs is None:
            return
        whole = ['criticality', 'risk_level', 'temp_missing'] + HOT
        bad = [f'{{rel}}: {{col}} is {{got[col].dtype}}' for rel, got, _ in pairs for col in whole
               if not pd.api.types.is_integer_dtype(got[col])]
        c.check(INT, not bad, 'These columns should hold whole numbers. ' + '. '.join(bad[:4]) + '.',
                'A value that the mapping does not know becomes missing, and a missing value turns the column into floats or text. '
                'Clean the text before you map it, and save 0 and 1, not True and False.')
        k = 'machine_id'
        c.values(CRIT, pairs, ['criticality'], key=k,
                 hint="Chain .str.strip().str.lower(), replace med with medium, then map low, medium, and high to 0, 1, and 2.")
        c.values(FLAG, pairs, ['temp_missing'], key=k,
                 hint='Build the flag from isna() before you fill the column. After the fill, no value is missing.')
        c.values(TEMP, pairs, ['avg_temp_30d'], key=k,
                 hint='Take the median of avg_temp_30d in train and fill both files with that one number.')
        c.values(AGE, pairs, ['age_days'], key=k, decimals={{'age_days': 4}},
                 hint='Subtract the train median and divide by the train 75th percentile minus the train 25th. Then round to 4 decimals.')
        c.values(ONEHOT, pairs, HOT, key=k,
                 hint='Make one 0-or-1 column per country in train. A test row from a country that train never saw has 0 in all of them.')
        c.values(RISK, pairs, ['risk_level'], key=k, hint='Map the three names by hand: Low to 0, Medium to 1, High to 2.')
        c.values(REST, pairs, ['machine_id', 'model', 'power_kw', 'max_vibration', 'last_load_pct',
                               'corrective_orders_90d', 'days_since_last_order'], key=k,
                 hint='Transform only the columns the task names.')
""")


def _process_variant(src_tr="train", src_te="train", clean=".str.strip().str.lower().replace({'med': 'medium'})",
                     crit_cast=".astype(int)", flag_first=True, center="median()", spread="q(s, .75) - q(s, .25)",
                     rounding=".round(4)", levels_tr="train", levels_te="train", risk="{'Low': 0, 'Medium': 1, 'High': 2}",
                     hot_cast=".astype(int)"):
    flag = "    df['temp_missing'] = df['avg_temp_30d'].isna().astype(int)\n"
    fill = "    df['avg_temp_30d'] = df['avg_temp_30d'].fillna(src['avg_temp_30d'].median())\n"
    return code(f"""
import pandas as pd
train = pd.read_csv('data/train.csv'); test = pd.read_csv('data/test.csv')
both = pd.concat([train, test])
q = lambda s, p: s.quantile(p)
def process(df, src, lev):
    df = df.copy()
    df['criticality'] = df['criticality']{clean}.map({{'low': 0, 'medium': 1, 'high': 2}}){crit_cast}
{flag + fill if flag_first else fill + flag}    s = src['age_days']
    df['age_days'] = ((df['age_days'] - s.{center}) / ({spread})){rounding}
    for level in sorted(lev['plant_country'].unique()):
        df[f'plant_country_{{level}}'] = (df['plant_country'] == level){hot_cast}
    df = df.drop(columns='plant_country')
    df['risk_level'] = df['risk_level'].map({risk})
    return df
process(train, {src_tr}, {levels_tr}).to_csv('processed_train.csv', index=False)
process(test, {src_te}, {levels_te}).to_csv('processed_test.csv', index=False)
""")


H_LEAK = "These numbers use the test rows. Learn the median, the quartiles, and the levels from train only."
H_OWN = "The test set was processed with its own statistics. Reuse the numbers learned from train."
PROCESS_VARIANTS = [
    dict(name="fit_on_all", hint=H_LEAK, code=_process_variant(src_tr="both", src_te="both"), fails=[P_TEMP, P_AGE]),
    dict(name="test_own_stats", hint=H_OWN, code=_process_variant(src_te="test"), fails=[P_TEMP, P_AGE]),
    dict(name="no_clean", hint="", code=_process_variant(clean="", crit_cast=""), fails=[P_INT, P_CRIT]),
    dict(name="no_strip", hint="", code=_process_variant(clean=".str.lower().replace({'med': 'medium'})", crit_cast=""), fails=[P_INT, P_CRIT]),
    dict(name="med_unmapped", hint="", code=_process_variant(clean=".str.strip().str.lower()", crit_cast=""), fails=[P_INT, P_CRIT]),
    dict(name="flag_after_fill", hint="Every flag is 0: the column was filled before the flag was built. Flag first, then fill.",
         code=_process_variant(flag_first=False), fails=[P_FLAG]),
    dict(name="mean_and_std", hint="That is standard scaling. The robust way subtracts the median and divides by the interquartile range.",
         code=_process_variant(center="mean()", spread="s.std(ddof=0)"), fails=[P_AGE]),
    dict(name="median_and_std", hint="The center is right. Divide by the interquartile range, the 75th percentile minus the 25th, not by the standard deviation.",
         code=_process_variant(spread="s.std(ddof=0)"), fails=[P_AGE]),
    dict(name="no_round", hint="The numbers are right. Round age_days to 4 decimals.", code=_process_variant(rounding=""), fails=[P_AGE]),
    dict(name="test_levels", hint="", code=_process_variant(levels_te="test"), fails=[P_COLS]),
    dict(name="risk_alphabetical", hint="risk_level is coded in alphabetical order, which puts High first. The task wants Low 0, Medium 1, High 2.",
         code=_process_variant(risk="{'High': 0, 'Low': 1, 'Medium': 2}"), fails=[P_RISK]),
    dict(name="true_false", hint="", code=_process_variant(hot_cast=""), fails=[P_INT]),
]


# ================================================================ task 4: the model
M_CLASSES = "All three classes appear in the predictions"
M_BASE = f"Macro F1 on the hidden test labels is at least {F1_BASE:.2f}"
M_FULL = f"Macro F1 on the hidden test labels is at least {F1_BAR:.2f}"
MODEL_COLS = [c for c in PROCESSED_COLS]

MODEL_DESC = html(f"""
<p>This dataset has the format of the files you saved in the processing task. The values are different.</p>
<p>The data is split three ways: a train set with 70% of the rows, a validation set with 15%, and a test set with 15%. The test set has no <code>risk_level</code> column. It is used to score your model on unseen data.</p>
<h3>Files</h3>
{file_list(("data/train.csv", MODEL_COLS), ("data/val.csv", ["the same columns"]),
           ("data/test.csv", ["the same columns without <code>risk_level</code>"]))}
<p><code>model</code> is still text: the processing task left it as it was.</p>
<h3>Your task</h3>
<p>Predict <code>risk_level</code> for every machine in <code>data/test.csv</code>: 0 for Low, 1 for Medium, and 2 for High. This is a free-form task: use any model and any of pandas, NumPy, and scikit-learn.</p>
<p>About half of the machines are Low and few are High, and the maintenance team cares about each level equally. So the metric is the macro F1 score: the F1 of each of the three classes, averaged with equal weight. The bar on the test set is a macro F1 of at least {F1_BAR:.2f}.</p>
<p>Save your predictions in the task folder as <code>predictions.csv</code>, one row per test row in the same order, with this format:</p>
<pre class="sample">risk_level
0
2
1
0</pre>
""")

MODEL_SOLUTION = code("""
    import pandas as pd
    from sklearn.compose import ColumnTransformer
    from sklearn.ensemble import HistGradientBoostingClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import classification_report, f1_score
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import OneHotEncoder, StandardScaler

    # 1 Load, name the target, sort the features into text and numbers
    train = pd.read_csv('data/train.csv')
    val = pd.read_csv('data/val.csv')
    test = pd.read_csv('data/test.csv')
    target = 'risk_level'
    cat = ['model']
    num = [c for c in test.columns if c not in cat + ['machine_id']]


    def prep(scale):
        \"\"\"One-hot the text column inside the pipeline, so that train, val, and test get the same columns.\"\"\"
        return ColumnTransformer([('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), cat),
                                  ('num', StandardScaler() if scale else 'passthrough', num)])


    # 2 Two model families, compared by macro F1 on validation
    models = {
        'logit': make_pipeline(prep(True), LogisticRegression(max_iter=2000, class_weight='balanced')),
        'boost': make_pipeline(prep(False), HistGradientBoostingClassifier(random_state=42, class_weight='balanced')),
    }
    best = None
    for name, model in models.items():
        model.fit(train[cat + num], train[target])
        score = f1_score(val[target], model.predict(val[cat + num]), average='macro')
        print(f'{name}: validation macro F1 {score:.3f}')
        if best is None or score > best[1]:
            best = (model, score)

    # 3 Look at each class before you trust the average, then predict test with the winner
    model = best[0]
    print(classification_report(val[target], model.predict(val[cat + num]), digits=3))
    pd.DataFrame({'risk_level': model.predict(test[cat + num])}).to_csv('predictions.csv', index=False)
""")

MODEL_GRADER = code(f"""
    import numpy as np
    import pandas as pd

    BASE, BAR = {F1_BASE}, {F1_BAR}
    CLASSES, M_BASE, M_FULL = {M_CLASSES!r}, {M_BASE!r}, {M_FULL!r}


    def grade(c):
        c.plan('predictions.csv is saved in the task folder',
               'predictions.csv has no index column',
               'One column, named risk_level',
               'One prediction per test row',
               'Every prediction is 0, 1, or 2',
               CLASSES,
               (M_BASE, True),
               (M_FULL, True))
        got = c.output('predictions.csv')
        if got is None:
            return
        if not c.check('One column, named risk_level', list(got.columns) == ['risk_level'],
                       'Found these columns: ' + ', '.join(map(str, got.columns)) + '.',
                       'Save a DataFrame that holds only the risk_level column.'):
            return
        truth = c.secret('truth.csv')
        if not c.check('One prediction per test row', len(got) == len(truth),
                       f'test.csv has {{len(truth):,}} rows and predictions.csv has {{len(got):,}}.',
                       'Predict on data/test.csv and keep its row order.'):
            return
        p = pd.to_numeric(got['risk_level'], errors='coerce')
        if not c.check('Every prediction is 0, 1, or 2', bool(p.isin([0, 1, 2]).all()),
                       'Some values are not 0, 1, or 2.',
                       'Save the class numbers, not the names Low, Medium, and High and not probabilities.'):
            return
        y = truth['risk_level'].to_numpy()
        pred = p.to_numpy().astype(int)
        f1 = []
        for k in (0, 1, 2):
            tp = int(((pred == k) & (y == k)).sum())
            marked, actual = int((pred == k).sum()), int((y == k).sum())
            prec = tp / marked if marked else 0.0
            rec = tp / actual if actual else 0.0
            f1.append(2 * prec * rec / (prec + rec) if prec + rec else 0.0)
        macro = sum(f1) / 3
        c.note(f'Macro F1 {{macro:.3f}} (bar {{BAR:.2f}}). F1 by class: Low {{f1[0]:.3f}}, Medium {{f1[1]:.3f}}, High {{f1[2]:.3f}}.')
        seen = sorted(set(pred.tolist()))
        c.check(CLASSES, seen == [0, 1, 2], 'The predictions hold only these classes: ' + ', '.join(map(str, seen)) + '.',
                'A class that is never predicted has an F1 of 0, which pulls the macro average down by a third.')
        c.check(M_BASE, macro >= BASE, f'Macro F1 is {{macro:.3f}}.',
                'Start with a model that uses every numeric column, and check the F1 of each class on val.csv.')
        c.check(M_FULL, macro >= BAR, f'Macro F1 is {{macro:.3f}}.',
                'Encode the model column instead of dropping it: some machine models fail far more often than others. '
                "Then try class_weight='balanced', which lifts the two smaller classes.")
""")

_MODEL_HEAD = """
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
train = pd.read_csv('data/train.csv'); val = pd.read_csv('data/val.csv'); test = pd.read_csv('data/test.csv')
f = [c for c in test.columns if c not in ('machine_id', 'model')]
m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)).fit(train[f], train['risk_level'])
"""
MODEL_VARIANTS = [
    dict(name="model_dropped", hint="", fails=[M_FULL],
         code=code(_MODEL_HEAD + "pd.DataFrame({'risk_level': m.predict(test[f])}).to_csv('predictions.csv', index=False)\n")),
    dict(name="forest_model_dropped", hint="", fails=[M_FULL], code=code("""
        import pandas as pd
        from sklearn.ensemble import RandomForestClassifier
        train = pd.read_csv('data/train.csv'); test = pd.read_csv('data/test.csv')
        f = [c for c in test.columns if c not in ('machine_id', 'model')]
        m = RandomForestClassifier(n_estimators=100, random_state=0).fit(train[f], train['risk_level'])
        pd.DataFrame({'risk_level': m.predict(test[f])}).to_csv('predictions.csv', index=False)
    """)),
    dict(name="three_columns", hint="", fails=[M_CLASSES, M_BASE, M_FULL], code=code("""
        import pandas as pd
        from sklearn.tree import DecisionTreeClassifier
        train = pd.read_csv('data/train.csv'); test = pd.read_csv('data/test.csv')
        f = ['power_kw', 'last_load_pct', 'days_since_last_order']
        m = DecisionTreeClassifier(max_depth=3, random_state=0).fit(train[f], train['risk_level'])
        pd.DataFrame({'risk_level': m.predict(test[f])}).to_csv('predictions.csv', index=False)
    """)),
    dict(name="integer_codes_linear", hint="", fails=[M_FULL], code=code("""
        import pandas as pd
        from sklearn.linear_model import LogisticRegression
        from sklearn.pipeline import make_pipeline
        from sklearn.preprocessing import StandardScaler
        train = pd.read_csv('data/train.csv'); test = pd.read_csv('data/test.csv')
        codes = {m: i for i, m in enumerate(sorted(train['model'].unique()))}
        for df in (train, test):
            df['model'] = df['model'].map(codes)
        f = [c for c in test.columns if c != 'machine_id']
        m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)).fit(train[f], train['risk_level'])
        pd.DataFrame({'risk_level': m.predict(test[f])}).to_csv('predictions.csv', index=False)
    """)),
    dict(name="all_low", hint="", fails=[M_CLASSES, M_BASE, M_FULL], code=code("""
        import pandas as pd
        test = pd.read_csv('data/test.csv')
        pd.DataFrame({'risk_level': [0] * len(test)}).to_csv('predictions.csv', index=False)
    """)),
    dict(name="names", hint="", fails=["Every prediction is 0, 1, or 2"],
         code=code(_MODEL_HEAD + "pd.DataFrame({'risk_level': pd.Series(m.predict(test[f])).map({0: 'Low', 1: 'Medium', 2: 'High'})}).to_csv('predictions.csv', index=False)\n")),
    dict(name="probabilities", hint="", fails=["Every prediction is 0, 1, or 2"],
         code=code(_MODEL_HEAD + "pd.DataFrame({'risk_level': m.predict_proba(test[f])[:, 2]}).to_csv('predictions.csv', index=False)\n")),
    dict(name="wrong_column", hint="", fails=["One column, named risk_level"],
         code=code(_MODEL_HEAD + "pd.DataFrame({'machine_id': test['machine_id'], 'risk_level': m.predict(test[f])}).to_csv('predictions.csv', index=False)\n")),
    dict(name="val_rows", hint="", fails=["One prediction per test row"], code=code("""
        import pandas as pd
        val = pd.read_csv('data/val.csv')
        pd.DataFrame({'risk_level': val['risk_level']}).iloc[:-3].to_csv('predictions.csv', index=False)
    """)),
]

MODEL_NOTES = ("<p>Three things make this question different from the model questions in mocks 1 to 3. The target has three classes, "
               "so the scorer needs <code>average='macro'</code>: <code>f1_score(y, pred, average='macro')</code>. One feature is still text, "
               "so the model needs an encoder: a <code>OneHotEncoder</code> inside a <code>ColumnTransformer</code> gives train, validation, "
               "and test the same columns. And the bar can't be reached without that column, because the machine's model carries a lot of the signal.</p>"
               "<p>One-hot columns work for every model family. Integer codes, such as 0 to 5 in alphabetical order, are fine for trees and boosting, "
               "but a linear model reads them as an order that isn't there, and it scores no better than a model without the column.</p>"
               "<p>Macro F1 weighs High as much as Low, although High is the smallest class. <code>classification_report</code> on the validation set "
               "shows which class is weak. <code>class_weight='balanced'</code> is the first lever to try.</p>"
               "<p>There is no threshold to tune here: <code>predict</code> returns the most likely class. Spend the time on the features and the class weights.</p>")


def exercises():
    model_inputs, model_hidden = make_model()
    return [
        ANALYZE,
        dict(id="m4-collect", module=2, title="Collect the machine data", story="Machines", minutes=22,
             inputs=make_collect(), outputs=["collected.csv"], hidden={}, expect=["collected.csv"], align="machine_id",
             desc=COLLECT_DESC, starter="import pandas as pd\n\n", solution=COLLECT_SOLUTION, grader=COLLECT_GRADER,
             hints=["Build one small table per feature, each with one row per machine, and left-join them onto machines.csv one at a time. Flatten plants.json with pd.json_normalize.",
                    "Parse read_at as a timestamp and compare its date part with the window, so that readings late on 30 September count. For the latest reading, sort by read_at and keep the last row per machine.",
                    "The 90-day window starts on today minus 89 days. Fill the count with 0 and the days with -1, cast both to int, and leave avg_temp_30d empty where there is no September temperature."],
             variants=COLLECT_VARIANTS, oracle=oracle_collect, oracle_decimals={"avg_temp_30d": 2},
             notes=("<p>This table has three kinds of gap, and each gets its own treatment: a count becomes 0, a number of days becomes -1, "
                    "and a mean stays empty. Read the last sentence of each column's meaning before you fill anything.</p>"
                    "<p>The window columns compare dates. A timestamp such as 2025-09-30 14:05:00 is later than the date 2025-09-30, "
                    "so compare <code>read_at.dt.normalize()</code> or <code>read_at.dt.date</code> with the window's last day.</p>")),
        dict(id="m4-process", module=3, title="Process the machine table", story="Machines", minutes=18,
             inputs=make_process(), outputs=["processed_train.csv", "processed_test.csv"], hidden={},
             expect=["processed_train.csv", "processed_test.csv"], align=None,
             desc=PROCESS_DESC, starter="import pandas as pd\n\n", solution=PROCESS_SOLUTION, grader=PROCESS_GRADER,
             hints=["Compute every statistic on train first: the median temperature, the median and the two quartiles of age_days, and the sorted list of countries. Then apply one function to both files.",
                    "Clean criticality with .str.strip().str.lower() and replace med with medium before you map it. Build temp_missing from isna() before you fill the column.",
                    "For the one-hot columns, loop over the sorted countries of train and write (df['plant_country'] == level).astype(int). A country that train never saw then gets 0 everywhere, and no column of its own."],
             variants=PROCESS_VARIANTS, oracle=oracle_process, oracle_decimals={"age_days": 4}),
        dict(id="m4-model", module=4, title="Predict the risk level", story="Machines", minutes=30,
             inputs=model_inputs, outputs=["predictions.csv"], hidden=model_hidden, expect=[], align=None,
             desc=MODEL_DESC, starter="import pandas as pd\n\n", solution=MODEL_SOLUTION, grader=MODEL_GRADER,
             hints=["Save a valid predictions.csv from a quick model on the numeric columns first. Then score it on val.csv with f1_score(y, pred, average='macro').",
                    "The model column is text, and it carries signal. One-hot encode it inside a ColumnTransformer, or with pd.get_dummies followed by reindex so that test has train's columns.",
                    "Print classification_report on val.csv to see the F1 of each class. class_weight='balanced' raises the F1 of Medium and High, which the macro average weighs as much as Low."],
             variants=MODEL_VARIANTS, oracle=None, notes=MODEL_NOTES),
    ]
