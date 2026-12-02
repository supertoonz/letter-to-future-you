// แคปซูลของทีม: กุญแจสามดอก คำใบ้ การลองรหัส และการเผยแพร่คำอวยพรเมื่อแคปซูลเปิด
(function (L) {
  "use strict";
  var S = L.S, validId = L.validId, cleanText = L.cleanText, hashCode = L.hashCode, rand = L.rand, GUESS_MAX = L.GUESS_MAX,
    TEXT_MAX = L.TEXT_MAX, $ = L.$, el = L.el, setStatus = L.setStatus, isOpenDay = L.isOpenDay, openLabel = L.openLabel,
    letterPath = L.letterPath, allLoaded = L.allLoaded, writeError = L.writeError;

  function locks() {
    var need = Math.max(1, Math.ceil(S.cfg.sealTarget * L.teamEff()));
    return {
      need: need,
      letters: S.sealedIds.length >= need,
      light: L.levelInfo().level >= 5,
      code: !!(S.capsuleState && Number.isFinite(S.capsuleState.solvedAt))
    };
  }

  // เมื่อแคปซูลเปิดแล้วจะเปิดตลอดไป แม้ภายหลังมีคนเอาของประดับออกจนแสงลดลง
  // แต่ต้องถึงวันเปิดตามนาฬิกาของผู้ชมเองเสมอ เครื่องที่นาฬิกาเดินเร็วจึงเปิดแคปซูลให้คนอื่นก่อนวันไม่ได้
  function capsuleOpen() {
    if (!isOpenDay()) return false;
    if (S.capsuleState && Number.isFinite(S.capsuleState.openedAt)) return true;
    var l = locks();
    return l.letters && l.light && l.code;
  }

  function markCapsuleOpen() {
    if (S.capMarked || !S.ready || !S.db || !S.uid || !allLoaded() || !S.capsuleState || Number.isFinite(S.capsuleState.openedAt) || !capsuleOpen()) return;
    S.capMarked = true;
    S.db.doc("capsule/state").update({ openedAt: Date.now() }).catch(function () {});
  }

  function validClue(i) { return !!S.codeCfg && Number.isInteger(i) && i >= 0 && i < S.codeCfg.clues.length; }

  function clueCounts() {
    var cnt = S.codeCfg.clues.map(function () { return 0; });
    S.sealedIds.forEach(function (id) { var c = S.tree[id].clue; if (validClue(c)) cnt[c]++; });
    return cnt;
  }

  function pickClue() {
    var cnt = clueCounts(), min = Math.min.apply(null, cnt), pool = [];
    cnt.forEach(function (n, i) { if (n === min) pool.push(i); });
    return pool[rand(pool.length)];
  }

  function myClueIndex() {
    var t = S.mine && validId(S.mine.treeId) ? S.tree[S.mine.treeId] : null;
    return t && validClue(t.clue) ? t.clue : -1;
  }

  // คนที่ปิดผนึกก่อนเริ่มรหัสทีม จะได้คำใบ้ตอนเปิดหน้าครั้งถัดไป ทำครั้งเดียวต่อการเปิดหน้า
  function ensureClue() {
    if (S.clueTried || !S.ready || !S.treeLoaded || !S.cfgLoaded || !S.db || !S.codeCfg || !S.mine || !validId(S.mine.treeId) || isOpenDay()) return;
    if (myClueIndex() >= 0) return;
    S.clueTried = true;
    S.db.doc("tree/" + S.mine.treeId).set({ mood: S.mine.mood || "", clue: pickClue() }).catch(function () {});
  }

  // คำอวยพรถึงทีมอยู่ในจดหมายส่วนตัวจนกว่าแคปซูลจะเปิด แล้วจึงคัดลอกออกมาแบบไม่มีชื่อ
  // ใช้ id ที่สุ่มไว้ตั้งแต่ตอนปิดผนึก การคัดลอกซ้ำจากหลายแท็บจึงเขียนทับที่เดิม ไม่เกิดบรรทัดซ้ำ
  function maybePublishWish() {
    if (S.wishBusy || S.wishTries >= 3 || !S.ready || !S.db || !S.mine || !allLoaded() || !capsuleOpen()) return;
    var text = cleanText(S.mine.wish, TEXT_MAX);
    if (!text) return;
    var id = validId(S.mine.wishId) ? S.mine.wishId : null;
    if (id && S.wishIdSet[id]) return;
    S.wishBusy = true; S.wishTries++;
    var step = Promise.resolve();
    if (!id) {
      id = S.db.collection("wishes").doc().id;
      step = S.db.doc(letterPath()).update({ wishId: id }).then(function () { S.mine.wishId = id; });
    }
    step.then(function () { return S.db.doc("wishes/" + id).set({ t: text }); })
      .then(function () { S.wishIdSet[id] = true; })
      .catch(function () {})
      .then(function () { S.wishBusy = false; });
  }

  function renderCapsule() {
    var l = locks(), box = $("locks"), openDay = isOpenDay(), allOpen = l.letters && l.light && l.code;
    var isOpen = capsuleOpen();
    $("capsule").dataset.open = isOpen ? "1" : "0";
    $("capText").textContent = isOpen ? "แคปซูลเปิดแล้ว อ่านจดหมายจากทีมได้ที่หน้า \"ทีม\""
      : allOpen ? "กุญแจเปิดครบทั้งสามดอกแล้ว แคปซูลจะเปิดพร้อมกันวันที่ " + openLabel()
      : "ข้างในมีจดหมายจากทีมถึงทีมในปีหน้า ต้องเปิดกุญแจให้ครบสามดอก ไม่มีใครเปิดคนเดียวได้";
    box.textContent = "";
    [
      [l.letters, "✉ จดหมาย", "ปิดผนึกแล้ว " + S.sealedIds.length + " จากที่ต้องการ " + l.need + " ฉบับ"],
      [l.light, "✨ แสง", l.light ? "ต้นไม้ไฟติดแล้ว" : "ช่วยกันรดน้ำและขอบคุณกันจนต้นไม้ถึงเลเวล 5"],
      [l.code, "🔢 รหัส", l.code ? "ทีมถอดรหัสได้แล้ว" : S.codeCfg ? "เอาคำใบ้ของแต่ละคนมาเทียบกัน แล้วใส่รหัส 4 หลัก" : "รอผู้จัดเริ่มรหัสทีม"]
    ].forEach(function (row) {
      var li = el("li", row[0] ? "open" : "");
      li.appendChild(el("b", "", (row[0] ? "🔓 " : "🔒 ") + row[1])); li.appendChild(el("span", "", row[2]));
      box.appendChild(li);
    });
    var used = guessOf(S.uid), total = 0;
    Object.keys(S.guesses).forEach(function (id) { total += guessOf(id); });
    $("codeRow").hidden = !S.codeCfg || l.code;
    var ci = myClueIndex();
    $("capClue").hidden = ci < 0 || l.code;
    if (ci >= 0) $("capClue").textContent = "🔎 คำใบ้ของคุณ: " + S.codeCfg.clues[ci];
    $("codeGo").disabled = !S.db || !S.uid || !S.ready || S.guessBusy || used >= GUESS_MAX;
    $("codeText").textContent = (used >= GUESS_MAX ? "คุณใช้สิทธิ์ลองครบแล้ว ส่งคำใบ้ให้เพื่อนที่ยังมีสิทธิ์ลอง" : "คุณลองได้อีก " + (GUESS_MAX - used) + " ครั้ง คุยกับทีมให้มั่นใจก่อนลอง") +
      (total ? " ทั้งทีมลองไปแล้ว " + total + " ครั้ง" : "");
    var pub = [];
    if (S.codeCfg && S.cfg.revealClues && !l.code) {
      var cnt = clueCounts();
      S.codeCfg.clues.forEach(function (t, i) { if (!cnt[i]) pub.push(t); });
    }
    $("pubCluesBox").hidden = pub.length === 0;
    var ul = $("pubClues"); ul.textContent = "";
    pub.forEach(function (t) { ul.appendChild(el("li", "", t)); });
  }

  function guessOf(id) { var g = id && S.guesses[id], n = g && Number(g.n); return Number.isFinite(n) ? Math.max(0, Math.min(GUESS_MAX, Math.floor(n))) : 0; }

  $("codeGo").addEventListener("click", function () {
    var st = $("capStatus"), g = $("codeTry").value.trim(), used = guessOf(S.uid);
    if (!S.db || !S.uid || !S.codeCfg || S.guessBusy || used >= GUESS_MAX) return;
    if (!/^[0-9]{4}$/.test(g)) { setStatus(st, "ใส่ตัวเลข 4 หลัก", true); $("codeTry").focus(); return; }
    S.guessBusy = true; renderCapsule();
    var right = hashCode(S.codeCfg.salt, g) === S.codeCfg.hash;
    S.db.doc("guesses/" + S.uid).set({ n: used + 1 })
      .then(function () {
        S.guesses[S.uid] = { n: used + 1 };
        if (!right) return;
        var state = { solvedAt: Date.now() };
        // ถ้ามีเอกสารอยู่แล้วให้เติมเฉพาะ solvedAt จะได้ไม่ลบค่าอื่นที่แท็บอื่นเขียนไว้
        var ref = S.db.doc("capsule/state");
        return (S.capsuleState ? ref.update(state) : ref.set(state)).then(function () { S.capsuleState = Object.assign({}, S.capsuleState, state); });
      })
      .then(function () {
        S.guessBusy = false; $("codeTry").value = "";
        setStatus(st, right ? "ถูกต้อง ทีมถอดรหัสได้แล้ว กุญแจรหัสเปิด" : "ยังไม่ใช่ ลองเทียบคำใบ้กับเพื่อนอีกครั้ง", !right);
        L.changed();
      })
      .catch(function (e) { S.guessBusy = false; setStatus(st, writeError(e), true); renderCapsule(); });
  });

  // ที่ไฟล์อื่นเรียกใช้
  L.locks = locks; L.capsuleOpen = capsuleOpen; L.markCapsuleOpen = markCapsuleOpen; L.validClue = validClue; L.pickClue = pickClue;
    L.myClueIndex = myClueIndex; L.ensureClue = ensureClue; L.maybePublishWish = maybePublishWish; L.renderCapsule = renderCapsule;
})(window.Letter);
