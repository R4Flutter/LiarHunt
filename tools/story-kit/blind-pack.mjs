// Blind pack: prints a Case Week story the way a player sees it, with every answer taken out, so a second AI
// (one that never saw the story bible) can try to solve it. Then --key prints the answers to compare with.
//
//   node tools/story-kit/blind-pack.mjs js/story-last-call.js            > player-view.txt   (give this to the solver)
//   node tools/story-kit/blind-pack.mjs js/story-last-call.js --key      > answer-key.txt    (keep this away from it)
//
// Rules for the solver and how to judge its answers: tools/story-kit/README.md, step 3c.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const args = process.argv.slice(2);
const file = args.find((a) => a.endsWith(".js"));
if (!file) { console.error("Usage: node tools/story-kit/blind-pack.mjs js/story-<id>.js [--key]"); process.exit(2); }
const KEY = args.includes("--key");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(resolve(file), "utf8"), ctx, { filename: file });
const S = ctx.window.LH_STORY;
if (!S || !Array.isArray(S.chapters)) { console.error(`${file} doesn't define window.LH_STORY with chapters`); process.exit(2); }

const out = [];
const say = (s = "") => out.push(s);
const who = (id) => (S.people[id] ? `${S.people[id].name} (${S.people[id].role || ""})` : id);
const evText = (id) => {
  const e = S.evidence[id];
  if (!e) return `${id}: ??? (unknown evidence id)`;
  if (Array.isArray(e)) return `${id}: ${e[1]}. ${e[2]}`;
  return `${id}: ${e.title} [${e.kind || "item"}${e.time ? ", " + e.time : ""}${e.source ? ", " + e.source : ""}] ${e.text}`;
};
// Same shuffle for the same story, so two runs give the same pack.
function shuffled(arr, seed) { const a = arr.slice(); let s = seed; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

if (KEY) {
  say(`ANSWER KEY: ${S.title}`);
  S.chapters.forEach((c) => {
    say(`\nChapter ${c.n} (${c.date}) ${c.title}`);
    c.steps.forEach((s, i) => {
      const t = `  step ${i + 1} ${s.type}:`;
      if (s.type === "search") say(`${t} evidence spots = ${s.spots.filter((x) => x.gives).map((x) => x.label + " -> " + x.gives).join("; ")}`);
      else if (s.type === "interview") say(`${t} liar ${s.lie.who}, line ${s.lie.line}, proof ${s.lie.proof.join(" + ")}. Why: ${s.why}`);
      else if (s.type === "records") say(`${t} row ${s.answer + 1}. ${s.why || ""}`);
      else if (s.type === "timeline") say(`${t} order ${s.order.join(" > ")}`);
      else if (s.type === "deduce") say(`${t} ${s.blanks.map((b, k) => `blank ${k + 1} = "${b.options[b.answer]}"`).join(", ")}`);
      else if (s.type === "report") s.parts.forEach((q, k) => say(`${t} Q${k + 1} ${q.q} = "${q.options[q.answer]}"`));
      else if (s.type !== "hunch") say(`${t} (no answer field)`);
    });
  });
  console.log(out.join("\n"));
  process.exit(0);
}

say(`LIARHUNT CASE: ${S.title}`);
say(`${S.place}. ${S.hook || ""}`);
say(`\nCAST`);
Object.keys(S.people).forEach((k) => say(`- ${k}: ${who(k)}${S.people[k].note ? ". " + S.people[k].note : ""}`));
if (S.night && S.night.length) { say(`\nKNOWN TIMES`); S.night.forEach((t) => say(`- ${t[0]} ${t[1]}`)); }

const drawer = [];   // evidence ids the player holds, in the order found
const add = (id) => { if (id && drawer.indexOf(id) < 0) drawer.push(id); };
const findingsSoFar = [];

S.chapters.forEach((c) => {
  say(`\n================ CHAPTER ${c.n} (${c.day || ""} ${c.date}): ${c.title} ================`);
  say(c.intro || "");
  (c.start || []).forEach(add);
  if (findingsSoFar.length) { say(`\nYour notebook (findings from earlier chapters):`); findingsSoFar.forEach((f) => say(`- ${f}`)); }
  c.steps.forEach((s, i) => {
    say(`\n--- Step ${i + 1}: ${s.title || s.type} (${s.type})`);
    if (s.ask) say(`Task: ${s.ask}`);
    say(`Evidence in your drawer now:`);
    drawer.forEach((id) => say(`  * ${evText(id)}`));
    if (s.type === "search") {
      say(`Spots you can tap:`);
      s.spots.forEach((x) => say(`  - ${x.label}: ${x.text}${x.gives ? `  [adds evidence: ${x.gives}]` : ""}`));
      s.spots.forEach((x) => add(x.gives));
    } else if (s.type === "interview") {
      s.people.forEach((p) => {
        say(`  ${who(p.who)} says:`);
        (p.lines || []).forEach((l) => say(`    [${l.id}] ${l.text}`));
        (p.asks || []).forEach((a) => say(`    (ask about ${a.about}) [${a.line.id}] ${a.line.text}`));
      });
      say(`  Your answer: which line id can't be true, and which evidence id(s) prove it.`);
    } else if (s.type === "records") {
      say(`  Document: ${s.doc.title} (${s.doc.source || ""})`);
      say(`  ${s.doc.cols.join(" | ")}`);
      s.doc.rows.forEach((r, k) => say(`  row ${k + 1}: ${r.join(" | ")}`));
      say(`  Your answer: the row number.`);
      add(s.gives);
    } else if (s.type === "timeline") {
      shuffled(s.events, c.n * 7919).forEach((e) => say(`  - [${e.id}] ${e.text}`));
      say(`  Your answer: the ids in the order they happened.`);
    } else if (s.type === "deduce") {
      let txt = "";
      s.parts.forEach((p) => { txt += typeof p === "number" ? `(${p + 1}: ${s.blanks[p].options.join(" / ")})` : p; });
      say(`  ${txt}`);
      say(`  Your answer: one option per blank.`);
    } else if (s.type === "report") {
      s.parts.forEach((q, k) => say(`  Q${k + 1}. ${q.q}  Options: ${q.options.map((o, j) => `${j + 1}) ${o}`).join("  ")}`));
      say(`  Your answer: one option per question, and the evidence or findings that rule out the others.`);
    } else if (s.type === "hunch") {
      say(`  (The player guesses who planned it all. Nothing to solve here.)`);
    }
    (s.gives && s.type !== "records" ? [].concat(s.gives) : []).forEach(add);
  });
  c.steps.forEach((s) => { if (s.finding && S.findings[s.finding]) findingsSoFar.push(S.findings[s.finding]); });
});

console.log(out.join("\n"));
