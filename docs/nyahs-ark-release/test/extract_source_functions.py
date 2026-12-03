"""Extract the 50-concept inventory from App Idea(1)(1).docx. Read-only."""
import json
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
FEATURE_SPLIT = re.compile(r"(\d+)\.\s+(.*?)(?=(?:\s+\d+\.\s+)|$)")
TITLE_RE = re.compile(r"^(\d+)\.\s+(.+)$")


def paragraph_text(paragraph):
    return "".join((node.text or "") for node in paragraph.iter(W + "t")).replace("\n", " ").strip()


def has_numbering(paragraph):
    props = paragraph.find(W + "pPr")
    return props is not None and props.find(W + "numPr") is not None


def cell_text(cell):
    return "".join((node.text or "") for node in cell.iter(W + "t")).replace("\n", " ").strip()


def extract(path):
    with zipfile.ZipFile(path) as package:
        root = ET.fromstring(package.read("word/document.xml"))
    body = root.find(W + "body")
    concepts = []
    current = None
    notes = []
    preamble = []
    closing = []
    seen_part_two = False

    def start_concept(number, title, locator):
        nonlocal current
        concepts.append({
            "number": number,
            "title": title,
            "locator": locator,
            "purpose": "",
            "notes": [],
            "features": [],
        })
        return concepts[-1]

    paragraph_index = 0
    for child in list(body):
        tag = child.tag
        if tag == W + "p":
            paragraph_index += 1
            text = paragraph_text(child)
            locator = f"paragraph {paragraph_index:04d}"
            if not text:
                continue
            title_match = TITLE_RE.match(text)
            if title_match and not has_numbering(child) and not seen_part_two:
                number = int(title_match.group(1))
                if 1 <= number <= 9:
                    current = start_concept(number, title_match.group(2), locator)
                    continue
            if text.startswith("Part II"):
                seen_part_two = True
                if current is not None:
                    current = None
                notes.append({"locator": locator, "text": text})
                continue
            if current is None and not seen_part_two:
                preamble.append({"locator": locator, "text": text})
                continue
            if seen_part_two and tag == W + "p":
                closing.append({"locator": locator, "text": text})
                continue
            if text.startswith("Purpose:"):
                current["purpose"] = text
                current["purpose_locator"] = locator
                continue
            if has_numbering(child):
                current["features"].append({"locator": locator, "text": text})
                continue
            current["notes"].append({"locator": locator, "text": text})
        elif tag == W + "tbl":
            rows = child.findall(W + "tr")
            header = [cell_text(cell) for cell in rows[0].findall(W + "tc")]
            table_number = 1 if not any(item["number"] >= 10 for item in concepts) else 2
            for row_index, row in enumerate(rows[1:], start=2):
                cells = [cell_text(cell) for cell in row.findall(W + "tc")]
                number = int(cells[0])
                features = []
                for feature_number, feature_text in FEATURE_SPLIT.findall(cells[2]):
                    features.append({
                        "locator": f"table {table_number} row {row_index:03d} feature {int(feature_number)}",
                        "text": feature_text.strip(),
                    })
                concepts.append({
                    "number": number,
                    "title": cells[1],
                    "locator": f"table {table_number} row {row_index:03d}",
                    "purpose": "",
                    "notes": [],
                    "features": features,
                    "table_header": header,
                })
    return {"preamble": preamble, "notes_before_tables": notes, "closing": closing, "concepts": concepts}


def main():
    payload = extract(sys.argv[1])
    json.dump(payload, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
