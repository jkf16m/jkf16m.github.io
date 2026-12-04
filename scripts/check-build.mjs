/**
 * check-build.mjs — post-build smoke check for the prerendered output
 *
 * Guards the two delivery properties that no unit test can observe without a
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

const routes = await Promise.all([readRoute("/"), readRoute("/projects")]);

// Markers that must survive prerendering on each route.
const required = {
  "/": ["José Daniel Flores Morales", "MCP Workflows", "Skill", "Experience", "Let's build something"],
  "/projects": ["Projects", "MCP Workflows", "Terraria", "Minecraft"],
};

// Private values from ~/projects/cv/builder/base.json that must never ship.
const forbidden = ["+52 8132558175", "8132558175", "curp", "rfc"];

const titles = new Set();

for (const { route, html } of routes) {
  for (const marker of required[route]) {
    if (!html.includes(marker)) failures.push(`${route}: missing prerendered marker "${marker}"`);
  }
  for (const secret of forbidden) {
    if (html.toLowerCase().includes(secret.toLowerCase())) failures.push(`${route}: leaked private value "${secret}"`);
  }

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) failures.push(`${route}: expected exactly one <h1>, found ${h1Count}`);

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) failures.push(`${route}: missing <title>`);
  else if (titles.has(title)) failures.push(`${route}: duplicate <title> "${title}" across routes`);
  else titles.add(title);

  if (!/<html lang="[a-z-]+"/.test(html)) failures.push(`${route}: missing <html lang>`);
  if (!html.includes('classList.add("js")')) failures.push(`${route}: missing no-JS reveal guard script`);
}

if (failures.length > 0) {
  console.error("check-build: FAILED");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`check-build: ${routes.length} routes OK (content, titles, h1, privacy)`);
