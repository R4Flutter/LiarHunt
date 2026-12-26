// Site guard for search engines and broken links. Run before every push:  node tools/check-site.mjs
// It stops the mistakes that hurt LiarHunt's Google and Bing indexing before (classic.html and archive.html in the
// index after the game moved on, a home title that changed every week, a /case/... URL that was never served):
//   - the live sitemap (made by the Worker) is up to date and lists only real pages: the file exists, no redirect points away from it, no noindex, the page's
//     canonical names the same URL
//   - every other .html page at the root is redirected, noindex, or a search-engine verification file
//   - index.html keeps one steady title, canonical https://liarhunt.com/, no noindex, no <base>, JSON-LD that parses
//   - robots.txt allows crawling and names the sitemap
//   - _redirects only sends visitors to pages that exist
//   - every local href/src in the root .html pages points at a file that exists (or a redirect)
//   - the case pages (cases.html, cases/<id>.html), llms.txt and the shared header/footer/case-card blocks of the
//     hand-written pages are up to date (tools/build-case-pages.mjs --check); every page is in the sitemap
// Exit code 1 = a problem: don't push until it passes.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://liarhunt.com/";
// The home title is for search and AI answer engines; keep it story-free (SEO decision 2026-11-28).
// To change it on purpose, change it here and in index.html together.
const HOME_TITLE = "LiarHunt: Free Online Detective Game | Spot the Liar Every Day";

let problems = 0;
const fail = (where, msg) => { problems++; console.log(`✗ ${where}: ${msg}`); };
const read = (f) => readFileSync(join(root, f), "utf8");

// _redirects: "from to [status]"
const redirects = {};
if (existsSync(join(root, "_redirects"))) {
  read("_redirects").split(/\r?\n/).forEach((l) => {
    const t = l.trim();
    if (!t || t.startsWith("#")) return;
    const [from, to, status] = t.split(/\s+/);
    redirects[from] = { to, status: status || "302" };
  });
}
const isAway = (path) => redirects[path] && redirects[path].status !== "200" && redirects[path].to !== path;
const fileFor = (path) => {
  if (redirects[path] && redirects[path].status === "200") path = redirects[path].to;
  return path === "/" ? "index.html" : decodeURIComponent(path.replace(/^\//, ""));
};
Object.entries(redirects).forEach(([from, r]) => {
  const target = r.to.split(/[?#]/)[0];
  if (/^https?:/.test(target) || from.includes("*") || target.includes(":")) return;
  if (!existsSync(join(root, fileFor(target)))) fail("_redirects", `${from} goes to ${r.to}, which doesn't exist`);
});

const noindex = (html) => /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);
const canonicalOf = (html) => { const m = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i); return m ? m[1] : null; };

// sitemap.xml
const sitemapUrls = [];
// Made by the Worker at each request (worker/sitemap.js) from worker/pages.json (tools/build-sitemap.mjs), never by hand.
{
  const list = spawnSync(process.execPath, [join(root, "tools", "build-sitemap.mjs"), "--check"], { encoding: "utf8" });
  if (list.status !== 0) fail("sitemap", (list.stdout || list.stderr).trim());
  if (existsSync(join(root, "sitemap.xml"))) fail("sitemap.xml", "a hand-made sitemap.xml is back: delete it, the Worker makes the live one");
  const { sitemapXml, freshPages } = await import(pathToFileURL(join(root, "worker", "sitemap.js")).href);
  const pages = JSON.parse(read("worker/pages.json")), xml = sitemapXml(pages, "2027-03-01");
  if (!/<loc>https:\/\/liarhunt\.com\/<\/loc><lastmod>2027-03-01<\/lastmod>/.test(xml)) fail("sitemap", "the home page's date doesn't follow the day");
  if (/<lastmod>(?!\d{4}-\d\d-\d\d<)/.test(xml)) fail("sitemap", "a page has no valid date");
  if (sitemapXml(pages, "2026-01-01").includes("2026-12")) fail("sitemap", "a date from the future gets out");
  if (freshPages(pages, "2027-03-01").join() !== SITE) fail("sitemap", "the daily IndexNow list should be the home page alone when nothing else changed");
  [...xml.matchAll(/<image:loc>https:\/\/liarhunt\.com\/([^<]+)</g)].forEach((m) => { if (!existsSync(join(root, m[1]))) fail("sitemap", `image ${m[1]} doesn't exist`); });
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].forEach((m) => sitemapUrls.push(m[1].trim()));
  if (!sitemapUrls.length) fail("sitemap.xml", "lists no pages");
  sitemapUrls.forEach((u) => {
    if (!u.startsWith(SITE)) { fail("sitemap.xml", `${u} isn't on ${SITE}`); return; }
    const path = "/" + u.slice(SITE.length);
    if (/[?#]/.test(path)) fail("sitemap.xml", `${u} has a query or #: list plain pages only`);
    if (isAway(path)) { fail("sitemap.xml", `${u} redirects away (${redirects[path].to}); take it out of the sitemap`); return; }
    const f = fileFor(path);
    if (!existsSync(join(root, f))) { fail("sitemap.xml", `${u} has no file ${f} (it would 404)`); return; }
    const html = read(f);
    if (noindex(html)) fail("sitemap.xml", `${u} is noindex; a sitemap page must be indexable`);
    const can = canonicalOf(html);
    if (can && can !== u) fail(f, `canonical is ${can} but the sitemap lists ${u}`);
  });
  if (sitemapUrls.indexOf(SITE) < 0) fail("sitemap.xml", "doesn't list the home page");
}

// Every root .html page: in the sitemap, redirected away, noindex, or a verification file.
// Pages live at the root and in two folders: cases/ (made by tools/build-case-pages.mjs) and guides/ (written by hand).
const SUBDIRS = ["cases", "guides"];
const htmlFiles = readdirSync(root).filter((f) => f.endsWith(".html"))
  .concat(...SUBDIRS.map((d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).filter((f) => f.endsWith(".html")).map((f) => d + "/" + f) : [])));
htmlFiles.forEach((f) => {
  const path = "/" + f, url = SITE + (f === "index.html" ? "" : f);
  if (f === "404.html" || /^google[0-9a-f]+\.html$/.test(f)) return;
  if (sitemapUrls.indexOf(url) >= 0 || isAway(path)) return;
  if (!noindex(read(f))) fail(f, "isn't in sitemap.xml, isn't redirected and isn't noindex: search engines will index a page nobody links to. Add it to the sitemap, redirect it in _redirects, or add <meta name=\"robots\" content=\"noindex\">");
});

// index.html
{
  const html = read("index.html");
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1];
  if (title !== HOME_TITLE) fail("index.html", `<title> is "${title}", expected "${HOME_TITLE}" (keep the home title steady; story names go in og:title only)`);
  if (canonicalOf(html) !== SITE) fail("index.html", `canonical must be ${SITE}`);
  if (noindex(html)) fail("index.html", "has noindex: the home page would drop out of Google");
  if (/<base\s/i.test(html)) fail("index.html", "has a <base> tag: it breaks the CrazyGames/itch builds and relative links");
  if (!/<meta[^>]+name=["']description["']/i.test(html)) fail("index.html", "has no meta description");
  // One steady <h1> that crawlers without JavaScript can read (SEO audit 2026-12-17). An <h1> inside <noscript> doesn't count,
  // and the week's story title must not take its place (js/caseweek.js shows it as an <h2>).
  const h1s = [...html.replace(/<!--[\s\S]*?-->/g, "").replace(/<noscript>[\s\S]*?<\/noscript>/gi, "").matchAll(/<h1[\s>][\s\S]*?<\/h1>/gi)];
  if (h1s.length !== 1) fail("index.html", `needs exactly one <h1> outside <noscript>, found ${h1s.length} (keep the steady "LiarHunt: Free Online Detective Game" heading in #lead)`);
  else if (!/detective game/i.test(h1s[0][0])) fail("index.html", `the <h1> should say what LiarHunt is ("…Detective Game"), found ${h1s[0][0]}`);
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    try { JSON.parse(m[1]); } catch (e) { fail("index.html", `JSON-LD block ${i + 1} doesn't parse: ${e.message}`); }
  });
}

// robots.txt
if (!existsSync(join(root, "robots.txt"))) fail("robots.txt", "missing");
else {
  const r = read("robots.txt");
  if (/^Disallow:\s*\/\s*$/im.test(r)) fail("robots.txt", "blocks the whole site");
  if (!/^Sitemap:\s*https:\/\/liarhunt\.com\/sitemap\.xml/im.test(r)) fail("robots.txt", "doesn't name https://liarhunt.com/sitemap.xml");
}

// Local links in the root pages
htmlFiles.forEach((f) => {
  const html = read(f).replace(/<!--[\s\S]*?-->/g, "");
  [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].forEach((m) => {
    let u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(u) || u.includes("${")) return;
    u = u.split(/[?#]/)[0];
    if (!u) return;
    // A relative link is read from the page's own folder (guides/a.html linking "b.html" means /guides/b.html).
    const dir = f.includes("/") ? f.slice(0, f.lastIndexOf("/") + 1) : "";
    const path = u.startsWith("/") ? u : new URL(u, "https://x/" + dir).pathname;
    if (redirects[path]) return;
    const fileish = fileFor(path);
    if (!existsSync(join(root, fileish)) && !existsSync(join(root, fileish, "index.html"))) fail(f, `links to ${m[1]}, which doesn't exist (404)`);
  });
});

// The retired games stay gone (D-024): no page, no way in from the home page.
{
  const home = read("index.html");
  ["cases.html", "cases", "dailies.html", "daily", "online-mystery-games.html", "classic.html", "archive.html"].forEach((f) => { if (existsSync(join(root, f))) fail(f, "a retired page is back: delete it (its address redirects to the home page)"); });
  if (/caseweek\.js|daily5\.js|chain\.js|LH_OLD/.test(home)) fail("index.html", "loads a retired game again");
  ["/cases/*", "/daily/*", "/cases.html", "/dailies.html"].forEach((p) => { if (!redirects[p] || redirects[p].to !== "/") fail("_redirects", `${p} must send old links to /`); });
}

// Pages must describe the game people find when they click (2026-12-26: 15 pages still sold the weekly story after the
// game had changed, so Google showed one game and the site opened another). Case pages and the privacy history may name it.
{
  const OLD = /this week['\u2019]s (case|mystery|liar)|one crime a week|a new case every week|today['\u2019]s chapter|five (new|quick|fresh) cases every|one crime, told|Monday to Saturday/i;
  htmlFiles.filter((f) => !f.startsWith("cases/") && f !== "privacy.html" && !noindex(read(f))).forEach((f) => {
    const text = read(f).replace(/<!--[\s\S]*?-->/g, "").replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, "").replace(/&rsquo;/g, "\u2019"), m = text.match(OLD);
    if (m) fail(f, `still describes the old weekly game ("${m[0]}"): visitors from Google would find a different game`);
    const t = (text.match(/<title>([^<]*)/) || [])[1] || "", d = (text.match(/name="description" content="([^"]*)/) || [])[1] || "";
    if (t && t.length > 70) fail(f, `title is ${t.length} characters: Google cuts it at about 60`);
    if (t && (d.length < 70 || d.length > 220)) fail(f, `description is ${d.length} characters: aim for 120 to 200`);
  });
  // Google follows links: every page in the sitemap must be reachable from the home page's own HTML within two clicks.
  const linksOf = (f) => [...read(f).matchAll(/href="([^"#?]+)/g)].map((m) => { try { return new URL(m[1], SITE + f).href; } catch (e) { return ""; } });
  const one = new Set(linksOf("index.html")), near = new Set([SITE, ...one]);
  one.forEach((u) => { const f = u.slice(SITE.length); if (u.startsWith(SITE) && /\.html$/.test(f) && existsSync(join(root, f))) linksOf(f).forEach((v) => near.add(v)); });
  sitemapUrls.forEach((u) => { if (!near.has(u)) fail("links", `${u} can't be reached from the home page in two clicks: link to it`); });
}

// Case pages (tools/build-case-pages.mjs): one per story, rebuilt when a story ships or the live story changes.
{
  const r = spawnSync(process.execPath, [join(root, "tools", "build-case-pages.mjs"), "--check"], { encoding: "utf8" });
  if (r.status !== 0) fail("cases/", (r.stdout || r.stderr).trim().split("\n").join(" | "));
}

console.log(problems ? `${problems} problem(s). Fix them before pushing.` : `Site check passed: ${sitemapUrls.length} sitemap page(s), ${htmlFiles.length} html file(s), ${Object.keys(redirects).length} redirect rule(s).`);
process.exit(problems ? 1 : 0);
