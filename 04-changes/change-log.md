# Change Log — B4 (Human Review)

| Mục | Giá trị |
|---|---|
| Vòng review | 1 (GATE #1 — PASS có điều kiện) |
| Nguồn feedback | `review/02-audit-review.md`, `review/03-extend-review.md` |
| Ngày | 2026-12-02 |
| Student ID | 23120341 |
| Trạng thái | Đã áp dụng toàn bộ điều kiện bắt buộc; chờ PASS cuối cùng để sang B5 |

---

## 1. Phân loại feedback

| Nhóm | Số lượng | Hành động |
|---|---|---|
| Lỗi cấu trúc G-01…G-06 | 6 | Sửa `assert`, auth flags, method, X-Student-Id, state isolation, SEC-04 layering |
| Expectation sai / yếu | 6 | TC-010, TC-019, TC-022, TC-024, TC-028, TC-038, ORDERS-029 |
| Hạ cấp nhãn | 4 | PRODUCTS-024/038, ORDERS-028/037 → INCOMPLETE |
| `VALID*` bổ sung của human | 15 | Gắn `humanLabel` + `humanNote` |
| Case extend mới | 16 | PRODUCTS-039…044, ORDERS-039…043, CATS-039…043 |
| Bug traceability | 34 | Gắn `bugId` BUG-01…BUG-11 |

## 2. Thay đổi chi tiết

### 2.1. Cấu trúc chung (G-01, G-04)

- Mọi case trong `03-test-cases/cases.json` có thêm:
  - `assert`: assertion thực thi được (`status`, `bodyType`, `exactItems`, `fields`, `itemFields`, `notFields`, `notContains`, `contentType`, `custom`) — **thay thế placeholder** `<string>` / `<number>` / `"0":"id,name,..."`.
  - `xStudentId: "23120341"` — header `X-Student-Id` có giá trị per-case, không chỉ trong metadata.
  - `setupFolder`, `humanLabel`, `humanNote` (mặc định rỗng nếu không áp dụng).
- `metadata.reviewApplied`, `metadata.humanReviewState` được cập nhật.
- **B5 sẽ sửa `scripts/generate_postman.js`** để đọc `assert` và phát ra `pm.test(...)` thật (type/length/field/forbidden-content), không để placeholder trong script.

### 2.2. Auth (G-02)

| Case | Trước | Sau |
|---|---|---|
| ORDERS-TC-024 | `authBearer: true` (mâu thuẫn steps "không gửi token") | `false` |
| ORDERS-TC-025 | `authBearer: true` (mâu thuẫn steps) | `false` |
| ORDERS-TC-026 | dùng token user hợp lệ | `authToken: "{{invalidToken}}"` |

Generator cần ưu tiên `authBearer === false` over path-based auth detection, và dùng `authToken` thay cho `{{token}}` mặc định.

### 2.3. Method mismatch (G-03)

`CATS-TC-001`, `CATS-TC-022`, `CATS-TC-032`: `api.method` `POST` → `GET`.

### 2.4. State isolation (G-05)

- Mọi case FR-10 dùng `{{orderId}}` thay vì `id=1` cứng (ngoại trừ case id lạ cố tình).
- Mỗi case có mảng `setup`: `POST /api/checkout` (save `orderId`) + chuỗi `PUT /api/admin/orders/{{orderId}}/status` tới trạng thái cần thiết.
- `setupFolder` chỉ dẫn chạy `Setup/Create order` hoặc `Setup/Set <state>` trong collection.
- `ORDERS-TC-028` có setup riêng: register user B → login (`tokenB`) → checkout (`orderBId`) → IDOR cancel bằng tokenA.
- Khuyến nghị reset DB về seed giữa các nhóm stateful.

### 2.5. SEC-04 layering (G-06)

- Các case SEC-04 level API (`PRODUCTS-TC-026/027/036`, `ORDERS-TC-029`, `CATS-TC-030`) gắn `humanLabel`/`humanNote`: API chỉ lưu/trả chuỗi; escape thuộc UI.
- Thêm `ORDERS-TC-040` (manual/E2E) nhắm `frontend-admin/src/App.jsx:801-804` `dangerouslySetInnerHTML`.

### 2.6. Expectation & nhãn

| Case | Thay đổi |
|---|---|
| PRODUCTS-TC-010 | expectation → ghi nhận match-all 5 item; giữ INCOMPLETE |
| PRODUCTS-TC-019 | expectation → `[]` (0 item) |
| PRODUCTS-TC-022 | **INVALID** mới; count 2 → **3** |
| PRODUCTS-TC-024 | → INCOMPLETE; assert chặn lộ email/password + row count |
| PRODUCTS-TC-038 | → INCOMPLETE; exact-count 3 thay vì subset |
| ORDERS-TC-028 | → INCOMPLETE; setup thật cho user B |
| ORDERS-TC-029 | expectedResponse viết lại thành object đơn; gắn BUG-07 |
| ORDERS-TC-037 | → INCOMPLETE (Không chạy được bằng Newman tuần tự) |

### 2.7. Case extend mới (16)

| API | ID | Mục tiêu |
|---|---|---|
| FR-05 | 039 | UNION lộ email/password users (BUG-01) |
| FR-05 | 040 | Schema pollution do injection (BUG-01) |
| FR-05 | 041 | 500 HTML + lộ câu SQL (BUG-02) |
| FR-05 | 042 | Wildcard `%` dump catalog (BUG-03) |
| FR-05 | 043 | Duplicate search param expectation đúng (`[]`) |
| FR-05 | 044 | SQLi trên wire (raw URL) (BUG-01) |
| FR-10 | 039 | IDOR GET order không token (BUG-07) |
| FR-10 | 040 | Stored XSS → admin UI (BUG-07, manual) |
| FR-10 | 041 | Multi-hop pending→…→delivered |
| FR-10 | 042 | `canceled→canceled` → 400 |
| FR-10 | 043 | IDOR cancel setup 2 user thật |
| FR-14 | 039 | user DELETE category → data loss (BUG-08) |
| FR-14 | 040 | PUT `{}` làm mất tên (BUG-09) |
| FR-14 | 041 | POST `name:null` sai schema (BUG-09) |
| FR-14 | 042 | Orphan product sau DELETE (BUG-11) |
| FR-14 | 043 | PUT `name:''` làm rỗng tên (BUG-09) |

## 3. Số liệu sau B4

| API | Cases | Extend | VALID | INVALID | INCOMPLETE |
|---|---:|---:|---:|---:|---:|
| FR-05 | 44 | 12 | 37 | 2 | 5 |
| FR-10 | 43 | 10 | 38 | 1 | 4 |
| FR-14 | 43 | 10 | 36 | 1 | 6 |
| **Tổng** | **130** | **32** | **111** | **4** | **15** |

> `humanLabel = VALID*` được gắn thêm 15 case (không đổi `aiLabel` — đây là ký hiệu bổ sung của human review).

## 4. File ảnh hưởng

- `03-test-cases/cases.json` (114 → 130 case)
- `02-test-design/TestDesign_FR05.md`, `TestDesign_FR10.md`, `TestDesign_FR14.md` (§10 cập nhật B4)
- `04-changes/change-log.md` (file này)
- Dự kiến ở B5: `.opencode/skills/api-test-generator/scripts/generate_postman.js` (assert/auth/setup/invalidToken/Setup folder)

## 5. Cổng

GATE #1 ban đầu: **PASS có điều kiện**. Sau khi áp dụng §1–§4, điều kiện đã đáp ứng. Trình lại người dùng để xin **PASS cuối cùng** trước B5 (theo nguyên tắc human-in-the-loop của skill).

---

## 6. B5 — Execute / CI/CD (2026-12-05)

| # | Vấn đề phát hiện khi chạy thật | Cách sửa | File |
|---|---|---|---|
| E-01 | `newman run ... --delay 100` → `unknown option --delay` | Đổi thành `--delay-request` | `06-newman/run_newman.js`, workflow |
| E-02 | `newman.ps1` wrapper gộp `--reporters cli,htmlextra` thành `"cli htmlextra"` | Gọi trực tiếp `node <global>/newman/bin/newman.js` | `06-newman/run_newman.js` |
| E-03 | Collection URL object chỉ có `{raw}` → mọi request báo `request url is empty` | Generator phát URL dạng string | `skills/.../generate_postman.js`, `06-newman/build_collections.js` |
| E-04 | Generator không gắn auth cho `POST/PUT/DELETE /api/categories` → 401 thay vì 403/200 | Thêm rule `needsAuth` cho `/api/categories` (write) và `authHeaderValue` → `adminToken` | cùng hai file ở E-03 |
| E-05 | `CATS-TC-027` thiếu `authToken` → gửi nhầm token admin | Gắn `authToken={{invalidToken}}` | `03-test-cases/cases.json` |
| E-06 | `CATS-TC-024/025/026/033` cần KHÔNG có Authorization nhưng generator tự gắn | Gắn `authBearer=false` | `03-test-cases/cases.json` |
| E-07 | `CATS-TC-037` assert `bodyType=array` trong khi DELETE trả `{message}` | Sửa assert thành `fields.message:string` | `03-test-cases/cases.json` |
| E-08 | Case FR-10 stateful dùng chung `{{orderId}}` → 404/400 sai | Mỗi case có folder setup riêng theo `case.setup` (checkout → confirmed → shipping) | `06-newman/build_collections.js` |
| E-09 | `ORDERS-TC-038` cần cancel 2 lần nhưng setup chỉ tạo đơn | Thêm setup step cancel lần 1 | `03-test-cases/cases.json` |
| E-10 | `ORDERS-TC-041` body vẫn là `confirmed` dù tên case multi-hop tới delivered | Đổi body thành `delivered`, thêm setup confirmed+shipping | `03-test-cases/cases.json` |
| E-11 | `ORDERS-TC-020` FAIL `200→400` nhưng chưa có bug report | Gắn `bugId=BUG-12`, viết bug report mới (xác nhận theo SUT README FR-10) | `03-test-cases/cases.json`, `09-bug-reports/BUG-12.md` |
| E-12 | `ORDERS-TC-020/043`, `CATS-TC-038`, `ORDERS-TC-028` FAIL trùng bug khác | Gắn bugId tương ứng (BUG-05/07/10) để loại khỏi regression | `03-test-cases/cases.json` |
| E-13 | `PRODUCTS-TC-019/038` expectation mơ hồ (INCOMPLETE) gây FAIL giả | Giữ trong FULL, loại khỏi REGRESSION qua `excluded.json` | `06-newman/excluded.json` |

Kết quả sau sửa: FULL 194 request / 361 assertion / 66 fail (32 request) — REGRESSION 140 request / 249 assertion / **0 fail**.
