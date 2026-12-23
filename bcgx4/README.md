# Thirty

Thirty is a practice room for the business case interview at principal level, for an AI scientist who works with clients. A business case asks what the client should do: the goal, the cause, the numbers, a choice, and a plan. It is a static site. Nothing is installed and nothing leaves the browser.

It is a personal practice tool. It is not affiliated with or endorsed by any employer or test provider. Every client, case, and number is invented, and nothing here comes from a real interview.

It shares its design and its code with Forty, the technical case site in `../bcgx3/`.

## The tabs

- **Plan.** Eight sessions, the next thing to do, and a bar that shows the 30 minutes of a case, one block per move.
- **Method.** 13 short lessons: what the business case is and what is scored, the seven moves (Set the goal, Outline, Locate, Value, Evaluate, Implement, Tell: SOLVE IT), and where AI belongs, how to read an exhibit, and how to talk with a partner.
- **Cases.** 10 cases, eight questions each, with 403 answer points: two on profit, three on growth, three on investing in AI, and two open conversations with a senior client. Each can run guided, as a timed mock, or led by you with the prompt alone.
- **Drills.** 42 follow-up questions in six topics, 42 sums in 14 kinds, 10 structures, and 8 exhibits.
- **Cheatsheet.** Five sections, and `cheatsheet.pdf`.
- **Videos.** 19 YouTube videos in four groups, each with something to do while it plays.
- **Stories.** Eight prompts for the background part, at principal level.
- **Settings.** Interview date, case length, read aloud, theme, and a backup file. Progress is saved in `localStorage` under `thirty.v1`.

## How it is built

`dev/biz_*.py` holds the content. `dev/build.py` assembles it, checks it with the shared rules in `../bcgx3/dev/checks.py`, and writes `src/content.js`. Each case computes its own numbers in Python and asserts them, and a waterfall chart must add up or the build fails. The front end, the styles, the fonts, and the scripts come from `../bcgx3/`.

To rebuild after a change, run this from the `bcgx4` folder. It needs `npm install` in `../bcgx3` once.

```
python3 dev/build.py
node ../bcgx3/dev/build.mjs
python3 ../bcgx3/dev/cheatsheet_pdf.py
node ../bcgx3/dev/build.mjs
```

## Where the format comes from

The notes on the interview come from public candidate reports and interview guides, read on 23 December 2026. No official description of the business case for this role was found, and coaches disagree on how often a senior candidate gets a full case. Confirm the format with the recruiter.
