# Kỹ thuật Test Design — API Testing

Tài liệu này hướng dẫn cách phân tích và sinh test case ở bước B3. Áp dụng **đầy đủ** các kỹ thuật dưới đây; không được chỉ dùngEP rồi bỏ qua phần còn lại (HW yêu cầu domain partition + state transition + security + schema).

---

## 1. Phân vùng tương đương (Equivalence Partitioning — EP)

Chia miền giá trị của từng tham số thành các lớp mà các giá trị trong cùng lớp được xử lý như nhau. Mỗi lớp ít nhất 1 case.

### Ví dụ EShop

| Tham số | Lớp hợp lệ | Lớp không hợp lệ |
|---|---|---|
| `email` (FR-01/02) | `user@domain.com`, `a.b+tag@sub.domain.vn` | thiếu `@`, thiếu domain, `@domain`, khoảng trắng, chuỗi rỗng, SQLi `' OR '1'='1` |
| `password` (FR-01) | `Passw0rd!` (8+, hoa/thường/số/đặc biệt) | `password` (thiếu hoa/số/đặc biệt), `PASS123!` (thiếu thường), `Ab1!` (<8), rỗng |
| `price` (FR-15) | `100000`, `1` | `0`, `-1`, `"abc"`, `null`, `NaN`, số âm dạng chuỗi |
| `quantity` (FR-06/07) | `1`, `2`, `99` | `0`, `-1`, `1.5`, `"abc"`, rỗng |
| `status` (FR-10) | `pending`, `confirmed`, `shipping`, `delivered`, `canceled` | `shipped`, `PENDING`, `null`, rỗng, giá trị tùy ý |

> **Lưu ý EShop:** implementation `POST /api/register` KHÔNG validate format email/password/strength (xem server.js). Đây là bug tiềm ẩn — design case kỳ vọng **theo SRS (FR-01)**, không theo implementation, rồi ghi bug khi execute.

---

## 2. Phân tích giá trị biên (Boundary Value Analysis — BVA)

Test ngay tại vàAround ngưỡng: `min-1`, `min`, `min+1`, `max-1`, `max`, `max+1`.

| Ngưỡng | Giá trị test |
|---|---|
| Password ≥ 8 ký tự | 7, 8, 9 ký tự |
| Phone 10–11 số, bắt đầu `0` (FR-04) | 9 số, 10 số, 11 số, 12 số, bắt đầu `1` |
| Tên sản phẩm ≤ 255 (FR-15) | 254, 255, 256 ký tự, rỗng |
| `min_order_amount` (FR-09 C3) | `amount-1`, `amount`, `amount+1` — **chú ý `>=` trong SRS nhưng implementation dùng `>`** → case tại đúng ngưỡng là bug tiềm ẩn |
| `max_uses_per_user` (C5) | dùng `limit-1`, `limit`, `limit+1` lần |
| Login sai ≥ 3 lần (FR-02) | 2 lần, 3 lần, 4 lần; kiểm tra counter **tăng đúng 1** (implementation tăng 2 → bug) |
| OTP 6 chữ số (FR-03, SEC-07) | implementation sinh 4 chữ số (`Math.floor(1000+Math.random()*9000)`) → case kỳ vọng 6 số → bug |

---

## 3. Bảng quyết định (Decision Table) — FR-09 Coupon

Có **5 điều kiện**, tất cả phải true để áp dụng mã:

| Điều kiện | Ý nghĩa |
|---|---|
| C1 | Mã tồn tại & `is_active = 1` |
| C2 | Chưa quá `expired_at` |
| C3 | `total_amount >= min_order_amount` |
| C4 | Có JWT hợp lệ |
| C5 | Số lần dùng của user `< max_uses_per_user` |

**Công thức:** `percent: discount = total × discount_value / 100`; `fixed: discount = discount_value`; `final = total - discount`.

### Bảng rule tối thiểu (mỗi rule → 1 case)

| Rule | C1 | C2 | C3 | C4 | C5 | Kết quả kỳ vọng |
|---|---|---|---|---|---|---|
| R1 | T | T | T | T | T | Success, discount/final đúng |
| R2 | F | – | – | – | – | 404 "mã không tồn tại" |
| R3 | T | F | – | – | – | 400 "hết hạn" |
| R4 | T | T | F | – | – | 400 "chưa đủ ngưỡng" |
| R5 | T | T | T | F | – | 401 Unauthorized |
| R6 | T | T | T | T | F | 400 "đạt giới hạn" |
| R7 | T | T | T(at boundary) | T | T | Success — kỳ vọng `>=` (implementation `>` → bug) |
| R8 | T | T | T | T | T | `fixed` type → discount đúng giá trị |
| R9 | T | T | T | T | T | `percent` type → discount đúng phần trăm |

> Case tại R7 và R8/R9 là nơi AI hay bỏ sót: boundary `>=` và 2 loại coupon khác nhau.

---

## 4. Chuyển trạng thái (State Transition) — FR-10 Order

```
pending ──[admin confirm]──► confirmed ──[admin ship]──► shipping ──[admin complete]──► delivered
   │                             │
   └──[user/admin cancel]──► canceled ◄──[user/admin cancel]──┘
```

**Chuyển hợp lệ:**
- `pending → confirmed | canceled`
- `confirmed → shipping | canceled`
- `shipping → delivered` (user KHÔNG được tự hủy khi shipping)
- `delivered`, `canceled` = final state, không chuyển đi đâu.

**Bảng test chuyển đổi (mỗi dòng = 1 case):**

| # | Từ | Sang | Ai | Kỳ vọng |
|---|---|---|---|---|
| T1 | pending | confirmed | admin | 200 |
| T2 | pending | canceled | user | 200 |
| T3 | confirmed | shipping | admin | 200 |
| T4 | confirmed | canceled | user/admin | 200 |
| T5 | shipping | delivered | admin | 200 |
| T6 | shipping | canceled | user | **400** (không được tự hủy) |
| T7 | shipping | canceled | admin | 200 |
| T8 | delivered | canceled | anyone | **400** (final state) |
| T9 | canceled | pending | admin | **400** (final state) |
| T10 | pending | shipping | admin | **400** (nhảy level) |
| T11 | pending | delivered | admin | **400** (nhảy level) |
| T12 | delivered | delivered | admin | **400** |

> **Bug tiềm ẩn đã biết trong server.js:** `PUT /api/orders/:id/cancel` cho phép hủy ở `shipping` (chỉ chặn `delivered`/`canceled`), và `PUT /api/admin/orders/:id/status` cho phép `canceled → delivered`. Đây là 2 case **extend** bắt buộc phải có.

---

## 5. Pairwise / Combination

Khi có ≥2 param độc lập, dùng pairwise để giảm số case mà vẫn phủ tương tác. Ví dụ `POST /api/products` có `name`, `price`, `category_id`:

| Case | name | price | category_id |
|---|---|---|---|
| 1 | hợp lệ | hợp lệ | hợp lệ |
| 2 | rỗng | 0 | không tồn tại |
| 3 | 256 ký tự | hợp lệ | hợp lệ |
| 4 | hợp lệ | -1 | không tồn tại |

---

## 6. Security Testing (SEC-01…SEC-07)

Mọi API phải có ít nhất 1 case cho mỗi SEC liên quan:

| SEC | Kiểm tra | Case mẫu |
|---|---|---|
| SEC-01 | Password không plaintext | Đăng ký rồi query DB / response — không trả password dạng rõ |
| SEC-02 | JWT required | Gọi API có auth 없이 token → 401 |
| SEC-03 | Admin role check | Dùng token user thường gọi `/api/admin/*` → 403 (không chỉ check token tồn tại) |
| SEC-04 | Escape output | `search=<script>alert(1)</script>` → response không chứa script raw / không render HTML |
| SEC-05 | Parameterized query | `search=' OR '1'='1` → không trả toàn bộ products, không 500 |
| SEC-06 | Không đổi `role` qua profile | `PUT /api/users/me {role:"admin"}` → role không đổi |
| SEC-07 | OTP entropy | OTP phải 6 số, hết hạn, vô hiệu sau dùng |

**Thêm:** IDOR — user A gọi `GET /api/orders/:id` của user B → phải 404/403; role escalation — self-register với `role:"admin"` → role vẫn `user`; SQLi trong `/api/products?search=`.

---

## 7. Schema Validation

Response shape phải **khớp chính xác spec**: status code, field names, types, required fields, presence của `id`, không có field thừa.

| API | Success | Error |
|---|---|---|
| `POST /api/login` | 200 + `{token:string, user:object}` | 401 `{error:string}` |
| `GET /api/products/:id` | 200 + object có `id,name,price:number,description,imageUrl,category_id` | 404 khi không có (implementation trả `{}` + 200 → bug) |
| `POST /api/checkout` | 200 + `{message, orderId:number}` | 401无证 |
| `PUT /api/admin/orders/:id/status` | 200 + `{message}` | 400 `{error}` kèm "Invalid state transition" |

> **Schema bug đã biết:** `GET /api/products/:id` trả `price` dạng **string** cho product có `id` chẵn (`row.price = row.price.toString()`). Case schema validation phải bắt lỗi này.

---

## 8. Ma trận phân bổ tối thiểu (≥35/API)

| Nhóm | Số case tối thiểu |
|---|---|
| Happy path | 3 |
| EP | 8 |
| BVA | 5 |
| Decision table / State transition | 6 |
| Security (SEC-01…07) | 7 |
| Schema validation | 3 |
| Extend (tự thêm) | 5 |
| **Tổng** | **37** |

---

## 9. Nhãn VALID / INVALID / INCOMPLETE

- **VALID**: expectation đúng theo SRS, bước rõ ràng, có thể execute.
- **INVALID**: expectation sai (thường do AI hiểu nhầm spec) → phải sửa, ghi lý do.
- **INCOMPLETE**: thiếu precondition/steps/expected/data → phải bổ sung, ghi lý do.

Luôn giữ lại nhãn và lý do trong `cases.json` để phục vụ AI Audit (dù skill không sinh báo cáo audit).
