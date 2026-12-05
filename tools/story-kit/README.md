# LiarHunt story kit: write, check and ship a Case Week story

This is the playbook for an AI agent (MiniMax or any other) that writes LiarHunt's weekly story and gets it onto
liarhunt.com. Follow the steps in order. **Don't skip a step because the story "looks fine".** Each step catches a kind
of mistake that has already happened once.

The owner checks and taps **Merge** at the end. The agent never pushes to `main` itself.

---

## 0. What the agent must know first

- **The game:** one crime a week, a chapter a day, Monday to Saturday (6 chapters). Each chapter: the player searches a
  scene, questions suspects, catches the line that can't be true and **presents the evidence that proves it**, then
  writes up what happened. Chapter 6 is the final report. Nothing is a guess: every answer is proven by evidence the
  player already has.
- **The engine:** `js/caseweek.js` plays `window.LH_STORY` from one story file, `js/story-<id>.js`. Don't edit the
  engine to make a story work. If the story needs something the engine can't do, stop and ask the owner.
- **The template:** copy `js/story-crown-job.js`. It has every field a story needs. Story 2, `js/story-last-call.js`
  (branch `story2-last-call`), is a second example.
- **The repo is public.** Anything committed can be read on GitHub. The **story bible** (the solution) is never
  committed. It lives in `docs/design/case-week/<id>-bible.md` on the owner's computer only.
- **Where the agent runs:** on the owner's computer, in a clone of the repo, so it can read the private bible folder.
  If it runs in the cloud, keep the bible in the agent's own notes, never in the repo.
- **Commands** (Node 18 or newer, run from the repo folder):

  | Command | What it checks |
  |---|---|
  | `node tools/check-caseweek.mjs js/story-<id>.js` | the story's structure, fairness and release wiring |
  | `node tools/check-site.mjs` | search engines and broken links |
  | `node tools/check-all.mjs` | both, for the live story and every past story. GitHub runs this on every pull request |
  | `node tools/story-kit/blind-pack.mjs js/story-<id>.js` | the story as a player sees it, with no answers (for the blind solve) |
  | `node tools/story-kit/blind-pack.mjs js/story-<id>.js --key` | the answer key, to mark the blind solve |

## The week (a story ships the Sunday before its Monday)

| Day | Step |
|---|---|
| Mon to Tue (a week ahead) | 1. Bible |
| Wed | 2. Story file, 3a checker |
| Thu | 3b contradiction audit, 3c blind solve, fixes |
| Fri | 3d play it in a browser, art in place |
| Sat | 4. Release edits, open the pull request |
| Sun | 5. Owner reads it and taps Merge (after Saturday's finale is over). 6. Check it's live |

Work **two stories ahead** when you can. A late story means the home page shows last week's closed case.

---

## 1. Write the bible first (the truth)

Write `docs/design/case-week/<id>-bible.md` **before** a single chapter. Use the template in `PROMPTS.md` (A). It must have:

1. **The hook**: one or two sentences for the home page. Set in the **USA**, with local detail only that place has
   (decision D-012). Not a heist again: poisoning, fraud, a disappearance, sabotage, a fire.
2. **The victim** (not a suspect) and **five suspects**: name, role, one line of character, the secret each one hides.
3. **What really happened**, as a **timeline to the minute**: who was where, every door, phone, card, camera and
   receipt. Everything in the chapters must agree with this table. Nothing in the chapters may happen off this table.
4. **The daily liars**: chapters 1 to 5 each have **one** liar who lies to hide something *smaller* (a broken rule, an
   affair, a debt), not always the crime. The planner is revealed in chapter 6. Spread the liars: no one lies more
   than twice, and the planner never lies in chapter 1.
5. **For each lie:** the exact line, why the person lies, and the **one or two pieces of evidence** that make it
   impossible (a time, a place, a record), and where the player finds that evidence.
6. **Evidence list** with the pictures the art needs.

## 2. Write the story file

Copy `js/story-crown-job.js` to `js/story-<id>.js` and replace everything. Rules (the checker enforces the ones
marked ✓):

**Shape**
- `id` = the file name part (`last-call` → `js/story-last-call.js`), `art: "assets/story/<id>/"`.
- 6 chapters, `n` 1 to 6 in order ✓, `date` Monday to Saturday of one week (`YYYY-MM-DD`), `day` matches the date.
- `next: { date: "<the following Monday>", text: "A new case opens Monday <day> <Month>." }`.
- Chapters 1 to 5: `search` or `records` or `timeline`, then `interview`, then `deduce`, then `hunch`. Chapter 6: one
  `report` with five questions, question 1's answer is the `mastermind` ✓, plus `epilogue` and `summary` ✓.
- Each chapter has a `skill: { name, tip }` that teaches a way of thinking and never names a cast member ✓.
- Each `deduce` step has its own `finding` (used only once in the story ✓) and the finding text goes in `findings`.
- `titleLines`, `cover: { wide, tall, alt }`, `closed: { img, alt }`, `lineupIntro`, `night` (times `HH:MM`) ✓.

**Fair play (the part players feel)**
- **Every lie is caught by evidence, not by a hunch.** The proof is already in the player's drawer when they need it ✓.
- **Only one line in each interview can be false.** Read every other line against the bible: if a second line could
  also be argued false, rewrite it.
- **An honest person's lines must be what an honest person would say.** (Chapter 2 of The Crown Job had to be rewritten:
  the "liar" said what any honest viewer of a looped camera would say.)
- Instructions (`ask`) never name the liar or any person ✓. Hints point at evidence, never at a person.
- Spread the answers: the liar isn't always the same position in the interview ✓, write-up answers use every option
  position ✓, report answers use at least three positions ✓.
- Each search has 6 or so spots; 2 to 4 give evidence ✓, the others give a calm "nothing here" line that still feels
  like the place.
- No claim in an epilogue or summary that the evidence never showed.

**Words**
- Plain, short sentences. A spot text is at most 160 characters. A chapter is about 300 to 400 words in all.
- Times written the same way everywhere: "9:14 PM" in text, "21:14" in evidence `time` fields.
- **Never** put "what really happened" or the solution in the story file ✓. It's served to every player.

**Pictures** go in `assets/story/<id>/`, each as `<name>.webp` and `<name>-sm.webp` ✓. Greyscale ink, graphic novel,
one spot colour (D-003). Sizes used by The Crown Job:

| Picture | Full | `-sm` |
|---|---|---|
| `cover-wide` | 2400 × 1325 | 1280 wide |
| `cover-tall` | 1080 × 1993 | 720 wide |
| portraits `<person>` and `<person>-caught` | 900 × 900 | 420 × 420 |
| evidence and scenes | 1000 to 1600 square | 560 to 900 |
| `logo` | copy from `assets/story/crown-job/` | |
| `og.jpg` (share card) | 1200 × 630, cut from `cover-wide` | |

Keep every file under about 470 KB. Never delete an old story's folder: past stories and other pages still use it.

## 3. Check it (all four, in order)

### 3a. The checker
```
node tools/check-caseweek.mjs js/story-<id>.js --today <the Monday it starts>
```
Must end with **All checks passed**. Before the release edits it warns "index.html doesn't load...": that's fine.

### 3b. Contradiction audit
Give an AI the bible **and** the story file with prompt B in `PROMPTS.md`. It lists every time, place and claim and
checks each one against the bible's timeline. Fix every contradiction it finds, then run 3a again.

### 3c. Blind solve (the most important check)
```
node tools/story-kit/blind-pack.mjs js/story-<id>.js > player-view.txt
node tools/story-kit/blind-pack.mjs js/story-<id>.js --key > answer-key.txt
```
Start a **fresh** AI chat that has never seen the bible or the story file (a different model is better). Give it
only `player-view.txt` and prompt C in `PROMPTS.md`. Then mark its answers against `answer-key.txt`.

**Pass** = for every chapter, the solver names the right line and the right proof, every blank and report answer is
right, and it flags **nothing** as ambiguous. Anything flagged is a real problem: a second line that could be false,
a proof that needs something the player never saw, a walking time nobody mentioned. Fix it and run 3a to 3c again.
Write the result (pass or what was fixed) in the bible's "As built" section.

### 3d. Play it
Start a local server in the repo folder (`npx serve .` or `python -m http.server 8080`) and open
`http://localhost:8080/?dev=1&date=<a chapter's date>` for each chapter date. Dev dates only work on localhost, never on
liarhunt.com. Play every chapter once on a phone-sized window (390 × 844). Check: the art loads, the search spots sit
on the right part of the picture, nothing spills off the screen.

## 4. Release edits (what goes live)

Work on a new branch: `git checkout -b story-<id> origin/main`.

| File | Change |
|---|---|
| `js/story-<id>.js` | the new story |
| `assets/story/<id>/` | all pictures, `og.jpg` |
| `index.html` | the `<script src="js/story-<old>.js">` line → the new story; the two cover `preload` lines; `og:title`, `og:description`, `og:image`, `twitter:image` and the JSON-LD `"image"` → the new story |
| `sw.js` | `CORE`: the new story file and `assets/story/<id>/logo-sm.webp` instead of the old ones; `CACHE` = the next number (`wl-v23` → `wl-v24`) |
| `js/library.js` | **add** an entry for the new story (keep every old one; the old story stays playable at `/?case=<old-id>`). Set the old story's `ran` to its real dates |
| `sitemap.xml` | the home page `<lastmod>` = the release date |
| `tools/caseweek-lock-<old-id>.json` | `node tools/check-caseweek.mjs js/story-<old-id>.js --lock --today <its Saturday>` so its answers can never change by accident |

**Never change** (these are what Google and AI answer engines read, and changing them caused trouble before):
- the home `<title>` (`LiarHunt: Free Online Detective Game | One Crime a Week`), the meta description, the canonical
  link, the About and FAQ text and the FAQPage JSON-LD in `index.html`. Story names go in the `og:` tags only.
- `robots.txt`, `_redirects`, `_headers`, `wrangler.jsonc`, `.assetsignore`, `js/caseweek.js`, `css/caseweek.css`.

**Never add** a new `.html` page, a new URL pattern (like `/case/<story>/<n>/`) or a `<base>` tag. A page that exists
but isn't in the sitemap gets indexed by Google anyway and then looks abandoned (that happened with `classic.html` and
`archive.html`). A URL that the server doesn't serve is a 404. Stories are reached only at `/` and `/?case=<id>`.
If a page ever has to go, it gets a `301` line in `_redirects` and leaves the sitemap in the same change.

Then:
```
node tools/check-all.mjs
```
Must end with **All checks passed. Safe to ship.**

## 5. Ship (pull request, then the owner merges)

```
git add js/story-<id>.js assets/story/<id> index.html sw.js js/library.js sitemap.xml tools/caseweek-lock-*.json
git commit -m "Case Week: story <n> \"<Title>\" (<place>, <Mon date> to <Sat date>)"
git push -u origin story-<id>
gh pr create --base main --title "Story <n>: <Title>" --body "<the hook, the dates, blind solve result>"
```
- Add only the files listed. Never `git add .` (it would publish the owner's local notes, audits and the bible).
- GitHub runs `checks` on the pull request. **Merge only when it's green.**
- **Merge on Sunday**, after the old story's Saturday finale. Merging earlier swaps the home page in the middle of the
  old story's last day. Every push to `main` goes live on liarhunt.com within about a minute (Cloudflare).
- The agent doesn't merge. The owner taps **Merge** on GitHub (it works from the phone app).

## 6. After it's live (Sunday, 5 minutes)

1. Open https://liarhunt.com/ in a private window: the new cover and title show, "chapter 1 opens Monday" (or chapter 1
   on Monday).
2. Open `https://liarhunt.com/?case=<old-id>`: the old story still plays.
3. Open https://liarhunt.com/how-to-play.html: pictures load.
4. Nothing to do in Google Search Console or Bing: the URLs didn't change, so there's nothing to re-index. Only ask
   for indexing if a **new page** was added on purpose.

## If something goes wrong

- **The checker fails:** read the message; it names the chapter and step. Fix the story, not the checker.
- **A mistake is live:** fix it on a new branch, run `check-all`, pull request, merge. Never edit a released chapter's
  answers (`check-caseweek` fails on purpose); fix only text that doesn't change the answer.
- **The site is broken after a merge:** on GitHub open the merged pull request and click **Revert**, then merge the
  revert. The old version is back within a minute.
