/* Formulir WhatsApp bersama. Halaman boleh mengisi window.simNote = function () { return "..."; }
   supaya hasil simulasi ikut masuk ke pesan. */
(function () {
  "use strict";
  // Nama perusahaan di footer, diambil dari assets/config.js
  var foot = document.querySelector("footer p");
  if (foot && SITE.brand) { var b = document.createElement("p"); b.textContent = SITE.brand; foot.before(b); }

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
    var wa = String(SITE.whatsapp || "").replace(/\D/g, "");
    if (wa) window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(text.textContent), "_blank", "noopener");
    status.textContent = wa ? "Pesan tersusun dan WhatsApp dibuka di tab baru." : "Pesan tersusun. Salin, lalu kirim lewat WhatsApp.";
  });

  q(".ask-copy").addEventListener("click", function () {
    var fail = function () { status.textContent = "Tidak bisa menyalin otomatis. Blok teksnya, lalu salin."; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text.textContent).then(function () { status.textContent = "Pesan tersalin."; }, fail);
  });
})();
