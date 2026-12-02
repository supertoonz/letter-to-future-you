(function () {
  "use strict";

  // ---------- ค่าที่ปรับได้ ----------
  // วันเปิด จำนวนคนในทีม และเกณฑ์เลเวล แก้จากแผง "ตั้งค่าสำหรับผู้จัด" บนหน้าได้ (เก็บที่ config/round)
  var DEFAULT_OPEN = "2026-12-22T00:00:00+07:00";
  var DEFAULT_LEVELS = [0, 3, 6, 10, 14]; // แสง ✨ ต่อคน ที่ต้องมีสำหรับเลเวล 1-5
  var QUESTIONS = [
    ["q1", "ปีนี้ภูมิใจกับอะไรที่สุด"],
    ["q2", "ปีนี้อะไรยากที่สุด และได้เรียนรู้อะไร"],
    ["q3", "ปีหน้าอยากเก่งขึ้นเรื่องอะไร หรืออยากเป็นคนทำงานแบบไหน"]
  ];
  // key, หน้า, ชื่อ, สีซอง, กลุ่ม (+1 สดใส, 0 กลางๆ, -1 หนักใจ) กลุ่มใช้จัดหมวดเท่านั้น ไม่มีผลต่อต้นไม้
  var MOODS = [
    ["proud", "🤩", "ภูมิใจ", "#f6d365", 1],
    ["happy", "😊", "มีความสุข", "#f9b4c4", 1],
    ["grateful", "🙏", "ขอบคุณ", "#f8c291", 1],
    ["relieved", "😌", "โล่งใจ", "#a9dcd3", 1],
    ["fired", "🔥", "ไฟแรง", "#f19a8e", 1],
    ["growing", "🌱", "กำลังเติบโต", "#cfe8a9", 1],
    ["neutral", "😐", "เฉยๆ", "#e3d5b8", 0],
    ["mixed", "🥲", "ปนๆ กัน", "#d5d9e0", 0],
    ["tired", "🥱", "เหนื่อย", "#a9c4e8", -1],
    ["worried", "😬", "กังวล", "#d9c2ee", -1],
    ["confused", "🤔", "ยังสับสน", "#b8c9d6", -1],
    ["down", "😞", "ท้อ", "#9fb0cc", -1]
  ];
  var GROUPS = [
    [1, "ด้านสดใส", "ซองสีอุ่น"],
    [0, "กลางๆ", "ซองสีเทาและสีทราย"],
    [-1, "ด้านหนักใจ", "ซองสีฟ้าและม่วง เพื่อนจะได้รู้ว่าควรส่งกำลังใจ"]
  ];
  // ลำดับใน DECOS ห้ามสลับ เพราะของประดับที่แขวนไปแล้วเก็บเป็นเลขลำดับ
  var DECOS = ["🔴", "🟡", "🔔", "🍬", "🎀", "⭐", "❄️", "🎁"];
  var DECO_LEVEL = [1, 1, 3, 2, 2, 3, 4, 4]; // เลเวลต้นไม้ที่ปลดล็อกของประดับแต่ละชิ้น
  var LEVELS = [["เมล็ด", "pale"], ["ต้นอ่อน", "pale"], ["เขียวดี", "green"], ["สดใส", "lush"], ["ไฟติด", "lush"]];
  var LEVEL_TEXT = [
    "ต้นไม้ยังเป็นเมล็ด ปิดผนึกจดหมายและรดน้ำเพื่อให้โต",
    "ต้นอ่อนเริ่มงอก ช่วยกันเติมแสงอีกนิด",
    "ต้นไม้เขียวดี",
    "ต้นไม้สดใส อีกเลเวลเดียวไฟจะติด",
    "ต้นไม้สดใสจนไฟติดแล้ว"
  ];
  var REACTS = ["❤️", "👏", "💪", "🫶"];
  var MAX_DECOS = 3;   // ของประดับต่อคน
  var WATER_MAX = 5;   // จำนวนครั้งที่รดน้ำได้ต่อคน
  var GUESS_MAX = 2;   // จำนวนครั้งที่ลองรหัสทีมได้ต่อคน
  var TEXT_MAX = 140;
  var LIGHT_SEAL = 10, LIGHT_WATER = 1, LIGHT_DECO = 2;
  var TITLES = [[0, "ต้นกล้า"], [13, "คนสวน"], [19, "ผู้พิทักษ์ต้นไม้"]];

  var moodMap = {};
  MOODS.forEach(function (m) { moodMap[m[0]] = m; });
  function moodOf(key) { return typeof key === "string" && Object.prototype.hasOwnProperty.call(moodMap, key) ? moodMap[key] : null; }
  var DRAFT_KEY = "letter-draft-2026-v6";
  var SVG_NS = "http://www.w3.org/2000/svg";
  var TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var EN_MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var $ = function (id) { return document.getElementById(id); };

  // ---------- สถานะ ----------
  var db = null, user = null, uid = null, canEdit = false;
  var mine = null;         // จดหมายส่วนตัวของฉัน
  var goal = null;         // เป้าหมายส่วนตัวของฉัน
  var shared = false;      // ฉันแชร์ให้ทีมแล้ว
  var unlocked = false;    // ฉันเปิดอ่านเองในรอบนี้
  var rewriting = false, ready = false, careBusy = false, forgotArmed = false;
  var cfg = parseCfg(null), codeCfg = null, capsuleState = null;
  var tree = {}, sealedIds = [], treeLoaded = false, careLoaded = false, arriveId = null;
  var wallDocs = [], care = {}, reactions = {}, guesses = {}, wishes = [];
  var sharePick = {};      // คำตอบที่ติ๊กไว้ว่าจะแชร์
  var thankPick = null, thankTo = "", buddyTo = "";
  var lastLevel = null, clueTried = false, wishBusy = false, guessBusy = false, hostDirty = false, goalDirty = false;

  // ---------- เครื่องมือเล็กๆ ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function setStatus(node, text, err) { node.textContent = text; node.classList.toggle("err", !!err); }
  function validId(v) { return typeof v === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(v); }
  function cleanText(v, max) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
  function openAt() { return Date.parse(cfg.openAt); }
  function isOpenDay() { return Date.now() >= openAt(); }
  function bkk(ts) { var d = new Date(ts + 7 * 3600000); return { d: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }; }
  function openLabel() { var p = bkk(openAt()); return p.d + " " + TH_MONTHS[p.m] + " " + p.y; }
  function letterPath() { return "data/users/" + uid + "/letter"; }
  function goalPath() { return "data/users/" + uid + "/goal-" + (bkk(openAt()).y + 1); }

  function parseCfg(d) {
    d = d || {};
    var c = { openAt: DEFAULT_OPEN, teamSize: 0, levels: DEFAULT_LEVELS.slice(), sealTarget: 0.7, revealClues: d.revealClues === true };
    if (typeof d.openAt === "string" && Number.isFinite(Date.parse(d.openAt))) c.openAt = d.openAt;
    if (Number.isInteger(d.teamSize) && d.teamSize > 0 && d.teamSize <= 500) c.teamSize = d.teamSize;
    if (Array.isArray(d.levels) && d.levels.length === 5 && d.levels.every(function (v, i) {
      return typeof v === "number" && v >= 0 && (i === 0 || v > d.levels[i - 1]);
    })) c.levels = d.levels.slice();
    if (typeof d.sealTarget === "number" && d.sealTarget > 0 && d.sealTarget <= 1) c.sealTarget = d.sealTarget;
    return c;
  }
  function parseCode(d) {
    if (!d || !Array.isArray(d.clues) || typeof d.salt !== "string" || typeof d.hash !== "string") return null;
    var clues = d.clues.filter(function (s) { return typeof s === "string"; }).slice(0, 24);
    return clues.length ? { clues: clues, salt: d.salt, hash: d.hash } : null;
  }

  // ---------- ร่างจดหมาย ----------
  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}");
      QUESTIONS.forEach(function (q) { if (typeof d[q[0]] === "string") $(q[0]).value = d[q[0]]; });
      if (typeof d.wish === "string") $("wish").value = d.wish;
    } catch (e) {}
  }
  var draftTimer = null;
  function saveDraft() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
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

  // ---------- ส่วนที่สร้างครั้งเดียว ----------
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

  // ---------- ชื่อคน ----------
  var nameCache = {};
  function names(ids) {
    ids = ids.filter(validId);
    if (!user || !ids.length) return Promise.resolve(nameCache);
    return user.profiles(ids).then(function (ps) {
      ids.forEach(function (id) { nameCache[id] = (ps && ps[id] && ps[id].name) || ""; });
      return nameCache;
    }).catch(function () { return nameCache; });
  }
  function nameOf(id) { return nameCache[id] || "เพื่อนร่วมทีม"; }
  // ช่องค้นหาเพื่อนร่วมทีม: พิมพ์แล้วกดเลือกชื่อ เก็บเฉพาะ id
  function wirePicker(inputId, hitsId, pickedId, onPick) {
    var input = $(inputId), hits = $(hitsId);
    function show(list) {
      hits.textContent = "";
      list.slice(0, 8).forEach(function (p) {
        if (!p || !validId(p.id) || !p.name) return;
        var b = el("button", "", p.name); b.type = "button";
        b.addEventListener("click", function () {
          nameCache[p.id] = p.name; hits.textContent = ""; input.value = "";
          onPick(p.id); $(pickedId).textContent = "เลือกแล้ว: " + p.name;
        });
        hits.appendChild(b);
      });
    }
    function search() { if (user && user.search) user.search(input.value.trim()).then(show).catch(function () {}); }
    input.addEventListener("input", search);
    input.addEventListener("focus", search);
  }

  // ---------- แสง เลเวล และกุญแจล็อก (คำนวณจากข้อมูลที่มี ไม่เก็บแยก) ----------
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
  function waterOf(c) { var w = c && Number(c.water); return Number.isFinite(w) ? Math.max(0, Math.min(WATER_MAX, Math.floor(w))) : 0; }
  function lightOfCare(c) { return waterOf(c) * LIGHT_WATER + cleanDecos(c && c.decos).length * LIGHT_DECO; }
  function myCare() {
    var my = (uid && care[uid]) || {};
    return { water: waterOf(my), notes: cleanNotes(my.notes), decos: cleanDecos(my.decos) };
  }
  function myLight() { return (mine ? LIGHT_SEAL : 0) + lightOfCare(uid && care[uid]); }
  function teamEff() { return cfg.teamSize > 0 ? cfg.teamSize : Math.max(3, sealedIds.length); }
  function teamLight() {
    var t = sealedIds.length * LIGHT_SEAL;
    Object.keys(care).forEach(function (id) { t += lightOfCare(care[id]); });
    return t;
  }
  function levelInfo() {
    var team = teamEff(), total = teamLight(), pp = total / team, lv = 1;
    cfg.levels.forEach(function (th, i) { if (pp >= th) lv = i + 1; });
    var from = Math.ceil(cfg.levels[lv - 1] * team);
    var next = lv < 5 ? Math.ceil(cfg.levels[lv] * team) : null;
    return { level: lv, total: total, from: from, next: next };
  }
  function ornamentCount() {
    var n = 0;
    Object.keys(care).forEach(function (id) { n += cleanDecos(care[id].decos).length; });
    return n;
  }
  function locks() {
    var need = Math.max(1, Math.ceil(cfg.sealTarget * teamEff()));
    return {
      need: need,
      letters: sealedIds.length >= need,
      light: levelInfo().level >= 5,
      code: !!(capsuleState && Number.isFinite(capsuleState.solvedAt))
    };
  }
  function capsuleOpen() { var l = locks(); return l.letters && l.light && l.code && isOpenDay(); }

  // ---------- รหัสทีมและคำใบ้ ----------
  function hashCode(salt, code) {
    var s = salt + ":" + code, h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16) + "-" + (h1 >>> 0).toString(16);
  }
  // คำใบ้ทั้งหมดของรหัส d (เลข 4 หลัก) แต่ละข้อมีข้อความและเงื่อนไขที่ใช้ตรวจ
  function cluePool(d) {
    var P = [];
    function add(t, f) { P.push({ t: t, f: f }); }
    [0, 1, 2, 3].forEach(function (i) {
      var odd = d[i] % 2;
      add("หลักที่ " + (i + 1) + " เป็นเลข" + (odd ? "คี่" : "คู่"), function (c) { return c[i] % 2 === odd; });
    });
    [[0, 1], [1, 2], [2, 3]].forEach(function (p) {
      var s = d[p[0]] + d[p[1]];
      add("หลักที่ " + (p[0] + 1) + " กับหลักที่ " + (p[1] + 1) + " บวกกันได้ " + s, function (c) { return c[p[0]] + c[p[1]] === s; });
    });
    var total = d[0] + d[1] + d[2] + d[3];
    add("เลขทั้งสี่หลักบวกกันได้ " + total, function (c) { return c[0] + c[1] + c[2] + c[3] === total; });
    [0, 2].forEach(function (i) {
      var hi = d[i] >= 5;
      add("หลักที่ " + (i + 1) + (hi ? " มีค่าตั้งแต่ 5 ขึ้นไป" : " มีค่าไม่เกิน 4"), function (c) { return (c[i] >= 5) === hi; });
    });
    var r = d[0] % 3;
    add("หลักที่ 1 หารด้วย 3 " + (r ? "เหลือเศษ " + r : "ลงตัว (0 นับว่าลงตัว)"), function (c) { return c[0] % 3 === r; });
    [[0, 3], [1, 2]].forEach(function (p) {
      var sg = Math.sign(d[p[0]] - d[p[1]]);
      add("หลักที่ " + (p[0] + 1) + (sg > 0 ? " มากกว่า" : sg < 0 ? " น้อยกว่า" : " เท่ากับ") + "หลักที่ " + (p[1] + 1),
        function (c) { return Math.sign(c[p[0]] - c[p[1]]) === sg; });
    });
    function dup(c) { return c[0] === c[1] || c[0] === c[2] || c[0] === c[3] || c[1] === c[2] || c[1] === c[3] || c[2] === c[3]; }
    var hasDup = dup(d);
    add(hasDup ? "ในรหัสมีเลขซ้ำกันอย่างน้อยหนึ่งคู่" : "ในรหัสไม่มีเลขซ้ำกันเลย", function (c) { return dup(c) === hasDup; });
    var diff = Math.abs(d[1] - d[3]);
    add("หลักที่ 2 กับหลักที่ 4 ต่างกันอยู่ " + diff, function (c) { return Math.abs(c[1] - c[3]) === diff; });
    var mx = Math.max.apply(null, d);
    add("เลขที่มากที่สุดในรหัสคือ " + mx, function (c) { return Math.max.apply(null, c) === mx; });
    return P;
  }
  function countFits(P) {
    var n = 0;
    for (var v = 0; v < 10000; v++) {
      var c = [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10], ok = true;
      for (var i = 0; i < P.length && ok; i++) ok = P[i].f(c);
      if (ok) n++;
    }
    return n;
  }
  function rand(n) {
    try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); }
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // สุ่มรหัสใหม่ แล้วคืนคำใบ้ 12 ข้อที่รวมกันชี้ได้รหัสเดียว ตัวรหัสไม่ถูกเก็บ เก็บเฉพาะ hash
  function makeRound() {
    var d = [rand(10), rand(10), rand(10), rand(10)];
    var P = cluePool(d);
    shuffle(P.slice()).forEach(function (c) {
      if (P.length <= 12) return;
      var rest = P.filter(function (x) { return x !== c; });
      if (countFits(rest) === 1) P = rest;
    });
    var salt = String(rand(1e9)) + String(rand(1e9));
    return { clues: shuffle(P).map(function (c) { return c.t; }), salt: salt, hash: hashCode(salt, d.join("")), at: Date.now() };
  }
  function validClue(i) { return !!codeCfg && Number.isInteger(i) && i >= 0 && i < codeCfg.clues.length; }
  function clueCounts() {
    var cnt = codeCfg.clues.map(function () { return 0; });
    sealedIds.forEach(function (id) { var c = tree[id].clue; if (validClue(c)) cnt[c]++; });
    return cnt;
  }
  function pickClue() {
    var cnt = clueCounts(), min = Math.min.apply(null, cnt), pool = [];
    cnt.forEach(function (n, i) { if (n === min) pool.push(i); });
    return pool[rand(pool.length)];
  }
  function myClueIndex() {
    var t = mine && validId(mine.treeId) ? tree[mine.treeId] : null;
    return t && validClue(t.clue) ? t.clue : -1;
  }
  // คนที่ปิดผนึกก่อนเริ่มรหัสทีม จะได้คำใบ้ตอนเปิดหน้าครั้งถัดไป ทำครั้งเดียวต่อการเปิดหน้า
  function ensureClue() {
    if (clueTried || !ready || !treeLoaded || !db || !codeCfg || !mine || !validId(mine.treeId) || isOpenDay()) return;
    if (myClueIndex() >= 0) return;
    clueTried = true;
    db.doc("tree/" + mine.treeId).set({ mood: mine.mood || "", clue: pickClue() }).catch(function () {});
  }
  // คำอวยพรถึงทีมอยู่ในจดหมายส่วนตัวจนกว่าแคปซูลจะเปิด แล้วจึงคัดลอกออกมาแบบไม่มีชื่อ ครั้งเดียว
  function maybePublishWish() {
    if (wishBusy || !ready || !db || !mine || !capsuleOpen()) return;
    var text = cleanText(mine.wish, TEXT_MAX);
    if (!text || validId(mine.wishId)) return;
    wishBusy = true;
    var ref = db.collection("wishes").doc();
    ref.set({ t: text, at: Date.now() })
      .then(function () { return db.doc(letterPath()).update({ wishId: ref.id }); })
      .then(function () { mine.wishId = ref.id; })
      .catch(function () {})
      .then(function () { wishBusy = false; });
  }
  function changed() { ensureClue(); maybePublishWish(); render(); }

  // ---------- วาดหน้า ----------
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
        box.type = "checkbox"; box.checked = sharePick[q[0]] !== false;
        box.addEventListener("change", function () { sharePick[q[0]] = box.checked; });
        row.appendChild(box); row.appendChild(document.createTextNode("แชร์คำตอบข้อนี้"));
        qa.appendChild(row);
      }
      pad.appendChild(qa);
    });
    if (opts.react) pad.appendChild(reactRow(id));
    art.appendChild(el("div", "stripe")); art.appendChild(pad);
    return art;
  }
  function cleanReacts(d) {
    var out = {}, r = d && d.r;
    if (r && typeof r === "object") Object.keys(r).slice(0, 500).forEach(function (k) {
      if (validId(k) && Number.isInteger(r[k]) && r[k] >= 0 && r[k] < REACTS.length) out[k] = r[k];
    });
    return out;
  }
  function reactRow(letterId) {
    var row = el("div", "reacts"), mineR = cleanReacts(uid && reactions[uid]);
    REACTS.forEach(function (emoji, i) {
      var n = 0;
      Object.keys(reactions).forEach(function (id) { if (cleanReacts(reactions[id])[letterId] === i) n++; });
      var b = el("button", "", emoji + (n ? " " + n : "")); b.type = "button";
      b.setAttribute("aria-pressed", mineR[letterId] === i ? "true" : "false");
      b.disabled = !db || !uid;
      b.addEventListener("click", function () {
        var next = cleanReacts(reactions[uid]);
        if (next[letterId] === i) delete next[letterId]; else next[letterId] = i;
        b.disabled = true;
        db.doc("reactions/" + uid).set({ r: next })
          .then(function () { reactions[uid] = { r: next }; render(); })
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
    var li = levelInfo(), n = sealedIds.length;
    $("hudLevel").textContent = "🌲 เลเวล " + li.level + " " + LEVELS[li.level - 1][0];
    $("hudLight").textContent = li.next === null ? "✨ " + li.total + " แสงเต็มแล้ว" : "✨ " + li.total + " / " + li.next + " ถึงเลเวล " + LEVELS[li.level][0];
    var pct = li.next === null ? 100 : Math.max(0, Math.min(100, (li.total - li.from) / Math.max(1, li.next - li.from) * 100));
    $("hudBar").style.width = pct + "%";
    $("hudSealed").textContent = "✉ ปิดผนึกแล้ว " + n + (cfg.teamSize > 0 ? " จาก " + cfg.teamSize + " คน" : " ฉบับ");
    $("hudDays").textContent = isOpenDay() ? "⏳ ถึงวันเปิดแล้ว" : "⏳ อีก " + daysLeft() + " วันถึงวันเปิด";
    if (ready && treeLoaded && careLoaded) {
      if (lastLevel !== null && li.level > lastLevel) {
        var unlocked2 = DECOS.filter(function (e, i) { return DECO_LEVEL[i] === li.level; }).join(" ");
        setStatus($("hudMsg"), "ต้นไม้ขึ้นเป็นเลเวล " + li.level + " " + LEVELS[li.level - 1][0] +
          (li.level === 5 ? " ไฟติดแล้ว กุญแจแสงของแคปซูลเปิด" : unlocked2 ? " ปลดล็อกของประดับ " + unlocked2 : ""));
      }
      lastLevel = li.level;
    }
  }
  function daysLeft() { return Math.max(1, Math.ceil((openAt() - Date.now()) / 86400000)); }

  function questState() {
    var c = myCare(), openDay = isOpenDay();
    var opened = !!mine && (unlocked || Number.isFinite(mine.openedAt));
    var myReacts = Object.keys(cleanReacts(uid && reactions[uid])).length;
    return { sealed: !!mine, water: c.water, decos: c.decos.length, openDay: openDay, opened: opened, shared: shared, goal: !!goal, reacts: myReacts, light: myLight() };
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
    var s = questState(), title = TITLES[0][1], l = locks(), n = sealedIds.length;
    TITLES.forEach(function (t) { if (s.light >= t[0]) title = t[1]; });
    $("myTitle").textContent = title + " · ✨ " + s.light + " · รดน้ำ " + s.water + " ครั้ง · ขอบคุณ " + s.decos + " ชิ้น";
    var ci = myClueIndex();
    $("myClue").hidden = ci < 0;
    if (ci >= 0) $("myClue").textContent = "🔎 คำใบ้ของคุณ: " + codeCfg.clues[ci] + " (เอาไปเทียบกับคำใบ้ของเพื่อน)";
    renderBadges($("myBadges"), MY_BADGES.map(function (b) { return [b[0], !!b[1](s)]; }));
    renderBadges($("teamBadges"), [
      ["🌗 มาครึ่งทาง", n >= Math.max(1, Math.ceil(teamEff() / 2))],
      ["🏠 ครบทั้งทีม", cfg.teamSize > 0 && n >= cfg.teamSize],
      ["💡 ไฟติด", l.light],
      ["🧩 นักถอดรหัส", l.code],
      ["🎁 แคปซูลเปิด", l.letters && l.light && l.code],
      ["💝 ขอบคุณกันทั่ว", ornamentCount() >= 10]
    ]);
  }

  function hasKey() { return !!mine && typeof mine.key === "string" && mine.key.length > 0; }
  function renderLetterArea() {
    var openDay = isOpenDay();
    $("notice").hidden = openDay;
    $("write").hidden = !(!openDay && (!mine || rewriting));
    $("sealed").hidden = !(!openDay && mine && !rewriting);
    $("openday").hidden = !openDay;
    $("cancelRewrite").hidden = !rewriting;
    $("seal").disabled = !ready || !db || !uid;
    if (!openDay) { $("days").textContent = String(daysLeft()); return; }
    var locked = !!mine && !unlocked && !shared, needKey = locked && hasKey();
    $("open").hidden = !locked;
    $("keyRow").hidden = !needKey; $("forgot").hidden = !needKey;
    $("forgot").textContent = forgotArmed ? "เปิดด้วยบัญชีของฉันแทน" : "ลืมรหัส";
    $("share").hidden = !(mine && unlocked && !shared);
    $("unshare").hidden = !shared;
    $("opendayText").textContent = !ready ? "กำลังโหลดจดหมาย…"
      : !mine ? "คุณไม่ได้เขียนจดหมายไว้ในรอบนี้ ถ้ามีเพื่อนแชร์จดหมาย จะอ่านได้ด้านล่าง และคุณยังตั้งเป้าหมายปีหน้าได้"
      : shared ? "คุณแชร์คำตอบให้ทีมแล้ว อ่านได้ด้านล่าง และเลิกแชร์ได้ทุกเมื่อ"
      : unlocked ? "จดหมายของคุณอยู่ด้านล่าง ตอนนี้มีแค่คุณที่เห็น ติ๊กเลือกคำตอบที่อยากแชร์ แล้วกดแชร์ให้ทีมอ่านได้"
      : "มีแค่คุณที่มีกุญแจ จะเปิดหรือไม่เปิดก็ได้ ถ้าเปิด จะมีแค่คุณที่เห็นจนกว่าคุณจะเลือกแชร์";
  }
  function renderMine() {
    var sec = $("myLetter");
    var show = isOpenDay() && mine && unlocked && !shared;
    sec.hidden = !show; sec.textContent = "";
    if (show) sec.appendChild(letterCard(uid, mine, true, { mood: true, pick: true }));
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
    var openDay = isOpenDay(), n = sealedIds.length;
    $("treeText").textContent = n
      ? "แขวนแล้ว " + n + " ฉบับ ซองไม่มีชื่อ สีคือความรู้สึกของคนเขียน เนื้อจดหมายไม่มีใครเห็น"
      : (openDay ? "รอบนี้ไม่มีจดหมายบนต้นไม้" : "ยังไม่มีจดหมายบนต้นไม้ ปิดผนึกแล้วจดหมายของคุณจะเป็นฉบับแรก");
    var box = $("orns"), lay = slots(n);
    box.textContent = "";
    var width = Math.min(13, 62 / lay.rows) + "%";
    sealedIds.forEach(function (id, idx) {
      var node = el("div", "orn" + (id === arriveId ? " arrive" : ""));
      node.style.left = lay.pts[idx].x + "%"; node.style.top = lay.pts[idx].y + "%"; node.style.width = width;
      var label = "ซองจดหมาย";
      var hang = el("span", "hang");
      var svg = document.createElementNS(SVG_NS, "svg"); svg.setAttribute("viewBox", "0 0 40 36"); svg.setAttribute("aria-hidden", "true");
      var use = document.createElementNS(SVG_NS, "use"); use.setAttribute("href", "#env");
      svg.appendChild(use);
      var md = moodOf(tree[id].mood);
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
    arriveId = null;
  }

  function renderCare() {
    var li = levelInfo(), c = myCare(), state = LEVELS[li.level - 1][1];
    var treeEl = $("tree");
    treeEl.dataset.state = state; treeEl.dataset.level = String(li.level); treeEl.dataset.lit = li.level >= 5 ? "1" : "0";
    $("treeState").dataset.state = state;
    $("treeStateText").textContent = LEVEL_TEXT[li.level - 1];
    var layer = $("decos"); layer.textContent = "";
    Object.keys(care).forEach(function (id) {
      cleanDecos(care[id].decos).forEach(function (d) {
        var s = el("span", "deco", DECOS[d.e]);
        s.style.left = d.x + "%"; s.style.top = d.y + "%";
        layer.appendChild(s);
      });
    });
    var can = !!db && !!uid && ready && !careBusy;
    var waterLeft = WATER_MAX - c.water;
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
      b.setAttribute("aria-pressed", thankPick === i ? "true" : "false");
    });
    $("thankForm").hidden = thankPick === null || left <= 0;
    $("thankSave").disabled = !can;
    $("decoClear").hidden = c.decos.length === 0;
    $("decoClear").disabled = !can;
  }

  function renderCapsule() {
    var l = locks(), box = $("locks"), openDay = isOpenDay(), allOpen = l.letters && l.light && l.code;
    $("capsule").dataset.open = allOpen && openDay ? "1" : "0";
    $("capText").textContent = allOpen && openDay ? "แคปซูลเปิดแล้ว จดหมายจากทีมอยู่ด้านล่าง"
      : allOpen ? "กุญแจเปิดครบทั้งสามดอกแล้ว แคปซูลจะเปิดพร้อมกันวันที่ " + openLabel()
      : "ข้างในมีจดหมายจากทีมถึงทีมในปีหน้า ต้องเปิดกุญแจให้ครบสามดอก ไม่มีใครเปิดคนเดียวได้";
    box.textContent = "";
    [
      [l.letters, "✉ จดหมาย", "ปิดผนึกแล้ว " + sealedIds.length + " จากที่ต้องการ " + l.need + " ฉบับ"],
      [l.light, "✨ แสง", l.light ? "ต้นไม้ไฟติดแล้ว" : "ช่วยกันรดน้ำและขอบคุณกันจนต้นไม้ถึงเลเวล 5"],
      [l.code, "🔢 รหัส", l.code ? "ทีมถอดรหัสได้แล้ว" : codeCfg ? "เอาคำใบ้ของแต่ละคนมาเทียบกัน แล้วใส่รหัส 4 หลัก" : "รอผู้จัดเริ่มรหัสทีม"]
    ].forEach(function (row) {
      var li = el("li", row[0] ? "open" : "");
      li.appendChild(el("b", "", (row[0] ? "🔓 " : "🔒 ") + row[1])); li.appendChild(el("span", "", row[2]));
      box.appendChild(li);
    });
    var used = guessOf(uid), total = 0;
    Object.keys(guesses).forEach(function (id) { total += guessOf(id); });
    $("codeRow").hidden = !codeCfg || l.code;
    $("codeGo").disabled = !db || !uid || !ready || guessBusy || used >= GUESS_MAX;
    $("codeText").textContent = (used >= GUESS_MAX ? "คุณใช้สิทธิ์ลองครบแล้ว ส่งคำใบ้ให้เพื่อนที่ยังมีสิทธิ์ลอง" : "คุณลองได้อีก " + (GUESS_MAX - used) + " ครั้ง คุยกับทีมให้มั่นใจก่อนลอง") +
      (total ? " ทั้งทีมลองไปแล้ว " + total + " ครั้ง" : "");
    var pub = [];
    if (codeCfg && cfg.revealClues && !l.code) {
      var cnt = clueCounts();
      codeCfg.clues.forEach(function (t, i) { if (!cnt[i]) pub.push(t); });
    }
    $("pubCluesBox").hidden = pub.length === 0;
    var ul = $("pubClues"); ul.textContent = "";
    pub.forEach(function (t) { ul.appendChild(el("li", "", t)); });
  }
  function guessOf(id) { var g = id && guesses[id], n = g && Number(g.n); return Number.isFinite(n) ? Math.max(0, Math.min(GUESS_MAX, Math.floor(n))) : 0; }

  function renderFeed() {
    var items = [];
    Object.keys(care).forEach(function (id) {
      cleanNotes(care[id].notes).forEach(function (n) { items.push({ at: n.at, text: n.t, thanks: false }); });
      cleanDecos(care[id].decos).forEach(function (d) {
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
    Object.keys(care).forEach(function (id) {
      cleanDecos(care[id].decos).forEach(function (d) { if (d.msg) { ids.push(id); if (d.to) ids.push(d.to); } });
    });
    return ids;
  }

  function renderWall() {
    var box = $("letters");
    $("wall").hidden = !isOpenDay() || wallDocs.length === 0;
    box.textContent = "";
    var docs = wallDocs.slice().sort(function (a, b) { return (a.id === uid ? -1 : 0) - (b.id === uid ? -1 : 0); });
    docs.forEach(function (d) { box.appendChild(letterCard(d.id, d.data() || {}, d.id === uid, { react: true })); });
  }

  function renderAfter() {
    var openDay = isOpenDay(), capOpen = capsuleOpen();
    $("afterBox").hidden = !openDay;
    $("teamLetter").hidden = !capOpen;
    var ul = $("wishes"); ul.textContent = "";
    if (capOpen) wishes.forEach(function (t) { ul.appendChild(el("li", "", t)); });
    $("wishEmpty").hidden = wishes.length > 0;
    var counts = { "1": 0, "0": 0, "-1": 0 }, n = 0;
    sealedIds.forEach(function (id) { var m = moodOf(tree[id].mood); if (m) { counts[String(m[4])]++; n++; } });
    $("moodSum").hidden = !(openDay && n >= 5);
    var rows = $("moodRows"); rows.textContent = "";
    GROUPS.forEach(function (g) {
      var li = el("li");
      li.appendChild(el("b", "", g[1])); li.appendChild(el("span", "", counts[String(g[0])] + " คน"));
      rows.appendChild(li);
    });
    $("goalBox").hidden = !(openDay && ready && uid);
    $("goalSave").disabled = !db || !uid;
    if (goal && !goalDirty && document.activeElement !== $("goalText")) {
      $("goalText").value = typeof goal.goal === "string" ? goal.goal : "";
      if (validId(goal.buddy)) { buddyTo = goal.buddy; $("buddyPicked").textContent = "คู่หู: " + nameOf(goal.buddy); }
    }
  }

  function renderHost() {
    $("hostBox").hidden = !(canEdit && db && ready);
    if (!canEdit) return;
    if (!hostDirty) {
      $("cfgTeam").value = cfg.teamSize > 0 ? String(cfg.teamSize) : "";
      var p = bkk(openAt());
      $("cfgOpen").value = p.y + "-" + String(p.m + 1).padStart(2, "0") + "-" + String(p.d).padStart(2, "0");
      $("cfgReveal").checked = cfg.revealClues;
    }
    $("codeStart").hidden = !!codeCfg;
    $("codeState").textContent = codeCfg
      ? "รหัสทีมเริ่มแล้ว มีคำใบ้ " + codeCfg.clues.length + " ข้อ แจกให้คนที่ปิดผนึกคนละข้อ คุณเองก็ไม่รู้รหัส จึงเล่นด้วยได้"
      : "ยังไม่ได้เริ่มรหัสทีม กดเริ่มหนึ่งครั้ง ระบบจะสุ่มรหัสและคำใบ้ให้ คุณจะไม่เห็นรหัส";
  }

  function render() {
    fillDates();
    renderHud(); renderQuests(); renderLetterArea(); renderMine(); renderSealed(); renderCare();
    renderCapsule(); renderProgress(); renderFeed(); renderWall(); renderAfter(); renderHost();
    // คนที่ปิดผนึกแล้วและยังไม่ถึงวันเปิด ให้ต้นไม้ขึ้นมาก่อนกล่องภารกิจ
    $("treeBox").style.order = (mine && !rewriting && !isOpenDay()) ? "-1" : "";
  }

  // ---------- การกระทำ ----------
  function writeError(e) {
    if (e && e.code === "invalid_argument") return "บันทึกไม่ได้ เพราะสิทธิ์ของคุณเป็นแบบดูอย่างเดียว ขอให้เจ้าของหน้านี้ปรับสิทธิ์เป็น Contributor แล้วลองอีกครั้ง";
    if (e && e.code === "quota_exceeded") return "ที่เก็บข้อมูลเต็ม แจ้งเจ้าของหน้านี้ให้ตรวจสอบ";
    return "บันทึกไม่สำเร็จ ตรวจการเชื่อมต่อแล้วกดอีกครั้ง";
  }
  function playSeal(done) {
    var fx = $("sealfx"), reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce) { done(); return; }
    var md = moodOf(mine && mine.mood);
    if (md) fx.style.setProperty("--env", md[3]); else fx.style.removeProperty("--env");
    fx.hidden = false;
    setTimeout(function () { fx.hidden = true; done(); }, 2900);
  }
  function hangMine() {
    arriveId = mine && validId(mine.treeId) ? mine.treeId : null;
    render();
    $("treeBox").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("write").addEventListener("input", saveDraft);
  $("write").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var st = $("writeStatus");
    if (!db || !uid) return;
    var answers = readForm();
    if (!QUESTIONS.some(function (q) { return answers[q[0]]; })) { setStatus(st, "เขียนอย่างน้อยหนึ่งข้อก่อนปิดผนึก", true); return; }
    var key = $("key").value.trim();
    if (!/^[0-9]{4}$/.test(key)) { setStatus(st, "ตั้งรหัสกุญแจเป็นตัวเลข 4 หลักก่อนปิดผนึก", true); $("key").focus(); return; }
    var treeId = mine && validId(mine.treeId) ? mine.treeId : db.collection("tree").doc().id;
    var body = { answers: answers, mood: readMood(), key: key, treeId: treeId, sealedAt: Date.now(), wish: cleanText($("wish").value, TEXT_MAX) };
    var leaf = { mood: body.mood };
    if (codeCfg) leaf.clue = tree[treeId] && validClue(tree[treeId].clue) ? tree[treeId].clue : pickClue();
    $("seal").disabled = true;
    setStatus(st, "กำลังปิดผนึก…");
    db.doc(letterPath()).set(body)
      .then(function () { return db.doc("tree/" + treeId).set(leaf); })
      .then(function () {
        mine = body; rewriting = false; clearDraft();
        if (!tree[treeId]) { sealedIds.push(treeId); sealedIds.sort(); }
        tree[treeId] = leaf;
        QUESTIONS.forEach(function (q) { $(q[0]).value = ""; });
        var picked = document.querySelector('input[name="mood"]:checked'); if (picked) picked.checked = false;
        $("key").value = ""; $("wish").value = "";
        setStatus(st, ""); render(); playSeal(hangMine);
      })
      .catch(function (e) { setStatus(st, writeError(e), true); $("seal").disabled = false; });
  });
  $("rewrite").addEventListener("click", function () {
    rewriting = true;
    if (mine && typeof mine.wish === "string") $("wish").value = mine.wish;
    setStatus($("writeStatus"), "ฉบับเดิมยังอยู่จนกว่าคุณจะปิดผนึกฉบับใหม่"); render(); $("q1").focus();
  });
  $("cancelRewrite").addEventListener("click", function () { rewriting = false; render(); });

  $("open").addEventListener("click", function () {
    if (!mine) return;
    if (hasKey() && $("keyTry").value.trim() !== mine.key) {
      setStatus($("openStatus"), "รหัสไม่ตรง ลองอีกครั้ง", true); $("keyTry").focus(); return;
    }
    openMine();
  });
  function openMine() {
    $("keyTry").value = ""; forgotArmed = false; setStatus($("openStatus"), "");
    unlocked = true;
    if (db && uid && !Number.isFinite(mine.openedAt)) {
      var at = Date.now(); mine.openedAt = at;
      db.doc(letterPath()).update({ openedAt: at }).catch(function () {});
    }
    render();
    $("myLetter").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("forgot").addEventListener("click", function () {
    if (!mine) return;
    if (!forgotArmed) {
      forgotArmed = true; render();
      setStatus($("openStatus"), "จดหมายผูกกับบัญชี Claude ของคุณอยู่แล้ว กดอีกครั้งเพื่อเปิดโดยไม่ใช้รหัส");
      return;
    }
    openMine();
  });
  $("share").addEventListener("click", function () {
    if (!db || !uid || !mine) return;
    var st = $("openStatus"), picked = {};
    QUESTIONS.forEach(function (q) {
      var text = mine.answers && typeof mine.answers[q[0]] === "string" ? mine.answers[q[0]] : "";
      if (text && sharePick[q[0]] !== false) picked[q[0]] = text;
    });
    if (!Object.keys(picked).length) { setStatus(st, "ติ๊กเลือกคำตอบอย่างน้อยหนึ่งข้อก่อนแชร์", true); return; }
    $("share").disabled = true; setStatus(st, "กำลังแชร์…");
    db.doc("letters/" + uid).set({ answers: picked, sealedAt: mine.sealedAt, openedAt: Date.now() })
      .then(function () { shared = true; $("share").disabled = false; setStatus(st, ""); render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("share").disabled = false; });
  });
  $("unshare").addEventListener("click", function () {
    if (!db || !uid) return;
    var st = $("openStatus");
    $("unshare").disabled = true; setStatus(st, "กำลังเลิกแชร์…");
    db.doc("letters/" + uid).delete()
      .then(function () { shared = false; unlocked = true; $("unshare").disabled = false; setStatus(st, ""); render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("unshare").disabled = false; });
  });

  function saveCare(next, after) {
    if (!db || !uid || careBusy) return;
    careBusy = true; renderCare(); setStatus($("careStatus"), "");
    db.doc("care/" + uid).set(next).then(function () {
      care[uid] = next; careBusy = false; render(); if (after) after();
    }).catch(function (e) {
      careBusy = false; renderCare(); setStatus($("careStatus"), writeError(e), true);
    });
  }
  $("water").addEventListener("click", function () {
    var c = myCare(), text = cleanText($("noteText").value, TEXT_MAX);
    if (c.water >= WATER_MAX) return;
    if (!text) { setStatus($("careStatus"), "เขียนข้อความให้กำลังใจทีมสั้นๆ ก่อนรดน้ำ", true); $("noteText").focus(); return; }
    c.water += 1; c.notes.push({ t: text, at: Date.now() });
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
    thankPick = i; thankTo = "";
    $("thankPicked").textContent = "ยังไม่ได้เลือกคน จะนับเป็นขอบคุณทั้งทีม";
    $("thankHits").textContent = ""; $("thankWho").value = ""; $("thankMsg").value = "";
    renderCare(); $("thankWho").focus();
  }
  function endThank() { thankPick = null; thankTo = ""; renderCare(); }
  $("thankCancel").addEventListener("click", endThank);
  $("thankSave").addEventListener("click", function () {
    var c = myCare(), msg = cleanText($("thankMsg").value, TEXT_MAX);
    if (thankPick === null || c.decos.length >= MAX_DECOS) return;
    if (!msg) { setStatus($("careStatus"), "เขียนสั้นๆ ว่าขอบคุณเรื่องอะไร", true); $("thankMsg").focus(); return; }
    var y = 120 + Math.random() * 290, hw = (y - 30) / 400 * 160 * 0.8;
    var x = 200 + (Math.random() * 2 - 1) * hw;
    c.decos.push({ e: thankPick, x: Math.round(x / 4 * 10) / 10, y: Math.round(y / 5 * 10) / 10, to: thankTo, msg: msg, at: Date.now() });
    thankPick = null;
    saveCare(c, function () { setStatus($("careStatus"), "แขวนคำขอบคุณแล้ว +" + LIGHT_DECO + " ✨"); });
  });
  $("decoClear").addEventListener("click", function () { var c = myCare(); c.decos = []; saveCare(c); });

  $("codeGo").addEventListener("click", function () {
    var st = $("capStatus"), g = $("codeTry").value.trim(), used = guessOf(uid);
    if (!db || !uid || !codeCfg || guessBusy || used >= GUESS_MAX) return;
    if (!/^[0-9]{4}$/.test(g)) { setStatus(st, "ใส่ตัวเลข 4 หลัก", true); $("codeTry").focus(); return; }
    guessBusy = true; renderCapsule();
    var right = hashCode(codeCfg.salt, g) === codeCfg.hash;
    db.doc("guesses/" + uid).set({ n: used + 1 })
      .then(function () {
        guesses[uid] = { n: used + 1 };
        if (!right) return;
        var state = { solvedAt: Date.now() };
        return db.doc("capsule/state").set(state).then(function () { capsuleState = state; });
      })
      .then(function () {
        guessBusy = false; $("codeTry").value = "";
        setStatus(st, right ? "ถูกต้อง ทีมถอดรหัสได้แล้ว กุญแจรหัสเปิด" : "ยังไม่ใช่ ลองเทียบคำใบ้กับเพื่อนอีกครั้ง", !right);
        changed();
      })
      .catch(function (e) { guessBusy = false; setStatus(st, writeError(e), true); renderCapsule(); });
  });

  $("goalText").addEventListener("input", function () { goalDirty = true; });
  $("goalSave").addEventListener("click", function () {
    var st = $("goalStatus"), text = $("goalText").value.trim().slice(0, 500);
    if (!db || !uid) return;
    if (!text) { setStatus(st, "เขียนเป้าหมายหนึ่งข้อก่อนบันทึก", true); $("goalText").focus(); return; }
    var body = { goal: text, buddy: validId(buddyTo) ? buddyTo : "", at: Date.now() };
    $("goalSave").disabled = true; setStatus(st, "กำลังบันทึก…");
    db.doc(goalPath()).set(body)
      .then(function () { goal = body; goalDirty = false; setStatus(st, "บันทึกแล้ว แก้ไขได้ทุกเมื่อ"); render(); })
      .catch(function (e) { setStatus(st, writeError(e), true); $("goalSave").disabled = false; });
  });

  ["cfgTeam", "cfgOpen", "cfgReveal"].forEach(function (id) { $(id).addEventListener("input", function () { hostDirty = true; }); });
  $("cfgSave").addEventListener("click", function () {
    var st = $("hostStatus"), team = parseInt($("cfgTeam").value, 10), day = $("cfgOpen").value;
    if (!db || !canEdit) return;
    if (!Number.isInteger(team) || team < 1 || team > 500) { setStatus(st, "ใส่จำนวนคนในทีมเป็นตัวเลข 1 ถึง 500", true); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) { setStatus(st, "เลือกวันเปิดจดหมาย", true); return; }
    var body = { openAt: day + "T00:00:00+07:00", teamSize: team, levels: cfg.levels, sealTarget: cfg.sealTarget, revealClues: $("cfgReveal").checked };
    setStatus(st, "กำลังบันทึก…");
    db.doc("config/round").set(body)
      .then(function () { cfg = parseCfg(body); hostDirty = false; setStatus(st, "บันทึกแล้ว"); changed(); })
      .catch(function (e) { setStatus(st, writeError(e), true); });
  });
  $("codeStart").addEventListener("click", function () {
    var st = $("hostStatus");
    if (!db || !canEdit || codeCfg) return;
    $("codeStart").disabled = true; setStatus(st, "กำลังสุ่มรหัสและคำใบ้…");
    var round = makeRound();
    db.doc("config/code").set(round)
      .then(function () { codeCfg = parseCode(round); $("codeStart").disabled = false; setStatus(st, "เริ่มรหัสทีมแล้ว"); changed(); })
      .catch(function (e) { $("codeStart").disabled = false; setStatus(st, writeError(e), true); });
  });

  // ---------- เชื่อมต่อข้อมูล ----------
  function subscribe() {
    var quiet = function () {};
    db.collection("config").onSnapshot(function (snap) {
      var round = null, code = null;
      snap.docs.forEach(function (d) { if (d.id === "round") round = d.data(); if (d.id === "code") code = d.data(); });
      cfg = parseCfg(round); codeCfg = parseCode(code);
      changed();
    }, quiet);
    db.collection("tree").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { if (validId(d.id)) next[d.id] = d.data() || {}; });
      tree = next; sealedIds = Object.keys(next).sort(); treeLoaded = true;
      changed();
    }, quiet);
    db.collection("letters").limit(500).onSnapshot(function (snap) {
      wallDocs = snap.docs;
      shared = !!uid && wallDocs.some(function (d) { return d.id === uid; });
      names(wallDocs.map(function (d) { return d.id; })).then(render);
    }, quiet);
    db.collection("care").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      care = next; careLoaded = true; changed();
      names(feedIds()).then(renderFeed);
    }, quiet);
    db.collection("reactions").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      reactions = next; render();
    }, quiet);
    db.collection("guesses").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      guesses = next; renderCapsule();
    }, quiet);
    db.collection("capsule").onSnapshot(function (snap) {
      capsuleState = null;
      snap.docs.forEach(function (d) { if (d.id === "state") capsuleState = d.data() || null; });
      changed();
    }, quiet);
    db.collection("wishes").limit(500).onSnapshot(function (snap) {
      wishes = snap.docs.map(function (d) { return cleanText((d.data() || {}).t, TEXT_MAX); }).filter(Boolean);
      renderAfter();
    }, quiet);
  }

  function init() {
    var st = $("writeStatus");
    if (!(window.claude && window.claude.use)) {
      setStatus(st, "หน้านี้บันทึกจดหมายได้เมื่อเปิดผ่านลิงก์ของ Claude และเข้าสู่ระบบแล้ว", true); render(); return;
    }
    var timer = setTimeout(function () {
      if (!ready) setStatus(st, "ยังเชื่อมต่อที่เก็บจดหมายไม่ได้ เขียนต่อได้ ระบบจะลองเชื่อมต่อให้เอง");
    }, 10000);
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      db = r[0]; user = r[1];
      return user ? Promise.all([user.id(), user.canEdit()]) : [null, false];
    }).then(function (r) {
      uid = r[0]; canEdit = !!r[1];
      if (!db || !uid) {
        clearTimeout(timer);
        setStatus(st, "ต้องเข้าสู่ระบบ Claude ก่อนจึงจะปิดผนึกจดหมายได้", true);
        render(); return;
      }
      subscribe();
      return Promise.all([db.doc(letterPath()).get(), db.doc(goalPath()).get().catch(function () { return null; })]).then(function (snaps) {
        clearTimeout(timer);
        mine = snaps[0].exists ? snaps[0].data() : null;
        goal = snaps[1] && snaps[1].exists ? snaps[1].data() : null;
        ready = true; setStatus(st, "");
        if (goal && validId(goal.buddy)) names([goal.buddy]).then(render);
        changed();
      });
    }).catch(function () {
      clearTimeout(timer);
      setStatus(st, "โหลดจดหมายไม่สำเร็จ ปิดแล้วเปิดหน้านี้ใหม่อีกครั้ง", true);
    });
  }

  buildMoods(); buildCare(); loadDraft();
  wirePicker("thankWho", "thankHits", "thankPicked", function (id) { thankTo = id; });
  wirePicker("buddyWho", "buddyHits", "buddyPicked", function (id) { buddyTo = id; goalDirty = true; });
  render();
  init();
  setInterval(function () { if (!document.hidden) changed(); }, 60000);
})();
