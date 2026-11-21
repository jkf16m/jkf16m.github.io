#!/usr/bin/env python3
"""MCP stdio server — employment-system tools for per-step subagents.

Dependency-free Model Context Protocol server (JSON-RPC 2.0 over stdio,
newline-delimited). Exposes the employment-system operations as MCP tools so
different kinds of subagents can drive each step with confined access.

Tools:
    register_application   company, role, jd?, source? -> slug
    list_applications      status? -> flat index entries
    get_application        slug -> record JSON
    set_application_status slug, status
    add_application_note   slug, note (dated, appended)
    save_research          slug, file (company|role), content
    save_questions         slug, content
    save_project_proposals slug, content
    mark_project_shipped   name, url, stack[], evidence, derived_from?
    sync_site              (publish recruiter-safe data to the site)

All writes are confined to the PRIVATE cv-data repo (CV_DATA_DIR, default
../cv-data), under applications/<slug>/ or projects/. Tools never write
outside those roots; nothing is written into the public repo except what
sync_site's generated file already covers (that path belongs to sync-site).

Protocol notes: each request is one line of JSON. Handshake = initialize ->
initialized notification -> tools/list / tools/call. Responses are one line.
"""

from __future__ import annotations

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
PROJECTS_FILE = DATA_DIR / "projects" / "experience.json"
STATUSES = ["saved", "investigating", "drafting", "applied",
            "interviewing", "offer", "rejected", "archived"]
RESEARCH_FILES = {"company", "role"}

SERVER_INFO = {"name": "employment-system", "version": "0.1.0"}


class ToolError(Exception):
    pass


# --- helpers (shared logic with apps.py, kept inline to stay one file) -----

def require_data() -> None:
    if not (DATA_DIR / "base.json").exists():
        raise ToolError(
            f"cv-data repo not found at {DATA_DIR} — set CV_DATA_DIR")


def slugify(company: str, role: str) -> str:
    def norm(s: str) -> str:
        return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return f"{norm(company)}-{norm(role)}"[:80].rstrip("-")


def load_record(slug: str) -> dict:
    require_data()
    path = APPS_DIR / slug / "application.json"
    if not path.exists():
        raise ToolError(f"no application record {slug!r}")
    return json.loads(path.read_text())


def write_record(slug: str, record: dict) -> None:
    write_confined(APPS_DIR / slug / "application.json",
                   json.dumps(record, ensure_ascii=False, indent=2) + "\n")


def write_confined(path: Path, content: str) -> None:
    """Write only inside the private data repo; refuse anywhere else."""
    resolved = path.resolve()
    if not (str(resolved).startswith(str(DATA_DIR.resolve()) + os.sep)
            and resolved.suffix in (".json", ".md")):
        raise ToolError(f"write outside the data repo refused: {path}")
    resolved.parent.mkdir(parents=True, exist_ok=True)
    resolved.write_text(content)


def text_result(text: str) -> dict:
    return {"content": [{"type": "text", "text": text}]}


# --- tool implementations ---------------------------------------------------

def register_application(a: dict) -> dict:
    company, role = a["company"], a["role"]
    jd, source = a.get("jd", ""), a.get("source", "")
    slug = slugify(company, role)
    folder = APPS_DIR / slug
    if folder.exists():
        raise ToolError(f"{slug!r} already exists — use get_application")
    today = date.today().isoformat()
    write_record(slug, {
        "$comment": "Application record. See cv/apps.py docstring.",
        "company": company, "role": role, "status": "saved",
        "source": source, "job_description": jd,
        "timeline": {"saved": today, "applied": ""},
        "notes": [], "updated": today,
    })
    return text_result(f"registered {slug} — next: save_research(company|role)")


def list_applications(a: dict) -> dict:
    require_data()
    entries = []
    if APPS_DIR.is_dir():
        for d in sorted(APPS_DIR.iterdir()):
            f = d / "application.json"
            if f.is_file():
                r = json.loads(f.read_text())
                if a.get("status") and r.get("status") != a["status"]:
                    continue
                entries.append({"slug": d.name, "company": r.get("company"),
                                "role": r.get("role"),
                                "status": r.get("status"),
                                "updated": r.get("updated")})
    return text_result(json.dumps(entries, ensure_ascii=False, indent=2))


def get_application(a: dict) -> dict:
    return text_result(json.dumps(load_record(a["slug"]),
                                   ensure_ascii=False, indent=2))


def set_application_status(a: dict) -> dict:
    if a["status"] not in STATUSES:
        raise ToolError(f"status must be one of {', '.join(STATUSES)}")
    r = load_record(a["slug"])
    r["status"] = a["status"]
    r["updated"] = date.today().isoformat()
    if a["status"] == "applied" and not r["timeline"].get("applied"):
        r["timeline"]["applied"] = date.today().isoformat()
    write_record(a["slug"], r)
    return text_result(f"{a['slug']}: status -> {a['status']}")


def add_application_note(a: dict) -> dict:
    r = load_record(a["slug"])
    stamp = datetime.now().isoformat(timespec="seconds")
    r["notes"].append(f"{stamp}: {a['note']}")
    r["updated"] = date.today().isoformat()
    write_record(a["slug"], r)
    return text_result(f"{a['slug']}: note appended")


def _save_text_file(a: dict) -> dict:
    slug = a["slug"]
    load_record(slug)  # validate existence
    rel = a["_rel"]
    write_confined(APPS_DIR / slug / rel, a["content"])
    return text_result(f"{slug}: {rel} saved ({len(a['content'])} chars)")


def save_research(a: dict) -> dict:
    if a["file"] not in RESEARCH_FILES:
        raise ToolError(f"file must be one of {', '.join(sorted(RESEARCH_FILES))}")
    a["_rel"] = f"research/{a['file']}.md"
    return _save_text_file(a)


def save_questions(a: dict) -> dict:
    a["_rel"] = "questions.md"
    return _save_text_file(a)


def save_project_proposals(a: dict) -> dict:
    a["_rel"] = "projects.md"
    return _save_text_file(a)


def mark_project_shipped(a: dict) -> dict:
    require_data()
    data = json.loads(PROJECTS_FILE.read_text()) if PROJECTS_FILE.exists() \
        else {"$comment": "Recruiter-facing shipped projects, consumed by "
                          "the portfolio site.", "projects": []}
    entry = {"name": a["name"], "url": a.get("url", ""),
             "stack": [str(s) for s in a.get("stack", [])],
             "evidence": a["evidence"],
             "derived_from_applications": a.get("derived_from", [])}
    if not entry["name"]:
        raise ToolError("a shipped project needs a name")
    data["projects"] = [p for p in data["projects"] if p["name"] != entry["name"]]
    data["projects"].append(entry)
    write_confined(PROJECTS_FILE, json.dumps(data, ensure_ascii=False,
                                             indent=2) + "\n")
    return text_result(f"shipped project {entry['name']!r} recorded — "
                       f"run sync_site to publish it")


def sync_site(_a: dict) -> dict:
    import subprocess
    proc = subprocess.run(["node", str(ROOT / "sync-site.mjs")],
                          capture_output=True, text=True, cwd=ROOT,
                          timeout=60)
    out = (proc.stdout or "") + (proc.stderr or "")
    if proc.returncode != 0:
        raise ToolError(f"sync-site failed (exit {proc.returncode}): {out[:400]}")
    return text_result(out.strip() or "sync-site: done")


TOOLS = [
    {"name": "register_application",
     "description": "Register a new job application from a listing.",
     "inputSchema": {"type": "object", "required": ["company", "role"],
                     "properties": {"company": {"type": "string"},
                                    "role": {"type": "string"},
                                    "jd": {"type": "string"},
                                    "source": {"type": "string"}}}},
    {"name": "list_applications",
     "description": "List application records (optional status filter).",
     "inputSchema": {"type": "object",
                     "properties": {"status": {"type": "string"}}}},
    {"name": "get_application",
     "description": "Read one application record by slug.",
     "inputSchema": {"type": "object", "required": ["slug"],
                     "properties": {"slug": {"type": "string"}}}},
    {"name": "set_application_status",
     "description": "Update an application's status (saved, investigating, "
                    "drafting, applied, interviewing, offer, rejected, archived).",
     "inputSchema": {"type": "object", "required": ["slug", "status"],
                     "properties": {"slug": {"type": "string"},
                                    "status": {"type": "string"}}}},
    {"name": "add_application_note",
     "description": "Append a dated note to an application record.",
     "inputSchema": {"type": "object", "required": ["slug", "note"],
                     "properties": {"slug": {"type": "string"},
                                    "note": {"type": "string"}}}},
    {"name": "save_research",
     "description": "Save company or role research for an application "
                    "(markdown).",
     "inputSchema": {"type": "object", "required": ["slug", "file", "content"],
                     "properties": {"slug": {"type": "string"},
                                    "file": {"type": "string",
                                             "enum": ["company", "role"]},
                                    "content": {"type": "string"}}}},
    {"name": "save_questions",
     "description": "Save interview questions for an application (markdown).",
     "inputSchema": {"type": "object", "required": ["slug", "content"],
                     "properties": {"slug": {"type": "string"},
                                    "content": {"type": "string"}}}},
    {"name": "save_project_proposals",
     "description": "Save portfolio-project proposals for an application "
                    "(markdown).",
     "inputSchema": {"type": "object", "required": ["slug", "content"],
                     "properties": {"slug": {"type": "string"},
                                    "content": {"type": "string"}}}},
    {"name": "mark_project_shipped",
     "description": "Record a shipped portfolio project into the "
                    "recruiter-facing experience file.",
     "inputSchema": {"type": "object", "required": ["name", "evidence"],
                     "properties": {"name": {"type": "string"},
                                    "url": {"type": "string"},
                                    "stack": {"type": "array",
                                              "items": {"type": "string"}},
                                    "evidence": {"type": "string"},
                                    "derived_from": {"type": "array",
                                                     "items": {"type": "string"}}}}},
    {"name": "sync_site",
     "description": "Publish recruiter-safe shipped projects to the site "
                    "(runs cv/sync-site.mjs).",
     "inputSchema": {"type": "object", "properties": {}}},
]

HANDLERS = {
    "register_application": register_application,
    "list_applications": list_applications,
    "get_application": get_application,
    "set_application_status": set_application_status,
    "add_application_note": add_application_note,
    "save_research": save_research,
    "save_questions": save_questions,
    "save_project_proposals": save_project_proposals,
    "mark_project_shipped": mark_project_shipped,
    "sync_site": sync_site,
}


def dispatch(request: dict) -> dict | None:
    method = request.get("method", "")
    rid = request.get("id")
    is_request = "id" in request

    def reply(result=None, error=None):
        if not is_request:
            return None
        resp: dict = {"jsonrpc": "2.0", "id": rid}
        if error:
            resp["error"] = error
        else:
            resp["result"] = result
        return resp

    if method == "initialize":
        return reply({"protocolVersion": "2024-11-05",
                      "capabilities": {"tools": {}},
                      "serverInfo": SERVER_INFO})
    if method == "notifications/initialized":
        return None  # notification: nothing to answer
    if method == "tools/list":
        return reply({"tools": TOOLS})
    if method == "tools/call":
        name = request["params"]["name"]
        handler = HANDLERS.get(name)
        if handler is None:
            return reply(error={"code": -32602,
                                "message": f"unknown tool {name!r}"})
        try:
            return reply(handler(request["params"].get("arguments") or {}))
        except (ToolError, KeyError, json.JSONDecodeError) as e:
            return reply({"content": [{"type": "text", "text": str(e)}],
                          "isError": True})
    if is_request:
        return reply(error={"code": -32601, "message": f"unknown method {method}"})
    return None


def main() -> int:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            request = json.loads(line)
        except json.JSONDecodeError:
            continue
        response = dispatch(request)
        if response is not None:
            sys.stdout.write(json.dumps(response) + "\n")
            sys.stdout.flush()
    return 0


if __name__ == "__main__":
    sys.exit(main())
