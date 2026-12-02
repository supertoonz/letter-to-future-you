// จดหมายส่วนตัว: เขียน ร่าง ปิดผนึก เปิดด้วยกุญแจ และแชร์คำตอบที่เลือก
(function (L) {
  "use strict";
  var S = L.S, validId = L.validId, cleanText = L.cleanText, QUESTIONS = L.QUESTIONS, MOODS = L.MOODS, GROUPS = L.GROUPS,
    TEXT_MAX = L.TEXT_MAX, moodOf = L.moodOf, DRAFT_KEY = L.DRAFT_KEY, $ = L.$, el = L.el, setStatus = L.setStatus, isOpenDay = L.isOpenDay,
    letterPath = L.letterPath, nameOf = L.nameOf, daysLeft = L.daysLeft, writeError = L.writeError;

  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}");
      QUESTIONS.forEach(function (q) { if (typeof d[q[0]] === "string") $(q[0]).value = d[q[0]]; });
      if (typeof d.wish === "string") $("wish").value = d.wish;
    } catch (e) {}
  }

  function saveDraft() {
    clearTimeout(S.draftTimer);
    S.draftTimer = setTimeout(function () {
      try {
        var d = readForm(); d.wish = $("wish").value;
        localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      } catch (e) {}
    }, 600);
  }

  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }

  function readForm() {
    var a = {};
    QUESTIONS.forEach(function (q) { a[q[0]] = $(q[0]).value.trim(); });
    return a;
  }

  function readMood() {
    var c = document.querySelector('input[name="mood"]:checked');
    return c ? c.value : "";
  }

  function buildMoods() {
    var root = $("moods");
    root.style.display = "flex"; root.style.flexDirection = "column"; root.style.gap = "12px";
    GROUPS.forEach(function (g) {
      var wrap = el("div", "moodgroup");
      var cap = el("p");
      cap.appendChild(el("b", "", g[1])); cap.appendChild(document.createTextNode(" " + g[2]));
      var row = el("div", "moods");
      MOODS.filter(function (m) { return m[4] === g[0]; }).forEach(function (m) {
        var label = el("label", "mood");
        var input = el("input");
        input.type = "radio"; input.name = "mood"; input.value = m[0]; input.id = "mood-" + m[0];
        var span = el("span");
        var dot = el("i", "", m[1]); dot.style.setProperty("--c", m[3]); dot.setAttribute("aria-hidden", "true");
        span.appendChild(dot); span.appendChild(document.createTextNode(m[2]));
        label.appendChild(input); label.appendChild(span); row.appendChild(label);
      });
      wrap.appendChild(cap); wrap.appendChild(row); root.appendChild(wrap);
    });
  }

  function letterCard(id, body, isMine, opts) {
    opts = opts || {};
    var ans = (body && body.answers) || {};
    var art = el("article", "sheet letter" + (isMine ? " mine" : ""));
    var pad = el("div", "pad");
    pad.appendChild(el("h3", "", "จาก " + nameOf(id) + (isMine ? " (คุณ)" : "") + " ถึงตัวเอง"));
    var wm = opts.mood ? moodOf(body && body.mood) : null;
    if (wm) {
      var ml = el("p", "moodline");
      var wd = el("i", "", wm[1]); wd.style.setProperty("--c", wm[3]); wd.setAttribute("aria-hidden", "true");
      ml.appendChild(wd); ml.appendChild(document.createTextNode("ตอนเขียนรู้สึก" + wm[2]));
      pad.appendChild(ml);
    }
    QUESTIONS.forEach(function (q) {
      var text = typeof ans[q[0]] === "string" ? ans[q[0]] : "";
      if (!text) return;
      var qa = el("div", "qa");
      qa.appendChild(el("p", "q", q[1])); qa.appendChild(el("p", "a", text));
      if (opts.pick) {
        var row = el("label", "pickrow"), box = el("input");
        box.type = "checkbox"; box.checked = S.sharePick[q[0]] !== false;
        box.addEventListener("change", function () { S.sharePick[q[0]] = box.checked; });
        row.appendChild(box); row.appendChild(document.createTextNode("แชร์คำตอบข้อนี้"));
        qa.appendChild(row);
      }
      pad.appendChild(qa);
    });
    if (opts.react) pad.appendChild(L.reactRow(id));
    art.appendChild(el("div", "stripe")); art.appendChild(pad);
    return art;
  }

  function hasKey() { return !!S.mine && typeof S.mine.key === "string" && S.mine.key.length > 0; }

  function renderLetterArea() {
    var openDay = isOpenDay();
    $("notice").hidden = openDay;
    $("write").hidden = !(!openDay && (!S.mine || S.rewriting));
    $("sealed").hidden = !(!openDay && S.mine && !S.rewriting);
    $("openday").hidden = !openDay;
    $("cancelRewrite").hidden = !S.rewriting;
    $("seal").disabled = !S.ready || !S.db || !S.uid || S.sealBusy;
    if (!openDay) { $("days").textContent = String(daysLeft()); return; }
    var locked = !!S.mine && !S.unlocked && !S.shared, needKey = locked && hasKey();
    $("open").hidden = !locked;
    $("keyRow").hidden = !needKey; $("forgot").hidden = !needKey;
    $("forgot").textContent = S.forgotArmed ? "เปิดด้วยบัญชีของฉันแทน" : "ลืมรหัส";
    $("share").hidden = !(S.mine && S.unlocked && !S.shared);
    $("unshare").hidden = !S.shared;
    $("opendayText").textContent = !S.ready ? "กำลังโหลดจดหมาย…"
      : !S.mine ? "คุณไม่ได้เขียนจดหมายไว้ในรอบนี้ ถ้ามีเพื่อนแชร์จดหมาย จะอ่านได้ที่หน้า \"ทีม\" และคุณยังตั้งเป้าหมายปีหน้าได้ด้านล่าง"
      : S.shared ? "คุณแชร์คำตอบให้ทีมแล้ว อ่านได้ที่หน้า \"ทีม\" และเลิกแชร์ได้ทุกเมื่อ"
      : S.unlocked ? "จดหมายของคุณอยู่ด้านล่าง ตอนนี้มีแค่คุณที่เห็น ติ๊กเลือกคำตอบที่อยากแชร์ แล้วกดแชร์ให้ทีมอ่านได้"
      : "มีแค่คุณที่มีกุญแจ จะเปิดหรือไม่เปิดก็ได้ ถ้าเปิด จะมีแค่คุณที่เห็นจนกว่าคุณจะเลือกแชร์";
  }

  function renderMine() {
    var sec = $("myLetter");
    var show = isOpenDay() && S.mine && S.unlocked && !S.shared;
    sec.hidden = !show;
    if (show === S.mineShown) return; // ไม่สร้างใหม่ทุกรอบ ช่องติ๊กและโฟกัสจะได้ไม่หาย
    S.mineShown = show; sec.textContent = "";
    if (show) sec.appendChild(letterCard(S.uid, S.mine, true, { mood: true, pick: true }));
  }

  function playSeal(done) {
    var fx = $("sealfx"), reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce) { done(); return; }
    var md = moodOf(S.mine && S.mine.mood);
    if (md) fx.style.setProperty("--env", md[3]); else fx.style.removeProperty("--env");
    fx.hidden = false;
    setTimeout(function () { fx.hidden = true; done(); }, 2900);
  }

  function hangMine() {
    S.arriveId = S.mine && validId(S.mine.treeId) ? S.mine.treeId : null;
    L.go("tree"); // ซองไปแขวนอยู่ที่หน้าต้นไม้
    L.render();
    $("treeBox").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("write").addEventListener("input", saveDraft);

  $("write").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var st = $("writeStatus");
    if (!S.db || !S.uid || S.sealBusy) return;
    var answers = readForm();
    if (!QUESTIONS.some(function (q) { return answers[q[0]]; })) { setStatus(st, "เขียนอย่างน้อยหนึ่งข้อก่อนปิดผนึก", true); return; }
    var key = $("key").value.trim();
    if (!/^[0-9]{4}$/.test(key)) { setStatus(st, "ตั้งรหัสกุญแจเป็นตัวเลข 4 หลักก่อนปิดผนึก", true); $("key").focus(); return; }
    var treeId = S.mine && validId(S.mine.treeId) ? S.mine.treeId : S.db.collection("tree").doc().id;
    var body = { answers: answers, mood: readMood(), key: key, treeId: treeId, sealedAt: Date.now(), wish: cleanText($("wish").value, TEXT_MAX),
      wishId: S.mine && validId(S.mine.wishId) ? S.mine.wishId : S.db.collection("wishes").doc().id };
    var leaf = { mood: body.mood };
    if (S.codeCfg) leaf.clue = S.tree[treeId] && L.validClue(S.tree[treeId].clue) ? S.tree[treeId].clue : L.pickClue();
    S.sealBusy = true; $("seal").disabled = true;
    setStatus(st, "กำลังปิดผนึก…");
    S.db.doc(letterPath()).set(body)
      .then(function () { return S.db.doc("tree/" + treeId).set(leaf); })
      .then(function () {
        S.mine = body; S.rewriting = false; S.sealBusy = false; clearDraft();
        if (!S.tree[treeId]) { S.sealedIds.push(treeId); S.sealedIds.sort(); }
        S.tree[treeId] = leaf;
        QUESTIONS.forEach(function (q) { $(q[0]).value = ""; });
        var picked = document.querySelector('input[name="mood"]:checked'); if (picked) picked.checked = false;
        $("key").value = ""; $("wish").value = "";
        setStatus(st, ""); L.render(); playSeal(hangMine);
      })
      .catch(function (e) { S.sealBusy = false; setStatus(st, writeError(e), true); $("seal").disabled = false; });
  });

  $("rewrite").addEventListener("click", function () {
    S.rewriting = true;
    // เติมฉบับเดิมให้ก่อน จะได้แก้เฉพาะส่วนที่อยากแก้ เช่น เพิ่มคำอวยพรถึงทีม
    if (S.mine) {
      QUESTIONS.forEach(function (q) { $(q[0]).value = S.mine.answers && typeof S.mine.answers[q[0]] === "string" ? S.mine.answers[q[0]] : ""; });
      $("wish").value = typeof S.mine.wish === "string" ? S.mine.wish : "";
      $("key").value = typeof S.mine.key === "string" ? S.mine.key : "";
      var radio = moodOf(S.mine.mood) ? $("mood-" + S.mine.mood) : null;
      if (radio) radio.checked = true;
    }
    setStatus($("writeStatus"), "ฉบับเดิมยังอยู่จนกว่าคุณจะปิดผนึกฉบับใหม่"); L.render(); $("q1").focus();
  });

  $("cancelRewrite").addEventListener("click", function () {
    S.rewriting = false;
    QUESTIONS.forEach(function (q) { $(q[0]).value = ""; });
    $("wish").value = ""; $("key").value = "";
    var picked = document.querySelector('input[name="mood"]:checked'); if (picked) picked.checked = false;
    L.render();
  });

  $("open").addEventListener("click", function () {
    if (!S.mine) return;
    if (hasKey() && $("keyTry").value.trim() !== S.mine.key) {
      setStatus($("openStatus"), "รหัสไม่ตรง ลองอีกครั้ง", true); $("keyTry").focus(); return;
    }
    openMine();
  });

  function openMine() {
    $("keyTry").value = ""; S.forgotArmed = false; setStatus($("openStatus"), "");
    S.unlocked = true;
    if (S.db && S.uid && !Number.isFinite(S.mine.openedAt)) {
      var at = Date.now(); S.mine.openedAt = at;
      S.db.doc(letterPath()).update({ openedAt: at }).catch(function () {});
    }
    L.render();
    $("myLetter").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("forgot").addEventListener("click", function () {
    if (!S.mine) return;
    if (!S.forgotArmed) {
      S.forgotArmed = true; L.render();
      setStatus($("openStatus"), "จดหมายผูกกับบัญชี Claude ของคุณอยู่แล้ว กดอีกครั้งเพื่อเปิดโดยไม่ใช้รหัส");
      return;
    }
    openMine();
  });

  $("share").addEventListener("click", function () {
    if (!S.db || !S.uid || !S.mine) return;
    var st = $("openStatus"), picked = {};
    QUESTIONS.forEach(function (q) {
      var text = S.mine.answers && typeof S.mine.answers[q[0]] === "string" ? S.mine.answers[q[0]] : "";
      if (text && S.sharePick[q[0]] !== false) picked[q[0]] = text;
    });
    if (!Object.keys(picked).length) { setStatus(st, "ติ๊กเลือกคำตอบอย่างน้อยหนึ่งข้อก่อนแชร์", true); return; }
    $("share").disabled = true; setStatus(st, "กำลังแชร์…");
    S.db.doc("letters/" + S.uid).set({ answers: picked, sealedAt: S.mine.sealedAt, openedAt: Date.now() })
      .then(function () { S.shared = true; $("share").disabled = false; setStatus(st, ""); L.render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("share").disabled = false; });
  });

  $("unshare").addEventListener("click", function () {
    if (!S.db || !S.uid) return;
    var st = $("openStatus");
    $("unshare").disabled = true; setStatus(st, "กำลังเลิกแชร์…");
    S.db.doc("letters/" + S.uid).delete()
      .then(function () { S.shared = false; S.unlocked = true; $("unshare").disabled = false; setStatus(st, ""); L.render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("unshare").disabled = false; });
  });

  // ที่ไฟล์อื่นเรียกใช้
  L.loadDraft = loadDraft; L.buildMoods = buildMoods; L.letterCard = letterCard; L.renderLetterArea = renderLetterArea;
    L.renderMine = renderMine;
})(window.Letter);
