/*
  LIARHUNT — today's top 10 (js/board.js)
  Real players only: names and scores come from the server (worker/index.js, "board"). Nothing is ever made up to fill it.
  A player joins by typing a nickname on the result card; it is kept on this device and used again tomorrow.
    LH_BOARD.section(G)          the section's HTML (js/snaphome.js puts it first under the game)
    LH_BOARD.start(G)            fills it, and keeps it fresh while it is on screen
    LH_BOARD.join(el, G, run)    the "put your name up" line on the result page
*/
(function () {
  "use strict";
  var KEY = "liarhunt:name", G = null, data = null, state = "load", at = 0, box = null, run = null, note = "", edit = false, busy = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function num(n) { return Math.round(n || 0).toLocaleString("en-US"); }
  function saved() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function keep(n) { try { if (n) localStorage.setItem(KEY, n); else localStorage.removeItem(KEY); } catch (e) {} }
  function sfx() { return window.LH_SFX || {}; }
  function nth(n) { var t = n % 100, s = t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"; return num(n) + s; }

  function section(g) {
    G = g;
    return '<section class="lh-sec bd" id="board" data-scene aria-labelledby="board-h"><div class="lh-wrap"><header class="lh-head" data-rise><h2 id="board-h">Today&rsquo;s top 10</h2><p>The sharpest eyes on today&rsquo;s picture. A new board opens in ' + g.next() + '.</p></header><div id="bd-list" aria-live="polite">' + list() + "</div></div></section>";
  }
  function start(g) {
    G = g;
    var el = document.getElementById("board"); if (!el) return;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[0].isIntersecting && Date.now() - at > 45000) load(); }, { rootMargin: "300px" }).observe(el); else load();
    paint();
  }
  function api(body) { return window.LH_API ? window.LH_API.post("board", Object.assign({ n: G.day }, body || {})) : Promise.resolve(null); }
  function take(d) { at = Date.now(); if (d && d.top) { data = d; state = "ok"; } else if (!data) state = "off"; paint(); return d; }
  function load() { at = Date.now(); return api().then(take); }

  /* ---------- the board ---------- */
  function step(i) {
    var r = data.top[i], medal = [4600, 3800, 2800][i];
    return '<li class="pod p' + (i + 1) + (r ? "" : " open") + (r && r.me ? " me" : "") + '"><div class="pod-c">' + G.medal(medal) + "<b>" + (r ? esc(r.name) : "Open") + "</b>" +
      (r ? "<strong>" + num(r.pts) + "</strong>" + window.LH_THREAD.svg(r.grid, -1) + "<small>" + G.fmt(r.secs) + "</small>" : "<small>" + ["First place is free", "Second is free", "Third is free"][i] + "</small>") +
      '</div><span class="pod-b" aria-hidden="true">' + (i + 1) + "</span></li>";
  }
  function list() {
    if (state === "load") return '<div class="bd-wait"><i></i><i></i><i></i></div>';
    if (state === "off") return '<div class="bd-off"><p>The board didn&rsquo;t load. Your score is safe on this device.</p><button type="button" class="pd-btn light" data-bd="again"><span>Try again</span></button></div>';
    var rows = "";
    for (var i = 3; i < 10; i++) {
      var r = data.top[i]; if (!r && i > Math.max(4, data.top.length)) break;
      rows += '<li class="' + (r ? (r.me ? "me" : "") : "open") + '" style="--i:' + (i - 3) + '"><span class="n">' + (i + 1) + "</span>" + (r ? "<b>" + esc(r.name) + (r.me ? " <i>you</i>" : "") + "</b>" + window.LH_THREAD.svg(r.grid, -1) + '<span class="t">' + G.fmt(r.secs) + "</span><strong>" + num(r.pts) + "</strong>" : "<b>Open place</b>") + "</li>";
    }
    var me = data.me, tail = me && me.rank > 10 ? '<p class="bd-me">You are <b>' + nth(me.rank) + "</b> of " + num(data.total) + " with " + num(me.pts) + ".</p>" : "";
    var go = me ? "" : G.done(G.run(G.day)) ? button("Put my name up", "focus") : button("Play for a place", "play");
    return '<ol class="podium">' + step(1) + step(0) + step(2) + '</ol><ol class="bd-rows" start="4">' + rows + "</ol>" + tail + (go ? '<p class="center">' + go + "</p>" : "");
  }
  function button(t, a) { return '<button type="button" class="pd-btn red" data-bd="' + a + '"><span>' + t + "</span></button>"; }

  /* ---------- the line on the result page ---------- */
  function join(el, g, r) { G = g; box = el; run = r; note = ""; edit = false; paint(); if (Date.now() - at > 20000) load().then(auto); else auto(); }
  // A known player goes straight up; a new one is asked for a name.
  function auto() { if (run && saved() && state === "ok" && !data.me) send(saved()); }
  function send(name) {
    if (busy || !run) return; busy = true; note = ""; paint();
    return api({ name: name, pts: G.points(run), secs: Math.round(run.t), grid: run.grid }).then(function (d) {
      busy = false;
      if (!d) note = "No connection to the board. Try again in a moment.";
      else if (d.error === "name") { note = "Pick another name: 2 to 16 letters or numbers, nothing rude."; edit = true; }
      else if (d.error === "replay") note = "Only your first try of the day counts.";
      else if (d.me) { keep(d.me.name); edit = false; if (sfx().join) sfx().join(); if (d.me.rank <= 3 && window.LH_STRING) window.LH_STRING.confetti(); }
      take(d);
    });
  }
  function joinHtml() {
    if (state === "load") return '<p class="jn-l">Checking today&rsquo;s board</p>';
    if (state === "off") return note ? '<p class="jn-l">' + note + "</p>" : "";
    var me = data.me;
    if (me && !edit) return '<div class="jn-r"><span class="jn-n">' + nth(me.rank) + '</span><p><b>' + esc(me.name) + "</b>of " + num(data.total) + (data.total === 1 ? " player" : " players") + ' today <button type="button" class="jn-x" data-bd="rename">Change name</button></p><button type="button" class="pd-btn light sm" data-bd="see"><span>Top 10</span></button></div>';
    var better = data.top.filter(function (r) { return r.pts > G.points(run) || (r.pts === G.points(run) && r.secs <= run.t); }).length, spot = better + 1;
    return '<form class="jn-f" data-bd="form"><label for="jn-i">' + (me ? "Your name on the board" : spot <= 10 ? "That&rsquo;s " + nth(spot) + " place today. What name goes up?" : "Put your name on today&rsquo;s board") + '</label><div><input id="jn-i" name="n" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="A nickname" value="' + esc(saved()) + '" aria-describedby="jn-t"><button class="pd-btn red sm" type="submit"' + (busy ? " disabled" : "") + "><span>" + (busy ? "Pinning" : "Pin it up") + '</span></button></div><p id="jn-t" class="' + (note ? "bad" : "") + '">' + (note || "Everyone can see it, so don&rsquo;t use your full name.") + (me ? ' <button type="button" class="jn-x" data-bd="leave">Take me off</button>' : "") + "</p></form>";
  }
  function paint() {
    var l = document.getElementById("bd-list"); if (l && G) l.innerHTML = list();
    if (box && box.isConnected && run) { var had = document.activeElement && document.activeElement.id === "jn-i", v = had ? document.activeElement.value : null; box.innerHTML = joinHtml(); var i = document.getElementById("jn-i"); if (i && had) { i.value = v; i.focus(); } }
  }
  document.addEventListener("submit", function (e) { if (!e.target.matches('[data-bd="form"]')) return; e.preventDefault(); var v = e.target.elements.n.value.trim(); if (v) send(v); else document.getElementById("jn-i").focus(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-bd]"); if (!b) return;
    var a = b.getAttribute("data-bd"), calm = window.LH_SECTIONS && window.LH_SECTIONS.reduced ? "auto" : "smooth"; if (sfx().tap) sfx().tap();
    if (a === "again") { state = "load"; paint(); load(); }
    else if (a === "play") G.play(G.day);
    else if (a === "see") document.getElementById("board").scrollIntoView({ behavior: calm });
    else if (a === "focus") { scrollTo({ top: 0, behavior: calm }); setTimeout(function () { var i = document.getElementById("jn-i"); if (i) i.focus({ preventScroll: true }); }, 500); }
    else if (a === "rename") { edit = true; paint(); document.getElementById("jn-i").focus(); }
    else if (a === "leave") { api({ remove: true }).then(function (d) { keep(""); edit = false; take(d); }); }
  });
  window.LH_BOARD = { section: section, start: start, join: join };
})();
