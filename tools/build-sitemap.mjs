// Finds every page search engines should list and writes worker/pages.json, which the Worker turns into the live sitemap.
//   node tools/build-sitemap.mjs           bring the list up to date
//   node tools/build-sitemap.mjs --check   only say whether it is (exit 1 if not)
// You never edit the sitemap. wrangler.jsonc runs this before every deploy, so a push is enough:
//   - a new .html page appears in the sitemap by itself; a deleted, redirected or noindex page leaves it by itself
//   - a page's date moves only when its own title, description, text or pictures change. The shared header, footer and
//     case cards don't count, so a new menu link doesn't pretend that every page is new.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://liarhunt.com", OUT = join(root, "worker", "pages.json"), CHECK = process.argv.includes("--check");
const FIRST = ["/", "/detective-picture-puzzles.html", "/daily-detective-game.html", "/find-the-liar-game.html", "/how-to-play.html"];
const read = (f) => readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n");

const away = new Set(read("_redirects").split("\n").map((l) => l.trim().split(/\s+/)).filter((r) => r.length > 1 && !r[0].startsWith("#") && r[2] !== "200").map((r) => r[0]));
const old = Object.fromEntries((existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : []).map((p) => [p.path, p]));
const today = new Date().toISOString().slice(0, 10);

const files = [""].concat(readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && ["cases", "guides", "daily"].includes(d.name)).map((d) => d.name + "/"))
  .flatMap((d) => readdirSync(join(root, d)).filter((f) => f.endsWith(".html")).map((f) => d + f));
const pages = [];
for (const f of files) {
  const path = f === "index.html" ? "/" : "/" + f, html = read(f);
  if (f === "404.html" || away.has(path) || /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
  const canonical = (html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) || [])[1];
  if (canonical !== SITE + path) continue; // no canonical (a verification file), or it names another page
  const own = html.replace(/<!-- (SITE-HEADER|SITE-FOOTER|CASE-CARDS)[\s\S]*?<!-- \/\1 -->/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const body = (own.match(/<main[\s\S]*?<\/main>/i) || own.match(/<div id="app"[\s\S]*?<dialog/i) || [own])[0];
  const meta = [/<title>[^<]*/i, /<meta[^>]+name=["']description["'][^>]*>/i].map((re) => (html.match(re) || [""])[0]).join("");
  const img = [...body.matchAll(/<img[^>]+src=["'](\/assets\/story\/[^"']+)["'][^>]*>/g)].filter((m) => !/alt=""/.test(m[0])).map((m) => m[1]);
  const hash = createHash("sha1").update(meta + body.replace(/\s+/g, " ")).digest("hex").slice(0, 12);
  const was = old[path];
  const p = { path, mod: was && was.hash === hash ? was.mod : today, hash };
  if (path === "/") { p.daily = true; img.unshift("/assets/story/snap-og-home.jpg"); }
  if (img.length) p.img = [...new Set(img)];
  pages.push(p);
}
const rank = (p) => { const i = FIRST.indexOf(p.path); return i < 0 ? FIRST.length : i; };
pages.sort((a, b) => rank(a) - rank(b) || (a.path < b.path ? -1 : 1));
if (!pages.some((p) => p.path === "/")) { console.log("✗ the home page is missing from the sitemap list: check its canonical and robots tags"); process.exit(1); }

const next = "[\n" + pages.map((p) => "  " + JSON.stringify(p)).join(",\n") + "\n]\n";
const now = existsSync(OUT) ? readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") : "";
const changed = pages.filter((p) => !old[p.path] || old[p.path].hash !== p.hash).map((p) => p.path);
const gone = Object.keys(old).filter((k) => !pages.some((p) => p.path === k));
if (next === now) console.log(`Sitemap list up to date: ${pages.length} page(s).`);
else if (CHECK) { console.log(`✗ worker/pages.json is out of date (changed: ${changed.join(", ") || "none"}; gone: ${gone.join(", ") || "none"}): run node tools/build-sitemap.mjs`); process.exit(1); }
else { writeFileSync(OUT, next); console.log(`Sitemap list written: ${pages.length} page(s). New or changed: ${changed.length}. Removed: ${gone.length}.`); }
