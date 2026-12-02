// กติกาของเกมที่เป็นการคำนวณล้วนๆ ไม่แตะหน้าเว็บและไม่แตะฐานข้อมูล จึงทดสอบด้วย node ได้ (tests/game.test.js)
(function (root) {
  "use strict";
  var DEFAULT_OPEN = "2026-12-22T00:00:00+07:00";
  var DEFAULT_LEVELS = [0, 3, 6, 10, 14]; // แสง ✨ ต่อคน ที่ต้องมีสำหรับเลเวล 1-5

  function validId(v) { return typeof v === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(v); }
  function cleanText(v, max) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : ""; }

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

  // เลเวลของต้นไม้จากแสงรวมของทีม: คืนเลเวล 1-5 และแสงรวมที่ต้องมีสำหรับเลเวลนี้และเลเวลถัดไป
  function levelFor(total, team, levels) {
    var pp = total / team, lv = 1;
    levels.forEach(function (th, i) { if (pp >= th) lv = i + 1; });
    return { level: lv, total: total, from: Math.ceil(levels[lv - 1] * team), next: lv < 5 ? Math.ceil(levels[lv] * team) : null };
  }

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

  var api = {
    DEFAULT_OPEN: DEFAULT_OPEN, DEFAULT_LEVELS: DEFAULT_LEVELS,
    validId: validId, cleanText: cleanText, parseCfg: parseCfg, parseCode: parseCode, levelFor: levelFor,
    hashCode: hashCode, cluePool: cluePool, countFits: countFits, rand: rand, shuffle: shuffle, makeRound: makeRound
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LetterGame = api;
})(typeof window !== "undefined" ? window : this);
