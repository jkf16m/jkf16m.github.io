# AGENTS.md (src/content)

Content module — single source of truth for all publishable site data.

## What this module is

- `types.ts` — TypeScript interfaces for `LinkItem`, `SkillGroup`, `Project`, `Role`, `Profile`, `SiteContent`. Leaf types; no dependencies.
- `index.ts` — exports `const content: SiteContent` with all data extracted from the canonical CV (`~/projects/cv/builder/jsons/*.json` + `base.json`) with the S4 publish filter applied.
- `site-meta.json` — per-route SEO metadata (`title`, `description`) for `/` and `/projects`. Single source for both `Seo` component (client) and `scripts/prerender-head.mjs` (build-time HTML rewrite).

## Source data & publish filter (S4)

The only permitted source is `base.json` in the private CV repo (`~/projects/cv/builder/base.json` plus `jsons/*.json`). The hard publish filter removes:

- Phone numbers, street addresses
- Application overlays (private job-application data)
- Any `$comment` fields
- `remarks[].id` (internal identifiers)

Only contact handles and public links (GitHub, LinkedIn, email, site) are published.

## site-meta.json contract

```json
{
  "/": { "title": "...", "description": "..." },
  "/projects": { "title": "...", "description": "..." }
}
```

- Keys are route paths exactly as declared in `Router.tsx`.
- Both `Seo` (client hydration) and `scripts/prerender-head.mjs` (post-build) read this file.
- Changing routes requires updating both `Router.tsx` and `site-meta.json`.

## Dependencies

- `types.ts`: none.
- `index.ts`: `~/content/types`.
- `site-meta.json`: plain JSON, no imports.
