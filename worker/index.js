// LiarHunt's only server code (D-019, 2026-12-20). Everything else on liarhunt.com is static files.
// wrangler.jsonc runs this Worker only for /api/* (assets.run_worker_first), so pages, scripts and art are served
// straight from Cloudflare's asset store as before: free and unlimited. Every /api call costs one Worker request
// (free plan: 100,000 a day) and one Durable Object request.
//
// One SQLite Durable Object ("Tally", one instance named "main") keeps:
//   daily  one row per browser per Daily 5: score 0-5, grid, seconds      → "23% solved all five, better than 61%"
//   hunch  one row per browser per story chapter: who they suspect        → "41% of detectives suspect Celeste"
//   rank   one row per browser per story: from which day their hunch held → "called it from Tuesday, top 8%"
//   push   web push subscriptions for the Monday alert
//   board  the day's top 10 (D-022): a nickname the player typed, points, seconds and marks. Deleted after 40 days
// Nothing personal is stored: the id is a random string made in the browser (js/api.js); IPs are only held in
// memory for a minute to slow down floods, never written.
//
// Monday alert: the cron in wrangler.jsonc (Mondays 14:00 UTC) starts a run that sends an empty push to every
// subscription, 40 per Durable Object alarm (the free plan allows 50 outgoing requests per invocation). sw.js shows
// the notification. Needs the secret VAPID_PRIVATE_JWK (Cloudflare dashboard → Workers → liarhunt → Settings →
// Variables and Secrets); without it the run is skipped and logged. Its public half is VAPID_PUBLIC below and
// push.vapidPublic in js/config.js.
import { DurableObject } from "cloudflare:workers";
import PAGES from "./pages.json";
import { sitemapXml, freshPages, utcDay } from "./sitemap.js";
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_HEADERS });
const ID = /^[a-z0-9]{12,40}$/;
const SLUG = /^[a-z0-9-]{1,40}$/;
const WHO = /^[A-Za-z0-9_-]{1,30}$/;
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/c/")) return challengePreview(url);
    if (url.pathname === "/sitemap.xml") return new Response(sitemapXml(PAGES, utcDay(Date.now())), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300, stale-while-revalidate=86400" } });
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try { return await api(req, env, url.pathname.slice(5)); }
    catch (e) { console.error("api", e && e.stack || e); return json({ error: "server" }, 500); }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(event.cron === MONDAY ? tally(env).startPush() : indexNow());
  }
};

/* ---------- telling search engines what changed ----------
   Just after midnight UTC, when the new picture is up: IndexNow passes the changed pages to Bing, Yandex and others.
   Google doesn't take part; it reads the dates in /sitemap.xml. The key is public by design (the .txt file at the root). */
const MONDAY = "0 14 * * 1", INDEXNOW_KEY = "0484b12988f908be0d5526538e183ddb";
async function indexNow() {
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST", headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: "liarhunt.com", key: INDEXNOW_KEY, keyLocation: `https://liarhunt.com/${INDEXNOW_KEY}.txt`, urlList: freshPages(PAGES, utcDay(Date.now())) })
  });
  console.log("indexnow", r.status);
}

/* ---------- dynamic OG challenge link previews (/c/*) ----------
   Keeps "/" static & free on Cloudflare while giving WhatsApp, Discord, iMessage and X
   a score-specific title, grid, and preview image for every shared challenge. */
const STORY_OG = {
  "whiteout": "assets/story/whiteout/og.jpg",
  "last-will": "assets/story/last-will/og.jpg",
  "last-call": "assets/story/last-call/og.jpg",
  "crown-job": "assets/story/crown-job/og.jpg"
};
// The preview picture shows the friend's medal: assets/story/snap-vs-gold.jpg and so on.
const TIER = (p) => (p >= 4600 ? "gold" : p >= 3800 ? "silver" : p >= 2800 ? "bronze" : "iron");
// Short challenge code, the other half of shortLink() in js/picdaily.js: ((day*5001 + points)*3600 + seconds)*1024 + five marks.
function unpack(code) {
  let n = parseInt(code, 36);
  if (!Number.isSafeInteger(n)) return null;
  let g = n % 1024; n = Math.floor(n / 1024);
  const secs = n % 3600; n = Math.floor(n / 3600);
  const pts = n % 5001, day = Math.floor(n / 5001);
  let grid = "";
  for (let i = 0; i < 5; i++) { grid = "fgyr"[g % 4] + grid; g = Math.floor(g / 4); }
  return day >= 1 && day < 100000 ? { day, pts, secs, grid } : null;
}
const SQ = { f: "🟩", g: "🟩", y: "🟨", r: "🟥" };
const fmtSec = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const fmtPts = (n) => Number(n || 0).toLocaleString("en-US");
const escHtml = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const gridEmoji = (g) => String(g || "").split("").map((ch) => SQ[ch] || "⬜").join("");

function challengePreview(url) {
  const slug = url.pathname.slice(3).replace(/\/+$/, "");
  // WhatsApp and Discord only show the picture reliably from one https address, whatever address the link was opened on.
  const origin = /(^|\.)liarhunt\.com$/.test(url.hostname) ? "https://liarhunt.com" : url.origin;
  let title = "LiarHunt: the daily detective game";
  let desc = "Pull the red string from the liar to the proof. Five lies, one picture, 5,000 points.";
  let image = `${origin}/assets/story/snap-og-home.jpg`;
  let dest = "/";

  let m;
  const short = /^[0-9a-z]{6,11}$/.test(slug) ? unpack(slug) : null;
  if (short) {
    title = `LiarHunt: can you beat ${fmtPts(short.pts)}?`;
    desc = "The same picture, the same five lies. Pull the red string from the liar to the proof.";
    image = `${origin}/assets/story/snap-vs-${TIER(short.pts)}.jpg`;
    dest = `/?p=${short.day}&vs=${short.pts}-${short.secs}-${short.grid}&utm_source=challenge`;
  } else if ((m = /^p(\d{1,6})-(\d{1,4})-(\d{1,5})-([fgyr]{5})$/.exec(slug))) {
    const [, day, rawScore, secs, grid] = m;
    const isLegacy = rawScore.length === 1 && +rawScore <= 5;
    const scoreTxt = isLegacy ? `${rawScore}/5 in ${fmtSec(+secs)}` : fmtPts(+rawScore);
    title = `LiarHunt: can you beat ${scoreTxt}?`;
    desc = `${gridEmoji(grid)} — Pull the red string from the liar to the proof. Think you're sharper?`;
    image = `${origin}/assets/story/snap-vs-${TIER(isLegacy ? +rawScore * 1000 : +rawScore)}.jpg`;
    dest = `/?pic=1&p=${day}&vs=${rawScore}-${secs}-${grid}&utm_source=challenge`;
  } else if ((m = /^d(\d{1,6})-([0-5])-(\d{1,5})(?:-([fgyr]{5}))?$/.exec(slug))) {
    const [, day, score, secs, grid] = m;
    title = `Can you beat ${score}/5 in ${fmtSec(+secs)}? · Daily 5 #${day}`;
    desc = `${grid ? gridEmoji(grid) + " — " : ""}Same five cases, zero guessing. Beat your friend's score.`;
    image = `${origin}/assets/story/whiteout/og.jpg`;
    dest = `/?d=${day}&vs=${score}-${secs}&utm_source=challenge`;
  } else if ((m = /^s-(\d{1,6})-([0-4])$/.exec(slug))) {
    const [, day, q] = m;
    title = `Stuck on LiarHunt #${day}, Lie ${+q + 1} — help?`;
    desc = "One clue in this picture breaks the lie. Can you spot it without guessing?";
    image = `${origin}/assets/story/snap-og-home.jpg`;
    dest = `/?pic=1&p=${day}&q=${q}&utm_source=stuck`;
  } else if ((m = /^w-([a-z0-9-]{1,40})-([1-9]\d?)-(\d{1,5})-(\d{1,2})$/.exec(slug))) {
    const [, story, ch, secs, misses] = m;
    const pretty = story.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    title = `Beat ${fmtSec(+secs)} (${misses} ${+misses === 1 ? "miss" : "misses"}) · ${pretty} Ch. ${ch}`;
    desc = "Someone in this case is lying. Cross-examine the suspects and prove it.";
    image = `${origin}/${STORY_OG[story] || "assets/story/last-will/og.jpg"}`;
    dest = `/?case=${encodeURIComponent(story)}&vs=${secs}-${misses}&cwch=${ch}&utm_source=challenge`;
  }

  const fullDest = `${origin}${dest}`;
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${escHtml(title)}</title>
<meta name="description" content="${escHtml(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="LiarHunt">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(desc)}">
<meta property="og:image" content="${escHtml(image)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${escHtml(origin + url.pathname)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(desc)}">
<meta name="twitter:image" content="${escHtml(image)}">
<meta http-equiv="refresh" content="0;url=${escHtml(dest)}">
<script>location.replace(${JSON.stringify(dest)});</script>
</head><body style="margin:0;background:#151a2e;color:#f4efe2;font:700 18px system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px">
<div><p style="font-size:24px;margin:0 0 12px">${escHtml(title)}</p><p style="opacity:.8;margin:0 0 20px">${escHtml(desc)}</p><a href="${escHtml(fullDest)}" style="display:inline-block;background:#c92a2a;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none">Play the challenge &rarr;</a></div>
</body></html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "x-robots-tag": "noindex"
    }
  });
}

function tally(env) { return env.TALLY.get(env.TALLY.idFromName("main")); }

/* ---------- the daily top 10 ---------- */
const LAUNCH = Date.UTC(2026, 9, 26); // day 1, the same launchDate as js/config.js
// The browser does the scoring, so a cheat can still send a made-up score. This refuses the impossible ones:
// a catch is 600 to 1,000 points (16 less for every second), a half is 300, a miss 0.
function fairScore(pts, secs, grid) {
  const c = (grid.match(/[fg]/g) || []).length, y = (grid.match(/y/g) || []).length;
  return pts >= Math.max(600 * c, 1000 * c - 16 * secs - 16) + 300 * y && pts <= 1000 * c + 300 * y - 6 * c && secs >= 4;
}
// 2 to 16 letters, numbers, spaces and . _ ' -   No links, no insults, nobody posing as the site.
const RUDE = /fuck|shit(?!al)|(?<!s)cunt|nigg(?!l)|fagg|bitch|whore|slut|(?<![gdt])rape|rapist|nazi(?!m|r|y|a)|hitler|penis|vagina|^dick$|dickhead|pussy|asshole|retard|kike$|chutiya|madarchod|be?henchod|gandu|bhosd|porn|liarhunt|^admin|moderator/;
function cleanName(v) {
  if (typeof v !== "string") return "";
  const s = v.normalize("NFKC").replace(/[\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").replace(/\s+/g, " ").trim();
  if (!/^[\p{L}\p{M}\p{N} ._'-]{2,16}$/u.test(s) || !/[\p{L}\p{N}]/u.test(s) || /\w\.\w{2,}|www|https?/i.test(s)) return "";
  const flat = s.toLowerCase().replace(/[01345$7@]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", $: "s", 7: "t", "@": "a" }[c])).replace(/[^\p{L}]/gu, "").replace(/(.)\1{2,}/gu, "$1");
  return RUDE.test(flat) || RUDE.test(s.toLowerCase()) ? "" : s;
}

async function api(req, env, path) {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  // Only the site's own pages may write: a browser always sends Origin on a POST, and it must be this host.
  const origin = req.headers.get("origin");
  if (origin) { let h = ""; try { h = new URL(origin).host; } catch (e) { /* bad header */ } if (h !== new URL(req.url).host) return json({ error: "origin" }, 403); }
  if (+(req.headers.get("content-length") || 0) > 4096) return json({ error: "size" }, 413);
  let b;
  try { b = await req.json(); } catch (e) { return json({ error: "json" }, 400); }
  if (!b || typeof b !== "object" || !ID.test(b.id || "")) return json({ error: "id" }, 400);
  const ip = req.headers.get("cf-connecting-ip") || "";
  const t = tally(env);

  if (path === "daily" || path === "pic") {
    const n = int(b.n, 1, 100000), score = int(b.score, 0, 5), secs = int(b.secs, 0, 86400);
    const gridRe = path === "pic" ? /^[fgyr]{5}$/ : /^[gyr]{5}$/;
    const grid = typeof b.grid === "string" && gridRe.test(b.grid) ? b.grid : "";
    const got = (grid.match(path === "pic" ? /[fg]/g : /g/g) || []).length;
    if (n === null || score === null || secs === null || !grid || got !== score) return json({ error: "fields" }, 400);
    const picks = Array.isArray(b.picks) ? b.picks.slice(0, 5).filter((p) => p && int(p.k, 0, 4) !== null && int(p.pick, 0, 9) !== null && (p.ok === 0 || p.ok === 1)) : [];
    const dayKey = path === "pic" ? n + 1000000 : n; // keeps Picture Daily stats separate from classic Daily 5
    return json(await t.daily(ip, b.id, dayKey, score, secs, grid, picks));
  }
  // The day's top 10. Without a name it only reads; with one it also puts the player on it; remove: true takes them off.
  if (path === "board") {
    const n = int(b.n, 1, 100000);
    if (n === null) return json({ error: "fields" }, 400);
    if (b.remove === true) return json(await t.boardLeave(ip, b.id, n));
    if (b.name == null) return json(await t.board(b.id, n));
    const today = Math.floor((Date.now() - LAUNCH) / 864e5) + 1;
    const pts = int(b.pts, 0, 5000), secs = int(b.secs, 0, 86400), grid = typeof b.grid === "string" && /^[fgyr]{5}$/.test(b.grid) ? b.grid : "";
    if (n < today - 1 || n > today || pts === null || secs === null || !grid || !fairScore(pts, secs, grid)) return json({ error: "fields" }, 400);
    const name = cleanName(b.name);
    if (!name) return json(Object.assign(await t.board(b.id, n), { error: "name" }));
    return json(await t.boardJoin(ip, b.id, n, name, pts, secs, grid));
  }
  if (path === "hunch" || path === "crowd") {
    const ch = int(b.ch, 1, 12);
    if (!SLUG.test(b.story || "") || ch === null) return json({ error: "fields" }, 400);
    if (path === "crowd") return json(await t.crowd(b.story, ch));
    if (!WHO.test(b.who || "")) return json({ error: "fields" }, 400);
    return json(await t.hunch(ip, b.id, b.story, ch, b.who));
  }
  if (path === "rank") {
    const from = int(b.from, 1, 7);   // 1..6: the chapter from which the hunch stayed right; 7: never
    if (!SLUG.test(b.story || "") || from === null) return json({ error: "fields" }, 400);
    return json(await t.rank(ip, b.id, b.story, from));
  }
  if (path === "push/subscribe") {
    const s = b.sub, ep = s && s.endpoint;
    if (typeof ep !== "string" || ep.length > 1024 || !/^https:\/\//.test(ep) || !s.keys || typeof s.keys !== "object") return json({ error: "fields" }, 400);
    return json(await t.subscribe(ip, ep, JSON.stringify({ endpoint: ep, keys: s.keys }).slice(0, 2048)));
  }
  if (path === "push/unsubscribe") {
    if (typeof b.endpoint !== "string" || b.endpoint.length > 1024) return json({ error: "fields" }, 400);
    return json(await t.unsubscribe(b.endpoint));
  }
  return json({ error: "path" }, 404);
}

export class Tally extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.hits = new Map();
    this.sql.exec("CREATE TABLE IF NOT EXISTS daily (n INTEGER NOT NULL, id TEXT NOT NULL, score INTEGER NOT NULL, secs INTEGER NOT NULL, grid TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (n, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS picks (n INTEGER NOT NULL, k INTEGER NOT NULL, id TEXT NOT NULL, pick INTEGER NOT NULL, ok INTEGER NOT NULL, PRIMARY KEY (n, k, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS hunch (story TEXT NOT NULL, ch INTEGER NOT NULL, id TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (story, ch, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS rank (story TEXT NOT NULL, id TEXT NOT NULL, frm INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (story, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, sub TEXT NOT NULL, at INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS board (n INTEGER NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, pts INTEGER NOT NULL, secs INTEGER NOT NULL, grid TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (n, id))");
    this.sql.exec("CREATE INDEX IF NOT EXISTS board_top ON board (n, pts DESC, secs, at)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  }

  // At most 60 writes a minute from one address; reads still answer, so a busy café never sees an error.
  allowed(ip) {
    const now = Date.now(), h = this.hits.get(ip);
    if (!h || now - h.t > 60000) { this.hits.set(ip, { t: now, c: 1 }); if (this.hits.size > 5000) this.hits.clear(); return true; }
    return ++h.c <= 60;
  }

  // "Better than X%": players with a lower score, or the same score in more seconds.
  // Also records per-case picks so the UI can show Trap Stats ("41% fell for Case 3. You didn't.").
  daily(ip, id, n, score, secs, grid, picks = []) {
    if (this.allowed(ip)) {
      this.sql.exec("INSERT OR IGNORE INTO daily (n, id, score, secs, grid, at) VALUES (?, ?, ?, ?, ?, ?)", n, id, score, secs, grid, Date.now());
      for (const p of picks) {
        this.sql.exec("INSERT OR IGNORE INTO picks (n, k, id, pick, ok) VALUES (?, ?, ?, ?, ?)", n, p.k, id, p.pick, p.ok);
      }
    }
    // The first result a browser sent is the one that counts, so a replay can't improve the rank.
    const mine = this.sql.exec("SELECT score, secs FROM daily WHERE n = ? AND id = ?", n, id).toArray()[0] || { score, secs };
    const r = this.sql.exec("SELECT COUNT(*) AS plays, COALESCE(SUM(CASE WHEN score = 5 THEN 1 ELSE 0 END), 0) AS perfect, COALESCE(SUM(CASE WHEN score < ? OR (score = ? AND secs > ?) THEN 1 ELSE 0 END), 0) AS beaten FROM daily WHERE n = ?", mine.score, mine.score, mine.secs, n).one();
    const traps = {};
    for (const row of this.sql.exec("SELECT k, COUNT(*) AS total, COALESCE(SUM(CASE WHEN ok = 0 THEN 1 ELSE 0 END), 0) AS wrong FROM picks WHERE n = ? GROUP BY k", n)) {
      traps[row.k] = { total: row.total, wrong: row.wrong };
    }
    return { plays: r.plays, perfect: r.perfect, beaten: r.beaten, traps };
  }

  // Most points first; the same points: the faster player, then whoever got there first. Ids never leave the server.
  board(id, n) {
    const top = this.sql.exec("SELECT id, name, pts, secs, grid FROM board WHERE n = ? ORDER BY pts DESC, secs, at LIMIT 10", n).toArray()
      .map((r) => ({ name: r.name, pts: r.pts, secs: r.secs, grid: r.grid, me: r.id === id }));
    const total = this.sql.exec("SELECT COUNT(*) AS c FROM board WHERE n = ?", n).one().c;
    const m = this.sql.exec("SELECT name, pts, secs, at FROM board WHERE n = ? AND id = ?", n, id).toArray()[0];
    const rank = m ? 1 + this.sql.exec("SELECT COUNT(*) AS c FROM board WHERE n = ? AND (pts > ? OR (pts = ? AND (secs < ? OR (secs = ? AND at < ?))))", n, m.pts, m.pts, m.secs, m.secs, m.at).one().c : 0;
    return { top, total, me: m ? { name: m.name, pts: m.pts, rank } : null };
  }
  // The first score of the day is the one that counts: playing again changes the name at most.
  boardJoin(ip, id, n, name, pts, secs, grid) {
    if (this.allowed(ip)) {
      const first = this.sql.exec("SELECT grid FROM daily WHERE n = ? AND id = ?", n + 1000000, id).toArray()[0];
      const there = this.sql.exec("SELECT 1 FROM board WHERE n = ? AND id = ?", n, id).toArray().length > 0;
      if (there) this.sql.exec("UPDATE board SET name = ? WHERE n = ? AND id = ?", name, n, id);
      else if (first && first.grid !== grid) return Object.assign(this.board(id, n), { error: "replay" });
      else {
        this.sql.exec("INSERT INTO board (n, id, name, pts, secs, grid, at) VALUES (?, ?, ?, ?, ?, ?, ?)", n, id, name, pts, secs, grid, Date.now());
        this.sql.exec("DELETE FROM board WHERE n < ?", n - 40);
      }
    }
    return this.board(id, n);
  }
  boardLeave(ip, id, n) {
    if (this.allowed(ip)) this.sql.exec("DELETE FROM board WHERE id = ?", id);
    return this.board(id, n);
  }

  crowd(story, ch) {
    const counts = {};
    let total = 0;
    for (const r of this.sql.exec("SELECT who, COUNT(*) AS c FROM hunch WHERE story = ? AND ch = ? GROUP BY who", story, ch)) { counts[r.who] = r.c; total += r.c; }
    return { total, counts };
  }
  hunch(ip, id, story, ch, who) {
    if (this.allowed(ip)) this.sql.exec("INSERT OR REPLACE INTO hunch (story, ch, id, who, at) VALUES (?, ?, ?, ?, ?)", story, ch, id, who, Date.now());
    return this.crowd(story, ch);
  }

  rank(ip, id, story, from) {
    if (this.allowed(ip)) this.sql.exec("INSERT OR IGNORE INTO rank (story, id, frm, at) VALUES (?, ?, ?, ?)", story, id, from, Date.now());
    const mine = (this.sql.exec("SELECT frm FROM rank WHERE story = ? AND id = ?", story, id).toArray()[0] || { frm: from }).frm;
    const r = this.sql.exec("SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN frm < ? THEN 1 ELSE 0 END), 0) AS earlier, COALESCE(SUM(CASE WHEN frm = ? THEN 1 ELSE 0 END), 0) AS same FROM rank WHERE story = ?", mine, mine, story).one();
    return { from: mine, total: r.total, earlier: r.earlier, same: r.same };
  }

  subscribe(ip, endpoint, sub) {
    if (!this.allowed(ip)) return { ok: false };
    const n = this.sql.exec("SELECT COUNT(*) AS n FROM push").one().n;
    if (n >= 500000) return { ok: false };
    this.sql.exec("INSERT OR REPLACE INTO push (endpoint, sub, at) VALUES (?, ?, ?)", endpoint, sub, Date.now());
    return { ok: true };
  }
  unsubscribe(endpoint) {
    this.sql.exec("DELETE FROM push WHERE endpoint = ?", endpoint);
    return { ok: true };
  }

  /* ---------- the Monday alert ---------- */
  async startPush() {
    if (!this.env.VAPID_PRIVATE_JWK || !this.env.VAPID_PUBLIC) { console.warn("push: VAPID_PRIVATE_JWK or VAPID_PUBLIC not set, Monday alert skipped"); return; }
    this.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES ('push_cursor', '')");
    this.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES ('push_sent', '0')");
    await this.ctx.storage.setAlarm(Date.now() + 500);
  }
  async alarm() {
    const row = this.sql.exec("SELECT v FROM meta WHERE k = 'push_cursor'").toArray()[0];
    if (!row) return;
    const batch = this.sql.exec("SELECT endpoint FROM push WHERE endpoint > ? ORDER BY endpoint LIMIT 40", row.v).toArray();
    const auth = {};
    let sent = 0;
    await Promise.all(batch.map(async ({ endpoint }) => {
      try {
        const aud = new URL(endpoint).origin;
        auth[aud] = auth[aud] || (await this.vapid(aud));
        const res = await fetch(endpoint, { method: "POST", headers: { TTL: "86400", Urgency: "normal", Authorization: auth[aud], "Content-Length": "0" } });
        if (res.status === 404 || res.status === 410) this.sql.exec("DELETE FROM push WHERE endpoint = ?", endpoint);
        else if (res.ok) sent++;
        else console.warn("push", res.status, aud);
      } catch (e) { console.warn("push failed", e && e.message); }
    }));
    const total = +(this.sql.exec("SELECT v FROM meta WHERE k = 'push_sent'").one().v) + sent;
    if (batch.length === 40) {
      this.sql.exec("UPDATE meta SET v = ? WHERE k = 'push_cursor'", batch[batch.length - 1].endpoint);
      this.sql.exec("UPDATE meta SET v = ? WHERE k = 'push_sent'", String(total));
      await this.ctx.storage.setAlarm(Date.now() + 1000);
    } else {
      this.sql.exec("DELETE FROM meta WHERE k IN ('push_cursor', 'push_sent')");
      console.log("push: Monday alert sent to " + total + " browser(s)");
    }
  }
  async vapid(aud) {
    if (!this.key) this.key = await crypto.subtle.importKey("jwk", JSON.parse(this.env.VAPID_PRIVATE_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
    const unsigned = enc({ typ: "JWT", alg: "ES256" }) + "." + enc({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: this.env.VAPID_SUBJECT || "https://liarhunt.com" });
    const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, this.key, new TextEncoder().encode(unsigned));
    return "vapid t=" + unsigned + "." + b64u(new Uint8Array(sig)) + ", k=" + this.env.VAPID_PUBLIC;
  }
}

function b64u(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
