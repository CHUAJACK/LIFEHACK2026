/* One requestAnimationFrame loop for every dial on the page.
 *
 * Dials are registered when they enter the viewport and dropped when they leave,
 * so a page showing twenty-four watches is only ever animating the handful you
 * can actually see. Mechanical calibres sweep at their stated beat rate; the
 * quartz calibre steps once a second. That difference is the whole point.
 */
(function (LIFEO) {
  "use strict";

  var dials = new Map();     /* svg element -> state */
  var active = new Set();
  var frame = null;
  var order = 0;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  function calm() { return reduced.matches; }

  var observer = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var state = dials.get(entry.target);
      if (!state) return;
      if (entry.isIntersecting) { active.add(entry.target); start(); }
      else active.delete(entry.target);
    });
  }, { rootMargin: "160px" }) : null;

  function q(svg, sel) { return svg.querySelector(sel); }

  function register(svg, opts) {
    opts = opts || {};
    var state = {
      svg: svg,
      hour: q(svg, '[data-hand="hour"]'),
      minute: q(svg, '[data-hand="minute"]'),
      second: q(svg, '[data-hand="second"]'),
      chrono: q(svg, '[data-hand="chrono"]'),
      gmt: q(svg, '[data-hand="gmt"]'),
      subs: Array.prototype.slice.call(svg.querySelectorAll('[data-hand="sub"]')),
      balance: q(svg, "[data-balance]"),
      date: q(svg, ".w-date"),
      tps: parseInt(svg.getAttribute("data-tps"), 10) || 1,
      offsetMinutes: opts.offsetMinutes === undefined ? null : opts.offsetMinutes,
      label: opts.label || svg.getAttribute("aria-label") || "",
      pinned: null,                       /* set by the crown, overrides the clock */
      chronoStart: null,
      chronoElapsed: 0,
      intro: calm() ? 1 : 0,
      /* the opening sweep is staggered across the dials registered together */
      introAt: performance.now() + Math.min(order++ * 45, 520),
      lastMinute: -1,
      lastDate: -1
    };
    dials.set(svg, state);
    if (observer) observer.observe(svg); else active.add(svg);
    draw(state, performance.now());
    start();
    return state;
  }

  function unregister(svg) {
    if (observer && dials.has(svg)) observer.unobserve(svg);
    dials.delete(svg);
    active.delete(svg);
  }

  /* The crown: pin a dial to a chosen time, or hand it back to the clock. */
  function pin(svg, date) {
    var state = dials.get(svg);
    if (!state) return;
    state.pinned = date ? new Date(date.getTime()) : null;
    state.intro = 1;
    draw(state, performance.now());
    start();
  }
  function pinnedTime(svg) {
    var state = dials.get(svg);
    return state && state.pinned ? new Date(state.pinned.getTime()) : null;
  }

  function chronoControl(svg, action) {
    var state = dials.get(svg);
    if (!state || !state.chrono) return null;
    if (action === "start" && state.chronoStart === null) state.chronoStart = performance.now();
    else if (action === "stop" && state.chronoStart !== null) {
      state.chronoElapsed += performance.now() - state.chronoStart;
      state.chronoStart = null;
    } else if (action === "reset") { state.chronoStart = null; state.chronoElapsed = 0; }
    start();
    return state.chronoStart !== null ? "running" : (state.chronoElapsed ? "stopped" : "cleared");
  }
  function chronoElapsed(svg) {
    var s = dials.get(svg);
    if (!s) return 0;
    return s.chronoElapsed + (s.chronoStart === null ? 0 : performance.now() - s.chronoStart);
  }

  function rotate(node, deg, cx, cy) {
    if (node) node.setAttribute("transform", "rotate(" + deg.toFixed(3) + " " + cx + " " + cy + ")");
  }

  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }

  function draw(state, now) {
    var G = LIFEO.watchGeometry;
    var base = state.pinned || new Date();
    var d = base;
    if (state.offsetMinutes !== null) {
      d = new Date(base.getTime() + (base.getTimezoneOffset() + state.offsetMinutes) * 60000);
    }

    var ms = d.getMilliseconds() / 1000;
    var sec = d.getSeconds();
    var min = d.getMinutes();
    var hr = d.getHours();

    /* Quantise the seconds hand to the calibre's beat: 8 per second reads as a
       sweep, 1 per second reads as a step. */
    var beat = state.pinned ? 0 : Math.floor(ms * state.tps) / state.tps;
    var secAngle = (sec + beat) * 6;
    var minAngle = (min + (sec + ms) / 60) * 6;
    var hrAngle = ((hr % 12) + min / 60 + sec / 3600) * 30;

    if (state.intro < 1) {
      /* a dial can never be left parked at twelve: if the sweep never got a frame,
         start it from this one */
      if (state.introAt === null) state.introAt = now;
      var p = Math.max(0, Math.min(1, (now - state.introAt) / 620));
      state.intro = p;
      var e = easeOut(p);
      hrAngle *= e; minAngle *= e; secAngle *= e;
    }

    rotate(state.hour, hrAngle, G.CX, G.CY);
    rotate(state.minute, minAngle, G.CX, G.CY);
    rotate(state.second, secAngle, G.CX, G.CY);

    if (state.gmt) {
      var utc = new Date(d.getTime() + d.getTimezoneOffset() * 60000);
      rotate(state.gmt, ((utc.getHours() + utc.getMinutes() / 60) / 24) * 360 * state.intro, G.CX, G.CY);
    }

    if (state.chrono) {
      var el = chronoElapsed(state.svg) / 1000;
      rotate(state.chrono, (el % 60) * 6 * state.intro, G.CX, G.CY);
    }

    state.subs.forEach(function (sub) {
      var cx = parseFloat(sub.getAttribute("data-cx"));
      var cy = parseFloat(sub.getAttribute("data-cy"));
      var kind = sub.getAttribute("data-sub");
      var a = 0;
      if (kind === "seconds") a = secAngle;                     /* running seconds keeps running */
      else if (kind === "minutes30") a = ((chronoElapsed(state.svg) / 60000) % 30) * 12;
      else if (kind === "hours12") a = ((chronoElapsed(state.svg) / 3600000) % 12) * 30;
      rotate(sub, a * state.intro, cx, cy);
    });

    if (state.balance && !calm()) {
      var bx = parseFloat(state.balance.getAttribute("data-cx"));
      var by = parseFloat(state.balance.getAttribute("data-cy"));
      rotate(state.balance, 34 * Math.sin(now / 1000 * Math.PI * state.tps), bx, by);
    }

    if (state.date && d.getDate() !== state.lastDate) {
      state.lastDate = d.getDate();
      state.date.textContent = String(state.lastDate);
    }
    if (min !== state.lastMinute) {
      state.lastMinute = min;
      var hh = ("0" + hr).slice(-2), mm = ("0" + min).slice(-2);
      state.svg.setAttribute("aria-label", state.label.replace(/\s*—\s*showing.*$/, "") +
        " — showing " + hh + ":" + mm);
    }
  }

  function tick() {
    /* Read the clock here rather than trusting the frame's own timestamp: the two
       are not always on the same timebase, and every dial's opening sweep is
       measured against performance.now(). */
    var now = performance.now();
    frame = null;
    var moving = false;
    active.forEach(function (svg) {
      var state = dials.get(svg);
      if (!state) return;
      draw(state, now);
      /* a dial only stops needing frames once it is pinned to a fixed time and has
         nothing else running on it */
      if (state.intro < 1 || state.balance || state.chronoStart !== null || !state.pinned) moving = true;
    });
    if (moving) start();
  }

  function start() {
    if (frame === null && !document.hidden && active.size) {
      frame = requestAnimationFrame(tick);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (frame) cancelAnimationFrame(frame); frame = null; }
    else start();
  });
  reduced.addEventListener("change", start);

  LIFEO.clock = {
    register: register,
    unregister: unregister,
    pin: pin,
    pinnedTime: pinnedTime,
    chrono: chronoControl,
    chronoElapsed: chronoElapsed,
    reducedMotion: calm,
    /* Drop every dial on the page - used before a grid is re-rendered. */
    clear: function (root) {
      (root || document).querySelectorAll(".watch-svg").forEach(unregister);
    }
  };
})(window.LIFEO = window.LIFEO || {});
