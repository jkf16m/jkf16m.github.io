/**
 * prerender-head.mjs — post-build per-route <head> injection
 *
 * Vite prerenders one HTML file per route from a single index.html template, so
 * every route would ship the same <title>/description. This step rewrites those
 * tags per route using src/content/site-meta.json, the same source the client-side
 * Seo component reads.
 * Dependencies: node:fs/promises, node:path
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
const meta = JSON.parse(await readFile(join(root, "src/content/site-meta.json"), "utf8"));

/** @param {string} route */
function routeFile(route) {
  return route === "/" ? join(dist, "index.html") : join(dist, route.slice(1), "index.html");
}

/** @param {string} html @param {string} attr @param {string} key @param {string} value */
function setMeta(html, attr, key, value) {
  const pattern = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  return html.replace(pattern, `$1${value}$2`);
}

let updated = 0;
for (const [route, entry] of Object.entries(meta)) {
  let html;
  try {
    html = await readFile(routeFile(route), "utf8");
  } catch {
    console.warn(`prerender-head: no prerendered HTML for ${route}, skipped`);
    continue;
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${entry.title}</title>`);
  html = setMeta(html, "name", "description", entry.description);
  html = setMeta(html, "property", "og:title", entry.title);
  html = setMeta(html, "property", "og:description", entry.description);

  await writeFile(routeFile(route), html);
  updated += 1;
}

console.log(`prerender-head: injected per-route head meta for ${updated} route(s)`);
