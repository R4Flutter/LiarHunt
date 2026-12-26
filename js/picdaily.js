/*
  LIARHUNT — Picture Daily 5 prototype (js/picdaily.js)
  Activated ONLY when ?pic=1 (or a /c/p* challenge / ?p=... link) is present,
  so the live home page stays untouched until the 5-stranger test passes.

  Core loop (zero guessing, ~20 words per case):
    1) Look at the illustrated noir scene + 3 comic suspect faces
    2) Tap the suspect who is lying
    3) Tap the exact spot IN the picture that proves their lie (magnifier loupe!)
    → Portrait flips to *-caught.webp, red LIAR stamp slams down with SFX!

  Uses 100% existing, visually-verified art from assets/story/ (0 new image credits).
*/
(function () {
  "use strict";

  var qs = new URLSearchParams(location.search);
  var ACTIVE = qs.get("pic") === "1" || !!qs.get("p") || location.hash === "#/pic";
  if (!ACTIVE) return;

  var LAUNCH = ((window.WL_CONFIG || {}).launchDate) || "2026-10-26";
  var SAVE_KEY = "liarhunt:picdaily:v1";
  var API = window.LH_API || { post: function () { return Promise.resolve(null); }, MIN: 20 };

  /* ---------- UTC global day sync (everyone sees the same picture!) ---------- */
  function utcISO(d) { return d.toISOString().slice(0, 10); }
  function todayUTC() { return utcISO(new Date()); }
  function dayNumber(dateISO) {
    var p = dateISO.split("-"), l = LAUNCH.split("-");
    return Math.max(1, Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(+l[0], +l[1] - 1, +l[2])) / 864e5) + 1);
  }
  function NO() { return +qs.get("p") || dayNumber(todayUTC()); }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) {} }
  function sfx() { return window.LH_SFX || { tap: function () {}, paper: function () {}, lock: function () {}, stamp: function () {}, objection: function () {}, miss: function () {}, fanfare: function () {}, isMuted: function () { return false; }, toggleMute: function () { return true; } }; }

  /* ---------- 2 verified 5-case sets (10 pixel-checked visual puzzles, 0 new art!) ---------- */
  var SETS = [
    [
      {
        title: "The Snowcat Shed",
        level: "Warm-up",
        scene: "assets/story/whiteout/cover-wide-sm.webp",
        sceneFull: "assets/story/whiteout/cover-wide.webp",
        ratio: "16",
        trap: false,
        suspects: [
          { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Bolt cutters were on the step." },
          { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "The shed was completely empty." },
          { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "Smoke poured from the vent." }
        ],
        liar: 1,
        proof: { x: 75, y: 54, r: 17, label: "the snowcat inside the shed" },
        why: "Brooke said the shed was empty — the snowcat is parked right inside the open doorway.",
        altText: [
          "A wooden shed in deep snow. Smoke pours from a side vent pipe.",
          "Bolt cutters, an open padlock, and a red beanie rest on the concrete step.",
          "Inside the open doorway sits a large snowcat."
        ]
      },
      {
        title: "The Boot Room",
        level: "Sharp",
        scene: "assets/story/whiteout/boot-room-sm.webp",
        sceneFull: "assets/story/whiteout/boot-room.webp",
        ratio: "sq",
        trap: false,
        suspects: [
          { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "Snow fell outside the door." },
          { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Wet puddles soaked the mats." },
          { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "The door reader light was off." }
        ],
        liar: 2,
        proof: { x: 86, y: 42, r: 11, label: "the glowing red card reader" },
        why: "Marcus claimed the reader light was off — it's glowing bright red right beside the door.",
        altText: [
          "Snow falls outside the cabin door's window at night.",
          "Muddy puddles soak the rubber floor mats in front of the shelves.",
          "On the right side of the door, the card reader glows bright red."
        ]
      },
      {
        title: "The Alley Camera",
        level: "Trap",
        scene: "assets/story/last-call/cctv-alley-sm.webp",
        sceneFull: "assets/story/last-call/cctv-alley.webp",
        ratio: "16",
        trap: true,
        suspects: [
          { name: "Calvin", img: "assets/story/last-call/calvin-sm.webp", caught: "assets/story/last-call/calvin-caught.webp", says: "One drink sat on his tray." },
          { name: "Tommy",  img: "assets/story/last-call/tommy-sm.webp",  caught: "assets/story/last-call/tommy-caught.webp",  says: "Nobody else was in the alley." },
          { name: "Kiko",   img: "assets/story/last-call/kiko-sm.webp",   caught: "assets/story/last-call/kiko-caught.webp",   says: "A puddle pooled by the bins." }
        ],
        liar: 1,
        proof: { x: 42, y: 39, r: 11, label: "the smoker in the shadows" },
        why: "Most eyes lock onto the waiter up front — Tommy lied: a man is smoking against the far brick wall.",
        altText: [
          "Night-vision CCTV shows a waiter carrying a tray with one glass toward the alley door.",
          "Trash cans, wooden crates, and a puddle sit along the left brick wall.",
          "Further back in the shadow, a second man leans against the wall smoking a cigarette."
        ]
      },
      {
        title: "The Dressing Room",
        level: "Closer look",
        scene: "assets/story/last-call/dressing-room-sm.webp",
        sceneFull: "assets/story/last-call/dressing-room.webp",
        ratio: "sq",
        trap: true,
        suspects: [
          { name: "Delphine", img: "assets/story/last-call/delphine-sm.webp", caught: "assets/story/last-call/delphine-caught.webp", says: "The pill box was shut tight." },
          { name: "June",     img: "assets/story/last-call/june-sm.webp",     caught: "assets/story/last-call/june-caught.webp",     says: "An envelope sat in the bin." },
          { name: "Tommy",    img: "assets/story/last-call/tommy-sm.webp",    caught: "assets/story/last-call/tommy-caught.webp",    says: "A red petal lay on the floor." }
        ],
        liar: 0,
        proof: { x: 22, y: 58, r: 12, label: "the open pill box lid" },
        why: "The bright red petal pulls your eye down — Delphine lied: one lid on the pill organizer is flipped wide open.",
        altText: [
          "On the vanity desk, a weekly pill organizer has one compartment lid flipped open.",
          "A white envelope sticks out of the small waste bin beneath the desk.",
          "A single bright red petal lies on the wooden floorboards."
        ]
      },
      {
        title: "The Study",
        level: "Finale",
        scene: "assets/story/last-will/cover-wide-sm.webp",
        sceneFull: "assets/story/last-will/cover-wide.webp",
        ratio: "16",
        trap: false,
        suspects: [
          { name: "Bee",    img: "assets/story/last-will/bee-sm.webp",    caught: "assets/story/last-will/bee-caught.webp",    says: "Rain hit the garden doors." },
          { name: "Grant",  img: "assets/story/last-will/grant-sm.webp",  caught: "assets/story/last-will/grant-caught.webp",  says: "A paper lay beside the fire." },
          { name: "Hollis", img: "assets/story/last-will/hollis-sm.webp", caught: "assets/story/last-will/hollis-caught.webp", says: "I locked up and kept the key." }
        ],
        liar: 2,
        proof: { x: 50, y: 87, r: 10, label: "the key still in the drawer lock" },
        why: "Hollis swore he took the key — the little brass key is still sitting right in the desk drawer lock.",
        altText: [
          "Rain streaks down the tall glass garden doors behind a decorated Christmas tree.",
          "A charred sheet of paper lies on the hearth right beside a burning fireplace.",
          "On the mahogany desk, a brass key is still sitting in the middle drawer lock."
        ]
      }
    ],
    [
      {
        title: "The Vault",
        level: "Warm-up",
        scene: "assets/story/crown-job/cover-wide-sm.webp",
        sceneFull: "assets/story/crown-job/cover-wide.webp",
        ratio: "16",
        trap: false,
        suspects: [
          { name: "Noah",   img: "assets/story/crown-job/noah-sm.webp",   caught: "assets/story/crown-job/noah-caught.webp",   says: "The red pillow is empty." },
          { name: "Victor", img: "assets/story/crown-job/victor-sm.webp", caught: "assets/story/crown-job/victor-caught.webp", says: "The vault door stayed shut." },
          { name: "Elena",  img: "assets/story/crown-job/elena-sm.webp",  caught: "assets/story/crown-job/elena-caught.webp",  says: "One light shines on the case." }
        ],
        liar: 1,
        proof: { x: 83, y: 49, r: 17, label: "the wide-open vault door" },
        why: "Victor claimed the vault door stayed shut — the massive steel door is swung wide open.",
        altText: [
          "A spotlight shines directly down onto a glass display case holding an empty red pillow.",
          "Behind the pedestal, the thick steel vault door stands swung wide open."
        ]
      },
      {
        title: "The Dining Room",
        level: "Sharp",
        scene: "assets/story/last-will/dining-sm.webp",
        sceneFull: "assets/story/last-will/dining.webp",
        ratio: "sq",
        trap: false,
        suspects: [
          { name: "Tess",  img: "assets/story/last-will/tess-sm.webp",  caught: "assets/story/last-will/tess-caught.webp",  says: "A coat hung on the head chair." },
          { name: "Bee",   img: "assets/story/last-will/bee-sm.webp",   caught: "assets/story/last-will/bee-caught.webp",   says: "Rain streaked the window." },
          { name: "Grant", img: "assets/story/last-will/grant-sm.webp", caught: "assets/story/last-will/grant-caught.webp", says: "Nobody touched the pecan pie." }
        ],
        liar: 2,
        proof: { x: 54, y: 61, r: 12, label: "the missing slice of pie" },
        why: "Grant claimed the pie was untouched — a clean slice is already cut out of it.",
        altText: [
          "Rain streaks the tall dining-room window; a tweed coat is draped over the head chair.",
          "Four red Christmas crackers sit on the table beside a pecan pie with one slice missing."
        ]
      },
      {
        title: "The Interrogation Room",
        level: "Trap",
        scene: "assets/story/crown-job/room-sm.webp",
        sceneFull: "assets/story/crown-job/room.webp",
        ratio: "sq",
        trap: true,
        suspects: [
          { name: "Maya",  img: "assets/story/crown-job/maya-sm.webp",  caught: "assets/story/crown-job/maya-caught.webp",  says: "Three chairs sat at the table." },
          { name: "Ravi",  img: "assets/story/crown-job/ravi-sm.webp",  caught: "assets/story/crown-job/ravi-caught.webp",  says: "The recorder light was off." },
          { name: "Noah",  img: "assets/story/crown-job/noah-sm.webp",  caught: "assets/story/crown-job/noah-caught.webp",  says: "The overhead lamp was on." }
        ],
        liar: 1,
        proof: { x: 81, y: 23, r: 11, label: "the red recording light" },
        why: "Under the glaring lamp cone, Ravi hoped you'd miss the wall speaker — its red recording light is on.",
        altText: [
          "Three metal folding chairs surround a bare table beneath a glowing overhead lamp.",
          "Above the observation glass, the wall speaker box has a bright red indicator light switched on."
        ]
      },
      {
        title: "The Cabin Room",
        level: "Closer look",
        scene: "assets/story/whiteout/room-sm.webp",
        sceneFull: "assets/story/whiteout/room.webp",
        ratio: "sq",
        trap: false,
        suspects: [
          { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "Socks dried on the radiator." },
          { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "The charger wasn't plugged in." },
          { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "A red board leaned by the door." }
        ],
        liar: 1,
        proof: { x: 32, y: 50, r: 11, label: "the charger plugged into the wall" },
        why: "The phone end dangles empty, fooling quick eyes — the brick itself IS plugged right into the wall outlet.",
        altText: [
          "A red snowboard leans by the open door, and a pair of socks hangs over the radiator.",
          "Beside the desk, a white charger adapter is plugged into the wall outlet with the cord dangling down."
        ]
      },
      {
        title: "The Cut Lock",
        level: "Finale",
        scene: "assets/story/whiteout/cover-wide-sm.webp",
        sceneFull: "assets/story/whiteout/cover-wide.webp",
        ratio: "16",
        trap: true,
        suspects: [
          { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "The door lock is still hanging." },
          { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "A red beanie sat on the step." },
          { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "The lock on the step is shut." }
        ],
        liar: 2,
        proof: { x: 55, y: 79, r: 10, label: "the open padlock on the step" },
        why: "The closed padlock on the door is the decoy — the padlock sitting on the step is snapped open.",
        altText: [
          "A closed brass padlock hangs on the wooden shed door.",
          "On the concrete step, a red beanie, bolt cutters, and a second padlock sit with its shackle popped open."
        ]
      }
    ]
  ];

  /* ---------- state ---------- */
  var S = { r: {} };
  try { var raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); if (raw && raw.r) S = raw; } catch (e) {}
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
  function runOf(n) { return S.r[n] || (S.r[n] = { grid: "", picks: {}, t: 0, ct: [] }); }
  function isDone(r) { return !!r && r.grid.length >= 5; }
  function scoreOf(r) { return r ? (r.grid.match(/[fg]/g) || []).length : 0; }
  function setOf(n) { return SETS[Math.abs(n) % SETS.length]; }

  // Parse challenge link: ?vs=5-94-fggfg
  var VS = null;
  (function () {
    var m = /^([0-5])-(\d{1,5})(?:-([fgyr]{5}))?$/.exec(qs.get("vs") || "");
    if (m) VS = { score: +m[1], secs: +m[2], grid: m[3] || "" };
  })();

  // Optional direct-case jump from "Ask a friend" stuck link: ?q=0..4
  var START_Q = qs.has("q") && /^[0-4]$/.test(qs.get("q")) ? +qs.get("q") : null;

  var SQ = { f: "⚡", g: "🟩", y: "🟨", r: "🟥" };
  function emojiGrid(g) { return g.split("").map(function (c) { return SQ[c] || "⬜"; }).join(""); }
  function rankOf(r) {
    var sc = scoreOf(r);
    if (sc === 5 && r.t <= 90) return "COLD READ";
    if (sc === 5) return "NO-GUESS PURIST";
    if (sc === 4) return "SHARP";
    if (sc === 3) return "SOLID";
    if (sc === 2) return "SHAKY";
    return "ROOKIE";
  }
  function streak() {
    var d = new Date(), cur = 0;
    for (var i = 0; i < 365; i++) {
      var k = String(dayNumber(utcISO(d)));
      var r = S.r[k];
      if (isDone(r)) cur++;
      else if (i > 0) break;
      d.setUTCDate(d.getUTCDate() - 1);
    }
    return cur;
  }

  /* ---------- inject CSS + helper scripts lazily (0 cost for normal / visits) ---------- */
  function loadCSS(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href;
    document.head.appendChild(l);
  }
  function loadJS(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement("script");
    s.src = src; s.async = true;
    document.head.appendChild(s);
  }
  loadCSS("css/picdaily.css");
  loadJS("js/sfx.js");
  loadJS("js/sharecard.js");

  /* ---------- view state ---------- */
  var dayNo = NO();
  var view = { k: 0, phase: "accuse", sel: null, at: Date.now(), showText: false, loupe: null, crowd: null, sent: false };
  var app = document.getElementById("app");
  var clockTimer = null;

  (function initStart() {
    var r = runOf(dayNo);
    if (START_Q != null) { view.k = START_Q; return; }
    if (isDone(r)) view.k = 5;
    else view.k = Math.min(r.grid.length, 4);
  })();

  function liveElapsed() {
    var r = runOf(dayNo);
    var live = view.at && view.k < 5 && view.phase !== "result" ? Math.min(300, (Date.now() - view.at) / 1000) : 0;
    return r.t + live;
  }
  function spend() {
    var r = runOf(dayNo);
    if (view.at && view.phase !== "result") {
      var dt = Math.min(300, (Date.now() - view.at) / 1000);
      r.t += dt;
      r.ct[view.k] = (r.ct[view.k] || 0) + dt;
    }
    view.at = Date.now();
  }

  function startClock() {
    clearInterval(clockTimer);
    clockTimer = setInterval(function () {
      var el = document.getElementById("pd-clock");
      if (!el) return clearInterval(clockTimer);
      el.textContent = fmt(liveElapsed());
    }, 500);
  }

  function renderHeader() {
    var r = runOf(dayNo);
    var dots = [0, 1, 2, 3, 4].map(function (i) {
      var ch = r.grid.charAt(i);
      return '<i class="' + (ch || (i === view.k ? "now" : "")) + '"></i>';
    }).join("");
    return '<header class="pd-bar"><div class="pd-bar-in">' +
      '<a class="pd-brand" href="./" title="Back to main game">LIAR<span>HUNT</span></a>' +
      '<span class="pd-badge">Daily 5 #' + dayNo + "</span>" +
      '<span class="pd-dots" aria-hidden="true">' + dots + "</span>" +
      '<span class="pd-clock" id="pd-clock">' + fmt(liveElapsed()) + "</span>" +
      '<button class="pd-iconbtn" data-pd="mute" aria-label="Toggle sound">' + (sfx().isMuted() ? "🔇" : "🔊") + "</button>" +
      "</div></header>";
  }

  function renderCase() {
    var list = setOf(dayNo), c = list[view.k], r = runOf(dayNo);
    var done = view.phase === "result";
    var res = r.picks[view.k] || null;
    var letter = res ? res.letter : "";

    var vsBar = VS && view.k === 0 && !done
      ? '<div class="pd-vs-banner"><span><b>Friend got ' + VS.score + "/5 in " + fmt(VS.secs) + ".</b> Beat them.</span>" +
        (VS.grid ? '<span class="pd-vs-ghost">' + VS.grid.split("").map(function (ch) { return '<i class="' + ch + '"></i>'; }).join("") + "</span>" : "") + "</div>"
      : "";

    var pill = view.phase === "prove"
      ? "Tap the proof in the picture!"
      : done ? esc(c.proof.label) : esc(c.level);

    var ringHtml = "";
    if (done) {
      ringHtml = '<span class="pd-ring" style="left:' + c.proof.x + "%;top:" + c.proof.y + "%;width:" + (c.proof.r * 2) + '%"></span>';
    }
    var loupeHtml = "";
    if (view.loupe) {
      var L = view.loupe;
      loupeHtml = '<span class="pd-loupe ' + (L.ok ? "hit" : "miss") + '" style="left:' + L.x + "%;top:" + L.y + "%;background-image:url(" + c.scene + ");background-size:260% auto;background-position:" + L.x + "% " + L.y + '%"></span>';
    }

    var cards = c.suspects.map(function (s, i) {
      var cls = "pd-card", stamp = "";
      if (view.phase === "prove" && i === view.sel) cls += " picked";
      if (view.phase === "prove" && i !== view.sel) cls += " out";
      if (done) {
        if (i === c.liar) { cls += " liar"; stamp = '<span class="pd-stamp">LIAR</span>'; }
        else cls += " out";
      }
      var dis = view.phase !== "accuse";
      return '<button class="' + cls + '" data-pd-s="' + i + '"' + (dis ? " disabled" : "") + ' aria-label="' + esc(s.name + ": " + s.says) + '">' +
        '<span class="pd-face"><img class="calm" src="' + s.img + '" alt=""><img class="caught" src="' + s.caught + '" alt="">' + stamp + "</span>" +
        '<span class="pd-name">' + esc(s.name) + '</span><p class="pd-quote">&ldquo;' + esc(s.says) + "&rdquo;</p></button>";
    }).join("");

    var ask = view.phase === "accuse"
      ? 'Who is <em>lying</em>? Look at the picture.'
      : view.phase === "prove"
        ? "Right! Tap the <em>proof</em> in the picture."
        : c.title;

    var verdict = "";
    if (done) {
      var stTxt = letter === "f" ? "⚡ Cold catch!" : letter === "g" ? "Case closed!" : letter === "y" ? "Right liar, missed proof" : "Fooled!";
      verdict = '<div class="pd-verdict ' + letter + '" role="status">' +
        '<div class="pd-vhead"><span class="pd-vstamp">' + stTxt + '</span><span style="font-size:.82rem;font-weight:700;color:#5c574d">' + fmt(r.ct[view.k] || 0) + "</span></div>" +
        "<p>" + esc(c.why) + "</p>" +
        '<div class="pd-vrow"><button class="pd-btn red sm" data-pd="next">' + (view.k < 4 ? "Next case →" : "See my score →") + '</button>' +
        '<button class="pd-btn light sm" data-pd="quizcard">Save quiz image</button></div></div>';
    }

    var a11y = view.showText
      ? '<div class="pd-a11y"><b>Picture description (accessible mode):</b><ul>' + c.altText.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>"
      : "";

    var html = renderHeader() + '<main class="pd-wrap">' + vsBar +
      '<div class="pd-top-meta"><h1 class="pd-q">' + ask + '</h1><span class="pd-case-tag">Case ' + (view.k + 1) + " of 5</span></div>" +
      '<div class="pd-stage pd-stage-ratio-' + c.ratio + (view.phase === "prove" ? " prove-mode" : "") + '" id="pd-stage" data-pd-stage="1">' +
      '<img class="pd-img" src="' + c.scene + '" alt="' + esc(c.altText.join(" ")) + '" draggable="false">' +
      ringHtml + loupeHtml +
      '<span class="pd-stage-pill">' + pill + "</span></div>" +
      '<div class="pd-suspects">' + cards + "</div>" +
      verdict +
      '<div class="pd-actions"><div class="pd-hint-row">' +
      (done ? "" : '<button class="pd-link-btn" data-pd="stuck">Ask a friend</button>') +
      '<button class="pd-link-btn" data-pd="text">' + (view.showText ? "Hide" : "Text") + " clues</button>" +
      '<button class="pd-link-btn" data-pd="swapset" title="Try the other 5-case set">Try Set ' + ((Math.abs(dayNo) % SETS.length) ? "1" : "2") + "</button>" +
      "</div></div>" + a11y +
      '<div class="pd-weekly-teaser"><div><small>Want the full story?</small><b>This week&rsquo;s 6-chapter case</b></div><a class="pd-btn sm" href="./">Open →</a></div>' +
      "</main>";
    app.innerHTML = html;
    startClock();
  }

  function trapLine(r) {
    var cd = view.crowd;
    if (cd && cd.traps) {
      var keys = ["2", "3", "4", "0", "1"];
      for (var i = 0; i < keys.length; i++) {
        var tk = keys[i], tr = cd.traps[tk];
        if (tr && tr.total >= API.MIN && tr.wrong > 0) {
          var pct = Math.round(100 * tr.wrong / tr.total);
          var won = r.grid.charAt(+tk) === "f" || r.grid.charAt(+tk) === "g";
          if (pct >= 15) return (won ? pct + "% of detectives fell for Case " + (+tk + 1) + ". You didn't." : "You joined the " + pct + "% fooled by Case " + (+tk + 1) + ".");
        }
      }
    }
    if (cd && cd.plays > 0 && cd.plays < API.MIN) return "Detective #" + cd.plays + " on today's Picture Daily. Set the score to beat.";
    return "Zero guessing. Every lie is proven right inside the picture.";
  }

  function renderSummary() {
    var r = runOf(dayNo), sc = scoreOf(r), list = setOf(dayNo), st = streak();
    var rank = rankOf(r);
    var tiles = r.grid.split("").map(function (ch) {
      return '<div class="pd-tile ' + ch + '">' + (ch === "f" ? "⚡" : ch === "g" ? "✓" : ch === "y" ? "!" : "✕") + "</div>";
    }).join("");

    var vsHtml = "";
    if (VS) {
      var outcome = sc > VS.score ? "YOU WIN! +" + (sc - VS.score)
        : sc < VS.score ? "Your friend wins this round."
        : r.t < VS.secs ? "Same score, you were " + fmt(VS.secs - r.t) + " faster — YOU WIN!"
        : r.t > VS.secs ? "Same score, friend was " + fmt(r.t - VS.secs) + " faster."
        : "Dead heat!";
      vsHtml = '<div class="pd-vs-box">YOU: <b>' + sc + "/5 in " + fmt(r.t) + "</b> &nbsp;vs&nbsp; FRIEND: <b>" + VS.score + "/5 in " + fmt(VS.secs) + "</b><br>" + outcome + "</div>";
    }

    var rows = list.map(function (c, i) {
      var ch = r.grid.charAt(i) || "r";
      return '<li><i class="' + ch + '">' + (i + 1) + "</i><div><b>" + esc(c.title) + "</b> — " + esc(c.why) + "</div></li>";
    }).join("");

    var challengeBtn = VS ? "Send rematch / rub it in" : "Challenge a friend (beat " + sc + "/5)";
    app.innerHTML = renderHeader() + '<main class="pd-wrap"><section class="pd-sum">' +
      '<div class="pd-sum-top"><div class="pd-score">' + sc + "<small>/5</small></div><span class=\"pd-rank" + (sc >= 4 ? " good" : "") + '">' + rank + "</span></div>" +
      '<div class="pd-tiles">' + tiles + "</div>" +
      '<div class="pd-stats"><div><b>' + fmt(r.t) + "</b><span>Time</span></div><div><b>" + sc + "/5</b><span>Proved</span></div><div><b>" + (st ? "🔥 " + st : "1") + "</b><span>Streak</span></div></div>" +
      '<div class="pd-crowd" id="pd-crowd">' + esc(trapLine(r)) + "</div>" +
      vsHtml +
      '<div class="pd-share-btns">' +
      '<button class="pd-btn red" data-pd="share">' + challengeBtn + "</button>" +
      '<div class="pd-share-sub">' +
      '<button class="pd-btn light sm" data-pd="scorecard">Save score PNG</button>' +
      '<button class="pd-btn light sm" data-pd="swapset">Play other 5</button>' +
      "</div></div>" +
      '<ol class="pd-review">' + rows + "</ol>" +
      '</section>' +
      '<p class="pd-foot">Prototype test build (?pic=1) &middot; <a href="./">Back to classic home</a> &middot; <a href="./#/daily">Text Daily 5</a></p>' +
      "</main>";

    if (!view.sent) {
      view.sent = true;
      var picks = list.map(function (c, i) {
        var pk = r.picks[i] || { a: 0, letter: "r" };
        return { k: i, pick: pk.a, ok: pk.a === c.liar ? 1 : 0 };
      });
      API.post("pic", { n: dayNo, score: sc, secs: Math.round(r.t), grid: r.grid, picks: picks }).then(function (data) {
        if (!data || typeof data.plays !== "number") return;
        view.crowd = data;
        var el = document.getElementById("pd-crowd");
        if (el) el.textContent = trapLine(r);
      });
    }
  }

  function finishCase(letter) {
    var r = runOf(dayNo);
    spend();
    if (!r.picks[view.k]) r.picks[view.k] = { a: view.sel };
    r.picks[view.k].letter = letter;
    r.grid = r.grid.slice(0, view.k) + letter;
    view.phase = "result";
    if (isDone(r)) {
      r.on = todayUTC();
      sfx().fanfare(scoreOf(r));
      track("pic_done", { day: dayNo, score: scoreOf(r), secs: Math.round(r.t), grid: r.grid, challenged: !!VS });
    }
    save();
    track("pic_case", { day: dayNo, k: view.k, result: letter, secs: Math.round(r.ct[view.k] || 0) });
  }

  function handleSuspect(i) {
    if (view.phase !== "accuse") return;
    var c = setOf(dayNo)[view.k], r = runOf(dayNo);
    r.picks[view.k] = { a: i };
    view.sel = i;
    if (i === c.liar) {
      sfx().lock();
      view.phase = "prove";
      save();
      renderCase();
    } else {
      sfx().miss();
      finishCase("r");
      renderCase();
      var st = document.getElementById("pd-stage");
      if (st) st.classList.add("shake");
    }
  }

  function handleSpot(ev) {
    if (view.phase !== "prove") return;
    var st = document.getElementById("pd-stage");
    if (!st) return;
    var rect = st.getBoundingClientRect();
    var x = ((ev.clientX - rect.left) / rect.width) * 100;
    var y = ((ev.clientY - rect.top) / rect.height) * 100;
    var c = setOf(dayNo)[view.k];
    var dx = x - c.proof.x, dy = y - c.proof.y;
    var hit = Math.sqrt(dx * dx + dy * dy) <= c.proof.r + 3; // generous thumb target
    view.loupe = { x: Math.max(8, Math.min(92, x)), y: Math.max(8, Math.min(92, y)), ok: hit };
    var spent = (runOf(dayNo).ct[view.k] || 0) + Math.min(300, (Date.now() - view.at) / 1000);
    if (hit) {
      var fast = spent <= 20;
      sfx().objection();
      finishCase(fast ? "f" : "g");
    } else {
      sfx().miss();
      finishCase("y");
    }
    renderCase();
  }

  function shareChallenge(btn) {
    var r = runOf(dayNo), sc = scoreOf(r), st = streak();
    var url = "https://liarhunt.com/c/p" + dayNo + "-" + sc + "-" + Math.round(r.t) + "-" + r.grid;
    var text = "LiarHunt Daily 5 #" + dayNo + " · " + sc + "/5 in " + fmt(r.t) + (st >= 2 ? " · 🔥 " + st : "") + "\n" +
      emojiGrid(r.grid) + " [" + rankOf(r) + "]\n" +
      trapLine(r) + "\nBeat me: " + url;
    track(VS ? "challenge_rematch" : "pic_share", { day: dayNo, score: sc, grid: r.grid });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      navigator.share({ text: text }).catch(function () {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () {
        if (btn) btn.textContent = "Copied! Paste to a friend";
      }, function () { prompt("Copy your challenge:", text); });
    } else prompt("Copy your challenge:", text);
  }

  function shareStuck(btn) {
    var url = "https://liarhunt.com/c/s-" + dayNo + "-" + view.k;
    var text = "Stuck on LiarHunt #" + dayNo + ", Case " + (view.k + 1) + ". One clue breaks the lie — can you spot it? (No spoilers!)\n" + url;
    track("stuck_share", { day: dayNo, k: view.k });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      navigator.share({ text: text }).catch(function () {});
      return;
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { if (btn) btn.textContent = "Copied!"; });
    else prompt("Copy help link:", text);
  }

  function paint() {
    document.title = "Picture Daily 5 #" + dayNo + " | LiarHunt";
    if (view.k >= 5) renderSummary();
    else renderCase();
  }

  document.addEventListener("click", function (e) {
    var sBtn = e.target.closest && e.target.closest("[data-pd-s]");
    if (sBtn) { handleSuspect(+sBtn.getAttribute("data-pd-s")); return; }

    var stage = e.target.closest && e.target.closest("[data-pd-stage]");
    if (stage && view.phase === "prove") { handleSpot(e); return; }

    var actBtn = e.target.closest && e.target.closest("[data-pd]");
    if (!actBtn) return;
    var act = actBtn.getAttribute("data-pd");
    if (act === "mute") { sfx().toggleMute(); paint(); }
    else if (act === "text") { view.showText = !view.showText; sfx().tap(); renderCase(); }
    else if (act === "next") {
      sfx().paper();
      view.k++; view.phase = "accuse"; view.sel = null; view.loupe = null; view.at = Date.now();
      paint(); window.scrollTo(0, 0);
    }
    else if (act === "share") shareChallenge(actBtn);
    else if (act === "stuck") shareStuck(actBtn);
    else if (act === "swapset") {
      dayNo = dayNo === NO() ? dayNo + 1 : NO();
      delete S.r[dayNo]; save();
      view = { k: 0, phase: "accuse", sel: null, at: Date.now(), showText: view.showText, loupe: null, crowd: null, sent: false };
      sfx().paper(); paint(); window.scrollTo(0, 0);
    }
    else if (act === "scorecard" && window.LH_SHARECARD) {
      var r = runOf(dayNo);
      actBtn.textContent = "Making PNG…";
      window.LH_SHARECARD.exportScoreCard({
        tag: "PICTURE DAILY 5",
        dayLabel: "#" + dayNo,
        scene: setOf(dayNo)[0].scene,
        score: scoreOf(r),
        rank: rankOf(r),
        grid: r.grid,
        time: fmt(r.t),
        streak: streak(),
        trapLine: trapLine(r),
        filename: "liarhunt-daily-" + dayNo + ".png",
        caption: "LiarHunt #" + dayNo + " · " + scoreOf(r) + "/5 in " + fmt(r.t) + " · liarhunt.com"
      }).then(function () { actBtn.textContent = "Saved!"; });
    }
    else if (act === "quizcard" && window.LH_SHARECARD) {
      var c = setOf(dayNo)[view.k];
      actBtn.textContent = "Making PNG…";
      window.LH_SHARECARD.exportQuizCard({
        tag: "LIARHUNT #" + dayNo,
        caseLabel: "CASE " + (view.k + 1) + " OF 5",
        scene: c.scene,
        suspects: c.suspects,
        filename: "liarhunt-quiz-" + dayNo + "-c" + (view.k + 1) + ".png",
        caption: "One is lying. Prove it at liarhunt.com"
      }).then(function () { actBtn.textContent = "Saved!"; });
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (view.k >= 5 || view.phase === "result") return;
    if (document.hidden) { spend(); save(); view.at = 0; }
    else view.at = Date.now();
  });

  // Boot cleanly — overrides #app only on ?pic=1 (keeps live index.html untouched!)
  paint();
  track("pic_open", { day: dayNo, challenged: !!VS, stuck: START_Q != null });
})();
