# CI/CD Report — API Testing (23120341)

> **Trạng thái:** file cấu hình đã sinh; report này chờ 2 pipeline run THẬT. Không fabricate link/screenshot/hostname (HW §6, §11).

## 1. Tổng quan pipeline

| Mục | Giá trị |
|---|---|
| Platform | GitHub Actions |
| File config | `.github/workflows/api-tests.yml` (đã tạo tại root repo `HW06-API_Testing`) |
| Trigger | `push` (main/master), `pull_request`, `workflow_dispatch` |
| Test runner | Newman + `newman-reporter-htmlextra` |
| SUT | `ttbhanh/eshop-sut` — checkout riêng, seed DB bằng `node database.js`, chạy `node server.js` |
| Biến | `STUDENT_ID` trong GitHub Secrets (fallback `23120341`) |

## 2. Cấu hình (giải thích các step)

| Step | Mục đích |
|---|---|
| Checkout test repo | Lấy collection, environment, cases |
| Checkout SUT | Lấy `eshop-sut/backend` để chạy server thật |
| `setup-node@v4` | Node.js 20 |
| `npm install && node database.js && node server.js &` | Seed DB về trạng thái biết trước, khởi chạy backend |
| Health check `curl /api/products` | Đợi server sẵn sàng (tránh Newman chạy khi server chưa listen) |
| `npm i -g newman newman-reporter-htmlextra` | Cài runner + HTML reporter |
| `newman run ... --env-var studentId=...` | Chạy 130 request, pre-request script gắn `X-Student-Id` |
| `upload-artifact` (if always) | Lưu `NewmanReport.html` kể cả khi pipeline đỏ |
| `Show failing tests` (if failure) | In dấu vết lỗi trong log |

```yaml
# Nội dung đã ghi tại .github/workflows/api-tests.yml (không dán lại ở đây để tránh lệch file)
```

## 3. Run 1 — Tất cả test PASS

| Trường | Giá trị |
|---|---|
| Commit | `<chưa có — sinh viên tự commit>` |
| Workflow run | `<chưa có — link GitHub Actions run>` |
| Kết quả | `<điền sau chạy thật>: số request / passed / failed` |
| Hostname | `<phải khớp localhost / 127.0.0.1 / runner>` |
| Screenshot | `screenshots/cicd-run1-pass.png` — **chưa chụp** |

> ⚠️ Lưu ý quan trọng: collection được thiết kế expectation **theo SRS**. Vì SUT có 11 bug đã xác nhận (xem `09-bug-reports/`), chạy nguyên collection trên SUT gốc **sẽ có case FAIL** (đây là kết quả đúng của kiểm thử). Để có run "all pass", sinh viên phải chạy trên nhánh SUT đã fix các bug hoặc dùng collection con đã loại các case bug — và ghi rõ điều đó trong report. Không được giả tạo số liệu.

## 4. Run 2 — Một test FAIL (demo regression detection)

| Trường | Giá trị |
|---|---|
| Commit | `<chưa có>` — `test: deliberately break expected status for one case` |
| Workflow run | `<chưa có>` |
| Thay đổi | Đổi 1 expectation trong `cases.json`, ví dụ `PRODUCTS-TC-001` expected `200` → `201`, regenerate collection |
| Kết quả | `<điền sau chạy thật>`: N passed, 1 failed |
| Error message | `<dòng Newman log thật>` |
| Screenshot | `screenshots/cicd-run2-fail.png` — **chưa chụp** |

> Sau khi chụp evidence, revert commit sửa expectation.

## 5. Kết luận

Pipeline đã được cấu hình để chạy Newman với env `studentId`, upload HTML report mọi trường hợp và hiển thị trace khi fail. Kết luận về độ ổn định chỉ được viết sau khi có 2 run thật.

## 6. Evidence checklist

- [ ] Commit 1 + link workflow run 1 + screenshot
- [ ] Commit 2 + link workflow run 2 + screenshot
- [ ] Hostname trong Newman output khớp deployment (`localhost` / `127.0.0.1` chấp nhận được)
- [ ] Screenshot console `X-Student-Id` (HW §11)
