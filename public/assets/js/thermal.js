/* ---------------------------------------------------------------
   The front-page header behaves like a small thermal camera. A few
   warm bodies drift across the sensor; the visitor's cursor is one
   more heat source and leaves a trail that spreads and cools.

   The heat field is computed on a small grid and drawn into a tiny
   canvas; the browser scales it up with smoothing, which gives the
   soft look of a thermal image for free.

   Decoration only. If anything here fails, the header keeps its
   dark background and all its text.
   --------------------------------------------------------------- */

(function () {
  "use strict";

  var hero = document.getElementById("hero");
  var canvas = document.getElementById("thermal");
  if (!hero || !canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var readout = document.getElementById("thermal-temp");
  var reduced = window.matchMedia &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Colour ramp, cold to hot, in the event-camera colours of the rest of
  // the site: night blue, deep blue, positive-event blue, periwinkle,
  // violet, pink, negative-event red, then a pale pink for the hottest spots.
  var STOPS = [
    [0.00, [12, 20, 38]],
    [0.20, [23, 52, 112]],
    [0.36, [47, 138, 224]],
    [0.50, [122, 134, 255]],
    [0.63, [173, 108, 240]],
    [0.76, [226, 85, 159]],
    [0.88, [255, 74, 107]],
    [1.00, [255, 214, 222]]
  ];
  var LUT = new Uint8ClampedArray(256 * 3);
  (function () {
    for (var i = 0; i < 256; i++) {
      var v = i / 255, k = 0;
      while (k < STOPS.length - 2 && v > STOPS[k + 1][0]) k++;
      var a = STOPS[k], b = STOPS[k + 1];
      var t = (v - a[0]) / (b[0] - a[0]);
      for (var c = 0; c < 3; c++) LUT[i * 3 + c] = a[1][c] + (b[1][c] - a[1][c]) * t;
    }
  })();

  var T_MIN = 18, T_MAX = 37;   // what the colour bar in the corner says

  // Warm bodies: centre, drift amplitude and speed (fractions of the
  // header), radius (fraction of the height) and peak heat. Kept mostly
  // on the right, so the text column stays cool and readable.
  var bodies = [
    { cx: .76, cy: .45, ax: .12, ay: .18, fx: .00013, fy: .00021, ph: 0, r: .34, h: .78 },
    { cx: .58, cy: .78, ax: .16, ay: .10, fx: .00019, fy: .00011, ph: 2, r: .24, h: .55 },
    { cx: .92, cy: .20, ax: .06, ay: .14, fx: .00009, fy: .00017, ph: 4, r: .22, h: .60 },
    { cx: .30, cy: .95, ax: .20, ay: .06, fx: .00011, fy: .00023, ph: 1, r: .20, h: .30 }
  ];

  var GW = 128, GH = 48;        // grid size; GH follows the header's shape
  var trail, next, field, img;
  var W = 0, H = 0;
  var ptr = { x: 0, y: 0, on: false };
  var raf = null;

  function size() {
    var r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    GH = Math.max(24, Math.round(GW * H / Math.max(W, 1)));
    canvas.width = GW;
    canvas.height = GH;
    trail = new Float32Array(GW * GH);
    next = new Float32Array(GW * GH);
    field = new Float32Array(GW * GH);
    img = ctx.createImageData(GW, GH);
  }

  // The cursor trail spreads to its neighbours and cools a little at
  // every frame.
  function diffuse() {
    for (var y = 0; y < GH; y++) {
      for (var x = 0; x < GW; x++) {
        var i = y * GW + x;
        var n = y > 0 ? trail[i - GW] : trail[i];
        var s = y < GH - 1 ? trail[i + GW] : trail[i];
        var w = x > 0 ? trail[i - 1] : trail[i];
        var e = x < GW - 1 ? trail[i + 1] : trail[i];
        next[i] = (trail[i] * 0.6 + (n + s + w + e) * 0.1) * 0.975;
      }
    }
    var t = trail; trail = next; next = t;
  }

  function deposit() {
    if (!ptr.on) return;
    var gx = ptr.x / W * GW, gy = ptr.y / H * GH;
    var R = 3.2;
    for (var y = Math.max(0, gy - R * 2 | 0); y < Math.min(GH, gy + R * 2 + 1); y++) {
      for (var x = Math.max(0, gx - R * 2 | 0); x < Math.min(GW, gx + R * 2 + 1); x++) {
        var d2 = (x - gx) * (x - gx) + (y - gy) * (y - gy);
        trail[y * GW + x] += 0.16 * Math.exp(-d2 / (R * R));
      }
    }
  }

  function compose(t) {
    var aspect = W / Math.max(H, 1);
    for (var y = 0; y < GH; y++) {
      var v = y / GH;
      for (var x = 0; x < GW; x++) {
        var u = x / GW, heat = 0.04;
        for (var b = 0; b < bodies.length; b++) {
          var o = bodies[b];
          var bx = o.cx + o.ax * Math.sin(t * o.fx + o.ph);
          var by = o.cy + o.ay * Math.sin(t * o.fy + o.ph * 1.3);
          var dx = (u - bx) * aspect, dy = v - by;
          heat += o.h * Math.exp(-(dx * dx + dy * dy) / (o.r * o.r));
        }
        field[y * GW + x] = heat;
      }
    }
  }

  function draw() {
    var data = img.data;
    for (var i = 0, n = GW * GH; i < n; i++) {
      var v = field[i] + trail[i];
      v = v / (1 + v * 0.35);                       // soft ceiling, no hard clip
      v += (Math.random() - 0.5) * 0.012;           // a touch of sensor noise
      var k = Math.max(0, Math.min(255, v * 255 | 0)) * 3;
      data[i * 4] = LUT[k];
      data[i * 4 + 1] = LUT[k + 1];
      data[i * 4 + 2] = LUT[k + 2];
      data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    if (readout) {
      if (ptr.on) {
        var gx = Math.min(GW - 1, ptr.x / W * GW | 0), gy = Math.min(GH - 1, ptr.y / H * GH | 0);
        var hv = field[gy * GW + gx] + trail[gy * GW + gx];
        hv = hv / (1 + hv * 0.35);
        readout.textContent = (T_MIN + Math.min(1, hv) * (T_MAX - T_MIN)).toFixed(1);
      } else {
        readout.textContent = "--.-";
      }
    }
  }

  function frame(t) {
    diffuse();
    deposit();
    compose(t);
    draw();
    raf = requestAnimationFrame(frame);
  }

  size();
  if (reduced) {
    compose(20000);
    draw();
    window.addEventListener("resize", function () { size(); compose(20000); draw(); });
    return;
  }

  hero.addEventListener("pointermove", function (ev) {
    var r = hero.getBoundingClientRect();
    ptr.x = ev.clientX - r.left;
    ptr.y = ev.clientY - r.top;
    ptr.on = true;
  });
  hero.addEventListener("pointerleave", function () { ptr.on = false; });

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(size, 150);
  });

  // Only animate while the header is on screen and the tab is visible.
  var onScreen = true;
  function sync() {
    if (onScreen && !document.hidden) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      sync();
    }).observe(hero);
  }
  document.addEventListener("visibilitychange", sync);
  sync();
})();
