/*
  LIARHUNT — "The Snap" (js/picdaily.js)
  Gate 0 viral test build, activated on ?pic=1 (or ?p=<day> / #/pic / /c/p* challenge).

  One game, one move:
    1. Look at one illustrated noir picture, 3 comic faces, 1 short line each (<= 6 words).
    2. Pull a red string from the liar's face directly onto the proof inside the picture
       (drag with a rising creak + above-finger loupe, OR tap face then tap picture).
    3. Dead silence -> SNAP zoom -> quote tears in half -> face flips -> red LIAR stamp ->
       points count up out of 1,000 (5,000 a day).

  Uses 100% existing, visually-verified artwork from assets/story/ (0 new image credits).
  Every proof coordinate was verified against pixel grids at natural aspect ratios.
*/
(function () {
  "use strict";

  var qs = new URLSearchParams(location.search);
  // The Snap is LiarHunt (owner, 2026-12-26). Only old shared links (a chapter, the written Daily 5, ?chain=1) still open the
  // earlier games: index.html sets LH_OLD for those and loads their files.
  if (window.LH_OLD) return;

  var LAUNCH = ((window.WL_CONFIG || {}).launchDate) || "2026-10-26";
  var SAVE_KEY = "liarhunt:snap:v1";
  var API = window.LH_API || { post: function () { return Promise.resolve(null); }, MIN: 20 };
  var BONUS_WINDOW = 25; // seconds for speed bonus (400 pts max)
  var BASE_PTS = 600;
  var HALF_PTS = 300;
  var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- UTC global day sync ---------- */
  function utcISO(d) { return d.toISOString().slice(0, 10); }
  function todayUTC() { return utcISO(new Date()); }
  function dayNumber(dateISO) {
    var p = dateISO.split("-"), l = LAUNCH.split("-");
    return Math.max(1, Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(+l[0], +l[1] - 1, +l[2])) / 864e5) + 1);
  }
  function baseDayNo() { return +qs.get("p") || dayNumber(todayUTC()); }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function fmtPts(n) { return Math.round(n || 0).toLocaleString("en-US"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) {} }
  function sfx() {
    return window.LH_SFX || {
      tap: function () {}, paper: function () {}, lock: function () {}, stamp: function () {},
      snap: function () {}, tear: function () {}, smirk: function () {}, tick: function () {},
      cutAll: function () {}, creakStart: function () {}, creakUpdate: function () {}, creakStop: function () {},
      objection: function () {}, miss: function () {}, fanfare: function () {},
      deal: function () {}, hover: function () {}, chime: function () {}, sting: function () {}, tock: function () {},
      whoosh: function () {}, pluck: function () {}, bead: function () {}, beat: function () {}, join: function () {},
      whip: function () {}, flip: function () {}, ambience: function () {},
      isMuted: function () { return false; }, toggleMute: function () { return true; }
    };
  }

  /* ---------- Inline crisp SVG icons (no emoji UI clutter) ---------- */
  var ICONS = {
    soundOn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    flip: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0115.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>',
    replay: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8"/><path d="M3 3v5h5"/></svg>',
    stack: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M5.5 5.5h13M8 2h8"/><path d="M4 18l5-4 4 3 3-2 4 3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>'
  };

  /* ---------- 3 pixel-verified daily pictures × 5 lies = 15 lies ---------- */
  // All scenes are from completed past stories (zero spoilers for active weekly stories).
  // Natural ratios verified via Pillow: shed 16/9, dressing 1/1, bootroom 4/3.
  // Every quote is <= 6 words and strictly verifiable inside the picture.
  var DAYS = [
    {
      id: "shed",
      title: "The Snowcat Shed",
      scene: "assets/story/whiteout/cover-wide-sm.webp",
      depth: "assets/story/depth/whiteout-shed.png", weather: "snow", room: "wind",
      sceneFull: "assets/story/whiteout/cover-wide.webp",
      og: "assets/story/snap-og-day0.jpg",
      ratio: "16 / 9",
      ratioNum: 1.778,
      teaser: "Two bulbs were blacked out.",
      altText: [
        "A wooden shed in deep snow. Smoke pours left from a side vent pipe.",
        "Inside the open doorway sits a large snowcat behind caution tape.",
        "A shovel leans left of the door; icicles hang from the roof; a snow-packed window sits right.",
        "Down in the valley at far left, a small cabin sends smoke from its chimney.",
        "A closed brass padlock hangs on the door. On the concrete step sit bolt cutters, an open padlock, boot prints, and a bright red beanie."
      ],
      lies: [
        {
          level: "Warm-up",
          trap: false,
          suspects: [
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Smoke poured from the vent." },
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "The shed was completely empty." },
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "A shovel leaned by the door." }
          ],
          liar: 1,
          proof: { x: 74, y: 50, r: 16, label: "the snowcat inside" },
          why: "The snowcat is parked right inside the open doorway."
        },
        {
          level: "Look around",
          trap: false,
          suspects: [
            { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "Boot tracks crossed the snow." },
            { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "No cabin sits in the valley." },
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Bolt cutters lay on the step." }
          ],
          liar: 1,
          proof: { x: 13, y: 66, r: 11, label: "the valley cabin" },
          why: "A cabin with chimney smoke sits down in the left valley."
        },
        {
          level: "Small detail",
          trap: false,
          suspects: [
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "The right window is snow-free." },
            { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "Icicles hung off the roof." },
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "Tape stretched across the doorway." }
          ],
          liar: 0,
          proof: { x: 94, y: 31, r: 11, label: "the snow-packed window" },
          why: "Snow and icicles cling right across the side window."
        },
        {
          level: "The trap",
          trap: true,
          suspects: [
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "A red beanie sits outside." },
            { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "The step padlock is shut." },
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "The door lock hangs closed." }
          ],
          liar: 1,
          proof: { x: 55, y: 80, r: 10, label: "the open step padlock" },
          why: "The door lock is closed — the padlock on the step is snapped open."
        },
        {
          level: "Two clues",
          trap: false,
          suspects: [
            { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "One lock hangs on the door." },
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "Cutters sit near the open lock." },
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Tracks stop before the concrete step." }
          ],
          liar: 2,
          proof: { x: 61, y: 78, r: 11, label: "prints on the step" },
          why: "Boot prints continue right past the snow onto the concrete slab."
        }
      ]
    },
    {
      id: "dressing",
      title: "The Dressing Room",
      scene: "assets/story/last-call/dressing-room-sm.webp",
      depth: "assets/story/depth/last-call-dressing-room.png", weather: "dust", room: "club",
      sceneFull: "assets/story/last-call/dressing-room.webp",
      og: "assets/story/snap-og-day1.jpg",
      ratio: "1 / 1",
      ratioNum: 1,
      teaser: "The card reader light was off.",
      altText: [
        "A dressing-room mirror has round bulbs; two bulbs (top and lower-right) are black and unlit.",
        "On the vanity sit a weekly pill organizer with one flipped-open lid, a comb, three jars, and a coffee cup.",
        "Four wall hooks hold: a full keyring (1), nothing (2), one lone key (3), and a hanging jacket (4).",
        "A white envelope pokes out of the waste bin beneath coiled cables. A red petal lies on the floorboards."
      ],
      lies: [
        {
          level: "Warm-up",
          trap: false,
          suspects: [
            { name: "Tommy",    img: "assets/story/last-call/tommy-sm.webp",    caught: "assets/story/last-call/tommy-caught.webp",    says: "A jacket hung on the wall." },
            { name: "Delphine", img: "assets/story/last-call/delphine-sm.webp", caught: "assets/story/last-call/delphine-caught.webp", says: "The pill box was shut tight." },
            { name: "June",     img: "assets/story/last-call/june-sm.webp",     caught: "assets/story/last-call/june-caught.webp",     says: "A coffee cup sat nearby." }
          ],
          liar: 1,
          proof: { x: 22, y: 55, r: 11, label: "the open pill box lid" },
          why: "One compartment lid on the pill organizer is flipped open."
        },
        {
          level: "Look around",
          trap: false,
          suspects: [
            { name: "Calvin",   img: "assets/story/last-call/calvin-sm.webp",   caught: "assets/story/last-call/calvin-caught.webp",   says: "The waste bin stood empty." },
            { name: "Delphine", img: "assets/story/last-call/delphine-sm.webp", caught: "assets/story/last-call/delphine-caught.webp", says: "A guitar poster faced the door." },
            { name: "Kiko",     img: "assets/story/last-call/kiko-sm.webp",     caught: "assets/story/last-call/kiko-caught.webp",     says: "Coiled cables lay behind the chair." }
          ],
          liar: 0,
          proof: { x: 49, y: 61, r: 11, label: "the envelope in the bin" },
          why: "A white envelope sticks straight out of the waste bin."
        },
        {
          level: "Small detail",
          trap: false,
          suspects: [
            { name: "June",  img: "assets/story/last-call/june-sm.webp",  caught: "assets/story/last-call/june-caught.webp",  says: "A moon poster hung above." },
            { name: "Kiko",  img: "assets/story/last-call/kiko-sm.webp",  caught: "assets/story/last-call/kiko-caught.webp",  says: "All four wall hooks hold keys." },
            { name: "Tommy", img: "assets/story/last-call/tommy-sm.webp", caught: "assets/story/last-call/tommy-caught.webp", says: "A comb lay beside the jars." }
          ],
          liar: 1,
          proof: { x: 48, y: 19, r: 10, label: "the empty second hook" },
          why: "The second wall hook is completely empty (and hook 4 holds a jacket)."
        },
        {
          level: "The trap",
          trap: true,
          suspects: [
            { name: "Tommy",  img: "assets/story/last-call/tommy-sm.webp",  caught: "assets/story/last-call/tommy-caught.webp",  says: "Every mirror bulb was glowing white." },
            { name: "June",   img: "assets/story/last-call/june-sm.webp",   caught: "assets/story/last-call/june-caught.webp",   says: "One red petal lay inside." },
            { name: "Calvin", img: "assets/story/last-call/calvin-sm.webp", caught: "assets/story/last-call/calvin-caught.webp", says: "The door handle has a keyhole." }
          ],
          liar: 0,
          proof: { x: 13, y: 9, r: 10, label: "the dead black bulb" },
          extraProofs: [{ x: 20, y: 34, r: 10 }],
          why: "The bright red petal pulls your eye down — two mirror bulbs are blacked out."
        },
        {
          level: "Two clues",
          trap: false,
          suspects: [
            { name: "Delphine", img: "assets/story/last-call/delphine-sm.webp", caught: "assets/story/last-call/delphine-caught.webp", says: "One lone key hangs right." },
            { name: "June",     img: "assets/story/last-call/june-sm.webp",     caught: "assets/story/last-call/june-caught.webp",     says: "Both key hooks hold one key." },
            { name: "Calvin",   img: "assets/story/last-call/calvin-sm.webp",   caught: "assets/story/last-call/calvin-caught.webp",   says: "A guitar poster hangs high." }
          ],
          liar: 1,
          proof: { x: 40, y: 22, r: 10, label: "the keyring on hook 1" },
          why: "Hook 3 has one key, but hook 1 holds a whole keyring."
        }
      ]
    },
    {
      id: "bootroom",
      title: "The Boot Room",
      scene: "assets/story/whiteout/boot-room-sm.webp",
      depth: "assets/story/depth/whiteout-boot-room.png", weather: "dust", room: "cabin",
      sceneFull: "assets/story/whiteout/boot-room.webp",
      og: "assets/story/snap-og-day2.jpg",
      ratio: "4 / 3",
      ratioNum: 1.333,
      teaser: "A red beanie sits outside.",
      altText: [
        "Snow falls outside the cabin door window. Right of the door, the card reader glows bright red.",
        "A baseball cap hangs on the far right peg; keys hang on the middle-left wall rack.",
        "Coats hang left of the door with one helmet dangling beside them. Ski boots line the cubbies.",
        "The middle cubbies hold two helmets side by side; one more helmet sits atop the bench.",
        "Muddy puddles and boot prints cross the floor mats from the door; a lone sneaker rests bottom-left."
      ],
      lies: [
        {
          level: "Warm-up",
          trap: false,
          suspects: [
            { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "Snow fell outside the door." },
            { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "The card reader light was off." },
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Puddles soaked the floor mats." }
          ],
          liar: 1,
          proof: { x: 88, y: 42, r: 10, label: "the glowing red reader" },
          why: "The card reader beside the door is glowing bright red."
        },
        {
          level: "Look around",
          trap: false,
          suspects: [
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "No boots stayed on the mat." },
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "Ski boots lined the cubbies." },
            { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "Keys hung on the peg rack." }
          ],
          liar: 0,
          proof: { x: 51, y: 74, r: 11, label: "boots on the mat" },
          why: "A pair of muddy boots sits right in the middle of the floor mat."
        },
        {
          level: "Small detail",
          trap: false,
          suspects: [
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "A baseball cap hung right." },
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "Only boots filled the floor mats." },
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "One helmet sat beside boots." }
          ],
          liar: 1,
          proof: { x: 17, y: 92, r: 11, label: "the sneaker bottom-left" },
          why: "A single low-top sneaker rests on the bottom-left mat."
        },
        {
          level: "The trap",
          trap: true,
          suspects: [
            { name: "Marcus", img: "assets/story/whiteout/marcus-sm.webp", caught: "assets/story/whiteout/marcus-caught.webp", says: "The reader glows bright red." },
            { name: "Dale",   img: "assets/story/whiteout/dale-sm.webp",   caught: "assets/story/whiteout/dale-caught.webp",   says: "Middle cubbies hold no helmets." },
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "Jackets hung left of the door." }
          ],
          liar: 1,
          proof: { x: 32, y: 63, r: 11, label: "helmets in the cubbies" },
          extraProofs: [{ x: 40, y: 62, r: 11 }],
          why: "The glowing red light steals attention — two helmets sit in the middle cubbies."
        },
        {
          level: "Two clues",
          trap: false,
          suspects: [
            { name: "Eli",    img: "assets/story/whiteout/eli-sm.webp",    caught: "assets/story/whiteout/eli-caught.webp",    says: "No wet prints reach the door." },
            { name: "Brooke", img: "assets/story/whiteout/brooke-sm.webp", caught: "assets/story/whiteout/brooke-caught.webp", says: "A helmet hangs by the coats." },
            { name: "Nora",   img: "assets/story/whiteout/nora-sm.webp",   caught: "assets/story/whiteout/nora-caught.webp",   says: "Two helmets sit in cubbies." }
          ],
          liar: 0,
          proof: { x: 64, y: 84, r: 12, label: "boot prints from the door" },
          why: "Wet boot prints trail across the boards straight away from the door."
        }
      ]
    }
  ];

  function dayData(n) { return DAYS[((n % DAYS.length) + DAYS.length) % DAYS.length]; }
  function nextDayData(n) { return DAYS[(((n + 1) % DAYS.length) + DAYS.length) % DAYS.length]; }

  /* ---------- state & persistence ---------- */
  var S = { r: {} };
  try {
    var raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (raw && raw.r) S = raw;
  } catch (e) {}
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
  function runOf(n) {
    if (!S.r[n]) S.r[n] = { grid: "", pts: [], picks: {}, t: 0, ct: [], fooledBy: "" };
    return S.r[n];
  }
  function isDone(r) { return !!r && r.grid.length >= 5; }
  function totalPts(r) {
    if (!r || !r.pts) return 0;
    return r.pts.reduce(function (a, b) { return a + (b || 0); }, 0);
  }
  function correctCount(r) { return r ? (r.grid.match(/[fg]/g) || []).length : 0; }

  // Parse friend challenge: ?vs=3940-78-gggrg OR legacy ?vs=4-94-ggrgg
  var VS = null;
  (function () {
    var m = /^(\d{1,4})-(\d{1,5})(?:-([fgyr]{5}))?$/.exec(qs.get("vs") || "");
    if (!m) return;
    var val = +m[1];
    // Scores <= 5 are legacy 5-count links; > 5 are 5,000-point scores.
    var isLegacy = val <= 5 && qs.get("vs").split("-")[0].length === 1;
    VS = { pts: isLegacy ? val * 1000 : Math.min(5000, val), secs: +m[2], grid: m[3] || "", legacy: isLegacy, raw: val };
  })();

  var START_Q = qs.has("q") && /^[0-4]$/.test(qs.get("q")) ? +qs.get("q") : null;

  function emojiGrid(g) {
    var map = { f: "🟩", g: "🟩", y: "🟨", r: "🟥" };
    return String(g || "").split("").map(function (c) { return map[c] || "⬜"; }).join("");
  }
  function rankOf(pts) {
    if (pts >= 4600) return "COLD READ";
    if (pts >= 3800) return "SHARP EYE";
    if (pts >= 2800) return "SOLID";
    if (pts >= 1600) return "WARMING UP";
    return "ROOKIE";
  }
  // A struck medal with real thickness: ten stacked discs between two faces, turned by CSS.
  function tierOf(pts) { return pts >= 4600 ? "gold" : pts >= 3800 ? "silver" : pts >= 2800 ? "bronze" : "iron"; }
  function medal(pts) {
    var tier = tierOf(pts), rim = "";
    for (var i = 1; i < 10; i++) rim += '<i style="--z:' + i + '"></i>';
    var face = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="1.5 5.5" stroke-linecap="round"/>' +
      '<circle cx="54" cy="52" r="21" fill="none" stroke="currentColor" stroke-width="7"/><path d="M69 68l17 18" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M43 52c4-6 18-6 22 0-4 6-18 6-22 0z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="54" cy="52" r="3.6" fill="currentColor"/></svg>';
    return '<div class="pd-medal ' + tier + '" data-tilt="26" aria-hidden="true"><div class="pd-coin"><b class="back">LH</b>' + rim + '<b class="front">' + face + "</b></div></div>";
  }
  // A small struck plate: metal rim, enamel middle, a rivet at each end. LIAR, NO PROOF and the rank all wear it.
  function plate(cls, text, quiet) { return '<span class="pl ' + cls + (quiet ? '" aria-hidden="true' : "") + '"><i><b>' + text + "</b></i></span>"; }
  // Day numbers are for the code; people see dates.
  function dateOf(n, long) {
    var l = LAUNCH.split("-");
    return new Date(Date.UTC(+l[0], +l[1] - 1, +l[2] + n - 1)).toLocaleDateString("en-GB", long ? { day: "numeric", month: "long", timeZone: "UTC" } : { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  }
  function streakInfo() {
    var d = new Date(), cur = 0, usedFreeMiss = false, shieldUsed = false, pendingShield = false;
    for (var i = 0; i < 365; i++) {
      var k = String(dayNumber(utcISO(d)));
      var r = S.r[k];
      if (isDone(r)) {
        cur++;
        if (pendingShield) { shieldUsed = true; pendingShield = false; }
      } else if (i === 0) {
        // today not done yet doesn't break yesterday's streak
      } else if (!usedFreeMiss && i <= 7 && cur > 0) {
        usedFreeMiss = true;
        pendingShield = true;
      } else break;
      d.setUTCDate(d.getUTCDate() - 1);
    }
    return { count: cur, shieldUsed: shieldUsed };
  }
  function nextUTCCountdown() {
    var now = new Date();
    var next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);
    var sec = Math.max(0, Math.floor((next - now.getTime()) / 1000));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    return h + "h " + (m < 10 ? "0" : "") + m + "m";
  }

  /* ---------- inject CSS + helper scripts ---------- */
  function loadCSS(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
  }
  function loadJS(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var n = 0;
    (function add() {
      var s = document.createElement("script"); s.src = src; s.async = true; document.head.appendChild(s);
      s.onerror = function () { s.remove(); if (++n < 4) setTimeout(add, 600 * n); };
    })();
  }
  loadCSS("css/picdaily.css");
  loadCSS("css/sections.css");
  loadJS("js/sfx-map.js");
  loadJS("js/sfx.js");
  loadJS("js/stringfx.js");
  loadJS("js/scene3d.js");
  loadJS("js/sharecard.js");

  /* ---------- view & interaction state ---------- */
  var dayNo = (function () { var m = /^#\/day\/(\d{1,6})$/.exec(location.hash), t = dayNumber(todayUTC()); return m && +m[1] >= 1 && +m[1] <= t ? +m[1] : baseDayNo(); })();
  var view = {
    k: 0,
    phase: "look",       // "look" | "pinned" | "snap" | "miss" | "result"
    sel: null,           // suspect index currently pinned/dragged
    dragging: false,
    pointerId: null,
    startX: 0, startY: 0,
    curX: 0, curY: 0,
    at: Date.now(),
    showText: false,
    crowd: null,
    sent: false,
    lastHit: null,       // { x, y, pts, bonus, letter, ok, liarName, pickedName, proofLabel }
    timers: [],
    rafId: 0
  };
  var app = document.getElementById("app");
  // A picture that failed to arrive (weak signal) is asked for again, up to three times.
  app.addEventListener("error", function (e) {
    var im = e.target; if (!im || im.tagName !== "IMG") return;
    var n = +(im.getAttribute("data-again") || 0); if (n >= 3) return;
    im.setAttribute("data-again", n + 1);
    setTimeout(function () { var u = im.getAttribute("src"); im.removeAttribute("src"); im.setAttribute("src", u); }, 500 * (n + 1));
  }, true);
  var clockRaf = 0;

  (function initStart() {
    var r = runOf(dayNo);
    if (VS && isDone(r)) { view.k = 5; view.old = true; return; }
    if (START_Q != null) { view.k = START_Q; return; }
    if (isDone(r)) { view.k = 5; view.old = true; }
    else view.k = Math.min(r.grid.length, 4);
  })();

  /* ---------- the third dimension: lit scene, real string, cards you can tilt (each one optional) ---------- */
  var scene = null;
  function string() { return window.LH_STRING && !window.LH_STRING.off ? window.LH_STRING : null; }
  function mountScene() {
    var img = document.getElementById("pd-img"), d = dayData(dayNo);
    if (scene && scene.of === d.id && img && scene.move && scene.move(img)) return;
    if (scene) { scene.destroy(); scene = null; }
    if (!img || !window.LH_SCENE3D) return;
    scene = window.LH_SCENE3D.mount(img, { depth: d.depth, weather: d.weather, amp: 0.018 });
    scene.of = d.id;
  }
  // Aiming: the picture goes still, and the instructions move to step 2.
  function holdScene(v) { if (scene) scene.hold(v); var root = document.getElementById("pd-root"); if (root) root.classList.toggle("picked", !!v); }
  // The helpers load after this file: give the picture its depth as soon as they are here.
  (function wait(n) {
    if (window.LH_SCENE3D) { if (view.k < 5 && !scene) mountScene(); }
    else if (n) setTimeout(function () { wait(n - 1); }, 120);
  })(60);
  (function waitSound(n) {
    if (window.LH_SFX) setRoom(); else if (n) setTimeout(function () { waitSound(n - 1); }, 120);
  })(80);
  function setRoom() { sfx().ambience(view.k < 5 ? dayData(dayNo).room : ""); }
  function panOf(i) { return (i - 1) * 0.5; }
  function runLength(r, k) { var n = 0; while (k >= 0 && /[fg]/.test(r.grid.charAt(k))) { n++; k--; } return n; }

  var tiltEl = null;
  if (!REDUCED_MOTION && window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest("[data-tilt]");
      if (tiltEl && tiltEl !== el) { tiltEl.style.removeProperty("--rx"); tiltEl.style.removeProperty("--ry"); tiltEl.classList.remove("tilting"); tiltEl = null; }
      if (!el || view.dragging || el.disabled) return;
      if (tiltEl !== el) { tiltEl = el; if (el.classList.contains("pd-card") && !el.disabled) sfx().hover(panOf(+el.getAttribute("data-pd-s"))); }
      var b = el.getBoundingClientRect(), m = +el.getAttribute("data-tilt");
      var x = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), y = Math.max(0, Math.min(1, (e.clientY - b.top) / b.height));
      el.style.setProperty("--ry", ((x - 0.5) * 2 * m).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - y) * 2 * m).toFixed(2) + "deg");
      el.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      el.classList.add("tilting");
    }, { passive: true });
  }

  function clearTimers() {
    view.timers.forEach(clearTimeout);
    view.timers = [];
  }
  function after(ms, fn) {
    var id = setTimeout(fn, ms);
    view.timers.push(id);
    return id;
  }
  // The clock runs only while the picture is on screen: another tab, or the sections further down, pause it.
  function pause() { if (view.at) { view.used = (view.used || 0) + (Date.now() - view.at) / 1000; view.at = 0; } }
  function resume() { if (!view.at && !view.loading && view.k < 5 && (view.phase === "look" || view.phase === "pinned") && !document.hidden && view.seen !== false) view.at = Date.now(); }
  // It also waits for the picture and the three faces to arrive (4 seconds at most), and fetches the next round's faces early.
  function waitForArt(d, k) {
    pause(); view.loading = true;
    var mine = view, imgs = [document.getElementById("pd-img")].concat([].slice.call(document.querySelectorAll(".pd-face .calm"))), left = imgs.length, done = false;
    function go() {
      if (done) return; done = true;
      if (view === mine && view.k === k) { view.loading = false; resume(); }
      if (d.lies[k + 1]) d.lies[k + 1].suspects.forEach(function (s) { new Image().src = s.img; });
    }
    function one() { if (!--left) go(); }
    imgs.forEach(function (im) { if (im.complete && im.naturalWidth) one(); else im.addEventListener("load", one, { once: true }); });
    setTimeout(go, 4000);
  }
  var stageIO = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    view.seen = es[es.length - 1].isIntersecting; if (view.seen) resume(); else pause();
  }, { threshold: 0.15 }) : null;
  function liveSpent() {
    if (view.phase === "result" || view.phase === "snap" || view.phase === "miss" || view.k >= 5) return 0;
    return Math.min(300, (view.used || 0) + (view.at ? (Date.now() - view.at) / 1000 : 0));
  }
  function currentBonus() {
    var sp = liveSpent();
    return Math.round(400 * Math.max(0, 1 - sp / BONUS_WINDOW));
  }

  var lastTock = 0;
  function startBonusBar() {
    cancelAnimationFrame(clockRaf);
    lastTock = 0;
    function tick() {
      var fill = document.getElementById("pd-timer-fill");
      var num = document.getElementById("pd-bonus-num"), ember = document.getElementById("pd-ember");
      if (!fill || view.k >= 5 || (view.phase !== "look" && view.phase !== "pinned")) return;
      var sp = liveSpent();
      var pct = Math.max(0, 1 - sp / BONUS_WINDOW);
      fill.style.clipPath = "inset(0 " + ((1 - pct) * 100).toFixed(3) + "% 0 0)";
      fill.classList.toggle("low", pct < 0.28);
      if (ember) { ember.style.transform = "translateX(" + (pct * 100).toFixed(3) + "%)"; ember.classList.toggle("low", pct < 0.28); ember.classList.toggle("out", pct <= 0); }
      var left = Math.ceil(BONUS_WINDOW - sp);
      if (left <= 6 && left > 0 && left !== lastTock) { lastTock = left; if (left <= 3) sfx().beat(); else sfx().tock(false); }
      if (num) num.textContent = "+" + Math.round(400 * pct);
      if (pct > 0) clockRaf = requestAnimationFrame(tick);
    }
    clockRaf = requestAnimationFrame(tick);
  }

  /* ---------- minimal header (zero clutter until lie 5 is done) ---------- */
  function renderHeader() {
    var r = runOf(dayNo);
    var inGame = view.k < 5;
    var vsTag = VS && inGame
      ? '<span class="pd-vs-chip">Beat ' + fmtPts(VS.pts) + "</span>"
      : "";
    return '<header class="pd-bar">' +
      '<div class="pd-bar-in">' +
        (inGame
          ? '<p class="pd-case"><b>' + esc(dayData(dayNo).title) + "</b>" + (dayNo === todayNo() ? "<span>Today</span>" : '<a href="#/" data-pd="home">' + dateOf(dayNo) + ", back to today</a>") + "</p>"
          : '<a class="pd-brand" href="#/" data-pd="home" aria-label="LiarHunt home"><img src="assets/story/whiteout/logo-sm.webp" alt="LiarHunt" width="600" height="312"></a>' + (dayNo !== todayNo() ? '<span class="pd-day">' + dateOf(dayNo) + "</span>" : "")) +
        vsTag +
        '<span class="pd-thread" id="pd-thread">' + window.LH_THREAD.svg(r.grid, inGame ? view.k : -1) + "</span>" +
        (inGame ? '<span class="pd-pts-chip"><b id="pd-hdr-pts">' + fmtPts(totalPts(r)) + "</b><small>points</small></span>" : "") +
        '<button class="pd-iconbtn" data-pd="mute" aria-label="' + (sfx().isMuted() ? "Unmute sound" : "Mute sound") + '">' + (sfx().isMuted() ? ICONS.soundOff : ICONS.soundOn) + "</button>" +
      "</div>" +
      (inGame ? '<div class="pd-timer-track" aria-hidden="true"><div class="pd-timer-fill" id="pd-timer-fill"></div><div class="pd-ember" id="pd-ember"><i></i></div></div>' : "") +
      "</header>";
  }

  /* ---------- stage render ---------- */
  function renderCase() {
    clearTimers();
    cancelAnimationFrame(clockRaf);
    var d = dayData(dayNo), c = d.lies[view.k], r = runOf(dayNo);

    var cards = c.suspects.map(function (s, i) {
      var qWords = esc(s.says);
      return '<button type="button" class="pd-card" data-tilt="9" style="--i:' + i + '" data-pd-s="' + i + '" aria-label="' + esc(s.name + ": " + s.says) + '">' +
        '<span class="pd-pin-socket" aria-hidden="true"></span>' +
        '<span class="pd-face">' +
          '<span class="pd-flip"><img class="calm" src="' + s.img + '" alt="" draggable="false">' +
          '<img class="caught" src="' + s.caught + '" alt="" draggable="false"></span>' +
          plate("pd-stamp", "LIAR", true) + plate("pd-half-badge", "NO PROOF", true) +
        "</span>" +
        '<span class="pd-text"><span class="pd-name">' + esc(s.name) + "</span>" +
        '<span class="pd-quote-wrap">' +
          '<span class="pd-quote">&ldquo;' + qWords + "&rdquo;</span>" +
          '<span class="pd-tear-l" aria-hidden="true">&ldquo;' + qWords + "&rdquo;</span>" +
          '<span class="pd-tear-r" aria-hidden="true">&ldquo;' + qWords + "&rdquo;</span>" +
        "</span></span>" +
        '<span class="pd-glare" aria-hidden="true"></span>' +
      "</button>";
    }).join("");

    var a11y = view.showText
      ? '<div class="pd-a11y" role="region" aria-label="Picture description"><b>In this picture:</b><ul>' +
        d.altText.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
        "</ul></div>"
      : "";

    // Zero distractions during active rounds — only the game itself.
    slot().innerHTML = '<div class="pd-root' + (c.trap ? " trap" : "") + '" id="pd-root">' +
      renderHeader() +
      '<main class="pd-wrap" id="pd-main" style="--ar:' + d.ratioNum + '">' +
        '<div class="pd-head-row">' +
          '<h1 class="pd-q" id="pd-q">Liar<em>Hunt</em></h1>' +
          '<div class="pd-meta-r">' +
            '<span class="pd-lie-pill">' + (c.trap ? "<em>Trap</em> " : "") + "Lie " + (view.k + 1) + " of 5</span>" +
            '<span class="pd-bonus"><span>Speed bonus</span> <b id="pd-bonus-num">+' + currentBonus() + "</b></span>" +
          "</div>" +
        "</div>" +
        '<div class="pd-stage-shell" id="pd-stage-shell">' +
          '<div class="pd-stage" id="pd-stage" style="aspect-ratio:' + d.ratio + ";--ar:" + d.ratioNum + '" data-pd-stage="1">' +
            '<img class="pd-img" id="pd-img" src="' + d.scene + '" alt="' + esc(d.altText.join(" ")) + '" draggable="false">' +
            '<span class="pd-ring" id="pd-ring" aria-hidden="true"></span>' +
            '<span class="pd-miss-dot" id="pd-miss-dot" aria-hidden="true"></span>' +
            '<div class="pd-particles" id="pd-particles" aria-hidden="true"></div>' +
            '<span class="pd-float-pts" id="pd-float-pts" aria-hidden="true"></span>' +
            '<span class="pd-stage-cue" id="pd-stage-cue">Pull a red string here</span>' +
          "</div>" +
        "</div>" +
        '<div class="pd-suspects" id="pd-suspects">' + cards + "</div>" +
        '<div class="pd-slot"><div class="pd-hint-bar" id="pd-hint-bar">' +
          '<ol class="pd-steps"><li><i>1</i><span>Tap the suspect who is <b>lying</b></span></li><li><i>2</i><span>Tap the <b>proof</b> in the picture</span></li></ol>' +
          '<button type="button" class="pd-text-btn" data-pd="text">' + ICONS.eye + "<span>" + (view.showText ? "Hide description" : "Describe picture") + "</span></button>" +
        "</div>" +
        '<div class="pd-payoff" id="pd-payoff" role="status" aria-live="polite" hidden></div></div>' +
        a11y +
      "</main>" +
      '<svg class="pd-wire-layer" id="pd-wire-layer" aria-hidden="true">' +
        '<defs><filter id="pd-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
        '<path class="pd-wire-shadow" id="pd-wire-shadow" d=""/>' +
        '<path class="pd-wire" id="pd-wire" d=""/>' +
        '<circle class="pd-tack" id="pd-tack-a" r="7" cx="-40" cy="-40"/>' +
        '<circle class="pd-tack-core" id="pd-tack-a-core" r="2.6" cx="-40" cy="-40"/>' +
        '<circle class="pd-tack-end" id="pd-tack-b" r="8" cx="-40" cy="-40"/>' +
      "</svg>" +
      '<div class="pd-loupe" id="pd-loupe" aria-hidden="true"><span class="pd-loupe-cross"></span></div>' +
    "</div>";

    // Preload next picture silently on Lie 5
    if (view.k === 4) {
      var pre = new Image();
      pre.src = nextDayData(dayNo).scene;
    }
    waitForArt(d, view.k);
    startBonusBar();
    if (stageIO) { stageIO.disconnect(); stageIO.observe(document.getElementById("pd-stage")); }
    mountScene();
    setRoom();
    demoPull();
    if (view.dealt !== view.k) {
      view.dealt = view.k;
      if (c.trap) sfx().sting();
      c.suspects.forEach(function (s, i) { after(REDUCED_MOTION ? 0 : 90 + i * 85, function () { sfx().deal(i, 3); }); });
    }
  }

  function demoPull() {
    var fresh = !Object.keys(S.r).some(function (n) { return S.r[n] && S.r[n].grid; });
    if (!fresh || view.k !== 0 || REDUCED_MOTION) return;
    after(2600, function () {
      var t0 = performance.now(), box = document.getElementById("pd-stage");
      if (!string() || !box) return;
      (function pull(now) {
        if (view.phase !== "look" || view.dragging || view.k !== 0 || !document.body.contains(box)) return;
        var p = Math.min(1, (now - t0) / 1500), e = p < 0.7 ? 1 - Math.pow(1 - p / 0.7, 3) : 1 - (p - 0.7) / 0.3;
        var o = pinOriginOf(1), b = box.getBoundingClientRect();
        if (p >= 1) { hideWire(); return; }
        drawWire(o.x, o.y, o.x + (b.left + b.width / 2 - o.x) * e, o.y + (b.top + b.height * 0.5 - o.y) * e, e, "drag");
        requestAnimationFrame(pull);
      })(t0);
    });
  }

  /* ---------- exact coordinate helpers ---------- */
  function pinOriginOf(suspectIdx) {
    var card = document.querySelector('.pd-card[data-pd-s="' + suspectIdx + '"] .pd-pin-socket');
    if (!card) return { x: 0, y: 0 };
    var rect = card.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  function isInsideStage(cx, cy) {
    var st = document.getElementById("pd-stage");
    if (!st) return false;
    var r = st.getBoundingClientRect();
    return cx >= r.left - 8 && cx <= r.right + 8 && cy >= r.top - 8 && cy <= r.bottom + 8;
  }
  function stageCoords(cx, cy) {
    var st = document.getElementById("pd-stage");
    var r = st.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((cx - r.left) / r.width) * 100)),
      y: Math.max(0, Math.min(100, ((cy - r.top) / r.height) * 100)),
      rect: r
    };
  }
  function hitProof(c, x, y) {
    function within(p) {
      var dx = x - p.x, dy = y - p.y;
      return Math.sqrt(dx * dx + dy * dy) <= p.r + 3.5; // fair thumb tolerance
    }
    if (within(c.proof)) return c.proof;
    if (c.extraProofs) {
      for (var i = 0; i < c.extraProofs.length; i++) {
        if (within(c.extraProofs[i])) return { x: c.extraProofs[i].x, y: c.extraProofs[i].y, r: c.extraProofs[i].r, label: c.proof.label };
      }
    }
    return null;
  }

  /* ---------- live red string + floating loupe ---------- */
  function drawWire(x1, y1, x2, y2, tension, mode) {
    var st = string();
    if (st) {
      st.anchor = function () { return view.sel != null && document.querySelector(".pd-card") ? pinOriginOf(view.sel) : null; };
      st.set(mode, x1, y1, x2, y2);
      return;
    }
    var wire = document.getElementById("pd-wire");
    var shad = document.getElementById("pd-wire-shadow");
    var tA = document.getElementById("pd-tack-a");
    var tAc = document.getElementById("pd-tack-a-core");
    var tB = document.getElementById("pd-tack-b");
    if (!wire || !shad || !tA || !tB) return;

    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;
    var sag = mode === "slack" ? 58 : mode === "taut" ? 0 : Math.max(2, 26 * (1 - tension));
    var d = "M " + x1.toFixed(1) + " " + y1.toFixed(1) +
            " Q " + mx.toFixed(1) + " " + (my + sag).toFixed(1) + " " +
            x2.toFixed(1) + " " + y2.toFixed(1);
    wire.setAttribute("d", d);
    shad.setAttribute("d", d);
    wire.classList.toggle("taut", mode === "taut");
    wire.classList.toggle("slack", mode === "slack");
    shad.classList.toggle("slack", mode === "slack");

    tA.setAttribute("cx", x1); tA.setAttribute("cy", y1);
    tAc.setAttribute("cx", x1); tAc.setAttribute("cy", y1);
    tB.setAttribute("cx", x2); tB.setAttribute("cy", y2);
    tB.classList.toggle("show", mode === "taut" || mode === "drag" || mode === "hit");
    tB.classList.toggle("hit", mode === "hit");
  }
  function hideWire() {
    if (string()) { string().hide(); return; }
    drawWire(-40, -40, -40, -40, 0, "");
    var wire = document.getElementById("pd-wire");
    var shad = document.getElementById("pd-wire-shadow");
    if (wire) wire.setAttribute("d", "");
    if (shad) shad.setAttribute("d", "");
    var tB = document.getElementById("pd-tack-b");
    if (tB) tB.classList.remove("show", "hit");
  }
  function updateLoupe(cx, cy, show, isTouch) {
    var loupe = document.getElementById("pd-loupe");
    var img = document.getElementById("pd-img");
    if (!loupe || !img) return;
    if (!show || !isInsideStage(cx, cy)) {
      loupe.classList.remove("show");
      return;
    }
    var sc = stageCoords(cx, cy);
    var d = dayData(dayNo);
    var offsetY = isTouch ? -86 : -78;
    var left = Math.max(66, Math.min(window.innerWidth - 66, cx));
    var top = Math.max(68, cy + offsetY);
    loupe.style.left = left + "px";
    loupe.style.top = top + "px";
    loupe.style.backgroundImage = 'url("' + d.scene + '")';
    loupe.style.backgroundSize = (sc.rect.width * 2.4) + "px " + (sc.rect.height * 2.4) + "px";
    var bgX = -(sc.x / 100) * sc.rect.width * 2.4 + 54;
    var bgY = -(sc.y / 100) * sc.rect.height * 2.4 + 54;
    loupe.style.backgroundPosition = bgX.toFixed(1) + "px " + bgY.toFixed(1) + "px";
    loupe.classList.add("show");
  }

  /* ---------- particle burst on Snap ---------- */
  function spawnBurst(xPct, yPct, ok) {
    if (REDUCED_MOTION) return;
    var box = document.getElementById("pd-stage");
    if (string() && box) {
      var b = box.getBoundingClientRect();
      string().burst(b.left + xPct / 100 * b.width, b.top + yPct / 100 * b.height, ok ? "ok" : "miss");
      return;
    }
    var wrap = document.getElementById("pd-particles");
    if (!wrap) return;
    wrap.innerHTML = "";
    var colors = ok ? ["#ff6b6b", "#f4efe2", "#ffd43b", "#e03131"] : ["#e03131", "#9aa3bd"];
    for (var i = 0; i < 14; i++) {
      var angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
      var dist = 36 + Math.random() * 44;
      var el = document.createElement("i");
      el.className = "pd-spark";
      el.style.left = xPct + "%";
      el.style.top = yPct + "%";
      el.style.background = colors[i % colors.length];
      el.style.setProperty("--dx", (Math.cos(angle) * dist).toFixed(1) + "px");
      el.style.setProperty("--dy", (Math.sin(angle) * dist).toFixed(1) + "px");
      wrap.appendChild(el);
    }
  }

  // The points leave the proof as glass beads and land in the score, one tick each.
  function flyPoints(hit, from, to) {
    var el = document.getElementById("pd-hdr-pts"), st = document.getElementById("pd-stage"), fx = string();
    if (!fx || !fx.fly || !el || !st) { countUp(el, from, to, 480, true); return; }
    var a = st.getBoundingClientRect(), n = 9;
    fx.fly(a.left + hit.x / 100 * a.width, a.top + hit.y / 100 * a.height, el, n, function (i) {
      el.textContent = fmtPts(from + (to - from) * (i + 1) / n); sfx().bead(i / n);
      if (el.animate) el.parentNode.animate([{ transform: "scale(1.16)" }, { transform: "scale(1)" }], { duration: 160, easing: "ease-out" });
    });
  }
  /* ---------- animated number roll-up ---------- */
  function countUp(el, from, to, dur, withTicks) {
    if (!el) return;
    if (REDUCED_MOTION || to === from) { el.textContent = fmtPts(to); return; }
    var start = performance.now(), lastTick = 0;
    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(from + (to - from) * eased);
      el.textContent = fmtPts(val);
      if (withTicks && now - lastTick > 75 && p < 0.92) {
        lastTick = now;
        sfx().tick(p);
      }
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmtPts(to);
    }
    requestAnimationFrame(step);
  }

  /* ---------- crowd stat line (real API data only, never fake) ---------- */
  function crowdLine(k, liarName, won) {
    var cd = view.crowd;
    if (cd && cd.traps && cd.traps[String(k)]) {
      var tr = cd.traps[String(k)];
      if (tr.total >= API.MIN && tr.wrong > 0) {
        var pct = Math.round((100 * tr.wrong) / tr.total);
        if (pct >= 15) return won ? pct + "% missed " + liarName + ". You didn't." : "You joined the " + pct + "% fooled by " + liarName + ".";
      }
    }
    return "";
  }
  function summaryCrowdLine(r) {
    var cd = view.crowd;
    if (cd && cd.plays >= API.MIN) {
      var beat = Math.round((100 * (cd.beaten || 0)) / cd.plays);
      if (beat > 0) return "Faster than " + beat + "% of detectives today.";
    }
    return ""; // too few players for a fair comparison: the top 10 line says where they stand
  }

  /* ---------- THE PAYOFF (frame-by-frame!) ---------- */
  function resolveDrop(suspectIdx, cx, cy) {
    if (view.phase !== "look" && view.phase !== "pinned") return;
    cancelAnimationFrame(clockRaf);
    updateLoupe(0, 0, false, false);
    sfx().creakStop();

    var d = dayData(dayNo), c = d.lies[view.k], r = runOf(dayNo);
    var sc = stageCoords(cx, cy);
    var spent = liveSpent();
    var rightLiar = suspectIdx === c.liar;
    var matchedProof = rightLiar ? hitProof(c, sc.x, sc.y) : null;
    var letter = matchedProof ? (spent <= 10 ? "f" : "g") : rightLiar ? "y" : "r";
    var bonus = matchedProof ? Math.round(400 * Math.max(0, 1 - spent / BONUS_WINDOW)) : 0;
    var pts = matchedProof ? BASE_PTS + bonus : rightLiar ? HALF_PTS : 0;

    // Save result immediately so refresh never loses progress
    var prevTotal = totalPts(r);
    r.t += spent;
    r.ct[view.k] = spent;
    r.picks[view.k] = { a: suspectIdx, x: Math.round(sc.x), y: Math.round(sc.y), letter: letter, pts: pts };
    r.pts[view.k] = pts;
    r.grid = r.grid.slice(0, view.k) + letter;
    if (!rightLiar && !r.fooledBy) r.fooledBy = c.suspects[c.liar].name;
    if (isDone(r)) {
      r.on = todayUTC();
      track("pic_done", { day: dayNo, score: correctCount(r), pts: totalPts(r), secs: Math.round(r.t), grid: r.grid, challenged: !!VS });
    }
    save();
    track("pic_case", { day: dayNo, k: view.k, result: letter, pts: pts, secs: Math.round(spent) });

    view.phase = matchedProof ? "snap" : "miss";
    view.sel = suspectIdx;
    view.lastHit = {
      x: matchedProof ? matchedProof.x : c.proof.x,
      y: matchedProof ? matchedProof.y : c.proof.y,
      dropX: sc.x, dropY: sc.y,
      pts: pts, bonus: bonus, letter: letter, ok: !!matchedProof, rightLiar: rightLiar,
      liarName: c.suspects[c.liar].name,
      pickedName: c.suspects[suspectIdx].name,
      why: c.why, proofLabel: c.proof.label
    };

    var st = document.getElementById("pd-stage");
    var shell = document.getElementById("pd-stage-shell");
    var ring = document.getElementById("pd-ring");
    var missDot = document.getElementById("pd-miss-dot");
    var floatEl = document.getElementById("pd-float-pts");
    var payoffEl = document.getElementById("pd-payoff");
    var cue = document.getElementById("pd-stage-cue");
    var hintBar = document.getElementById("pd-hint-bar");
    var allCards = document.querySelectorAll(".pd-card");
    var pickedCard = document.querySelector('.pd-card[data-pd-s="' + suspectIdx + '"]');
    var liarCard = document.querySelector('.pd-card[data-pd-s="' + c.liar + '"]');
    var qEl = document.getElementById("pd-q");

    var bonusEl = document.getElementById("pd-bonus-num");
    if (bonusEl) bonusEl.parentNode.style.visibility = "hidden";
    if (cue) cue.classList.add("hide");
    if (hintBar) hintBar.classList.add("hide");
    allCards.forEach(function (el) {
      el.classList.remove("pinned", "dimmed", "drag-src");
      el.disabled = true;
    });

    // Lock string visually onto drop point
    var o = pinOriginOf(suspectIdx);
    var endX = sc.rect.left + (view.lastHit.x / 100) * sc.rect.width;
    var endY = sc.rect.top + (view.lastHit.y / 100) * sc.rect.height;

    holdScene(true);
    if (matchedProof) {
      // 0.0 s — String pulls laser-taut, all sound stops
      sfx().cutAll();
      drawWire(o.x, o.y, endX, endY, 1, "taut");
      if (st) st.classList.add("anticipation");
      if (qEl) qEl.innerHTML = "Got <em>" + esc(c.suspects[c.liar].name) + "</em>&hellip;";

      // 0.3 s — SNAP! Picture jumps in on the proof
      after(REDUCED_MOTION ? 0 : 280, function () {
        sfx().snap((view.lastHit.x - 50) / 50);
        if (navigator.vibrate) navigator.vibrate(28);
        if (scene) { scene.focus(view.lastHit.x / 100, view.lastHit.y / 100); scene.shock(view.lastHit.x / 100, view.lastHit.y / 100); }
        if (st) {
          st.classList.remove("anticipation");
          st.classList.add("snap-zoom");
          st.style.transformOrigin = view.lastHit.x + "% " + view.lastHit.y + "%";
        }
        if (ring) {
          ring.style.left = view.lastHit.x + "%";
          ring.style.top = view.lastHit.y + "%";
          ring.style.width = Math.max(18, c.proof.r * 2.1) + "%";
          ring.classList.add("show", "hit");
        }
        drawWire(o.x, o.y, endX, endY, 1, "hit");
        spawnBurst(view.lastHit.x, view.lastHit.y, true);
      });

      // 0.5 s — Quote tears in half, face flips to caught
      after(REDUCED_MOTION ? 0 : 500, function () {
        sfx().tear(panOf(c.liar));
        allCards.forEach(function (el, idx) {
          if (idx === c.liar) el.classList.add("torn", "caught-flip");
          else el.classList.add("out");
        });
      });

      // 0.7 s — Red LIAR stamp slams, micro-shake, points count up
      after(REDUCED_MOTION ? 0 : 700, function () {
        if (liarCard) liarCard.classList.add("stamped");
        sfx().stamp(true);
        after(130, function () { sfx().chime(runLength(r, view.k) - 1); });
        if (navigator.vibrate) navigator.vibrate([0, 18, 40, 22]);
        if (shell && !REDUCED_MOTION) shell.classList.add("micro-shake");
        if (floatEl) {
          floatEl.textContent = "+" + fmtPts(pts);
          floatEl.style.left = view.lastHit.x + "%";
          floatEl.style.top = Math.max(18, view.lastHit.y - 10) + "%";
          floatEl.classList.add("show", "ok");
        }
        flyPoints(view.lastHit, prevTotal, totalPts(r));
        if (qEl) qEl.innerHTML = "<em>" + esc(c.suspects[c.liar].name) + "</em> caught!";
      });

      // 1.1 s — Verdict + crowd note + Next button (and gentle tap-anywhere advance)
      after(REDUCED_MOTION ? 0 : 1050, function () {
        showPayoffBar(true, c, r, pts, bonus, false);
      });
    } else {
      // MISS / HALF-CATCH payoff: still feels good & instructive!
      sfx().cutAll();
      drawWire(o.x, o.y, cx, cy, 0.2, "slack");
      if (missDot) {
        missDot.style.left = sc.x + "%";
        missDot.style.top = sc.y + "%";
        missDot.classList.add("show");
      }

      after(REDUCED_MOTION ? 0 : 180, function () {
        sfx().smirk(); sfx().pluck();
        if (st && !REDUCED_MOTION) st.classList.add("soft-shake");
        allCards.forEach(function (el, idx) {
          if (idx === c.liar) {
            el.classList.add(rightLiar ? "half-hit" : "smirk-liar");
            if (rightLiar) el.classList.add("caught-flip");
          } else if (idx === suspectIdx && !rightLiar) {
            el.classList.add("wrong-pick");
          } else {
            el.classList.add("out");
          }
        });
        if (ring) {
          ring.style.left = c.proof.x + "%";
          ring.style.top = c.proof.y + "%";
          ring.style.width = Math.max(18, c.proof.r * 2.1) + "%";
          ring.classList.add("show", "reveal");
        }
        if (floatEl) {
          floatEl.textContent = pts > 0 ? "+" + fmtPts(pts) : "0";
          floatEl.style.left = c.proof.x + "%";
          floatEl.style.top = Math.max(18, c.proof.y - 10) + "%";
          floatEl.classList.add("show", pts > 0 ? "half" : "miss");
        }
        if (pts > 0) countUp(document.getElementById("pd-hdr-pts"), prevTotal, totalPts(r), 400, true);
        if (qEl) {
          qEl.classList.toggle("long", rightLiar);
          qEl.innerHTML = rightLiar
            ? "Right liar, <em>missed the proof</em>."
            : esc(c.suspects[c.liar].name) + " fooled you.";
        }
        showPayoffBar(false, c, r, pts, 0, rightLiar);
      });
    }
    // Update the header dot immediately
    var th = document.getElementById("pd-thread");
    after(REDUCED_MOTION ? 0 : matchedProof ? 700 : 200, function () { if (th) th.innerHTML = window.LH_THREAD.svg(r.grid, -1); });
  }

  function showPayoffBar(ok, c, r, pts, bonus, rightLiar) {
    view.phase = "result";
    var payoffEl = document.getElementById("pd-payoff");
    if (!payoffEl) return;
    var crowdTxt = crowdLine(view.k, c.suspects[c.liar].name, ok);
    var head = ok
      ? (bonus >= 300 ? "SNAP! +" + fmtPts(pts) : "CAUGHT! +" + fmtPts(pts))
      : rightLiar ? "HALF! +" + fmtPts(pts) : "MISS · 0";
    var tone = ok ? "ok" : rightLiar ? "half" : "miss";
    var inRow = ok ? runLength(r, view.k) : 0;
    var nextLbl = view.k < 4 ? "Next lie" : "See score";

    payoffEl.className = "pd-payoff " + tone;
    payoffEl.innerHTML =
      '<div class="pd-payoff-top">' +
        '<span class="pd-payoff-badge">' + esc(head) + "</span>" +
        (ok && bonus > 0 ? '<span class="pd-payoff-sub">600 + ' + fmtPts(bonus) + " speed</span>" : "") +
        (inRow > 1 ? '<span class="pd-row-chip">' + inRow + " in a row</span>" : "") +
      "</div>" +
      "<p>" + esc(crowdTxt || c.why) + "</p>" +
      '<button type="button" class="pd-btn red sm pd-next-btn" data-pd="next"><span>' + nextLbl + "</span>" + ICONS.arrow + "</button>";
    payoffEl.hidden = false;
    requestAnimationFrame(function () { payoffEl.classList.add("in"); });
  }

  function advanceNext() {
    if (view.phase !== "result" && view.phase !== "snap" && view.phase !== "miss") return;
    clearTimers();
    hideWire();
    sfx().paper();
    view.k++;
    view.phase = "look";
    view.sel = null;
    view.dragging = false;
    view.lastHit = null;
    view.at = Date.now(); view.used = 0;
    paint();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------- Results Dossier (after Lie 5) ---------- */
  // The liar who got away with it, if one did: { name, img }
  function fooledFace(r) {
    if (!r.fooledBy) return null;
    var d = dayData(dayNo);
    for (var i = 0; i < d.lies.length; i++) { var w = d.lies[i].suspects[d.lies[i].liar]; if (w.name === r.fooledBy && r.grid.charAt(i) === "r") return { name: w.name, img: w.caught }; }
    return null;
  }
  function celebrateCard(r) {
    sfx().paper();
    r.grid.split("").forEach(function (ch, i) { after(REDUCED_MOTION ? 0 : 1050 + i * 130, function () { if (/[fg]/.test(ch)) sfx().chime(i); else sfx().tock(true); }); });
    after(REDUCED_MOTION ? 0 : 1950, function () { sfx().stamp(true); if (navigator.vibrate) navigator.vibrate(24); });
    after(REDUCED_MOTION ? 0 : 2150, function () {
      sfx().fanfare(correctCount(r));
      if (correctCount(r) >= 4 && string()) string().confetti();
    });
  }
  function renderSummary() {
    clearTimers();
    cancelAnimationFrame(clockRaf);
    var r = runOf(dayNo), d = dayData(dayNo), nxt = nextDayData(dayNo);
    var pts = totalPts(r), st = streakInfo(), rank = rankOf(pts);

    // Five faces hanging from the day's string: caught ones clear, the ones who got away in shadow.
    var line = '<div class="rc-line">' + window.LH_THREAD.svg(r.grid, -1) + "<ul>" + d.lies.map(function (c, i) {
      var ch = r.grid.charAt(i) || "r", who = c.suspects[c.liar];
      return '<li class="' + (ch === "y" ? "half" : ch === "r" ? "gone" : "got") + '" style="--i:' + i + '"><span><img src="' + (ch === "r" ? who.img : who.caught) + '" alt="' + (ch === "r" ? "One got away" : esc(who.name)) + '"></span><b>' + (ch === "r" ? "Got away" : "+" + fmtPts(r.pts[i] || 0)) + "</b></li>";
    }).join("") + "</ul></div>";

    var vsHtml = "";
    if (VS) {
      var diff = pts - VS.pts;
      var msg = diff > 0
        ? "You win by " + fmtPts(diff) + " points."
        : diff < 0
          ? "Your friend wins by " + fmtPts(-diff) + "."
          : r.t < VS.secs
            ? "Tie score — you were " + fmt(VS.secs - r.t) + " faster!"
            : "Dead heat!";
      vsHtml = '<div class="pd-vs-duel">' +
        '<div class="pd-vs-cols">' +
          '<div class="pd-vs-side ' + (diff >= 0 ? "win" : "") + '"><small>You</small><b>' + fmtPts(pts) + "</b><span>" + fmt(r.t) + "</span></div>" +
          '<div class="pd-vs-mid">VS</div>' +
          '<div class="pd-vs-side ' + (diff < 0 ? "win" : "") + '"><small>Friend</small><b>' + fmtPts(VS.pts) + "</b><span>" + fmt(VS.secs) + "</span></div>" +
        "</div>" +
        '<p class="pd-vs-verdict">' + esc(msg) + "</p>" +
      "</div>";
    }

    var shareLabel = VS ? "Send it back" : "Challenge on WhatsApp";

    var tier = tierOf(pts), fooled = fooledFace(r), good = correctCount(r);
    var verdict = pts >= 4600 ? "Nobody fools you." : pts >= 3800 ? "You barely blinked." : fooled ? esc(r.fooledBy) + " fooled you." : good === 5 ? "Five for five." : "Right faces, missing proof.";
    var liars = d.lies.map(function (c, i) {
      var ch = r.grid.charAt(i) || "r", who = c.suspects[c.liar];
      return '<li class="' + ch + '"><span class="ph"><img src="' + who.caught + '" alt=""></span><div><b>' + esc(who.name) + "</b><p>" + esc(c.why) + "</p></div><em>" + fmtPts(r.pts[i] || 0) + "</em></li>";
    }).join("");

    // The result is a thing you own: a thick card that spins in, gets its marks one by one, and turns over to show the liars.
    slot().innerHTML = '<div class="pd-root pd-done-root ' + tier + (view.sent || view.old ? " seen" : "") + '">' +
      renderHeader() +
      '<div class="rc-rays" aria-hidden="true"></div>' +
      '<main class="rc-wrap">' +
        '<section class="rc-stage" aria-label="Your result card">' +
          '<div class="rc" id="rc" data-tilt="13"><div class="rc-in">' +
            '<div class="rc-face rc-front">' +
              '<div class="rc-art"><img src="' + d.scene + '" alt=""><img class="rc-logo" src="assets/story/whiteout/logo.webp" alt="LiarHunt"><span class="rc-title"><b>' + esc(d.title) + "</b>" + dateOf(dayNo, true) + "</span></div>" +
              '<div class="rc-award">' + medal(pts) + "</div>" +
              '<div class="rc-body"><p class="rc-score"><span id="pd-final-pts">0</span><small>of 5,000</small></p>' +
                line +
                '<dl class="rc-stats"><div><dt>Time</dt><dd>' + fmt(r.t) + "</dd></div><div><dt>Proved</dt><dd>" + good + "/5</dd></div><div><dt>" + (st.shieldUsed ? "Streak saved" : "Streak") + "</dt><dd>" + Math.max(1, st.count) + "</dd></div></dl></div>" +
              plate("pd-rank " + tier, rank) +
              '<i class="rc-foil" aria-hidden="true"></i>' +
            "</div>" +
            '<div class="rc-face rc-back"><h2>The five liars</h2><ol>' + liars + "</ol></div>" +
          "</div></div>" +
          '<button type="button" class="pd-text-btn" id="rc-flip" data-pd="flip">' + ICONS.flip + "<span>See the five liars</span></button>" +
        "</section>" +
        '<section class="rc-side">' +
          '<h1 class="rc-verdict" style="--i:0">' + verdict + "</h1>" +
          '<p class="pd-crowd" id="pd-crowd" style="--i:1">' + esc(summaryCrowdLine(r)) + "</p>" +
          (vsHtml ? '<div style="--i:2">' + vsHtml + "</div>" : "") +
          (dayNo === todayNo() ? '<div class="jn" id="jn" style="--i:2"></div>' : "") +
          '<div class="pd-share-btns" style="--i:3">' +
            '<button type="button" class="pd-btn wa pd-btn-lg" data-pd="whatsapp">' + ICONS.whatsapp + "<span>" + shareLabel + "</span></button>" +
            '<div class="pd-share-sub"><button type="button" class="pd-btn light sm" data-pd="share">' + ICONS.share + "<span>Share picture</span></button>" +
            '<button type="button" class="pd-btn light sm" data-pd="scorecard">' + ICONS.download + "<span>Save card</span></button></div>" +
          "</div>" +
          '<div class="pd-tomorrow" style="--i:4"><div class="pd-tmrw-img"><img src="' + nxt.scene + '" alt=""><span>Tomorrow</span></div>' +
            '<div class="pd-tmrw-body"><small>Next picture in ' + nextUTCCountdown() + "</small><b>&ldquo;" + esc(d.teaser) + "&rdquo;</b></div></div>" +
          '<p class="pd-foot" style="--i:5"><button type="button" class="pd-text-btn" data-pd="replay">' + ICONS.replay + '<span>Play it again</span></button><button type="button" class="pd-text-btn" data-pd="pictures">' + ICONS.stack + "<span>Earlier pictures</span></button></p>" +
        "</section>" +
      "</main></div>";

    if (scene) { scene.destroy(); scene = null; }
    setRoom();
    after(600, function () { readyCard(r); });
    var jn = document.getElementById("jn");
    if (jn && window.LH_BOARD) window.LH_BOARD.join(jn, GAME, r);
    if (view.sent || view.old) countUp(document.getElementById("pd-final-pts"), pts, pts, 0, false);
    else after(REDUCED_MOTION ? 0 : 750, function () { countUp(document.getElementById("pd-final-pts"), 0, pts, 1000, true); });
    if (!view.sent) {
      view.sent = true;
      // tally, then the rank stamp lands, then the reward
      if (!view.old) celebrateCard(r);
      var picks = d.lies.map(function (c, i) {
        var pk = r.picks[i] || { a: 0 };
        return { k: i, pick: pk.a, ok: pk.a === c.liar ? 1 : 0 };
      });
      API.post("pic", { n: dayNo, score: correctCount(r), pts: pts, secs: Math.round(r.t), grid: r.grid, picks: picks }).then(function (data) {
        if (!data || typeof data.plays !== "number") return;
        view.crowd = data;
        var el = document.getElementById("pd-crowd");
        if (el) el.textContent = summaryCrowdLine(r);
      });
    }
  }

  /* ---------- sharing ---------- */
  // One short code instead of a readable address: day, points, seconds and the five marks packed into about ten letters.
  // worker/index.js unpacks it (unpack), so change both together.
  function shortLink(r) {
    var g = 0; r.grid.split("").forEach(function (c) { g = g * 4 + "fgyr".indexOf(c); });
    var n = ((dayNo * 5001 + totalPts(r)) * 3600 + Math.min(3599, Math.round(r.t))) * 1024 + g;
    return "https://liarhunt.com/c/" + n.toString(36);
  }
  function shareText(r, wa) {
    var b = wa ? "*" : "", five = correctCount(r) === 5;
    return b + "LiarHunt" + b + ": " + (five ? "nobody fooled me today." : r.fooledBy ? r.fooledBy + " fooled me." : "I named them all, but the proof got away.") +
      "\nI scored " + b + fmtPts(totalPts(r)) + " out of 5,000" + b + ".\n\nSame picture, same five liars. Can you beat me?\n" + shortLink(r);
  }
  // One tap and WhatsApp is open with the message written. On a computer the card is on the clipboard too, ready to paste.
  function toWhatsApp() {
    var r = runOf(dayNo); if (!isDone(r)) return;
    var url = "https://wa.me/?text=" + encodeURIComponent(shareText(r, true));
    track(VS ? "challenge_rematch" : "pic_share", { day: dayNo, pts: totalPts(r), score: correctCount(r), grid: r.grid, to: "whatsapp" });
    function open() { if (!window.open(url, "_blank", "noopener") && matchMedia("(pointer: coarse)").matches) location.href = url; }
    var desk = !matchMedia("(pointer: coarse)").matches;
    if (desk && card.png && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      navigator.clipboard.write([new ClipboardItem({ "image/png": card.png })]).then(function () { toast("Your card is copied. In the chat, press Ctrl+V to add it."); open(); }, open);
    } else open();
  }
  function toast(t) {
    var o = document.querySelector(".lh-toast"); if (o) o.remove();
    var e = document.createElement("div"); e.className = "lh-toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.appendChild(e);
    setTimeout(function () { e.remove(); }, 6500);
  }
  function cardOptions(r) {
    return {
      scene: dayData(dayNo).scene, title: dayData(dayNo).title, dayLabel: dateOf(dayNo, true), score: totalPts(r), maxScore: 5000, rank: rankOf(totalPts(r)), tier: tierOf(totalPts(r)),
      grid: r.grid, time: fmt(r.t), correct: correctCount(r), streak: streakInfo().count, face: fooledFace(r), filename: "liarhunt-" + dayNo + ".jpg"
    };
  }
  // Drawn ahead of the tap: phones only open their share sheet if the picture is ready at once.
  var card = { key: "", file: null, wait: null };
  function readyCard(r) {
    var key = dayNo + ":" + r.grid + ":" + totalPts(r);
    if (card.key === key && (card.file || card.wait)) return card.wait || Promise.resolve(card.file);
    card = { key: key, file: null, wait: null };
    var mine = card;
    mine.wait = (function get(n) {
      if (window.LH_SHARECARD) return window.LH_SHARECARD.snapFile(cardOptions(r));
      return n ? new Promise(function (ok) { setTimeout(ok, 200); }).then(function () { return get(n - 1); }) : Promise.resolve(null);
    })(40).catch(function () { return null; }).then(function (f) {
      mine.file = f; mine.wait = null;
      if (f && window.ClipboardItem && !matchMedia("(pointer: coarse)").matches) window.LH_SHARECARD.toPng(f).then(function (p) { mine.png = p; }, function () {});
      return f;
    });
    return mine.wait;
  }
  function shareChallenge(btn) {
    var r = runOf(dayNo), text = shareText(r);
    if (!isDone(r)) return;
    track(VS ? "challenge_rematch" : "pic_share", { day: dayNo, pts: totalPts(r), score: correctCount(r), grid: r.grid });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      var data = { text: text }, f = card.file;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f]; // the picture, with the words as its caption
      navigator.share(data).catch(function (e) { if (e && e.name !== "AbortError") shareSheet(r, text); });
      return;
    }
    shareSheet(r, text);
  }
  // Computers have no share sheet, so here is ours: the card, the message, and one button per place.
  function shareSheet(r, text) {
    var old = document.getElementById("sh"); if (old) old.remove();
    var d = document.createElement("dialog"); d.id = "sh"; d.className = "sh"; d.setAttribute("aria-labelledby", "sh-h");
    d.innerHTML = '<div class="sh-in"><div class="sh-pic" id="sh-pic"><span>Drawing your card</span></div><div class="sh-side"><h2 id="sh-h">Send your card</h2>' +
      '<p class="sh-msg">' + esc(text).replace(/\n/g, "<br>") + "</p>" +
      '<button type="button" class="pd-btn red" data-sh="picture"><span>Copy picture</span></button><p class="sh-tip">Paste it into WhatsApp, Discord or Messages.</p>' +
      '<div class="sh-row"><a class="pd-btn light sm" data-sh="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText(r, true)) + '">WhatsApp</a>' +
      '<a class="pd-btn light sm" data-sh="x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '">X</a>' +
      '<button type="button" class="pd-btn light sm" data-sh="text"><span>Copy text</span></button><button type="button" class="pd-btn light sm" data-sh="save"><span>Save</span></button></div></div>' +
      '<button type="button" class="pd-iconbtn sh-x" data-sh="close" aria-label="Close">' + ICONS.close + "</button></div>";
    document.body.appendChild(d);
    var url = "";
    function say(b, t) { var sp = b.querySelector("span"), was = sp.textContent; sp.textContent = t; setTimeout(function () { sp.textContent = was; }, 1800); }
    readyCard(r).then(function (f) {
      var box = document.getElementById("sh-pic"); if (!box) return;
      if (!f) { box.innerHTML = "<span>The picture didn&rsquo;t load. The message still works.</span>"; return; }
      url = URL.createObjectURL(f); box.innerHTML = '<img src="' + url + '" alt="Your result card">';
    });
    d.addEventListener("click", function (e) {
      if (e.target === d) { d.close(); return; }
      var b = e.target.closest("[data-sh]"); if (!b) return;
      var a = b.getAttribute("data-sh"); sfx().tap();
      if (a === "close") d.close();
      else if (a === "text") navigator.clipboard.writeText(text).then(function () { say(b, "Copied"); }, function () { prompt("Copy your message:", text); });
      else if (a === "save" && url) { var l = document.createElement("a"); l.href = url; l.download = "liarhunt-" + dayNo + ".jpg"; l.click(); say(b, "Saved"); }
      else if (a === "picture") {
        // Clipboards only take PNG
        var png = readyCard(r).then(function (f) { return window.LH_SHARECARD.toPng(f); });
        if (!window.ClipboardItem) { say(b, "Use Save instead"); return; }
        navigator.clipboard.write([new ClipboardItem({ "image/png": png })]).then(function () { say(b, "Copied. Now paste it"); }, function () { say(b, "Use Save instead"); });
      }
    });
    d.addEventListener("close", function () { if (url) URL.revokeObjectURL(url); d.remove(); });
    d.showModal();
  }

  // The page is one column: the game first (#main), then everything else (#lh-more), which stays put while the rounds change.
  function slot() {
    var g = document.getElementById("main");
    if (!g) {
      if (window.LH_HOME) window.LH_HOME.keep();
      app.innerHTML = '<div id="main"></div><div id="lh-more"></div>';
      g = document.getElementById("main");
    }
    return g;
  }
  function more() { if (window.LH_HOME) { GAME.day = todayNo(); window.LH_HOME.render(document.getElementById("lh-more"), GAME); } }
  function todayNo() { return VS ? baseDayNo() : dayNumber(todayUTC()); }
  // Another picture from the rack: its own address (#/day/61), so Back returns to today's.
  function startDay(n, quiet) {
    if (n === dayNo && !quiet && view.k < 5) { window.scrollTo({ top: 0, behavior: "instant" }); return; } // already on it: the clock goes on
    clearTimers(); cancelAnimationFrame(clockRaf); hideWire(); sfx().creakStop();
    dayNo = n; view.dealt = null; view.sent = false; view.crowd = null; view.lastHit = null; view.sel = null; view.phase = "look"; view.used = 0; view.seen = true;
    var r = runOf(n); view.k = isDone(r) ? 5 : Math.min(r.grid.length, 4);
    view.old = isDone(r); // seen before: show the card at once, no second celebration
    view.at = Date.now();
    if (!quiet) history.pushState(null, "", n === todayNo() ? location.pathname + location.search : "#/day/" + n);
    paint(); window.scrollTo({ top: 0, behavior: "instant" });
  }
  function dayInAddress() { var m = /^#\/day\/(\d{1,6})$/.exec(location.hash); return m && +m[1] >= 1 && +m[1] <= dayNumber(todayUTC()) ? +m[1] : null; }
  window.addEventListener("popstate", function () { var n = dayInAddress() || todayNo(); if (n !== dayNo) startDay(n, true); });
  var GAME = {
    day: dayNo, vs: VS, icons: ICONS, dayData: dayData, points: totalPts, done: isDone, medal: medal, tier: tierOf, next: nextUTCCountdown, fmt: fmt,
    run: function (n) { return S.r[n] || { grid: "", pts: [], t: 0 }; }, runs: function () { return S.r; },
    streak: function () { return streakInfo().count; }, play: startDay, share: function () { if (dayNo !== todayNo()) startDay(todayNo()); toWhatsApp(); }, date: dateOf
  };
  function paint() {
    document.title = "LiarHunt | The daily detective game";
    if (view.k >= 5) renderSummary();
    else renderCase();
    // The sections are drawn once, and again when a finished picture changes the rack, the medals and the challenge.
    if (!view.moreFor || view.k >= 5) { var tag = dayNo + ":" + (view.k >= 5); if (view.moreFor !== tag) { view.moreFor = tag; more(); } }
  }

  /* ---------- pointer drag & tap-tap string mechanics ---------- */
  function beginDrag(card, ev) {
    if (view.phase !== "look" && view.phase !== "pinned") return;
    if (ev.button && ev.button !== 0) return;
    var idx = +card.getAttribute("data-pd-s");
    view.pointerId = ev.pointerId;
    view.startX = ev.clientX;
    view.startY = ev.clientY;
    view.curX = ev.clientX;
    view.curY = ev.clientY;
    view.dragging = true;
    view.sel = idx;

    try { card.setPointerCapture(ev.pointerId); } catch (e) {}
    document.body.classList.add("pd-dragging");
    sfx().lock(panOf(idx));
    holdScene(true);

    document.querySelectorAll(".pd-card").forEach(function (el, i) {
      el.classList.toggle("pinned", i === idx);
      el.classList.toggle("dimmed", i !== idx);
    });
    var st = document.getElementById("pd-stage");
    if (st) st.classList.add("awaiting");
    var o = pinOriginOf(idx);
    drawWire(o.x, o.y, ev.clientX, ev.clientY, 0.2, "drag");
    sfx().creakStart();
  }

  document.addEventListener("pointerdown", function (ev) {
    var card = ev.target.closest && ev.target.closest(".pd-card[data-pd-s]");
    if (card && (view.phase === "look" || view.phase === "pinned")) {
      beginDrag(card, ev);
      return;
    }
    var stage = ev.target.closest && ev.target.closest("#pd-stage");
    if (stage && view.phase === "pinned" && view.sel != null) {
      ev.preventDefault();
      resolveDrop(view.sel, ev.clientX, ev.clientY);
    }
  });

  document.addEventListener("pointermove", function (ev) {
    var isTouch = ev.pointerType === "touch";
    if (view.dragging && ev.pointerId === view.pointerId) {
      ev.preventDefault();
      view.curX = ev.clientX;
      view.curY = ev.clientY;
      cancelAnimationFrame(view.rafId);
      view.rafId = requestAnimationFrame(function () {
        var o = pinOriginOf(view.sel);
        var dist = Math.hypot(view.curX - o.x, view.curY - o.y);
        var tension = Math.min(1, dist / 240);
        var over = isInsideStage(view.curX, view.curY);
        drawWire(o.x, o.y, view.curX, view.curY, tension, over ? "taut" : "drag");
        sfx().creakUpdate(over ? Math.max(0.6, tension) : tension * 0.7);
        updateLoupe(view.curX, view.curY, over, isTouch);
        var st = document.getElementById("pd-stage");
        if (st) st.classList.toggle("hot", over);
      });
    } else if (view.phase === "pinned" && view.sel != null && !isTouch) {
      var o = pinOriginOf(view.sel);
      var overStage = isInsideStage(ev.clientX, ev.clientY);
      if (overStage) {
        drawWire(o.x, o.y, ev.clientX, ev.clientY, 0.85, "taut");
        updateLoupe(ev.clientX, ev.clientY, true, false);
      } else {
        updateLoupe(0, 0, false, false);
      }
    }
  }, { passive: false });

  function finishPointer(ev) {
    if (!view.dragging || ev.pointerId !== view.pointerId) return;
    var dist = Math.hypot(ev.clientX - view.startX, ev.clientY - view.startY);
    var droppedInStage = isInsideStage(ev.clientX, ev.clientY);
    view.dragging = false;
    view.pointerId = null;
    document.body.classList.remove("pd-dragging");
    sfx().creakStop();
    updateLoupe(0, 0, false, false);

    if (droppedInStage && dist > 14) {
      resolveDrop(view.sel, ev.clientX, ev.clientY);
      return;
    }

    // Short tap on suspect card toggles pinned tap-tap mode!
    if (view.phase === "pinned" && dist <= 14 && view.prevPinned === view.sel) {
      view.phase = "look";
      view.sel = null;
      view.prevPinned = null;
      hideWire(); holdScene(false);
      document.querySelectorAll(".pd-card").forEach(function (el) { el.classList.remove("pinned", "dimmed"); });
      var st0 = document.getElementById("pd-stage");
      if (st0) st0.classList.remove("awaiting", "hot");
      return;
    }

    view.phase = "pinned";
    view.prevPinned = view.sel;
    var d = dayData(dayNo), c = d.lies[view.k];
    var o = pinOriginOf(view.sel);
    drawWire(o.x, o.y, o.x, o.y - 34, 0.35, "drag");
    var st = document.getElementById("pd-stage");
    if (st) st.classList.add("awaiting");
    var cue = document.getElementById("pd-stage-cue");
    if (cue) { cue.textContent = "Tap the proof"; cue.classList.add("active"); }
  }
  document.addEventListener("pointerup", finishPointer);
  document.addEventListener("pointercancel", function (ev) {
    if (!view.dragging || ev.pointerId !== view.pointerId) return;
    view.dragging = false;
    view.pointerId = null;
    document.body.classList.remove("pd-dragging");
    sfx().creakStop();
    updateLoupe(0, 0, false, false);
    // the phone took the gesture away: put everything back
    view.sel = null; hideWire(); holdScene(false);
    document.querySelectorAll(".pd-card").forEach(function (el) { el.classList.remove("pinned", "dimmed"); });
    var stc = document.getElementById("pd-stage");
    if (stc) stc.classList.remove("awaiting", "hot");
  });

  // Prevent scroll jitter while actively dragging red string on touch phones
  document.addEventListener("touchmove", function (ev) {
    if (view.dragging) ev.preventDefault();
  }, { passive: false });

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-pd]");
    if (!btn) {
      // Keyboard activation on a suspect button (Enter/Space fires click with detail === 0)
      var kCard = e.target.closest && e.target.closest(".pd-card[data-pd-s]");
      if (kCard && e.detail === 0 && (view.phase === "look" || view.phase === "pinned")) {
        var idx = +kCard.getAttribute("data-pd-s");
        view.sel = idx;
        holdScene(true); sfx().lock(panOf(idx));
        view.phase = "pinned";
        view.prevPinned = idx;
        document.querySelectorAll(".pd-card").forEach(function (el, i) {
          el.classList.toggle("pinned", i === idx);
          el.classList.toggle("dimmed", i !== idx);
        });
        var st = document.getElementById("pd-stage");
        if (st) st.classList.add("awaiting");
        var cue = document.getElementById("pd-stage-cue");
        if (cue) { cue.textContent = "Tap the proof"; cue.classList.add("active"); }
        return;
      }
      // Tap anywhere on the stage during payoff advances smoothly!
      if (view.phase === "result" && e.target.closest && e.target.closest("#pd-stage")) advanceNext();
      return;
    }
    var act = btn.getAttribute("data-pd");
    if (act === "home") {
      e.preventDefault(); sfx().paper();
      if (dayNo !== todayNo()) startDay(todayNo()); else window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
    } else if (act === "pictures") {
      sfx().tap(); var pics = document.getElementById("pictures"); if (pics) pics.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
    } else if (act === "flip") {
      var rc = document.getElementById("rc"), on = rc && rc.classList.toggle("flipped");
      sfx().flip(); var fl = btn.querySelector("span"); if (fl && btn.id === "rc-flip") fl.textContent = on ? "Show the score" : "See the five liars";
    } else if (act === "mute") {
      sfx().toggleMute();
      btn.innerHTML = sfx().isMuted() ? ICONS.soundOff : ICONS.soundOn;
      btn.setAttribute("aria-label", sfx().isMuted() ? "Unmute sound" : "Mute sound");
    } else if (act === "text") {
      view.showText = !view.showText;
      sfx().tap();
      var box = document.querySelector(".pd-a11y");
      var d = dayData(dayNo);
      var sp = btn.querySelector("span");
      if (sp) sp.textContent = view.showText ? "Hide description" : "Describe picture";
      if (view.showText && !box) {
        var el = document.createElement("div");
        el.className = "pd-a11y";
        el.setAttribute("role", "region");
        el.setAttribute("aria-label", "Picture description");
        el.innerHTML = "<b>In this picture:</b><ul>" + d.altText.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
        document.getElementById("pd-main").appendChild(el);
      } else if (!view.showText && box) box.remove();
    } else if (act === "next") {
      advanceNext();
    } else if (act === "whatsapp") {
      sfx().whoosh(); toWhatsApp();
    } else if (act === "share") {
      shareChallenge(btn);
    } else if (act === "nextday") {
      dayNo = dayNo + 1;
      delete S.r[dayNo]; save();
      view = { k: 0, phase: "look", sel: null, dragging: false, pointerId: null, startX: 0, startY: 0, curX: 0, curY: 0, at: Date.now(), used: 0, showText: view.showText, crowd: null, sent: false, lastHit: null, timers: [], rafId: 0 };
      sfx().paper();
      paint();
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (act === "replay") {
      delete S.r[dayNo]; save();
      view = { k: 0, phase: "look", sel: null, dragging: false, pointerId: null, startX: 0, startY: 0, curX: 0, curY: 0, at: Date.now(), used: 0, showText: view.showText, crowd: null, sent: false, lastHit: null, timers: [], rafId: 0 };
      sfx().paper();
      paint();
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (act === "scorecard") {
      var sp2 = btn.querySelector("span"); sp2.textContent = "Drawing";
      readyCard(runOf(dayNo)).then(function (f) {
        if (!f) { sp2.textContent = "Try again"; return; }
        var l = document.createElement("a"), u = URL.createObjectURL(f); l.href = u; l.download = f.name; l.click();
        sp2.textContent = "Saved"; setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
      });
    }
  });

  // Clean keyboard accessibility
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && view.phase === "pinned") {
      view.phase = "look"; view.sel = null; view.prevPinned = null; hideWire(); holdScene(false);
      document.querySelectorAll(".pd-card").forEach(function (el) { el.classList.remove("pinned", "dimmed"); });
    } else if ((ev.key === "Enter" || ev.key === " ") && view.phase === "result") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      ev.preventDefault();
      advanceNext();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { pause(); sfx().creakStop(); } else resume();
  });

  paint();
  track("pic_open", { day: dayNo, challenged: !!VS, stuck: START_Q != null });
})();
