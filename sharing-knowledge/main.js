(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 1. Penyusun workshop ---------- */
  var T = ["Model 3D dari gambar 2D", "Gambar kerja", "Desain parametrik", "Excel lanjutan", "Makro VBA", "Slide presentasi", "Sunting video", "Dasar IoT"];
  var COL = ["#ffb3c1", "#b9e3ff", "#c6f0b8", "#fff6c9", "#ffc9a1", "#dccbff", "#b7f0e3", "#ffd7ef"], ROT = [-2, 1.5, -1, 2, -1.5, 1, -2, 1.6];
  var pick = [3, 4], touched = false;
  var hm = function (m) { m = Math.round(m / 5) * 5; return String(Math.floor(m / 60)).padStart(2, "0") + "." + String(m % 60).padStart(2, "0"); };
  T.forEach(function (t, i) {
    var b = document.createElement("button"); b.type = "button"; b.style.cssText = "--c:" + COL[i] + ";--r:" + ROT[i] + "deg";
    b.innerHTML = "<i></i><span>" + t + "</span>";
    b.addEventListener("click", function () { var k = pick.indexOf(i); if (k >= 0) pick.splice(k, 1); else pick.push(i); touched = true; build(); });
    $("notes").append(b);
  });

  // Menit kerja dipetakan ke jam dinding: mulai 09.00, istirahat siang 12.00 sampai 13.00, sehari 6 jam kerja
  function schedule(dur, share) {
    var days = dur === 2 ? 2 : 1, perDay = dur ? 360 : 180, total = days * perDay, out = Array.from({ length: days }, function () { return []; });
    var each = (total - 15 - 20) / pick.length, raw = [["Kenalan dan pemetaan", 15, "o"]];
    pick.forEach(function (i) { raw.push([T[i], each * (1 - share), "m"], [T[i], each * share, "p"]); });
    raw.push(["Tinjauan hasil dan tanya jawab", 20, "o"]);
    var at = 0;
    raw.forEach(function (r) {
      var left = r[1];
      while (left > 0.5) {
        var day = Math.min(days - 1, Math.floor(at / perDay + 1e-6)), inDay = at - day * perDay, edge = inDay < 179.5 ? 180 : 360, len = Math.min(left, edge - inDay);
        if (len < 0.5) break;
        if (len >= 10 || len === r[1]) out[day].push({ t: r[0], k: r[2], s: 540 + inDay + (inDay >= 179.5 ? 60 : 0), l: len });
        at += len; left -= len;
        if (dur && Math.abs(at - day * perDay - 180) < 0.5) out[day].push({ t: "Makan siang", k: "b", s: 720, l: 60 });
      }
    });
    return { days: out, each: each };
  }
  function build() {
    var dur = +document.querySelector("[name=dur]:checked").value, n = +$("n").value, p = +$("p").value, name = ["setengah hari", "1 hari", "2 hari"][dur];
    $("o-n").textContent = n + " orang"; $("o-p").textContent = p + "%";
    Array.from($("notes").children).forEach(function (b, i) { var k = pick.indexOf(i); b.setAttribute("aria-pressed", String(k >= 0)); b.firstChild.textContent = k >= 0 ? k + 1 : ""; });
    var box = $("agenda"), say = "";
    box.textContent = "";
    $("ag-t").textContent = pick.length ? "Agenda " + name + ", " + pick.length + " topik" : "Papan masih kosong";
    if (!pick.length) box.innerHTML = '<p class="empty">Klik kertas tempel di atas. Urutan klik menjadi urutan materi.</p>';
    else {
      var s = schedule(dur, p / 100), K = { o: "#8794a3", m: "var(--blue)", p: "var(--green)", b: "#e3e7ea" };
      box.style.setProperty("--cols", s.days.length);
      s.days.forEach(function (d, di) {
        var sec = document.createElement("div");
        sec.innerHTML = (s.days.length > 1 ? "<h3>Hari " + (di + 1) + "</h3>" : "") + "<ol>" + d.map(function (b, i) {
          return '<li style="--i:' + i + ";--k:" + K[b.k] + ";--h:" + Math.round(Math.max(b.k === "m" || b.k === "p" ? 42 : 27, Math.min(78, b.l * 0.46))) + 'px"><time>' + hm(b.s) + "</time><i></i><span>" + b.t + (b.k === "m" ? "<small>Materi dan contoh</small>" : b.k === "p" ? "<small>Praktik</small>" : "") + "</span></li>";
        }).join("") + "</ol>";
        box.append(sec);
      });
      if (s.each < 75) say = "Tiap topik hanya dapat " + Math.round(s.each / 5) * 5 + " menit. Kurangi topik atau tambah waktunya. ";
    }
    var teach = Math.ceil(n / 12), rows = Math.ceil(n / 8), html = '<div class="t">' + "<i></i>".repeat(teach) + "</div>";
    for (var r = 0; r < rows; r++) html += "<div>" + "<i></i>".repeat(Math.min(8, n - r * 8)) + "</div>";
    $("seats").innerHTML = html; $("seats").setAttribute("aria-label", n + " peserta dan " + teach + " pemateri");
    say += n > 24 ? "Dengan " + n + " orang, sebaiknya dibagi dua gelombang supaya semua sempat praktik." : teach > 1 ? teach + " pemateri, supaya yang tertinggal tetap dibantu." : "Satu pemateri cukup untuk membimbing semua peserta.";
    if ($("room-say").textContent !== say) $("room-say").textContent = say;
    if (window.refreshSimNote) window.refreshSimNote();
  }
  ["dur", "n", "p"].forEach(function (id) { $(id).addEventListener("input", function () { touched = true; build(); }); });
  window.simNote = function () { return touched && pick.length ? "workshop " + ["setengah hari", "1 hari", "2 hari"][+document.querySelector("[name=dur]:checked").value] + " untuk " + $("n").value + " orang, topik " + pick.map(function (i) { return T[i]; }).join(", ") + ", praktik " + $("p").value + "%." : ""; };

  /* ---------- 2. Pelajaran singkat SUMIF ---------- */
  var D = [["Barang", "Jumlah"], ["Baut", 120], ["Mur", 80], ["Baut", 45], ["Ring", 200], ["Baut", 60], ["Total baut", ""]];
  var L = [
    { q: "Pertama, di mana Excel harus mencari nama barangnya?", o: [["B2:B6", "Itu kolom jumlah. Nama barang ada di kolom sebelahnya."], ["A2:A6", "", "Betul. Excel sekarang melihat semua nama barang."], ["A7", "Itu tempat tulisan Total baut, bukan daftarnya."]] },
    { q: "Nama apa yang dicari?", o: [['"Baut"', "", "Betul. Tiga baris cocok, lihat kotak merahnya."], ["120", "Itu jumlahnya. Yang dicari adalah nama barang."], ['"Mur"', "Itu barang lain. Yang ditanya jumlah baut."]] },
    { q: "Kolom mana yang dijumlahkan?", o: [["A2:A6", "Kolom itu berisi tulisan, jadi tidak bisa dijumlahkan."], ["A2:B6", "Terlalu lebar. Pilih kolom angkanya saja."], ["B2:B6", "", "Betul."]] }
  ];
  var st = 0, ANS = ["A2:A6", '"Baut"', "B2:B6"];
  function sheet() {
    $("xl").innerHTML = "<tr><th></th><th>A</th><th>B</th></tr>" + D.map(function (r, i) {
      var inR = i > 0 && i < 6, hit = inR && st > 1 && r[0] === "Baut" ? " hit" : "";
      return "<tr><th>" + (i + 1) + '</th><td class="' + (i ? "" : "hd") + (inR && st > 0 ? " h1" : "") + hit + '">' + r[0] + '</td><td class="n' + (i ? "" : " hd") + (inR && st > 2 ? " h3" + hit : "") + (i === 6 && st > 2 ? " ans" : "") + '">' + (i === 6 && st > 2 ? 225 : r[1]) + "</td></tr>";
    }).join("");
    $("fx").innerHTML = "=SUMIF(" + ANS.map(function (a, i) { return i < st ? '<b class="k' + (i + 1) + '">' + a + "</b>" : "<u>isi</u>"; }).join("; ") + ")";
  }
  function lesson(msg, focus) {
    sheet(); var box = $("ls-o"); box.textContent = ""; $("ls-f").textContent = msg || "";
    var add = function (t, fn) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", function () { fn(b); }); box.append(b); };
    if (st > 2) { $("ls-q").textContent = "225 baut. Anda baru saja memakai SUMIF."; $("ls-f").textContent = "Ganti nama barangnya dan rumus yang sama menghitung mur atau ring. Di kelas, latihannya memakai berkas tim Anda."; add("Ulangi", function () { st = 0; lesson("", true); }); }
    else { $("ls-q").textContent = L[st].q; L[st].o.forEach(function (o) { add(o[0], function (b) { if (o[1]) { b.disabled = true; $("ls-f").textContent = o[1]; } else { st++; lesson(o[2], true); } }); }); }
    if (focus) box.firstChild.focus({ preventScroll: true });
  }
  build(); lesson();
})();
