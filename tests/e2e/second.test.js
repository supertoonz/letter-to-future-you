(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  setTimeout(function () {
    ok("non-editor: host panel hidden", $("hostBox").hidden);
    ok("early sealer gets a clue on load", Number.isInteger(store["tree/t2"].clue) && store["tree/t2"].mood === "down", JSON.stringify(store["tree/t2"]));
    ok("clue is one nobody held", store["tree/t2"].clue !== 0);
    ok("sealed player starts on the tree page", !$("page-tree").hidden && $("page-letter").hidden && !$("sealed").hidden);
    ok("non-editor: no host tab", $("tabHost").hidden);
    ok("unheld clues shown when host reveals", !$("pubCluesBox").hidden && $("pubClues").children.length === 1, $("pubClues").textContent);
    ok("guess box visible", !$("codeRow").hidden);
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, 800);
})();
