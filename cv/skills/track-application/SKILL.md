---
name: track-application
description: Register and investigate a job application in the employment system. Use when the user gives a job listing: registers it in the local application database, researches the company/role, and generates interview questions for that specific application. Chains from cv/skills/create-cv for the CV overlay.
---

# Track Application — register, investigate, question

Turns a raw job listing into a tracked, investigated application record.
All data lives in the private cv-data repo (`CV_DATA_DIR`, default
`../cv-data`), under `applications/<slug>/`. Never write application data
into this public repo.

## Prerequisites

Read `../skills/init/SKILL.md` if you have not yet in this session (module
bootstrap). This skill does NOT generate the CV overlay; chain to
`../skills/create-cv/SKILL.md` when the user wants the CV.

## Step 1 — Register

```bash
python3 cv/apps.py register <Company> "<Role>" --jd listing.md
```

If the user pasted the listing in chat, write it to a temp file or use
`--jd-stdin`. The record starts as `status: saved`. Note the printed slug —
everything below uses it.

## Step 2 — Investigate

Work only inside `applications/<slug>/`:

- `research/company.md` — what the company does, product, market, signals
  from the JD (stack keywords, seniority, domain). Use web search when
  available; when not, mark every section "unverified — JD inference only"
  rather than inventing facts.
- `research/role.md` — decompose the JD: core requirements, nice-to-haves,
  keywords that must be mirrored in CV text (ATS mirroring, per schema
  `x-ats-rules`).

Cross-reference both against `base.json` facts (in the data repo): which
requirements are already evidenced by remarks, which are gaps. Record the
gap list in `research/role.md` — gaps drive Step 3 and the project
proposals.

## Step 3 — Interview questions

Write `applications/<slug>/questions.md`:

- 10–15 questions specific to THIS role: mix of technical (JD stack), domain
  (their product/market), and behavioral (their stated values).
- Each question gets a 2–4 line answer sketch grounded in base.json remarks
  — no invented experience. Mark any question whose honest answer exposes a
  gap with `GAP:` so proposals can target it.

## Step 4 — Close out

```bash
python3 cv/apps.py set-status <slug> investigating   # during research
python3 cv/apps.py set-status <slug> applied          # when the user sends it
```

Append a dated line to `application.json` → `notes` summarizing what was
investigated and what gaps remain.

## Hard rules

- One folder per application; nothing about other applications goes inside.
- Never fabricate company facts. "Unverified — JD inference only" beats
  invention.
- base.json positions are immutable; gaps are bridged by evidence-backed
  work, not by resume fiction.
