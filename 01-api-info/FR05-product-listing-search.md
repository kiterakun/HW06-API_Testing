# API Info Extraction — FR-05 Xem danh sách & Tìm kiếm sản phẩm

> B2 — Nguồn: spec / SRS / implementation được ghi rõ ở mục 6.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Pool | A |
| Tên API | Xem danh sách & tìm kiếm sản phẩm |
| Method | GET |
| Endpoint | `/api/products` (tùy chọn `?search=<keyword>`) |
| Base URL | `http://localhost:3000` |
| Mô tả | Trả về toàn bộ sản phẩm hoặc lọc theo tên (substring, case-sensitive theo SQLite LIKE mặc định). |
| Trạng thái xác nhận | Đã xác nhận bởi user (B1) |

## 2. Tham số

### Path parameters
Không có.

### Query parameters

| Tên | Kiểu | Bắt buộc | Ràng buộc | Ví dụ | Nguồn |
|---|---|---|---|---|---|
| `search` | string | Không | Tìm theo tên sản phẩm; không có giới hạn độ dài trong spec | `iPhone` | api_specification.md:82; README.md FR-05 |

### Body / Request fields
Không có (GET).

## 3. Schema

### Request
```
GET /api/products
GET /api/products?search=iPhone
```

### Response success

| Status | Field | Type | Bắt buộc | Ghi chú |
|---|---|---|---|---|
| 200 | `[].id` | integer | Có | Product id |
| 200 | `[].name` | string | Có | Tên sản phẩm |
| 200 | `[].price` | number | Có | Đơn vị ₫, > 0 theo FR-15 |
| 200 | `[].description` | string | Có (có thể rỗng) | |
| 200 | `[].imageUrl` | string | Có (có thể rỗng) | |
| 200 | `[].category_id` | integer | Có | |

```json
[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"description":"...","imageUrl":"https://...","category_id":1}]
```

### Response error

| Status | Field | Ghi chú |
|---|---|---|
| 500 | HTML (`<h1>Database Error</h1>`) | **Theo implementation** — spec không định nghĩa. Sai shape JSON → bug tiềm ẩn (schema) |

> Không có response "empty search result" chuyên biệt: kỳ vọng `[]` với status 200 (suy ra từ `db.all` trả mảng rỗng). Đây là diễn giải hợp lý từ implementation, cần ghi chú khi audit.

## 4. Bảo mật

| Yêu cầu | Áp dụng? | Chi tiết | Nguồn |
|---|---|---|---|
| JWT Bearer (SEC-02) | Không | Endpoint public | api_specification.md §3.1 |
| Admin role (SEC-03) | Không | Endpoint public | — |
| SEC-04 | Có | Keyword phải được hiển thị an toàn; response không chứa HTML/script thô | README.md FR-05, SEC-04 |
| SEC-05 | Có | Query phải parameterized; payload SQLi không được trả toàn bộ products / không 500 | README.md SEC-05 |

## 5. Rule nghiệp vụ liên quan

| FR | Nội dung | Ảnh hưởng test |
|---|---|---|
| FR-05 | Tìm theo tên; từ khóa hiển thị an toàn; empty state; mỗi trang 1 `<h1>` | EP search, SEC-04, empty-result case |
| FR-15 | price > 0, name ≤ 255 | Schema check trên từng product trả về |

## 6. Traceability

| Nguồn | Đường dẫn | Dòng |
|---|---|---|
| API spec | eshop-sut/api_specification.md | 80–82 |
| SRS | eshop-sut/README.md | 73–81 (FR-05) |
| Implementation | eshop-sut/backend/server.js | 141–157 |
| Seed data | eshop-sut/backend/database.js | 97–103 |

## 7. Khoảng trống / Câu hỏi cho người dùng

| # | Câu hỏi | Trạng thái |
|---|---|---|
| 1 | Spec không nói rõ `search` có phân biệt hoa thường hay không; test sẽ kỳ vọng theo implementation (SQLite LIKE không phân biệt ASCII) và ghi chú. | Đã tự giải quyết bằng ghi chú (không bịa thành yêu cầu) |
| 2 | Spec không định nghĩa response error shape cho lỗi DB; test kỳ vọng JSON `{error}` theo convention và đánh nhãn INCOMPLETE. | Đã ghi nhãn trong cases |
| 3 | Có cần pagination (`page`, `limit`)? Spec không đề cập → KHÔNG test, ghi rõ trong Test Design §2. | Đã ghi chú |

## 8. Phát hiện khi đối chiếu spec vs implementation (chưa execute)

- `server.js:144` nối chuỗi trực tiếp `LIKE '%${searchQuery}%'` → vi phạm SEC-05. Case SQLi dự kiến FAIL.
- `server.js:147-149` trả HTML thô kèm `err.message` khi lỗi DB → vi phạm SEC-04 + sai schema error.
- `server.js:161` (`GET /api/products/:id`) trả `{}` kèm 200 cho id không tồn tại và `price` dạng string cho id chẵn — nằm ngoài endpoint được chọn, chỉ ghi chú, không tính vào 37 case của FR-05.
