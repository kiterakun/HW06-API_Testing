# Bug Report — Xóa category đang có product → product orphan (thiếu FK/transaction)

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-11` |
| Severity | High |
| API | `DELETE /api/categories/:id` |
| Test case ID | CATS-TC-034, 042 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/11](https://github.com/kiterakun/HW06-API_Testing/issues/11) |

## 2. Mô tả

FR-14/FR-15: danh mục là khóa ngoại của sản phẩm. Việc xóa phải rollback hoặc cập nhật sản phẩm.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
DELETE http://localhost:3000/api/categories/1 (đang được 2 product tham chiếu)
Authorization: Bearer <admin token>
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

400/rollback HOẶC product được chuyển sang category_id hợp lệ; GET /api/products không còn product trỏ tới id=1.

## 5. Actual Result

200; category id=1 biến mất nhưng 2 product vẫn giữ `category_id: 1` → orphan record.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-11.png](screenshots/BUG-11.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/11 |
| Response thực tế | HTTP **200** — `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"description":"Điện thoại cao cấp của Apple","imageUrl":"https://placehold.co/300x300/png?text=iPhone+15","category_id":1},{"id` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case CATS-TC-034/042 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

backend/database.js — bảng products có `category_id` nhưng không khai báo FOREIGN KEY; server không transaction.

## 8. Gợi ý fix

Thêm FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE RESTRICT, hoặc kiểm tra tồn tại product trước khi xóa.
