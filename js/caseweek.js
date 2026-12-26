/*
  LIARHUNT, Case Week: one crime a week in six chapters, played in order: solving one opens the next (D-019).
  Plays window.LH_STORY (js/story-*.js). Every chapter: search, question and present, deduce, hunch.
  The finale is a report checked three answers at a time. Progress lives in localStorage (CW_KEY);
  the classic game's save ("whoslying:v1") is never touched.
  Test another day with ?dev=1&date=YYYY-MM-DD. It only works on this computer (localhost, 127.0.0.1, *.localhost,
  *.test or a file), never on liarhunt.com. Chapters no longer wait for their date (D-019, 2026-12-20); the dates still
  mark the story's week (case pages, the next story's date) and the streak counts days with any solve.
*/
(function () {
  "use strict";
  // Prototype test mode (?pic=1, ?chain=1 or /c/p* challenge): prototype owns the screen.
  if (/[?&](pic=1|chain=1|p=\d+)/.test(location.search) || location.hash === "#/pic" || location.hash === "#/chain") return;

  // The library (R-1): ?case=<id> plays a past story from js/library.js. Its file loads first, then the page boots
  // with that story; window.LH_STORY goes back to this week's story. A bad id or a failed load plays this week.
  var CUR = window.LH_STORY;
  var wantCase = new URLSearchParams(location.search).get("case");
  var shelfEntry = wantCase && wantCase !== CUR.id ? (window.LH_LIBRARY || []).filter(function (e) { return e.id === wantCase; })[0] : null;
  if (!shelfEntry) return boot(CUR);
  var tag = document.createElement("script");
  tag.src = shelfEntry.file;
  tag.onload = function () { var past = window.LH_STORY; window.LH_STORY = CUR; boot(past && past.id === wantCase ? past : CUR); };
  tag.onerror = function () { boot(CUR); };
  document.head.appendChild(tag);

  function boot(ST) {
  var LIB = ST !== CUR;   // playing a past story: progress goes to S.past[id], no streak, no reminders
  var ART = ST.art;
  var CW_KEY = "liarhunt:caseweek:v1";
  var app = document.getElementById("app");
  // The page title and the About + FAQ block come from index.html, written for search and AI answer engines that don't run JavaScript.
  // The home view keeps that title and shows the block above the footer (it stays hidden until it is moved there, see caseweek.css).
  var HOME_TITLE = document.title, aboutEl = document.getElementById("about"), ABOUT = aboutEl ? aboutEl.outerHTML : "";
  // The page's steady <h1> and its one-line pitch (index.html #lead). They head the cover every week; the story title is an <h2>.
  var leadEl = document.getElementById("lead");
  var LEAD_H1 = leadEl && leadEl.querySelector("h1") ? leadEl.querySelector("h1").textContent : "LiarHunt: Free Online Detective Game";
  var LEAD_P = leadEl && leadEl.querySelector("p") ? leadEl.querySelector("p").textContent : "";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- icons (Phosphor, regular) ---------- */
  var P = {
    lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z",
    back: "M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z",
    share: "M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z",
    lens: "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
    bell: "M168,224a8,8,0,0,1-8,8H96a8,8,0,1,1,0-16h64A8,8,0,0,1,168,224Zm53.85-32A15.8,15.8,0,0,1,208,200H48a16,16,0,0,1-13.8-24.06C39.75,166.38,48,139.34,48,104a80,80,0,1,1,160,0c0,35.33,8.26,62.38,13.81,71.94A15.89,15.89,0,0,1,221.84,192ZM208,184c-7.73-13.27-16-43.95-16-80a64,64,0,1,0-128,0c0,36.06-8.28,66.74-16,80Z",
    folder: "M216,72H130.67L102.93,51.2a16.12,16.12,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V200a16,16,0,0,0,16,16H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72Zm0,128H40V64H93.33L123.2,86.4A8,8,0,0,0,128,88h88Z",
    x: "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z",
    check: "M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"
  };
  function icon(n, cls) { return '<svg class="' + (cls || "ico") + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + P[n] + '"/></svg>'; }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function img(name, size) { return ART + name + (size === "sm" ? "-sm" : "") + ".webp"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ":" + pad(sec % 60); }
  // Test sessions (?dev=1&date=) never reach GA4, so fake dates can't pollute the numbers (R-6).
  function track(ev, p) { try { if (DEV) { if (window.console) console.debug("[track]", ev, p || {}); return; } if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* ignore */ } }
  function toast(t) { $$(".toast").forEach(function (o) { o.remove(); }); var el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2700); }
  function shake(el) { if (!el || reduce) return; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  function seeded(arr, seed) { var a = arr.slice(), s = seed; for (var i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- the date (the player's own clock) ---------- */
  var qs = new URLSearchParams(location.search);
  var CW_VS = (function () {
    var m = /^(\d{1,5})-(\d{1,2})$/.exec(qs.get("vs") || ""), ch = +qs.get("cwch") || 0;
    return m && ch ? { ch: ch, secs: +m[1], misses: +m[2] } : null;
  })();
  var LOCAL = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|test)$/.test(location.hostname);
  var DEV = LOCAL && qs.get("dev") === "1" && /^\d{4}-\d{2}-\d{2}$/.test(qs.get("date") || "") ? qs.get("date") : null;
  function today() { return DEV || iso(new Date()); }
  var HOME_URL = DEV ? "?dev=1&amp;date=" + DEV : "./";   // "this week's case", keeping a test date on this computer
  function nowFor(dateISO) { var d = new Date(); if (DEV) { var p = DEV.split("-"); d.setFullYear(+p[0], +p[1] - 1, +p[2]); } return d; }
  function untilDate(dateISO) {
    var p = dateISO.split("-"), t = new Date(+p[0], +p[1] - 1, +p[2], 0, 0, 0), n = nowFor();
    var s = Math.max(0, Math.floor((t - n) / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (d ? d + "d " : "") + pad(h) + ":" + pad(m) + ":" + pad(x);
  }
  function dayLabel(dateISO) { var p = dateISO.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); }

  /* ---------- state ---------- */
  var CH = ST.chapters;
  // S.ch and S.hunches always hold the current story. Older stories move to S.past[id] (R-3), never wiped.
  // S.cal: every chapter date this player's stories had; S.days: the dates they solved that day's chapter on the day.
  // S.rec[id]: a summary per story for "Your record", written while that story is current.
  // In the library (LIB) S.ch and S.hunches point at S.past[ST.id] for the page's lifetime; HOME keeps this week's
  // story, and save() writes it back in its place, so the saved shape never changes.
  function fresh() { return { v: 1, story: CUR.id, ch: {}, hunches: {}, best: 0, seen: {}, past: {}, cal: [], days: [], rec: {} }; }
  var NEW_PLAYER = false, HOME = null;
  var S = (function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(CW_KEY)); } catch (e) { /* private mode */ }
    if (!s || s.v !== 1) { s = fresh(); NEW_PLAYER = true; }
    s.ch = s.ch || {}; s.hunches = s.hunches || {}; s.past = s.past || {}; s.cal = s.cal || []; s.days = s.days || []; s.rec = s.rec || {};
    if (s.story !== CUR.id) {
      if (s.story && (Object.keys(s.ch).length || Object.keys(s.hunches).length)) s.past[s.story] = { ch: s.ch, hunches: s.hunches };
      var back = s.past[CUR.id]; delete s.past[CUR.id];
      s.story = CUR.id; s.ch = back ? back.ch : {}; s.hunches = back ? back.hunches : {};
    }
    // Only this week's story feeds the streak calendar.
    CUR.chapters.forEach(function (c) {
      if (s.cal.indexOf(c.date) < 0) s.cal.push(c.date);
      var p = s.ch[c.n]; if (p && p.done && p.solvedOn === c.date && s.days.indexOf(c.date) < 0) s.days.push(c.date);
    });
    s.cal.sort();
    if (LIB) {
      var shelf = s.past[ST.id] || (s.past[ST.id] = { ch: {}, hunches: {} });
      shelf.ch = shelf.ch || {}; shelf.hunches = shelf.hunches || {};
      HOME = { ch: s.ch, hunches: s.hunches };
      s.ch = shelf.ch; s.hunches = shelf.hunches;
    }
    return s;
  })();
  function save() {
    var out = LIB ? Object.assign({}, S, { ch: HOME.ch, hunches: HOME.hunches }) : S;
    try { localStorage.setItem(CW_KEY, JSON.stringify(out)); } catch (e) { /* storage blocked: play continues in memory */ }
  }
  function C(n) { return S.ch[n] || (S.ch[n] = { step: 0, found: [], asked: [], tried: [], misses: 0, hints: 0, started: 0, done: false, blanks: {}, tl: [], locked: [], picks: {} }); }

  function chap(n) { return CH[n - 1]; }
  // D-019: a chapter opens when the one before it is solved (chapter 1 is always open), not on its date.
  function released(c) { return c.n === 1 || !!(S.ch[c.n - 1] && S.ch[c.n - 1].done); }
  function current() { var cur = null; CH.forEach(function (c) { if (released(c)) cur = c; }); return cur; }
  function nextUnreleased() { for (var i = 0; i < CH.length; i++) if (!released(CH[i])) return CH[i]; return null; }
  function findingOf(c) { var f = null; c.steps.forEach(function (s) { if (s.finding) f = s.finding; }); return f; }
  function lieOf(c) { var l = null; c.steps.forEach(function (s) { if (s.lie) l = s.lie; }); return l; }

  // Monday of the calendar week a date falls in.
  function weekOf(dateISO) { var p = dateISO.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
  // Chapters solved on their own day, in a row, across stories (R-2). Days with no chapter (Sundays, a gap
  // before the next story) aren't on the calendar, so they never break it. One missed chapter a week is free.
  // D-019: days in a row on which the player solved something: a chapter of this week's case (S.days) or a whole
  // Daily 5 (js/daily5.js saves its finish day as r.on). Today can't break it while it's still going; one missed day
  // a week is free.
  function solvedDays() {
    var set = {};
    S.days.forEach(function (d) { set[d] = 1; });
    try { var d5 = JSON.parse(localStorage.getItem("liarhunt:daily5:v1") || "null"); if (d5 && d5.r) Object.keys(d5.r).forEach(function (k) { var r = d5.r[k]; if (r && r.on && r.grid && r.grid.length >= 5) set[r.on] = 1; }); } catch (e) { /* no Daily 5 yet */ }
    return set;
  }
  function streak() {
    var set = solvedDays(), t = today(), p = t.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]), cur = 0, used = {};
    for (var i = 0; i < 400; i++) {
      var x = iso(d);
      if (set[x]) cur++;
      else if (x !== t) { if (used[weekOf(x)]) break; used[weekOf(x)] = 1; }
      d.setDate(d.getDate() - 1);
    }
    if (cur > (S.best || 0)) { S.best = cur; save(); }
    return cur;
  }

  /* evidence available inside chapter n: the starting file, what you found, and every earlier finding (briefed if not earned) */
  function evidenceFor(n) {
    var c = chap(n), p = C(n), list = [];
    (c.start || []).forEach(function (id) { list.push(id); });
    p.found.forEach(function (id) { if (list.indexOf(id) < 0) list.push(id); });
    for (var k = 1; k < n; k++) { var f = findingOf(chap(k)); if (f) list.push(f); }
    return list;
  }
  function ev(id) {
    if (ST.evidence[id]) return ST.evidence[id];
    if (ST.findings[id]) { var k = +id.slice(1); var earned = S.ch[k] && S.ch[k].done; return { kind: "Finding", title: "Chapter " + k + " finding", source: earned ? "Your notebook" : "Case so far", time: "", text: ST.findings[id], finding: true }; }
    return { title: id, text: "" };
  }

  /* ---------- top bar ---------- */
  function bar(inner) {
    var s = streak();
    var tally = ""; for (var i = 0; i < Math.min(s, 9); i++) tally += "<i" + ((i + 1) % 5 === 0 ? ' class="x"' : "") + "></i>";
    return '<header class="bar"><div class="wrap bar-in">' + inner + nav() +
      '<div class="streak" title="Days in a row you solved a chapter or the Daily 5. One missed day a week doesn\'t break it.">' + (s ? '<span class="tally" aria-hidden="true">' + tally + "</span>" + s + " <small>day streak</small>" : "<small>No streak yet</small>") + "</div>" +
      "</div></header>";
  }
  // Where the cover's torch rests: ST.cover.focus = { wide: [x%, y%], tall: [x%, y%] } (the tall pair is for phones).
  function torchAt() {
    var f = ST.cover && ST.cover.focus, v = [];
    if (f && f.wide) v.push("--fx:" + f.wide[0] + "%;--fy:" + f.wide[1] + "%");
    if (f && f.tall) v.push("--fxt:" + f.tall[0] + "%;--fyt:" + f.tall[1] + "%");
    return v.length ? ' style="' + v.join(";") + '"' : "";
  }
  // Plain links to the site's static pages, so people and crawlers can find them from the top of the home page.
  function nav() { return '<nav class="bar-nav" aria-label="Site"><a href="cases.html">Cases</a><a href="how-to-play.html">How to play</a><a href="guides.html">Guides</a></nav>'; }
  function logoBtn() { return '<a class="logo" href="#/" aria-label="LiarHunt home"><img src="' + img("logo", "sm") + '" alt="LiarHunt" width="600" height="312"></a>'; }

  /* =====================================================================================
     TODAY
     ===================================================================================== */
  function renderToday() {
    var cur = current(), first = CH[0], last = CH[CH.length - 1];
    var lastDone = S.ch[last.n] && S.ch[last.n].done;
    var card;
    if (LIB) card = libCard();
    else if (!cur) {
      card = '<div class="meta"><span>' + esc(first.day) + "</span><span>Chapter 1 of " + CH.length + "</span></div>" +
        "<h2>" + esc(first.title) + '</h2><p class="prev">' + esc(first.teaser) + "</p>" +
        '<div class="row"><span>Unseals in</span><span class="countdown" data-cd="' + first.date + '">' + untilDate(first.date) + "</span></div>" +
        '<div class="row"><button class="btn" data-act="remind">' + icon("bell") + "Remind me</button></div>";
    } else if (lastDone || (cur.n === last.n && S.ch[last.n] && S.ch[last.n].done)) {
      card = '<div class="meta"><span>Case closed</span><span>' + CH.length + " of " + CH.length + "</span></div>" +
        "<h2>Case closed</h2><p class=\"prev\">" + esc(last.steps[0].epilogue || "") + "</p>" +
        (ST.next.date > today() ? '<div class="row"><span>Next case in</span><span class="countdown" data-cd="' + ST.next.date + '">' + untilDate(ST.next.date) + "</span></div>"
          : '<div class="row"><span>The next case is on its way. Check back soon.</span></div>') +
        '<div class="row"><a class="btn" href="#/ch/' + last.n + '">Read the final report</a>' + (ST.next.date > today() ? '<button class="btn ghost" style="color:var(--ink);border-color:var(--ink)" data-act="remind">' + icon("bell") + "Remind me</button>" : "") + "</div>";
    } else {
      var p = S.ch[cur.n], nxt = nextUnreleased();
      if (p && p.done) {
        var lie = lieOf(cur), who = lie ? ST.people[lie.who].name : "";
        card = '<div class="meta"><span>' + esc(cur.day) + "</span><span>Chapter " + cur.n + " of " + CH.length + " solved in " + fmt(p.t) + "</span></div>" +
          "<h2>" + (who ? "You caught " + esc(who.split(" ")[0]) : esc(cur.title)) + "</h2>" +
          '<div class="stamps-mini" aria-label="' + p.stamps.filter(Boolean).length + ' of 3 stamps">' + p.stamps.map(function (on) { return "<i" + (on ? ' class="on"' : "") + "></i>"; }).join("") + "</div>" +
          (nxt ? '<p class="prev"><b>Next, ' + esc(nxt.day) + ":</b> " + esc(nxt.teaser) + '</p><div class="row"><span>Chapter ' + nxt.n + ' unseals in</span><span class="countdown" data-cd="' + nxt.date + '">' + untilDate(nxt.date) + "</span></div>" : "") +
          '<div class="row"><button class="btn red" data-act="share" data-n="' + cur.n + '">' + icon("share") + 'Share</button><button class="btn" data-act="remind">' + icon("bell") + "Remind me</button></div>";
      } else {
        var started = p && p.started;
        var missed = CH.filter(function (c) { return released(c) && c.n < cur.n && !(S.ch[c.n] && S.ch[c.n].done); });
        // UX-3: a player who has solved nothing in this story starts at chapter 1; today's chapter is the second choice.
        var newbie = missed.length && !CH.some(function (c) { return S.ch[c.n] && (S.ch[c.n].done || S.ch[c.n].started); });
        var lead = newbie ? CH[0] : cur, lp = S.ch[lead.n];
        var prevF = !newbie && cur.n > 1 ? ST.findings[findingOf(chap(cur.n - 1))] : "";
        card = '<div class="meta"><span class="open-dot">' + (newbie ? "Start here" : "Open now") + "</span><span>" + esc(lead.day) + "</span><span>Chapter " + lead.n + " of " + CH.length + "</span></div>" +
          "<h2>" + esc(lead.title) + "</h2>" +
          (prevF ? '<p class="prev"><b>Previously.</b> ' + esc(prevF) + "</p>" : '<p class="prev">' + esc(lead.intro) + "</p>") +
          '<div class="row"><a class="btn red" href="#/ch/' + lead.n + '">' + (lp && lp.started ? "Continue chapter " : "Open chapter ") + lead.n + ' <span class="arr">&rarr;</span></a><span class="hint">' + esc(blurb(lead)) + "</span></div>";
        if (newbie) card += '<p class="aside">The story began on ' + esc(CH[0].day) + ". Or jump straight to <a class=\"link\" href=\"#/ch/" + cur.n + '">today&rsquo;s chapter ' + cur.n + "</a> with a briefing.</p>";
        else if (missed.length) card += '<p class="aside">Missed a day? Catch up on <a class="link" href="#/ch/' + missed[0].n + '">chapter ' + missed[0].n + "</a> whenever you like.</p>";
      }
    }

    var html = bar(logoBtn()) +
      '<main id="main" class="view">' +
      '<section class="hero" aria-labelledby="story-title" data-torch' + torchAt() + '><picture><source media="(max-width: 700px)" srcset="' + img(ST.cover.tall, "sm") + " 720w, " + img(ST.cover.tall) + ' 1080w" sizes="100vw"><img src="' + img(ST.cover.wide) + '" srcset="' + img(ST.cover.wide, "sm") + " 1280w, " + img(ST.cover.wide) + ' 2400w" sizes="100vw" alt="' + esc(ST.cover.alt) + '" fetchpriority="high"></picture><span class="torch" aria-hidden="true"></span>' +
      '<div class="wrap hero-in"><div class="hero-top"><h1 class="kicker">' + esc(LEAD_H1) + '</h1><span class="file-tag"><b>' + esc(ST.file) + "</b>" + esc(ST.place) + '</span></div><h2 id="story-title" class="story-title">' + (ST.titleLines || [ST.title]).map(function (l) { return "<span><i>" + esc(l) + "</i></span>"; }).join(" ") + '</h2>' +
      '<p class="hook"><span class="hook-story">' + esc(ST.hook) + "</span> <b>" + (LIB ? "A past case. Play it at your own pace; it doesn&rsquo;t touch your streak." : esc(LEAD_P || "One chapter a day. Find the liar, prove it, close the case.")) + "</b></p>" +
      '<div class="today-card">' + card + "</div></div></section>" + (LIB ? "" : pickSection()) + tape() +
      '<div class="wrap">' + weekStrip() + (LIB ? "" : shelf()) + record() + lineup() + notebook() + howTo() + ABOUT + "</div>" +
      '<footer class="foot"><div class="wrap foot-in"><p class="sign">Trust no one.<br><span>Check back at midnight.</span></p>' +
      '<div class="foot-meta"><img src="' + img("logo", "sm") + '" alt="" width="600" height="312" loading="lazy"><span>A new case every week, Monday to Saturday.</span><span>' + (LIB ? '<a href="' + HOME_URL + '">This week&rsquo;s case</a> &middot; ' : "") + '<a href="cases.html">All cases</a> &middot; <a href="how-to-play.html">How to play</a> &middot; <a href="guides.html">Guides</a> &middot; <a href="about.html">About</a> &middot; <a href="privacy.html">Privacy</a></span></div></div></footer>' +
      "</main>";
    app.innerHTML = html;
    document.title = LIB ? "LiarHunt: " + ST.title + ", a past case" : HOME_TITLE;
    pickReveal();
    autoScroll();
  }

  /* ---------- "Pick your case" (D-019): this week's case, then the Daily 5 under it, below the cover ----------
     A first-time visitor sees the cover for a moment, then the page glides down to these two cards (autoScroll);
     any scroll, tap or key first stops the glide. Returning players aren't moved. The cards slide in when seen. */
  function pickSection() {
    var cur = current(), last = CH[CH.length - 1], line, btn;
    if (!cur) {
      line = 'Chapter 1 unseals in <span class="countdown" data-cd="' + CH[0].date + '">' + untilDate(CH[0].date) + "</span>";
      btn = '<button class="btn" data-act="remind">' + icon("bell") + "Remind me</button>";
    } else if (S.ch[last.n] && S.ch[last.n].done) {
      line = "Case closed." + (ST.next.date > today() ? ' The next case opens in <span class="countdown" data-cd="' + ST.next.date + '">' + untilDate(ST.next.date) + "</span>." : "");
      btn = '<a class="btn" href="#/ch/' + last.n + '">Read the final report</a>';
    } else {
      var any = CH.some(function (c) { var q = S.ch[c.n]; return q && (q.done || q.started); });
      var lead = !any ? CH[0] : CH.filter(function (c) { return released(c) && !(S.ch[c.n] && S.ch[c.n].done); })[0] || cur, lp = S.ch[lead.n];
      if (S.ch[cur.n] && S.ch[cur.n].done && lead === cur) {
        var nxt = nextUnreleased();
        line = "You solved today&rsquo;s chapter." + (nxt ? ' Chapter ' + nxt.n + ' unseals in <span class="countdown" data-cd="' + nxt.date + '">' + untilDate(nxt.date) + "</span>." : "");
        btn = '<a class="btn" href="#/ch/' + cur.n + '">See chapter ' + cur.n + "</a>";
      } else {
        line = esc(lead.day) + ", chapter " + lead.n + " of " + CH.length + ": <b>" + esc(lead.title) + "</b>";
        btn = '<a class="btn red" href="#/ch/' + lead.n + '">' + (lp && lp.started ? "Continue" : "Open") + " chapter " + lead.n + ' <span class="arr">&rarr;</span></a>';
      }
    }
    var week = '<article class="pick-card pick-week"><p class="pick-tag">This week&rsquo;s case &middot; ' + esc(ST.file) + "</p><h3>" + esc(ST.title) + "</h3><p>" + esc(ST.hook) + '</p><p class="pick-line">' + line + '</p><div class="row">' + btn + "</div></article>";
    return '<section class="pick" id="pick" aria-labelledby="pick-h"><div class="wrap"><h2 id="pick-h" class="pick-h">Pick your case</h2><div class="pick-cards">' + week + (window.LH_DAILY ? window.LH_DAILY.card() : "") + "</div></div></section>";
  }
  var autoDone = false;
  function pickReveal() {
    var el = $("#pick");
    if (!el) return;
    if (!window.IntersectionObserver || reduce) { el.classList.add("in"); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { el.classList.add("in"); io.disconnect(); } }); }, { threshold: 0.15 });
    io.observe(el);
  }
  var SEEN_KEY = "liarhunt:welcomed";
  function firstVisit() {
    var seen = false;
    try { seen = !!localStorage.getItem(SEEN_KEY) || !!localStorage.getItem("liarhunt:daily5:v1"); localStorage.setItem(SEEN_KEY, today()); } catch (e) { /* storage blocked: treat as new */ }
    return !seen && !Object.keys(S.ch).length && !S.days.length;
  }
  function autoScroll() {
    if (autoDone || LIB) return;
    autoDone = true;
    if (location.hash && location.hash !== "#/" && location.hash !== "#") return;
    if (!firstVisit()) return;
    var stopped = false, kinds = ["wheel", "touchstart", "keydown", "pointerdown"];
    function stop() { stopped = true; kinds.forEach(function (k) { removeEventListener(k, stop, true); }); }
    kinds.forEach(function (k) { addEventListener(k, stop, { capture: true, passive: true }); });
    setTimeout(function () {
      var el = $("#pick"), was = stopped;
      stop();
      if (was || !el || window.scrollY > 80 || (location.hash && location.hash !== "#/" && location.hash !== "#")) return;
      el.classList.add("in");
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      track("auto_scroll", {});
    }, 1200);
  }

  /* ---------- the library (R-1, UX-1) ---------- */
  // A past story's card: start at chapter 1, or carry on from the first chapter not solved yet.
  function libCard() {
    var todo = CH.filter(function (c) { return released(c) && !(S.ch[c.n] && S.ch[c.n].done); });
    var solved = CH.filter(function (c) { return S.ch[c.n] && S.ch[c.n].done; }).length;
    var back = '<p class="aside">Past cases don&rsquo;t count toward your streak. <a class="link" href="' + HOME_URL + '">Back to this week&rsquo;s case</a></p>';
    if (!todo.length) {
      return '<div class="meta"><span>Past case</span><span>' + solved + " of " + CH.length + " solved</span></div><h2>Case closed</h2><p class=\"prev\">" + esc(CH[CH.length - 1].steps[0].epilogue || "") + "</p>" +
        '<div class="row"><a class="btn red" href="' + HOME_URL + '">This week&rsquo;s case <span class="arr">&rarr;</span></a><a class="btn" href="#/ch/' + CH.length + '">Read the final report</a></div>';
    }
    var lead = todo[0], lp = S.ch[lead.n], fresh1 = !solved && !(lp && lp.started);
    return '<div class="meta"><span class="open-dot">' + (fresh1 ? "Start here" : "Carry on") + "</span><span>Past case</span><span>Chapter " + lead.n + " of " + CH.length + "</span></div>" +
      "<h2>" + esc(lead.title) + '</h2><p class="prev">' + esc(lead.intro) + "</p>" +
      '<div class="row"><a class="btn red" href="#/ch/' + lead.n + '">' + (lp && lp.started ? "Continue chapter " : "Open chapter ") + lead.n + ' <span class="arr">&rarr;</span></a><span class="hint">' + esc(blurb(lead)) + "</span></div>" + back;
  }
  // "Past cases" on this week's home page: every story in js/library.js except the one running now.
  function shelf() {
    var list = (window.LH_LIBRARY || []).filter(function (e) { return e.id !== CUR.id; });
    if (!list.length) return "";
    var cards = list.map(function (e) {
      var mine = (S.past[e.id] && S.past[e.id].ch) || {}, done = Object.keys(mine).filter(function (k) { return mine[k].done; }).length;
      var started = Object.keys(mine).some(function (k) { return mine[k].started; });
      var state = done >= e.chapters ? "Case closed" : done ? done + " of " + e.chapters + " solved" : started ? "In progress" : e.chapters + " chapters";
      // The card plays the story; the small link under it opens the story's static page (cast and chapters), so search
      // engines reach every /cases/<id>.html page straight from the home page (SEO audit 2026-12-17).
      return '<div class="past-card"><a class="past" href="?' + (DEV ? "dev=1&amp;date=" + DEV + "&amp;" : "") + "case=" + encodeURIComponent(e.id) + '#/"><img src="' + esc(e.art + e.thumb) + '-sm.webp" alt="" loading="lazy"><span class="past-in"><span class="mono">' + esc(e.tag + " · " + e.ran) + "</span><b>" + esc(e.title) + "</b><span>" + esc(e.hook) + '</span><span class="past-state">' + esc(state) + (done >= e.chapters ? "" : " &rarr;") + "</span></span></a>" +
        '<a class="past-file" href="cases/' + encodeURIComponent(e.id) + '.html">' + esc(e.title) + ": case file &amp; cast</a></div>";
    }).join("");
    return '<section class="sec" aria-labelledby="lib"><div class="sec-h"><h2 id="lib">Past cases</h2><p>Every earlier story, open from chapter 1. Play at your own pace; they don&rsquo;t touch your streak.</p></div><div class="shelf">' + cards + "</div></section>";
  }

  // Evidence tape under the cover: the case's vital signs, scrolling. Decorative; the same facts are on the page.
  function tape() {
    var bits = [ST.file, ST.title, Object.keys(ST.people).length + " suspects", CH.length + " chapters", "One lie a day", "Do not cross"];
    var run = bits.map(function (b) { return "<span>" + esc(b) + "</span>"; }).join("<i></i>");
    return '<div class="tape" aria-hidden="true"><div class="tape-run">' + run + "<i></i>" + run + "<i></i></div></div>";
  }

  // What a chapter asks of you, written from its own steps (UX-3: the finale isn't "search, question").
  function blurb(c) {
    var first = c.steps[0];
    if (first.type === "report") return "The final report: " + first.parts.length + " questions on the whole case.";
    var verb = { search: "Search", records: "Read the records", timeline: "Rebuild the hour" }[first.type] || "Look closely";
    return "About " + Math.round((ST.par || 360) / 60) + " minutes. " + verb + ", question, catch the lie.";
  }
  // A released chapter's tile shows its own scene; sealed ones stay blank so nothing leaks early.
  function thumbOf(c) {
    var s = c.steps[0]; if (s.img) return s.img;
    var ids = (s.gives ? [s.gives] : []).concat(c.start || []);
    for (var k = 0; k < ids.length; k++) { var e = ST.evidence[ids[k]]; if (e && e.img) return e.img; }
    return "";
  }

  function weekStrip() {
    var days = [];
    CH.forEach(function (c, i) {
      days.push(c);
    });
    var cur = current();
    var tiles = days.map(function (c) {
      if (c.off) return '<div class="day off" aria-label="Sunday, no chapter"><span class="d">Sunday</span><span class="n">&ndash;</span><span class="s">No chapter. Rest.</span></div>';
      var p = S.ch[c.n], rel = released(c), done = p && p.done;
      var cls = done ? "done" : rel ? "open" : "sealed", th = rel ? thumbOf(c) : "";
      var inner = (th ? '<img class="art" src="' + img(th, "sm") + '" alt="" loading="lazy">' : "") + '<span class="d">' + esc(c.day) + '</span><span class="n">' + c.n + '</span><span class="t">' + (rel ? esc(c.title) : icon("lock", "lock") + " Locked") + "</span>" +
        '<span class="s">' + (done ? "Solved in " + fmt(p.t) + " &middot; " + p.stamps.filter(Boolean).length + "/3" : rel ? (p && p.started ? "In progress" : LIB ? "Open" : cur && cur.n === c.n ? "Open now" : "Catch up") : "Solve chapter " + (c.n - 1) + " first") + "</span>";
      if (cls === "open" && !LIB && !(cur && cur.n === c.n)) cls = "open catch";
      return rel ? '<a class="day ' + cls + '" href="#/ch/' + c.n + '">' + inner + "</a>" : '<div class="day sealed">' + inner + "</div>";
    }).join("");
    return '<section class="sec" aria-labelledby="wk"><div class="sec-h"><h2 id="wk">' + (LIB ? "The chapters" : "This week") + "</h2><p>One crime, " + CH.length + " chapters. Play them in order: solving one opens the next." + "</p></div>" +
      '<div class="week">' + tiles + "</div></section>";
  }

  function liedSet() { var set = {}; CH.forEach(function (c) { var p = S.ch[c.n], l = lieOf(c); if (p && p.done && l) set[l.who] = (set[l.who] || 0) + 1; if (p && p.done && c.steps[0].mastermind) set[c.steps[0].mastermind] = (set[c.steps[0].mastermind] || 0) + 1; }); return set; }
  function lineup() {
    var lied = liedSet();
    var cards = Object.keys(ST.people).map(function (k) {
      var pp = ST.people[k], l = lied[k];
      return '<button class="suspect' + (l ? " lied" : "") + '" data-act="person" data-who="' + k + '" aria-label="' + esc(pp.name + ", " + pp.role + (l ? ", caught lying" : "")) + '"><span class="fig">' +
        '<img class="calm" src="' + img(pp.img, "sm") + '" alt="" loading="lazy" width="420" height="420"><img class="caught" src="' + img(pp.caught, "sm") + '" alt="" loading="lazy" width="420" height="420">' +
        (l ? '<span class="stamp">LIED</span>' : "") + '</span><span class="plate"><b>' + esc(pp.name) + "</b><span>" + esc(pp.role) + "</span></span></button>";
    }).join("");
    var count = Object.keys(lied).length;
    return '<section class="sec" aria-labelledby="pi"><div class="sec-h"><h2 id="pi">Persons of interest</h2><p>' + (count ? count + " caught lying so far. Someone is still hiding something." : ST.lineupIntro) + '</p></div><div class="lineup"><div class="lineup-in">' + cards + "</div></div></section>";
  }

  /* "Your record": totals across every story this player has played. Hunches only count once a case is closed,
     so the record never hints at who planned the current one. */
  function recNow() {
    var r = { title: ST.title, solved: 0, clean: 0, closed: 0, hr: 0, hof: 0 }, last = CH[CH.length - 1], lp = S.ch[last.n];
    CH.forEach(function (c) { var p = S.ch[c.n]; if (p && p.done) { r.solved++; if (p.stamps && p.stamps.every(Boolean)) r.clean++; } });
    if (lp && lp.done) { r.closed = 1; var m = last.steps[0].mastermind; if (m) { var hc = hunchScore(m); r.hr = hc.right; r.hof = hc.of; } }
    S.rec[ST.id] = r;
    return r;
  }
  function record() {
    recNow();
    var t = { solved: 0, clean: 0, closed: 0, hr: 0, hof: 0 };
    Object.keys(S.rec).forEach(function (k) { var r = S.rec[k]; Object.keys(t).forEach(function (f) { t[f] += r[f] || 0; }); });
    if (!t.solved) return "";
    var tiles = [
      [S.best || 0, "Best streak", "Days in a row with a solve"],
      [t.solved, t.solved === 1 ? "Chapter solved" : "Chapters solved", ""],
      [t.clean, "Perfect", "All three stamps"],
      [t.closed, t.closed === 1 ? "Case closed" : "Cases closed", ""],
      [t.hof ? t.hr + "/" + t.hof : "?", "Hunches right", t.hof ? "On closed cases" : "Revealed when a case closes"]
    ].map(function (x) { return '<div class="rec"><span class="n">' + x[0] + "</span><b>" + x[1] + "</b>" + (x[2] ? "<span>" + x[2] + "</span>" : "") + "</div>"; }).join("");
    return '<section class="sec" aria-labelledby="rec"><div class="sec-h"><h2 id="rec">Your record</h2><p>Every case you play adds to it. It stays on this device.</p></div><div class="record">' + tiles + "</div></section>";
  }

  function notebook() {
    var items = [], night = [];
    CH.forEach(function (c) {
      var p = S.ch[c.n];
      if (p && p.done) {
        var f = findingOf(c); if (f) items.push('<li class="caption"><span class="tag">' + esc(c.day) + ", chapter " + c.n + "</span>" + esc(ST.findings[f]) + "</li>");
        (c.timeline || []).forEach(function (t) { night.push(t); });
      }
    });
    // The story's fixed moments (the alarm) go in before sorting, so every event sits at its own time (T-6).
    (ST.night || []).forEach(function (t) { night.push(t); });
    night.sort(function (a, b) { var ka = a[0] < "12" ? "z" + a[0] : a[0], kb = b[0] < "12" ? "z" + b[0] : b[0]; return ka < kb ? -1 : 1; });
    var left = CH.filter(function (c) { return !(S.ch[c.n] && S.ch[c.n].done); }).length;
    var nightHtml = night.map(function (t) { return '<li class="key"><time>' + esc(t[0]) + "</time><i></i><span>" + esc(t[1]) + "</span></li>"; }).join("") +
      (left ? '<li class="unknown"><time>?</time><i></i><span>' + left + (left === 1 ? " chapter" : " chapters") + " of the night still unknown</span></li>" : "");
    return '<section class="sec two" aria-label="Your notebook and the night">' +
      '<div><div class="sec-h"><h2>Your notebook</h2></div>' + (items.length ? '<ul class="notes">' + items.join("") + "</ul>" : '<p class="empty-note">Empty for now. Every chapter you solve adds one finding here, and later chapters depend on it.</p>') + "</div>" +
      '<div><div class="sec-h"><h2>The night</h2></div><ol class="night">' + nightHtml + "</ol></div></section>";
  }

  function howTo() {
    return '<section class="sec" aria-labelledby="how"><div class="sec-h"><h2 id="how">How it works</h2></div><ol class="how">' +
      '<li class="caption"><b>Search the scene.</b> Tap what looks wrong. Every clue goes into your evidence.</li>' +
      '<li class="caption"><b>Question the suspects.</b> Ask about what you found, then present the proof on the line that can&rsquo;t be true.</li>' +
      '<li class="caption"><b>Close the case.</b> Each chapter adds to your notebook. On the last day you write the final report.</li></ol></section>';
  }

  /* =====================================================================================
     CHAPTER
     ===================================================================================== */
  var clockTimer = null;
  function renderChapter(n) {
    var c = chap(n);
    if (!c || !released(c)) { location.hash = "#/"; return; }
    var p = C(n);
    if (!p.started) { p.started = p.stepAt = Date.now(); p.sm = {}; p.sh = {}; p.g = 1; save(); track("chapter_start", { chapter: n, story: ST.id, mode: LIB ? "library" : c.date === today() ? "today" : "catchup", new_player: NEW_PLAYER }); }
    resumeClock(n);
    var splashImg = c.steps[0].img || ST.cover.wide;
    var briefing = "";
    if (n > 1) {
      var unearned = []; for (var k = 1; k < n; k++) if (!(S.ch[k] && S.ch[k].done)) unearned.push(k);
      if (unearned.length) briefing = '<div class="caption"><span class="tag">Case so far</span>' + (LIB ? "You skipped ahead, so here&rsquo;s the briefing." : "You joined mid-week, so here&rsquo;s the briefing.") + ' Earlier findings are in your evidence. ' + esc(ST.findings[findingOf(chap(n - 1))]) + "</div>";
    }
    var dots = c.steps.map(function (s, i) { return '<i class="' + (i < p.step || p.done ? "done" : i === p.step ? "now" : "") + '"></i>'; }).join("");
    var vsBanner = CW_VS && CW_VS.ch === n
      ? '<div class="caption" style="border-left:4px solid #c92a2a"><span class="tag">Challenge</span>Your friend solved Chapter ' + n + " in <b>" + fmt(CW_VS.secs) + "</b> (" + CW_VS.misses + (CW_VS.misses === 1 ? " miss" : " misses") + "). Beat them!</div>"
      : "";
    app.innerHTML =
      '<header class="bar"><div class="wrap ch-bar"><a class="back" href="#/">' + icon("back") + 'Case</a><span class="mono">Ch. ' + n + " of " + CH.length + '</span><span class="steps-dots" aria-hidden="true">' + dots + '</span><span class="clock" id="clock" aria-label="Time on this chapter"></span>' +
      '<button class="iconbtn" data-act="hint" title="Magnifier: a hint for this step" aria-label="Use the magnifier for a hint">' + icon("lens") + "</button></div></header>" +
      '<main id="main" class="view"><section class="splash"><img src="' + img(splashImg, "sm") + '" alt=""><div class="wrap splash-in"><span class="chno">' + esc(c.day) + " &middot; Chapter " + n + "</span><h1>" + esc(c.title) + '</h1><p class="caption">' + esc(c.intro) + "</p>" + vsBanner + skillTag(c) + briefing + "</div></section>" +
      '<div class="wrap stage" id="stage"></div></main>' +
      '<button class="drawer-btn" data-act="drawer" id="drawerBtn">' + icon("folder") + 'Evidence <span class="count" id="evCount">' + evidenceFor(n).length + "</span></button>";
    renderSteps(n, false);
    clearInterval(clockTimer);
    clockTimer = setInterval(function () { var el = $("#clock"); if (!el) return clearInterval(clockTimer); var t = p.done ? p.t : (Date.now() - p.started) / 1000; el.textContent = fmt(t); }, 1000);
    document.title = "Chapter " + n + ": " + c.title + " | LiarHunt";
  }

  // GP-2: every day trains one named kind of reasoning, so players can tell they're getting better at it.
  function skillTag(c) { return c.skill ? '<p class="skill"><span class="tag">Today&rsquo;s skill</span><b>' + esc(c.skill.name) + ".</b> " + esc(c.skill.tip) + "</p>" : ""; }

  function renderSteps(n, scrollToNew) {
    var c = chap(n), p = C(n), stage = $("#stage");
    var out = "";
    c.steps.forEach(function (s, i) {
      if (i > p.step && !p.done) return;
      var done = i < p.step || p.done;
      out += '<article class="panel' + (done ? " done" : "") + '" id="step' + i + '" data-step="' + i + '"><div class="panel-h"><span class="k">' + (i + 1) + "</span><h2>" + esc(s.title || stepTitle(s)) + "</h2>" +
        (done ? "" : '<p class="ask">' + esc(s.ask || stepAsk(s)) + "</p>") + "</div>" +
        '<div class="panel-b">' + (done ? doneSummary(n, s, i) : stepBody(n, s, i)) + "</div></article>";
    });
    if (p.done && c.steps[0].type === "report") out += finalePanel(n);
    var refocus = focusKey(stage);
    stage.innerHTML = out;
    if (refocus) restoreFocus(stage, refocus, scrollToNew ? "#step" + Math.min(p.step, c.steps.length - 1) + " h2" : null);
    var dots = $$(".steps-dots i"); dots.forEach(function (d, i) { d.className = i < p.step || p.done ? "done" : i === p.step ? "now" : ""; });
    var cnt = $("#evCount"); if (cnt) cnt.textContent = evidenceFor(n).length;
    wireScenes(stage);
    fillCrowd(n);
    if (scrollToNew) { var el = $("#step" + Math.min(p.step, c.steps.length - 1)); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
  }
  // UX-2: a wide scene on a phone scrolls sideways. Start it in the middle (not on a clue), show a drag cue until the
  // player moves it, and fade the edges that still hide more of the room. Scroll position survives re-renders.
  var sceneX = {};
  function wireScenes(root) {
    $$(".scene-wrap", root).forEach(function (w) {
      var box = w.parentNode, key = location.hash + ":" + w.getAttribute("data-scene");
      function edges() {
        var max = w.scrollWidth - w.clientWidth;
        box.classList.toggle("scrolls", max > 4);
        box.classList.toggle("more-l", w.scrollLeft > 4);
        box.classList.toggle("more-r", w.scrollLeft < max - 4);
      }
      function place() {
        var max = w.scrollWidth - w.clientWidth;
        if (max > 4) w.scrollLeft = sceneX[key] != null ? sceneX[key] : max / 2;
        if (sceneX[key] != null) box.classList.add("moved");
        edges();
      }
      var im = $("img", w);
      if (im && !im.complete) im.addEventListener("load", place, { once: true });
      place();
      w.addEventListener("scroll", function () {
        sceneX[key] = w.scrollLeft;
        if (!box.classList.contains("moved") && Math.abs(w.scrollLeft - (w.scrollWidth - w.clientWidth) / 2) > 12) box.classList.add("moved");
        edges();
      }, { passive: true });
    });
  }
  // Rebuilding the step list drops keyboard focus. Remember the focused control by its data-* attributes and put
  // focus back on the same control, or on the new step's heading when the step moved on.
  function focusKey(root) {
    var a = document.activeElement;
    if (!a || a === document.body || !root.contains(a)) return null;
    var sel = Array.prototype.slice.call(a.attributes).filter(function (x) { return /^data-/.test(x.name); })
      .map(function (x) { return "[" + x.name + '="' + String(x.value).replace(/["\\]/g, "\\$&") + '"]'; }).join("");
    return { sel: (a.id ? "#" + a.id : a.tagName.toLowerCase()) + sel };
  }
  function restoreFocus(root, key, fallback) {
    var el = null; try { el = $(key.sel, root); } catch (e) { /* odd selector */ }
    if (!el || el.disabled) { el = fallback ? $(fallback) : null; if (el) el.setAttribute("tabindex", "-1"); }
    if (el) el.focus({ preventScroll: true });
  }
  function stepTitle(s) { return { search: "Search", interview: "Question the staff", deduce: "Write it up", hunch: "Your hunch", records: "Read the records", timeline: "Rebuild the hour", report: "The final report" }[s.type]; }
  function stepAsk(s) { return s.type === "hunch" ? "Who is behind the whole thing? Lock in your hunch. It's revealed when the case closes, with how many chapters you called it." : ""; }

  function doneSummary(n, s, i) {
    var p = C(n);
    if (s.type === "search") return '<div class="chips">' + s.spots.filter(function (x) { return x.gives; }).map(function (x) { return '<span class="chip on">' + icon("check") + esc(ev(x.gives).title) + "</span>"; }).join("") + "</div>";
    if (s.type === "interview") { var pp = ST.people[s.lie.who]; return '<div class="confession"><span class="mono">' + esc(pp.name) + (p.assisted ? " caught lying, by the chief" : " caught lying") + '</span><q>' + esc(s.confession) + "</q><p>" + esc(s.why) + "</p></div>"; }
    if (s.type === "deduce") return '<div class="caption"><span class="tag">Added to your notebook</span>' + esc(ST.findings[s.finding]) + "</div>";
    if (s.type === "hunch") { var h = S.hunches[n]; return "<p>Your hunch: <b>" + esc(h ? ST.people[h].name : "none") + '</b></p><p class="crowd" data-crowd="' + n + '"></p>'; }
    if (s.type === "records") return '<div class="caption"><span class="tag">Found</span>' + esc(s.why) + "</div>";
    if (s.type === "timeline") return '<ol class="tl-built">' + s.order.map(function (id) { return "<li>" + esc(s.events.filter(function (e) { return e.id === id; })[0].text) + "</li>"; }).join("") + "</ol>";
    if (s.type === "report") return p.assisted ? "<p>The chief filed the true report after your refiles ran out. No stamps this time.</p>" : "<p>Report filed. Every answer confirmed.</p>";
    return "";
  }

  function stepBody(n, s, i) {
    var p = C(n);
    if (s.type === "search") {
      var need = s.spots.filter(function (x) { return x.gives; }).length, got = s.spots.filter(function (x) { return x.gives && p.found.indexOf(x.gives) >= 0; }).length;
      var wide = s.ratio && s.ratio.indexOf("2400") === 0;
      var spots = s.spots.map(function (x, k) {
        var seen = (p.seen || []).indexOf(i + ":" + k) >= 0, clue = x.gives && p.found.indexOf(x.gives) >= 0;
        return '<button class="spot' + (clue ? " clue" : seen ? " seen" : "") + '" style="left:' + x.x + "%;top:" + x.y + "%;width:" + x.r * 2 + '%" data-act="spot" data-i="' + i + '" data-k="' + k + '" aria-label="' + esc(x.label) + '"></button>';
      }).join("");
      return '<div class="scene-box"><div class="scene-wrap" data-scene="' + i + '"><div class="scene' + (wide ? " wide" : "") + '" id="scene' + i + '"><img src="' + img(s.img) + '" alt="' + esc(s.title) + '" draggable="false">' + spots + '</div></div><span class="drag-cue" aria-hidden="true">' + icon("back") + "Drag to look around" + icon("back", "ico flip") + "</span></div>" +
        '<div class="found-text" id="look' + i + '" aria-live="polite"><span class="counter">' + got + " of " + need + ' clues found</span><p class="status">Tap anything that looks out of place.</p></div>';
    }
    if (s.type === "interview") return interviewBody(n, s, i);
    if (s.type === "records") {
      var rows = s.doc.rows.map(function (r, k) { var miss = (p.tried || []).indexOf("row" + k) >= 0; return '<button class="ledger-row' + (miss ? " miss" : "") + '" data-act="row" data-i="' + i + '" data-k="' + k + '"' + (miss ? " disabled" : "") + ">" + r.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</button>"; }).join("");
      return '<div class="ledger"><div class="ledger-h"><span>' + esc(s.doc.title) + "</span><span>" + esc(s.doc.source) + '</span></div><div class="ledger-row head">' + s.doc.cols.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>" + rows + '</div><p class="status" id="st' + i + '" aria-live="polite"></p>';
    }
    if (s.type === "timeline") {
      var placed = p.tl || [];
      var left = seeded(s.events, n * 7 + 3).filter(function (e) { return placed.indexOf(e.id) < 0; });
      return '<ol class="tl-built">' + placed.map(function (id) { return "<li>" + esc(s.events.filter(function (e) { return e.id === id; })[0].text) + "</li>"; }).join("") + "</ol>" +
        '<div class="tl-pick" id="tl' + i + '">' + left.map(function (e) { return '<button class="chip" data-act="tl" data-i="' + i + '" data-id="' + e.id + '">' + esc(e.text) + "</button>"; }).join("") + '</div><p class="status" id="st' + i + '" aria-live="polite">Your notebook holds the times. Tap the earliest event first.</p>';
    }
    if (s.type === "deduce") {
      var focus = p.focus == null ? 0 : p.focus;
      var sent = s.parts.map(function (part) {
        if (typeof part === "string") return esc(part);
        var v = p.blanks[part];
        return '<button class="blank' + (v == null ? " empty" : "") + (focus === part ? " focus" : "") + '" data-act="blank" data-i="' + i + '" data-b="' + part + '" aria-label="Blank ' + (part + 1) + " of " + s.blanks.length + ": " + (v == null ? "empty" : esc(s.blanks[part].options[v])) + '">' + (v == null ? "&nbsp;?&nbsp;" : esc(s.blanks[part].options[v])) + "</button>";
      }).join("");
      var opts = s.blanks[focus].options.map(function (o, k) { return '<button class="chip' + (p.blanks[focus] === k ? " on" : "") + '" data-act="opt" data-i="' + i + '" data-k="' + k + '">' + esc(o) + "</button>"; }).join("");
      return '<p class="sentence">' + sent + '</p><div class="options" aria-label="Choices for the selected blank">' + opts + '</div><div class="btn-row"><button class="btn red" data-act="check" data-i="' + i + '">Check</button></div><p class="status" id="st' + i + '" aria-live="polite"></p>';
    }
    if (s.type === "hunch") {
      var cur = p.picks.hunch || S.hunches[n] || null;
      return '<div class="hunch-row">' + Object.keys(ST.people).map(function (k) { var pp = ST.people[k]; return '<button class="hunch-pick" data-act="hunch" data-i="' + i + '" data-who="' + k + '" aria-pressed="' + (cur === k) + '" aria-label="' + esc(pp.name + ", " + pp.role) + '"><img src="' + img(pp.img, "sm") + '" alt="" loading="lazy"><span>' + esc(pp.name.split(" ")[0]) + "</span></button>"; }).join("") +
        '</div><div class="btn-row"><button class="btn red" data-act="lockhunch" data-i="' + i + '"' + (cur ? "" : " disabled") + ">Lock my hunch</button></div>";
    }
    if (s.type === "report") {
      return '<div class="report">' + s.parts.map(function (q, k) {
        var locked = p.locked.indexOf(k) >= 0, sel = p.picks["q" + k];
        return '<div class="rq' + (locked ? " locked" : "") + '"><b>' + esc(q.q) + '</b><div class="chips">' + q.options.map(function (o, j) { return '<button class="chip" data-act="rq" data-i="' + i + '" data-q="' + k + '" data-j="' + j + '" aria-pressed="' + (sel === j) + '"' + (locked ? " disabled" : "") + ">" + (locked && sel === j ? icon("check") : "") + esc(o) + "</button>"; }).join("") + "</div></div>";
      }).join("") + '</div><div class="btn-row"><button class="btn red" data-act="submit" data-i="' + i + '">' + esc(refileLabel(p)) + '</button></div><p class="status" id="st' + i + '" aria-live="polite">' +
        (p.needAd ? "Change what you doubt, then file again. After " + REFILE_ADS + " refiles the chief files it for you." : "You only learn how many answers are right, not which. The first filing is free.") + "</p>";
    }
    return "";
  }

  function interviewBody(n, s, i) {
    var p = C(n), have = evidenceFor(n), wait = p.iNeedAd && !p.caughtWho, off = wait ? " disabled" : "";
    var people = s.people.map(function (pe) {
      var pp = ST.people[pe.who];
      var caught = p.caughtWho === pe.who;
      var lines = pe.lines.slice();
      pe.asks.forEach(function (a) { if (p.asked.indexOf(pe.who + ":" + a.about) >= 0) lines.push(Object.assign({ fresh: p.lastAsk === pe.who + ":" + a.about }, a.line)); });
      var asks = pe.asks.filter(function (a) { return have.indexOf(a.about) >= 0 && p.asked.indexOf(pe.who + ":" + a.about) < 0; });
      return '<div class="person' + (caught ? " caught" : "") + '" id="p-' + pe.who + '"><div class="face"><img class="calm" src="' + img(pp.img, "sm") + '" alt=""><img class="caught" src="' + img(pp.caught, "sm") + '" alt=""></div>' +
        '<div><div class="who"><b>' + esc(pp.name) + "</b><span>" + esc(pp.role) + '</span></div><div class="lines">' +
        lines.map(function (l) { var cls = (p.sel === l.id ? " sel" : "") + (p.caughtWho && l.id === s.lie.line ? " lie" : "") + (l.fresh ? " new" : ""); return '<button class="line' + cls + '" data-act="line" data-i="' + i + '" data-line="' + l.id + '" data-who="' + pe.who + '"' + off + ">" + esc(l.text) + "</button>"; }).join("") +
        "</div>" + (asks.length ? '<div class="asks"><span class="lbl">Ask about</span>' + asks.map(function (a) { return '<button class="chip ask" data-act="ask" data-i="' + i + '" data-who="' + pe.who + '" data-about="' + a.about + '"' + off + ">" + esc(ev(a.about).title) + "</button>"; }).join("") + "</div>" : "") + "</div></div>";
    }).join("");
    var bar = "";
    if (p.caughtWho === s.lie.who) {
      return '<div class="people">' + people + '</div><div class="confession"><span class="mono">' + esc(ST.people[s.lie.who].name) + (p.assisted ? ", caught by the chief" : "") + '</span><q>' + esc(s.confession) + "</q><p>" + esc(s.why) + '</p><div class="btn-row"><button class="btn red" data-act="next" data-i="' + i + '">Continue <span class="arr">&rarr;</span></button></div></div>';
    }
    if (wait) {
      var left = INTERVIEW_TRIES - (p.iWrong || 0);
      return '<div class="people">' + people + '</div><div class="present-bar"><p style="margin:0">' + left + (left === 1 ? " try" : " tries") + ' left before the chief steps in.</p><button class="btn red" data-act="iretry" data-i="' + i + '">' + (hasAds() ? "Watch an ad to try again" : "Try again") + "</button></div>" +
        '<p class="status bad" id="st' + i + '" aria-live="polite">Compare the times and places in your evidence with what they said.</p>';
    }
    if (p.sel) { var txt = ""; s.people.forEach(function (pe) { pe.lines.concat(pe.asks.map(function (a) { return a.line; })).forEach(function (l) { if (l.id === p.sel) txt = l.text; }); }); bar = '<div class="present-bar"><q>' + esc(txt) + '</q><button class="btn red" data-act="drawer" data-present="' + i + '">Present evidence</button></div>'; }
    return '<div class="people">' + people + "</div>" + bar + '<p class="status" id="st' + i + '" aria-live="polite">' + (s.lie.proof.length > 1 ? "This lie needs two pieces of evidence presented together." : "Tap a statement, then present the evidence that breaks it.") + "</p>";
  }

  // How many daily hunches named the mastermind, out of the chapters that ask for one.
  function hunchScore(who) {
    var of = 0, right = 0;
    CH.forEach(function (c) { if (c.steps.some(function (s) { return s.type === "hunch"; })) { of++; if (S.hunches[c.n] === who) right++; } });
    return { right: right, of: of };
  }
  // Loop 3, "Call it early" (D-019): what other detectives suspect, and how early you named the planner.
  // Counts come from js/api.js (worker/index.js); without them the lines stay empty or show only your own day.
  // calledFrom: the first chapter from which every hunch to the end named the planner (7 = not at the end).
  function calledFrom(who) {
    var hc = CH.filter(function (c) { return c.steps.some(function (s) { return s.type === "hunch"; }); }), from = 7;
    for (var k = hc.length - 1; k >= 0; k--) { if (S.hunches[hc[k].n] === who) from = hc[k].n; else break; }
    return from;
  }
  function rankHTML(from, r) {
    if (from > CH.length) return "";
    // "Top X%" only when it's a brag (half or better); otherwise just the day and how many closed the case.
    return "You called it from <b>chapter " + from + "</b>" + (r && r.top && r.top <= 50 ? ", earlier than most: top <b>" + r.top + "%</b> of " + r.of.toLocaleString() + " detectives." : r && r.top ? ". " + r.of.toLocaleString() + " detectives have closed this case." : ".");
  }
  var crowdCache = {}, rankSent = {};
  function crowdHTML(r) {
    var A = window.LH_API;
    if (!r || !A || r.total < A.MIN) return "";
    var list = Object.keys(r.counts).filter(function (k) { return ST.people[k]; }).sort(function (a, b) { return r.counts[b] - r.counts[a]; }).slice(0, 3);
    return "Other detectives (" + r.total.toLocaleString() + "): " + list.map(function (k, i) { var t = esc(ST.people[k].name.split(" ")[0]) + " " + Math.round(100 * r.counts[k] / r.total) + "%"; return i ? t : "<b>" + t + "</b>"; }).join(" &middot; ");
  }
  function fillCrowd(n) {
    var A = window.LH_API;
    if (!A) return;
    $$("[data-crowd]").forEach(function (el) {
      var ch = +el.getAttribute("data-crowd");
      if (crowdCache[ch]) { el.innerHTML = crowdHTML(crowdCache[ch]); return; }
      A.post("crowd", { story: ST.id, ch: ch }).then(function (r) { if (r && r.counts) { crowdCache[ch] = r; el.innerHTML = crowdHTML(r); } });
    });
    var rk = $("[data-rank]"), last = chap(n).steps[0];
    if (!rk || !last.mastermind || rankSent[ST.id]) return;
    rankSent[ST.id] = 1;
    var from = calledFrom(last.mastermind);
    A.post("rank", { story: ST.id, from: from }).then(function (r) {
      if (!r || typeof r.total !== "number") return;
      var p = C(n);
      p.rank = { from: r.from, of: r.total, top: r.from <= CH.length && r.total >= A.MIN ? Math.max(1, Math.ceil(100 * (r.earlier + r.same) / r.total)) : 0 };
      save();
      var el = $("[data-rank]"); if (el) el.innerHTML = rankHTML(r.from, p.rank);
    });
  }
  function finalePanel(n) {
    var s = chap(n).steps[0], m = ST.people[s.mastermind], hc = hunchScore(s.mastermind);
    var hs = CH.map(function (c) { var h = S.hunches[c.n]; return h ? "<li>Chapter " + c.n + ": <b>" + esc(ST.people[h].name) + "</b>" + (h === s.mastermind ? " &check;" : "") + "</li>" : ""; }).join("");
    return '<article class="panel"><div class="closed-panel"><img class="crown" src="' + img(ST.closed.img) + '" alt="' + esc(ST.closed.alt) + '"><span class="big-stamp">CASE CLOSED</span>' +
      '<div class="caption"><span class="tag">' + esc(s.epilogueTag || "Case closed") + '</span>' + esc(s.epilogue) + "</div>" +
      '<div class="person caught"><div class="face"><img class="calm" src="' + img(m.img, "sm") + '" alt=""><img class="caught" src="' + img(m.caught, "sm") + '" alt=""></div><div><div class="who"><b>' + esc(m.name) + '</b><span>' + esc(s.plannerLabel || "Planned it") + '</span></div><p style="margin-top:8px">' + esc(s.summary || "") + "</p></div></div>" +
      (hs ? '<div class="caption"><span class="tag">Your hunches this week</span><p style="margin:0 0 6px"><b>You called it ' + hc.right + " of " + hc.of + " chapters.</b>" + (hc.right === hc.of ? " Every single time." : hc.right === 0 ? " " + esc(m.name.split(" ")[0]) + " fooled you all week." : "") + '</p><p class="crowd" data-rank="1">' + rankHTML(calledFrom(s.mastermind), C(n).rank) + '</p><ul style="margin:0;padding-left:1.1rem">' + hs + "</ul></div>" : "") +
      (LIB ? '<p class="caption">That was a past case. <a class="link" href="' + HOME_URL + '">Play this week&rsquo;s case</a></p>' : ST.next.date > today() ? '<p class="caption">' + esc(ST.next.text) + ' <span class="countdown" data-cd="' + ST.next.date + '" style="font-size:1.4rem">' + untilDate(ST.next.date) + "</span></p>" : '<p class="caption">The next case is on its way. Check back soon.</p>') + "</div></article>";
  }

  /* ---------- step actions ---------- */
  function stepOf(n, i) { return chap(n).steps[+i]; }
  function advance(n) {
    var c = chap(n), p = C(n), s = c.steps[p.step];
    // Where players get stuck or quit inside a chapter (R-6). Seconds include time away; it's a rough signal.
    if (s) track("step_done", { chapter: n, step: p.step, type: s.type, seconds: p.stepAt ? Math.round((Date.now() - p.stepAt) / 1000) : 0, misses: (p.sm || {})[p.step] || 0, hints: (p.sh || {})[p.step] || 0 });
    p.stepAt = Date.now();
    p.step++;
    if (p.step >= c.steps.length) return finish(n);
    save(); renderSteps(n, true);
  }
  function miss(n, i, msg, extra) {
    var p = C(n); p.misses++; bumpStep(p, "sm", i); save();
    var st = $("#st" + i); if (st) { st.textContent = msg; st.className = "status bad"; }
    shake($("#step" + i));
    track("miss", Object.assign({ chapter: n, step: i }, extra || {}));
  }

  // Per-step counts for the share grid: sm = misses, sh = magnifier uses, red = steps the chief finished.
  function bumpStep(p, f, i) { p[f] = p[f] || {}; p[f][i] = (p[f][i] || 0) + 1; }
  function chiefStep(p, i) { p.red = p.red || []; if (p.red.indexOf(+i) < 0) p.red.push(+i); }

  function onSpot(n, i, k) {
    var s = stepOf(n, i), p = C(n), x = s.spots[k];
    p.seen = p.seen || [];
    // The first tap in a chapter's scene: tells "opened and left" apart from "tried and got stuck" (GA4, 2026-12-05).
    if (!p.seen.length) track("first_tap", { chapter: n, step: +i, seconds: p.started ? Math.round((Date.now() - p.started) / 1000) : 0, clue: !!x.gives });
    if (p.seen.indexOf(i + ":" + k) < 0) p.seen.push(i + ":" + k);
    var scene = $("#scene" + i), btn = scene.querySelectorAll(".spot")[k];
    // magnifier lens over the spot
    $$(".lens", scene).forEach(function (l) { l.remove(); });
    var lens = document.createElement("span"); lens.className = "lens";
    lens.style.left = x.x + "%"; lens.style.top = x.y + "%";
    lens.style.backgroundImage = "url(" + img(s.img) + ")"; lens.style.backgroundSize = (scene.clientWidth * 2.4) + "px auto";
    lens.style.backgroundPosition = (-(x.x / 100 * scene.clientWidth * 2.4) + 84) + "px " + (-(x.y / 100 * scene.clientHeight * 2.4) + 84) + "px";
    scene.appendChild(lens); setTimeout(function () { lens.remove(); }, 2200);
    var look = $("#look" + i);
    var isNew = x.gives && p.found.indexOf(x.gives) < 0;
    if (isNew) { p.found.push(x.gives); btn.className = "spot clue"; bumpDrawer(n); toast("Evidence added: " + ev(x.gives).title); }
    else if (!x.gives) btn.className = "spot seen";
    var need = s.spots.filter(function (z) { return z.gives; }).length, got = s.spots.filter(function (z) { return z.gives && p.found.indexOf(z.gives) >= 0; }).length;
    look.innerHTML = '<span class="counter">' + got + " of " + need + " clues found</span><b>" + esc(x.label) + '</b><p class="status' + (x.gives ? " good" : "") + '">' + esc(x.text) + "</p>";
    save();
    // Only the tap that finds the last clue moves on; extra taps during the pause must not skip later steps.
    // GP-6: a search finished only after tapping every spot was a sweep, not a search. Its share square turns yellow
    // (no stamp is lost: dud taps stay free).
    if (got === need && isNew && s.spots.every(function (z, q) { return z.gives || p.seen.indexOf(i + ":" + q) >= 0; })) { p.br = p.br || {}; p.br[i] = 1; save(); }
    if (got === need && isNew) { setTimeout(function () { if (C(n).step === +i) advance(n); }, reduce ? 0 : 900); }
  }

  function onAsk(n, i, who, about) {
    var p = C(n), key = who + ":" + about;
    if (p.asked.indexOf(key) < 0) p.asked.push(key);
    p.lastAsk = key; save(); renderSteps(n, false);
    var el = $("#p-" + who); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }
  function onLine(n, i, id) { var p = C(n); p.sel = p.sel === id ? null : id; p.lastAsk = null; save(); renderSteps(n, false); }

  function present(n, i, ids) {
    var s = stepOf(n, i), p = C(n);
    var right = p.sel === s.lie.line && ids.length === s.lie.proof.length && s.lie.proof.every(function (x) { return ids.indexOf(x) >= 0; });
    closeDrawer();
    if (!right) {
      // The same answer whether the line or the proof was wrong, so a guess never confirms who is lying.
      // Each wrong present costs a rewarded ad to keep going; the last allowed one brings in the chief (D-007).
      var result = p.sel !== s.lie.line ? "wrong_line" : "wrong_proof";
      p.sel = null; p.iWrong = (p.iWrong || 0) + 1;
      if (p.iWrong >= INTERVIEW_TRIES) {
        p.assisted = true; p.caughtWho = s.lie.who; p.iNeedAd = false; p.misses++; bumpStep(p, "sm", i); chiefStep(p, i); save();
        track("miss", { chapter: n, step: i, result: result, tries: p.iWrong });
        track("chief_steps_in", { chapter: n });
        renderSteps(n, false); toast("The chief stepped in and broke the lie. No stamps this time.");
        var el0 = $("#p-" + s.lie.who); if (el0) el0.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        return;
      }
      p.iNeedAd = true; save(); renderSteps(n, false);
      miss(n, i, "That doesn't break it. Compare the times and places in your evidence with what they said.", { result: result, tries: p.iWrong });
      return;
    }
    p.caughtWho = s.lie.who; p.sel = null; save();
    objection(function () { renderSteps(n, false); var el = $("#p-" + s.lie.who); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); });
    track("lie_caught", { chapter: n });
  }
  function objection(after) {
    if (reduce) { after(); return; }
    var o = document.createElement("div"); o.className = "objection"; o.setAttribute("aria-hidden", "true"); o.innerHTML = '<span class="burst"></span><b>Objection!</b>';
    document.body.appendChild(o);
    setTimeout(after, 420);
    setTimeout(function () { o.remove(); }, 950);
  }

  function onRow(n, i, k) {
    var s = stepOf(n, i), p = C(n), row = $$(".ledger-row:not(.head)", $("#step" + i))[k];
    if (p.step !== +i) return;
    if (+k === s.answer) { if (row.classList.contains("hit")) return; row.classList.add("hit"); if (p.found.indexOf(s.gives) < 0) p.found.push(s.gives); bumpDrawer(n); toast("Evidence added: " + ev(s.gives).title); var st = $("#st" + i); st.textContent = s.why; st.className = "status good"; save(); setTimeout(function () { advance(n); }, reduce ? 0 : 1100); }
    else { if (p.tried.indexOf("row" + k) < 0) p.tried.push("row" + k); row.classList.add("miss"); row.disabled = true; miss(n, i, s.miss || "Not that line. Read every column again."); }
  }
  function onTl(n, i, id) {
    var s = stepOf(n, i), p = C(n), nextId = s.order[p.tl.length];
    if (id === nextId) { p.tl.push(id); save(); if (p.tl.length === s.order.length) { renderSteps(n, false); setTimeout(function () { advance(n); }, reduce ? 0 : 700); } else renderSteps(n, false); }
    else miss(n, i, "Not yet. Something else happened before that. Check the times in your evidence.");
  }
  function onBlank(n, i, b) { var p = C(n); p.focus = +b; save(); renderSteps(n, false); }
  function onOpt(n, i, k) {
    var s = stepOf(n, i), p = C(n), f = p.focus == null ? 0 : p.focus;
    p.blanks[f] = +k;
    var nb = null; s.blanks.forEach(function (b, j) { if (nb == null && p.blanks[j] == null) nb = j; });
    if (nb != null) p.focus = nb;
    save(); renderSteps(n, false);
  }
  function onCheck(n, i) {
    var s = stepOf(n, i), p = C(n);
    if (s.blanks.some(function (b, j) { return p.blanks[j] == null; })) { var st = $("#st" + i); st.textContent = "Fill every blank first."; st.className = "status bad"; return; }
    if (s.blanks.every(function (b, j) { return p.blanks[j] === b.answer; })) { toast("Finding added to your notebook"); track("deduce_ok", { chapter: n }); advance(n); }
    else miss(n, i, "Not quite. At least one blank is wrong.");
  }
  function onHunch(n, i, who) { var p = C(n); p.picks.hunch = who; save(); renderSteps(n, false); }
  function onLockHunch(n, i) { var p = C(n); if (!p.picks.hunch) return; S.hunches[n] = p.picks.hunch; save(); track("hunch", { chapter: n, who: p.picks.hunch });
    if (window.LH_API) window.LH_API.post("hunch", { story: ST.id, ch: n, who: p.picks.hunch }).then(function (r) { if (r && r.counts) { crowdCache[n] = r; var el = $('[data-crowd="' + n + '"]'); if (el) el.innerHTML = crowdHTML(r); } });
    advance(n); }
  // Weekly completion for GA4: how many chapters were solved on their own day, how many hunches named the planner.
  function closedParams(s, p, assisted) {
    var hc = hunchScore(s.mastermind), onDay = CH.filter(function (c) { var q = S.ch[c.n]; return c.steps[0] === s ? c.date === today() : q && q.done && q.solvedOn === c.date; }).length;
    return { story: ST.id, filings: p.filings, ads: p.ads || 0, assisted: assisted, hunch_right: hc.right, hunches: hc.of, chapters_on_day: onDay };
  }
  function onRq(n, i, q, j) { var p = C(n); p.picks["q" + q] = +j; save(); renderSteps(n, false); }
  function onSubmit(n, i) {
    var s = stepOf(n, i), p = C(n), st = $("#st" + i);
    var all = s.parts.map(function (q, k) { return k; });
    if (all.some(function (k) { return p.picks["q" + k] == null; })) { st.textContent = "Answer every question first."; st.className = "status bad"; return; }
    if (p.needAd) return refile(n, i);
    var right = all.filter(function (k) { return p.picks["q" + k] === s.parts[k].answer; }).length;
    p.filings = (p.filings || 0) + 1;
    if (right === all.length) { p.locked = all; save(); track("case_closed", closedParams(s, p, false)); advance(n); return; }
    if ((p.ads || 0) >= REFILE_ADS) {
      // Out of refiles: the chief files the true report. The story still ends; the chapter gets no stamps.
      p.assisted = true; p.misses++; bumpStep(p, "sm", i); chiefStep(p, i);
      all.forEach(function (k) { p.picks["q" + k] = s.parts[k].answer; });
      p.locked = all; save(); track("case_closed", closedParams(s, p, true));
      toast("The chief has filed the report for you.");
      advance(n); return;
    }
    // Only the count, never which ones: a guess can't lock answers in. The first filing is free; each refile costs a rewarded ad.
    p.needAd = true; save(); renderSteps(n, false);
    miss(n, i, right + " of " + all.length + " answers are right. Check your notebook, then file again.", { right: right, filings: p.filings });
  }
  var REFILE_ADS = 3;
  // Wrong presents allowed per interview: each one before the last costs a rewarded ad; the last one brings in the chief.
  var INTERVIEW_TRIES = 3;
  function retryInterview(n, i) {
    var p = C(n), btn = $('#step' + i + ' [data-act="iretry"]');
    if (btn) btn.disabled = true;
    rewarded("interview_retry").then(function (ok) {
      if (btn) btn.disabled = false;
      if (!ok) { toast("No reward this time. Try again when you're ready."); return; }
      p.iAds = (p.iAds || 0) + 1; p.iNeedAd = false; save(); track("interview_retry", { chapter: n, ads: p.iAds });
      renderSteps(n, false);
    });
  }
  function refileLabel(p) {
    var left = REFILE_ADS - (p.ads || 0);
    if (!p.needAd) return "File the report";
    return (hasAds() ? "Watch an ad to file again" : "File again") + " (" + left + " left)";
  }
  // Rewarded-ad hook. The Case Week page doesn't load js/ads.js yet, so with no ad layer the reward is free.
  function hasAds() { return !!(window.WLAds && window.WLAds.rewarded); }
  function rewarded(name) {
    if (!hasAds()) return Promise.resolve(true);
    try { return window.WLAds.rewarded(name).then(function (ok) { return ok !== false; }, function () { return true; }); } catch (e) { return Promise.resolve(true); }
  }
  function refile(n, i) {
    var p = C(n), btn = $('#step' + i + ' [data-act="submit"]');
    if (btn) btn.disabled = true;
    rewarded("report_refile").then(function (ok) {
      if (btn) btn.disabled = false;
      if (!ok) { toast("No reward this time. Try again when you're ready."); return; }
      p.ads = (p.ads || 0) + 1; p.needAd = false; save(); track("report_refile", { chapter: n, ads: p.ads });
      onSubmit(n, i);
    });
  }

  function hint(n) {
    var c = chap(n), p = C(n); if (p.done) return;
    var s = c.steps[p.step], i = p.step;
    p.hints++; bumpStep(p, "sh", i); save(); track("hint", { chapter: n, step: i, type: s.type });
    if (s.type === "search") { var k = -1; s.spots.forEach(function (x, j) { if (k < 0 && x.gives && p.found.indexOf(x.gives) < 0) k = j; }); var b = $$("#scene" + i + " .spot")[k]; if (b) { b.classList.add("hinted"); b.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center", inline: "center" }); } return toast("The magnifier circles a clue."); }
    if (s.type === "interview") {
      if (p.caughtWho) return toast("The lie is broken. Read the confession, then continue.");
      if (p.iNeedAd) { p.hints--; p.sh[i]--; save(); return toast("Tap Try again first."); }
      var lie = s.lie, pe = s.people.filter(function (x) { return x.who === lie.who; })[0], who = ST.people[lie.who];
      var askFor = pe.asks.filter(function (x) { return x.line.id === lie.line; })[0];
      var hidden = pe.lines.every(function (l) { return l.id !== lie.line; }) && p.asked.indexOf(lie.who + ":" + askFor.about) < 0;
      var titles = lie.proof.map(function (x) { return ev(x).title; });
      var proofTip = titles.length > 1 ? titles.join(" + ") : titles[0];
      // The magnifier escalates (D-007): 1st press names the evidence, 2nd the person, 3rd marks the line.
      p.iHint = (p.iHint || 0) + 1; save();
      var el1 = $("#p-" + lie.who);
      if (p.iHint === 1) {
        if (hidden) return toast("Not everyone has said everything. Ask about: " + ev(askFor.about).title);
        return toast(titles.length > 1 ? "Read these together, then every statement: " + proofTip : "Read this again, then every statement: " + proofTip);
      }
      if (p.iHint === 2) {
        if (el1) { shake(el1); el1.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
        return toast("Look hard at what " + who.name.split(" ")[0] + " says" + (hidden ? ". Ask " + who.name.split(" ")[0] + " about: " + ev(askFor.about).title + "." : ".") + " Proof: " + proofTip);
      }
      if (hidden) p.asked.push(lie.who + ":" + askFor.about);
      p.sel = lie.line; p.lastAsk = null; save(); renderSteps(n, false);
      el1 = $("#p-" + lie.who); if (el1) el1.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      return toast("The magnifier marks the line. Present: " + proofTip);
    }
    if (s.type === "records") { var r = $$(".ledger-row:not(.head)", $("#step" + i))[s.answer]; if (r) shake(r); return toast(s.hint || "Read every column of each line."); }
    if (s.type === "timeline") { onTl(n, i, s.order[p.tl.length]); return; }
    if (s.type === "report") {
      // Cycles through the questions in order, whatever the player picked, so it never reveals which answer is wrong.
      var k = (p.hints - 1) % s.parts.length, q = s.parts[k], rq = $$(".rq", $("#step" + i))[k];
      if (rq) { shake(rq); rq.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
      return toast("For “" + q.q + "” reread: " + ev(q.clue).title);
    }
    if (s.type === "deduce") { var j = -1; s.blanks.forEach(function (b, x) { if (j < 0 && p.blanks[x] !== b.answer) j = x; }); if (j >= 0) { p.blanks[j] = s.blanks[j].answer; p.focus = j; save(); renderSteps(n, false); } return toast("The magnifier filled one blank."); }
    toast("No hint for this step.");
  }

  function finish(n) {
    var c = chap(n), p = C(n);
    p.done = true; p.step = c.steps.length; p.t = Math.round((Date.now() - p.started) / 1000); p.solvedOn = today();
    p.stamps = p.assisted ? [false, false, false] : [p.misses === 0, p.t <= (ST.par || 360), p.hints === 0];
    var onDay = p.solvedOn === c.date;
    if (!LIB && S.days.indexOf(p.solvedOn) < 0) S.days.push(p.solvedOn);   // D-019: any day with a solve counts
    recNow();
    save(); track("chapter_solved", { chapter: n, time: p.t, misses: p.misses, hints: p.hints, on_day: onDay, stamps: p.stamps.filter(Boolean).length, streak: streak(), assisted: !!p.assisted });
    renderSteps(n, false);
    setTimeout(function () { debrief(n); }, reduce ? 0 : 500);
  }

  /* ---------- evidence drawer ---------- */
  var drawerState = { n: 0, present: null, pick: [] };
  function bumpDrawer(n) { var b = $("#drawerBtn"); if (!b) return; b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); var c = $("#evCount"); if (c) c.textContent = evidenceFor(n).length; }
  function openDrawer(n, presentStep) {
    drawerState = { n: n, present: presentStep, pick: [] };
    var d = $("#drawer");
    var items = evidenceFor(n).map(function (id) {
      var e = ev(id), th = e.img ? '<img class="thumb" src="' + img(e.img, "sm") + '" alt="">' : '<span class="thumb ph">' + esc((e.kind || "?").charAt(0)) + "</span>";
      var tag = presentStep != null ? "button" : "div";
      return "<" + tag + ' class="ev' + (e.finding ? " find" : "") + '"' + (presentStep != null ? ' data-act="pick" data-id="' + id + '" aria-pressed="false"' : "") + ">" + th + "<b>" + esc(e.title) + '</b><span class="src">' + esc(e.source) + (e.time ? " &middot; " + esc(e.time) : "") + "</span><p>" + esc(e.text) + "</p></" + tag + ">";
    }).join("");
    var need = presentStep != null ? stepOf(n, presentStep).lie.proof.length : 0;
    d.innerHTML = '<div class="sheet" role="document"><div class="sheet-h"><h2>' + (presentStep != null ? "Present" : "Evidence") + '</h2><button class="close" data-act="closedrawer" aria-label="Close">' + icon("x") + "</button></div>" +
      (presentStep != null ? '<p style="margin-bottom:12px">Pick ' + (need > 1 ? need + " pieces of evidence" : "the evidence") + ' that break the statement.</p>' : "") +
      '<div class="ev-list">' + items + "</div>" + (presentStep != null ? '<div class="btn-row" style="margin-top:14px"><button class="btn red" data-act="dopresent" disabled>Present</button></div>' : "") + "</div>";
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  function closeDrawer() { var d = $("#drawer"); if (d && d.open) { if (d.close) d.close(); else d.removeAttribute("open"); } }

  /* ---------- debrief, share, reminders ---------- */
  function debrief(n) {
    var c = chap(n), p = C(n), lie = lieOf(c), nxt = CH[n] || null;
    var name = lie ? ST.people[lie.who].name : c.steps[0].mastermind ? ST.people[c.steps[0].mastermind].name : "";
    var b = [["Clean", "No wrong guesses"], ["Sharp", "Under " + fmt(ST.par || 360)], ["Unaided", "No magnifier"]].map(function (x, k) { return '<div class="badge' + (p.stamps[k] ? " on" : "") + '"><span class="seal">' + (p.stamps[k] ? "&#10003;" : "&ndash;") + "</span><b>" + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("");
    var d = $("#debrief");
    var face = lie ? ST.people[lie.who] : c.steps[0].mastermind ? ST.people[c.steps[0].mastermind] : null;
    d.innerHTML = '<div class="debrief" role="document">' + (face ? '<img class="caught-face" src="' + img(face.caught, "sm") + '" alt="">' : "") + '<span class="solved">' + (c.steps[0].type === "report" ? "CASE CLOSED" : "CHAPTER SOLVED") + "</span><h2>" + (lie ? (p.assisted ? "The chief caught " : "You caught ") + esc(name.split(" ")[0]) : "Case closed") + "</h2>" +
      '<p class="mono">' + esc(c.title) + " &middot; " + fmt(p.t) + " &middot; " + p.misses + (p.misses === 1 ? " miss" : " misses") + "</p>" +
      (c.skill ? '<p class="skill-done">Skill practised: <b>' + esc(c.skill.name) + "</b></p>" : "") +
      (grid(n) ? '<p class="share-grid" aria-label="Your steps: green first try, yellow helped, red the chief">' + grid(n) + "</p>" : "") + '<div class="badges">' + b + "</div>" +
      (nxt ? '<div class="next-up"><span class="mono">' + esc(nxt.day) + ", chapter " + nxt.n + '</span><span class="t">' + esc(nxt.teaser) + "</span>" + (released(nxt) ? '<a class="btn red" href="#/ch/' + nxt.n + '" data-act="closedebrief">Play chapter ' + nxt.n + "</a>" : '<span>Unseals in <span class="countdown" data-cd="' + nxt.date + '" style="font-size:1.5rem">' + untilDate(nxt.date) + "</span></span>") + "</div>"
        : LIB ? '<div class="next-up"><span class="t">That was the last chapter of this past case.</span><a class="btn red" href="' + HOME_URL + '">This week&rsquo;s case</a></div>'
        : '<div class="next-up"><span class="t">' + esc(ST.next.text) + "</span></div>") +
      '<div class="btn-row"><button class="btn red" data-act="share" data-n="' + n + '">' + icon("share") + 'Share</button>' + (LIB ? "" : '<button class="btn" data-act="remind">' + icon("bell") + "Remind me</button>") + '</div><div class="btn-row"><a class="link" href="#/" data-act="closedebrief">Back to the case</a></div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  // One square per step (R-5): green first try with no magnifier, yellow if it took a miss or a hint, red if the chief
  // finished it. The hunch step is left out (right or wrong would hint at who planned it). Chapters started before
  // per-step counts existed return "".
  function grid(n) {
    var c = chap(n), p = C(n); if (!p.g) return "";
    var sm = p.sm || {}, sh = p.sh || {}, br = p.br || {}, red = p.red || [];
    return c.steps.map(function (s, i) { return s.type === "hunch" ? "" : red.indexOf(i) >= 0 ? "🟥" : (sm[i] || sh[i] || br[i]) ? "🟨" : "🟩"; }).join("");
  }
  function shareText(n) {
    var c = chap(n), p = C(n), lie = lieOf(c), g = grid(n), st = streak();
    var marks = CH.map(function (x) { var q = S.ch[x.n]; return q && q.done ? (q.stamps.filter(Boolean).length === 3 ? "■" : "▣") : released(x) ? "□" : "·"; }).join(" ");
    var stampTxt = p.stamps.map(function (on) { return on ? "★" : "☆"; }).join("");
    var how = p.assisted ? (lie ? "The chief caught the liar" : "Case closed by the chief") : (lie ? "Caught the liar" : "Case closed") + " in " + fmt(p.t) + " " + stampTxt + (g ? "" : ", " + p.misses + (p.misses === 1 ? " miss" : " misses"));
    // Hunch tally only on the finale: earlier it would hint at who planned it.
    var hc = c.steps[0].mastermind ? hunchScore(c.steps[0].mastermind) : null;
    return "LiarHunt: " + ST.title + ", chapter " + n + "\n" + (g ? g + "\n" : "") + how + (hc && hc.of ? (p.rank && p.rank.from <= CH.length ? "\nCalled it from chapter " + p.rank.from + (p.rank.top && p.rank.top <= 50 ? ", top " + p.rank.top + "% of detectives" : "") : "\nCalled it " + hc.right + " of " + hc.of + " chapters") : "") +
      "\nWeek " + marks + (st >= 2 ? "\n" + st + " day streak" : "") + "\nBeat me: https://liarhunt.com/c/w-" + encodeURIComponent(ST.id) + "-" + n + "-" + Math.round(p.t || 0) + "-" + (p.misses || 0);
  }
  function share(n) {
    var t = shareText(n); track("share", { chapter: n });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { navigator.share({ text: t }).catch(function () { }); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast("Copied. Paste it anywhere."); }, function () { toast(t); });
    else toast(t);
  }
  function remind() {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LiarHunt//Case Week//EN", "CALSCALE:GREGORIAN"];
    // D-019: chapters open as soon as the one before is solved, so the only date worth a reminder is the next case.
    // The next story is late (its date has passed): don't write a reminder for a day that's already gone.
    if (ST.next.date <= today()) { toast("The next case is on its way. Check back soon."); return; }
    var list = [{ n: 0, date: ST.next.date, title: "A new case" }];
    list.forEach(function (c) {
      var d = c.date.replace(/-/g, "");
      lines.push("BEGIN:VEVENT", "UID:" + ST.id + "-" + c.n + "@liarhunt.com", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
        "DTSTART:" + d + "T200000", "DTEND:" + d + "T201000", "SUMMARY:LiarHunt" + (c.n ? ": chapter " + c.n + " is open" : ": a new case is open"), "DESCRIPTION:" + (c.title || "") + " https://liarhunt.com/", "URL:https://liarhunt.com/",
        "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:A new LiarHunt chapter is open", "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" })); a.download = "liarhunt-chapters.ics";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    // Chapters open at midnight; the reminder is an evening nudge to play that day (D-4).
    toast("Calendar file ready: a reminder at 8 PM on the day the next case opens. Open it to save it."); track("remind");
  }

  function personCard(who) {
    var pp = ST.people[who], lied = liedSet()[who];
    var notes = []; CH.forEach(function (c) { var p = S.ch[c.n], l = lieOf(c); if (p && p.done && l && l.who === who) notes.push("<li>" + esc(c.day) + ": caught lying. &ldquo;" + esc(c.steps.filter(function (s) { return s.lie; })[0].confession) + "&rdquo;</li>"); });
    var d = $("#drawer");
    d.innerHTML = '<div class="sheet" role="document"><div class="sheet-h"><h2>' + esc(pp.name) + '</h2><button class="close" data-act="closedrawer" aria-label="Close">' + icon("x") + '</button></div><div class="person' + (lied ? " caught" : "") + '"><div class="face"><img class="calm" src="' + img(pp.img, "sm") + '" alt=""><img class="caught" src="' + img(pp.caught, "sm") + '" alt=""></div><div><div class="who"><b>' + esc(pp.role) + "</b></div><p style=\"margin-top:6px\">" + esc(pp.note) + "</p>" + (notes.length ? '<ul style="margin:10px 0 0;padding-left:1.1rem">' + notes.join("") + "</ul>" : "") + "</div></div></div>";
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]"); if (!t) return;
    var act = t.getAttribute("data-act"), n = routeN(), i = t.getAttribute("data-i");
    switch (act) {
      case "spot": onSpot(n, +i, +t.getAttribute("data-k")); break;
      case "ask": onAsk(n, +i, t.getAttribute("data-who"), t.getAttribute("data-about")); break;
      case "line": onLine(n, +i, t.getAttribute("data-line")); break;
      case "drawer": openDrawer(n || (current() || CH[0]).n, t.hasAttribute("data-present") ? +t.getAttribute("data-present") : null); break;
      case "closedrawer": closeDrawer(); break;
      case "pick": {
        var need = stepOf(drawerState.n, drawerState.present).lie.proof.length, id = t.getAttribute("data-id"), at = drawerState.pick.indexOf(id);
        if (at >= 0) drawerState.pick.splice(at, 1); else { drawerState.pick.push(id); if (drawerState.pick.length > need) drawerState.pick.shift(); }
        $$(".ev[data-id]").forEach(function (b) { b.setAttribute("aria-pressed", String(drawerState.pick.indexOf(b.getAttribute("data-id")) >= 0)); });
        var go = $("[data-act=dopresent]"); if (go) go.disabled = drawerState.pick.length !== need;
        break;
      }
      case "dopresent": present(drawerState.n, drawerState.present, drawerState.pick.slice()); break;
      case "next": advance(n); break;
      case "row": onRow(n, +i, +t.getAttribute("data-k")); break;
      case "tl": onTl(n, +i, t.getAttribute("data-id")); break;
      case "blank": onBlank(n, +i, t.getAttribute("data-b")); break;
      case "opt": onOpt(n, +i, t.getAttribute("data-k")); break;
      case "check": onCheck(n, +i); break;
      case "hunch": onHunch(n, +i, t.getAttribute("data-who")); break;
      case "lockhunch": onLockHunch(n, +i); break;
      case "rq": onRq(n, +i, +t.getAttribute("data-q"), +t.getAttribute("data-j")); break;
      case "submit": onSubmit(n, +i); break;
      case "iretry": retryInterview(n, +i); break;
      case "hint": hint(n); break;
      case "share": share(+t.getAttribute("data-n")); break;
      case "remind": remind(); break;
      case "person": personCard(t.getAttribute("data-who")); break;
      case "closedebrief": var dd = $("#debrief"); if (dd && dd.open) dd.close(); break;
    }
  });
  ["drawer", "debrief"].forEach(function (id) { var d = document.getElementById(id); if (d) d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });

  /* ---------- router ---------- */
  function routeN() { var m = location.hash.match(/^#\/ch\/(\d+)/); return m ? +m[1] : 0; }
  function route() {
    closeDrawer(); var dd = $("#debrief"); if (dd && dd.open) dd.close();
    var n = routeN();
    Object.keys(S.ch).forEach(function (k) { var q = S.ch[k]; if (+k !== n && q.started && !q.done && !q.pausedAt) { q.pausedAt = Date.now(); save(); } });
    if (!n && window.LH_DAILY && window.LH_DAILY.match()) { window.LH_DAILY.render(app); window.scrollTo(0, 0); return; }   // js/daily5.js
    if (n) renderChapter(n); else renderToday();
    window.scrollTo(0, 0);
  }
  addEventListener("hashchange", route);
  // The chapter clock only counts time on the page: a trip to WhatsApp (or a closed tab) doesn't eat into "Sharp".
  function pauseClock() { var n = routeN(), p = n && S.ch[n]; if (p && p.started && !p.done && !p.pausedAt) { p.pausedAt = Date.now(); save(); } }
  function resumeClock(n) { var p = n && S.ch[n]; if (p && p.pausedAt) { if (!p.done) p.started += Math.max(0, Date.now() - p.pausedAt); delete p.pausedAt; save(); } }
  document.addEventListener("visibilitychange", function () { if (document.hidden) pauseClock(); else resumeClock(routeN()); });
  addEventListener("pagehide", pauseClock);
  // Re-render the home page once when a countdown reaches zero. Remembered per date here, not on the element,
  // because renderToday() replaces the element (T-1: a late story made the page re-render every second).
  var firedCd = {};
  setInterval(function () {
    $$("[data-cd]").forEach(function (el) {
      var d = el.getAttribute("data-cd"); el.textContent = untilDate(d);
      if (d <= today() && !firedCd[d] && !routeN() && !(window.LH_DAILY && window.LH_DAILY.match())) { firedCd[d] = 1; renderToday(); }
    });
  }, 1000);
  // The cover's torchlight follows the mouse (fine pointers only). It rests on ST.cover.focus otherwise.
  if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    var torchRaf = 0, tx = 0, ty = 0, torchEl = null;
    document.addEventListener("pointermove", function (e) {
      var h = e.target.closest && e.target.closest("[data-torch]");
      if (!h) { if (torchEl) { torchEl.classList.remove("lit"); torchEl = null; } return; }
      torchEl = h; tx = e.clientX; ty = e.clientY;
      if (torchRaf) return;
      torchRaf = requestAnimationFrame(function () {
        torchRaf = 0; if (!torchEl) return;
        var r = torchEl.getBoundingClientRect();
        torchEl.style.setProperty("--mx", ((tx - r.left) / r.width * 100).toFixed(2) + "%");
        torchEl.style.setProperty("--my", ((ty - r.top) / r.height * 100).toFixed(2) + "%");
        torchEl.classList.add("lit");
      });
    }, { passive: true });
  }
  // Script errors, without personal data, at most 3 a visit.
  var errs = 0;
  addEventListener("error", function (e) { if (errs++ < 3) track("error", { message: String(e.message || "").slice(0, 100), line: e.lineno || 0 }); });
  route();
  if (CW_VS && chap(CW_VS.ch) && released(chap(CW_VS.ch)) && (!location.hash || location.hash === "#/" || location.hash === "#")) { location.hash = "#/ch/" + CW_VS.ch; }
  track("case_week_open", { story: ST.id, day: today(), new_player: NEW_PLAYER, streak: streak(), stories_played: Object.keys(S.past).length + (LIB ? 0 : 1), library: LIB });
  }
})();
