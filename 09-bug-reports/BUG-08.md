# Bug Report — Category CRUD thiếu role check — user thường tạo/sửa/xóa được danh mục

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-08` |
| Severity | Critical |
| API | `POST/PUT/DELETE /api/categories` |
| Test case ID | CATS-TC-019, 020, 021, 028, 039 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/8](https://github.com/kiterakun/HW06-API_Testing/issues/8) |

## 2. Mô tả

FR-12/SEC-03: các API có tác động dữ liệu phải yêu cầu JWT + role admin.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
DELETE http://localhost:3000/api/categories/1
Authorization: Bearer <user token>
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

403 + `{error}`; category id=1 vẫn tồn tại.

## 5. Actual Result

200 + `{"message":"Category deleted"}`; GET sau đó không còn id=1 (data loss thật).

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-08.png](screenshots/BUG-08.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/8 |
| Response thực tế | HTTP **200** — `{"message":"Category deleted"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case CATS-TC-019/020/021/028/039 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:249, 257, 269 — chỉ dùng `authenticateToken`.

## 8. Gợi ý fix

Dùng middleware `requireAdmin` cho POST/PUT/DELETE /api/categories.
