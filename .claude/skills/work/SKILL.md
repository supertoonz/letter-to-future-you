---
name: work
description: Do a piece of work on Letter to future you using the team's lead workflow (branch, build, test, independent review, merge)
argument-hint: <what you want built, fixed or changed>
disable-model-invocation: true
---

Act as the lead for this piece of work, following "How work flows" in `CLAUDE.md` step by step. Read `CLAUDE.md` first if you have not already.

The work requested: $ARGUMENTS

Do this in order:

1. If no work was described above, ask what is wanted and stop.
2. Make sure the working tree is clean and `main` is up to date with the remote. If there are uncommitted changes, say what they are and ask before going on.
3. Plan: list the pieces and the file each one touches. Show the plan in a few lines, then carry on without waiting unless a piece needs a decision only the person can make.
4. If there is more than one piece, run the `structure-checker` agent first and fix what it reports.
5. For each piece: create a branch, then either hand it to a `builder` agent or build it yourself if you already hold the context. If you build it yourself, read `.claude/agents/builder.md` first and follow it exactly as a builder would; a `builder` agent gets that file automatically, you do not. Pieces that touch different files may run in parallel, each in its own worktree.
6. Run `npm test` on each branch. It must pass.
7. Have a `reviewer` agent review each branch. Tell it the branch and what the change claims to do. Do not tell it whether you think the change is correct.
8. On FAIL, fix on the same branch and have it reviewed again. On PASS, fix any "risk" finding about privacy or stored data before merging.
9. Merge each passed branch into `main` with a merge commit that names the review verdict. Run `npm test` on `main`.
10. Report: what was merged, what the reviewer found, what was left undone, and anything waiting on the person.

Never publish to the artifact, push to a remote, or delete a branch as part of this. Those are the person's decisions; list them at the end as next steps.
