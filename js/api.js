/* Thin wrapper over the catalogue API in server.py, plus the formatters that
   turn database columns into the strings shown on the page. */
(function (LIFEO) {
  "use strict";

  var OFFLINE = "The catalogue did not load. Start the server with python3 server.py, then reload.";

  function get(path, params) {
    var url = "/api/" + path;
    if (params) {
      var qs = [];
      Object.keys(params).forEach(function (key) {
        var value = params[key];
        if (value === null || value === undefined || value === "") return;
        (Array.isArray(value) ? value : [value]).forEach(function (v) {
          qs.push(encodeURIComponent(key) + "=" + encodeURIComponent(v));
        });
      });
      if (qs.length) url += "?" + qs.join("&");
    }
    return fetch(url, { headers: { Accept: "application/json" } })
      .catch(function () { throw new Error(OFFLINE); })
      .then(function (res) {
        return res.json().catch(function () { throw new Error(OFFLINE); })
          .then(function (body) {
            if (!res.ok) throw new Error(body.error || "Request failed (" + res.status + ").");
            return body;
          });
      });
  }

  function post(path, payload) {
    return fetch("/api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload || {})
    })
      .catch(function () { throw new Error(OFFLINE); })
      .then(function (res) {
        return res.json().catch(function () { throw new Error(OFFLINE); })
          .then(function (body) {
            if (!res.ok) throw new Error(body.error || "Request failed (" + res.status + ").");
            return body;
          });
      });
  }

  LIFEO.api = {
    offlineMessage: OFFLINE,
    get: get,
    collections: function () { return get("collections"); },
    collection: function (slug) { return get("collections/" + encodeURIComponent(slug)); },
    watches: function (filters) { return get("watches", filters); },
    watch: function (id) { return get("watches/" + encodeURIComponent(id)); },
    compare: function (ids) { return get("compare", { ids: ids.join(",") }); },
    facets: function () { return get("facets"); },
    assistant: function (message, history) { return post("assistant", { message: message, history: history }); }
  };

  /* ── formatters ──────────────────────────────────────────────────────── */

  LIFEO.money = function (cents) {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0 });
  };

  LIFEO.mm = function (value) {
    return value === null || value === undefined ? "—" :
      (Number.isInteger(value) ? value : value.toFixed(1)) + " mm";
  };

  /* The spec sheet, in the order a spec sheet is read. */
  LIFEO.specRows = function (watch) {
    var s = watch.specs;
    return [
      ["Calibre", s.caliber],
      ["Movement", s.movement],
      ["Beat rate", s.beat_rate || "—"],
      ["Power reserve", s.power_reserve_hours ? s.power_reserve_hours + " hours" : "Battery, 4 years"],
      ["Jewels", s.jewels === null ? "—" : String(s.jewels)],
      ["Case", s.case_material],
      ["Diameter", LIFEO.mm(s.case_diameter_mm)],
      ["Thickness", LIFEO.mm(s.case_thickness_mm)],
      ["Lug to lug", LIFEO.mm(s.lug_to_lug_mm)],
      ["Lug width", LIFEO.mm(s.lug_width_mm)],
      ["Crystal", s.crystal],
      ["Water resistance", s.water_resistance_m + " m"]
    ];
  };

  LIFEO.defaultStrap = function (watch) {
    var straps = watch.straps || [];
    for (var i = 0; i < straps.length; i++) if (straps[i].is_default) return straps[i];
    return straps[0] || null;
  };

  LIFEO.escape = function (str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
})(window.LIFEO = window.LIFEO || {});
