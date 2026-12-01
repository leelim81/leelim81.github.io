// The cheat sheet: three pages to read once before you walk in. Most of it is drawn from the rest of
// the site, so a line changes here when it changes there. This file holds the choice of lines.

// The ten parts of a case answer, in the order of a case page.
export const MOVES = [
  ["Open", "Your first line, in one breath: the shape of the answer."],
  ["Clarify", "One or two questions at a time. Write each answer up as an assumption."],
  ["Options", "Two or three ways, with one line of trade-off each. Then your pick."],
  ["Design", "Nine boxes at most, and a numbered flow. Say the caption as you draw."],
  ["Talk track", "What you say while you draw, one part at a time."],
  ["Numbers", "One sum aloud. The method matters more than the figure."],
  ["Trade-offs", "The call, the reason, and what would change it."],
  ["Lead", "The team, the four M weeks, metrics with bodyguards, DRIFTS, and gates."],
  ["Pushbacks", "Take the point. Test it with a question or a number. Land a decision."],
  ["Two minutes", "Problem, play, pilot, proof, and one ask. Then stop talking."],
];

// Your frameworks, as the recall cards word them: [name, card id, show the card's note too].
// The pushback pattern and the four P's are not repeated here: the ten parts above already say them.
export const FRAMES = [
  ["SLICE", "frame-slice"],
  ["The four M weeks", "frame-fourm", true],
  ["Metrics with bodyguards", "frame-bodyguards"],
  ["DRIFTS", "frame-drifts"],
  ["The impact and feasibility grid", "frame-grid"],
  ["Shape, size, span", "frame-staff", true],
  ["The four A's, for agents", "frame-foura", true],
  ["Three levels of agents", "frame-levels"],
  ["Before a build starts", "frame-intake"],
  ["Three answers to a request", "frame-answers", true],
];

// For each case in the plan: which sentences of its key line to show, which numbers, and the value
// metric with its bodyguard. The words themselves come from the case. A case can also take its numbers from
// a talk point (point: how it starts) and from the bar under a drawing (bar: the drawing's id), and it can
// show its first few drawings only (draw: how many).
export const CASE_PICKS = {
  "scam-score": { line: [0, 2], nums: ["Latency budget", "Peak load", "Alert budget"], value: "scam value prevented", guard: "false-positive rate and approval rate" },
  "feature-platform": { line: [0, 1, 3], nums: ["Target", "Reuse rate", "One feature snapshot"], value: "weeks from an idea to a trained model", guard: "model metrics must not drop after migration" },
  "insights-agent": { line: [2, 3], nums: ["Golden set", "Pass bar", "Load"], value: "minutes saved per customer question", guard: "numeric accuracy on the golden set" },
  portfolio: { line: [0], draw: 2, nums: [], point: "Today: six people", bar: "portfolio-flow", value: "builds that reached production and moved their number", guard: "the health of live models" },
};

// For the other cases: how many sentences of the key line to show.
export const OTHER_LINES = { "agent-payments": 1, "offers-lift": 1, "co-build": 2, governance: 2, "disputes-agent": 1, "tax-assistant": 1, "bank-extract": 1, "health-score": 1, "staff-plan": 1 };

// Lines that carry weight. Each one is said somewhere in a case.
export const LINES = [
  "We supply the score and the reasons. The bank keeps the decision.",
  "Entitlements live in the data, and the customer is a session setting, not a model choice.",
  "The model never types a number.",
  "No playbook passage, no recommendation.",
  "An agent calls its tools as itself unless you pass the person's authority on.",
  "A copy takes the access rule of its source.",
  "A person who stops reading is not a control.",
  "You can't govern what you can't list.",
  "No complete evidence pack, no release.",
  "Redemption is not lift.",
  "No source, no answer.",
];

// Facts to have right, as the recall cards word them: [label, card id, show the card's note too].
export const FACTS = [
  ["Who approves a card payment", "pay-decides", true],
  ["The four parties", "pay-parties", true],
  ["Three steps", "pay-steps"],
  ["Fraud and a scam", "pay-scam"],
  ["An authorization, end to end", "pay-ms", true],
  ["Scale to quote", "pay-scale"],
  ["Why labels are hard", "pay-labels"],
  ["Shadow and canary", "model-shadow"],
  ["Under residency rules", "rules-moves"],
];

// Your numbers, as the plan asks you to say them on the day.
export const NUMBERS = [
  ["15", "people in the unit, with three managers. You hired every one."],
  ["100 and 30", "about 100 prototypes built, and more than 30 systems live."],
  ["About SGD 6 million", "a year in recurring value, from the systems inside the firm."],
  ["40%", "less time to prepare a fund client's financial statements. Keep it apart from the internal figure."],
  ["50", "more than 50 models in production at the bank, over five years."],
  ["20", "years of experience."],
];
export const AUDIT = "The first AI team in the firm's regional network to go through internal audit. It passed.";

// One cue for each question in Q&A: [question id, short label, cue].
export const QA_CUES = [
  ["prod-model", "A model in production", "The bank: more than ten legacy systems, one pipeline, more than 50 models. Today I'd treat the feature layer as a shared product from day one."],
  ["skew", "Good offline, bad live", "Three causes, in order: skew, leakage through time, and drift. Then release in steps: shadow, a small share, and a rollback tied to an alarm."],
  ["simple-deep", "Simple or deep", "The simplest model that could meet the target. A bigger one earns its place: latency, explanation, and who runs it at three in the morning."],
  ["genai-evals", "Evaluating generative AI", "The evaluation comes before the system: a golden set on a frozen copy, exact checks in code, and a model as judge, calibrated against people."],
  ["deeper", "Deeper than you", "I'd expect you to be. I set the direction and the bar, win the work and the headcount, and clear what blocks you."],
  ["two-sites", "Two sites", "One team, one bar. The other site owns whole components, decisions are in writing, and the awkward slots rotate."],
  ["grow", "Growing people", "Ownership a little before they feel ready, with a safety net. A weekly hour to share. Each person teaches once a year."],
  ["failure", "What went wrong", "We said yes too often. A stopped project is a decision. A stuck one was my failure of governance, so I changed the front door."],
  ["payments", "Not payments", "You're right. What transfers: five years on company and transaction data, and a graph of money flows. I'd learn from this room first."],
  ["scale", "Scale", "About 100 million a year, against more than a thousand times that. I bring the questions that decide a design at any size."],
  ["consulting", "Professional services", "The unit I run is a build team: more than 30 systems live, about SGD 6 million a year, and audited on how we build."],
  ["hands-on", "Hands-on", "Enough to judge, and not on the critical path. I review designs and evals, and I write the rubrics myself."],
  ["ninety", "First 90 days", "30 days of listening, and I change nothing. By day 60 I play back what I heard. By day 90: a ranked portfolio, and one result the team chose."],
  ["win-work", "Who owns generative AI", "I wouldn't fight over who owns it. This is the team that takes any AI safely into production on governed data."],
  ["why-role", "Why this role", "The data, the team, and the moment: classic machine learning and agents are meeting in fraud, in scams, and in payments made by software."],
  ["research", "Research", "A budget and a gate: two people for six weeks, a written question, a date, and a decision. Adopt, extend, or stop."],
  ["future", "Where AI is going", "Three layers: classic models decide, generative models read and write, and agents act. The scarce skill is showing that a system is right."],
];
