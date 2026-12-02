# Letter to future you

A year-end reflection page played as a co-operative team game. Static page published as a Claude artifact: `index.html`, `styles.css` and plain JavaScript. No framework, no build step, no dependencies.

- What the game is: `GAME_DESIGN.md`
- What is built and what is not: `IMPLEMENTATION_PLAN.md`
- Publishing, access rules and data paths: `README.md` (in Thai, like the page's own text)
- How a person sets up and starts work: `CONTRIBUTING.md` (in Thai)

## Commands

- `npm test` runs every check. It needs Google Chrome; set `CHROME` to the browser binary if it is not in the default macOS location.
- `npm run preview` opens the page locally with a stand-in database. `npm run preview:openday` does the same with the clock set to open day.

## Rules

- Never publish to the artifact yourself. The live page holds real people's letters; a person publishes.
- Never rename or reshape an existing data path. Add fields only.
- Private content stays under `data/users/<id>/`. Nothing from a letter goes to a shared path unless its owner chose to share it.
- Put database content on the page with `textContent`, never as HTML.
- Work on a branch, not on `main`. Run `npm test` before committing. A hook enforces both: `.claude/hooks/guard-commit.js` blocks any `git commit` you run on `main`, and any commit while `npm test` fails (tests are skipped when only Markdown files changed). Do not edit, disable or work around the hook; if it blocks something that should be allowed, tell the person.
- Page text is Thai. Code comments follow the language already used in the file.

## Code design

These are the project's own rules. They are written as checks a reviewer can answer yes or no, not as general principles.

- **One file per area of the game.** `game.js` (pure rules), `state.js` (shared state, constants, helpers, live data), `letter.js`, `tree.js`, `capsule.js`, `progress.js`, `nav.js` (which page is showing), and `main.js` (render everything, start up). They are plain scripts loaded in that order by `index.html`.
- **How files share things.** All mutable state lives in one object, `S`, defined in `state.js`. Each file is wrapped in `(function (L) { ... })(window.Letter)`. Constants and helpers from `state.js` are named once at the top of the file (`var $ = L.$`). A function from any other file is called as `L.name()`, and a file lists what it offers others at its end (`L.name = name`). Do not add other globals.
- **Pages.** The markup is grouped into `<div class="page" id="page-NAME">` blocks and `nav.js` shows one at a time from the `#/NAME` address. Every element still exists in the document on every page, so code and tests can reach it; a new screen is a new page block plus a tab, not a new HTML file. Send the player to another page with `L.go("NAME")`. A message the player must see wherever they are (connection, sign-in) goes in `#appStatus` in the status bar; when an action's result appears on another page, either take the player there or name the page in the message.
- **Three layers, kept apart.**
  - Rules: pure calculation, in `game.js`. No `document`, no `window.claude`, no database. Everything here has a unit test.
  - Render: functions named `render...`. They read state and write the page. They never write to the database and never change state.
  - Actions: event handlers. They validate input, write to the database, update state, then call `render()` or `changed()`.
- **One function, one job.** If describing a function needs the word "and", split it. Keep functions under about 40 lines.
- **New feature, new home.** A feature that belongs to an existing area goes in that area's file. A new area gets a new file, as does any file that passes about 400 lines. Do not grow an existing function to fit a new feature.
- **Derive, do not store.** Light, level, badges, quest status and lock status are calculated from saved data every time.
- **Validate at the boundary.** Anything read from the database passes through a `clean...` or `parse...` function before use. Data from the database is read-only: copy it before changing it.
- **Database updates only change state.** A live-update callback sets state and calls `changed()`. The only writes not started by a person's click are the three guarded ones called from `changed()` in `main.js` (dealing a clue, marking the capsule open, publishing the wish). Do not add another without a guard that makes it run at most once.
- **Name each number once.** Limits and thresholds are constants at the top of the file or values in the config document, never repeated inline.
- **No structure for its own sake.** No classes, frameworks, or helper layers for something used once. Three similar lines are better than an abstraction nobody needs yet.

## Agents

Definitions are in `.claude/agents/`:

- `builder` implements one scoped piece of work on its own branch and tests it.
- `reviewer` reviews a branch before merge and returns PASS or FAIL. Read-only.
- `structure-checker` checks the repository against its expected layout. Read-only.

## How work flows

The main session acts as the lead. It splits the work, hands pieces to agents, and is the only one that merges. Follow these steps for any change larger than a one-line fix. The `/work` skill in `.claude/skills/work/SKILL.md` starts this sequence for a described piece of work.

1. **Plan.** List the pieces of work and which file each one touches. Two pieces that touch the same file are done one after the other, not in parallel.
2. **Check the ground.** Run `structure-checker` before a round of several pieces, and fix what it reports first.
3. **Build.** One branch per piece, named `feature/...`, `fix/...`, `refactor/...` or `docs/...`. Give the piece to a `builder`, in its own worktree when pieces run in parallel. The lead may build a piece itself when it already holds the context; it still uses a branch, and it reads `.claude/agents/builder.md` first and follows it, because only a spawned `builder` is given that file automatically.
4. **Test.** `npm test` must pass on the branch. Changed behaviour needs a check that would have failed before the change.
5. **Review.** A `reviewer` that did not write the code reviews the branch. Give it the branch and what the change claims to do, not an opinion on whether it is correct.
6. **Fix and re-review.** On FAIL, fix on the same branch and review again. On PASS, fix any "risk" finding that touches privacy or stored data before merging; other findings can be listed as follow-ups.
7. **Merge.** The lead merges into `main` with a merge commit that names the review verdict, then runs `npm test` on `main`.
8. **Report.** Tell the person what was merged, what the reviewer found, and what was left undone.

What only a person decides: publishing to the artifact, pushing to a remote, deleting branches, and accepting a risk the reviewer raised about privacy or real people's data.
