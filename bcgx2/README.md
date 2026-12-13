# Ninety

Ninety is a practice room for a 90-minute data science test with four coding questions in Python: exploratory analysis, querying and retrieval, cleaning and preprocessing, and a model. It follows the four skills on a December 2026 invite to the test. It is a static site. Python runs in the browser, so there is no server and nothing to install.

It is a personal practice tool. It is not affiliated with or endorsed by CodeSignal, and none of the data, questions, or checks come from a real test.

## What is in it

- **46 coding tasks** with realistic data files, grouped by the four questions of the test: exact summaries and charts, joins and window-style queries in pandas, leak-free preprocessing, and models that have to clear a metric bar. Each task has sample tests, scored tests, three hints, and a reference solution.
- **39 drills** for the four questions: short tasks of 3 to 6 minutes that each practice one pattern, such as a left join that keeps the zeros, one-hot encoding with train's levels, or the lowest threshold that clears a precision bar. They have the same checks as a full task and sit on their own page, outside the plan and the module targets. The 13 newest ones (`dev/ex_gaps.py`) cover patterns outside the question set that candidates described: a data-quality profile, a rolling mean, wide to long, nested JSON, numbers inside text, mixed answer scales, robust scaling, three-class and regression metrics, a grid search, feature importance, clustering, and text features.
- **A workspace laid out like the assessment platform.** The question sits on the left. On the right is a JupyterLab-style notebook (`playground.ipynb`) with a file browser, menus, and a status bar. Below it are the Unit Tests, Results, and Terminal tabs. The score, the clock, and Submit sit at the bottom. Run Tests runs the sample tests (Structured, or raw unittest output In Terminal). Submit runs every test, records a score out of 300, and keeps your best submission. The panels resize and collapse.
- **The task files, already loaded.** Each notebook opens with one cell that holds the imports, a read of every file in the task folder into a short name, and `display(x.head(2))` for each file, such as `c = pd.read_csv('customers.csv')` and `display(c.head(2))`. Then come 6 empty cells for the work, and a last cell that saves the answer under the file names the task asks for: `out.to_csv('analysis_results.csv', index=False)`, `tr` and `te` for `processed_train.csv` and `processed_test.csv`, `fig.savefig(...)` for a chart, and `best` for a text answer. `train` and `test` are `tr` and `te`. When two other files start with the same letter, the later one takes the next free letter of its name (`customers` is `c`, `churn` is `h`), and numbered files keep their number (`d1` to `d4`). A read gets an option only when the file needs it to land in columns (`sep=';'`, `lines=True`), and nested JSON is loaded as lists and dicts. The build writes the cells, runs the first one in the task folder, and runs the last one on stand-in answers to check that it writes exactly the task's output files (`dev/loader.py`). Settings can start notebooks with the imports alone, a notebook that has your work in it never changes, and an untouched notebook in an earlier layout switches to the current one.
- **The notebook in its own tab.** The Notebook button in the notebook toolbar opens the notebook full screen in a new tab. The two tabs stay in step as you type, both ways, and cells run on the workspace tab's kernel. The workspace tab keeps the question, the tests, Submit, and saving. If the workspace tab closes or moves to another question, the notebook tab stops editing until that question opens again (`src/nbwindow.js`, with a `BroadcastChannel` per notebook).
- **4 mock tests**: four linked coding questions on one story, on a 90-minute clock, scored by your best submission on each question. The stories, the data, and the wording are this site's own. Mocks 1 to 3 follow the shape of the question set that candidates described in 2026. Mock 4 (`dev/ex_mock4.py`) keeps the four skills and changes the recipe inside each one, because the December 2026 invite says the assessment was updated: medians, correlations, and missing-value counts in the analysis; timestamps inside a date window, the latest record per entity, and three kinds of gap in the collection; text typed by hand, a missing flag, and robust scaling in the processing; and a three-class target scored by macro F1, with one text column left to encode, in the model.
- **Charts.** matplotlib draws inline in the notebook, and a saved chart opens from the file browser.
- **Code recall** for the four questions: 81 one-line cards on the imports, method names, and arguments that are easy to blank on. You type the missing piece. A round is 10 cards, a card you miss comes back before the round ends, and a line counts as known after two first tries in a row are right.
- **Fill-ins**, a page of its own: the answer to each of the 39 drills as a whole snippet, with gaps where the method names, the arguments, and the imports go. The page is built for a phone: you fill one gap at a time by tapping one of four choices under the code, so a round of 5 snippets takes one thumb and about 3 minutes. The site header is hidden during a round, and Python does not load on this page. Type switches every gap to a text box, for practice at a keyboard. A snippet counts as known after two clean first tries in a row. It is the step between reading a solution and writing the drill from a blank notebook. The build fills each snippet, runs it in the drill's task folder, and puts the result through the drill's own checks, once for every accepted spelling. It also runs every wrong choice the same way and keeps only the ones that fail, so a choice that is marked wrong is wrong for that snippet (`dev/fillins.py`).
- **A 13-lesson refresher** with a part for each question: clean numbers, groups and bands, and outliers and charts; reading files, joins, and SQL patterns in pandas; learning from train, encoding, and tidying text and dates; and fit, trees and boosting, metrics and thresholds, and validation and leakage.
- **A ten-session plan** that orders the tasks and mocks, a library for free practice, and a Cheatsheet tab: the format, the minutes, the output contract, the code for each question, and the ideas behind the model, with the same page as a 9-page A4 PDF.

## How it works

- **Python in the browser.** The site loads [Pyodide](https://pyodide.org) in a web worker (`py-worker.js`). One worker serves the whole visit, so pandas and scikit-learn load once and stay in memory while you move between tasks. matplotlib loads on its first use and saves charts with the Agg backend.
- **Cached after the first visit.** A service worker (`sw.js`) keeps the Python files in the browser's cache. Later visits start Python from the device, with no download.
- **A folder and a kernel for each question.** Each question has a folder that lasts for the visit: the task's data, `tests/` with the sample tests, `main.sh`, and the notebook. Cells run in a kernel that keeps its names between cells (`src/notebook.js`, and `_ninety_cell` in `py-worker.js`). The terminal runs common shell commands, Python, and pip against the same folder (`src/terminal.js`, `_ninety_shell`). The tests read the files in the folder: they do not run the notebook. Interrupting a running cell restarts Python, because the page can't stop a running worker in any other way.
- **Progress stays in the browser.** Results and notebooks are saved in `localStorage` as you go, in the notebook file format. Settings has a backup file for moving to another browser. Progress saved before the four-question layout moves over once, on the first visit after the update (`migrate()` in `src/store.js`).

## Folder map

| Path | What it holds |
| --- | --- |
| `index.html`, `css/`, `js/app.js` | The page, its styles, and the bundled app |
| `src/` | App source, bundled into `js/app.js` |
| `py-worker.js` | The Python runtime worker |
| `py/ninety_check.py` | The check library that grades task output |
| `sw.js` | The service worker |
| `content/bank.json` | Modules, mocks, plan, lessons, code recall cards, and task descriptions |
| `content/ex/*.json` | Input files and hidden check data for each task |
| `dev/` | Content sources and build scripts |
| `fonts/` | IBM Plex and Latin Modern, with their licenses |

## Change the content

The tasks and lessons are written in Python under `dev/`. The build runs every reference solution, compares it with an independent second implementation, runs a set of known-wrong solutions to make sure the checks catch them, and then writes `content/`. The querying tasks in `dev/ex_query.py` use an SQL query run in SQLite as their second implementation. The drills are in `dev/ex_drills.py` and `dev/ex_gaps.py`. The analysis and querying tasks share one table check, in `dev/tabletask.py`, which records the checks that catch each wrong solution and stops the build if one passes.

The refresher lessons are in `dev/course.py`. The build recomputes the results in the worked examples and the answer to every check, and runs every snippet.

The code recall cards are in `dev/recall.py`. In a card's code, `{{answer}}` marks a gap, and `{{answer|other}}` lists every spelling that is accepted. The build runs each card with its answers filled in and checks the result, runs every accepted alternative the same way, and confirms that the wrong answers listed for a card fail. The page itself judges an answer by comparing text, so it needs no Python.

```
pip install pandas numpy scikit-learn scipy matplotlib latex2mathml
python3 dev/build.py
```

Then bundle the app. This also stamps a build id into `index.html`, so browsers pick up the new files.

```
npm install
npm run build
```

The cheatsheet is in `dev/cheatsheet.py`. Running it checks the house style, recomputes the numbers in the prose, runs every code block on sample data with its own assertions, and writes `src/cheatsheet-data.js`. The PDF is the Cheatsheet tab printed by headless Chromium with the print styles in `css/app.css`, so the two never differ:

```
python3 dev/cheatsheet.py
npm run build
pip install playwright pypdf && python3 -m playwright install chromium
python3 dev/cheatsheet_pdf.py
npm run build
```

The second `npm run build` stamps the new PDF's hash into the bundle, so the site fetches it.

## Run it locally

Serve the repository root with any static server, then open `/bcgx2/`.

```
python3 -m http.server 8000
```

The first run downloads Python from `cdn.jsdelivr.net`, so it needs a connection.

## Offline use

One visit with a connection saves the whole site on the device: the pages, the fonts, the cheatsheet, the data of every task, and Python. After that it opens at the same address without a connection. Settings shows how much is saved.

- `sw.js` serves saved files. Python files are served from the device first. The site's own files come from the network first, with the saved copy as the fallback.
- `src/offline.js` fetches what the service worker has not seen: the files of a first visit, which load before the service worker is in control, and the data of tasks that were never opened. `dev/build.mjs` writes the list.
- Task data files carry a hash of their own in the URL, so a new build downloads only the tasks that changed.
