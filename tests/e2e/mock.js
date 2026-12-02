// in-memory stand-in for the artifact db and user capabilities
(function () {
  var Q = new URLSearchParams(location.search);
  // fixed clock so the tests give the same result on any date; ?now=<ISO date> overrides it
  var base = Date.parse(Q.get("now") || "2026-12-10T12:00:00+07:00"), realNow = Date.now.bind(Date), t0 = realNow();
  Date.now = function () { return base + (realNow() - t0); };
  var slow = Q.get("slow") || ""; // name of a collection whose updates arrive late, to test load order
  var drop = Q.get("drop") || ""; // name of a collection whose updates never arrive
  function later(c, fn) { if (c === drop) return; setTimeout(fn, c === slow ? 400 : 0); }
  var store = window.__store = {}, subs = [], seq = 0;
  // ?keep=1 (used by the local preview) keeps the data across reloads in this browser tab
  var KEEP = Q.get("keep") === "1", restored = false;
  function persist() { if (KEEP) try { sessionStorage.setItem("ltf-preview", JSON.stringify(store)); } catch (e) {} }
  var ME = Q.get("me") || "u_a";
  // the real database delivers frozen data; freezing here catches code that mutates it
  function deepFreeze(o) { if (o && typeof o === "object") { Object.keys(o).forEach(function (k) { deepFreeze(o[k]); }); Object.freeze(o); } return o; }
  function parent(p) { return p.split("/").slice(0, -1).join("/"); }
  function snapDoc(p) { var d = store[p]; return { id: p.split("/").pop(), exists: d !== undefined, data: function () { return d === undefined ? undefined : deepFreeze(JSON.parse(JSON.stringify(d))); } }; }
  function colSnap(c) { var docs = Object.keys(store).filter(function (p) { return parent(p) === c; }).sort().map(snapDoc); return { docs: docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }; }
  function fire(c) { subs.forEach(function (s) { if (s.c === c) later(c, function () { s.fn(colSnap(c)); }); }); }
  function doc(p) {
    return {
      id: p.split("/").pop(), path: p,
      get: function () { return Promise.resolve(snapDoc(p)); },
      set: function (d) { store[p] = JSON.parse(JSON.stringify(d)); persist(); fire(parent(p)); return Promise.resolve(); },
      update: function (d) { if (store[p] === undefined) return Promise.reject({ code: "invalid_argument" }); Object.assign(store[p], JSON.parse(JSON.stringify(d))); persist(); fire(parent(p)); return Promise.resolve(); },
      delete: function () { delete store[p]; persist(); fire(parent(p)); return Promise.resolve(); }
    };
  }
  function col(c) {
    var q = {
      path: c, limit: function () { return q; },
      doc: function (id) { return doc(c + "/" + (id || "r" + (++seq) + "x")); },
      onSnapshot: function (fn) { subs.push({ c: c, fn: fn }); later(c, function () { fn(colSnap(c)); }); return function () {}; }
    };
    return q;
  }
  var db = { doc: doc, collection: col };
  var people = { u_a: "Anong", u_b: "Boon", u_c: "Chai" };
  var user = {
    id: function () { return Promise.resolve(Q.get("signedout") === "1" ? null : ME); }, // ?signedout=1 plays a visitor with no account
    canEdit: function () { return Promise.resolve(ME === "u_a"); },
    profiles: function (ids) { var o = {}; ids.forEach(function (i) { o[i] = { id: i, name: people[i] || "" }; }); return Promise.resolve(o); },
    search: function (q) { return Promise.resolve(Object.keys(people).filter(function (i) { return people[i].toLowerCase().indexOf(q.toLowerCase()) >= 0; }).map(function (i) { return { id: i, name: people[i] }; })); }
  };
  // ?stall=1 plays a connection that never answers, to test the loading state
  window.claude = { use: function (n) { return Q.get("stall") === "1" ? new Promise(function () {}) : Promise.resolve(n === "db" ? db : n === "user" ? user : null); } };
  if (KEEP) try { var saved = JSON.parse(sessionStorage.getItem("ltf-preview") || "null"); if (saved) { Object.assign(store, saved); restored = true; } } catch (e) {}
  if (restored) return;
  // other players already in the game
  store["tree/t1"] = { mood: "tired" }; store["tree/t2"] = { mood: "down" }; store["tree/t3"] = { mood: "proud" }; store["tree/t4"] = { mood: "worried" };
  store["care/u_b"] = { water: 9, day: "2026-12-01", decos: [{ e: 0, x: 50, y: 50 }] };
  store["letters/u_b"] = { answers: { q1: "Boon proud <b>x</b>" }, sealedAt: 1 };
})();
