// Every lock is open and another device has already recorded the capsule as opened,
// but open day (22 Dec) has not arrived on this viewer's clock (the test clock is 10 Dec).
(function () { var s = window.__store;
  s["data/users/u_b/letter"] = { answers: { q1: "shipped the app", q2: "long nights" }, mood: "down", key: "1111", treeId: "t2", sealedAt: 1, wish: "ขอให้ปีหน้าเบาลง" };
  s["config/round"] = { openAt: "2026-12-22T00:00:00+07:00", teamSize: 5 };
  s["config/code"] = { clues: ["คำใบ้ ก", "คำใบ้ ข"], salt: "s", hash: "h" };
  s["capsule/state"] = { solvedAt: 5, openedAt: 6 };
  s["tree/t5"] = { mood: "happy" };
  var decos = [{ e: 0, x: 50, y: 50 }, { e: 1, x: 40, y: 60 }, { e: 0, x: 60, y: 70 }];
  s["care/u_b"] = { water: 9, day: "2026-12-01", decos: decos };
  s["care/u_a"] = { water: 5, decos: decos };
  delete s["letters/u_b"]; // this player has not shared yet
})();
