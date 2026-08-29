/* Shared chrome: masthead, tick rail, lume view, search, toasts, watch cards. */
(function (LIFEO) {
  "use strict";

  var LUME_KEY = "lifeo.lume.v1";

  var NAV = [
    { href: "collections.html", label: "Collections" },
    { href: "compare.html", label: "Compare" },
    { href: "assistant.html", label: "Assistant" },
    { href: "about.html", label: "The house" }
  ];

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") node.className = attrs[k];
      else if (k === "text") node.textContent = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  LIFEO.h = h;

  var here = location.pathname.split("/").pop() || "index.html";

  /* ── lume view ───────────────────────────────────────────────────────── */

  function lumeOn() {
    try { return localStorage.getItem(LUME_KEY) === "on"; } catch (e) { return false; }
  }
  function setLume(on) {
    document.documentElement.setAttribute("data-lume", on ? "on" : "off");
    try { localStorage.setItem(LUME_KEY, on ? "on" : "off"); } catch (e) { /* private window */ }
    document.querySelectorAll("[data-lume-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("title", on ? "Back to daylight" : "Lume view: see the dials in the dark");
    });
  }
  setLume(lumeOn());
  LIFEO.lume = { on: lumeOn, set: setLume, toggle: function () { setLume(!lumeOn()); } };

  /* ── toast ───────────────────────────────────────────────────────────── */

  var toastNode = null, toastTimer = null;
  LIFEO.toast = function (message) {
    if (!toastNode) {
      toastNode = h("div", { class: "toast", role: "status", "aria-live": "polite" });
      document.body.appendChild(toastNode);
    }
    toastNode.textContent = message;
    toastNode.setAttribute("data-show", "true");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastNode.setAttribute("data-show", "false"); }, 2600);
  };

  /* ── masthead ────────────────────────────────────────────────────────── */

  function buildMasthead(slot) {
    var moon = '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">' +
      '<path d="M13 9.6A6 6 0 0 1 6.4 3a5.6 5.6 0 1 0 6.6 6.6Z" fill="currentColor"/></svg>';
    var glass = '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">' +
      '<circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<line x1="10.4" y1="10.4" x2="14" y2="14" stroke="currentColor" stroke-width="1.5"/></svg>';

    var nav = h("nav", { class: "nav", "aria-label": "Main" },
      NAV.map(function (item) {
        return h("a", {
          href: item.href, text: item.label,
          "aria-current": here === item.href ? "page" : null
        });
      }).concat([
        h("button", { class: "icon-btn", html: glass, "data-search-open": "1",
          "aria-label": "Search the catalogue" }),
        h("button", { class: "icon-btn", html: moon, "data-lume-toggle": "1",
          "aria-pressed": String(lumeOn()), "aria-label": "Lume view" }),
        h("a", { href: "cart.html", class: "cart-link nav-cart", "aria-label": "Your bag" }, [
          h("span", { text: "Bag" }),
          h("span", { class: "cart-count", "data-cart-count": "1", text: "0" })
        ])
      ]));

    slot.replaceWith(h("header", { class: "masthead" }, [
      h("div", { class: "masthead-in" }, [
        h("a", { class: "wordmark", href: "index.html", text: "LIFEO" }),
        h("span", { class: "eyebrow masthead-tag", text: "Measured instruments" }),
        nav
      ])
    ]));
    setLume(lumeOn());
  }

  function buildFooter(slot) {
    var year = new Date().getFullYear();
    slot.replaceWith(h("footer", { class: "foot" }, [
      h("div", { class: "wrap" }, [
        h("div", { class: "foot-grid" }, [
          h("div", {}, [
            h("p", { class: "display foot-mark", text: "Lifeo" }),
            h("p", { class: "muted foot-blurb", text:
              "Six collections, twenty-four references, every measurement published. " +
              "A fictional house built to show what a catalogue looks like when the " +
              "pictures are drawn from the same data as the spec sheet." })
          ]),
          h("div", {}, [ h("h3", { text: "Collections" }), h("ul", { "data-foot-collections": "1" }) ]),
          h("div", {}, [
            h("h3", { text: "Catalogue" }),
            h("ul", {}, [
              h("li", {}, [h("a", { href: "collections.html", text: "Every reference" })]),
              h("li", {}, [h("a", { href: "compare.html", text: "Compare" })]),
              h("li", {}, [h("a", { href: "cart.html", text: "Your bag" })])
            ])
          ]),
          h("div", {}, [
            h("h3", { text: "The house" }),
            h("ul", {}, [
              h("li", {}, [h("a", { href: "about.html", text: "How these are made" })]),
              h("li", {}, [h("a", { href: "about.html#lume", text: "What lume view does" })]),
              h("li", {}, [h("a", { href: "about.html#data", text: "Where the data lives" })])
            ])
          ])
        ]),
        h("div", { class: "foot-note" }, [
          h("p", { class: "eyebrow", text: "Lifeo is a fictional brand. Nothing here is for sale." }),
          h("p", { class: "eyebrow", text: "© " + year + " Lifeo — a demonstration catalogue" })
        ])
      ])
    ]));

    LIFEO.api.collections().then(function (data) {
      var list = document.querySelector("[data-foot-collections]");
      if (!list) return;
      data.collections.forEach(function (c) {
        list.appendChild(h("li", {}, [
          h("a", { href: "collection.html?c=" + c.slug, text: c.name })
        ]));
      });
    }).catch(function () { /* the page body already reports the outage */ });
  }

  /* ── tick rail ───────────────────────────────────────────────────────────
     The page's own minute track. Ticks are evenly spaced down the document, so
     a long section literally spans more of them than a short one. */

  function buildRail() {
    var sections = Array.prototype.slice.call(document.querySelectorAll("[data-rail]"));
    var old = document.querySelector(".rail");
    if (old) old.remove();
    if (!sections.length || window.innerWidth <= 900) return;

    var rail = h("aside", { class: "rail", "aria-hidden": "true" });
    var scale = h("div", { class: "rail-scale" });
    var progress = h("div", { class: "rail-progress" });
    rail.appendChild(scale);
    scale.appendChild(progress);
    document.body.insertBefore(rail, document.body.firstChild);

    var marks = sections.map(function (section) {
      var mark = h("button", { class: "rail-mark", type: "button", tabindex: "-1" },
        [h("span", { text: section.getAttribute("data-rail") })]);
      mark.addEventListener("click", function () {
        section.scrollIntoView({ behavior: LIFEO.clock.reducedMotion() ? "auto" : "smooth" });
      });
      scale.appendChild(mark);
      return { section: section, node: mark };
    });

    var ticks = [];
    function layout() {
      var docHeight = Math.max(document.body.scrollHeight, 1);
      var railHeight = scale.clientHeight;
      var wanted = Math.max(18, Math.min(64, Math.round(docHeight / 110)));
      while (ticks.length < wanted) {
        var t = h("div", { class: "rail-tick" });
        scale.appendChild(t); ticks.push(t);
      }
      while (ticks.length > wanted) scale.removeChild(ticks.pop());
      ticks.forEach(function (tick, i) {
        tick.style.top = ((i / (wanted - 1)) * (railHeight - 1)) + "px";
        tick.removeAttribute("data-major");
      });
      marks.forEach(function (m) {
        var top = m.section.getBoundingClientRect().top + window.scrollY;
        m.node.style.top = ((top / docHeight) * railHeight) + "px";
      });
    }

    function onScroll() {
      var docHeight = Math.max(document.body.scrollHeight, 1);
      progress.style.height = ((window.scrollY + window.innerHeight * 0.35) / docHeight * scale.clientHeight) + "px";
      var current = marks[0];
      marks.forEach(function (m) {
        if (m.section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = m;
        m.node.removeAttribute("aria-current");
      });
      if (current) current.node.setAttribute("aria-current", "true");
    }

    layout(); onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { layout(); onScroll(); });
    if ("ResizeObserver" in window) new ResizeObserver(layout).observe(document.body);
  }

  /* ── search overlay ──────────────────────────────────────────────────── */

  function buildSearch() {
    var input = h("input", { type: "search", placeholder: "Search by name, reference or calibre",
      "aria-label": "Search the catalogue", autocomplete: "off" });
    var results = h("div", { class: "search-results" });
    var overlay = h("div", { class: "search-overlay", "data-open": "false" }, [
      h("div", { class: "search-box" }, [
        h("p", { class: "eyebrow", text: "Twenty-four references. Type to narrow them." }),
        input
      ]),
      results
    ]);
    document.body.appendChild(overlay);

    function close() {
      overlay.setAttribute("data-open", "false");
      document.body.style.overflow = "";
    }
    function open() {
      overlay.setAttribute("data-open", "true");
      document.body.style.overflow = "hidden";
      input.focus(); input.select();
      if (!results.childElementCount) run("");
    }

    var timer = null;
    function run(q) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        LIFEO.api.watches({ q: q, sort: "featured" }).then(function (data) {
          results.textContent = "";
          if (!data.watches.length) {
            results.appendChild(h("div", { class: "search-hit" }, [
              h("p", { class: "muted", text: 'Nothing matches "' + q + '". Try a collection name, a calibre, or a reference like LF-SD.' })
            ]));
            return;
          }
          data.watches.slice(0, 8).forEach(function (w) {
            results.appendChild(h("a", { class: "search-hit", href: "watch.html?id=" + w.id }, [
              h("div", { class: "lockup" }, [
                h("span", { class: "lockup-name", text: w.name }),
                h("span", { class: "lockup-ref", text: w.ref })
              ]),
              h("span", { class: "eyebrow search-hit-collection", text: w.collection.name }),
              h("span", { class: "price", text: LIFEO.money(w.price_cents) })
            ]));
          });
        }).catch(function (err) {
          results.textContent = "";
          results.appendChild(h("div", { class: "search-hit" }, [h("p", { class: "muted", text: err.message })]));
        });
      }, 140);
    }

    input.addEventListener("input", function () { run(input.value.trim()); });
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.getAttribute("data-open") === "true") close();
      if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
        e.preventDefault(); open();
      }
    });
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-search-open]")) open();
    });
  }

  /* ── watch card ──────────────────────────────────────────────────────── */

  LIFEO.watchCard = function (watch, opts) {
    opts = opts || {};
    var strap = LIFEO.defaultStrap(watch);
    var card = h("article", { class: "card", "data-watch": watch.id });

    var svg = LIFEO.renderWatch(watch.dial, {
      size: opts.size || 168,
      strapHex: strap ? strap.color_hex : null,
      label: watch.name + ", " + watch.ref
    });
    card.appendChild(h("div", { class: "card-dial" }, [svg]));

    var link = h("a", { class: "card-link lockup", href: "watch.html?id=" + watch.id }, [
      h("span", { class: "lockup-name", text: watch.name }),
      h("span", { class: "lockup-ref", text: watch.ref })
    ]);
    card.appendChild(link);
    card.appendChild(h("p", { class: "card-blurb", text: watch.blurb }));

    var flags = h("div", { class: "card-flags" });
    if (watch.limited_run) flags.appendChild(h("span", { class: "tag", text: "Limited run" }));
    if (watch.collection.movement_class === "quartz") {
      flags.appendChild(h("span", { class: "tag", "data-kind": "quartz", text: "Quartz — steps" }));
    }
    if (flags.childElementCount) card.appendChild(flags);

    card.appendChild(h("div", { class: "card-foot" }, [
      h("span", { class: "eyebrow", text: watch.collection.name }),
      h("span", { class: "price", text: LIFEO.money(watch.price_cents) })
    ]));

    if (opts.compare) {
      var box = h("input", { type: "checkbox", "data-compare": watch.id });
      var pick = h("label", { class: "card-pick" }, [box, h("span", { text: "Compare" })]);
      if (opts.comparePicked) box.checked = true;
      card.appendChild(pick);
    }

    LIFEO.clock.register(svg, { label: watch.name + ", " + watch.ref });
    return card;
  };

  /* ── shared states ───────────────────────────────────────────────────── */

  LIFEO.errorState = function (message, action) {
    var node = h("div", { class: "state" }, [
      h("h3", { text: "This page could not load its catalogue" }),
      h("p", { html: LIFEO.escape(message).replace(/python3 [\w/.-]+\.py/g,
        function (cmd) { return "<code>" + cmd + "</code>"; }) })
    ]);
    if (action) node.appendChild(action);
    return node;
  };

  LIFEO.emptyState = function (title, body, action) {
    var node = h("div", { class: "state" }, [h("h3", { text: title }), h("p", { text: body })]);
    if (action) node.appendChild(action);
    return node;
  };

  /* ── boot ────────────────────────────────────────────────────────────── */

  function paintCartCount() {
    var n = LIFEO.bag.count();
    document.querySelectorAll("[data-cart-count]").forEach(function (node) {
      node.textContent = String(n);
      node.setAttribute("data-empty", String(n === 0));
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var head = document.querySelector('[data-chrome="masthead"]');
    if (head) buildMasthead(head);
    var foot = document.querySelector('[data-chrome="footer"]');
    if (foot) buildFooter(foot);
    buildSearch();
    paintCartCount();
    LIFEO.bag.onChange(paintCartCount);
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-lume-toggle]")) LIFEO.lume.toggle();
    });
    /* the rail measures the finished page, so build it after the first paint */
    requestAnimationFrame(function () { requestAnimationFrame(buildRail); });
  });

  LIFEO.rebuildRail = buildRail;
})(window.LIFEO = window.LIFEO || {});
