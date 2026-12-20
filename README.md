# BAC Recall — Ramis's BAC website

A small, static, produce-it recall site for Algerian BAC (3AS Foreign Languages)
revision. No build step, no framework, no account, no server: plain HTML, CSS
and JavaScript that runs from a file or from GitHub Pages.

Design: dark-blue 3D-feel interface in vanilla CSS/JS — layered glass panels,
perspective tilt cards that follow touch/mouse with a moving glare, parallax
colored dot field on the home hero, progress rings, and a 3D flip on card
reveal. Transform/opacity only, particle count capped, and everything
flattens under `prefers-reduced-motion`.

The method is active recall, not reading: each card shows a cue, you produce
the answer **before** revealing it, then you grade yourself honestly —
right or miss. A miss is the learning unit; it gets recycled until it sticks.

## Decks

All content lives in [`assets/data.js`](assets/data.js) as
`window.BAC_DATA = { italian: [...], vocabulary: [...] }`.

| Deck | Cards | Groups |
| --- | ---: | --- |
| Italian | 18 | Possessivi + article (4) · Indefiniti (3) · Passato prossimo with *essere* (4) · Imperativo (3) · Avverbi in *-mente* (4) |
| Vocabulary | 59 | Recycle first (2) · Ethics core (8) · Corruption (8) · Ethical practices / money (8) · Everyday / phrasal (28) · History (5) |
| **Total** | **77** | |

- **Italian** cards are produce-it cues in English ("Say it in Italian: my
  books" → `i miei libri`), grouped by rule, each with the plain rule in the
  note. All 11 named traps are in there, plus close variants that test the
  same rule from the other side (e.g. `mia madre` against `le mie sorelle`).
- **Vocabulary** cards are definition/situation cues; you produce the word,
  and the note is an example sentence. The two known misses (*reluctant*,
  *barely*) sit first in the deck so they get recycled before anything new.
  Words already owned are deliberately left out — the deck only carries what
  still needs work.

## How to open it

**Locally:** open `index.html` in a browser. That's it — there is nothing to
install or build. (If your browser is strict about local files, serve the
folder instead: `python3 -m http.server 8000`, then visit
`http://localhost:8000`.)

**On GitHub Pages (the real deployment):**

1. Push this folder to a GitHub repository (the site files at the repo root,
   so `index.html` and `assets/` are at the top level).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the
   `main` branch and the `/ (root)` folder, and save.
4. GitHub publishes the site at `https://<username>.github.io/<repo>/` within
   a minute or two. Bookmark that link on the phone — one tap, no sign-in.

Every later push to `main` redeploys automatically.

## How grading and misses work

1. Read the cue and say/write the answer from memory **before** revealing it.
   Attempt first, check after — peeking turns recall into recognition, which
   doesn't stick.
2. Reveal the answer and grade yourself: **right** or **miss**. Grade what
   you actually produced, not what you "knew".
3. Misses are stored in the browser's `localStorage`, keyed by each card's
   `id`, so they survive closing the tab and come back for recycling in later
   sessions until they're produced correctly.

Consequences of `localStorage` worth knowing:

- Progress lives **in that one browser on that one device**. The phone and a
  computer each keep their own miss list; nothing syncs and nothing is sent
  anywhere.
- Clearing the browser's site data wipes the miss history. The cards
  themselves are safe — they're in `data.js`, not in storage.
- Because misses are keyed by `id`, keep a card's `id` stable when you fix a
  typo in its text, or its history resets. Never reuse an old `id` for a
  different card.

## How to add lessons and subjects

Everything content-shaped is edited in **`assets/data.js`** — no other file
needs touching to add cards to an existing deck.

Each card is one object:

```js
{
  id: "it-poss-i-miei-libri",          // unique kebab-case id, never reused
  prompt: "Say it in Italian: my books", // the cue you produce from
  answer: "i miei libri",               // the exact form to produce
  note: "Possessive + article: ...",    // plain rule, or example sentence
  group: "Possessivi + article"         // rule / set the card belongs to
}
```

- **New lesson in an existing subject:** copy a card object inside that
  deck's array, give it a fresh unique `id`, and set its `group` to the new
  lesson's name (or an existing group to extend it). Save, push, done.
- **New subject:** add a new array next to `italian` and `vocabulary` in
  `window.BAC_DATA` (e.g. `philosophy: [ ...cards... ]`), then wire that deck
  into the navigation in `assets/app.js` / `index.html` so it can be opened.
  The card shape stays exactly the same.
- Keep prompts as cues to **produce** from (a meaning, a situation, an
  English sentence to say in Italian) — never put the answer inside the
  prompt.
- After editing, sanity-check the file before pushing:
  `node --check assets/data.js` (no output means the syntax is valid).

## Where this fits

This site is the drilling surface, not the whole system:

- **Wondering** remains the spaced-repetition scheduling layer — it decides
  *when* things resurface. This site is for on-demand produce-it reps and
  recycling misses between scheduled reviews; it doesn't replace the
  schedule.
- The **Drive "BAC Recall Engine" folder** is the backup of the source
  material (lesson sheets, misses logs). If this repo were lost, the content
  could be rebuilt from there.
- **Study content only.** Nothing personal goes in this repo — no notes about
  health, people, or anything outside BAC material. It is safe to keep the
  repository public for GitHub Pages.
