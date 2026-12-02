// ความคืบหน้าและวันเปิด: แถบสถานะ ภารกิจ เหรียญ จดหมายที่แชร์ สรุปความรู้สึก เป้าหมาย และแผงผู้จัด
(function (L) {
  "use strict";
  var S = L.S, validId = L.validId, parseCfg = L.parseCfg, parseCode = L.parseCode, makeRound = L.makeRound, GROUPS = L.GROUPS,
    DECOS = L.DECOS, DECO_LEVEL = L.DECO_LEVEL, LEVELS = L.LEVELS, REACTS = L.REACTS, MAX_DECOS = L.MAX_DECOS, WATER_MAX = L.WATER_MAX,
    LIGHT_SEAL = L.LIGHT_SEAL, LIGHT_WATER = L.LIGHT_WATER, LIGHT_DECO = L.LIGHT_DECO, TITLES = L.TITLES, moodOf = L.moodOf,
    EN_MONTHS = L.EN_MONTHS, $ = L.$, el = L.el, setStatus = L.setStatus, openAt = L.openAt, isOpenDay = L.isOpenDay, bkk = L.bkk,
    openLabel = L.openLabel, goalPath = L.goalPath, nameOf = L.nameOf, wirePicker = L.wirePicker, daysLeft = L.daysLeft,
    writeError = L.writeError;

  function cleanReacts(d) {
    var out = {}, r = d && d.r;
    if (r && typeof r === "object") Object.keys(r).slice(0, 500).forEach(function (k) {
      if (validId(k) && Number.isInteger(r[k]) && r[k] >= 0 && r[k] < REACTS.length) out[k] = r[k];
    });
    return out;
  }

  function reactRow(letterId) {
    var row = el("div", "reacts"), mineR = cleanReacts(S.uid && S.reactions[S.uid]);
    REACTS.forEach(function (emoji, i) {
      var n = 0;
      Object.keys(S.reactions).forEach(function (id) { if (cleanReacts(S.reactions[id])[letterId] === i) n++; });
      var b = el("button", "", emoji + (n ? " " + n : "")); b.type = "button";
      b.setAttribute("aria-pressed", mineR[letterId] === i ? "true" : "false");
      b.disabled = !S.db || !S.uid;
      b.dataset.k = letterId + ":" + i;
      b.addEventListener("click", function () {
        var next = cleanReacts(S.reactions[S.uid]);
        if (next[letterId] === i) delete next[letterId]; else next[letterId] = i;
        b.disabled = true;
        S.db.doc("reactions/" + S.uid).set({ r: next })
          .then(function () {
            S.reactions[S.uid] = { r: next }; L.render();
            Array.prototype.forEach.call(document.querySelectorAll(".reacts button"), function (x) { if (x.dataset.k === letterId + ":" + i) x.focus(); });
          })
          .catch(function () { b.disabled = false; });
      });
      row.appendChild(b);
    });
    return row;
  }

  function fillDates() {
    var p = bkk(openAt()), label = openLabel();
    $("pmDay").textContent = p.d + " " + EN_MONTHS[p.m]; $("pmYear").textContent = String(p.y);
    $("fxDate").textContent = p.d + " " + EN_MONTHS[p.m];
    $("postmark").setAttribute("aria-label", "เปิดจดหมายได้ตั้งแต่วันที่ " + label);
    $("lede").textContent = "เขียนถึงตัวเองเรื่องงาน ปิดผนึกไว้ แล้วมาเปิดพร้อมกันทั้งทีมวันที่ " + label;
    $("noticeText").textContent = "คุณถือกุญแจคนเดียว ตั้งแต่วันที่ " + label + " คุณจะเปิดอ่านหรือไม่เปิดก็ได้ และเลือกแชร์เฉพาะคำตอบที่อยากแชร์ได้ สิ่งเดียวที่ไปอยู่บนต้นไม้ของทีมคือสีความรู้สึก ซึ่งไม่มีชื่อกำกับ";
    $("keyh").textContent = "ใช้เปิดจดหมายในวันที่ " + label + " ตั้งเลขที่จำได้ และอย่าใช้รหัสผ่านจริงของคุณ";
    $("daysText").textContent = "วัน จนถึงวันที่เปิดได้ " + label;
  }

  function renderHud() {
    var li = L.levelInfo(), n = S.sealedIds.length;
    $("hudLevel").textContent = "🌲 เลเวล " + li.level + " " + LEVELS[li.level - 1][0];
    $("hudLight").textContent = li.next === null ? "✨ " + li.total + " แสงเต็มแล้ว" : "✨ " + li.total + " / " + li.next + " ถึงเลเวล " + LEVELS[li.level][0];
    var pct = li.next === null ? 100 : Math.max(0, Math.min(100, (li.total - li.from) / Math.max(1, li.next - li.from) * 100));
    $("hudBar").style.width = pct + "%";
    $("hudSealed").textContent = "✉ ปิดผนึกแล้ว " + n + (S.cfg.teamSize > 0 ? " จาก " + S.cfg.teamSize + " คน" : " ฉบับ");
    $("hudDays").textContent = isOpenDay() ? "⏳ ถึงวันเปิดแล้ว" : "⏳ อีก " + daysLeft() + " วันถึงวันเปิด";
    if (S.ready && S.treeLoaded && S.careLoaded) {
      if (S.lastLevel !== null && li.level > S.lastLevel) {
        var unlocked2 = DECOS.filter(function (e, i) { return DECO_LEVEL[i] === li.level; }).join(" ");
        setStatus($("hudMsg"), "ต้นไม้ขึ้นเป็นเลเวล " + li.level + " " + LEVELS[li.level - 1][0] +
          (li.level === 5 ? " ไฟติดแล้ว กุญแจแสงของแคปซูลเปิด" : unlocked2 ? " ปลดล็อกของประดับ " + unlocked2 : ""));
      }
      S.lastLevel = li.level;
    }
  }

  function questState() {
    var c = L.myCare(), openDay = isOpenDay();
    var opened = !!S.mine && (S.unlocked || Number.isFinite(S.mine.openedAt));
    var myReacts = Object.keys(cleanReacts(S.uid && S.reactions[S.uid])).length;
    return { sealed: !!S.mine, water: c.water, decos: c.decos.length, openDay: openDay, opened: opened, shared: S.shared, goal: !!S.goal, reacts: myReacts, light: L.myLight() };
  }

  function questItem(list, done, locked, text, reward, isNow) {
    var li = el("li", done ? "done" : locked ? "locked" : isNow ? "now" : "");
    li.appendChild(el("span", "ic", done ? "✔" : locked ? "🔒" : isNow ? "▶" : "○"));
    li.appendChild(el("span", "tx", text));
    li.appendChild(el("span", "rw", reward));
    list.appendChild(li);
  }

  function renderQuests() {
    var s = questState(), label = openLabel();
    var main = [
      [s.sealed, false, "ปิดผนึกจดหมายถึงตัวเอง", "+" + LIGHT_SEAL + " ✨ และคำใบ้รหัสทีม"],
      [s.water >= 1, false, "รดน้ำต้นไม้ด้วยข้อความให้กำลังใจ", "+" + LIGHT_WATER + " ✨"],
      [s.decos >= 1, false, "แขวนคำขอบคุณให้เพื่อนร่วมทีม", "+" + LIGHT_DECO + " ✨"],
      [s.opened, !s.openDay || !s.sealed, "เปิดจดหมายของคุณ", s.openDay ? "เหรียญ" : label],
      [s.shared, !s.opened, "แชร์คำตอบหนึ่งข้อให้ทีม (ไม่บังคับ)", "เหรียญ"],
      [s.goal, !s.openDay, "ตั้งเป้าหมายหนึ่งข้อสำหรับปีหน้า", s.openDay ? "เหรียญ" : label]
    ];
    var box = $("quests"), found = false;
    box.textContent = "";
    main.forEach(function (q) {
      var isNow = !found && !q[0] && !q[1];
      if (isNow) found = true;
      questItem(box, q[0], q[1], q[2], q[3], isNow);
    });
    var side = $("sideQuests");
    side.textContent = "";
    questItem(side, s.water >= WATER_MAX, false, "รดน้ำครบ " + WATER_MAX + " ครั้ง (" + s.water + "/" + WATER_MAX + ")", "เหรียญ");
    questItem(side, s.decos >= MAX_DECOS, false, "แขวนคำขอบคุณครบ " + MAX_DECOS + " ชิ้น (" + s.decos + "/" + MAX_DECOS + ")", "เหรียญ");
    questItem(side, s.reacts >= 3, !s.openDay, "ส่งกำลังใจให้จดหมายที่เพื่อนแชร์ 3 ฉบับ", "เหรียญ");
  }

  var MY_BADGES = [
    ["✉️ ผนึกแรก", function (s) { return s.sealed; }],
    ["💧 มือเย็น", function (s) { return s.water >= 1; }],
    ["🌧️ ผู้เรียกฝน", function (s) { return s.water >= 3; }],
    ["🌳 คนดูแลต้นไม้", function (s) { return s.water >= WATER_MAX; }],
    ["🎀 ช่างขอบคุณ", function (s) { return s.decos >= MAX_DECOS; }],
    ["🔓 เปิดซองแล้ว", function (s) { return s.opened; }],
    ["🦁 กล้าแชร์", function (s) { return s.shared; }],
    ["👂 ผู้ฟังที่ดี", function (s) { return s.reacts >= 3; }],
    ["🎯 มีเป้าหมาย", function (s) { return s.goal; }]
  ];

  function renderBadges(box, list) {
    box.textContent = "";
    list.forEach(function (b) { box.appendChild(el("li", b[1] ? "" : "off", b[0])); });
  }

  function renderProgress() {
    var s = questState(), title = TITLES[0][1], l = L.locks(), n = S.sealedIds.length;
    TITLES.forEach(function (t) { if (s.light >= t[0]) title = t[1]; });
    $("myTitle").textContent = title + " · ✨ " + s.light + " · รดน้ำ " + s.water + " ครั้ง · ขอบคุณ " + s.decos + " ชิ้น";
    var ci = L.myClueIndex();
    $("myClue").hidden = ci < 0;
    if (ci >= 0) $("myClue").textContent = "🔎 คำใบ้ของคุณ: " + S.codeCfg.clues[ci] + " (เอาไปเทียบกับคำใบ้ของเพื่อน)";
    renderBadges($("myBadges"), MY_BADGES.map(function (b) { return [b[0], !!b[1](s)]; }));
    renderBadges($("teamBadges"), [
      ["🌗 มาครึ่งทาง", n >= Math.max(1, Math.ceil(L.teamEff() / 2))],
      ["🏠 ครบทั้งทีม", S.cfg.teamSize > 0 && n >= S.cfg.teamSize],
      ["💡 ไฟติด", l.light],
      ["🧩 นักถอดรหัส", l.code],
      ["🎁 แคปซูลเปิด", L.capsuleOpen() || (l.letters && l.light && l.code)],
      ["💝 ขอบคุณกันทั่ว", L.ornamentCount() >= 10]
    ]);
  }

  function renderWall() {
    var box = $("letters");
    $("wall").hidden = !isOpenDay() || S.wallDocs.length === 0;
    // สร้างใหม่เฉพาะเมื่อเนื้อหาเปลี่ยน โฟกัสของคนที่ใช้คีย์บอร์ดจะได้ไม่หายทุกครั้งที่ข้อมูลอื่นอัปเดต
    var sig = JSON.stringify([S.uid, S.wallDocs.map(function (d) { return [d.id, d.data(), nameOf(d.id)]; }), S.reactions]);
    if (sig === S.wallSig) return;
    S.wallSig = sig; box.textContent = "";
    var docs = S.wallDocs.slice().sort(function (a, b) { return (a.id === S.uid ? -1 : 0) - (b.id === S.uid ? -1 : 0); });
    docs.forEach(function (d) { box.appendChild(L.letterCard(d.id, d.data() || {}, d.id === S.uid, { react: true })); });
  }

  function renderAfter() {
    var openDay = isOpenDay(), capOpen = L.capsuleOpen();
    $("afterBox").hidden = !openDay;
    $("teamLetter").hidden = !capOpen;
    var ul = $("wishes"); ul.textContent = "";
    if (capOpen) S.wishes.forEach(function (t) { ul.appendChild(el("li", "", t)); });
    $("wishEmpty").hidden = S.wishes.length > 0;
    var counts = { "1": 0, "0": 0, "-1": 0 }, n = 0;
    S.sealedIds.forEach(function (id) { var m = moodOf(S.tree[id].mood); if (m) { counts[String(m[4])]++; n++; } });
    $("moodSum").hidden = !(openDay && n >= 5);
    var rows = $("moodRows"); rows.textContent = "";
    GROUPS.forEach(function (g) {
      var li = el("li");
      li.appendChild(el("b", "", g[1])); li.appendChild(el("span", "", counts[String(g[0])] + " คน"));
      rows.appendChild(li);
    });
    $("goalBox").hidden = !(openDay && S.ready && S.uid);
    $("goalSave").disabled = !S.db || !S.uid;
    if (S.goal && !S.goalDirty && document.activeElement !== $("goalText")) {
      $("goalText").value = typeof S.goal.goal === "string" ? S.goal.goal : "";
      if (validId(S.goal.buddy)) { S.buddyTo = S.goal.buddy; $("buddyPicked").textContent = "คู่หู: " + nameOf(S.goal.buddy); }
    }
  }

  function renderHost() {
    $("hostBox").hidden = !(S.canEdit && S.db && S.ready);
    if (!S.canEdit) return;
    if (!S.hostDirty) {
      $("cfgTeam").value = S.cfg.teamSize > 0 ? String(S.cfg.teamSize) : "";
      var p = bkk(openAt());
      $("cfgOpen").value = p.y + "-" + String(p.m + 1).padStart(2, "0") + "-" + String(p.d).padStart(2, "0");
      $("cfgReveal").checked = S.cfg.revealClues;
    }
    $("codeStart").hidden = !!S.codeCfg;
    $("codeState").textContent = S.codeCfg
      ? "รหัสทีมเริ่มแล้ว มีคำใบ้ " + S.codeCfg.clues.length + " ข้อ แจกให้คนที่ปิดผนึกคนละข้อ คุณเองก็ไม่รู้รหัส จึงเล่นด้วยได้"
      : "ยังไม่ได้เริ่มรหัสทีม กดเริ่มหนึ่งครั้ง ระบบจะสุ่มรหัสและคำใบ้ให้ คุณจะไม่เห็นรหัส";
  }

  $("goalText").addEventListener("input", function () { S.goalDirty = true; });

  $("goalSave").addEventListener("click", function () {
    var st = $("goalStatus"), text = $("goalText").value.trim().slice(0, 500);
    if (!S.db || !S.uid) return;
    if (!text) { setStatus(st, "เขียนเป้าหมายหนึ่งข้อก่อนบันทึก", true); $("goalText").focus(); return; }
    var body = { goal: text, buddy: validId(S.buddyTo) ? S.buddyTo : "", at: Date.now() };
    $("goalSave").disabled = true; setStatus(st, "กำลังบันทึก…");
    S.db.doc(goalPath()).set(body)
      .then(function () { S.goal = body; S.goalDirty = false; setStatus(st, "บันทึกแล้ว แก้ไขได้ทุกเมื่อ"); L.render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("goalSave").disabled = false; });
  });

  ["cfgTeam", "cfgOpen", "cfgReveal"].forEach(function (id) { $(id).addEventListener("input", function () { S.hostDirty = true; }); });

  $("cfgSave").addEventListener("click", function () {
    var st = $("hostStatus"), team = parseInt($("cfgTeam").value, 10), day = $("cfgOpen").value;
    if (!S.db || !S.canEdit) return;
    if (!Number.isInteger(team) || team < 1 || team > 500) { setStatus(st, "ใส่จำนวนคนในทีมเป็นตัวเลข 1 ถึง 500", true); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) { setStatus(st, "เลือกวันเปิดจดหมาย", true); return; }
    var body = { openAt: day + "T00:00:00+07:00", teamSize: team, levels: S.cfg.levels, sealTarget: S.cfg.sealTarget, revealClues: $("cfgReveal").checked };
    setStatus(st, "กำลังบันทึก…");
    S.db.doc("config/round").set(body)
      .then(function () { S.cfg = parseCfg(body); S.hostDirty = false; setStatus(st, "บันทึกแล้ว"); L.changed(); })
      .catch(function (e) { setStatus(st, writeError(e), true); });
  });

  $("codeStart").addEventListener("click", function () {
    var st = $("hostStatus");
    if (!S.db || !S.canEdit || S.codeCfg) return;
    $("codeStart").disabled = true; setStatus(st, "กำลังสุ่มรหัสและคำใบ้…");
    var round = makeRound();
    S.db.doc("config/code").set(round)
      .then(function () { S.codeCfg = parseCode(round); $("codeStart").disabled = false; setStatus(st, "เริ่มรหัสทีมแล้ว"); L.changed(); })
      .catch(function (e) { $("codeStart").disabled = false; setStatus(st, writeError(e), true); });
  });

  wirePicker("buddyWho", "buddyHits", "buddyPicked", function (id) { S.buddyTo = id; S.goalDirty = true; });

  // ที่ไฟล์อื่นเรียกใช้
  L.reactRow = reactRow; L.fillDates = fillDates; L.renderHud = renderHud; L.renderQuests = renderQuests; L.renderProgress = renderProgress;
    L.renderWall = renderWall; L.renderAfter = renderAfter; L.renderHost = renderHost;
})(window.Letter);
