// Verifies multi-step prototype (js/chain.js): every art asset exists on disk.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "js/chain.js"), "utf8");
const assets = [...new Set([...src.matchAll(/"(assets\/story\/[^"]+\.webp)"/g)].map((m) => m[1]))];
let bad = 0;
for (const a of assets) {
  if (!existsSync(join(root, a))) { console.log(`✗ missing asset: ${a}`); bad++; }
}
console.log(bad ? `${bad} problem(s) in js/chain.js` : `Chain prototype: ${assets.length} verified assets.`);
process.exit(bad ? 1 : 0);
