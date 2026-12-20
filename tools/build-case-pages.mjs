// Builds one plain-HTML page per LiarHunt story (cases/<id>.html), the list of every case (cases.html) and llms.txt.
//   node tools/build-case-pages.mjs           write the pages
//   node tools/build-case-pages.mjs --check   only report pages that are missing or out of date (exit 1)
// It also keeps the shared header, footer and case cards of the hand-written pages in step (see SITE_HEADER below).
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
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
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
const playUrl = (s) => (s.live ? "/" : `/?case=${encodeURIComponent(s.st.id)}`);
const ogImage = (st) => (existsSync(join(root, st.art, "og.jpg")) ? SITE + st.art + "og.jpg" : SITE + "assets/icon-512.png");
const when = (s) => s.entry.ran || `${longDate(s.first)} to ${longDate(s.last)}`;
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

// The date the live story's page is built for: chapters dated on or before it are listed (titles, teasers and skills
// only, never answers). Chapters unseal at midnight on each player's clock; the home page already shows tomorrow's
// teaser, so a title listed a few hours early for players further west gives nothing away.
const pad2 = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const TODAY = isoDay(new Date());
const TOMORROW = isoDay(new Date(Date.now() + 864e5));

/* ---------- shared header, footer and case cards ----------
   Every page outside the game uses the same header and footer. Hand-written pages (how-to-play, privacy, 404, about,
   the landing pages, the guides) mark them with <!-- SITE-HEADER -->…<!-- /SITE-HEADER --> and
   <!-- SITE-FOOTER -->…<!-- /SITE-FOOTER -->, and <!-- CASE-CARDS -->…<!-- /CASE-CARDS --> for a list of playable cases:
   this script rewrites those blocks, so a new page or a new case shows up everywhere at once. */
const LOGO = "/assets/story/crown-job/logo-sm.webp";
const SITE_HEADER = `<!-- SITE-HEADER: written by tools/build-case-pages.mjs, edit it there -->
<header class="bar">
  <div class="wrap bar-in">
    <a class="logo" href="/" aria-label="LiarHunt home"><img src="${LOGO}" alt="LiarHunt" width="600" height="312"></a>
    <nav class="bar-nav" aria-label="Site"><a href="/cases.html">Cases</a><a href="/how-to-play.html">How to play</a><a href="/guides.html">Guides</a></nav>
    <a class="btn red small bar-play" href="/">Play<span class="bar-play-more"> today</span></a>
  </div>
</header>
<!-- /SITE-HEADER -->`;
const SITE_FOOTER = `<!-- SITE-FOOTER: written by tools/build-case-pages.mjs, edit it there -->
<footer class="foot">
  <div class="wrap foot-in">
    <p class="sign">Trust no one.<br><span>Check back at midnight.</span></p>
    <div class="foot-meta"><img src="${LOGO}" alt="" width="600" height="312" loading="lazy"><span>A new case every week, Monday to Saturday.</span><span><a href="/">Today's chapter</a> &middot; <a href="/cases.html">All cases</a> &middot; <a href="/how-to-play.html">How to play</a> &middot; <a href="/guides.html">Guides</a> &middot; <a href="/about.html">About</a> &middot; <a href="/privacy.html">Privacy</a> &middot; <a href="https://www.instagram.com/liarhuntgame/" target="_blank" rel="noopener">Instagram</a> &middot; <a href="https://discord.gg/bE6xY89cVB" target="_blank" rel="noopener">Discord</a></span></div>
    <p class="foot-more">More ways in: <a href="/browser-detective-games.html">Browser detective games</a> &middot; <a href="/daily-detective-game.html">Daily detective game</a> &middot; <a href="/online-mystery-games.html">Online mystery games</a> &middot; <a href="/find-the-liar-game.html">Find the liar game</a></p>
  </div>
</footer>
<!-- /SITE-FOOTER -->`;

// One card per case: cover, file and place, title, hook, a Play button into the game and a link to the case page.
function caseCard(s, lazy = true) {
  const { st } = s;
  const cover = `${st.art}${st.cover.wide}-sm.webp`;
  const size = webpSize(cover);
  return `    <li class="case-card">
      <a href="/cases/${st.id}.html"><img src="/${esc(cover)}" alt="${esc(st.cover.alt)}" width="${size.w}" height="${size.h}"${lazy ? ' loading="lazy"' : ""}></a>
      <p class="case-meta">${esc(st.file)} &middot; ${esc(city(st.place))}${s.live ? " &middot; this week" : ""}</p>
      <h3><a href="/cases/${st.id}.html">${esc(st.title)}</a></h3>
      <p>${esc(st.hook)}</p>
      <p><a class="btn red small" href="${playUrl(s)}">${s.live ? "Play this week's case" : `Play ${esc(st.title)}`}</a></p>
    </li>`;
}
const CASE_CARDS = () => `<!-- CASE-CARDS: written by tools/build-case-pages.mjs from the story files -->
  <ul class="case-cards">
${stories.map((s) => caseCard(s)).join("\n")}
  </ul>
  <!-- /CASE-CARDS -->`;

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
${SITE_HEADER}
`;
}

const foot = `
${SITE_FOOTER}
</body>
</html>
`;

function crumbs(list) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) };
}

// asOf: the live story lists its chapters dated on or before this day (YYYY-MM-DD). Past stories list them all.
function casePage(s, asOf = TODAY) {
  const { st } = s;
  const url = `${SITE}cases/${st.id}.html`;
  const people = Object.keys(st.people).map((k) => st.people[k]);
  const cover = `${st.art}${st.cover.wide}-sm.webp`;
  const size = webpSize(cover);
  const title = `${st.title}: Free Detective Mystery Game in ${city(st.place)} | LiarHunt`;
  const description = `${st.hook} ${people.length} suspects, ${st.chapters.length} chapters. Search the scene, catch the liar and prove it. Free in your browser, no download.`;
  // A story still running lists the chapters dated up to the build day (always chapter 1), so a new page doesn't show every
  // teaser at once; in the game itself (D-019) solving a chapter opens the next one straight away.
  const shown = s.live ? st.chapters.filter((c, i) => i === 0 || c.date <= asOf) : st.chapters;
  const chapters = shown.map((c) => `    <li><b>Chapter ${c.n}, ${esc(c.day)}: ${esc(c.title)}.</b> ${esc(c.teaser)}${c.skill ? `<br><span class="skill-note">Skill practised: <b>${esc(c.skill.name)}.</b> ${esc(c.skill.tip)}</span>` : ""}</li>`).join("\n");
  const left = st.chapters.length - shown.length;
  const rest = s.live && left > 0
    ? `\n  <p>${left === 1 ? `Chapter ${st.chapters.length} opens` : `Chapters ${shown.length + 1} to ${st.chapters.length} open`} in the game as you solve the ones before them. Nothing closes, so you can play at your own pace.</p>` : "";
  const status = s.live
    ? `This week's case (${esc(when(s))}). Play the six chapters in order at your own pace: solving one opens the next.`
    : `A past case. It ran ${esc(when(s))}, and every chapter is open: play it from chapter 1 at your own pace.`;
  const others = stories.filter((o) => o !== s).slice(0, 3);
  const related = others.length ? `
  <h2>Related cases</h2>
  <ul class="case-cards">
${others.map((o) => caseCard(o)).join("\n")}
  </ul>` : "";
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
  <p>LiarHunt is a free detective game in your web browser. In each chapter you search the scene, question the suspects, catch the statement that can't be true and present the evidence that proves it. Each chapter takes about six minutes, and the case builds to a final report. It works on phones and computers, with nothing to download and no account. <a href="/how-to-play.html">Full rules</a>, or <a href="/guides/how-to-catch-contradictions-without-a-grid.html">how to catch a contradiction without a grid</a>.</p>

  <p><a class="btn red" href="${playUrl(s)}">Play ${esc(st.title)} <span class="arr">&rarr;</span></a></p>
${related}
  <p><a href="/cases.html">See every LiarHunt case</a> &middot; <a href="/find-the-liar-game.html">More on the find-the-liar game</a> &middot; <a href="/guides.html">Guides</a></p>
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
  ["About LiarHunt", "about.html", "who makes it, the fair-play rules every case follows, and a press kit."],
  ["Free browser detective games", "browser-detective-games.html", "what a detective game in the browser can be, with no download, and the cases you can play now."],
  ["Daily detective game", "daily-detective-game.html", "how LiarHunt works as a daily habit: five quick cases a day, a six-chapter case a week, a streak that forgives a missed day."],
  ["Online mystery games", "online-mystery-games.html", "a solo murder and crime mystery game online, played chapter by chapter."],
  ["Find the liar game", "find-the-liar-game.html", "how catching a liar works: a statement that can't be true, broken by evidence."],
  ["Every Daily 5", "dailies.html", "every Daily 5 so far: five quick logic cases a day (catch the liar, find the one honest witness, spot the fake fact), each day on its own playable page."],
  ["Guides", "guides.html", "solving guides and comparisons with other daily mystery games."],
  ["Games like Murdle", "guides/games-like-murdle.html", "daily mystery games for Murdle players, with how each one plays."],
  ["A Murdle alternative", "guides/murdle-alternative.html", "logic grid against cross-examination, and a spoiler-free look at a LiarHunt chapter."],
  ["Daily mystery alternatives to Wordle", "guides/daily-mystery-alternatives-to-wordle.html", "short daily games for people who like Wordle but want a crime to solve."],
  ["How to catch contradictions without a grid", "guides/how-to-catch-contradictions-without-a-grid.html", "anchor times, cross-check records and break a claim with two pieces of evidence."],
  ["Privacy", "privacy.html", "what is stored and what is counted."]
];
const ordinal = (n) => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n - 1] || `case ${n}`;
function llmsTxt() {
  const cases = stories.map((s, i) => {
    const n = stories.length - i;
    return `- [${s.st.title}](${SITE}cases/${s.st.id}.html): the ${ordinal(n)} case${s.live ? " and this week's case" : ""} (${s.st.file}, ${s.st.place}; ${when(s)}). ${s.st.hook}`;
  });
  return `# LiarHunt

> LiarHunt is a free detective game played in the web browser at ${SITE}. Each week brings one crime told in six chapters, played in order at your own pace, and every day brings the Daily 5: five quick cases, the same for everyone. Players search the scene, question the suspects, catch the statement that can't be true and present the evidence that proves it. It works on phones, tablets and computers, with nothing to download and no account.

## Facts

- Price: free.
- Platform: any modern web browser (mobile and desktop). No app, no download, no sign-up.
- Format: one story a week, six chapters played in order (solving one opens the next); each chapter takes about six minutes. Plus the Daily 5: five quick cases a day (catch the liar, find the one honest witness, spot the fake fact), new at midnight on the player's own clock.
- Genre: detective, mystery, logic and deduction puzzles in a comic-book style. Single player.
- Missed days: nothing closes. Earlier stories move to "Past cases" on the home page and stay playable from chapter 1.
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

/* ---------- Daily 5 archive (D-019, loop 4) ----------
   One playable page per past Daily 5 (/daily/<n>.html) and a list of them all (/dailies.html), plus their lines in
   sitemap.xml (between <!-- DAILY-PAGES --> markers). A Daily gets its page the day after it runs, so today's answers
   are never one search away. The cases come from the old engine (js/engine.js, js/cases.js, js/seasons.js), exactly
   as players got them; the page shows them as text with the suspects' faces, and js/daily5.js makes them playable.
   Answers and explanations stay in the scripts, never in the page text.
   Rebuild daily (like the case pages) so yesterday's Daily gets its page; --check only notes a missing newest page. */
function loadEngine() {
  const ctx = { window: {}, location: { search: "", hostname: "localhost", protocol: "https:" }, navigator: { userAgent: "node" }, localStorage: { getItem: () => null, setItem() {} }, console };
  ctx.window.location = ctx.location;
  vm.createContext(ctx);
  for (const f of ["js/config.js", "js/cases.js", "js/seasons.js", "js/engine.js"]) vm.runInContext(read(f), ctx, { filename: f });
  return ctx.window;
}
const ENG = loadEngine(), WL = ENG.WL;
const LAUNCH = (ENG.WL_CONFIG || {}).launchDate || "2026-10-26";
const dailyDate = (n) => { const [y, m, d] = LAUNCH.split("-").map(Number); return isoDay(new Date(y, m - 1, d + n - 1)); };
const dailyNo = (iso) => { const [y, m, d] = iso.split("-").map(Number), [a, b, c] = LAUNCH.split("-").map(Number); return Math.round((new Date(y, m - 1, d) - new Date(a, b - 1, c)) / 864e5) + 1; };
const DAILY_LAST = dailyNo(TODAY) - 1;   // yesterday's Daily, by this computer's clock
const liveStory = stories.find((s) => s.live);
const dailyImage = liveStory ? ogImage(liveStory.st) : SITE + "assets/icon-512.png";
const ASK = { liar: "One of them is lying. Who?", honest: "Two of them are lying. Who is the only one telling the truth?", planted: "They all tell the truth, so one fact is fake. Which one?" };
const LEVEL = { easy: "Warm-up", medium: "Medium", hard: "Hard", twist: "Twist" };

function dailyPage(n) {
  const list = WL.buildDay(n), url = `${SITE}daily/${n}.html`;
  const title = `Daily 5 #${n}: five "who's lying?" logic cases | LiarHunt`;
  const description = `Five free logic cases from ${longDate(dailyDate(n))}: ${list.map((c) => c.title).join(", ")}. Catch the liar, find the one honest witness, spot the fake fact.`;
  const cases = list.map((c, k) => `    <section class="d5-static">
      <p class="d5-meta">Case ${k + 1} of 5 &middot; ${LEVEL[c.level] || ""}</p>
      <h2>${esc(c.title)}</h2>
      <p>${esc(c.setup)}</p>
      <ul class="d5-list">
${c.suspects.map((x) => `        <li class="d5-s"><span class="d5-face">${WL.avatar(x.name)}</span><span class="d5-who"><b>${esc(x.name)}</b><small>${esc(x.role)}</small><q>${esc(x.says)}</q></span></li>`).join("\n")}
      </ul>
      <h3>What the police confirmed</h3>
      <ol>
${c.clues.map((t) => `        <li>${esc(t)}</li>`).join("\n")}
      </ol>
      <p><b>${esc(ASK[c.mode] || ASK.liar)}</b></p>
    </section>`).join("\n");
  return head({ title, description, url, image: dailyImage, type: "article", jsonld: [crumbs([["LiarHunt", SITE], ["Every Daily 5", SITE + "dailies.html"], [`Daily 5 #${n}`, url]])] }) +
`<main id="main" class="wrap doc">
  <p class="case-meta">Daily 5 #${n} &middot; ${longDate(dailyDate(n))}</p>
  <h1>Daily 5 #${n}: who's lying?</h1>
  <p class="lede">Five quick cases. In each one, accuse, then prove it with the facts. One try each.</p>
  <div id="daily-page" data-n="${n}">
${cases}
  </div>
  <h2>How the Daily 5 works</h2>
  <p>Every day LiarHunt posts five new cases, the same for everyone, from a warm-up to a twist. Most hide one liar. In some, two people lie and you find the only honest one; in others everyone tells the truth and one of the police facts is fake. Accuse, then tap the fact that proves it. Then send your grid to a friend and dare them to beat it.</p>
  <p>Under the Daily 5 there is a full comic-book crime every week: six chapters you play in order, where you search the scene and question the suspects.</p>
  <p>${n > 1 ? `<a href="/daily/${n - 1}.html">Daily 5 #${n - 1}</a> &middot; ` : ""}<a href="/dailies.html">Every Daily 5</a></p>
  <p><a class="btn red" href="/#/daily">Play today's Daily 5 <span class="arr">&rarr;</span></a></p>
</main>
<script src="/js/config.js"></script>
<script src="/js/api.js"></script>
<script src="/js/daily5.js"></script>
` + foot;
}

function dailiesList(last) {
  const url = SITE + "dailies.html";
  const items = [];
  for (let n = last; n >= 1; n--) items.push(`    <li><a href="/daily/${n}.html">Daily 5 #${n}</a> <span class="case-meta">${longDate(dailyDate(n))}</span></li>`);
  return head({ title: "Every Daily 5: five free \"who's lying?\" cases a day | LiarHunt", description: "Every past LiarHunt Daily 5, free to play: five quick logic cases a day. Catch the liar, find the one honest witness, spot the fake fact.", url, image: dailyImage, type: "website", jsonld: [crumbs([["LiarHunt", SITE], ["Every Daily 5", url]])] }) +
`<main id="main" class="wrap doc">
  <h1>Every Daily 5</h1>
  <p class="lede">Five quick cases a day, the same for everyone: catch the liar, find the one honest witness, spot the fake fact. Here is every Daily so far, free to play.</p>
  <p><a class="btn red" href="/#/daily">Play today's Daily 5 <span class="arr">&rarr;</span></a></p>
  <ul class="d5-list">
${items.join("\n")}
  </ul>
  <p>Today's Daily 5 is on <a href="/">the home page</a>, next to this week's six-chapter case.</p>
</main>
` + foot;
}

// The sitemap's Daily lines (rewritten between the markers; the rest of sitemap.xml stays hand-written).
function dailySitemapBlock(last) {
  const lines = [`  <url><loc>${SITE}dailies.html</loc><lastmod>${dailyDate(Math.max(1, last))}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>`];
  for (let n = last; n >= 1; n--) lines.push(`  <url><loc>${SITE}daily/${n}.html</loc><lastmod>${dailyDate(n + 1)}</lastmod><changefreq>yearly</changefreq><priority>0.5</priority></url>`);
  return `<!-- DAILY-PAGES: written by tools/build-case-pages.mjs -->\n${lines.join("\n")}\n  <!-- /DAILY-PAGES -->`;
}
const sitemapWith = (last) => read("sitemap.xml").replace(/\r\n/g, "\n").replace(/<!-- DAILY-PAGES[\s\S]*?<!-- \/DAILY-PAGES -->/, () => dailySitemapBlock(last));

// Generated files. The live story's page depends on the date, so --check also accepts it as built on any earlier day
// of the story, or for tomorrow (a page built in India can be a day ahead of GitHub's clock): it only fails when the
// page doesn't match any of those, and notes when a rebuild would list a newly unsealed chapter.
const out = [["cases.html", listPage()], ...stories.map((s) => [`cases/${s.st.id}.html`, casePage(s)]), ["llms.txt", llmsTxt()]];
const variants = {};
// The Daily 5 archive: a computer a day ahead or behind (India vs GitHub's clock) builds one page more or fewer.
for (let n = 1; n <= DAILY_LAST; n++) out.push([`daily/${n}.html`, dailyPage(n)]);
out.push(["dailies.html", dailiesList(DAILY_LAST)], ["sitemap.xml", sitemapWith(DAILY_LAST)]);
variants["dailies.html"] = [DAILY_LAST - 1, DAILY_LAST + 1].filter((k) => k >= 1).map(dailiesList);
variants["sitemap.xml"] = [DAILY_LAST - 1, DAILY_LAST + 1].filter((k) => k >= 1).map(sitemapWith);
stories.filter((s) => s.live).forEach((s) => {
  variants[`cases/${s.st.id}.html`] = s.st.chapters.map((c) => c.date).filter((d) => d <= TOMORROW).map((d) => casePage(s, d));
});

// Hand-written pages: rewrite their SITE-HEADER, SITE-FOOTER and CASE-CARDS blocks.
const BLOCKS = [
  [/<!-- SITE-HEADER[\s\S]*?<!-- \/SITE-HEADER -->/g, SITE_HEADER],
  [/<!-- SITE-FOOTER[\s\S]*?<!-- \/SITE-FOOTER -->/g, SITE_FOOTER],
  [/<!-- CASE-CARDS[\s\S]*?<!-- \/CASE-CARDS -->/g, CASE_CARDS()]
];
const generated = new Set(out.map(([f]) => f));
const handPages = readdirSync(root).filter((f) => f.endsWith(".html"))
  .concat(existsSync(join(root, "guides")) ? readdirSync(join(root, "guides")).filter((f) => f.endsWith(".html")).map((f) => "guides/" + f) : [])
  .filter((f) => !generated.has(f) && f !== "index.html");
handPages.forEach((f) => {
  const text = read(f).replace(/\r\n/g, "\n");
  if (!/<!-- (SITE-HEADER|SITE-FOOTER|CASE-CARDS)/.test(text)) return;
  out.push([f, BLOCKS.reduce((t, [re, html]) => t.replace(re, () => html), text)]);
});

let stale = 0;
out.forEach(([f, html]) => {
  const path = join(root, f);
  // Git on Windows may check the pages out with CRLF line endings: compare the text, not the line endings.
  const now = existsSync(path) ? readFileSync(path, "utf8").replace(/\r\n/g, "\n") : null;
  const same = now === html;
  if (CHECK) {
    if (same) return;
    if (now !== null && (variants[f] || []).indexOf(now) >= 0) { console.log(`note: ${f} was built on another day; run node tools/build-case-pages.mjs to bring it up to today`); return; }
    if (now === null && /^daily\/\d+\.html$/.test(f) && +f.match(/\d+/)[0] >= DAILY_LAST) { console.log(`note: ${f} (yesterday's Daily 5) has no page yet; run node tools/build-case-pages.mjs`); return; }
    stale++; console.log(`✗ ${f} is ${now === null ? "missing" : "out of date"}: run node tools/build-case-pages.mjs`);
    return;
  }
  if (same) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log(`wrote ${f}`);
});
if (CHECK) { console.log(stale ? `${stale} generated file(s) need rebuilding.` : `Case pages, llms.txt and page blocks up to date (${out.length}).`); process.exit(stale ? 1 : 0); }
console.log(`Case pages, llms.txt and page blocks: ${out.length} file(s) (live story ${liveFile}). List any new page in sitemap.xml and LLMS_PAGES.`);
