# One Twenty

A practice room for a two-hour panel case interview for a senior AI engineering role. It is a personal study tool. It does not name the hiring company or any person, and it asks search engines not to list it.

The design follows Ninety, the practice room in `../bcgx2`: the same paper, ink, and yellow marker, the same fonts, and no framework.

## What is in it

- **Plan.** A countdown, five study sessions, and a checklist for the day.
- **Cheat sheet.** Three pages to read once before the panel, drawn from the rest of the site: how to run the room, the cases, and the reader's own record. It prints to three A4 pages. Names of people show only when the reader's own Panel notes hold them.
- **Playbook.** How to run the two hours: the arc, the opening, the whiteboard, and how to behave as the panel's future manager.
- **Panel.** A private notebook for the people you will meet: a face, a name, a role, and a line on each. The reader types the notes, adds photos from their own device, or loads both from a panel file. All of it is kept in the browser. No person is named or pictured in the code, and no panel file belongs in this repository.
- **Cases.** Four scenarios, each worked in full: questions, options, an architecture diagram that replays in draw order, numbers, trade-offs, the leadership layer, pushbacks, and a two-minute close. Each answer stays hidden until you have tried the case against a clock.
- **Your case.** A workbook for presenting a case from your own experience: three lengths, a diagram, the probes to expect, and timed runs. Notes typed into it stay in the browser.
- **Toolkit.** The components to draw at a whiteboard, by layer. Each has a plain name, with an AWS example in brackets and other examples beside it. Four reference diagrams.
- **Q&A.** Questions outside the case, with draft answers to adapt.
- **Drills.** Recall cards, drawing from memory, pushbacks against a clock, arithmetic aloud, and a 25-minute mock panel with a scoring rubric.
- **Primer.** Five short lessons with checks.
- **Videos.** Seven reference videos, with what to look for in each.

Progress is kept in the browser's `localStorage`. Nothing is sent anywhere. The site works offline after the first visit.

## Build

```sh
cd mc
npm install
npm run lint
npm run build
```

`npm run build` bundles `src/main.js` into `js/app.js` with esbuild, and stamps a build id into `index.html`. Commit `js/app.js` and `index.html` together with the source, because the site is served as static files.

To look at it, serve the repository root and open `/mc/`:

```sh
python3 -m http.server 8000
```

## Lint

`npm run lint` checks the writing and the content:

- No long dashes, currency symbols, exclamation marks, or filler words. American spelling.
- Ids are unique.
- Every diagram refers to boxes that exist, every arrow appears no earlier than its boxes, and every draw step draws something.
- A diagram has nine boxes or fewer. A box is named for its job. A product name goes on the second line, in brackets.

Names that must never appear on the site are read from `dev/banned.local.txt`, one per line. That file is ignored by git, because the list itself would put the names in the repository.

## Layout

| Path | What it holds |
| --- | --- |
| `index.html`, `sw.js` | The page, and the service worker that keeps an offline copy |
| `css/app.css` | Ninety's design system |
| `css/one-twenty.css` | The pieces this site adds: diagrams, cards, clocks, and drills |
| `src/main.js` | The router |
| `src/diagram.js` | The diagram engine: layout, arrow routing, and the draw-order stepper |
| `src/content/` | All of the words: cases, kit, cards, questions, lessons, and videos |
| `src/*.js` | One file for each page |
| `dev/` | The build and the lint |

## Diagrams

A diagram is data. `src/diagram.js` lays it out tall for a phone or wide for a laptop, routes the arrows, and can replay it step by step.

```js
{
  id: "example",
  title: "An example",
  layers: [{ label: "Sources", nodes: ["a", "b"] }, { nodes: ["c"] }],
  nodes: { a: { t: "Title", s: "second line", at: 1 }, b: { t: "Other", k: "store", at: 1 }, c: { t: "Target", at: 2 } },
  edges: [{ a: "a", b: "c", at: 2, n: 1 }, { a: "b", b: "c", at: 2 }],
  base: [{ t: "A bar under the diagram.", at: 2 }],
  steps: ["What to say while drawing step 1.", "What to say while drawing step 2."],
}
```

A box is named for the job it does. If you want to name a product, write it as the second line in brackets, such as `s: "(Kinesis Data Streams)"`. The page then explains that a name in brackets is an example.

`k` is the kind of box: a service by default, `store` for data, `ext` for something outside your control, and `human` for a person. `at` is the step a box or an arrow appears in. `n` is the flow number. An arrow that skips a layer, or runs backwards, travels in a lane at the side. Set `via` to `"left"` or `"right"` to choose the side. When two arrows share a lane, the one that is listed first takes the outer track, so list the longer arrow first and the two never cross.

A grid, such as a two-by-two, sets `tall: true`, so that it is drawn in rows at every width, and `cols` to name its columns under the bottom row, such as `cols: ["Low feasibility", "High feasibility"]`.

## Panel files

A panel file fills the Panel page in one step, photos included. It is read in the browser and never uploaded. Keep it out of this repository, because it names real people.

```json
{
  "app": "onetwenty-panel",
  "v": 1,
  "people": [{ "name": "A name", "role": "A title", "say": "", "bg": "One or two lines.", "lens": "platform", "ask": "", "photo": "data:image/jpeg;base64,..." }]
}
```

Only `name` is required. `lens` is `platform`, `model`, `govern`, `deliver`, or empty. A photo must be a small JPEG, PNG, or WebP held as a data URL. The page accepts no other kind, so a photo can never point at another site.

## Fonts

IBM Plex Sans, IBM Plex Mono, and Latin Modern Roman. See `fonts/LICENSES.md`.
