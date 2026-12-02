# API Info Extraction — FR-10 Trạng thái Đơn hàng (Order State Machine)

> B2 — Feature gồm endpoint chính `PUT /api/orders/:id/cancel` và endpoint companion `PUT /api/admin/orders/:id/status`.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Pool | B |
| Tên API | Hủy đơn / Chuyển trạng thái đơn hàng |
| Method | PUT |
| Endpoint | `/api/orders/:id/cancel` (chính) — companion: `/api/admin/orders/:id/status` |
| Base URL | `http://localhost:3000` |
| Mô tả | Chuyển đơn hàng sang `canceled` theo luật FR-10; endpoint admin chuyển giữa các trạng thái theo state machine. |
| Trạng thái xác nhận | Đã xác nhận bởi user (B1) |

## 2. Tham số

### Path parameters

| Tên | Kiểu | Bắt buộc | Ràng buộc | Ví dụ | Nguồn |
|---|---|---|---|---|---|
| `id` | integer (string trong URL) | Có | > 0, phải tồn tại | `1` | api_specification.md:146, 181 |

### Query parameters
Không có.

### Body / Request fields

**Endpoint chính (`/cancel`)** — không có body.

**Endpoint companion (`/admin/orders/:id/status`)**

| Tên | Kiểu | Bắt buộc | Ràng buộc (theo SRS) | Giá trị mẫu | Nguồn |
|---|---|---|---|---|---|
| `status` | string (enum) | Có | `pending`, `confirmed`, `shipping`, `delivered`, `canceled` | `confirmed` | api_specification.md:182; README.md FR-10 |

### Fixture endpoint — `POST /api/checkout`

| Tên | Kiểu | Bắt buộc | Ghi chú | Nguồn |
|---|---|---|---|---|
| `total_amount` | number | Có | Theo FR-08 backend phải tự tính; implementation dùng giá trị client (ghi chú, không test trong FR-10) | api_specification.md:130–137 |
| `shipping_address` | string | Có | | |

## 3. Schema

### Request (companion)
```json
{ "status": "confirmed" }
```

### Response success

| Endpoint | Status | Shape | Nguồn |
|---|---|---|---|
| `/api/orders/:id/cancel` | 200 | `{"message": "Order canceled successfully"}` | server.js:337 |
| `/api/admin/orders/:id/status` | 200 | `{"message": "Order status updated"}` | server.js:563 |

### Response error

| Endpoint | Status | Shape | Ghi chú |
|---|---|---|---|
| cancel | 401 | `{"error":"Unauthorized"}` | thiếu token |
| cancel | 403 | `{"error":"Forbidden"}` | token invalid |
| cancel | 404 | `{"error":"Order not found"}` | không tìm thấy đơn của chính user |
| cancel | 400 | `{"error":"Cannot cancel this order."}` | trạng thái kết thúc |
| admin status | 404 | `{"error":"Order not found"}` | |
| admin status | 400 | `{"error":"Invalid state transition from X to Y"}` | chuyển không hợp lệ |
| admin status | 403 | `{"error":"Forbidden"}` | user thường (kỳ vọng theo SEC-03; implementation trả 200 → bug) |

## 4. Bảo mật

| Yêu cầu | Áp dụng? | Chi tiết | Nguồn |
|---|---|---|---|
| SEC-02 | Có | Cả 2 endpoint yêu cầu `Authorization: Bearer <token>` | api_specification.md §4, §6 |
| SEC-03 | Có | Endpoint `/api/admin/*` phải check `role='admin'`; implementation **chỉ gọi authenticateToken** → bug | README.md FR-12, SEC-03; server.js:525 |
| SEC-04 | Có (liên quan) | shipping_address không render HTML — chủ yếu ở FR-11/FR-18, ghi chú | README.md FR-18 |
| IDOR | Có | User A không được hủy/xem đơn của user B; cancel đã lọc `user_id`, nhưng `GET /api/orders/:id` thì không → case extend | server.js:321–325, 344–349 |

## 5. Rule nghiệp vụ — State Machine FR-10

```
pending ──[admin confirm]──► confirmed ──[admin ship]──► shipping ──[admin complete]──► delivered
   │                            │
   └──[user/admin cancel]──► canceled ◄──[user/admin cancel]──┘
```

| # | Từ | Sang | Actor | Kỳ vọng |
|---|---|---|---|---|
| T1 | pending | confirmed | admin | 200 |
| T2 | pending | canceled | user | 200 |
| T3 | confirmed | shipping | admin | 200 |
| T4 | confirmed | canceled | user | 200 |
| T5 | shipping | delivered | admin | 200 |
| T6 | shipping | canceled | user | **400** |
| T7 | shipping | canceled | admin | 200 |
| T8 | delivered | canceled | anyone | **400** |
| T9 | canceled | pending | admin | **400** |
| T10 | pending | shipping | admin | **400** |
| T11 | pending | delivered | admin | **400** |
| T12 | delivered | delivered | admin | **400** |

Final states: `delivered`, `canceled`. Khi `shipping`, user KHÔNG được tự hủy (FR-10, FR-20).

## 6. Traceability

| Nguồn | Đường dẫn | Dòng |
|---|---|---|
| API spec | eshop-sut/api_specification.md | 139–148, 179–182 |
| SRS | eshop-sut/README.md | 141–163 (FR-10), 174–179 (FR-12), 218–222 (FR-18), 236 (FR-20) |
| Implementation cancel | eshop-sut/backend/server.js | 321–342 |
| Implementation admin status | eshop-sut/backend/server.js | 525–568 |
| Fixture checkout | eshop-sut/backend/server.js | 297–309 |
| DB schema | eshop-sut/backend/database.js | 73–81 |

## 7. Khoảng trống / Câu hỏi cho người dùng

| # | Câu hỏi | Trạng thái |
|---|---|---|
| 1 | Spec không nêu rõ admin có được hủy trực tiếp `pending → canceled` qua `/admin/status` hay không; FR-10 nói "User/Admin hủy" → test kỳ vọng 200. | Đã diễn giải theo FR-10, ghi chú |
| 2 | Token hết hạn sau bao lâu? `jwt.sign` không set `expiresIn` → token không hết hạn. Không test expiration, ghi chú. | Đã ghi chú |
| 3 | Response lỗi `400` của cancel có đúng message không? Spec chỉ nói "thông báo phù hợp"; test kỳ vọng chứa `error` (string), không ép cụ thể. | Đã xử lý |

## 8. Phát hiện khi đối chiếu spec vs implementation (chưa execute)

- `server.js:329` chỉ chặn `delivered`/`canceled` → cho phép hủy ở `shipping`: **vi phạm T6**.
- `server.js:550-551` cho phép `canceled → delivered`: **vi phạm final state (T9)**.
- `server.js:525` không kiểm tra `role`: **vi phạm SEC-03**.
- `server.js:344-349` `GET /api/orders/:id` public → **IDOR**.
- Các lỗi trên sẽ được đưa vào case extend, chưa kết luận là bug cho đến khi execute + evidence.
