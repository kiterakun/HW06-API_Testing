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
| Trạng thái | Open (chưa đăng GitHub Issue) |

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
| Screenshot bug | `09-bug-reports/screenshots/BUG-10.png` — **chưa chụp** |
| GitHub Issue | `<link issue chưa tạo>` |
| Newman log excerpt | `<điền sau execute thật>` |
| Nguồn đối chiếu | `review/02-audit-review.md`, `review/03-extend-review.md` |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause

server.js:269-277 — không kiểm tra `this.changes` trong callback.

## 8. Gợi ý fix

Nếu `this.changes === 0` → `res.status(404).json({error:'Category not found'})`.
