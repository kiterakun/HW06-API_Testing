# Bug Report — SQL Injection qua tham số search — dump toàn bộ catalog và lộ dữ liệu users

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-01` |
| Severity | Critical |
| API | `GET /api/products` |
| Test case ID | PRODUCTS-TC-023, 024, 033, 034, 039, 040, 044 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open (chưa đăng GitHub Issue) |

## 2. Mô tả

SRS SEC-05 yêu cầu parameterized query. `search` được nối trực tiếp vào câu SQL.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
GET http://localhost:3000/api/products?search=' UNION SELECT id,email,password,role,1,1 FROM users --
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

200 + [] (không có sản phẩm nào khớp payload), không chứa email/password/role, mọi item giữ schema 6 field với price là number.

## 5. Actual Result

200 + 5 item (dump catalog). Với UNION: item injected chứa `"name":"admin@eshop.com"`, `"price":"Admin123!"`, `"description":"admin"`. Schema polluted (name/price sai kiểu).

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug | `09-bug-reports/screenshots/BUG-01.png` — **chưa chụp** |
| GitHub Issue | `<link issue chưa tạo>` |
| Newman log excerpt | `<điền sau execute thật>` |
| Nguồn đối chiếu | `review/02-audit-review.md`, `review/03-extend-review.md` |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause

server.js:144 — `SELECT * FROM products WHERE name LIKE '%${searchQuery}%'` nối chuỗi trực tiếp.

## 8. Gợi ý fix

Dùng placeholder: `LIKE ?` với params `[`%${searchQuery}%`]`; escape `%`/`_` nếu muốn khớp literal.
