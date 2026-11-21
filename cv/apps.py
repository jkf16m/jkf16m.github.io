#!/usr/bin/env python3
"""Application database — the job-application record store for the
employment system.

One application = one folder under <DATA_DIR>/applications/<slug>/
(the private cv-data repo), containing:

    application.json   record: company, role, JD, status, timeline, notes
    cv.json            tailored CV overlay (created later by the cv pipeline)
    research/          agent-generated company/role research
    questions.md       interview questions for THIS application
    projects.md        proposed portfolio projects that strengthen this case
    cv.pdf             frozen copy of the PDF that was actually sent

An index file (applications/index.json) keeps a flat, queryable view.
Commands:

    python3 apps.py register <company> <role> [--jd FILE | --jd-stdin]
    python3 apps.py list [--status STATUS]
    python3 apps.py show <slug>
    python3 apps.py set-status <slug> <status>
    python3 apps.py index          # rebuild index.json
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATA_DIR = ROOT.parent.parent / "cv-data"
DATA_DIR = Path(os.environ.get("CV_DATA_DIR", str(DEFAULT_DATA_DIR)))
APPS_DIR = DATA_DIR / "applications"
INDEX = APPS_DIR / "index.json"

STATUSES = ["saved", "investigating", "drafting", "applied",
            "interviewing", "offer", "rejected", "archived"]


def _require_data() -> None:
    if not (DATA_DIR / "base.json").exists():
        sys.exit(f"error: CV data repo not found at {DATA_DIR} — "
                 "set CV_DATA_DIR to the private cv-data checkout")


def slugify(company: str, role: str) -> str:
    def norm(s: str) -> str:
        return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return f"{norm(company)}-{norm(role)}"[:80].rstrip("-")


def load_record(slug: str) -> dict:
    path = APPS_DIR / slug / "application.json"
    if not path.exists():
        sys.exit(f"error: no application record {slug!r} under {APPS_DIR}")
    return json.loads(path.read_text())


def write_record(slug: str, record: dict) -> None:
    path = APPS_DIR / slug / "application.json"
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")


def rebuild_index() -> list[dict]:
    entries = []
    if APPS_DIR.is_dir():
        for d in sorted(APPS_DIR.iterdir()):
            f = d / "application.json"
            if f.is_file():
                r = json.loads(f.read_text())
                entries.append({
                    "slug": d.name,
                    "company": r.get("company"),
                    "role": r.get("role"),
                    "status": r.get("status"),
                    "role_title": r.get("role_title"),
                    "updated": r.get("updated"),
                    "has_jd": bool(r.get("job_description")),
                    "has_questions": (d / "questions.md").exists(),
                    "has_projects": (d / "projects.md").exists(),
                    "has_cv": (d / "cv.json").exists(),
                })
    APPS_DIR.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps(
        {"$comment": "Flat index of application records. Rebuild with: "
                     "python3 cv/apps.py index",
         "generated": datetime.now().isoformat(timespec="seconds"),
         "count": len(entries), "applications": entries},
        ensure_ascii=False, indent=2) + "\n")
    return entries


def cmd_register(args: argparse.Namespace) -> None:
    _require_data()
    slug = args.slug or slugify(args.company, args.role)
    folder = APPS_DIR / slug
    if folder.exists():
        sys.exit(f"error: {slug!r} already exists at {folder}")
    jd = ""
    if args.jd_file:
        jd = Path(args.jd_file).read_text()
    elif args.jd_stdin:
        jd = sys.stdin.read()
    folder.mkdir(parents=True)
    (folder / "research").mkdir()
    today = date.today().isoformat()
    write_record(slug, {
        "$comment": "Application record. Folders hold everything about "
                    "this application; see cv/apps.py docstring.",
        "company": args.company,
        "role": args.role,
        "status": "saved",
        "source": args.source,
        "job_description": jd,
        "timeline": {"saved": today, "applied": ""},
        "notes": [],
        "updated": today,
    })
    rebuild_index()
    print(f"registered {slug} at {folder}\n"
          f"next: investigate + generate interview questions "
          f"(see cv/skills/create-cv), then cv.json overlay")


def cmd_list(args: argparse.Namespace) -> None:
    _require_data()
    entries = rebuild_index()
    if args.status:
        entries = [e for e in entries if e["status"] == args.status]
    for e in entries:
        flags = "".join(f"{'JD' if e['has_jd'] else '--'}"
                        f"{'Q' if e['has_questions'] else '-'}"
                        f"{'P' if e['has_projects'] else '-'}"
                        f"{'C' if e['has_cv'] else '-'}")
        print(f"{e['slug']:<55} {e['status']:<12} {flags}")


def cmd_show(args: argparse.Namespace) -> None:
    _require_data()
    print(json.dumps(load_record(args.slug), ensure_ascii=False, indent=2))


def cmd_set_status(args: argparse.Namespace) -> None:
    _require_data()
    if args.status not in STATUSES:
        sys.exit(f"error: status must be one of {', '.join(STATUSES)}")
    r = load_record(args.slug)
    r["status"] = args.status
    r["updated"] = date.today().isoformat()
    if args.status == "applied" and not r["timeline"].get("applied"):
        r["timeline"]["applied"] = date.today().isoformat()
    write_record(args.slug, r)
    rebuild_index()
    print(f"{args.slug}: status -> {args.status}")


def cmd_index(_args: argparse.Namespace) -> None:
    _require_data()
    entries = rebuild_index()
    print(f"index rebuilt: {len(entries)} applications -> {INDEX}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0],
                                 prog="apps.py")
    sub = ap.add_subparsers(dest="cmd", required=True)

    r = sub.add_parser("register", help="register a new application")
    r.set_defaults(func=cmd_register)
    r.add_argument("company")
    r.add_argument("role")
    r.add_argument("--jd", dest="jd_file", help="file with the job listing")
    r.add_argument("--jd-stdin", action="store_true",
                   help="read the job listing from stdin")
    r.add_argument("--source", default="", help="where the listing came from")
    r.add_argument("--slug", default="", help="override the folder slug")

    l = sub.add_parser("list", help="list applications")
    l.set_defaults(func=cmd_list)
    l.add_argument("--status", default="")

    s = sub.add_parser("show", help="print one application record")
    s.set_defaults(func=cmd_show)
    s.add_argument("slug")

    st = sub.add_parser("set-status", help="update an application's status")
    st.set_defaults(func=cmd_set_status)
    st.add_argument("slug")
    st.add_argument("status")

    i = sub.add_parser("index", help="rebuild index.json")
    i.set_defaults(func=cmd_index)
    args = ap.parse_args(argv)
    args.func(args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
