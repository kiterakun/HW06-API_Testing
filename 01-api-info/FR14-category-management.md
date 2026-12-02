# API Info Extraction — FR-14 Quản lý Danh mục (Category CRUD)

> B2 — Nhóm endpoint: `GET` (fixture) + `POST` / `PUT` / `DELETE` (đối tượng test).

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Pool | C |
| Tên API | Quản lý danh mục (Category CRUD) |
| Method | POST / PUT / DELETE (GET làm fixture) |
| Endpoint | `/api/categories`, `/api/categories/:id` |
| Base URL | `http://localhost:3000` |
| Mô tả | Admin thêm / xem / xóa (và implementation có cả sửa) danh mục sản phẩm. |
| Trạng thái xác nhận | Đã xác nhận bởi user (B1) |

## 2. Tham số

### Path parameters

| Tên | Kiểu | Bắt buộc | Ràng buộc | Ví dụ | Nguồn |
|---|---|---|---|---|---|
| `id` | integer (string trong URL) | Có (PUT/DELETE) | > 0, phải tồn tại | `1` | api_specification.md:105–106 |

### Query parameters
Không có.

### Body / Request fields

| Endpoint | Trường | Kiểu | Bắt buộc | Ràng buộc (SRS) | Giá trị mẫu | Nguồn |
|---|---|---|---|---|---|---|
| POST | `name` | string | Có | Không được để trống (FR-14) | `Điện thoại` | api_specification.md:104; README.md FR-14 |
| PUT | `name` | string | Có | Không được để trống (suy từ FR-14) | `Laptop gaming` | server.js:258 |

## 3. Schema

### Request
```json
{ "name": "Điện thoại" }
```

### Response success

| Endpoint | Status | Shape |
|---|---|---|
| GET `/api/categories` | 200 | `[{"id":1,"name":"Điện thoại"}, ...]` |
| POST `/api/categories` | 200 | `{"message":"Category created","id":<number>}` |
| PUT `/api/categories/:id` | 200 | `{"message":"Category updated"}` |
| DELETE `/api/categories/:id` | 200 | `{"message":"Category deleted"}` |

### Response error

| Status | Shape | Ghi chú |
|---|---|---|
| 401 | `{"error":"Unauthorized"}` | thiếu token (POST/PUT/DELETE) |
| 403 | `{"error":"Forbidden"}` | token invalid; **kỳ vọng theo SEC-03 cho user thường** |
| 500 | `{"error":"..."}` | lỗi DB theo implementation |
| 400 | `{"error":"Tên danh mục không được để trống"}` | kỳ vọng theo FR-14; implementation hiện trả 200 → bug |

## 4. Bảo mật

| Yêu cầu | Áp dụng? | Chi tiết | Nguồn |
|---|---|---|---|
| SEC-02 | Có | POST/PUT/DELETE yêu cầu JWT | api_specification.md §6; README.md FR-12 |
| SEC-03 | Có | Phải check `role='admin'`; implementation chỉ `authenticateToken` → bug | README.md FR-12, SEC-03; server.js:249,257,269 |
| SEC-04 | Có (liên quan) | Tên danh mục là dữ liệu user → không render HTML thô | README.md SEC-04 |
| SEC-05 | Có | `INSERT/UPDATE/DELETE` đã dùng placeholder `?` → đạt | server.js:251,259–261,271 |
| SEC-06 | Không | Không có field `role` trong body category | — |

## 5. Rule nghiệp vụ liên quan

| FR | Nội dung | Ảnh hưởng test |
|---|---|---|
| FR-12 | Mọi API có tác động dữ liệu (`POST/PUT/DELETE /api/categories`) cần JWT + role admin | Security cases |
| FR-14 | Tên danh mục bắt buộc, không được trống; Admin thêm / xem / xóa | EP name rỗng, happy path |
| FR-15 | (Liên quan) product thuộc category_id có sẵn | Case xóa category đang được product dùng — spec không rõ → INCOMPLETE |

## 6. Traceability

| Nguồn | Đường dẫn | Dòng |
|---|---|---|
| API spec | eshop-sut/api_specification.md | 102–106 |
| SRS | eshop-sut/README.md | 186–189 (FR-14), 174–179 (FR-12) |
| Implementation | eshop-sut/backend/server.js | 243–278 |
| Seed data | eshop-sut/backend/database.js | 23–26, 83–88 |

## 7. Khoảng trống / Câu hỏi cho người dùng

| # | Câu hỏi | Trạng thái |
|---|---|---|
| 1 | FR-14 chỉ nói "Thêm / Xem / Xóa"; implementation còn có `PUT`. Có test PUT không? → Có, vì spec API liệt kê rõ `PUT /api/categories/:id` (dòng 105). | Đã giải quyết |
| 2 | Spec không quy định độ dài tối đa của `name` (khác FR-15 với product). Không tự áp 255; case name 256 ký tự kỳ vọng chấp nhận và đánh nhãn INCOMPLETE. | Đã ghi nhãn |
| 3 | Xóa category đang có product tham chiếu: rollback hay cho phép? DB không có FK → implementation xóa lẳng lặng. Spec không nói → case extend đánh nhãn INCOMPLETE. | Đã ghi nhãn |
| 4 | PUT/DELETE id không tồn tại: 404 hay 200 no-op? Spec không nói → kỳ vọng 404 theo REST convention, nhãn INCOMPLETE. | Đã ghi nhãn |

## 8. Phát hiện khi đối chiếu spec vs implementation (chưa execute)

- `server.js:249/257/269` dùng `authenticateToken` thay vì middleware kiểm tra role → user thường gọi được API admin (**SEC-03**).
- Không có validate `name` rỗng ở `POST` và `PUT` → vi phạm **FR-14**.
- `server.js:272-276` DELETE trả 200 dù `changes = 0` → sai kỳ vọng REST cho id không tồn tại.
- Không có kiểm tra trùng tên danh mục (spec không yêu cầu → không kết luận bug).
