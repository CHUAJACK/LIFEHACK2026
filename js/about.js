/* about.html - two live demonstrations: the layer build-up, and lume view. */
(function (LIFEO) {
  "use strict";

  var h = LIFEO.h;

  function figure(watch, caption, opts) {
    var svg = LIFEO.renderWatch(watch.dial, Object.assign({
      size: 180, strap: false, label: watch.name + ", " + caption
    }, opts || {}));
    LIFEO.clock.register(svg, { label: watch.name + ", " + caption });
    return h("figure", {}, [svg, h("figcaption", { text: caption })]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    LIFEO.api.watches({ sort: "featured" }).then(function (data) {
      var by = {};
      data.watches.forEach(function (w) { by[w.id] = w; });

      /* the same renderer, one dial with every layer and one stripped back to three */
      var demo = document.querySelector("[data-demo]");
      var full = by["snd-01"], plain = by["mer-01"];
      if (demo && full && plain) {
        demo.appendChild(figure(full, "Twelve layers — Sounder 300"));
        demo.appendChild(figure(plain, "Six layers — Meridian Enamel"));
      }

      var lumeDemo = document.querySelector("[data-lume-demo]");
      var ghost = by["snd-04"], noir = by["mer-04"];
      if (lumeDemo && ghost && noir) {
        lumeDemo.appendChild(figure(ghost, "Full-plate lume — Sounder Ghost"));
        lumeDemo.appendChild(figure(noir, "No lume at all — Meridian Noir"));
        lumeDemo.appendChild(h("button", {
          class: "btn", type: "button", "data-lume-toggle": "1",
          style: "grid-column:1/-1", "aria-pressed": String(LIFEO.lume.on()),
          text: "Switch the lights and watch these two"
        }));
      }
      LIFEO.rebuildRail();
    }).catch(function (err) {
      var demo = document.querySelector("[data-demo]");
      if (demo) demo.appendChild(h("p", { class: "card-blurb", text: err.message }));
    });
  });
})(window.LIFEO = window.LIFEO || {});
