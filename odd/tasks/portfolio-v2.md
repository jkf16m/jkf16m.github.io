# Portfolio v2 — full rebuild on a new branch

Branch `feat/portfolio-v2`. New Preact + prerendered static site for GitHub Pages (user site `jkf16m.github.io`, base path `/`). Old site (Cloudflare worker, Three.js, Tailwind, motion) is replaced from scratch.

## Specs

S1. New branch, clean start. Site is rebuilt from scratch on `feat/portfolio-v2`; the previous app tree is not carried over.
S2. Static + prerendered. Vite + Preact + `preact-iso` router, `@preact/preset-vite` prerendering enabled; the build emits real HTML for every route in `dist/`.
S3. GitHub Pages deploy. `.github/workflows/deploy.yml` builds and publishes `dist/` via `actions/deploy-pages`. No Cloudflare/worker job, no wrangler, no server dependency.
S4. Content comes from the CV JSONs (`~/projects/cv/builder/jsons`, plus `base.json`), but not everything is published: "you don't publish everything". Contact handles and public links only; no phone, home address, IDs, dates of birth, salary expectations, or private application data.
S5. Portfolio must present projects, goals and skills: a hero with name/headline, an about/goals block, a grouped skills block, work experience, and project case cards with stack + highlights.
S6. Visual direction: "flashy, but not full of useless animations, just a modern website." Dark editorial layout, high-contrast type, gradient accent, hairline borders, bento/grid composition, at most one scroll-reveal animation gate (honoring `prefers-reduced-motion`). No carousels, parallax, cursor followers, or per-element choreography.
S7. Preact only. Dependencies limited to `preact` and `preact-iso`; plain CSS with design tokens (no Tailwind, no Three.js, no motion library).
S8. Zero-dependency source hygiene: every file carries a declarative header comment naming its responsibilities and dependencies; `~/` alias resolves to `src/`.

## Design system (authoritative for all writers)

Tokens live in `src/styles.css` `:root`:

```
--bg:#07080a  --bg-elev:#0d0f13  --bg-card:#11141a  --line:#1e242d
--text:#e9ecef  --muted:#98a2b3  --accent:#6ee7b7  --accent-2:#7dd3fc  --warn:#fbbf24
--radius:14px  --maxw:1120px
--font-sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace
```

Shared layout primitives (implemented in `src/shared/`, used by pages):

- `Section` — `<section class="section">` with optional eyebrow/title/lede slot layout.
- `Card` — `class="card"` glassy panel: `--bg-card`, 1px `--line`, radius, hover lifts border to accent at 30% opacity, no transform bounce.
- `Tag` — mono uppercase pill for stack items.
- `Reveal` — wraps children, adds `.is-in` once on first intersection; the only animation in the site (opacity + 12px translate, 400ms). Disabled under `prefers-reduced-motion: reduce`.
- `Section`/`Card`/`Tag`/`Reveal` are exported from `src/shared/index.ts`.

## Content module API (authoritative, fixed before parallel writes)

`src/content/types.ts`:

```ts
export interface LinkItem { label: string; href: string; kind: "github" | "linkedin" | "email" | "site" | "other" }
export interface SkillGroup { title: string; items: string[] }
export interface Project {
  id: string; name: string; tagline: string; summary: string;
  stack: string[]; highlights: string[]; links: LinkItem[];
  year?: string; featured?: boolean;
}
export interface Role {
  company: string; title: string; period: string; location?: string;
  summary: string; achievements: string[];
}
export interface Profile {
  name: string; headline: string; location: string;
  summary: string; goals: string[]; links: LinkItem[];
}
export interface SiteContent { profile: Profile; skills: SkillGroup[]; projects: Project[]; roles: Role[] }
```

`src/content/index.ts` exports `const content: SiteContent`.

## Routes

- `/` — hero, about/goals, skills, featured projects (top 3 by `featured`), experience, contact. Prerendered static HTML.
- `/projects` — full project grid, same cards, grouped by year descending.

## Tasks

| ID | Task | Specs | Route | Commit |
| --- | --- | --- | --- | --- |
| T1 | Scaffold: branch tree, deps (`preact`, `preact-iso` only), vite prerender config, `index.html`, `main.tsx`, `App.tsx` shell + router, `styles.css` tokens, deploy workflow, remove old worker/tailwind/three tree | S1,S2,S3,S7,S8 | writer | `00cf139` |
| T2 | Content module: types + `content` data extracted from CV JSONs with the S4 publish filter | S4,S5 | writer | `00cf139` |
| T3 | Home page: hero, about/goals, skills, featured projects, experience, contact sections | S5,S6 | writer | `00cf139` |
| T4 | Projects page: full grid + project card component | S5,S6 | writer | `00cf139` |
| T5 | Verify: `pnpm build` green, prerendered HTML contains real content per route, no console-visible hydration mismatch, perf sanity (< 40KB JS gzip on `/`) | S2,S7 | verify | `00cf139` |
| T6 | README + AGENTS.md module map refresh | S8 | parent | `00cf139` |
| T7 | Post-build head injection + privacy/content smoke check, wired into `pnpm build` | S2,S3,S4 | parent | `00cf139` |
| T8 | Retired Cloudflare worker sources removed from the tree | S3 | parent | `1122157` |

## Log

L1 (user, verbatim): "I need you to make a new git branch for this portfolio project, a completely new site from scratch, using github pages, you can check more information about my data in ~/projects/cv/builder/cvs, a bunch of jsons with my data, but you don't publish everything. prepare the portfolio project, my goals, skills... make this portfolio flashy, but not full of useless animations, just a modern website. use subagents strongly, for each task step, to save for tokens as much as possible. So, create the new branch as I told you, and make the github page site from scratch, using preact and prerendering"

L2: The cited data path `~/projects/cv/builder/cvs` does not exist; CV data lives in `~/projects/cv/builder/jsons/*.json` plus `~/projects/cv/builder/base.json`. Content work targets those.

L3 (user, choice UI): uncommitted hero-redesign WIP on `main` discarded before branching — "Discard the WIP". Branch `feat/portfolio-v2` created from `main`.

L4: Storybook `.stories.tsx` requirement from the root AGENTS.md is deferred for this rebuild (no Storybook dependency added); reported as a known deviation, not silently dropped.

L5: Identity resolved by the user: the public name is "José Daniel Flores Morales" (option "José Daniel Flores Morales (from the CV)"). The previous site's `Jekabs F.` branding survives nowhere.

L6: Integration defects found after the parallel writers and fixed by the parent: `Section` generated its title id with `Math.random()` (hydration mismatch) — now derived from the caller id; `.reveal` hid content without JS — now gated behind a `.js` class set by an inline head script; the content writer had invented project years absent from `base.json` — removed; the projects page had no `h1` and skipped to `h3` — `Section.titleAs` and `ProjectCard.nameAs` added; external project name links and the projects footer link lacked `rel`; `Contact` rendered two consecutive `h2`; `prerender-head.mjs` missed meta tags because the template writes `content="…" />` with a trailing space — regex relaxed and wired into `pnpm build`.

L7: Native review of this candidate could not run: `gentle_review inspect` returned a provider stop with `managed_assets_outdated`, whose only continuation is `gentle-ai sync --agent pi` (harness maintenance outside the repo). The provider projection was also the whole `origin/main..HEAD` divergence (cv/, worker, .pi/ from earlier commits), not this feature. Review left unrun and reported; no sync or reset performed without explicit authorization.

L8: Delivery state: work committed on `feat/portfolio-v2` (`00cf139`, `1122157`). Push, PR and merge remain the user's decisions. Local-only leftovers intentionally not committed: `PLAN.md`, five prior `odd/tasks/*.md` files, and `worker/.dev.vars` plus `worker/.wrangler/**` (the old worker's local secrets/cache directory — recommended for deletion by the user).

L9 (user): "for terraria parry mod, check in eithe rm yprivate or public repositories, which one is it. also, check out my steam page, check and search parry mod terraria reviews and also put it on the portfolio, the link of the mod from steam"

L10: Parry mod facts verified. Repository `jkf16m/terraria-parry-mechanic-mod` is **public**, MIT, created 2025-01-23. Steam Workshop item is "Parry Mechanic" id `3408303972` (tModLoader 1.4.4, posted 15 Jan 2025, updated 29 Jan 2025): 46 ratings, 3,181 current subscribers, 8,584 unique visitors, 166 favorites, 36 comments. The mod's real feature set (from `description.txt`, `build.txt`, `Localization/en-US_Mods.parry_mechanic.hjson`) is a parry keybind with accuracy-scaled cooldown plus config-flagged modules: Critical Zenith (Heightened Senses window), Mana Veil, Strained Reflexes. The base.json wording "reflects damage, staggers the attacker" does not appear in the mod description, so the card now describes the real mechanic instead. Steam vanity URL `steamcommunity.com/id/jkf16m` does not exist — the profile uses a numeric id, so no profile link was added. Reviews are mostly community comments (Ultrakill comparisons) plus concrete feedback asking for a configurable parry window and a Mana Veil debuff toggle; the card cites the rating/subscriber metrics rather than quoting memes.

L11 (user): "add a new page, just add the projects, and make them deployable. also, my minecraft mod is actually a minecraft datapack: https://www.planetminecraft.com/data-pack/harder-abyss-depth-based-difficulty/ and check my internal repositories to find out what is relevant to show for my portfolio"

L12 (user, choice UI): new page shape = "One detail page per project, prerendered" at `/projects/<id>`. Private repos: "the projects for work, those ones, do not publish them but launch agents to review their code and build the usecase, only describing what each project does, in very good detail."

L13: 29 private repos reviewed. Client/employer work (Carta Porte API, email sender, expediente tooling, Harvest automation, ERP prototype) is published only as anonymized descriptions with no repository links, names, hosts or endpoints. Research notes live in git-ignored `odd/research/work-projects.md`. Forks, empty repos and `doraliz-alta-costura` (no readable content) were excluded.

L14: Minecraft entry corrected: it is a datapack (Planet Minecraft "Harder abyss", Minecraft 1.19, June 2022, functions + predicates, Whitecat Library v0.4 dependency), not a mod — now linked. Names removed after review of the generated section: portal/vendor name "4G/Schneider", internal staging folder "tranm3", and the day-folder format were replaced with generic phrasing.

L15 (user): "when you finish, upload this portfolio for github pages, tell me when it's public and done so I can check it from my phone. Do not publish the private repositories, just describe the work done." → explicit delivery authorization: merge to `main` and push, which triggers the GitHub Pages workflow. `main` also carries 9 earlier local commits (cv/ module, .pi/ agent configs, odd/tasks); pushing publishes those as well.
