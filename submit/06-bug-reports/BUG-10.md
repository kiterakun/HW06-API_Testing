# Bug Report — DELETE id không tồn tại vẫn trả 200 'Category deleted'

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-10` |
| Severity | Low |
| API | `DELETE /api/categories/:id` |
| Test case ID | CATS-TC-017, 023 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/10](https://github.com/kiterakun/HW06-API_Testing/issues/10) |

## 2. Mô tả

REST convention: resource không tồn tại phải 404. Spec im lặng nên case giữ nhãn INCOMPLETE, nhưng ghi nhận behavior.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
DELETE http://localhost:3000/api/categories/999999
Authorization: Bearer <admin token>
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

404 + `{error}`.

## 5. Actual Result

200 + `{"message":"Category deleted"}` dù `this.changes = 0`.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-10.png](screenshots/BUG-10.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/10 |
| Response thực tế | HTTP **200** — `{"message":"Category deleted"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case CATS-TC-017/023/038 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:269-277 — không kiểm tra `this.changes` trong callback.

## 8. Gợi ý fix

Nếu `this.changes === 0` → `res.status(404).json({error:'Category not found'})`.
