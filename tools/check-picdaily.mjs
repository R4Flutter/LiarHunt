// Verifies Picture Daily 5 (js/picdaily.js): every scene, suspect portrait, caught portrait,
// and proof hotspot exists and stays inside the frame (0..100%).
//   node tools/check-picdaily.mjs
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "js/picdaily.js"), "utf8");
const assets = [...new Set([...src.matchAll(/"(assets\/story\/[^"]+\.webp)"/g)].map((m) => m[1]))];
let bad = 0;

if (assets.length < 15) {
  console.log(`✗ expected >= 15 art references in js/picdaily.js, found ${assets.length}`);
  bad++;
}
for (const a of assets) {
  if (!existsSync(join(root, a))) {
    console.log(`✗ missing asset: ${a}`);
    bad++;
  }
}

const proofs = [...src.matchAll(/proof:\s*\{\s*x:\s*(\d+),\s*y:\s*(\d+),\s*r:\s*(\d+)/g)];
if (proofs.length < 10) {
  console.log(`✗ expected >= 10 proof hotspots, found ${proofs.length}`);
  bad++;
}
for (const [, x, y, r] of proofs) {
  if (+x < 0 || +x > 100 || +y < 0 || +y > 100 || +r < 4 || +r > 25) {
    console.log(`✗ invalid proof coords x=${x}, y=${y}, r=${r}`);
    bad++;
  }
}

console.log(bad ? `${bad} problem(s) in Picture Daily 5.` : `Picture Daily 5: ${assets.length} verified assets, ${proofs.length} valid proof hotspots.`);
process.exit(bad ? 1 : 0);
