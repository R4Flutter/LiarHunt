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
// Nothing personal is stored: the id is a random string made in the browser (js/api.js); IPs are only held in
// memory for a minute to slow down floods, never written.
//
// Monday alert: the cron in wrangler.jsonc (Mondays 14:00 UTC) starts a run that sends an empty push to every
// subscription, 40 per Durable Object alarm (the free plan allows 50 outgoing requests per invocation). sw.js shows
// the notification. Needs the secret VAPID_PRIVATE_JWK (Cloudflare dashboard → Workers → liarhunt → Settings →
// Variables and Secrets); without it the run is skipped and logged. Its public half is VAPID_PUBLIC below and
// push.vapidPublic in js/config.js.
import { DurableObject } from "cloudflare:workers";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_HEADERS });
const ID = /^[a-z0-9]{12,40}$/;
const SLUG = /^[a-z0-9-]{1,40}$/;
const WHO = /^[A-Za-z0-9_-]{1,30}$/;
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try { return await api(req, env, url.pathname.slice(5)); }
    catch (e) { console.error("api", e && e.stack || e); return json({ error: "server" }, 500); }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(tally(env).startPush());
  }
};

function tally(env) { return env.TALLY.get(env.TALLY.idFromName("main")); }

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

  if (path === "daily") {
    const n = int(b.n, 1, 100000), score = int(b.score, 0, 5), secs = int(b.secs, 0, 86400);
    const grid = typeof b.grid === "string" && /^[gyr]{5}$/.test(b.grid) ? b.grid : "";
    if (n === null || score === null || secs === null || !grid || (grid.match(/g/g) || []).length !== score) return json({ error: "fields" }, 400);
    return json(await t.daily(ip, b.id, n, score, secs, grid));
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
    this.sql.exec("CREATE TABLE IF NOT EXISTS hunch (story TEXT NOT NULL, ch INTEGER NOT NULL, id TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (story, ch, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS rank (story TEXT NOT NULL, id TEXT NOT NULL, frm INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (story, id))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, sub TEXT NOT NULL, at INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  }

  // At most 60 writes a minute from one address; reads still answer, so a busy café never sees an error.
  allowed(ip) {
    const now = Date.now(), h = this.hits.get(ip);
    if (!h || now - h.t > 60000) { this.hits.set(ip, { t: now, c: 1 }); if (this.hits.size > 5000) this.hits.clear(); return true; }
    return ++h.c <= 60;
  }

  // "Better than X%": players with a lower score, or the same score in more seconds.
  daily(ip, id, n, score, secs, grid) {
    if (this.allowed(ip)) this.sql.exec("INSERT OR IGNORE INTO daily (n, id, score, secs, grid, at) VALUES (?, ?, ?, ?, ?, ?)", n, id, score, secs, grid, Date.now());
    // The first result a browser sent is the one that counts, so a replay can't improve the rank.
    const mine = this.sql.exec("SELECT score, secs FROM daily WHERE n = ? AND id = ?", n, id).toArray()[0] || { score, secs };
    const r = this.sql.exec("SELECT COUNT(*) AS plays, COALESCE(SUM(CASE WHEN score = 5 THEN 1 ELSE 0 END), 0) AS perfect, COALESCE(SUM(CASE WHEN score < ? OR (score = ? AND secs > ?) THEN 1 ELSE 0 END), 0) AS beaten FROM daily WHERE n = ?", mine.score, mine.score, mine.secs, n).one();
    return { plays: r.plays, perfect: r.perfect, beaten: r.beaten };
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
