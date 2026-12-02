// การสลับหน้า: หน้าเว็บแบ่งเป็นหลายหน้า (จดหมาย ต้นไม้ ภารกิจ ทีม ผู้จัด) แสดงทีละหน้าตาม # ในที่อยู่เว็บ
// ทุกหน้าใช้ข้อมูลและการเชื่อมต่อฐานข้อมูลชุดเดียวกัน จึงสลับได้ทันทีโดยไม่ต้องโหลดใหม่
(function (L) {
  "use strict";
  var S = L.S, $ = L.$, isOpenDay = L.isOpenDay;

  var PAGES = ["letter", "tree", "quests", "team", "host"];

  function pageFromHash() {
    var m = /^#\/([a-z]+)$/.exec(window.location.hash);
    return m && PAGES.indexOf(m[1]) >= 0 ? m[1] : null;
  }

  // หน้าเริ่มต้นเมื่อที่อยู่เว็บไม่ได้ระบุหน้า: คนที่ยังไม่ได้เขียนและทุกคนในวันเปิดเริ่มที่หน้าจดหมาย นอกนั้นเริ่มที่ต้นไม้
  function defaultPage() {
    if (isOpenDay()) return "letter";
    return S.mine ? "tree" : "letter";
  }

  // เลือกหน้าเริ่มต้นครั้งเดียว หลังจากนั้นหน้าจะไม่เปลี่ยนเองระหว่างที่ผู้เล่นใช้งานอยู่
  // ปกติรอให้ทั้งจดหมายและการตั้งค่าวันเปิดโหลดเสร็จก่อน จะได้ไม่เลือกจากวันเปิดที่ยังไม่ใช่ค่าจริง
  // force ใช้เมื่อโหลดไม่สำเร็จหรือรอนานเกินไป เพื่อให้ยังมีหน้าแสดง
  function settlePage(force) {
    if (S.page) return;
    if (!force && !(S.ready && S.cfgLoaded)) return;
    S.page = defaultPage();
  }

  function canSeeHost() { return !!(S.canEdit && S.db && S.ready); }

  // หน้าที่ควรแสดงตอนนี้ คืน null ระหว่างที่ยังโหลดอยู่และที่อยู่เว็บไม่ได้ระบุหน้า (ตอนนั้นแสดงแค่แถบสถานะ)
  function currentPage() {
    var page = pageFromHash() || S.page;
    if (page === "host" && !canSeeHost()) page = S.page; // ยังไม่ได้เลือกหน้าเริ่มต้นก็ยังไม่แสดงหน้าใด
    return page;
  }

  function renderNav() {
    var page = currentPage();
    PAGES.forEach(function (name) { $("page-" + name).hidden = name !== page; });
    $("tabHost").hidden = !canSeeHost();
    Array.prototype.forEach.call($("tabs").querySelectorAll("a"), function (a) {
      if (a.dataset.page === page) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  // ไปยังหน้าที่ระบุ ใช้หลังการกระทำที่ผลลัพธ์อยู่อีกหน้า เช่น ปิดผนึกแล้วไปดูซองบนต้นไม้
  function go(page) {
    if (PAGES.indexOf(page) < 0) return;
    if (window.location.hash !== "#/" + page) window.location.hash = "#/" + page;
    renderNav();
  }

  // ถ้าเลื่อนลงมาไกลแล้วเปลี่ยนหน้า ให้กลับขึ้นไปเริ่มที่ต้นหน้าใหม่ วัดจากขอบล่างของแถบสถานะ เพราะแถบเมนูติดอยู่บนจอจึงวัดจากตัวมันเองไม่ได้
  function scrollToPageTop() {
    var top = $("topBox").getBoundingClientRect().bottom + window.scrollY;
    if (window.scrollY > top) window.scrollTo(0, top);
  }

  // ย้ายโฟกัสไปที่หน้าใหม่ คนที่ใช้คีย์บอร์ดหรือโปรแกรมอ่านจอจะได้เริ่มจากต้นหน้า
  function focusPage() {
    var page = currentPage(), region = page && $("page-" + page);
    if (!region) return;
    region.setAttribute("tabindex", "-1");
    try { region.focus({ preventScroll: true }); } catch (e) {}
  }

  window.addEventListener("hashchange", function () { renderNav(); scrollToPageTop(); focusPage(); });

  // ที่ไฟล์อื่นเรียกใช้
  L.renderNav = renderNav; L.go = go; L.currentPage = currentPage; L.settlePage = settlePage; L.canSeeHost = canSeeHost;
})(window.Letter);
