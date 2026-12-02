// Every lock is open and the clock is past the default open date, but the host has moved open day later
// and set a larger team. The config arrives after everything else (see ?slow=config in run.sh).
(function () { var s = window.__store;
  s["data/users/u_b/letter"] = { answers: { q1: "x" }, mood: "down", key: "1111", treeId: "t2", sealedAt: 1, wish: "must stay private", wishId: "w_b" };
  s["config/round"] = { openAt: "2026-12-30T00:00:00+07:00", teamSize: 12 };
  s["config/code"] = { clues: ["a", "b"], salt: "s", hash: "h" };
  s["capsule/state"] = { solvedAt: 5 };
  s["tree/t5"] = { mood: "happy" };
  var decos = [{ e: 0, x: 50, y: 50 }, { e: 1, x: 40, y: 60 }, { e: 0, x: 60, y: 70 }];
  s["care/u_b"] = { water: 5, decos: decos };
  s["care/u_a"] = { water: 5, decos: decos };
})();
