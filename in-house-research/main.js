(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var num = function (n, d) { return n.toFixed(d).replace(".", ","); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- 1. Uji batang terjepit satu ujung ---------- */
  // E dan batas dalam MPa, massa jenis dalam kg/mm3. Batas = leleh untuk logam, patah untuk plastik.
  var MAT = {
    baja: { n: "Baja", E: 205000, lim: 250, rho: 7.85e-6 },
    alu: { n: "Aluminium", E: 69000, lim: 240, rho: 2.7e-6 },
    pla: { n: "Plastik cetak 3D", E: 3000, lim: 45, rho: 1.24e-6, snap: true }
  };
  var L = 300, B = 40, G = 9.81, GOAL = { kg: 50, mm: 8, w: 0.6 };
  var mat = "baja", t = 8, load = 0, broken = false, running = false, trials = [], path = [], best = null;
  var mass = function (m, h) { return L * B * h * MAT[m].rho; };
  var stress = function (kg, h) { return 6 * kg * G * L / (B * h * h); };
  var capacity = function (m, h) { return MAT[m].lim * B * h * h / (6 * G * L); };
  // Setelah leleh, logam melentur jauh lebih cepat (pendekatan sederhana untuk ilustrasi)
  function bend(kg, m, h) {
    var d = 4 * kg * G * L * L * L / (MAT[m].E * B * h * h * h), c = capacity(m, h);
    return kg > c && !MAT[m].snap ? d * (1 + 5 * (kg / c - 1)) : d;
  }
  Object.keys(MAT).forEach(function (k) { $("mat").insertAdjacentHTML("beforeend", '<label><input type="radio" name="mat" value="' + k + '"' + (k === mat ? " checked" : "") + "><span>" + MAT[k].n + "</span></label>"); });

  var X0 = 92, Y0 = 118, PX = 1.55;
  function heat(r) { r = clamp(r, 0, 1); return "hsl(" + Math.round(235 * (1 - r)) + " " + Math.round(75 + r * 10) + "% " + (r > 0.6 && r < 0.9 ? 47 : 44) + "%)"; }
  function rig() {
    var len = L * PX, h = t * PX * 1.6, real = bend(load, mat, t), d = Math.min(real * PX, 165), r = stress(load, t) / MAT[mat].lim, n = 36, rows = 6, s = "", i, j;
    s += '<path class="ghost" d="M' + X0 + " " + (Y0 - h / 2) + "h" + len + "v" + h + "h" + -len + '"/>';
    var y = function (u) { return broken && MAT[mat].snap ? (u < 0.07 ? 0 : 34 + (u - 0.07) * 220) : d * (3 * u * u - u * u * u) / 2; };
    for (i = 0; i < n; i++) for (j = 0; j < rows; j++) {
      if (i === 2 && broken && MAT[mat].snap) continue; // celah patahan
      var a = i / n, b = (i + 1) / n, q = Math.abs((j + 0.5) / rows * 2 - 1), xa = X0 + a * len, xb = X0 + b * len + 0.6, ya = Y0 + y(a) - h / 2 + h * j / rows, yb = Y0 + y(b) - h / 2 + h * j / rows, dy = h / rows + 0.6;
      s += '<path fill="' + (broken && MAT[mat].snap ? "hsl(235 75% 44%)" : heat(r * (1 - a) * q)) + '" d="M' + xa.toFixed(1) + " " + ya.toFixed(1) + "L" + xb.toFixed(1) + " " + yb.toFixed(1) + "v" + dy.toFixed(1) + "L" + xa.toFixed(1) + " " + (ya + dy).toFixed(1) + 'Z"/>';
    }
    s += '<path class="wall" d="M30 20H' + X0 + 'V250H30Z"/>';
    var ex = X0 + len - 12, ey = Y0 + y(1) + h / 2, wy = Math.min(ey + 22, 326);
    if (load || running) s += '<path class="wire" d="M' + ex + " " + ey + "V" + wy + '"/><path class="wt" d="M' + (ex - 42) + " " + wy + "h84l8 62h-100z\"/><text class=\"wt-t\" x=\"" + ex + '" y="' + (wy + 39) + '">' + Math.round(load) + " kg</text>";
    if (load && !(broken && MAT[mat].snap)) s += '<path class="dim" d="M' + (X0 + len + 24) + " " + Y0 + "v" + d + "m-9 0h18m-18 " + -d + 'h18"/><text x="' + (X0 + len + 78) + '" y="' + (Y0 + d / 2 + 8) + '">' + num(real, 1) + " mm</text>";
    $("rig").innerHTML = s;
  }
  function curve() {
    var all = trials.map(function (x) { return x.path; }).concat([path]), mx = 20, my = 60;
    all.forEach(function (p) { p.forEach(function (q) { mx = Math.max(mx, q[0]); my = Math.max(my, q[1]); }); });
    mx = Math.min(mx, 80); my = Math.ceil(my / 20) * 20;
    var x = function (v) { return 40 + Math.min(v, mx) / mx * 345; }, y = function (v) { return 240 - v / my * 225; }, s = "";
    s += '<rect class="box" x="40" y="15" width="' + (x(GOAL.mm) - 40) + '" height="' + (y(GOAL.kg) - 15) + '"/>';
    for (var k = 0; k <= my; k += my > 120 ? 50 : 20) s += '<path class="gr" d="M40 ' + y(k) + 'H385"/><text x="32" y="' + (y(k) + 5) + '" text-anchor="end">' + k + "</text>";
    for (k = 0; k <= mx; k += mx > 40 ? 20 : 5) s += '<text x="' + x(k) + '" y="260" text-anchor="middle">' + k + "</text>";
    s += '<path class="ax" d="M40 15V240H385"/>';
    all.forEach(function (p, i) { if (p.length > 1) s += '<path class="' + (i === all.length - 1 ? "now" : "old") + '" d="M' + p.map(function (q) { return x(q[0]).toFixed(1) + " " + y(q[1]).toFixed(1); }).join("L") + '"/>'; });
    if (broken && path.length) { var e = path[path.length - 1], cx = x(e[0]), cy = y(e[1]); s += '<path class="x" d="M' + (cx - 7) + " " + (cy - 7) + "l14 14m0 -14l-14 14\"/>"; }
    $("curve").innerHTML = s;
  }
  function marks(o) { Array.from($("goals").children).forEach(function (li) { var v = o ? o[li.dataset.g] : null; li.className = v == null ? "" : v ? "yes" : "no"; }); }
  function spec() {
    t = +$("t").value; load = 0; broken = false; path = []; marks(null);
    $("o-t").textContent = t + " mm"; $("t").setAttribute("aria-valuetext", t + " mm"); $("o-m").textContent = num(mass(mat, t), 2) + " kg";
    rig(); curve();
  }
  function lock(v) { running = v; ["go", "break", "t"].forEach(function (id) { $(id).disabled = v; }); document.querySelectorAll("[name=mat]").forEach(function (r) { r.disabled = v; }); }
  function finish(toBreak, btn) {
    var w = mass(mat, t), cap = capacity(mat, t), d50 = bend(GOAL.kg, mat, t), g = { kuat: cap >= GOAL.kg, ringan: w <= GOAL.w + 1e-9 }, name = MAT[mat].n + " " + t + " mm";
    g.lentur = g.kuat && d50 <= GOAL.mm;
    var pass = g.kuat && g.lentur && g.ringan, how = MAT[mat].snap ? "patah" : "bengkok permanen", msg;
    var res = pass ? "Lolos" : !g.kuat ? (MAT[mat].snap ? "Patah" : "Bengkok") + " di " + Math.round(cap) + " kg" : !g.lentur ? "Terlalu lentur" : "Terlalu berat";
    trials.push({ path: path, name: name, w: w, pass: pass }); path = path.slice();
    if (pass && (!best || w < best.w)) best = { name: name, w: w };
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + trials.length + "</td><td>" + name + "</td><td>" + num(w, 2) + " kg</td><td>" + (g.kuat ? num(d50, 1) + " mm" : "tidak tercapai") + '</td><td class="' + (pass ? "yes" : "no") + '">' + res + "</td>";
    if (trials.length === 1) $("trials").textContent = "";
    $("trials").prepend(tr);
    marks(g);
    if (toBreak) msg = broken ? "Batang " + how + " di " + Math.round(cap) + " kg, " + num(cap / GOAL.kg, 1) + " kali beban yang diminta." : "Belum rusak sampai 400 kg. Alat uji ini berhenti di sana.";
    else if (pass) msg = "Ketiga syarat terpenuhi. Bisa lebih ringan lagi? Coba kurangi tebalnya.";
    else if (!g.kuat) msg = "Batang " + how + " di " + Math.round(cap) + " kg. Tambah tebalnya atau ganti bahan.";
    else if (!g.lentur && MAT[mat].snap) msg = "Kuat, tetapi melentur " + num(d50, 1) + " mm. Plastik ini kurang kaku, coba logam.";
    else if (!g.lentur) msg = "Kuat, tetapi melentur " + num(d50, 1) + " mm. Sedikit tambahan tebal sangat berpengaruh.";
    else msg = "Kuat dan kaku, tetapi beratnya " + num(w, 2) + " kg. Coba bahan yang lebih ringan.";
    $("say").textContent = msg;
    lock(false); rig(); curve(); btn.focus({ preventScroll: true });
    if (window.refreshSimNote) window.refreshSimNote();
  }
  function test(toBreak, btn) {
    spec(); lock(true); $("say").textContent = "Beban ditambah pelan-pelan.";
    var cap = capacity(mat, t), end = toBreak ? 400 : GOAL.kg, stop = MAT[mat].snap ? cap : cap * 1.12, top = Math.min(end, stop), T = still ? 1 : 2600, t0 = performance.now();
    path = [[0, 0]];
    (function f(now) {
      var u = clamp((now - t0) / T, 0, 1);
      load = top * u; path.push([bend(load, mat, t), load]);
      if (u === 1) { broken = stop <= end; finish(toBreak, btn); return; }
      rig(); curve(); requestAnimationFrame(f);
    })(t0);
  }
  $("go").addEventListener("click", function () { test(false, $("go")); });
  $("break").addEventListener("click", function () { test(true, $("break")); });
  $("t").addEventListener("input", function () { spec(); $("say").textContent = "Rancangan diubah. Jalankan ujinya."; });
  $("mat").addEventListener("change", function (e) { mat = e.target.value; spec(); $("say").textContent = "Rancangan diubah. Jalankan ujinya."; });
  window.simNote = function () { return trials.length ? "sudah mencoba " + trials.length + " rancangan di simulasi" + (best ? ", yang lolos paling ringan " + best.name.toLowerCase() + "." : ", belum ada yang lolos.") : ""; };

  /* ---------- 2. Titik keputusan ---------- */
  var ST = [["Kajian", 5], ["Simulasi", 10], ["Prototipe dan uji", 25], ["Cetakan dan produksi", 60]];
  ST.forEach(function (s, i) {
    var b = document.createElement("button"); b.type = "button"; b.style.setProperty("--w", s[1] + (innerWidth > 600 ? 8 : 0)); b.innerHTML = "<b>" + s[0] + "</b><i></i>";
    b.addEventListener("click", function () { gate(i); }); $("stages").append(b);
  });
  function gate(n) {
    var sum = ST.slice(0, n + 1).reduce(function (a, s) { return a + s[1]; }, 0);
    Array.from($("stages").children).forEach(function (b, i) { b.className = i <= n ? "used" : ""; b.setAttribute("aria-pressed", String(i === n)); });
    $("spent").textContent = n < 3 ? "Baru " + sum + "% dari biaya yang keluar. " + (100 - sum) + "% sisanya bisa dipakai untuk ide lain." : "Semua biaya sudah keluar, dan cetakannya harus dibuat ulang.";
  }
  spec(); gate(1); $("say").textContent = "Mulai dari baja 8 mm, atau pilih bahan lain.";
})();
