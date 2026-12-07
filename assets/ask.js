/* Identitas bersama dan formulir WhatsApp. Halaman boleh mengisi window.simNote = function () { return "..."; }
   supaya hasil simulasi ikut masuk ke pesan. */
(function () {
  "use strict";
  var ID = window.SITE || {};
  var semua = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var cfgScript = document.querySelector('script[src*="assets/config.js"]');
  var assetBase = cfgScript ? cfgScript.getAttribute("src").replace(/config\.js.*$/, "") : "../assets/";

  if (ID.brand) {
    semua("[data-nama]").forEach(function (e) { e.textContent = ID.brand; });
    document.title += " | " + ID.brand;
  }
  if (ID.logo) {
    var src = /^(https?:|data:|\/|\.\.?\/)/.test(ID.logo) ? ID.logo : assetBase + ID.logo;
    semua("[data-logo]").forEach(function (e) {
      var i = new Image();
      i.src = src;
      i.alt = "";
      e.replaceWith(i);
    });
  }

  var waNum = String(ID.whatsapp || "").replace(/\D/g, "");
  var salam = "Halo" + (ID.brand ? " " + ID.brand : "") + ", saya ingin ";
  function setKontak(nama, isi, alamat, luar) {
    if (!isi) return;
    var el = document.querySelector("[data-kontak=" + nama + "]");
    if (!el) return;
    var a = document.createElement("a");
    a.href = alamat;
    a.textContent = isi;
    if (luar) { a.target = "_blank"; a.rel = "noopener"; }
    el.replaceWith(a);
  }
  setKontak("whatsapp", waNum && "WhatsApp " + waNum.replace(/^62/, "0").replace(/(\d{4})(?=\d)/g, "$1 "), "https://wa.me/" + waNum + "?text=" + encodeURIComponent(salam + "bertanya."), true);
  setKontak("email", ID.email, "mailto:" + ID.email);
  setKontak("website", ID.website, "https://" + String(ID.website || "").replace(/^https?:\/\//, ""), true);

  if (assetBase === "../assets/") {
    semua("footer p").forEach(function (p) {
      if (p.textContent.indexOf("Layanan lain:") === 0 && !p.querySelector('a[href="../index.html"]')) {
        var a = document.createElement("a");
        a.href = "../index.html";
        a.textContent = "Semua Layanan";
        p.insertBefore(document.createTextNode(", "), p.querySelector("a"));
        p.insertBefore(a, p.firstChild.nextSibling);
      }
    });
  }

  var form = document.querySelector("form.ask");
  if (!form) return;
  var q = function (s) { return form.querySelector(s); };
  var out = q(".ask-out"), text = q(".ask-out p"), status = q(".ask-status"), err = q(".err"), sim = q(".from-sim");
  var note = function () { return window.simNote ? window.simNote() : ""; };

  window.refreshSimNote = function () {
    var n = note();
    sim.hidden = !n;
    var next = n ? "Ikut dikirim dari simulasi: " + n : "";
    if (sim.textContent !== next) sim.textContent = next;
  };
  window.refreshSimNote();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, nama = f.nama.value.trim();
    f.nama.setAttribute("aria-invalid", String(!nama));
    err.textContent = nama ? "" : "Isi nama Anda supaya kami tahu harus menyapa siapa.";
    if (!nama) { f.nama.focus(); return; }
    var pt = f.pt.value.trim(), cat = f.catatan.value.trim();
    var butuh = Array.from(form.querySelectorAll(".opts :checked")).map(function (c) { return c.value; });
    var lines = ["Halo, saya " + nama + (pt ? " dari " + pt : "") + ".", "Saya ingin bertanya tentang layanan " + form.dataset.service + "."];
    if (butuh.length) lines.push("Kebutuhan: " + butuh.join(", ") + ".");
    lines.push(f.pilih.dataset.label + ": " + f.pilih.value + ".");
    if (note()) lines.push("Dari simulasi: " + note());
    if (cat) lines.push("Catatan: " + cat);
    text.textContent = lines.join("\n");
    out.hidden = false;
    if (waNum) window.open("https://wa.me/" + waNum + "?text=" + encodeURIComponent(text.textContent), "_blank", "noopener");
    status.textContent = waNum ? "Pesan tersusun dan WhatsApp dibuka di tab baru." : "Pesan tersusun. Salin, lalu kirim lewat WhatsApp.";
  });

  q(".ask-copy").addEventListener("click", function () {
    var fail = function () { status.textContent = "Tidak bisa menyalin otomatis. Blok teksnya, lalu salin."; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text.textContent).then(function () { status.textContent = "Pesan tersalin."; }, fail);
  });
})();
