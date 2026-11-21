# src/app/AGENTS.md

Application shell. This module owns `App.tsx` (locale state, i18n context provider),
`Router.tsx` (routes), and `main.tsx` (hydrate/prerender entry referenced by `index.html`).
It mounts routes from `~/features/` and wires locale state from `~/lib/i18n`.

## Rules

- Keep this module thin: composition and provider wiring only; page content belongs in `~/features/`.
- Routes import pages via the `~/features/` alias.
- This module renders UI, so Storybook story rules for components apply (see root AGENTS.md).
