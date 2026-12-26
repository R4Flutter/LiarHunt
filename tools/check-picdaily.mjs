// Verifies "The Snap" (js/picdaily.js): 3 daily pictures × 5 lies = 15 lies,
// every scene, OG preview, suspect portrait, caught portrait exists,
// every proof coordinate stays inside (0..100%), and every quote is <= 6 words.
//   node tools/check-picdaily.mjs
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "js/picdaily.js"), "utf8");
const assets = [...new Set([...src.matchAll(/"(assets\/story\/[^"]+\.(?:webp|jpg))"/g)].map((m) => m[1]))];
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
if (proofs.length !== 15) {
  console.log(`✗ expected 15 proof hotspots (3 days × 5 lies), found ${proofs.length}`);
  bad++;
}
for (const [, x, y, r] of proofs) {
  if (+x < 0 || +x > 100 || +y < 0 || +y > 100 || +r < 4 || +r > 25) {
    console.log(`✗ invalid proof coords x=${x}, y=${y}, r=${r}`);
    bad++;
  }
}

const quotes = [...src.matchAll(/says:\s*"([^"]+)"/g)].map((m) => m[1]);
if (quotes.length !== 45) {
  console.log(`✗ expected 45 suspect quotes (15 lies × 3 faces), found ${quotes.length}`);
  bad++;
}
for (const q of quotes) {
  const wc = q.trim().split(/\s+/).length;
  if (wc > 6) {
    console.log(`✗ quote exceeds 6 words (${wc}): "${q}"`);
    bad++;
  }
}

console.log(
  bad
    ? `${bad} problem(s) in The Snap.`
    : `The Snap check passed: ${assets.length} verified assets, ${proofs.length} valid proofs, ${quotes.length} crisp quotes (<= 6 words).`
);
process.exit(bad ? 1 : 0);
