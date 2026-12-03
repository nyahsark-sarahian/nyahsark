"""Validate the complete Nyah's Ark 50-PRD planning set.

This is a documentation-only guard. It does not establish implementation,
test, staging, or release status for any product concept.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
RELEASE = ROOT / "docs" / "nyahs-ark-release"
INVENTORY = RELEASE / "SOURCE_REQUIREMENTS_INVENTORY.json"
PRD_DIR = RELEASE / "prds"
SOURCE_DIR = RELEASE / "source"
GOVERNING_TRACEABILITY = RELEASE / "GOVERNING_SOURCE_TRACEABILITY.md"

GOVERNING = {
    1: SOURCE_DIR / "01_Offertory_PRD.md",
    5: SOURCE_DIR / "05_Catholic_Commerce_PRD.md",
    6: SOURCE_DIR / "06_Inclusive_Artisan_IDD_PRD.md",
}


def fail(errors: list[str], message: str) -> None:
    errors.append(message)


def normalize(value: str) -> str:
    value = value.replace("’", "'").replace("–", "-").replace("—", "-")
    return re.sub(r"\s+", " ", value.strip()).casefold()


def source_functions(concept: dict[str, object]) -> list[str]:
    """Return the verified attachment's exact user-facing function strings."""
    value = concept.get("user_facing_functions", [])
    return [str(item) for item in value] if isinstance(value, list) else []


def locator_present(text: str, concept: dict[str, object], feature_index: int) -> bool:
    """Check friendly or compact DOCX coordinates from verified metadata.

    The PRDs may show a friendly one-based locator and/or the raw zero-based
    coordinates. Agents authored both forms, so accept either while still
    requiring the concept's actual paragraph/table/row coordinates.
    """
    locator = concept.get("source_locator", {})
    if not isinstance(locator, dict):
        return False
    normalized = normalize(text)
    kind = locator.get("kind")
    if kind == "docx_paragraphs":
        span = locator.get("function_paragraph_range_zero_based", [])
        if isinstance(span, list) and span:
            paragraph = int(span[0]) + feature_index
            return normalize(f"p{paragraph}") in normalized or normalize(f"paragraph {paragraph}") in normalized
    if kind == "docx_table_row":
        paragraph = int(locator["part_heading_paragraph_index_zero_based"])
        table = int(locator["table_index_zero_based"])
        row = int(locator["row_index_zero_based"])
        cell = int(locator["functions_cell_index_zero_based"])
        compact = normalize(f"p{paragraph}/t{table}/r{row}/c{cell}") in normalized
        friendly = all(
            normalize(token) in normalized
            for token in (f"paragraph {paragraph}", f"table {table}", f"row {row}")
        ) and (
            normalize(f"functions cell {cell}") in normalized
            or normalize("functions 0/1/2") in normalized
            or normalize(f"c{cell}") in normalized
        )
        return compact or friendly
    return False


def main() -> int:
    errors: list[str] = []
    inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
    concepts = inventory.get("concepts", [])
    numbers = [int(item["number"]) for item in concepts]
    source_feature_count = sum(len(source_functions(item)) for item in concepts)

    if numbers != list(range(1, 51)):
        fail(errors, f"source concept sequence is not exactly 1..50: {numbers}")
    if source_feature_count != 314:
        fail(errors, f"expected 314 source functions, found {source_feature_count}")

    discovered: dict[int, Path] = dict(GOVERNING)
    for path in sorted(PRD_DIR.glob("*.md")):
        match = re.match(r"^(\d{2})_.*_PRD\.md$", path.name)
        if not match:
            continue
        number = int(match.group(1))
        if number in discovered:
            fail(errors, f"duplicate primary PRD number {number:02d}: {discovered[number]} and {path}")
        else:
            discovered[number] = path

    expected = set(range(1, 51))
    actual = set(discovered)
    for number in sorted(expected - actual):
        fail(errors, f"missing primary PRD {number:02d}")
    for number in sorted(actual - expected):
        fail(errors, f"unexpected PRD number {number:02d}")

    concept_by_number = {int(item["number"]): item for item in concepts}
    feature_ids: set[str] = set()
    validated_feature_count = 0
    governing_traceability = (
        GOVERNING_TRACEABILITY.read_text(encoding="utf-8")
        if GOVERNING_TRACEABILITY.exists()
        else ""
    )

    for number in sorted(expected & actual):
        path = discovered[number]
        text = path.read_text(encoding="utf-8")
        concept = concept_by_number[number]
        if number not in GOVERNING:
            if normalize(concept["title"]) not in normalize(text[:1200]):
                fail(errors, f"{path.name}: exact concept title is missing from the opening")
        elif not re.search(rf"(?mi)^#\s+PRD\s+{number:02d}\b", text[:1200]):
            fail(errors, f"{path.name}: governing PRD number {number:02d} is missing from the opening")

        if number not in GOVERNING:
            section_positions: list[int] = []
            for section in range(1, 15):
                match = re.search(rf"(?m)^##\s+{section}\.\s+", text)
                if not match:
                    fail(errors, f"{path.name}: missing required section {section}")
                else:
                    section_positions.append(match.start())
            if len(section_positions) == 14 and section_positions != sorted(section_positions):
                fail(errors, f"{path.name}: required sections are not in 1..14 order")

            for index, feature_text in enumerate(source_functions(concept), start=1):
                feature_id = f"SRC-{number:02d}-F{index:03d}"
                if feature_id in feature_ids:
                    fail(errors, f"duplicate feature id {feature_id}")
                feature_ids.add(feature_id)
                if feature_id not in text:
                    fail(errors, f"{path.name}: missing {feature_id}")
                if normalize(feature_text) not in normalize(text):
                    fail(errors, f"{path.name}: source text missing for {feature_id}: {feature_text}")
                if not locator_present(text, concept, index - 1):
                    fail(errors, f"{path.name}: source locator missing for {feature_id}")
                validated_feature_count += 1
        else:
            # The first three PRDs are immutable governing sources with their own
            # established identifiers. The non-primary crosswalk adds the common
            # stable IDs, exact source text and verified locators without changing
            # the authoritative files merely to conform their heading structure.
            for index, feature_text in enumerate(source_functions(concept), start=1):
                feature_id = f"SRC-{number:02d}-F{index:03d}"
                if feature_id in feature_ids:
                    fail(errors, f"duplicate feature id {feature_id}")
                feature_ids.add(feature_id)
                if feature_id not in governing_traceability:
                    fail(errors, f"GOVERNING_SOURCE_TRACEABILITY.md: missing {feature_id}")
                if normalize(feature_text) not in normalize(governing_traceability):
                    fail(errors, f"GOVERNING_SOURCE_TRACEABILITY.md: source text missing for {feature_id}: {feature_text}")
                if not locator_present(governing_traceability, concept, index - 1):
                    fail(errors, f"GOVERNING_SOURCE_TRACEABILITY.md: source locator missing for {feature_id}")
                validated_feature_count += 1

    if len(feature_ids) != source_feature_count:
        fail(errors, f"expected {source_feature_count} unique stable source IDs, found {len(feature_ids)}")

    referenced = set(re.findall(r"`([^`]+\.md)`", (RELEASE / "PRD_INDEX.md").read_text(encoding="utf-8"))) if (RELEASE / "PRD_INDEX.md").exists() else set()
    if len(discovered) == 50 and len(referenced) < 50:
        fail(errors, f"PRD_INDEX.md references only {len(referenced)} distinct Markdown paths; expected at least 50")

    result = {
        "concepts": len(concepts),
        "primary_prds": len(discovered),
        "source_functions": source_feature_count,
        "validated_function_placements": validated_feature_count,
        "new_prds": len([number for number in discovered if number not in GOVERNING]),
        "errors": errors,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
