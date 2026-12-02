// จุดเริ่มต้น: วาดทั้งหน้า เชื่อมต่อฐานข้อมูล และเริ่มทำงาน ต้องโหลดเป็นไฟล์สุดท้าย
(function (L) {
  "use strict";
  var S = L.S, validId = L.validId, $ = L.$, setStatus = L.setStatus, isOpenDay = L.isOpenDay, letterPath = L.letterPath,
    goalPath = L.goalPath, names = L.names, subscribe = L.subscribe;

  function changed() { L.ensureClue(); L.markCapsuleOpen(); L.maybePublishWish(); render(); }

  function render() {
    L.fillDates();
    L.renderHud(); L.renderQuests(); L.renderLetterArea(); L.renderMine(); L.renderSealed(); L.renderCare();
    L.renderCapsule(); L.renderProgress(); L.renderFeed(); L.renderWall(); L.renderAfter(); L.renderHost();
    // คนที่ปิดผนึกแล้วและยังไม่ถึงวันเปิด ให้ต้นไม้ขึ้นมาก่อนกล่องภารกิจ
    $("treeBox").style.order = (S.mine && !S.rewriting && !isOpenDay()) ? "-1" : "";
  }

  function init() {
    var st = $("writeStatus");
    if (!(window.claude && window.claude.use)) {
      setStatus(st, "หน้านี้บันทึกจดหมายได้เมื่อเปิดผ่านลิงก์ของ Claude และเข้าสู่ระบบแล้ว", true); render(); return;
    }
    var timer = setTimeout(function () {
      if (!S.ready) setStatus(st, "ยังเชื่อมต่อที่เก็บจดหมายไม่ได้ เขียนต่อได้ ระบบจะลองเชื่อมต่อให้เอง");
    }, 10000);
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      S.db = r[0]; S.user = r[1];
      return S.user ? Promise.all([S.user.id(), S.user.canEdit()]) : [null, false];
    }).then(function (r) {
      S.uid = r[0]; S.canEdit = !!r[1];
      if (!S.db || !S.uid) {
        clearTimeout(timer);
        setStatus(st, "ต้องเข้าสู่ระบบ Claude ก่อนจึงจะปิดผนึกจดหมายได้", true);
        render(); return;
      }
      subscribe(); names([S.uid]);
      return Promise.all([S.db.doc(letterPath()).get(), S.db.doc(goalPath()).get().catch(function () { return null; })]).then(function (snaps) {
        clearTimeout(timer);
        S.mine = snaps[0].exists ? Object.assign({}, snaps[0].data()) : null; // data() ถูก freeze จึงต้องคัดลอกก่อนแก้
        S.goal = snaps[1] && snaps[1].exists ? Object.assign({}, snaps[1].data()) : null;
        S.ready = true; setStatus(st, "");
        if (S.goal && validId(S.goal.buddy)) names([S.goal.buddy]).then(render);
        changed();
      });
    }).catch(function () {
      clearTimeout(timer);
      setStatus(st, "โหลดจดหมายไม่สำเร็จ ปิดแล้วเปิดหน้านี้ใหม่อีกครั้ง", true);
    });
  }

  L.buildMoods(); L.buildCare(); L.loadDraft();
  render();
  init();
  setInterval(function () { if (!document.hidden) changed(); }, 60000);

  // ที่ไฟล์อื่นเรียกใช้
  L.changed = changed; L.render = render;
})(window.Letter);
