"""The words of the business case site that are not lessons, cases, or drills. The front end is shared with bcgx3."""

SITE = dict(
    name="Thirty", slug="thirty", pdfName="business-case-cheatsheet.pdf", pdfTitle="Business case interview: cheatsheet",
    lengths=[[30, "30 minutes"], [40, "40 minutes"]],
    lengthNote="30 minutes is the case inside a 45-minute interview. 40 minutes is the case inside an hour.",
    home=dict(
        headline="Thirty minutes, seven moves",
        intro="A business case asks what the client should do: the goal, the cause, the numbers, a choice, and a plan. AI is one option in it.",
        bar="Seven moves, the same in every case. The letters spell SOLVE IT.",
        day=["The business case is one of the final interviews, next to two technical cases. Each is 45 to 60 minutes and opens with your background.",
             "It is a consulting case: profit, growth, or a decision to invest. You lead it, and you close it with a recommendation.",
             "At principal level it can be a conversation with no exhibits, sharper pushback, and questions on how you would run and win the work."],
        lessons="what the business case is, the seven moves, and where AI belongs",
        links=[["../bcgx3/", "Forty", "the technical case, with scoping exercises for a principal"], ["../bcgx2/", "Ninety", "the coding test, with a Python notebook"]]),
    methodIntro="What the business case is, one route through it, where AI belongs, and how to talk with a partner. Each one ends with the lines to keep.",
    casesIntro="Ten cases, eight questions each. Answer each question aloud, then compare with a strong answer and tick the points you covered. Guided shows the answer after each question. A timed mock holds the answers back until the end. Lead it yourself gives you the prompt alone, which is how a principal is tested.",
    groupNotes={
        "Fix the profit": "Something is costing the client money. In both cases, the AI proposal is not the first answer.",
        "Grow": "A new business, better prices, and a market to size. One of the three should not be built.",
        "Invest in AI": "Where to put the money, how to rescue a programme, and whether to build or buy.",
        "Partner conversation": "No clear prompt and a senior person across the table. Run these with 'Lead it yourself'.",
    },
    brief="You are a senior partner at a consulting firm with a technology build unit. Run a business case interview with me as the candidate. The role is a principal AI scientist who leads client work, so judge business sense, leadership, and client presence, not data science. If I turn the business problem into a modelling exercise, stop me and ask what the client should do.",
    drillsIntro="Short rounds for the parts of a business case: the hard follow-up, the sums, the structure in two minutes, and the exhibit in four sentences. Each takes 3 to 8 minutes. Use them as a warm-up, or on a weak spot that a debrief showed.",
    sumsNote="Break-evens, margins, market sizes, paybacks, and time turned into cash. Work on paper as you would in the interview, and say the steps aloud. An answer within about 2% counts as right.",
    cheatIntro="What to remember for the business case: the interview, the seven moves and their minutes, ten kinds of case, the sums, where AI belongs, and how to close.",
    storiesIntro="Every interview opens with your background, and at principal level it gets more of the time. Draft each answer as key points, then say it aloud against the clock until it runs to about two minutes.",
    videosIntro="Nineteen videos for the business case: whole cases, AI and technology cases, one skill at a time, and the firm. Each one has something to do while it plays. The six marked 'Start here' come first if you are short of time.",
    videosNote="Picked on 23 December 2026 from titles, descriptions, and channels, not from a full viewing, so leave any that does not earn its time. Lengths and ages are from that day, and a few lengths were not listed. Some channels sell courses. Nothing here needs a purchase.",
    about=["Thirty is a personal practice tool for business case interviews. The format notes come from public candidate reports and interview guides. Every client, case, and number on this site is invented, and nothing here comes from a real interview.",
           "It shares its design with Forty, next door, which is for the technical case, and Ninety, for the coding test. Progress is kept apart on each site."],
)
