/* Daily 5 (D-019, 2026-12-20): five quick cases a day, the same for everyone, from the earlier LiarHunt Daily.
   The cases come from the old engine (js/engine.js + js/cases.js + js/seasons.js), loaded only when a player opens
   the Daily, so the home page stays light. Each case: a setup, the facts the police confirmed, three suspects
   (SVG faces drawn from their names). First accuse, then prove it:
     liar     one of three is lying: tap them, then tap the fact (or the two facts together) that breaks their story
     honest   two are lying: tap the only one telling the truth, then the facts that break the other two
     planted  all three tell the truth, so one fact is fake: tap it, then the suspect whose story shows it
   One try each. 🟩 caught and proved, 🟨 caught but wrong proof, 🟥 wrong accusation.
   Numbers: Daily #1 was CFG.launchDate (26 Oct 2026); a new Daily at midnight on the player's own clock.
   Lives at #/daily (today) and #/daily/<n> (a past day) on the home page, and on /daily/<n>.html (page mode).
   Growth loops (docs/marketing/2026-12-20-1m-growth-plan.md): crowd numbers (js/api.js → worker/index.js),
   challenge links ?d=<n>&vs=<score>-<seconds>, yesterday's Daily after today's, and the Monday web push.
   Its own save: localStorage "liarhunt:daily5:v1". Case Week's save and streak are never touched. */
(function () {
  "use strict";
  var CFG = window.WL_CONFIG || {}, API = window.LH_API || { post: function () { return Promise.resolve(null); }, MIN: 20 };
  if ((CFG.daily5 || {}).off) return;

  var qs = new URLSearchParams(location.search);
  var PAGE = document.getElementById("daily-page");   // /daily/<n>.html
  var ROOT = PAGE ? "/" : "";

  /* ---------- dates: the player's own clock ---------- */
  var LOCAL = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|test)$/.test(location.hostname);
  var DEV = LOCAL && qs.get("dev") === "1" && /^\d{4}-\d{2}-\d{2}$/.test(qs.get("date") || "") ? qs.get("date") : null;
  var LAUNCH = CFG.launchDate || "2026-10-26";
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function day(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { return DEV || iso(new Date()); }
  function numberOf(dateISO) { return Math.max(1, Math.round((day(dateISO) - day(LAUNCH)) / 864e5) + 1); }
  function NO() { return numberOf(today()); }
  function tomorrow() { var d = day(today()); d.setDate(d.getDate() + 1); return iso(d); }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + pad(s % 60); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function track(name, p) { try { if (!DEV && window.gtag) window.gtag("event", name, p || {}); } catch (e) { /* analytics is optional */ } }

  /* ---------- the engine, loaded on demand ---------- */
  var engineP = null;
  function addScript(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = ROOT + src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function engine() {
    if (window.WL && window.WL.buildDay) return Promise.resolve(window.WL);
    if (!engineP) engineP = ["js/cases.js", "js/seasons.js", "js/engine.js"].reduce(function (p, f) { return p.then(function () { return addScript(f); }); }, Promise.resolve())
      .then(function () { return window.WL; }, function (e) { engineP = null; throw e; });
    return engineP;
  }
  var cache = {};
  function casesOf(n) { return cache[n] || (cache[n] = window.WL.buildDay(n)); }

  /* ---------- state ---------- */
  var KEY = "liarhunt:daily5:v1", S = { r: {}, push: "" };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && saved.r) S = saved; } catch (e) { /* fresh */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: lasts this visit */ } }
  function res(n) { return S.r[n] || null; }
  function runOf(n) { return S.r[n] || (S.r[n] = { grid: "", picks: {}, t: 0 }); }
  function isDone(r) { return !!r && r.grid.length >= 5; }
  function score(r) { return r ? (r.grid.match(/g/g) || []).length : 0; }
  var SQ = { g: "🟩", y: "🟨", r: "🟥" };
  function squares(r) { return r.grid.split("").map(function (x) { return SQ[x]; }).join(""); }

  // A friend's challenge: ?d=56&vs=4-192 (4 of 5 in 3:12).
  var VS = null;
  (function () {
    var d = +qs.get("d"), m = /^([0-5])-(\d{1,5})$/.exec(qs.get("vs") || "");
    if (d >= 1 && m) VS = { n: d, score: +m[1], secs: +m[2] };
  })();

  /* ---------- the home page card (js/caseweek.js puts it in the "Pick your case" section) ---------- */
  function card() {
    var n = NO(), r = res(n), body, btn;
    if (isDone(r)) {
      body = '<p class="pick-grid" aria-label="' + score(r) + ' of 5">' + squares(r) + "</p><p>Solved " + score(r) + " of 5 in " + fmt(r.t) + '. A new Daily 5 in <span data-cd="' + tomorrow() + '">&nbsp;</span>.</p>';
      btn = '<a class="btn small" href="#/daily">See your results</a>' + (n > 1 && !isDone(res(n - 1)) ? ' <a class="link" href="#/daily/' + (n - 1) + '">Play yesterday&rsquo;s</a>' : "");
    } else if (r && r.grid.length) {
      body = '<p class="pick-grid">' + squares(r) + "<span>" + new Array(6 - r.grid.length).join("⬜") + "</span></p><p>You&rsquo;re on case " + (r.grid.length + 1) + " of 5.</p>";
      btn = '<a class="btn red" href="#/daily">Continue case ' + (r.grid.length + 1) + ' <span class="arr">&rarr;</span></a>';
    } else {
      body = "<p>Five quick cases, about five minutes, the same for everyone today. Catch the liar. Find the one honest witness. Spot the fake clue.</p>";
      btn = '<a class="btn red" href="#/daily">Start case 1 <span class="arr">&rarr;</span></a>';
    }
    return '<article class="pick-card pick-daily"><p class="pick-tag">Daily 5 &middot; #' + n + "</p><h3>Five quick cases</h3>" + body + '<div class="row">' + btn + "</div></article>";
  }

  /* ---------- playing ---------- */
  var view = { n: 0, k: 0, at: 0, sel: [] };   // which Daily, which case (0-4, 5 = summary), when it opened, picked facts
  var LEVEL = { easy: "Warm-up", medium: "Medium", hard: "Hard", twist: "Twist" };
  var stats = {}, sent = {};

  function phase(n, k) { var q = runOf(n).picks[k]; return !q ? "accuse" : q.letter ? "result" : "prove"; }
  function name(c, i) { return esc(c.suspects[i].name); }

  function askText(c, n, k) {
    var ph = phase(n, k), q = runOf(n).picks[k], m = c.mode;
    if (ph === "accuse") return m === "liar" ? "One of them is lying. <b>Who?</b>" : m === "honest" ? "Twist: two of them are lying. <b>Who is the only one telling the truth?</b>" : "Twist: they are all telling the truth, so <b>one of the facts is fake. Which one?</b>";
    if (ph === "prove") {
      if (m === "planted") return "Prove it: <b>whose story shows that fact is fake?</b>";
      var need = c.proof.length, who = m === "liar" ? name(c, q.a) + "&rsquo;s story" : "the other two stories";
      return "Right. Now prove it: <b>tap the " + (need === 1 ? "fact" : need + " facts") + " that break" + (need === 1 ? "s " : " ") + who + "</b>" + (need > 1 && m === "liar" ? " together." : ".");
    }
    return "";
  }

  function caseHTML(n, k) {
    var c = casesOf(n)[k], r = runOf(n), q = r.picks[k], ph = phase(n, k), m = c.mode;
    var showAns = ph === "result";
    var tapSus = (ph === "accuse" && m !== "planted") || (ph === "prove" && m === "planted");
    var tapClue = (ph === "accuse" && m === "planted") || (ph === "prove" && m !== "planted");
    var clues = c.clues.map(function (t, i) {
      var cls = "d5-clue";
      if (ph === "prove" && m !== "planted" && view.sel.indexOf(i) >= 0) cls += " sel";
      if (q && m === "planted" && q.a === i) cls += " picked";
      if (showAns) { if (m === "planted" ? i === c.answer : c.proof.indexOf(i) >= 0) cls += " key"; if (q.p && q.p.indexOf(i) >= 0 && m !== "planted") cls += " mine"; }
      return '<li><button class="' + cls + '" data-d5c="' + i + '"' + (tapClue ? "" : " disabled") + "><span>" + (i + 1) + "</span>" + esc(t) + "</button></li>";
    }).join("");
    var sus = c.suspects.map(function (s, i) {
      var cls = "d5-s";
      if (q && m !== "planted" && q.a === i) cls += " picked";
      if (showAns) { var key = m === "planted" ? c.proof[0] === i : i === c.answer; if (key) cls += " key"; }
      return '<button class="' + cls + '" data-d5s="' + i + '"' + (tapSus ? "" : " disabled") + ' aria-label="' + esc(s.name + ", " + s.role + ": " + s.says) + '"><span class="d5-face">' + window.WL.avatar(s.name) + '</span><span class="d5-who"><b>' + esc(s.name) + "</b><small>" + esc(s.role) + "</small><q>" + esc(s.says) + "</q></span></button>";
    }).join("");
    var vs = VS && VS.n === n && k === 0 && ph === "accuse" ? '<p class="d5-vs-ask"><b>A friend solved ' + VS.score + " of 5 in " + fmt(VS.secs) + ".</b> Can you beat that?</p>" : "";
    var tail;
    if (ph === "result") {
      var head = q.letter === "g" ? "Case closed." : q.letter === "y" ? "You caught them, but that isn&rsquo;t the proof." : "Not this time.";
      var whoLine = m === "planted" ? "The fake fact was: &ldquo;" + esc(c.clues[c.answer]) + "&rdquo;" : m === "honest" ? name(c, c.answer) + " was the only one telling the truth." : name(c, c.answer) + " was lying.";
      tail = '<div class="d5-result ' + q.letter + '"><p><span class="d5-sq">' + SQ[q.letter] + "</span><b>" + head + "</b> " + whoLine + "</p><p>" + esc(c.why) + "</p>" + (c.twist ? '<p class="d5-twist">' + esc(c.twist) + "</p>" : "") +
        '<div class="row"><button class="btn red" data-d5-act="next">' + (k < 4 ? "Next case <span class=\"arr\">&rarr;</span>" : "See your Daily 5") + "</button></div></div>";
    } else {
      var need = c.proof.length;
      tail = '<p class="d5-ask" aria-live="polite">' + askText(c, n, k) + "</p>" + (ph === "prove" && m !== "planted" && need > 1 ? '<div class="row"><button class="btn red" data-d5-act="check"' + (view.sel.length === need ? "" : " disabled") + ">Check " + view.sel.length + " of " + need + "</button></div>" : "");
    }
    return '<p class="d5-meta">Case ' + (k + 1) + " of 5 &middot; " + (LEVEL[c.level] || "") + (m !== "liar" ? " &middot; " + (m === "honest" ? "Who&rsquo;s honest?" : "A fake fact") : "") + "</p>" + vs +
      '<h2 class="d5-h">' + esc(c.title) + '</h2><p class="d5-setup">' + esc(c.setup) + "</p>" +
      (ph !== "result" ? tail : "") +
      '<section class="d5-sus" aria-label="The suspects">' + sus + "</section>" +
      '<section class="d5-facts"><h3>What the police confirmed</h3><ol>' + clues + "</ol></section>" +
      (ph === "result" ? tail : "");
  }

  function crowdText(n) {
    var st = stats[n], r = res(n);
    if (!st) return "";
    if (st.plays < API.MIN) return "You&rsquo;re one of the first " + API.MIN + " detectives to finish Daily 5 #" + n + ".";
    var t = "<b>" + Math.round(100 * st.perfect / st.plays) + "%</b> of " + st.plays.toLocaleString() + " detectives solved all five.";
    if (st.plays > 1) t += " You did better than <b>" + Math.round(100 * st.beaten / (st.plays - 1)) + "%</b> of them.";
    return t;
  }
  function vsResult(n) {
    if (!VS || VS.n !== n) return "";
    var r = res(n), me = score(r), v = me > VS.score ? "You win." : me < VS.score ? "Your friend wins." : r.t < VS.secs ? "Same score, and you were faster. You win." : r.t > VS.secs ? "Same score, but your friend was faster." : "A dead heat.";
    return '<p class="d5-vs">You: <b>' + me + "/5 in " + fmt(r.t) + "</b> &middot; Your friend: <b>" + VS.score + "/5 in " + fmt(VS.secs) + "</b>. " + v + "</p>";
  }
  function nextUnplayed(from) { for (var k = from - 1; k >= Math.max(1, from - 7); k--) if (!isDone(res(k))) return k; return 0; }

  function summaryHTML(n) {
    var r = res(n), list = casesOf(n), t = NO(), more = "";
    if (n !== t && !isDone(res(t))) more = PAGE ? '<a class="btn" href="/#/daily">Play today&rsquo;s Daily 5</a>' : '<a class="btn" href="#/daily">Today&rsquo;s Daily 5 #' + t + "</a>";
    else { var k = nextUnplayed(n); if (k) more = '<a class="btn" href="' + (PAGE ? "/daily/" + k + ".html" : "#/daily/" + k) + '">' + (k === t - 1 ? "Play yesterday&rsquo;s #" : "Play Daily 5 #") + k + "</a>"; }
    var rows = list.map(function (c, k) {
      var q = r.picks[k] || {};
      return '<li><span class="d5-sq">' + SQ[q.letter || "r"] + "</span><div><b>" + esc(c.title) + "</b><p>" + esc(c.why) + "</p></div></li>";
    }).join("");
    return '<p class="d5-meta">Daily 5 &middot; #' + n + (n === t ? " &middot; today" : "") + '</p><h2 class="d5-h">' + score(r) + " of 5</h2>" +
      '<p class="d5-big" aria-label="' + score(r) + ' of 5 cases solved">' + squares(r) + '</p><p class="d5-time">Solved in ' + fmt(r.t) + "</p>" +
      '<p class="d5-crowd" aria-live="polite">' + crowdText(n) + "</p>" + vsResult(n) +
      '<div class="row"><button class="btn red" data-d5-act="share">Challenge a friend</button>' + more + "</div>" +
      (n === t && !PAGE ? pushRow() : "") +
      '<p class="d5-next">' + (n === t ? 'A new Daily 5 in <span data-cd="' + tomorrow() + '">&nbsp;</span> &middot; ' : "") + '<a class="link" href="/dailies.html">Every past Daily 5</a>' + (PAGE ? "" : ' &middot; <a class="link" href="#/">This week&rsquo;s case</a>') + "</p>" +
      '<h3 class="d5-review-h">The five cases</h3><ol class="d5-review">' + rows + "</ol>";
  }

  /* ---------- share: a challenge link ---------- */
  function shareText(n) {
    var r = res(n);
    return "LiarHunt Daily 5 #" + n + "\n" + squares(r) + " " + score(r) + "/5 in " + fmt(r.t) +
      "\nBeat me: https://liarhunt.com/?d=" + n + "&vs=" + score(r) + "-" + Math.round(r.t) + "&utm_source=challenge";
  }
  function share(btn, n) {
    var t = shareText(n);
    track("d5_share", { day: n, score: score(res(n)) });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { navigator.share({ text: t }).catch(function () { /* closed */ }); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { btn.textContent = "Copied. Paste it to a friend"; }, function () { showCopy(btn, t); });
    else showCopy(btn, t);
  }
  function showCopy(btn, t) {
    var row = btn.closest(".row"), box = row && row.parentNode.querySelector(".d5-copy");
    if (!row) return;
    if (!box) { box = document.createElement("textarea"); box.className = "d5-copy"; box.readOnly = true; box.rows = 4; box.setAttribute("aria-label", "Your challenge, ready to copy"); row.parentNode.insertBefore(box, row.nextSibling); }
    box.value = t; box.focus(); box.select();
  }

  /* ---------- the Monday alert (web push; sw.js shows it) ---------- */
  var VAPID = (CFG.push || {}).vapidPublic || "";
  function pushable() { return !!(VAPID && "serviceWorker" in navigator && "PushManager" in window && window.Notification && Notification.permission !== "denied"); }
  function pushRow() {
    if (!pushable() || S.push === "no") return "";
    if (S.push === "on") return '<p class="d5-push">You&rsquo;ll get a nudge when Monday&rsquo;s new case opens. <button class="link" data-d5-act="push-off">Turn off</button></p>';
    return '<div class="d5-push"><span>Get a nudge when Monday&rsquo;s new case opens?</span><button class="btn small" data-d5-act="push-on">Notify me</button><button class="link" data-d5-act="push-no">No thanks</button></div>';
  }
  function key(b64) { var s = (b64 + "===".slice((b64.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/"), raw = atob(s), a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return a; }
  function pushOn() {
    Notification.requestPermission().then(function (p) {
      if (p !== "granted") { S.push = "no"; save(); paint(); return null; }
      return navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) { return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(VAPID) }); });
      }).then(function (sub) {
        return API.post("push/subscribe", { sub: sub.toJSON() }).then(function (ok) { S.push = ok ? "on" : ""; save(); paint(); track("push_on", { ok: !!ok }); });
      });
    }).catch(function () { paint(); });
  }
  function pushOff() {
    S.push = "no"; save(); paint(); track("push_off", {});
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      API.post("push/unsubscribe", { endpoint: sub.endpoint });
      sub.unsubscribe();
    }).catch(function () { /* nothing to undo */ });
  }

  /* ---------- the counter ---------- */
  function sendResult(n) {
    var r = res(n);
    if (!isDone(r) || sent[n]) return;
    sent[n] = 1;
    API.post("daily", { n: n, score: score(r), secs: Math.round(r.t), grid: r.grid }).then(function (st) {
      if (!st || typeof st.plays !== "number") return;
      stats[n] = st;
      var el = document.querySelector(".d5-crowd");
      if (el && view.n === n) el.innerHTML = crowdText(n);
    });
  }

  /* ---------- judging ---------- */
  function same(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function spend(n) { var r = runOf(n); if (view.at) { r.t += Math.min(600, (Date.now() - view.at) / 1000); view.at = Date.now(); } }
  function finishCase(n, k, letter, p) {
    var r = runOf(n), q = r.picks[k];
    spend(n);
    q.letter = letter; if (p) q.p = p;
    view.justJudged = true;
    r.grid = r.grid.slice(0, k) + letter;
    var c = casesOf(n)[k];
    track("d5_case", { day: n, case_no: k + 1, result: letter, mode: c.mode, level: c.level, seconds: Math.round(r.t) });
    if (isDone(r)) { r.on = today(); track("d5_done", { day: n, score: score(r), seconds: Math.round(r.t), grid: r.grid, past: n !== NO(), challenged: !!(VS && VS.n === n) }); }
    save();
  }
  function accuse(n, k, i) {
    var c = casesOf(n)[k], r = runOf(n);
    if (phase(n, k) !== "accuse") return;
    if (!r.grid.length && !r.picks[0]) track("d5_start", { day: n, past: n !== NO(), challenged: !!(VS && VS.n === n) });
    r.picks[k] = { a: i };
    if (i !== c.answer) finishCase(n, k, "r");
    else save();
    view.sel = [];
    paint();
  }
  function prove(n, k, p) {
    var c = casesOf(n)[k];
    p = p.slice().sort(function (a, b) { return a - b; });
    var ok = [c.proof].concat(c.alt || []).some(function (s) { return same(s.slice().sort(function (a, b) { return a - b; }), p); });
    finishCase(n, k, ok ? "g" : "y", p);
    view.sel = [];
    paint();
  }

  /* ---------- the screen ---------- */
  var host = null;   // where the Daily draws: #app on the home page, #daily-page on /daily/<n>.html
  function routeN() { var m = location.hash.match(/^#\/daily(?:\/(\d+))?/); return m ? (m[1] ? Math.min(+m[1], NO()) : NO()) : 0; }
  function shell(inner) {
    if (PAGE) return '<div class="d5">' + inner + "</div>";
    var r = res(view.n), dots = [0, 1, 2, 3, 4].map(function (k) { var x = r && r.grid.charAt(k); return '<i class="' + (x || (k === view.k ? "now" : "")) + '"></i>'; }).join("");
    return '<header class="bar"><div class="wrap bar-in"><a class="d5-back" href="#/" aria-label="Back to the cases">&larr; Cases</a><span class="d5-title">Daily 5 #' + view.n + '</span><span class="d5-dots" aria-hidden="true">' + dots + "</span></div></header>" +
      '<main id="main" class="view d5"><div class="wrap d5-wrap">' + inner + "</div></main>";
  }
  function paint() {
    if (!host) return;
    var n = view.n, r = runOf(n);
    if (isDone(r) && view.k < 5 && !(r.picks[view.k] && r.picks[view.k].letter && view.k === 4)) view.k = 5;
    var inner = view.k >= 5 ? summaryHTML(n) : caseHTML(n, view.k);
    host.innerHTML = shell(inner);
    if (view.k >= 5) sendResult(n);
    // A verdict lands under the facts: bring it into view on a phone.
    var verdict = host.querySelector(".d5-result");
    if (verdict && view.k < 5 && view.justJudged) { view.justJudged = false; verdict.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }
  }
  function open(n, el) {
    host = el;
    host.innerHTML = shell('<p class="d5-loading">Opening the case files&hellip;</p>');
    engine().then(function () {
      view = { n: n, k: 0, at: 0, sel: [] };
      var r = runOf(n);
      view.k = isDone(r) ? 5 : Math.min(r.grid.length + (r.picks[r.grid.length] && r.picks[r.grid.length].letter ? 1 : 0), 4);
      view.at = Date.now();
      if (!PAGE) document.title = "Daily 5 #" + n + " | LiarHunt";
      paint();
    }, function () {
      host.innerHTML = shell('<p class="d5-loading">The case files didn&rsquo;t load. Check your connection and <a class="link" href="">try again</a>.</p>');
    });
  }
  // Called by js/caseweek.js's router for #/daily and #/daily/<n>.
  function render(app) { var n = routeN(); if (n) open(n, app); }

  document.addEventListener("click", function (e) {
    if (!host || !host.contains(e.target)) return;
    var b = e.target.closest && e.target.closest("[data-d5s],[data-d5c],[data-d5-act]");
    if (!b || b.disabled) return;
    var n = view.n, k = view.k, c = k < 5 ? casesOf(n)[k] : null, ph = c ? phase(n, k) : "";
    if (b.hasAttribute("data-d5s")) {
      var i = +b.getAttribute("data-d5s");
      if (ph === "accuse" && c.mode !== "planted") accuse(n, k, i);
      else if (ph === "prove" && c.mode === "planted") prove(n, k, [i]);
    } else if (b.hasAttribute("data-d5c")) {
      var j = +b.getAttribute("data-d5c");
      if (ph === "accuse" && c.mode === "planted") accuse(n, k, j);
      else if (ph === "prove" && c.mode !== "planted") {
        var at = view.sel.indexOf(j);
        if (at >= 0) view.sel.splice(at, 1); else view.sel.push(j);
        if (c.proof.length === 1) prove(n, k, view.sel);
        else { if (view.sel.length > c.proof.length) view.sel.shift(); paint(); }
      }
    } else {
      var act = b.getAttribute("data-d5-act");
      if (act === "check" && view.sel.length === c.proof.length) prove(n, k, view.sel);
      else if (act === "next") { view.k = k + 1; view.at = Date.now(); paint(); if (PAGE) host.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0); }
      else if (act === "share") share(b, n);
      else if (act === "push-on") pushOn();
      else if (act === "push-off") pushOff();
      else if (act === "push-no") { S.push = "no"; save(); paint(); track("push_no", {}); }
    }
  });
  // The clock only counts time on the page.
  document.addEventListener("visibilitychange", function () {
    if (!host || view.k >= 5 || !view.n) return;
    if (document.hidden) { spend(view.n); save(); view.at = 0; } else view.at = Date.now();
  });

  window.LH_DAILY = { card: card, render: render, match: function (h) { return /^#\/daily/.test(h || location.hash); }, engine: engine, number: NO };

  if (PAGE) { open(+PAGE.getAttribute("data-n"), PAGE); return; }
  // A challenge link opens the friend's Daily straight away.
  if (VS && !location.hash) location.replace("#/daily" + (VS.n < NO() ? "/" + VS.n : ""));
  // Warm up the engine once the page is idle, so "Start case 1" opens instantly.
  (window.requestIdleCallback || function (f) { setTimeout(f, 2500); })(function () { engine().catch(function () { /* retried on open */ }); });
})();
