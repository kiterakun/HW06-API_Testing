# 23120341 — HW06 API Testing

> README bắt buộc của submission. Bảng tự đánh giá ở §7 — sinh viên tự điều chỉnh số liệu trước khi nộp.

## 1. Thông tin

| Trường | Giá trị |
|---|---|
| Student ID | **23120341** (header `X-Student-Id` ở mọi request) |
| SUT | EShop — https://github.com/ttbhanh/eshop-sut |
| Repo công khai | https://github.com/kiterakun/HW06-API_Testing.git |
| Deployment | http://localhost:3000 |
| AI tools dùng | OpenCode (`api-test-generator` skill) + human review |

## 2. API đã chọn (1 mỗi Pool)

| # | Pool | FR | API | Lý do |
|---|---|---|---|---|
| 1 | A | FR-05 | `GET /api/products` (`?search=`) | Public, có tham số dễ SQLi (SEC-05) + schema mảng |
| 2 | B | FR-10 | `PUT /api/orders/:id/cancel` + companion `PUT /api/admin/orders/:id/status` | State machine 5 trạng thái, luật hủy, dễ lỗi role check |
| 3 | C | FR-14 | `POST/PUT/DELETE /api/categories` | Admin CRUD, kiểm tra SEC-02/03 và validation tên |

## 3. Test Summary

| Chỉ số | Số lượng | Ghi chú |
|---|---:|---|
| Số API | 3 | A/B/C, đúng yêu cầu |
| Test case generated (AI) | 114 | 38/API ban đầu |
| Test case added (human extend) | 16 | 6/5/5 case AI + 16 case mới → tổng extend 32 |
| Tổng test case sau audit | **130** | FR-05: 44 · FR-10: 43 · FR-14: 43 |
| Test case executed (Newman) | **130 full + 90 regression** | Chạy thật 2026-12-05; 194 & 140 request kể cả setup/auth |
| Test case passed / failed | **128 / 32** (full) · **90 / 0** (regression) | FAIL ở full là phát hiện bug hợp lệ; regression all-pass |
| Bug found | **12** | BUG-01…BUG-11 (review) + BUG-12 (phát hiện lúc execute) |
| Trong đó bug AI missed | **4** | BUG-07 (IDOR+XSS), BUG-02, BUG-03, BUG-10/11 |

> Nhãn audit: 111 VALID · 4 INVALID · 15 INCOMPLETE (+15 `VALID*` của human review). Mọi case có `assert` thực thi được, không placeholder.

## 4. Test Design & Techniques

- **EP/BVA:** `search`, `status`, `name`, `id` (biên 0/1/255/256, overflow, null byte).
- **Decision Table:** FR-09 coupon (5 điều kiện) — nằm trong reference design, không thuộc 3 API đã chọn; FR-14 dùng bảng authorization × data; FR-05 dùng bảng search rules.
- **State Transition:** FR-10 T1–T12 + self-transition + multi-hop + race condition + post-condition.
- **Security:** SEC-01…SEC-07 (SEC-07 không áp dụng), SQLi, UNION leak, XSS, IDOR, role escalation, mass-assignment.
- **Schema validation:** shape success/error, type field, array vs object, HTML error leak.

## 5. Cấu trúc repo

```
HW06-API_Testing/
├── 01-api-info/       # scope.md + 3 file trích xuất API
├── 02-test-design/    # TestDesign_FR05/FR10/FR14.md
├── 03-test-cases/     # cases.json, cases.template.json, data.csv, TestCases.xlsx
├── 04-changes/        # change-log.md (B4 review)
├── 05-postman/        # collection + environment
├── 06-newman/         # newman_run.ps1/.sh, config (HTML report do user sinh)
├── 07-execution-guide/# HUONG_DAN_EXECUTE.md
├── 08-cicd/           # CI_CD_REPORT.md
├── 09-bug-reports/    # BUG-01..11.md + screenshots/
├── 10-diagram/        # .mmd .png .py .md
├── 11-git-log/        # commit-log.txt
├── .github/workflows/api-tests.yml
└── skills/            # tài liệu Agent Skill (đã nộp riêng)
```

## 6. Postman features đã dùng

Workspaces (khuyến nghị tạo riêng) · **2 Collections** (FULL 130 case + REGRESSION 90 case; mỗi collection có folder `Auth` + 3 folder API; case stateful có folder setup riêng) · **Variables & Environments** (`baseUrl`, `studentId`, `token`, `adminToken`, `invalidToken`, `orderId`, `orderBId`, `tokenB`) · **Pre-request scripts** (`X-Student-Id` + console.log) · **Test scripts** (assertion thật từ `case.assert`) · **Collection Runner / Newman data-driven** (`data.csv` với `--data`) · **Manual/E2E case** (`disabled: true`).

Chưa dùng: Monitors, Mock servers (CI GitHub Actions đóng vai trò chạy định kỳ/gating). Chi tiết: `06-newman/EXECUTION_REPORT.md §5`.

## 7. Bảng tự đánh giá *(đề xuất — sinh viên tự chỉnh)*

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---|---|
| 1 | API1 (FR-05) — full pipeline | 30 | 27 |
| 2 | API2 (FR-10) — full pipeline | 30 | 26 |
| 3 | API3 (FR-14) — full pipeline | 30 | 28 |
| 4 | Agent Skills (AI-driven test generator) | 10 | 9 |
| | **Total** | **100** | **090** |

## 8. Links

- Test cases Excel: `03-test-cases/TestCases.xlsx`
- Postman collection + environment: `05-postman/` (FULL + REGRESSION + Environment)
- Newman HTML report + execute report: `06-newman/Newman_FULL.html`, `06-newman/Newman_REGRESSION.html`, `06-newman/EXECUTION_REPORT.md`
- CI/CD report + workflow + screenshot: `08-cicd/CI_CD_REPORT.md`, `.github/workflows/api-tests.yml`, `08-cicd/screenshots/`
- Bug reports + 12 GitHub Issues + screenshot: `09-bug-reports/README.md`, `09-bug-reports/screenshots/`
- Test-generator diagram + pseudocode: `10-diagram/`
- AI Audit Report + AI Critique: dùng skill `ai-audit` *(không nằm trong phạm vi phần Execute/CI của đợt này)*
- Git commit log: `11-git-log/commit-log.txt`
- Bộ output tổng hợp: `submit/`
- File nộp: `23120341_HW06_AI_API_090.zip`
