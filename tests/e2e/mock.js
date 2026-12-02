// in-memory stand-in for the artifact db and user capabilities
(function () {
  var store = window.__store = {}, subs = [], seq = 0;
  var ME = new URLSearchParams(location.search).get("me") || "u_a";
  // the real database delivers frozen data; freezing here catches code that mutates it
  function deepFreeze(o) { if (o && typeof o === "object") { Object.keys(o).forEach(function (k) { deepFreeze(o[k]); }); Object.freeze(o); } return o; }
  function parent(p) { return p.split("/").slice(0, -1).join("/"); }
  function snapDoc(p) { var d = store[p]; return { id: p.split("/").pop(), exists: d !== undefined, data: function () { return d === undefined ? undefined : deepFreeze(JSON.parse(JSON.stringify(d))); } }; }
  function colSnap(c) { var docs = Object.keys(store).filter(function (p) { return parent(p) === c; }).sort().map(snapDoc); return { docs: docs, size: docs.length, empty: !docs.length }; }
  function fire(c) { subs.forEach(function (s) { if (s.c === c) setTimeout(function () { s.fn(colSnap(c)); }, 0); }); }
  function doc(p) {
    return {
      id: p.split("/").pop(), path: p,
      get: function () { return Promise.resolve(snapDoc(p)); },
      set: function (d) { store[p] = JSON.parse(JSON.stringify(d)); fire(parent(p)); return Promise.resolve(); },
      update: function (d) { if (store[p] === undefined) return Promise.reject({ code: "invalid_argument" }); Object.assign(store[p], JSON.parse(JSON.stringify(d))); fire(parent(p)); return Promise.resolve(); },
      delete: function () { delete store[p]; fire(parent(p)); return Promise.resolve(); }
    };
  }
  function col(c) {
    var q = {
      path: c, limit: function () { return q; },
      doc: function (id) { return doc(c + "/" + (id || "r" + (++seq) + "x")); },
      onSnapshot: function (fn) { subs.push({ c: c, fn: fn }); setTimeout(function () { fn(colSnap(c)); }, 0); return function () {}; }
    };
    return q;
  }
  var db = { doc: doc, collection: col };
  var people = { u_a: "Anong", u_b: "Boon", u_c: "Chai" };
  var user = {
    id: function () { return Promise.resolve(ME); },
    canEdit: function () { return Promise.resolve(ME === "u_a"); },
    profiles: function (ids) { var o = {}; ids.forEach(function (i) { o[i] = { id: i, name: people[i] || "" }; }); return Promise.resolve(o); },
    search: function (q) { return Promise.resolve(Object.keys(people).filter(function (i) { return people[i].toLowerCase().indexOf(q.toLowerCase()) >= 0; }).map(function (i) { return { id: i, name: people[i] }; })); }
  };
  window.claude = { use: function (n) { return Promise.resolve(n === "db" ? db : n === "user" ? user : null); } };
  // other players already in the game
  store["tree/t1"] = { mood: "tired" }; store["tree/t2"] = { mood: "down" }; store["tree/t3"] = { mood: "proud" }; store["tree/t4"] = { mood: "worried" };
  store["care/u_b"] = { water: 9, day: "2026-12-01", decos: [{ e: 0, x: 50, y: 50 }] };
  store["letters/u_b"] = { answers: { q1: "Boon proud <b>x</b>" }, sealedAt: 1 };
})();
