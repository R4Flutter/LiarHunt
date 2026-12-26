// Every check a push must pass, in one command:  node tools/check-all.mjs
// 1. tools/check-site.mjs      search engines and broken links (sitemap, redirects, home title, canonical, 404s)
// 2. tools/check-caseweek.mjs  the live story (the one index.html loads), with its release wiring
// 3. tools/check-caseweek.mjs  every past story in js/library.js still plays (and its released answers never changed)
// 4. tools/check-daily5.mjs    every Daily 5 up to 30 days ahead builds and can be played
// GitHub runs this on every push and pull request (.github/workflows/checks.yml). Exit code 1 = don't ship.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
function run(label, args) {
  console.log(`\n=== ${label}`);
  const r = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit" });
  if (r.status !== 0) { failed++; console.log(`>>> FAILED: ${label}`); }
}

run("Site (search engines, links)", ["tools/check-site.mjs"]);

const html = readFileSync(join(root, "index.html"), "utf8");
const live = [...html.matchAll(/src="(js\/story-[^"]+\.js)"/g)].map((m) => m[1]);
// The Snap is the home page since 27 December 2026 (D-021): index.html names no story file, and the earlier stories are checked as past ones.
if (live.length > 1) { failed++; console.log(`\n>>> FAILED: index.html must load at most one story file, it loads ${live.length}: ${live.join(", ")}`); }
run("The Snap (home page and daily pictures)", ["tools/check-picdaily.mjs"]);
live.forEach((f) => run(`Live story ${f}`, ["tools/check-caseweek.mjs", f]));

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(root, "js", "library.js"), "utf8"), ctx);
(ctx.window.LH_LIBRARY || []).filter((e) => live.indexOf(e.file) < 0).forEach((e) => run(`Past story ${e.file}`, ["tools/check-caseweek.mjs", e.file]));

run("Daily 5", ["tools/check-daily5.mjs"]);

console.log(failed ? `\n${failed} check(s) failed. Don't push or merge until they pass.` : "\nAll checks passed. Safe to ship.");
process.exit(failed ? 1 : 0);
