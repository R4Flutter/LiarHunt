/*
  LIARHUNT — Multi-Step Innovative Prototypes (js/chain.js)
  Activated ONLY on ?chain=1 (never touches live home page or main).

  Clarity-first UX:
    - One bright "DO THIS NOW" mission banner tells you the exact next tap
    - Dimmed inactive sections lock focus onto the active step
    - Numbered circular clue markers (1, 2, 3) on the scene
    - Live [Pin 1] + [Pin 2] -> [Suspect] formula bar
    - Optional "Need a hint?" button on every step
    - Case 2 displays EVERY suspect's alibi card + clickable timestamp jump pills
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
     CASE 1: RED-STRING DOMINO — "The Snowcat Shed"
     ===================================================================== */
  var C1 = {
    scene: "assets/story/whiteout/cover-wide-sm.webp",
    anchor: "STORM ENDED 8:00 PM · LOCKED 7:30 PM",
    hotspots: [
      { id: "tracks",  n: 1, x: 34, y: 89, r: 7, title: "Fresh Boot Prints", desc: "Crisp tracks ABOVE the 8:00 PM snow." },
      { id: "cutters", n: 2, x: 52, y: 76, r: 8, title: "Cut Lock & Cutters", desc: "Padlock snapped open on the step." },
      { id: "beanie",  n: 3, x: 70, y: 80, r: 7, title: "Red Beanie", desc: "Dropped on the step, cold & damp." }
    ],
    bonusPin: { id: "eli_note", title: "Eli's Witness Note", desc: "Door cut BEFORE 8:10 PM. Red beanie lay on step." },
    suspects: [
      {
        id: "eli", name: "Eli", role: "Groomer",
        img: "assets/story/whiteout/eli-sm.webp",
        caught: "assets/story/whiteout/eli-caught.webp",
        vague: "I stayed warm inside the lodge all evening.",
        pressed: "Nobody even crossed the snow after 8:00 PM!",
        need: ["tracks"],
        confess: "Okay! I stepped out at 8:10 to check the heater. The lock was already cut, and a red beanie lay on the step before I arrived."
      },
      {
        id: "brooke", name: "Brooke", role: "Rival",
        img: "assets/story/whiteout/brooke-sm.webp",
        caught: "assets/story/whiteout/brooke-caught.webp",
        vague: "I wasn't anywhere near that shed tonight.",
        pressed: "I kept my red beanie on in the boot room until 8:15!",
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
     CASE 2: LIVE TIME-SCRUBBER — "The Study & Dinner"
     ===================================================================== */
  var C2 = {
    study: "assets/story/last-will/cover-wide-sm.webp",
    dining: "assets/story/last-will/dining-sm.webp",
    anchor: "DINNER 8:00–8:20 PM · ALARM + PHOTO",
    people: {
      bee:     { name: "Bee",     img: "assets/story/last-will/bee-sm.webp",     caught: "assets/story/last-will/bee-caught.webp",     claim: "“I never left the dining table.”", track: true },
      celeste: { name: "Celeste", img: "assets/story/last-will/celeste-sm.webp", caught: "assets/story/last-will/celeste-caught.webp", claim: "“On the porch phone from 8:00 to 8:15.”", track: true },
      grant:   { name: "Grant",   img: "assets/story/last-will/grant-sm.webp",   caught: "assets/story/last-will/grant-caught.webp",   claim: "Stayed at table (seen in 8:10 photo)", track: false },
      hollis:  { name: "Hollis",  img: "assets/story/last-will/hollis-sm.webp",  caught: "assets/story/last-will/hollis-caught.webp",  claim: "Stayed at table (seen in 8:10 photo)", track: false }
    },
    events: {
      0:  "8:00 PM · Everyone sits down to dinner",
      3:  "8:03 PM · ALARM: Front door opens (Celeste steps out)",
      5:  "8:05 PM · PORCH CAM: Celeste hangs up → walks to side garden gate",
      6:  "8:06 PM · ALARM: Study's GARDEN door OPENS",
      8:  "8:08 PM · ALARM: Kitchen door opens (Bee leaves the table!)",
      10: "8:10 PM · PHOTO: Grant & Hollis seated — Bee's & Celeste's chairs EMPTY",
      11: "8:11 PM · ALARM: Kitchen door closes (Bee returns)",
      12: "8:12 PM · ALARM: Study's GARDEN door SHUTS",
      15: "8:15 PM · ALARM: Front door opens (Celeste comes back in)"
    },
    jumps: [0, 3, 5, 6, 8, 10, 12, 15],
    lock: [
      { key: "who",  label: "WHO",    opts: ["Bee", "Celeste", "Grant"], answer: 1 },
      { key: "how",  label: "DOOR",   opts: ["Hall door", "Kitchen door", "Garden door"], answer: 2 },
      { key: "when", label: "WINDOW", opts: ["8:00–8:03", "8:06–8:12", "8:15–8:20"], answer: 1 }
    ]
  };

  /* ---------- state ---------- */
  var state = {
    tab: qs.get("case") === "2" ? 2 : 1,
    showHint: false,
    c1: freshC1(),
    c2: freshC2()
  };
  function freshC1() {
    return {
      pinned: [], pressed: {}, selectedPins: [], wires: [], broken: {}, clearedDale: false,
      wrongWires: 0, msg: "", msgTone: "", slots: { who: null, when: null, how: null },
      activeSlot: "who", lockMsg: "", done: false, start: Date.now(), secs: 0
    };
  }
  function freshC2() {
    return {
      min: 0, caughtBee: false, caughtCeleste: false,
      msg: "", msgTone: "", misses: 0, slots: { who: null, how: null, when: null },
      activeSlot: "who", lockMsg: "", done: false, start: Date.now(), secs: 0
    };
  }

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
     CASE 1: RED-STRING DOMINO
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
  function pinTitle(id) {
    var found = allPins().filter(function (p) { return p.id === id; })[0];
    return found ? found.title : id;
  }

  function c1Mission(ph) {
    var s = state.c1;
    var anyPressed = Object.keys(s.pressed).length > 0;
    if (ph === 0) return { label: "Step 1 of 4 · Gather Evidence", text: "Tap the 3 yellow numbered circles (1, 2, 3) in the snow picture.", hint: "Look at the bottom of the picture: ① boot prints on the left, ② padlock & cutters in the middle, ③ red beanie on the right." };
    if (ph === 1) {
      if (!anyPressed) return { label: "Step 2 of 4 · Interrogate", text: "Tap the red PRESS ALIBI button on a suspect to force a slip.", hint: "Start with Eli — press his alibi, then select 'Fresh Boot Prints' from your evidence board and wire it to him!" };
      if (!s.selectedPins.length) return { label: "Step 2 of 4 · Pick Proof", text: "Now tap a clue card on your Evidence Board below the picture.", hint: "Look at what Eli claimed ('Nobody crossed the snow after 8:00 PM') — pick 'Fresh Boot Prints' and click Eli's WIRE button." };
      return { label: "Step 2 of 4 · Snap Red String", text: "Tap the pulsing WIRE button on the suspect whose lie this clue breaks!", hint: "Fresh Boot Prints breaks Eli's claim that nobody crossed the snow after 8:00 PM." };
    }
    if (ph === 2) {
      if (!s.pressed.brooke) return { label: "Step 3 of 4 · Double-Wire Combo", text: "Eli dropped a golden clue! Now tap PRESS ALIBI on Brooke.", hint: "Press Brooke to hear her beanie alibi, then select BOTH 'Red Beanie' AND '★ Eli's Witness Note' together." };
      if (s.selectedPins.length < 2) return { label: "Step 3 of 4 · Select 2 Clues Together", text: "Tap 2 clue cards together (" + s.selectedPins.length + "/2 chosen) to break Brooke.", hint: "Tap 'Red Beanie' AND '★ Eli's Witness Note' so both glow yellow — then wire both onto Brooke!" };
      return { label: "Step 3 of 4 · Double-Wire!", text: "2 clues locked! Tap Brooke's red WIRE 2 PINS button!", hint: "Click WIRE 2 PINS on Brooke to shatter her alibi." };
    }
    if (ph === 3) return { label: "Step 4 of 4 · Close the File", text: "Fill the 3 blanks in the Final Verdict below and hit Close the Case.", hint: "Who: Brooke · When: Before 8:10 · How: Bolt cutters." };
    return { label: "Solved!", text: "Clean work — try Case 2 (Time-Scrubber) next!", hint: "" };
  }

  function renderC1() {
    var s = state.c1, ph = c1Phase(), mis = c1Mission(ph);
    var rails = ["1. Pin clues", "2. Break Eli", "3. Double-wire", "4. Close file"].map(function (lbl, i) {
      var cls = i < ph ? "done" : i === ph ? "now" : "";
      return '<div class="ch-rail-step ' + cls + '"><b>' + (i < ph ? "✓" : i + 1) + "</b><span>" + lbl + "</span></div>";
    }).join("");

    var spots = C1.hotspots.map(function (h) {
      var ok = s.pinned.indexOf(h.id) >= 0;
      return '<button class="ch-hotspot' + (ok ? " pinned" : "") + '" data-pin-spot="' + h.id + '"' +
        ' style="left:' + h.x + "%;top:" + h.y + "%;width:" + (h.r * 2) + '%"' +
        ' aria-label="Clue ' + h.n + ": " + esc(h.title) + '"' + (ok ? " disabled" : "") + ">" +
        "<b>" + (ok ? "✓" : h.n) + "</b></button>";
    }).join("");

    var pins = allPins();
    var canSelectPins = (ph === 1 || ph === 2) && !s.done;
    var pinCards = pins.map(function (p) {
      var sel = s.selectedPins.indexOf(p.id) >= 0;
      var pulse = canSelectPins && !sel && ((ph === 1 && Object.keys(s.pressed).length > 0 && s.selectedPins.length === 0) || (ph === 2 && s.pressed.brooke && s.selectedPins.length < 2));
      return '<button class="ch-pin' + (p.bonus ? " bonus" : "") + (sel ? " selected" : "") + (pulse ? " pick-me" : "") + '"' +
        ' data-pin-id="' + p.id + '"' + (canSelectPins ? "" : " disabled") + ">" +
        "<b>" + (p.bonus ? "★ " : "") + esc(p.title) + "</b><span>" + esc(p.desc) + "</span></button>";
    }).join("");
    for (var e = s.pinned.length; e < C1.hotspots.length; e++) {
      pinCards += '<div class="ch-pin empty">Tap circle ' + (e + 1) + " above</div>";
    }

    // Live formula bar during Steps 2 & 3 so the player literally SEES the wire equation!
    var formulaHtml = "";
    if (ph === 1 || ph === 2) {
      var p1 = s.selectedPins[0] ? pinTitle(s.selectedPins[0]) : "Pick Clue 1";
      var p2 = ph === 2 ? (s.selectedPins[1] ? pinTitle(s.selectedPins[1]) : "Pick Clue 2") : "";
      formulaHtml = '<div class="ch-formula">' +
        '<span class="ch-fslot' + (s.selectedPins[0] ? " on" : "") + '">' + esc(p1) + "</span>" +
        (ph === 2 ? '<span>+</span><span class="ch-fslot' + (s.selectedPins[1] ? " on" : "") + '">' + esc(p2) + "</span>" : "") +
        '<span class="ch-farrow">──🔴──▶</span>' +
        '<span class="ch-fslot target">' + (s.selectedPins.length ? "Tap WIRE on suspect" : "Press a suspect first") + "</span>" +
        (s.selectedPins.length ? '<button class="ch-tab" data-ch="clearpins">Clear</button>' : "") +
        "</div>";
    }

    var susUnlocked = ph >= 1;
    var hasSelected = s.selectedPins.length > 0;
    var susCards = C1.suspects.map(function (su) {
      var isPressed = !!s.pressed[su.id];
      var isBroken = !!s.broken[su.id];
      var targetable = susUnlocked && hasSelected && isPressed && !isBroken;
      var glowPress = susUnlocked && !isPressed && !isBroken && ((ph === 1 && Object.keys(s.pressed).length === 0) || (ph === 2 && su.id === "brooke"));
      var btn = "";
      if (!susUnlocked) btn = '<button class="ch-press-btn" disabled>Pin 3 clues first</button>';
      else if (isBroken) btn = '<div class="ch-confess">' + esc(su.confess) + "</div>";
      else if (!isPressed) btn = '<button class="ch-press-btn' + (glowPress ? " glow" : "") + '" data-press="' + su.id + '">PRESS ALIBI</button>';
      else if (targetable) btn = '<button class="ch-wire-btn" data-wire="' + su.id + '">WIRE ' + s.selectedPins.length + (s.selectedPins.length > 1 ? " PINS" : " PIN") + " →</button>";
      else btn = '<button class="ch-press-btn" disabled>Select clue card(s) ↑</button>';

      return '<article class="ch-sus' + (targetable ? " targetable" : "") + (isBroken ? " broken" : "") + (su.id === "dale" && s.clearedDale ? " cleared" : "") + '" id="sus-' + su.id + '">' +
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
        var val = s.slots[x.key], txt = val != null ? x.opts[val] : x.label + "?";
        var pre = idx === 0 ? "" : idx === 1 ? " cut the lock " : " using ";
        return pre + '<button class="ch-slot' + (val != null ? " filled" : "") + (s.activeSlot === x.key ? " active" : "") + '" data-slot="' + x.key + '">' + esc(txt) + "</button>";
      }).join("");
      var opts = activeDef.opts.map(function (o, idx) {
        return '<button class="ch-opt' + (s.slots[activeDef.key] === idx ? " on" : "") + '" data-opt="' + idx + '">' + esc(o) + "</button>";
      }).join("");
      lockHtml = '<section class="ch-lock" id="ch-lock"><h3>Step 4 · Lock the Final Verdict</h3>' +
        '<p class="ch-sentence">' + sentence + ".</p>" +
        '<div class="ch-opts">' + opts + "</div>" +
        '<button class="ch-btn" data-ch="lock1">Close the case →</button>' +
        (s.lockMsg ? '<p class="ch-msg">' + esc(s.lockMsg) + "</p>" : "") + "</section>";
    }

    var doneHtml = "";
    if (s.done) {
      doneHtml = '<section class="ch-done"><div class="ch-done-stamp">CASE CLOSED</div>' +
        '<div class="ch-chain-line">📌📌📌 → 1️⃣💥 → 🔗🔗💥 → 🔒✅</div>' +
        '<p class="ch-done-meta">Time: ' + fmt(s.secs) + " · Wrong wires: " + s.wrongWires + (s.wrongWires === 0 ? " · CLEAN CHAIN" : "") + "</p>" +
        '<div class="ch-done-btns">' +
        '<button class="ch-btn" data-ch="share1">Copy chain share</button>' +
        '<button class="ch-btn alt" data-ch="tab2">Play Case 2: Time-Scrubber →</button>' +
        '<button class="ch-btn alt sm" data-ch="reset1">Replay</button></div></section>';
    }

    app.innerHTML = header() + '<main class="ch-wrap">' +
      '<div class="ch-rail">' + rails + "</div>" +
      '<div class="ch-mission' + (s.done ? " done" : "") + '"><div class="ch-mission-txt"><small>' + esc(mis.label) + "</small><b>" + esc(mis.text) + "</b></div>" +
      (mis.hint ? '<button class="ch-hint-btn" data-ch="hint">' + (state.showHint ? "Hide hint" : "💡 Hint") + "</button>" : "") + "</div>" +
      (state.showHint && mis.hint ? '<div class="ch-hint-box">💡 ' + esc(mis.hint) + "</div>" : "") +
      '<div class="ch-head"><h1 class="ch-title">The Snowcat Shed <em>· Red-String Domino</em></h1><span class="ch-anchor">' + esc(C1.anchor) + "</span></div>" +
      (s.msg ? '<div class="ch-feedback ' + (s.msgTone || "") + '">' + esc(s.msg) + "</div>" : "") +
      '<div class="ch-board" id="ch-board">' +
      '<svg class="ch-strings" id="ch-strings"></svg>' +
      '<div class="ch-scene' + (ph === 0 ? " active" : "") + '"><img src="' + C1.scene + '" alt="Snowy shed with fresh boot prints, cut padlock, bolt cutters, and red beanie">' + spots +
      '<span class="ch-scene-pill">' + (ph === 0 ? "Tap circles 1, 2, 3 (" + s.pinned.length + "/3)" : "All 3 clues pinned ✓") + "</span></div>" +
      '<div class="ch-section' + (ph === 0 ? " dimmed" : "") + '">' +
      '<div class="ch-section-h"><span>Evidence Board (' + pins.length + ' pins)</span><span class="ch-step-pill">' + (ph === 0 ? "Unlocks in Step 2" : ph === 2 ? "Pick 2 together" : "Pick proof") + "</span></div>" +
      '<div class="ch-pins">' + pinCards + "</div>" + formulaHtml + "</div>" +
      '<div class="ch-section' + (ph === 0 ? " dimmed" : "") + '">' +
      '<div class="ch-section-h"><span>Suspects</span><span class="ch-step-pill">' + (ph === 0 ? "Locked — pin 3 clues first" : "Press → Wire") + "</span></div>" +
      '<div class="ch-suspects">' + susCards + "</div></div>" +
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
      html += '<path class="' + (w.combo ? "combo" : "") + '" d="M ' + x1 + " " + y1 + " Q " + ((x1 + x2) / 2) + " " + ((y1 + y2) / 2 + 18) + " " + x2 + " " + y2 + '"/>';
    });
    svg.innerHTML = html;
  }
  window.addEventListener("resize", function () { if (state.tab === 1) drawStrings(); });

  /* =====================================================================
     CASE 2: LIVE TIME-SCRUBBER
     ===================================================================== */
  function roomsAt(m) {
    var r = { Dining: ["grant", "hollis"], Porch: [], Kitchen: [], Study: [] };
    if (m < 8 || m > 11) r.Dining.push("bee"); else r.Kitchen.push("bee");
    if (m < 3 || m >= 15) r.Dining.push("celeste");
    else if (m >= 3 && m < 5) r.Porch.push("celeste");
    else if (m >= 6 && m <= 12) r.Study.push("celeste");
    return r;
  }

  function c2Mission() {
    var s = state.c2;
    if (s.done) return { label: "Solved!", text: "You caught both overlapping alibis and closed the timeline!", hint: "" };
    if (!s.caughtBee) return { label: "Mission 1 of 3 · Catch Bee", text: "Bee says she NEVER left the table. Slide (or tap a time pill) to when she slips out, then tap FLAG.", hint: "Tap the 8:08 or 8:10 button right below the slider, then hit FLAG." };
    if (!s.caughtCeleste) return { label: "Mission 2 of 3 · Catch Celeste", text: "Celeste says she stayed on the porch phone 8:00–8:15. Find when the Study door opens, then tap FLAG.", hint: "Tap the 8:06 or 8:12 pill — her call ended at 8:05 right as the Study garden door opened — then hit FLAG." };
    return { label: "Mission 3 of 3 · Lock Verdict", text: "Fill the 3 blanks below to close the timeline!", hint: "Who: Celeste · Door: Garden door · Window: 8:06–8:12." };
  }

  function renderRoomsHtml(m) {
    var s = state.c2, rooms = roomsAt(m);
    var isClashBee = m >= 8 && m <= 11 && !s.caughtBee;
    var isClashCel = m >= 6 && m <= 12 && s.caughtBee && !s.caughtCeleste;
    return Object.keys(rooms).map(function (rm) {
      var hot = (rm === "Kitchen" && isClashBee) || (rm === "Study" && isClashCel);
      var toks = rooms[rm].map(function (pid) {
        var p = C2.people[pid];
        var caught = (pid === "bee" && s.caughtBee) || (pid === "celeste" && s.caughtCeleste);
        return '<span class="ts-tok' + (hot && (pid === "bee" || pid === "celeste") ? " sus" : "") + '"><img src="' + (caught ? p.caught : p.img) + '" alt="">' + esc(p.name) + "</span>";
      }).join("");
      return '<div class="ts-room' + (hot ? " hot" : "") + '"><h4>' + rm + '</h4><div class="ts-tokens">' + (toks || '<span style="font-size:.7rem;opacity:.45">Empty</span>') + "</div></div>";
    }).join("");
  }

  function renderC2() {
    var s = state.c2, m = s.min, mis = c2Mission();
    var clockTxt = "8:" + (m < 10 ? "0" : "") + m + " PM";
    var evTxt = C2.events[m] || (m >= 6 && m <= 12 ? "8:" + (m < 10 ? "0" : "") + m + " PM · Study's GARDEN door stands OPEN" : clockTxt + " · Quiet minute — slide or tap a pill below");
    var isHot = (m >= 8 && m <= 11 && !s.caughtBee) || (m >= 6 && m <= 12 && s.caughtBee && !s.caughtCeleste);
    var ph = s.done ? 3 : s.caughtCeleste ? 2 : s.caughtBee ? 1 : 0;

    var rails = ["1. Catch Bee", "2. Catch Celeste", "3. Close file"].map(function (lbl, i) {
      var cls = i < ph ? "done" : i === ph ? "now" : "";
      return '<div class="ch-rail-step ' + cls + '"><b>' + (i < ph ? "✓" : i + 1) + "</b><span>" + lbl + "</span></div>";
    }).join("");

    // Show EVERY suspect's alibi clearly right above the scenes!
    var alibiHtml = ["bee", "celeste"].map(function (pid) {
      var p = C2.people[pid];
      var caught = (pid === "bee" && s.caughtBee) || (pid === "celeste" && s.caughtCeleste);
      var status = caught ? "✓ CAUGHT!" : (pid === "bee" && !s.caughtBee ? "⚠ CHECK HER CLAIM" : pid === "celeste" && s.caughtBee ? "⚠ CHECK HER CLAIM" : "Waiting…");
      return '<div class="ts-alibi ' + (caught ? "caught" : "suspect") + '"><img src="' + (caught ? p.caught : p.img) + '" alt=""><div><b>' + esc(p.name) + "</b><span>" + esc(p.claim) + "</span><em>" + status + "</em></div></div>";
    }).join("");

    var jumps = C2.jumps.map(function (t) {
      return '<button class="ts-jump' + (t === m ? " now" : "") + '" data-jump="' + t + '">8:' + (t < 10 ? "0" : "") + t + "</button>";
    }).join("");

    var lockHtml = "";
    if (s.caughtCeleste && !s.done) {
      var activeDef = C2.lock.filter(function (x) { return x.key === s.activeSlot; })[0] || C2.lock[0];
      var sentence = C2.lock.map(function (x, idx) {
        var val = s.slots[x.key], txt = val != null ? x.opts[val] : x.label + "?";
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
        (s.lockMsg ? '<p class="ch-msg">' + esc(s.lockMsg) + "</p>" : "") + "</section>";
    }

    var doneHtml = "";
    if (s.done) {
      doneHtml = '<section class="ch-done"><div class="ch-done-stamp">CASE CLOSED</div>' +
        '<div class="ch-chain-line">🕰️ → 🚩 8:10 → 🚩 8:06 → 🔒✅</div>' +
        '<p class="ch-done-meta">Time: ' + fmt(s.secs) + " · Wrong flags: " + s.misses + "</p>" +
        '<div class="ch-done-btns">' +
        '<button class="ch-btn" data-ch="share2">Copy timeline share</button>' +
        '<button class="ch-btn alt" data-ch="tab1">Back to Case 1: Red-String</button>' +
        '<button class="ch-btn alt sm" data-ch="reset2">Replay</button></div></section>';
    }

    app.innerHTML = header() + '<main class="ch-wrap">' +
      '<div class="ch-rail">' + rails + "</div>" +
      '<div class="ch-mission' + (s.done ? " done" : "") + '"><div class="ch-mission-txt"><small>' + esc(mis.label) + "</small><b>" + esc(mis.text) + "</b></div>" +
      (mis.hint ? '<button class="ch-hint-btn" data-ch="hint">' + (state.showHint ? "Hide hint" : "💡 Hint") + "</button>" : "") + "</div>" +
      (state.showHint && mis.hint ? '<div class="ch-hint-box">💡 ' + esc(mis.hint) + "</div>" : "") +
      '<div class="ch-head"><h1 class="ch-title">The Will <em>· Live Time-Scrubber</em></h1><span class="ch-anchor">' + esc(C2.anchor) + "</span></div>" +
      '<div class="ts-alibis">' + alibiHtml + "</div>" +
      (s.msg ? '<div class="ch-feedback ' + (s.msgTone || "") + '">' + esc(s.msg) + "</div>" : "") +
      '<div class="ts-scenes">' +
      '<div class="ts-frame"><img src="' + C2.study + '" alt="Adelaide study"><span class="ts-frame-tag">Study (garden door)</span>' + (m >= 6 && m <= 12 ? '<span class="ts-alert-badge">DOOR OPEN</span>' : "") + "</div>" +
      '<div class="ts-frame"><img src="' + C2.dining + '" alt="Dining room"><span class="ts-frame-tag">Dining Room</span>' + (m === 10 ? '<span class="ts-alert-badge">8:10 PHOTO</span>' : "") + "</div></div>" +
      '<section class="ts-console">' +
      '<div class="ts-clock-row"><div class="ts-big-clock" id="ts-clock">' + clockTxt + '</div><div class="ts-event-pill' + (isHot ? " clash" : "") + '" id="ts-ev">' + esc(evTxt) + "</div></div>" +
      '<div class="ts-slider-wrap"><input class="ts-slider" id="ts-slider" type="range" min="0" max="20" step="1" value="' + m + '" aria-label="Time between 8:00 and 8:20 PM">' +
      '<div class="ts-jumps" id="ts-jumps">' + jumps + "</div></div>" +
      '<div class="ts-rooms" id="ts-rooms">' + renderRoomsHtml(m) + "</div>" +
      '<div class="ts-flag-row"><span style="font-size:.82rem;color:#b8c0d9">Tap a red room moment, then hit Flag:</span>' +
      (!s.caughtCeleste ? '<button class="ch-btn sm" data-ch="flag">🚩 Flag ' + clockTxt + "</button>" : "") +
      "</div></section>" + lockHtml + doneHtml + "</main>";
    startTimer();
  }

  function updateScrubberInPlace(m) {
    var s = state.c2; s.min = m;
    var clockTxt = "8:" + (m < 10 ? "0" : "") + m + " PM";
    var evTxt = C2.events[m] || (m >= 6 && m <= 12 ? "8:" + (m < 10 ? "0" : "") + m + " PM · Study's GARDEN door stands OPEN" : clockTxt + " · Quiet minute — slide or tap a pill below");
    var isHot = (m >= 8 && m <= 11 && !s.caughtBee) || (m >= 6 && m <= 12 && s.caughtBee && !s.caughtCeleste);
    var cEl = document.getElementById("ts-clock"); if (cEl) cEl.textContent = clockTxt;
    var eEl = document.getElementById("ts-ev"); if (eEl) { eEl.textContent = evTxt; eEl.className = "ts-event-pill" + (isHot ? " clash" : ""); }
    var sl = document.getElementById("ts-slider"); if (sl) sl.value = String(m);
    var flagBtn = document.querySelector('[data-ch="flag"]'); if (flagBtn) flagBtn.textContent = "🚩 Flag " + clockTxt;
    var rmEl = document.getElementById("ts-rooms"); if (rmEl) rmEl.innerHTML = renderRoomsHtml(m);
    document.querySelectorAll("[data-jump]").forEach(function (b) { b.classList.toggle("now", +b.getAttribute("data-jump") === m); });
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

  function paint() {
    document.title = (state.tab === 1 ? "Red-String Domino" : "Live Time-Scrubber") + " | LiarHunt Prototype";
    if (state.tab === 1) renderC1(); else renderC2();
  }

  /* ---------- interactions ---------- */
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "ts-slider") { sfx().tap(); updateScrubberInPlace(+e.target.value); }
  });

  document.addEventListener("click", function (e) {
    var jmp = e.target.closest && e.target.closest("[data-jump]");
    if (jmp) { sfx().tap(); updateScrubberInPlace(+jmp.getAttribute("data-jump")); return; }

    var spot = e.target.closest && e.target.closest("[data-pin-spot]");
    if (spot) {
      var id = spot.getAttribute("data-pin-spot");
      if (state.c1.pinned.indexOf(id) < 0) {
        state.c1.pinned.push(id); sfx().lock();
        state.c1.msg = state.c1.pinned.length === C1.hotspots.length
          ? "All 3 clues pinned! Now tap the red PRESS ALIBI button on a suspect below."
          : "Pinned clue " + state.c1.pinned.length + " of 3! Tap the remaining pulsing circle(s).";
        state.c1.msgTone = "good";
        renderC1();
      }
      return;
    }

    var pinBtn = e.target.closest && e.target.closest("[data-pin-id]");
    if (pinBtn && !pinBtn.disabled) {
      var pid = pinBtn.getAttribute("data-pin-id"), arr = state.c1.selectedPins, at = arr.indexOf(pid);
      if (at >= 0) arr.splice(at, 1);
      else { if (arr.length >= 2) arr.shift(); arr.push(pid); }
      sfx().tap(); state.c1.msg = ""; renderC1(); return;
    }

    var pressBtn = e.target.closest && e.target.closest("[data-press]");
    if (pressBtn) {
      var sid = pressBtn.getAttribute("data-press");
      state.c1.pressed[sid] = true; sfx().paper();
      state.c1.msg = "Pressed! Now tap a clue card on your Evidence Board above, then hit WIRE.";
      state.c1.msgTone = "";
      renderC1(); return;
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
        state.c1.selectedPins = []; state.showHint = false; sfx().objection();
        state.c1.msg = target === "eli"
          ? "BOOM! Eli cracked — golden clue ★ Eli's Witness Note added to your Evidence Board! Now press Brooke & pick 2 clues."
          : "BOOM! Double-wire broke Brooke! Scroll down to lock the 3-slot Final Verdict.";
        state.c1.msgTone = "good";
        renderC1();
        if (target === "brooke") setTimeout(function () { var lk = document.getElementById("ch-lock"); if (lk) lk.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250);
      } else {
        state.c1.wrongWires++; sfx().miss();
        if (target === "dale") { state.c1.clearedDale = true; state.c1.msg = "No clue contradicts Dale — he's clean. Try someone else!"; }
        else if (target === "brooke" && sel.length === 1 && sel[0] === "beanie") state.c1.msg = "Close! Red Beanie alone isn't enough — add ★ Eli's Witness Note (select 2 pins together!).";
        else state.c1.msg = "That clue doesn't break " + su.name + "'s quote. Check the timestamp & words.";
        state.c1.msgTone = "bad";
        renderC1();
        var card = document.getElementById("sus-" + target); if (card) card.classList.add("shake");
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
    if (a === "tab1") { state.tab = 1; state.showHint = false; sfx().paper(); paint(); }
    else if (a === "tab2") { state.tab = 2; state.showHint = false; sfx().paper(); paint(); }
    else if (a === "hint") { state.showHint = !state.showHint; sfx().tap(); paint(); }
    else if (a === "mute") { sfx().toggleMute(); paint(); }
    else if (a === "clearpins") { state.c1.selectedPins = []; state.c1.msg = ""; renderC1(); }
    else if (a === "reset1") { state.c1 = freshC1(); state.showHint = false; renderC1(); }
    else if (a === "reset2") { state.c2 = freshC2(); state.showHint = false; renderC2(); }
    else if (a === "lock1") {
      if (C1.lock.some(function (x) { return state.c1.slots[x.key] == null; })) { state.c1.lockMsg = "Fill all 3 blanks first."; renderC1(); return; }
      var right1 = C1.lock.filter(function (x) { return state.c1.slots[x.key] === x.answer; }).length;
      if (right1 === 3) { state.c1.done = true; state.c1.secs = Math.round((Date.now() - state.c1.start) / 1000); sfx().fanfare(5); }
      else { state.c1.lockMsg = right1 + " of 3 right — check your red strings."; sfx().miss(); }
      renderC1();
    }
    else if (a === "flag") {
      var m = state.c2.min;
      if (!state.c2.caughtBee && m >= 8 && m <= 11) {
        state.c2.caughtBee = true; state.showHint = false;
        state.c2.msg = "CAUGHT BEE at 8:" + (m < 10 ? "0" : "") + m + "! She slipped out the kitchen door — now find when CELESTE could enter the Study.";
        state.c2.msgTone = "good"; sfx().objection();
      } else if (state.c2.caughtBee && !state.c2.caughtCeleste && m >= 6 && m <= 12) {
        state.c2.caughtCeleste = true; state.showHint = false;
        state.c2.msg = "CAUGHT CELESTE! Call ended at 8:05, Study garden door opened at 8:06. Lock the verdict below!";
        state.c2.msgTone = "good"; sfx().objection();
      } else {
        state.c2.misses++;
        state.c2.msg = "No broken alibi at 8:" + (m < 10 ? "0" : "") + m + " PM. Look for a glowing RED room!";
        state.c2.msgTone = "bad"; sfx().miss();
      }
      renderC2();
    }
    else if (a === "lock2") {
      if (C2.lock.some(function (x) { return state.c2.slots[x.key] == null; })) { state.c2.lockMsg = "Fill all 3 blanks first."; renderC2(); return; }
      var right2 = C2.lock.filter(function (x) { return state.c2.slots[x.key] === x.answer; }).length;
      if (right2 === 3) { state.c2.done = true; state.c2.secs = Math.round((Date.now() - state.c2.start) / 1000); sfx().fanfare(5); }
      else { state.c2.lockMsg = right2 + " of 3 right — check the alarm & photo times."; sfx().miss(); }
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

  app.classList.add("ch-root");
  paint();
})();
