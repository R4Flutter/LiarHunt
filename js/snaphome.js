/*
  LIARHUNT — everything under the game (js/snaphome.js)
  The game is the first screen (js/picdaily.js); these sections follow it, made from the kit in js/sections.js. The game calls
  LH_HOME.render(box, game) and gives it: day, dayData, run, runs, points, done, medal, tier, streak, next, play, share, icons.
  An unplayed picture is never shown sharp here: its speed bonus starts when the player opens it.
*/
(function () {
  "use strict";
  var A = "assets/story/", G = null;
  var CAST = ["crown-job/elena", "last-call/calvin", "whiteout/dale", "last-call/june", "crown-job/noah", "whiteout/nora", "last-call/kiko", "crown-job/ravi", "last-call/delphine", "whiteout/marcus", "crown-job/maya", "whiteout/eli"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pts(n) { return Math.round(n || 0).toLocaleString("en-US"); }
  function sfx() { return window.LH_SFX; }
  function nameOf(p) { p = p.split("/")[1]; return p.charAt(0).toUpperCase() + p.slice(1); }
  function face(p, caught, big) { return A + p + (caught ? "-caught" : "") + (big ? "" : "-sm") + ".webp"; }
  var kept = {};

  /* ---------- reusable pieces ---------- */
  function section(id, title, sub, body, cls) {
    return '<section class="lh-sec ' + (cls || "") + '" id="' + id + '" data-scene aria-labelledby="' + id + '-h"><div class="lh-wrap"><header class="lh-head" data-rise><h2 id="' + id + '-h">' + title + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</header>" + body + "</div></section>";
  }
  function button(label, act, kind) { return '<button type="button" class="pd-btn ' + (kind || "red") + '" data-h="' + act + '">' + (kind === "wa" ? G.icons.whatsapp : "") + '<span>' + label + "</span>" + (kind ? "" : G.icons.arrow) + "</button>"; }

  /* ---------- how it works ---------- */
  function how() {
    var s = [
      ["Look", "Three people each say one thing about the picture.", '<div class="st-room"><i class="lens"></i></div>'],
      ["Pull", "One of them is lying. Drag the red string from their face to the proof.", '<div class="st-room st-pull"><img src="' + face("last-call/june") + '" alt="" loading="lazy"><svg viewBox="0 0 300 200" aria-hidden="true"><path class="s" pathLength="1" d="M84 142 Q 158 196 240 86"/><path pathLength="1" d="M84 142 Q 158 196 240 86"/><circle cx="84" cy="142" r="8"/><circle class="e" cx="240" cy="86" r="8"/></svg></div>'],
      ["Snap", "Get it right and the lie tears in half. Faster is worth more.", '<div class="st-snap"><img src="' + face("last-call/june", 1) + '" alt="" loading="lazy"><p class="q l">&ldquo;The camera was off.&rdquo;</p><p class="q r" aria-hidden="true">&ldquo;The camera was off.&rdquo;</p><b>LIAR</b></div>']
    ].map(function (x, i) { return '<li class="lh-card" data-rise data-tilt="7" style="--i:' + i + '"><div class="st">' + x[2] + "</div><h3>" + x[0] + "</h3><p>" + x[1] + "</p></li>"; }).join("");
    return section("how", "Look. Pull. Snap.", "No reading, no typing, no account. The proof is always in the picture.", '<ol class="steps">' + s + '</ol><svg class="steps-string" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path data-p d="M-10 30 Q 160 150 380 66 T 800 70 T 1210 20"/></svg>');
  }

  /* ---------- the rack of pictures ---------- */
  function rack() {
    var items = [G.day - 2, G.day - 1, G.day].filter(function (n) { return n > 0; }).map(function (n) {
      var d = G.dayData(n), r = G.run(n), done = G.done(r), when = n === G.day ? "Today" : G.date(n);
      return '<button type="button" class="print' + (done ? " done" : "") + (n === G.day ? " today" : "") + '" data-h="day" data-n="' + n + '" aria-label="' + when + ", " + esc(d.title) + (done ? ", solved, " + pts(G.points(r)) + " points" : ", play") + '">' +
        '<span class="pic"><img src="' + d.scene + '" alt="" loading="lazy">' + (done ? "" : '<b class="go">Play</b>') + "</span>" +
        '<span class="cap"><b>' + esc(d.title) + "</b><small>" + when + "</small>" + (done ? '<em class="' + G.tier(G.points(r)) + '">' + pts(G.points(r)) + "</em>" : "") + "</span></button>";
    });
    items.push('<div class="print locked"><span class="pic"><img src="' + G.dayData(G.day + 1).scene + '" alt="" loading="lazy"><b class="lock">' + G.next() + '</b></span><span class="cap"><b>Tomorrow</b><small>Sealed until midnight UTC</small></span></div>');
    return section("pictures", "A new picture every day", "Missed one? It stays on the rack.", '<div class="rack" data-flow tabindex="0" role="group" aria-label="Pictures">' + items.join("") + "</div>", "dark wide");
  }

  /* ---------- the cast ---------- */
  function cast() {
    function card(p, i) {
      return '<button type="button" class="mug" data-flip aria-pressed="false" aria-label="' + nameOf(p) + '" style="--i:' + (i % 6) + '"><span class="mug-in"><span class="f"><img src="' + face(p) + '" alt="" loading="lazy"><b>' + nameOf(p) + '</b></span><span class="k"><img src="' + face(p, 1) + '" alt="" loading="lazy"><b>Liar</b></span></span></button>';
    }
    return section("cast", "Everybody looks innocent", "One in three isn&rsquo;t. Tap a face to see it crack.",
      '<div class="wall"><div class="mugs" data-slide="150">' + CAST.slice(0, 6).map(card).join("") + '</div><div class="mugs" data-slide="-150">' + CAST.slice(6).map(card).join("") + "</div></div>", "wide");
  }

  /* ---------- your file ---------- */
  function record() {
    var n = 0, best = 0, won = { gold: 0, silver: 0, bronze: 0, iron: 0 }, runs = G.runs();
    Object.keys(runs).forEach(function (k) { if (!G.done(runs[k])) return; var p = G.points(runs[k]); n++; best = Math.max(best, p); won[G.tier(p)]++; });
    var T = [["gold", 4600, "Cold read"], ["silver", 3800, "Sharp eye"], ["bronze", 2800, "Solid"], ["iron", 0, "On the case"]];
    return section("file", n ? "Your case file" : "Four medals to win", n ? "" : "Score 4,600 or more for the gold one. Fast and right beats slow and right.",
      (n ? '<dl class="nums" data-rise><div><dt>Day streak</dt><dd data-count="' + G.streak() + '">0</dd></div><div><dt>Best score</dt><dd data-count="' + best + '">0</dd></div><div><dt>Pictures solved</dt><dd data-count="' + n + '">0</dd></div></dl>' : "") +
      '<ul class="medals">' + T.map(function (t, i) { return '<li data-rise style="--i:' + i + '" class="' + (won[t[0]] ? "won" : "yet") + '">' + G.medal(t[1]) + "<b>" + t[2] + "</b><small>" + (won[t[0]] ? "Won " + won[t[0]] + (won[t[0]] > 1 ? " times" : " time") : t[1] ? pts(t[1]) + " points" : "Finish a picture") + "</small></li>"; }).join("") + "</ul>", "dark");
  }

  /* ---------- challenge ---------- */
  function challenge() {
    var r = G.run(G.day), done = G.done(r);
    function mini(p, score, who, grid) { return '<div class="duel-card"><span class="ph"><img src="' + face(p) + '" alt="" loading="lazy"></span><b>' + score + "</b><small>" + who + '</small>' + window.LH_THREAD.svg(grid, -1) + "</div>"; }
    return section("challenge", "Think you&rsquo;re the sharp one?", "Send your score. They get the same picture and the same five lies.",
      '<div class="duel" data-rise><div data-depth="26">' + mini("whiteout/eli", done ? pts(G.points(r)) : "4,120", done ? "You" : "You, maybe", done ? r.grid : "ggygf") + '</div><strong aria-hidden="true">VS</strong><div data-depth="-26">' + mini("crown-job/elena", "?", "Your friend", "") + "</div></div>" +
      '<p class="center">' + (done ? button("Challenge on WhatsApp", "share", "wa") : button("Set the score", "play")) + "</p>");
  }

  function foot() {
    return '<footer class="lh-foot" data-scene><div class="lh-wrap"><p class="sign" data-depth="30">Trust no one.</p><p>' + (G.done(G.run(G.day)) ? "Next picture in " + G.next() + "." : "Today&rsquo;s picture is waiting.") + '</p><p class="links"><a href="how-to-play.html">How to play</a> &middot; <a href="guides.html">Guides</a> &middot; <a href="about.html">About</a> &middot; <a href="privacy.html">Privacy</a></p></div></footer>';
  }

  // The FAQ is written in index.html for crawlers; keep its words before the game takes over the page.
  function keep() { var ab = document.getElementById("about"); if (ab) kept.about = ab.innerHTML; }
  function render(box, game) {
    G = game;
    box.className = "lh-home";
    box.innerHTML = window.LH_BOARD.section(G) + how() + rack() + cast() + record() + challenge() +
      '<section class="lh-sec dark" id="faq" data-scene><div class="lh-wrap lh-about" data-rise>' + (kept.about || "") + "</div></section>" + foot();
    var rackEl = box.querySelector(".rack"), t = box.querySelector(".print.today");
    if (rackEl && t) rackEl.scrollLeft = t.offsetLeft + t.offsetWidth / 2 - rackEl.clientWidth / 2;
    window.LH_SECTIONS.scan(box);
    window.LH_BOARD.start(G);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-h]"); if (!b || !G) return;
    var act = b.getAttribute("data-h");
    if (act === "play" || act === "day") {
      var c = b.getBoundingClientRect(), n = act === "day" ? +b.getAttribute("data-n") : G.day;
      if (sfx()) sfx().logo();
      window.LH_SECTIONS.wipe(c.left + c.width / 2, c.top + c.height / 2, function () { G.play(n); });
    } else if (act === "share") { if (sfx()) sfx().tap(); G.share(b); }
  });
  window.LH_HOME = { render: render, keep: keep };
})();
