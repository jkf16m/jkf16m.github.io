"""Shared constants, paths and small helpers for the builder pipeline."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

# cv/ — this package lives in <repo>/cv/generate/
ROOT = Path(__file__).resolve().parent.parent

# CV data (base.json, schema.json, jsons/) is PERSONAL and lives in a
# SEPARATE PRIVATE repo. Resolve via CV_DATA_DIR, else the sibling default.
DEFAULT_DATA_DIR = ROOT.parent.parent / "cv-data"
DATA_DIR = Path(os.environ.get("CV_DATA_DIR", str(DEFAULT_DATA_DIR)))

def _require(path: Path, what: str) -> Path:
    if not path.exists():
        sys.exit(
            f"error: {what} not found at {path} — set CV_DATA_DIR to the "
            f"private cv-data repo checkout (required; never falls back "
            f"to public placeholder data)")
    return path

BASE = _require(DATA_DIR / "base.json", "base.json (CV data repo)")
SCHEMA = _require(DATA_DIR / "schema.json", "schema.json (CV data repo)")
DEFAULT_OVERLAY = DATA_DIR / "jsons" / "new-cv" / "cv.json"

MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

# Overlay keys accepted by merge (everything else is a typo/unsupported)
OVERLAY_KEYS = {"$comment", "cv_name", "role_title", "summary",
                "work_experience", "skills", "projects",
                "certifications_select", "language", "contact_hide",
                "render_sections"}

# Stripped from base data before schema validation (builder-internal)
BUILDER_INTERNAL = {"$comment", "remarks"}

MAX_BULLETS = 6  # schema maxItems for work_experience.bullets


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(f"file not found: {path}")
    except json.JSONDecodeError as e:
        fail(f"invalid JSON in {path}: {e}")


def fail(msg: str) -> None:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(1)


def strip_internals(node):
    """Drop builder-internal keys ($comment, remark pools) recursively."""
    if isinstance(node, dict):
        return {k: strip_internals(v) for k, v in node.items()
                if k not in BUILDER_INTERNAL}
    if isinstance(node, list):
        return [strip_internals(v) for v in node]
    return node
