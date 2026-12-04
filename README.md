# jkf16m.github.io

Personal portfolio — Preact + prerendered static site on GitHub Pages.

## Tech Stack

- **Frontend:** Preact + TypeScript, plain CSS with design tokens, preact-iso (prerendering)
- **Build:** Vite with @preact/preset-vite
- **Deploy:** GitHub Pages (static `dist/` output)

## Project Structure

```
src/
  main.tsx              Entry point, hydration + prerender
  app/
    App.tsx             Root component, LocationProvider
    Router.tsx          Client-side routes (preact-iso)
  styles.css            Design tokens + global styles + shared utilities
  features/
    home/               Home page (hero, about, skills, featured projects, experience, contact)
    projects/           Projects page (full grid)
  shared/               Presentation primitives (Section, Card, Tag, Reveal, Seo, ProjectCard)
  content/              Content module (types + data + site-meta.json)
```

## Development

```bash
pnpm install
pnpm dev            # Vite dev server
pnpm build          # Production build to dist/ (prerenders all routes)
pnpm preview        # Preview production build locally
```

## Prerendering

Routes are discovered at build time via `<Link>` / `<a href>` elements in the Router.
The build emits real HTML for every route in `dist/`:
- `dist/index.html` — Home page
- `dist/projects/index.html` — Projects page

Per-route `<head>` metadata (title, description, Open Graph) is injected after the Vite build by `scripts/prerender-head.mjs`, using `src/content/site-meta.json` as the single source.

## Design System

Tokens defined in `src/styles.css`:
- Colors: `--bg`, `--bg-elev`, `--bg-card`, `--line`, `--text`, `--muted`, `--accent`, `--accent-2`, `--warn`
- Radius: `--radius` (14px)
- Max width: `--maxw` (1120px)
- Fonts: `--font-sans` (Inter), `--font-mono` (JetBrains Mono)

Shared CSS classes:
- `.container` — centered max-width wrapper
- `.section` — vertical rhythm padding
- `.card` — glassy panel with hover border accent
- `.tag` — mono uppercase pill
- `.reveal` / `.is-in` — scroll-reveal animation (respects `prefers-reduced-motion`)

Shared components (`src/shared/`):
- `Section` — semantic section with eyebrow/title/lede slots
- `Card` — interactive or static card
- `Tag` — stack/skill tag
- `Reveal` — one-shot intersection observer wrapper
- `Seo` — document head meta management
- `ProjectCard` — project display card

## Deployment

Push to `main` triggers GitHub Actions:
1. Checkout
2. Setup pnpm + Node 24
3. `pnpm install --frozen-lockfile`
4. `pnpm build`
5. Upload `dist/` as Pages artifact
6. Deploy to GitHub Pages

## Content

Content is sourced from CV JSONs (`~/projects/cv/builder/jsons/*.json` + `base.json`)
with a publish filter (S4): contact handles and public links only; no phone, home address,
IDs, dates of birth, salary expectations, or private application data.

Content module (`src/content/`) exports `content: SiteContent` and `site-meta.json`.
