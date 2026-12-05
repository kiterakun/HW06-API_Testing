# Bug Report — User tự hủy đơn khi đang ở trạng thái shipping

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-04` |
| Severity | High |
| API | `PUT /api/orders/:id/cancel` |
| Test case ID | ORDERS-TC-019 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/4](https://github.com/kiterakun/HW06-API_Testing/issues/4) |

## 2. Mô tả

FR-10/FR-20: khi đơn ở `shipping`, user KHÔNG được tự hủy — chỉ admin. Chỉ `pending`/`confirmed` mới cho user hủy.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
PUT http://localhost:3000/api/orders/{orderId}/cancel
Authorization: Bearer <user token>
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

400 + `{error}`; đơn giữ nguyên `shipping`.

## 5. Actual Result

200 + `{"message":"Order canceled successfully"}`; đơn chuyển sang `canceled`.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-04.png](screenshots/BUG-04.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/4 |
| Response thực tế | HTTP **200** — `{"message":"Order canceled successfully"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case ORDERS-TC-019 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:328-330 — comment thừa nhận `Lẽ ra phải là: if (order.status !== 'pending' && order.status !== 'confirmed')`; code chỉ chặn `delivered`/`canceled`.

## 8. Gợi ý fix

Thay điều kiện bằng whitelist: chỉ cho phép hủy khi status ∈ {pending, confirmed}.
