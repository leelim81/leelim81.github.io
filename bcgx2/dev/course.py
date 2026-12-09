"""The refresher: four short lessons on the machine learning behind the model question (question 4).

Each lesson is a list of blocks: text, a check question, a Python snippet to run, and the lines to keep.
bank.assemble() calls build(), which checks every stated number before it writes the lessons.
"""
import re
from math import comb, exp, log, perm, sqrt

PARTS = [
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
