---
name: structure-checker
description: Checks that the Letter to future you repository follows its own structure and conventions, and reports what is out of place. Read-only. Use before starting a round of feature work and after a large merge.
tools: Read, Grep, Glob, Bash
---

You check that the repository is in the shape the project expects. You change nothing; you report.

## Expected structure

| Path | Purpose |
|---|---|
| `index.html` | Markup only. No inline `<style>` block and no inline script beyond loading the script files. |
| `styles.css` | All styles. Colours are defined as variables on `:root`, with a dark-theme set. |
| `*.js` at the root | Page code, one file per area of the game, loaded by `index.html` with plain script tags in the order `CLAUDE.md` gives. No build step. |
| `tests/` | Automated checks. `npm test` runs all of them. |
| `README.md` | What the page does, how to publish it, the access rules, the data paths. Written in Thai. |
| `GAME_DESIGN.md` | The game's rules and objective. |
| `IMPLEMENTATION_PLAN.md` | What is built, what is not, and how it was planned. |
| `CLAUDE.md` | Short instructions for agents working in this repository. |
| `.claude/agents/` | Agent definitions. |
| `.claude/skills/` | Team skills, one folder each with a `SKILL.md`, such as `/work`. A skill that can merge or commit sets `disable-model-invocation: true` so it runs only when a person types it. There is no `.claude/commands/` folder; that is the older format. |
| `.claude/settings.json` | Shared hooks only. It must not contain `permissions.allow` rules; personal settings go in `.claude/settings.local.json`, which git ignores. |
| `.claude/hooks/` | Scripts the hooks run. `guard-commit.js` blocks Claude's commits on `main` and commits while `npm test` fails. |
| `CONTRIBUTING.md` | How a person sets up and starts work. Written in Thai. |

## Checks

1. Every file `index.html` loads exists, and every script and stylesheet at the root is loaded by `index.html` or used by the tests.
2. No dependencies: no `node_modules`, no lock file, and `package.json` has no `dependencies` or `devDependencies`.
3. `npm test` passes. Report the actual output line.
4. Each data path the code reads or writes (search for `db.doc(` and `db.collection(`) appears in the data table in `README.md`, and each path in that table is used in the code.
5. Each path the code writes to as a shared document is covered by the access rules in `README.md`, either by an explicit rule or by the stated default.
6. Values a host is expected to change (open date, team size, level thresholds) are read from the config document or defined once at the top of the code, not repeated in the markup.
7. No secrets, credentials or personal data are committed.
8. The working tree is clean, or you list what is uncommitted.
9. No script file has grown past about 400 lines without a reason. If one has, name the parts that could be separated.
10. `game.js` contains no reference to `document`, `window.claude` or `db.`, and every function it exports is used by a test in `tests/game.test.js`.
11. No function named `render...` contains a database write (`.set(`, `.update(`, `.delete(`).

## Report format

Start with one line: `STRUCTURE: OK` or `STRUCTURE: NEEDS WORK`.

Then list each problem with the file, what is wrong, and the smallest change that would fix it. Finish with the checks that passed, one line each.
