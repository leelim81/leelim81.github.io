// Case 2: a shared feature and embedding platform.
export default {
  id: "feature-platform",
  n: 2,
  title: "A shared feature and embedding platform",
  kicker: "Twenty models, twenty sets of features. Build the paved road, then get people onto it.",
  minutes: 20,
  prompt:
    "We have about twenty models in production across our markets. Every project rebuilds its own features from raw transactions, so a new model takes months and the same feature gives different numbers in different teams. Design a shared feature and embedding platform, and tell us how you'd get teams to use it.",
  first:
    "I'd build a paved road. A feature is defined once, in code, with an owner. It is computed once, and it is served the same way for training and for live scoring. Embeddings from the foundation model are features with a version number. Then I'd migrate by pull: two lighthouse models first, and every new model after that.",
  insight: {
    title: "The line that shows you have done this before",
    text: "The hard part is not the store. It is adoption. A platform that nobody moves to is a cost. So I'd design the migration and the ownership before I'd pick a single component.",
    proof: "Your own evidence: your team's reusable components only spread once using them was quicker than building alone.",
  },
  clarify: [
    { q: "How many models and teams are we talking about, and what share scores in real time versus in batch?", why: "Decides how much of the platform has to serve online." },
    { q: "What exists today? Is there a feature store already, and what does it lack?", why: "The team may have built one. The right answer is usually to extend it." },
    { q: "Where does the pain show most: time to a new model, features that disagree, compute cost, or audit findings?", why: "Picks the first thing the platform has to fix." },
    { q: "Is there a foundation model for transactions whose embeddings we can reuse, and who owns it?", why: "Embeddings change the design: versions, refresh cycles, and explainability." },
    { q: "Which markets have residency rules, and which features must not cross a border or a customer boundary?", why: "Decides one physical store or several." },
    { q: "Who would own the platform, and who funds it?", why: "A platform without an owner and a budget fades in its second year." },
    { q: "What does success look like in a year: weeks to a new model, the share of features reused, cost?", why: "Gives you the gate metric." },
  ],
  assume: [
    "About 20 models, a mix of batch and real time, built by five or six teams.",
    "A feature store exists in some form. A few teams use it. It has no online serving and no clear owners.",
    "A transaction foundation model exists and produces embeddings for cards and merchants.",
    "Some markets keep their data in country.",
    "The goal: a new model in six weeks, not six months.",
  ],
  options: [
    { name: "A. Standards only", text: "Naming rules, a shared library, and a catalog page. Cheap, and no new system to run. Features are still computed twenty times, and nothing stops them from drifting apart." },
    { name: "B. Extend the store that exists", text: "One definition, computed once, with an offline store, an online store, and a catalog with owners. Teams move by pull, starting with two lighthouse models.", pick: true },
    { name: "C. A new platform, with a deadline", text: "Replace everything and mandate the move. A clean design. The risks: a long freeze on new work, and teams that quietly keep their own pipelines." },
  ],
  recommend: "Go with B. Extend what you have, add the three things it lacks, and prove it on two models before you ask anyone else to move.",
  diagrams: [
    {
      intro: "Two columns, four rows. The left column is the batch path, which most models use. The right column is the live path. Two arrows join them, so every value is computed once and kept in both stores: batch values load online, and stream values are also written offline.",
      spec: {
        id: "feature-platform",
        title: "A shared feature and embedding platform",
        layers: [
          { label: "Sources", nodes: ["src", "evt"] },
          { label: "Define once, compute once", nodes: ["batch", "stream"] },
          { label: "Store and serve", nodes: ["off", "on"] },
          { label: "Use", nodes: ["tr", "rt"] },
        ],
        nodes: {
          src: { t: "Transaction lake", s: "(S3, Iceberg tables)", k: "store", at: 1 },
          evt: { t: "Event stream", s: "(Kinesis Data Streams)", at: 3 },
          batch: { t: "Batch features and embeddings", s: "(Spark on EMR)", at: 1 },
          stream: { t: "Stream features", s: "(Managed Flink)", at: 3 },
          off: { t: "Offline store", s: "(Feature Store, offline)", k: "store", at: 1 },
          on: { t: "Online store", s: "(Feature Store, online)", k: "store", at: 2 },
          tr: { t: "Training and batch scoring", s: "(SageMaker Pipelines)", at: 1 },
          rt: { t: "Real-time scoring", s: "(SageMaker AI endpoint)", at: 2 },
        },
        edges: [
          { a: "src", b: "batch", at: 1, n: 1 },
          { a: "batch", b: "off", at: 1, n: 2 },
          { a: "off", b: "tr", at: 1, n: 3 },
          { a: "off", b: "on", at: 2, n: 4 },
          { a: "on", b: "rt", at: 2, n: 5 },
          { a: "evt", b: "stream", at: 3 },
          { a: "stream", b: "on", at: 3, n: 6 },
          { a: "stream", b: "off", at: 3, n: 7 },
        ],
        base: [
          { t: "Catalog and access: every feature has an owner, a description, lineage, and a freshness target (Glue Data Catalog, Lake Formation).", at: 4 },
          { t: "Quality gates: a test on every definition, alarms on freshness and drift, cost per feature, and a registry where each model pins its feature versions.", at: 5 },
        ],
        steps: [
          "Start with the batch path, because most models use it: lake, batch job, offline store, training. One definition now feeds every model. Embeddings ride this path too, as one more batch job, stored with a version.",
          "Add the online store and real-time scoring. The offline store loads the latest values online, so the same definition serves live traffic. That removes the skew between training and serving.",
          "Add the stream, for the few features that must be fresh within seconds. The stream job computes each value once, and the value lands in both stores: online to serve now, and offline, with its time, to train on later. Nothing is computed a second time for training.",
          "Draw the catalog under everything. Without owners and access rules, this is a pile of tables.",
          "Finish with the quality gates. A shared feature that breaks, breaks twenty models.",
        ],
      },
      notes: {
        src: { what: "The governed history of transactions.", eq: "HDFS or object storage, with Hive, Iceberg, or Delta tables." },
        evt: { what: "Events as they happen, for the features that must be fresh.", eq: "Kafka." },
        batch: {
          what: "Runs each feature definition once, on a schedule, and writes the result for every team. It also runs the foundation model over cards and merchants, and stores a vector for each one with a version.",
          why: "Today the same aggregation runs in twenty jobs. Running it once is where the compute saving comes from. A stored vector can be served in milliseconds. A large model called inside the payment path cannot.",
          alt: "Leaving feature code inside each model's own pipeline, or computing embeddings on request.",
          eq: "Spark on Hadoop or Databricks, scheduled by Airflow, with a batch inference job on GPUs for the embeddings.",
        },
        stream: {
          what: "Computes rolling features from the event stream within seconds. Each value lands in both stores.",
          why: "Only a few features need this. Keep the list short, because streaming costs more to run. The offline copy means training never rebuilds a stream feature.",
          alt: "A batch job that computes the same features again for training. Two implementations of one feature drift apart.",
          eq: "Flink, or Spark Structured Streaming.",
        },
        off: {
          what: "Every feature value with the time it was true, from the batch job and from the stream job, so a training set can be rebuilt as of any date.",
          why: "Point-in-time joins stop a model from seeing the future. As an AWS example, a record put into SageMaker Feature Store reaches the online store at once, and the offline store within 15 minutes.",
          eq: "Feature tables in the lake, or the offline side of an open-source feature store such as Feast.",
        },
        on: {
          what: "The latest value of each feature, read by key in milliseconds.",
          why: "Not every feature belongs here. Promote a feature to online when a live model asks for it.",
          alt: "A key-value store or a cache that you run yourself, such as DynamoDB or ElastiCache.",
          eq: "Redis, Aerospike, or Cassandra, or the online side of your own feature store.",
        },
        tr: {
          what: "Builds training sets from the offline store, trains and evaluates, and scores whole tables on a schedule.",
          why: "A registry records which feature versions each model version was trained on. When a feature or an embedding changes, you know which models to retest.",
          eq: "Airflow or Kubeflow with MLflow, and a Spark scoring job.",
        },
        rt: { what: "Live models that read features by key and answer in milliseconds. Each one logs the feature values it used, which is the audit record and the check for skew.", eq: "KServe, Triton, or an in-house serving platform." },
      },
    },
  ],
  talk: [
    {
      h: "Why a platform at all",
      points: [
        "It removes three failures: features that disagree between teams, skew between training and serving, and the same Spark job running twenty times.",
        "It gives one audit answer: for any score, which features and which data produced it.",
      ],
    },
    {
      h: "Definitions as code",
      points: [
        "A feature is a small file: the logic, the owner, the entity, the freshness target, and a test. It goes through review like any other code.",
        "The backfill is part of the definition, so history can always be rebuilt.",
        "Each feature has one job, batch or stream, never both. Its values land in both stores: online to serve, and offline to train.",
      ],
    },
    {
      h: "Embeddings",
      points: [
        "Treat an embedding version as a contract. Models pin a version.",
        "When the foundation model is retrained, run old and new side by side, retest the models that depend on it, then switch.",
        "Embeddings are strong and hard to explain. Pair them with readable features in anything a regulator will ask about.",
      ],
    },
    {
      h: "Ownership",
      points: [
        "The platform team owns the road: pipelines, stores, catalog, and uptime.",
        "Feature owners own their definitions and answer for their quality.",
        "Consumers get a freshness target and fair notice before anything is retired.",
      ],
    },
    {
      h: "Migration",
      points: [
        "Take inventory first: which 50 features are rebuilt most often.",
        "Choose two lighthouse models with their owners, one batch and one real time.",
        "One rule for everyone else: new models start on the platform, and old models move when they are next touched.",
        "Measure the reuse rate and the weeks to a new model. Publish both.",
      ],
    },
  ],
  numbers: [
    { k: "One feature snapshot", v: "about 1.2 TB", how: "Say 500 million cards, 300 features, and 8 bytes a value: 500 million times 300 times 8." },
    { k: "Why you store changes, not daily copies", v: "438 TB a year", how: "1.2 TB a day for 365 days. So store a value only when it changes, and partition by date." },
    { k: "One embedding version", v: "256 GB", how: "500 million cards, 128 dimensions, 4 bytes each." },
    { k: "Compute saved", v: "ask for the bill", how: "If 20 jobs scan the same year of transactions, one shared job replaces most of them. Ask what the ten largest Spark jobs cost today." },
    { k: "Target", v: "six weeks to a new model", how: "Down from months. The platform earns its keep when a team starts from features that exist." },
    { k: "Reuse rate", v: "more than half in a year", how: "The share of features in new models that come from the catalog. A target to agree, not a fact." },
  ],
  tradeoffs: [
    { call: "Extend what exists.", because: "The team's store already holds data and trust.", flip: "It cannot serve online or track versions without a rewrite." },
    { call: "Migrate by pull, with one firm rule for new models.", because: "A mandate creates shadow pipelines.", flip: "An audit finding that forces a deadline." },
    { call: "Compute embeddings in batch.", because: "Milliseconds matter in the payment path, and the large model is slow.", flip: "A low-volume, high-value use where freshness is worth the cost." },
    { call: "One catalog, a physical store per region.", because: "Residency rules differ by market.", flip: "A market that allows pooled data. Then merge stores to cut cost." },
    { call: "A small central platform team.", because: "Someone has to own uptime, and someone has to say no.", flip: "It becomes a queue. Then place platform engineers inside the pods." },
  ],
  lead: {
    team: "A platform team of five: a principal who owns the design, two data engineers, one machine learning engineer, and a product-minded lead who treats the other teams as customers. The lighthouse models stay with their own teams, and each lends one person for the migration.",
    phases: [
      { name: "Map", when: "Weeks 1 to 4", text: "Inventory the features and the jobs, pick the top 50, choose two lighthouse models with their owners, and agree the definition format." },
      { name: "Make", when: "Weeks 5 to 12", text: "Definitions as code, the batch path, and the catalog with owners. Gate: one lighthouse model retrains from the platform and matches its old metrics." },
      { name: "Mirror", when: "Weeks 13 to 18", text: "The online path runs in shadow beside the old one. Compare values feature by feature." },
      { name: "Measure", when: "Weeks 19 to 24", text: "Switch the lighthouse models, publish the reuse rate and the time to a model, and open the platform to every new model." },
    ],
    metrics: [
      "Value: weeks from an idea to a trained model.",
      "Bodyguards: model metrics must not drop after migration, and freshness targets must hold.",
      "Technical: online read latency, pipeline failures, and cost per feature.",
      "Adoption: the share of features reused, and the number of teams that contribute definitions.",
    ],
    risks: [
      { l: "D", name: "Drift", text: "A feature or an embedding changes, and twenty models shift at once. Version everything and retest the dependents." },
      { l: "R", name: "Regulation and privacy", text: "A shared feature can leak data across customers or borders. Access rules live in the catalog, not in people's heads." },
      { l: "I", name: "Integration is slow", text: "Old pipelines are tangled. Migrate model by model, never all at once." },
      { l: "F", name: "Frontline resistance", text: "Teams trust their own features. Win two respected teams first and let them tell the story." },
      { l: "T", name: "Trust", text: "One bad shared feature, and people leave. Put a test and a freshness alarm on every definition." },
      { l: "S", name: "Scale and cost", text: "Online stores get expensive. Promote a feature to online only when a live model needs it." },
    ],
    gates: [
      "A migrated model matches its previous metrics on the same test period.",
      "Every feature has an owner, a test, and a data classification before it enters the catalog.",
      "Access rules are reviewed with the data office for each market.",
      "A way back: the old pipeline stays runnable for one release.",
    ],
  },
  pushbacks: [
    { q: "We already built a feature store, and it works.", a: "Good. Then I wouldn't replace it. I'd ask what it doesn't do yet. From the problem you described, I'd guess three gaps: serving online from the same definitions, tracking versions for embeddings, and clear owners. I'd add those and keep the rest. Which would you put first?" },
    { q: "Teams won't migrate. They have deadlines.", a: "They're right to protect their deadlines, so I wouldn't ask them to move for our sake. Two lighthouse teams go first, with our people doing the heavy lifting. Everyone else moves only when they build something new or next touch a model. The road has to be quicker than the dirt track, or we've built it wrong." },
    { q: "Embeddings are a black box. How do you explain a decision to a regulator?", a: "I'd keep readable features beside the embeddings in any model that drives a decision about a person. Reason codes come from the readable features. For the uses that matter most, I'd keep an interpretable baseline model as the reference, and I'd test what changes when the embedding is removed." },
    { q: "A central team becomes a bottleneck.", a: "It can, so I'd measure it. If a team waits more than a few days for a feature, that is a platform failure. Definitions are self-service through review. The central team owns the road and its uptime, not every feature on it." },
    { q: "What does this cost, and who pays?", a: "I'd start from today's bill: the ten largest Spark jobs, and how much of their scanning is duplicated. The platform is funded from that saving first. I'd show cost per feature in the catalog, so teams see what they consume. I wouldn't ask for new budget before the lighthouse results are in." },
    { q: "The foundation model team retrains every quarter. Your versions will pile up.", a: "Then the contract matters more. We keep two versions live, current and previous, and models pin one. A retrain triggers an automatic retest of the dependents, and the old version retires on a published date. If that is too heavy every quarter, we agree a slower release train with that team." },
    { q: "Why not buy a commercial feature platform?", a: "I'd look at it with an open mind. Buying makes sense when you lack the people to run one. Here the skills and a working store exist, the data can't leave our environment, and the hard part is adoption, which no vendor solves for us. So I'd extend what we have, and look again if the run cost climbs." },
  ],
  summary:
    "Twenty models rebuild the same features, so new models take months and the numbers disagree. I'd fix that with a paved road, built by extending the feature store you already have. A feature is defined once in code with an owner, computed once in batch or on the stream, kept with its full history offline, and served online by key for live models. Embeddings from the foundation model are treated the same way, with a version that models pin. A catalog under everything records owners, lineage, and who may read what, market by market. I would not mandate it. Two lighthouse models move first, one batch and one real time, and each has to match its old metrics before it switches. After that, every new model starts on the platform, and old ones move when they are next touched. A team of five owns the road. In six months I'd want to show a new model in six weeks, and the share of reused features rising each quarter. The risks I'd watch are a bad shared feature breaking many models, data crossing a boundary it shouldn't, and teams quietly keeping their own pipelines. My first ask is your view on which two models should go first.",
};
