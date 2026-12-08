/* Simulasi model, gerak gulir, dan formulir WhatsApp. Model simulasi berupa foto tiap posisi slider, jadi browser tidak menghitung 3D. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };

  var f = function (n, d) { return n.toLocaleString("id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var hasil = $("#hasil"), kotak = $("#model"), tombol = $("#putar"), inp = Array.prototype.slice.call(document.querySelectorAll(".atur input"));
  function angka(isi) { $("#angka").innerHTML = isi.map(function (a) { return "<div><dt>" + a[0] + "</dt><dd" + (a[2] ? ' class="lewat"' : "") + ">" + a[1] + "</dd></div>"; }).join(""); }
  function putus(buruk, n, kalimat) { hasil.className = "hasil" + (buruk ? " bad" : ""); hasil.innerHTML = "<b>" + n + "</b><span>" + kalimat + "</span>"; }
  function tanda(id, t, buruk) { var e = $("#t-" + id); e.textContent = t; e.className = "tanda" + (buruk ? " bad" : ""); }
  function persen(r) { return f(r * 100) + "%"; }

  /* Rumus sama dengan yang membentuk model di sumber/3d. */
  /* Gambar contoh: satu foto per posisi penggeser (sim/<sudut>-<tahap>.webp), dipotret dari model 3D area contoh SKMI. */
  var SIM = {
    skmi: function (v) {
      var t = v.tahap, total = panjang(RUTE["P-101"]) + panjang(RUTE["P-102"]) + panjang(RUTE[t === 2 ? "P-103" : "P-103 awal"]), m = (total / 10).toFixed(1).replace(".", ",") + " m";
      $("#o-sudut").textContent = f(v.sudut) + "°"; $("#o-tahap").textContent = TAHAP[t];
      angka([["Jalur pipa", "3 jalur"], ["Panjang pipa", m], ["Tabrakan", t === 0 ? "belum dicek" : t === 1 ? String(TEMU.length) : "0", t === 1]]);
      if (t === 0) putus(false, "Belum dicek", "Model belum diperiksa. Geser tahap ke “Cek tabrakan”.");
      else if (t === 1) putus(true, TEMU.length + " tabrakan", "Pipa P-103 menembus " + TEMU.join(" dan ") + ". Ditemukan di model, sebelum ada pipa yang dipotong.");
      else putus(false, "0 tabrakan", "P-103 dinaikkan melewati atas rak pipa. Rute baru bersih, siap dibuatkan gambar isometrik.");
      timbang = [t, m];
    }
  };
  /* Rute pipa area contoh (satuan 10 cm), sama dengan model 3D. P-103 awal menembus rak pipa. */
  var RUTE = {
    "P-101": [[-75, 0, 8], [-75, -55, 8], [-33.5, -55, 8]],
    "P-102": [[-30, -55, 14], [-30, -55, 53], [-30, -15, 53], [75, -15, 53], [75, 40, 53], [75, 40, 36]],
    "P-103": [[30, 40, 24], [18, 40, 24], [18, 40, 59], [18, -8, 59], [-75, -8, 59], [-75, 0, 59]],
    "P-103 awal": [[30, 40, 24], [18, 40, 24], [18, 40, 46], [18, -8, 46], [-75, -8, 46], [-75, 0, 46]]
  };
  function panjang(t) { var n = 0, i, k; for (i = 1; i < t.length; i++) for (k = 0; k < 3; k++) n += Math.abs(t[i][k] - t[i - 1][k]); return n; }
  var TAHAP = ["Belum dicek", "Cek tabrakan", "Rute diperbaiki"], TEMU = ["kolom B portal 1", "balok portal 1"], STATUS = ["Belum dicek", "Perlu perbaikan", "Bersih"], timbang, letak;
  function daftarPart() {
    var t = Array.prototype.map.call(document.querySelectorAll('#part [aria-pressed="true"]'), function (b) { return b.lastChild.textContent; });
    putus(false, t.length ? t.length + " part dipilih" : "Belum ada part dipilih", t.length ? '<a href="#kontak">Lanjut ke permintaan</a>' : "Tekan nomor di model atau nama di daftar."); return t;
  }
  if ($("#part")) $("#simulasi").addEventListener("click", function (e) {
    var b = e.target.closest("[data-n]"); if (!b) return; var on = b.getAttribute("aria-pressed") !== "true";
    Array.prototype.forEach.call(document.querySelectorAll('[data-n="' + b.getAttribute("data-n") + '"]'), function (x) { x.setAttribute("aria-pressed", on); });
    var t = $("#form").elements.Part, nama = $('#part [data-n="' + b.getAttribute("data-n") + '"]').lastChild.textContent, isi = t.value.split(/\s*,\s*/).filter(function (x) { return x && x !== nama; }); /* tulisan pengunjung tetap disimpan */
    if (on) isi.push(nama); t.value = isi.join(", "); daftarPart();
  });
  /* Jam baris yang sudah ada mengikuti jam pengunjung, supaya kiriman baru selalu paling atas. */
  if ($("#lembar")) Array.prototype.forEach.call($("#lembar").rows, function (r, i) { var d = new Date(Date.now() - [11, 25, 44][i] * 6e4); r.cells[0].textContent = ("0" + d.getHours()).slice(-2) + "." + ("0" + d.getMinutes()).slice(-2); });
  if ($("#kirim")) $("#kirim").addEventListener("click", function () {
    var b = $("#lembar"), r = document.createElement("tr"), d = new Date(), dua = function (n) { return (n < 10 ? "0" : "") + n; };
    var t = timbang[0];
    r.className = "masuk"; r.innerHTML = "<td>" + dua(d.getHours()) + "." + dua(d.getMinutes()) + "</td><td>Area 100</td><td>" + (t === 2 ? "Perbaikan" : "Awal") + "</td><td>" + timbang[1] + "</td><td>" + (t === 0 ? "–" : t === 1 ? TEMU.length : 0) + "</td><td>" + STATUS[t] + "</td>";
    putus(t === 1, STATUS[t], "Hasil cek tercatat di daftar di bawah.");
    b.insertBefore(r, b.firstChild); if (b.children.length > 4) b.lastChild.remove();
  });

  /* Foto model: dimuat saat bagian ini mendekati layar, satu baris slider sekaligus. */
  var simpan = {}, kini = "";
  function nomor(i, v) { return i ? Math.round(((v === undefined ? +i.value : v) - i.min) / i.step) : 0; }
  function muat(k) { return simpan[k] || (simpan[k] = new Promise(function (ok) { var g = new Image(); g.alt = ""; g.onload = function () { (g.decode ? g.decode() : Promise.resolve()).then(function () { ok(g); }, function () { ok(g); }); }; g.onerror = function () { delete simpan[k]; ok(null); }; g.src = "sim/" + k + ".webp"; })); }
  function baris() { var a = inp[0], n = nomor(a, +a.max), j = nomor(inp[1]), p = [], i; for (i = 0; i <= n; i++) p.push(muat(i + "-" + j)); return Promise.all(p); }
  function jalan() {
    var v = {}; inp.forEach(function (i) { v[i.id] = +i.value; }); SIM[document.body.className](v);
    var k = nomor(inp[0]) + "-" + nomor(inp[1]); if (k === kini) return; kini = k;
    muat(k).then(function (g) {
      if (!g || k !== kini) return;
      var dasar = kotak.querySelector("img:not(.baru)"), lama = kotak.querySelector(".baru");
      if (lama) { dasar.src = lama.src; lama.remove(); }
      g = g.cloneNode(); g.className = "baru"; dasar.after(g);
    });
  }
  kini = nomor(inp[0]) + "-" + nomor(inp[1]); jalan();

  /* Menjalankan slider pertama dari nilai terkecil sampai tujuan. */
  var raf = 0, teksTombol = tombol.textContent;
  function henti() { cancelAnimationFrame(raf); raf = 0; hasil.setAttribute("aria-live", "polite"); tombol.textContent = teksTombol; }
  function lari(ke, lama) {
    var a = inp[0], dari = +a.min, t0 = 0; henti(); hasil.setAttribute("aria-live", "off"); tombol.textContent = "Hentikan"; raf = -1;
    baris().then(function () {
      if (raf !== -1) return;
      raf = requestAnimationFrame(function maju(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / lama); a.value = dari + (ke - dari) * u; jalan();
        if (u < 1) raf = requestAnimationFrame(maju); else henti();
      });
    });
  }
  tombol.addEventListener("click", function () { if (raf) henti(); else lari(+inp[0].max, 4200); });
  var sentuh = false;
  inp.forEach(function (i, n) {
    i.addEventListener("input", function () { sentuh = true; if (raf) henti(); jalan(); });
    if (n) i.addEventListener("change", baris);
  });
  if ("IntersectionObserver" in window) {
    var dekat = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { dekat.disconnect(); baris(); } }, { rootMargin: "500px 0px" }); dekat.observe(kotak);
  }

  /* Semua gerak gulir lewat satu antrean per bingkai layar. */
  var semua = function (q, e) { return Array.prototype.slice.call((e || document).querySelectorAll(q)); }, jepit = function (v) { return Math.max(0, Math.min(1, v)); };
  var tugas = [], bingkai = 0, gerak = document.documentElement.classList.contains("gerak");
  var garis = $(".maju i");
  tugas.push(function () { var m = document.documentElement.scrollHeight - innerHeight; garis.style.transform = "scaleX(" + (m > 0 ? jepit(scrollY / m) : 0) + ")"; });

  /* Langkah di samping foto: di layar lebar bagian ini diam, posisi gulir menentukan langkah dan fotonya. */
  semua(".jalur").forEach(function (j) {
    var mq = matchMedia("(min-width: 961px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)");
    var li = semua("li", j), im = semua(".jalur-foto img", j), laju = j.querySelector(".laju"), kini = -1;
    tugas.push(function () {
      if (!mq.matches) return;
      var p = jepit((69 - j.getBoundingClientRect().top) / (j.offsetHeight - j.firstElementChild.offsetHeight)), n = Math.min(li.length - 1, Math.floor(p * li.length));
      laju.style.setProperty("--p", p.toFixed(3)); if (n === kini) return; kini = n;
      [li, im].forEach(function (x) { x.forEach(function (e, i) { e.className = i < n ? "lalu" : i === n ? "kini" : ""; }); });
    });
    function atur() { j.classList.toggle("aktif", mq.matches); }
    if (mq.addEventListener) mq.addEventListener("change", atur); atur();
  });

  if (gerak) {
    /* Foto bergeser pelan di dalam bingkainya. */
    semua(".belah-foto, .lebar").forEach(function (f) {
      var g = f.firstElementChild;
      tugas.push(function () { var r = f.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return; g.style.transform = "translateY(" + ((0.5 - jepit((innerHeight - r.top) / (innerHeight + r.height))) * 8).toFixed(2) + "%) scale(1.12)"; });
    });
    /* Judul dan isi bagian muncul sekali saat pertama terlihat. */
    semua(".lebar, .kepala, .belah, .jalur-isi, .kepala-k, .empat, .jenis, .waktu").forEach(function (e) {
      var io = new IntersectionObserver(function (x) { if (!x[0].isIntersecting) return; io.disconnect(); e.classList.add("in"); }, { threshold: 0.18 });
      io.observe(e);
    });
  }
  function jalankan() { bingkai = 0; tugas.forEach(function (t) { t(); }); }
  function gulir() { if (!bingkai) bingkai = requestAnimationFrame(jalankan); }
  addEventListener("scroll", gulir, { passive: true }); addEventListener("resize", gulir); jalankan();

  /* HP: bilah tombol */
  (function () {
    var b = $("#bilah"), h = $(".cta-row"), k = $("#kontak"), lihat = { h: true, k: false };
    if (!("IntersectionObserver" in window)) return;
    [[h, "h"], [k, "k"]].forEach(function (x) {
      new IntersectionObserver(function (e) { lihat[x[1]] = e[e.length - 1].isIntersecting; var on = !lihat.h && !lihat.k && scrollY > 100; b.classList.toggle("on", on); if (on) b.removeAttribute("inert"); else b.setAttribute("inert", ""); }).observe(x[0]);
    });
  })();

  /* Foto langkah dimuat jauh sebelum terlihat, supaya tidak pernah tampak kosong. */
  Array.prototype.forEach.call(document.querySelectorAll(".jalur, .waktu, .belah"), function (j) {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; io.disconnect(); Array.prototype.forEach.call(j.querySelectorAll("img"), function (g) { if (g.offsetParent !== null) g.loading = "eager"; }); }, { rootMargin: "2000px 0px" });
    io.observe(j);
  });

  /* Tautan menu menandai bagian yang sedang dibaca. */
  if ("IntersectionObserver" in window) {
    var menu = {}; Array.prototype.forEach.call(document.querySelectorAll(".nav-links a"), function (x) { menu[x.getAttribute("href").slice(1)] = x; });
    var baca = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var x = menu[e.target.id]; if (!x) return; if (e.isIntersecting) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    }, { rootMargin: "-45% 0px -54% 0px" });
    Object.keys(menu).forEach(function (k) { var t = document.getElementById(k); if (t) baca.observe(t); });
  }

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    /* Simulasi berjalan sekali sampai nilai awalnya saat pertama terlihat. */
    var nilai = +inp[0].value, lihat = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; lihat.disconnect(); if (!sentuh && !raf) lari(nilai, 1800); }, { threshold: 0.55 });
    lihat.observe(kotak);

    /* Gambar utama berganti sekali: keadaan awal lalu hasilnya. Hanya di layar lebar, dan dilewati bila koneksi lambat. */
    var jadi = $(".hero-img .jadi"), lewat = navigator.connection && navigator.connection.saveData;
    if (jadi && !lewat && scrollY < 200 && matchMedia("(min-width: 961px)").matches) {
      var awal = new Image(), batas = setTimeout(function () { awal = null; }, 2500);
      awal.className = "awal"; awal.alt = ""; awal.src = "awal.webp";
      Promise.all([awal.decode(), jadi.decode()]).then(function () {
        clearTimeout(batas);
        if (!awal) return;
        jadi.parentNode.insertBefore(awal, jadi);
        jadi.classList.add("tutup"); void jadi.offsetWidth; jadi.classList.remove("tutup");
      }).catch(function () {});
    }
  }

  var form = $("#form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nama = form.elements.Nama, g = $("#galat");
    g.hidden = !!nama.value.trim();
    nama.setAttribute("aria-invalid", !nama.value.trim());
    if (!nama.value.trim()) { nama.focus(); return; }
    var t = ["Halo SKMI, saya ingin konsultasi " + form.getAttribute("data-layanan") + "."];
    Array.prototype.forEach.call(form.querySelectorAll("input, textarea"), function (i) { if (i.value.trim()) t.push(i.name + ": " + i.value.trim()); });
    window.open("https://wa.me/6281210910303?text=" + encodeURIComponent(t.join("\n")), "_blank", "noopener");
  });
})();
