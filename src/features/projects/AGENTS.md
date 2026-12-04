# AGENTS.md (src/features/projects)

Projects page (`/projects`) — full responsive grid of all public projects.

## Components

- `index.tsx` — `ProjectsPage` component. Owns the route `h1` via `Section titleAs="h1"`. Injects `Seo` from `site-meta.json["/projects"]`. Renders a back link (`← Back to home`), then a flat grid of every project in `content.projects` (newest data first) wrapped in `Reveal`, each as `<article>` containing `ProjectCard`. Footer link to GitHub.

## Page styles

- `projects.css` — responsive grid (1/2/3 columns), year group heading styles (not currently used but reserved), project card overrides for grid context (full height, featured left border). Uses design tokens from `src/styles.css`. No horizontal scroll down to 360px.

## Data dependencies

- `~/content` (`content`, `site-meta.json`)
- `~/shared` (`Section`, `Reveal`, `Seo`, `ProjectCard`)

## Rules

- Page owns the document `h1` (`Section titleAs="h1"` with `eyebrow="Portfolio"`).
- Grid is flat (no year grouping in current data); `projects.css` reserves `.projects-year-group` styles for future use.
- CSS lives beside the page (`projects.css`), imported by `index.tsx`.
