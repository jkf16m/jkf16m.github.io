"""Pagination pass — keep sections from splitting across pages.

Renders are measured against the REAL PDF (pdftotext page extraction):
if a section's heading lands on one page while part of its content flows
onto the next, and the whole section would fit on a single page, the
section is moved to a fresh page (CSS page-break-before) and the document
is re-rendered. Sections taller than one page (e.g. Experience) are left
alone — they must flow.
"""

from __future__ import annotations

from pathlib import Path

from generate.pdf import extract_pages

__all__ = ["plan_breaks"]

# Section headings as emitted by render.heading()
SECTION_TITLES = ["Summary", "Experience", "Projects", "Skills",
                  "Education", "Certifications",
                  # es locale (render.STRINGS — must match exactly)
                  "Resumen", "Experiencia", "Proyectos", "Habilidades",
                  "Educación", "Certificaciones"]

# Conservative full-page budget in extracted-text lines: a section at or
# below this size can be moved wholesale to a fresh page.
CAPACITY_LINES = 55

MAX_ATTEMPTS = 4


def plan_breaks(pdf_path: Path) -> tuple[set[str], list[str]]:
    """Inspect a rendered PDF.

    Returns (titles needing a page break before them, human-readable notes).
    Empty input / missing pdftotext -> (set(), []) (rendering still works,
    sections may split).
    """
    pages = extract_pages(pdf_path)
    if not pages:
        return set(), []

    # (page index, stripped line) across the whole document
    flat = [(pi, ln.strip())
            for pi, page in enumerate(pages)
            for ln in page.splitlines()]

    # First occurrence of each section heading, in document order
    positions: list[tuple[str, int, int]] = []
    for title in SECTION_TITLES:
        for idx, (_, line) in enumerate(flat):
            if line == title:
                positions.append((title, flat[idx][0], idx))
                break
    positions.sort(key=lambda t: t[2])

    breaks: set[str] = set()
    notes: list[str] = []
    for i, (title, heading_page, heading_idx) in enumerate(positions):
        end_idx = (positions[i + 1][2] if i + 1 < len(positions)
                   else len(flat))
        section = flat[heading_idx:end_idx]
        last_page = max(pi for pi, _ in section)
        line_count = sum(1 for _, line in section if line)
        if last_page > heading_page:
            if line_count <= CAPACITY_LINES:
                breaks.add(title)
                notes.append(
                    f"section '{title}' split across pages "
                    f"{heading_page + 1}-{last_page + 1} "
                    f"({line_count} lines) -> moved whole to a fresh page")
            # else: section taller than a page, splitting is unavoidable
    return breaks, notes
