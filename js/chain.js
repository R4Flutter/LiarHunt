/*
  LIARHUNT — Multi-Step Innovative Prototypes (js/chain.js)
  Activated ONLY on ?chain=1 (never touches live home page or main).

  Two fully playable, visually verified cases reusing existing assets/story/ art:
    Tab 1: "Red-String Domino" (PIN → PRESS → WIRE #1 → DROP CLUE → DOUBLE WIRE → 3-SLOT LOCK)
    Tab 2: "Live Time-Scrubber" (SCRUB 8:00–8:20 → CATCH OVERLAP #1 → CATCH OVERLAP #2 → 3-SLOT LOCK)
*/
(function () {
  "use strict";
  var qs = new URLSearchParams(location.search);
  if (qs.get("chain") !== "1" && location.hash !== "#/chain") return;

  function loadCSS(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
  }
  function loadJS(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement("script"); s.src = src; s.async = true; document.head.appendChild(s);
  }
  loadCSS("css/chain.css");
  loadJS("js/sfx.js");

  var app = document.getElementById("app");
  function sfx() { return window.LH_SFX || { tap: function () {}, paper: function () {}, lock: function () {}, stamp: function () {}, objection: function () {}, miss: function () {}, fanfare: function () {}, isMuted: function () { return false; }, toggleMute: function () { return true; } }; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }

  /* =====================================================================
     CASE 1: RED-STRING DOMINO — "The Snowcat Shed" (Whiteout art)
     ===================================================================== */
  var C1 = {
    scene: "assets/story/whiteout/cover-wide-sm.webp",
    anchor: "STORM ENDED 8:00 PM · LOCKED 7:30 PM",
    hotspots: [
      { id: "tracks",  x: 34, y: 90, r: 9,  title: "Fresh Boot Prints", desc: "Sharp treads sitting ABOVE the 8:00 PM snow." },
      { id: "cutters", x: 52, y: 76, r: 10, title: "Cut Lock & Cutters", desc: "Padlock snapped open; bolt cutters left on the step." },
      { id: "beanie",  x: 70, y: 80, r: 9,  title: "Red Beanie", desc: "Dropped on the concrete threshold, cold & damp." }
    ],
    bonusPin: { id: "eli_note", title: "Eli's Witness Note", desc: "Door already cut open BEFORE 8:10 PM. Beanie lay on step." },
    suspects: [
      {
        id: "eli", name: "Eli", role: "Groomer",
        img: "assets/story/whiteout/eli-sm.webp",
        caught: "assets/story/whiteout/eli-caught.webp",
        vague: "I stayed warm inside the lodge all evening.",
        pressed: "Fine — nobody even crossed the snow after 8:00 PM.",
        need: ["tracks"],
        confess: "Okay, I went out at 8:10 to check the heater! The lock was already cut — and that red beanie lay on the step before I arrived."
      },
      {
        id: "brooke", name: "Brooke", role: "Rival",
        img: "assets/story/whiteout/brooke-sm.webp",
        caught: "assets/story/whiteout/brooke-caught.webp",
        vague: "I wasn't anywhere near that shed tonight.",
        pressed: "I kept my red beanie on inside the boot room until 8:15!",
        need: ["beanie", "eli_note"],
        confess: "Alright! I cut the lock before 8:10 to keep Cass out of the final. My beanie slipped off in the dark."
      },
      {
        id: "dale", name: "Dale", role: "Manager",
        img: "assets/story/whiteout/dale-sm.webp",
        caught: "assets/story/whiteout/dale-caught.webp",
        vague: "I lock the shed at 7:30 every night.",
        pressed: "My spare key never left the front desk hook.",
        need: null,
        confess: ""
      }
    ],
    lock: [
      { key: "who",  label: "WHO",  opts: ["Eli", "Brooke", "Dale"], answer: 1 },
      { key: "when", label: "WHEN", opts: ["Before 7:30", "Before 8:10", "After 8:15"], answer: 1 },
      { key: "how",  label: "HOW",  opts: ["Spare key", "Bolt cutters", "Open latch"], answer: 1 }
    ]
  };

  /* =====================================================================
     CASE 2: LIVE TIME-SCRUBBER — "The Study & Dinner" (Last Will art)
     ===================================================================== */
  var C2 = {
    study: "assets/story/last-will/cover-wide-sm.webp",
    dining: "assets/story/last-will/dining-sm.webp",
    anchor: "DINNER 8:00–8:20 PM · ALARM + PHOTO LOG",
    people: {
      grant:   { name: "Grant",   img: "assets/story/last-will/grant-sm.webp",   caught: "assets/story/last-will/grant-caught.webp",   claim: "Carved ham at table 8:00–8:20" },
      hollis:  { name: "Hollis",  img: "assets/story/last-will/hollis-sm.webp",  caught: "assets/story/last-will/hollis-caught.webp",  claim: "Sat at table 8:00–8:20" },
      bee:     { name: "Bee",     img: "assets/story/last-will/bee-sm.webp",     caught: "assets/story/last-will/bee-caught.webp",     claim: "Never left the table" },
      celeste: { name: "Celeste", img: "assets/story/last-will/celeste-sm.webp", caught: "assets/story/last-will/celeste-caught.webp", claim: "On porch phone 8:00–8:15" }
    },
    events: {
      0:  "8:00 PM · Everyone seated at dinner",
      3:  "8:03 PM · ALARM: Front door opens (Celeste steps out)",
      5:  "8:05 PM · PORCH CAM: Celeste hangs up & walks toward side garden gate",
      6:  "8:06 PM · ALARM: Study's GARDEN door OPENS",
      8:  "8:08 PM · ALARM: Kitchen door opens (Bee slips out)",
      10: "8:10 PM · PHOTO: Grant, Hollis & Tess seated — Bee's & Celeste's chairs EMPTY",
      11: "8:11 PM · ALARM: Kitchen door closes",
      12: "8:12 PM · ALARM: Study's GARDEN door SHUTS",
      15: "8:15 PM · ALARM: Front door opens (Celeste returns brushing rain)"
    },
    lock: [
      { key: "who",  label: "WHO",   opts: ["Bee", "Celeste", "Grant"], answer: 1 },
      { key: "how",  label: "DOOR",  opts: ["Hall door", "Kitchen door", "Garden door"], answer: 2 },
      { key: "when", label: "WINDOW", opts: ["8:00–8:03", "8:06–8:12", "8:15–8:20"], answer: 1 }
    ]
  };

  /* ---------- state ---------- */
  var state = {
    tab: qs.get("case") === "2" ? 2 : 1,
    // Case 1 state
    c1: {
      pinned: [],
      pressed: {},
      selectedPins: [],
      wires: [], // { pinId, susId, combo }
      broken: {},
      wrongWires: 0,
      msg: "",
      msgGood: false,
      slots: { who: null, when: null, how: null },
      activeSlot: "who",
      lockMsg: "",
      lockGood: false,
      done: false,
      start: Date.now(),
      secs: 0
    },
    // Case 2 state
    c2: {
      min: 0, // 0..20 => 8:00..8:20
      caughtBee: false,
      caughtCeleste: false,
      msg: "Drag the slider from 8:00 to 8:20 PM. Catch the first broken alibi.",
      msgGood: false,
      misses: 0,
      slots: { who: null, how: null, when: null },
      activeSlot: "who",
      lockMsg: "",
      done: false,
      start: Date.now(),
      secs: 0
    }
  };

  var timer = null;
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () {
      var el = document.getElementById("ch-clock");
      if (!el) return;
      var st = state.tab === 1 ? state.c1 : state.c2;
      el.textContent = fmt(st.done ? st.secs : (Date.now() - st.start) / 1000);
    }, 500);
  }

  function header() {
    var st = state.tab === 1 ? state.c1 : state.c2;
    return '<header class="ch-bar"><div class="ch-bar-in">' +
      '<a class="ch-brand" href="./">LIAR<span>HUNT</span></a>' +
      '<div class="ch-tabs">' +
      '<button class="ch-tab' + (state.tab === 1 ? " on" : "") + '" data-ch="tab1">1. Red-String Domino</button>' +
      '<button class="ch-tab' + (state.tab === 2 ? " on" : "") + '" data-ch="tab2">2. Time-Scrubber</button>' +
      "</div>" +
      '<div class="ch-right">' +
      '<span class="ch-clock" id="ch-clock">' + fmt(st.done ? st.secs : (Date.now() - st.start) / 1000) + "</span>" +
      '<button class="ch-iconbtn" data-ch="mute" aria-label="Toggle sound">' + (sfx().isMuted() ? "🔇" : "🔊") + "</button>" +
      "</div></div></header>";
  }

  /* =====================================================================
     RENDER CASE 1: RED-STRING DOMINO
     ===================================================================== */
  function c1Phase() {
    var s = state.c1;
    if (s.done) return 4;
    if (s.broken.eli && s.broken.brooke) return 3;
    if (s.broken.eli) return 2;
    if (s.pinned.length >= C1.hotspots.length) return 1;
    return 0;
  }

  function allPins() {
    var s = state.c1, out = [];
    C1.hotspots.forEach(function (h) { if (s.pinned.indexOf(h.id) >= 0) out.push(h); });
    if (s.broken.eli) out.push(Object.assign({ bonus: true }, C1.bonusPin));
    return out;
  }

  function renderC1() {
    var s = state.c1, ph = c1Phase();
    var rails = ["Pin clues", "Press & wire #1", "Double-wire #2", "Lock verdict"].map(function (lbl, i) {
      var cls = i < ph ? "done" : i === ph ? "now" : "";
      return '<div class="ch-rail-step ' + cls + '"><b>' + (i < ph ? "✓" : i + 1) + "</b><span>" + lbl + "</span></div>";
    }).join("");

    var spots = C1.hotspots.map(function (h) {
      var ok = s.pinned.indexOf(h.id) >= 0;
      return '<button class="ch-hotspot' + (ok ? " pinned" : "") + '" data-pin-spot="' + h.id + '"' +
        ' style="left:' + h.x + "%;top:" + h.y + "%;width:" + (h.r * 2) + "%;height:" + (h.r * 2) + '%"' +
        ' aria-label="' + esc(h.title) + '"' + (ok ? " disabled" : "") + "></button>";
    }).join("");

    var pins = allPins();
    var pinCards = pins.map(function (p) {
      var sel = s.selectedPins.indexOf(p.id) >= 0;
      return '<button class="ch-pin' + (p.bonus ? " bonus" : "") + (sel ? " selected" : "") + '" data-pin-id="' + p.id + '">' +
        "<b>" + (p.bonus ? "★ " : "") + esc(p.title) + "</b><span>" + esc(p.desc) + "</span></button>";
    }).join("");
    for (var e = s.pinned.length; e < C1.hotspots.length; e++) {
      pinCards += '<div class="ch-pin empty">Tap a pulsing clue above</div>';
    }

    var wirePrompt = "";
    if (ph === 0) wirePrompt = "Step 1: Tap all 3 pulsing clues inside the scene (" + s.pinned.length + "/3 pinned).";
    else if (ph === 1) wirePrompt = s.selectedPins.length ? "Now tap a PRESSED suspect quote below to snap a red string!" : "Step 2: Tap PRESS on a suspect to force a slip, then select a pin.";
    else if (ph === 2) wirePrompt = s.selectedPins.length === 2 ? "2 pins locked! Tap Brooke's pressed line to DOUBLE-WIRE the proof!" : "Step 3: Eli dropped a golden clue! Select 2 pins together to shatter the real lie (" + s.selectedPins.length + "/2).";
    else if (ph === 3) wirePrompt = "Both lies broken! Close the 3-slot case file below.";
    else wirePrompt = "Case closed — clean chain solved!";

    var hasSelected = s.selectedPins.length > 0;
    var susCards = C1.suspects.map(function (su) {
      var isPressed = !!s.pressed[su.id];
      var isBroken = !!s.broken[su.id];
      var targetable = hasSelected && isPressed && !isBroken;
      var btn = "";
      if (isBroken) btn = '<div class="ch-confess">' + esc(su.confess) + "</div>";
      else if (!isPressed) btn = '<button class="ch-press-btn" data-press="' + su.id + '">PRESS ALIBI</button>';
      else if (targetable) btn = '<button class="ch-wire-btn" data-wire="' + su.id + '">WIRE ' + s.selectedPins.length + (s.selectedPins.length > 1 ? " PINS" : " PIN") + " →</button>";
      else btn = '<button class="ch-press-btn" disabled style="opacity:.45">Select pin(s) ↑</button>';

      return '<article class="ch-sus' + (targetable ? " targetable" : "") + (isBroken ? " broken" : "") + '" id="sus-' + su.id + '">' +
        '<div class="ch-face"><img class="calm" src="' + su.img + '" alt=""><img class="caught" src="' + su.caught + '" alt="">' +
        (isBroken ? '<span class="ch-stamp">BROKEN</span>' : "") + "</div>" +
        '<div class="ch-sus-name"><span>' + esc(su.name) + "</span><small>" + esc(su.role) + "</small></div>" +
        '<p class="ch-quote' + (isPressed ? " pressed" : "") + '">&ldquo;' + esc(isPressed ? su.pressed : su.vague) + "&rdquo;</p>" +
        btn + "</article>";
    }).join("");

    var lockHtml = "";
    if (ph >= 3 && !s.done) {
      var activeDef = C1.lock.filter(function (x) { return x.key === s.activeSlot; })[0] || C1.lock[0];
      var sentence = C1.lock.map(function (x, idx) {
        var val = s.slots[x.key];
        var txt = val != null ? x.opts[val] : x.label + "?";
        var pre = idx === 0 ? "" : idx === 1 ? " cut the lock " : " using ";
        return pre + '<button class="ch-slot' + (val != null ? " filled" : "") + (s.activeSlot === x.key ? " active" : "") + '" data-slot="' + x.key + '">' + esc(txt) + "</button>";
      }).join("");
      var opts = activeDef.opts.map(function (o, idx) {
        return '<button class="ch-opt' + (s.slots[activeDef.key] === idx ? " on" : "") + '" data-opt="' + idx + '">' + esc(o) + "</button>";
      }).join("");
      lockHtml = '<section class="ch-lock"><h3>Step 4 · Lock the Final Verdict</h3>' +
        '<p class="ch-sentence">' + sentence + ".</p>" +
        '<div class="ch-opts">' + opts + "</div>" +
        '<button class="ch-btn" data-ch="lock1">Close the case →</button>' +
        (s.lockMsg ? '<p class="ch-msg' + (s.lockGood ? " good" : "") + '">' + esc(s.lockMsg) + "</p>" : "") +
        "</section>";
    }

    var doneHtml = "";
    if (s.done) {
      doneHtml = '<section class="ch-done"><div class="ch-done-stamp">CASE CLOSED</div>' +
        '<div class="ch-chain-line">📌📌📌 → 1️⃣💥 → 🔗🔗💥 → 🔒✅</div>' +
        '<p class="ch-done-meta">Time: ' + fmt(s.secs) + " · Wrong wires: " + s.wrongWires + (s.wrongWires === 0 ? " · CLEAN CHAIN" : "") + "</p>" +
        '<div class="ch-done-btns">' +
        '<button class="ch-btn" data-ch="share1">Copy chain share</button>' +
        '<button class="ch-btn alt" data-ch="tab2">Play Case 2: Time-Scrubber →</button>' +
        '<button class="ch-btn alt sm" data-ch="reset1">Replay</button>' +
        "</div></section>";
    }

    app.innerHTML = header() + '<main class="ch-wrap">' +
      '<div class="ch-rail">' + rails + "</div>" +
      '<div class="ch-head"><h1 class="ch-title">The Snowcat Shed <em>· Red-String Domino</em></h1><span class="ch-anchor">' + esc(C1.anchor) + "</span></div>" +
      '<p class="ch-sub">Break Eli&rsquo;s lie to unlock his witness note, then <b>combine two pins</b> to catch the real culprit.</p>' +
      '<div class="ch-board" id="ch-board">' +
      '<svg class="ch-strings" id="ch-strings"></svg>' +
      '<div class="ch-scene"><img src="' + C1.scene + '" alt="Snowy shed with snowcat, fresh tracks, cut padlock, bolt cutters, and red beanie">' + spots +
      '<span class="ch-scene-pill">Pinned: ' + s.pinned.length + "/" + C1.hotspots.length + "</span></div>" +
      '<div class="ch-pins-label"><span>Evidence board (' + pins.length + " pins)</span>" +
      (s.selectedPins.length ? '<button class="ch-tab" data-ch="clearpins">Clear selection (' + s.selectedPins.length + ")</button>" : "<span>Tap pin(s) to wire</span>") +
      "</div>" +
      '<div class="ch-pins">' + pinCards + "</div>" +
      '<div class="ch-wire-bar ' + (s.msgGood ? "ok" : s.msg ? "" : "idle") + '">' +
      "<span>" + esc(s.msg || wirePrompt) + "</span></div>" +
      '<div class="ch-suspects">' + susCards + "</div>" +
      "</div>" + lockHtml + doneHtml + "</main>";

    requestAnimationFrame(drawStrings);
    startTimer();
  }

  function drawStrings() {
    var board = document.getElementById("ch-board");
    var svg = document.getElementById("ch-strings");
    if (!board || !svg) return;
    var br = board.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + Math.max(1, br.width) + " " + Math.max(1, br.height));
    var html = "";
    state.c1.wires.forEach(function (w) {
      var a = board.querySelector('[data-pin-id="' + w.pinId + '"]');
      var b = document.getElementById("sus-" + w.susId);
      if (!a || !b) return;
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var x1 = ra.left + ra.width / 2 - br.left;
      var y1 = ra.bottom - br.top - 4;
      var x2 = rb.left + rb.width / 2 - br.left;
      var y2 = rb.top - br.top + 12;
      var my = (y1 + y2) / 2 + 22;
      html += '<path class="' + (w.combo ? "combo" : "") + '" d="M ' + x1 + " " + y1 + " Q " + ((x1 + x2) / 2) + " " + my + " " + x2 + " " + y2 + '"/>';
    });
    svg.innerHTML = html;
  }
  window.addEventListener("resize", function () { if (state.tab === 1) drawStrings(); });

  /* =====================================================================
     RENDER CASE 2: LIVE TIME-SCRUBBER
     ===================================================================== */
  function roomsAt(m) {
    // Returns who appears in each room according to their CLAIMED alibi + real camera/alarm
    var r = { Dining: ["grant", "hollis"], Porch: [], Kitchen: [], Study: [] };
    if (m < 8 || m > 11) r.Dining.push("bee");
    else r.Kitchen.push("bee"); // Alarm: kitchen door 8:08–8:11!
    if (m < 3 || m >= 15) r.Dining.push("celeste");
    else if (m >= 3 && m < 5) r.Porch.push("celeste");
    else if (m >= 6 && m <= 12) r.Study.push("celeste"); // Garden door open 8:06–8:12 after call ended 8:05!
    return r;
  }

  function renderC2() {
    var s = state.c2, m = s.min;
    var clockTxt = "8:" + (m < 10 ? "0" : "") + m + " PM";
    var rooms = roomsAt(m);
    var evTxt = C2.events[m] || (m >= 6 && m <= 12 ? "8:" + (m < 10 ? "0" : "") + m + " PM · Study's GARDEN door stands OPEN" : clockTxt + " · Quiet minute — keep scrubbing");
    var isClashBee = m >= 8 && m <= 11 && !s.caughtBee;
    var isClashCel = m >= 6 && m <= 12 && s.caughtBee && !s.caughtCeleste;
    var isHot = isClashBee || isClashCel;

    var ph = s.done ? 3 : s.caughtCeleste ? 2 : s.caughtBee ? 1 : 0;
    var rails = ["Catch alibi #1", "Catch study entry", "Lock verdict"].map(function (lbl, i) {
      var cls = i < ph ? "done" : i === ph ? "now" : "";
      return '<div class="ch-rail-step ' + cls + '"><b>' + (i < ph ? "✓" : i + 1) + "</b><span>" + lbl + "</span></div>";
    }).join("");

    var roomHtml = Object.keys(rooms).map(function (rm) {
      var hot = (rm === "Kitchen" && isClashBee) || (rm === "Study" && isClashCel);
      var toks = rooms[rm].map(function (pid) {
        var p = C2.people[pid];
        var caught = (pid === "bee" && s.caughtBee) || (pid === "celeste" && s.caughtCeleste);
        return '<span class="ts-tok' + (hot && (pid === "bee" || pid === "celeste") ? " sus" : "") + '"><img src="' + (caught ? p.caught : p.img) + '" alt="">' + esc(p.name) + "</span>";
      }).join("");
      return '<div class="ts-room' + (hot ? " hot" : "") + '"><h4>' + rm + '</h4><div class="ts-tokens">' + (toks || '<span style="font-size:.7rem;opacity:.45">Empty</span>') + "</div></div>";
    }).join("");

    var lockHtml = "";
    if (s.caughtCeleste && !s.done) {
      var activeDef = C2.lock.filter(function (x) { return x.key === s.activeSlot; })[0] || C2.lock[0];
      var sentence = C2.lock.map(function (x, idx) {
        var val = s.slots[x.key];
        var txt = val != null ? x.opts[val] : x.label + "?";
        var pre = idx === 0 ? "" : idx === 1 ? " entered via the " : " between ";
        return pre + '<button class="ch-slot' + (val != null ? " filled" : "") + (s.activeSlot === x.key ? " active" : "") + '" data-slot2="' + x.key + '">' + esc(txt) + "</button>";
      }).join("");
      var opts = activeDef.opts.map(function (o, idx) {
        return '<button class="ch-opt' + (s.slots[activeDef.key] === idx ? " on" : "") + '" data-opt2="' + idx + '">' + esc(o) + "</button>";
      }).join("");
      lockHtml = '<section class="ch-lock"><h3>Step 3 · Lock the Final Verdict</h3>' +
        '<p class="ch-sentence">' + sentence + ".</p>" +
        '<div class="ch-opts">' + opts + "</div>" +
        '<button class="ch-btn" data-ch="lock2">Close the case →</button>' +
        (s.lockMsg ? '<p class="ch-msg">' + esc(s.lockMsg) + "</p>" : "") +
        "</section>";
    }

    var doneHtml = "";
    if (s.done) {
      doneHtml = '<section class="ch-done"><div class="ch-done-stamp">CASE CLOSED</div>' +
        '<div class="ch-chain-line">🕰️ → 🚩 8:10 → 🚩 8:06 → 🔒✅</div>' +
        '<p class="ch-done-meta">Time: ' + fmt(s.secs) + " · Wrong flags: " + s.misses + "</p>" +
        '<div class="ch-done-btns">' +
        '<button class="ch-btn" data-ch="share2">Copy timeline share</button>' +
        '<button class="ch-btn alt" data-ch="tab1">Back to Case 1: Red-String</button>' +
        '<button class="ch-btn alt sm" data-ch="reset2">Replay</button>' +
        "</div></section>";
    }

    app.innerHTML = header() + '<main class="ch-wrap">' +
      '<div class="ch-rail">' + rails + "</div>" +
      '<div class="ch-head"><h1 class="ch-title">The Will <em>· Live Time-Scrubber</em></h1><span class="ch-anchor">' + esc(C2.anchor) + "</span></div>" +
      '<p class="ch-sub">Scrub minute by minute. Watch the alarm log and room dots collide — <b>flag the impossible overlap!</b></p>' +
      '<div class="ts-scenes">' +
      '<div class="ts-frame"><img src="' + C2.study + '" alt="Adelaide study"><span class="ts-frame-tag">Study (garden door)</span>' + (m >= 6 && m <= 12 ? '<span class="ts-alert-badge">DOOR OPEN</span>' : "") + "</div>" +
      '<div class="ts-frame"><img src="' + C2.dining + '" alt="Dining room"><span class="ts-frame-tag">Dining Room</span>' + (m === 10 ? '<span class="ts-alert-badge">8:10 PHOTO</span>' : "") + "</div>" +
      "</div>" +
      '<section class="ts-console">' +
      '<div class="ts-clock-row"><div class="ts-big-clock" id="ts-clock">' + clockTxt + '</div><div class="ts-event-pill' + (isHot ? " clash" : "") + '" id="ts-ev">' + esc(evTxt) + "</div></div>" +
      '<div class="ts-slider-wrap"><input class="ts-slider" id="ts-slider" type="range" min="0" max="20" step="1" value="' + m + '" aria-label="Time between 8:00 and 8:20 PM">' +
      '<div class="ts-ticks"><span>8:00</span><span>8:05</span><span>8:10</span><span>8:15</span><span>8:20 PM</span></div></div>' +
      '<div class="ts-rooms" id="ts-rooms">' + roomHtml + "</div>" +
      '<div class="ts-flag-row">' +
      '<span style="font-size:.86rem;font-weight:700;color:' + (s.msgGood ? "#8ce99a" : "#ffd8a8") + '">' + esc(s.msg) + "</span>" +
      (!s.caughtCeleste ? '<button class="ch-btn sm" data-ch="flag">🚩 Flag ' + clockTxt + "</button>" : "") +
      "</div></section>" + lockHtml + doneHtml + "</main>";
    startTimer();
  }

  function paint() {
    document.title = (state.tab === 1 ? "Red-String Domino" : "Live Time-Scrubber") + " | LiarHunt Prototype";
    if (state.tab === 1) renderC1(); else renderC2();
  }

  /* ---------- interactions ---------- */
  function updateScrubberInPlace(m) {
    var s = state.c2;
    s.min = m;
    var clockTxt = "8:" + (m < 10 ? "0" : "") + m + " PM";
    var evTxt = C2.events[m] || (m >= 6 && m <= 12 ? "8:" + (m < 10 ? "0" : "") + m + " PM · Study's GARDEN door stands OPEN" : clockTxt + " · Quiet minute — keep scrubbing");
    var isClashBee = m >= 8 && m <= 11 && !s.caughtBee;
    var isClashCel = m >= 6 && m <= 12 && s.caughtBee && !s.caughtCeleste;
    var cEl = document.getElementById("ts-clock"); if (cEl) cEl.textContent = clockTxt;
    var eEl = document.getElementById("ts-ev"); if (eEl) { eEl.textContent = evTxt; eEl.className = "ts-event-pill" + (isClashBee || isClashCel ? " clash" : ""); }
    var flagBtn = document.querySelector('[data-ch="flag"]'); if (flagBtn) flagBtn.textContent = "🚩 Flag " + clockTxt;
    var rooms = roomsAt(m), rmEl = document.getElementById("ts-rooms");
    if (rmEl) {
      rmEl.innerHTML = Object.keys(rooms).map(function (rm) {
        var hot = (rm === "Kitchen" && isClashBee) || (rm === "Study" && isClashCel);
        var toks = rooms[rm].map(function (pid) {
          var p = C2.people[pid];
          var caught = (pid === "bee" && s.caughtBee) || (pid === "celeste" && s.caughtCeleste);
          return '<span class="ts-tok' + (hot && (pid === "bee" || pid === "celeste") ? " sus" : "") + '"><img src="' + (caught ? p.caught : p.img) + '" alt="">' + esc(p.name) + "</span>";
        }).join("");
        return '<div class="ts-room' + (hot ? " hot" : "") + '"><h4>' + rm + '</h4><div class="ts-tokens">' + (toks || '<span style="font-size:.7rem;opacity:.45">Empty</span>') + "</div></div>";
      }).join("");
    }
    var frames = document.querySelectorAll(".ts-frame");
    if (frames[0]) {
      var b0 = frames[0].querySelector(".ts-alert-badge");
      if (m >= 6 && m <= 12 && !b0) { var x = document.createElement("span"); x.className = "ts-alert-badge"; x.textContent = "DOOR OPEN"; frames[0].appendChild(x); }
      else if ((m < 6 || m > 12) && b0) b0.remove();
    }
    if (frames[1]) {
      var b1 = frames[1].querySelector(".ts-alert-badge");
      if (m === 10 && !b1) { var y = document.createElement("span"); y.className = "ts-alert-badge"; y.textContent = "8:10 PHOTO"; frames[1].appendChild(y); }
      else if (m !== 10 && b1) b1.remove();
    }
  }

  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "ts-slider") {
      sfx().tap();
      updateScrubberInPlace(+e.target.value);
    }
  });

  document.addEventListener("click", function (e) {
    var spot = e.target.closest && e.target.closest("[data-pin-spot]");
    if (spot) {
      var id = spot.getAttribute("data-pin-spot");
      if (state.c1.pinned.indexOf(id) < 0) {
        state.c1.pinned.push(id);
        sfx().lock();
        state.c1.msg = state.c1.pinned.length === C1.hotspots.length
          ? "All 3 clues pinned! Now PRESS a suspect below to force a slip."
          : "Pinned! Find " + (C1.hotspots.length - state.c1.pinned.length) + " more clue" + (C1.hotspots.length - state.c1.pinned.length === 1 ? "" : "s") + " in the picture.";
        state.c1.msgGood = true;
        renderC1();
      }
      return;
    }

    var pinBtn = e.target.closest && e.target.closest("[data-pin-id]");
    if (pinBtn) {
      var pid = pinBtn.getAttribute("data-pin-id"), arr = state.c1.selectedPins, at = arr.indexOf(pid);
      if (at >= 0) arr.splice(at, 1);
      else { if (arr.length >= 2) arr.shift(); arr.push(pid); }
      sfx().tap();
      state.c1.msg = "";
      renderC1();
      return;
    }

    var pressBtn = e.target.closest && e.target.closest("[data-press]");
    if (pressBtn) {
      var sid = pressBtn.getAttribute("data-press");
      state.c1.pressed[sid] = true;
      sfx().paper();
      state.c1.msg = "Pressed! Now select a pin above and wire it to their quote.";
      state.c1.msgGood = false;
      renderC1();
      return;
    }

    var wireBtn = e.target.closest && e.target.closest("[data-wire]");
    if (wireBtn) {
      var target = wireBtn.getAttribute("data-wire");
      var su = C1.suspects.filter(function (x) { return x.id === target; })[0];
      var sel = state.c1.selectedPins.slice().sort();
      var need = su.need ? su.need.slice().sort() : null;
      var exact = need && sel.length === need.length && sel.every(function (v, i) { return v === need[i]; });
      if (exact) {
        state.c1.broken[target] = true;
        sel.forEach(function (p) { state.c1.wires.push({ pinId: p, susId: target, combo: need.length > 1 }); });
        state.c1.selectedPins = [];
        sfx().objection();
        state.c1.msg = target === "eli"
          ? "BOOM! Eli cracked — and dropped ★ Eli's Witness Note! Now select 2 pins together to shatter Brooke."
          : "BOOM! Both lies shattered with a double-wire combo! Lock the final verdict below.";
        state.c1.msgGood = true;
        renderC1();
      } else {
        state.c1.wrongWires++;
        sfx().miss();
        state.c1.msg = (target === "brooke" && sel.length === 1 && sel[0] === "beanie")
          ? "Not enough proof alone! Combine Red Beanie WITH Eli's Witness Note (2 pins)."
          : "That wire doesn't break " + su.name + "'s line. Check the anchor timestamp & clues.";
        state.c1.msgGood = false;
        renderC1();
        var card = document.getElementById("sus-" + target);
        if (card) card.classList.add("shake");
      }
      return;
    }

    var sl1 = e.target.closest && e.target.closest("[data-slot]");
    if (sl1) { state.c1.activeSlot = sl1.getAttribute("data-slot"); sfx().tap(); renderC1(); return; }
    var op1 = e.target.closest && e.target.closest("[data-opt]");
    if (op1) {
      state.c1.slots[state.c1.activeSlot] = +op1.getAttribute("data-opt");
      var nxt1 = C1.lock.filter(function (x) { return state.c1.slots[x.key] == null; })[0];
      if (nxt1) state.c1.activeSlot = nxt1.key;
      sfx().tap(); renderC1(); return;
    }

    var sl2 = e.target.closest && e.target.closest("[data-slot2]");
    if (sl2) { state.c2.activeSlot = sl2.getAttribute("data-slot2"); sfx().tap(); renderC2(); return; }
    var op2 = e.target.closest && e.target.closest("[data-opt2]");
    if (op2) {
      state.c2.slots[state.c2.activeSlot] = +op2.getAttribute("data-opt2");
      var nxt2 = C2.lock.filter(function (x) { return state.c2.slots[x.key] == null; })[0];
      if (nxt2) state.c2.activeSlot = nxt2.key;
      sfx().tap(); renderC2(); return;
    }

    var act = e.target.closest && e.target.closest("[data-ch]");
    if (!act) return;
    var a = act.getAttribute("data-ch");
    if (a === "tab1") { state.tab = 1; sfx().paper(); paint(); }
    else if (a === "tab2") { state.tab = 2; sfx().paper(); paint(); }
    else if (a === "mute") { sfx().toggleMute(); paint(); }
    else if (a === "clearpins") { state.c1.selectedPins = []; state.c1.msg = ""; renderC1(); }
    else if (a === "reset1") {
      state.c1 = { pinned: [], pressed: {}, selectedPins: [], wires: [], broken: {}, wrongWires: 0, msg: "", msgGood: false, slots: { who: null, when: null, how: null }, activeSlot: "who", lockMsg: "", lockGood: false, done: false, start: Date.now(), secs: 0 };
      renderC1();
    }
    else if (a === "reset2") {
      state.c2 = { min: 0, caughtBee: false, caughtCeleste: false, msg: "Drag the slider from 8:00 to 8:20 PM. Catch the first broken alibi.", msgGood: false, misses: 0, slots: { who: null, how: null, when: null }, activeSlot: "who", lockMsg: "", done: false, start: Date.now(), secs: 0 };
      renderC2();
    }
    else if (a === "lock1") {
      if (C1.lock.some(function (x) { return state.c1.slots[x.key] == null; })) { state.c1.lockMsg = "Fill all 3 slots first."; renderC1(); return; }
      var right1 = C1.lock.filter(function (x) { return state.c1.slots[x.key] === x.answer; }).length;
      if (right1 === 3) {
        state.c1.done = true; state.c1.secs = Math.round((Date.now() - state.c1.start) / 1000);
        sfx().fanfare(5);
      } else {
        state.c1.lockMsg = right1 + " of 3 right — check your red strings.";
        sfx().miss();
      }
      renderC1();
    }
    else if (a === "flag") {
      var m = state.c2.min;
      if (!state.c2.caughtBee && m >= 8 && m <= 11) {
        state.c2.caughtBee = true;
        state.c2.msg = "CAUGHT BEE! She slipped out at 8:08 — but the Study door opened at 8:06. Scrub to catch WHO entered the study!";
        state.c2.msgGood = true;
        sfx().objection();
      } else if (state.c2.caughtBee && !state.c2.caughtCeleste && m >= 6 && m <= 12) {
        state.c2.caughtCeleste = true;
        state.c2.msg = "CAUGHT CELESTE! Her call ended at 8:05 and the Study garden door opened at 8:06. Lock the verdict below!";
        state.c2.msgGood = true;
        sfx().objection();
      } else {
        state.c2.misses++;
        state.c2.msg = "No broken alibi at 8:" + (m < 10 ? "0" : "") + m + " PM. Keep scrubbing!";
        state.c2.msgGood = false;
        sfx().miss();
      }
      renderC2();
    }
    else if (a === "lock2") {
      if (C2.lock.some(function (x) { return state.c2.slots[x.key] == null; })) { state.c2.lockMsg = "Fill all 3 slots first."; renderC2(); return; }
      var right2 = C2.lock.filter(function (x) { return state.c2.slots[x.key] === x.answer; }).length;
      if (right2 === 3) {
        state.c2.done = true; state.c2.secs = Math.round((Date.now() - state.c2.start) / 1000);
        sfx().fanfare(5);
      } else {
        state.c2.lockMsg = right2 + " of 3 right — check the alarm & photo times.";
        sfx().miss();
      }
      renderC2();
    }
    else if (a === "share1" || a === "share2") {
      var text = a === "share1"
        ? "LiarHunt · Red File #1  " + fmt(state.c1.secs) + "\n📌📌📌 → 1️⃣💥 → 🔗🔗💥 → 🔒✅\nWrong wires: " + state.c1.wrongWires + "\nTry it: https://liarhunt.com/?chain=1"
        : "LiarHunt · Timeline File #2  " + fmt(state.c2.secs) + "\n🕰️ → 🚩 8:10 → 🚩 8:06 → 🔒✅\nWrong flags: " + state.c2.misses + "\nTry it: https://liarhunt.com/?chain=1&case=2";
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { act.textContent = "Copied!"; });
      else prompt("Copy your chain result:", text);
    }
  });

  // Ensure root theme wrapper
  app.classList.add("ch-root");
  paint();
})();
