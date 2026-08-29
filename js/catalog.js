/* collections.html - filter, sort, search and pick watches to compare.
   Every control here becomes a query parameter on /api/watches, so the filtering
   is done by SQL rather than by hiding cards in the browser. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;
  var results = document.querySelector("[data-results]");
  var countNode = document.querySelector("[data-count]");
  var resetBtn = document.querySelector("[data-reset]");
  var tray = document.querySelector("[data-tray]");
  var priceInput = document.querySelector("[data-price]");
  var priceLabel = document.querySelector("[data-price-label]");
  var picked = [];
  var bounds = { min: 0, max: 500000 };
  var pending = null;

  function state() {
    return {
      collection: Array.prototype.slice.call(document.querySelectorAll('[data-collection][aria-pressed="true"]'))
        .map(function (b) { return b.getAttribute("data-collection"); }),
      movement: Array.prototype.slice.call(document.querySelectorAll('[data-movement][aria-pressed="true"]'))
        .map(function (b) { return b.getAttribute("data-movement"); }),
      size: document.querySelector("[data-size]").value,
      price: parseInt(priceInput.value, 10),
      q: document.querySelector("[data-q]").value.trim(),
      sort: document.querySelector("[data-sort]").value
    };
  }

  function priceCap(pct) {
    return Math.round(bounds.min + (bounds.max - bounds.min) * (pct / 100));
  }

  function toQuery(s) {
    var q = { sort: s.sort, q: s.q };
    if (s.collection.length) q.collection = s.collection;
    if (s.movement.length) q.movement = s.movement;
    if (s.size) {
      var parts = s.size.split("-");
      q.min_dia = parts[0]; q.max_dia = parts[1];
    }
    if (s.price < 100) q.max_price = priceCap(s.price);
    return q;
  }

  function isDefault(s) {
    return !s.collection.length && !s.movement.length && !s.size && s.price === 100 &&
      !s.q && s.sort === "featured";
  }

  function writeUrl(s) {
    var params = new URLSearchParams();
    s.collection.forEach(function (c) { params.append("collection", c); });
    s.movement.forEach(function (m) { params.append("movement", m); });
    if (s.size) params.set("size", s.size);
    if (s.price < 100) params.set("price", s.price);
    if (s.q) params.set("q", s.q);
    if (s.sort !== "featured") params.set("sort", s.sort);
    var qs = params.toString();
    history.replaceState(null, "", qs ? "?" + qs : location.pathname);
  }

  function readUrl() {
    var params = new URLSearchParams(location.search);
    params.getAll("collection").forEach(function (slug) {
      var chip = document.querySelector('[data-collection="' + CSS.escape(slug) + '"]');
      if (chip) chip.setAttribute("aria-pressed", "true");
    });
    params.getAll("movement").forEach(function (m) {
      var chip = document.querySelector('[data-movement="' + CSS.escape(m) + '"]');
      if (chip) chip.setAttribute("aria-pressed", "true");
    });
    if (params.get("size")) document.querySelector("[data-size]").value = params.get("size");
    if (params.get("price")) priceInput.value = params.get("price");
    if (params.get("q")) document.querySelector("[data-q]").value = params.get("q");
    if (params.get("sort")) document.querySelector("[data-sort]").value = params.get("sort");
  }

  function paintPriceLabel(s) {
    priceLabel.textContent = s.price >= 100 ? "any price" : LIFEO.money(priceCap(s.price));
  }

  function paintTray() {
    tray.setAttribute("data-show", picked.length ? "true" : "false");
    document.querySelector("[data-tray-count]").textContent =
      picked.length + (picked.length === 1 ? " picked — pick up to three" : " picked");
    document.querySelector("[data-tray-go]").href = "compare.html?ids=" + picked.join(",");
    document.querySelector("[data-tray-go]").toggleAttribute("hidden", picked.length < 2);
  }

  function render(data) {
    LIFEO.clock.clear(results);
    results.textContent = "";
    if (!data.watches.length) {
      results.appendChild(h("div", { class: "state", style: "grid-column:1/-1" }, [
        h("h3", { text: "Nothing in the catalogue matches that" }),
        h("p", { text: "The narrowest filter is usually the price cap or the case size. Widen one of them, or clear everything and start again." }),
        h("button", { class: "btn", type: "button", "data-reset-inline": "1", text: "Clear every filter" })
      ]));
    } else {
      data.watches.forEach(function (w) {
        results.appendChild(LIFEO.watchCard(w, {
          size: 158, compare: true, comparePicked: picked.indexOf(w.id) !== -1
        }));
      });
    }
    countNode.textContent = data.count + (data.count === 1 ? " reference" : " references") +
      (data.query ? ' matching "' + data.query + '"' : "");
  }

  function load() {
    var s = state();
    paintPriceLabel(s);
    writeUrl(s);
    resetBtn.toggleAttribute("hidden", isDefault(s));
    clearTimeout(pending);
    pending = setTimeout(function () {
      LIFEO.api.watches(toQuery(s)).then(render).catch(function (err) {
        LIFEO.clock.clear(results);
        results.textContent = "";
        var node = LIFEO.errorState(err.message);
        node.style.gridColumn = "1/-1";
        results.appendChild(node);
        countNode.textContent = "";
      });
    }, 120);
  }

  function reset() {
    document.querySelectorAll('[aria-pressed="true"]').forEach(function (chip) {
      if (chip.hasAttribute("data-collection") || chip.hasAttribute("data-movement")) {
        chip.setAttribute("aria-pressed", "false");
      }
    });
    document.querySelector("[data-size]").value = "";
    priceInput.value = 100;
    document.querySelector("[data-q]").value = "";
    document.querySelector("[data-sort]").value = "featured";
    load();
  }

  document.addEventListener("DOMContentLoaded", function () {
    LIFEO.api.facets().then(function (f) {
      bounds = f.price;
      var chips = document.querySelector("[data-collection-chips]");
      f.collections.forEach(function (c) {
        chips.appendChild(h("button", {
          class: "chip", type: "button", "data-collection": c.slug,
          "aria-pressed": "false", text: c.name
        }));
      });
      readUrl();
      load();
    }).catch(function (err) {
      var node = LIFEO.errorState(err.message);
      node.style.gridColumn = "1/-1";
      results.appendChild(node);
      document.querySelector("[data-filters]").hidden = true;
      countNode.textContent = "";
    });

    document.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-collection], [data-movement]");
      if (chip && chip.classList.contains("chip")) {
        chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") === "true" ? "false" : "true");
        load();
        return;
      }
      if (e.target.closest("[data-reset], [data-reset-inline]")) { reset(); return; }
      if (e.target.closest("[data-tray-clear]")) {
        picked = [];
        document.querySelectorAll("[data-compare]").forEach(function (b) { b.checked = false; });
        paintTray();
      }
    });

    document.addEventListener("change", function (e) {
      var box = e.target.closest("[data-compare]");
      if (box) {
        var id = box.getAttribute("data-compare");
        if (box.checked) {
          if (picked.length >= 3) {
            box.checked = false;
            LIFEO.toast("Three at a time — unpick one first");
            return;
          }
          picked.push(id);
        } else {
          picked = picked.filter(function (p) { return p !== id; });
        }
        paintTray();
        return;
      }
      if (e.target.matches("[data-size], [data-sort], [data-price]")) load();
    });

    document.addEventListener("input", function (e) {
      if (e.target.matches("[data-q], [data-price]")) load();
    });
    document.querySelector("[data-filters]").addEventListener("submit", function (e) {
      e.preventDefault();
    });
  });
})(window.LIFEO = window.LIFEO || {});
