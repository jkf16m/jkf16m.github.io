"""Harvard ATS markdown renderer.

Structure follows the Harvard FAS Mignone Center for Career Success
Bullet Point Resume Template (resume-bullets.pdf) + Resume Sample:

- centered name (slightly larger), single centered contact line with
  bullet separators (all in the document BODY, never header/footer)
- centered, title-case section headings: Summary / Experience / Projects /
  Skills / Education / Certifications — localized via resume["language"]
  (es: Resumen / Experiencia / Proyectos / Habilidades / Educación /
  Certificaciones)
- experience rows: organization (bold) + location right-aligned, then
  title + period right-aligned (DOM order = ATS reading order)
- action-verb bullets, reverse-chronological
- skills as atomic comma-separated terms per category, plus Harvard's
  "Language:" line
"""

from __future__ import annotations

from generate.common import MONTH_ABBR

__all__ = ["render", "fmt_month", "fmt_period", "STRINGS"]

# Render strings per resume["language"] (overlay key, default "en").
# Section titles must stay in sync with paginate.SECTION_TITLES.
STRINGS = {
    "en": {"Summary": "Summary", "Experience": "Experience",
           "Projects": "Projects", "Skills": "Skills",
           "Education": "Education", "Certifications": "Certifications",
           "present": "Present", "language": "Language",
           "months": MONTH_ABBR},
    "es": {"Summary": "Resumen", "Experience": "Experiencia",
           "Projects": "Proyectos", "Skills": "Habilidades",
           "Education": "Educación", "Certifications": "Certificaciones",
           "present": "Presente", "language": "Idioma",
           "months": ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
                      "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]},
}


def fmt_month(s: str, lang: str = "en") -> str:
    """'07/2023' -> 'Jul 2023' (en) / 'Jul 2023' (es, localized abbr);
    '2017' -> '2017'."""
    if "/" not in s:
        return s
    m, y = s.split("/")
    months = STRINGS.get(lang, STRINGS["en"])["months"]
    return f"{months[int(m) - 1]} {y}"


def fmt_period(entry: dict, lang: str = "en") -> str:
    start = fmt_month(entry["start_date"], lang)
    if entry.get("present"):
        return f"{start} – {STRINGS.get(lang, STRINGS['en'])['present']}"
    return f"{start} – {fmt_month(entry['end_date'], lang)}"


def row(left: str, right: str | None = None) -> str:
    """Harvard tab-aligned row: left content / right content (date, place)."""
    if right:
        return ('<div style="display:flex; justify-content:space-between">'
                f"<span>{left}</span><span>{right}</span></div>")
    return f"<div>{left}</div>"


def heading(title: str) -> str:
    # Trailing newline guarantees a blank line before any markdown content:
    # CommonMark keeps consuming markdown as part of the preceding HTML
    # block otherwise (bold/lists would render literally).
    return (f'<p align="center" style="margin:0.45em 0 0.1em 0">'
            f"<strong>{title}</strong></p>\n")


def render(resume: dict, page_breaks: set[str] | None = None) -> str:
    """Render the resume as Harvard ATS markdown.

    page_breaks: section titles that must start on a fresh page (used by
    the pagination pass when a section would otherwise split across pages).
    """
    breaks = page_breaks or set()
    lang = resume.get("language", "en")
    s = STRINGS.get(lang, STRINGS["en"])

    def H(title: str) -> str:
        # Blank line before the break div keeps it outside the preceding
        # markdown list/paragraph (CommonMark lazy-continuation safety).
        prefix = ("\n<div style=\"page-break-before: always;\"></div>\n"
                  if title in breaks else "")
        return prefix + heading(title)

    out: list[str] = []

    # Name + contact line (in the BODY — never a header/footer)
    out.append(f'<p align="center" style="margin:0">'
               f'<strong style="font-size:1.35em">{resume["name"]}</strong></p>')
    c = resume["contact"]
    # Home location deliberately NOT rendered (privacy); it stays in the data
    # because schema.json requires contact.location.
    parts = [c["email"], c["phone"]]
    if c.get("linkedin"):
        parts.append(f'<a href="{c["linkedin"]}">'
                     f'{c["linkedin"].removeprefix("https://www.")}</a>')
    if c.get("github"):
        parts.append(f'<a href="{c["github"]}">'
                     f'{c["github"].removeprefix("https://")}</a>')
    out.append(f'<p align="center" style="margin:0.1em 0 0.4em 0">'
               f'{" &bull; ".join(parts)}</p>')

    # Summary
    out.append(H(s["Summary"]))
    out.append(resume["summary"])

    # Experience — reverse-chronological (already sorted by merge)
    out.append(H(s["Experience"]))
    for i, e in enumerate(resume["work_experience"]):
        if i:
            out.append("")
        out.append(row(f"<strong>{e['company']}</strong>", e.get("location")))
        out.append(row(e["title"], fmt_period(e, lang)))
        out.append("")
        for b in e["bullets"]:
            out.append(f"- {b}")

    # Projects — same entry shape as experience
    if resume["projects"]:
        out.append("")
        out.append(H(s["Projects"]))
        for i, p in enumerate(resume["projects"]):
            if i:
                out.append("")
            tech = ", ".join(p.get("tech", []))
            out.append(row(f"<strong>{p['name']}</strong>", tech or None))
            out.append("")
            for b in p["bullets"]:
                out.append(f"- {b}")

    # Skills — atomic terms per category + Harvard's Language line.
    # Hard breaks (trailing two spaces) keep each line separate without
    # paragraph spacing, so the block stays compact for one-page layouts.
    out.append("")
    out.append(H(s["Skills"]))
    skill_lines = [f"**{cat['name']}:** {', '.join(cat['items'])}"
                   for cat in resume["skills"]["categories"]]
    if resume.get("languages"):
        langs = "; ".join(f"{lang['name']} — {lang['proficiency']}"
                          for lang in resume["languages"])
        skill_lines.append(f"**{s['language']}:** {langs}")
    out.append("  \n".join(skill_lines))

    # Education — institution row, then degree + dates row
    out.append("")
    out.append(H(s["Education"]))
    for i, ed in enumerate(resume["education"]):
        if i:
            out.append("")
        out.append(f"<div><strong>{ed['institution']}</strong></div>")
        period = fmt_month(ed["start_date"], lang)
        if ed.get("end_date"):
            period = f"{period} – {fmt_month(ed['end_date'], lang)}"
        out.append(row(ed["degree"], period))

    # Certifications — plain list (standard ATS heading); link text is the
    # certificate name so the PDF text layer stays compact (URL is clickable,
    # but the raw URL is not printed).
    if resume.get("certifications"):
        out.append("")
        out.append(H(s["Certifications"]))
        for cert in resume["certifications"]:
            if isinstance(cert, dict):
                out.append(f'- <a href="{cert["link"]}">{cert["name"]}</a>')
            else:
                out.append(f"- {cert}")

    return "\n".join(out) + "\n"
