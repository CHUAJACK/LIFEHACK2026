/* watch.html?id=<id> - the reference, its measurements, and the dial playground:
   drag the crown to set the time, swap the strap, run the chronograph, and check
   the case against a wrist. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;
  var id = new URLSearchParams(location.search).get("id");
  var current = null, svg = null, strap = null;

  /* ── the wrist check ─────────────────────────────────────────────────────
     The usual rule: keep lug-to-lug inside the flat of the wrist. The flat is
     approximated from circumference as C / pi. */

  function wristCheck(watch, circumferenceCm) {
    var flat = (circumferenceCm * 10) / Math.PI;          /* mm across the flat */
    var l2l = watch.specs.lug_to_lug_mm;
    var over = l2l - flat;
    var scale = 1.35;                                      /* px per mm */
    var W = 300, H = 110, midY = H / 2;

    var ns = "http://www.w3.org/2000/svg";
    var node = document.createElementNS(ns, "svg");
    node.setAttribute("viewBox", "0 0 " + W + " " + H);
    node.setAttribute("class", "wrist-canvas");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", l2l + " mm lug to lug against a " + circumferenceCm +
      " cm wrist, " + (over > 0 ? over.toFixed(1) + " mm of overhang" : "fitting inside the flat"));

    function make(tag, attrs) {
      var e = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return e;
    }
    /* the forearm, tapering toward the hand on the right */
    var fw = flat * scale;
    node.appendChild(make("path", {
      d: "M0," + (midY - fw / 2 - 6) + " L" + (W * 0.62) + "," + (midY - fw / 2) +
         " L" + W + "," + (midY - fw / 2 + 7) + " L" + W + "," + (midY + fw / 2 - 7) +
         " L" + (W * 0.62) + "," + (midY + fw / 2) + " L0," + (midY + fw / 2 + 6) + " Z",
      fill: "var(--rule-soft)", stroke: "var(--rule)", "stroke-width": 1
    }));
    /* the watch, drawn to the same scale: case diameter and the lug span */
    var cx = W * 0.44, r = (watch.specs.case_diameter_mm / 2) * scale;
    node.appendChild(make("rect", {
      x: cx - (l2l / 2) * scale, y: midY - (watch.specs.lug_width_mm / 2) * scale,
      width: l2l * scale, height: watch.specs.lug_width_mm * scale, rx: 3,
      fill: over > 0 ? "var(--ruby)" : "var(--blued)", opacity: 0.28
    }));
    node.appendChild(make("circle", {
      cx: cx, cy: midY, r: r, fill: "var(--dial)",
      stroke: over > 0 ? "var(--ruby)" : "var(--blued)", "stroke-width": 1.6
    }));
    node.appendChild(make("line", {
      x1: cx - fw / 2, y1: midY + fw / 2 + 9, x2: cx + fw / 2, y2: midY + fw / 2 + 9,
      stroke: "var(--graphite-3)", "stroke-width": 1
    }));
    return {
      node: node,
      verdict: over > 0
        ? l2l + " mm lug to lug overhangs a " + circumferenceCm + " cm wrist by " +
          over.toFixed(1) + " mm."
        : l2l + " mm lug to lug sits inside a " + circumferenceCm + " cm wrist with " +
          Math.abs(over).toFixed(1) + " mm to spare."
    };
  }

  /* ── the crown ───────────────────────────────────────────────────────────
     Drag anywhere on the dial and the hands follow, six degrees to the minute. */

  var readoutNode = null;

  function showReadout() {
    if (!readoutNode) return;
    var t = LIFEO.clock.pinnedTime(svg);
    readoutNode.node.textContent = t
      ? "Set to " + ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2)
      : "Showing your local time";
    readoutNode.reset.hidden = !t;
  }

  /* Drag anywhere on the dial and the hands follow, six degrees to the minute. */
  function wireCrown() {
    var dragging = false, last = 0, pinned = null;

    function angleAt(event) {
      var r = svg.getBoundingClientRect();
      return Math.atan2(event.clientX - (r.left + r.width / 2),
                        -(event.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    }

    svg.addEventListener("pointerdown", function (e) {
      dragging = true;
      svg.setPointerCapture(e.pointerId);
      last = angleAt(e);
      pinned = LIFEO.clock.pinnedTime(svg) || new Date();
      svg.style.cursor = "grabbing";
      e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var a = angleAt(e), delta = a - last;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      last = a;
      pinned = new Date(pinned.getTime() + (delta / 6) * 60000);
      LIFEO.clock.pin(svg, pinned);
      showReadout();
    });
    ["pointerup", "pointercancel"].forEach(function (type) {
      svg.addEventListener(type, function () { dragging = false; svg.style.cursor = "grab"; });
    });
    svg.style.cursor = "grab";

    /* the same control from the keyboard: arrows move the hands a minute at a time */
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("keydown", function (e) {
      var step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      var from = LIFEO.clock.pinnedTime(svg) || new Date();
      LIFEO.clock.pin(svg, new Date(from.getTime() + step * (e.shiftKey ? 60 : 1) * 60000));
      showReadout();
    });
  }

  /* ── the stage ───────────────────────────────────────────────────────── */

  function buildStage(watch) {
    strap = LIFEO.defaultStrap(watch);
    var stage = h("div", { class: "stage" });

    svg = LIFEO.renderWatch(watch.dial, {
      size: 360, strapHex: strap && strap.color_hex, label: watch.name + ", " + watch.ref
    });
    stage.appendChild(svg);
    stage.appendChild(h("p", { class: "stage-hint", text:
      "Drag the dial to set the time · arrow keys move it a minute at a time" }));

    var readout = h("span", { class: "mono", text: "" });
    var resetBtn = h("button", { class: "link-btn", type: "button", text: "Reset to now", hidden: "" });
    readoutNode = { node: readout, reset: resetBtn };
    resetBtn.addEventListener("click", function () {
      LIFEO.clock.pin(svg, null);
      showReadout();
      LIFEO.toast("Back to your local time");
    });

    var play = h("div", { class: "playground" });

    play.appendChild(h("div", { class: "play-row" }, [
      h("span", { class: "eyebrow" }, [h("span", { text: "Time" }), readout]),
      h("div", { class: "btn-row" }, [
        resetBtn,
        h("button", { class: "link-btn", type: "button", "data-lume-toggle": "1",
          "aria-pressed": String(LIFEO.lume.on()), text: "Lume view" })
      ])
    ]));

    /* the chronograph is only a stopwatch once you start it */
    if (watch.dial.subdials && watch.dial.subdials.length) {
      var elapsed = h("span", { class: "mono", text: "0:00.0" });
      var startStop = h("button", { class: "btn", type: "button", "data-variant": "ghost", text: "Start" });
      var reset = h("button", { class: "link-btn", type: "button", text: "Reset" });
      var running = false, raf = null;
      function paint() {
        var ms = LIFEO.clock.chronoElapsed(svg);
        var s = Math.floor(ms / 1000);
        elapsed.textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2) + "." +
          Math.floor((ms % 1000) / 100);
        if (running) raf = requestAnimationFrame(paint);
      }
      startStop.addEventListener("click", function () {
        running = !running;
        LIFEO.clock.chrono(svg, running ? "start" : "stop");
        startStop.textContent = running ? "Stop" : "Start";
        if (running) paint(); else { cancelAnimationFrame(raf); paint(); }
      });
      reset.addEventListener("click", function () {
        running = false;
        LIFEO.clock.chrono(svg, "reset");
        startStop.textContent = "Start";
        cancelAnimationFrame(raf);
        paint();
      });
      play.appendChild(h("div", { class: "play-row" }, [
        h("span", { class: "eyebrow" }, [h("span", { text: "Chronograph" }), elapsed]),
        h("div", { class: "btn-row" }, [startStop, reset])
      ]));
      paint();
    }

    /* straps */
    var swatches = h("div", { class: "strap-swatches" });
    watch.straps.forEach(function (option) {
      var btn = h("button", {
        class: "swatch", type: "button", title: option.name + " — " + option.material,
        "aria-label": option.name, "aria-pressed": String(option === strap),
        style: "background:" + option.color_hex
      });
      btn.addEventListener("click", function () { setStrap(watch, option); });
      swatches.appendChild(btn);
    });
    var strapName = h("span", { class: "mono", "data-strap-name": "1", text: strap ? strap.name : "" });
    play.appendChild(h("div", { class: "play-row" }, [
      h("span", { class: "eyebrow" }, [h("span", { text: "Strap" }), strapName]),
      swatches
    ]));

    /* wrist */
    var slider = h("input", { type: "range", min: "14", max: "20", step: "0.5", value: "17",
      "aria-label": "Wrist circumference in centimetres" });
    var wristSlot = h("div", { class: "wrist" });
    var verdict = h("p", { class: "card-blurb", "data-verdict": "1" });
    function paintWrist() {
      var out = wristCheck(watch, parseFloat(slider.value));
      wristSlot.textContent = "";
      wristSlot.appendChild(out.node);
      verdict.textContent = out.verdict;
    }
    slider.addEventListener("input", paintWrist);
    paintWrist();
    play.appendChild(h("div", { class: "play-row" }, [
      h("span", { class: "eyebrow" }, [
        h("span", { text: "On the wrist" }),
        h("span", { class: "mono", "data-wrist-label": "1", text: "17 cm" })
      ]),
      wristSlot, slider, verdict
    ]));
    slider.addEventListener("input", function () {
      play.querySelector("[data-wrist-label]").textContent = slider.value + " cm";
    });

    stage.appendChild(play);
    LIFEO.clock.register(svg, { label: watch.name + ", " + watch.ref });
    wireCrown();
    showReadout();
    return stage;
  }

  function setStrap(watch, option) {
    strap = option;
    var pinnedNow = LIFEO.clock.pinnedTime(svg);
    var replacement = LIFEO.renderWatch(watch.dial, {
      size: 360, strapHex: option.color_hex, label: watch.name + ", " + watch.ref
    });
    LIFEO.clock.unregister(svg);
    svg.replaceWith(replacement);
    svg = replacement;
    LIFEO.clock.register(svg, { label: watch.name + ", " + watch.ref });
    if (pinnedNow) LIFEO.clock.pin(svg, pinnedNow);
    document.querySelectorAll(".swatch").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-label") === option.name));
    });
    document.querySelector("[data-strap-name]").textContent = option.name;
    wireCrown();
    showReadout();
  }

  /* ── the written side ────────────────────────────────────────────────── */

  function buildDetail(watch) {
    var detail = h("div", {});
    var flags = h("div", { class: "card-flags" });
    if (watch.limited_run) flags.appendChild(h("span", { class: "tag", text: "Limited run" }));
    if (watch.collection.movement_class === "quartz") {
      flags.appendChild(h("span", { class: "tag", "data-kind": "quartz", text: "Quartz — steps" }));
    }

    detail.appendChild(h("div", { class: "product-head" }, [
      h("p", { class: "eyebrow" }, [
        h("a", { href: "collection.html?c=" + watch.collection.slug, text: watch.collection.name }),
        h("span", { text: " — " + watch.collection.type })
      ]),
      h("h1", { text: watch.name }),
      h("span", { class: "lockup-ref", text: watch.ref }),
      flags.childElementCount ? flags : null,
      h("p", { class: "product-price", text: LIFEO.money(watch.price_cents) })
    ].filter(Boolean)));

    var body = h("div", { class: "product-body", style: "margin-top:24px" });
    watch.description.split("\n\n").forEach(function (para) {
      body.appendChild(h("p", { text: para }));
    });
    body.appendChild(h("div", { class: "dial-note" }, [
      h("strong", { text: "How this dial is drawn" }),
      h("span", { text: watch.dial_note })
    ]));
    detail.appendChild(body);

    var addBtn = h("button", { class: "btn", type: "button", text: "Add to bag" });
    addBtn.addEventListener("click", function () {
      LIFEO.bag.add(watch, strap ? strap.name : null);
      LIFEO.toast("Added to bag — " + watch.name);
    });
    detail.appendChild(h("div", { class: "buy" }, [
      h("div", { class: "buy-row" }, [
        addBtn,
        h("a", { class: "btn", "data-variant": "ghost", href: "cart.html", text: "Go to the bag" })
      ]),
      h("p", { class: "card-blurb", text:
        "Nothing here is really for sale — Lifeo is a fictional house. The bag, the quantities and " +
        "the checkout all work anyway, so you can see the whole flow." })
    ]));

    var headline = ["Calibre", "Movement", "Diameter", "Lug to lug", "Water resistance"];
    var table = h("table", { class: "specs" });
    var tbody = h("tbody", {});
    LIFEO.specRows(watch).forEach(function (row) {
      if (headline.indexOf(row[0]) === -1) return;
      tbody.appendChild(h("tr", {}, [h("th", { scope: "row", text: row[0] }), h("td", { text: row[1] })]));
    });
    table.appendChild(tbody);
    detail.appendChild(h("div", {}, [
      h("p", { class: "eyebrow", style: "margin-bottom:12px", text: "At a glance" }),
      table,
      h("p", { class: "card-blurb", style: "margin-top:12px" }, [
        h("a", { href: "#measurements", text: "Every published measurement is below." })
      ])
    ]));
    return detail;
  }

  function buildSpecsSection(watch) {
    var section = document.querySelector("[data-specs-section]");
    var slot = document.querySelector("[data-specs]");
    section.hidden = false;
    slot.textContent = "";
    var rows = LIFEO.specRows(watch);
    [rows.slice(0, 6), rows.slice(6)].forEach(function (half) {
      var table = h("table", { class: "specs" });
      var tbody = h("tbody", {});
      half.forEach(function (row) {
        tbody.appendChild(h("tr", {}, [h("th", { scope: "row", text: row[0] }), h("td", { text: row[1] })]));
      });
      table.appendChild(tbody);
      slot.appendChild(table);
    });
    document.querySelector("[data-compare-link]").href = "compare.html?ids=" + watch.id;
  }

  function buildRelated(watch, related) {
    if (!related.length) return;
    var section = document.querySelector("[data-related-section]");
    section.hidden = false;
    document.querySelector("[data-related-eyebrow]").textContent =
      "Also " + watch.collection.name + ", also " + watch.collection.type;
    var slot = document.querySelector("[data-related]");
    slot.textContent = "";
    related.forEach(function (w) { slot.appendChild(LIFEO.watchCard(w, { size: 150 })); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!id) { location.replace("collections.html"); return; }

    LIFEO.api.watch(id).then(function (data) {
      current = data.watch;
      document.title = "Lifeo " + current.name + " — " + current.ref;
      var product = document.querySelector("[data-product]");
      product.textContent = "";
      product.appendChild(buildStage(current));
      product.appendChild(buildDetail(current));

      var crumb = document.querySelector("[data-crumb]");
      crumb.textContent = "";
      crumb.appendChild(h("a", { href: "collections.html", text: "Catalogue" }));
      crumb.appendChild(h("span", { text: " / " }));
      crumb.appendChild(h("a", { href: "collection.html?c=" + current.collection.slug,
        text: current.collection.name }));
      crumb.appendChild(h("span", { text: " / " + current.ref }));

      buildSpecsSection(current);
      buildRelated(current, data.related);
      LIFEO.rebuildRail();
    }).catch(function (err) {
      var product = document.querySelector("[data-product]");
      product.textContent = "";
      product.style.display = "block";
      var missing = /No watch with reference/.test(err.message);
      product.appendChild(missing
        ? LIFEO.emptyState(
            "That reference is not in the catalogue",
            'Nothing is catalogued as "' + id + '". References look like LF-SD-4001, and every one ' +
            "of the twenty-four is listed in the catalogue.",
            h("a", { class: "btn", href: "collections.html", text: "Browse all references" }))
        : LIFEO.errorState(err.message));
    });
  });
})(window.LIFEO = window.LIFEO || {});
