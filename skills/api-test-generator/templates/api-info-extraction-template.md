# API Info Extraction — <TÊN API>

> Điền đầy đủ ở bước B2. Dòng nào chưa rõ phải hỏi người dùng; KHÔNG tự bịa.
> Ghi rõ nguồn spec vs implementation để phục vụ audit sau này.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Pool | A / B / C |
| Tên API | <VD: Đăng nhập> |
| Method | <POST / GET / PUT / DELETE> |
| Endpoint | <VD: /api/login> |
| Base URL | http://localhost:3000 |
| Mô tả | < ngắn gọn > |
| Trạng thái xác nhận | <Chờ xác nhận / Đã xác nhận bởi user> |

## 2. Tham số

### Path parameters

| Tên | Kiểu | Bắt buộc | Ràng buộc | Ví dụ | Nguồn |
|---|---|---|---|---|---|
| `id` | integer | Có | > 0 | `1` | api_specification.md:85 |

### Query parameters

| Tên | Kiểu | Bắt buộc | Ràng buộc | Ví dụ | Nguồn |
|---|---|---|---|---|---|
| `search` | string | Không | tìm theo tên | `laptop` | api_specification.md:82 |

### Body / Request fields

| Tên | Kiểu | Bắt buộc | Ràng buộc (theo SRS) | Giá trị mẫu | Nguồn |
|---|---|---|---|---|---|
| `email` | string | Có | format user@domain.com, unique | test@eshop.com | README.md FR-01 |
| `password` | string | Có | ≥8, hoa/thường/số/đặc biệt | Password123! | README.md FR-01 |

## 3. Schema

### Request (JSON)

```json
{
  "email": "test@eshop.com",
  "password": "Password123!"
}
```

### Response success

| Status | Field | Type | Bắt buộc | Ghi chú |
|---|---|---|---|---|
| 200 | `token` | string | Có | JWT |
| 200 | `user` | object | Có | chứa id, name, email, role |

```json
{ "message": "Login successful", "token": "<jwt>", "user": {} }
```

### Response error

| Status | Field | Type | Ghi chú |
|---|---|---|---|
| 401 | `error` | string | Invalid email or password |
| 403 | `error` | string | Tài khoản bị khóa |

## 4. Bảo mật

| Yêu cầu | Áp dụng? | Chi tiết | Nguồn |
|---|---|---|---|
| JWT Bearer | Có / Không | Authorization: Bearer <token> | SEC-02 |
| Admin role | Có / Không | role = 'admin' trong token | SEC-03 |
| SEC-01…SEC-07 | <liệt kê ID liên quan> | <mô tả> | README.md §9 |

## 5. Rule nghiệp vụ liên quan

| FR | Nội dung | Ảnh hưởng test |
|---|---|---|
| FR-02 | Sai ≥3 lần → khóa 30s | BVA counter, lockout |
| FR-10 | State machine | State transition test |

> Nếu API có state machine hoặc decision table, dán vào đây (xem `ky-thuat-test-design.md`).

## 6. Traceability

| Nguồn | Đường dẫn | Dòng |
|---|---|---|
| API spec | eshop-sut/api_specification.md | 23–32 |
| SRS | eshop-sut/README.md | 38–43 |
| Implementation | eshop-sut/backend/server.js | 32–66 |

## 7. Khoảng trống / Câu hỏi cho người dùng

| # | Câu hỏi | Trạng thái |
|---|---|---|
| 1 | <VD: token có hết hạn sau bao lâu?> | Chưa hỏi / Đã trả lời |
