(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var S = window.SCENES, dpr = Math.min(2, devicePixelRatio || 1);

  // Menyamakan resolusi canvas dengan ukuran tampilnya, lalu menggambar satu adegan
  function paint(cv, scene, p, shake) {
    var W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    var w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var c = cv.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake) {
      var a = Math.min(W, H) * 0.014;
      c.translate(W / 2 + (Math.sin(shake * 7.3) + Math.sin(shake * 13.1)) * a, H / 2 + (Math.cos(shake * 8.9) + Math.sin(shake * 17)) * a);
      c.rotate(Math.sin(shake * 5.1) * 0.012);
      c.scale(1.12, 1.12); c.translate(-W / 2, -H / 2);
    }
    S[scene].draw(c, W, H, p);
  }

  /* ---------- 1. Editor ---------- */
  var GRADES = { Mentah: "saturate(.4) contrast(.72) brightness(1.1)", Netral: "none", Hangat: "sepia(.28) saturate(1.45) contrast(1.05)", Dingin: "hue-rotate(14deg) saturate(.85) contrast(1.1) brightness(.96)", "Hitam putih": "grayscale(1) contrast(1.2)" };
  var RATIOS = { "16:9": [16 / 9, 118], "1:1": [1, 88], "9:16": [9 / 16, 56] };
  var uid = 0, mk = function (s, d) { return { id: ++uid, s: s, d: d }; };
  var clips = [mk("pekerja", 3), mk("malam", 2), mk("fajar", 3), mk("las", 3)];
  var sel = null, pos = 0, playing = false, ratio = "16:9", grade = "Mentah", touched = false;
  var total = function () { return clips.reduce(function (a, c) { return a + c.d; }, 0); };
  var index = function () { return clips.findIndex(function (c) { return c.id === sel; }); };

  Object.keys(S).forEach(function (k) {
    var b = document.createElement("button"); b.type = "button";
    b.setAttribute("aria-label", "Tambahkan klip " + S[k].name);
    b.innerHTML = "<canvas></canvas><span>" + S[k].name + "</span>";
    b.addEventListener("click", function () {
      if (clips.length >= 8) return say("Timeline contoh ini memuat paling banyak 8 klip. Hapus satu dulu.");
      var c = mk(k, 3); clips.push(c); sel = c.id; pos = total() - 3; change(S[k].name + " ditambahkan di akhir.");
    });
    $("bin").append(b);
  });
  Object.keys(GRADES).forEach(function (g) {
    $("grade").insertAdjacentHTML("beforeend", '<label><input type="radio" name="grade" value="' + g + '"' + (g === grade ? " checked" : "") + "><span>" + g + "</span></label>");
  });

  function say(t) { $("hint").textContent = t; }
  function change(t) { touched = true; layout(); frameView(); if (t) say(t); if (window.refreshSimNote) window.refreshSimNote(); }

  // Elemen klip dipakai ulang supaya fokus keyboard dan seretan tidak putus
  var els = {};
  function layout() {
    var T = total(), lane = $("lane-v"), keep = {};
    clips.forEach(function (c, i) {
      var e = els[c.id];
      if (!e) {
        e = els[c.id] = document.createElement("button"); e.type = "button"; e.className = "clip";
        e.innerHTML = "<canvas></canvas><span>" + S[c.s].name + "</span>";
        bindDrag(e, c);
      }
      keep[c.id] = 1;
      e.style.width = c.d / T * 100 + "%";
      e.setAttribute("aria-pressed", String(c.id === sel));
      e.setAttribute("aria-label", S[c.s].name + ", " + c.d + " detik, urutan " + (i + 1) + " dari " + clips.length);
      if (lane.children[i] !== e) {
        // pindahkan tetangganya, bukan klip yang sedang diseret
        if (e.classList.contains("drag") || e === document.activeElement) { while (lane.children[i] && lane.children[i] !== e) lane.append(lane.children[i]); if (!lane.contains(e)) lane.append(e); }
        else lane.insertBefore(e, lane.children[i] || null);
      }
    });
    Object.keys(els).forEach(function (id) { if (!keep[id]) { els[id].remove(); delete els[id]; } });
    clips.forEach(function (c) { paint(els[c.id].querySelector("canvas"), c.s, 0.5); });
    var i = index(), q = function (d) { return $("tools").querySelector("[data-do=" + d + "]"); }, c = clips[i];
    q("left").disabled = i < 1; q("right").disabled = i < 0 || i === clips.length - 1;
    q("short").disabled = !c || c.d <= 1; q("long").disabled = !c || c.d >= 6; q("del").disabled = !c || clips.length < 2;
    audio();
  }
  function move(from, to) { clips.splice(to, 0, clips.splice(from, 1)[0]); }
  function startOf(i) { return clips.slice(0, i).reduce(function (a, c) { return a + c.d; }, 0); }

  function bindDrag(e, c) {
    var x0 = null, moved = false;
    e.addEventListener("pointerdown", function (ev) { if (ev.button) return; x0 = ev.clientX; moved = false; e.setPointerCapture(ev.pointerId); });
    e.addEventListener("pointermove", function (ev) {
      if (x0 === null) return;
      if (!moved && Math.abs(ev.clientX - x0) < 6) return;
      moved = true; e.classList.add("drag");
      var box = $("lane-v").getBoundingClientRect(), t = (ev.clientX - box.left) / box.width * total(), i = clips.indexOf(c), others = clips.filter(function (k) { return k !== c; });
      var a = 0, to = 0;
      others.forEach(function (k) { if (t > a + k.d * 0.45 + (others.indexOf(k) >= i ? c.d : 0)) to++; a += k.d; });
      if (to !== i) { move(i, to); sel = c.id; change(S[c.s].name + " sekarang urutan " + (to + 1) + "."); }
    });
    var end = function () { x0 = null; e.classList.remove("drag"); };
    e.addEventListener("pointerup", end); e.addEventListener("pointercancel", end);
    e.addEventListener("click", function () {
      if (moved) { moved = false; return; }
      sel = sel === c.id ? null : c.id;
      if (sel) { pos = startOf(clips.indexOf(c)) + 0.01; say(S[c.s].name + " dipilih. Geser, potong, atau hapus lewat tombol di atas."); }
      layout(); frameView();
    });
  }
  $("tools").addEventListener("click", function (ev) {
    var d = ev.target.dataset.do, i = index(), c = clips[i];
    if (!d || !c) return;
    if (d === "left") move(i, i - 1);
    if (d === "right") move(i, i + 1);
    if (d === "short") c.d--;
    if (d === "long") c.d++;
    if (d === "del") { clips.splice(i, 1); sel = null; }
    pos = Math.min(pos, total() - 0.01);
    if (sel) pos = startOf(index()) + 0.01;
    change(d === "del" ? S[c.s].name + " dihapus." : S[c.s].name + ": " + c.d + " detik, urutan " + (clips.indexOf(c) + 1) + ".");
  });

  function audio() {
    var cv = $("lane-a"), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext("2d"); c.scale(dpr, dpr); c.fillStyle = "#76c79a"; c.beginPath(); c.roundRect(0, 0, W, H, 4); c.fill(); c.fillStyle = "#26282c";
    for (var x = 3; x < W - 2; x += 4) { var v = Math.abs(Math.sin(x * 0.041) * Math.sin(x * 0.37) * 0.8 + Math.sin(x * 0.013) * 0.25) * (H - 8) + 2; c.fillRect(x, (H - v) / 2, 2, v); }
  }
  var fmt = function (s) { return "00:" + String(Math.floor(s)).padStart(2, "0"); };
  var clock = 1;
  function frameView() {
    var T = total(), a = 0, i = 0;
    while (i < clips.length - 1 && pos >= a + clips[i].d) a += clips[i++].d;
    paint($("view"), clips[i].s, clamp((pos - a) / clips[i].d, 0, 1), $("stab").checked || still ? 0 : clock);
    $("ph").style.left = pos / T * 100 + "%";
    $("seek").value = pos / T * 1000;
    $("seek").setAttribute("aria-valuetext", Math.floor(pos) + " detik dari " + T);
    $("tc").textContent = fmt(pos) + " / " + fmt(T);
    $("lower").classList.toggle("on", $("txt").checked && pos / T < 0.58);
  }
  function setPlay(v) { playing = v; $("play").textContent = v ? "Jeda" : "Putar"; }
  $("play").addEventListener("click", function () { if (!playing && pos >= total() - 0.05) pos = 0; setPlay(!playing); });
  $("seek").addEventListener("input", function (e) { pos = Math.min(total() - 0.01, e.target.value / 1000 * total()); frameView(); });
  $("ratio").addEventListener("change", function (e) {
    ratio = e.target.value;
    $("screen").style.setProperty("--ar", RATIOS[ratio][0]);
    $("title").style.setProperty("--wd", RATIOS[ratio][1]);
    change("Ukuran " + ratio + ". Objek utama tetap di tengah bingkai.");
  });
  function setGrade() { $("view").style.filter = GRADES[grade]; }
  $("grade").addEventListener("change", function (e) { grade = e.target.value; setGrade(); change("Warna: " + grade + "."); });
  $("stab").addEventListener("change", function (e) { change(e.target.checked ? "Goyangan kamera diredam." : "Kembali ke goyangan aslinya."); });
  function label() { $("lower").firstChild.textContent = $("co").value.trim() || "Nama perusahaan"; $("lower").lastChild.textContent = "Profil fasilitas produksi"; $("s-lower").firstChild.textContent = $("lower").firstChild.textContent; }
  $("txt").addEventListener("change", function (e) {
    $("lane-t").classList.toggle("on", e.target.checked);
    if (e.target.checked && pos / total() >= 0.58) pos = 0;
    change(e.target.checked ? "Teks tampil di bagian awal video." : "Teks disembunyikan.");
  });
  $("co").addEventListener("input", label);
  new ResizeObserver(frameView).observe($("screen"));
  new ResizeObserver(layout).observe($("lanes"));

  window.simNote = function () {
    return touched ? "susunan " + clips.map(function (c) { return S[c.s].name.toLowerCase(); }).join(", ") + " (" + total() + " detik), ukuran " + ratio + ", warna " + grade.toLowerCase() + "." : "";
  };

  /* ---------- 2. Proses: scroll menggerakkan video ---------- */
  var scrub = $("proses"), caps = Array.from($("caps").children), lastP = -1;
  var RAW = ["malam", "pekerja", "fajar", "las", "crane"], CUT = ["fajar", "crane", "las", "pekerja"];
  function drawScrub() {
    var r = scrub.getBoundingClientRect(), span = r.height - innerHeight;
    if (r.top > innerHeight || r.bottom < 0) return;
    var p = clamp(-r.top / span, 0, 0.9999);
    if (Math.abs(p - lastP) < 0.0001 && $("s-raw").width === Math.round($("s-raw").clientWidth * dpr)) return;
    lastP = p;
    var q = p * 4, st = Math.floor(q), f = q - st;
    caps.forEach(function (li, i) { li.classList.toggle("on", i === st); });
    var scene, sp;
    if (st === 0) { scene = RAW[Math.floor(f * 5)]; sp = (f * 5) % 1; }
    else { var k = (q - 1) / 3 * 5 % 4; scene = CUT[Math.floor(k)]; sp = k % 1; }
    var wipe = clamp((q - 2) / 0.8, 0, 1);
    paint($("s-raw"), scene, sp, st === 0 && !still ? 1 + p * 90 : 0);
    if (wipe > 0) paint($("s-fin"), scene, sp, 0);
    $("s-fin").style.clipPath = "inset(0 " + (1 - wipe) * 100 + "% 0 0)";
    $("wipe").style.left = wipe * 100 + "%";
    $("wipe").style.opacity = wipe > 0 && wipe < 1 ? 1 : 0;
    $("s-lower").classList.toggle("on", q > 3.15);
  }

  /* ---------- 3. Tiga ukuran, satu video ---------- */
  var sizes = Array.from(document.querySelectorAll("[data-size]")), sizesIn = false, sizeT = 0.4;
  var ORDER = ["pekerja", "crane", "las", "drone"];
  function drawSizes() { var k = sizeT / 3.4 % 4; sizes.forEach(function (cv) { paint(cv, ORDER[Math.floor(k)], k % 1, 0); }); }
  new IntersectionObserver(function (e) { sizesIn = e[0].isIntersecting; if (sizesIn) drawSizes(); }).observe(document.querySelector(".trio"));

  /* ---------- 4. Navigasi timeline ---------- */
  var secs = Array.from(document.querySelectorAll("[data-sec]")), nav = $("page-tl"), tabs = secs.map(function (s) {
    var a = document.createElement("a"); a.href = "#" + s.id; a.textContent = s.dataset.sec; a.style.setProperty("--c", "var(--c" + s.dataset.c + ")"); nav.append(a); return a;
  });
  function navPos() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight, i = 0;
    var tops = secs.map(function (s) { return Math.min(max, s.offsetTop); });
    secs.forEach(function (s, k) { if (y >= tops[k] - 2) i = k; });
    var next = i + 1 < secs.length ? tops[i + 1] : max, f = next > tops[i] ? clamp((y - tops[i]) / (next - tops[i]), 0, 1) : 1;
    $("page-ph").style.left = tabs[i].offsetLeft + tabs[i].offsetWidth * f + "px";
    tabs.forEach(function (a, k) { if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  addEventListener("scroll", navPos, { passive: true }); addEventListener("resize", navPos);

  var edIn = true; new IntersectionObserver(function (e) { edIn = e[0].isIntersecting; }).observe($("screen"));
  var last = 0;
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (playing && edIn) { pos += dt; clock += dt; if (pos >= total()) { pos = total() - 0.01; setPlay(false); } frameView(); }
    if (sizesIn && !still) { sizeT += dt; drawSizes(); }
    drawScrub();
    requestAnimationFrame(loop);
  }
  label(); setGrade(); layout(); frameView(); navPos();
  Array.from($("bin").querySelectorAll("canvas")).forEach(function (cv, i) { paint(cv, Object.keys(S)[i], 0.5); });
  if (!still) setPlay(true);
  requestAnimationFrame(loop);
})();
