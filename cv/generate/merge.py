"""Merge base.json + an overlay into the final resume document.

Positions (title/company/dates) are immutable — the overlay can only select
or add contributions ('remarks' in base -> 'bullets' in the result), reorder
skill categories, and choose projects/certifications.
"""

from __future__ import annotations

import copy

from generate.common import (MAX_BULLETS, OVERLAY_KEYS, strip_internals)

__all__ = ["merge"]


def _cv_name(base: dict, overlay: dict) -> str:
    """Output PDF name: overlay 'cv_name' wins, else base 'cv_name'
    (plain string or {value} object)."""
    if overlay.get("cv_name"):
        return overlay["cv_name"]
    cv = base.get("cv_name")
    if isinstance(cv, dict):
        return cv["value"]
    return cv


def start_key(item: dict) -> tuple:
    m, y = item["start_date"].split("/")
    return (int(y), int(m))


def merge(base: dict, overlay: dict,
          max_bullets: int | None = MAX_BULLETS) -> tuple[dict, list[str]]:
    """Produce the final resume document + a list of merge errors.

    max_bullets caps bullets per role for tailored overlays (schema still
    enforces its own hard cap); pass None for the generic base resume.
    """
    errors: list[str] = []

    unknown = set(overlay) - OVERLAY_KEYS
    if unknown:
        errors.append(f"overlay has unknown keys: {sorted(unknown)} "
                      f"(allowed: {sorted(OVERLAY_KEYS - {'$comment'})})")

    summary = overlay.get("summary")
    if not summary:
        errors.append("overlay must provide 'summary'")

    # --- work experience: positions immutable, remarks selected per overlay
    base_exp = {e["company"]: e for e in base["work_experience"]}
    experience: list[dict] = []
    selections = overlay.get("work_experience") or []
    if not selections:
        errors.append("overlay must provide 'work_experience' selections")
    for entry in selections:
        bad = set(entry) - {"company", "select", "add"}
        if bad:
            errors.append(f"work_experience entry has keys {sorted(bad)} — "
                          "positions are immutable (company/select/add only)")
            continue
        company = entry.get("company", "?")
        src = base_exp.get(company)
        if src is None:
            errors.append(f"unknown company in overlay: {company!r}")
            continue
        pool = {r["id"]: r["text"] for r in src["remarks"]}
        chosen: list[str] = []
        for rid in entry.get("select", []):
            if rid not in pool:
                errors.append(f"{company}: unknown remark id {rid!r}")
                continue
            chosen.append(pool[rid])
        chosen.extend(entry.get("add", []))
        if not chosen:
            errors.append(f"{company}: no remarks selected")
        if max_bullets is not None and len(chosen) > max_bullets:
            errors.append(f"{company}: {len(chosen)} bullets selected, "
                          f"tailored overlay allows max {max_bullets}")
        item = {k: src[k] for k in
                ("title", "company", "location", "start_date", "end_date",
                 "present") if k in src}
        item["bullets"] = chosen
        experience.append(item)
    experience.sort(key=start_key, reverse=True)  # reverse-chronological

    # --- skills: inventory immutable, overlay may only reorder categories
    categories = copy.deepcopy(base["skills"]["categories"])
    order = (overlay.get("skills") or {}).get("order")
    if order:
        by_name = {c["name"]: c for c in categories}
        unknown_cats = [n for n in order if n not in by_name]
        if unknown_cats:
            errors.append(f"skills.order unknown categories: {unknown_cats}")
        chosen_names = set(order)
        categories = ([by_name[n] for n in order if n in by_name]
                      + [c for c in categories if c["name"] not in chosen_names])

    # --- projects: facts immutable, remarks selected per overlay
    base_proj = {p["name"]: p for p in base["projects"]}
    projects: list[dict] = []
    # render_sections: overlay overrides the base toggle (per-application
    # section visibility, e.g. show projects only on one CV).
    show_projects = (overlay.get("render_sections")
                     or base.get("render_sections") or {}).get("projects", True)
    for psel in (overlay.get("projects", []) if show_projects else []):
        name = psel.get("name", "?")
        src = base_proj.get(name)
        if src is None:
            errors.append(f"unknown project in overlay: {name!r}")
            continue
        pool = {r["id"]: r["text"] for r in src["remarks"]}
        chosen = []
        for rid in psel.get("select", []):
            if rid not in pool:
                errors.append(f"project {name}: unknown remark id {rid!r}")
                continue
            chosen.append(pool[rid])
        # 'add': application-specific bullets (e.g. hand translations for an
        # ES overlay) appended after the selected pool bullets. Schema limits
        # are enforced later by validate() on the merged bullets array.
        chosen += [b.strip() for b in psel.get("add", [])]
        if not chosen:
            errors.append(f"project {name}: no remarks selected")
        item = {k: src[k] for k in ("name", "tech", "link") if k in src}
        item["bullets"] = chosen
        projects.append(item)

    # --- certifications: select by name, default all
    certifications = copy.deepcopy(base["certifications"])
    cert_sel = overlay.get("certifications_select")
    if cert_sel is not None:
        by_name = {c["name"] if isinstance(c, dict) else c: c
                   for c in certifications}
        missing = [n for n in cert_sel if n not in by_name]
        if missing:
            errors.append(f"certifications_select unknown: {missing}")
        certifications = [by_name[n] for n in cert_sel if n in by_name]

    resume: dict = {"name": base["name"],
                    "cv_name": _cv_name(base, overlay),
                    "contact": strip_internals(base["contact"]),
                    "summary": summary,
                    "skills": {"categories": categories},
                    "work_experience": experience,
                    "education": strip_internals(base["education"]),
                    "projects": projects,
                    "languages": strip_internals(base.get("languages", [])),
                    "certifications": certifications}
    # Per-overlay contact hiding: drop fields (e.g. github) from the RENDERED
    # contact line. Only optional fields are safe to hide — schema still
    # requires email/phone/location, so hiding those fails validation.
    for field in overlay.get("contact_hide", []):
        if field in ("email", "phone", "location"):
            errors.append(f"contact_hide: {field!r} is required, cannot hide")
        elif field not in resume["contact"]:
            errors.append(f"contact_hide: unknown contact field {field!r}")
        else:
            del resume["contact"][field]
    # render locale ("en" default / "es") — validated by schema enum
    resume["language"] = overlay.get("language", "en")
    if overlay.get("role_title"):
        resume["target"] = {"role_title": overlay["role_title"]}
    return resume, errors
