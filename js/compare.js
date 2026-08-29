/* compare.html?ids=a,b,c - the spec matrix, plus the dials at true relative size. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;
  var slot = document.querySelector("[data-compare]");

  function ids() {
    return (new URLSearchParams(location.search).get("ids") || "")
      .split(",").filter(Boolean).slice(0, 3);
  }

  function setIds(list) {
    history.replaceState(null, "", list.length ? "?ids=" + list.join(",") : location.pathname);
    load();
  }

  /* Rows where one value is objectively the largest or smallest get marked, so the
     matrix says something rather than just listing numbers. */
  var ROWS = [
    { label: "Collection", get: function (w) { return w.collection.name; } },
    { label: "Price", get: function (w) { return LIFEO.money(w.price_cents); },
      rank: function (w) { return w.price_cents; }, best: "low" },
    { label: "Calibre", get: function (w) { return w.specs.caliber; } },
    { label: "Movement", get: function (w) { return w.specs.movement; } },
    { label: "Beat rate", get: function (w) { return w.specs.beat_rate || "Quartz, no beat"; } },
    { label: "Power reserve", get: function (w) {
        return w.specs.power_reserve_hours ? w.specs.power_reserve_hours + " hours" : "Battery, 4 years"; },
      rank: function (w) { return w.specs.power_reserve_hours || 0; }, best: "high" },
    { label: "Jewels", get: function (w) { return w.specs.jewels === null ? "—" : String(w.specs.jewels); } },
    { label: "Case", get: function (w) { return w.specs.case_material; } },
    { label: "Diameter", get: function (w) { return LIFEO.mm(w.specs.case_diameter_mm); },
      rank: function (w) { return w.specs.case_diameter_mm; }, best: "low" },
    { label: "Thickness", get: function (w) { return LIFEO.mm(w.specs.case_thickness_mm); },
      rank: function (w) { return w.specs.case_thickness_mm; }, best: "low" },
    { label: "Lug to lug", get: function (w) { return LIFEO.mm(w.specs.lug_to_lug_mm); },
      rank: function (w) { return w.specs.lug_to_lug_mm; }, best: "low" },
    { label: "Lug width", get: function (w) { return LIFEO.mm(w.specs.lug_width_mm); } },
    { label: "Crystal", get: function (w) { return w.specs.crystal; } },
    { label: "Water resistance", get: function (w) { return w.specs.water_resistance_m + " m"; },
      rank: function (w) { return w.specs.water_resistance_m; }, best: "high" },
    { label: "Straps offered", get: function (w) { return String(w.straps.length); } },
    { label: "Lume", get: function (w) {
        return w.dial.full_lume ? "Full dial plate" : (w.dial.lume_hex ? "Hands and markers" : "None"); } }
  ];

  function matrix(watches) {
    var table = h("table", { class: "compare-table" });
    var head = h("thead", {});
    var headRow = h("tr", {}, [h("td", {})]);

    watches.forEach(function (w) {
      var strap = LIFEO.defaultStrap(w);
      var svg = LIFEO.renderWatch(w.dial, {
        size: 132, strap: false, strapHex: strap && strap.color_hex,
        label: w.name + ", " + w.ref
      });
      var drop = h("button", { class: "link-btn", type: "button", "data-drop": w.id, text: "Remove" });
      headRow.appendChild(h("td", {}, [
        h("div", { class: "compare-dial" }, [
          svg,
          h("a", { class: "lockup", href: "watch.html?id=" + w.id }, [
            h("span", { class: "lockup-name", style: "font-size:var(--t-1)", text: w.name }),
            h("span", { class: "lockup-ref", text: w.ref })
          ]),
          drop
        ])
      ]));
      LIFEO.clock.register(svg, { label: w.name + ", " + w.ref });
    });
    head.appendChild(headRow);
    table.appendChild(head);

    var body = h("tbody", {});
    ROWS.forEach(function (row) {
      var tr = h("tr", {}, [h("th", { scope: "row", text: row.label })]);
      var marked = null;
      if (row.rank && watches.length > 1) {
        var values = watches.map(row.rank);
        var target = row.best === "high" ? Math.max.apply(null, values) : Math.min.apply(null, values);
        if (values.filter(function (v) { return v === target; }).length === 1) marked = target;
      }
      watches.forEach(function (w) {
        var cell = h("td", { text: row.get(w) });
        if (marked !== null && row.rank(w) === marked) cell.setAttribute("data-best", "true");
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
    table.appendChild(body);
    return h("div", { class: "compare-scroll" }, [table]);
  }

  /* Dials scaled against each other by real case diameter, not by layout convenience. */
  function trueScale(watches) {
    var largest = Math.max.apply(null, watches.map(function (w) { return w.specs.case_diameter_mm; }));
    var row = h("div", { class: "true-scale-row" });
    watches.forEach(function (w) {
      var size = 190 * (w.specs.case_diameter_mm / largest);
      var svg = LIFEO.renderWatch(w.dial, {
        size: size, strap: false,
        strapHex: (LIFEO.defaultStrap(w) || {}).color_hex,
        label: w.name + " at true relative size"
      });
      row.appendChild(h("div", { class: "wall-cell" }, [
        svg,
        h("span", { class: "wall-beat", text: LIFEO.mm(w.specs.case_diameter_mm) })
      ]));
      LIFEO.clock.register(svg, { label: w.name + " at true relative size" });
    });
    return h("div", { class: "section", style: "border-top:1px solid var(--rule)" }, [
      h("div", { class: "section-head" }, [
        h("div", {}, [
          h("p", { class: "eyebrow", text: "Scaled to each other by case diameter" }),
          h("h2", { text: "At true relative size" })
        ])
      ]),
      h("div", { class: "true-scale" }, [row])
    ]);
  }

  function picker(all, chosen) {
    var box = document.querySelector("[data-picker]");
    box.textContent = "";
    var chips = h("div", { class: "chips" });
    all.forEach(function (w) {
      var on = chosen.indexOf(w.id) !== -1;
      var chip = h("button", {
        class: "chip", type: "button", "data-pick": w.id,
        "aria-pressed": String(on), text: w.name
      });
      chips.appendChild(chip);
    });
    box.appendChild(h("div", { class: "filters" }, [
      h("div", { class: "field", style: "flex:1" }, [
        h("span", { class: "eyebrow", text: chosen.length + " of 3 picked — click to add or drop" }),
        chips
      ])
    ]));
  }

  function load() {
    var chosen = ids();
    LIFEO.clock.clear(slot);
    slot.textContent = "";

    LIFEO.api.watches({ sort: "featured" }).then(function (all) {
      picker(all.watches, chosen);
      if (!chosen.length) {
        slot.appendChild(LIFEO.emptyState(
          "Pick two or three references",
          "Use the list above, or tick Compare on any card in the catalogue and the picks follow you here.",
          h("a", { class: "btn", href: "collections.html", text: "Go to the catalogue" })));
        return;
      }
      return LIFEO.api.compare(chosen).then(function (data) {
        if (!data.watches.length) {
          slot.appendChild(LIFEO.emptyState(
            "None of those references exist",
            "The ids in the address bar do not match anything in the catalogue. Pick from the list above.",
            h("a", { class: "btn", href: "collections.html", text: "Go to the catalogue" })));
          return;
        }
        slot.appendChild(matrix(data.watches));
        if (data.watches.length > 1) slot.appendChild(trueScale(data.watches));
        if (data.missing.length) {
          slot.appendChild(h("p", { class: "card-blurb", style: "margin-top:16px",
            text: "Skipped, because the catalogue has no such reference: " + data.missing.join(", ") }));
        }
      });
    }).catch(function (err) {
      slot.textContent = "";
      slot.appendChild(LIFEO.errorState(err.message));
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    load();
    document.addEventListener("click", function (e) {
      var pick = e.target.closest("[data-pick]");
      if (pick) {
        var id = pick.getAttribute("data-pick");
        var list = ids();
        if (list.indexOf(id) !== -1) list = list.filter(function (x) { return x !== id; });
        else if (list.length >= 3) { LIFEO.toast("Three at a time — drop one first"); return; }
        else list.push(id);
        setIds(list);
        return;
      }
      var drop = e.target.closest("[data-drop]");
      if (drop) {
        setIds(ids().filter(function (x) { return x !== drop.getAttribute("data-drop"); }));
      }
    });
  });
})(window.LIFEO = window.LIFEO || {});
