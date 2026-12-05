# Bug Report — Wildcard '%' trong search bị hiểu là pattern → dump toàn bộ catalog

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-03` |
| Severity | Medium |
| API | `GET /api/products` |
| Test case ID | PRODUCTS-TC-010, 042 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open (chưa đăng GitHub Issue) |

## 2. Mô tả

FR-05 tìm theo tên; ký tự `%` đáng lẽ được hiểu literal. Spec im lặng nên case giữ nhãn INCOMPLETE, nhưng behavior ghi nhận là rủi ro.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
GET http://localhost:3000/api/products?search=%25
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

0 item (không có tên sản phẩm chứa ký tự '%').

## 5. Actual Result

5 item — câu SQL trở thành `LIKE '%%%'`, match-all.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug | `09-bug-reports/screenshots/BUG-03.png` — **chưa chụp** |
| GitHub Issue | `<link issue chưa tạo>` |
| Newman log excerpt | `<điền sau execute thật>` |
| Nguồn đối chiếu | `review/02-audit-review.md`, `review/03-extend-review.md` |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause

Không escape ký tự wildcard của SQL LIKE.

## 8. Gợi ý fix

Escape `%`, `_`, `\` trong searchQuery trước khi đưa vào LIKE, kèm `ESCAPE '\'`.
