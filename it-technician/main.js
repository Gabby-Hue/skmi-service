(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Peta jaringan dan pelacakan gangguan ---------- */
  // x, y = posisi di layar lebar (%), mx, my = posisi di ponsel (%)
  var N = {
    net: { n: "Internet", x: 10, y: 52, mx: 50, my: 9, ok: "Sinyal dari penyedia internet masuk. Bukan dari sini.", i: '<circle cx="20" cy="18" r="14"/><path d="M6 18H34M20 4C12 12 12 24 20 32M20 4C28 12 28 24 20 32"/>' },
    router: { n: "Router", x: 28, y: 52, mx: 50, my: 29, ok: "Router menyala dan membagi alamat dengan benar.", i: '<rect x="4" y="18" width="32" height="12" rx="3"/><path d="M11 18V6M29 18V6M11 24H12M18 24H19"/>' },
    sw: { n: "Switch", x: 46, y: 52, mx: 50, my: 49, ok: "Semua kabel di switch terpasang dan lampunya berkedip.", i: '<rect x="3" y="10" width="34" height="15" rx="3"/><path d="M9 15V20M15 15V20M21 15V20M27 15V20M32 15V20"/>' },
    ap: { n: "Wi-Fi ruang rapat", x: 68, y: 13, mx: 13, my: 71, ok: "Pemancar Wi-Fi bekerja normal.", i: '<path d="M5 15C13 6 27 6 35 15M11 21C16 15 24 15 29 21"/><circle cx="20" cy="27" r="2.5"/>' },
    lap: { n: "Laptop tamu", x: 89, y: 13, mx: 13, my: 91, ok: "Laptopnya sehat dan tersambung baik di tempat lain.", i: '<path d="M8 6H32V23H8ZM3 28H37"/>' },
    pc: { n: "Komputer keuangan", x: 78, y: 34, mx: 38, my: 71, ok: "Komputer ini normal.", i: '<path d="M5 5H35V24H5ZM20 24V30M12 30H28"/>' },
    prn: { n: "Printer lantai 2", x: 78, y: 53, mx: 62, my: 71, ok: "Printer menyala, kertas dan tinta cukup.", i: '<path d="M11 12V4H29V12M6 12H34V25H6ZM11 20H29V31H11Z"/>' },
    srv: { n: "Server data", x: 78, y: 72, mx: 87, my: 71, ok: "Server berjalan dan ruang simpannya cukup.", i: '<rect x="8" y="3" width="24" height="13" rx="2"/><rect x="8" y="18" width="24" height="13" rx="2"/><path d="M14 9H15M14 25H15M21 9H27M21 25H27"/>' },
    cam: { n: "CCTV gerbang", x: 78, y: 91, mx: 50, my: 91, ok: "Kamera menyala dan gambarnya jernih.", i: '<path d="M5 9L29 5L33 17L9 22ZM17 21V30H7"/>' }
  };
  var E = [["net", "router"], ["router", "sw"], ["sw", "ap"], ["ap", "lap"], ["sw", "pc"], ["sw", "prn"], ["sw", "srv"], ["sw", "cam"]];
  // hurt = perangkat yang dikeluhkan, bad = kabel yang terganggu, path = urutan pemeriksaan teknisi
  var C = [
    { q: "Wi-Fi ruang rapat putus-putus", hurt: ["lap"], bad: [3], at: "ap", path: ["lap", "ap"], clue: "Ketemu. Pemancar memakai kanal yang sama dengan kantor sebelah, jadi sinyalnya bertabrakan.", fix: "Kanal Wi-Fi diganti, jadwal cek ulang dibuat.", why: "Kanal Wi-Fi bertabrakan" },
    { q: "Printer lantai 2 tidak mencetak", hurt: ["prn"], bad: [5], at: "sw", path: ["prn", "sw"], clue: "Ketemu. Printernya baik, tetapi kabelnya longgar di port 4.", fix: "Kabel diganti dan diberi label.", why: "Kabel longgar di switch" },
    { q: "Rekaman CCTV kosong sejak Senin", hurt: ["cam"], bad: [7], at: "srv", path: ["cam", "sw", "srv"], clue: "Ketemu. Penyimpanan penuh, jadi rekaman baru tidak tersimpan.", fix: "Rekaman lama dihapus otomatis tiap 30 hari.", why: "Penyimpanan server penuh" },
    { q: "Satu kantor tidak bisa internet", hurt: ["lap", "pc", "prn", "srv", "cam", "ap", "sw"], bad: [0, 1, 2, 3, 4, 5, 6, 7], at: "router", path: ["pc", "sw", "router"], clue: "Ketemu. Router terlalu panas dan berhenti bekerja.", fix: "Router dipindah ke rak berventilasi dan diperbarui.", why: "Router terlalu panas" }
  ];
  var cur = 0, seen = [], found = false, fixed = false, no = 214, timer = null;
  var nodes = {}, wires = [], dots = [], NS = "http://www.w3.org/2000/svg";
  E.forEach(function () { var p = document.createElementNS(NS, "path"); $("wires").append(p); wires.push(p); });
  E.forEach(function () { var c = document.createElementNS(NS, "circle"); c.setAttribute("r", 6); $("wires").append(c); dots.push(c); });
  Object.keys(N).forEach(function (k) {
    var n = N[k], b = document.createElement("button");
    b.type = "button"; b.innerHTML = '<svg viewBox="0 0 40 34" aria-hidden="true">' + n.i + "</svg><span>" + n.n + "</span>";
    b.style.cssText = "--x:" + n.x + "%;--y:" + n.y + "%;--mx:" + n.mx + "%;--my:" + n.my + "%";
    b.addEventListener("click", function () { stopAuto(); check(k); });
    nodes[k] = b; $("map").append(b);
  });
  C.forEach(function (c, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = c.q; b.addEventListener("click", function () { open(i); }); $("cases").append(b); });

  function route() {
    var box = $("map").getBoundingClientRect(), tall = innerWidth <= 640;
    E.forEach(function (e, i) {
      var a = nodes[e[0]].getBoundingClientRect(), b = nodes[e[1]].getBoundingClientRect();
      var ax = a.x + a.width / 2 - box.x, ay = a.y + a.height / 2 - box.y, bx = b.x + b.width / 2 - box.x, by = b.y + b.height / 2 - box.y;
      var m = tall ? ay + a.height / 2 + 14 : ax + a.width / 2 + 24;
      wires[i].setAttribute("d", tall ? "M" + ax + " " + ay + "V" + m + "H" + bx + "V" + by : "M" + ax + " " + ay + "H" + m + "V" + by + "H" + bx);
    });
  }
  function say(t) { $("say").textContent = t; }
  function paint() {
    var c = C[cur];
    Object.keys(nodes).forEach(function (k) {
      nodes[k].className = "node" + (fixed && k === c.at ? " fixed" : found && k === c.at ? " found" : (seen.indexOf(k) >= 0 ? " seen" : "") + (!fixed && c.hurt.indexOf(k) >= 0 ? " hurt" : ""));
    });
    wires.forEach(function (w, i) { var on = c.bad.indexOf(i) >= 0; w.setAttribute("class", on ? (fixed ? "ok" : "bad") : ""); dots[i].style.display = on && !fixed ? "none" : ""; });
    Array.from($("cases").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === cur)); });
    $("fix").hidden = !found || fixed;
    $("auto").disabled = found || !!timer;
  }
  function stopAuto() { clearTimeout(timer); timer = null; }
  function open(i) { stopAuto(); cur = i; seen = []; found = fixed = false; say("Keluhan masuk: " + C[i].q.toLowerCase() + ". Bagian jingga terganggu. Mulai periksa dari mana?"); paint(); }
  function check(k) {
    var c = C[cur];
    if (fixed) { say("Gangguan ini sudah selesai. Pilih keluhan lain untuk mencoba lagi."); return; }
    if (found && k !== c.at) return;
    if (seen.indexOf(k) < 0) seen.push(k);
    if (k === c.at) { found = true; stopAuto(); say(c.clue); } else say(N[k].n + ": " + N[k].ok);
    paint();
  }
  $("auto").addEventListener("click", function () {
    var p = C[cur].path, i = 0;
    seen = [];
    (function next() { timer = setTimeout(next, 1500); check(p[i++]); })();
  });
  $("fix").addEventListener("click", function () {
    var c = C[cur], li = document.createElement("li");
    fixed = true; no++;
    li.innerHTML = "<b>#" + no + "</b><span>" + c.q + "</span><span><small>Penyebab</small>" + c.why + "</span><span><small>Tindakan</small>" + c.fix + "</span><span><small>Diperiksa</small>" + seen.length + " titik</span>";
    $("log").prepend(li); $("log-empty").hidden = true;
    say("Selesai dan tercatat sebagai tiket #" + no + ". " + (seen.length <= c.path.length ? "Pelacakan Anda rapi." : "Teknisi kami cukup memeriksa " + c.path.length + " titik."));
    paint(); $("auto").focus({ preventScroll: true });
    if (cur < C.length - 1) $("cases").children[cur + 1].focus({ preventScroll: true });
  });
  new ResizeObserver(route).observe($("map"));
  if (document.fonts) document.fonts.ready.then(route);
  function flow(now) {
    wires.forEach(function (w, i) { var L = w.getTotalLength(); if (!L) return; var p = w.getPointAtLength(L * ((now / 2600 + i * 0.37) % 1)); dots[i].setAttribute("cx", p.x); dots[i].setAttribute("cy", p.y); });
    if (!still && inView) requestAnimationFrame(flow);
  }
  var inView = false;
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting, start = v && !inView; inView = v; if (start) requestAnimationFrame(flow); }).observe($("map"));

  /* ---------- 2. Cadangan data ---------- */
  $("days").innerHTML = Array.from({ length: 30 }, function (_, i) { return "<i>" + (i + 1) + "</i>"; }).join("");
  function days() {
    var d = +$("d-in").value, f = +document.querySelector("[name=freq]:checked").value, safe = f ? Math.floor((d - 1) / f) * f : 0, lost = d - safe;
    $("d-out").textContent = d;
    Array.from($("days").children).forEach(function (e, i) { var n = i + 1; e.className = n === d ? "boom" : n > d ? "next" : n <= safe ? "safe" : "lost"; });
    $("d-res").textContent = f ? lost + " hari kerja perlu diulang. " + (safe ? "Data sampai hari ke-" + safe + " bisa dikembalikan." : "Cadangan bulan ini belum sempat dibuat.") : "Semua hilang: " + lost + " hari ini dan semua data sebelumnya.";
  }
  $("d-in").addEventListener("input", days); $("freq").addEventListener("change", days);
  $("days").addEventListener("click", function (e) { if (e.target.tagName === "I") { $("d-in").value = e.target.textContent; days(); } });

  /* ---------- 3. Jam kerja yang hilang ---------- */
  var used = false, hours = 0;
  function cost() {
    var a = +$("r1").value, b = +$("r2").value, c = +$("r3").value;
    hours = Math.round(a * b * c / 60);
    $("o1").textContent = a + " orang"; $("o2").textContent = b + " kali"; $("o3").textContent = c + " menit";
    $("hours").textContent = hours + " jam";
    $("hours-s").textContent = "kerja hilang tiap bulan, setara " + (hours / 8).toFixed(1).replace(".", ",").replace(",0", "") + " hari kerja satu orang.";
    if (window.refreshSimNote) window.refreshSimNote();
  }
  ["r1", "r2", "r3"].forEach(function (id) { $(id).addEventListener("input", function () { used = true; cost(); }); });
  window.simNote = function () { return used ? "sekitar " + $("r2").value + " gangguan per bulan, kira-kira " + hours + " jam kerja hilang." : ""; };

  /* ---------- 4. Layanan: colokan dan centang formulir saling mengikuti ---------- */
  [["Komputer", "Pemasangan, perbaikan, dan peningkatan."], ["Jaringan dan Wi-Fi", "Kabel, rak, router, dan titik Wi-Fi."], ["Printer", "Pemasangan, berbagi printer, perbaikan ringan."], ["CCTV dan absensi", "Pemasangan dan pengecekan rekaman."], ["Cadangan data", "Jadwal otomatis dan uji pengembalian."], ["Akun dan lisensi", "Email kantor, hak akses, masa lisensi."]].forEach(function (s) {
    var b = document.createElement("button"), l = document.createElement("label");
    b.type = "button"; b.innerHTML = "<b>" + s[0] + "</b><span>" + s[1] + "</span>"; b.setAttribute("aria-pressed", "false");
    l.innerHTML = '<input type="checkbox" value="' + s[0] + '" />' + s[0];
    var c = l.firstChild, sync = function () { b.setAttribute("aria-pressed", String(c.checked)); };
    b.addEventListener("click", function () { c.checked = !c.checked; sync(); }); c.addEventListener("change", sync);
    $("ports").append(b); $("opts").append(l);
  });

  open(0); route(); flow(700); days(); cost();
})();
