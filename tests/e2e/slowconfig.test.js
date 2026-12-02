(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  function wishCount() { return Object.keys(store).filter(function (p) { return p.indexOf("wishes/") === 0; }).length; }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  setTimeout(function () {
    ok("before config arrives: wish not published", wishCount() === 0, wishCount());
    ok("before config arrives: capsule opening not recorded", !("openedAt" in store["capsule/state"]));
  }, 200);
  setTimeout(function () {
    ok("config arrived", $("hudSealed").textContent.indexOf("12") >= 0, $("hudSealed").textContent);
    ok("after config: capsule closed, wish still private", $("capsule").dataset.open === "0" && wishCount() === 0 && !("openedAt" in store["capsule/state"]));
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, 1200);
})();
