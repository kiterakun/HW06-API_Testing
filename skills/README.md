# `api-test-generator` — Agent Skill cho API Testing (HW06)

> **Đối tượng đọc:** người mới lần đầu nghe về skill này. Đọc file này là hiểu skill làm gì, khi nào dùng, chạy thế nào và output ra cái gì.
> Tài liệu chi tiết: [`SKILL_DESCRIPTION.md`](SKILL_DESCRIPTION.md)

---

## 1. Skill này là gì?

`api-test-generator` là một **Agent Skill** (tập hợp hướng dẫn + template + script) cài vào OpenCode. Nó biến OpenCode thành một **trợ lý kiểm thử API có kỷ luật**: đưa một bản API specification / codebase vào, skill sẽ dẫn bạn đi qua đúng pipeline 5 bước của bài HW06 và sinh ra toàn bộ tài liệu cần nộp.

> Nguyên tắc quan trọng: AI **không tự quyết thay bạn**. Ở giữa pipeline có cổng dừng bắt bạn review Test Design + Test Case. Phải bạn nói **PASS** thì skill mới tiếp tục sinh artifact.

## 2. Khi nào dùng?

Bạn nói chuyện với OpenCode về:
- "sinh test case cho `/api/login`", "test design cho API checkout",
- "tạo Postman collection + Newman report",
- "setup CI/CD chạy API test",
- "làm bài HW06 API Testing".

Skill tự kích hoạt (description đã được viết "pushy" để dễ trigger), kể cả khi bạn không nhắc tên skill.

## 3. Workflow 5 bước (tóm tắt)

```mermaid
flowchart LR
    B1["B1 · Xác định phạm vi API"] --> B2["B2 · Trích xuất thông tin API"]
    B2 --> B3["B3 · Test Design + ≥35 case/API"]
    B3 --> G{{"GATE #1 · Bạn review"}}
    G -- "Chưa đạt" --> B4["B4 · Sửa theo feedback"]
    B4 --> G
    G -- "PASS" --> B5["B5 · Sinh Excel / Postman / Newman / CI-CD"]
    B5 --> Z["Bàn giao"]
```

| Bước | Bạn làm gì | Skill làm gì |
|---|---|---|
| B1 | Chọn (hoặc xác nhận gợi ý) 3 API — mỗi Pool A/B/C một cái | Đề xuất mặc định nếu bạn chưa chọn |
| B2 | Trả lời các câu hỏi nếu spec thiếu | Đọc spec + code, trích endpoint/tham số/schema/security |
| B3 | **Review** Test Design + Test Case | Áp dụng EP, BVA, decision table, state transition, pairwise, security, schema |
| B4 | Gửi feedback, lặp đến khi hài lòng | Sửa toàn diện và trình lại |
| B5 | Nhận artifact + tự chạy Newman/commit | Sinh Excel, Postman, Newman script, CI/CD, bug report, README, diagram |

## 4. Cấu trúc thư mục

```
HW06-API_Testing/skills/
├── README.md                              ← bạn đang đọc
├── SKILL_DESCRIPTION.md                   ← mô tả chi tiết + diagram + pseudocode
├── WORKFLOW_REVIEW_api-test-generator.md  ← bản thiết kế đã được chốt
├── WORKFLOW.mmd / WORKFLOW.png             ← sơ đồ 5 bước + cổng review
├── TEST_GENERATOR.mmd / TEST_GENERATOR.png ← sơ đồ thiết kế test generator
├── PSEUDOCODE.py                          ← pseudocode dạng .py
└── api-test-generator/                    ← skill hoàn chỉnh (cài đặt)
    ├── SKILL.md
    ├── references/   (4 file hướng dẫn chi tiết)
    ├── templates/    (7 file template output)
    └── scripts/      (5 script: scaffold, Excel, Postman, Newman ×2)
```

Skill cũng đã được cài ở `.opencode/skills/api-test-generator/` để OpenCode dùng trực tiếp.

## 5. Output skill sinh ra

| # | Output | File |
|---|---|---|
| 1 | API Info Extraction | `01-api-info/*.md` |
| 2 | Test Design | `02-test-design/TestDesign_*.md` |
| 3 | Test Cases | `03-test-cases/TestCases.xlsx` |
| 4 | Postman Collection v2.1 | `05-postman/EShop_API_Tests.postman_collection.json` |
| 5 | Postman Environment | `05-postman/EShop_Environment.postman_environment.json` |
| 6 | Newman config + script | `06-newman/` |
| 7 | Hướng dẫn execute | `07-execution-guide/` |
| 8 | CI/CD | `08-cicd/api-tests.yml` + `CI_CD_REPORT.md` |
| 9 | Bug report | `09-bug-reports/` |
| 10 | README + self-assessment | `README.md` |
| 11 | Diagram + pseudocode | `.mmd`, `.png`, `.py`, `.md` |
| 12 | Git commit log | `11-git-log/commit-log.txt` |

> AI Audit Report / AI Critique **không** do skill này sinh — dự án đã có skill `ai-audit`.

## 6. Cài đặt & chạy nhanh

Skill đã có sẵn trong `.opencode/skills/`. Chỉ cần mở OpenCode trong thư mục dự án và nói:

```
Hãy dùng api-test-generator để sinh test case cho login, checkout và admin order status.
```

Để chạy script thủ công:
```bash
python scripts/scaffold_outputs.py --out tests
python scripts/generate_excel.py --input tests/03-test-cases/cases.json --output tests/03-test-cases/TestCases.xlsx
node scripts/generate_postman.js --input tests/03-test-cases/cases.json --out tests/05-postman --student-id 25127001
```

## 7. Lưu ý khi nộp bài (HW §11)

- Mọi request phải có header `X-Student-Id` — skill tạo pre-request script, bạn chụp screenshot console.
- Newman report hostname phải khớp deployment (`localhost`/`127.0.0.1` được nhận).
- Diagram test-generator bạn nộp phải **tự vẽ lại** — diagram trong thư mục này chỉ là tài liệu hướng dẫn thiết kế.
