(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var END = 26;

  /* ---------- 1. Bangunan isometrik sebagai fungsi dari minggu ---------- */
  var S = 46;
  var P = function (x, y, z) { return ((x - y) * 0.866 * S).toFixed(1) + " " + ((x + y) * 0.5 * S - z * S).toFixed(1); };
  var face = function (c, pts) { return '<path class="' + c + '" d="M' + pts.map(function (p) { return P(p[0], p[1], p[2]); }).join("L") + 'Z"/>'; };
  var line = function (c, pts) { return '<path class="' + c + '" d="M' + pts.map(function (p) { return P(p[0], p[1], p[2]); }).join("L") + '"/>'; };
  function box(x, y, z, w, d, h) {
    var X = x + w, Y = y + d, Z = z + h;
    return face("f3", [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]) + face("f2", [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]) + face("f1", [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]);
  }
  function building(w, hl) {
    var pr = function (a, b) { return Math.max(0, Math.min(1, (w - a) / (b - a))); }, o = "", k, t;
    var g = function (id, s) { if (s) o += '<g class="' + (hl === id ? "hl" : "") + '">' + s + "</g>"; };
    var cols = [[0, 0], [3, 0], [0, 4], [6, 0], [3, 4], [6, 4]];
    for (k = -1; k <= 9; k += 2) o += line("grid", [[k, -1, 0], [k, 5, 0]]);
    for (k = -1; k <= 5; k += 2) o += line("grid", [[-1, k, 0], [9, k, 0]]);
    if ((t = pr(0.5, 4))) g("foot", cols.map(function (c, i) { var q = Math.min(1, Math.max(0, t * 2 - i * 0.2)); return q ? box(c[0] - 0.45, c[1] - 0.45, 0, 0.9, 0.9, 0.35 * q) : ""; }).join(""));
    if ((t = pr(4, 6))) g("floor", box(-0.5, -0.5, 0, 7 * t, 5, 0.4));
    if ((t = pr(15, 18))) g("wall", face("f2", [[0, 0, 0.4], [6, 0, 0.4], [6, 0, 0.4 + 2.8 * t], [0, 0, 0.4 + 2.8 * t]]) + face("f3", [[0, 0, 0.4], [0, 4, 0.4], [0, 4, 0.4 + 2.8 * t], [0, 0, 0.4 + 2.8 * t]]));
    if (pr(19, 21)) g("pipe", box(3.4, 1.6, 0.4, 1, 0.7, 0.55));
    if ((t = pr(6, 9))) g("col", cols.map(function (c, i) { var q = Math.min(1, Math.max(0, t * 2 - i * 0.2)); return q ? box(c[0] - 0.12, c[1] - 0.12, 0.4, 0.24, 0.24, 2.8 * q) : ""; }).join(""));
    if ((t = pr(9, 11.5))) g("beam", box(-0.1, -0.1, 3.2, 6.2 * t, 0.2, 0.2) + box(-0.1, -0.1, 3.2, 0.2, 4.2 * t, 0.2) + box(2.9, -0.1, 3.2, 0.2, 4.2 * t, 0.2) + box(5.9, -0.1, 3.2, 0.2, 4.2 * t, 0.2) + box(-0.1, 3.9, 3.2, 6.2 * t, 0.2, 0.2));
    if ((t = pr(11.5, 14))) g("truss", [0, 1.5, 3, 4.5, 6].map(function (x, i) { return t * 5 > i ? line("nf", [[x, 0, 3.4], [x, 2, 4.5], [x, 4, 3.4], [x, 0, 3.4]]) + line("nf", [[x, 1, 3.95], [x, 2, 3.4], [x, 3, 3.95]]) + line("nf", [[x, 2, 3.4], [x, 2, 4.5]]) : ""; }).join("") + line("nf", [[0, 2, 4.5], [6 * t, 2, 4.5]]));
    if ((t = pr(14, 16))) {
      var r = face("f3", [[-0.3, -0.3, 3.25], [-0.3 + 6.6 * t, -0.3, 3.25], [-0.3 + 6.6 * t, 2, 4.55], [-0.3, 2, 4.55]]) + face("f1", [[-0.3, 4.3, 3.25], [-0.3 + 6.6 * t, 4.3, 3.25], [-0.3 + 6.6 * t, 2, 4.55], [-0.3, 2, 4.55]]);
      for (k = 0.5; k < 6.3 * t; k += 0.8) r += line("nf", [[k, 4.3, 3.25], [k, 2, 4.55]]);
      g("roof", r);
    }
    if ((t = pr(16, 19))) {
      var c = P(8, 2, 0).split(" ").map(Number), rx = 0.85 * 1.2247 * S, ry = 0.85 * 0.7071 * S, h = 2.3 * S * t;
      g("tank", '<path class="f2" d="M' + (c[0] - rx) + " " + c[1] + "A" + rx + " " + ry + " 0 0 0 " + (c[0] + rx) + " " + c[1] + "V" + (c[1] - h) + "H" + (c[0] - rx) + 'Z"/><ellipse class="f1" cx="' + c[0] + '" cy="' + (c[1] - h) + '" rx="' + rx + '" ry="' + ry + '"/>');
    }
    if ((t = pr(19, 22))) {
      var pts = [[7.3, 2.7, 0.7], [7.3, 4.5, 0.7], [4, 4.5, 0.7], [4, 2.3, 0.7]], n = t * 3, s = pts.slice(0, Math.floor(n) + 1), i = Math.floor(n), f = n - i;
      if (i < 3) s.push(pts[i].map(function (v, j) { return v + (pts[i + 1][j] - v) * f; }));
      g("pipe", line("pipe-o", s) + line("pipe-i", s));
    }
    return o;
  }

  /* ---------- 2. Register: sejak awal atau dikejar di akhir ---------- */
  // [minggu, judul, bagian bangunan, alasan bila terlambat (kosong = masih bisa disusulkan)]
  var DOCS = [
    [2, "Foto tulangan pondasi", "foot", "Sudah tertutup lantai"], [4, "Uji tekan beton", "foot", "Sampel tidak diambil"], [6, "Berita acara lantai", "floor", ""], [9, "Foto pemasangan kolom", "col", ""],
    [11, "Inspeksi sambungan baut", "beam", "Sudah tertutup atap"], [13, "Laporan bulan ke-3", "truss", "Catatan harian tidak ada"], [14, "As-built rangka atap", "truss", ""], [16, "Foto penutup atap", "roof", ""],
    [18, "Berita acara dinding", "wall", ""], [20, "As-built jalur pipa", "pipe", ""], [22, "Uji tekan pipa", "pipe", ""], [24, "Manual dan garansi", "tank", ""]
  ];
  var week = still ? 15 : 0, mode = "awal", sel = -1, playing = false, touched = false, lastSite = "";
  DOCS.forEach(function (d, i) {
    var li = document.createElement("li");
    li.innerHTML = '<button type="button" aria-pressed="false"><i>' + d[0] + "</i><span>" + d[1] + "</span><em></em></button>";
    li.firstChild.addEventListener("click", function () { sel = sel === i ? -1 : i; paint(); });
    $("docs").append(li);
  });
  function status(d) {
    if (mode === "awal") return week < d[0] ? "" : week < d[0] + 0.8 ? "Draf" : week < d[0] + 1.6 ? "Ditinjau" : "Disetujui";
    if (week < d[0] || week < 22) return "";
    return d[3] ? "Hilang" : week >= 22 + DOCS.indexOf(d) / 4 ? "Draf" : "";
  }
  function paint() {
    var n = { Draf: 0, Ditinjau: 0, Disetujui: 0, Hilang: 0, "": 0 };
    DOCS.forEach(function (d, i) {
      var b = $("docs").children[i].firstChild, s = status(d), e = b.lastChild, t = s || (week >= d[0] ? "Belum dicatat" : "");
      n[s]++;
      if (e.textContent !== t) { e.textContent = t; e.className = s === "Disetujui" ? "ok" : s === "Hilang" ? "lost" : s ? "draf" : ""; }
      b.disabled = !s;
      b.setAttribute("aria-pressed", String(i === sel && !!s));
    });
    if (sel >= 0 && !status(DOCS[sel])) sel = -1;
    var w = Math.floor(week), m;
    if (week >= END) m = mode === "awal" ? "Proyek selesai. 12 dari 12 dokumen disetujui, siap serah terima." : "Proyek selesai. 8 dokumen masih draf dan 4 tidak bisa dilengkapi lagi.";
    else if (mode === "awal") m = week < 2 ? "Dokumen terkumpul mengikuti pekerjaan. Klik salah satunya untuk melihat bagiannya." : n.Disetujui + " dari 12 dokumen sudah disetujui.";
    else m = week < 22 ? "Pekerjaan jalan terus. Belum ada yang dicatat." : "Mulai dikejar. Sebagian sudah tidak bisa difoto.";
    if ($("sum").textContent !== m) $("sum").textContent = m;
    $("week-l").textContent = "Minggu " + w;
    $("week").value = week;
    $("week").setAttribute("aria-valuetext", "Minggu " + w);
    var hl = sel >= 0 ? DOCS[sel][2] : "", key = week.toFixed(1) + hl;
    if (key !== lastSite) { lastSite = key; $("site").innerHTML = building(week, hl); }
    var d = DOCS[sel];
    $("snap").hidden = !d;
    if (d && $("snap").dataset.k !== sel + mode) {
      var lost = status(d) === "Hilang";
      $("snap").dataset.k = sel + mode;
      $("snap-svg").innerHTML = lost ? "" : building(d[0], d[2]);
      $("snap-svg").style.display = lost ? "none" : "";
      $("snap-t").textContent = d[1];
      $("snap-d").textContent = lost ? d[3] + ", jadi dokumen ini tidak bisa dibuat lagi." : mode === "awal" ? "Dicatat di minggu ke-" + d[0] + ", saat bagian ini masih terlihat." : "Disusun belakangan, jadi masih menunggu pemeriksaan.";
    }
    if (window.refreshSimNote) window.refreshSimNote();
  }
  function play(v) { playing = v; $("run").textContent = v ? "Jeda" : week >= END ? "Putar ulang" : "Putar proyek"; }
  $("run").addEventListener("click", function () { if (!playing && week >= END) week = 0; play(!playing); });
  $("week").addEventListener("input", function (e) { week = +e.target.value; touched = true; play(false); paint(); });
  $("mode").addEventListener("change", function (e) { mode = e.target.value; sel = -1; if (week < 3) { week = 0; play(!still); } paint(); });
  $("snap-x").addEventListener("click", function () { var i = sel; sel = -1; paint(); $("docs").children[i].firstChild.focus({ preventScroll: true }); });
  var last = 0;
  (function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (playing) { week = Math.min(END, week + dt * 2.2); if (week >= END) play(false); paint(); }
    requestAnimationFrame(loop);
  })(0);
  window.simNote = function () { return touched && week > 0 && week < END ? "proyek kami kira-kira di tahap minggu ke-" + Math.floor(week) + " pada proyek contoh." : ""; };

  /* ---------- 3. Revisi as-built ---------- */
  var REV = [
    { r: "0", t: "Gambar rencana", d: "Pipa lurus dari pompa ke tangki.", p: "M170 220H590" },
    { r: "A", t: "Jalur digeser", d: "Ada kolom baja tepat di jalur pipa.", p: "M170 220H290V120H470V220H590", c: [262, 84, 236, 166] },
    { r: "B", t: "Katup ditambah", d: "Operator perlu menutup aliran tanpa mematikan pompa.", p: "M170 220H290V120H470V220H590", c: [486, 170, 92, 100], v: 1 }
  ];
  function cloud(b) {
    var x = b[0], y = b[1], w = b[2], h = b[3], nx = Math.max(2, Math.round(w / 34)), ny = Math.max(2, Math.round(h / 34)), dx = w / nx, dy = h / ny, d = "M" + x + " " + y, i;
    var a = function (mx, my) { d += "a" + Math.hypot(mx, my) * 0.56 + " " + Math.hypot(mx, my) * 0.56 + " 0 0 1 " + mx + " " + my; };
    for (i = 0; i < nx; i++) a(dx, 0); for (i = 0; i < ny; i++) a(0, dy); for (i = 0; i < nx; i++) a(-dx, 0); for (i = 0; i < ny; i++) a(0, -dy);
    return d;
  }
  var rev = 1;
  REV.forEach(function (r, i) {
    var b = document.createElement("button"); b.type = "button";
    b.innerHTML = "<i>" + r.r + "</i><span><b>" + r.t + "</b>" + r.d + "</span>";
    b.addEventListener("click", function () { rev = i; plan(); });
    $("revs").append(b);
  });
  function plan() {
    var r = REV[rev], s = '<path class="wall" d="M20 20H740V420H20Z"/><rect class="col" x="366" y="206" width="28" height="28"/><rect class="col" x="366" y="40" width="28" height="28"/><rect class="col" x="366" y="372" width="28" height="28"/>';
    s += '<path class="real" d="' + r.p + '"/>';
    if ($("ghost").checked && rev) s += '<path class="planned" d="' + REV[0].p + '"/>';
    s += '<rect class="eq" x="70" y="176" width="100" height="88"/><text x="120" y="228">Pompa</text><circle class="eq" cx="646" cy="220" r="62"/><text x="646" y="228">Tangki</text><text x="458" y="393">Kolom baja</text>';
    if (r.v) s += '<path class="valve" d="M512 200V240L552 200V240Z"/>';
    if (r.c) { var cx = r.c[0] + r.c[2] + 4, cy = r.c[1] - 12; s += '<path class="cloud" pathLength="1" d="' + cloud(r.c) + '"/><path class="tri" d="M' + cx + " " + (cy - 30) + "l22 38h-44z\"/><text class=\"tri-t\" x=\"" + cx + '" y="' + (cy + 3) + '">' + r.r + "</text>"; }
    $("plan").innerHTML = s;
    Array.from($("revs").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === rev)); });
  }
  $("ghost").addEventListener("change", plan);

  /* ---------- 4. Pencarian register ---------- */
  var ALL = [["FOT-001", "Foto tulangan pondasi P1 sampai P6", "Pondasi", 2], ["UJI-002", "Hasil uji tekan beton pondasi", "Pondasi", 4], ["LAP-003", "Laporan progres bulan ke-1", "Semua area", 4], ["BA-004", "Berita acara pengecoran lantai", "Lantai", 6], ["LAP-005", "Laporan progres bulan ke-2", "Semua area", 8], ["FOT-006", "Foto pemasangan kolom baja", "Struktur", 9], ["UJI-007", "Inspeksi sambungan baut kolom dan balok", "Struktur", 11], ["ASB-008", "As-built rangka atap", "Atap", 14], ["FOT-009", "Foto penutup atap dan talang", "Atap", 16], ["BA-010", "Berita acara pemasangan dinding", "Dinding", 18], ["FOT-011", "Foto dudukan pompa", "Utilitas", 19], ["ASB-012", "As-built jalur pipa pompa ke tangki", "Utilitas", 20], ["UJI-013", "Uji tekan pipa dan tangki", "Utilitas", 22], ["MAN-014", "Manual operasi pompa", "Utilitas", 24], ["MAN-015", "Kartu garansi pompa dan penutup atap", "Semua area", 24], ["BA-016", "Berita acara serah terima", "Semua area", 26]];
  var KIND = { "": "Semua", FOT: "Foto", LAP: "Laporan", UJI: "Hasil uji", ASB: "As-built", BA: "Berita acara", MAN: "Manual" }, kind = "";
  Object.keys(KIND).forEach(function (k) { var b = document.createElement("button"); b.type = "button"; b.textContent = KIND[k]; b.dataset.k = k; b.addEventListener("click", function () { kind = k; find(); }); $("kinds").append(b); });
  function find() {
    var words = $("q").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var hit = ALL.filter(function (d) { var t = d.slice(0, 3).join(" ").toLowerCase(); return (!kind || d[0].indexOf(kind + "-") === 0) && words.every(function (w) { return t.indexOf(w) >= 0; }); });
    $("rows").textContent = "";
    hit.forEach(function (d) {
      var tr = document.createElement("tr");
      d.forEach(function (v) {
        var td = document.createElement("td"), s = String(v), low = s.toLowerCase(), at = -1, w = words.find(function (x) { return (at = low.indexOf(x)) >= 0; });
        if (w) { var m = document.createElement("mark"); m.textContent = s.slice(at, at + w.length); td.append(s.slice(0, at), m, s.slice(at + w.length)); } else td.textContent = s;
        tr.append(td);
      });
      $("rows").append(tr);
    });
    $("count").textContent = hit.length ? hit.length + " dari " + ALL.length + " dokumen" : "Tidak ada yang cocok. Coba kata lain atau pilih Semua.";
    Array.from($("kinds").children).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === kind)); });
  }
  $("q").addEventListener("input", find);

  paint(); plan(); find(); play(!still);
})();
