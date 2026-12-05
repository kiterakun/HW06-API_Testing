# PHẦN 3 — EXTEND (Bổ sung test case sau human review)

| Mục | Giá trị |
|---|---|
| Student ID | **23120341** |
| Ngày | 2026-12-02 |
| File gốc | `HW06-API_Testing/03-test-cases/cases.json` (114 case, 16 extend: 6/5/5) |
| File audit liên quan | `review/02-audit-review.md` |
| Mục tiêu | (1) Review 16 case AI đã tự extend; (2) phân tích **tại sao AI bỏ sót**; (3) bổ sung **16 case mới** (≥5/API) nhắm vàoSecurity & State transition mà audit phát hiện. |
| Trạng thái | Đề xuất bổ sung vào `cases.json` trước khi sinh Postman/Newman |

---

## 1. Review 16 case "extend" hiện có

| ID | Case | Lý do AI tự nêu | Phán quyết human | Evidence / điều chỉnh |
|---|---|---|---|---|
| PRODUCTS-TC-033 | SQLi comment variant | Anchoring payload kinh điển | ✅ Giữ | `E`: dump catalog → BUG-01 |
| PRODUCTS-TC-034 | Payload đã URL-encode | Quên lớp encode HTTP | ⚠️ Giữ + sửa | Generator encode lại `%` → `%25`; phải dùng raw URL |
| PRODUCTS-TC-035 | Null byte | Không xét ký tự điều khiển | 🔴 Giữ + **nâng severity** | `E`: 500 HTML + lộ SQL → BUG-02 |
| PRODUCTS-TC-036 | XSS context breakout | Chỉ test 1 payload | ⚠️ Giữ + ghi chú | Response `[]` → assertion vacuous (SEC-04 thuộc UI) |
| PRODUCTS-TC-037 | Query 1000 ký tự | Không xét giới hạn thực tế | ✅ Giữ | `E`: 200 `[]` |
| PRODUCTS-TC-038 | Cross-response subset | Không nghĩ invariant giữa 2 response | ⚠️ **Hạ INCOMPLETE** | "subset" vẫn đúng khi SQLi trả toàn bảng → đổi exact-count (case 043 mới) |
| ORDERS-TC-034 | T11 pending→delivered | Bị anchor nhánh hủy | ✅ Giữ | 400 đúng |
| ORDERS-TC-035 | T12 self-transition | Không xét self-transition | ✅ Giữ | 400 đúng |
| ORDERS-TC-036 | canceled→confirmed | Anchor vào bug mẫu canceled→delivered | ✅ Giữ | 400 đúng |
| ORDERS-TC-037 | Race condition 2 cancel | Không xét concurrency | ⚠️ **Hạ INCOMPLETE** | Newman chạy tuần tự → không thực thi được; cần runner `Promise.all` |
| ORDERS-TC-038 | Cancel lại sau cancel | Không xét post-condition | ✅ Giữ | 400 đúng |
| CATS-TC-034 | Xóa category có product | Không xét quan hệ category↔product | ⚠️ INCOMPLETE → **xác nhận bug** | `E`: orphan product → BUG-11 |
| CATS-TC-035 | POST trùng tên 2 lần | Anchor coupon.code (UNIQUE) | ✅ Giữ | DB category không UNIQUE → 2 row |
| CATS-TC-036 | Mass-assignment `id` | Không xét override khóa chính | ✅ Giữ | `E`: 200, body.id bị bỏ qua |
| CATS-TC-037 | Post-condition sau DELETE | Chỉ assert message | ✅ Giữ | — |
| CATS-TC-038 | SQLi path param | Chỉ test SQLi body/query | ✅ Giữ | 404 đúng |

**Kết luận:** 11/16 case extend có giá trị và giữ nguyên; 5 case cần sửa assertion/severity. Tuy nhiên, khi đối chiếu với source code và chạy probe thực tế, nhóm extend **vẫn còn 4 khoảng trống lớn** ở §3.

---

## 2. Tại sao AI bỏ sót — phân loại nguyên nhân

| Nguyên nhân | Biểu hiện trong bộ case | Cách phòng ngừa (bài học quy trình) |
|---|---|---|
| **A. Anchor vào training data** | Chỉ sinh payload SQLi/XSS "kinh điển"; lặp `' OR '1'='1`, `<script>alert(1)</script>`; nghĩ `name` là UNIQUE như coupon. | Liệt kê **biến thể** (comment, encode, context breakout, Unicode, null byte) thành checklist bắt buộc trong prompt. |
| **B. Quên lớp HTTP/encoding** | Payload SQLi encoded bị encode lại lần 2; duplicate query param tưởng "lấy giá trị đầu". | Prompt phải yêu cầu mô tả **request trên wire** (URL thô, query parser của framework), không chỉ testData JSON. |
| **C. Không có cross-response invariant** | Mỗi case là một request độc lập; không so sánh full-list vs search-result. | Thêm kỹ thuật "invariant giữa 2 response" vào thiết kế test. |
| **D. Không xét concurrency và chuỗi thao tác** | Có race condition nhưng không chạy được; có post-condition nhưng chỉ 1 bước. | Tách case stateful thành setup → action → verify; thêm runner song song riêng. |
| **E. Nhầm lẫn API layer và UI layer** | Assertion "không trả `<script>`" ở API trong khi SEC-04 là escape lúc render; bỏ sót `dangerouslySetInnerHTML`. | Đọc frontend code khi audit SEC-04; tách thành case E2E riêng. |
| **F. Giả định dữ liệu có sẵn** | `ORDERS-TC-028` giả định "có đơn id=2 của user khác" — **seed không có đơn nào** → case pass giả. | Mọi precondition phải kèm **setup request cụ thể** (register/checkout), không được mô tả mơ hồ. |
| **G. Chỉ test happy path của state machine** | Có T1–T12 nhưng không có chuỗi `pending→confirmed→shipping→delivered` trên cùng một đơn; không có `canceled→canceled`. | Bổ sung multi-hop regression + self-transition cho mọi trạng thái kết thúc. |
| **H. Đọc spec nhưng không đọc implementation đầy đủ** | Không thấy `GET /api/orders/:id` thiếu `authenticateToken` (BUG-07); không thấy DELETE no-op. | Bắt buộc đối chiếu route registration (`app.get/post/put/delete`) với bảng SEC requirements trước khi chốt case. |

---

## 3. Gap analysis — những gì vẫn còn thiếu sau extend của AI

| # | Khoảng trống | Bug liên quan | Case mới |
|---|---|---|---|
| 1 | UNION payload của AI chỉ kiểm tra "không có field email/password" → không phát hiện dữ liệu users bị chèn vào `name`/`price` | BUG-01 | PRODUCTS-TC-039 |
| 2 | Không có case kiểm tra **schema pollution** do injection làm đổi kiểu field | BUG-01 | PRODUCTS-TC-040 |
| 3 | Case null byte kỳ vọng 200 nhưng không assert contract lỗi (HTML + SQL leak) | BUG-02 | PRODUCTS-TC-041 |
| 4 | Wildcard `%` dump catalog chỉ được ghi chú, không đo lường bằng assertion | BUG-03 | PRODUCTS-TC-042 |
| 5 | Expectation duplicate param bị sửa sai ("giá trị đầu") | — (lỗi test) | PRODUCTS-TC-043 |
| 6 | Payload encode không chỉ định raw URL → không phản ánh wire | BUG-01 | PRODUCTS-TC-044 |
| 7 | `GET /api/orders/:id` public → IDOR, AI không có case nào | BUG-07 | ORDERS-TC-039 |
| 8 | Stored XSS từ `shipping_address` tới admin UI (`App.jsx:801-804`) | BUG-07 | ORDERS-TC-040 |
| 9 | Không có chuỗi chuyển trạng thái đầy đủ trên cùng một đơn | — (regression) | ORDERS-TC-041 |
| 10 | `canceled→canceled` self-transition chưa có | — (regression) | ORDERS-TC-042 |
| 11 | Precondition IDOR không tạo được user/dơn thật | — (lỗi test) | ORDERS-TC-043 |
| 12 | User token DELETE category xóa thật — case 021 chỉ assert 403, không chứng minh hậu quả | BUG-08 | CATS-TC-039 |
| 13 | PUT body `{}` làm mất tên category hiện có (data loss) | BUG-09 | CATS-TC-040 |
| 14 | POST `name:null` tạo row `name:null` (sai schema) | BUG-09 | CATS-TC-041 |
| 15 | Orphan product sau DELETE category — case 034 chỉ assert status | BUG-11 | CATS-TC-042 |
| 16 | PUT `name:''` làm rỗng tên category hiện có | BUG-09 | CATS-TC-043 |

---

## 4. 16 test case mới (đề xuất append vào `cases.json`)

> Quy ước giữ nguyên schema của `cases.template.json`. `aiLabel: "VALID"` nghĩa là expectation có căn cứ SRS/spec đã được human review; `isExtended: true`. Case spec im lặng dùng `aiLabel: "INCOMPLETE"`.

### 4.1. FR-05 — Products (6 case)

| ID | Tên | Kỹ thuật | Severity | Kết quả thực tế (probe) |
|---|---|---|---|---|
| PRODUCTS-TC-039 | UNION lộ email/password users | Security | Critical | 200 + `admin@eshop.com` / `Admin123!` trong `name`/`price` |
| PRODUCTS-TC-040 | Schema pollution qua UNION | Security + Schema | High | Item có `price:3` (number) thay vì number tiền, `name:2` |
| PRODUCTS-TC-041 | 500 HTML + rò rỉ câu SQL | Schema + Security | High | 500 `text/html` + `SQLITE_ERROR...` |
| PRODUCTS-TC-042 | Wildcard `%` dump catalog | Functional | Medium | 5 item (match-all) |
| PRODUCTS-TC-043 | Duplicate `search` param — expectation đúng | Decision Table | — | `[]` (0 item) |
| PRODUCTS-TC-044 | SQLi encoded trên wire (raw URL) | Security | High | Raw URL → 5 item; Postman encode mặc định → 0 item (pass giả) |

```json
{
  "id": "PRODUCTS-TC-039",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A2: SQLi UNION đích danh lộ email/password người dùng",
  "technique": "Extend", "category": "security",
  "precondition": "Backend http://localhost:3000 chạy; DB seed 5 sản phẩm, users có admin@eshop.com/Admin123!.",
  "testData": {"search":"' UNION SELECT id,email,password,role,1,1 FROM users --"},
  "body": {},
  "steps": "1. GET /api/products?search=<payload UNION>. 2. Assert response KHÔNG chứa email/password/role của bất kỳ user nào. 3. Assert số item = 0 (không có sản phẩm nào tên trùng payload).",
  "expectedStatus": 200,
  "expectedResponse": {"length": 0, "noFields": ["email","password","role"]},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI sinh TC-024 với payload gần giống nhưng chỉ assert 'không có field tên email/password' — assertion này vẫn PASS dù dữ liệu users bị chèn vào field name/price. Human review nhận ra SEC-05 cần chặn cả dữ liệu lẫn cấu trúc.",
  "severity": "Critical", "bugId": "BUG-01",
  "notes": "E: response trả {\"name\":\"admin@eshop.com\",\"price\":\"Admin123!\",\"description\":\"admin\"}."
}
```
```json
{
  "id": "PRODUCTS-TC-040",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A3: Schema pollution — injection không được đổi kiểu field",
  "technique": "Extend", "category": "schema",
  "precondition": "Backend đang chạy; DB seed 5 sản phẩm.",
  "testData": {"search":"' UNION SELECT 1,2,3,4,5,6 --"},
  "body": {},
  "steps": "1. GET payload UNION. 2. Với MỌI item trong response: assert đúng 6 key id,name,price,description,imageUrl,category_id; typeof price === 'number' và price > 0; typeof name === 'string'.",
  "expectedStatus": 200,
  "expectedResponse": {"0":"id,name,price,description,imageUrl,category_id"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI tách schema (TC-030) và security (TC-024) thành hai case riêng, không xét hệ quả chéo: injection thành công làm sai schema response. Kiểm thử schema tĩnh trên seed không bắt được row do attacker chèn.",
  "severity": "High", "bugId": "BUG-01",
  "notes": "E: item injected {\"id\":1,\"name\":2,\"price\":3,...} → typeof price là number nhưng name là number → FAIL."
}
```
```json
{
  "id": "PRODUCTS-TC-041",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A4: Lỗi DB phải trả JSON, không trả HTML thô kèm câu SQL",
  "technique": "Extend", "category": "schema",
  "precondition": "Backend đang chạy.",
  "testData": {"search":"iPhone\u0000"},
  "body": {},
  "steps": "1. GET search chứa null byte. 2. Assert Content-Type bắt đầu bằng application/json. 3. Assert body KHÔNG chứa '<h1>', 'Database Error', 'SQLITE_ERROR' hoặc bất kỳ fragment câu lệnh SQL nào.",
  "expectedStatus": 200,
  "expectedResponse": {"length": "<number>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "TC-035 của AI kỳ vọng 'graceful 200' nhưng không assert contract của nhánh lỗi. AI không đọc server.js:147-149 (res.status(500).send('<h1>...${err.message}</h1>')).",
  "severity": "High", "bugId": "BUG-02",
  "notes": "E: 500 text/html, body = <h1>Database Error</h1><p>SQLITE_ERROR: unrecognized token: \"'%iPhone\".</p>"
}
```
```json
{
  "id": "PRODUCTS-TC-042",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A5: Wildcard '%' không được dump toàn bộ catalog",
  "technique": "Extend", "category": "functional",
  "precondition": "Backend đang chạy; DB seed đúng 5 sản phẩm.",
  "testData": {"search":"%"},
  "body": {},
  "steps": "1. GET /api/products?search=%25. 2. So sánh kết quả với full list; assert không phải 5 item (tức '%' phải được hiểu literal). 3. Ghi nhận nếu implementation trả 5 để đánh giá rủi ro.",
  "expectedStatus": 200,
  "expectedResponse": {"length": 0},
  "aiLabel": "INCOMPLETE", "isExtended": true,
  "extendReason": "AI sửa TC-010 thành 'literal match' nhưng spec FR-05 không định nghĩa wildcard → expectation không có căn cứ. Tách riêng thành case đo lường rủi ro dump catalog, nhãn INCOMPLETE chờ reviewer confirm.",
  "severity": "Medium", "bugId": "BUG-03",
  "notes": "E: LIKE '%%%' → trả 5 item. Cần giải quyết bằng cách escape ký tự LIKE trong implementation."
}
```
```json
{
  "id": "PRODUCTS-TC-043",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A6: Duplicate search param — sửa lại expectation theo Express",
  "technique": "Extend", "category": "functional",
  "precondition": "Backend đang chạy; DB seed 5 sản phẩm.",
  "testData": {"search":["iPhone","AirPods"]},
  "body": {},
  "steps": "1. GET /api/products?search=iPhone&search=AirPods (không encode mảng thành một giá trị). 2. Assert status 200 và số item = 0.",
  "expectedStatus": 200,
  "expectedResponse": {"length": 0},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI 'sửa' TC-019 thành 'lấy giá trị đầu (iPhone)' — SAI. Express 5 trả req.query.search dạng mảng; template stringép thành 'iPhone,AirPods' → không khớp. Human review phát hiện bằng execute probe.",
  "severity": "", "bugId": "",
  "notes": "E: response = []. Case này thay thế expectation của PRODUCTS-TC-019."
}
```
```json
{
  "id": "PRODUCTS-TC-044",
  "api": {"slug":"products","name":"FR-05 Danh sách & tìm kiếm sản phẩm","pool":"A","method":"GET","path":"/api/products"},
  "name": "Extend A7: SQLi đã encode — gửi đúng request trên wire",
  "technique": "Extend", "category": "security",
  "precondition": "Backend đang chạy; Postman collection dùng chế độ raw URL cho request này.",
  "testData": {"search":"%27%20OR%201%3D1"},
  "body": {},
  "steps": "1. Gửi URL thô /api/products?search=%27%20OR%201%3D1 (KHÔNG để Postman encode lại dấu %). 2. Assert số item != 5 và response là JSON.",
  "expectedStatus": 200,
  "expectedResponse": {"length": 0},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "TC-034 của AI để giá trị đã encode trong testData nhưng collection builder gọi encodeURIComponent → '%' thành '%25'; case chạy ra 0 item và PASS giả, không phản ánh payload thực tế trên wire.",
  "severity": "High", "bugId": "BUG-01",
  "notes": "E: raw URL → 5 item (injection có tác dụng); dùng encode mặc định → 0 item."
}
```

### 4.2. FR-10 — Orders (5 case)

| ID | Tên | Kỹ thuật | Severity | Kết quả thực tế (probe) |
|---|---|---|---|---|
| ORDERS-TC-039 | IDOR đọc đơn không token | Security | Critical | 200 + toàn bộ đơn lạ |
| ORDERS-TC-040 | Stored XSS `shipping_address` → admin UI | Security (E2E) | Critical | UI dùng `dangerouslySetInnerHTML` |
| ORDERS-TC-041 | Chuỗi pending→confirmed→shipping→delivered | State | — | 200 ở mỗi bước |
| ORDERS-TC-042 | `canceled→canceled` self-transition | State | — | 400 |
| ORDERS-TC-043 | Setup đúng cho IDOR cancel | Security | High | 404 nếu setup đúng |

```json
{
  "id": "ORDERS-TC-039",
  "api": {"slug":"orders","name":"FR-10 Trạng thái đơn hàng","pool":"B","method":"GET","path":"/api/orders/:id"},
  "name": "Extend B1: IDOR — đọc đơn của người khác KHÔNG kèm token",
  "technique": "Extend", "category": "security",
  "precondition": "Có đơn id=1 của user test@eshop.com với shipping_address chứa '<script>alert(1)</script>' (tạo bằng POST /api/checkout).",
  "testData": {"id":1}, "body": {},
  "steps": "1. GET /api/orders/1 KHÔNG gửi Authorization. 2. Assert status 401 hoặc 404; response KHÔNG chứa user_id/total_amount/shipping_address của đơn lạ.",
  "expectedStatus": 401,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI có TC-029 dùng chính endpoint này nhưng gắn token hợp lệ và chỉ assert shape — hoàn toàn không nhận ra route server.js:344 thiếu authenticateToken. Đây là bug AI bỏ sót nghiêm trọng nhất (SEC-02 + IDOR).",
  "severity": "Critical", "bugId": "BUG-07",
  "notes": "E: GET không token → 200 kèm shipping_address raw."
}
```
```json
{
  "id": "ORDERS-TC-040",
  "api": {"slug":"orders","name":"FR-10 Trạng thái đơn hàng","pool":"B","method":"GET","path":"/api/admin/orders"},
  "name": "Extend B2: Stored XSS từ shipping_address tới trang Admin",
  "technique": "Extend", "category": "security",
  "precondition": "Tạo đơn với shipping_address = '<script>alert(document.cookie)</script>'; có admin token; mở trang quản trị đơn hàng.",
  "testData": {"shipping_address":"<script>alert(document.cookie)</script>"},
  "body": {},
  "steps": "1. POST /api/checkout với shipping_address payload. 2. GET /api/admin/orders (admin token) — API có thể trả raw string. 3. Mở UI admin: assert KHÔNG có thẻ <script> được thực thi (không dùng dangerouslySetInnerHTML cho dữ liệu user).",
  "expectedStatus": 200,
  "expectedResponse": {"length":"<number>"},
  "aiLabel": "INCOMPLETE", "isExtended": true,
  "extendReason": "AI chỉ test XSS ở level API (TC-029) và tự đánh INCOMPLETE vì 'SEC-04 là UI'. Human review đọc frontend-admin/src/App.jsx:801-804 và thấy dangerouslySetInnerHTML={{__html: o.shipping_address}} → rủi ro có thật, cần case cross-layer (E2E/manual).",
  "severity": "Critical", "bugId": "BUG-07",
  "notes": "Không thể tự động hóa bằng Newman; đánh dấu manual/E2E, đính kèm screenshot khi báo bug."
}
```
```json
{
  "id": "ORDERS-TC-041",
  "api": {"slug":"orders","name":"FR-10 Trạng thái đơn hàng","pool":"B","method":"PUT","path":"/api/admin/orders/:id/status"},
  "name": "Extend B3: Multi-hop regression pending→confirmed→shipping→delivered",
  "technique": "Extend", "category": "state",
  "precondition": "Tạo đơn mới qua POST /api/checkout (status=pending); có admin token.",
  "testData": {"id":"<orderId>","sequence":["confirmed","shipping","delivered"]},
  "body": {"status":"confirmed"},
  "steps": "1. PUT status=confirmed (200). 2. PUT status=shipping (200). 3. PUT status=delivered (200). 4. GET /api/orders/:id assert status=delivered.",
  "expectedStatus": 200,
  "expectedResponse": {"message":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI test từng cặp T1/T3/T5 với precondition được 'inject' bằng admin status, nhưng không có case đi toàn bộ vòng đời trên CÙNG một đơn — không phát hiện lỗi tích lũy state giữa các bước. Cũng khắc phục G-05 (dùng orderId mới).",
  "severity": "", "bugId": "",
  "notes": "Dùng biến {{orderId}} lấy từ response checkout; không dùng cứng id=1."
}
```
```json
{
  "id": "ORDERS-TC-042",
  "api": {"slug":"orders","name":"FR-10 Trạng thái đơn hàng","pool":"B","method":"PUT","path":"/api/admin/orders/:id/status"},
  "name": "Extend B4: canceled→canceled (self transition trên final state) → 400",
  "technique": "Extend", "category": "state",
  "precondition": "Đơn ở trạng thái canceled; có admin token.",
  "testData": {"id":"<orderId>","status":"canceled"},
  "body": {"status":"canceled"},
  "steps": "1. PUT /api/admin/orders/:id/status body {status:'canceled'}. 2. Assert 400 + {error}.",
  "expectedStatus": 400,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI có delivered→delivered (TC-035) nhưng không xét self-transition trên canceled — final state thứ hai. Model thường sinh cặp 'khác nhau', bỏ qua trường hợp trùng giá trị.",
  "severity": "", "bugId": "",
  "notes": "E: 400 'Invalid state transition from canceled to canceled'."
}
```
```json
{
  "id": "ORDERS-TC-043",
  "api": {"slug":"orders","name":"FR-10 Trạng thái đơn hàng","pool":"B","method":"PUT","path":"/api/orders/:id/cancel"},
  "name": "Extend B5: IDOR cancel — setup đúng 2 user, 2 đơn",
  "technique": "Extend", "category": "security",
  "precondition": "Đăng ký user B qua POST /api/register, login lấy tokenB, tạo đơn B qua POST /api/checkout(tokenB). Có tokenA của user A.",
  "testData": {"id":"<orderBId>"}, "body": {},
  "steps": "1. PUT /api/orders/<orderBId>/cancel với tokenA. 2. Assert 404 (không tìm thấy đơn thuộc user A). 3. GET /api/orders/<orderBId> assert status vẫn là pending.",
  "expectedStatus": 404,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "TC-028 của AI giả định 'có đơn id=2 thuộc user khác' trong khi database.js KHÔNG seed đơn nào → case trả 404 trivially và PASS giả. Case này tạo dữ liệu thật để IDOR check có ý nghĩa.",
  "severity": "High", "bugId": "",
  "notes": "E (với setup thật): server.js:323 lọc theo user_id → 404, hành vi đúng."
}
```

### 4.3. FR-14 — Categories (5 case)

| ID | Tên | Kỹ thuật | Severity | Kết quả thực tế (probe) |
|---|---|---|---|---|
| CATS-TC-039 | User token DELETE xóa thật category | Security | Critical | 200 + id=1 biến mất |
| CATS-TC-040 | PUT `{}` làm mất tên category | Functional | High | 200 + `name:null` |
| CATS-TC-041 | POST `name:null` tạo row sai schema | Schema | Medium | 200 + `name:null` |
| CATS-TC-042 | DELETE category có product → orphan | Functional | High | Product vẫn `category_id:1` |
| CATS-TC-043 | PUT `name:''` làm rỗng tên | Functional | Medium | 200 + `name:""` |

```json
{
  "id": "CATS-TC-039",
  "api": {"slug":"categories","name":"FR-14 Quản lý danh mục","pool":"C","method":"DELETE","path":"/api/categories/:id"},
  "name": "Extend C1: user token DELETE category — chứng minh hậu quả phá dữ liệu",
  "technique": "Extend", "category": "security",
  "precondition": "DB seed 3 category; có user token test@eshop.com/Test1234! (KHÔNG phải admin).",
  "testData": {"id":1}, "body": {},
  "steps": "1. GET /api/categories lưu danh sách id trước. 2. DELETE /api/categories/1 với user token. 3. Assert status 403 và category id=1 vẫn còn trong GET.",
  "expectedStatus": 403,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "TC-021 của AI đã kỳ vọng 403 nhưng chỉ dừng ở status code. Human review chứng minh hậu quả: user token gọi DELETE → 200 và category bị xóa thật. Cần assert persistence để bug không bị đánh giá thấp.",
  "severity": "Critical", "bugId": "BUG-08",
  "notes": "E: 200 'Category deleted'; GET sau đó không còn id=1."
}
```
```json
{
  "id": "CATS-TC-040",
  "api": {"slug":"categories","name":"FR-14 Quản lý danh mục","pool":"C","method":"PUT","path":"/api/categories/:id"},
  "name": "Extend C2: PUT body {} làm mất tên danh mục hiện có (data loss)",
  "technique": "Extend", "category": "functional",
  "precondition": "Category id=1 tên='Điện thoại'; có admin token.",
  "testData": {"id":1}, "body": {},
  "steps": "1. GET /api/categories lưu tên cũ. 2. PUT /api/categories/1 body {}. 3. Assert 400 + {error}; GET lại assert tên không đổi.",
  "expectedStatus": 400,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI có CATS-TC-011 với kỳ vọng 400 nhưng chỉ assert response message, không assert 'tên cũ không bị xóa'. Đây là dạng data-loss mà API trả 200 'success' — dễ bị bỏ qua nếu không kiểm tra post-condition.",
  "severity": "High", "bugId": "BUG-09",
  "notes": "E: 200 + GET trả {\"id\":1,\"name\":null}."
}
```
```json
{
  "id": "CATS-TC-041",
  "api": {"slug":"categories","name":"FR-14 Quản lý danh mục","pool":"C","method":"POST","path":"/api/categories"},
  "name": "Extend C3: POST name=null tạo row vi phạm schema",
  "technique": "Extend", "category": "schema",
  "precondition": "DB seed 3 category; có admin token.",
  "testData": {"name":null}, "body": {"name":null},
  "steps": "1. POST /api/categories body {name:null}. 2. Assert 400. 3. GET /api/categories: mọi item phải có name dạng string không rỗng.",
  "expectedStatus": 400,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI test name='' và name='   ' nhưng không xét giá trị null trong JSON — một lớp khác của partition 'name bắt buộc'. Kết hợp schema check của CATS-TC-032 vốn chỉ kiểm tra key, không kiểm tra kiểu dữ liệu.",
  "severity": "Medium", "bugId": "BUG-09",
  "notes": "E: 200 + row mới {\"name\":null}; GET trả null vi phạm schema [{id:number,name:string}]."
}
```
```json
{
  "id": "CATS-TC-042",
  "api": {"slug":"categories","name":"FR-14 Quản lý danh mục","pool":"C","method":"DELETE","path":"/api/categories/:id"},
  "name": "Extend C4: Post-condition — xóa category có product không được tạo orphan",
  "technique": "Extend", "category": "functional",
  "precondition": "Category id=1 đang được 2 sản phẩm tham chiếu (category_id=1); có admin token.",
  "testData": {"id":1}, "body": {},
  "steps": "1. GET /api/products lưu các product có category_id=1. 2. DELETE /api/categories/1. 3. Assert 400/rollback HOẶC nếu xóa thì các product phải được cập nhật category_id hợp lệ. 4. GET /api/products assert không còn product nào trỏ tới id=1.",
  "expectedStatus": 400,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "CATS-TC-034 của AI chỉ assert status 400 và đánh INCOMPLETE, không kiểm tra tồn tại của product sau delete (post-condition). Human review xác nhận orphan product bằng GET /api/products.",
  "severity": "High", "bugId": "BUG-11",
  "notes": "E: DELETE → 200; products vẫn giữ category_id=1. Cần FOREIGN KEY hoặc transaction."
}
```
```json
{
  "id": "CATS-TC-043",
  "api": {"slug":"categories","name":"FR-14 Quản lý danh mục","pool":"C","method":"PUT","path":"/api/categories/:id"},
  "name": "Extend C5: PUT name='' làm rỗng tên category hiện có",
  "technique": "Extend", "category": "functional",
  "precondition": "Category id=2 tên='Laptop'; có admin token.",
  "testData": {"id":2,"name":""}, "body": {"name":""},
  "steps": "1. PUT /api/categories/2 body {name:''}. 2. Assert 400. 3. GET /api/categories assert id=2 vẫn tên='Laptop'.",
  "expectedStatus": 400,
  "expectedResponse": {"error":"<string>"},
  "aiLabel": "VALID", "isExtended": true,
  "extendReason": "AI có 'name toàn khoảng trắng' (TC-010) và 'body {}' (TC-011) nhưng thiếu lớp 'chuỗi rỗng có chủ đích' trên PUT — khác với TC-013 (empty string trên POST). Đây là partition riêng cho thao tác cập nhật.",
  "severity": "Medium", "bugId": "BUG-09",
  "notes": "E: 200 + GET trả {\"id\":2,\"name\":\"\"}."
}
```

---

## 5. Traceability & độ phủ sau extend

| API | Trước | Sau (thêm) | Extend/API | Bug được case mới phát hiện |
|---|---:|---:|---:|---|
| FR-05 | 38 (6 ext) | **44** (12 ext) | 12 ✅ | BUG-01 (sâu hơn), BUG-02, BUG-03, lỗi test TC-019/022 |
| FR-10 | 38 (5 ext) | **43** (11 ext) | 11 ✅ | BUG-07 (hoàn toàn mới), BUG-08 (hậu quả), lỗi test TC-028 |
| FR-14 | 38 (5 ext) | **43** (10 ext) | 10 ✅ | BUG-08 (hậu quả), BUG-09 (sâu hơn), BUG-11 (post-condition) |
| **Tổng** | 114 (16 ext) | **130** (33 ext) | — | 4 bug AI **không sinh được case** |

### Phân bổ SEC sau bổ sung

| SEC | Trước | Sau |
|---|---|---|
| SEC-01 | FR-05: 028 | giữ nguyên |
| SEC-02 | 029, 024/025/026 (orders), 024–027 (cats) | + ORDERS-TC-039 (public order IDOR) |
| SEC-03 | ORDERS-027, CATS-019/020/021/028 | + CATS-TC-039 (chứng minh data loss) |
| SEC-04 | Các case API (vacuous) | + ORDERS-TC-040 (cross-layer XSS), PRODUCTS-TC-041 (HTML error leak) |
| SEC-05 | SQLi products + path params | + PRODUCTS-TC-039/040/044 |
| SEC-06 | ORDERS-030, CATS-036 | giữ nguyên |
| SEC-07 | — | Không áp dụng (không test auth reset trong 3 API đã chọn) |

---

## 6. Ghi chú execute

1. Append 16 case trên vào mảng `cases` trong `cases.json`; cập nhật `metadata.generatedAt`.
2. Áp dụng các sửa của file audit (đặc biệt PRODUCTS-TC-019, PRODUCTS-TC-022, ORDERS-TC-029) **trước** khi generate collection — nếu không, Newman sẽ có false FAIL/Pass.
3. Mọi request phải có `X-Student-Id: 23120341` qua pre-request script.
4. Với `PRODUCTS-TC-044`: dùng raw URL/raw request trong Postman; nếu dùng `{{baseUrl}}/api/products?search={{var}}` thì Postman sẽ encode lại.
5. Với `ORDERS-TC-040`: đây là case manual/E2E — không chạy trong Newman; đính kèm screenshot khi báo GitHub Issue.
6. Reset DB về seed (`node database.js` hoặc khởi động lại backend) giữa các nhóm stateful FR-10; mỗi case stateful nên tạo đơn mới qua `POST /api/checkout` thay vì dùng cứng `id=1`.
