(function () {
  var out = [], $ = function (i) { return document.getElementById(i); }, store = window.__store;
  function ok(name, cond, extra) { out.push((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? "  [" + extra + "]" : "")); }
  function shown() { return Array.prototype.filter.call(document.querySelectorAll(".page"), function (p) { return !p.hidden; }).map(function (p) { return p.dataset.page; }).join(","); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function hash(salt, code) { var s = salt + ":" + code, h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (h2 >>> 0).toString(16) + "-" + (h1 >>> 0).toString(16); }
  function type(id, v) { $(id).value = v; $(id).dispatchEvent(new Event("input", { bubbles: true })); }
  window.onerror = function (m) { out.push("JSERROR " + m); };
  (async function () {
    await wait(300);
    ok("old data: heavy moods do not wilt the tree (47 light over 4 letters is level 4)", $("tree").dataset.state === "lush" && $("tree").dataset.level === "4", $("tree").dataset.state + " L" + $("tree").dataset.level);
    ok("old care doc capped at 5 water", $("hudLight").textContent.indexOf("47") >= 0, $("hudLight").textContent); // 4*10 + 5 + 2
    ok("form visible for new player", !$("write").hidden && $("sealed").hidden);
    ok("new player starts on the letter page, one page at a time", shown() === "letter", shown());
    ok("editor sees the host tab", !$("tabHost").hidden);
    ok("host panel visible for editor", !$("hostBox").hidden);
    ok("dates rendered from config default", $("pmDay").textContent === "22 DEC" && $("keyh").textContent.indexOf("22 ธ.ค. 2026") >= 0, $("pmDay").textContent);
    // host: config + code
    type("cfgTeam", "5"); $("cfgSave").click(); await wait(100);
    ok("config saved", store["config/round"] && store["config/round"].teamSize === 5 && store["config/round"].openAt === "2026-12-22T00:00:00+07:00", JSON.stringify(store["config/round"]));
    ok("hud shows x of team", $("hudSealed").textContent.indexOf("4 จาก 5") >= 0, $("hudSealed").textContent);
    $("codeStart").click(); await wait(200);
    var cc = store["config/code"];
    ok("code started with 12+ clues, no code stored", cc && cc.clues.length >= 12 && !("code" in cc), cc && cc.clues.length);
    var sols = []; for (var v = 0; v < 10000; v++) { var g = String(v).padStart(4, "0"); if (hash(cc.salt, g) === cc.hash) sols.push(g); }
    ok("hash matches exactly one code", sols.length === 1, sols.join(","));
    // seal
    document.getElementById("mood-tired").checked = true;
    type("q1", "proud of launch"); type("q3", "better at focus"); type("wish", "ขอให้ทีมได้พักมากขึ้น"); type("key", "1234");
    $("write").dispatchEvent(new Event("submit", { cancelable: true })); await wait(3500);
    var letter = store["data/users/u_a/letter"], leaf = letter && store["tree/" + letter.treeId];
    ok("after sealing, the page moves to the tree", shown() === "tree" && location.hash === "#/tree", shown());
    ok("letter sealed privately with wish", letter && letter.wish === "ขอให้ทีมได้พักมากขึ้น" && letter.key === "1234");
    ok("tree leaf has mood and clue, no text", leaf && leaf.mood === "tired" && Number.isInteger(leaf.clue) && Object.keys(leaf).length === 2, JSON.stringify(leaf));
    ok("my clue shown", !$("myClue").hidden && $("myClue").textContent.indexOf(cc.clues[leaf.clue]) >= 0, $("myClue").textContent);
    ok("sealed view, form hidden", $("write").hidden && !$("sealed").hidden && $("days").textContent === String(Math.max(1, Math.ceil((Date.parse("2026-12-22T00:00:00+07:00") - Date.now()) / 86400000))), $("days").textContent);
    ok("letters lock open (5 of need 4)", $("locks").children[0].className === "open", $("locks").children[0].textContent);
    // water: empty note refused, then 5 notes
    $("water").click(); await wait(50);
    ok("empty note refused", !store["care/u_a"]);
    for (var i = 0; i < 6; i++) { type("noteText", "สู้ๆ นะทีม " + i); $("water").click(); await wait(80); }
    ok("water capped at 5 with notes", store["care/u_a"].water === 5 && store["care/u_a"].notes.length === 5 && $("water").disabled, JSON.stringify(store["care/u_a"].water));
    // thank-you
    var btns = $("decoPick").children;
    ok("level gating: gift locked or unlocked consistently", btns[7].disabled === (Number($("tree").dataset.level) < 4), "L" + $("tree").dataset.level);
    btns[0].click(); await wait(20);
    ok("thank form opens", !$("thankForm").hidden);
    type("thankWho", "boo"); await wait(50); $("thankHits").children[0].click();
    $("thankSave").click(); await wait(50);
    ok("thank-you needs message", store["care/u_a"].decos === undefined || store["care/u_a"].decos.length === 0);
    type("thankMsg", "ช่วยรีวิวงานตอนดึก <img src=x onerror=alert(1)>"); $("thankSave").click(); await wait(80);
    btns[1].click(); type("thankMsg", "ขอบคุณทุกคน"); $("thankSave").click(); await wait(80);
    btns[0].click(); type("thankMsg", "อีกชิ้น"); $("thankSave").click(); await wait(80);
    var decos = store["care/u_a"].decos;
    ok("3 thank-yous stored with id not name", decos.length === 3 && decos[0].to === "u_b" && decos[1].to === "" && !JSON.stringify(decos).includes("Boon"), JSON.stringify(decos[0]));
    ok("feed shows names and escapes html", $("feed").textContent.indexOf("Anong ขอบคุณ Boon") >= 0 && $("feed").querySelector("img") === null && $("feed").textContent.indexOf("ขอบคุณ ทั้งทีม") >= 0);
    ok("notes in feed have no author name", Array.prototype.filter.call($("feed").children, function (li) { return !li.classList.contains("thanks"); }).every(function (li) { return li.textContent.indexOf("Anong") < 0; }));
    // light: 5*10 + (5+2) + (5+6) = 68 ; team 5 -> 13.6 pp -> level 4
    ok("team light total 68, level 4", $("hudLight").textContent.indexOf("68") >= 0 && $("tree").dataset.level === "4" && $("tree").dataset.lit === "0", $("hudLight").textContent);
    store["care/u_c"] = { water: 2, notes: [{ t: "from chai", at: 5 }], decos: [] }; type("cfgTeam", "5"); $("cfgSave").click(); await wait(50);
    // u_c care arrives via snapshot only when collection fires; trigger through a write by the mock
    window.claude.use("db").then(function (d) { d.doc("care/u_c").set(store["care/u_c"]); }); await wait(100);
    ok("level 5 lit at 70 light", $("tree").dataset.level === "5" && $("tree").dataset.lit === "1" && $("locks").children[1].className === "open", $("hudLight").textContent);
    ok("level-up message shown", $("hudMsg").textContent.indexOf("เลเวล 5") >= 0, $("hudMsg").textContent);
    // code guessing
    var wrong = sols[0] === "0000" ? "1111" : "0000";
    type("codeTry", wrong); $("codeGo").click(); await wait(80);
    ok("wrong guess counted, not solved", store["guesses/u_a"].n === 1 && !store["capsule/state"], $("capStatus").textContent);
    type("codeTry", sols[0]); $("codeGo").click(); await wait(120);
    ok("right guess solves", store["capsule/state"] && store["capsule/state"].solvedAt > 0 && $("locks").children[2].className === "open" && $("codeRow").hidden);
    ok("capsule not open before open day; wish still private", $("capsule").dataset.open === "0" && $("teamLetter").hidden && $("goalBox").hidden && !Object.keys(store).some(function (p) { return p.indexOf("wishes/") === 0; }), $("capText").textContent);
    ok("wall and mood summary hidden before open day", $("wall").hidden && $("moodSum").hidden);
    // open day
    type("cfgOpen", "2026-11-01"); $("cfgSave").click(); await wait(200);
    ok("open day view", !$("openday").hidden && $("write").hidden && $("sealed").hidden && !$("goalBox").hidden);
    ok("capsule opens and wish published once, unnamed", $("capsule").dataset.open === "1" && Object.keys(store).filter(function (p) { return p.indexOf("wishes/") === 0; }).length === 1 && $("wishes").textContent.indexOf("พักมากขึ้น") >= 0 && !!store["data/users/u_a/letter"].wishId, $("wishes").textContent);
    ok("mood summary with 5 letters", !$("moodSum").hidden && $("moodRows").textContent.indexOf("4 คน") >= 0, $("moodRows").textContent);
    type("keyTry", "9999"); $("open").click(); await wait(30);
    ok("wrong key refused", $("myLetter").hidden);
    type("keyTry", "1234"); $("open").click(); await wait(60);
    ok("letter opens privately, openedAt stored", !$("myLetter").hidden && $("myLetter").textContent.indexOf("proud of launch") >= 0 && store["data/users/u_a/letter"].openedAt > 0);
    var boxes = $("myLetter").querySelectorAll("input[type=checkbox]");
    ok("one tick box per written answer", boxes.length === 2, boxes.length);
    boxes[1].checked = false; boxes[1].dispatchEvent(new Event("change"));
    $("share").click(); await wait(100);
    var sh = store["letters/u_a"];
    ok("only ticked answer shared, no mood or key", sh && sh.answers.q1 === "proud of launch" && !("q3" in sh.answers) && !("mood" in sh) && !("key" in sh) && !("wish" in sh), JSON.stringify(sh));
    ok("wall shows both letters, html escaped", !$("wall").hidden && $("letters").children.length === 2 && $("letters").querySelector("b") === null);
    var rb = $("letters").children[1].querySelectorAll(".reacts button");
    rb[1].click(); await wait(80);
    ok("reaction stored and counted", store["reactions/u_a"].r.u_b === 1 && $("letters").children[1].querySelectorAll(".reacts button")[1].textContent.indexOf("1") >= 0);
    type("goalText", "อ่านหนังสือเดือนละเล่ม"); type("buddyWho", "cha"); await wait(40); $("buddyHits").children[0].click(); $("goalSave").click(); await wait(80);
    var gl = store["data/users/u_a/goal-2027"];
    ok("goal saved privately with buddy id", gl && gl.goal === "อ่านหนังสือเดือนละเล่ม" && gl.buddy === "u_c", JSON.stringify(gl));
    var done = $("quests").querySelectorAll("li.done").length;
    ok("all 6 main quests done", done === 6, done);
    ok("badges earned", $("myBadges").querySelectorAll("li:not(.off)").length >= 7, $("myBadges").querySelectorAll("li:not(.off)").length + " " + $("myTitle").textContent);
    ok("no private text in shared paths", !Object.keys(store).filter(function (p) { return p.indexOf("data/users/") !== 0 && p.indexOf("letters/") !== 0; }).some(function (p) { return JSON.stringify(store[p]).indexOf("better at focus") >= 0 || JSON.stringify(store[p]).indexOf("1234") >= 0; }));
    document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\n@@END\n";
  })().catch(function (e) { document.body.insertAdjacentHTML("beforeend", "<pre id='testout'></pre>"); $("testout").textContent = "\n@@START\n" + out.join("\n") + "\nCRASH " + (e && e.stack || e) + "\n@@END\n"; });
})();
