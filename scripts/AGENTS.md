# AGENTS.md (scripts)

Build-time scripts. Run via `pnpm build` (after `vite build`).

## Scripts

- `prerender-head.mjs` — rewrites per-route `<title>`, `<meta name="description">`, `<meta property="og:title">`, `<meta property="og:description">` in the prerendered HTML files under `dist/`. Reads `src/content/site-meta.json` (same source as `Seo` component). Mutates: `dist/index.html`, `dist/projects/index.html`. Runs automatically as the second step of `pnpm build`.

## Rules

- Only `prerender-head.mjs` exists currently. New scripts must be added to `package.json` `"build"` script after `vite build`.
- Scripts must not write outside `dist/` or `src/content/`.
- Node ESM only (`"type": "module"` in package.json).
