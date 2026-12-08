/*
  Muai panas jalur pipa: portal bidang (3 derajat bebas per titik), metode kekakuan.
  Pipa 6 inci schedule 40 baja karbon, kedua ujung dijepit, jalur utama 40 m.
  Faktor konsentrasi tegangan dan kelenturan elbow tidak dihitung. Satuan: N, mm.
*/
(function (root) {
  "use strict";
  var E = 2e5, A = 3600, I = 1.17e7, Z = 1.39e5, AL = 11.7e-6, T0 = 30, BATAS = 207;

  function solve(K, f) {
    var n = f.length, i, j, k, m, t, c;
    for (i = 0; i < n; i++) {
      for (j = i + 1, m = i; j < n; j++) if (Math.abs(K[j][i]) > Math.abs(K[m][i])) m = j;
      t = K[i]; K[i] = K[m]; K[m] = t;
      t = f[i]; f[i] = f[m]; f[m] = t;
      for (j = i + 1; j < n; j++) {
        c = K[j][i] / K[i][i];
        if (!c) continue;
        for (k = i; k < n; k++) K[j][k] -= c * K[i][k];
        f[j] -= c * f[i];
      }
    }
    for (i = n - 1; i >= 0; i--) {
      for (j = i + 1; j < n; j++) f[i] -= K[i][j] * f[j];
      f[i] /= K[i][i];
    }
    return f;
  }

  function jalur(tipe, kaki) {
    var c = tipe === "lurus" ? [[0, 0], [40, 0]]
      : tipe === "belok" ? [[0, 0], [40, 0], [40, kaki]]
      : [[0, 0], [17.5, 0], [17.5, kaki], [22.5, kaki], [22.5, 0], [40, 0]];
    var pts = [[0, 0]], corner = [0], guide = [], i, j;
    for (i = 1; i < c.length; i++) {
      var a = c[i - 1], b = c[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L / 2));
      for (j = 1; j <= n; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
      corner.push(pts.length - 1);
    }
    /* Pengarah samping di jalur utama: pipa hanya boleh bergeser searah sumbunya */
    pts.forEach(function (p, k) {
      if (p[1] !== 0 || !k || k === pts.length - 1) return;
      if (tipe === "lurus" || (tipe === "belok" ? p[0] <= 28 : p[0] <= 12 || p[0] >= 28)) guide.push(k);
    });
    return { pts: pts, corner: corner, guide: guide };
  }

  function hitung(tipe, T, kaki) {
    var g = jalur(tipe, kaki), n = g.pts.length * 3, K = [], f = [], els = [], dT = T - T0, i, j, m, t, e;
    for (i = 0; i < n; i++) { K.push(new Array(n).fill(0)); f.push(0); }
    for (e = 0; e < g.pts.length - 1; e++) {
      var a = g.pts[e], b = g.pts[e + 1];
      var dx = (b[0] - a[0]) * 1000, dy = (b[1] - a[1]) * 1000, L = Math.hypot(dx, dy), c = dx / L, s = dy / L;
      var x = (E * A) / L, p = (12 * E * I) / (L * L * L), q = (6 * E * I) / (L * L), r = (4 * E * I) / L, h = r / 2;
      var k = [[x, 0, 0, -x, 0, 0], [0, p, q, 0, -p, q], [0, q, r, 0, -q, h], [-x, 0, 0, x, 0, 0], [0, -p, -q, 0, p, -q], [0, q, h, 0, -q, r]];
      var R = [[c, s, 0, 0, 0, 0], [-s, c, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, c, s, 0], [0, 0, 0, -s, c, 0], [0, 0, 0, 0, 0, 1]];
      var kr = [], ft = E * A * AL * dT;
      for (i = 0; i < 6; i++) {
        kr.push([]);
        for (j = 0; j < 6; j++) { for (t = 0, m = 0; m < 6; m++) t += k[i][m] * R[m][j]; kr[i].push(t); }
      }
      for (i = 0; i < 6; i++) {
        for (j = 0; j < 6; j++) { for (t = 0, m = 0; m < 6; m++) t += R[m][i] * kr[m][j]; K[e * 3 + i][e * 3 + j] += t; }
        f[e * 3 + i] += -ft * R[0][i] + ft * R[3][i];
      }
      els.push({ e: e, kr: kr, ft: ft });
    }
    [0, 1, 2, n - 3, n - 2, n - 1].concat(g.guide.map(function (v) { return v * 3 + 1; })).forEach(function (d) {
      for (i = 0; i < n; i++) { K[d][i] = 0; K[i][d] = 0; }
      K[d][d] = 1; f[d] = 0;
    });
    var u = solve(K, f), max = 0, at = 0, sig = [], F = 0;
    els.forEach(function (o) {
      var q = o.kr.map(function (row) { for (t = 0, m = 0; m < 6; m++) t += row[m] * u[o.e * 3 + m]; return t; });
      q[0] += o.ft; q[3] -= o.ft;
      var s1 = Math.abs(q[0]) / A + Math.abs(q[2]) / Z, s2 = Math.abs(q[3]) / A + Math.abs(q[5]) / Z;
      sig.push([s1, s2]);
      if (s1 > max) { max = s1; at = o.e; }
      if (s2 > max) { max = s2; at = o.e + 1; }
      F = Math.hypot(q[3], q[4]); /* elemen terakhir: gaya ke pompa */
    });
    return { pts: g.pts, corner: g.corner, guide: g.guide, u: u, sig: sig, max: max, at: at, F: F / 1000, dL: AL * dT * 40000, batas: BATAS };
  }

  root.Pipa = { hitung: hitung };
  if (typeof module !== "undefined") module.exports = root.Pipa;
})(typeof window !== "undefined" ? window : globalThis);
