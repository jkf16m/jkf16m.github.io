# builder/ — module agent context

Data location: base.json, schema.json and jsons/ live in the SEPARATE PRIVATE
repo `../cv-data` (override with CV_DATA_DIR). They are personal and must
never be copied or committed into this public repo. The pipeline fails
loudly if the data repo is missing — that is intentional.

This module has its own, deeper context file. Read it first, before anything:

    .pi/skills/init/SKILL.md

It is the required bootstrap for any agent working here: required reading
(`schema.json`, `base.json`, one overlay, `generate/main.py`), pipeline rules,
and the groundedness policy. For scaffolding a new job application, chain to
`.pi/skills/create-cv/SKILL.md` after it.

Quick commands (from this folder):

    python3 generate/main.py            # compile all overlays → dist/
    python3 generate/main.py --check    # validate only
    python3 generate/main.py --regen <stem> --field summary   # sandboxed field regen

Never edit PDFs, markdown, or `dist/` — JSON sources only.
Repo-wide context: `../AGENTS.md`.
