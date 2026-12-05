# Bug Report — API admin thiếu kiểm tra role — user thường đổi được trạng thái đơn

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-06` |
| Severity | Critical |
| API | `PUT /api/admin/orders/:id/status` |
| Test case ID | ORDERS-TC-027, 039 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open (chưa đăng GitHub Issue) |

## 2. Mô tả

SEC-03/FR-12: API `/api/admin/*` phải kiểm tra `role='admin'` trong JWT, không chỉ kiểm tra token tồn tại.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
PUT http://localhost:3000/api/admin/orders/{orderId}/status
Authorization: Bearer <user token>
X-Student-Id: 23120341

{"status":"confirmed"}
```

3. Quan sát status code và response body.

## 4. Expected Result

403 + `{error}`.

## 5. Actual Result

200 + `{"message":"Order status updated"}` — user thường đổi trạng thái thành công.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug | `09-bug-reports/screenshots/BUG-06.png` — **chưa chụp** |
| GitHub Issue | `<link issue chưa tạo>` |
| Newman log excerpt | `<điền sau execute thật>` |
| Nguồn đối chiếu | `review/02-audit-review.md`, `review/03-extend-review.md` |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause

server.js:525 dùng `authenticateToken` thay vì middleware kiểm tra `req.user.role === 'admin'`.

## 8. Gợi ý fix

Thêm middleware `requireAdmin` cho mọi route `/api/admin/*` (cả category/coupon/user).
