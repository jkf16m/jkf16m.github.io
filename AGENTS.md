# AGENTS.md (root)

Portfolio site — Preact + prerendered static site on GitHub Pages.

## Module layout

Rules live in nested AGENTS.md files, one per module. Each module's AGENTS.md is
authoritative for that module; this file only holds repo-wide invariants.

- `src/app/` — application shell, LocationProvider, Router (preact-iso)
- `src/content/` — typed content (`types.ts`, `index.ts`) + `site-meta.json`
- `src/features/home/` — home page sections (hero, goals, skills, featured, experience, contact)
- `src/features/projects/` — projects page (full grid)
- `src/shared/` — presentation primitives (Section, Card, Tag, Reveal, Seo, ProjectCard)
- `scripts/prerender-head.mjs` — post-build per-route `<head>` injection
- `.github/workflows/deploy.yml` — single GitHub Pages deploy job

## Repo-wide invariants

- Every file has a declarative header comment describing its responsibilities and dependencies.
- New or modified UI components require a `.stories.tsx` file and developer approval via Storybook (`pnpm storybook`) before merging. **Currently suspended:** no Storybook dependency is installed on this branch; the requirement will be reinstated when Storybook is reintroduced.
- Use `~/` alias for `src/` imports (configured in `vite.config.ts`).
- Dark theme only; colors are CSS variables in `src/styles.css`.

## Agent infrastructure (MCP + subagents)

`.pi/mcp.json` declares the `employment` MCP server (`cv/mcp_server.py`,
dependency-free stdio JSON-RPC) exposing 10 tools for the workflow.
`.pi/agents/employment-*.md` define one subagent per step, each scoped to
its own tools:

    investigator  -> research + gap analysis      (save_research)
    interviewer   -> questions.md                 (save_questions)
    proposer      -> projects.md, ships           (mark_project_shipped, sync_site)
    cv-tailor     -> cv.json overlay + PDF        (bash: generate pipeline)
    publisher     -> publishes + verifies build   (sync_site)

After adding or changing the server or agents, run `/reload` in a live
session. The server writes only into the private cv-data repo
(path-constrained); nothing from it ever enters the public repo.
