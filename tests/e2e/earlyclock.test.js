// Someone else's device recorded the capsule as opened, but for this viewer it is not open day yet.
(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  store["capsule/state"] = { solvedAt: 5, openedAt: 6 };
  store["config/round"] = { openAt: "2026-12-22T00:00:00+07:00", teamSize: 5 };
  setTimeout(function () {
    ok("capsule stays closed before open day", $("capsule").dataset.open === "0" && $("teamLetter").hidden);
    ok("wish stays private before open day", !Object.keys(store).some(function (p) { return p.indexOf("wishes/") === 0; }));
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, 800);
})();
