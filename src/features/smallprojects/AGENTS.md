# src/features/smallprojects/AGENTS.md

Small-projects index page. This module lists individual project subfolders (one
folder per project, e.g. `8ball/`) and is mounted as a route by `src/app/Router.tsx`.
It consumes primitives from `~/shared/` and i18n from `~/lib/i18n`.

## Rules

- One subfolder per project, each with its own `index.tsx`; project pages must not import from `~/features/home/` or other projects.
- May import from `~/shared/` and `~/lib/` only.
- All copy through i18n keys; project entries follow the existing title/description key pattern (`smallprojects.<name>.*`).
- UI components here need `.stories.tsx` files (see root AGENTS.md).
