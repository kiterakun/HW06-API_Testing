# Test Design — FR-14 Quản lý Danh mục (Category CRUD)

> Sinh ở B3. EP · BVA · Decision Table · Security · Schema đầy đủ. Tóm tắt ở §8 dùng cho GATE #1.

## 1. Thông tin chung

| Mục | Giá trị |
|---|---|
| API | `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` (+ `GET /api/categories` fixture) |
| Pool | C |
| Nguồn thiết kế | `api_specification.md` §3.4; `README.md` FR-12, FR-14, FR-15, SEC-02/03/04/05 |
| Số test case | **38** (trong đó extend: **5**) |
| Người thiết kế | AI (OpenCode / `api-test-generator`), chờ human review |

## 2. Giả định & phạm vi

- DB seed có 3 category: `Điện thoại` (id=1), `Laptop` (id=2), `Phụ kiện` (id=3).
- Có admin token (`admin@eshop.com/Admin123!`) và user token (`test@eshop.com/Test1234!`).
- `PUT /api/categories/:id` được test vì API spec liệt kê rõ (dòng 105), dù SRS FR-14 chỉ nói Thêm/Xem/Xóa.
- Spec không quy định max length cho `name`, unique name, xóa category đang có product, response cho id không tồn tại → các case liên quan đánh `INCOMPLETE`, **không tự bịa rule**.
- KHÔNG test Product CRUD (FR-15) và CSV import (FR-16).

## 3. Phân vùng tương đương (EP)

| Parameter | Lớp hợp lệ | Lớp không hợp lệ / đặc biệt | ID case |
|---|---|---|---|
| `name` (POST/PUT) | 1 ký tự, tiếng Việt + số, emoji, nháy đơn + HTML, trùng tên | `""`, `"   "`, body `{}`, 255/256 ký tự | TC-005…TC-013, TC-015, TC-016 |
| `id` (path) | 1, 3 | `0`, `999999`, payload SQLi | TC-017, TC-023, TC-038 |
| Actor | admin token | user token, thiếu token, token sai | TC-018…TC-027 |

## 4. Giá trị biên (BVA)

| Parameter | Ngưỡng | min-1 | min | min+1 | max-1 | max | max+1 | ID case |
|---|---|---|---|---|---|---|---|---|
| Độ dài `name` | ≥1 (spec chỉ có min) | `""` (0) | `"A"` (1) | – | 255 | 255 | 256 | TC-013, TC-014, TC-015, TC-016 |
| `id` | ≥1 | 0 | 1 | 3 | – | 999999 | – | TC-017, TC-003, TC-004, TC-023 |

> Ngưỡng 255 chỉ mượn từ FR-15 (product) làm điểm tham chiếu; FR-14 không có max → expectation "accept" kèm nhãn INCOMPLETE.

## 5. Decision Table — Authorization × Data

| Rule | Token | Role | `name` | Kết quả kỳ vọng | ID case |
|---|---|---|---|---|---|
| R1 | Có | admin | Hợp lệ | 200 | TC-018 |
| R2 | Có | user | Hợp lệ | 403 | TC-019 |
| R3 | Có | user | Hợp lệ (PUT) | 403 | TC-020 |
| R4 | Có | user | – (DELETE) | 403 | TC-021 |
| R5 | Không | – | – (GET) | 200 | TC-022 |
| R6 | Có | admin | – (id lạ) | 404 (INCOMPLETE) | TC-023 |

> Không áp dụng decision table 5 điều kiện của FR-09 (coupon) — nằm ngoài phạm vi ba API đã chọn.

## 6. State Transition
Không áp dụng — category không có state machine.

## 7. Security & Schema

### Security (SEC-01…SEC-07)

| SEC | Case ID | Kỳ vọng |
|---|---|---|
| SEC-01 | — | Không liên quan |
| SEC-02 | TC-024, TC-025, TC-026, TC-027 | 401 thiếu token; 403 token sai |
| SEC-03 | TC-019, TC-020, TC-021, TC-028 | user không gọi được API admin, kể cả gửi `role:"admin"` trong body |
| SEC-04 | TC-030 | Escape khi render — INCOMPLETE (UI là layer chịu trách nhiệm) |
| SEC-05 | TC-012, TC-029, TC-038 | Parameterized query cho body và path param |
| SEC-06 | TC-036 (extend) | Body `id` không override khóa chính |
| SEC-07 | — | Không liên quan |

> **Rủi ro đã biết:** `server.js:249/257/269` chỉ dùng `authenticateToken`, không check role → SEC-03. Không validate `name` rỗng → FR-14. DELETE trả 200 dù `changes=0` → sai REST convention.

### Schema validation

| Case ID | Status | Shape kỳ vọng |
|---|---|---|
| TC-031 | 200 | `{message:string, id:number}` |
| TC-032 | 200 | `[{id:number, name:string}, ...]` |
| TC-033 | 401 | `{error:string}` — AI INVALID (từng kỳ vọng shape NestJS) đã sửa |

## 8. Tóm tắt phân bổ (trình review)

| Nhóm | Số case |
|---|---|
| Happy path | 3 |
| EP | 9 |
| BVA | 5 |
| Decision Table | 6 |
| Security | 7 |
| Schema | 3 |
| Extend | 5 |
| **Tổng** | **38** |

**Coverage đặc thù:**
- Security: SEC-02, 03, 04, 05, 06.
- State: không có.
- Extend (5): xóa category có product (integrity), duplicate name, mass-assignment `id`, post-condition sau DELETE, SQLi trên path param. **Lý do AI bỏ sót:** AI bị anchor vào mô hình coupon/product (nghĩ `name` là unique, quên DB category không có UNIQUE và không có FK); chỉ kiểm tra response message thay vì persistence; chỉ test SQLi ở body/query, quên path param.

**Audit trail:** 31 VALID · 1 INVALID (TC-033 error shape) · 6 INCOMPLETE (TC-015, TC-016 max length; TC-017/TC-023 id lạ; TC-030 SEC-04; TC-034 integrity). Tất cả expectation đã được hiệu chỉnh, nhãn giữ lại để audit.

## 9. Kết luận thiết kế

FR-14 có rủi ro trung bình: lỗi role escalation (SEC-03) và validation tên rỗng (FR-14) là hai điểm dễ tìm bug nhất. Các case INCOMPLETE phản ánh khoảng trống thực sự của SRS (max length, id lạ, xóa category có product) — cần reviewer xác nhận trước khi chốt expectation, không được tự coi là bug khi spec im lặng.
