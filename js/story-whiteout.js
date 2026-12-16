/*
  LIARHUNT, Case Week story: "Whiteout"
  -------------------------------------
  One crime, six chapters. js/caseweek.js plays it. tools/check-caseweek.mjs checks it.
  Runs Mon 14 to Sat 19 Dec 2026 (Sunday off).

  The full solution is in docs/design/case-week/whiteout-bible.md, not here:
  this file ships to every player, so it carries no spoilers beyond the answers the game needs.
*/
window.LH_STORY = {
  id: "whiteout",
  title: "Whiteout",
  file: "File 50",
  place: "Bearclaw Lodge, Telluride, Colorado",
  hook: "At 6:40 AM Cass Rowan's bed was empty, and check-in for her final closed at 8:30. They found her at 8:50, locked in the snowcat shed.",
  art: "assets/story/whiteout/",
  titleLines: ["Whiteout"],
  cover: { wide: "cover-wide", tall: "cover-tall", focus: { wide: [70, 84], tall: [57, 90] }, alt: "Dawn after the blizzard: a steel snowcat shed on the slope, its door half open, a cut padlock and a red beanie on the step." },
  lineupIntro: "Five people slept under Bearclaw Lodge's roof on Sunday night. Every one of them has a story.",
  closed: { img: "beanie", alt: "Cass Rowan's red beanie, lying on the cut padlock." },
  // Fixed moments on "The night" timeline, shown from the start and sorted in with what each chapter reveals.
  night: [["08:30", "Check-in for the Silver Cup final closes. Cass isn't there"], ["08:50", "Eli finds Cass locked in the snowcat shed"]],
  par: 360,
  next: { date: "2026-12-21", text: "A new case opens Monday 21 December." },

  people: {
    eli: { name: "Eli Navarro", role: "Ski patrol", img: "eli", caught: "eli-caught", note: "Drives the snowcat and keeps the keys to its shed. Says very little." },
    dale: { name: "Dale Hartley", role: "Cass's coach", img: "dale", caught: "dale-caught", note: "Has coached Cass for ten years. Old school. Times everything." },
    brooke: { name: "Brooke Tanner", role: "Rival rider", img: "brooke", caught: "brooke-caught", note: "The only rider close to Cass this season. Laughs a lot. Hasn't trained in front of anyone all week." },
    nora: { name: "Nora Lindqvist", role: "Lodge owner", img: "nora", caught: "nora-caught", note: "Has run Bearclaw Lodge for thirty years, with her old husky, Juniper." },
    marcus: { name: "Marcus Vail", role: "Brooke's agent", img: "marcus", caught: "marcus-caught", note: "Flew in from Los Angeles on Saturday. Always on his phone." }
  },

  evidence: {
    rules: { kind: "Record", title: "The race rule", source: "Silver Cup race office", time: "18:00", text: "Read out at Sunday's race meeting: \"Riders check in at the start hut by 8:30 AM. Miss it and you're out of the final. No exceptions.\"" },
    shedlog: { kind: "Record", title: "Patrol board", source: "Boot room", time: "21:00", text: "Chalked on the patrol board: \"Snowcat in. Heater off. Shed locked. 9:00 PM. E.N.\"" },
    note: { kind: "Record", title: "The note", source: "Cass's coat pocket", time: "", text: "Typed on lodge notepaper: \"Someone's been at your race board. Meet me at the snowcat shed, 11:30. Come alone. E\"" },
    padlock: { kind: "Scene", title: "The new padlock", source: "Shed step", time: "", text: "A brand-new padlock, cut open by patrol. It isn't the shed's: the shed's own brass lock hangs open by the door." },
    heater: { kind: "Scene", title: "The heater", source: "Snowcat shed", time: "", text: "Still running. Its timer was set to switch it on at 11:00 PM." },
    prints: { kind: "Scene", title: "Frozen prints", source: "Under the shed roof", time: "", text: "Two sets from Sunday night, frozen on the sheltered step: snowboard-boot tread, and smooth, narrow soles like city shoes." },
    photostrip: { kind: "Photo", title: "The photo strip", source: "Snowcat sun visor", time: "", img: "photostrip", text: "Four photo-booth frames: Cass and Eli, laughing, pulling faces, then kissing." },
    statement: { kind: "Witness", title: "Cass's statement", source: "Telluride clinic", time: "", text: "\"The note came under my door at about 10:30. I went up a little after 11:20. The shed was open and warm, and nobody was there. At 11:31 the door slammed and a lock clicked. No signal in there. I shouted all night.\"" },
    board: { kind: "Scene", title: "Cass's race board", source: "Cass's room", time: "", text: "Edges sharp, fresh wax, bindings tight. Nobody has touched it." },
    letter: { kind: "Record", title: "The torn letter", source: "Cass's wastebasket", time: "", text: "Torn in half: \"From the end of the Silver Cup, Dale Hartley will no longer be my coach.\" Signed by Cass, 13 December. Under it, in another hand: \"Received. D.H.\"" },
    view: { kind: "Scene", title: "The window", source: "Cass's room", time: "", text: "The snowcat shed sits on the slope above the lodge, about five minutes' walk in deep snow." },
    bootroom: { kind: "Photo", title: "The boot room", source: "Bearclaw Lodge", time: "", img: "boot-room", text: "Boots in cubbies, Cass's cubby empty. A card reader beside the outside door logs every card, in and out, so patrol knows who's on the mountain." },
    doorlog: { kind: "Log", title: "Boot room door log", source: "Bearclaw Lodge", time: "23:48", text: "Sunday night: Cass's card went out at 11:24 PM. The next card at the door was Brooke Tanner's, going out at 11:48 PM. She came back in at 12:20 AM." },
    kitchencam: { kind: "CCTV", title: "Kitchen camera: the door", source: "Camera over the bins", time: "23:27", img: "cctv-kitchen", text: "11:27 PM: someone in a long dark coat, collar up, steps out of the kitchen door and heads up the slope, something small and metal in one hand." },
    shoes: { kind: "CCTV", title: "Kitchen camera: the shoes", source: "Camera over the bins", time: "23:27", text: "The figure wears flat, smooth city shoes, not boots." },
    bolt: { kind: "CCTV", title: "Kitchen camera: the bolt", source: "Camera over the bins", time: "23:27", text: "The kitchen door's heavy bolt is drawn back. Nobody had to unlock anything to walk out." },
    dog: { kind: "CCTV", title: "Kitchen camera: the dog", source: "Camera over the bins", time: "23:27", text: "An old grey-muzzled husky noses at the bins, out in the snow. The lodge has one dog: Nora's Juniper." },
    wifi: { kind: "Log", title: "Lodge Wi-Fi log", source: "Bearclaw Lodge", time: "", text: "Sunday night. Marcus Vail's phone: dropped off by the kitchen hotspot at 10:46 PM, back at 11:02; dropped off again at 11:27, back at 11:41. Cass Rowan's phone: dropped off by the boot room hotspot at 11:24, never came back." },
    receipt: { kind: "Record", title: "Hardware store receipt", source: "Colorado Avenue, Telluride", time: "16:12", text: "Sunday, 4:12 PM: one steel padlock, the same make as the one on the shed step. Paid by card: M. VAIL." },
    deal: { kind: "Record", title: "Brooke's sponsor deal", source: "Ridgeline Boards", time: "", text: "If Brooke Tanner wins the Silver Cup, Ridgeline pays her a $400,000 bonus. Her agent, Marcus Vail, takes 15% of it." }
  },

  findings: {
    f1: "Cass was locked in with a brand-new padlock, not the shed's own lock, and the heater was set to come on at 11:00 PM. Whoever did it wanted her to miss the race, not to freeze.",
    f2: "The note said someone had been at Cass's board, but the board was untouched. The note was a trap to get her up to the shed at 11:30.",
    f3: "Cass's card went out of the boot room at 11:24. The next card there was Brooke's at 11:48. Whoever locked Cass in at 11:31 didn't use the boot room door.",
    f4: "At 11:27, three minutes after Cass, someone in a long coat and smooth city shoes went out the unbolted kitchen door, the door with no card reader. Smooth soles left prints on the shed step.",
    f5: "Marcus's phone left by the kitchen door at 11:27 and came back at 11:41. The lock clicked at 11:31. He had also been out from 10:46 to 11:02, before the heater came on."
  },

  chapters: [
    {
      n: 1, date: "2026-12-14", day: "Monday", title: "The Shed",
      teaser: "Someone locked Cass in, then made sure she stayed warm.",
      skill: { name: "Spot the change", tip: "Learn how the place is left every night. Then look for what is different this morning." },
      intro: "Monday, 8:50 AM, above Telluride. After a night of heavy snow, ski patrol found Cass Rowan locked in the snowcat shed. She's cold but alive, on her way to the clinic. Check-in for her final closed twenty minutes ago. Search the shed.",
      start: ["rules", "shedlog", "note"],
      steps: [
        { type: "search", title: "Search the shed", ask: "Tap things around the shed. Find the 4 that matter.", img: "cover-wide", ratio: "16/9",
          spots: [
            { x: 55, y: 81, r: 4, label: "The padlock on the step", text: "A brand-new padlock, cut open by patrol. Not the shed's: its own brass lock hangs open by the door.", gives: "padlock" },
            { x: 43, y: 33, r: 4, label: "The steaming pipe", text: "The shed heater, still running. Its timer was set to switch it on at 11:00 PM.", gives: "heater" },
            { x: 62, y: 88, r: 4, label: "The step", text: "Frozen prints on the sheltered step: snowboard-boot tread, and smooth, narrow soles like city shoes.", gives: "prints" },
            { x: 76, y: 44, r: 6, label: "The snowcat cab", text: "Tucked in the sun visor: a photo-booth strip. Cass and Eli, laughing, then kissing.", gives: "photostrip" },
            { x: 70, y: 85, r: 4, label: "The red beanie", text: "Cass's beanie. She lost it banging on the door all night." },
            { x: 59.5, y: 52, r: 3.5, label: "The brass lock", text: "The shed's own lock, hanging open by the door. Whoever opened it had its key." },
            { x: 94, y: 21, r: 4, label: "The little window", text: "Small, high and frosted over. Nobody could climb out of it." },
            { x: 12, y: 65, r: 6, label: "The lodge below", text: "Bearclaw Lodge, five minutes down the slope. Too far to hear anyone shout in that wind." },
            { x: 43, y: 58, r: 5, label: "The shovel", text: "A patrol shovel. Eli dug the door clear with it." }
          ] },
        { type: "interview", title: "Question the lodge", ask: "Ask about what you found. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "nora", lines: [{ id: "n0", text: "I've run Bearclaw Lodge for thirty years. I never lost a guest until last night." }],
              asks: [{ about: "padlock", line: { id: "n1", text: "That's not ours. Our lock is the old brass one, and Eli hangs its key on the boot-room hook." } }] },
            { who: "dale", lines: [{ id: "d0", text: "Cass has never missed a check-in. Not once in ten years." }],
              asks: [{ about: "heater", line: { id: "d1", text: "Somebody wanted her out of the race. Not dead. Just gone until it was over." } }] },
            { who: "eli", lines: [{ id: "e0", text: "I drive the snowcat and work patrol. I found her at 8:50, when I saw that heater pipe steaming." }],
              asks: [{ about: "note", line: { id: "e1", text: "Signed E? Lots of names start with E. I barely know Cass." } }] }
          ],
          lie: { who: "eli", line: "e1", proof: ["photostrip"] },
          confession: "Okay. Cass and I have been together since last winter. Nobody knows: her sponsors want her single and focused. But I didn't write that note. I'd have just knocked on her door.",
          why: "Eli says he barely knows Cass. The photo strip in his own snowcat's visor shows the two of them kissing." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Cass was locked in with ", 0, ", and the heater was set to come on at ", 1, ". Whoever did it wanted her ", 2, "."],
          blanks: [{ options: ["the shed's own brass lock", "a brand-new padlock", "a bike chain"], answer: 1 }, { options: ["9:00 PM", "6:30 AM", "11:00 PM"], answer: 2 }, { options: ["to miss the race, not to freeze", "to freeze", "to find the snowcat"], answer: 0 }],
          finding: "f1" },
        { type: "hunch" }
      ],
      timeline: [["21:00", "Eli locks the shed with its brass lock and switches the heater off"], ["23:00", "The shed heater switches on by its timer"]]
    },
    {
      n: 2, date: "2026-12-15", day: "Tuesday", title: "The Note",
      teaser: "The note said her board had been touched. Had it?",
      skill: { name: "Test the claim", tip: "When a message asks someone to act, check whether what it says is true." },
      intro: "Cass is warm again at the clinic on the edge of town, and she's talking. She never slept in her bed on Sunday night. Her room is just as she left it when she went up the slope. Search it.",
      start: ["statement"],
      steps: [
        { type: "search", title: "Search Cass's room", ask: "Find the 3 things in the room that matter.", img: "room", ratio: "1/1",
          spots: [
            { x: 22, y: 55, r: 7, label: "The board in the rack", text: "Her race board. Edges sharp, fresh wax, bindings tight. Nobody has touched it.", gives: "board" },
            { x: 36, y: 76, r: 4.5, label: "The wastebasket", text: "A torn letter: \"From the end of the Silver Cup, Dale Hartley will no longer be my coach.\" Signed Cass. Under it: \"Received. D.H.\"", gives: "letter" },
            { x: 70, y: 31, r: 9, label: "The window", text: "The snowcat shed sits on the slope above, about five minutes' walk in deep snow.", gives: "view" },
            { x: 76, y: 76, r: 9, label: "The bed", text: "Made. Nobody slept in it." },
            { x: 44, y: 56, r: 5, label: "The desk", text: "A lamp, a pen and a pad of lodge notepaper. Every room has the same pad." },
            { x: 32, y: 51, r: 4, label: "The charger", text: "The cable hangs empty. Cass took her phone with her." },
            { x: 56, y: 58, r: 5, label: "The chair", text: "Race bib number 1, for the favourite. It never left the chair." },
            { x: 66, y: 62, r: 4, label: "The radiator", text: "Wool socks drying. Still damp from Sunday's runs." }
          ] },
        { type: "interview", title: "Question the team", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "dale", lines: [{ id: "d2", text: "Cass and I are a team. Ten years, and she's never once talked about a new coach." }],
              asks: [{ about: "board", line: { id: "d3", text: "Cass waxes her own board the night before a race. Always has." } }] },
            { who: "brooke", lines: [{ id: "b0", text: "Cass is the best rider on this mountain. I wanted to beat her on the course, not like this." }],
              asks: [{ about: "letter", line: { id: "b1", text: "She told me at breakfast she was making changes after the Cup. I didn't ask what." } }] },
            { who: "marcus", lines: [{ id: "m0", text: "I'm Brooke's agent. I flew in from LA on Saturday for the final." }],
              asks: [{ about: "view", line: { id: "m1", text: "Five minutes up a mountain at midnight, in that storm? Not in these shoes." } }] }
          ],
          lie: { who: "dale", line: "d2", proof: ["letter"] },
          confession: "All right. She gave me that letter after dinner, right here, at half past nine. I tore it up and walked out. I was angry. Not angry enough to lock her in a shed.",
          why: "Dale says Cass never talked about a new coach. Her torn letter, signed on Sunday, ends his job after the Silver Cup." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["The note said Cass's board had been ", 0, ". The board was ", 1, ", so the note was ", 2, "."],
          blanks: [{ options: ["tampered with", "waxed", "stolen"], answer: 0 }, { options: ["snapped in two", "missing", "untouched"], answer: 2 }, { options: ["from Eli", "a trap to get her outside", "a joke"], answer: 1 }],
          finding: "f2" },
        { type: "hunch" }
      ],
      timeline: [["21:30", "Cass hands Dale a letter ending his job"], ["22:30", "A note signed E comes under Cass's door"], ["23:31", "The shed door slams and a lock clicks"]]
    },
    {
      n: 3, date: "2026-12-16", day: "Wednesday", title: "Who Went Out",
      teaser: "The door to the slopes keeps a list of every card.",
      skill: { name: "Mind the gap", tip: "A log shows who came through. Ask who should be on it and isn't." },
      intro: "Patrol needs to know who's out on the mountain, so the lodge's boot room door takes a key card both ways, in and out. It's the door to the slopes. Its log for Sunday night has come through.",
      start: ["bootroom"],
      steps: [
        { type: "records", title: "Read the door log", ask: "Cass went out at 11:24 PM. Tap the next card used at this door.",
          doc: { title: "Boot room door: card log", source: "Bearclaw Lodge", cols: ["Time", "Way", "Card"],
            rows: [["17:40", "In", "NORA LINDQVIST"], ["21:02", "In", "ELI NAVARRO"], ["23:24", "Out", "CASS ROWAN"], ["23:48", "Out", "BROOKE TANNER"], ["00:20", "In", "BROOKE TANNER"], ["06:55", "Out", "ELI NAVARRO"]] },
          answer: 3, gives: "doorlog", miss: "Not that row. Find the first card after Cass's.", hint: "Look at the row just under 11:24.",
          why: "At 11:48 PM Brooke Tanner's card went out through the boot room, 24 minutes after Cass. Nobody used the door in between." },
        { type: "interview", title: "Question the lodge", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "eli", lines: [{ id: "e2", text: "I went out at five to seven to search the runs and the lift. I didn't think of the shed till I saw the pipe steaming." }],
              asks: [{ about: "doorlog", line: { id: "e3", text: "That's the only door with a card reader. The kitchen door out back has none." } }] },
            { who: "brooke", lines: [{ id: "b2", text: "I was in bed by ten. Lights out, alarm at six. It was race day." }],
              asks: [{ about: "bootroom", line: { id: "b3", text: "Patrol made us all carry cards from day one. Nora's rule." } }] },
            { who: "dale", lines: [{ id: "d4", text: "Cass always goes out through the boot room. Her boots live there." }],
              asks: [{ about: "doorlog", line: { id: "d5", text: "Eleven twenty-four. She'd have been at the shed by half past." } }] }
          ],
          lie: { who: "brooke", line: "b2", proof: ["doorlog"] },
          confession: "Fine. My knee's been wrecked since November and nobody knows. I sat in the hot tub out back from 11:48 so nobody would see me limp. I didn't see a soul. The snow was too thick.",
          why: "Brooke says she was in bed by ten. The door log has her card going out at 11:48 PM and back in at 12:20 AM." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Cass left by the boot room at ", 0, ". The next card there was at ", 1, ", so whoever followed her up used ", 2, "."],
          blanks: [{ options: ["11:24", "11:48", "9:02"], answer: 0 }, { options: ["12:20", "11:31", "11:48"], answer: 2 }, { options: ["Cass's card", "another door", "the boot room"], answer: 1 }],
          finding: "f3" },
        { type: "hunch" }
      ],
      timeline: [["23:24", "Cass's card opens the boot room door"], ["23:48", "Brooke goes out to the hot tub"], ["00:20", "Brooke comes back in"]]
    },
    {
      n: 4, date: "2026-12-17", day: "Thursday", title: "The Kitchen Door",
      teaser: "The lodge's only camera watches the bins. It saw more than bears.",
      skill: { name: "Read the whole frame", tip: "The main figure isn't the only clue. Check the edges, the feet, the door." },
      intro: "Bears raid trash up here, so the lodge keeps one camera, over the kitchen bins. It looks straight at the kitchen door, the one with no card reader. Nora sent over a still from 11:27 PM, three minutes after Cass went out.",
      start: [],
      steps: [
        { type: "search", title: "Search the camera still", ask: "Find the 4 things in the still that matter.", img: "cctv-kitchen", ratio: "16/9",
          spots: [
            { x: 84, y: 57, r: 8, label: "The figure in the coat", text: "Someone in a long dark coat, collar up, steps out into the snow, heading up the slope. Something small and metal in one hand.", gives: "kitchencam" },
            { x: 79, y: 78, r: 4.5, label: "The feet", text: "Flat, smooth city shoes, sinking in the snow. Not boots.", gives: "shoes" },
            { x: 51, y: 53, r: 5, label: "The door", text: "The kitchen door's heavy bolt is drawn back. Nobody had to unlock anything to walk out.", gives: "bolt" },
            { x: 29, y: 88, r: 6, label: "By the bins", text: "An old grey-muzzled husky, nosing at the bins out in the snow. The lodge has one dog: Nora's Juniper.", gives: "dog" },
            { x: 14, y: 70, r: 6, label: "The bins", text: "Bear-proof bins, both shut tight." },
            { x: 67, y: 48, r: 6, label: "The firewood", text: "Split pine, stacked dry under the eaves." },
            { x: 54, y: 14, r: 4, label: "The bulb", text: "The one bare bulb over the door. It burns all night." },
            { x: 14, y: 8, r: 6, label: "The camera's clock", text: "The recorder stamps every frame. This one: 11:27 PM." }
          ] },
        { type: "interview", title: "Question the lodge", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "marcus", lines: [{ id: "m2", text: "I'm an LA guy. I don't do mountains. I came for Brooke's contract." }],
              asks: [{ about: "shoes", line: { id: "m3", text: "Shoes like that, in this snow? Whoever it was had wet feet all night." } }] },
            { who: "nora", lines: [{ id: "n2", text: "Juniper slept on my bed all night. She's too old for the snow now." }],
              asks: [{ about: "kitchencam", line: { id: "n3", text: "That camera's for the bears. They hit the bins most nights." } }] },
            { who: "eli", lines: [{ id: "e4", text: "That's no patrol coat. Ours are red and short, and we wear boots." }],
              asks: [{ about: "shoes", line: { id: "e5", text: "Smooth soles. Like the prints on the shed step." } }] }
          ],
          lie: { who: "nora", line: "n2", proof: ["dog"] },
          confession: "All right. Juniper scratches to go out at night, so I never bolt that door. My insurance says bolt it at ten. I let her out around eleven and fell asleep in my chair.",
          why: "Nora says Juniper slept on her bed all night. At 11:27 PM the camera shows Juniper outside, nosing at the bins." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At ", 0, ", three minutes after Cass, someone went out the ", 1, " in ", 2, "."],
          blanks: [{ options: ["10:30", "11:48", "11:27"], answer: 2 }, { options: ["kitchen door", "boot room", "front door"], answer: 0 }, { options: ["snowboard boots", "smooth city shoes", "patrol boots"], answer: 1 }],
          finding: "f4" },
        { type: "hunch" }
      ],
      timeline: [["23:27", "Someone in city shoes leaves by the kitchen door"]]
    },
    {
      n: 5, date: "2026-12-18", day: "Friday", title: "The Wi-Fi Log",
      teaser: "Every phone in the lodge left a trail.",
      skill: { name: "Sequence", tip: "Put the events in order, then ask who was missing in each minute." },
      intro: "The lodge Wi-Fi has three hotspots: the lounge, the boot room and the kitchen. Its log shows when each phone joins or drops off, and where. Nora printed Sunday night for you. Put the night back together.",
      start: ["wifi"],
      steps: [
        { type: "timeline", title: "Rebuild the night", ask: "Tap the events in the order they happened. Your notebook has the times.",
          events: [
            { id: "e1", text: "Eli locks the shed and switches the heater off" },
            { id: "e2", text: "A note signed E comes under Cass's door" },
            { id: "e3", text: "Cass goes out through the boot room" },
            { id: "e4", text: "Someone in city shoes goes out the kitchen door" },
            { id: "e5", text: "The shed door slams and a lock clicks" },
            { id: "e6", text: "Brooke goes out to the hot tub" }
          ],
          order: ["e1", "e2", "e3", "e4", "e5", "e6"] },
        { type: "interview", title: "Question the lodge", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "brooke", lines: [{ id: "b4", text: "Marcus flew in to sign me with Ridgeline Boards. There's a big bonus if I win the Cup." }],
              asks: [{ about: "wifi", line: { id: "b5", text: "I left my phone in my room when I went to the tub. You can't take it in the water." } }] },
            { who: "dale", lines: [{ id: "d6", text: "Cass's phone never came back on. There's no signal in a steel shed." }],
              asks: [{ about: "f4", line: { id: "d7", text: "Cass's boots have that big tread. The smooth prints aren't hers." } }] },
            { who: "marcus", lines: [{ id: "m4", text: "I never set foot outside on Sunday night. I was in my room on calls to LA till one." }],
              asks: [{ about: "f4", line: { id: "m5", text: "A long coat? Half the people in this lodge own one." } }] }
          ],
          lie: { who: "marcus", line: "m4", proof: ["wifi"] },
          confession: "All right, I stepped out for some air. Twice. That's not a crime, is it?",
          why: "Marcus says he never went outside. The Wi-Fi log has his phone leaving by the kitchen hotspot at 11:27 PM, the minute the camera shows someone walking out that door, and back at 11:41." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["Marcus's phone went out by the ", 0, " at 11:27 and came back at ", 1, ". He wasn't ", 2, "."],
          blanks: [{ options: ["boot room", "front door", "kitchen door"], answer: 2 }, { options: ["11:41", "12:20", "11:31"], answer: 0 }, { options: ["outside", "in his room", "at the hot tub"], answer: 1 }],
          finding: "f5" },
        { type: "hunch" }
      ],
      timeline: [["22:46", "Marcus's phone leaves by the kitchen door"], ["23:02", "Marcus's phone is back inside"], ["23:41", "Marcus's phone is back inside again"]]
    },
    {
      n: 6, date: "2026-12-19", day: "Saturday", title: "Whiteout",
      teaser: "Close the case.",
      skill: { name: "Make it airtight", tip: "Each answer needs two notes that agree. Strike out every option a fact rules out." },
      intro: "Everything you proved this week is in your notebook, with two things the police found overnight. Write the report. You'll only learn how many answers are right, never which ones.",
      start: ["receipt", "deal"],
      steps: [
        { type: "report", title: "The final report", ask: "Answer all five, then file the report. Each answer needs at least two things from your notebook.",
          parts: [
            { q: "Who planned Cass's lock-in?", options: ["Dale Hartley", "Brooke Tanner", "Marcus Vail", "Eli Navarro"], answer: 2, clue: "f5" },
            { q: "How was Cass brought up to the shed?", options: ["A typed note, signed E, saying her board had been touched", "A text from Eli asking her to meet him there", "A radio call saying the snowcat was on fire", "Brooke dared her to go up in the storm"], answer: 0, clue: "f2" },
            { q: "Why was the heater set to come on at 11:00 PM?", options: ["To melt the snow off the shed roof", "So she'd miss the race but not freeze", "Eli always leaves it on at night", "To cover the sound of the lock"], answer: 1, clue: "f1" },
            { q: "How did the person who locked the shed get out of the lodge?", options: ["Behind Cass, through the boot room door", "With Brooke's key card, at 11:48", "Out of a ground-floor window", "By the kitchen door: no reader, no bolt"], answer: 3, clue: "f4" },
            { q: "Why did he do it?", options: ["He wanted Cass as his own client", "A Brooke win paid him $60,000, and Cass stood in the way", "Dale paid him to wreck Cass's race", "Cass owed him money from an old deal"], answer: 1, clue: "deal" }
          ],
          epilogueTag: "One week later, the box canyon, Telluride", plannerLabel: "Planned the lock-in",
          epilogue: "Marcus Vail was charged on Saturday. The race committee ran the final again a week later, under a hard blue sky, with Bridal Veil Falls frozen white at the head of the canyon. Cass won it by two seconds. Brooke sat it out to fix her knee, and Eli waited at the bottom of the run, not hiding anymore.",
          mastermind: "marcus",
          summary: "He bought a padlock on Colorado Avenue, typed a note signed E to lure Cass up to the snowcat shed, and set its heater so she wouldn't freeze. Then he followed her out the unbolted kitchen door in his city shoes and locked her in, so she'd miss check-in and Brooke would win." }
      ],
      timeline: [["16:12", "Marcus buys a padlock on Colorado Avenue"]]
    }
  ]
};
