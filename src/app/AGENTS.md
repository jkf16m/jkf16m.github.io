# AGENTS.md (src/app)

Application shell and client-side router.

## Responsibilities

- `App.tsx` — root component; wraps the tree in preact-iso `LocationProvider` and renders `Router`. Exports `App` only.
- `Router.tsx` — declares routes for `/` and `/projects` using `preact-iso/router` `Route` components. Shared `Nav` uses plain `<a href>` links so the prerenderer discovers routes at build time.

## Prerender contract

- `src/main.tsx` exports `async function prerender(data)` that returns the SSR HTML via `preact-iso` `prerender(<App {...data} />)`. Vite calls this for each discovered route.
- Entry script in `index.html` must carry `prerender` attribute so Vite knows to prerender: `<script type="module" src="/src/main.tsx" prerender></script>`.
- Routes must be reachable via plain `<a href>` (not `onClick` navigation) for crawl discovery; `Router.tsx` satisfies this.

## Dependencies

- `preact`, `preact-iso`, `~/styles.css` (via main.tsx), `~/features/home`, `~/features/projects`.
- Must not import from `~/content` or `~/shared` directly (only via features).
