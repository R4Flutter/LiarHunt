// Builds one plain-HTML page per LiarHunt story (cases/<id>.html), the list of every case (cases.html) and llms.txt.
//   node tools/build-case-pages.mjs           write the pages
//   node tools/build-case-pages.mjs --check   only report pages that are missing or out of date (exit 1)
//
// Why (SEO/GEO audit 2026-12-06): the game itself is one JavaScript page, and its chapters live behind #/ch/<n>
// links that search engines and AI answer engines can't follow, so the whole site was three indexable pages.
// These pages are static text that any crawler can read: the story's setting, its suspects and its chapters,
// with a button into the game. No spoilers: they only use what the home page and the lineup show before play.
//
// Run it again whenever a story ships or index.html switches to a new live story (check-site.mjs fails until you do).
// Then list any new page in sitemap.xml. llms.txt is written here too, so its case list never falls behind
// (SEO audit 2026-12-17: it still lacked Whiteout); its other pages are listed in LLMS_PAGES below. Pages live at /cases/<id>.html because the host serves exact files only
// (wrangler.jsonc: html_handling "none"), so /case/<id>/ folders would 404.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://liarhunt.com/";
const CHECK = process.argv.includes("--check");
const read = (f) => readFileSync(join(root, f), "utf8");
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

function loadScript(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(read(file), ctx, { filename: file });
  return ctx.window;
}

// Width and height of a .webp, so the page reserves the image's space (no layout shift).
function webpSize(file) {
  const b = readFileSync(join(root, file));
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return { w: 1 + (n & 0x3fff), h: 1 + ((n >> 14) & 0x3fff) }; }
  throw new Error(`${file}: not a webp file this script can read`);
}

const indexHtml = read("index.html");
const liveFile = (indexHtml.match(/src="(js\/story-[^"]+\.js)"/) || [])[1];
const library = loadScript("js/library.js").LH_LIBRARY || [];
const files = library.map((e) => e.file);
if (liveFile && files.indexOf(liveFile) < 0) files.push(liveFile);

const stories = files.map((file) => {
  const st = loadScript(file).LH_STORY;
  const entry = library.find((e) => e.id === st.id) || {};
  const live = file === liveFile;
  const days = st.chapters.map((c) => c.date).sort();
  return { st, entry, live, file, first: days[0], last: days[days.length - 1] };
});
// Newest story first.
stories.sort((a, b) => (a.first < b.first ? 1 : -1));

const city = (place) => String(place).split(",").pop().trim();
const art = (st, name) => `/${st.art}${name}`;
const playUrl = (s) => (s.live ? "/" : `/?case=${encodeURIComponent(s.st.id)}`);
const ogImage = (st) => (existsSync(join(root, st.art, "og.jpg")) ? SITE + st.art + "og.jpg" : SITE + "assets/icon-512.png");
const when = (s) => s.entry.ran || `${longDate(s.first)} to ${longDate(s.last)}`;
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function head({ title, description, url, image, type, jsonld }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Made by tools/build-case-pages.mjs. Don't edit by hand: change the story file and run it again. -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#151a2e">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="LiarHunt">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
${jsonld.map(ld).join("\n")}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/big-shoulders-display-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/caseweek.css">
<style>
  .case-cover { display: block; width: 100%; height: auto; border: var(--edge) solid var(--ink); margin: 8px 0 28px; }
  .case-meta { font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--mist); margin-bottom: 10px; }
  .case-people { list-style: none; padding: 0; display: grid; gap: 14px; }
  .case-people li { display: grid; grid-template-columns: 72px 1fr; gap: 14px; align-items: center; }
  .case-people img { width: 72px; height: 72px; object-fit: cover; object-position: top; border: 2px solid var(--ink); background: var(--night-line); }
  .case-list { list-style: none; padding: 0; display: grid; gap: 28px; }
  .case-list img { display: block; width: 100%; height: auto; border: var(--edge) solid var(--ink); margin-bottom: 12px; }
  .case-list h2 { margin-top: 0; }
  .case-list h2 a { text-decoration: none; }
  .doc .steps + p { margin-top: 18px; }
</style>
</head>
<body>
<a class="sr" href="#main">Skip to the case</a>
<header class="bar">
  <div class="wrap bar-in">
    <a class="logo" href="/" aria-label="LiarHunt home"><img src="/assets/story/crown-job/logo-sm.webp" alt="LiarHunt" width="600" height="312"></a>
    <a class="btn red small" href="/" style="margin-left:auto">Play today</a>
  </div>
</header>
`;
}

const foot = `
<footer class="foot">
  <div class="wrap foot-in">
    <p class="sign">Trust no one.<br><span>Check back at midnight.</span></p>
    <div class="foot-meta"><img src="/assets/story/crown-job/logo-sm.webp" alt="" width="600" height="312" loading="lazy"><span>A new case every week, Monday to Saturday.</span><span><a href="/">Today's chapter</a> &middot; <a href="/cases.html">All cases</a> &middot; <a href="/how-to-play.html">How to play</a> &middot; <a href="/privacy.html">Privacy</a> &middot; <a href="https://www.instagram.com/liarhuntgame/" target="_blank" rel="noopener">Instagram</a> &middot; <a href="https://discord.gg/bE6xY89cVB" target="_blank" rel="noopener">Discord</a></span></div>
  </div>
</footer>
</body>
</html>
`;

function crumbs(list) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) };
}

function casePage(s) {
  const { st } = s;
  const url = `${SITE}cases/${st.id}.html`;
  const people = Object.keys(st.people).map((k) => st.people[k]);
  const cover = `${st.art}${st.cover.wide}-sm.webp`;
  const size = webpSize(cover);
  const title = `${st.title}: Free Detective Mystery Game in ${city(st.place)} | LiarHunt`;
  const description = `${st.hook} ${people.length} suspects, ${st.chapters.length} chapters. Search the scene, catch the liar and prove it. Free in your browser, no download.`;
  // A story still running shows only its first chapter: later chapters unseal one a day in the game.
  const shown = s.live ? st.chapters.slice(0, 1) : st.chapters;
  const chapters = shown.map((c) => `    <li><b>Chapter ${c.n}: ${esc(c.title)}.</b> ${esc(c.teaser)}</li>`).join("\n");
  const rest = s.live && st.chapters.length > 1
    ? `\n  <p>Chapters 2 to ${st.chapters.length} unseal one a day in the game, at midnight on your own clock. Every chapter that has unsealed stays open, so you can catch up.</p>` : "";
  const status = s.live
    ? `The case runs ${esc(when(s))}, one chapter a day. A new chapter unseals at midnight on your own clock.`
    : `A past case. It ran ${esc(when(s))}, and every chapter is open: play it from chapter 1 at your own pace.`;
  const jsonld = [
    {
      "@context": "https://schema.org", "@type": "WebPage", "@id": url, url, name: `${st.title}, a LiarHunt detective case`,
      description, inLanguage: "en", primaryImageOfPage: ogImage(st),
      isPartOf: { "@type": "WebSite", "@id": SITE + "#website", name: "LiarHunt", url: SITE },
      about: { "@type": "VideoGame", "@id": SITE + "#game", name: "LiarHunt" }
    },
    crumbs([["LiarHunt", SITE], ["Cases", SITE + "cases.html"], [st.title, url]])
  ];
  return head({ title, description, url, image: ogImage(st), type: "article", jsonld }) + `
<main id="main" class="wrap doc">
  <p class="case-meta">LiarHunt case &middot; ${esc(st.file)} &middot; ${esc(st.place)}</p>
  <h1>${esc(st.title)}</h1>
  <p class="lede">${esc(st.hook)} ${esc(st.lineupIntro || "")}</p>
  <img class="case-cover" src="/${esc(cover)}" alt="${esc(st.cover.alt)}" width="${size.w}" height="${size.h}" fetchpriority="high">
  <p>${status}</p>
  <p><a class="btn red" href="${playUrl(s)}">Play ${esc(st.title)} <span class="arr">&rarr;</span></a></p>

  <h2>The suspects</h2>
  <ul class="case-people">
${people.map((p) => `    <li><img src="/${esc(st.art + p.img)}-sm.webp" alt="" width="72" height="72" loading="lazy"><span><b>${esc(p.name)}</b>, ${esc(p.role)}. ${esc(p.note || "")}</span></li>`).join("\n")}
  </ul>

  <h2>The chapters</h2>
  <ol class="steps">
${chapters}
  </ol>${rest}

  <h2>How a case plays</h2>
  <p>LiarHunt is a free detective game in your web browser. In each chapter you search the scene, question the suspects, catch the statement that can't be true and present the evidence that proves it. Each chapter takes about six minutes, and the case builds to a final report. It works on phones and computers, with nothing to download and no account. <a href="/how-to-play.html">Full rules</a>.</p>

  <p><a class="btn red" href="${playUrl(s)}">Play ${esc(st.title)} <span class="arr">&rarr;</span></a></p>
  <p><a href="/cases.html">See every LiarHunt case</a></p>
</main>
` + foot;
}

function listPage() {
  const url = `${SITE}cases.html`;
  const title = "Every LiarHunt Case: Free Online Detective Mysteries";
  const description = "Every LiarHunt detective case in one place. Each is one crime in six chapters: search the scene, question the suspects and prove who is lying. Free in your browser.";
  const jsonld = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", "@id": url, url, name: "Every LiarHunt case", description, inLanguage: "en",
      isPartOf: { "@type": "WebSite", "@id": SITE + "#website", name: "LiarHunt", url: SITE },
      mainEntity: { "@type": "ItemList", itemListElement: stories.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}cases/${s.st.id}.html`, name: s.st.title })) }
    },
    crumbs([["LiarHunt", SITE], ["Cases", url]])
  ];
  const items = stories.map((s) => {
    const { st } = s;
    const cover = `${st.art}${st.cover.wide}-sm.webp`;
    const size = webpSize(cover);
    return `    <li>
      <a href="/cases/${st.id}.html"><img src="/${esc(cover)}" alt="${esc(st.cover.alt)}" width="${size.w}" height="${size.h}" loading="lazy"></a>
      <p class="case-meta">${esc(st.file)} &middot; ${esc(st.place)} &middot; ${esc(when(s))}</p>
      <h2><a href="/cases/${st.id}.html">${esc(st.title)}</a></h2>
      <p>${esc(st.hook)}</p>
    </li>`;
  }).join("\n");
  return head({ title, description, url, image: ogImage(stories[0].st), type: "website", jsonld }) + `
<main id="main" class="wrap doc">
  <h1>Every case</h1>
  <p class="lede">LiarHunt runs one crime a week, told in six chapters from Monday to Saturday. Past cases stay open: play any of them from chapter 1.</p>
  <ul class="case-list">
${items}
  </ul>
  <p><a class="btn red" href="/">Play this week's case <span class="arr">&rarr;</span></a></p>
</main>
` + foot;
}

// llms.txt: a plain summary for AI answer engines. Facts here must match index.html's About + FAQ.
// Site pages other than the cases, in the order they are listed. Add a page here when it goes in sitemap.xml.
const LLMS_PAGES = [
  ["How to play", "how-to-play.html", "rules, stamps, streaks, tips and FAQ."],
  ["Privacy", "privacy.html", "what is stored and what is counted."]
];
const ordinal = (n) => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n - 1] || `case ${n}`;
function llmsTxt() {
  const cases = stories.map((s, i) => {
    const n = stories.length - i;
    return `- [${s.st.title}](${SITE}cases/${s.st.id}.html): the ${ordinal(n)} case${s.live ? " and this week's case" : ""} (${s.st.file}, ${s.st.place}; ${when(s)}). ${s.st.hook}`;
  });
  return `# LiarHunt

> LiarHunt is a free detective game played in the web browser at ${SITE}. Each week brings one crime told in six chapters, one a day from Monday to Saturday. Players search the scene, question the suspects, catch the statement that can't be true and present the evidence that proves it. It works on phones, tablets and computers, with nothing to download and no account.

## Facts

- Price: free.
- Platform: any modern web browser (mobile and desktop). No app, no download, no sign-up.
- Format: one story a week, six chapters. A new chapter unseals at midnight on the player's own clock, Monday to Saturday. Each chapter takes about six minutes.
- Genre: detective, mystery, logic and deduction puzzles in a comic-book style. Single player.
- Missed days: every unsealed chapter stays open. Earlier stories move to "Past cases" on the home page and stay playable from chapter 1.
- Progress is saved in the player's browser on that device.
- Who it suits: players who like daily puzzle games, whodunits and murder mysteries, logic and deduction puzzles, and games where you cross-examine witnesses and catch a contradiction.
- How it differs from logic-grid mysteries: each case is a story with characters, a scene to search and statements to break with evidence, not a grid to fill in.

## Cases

- [Play this week's case](${SITE}): the game's home page.
- [Every case](${SITE}cases.html): every story so far, with its setting and suspects. Past cases stay playable from chapter 1.
${cases.join("\n")}

## Pages

${LLMS_PAGES.map(([name, f, what]) => `- [${name}](${SITE}${f}): ${what}`).join("\n")}

## Links

- Instagram: https://www.instagram.com/liarhuntgame/
- Discord: https://discord.gg/bE6xY89cVB
`;
}

const out = [["cases.html", listPage()], ...stories.map((s) => [`cases/${s.st.id}.html`, casePage(s)]), ["llms.txt", llmsTxt()]];
let stale = 0;
out.forEach(([f, html]) => {
  const path = join(root, f);
  // Git on Windows may check the pages out with CRLF line endings: compare the text, not the line endings.
  const same = existsSync(path) && readFileSync(path, "utf8").replace(/\r\n/g, "\n") === html;
  if (CHECK) { if (!same) { stale++; console.log(`✗ ${f} is ${existsSync(path) ? "out of date" : "missing"}: run node tools/build-case-pages.mjs`); } return; }
  if (same) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log(`wrote ${f}`);
});
if (CHECK) { console.log(stale ? `${stale} case page(s) need rebuilding.` : `Case pages up to date (${out.length}).`); process.exit(stale ? 1 : 0); }
console.log(`Case pages and llms.txt: ${out.length} file(s) (live story ${liveFile}). List any new page in sitemap.xml.`);
