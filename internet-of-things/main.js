(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var num = function (n, d) { return n.toFixed(d).replace(".", ","); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- 1. Simulasi pompa ---------- */
  var load = 55, wear = false, paused = false, t = 0, minute = 14 * 60;
  // lo/hi = batas peringatan, near = jarak "mendekati batas"
  var ch = {
    suhu: { tag: "S", name: "Suhu bantalan", unit: "°C", d: 1, min: 20, max: 100, hi: 75, near: 5, v: 58 },
    getar: { tag: "G", name: "Getaran", unit: "mm/s", d: 1, min: 0, max: 8, hi: 4.5, near: 0.7, v: 1.8 },
    tekan: { tag: "T", name: "Tekanan pipa", unit: "bar", d: 1, min: 0, max: 7, hi: 5.2, near: 0.5, v: 3.1 },
    level: { tag: "L", name: "Level tangki", unit: "%", d: 0, min: 0, max: 100, lo: 20, hi: 92, near: 6, v: 60 }
  };
  var keys = Object.keys(ch);
  $("reads").innerHTML = keys.map(function (k) {
    var c = ch[k];
    return '<div class="read" id="r-' + k + '"><p><b>' + c.tag + "</b>" + c.name + "</p><strong><span></span> <small>" + c.unit + '</small></strong><div class="gauge" aria-hidden="true"><u></u><i></i></div><em></em></div>';
  }).join("");

  function stateOf(c) {
    var slack = c.state === "alarm" ? c.near * 0.3 : 0; // supaya tidak berkedip di sekitar batas
    if (c.v >= c.hi - slack || (c.lo != null && c.v <= c.lo + slack)) return "alarm";
    if (c.v >= c.hi - c.near || (c.lo != null && c.v <= c.lo + c.near)) return "warn";
    return "";
  }
  function time() { var m = Math.floor(minute) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + "." + String(m % 60).padStart(2, "0"); }

  function push(k, alarm) {
    var c = ch[k], low = c.lo != null && c.v < 50, li = document.createElement("li");
    var head = document.createElement("b"), body = document.createElement("span"), tm = document.createElement("time");
    head.textContent = alarm ? c.name + (low ? " terlalu rendah" : " melewati batas") : c.name + " kembali normal";
    body.textContent = "Pompa 1, " + num(c.v, c.d) + " " + c.unit + (alarm ? ". Batas " + num(low ? c.lo : c.hi, c.d) + " " + c.unit + ". " : ". ");
    tm.textContent = time();
    li.append(head, body, tm);
    if (alarm) {
      li.className = "alarm";
      var b = document.createElement("button"), worn = k === "getar" && wear;
      b.type = "button";
      b.textContent = worn ? "Ganti bantalan" : low ? "Naikkan beban ke 55%" : "Turunkan beban ke 55%";
      b.addEventListener("click", function () {
        if (worn) { wear = false; $("c-wear").checked = false; } else setLoad(55);
        b.remove();
        if (paused) togglePause();
      });
      li.append(b);
    }
    $("msgs").prepend(li);
    while ($("msgs").children.length > 3) $("msgs").lastChild.remove();
    $("msg-empty").hidden = true;
  }

  function paint() {
    var worst = "", count = 0;
    keys.forEach(function (k) {
      var c = ch[k], s = stateOf(c), el = $("r-" + k), pc = function (v) { return clamp((v - c.min) / (c.max - c.min) * 100, 0, 100); };
      if (s === "alarm" && c.state !== "alarm") push(k, true);
      if (s !== "alarm" && c.state === "alarm") push(k, false);
      c.state = s;
      el.className = "read " + s;
      $("tag-" + k).setAttribute("class", "tag " + s);
      el.querySelector("strong span").textContent = num(c.v, c.d);
      el.querySelector("em").textContent = s === "alarm" ? "Perlu ditangani" : s === "warn" ? "Mendekati batas" : "Normal";
      var band = el.querySelector("u"), lo = pc(c.lo == null ? c.min : c.lo);
      band.style.left = lo + "%"; band.style.width = pc(c.hi) - lo + "%";
      el.querySelector("i").style.left = pc(c.v) + "%";
      if (s === "alarm") { worst = "alarm"; count++; } else if (s && !worst) worst = "warn";
    });
    $("nav-state").className = "state " + worst;
    var label = worst === "alarm" ? "Pompa contoh: " + count + " peringatan" : worst ? "Pompa contoh: mendekati batas" : "Pompa contoh: normal";
    var sp = $("nav-state").lastElementChild;
    if (sp.textContent !== label) sp.textContent = label;
    $("clock").textContent = time();
  }

  function wave(x0, x1, y, bottom, amp) {
    var d = "M" + x0 + " " + bottom;
    for (var x = x0; x <= x1; x += 6) d += "L" + x + " " + (y + Math.sin(x / 17 + t * 3) * amp).toFixed(1);
    return d + "L" + x1 + " " + bottom + "Z";
  }
  var off = 0, outOff = 0, angle = 0;
  function draw(dt) {
    var f = load / 100;
    if (!still) { off -= f * 190 * dt; outOff -= (ch.level.v > 1 ? 95 : 0) * dt; angle += f * 620 * dt; }
    $("f1").style.strokeDashoffset = $("f2").style.strokeDashoffset = off;
    $("f3").style.strokeDashoffset = outOff;
    $("f1").style.opacity = $("f2").style.opacity = load ? 1 : 0.25;
    $("impeller").setAttribute("transform", "rotate(" + angle.toFixed(1) + " 350 346)");
    var a = still ? 0 : ch.getar.v * 0.42;
    $("machine").setAttribute("transform", "translate(" + (Math.sin(t * 71) * a).toFixed(2) + " " + (Math.cos(t * 93) * a).toFixed(2) + ")");
    $("tank-water").setAttribute("d", wave(600, 780, 372 - ch.level.v / 100 * 222, 376, still ? 0 : 1 + f * 4));
    $("basin").setAttribute("d", wave(36, 174, 288, 384, still ? 0 : 1.5));
  }
  function step(dt) {
    t += dt; minute += dt;
    var n = function (a) { return (Math.random() - 0.5) * a; };
    var go = function (c, target, tau) { c.v += (target - c.v) * Math.min(1, dt / tau); };
    go(ch.suhu, 35 + load * 0.42 + (wear ? 16 : 0) + n(6), 3);
    go(ch.getar, (load ? 0.8 : 0) + load * 0.018 + (wear ? load * 0.062 : 0) + n(1.6), 0.8);
    go(ch.tekan, 5.8 * Math.pow(load / 100, 1.05) + n(0.8), 0.7);
    ch.level.v = clamp(ch.level.v + (load - 55 - (ch.level.v - 60) * 0.5) * 0.06 * dt, 0, 100);
  }

  function setLoad(v) { load = v; $("c-load").value = v; $("o-load").textContent = v + "%"; }
  $("c-load").addEventListener("input", function (e) { setLoad(+e.target.value); });
  $("c-limit").addEventListener("input", function (e) { ch.suhu.hi = +e.target.value; $("o-limit").textContent = e.target.value + " °C"; paint(); });
  $("c-wear").addEventListener("change", function (e) { wear = e.target.checked; });
  function togglePause() {
    paused = !paused;
    $("c-pause").textContent = paused ? "Lanjutkan simulasi" : "Jeda simulasi";
    $("c-pause").setAttribute("aria-pressed", String(paused));
  }
  $("c-pause").addEventListener("click", togglePause);

  var last = 0, acc = 0, inView = true;
  new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }).observe(document.querySelector(".console"));
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (inView && !paused) {
      step(dt); draw(dt); acc += dt;
      if (acc > 0.2) { acc = 0; paint(); }
    }
    if (!still) movePacket(now);
    requestAnimationFrame(frame);
  }

  /* ---------- 2. Satu shift: keliling atau sensor ---------- */
  var LIMIT = 75, data = [];
  var bump = function (m, mid, w, h) { return h * Math.exp(-Math.pow((m - mid) / w, 2)); };
  for (var m = 0; m <= 480; m += 2) data.push([m, 59 + Math.sin(m / 31) * 2.4 + Math.sin(m / 9) * 0.9 + bump(m, 214, 13, 26) + bump(m, 388, 11, 23)]);
  var at = function (m) { return data[Math.round(m / 2)][1]; };
  var events = [];
  data.forEach(function (p) {
    var l = events[events.length - 1];
    if (p[1] >= LIMIT) { if (l && p[0] - l[1] <= 2) l[1] = p[0]; else events.push([p[0], p[0]]); }
  });

  function chart() {
    var every = +document.querySelector("[name=patrol]:checked").value, sensor = every === 1;
    var W = $("chart").clientWidth, H = 340, L = 44, R = 10, T = 14, B = 34;
    var x = function (m) { return L + m / 480 * (W - L - R); }, y = function (v) { return T + (95 - v) / 45 * (H - T - B); };
    var line = function (a) { return "M" + a.map(function (p) { return x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1); }).join("L"); };
    var pts = [];
    for (var m = 0; m <= 480; m += sensor ? 2 : every) pts.push([m, at(m)]);
    var caught = events.filter(function (e) { return pts.some(function (p) { return p[0] >= e[0] && p[0] <= e[1]; }); }).length;
    var s = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Grafik suhu selama delapan jam dengan dua kejadian di atas batas 75 derajat">';
    [55, 65, 85].forEach(function (v) { s += '<path class="grid" d="M' + L + " " + y(v) + "H" + (W - R) + '"/><text x="0" y="' + (y(v) + 5) + '">' + v + "°</text>"; });
    events.forEach(function (e) { s += '<rect class="zone" x="' + x(e[0]) + '" y="' + T + '" width="' + (x(e[1]) - x(e[0])) + '" height="' + (H - T - B) + '"/>'; });
    s += '<path class="lim" d="M' + L + " " + y(LIMIT) + "H" + (W - R) + '"/><text x="0" y="' + (y(LIMIT) + 5) + '">75°</text>';
    for (var h = 0; h <= 8; h += W < 560 ? 4 : 2) s += '<text x="' + x(h * 60) + '" y="' + (H - 8) + '" text-anchor="' + (h === 8 ? "end" : h ? "middle" : "start") + '">' + String(6 + h).padStart(2, "0") + ".00</text>";
    s += '<path class="real" d="' + line(data) + '"/><path class="seen" d="' + line(pts) + '"/>';
    if (!sensor) pts.forEach(function (p) { s += '<circle class="' + (p[1] >= LIMIT ? "hit" : "dot") + '" r="6.5" cx="' + x(p[0]) + '" cy="' + y(p[1]) + '"/>'; });
    $("chart").innerHTML = s + "</svg>";
    var msg = sensor ? "Sensor menangkap keduanya, tanpa ada yang harus berkeliling."
      : pts.length + " kali mencatat dalam satu shift, " + (caught ? caught + " dari 2 kejadian tertangkap." : "tidak satu pun kejadian tertangkap.");
    if ($("verdict").textContent !== msg) $("verdict").textContent = msg;
  }
  $("patrol").addEventListener("change", chart);
  new ResizeObserver(chart).observe($("chart"));

  /* ---------- 3. Jalur data ---------- */
  var route = "";
  var dist = function () { return Math.round(10 * Math.pow(1000, $("c-dist").value / 100)); }; // 10 m sampai 10 km
  var distText = function () { var d = dist(); return d < 1000 ? Math.round(d / 10) * 10 + " m" : num(d / 1000, 1) + " km"; };
  function pick() {
    var d = dist(), wifi = $("c-wifi").checked, cell = $("c-cell").checked, why, direct = false;
    if (wifi) { route = "Wi-Fi"; direct = true; why = "Jaringan yang sudah ada bisa dipakai, jadi tidak perlu perangkat pengirim tambahan. Kekuatan sinyal tetap diperiksa saat survei."; }
    else if (d <= 3000) { route = "LoRa"; why = "Radio hemat daya untuk jarak jauh. Sensor bisa memakai baterai, dan satu penerima melayani banyak titik. Jangkauannya berkurang bila banyak bangunan."; }
    else if (cell) { route = "Kartu seluler"; why = "Lokasinya terlalu jauh untuk radio langsung, jadi tiap titik mengirim lewat jaringan seluler. Ada biaya paket data bulanan."; }
    else { route = "Perlu survei lokasi"; why = "Jauh dan tanpa sinyal seluler. Pilihannya antara menambah pemancar perantara atau menyimpan data di alat lalu mengambilnya berkala."; }
    $("o-dist").textContent = distText();
    if ($("route-name").textContent !== route) $("route-name").textContent = route;
    $("route-why").textContent = why;
    $("mast").style.opacity = direct ? 0.15 : 1;
    $("link").setAttribute("d", direct ? "M80 108Q240 20 446 76" : "M78 106Q170 30 261 58M279 58Q380 34 446 76");
    $("packet").style.display = route === "Perlu survei lokasi" ? "none" : "";
    $("link").style.opacity = route === "Perlu survei lokasi" ? 0.25 : 1;
    movePacket(0);
    if (window.refreshSimNote) window.refreshSimNote();
  }
  function movePacket(now) {
    var l = $("link"), p = l.getPointAtLength(l.getTotalLength() * ((now / 2200) % 1));
    $("packet").setAttribute("cx", p.x); $("packet").setAttribute("cy", p.y);
  }
  var siteTouched = false;
  ["c-dist", "c-wifi", "c-cell"].forEach(function (id) { $(id).addEventListener("input", function () { siteTouched = true; pick(); }); });

  window.simNote = function () {
    return siteTouched ? "jarak mesin ke kantor sekitar " + distText() + ", Wi-Fi " + ($("c-wifi").checked ? "ada" : "tidak ada") + ", sinyal seluler " + ($("c-cell").checked ? "ada" : "tidak ada") + "." : "";
  };

  pick(); draw(0); paint();
  requestAnimationFrame(frame);
})();
