#!/usr/bin/env python3
"""Tạo khung thư mục output cho pipeline api-test-generator.

Usage:
    python scripts/scaffold_outputs.py --out <output-dir>

Không cần dependency ngoài.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

SUBDIRS = [
    "01-api-info",
    "02-test-design",
    "03-test-cases",
    "04-changes",
    "05-postman",
    "06-newman",
    "07-execution-guide",
    "08-cicd",
    "09-bug-reports/screenshots",
    "10-diagram",
    "11-git-log",
]

TEMPLATE_CASES = {
    "metadata": {
        "sut": "EShop",
        "studentId": "25127001",
        "baseUrl": "http://localhost:3000",
        "generatedAt": "",
    },
    "cases": [
        {
            "id": "EXAMPLE-TC-001",
            "api": {
                "slug": "example",
                "name": "API mẫu",
                "pool": "A",
                "method": "GET",
                "path": "/api/example",
            },
            "name": "Case mẫu — thay bằng case thật",
            "technique": "Happy path",
            "category": "functional",
            "precondition": "Backend đang chạy",
            "testData": {},
            "body": {},
            "steps": "1. Gửi request",
            "expectedStatus": 200,
            "expectedResponse": {"message": "<string>"},
            "aiLabel": "VALID",
            "aiReason": "Mẫu",
            "isExtended": False,
            "extendReason": "",
            "severity": "",
            "bugId": "",
        }
    ],
}


def main() -> int:
    parser = argparse.ArgumentParser(description="Tạo khung output api-test-generator")
    parser.add_argument("--out", required=True, help="Thư mục output gốc")
    args = parser.parse_args()

    root = Path(args.out).resolve()
    root.mkdir(parents=True, exist_ok=True)
    for sub in SUBDIRS:
        (root / sub).mkdir(parents=True, exist_ok=True)

    cases_file = root / "03-test-cases" / "cases.template.json"
    if not cases_file.exists():
        cases_file.write_text(
            json.dumps(TEMPLATE_CASES, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    print(f"Đã tạo khung output tại: {root}")
    for sub in SUBDIRS:
        print(f"  + {sub}/")
    print(f"  + 03-test-cases/cases.template.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
