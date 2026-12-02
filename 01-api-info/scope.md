# B1 — Phạm vi API Testing (HW06)

> Xác nhận bởi người dùng: **Đã xác nhận mapping đề xuất** (xem WORKFLOW: B1 gate).
> Student ID: **23120341** — dùng cho header `X-Student-Id` trong mọi request.
> Base URL: `http://localhost:3000`.

## 1. Danh sách API được chọn

| STT | Pool | FR | API dưới test | Method / Endpoint | Vai trò | Trạng thái xác nhận |
|---|---|---|---|---|---|---|
| 1 | A | FR-05 | Xem danh sách & tìm kiếm sản phẩm | `GET /api/products` (`?search=`) | Endpoint chính | Đã xác nhận |
| 2 | B | FR-10 | Trạng thái đơn hàng (Order State Machine) | `PUT /api/orders/:id/cancel` (chính) + `PUT /api/admin/orders/:id/status` (thiết lập/chuyển trạng thái admin) | Endpoint chính + companion | Đã xác nhận |
| 3 | C | FR-14 | Quản lý danh mục (Category CRUD) | `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` (+ `GET /api/categories` làm fixture) | Nhóm endpoint CRUD | Đã xác nhận |

## 2. Lý do chọn

- **FR-05 (Pool A)** — là API public, có tham số `search` dễ bị SQLi (`SEC-05`) và có rủi ro escape output (`SEC-04`); phù hợp để luyện EP/BVA trên query param + schema validation của mảngresponse.
- **FR-10 (Pool B)** — có state machine 5 trạng thái + luật hủy đơn; là nơi AI thường bỏ sót chuyển đổi bất hợp lệ. Implementation có 2 lỗi đã biết (hủy ở `shipping`, `canceled → delivered`) → bắt buộc có case extend.
- **FR-14 (Pool C)** — là API admin có thao tác ghi; kiểm tra được `SEC-03` (role escalation), `SEC-02` (thiếu token) và validation tên danh mục rỗng theo FR-14.

## 3. Kiểm tra điều kiện bài tập

| Điều kiện | Kết luận |
|---|---|
| Đúng 3 API, mỗi API thuộc một Pool A/B/C | ✅ A=FR-05, B=FR-10, C=FR-14 |
| Không dùng Pool D (mobile) | ✅ |
| Mỗi API ≥ 35 test case | ⏳ Sẽ kiểm tra ở B3 |
| ≥ 5 case extend/API | ⏳ Sẽ kiểm tra ở B3 |
| Header `X-Student-Id` ở mọi request | ⏳ Pre-request script ở B5 |
| Security SEC-01…SEC-07 | ⏳ Ma trận ở B3 |
| State machine FR-10 | ⏳ B3 |

## 4. Ghi chú về FR-10

FR-10 là **feature** gồm 2 endpoint implementation:
- `PUT /api/orders/:id/cancel` — luật hủy của User (thuộc Pool B). Đây là endpoint chính cần test.
- `PUT /api/admin/orders/:id/status` — luật chuyển trạng thái của Admin (thuộc Pool C/FR-18); được dùng làm **precondition** để đưa đơn vào `confirmed`/`shipping`/`delivered` và cũng được test trực tiếp để phủ toàn bộ state machine.

Cách gộp này vẫn giữ nguyên yêu cầu "1 API / 1 Pool" vì endpoint admin chỉ đóng vai trò thiết lập trạng thái cho feature FR-10, không thay thế FR-14 (category management) ở Pool C.

## 5. Nguồn

- `2026.HW06.API Testing_En.md` §4–§6
- `eshop-sut/api_specification.md` §3.1, §4.5–4.6, §6.2, §3.4
- `eshop-sut/README.md` FR-05, FR-10, FR-12, FR-14, FR-18, §9
- `eshop-sut/backend/server.js` các dòng tương ứng (xem file trích xuất từng API)
