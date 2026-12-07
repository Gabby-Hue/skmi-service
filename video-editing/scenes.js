/* Adegan ilustrasi yang digambar di canvas. Tiap fungsi menerima (c, w, h, p): p = kemajuan adegan 0..1.
   Komposisi dihitung dari w dan h, jadi objek utama tetap terbingkai di 16:9, 1:1, maupun 9:16. */
window.SCENES = (function () {
  "use strict";
  var rnd = function (n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  function rect(c, f, x, y, w, h) { c.fillStyle = f; c.fillRect(x, y, w, h); }
  function circ(c, f, x, y, r) { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }
  function poly(c, f, a) { c.fillStyle = f; c.beginPath(); for (var i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); c.fill(); }
  function line(c, s, lw, a) { c.strokeStyle = s; c.lineWidth = lw; c.beginPath(); for (var i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.stroke(); }
  function grad(c, h, stops) { var g = c.createLinearGradient(0, 0, 0, h); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }

  function plant(c, w, h, p, night) {
    var s = Math.min(w, h), b = h * 0.8, cx = w * 0.5 - p * s * 0.08, dark = night ? "#15233f" : "#3a3350", mid = night ? "#22365c" : "#5b4866";
    for (var i = 0; i < 9; i++) rect(c, night ? "#1b2c4d" : "#a5677a", w * (i / 8) - s * 0.1 - p * s * 0.03, b - s * (0.1 + rnd(i) * 0.12), s * 0.2, s);
    for (i = 0; i < 2; i++) {
      var x = cx + s * (0.2 + i * 0.16), top = b - s * (0.56 - i * 0.08);
      poly(c, mid, [x, top, x + s * 0.055, top, x + s * 0.075, b, x - s * 0.02, b]);
      rect(c, "#e8604c", x + s * 0.001, top + s * 0.04, s * 0.056, s * 0.03);
      for (var k = 0; k < 7; k++) { var q = (k / 7 + p * 0.35) % 1; c.globalAlpha = (1 - q) * 0.5; circ(c, night ? "#6f83a8" : "#ffe3c9", x + s * 0.03 + q * s * 0.42, top - q * s * 0.22, s * (0.02 + q * 0.09)); }
      c.globalAlpha = 1;
    }
    for (i = 0; i < 4; i++) { var rx = cx - s * 0.52 + i * s * 0.17; poly(c, dark, [rx, b, rx, b - s * 0.3, rx + s * 0.17, b - s * 0.21, rx + s * 0.17, b]); }
    rect(c, dark, cx + s * 0.15, b - s * 0.17, s * 0.4, s * 0.2);
    for (i = 0; i < 12; i++) if (!night || rnd(i + 3) < p * 1.5 + 0.1) rect(c, night ? "#ffd873" : "#f7b267", cx - s * 0.49 + i * s * 0.085, b - s * 0.1, s * 0.045, s * 0.045);
    rect(c, night ? "#101b31" : "#2b2740", 0, b, w, h);
  }

  return {
    fajar: { name: "Pabrik pagi", draw: function (c, w, h, p) {
      var s = Math.min(w, h);
      rect(c, grad(c, h, [[0, "#3f5f9c"], [0.45, "#f08a6c"], [0.8, "#ffd08a"]]), 0, 0, w, h);
      circ(c, "#fff0b8", w * 0.36, h * 0.72 - p * h * 0.3, s * 0.13);
      plant(c, w, h, p, false);
    } },
    las: { name: "Pengelasan", draw: function (c, w, h, p) {
      var s = Math.min(w, h), x = w * 0.56, y = h * 0.6, fl = 0.75 + 0.25 * Math.sin(p * 190);
      rect(c, "#1c2b3c", 0, 0, w, h);
      for (var i = 0; i < 6; i++) rect(c, "#26394e", w * i / 5 - s * 0.03, 0, s * 0.05, h);
      var g = c.createRadialGradient(x, y, 0, x, y, s * 0.95); g.addColorStop(0, "rgba(110,200,255," + fl * 0.85 + ")"); g.addColorStop(1, "rgba(60,140,220,0)");
      rect(c, g, 0, 0, w, h);
      rect(c, "#5c6b78", 0, y + s * 0.02, w, s * 0.07); rect(c, "#3b4854", 0, y + s * 0.09, w, h);
      poly(c, "#274b6d", [x - s * 0.62, h, x - s * 0.58, y - s * 0.1, x - s * 0.4, y - s * 0.2, x - s * 0.24, y - s * 0.12, x - s * 0.2, h]);
      c.lineCap = c.lineJoin = "round"; line(c, "#31608a", s * 0.1, [x - s * 0.34, y - s * 0.08, x - s * 0.2, y + s * 0.06, x - s * 0.08, y - s * 0.02]);
      circ(c, "#c98a45", x - s * 0.08, y - s * 0.02, s * 0.055); line(c, "#d8dde0", s * 0.014, [x - s * 0.07, y - s * 0.03, x, y + s * 0.01]);
      circ(c, "#e5a93c", x - s * 0.37, y - s * 0.31, s * 0.13); poly(c, "#2b3038", [x - s * 0.4, y - s * 0.38, x - s * 0.23, y - s * 0.34, x - s * 0.22, y - s * 0.18, x - s * 0.36, y - s * 0.17]);
      poly(c, "#8fe0ff", [x - s * 0.33, y - s * 0.32, x - s * 0.235, y - s * 0.3, x - s * 0.235, y - s * 0.26, x - s * 0.33, y - s * 0.275]);
      for (i = 0; i < 46; i++) { var q = (rnd(i) + p * (3 + rnd(i + 50) * 3)) % 1, a = -Math.PI * rnd(i + 90), d = s * (0.2 + rnd(i + 7) * 0.4) * q, sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d + q * q * s * 0.35; line(c, q < 0.4 ? "#fff6cf" : "#ffab3d", s * 0.007, [sx, sy, sx + Math.cos(a) * s * 0.025, sy + Math.sin(a) * s * 0.02 + q * s * 0.02]); }
      circ(c, "#fff", x, y, s * 0.035 * fl);
    } },
    drone: { name: "Drone lahan", draw: function (c, w, h, p) {
      var s = Math.min(w, h);
      rect(c, "#b98a56", 0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-0.35 + p * 0.22); var z = 1.15 - p * 0.18; c.scale(z, z);
      rect(c, "#6f9150", -s * 3, -s * 3, s * 2.35, s * 6); rect(c, "#c99c68", -s * 0.62, -s * 3, s * 0.06, s * 6);
      rect(c, "#8b8f92", s * 0.56, -s * 3, s * 0.22, s * 6); for (var i = -8; i < 9; i++) rect(c, "#f3ead0", s * 0.66, i * s * 0.2 - p * s * 0.02, s * 0.015, s * 0.09);
      rect(c, "#a47643", -s * 0.5, -s * 0.46, s * 0.96, s * 0.92);
      for (var a = 0; a < 5; a++) for (var b = 0; b < 4; b++) { var x = -s * 0.42 + a * s * 0.19, y = -s * 0.36 + b * s * 0.22; rect(c, "#6d4c2a", x + s * 0.02, y + s * 0.02, s * 0.085, s * 0.085); rect(c, "#d9dad6", x, y, s * 0.085, s * 0.085); rect(c, "#9da1a1", x + s * 0.025, y + s * 0.025, s * 0.035, s * 0.035); }
      for (b = 0; b < 4; b++) rect(c, "#d9dad6", -s * 0.42, -s * 0.327 + b * s * 0.22, s * 0.8 * Math.min(1, Math.max(0, p * 2.4 - b * 0.35)), s * 0.018);
      var ty = s * 0.8 - p * s * 1.5; rect(c, "rgba(40,30,20,.35)", s * 0.71, ty + s * 0.02, s * 0.075, s * 0.18); rect(c, "#f2b632", s * 0.69, ty, s * 0.075, s * 0.05); rect(c, "#e9e4d6", s * 0.69, ty + s * 0.055, s * 0.075, s * 0.125);
      c.restore();
    } },
    crane: { name: "Pemasangan baja", draw: function (c, w, h, p) {
      var s = Math.min(w, h), b = h * 0.9, x = w * 0.5, lw = s * 0.022;
      rect(c, grad(c, h, [[0, "#4d9bd6"], [1, "#d6ecf5"]]), 0, 0, w, h);
      for (var i = 0; i < 4; i++) { var cx = (rnd(i) * 1.4 - 0.2 + p * 0.05) * w, cy = h * (0.1 + i * 0.12); circ(c, "#fff", cx, cy, s * 0.06); circ(c, "#fff", cx + s * 0.07, cy + s * 0.01, s * 0.08); circ(c, "#fff", cx + s * 0.16, cy + s * 0.02, s * 0.055); }
      for (i = 0; i < 4; i++) line(c, "#a8452f", lw, [x - s * 0.42 + i * s * 0.19, b, x - s * 0.42 + i * s * 0.19, b - s * 0.5]);
      for (i = 1; i < 4; i++) line(c, "#c65a3c", lw, [x - s * 0.43, b - i * s * 0.165, x + s * (i === 3 ? -0.04 : 0.16), b - i * s * 0.165]);
      var mx = x + s * 0.33, top = b - s * 0.78; line(c, "#f2b632", lw, [mx, b, mx, top - s * 0.08]); line(c, "#f2b632", lw * 0.8, [mx + s * 0.13, top, x - s * 0.46, top]); line(c, "#d69a1c", lw * 0.35, [mx + s * 0.13, top, mx, top - s * 0.08, x - s * 0.4, top]);
      for (i = 0; i < 9; i++) line(c, "#d69a1c", lw * 0.35, [mx - lw / 2, b - i * s * 0.085, mx + lw / 2, b - (i + 1) * s * 0.085]);
      var lx = x + s * 0.06 + Math.sin(p * 9) * s * 0.012, ly = top + s * (0.06 + p * 0.22); line(c, "#333", s * 0.005, [x + s * 0.06, top, lx, ly]); line(c, "#333", s * 0.005, [lx - s * 0.09, ly + s * 0.05, lx, ly, lx + s * 0.09, ly + s * 0.05]); rect(c, "#c65a3c", lx - s * 0.11, ly + s * 0.05, s * 0.22, lw);
      rect(c, "#7d6a52", 0, b, w, h);
    } },
    pekerja: { name: "Wawancara", draw: function (c, w, h, p) {
      var s = Math.min(w, h), x = w * 0.5, y = h * 0.5 + Math.sin(p * 8) * s * 0.004;
      rect(c, grad(c, h, [[0, "#3f7d78"], [1, "#234a50"]]), 0, 0, w, h);
      for (var i = 0; i < 16; i++) { c.globalAlpha = 0.28; circ(c, i % 3 ? "#ffcf7a" : "#9fe3d4", (rnd(i) * 1.2 - 0.1) * w - p * s * 0.05, rnd(i + 20) * h * 0.75, s * (0.03 + rnd(i + 40) * 0.07)); } c.globalAlpha = 1;
      poly(c, "#2f4f7d", [x - s * 0.36, h, x - s * 0.33, y + s * 0.3, x - s * 0.1, y + s * 0.17, x + s * 0.1, y + s * 0.17, x + s * 0.33, y + s * 0.3, x + s * 0.36, h]);
      poly(c, "#ff8d2e", [x - s * 0.27, h, x - s * 0.24, y + s * 0.235, x - s * 0.1, y + s * 0.17, x, y + s * 0.33, x + s * 0.1, y + s * 0.17, x + s * 0.24, y + s * 0.235, x + s * 0.27, h]);
      rect(c, "#f0f3d0", x - s * 0.2, y + s * 0.25, s * 0.05, s); rect(c, "#f0f3d0", x + s * 0.15, y + s * 0.25, s * 0.05, s);
      rect(c, "#a86f4a", x - s * 0.06, y + s * 0.06, s * 0.12, s * 0.16); c.fillStyle = "#c1845a"; c.beginPath(); c.ellipse(x, y - s * 0.02, s * 0.125, s * 0.16, 0, 0, 7); c.fill();
      var blink = p % 0.3 < 0.02 ? 0.002 : 0.014; c.fillStyle = "#2a2220"; [-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(x + d * s * 0.048, y - s * 0.03, s * 0.012, s * blink, 0, 0, 7); c.fill(); });
      c.fillStyle = "#7a3a30"; c.beginPath(); c.ellipse(x, y + s * 0.065, s * 0.035, s * (0.006 + 0.014 * Math.abs(Math.sin(p * 46))), 0, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - s * 0.075, s * 0.15, Math.PI, 0); c.fill(); rect(c, "#e4e7e8", x - s * 0.18, y - s * 0.085, s * 0.36, s * 0.026); rect(c, "#e4e7e8", x - s * 0.02, y - s * 0.225, s * 0.04, s * 0.14);
    } },
    malam: { name: "Pabrik malam", draw: function (c, w, h, p) {
      rect(c, grad(c, h, [[0, "#0e1a36"], [0.8, "#36558c"]]), 0, 0, w, h);
      for (var i = 0; i < 40; i++) circ(c, "#dfe8ff", rnd(i) * w, rnd(i + 60) * h * 0.5, Math.min(w, h) * 0.003);
      circ(c, "#f4edcf", w * 0.25, h * 0.2, Math.min(w, h) * 0.06);
      plant(c, w, h, p, true);
    } }
  };
})();
