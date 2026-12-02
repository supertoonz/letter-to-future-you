// Moving between pages: one page is shown at a time, the address remembers it, and the host page is editors only.
(function () {
  var out = [], $ = function (i) { return document.getElementById(i); };
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function shown() { return Array.prototype.filter.call(document.querySelectorAll(".page"), function (p) { return !p.hidden; }).map(function (p) { return p.dataset.page; }).join(","); }
  function current() { var a = $("tabs").querySelector('a[aria-current="page"]'); return a ? a.dataset.page : ""; }
  function finish(extra) { document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + (extra || "") + "\n@@END\n"; }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  var editor = new URLSearchParams(location.search).get("me") !== "u_b";
  (async function () {
    await wait(500);
    ok("address #/team opens the team page on load", shown() === "team" && current() === "team", shown());
    ok("every section sits inside exactly one page", ["letterBox", "myLetter", "goalBox", "treeBox", "questBox", "progressBox", "feedBox", "teamLetter", "moodSum", "wall", "hostBox"].every(function (id) { return $(id).closest(".page"); }));
    for (var name of ["letter", "tree", "quests", "team"]) {
      $("tabs").querySelector('a[data-page="' + name + '"]').click(); await wait(60);
      ok("tab " + name + " shows only that page", shown() === name && current() === name && location.hash === "#/" + name, shown());
    }
    ok("status bar and tabs stay visible on every page", !$("topBox").closest(".page") && !$("tabs").closest(".page"));
    location.hash = "#/host"; await wait(60);
    if (editor) ok("editor can open the host page", shown() === "host" && !$("hostBox").hidden, shown());
    else ok("non-editor asking for #/host gets a normal page, host stays hidden", shown() !== "host" && shown().indexOf(",") < 0 && $("page-host").hidden && $("tabHost").hidden, shown());
    location.hash = "#/nonsense"; await wait(60);
    ok("unknown address falls back to one normal page", shown() !== "" && shown().indexOf(",") < 0 && shown() !== "host", shown());
    finish();
  })().catch(function (e) { finish("\nCRASH " + (e && e.stack || e)); });
})();
