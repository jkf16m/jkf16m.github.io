# src/features/smallprojects/8ball/AGENTS.md

Jev 8-Ball page: an interactive 3D magic 8-ball built with Three.js, hosted at
`/smallprojects/8ball`. `scene.ts` owns the WebGL scene (shell with punched
window, liquid interior, icosahedral die whose faces render either their answer
or a centered per-face number (1..20, dev design view) and is fully driven by `EightBallConfig`; it also owns the die's
per-face rotation offsets, exposed via `setFace`/`setFaceOffset`/`faceRotations`.
`tuner.tsx` is a development-only slider panel to tune the visual parameters
live; `rotator.tsx` is a second development-only panel to snap the die to any
of the 20 numbered faces, nudge its XYZ offset, and copy the rotation table as
JSON; `clipboard.ts` is the shared copy-to-clipboard fallback used by both
panels; `index.tsx` mounts everything into the DOM and is mounted as a route by
`src/app/Router.tsx`.

## Rules

- May import from `~/shared/`, `~/lib/`, and `three` only; must not import from other features or `~/app/`.
- All copy (title, prompt, answers) through i18n keys; the answer list is index-referenced (`smallprojects.8ball.answer.0..n`) so en/es stay in sync by count.
- `scene.ts` must clean up its render loop and listeners on unmount — no leaked WebGL contexts.
- `tuner.tsx` is a developer tool; new scene parameters get a slider entry in `SLIDERS` and a field in `EightBallConfig`/`DEFAULT_CONFIG`.
- `rotator.tsx` is a developer tool; it must not duplicate rotation state —
  `scene.ts` stays the single source of truth for face rotations and offsets,
  and the panel re-reads `faceRotations()` on every change.
- UI components here need `.stories.tsx` files (see root AGENTS.md); the dev
  panels (`tuner.tsx`, `rotator.tsx`) are exempt since they are never shipped.
