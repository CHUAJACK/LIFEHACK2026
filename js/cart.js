/* The bag. Lives in localStorage - the database is the read-only catalogue. */
(function (LIFEO) {
  "use strict";

  var KEY = "lifeo.bag.v1";
  var listeners = [];

  function read() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(raw) ? raw.filter(function (line) {
        return line && typeof line.id === "string" && line.qty > 0;
      }) : [];
    } catch (err) {
      return [];
    }
  }

  function write(lines) {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (err) { /* private window */ }
    listeners.forEach(function (fn) { fn(lines); });
    return lines;
  }

  function count() {
    return read().reduce(function (n, line) { return n + line.qty; }, 0);
  }

  function add(watch, strapName) {
    var lines = read();
    var strap = strapName || (LIFEO.defaultStrap(watch) || {}).name || "";
    var key = watch.id + "|" + strap;
    var existing = lines.filter(function (l) { return l.key === key; })[0];
    if (existing) existing.qty += 1;
    else lines.push({
      key: key, id: watch.id, name: watch.name, ref: watch.ref,
      price_cents: watch.price_cents, strap: strap, qty: 1
    });
    return write(lines);
  }

  function setQty(key, qty) {
    var lines = read().map(function (line) {
      return line.key === key ? Object.assign({}, line, { qty: Math.max(0, qty) }) : line;
    }).filter(function (line) { return line.qty > 0; });
    return write(lines);
  }

  function remove(key) { return setQty(key, 0); }
  function clear() { return write([]); }

  function totals() {
    var lines = read();
    var subtotal = lines.reduce(function (n, l) { return n + l.price_cents * l.qty; }, 0);
    /* Insured overnight shipping is free over $2,000; duties are not estimated here. */
    var shipping = subtotal === 0 || subtotal >= 200000 ? 0 : 3500;
    return { lines: lines, subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
  }

  LIFEO.bag = {
    read: read, add: add, setQty: setQty, remove: remove, clear: clear,
    count: count, totals: totals,
    onChange: function (fn) { listeners.push(fn); return fn; }
  };

  /* A bag changed in another tab is still the same bag. */
  window.addEventListener("storage", function (event) {
    if (event.key === KEY) listeners.forEach(function (fn) { fn(read()); });
  });
})(window.LIFEO = window.LIFEO || {});
