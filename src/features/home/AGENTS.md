# AGENTS.md (src/features/home)

Home page (`/`) — hero, about/goals, skills, featured projects, experience, contact.

## Sections (components)

- `Hero.tsx` — name, headline, location, summary, CTAs (projects, GitHub, email), status line (current role), stat strip (roles, skill categories, projects count). Wrapped in `Section` + `Reveal`.
- `Goals.tsx` — `profile.goals` as 2×2 bento grid of `Card`s with numeric index markers and derived supporting lines. Wrapped in `Section` + `Reveal`.
- `Skills.tsx` — `skills` groups as responsive grid of `Card`s with `Tag` items. Wrapped in `Section` + `Reveal`.
- `Experience.tsx` — `roles` as vertical timeline (period in mono, title, company, location, summary, achievement bullets with metrics). Wrapped in `Section` + `Reveal`.
- `Contact.tsx` — centered closing block with filtered public links (GitHub, LinkedIn, email). Wrapped in `Section` + `Reveal`.
- `index.tsx` — composes all sections, injects `Seo` from `site-meta.json["/"]`, renders featured projects (top 3 by `featured` flag) via `ProjectCard`, links to `/projects`.

## Page styles

- `home.css` — section-specific layout for all sections above. Responsive down to 360px, no horizontal scroll. Uses design tokens from `src/styles.css`.

## Data dependencies

- `~/content` (`content`, `site-meta.json`)
- `~/shared` (`Section`, `Card`, `Tag`, `Reveal`, `Seo`, `ProjectCard`)

## Rules

- Page owns the document `h1` (in `Hero.tsx` via `Section titleAs="h1"`).
- All copy and data derived from `content`; no hardcoded strings.
- CSS lives beside the page (`home.css`), imported by `index.tsx`.
