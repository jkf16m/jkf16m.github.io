# src/features/projects/AGENTS.md

Project case studies feature: detailed, narrative write-ups (problem → approach →
result) for the projects listed in `src/features/smallprojects/`. This module is
mounted at `/projects` by `src/app/Router.tsx` and consumes i18n from `~/lib/i18n`.

## Rules

- May import from `~/shared/` and `~/lib/` only; must not import from other feature modules or `~/app/`.
- All copy through i18n keys (`~/lib/i18n*`); keep en/es in sync.
- Case-study entries live in `CASE_STUDIES` in `index.tsx`; add a case study by appending an entry plus its title/description/problem/approach/result keys to both locale files.
- Status values are constrained (`live` | `in-progress` | `planned`) and map to i18n label keys.
- UI components here need `.stories.tsx` files (see root AGENTS.md).
