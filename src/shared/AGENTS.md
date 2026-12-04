# AGENTS.md (src/shared)

Presentation primitives — reusable, dependency-lean components used by features and pages.

## Exports (index.ts)

- `Section` — semantic `<section class="section">` with optional eyebrow/title/lede slots and `titleAs` ("h1"|"h2"|"h3"). Derives `aria-labelledby` from a stable `id` prop; no generated ids.
- `Card` — glassy panel (`.card`) with `--bg-card` background, 1px `--line` border, hover lifts border to accent at 30% opacity. Optional `onClick` makes it interactive (role="button", keyboard support). No transform bounce.
- `Tag` — mono uppercase pill (`.tag`) for stack/skill items. Uses `--font-mono`, `--bg-elev`, `--line`.
- `Reveal` — wraps children, adds `.is-in` once on first `IntersectionObserver` intersection (opacity + 12px translate, 400ms). Disabled under `prefers-reduced-motion: reduce`. SSR-safe: no `window` at module scope.
- `Seo` — sets `document.title` and meta description/OG tags in a `useEffect` guarded by `typeof document !== "undefined"`. Renders nothing.
- `ProjectCard` — displays a `Project` from `~/content/types`: name (links to first link), year, tagline, summary, stack tags, highlights, links. Featured projects get accent left border. Not a link itself.

## CSS classes (defined in src/styles.css)

- `.section` — vertical rhythm padding
- `.card` — glassy panel, hover border accent
- `.tag` — mono uppercase pill
- `.reveal` / `.is-in` — scroll-reveal animation
- `.container` — centered max-width wrapper
- `.nav`, `.nav-list` — sticky top navigation

## Rules

- Nothing in `src/shared/` imports from `~/features` or `~/app`.
- SSR/hydration safety: no generated ids at render time (use stable caller-provided `id`), no `window`/`document` access at module scope.
- All components are pure presentational; data comes from props only.
