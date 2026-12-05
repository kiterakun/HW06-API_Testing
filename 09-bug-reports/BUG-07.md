# Bug Report — IDOR: API chi tiết đơn public + stored XSS qua shipping_address trên admin UI

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-07` |
| Severity | Critical |
| API | `GET /api/orders/:id (+ admin UI)` |
| Test case ID | ORDERS-TC-029, 039, 040 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/7](https://github.com/kiterakun/HW06-API_Testing/issues/7) |

## 2. Mô tả

SEC-02/FR-11: chỉ chủ đơn (hoặc admin) được xem chi tiết. SEC-04: dữ liệu user phải escape khi render. AI KHÔNG sinh được case nào cho bug này.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
GET http://localhost:3000/api/orders/{orderId}
KHÔNG gửi Authorization
X-Student-Id: 23120341

(đơn có shipping_address = <script>alert(document.cookie)</script>)
```

3. Quan sát status code và response body.

## 4. Expected Result

401/404; response không chứa user_id/total_amount/shipping_address của đơn lạ. UI admin render text, không thực thi script.

## 5. Actual Result

200 + toàn bộ đơn kèm `shipping_address` raw. Admin UI dùng `dangerouslySetInnerHTML={{__html: o.shipping_address}}` → script thực thi.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-07.png](screenshots/BUG-07.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/7 |
| Response thực tế | HTTP **200** — `{"id":1,"user_id":2,"total_amount":500000,"status":"pending","shipping_address":"<script>alert(document.cookie)</script>","created_at":"2026-12-05 12:00:48"}` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case ORDERS-TC-028/029/039/040 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:344 — route `GET /api/orders/:id` không có `authenticateToken`; frontend-admin/src/App.jsx:801-804 render HTML thô.

## 8. Gợi ý fix

Thêm `authenticateToken` + kiểm tra ownership/admin; thay dangerouslySetInnerHTML bằng text/escape.
