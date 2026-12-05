# Bug Report — Không validate tên danh mục — chấp nhận rỗng/null và làm mất tên cũ khi PUT {}

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-09` |
| Severity | High |
| API | `POST/PUT /api/categories` |
| Test case ID | CATS-TC-008, 009, 010, 011, 013, 040, 041, 043 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/9](https://github.com/kiterakun/HW06-API_Testing/issues/9) |

## 2. Mô tả

FR-14: tên danh mục bắt buộc, không được để trống.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
PUT http://localhost:3000/api/categories/1
Authorization: Bearer <admin token>
X-Student-Id: 23120341

{}
```

3. Quan sát status code và response body.

## 4. Expected Result

400 + `{error}`; tên danh mục id=1 vẫn là 'Điện thoại'.

## 5. Actual Result

200; GET trả `{"id":1,"name":null}` — tên cũ bị xóa (data loss). POST `name:null` / `''` / `'   '` cũng trả 200.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-09.png](screenshots/BUG-09.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/9 |
| Response thực tế | HTTP **200** — `[{"id":1,"name":null},{"id":2,"name":"Laptop"},{"id":3,"name":"Phụ kiện"}]` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case CATS-TC-008/009/010/011/013/040/041/043 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:250-255, 258-266 — không có kiểm tra `name` trước `db.run`.

## 8. Gợi ý fix

Validate `typeof name === 'string' && name.trim().length > 0` cho cả POST và PUT; trả 400 nếu sai.
