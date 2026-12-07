// Checks a Case Week story (js/story-*.js): every reference resolves, evidence is in the drawer before it's needed,
// answers are in range, instructions don't name the liar, answer positions are spread, and released chapters keep
// their answers.
// Run from the game folder:  node tools/check-caseweek.mjs [js/story-crown-job.js] [--today YYYY-MM-DD]
// After a chapter unseals (or after a deliberate fix to an unreleased one):  node tools/check-caseweek.mjs --lock
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const file = args.find((a) => a.endsWith(".js")) || "js/story-crown-job.js";
const ti = args.indexOf("--today");
const today = ti >= 0 ? args[ti + 1] : new Date().toISOString().slice(0, 10);

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(resolve(root, file), "utf8"), ctx, { filename: file });
const ST = ctx.window.LH_STORY;

let problems = 0, warnings = 0;
const fail = (where, msg) => { problems++; console.log(`✗ ${where}: ${msg}`); };
const warn = (where, msg) => { warnings++; console.log(`! ${where}: ${msg}`); };
const isEv = (id) => !!(ST.evidence[id] || ST.findings[id]);
const findingOf = (c) => { let f = null; c.steps.forEach((s) => { if (s.finding) f = s.finding; }); return f; };

const names = [];
Object.keys(ST.people).forEach((k) => { const n = ST.people[k].name; names.push(n, n.split(" ")[0]); });
const hasName = (t) => names.some((n) => new RegExp("\\b" + n + "\\b").test(t || ""));

const liarPos = [], blankPos = [], reportPos = [], usedFindings = {};
const lockNow = {};

ST.chapters.forEach((c, ci) => {
  const W = `ch${c.n}`;
  if (c.n !== ci + 1) fail(W, `chapter number ${c.n} out of order`);
  // Each day names the reasoning it trains (gameplay audit GP-2). Generic words only: it must not point at the liar.
  if (!c.skill || !c.skill.name || !c.skill.tip) fail(W, "chapter has no skill { name, tip }");
  else if (hasName(c.skill.name) || hasName(c.skill.tip)) fail(W, "the skill names a cast member");
  // drawer = start + found earlier in this chapter + findings of earlier chapters (js/caseweek.js evidenceFor)
  const drawer = new Set(c.start || []);
  (c.start || []).forEach((id) => { if (!isEv(id)) fail(W, `start item "${id}" doesn't exist`); });
  for (let k = 0; k < ci; k++) { const f = findingOf(ST.chapters[k]); if (f) drawer.add(f); }
  const solution = { lie: null, blanks: [], row: null, report: [] };

  c.steps.forEach((s, si) => {
    const S = `${W} step ${si + 1} (${s.type})`;
    if (s.type === "search") {
      const gives = s.spots.filter((x) => x.gives);
      if (!gives.length) fail(S, "no spot gives evidence");
      gives.forEach((x) => { if (!ST.evidence[x.gives]) fail(S, `spot gives unknown "${x.gives}"`); });
      gives.forEach((x) => drawer.add(x.gives));
      if (s.img === undefined) fail(S, "no image");
    } else if (s.type === "records") {
      if (!(s.answer >= 0 && s.answer < s.doc.rows.length)) fail(S, "answer row out of range");
      if (!ST.evidence[s.gives]) fail(S, `gives unknown "${s.gives}"`);
      drawer.add(s.gives);
      solution.row = s.doc.rows[s.answer];
    } else if (s.type === "interview") {
      if (hasName(s.ask)) fail(S, `instruction names a person: "${s.ask}"`);
      const who = s.people.map((p) => p.who);
      who.forEach((w) => { if (!ST.people[w]) fail(S, `unknown person "${w}"`); });
      s.people.forEach((p) => p.asks.forEach((a) => {
        if (!isEv(a.about)) fail(S, `${p.who} ask about unknown "${a.about}"`);
        else if (!drawer.has(a.about)) fail(S, `${p.who} ask about "${a.about}" can't be unlocked: it isn't in the drawer yet`);
      }));
      const lie = s.lie, liar = s.people.find((p) => p.who === lie.who);
      if (!liar) fail(S, `liar "${lie.who}" isn't in this interview`);
      else if (![...liar.lines, ...liar.asks.map((a) => a.line)].some((l) => l.id === lie.line)) fail(S, `lie line "${lie.line}" isn't one of ${lie.who}'s lines`);
      const ids = s.people.flatMap((p) => [...p.lines, ...p.asks.map((a) => a.line)].map((l) => l.id));
      if (new Set(ids).size !== ids.length) fail(S, "two statements share an id");
      lie.proof.forEach((x) => { if (!isEv(x)) fail(S, `proof "${x}" doesn't exist`); else if (!drawer.has(x)) fail(S, `proof "${x}" isn't in the drawer at this step`); });
      if (!s.confession || !s.why) fail(S, "missing confession or why");
      liarPos.push(who.indexOf(lie.who));
      solution.lie = [lie.who, lie.line, [...lie.proof].sort()];
    } else if (s.type === "deduce") {
      s.blanks.forEach((b, k) => {
        if (!(b.answer >= 0 && b.answer < b.options.length)) fail(S, `blank ${k + 1} answer out of range`);
        if (new Set(b.options).size !== b.options.length) fail(S, `blank ${k + 1} repeats an option`);
        blankPos.push(b.answer); solution.blanks.push(b.options[b.answer]);
      });
      const refs = s.parts.filter((x) => typeof x === "number");
      if (refs.length !== s.blanks.length || refs.some((x, k) => x !== k)) fail(S, "parts don't reference blanks 0..n in order");
      if (!ST.findings[s.finding]) fail(S, `finding "${s.finding}" doesn't exist`);
      else if (usedFindings[s.finding]) fail(S, `finding "${s.finding}" already used in ch${usedFindings[s.finding]}`);
      else usedFindings[s.finding] = c.n;
    } else if (s.type === "timeline") {
      const ev = s.events.map((e) => e.id);
      if (s.order.length !== ev.length || s.order.some((id) => ev.indexOf(id) < 0)) fail(S, "order doesn't match the events");
    } else if (s.type === "report") {
      s.parts.forEach((q, k) => {
        if (!(q.answer >= 0 && q.answer < q.options.length)) fail(S, `question ${k + 1} answer out of range`);
        if (q.options.length < 4) warn(S, `question ${k + 1} has only ${q.options.length} options`);
        if (!q.clue || !isEv(q.clue)) fail(S, `question ${k + 1} has no valid clue for the magnifier`);
        else if (!drawer.has(q.clue)) fail(S, `question ${k + 1} clue "${q.clue}" isn't in the drawer`);
        reportPos.push(q.answer); solution.report.push(q.options[q.answer]);
      });
      const m = ST.people[s.mastermind];
      if (!m) fail(S, `mastermind "${s.mastermind}" unknown`);
      else {
        const q1 = s.parts[0];
        if (q1.options[q1.answer] !== m.name) fail(S, "question 1's answer isn't the mastermind");
        const everyone = Object.values(ST.people).map((p) => p.name);
        const missing = everyone.filter((nm) => q1.options.indexOf(nm) < 0 && nm !== m.name);
        if (missing.length > 1) warn(S, `"who planned it" leaves out ${missing.join(", ")}`);
      }
      if (!s.epilogue || !s.summary) fail(S, "missing epilogue or summary");
      // The case-closed panel's two story lines (where and when the epilogue happens, what the planner did).
      if (!s.epilogueTag || !s.plannerLabel) fail(S, "missing epilogueTag or plannerLabel for the case-closed panel");
    } else if (s.type !== "hunch") fail(S, "unknown step type");
  });
  (c.timeline || []).forEach((t) => { if (!/^\d\d:\d\d$/.test(t[0])) fail(W, `timeline time "${t[0]}" isn't HH:MM`); });
  if (c.date <= today) lockNow[c.n] = createHash("sha1").update(JSON.stringify(solution)).digest("hex").slice(0, 12);
});

// Fair play: no fixed spot for the answer (CQ-5 of the 2026-11-27 case audit).
const count = (arr) => arr.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
const lp = count(liarPos);
if (Object.values(lp).some((v) => v > Math.ceil(liarPos.length / 2))) fail("story", `the liar sits in the same place too often: ${JSON.stringify(lp)} (0 = first listed)`);
const bp = count(blankPos);
if (Object.keys(bp).length < 3) fail("story", `write-up answers never use some positions: ${JSON.stringify(bp)}`);
if (Object.values(bp).some((v) => v > blankPos.length * 0.6)) fail("story", `one write-up option position is right too often: ${JSON.stringify(bp)}`);
if (reportPos.length && new Set(reportPos).size < 3) fail("story", `final report answers sit in too few positions: ${reportPos.join(",")}`);

// Released chapters keep their answers.
const lockFile = join(root, "tools", `caseweek-lock-${ST.id}.json`);
if (args.includes("--lock")) {
  writeFileSync(lockFile, JSON.stringify(lockNow, null, 1) + "\n");
  console.log(`Locked the answers of ${Object.keys(lockNow).length} released chapter(s) in tools/caseweek-lock-${ST.id}.json.`);
} else if (existsSync(lockFile)) {
  const old = JSON.parse(readFileSync(lockFile, "utf8"));
  Object.keys(old).forEach((n) => { if (lockNow[n] && lockNow[n] !== old[n]) fail(`ch${n}`, "a released chapter's answers changed"); });
}

// Release wiring (2026-11-27 technical audit T-7, S-1). A new story = a story file + an art folder + these edits:
//   index.html  the story's <script> tag, the two cover preloads, title / description / og tags
//   sw.js       the story file and its logo in CORE, and a new CACHE name
// This catches a forgotten edit before players see it.
{
  const W = "release";
  const src = readFileSync(resolve(root, file), "utf8");
  if (/what really happened/i.test(src)) fail(W, "the story file ships its own solution: keep it in docs/design/case-week/, not in the served file");
  ["titleLines", "lineupIntro"].forEach((k) => { if (!ST[k]) fail(W, `story has no ${k}`); });
  if (!ST.cover || !ST.cover.wide || !ST.cover.tall || !ST.cover.alt) fail(W, "story cover needs wide, tall and alt");
  if (!ST.closed || !ST.closed.img || !ST.closed.alt) fail(W, "story needs closed: { img, alt } for the case-closed panel");
  (ST.night || []).forEach((t) => { if (!/^\d\d:\d\d$/.test(t[0])) fail(W, `night time "${t[0]}" isn't HH:MM`); });

  // Every image the game asks for exists, full size and -sm.
  const pics = new Set(["logo", ST.cover.wide, ST.cover.tall, ST.closed && ST.closed.img]);
  Object.values(ST.people).forEach((p) => { pics.add(p.img); pics.add(p.caught); });
  Object.values(ST.evidence).forEach((e) => { if (e.img) pics.add(e.img); });
  ST.chapters.forEach((c) => c.steps.forEach((s) => { if (s.img) pics.add(s.img); }));
  pics.forEach((n) => { if (!n) return; ["", "-sm"].forEach((sz) => { const f = `${ST.art}${n}${sz}.webp`; if (!existsSync(join(root, f))) fail(W, `missing image ${f}`); }); });

  const rel = file.replace(/\\/g, "/").replace(/^\.\//, "");
  const html = readFileSync(join(root, "index.html"), "utf8"), sw = readFileSync(join(root, "sw.js"), "utf8");
  if (html.includes(`src="${rel}"`)) {
    const others = [...html.matchAll(/src="(js\/story-[^"]+\.js)"/g)].map((m) => m[1]).filter((f) => f !== rel);
    if (others.length) fail(W, `index.html also loads ${others.join(", ")}`);
    const folders = new Set([...html.matchAll(/assets\/story\/([^/"]+)\//g)].map((m) => m[1]));
    const mine = ST.art.replace(/^assets\/story\//, "").replace(/\/$/, "");
    folders.forEach((f) => { if (f !== mine) fail(W, `index.html still points at assets/story/${f}/ (preload or og image)`); });
    [ST.cover.tall, ST.cover.wide].forEach((n) => { if (!html.includes(`${ST.art}${n}.webp`) || !html.includes(`${ST.art}${n}-sm.webp`)) fail(W, `index.html preload doesn't name ${n} and ${n}-sm`); });
    if (!sw.includes(`"${rel}"`)) fail(W, `sw.js CORE doesn't list ${rel}`);
    if (!sw.includes(`"${ST.art}logo-sm.webp"`)) fail(W, `sw.js CORE doesn't list ${ST.art}logo-sm.webp`);
    if (!html.includes(ST.title)) warn(W, `index.html <title>/og tags don't mention "${ST.title}"`);
  } else warn(W, `index.html doesn't load ${rel}: release wiring not checked (fine for a story that isn't live yet)`);
  // The library (R-1): every story stays playable at /?case=<id> once the next one takes the home page.
  const libFile = join(root, "js", "library.js");
  if (!existsSync(libFile)) fail(W, "js/library.js is missing");
  else {
    const lctx = { window: {} }; vm.createContext(lctx); vm.runInContext(readFileSync(libFile, "utf8"), lctx, { filename: "js/library.js" });
    const lib = lctx.window.LH_LIBRARY || [];
    const ids = lib.map((e) => e.id);
    if (new Set(ids).size !== ids.length) fail(W, "js/library.js lists a story twice");
    if (ids.indexOf(ST.id) < 0) fail(W, `js/library.js has no entry for "${ST.id}": it would vanish when the next story ships`);
    lib.forEach((e) => {
      const L = `library ${e.id}`;
      if (!e.file || !existsSync(join(root, e.file))) { fail(L, `story file ${e.file} is missing (keep old story files)`); return; }
      const sctx = { window: {} }; vm.createContext(sctx); vm.runInContext(readFileSync(join(root, e.file), "utf8"), sctx, { filename: e.file });
      const S2 = sctx.window.LH_STORY;
      if (!S2 || S2.id !== e.id) fail(L, `${e.file} defines story "${S2 && S2.id}", not "${e.id}"`);
      else if (S2.chapters.length !== e.chapters) fail(L, `says ${e.chapters} chapters, the story has ${S2.chapters.length}`);
      if (!e.art || !existsSync(join(root, `${e.art}${e.thumb}-sm.webp`))) fail(L, `thumbnail ${e.art}${e.thumb}-sm.webp is missing`);
      ["title", "tag", "ran", "hook"].forEach((k) => { if (!e[k]) fail(L, `entry has no ${k}`); });
    });
    if (html.includes(`src="${rel}"`)) {
      const a = html.indexOf('src="js/library.js"'), b = html.indexOf('src="js/caseweek.js"');
      if (a < 0 || a > b) fail(W, "index.html must load js/library.js before js/caseweek.js");
      if (!sw.includes('"js/library.js"')) fail(W, "sw.js CORE doesn't list js/library.js");
    }
  }
  const ign = existsSync(join(root, ".assetsignore")) ? readFileSync(join(root, ".assetsignore"), "utf8") : "";
  if (!/^\/tools\/\*$/m.test(ign)) fail(W, ".assetsignore no longer keeps tools/ (story fixtures, admin desk) off the live site");
}

console.log(`${ST.title}: ${ST.chapters.length} chapters. Liar positions ${liarPos.map((x) => x + 1).join(",")}; write-up answer positions ${JSON.stringify(bp)}; report answers ${reportPos.join(",")}.`);
console.log(problems ? `${problems} problem(s), ${warnings} warning(s).` : `All checks passed${warnings ? `, ${warnings} warning(s)` : ""}.`);
process.exit(problems ? 1 : 0);
