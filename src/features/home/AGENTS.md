# src/features/home/AGENTS.md

Home page feature: budget accordion, philosophy, workflow sections. This module
consumes components from `~/shared/`, locale state from `~/lib/i18n`, and currency
helpers from `~/lib/currency`, and is mounted as a route by `src/app/Router.tsx`.

## Rules

- May import from `~/shared/` and `~/lib/`; must not import from other feature modules or `~/app/`.
- All copy through i18n keys (`~/lib/i18n*`); currency values via `~/lib/currency` (USD 6 decimals, MXN 2 decimals).
- Every component here needs a `.stories.tsx` file (all variants, EN/ES) previewed via `pnpm storybook` before merge.
