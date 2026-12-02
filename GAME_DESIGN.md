# Letter to future you: game design

This document describes Letter to future you as a game: its objective, how the page is laid out as a game screen, and the rules behind every mechanic. Everything described here is built in the page, except the items listed under [Not built yet](#not-built-yet).

## Objective

**Purpose.** Help each person end the year feeling proud of their work, recognised by their teammates, and clear about one thing they want to grow in next year.

**Team goal (the win condition).** Open the team capsule on open day, 22 Dec 2026. The capsule sits under the tree and holds the team's own letter to its future. It has three locks, and no single player can open any of them alone. Everyone wins together.

**Personal goal.** Finish the six quests of the main quest line: seal a letter, care for the team, open the letter, and carry one goal into next year.

## Core concept: one letter each, one letter together

The game is co-operative: the team plays against the deadline, never against each other. It mirrors what each player does alone at the scale of the whole team.

| Each player | The team |
|---|---|
| Writes a letter to their future self | Writes one letter to the future team, one line per player |
| Seals it in an envelope on the tree | Seals it in the capsule under the tree |
| Holds a private 4-digit key | Shares a 4-digit code, split into clues that are dealt out one per player |
| Opens it on 22 Dec | Opens it together on 22 Dec, if all three locks are open |
| Carries one goal into next year | Reads the team letter again at the start of next year's round |

The personal letter is never held back by the team game. Every player can open their own letter on open day whatever happens to the capsule.

## Game elements at a glance

| Element | In this game | Who sees it |
|---|---|---|
| Co-op puzzle | The team capsule with three locks: Letters, Light and Code | Everyone |
| Clue cards | One private clue to the team code for each player who seals | Only you, until you tell your team |
| Currency | Light ✨, earned by every helpful action | Team total is public; your own total is private |
| Team level | The tree, level 1 to 5 | Everyone |
| Quests | A main quest line and side quests | Each player sees their own |
| Badges | Personal badges and team badges | Personal: only you. Team: everyone |
| Tally | Times you have watered | Only you |
| Unlocks | New ornaments and tree effects at each level | Everyone |
| Titles | Seedling, Gardener, Tree keeper | Only you |

## Design principles

1. **Honesty is never punished.** Choosing a heavy mood earns the same Light as any other mood.
2. **Care has a recipient.** Every caring action carries words that another person reads.
3. **Private by default.** A letter belongs to its writer. Sharing is a choice, made one answer at a time.
4. **Compete with the deadline, not with each other.** Team progress is public; personal progress is private.
5. **No waiting.** Every action is available from the first minute, with no daily limits, and nothing is taken away for being absent. The one fixed date is open day, which the team does together.
6. **The game leads to action.** It ends with a team response and a personal goal, not with the reveal.

## Players and roles

| Role | Who | What they do |
|---|---|---|
| Player | Every team member | Completes quests, earns Light, grows the tree |
| Host | Team lead or page owner | Sets dates and team size, seals first, runs the open-day session, commits to one team action |

The host plays as a normal player too. The host cannot read anyone's letter.

## Page design

The page is one column, at most 680px wide, and works on a phone. The tree is the main scene, and writing the letter is the first quest.

```
┌──────────────────────────────────────────────┐
│ HUD                                          │
│ 🌲 Level 3 Green   ✨ 74 / 120 to Lush       │
│ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░   ✉ 7 of 12   ⏳ 21 days  │
├──────────────────────────────────────────────┤
│ TREE SCENE                                   │
│              ★                               │
│             /✉\        "You've got this"     │
│            /🎀✉\                             │
│           /✉ 🔔 ✉\     "Thanks Ploy for…"    │
│          ────┃┃────                          │
│         [ 🎁 TEAM CAPSULE ]                  │
│   ✉ open    ✨ locked    🔢 locked            │
│   Code: [ _ _ _ _ ]   2 guesses left        │
├──────────────────────────────────────────────┤
│ ACTION DOCK                                  │
│ [💧 Water +1 ✨]  [🎀 Thank someone +2 ✨]    │
├──────────────────────────────────────────────┤
│ QUEST BOARD                                  │
│ ✔ 1 Seal your letter               +10 ✨    │
│ ▶ 2 Water the tree with a note      +1 ✨    │
│ ○ 3 Thank a teammate                +2 ✨    │
│ 🔒 4 Open your letter           22 Dec       │
│ Side: water 5 times (2/5)          badge    │
├──────────────────────────────────────────────┤
│ MY PROGRESS (private)                        │
│ Gardener · 17 ✨ · watered 5 times           │
│ My clue: "The first digit is odd"            │
│ 🏅 First seal  🏅 Green thumb  ◌ ◌ ◌        │
├──────────────────────────────────────────────┤
│ TEAM FEED                                    │
│ Newest notes and thank-yous                  │
└──────────────────────────────────────────────┘
```

### Sections

| Section | Contents |
|---|---|
| HUD | Tree level and name, Light bar to the next level, letters sealed out of team size, days to open day |
| Tree scene | Tree, envelopes in mood colours, ornaments, level effects |
| Team capsule | The capsule under the tree, its three locks, the code entry and your guesses left |
| Action dock | The two repeatable actions with their Light reward on the button |
| Quest board | Main quest line with the current quest highlighted, and side quests |
| My progress | Title, personal Light, watering tally, badge shelf and clue card. Marked as visible only to you |
| Team feed | Notes and thank-yous, newest first |

### Page states

| State | When | What changes |
|---|---|---|
| New player | Before sealing | Quest 1 is expanded as the letter form; the action dock is visible but the page leads with "Seal your letter" |
| Sealed | After sealing, before open day | Letter form collapses; the tree, capsule and action buttons move to the top |
| Open day | From 22 Dec | Quest 4 unlocks with a key prompt; the wall of shared answers appears under the tree |
| After | Following open day | Goal quest, mood summary and final team result |

### Feedback moments

| Moment | What the player sees |
|---|---|
| Sealing a letter | Envelope seals, is stamped, flies to the tree and swings into place |
| Watering | Rain falls on the tree and a message confirms "+1 ✨" |
| Earning a badge | The badge fills in on the shelf |
| Tree level up | The tree changes for everyone, and the HUD announces the new level and what it unlocked |
| Lit tree | Lights twinkle and the star glows |
| A lock opens | The lock on the capsule springs open for everyone, with a message in the team feed |
| Capsule opens | The capsule is outlined in gold and the team letter appears below |

All animations respect the reduced-motion setting, as today.

## Light

Light ✨ is the only currency. It is earned and never spent. The only way it goes down is when a player removes their own ornaments.

| Action | Light | Limit |
|---|---|---|
| Seal your letter | 10 | Once per round; rewriting earns nothing extra |
| Water the tree with a note | 1 | 5 per player |
| Hang a thank-you ornament | 2 | 3 per player |

A player who does everything earns 21 Light: 10 for sealing, 5 for watering and 6 for ornaments. Watering and thank-yous still earn Light after open day, so a team that has not lit the tree in time can finish afterwards.

## The tree (team level)

**Team Light per person** is the team's total Light divided by team size. The tree's level depends on that figure, so teams of any size play the same game.

| Level | Name | Light per person | What it unlocks |
|---|---|---|---|
| 1 | Seed | 0 | Bare tree, basic ornaments |
| 2 | Sprout | 3 | Candy and ribbon ornaments |
| 3 | Green | 6 | Full green tree, bell and star ornaments |
| 4 | Lush | 10 | Snowflake and gift ornaments |
| 5 | Lit | 14 | Lights turn on, the star glows and the capsule's Light lock opens |

The tree drops a level only if players remove ornaments. Once the capsule has opened it stays open whatever happens to the tree. For reference, if 70% of the team seals and those players each water five times and hang two ornaments, the team reaches 13.3 per person, just short of Lit. Lighting the tree needs most of the team to take part fully. The thresholds are starting values kept in the config, to be tuned after the first round. If the host has not set the team size, the page divides by the number of sealed letters, which makes levels much easier to reach.

Mood only colours the envelope. It never changes the tree.

## The team capsule

The capsule is the co-operative puzzle. It holds the team letter and opens only when all three locks are open.

| Lock | Opens when | What it asks of the team |
|---|---|---|
| ✉ Letters | 70% of the team has sealed a letter | Take part |
| ✨ Light | The tree reaches level 5, Lit | Care for each other |
| 🔢 Code | Someone enters the correct 4-digit team code | Talk to each other and solve it |

### The team letter

When sealing, each player can add one line: a wish for the team next year. The lines go into the capsule without names. Nobody can read them until the capsule opens, when they are shown together as one letter from the team to its future self.

### The team code

- When the host presses "Start the team code", the page generates a 4-digit code that the host never sees, and 12 clues that together identify it. Examples: "The first digit is odd", "The second and third digits add up to 9", "The last digit is larger than the first".
- Each player receives one clue card when they seal their letter. Clues are dealt so that the least-held clue goes out next, which spreads them as widely as possible.
- One clue is never enough. Players have to compare clues, in a meeting or in chat, to work out the code. That conversation is the team-building.
- Anyone can enter a guess. Each player has 2 guesses for the whole game, so guesses need to be agreed. A wrong guess only says "not yet".
- If the team is smaller than 12, or some players do not seal, the host can switch on "show unheld clues" at any time. The clues nobody holds then appear on the capsule for everyone. The puzzle is always solvable.

### If a lock is still closed on open day

The capsule stays under the tree and the team can keep working on it. It opens whenever the last lock opens. Personal letters open on 22 Dec regardless.

### Reward

The team letter is the reward. The host may add a real one, such as a team lunch, announced at the invite.

### Known limit

The code and clues are stored where the page can read them, so a technical player could look them up. This is a team game, not a security feature.

## Quests

### Main quest line

| # | Quest | Opens | Reward |
|---|---|---|---|
| 1 | Seal your letter | Start | 10 Light, First seal badge, your clue card |
| 2 | Water the tree with a note | After quest 1 | 1 Light |
| 3 | Thank a teammate with an ornament | After quest 1 | 2 Light |
| 4 | Open your letter | 22 Dec | Opened badge |
| 5 | Share one answer with the team | After quest 4 | Brave share badge |
| 6 | Set one goal for next year | After quest 4 | Goal setter badge |

Quests 4 and 5 are optional. A player who chooses not to open or not to share can skip to quest 6.

Watering and thanking are open to every player from the first minute, including players who have not sealed a letter.

### Side quests

| Quest | Reward |
|---|---|
| Hang all 3 thank-you ornaments | Thankful badge |
| Water 1, 3 and 5 times | Green thumb, Rain maker and Tree keeper badges |
| React to 3 shared answers after open day | Good listener badge |

## Badges, tally and titles

**Personal badges** are shown only to the player who earned them: First seal, Green thumb, Rain maker, Tree keeper, Thankful, Opened, Brave share, Good listener, Goal setter.

**Team badges** are shown to everyone:

| Badge | Condition |
|---|---|
| Halfway there | Half the team has sealed |
| Full house | The whole team has sealed |
| Lit | The tree reached level 5 before open day |
| Code breakers | The team code was solved |
| Capsule opened | All three locks are open |
| Everyone thanked | At least 10 thank-you ornaments on the tree |

**Watering tally.** The page counts how many times a player has watered, up to 5.

**Titles.** A player's personal Light gives a private title: Seedling from 0, Gardener from 13, Tree keeper from 19.

## Mechanics in detail

### Letter

- Three questions: what you are proudest of, what was hardest and what you learned, and what you want to get better at next year.
- At least one answer is required. A draft is saved in the browser while writing.
- An optional fourth line holds a wish for the team next year. It goes into the team capsule without a name, not into the personal letter.
- The player sets a 4-digit key and seals the letter. The key is a ritual: the real protection is that only the writer's account can read the letter.
- A sealed letter can be rewritten until open day. It cannot be opened before open day.

### Mood

- The player picks one of 12 moods in three groups: bright, neutral and heavy.
- The letter appears on the tree as an unnamed envelope in the mood's colour.
- Mood never changes Light or the tree's level.

### Watering with a note

- Each player can water 5 times, at any time. Watering asks for a short encouragement note to the whole team, up to 140 characters.
- Notes appear in the team feed without the writer's name.
- Notes are stored under the writer's account in data every player's page can read. The host can trace an abusive note, and so can a technical teammate. Players are told "shown without your name", not "anonymous".

### Thank-you ornaments

- Each ornament thanks one teammate: the player searches for the teammate by name and writes one sentence about what they did. Leaving the teammate empty thanks the whole team.
- Thank-yous show both names in the team feed. Recognition is public on purpose.
- A player can remove their own ornaments. Removing one takes back its Light.

### Open day

- From 22 Dec a player can open their letter with their key. Opening is optional.
- The player ticks which answers to share to the team wall, and can unshare at any time.
- Teammates can react to a shared letter with one of four fixed reactions. There are no free-text comments.

### Mood summary

- After open day the page shows the mix of moods as counts per group.
- It is shown only when there are 5 or more letters. Below that, individual people are too easy to identify.
- The host uses it to choose one team action and announces that action to the team.

### Carry forward

- After opening, the player turns the "next year" answer into one goal and can name a buddy. The goal is private.
- The goal can be edited at any time.
- Reminders are calendar invites sent by the host. The page sends no notifications.

## Timeline

| Stage | Dates | What happens |
|---|---|---|
| 1. Invite | As soon as the page is published | Host seals first, explains the capsule and its three locks, and gives 15 protected minutes to write |
| 2. Write and seal | Any time before 22 Dec | Players complete quest 1 and receive clue cards; the Letters lock should open |
| 3. Tend and solve | Any time before 22 Dec | Watering and thank-yous push the tree to Lit; the team compares clues and cracks the code |
| 4. Open together | 22 Dec | 45-minute session: open the capsule and read the team letter, then open personal letters privately and share one answer |
| 5. Team response | Same week | Host reviews the mood mix and commits to one concrete change |
| 6. Carry forward | From 22 Dec | Goal and buddy |

## Rules and limits

| Rule | Value |
|---|---|
| Letters per player per round | 1, rewritable until open day |
| Answer length | Up to 4,000 characters each |
| Watering | 5 times per player, no daily limit |
| Note length | Up to 140 characters |
| Ornaments | Up to 3 per player |
| Team wish | 1 line per player, up to 140 characters |
| Clue cards | 1 per player who seals, from a set of 12 |
| Code guesses | 2 per player for the whole game |
| Mood summary | Hidden under 5 letters |
| Open day | 22 Dec 2026, 00:00 Bangkok time |

## Privacy

| Information | Who can see it |
|---|---|
| Letter text, mood choice, key | The writer only |
| Personal Light, title, badges, watering tally | The player only |
| Clue card | The player only, until they choose to tell the team |
| Team wishes | Nobody until the capsule opens, then everyone, without names |
| Lock status and number of guesses used | Everyone |
| Envelope colour on the tree | Everyone, without a name |
| Watering notes | Everyone, shown without a name on the page but traceable in the data |
| Thank-you ornaments | Everyone, with both names |
| Team Light, tree level, team badges, letters sealed | Everyone, as totals |
| Shared answers and reactions | Everyone, with names |
| Personal goal and check-ins | The writer only |

Known limit: envelopes appear on the tree as they are sealed. In a small team, someone watching the tree can guess whose envelope just arrived. Players in teams under 5 should be told this before they pick a mood.

## Deliberately left out

- **Individual leaderboards.** Ranking people on a reflection activity rewards the loudest players and embarrasses the quiet ones. The team competes with the deadline instead.
- **Daily limits, streaks and any loss of Light.** People take leave in December, and a team should be able to finish the whole game in one sitting if it wants to.
- **Light for mood, length or sharing.** Paying for these would push people to write what scores well, not what is true.
- **Lists of who has not taken part.** They make a voluntary activity feel compulsory.
- **Free-text replies to letters.** A reply to a personal reflection is easy to get wrong.
- **Host access to letters or individual moods.** People would stop writing honestly.

## Not built yet

- **Next round.** The page runs one round. A 2027 round that shows the 2026 letter, goal and team letter beside the new form is not built.
- **Mid-year check-in.** The goal is saved and editable, but there is no separate check-in entry.
- **Notes floating around the tree.** Notes appear in the team feed only.
- **Animations for badges and the capsule opening.** Both change state without an animation.
- **Reminders.** Calendar invites from the host; the page sends nothing.

## How we know it worked

| Measure | Target for the first round |
|---|---|
| Share of the team that sealed a letter | 70% or more |
| Tree level on open day | Level 5, Lit |
| Team capsule | Opened on open day, with the code solved from shared clues |
| Players who received at least one thank-you | Most of the team |
| Players who completed quest 6 (set a goal) | Half or more of those who opened |
| Team action announced by the host | 1, within a week of open day |

These targets are first guesses. Review them with the team after the first round.
