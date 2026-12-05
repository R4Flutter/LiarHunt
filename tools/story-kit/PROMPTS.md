# Story kit prompts

Copy these into the AI as they are. Replace the `<...>` parts. The steps that use them are in `README.md`.

---

## A. Story bible (step 1)

> You are writing the private story bible for LiarHunt's next weekly detective story. The players never see this file.
> Read `tools/story-kit/README.md` (steps 0 to 2) and `js/story-crown-job.js` first.
>
> Setting: <a US city and a place with real local detail>. Crime: <not a heist>. It runs <Mon date> to <Sat date>.
>
> Write `docs/design/case-week/<id>-bible.md` with these sections, in this order:
> 1. **Hook**: two sentences for the home page.
> 2. **Victim**: who, what happened to them (they don't die on screen).
> 3. **Cast**: five suspects. For each: id (one lowercase word), name, role, one line of character, the secret they
>    hide, and the one red item in their portrait.
> 4. **What really happened**: a table of every event, to the minute, from the hours before the crime to the morning
>    after: time, who, where, what, and what record or witness shows it (camera, card log, receipt, phone, photo).
> 5. **Daily liars**: chapters 1 to 5. For each: the liar, the exact false line, what smaller thing they hide, the
>    evidence (one or two items) that makes the line impossible, and where in the chapter the player finds it. No one
>    lies more than twice; the planner doesn't lie in chapter 1.
> 6. **Finale**: five report questions with four options each; question 1 is "Who planned it?"; for each, the two
>    pieces of evidence that prove the answer.
> 7. **Evidence list**: id, kind, title, time, source, one-sentence text, whether it needs a picture.
> 8. **Local detail**: five facts only this place has, to use in the text.
>
> Check your own table: nobody is in two places at once, every travel time is possible, every record agrees with
> every other record. List anything you had to change.

---

## B. Contradiction audit (step 3b)

> You are a strict continuity editor. You have two files: the private bible `<bible path>` (the truth) and the story
> file `<story path>` (what players see).
>
> 1. Make a table of **every** fact the story file states: each time, place, person's whereabouts, door, card, phone,
>    camera, receipt, distance and walking time, in evidence texts, spot texts, interview lines, confessions, `why`
>    texts, findings, report options, epilogue and summary. Give the chapter and field of each.
> 2. Check each fact against the bible's timeline and against every other fact in the story. Report each problem as:
>    chapter, field, quote, the fact it contradicts (with its quote), and a fix.
> 3. For each interview: is the marked lie the **only** line that the player's evidence at that moment proves false?
>    Quote any other line that could also be argued false.
> 4. Is each lie something an honest person in that role would never say? Could an honest person have said it by
>    mistake?
> 5. Does any epilogue, summary or report answer claim something no evidence showed?
> 6. Do the times read the same everywhere (9:14 PM in text, 21:14 in `time` fields)?
>
> End with "NO CONTRADICTIONS" only if every check is clean. Don't rewrite the story yourself; list the fixes.

---

## C. Blind solve (step 3c)

Give this to a **fresh** chat that has never seen the bible or the story file, with `player-view.txt` only.

> You are a careful detective playing LiarHunt, a weekly mystery. Read `player-view.txt`. It holds exactly what a
> player can see: the cast, and six chapters. Use nothing else and don't guess from genre habits: every answer must be
> proven by the evidence listed.
>
> For each of chapters 1 to 5:
> 1. The search spots that matter, and what each one adds.
> 2. The one interview line (its id in brackets) that can't be true.
> 3. The evidence id or ids that prove it, and the exact reason (which time, place or record makes it impossible).
> 4. Your answer for each blank in the write-up, and for any records row or timeline order.
>
> For chapter 6: your option for each report question, and the evidence that rules out each other option.
>
> Then, for each chapter, say how it felt (easy, fair, hard, unfair) and list **anything ambiguous**: two lines that
> could both be false, a proof that needs something you never saw, a time or distance the evidence never gives, an
> option that could also be right. Say "nothing ambiguous" only if that's true.

**Mark it** against `answer-key.txt`. Pass = every answer right and nothing ambiguous. A wrong answer with a good
reason means the story is unclear, not that the solver is bad: fix the story.
