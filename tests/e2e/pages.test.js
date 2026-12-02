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
    ok("pages are not nested", document.querySelector(".page .page") === null && document.querySelectorAll(".page").length === 5);
    ok("every section sits inside a page", ["letterBox", "myLetter", "goalBox", "treeBox", "questBox", "progressBox", "feedBox", "teamLetter", "moodSum", "wall", "hostBox"].every(function (id) { return $(id).closest(".page"); }));
    for (var name of ["letter", "tree", "quests", "team"]) {
      $("tabs").querySelector('a[data-page="' + name + '"]').click(); await wait(60);
      ok("tab " + name + " shows only that page", shown() === name && current() === name && location.hash === "#/" + name, shown());
    }
    // far down a long page, changing page must start the new page at its top
    document.body.style.minHeight = "6000px"; window.scrollTo(0, 3000); await wait(60);
    $("tabs").querySelector('a[data-page="tree"]').click(); await wait(120);
    var top = $("page-tree").getBoundingClientRect().top;
    ok("changing page from far down starts the new page at its top", window.scrollY < 3000 && top >= 0 && top < window.innerHeight, "scrollY " + Math.round(window.scrollY) + " top " + Math.round(top));
    ok("focus moves to the new page", document.activeElement === $("page-tree"));
    document.body.style.minHeight = ""; window.scrollTo(0, 0);
    // on a 320px phone the content is 288px wide: every tab must still be fully on screen
    $("main").style.maxWidth = "288px"; await wait(60);
    var bar = $("tabs").getBoundingClientRect();
    var tabsIn = Array.prototype.filter.call($("tabs").querySelectorAll("a"), function (a) { return !a.hidden; });
    ok("all tabs fit on a narrow phone", $("tabs").scrollWidth <= $("tabs").clientWidth + 1 && tabsIn.every(function (a) { var r = a.getBoundingClientRect(); return r.width > 30 && r.left >= bar.left - 1 && r.right <= bar.right + 1; }), tabsIn.length + " tabs, bar " + Math.round(bar.width) + "px");
    ok("tab labels are not cut off on a narrow phone", tabsIn.every(function (a) { var t = a.lastElementChild; return t.scrollWidth <= t.clientWidth + 1; }));
    $("main").style.maxWidth = "";
    ok("status bar and tabs stay visible on every page", !$("topBox").closest(".page") && !$("tabs").closest(".page"));
    location.hash = "#/host"; await wait(60);
    if (editor) ok("editor can open the host page", shown() === "host" && !$("hostBox").hidden, shown());
    else ok("non-editor asking for #/host gets a normal page, host stays hidden", shown() !== "host" && shown().indexOf(",") < 0 && $("page-host").hidden && $("tabHost").hidden, shown());
    location.hash = "#/nonsense"; await wait(60);
    ok("unknown address falls back to one normal page", shown() !== "" && shown().indexOf(",") < 0 && shown() !== "host", shown());
    finish();
  })().catch(function (e) { finish("\nCRASH " + (e && e.stack || e)); });
})();
