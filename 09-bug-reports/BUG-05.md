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
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/5](https://github.com/kiterakun/HW06-API_Testing/issues/5) |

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
| Screenshot bug (thật, Playwright) | [BUG-05.png](screenshots/BUG-05.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/5 |
| Response thực tế | HTTP **200** — `{"message":"Order status updated"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case ORDERS-TC-022 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:550-551 — `if (currentStatus === 'canceled' && status === 'delivered') isValidTransition = true;`

## 8. Gợi ý fix

Xóa nhánh canceled→delivered; chỉ giữ pending→{confirmed,canceled}, confirmed→{shipping,canceled}, shipping→{delivered,canceled(admin)}.
