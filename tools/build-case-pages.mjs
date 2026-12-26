// Keeps the shared header and footer of every page in step, and writes llms.txt (the summary AI answer engines read).
//   node tools/build-case-pages.mjs           write them
//   node tools/build-case-pages.mjs --check   only report what is out of date (exit 1)
// The story pages (cases/) and the Daily 5 archive (daily/) it used to build were removed with those games (D-024, 2026-12-27).
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://liarhunt.com/";
const CHECK = process.argv.includes("--check");
const read = (f) => readFileSync(join(root, f), "utf8");
/* Pages mark the shared blocks with <!-- SITE-HEADER -->...<!-- /SITE-HEADER --> and <!-- SITE-FOOTER -->...<!-- /SITE-FOOTER -->. */
const LOGO = "/assets/story/whiteout/logo-sm.webp";
const SITE_HEADER = `<!-- SITE-HEADER: written by tools/build-case-pages.mjs, edit it there -->
<header class="bar">
  <div class="wrap bar-in">
    <a class="logo" href="/" aria-label="LiarHunt home"><img src="${LOGO}" alt="LiarHunt" width="600" height="312"></a>
    <nav class="bar-nav" aria-label="Site"><a href="/how-to-play.html">How to play</a><a href="/detective-picture-puzzles.html">Puzzles</a><a href="/guides.html">Guides</a></nav>
    <a class="btn red small bar-play" href="/">Play<span class="bar-play-more"> today</span></a>
  </div>
</header>
<!-- /SITE-HEADER -->`;
const SITE_FOOTER = `<!-- SITE-FOOTER: written by tools/build-case-pages.mjs, edit it there -->
<footer class="foot">
  <div class="wrap foot-in">
    <p class="sign">Trust no one.<br><span>Check back at midnight.</span></p>
    <div class="foot-meta"><img src="${LOGO}" alt="" width="600" height="312" loading="lazy"><span>One picture a day. Five lies in it.</span><span><a href="/">Today's picture</a> &middot; <a href="/how-to-play.html">How to play</a> &middot; <a href="/guides.html">Guides</a> &middot; <a href="/about.html">About</a> &middot; <a href="/privacy.html">Privacy</a> &middot; <a href="https://www.instagram.com/liarhuntgame/" target="_blank" rel="noopener">Instagram</a> &middot; <a href="https://discord.gg/bE6xY89cVB" target="_blank" rel="noopener">Discord</a></span></div>
    <p class="foot-more">More ways in: <a href="/detective-picture-puzzles.html">Detective picture puzzles</a> &middot; <a href="/browser-detective-games.html">Browser detective games</a> &middot; <a href="/daily-detective-game.html">Daily detective game</a> &middot; <a href="/find-the-liar-game.html">Find the liar game</a></p>
  </div>
</footer>
<!-- /SITE-FOOTER -->`;

// llms.txt: a plain summary for AI answer engines. Facts here must match index.html's About + FAQ.
// Site pages other than the cases, in the order they are listed. Add a new page here too.
const LLMS_PAGES = [
  ["How to play", "how-to-play.html", "rules, scoring, streaks, tips and FAQ."],
  ["About LiarHunt", "about.html", "who makes it, the fair-play rules every lie follows, and a press kit."],
  ["Free browser detective games", "browser-detective-games.html", "what a detective game in the browser can be, with no download."],
  ["Daily detective game", "daily-detective-game.html", "how LiarHunt works as a daily habit: one picture, five lies, two minutes, a top 10 and a streak that forgives a missed day."],
  ["Find the liar game", "find-the-liar-game.html", "what counts as a lie, and how you prove it from a picture."],
  ["Detective picture puzzles with answers", "detective-picture-puzzles.html", "three \"who is lying?\" picture puzzles with the answers hidden underneath, no clock."],
  ["Guides", "guides.html", "solving guides and comparisons with other daily mystery games."],
  ["Games like Murdle", "guides/games-like-murdle.html", "daily mystery games for Murdle players, with how each one plays."],
  ["A Murdle alternative", "guides/murdle-alternative.html", "logic grid against looking closely at a picture."],
  ["Daily mystery alternatives to Wordle", "guides/daily-mystery-alternatives-to-wordle.html", "short daily games for people who like Wordle but want a crime to solve."],
  ["How to catch contradictions without a grid", "guides/how-to-catch-contradictions-without-a-grid.html", "anchor times, cross-check records and break a claim with two pieces of evidence."],
  ["Privacy", "privacy.html", "what is stored and what is counted."]
];
const ordinal = (n) => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][n - 1] || `case ${n}`;
function llmsTxt() {
  return `# LiarHunt

> LiarHunt is a free detective game played in the web browser at ${SITE}. Each day brings one comic-style picture and five rounds, the same for everyone. In each round three suspects say one thing about the picture and one of them is lying; the player pulls a red string from the liar to the spot in the picture that proves it. It works on phones, tablets and computers, with nothing to download and no account.

## Facts

- Price: free.
- Platform: any modern web browser (mobile and desktop). No app, no download, no sign-up.
- Format: one picture a day with five lies, about two minutes. A right liar and proof is worth 600 points plus up to 400 for speed, 5,000 a day. New at midnight UTC.
- Genre: detective, mystery, logic and deduction puzzles in a comic-book style. Single player.
- Missed days: the last few pictures stay playable on the home page, and one missed day a week doesn't break a streak.
- Progress is saved in the player's browser on that device.
- Who it suits: players who like daily puzzle games, whodunits and murder mysteries, logic and deduction puzzles, and games where you cross-examine witnesses and catch a contradiction.
- How it differs from logic-grid mysteries: the proof is in a picture, not in a grid to fill in.

## Play

- [Play today's picture](${SITE}): the game's home page.

## Pages

${LLMS_PAGES.map(([name, f, what]) => `- [${name}](${SITE}${f}): ${what}`).join("\n")}

## Links

- Instagram: https://www.instagram.com/liarhuntgame/
- Discord: https://discord.gg/bE6xY89cVB
`;
}

const out = [["llms.txt", llmsTxt()]];

// Hand-written pages: rewrite their SITE-HEADER and SITE-FOOTER blocks.
const BLOCKS = [
  [/<!-- SITE-HEADER[\s\S]*?<!-- \/SITE-HEADER -->/g, SITE_HEADER],
  [/<!-- SITE-FOOTER[\s\S]*?<!-- \/SITE-FOOTER -->/g, SITE_FOOTER]
];
const generated = new Set(out.map(([f]) => f));
const handPages = readdirSync(root).filter((f) => f.endsWith(".html"))
  .concat(existsSync(join(root, "guides")) ? readdirSync(join(root, "guides")).filter((f) => f.endsWith(".html")).map((f) => "guides/" + f) : [])
  .filter((f) => !generated.has(f) && f !== "index.html");
handPages.forEach((f) => {
  const text = read(f).replace(/\r\n/g, "\n");
  if (!/<!-- (SITE-HEADER|SITE-FOOTER)/.test(text)) return;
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
    stale++; console.log(`✗ ${f} is ${now === null ? "missing" : "out of date"}: run node tools/build-case-pages.mjs`);
    return;
  }
  if (same) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log(`wrote ${f}`);
});
if (CHECK) { console.log(stale ? `${stale} generated file(s) need rebuilding.` : `llms.txt and page blocks up to date (${out.length}).`); process.exit(stale ? 1 : 0); }
console.log(`llms.txt and page blocks: ${out.length} file(s). List any new page in LLMS_PAGES.`);
