// Checks the Daily 5 (js/daily5.js plays what js/engine.js builds from js/cases.js and js/seasons.js), D-019.
//   node tools/check-daily5.mjs      (check-all.mjs runs it)
// Builds every Daily from #1 to 30 days ahead and checks each case can be played: 3 suspects with name, role and
// words, at least 3 facts, a known mode, an answer and a proof that point at real suspects or facts.
// The cases' logic itself is checked by tools/check-cases.mjs (hand-written) and the engine's own rules.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {}, location: { search: "", hostname: "localhost", protocol: "https:" }, navigator: { userAgent: "node" }, localStorage: { getItem: () => null, setItem() {} }, console };
ctx.window.location = ctx.location;
vm.createContext(ctx);
for (const f of ["js/config.js", "js/cases.js", "js/seasons.js", "js/engine.js"]) vm.runInContext(readFileSync(join(root, f), "utf8"), ctx, { filename: f });
const WL = ctx.window.WL, CFG = ctx.window.WL_CONFIG || {};
const [a, b, c] = (CFG.launchDate || "2026-10-26").split("-").map(Number);
const d = new Date();
const today = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(a, b - 1, c)) / 864e5) + 1;
let bad = 0;
const fail = (n, k, msg) => { bad++; if (bad <= 20) console.log(`✗ Daily #${n} case ${k + 1}: ${msg}`); };
const modes = { liar: 0, honest: 0, planted: 0 };
for (let n = 1; n <= today + 30; n++) {
  let list;
  try { list = WL.buildDay(n); } catch (e) { bad++; console.log(`✗ Daily #${n}: the engine failed: ${e.message}`); continue; }
  if (!Array.isArray(list) || list.length !== 5) { fail(n, 0, "doesn't have 5 cases"); continue; }
  list.forEach((x, k) => {
    if (!x.title || !x.setup) fail(n, k, "needs a title and a setup");
    if (!Array.isArray(x.suspects) || x.suspects.length !== 3 || x.suspects.some((s) => !s.name || !s.role || !s.says)) fail(n, k, "needs 3 suspects with name, role and words");
    if (!Array.isArray(x.clues) || x.clues.length < 3) fail(n, k, "needs at least 3 facts");
    if (!(x.mode in modes)) { fail(n, k, `unknown mode ${x.mode}`); return; }
    if (n >= today) modes[x.mode]++;
    const answerMax = x.mode === "planted" ? x.clues.length : 3, proofMax = x.mode === "planted" ? 3 : x.clues.length;
    if (!(x.answer >= 0 && x.answer < answerMax)) fail(n, k, `answer ${x.answer} points nowhere`);
    [x.proof].concat(x.alt || []).forEach((set) => {
      if (!Array.isArray(set) || !set.length || set.some((i) => !(i >= 0 && i < proofMax))) fail(n, k, `proof ${JSON.stringify(set)} points nowhere`);
    });
    if (x.mode === "planted" && x.proof.length !== 1) fail(n, k, "a planted case is proved by one suspect");
    if (!x.why) fail(n, k, "needs a why");
  });
}
console.log(bad ? `${bad} problem(s) in the Daily 5.` : `Daily 5: #1 to #${today + 30} build and play (today is #${today}). Next 31 days: ${modes.liar} liar, ${modes.honest} honest, ${modes.planted} planted cases.`);
process.exit(bad ? 1 : 0);
