/*
  LIARHUNT, Case Week story: "Last Call"
  --------------------------------------
  One crime, six chapters. js/caseweek.js plays it. tools/check-caseweek.mjs checks it.
  Runs Mon 7 to Sat 12 Dec 2026 (Sunday off).

  The full solution is in docs/design/case-week/last-call-bible.md, not here:
  this file ships to every player, so it carries no spoilers beyond the answers the game needs.
*/
window.LH_STORY = {
  id: "last-call",
  title: "Last Call",
  file: "File 49",
  place: "The Crescent Moon Room, New Orleans",
  hook: "At 11:40 PM the trumpet stopped. Gus Fontaine fell mid-song, and somebody had put something in his water.",
  art: "assets/story/last-call/",
  titleLines: ["Last", "Call"],
  cover: { wide: "cover-wide", tall: "cover-tall", focus: { wide: [66, 80], tall: [58, 50] }, alt: "The stage after the collapse: a red fedora and a trumpet on the boards, a knocked-over stool, a glass of ice water." },
  lineupIntro: "Five people were close to Gus tonight. Every one of them has a story.",
  closed: { img: "fedora", alt: "Gus Fontaine's red fedora, resting on his trumpet." },
  // Fixed moments on "The night" timeline, shown from the start and sorted in with what each chapter reveals.
  night: [["23:40", "Gus collapses mid-song during \"Heron Blues\""], ["23:52", "The ambulance takes Gus to hospital"]],
  par: 360,
  next: { date: "2026-12-14", text: "A new case opens Monday 14 December." },

  people: {
    delphine: { name: "Delphine Marchand", role: "Club owner", img: "delphine", caught: "delphine-caught", note: "Owns the Crescent Moon Room. Wears a red camellia on her dress, every night." },
    tommy: { name: "Tommy Reyes", role: "Bartender", img: "tommy", caught: "tommy-caught", note: "Four years behind the bar. Knows every regular's drink. Short of money lately." },
    calvin: { name: "Calvin Brooks", role: "Piano player", img: "calvin", caught: "calvin-caught", note: "Gus's piano player for fifteen years. Sits with his back to the stage door." },
    june: { name: "June Whitaker", role: "Gus's manager", img: "june", caught: "june-caught", note: "Has managed Gus for twenty years. Never off her phone." },
    kiko: { name: "Kiko Tanaka", role: "Sound and lights", img: "kiko", caught: "kiko-caught", note: "Runs the lights and sound from the booth in the back corner." }
  },

  evidence: {
    ritual: { kind: "Record", title: "The house rule", source: "Behind the bar", time: "", text: "Taped by the till: \"Mr. Gus: ice water, one lemon wedge, in the etched club glass. Start of every set. No exceptions.\"" },
    ambulance: { kind: "Record", title: "Paramedic's note", source: "Ambulance crew", time: "23:52", text: "Very drowsy, slow pulse. Looks like a strong sedative, not his heart. The water glass from the stage is bagged for the lab." },
    glass: { kind: "Scene", title: "The glass on the stage", source: "Stage", time: "", text: "Ice water with no lemon, in a plain tumbler. Not the club's etched glass." },
    setlist: { kind: "Scene", title: "Gus's setlist", source: "Stage floor", time: "", text: "Tonight's songs in Gus's hand. \"Heron Blues\" is the last one before midnight. At the bottom: \"MIDNIGHT: say it.\"" },
    stagedoor: { kind: "Scene", title: "The stage door", source: "Stage", time: "", text: "Behind the stage, a door to the back alley stands open a crack. It locks itself when it shuts." },
    hospital: { kind: "Record", title: "Hospital update", source: "Hospital", time: "", text: "Gus is stable but still asleep. He swallowed a heavy dose of a sleeping drug in the last hour before he fell." },
    petal: { kind: "Scene", title: "A camellia petal", source: "Dressing room floor", time: "", text: "A red camellia petal on the floor, still soft. It fell tonight." },
    envelope: { kind: "Scene", title: "The torn envelope", source: "Dressing room bin", time: "", text: "An envelope torn open, Gus's red wax seal broken. The letter that was inside is gone." },
    keyhook: { kind: "Scene", title: "The empty key hook", source: "Dressing room", time: "", text: "Four hooks by the door. The one for the stage-door key is empty." },
    lightboard: { kind: "Photo", title: "The light board", source: "Light booth", time: "", img: "lightboard", text: "The board in the booth: one fader pulled right down, a cold coffee, a pack of cigarettes and a roll of gaffer tape." },
    breaknote: { kind: "Record", title: "Kiko's break note", source: "Booth door", time: "23:04", text: "In Kiko's handwriting, taped to the booth door: \"Smoke break 11:04 to 11:12. Board on standby. DON'T TOUCH.\"" },
    blackout: { kind: "Log", title: "Light board log", source: "Light booth", time: "23:07", text: "At 11:07 PM every stage light was pulled to zero by hand for 40 seconds, on Kiko's login. No cue in the show calls for it." },
    traycam: { kind: "CCTV", title: "Alley camera: the tray", source: "Alley camera", time: "23:05", img: "cctv-alley", text: "11:05 PM: a man in a bar apron carries a tray with one glass on it to the stage door, and goes in." },
    smoker: { kind: "CCTV", title: "Alley camera: the smoker", source: "Alley camera", time: "23:05", text: "Down the alley, someone leans on the wall, smoking: short dark hair, headphones around the neck." },
    trash: { kind: "CCTV", title: "Alley camera: the bins", source: "Alley camera", time: "23:03", text: "Fresh trash from the bar on top of the bins. The camera's clock says it was dropped at 11:03 PM." },
    fanphoto: { kind: "Photo", title: "A fan's phone photo", source: "Fan's phone", time: "23:06", img: "fan-photo", text: "11:06 PM, mid-song. Gus's water stands beside him: ice and a lemon wedge. In the dark corner by the light booth, a blonde woman, lit by her phone." },
    donor: { kind: "Witness", title: "The donor", source: "Bar", time: "23:00", text: "\"June bought me a drink at the bar right at eleven. Then her phone lit up and she walked off toward the back. I didn't see her again till the ambulance.\"" },
    letter: { kind: "Record", title: "Gus's letter", source: "June's handbag", time: "", img: "letter", text: "Found folded in June Whitaker's handbag. From midnight, Gus gives the rights to his songs to a music school for kids in the Tremé, and ends his contract with his manager." },
    debt: { kind: "Record", title: "Bank transfer", source: "June's bank", time: "", text: "2 November: June Whitaker paid $8,000 to a card room on Tchoupitoulas Street. The memo: \"Clears the account of T. Reyes.\"" }
  },

  findings: {
    f1: "The glass on the stage had no lemon and wasn't the club's glass. It wasn't the water Tommy brought at 10:45: Gus's glass was swapped during the second set.",
    f2: "Gus's sealed letter was torn open after Delphine left his dressing room at 10:25, and the stage-door key was gone from its hook.",
    f3: "At 11:07 PM someone pulled the stage lights to black for 40 seconds on Kiko's board, while Kiko was out on her smoke break.",
    f4: "At 11:05 PM Tommy carried one glass in through the stage door on a tray, two minutes before the lights went out. Calvin saw him.",
    f5: "At 11:06 the lemon glass still stood beside Gus, and June was by the light booth, not at the bar. At 11:07 the stage went dark and the glass was swapped."
  },

  chapters: [
    {
      n: 1, date: "2026-12-07", day: "Monday", title: "The Wrong Glass",
      teaser: "Gus drank from a glass nobody remembers pouring.",
      skill: { name: "Spot the change", tip: "Learn the routine first. Then look for what is different tonight." },
      intro: "Sunday, 11:40 PM, the Crescent Moon Room on Frenchmen Street. Gus Fontaine fell off his stool mid-song, and the paramedics say it wasn't his heart. The stage is just as he left it. Start there.",
      start: ["ritual", "ambulance"],
      steps: [
        { type: "search", title: "Search the stage", ask: "Tap things on the stage. Find the 3 that matter.", img: "cover-wide", ratio: "2400/1221",
          spots: [
            { x: 89.2, y: 54.9, r: 4.5, label: "The glass", text: "Ice water, no lemon. A plain tumbler, not the club's etched glass.", gives: "glass" },
            { x: 58.5, y: 88.9, r: 4, label: "The paper on the floor", text: "Gus's setlist. At the bottom, in his hand: \"MIDNIGHT: say it.\"", gives: "setlist" },
            { x: 84, y: 32.9, r: 6, label: "The door at the back", text: "A door to the back alley, open a crack. It locks itself when it shuts.", gives: "stagedoor" },
            { x: 66, y: 80.1, r: 4, label: "The red fedora", text: "Gus's red fedora. He wore it on stage every night for forty years." },
            { x: 75, y: 86.7, r: 4, label: "The trumpet", text: "Gus's horn. A dent in the bell from 1979, nothing new." },
            { x: 84, y: 74.6, r: 6, label: "The stool", text: "Knocked over when he fell. Nothing else on it." },
            { x: 14, y: 63.6, r: 9, label: "The piano", text: "Calvin's upright. The lid is still open." },
            { x: 58, y: 32.9, r: 5, label: "The microphone", text: "Where Gus meant to speak at midnight." },
            { x: 43, y: 35.1, r: 5, label: "The photos", text: "Old band photos. Gus is in most of them." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about what you found. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "calvin", lines: [{ id: "c0", text: "I've played piano behind Gus for fifteen years. He never missed a note until tonight." }],
              asks: [{ about: "setlist", line: { id: "c1", text: "\"Say it\" at midnight? He wouldn't tell even me what. He just grinned." } }] },
            { who: "tommy", lines: [{ id: "t0", text: "I run the bar. Gus gets his water at the start of every set." }],
              asks: [{ about: "glass", line: { id: "t1", text: "That's the glass I took him at quarter to eleven. Ice, lemon, our glass, like always." } }] },
            { who: "june", lines: [{ id: "j0", text: "I've managed Gus for twenty years. I was at the bar when he went down." }],
              asks: [{ about: "stagedoor", line: { id: "j1", text: "That door's always open. The band slips out for air between songs." } }] }
          ],
          lie: { who: "tommy", line: "t1", proof: ["glass"] },
          confession: "Okay, it's not ours. I took him his water at quarter to eleven, lemon and all. I don't know where that glass came from.",
          why: "Tommy says the glass on the stage is the one he brought: lemon, ice, the club's glass. The glass on the stage has no lemon and is a plain tumbler." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["The glass on the stage had ", 0, ", and it was ", 1, ". So Gus drank from ", 2, "."],
          blanks: [{ options: ["a lemon wedge", "no ice", "no lemon"], answer: 2 }, { options: ["the club's etched glass", "a plain tumbler", "a coffee cup"], answer: 1 }, { options: ["the water Tommy brought", "a different glass", "his own flask"], answer: 1 }],
          finding: "f1" },
        { type: "hunch" }
      ],
      timeline: [["22:45", "Second set. Tommy brings Gus's water: ice, lemon, the club's glass"]]
    },
    {
      n: 2, date: "2026-12-08", day: "Tuesday", title: "The Dressing Room",
      teaser: "Somebody read Gus's letter before he could.",
      skill: { name: "Place and access", tip: "Check who could get where. A small object can put a person in a room." },
      intro: "Gus is alive and asleep in hospital. The band says he spent the set break in his dressing room, writing. Nobody has been in there since the ambulance left. Search it.",
      start: ["hospital"],
      steps: [
        { type: "search", title: "Search the dressing room", ask: "Find the 3 things in the room that matter.", img: "dressing-room", ratio: "1/1",
          spots: [
            { x: 62.5, y: 90.5, r: 5, label: "Something red on the floor", text: "A red camellia petal, still soft. It fell tonight.", gives: "petal" },
            { x: 48, y: 62, r: 6, label: "The wastebasket", text: "An envelope torn open, Gus's red wax seal broken. The letter is gone.", gives: "envelope" },
            { x: 48.5, y: 19, r: 5, label: "The key hooks", text: "The hook for the stage-door key is empty.", gives: "keyhook" },
            { x: 21, y: 55, r: 6, label: "The pill box", text: "Gus's blood-pressure pills. Nothing in it would knock a man out." },
            { x: 11, y: 25, r: 8, label: "The mirror", text: "Half the bulbs are dead. Gus liked it that way." },
            { x: 66, y: 38, r: 8, label: "The jacket", text: "Gus's stage jacket. The pockets are empty." },
            { x: 32, y: 48, r: 4, label: "The coffee cup", text: "Chicory coffee, cold. Gus drank it at every break." },
            { x: 68, y: 72, r: 6, label: "The cable", text: "A spare mic cable, coiled on the floor." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "delphine", lines: [{ id: "d0", text: "I was upstairs in my office from nine until the ambulance. I never set foot backstage tonight." }],
              asks: [{ about: "envelope", line: { id: "d1", text: "Gus loved that wax seal. He said a letter that matters deserves one." } }] },
            { who: "tommy", lines: [{ id: "t2", text: "Backstage is staff only. I was behind the bar all night, apart from the trash run." }],
              asks: [{ about: "keyhook", line: { id: "t3", text: "That key's for the trash run. I always hang it back." } }] },
            { who: "june", lines: [{ id: "j2", text: "Gus was writing something at the break. He wouldn't show me." }],
              asks: [{ about: "envelope", line: { id: "j3", text: "Gus wrote letters to everybody. Fans, old friends. I don't read his mail." } }] }
          ],
          lie: { who: "delphine", line: "d0", proof: ["petal"] },
          confession: "All right. I went down at twenty past ten. Gus told me this was his last week, and that he'd say why at midnight. His letter was on the table, still sealed. I left at 10:25.",
          why: "Delphine says she never set foot backstage. But a fresh petal from her red camellia lies on the dressing-room floor." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 10:25 Gus's letter was still ", 0, ". Later it was ", 1, ", and the key to the ", 2, " was gone from its hook."],
          blanks: [{ options: ["torn open", "sealed", "signed"], answer: 1 }, { options: ["burned", "posted", "torn open"], answer: 2 }, { options: ["office", "stage door", "booth"], answer: 1 }],
          finding: "f2" },
        { type: "hunch" }
      ],
      timeline: [["22:20", "Delphine visits Gus in his dressing room"], ["22:25", "Delphine leaves. Gus's letter is still sealed"]]
    },
    {
      n: 3, date: "2026-12-09", day: "Wednesday", title: "Forty Seconds of Dark",
      teaser: "The lights went out at 11:07. Nothing in the show called for it.",
      skill: { name: "Read the log", tip: "Machines keep honest times. Hold every claim against the record." },
      intro: "Gus woke up this morning. He remembers one thing: the stage went black in the second set, and after that his water tasted bitter. The light board in the booth keeps a log.",
      start: ["lightboard", "breaknote"],
      steps: [
        { type: "records", title: "Read the light board log", ask: "The stage went dark in the second set. Tap the line in the log that shows how.",
          doc: { title: "Light board: cue log", source: "Crescent Moon Room booth", cols: ["Time", "What", "How", "Login"],
            rows: [["21:00", "Cue 1: first set", "Run from the cue list", "KIKO"], ["22:15", "Cue 6: break lights", "Run from the cue list", "KIKO"], ["22:45", "Cue 7: second set", "Run from the cue list", "KIKO"], ["23:07", "All stage lights to zero, 40 seconds", "Fader pulled by hand", "KIKO"], ["23:40", "House lights up", "Fader pushed by hand", "KIKO"], ["23:58", "Board locked", "Logged out", "KIKO"]] },
          answer: 3, gives: "blackout", miss: "Not that line. Look for something the show didn't plan.", hint: "Find the line in the middle of the second set that wasn't run from the cue list.",
          why: "At 11:07 PM every stage light went to zero for 40 seconds, pulled by hand, not run from the cue list. Gus's glass stood in the dark the whole time." },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "calvin", lines: [{ id: "c2", text: "The stage went black right in the middle of my solo. I kept playing. You learn to." }],
              asks: [{ about: "blackout", line: { id: "c3", text: "Forty seconds, about. When the lights came back, Gus was sitting just like before." } }] },
            { who: "delphine", lines: [{ id: "d2", text: "Kiko's never missed a cue in four years. That's why I hired her." }],
              asks: [{ about: "lightboard", line: { id: "d3", text: "The booth's in the back corner. From the bar you can't see who's in it." } }] },
            { who: "kiko", lines: [{ id: "k0", text: "I was in the booth the whole second set. I never left my board." }],
              asks: [{ about: "blackout", line: { id: "k1", text: "I didn't run any blackout. Somebody's messing with my log." } }] }
          ],
          lie: { who: "kiko", line: "k0", proof: ["breaknote"] },
          confession: "Okay. I went out back for a smoke at 11:04 and left the board logged in. I always do. When I got back, the log showed a blackout I never ran.",
          why: "Kiko says she never left her board. Her own note on the booth door says she was out on a smoke break from 11:04 to 11:12." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["The blackout at ", 0, " was run by hand on Kiko's login. But Kiko was ", 1, " from 11:04 to 11:12, so ", 2, " worked her board."],
          blanks: [{ options: ["11:07", "10:45", "11:40"], answer: 0 }, { options: ["at the board", "on stage", "out on a smoke break"], answer: 2 }, { options: ["someone else", "Kiko herself", "nobody"], answer: 0 }],
          finding: "f3" },
        { type: "hunch" }
      ],
      timeline: [["23:04", "Kiko leaves the booth for a smoke, her board still logged in"], ["23:07", "The stage goes dark for 40 seconds"], ["23:12", "Kiko is back in the booth"]]
    },
    {
      n: 4, date: "2026-12-10", day: "Thursday", title: "The Stage Door",
      teaser: "The alley camera saw someone go in with one glass.",
      skill: { name: "Time window", tip: "Pin each claim to a time, then ask who could be where in that minute." },
      intro: "The stage door opens onto the alley behind the club. The bar next door keeps a camera on that alley, and it sent over a still from 11:05 PM, two minutes before the lights went out.",
      start: [],
      steps: [
        { type: "search", title: "Search the alley camera still", ask: "Find the 3 things in the still that matter.", img: "cctv-alley", ratio: "2400/1340",
          spots: [
            { x: 55, y: 62, r: 7, label: "The man with the tray", text: "A man in a bar apron carries a tray with one glass on it to the stage door, and goes in.", gives: "traycam" },
            { x: 42.5, y: 40, r: 5, label: "Far down the alley", text: "Someone leans on the wall, smoking: short dark hair, headphones around the neck.", gives: "smoker" },
            { x: 30, y: 66, r: 6, label: "The bins", text: "Fresh trash from the bar on top. The camera's clock says it was dropped at 11:03.", gives: "trash" },
            { x: 85, y: 10, r: 7, label: "The camera's clock", text: "The recorder stamps every frame. This one: 11:05 PM." },
            { x: 30, y: 23, r: 6, label: "The fire escape", text: "Rusty and empty." },
            { x: 41, y: 72, r: 5, label: "The puddle", text: "Rain from the afternoon. Nobody stepped in it." },
            { x: 90, y: 54, r: 7, label: "The window", text: "The kitchen next door. Dark since ten." }
          ] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "tommy", lines: [{ id: "t4", text: "I took the trash out just after eleven, same as every night." }],
              asks: [{ about: "traycam", line: { id: "t5", text: "Half the guys on this street wear an apron. Kitchen, bar, you name it." } }] },
            { who: "calvin", lines: [{ id: "c4", text: "My solo ran from 11:03 to 11:10. Nobody came in through the stage door. It's right behind my piano, I'd have felt the cold." }], asks: [] },
            { who: "kiko", lines: [{ id: "k2", text: "I told you. One cigarette in the alley, back by 11:12." }],
              asks: [{ about: "smoker", line: { id: "k3", text: "Yes, that's me. Ask the camera." } }] }
          ],
          lie: { who: "calvin", line: "c4", proof: ["traycam"] },
          confession: "All right. Tommy came in with a tray just before the lights went. I figured it was water for Gus. The kid owes money to some card room. I didn't want to make it worse for him.",
          why: "Calvin says nobody came in the stage door during his solo, 11:03 to 11:10. At 11:05 the alley camera shows a man in a bar apron carrying a glass in through it." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 11:05 a man in ", 0, " carried ", 1, " in through the stage door. Two minutes later ", 2, "."],
          blanks: [{ options: ["a black T-shirt", "a bar apron", "a red fedora"], answer: 1 }, { options: ["one glass on a tray", "the trash", "a pill box"], answer: 0 }, { options: ["the ambulance came", "the set ended", "the lights went out"], answer: 2 }],
          finding: "f4" },
        { type: "hunch" }
      ],
      timeline: [["23:03", "Tommy takes the trash out to the alley"], ["23:05", "Tommy comes in the stage door with one glass on a tray"]]
    },
    {
      n: 5, date: "2026-12-11", day: "Friday", title: "The Fan's Photo",
      teaser: "A fan took one photo at 11:06. Look at the corner.",
      skill: { name: "Sequence", tip: "Put the events in order, then ask what each minute allows." },
      intro: "A fan posted a photo from the second set: the only picture taken inside the club between eleven and the collapse. A donor who sat at the bar has also come forward. Put the hour back together.",
      start: ["fanphoto", "donor"],
      steps: [
        { type: "timeline", title: "Rebuild the hour", ask: "Tap the events in the order they happened. Your notebook has the times.",
          events: [
            { id: "e1", text: "Tommy brings Gus his water with lemon" },
            { id: "e2", text: "Kiko leaves the booth for a smoke" },
            { id: "e3", text: "A man in an apron carries one glass in through the stage door" },
            { id: "e4", text: "A fan's photo shows the lemon glass beside Gus" },
            { id: "e5", text: "The stage goes dark for 40 seconds" },
            { id: "e6", text: "Gus collapses during \"Heron Blues\"" }
          ],
          order: ["e1", "e2", "e3", "e4", "e5", "e6"] },
        { type: "interview", title: "Question the staff", ask: "Ask about the evidence. Then tap the line that can't be true and present the proof.",
          people: [
            { who: "delphine", lines: [{ id: "d4", text: "June and Gus have been fighting all month. About money, I think." }],
              asks: [{ about: "fanphoto", line: { id: "d5", text: "That corner's by the booth. Only staff go back there." } }] },
            { who: "kiko", lines: [{ id: "k4", text: "From that corner you can reach my board through the booth door." }], asks: [] },
            { who: "june", lines: [{ id: "j4", text: "From eleven until quarter past I was at the bar with a donor. Ask him." }],
              asks: [{ about: "fanphoto", line: { id: "j5", text: "That photo's dark. It could be anybody." } }] }
          ],
          lie: { who: "june", line: "j4", proof: ["donor", "fanphoto"] },
          confession: "Fine. I took a call by the booth. One call. I never touched that board.",
          why: "June says she stayed at the bar with the donor until 11:15. The donor says she walked off toward the back just after eleven, and at 11:06 the fan's photo shows a blonde woman in the corner by the light booth." },
        { type: "deduce", title: "Write it up", ask: "Fill in the blanks from your evidence.",
          parts: ["At 11:06 the lemon glass was ", 0, ", and June stood ", 1, ". A minute later the stage went dark and the glass ", 2, "."],
          blanks: [{ options: ["gone", "still beside Gus", "in Tommy's hand"], answer: 1 }, { options: ["by the light booth", "at the bar", "in the dressing room"], answer: 0 }, { options: ["was swapped", "was refilled", "fell over"], answer: 0 }],
          finding: "f5" },
        { type: "hunch" }
      ],
      timeline: [["23:00", "June buys a donor a drink at the bar"], ["23:06", "June stands by the light booth, phone in hand"]]
    },
    {
      n: 6, date: "2026-12-12", day: "Saturday", title: "Last Call",
      teaser: "Close the case.",
      skill: { name: "Join the dots", tip: "Every answer joins at least two notes. Rule out each wrong option with a fact." },
      intro: "Everything you proved this week is in your notebook, with two things the police found overnight. Write the report. You'll only learn how many answers are right, never which ones.",
      start: ["letter", "debt"],
      steps: [
        { type: "report", title: "The final report", ask: "Answer all five, then file the report. Each answer needs at least two things from your notebook.",
          parts: [
            { q: "Who planned the poisoning?", options: ["Tommy Reyes", "June Whitaker", "Delphine Marchand", "Kiko Tanaka"], answer: 1, clue: "f5" },
            { q: "Who swapped the glass?", options: ["Calvin Brooks", "Kiko Tanaka", "Tommy Reyes", "June Whitaker"], answer: 2, clue: "f4" },
            { q: "How did the stage go dark at 11:07?", options: ["Kiko ran a blackout cue", "A fuse blew", "Someone used Kiko's logged-in board while she was out on her break", "Gus asked for it"], answer: 2, clue: "f3" },
            { q: "Why did it have to happen before midnight?", options: ["Gus had a plane to catch", "At midnight Gus would announce he was giving his songs away and leaving his manager", "The club closes at midnight", "The donor was leaving at midnight"], answer: 1, clue: "letter" },
            { q: "Why did Tommy go along with it?", options: ["June had paid off his gambling debt, and she called it in", "He wanted Gus's job", "Delphine told him to", "He wanted the songs"], answer: 0, clue: "debt" }
          ],
          epilogueTag: "Sunday, midnight, Frenchmen Street", plannerLabel: "Planned the poisoning",
          epilogue: "June Whitaker and Tommy Reyes were charged on Saturday night. On Sunday Gus walked out of hospital in his red fedora, and at midnight he said it anyway, from the Crescent Moon Room's stage: his songs belong to the kids of the Tremé now.",
          mastermind: "june",
          summary: "She read Gus's letter at the break, called in Tommy's gambling debt to make him swap the glass, and pulled the blackout on Kiko's board while Kiko was out on her smoke break." }
      ],
      timeline: [["22:30", "June reads Gus's letter in his dressing room"]]
    }
  ]
};
