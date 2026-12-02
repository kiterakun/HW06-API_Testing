# CI/CD Report — API Testing

> Điền sau khi có 2 pipeline run thật (1 all-pass, 1 one-fail). Không fabricate link/screenshot.

## 1. Tổng quan pipeline

| Mục | Giá trị |
|---|---|
| Platform | GitHub Actions |
| File config | `.github/workflows/api-tests.yml` |
| Trigger | push / pull_request / workflow_dispatch |
| Test runner | Newman + newman-reporter-htmlextra |
| SUT | EShop backend (Node.js + Express + SQLite) |

## 2. Cấu hình (giải thích các step)

| Step | Mục đích |
|---|---|
| `checkout` | Lấy source code |
| `setup-node` | Node.js 20 |
| `npm i -g newman ...` | Cài runner + HTML reporter |
| `node database.js && node server.js &` | Seed DB & khởi chạy backend |
| `newman run ...` | Chạy collection với env + `STUDENT_ID` secret |
| `upload-artifact` | Lưu `NewmanReport.html` (kể cả khi fail) |

```yaml
<!-- Dán nội dung .github/workflows/api-tests.yml tại đây -->
```

## 3. Run 1 — Tất cả test PASS

| Trường | Giá trị |
|---|---|
| Commit | `<hash>` — `feat: add API tests for login, checkout, admin order status` |
| Workflow run | <link> |
| Kết quả | ✅ <số> requests, <số> passed, 0 failed |
| Hostname | <localhost / 127.0.0.1 / runner> |
| Screenshot | `screenshots/cicd-run1-pass.png` |

## 4. Run 2 — Một test FAIL (demo regression detection)

| Trường | Giá trị |
|---|---|
| Commit | `<hash>` — `test: deliberately break expected status for one case` |
| Workflow run | <link> |
| Thay đổi | Đổi 1 expectation: `<TC-ID>` expected `200` → `201` |
| Kết quả | ❌ <số> passed, 1 failed |
| Error message | <dòng Newman log> |
| Screenshot | `screenshots/cicd-run2-fail.png` |

> Sau khi chụp evidence, revert commit sửa expectation.

## 5. Kết luận

Pipeline chạy ổn định, phát hiện được regression khi expectation thay đổi. Hỗ trợ chạy lại bằng `workflow_dispatch` để tái hiện.

## 6. Evidence checklist

- [ ] Link commit 1
- [ ] Link workflow run 1 + screenshot
- [ ] Link commit 2
- [ ] Link workflow run 2 + screenshot
- [ ] Hostname trong Newman output khớp deployment
