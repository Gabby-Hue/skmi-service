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
  /* Gambar contoh: satu foto per posisi penggeser (sim/<baris>-<pilihan>.webp), dipotret dari simulasi makro SKMI. */
  /* Tool contoh menghitung berat daftar part baja: berat = kg/m x panjang x jumlah. Data dibuat dari bilangan acak berbenih. */
  var SIM = {
    skmi: function (v) {
      var n = Math.round(v.baris / 25) * 25, o = PILIH[v.pilihan], cek = o[1], s = ringkas(n, cek), janggal = !cek || s.odd > 0;
      $("#o-baris").textContent = n + " baris"; $("#o-pilihan").textContent = o[0];
      angka([["Berat total", f(s.total, 1) + " kg"], ["Jenis profil", s.jenis + " profil"], ["Data janggal", cek ? s.odd + " baris" : "tidak dicek", janggal]]);
      putus(janggal, "Selesai: " + n + " baris", !cek ? "Data janggal tidak dicek: salah ketik ikut terjumlah dan totalnya bisa keliru." : s.odd ? s.odd + " baris janggal (panjang di atas 12.000 mm atau jumlah 0) dipisahkan dan tidak ikut dijumlahkan." : "Tidak ada data janggal. Semua baris ikut dijumlahkan.");
      timbang = [n, s.jenis, s.total, cek ? s.odd + " baris" : "tidak dicek"];
    }
  };
  var KG = { "H 200×200": 49.9, "WF 150×75": 14.0, "UNP 100×50": 9.36, "L 50×50×5": 3.77, 'Pipa 2" SCH 40': 5.44 }, PROFIL = Object.keys(KG);
  var PILIH = [["Tanpa cek data", false], ["Tandai data janggal", true], ["Rekap per profil", true], ["Rekap per profil, tanpa cek", false]], timbang, letak;
  function ringkas(n, cek) {
    var seed = 20261203, rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, t = 0, odd = 0, jenis = {};
    for (var i = 0; i < n; i++) {
      var p = PROFIL[Math.floor(rnd() * PROFIL.length)], l = 500 + Math.floor(rnd() * 170) * 50, q = 1 + Math.floor(rnd() * 12), x = rnd();
      if (i % 13 === 5) { if (x < 0.5) l = 60000 + Math.floor(x * 20) * 1000; else q = 0; } /* salah ketik yang disengaja */
      if (cek && (q <= 0 || l > 12000)) { odd++; continue; }
      t += (KG[p] * l * q) / 1000; jenis[p] = 1;
    }
    return { total: t, odd: odd, jenis: Object.keys(jenis).length };
  }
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
    r.className = "masuk"; r.innerHTML = "<td>" + dua(d.getHours()) + "." + dua(d.getMinutes()) + "</td><td>BOM_Proyek.xlsm</td><td>" + timbang[0] + "</td><td>" + timbang[1] + "</td><td>" + f(timbang[2], 1) + " kg</td><td>" + timbang[3] + "</td>";
    putus(false, "Rekap tersimpan", "Masuk ke daftar rekap di bawah.");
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
