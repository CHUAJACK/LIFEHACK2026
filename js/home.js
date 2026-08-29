/* Home page: the hero dial, the collection tiles, and the world-time wall. */
(function (LIFEO) {
  "use strict";

  var HERO_ID = "noc-02";   /* the skeleton - you can watch the balance oscillate */

  /* One reference per collection, each set to a city that is awake at a different hour. */
  var WALL = [
    { slug: "meridian", zone: "Europe/Zurich",      city: "Geneva" },
    { slug: "circuit",  zone: "Europe/London",      city: "London" },
    { slug: "waypoint", zone: "America/New_York",   city: "New York" },
    { slug: "nocturne", zone: "America/Los_Angeles", city: "Los Angeles" },
    { slug: "bivouac",  zone: "Asia/Tokyo",         city: "Tokyo" },
    { slug: "sounder",  zone: "Pacific/Auckland",   city: "Auckland" }
  ];

  /* Current UTC offset of an IANA zone, in minutes, worked out from the browser's own tables. */
  function offsetFor(zone) {
    var now = new Date();
    try {
      var parts = {};
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
      var asUTC = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
      return Math.round((asUTC - now.getTime()) / 60000);
    } catch (err) {
      return -now.getTimezoneOffset();
    }
  }

  var h = LIFEO.h;

  function heroDial(watch) {
    var slot = document.querySelector("[data-hero-dial]");
    slot.textContent = "";
    var strap = LIFEO.defaultStrap(watch);
    var svg = LIFEO.renderWatch(watch.dial, {
      size: 340, strapHex: strap && strap.color_hex,
      label: watch.name + ", " + watch.ref
    });
    slot.appendChild(svg);
    slot.appendChild(h("div", { class: "hero-cap" }, [
      h("span", { class: "lockup-name", style: "font-size:var(--t-1)", text: watch.name }),
      h("span", { class: "lockup-ref", text: watch.ref }),
      h("span", { class: "eyebrow", text:
        watch.specs.beat_rate ? watch.specs.beat_rate + " — showing your local time"
                              : "Quartz — showing your local time" })
    ]));
    LIFEO.clock.register(svg, { label: watch.name + ", " + watch.ref });
  }

  function tiles(collections, byCollection) {
    var slot = document.querySelector("[data-tiles]");
    slot.textContent = "";
    collections.forEach(function (c) {
      var watch = byCollection[c.slug][0];
      var strap = LIFEO.defaultStrap(watch);
      var svg = LIFEO.renderWatch(watch.dial, {
        size: 150, strapHex: strap && strap.color_hex,
        label: c.name + " collection, shown by the " + watch.name
      });
      slot.appendChild(h("a", { class: "tile", href: "collection.html?c=" + c.slug }, [
        h("div", { class: "tile-dial" }, [svg]),
        h("h3", { text: c.name }),
        h("p", { text: c.tagline }),
        h("div", { class: "tile-foot" }, [
          h("span", { class: "eyebrow", text: c.model_count + " references" }),
          h("span", { class: "price", text: "from " + LIFEO.money(c.price_from) })
        ])
      ]));
      LIFEO.clock.register(svg, { label: c.name + " collection" });
    });
  }

  function wall(byCollection) {
    var slot = document.querySelector("[data-wall]");
    slot.textContent = "";
    WALL.forEach(function (cell) {
      var list = byCollection[cell.slug];
      if (!list || !list.length) return;
      var watch = list[0];
      var strap = LIFEO.defaultStrap(watch);
      var svg = LIFEO.renderWatch(watch.dial, {
        size: 150, strap: false, strapHex: strap && strap.color_hex,
        label: watch.name + " showing the time in " + cell.city
      });
      slot.appendChild(h("div", { class: "wall-cell" }, [
        svg,
        h("span", { class: "wall-city", text: cell.city }),
        h("span", { class: "wall-beat", text: watch.specs.beat_rate ?
          watch.specs.beat_rate.replace(" vph", "") + " vph — sweeps" : "Quartz — steps" })
      ]));
      LIFEO.clock.register(svg, {
        offsetMinutes: offsetFor(cell.zone),
        label: watch.name + " in " + cell.city
      });
    });
  }

  function fail(err) {
    ["[data-hero-dial]", "[data-tiles]", "[data-wall]"].forEach(function (sel, i) {
      var slot = document.querySelector(sel);
      if (!slot) return;
      slot.textContent = "";
      if (i === 0) slot.appendChild(LIFEO.errorState(err.message));
    });
    var tiles = document.querySelector("[data-tiles]");
    if (tiles) tiles.appendChild(h("p", { class: "muted", text: err.message }));
  }

  document.addEventListener("DOMContentLoaded", function () {
    Promise.all([LIFEO.api.collections(), LIFEO.api.watches({ sort: "featured" })])
      .then(function (results) {
        var collections = results[0].collections;
        var watches = results[1].watches;
        var byCollection = {};
        watches.forEach(function (w) {
          (byCollection[w.collection.slug] = byCollection[w.collection.slug] || []).push(w);
        });
        var hero = watches.filter(function (w) { return w.id === HERO_ID; })[0] || watches[0];
        heroDial(hero);
        tiles(collections, byCollection);
        wall(byCollection);
        LIFEO.rebuildRail();
      })
      .catch(fail);
  });
})(window.LIFEO = window.LIFEO || {});
