"""JSON-Schema subset validator (no external dependencies).

Checks the merged resume against builder/schema.json: type, required,
properties, additionalProperties, items, pattern, min/maxLength, minItems,
maxItems, oneOf and format (email/uri) — enough for this repo's schema.
"""

from __future__ import annotations

import re

__all__ = ["validate"]


def validate(schema: dict, doc, path: str = "$") -> list[str]:
    """Return a list of human-readable validation errors (empty = valid)."""
    errors: list[str] = []
    if not isinstance(schema, dict):
        return errors

    if "oneOf" in schema:
        subs = [validate(s, doc, path) for s in schema["oneOf"]]
        if not any(not s for s in subs):
            detail = "; ".join(f"variant {i}: {s[0]}"
                               for i, s in enumerate(subs) if s)
            errors.append(f"{path}: matches no oneOf variant ({detail})")
        return errors

    stype = schema.get("type")
    if stype and not _type_ok(doc, stype):
        errors.append(f"{path}: expected {stype}, got {type(doc).__name__}")
        return errors

    if isinstance(doc, str):
        if "pattern" in schema and not re.search(schema["pattern"], doc):
            errors.append(f"{path}: {doc!r} does not match pattern "
                          f"{schema['pattern']!r}")
        if len(doc) < schema.get("minLength", 0):
            errors.append(f"{path}: shorter than minLength "
                          f"{schema['minLength']} ({len(doc)})")
        if len(doc) > schema.get("maxLength", 10**9):
            errors.append(f"{path}: longer than maxLength "
                          f"{schema['maxLength']} ({len(doc)})")
        fmt = schema.get("format")
        if fmt == "email" and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", doc):
            errors.append(f"{path}: {doc!r} is not an email")
        if fmt == "uri" and not re.fullmatch(r"https?://\S+", doc):
            errors.append(f"{path}: {doc!r} is not an http(s) URI")

    elif isinstance(doc, list):
        if len(doc) < schema.get("minItems", 0):
            errors.append(f"{path}: fewer than minItems {schema['minItems']}")
        if len(doc) > schema.get("maxItems", 10**9):
            errors.append(f"{path}: more than maxItems {schema['maxItems']}")
        items = schema.get("items")
        if isinstance(items, dict):
            for i, el in enumerate(doc):
                errors.extend(validate(items, el, f"{path}[{i}]"))

    elif isinstance(doc, dict):
        props = schema.get("properties", {})
        for req in schema.get("required", []):
            if req not in doc:
                errors.append(f"{path}: missing required property {req!r}")
        for key, val in doc.items():
            if key in props:
                errors.extend(validate(props[key], val, f"{path}.{key}"))
            elif schema.get("additionalProperties") is False:
                errors.append(f"{path}: additional property {key!r} not allowed")
    return errors


def _type_ok(doc, stype: str) -> bool:
    return {"string": isinstance(doc, str),
            "object": isinstance(doc, dict),
            "array": isinstance(doc, list),
            "boolean": isinstance(doc, bool),
            "number": isinstance(doc, (int, float)) and not isinstance(doc, bool),
            "null": doc is None}[stype]
