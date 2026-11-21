---
name: create-cv
description: Scaffold a job application as its own folder under builder/jsons/<slug>/ — application.json (tracking), cv.json (tailored CV, slightly inflated, auto-compiled to dist/<cv_name>.pdf), interview questions, and company research. Use when the user provides a job listing or wants to prepare, advance, or update an application for a specific position.
---

# Create CV — scaffold a job application

One application = one focused folder under `jsons/`, auto-discovered by the
pipeline:

```
jsons/<slug>/
├── application.json   # tracking: company, role, status, timeline, JD, notes
├── cv.json            # the custom CV overlay — auto-picked-up by the pipeline
├── cv.es.json         # optional Spanish version ("language": "es")
├── questions.md       # interview questions likely relevant for THIS role
├── research.md        # company research (optional)
└── cv.pdf             # frozen copy of the PDF that was actually sent
```

```
job listing → jsons/<slug>/cv.json → python3 generate/main.py → dist/<cv_name>.pdf
```

The CV is **as realistic as possible but slightly inflated**: strong wording
and defensible stretch, never fabricated employers, dates, or titles. Positions
are immutable facts in `base.json`; the overlay selects contributions from its
`remarks` pools and adds application-specific text.

**Prerequisite:** load the `init` skill first (bootstrap + required reading).
All commands run from `builder/`. Keep each folder strictly about its own
application — nothing about other applications goes inside.

## Inputs

Required:

1. **Job listing** — company, role title, responsibilities, required and
   nice-to-have skills, tech stack, keywords (paste or file).

Optional: company research, referrer/recruiter notes, salary range, deadline.

## Step 1 — Analyze the listing

Extract:

- **Company + role title** → drive the folder name, `cv_name`, `role_title`.
- **Core skills** — must end up in `skills` AND be evidenced by a bullet
  (ATS rule from `schema.json` → `x-ats-rules`).
- **Keywords/terminology** — mirror the JD's exact wording in summary and
  bullets; mirror, don't paraphrase the terms away.
- **Signals** — years required, seniority, domain, remote/onsite, languages.

## Step 2 — Name the folder

- **Folder:** `jsons/<company>-<role>/` slug, e.g.
  `jsons/acme-senior-frontend/` — the folder name is the pipeline's job stem.
- **`cv_name`:** unique across `base.json` + every other overlay (duplicates
  abort the whole run), filename-safe, no extension, e.g.
  `"José Daniel Flores Morales CV — Acme Senior Frontend"`.
- **`role_title`:** the target role verbatim from the listing (goes into the
  merged doc's `target`; not rendered, used for JD mirroring).

## Step 3 — `application.json` (tracking)

Create it first so the application exists and is trackable even before the CV
is finished. Not compiled by the pipeline — pure metadata:

```json
{
  "$comment": "Application tracking metadata — not compiled into the CV.",
  "company": "<company>",
  "role": "<role verbatim>",
  "status": "drafting",
  "timeline": { "saved": "YYYY-MM-DD", "applied": "" },
  "source": "<listing URL>",
  "job_description": "<full JD text — source for mirroring keywords>",
  "notes": []
}
```

- **`status` lifecycle:** `saved` → `drafting` → `applied` → `screening` →
  `interview` → `offer` | `rejected` | `withdrawn`.
- Update `status` + `timeline` on every transition (user says "applied to
  Acme" → update it). Append events to `notes[]` (recruiter contact, deadline,
  salary discussion, round results) as ISO-dated strings.

## Step 4 — `cv.json` (the custom CV)

Allowed keys only (`generate/common.py` → `OVERLAY_KEYS`); anything else is a
merge error: `$comment`, `cv_name`, `role_title`, `summary`, `work_experience`,
`skills`, `projects`, `certifications_select`, `language`.

Skeleton — replace every placeholder:

```json
{
  "$comment": "CV for <company> — <role>. Slightly inflated per create-cv policy: wording stretched, facts unchanged. Remark ids all exist in base.json.",

  "cv_name": "<unique filename-safe name>",

  "role_title": "<role verbatim from the listing>",

  "summary": "<80-600 chars: who you are, explicit years-of-experience figure, core stack mirrored from the JD, strongest signal; no buzzword filler>",

  "work_experience": [
    { "company": "Hunika, Grupo TI", "select": ["<id>", "<id>"], "add": ["<optional new bullet, defensible>"] },
    { "company": "Ingeniosys", "select": ["ingeniosys-delivery"] }
  ],

  "skills": {
    "order": ["Languages", "Frontend", "Backend", "Cloud / DevOps", "Databases", "AI / Tooling", "Testing", "Leadership"]
  },

  "projects": [
    { "name": "mcp-workflows", "select": ["mcp-authored", "mcp-graph"] }
  ],

  "certifications_select": ["Microsoft Certified: Azure Fundamentals"]
}
```

Key-by-key rules:

- **`summary`** — 80–600 chars (schema), 2–3 lines, must state years of
  experience explicitly; lead with what the JD cares about.
- **`work_experience`** — one entry per company you want rendered (omit a
  company to drop it entirely). `company` must match `base.json` exactly.
  `select` draws from that position's `remarks` pool; order here is advisory
  (render is reverse-chronological). **≤6 bullets per role** (tailored cap in
  `merge.py`; schema hard cap is 12). `add` is for new, application-specific,
  defensible bullets only — each 40–300 chars.
- **`skills`** — optional `order` reordering of the 8 known category names
  (unknown names = error). Put JD-critical categories first. The inventory
  itself is immutable.
- **`projects`** — select from the two base projects (`mcp-workflows`,
  `Spec-Driven Code Generation Engine`) by name + remark ids.
- **`certifications_select`** — subset of the three base certifications (omit
  the key to render all).

To list every available remark id without guessing:

```bash
python3 -c "
import json
b = json.load(open('base.json'))
for e in b['work_experience']:
    print(e['company'], '->', [r['id'] for r in e['remarks']])
for p in b['projects']:
    print(p['name'], '->', [r['id'] for r in p['remarks']])
"
```

### Spanish version — `cv.es.json`

When the application needs both languages, add a second overlay in the same
folder. The pipeline compiles `cv.json` as job `<slug>` and `cv.es.json` as
`<slug>-es` — both auto-discovered:

- Set `"language": "es"` — localizes section headings (Resumen / Experiencia /
  Proyectos / Habilidades / Educación / Certificaciones), month
  abbreviations, and "Presente".
- Translate ALL user-visible content: `summary`, `role_title` (when the
  listing is Spanish), and every bullet.
- The base remark pools are English → an ES version normally renders each
  company with `add` only: hand-translate the same grounded pool facts into
  Spanish bullets (≤6 per role). Never paste English `select` text into a
  Spanish document.
- Skill category names and terms stay canonical English — the inventory is
  immutable and ATS wants canonical terms anyway.
- `cv_name` must be unique per version (e.g. `... — <Role> (ES)`).
- Both versions tell the same story: same facts, same inflation points, both
  covered in `questions.md`.

## Step 5 — Slight inflation policy

Goal: the most competitive CV that never collapses under a follow-up
question. Inflation lives **only inside this folder's `cv.json`** — `base.json`
never changes, and every other application is unaffected.

**Allowed (realistic stretch):**

- Select the strongest relevant remarks from the pools; drop the weak ones.
- Stronger wording: "led/co-owned/architected" instead of "helped with";
  "temporary lead of a 3+ developer team" style scope framing.
- Modest metric rounding within truth (round 470 up to "500+", weeks up to
  "a quarter") — never invent numbers, customers, or scale.
- Elevate tools used occasionally or in personal projects to "working
  knowledge of X" / "hands-on with X" — only for tools you can discuss.
- Frame team outcomes where your contribution was real but shared.

**Forbidden (would be fabricated, not inflated):**

- New employers, job titles, dates, degrees, certifications, language
  levels, or awards.
- Technologies you have never used at all, claimed as professional
  experience.
- Anything a single follow-up interview question would expose.

Every stretched claim gets written down in `questions.md` (Step 6) under
"Defend your claims" — if you cannot write a credible answer for it, remove
it from `cv.json`.

## Step 6 — `questions.md` (interview prep)

Well-thought questions tailored to THIS application — no generic filler.
Generate from the JD, `application.json`, and the exact `cv.json` content.
Aim for 5–8 per section, each answerable from the CV + research:

1. **Defend your claims** — one question per inflated/stretched point in
   `cv.json` (Step 5), with a 2–3 line suggested answer.
2. **Technical / role-specific** — one per JD core requirement (the ones
   they'll probe), tied to the bullet that evidences it.
3. **Experience deep-dives** — the 3–5 strongest selected bullets get
   "tell me about X" walkthroughs (scope, your part, outcome, what broke).
4. **Behavioral (STAR)** — leadership, disagreement, failure, deadline
   pressure; answer skeletons referencing real roles.
5. **About the company** — questions showing research (product, stack,
   roadmap) from `research.md` / the JD.
6. **Questions to ask them** — role-specific, non-generic.

## Step 7 — `research.md` (optional but recommended)

Short and factual: what the company does, products/customers, tech stack
from the JD + careers page, recent news, culture signals, and a
`JD requirement → my evidence` mapping table feeding Steps 4 and 6.

## Step 8 — Validate, build, archive

```bash
python3 generate/main.py --check      # merge + validate only; dist/ untouched
python3 generate/main.py              # full rebuild — DELETES dist/ and regenerates all PDFs
cp "dist/<cv_name>.pdf" "jsons/<slug>/cv.pdf"   # freeze what was sent
```

- The pipeline picks up `jsons/<slug>/cv.json` automatically — no
  registration, no code changes.
- `--check` must print `check ok [<slug>]` before a full build.
- Archive the PDF as `jsons/<slug>/cv.pdf`: `dist/` is wiped on every run,
  so this folder copy is the record of the version you actually sent.
- Debug with `--md-dir /tmp/cv-md`. `note:` lines from `timeline.py`
  (gaps/overlaps) are informational — mention them to the user if new.

## Output checklist

- [ ] `jsons/<slug>/application.json` — status lifecycle started
      (`saved`/`drafting`), JD stored
- [ ] `jsons/<slug>/cv.json` — unique `cv_name`, ≤6 bullets/role, all remark
      ids valid, summary carries explicit YOE, JD core skills in `skills` **and**
      evidenced by a bullet
- [ ] Inflation within policy; every stretch listed under "Defend your claims"
- [ ] `jsons/<slug>/questions.md` — all six sections, tailored
- [ ] `--check` passes; full build prints `dist/<cv_name>.pdf`; PDF archived
      as `jsons/<slug>/cv.pdf`
- [ ] (dual-language) `cv.es.json` has `"language": "es"`, fully Spanish
      content, its own unique `cv_name`, and matches the EN version's facts

## File locations

- Application folders: `jsons/<slug>/` (this skill scaffolds only there)
- Immutable facts: `base.json` · Rules: `schema.json`
- Reference overlay: `jsons/new-cv/cv.json`
- Compiled PDFs: `dist/<cv_name>.pdf` (regenerated every run)
- This skill: `.pi/skills/create-cv/SKILL.md`
