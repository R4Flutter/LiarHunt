/*
  LIARHUNT, Case Week story: "The Last Will"
  ------------------------------------------
  One crime, six chapters. js/caseweek.js plays it. tools/check-caseweek.mjs checks it.
  Runs Mon 21 to Sat 26 Dec 2026 (Sunday off).

  The full solution is in docs/design/case-week/last-will-bible.md, not here:
  this file ships to every player, so it carries no spoilers beyond the answers the game needs.
*/
window.LH_STORY = {
  id: "last-will",
  title: "The Last Will",
  file: "File 51",
  place: "Whitlock House, Savannah, Georgia",
  hook: "At 9 PM the family gathered to hear Adelaide Whitlock's will. It left everything to her nephew. Then her housekeeper stood up: \"That's not what she signed.\"",
  art: "assets/story/last-will/",
  titleLines: ["The Last", "Will"],
  cover: { wide: "cover-wide", tall: "cover-tall", focus: { wide: [66, 78], tall: [62, 76] }, alt: "Adelaide Whitlock's study at night: her will fanned out on the mahogany desk, its red wax seal broken, the fire burnt low." },
  lineupIntro: "Five people sat down to Christmas dinner at Whitlock House on Sunday. One of them changed a dead woman's will.",
  closed: { img: "seal", alt: "The red wax seal of Adelaide Whitlock's will, broken." },
  // Fixed moments on "The night" timeline, shown from the start and sorted in with what each chapter reveals.
  night: [["21:00", "Hollis reads the will at Adelaide's desk: everything to Grant"], ["21:05", "Bee stands up: \"That's not what she signed\""]],
  par: 360,
  next: { date: "2026-12-28", text: "A new case opens Monday 28 December." },

  people: {
    hollis: { name: "Hollis Pryor", role: "Adelaide's lawyer", img: "hollis", caught: "hollis-caught", note: "Her lawyer for thirty years. Brought the will to dinner and read it out." },
    grant: { name: "Grant Whitlock", role: "Adelaide's nephew", img: "grant", caught: "grant-caught", note: "Sells yachts in Charleston. The will as read leaves him everything." },
    tess: { name: "Tess Whitlock", role: "Adelaide's great-niece", img: "tess", caught: "tess-caught", note: "Captains the company tug that carries Adelaide's name." },
    bee: { name: "Bee Odom", role: "Housekeeper", img: "bee", caught: "bee-caught", note: "Kept Whitlock House for forty-one years. Witnessed the will in October." },
    celeste: { name: "Celeste Whitlock", role: "Grant's wife", img: "celeste", caught: "celeste-caught", note: "Married Grant three years ago. Ran a dress shop in Charleston until August." }
  },

  evidence: {
    account: { kind: "Witness", title: "Hollis's account", source: "Pryor & Lee, Bull Street", time: "18:45", text: "\"At 6:40 I brought Adelaide's sealed will from our safe. We had a drink in her study. At 6:45 I locked it in her desk drawer, as she asked. At 6:58 we went in to dinner and I shut the study door. At 9:00 I broke the seal and read it.\"" },
    readout: { kind: "Record", title: "The will as read", source: "Page 2 of 3", time: "21:00", text: "\"I leave Whitlock House, my shares in Whitlock Towing and the rest of my estate to my nephew, Grant Whitlock. I leave $50,000 to Bernice Odom.\" Page 3 carries Adelaide's signature. Page 1 names no one." },
    page2: { kind: "Scene", title: "Page 2", source: "Adelaide's desk", time: "", text: "Held to the lamp, page 2 has no watermark. Pages 1 and 3 carry the Pryor & Lee watermark. All three pages have two sets of staple holes." },
    envelope: { kind: "Scene", title: "The envelope", source: "Adelaide's desk", time: "", text: "The red wax seal was whole until Hollis broke it at nine. But the bottom edge was slit and glued shut again with a glue stick." },
    scrap: { kind: "Scene", title: "The burnt scrap", source: "Study fireplace", time: "", text: "A charred corner of watermarked paper: \"...Whitlock House to the Savannah Heritage Trust, to be kept open as...\"" },
    key: { kind: "Scene", title: "The drawer key", source: "Adelaide's desk", time: "", text: "The little brass key to the desk drawer, still sitting in its lock." },
    dinner: { kind: "Record", title: "Bee's dinner", source: "Whitlock House", time: "19:00", text: "Dinner ran from 7:00 to 8:50 PM in the dining room, across the hall from the study. Six places: Grant, Celeste, Hollis, Tess, Bee, and one at the foot for Miss Adelaide, with a candle." },
    debt: { kind: "Record", title: "The letter in Grant's coat", source: "Dining room", time: "", text: "From a Charleston bank, to Grant and Celeste Whitlock: \"Final notice. Foreclosure on 22 Tradd Street will proceed on 15 January.\"" },
    seats: { kind: "Scene", title: "The place cards", source: "Dining room", time: "", text: "Grant at the head. On his right, Hollis, then Celeste. On his left, Tess, then Bee. Miss Adelaide's place at the foot." },
    view: { kind: "Scene", title: "The doorway", source: "Dining room", time: "", text: "From the table you look straight across the hall at the study door. Nobody could go in that way without being seen." },
    alarm: { kind: "Record", title: "The house alarm", source: "Whitlock House", time: "", text: "The alarm logs every outside door when it opens, alarm on or off, and which code turns it on or off. Inside doors aren't wired." },
    alarmlog: { kind: "Log", title: "Alarm log", source: "Whitlock House", time: "20:06", text: "Sunday: code 3 (Tess) turned the alarm off at 3:20 PM and on at 3:52. During dinner: front door 8:03; study garden door opened 8:06, shut 8:12; kitchen door 8:08 and 8:11; front door 8:15." },
    photo: { kind: "Photo", title: "Grant's 8:10 photo", source: "Grant's phone, on a timer", time: "20:10", img: "photo", text: "8:10 PM, crackers just pulled. Grant, Hollis and Tess at the table in paper crowns." },
    chairs: { kind: "Photo", title: "The empty chairs", source: "Grant's 8:10 photo", time: "20:10", text: "Besides Miss Adelaide's place, two chairs are empty: Celeste's, at the end of Grant's right side, and Bee's, at the end of his left." },
    hallshut: { kind: "Photo", title: "The study door", source: "Grant's 8:10 photo", time: "20:10", text: "Through the doorway behind the table, the study's hall door stands shut." },
    plate: { kind: "Photo", title: "The sideboard", source: "Grant's 8:10 photo", time: "20:10", text: "The ham, half carved. A sheet of foil torn off the roll, and a gap in the stack of plates." },
    doorbell: { kind: "CCTV", title: "Front door camera", source: "Whitlock House porch", time: "20:05", text: "8:03 PM: Celeste Whitlock steps out, phone at her ear. 8:05: she lowers it, goes down the front steps and turns toward the side garden gate. 8:15 PM: she comes back up the steps, brushing rain off her wrap." },
    receipt: { kind: "Record", title: "Copy shop receipt", source: "Broughton Street, Savannah", time: "16:40", text: "Sunday, 4:40 PM: one page, laser printed on ivory laid paper. Paid by card: C. WHITLOCK." },
    filecopy: { kind: "Record", title: "Photos on Celeste's phone", source: "Savannah police", time: "", text: "Four photos of Adelaide's unsigned file copy of her will, taken on 5 December, the week of the funeral, when Grant and Celeste stayed at Whitlock House. Its page 2: the house to the Savannah Heritage Trust, the Whitlock Towing shares to Tess." }
  },

  findings: {
    f1: "Someone swapped page 2 of Adelaide's will for a new page with no watermark, stapled the pages again and burned the real page 2 in the study fire. The drawer key was left in its lock.",
    f2: "The new page left everything to Grant, whose bank is foreclosing on his house. Nobody went in by the study's hall door during dinner: it's in plain view of the table.",
    f3: "During dinner the study's garden door opened at 8:06 and shut at 8:12. Whoever swapped the page came in from outside. The front door had opened at 8:03.",
    f4: "At 8:10 only Celeste and Bee were away from the table. Bee went out the kitchen door at 8:08, after the study's garden door opened at 8:06. Whoever was in the study had left the house before her.",
    f5: "Celeste's call ended at 8:05. She went down the front steps toward the side garden gate and came back in at 8:15. The study's garden door was open from 8:06 to 8:12."
  },

  chapters: [
    {
      n: 1, date: "2026-12-21", day: "Monday", title: "The Study",
      teaser: "The seal was whole. The will inside wasn't.",
      skill: { name: "Check the paper", tip: "A forger copies the words. Look at what they're printed on, and how the pages are held together." },
      intro: "Monday, 9 AM, Jones Street, Savannah. Adelaide Whitlock ran the tugboats on the Savannah River for fifty years and died this month at 91. Last night her lawyer read her will at her desk, and her housekeeper swore it was wrong. Nobody has touched the study since. Search it.",
      start: ["account", "readout"],
      steps: [
        { type: "search", title: "Search the study", ask: "Tap things around the study. Find the 4 that matter.", img: "cover-wide", ratio: "16/9",
          spots: [
            { x: 59, y: 74, r: 5, label: "The will", text: "Held to the lamp, page 2 has no watermark. Pages 1 and 3 do. All three pages have two sets of staple holes.", gives: "page2" },
            { x: 69.5, y: 82, r: 4.5, label: "The envelope", text: "The red seal was whole until nine. But the bottom edge was slit, then glued shut again with a glue stick.", gives: "envelope" },
            { x: 26.5, y: 84, r: 4.5, label: "The hearth", text: "A charred corner of watermarked paper: \"...Whitlock House to the Savannah Heritage Trust, to be kept open as...\"", gives: "scrap" },
            { x: 50, y: 87, r: 3.5, label: "The desk drawer", text: "The little brass key to the drawer, still sitting in its lock.", gives: "key" },
            { x: 18, y: 22, r: 7, label: "The portrait", text: "Adelaide at sixty, at the wheel of a tug, squinting into the sun." },
            { x: 50, y: 28, r: 7, label: "The bookshelf", text: "Ledgers and sea charts. On one shelf, a clean, dust-free gap. Something big came off it, not long ago." },
            { x: 87, y: 44, r: 7, label: "The garden doors", text: "Tall glass doors onto the side garden. Shut. Rain on the glass, moss hanging in the oaks outside." },
            { x: 67, y: 45, r: 6, label: "The tree", text: "A Christmas tree trimmed with brass tugboat bells. Adelaide's, every year since 1966." },
            { x: 82.5, y: 70, r: 4, label: "The decanter", text: "Bourbon. Two good fingers gone from it since last night." }
          ] },
        { type: "interview", title: "Question the house", ask: "Ask about what you found. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "bee", lines: [{ id: "be0", text: "I kept this house for Miss Addie forty-one years. I witnessed her will in October." }],
              asks: [{ about: "scrap", line: { id: "be1", text: "That's it. The house to the Heritage Trust, for a museum. Miss Addie told me so herself." } }] },
            { who: "grant", lines: [{ id: "g0", text: "I'm as shocked as anybody. Last summer Aunt Addie told me I'd get her pocket watch and her good wishes." }],
              asks: [{ about: "page2", line: { id: "g1", text: "I never touched that will. I never even saw it till Hollis read it out." } }] },
            { who: "hollis", lines: [{ id: "h0", text: "I was Adelaide's lawyer for thirty years. I brought her will from our safe myself." }],
              asks: [{ about: "envelope", line: { id: "h1", text: "I locked that drawer at 6:45 and the key never left my pocket. Nobody could have opened that desk." } }] }
          ],
          lie: { who: "hollis", line: "h1", proof: ["key"] },
          confession: "Lord help me. I'd had a bourbon. I turned the key and left it sitting in the lock. I found it there myself at five to nine. Forty years a lawyer, and I was ashamed to say so.",
          why: "Hollis says the key never left his pocket. It's still sitting in the drawer's lock." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["The new page 2 has ", 0, ". All three pages were ", 1, ", and the real page 2 went ", 2, "."],
          blanks: [{ options: ["a forged signature", "no watermark", "a coffee stain"], answer: 1 }, { options: ["stapled twice", "signed twice", "typed twice"], answer: 0 }, { options: ["into Grant's coat", "back to the firm", "into the study fire"], answer: 2 }],
          finding: "f1" },
        { type: "hunch" }
      ],
      timeline: [["18:40", "Hollis brings the sealed will to Whitlock House"], ["18:45", "Hollis locks the will in Adelaide's desk"]]
    },
    {
      n: 2, date: "2026-12-22", day: "Tuesday", title: "The Table",
      teaser: "Six places were set. Who gains from the new page?",
      skill: { name: "Follow the money", tip: "Ask who gains if the lie is believed, and who needs that gain most." },
      intro: "Across the hall from the study, the dining room is just as the family left it on Sunday night: crowns, crackers and half a pecan pie. Whoever changed the will wanted the house and the tugs to go one way. Search the room.",
      start: ["dinner"],
      steps: [
        { type: "search", title: "Search the dining room", ask: "Find the 3 things in the room that matter.", img: "dining", ratio: "1/1",
          spots: [
            { x: 9, y: 45, r: 6, label: "The coat on the chair", text: "Grant's coat. In the pocket, a bank letter: \"Final notice. Foreclosure on 22 Tradd Street will proceed on 15 January.\"", gives: "debt" },
            { x: 44, y: 64, r: 4.5, label: "The place cards", text: "Grant at the head. On his right, Hollis, then Celeste. On his left, Tess, then Bee. Miss Adelaide's place at the foot.", gives: "seats" },
            { x: 83, y: 24, r: 8, label: "The doorway", text: "From the table you look straight across the hall at the study door. Nobody could go in that way without being seen.", gives: "view" },
            { x: 37, y: 57, r: 4.5, label: "The crackers", text: "Popped crackers, paper crowns, a tiny plastic compass and a very bad joke about pirates." },
            { x: 55, y: 62, r: 4.5, label: "The pie", text: "Pecan pie, half gone. Bee's recipe, never written down." },
            { x: 78, y: 75, r: 6, label: "The foot of the table", text: "Miss Adelaide's place, still set: a burnt-down candle, a sprig of holly, her silver napkin ring." },
            { x: 17, y: 16, r: 7, label: "The window", text: "Rain on old glass. Jones Street's live oaks dripping moss." }
          ] },
        { type: "interview", title: "Question the family", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "grant", lines: [{ id: "g2", text: "Money's no worry of mine. I sell yachts, Detective. I didn't need a dime of Aunt Addie's." }],
              asks: [{ about: "seats", line: { id: "g3", text: "Aunt Addie always sat at the foot. Bee set her place with a candle." } }] },
            { who: "tess", lines: [{ id: "t0", text: "Aunt Addie ran those tugs for fifty years. She'd never hand them to a man who sells yachts." }],
              asks: [{ about: "view", line: { id: "t1", text: "I sat facing that doorway all through dinner. Nobody went near the study door." } }] },
            { who: "celeste", lines: [{ id: "c0", text: "Grant's taking this very hard. He loved that old lady." }],
              asks: [{ about: "debt", line: { id: "c1", text: "We've had a hard year. My shop closed in August. Grant's been carrying us." } }] }
          ],
          lie: { who: "grant", line: "g2", proof: ["debt"] },
          confession: "All right. The boat business went under in the spring. The bank wants the house in January. But I didn't know what was in that will, I swear it. I sat there with my mouth open like everybody else.",
          why: "Grant says money's no worry of his. The letter in his coat says his bank will take his house on 15 January." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["The new page left everything to ", 0, ", whose bank is ", 1, ". Nobody used the study's hall door during dinner, because ", 2, "."],
          blanks: [{ options: ["Tess", "Bee", "Grant"], answer: 2 }, { options: ["foreclosing on his house", "buying his boats", "paying him a bonus"], answer: 0 }, { options: ["it was locked", "it's in plain view of the table", "the tree blocked it"], answer: 1 }],
          finding: "f2" },
        { type: "hunch" }
      ],
      timeline: [["19:00", "Dinner starts in the dining room, across the hall"], ["20:50", "Dinner ends. Everyone goes to the study for the reading"]]
    },
    {
      n: 3, date: "2026-12-23", day: "Wednesday", title: "The Alarm",
      teaser: "The house wrote down every door that opened.",
      skill: { name: "Read the whole day", tip: "A log isn't only about the crime. Read every hour. The odd entry may come long before it." },
      intro: "Whitlock House is old, but its alarm isn't. It writes down every outside door that opens, whether the alarm is on or off, and which code turns it on. The company has sent Sunday's log. Read it.",
      start: ["alarm"],
      steps: [
        { type: "records", title: "Read the alarm log", ask: "Dinner ran from 7:00 to 8:50. Tap the row where the study's own outside door opened.",
          doc: { title: "Whitlock House: alarm log, Sunday", source: "Coastal Alarm Co.", cols: ["Time", "Event", "Door or code"],
            rows: [["15:20", "Alarm off", "CODE 3 (TESS)"], ["15:52", "Alarm on", "CODE 3 (TESS)"], ["16:30", "Alarm off", "CODE 2 (BEE)"], ["18:30", "Opened", "FRONT DOOR"], ["18:33", "Opened", "FRONT DOOR"], ["18:40", "Opened", "FRONT DOOR"], ["20:03", "Opened", "FRONT DOOR"], ["20:06", "Opened", "STUDY GARDEN DOOR"], ["20:08", "Opened", "KITCHEN DOOR"], ["20:11", "Opened", "KITCHEN DOOR"], ["20:12", "Shut", "STUDY GARDEN DOOR"], ["20:15", "Opened", "FRONT DOOR"]] },
          answer: 7, gives: "alarmlog", miss: "Not that row. Find the study's own door.", hint: "Look between 8:00 and 8:15 for the word STUDY.",
          why: "At 8:06 PM, in the middle of dinner, the study's garden door opened. It shut again at 8:12." },
        { type: "interview", title: "Question the family", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "hollis", lines: [{ id: "h2", text: "Only the family and Bee have codes for that alarm. I've never had one." }],
              asks: [{ about: "alarmlog", line: { id: "h3", text: "That garden door only latches from inside. Someone must have slipped the latch before dinner." } }] },
            { who: "tess", lines: [{ id: "t2", text: "I hadn't set foot in this house since the funeral. I came in at half past six, like everyone." }],
              asks: [{ about: "alarmlog", line: { id: "t3", text: "Code 2 is Bee's. She comes in every afternoon to air the house." } }] },
            { who: "grant", lines: [{ id: "g4", text: "I never left that table. I carved the ham and told every story I know." }],
              asks: [{ about: "alarmlog", line: { id: "g5", text: "Eight-oh-three, that'll be Celeste going out to phone the sitter. She told the whole table." } }] }
          ],
          lie: { who: "tess", line: "t2", proof: ["alarmlog"] },
          confession: "Okay. I came at three and took Captain Josiah's logbook off the study shelf. He started the company in 1891. Aunt Addie promised it to me, and I didn't want Grant selling it. I never went near her desk.",
          why: "Tess says she hadn't been in the house since the funeral. Her code turned the alarm off at 3:20 PM on Sunday and back on at 3:52." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["During dinner the study's garden door opened at ", 0, " and shut at ", 1, ". Whoever went in came ", 2, "."],
          blanks: [{ options: ["8:03", "8:06", "8:15"], answer: 1 }, { options: ["8:12", "8:11", "8:50"], answer: 0 }, { options: ["through the hall", "from outside, by the garden", "by the kitchen door"], answer: 1 }],
          finding: "f3" },
        { type: "hunch" }
      ],
      timeline: [["15:20", "Tess's code turns the alarm off"], ["20:03", "The front door opens"], ["20:06", "The study's garden door opens"], ["20:12", "The study's garden door shuts"], ["20:15", "The front door opens again"]]
    },
    {
      n: 4, date: "2026-12-24", day: "Thursday", title: "Eight-Ten",
      teaser: "Grant's phone took a picture of the table. Count the chairs.",
      skill: { name: "Count the chairs", tip: "A photo shows who's missing as well as who's there. Count the places, then the people." },
      intro: "Christmas Eve. Grant takes a picture at every family dinner, his phone on a timer. On Sunday it went off at 8:10 PM, right after the crackers, while the study's garden door stood open across the hall. He's sent it over. Search it.",
      start: [],
      steps: [
        { type: "search", title: "Search the photo", ask: "Find the 4 things in the photo that matter.", img: "photo", ratio: "16/9",
          spots: [
            { x: 50, y: 42, r: 8, label: "The table", text: "8:10 PM, crackers just pulled. Grant, Hollis and Tess at the table in paper crowns.", gives: "photo" },
            { x: 19, y: 82, r: 7, label: "The empty chairs", text: "Besides Miss Adelaide's place, two chairs are empty: Celeste's, at the end of Grant's right side, and Bee's, at the end of his left.", gives: "chairs" },
            { x: 13, y: 37, r: 7, label: "The doorway", text: "Through the doorway behind the table, the study's hall door stands shut.", gives: "hallshut" },
            { x: 87.5, y: 46, r: 6, label: "The sideboard", text: "The ham, half carved. A sheet of foil torn off the roll, and a gap in the stack of plates.", gives: "plate" },
            { x: 55, y: 90, r: 6, label: "The foot of the table", text: "Miss Adelaide's place, right in front of the phone: a sprig of holly, her silver napkin ring." },
            { x: 78, y: 82, r: 6, label: "The near chair, right", text: "Another empty chair, a napkin dropped on its seat." },
            { x: 50, y: 15, r: 7, label: "The window", text: "Rain on the glass. Somewhere toward the river, a ship's horn." },
            { x: 40, y: 43, r: 4.5, label: "The raised glass", text: "Hollis raises his glass toward the empty place at the foot." }
          ] },
        { type: "interview", title: "Question the house", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "bee", lines: [{ id: "be2", text: "I sat at that table from the oyster stew to the pie. I never got up once." }],
              asks: [{ about: "hallshut", line: { id: "be3", text: "Mr. Pryor shut the study door at two minutes to seven. I saw him do it." } }] },
            { who: "celeste", lines: [{ id: "c2", text: "I stepped out at eight to call our sitter in Charleston. Our little boy had a fever." }],
              asks: [{ about: "photo", line: { id: "c3", text: "Grant takes a picture at every dinner. He loves that phone timer." } }] },
            { who: "tess", lines: [{ id: "t4", text: "I'm in that photo, paper crown and all. Ask Grant for the rest of them." }],
              asks: [{ about: "plate", line: { id: "t5", text: "Bee always makes up a plate for somebody. She's fed half the Eastside from that kitchen." } }] }
          ],
          lie: { who: "bee", line: "be2", proof: ["chairs"] },
          confession: "All right. My grandson Darnell's just home, and Mr. Grant won't have him near this house. I made up a plate, took it out the kitchen door to him at the lane gate and came straight back in. I never went near that study.",
          why: "Bee says she never got up from the table. In Grant's 8:10 photo, her chair is empty." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 8:10 the empty chairs, besides Miss Adelaide's, were ", 0, ". The study's hall door was ", 1, ". Bee went out at 8:08, but the study's garden door had opened at ", 2, "."],
          blanks: [{ options: ["Grant's and Tess's", "Hollis's and Bee's", "Celeste's and Bee's"], answer: 2 }, { options: ["shut", "wide open", "gone"], answer: 0 }, { options: ["8:15", "8:12", "8:06"], answer: 2 }],
          finding: "f4" },
        { type: "hunch" }
      ],
      timeline: [["20:08", "Bee takes a plate out the kitchen door"], ["20:10", "Grant's phone photographs the table"]]
    },
    {
      n: 5, date: "2026-12-25", day: "Friday", title: "The Front Step",
      teaser: "Someone says they never left the porch.",
      skill: { name: "Line up the minutes", tip: "Put every record on one clock. Then ask who could be where, minute by minute." },
      intro: "Christmas Day. Adelaide liked to see who was knocking, so a small camera watches the porch and the front steps. The alarm company has found its clips from Sunday night. Put the night back together.",
      start: ["doorbell"],
      steps: [
        { type: "timeline", title: "Rebuild the night", ask: "Tap the events in the order they happened. Your notebook has the times.",
          events: [
            { id: "e1", text: "The will is locked in Adelaide's desk" },
            { id: "e2", text: "Celeste steps out the front door, phone at her ear" },
            { id: "e3", text: "The study's garden door opens" },
            { id: "e4", text: "Bee takes a plate out the kitchen door" },
            { id: "e5", text: "Grant's phone photographs the table" },
            { id: "e6", text: "The study's garden door shuts" }
          ],
          order: ["e1", "e2", "e3", "e4", "e5", "e6"] },
        { type: "interview", title: "Question the family", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "grant", lines: [{ id: "g6", text: "Celeste phoned the sitter from the porch. You can't get a signal inside these old walls." }],
              asks: [{ about: "doorbell", line: { id: "g7", text: "That camera was Aunt Addie's idea. She liked to see who came knocking." } }] },
            { who: "hollis", lines: [{ id: "h4", text: "Whoever did this had seen the real will. The new page copies our layout word for word, apart from who gets what." }],
              asks: [{ about: "f4", line: { id: "h5", text: "Adelaide kept an unsigned copy in her desk. The family stayed here the week of the funeral." } }] },
            { who: "celeste", lines: [{ id: "c4", text: "I never left the porch. I was on the phone to our sitter from eight until I came back in." }],
              asks: [{ about: "f4", line: { id: "c5", text: "Bee and that grandson of hers. Grant warned Adelaide about him." } }] }
          ],
          lie: { who: "celeste", line: "c4", proof: ["doorbell"] },
          confession: "Fine. I walked down to the gate for a better signal. That's all. I never went near that study.",
          why: "Celeste says she never left the porch. The front door camera shows her call ending at 8:05, then her going down the steps toward the side garden gate, and coming back at 8:15." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Celeste's call ended at ", 0, ". She went down the steps toward ", 1, ", and came back in at ", 2, "."],
          blanks: [{ options: ["8:03", "8:05", "8:12"], answer: 1 }, { options: ["the side garden gate", "the street", "the lane"], answer: 0 }, { options: ["8:11", "8:50", "8:15"], answer: 2 }],
          finding: "f5" },
        { type: "hunch" }
      ],
      timeline: [["20:05", "Celeste ends her call and heads for the side garden gate"]]
    },
    {
      n: 6, date: "2026-12-26", day: "Saturday", title: "The Last Will",
      teaser: "Close the case.",
      skill: { name: "Make it airtight", tip: "Each answer needs two notes that agree. Strike out every option a fact rules out." },
      intro: "Everything you proved this week is in your notebook, with two things the police found over Christmas. Write the report. You'll only learn how many answers are right, never which ones.",
      start: ["receipt", "filecopy"],
      steps: [
        { type: "report", title: "The final report", ask: "Answer all five, then file the report. Each answer needs at least two things from your notebook.",
          parts: [
            { q: "Who changed Adelaide's will?", options: ["Grant Whitlock", "Celeste Whitlock", "Tess Whitlock", "Hollis Pryor"], answer: 1, clue: "f5" },
            { q: "What was done to the will?", options: ["Page 2 was swapped for a new page and the pages stapled again", "Adelaide's signature on page 3 was forged", "Hollis read out the wrong envelope", "The whole will was replaced with one she never signed"], answer: 0, clue: "f1" },
            { q: "How did the forger get into the study unseen?", options: ["Through the hall, while everyone looked away", "Hid in the study before dinner", "Out the front door, round by the side gate, in the garden door", "Through the kitchen, behind Bee"], answer: 2, clue: "f3" },
            { q: "Where did the new page 2 come from?", options: ["Hollis's firm typed it by mistake", "Bee kept a spare from October", "Adelaide wrote it before she died", "Printed on Broughton Street that afternoon, copied from Adelaide's file copy"], answer: 3, clue: "receipt" },
            { q: "Why did she do it?", options: ["She wanted to run Whitlock Towing", "Only Grant inheriting could stop the bank taking their house", "Adelaide owed her money", "Tess paid her to"], answer: 1, clue: "f2" }
          ],
          epilogueTag: "New Year's Day, River Street, Savannah", plannerLabel: "Changed the will",
          epilogue: "Celeste Whitlock was charged with forgery on Saturday. A judge took the burnt scrap, Adelaide's file copy and Bee's word for what she'd signed: Whitlock House goes to the Savannah Heritage Trust, the tugs to Tess. On New Year's Day the Miss Adelaide nosed a container ship up the river past River Street, Captain Josiah's logbook on the chart table, and Bee and Darnell waved from the cobbles.",
          mastermind: "celeste",
          summary: "She photographed Adelaide's file copy the week of the funeral and printed a new page 2 on Broughton Street on Sunday afternoon. At 8:03 she stepped out to call the sitter, went round by the side gate and in the study's garden door, used the key Hollis left in the drawer, swapped the page, burned the real one and was back by 8:15." }
      ],
      timeline: [["16:40", "Celeste prints one page on Broughton Street"]]
    }
  ]
};
