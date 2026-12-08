/* "Today's liar" PROTOTYPE (D-015, docs/design/prototypes/2026-12-08-todays-liar.md). Throwaway.
   Only runs when the link has ?tl=1 (remembered for this tab). Without it the site is unchanged.
   A 60-second lie at the top of the home page: one clue, three statements, tap the one the clue breaks.
   Then the real case card (Open chapter) shows under it. ?tl=1&debug=1 adds a live timer and the run report.
   It never touches Case Week's save, streak or chapters; its own result is kept per date in localStorage. */
(function () {
  "use strict";
  var on = false, debug = false;
  try {
    if (/[?&]tl=1\b/.test(location.search)) sessionStorage.setItem("liarhunt:tl", "1");
    if (/[?&]tl=0\b/.test(location.search)) sessionStorage.removeItem("liarhunt:tl");
    if (/[?&]debug=1\b/.test(location.search)) sessionStorage.setItem("liarhunt:tl-debug", "1");
    on = sessionStorage.getItem("liarhunt:tl") === "1";
    debug = sessionStorage.getItem("liarhunt:tl-debug") === "1";
  } catch (e) { on = /[?&]tl=1\b/.test(location.search); }
  if (!on) return;

  // Seven grown-up micro cases, one a day by date. Each lie needs one small step of thinking, not word matching.
  var CASES = [
    { place: "The Halvorsen Hotel, 2 AM", clue: "A sign on the lobby elevator: OUT OF ORDER, 6 PM to 8 AM. The repair log agrees.",
      say: [["Night clerk", "I sat at the front desk from eight till two. Nobody came down the stairs."],
            ["Guest, room 904", "I went down to the lobby for ice around midnight. Took the elevator both ways."],
            ["Bellhop", "My legs are done. I carried bags up nine floors of stairs, twice."]],
      liar: 1, proof: "The elevator was out of order from 6 PM. Room 904 couldn't have ridden it at midnight." },
    { place: "Corner of 5th and Vine", clue: "Weather service: heavy rain from 9 PM to midnight. The storm drains overflowed.",
      say: [["Cab driver", "I parked out front at ten and ran inside. I was soaked to the bone."],
            ["Neighbor", "I walked my dog at half past ten. Clear, dry night. Lovely, actually."],
            ["Waiter", "Nobody wanted the patio tonight, so I closed it early."]],
      liar: 1, proof: "It poured from nine to midnight. Nobody had a dry walk at 10:30." },
    { place: "An apartment on Delancey", clue: "His phone log: one call that night. It ended at 11:05 PM and lasted 14 minutes.",
      say: [["His brother", "We talked on the phone until about eleven. He sounded fine."],
            ["His friend", "I called him at 10:30, but his line was busy. He was on another call."],
            ["The landlady", "Around eleven I heard him laughing on the phone through the wall."]],
      liar: 1, proof: "A 14-minute call that ended at 11:05 began at 10:51. At 10:30 his line was free." },
    { place: "The Marlowe Gallery", clue: "The alarm log: the back door opened once all evening, at 7:40 PM.",
      say: [["Curator", "I locked up the front at six and left by the front door."],
            ["Guard", "My shift started at eight. I came in the front and never touched the back."],
            ["Cleaner", "I took the trash out the back door at nine, like every night."]],
      liar: 2, proof: "The back door opened once, at 7:40. Nobody went out that way at nine." },
    { place: "A ski cabin, Pine Ridge", clue: "Fresh snow fell from 1 AM. At 6 AM there was one set of footprints in it, going out of the cabin.",
      say: [["Guide", "I slept in the cabin and didn't step outside until the police came at eight."],
            ["Hiker", "I walked up from the road at five to bring everyone breakfast."],
            ["Cook", "I left at half past five to fetch firewood from the truck."]],
      liar: 1, proof: "The only footprints led out. Anyone who walked up at five would have left a trail coming in." },
    { place: "Café Ortolan, Monday morning", clue: "The receipt: two espressos, 8:12 AM, paid with the card ending 4471. That card is Mara's.",
      say: [["Mara", "I bought coffee for me and Leon at eight, then went up to the office."],
            ["Leon", "Mara brought me an espresso at about half past eight."],
            ["Dex", "I paid for the coffees that morning. It was my turn."]],
      liar: 2, proof: "The receipt shows Mara's card. Dex didn't pay." },
    { place: "Building 12, Harbor Street", clue: "The power company: the whole block was dark from 9:00 to 9:45 PM.",
      say: [["Neighbor", "I read by candlelight for a while. It was almost romantic."],
            ["Tenant, 3B", "I watched the nine o'clock game on TV, start to finish."],
            ["Super", "At ten past nine I went down to the basement to check the fuse box."]],
      liar: 1, proof: "The block had no power from nine to 9:45. No TV showed the game from the start." }
  ];
  var START = "2026-12-07"; // #1

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayNo(dateISO) { var a = START.split("-"), b = dateISO.split("-"); return Math.round((new Date(+b[0], +b[1] - 1, +b[2]) - new Date(+a[0], +a[1] - 1, +a[2])) / 864e5) + 1; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function track(name, p) { try { if (window.gtag) window.gtag("event", name, Object.assign({ tl_no: NO }, p || {})); } catch (e) { /* analytics is optional */ } if (debug) console.log("[tl]", name, p || {}); }

  var TODAY = iso(new Date()), NO = Math.max(1, dayNo(TODAY)), CASE = CASES[(NO - 1) % CASES.length];
  var KEY = "liarhunt:tl:" + TODAY, R = null;
  try { R = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { R = null; }
  // R: { picks: [indices], done: 1, caught: bool, secs, open: bool } — run: this page's timing only.
  var run = { shown: 0, first: 0, viewed: false, skipped: false };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) { /* private mode: lasts this visit */ } }

  var css = document.createElement("style");
  css.textContent =
    ".tl { display: grid; gap: 10px; }" +
    ".tl .clue { margin: 0; padding: 10px 12px; border: 2px solid var(--ink); background: var(--red-wash); font-size: 1rem; line-height: 1.4; }" +
    ".tl .clue b { display: block; font-family: var(--mono); font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--red-ink); margin-bottom: 2px; }" +
    ".tl .ask { margin: 2px 0 0; font-weight: 700; }" +
    ".tl .says { display: grid; gap: 8px; }" +
    ".tl .say { display: block; width: 100%; text-align: left; font: inherit; color: var(--ink); background: var(--paper); border: 2px solid var(--ink); border-radius: var(--r); padding: 9px 12px; box-shadow: 3px 3px 0 var(--ink); cursor: pointer; transition: transform 120ms var(--ease), box-shadow 120ms var(--ease); }" +
    ".tl .say:active:not(:disabled) { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--ink); }" +
    ".tl .say:disabled { cursor: default; }" +
    ".tl .say small { display: block; font-family: var(--mono); font-size: 0.7rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-2); }" +
    ".tl .say.no { opacity: 0.45; text-decoration: line-through; text-decoration-color: var(--ink-2); }" +
    ".tl .say.rest { opacity: 0.6; box-shadow: none; }" +
    ".tl .say.liar { border-color: var(--red); box-shadow: 3px 3px 0 var(--red); background: var(--red-wash); }" +
    ".tl .note { margin: 0; font-size: 0.95rem; color: var(--ink-2); min-height: 1.3em; }" +
    ".tl .verdict { margin: 0; font-size: 1rem; }" +
    ".tl .verdict b { color: var(--red-ink); }" +
    ".tl .skip { font-size: 0.9rem; justify-self: start; }" +
    ".tl-bridge { margin: 2px 0 0; padding-top: 12px; border-top: 2px solid var(--ink); font-weight: 700; }" +
    ".tl-dbg { position: fixed; right: 8px; bottom: 8px; z-index: 99; font: 12px/1.3 var(--mono); background: #000c; color: #0f0; padding: 6px 8px; white-space: pre; max-width: 70vw; }" +
    // Desktop: lift the card so the three statements sit on the first screen (1280x800 put them below it).
    "@media (min-width: 701px) { .tl-on .hero-in { padding-top: 32px; } .tl .says { grid-template-columns: repeat(3, 1fr); } .tl .say { display: flex; flex-direction: column; } }" +
    "@media (max-width: 700px) { .tl .say { padding: 8px 10px; } .tl .clue { font-size: 0.95rem; } }";
  document.head.appendChild(css);

  function grid() { return R.picks.map(function (i) { return i === CASE.liar ? "🟩" : "🟥"; }).join(""); }
  function shareText() {
    return "LiarHunt · Today's liar #" + NO + "\n🕵️ " + grid() + (R.caught ? " caught in " + R.secs + "s" : " got away") + "\nliarhunt.com";
  }

  function puzzleHTML() {
    var done = R && R.done, picks = (R && R.picks) || [];
    var says = CASE.say.map(function (s, i) {
      var cls = "say" + (done && i === CASE.liar ? " liar" : picks.indexOf(i) >= 0 && i !== CASE.liar ? " no" : done ? " rest" : "");
      return '<button class="' + cls + '" data-tl="' + i + '" aria-label="' + esc(s[0] + ": " + s[1]) + '"' + (done || picks.indexOf(i) >= 0 ? " disabled" : "") + "><small>" + esc(s[0]) + "</small>&ldquo;" + esc(s[1]) + "&rdquo;</button>";
    }).join("");
    var head = '<div class="meta"><span class="open-dot">Today&rsquo;s liar #' + NO + "</span><span>" + esc(CASE.place) + "</span><span>About 30 seconds</span></div>";
    var body = '<p class="clue"><b>The clue</b>' + esc(CASE.clue) + "</p>" +
      (done ? "" : '<p class="ask">One of them is lying. Tap the line the clue breaks.</p>') +
      '<div class="says">' + says + "</div>";
    var tail;
    if (done) {
      tail = '<p class="verdict">' + (R.caught ? "<b>Caught" + (R.picks.length === 1 ? " on the first try" : "") + ".</b> " : "<b>They got away.</b> ") + esc(CASE.proof) + "</p>" +
        '<div class="row"><button class="btn small" data-tl-act="share">Share</button><span class="hint">' + grid() + (R.caught ? " &middot; " + R.secs + "s" : "") + " &middot; a new liar at midnight</span></div>";
    } else {
      tail = '<p class="note" aria-live="polite">' + (picks.length ? "Not that one. Their story fits the clue. One more try." : "") + "</p>" +
        '<button class="link skip" data-tl-act="skip">Skip to this week&rsquo;s case</button>';
    }
    return '<div class="tl">' + head + body + tail + "</div>";
  }

  // The real case card stays in the DOM; until the liar is done (or skipped) it is hidden under the puzzle.
  function mount() {
    var card = document.querySelector(".hero .today-card");
    if (!card || card.querySelector(".tl")) return;
    document.documentElement.classList.add("tl-on");
    var orig = document.createElement("div");
    orig.className = "tl-orig";
    while (card.firstChild) orig.appendChild(card.firstChild);
    var box = document.createElement("div");
    box.className = "tl-box";
    card.appendChild(box);
    card.appendChild(orig);
    paint(card);
    if (!run.viewed) { run.viewed = true; run.shown = Date.now(); track("tl_view", { already_done: !!(R && R.done) }); }
  }

  function paint(card) {
    card = card || document.querySelector(".hero .today-card");
    if (!card) return;
    var box = card.querySelector(".tl-box"), orig = card.querySelector(".tl-orig");
    box.innerHTML = puzzleHTML();
    var open = (R && R.done) || run.skipped;
    orig.hidden = !open;
    if (open && !card.querySelector(".tl-bridge")) {
      var b = document.createElement("p");
      b.className = "tl-bridge";
      b.textContent = R && R.caught ? "Good eye. This week's case needs it." : "This week's case is a bigger lie.";
      orig.insertBefore(b, orig.firstChild);
    }
    dbg();
  }

  function pick(i) {
    if (!R) R = { picks: [], done: 0 };
    if (R.done || R.picks.indexOf(i) >= 0) return;
    var t = Math.round((Date.now() - run.shown) / 1000);
    if (!R.picks.length) run.first = t;
    R.picks.push(i);
    var right = i === CASE.liar;
    track("tl_pick", { correct: right, try: R.picks.length, seconds: t });
    if (right || R.picks.length >= 2) {
      R.done = 1; R.caught = right; R.secs = t;
      track("tl_done", { caught: right, tries: R.picks.length, seconds: t, first_tap_seconds: run.first });
    }
    save();
    paint();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-tl],[data-tl-act]");
    if (b) {
      if (b.hasAttribute("data-tl")) pick(+b.getAttribute("data-tl"));
      else if (b.getAttribute("data-tl-act") === "skip") { run.skipped = true; track("tl_skip", { seconds: Math.round((Date.now() - run.shown) / 1000) }); paint(); }
      else if (b.getAttribute("data-tl-act") === "share") {
        var txt = shareText();
        track("tl_share", {});
        if (navigator.share) navigator.share({ text: txt }).catch(function () { /* closed */ });
        else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { b.textContent = "Copied"; }, function () { /* no clipboard */ });
      }
      return;
    }
    // The bridge: did the liar lead into the chapter?
    var a = e.target.closest && e.target.closest('.today-card a[href^="#/ch/"]');
    if (a) track("tl_open_chapter", { chapter: +a.getAttribute("href").replace(/\D/g, ""), tl_done: !!(R && R.done), tl_caught: !!(R && R.caught), skipped: run.skipped });
  });

  var dbox = null;
  function dbg() {
    if (!debug) return;
    if (!dbox) { dbox = document.createElement("div"); dbox.className = "tl-dbg"; document.body.appendChild(dbox); setInterval(dbg, 500); }
    dbox.textContent = "TL #" + NO + " (" + TODAY + ")  liar=" + CASE.liar + "\n" +
      (run.shown ? "on screen " + Math.round((Date.now() - run.shown) / 1000) + "s" : "not shown") +
      (run.first ? "  first tap " + run.first + "s" : "") + "\n" +
      (R ? "picks " + JSON.stringify(R.picks) + (R.done ? "  done, caught=" + R.caught + " in " + R.secs + "s" : "") : "no picks");
  }

  // Case Week redraws the home page with innerHTML on every route; put the liar back each time.
  new MutationObserver(function () { if (!location.hash || location.hash === "#" || location.hash === "#/") mount(); })
    .observe(document.getElementById("app") || document.body, { childList: true });
  mount();
})();
