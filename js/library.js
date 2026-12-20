/*
  LIARHUNT, Case Week library (retention audit R-1, UX-1). Every story ever run, so a past story stays playable
  from chapter 1 after the next one takes over the home page. Played at  /?case=<id>  (no streak credit).
  When a new story ships: keep the old story file and its art folder, and add the new story here too.
  tools/check-caseweek.mjs checks each entry: the file exists, its id matches, and its thumbnail is there.
*/
window.LH_LIBRARY = [
  { id: "crown-job", file: "js/story-crown-job.js", title: "The Crown Job", tag: "File 48", place: "Sagar Heritage Museum, Mumbai",
    art: "assets/story/crown-job/", thumb: "cover-wide", chapters: 6, ran: "28 Nov to 4 Dec 2026",
    hook: "The vault alarm rang at 9:30 PM. The Peacock Crown was gone from Vault 3." },
  { id: "last-call", file: "js/story-last-call.js", title: "Last Call", tag: "File 49", place: "The Crescent Moon Room, New Orleans",
    art: "assets/story/last-call/", thumb: "cover-wide", chapters: 6, ran: "7 to 12 Dec 2026",
    hook: "At 11:40 PM the trumpet stopped. Somebody had put something in Gus Fontaine's water." },
  { id: "whiteout", file: "js/story-whiteout.js", title: "Whiteout", tag: "File 50", place: "Bearclaw Lodge, Telluride, Colorado",
    art: "assets/story/whiteout/", thumb: "cover-wide", chapters: 6, ran: "14 to 19 Dec 2026",
    hook: "Check-in for the final closed at 8:30. They found Cass Rowan at 8:50, locked in the snowcat shed." },
  { id: "last-will", file: "js/story-last-will.js", title: "The Last Will", tag: "File 51", place: "Whitlock House, Savannah, Georgia",
    art: "assets/story/last-will/", thumb: "cover-wide", chapters: 6, ran: "21 to 26 Dec 2026",
    hook: "At 9 PM the family heard Adelaide Whitlock's will. It left everything to her nephew. Her housekeeper stood up: \"That's not what she signed.\"" }
];
