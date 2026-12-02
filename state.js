// สถานะที่ทุกไฟล์ใช้ร่วมกัน (S) ค่าที่ปรับได้ เครื่องมือเล็กๆ และการติดตามข้อมูลจากฐานข้อมูล ต้องโหลดเป็นไฟล์แรกต่อจาก game.js
(function (L) {
  "use strict";

  // วันเปิดเริ่มต้นและเกณฑ์เลเวลอยู่ใน game.js ส่วนวันเปิดและจำนวนคนในทีมแก้จากแผง "ตั้งค่าสำหรับผู้จัด" บนหน้าได้
  var G = window.LetterGame;

  var validId = G.validId, cleanText = G.cleanText, parseCfg = G.parseCfg, parseCode = G.parseCode;
  var hashCode = G.hashCode, makeRound = G.makeRound, rand = G.rand;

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
  var DRAFT_KEY = "letter-draft-2026-v5";
  var GOAL_DOC = "goal-2027"; // เป้าหมายของรอบนี้ ชื่อคงที่ ไม่ขึ้นกับวันเปิดที่ผู้จัดตั้ง
  var SVG_NS = "http://www.w3.org/2000/svg";
  var TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var EN_MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var $ = function (id) { return document.getElementById(id); };

  // สถานะทั้งหมดของหน้าอยู่ในออบเจ็กต์เดียว ไฟล์อื่นอ่านและแก้ผ่าน S
  var S = {
    db: null, user: null, uid: null, canEdit: false,
    mine: null,  // จดหมายส่วนตัวของฉัน
    goal: null,  // เป้าหมายส่วนตัวของฉัน
    shared: false,  // ฉันแชร์ให้ทีมแล้ว
    unlocked: false,  // ฉันเปิดอ่านเองในรอบนี้
    rewriting: false, ready: false, careBusy: false, forgotArmed: false,
    cfg: null, codeCfg: null, capsuleState: null,
    tree: {}, sealedIds: [], treeLoaded: false, careLoaded: false, arriveId: null,
    wallDocs: [], care: {}, reactions: {}, guesses: {}, wishes: [],
    sharePick: {},  // คำตอบที่ติ๊กไว้ว่าจะแชร์
    thankPick: null, thankTo: "", buddyTo: "",
    lastLevel: null, clueTried: false, wishBusy: false, wishTries: 0, guessBusy: false, hostDirty: false, goalDirty: false,
    wallSig: "",
    cfgLoaded: false, capLoaded: false, wishesLoaded: false, capMarked: false, sealBusy: false, mineShown: false, wishIdSet: {},
    draftTimer: null,
    nameCache: {},
    page: null,  // หน้าที่เลือกให้ครั้งเดียวเมื่อโหลดเสร็จ ใช้เมื่อที่อยู่เว็บไม่ได้ระบุหน้า
  };
  S.cfg = parseCfg(null);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function setStatus(node, text, err) { node.textContent = text; node.classList.toggle("err", !!err); }
  function openAt() { return Date.parse(S.cfg.openAt); }
  function isOpenDay() { return Date.now() >= openAt(); }
  function bkk(ts) { var d = new Date(ts + 7 * 3600000); return { d: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }; }
  function openLabel() { var p = bkk(openAt()); return p.d + " " + TH_MONTHS[p.m] + " " + p.y; }
  function letterPath() { return "data/users/" + S.uid + "/letter"; }
  function goalPath() { return "data/users/" + S.uid + "/" + GOAL_DOC; }

  function names(ids) {
    ids = ids.filter(validId);
    if (!S.user || !ids.length) return Promise.resolve(S.nameCache);
    return S.user.profiles(ids).then(function (ps) {
      ids.forEach(function (id) { S.nameCache[id] = (ps && ps[id] && ps[id].name) || ""; });
      return S.nameCache;
    }).catch(function () { return S.nameCache; });
  }

  function nameOf(id) { return S.nameCache[id] || "เพื่อนร่วมทีม"; }

  // ช่องค้นหาเพื่อนร่วมทีม: พิมพ์แล้วกดเลือกชื่อ เก็บเฉพาะ id
  function wirePicker(inputId, hitsId, pickedId, onPick) {
    var input = $(inputId), hits = $(hitsId);
    function show(list) {
      hits.textContent = "";
      list.slice(0, 8).forEach(function (p) {
        if (!p || !validId(p.id) || !p.name) return;
        var b = el("button", "", p.name); b.type = "button";
        b.addEventListener("click", function () {
          S.nameCache[p.id] = p.name; hits.textContent = ""; input.value = "";
          onPick(p.id); $(pickedId).textContent = "เลือกแล้ว: " + p.name;
        });
        hits.appendChild(b);
      });
    }
    function search() { if (S.user && S.user.search) S.user.search(input.value.trim()).then(show).catch(function () {}); }
    input.addEventListener("input", search);
    input.addEventListener("focus", search);
  }

  // ข้อมูลจากแคชในเครื่องอาจเก่า จึงไม่นับว่าโหลดแล้วจนกว่าจะได้ข้อมูลสดจากเซิร์ฟเวอร์
  function fresh(snap) { return !(snap && snap.metadata && snap.metadata.fromCache); }

  function allLoaded() { return S.cfgLoaded && S.treeLoaded && S.careLoaded && S.capLoaded && S.wishesLoaded; }
  function daysLeft() { return Math.max(1, Math.ceil((openAt() - Date.now()) / 86400000)); }

  function writeError(e) {
    if (e && e.code === "invalid_argument") return "บันทึกไม่ได้ เพราะสิทธิ์ของคุณเป็นแบบดูอย่างเดียว ขอให้เจ้าของหน้านี้ปรับสิทธิ์เป็น Contributor แล้วลองอีกครั้ง";
    if (e && e.code === "quota_exceeded") return "ที่เก็บข้อมูลเต็ม แจ้งเจ้าของหน้านี้ให้ตรวจสอบ";
    return "บันทึกไม่สำเร็จ ตรวจการเชื่อมต่อแล้วกดอีกครั้ง";
  }

  function subscribe() {
    var quiet = function () {};
    S.db.collection("config").onSnapshot(function (snap) {
      var round = null, code = null;
      snap.docs.forEach(function (d) { if (d.id === "round") round = d.data(); if (d.id === "code") code = d.data(); });
      S.cfg = parseCfg(round); S.codeCfg = parseCode(code); S.cfgLoaded = S.cfgLoaded || fresh(snap);
      L.changed();
    }, quiet);
    S.db.collection("tree").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { if (validId(d.id)) next[d.id] = d.data() || {}; });
      S.tree = next; S.sealedIds = Object.keys(next).sort(); S.treeLoaded = S.treeLoaded || fresh(snap);
      L.changed();
    }, quiet);
    S.db.collection("letters").limit(500).onSnapshot(function (snap) {
      S.wallDocs = snap.docs;
      S.shared = !!S.uid && S.wallDocs.some(function (d) { return d.id === S.uid; });
      names(S.wallDocs.map(function (d) { return d.id; })).then(L.render);
    }, quiet);
    S.db.collection("care").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      S.care = next; S.careLoaded = S.careLoaded || fresh(snap); L.changed();
      names(L.feedIds()).then(L.renderFeed);
    }, quiet);
    S.db.collection("reactions").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      S.reactions = next; L.render();
    }, quiet);
    S.db.collection("guesses").limit(500).onSnapshot(function (snap) {
      var next = {};
      snap.docs.forEach(function (d) { next[d.id] = d.data() || {}; });
      S.guesses = next; L.renderCapsule();
    }, quiet);
    S.db.collection("capsule").onSnapshot(function (snap) {
      S.capsuleState = null;
      snap.docs.forEach(function (d) { if (d.id === "state") S.capsuleState = d.data() || null; });
      S.capLoaded = S.capLoaded || fresh(snap); L.changed();
    }, quiet);
    S.db.collection("wishes").limit(500).onSnapshot(function (snap) {
      S.wishes = snap.docs.map(function (d) { return cleanText((d.data() || {}).t, TEXT_MAX); }).filter(Boolean);
      S.wishIdSet = {}; snap.docs.forEach(function (d) { S.wishIdSet[d.id] = true; });
      S.wishesLoaded = S.wishesLoaded || fresh(snap); L.changed();
    }, quiet);
  }

  // ที่ไฟล์อื่นเรียกใช้
  L.S = S; L.G = G; L.validId = validId; L.cleanText = cleanText; L.parseCfg = parseCfg; L.parseCode = parseCode; L.hashCode = hashCode;
    L.makeRound = makeRound; L.rand = rand; L.QUESTIONS = QUESTIONS; L.MOODS = MOODS; L.GROUPS = GROUPS; L.DECOS = DECOS;
    L.DECO_LEVEL = DECO_LEVEL; L.LEVELS = LEVELS; L.LEVEL_TEXT = LEVEL_TEXT; L.REACTS = REACTS; L.MAX_DECOS = MAX_DECOS;
    L.WATER_MAX = WATER_MAX; L.GUESS_MAX = GUESS_MAX; L.TEXT_MAX = TEXT_MAX; L.LIGHT_SEAL = LIGHT_SEAL; L.LIGHT_WATER = LIGHT_WATER;
    L.LIGHT_DECO = LIGHT_DECO; L.TITLES = TITLES; L.moodMap = moodMap; L.moodOf = moodOf; L.DRAFT_KEY = DRAFT_KEY; L.GOAL_DOC = GOAL_DOC;
    L.SVG_NS = SVG_NS; L.TH_MONTHS = TH_MONTHS; L.EN_MONTHS = EN_MONTHS; L.$ = $; L.el = el; L.setStatus = setStatus; L.openAt = openAt;
    L.isOpenDay = isOpenDay; L.bkk = bkk; L.openLabel = openLabel; L.letterPath = letterPath; L.goalPath = goalPath; L.names = names;
    L.nameOf = nameOf; L.wirePicker = wirePicker; L.fresh = fresh; L.allLoaded = allLoaded; L.daysLeft = daysLeft;
    L.writeError = writeError; L.subscribe = subscribe;
})(window.Letter = window.Letter || {});
