# PHẦN 2 — AUDIT (HUMAN REVIEW) — Bộ test case HW06

| Mục | Giá trị |
|---|---|
| Student ID | **23120341** (header `X-Student-Id`) |
| Ngày audit | 2026-12-02 |
| Artifact được review | `HW06-API_Testing/03-test-cases/cases.json` — **114 case** |
| SUT | EShop — `http://localhost:3000` |
| Phạm vi | FR-05 (38) · FR-10 (38) · FR-14 (38) |
| Nguồn đối chiếu | `api_specification.md`, `README.md` (SRS/FR/SEC), `backend/server.js`, `backend/database.js`, `frontend-admin/src/App.jsx` |
| Người review | Con người (có hỗ trợ của OpenCode) — chịu trách nhiệm cuối cùng về expectation |
| Trạng thái cổng | **GATE #1 — PASS có điều kiện** (xem §7; phải sửa 6 lỗi cấu trúc trước khi execute) |

---

## 1. Phương pháp phán quyết

### 1.1. Định nghĩa nhãn

| Nhãn | Tiêu chí |
|---|---|
| **VALID** | Expectation có căn cứ trong SRS/spec, có tiêu chí pass/fail rõ ràng. Test có giá trị phát hiện lỗi. |
| **INVALID** | Expectation sai so với SRS/spec. Đã hiệu chỉnh nhưng **giữ nhãn** để phục vụ audit trail. |
| **INCOMPLETE** | Expectation chưa đủ căn cứ (spec im lặng) **hoặc** assertion quá yếu để phát hiện lỗi. Cần con người confirm/chuẩn hóa. |
| **VALID\*** | Ký hiệu bổ sung của human review: AI gán VALID nhưng assertion yếu/sai sót; nội dung được bổ sung trong bảng dưới. |

### 1.2. Nguyên tắc tách biệt

> **Một test case VALID không có nghĩa là SUT đúng.** Test VALID + chạy FAIL = bug SUT. Test INVALID/INCOMPLETE + chạy FAIL = lỗi của test, không được báo bug.

Expectation được ưu tiên theo thứ tự: **SRS/spec > implementation**. Khi spec im lặng (max length, id lạ, wildcard, duplicate param), expectation chỉ là giả định → phải gán INCOMPLETE và ghi rõ, **không được tự bịa thành yêu cầu rồi báo bug**.

### 1.3. Cấp độ bằng chứng

| Ký hiệu | Ý nghĩa |
|---|---|
| `S` | Căn cứ từ `api_specification.md` / `README.md` (FR-05, FR-10, FR-12, FR-14, FR-20, SEC-01…07) |
| `C` | Đối chiếu trực tiếp source code (`server.js`, `database.js`, `App.jsx`) |
| `E` | **Đã thực thi probe thực tế** trên SUT ngày 2026-12-02 (login bằng 2 tài khoản seed, gửi request thật, đọc HTTP status/body). DB đã được khôi phục về seed sau khi probe. |

---

## 2. Tổng hợp nhanh

| API | Tổng | VALID | INVALID | INCOMPLETE | Extend | Severity đánh dấu |
|---|---:|---:|---:|---:|---:|---|
| FR-05 `GET /api/products` | 38 | 35 | 1 | 2 | 6 | High 4 · Critical 1 · Medium 3 · Low 2 |
| FR-10 `PUT /api/orders/:id/cancel` (+ admin status) | 38 | 36 | 1 | 1 | 5 | High 5 · Medium 2 |
| FR-14 `POST/PUT/DELETE /api/categories` | 38 | 31 | 1 | 6 | 5 | High 9 · Medium 6 · Low 1 |
| **Tổng** | **114** | **102** | **3** | **9** | **16** | — |

- ✅ Số lượng: mỗi API **38 ≥ 35** (đạt); extend **6/5/5 ≥ 5** (đạt).
- ⚠️ Sau audit có thêm **7 case AI gán VALID nhưng bị hạ cấp/sửa assertion** (2 INCOMPLETE mới, 5 VALID\*). Tổng case cần xử lý trước execute: **19**.
- 🔴 Phát hiện **11 bug** trong SUT, trong đó **4 bug AI không sinh được case nào** (xem §7).

---

## 3. Lỗi cấu trúc chung (phải sửa trước khi sinh Postman/Newman)

| ID | Mức | Vấn đề | Bằng chứng | Hành động bắt buộc |
|---|---|---|---|---|
| **G-01** | P0 | `expectedResponse` dùng placeholder `<string>`, `<number>`, `"0":"id,name,..."` ở **113/114 case** → không phải assertion thực thi được. | Đếm tự động trên `cases.json` | Collection generator phải chuyển thành `pm.test(...)`: kiểu dữ liệu, số field, độ dài mảng, status code. Không được để placeholder trong script. |
| **G-02** | P0 | `authBearer: true` nhưng steps yêu cầu **không gửi token**: `ORDERS-TC-024`, `ORDERS-TC-025` (và `ORDERS-TC-026` cần token **invalid** chứ không phải token hợp lệ). | `cases.json` +steps | Đổi `authBearer:false` cho 024/025; với 026 dùng biến `{{invalidToken}}` riêng, không dùng token login. |
| **G-03** | P0 | `api.method` không khớp `steps` ở **3 case**: `CATS-TC-001`, `CATS-TC-022`, `CATS-TC-032` đều khai `POST` nhưng steps là `GET /api/categories`. | Script so khớp method | Sửa thành `GET`. Nếu không, generator sẽ gửi POST → 401 thay vì 200. |
| **G-04** | P1 | Header `X-Student-Id` chỉ có trong `metadata.studentId`, **không có field per-case**; không có pre-request script trong artifact này. | `cases.json` metadata | Bắt buộc pre-request script: `pm.request.headers.upsert({key:"X-Student-Id", value:"23120341"})` (theo §6 assignment). |
| **G-05** | P1 | Các case FR-10 dùng chung `id=1` và dùng `PUT /api/admin/orders/:id/status` làm precondition. Chạy tuần tự theo thứ tự file sẽ **làm hỏng state** của nhau. | E: probe đầu tiên đặt `confirmed` bằng user token → case `T1` kỳ vọng `pending→confirmed` bị lệch | Mỗi case stateful cần setup riêng: tạo đơn mới (`POST /api/checkout`) rồi đưa về đúng trạng thái, hoặc reset DB giữa các nhóm. Ghi rõ vào `precondition`. |
| **G-06** | P1 | Assertion SEC-04 ở level API là **vacuous pass** (search không khớp → `[]`, không có script trong response). Trong khi lỗi XSS thật nằm ở UI: `App.jsx:801-804` dùng `dangerouslySetInnerHTML={{__html: o.shipping_address}}`. | C + E | Giữa các case SEC-04, ghi chú rõ "API chỉ lưu/trả chuỗi; tiêu chí escape thuộc frontend". Chuyển case kiểm thử XSS thực sự sang file extend (ORDERS-TC-040). |

---

## 4. Audit FR-05 — `GET /api/products`

### 4.1. Phân bổ coverage (theo `technique`)

| Technique | Số case | ID |
|---|---:|---|
| Happy path | 3 | 001–003 |
| EP | 8 | 004–011 |
| BVA | 5 | 012–016 |
| Decision Table | 6 | 017–022 |
| Security | 7 | 023–029 |
| Schema | 3 | 030–032 |
| Extend | 6 | 033–038 |

SEC coverage: SEC-01 (028) · SEC-02 (029) · SEC-04 (026/027/036) · SEC-05 (023/024/025/033/034). SEC-03/06/07 không áp dụng (endpoint public). State: không áp dụng.

### 4.2. Bảng phán quyết từng case

| ID | Nhãn AI | Phán quyết human | Căn cứ / hành động |
|---|---|---|---|
| 001 | VALID | ✅ VALID | `S` §3.1; seed có 5 product (`E`: len=5). |
| 002 | VALID | ✅ VALID | `E`: `search=iPhone` → 1 item. |
| 003 | VALID | ✅ VALID | `E`: substring "Pro" khớp **3** item, ghi chú "≥2" của AI là đúng (xem 022). |
| 004 | VALID | ✅ VALID | `E`: `Samsung` → 1 item. |
| 005 | VALID | ✅ VALID | `E`: `zzzz` → `[]`, status 200. |
| 006 | VALID | ✅ VALID | Unicode trong tên; `E`: `AirPods` → 1 item. |
| 007 | VALID | ⚠️ VALID\* | `E`: `iphone` → 1 item (SQLite LIKE không phân biệt ASCII). Phải ghi rõ đây là **implementation behavior**, không phải yêu cầu spec. |
| 008 | VALID | ✅ VALID | Đối xứng với 007. |
| 009 | VALID | ✅ VALID | Multi-word substring (`Galaxy S24`). |
| 010 | **INCOMPLETE** | ⚠️ **INCOMPLETE — expectation sai** | `E`: `search=%` trả **5 item (toàn bộ catalog)** do wildcard LIKE. AI sửa expectation thành "literal match" nhưng spec không định nghĩa wildcard → expectation không có căn cứ. Chuyển sang "ghi nhận behavior + đánh giá rủi ro dump catalog" (xem case mới 042). |
| 011 | VALID | ⚠️ VALID\* | `E`: `' iPhone '` → `[]`. Đúng implementation, nhưng note phải ghi "không trim theo implementation", không ngầm hiểu là requirement. |
| 012 | VALID | ✅ VALID | `E`: `i` → 2 item (iPhone 15 Pro Max; Tai nghe AirPods Pro 2 — chữ `i` trong "AirPods"). Không assert số cụ thể → ổn. |
| 013 | VALID | ✅ VALID | 254 ký tự → 200, `[]`. |
| 014 | VALID | ✅ VALID | 255 ký tự → 200, `[]`. |
| 015 | VALID | ✅ VALID | 256 ký tự → 200, `[]`. Spec im lặng → expectation "không lỗi" hợp lý. |
| 016 | VALID | ✅ VALID | `E`: `search=` (falsy) → trả 5 item. |
| 017 | VALID | ✅ VALID | Param lạ bị bỏ qua. |
| 018 | VALID | ✅ VALID | Không có `search` → trả tất cả. |
| 019 | **INCOMPLETE** | ❌ **INCOMPLETE — expectation sửa SAI** | `E`: `search=iPhone&search=AirPods` → **`[]` (0 item)**, không phải "lấy giá trị đầu". Express 5 tạo mảng → stringify thành `"iPhone,AirPods"` → không khớp. Phải sửa lại expectation. |
| 020 | VALID | ✅ VALID | `SEARCH` (sai case) → search absent → 5 item. |
| 021 | VALID | ✅ VALID | `search=` + param lạ → 5 item. |
| 022 | VALID | ❌ **INVALID (mới phát hiện)** | `E`/`C`: seed có **3** tên chứa "Pro": iPhone 15 Pro Max, MacBook Pro M3, **Tai nghe AirPods Pro 2**. AI kỳ vọng "exact count = 2" → **false FAIL**. Phải sửa thành **3**. (TestDesign FR-05 §4 cũng ghi 2 → cần sửa theo.) |
| 023 | VALID | 🔴 VALID → **BUG-01** | `E`: `' OR '1'='1` → **5 item (dump toàn bảng)**. `C server.js:144` nối chuỗi. SEC-05 vi phạm. |
| 024 | VALID | ⚠️ **INCOMPLETE (hạ cấp)** | Assertion "không có field email/password" quá yếu. `E`: payload UNION trả `{"name":"admin@eshop.com","price":"Admin123!","description":"admin",...}` → **lộ dữ liệu users**, nhưng vẫn không có field tên `email/password` → case vẫn PASS. Phải assert row count = 0 và type của `price` là number. |
| 025 | VALID | ⚠️ VALID\* (sửa reason) | Outcome đúng (DB nguyên vẹn), nhưng lý do "SEC-05 parameterized query" **sai**: `server.js:144` vẫn nối chuỗi; DB an toàn chỉ vì node-sqlite3 không thực thi stacked statement. Cần ghi chú đúng. |
| 026 | VALID | ⚠️ VALID\* (vacuous) | `E`: response `[]`, không có `<script>` → PASS mà không kiểm tra được gì. SEC-04 thuộc UI. Giữ nhưng bổ sung ghi chú. |
| 027 | VALID | ⚠️ VALID\* (vacuous) | Giống 026. |
| 028 | VALID | ✅ VALID | Products table không có `password`/`role`; assertion đúng nhưng mang tính schema. |
| 029 | VALID | ✅ VALID | Endpoint public; `E`: 200 không token. |
| 030 | VALID | ✅ VALID | `C`: 6 field, `price` number dạng integer trong seed. |
| 031 | VALID | ✅ VALID | `E`: `application/json; charset=utf-8` ở nhánh thành công. **Lưu ý nhánh lỗi trả HTML** → case 041. |
| 032 | **INVALID** | ✅ Đã sửa đúng | AI từng kỳ vọng wrapper `{products:[...]}`; `E`/`S`: root là array trực tiếp. Giữ nhãn để audit. |
| 033 | VALID → Extend | 🔴 VALID → **BUG-01** | Comment variant `x' OR '1'='1' --` → dump catalog. Lý do AI bỏ sót hợp lý (anchoring payload mẫu). |
| 034 | VALID → Extend | ⚠️ VALID\* | Payload đã encode nhưng generator sẽ encode lại `%` → `%25`; khi execute phải dùng **raw URL**. `E`: nếu gửi đúng wire → injection. |
| 035 | VALID → Extend | 🔴 VALID → **BUG-02** | `E`: `iPhone\u0000` → **500 `text/html`** + `<h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: "'%iPhone"</p>`. AI kỳ vọng 200 JSON → FAIL thật, đồng thời lộ câu SQL. Nâng severity lên High. |
| 036 | VALID → Extend | ⚠️ VALID\* (vacuous) | Context breakout nhưng vẫn `[]` → PASS vacuous như 026/027. |
| 037 | VALID → Extend | ✅ VALID | `E`: 1000 ký tự → 200 `[]`, không timeout. |
| 038 | VALID → Extend | ⚠️ **INCOMPLETE (hạ cấp)** | Invariant "search result ⊆ full list" **không phát hiện được injection**: khi SQLi trả toàn bộ bảng thì tập kết quả vẫn là subset của chính nó. Phải đổi thành exact-count + đối chiếu id (xem case mới 043). |

**Consequences:** FR-05 có 3 case AI gán VALID nhưng expectation/assertion sai (019, 022, 038), 1 hạ cấp INCOMPLETE (024) và 4 VALID\* (007, 011, 025, 026/027/036, 034 → gộp nhóm).

### 4.3. Bug FR-05 (đối chiếu code + execute)

| Bug | Case | Mô tả | Mức | Bằng chứng |
|---|---|---|---|---|
| BUG-01 | 023, 024, 033, 034, 040(new) | SQL Injection qua `search`: `server.js:144` nối chuỗi `LIKE '%${searchQuery}%'` | **Critical** | `E`: dump 5 product; UNION lộ `admin@eshop.com` / `Admin123!` |
| BUG-02 | 035, 041(new) | Error handler trả HTML thô kèm câu lệnh SQL và `err.message` (`server.js:147-149`) | **High** | `E`: 500 `text/html`, `SQLITE_ERROR: unrecognized token: "'%iPhone"` |
| BUG-03 | 010, 042(new) | Wildcard `%` trong `search` → match-all, dump catalog | **Medium** | `E`: `search=%` → 5 item |

---

## 5. Audit FR-10 — `PUT /api/orders/:id/cancel` + `PUT /api/admin/orders/:id/status`

### 5.1. Phân bổ coverage

| Technique | Số case | ID |
|---|---:|---|
| Happy path | 3 | 001–003 |
| EP | 9 | 004–012 |
| BVA | 5 | 013–017 |
| State Transition | 6 | 018–023 |
| Security | 7 | 024–030 |
| Schema | 3 | 031–033 |
| Extend | 5 | 034–038 |

State machine phủ T1–T12 (4 chuyển đổi nằm ở extend) + race + post-condition. SEC coverage: 02, 03, 04, 05, 06 + IDOR.

### 5.2. Bảng phán quyết từng case

| ID | Nhãn AI | Phán quyết human | Căn cứ / hành động |
|---|---|---|---|
| 001 | VALID | ✅ VALID | T2; `C server.js:329` chỉ chặn delivered/canceled → pending hủy được. |
| 002 | VALID | ⚠️ VALID\* | T1 đúng, nhưng **phụ thuộc đơn ở pending**; xem G-05 phải setup riêng. |
| 003 | VALID | ⚠️ VALID\* | T4 đúng; cùng cảnh báo G-05. |
| 004 | VALID | ✅ VALID | Enum hợp lệ. |
| 005 | VALID | ✅ VALID | `E`: confirmed→shipping → 200. |
| 006 | VALID | ✅ VALID | shipping→delivered → 200. |
| 007 | VALID | ✅ VALID | pending→canceled (admin) → 200. |
| 008 | VALID | ✅ VALID | `shipped` ngoài enum → 400. |
| 009 | VALID | ✅ VALID | `PENDING` sai case → 400. |
| 010 | VALID | ✅ VALID | `status:null` → 400 (`E`: "Invalid state transition ... to null"). |
| 011 | VALID | ✅ VALID | `""` → 400. |
| 012 | VALID | ✅ VALID | `E`: id=`abc` → 404 (parameterized `WHERE id = ?`). |
| 013 | VALID | ✅ VALID | `E`: id=0 → 404. |
| 014 | VALID | ✅ VALID | `E`: id=-1 → 404. |
| 015 | VALID | ✅ VALID | id không tồn tại → 404. |
| 016 | VALID | ✅ VALID | `E`: `1 OR 1=1` → 404; path param được parameterize. SEC-05 đúng ở endpoint này. |
| 017 | VALID | ✅ VALID | `E`: overflow → 404, không 500. |
| 018 | VALID | ✅ VALID | T5 shipping→delivered. |
| 019 | VALID | 🔴 VALID → **BUG-04** | `E`: user hủy ở shipping → **200** (spec FR-10/FR-20: 400). `C server.js:328-330` có comment thừa nhận lỗi. |
| 020 | VALID | ✅ VALID | T7 admin hủy ở shipping → 200. |
| 021 | VALID | ✅ VALID | T8 delivered → 400 (đúng, final state). |
| 022 | VALID | 🔴 VALID → **BUG-05** | `E`: admin `canceled → delivered` → **200** (spec: 400). `C server.js:550-551`. |
| 023 | VALID | ✅ VALID | T10 pending→shipping → 400. |
| 024 | VALID | ⚠️ VALID\* (G-02) | Expectation 401 đúng nhưng `authBearer:true` mâu thuẫn với steps. Sửa trước execute. |
| 025 | VALID | ⚠️ VALID\* (G-02) | Tương tự 024. |
| 026 | VALID | ⚠️ VALID\* | Cần token **invalid** riêng (`E`: 403), không phải token hợp lệ của user. |
| 027 | VALID | 🔴 VALID → **BUG-06** | `E`: **user JWT gọi `/api/admin/orders/:id/status` → 200**. `C server.js:525` chỉ `authenticateToken`, thiếu role check (SEC-03/FR-12). |
| 028 | VALID | ❌ **INCOMPLETE (mới)** | Precondition "Có đơn id=2 thuộc user khác" **không thể có với seed** (`database.js` không seed đơn nào). Case sẽ 404 trivially → pass giả. Phải tạo user B + đơn B trước (xem case mới 042). |
| 029 | **INCOMPLETE** | ❌ **INCOMPLETE — expectedResponse malformed** | `expectedResponse` chứa `{"error":"INCOMPLETE — SEC-04 chủ yếu là UI escape"}` → vừa sai shape (GET trả object đơn), vừa nhét note vào field. Đồng thời **bỏ sót bug IDOR**: `C server.js:344` endpoint này **không có authenticateToken**; `E`: GET không token → 200 kèm `shipping_address`. Phải viết lại + thêm case mới 039. |
| 030 | VALID | ✅ VALID | `C`: route cancel không đọc body → role/status lạ bị bỏ qua. |
| 031 | VALID | ✅ VALID | `{message}` đúng shape. |
| 032 | VALID | ✅ VALID | `{message}` đúng shape. |
| 033 | **INVALID** | ✅ Đã sửa đúng | AI kỳ vọng 422; `E`/`C`: 400 `{error}` (server.js:554). Giữ nhãn audit. |
| 034 | VALID → Extend | ✅ VALID | T11 pending→delivered → 400. |
| 035 | VALID → Extend | ✅ VALID | T12 delivered→delivered → 400. |
| 036 | VALID → Extend | ✅ VALID | canceled→confirmed → 400. |
| 037 | VALID → Extend | ⚠️ **INCOMPLETE (hạ cấp)** | Race condition **không thực thi được bằng Newman tuần tự**. Cần runner `Promise.all` riêng; nếu không, case luôn pass giả. |
| 038 | VALID → Extend | ✅ VALID | Post-condition cancel lần 2 → 400. |

### 5.3. Bug FR-10

| Bug | Case | Mô tả | Mức | Bằng chứng |
|---|---|---|---|---|
| BUG-04 | 019 | User tự hủy đơn khi `shipping` (vi phạm FR-10/FR-20 "chỉ pending/confirmed") | **High** | `E`: 200 + "Order canceled successfully" |
| BUG-05 | 022 | Admin chuyển `canceled → delivered` (vi phạm final state) | **High** | `E`: 200, đơn thành `delivered` |
| BUG-06 | 027, 039(new) | `/api/admin/orders/:id/status` thiếu kiểm tra `role='admin'` (SEC-03) | **Critical** | `E`: user token → 200, đổi được status |
| BUG-07 | 029, 039(new), 040(new) | `GET /api/orders/:id` public → IDOR đọc đơn của mọi user; `shipping_address` lưu raw rồi được admin UI render bằng `dangerouslySetInnerHTML` → stored XSS | **Critical** | `E`: GET không token → 200 kèm `<script>alert(1)</script>`; `C App.jsx:801-804` |

---

## 6. Audit FR-14 — `POST/PUT/DELETE /api/categories`

### 6.1. Phân bổ coverage

| Technique | Số case | ID |
|---|---:|---|
| Happy path | 3 | 001–003 |
| EP | 9 | 004–012 |
| BVA | 5 | 013–017 |
| Decision Table | 6 | 018–023 |
| Security | 7 | 024–030 |
| Schema | 3 | 031–033 |
| Extend | 5 | 034–038 |

SEC coverage: 02, 03, 04, 05, 06. State: không áp dụng.

### 6.2. Bảng phán quyết từng case

| ID | Nhãn AI | Phán quyết human | Căn cứ / hành động |
|---|---|---|---|
| 001 | VALID | ⚠️ VALID\* (G-03) | Expectation 3 category đúng (`E`), nhưng `api.method=POST` trong khi steps là GET → sửa. |
| 002 | VALID | ✅ VALID | `E`: POST admin → 200 `{message,id}`. |
| 003 | VALID | ✅ VALID | PUT admin → 200. |
| 004 | VALID | ✅ VALID | DELETE admin → 200. |
| 005 | VALID | ✅ VALID | `C database.js:23-26`: `name` không UNIQUE → trùng tên được phép (`E`: 200). |
| 006 | VALID | ✅ VALID | `E`: emoji → 200. |
| 007 | VALID | ✅ VALID | Tiếng Việt + số → 200. |
| 008 | VALID | 🔴 VALID → **BUG-09** | `E`: `name='   '` → **200 + row được tạo**; FR-14 "không được để trống" vi phạm. |
| 009 | VALID | 🔴 VALID → **BUG-09** | `E`: body `{}` → **200 + row `name:null`**. FR-14 vi phạm; đồng thời sai schema (xem 041 mới). |
| 010 | VALID | 🔴 VALID → **BUG-09** | PUT `'   '` → 200; name rỗng được lưu. |
| 011 | VALID | 🔴 VALID → **BUG-09 (nâng mức)** | `E`: PUT body `{}` → **200 và xóa trắng tên danh mục hiện có** (`{"id":1,"name":null}`). Đây là **mất dữ liệu**, không chỉ thiếu validate → nâng severity High. |
| 012 | VALID | ✅ VALID | `E`: nháy đơn + HTML → 200, không lỗi SQL (parameterized). |
| 013 | VALID | ✅ VALID | `name=''` → 200 (cùng BUG-09). Assertion 400 đúng theo FR-14. |
| 014 | VALID | ✅ VALID | 1 ký tự → 200. |
| 015 | **INCOMPLETE** | ✅ INCOMPLETE (giữ) | Spec FR-14 **không có max length**; 255 lấy từ FR-15. `E`: 200. Không được coi là bug. |
| 016 | **INCOMPLETE** | ✅ INCOMPLETE (giữ) | Giống 015; 256 → 200. |
| 017 | **INCOMPLETE** | ⚠️ INCOMPLETE → **BUG-10** | `E`: DELETE id=0 → **200 "Category deleted" dù không có row** (`changes=0`). Giữ nhãn INCOMPLETE vì spec im lặng, nhưng ghi nhận sai REST convention. |
| 018 | VALID | ✅ VALID | Decision R1. |
| 019 | VALID | 🔴 VALID → **BUG-08** | `E`: **user token POST → 200 + tạo category** (id=4). `C server.js:249` thiếu role check (SEC-03/FR-12). |
| 020 | VALID | 🔴 VALID → **BUG-08** | User token PUT → 200 (xác nhận bởi `C server.js:257`). |
| 021 | VALID | 🔴 VALID → **BUG-08** | `E`: user token DELETE → **200 và category id=1 bị xóa thật**. |
| 022 | VALID | ⚠️ VALID\* (G-03) | Expectation GET public → 200 đúng, nhưng `api.method=POST` → sửa. |
| 023 | **INCOMPLETE** | ⚠️ INCOMPLETE → **BUG-10** | `E`: DELETE id=999999 → 200 no-op. Giống 017. |
| 024 | VALID | ✅ VALID | `E`: 401 `{"error":"Unauthorized"}`. |
| 025 | VALID | ✅ VALID | 401. |
| 026 | VALID | ✅ VALID | 401. |
| 027 | VALID | ✅ VALID | `E`: invalid JWT → 403. |
| 028 | VALID | 🔴 VALID → **BUG-08** | Body `role:"admin"` không override; **nhưng user vẫn tạo được category vì route thiếu role check** → case PASS mà BUG-08 vẫn tồn tại. Cần case mới 039 để chứng minh hậu quả. |
| 029 | VALID | ✅ VALID | SQLi trong `name` → 200, parameterized. |
| 030 | **INCOMPLETE** | ✅ INCOMPLETE (giữ) | `E`: `<script>` được lưu raw trong `name`; đúng là SEC-04 thuộc UI. Không báo bug backend. |
| 031 | VALID | ✅ VALID | Shape `{message,id}`. |
| 032 | VALID | ⚠️ VALID\* (G-03) | Shape `[{id,name}]` đúng, nhưng `api.method=POST` → sửa thành GET. |
| 033 | **INVALID** | ✅ Đã sửa đúng | AI kỳ vọng NestJS `{statusCode,message,error}`; `E`: `{error}` (Express). Giữ nhãn audit. |
| 034 | **INCOMPLETE** | ⚠️ INCOMPLETE → **BUG-11 (xác nhận)** | `E`: DELETE category id=1 (đang được 2 product tham chiếu) → 200; GET products vẫn trả `category_id:1` → **orphan record**. `C database.js` không có FOREIGN KEY. Nâng lên bug data-integrity. |
| 035 | VALID → Extend | ✅ VALID | `E`: trùng tên vẫn cho phép → 2 row; đúng spec (không unique). Lý do AI bỏ sót (anchor coupon.code) hợp lý. |
| 036 | VALID → Extend | ✅ VALID | `E`: body `id=99` bị bỏ qua, chỉ category id=1 đổi tên → 200; mass-assignment không xảy ra. |
| 037 | VALID → Extend | ✅ VALID | Post-condition sau DELETE. |
| 038 | VALID → Extend | ✅ VALID | SQLi path param → 404 (parameterized). |

### 6.3. Bug FR-14

| Bug | Case | Mô tả | Mức | Bằng chứng |
|---|---|---|---|---|
| BUG-08 | 019, 020, 021, 028, 039(new) | `POST/PUT/DELETE /api/categories` chỉ `authenticateToken`, thiếu `role='admin'` (SEC-03, FR-12) | **Critical** | `E`: user token tạo/sửa/xóa category thành công |
| BUG-09 | 008, 009, 010, 011, 013, 040(new), 041(new), 043(new) | Không validate `name`: rỗng/khoảng trắng/null/thiếu → chấp nhận, thậm chí làm mất tên cũ | **High** | `E`: 200 + `name:null` / `name:""` |
| BUG-10 | 017, 023 | DELETE id không tồn tại → 200 no-op | **Low** | `E`: 200 "Category deleted", `changes=0` |
| BUG-11 | 034, 042(new) | DELETE category đang có product → product orphan (thiếu FK/transaction) | **High** | `E`: product vẫn giữ `category_id:1` sau khi category 1 biến mất |

---

## 7. Bug catalog tổng hợp & quyết định cổng

| Bug | Mức | API | Case phát hiện | AI có sinh case không? |
|---|---|---|---|---|
| BUG-01 SQLi `search` dump/leak users | Critical | FR-05 | 023, 024, 033, 034, 040* | ✅ Có (nhưng assertion yếu ở 024) |
| BUG-02 500 HTML + lộ SQL error | High | FR-05 | 035, 041* | ⚠️ Có case 035 nhưng kỳ vọng sai |
| BUG-03 wildcard `%` match-all | Medium | FR-05 | 010, 042* | ⚠️ Có 010 nhưng expectation vô căn cứ |
| BUG-04 user hủy ở shipping | High | FR-10 | 019 | ✅ Có |
| BUG-05 canceled→delivered | High | FR-10 | 022 | ✅ Có |
| BUG-06 admin status thiếu role check | Critical | FR-10 | 027, 039* | ✅ Có |
| BUG-07 public `GET /api/orders/:id` + stored XSS | Critical | FR-10 | 029, 039*, 040* | ❌ **KHÔNG** — case 029 chỉ check shape |
| BUG-08 category CRUD thiếu role check | Critical | FR-14 | 019–021, 028, 039* | ✅ Có |
| BUG-09 category name không validate | High | FR-14 | 008–011, 013, 040*, 041*, 043* | ✅ Có |
| BUG-10 DELETE category lạ trả 200 no-op | Low | FR-14 | 017, 023 | ⚠️ Có nhưng đánh INCOMPLETE |
| BUG-11 orphan product sau DELETE category | High | FR-14 | 034, 042* | ⚠️ Có 034 nhưng INCOMPLETE, không assert tồn tại product |

`*` = case đề xuất trong `03-extend-review.md`.

### Quyết định GATE #1

**PASS có điều kiện.** Bộ 114 case đạt yêu cầu số lượng và độ phủ kỹ thuật. Trước khi chuyển sang B5 (Postman/Newman), phải:

1. Sửa **G-01…G-06** (placeholder assertion, authBearer, method mismatch, X-Student-Id, state isolation, SEC-04 layering).
2. Sửa expectation: `PRODUCTS-TC-019` (→ `[]`), `PRODUCTS-TC-022` (→ **3 item**), `PRODUCTS-TC-010` (ghi nhận match-all), `ORDERS-TC-029` (viết lại expectedResponse), `ORDERS-TC-028` (tạo user B + đơn B).
3. Hạ cấp/sửa assertion: `PRODUCTS-TC-024`, `PRODUCTS-TC-038` → INCOMPLETE; `ORDERS-TC-037` → INCOMPLETE; các case SEC-04 → VALID\* + ghi chú UI.
4. Bổ sung 16 case extend mới trong `03-extend-review.md`, đặc biệt 4 bug AI không phát hiện được (BUG-07, BUG-02, BUG-03, BUG-10/11).

> **Lưu ý về bằng chứng:** Mọi probe trong báo cáo này được thực thi trên SUT thật ngày 2026-12-02 với 2 tài khoản seed. Cơ sở dữ liệu đã được khôi phục về trạng thái seed (3 category, 5 product, 0 order) sau khi probe. Khi execute chính thức, cần chụp màn hình console pre-request `X-Student-Id` và output Newman theo yêu cầu §11 của đề.
