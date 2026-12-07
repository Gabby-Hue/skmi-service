/* Gerak gulir, simulasi, dan formulir WhatsApp. Gambar 3D berupa foto tiap posisi pilihan, jadi browser tidak menghitung 3D. */
(function () {
  "use strict";
  var ID = window.IDENTITAS || {};
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var semua = function (q, e) { return Array.prototype.slice.call((e || document).querySelectorAll(q)); };
  var jepit = function (v) { return Math.max(0, Math.min(1, v)); };
  var f = function (n, d) { return n.toLocaleString("id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wa(teks) { return "https://wa.me/" + (ID.whatsapp || "") + "?text=" + encodeURIComponent(teks); }
  var salam = "Halo" + (ID.nama ? " " + ID.nama : "") + ", saya ingin ";
  if (ID.nama) { semua("[data-nama]").forEach(function (e) { e.textContent = ID.nama; }); document.title += " | " + ID.nama; }
  if (ID.logo) semua("[data-logo]").forEach(function (e) { var i = new Image(); i.src = ID.logo; i.alt = ""; e.replaceWith(i); });
  semua("[data-wa]").forEach(function (a) { a.href = wa(salam + "bertanya tentang " + a.getAttribute("data-wa") + "."); });
  function kontak(nama, isi, alamat, luar) {
    if (!isi) return;
    var a = document.createElement("a"); a.href = alamat; a.textContent = isi; if (luar) { a.target = "_blank"; a.rel = "noopener"; }
    $("[data-kontak=" + nama + "]").replaceWith(a);
  }
  kontak("whatsapp", ID.whatsapp && "WhatsApp " + ID.whatsapp.replace(/^62/, "0").replace(/(\d{4})(?=\d)/g, "$1 "), wa(salam + "bertanya."), true);
  kontak("email", ID.email, "mailto:" + ID.email);
  kontak("website", ID.website, "https://" + ID.website, true);
  var kotak = $("#model"), hasil = $("#hasil"), tombol = $("#putar"), utama = $(".atur input[type=range]");
  function angka(isi) { $("#angka").innerHTML = isi.map(function (a) { return "<div><dt>" + a[0] + "</dt><dd" + (a[2] ? ' class="lewat"' : "") + ">" + a[1] + "</dd></div>"; }).join(""); }
  function putus(buruk, n, kalimat) { hasil.className = "hasil" + (buruk ? " bad" : ""); hasil.innerHTML = "<b>" + n + "</b><span>" + kalimat + "</span>"; }
  /* Pilihan di simulasi ikut tertulis di formulir dan pesan WhatsApp. */
  function ikut(t) { $("#ikut").textContent = t; }
  function pilih(n) { return $('input[name="' + n + '"]:checked').value; }

  /* Foto model: satu baris slider dimuat sekaligus saat bagiannya mendekati layar. */
  var simpan = {}, kini = kotak.getAttribute("data-awal");
  function muat(k) { return simpan[k] || (simpan[k] = new Promise(function (ok) { var g = new Image(); g.alt = ""; g.onload = function () { (g.decode ? g.decode() : Promise.resolve()).then(function () { ok(g); }, function () { ok(g); }); }; g.onerror = function () { delete simpan[k]; ok(null); }; g.src = "sim/" + k + ".webp"; })); }
  function baris(j) { var p = [], i; for (i = 0; i <= (utama.max - utama.min) / utama.step; i++) p.push(muat(i + "-" + j)); return Promise.all(p); }
  function foto(i, j) {
    var k = i + "-" + j; if (k === kini) return; kini = k;
    muat(k).then(function (g) {
      if (!g || k !== kini) return;
      var dasar = kotak.querySelector("img:not(.baru)"), lama = kotak.querySelector(".baru");
      if (lama) { dasar.src = lama.src; lama.remove(); }
      g = g.cloneNode(); g.className = "baru"; dasar.after(g);
    });
  }
  function posisi() { return Math.round((utama.value - utama.min) / utama.step); }

  /* Menggerakkan slider utama dari satu nilai ke nilai lain. */
  var raf = 0, teksTombol = tombol.textContent, sentuh = false;
  function henti() { if (!raf) return; cancelAnimationFrame(raf); raf = 0; hasil.setAttribute("aria-live", "polite"); tombol.textContent = teksTombol; }
  function lari(dari, ke, lama, siap) {
    var t0 = 0; henti(); hasil.setAttribute("aria-live", "off"); tombol.textContent = "Hentikan"; raf = -1;
    (siap || Promise.resolve()).then(function () {
      if (raf !== -1) return;
      raf = requestAnimationFrame(function maju(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / lama); utama.value = dari + (ke - dari) * u; Sim.hitung();
        if (u < 1) raf = requestAnimationFrame(maju); else henti();
      });
    });
  }

  /* Profil contoh di HP. Urutan bab mengikuti siapa yang membaca. */
  var BAB = {
    Tentang: ["Siapa perusahaan ini?", "Bidang usaha, tahun berdiri, dan wilayah kerja dalam dua kalimat."],
    Layanan: ["Apa yang bisa dikerjakan?", "Tiap layanan ditulis dengan lingkup dan hasil yang diterima."],
    Proyek: ["Pernah mengerjakan apa?", "Foto, lokasi, dan lingkup kerja. Klien bisa menyaring menurut jenis."],
    Legalitas: ["Apakah resmi?", "Akta, NIB, NPWP, dan sertifikat dengan masa berlakunya."],
    Karier: ["Seperti apa bekerja di sini?", "Suasana kerja, posisi yang dibuka, dan cara melamar."],
    Kontak: ["Siapa yang dihubungi?", "Nama, nomor WhatsApp, alamat, dan peta."]
  };
  var BACA = {
    tender: ["Panitia tender", ["Legalitas", "Proyek", "Layanan", "Tentang", "Kontak"], "Dokumen resmi ada di bab pertama."],
    klien: ["Calon klien", ["Layanan", "Proyek", "Tentang", "Legalitas", "Kontak"], "Yang bisa dikerjakan tampil lebih dulu."],
    mitra: ["Mitra atau pemasok", ["Tentang", "Legalitas", "Layanan", "Proyek", "Kontak"], "Identitas dan legalitas tampil lebih dulu."],
    karyawan: ["Calon karyawan", ["Tentang", "Karier", "Proyek", "Layanan", "Kontak"], "Ditambah bab karier."]
  };
  var daftar = $("#bab"), buka = 0, jam = 0, siapa = "";
  function tampil(n) {
    buka = n; semua("li", daftar).forEach(function (li, i) { li.className = i === n ? "buka" : ""; li.firstChild.setAttribute("aria-expanded", i === n); });
    var b = BACA[siapa][1][n]; if (b) { $("#tanya").textContent = BAB[b][0]; $("#jawab").textContent = BAB[b][1]; $("#foto").className = "pf-foto " + b.toLowerCase(); }
  }
  function diam() { clearInterval(jam); jam = 0; tombol.textContent = teksTombol; }
  function siapkan() { var n = semua("#punya input").filter(function (i) { return i.checked; }); return n.length; }
  var Sim = {
    hitung: function (dari) {
      var s = pilih("baca"), d = BACA[s]; if (dari) diam();
      $("#nama-pf").textContent = $("#usaha").value.trim() || "Nama Perusahaan Anda";
      if (s !== siapa) {
        siapa = s; daftar.innerHTML = d[1].map(function (b) { return '<li><button type="button">' + b + '</button><div><p>' + BAB[b][1] + "</p></div></li>"; }).join(""); tampil(0);
        $("#urutan").innerHTML = d[1].map(function (b) { return "<li>" + b + "</li>"; }).join("");
      }
      putus(false, d[0], d[2]); Sim.tulis();
    },
    tulis: function () { var t = semua("#punya input").length; $("#jumlah").textContent = siapkan() + " dari " + t + " bahan sudah ada"; ikut("Pembaca " + BACA[siapa][0].toLowerCase() + ", " + siapkan() + " dari " + t + " bahan sudah ada"); },
    putar: function () {
      if (jam) { diam(); return; } tampil(0); tombol.textContent = "Hentikan";
      jam = setInterval(function () { if (buka >= BACA[siapa][1].length - 1) diam(); else tampil(buka + 1); }, 1500);
    },
    awal: function () { Sim.putar(); }
  };
  daftar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; diam(); sentuh = true; var n = semua("button", daftar).indexOf(b); tampil(n === buka ? -1 : n); });
  $("#punya").addEventListener("change", Sim.tulis);


  Sim.hitung();
  semua(".atur input, .atur textarea").forEach(function (i) { i.addEventListener("input", function () { sentuh = true; henti(); Sim.hitung(i); if (Sim.baris && i !== utama) baris(Sim.baris()); }); });
  tombol.addEventListener("click", function () { sentuh = true; if (raf) henti(); else Sim.putar(); });
  if ("IntersectionObserver" in window) {
    if (Sim.baris) { var dekat = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { dekat.disconnect(); baris(Sim.baris()); } }, { rootMargin: "500px 0px" }); dekat.observe(kotak); }
    if (!tenang && Sim.awal) { var lihat = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; lihat.disconnect(); if (!sentuh && !raf) Sim.awal(); }, { threshold: 0.5 }); lihat.observe(kotak); }
  }

  /* Semua gerak gulir lewat satu antrean per antre layar. */
  var tugas = [], antre = 0, gerak = document.documentElement.classList.contains("gerak");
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
    semua(".lebar, .kepala, .belah, .jalur-isi, .kepala-k, .empat, .jenis, .waktu, .muncul").forEach(function (e) {
      var io = new IntersectionObserver(function (x) { if (!x[0].isIntersecting) return; io.disconnect(); e.classList.add("in"); }, { threshold: 0.18 });
      io.observe(e);
    });
  }
  function jalankan() { antre = 0; tugas.forEach(function (t) { t(); }); }
  function gulir() { if (!antre) antre = requestAnimationFrame(jalankan); }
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

  /* Gambar utama berganti sekali: keadaan awal lalu hasilnya. Hanya di layar lebar, dilewati bila koneksi lambat. */
  (function () {
    var jadi = $(".tukar .jadi"), hemat = navigator.connection && navigator.connection.saveData;
    if (!jadi || hemat || tenang || scrollY > 200 || !matchMedia("(min-width: 961px)").matches) return;
    var awal = new Image(), batas = setTimeout(function () { awal = null; }, 3500);
    awal.className = "awal"; awal.alt = ""; awal.src = "awal.webp";
    Promise.all([awal.decode(), jadi.decode()]).then(function () {
      clearTimeout(batas); if (!awal) return;
      jadi.parentNode.insertBefore(awal, jadi); jadi.classList.add("tutup"); void jadi.offsetWidth; jadi.classList.remove("tutup");
    }).catch(function () {});
  })();

  var form = $("#form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nama = form.elements.Nama, g = $("#galat"), kosong = !nama.value.trim();
    g.hidden = !kosong; nama.setAttribute("aria-invalid", kosong);
    if (kosong) { nama.focus(); return; }
    var t = [salam + "konsultasi " + form.getAttribute("data-layanan") + "."];
    semua("input, textarea", form).forEach(function (i) { if (i.value.trim()) t.push(i.name + ": " + i.value.trim()); });
    t.push("Pilihan di halaman: " + $("#ikut").textContent);
    window.open(wa(t.join("\n")), "_blank", "noopener");
  });
})();
