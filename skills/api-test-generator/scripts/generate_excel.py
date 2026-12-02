#!/usr/bin/env python3
"""Chuyển cases.json thành workbook Excel nhiều sheet.

Usage:
    python scripts/generate_excel.py --input cases.json --output TestCases.xlsx

Yêu cầu: pip install openpyxl
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import OrderedDict
from pathlib import Path

try:
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter
except ImportError:
    print("Thiếu openpyxl. Cài đặt: pip install openpyxl", file=sys.stderr)
    raise SystemExit(1)

COLUMNS = [
    ("id", "ID", 18),
    ("api.name", "API", 22),
    ("api.method", "Method", 10),
    ("api.path", "Endpoint", 34),
    ("name", "Tên test case", 38),
    ("technique", "Kỹ thuật", 20),
    ("category", "Nhóm", 14),
    ("precondition", "Precondition", 34),
    ("testData", "Test data", 40),
    ("body", "Request body", 40),
    ("steps", "Steps", 44),
    ("expectedStatus", "Expected status", 16),
    ("expectedResponse", "Expected response", 42),
    ("aiLabel", "AI label", 16),
    ("aiReason", "AI reason", 34),
    ("isExtended", "Extend?", 12),
    ("extendReason", "Lý do extend", 36),
    ("actualResult", "Actual result", 36),
    ("status", "Status", 12),
    ("severity", "Severity", 12),
    ("bugId", "Bug ID", 18),
    ("notes", "Notes", 30),
]

HEADER_FILL = PatternFill("solid", fgColor="1F4E78")
HEADER_FONT = Font(color="FFFFFF", bold=True)


def get_value(case: dict, dotted: str):
    value = case
    for part in dotted.split("."):
        if not isinstance(value, dict):
            return ""
        value = value.get(part, "")
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    if isinstance(value, bool):
        return "YES" if value else "NO"
    return "" if value is None else str(value)


def write_sheet(ws, cases: list[dict]) -> None:
    ws.append([title for _, title, _ in COLUMNS])
    for cell in ws[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(vertical="center", wrap_text=True)
    ws.row_dimensions[1].height = 30

    for case in cases:
        ws.append([get_value(case, key) for key, _, _ in COLUMNS])

    for i, (_, _, width) in enumerate(COLUMNS, start=1):
        ws.column_dimensions[get_column_letter(i)].width = width
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)

    ws.freeze_panes = "A2"
    if cases:
        ws.auto_filter.ref = f"A1:{get_column_letter(len(COLUMNS))}{len(cases) + 1}"


def write_summary(ws, cases: list[dict], metadata: dict) -> None:
    ws.append(["Metric", "Value"])
    for cell in ws[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT

    apis = OrderedDict()
    for case in cases:
        slug = case.get("api", {}).get("slug", "unknown")
        apis[slug] = apis.get(slug, 0) + 1

    labels = OrderedDict()
    for case in cases:
        label = str(case.get("aiLabel", "")).upper() or "NONE"
        labels[label] = labels.get(label, 0) + 1

    rows = [
        ("SUT", metadata.get("sut", "")),
        ("Student ID", metadata.get("studentId", "")),
        ("Base URL", metadata.get("baseUrl", "")),
        ("Generated at", metadata.get("generatedAt", "")),
        ("Tổng số API", len(apis)),
        ("Tổng số test case", len(cases)),
    ]
    for slug, count in apis.items():
        rows.append((f"  Cases — {slug}", count))
    for label, count in labels.items():
        rows.append((f"AI label — {label}", count))
    rows.append(("Số case extend", sum(1 for c in cases if c.get("isExtended"))))
    rows.append(("Số case security", sum(1 for c in cases if c.get("category") == "security")))
    rows.append(("Số case state", sum(1 for c in cases if "state" in str(c.get("technique", "")).lower())))
    for row in rows:
        ws.append(list(row))

    ws.column_dimensions["A"].width = 34
    ws.column_dimensions["B"].width = 60
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
    ws.freeze_panes = "A2"


def main() -> int:
    parser = argparse.ArgumentParser(description="cases.json -> Excel workbook")
    parser.add_argument("--input", required=True, help="File cases.json")
    parser.add_argument("--output", required=True, help="File .xlsx đầu ra")
    args = parser.parse_args()

    src = Path(args.input)
    data = json.loads(src.read_text(encoding="utf-8"))
    cases = data.get("cases", [])
    metadata = data.get("metadata", {})

    wb = Workbook()
    summary = wb.active
    summary.title = "Summary"
    write_summary(summary, cases, metadata)

    all_ws = wb.create_sheet("All Cases")
    write_sheet(all_ws, cases)

    slugs = OrderedDict()
    for case in cases:
        slug = str(case.get("api", {}).get("slug", "unknown"))
        slugs.setdefault(slug, []).append(case)
    for slug, group in slugs.items():
        name = f"API-{slug}"[:31]
        write_sheet(wb.create_sheet(name), group)

    security = [c for c in cases if c.get("category") == "security"]
    if security:
        write_sheet(wb.create_sheet("Security"), security)

    state = [c for c in cases if "state" in str(c.get("technique", "")).lower()]
    if state:
        write_sheet(wb.create_sheet("State"), state)

    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    print(f"Đã sinh {out} — {len(cases)} case, {len(wb.sheetnames)} sheet")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
