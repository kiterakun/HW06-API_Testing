# Bug Report — Final state bị phá vỡ: admin chuyển canceled → delivered

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-05` |
| Severity | High |
| API | `PUT /api/admin/orders/:id/status` |
| Test case ID | ORDERS-TC-022 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open (chưa đăng GitHub Issue) |

## 2. Mô tả

FR-10: `canceled` là trạng thái kết thúc, không được chuyển sang bất kỳ trạng thái nào.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
PUT http://localhost:3000/api/admin/orders/{orderId}/status
Authorization: Bearer <admin token>
X-Student-Id: 23120341

{"status":"delivered"}
```

3. Quan sát status code và response body.

## 4. Expected Result

400 + `{error:"Invalid state transition from canceled to delivered"}`.

## 5. Actual Result

200 + `{"message":"Order status updated"}`; đơn thành `delivered`.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug | `09-bug-reports/screenshots/BUG-05.png` — **chưa chụp** |
| GitHub Issue | `<link issue chưa tạo>` |
| Newman log excerpt | `<điền sau execute thật>` |
| Nguồn đối chiếu | `review/02-audit-review.md`, `review/03-extend-review.md` |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause

server.js:550-551 — `if (currentStatus === 'canceled' && status === 'delivered') isValidTransition = true;`

## 8. Gợi ý fix

Xóa nhánh canceled→delivered; chỉ giữ pending→{confirmed,canceled}, confirmed→{shipping,canceled}, shipping→{delivered,canceled(admin)}.
