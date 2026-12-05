# Test Design — FR-10 Trạng thái Đơn hàng (Order State Machine)

> Sinh ở B3. EP · BVA · State Transition · Security · Schema đầy đủ. Tóm tắt ở §8 dùng cho GATE #1.

## 1. Thông tin chung

| Mục | Giá trị |
|---|---|
| API | `PUT /api/orders/:id/cancel` (chính) + `PUT /api/admin/orders/:id/status` (companion) |
| Pool | B |
| Nguồn thiết kế | `api_specification.md` §4.5–4.6, §6.2; `README.md` FR-10, FR-12, FR-18, FR-20, SEC-02/03/04 |
| Số test case | **43** (trong đó extend: **10**) — đã cập nhật sau B4 human review |
| Người thiết kế | AI (OpenCode / `api-test-generator`), chờ human review |

## 2. Giả định & phạm vi

- Đơn được tạo bằng `POST /api/checkout` với user token; trạng thái được thiết lập bằng `PUT /api/admin/orders/:id/status`.
- Endpoint chính là cancel của **user** (Pool B). Endpoint admin dùng để tạo precondition và test trực tiếp phần state machine còn lại.
- DB seed không có đơn → mọi case đều có precondition mô tả rõ trạng thái cần có.
- Token JWT không có `expiresIn` → không test expiration; ghi chú trong API Info.
- KHÔNG test `POST /api/checkout` như API độc lập (thuộc FR-08), chỉ dùng làm fixture.
- FR-08 "backend tự tính total_amount" không nằm trong phạm vi FR-10; chỉ ghi chú rủi ro.

## 3. Phân vùng tương đương (EP)

| Parameter | Lớp hợp lệ | Lớp không hợp lệ | ID case |
|---|---|---|---|
| `status` (body) | `confirmed`, `shipping`, `delivered`, `canceled` | `shipped`, `PENDING`, `null`, `""` | TC-004…TC-011 |
| `id` (path, tiếp) | số nguyên > 0 tồn tại | `abc` (không numeric) | TC-012 |
| `id` (path) | số nguyên > 0 tồn tại | `abc`, `0`, `-1`, `999999`, payload, overflow | TC-012…TC-017 |
| Actor | user (cancel), admin (status) | user gọi endpoint admin | TC-027 |

## 4. Giá trị biên (BVA)

| Parameter | Ngưỡng | min-1 | min | min+1 | max+1 | ID case |
|---|---|---|---|---|---|---|
| `id` | ≥ 1 | 0 | 1 | 2 (đơn user khác) | 999999 / 2^63 | TC-013, TC-001, TC-028, TC-015, TC-017 |
| Số lần cancel | 1 → 2 | – | 1 success | 2 → 400 | – | TC-038 (extend) |
| Enum status | 5 giá trị | `""` | `confirmed` | `shipped` (ngoài enum) | – | TC-011, TC-004, TC-008 |

## 5. Decision Table
Không có coupon/decision table 5 điều kiện (FR-09 nằm ngoài phạm vi). Dùng bảng actor × trạng thái thay thế (xem §6).

## 6. State Transition (FR-10)

| # | Từ | Sang | Actor | Expected | ID case |
|---|---|---|---|---|---|
| T1 | pending | confirmed | admin | 200 | TC-002 |
| T2 | pending | canceled | user | 200 | TC-001 |
| T3 | confirmed | shipping | admin | 200 | TC-005 |
| T4 | confirmed | canceled | user | 200 | TC-003 |
| T5 | shipping | delivered | admin | 200 | TC-018 |
| T6 | shipping | canceled | user | **400** | TC-019 |
| T7 | shipping | canceled | admin | 200 | TC-020 |
| T8 | delivered | canceled | user | **400** | TC-021 |
| T9 | canceled | delivered | admin | **400** | TC-022 |
| T10 | pending | shipping | admin | **400** | TC-023 |
| T11 | pending | delivered | admin | **400** | TC-034 (extend) |
| T12 | delivered | delivered | admin | **400** | TC-035 (extend) |
| Extra | canceled | confirmed | admin | **400** | TC-036 (extend) |
| Extra | pending | cancel ×2 | user | 200 rồi 400 | TC-038 (extend) |

Final states: `delivered`, `canceled`. Khi `shipping`, user không tự hủy được.

## 7. Security & Schema

### Security (SEC-01…SEC-07)

| SEC | Case ID | Kỳ vọng |
|---|---|---|
| SEC-01 | — | Không liên quan (không xử lý password) |
| SEC-02 | TC-024, TC-025, TC-026 | 401 thiếu token, 403 token sai |
| SEC-03 | TC-027 | user token → 403 khi gọi `/api/admin/*` |
| SEC-04 | TC-029 | Escape shipping_address — INCOMPLETE (chủ yếu là UI) |
| SEC-05 | TC-016 | SQLi ở path param không hủy nhầm đơn |
| SEC-06 | TC-030 | Body lạ `role/status` không override |
| SEC-07 | — | Không liên quan |
| IDOR | TC-028 | user A không hủy đơn user B |

> **Rủi ro đã biết (chưa execute):** `server.js:329` cho hủy ở `shipping` (sai T6); `server.js:550-551` cho `canceled → delivered` (sai T9); `server.js:525` không check role (sai SEC-03); `server.js:344-349` `GET /api/orders/:id` public (IDOR).

### Schema validation

| Case ID | Status | Shape kỳ vọng |
|---|---|---|
| TC-031 | 200 | `{message:string}` |
| TC-032 | 200 | `{message:string}` |
| TC-033 | 400 | `{error:string}` — AI INVALID (từng kỳ vọng 422) đã sửa |

## 8. Tóm tắt phân bổ (trình review)

| Nhóm | Số case |
|---|---|
| Happy path | 3 |
| EP | 9 |
| BVA | 5 |
| State Transition | 6 |
| Security | 7 |
| Schema | 3 |
| Extend | 10 (5 AI + 5 human: TC-039…TC-043) |
| **Tổng** | **43** |

> Phân bổ theo `technique` trong cases.json: Happy path 3 · EP 9 (TC-004…TC-012) · BVA 5 · State Transition 6 · Security 7 · Schema 3 · Extend 10 (TC-034…TC-043). Tổng = 43. State machine có thêm 4 chuyển đổi nằm trong nhóm Extend (T11, T12, canceled→confirmed, cancel lặp) + multi-hop và self-transition trên `canceled`.

**Coverage đặc thù:**
- Security: SEC-02, 03, 04, 05, 06 + IDOR.
- State: 12/12 chuyển đổi T1–T12 (4 chuyển đổi nằm ở case extend) + race condition + post-condition.
- Extend (5): T11 pending→delivered, T12 self-transition, canceled→confirmed (hồi sinh), race condition 2 cancel, post-condition cancel lại. **Lý do AI bỏ sót:** AI liệt kê đúng state machine trong reference nhưng khi sinh case bị anchor vào nhánh cancel và 2 bug mẫu (`shipping→canceled`, `canceled→delivered`), quên các cặp chuyển đổi khác; đồng thời không xét concurrency và chuỗi thao tác.

**Audit trail:** 36 VALID · 1 INVALID (TC-033 status code) · 1 INCOMPLETE (TC-029 SEC-04 runtime vs UI) — đều đã hiệu chỉnh expectation, giữ nhãn để audit.

## 9. Kết luận thiết kế

FR-10 là API rủi ro nhất trong 3 API: state machine dễ sai, role check thiếu, IDOR. Bug tiềm ẩn đã xác định bằng đối chiếu code (T6, T9, SEC-03) cần được xác nhận bằng execute + evidence trước khi báo GitHub Issue.

## 10. Cập nhật sau B4 human review (đã áp dụng)

| Case / nhóm | Thay đổi |
|---|---|
| Tất cả case FR-10 | **G-05 state isolation**: path dùng `{{orderId}}` thay vì cứng `id=1`; mỗi case có `setup` (POST /api/checkout → các PUT admin status) và `setupFolder`. Precondition ghi rõ chạy Setup trước case. |
| TC-024, TC-025 | **G-02**: `authBearer: false` — steps yêu cầu KHÔNG gửi token. |
| TC-026 | **G-02**: dùng `{{invalidToken}}` riêng, không dùng token login hợp lệ. |
| TC-028 | Hạ **INCOMPLETE** — seed không có đơn nào; precondition giả định đơn id=2 của user khác → pass giả. Đã bổ sung setup register/login/checkout cho user B. |
| TC-029 | Viết lại `expectedResponse` thành shape object đơn (`id,user_id,total_amount,status,shipping_address`); nhét note vào field `error` đã bị loại bỏ. Gắn BUG-07. |
| TC-037 | Hạ **INCOMPLETE** — race condition không chạy được bằng Newman tuần tự; cần runner `Promise.all` riêng. |
| TC-002/003/024/025/026/029 | Gắn `humanLabel = VALID*` / `INCOMPLETE` + ghi chú. |
| TC-039…TC-043 | **5 case extend mới**: IDOR GET không token (BUG-07), stored XSS cross-layer (BUG-07, manual/E2E), multi-hop regression, `canceled→canceled`, IDOR cancel với setup 2 user thật. |

**Bug human review xác nhận:** BUG-04 (user hủy ở shipping), BUG-05 (`canceled→delivered`), BUG-06 (thiếu role check), BUG-07 (public GET order + stored XSS — **AI không sinh được case nào**). Chi tiết: `review/02-audit-review.md` §5, `review/03-extend-review.md` §4.2.

> SEC-04: `frontend-admin/src/App.jsx:801-804` dùng `dangerouslySetInnerHTML={{__html: o.shipping_address}}` → rủi ro XSS có thật ở UI. Case ORDERS-TC-040 là manual/E2E, không tự động hóa bằng Newman, cần screenshot khi báo issue.
