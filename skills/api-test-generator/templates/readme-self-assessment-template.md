# <StudentID> — HW06 API Testing

> README bắt buộc của submission. Chứa bảng tự đánh giá + test summary.
> File nộp: `<StudentID>_HW06_AI_API_<SelfAssessedGrade>.zip`

## 1. Thông tin

| Trường | Giá trị |
|---|---|
| Student ID | <2612xxxx> |
| SUT | EShop — https://github.com/ttbhanh/eshop-sut |
| Repo công khai | <link GitHub repo> |
| Deployment | http://localhost:3000 |
| AI tools dùng | <OpenCode / ChatGPT / ...> |

## 2. API đã chọn

| # | Pool | API | Lý do |
|---|---|---|---|
| 1 | A | `<METHOD> /api/...>` | <...> |
| 2 | B | `<METHOD> /api/...>` | <...> |
| 3 | C | `<METHOD> /api/...>` | <...> |

## 3. Test Summary (bắt buộc)

| Chỉ số | Số lượng |
|---|---|
| Số API | 3 |
| Test case generated (AI) | <VD: 111> |
| Test case added (extend) | <VD: 15> |
| Test case executed | <VD: 126> |
| Test case passed | <VD: 118> |
| Test case failed | <VD: 8> |
| Bug found | <VD: 5> |
| Trong đó bug AI missed | <VD: 2> |

## 4. Test Design & Techniques

- Domain partitioning: EP + BVA trên mọi parameter.
- Decision table: FR-09 coupon (5 điều kiện).
- State transition: FR-10 order state machine.
- Security: SEC-01…SEC-07, SQLi, IDOR, role escalation.
- Schema validation: response shape khớp spec.

## 5. Cấu trúc repo

```
tests/
├── 01-api-info/       # scope + extraction
├── 02-test-design/    # TestDesign_*.md
├── 03-test-cases/     # cases.json + TestCases.xlsx
├── 05-postman/        # collection + environment
├── 06-newman/         # Newman report HTML
├── 07-execution-guide/
├── 08-cicd/           # workflow yml + CI_CD_REPORT.md
├── 09-bug-reports/    # bug-*.md + screenshots/
├── 10-diagram/        # .mmd .png .py .md
└── 11-git-log/
```

## 6. Postman features đã dùng

<Workspaces, Collections, Variables, Environments, Pre-request scripts, Tests, Collection Runner, Monitors, Mock servers — liệt kê cái nào đã dùng.>

## 7. Bảng tự đánh giá

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---|---|
| 1 | API1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | <VD: 27> |
| 2 | API2 — full pipeline (same criteria) | 30 | <VD: 26> |
| 3 | API3 — full pipeline (same criteria) | 30 | <VD: 28> |
| 4 | Agent Skills (AI-driven test generator) | 10 | <VD: 9> |
| | **Total** | **100** | **<090>** |

## 8. Links

- Main report (MD + PDF): <link>
- AI Audit Report + AI Critique (từ skill `ai-audit`): <link>
- Postman collection + Newman HTML: <link>
- CI/CD report + 2 sample runs: <link>
- Diagram + pseudocode: <link>
- Git commit log: <link>
