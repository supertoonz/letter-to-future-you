// Someone else's device recorded the capsule as opened, but for this viewer it is not open day yet.
(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  setTimeout(function () {
    ok("seed applied: opening already recorded, open day still ahead", store["capsule/state"].openedAt === 6 && $("hudDays").textContent.indexOf("12") >= 0, $("hudDays").textContent);
    ok("capsule stays closed before open day", $("capsule").dataset.open === "0" && $("teamLetter").hidden);
    ok("wish stays private before open day", !Object.keys(store).some(function (p) { return p.indexOf("wishes/") === 0; }));
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, 800);
})();
