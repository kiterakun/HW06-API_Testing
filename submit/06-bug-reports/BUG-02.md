# Bug Report — Lỗi DB trả HTML thô kèm câu lệnh SQL (information disclosure)

> Chỉ đăng GitHub Issue khi có evidence thật. Các field `<...>` ở Evidence là placeholder — không fabricate.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-02` |
| Severity | High |
| API | `GET /api/products` |
| Test case ID | PRODUCTS-TC-025, 035, 041 |
| Phát hiện bởi | AI sinh case + Human review xác nhận bằng probe thực tế (2026-12-02) |
| Trạng thái | Open — [GitHub Issue https://github.com/kiterakun/HW06-API_Testing/issues/2](https://github.com/kiterakun/HW06-API_Testing/issues/2) |

## 2. Mô tả

Response error phải là JSON theo API spec. Thực tế trả 500 text/html kèm error message của SQLite.

## 3. Steps to Reproduce

1. Khởi chạy backend EShop; reset DB bằng `node database.js` (nếu cần).
2. Login để lấy token (admin/user tùy case), gửi request:

```http
GET http://localhost:3000/api/products?search=iPhone%00 (null byte)
X-Student-Id: 23120341
```

3. Quan sát status code và response body.

## 4. Expected Result

Không trả 500; nếu có lỗi thì trả JSON `{error:string}` không chứa chi tiết SQL nội bộ.

## 5. Actual Result

500, Content-Type text/html, body: `<h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: "'%iPhone"</p>`.

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [BUG-02.png](screenshots/BUG-02.png) |
| GitHub Issue | https://github.com/kiterakun/HW06-API_Testing/issues/2 |
| Response thực tế | HTTP **500** — `<h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: "'%"</p>` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case PRODUCTS-TC-025/035/041 |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | `09-bug-reports/capture_evidence.js` (chạy lại được) |

> Mọi request mang header `X-Student-Id: 23120341` qua pre-request script; screenshot chụp từ response thật tại `127.0.0.1:3000`.

## 7. Root cause

server.js:147-149 — `res.status(500).send('<h1>Database Error</h1><p>${err.message}</p>')`.

## 8. Gợi ý fix

Trả `res.status(500).json({error:'Internal server error'})`; log chi tiết ở server, không trả client.
