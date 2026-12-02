// The letter loads but the config never arrives (?drop=config). A page must still appear.
(function () {
  var out = [], $ = function (i) { return document.getElementById(i); };
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  function shown() { return Array.prototype.filter.call(document.querySelectorAll(".page"), function (p) { return !p.hidden; }).map(function (p) { return p.dataset.page; }).join(","); }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  setTimeout(function () { ok("shortly after load: still waiting for the config, no page yet", shown() === "", shown()); }, 800);
  setTimeout(function () {
    ok("after the wait: a page is shown anyway", shown() === "tree", shown());
    ok("exactly one tab is marked current", $("tabs").querySelectorAll('a[aria-current="page"]').length === 1);
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, 4000);
})();
