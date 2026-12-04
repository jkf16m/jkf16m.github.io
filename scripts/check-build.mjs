/**
 * check-build.mjs — post-build smoke check for the prerendered output
 *
 * Guards the delivery properties that no unit test can observe without a
 * browser: every route shipped real prerendered content, and no private CV data
 * leaked into the public HTML. Runs inside `pnpm build` after prerender-head.mjs.
 * Dependencies: node:fs/promises, node:path
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const failures = [];

/** @param {string} route */
async function readRoute(route) {
  const file = route === "/" ? join(dist, "index.html") : join(dist, route.slice(1), "index.html");
  return { route, html: await readFile(file, "utf8") };
}

const siteMeta = JSON.parse(await readFile(join(process.cwd(), "src/content/site-meta.json"), "utf8"));
const routes = Object.keys(siteMeta);

const routeHtml = await Promise.all(routes.map(readRoute));

// Private values from ~/projects/cv/builder/base.json that must never ship.
const forbidden = ["+52 8132558175", "8132558175", "curp", "rfc"];

const titles = new Set();

for (const { route, html } of routeHtml) {
  // Use the route's own title text as the generic content marker
  const title = siteMeta[route].title;
  if (!html.includes(title)) failures.push(`${route}: missing prerendered marker "${title}"`);

  for (const secret of forbidden) {
    if (html.toLowerCase().includes(secret.toLowerCase())) failures.push(`${route}: leaked private value "${secret}"`);
  }

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) failures.push(`${route}: expected exactly one <h1>, found ${h1Count}`);

  const titleMatch = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!titleMatch) failures.push(`${route}: missing <title>`);
  else if (titles.has(titleMatch)) failures.push(`${route}: duplicate <title> "${titleMatch}" across routes`);
  else titles.add(titleMatch);

  if (!/<html lang="[a-z-]+"/.test(html)) failures.push(`${route}: missing <html lang>`);
  if (!html.includes('classList.add("js")')) failures.push(`${route}: missing no-JS reveal guard script`);
}

if (failures.length > 0) {
  console.error("check-build: FAILED");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`check-build: ${routeHtml.length} routes OK (content, titles, h1, privacy)`);