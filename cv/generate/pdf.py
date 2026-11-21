"""PDF rendering step: markdown -> PDF via the repo's md-to-pdf (node).

Thin subprocess wrapper around generate/md2pdf.js, plus a page-count
helper (uses poppler's pdfinfo when available, purely for logging).
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

__all__ = ["md_to_pdf", "page_count", "extract_pages", "pdf_to_images"]

MD2PDF_JS = Path(__file__).resolve().parent / "md2pdf.js"


def md_to_pdf(md_path: Path, pdf_path: Path, stylesheet: Path) -> str | None:
    """Render md_path to pdf_path. Returns None on success, else an error."""
    node = shutil.which("node")
    if not node:
        return "node not found on PATH (needed for md-to-pdf)"
    proc = subprocess.run(
        [node, str(MD2PDF_JS), str(md_path), str(pdf_path), str(stylesheet)],
        capture_output=True, text=True, cwd=MD2PDF_JS.parent.parent.parent)
    if proc.returncode != 0:
        return (proc.stderr or proc.stdout or "md2pdf.js failed").strip()
    if not pdf_path.is_file():
        return "md2pdf.js exited 0 but produced no PDF"
    return None


def page_count(pdf_path: Path) -> int | None:
    pdfinfo = shutil.which("pdfinfo")
    if not pdfinfo:
        return None
    proc = subprocess.run([pdfinfo, str(pdf_path)],
                          capture_output=True, text=True)
    if proc.returncode != 0:
        return None
    for line in proc.stdout.splitlines():
        if line.startswith("Pages:"):
            try:
                return int(line.split()[1])
            except (IndexError, ValueError):
                return None
    return None


def pdf_to_images(pdf_path: Path, images_dir: Path,
                  dpi: int = 150) -> tuple[list[Path] | None, str | None]:
    """Render each PDF page to a PNG in images_dir (one folder per CV).

    Uses poppler's pdftoppm. Returns (page image paths | None, error | None);
    paths is None only when pdftoppm is unavailable or the run fails.
    """
    pdftoppm = shutil.which("pdftoppm")
    if not pdftoppm:
        return None, "pdftoppm not found on PATH (needed for image output)"
    images_dir.mkdir(parents=True, exist_ok=True)
    for old in images_dir.glob("page-*.png"):
        old.unlink()
    prefix = images_dir / "page"
    proc = subprocess.run(
        [pdftoppm, "-png", "-r", str(dpi), str(pdf_path), str(prefix)],
        capture_output=True, text=True)
    if proc.returncode != 0:
        return None, (proc.stderr or "pdftoppm failed").strip()
    pages = sorted(images_dir.glob("page-*.png"))
    if not pages:
        return None, "pdftoppm exited 0 but produced no page images"
    return pages, None


def extract_pages(pdf_path: Path) -> list[str] | None:
    """Text of each page (form-feed separated), or None if unavailable."""
    pdftotext = shutil.which("pdftotext")
    if not pdftotext:
        return None
    proc = subprocess.run([pdftotext, str(pdf_path), "-"],
                          capture_output=True, text=True)
    if proc.returncode != 0:
        return None
    return proc.stdout.split("\f")
