/* cart.html - the bag, the totals, and a checkout that runs end to end.
   The bag lives in localStorage; the catalogue it draws from is the database. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;
  var root = document.querySelector("[data-bag]");
  var catalogue = {};

  function dialFor(line) {
    var watch = catalogue[line.id];
    if (!watch) return h("div", { style: "width:74px" });
    var strap = (watch.straps || []).filter(function (s) { return s.name === line.strap; })[0]
      || LIFEO.defaultStrap(watch);
    var svg = LIFEO.renderWatch(watch.dial, {
      size: 74, strap: false, strapHex: strap && strap.color_hex,
      label: watch.name + ", " + watch.ref
    });
    LIFEO.clock.register(svg, { label: watch.name + ", " + watch.ref });
    return svg;
  }

  function lineRow(line) {
    var minus = h("button", { type: "button", "aria-label": "One fewer " + line.name, text: "−" });
    var plus = h("button", { type: "button", "aria-label": "One more " + line.name, text: "+" });
    var drop = h("button", { class: "link-btn", type: "button", text: "Remove" });
    minus.addEventListener("click", function () { LIFEO.bag.setQty(line.key, line.qty - 1); paint(); });
    plus.addEventListener("click", function () { LIFEO.bag.setQty(line.key, line.qty + 1); paint(); });
    drop.addEventListener("click", function () {
      LIFEO.bag.remove(line.key);
      LIFEO.toast("Removed " + line.name);
      paint();
    });

    return h("div", { class: "bag-line" }, [
      dialFor(line),
      h("div", { class: "bag-meta" }, [
        h("a", { class: "lockup", href: "watch.html?id=" + line.id }, [
          h("span", { class: "lockup-name", style: "font-size:var(--t-1)", text: line.name }),
          h("span", { class: "lockup-ref", text: line.ref })
        ]),
        h("span", { class: "eyebrow", text: "On the " + line.strap }),
        h("div", { class: "bag-controls" }, [
          h("div", { class: "qty" }, [minus, h("span", { class: "tnum", text: String(line.qty) }), plus]),
          drop
        ])
      ]),
      h("span", { class: "price tnum", text: LIFEO.money(line.price_cents * line.qty) })
    ]);
  }

  function summary(totals) {
    var box = h("div", { class: "summary" }, [
      h("p", { class: "eyebrow", text: "Summary" }),
      h("div", { class: "summary-row" }, [
        h("span", { text: "Subtotal" }),
        h("span", { class: "tnum", text: LIFEO.money(totals.subtotal) })
      ]),
      h("div", { class: "summary-row" }, [
        h("span", { text: "Insured shipping" }),
        h("span", { class: "tnum", text: totals.shipping ? LIFEO.money(totals.shipping) : "Included" })
      ]),
      h("div", { class: "summary-row", "data-total": "1" }, [
        h("span", { text: "Total" }),
        h("span", { class: "tnum", text: LIFEO.money(totals.total) })
      ])
    ]);
    if (totals.shipping) {
      box.appendChild(h("p", { class: "card-blurb", text:
        "Shipping is included over " + LIFEO.money(200000) + ". You are " +
        LIFEO.money(200000 - totals.subtotal) + " short of that." }));
    }

    var form = h("form", { class: "checkout-form", novalidate: null });
    form.appendChild(h("label", {}, [
      h("span", { class: "eyebrow", text: "Name" }),
      h("input", { type: "text", name: "name", required: "", autocomplete: "name", placeholder: "Ada Lovelace" })
    ]));
    form.appendChild(h("label", {}, [
      h("span", { class: "eyebrow", text: "Email" }),
      h("input", { type: "email", name: "email", required: "", autocomplete: "email", placeholder: "you@example.com" })
    ]));
    form.appendChild(h("label", {}, [
      h("span", { class: "eyebrow", text: "Ship to" }),
      h("input", { type: "text", name: "address", required: "", autocomplete: "street-address", placeholder: "Street and number" })
    ]));
    form.appendChild(h("div", { class: "form-two" }, [
      h("label", {}, [
        h("span", { class: "eyebrow", text: "City" }),
        h("input", { type: "text", name: "city", required: "", autocomplete: "address-level2", placeholder: "City" })
      ]),
      h("label", {}, [
        h("span", { class: "eyebrow", text: "Postcode" }),
        h("input", { type: "text", name: "postcode", required: "", autocomplete: "postal-code", placeholder: "Postcode" })
      ])
    ]));
    form.appendChild(h("button", { class: "btn", type: "submit", text: "Place the order" }));
    form.appendChild(h("p", { class: "card-blurb", text:
      "No payment details are asked for and nothing is sent anywhere. Placing the order writes a " +
      "confirmation to this page and empties your bag." }));

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var name = form.elements.name.value.trim();
      var totalsNow = LIFEO.bag.totals();
      LIFEO.bag.clear();
      confirmation(name, totalsNow);
    });
    box.appendChild(form);
    return box;
  }

  function confirmation(name, totals) {
    LIFEO.clock.clear(root);
    root.style.display = "block";
    root.textContent = "";
    var ref = "LFO-" + String(Date.now()).slice(-6);
    var lines = h("table", { class: "specs" });
    var tbody = h("tbody", {});
    totals.lines.forEach(function (line) {
      tbody.appendChild(h("tr", {}, [
        h("th", { scope: "row", text: line.qty + " × " + line.name + " on the " + line.strap }),
        h("td", { text: LIFEO.money(line.price_cents * line.qty) })
      ]));
    });
    tbody.appendChild(h("tr", {}, [
      h("th", { scope: "row", text: "Paid" }), h("td", { text: LIFEO.money(totals.total) })
    ]));
    lines.appendChild(tbody);

    root.appendChild(h("div", { class: "state", style: "max-width:640px;margin-inline:auto" }, [
      h("p", { class: "eyebrow", text: "Order " + ref }),
      h("h3", { text: "Thank you, " + (name || "friend") + ". The order is placed." }),
      h("p", { text: "This is a fictional house, so nothing will arrive. Everything else about the " +
        "flow was real: the bag was stored in your browser, the totals were computed from it, and " +
        "it has now been emptied." }),
      lines,
      h("div", { class: "btn-row" }, [
        h("a", { class: "btn", href: "collections.html", text: "Back to the catalogue" }),
        h("a", { class: "btn", "data-variant": "ghost", href: "index.html", text: "Home" })
      ])
    ]));
  }

  function paint() {
    var totals = LIFEO.bag.totals();
    LIFEO.clock.clear(root);
    root.textContent = "";

    if (!totals.lines.length) {
      root.style.display = "block";
      root.appendChild(LIFEO.emptyState(
        "Your bag is empty",
        "Pick a reference and it will appear here with its strap, its quantity and a running total.",
        h("a", { class: "btn", href: "collections.html", text: "Browse the catalogue" })));
      return;
    }

    root.style.display = "";
    var list = h("div", {});
    list.appendChild(h("p", { class: "eyebrow", text: totals.lines.length +
      (totals.lines.length === 1 ? " line" : " lines") }));
    totals.lines.forEach(function (line) { list.appendChild(lineRow(line)); });
    list.appendChild(h("p", { class: "card-blurb", style: "margin-top:16px" }, [
      h("a", { href: "collections.html", text: "Keep looking →" })
    ]));
    root.appendChild(list);
    root.appendChild(summary(totals));
  }

  document.addEventListener("DOMContentLoaded", function () {
    LIFEO.api.watches({ sort: "featured" }).then(function (data) {
      data.watches.forEach(function (w) { catalogue[w.id] = w; });
    }).catch(function () {
      /* the bag still works without the catalogue - it just loses its illustrations */
    }).then(paint);
  });
})(window.LIFEO = window.LIFEO || {});
