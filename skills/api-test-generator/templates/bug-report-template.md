# Bug Report — <TIÊU ĐỀ NGẮN GỌN>

> Chỉ tạo khi có evidence thật từ lần execute. Không fabricate (HW §11).
> Đăng đồng thời lên GitHub Issues của repo SUT và ghi link vào đây.

## 1. Thông tin chung

| Trường | Giá trị |
|---|---|
| Bug ID | BUG-001 |
| Severity | Critical / High / Medium / Low |
| API | `<METHOD> <path>` |
| Test case ID | <VD: LOGIN-TC-012> |
| Phát hiện bởi | AI / Human (ghi rõ) |
| Trạng thái | Open / Fixed / Won't fix |

## 2. Mô tả

<Mô tả ngắn: hành vi thực tế khác đặc tả nào (FR-xx / SEC-xx).>

## 3. Steps to Reproduce

1. <Setup: login, seed data…>
2. Gửi request:
   ```http
   POST http://localhost:3000/api/...
   Authorization: Bearer <token>
   X-Student-Id: <StudentID>
   Content-Type: application/json

   { ... }
   ```
3. Quan sát response.

## 4. Expected Result

<Theo SRS / API spec: status + response shape + giá trị.>

## 5. Actual Result

<Status + response thật nhận được. Dán JSON thật.>

```json
{ "error": "..." }
```

## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug | `screenshots/BUG-001.png` |
| GitHub Issue | <link issue> |
| Newman log excerpt | <dòng log> |

> **Bắt buộc:** mỗi issue trên GitHub phải có screenshot đính kèm.

## 7. Root cause (nếu rõ)

<VD: server.js:54 tăng login_attempts += 2 thay vì +1 (FR-02).>

## 8. Gợi ý fix

<Đề xuất sửa, không bắt buộc.>
