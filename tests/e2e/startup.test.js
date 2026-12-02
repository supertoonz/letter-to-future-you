// Start-up states. Run with ?stall=1 (the connection never answers) or ?signedout=1 (a visitor with no account).
(function () {
  var out = [], $ = function (i) { return document.getElementById(i); };
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  function shown() { return Array.prototype.filter.call(document.querySelectorAll(".page"), function (p) { return !p.hidden; }).map(function (p) { return p.dataset.page; }).join(","); }
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight); }
  var stalled = new URLSearchParams(location.search).get("stall") === "1";
  window.onerror = function (m) { out.push("JSERROR " + m); };
  setTimeout(function () {
    if (stalled) {
      ok("while loading: no page yet, only the status bar", shown() === "", shown());
      ok("while loading: connecting message is visible", visible($("appStatus")) && $("appStatus").textContent.indexOf("กำลังเชื่อมต่อ") >= 0, $("appStatus").textContent);
    } else {
      ok("not signed in: the message is visible", visible($("appStatus")) && $("appStatus").textContent.indexOf("เข้าสู่ระบบ") >= 0 && $("appStatus").classList.contains("err"), $("appStatus").textContent);
      ok("not signed in: one page is shown", shown() === "letter", shown());
    }
  }, 600);
  // a stalled connection gives up waiting after 10 seconds and shows a page so the visitor is not left with nothing
  setTimeout(function () {
    if (stalled) {
      ok("after a long wait: a page appears with a visible notice", shown() === "letter" && visible($("appStatus")) && $("appStatus").textContent.indexOf("ยังเชื่อมต่อ") >= 0, shown() + "|" + $("appStatus").textContent);
    }
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  }, stalled ? 11000 : 700);
})();
