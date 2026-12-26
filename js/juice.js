/*
  LIARHUNT — light, depth and sound for the weekly case and the Daily 5 (js/juice.js)
  An extra layer: it watches what the game already does (a clue pinned, a lie caught, a wrong answer, a stamp) and answers with
  sound and depth. It never changes the game's own code or state, so removing this one script takes it all away.
  "The Snap" (?pic=1) and the ?chain=1 prototype bring their own effects and are left alone.
*/
(function () {
  "use strict";
  if (/[?&](pic=1|chain=1|p=\d+)/.test(location.search) || location.hash === "#/pic" || location.hash === "#/chain") return;
  var app = document.getElementById("app"); if (!app || !window.MutationObserver) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var scene = null, sceneImg = null;
  // Covers with a hand-made depth map (tools/build-depth.py). Any other cover gets a plain stage-floor depth.
  var DEPTH = { "last-will/cover-wide": "last-will-wide", "last-will/cover-tall": "last-will-tall", "whiteout/cover-wide": "whiteout-shed" };

  function add(tag, a) { var e = document.createElement(tag); for (var k in a) e[k] = a[k]; document.head.appendChild(e); return e; }
  add("link", { rel: "stylesheet", href: "css/juice.css" });
  function S() { return window.LH_SFX; }

  /* ---------- the cover becomes a lit scene ---------- */
  function cover() {
    var img = document.querySelector(".hero picture img");
    if (img === sceneImg || !window.LH_SCENE3D) return;
    if (scene) scene.destroy();
    scene = null; sceneImg = img; if (!img) return;
    function mount() {
      if (sceneImg !== img || !img.isConnected) return;
      var m = /story\/([\w-]+\/cover-(?:wide|tall))/.exec(img.currentSrc || img.src) || [], d = DEPTH[m[1]];
      scene = window.LH_SCENE3D.mount(img, {
        depth: d ? "assets/story/depth/" + d + ".png" : "", weather: /^whiteout/.test(m[1] || "") ? "snow" : "dust", amp: 0.03,
        pos: function () { var p = getComputedStyle(img).objectPosition.split(" "); return [parseFloat(p[0]) / 100, parseFloat(p[1]) / 100]; }
      });
    }
    if (img.complete) mount(); else img.addEventListener("load", mount, { once: true });
  }
  // Turning a phone swaps the wide picture for the tall one: rebuild the scene from the new file.
  if (window.matchMedia) matchMedia("(max-width: 700px)").addEventListener("change", function () { sceneImg = null; setTimeout(cover, 400); });

  /* ---------- cards you can tilt ---------- */
  var CARDS = ".today-card, .pick-card, .case-card, .past, .day", held = null;
  if (fine && !reduce) document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(CARDS);
    if (held && held !== el) { held.style.removeProperty("--rx"); held.style.removeProperty("--ry"); held.classList.remove("tilting"); held = null; }
    if (!el) return;
    if (held !== el) { held = el; el.classList.add("tilting"); if (S()) S().hover(); }
    var b = el.getBoundingClientRect(), k = Math.min(7, 1700 / b.width);
    el.style.setProperty("--ry", (((e.clientX - b.left) / b.width - 0.5) * 2 * k).toFixed(2) + "deg");
    el.style.setProperty("--rx", ((0.5 - (e.clientY - b.top) / b.height) * 2 * k * 0.7).toFixed(2) + "deg");
  }, { passive: true });

  /* ---------- sound button in the top bar ---------- */
  var ON = '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/>', OFF = '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>';
  function dress(b) {
    var m = S() ? S().isMuted() : stored();
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (m ? OFF : ON) + "</svg>";
    b.setAttribute("aria-label", m ? "Turn sound on" : "Turn sound off"); b.title = b.getAttribute("aria-label");
  }
  function stored() { try { return localStorage.getItem("liarhunt:mute") === "1"; } catch (e) { return false; } }
  function soundButton() {
    var bar = app.querySelector(".bar-in"); if (!bar || bar.querySelector(".snd")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "iconbtn snd"; dress(b); bar.appendChild(b);
    b.addEventListener("click", function (e) { e.stopPropagation(); if (S()) { S().toggleMute(); dress(b); } });
  }
  function room() { if (S()) S().ambience(app.querySelector(".hero") || /^#\/ch\//.test(location.hash) ? "study" : ""); }

  /* ---------- "Pick your case": each card gets a picture ---------- */
  // This week's case shows its cover; the Daily 5 shows five evidence tags on one red string.
  function pickArt() {
    var cards = app.querySelectorAll(".pick-card"), img = document.querySelector(".hero picture img");
    if (cards.length < 2 || cards[0].querySelector(".pick-art") || !img) return;
    var a = document.createElement("div"); a.className = "pick-art"; a.setAttribute("aria-hidden", "true");
    var i = new Image(); i.alt = ""; i.decoding = "async"; i.src = (img.getAttribute("src") || "").replace(/(-sm)?\.webp$/, "-sm.webp"); a.appendChild(i);
    cards[0].insertBefore(a, cards[0].firstChild);
    var y = [58, 40, 62, 38, 54], tilt = [-7, 5, -3, 8, -5], tags = "", line = "";
    y.forEach(function (h, k) {
      var x = 44 + k * 78; line += (k ? " Q " + (x - 39) + " " + ((h + y[k - 1]) / 2 + 13) + " " : "M ") + x + " " + h;
      tags += '<g transform="translate(' + x + " " + h + ") rotate(" + tilt[k] + ')"><rect x="-25" y="-4" width="50" height="62" rx="2" fill="#0b0f1b" opacity=".45" transform="translate(4 5)"/><rect x="-25" y="-4" width="50" height="62" rx="2" fill="#f6f1e4" stroke="#10131c" stroke-width="2.5"/><text x="0" y="46" text-anchor="middle" fill="#10131c">' + (k + 1) + "</text></g>";
    });
    var pins = y.map(function (h, k) { return '<circle cx="' + (44 + k * 78) + '" cy="' + h + '" r="5.5" fill="#d62f33" stroke="#7c0f14" stroke-width="1.5"/>'; }).join("");
    var b = document.createElement("div"); b.className = "pick-art tags"; b.setAttribute("aria-hidden", "true");
    b.innerHTML = '<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid meet">' + tags + '<path d="' + line + '" fill="none" stroke="#7c0f14" stroke-width="5"/><path d="' + line + '" fill="none" stroke="#e6383b" stroke-width="3"/>' + pins + "</svg>";
    cards[1].insertBefore(b, cards[1].firstChild);
  }

  /* ---------- what the game does, heard ---------- */
  var last = {};
  function say(name, arg) { var n = Date.now(); if (!S() || n - (last[name] || 0) < 180) return; last[name] = n; S()[name](arg); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("a[href], button, summary"); if (!t || t.classList.contains("snd") || !S()) return;
    if (t.matches('.btn.red[href^="#/ch/"]')) say("logo");             // opening a chapter: the LiarHunt signature
    else if (t.matches('[data-act="drawer"]')) say("flip");
    else if (t.matches('[href^="#/"]')) say("paper");
    else say("tap");
  }, true);
  function has(n, sel) { return n.nodeType === 1 && (n.matches(sel) ? n : n.querySelector(sel)); }
  var ready = false;
  new MutationObserver(function (list) {
    var fresh = false;
    list.forEach(function (m) {
      if (m.type === "attributes") {
        var c = m.target.classList, was = " " + (m.oldValue || "") + " ";
        function now(k) { return c.contains(k) && was.indexOf(" " + k + " ") < 0; }
        if (now("shake")) say("miss");
        if (now("bump")) { say("lock"); say("chime", 0); }
        if (now("hit")) say("lock");
        if (now("caught") && c.contains("person")) { say("snap"); say("chime", 2); }
        if (now("miss")) say("miss");
        return;
      }
      fresh = true;
      if (ready) for (var i = 0; i < m.addedNodes.length; i++) {
        var n = m.addedNodes[i];
        if (has(n, ".stamp.fresh")) say("stamp", true);
        if (has(n, ".person.caught") && has(n, ".confession")) say("snap");
      }
    });
    if (fresh) dressPage();
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  // The debrief opens when a chapter is closed: the win, then the scraps.
  var deb = document.getElementById("debrief");
  if (deb) new MutationObserver(function () { if (deb.open) { say("fanfare", 5); if (window.LH_STRING) window.LH_STRING.confetti(); } }).observe(deb, { attributes: true, attributeFilter: ["open"] });

  var queued = false;
  function dressPage() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; soundButton(); pickArt(); cover(); room(); }); }
  dressPage();

  // Extras load after the page has settled, so they never slow the first view.
  function extras() {
    var left = 4;
    ["js/sfx-map.js", "js/sfx.js", "js/stringfx.js", "js/scene3d.js"].forEach(function (src) {
      add("script", { src: src, async: true, onload: function () { if (!--left) { ready = true; dressPage(); } } });
    });
  }
  function soon() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(extras, { timeout: 1500 }); }
  if (document.readyState === "complete") soon(); else addEventListener("load", soon);
})();
