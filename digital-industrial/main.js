(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var hhmm = function (m) { m = Math.floor(m + 360); return String(Math.floor(m / 60) % 24).padStart(2, "0") + "." + String(m % 60).padStart(2, "0"); };

  /* ---------- 1. Lini produksi ---------- */
  var SHIFT = 480, RATE = 4, TARGET = 800, UNIT = 10, GAP = 0.062, SPEED = 0.1, X = [0.125, 0.375, 0.625, 0.875];
  var CAUSES = ["Setel ulang", "Bahan habis", "Mesin rusak", "Pembersihan"], NONE = "Belum dicatat";
  var st, items, min, units, rejects, log, spawn, clock = 0, over, paused = still, sel = 0, script;

  function reset() {
    st = ["Press", "Las", "Cat", "Rakit"].map(function (n) { return { name: n, on: true, work: -1, stop: null }; });
    items = []; min = units = rejects = spawn = 0; log = []; over = false;
    script = [{ at: 36, i: 2 }, { at: 230, i: 0 }]; // mesin yang berhenti sendiri
    for (var x = 0.97; x > 0; x -= 0.12) items.push({ x: x, stage: X.filter(function (s) { return x > s; }).length, work: 0 });
  }
  $("stations").innerHTML = [0, 1, 2, 3].map(function () { return '<button type="button"><b></b><span></span></button>'; }).join("");
  var tabs = Array.from($("stations").children);
  tabs.forEach(function (b, i) { b.addEventListener("click", function () { sel = i; ui(); }); });

  function stop(i) {
    var s = st[i];
    if (!s.on || over) return;
    s.on = false;
    s.stop = { from: min, to: null, cause: null };
    log.push(s.stop);
  }
  function start(i) { st[i].on = true; if (st[i].stop) st[i].stop.to = min; st[i].stop = null; }

  // Panel operator hanya digambar ulang saat keadaannya berubah, supaya fokus tombol tidak hilang
  function ui() {
    var s = st[sel], box = $("op-btns"), msg;
    tabs.forEach(function (b, i) {
      b.setAttribute("aria-pressed", String(i === sel));
      b.classList.toggle("off", !st[i].on);
      b.firstChild.textContent = st[i].name;
      b.lastChild.textContent = st[i].on ? "Jalan" : "Berhenti";
    });
    $("op-name").textContent = over ? "Shift selesai" : "Mesin " + s.name.toLowerCase();
    var focusKey = box.contains(document.activeElement) ? document.activeElement.textContent : null;
    box.textContent = "";
    var add = function (t, cls, fn, pressed) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = t; b.className = cls;
      if (pressed != null) b.setAttribute("aria-pressed", String(pressed));
      b.addEventListener("click", function () { fn(); ui(); board(); });
      box.append(b);
    };
    if (over) {
      var blank = log.filter(function (l) { return !l.cause; }).length;
      msg = units + " unit selesai. " + (blank ? blank + " kejadian berhenti tidak punya keterangan, jadi penyebabnya harus ditebak." : "Semua penyebab berhenti tercatat dan bisa dibahas sekarang juga.");
      add("Mulai shift baru", "go", function () { reset(); sel = 0; });
    } else if (s.on) {
      msg = "Mesin berjalan. Hentikan untuk melihat akibatnya di lini dan di layar supervisor.";
      add("Hentikan mesin", "stop", function () { stop(sel); });
      add("Catat 1 reject", "", function () { rejects++; var k = nearest(sel); if (k) k.drop = 0.001; });
    } else {
      msg = s.stop.cause ? "Tercatat pukul " + hhmm(s.stop.from) + ": " + s.stop.cause.toLowerCase() + "." : "Berhenti pukul " + hhmm(s.stop.from) + ". Apa penyebabnya?";
      CAUSES.forEach(function (c) { add(c, "", function () { s.stop.cause = c; }, s.stop.cause === c); });
      add("Jalankan lagi", "go", function () { start(sel); });
    }
    if ($("op-msg").textContent !== msg) $("op-msg").textContent = msg;
    if (focusKey) (Array.from(box.children).find(function (b) { return b.textContent === focusKey; }) || box.firstChild).focus({ preventScroll: true });
  }
  function nearest(i) {
    var r = null;
    items.forEach(function (k) { if (!k.drop && k.x > X[i] - 0.03 && k.x < X[i] + 0.2 && (!r || k.x < r.x)) r = k; });
    return r;
  }

  function board() {
    var by = {}, all = 0;
    log.forEach(function (l) { var d = (l.to == null ? min : l.to) - l.from, c = l.cause || NONE; by[c] = (by[c] || 0) + d; all += d; });
    $("clock").textContent = hhmm(min);
    $("k-unit").textContent = units;
    $("k-down").textContent = Math.round(all);
    $("k-rej").textContent = rejects;
    $("k-target").textContent = "unit, target saat ini " + Math.round(min / SHIFT * TARGET / 10) * 10;
    $("pace").style.transform = "scaleX(" + clamp(units / TARGET, 0, 1) + ")";
    $("pace-t").style.left = "calc(" + min / SHIFT * 100 + "% - 2px)";
    var names = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }), box = $("causes"), top = Math.max(60, by[names[0]] || 0);
    if (!names.length) { box.textContent = "Belum ada mesin yang berhenti."; return; }
    if (!box.firstElementChild) box.textContent = "";
    while (box.children.length > names.length) box.lastElementChild.remove();
    while (box.children.length < names.length) box.insertAdjacentHTML("beforeend", '<div class="cause"><span></span><i></i><em></em></div>');
    names.forEach(function (n, i) {
      var r = box.children[i];
      r.className = "cause" + (n === NONE ? " none" : "");
      r.children[0].textContent = n;
      r.children[1].style.transform = "scaleX(" + by[n] / top + ")";
      r.children[2].textContent = Math.round(by[n]) + " mnt";
    });
  }

  function step(dt) {
    clock += dt;
    min = Math.min(SHIFT, min + dt * RATE);
    if (script[0] && min >= script[0].at) { var e = script.shift(); if (st[e.i].on) { stop(e.i); sel = e.i; ui(); } }
    items.sort(function (a, b) { return b.x - a.x; });
    var front = 9;
    items.forEach(function (k) {
      if (k.drop) { k.drop += dt; return; }
      var nx = Math.min(k.x + SPEED * dt, front - GAP), s = st[k.stage];
      if (s && nx >= X[k.stage]) {
        nx = X[k.stage];
        if (s.on) { k.work += dt; s.work = clock; if (k.work > 0.4) { k.stage++; k.work = 0; } }
      }
      k.x = Math.max(k.x, nx);
      front = k.x;
    });
    items = items.filter(function (k) {
      if (k.x > 1.05) { units += UNIT; return false; }
      return !(k.drop > 0.9);
    });
    spawn += dt;
    var tail = items.reduce(function (a, k) { return k.drop ? a : Math.min(a, k.x); }, 9);
    if (spawn > 1.2 && tail > GAP - 0.05) { spawn = 0; items.push({ x: -0.05, stage: 0, work: 0 }); }
    if (min >= SHIFT) { st.forEach(function (s, i) { if (!s.on) start(i); }); over = true; ui(); board(); }
  }

  var cv = $("line"), dpr = Math.min(2, devicePixelRatio || 1);
  function draw() {
    var W = cv.clientWidth, H = cv.clientHeight;
    if (!W) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var c = cv.getContext("2d"), R = function (f, x, y, w, h) { c.fillStyle = f; c.fillRect(x, y, w, h); };
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // u = satuan gambar. Dibatasi lebar supaya empat mesin muat di ponsel.
    var u = Math.min(H / 325, W / 720), by = H * 0.78, ink = "#17302a";
    var body = "#7f938d", dark = "#5b706a", pale = "#c9d3d0";
    R("#f5c52b", 0, H - 12, W, 6);
    for (var i = 0; i < 12; i++) R("#1c4539", W * (i + 0.5) / 12 - 4, by, 8, H - by - 12);

    X.forEach(function (fx, i) {
      var s = st[i], x = fx * W, busy = s.on && clock - s.work < 0.1, t = clock * 8;
      if (i === 0) { // press
        R(dark, x - 62 * u, by - 178 * u, 20 * u, 178 * u); R(dark, x + 42 * u, by - 178 * u, 20 * u, 178 * u);
        R(body, x - 70 * u, by - 196 * u, 140 * u, 46 * u);
        var d = busy ? (0.5 + 0.5 * Math.sin(t * 2)) * 48 * u : 0;
        R(pale, x - 10 * u, by - 150 * u, 20 * u, 46 * u + d); R(ink, x - 36 * u, by - 106 * u + d, 72 * u, 18 * u);
      } else if (i === 1) { // lengan las
        var sw = busy ? Math.sin(t) * 9 * u : s.on ? 0 : -12 * u;
        R(dark, x - 66 * u, by - 70 * u, 34 * u, 70 * u);
        c.lineCap = c.lineJoin = "round"; c.strokeStyle = "#e8812a"; c.lineWidth = 19 * u;
        c.beginPath(); c.moveTo(x - 49 * u, by - 78 * u); c.lineTo(x - 36 * u + sw, by - 172 * u); c.lineTo(x + 24 * u + sw, by - 120 * u); c.stroke();
        c.strokeStyle = ink; c.lineWidth = 7 * u;
        c.beginPath(); c.moveTo(x + 24 * u + sw, by - 112 * u); c.lineTo(x + 12 * u + sw, by - 60 * u); c.stroke();
      } else if (i === 2) { // oven cat
        R(dark, x - 18 * u, by - 214 * u, 36 * u, 46 * u); R(body, x - 78 * u, by - 168 * u, 156 * u, 168 * u);
        R("#38504a", x - 78 * u, by - 60 * u, 156 * u, 60 * u); R(s.on ? "#ff9d42" : "#22332f", x - 54 * u, by - 138 * u, 108 * u, 34 * u);
      } else { // rakit
        R(dark, x - 80 * u, by - 190 * u, 160 * u, 15 * u); R(dark, x + 62 * u, by - 190 * u, 16 * u, 190 * u);
        var ax = x + (busy ? Math.sin(t) * 22 * u : -34 * u), dy = busy ? (0.5 + 0.5 * Math.cos(t * 2)) * 34 * u : 0;
        R(body, ax - 18 * u, by - 182 * u, 36 * u, 28 * u); R(pale, ax - 5 * u, by - 154 * u, 10 * u, 30 * u + dy); R(ink, ax - 15 * u, by - 126 * u + dy, 30 * u, 9 * u);
      }
      // lampu andon
      var lx = x + [50, 66, 58, -66][i] * u, ly = by - [196, 112, 168, 190][i] * u;
      if (i === 1) R(dark, lx - 2 * u, ly, 4 * u, by - ly);
      R(ink, lx - 2 * u, ly - 12 * u, 4 * u, 12 * u);
      R(!s.on && (still || Math.sin(clock * 9) > -0.4) ? "#ff3b30" : "#6b3a36", lx - 9 * u, ly - 29 * u, 18 * u, 17 * u);
      R(s.on ? "#3fcf7f" : "#2c5a43", lx - 9 * u, ly - 46 * u, 18 * u, 17 * u);
    });

    // ban berjalan terus bergerak, barang tertahan di mesin yang berhenti
    R(ink, 0, by, W, 20 * u);
    var off = (clock * SPEED * W) % (34 * u);
    c.fillStyle = "#8fa39d";
    for (var bx = -34 * u + off; bx < W + 34 * u; bx += 34 * u) { c.beginPath(); c.arc(bx, by + 10 * u, 5 * u, 0, 7); c.fill(); }

    // barang: lembaran, panel tertekuk, kotak las, kotak cat, kotak bertutup
    items.forEach(function (k) {
      var x = k.x * W, w = Math.min(50 * u, GAP * W * 0.9), y = by, h = 30 * u, steel = "#f1f5f4", red = "#cf2f27";
      c.save();
      if (k.drop) { c.translate(x, y - Math.sin(Math.min(1, k.drop) * 3) * 80 * u + k.drop * k.drop * 130 * u); c.rotate(k.drop * 3); x = 0; y = 0; c.globalAlpha = Math.max(0, 1 - k.drop); }
      if (k.stage === 0) R(steel, x - w / 2, y - 7 * u, w, 7 * u);
      else if (k.stage === 1) { R(steel, x - w / 2, y - 7 * u, w, 7 * u); R(steel, x - w / 2, y - h, 7 * u, h); R(steel, x + w / 2 - 7 * u, y - h, 7 * u, h); }
      else { R(k.stage > 2 ? red : steel, x - w / 2, y - h, w, h); R(k.stage > 2 ? "#9c2019" : "#9fb0ab", x - w / 2, y - 7 * u, w, 7 * u); }
      if (k.stage > 3) { R(ink, x - w / 2 - 2 * u, y - h - 5 * u, w + 4 * u, 6 * u); c.strokeStyle = ink; c.lineWidth = 4 * u; c.strokeRect(x - w * 0.2, y - h - 14 * u, w * 0.4, 10 * u); }
      c.restore();
    });
    // percikan las di depan barang
    if (st[1].on && clock - st[1].work < 0.1 && !still) for (var k = 0; k < 11; k++) {
      var a = (clock * 3 + k / 11) % 1, an = k * 2.4;
      R(a < 0.5 ? "#fff" : "#f5c52b", X[1] * W + 12 * u + Math.cos(an) * a * 46 * u, by - 52 * u + Math.sin(an) * a * 24 * u + a * a * 30 * u, 5 * u, 5 * u);
    }
  }
  function pauseLabel() { $("pause").textContent = paused ? "Jalankan" : "Jeda"; }
  $("pause").addEventListener("click", function () { paused = !paused; pauseLabel(); });

  /* ---------- 2. Kertas atau tablet ---------- */
  // sumbu waktu: 06.00 hari ini sampai 09.00 besok = 1620 menit
  function late() {
    var m = +$("l-in").value, d = 1620 - m, r = d % 60;
    $("l-time").textContent = hhmm(m);
    $("l-in").setAttribute("aria-valuetext", hhmm(m));
    $("l-paper").textContent = Math.floor(d / 60) + " jam" + (r ? " " + r + " menit" : "");
    $("gap-p").style.left = $("gap-d").style.left = m / 16.2 + "%";
    $("gap-p").style.width = 100 - m / 16.2 + "%";
  }
  $("l-in").addEventListener("input", late);

  /* ---------- 3. Form kertas menjadi isian tablet ---------- */
  // [label, tulisan tangan, isian]: angka = tombol tambah kurang, array = pilihan
  var FORMS = [
    { n: "Laporan produksi", f: [["Mesin", "press 1", ["Press 1", "Press 2", "Las"]], ["Hasil bagus", "142 (?)", 140], ["Reject", "3 / 8 ?", 3], ["Sebab berhenti", "gnti ctkn", ["Cetakan", "Bahan", "Rusak"]]], ok: "Supervisor langsung melihat hasil dan reject mesin ini." },
    { n: "Checklist mutu dan K3", f: [["APD lengkap", "v", ["Ya", "Tidak"]], ["Tombol darurat", "v (blm dicoba)", ["Berfungsi", "Rusak"]], ["Lantai bebas oli", "x", ["Ya", "Tidak"]], ["Jumlah temuan", "1 ato 2", 1]], ok: "Temuan diteruskan ke penanggung jawab area." },
    { n: "Permintaan perbaikan", f: [["Mesin", "oven cat", ["Oven cat", "Press 1", "Las"]], ["Gejala", "bunyi aneh", ["Bunyi", "Panas", "Bocor"]], ["Tingkat", "PENTING!!", ["Bisa nanti", "Sekarang"]], ["Sudah berapa hari", "lupa, 2?", 2]], ok: "Tim perawatan menerima permintaan ini beserta riwayat mesinnya." },
    { n: "Kartu stok", f: [["Barang", "baut M8", ["Baut M8", "Filter", "Cat merah"]], ["Gerakan", "ambil", ["Masuk", "Keluar"]], ["Jumlah", "50 an", 50], ["Untuk", "rakit", ["Press", "Las", "Rakit"]]], ok: "Catatan stok gudang langsung berubah." }
  ];
  var cur = 0, chosen = false;
  FORMS.forEach(function (f, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = f.n;
    b.addEventListener("click", function () { cur = i; chosen = true; showForm(); if (window.refreshSimNote) window.refreshSimNote(); });
    $("picks").append(b);
  });
  function showForm() {
    var F = FORMS[cur];
    Array.from($("picks").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === cur)); });
    $("paper").innerHTML = "<h3>" + F.n + "</h3>" + F.f.map(function (r) { return "<div><span>" + r[0] + "</span><i>" + r[1] + "</i></div>"; }).join("");
    $("digital").innerHTML = "<h3>" + F.n + "</h3>" + F.f.map(function (r, i) {
      var inner = Array.isArray(r[2])
        ? r[2].map(function (o) { return '<button type="button" data-o aria-pressed="false">' + o + "</button>"; }).join("")
        : '<button type="button" data-n="-1" aria-label="Kurangi ' + r[0] + '">−</button><output>' + r[2] + '</output><button type="button" data-n="1" aria-label="Tambah ' + r[0] + '">+</button>';
      return '<div class="fld" data-i="' + i + '" role="group" aria-label="' + r[0] + '"><span>' + r[0] + '</span><div class="set">' + inner + "</div></div>";
    }).join("") + '<button type="button" class="send">Kirim</button><p class="sent" role="status"></p>';
  }
  function hot(e) {
    var f = e.type === "pointerleave" ? null : e.target.closest(".fld");
    $("paper").querySelectorAll("div").forEach(function (r, i) { r.classList.toggle("hot", !!f && i === +f.dataset.i); });
  }
  ["pointerover", "focusin", "pointerleave"].forEach(function (n) { $("digital").addEventListener(n, hot); });
  $("digital").addEventListener("click", function (e) {
    var b = e.target.closest("button"), say = $("digital").querySelector(".sent");
    if (!b) return;
    if (b.dataset.n) { var o = b.parentNode.querySelector("output"); o.textContent = Math.max(0, +o.textContent + +b.dataset.n); say.textContent = ""; }
    else if ("o" in b.dataset) { Array.from(b.parentNode.children).forEach(function (k) { k.setAttribute("aria-pressed", String(k === b)); }); say.textContent = ""; }
    else {
      var miss = Array.from($("digital").querySelectorAll(".fld")).filter(function (f) { return f.querySelector("[data-o]") && !f.querySelector('[aria-pressed="true"]'); }).map(function (f) { return f.firstChild.textContent.toLowerCase(); });
      say.textContent = miss.length ? "Pilih dulu: " + miss.join(", ") + "." : "Terkirim. " + FORMS[cur].ok;
    }
  });
  window.simNote = function () { return chosen ? "form yang paling merepotkan adalah " + FORMS[cur].n.toLowerCase() + "." : ""; };

  /* ---------- 4. Denah ---------- */
  $("p-lines").innerHTML = [0, 1, 2, 3, 4, 5].map(function (i) {
    var x = 36 + (i % 3) * 120, y = i < 3 ? 40 : 270;
    return '<g class="ln"><rect x="' + x + '" y="' + y + '" width="94" height="160" rx="4"/><text x="' + (x + 47) + '" y="' + (y + 90) + '">Lini ' + (i + 1) + "</text></g>";
  }).join("");
  var steps = Array.from($("stages").querySelectorAll("button"));
  steps.forEach(function (b, i) {
    b.addEventListener("click", function () {
      steps.forEach(function (k, j) { k.setAttribute("aria-pressed", String(j === i)); });
      $("plan").dataset.s = i;
      Array.from($("p-lines").children).forEach(function (g, j) { g.setAttribute("class", "ln" + (i === 3 || (i && !j) ? " on" : "") + (i === 2 && !j ? " fix" : "")); });
    });
  });

  /* ---------- 5. Ban berjalan mengikuti scroll ---------- */
  var belts = Array.from(document.querySelectorAll(".belt"));
  function roll() {
    belts.forEach(function (b) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--p", still ? 0.5 : clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1).toFixed(4));
    });
  }
  addEventListener("scroll", roll, { passive: true });
  addEventListener("resize", roll);

  var inView = true;
  new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }).observe(document.querySelector(".floor"));
  var last = 0, acc = 0;
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (inView) {
      if (!paused && !over) { step(dt); acc += dt; if (acc > 0.2) { acc = 0; board(); } }
      draw();
    }
    requestAnimationFrame(loop);
  }
  reset(); ui(); board(); pauseLabel(); late(); showForm(); roll();
  requestAnimationFrame(loop);
})();
