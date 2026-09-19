# jkf16m.github.io

Personal portfolio and LLM spending transparency dashboard.

## Tech Stack

- **Frontend:** Preact + TypeScript, Tailwind CSS v4, preact-iso (SSR/prerendering)
- **Backend:** Cloudflare Worker (proxies OpenRouter API)
- **Deploy:** GitHub Pages (frontend) + Cloudflare (worker)
- **Build:** Vite

## Project Structure

```
src/
  main.tsx          Entry point, hydration + prerender
  App.tsx           Root component, i18n provider
  Router.tsx        Client-side routes (preact-iso)
  styles.css        Tailwind theme + global styles
  home/             Landing page section
  lib/              Utilities (i18n, api client, currency)
  shared/           Reusable UI components (Hero, Link, Title)

worker/
  index.ts          Cloudflare Worker — OpenRouter API proxy
  wrangler.toml     Worker config + rate limiting

static/             Static assets (favicon)
```

## Development

```bash
pnpm install
pnpm dev            # Vite dev server
pnpm build          # Production build to dist/
```

## Worker

```bash
cd worker
npx wrangler dev    # Local worker on :8787
npx wrangler deploy # Deploy to Cloudflare
```

## i18n

English (default) and Spanish. Language stored in localStorage, toggled via currency label (USD → EN, MXN → ES).

## Deployment

Push to `main` triggers GitHub Actions:
- Frontend → GitHub Pages
- Worker → Cloudflare Workers
