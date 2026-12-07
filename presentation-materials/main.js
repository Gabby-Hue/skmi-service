(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var seg = function (t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  var MON = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt"];
  var REAL = [4, 9, 15, 22, 31, 42, 56, 68, 80, 91], PLAN = [6, 12, 19, 27, 36, 45, 54, 64, 75, 86];

  /* ---------- 1. Tabel menjadi grafik. Posisi tiap elemen = fungsi dari nilai slider ---------- */
  var deck = $("deck"), el = function (cls, text, css) { var e = document.createElement("div"); e.className = cls; e.textContent = text; e.style.cssText = css || ""; deck.append(e); return e; };
  var noise = [
    el("old", "LAPORAN PROGRES FISIK PEKERJAAN PEMBANGUNAN GUDANG DAN FASILITAS PENUNJANG TAHUN BERJALAN (REVISI 3 FINAL)", "left:40px;top:24px;width:1240px;font-size:40px;line-height:1.2;font-weight:700;text-align:center;text-decoration:underline"),
    el("old", "LOGO", "left:1360px;top:30px;width:180px;height:110px;border:6px double #0a0a8c;display:grid;place-items:center;font-size:42px;background:#ffef5c"),
    el("old", "Catatan: progres dihitung berdasarkan bobot pekerjaan sesuai kontrak, termasuk pekerjaan tambah kurang yang telah disetujui, tidak termasuk material yang belum terpasang di lapangan, dengan toleransi pembulatan satu angka.", "left:40px;top:690px;width:900px;font-size:30px;line-height:1.25"),
    el("old", "Keterlambatan di awal tahun disebabkan oleh cuaca, pengiriman baja, dan perubahan gambar. Untuk detail lihat lampiran 4, 7, dan 12.", "left:980px;top:690px;width:570px;font-size:30px;line-height:1.25;color:#b30000;font-style:italic")
  ];
  var labels = ["Bulan", "Rencana (%)", "Realisasi (%)", "Deviasi (%)"].map(function (t, r) { return el("old", t, "left:40px;top:" + (190 + r * 115) + "px;width:260px;height:115px;border:2px solid #555;display:grid;place-items:center;font-size:36px;font-weight:700;background:" + (r ? "#dfe8ff" : "#9fc5ff")); });
  var cells = [];
  MON.forEach(function (m, i) {
    [["m", m], ["p", PLAN[i] + ",0"], ["r", REAL[i] + ",0"], ["d", (REAL[i] - PLAN[i]) + ",0"]].forEach(function (c, r) { cells.push({ k: c[0], i: i, r: r, t: c[1], e: el("cell", c[1]) }); });
  });
  var big = el("big", "Sejak Juli, progres mendahului rencana"), key = el("", "Garis: rencana.  Batang: realisasi (%)", "left:92px;top:232px;font-size:34px;font-weight:500");
  var NAVY = [27, 31, 75], TOM = [244, 87, 59], PALE = [201, 205, 226], WHITE = [255, 255, 255];
  var rgb = function (a, b, t) { return "rgb(" + a.map(function (v, i) { return Math.round(mix(v, b[i], t)); }) + ")"; };
  var SAY = ["Slide aslinya. Semua benar, tetapi tidak ada yang terbaca.", "Judul panjang, catatan kaki, dan hiasan dikeluarkan.", "Satu pesan dipilih: kita sudah mendahului rencana.", "Selesai. Angka yang sama, pesannya terbaca dalam beberapa detik."];
  function tidy(v) {
    var t = v / 100, out = seg(t, 0, 0.3), go = seg(t, 0.3, 0.85), fin = seg(t, 0.7, 1);
    noise.forEach(function (n, i) { n.style.opacity = 1 - out; n.style.transform = "translateY(" + (i < 2 ? -1 : 1) * out * 200 + "px)"; });
    labels.forEach(function (l) { l.style.opacity = 1 - seg(t, 0.2, 0.42); });
    big.style.opacity = key.style.opacity = fin;
    cells.forEach(function (c) {
      var x0 = 300 + c.i * 125, y0 = 190 + c.r * 115, w0 = 125, h0 = 115, bx = 92 + c.i * 143, s = c.e.style, x, y, w, h, o = 1, fs = 36, late = c.i >= 6, col = late ? TOM : PALE;
      if (c.k === "r") { x = bx; w = 112; h = REAL[c.i] * 4.7; y = 800 - h; }
      else if (c.k === "p") { x = bx - 10; w = 132; h = 8; y = 800 - PLAN[c.i] * 4.7 - 4; }
      else if (c.k === "m") { x = bx; w = 112; h = 60; y = 812; }
      else { x = x0; y = y0; w = w0; h = h0; o = 1 - seg(t, 0.25, 0.45); }
      x = mix(x0, x, go); y = mix(y0, y, go); w = mix(w0, w, go); h = mix(h0, h, go);
      s.transform = "translate(" + x + "px," + y + "px)"; s.width = w + "px"; s.height = h + "px"; s.opacity = o;
      s.border = go < 0.05 ? "2px solid #555" : "0";
      s.fontFamily = go > 0.4 ? "inherit" : '"Times New Roman", serif';
      s.background = c.k === "m" ? rgb([159, 197, 255], WHITE, go) : c.k === "r" ? rgb(WHITE, col, go) : c.k === "p" ? rgb(WHITE, NAVY, go) : c.i < 6 ? "#ffb3b3" : "#b9f5b0";
      s.color = c.k === "p" ? "rgba(0,0,0," + (1 - seg(t, 0.3, 0.5)) + ")" : rgb([0, 0, 0], NAVY, go);
      s.fontSize = fs + "px"; s.alignContent = c.k === "r" && go > 0.05 ? "end" : "center"; s.paddingBottom = c.k === "r" ? go * 8 + "px" : 0; s.zIndex = c.k === "p" ? 2 : 1;
      var txt = c.k === "r" && go > 0.6 ? String(REAL[c.i]) : c.t;
      if (c.e.textContent !== txt) c.e.textContent = txt;
      if (c.k === "r" && REAL[c.i] < 12) s.fontSize = go > 0.6 ? 0 : "36px"; // batang terlalu pendek untuk angka
    });
    var m = SAY[v < 8 ? 0 : v < 45 ? 1 : v < 92 ? 2 : 3];
    if ($("tidy-say").textContent !== m) $("tidy-say").textContent = m;
  }
  var hint = null;
  $("tidy").addEventListener("input", function (e) { cancelAnimationFrame(hint); tidy(+e.target.value); });
  // Sekali saat dibuka: slider bergerak sedikit lalu kembali, sebagai petunjuk bahwa slide ini bisa digeser
  function nudge() {
    var t0 = performance.now() + 900;
    (function f(now) { var t = clamp((now - t0) / 2600, 0, 1), v = Math.sin(t * Math.PI) * 42; $("tidy").value = v; tidy(v); if (t < 1) hint = requestAnimationFrame(f); })(t0);
  }
  function fit() { deck.style.scale = deck.parentNode.clientWidth / 1600; }
  new ResizeObserver(fit).observe(deck.parentNode);

  /* ---------- 2. Satu data, tiga pertanyaan ---------- */
  var gain = REAL.map(function (v, i) { return v - (i ? REAL[i - 1] : 0); });
  var order = gain.map(function (g, i) { return i; }).sort(function (a, b) { return gain[b] - gain[a]; });
  var Q = [
    { q: "Apakah kita terlambat?", t: "Tidak. Sejak Juli kita di depan rencana.", f: function (i) { var h = REAL[i] * 3.5; return { x: i * 70 + 8, y: 350 - h, w: 54, h: h, c: i > 5 ? "#f4573b" : "#c9cde2", lx: i * 70 + 35, ly: 382, l: MON[i] }; }, line: 1 },
    { q: "Bulan mana yang paling cepat?", t: "Juli, dengan tambahan 14 persen dalam satu bulan.", f: function (i) { var r = order.indexOf(i); return { x: 70, y: r * 39 + 4, w: gain[i] * 40, h: 31, c: r ? "#c9cde2" : "#f4573b", lx: 30, ly: r * 39 + 27, l: MON[i] }; } },
    { q: "Berapa yang tersisa?", t: "Tinggal 9 persen. Yang sudah selesai 91 persen.", f: function (i) { var x = (i ? REAL[i - 1] : 0) * 7; return { x: x, y: 130, w: gain[i] * 7 - 2, h: 130, c: "#1b1f4b", lx: x + gain[i] * 3.5, ly: 300, l: i % 3 ? "" : MON[i] }; }, rest: 1 }
  ];
  var NS = "http://www.w3.org/2000/svg", mk = function (n) { var e = document.createElementNS(NS, n); $("viz").append(e); return e; };
  var rest = mk("rect"), bars = MON.map(function () { return mk("rect"); }), labs = MON.map(function () { return mk("text"); }), pl = mk("polyline");
  pl.setAttribute("points", PLAN.map(function (v, i) { return (i * 70 + 35) + "," + (350 - v * 3.5); }).join(" "));
  Q.forEach(function (q, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = q.q; b.addEventListener("click", function () { ask(i); }); $("qs").append(b); });
  function ask(n) {
    var q = Q[n], set = function (e, o) { e.style.x = o.x + "px"; e.style.y = o.y + "px"; e.style.width = o.w + "px"; e.style.height = o.h + "px"; e.style.fill = o.c; };
    Array.from($("qs").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === n)); });
    $("viz-t").textContent = q.t;
    bars.forEach(function (b, i) { var o = q.f(i); set(b, o); labs[i].style.transform = "translate(" + o.lx + "px," + o.ly + "px)"; labs[i].textContent = o.l; });
    set(rest, q.rest ? { x: 637, y: 130, w: 63, h: 130, c: "#f4573b" } : { x: 700, y: 130, w: 0, h: 130, c: "#f4573b" });
    pl.style.opacity = q.line ? 1 : 0;
  }

  /* ---------- 3. Judul ---------- */
  [["Analisis biaya", "Harga baja naik. Biaya lain sesuai anggaran"], ["Metode pelaksanaan", "Gudang tetap beroperasi selama kami bekerja"], ["Rekomendasi", "Setujui pompa cadangan sebelum musim hujan"]].forEach(function (p) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = '<i><span class="a"></span><span class="b" aria-hidden="true"></span></i><em>Ubah</em>';
    var a = b.querySelector(".a"), c = b.querySelector(".b"); a.textContent = p[0]; c.textContent = p[1];
    b.addEventListener("click", function () { var on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); a.setAttribute("aria-hidden", String(on)); c.setAttribute("aria-hidden", String(!on)); b.lastChild.textContent = on ? "Kembalikan" : "Ubah"; });
    $("titles").append(b);
  });

  /* ---------- 4. Jumlah slide menurut waktu ---------- */
  // [bagian, porsi waktu], menit per slide, porsi tanya jawab
  var AUD = {
    direksi: { per: 2, qa: 0.35, p: [["Keputusan yang diminta", 1], ["Alasan dan angka", 3], ["Risiko dan pilihan", 2]] },
    "panitia tender": { per: 1.5, qa: 0.25, p: [["Pemahaman kebutuhan", 1.5], ["Metode dan jadwal", 3], ["Pengalaman dan tim", 2]] },
    "tim teknis": { per: 1.5, qa: 0.3, p: [["Masalah dan batasan", 1], ["Rancangan dan data", 4], ["Langkah berikutnya", 1.5]] }
  };
  var planned = 0, used = false, who = "direksi", mins = 20;
  function outline() {
    var A = AUD[who], talk = mins * (1 - A.qa), n = Math.max(3, Math.round(talk / A.per)), sum = A.p.reduce(function (a, p) { return a + p[1]; }, 0), left = n;
    planned = n;
    $("t-out").textContent = mins;
    $("plan-say").textContent = "Sekitar " + n + " slide, dan " + Math.round(mins * A.qa) + " menit disisakan untuk tanya jawab.";
    var box = $("outline");
    if (!box.children.length) box.innerHTML = '<div class="part"><b></b><div class="thumbs"></div></div>'.repeat(3);
    A.p.forEach(function (p, i) {
      var c = i === 2 ? left : clamp(Math.round(n * p[1] / sum), 1, left - (2 - i)), row = box.children[i], th = row.lastChild;
      left -= c;
      row.firstChild.innerHTML = p[0] + "<small>" + c + " slide</small>";
      while (th.children.length > c) th.lastChild.remove();
      while (th.children.length < c) th.append(document.createElement("i"));
      Array.from(th.children).forEach(function (k, j) { k.className = who === "direksi" && !i && !j ? "key" : ""; });
    });
    if (window.refreshSimNote) window.refreshSimNote();
  }
  $("t-min").addEventListener("input", function (e) { mins = +e.target.value; used = true; outline(); });
  $("aud").addEventListener("change", function (e) { who = e.target.value; used = true; outline(); });
  window.simNote = function () { return used ? "presentasi " + mins + " menit untuk " + who + ", kira-kira " + planned + " slide." : ""; };

  /* ---------- 5. Pindah slide ---------- */
  var slides = Array.from(document.querySelectorAll(".s")), cur = 0;
  function where() {
    var mid = innerHeight / 2; cur = 0;
    slides.forEach(function (s, i) { if (s.getBoundingClientRect().top <= mid) cur = i; });
    $("pg").textContent = cur + 1 + " / " + slides.length;
    $("prev").disabled = !cur; $("next").disabled = cur === slides.length - 1;
  }
  function go(d) { var s = slides[clamp(cur + d, 0, slides.length - 1)]; s.scrollIntoView({ behavior: still ? "auto" : "smooth" }); }
  $("prev").addEventListener("click", function () { go(-1); });
  $("next").addEventListener("click", function () { go(1); });
  addEventListener("keydown", function (e) {
    if (e.target.closest("input, select, textarea, summary") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
  });
  addEventListener("scroll", where, { passive: true }); addEventListener("resize", where);

  fit(); tidy(0); ask(0); outline(); where();
  if (!still) nudge();
})();
