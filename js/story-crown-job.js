/*
  LIARHUNT, Case Week story: "The Crown Job"
  -------------------------------------------
  One crime, six chapters. js/caseweek.js plays it.
  Launch week: Sat 28 Nov, then Mon 30 Nov to Fri 4 Dec 2026 (Sunday off, finale on Friday this once).

  What really happened (every clue and lie must agree with this):
  - Victor Hale (museum director) needs money. 8:30 PM he approves a copy of Elena Voss's card 4471 with his own
    override code; 8:35 Ravi Shah (conservator, Elena's cousin) collects copy 4471-B and never returns it.
  - 8:40 to 9:05 PM Elena lends Victor her real card (a donor photo at 8:41 shows it). 8:55 Maya Chen, on Victor's
    request, sends the old cellar plans up to his office; they show a sealed maintenance passage behind Vault 3.
  - 9:10 to 9:20 PM Noah Reed (security chief) slips out of the control room for chai and the cricket (till receipt
    9:14 PM). From 9:12 to 9:18 the vault camera replays old footage (Victor set the recorder to loop).
  - 9:14 copy 4471-B opens Vault 3. 9:16 the same copy opens the old passage door. Ravi carries the crown to the
    loading bay; 9:22 he lays it, wrapped in velvet, in crate 7 ("silver lamps for cleaning"). 9:30 the alarm rings.
  - 9:45 crate 7 leaves on the van to Pune. Elena lies to cover her cousin; Noah lies to hide his break.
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
    ravi: { name: "Ravi Shah", role: "Conservation specialist", img: "ravi", caught: "ravi-caught", note: "Cleans and repairs the metalwork. Quiet, careful, short of money." },
    maya: { name: "Maya Chen", role: "Archive assistant", img: "maya", caught: "maya-caught", note: "Looks after old letters, maps and building plans in the basement." }
  },

  evidence: {
    footage: { kind: "CCTV", title: "Vault 3 footage", source: "Camera recorder", time: "21:12", img: "cctv", text: "The clock on the vault footage jumps back at 9:12 PM and again at 9:18 PM. Those six minutes are an old recording." },
    cushion: { kind: "Scene", title: "The empty cushion", source: "Vault 3", time: "", text: "The case was opened, not smashed. The cushion still holds the crown's shape." },
    lock: { kind: "Scene", title: "The vault lock", source: "Vault 3", time: "", text: "No scratches on the lock. Someone opened it with a working card." },
    receipt: { kind: "Record", title: "Canteen till receipt", source: "Staff canteen", time: "21:14", img: "receipt", text: "One masala chai, paid with Noah Reed's staff card at 9:14 PM." },
    archive: { kind: "Log", title: "Archive door log", source: "Basement door", time: "20:31", text: "Maya Chen's card opened the archive at 8:31 PM. Nobody left until 9:40 PM." },
    doorlog: { kind: "Log", title: "Vault 3 door log", source: "Vault door", time: "21:14", text: "Card 4471, Elena Voss's number, opened Vault 3 at 9:14 PM." },
    guide: { kind: "Witness", title: "The tour guide", source: "Donor tour", time: "", text: "Elena stood beside me at the front of the tour from 8:30 to 9:30. She never left." },
    photo: { kind: "Photo", title: "Donor's phone photo", source: "Donor's phone", time: "20:41", img: "gallery-photo", text: "8:41 PM: Elena hands her lanyard card to Victor Hale." },
    lanyard: { kind: "Photo", title: "Empty card holder", source: "Donor's phone", time: "20:41", text: "In the same photo, the holder on Elena's lanyard is empty." },
    printlog: { kind: "Record", title: "Card printer log", source: "Card office", time: "20:30", text: "Copy 4471-B printed at 8:30 PM with the director's override. Collected by Ravi Shah at 8:35 PM. Never handed back." },
    chit: { kind: "Record", title: "Porter's chit", source: "Front desk", time: "20:55", text: "Rolled plans carried from the archive to the director's office at 8:55 PM." },
    draft: { kind: "CCTV", title: "Scattered papers", source: "Vault 3 footage", time: "21:18", text: "Papers lie blown toward the back wall, as if a door there let in a draft." },
    passage: { kind: "Log", title: "Passage door log", source: "Door behind Vault 3", time: "21:16", text: "The old door behind Vault 3 opened at 9:16 PM with card 4471-B." },
    baycam: { kind: "CCTV", title: "Loading bay camera", source: "Loading bay", time: "21:22", text: "9:22 PM: a figure in a work apron lays a velvet bundle in crate 7 and closes the lid." },
    shiplist: { kind: "Record", title: "Shipping list", source: "Loading bay", time: "21:45", text: "Crate 7, marked 'silver lamps for cleaning', left on the 9:45 PM van to Pune." }
  },

  findings: {
    f1: "Noah left the control room from 9:10 to 9:20 PM for chai and the cricket. In that gap the vault camera played old footage, 9:12 to 9:18 PM.",
    f2: "Victor held Elena's real card from 8:40 to 9:05 PM. So the card that opened Vault 3 at 9:14 PM, while Elena was on the tour, was a copy.",
    f3: "Victor approved a copy of Elena's card at 8:30 PM and Ravi collected it. Ravi opened Vault 3 with that copy at 9:14 PM.",
    f4: "At 9:16 PM Ravi used the copy to open the old passage behind Vault 3. Elena lied to cover for her cousin.",
    f5: "At 9:22 PM Ravi hid the crown in crate 7, which left on the 9:45 PM van to Pune."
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
          why: "Noah said he never left his chair. But his staff card paid for chai in the canteen at 9:14 PM, right inside the six minutes the camera went blind." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Noah left the ", 0, " to buy ", 1, ". While he was gone, the vault camera showed ", 2, "."],
          blanks: [{ options: ["control room", "archive", "vault"], answer: 0 }, { options: ["a cricket ticket", "masala chai", "a sandwich"], answer: 1 }, { options: ["a live picture", "an old recording", "a black screen"], answer: 1 }],
          finding: "f1" },
        { type: "hunch" }
      ],
      timeline: [["21:10", "Noah leaves the control room for the canteen"], ["21:12", "The vault camera starts replaying old footage"], ["21:18", "The live picture comes back"]]
    },
    {
      n: 2, date: "2026-11-30", day: "Monday", title: "The Borrowed Card",
      teaser: "The vault door logged a card at 9:14. Its owner was on stage.",
      intro: "The vault door keeps its own log. It says Elena's card opened Vault 3 at 9:14 PM, right inside the blind spot. Elena says she was leading the donor tour.",
      start: ["doorlog", "guide"],
      steps: [
        { type: "search", title: "Study the donor's photo", ask: "A donor sent this photo from the gala. Find the 2 details that matter.", img: "gallery-photo", ratio: "1/1",
          spots: [
            { x: 51, y: 63, r: 7, label: "The red card", text: "Elena hands her lanyard card to Victor Hale. The phone stamped this photo 8:41 PM.", gives: "photo" },
            { x: 50, y: 80, r: 6, label: "Elena's lanyard", text: "The card holder on her lanyard hangs empty.", gives: "lanyard" },
            { x: 66, y: 32, r: 7, label: "Victor's face", text: "Victor Hale, the director. He told the donors the vault was 'the safest room in India'." },
            { x: 44, y: 24, r: 6, label: "The flash", text: "Flash glare on the glass case. Nothing behind it." },
            { x: 88, y: 37, r: 7, label: "The guests", text: "Donors with wine glasses, looking at the jewels." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. One answer clashes with something you already proved.",
          people: [
            { who: "elena", lines: [{ id: "e0", text: "I led the donor tour in the main gallery from 8:30 until the alarm." }],
              asks: [{ about: "doorlog", line: { id: "e1", text: "That's my number, but I never left the tour. Ask anyone." } }] },
            { who: "victor", lines: [{ id: "v0", text: "I was in my office, then with the donors." }],
              asks: [{ about: "doorlog", line: { id: "v1", text: "At 9:15 I checked the vault camera from my office. The picture was live, and Vault 3 was shut." } },
                { about: "photo", line: { id: "v2", text: "Elena lent me her card to open a display for a donor. I gave it back at five past nine." } }] },
            { who: "noah", lines: [{ id: "n2", text: "I was back at my desk in the control room by 9:25." }], asks: [] }
          ],
          lie: { who: "victor", line: "v1", proof: ["f1"] },
          confession: "Live? I must have misread the screen. It was a long night.",
          why: "Victor says the camera showed a live picture at 9:15. But from 9:12 to 9:18 it was replaying old footage. Whatever he watched wasn't live, so he's covering for the blind spot." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Victor held Elena's ", 0, " from 8:40 to ", 1, ". So the card that opened Vault 3 at 9:14 was ", 2, "."],
          blanks: [{ options: ["real card", "master key", "phone"], answer: 0 }, { options: ["9:05", "9:20", "9:30"], answer: 0 }, { options: ["her own card", "a copy", "a key"], answer: 1 }],
          finding: "f2" },
        { type: "hunch" }
      ],
      timeline: [["20:40", "Elena lends her card to Victor"], ["21:05", "Victor gives the card back"], ["21:14", "A copy of Elena's card opens Vault 3"]]
    },
    {
      n: 3, date: "2026-12-01", day: "Tuesday", title: "The Duplicate",
      teaser: "Somebody printed a second card. Somebody collected it.",
      intro: "The card office keeps a record of every card it prints. Tonight it printed exactly one copy of card 4471. Somebody collected it.",
      start: ["chit"],
      steps: [
        { type: "records", title: "Read the card printer log", ask: "Tap the line that shows the copy of Elena's card.",
          doc: { title: "Card office: printer log", source: "Sagar Heritage Museum", cols: ["Time", "Card", "Approved by", "Collected"],
            rows: [["19:58", "2210 reissued", "Front desk", "Maya Chen, 20:02"], ["20:30", "4471-B copy", "Director override", "Ravi Shah, 20:35. Not returned"], ["20:47", "Visitor badge V-88", "Front desk", "Returned 21:50"], ["21:20", "3105 reprinted", "Security", "Noah Reed, 21:41"]] },
          answer: 1, gives: "printlog", why: "Copy 4471-B: Elena's number, approved with the director's override, collected by Ravi and never returned." },
        { type: "interview", title: "Question the staff", ask: "Ask about the printer log and the porter's chit. Two pieces of evidence break one statement.",
          people: [
            { who: "ravi", lines: [{ id: "r2", text: "I was in the conservation lab from 9 until the alarm. I never went near the vault." }],
              asks: [{ about: "printlog", line: { id: "r3", text: "The lab needed a spare card. Victor approved it. That's all." } }] },
            { who: "victor", lines: [{ id: "v3", text: "Yes, I approved a spare card at 8:30. Ravi said the lab needed one." }], asks: [] },
            { who: "maya", lines: [{ id: "m2", text: "I sent the old building plans up to Victor's office at 8:55. He asked for them." }],
              asks: [{ about: "chit", line: { id: "m3", text: "Old maps of the cellars. He said a donor wanted to see them." } }] }
          ],
          lie: { who: "ravi", line: "r2", proof: ["printlog", "f2"] },
          confession: "I only opened the vault. That's all I did. I swear that's all.",
          why: "Ravi collected copy 4471-B and never gave it back, and that copy opened Vault 3 at 9:14 PM. So Ravi was at the vault, not in his lab." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Ravi collected copy ", 0, " at 8:35 and never gave it back. It opened ", 1, " at 9:14, so Ravi was ", 2, "."],
          blanks: [{ options: ["4471-B", "2210", "V-88"], answer: 0 }, { options: ["the archive", "Vault 3", "the lab"], answer: 1 }, { options: ["at the vault", "in his lab", "in the gallery"], answer: 0 }],
          finding: "f3" },
        { type: "hunch" }
      ],
      timeline: [["20:30", "Victor approves a copy of card 4471"], ["20:35", "Ravi collects the copy"], ["20:55", "The old cellar plans reach Victor's office"]]
    },
    {
      n: 4, date: "2026-12-02", day: "Wednesday", title: "The Secret Exit",
      teaser: "The crown never passed a camera. So how did it leave?",
      intro: "Every exit has a camera, and none of them saw the crown. Look again at the vault footage from 9:18, the moment the live picture came back.",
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
        { type: "interview", title: "Question the staff", ask: "Someone gives Ravi an alibi. Two pieces of evidence break it.",
          people: [
            { who: "elena", lines: [{ id: "e2", text: "Ravi was with me in the main gallery from 9:15 to 9:18, helping with the donors." }], asks: [] },
            { who: "noah", lines: [{ id: "n3", text: "I never opened that passage door. I thought it was bricked up years ago." }], asks: [] },
            { who: "maya", lines: [{ id: "m4", text: "I stayed in the archive until 9:40, cataloguing letters." }],
              asks: [{ about: "passage", line: { id: "m5", text: "The plans I sent Victor showed that passage. I never thought anyone would use it." } }] }
          ],
          lie: { who: "elena", line: "e2", proof: ["passage", "f3"] },
          confession: "He's my cousin. I panicked. I didn't know what he'd done.",
          why: "Ravi held copy 4471-B, and that copy opened the passage door at 9:16 PM. So at 9:16 Ravi was in the passage, not in the gallery with Elena." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 9:16 the passage door opened with card ", 0, ". Ravi was in the ", 1, ", so Elena was ", 2, "."],
          blanks: [{ options: ["4471", "4471-B", "3105"], answer: 1 }, { options: ["gallery", "passage", "canteen"], answer: 1 }, { options: ["covering for him", "telling the truth", "on a break"], answer: 0 }],
          finding: "f4" },
        { type: "hunch" }
      ],
      timeline: [["21:16", "Ravi opens the old passage behind Vault 3"]]
    },
    {
      n: 5, date: "2026-12-03", day: "Thursday", title: "Crate 7",
      teaser: "A crate of silver lamps left at 9:45. It was heavier than lamps.",
      intro: "The passage ends at the loading bay. One van left before the police arrived. Rebuild the hour that matters, then find the crown's ride out.",
      start: ["baycam", "shiplist"],
      steps: [
        { type: "timeline", title: "Rebuild the hour", ask: "Tap the events in the order they happened. Your notebook has the times.",
          events: [
            { id: "t1", text: "Noah leaves the control room" },
            { id: "t2", text: "The vault camera starts replaying old footage" },
            { id: "t3", text: "Copy 4471-B opens Vault 3" },
            { id: "t4", text: "The old passage door opens" },
            { id: "t5", text: "A velvet bundle goes into crate 7" },
            { id: "t6", text: "The van to Pune leaves" }
          ],
          order: ["t1", "t2", "t3", "t4", "t5", "t6"] },
        { type: "interview", title: "Question the staff", ask: "Someone describes crate 7. The loading bay camera says otherwise.",
          people: [
            { who: "ravi", lines: [{ id: "r4", text: "Crate 7 held the silver lamps I cleaned. Nothing else." }], asks: [] },
            { who: "victor", lines: [{ id: "v4", text: "Shipping isn't my department." }],
              asks: [{ about: "shiplist", line: { id: "v5", text: "I signed the list. I sign fifty of them a week." } }] },
            { who: "noah", lines: [{ id: "n4", text: "The van left at quarter to ten. I logged it at the gate." }], asks: [] }
          ],
          lie: { who: "ravi", line: "r4", proof: ["baycam"] },
          confession: "Victor said nobody would ever check a crate of lamps.",
          why: "Ravi says crate 7 held only lamps. But at 9:22 PM the loading bay camera shows a figure in a work apron laying a velvet bundle in crate 7." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 9:22 the crown went into crate ", 0, ", which left at ", 1, " for ", 2, "."],
          blanks: [{ options: ["4", "7", "12"], answer: 1 }, { options: ["9:22", "9:45", "10:30"], answer: 1 }, { options: ["Pune", "Delhi", "the airport"], answer: 0 }],
          finding: "f5" },
        { type: "hunch" }
      ],
      timeline: [["21:22", "The crown goes into crate 7"], ["21:45", "Crate 7 leaves on the van to Pune"]]
    },
    {
      n: 6, date: "2026-12-04", day: "Friday", title: "The Final Report",
      teaser: "Close the case.",
      intro: "Everything you proved this week is in your notebook. Write the report. It's checked three answers at a time, so guessing won't help.",
      start: [],
      steps: [
        { type: "report", title: "The final report", ask: "Answer all five. When at least three are right, those lock in.",
          parts: [
            { q: "Who planned the theft?", options: ["Victor Hale", "Noah Reed", "Elena Voss", "Maya Chen"], answer: 0 },
            { q: "Who carried the crown out of Vault 3?", options: ["Noah Reed", "Ravi Shah", "Elena Voss", "Victor Hale"], answer: 1 },
            { q: "How did the vault camera go blind?", options: ["The power failed", "It replayed old footage while Noah was away", "Someone covered the lens", "It was switched off at the desk"], answer: 1 },
            { q: "Which way did the crown leave Vault 3?", options: ["Through the main gallery", "Past the control room", "The old maintenance passage", "Through the archive"], answer: 2 },
            { q: "Where is the crown now?", options: ["In Victor's office safe", "Hidden in the archive", "In Ravi's lab locker", "In crate 7, on the way to Pune"], answer: 3 }
          ],
          epilogue: "At 3:10 AM police stopped the Pune van at the Khalapur toll plaza. Crate 7 held two silver lamps and the Peacock Crown. Victor Hale and Ravi Shah were arrested before breakfast.",
          mastermind: "victor" }
      ],
      timeline: [["03:10", "Police stop the van at Khalapur. The crown is recovered."]]
    }
  ]
};
