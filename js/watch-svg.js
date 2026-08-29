/* Lifeo watch illustrations.
 *
 * Every watch on this site is drawn from the same handful of primitives -
 * circle, rect, line, polygon and arc paths - parameterised by one dial_params
 * row from the database. Nothing here is a picture; the hands are real elements
 * that js/clock.js rotates against the system clock.
 */
(function (LIFEO) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var CX = 100, CY = 132;          // dial centre inside a 200 x 264 viewBox
  var R_CASE = 74, R_BEZEL = 66, R_DIAL = 63;
  var R_TRACK = 57;                 // chapter ring
  var NIGHT = "#0E1622";

  function el(tag, attrs, cls) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) {
      node.setAttribute(k, attrs[k]);
    }
    if (cls) node.setAttribute("class", cls);
    return node;
  }
  function g(cls, attrs) { return el("g", attrs || {}, cls); }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  /* 0deg = 12 o'clock, increasing clockwise. */
  function px(deg, r) { return CX + r * Math.sin(deg * Math.PI / 180); }
  function py(deg, r) { return CY - r * Math.cos(deg * Math.PI / 180); }
  function poly(points, fill, cls, extra) {
    var a = extra || {};
    a.points = points.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" ");
    a.fill = fill;
    return el("polygon", a, cls);
  }
  function text(str, x, y, size, fill, family, cls, extra) {
    var a = extra || {};
    a.x = x; a.y = y; a["text-anchor"] = a["text-anchor"] || "middle";
    a["dominant-baseline"] = "central";
    a["font-size"] = size; a.fill = fill;
    a.style = "font-family:" + (family === "mono" ? "var(--mono)" : "var(--display)");
    if (family === "mono") a["letter-spacing"] = "0.06em";
    var n = el("text", a, cls);
    n.textContent = str;
    return n;
  }
  function ring(r, stroke, width, cls, extra) {
    var a = extra || {};
    a.cx = CX; a.cy = CY; a.r = r; a.fill = "none"; a.stroke = stroke; a["stroke-width"] = width;
    return el("circle", a, cls);
  }
  /* Annular arc between two radii, used for the day/night halves of a GMT bezel. */
  function arcBand(from, to, rOut, rIn, fill, cls) {
    var large = (to - from) % 360 > 180 ? 1 : 0;
    var d = [
      "M", px(from, rOut), py(from, rOut),
      "A", rOut, rOut, 0, large, 1, px(to, rOut), py(to, rOut),
      "L", px(to, rIn), py(to, rIn),
      "A", rIn, rIn, 0, large, 0, px(from, rIn), py(from, rIn), "Z"
    ].join(" ");
    return el("path", { d: d, fill: fill }, cls);
  }
  function shade(hex, amount) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    var n = parseInt(m[1], 16), out = [];
    for (var i = 0; i < 3; i++) {
      var c = (n >> (16 - i * 8)) & 255;
      c = amount > 0 ? c + (255 - c) * amount : c * (1 + amount);
      out.push(("0" + Math.round(Math.max(0, Math.min(255, c))).toString(16)).slice(-2));
    }
    return "#" + out.join("");
  }

  /* ── strap and case ──────────────────────────────────────────────────── */

  function strap(d) {
    var band = g("w-strap");
    var top = shade(d.strap_hex || "#2A2C30", -0.12);
    add(band,
      poly([[CX - 25, CY - 46], [CX + 25, CY - 46], [CX + 20, 2], [CX - 20, 2]], d.strap_hex || "#2A2C30"),
      poly([[CX - 25, CY + 46], [CX + 25, CY + 46], [CX + 20, 262], [CX - 20, 262]], d.strap_hex || "#2A2C30"),
      el("line", { x1: CX - 16, y1: 6, x2: CX - 20, y2: CY - 44, stroke: top, "stroke-width": 0.8, "stroke-dasharray": "3 3" }),
      el("line", { x1: CX + 16, y1: 6, x2: CX + 20, y2: CY - 44, stroke: top, "stroke-width": 0.8, "stroke-dasharray": "3 3" }),
      el("line", { x1: CX - 16, y1: 258, x2: CX - 20, y2: CY + 44, stroke: top, "stroke-width": 0.8, "stroke-dasharray": "3 3" }),
      el("line", { x1: CX + 16, y1: 258, x2: CX + 20, y2: CY + 44, stroke: top, "stroke-width": 0.8, "stroke-dasharray": "3 3" })
    );
    return band;
  }

  function caseBody(d) {
    var body = g("w-case");
    var metal = d.case_hex, edge = shade(metal, -0.28);
    /* lug shoulders: two trapezoids the case circle then sits on top of */
    add(body,
      poly([[CX - 31, CY - 80], [CX + 31, CY - 80], [CX + 25, CY - 40], [CX - 25, CY - 40]], metal),
      poly([[CX - 31, CY + 80], [CX + 31, CY + 80], [CX + 25, CY + 40], [CX - 25, CY + 40]], metal)
    );
    if (d.case_shape === "cushion") {
      add(body, el("rect", { x: CX - R_CASE, y: CY - R_CASE, width: R_CASE * 2, height: R_CASE * 2,
        rx: 30, fill: metal, stroke: edge, "stroke-width": 1 }));
    } else if (d.case_shape === "tonneau") {
      add(body, poly([[CX - 58, CY - R_CASE], [CX + 58, CY - R_CASE], [CX + R_CASE, CY],
        [CX + 58, CY + R_CASE], [CX - 58, CY + R_CASE], [CX - R_CASE, CY]], metal,
        null, { stroke: edge, "stroke-width": 1 }));
    } else {
      add(body, el("circle", { cx: CX, cy: CY, r: R_CASE, fill: metal, stroke: edge, "stroke-width": 1 }));
    }
    /* crown at 3, plus chronograph pushers when there are registers */
    add(body, el("rect", { x: CX + R_CASE - 2, y: CY - 7, width: 9, height: 14, rx: 2, fill: shade(metal, -0.12) }));
    if (d.subdials && d.subdials.length) {
      add(body,
        el("rect", { x: CX + R_CASE - 4, y: CY - 26, width: 7, height: 9, rx: 1.5, fill: shade(metal, -0.18) }),
        el("rect", { x: CX + R_CASE - 4, y: CY + 17, width: 7, height: 9, rx: 1.5, fill: shade(metal, -0.18) }));
    }
    return body;
  }

  /* ── bezel ───────────────────────────────────────────────────────────── */

  function bezel(d) {
    var b = g("w-bezel"), i, a;
    var fill = d.bezel_hex || d.case_hex;
    var kind = d.bezel || "plain";

    if (kind === "coin" || kind === "plain") {
      add(b, el("circle", { cx: CX, cy: CY, r: R_BEZEL + 5, fill: fill }));
      if (kind === "coin") {
        for (i = 0; i < 72; i++) {
          a = i * 5;
          add(b, el("line", { x1: px(a, R_BEZEL + 1), y1: py(a, R_BEZEL + 1),
            x2: px(a, R_CASE - 1), y2: py(a, R_CASE - 1), stroke: shade(fill, -0.3), "stroke-width": 0.7 }));
        }
      }
      return b;
    }

    if (kind === "gmt24") {
      /* 24 sits at 12 o'clock, so 06:00 is at 90 degrees and 18:00 at 270:
         daylight is the half between them. */
      add(b,
        arcBand(90, 270, R_CASE - 1, R_BEZEL, shade(fill, 0.62)),       /* 06h - 18h, daylight */
        arcBand(270, 90, R_CASE - 1, R_BEZEL, shade(fill, -0.45)));     /* 18h - 06h, night */
      for (i = 0; i < 24; i++) {
        a = i * 15;
        add(b, el("line", { x1: px(a, R_BEZEL + 1), y1: py(a, R_BEZEL + 1),
          x2: px(a, R_CASE - 3), y2: py(a, R_CASE - 3),
          stroke: (i > 6 && i < 18) ? "#2A3038" : "#DDE2E6",
          "stroke-width": i % 6 === 0 ? 1.4 : 0.7 }));
      }
      [[0, "24"], [90, "6"], [180, "12"], [270, "18"]].forEach(function (n) {
        var onDay = n[0] > 90 && n[0] < 270;
        add(b, text(n[1], px(n[0], R_BEZEL + 4.5), py(n[0], R_BEZEL + 4.5), 6.5,
          onDay ? "#20262D" : "#F0F2EF", "mono", "w-dim"));
      });
      return b;
    }

    if (kind === "tachy") {
      add(b, el("circle", { cx: CX, cy: CY, r: R_BEZEL + 5, fill: fill }));
      for (i = 0; i < 60; i++) {
        a = i * 6;
        add(b, el("line", { x1: px(a, R_BEZEL + 1), y1: py(a, R_BEZEL + 1),
          x2: px(a, R_CASE - (i % 5 ? 4 : 2)), y2: py(a, R_CASE - (i % 5 ? 4 : 2)),
          stroke: "#D6D9D4", "stroke-width": i % 5 ? 0.5 : 0.9, class: "w-dim" }));
      }
      [[0, "400"], [72, "120"], [144, "75"], [216, "60"], [288, "50"]].forEach(function (n) {
        add(b, text(n[1], px(n[0], R_BEZEL + 4.5), py(n[0], R_BEZEL + 4.5), 5.5, "#E6E8E4", "mono", "w-dim"));
      });
      return b;
    }

    /* dive60: a one-way elapsed-time scale with a luminous pip at zero */
    add(b, el("circle", { cx: CX, cy: CY, r: R_BEZEL + 5, fill: fill }));
    for (i = 0; i < 60; i++) {
      a = i * 6;
      var major = i % 5 === 0;
      add(b, el("line", { x1: px(a, R_BEZEL + 1.5), y1: py(a, R_BEZEL + 1.5),
        x2: px(a, R_CASE - (major ? 2 : 4.5)), y2: py(a, R_CASE - (major ? 2 : 4.5)),
        stroke: "#D8DCD6", "stroke-width": major ? 1.5 : 0.6, class: "w-dim" }));
    }
    [[90, "15"], [180, "30"], [270, "45"]].forEach(function (n) {
      add(b, text(n[1], px(n[0], R_BEZEL + 3.5), py(n[0], R_BEZEL + 3.5), 7, "#E8EBE6", "mono", "w-dim"));
    });
    var pipY = py(0, R_BEZEL + 4);
    add(b,
      el("circle", { cx: CX, cy: pipY, r: 4.6, fill: "#E8EBE6", stroke: shade(fill, -0.5),
        "stroke-width": 0.8, class: "w-dim" }),
      el("circle", { cx: CX, cy: pipY, r: 6.6, fill: d.lume_hex || "#8FE3C4", class: "w-bloom" }),
      el("circle", { cx: CX, cy: pipY, r: 3.4, fill: d.lume_hex || "#8FE3C4", class: "w-lume" }));
    return b;
  }

  /* ── dial surface ────────────────────────────────────────────────────── */

  function dialFace(d) {
    var face = g("w-face"), i;
    add(face, el("circle", { cx: CX, cy: CY, r: R_DIAL, fill: d.dial_hex }));

    var tint = shade(d.dial_hex, 0.14), dark = shade(d.dial_hex, -0.22);
    if (d.guilloche === "concentric") {
      for (i = 1; i <= 16; i++) {
        add(face, ring(R_DIAL * i / 17, i % 2 ? tint : dark, 0.9, "w-dim", { opacity: 0.55 }));
      }
    } else if (d.guilloche === "rays") {
      for (i = 0; i < 90; i++) {
        add(face, el("line", { x1: CX, y1: CY, x2: px(i * 4, R_DIAL), y2: py(i * 4, R_DIAL),
          stroke: i % 2 ? tint : dark, "stroke-width": 0.5, opacity: 0.5, class: "w-dim" }));
      }
    } else if (d.guilloche === "sector") {
      add(face,
        ring(R_TRACK - 4, dark, 0.8, "w-dim"),
        ring(30, dark, 0.8, "w-dim"),
        el("line", { x1: CX - 22, y1: CY, x2: CX + 22, y2: CY, stroke: dark, "stroke-width": 0.6, class: "w-dim" }),
        el("line", { x1: CX, y1: CY - 22, x2: CX, y2: CY + 22, stroke: dark, "stroke-width": 0.6, class: "w-dim" }));
    }
    /* the room going dark, then the plate lighting up if it is a full-lume dial */
    add(face, el("circle", { cx: CX, cy: CY, r: R_DIAL, fill: NIGHT, class: "w-nightmask" }));
    if (d.full_lume) {
      add(face,
        el("circle", { cx: CX, cy: CY, r: R_DIAL, fill: d.lume_hex, class: "w-fulllume" }));
    }
    return face;
  }

  function chapterRing(d) {
    var ring60 = g("w-dim"), i, a;
    var ink = d.index_hex;
    for (i = 0; i < 60; i++) {
      a = i * 6;
      var major = i % 5 === 0;
      ring60.appendChild(el("line", {
        x1: px(a, R_TRACK), y1: py(a, R_TRACK),
        x2: px(a, R_TRACK - (major ? 6 : 3)), y2: py(a, R_TRACK - (major ? 6 : 3)),
        stroke: ink, "stroke-width": major ? 1.3 : 0.6, opacity: major ? 0.9 : 0.55
      }));
    }
    if (d.inner_24) {
      for (i = 0; i < 12; i++) {
        a = i * 30;
        ring60.appendChild(text(String(i === 0 ? 24 : i + 12), px(a, 33), py(a, 33), 6,
          d.seconds_hex, "mono", null, { opacity: 0.85 }));
      }
    }
    if (d.city_ring) {
      var cities = ["LON", "PAR", "MOW", "DXB", "KHI", "DAC", "BKK", "HKG", "TYO", "SYD", "NOU", "AKL",
        "SMA", "HNL", "ANC", "LAX", "DEN", "CHI", "NYC", "CCS", "RIO", "FEN", "AZO", "PDL"];
      for (i = 0; i < 24; i++) {
        a = i * 15;
        ring60.appendChild(el("line", { x1: px(a, 44), y1: py(a, 44), x2: px(a, 41), y2: py(a, 41),
          stroke: ink, "stroke-width": 0.5, opacity: 0.6 }));
        if (i % 3 === 0) {
          ring60.appendChild(text(cities[i], px(a, 37), py(a, 37), 4.6, ink, "mono", null, { opacity: 0.75 }));
        }
      }
    }
    return ring60;
  }

  /* ── hour markers, with their luminous twins ─────────────────────────── */

  function indices(d) {
    var printed = g("w-dim"), lumed = g(), i, a, hour;
    var lume = d.full_lume ? null : d.lume_hex;
    /* the date aperture takes the place of its hour marker */
    var skip = d.date_window === "3" ? 3 : (d.date_window === "6" ? 6 : -1);

    function lumeCopy(node, glow) {
      var c = node.cloneNode(false);
      c.setAttribute("fill", d.lume_hex);
      if (glow) {
        c.setAttribute("class", "w-bloom");
        if (c.tagName === "circle") c.setAttribute("r", parseFloat(c.getAttribute("r")) + 2.2);
        else c.setAttribute("stroke", d.lume_hex), c.setAttribute("stroke-width", 4);
      } else {
        c.setAttribute("class", "w-lume");
      }
      lumed.appendChild(c);
    }

    for (i = 0; i < 12; i++) {
      if (i === skip) continue;
      a = i * 30;
      hour = i === 0 ? 12 : i;
      var node = null;

      if (d.index_shape === "roman") {
        var romans = { 0: "XII", 3: "III", 6: "VI", 9: "IX" };
        if (romans[i]) {
          printed.appendChild(text(romans[i], px(a, 44), py(a, 44), 9.5, d.index_hex, "display"));
        } else {
          printed.appendChild(el("rect", { x: CX - 0.8, y: CY - R_TRACK + 4, width: 1.6, height: 6,
            fill: d.index_hex, transform: "rotate(" + a + " " + CX + " " + CY + ")" }));
        }
        continue;
      }
      if (d.index_shape === "arabic") {
        printed.appendChild(text(String(hour), px(a, 43), py(a, 43), 9, d.index_hex, "mono"));
        if (lume) {
          var dot = el("rect", { x: CX - 1.6, y: CY - R_TRACK + 1, width: 3.2, height: 5, rx: 1,
            fill: d.index_hex, transform: "rotate(" + a + " " + CX + " " + CY + ")" });
          printed.appendChild(dot);
          lumeCopy(dot, true); lumeCopy(dot, false);
        }
        continue;
      }
      if (d.index_shape === "slot") {
        node = el("rect", { x: CX - 2.4, y: CY - R_TRACK + 2, width: 4.8, height: 13, rx: 1,
          fill: d.index_hex, transform: "rotate(" + a + " " + CX + " " + CY + ")" });
      } else if (d.index_shape === "triangle") {
        node = poly([[CX, CY - R_TRACK + 1], [CX - 4, CY - R_TRACK + 12], [CX + 4, CY - R_TRACK + 12]],
          d.index_hex, null, { transform: "rotate(" + a + " " + CX + " " + CY + ")" });
      } else if (d.index_shape === "dot") {
        if (i === 0) {
          node = poly([[CX, CY - R_TRACK + 1], [CX - 5.5, CY - R_TRACK + 13], [CX + 5.5, CY - R_TRACK + 13]],
            d.index_hex, null, { transform: "rotate(" + a + " " + CX + " " + CY + ")" });
        } else if (i % 3 === 0) {
          node = el("rect", { x: CX - 2.8, y: CY - R_TRACK + 2, width: 5.6, height: 12, rx: 1,
            fill: d.index_hex, transform: "rotate(" + a + " " + CX + " " + CY + ")" });
        } else {
          node = el("circle", { cx: px(a, R_TRACK - 8), cy: py(a, R_TRACK - 8), r: 3.4, fill: d.index_hex });
        }
      } else { /* baton */
        node = el("rect", { x: CX - 1.7, y: CY - R_TRACK + 3, width: 3.4, height: i % 3 === 0 ? 13 : 10,
          rx: 0.5, fill: d.index_hex, transform: "rotate(" + a + " " + CX + " " + CY + ")" });
      }

      printed.appendChild(node);
      if (lume) { lumeCopy(node, true); lumeCopy(node, false); }
    }
    return [printed, lumed];
  }

  /* ── registers ───────────────────────────────────────────────────────── */

  function subdials(d) {
    var wrap = g("w-subdials");
    if (!d.subdials) return wrap;
    d.subdials.forEach(function (sub) {
      var a = sub.pos * 30, r = 26, sr = 15;
      var sx = px(a, r), sy = py(a, r);
      var reg = g("w-subdial", { "data-kind": sub.kind });
      add(reg, el("circle", { cx: sx, cy: sy, r: sr, fill: sub.fill, class: "w-dim" }));
      for (var i = 0; i < 12; i++) {
        var t = i * 30;
        add(reg, el("line", {
          x1: sx + (sr - 1.5) * Math.sin(t * Math.PI / 180), y1: sy - (sr - 1.5) * Math.cos(t * Math.PI / 180),
          x2: sx + (sr - (i % 3 ? 3.5 : 5)) * Math.sin(t * Math.PI / 180),
          y2: sy - (sr - (i % 3 ? 3.5 : 5)) * Math.cos(t * Math.PI / 180),
          stroke: d.dial_hex, "stroke-width": i % 3 ? 0.6 : 1, opacity: 0.85, class: "w-dim"
        }));
      }
      var hand = g("w-dim", { "data-hand": "sub", "data-sub": sub.kind, "data-cx": sx, "data-cy": sy });
      add(hand, el("rect", { x: sx - 0.7, y: sy - sr + 3, width: 1.4, height: sr - 1, fill: d.dial_hex }),
        el("circle", { cx: sx, cy: sy, r: 1.6, fill: d.dial_hex }));
      add(reg, hand);
      wrap.appendChild(reg);
    });
    return wrap;
  }

  function dateWindow(d) {
    if (!d.date_window) return null;
    var a = d.date_window === "6" ? 180 : 90;
    var r = d.date_window === "6" ? 34 : 36;
    var x = px(a, r), y = py(a, r);
    var win = g("w-dim");
    add(win,
      el("rect", { x: x - 8, y: y - 6, width: 16, height: 12, fill: shade(d.dial_hex, 0.55),
        stroke: shade(d.dial_hex, -0.35), "stroke-width": 0.7 }),
      text("", x, y + 0.5, 8, shade(d.dial_hex, -0.75), "mono", "w-date"));
    return win;
  }

  /* ── movement, for the skeletons ─────────────────────────────────────── */

  function wheel(cx, cy, r, teeth, spokes, plate, jewel) {
    var w = g("w-wheel");
    add(w, el("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: plate, "stroke-width": 1.1 }));
    for (var i = 0; i < teeth; i++) {
      var a = i * 360 / teeth;
      add(w, el("line", {
        x1: cx + r * Math.sin(a * Math.PI / 180), y1: cy - r * Math.cos(a * Math.PI / 180),
        x2: cx + (r + 2) * Math.sin(a * Math.PI / 180), y2: cy - (r + 2) * Math.cos(a * Math.PI / 180),
        stroke: plate, "stroke-width": 0.8
      }));
    }
    for (var s = 0; s < spokes; s++) {
      var b = s * 360 / spokes;
      add(w, el("line", { x1: cx, y1: cy, x2: cx + r * Math.sin(b * Math.PI / 180),
        y2: cy - r * Math.cos(b * Math.PI / 180), stroke: plate, "stroke-width": 0.9 }));
    }
    if (jewel) add(w, el("circle", { cx: cx, cy: cy, r: 2, fill: jewel }));
    return w;
  }

  function movement(d) {
    if (!d.gear_train) return null;
    var plate = d.plate_hex || "#8A9096", jewel = d.jewel_hex || "#8E2C31";
    var m = g("w-movement w-dim");

    if (d.gear_train === 1) {
      /* open heart: one aperture at 6 cut down to the balance */
      var ax = CX, ay = CY + 27;
      add(m, el("circle", { cx: ax, cy: ay, r: 16, fill: shade(d.dial_hex, -0.55),
        stroke: shade(d.dial_hex, -0.3), "stroke-width": 1 }));
      var bal = g("w-dim", { "data-balance": "1", "data-cx": ax, "data-cy": ay });
      add(bal, wheel(ax, ay, 11, 24, 3, plate, jewel));
      add(m, bal);
      return m;
    }

    /* full skeleton: barrel, train, balance, and the bridges holding them */
    add(m, wheel(CX - 22, CY - 16, 19, 36, 4, plate, jewel));       /* mainspring barrel */
    add(m, wheel(CX + 20, CY - 20, 12, 24, 5, plate, jewel));       /* centre wheel */
    add(m, wheel(CX + 24, CY + 14, 9, 18, 5, plate, jewel));        /* third wheel */
    var bx = CX - 14, by = CY + 26;
    var balance = g("w-dim", { "data-balance": "1", "data-cx": bx, "data-cy": by });
    add(balance, wheel(bx, by, 14, 0, 3, plate, jewel));
    add(m, balance);
    add(m,
      el("line", { x1: CX - 44, y1: CY - 6, x2: CX + 40, y2: CY - 30, stroke: plate, "stroke-width": 2.4, opacity: 0.7 }),
      el("line", { x1: CX - 34, y1: CY + 40, x2: CX + 38, y2: CY + 18, stroke: plate, "stroke-width": 2.4, opacity: 0.7 }),
      el("circle", { cx: CX - 40, cy: CY + 2, r: 1.8, fill: jewel }),
      el("circle", { cx: CX + 38, cy: CY - 28, r: 1.8, fill: jewel }),
      el("circle", { cx: CX + 34, cy: CY + 22, r: 1.8, fill: jewel }));
    return m;
  }

  /* ── hands ───────────────────────────────────────────────────────────── */

  var HAND_SHAPES = {
    dauphine: function (len, w) { return [[0, -len], [w, -len * 0.62], [w * 0.5, 8], [-w * 0.5, 8], [-w, -len * 0.62]]; },
    sword:    function (len, w) { return [[0, -len], [w, -len + w * 2], [w * 0.6, 8], [-w * 0.6, 8], [-w, -len + w * 2]]; },
    baton:    function (len, w) { return [[w * 0.6, -len], [w * 0.6, 8], [-w * 0.6, 8], [-w * 0.6, -len]]; },
    syringe:  function (len, w) { return [[0, -len], [w * 0.8, -len + w * 3], [w * 0.5, 8], [-w * 0.5, 8], [-w * 0.8, -len + w * 3]]; },
    cathedral:function (len, w) { return [[0, -len], [w, -len * 0.78], [w * 0.55, -len * 0.4], [w * 0.9, -len * 0.2],
                                          [w * 0.5, 8], [-w * 0.5, 8], [-w * 0.9, -len * 0.2], [-w * 0.55, -len * 0.4], [-w, -len * 0.78]]; },
    snowflake:function (len, w) { return [[0, -len], [w * 0.5, -len + w], [w * 0.5, -len * 0.6], [w * 1.6, -len * 0.42],
                                          [w * 1.6, -len * 0.16], [w * 0.5, -len * 0.02], [w * 0.5, 8], [-w * 0.5, 8],
                                          [-w * 0.5, -len * 0.02], [-w * 1.6, -len * 0.16], [-w * 1.6, -len * 0.42],
                                          [-w * 0.5, -len * 0.6], [-w * 0.5, -len + w]]; }
  };

  function hand(d, role, len, width, fill, withLume) {
    var shape = HAND_SHAPES[d.hand_style] || HAND_SHAPES.baton;
    var pts = shape(len, width).map(function (p) { return [CX + p[0], CY + p[1]]; });
    var grp = g(null, { "data-hand": role, transform: "rotate(0 " + CX + " " + CY + ")" });
    add(grp, poly(pts, fill, "w-dim", { stroke: shade(fill, -0.45), "stroke-width": 0.4 }));
    if (withLume && d.lume_hex) {
      var inner = shape(len - 8, width * 0.42).map(function (p) { return [CX + p[0], CY + p[1] - 3]; });
      add(grp,
        poly(inner, d.lume_hex, "w-bloom", { stroke: d.lume_hex, "stroke-width": 3.4 }),
        poly(inner, d.lume_hex, "w-lume"));
    }
    return grp;
  }

  function secondsHand(d, isChrono) {
    var grp = g(null, { "data-hand": isChrono ? "chrono" : "second",
      transform: "rotate(0 " + CX + " " + CY + ")" });
    add(grp,
      el("rect", { x: CX - 0.7, y: CY - (isChrono ? R_TRACK + 2 : R_TRACK - 2), width: 1.4,
        height: (isChrono ? R_TRACK + 2 : R_TRACK - 2) + 14, fill: d.seconds_hex, class: "w-dim" }),
      el("circle", { cx: CX, cy: CY + 11, r: 3, fill: d.seconds_hex, class: "w-dim" }));
    return grp;
  }

  function gmtHand(d) {
    var fill = d.gmt_hex || d.seconds_hex;
    var grp = g(null, { "data-hand": "gmt", transform: "rotate(0 " + CX + " " + CY + ")" });
    add(grp,
      el("rect", { x: CX - 0.9, y: CY - 58, width: 1.8, height: 66, fill: fill, class: "w-dim" }),
      el("circle", { cx: CX, cy: CY - 54, r: 4.6, fill: "none", stroke: fill, "stroke-width": 1.8, class: "w-dim" }),
      el("circle", { cx: CX, cy: CY - 54, r: 6.6, fill: d.lume_hex || fill, class: "w-bloom" }),
      el("circle", { cx: CX, cy: CY - 54, r: 3.2, fill: d.lume_hex || fill, class: "w-lume" }));
    return grp;
  }

  /* ── assembly ────────────────────────────────────────────────────────── */

  function renderWatch(dial, opts) {
    opts = opts || {};
    var d = {};
    for (var k in dial) d[k] = dial[k];
    if (opts.strapHex) d.strap_hex = opts.strapHex;

    var isChrono = !!(d.subdials && d.subdials.some(function (s) { return s.kind === "seconds"; }));

    /* With no strap there is nothing to fill the space above and below the case,
       so crop the box down to the watch head. */
    var box = opts.strap === false ? "8 40 184 184" : "0 0 200 264";
    var ratio = opts.strap === false ? 1 : 1.32;
    var svg = el("svg", {
      viewBox: box,
      width: opts.size || 200,
      height: Math.round((opts.size || 200) * ratio),
      role: "img",
      "aria-label": opts.label || "Watch illustration",
      "data-tps": d.ticks_per_second,
      "data-chrono": isChrono ? "1" : null,
      "data-beat": d.ticks_per_second
    }, "watch-svg");
    if (opts.className) svg.setAttribute("class", "watch-svg " + opts.className);

    var idx = indices(d);
    add(svg,
      opts.strap === false ? null : strap(d),
      caseBody(d),
      bezel(d),
      dialFace(d),
      movement(d),
      chapterRing(d),
      idx[0],
      idx[1],
      subdials(d),
      dateWindow(d),
      d.gmt_hand ? gmtHand(d) : null,
      hand(d, "hour", 38, 4.6, d.hand_hex, true),
      hand(d, "minute", 53, 3.4, d.hand_hex, true),
      d.seconds_hand ? secondsHand(d, isChrono) : null,
      el("circle", { cx: CX, cy: CY, r: 3.2, fill: shade(d.hand_hex, -0.2), class: "w-dim" })
    );
    return svg;
  }

  LIFEO.renderWatch = renderWatch;
  LIFEO.watchGeometry = { CX: CX, CY: CY, R_CASE: R_CASE, R_DIAL: R_DIAL };
})(window.LIFEO = window.LIFEO || {});
