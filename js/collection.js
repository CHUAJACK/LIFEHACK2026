/* collection.html?c=<slug> - one type of watch, its argument, and its references. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;
  var slug = new URLSearchParams(location.search).get("c");

  function renderHero(collection, lead) {
    var hero = document.querySelector("[data-hero]");
    hero.textContent = "";
    document.querySelector("[data-crumb]").textContent = collection.name;
    document.title = "Lifeo " + collection.name + " — " + collection.type;

    hero.appendChild(h("div", {}, [
      h("p", { class: "eyebrow", text: collection.type + " watches · " +
        (collection.movement_class === "quartz" ? "quartz" : "mechanical") }),
      h("h1", { class: "display", text: collection.name }),
      h("p", { class: "lede", style: "margin-top:8px;font-style:italic", text: collection.tagline }),
      h("p", { class: "lede", text: collection.thesis }),
      h("div", { class: "notes" }, [
        h("p", { class: "eyebrow", text: "How the dial is built" }),
        h("p", { text: collection.design_notes })
      ])
    ]));

    if (lead) {
      var strap = LIFEO.defaultStrap(lead);
      var svg = LIFEO.renderWatch(lead.dial, {
        size: 280, strapHex: strap && strap.color_hex,
        label: collection.name + " collection, shown by the " + lead.name
      });
      hero.appendChild(h("div", {}, [svg]));
      LIFEO.clock.register(svg, { label: collection.name + ", " + lead.name });
    }
  }

  function renderList(watches) {
    var slot = document.querySelector("[data-results]");
    slot.textContent = "";
    watches.forEach(function (w) { slot.appendChild(LIFEO.watchCard(w, { size: 158 })); });
    document.querySelector("[data-count]").textContent =
      watches.length + (watches.length === 1 ? " reference" : " references");
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!slug) { location.replace("collections.html"); return; }

    LIFEO.api.collection(slug).then(function (data) {
      renderHero(data.collection, data.watches[0]);
      renderList(data.watches);
      LIFEO.rebuildRail();
    }).catch(function (err) {
      var hero = document.querySelector("[data-hero]");
      hero.textContent = "";
      hero.style.display = "block";
      var known = /No collection/.test(err.message);
      hero.appendChild(known
        ? LIFEO.emptyState(
            "There is no " + slug + " collection",
            "The house makes six: Meridian, Sounder, Circuit, Waypoint, Bivouac and Nocturne.",
            h("a", { class: "btn", href: "collections.html", text: "See all six" }))
        : LIFEO.errorState(err.message));
      document.querySelector("[data-count]").textContent = "";
    });
  });
})(window.LIFEO = window.LIFEO || {});
