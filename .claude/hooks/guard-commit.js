#!/usr/bin/env node
// Claude Code hook: runs before every Bash command Claude wants to run (see .claude/settings.json).
// It lets everything through except `git commit`, which it blocks when
//   1. the current branch is main, or
//   2. `npm test` fails (skipped when only Markdown files have changed).
// Exit code 2 blocks the command and shows the message below to Claude. Exit code 0 lets it run.
// This guards Claude only. A person running git in their own terminal is not affected.
"use strict";
const { execFileSync, spawnSync } = require("node:child_process");

function block(message) {
  process.stderr.write(message + "\n");
  process.exit(2);
}

let input = {};
try {
  input = JSON.parse(require("node:fs").readFileSync(0, "utf8") || "{}");
} catch (e) {
  process.exit(0); // not the input we expect: do not get in the way
}

const command = (input.tool_input && input.tool_input.command) || "";
// `git commit`, also with options before the subcommand such as `git -c name=value commit`
const isCommit = /(^|[\s;&|(])git(\s+-\S+(\s+[^\s-]\S*)?)*\s+commit(\s|$)/.test(command);
if (!isCommit) process.exit(0);

const cwd = input.cwd || process.cwd();
function git(args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

let branch, root;
try {
  branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  root = git(["rev-parse", "--show-toplevel"]);
} catch (e) {
  process.exit(0); // not a git repository
}

if (branch === "main") {
  block(
    "Blocked by .claude/hooks/guard-commit.js: commits go on a branch, not on main.\n" +
    "Create the branch in a separate command first (git checkout -b feature/...), then commit.\n" +
    "Merging a reviewed branch into main with `git merge` is not blocked."
  );
}

// Files that differ from the last commit, staged or not, plus new files.
const changed = git(["status", "--porcelain"]).split("\n").filter(Boolean).map((line) => line.slice(3).split(" -> ").pop());
const docsOnly = changed.length > 0 && changed.every((file) => /\.md$/i.test(file));
if (docsOnly) process.exit(0);

const test = spawnSync("npm", ["test"], { cwd: root, encoding: "utf8", timeout: 240000 });
if (test.status !== 0) {
  const output = ((test.stdout || "") + (test.stderr || "")).trim().split("\n");
  const failures = output.filter((line) => /^(FAIL|CRASH|JSERROR|not ok|SOME FAILED|no results)/.test(line));
  block(
    "Blocked by .claude/hooks/guard-commit.js: `npm test` did not pass, so the commit was not made.\n" +
    (test.error ? "Could not finish the tests: " + test.error.message + "\n" : "") +
    (failures.length ? failures.slice(0, 20).join("\n") : output.slice(-20).join("\n")) +
    "\nFix the failure and commit again. Do not skip or weaken the test."
  );
}
process.exit(0);
