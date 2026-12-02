# Letter to future you

A year-end reflection page played as a co-operative team game. Static page published as a Claude artifact: `index.html`, `styles.css` and plain JavaScript. No framework, no build step, no dependencies.

- What the game is: `GAME_DESIGN.md`
- What is built and what is not: `IMPLEMENTATION_PLAN.md`
- Publishing, access rules and data paths: `README.md` (in Thai, like the page's own text)

## Commands

- `npm test` runs every check. It needs Google Chrome; set `CHROME` to the browser binary if it is not in the default macOS location.

## Rules

- Never publish to the artifact yourself. The live page holds real people's letters; a person publishes.
- Never rename or reshape an existing data path. Add fields only.
- Private content stays under `data/users/<id>/`. Nothing from a letter goes to a shared path unless its owner chose to share it.
- Put database content on the page with `textContent`, never as HTML.
- Work on a branch, not on `main`. Run `npm test` before committing.
- Page text is Thai. Code comments follow the language already used in the file.

## Code design

These are the project's own rules. They are written as checks a reviewer can answer yes or no, not as general principles.

- **Three layers, kept apart.**
  - Rules: pure calculation, in `game.js`. No `document`, no `window.claude`, no database. Everything here has a unit test.
  - Render: functions named `render...`. They read state and write the page. They never write to the database and never change state.
  - Actions: event handlers. They validate input, write to the database, update state, then call `render()` or `changed()`.
- **One function, one job.** If describing a function needs the word "and", split it. Keep functions under about 40 lines.
- **One file, one area of the game.** A new feature gets its own section with a `// ----------` heading, or its own file once a file passes about 600 lines. Do not grow an existing function to fit a new feature.
- **Derive, do not store.** Light, level, badges, quest status and lock status are calculated from saved data every time.
- **Validate at the boundary.** Anything read from the database passes through a `clean...` or `parse...` function before use. Data from the database is read-only: copy it before changing it.
- **Database updates only change state.** A live-update callback sets state and calls `changed()`. The only writes not started by a person's click are the three guarded ones in `changed()` (dealing a clue, marking the capsule open, publishing the wish). Do not add another without a guard that makes it run at most once.
- **Name each number once.** Limits and thresholds are constants at the top of the file or values in the config document, never repeated inline.
- **No structure for its own sake.** No classes, frameworks, or helper layers for something used once. Three similar lines are better than an abstraction nobody needs yet.

## Agents

Definitions are in `.claude/agents/`:

- `builder` implements one scoped piece of work on its own branch and tests it.
- `reviewer` reviews a branch before merge and returns PASS or FAIL. Read-only.
- `structure-checker` checks the repository against its expected layout. Read-only.

The order is: structure-checker, then builder on a branch, then reviewer, then merge only on PASS.
