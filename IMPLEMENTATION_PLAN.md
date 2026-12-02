# Letter to future you: implementation plan

This plan turns the design in [GAME_DESIGN.md](GAME_DESIGN.md) into work on the existing page. It keeps the current stack: a static page published as a Claude artifact, using the artifact's `db` and `user` capabilities, with no framework and no build step.

## Status on 2 Dec 2026

Phases 0 to 5 and the goal from phase 6 are built in [index.html](index.html), [styles.css](styles.css) and the script files listed in the [README](README.md). The plan below refers to a single `app.js`; that file has since been split by area of the game into `state.js`, `letter.js`, `tree.js`, `capsule.js`, `progress.js` and `main.js`. They were built together, not released phase by phase. The pure game rules were then moved into [game.js](game.js). The page is tested by `npm test`: unit checks for the rules, and three play-throughs in a headless browser against a stand-in database. It has not yet been published or tested on the real artifact.

An independent review of the first version found four bugs, all fixed and covered by tests: data loaded from the database is read-only and was being modified, which broke opening a letter and republished the team wish repeatedly; the wish could be published before the config had loaded; and the capsule could close again when Light dropped. Remaining accepted risks are listed in the README.

Built differently from the plan below:

| Planned | Built | Why |
|---|---|---|
| Open day 23 Dec | Open day 22 Dec, set in the host panel | Requested |
| Watering once a day | 5 waterings per player, at any time | No waiting between actions |
| 3 guesses a day shared by the team | 2 guesses per player for the whole game, stored in `guesses/<player id>` | No waiting; needs no shared counter |
| Unheld clues posted one a day from 16 Dec | Host switches on "show unheld clues" in the host panel | No waiting |
| SHA-256 hash of the code | A small built-in hash function | Works without waiting on the browser's crypto API; neither is secure against a determined player |
| `cluesFrom` in config | `revealClues` in config | Follows from the change above |

Not built: the 2027 round, the mid-year check-in, and a separate test copy of the artifact. Publishing a test copy first is still the recommended next step.

## Ground rules

1. **Letters already sealed must keep working.** The 2026 round is live. No existing path is renamed or migrated.
2. **Derive, do not store.** Light, tree level, personal title, badges and lock status are calculated in the browser from data that already exists. Nothing new is stored for them, so they cannot go out of sync.
3. **Develop on a copy.** Publish a second, separate artifact as a test copy. It has its own empty database and its own config, so open day can be set to any date for testing. Publish to the real artifact only after the checks at the end of each phase pass.
4. **Publish to the same artifact URL.** A new URL means a new, empty database.
5. **All text from the database is set with `textContent`**, as the page does today. Notes, thank-yous and wishes are written by other people and must never be inserted as HTML.

## Phases

| Phase | Delivers | Needed by | Size |
|---|---|---|---|
| 0. Foundations | File split, config document, test copy | Before anything else | Small |
| 1. Light and tree levels | HUD, team progress, five tree levels, mood no longer affects the tree | 6 Dec | Medium |
| 2. Care with words | Watering notes, thank-you ornaments, team feed | 11 Dec | Medium |
| 3. Team capsule | Three locks, team wish, clue cards, code guessing | 11 Dec | Large |
| 4. Quests and progress | Quest board, badges, titles, new page order | 15 Dec | Medium |
| 5. Open day | Share chosen answers, reactions, mood summary, capsule reveal | 22 Dec | Medium |
| 6. Carry forward | Goal, buddy, check-in, next round | January 2027 | Medium |

Phases 2 and 3 do not depend on each other and can be built in either order. If time is short, phase 4 can ship after open day without harming the game: the tree, care and capsule work without the quest board.

## Phase 0: foundations

### Split the file

| File | Contents |
|---|---|
| `index.html` | Markup only |
| `styles.css` | Everything now in the `<style>` block |
| `app.js` | Everything now in the `<script>` block |

Publish `styles.css` and `app.js` as supporting files of the artifact. No behaviour changes in this step; check the page looks and works exactly as before.

### Config document

Create `config/round`, readable by everyone and writable by editors only.

| Field | Example | Replaces |
|---|---|---|
| `openAt` | `2026-12-23T00:00:00+07:00` | `OPEN_AT` in the script and five hardcoded dates in the HTML |
| `teamSize` | `12` | New |
| `year` | `2026` | New |
| `levels` | `[0, 3, 6, 10, 14]` | New: Light per person for each tree level |
| `sealTarget` | `0.7` | New: share of the team needed for the Letters lock |
| `cluesFrom` | `2026-12-16` | New: first day unheld clues are posted |

The page keeps today's values as defaults when the document is missing, so it still works before the host sets it up. Every date shown in the HTML is rendered from `openAt`, including the "Open it here in 20 days" line, which is currently fixed text.

### Host panel

Add a small panel shown only when `user.canEdit()` is true. It edits `config/round`. In phase 3 it gains a "Start the team code" button.

## Phase 1: Light and tree levels

- **Calculate team Light** from existing data: 10 per document in `tree`, plus watering and ornaments from `care`. Divide by `teamSize`.
- **Replace `treeState()`** in `app.js`. The current formula uses the average mood and has a wilted state. The new one returns a level from 1 to 5 using `levels` from config.
- **Map levels to visuals.** The page has four tree looks today (wilted, pale, green, lush). Reuse pale for Seed and Sprout, green for Green, lush without lights for Lush, and lush with lights for Lit. Remove the wilted look and its text.
- **Reword the mood picker.** Remove the lines saying heavy moods make the tree pale, in `GROUPS` and in the hint under the picker.
- **Add the HUD** above the tree: level name, Light bar to the next level, "7 of 12 sealed" from the count of `tree` documents, and the days counter that exists today.
- **Unlock ornaments by level.** Filter the `DECOS` list by current level.

**Check:** on the test copy, seal letters from two accounts with heavy moods and confirm the tree does not get worse; add care and confirm the level rises and never falls.

## Phase 2: care with words

### Watering notes

- The water button opens a one-line input, up to 140 characters. Saving stores the note and waters in one write.
- Stored in the player's existing `care/<id>` document as a `notes` list of `{text, day}`.
- Watering in phase 1 scored from the existing `water` count, so earlier waterings keep their Light.

### Thank-you ornaments

- Choosing an ornament opens a form: pick a teammate, write one sentence.
- The teammate picker uses `user.search(q)`, which the page's existing `profile` scope already allows. Store the teammate's id, never their name; resolve names with `user.profiles(ids)` when rendering.
- Each entry in the existing `decos` list gains `to` (teammate id) and `msg`.
- Extend `cleanDecos()` to validate the new fields and cap `msg` length.

### Team feed

A list under the tree, built from all `care` documents: notes without a name, thank-yous with both names, newest first. Show the most recent 20.

**Check:** a note written by one account appears for another without a name; a thank-you shows both names; removing an ornament lowers team Light.

## Phase 3: team capsule

### Team wish

- Add an optional fourth field to the letter form: one wish for the team next year, up to 140 characters.
- Save it in the player's private letter document as `wish`. Access rules cannot hide shared data until a date, so the wish stays private until the capsule opens.
- When the capsule is open and the player next loads the page, the page copies the wish to `wishes/<random id>` and records that id privately so it is copied only once. Wishes therefore appear as each player visits; at the open-day session everyone has the page open, so they arrive together.

### Starting the code

The host presses "Start the team code" once. The page then:

1. Picks a random 4-digit code. The host never sees it, so the host can play.
2. Builds clues from a fixed list of clue types (odd or even digit, sum of two digits, one digit larger than another, and similar) and keeps adding clues until exactly one code out of 10,000 fits them all. Pad to 12 clues.
3. Writes the clues, a random salt and the SHA-256 hash of salt plus code to `config/code`. The code itself is not stored.

### Dealing clues

- When a player seals, the page counts how many times each clue is already held, picks the least-held, and writes its number into the player's existing `tree/<treeId>` document as `clue`. That document is already unnamed, so nobody can see who holds which clue.
- Players who sealed before this phase shipped get a clue the next time they load the page.
- The player's clue is shown in their private progress area.
- From `cluesFrom`, clues that no `tree` document holds are shown on the tree, one more each day. This is calculated, not stored.

### Guessing

- A guess is hashed in the browser and compared with the stored hash.
- Each guess writes a document to `guesses` with the day. The page allows a guess only when fewer than 3 documents exist for today, Bangkok time.
- A correct guess writes `capsule/state` with `solvedAt`. A wrong guess shows "not yet".

### Locks

All three are calculated: Letters from the `tree` count against `teamSize` and `sealTarget`; Light from tree level 5; Code from `capsule/state`. The capsule is open when all three are, and the date is on or after `openAt`.

### Known limits

- The guess limit and the hash are enforced by the page, not by the database. A technical player could bypass both. The design accepts this.
- Two players sealing at the same moment may receive the same clue. Unheld clues are posted later, so the puzzle stays solvable.

**Check:** run a full round on the test copy with three accounts: start the code, seal, confirm each account sees a different clue, use up three guesses and confirm the fourth is refused, enter the right code, and confirm the wishes appear only after all locks open.

## Phase 4: quests and progress

- **Reorder the page** to match the layout in the design: HUD, tree and capsule, action buttons, quest board, private progress, team feed. The letter form moves into quest 1 and is expanded for players who have not sealed.
- **Quest board.** Each quest's state is calculated from existing data: sealed letter, first watering, first ornament, and after open day the opened, shared and goal records.
- **Badges and titles.** A single list in `app.js` of `{id, name, earned(state)}`. The shelf renders that list. Adding a badge later is one line.
- **Store one new private field:** `openedAt` in the player's letter document, written when they first open their letter, so the Opened badge survives a reload.
- **Feedback.** "+1 ✨" on the buttons, a level-up message in the HUD, and a lock-open message in the feed. All respect the reduced-motion setting.

**Check:** a new account sees quest 1 expanded; after sealing, the form collapses and the daily quest leads; badges match the account's actual history after a reload.

## Phase 5: open day

- **Share chosen answers.** Replace the single share button with a tick box per answer. The `letters/<id>` document already stores answers by question, so it simply holds only the ticked ones.
- **Reactions.** Four fixed reactions. Each player's reactions are stored in `reactions/<their id>` as a map from letter id to reaction. Counts are calculated from all `reactions` documents.
- **Mood summary.** Counts per mood group from the `tree` documents, shown from open day and only when there are 5 or more.
- **Capsule reveal.** When the capsule is open, show the wishes together as one letter.

**Check:** on the test copy, set `openAt` to the past. Share one answer and confirm only that answer is visible from another account; confirm the mood summary is hidden with 4 letters and shown with 5.

## Phase 6: carry forward

- **Goal.** After opening, the player writes one goal and may pick a buddy with the same teammate picker. Stored privately at `data/users/<id>/goal-2027`.
- **Check-in.** From June the page offers a short check-in, saved in the same document.
- **Next round.** The 2026 letter stays at its current path. The 2027 round writes to `letter-2027`, chosen from `year` in config, and shows the 2026 letter, goal and team letter beside the new form.
- **Reminders** are calendar invites from the host. No code.

## Data model after all phases

| Path | Who can read | Who can write | Holds | Phase |
|---|---|---|---|---|
| `data/users/<id>/letter` | Owner only | Owner only | Answers, mood, key, tree id; adds `wish`, `wishId`, `openedAt` | Exists; 3, 4 |
| `data/users/<id>/goal-2027` | Owner only | Owner only | Goal, buddy id, check-ins | 6 |
| `tree/<random id>` | Everyone | Contributors | Mood; adds `clue` number | Exists; 3 |
| `care/<id>` | Everyone | That player | Water count and day, ornaments; adds `notes`, and `to` and `msg` on ornaments | Exists; 2 |
| `letters/<id>` | Everyone | That player | Shared answers only | Exists; 5 |
| `config/round` | Everyone | Editors | Dates, team size, thresholds | 0 |
| `config/code` | Everyone | Editors | Clues, salt, code hash | 3 |
| `guesses/<id>` | Everyone | That player | Number of guesses used | 3 |
| `capsule/state` | Everyone | Contributors | `solvedAt` | 3 |
| `wishes/<random id>` | Everyone | Contributors | One wish, no name | 3 |
| `reactions/<id>` | Everyone | That player | Map of letter id to reaction | 5 |

## Access rules

The declaration is always the full set: any rule left out when publishing is removed. The complete declaration after phase 5:

```json
{
  "db": { "rules": [
    { "path": "letters", "read": "view", "write": "owner" },
    { "path": "letters/{self}", "write": "interact" },
    { "path": "care", "read": "view", "write": "owner" },
    { "path": "care/{self}", "write": "interact" },
    { "path": "reactions", "read": "view", "write": "owner" },
    { "path": "reactions/{self}", "write": "interact" },
    { "path": "guesses", "read": "view", "write": "owner" },
    { "path": "guesses/{self}", "write": "interact" },
    { "path": "config", "read": "view", "write": "admin" }
  ] },
  "user": { "scopes": ["profile"] }
}
```

`tree`, `capsule` and `wishes` use the default: everyone signed in can read, Contributors can write. Publish the full set above with the new page. Update the rules block in [README.md](README.md) at the same time.

## Checks before each release

There is no automated test suite, and adding one is not worth it for a page this size. Before publishing to the real artifact:

1. Run the phase's check on the test copy with at least two accounts, one of them a Contributor who is not the owner.
2. Open the page in light and dark themes and at phone width.
3. Confirm a letter sealed before the change still shows as sealed and, on the test copy with a past `openAt`, still opens with its key.
4. List each collection the phase writes and confirm nothing private appears in a shared path, in particular that no wish is in `wishes` before the capsule opens and no letter text is in `tree`.

## Risks

| Risk | Effect | Handling |
|---|---|---|
| Phase 3 ships after people have sealed | Early players have no clue card | Clues are dealt on next page load |
| Team size in config is wrong | Levels and the Letters lock are too easy or too hard | Host can correct it at any time; everything recalculates |
| Thresholds turn out too hard | Tree is not lit by 23 Dec | `levels` is in config and can be lowered mid-round; the capsule also stays solvable after open day |
| An abusive note | Shown to the whole team without a name | Notes sit in the author's own `care` document, so the host can identify the author and the owner can delete it |
| A player bypasses the guess limit or reads the clues from the data | The code is solved without teamwork | Accepted; stated in the design |
