---
name: propose-projects
description: Propose portfolio projects that strengthen a specific job application. Use after an application is registered and investigated (cv/skills/track-application): reads the application record, its gap analysis and the base.json evidence, and writes projects.md with concrete, buildable project proposals. Also aggregates accepted projects into the recruiter-facing experience file (projects/index.json) that the portfolio site consumes.
---

# Propose Projects — close the gaps the JD exposes

Every application record may carry `projects.md`: portfolio projects chosen
because they make THIS candidacy stronger. Proposals must be honest and
buildable — a project is only useful once it actually exists and is deployed.

## Input

- `applications/<slug>/application.json` — the JD
- `applications/<slug>/research/role.md` — requirements + gap list
- `applications/<slug>/questions.md` — `GAP:` flags
- `base.json` (data repo) — what is already evidenced

## Step 1 — Derive the gap→project map

Each gap from research (a JD requirement with no base.json evidence) maps to
at most ONE proposed project. A good proposal:

- produces demonstrable evidence for the gap (deployable, linkable);
- is small enough to finish in days, not weeks;
- reuses your existing stack where possible (faster to ship);
- states the exact resume claim it will enable once built.

## Step 2 — Write projects.md

Format per proposal:

```markdown
## <project name>
- Gap: <JD requirement this closes>
- Build: <what it is, one paragraph, scope bounded>
- Stack: <languages/frameworks>
- Evidence it enables: <the exact resume bullet claim, post-completion>
- Effort: <days estimate>
- Status: proposed | building | shipped
```

Rank proposals by gap severity (core requirement > nice-to-have). 3
proposals maximum — focus beats volume.

## Step 3 — Aggregate (S4)

When a project reaches `shipped`, append it to the data repo's
`projects/experience.json` (create if missing):

```json
{"$comment": "Recruiter-facing shipped projects, consumed by the portfolio site.",
 "projects": [{"name": "...", "url": "", "stack": [], "evidence": "<resume-grade claim>",
               "derived_from_applications": ["<slug>"]}]}
```

This file is the bridge to the portfolio (S4/S6): the more applications you
work, the more shipped projects accumulate, and the site renders them from
this single source. Keep claims resume-grade: specific, verifiable, no
inflation.

## Hard rules

- Never propose a project whose only purpose is keyword stuffing; it must
  produce real demonstrable work.
- `Status: proposed` items are never added to experience.json.
- One application's proposals live in its folder; only shipped outcomes
  reach the shared experience file.
