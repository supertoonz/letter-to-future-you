(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(n, c, x) { out.push((c ? "PASS " : "FAIL ") + n + (x !== undefined ? "  [" + x + "]" : "")); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function type(id, v) { $(id).value = v; $(id).dispatchEvent(new Event("input", { bubbles: true })); }
  function wishCount() { return Object.keys(store).filter(function (p) { return p.indexOf("wishes/") === 0; }).length; }
  function finish(extra) { document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + (extra || "") + "\n@@END\n"; }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  (async function () {
    await wait(500);
    ok("on open day the app opens on the letter page", !document.getElementById("page-letter").hidden && document.querySelectorAll(".page:not([hidden])").length === 1);
    ok("capsule open on load", $("capsule").dataset.open === "1" && !$("teamLetter").hidden);
    ok("capsule opening recorded", store["capsule/state"].openedAt > 0);
    ok("wish published once", wishCount() === 1 && $("wishes").textContent.indexOf("เบาลง") >= 0, wishCount());
    ok("published wish has only text", Object.keys(store[Object.keys(store).filter(function (p) { return p.indexOf("wishes/") === 0; })[0]]).join() === "t");
    // more live updates must not publish it again
    var db = await window.claude.use("db");
    for (var i = 0; i < 4; i++) { await db.doc("tree/t5").set({ mood: "happy" }); await wait(60); }
    ok("wish still published once after more updates", wishCount() === 1, wishCount());
    // opening a letter that was loaded from the database
    type("keyTry", "1111"); $("open").click(); await wait(80);
    ok("returning player opens letter at once", !$("myLetter").hidden && $("myLetter").textContent.indexOf("shipped the app") >= 0);
    ok("openedAt saved", store["data/users/u_b/letter"].openedAt > 0);
    var box = $("myLetter").querySelector("input[type=checkbox]"); box.checked = false; box.dispatchEvent(new Event("change"));
    await db.doc("tree/t5").set({ mood: "proud" }); await wait(80);
    ok("share tick survives a live update", $("myLetter").querySelector("input[type=checkbox]") === box && box.checked === false);
    // player who watered under the old once-a-day rule can still leave notes
    ok("old waterer can still write a note", !$("noteText").disabled && !$("water").disabled, $("waterText").textContent);
    type("noteText", "ขอบคุณทุกคน"); $("water").click(); await wait(80);
    ok("note saved for old waterer", store["care/u_b"].notes.length === 1 && store["care/u_b"].water === 5);
    // capsule stays open when Light drops
    $("decoClear").click(); await wait(120);
    ok("tree dropped below level 5", $("tree").dataset.level === "4", $("tree").dataset.level);
    ok("page did not change by itself while the player worked", !document.getElementById("page-letter").hidden && location.hash === "");
    ok("capsule stays open after Light drops", $("capsule").dataset.open === "1" && !$("teamLetter").hidden);
    finish();
  })().catch(function (e) { finish("\nCRASH " + (e && e.stack || e)); });
})();
