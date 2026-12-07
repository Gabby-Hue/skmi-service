// Deploy tiap landing page sebagai proyek Vercel sendiri.
//   node deploy.mjs                 semua halaman
//   node deploy.mjs video-editing   satu halaman saja
import { cpSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

// folder halaman -> alamat publiknya (dipakai untuk tautan antarhalaman di footer)
const PAGES = JSON.parse(readFileSync("deploy-urls.json", "utf8"));
const pick = process.argv.slice(2);
const bad = pick.filter((p) => !PAGES[p]);
if (bad.length) { console.error("Halaman tidak dikenal: " + bad.join(", ")); process.exit(1); }

for (const page of pick.length ? pick : Object.keys(PAGES)) {
  const out = ".deploy/landing-" + page; // nama folder menjadi nama proyek Vercel
  rmSync(out, { recursive: true, force: true });
  cpSync(page, out, { recursive: true });
  cpSync("assets", out + "/assets", { recursive: true });
  const html = readFileSync(out + "/index.html", "utf8")
    .replaceAll('"../assets/', '"assets/')
    .replace(/"\.\.\/([a-z-]+)\/index\.html"/g, (_, p) => '"' + PAGES[p] + '"');
  if (html.includes('"../')) throw new Error(page + ": masih ada tautan ke folder induk");
  writeFileSync(out + "/index.html", html);
  console.log("\n== " + page);
  const r = spawnSync("vercel deploy --prod --yes", { cwd: out, shell: true, stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) { console.error("GAGAL: " + page); process.exit(1); }
}
