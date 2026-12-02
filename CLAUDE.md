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

## Agents

Definitions are in `.claude/agents/`:

- `builder` implements one scoped piece of work on its own branch and tests it.
- `reviewer` reviews a branch before merge and returns PASS or FAIL. Read-only.
- `structure-checker` checks the repository against its expected layout. Read-only.

The order is: structure-checker, then builder on a branch, then reviewer, then merge only on PASS.
