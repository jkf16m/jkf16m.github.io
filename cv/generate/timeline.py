"""Employment timeline report — informational gap/overlap notes.

Same spirit as render-cv.js' gaps report: findings never fail the build.
A hand-off of <=1 month counts as contiguous; overlaps of <=1 month are
ignored (concurrent roles are legitimate).
"""

from __future__ import annotations

import datetime as _dt

__all__ = ["timeline_notes"]


def month_idx(ym: str) -> int:
    if "/" in ym:
        m, y = ym.split("/")
        return int(y) * 12 + int(m)
    return int(ym) * 12 + 12  # year-only (education): end of year


def timeline_notes(experience: list[dict]) -> list[str]:
    notes: list[str] = []
    now = _dt.date.today()
    current = now.year * 12 + now.month
    ivs = []
    for e in experience:
        start = month_idx(e["start_date"])
        end = current if e.get("present") else month_idx(e["end_date"])
        ivs.append((e["company"], start, end, e.get("present", False)))
    # ivs is newest-first; compare consecutive (newer, older)
    for (new_c, ns, ne, _), (old_c, os_, oe, _) in zip(ivs, ivs[1:]):
        overlap = min(ne, oe) - max(ns, os_) + 1
        if overlap > 1:
            notes.append(f"overlap: {old_c} overlaps {new_c} "
                         f"({overlap} months)")
        else:
            gap = ns - oe - 1  # months strictly between older end and newer start
            if gap > 1:  # hand-off of <=1 month counts as contiguous
                notes.append(f"gap: {old_c} → {new_c} "
                             f"({gap} months between)")
    if ivs and not ivs[0][3]:
        ended = current - ivs[0][2]
        if ended > 1:
            notes.append(f"open gap: newest role ended {ended} months ago")
    return notes
