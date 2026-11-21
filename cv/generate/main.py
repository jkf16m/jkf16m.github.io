#!/usr/bin/env python3
"""Resume builder pipeline — main entry point (batch compiler).

Compiles base.json + EVERY overlay in jsons/ into PDFs:

    dist/base.pdf        <- generic base resume (every remark, no tailoring)
    dist/<cv_name>.pdf   <- one per overlay, auto-discovered from:
                            jsons/<slug>/cv.json       (one folder per
                            jsons/<slug>/cv.<lang>.json application; .es =
                                                         Spanish locale)
                            jsons/*.json           (legacy flat overlay)

Every run DELETES dist/ and regenerates all resumes from scratch.
Intermediate markdown goes to a temporary directory under /tmp and is
removed when the run finishes; pass --md-dir to keep the intermediate
md files somewhere for debugging.

On-demand regeneration harness (--regen):

    python3 generate/main.py --regen                 # interactive: pick a CV
    python3 generate/main.py --regen <stem>          # regenerate one CV
    python3 generate/main.py --regen <stem> --field summary,role_title,bullets
    python3 generate/main.py --regen <stem> --dry-run # print sandbox only

CVs used to be written by a coding agent with the whole repo, the skills
and the research open — a huge context with a huge margin of error. The
--regen harness instead regenerates ONE field of ONE overlay inside a
FIXED SMALL SANDBOX:

  * the user picks which CV to regenerate (interactive input, or <stem>);
  * per field the harness auto-collects ONLY the context that field needs
    (JD excerpt, current claims, skill names, current value) and clips
    every block to a fixed character budget — never the whole base.json,
    never other applications, never research/skill files;
  * the model runs with no tools, no files, no skills, no session
    (pi -nt -ne -nc -np -ns --no-mcp --no-session): one prompt in, one
    JSON object out; BUILDER_REGEN_MODEL overrides the model;
  * replies are parsed and validated locally (schema limits, YOE rule,
    groundedness) with exactly ONE retry carrying the validation errors;
  * the overlay file is written only after the merged resume passes full
    schema validation + cv_name uniqueness, then only that one PDF is
    re-rendered into dist/ — dist/ is never wiped, base.json never touched.

Usage (from builder/):
    python3 generate/main.py [--md-dir DIR] [--check]
    python3 -m generate [--md-dir DIR] [--check]

Exit codes: 0 ok, 1 any merge/validation/render error (or failed --regen).
"""

from __future__ import annotations

import argparse
import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections.abc import Callable
from pathlib import Path

# Allow running as a plain script: python3 generate/main.py
if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from generate.common import (BASE, DATA_DIR, MAX_BULLETS, ROOT, SCHEMA,  # noqa: E402
                             fail, load_json)
from generate.merge import merge  # noqa: E402
from generate.pdf import md_to_pdf, page_count, pdf_to_images  # noqa: E402
from generate.paginate import MAX_ATTEMPTS, plan_breaks  # noqa: E402
from generate.render import render  # noqa: E402
from generate.timeline import timeline_notes  # noqa: E402
from generate.validator import validate  # noqa: E402

DIST = ROOT / "dist"
STYLESHEET = ROOT / "harvard.css"
JSONS_DIR = DATA_DIR / "jsons"


def generic_overlay(base: dict) -> dict:
    """The most generic resume: every position, every remark, base skill
    order, all projects, all certifications, neutral summary."""
    return {
        "summary": base["default_summary"]["value"],
        "work_experience": [
            {"company": e["company"],
             "select": [r["id"] for r in e["remarks"]]}
            for e in base["work_experience"]
        ],
        "projects": [
            {"name": p["name"], "select": [r["id"] for r in p["remarks"]]}
            for p in base["projects"]
        ],
    }


def discover_overlays() -> list[tuple[str, Path]]:
    """(job stem, overlay path) pairs auto-discovered under jsons/:
    folders jsons/<slug>/cv*.json first (cv.json -> <slug>,
    cv.es.json -> <slug>-es), then legacy flat jsons/*.json."""
    if not JSONS_DIR.is_dir():
        return []
    overlays: list[tuple[str, Path]] = []
    for path in sorted(JSONS_DIR.glob("*/cv*.json")):
        # cv.json -> <slug>; cv.es.json -> <slug>-es
        suffix = path.stem[2:].lstrip(".")
        stem = (path.parent.name if not suffix
                else f"{path.parent.name}-{suffix}")
        overlays.append((stem, path))
    overlays += [(path.stem, path)
                 for path in sorted(JSONS_DIR.glob("*.json"))]
    return overlays


def collect_jobs() -> list[tuple[str, dict]]:
    """(job stem, overlay) pairs: generic base first, then every overlay
    auto-discovered under jsons/. Job stems are the folder/file name;
    output filenames come from each overlay's cv_name."""
    jobs = [("base", generic_overlay(load_json(BASE)))]
    jobs += [(stem, load_json(path)) for stem, path in discover_overlays()]
    return jobs


def compile_pdf(stem: str, resume: dict, md_dir: Path,
                pdf_path: Path) -> tuple[str | None, list[str], list[str]]:
    """Render -> measure the real PDF -> move split sections to a fresh
    page -> re-render, until nothing new to fix (or MAX_ATTEMPTS).

    Returns (error | None, info lines, warning lines); the caller prints."""
    md_path = md_dir / f"{stem}.md"
    breaks: set[str] = set()
    infos: list[str] = []
    warns: list[str] = []
    attempt = 0
    while True:
        attempt += 1
        md_path.write_text(render(resume, page_breaks=breaks),
                           encoding="utf-8")
        err = md_to_pdf(md_path, pdf_path, STYLESHEET)
        if err:
            return err, infos, warns
        planned, pnotes = plan_breaks(pdf_path)
        new = planned - breaks
        if not new:
            return None, infos, warns
        if attempt >= MAX_ATTEMPTS:
            warns.append(f"  [{stem}] pagination did not settle; "
                         f"left split: {sorted(new)}")
            return None, infos, warns
        breaks |= new
        for note in pnotes:
            if note.split("'")[1] in new:
                infos.append(f"  [{stem}] {note}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        prog="generate",
        description="Compile base.json + every jsons/ overlay to PDFs in dist/")
    ap.add_argument("--md-dir", type=Path, metavar="DIR",
                    help="keep intermediate markdown in DIR instead of a "
                         "temporary /tmp directory (for debugging)")
    ap.add_argument("--check", action="store_true",
                    help="merge + validate everything, do not write anything")
    ap.add_argument("--regen", nargs="?", const="", metavar="STEM",
                    help="regenerate fields of ONE overlay on demand through "
                         "the sandboxed agent harness (no STEM = "
                         "interactive picker); writes only that overlay and "
                         "re-renders only that PDF, dist/ is not wiped")
    ap.add_argument("--field", metavar="FIELDS",
                    help="comma-separated fields for --regen: summary "
                         "(default), role_title, bullets")
    ap.add_argument("--dry-run", action="store_true",
                    help="with --regen: print the sandboxed agent task(s) "
                         "and exit without calling the agent or writing")
    args = ap.parse_args(argv)

    if args.regen is not None:
        if args.check:
            ap.error("--check cannot be combined with --regen")
        return regen_main(args)

    base = load_json(BASE)
    schema = load_json(SCHEMA)
    jobs = collect_jobs()

    # A flat jsons/foo.json and a folder jsons/foo/ would collide on the
    # same job stem (temp md name) — refuse rather than overwrite.
    stems = [stem for stem, _ in jobs]
    dups = sorted({s for s in stems if stems.count(s) > 1})
    if dups:
        print(f"duplicate overlay names: {dups} "
              "(flat jsons/<name>.json vs folder jsons/<name>/)",
              file=sys.stderr)
        return 1

    # Phase 1: merge + validate EVERYTHING before touching dist/
    compiled: list[tuple[str, dict]] = []  # (job stem, resume)
    failed = False
    for stem, overlay in jobs:
        # tailored overlays keep the 6-bullet cap; the generic base does not
        resume, merge_errors = merge(
            base, overlay, max_bullets=None if stem == "base" else 6)
        errors = merge_errors + validate(schema, resume)
        if errors:
            failed = True
            print(f"[{stem}] FAILED:", file=sys.stderr)
            for e in errors:
                print(f"  - {e}", file=sys.stderr)
            continue
        compiled.append((stem, resume))

    if failed:
        print("aborted: nothing rendered, dist/ untouched", file=sys.stderr)
        return 1

    # Output filenames must be unique (cv_name -> dist/<cv_name>.pdf)
    seen: dict[str, str] = {}
    for stem, resume in compiled:
        cv_name = resume["cv_name"]
        if cv_name in seen:
            print(f"duplicate cv_name {cv_name!r}: "
                  f"{seen[cv_name]!r} and {stem!r}", file=sys.stderr)
            return 1
        seen[cv_name] = stem

    if args.check:
        for stem, resume in compiled:
            n_bullets = sum(len(e["bullets"]) for e in resume["work_experience"])
            print(f"check ok [{stem}]: "
                  f"{len(resume['work_experience'])} positions, "
                  f"{n_bullets} bullets")
        print("check ok (nothing written)")
        return 0

    # Phase 2: wipe dist/, regenerate every resume
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    # Phase 2a: resolve the intermediate markdown directory
    if args.md_dir:
        md_dir = args.md_dir
        md_dir.mkdir(parents=True, exist_ok=True)
        keep_md = True
    else:
        tmp = tempfile.TemporaryDirectory(prefix="builder-md-")
        md_dir = Path(tmp.name)
        keep_md = False

    exit_code = 0
    try:
        for stem, resume in compiled:
            pdf_path = DIST / f"{resume['cv_name']}.pdf"
            err, infos, warns = compile_pdf(stem, resume, md_dir, pdf_path)
            for w in warns:
                print(w, file=sys.stderr)
            for line in infos:
                print(line)

            if err:
                exit_code = 1
                print(f"[{stem}] pdf failed: {err}", file=sys.stderr)
                continue

            # Second output kind: one folder of page images per CV.
            imgs, img_err = pdf_to_images(
                pdf_path, DIST / "images" / resume["cv_name"])
            if img_err:
                exit_code = 1
                print(f"[{stem}] images failed: {img_err}", file=sys.stderr)

            pages = page_count(pdf_path)
            n_bullets = sum(len(e["bullets"]) for e in resume["work_experience"])
            pages_str = f"{pages} page(s), " if pages else ""
            imgs_str = (f", {len(imgs)} image(s) in "
                        f"dist/images/{resume['cv_name']}/") if imgs else ""
            print(f"dist/{resume['cv_name']}.pdf  "
                  f"({pages_str}{len(resume['work_experience'])} "
                  f"positions, {n_bullets} bullets{imgs_str})")
            for note in timeline_notes(resume["work_experience"]):
                print(f"  note: {note}")

        if keep_md:
            print(f"intermediate markdown kept in {md_dir}")
        else:
            print(f"intermediate markdown in {md_dir} (temporary, removed)")
    finally:
        if not keep_md:
            tmp.cleanup()

    return exit_code


# ===========================================================================
# On-demand regeneration harness (--regen)
# ===========================================================================
#
# Everything below is the fixed sandbox. Budgets are hard caps: every
# context block is clipped to them, so the agent always sees the same
# small amount of context regardless of how big the JD or the remark pools
# grow — a fixed small margin instead of the whole repo.

VALID_FIELDS = ("summary", "role_title", "bullets")

JD_CHARS = 1200       # job-description excerpt (head + tail)
CLAIMS_CHARS = 1500   # bullets the CV already claims
SKILLS_CHARS = 600    # skill category names
CURRENT_CHARS = 700   # the field being rewritten (reference)
POOL_CHARS = 600      # pool bullets already selected for a company
ADD_CHARS = 900       # current "add" bullets for a company

TASK_MAX = 7000       # assembled task may never exceed this (budget bug guard)
AGENT_REPLY_MAX = 2200  # oversized reply = rejection, feeds the retry
AGENT_ATTEMPTS = 2    # 1 try + exactly 1 retry carrying validation errors
AGENT_TIMEOUT = 180   # seconds per agent call

# Years-of-experience figure the summary must state explicitly
# (schema.json summary $comment — not expressible as a JSON-Schema pattern).
YOE_RE = re.compile(
    r"\b\d{1,2}(?:\.\d)?\+?\s*(?:[-–]\s*\d{1,2}\+?)?\s*(?:years?|años)\b",
    re.IGNORECASE)

Check = Callable[[dict], list[str]]  # parsed reply -> validation errors


class HarnessError(Exception):
    """Unrecoverable harness/agent failure — nothing is written."""


# The agent's whole world: no tools, no files, no skills, no session.
REGEN_SYSTEM_PROMPT = """You are a field generator inside a fixed resume harness.
You receive exactly one TASK: regenerate exactly one field of one CV overlay.
You have no tools, no files and no context beyond the TASK block — everything
you may use is already quoted there.

Rules:
1. Reply with a SINGLE JSON object and nothing else: no prose, no markdown
   fences, no commentary.
2. The object must contain exactly the keys named under OUTPUT.
3. Ground every word in the provided context. Never invent employers, titles,
   dates, numbers, metrics, customers, technologies or credentials.
   Rephrasing, re-weighting and modest rounding of figures already present in
   the context is allowed.
4. Mirror the job description's exact terminology wherever it is truthful.
5. Obey every length and count limit in the TASK block.
6. The reply must survive json.loads directly."""


def clip(text: str | None, limit: int) -> str:
    """Head clip: the only truncation used for claims/values/lists."""
    text = text or ""
    return text if len(text) <= limit else text[: max(0, limit - 1)].rstrip() + "…"


def clip_ends(text: str | None, limit: int) -> str:
    """Head + tail clip for JD excerpts (role up top, requirements at the
    end) — fixed size, deterministic marker in the middle."""
    text = text or ""
    if len(text) <= limit:
        return text
    head = int(limit * 2 / 3)
    tail = limit - head
    return (text[:head].rstrip() + "\n…[clipped]…\n" + text[-tail:].lstrip())


def _jd(app: dict | None) -> str:
    jd = ((app or {}).get("job_description") or "").strip()
    return jd or "(no job description available for this application)"


def extract_json(reply: str) -> dict:
    """Pull the single JSON object out of the agent's reply."""
    s = reply.strip()
    s = re.sub(r"^```[a-zA-Z]*\s*", "", s)
    s = re.sub(r"\s*```$", "", s)
    start, end = s.find("{"), s.rfind("}")
    if start == -1 or end <= start:
        raise HarnessError(f"reply contains no JSON object: {s[:120]!r}")
    try:
        obj = json.loads(s[start:end + 1])
    except json.JSONDecodeError as e:
        raise HarnessError(f"reply JSON does not parse: {e}")
    if not isinstance(obj, dict):
        raise HarnessError("reply JSON is not an object")
    return obj


def _run_agent(prompt: str) -> str:
    """One bounded agent call: prompt in, raw text out. The flags below ARE
    the sandbox — no tools, no extension/skill/context-file discovery, no
    session, no project approval, plain text mode."""
    cmd = ["pi", "--print", prompt,
           "--system-prompt", REGEN_SYSTEM_PROMPT,
           "--no-tools", "--no-extensions", "--no-context-files",
           "--no-skills", "--no-prompt-templates", "--no-mcp",
           "--no-session", "--no-approve",
           "--mode", "text", "--thinking", "off"]
    model = os.environ.get("BUILDER_REGEN_MODEL")
    if model:
        cmd += ["--model", model]
    try:
        proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True,
                              timeout=AGENT_TIMEOUT)
    except subprocess.TimeoutExpired:
        raise HarnessError(f"agent timed out after {AGENT_TIMEOUT}s")
    if proc.returncode != 0:
        raise HarnessError(
            f"agent exited {proc.returncode}: "
            f"{(proc.stderr or '').strip()[:400]}")
    reply = (proc.stdout or "").strip()
    if not reply:
        raise HarnessError("agent returned an empty reply")
    return reply


def agent_generate(task: str, check: Check) -> dict:
    """Run the fixed sandbox: assemble-validate-retry loop, at most
    AGENT_ATTEMPTS calls, then raise. Returns the validated object."""
    if len(task) > TASK_MAX:
        raise HarnessError(f"sandbox task is {len(task)} chars > "
                           f"TASK_MAX={TASK_MAX} — budget bug, refusing")
    print(f"  sandbox: {len(task)} chars task, "
          f"max {AGENT_ATTEMPTS} attempts")
    prompt = task
    errors: list[str] = []
    obj: dict = {}
    for attempt in range(1, AGENT_ATTEMPTS + 1):
        reply = _run_agent(prompt)
        if len(reply) > AGENT_REPLY_MAX:
            errors = [f"reply is {len(reply)} chars "
                      f"(max {AGENT_REPLY_MAX})"]
        else:
            try:
                obj = extract_json(reply)
            except HarnessError as e:
                errors, obj = [str(e)], {}
            else:
                errors = check(obj)
        if not errors:
            print(f"  attempt {attempt}/{AGENT_ATTEMPTS} accepted")
            return obj
        print(f"  attempt {attempt}/{AGENT_ATTEMPTS} rejected: "
              + "; ".join(errors), file=sys.stderr)
        if attempt < AGENT_ATTEMPTS:
            prompt = (task
                      + "\n\nYOUR PREVIOUS REPLY WAS REJECTED:\n- "
                      + "\n- ".join(errors)
                      + "\nReply again with a single JSON object only.")
    raise HarnessError(f"agent failed after {AGENT_ATTEMPTS} attempts: "
                       + "; ".join(errors))


# --- field checks (local validation BEFORE anything is written) ------------

def check_summary(obj: dict) -> list[str]:
    if set(obj) != {"summary"}:
        return [f"keys must be exactly ['summary'], got {sorted(obj)}"]
    v = obj["summary"]
    if not isinstance(v, str):
        return ["summary must be a string"]
    v = v.strip()
    errs = []
    n = len(v)
    if n < 80:
        errs.append(f"summary is {n} chars (min 80)")
    if n > 600:
        errs.append(f"summary is {n} chars (max 600)")
    if not YOE_RE.search(v):
        errs.append("summary must state years of experience explicitly "
                    "(e.g. '6+ years of experience' / '6+ años de experiencia')")
    if "\n" in v:
        errs.append("summary must be a single line")
    return errs


def check_role_title(obj: dict) -> list[str]:
    if set(obj) != {"role_title"}:
        return [f"keys must be exactly ['role_title'], got {sorted(obj)}"]
    v = obj["role_title"]
    if not isinstance(v, str):
        return ["role_title must be a string"]
    v = v.strip()
    errs = []
    if not 1 <= len(v) <= 120:
        errs.append(f"role_title is {len(v)} chars (must be 1-120)")
    if "\n" in v:
        errs.append("role_title must be a single line")
    return errs


def make_add_check(remaining: int) -> Check:
    """Check for one company's "add" bullets; remaining = how many bullet
    slots the adds may still fill (6-per-role merge cap minus selections)."""
    def check(obj: dict) -> list[str]:
        if set(obj) != {"add"}:
            return [f"keys must be exactly ['add'], got {sorted(obj)}"]
        add = obj["add"]
        if not isinstance(add, list) or not add:
            return ["'add' must be a non-empty array of strings"]
        if any(not isinstance(b, str) for b in add):
            return ["every add bullet must be a string"]
        errs = []
        if len(add) > remaining:
            errs.append(f"{len(add)} bullets given, but only {remaining} "
                        f"slot(s) left (6-per-role cap minus pool selections)")
        for i, b in enumerate(add, 1):
            n = len(b.strip())
            if n < 40:
                errs.append(f"bullet {i} is {n} chars (min 40)")
            if n > 300:
                errs.append(f"bullet {i} is {n} chars (max 300)")
            if "\n" in b:
                errs.append(f"bullet {i} must be a single line")
        return errs
    return check


# --- per-field sandbox context: ONLY what that field needs ----------------

def summary_task(overlay: dict, app: dict | None,
                 resume: dict) -> tuple[str, Check]:
    lang = overlay.get("language", "en")
    role = overlay.get("role_title") or (app or {}).get("role") or "(unknown)"
    company = (app or {}).get("company") or "(unknown)"
    claims = "\n".join("- " + b for e in resume["work_experience"]
                       for b in e["bullets"])
    skills = ", ".join(c["name"] for c in resume["skills"]["categories"])
    task = f"""TASK: regenerate the "summary" field of one CV overlay.

OUTPUT: {{"summary": "<string>"}}

LIMITS:
- 80-600 characters, one single line
- state years of experience explicitly as a figure, e.g. "6+ years of
  experience" (use "6+ años de experiencia" wording when language is es)
- no filler or cliches; lead with what the job description cares about and
  mirror its exact terminology where truthful
- content language: {lang}

CONTEXT (clipped to a fixed budget — this is everything you get):
language: {lang}
target role: {role}
company: {company}
job description (excerpt):
<<<
{clip_ends(_jd(app), JD_CHARS)}
>>>
claims this CV already makes (bullets):
<<<
{clip(claims, CLAIMS_CHARS)}
>>>
skill categories: {clip(skills, SKILLS_CHARS)}
current summary (reference only — rewrite it):
<<<
{clip(overlay.get("summary"), CURRENT_CHARS)}
>>>"""
    return task, check_summary


def role_title_task(overlay: dict, app: dict | None) -> tuple[str, Check]:
    lang = overlay.get("language", "en")
    task = f"""TASK: regenerate the "role_title" field of one CV overlay —
the target job title verbatim from the job listing (used for JD mirroring;
not rendered on the resume itself).

OUTPUT: {{"role_title": "<string>"}}

LIMITS:
- 1-120 characters, one single line, no quotes around the value
- use the listing's exact title wording
- content language: {lang}

CONTEXT (clipped to a fixed budget — this is everything you get):
current role_title: {clip(overlay.get("role_title") or "(absent)", 160)}
application role: {clip((app or {}).get("role") or "(none)", 160)}
job description (excerpt):
<<<
{clip_ends(_jd(app), JD_CHARS)}
>>>"""
    return task, check_role_title


def bullets_task(entry: dict, overlay: dict, base: dict,
                 app: dict | None) -> tuple[str, Check]:
    """Sandbox for ONE company's application-specific "add" bullets."""
    company = entry["company"]
    select = entry.get("select", [])
    remaining = MAX_BULLETS - len(select)
    lang = overlay.get("language", "en")
    role = overlay.get("role_title") or (app or {}).get("role") or "(unknown)"
    src = next((e for e in base["work_experience"]
                if e["company"] == company), None)
    pool_ids = set(select)
    pool = "\n".join("- " + r["text"]
                    for r in (src or {}).get("remarks", [])
                    if r["id"] in pool_ids) or "(none selected from the pool)"
    current = "\n".join("- " + b for b in entry.get("add", [])) \
        or "(none yet)"
    task = f"""TASK: regenerate the "add" bullets for company "{company}"
on one CV overlay. "add" bullets are application-specific lines appended
after the selected pool bullets; positions, titles and dates are immutable.

OUTPUT: {{"add": ["<string>", ...]}}

LIMITS:
- 1 to {remaining} strings ({MAX_BULLETS} total bullets max per role,
  including the {len(select)} already selected from the pool)
- each 40-300 characters, one single line, no leading "- "
- grounded: no invented employers, dates, numbers, metrics, customers or
  technologies; rephrase and re-weight real facts, mirror the JD's terms
- must not duplicate the pool bullets below
- content language: {lang}

CONTEXT (clipped to a fixed budget — this is everything you get):
target role: {role}
job description (excerpt):
<<<
{clip_ends(_jd(app), JD_CHARS)}
>>>
pool bullets already selected for {company}:
<<<
{clip(pool, POOL_CHARS)}
>>>
current "add" bullets (reference — rewrite them):
<<<
{clip(current, ADD_CHARS)}
>>>"""
    return task, make_add_check(remaining)


# --- interactive picker ----------------------------------------------------

def _pick_overlay(overlays: list[tuple[str, Path]]) -> str:
    if not sys.stdin.isatty():
        fail("--regen needs a CV name when stdin is not a TTY: "
             "python3 generate/main.py --regen <stem>")
    print("Which CV to regenerate?")
    names = [s for s, _ in overlays]
    for i, name in enumerate(names, 1):
        print(f"  {i:2d}) {name}")
    while True:
        try:
            raw = input(f"CV [1-{len(names)} or name]: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            fail("cancelled")
            return names[0]  # unreachable; fail() exits
        if raw.isdigit() and 1 <= int(raw) <= len(names):
            return names[int(raw) - 1]
        if raw in names:
            return raw
        print("  not a valid choice, try again")


def _pick_fields() -> list[str]:
    while True:
        try:
            raw = input(f"Fields to regenerate ({', '.join(VALID_FIELDS)}) "
                        "[summary]: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            fail("cancelled")
            return ["summary"]  # unreachable; fail() exits
        if not raw:
            return ["summary"]
        fields = [f.strip() for f in raw.split(",") if f.strip()]
        bad = [f for f in fields if f not in VALID_FIELDS]
        if not bad:
            return fields
        print(f"  unknown field(s) {bad}; "
              f"valid: {', '.join(VALID_FIELDS)}")


# --- write-back helpers ----------------------------------------------------

def _cv_name_of(overlay: dict, base: dict) -> str:
    if overlay.get("cv_name"):
        return overlay["cv_name"]
    cv = base.get("cv_name")
    return cv["value"] if isinstance(cv, dict) else cv


def _cv_name_clashes(candidate: dict, base: dict,
                     own_stem: str) -> list[str]:
    mine = _cv_name_of(candidate, base)
    errors = []
    if mine == _cv_name_of({}, base):
        errors.append(f"cv_name {mine!r} collides with the generic base resume")
    for stem, other in discover_overlays():
        if stem != own_stem and _cv_name_of(load_json(other), base) == mine:
            errors.append(f"cv_name {mine!r} collides with overlay {stem!r}")
    return errors


def _load_application(path: Path) -> dict | None:
    app_path = path.parent / "application.json"
    if not app_path.is_file():
        return None
    data = load_json(app_path)
    return data if isinstance(data, dict) else None


def _print_task(field: str, task: str) -> None:
    print(f"--- sandbox task [{field}] ({len(task)} chars) ---")
    print(task)
    print("--- end of task ---")


def _print_value(field: str, old, new: str) -> None:
    old_s = clip(str(old) if old is not None else "(absent)", 160)
    print(f"  {field}: {len(new)} chars")
    print(f"    old: {old_s}")
    print(f"    new: {new}")


# --- the harness -----------------------------------------------------------

def regen_main(args) -> int:
    """On-demand: regenerate selected field(s) of ONE overlay through the
    fixed sandbox, write it back only after full validation, then render
    only that one PDF into dist/ (never wipe it, never touch base.json)."""
    overlays = discover_overlays()
    if not overlays:
        fail("no overlays found under jsons/")
    names = [s for s, _ in overlays]
    dups = sorted({s for s in names if names.count(s) > 1})
    if dups:
        fail(f"duplicate overlay names: {dups} "
             "(flat jsons/<name>.json vs folder jsons/<name>/)")

    interactive = args.regen == ""
    stem = _pick_overlay(overlays) if interactive else args.regen
    if stem not in names:
        fail(f"unknown CV {stem!r}; available: {', '.join(names)}")
    path = dict(overlays)[stem]

    if args.field:
        fields = [f.strip() for f in args.field.split(",") if f.strip()]
        bad = [f for f in fields if f not in VALID_FIELDS]
        if bad:
            fail(f"unknown field(s) {bad}; valid: {', '.join(VALID_FIELDS)}")
    elif interactive:
        fields = _pick_fields()
    else:
        fields = ["summary"]

    base = load_json(BASE)
    schema = load_json(SCHEMA)
    overlay = load_json(path)
    resume, pre = merge(base, overlay, max_bullets=6)
    if pre:
        print(f"[{stem}] overlay has merge errors — fix it first:",
              file=sys.stderr)
        for e in pre:
            print(f"  - {e}", file=sys.stderr)
        return 1
    app = _load_application(path)

    mode = "dry run" if args.dry_run else "agent"
    print(f"regen [{stem}] fields={','.join(fields)} via {mode} sandbox")
    candidate = copy.deepcopy(overlay)
    try:
        if "summary" in fields:
            task, check = summary_task(overlay, app, resume)
            if args.dry_run:
                _print_task("summary", task)
            else:
                new = agent_generate(task, check)["summary"].strip()
                _print_value("summary", overlay.get("summary"), new)
                candidate["summary"] = new

        if "role_title" in fields:
            task, check = role_title_task(overlay, app)
            if args.dry_run:
                _print_task("role_title", task)
            else:
                new = agent_generate(task, check)["role_title"].strip()
                _print_value("role_title", overlay.get("role_title"), new)
                candidate["role_title"] = new

        if "bullets" in fields:
            entries = [e for e in overlay.get("work_experience", [])
                       if e.get("add")]
            if not entries:
                print("  bullets: overlay has no 'add' bullets — "
                      "nothing to regenerate")
            updated = {e["company"]: e for e in copy.deepcopy(
                overlay.get("work_experience", []))}
            for e in entries:
                remaining = MAX_BULLETS - len(e.get("select", []))
                if remaining <= 0:
                    print(f"  bullets [{e['company']}]: pool selections "
                          f"already fill the {MAX_BULLETS}-bullet cap — "
                          "skipped")
                    continue
                task, check = bullets_task(e, overlay, base, app)
                if args.dry_run:
                    _print_task(f"bullets:{e['company']}", task)
                    continue
                new_add = [b.strip() for b in
                           agent_generate(task, check)["add"]]
                print(f"  bullets [{e['company']}]: "
                      f"{len(e.get('add', []))} -> {len(new_add)}")
                for b in new_add:
                    print(f"    new: {b}")
                updated[e["company"]]["add"] = new_add
            if overlay.get("work_experience"):
                candidate["work_experience"] = list(updated.values())
    except HarnessError as e:
        print(f"regen aborted: {e}", file=sys.stderr)
        print("nothing written", file=sys.stderr)
        return 1

    if args.dry_run:
        print("dry run: nothing written, no agent called")
        return 0
    if candidate == overlay:
        print("no changes")
        return 0

    # Full validation BEFORE anything hits disk: merge + schema + cv_name.
    new_resume, errs = merge(base, candidate, max_bullets=6)
    problems = errs + validate(schema, new_resume)
    problems += _cv_name_clashes(candidate, base, stem)
    if problems:
        print(f"[{stem}] candidate failed validation — nothing written:",
              file=sys.stderr)
        for e in problems:
            print(f"  - {e}", file=sys.stderr)
        return 1

    path.write_text(json.dumps(candidate, indent=2, ensure_ascii=False) + "\n",
                    encoding="utf-8")
    print(f"wrote {path.relative_to(ROOT)}")

    # On-demand render: only this PDF, dist/ untouched otherwise.
    DIST.mkdir(parents=True, exist_ok=True)
    cv_name = new_resume["cv_name"]
    pdf_path = DIST / f"{cv_name}.pdf"
    with tempfile.TemporaryDirectory(prefix="builder-md-") as tmp:
        err, infos, warns = compile_pdf(stem, new_resume, Path(tmp), pdf_path)
    for w in warns:
        print(w, file=sys.stderr)
    pages = page_count(pdf_path)
    for line in infos:
        print(line)
    if err:
        print(f"[{stem}] pdf failed: {err}", file=sys.stderr)
        return 1

    # Second output kind: one folder of page images per CV.
    imgs, img_err = pdf_to_images(pdf_path, DIST / "images" / cv_name)
    if img_err:
        print(f"[{stem}] images failed: {img_err}", file=sys.stderr)
        return 1
    n_bullets = sum(len(e["bullets"]) for e in new_resume["work_experience"])
    pages_str = f"{pages} page(s), " if pages else ""
    print(f"dist/{cv_name}.pdf  ({pages_str}"
          f"{len(new_resume['work_experience'])} positions, {n_bullets} "
          f"bullets, {len(imgs)} image(s) in "
          f"dist/images/{cv_name}/) [only this PDF regenerated]")
    for note in timeline_notes(new_resume["work_experience"]):
        print(f"  note: {note}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
