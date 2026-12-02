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

  // หน้าที่เปิดเมื่อยังไม่ได้เลือกเอง: คนที่ยังไม่ได้เขียนและทุกคนในวันเปิดเริ่มที่หน้าจดหมาย นอกนั้นเริ่มที่ต้นไม้
  function defaultPage() {
    if (!S.ready) return "tree";
    if (isOpenDay()) return "letter";
    return S.mine ? "tree" : "letter";
  }

  function canSeeHost() { return !!(S.canEdit && S.db && S.ready); }

  function currentPage() {
    var page = pageFromHash() || defaultPage();
    if (page === "host" && !canSeeHost()) page = defaultPage();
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

  window.addEventListener("hashchange", function () {
    renderNav();
    // ถ้าเลื่อนลงมาไกลแล้วกดเปลี่ยนหน้า ให้กลับขึ้นไปเริ่มที่ต้นหน้าใหม่ และย้ายโฟกัสไปที่หน้านั้นสำหรับคนใช้คีย์บอร์ด
    var tabs = $("tabs"), top = tabs.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo(0, top);
    var region = $("page-" + currentPage());
    region.setAttribute("tabindex", "-1");
    try { region.focus({ preventScroll: true }); } catch (e) {}
  });

  // ที่ไฟล์อื่นเรียกใช้
  L.renderNav = renderNav; L.go = go; L.currentPage = currentPage;
})(window.Letter);
