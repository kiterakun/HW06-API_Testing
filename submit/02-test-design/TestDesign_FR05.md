# Test Design — FR-05 Xem danh sách & Tìm kiếm sản phẩm

> Sinh ở B3. EP · BVA · Decision Table · Security · Schema đầy đủ. Tóm tắt ở §8 dùng cho GATE #1.

## 1. Thông tin chung

| Mục | Giá trị |
|---|---|
| API | `GET /api/products` (tùy chọn `?search=`) |
| Pool | A |
| Nguồn thiết kế | `api_specification.md` §3.1; `README.md` FR-05, FR-15, SEC-04, SEC-05 |
| Số test case | **44** (trong đó extend: **12**) — đã cập nhật sau B4 human review |
| Người thiết kế | AI (OpenCode / `api-test-generator`), chờ human review |

## 2. Giả định & phạm vi

- Backend `http://localhost:3000` chạy với DB seed: 5 sản phẩm, 3 category (database.js:83–103).
- Endpoint public; không gửi `Authorization` (SEC-02 không áp dụng dạng bắt buộc).
- `search` là substring theo tên. Spec không nêu case-sensitivity, trim, wildcard, duplicate param, max length → các case liên quan được đánh `INCOMPLETE` hoặc ghi chú rõ, **không bịa thành yêu cầu**.
- KHÔNG test `GET /api/products/:id` (FR-06) — nằm ngoài FR-05 dù implementation có bug price-string; chỉ ghi chú trong API Info.
- KHÔNG test pagination (`page`/`limit`) vì spec không đề cập.

## 3. Phân vùng tương đương (EP)

| Parameter | Lớp hợp lệ | Lớp không hợp lệ / đặc biệt | ID case |
|---|---|---|---|
| `search` | Tên đầy đủ, substring, có dấu, có space, chữ thường/hoa, Unicode | Không khớp (`zzzz`), rỗng, wildcard `%`, space đầu/cuối | TC-004…TC-011 |
| `search` (bảo mật) | Ký tự thường | SQLi, XSS, null byte | TC-023…TC-027, TC-033…TC-036 |
| response | Mảng 0 / 1 / nhiều item | Wrapper object (sai shape) | TC-005, TC-022, TC-032 |

## 4. Giá trị biên (BVA)

| Parameter | Ngưỡng | min-1 | min | min+1 | max-1 | max | max+1 | ID case |
|---|---|---|---|---|---|---|---|---|
| Độ dài `search` | 0 / 255 (tham chiếu FR-15) | – | `""` (0) | `"i"` (1) | 254 | 255 | 256 | TC-016, TC-012, TC-013, TC-014, TC-015 |
| Số item khớp | 0 / 1 / nhiều | 0 | 1 | 3 | – | – | – | TC-005, TC-002, TC-022 (đã sửa 2→3 theo B4) |
| Query cực dài | 1000 ký tự | – | – | – | – | – | 1000 | TC-037 (extend) |

> Spec không đặt max cho `search`; ngưỡng 255 chỉ mượn từ FR-15 để tạo biên, expectation luôn là "không lỗi" và được ghi chú.

## 5. Decision Table

| Rule | search present | Giá trị | Param lạ | Kết quả kỳ vọng | ID case |
|---|---|---|---|---|---|
| R1 | Có | Hợp lệ | Có | Lọc đúng | TC-017 |
| R2 | Không | – | Có | Trả tất cả | TC-018 |
| R3 | Có | Duplicate | Không | Lấy giá trị đầu (INCOMPLETE) | TC-019 |
| R4 | Không (sai tên `SEARCH`) | – | – | Trả tất cả | TC-020 |
| R5 | Có | `""` | Có | Trả tất cả | TC-021 |
| R6 | Có | `Pro` (nhiều match) | Không | Đúng **3** item | TC-022 |

## 6. State Transition
Không áp dụng — FR-05 không có trạng thái.

## 7. Security & Schema

### Security (SEC-01…SEC-07)

| SEC | Case ID | Kỳ vọng |
|---|---|---|
| SEC-01 | TC-028 | Response không lộ password/role |
| SEC-02 | TC-029 | Public API hoạt động không token |
| SEC-03 | — | Không áp dụng (public) |
| SEC-04 | TC-026, TC-027, TC-036 | Không trả HTML/script thô |
| SEC-05 | TC-023, TC-024, TC-025, TC-033, TC-034 | Injection không trả toàn bảng / không 500 / DB nguyên vẹn |
| SEC-06 | — | Không áp dụng |
| SEC-07 | — | Không áp dụng |

> **Rủi ro đã biết:** `server.js:144` nối chuỗi `LIKE '%${searchQuery}%'` → vi phạm SEC-05. `server.js:147-149` trả HTML lỗi 500 → vi phạm SEC-04 + schema. Chưa kết luận bug khi chưa execute.

### Schema validation

| Case ID | Status | Shape kỳ vọng |
|---|---|---|
| TC-030 | 200 | Mỗi item có `id,name,price,description,imageUrl,category_id`; `price` là number > 0 |
| TC-031 | 200 | `Content-Type: application/json` |
| TC-032 | 200 | Root là array trực tiếp (không wrapper) — case AI INVALID đã hiệu chỉnh |

## 8. Tóm tắt phân bổ (trình review)

| Nhóm | Số case |
|---|---|
| Happy path | 3 |
| EP | 8 |
| BVA | 5 |
| Decision Table | 6 |
| Security | 7 |
| Schema | 3 |
| Extend | 12 (6 AI + 6 human: TC-039…TC-044) |
| **Tổng** | **44** |

**Coverage đặc thù:**
- Security: SEC-01, 02, 04, 05 (SEC-03/06/07 không áp dụng cho endpoint public) + IDOR/role-escalation không có tại đây.
- State: không có.
- Extend (6): TC-033 SQLi comment variant, TC-034 payload đã URL-encode, TC-035 null byte, TC-036 XSS context breakout, TC-037 query 1000 ký tự, TC-038 cross-response subset consistency. **Lý do AI bỏ sót:** thiên về payload mẫu trong training data, quên lớp encode HTTP, không xét ký tự điều khiển, không xét invariant giữa nhiều response, và không xét giới hạn thực tế khi spec im lặng.

**Audit trail:** 35 VALID · 1 INVALID (TC-032 sai wrapper shape, đã sửa) · 2 INCOMPLETE (TC-010 wildcard, TC-019 duplicate param — đã hiệu chỉnh expectation, chờ reviewer confirm).

## 9. Kết luận thiết kế

Rủi ro cao nhất nằm ở SQL injection và lộ lỗi DB dạng HTML. State machine không áp dụng. Cần human review đặc biệt tại 3 case có nhãn không-VALID và 6 case extend để đảm bảo expectation theo SRS thay vì implementation.

## 10. Cập nhật sau B4 human review (đã áp dụng)

| Case | Thay đổi |
|---|---|
| TC-010 | Đổi expectation từ "literal match" sang **ghi nhận match-all (5 item)** + đánh giá rủi ro dump catalog. Giữ INCOMPLETE. |
| TC-019 | Sửa expectation thành `[]` (0 item) — Express 5 trả `req.query.search` dạng mảng → `"iPhone,AirPods"`. |
| TC-022 | **INVALID mới**: seed có 3 tên chứa "Pro", không phải 2. Đã sửa thành 3. |
| TC-024 | Hạ cấp **INCOMPLETE**: assertion cũ quá yếu; bổ sung row-count=0, type price=number, không chứa `admin@eshop.com`/`Admin123!`. |
| TC-034 | Ghi chú raw URL — Postman encode lại `%` → `%25` → pass giả. |
| TC-035 | Severity **High**; BUG-02 (500 HTML + lộ SQL). |
| TC-038 | Hạ cấp **INCOMPLETE**: invariant "subset" không bắt được injection; đổi exact-count=3. |
| TC-007/011/025/026/027/036 | Gắn `humanLabel = VALID*` + ghi chú: implementation behavior / assertion vacuous / SEC-04 thuộc UI. |
| TC-039…TC-044 | **6 case extend mới**: UNION lộ email/password, schema pollution, 500 HTML leak, wildcard dump, duplicate param expectation đúng, SQLi trên wire. |

**Bug được xác nhận bởi human probe:** BUG-01 (Critical), BUG-02 (High), BUG-03 (Medium). Chi tiết: `review/02-audit-review.md` §4, `review/03-extend-review.md` §4.1.

Tất cả 44 case đã có field `assert` chứa assertion thực thi được (không còn placeholder), `xStudentId: 23120341`, và `bugId` tương ứng.
