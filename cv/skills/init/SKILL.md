---
name: init
description: Bootstrap context for the builder/ ATS resume pipeline (base.json + jsons/*.json -> validate -> md -> dist/*.pdf). Replaces the deleted AGENTS.md. Read this first at the start of any session working inside the builder folder, before editing data, schema, pipeline code, or generating CVs.
---

# Builder — ATS Resume Pipeline

Compiles resume JSON into Harvard-ATS-style PDFs:
`base.json + jsons/<slug>/cv.json → validate → md → dist/*.pdf`.
This is the only CV pipeline in the repo.

This skill holds the project context that used to live in `AGENTS.md` — that
file was deleted and this skill is its replacement. For scaffolding a new
application-specific CV (a job-application overlay in `jsons/`), load the
`create-cv` skill; it chains from this one.

## Required reading (bootstrap)

Data files (schema.json, base.json, jsons/) live in the private
`../cv-data` repo (CV_DATA_DIR), not in this public repo.

Read these four, in order — they are enough to understand how builder works:

1. **`schema.json`** — the rules every generated resume must satisfy
   (field patterns, lengths, ATS constraints in `x-ats-rules`).
2. **`base.json`** — immutable facts: contact, one consistent job history
   (Halo Creative & Design → Hunika), skill inventory, education, languages,
   certifications. Positions and facts never change per application;
   contributions live in per-position `remarks` pools (`{id, text}`).
3. **`jsons/new-cv/cv.json`** — what an overlay looks like: selects remark ids,
   provides `summary`/`cv_name`, may reorder skill categories. Overlays live
   one folder per application (`jsons/<slug>/cv.json`, auto-discovered by the
   pipeline) and can override contributions only — never title, company, or
   dates.
4. **`generate/main.py`** — the entry point; it shows the whole pipeline
   (collect jobs → merge → validate → render → paginate → PDF).

Everything else is implementation detail — read it only when your change
touches it:

- `generate/merge.py` — overlay selection rules, bullet caps
- `generate/render.py` — Harvard markdown template
- `generate/paginate.py` — moves sections that would split across pages
- `generate/validator.py` — dependency-free JSON-Schema subset checker
- `generate/pdf.py` + `generate/md2pdf.js` — md → PDF (md-to-pdf + `/usr/bin/chromium`)
- `generate/timeline.py` — informational gap/overlap notes
- `generate/common.py` — paths and shared constants
- `harvard.css` — the one stylesheet (Georgia 10pt; ATS ≥10pt rule)

## Commands

```bash
# run from builder/:
python3 generate/main.py              # base + every jsons/ overlay -> dist/
python3 generate/main.py --check      # merge + validate only, dist/ untouched
python3 generate/main.py --md-dir DIR # keep intermediate md for debugging
```

Every full run **deletes `dist/` and regenerates all PDFs**; output filenames
come from `cv_name` (base default, overlay override), duplicates abort the run.

## Rules

1. Facts live only in `base.json`; application-specific text only in
   `jsons/*.json`. Never edit `dist/` or generated md by hand.
2. Groundedness: pre-Ingeniosys history follows
   `../research/curriculum (1) (1).pdf` (last hand-written resume); inflated
   claims from old application CVs must not re-enter (see base.json `$comment`).
3. One application = one folder `jsons/<slug>/` with `cv.json` (auto-picked
   up by the pipeline), `application.json` (tracking), and focused extras
   (`questions.md`, `research.md`); every `cv_name` must be unique; no code
   changes needed. Slight, defensible inflation of an application CV is
   allowed only inside that folder (see `create-cv` skill) — `base.json`
   facts stay clean.
4. Layout: Harvard template (see `generate/render.py` docstring), one column,
   standard headings, contact in body, reverse-chronological, ≤6 bullets per
   role in tailored overlays.
5. Run `--check` after any data/schema change before a full build.
