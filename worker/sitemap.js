/* The live sitemap (https://liarhunt.com/sitemap.xml) and the daily IndexNow list, made from worker/pages.json.
   Nothing here is written by hand: tools/build-sitemap.mjs finds the pages and dates them, and wrangler runs it before
   every deploy. A page marked daily (the home page) really does change every day at midnight UTC, so its date is today's.
   Google ignores <changefreq> and <priority>, and stops trusting <lastmod> when it isn't true, so only true dates go out. */
export const SITE = "https://liarhunt.com";
const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);
// A page built in India can carry tomorrow's date by the UTC clock: never send a date from the future.
const dateOf = (p, today) => (p.daily || p.mod > today ? today : p.mod);

export function sitemapXml(pages, today) {
  const rows = pages.map((p) => `  <url><loc>${x(SITE + p.path)}</loc><lastmod>${dateOf(p, today)}</lastmod>${(p.img || []).map((i) => `<image:image><image:loc>${x(SITE + i)}</image:loc></image:image>`).join("")}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join("\n")}\n</urlset>\n`;
}
// Pages that changed today or yesterday: what the daily IndexNow message tells Bing (which also feeds ChatGPT search).
export function freshPages(pages, today) {
  const y = utcDay(Date.parse(today) - 864e5);
  return pages.filter((p) => dateOf(p, today) >= y).map((p) => SITE + p.path);
}
