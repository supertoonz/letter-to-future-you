// ต้นไม้ของทีม: แสงและเลเวล ซองบนต้นไม้ รดน้ำพร้อมข้อความ คำขอบคุณ และฟีดของทีม
(function (L) {
  "use strict";
  var S = L.S, G = L.G, validId = L.validId, cleanText = L.cleanText, DECOS = L.DECOS, DECO_LEVEL = L.DECO_LEVEL, LEVELS = L.LEVELS,
    LEVEL_TEXT = L.LEVEL_TEXT, MAX_DECOS = L.MAX_DECOS, WATER_MAX = L.WATER_MAX, TEXT_MAX = L.TEXT_MAX, LIGHT_SEAL = L.LIGHT_SEAL,
    LIGHT_WATER = L.LIGHT_WATER, LIGHT_DECO = L.LIGHT_DECO, moodOf = L.moodOf, SVG_NS = L.SVG_NS, $ = L.$, el = L.el,
    setStatus = L.setStatus, isOpenDay = L.isOpenDay, nameOf = L.nameOf, wirePicker = L.wirePicker, writeError = L.writeError;

  function buildCare() {
    var pick = $("decoPick");
    DECOS.forEach(function (e, i) {
      var b = el("button", "", e);
      b.type = "button"; b.disabled = true;
      b.addEventListener("click", function () { startThank(i); });
      pick.appendChild(b);
    });
    var rain = $("rain");
    for (var k = 0; k < 10; k++) {
      var d = el("i");
      d.style.left = (22 + k * 6.2) + "%"; d.style.setProperty("--d", ((k * 7) % 10) * 0.04 + "s");
      rain.appendChild(d);
    }
  }

  function cleanDecos(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (d) {
      return d && Number.isInteger(d.e) && d.e >= 0 && d.e < DECOS.length &&
        typeof d.x === "number" && d.x >= 0 && d.x <= 100 && typeof d.y === "number" && d.y >= 0 && d.y <= 100;
    }).slice(0, MAX_DECOS).map(function (d) {
      return { e: d.e, x: d.x, y: d.y, to: validId(d.to) ? d.to : "", msg: cleanText(d.msg, TEXT_MAX), at: Number.isFinite(d.at) ? d.at : 0 };
    });
  }

  function cleanNotes(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (n) { return { t: cleanText(n && n.t, TEXT_MAX), at: n && Number.isFinite(n.at) ? n.at : 0 }; })
      .filter(function (n) { return n.t; }).slice(0, WATER_MAX);
  }

  // จำนวนครั้งที่รดน้ำ: นับจากข้อความ และยังนับการรดน้ำแบบเก่าที่ไม่มีข้อความให้ด้วย
  function waterOf(c) {
    var w = c && Number(c.water), n = cleanNotes(c && c.notes).length;
    w = Number.isFinite(w) ? Math.floor(w) : 0;
    return Math.max(0, Math.min(WATER_MAX, Math.max(w, n)));
  }

  function lightOfCare(c) { return waterOf(c) * LIGHT_WATER + cleanDecos(c && c.decos).length * LIGHT_DECO; }

  function myCare() {
    var my = (S.uid && S.care[S.uid]) || {};
    return { water: waterOf(my), notes: cleanNotes(my.notes), decos: cleanDecos(my.decos) };
  }

  function myLight() { return (S.mine ? LIGHT_SEAL : 0) + lightOfCare(S.uid && S.care[S.uid]); }
  function teamEff() { return S.cfg.teamSize > 0 ? S.cfg.teamSize : Math.max(3, S.sealedIds.length); }

  function teamLight() {
    var t = S.sealedIds.length * LIGHT_SEAL;
    Object.keys(S.care).forEach(function (id) { t += lightOfCare(S.care[id]); });
    return t;
  }

  function levelInfo() {
    return G.levelFor(teamLight(), teamEff(), S.cfg.levels);
  }

  function ornamentCount() {
    var n = 0;
    Object.keys(S.care).forEach(function (id) { n += cleanDecos(S.care[id].decos).length; });
    return n;
  }

  function slots(n) {
    var rows = 3;
    while (rows * (rows + 1) / 2 < n) rows++;
    var pts = [];
    for (var r = 0; r < rows; r++) {
      var y = 130 + r * (270 / (rows - 1));
      var hw = (y - 30) / 400 * 160 * 0.72;
      for (var k = 0; k <= r; k++) {
        var dx = r === 0 ? 0 : -hw + 2 * hw * k / r;
        pts.push({ x: (200 + dx) / 4, y: y / 5 });
      }
    }
    return { rows: rows, pts: pts };
  }

  function renderSealed() {
    var openDay = isOpenDay(), n = S.sealedIds.length;
    $("treeText").textContent = n
      ? "แขวนแล้ว " + n + " ฉบับ ซองไม่มีชื่อ สีคือความรู้สึกของคนเขียน เนื้อจดหมายไม่มีใครเห็น"
      : (openDay ? "รอบนี้ไม่มีจดหมายบนต้นไม้" : "ยังไม่มีจดหมายบนต้นไม้ ปิดผนึกแล้วจดหมายของคุณจะเป็นฉบับแรก");
    var box = $("orns"), lay = slots(n);
    box.textContent = "";
    var width = Math.min(13, 62 / lay.rows) + "%";
    S.sealedIds.forEach(function (id, idx) {
      var node = el("div", "orn" + (id === S.arriveId ? " arrive" : ""));
      node.style.left = lay.pts[idx].x + "%"; node.style.top = lay.pts[idx].y + "%"; node.style.width = width;
      var label = "ซองจดหมาย";
      var hang = el("span", "hang");
      var svg = document.createElementNS(SVG_NS, "svg"); svg.setAttribute("viewBox", "0 0 40 36"); svg.setAttribute("aria-hidden", "true");
      var use = document.createElementNS(SVG_NS, "use"); use.setAttribute("href", "#env");
      svg.appendChild(use);
      var md = moodOf(S.tree[id].mood);
      if (md) {
        node.style.setProperty("--env", md[3]); node.style.setProperty("--seal", "transparent");
        var face = document.createElementNS(SVG_NS, "text");
        face.setAttribute("x", "20"); face.setAttribute("y", "27"); face.textContent = md[1];
        svg.appendChild(face);
        label += " รู้สึก" + md[2];
      }
      node.title = label; node.setAttribute("role", "img"); node.setAttribute("aria-label", label);
      hang.appendChild(svg); node.appendChild(hang);
      box.appendChild(node);
    });
    S.arriveId = null;
  }

  function renderCare() {
    var li = levelInfo(), c = myCare(), state = LEVELS[li.level - 1][1];
    var treeEl = $("tree");
    treeEl.dataset.state = state; treeEl.dataset.level = String(li.level); treeEl.dataset.lit = li.level >= 5 ? "1" : "0";
    $("treeState").dataset.state = state;
    $("treeStateText").textContent = LEVEL_TEXT[li.level - 1];
    var layer = $("decos"); layer.textContent = "";
    Object.keys(S.care).forEach(function (id) {
      cleanDecos(S.care[id].decos).forEach(function (d) {
        var s = el("span", "deco", DECOS[d.e]);
        s.style.left = d.x + "%"; s.style.top = d.y + "%";
        layer.appendChild(s);
      });
    });
    var can = !!S.db && !!S.uid && S.ready && !S.careBusy;
    var waterLeft = WATER_MAX - c.notes.length;
    $("water").disabled = !can || waterLeft <= 0;
    $("noteText").disabled = waterLeft <= 0;
    $("waterText").textContent = waterLeft > 0
      ? "รดได้อีก " + waterLeft + " ครั้ง ข้อความจะแสดงให้ทีมเห็นโดยไม่ขึ้นชื่อคุณ"
      : "คุณรดน้ำครบ " + WATER_MAX + " ครั้งแล้ว ขอบคุณที่ช่วยดูแลต้นไม้";
    var left = MAX_DECOS - c.decos.length;
    $("decoText").textContent = left > 0
      ? "แขวนคำขอบคุณได้อีก " + left + " ชิ้น เลือกของประดับ แล้วบอกว่าขอบคุณใครเรื่องอะไร ชื่อคุณและชื่อเพื่อนจะแสดงให้ทีมเห็น"
      : "คุณแขวนครบ " + MAX_DECOS + " ชิ้นแล้ว";
    Array.prototype.forEach.call($("decoPick").children, function (b, i) {
      var open = DECO_LEVEL[i] <= li.level;
      b.disabled = !can || left <= 0 || !open;
      b.setAttribute("aria-label", open ? "แขวนของประดับ " + DECOS[i] : "ของประดับ " + DECOS[i] + " ปลดล็อกที่เลเวล " + DECO_LEVEL[i]);
      b.title = open ? "" : "ปลดล็อกที่เลเวล " + DECO_LEVEL[i];
      b.setAttribute("aria-pressed", S.thankPick === i ? "true" : "false");
    });
    $("thankForm").hidden = S.thankPick === null || left <= 0;
    $("thankSave").disabled = !can;
    $("decoClear").hidden = c.decos.length === 0;
    $("decoClear").disabled = !can;
  }

  function renderFeed() {
    var items = [];
    Object.keys(S.care).forEach(function (id) {
      cleanNotes(S.care[id].notes).forEach(function (n) { items.push({ at: n.at, text: n.t, thanks: false }); });
      cleanDecos(S.care[id].decos).forEach(function (d) {
        if (d.msg) items.push({ at: d.at, text: d.msg, thanks: true, emoji: DECOS[d.e], from: id, to: d.to });
      });
    });
    items.sort(function (a, b) { return b.at - a.at; });
    var box = $("feed"); box.textContent = "";
    items.slice(0, 20).forEach(function (it) {
      var li = el("li", it.thanks ? "thanks" : "");
      if (it.thanks) li.appendChild(el("small", "", it.emoji + " " + nameOf(it.from) + " ขอบคุณ " + (it.to ? nameOf(it.to) : "ทั้งทีม")));
      else li.appendChild(el("small", "", "💧 กำลังใจถึงทีม"));
      li.appendChild(document.createTextNode(it.text));
      box.appendChild(li);
    });
    $("feedEmpty").hidden = items.length > 0;
  }

  function feedIds() {
    var ids = [];
    Object.keys(S.care).forEach(function (id) {
      cleanDecos(S.care[id].decos).forEach(function (d) { if (d.msg) { ids.push(id); if (d.to) ids.push(d.to); } });
    });
    return ids;
  }

  function saveCare(next, after) {
    if (!S.db || !S.uid || S.careBusy) return;
    S.careBusy = true; renderCare(); setStatus($("careStatus"), "");
    S.db.doc("care/" + S.uid).set(next).then(function () {
      S.care[S.uid] = next; S.careBusy = false; L.render(); if (after) after();
    }).catch(function (e) {
      S.careBusy = false; renderCare(); setStatus($("careStatus"), writeError(e), true);
    });
  }

  $("water").addEventListener("click", function () {
    var c = myCare(), text = cleanText($("noteText").value, TEXT_MAX);
    if (c.notes.length >= WATER_MAX) return;
    if (!text) { setStatus($("careStatus"), "เขียนข้อความให้กำลังใจทีมสั้นๆ ก่อนรดน้ำ", true); $("noteText").focus(); return; }
    c.notes.push({ t: text, at: Date.now() }); c.water = Math.max(c.water, c.notes.length);
    saveCare(c, function () {
      $("noteText").value = "";
      setStatus($("careStatus"), "รดน้ำแล้ว +" + LIGHT_WATER + " ✨ ข้อความของคุณอยู่ในกำลังใจของทีม");
      var treeEl = $("tree");
      treeEl.classList.remove("raining"); void treeEl.offsetWidth; treeEl.classList.add("raining");
      setTimeout(function () { treeEl.classList.remove("raining"); }, 1800);
    });
  });

  $("noteText").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); $("water").click(); } });

  function startThank(i) {
    S.thankPick = i; S.thankTo = "";
    $("thankPicked").textContent = "ยังไม่ได้เลือกคน จะนับเป็นขอบคุณทั้งทีม";
    $("thankHits").textContent = ""; $("thankWho").value = ""; $("thankMsg").value = "";
    renderCare(); $("thankWho").focus();
  }

  function endThank() { S.thankPick = null; S.thankTo = ""; renderCare(); }
  $("thankCancel").addEventListener("click", endThank);

  $("thankSave").addEventListener("click", function () {
    var c = myCare(), msg = cleanText($("thankMsg").value, TEXT_MAX);
    if (S.thankPick === null || c.decos.length >= MAX_DECOS) return;
    if (!msg) { setStatus($("careStatus"), "เขียนสั้นๆ ว่าขอบคุณเรื่องอะไร", true); $("thankMsg").focus(); return; }
    var y = 120 + Math.random() * 290, hw = (y - 30) / 400 * 160 * 0.8;
    var x = 200 + (Math.random() * 2 - 1) * hw;
    c.decos.push({ e: S.thankPick, x: Math.round(x / 4 * 10) / 10, y: Math.round(y / 5 * 10) / 10, to: S.thankTo, msg: msg, at: Date.now() });
    saveCare(c, function () { S.thankPick = null; S.thankTo = ""; renderCare(); setStatus($("careStatus"), "แขวนคำขอบคุณแล้ว +" + LIGHT_DECO + " ✨"); });
  });

  $("decoClear").addEventListener("click", function () { var c = myCare(); c.decos = []; saveCare(c); });
  wirePicker("thankWho", "thankHits", "thankPicked", function (id) { S.thankTo = id; });

  // ที่ไฟล์อื่นเรียกใช้
  L.buildCare = buildCare; L.myCare = myCare; L.myLight = myLight; L.teamEff = teamEff; L.levelInfo = levelInfo;
    L.ornamentCount = ornamentCount; L.renderSealed = renderSealed; L.renderCare = renderCare; L.renderFeed = renderFeed;
    L.feedIds = feedIds;
})(window.Letter);
