/*
  LIARHUNT, Case Week story: "The Crown Job"
  -------------------------------------------
  One crime, six chapters. js/caseweek.js plays it. tools/check-caseweek.mjs checks it.
  Launch week: Sat 28 Nov, then Mon 30 Nov to Fri 4 Dec 2026 (Sunday off, finale on Friday this once).

  What really happened (every clue and lie must agree with this):
  - Every lock in the museum logs the card NUMBER only, so a copy of a card looks exactly like the real one.
  - 5:10 PM Elena Voss's worn card 4471 is replaced; she holds the only original all evening.
  - Victor Hale (museum director) planned the theft. 8:30 PM his override prints a copy of card 4471;
    8:35 Ravi Shah (the museum's only conservator, Elena's cousin) collects the copy and never returns it.
  - 8:41 PM Elena lends Victor her real card to open a display for a donor (a donor's photo shows it); he gives it back at 9:05.
  - 8:55 Maya Chen, on Victor's request, has the porter carry the old cellar plans to his office; they show a sealed
    passage behind Vault 3. Maya herself stays in the archive until 9:40.
  - Victor's staff notice puts the cricket on the canteen TV from 9:10. Noah Reed (security chief) slips out of the
    control room 9:10 to 9:20 and buys chai on his staff card 3105 at 9:14. Noah knows nothing of the theft.
  - 9:11 Victor's login sets the vault camera to a six-minute replay loop: 9:12 to 9:18 it shows old footage.
  - 9:13 Elena opens the jade display on the tour with her real card. 9:14 Ravi opens Vault 3 with the copy, leaving
    wet silver polish from his lab on the case latch. 9:16 the copy opens the old passage door. 9:22 in loading bay slot 3,
    Ravi lays the crown, wrapped in velvet, on top of the lamps in crate 7. He is back in his lab when the alarm rings at 9:30.
  - 9:45 crate 7, signed out by Victor, leaves on the van to Pune. Elena lies to cover her cousin; Noah lies to hide his break.
  - 3:10 AM police stop the van at the Khalapur toll plaza and recover the crown.
*/
window.LH_STORY = {
  id: "crown-job",
  title: "The Crown Job",
  file: "File 48",
  place: "Sagar Heritage Museum, Mumbai",
  hook: "At 9:30 PM the vault alarm rang. The Peacock Crown was gone from Vault 3.",
  art: "assets/story/crown-job/",
  cover: { wide: "cover-wide", tall: "cover-tall" },
  par: 360,
  next: { date: "2026-12-07", text: "A new case opens Monday 7 December." },

  people: {
    victor: { name: "Victor Hale", role: "Museum director", img: "victor", caught: "victor-caught", note: "Charming with donors, always in a hurry." },
    noah: { name: "Noah Reed", role: "Security chief", img: "noah", caught: "noah-caught", note: "Twelve years guarding the museum. Never misses a cricket match." },
    elena: { name: "Elena Voss", role: "Chief curator", img: "elena", caught: "elena-caught", note: "Knows every object in the collection. Led tonight's donor tour." },
    ravi: { name: "Ravi Shah", role: "Conservation specialist", img: "ravi", caught: "ravi-caught", note: "Runs the conservation lab on his own. Quiet, careful, short of money." },
    maya: { name: "Maya Chen", role: "Archive assistant", img: "maya", caught: "maya-caught", note: "Looks after old letters, maps and building plans in the basement." }
  },

  evidence: {
    footage: { kind: "CCTV", title: "Vault 3 footage", source: "Camera recorder", time: "21:12", img: "cctv", text: "The clock on the vault footage jumps back at 9:12 PM and again at 9:18 PM. Those six minutes are an old recording." },
    cushion: { kind: "Scene", title: "The empty cushion", source: "Vault 3", time: "", text: "The case was opened, not smashed. The cushion still holds the crown's shape." },
    lock: { kind: "Scene", title: "The vault lock", source: "Vault 3", time: "", text: "No scratches on the lock. Someone opened it with a working card." },
    receipt: { kind: "Record", title: "Canteen till receipt", source: "Staff canteen", time: "21:14", img: "receipt", text: "One masala chai, paid with staff card 3105 at 9:14 PM. The cashier's note: \"Security chief. Stayed for the cricket.\"" },
    archive: { kind: "Log", title: "Archive door log", source: "Basement door", time: "20:31", text: "Maya Chen's card opened the archive at 8:31 PM and next opened it, from inside, at 9:40 PM. The porter's key opened it once, at 8:55 PM." },
    doorlog: { kind: "Log", title: "Vault 3 door log", source: "Vault door", time: "21:14", text: "Card 4471, Elena Voss's number, opened Vault 3 at 9:14 PM. Like every lock here, it logs the card number only." },
    jade: { kind: "Log", title: "Jade display log", source: "Main gallery", time: "21:13", text: "Card 4471 opened the jade display in the main gallery at 9:13 PM, while Elena showed the donors the jade seal. Vault 3 is two floors below, a five-minute walk." },
    guide: { kind: "Witness", title: "The tour guide", source: "Donor tour", time: "", text: "Elena stood beside me at the front of the tour from 8:30 to 9:30. She never left." },
    photo: { kind: "Photo", title: "Donor's phone photo", source: "Donor's phone", time: "20:41", img: "gallery-photo", text: "8:41 PM: Elena hands her lanyard card to Victor Hale." },
    lanyard: { kind: "Photo", title: "Empty card holder", source: "Donor's phone", time: "20:41", text: "In the same photo, the holder on Elena's lanyard is empty." },
    printlog: { kind: "Record", title: "Card printer log", source: "Card office", time: "20:30", text: "A copy of card 4471 printed at 8:30 PM with the director's override. Collected by Ravi Shah at 8:35 PM. Never handed back." },
    polish: { kind: "Forensics", title: "Forensics: the crown's case", source: "Police lab", time: "21:31", text: "Fresh silver polish on the brass latch of the crown's case, still wet when the guards arrived at 9:31 PM. It's the paste the conservation lab uses on the lamps." },
    chit: { kind: "Record", title: "Porter's chit", source: "Front desk", time: "20:55", text: "Rolled plans carried from the archive to the director's office at 8:55 PM. Opened with the porter's key." },
    draft: { kind: "CCTV", title: "Scattered papers", source: "Vault 3 footage", time: "21:18", text: "Papers lie blown toward the back wall, as if a door there let in a draft." },
    passage: { kind: "Log", title: "Passage door log", source: "Door behind Vault 3", time: "21:16", text: "The old door behind Vault 3 opened at 9:16 PM with card 4471. Like every lock here, it logs the card number only." },
    baycam: { kind: "CCTV", title: "Loading bay camera", source: "Loading bay", time: "21:22", text: "9:22 PM, bay slot 3: a figure in a work apron opens a crate already packed with lamps, lays a crown-sized velvet bundle on top and shuts the lid." },
    shiplist: { kind: "Record", title: "Shipping list", source: "Loading bay", time: "21:45", text: "Slot 3: crate 7, 'silver lamps for cleaning', signed out by V. Hale, left on the 9:45 PM van to Pune. Slot 4: crate 12, office chairs, still on the bay." },
    recorder: { kind: "Log", title: "Camera recorder log", source: "Control room", time: "21:11", text: "'Replay loop, 6 minutes' switched on for the Vault 3 camera at 9:11 PM from the director's login. It ended by itself at 9:18 PM." },
    notice: { kind: "Record", title: "Staff notice", source: "Canteen board", time: "", text: "\"Tonight's India match is on the canteen TV from 9:10 PM. All staff welcome. V. Hale, Director.\"" }
  },

  findings: {
    f1: "Noah left the control room from 9:10 to 9:20 PM for chai and the cricket. In that gap the vault camera played old footage, 9:12 to 9:18 PM.",
    f2: "Card 4471 opened the jade display beside Elena at 9:13 PM and Vault 3, two floors down, at 9:14. One card can't be in two places: a second card carries Elena's number.",
    f3: "Victor's override printed a copy of card 4471 at 8:30 PM, and Ravi collected it. Wet polish from Ravi's lab was on the crown's case: Ravi opened Vault 3 with the copy at 9:14 PM.",
    f4: "At 9:16 PM Ravi used the copy to open the old passage behind Vault 3, the passage on the cellar plans Victor asked Maya for. Elena lied to cover for her cousin.",
    f5: "At 9:22 PM Ravi laid the crown on the lamps in crate 7. Victor signed crate 7 onto the 9:45 PM van to Pune."
  },

  chapters: [
    {
      n: 1, date: "2026-11-28", day: "Saturday", title: "The Six-Minute Blind Spot",
      teaser: "The vault camera saw nothing. That's the problem.",
      intro: "The vault camera recorded nothing strange, and the guard on the screens saw nothing. But the crown is gone. Start in Vault 3.",
      start: ["receipt", "archive"],
      steps: [
        { type: "search", title: "Search Vault 3", ask: "Tap things in the vault. Find the 3 that show how the crown was taken.", img: "cover-wide", ratio: "2400/1325",
          spots: [
            { x: 64, y: 55, r: 8, label: "The display case", text: "The glass is whole. Someone opened the case. They didn't smash it.", gives: "cushion" },
            { x: 90, y: 48, r: 9, label: "The vault door", text: "No scratches on the lock. Whoever opened it had a working card.", gives: "lock" },
            { x: 62, y: 9, r: 7, label: "The ceiling light", text: "Beside the lamp, a camera points straight at the case. Its footage should show everything.", gives: "footage" },
            { x: 14, y: 40, r: 9, label: "The arches", text: "Stone arches from 1891. Nothing hidden behind them." },
            { x: 58, y: 88, r: 8, label: "The floor", text: "Polished this evening. The cleaners finished at eight." },
            { x: 44, y: 52, r: 6, label: "A pillar", text: "Cold stone. Nothing here." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about what you found. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "noah", lines: [{ id: "n0", text: "I run the control room. Twelve years, never lost a thing." }],
              asks: [{ about: "footage", line: { id: "n1", text: "I watched those screens from 9 to 9:30. I never left my chair." } }] },
            { who: "maya", lines: [{ id: "m0", text: "I was sorting old letters in the archive all evening." }],
              asks: [{ about: "footage", line: { id: "m1", text: "The archive has no screens. I heard the alarm at 9:30 like everyone." } }] },
            { who: "ravi", lines: [{ id: "r0", text: "When the alarm rang at 9:30, I was in the lab polishing silver lamps." }],
              asks: [{ about: "lock", line: { id: "r1", text: "Only senior staff cards open Vault 3. Mine doesn't." } }] }
          ],
          lie: { who: "noah", line: "n1", proof: ["receipt"] },
          confession: "Fine. I went for chai at ten past nine. The cricket was on in the canteen. Ten minutes, that's all.",
          why: "Noah said he never left his chair. But at 9:14 PM the canteen sold chai to the security chief, on his staff card, right inside the six minutes the camera replayed old footage." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Noah left the ", 0, " to buy ", 1, ". While he was gone, the vault camera showed ", 2, "."],
          blanks: [{ options: ["vault", "archive", "control room"], answer: 2 }, { options: ["a new staff card", "masala chai", "the donors' wine"], answer: 1 }, { options: ["a live picture", "a black screen", "an old recording"], answer: 2 }],
          finding: "f1" },
        { type: "hunch" }
      ],
      timeline: [["21:10", "Noah leaves the control room for the canteen"], ["21:12", "The vault camera starts replaying old footage"], ["21:18", "The live picture comes back"]]
    },
    {
      n: 2, date: "2026-11-30", day: "Monday", title: "The Borrowed Card",
      teaser: "The vault door logged a card at 9:14. Its owner was on the tour.",
      intro: "The vault door keeps its own log. It says Elena's card number opened Vault 3 at 9:14 PM, right inside the blind spot. Elena says she was leading the donor tour.",
      start: ["doorlog", "guide", "jade"],
      steps: [
        { type: "search", title: "Study the donor's photo", ask: "A donor sent this photo from the gala. Find the 2 details that matter.", img: "gallery-photo", ratio: "1/1",
          spots: [
            { x: 51, y: 63, r: 7, label: "The red card", text: "Elena hands her lanyard card to Victor Hale. The phone stamped this photo 8:41 PM.", gives: "photo" },
            { x: 50, y: 80, r: 6, label: "Elena's lanyard", text: "The card holder on her lanyard hangs empty.", gives: "lanyard" },
            { x: 66, y: 32, r: 7, label: "Victor's face", text: "Victor Hale, the director. He told the donors the vault was 'the safest room in India'." },
            { x: 44, y: 24, r: 6, label: "The flash", text: "Flash glare on the glass case. Nothing behind it." },
            { x: 88, y: 37, r: 7, label: "The guests", text: "Donors with wine glasses, looking at the jewels." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "elena", lines: [{ id: "e0", text: "I led the donor tour in the main gallery from 8:30 until the alarm." }],
              asks: [{ about: "doorlog", line: { id: "e1", text: "That's my number, but I never left the tour. Ask anyone." } }] },
            { who: "victor", lines: [{ id: "v0", text: "I was in my office, then with the donors." }],
              asks: [{ about: "doorlog", line: { id: "v1", text: "Don't look at me. I haven't touched Elena's card all night." } }] },
            { who: "noah", lines: [{ id: "n2", text: "I was back at my desk in the control room by 9:25." }], asks: [] }
          ],
          lie: { who: "victor", line: "v1", proof: ["photo"] },
          confession: "All right. She lent it to me to open a display for a donor. I gave it back at five past nine.",
          why: "Victor says he never touched Elena's card. But the donor's photo shows Elena handing it to him at 8:41 PM." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Card 4471 opened the ", 0, " at 9:13 and ", 1, " at 9:14, two floors apart. One card can't be in two places, so there must be ", 2, "."],
          blanks: [{ options: ["jade display", "archive", "canteen till"], answer: 0 }, { options: ["the archive", "Vault 3", "the lab"], answer: 1 }, { options: ["Elena at the vault", "a master key", "a second card with her number"], answer: 2 }],
          finding: "f2" },
        { type: "hunch" }
      ],
      timeline: [["20:41", "Elena lends her card to Victor"], ["21:05", "Victor says he gave the card back"], ["21:13", "Elena's card opens the jade display on the tour"], ["21:14", "The same card number opens Vault 3"]]
    },
    {
      n: 3, date: "2026-12-01", day: "Tuesday", title: "The Duplicate",
      teaser: "Somebody printed a second card. Somebody collected it.",
      intro: "The card office prints every staff card in the building. If a second card carries Elena's number, it came from here. The police lab has also sent its report on the crown's case.",
      start: ["chit", "polish"],
      steps: [
        { type: "records", title: "Read the card printer log", ask: "Card 4471 opened Vault 3 at 9:14, while Elena's own card was on the tour. Tap the line that explains the second card.",
          doc: { title: "Card office: printer log", source: "Sagar Heritage Museum", cols: ["Time", "Card", "Approved by", "Collected"],
            rows: [["17:10", "4471 replaced, worn chip", "Front desk", "Elena Voss, 17:15. Old card shredded"], ["19:58", "2210 reissued", "Front desk", "Maya Chen, 20:02"], ["20:12", "4417 reprinted", "Front desk", "Victor Hale, 20:15"], ["20:30", "4471 copy", "Director override", "Ravi Shah, 20:35. Not returned"], ["20:47", "Visitor badge V-88", "Front desk", "Returned 21:50"], ["21:20", "3105 reprinted, bent", "Security", "Noah Reed, 21:41"]] },
          answer: 3, gives: "printlog", miss: "Not that line. Check the card number, and whether the card came back.", hint: "Look for a 4471 card that was never handed back.",
          why: "A copy of card 4471: Elena's number, printed with the director's override, collected by Ravi and never returned. Elena's own card was replaced at 5:10 PM and the old one shredded." },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "maya", lines: [{ id: "m2", text: "I sent the old building plans up to Victor's office at 8:55. He asked for them." }],
              asks: [{ about: "chit", line: { id: "m3", text: "Old maps of the cellars. He said a donor wanted to see them." } }] },
            { who: "victor", lines: [{ id: "v3", text: "Yes, I approved a spare card at 8:30. Ravi said the lab needed one." }], asks: [] },
            { who: "ravi", lines: [{ id: "r2", text: "I was in the conservation lab from 9 until the alarm. I never went near the vault." }],
              asks: [{ about: "printlog", line: { id: "r3", text: "The lab needed a spare card. Victor approved it. That's all." } },
                { about: "polish", line: { id: "r5", text: "Half the museum walks through my lab. Anyone could pick up a tin of polish." } }] }
          ],
          lie: { who: "ravi", line: "r2", proof: ["printlog", "polish"] },
          confession: "I only opened the vault. That's all I did. I swear that's all.",
          why: "Ravi collected the copy of card 4471 and never gave it back, and wet polish from his own lab was on the crown's case at 9:31 PM. The copy and the polish together put Ravi at the vault, not in his lab." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Ravi collected the copy of card ", 0, ". Polish from ", 1, " was still wet on the crown's case at 9:31. So Ravi had the copy when it opened ", 2, " at 9:14."],
          blanks: [{ options: ["4417", "4471", "3105"], answer: 1 }, { options: ["the archive", "the canteen", "his lab"], answer: 2 }, { options: ["Vault 3", "the jade display", "the card office"], answer: 0 }],
          finding: "f3" },
        { type: "hunch" }
      ],
      timeline: [["20:30", "Victor's override prints a copy of card 4471"], ["20:35", "Ravi collects the copy"], ["20:55", "The old cellar plans reach Victor's office"]]
    },
    {
      n: 4, date: "2026-12-02", day: "Wednesday", title: "The Secret Exit",
      teaser: "Nobody saw the crown leave the vault. So how did it get out?",
      intro: "Ravi went in through the vault door at 9:14. Nobody saw him come back out: from 9:15 the donors filled the stairs outside, and none of them saw him or the crown. Look again at the vault footage from 9:18, the moment the live picture came back.",
      start: [],
      steps: [
        { type: "search", title: "Search the 9:18 footage", ask: "Find the 2 things in the footage that point to another way out.", img: "cctv", ratio: "1400/1395",
          spots: [
            { x: 61, y: 84, r: 9, label: "Scattered papers", text: "Papers blown toward the back wall, as if a door there let in a draft.", gives: "draft" },
            { x: 87, y: 29, r: 9, label: "The back wall", text: "Behind the cabinets, a straight crack in the plaster: the outline of an old door. Its lock still logs cards.", gives: "passage" },
            { x: 60, y: 39, r: 7, label: "The empty case", text: "Empty. On camera, at least." },
            { x: 20, y: 45, r: 10, label: "The vault door", text: "Wide open. The guards came in through here at 9:31." },
            { x: 63, y: 8, r: 7, label: "The lamp", text: "A strip light. It flickers but works." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "maya", lines: [{ id: "m4", text: "I stayed in the archive until 9:40, cataloguing letters." }],
              asks: [{ about: "passage", line: { id: "m5", text: "The plans I sent Victor showed that passage. I never thought anyone would use it." } }] },
            { who: "elena", lines: [{ id: "e2", text: "Ravi was with me in the main gallery from 9:15 to 9:18, helping with the donors." }], asks: [] },
            { who: "victor", lines: [{ id: "v6", text: "Ravi showed the donors a lamp he'd restored, just before nine. After that I lost track of him." }], asks: [] }
          ],
          lie: { who: "elena", line: "e2", proof: ["passage", "f3"] },
          confession: "He's my cousin. I panicked. I didn't know what he'd done.",
          why: "At 9:16 PM a card numbered 4471 opened the passage door. Elena's own card was with her in the gallery, and the only other card with her number was the copy Ravi held. So at 9:16 Ravi was at the passage, not beside Elena." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 9:16 the passage door opened with ", 0, ". So Ravi was ", 1, ", and Elena's alibi for him was ", 2, "."],
          blanks: [{ options: ["Elena's own card", "the copy Ravi held", "a master key"], answer: 1 }, { options: ["in the passage", "in the gallery", "in his lab"], answer: 0 }, { options: ["true", "an honest mix-up", "a lie to cover him"], answer: 2 }],
          finding: "f4" },
        { type: "hunch" }
      ],
      timeline: [["21:16", "Ravi opens the old passage behind Vault 3"]]
    },
    {
      n: 5, date: "2026-12-03", day: "Thursday", title: "Crate 7",
      teaser: "A crate of silver lamps left at 9:45. Something else rode with them.",
      intro: "The passage ends at the loading bay. One van left before the police arrived. Rebuild the hour that matters, then find the crown's ride out.",
      start: ["baycam", "shiplist"],
      steps: [
        { type: "timeline", title: "Rebuild the hour", ask: "Tap the events in the order they happened. Your notebook has the times.",
          events: [
            { id: "t1", text: "Noah leaves the control room" },
            { id: "t2", text: "The vault camera starts replaying old footage" },
            { id: "t3", text: "A copy of card 4471 opens Vault 3" },
            { id: "t4", text: "The old passage door opens" },
            { id: "t5", text: "A velvet bundle goes into a crate in bay slot 3" },
            { id: "t6", text: "The van to Pune leaves" }
          ],
          order: ["t1", "t2", "t3", "t4", "t5", "t6"] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "noah", lines: [{ id: "n4", text: "The van left at quarter to ten. I logged it at the gate." }], asks: [] },
            { who: "victor", lines: [{ id: "v4", text: "Shipping isn't my department." }],
              asks: [{ about: "shiplist", line: { id: "v5", text: "I signed the list. I sign fifty of them a week." } }] },
            { who: "ravi", lines: [{ id: "r4", text: "Crate 7 held the silver lamps I cleaned. Nothing else went in." }],
              asks: [{ about: "baycam", line: { id: "r6", text: "Plenty of people wear aprons in this building." } }] }
          ],
          lie: { who: "ravi", line: "r4", proof: ["baycam", "shiplist"] },
          confession: "Victor said nobody would ever check a crate of lamps.",
          why: "At 9:22 PM the bay camera shows a crown-sized velvet bundle laid on top of the lamps in the crate in slot 3, and the shipping list says slot 3 held crate 7. Something besides lamps went into crate 7." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 9:22 the crown went into crate ", 0, ", on top of the lamps. The crate left at ", 1, " for ", 2, "."],
          blanks: [{ options: ["3", "7", "12"], answer: 1 }, { options: ["9:22", "9:30", "9:45"], answer: 2 }, { options: ["his lab", "Pune", "Victor's office"], answer: 1 }],
          finding: "f5" },
        { type: "hunch" }
      ],
      timeline: [["21:22", "The crown goes into crate 7"], ["21:45", "Crate 7 leaves on the van to Pune"]]
    },
    {
      n: 6, date: "2026-12-04", day: "Friday", title: "The Final Report",
      teaser: "Close the case.",
      intro: "Everything you proved this week is in your notebook, with two records the police found overnight. Write the report. You'll only learn how many answers are right, never which ones.",
      start: ["recorder", "notice"],
      steps: [
        { type: "report", title: "The final report", ask: "Answer all five, then file the report. Each answer needs at least two things from your notebook.",
          parts: [
            { q: "Who planned the theft?", options: ["Ravi Shah", "Elena Voss", "Victor Hale", "Noah Reed"], answer: 2, clue: "f3" },
            { q: "Whose lie hid a broken rule, not the theft?", options: ["Noah Reed", "Elena Voss", "Victor Hale", "Ravi Shah"], answer: 0, clue: "f1" },
            { q: "How was the vault camera blind from 9:12 to 9:18?", options: ["Noah switched it off at his desk", "The power failed", "The director's login looped it while the cricket emptied the control room", "Ravi covered the lens"], answer: 2, clue: "recorder" },
            { q: "How did Ravi know the old passage was there?", options: ["Elena showed him on the tour", "He found it while cleaning the vault", "Noah told him", "From the cellar plans Victor asked Maya for"], answer: 3, clue: "f4" },
            { q: "What was in crate 7 when it left?", options: ["Only silver lamps", "The crown, on top of the lamps", "The crown alone", "The cellar plans"], answer: 1, clue: "f5" }
          ],
          epilogue: "At 3:10 AM police stopped the Pune van at the Khalapur toll plaza. Crate 7 held the silver lamps and, on top, the Peacock Crown. Victor Hale and Ravi Shah were arrested before breakfast.",
          mastermind: "victor",
          summary: "His override printed the copy card. He asked for the old cellar plans, put the cricket on to empty the control room, looped the camera from his own login and signed crate 7 out of the building." }
      ],
      timeline: [["03:10", "Police stop the van at Khalapur. The crown is recovered."]]
    }
  ]
};
