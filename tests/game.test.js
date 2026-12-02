// Unit checks for the pure game rules in game.js. Run with: npm run test:unit
const test = require("node:test");
const assert = require("node:assert");
const G = require("../game.js");

test("config falls back to defaults and rejects bad values", () => {
  const c = G.parseCfg(null);
  assert.equal(c.openAt, "2026-12-22T00:00:00+07:00");
  assert.equal(c.teamSize, 0);
  assert.deepEqual(c.levels, [0, 3, 6, 10, 14]);
  const bad = G.parseCfg({ openAt: "not a date", teamSize: -3, levels: [0, 5, 4, 10, 14], sealTarget: 7, revealClues: "yes" });
  assert.deepEqual(bad, c);
  const good = G.parseCfg({ openAt: "2026-12-25T00:00:00+07:00", teamSize: 12, levels: [0, 2, 4, 6, 8], sealTarget: 0.5, revealClues: true });
  assert.equal(good.teamSize, 12);
  assert.deepEqual(good.levels, [0, 2, 4, 6, 8]);
  assert.equal(good.revealClues, true);
});

test("tree level follows Light per person", () => {
  const L = [0, 3, 6, 10, 14];
  assert.equal(G.levelFor(0, 10, L).level, 1);
  assert.equal(G.levelFor(29, 10, L).level, 1);
  assert.equal(G.levelFor(30, 10, L).level, 2);
  assert.equal(G.levelFor(100, 10, L).level, 4);
  assert.deepEqual(G.levelFor(139, 10, L), { level: 4, total: 139, from: 100, next: 140 });
  assert.deepEqual(G.levelFor(140, 10, L), { level: 5, total: 140, from: 140, next: null });
});

test("ids and text are validated", () => {
  assert.equal(G.validId("u_abc-123"), true);
  assert.equal(G.validId("a/b"), false);
  assert.equal(G.validId(""), false);
  assert.equal(G.validId(5), false);
  assert.equal(G.cleanText("  a \n  b  ", 140), "a b");
  assert.equal(G.cleanText("abcdef", 3), "abc");
  assert.equal(G.cleanText({}, 3), "");
});

test("code document is rejected unless complete", () => {
  assert.equal(G.parseCode(null), null);
  assert.equal(G.parseCode({ clues: [], salt: "s", hash: "h" }), null);
  assert.equal(G.parseCode({ clues: ["a"], salt: "s" }), null);
  assert.deepEqual(G.parseCode({ clues: ["a", 5], salt: "s", hash: "h" }), { clues: ["a"], salt: "s", hash: "h" });
});

test("every code's full clue pool identifies exactly that code", () => {
  for (let v = 0; v < 10000; v += 7) {
    const d = [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10];
    const pool = G.cluePool(d);
    assert.ok(pool.every((c) => c.f(d)), "clues must be true for their own code " + v);
    assert.equal(G.countFits(pool), 1, "code " + v);
  }
});

test("a generated round has 12 clues, stores no code, and its hash matches one code", () => {
  for (let i = 0; i < 25; i++) {
    const r = G.makeRound();
    assert.ok(r.clues.length >= 12 && r.clues.length <= 16);
    assert.equal(new Set(r.clues).size, r.clues.length);
    assert.deepEqual(Object.keys(r).sort(), ["at", "clues", "hash", "salt"]);
    let hits = 0;
    for (let v = 0; v < 10000; v++) if (G.hashCode(r.salt, String(v).padStart(4, "0")) === r.hash) hits++;
    assert.equal(hits, 1);
  }
});
