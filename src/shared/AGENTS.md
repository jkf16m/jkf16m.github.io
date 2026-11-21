# src/shared/AGENTS.md

Presentation primitives (Hero, Link, Title, UsageSpan). This module provides reusable
visual components consumed by `src/features/` and `src/app/`. It depends only on
`~/lib/` (i18n, currency) and Preact itself.

## Rules

- Nothing here may import from `~/features/`, `~/app/`, or feature-specific code. If a component needs feature knowledge, it belongs in that feature.
- Every component in this directory needs a `.stories.tsx` file covering all variants and states (EN/ES for i18n components), previewed via `pnpm storybook` before merge.
- Exports go through `index.ts`.
