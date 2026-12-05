# 23120341 — HW06 API Testing — Bộ output nộp

> Tất cả file trong thư mục này là bản tổng hợp (copy) từ repo công khai
> https://github.com/kiterakun/HW06-API_Testing.
> Các con số đều lấy từ Newman JSON/HTML và GitHub Actions run thật — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Student ID | **23120341** (header `X-Student-Id` ở mọi request) |
| SUT | EShop — https://github.com/ttbhanh/eshop-sut |
| Repo công khai | https://github.com/kiterakun/HW06-API_Testing |
| Deployment local | `http://127.0.0.1:3000` (hostname hợp lệ theo HW §11) |
| AI tools | OpenCode (`api-test-generator` skill) + human review |
| Phần làm trong đợt này | Execute · Bug reports · Postman features · CI/CD |

## 2. API đã chọn (1 mỗi Pool)

| # | Pool | FR | API |
|---|---|---|---|
| 1 | A | FR-05 | `GET /api/products` (`?search=`) |
| 2 | B | FR-10 | `PUT /api/orders/:id/cancel` + `PUT /api/admin/orders/:id/status` |
| 3 | C | FR-14 | `POST/PUT/DELETE /api/categories` |

## 3. Test summary

| Chỉ số | Số lượng | Ghi chú |
|---|---:|---|
| Số API | 3 | A/B/C |
| Test case AI sinh | 114 | 38/API |
| Test case human extend | 16 | ≥5/API |
| Tổng test case sau audit | **130** | FR-05: 44 · FR-10: 43 · FR-14: 43 |
| Test case executed (Newman full) | **130** (+64 setup/auth = 194 request) | 361 assertion, 66 fail |
| Test case executed (Newman regression CI) | **90** (+50 setup/auth = 140 request) | 249 assertion, **0 fail** |
| Test case passed / failed (full) | **128 / 32** | FAIL = phát hiện bug hợp lệ |
| Bug found | **12** | 11 từ review + BUG-12 phát hiện lúc execute |
| GitHub Issue đã tạo | **12** | [#1](https://github.com/kiterakun/HW06-API_Testing/issues/1) … [#12](https://github.com/kiterakun/HW06-API_Testing/issues/12), mỗi issue có screenshot |

## 4. Bảng tự đánh giá

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---:|---:|
| 1 | API1 (FR-05) — full pipeline | 30 | 27 |
| 2 | API2 (FR-10) — full pipeline | 30 | 26 |
| 3 | API3 (FR-14) — full pipeline | 30 | 28 |
| 4 | Agent Skills (AI-driven test generator) | 10 | 9 |
| | **Total** | **100** | **090** |

## 5. Cấu trúc bộ nộp

| Thư mục | Nội dung |
|---|---|
| `01-report/` | `EXECUTION_REPORT.md`, `CI_CD_REPORT.md`, `change-log.md`, `git-commit-log.txt` |
| `02-test-design/` | `scope.md`, 3 file TestDesign (FR-05/FR-10/FR-14) |
| `03-test-cases/` | `TestCases.xlsx` (7 sheet), `cases.json` (130 case), `data.csv` |
| `04-postman/` | FULL + REGRESSION collection, Environment. Features dùng: xem `01-report/EXECUTION_REPORT.md §5` |
| `05-newman/` | 2 HTML report + JSON + CLI log + failure analysis + script chạy lại |
| `06-bug-reports/` | 12 bug report, 12 screenshot PNG, `evidence.json`, `issue-links.json`, issue bodies |
| `07-cicd/` | `CI_CD_REPORT.md`, workflow YAML, 2 screenshot run |
| `08-generator/` | Diagram (MMD/PNG), design MD, pseudocode PY |

## 6. Postman features đã dùng

Workspaces · 2 Collections (FULL 130 + REGRESSION 90) · Folders (`Auth`, 3 API, setup riêng cho case stateful) ·
Collection/Environment variables (`baseUrl`, `studentId`, `token`, `adminToken`, `invalidToken`, `orderId`, `orderBId`, `tokenB`) ·
Pre-request scripts (`X-Student-Id` + console.log) · Test scripts (assertion thật) ·
Collection Runner / Newman data-driven (`data.csv`) · Manual/E2E case (`disabled: true`).
Chưa dùng: Monitors, Mock servers (GitHub Actions đóng vai trò gating).

## 7. Bằng chứng nhanh

| Bằng chứng | Đường dẫn / Link |
|---|---|
| Header `X-Student-Id` | `06-bug-reports/screenshots/x-student-id.png` |
| Newman full HTML | `05-newman/Newman_FULL.html` |
| Newman regression HTML | `05-newman/Newman_REGRESSION.html` |
| CI run 1 — all pass | https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517603582 · `07-cicd/screenshots/cicd-run1-pass.png` |
| CI run 2 — one fail | https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517776517 · `07-cicd/screenshots/cicd-run2-fail.png` |
| CI run 3 — revert xanh | https://github.com/kiterakun/HW06-API_Testing/actions/runs/47517928441 |
| Bug issues + screenshot | `06-bug-reports/README.md`, `06-bug-reports/screenshots/` |

## 8. Lưu ý

AI Audit Report + AI Critique (§9/§10) không nằm trong phạm vi phần Execute/CI/CD của đợt này;
có thể sinh riêng bằng skill `ai-audit` trong `.opencode/skills/ai-audit` trước khi nộp zip cuối cùng.
